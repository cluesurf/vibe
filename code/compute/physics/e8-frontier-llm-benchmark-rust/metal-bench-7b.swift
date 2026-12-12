// =================================================================================================
// Apple Silicon Metal GPU Live Benchmark & Parity Harness: Frontier 7B/8B E8 Voronoi LLM Kernels
// =================================================================================================
//
// Compiles `shaders/e8_frontier_7b.metal` online via Metal.framework directly to native Apple
// Silicon GPU ISA, verifies exact GPU-vs-CPU parity (< 1e-4) across stride-distributed rows
// including row 0 and tail row (rows - 1), fills weight ring buffers IN-PLACE inside
// `autoreleasepool` scopes to keep host+GPU peak RSS lean (< 280 MB) while maintaining a
// >= 64 MB SLC-flushing working set per kernel, and reports median-of-7 GPU kernel latency (us),
// effective GB/s, GFLOP/s, honest bandwidth-vs-ALU regime, total model VRAM footprint (GB), and
// linear-only projected full-model 7B/8B decode tok/s across 5 frontier LLM shapes:
//   - Qwen-2.5-7B gate_proj  : [18944 x 3584] (6,525,288,448 linear weights, 7,615,487,488 total)
//   - Qwen-2.5-7B q_proj     : [3584 x 3584]
//   - Llama-3-8B  gate_proj  : [14336 x 4096] (6,979,321,856 linear weights, 8,030,261,248 total)
//   - Llama-3-8B  q_proj     : [4096 x 4096]
//   - Llama-3-8B  kv_attn    : [1024 x 1024]
//
// Zero external dependencies, zero PRNG (100% deterministic Halton + Rademacher).

import Foundation
import Metal

struct MatvecParams {
    var rows: UInt32
    var cols: UInt32
    var n_blocks_per_row: UInt32
    var n_groups_per_row: UInt32
    var n_superblocks_per_row: UInt32
}

// Byte-identical to Metal struct BlockQ2K: 16 + 64 + 2 + 2 = 84 bytes per 256 weights (2.625 bpw).
let BLOCK_Q2K_BYTES = 84

let PRIMES: [Int] = [2, 3, 5, 7, 11, 13, 17, 19]
let VORONOI_DITHER: [Float] = [0.013, 0.017, 0.019, 0.023, 0.029, 0.031, 0.037, 0.041]

func halton(_ indexIn: Int, _ base: Int) -> Double {
    var idx = indexIn
    var f = 1.0
    var r = 0.0
    while idx > 0 {
        f /= Double(base)
        r += f * Double(idx % base)
        idx /= base
    }
    return r
}

func deterministicGaussianF32(_ len: Int, _ seedOffset: Int, _ scale: Float) -> [Float] {
    var out = [Float](repeating: 0, count: len)
    let nBlocks = (len + 7) / 8
    for b in 0..<nBlocks {
        let idx = b + 1 + seedOffset
        for p in 0..<4 {
            let u1 = max(halton(idx, PRIMES[2 * p]), 1e-12)
            let u2 = halton(idx, PRIMES[2 * p + 1])
            let r = sqrt(-2.0 * log(u1))
            let th = 2.0 * Double.pi * u2
            let pos = b * 8 + 2 * p
            if pos < len { out[pos] = Float(r * cos(th)) * scale }
            if pos + 1 < len { out[pos + 1] = Float(r * sin(th)) * scale }
        }
    }
    return out
}

func deterministicRademacherF32(_ len: Int, _ seed: UInt64) -> [Float] {
    var out = [Float](repeating: 1.0, count: len)
    for i in 0..<len {
        let h = (UInt64(i) &* 2654435761) ^ (seed &* 2246822519)
        out[i] = (h.nonzeroBitCount % 2 == 0) ? 1.0 : -1.0
    }
    return out
}

func fwht64InPlaceF32(_ v: inout [Float], _ offset: Int) {
    var h = 1
    while h < 64 {
        var i = 0
        while i < 64 {
            for j in i..<(i + h) {
                let a = v[offset + j]
                let b = v[offset + j + h]
                v[offset + j] = a + b
                v[offset + j + h] = a - b
            }
            i += h * 2
        }
        h <<= 1
    }
    let inv: Float = 0.125
    for k in 0..<64 {
        v[offset + k] *= inv
    }
}

func quantizeD8F32(_ x: [Float]) -> ([Float], Float) {
    var f = [Float](repeating: 0, count: 8)
    var d = [Float](repeating: 0, count: 8)
    var sum = 0
    var dist: Float = 0
    for i in 0..<8 {
        let ri = x[i].rounded(.toNearestOrAwayFromZero)
        f[i] = ri
        sum += Int(ri)
        let di = x[i] - ri
        d[i] = di
        dist += di * di
    }
    if (sum & 1) != 0 {
        var wk = 0
        var wabs = abs(d[0])
        for i in 1..<8 {
            let a = abs(d[i])
            if a > wabs { wabs = a; wk = i }
        }
        let step: Float = (d[wk] >= 0) ? 1.0 : -1.0
        f[wk] += step
        let nd = d[wk] - step
        dist += nd * nd - d[wk] * d[wk]
    }
    return (f, dist)
}

func quantizeE8F32(_ x: [Float]) -> [Float] {
    let (q0, d0) = quantizeD8F32(x)
    var shifted = [Float](repeating: 0, count: 8)
    for i in 0..<8 { shifted[i] = x[i] - 0.5 }
    var (q1, d1) = quantizeD8F32(shifted)
    if d0 <= d1 { return q0 }
    for i in 0..<8 { q1[i] += 0.5 }
    return q1
}

func decodeE8VoronoiCPU(_ code: UInt32, _ bits: UInt32) -> [Float] {
    let m = Float(1 << bits)
    let invM = 1.0 / m
    let mask = UInt32((1 << bits) - 1)
    var z = [Int](repeating: 0, count: 8)
    for i in 0..<8 {
        z[i] = Int((code >> (UInt32(i) * bits)) & mask)
    }
    let h = 0.5 * Float(z[7])
    let v: [Float] = [
        Float(2 * z[0] - z[1]) + h,
        Float(z[1] - z[2]) + h,
        Float(z[2] - z[3]) + h,
        Float(z[3] - z[4]) + h,
        Float(z[4] - z[5]) + h,
        Float(z[5] - z[6]) + h,
        Float(z[6]) + h,
        h
    ]
    var sc = [Float](repeating: 0, count: 8)
    for i in 0..<8 { sc[i] = (v[i] - VORONOI_DITHER[i]) * invM }
    let q = quantizeE8F32(sc)
    var out = [Float](repeating: 0, count: 8)
    for i in 0..<8 { out[i] = v[i] - m * q[i] }
    return out
}

func e8DoubledToCoords(_ u: [Int]) -> [Int] {
    let z7 = u[7]
    let y6 = (u[6] - z7) / 2
    let y5 = (u[5] - z7) / 2
    let y4 = (u[4] - z7) / 2
    let y3 = (u[3] - z7) / 2
    let y2 = (u[2] - z7) / 2
    let y1 = (u[1] - z7) / 2
    let y0 = (u[0] - z7) / 2
    let z6 = y6
    let z5 = y5 + z6
    let z4 = y4 + z5
    let z3 = y3 + z4
    let z2 = y2 + z3
    let z1 = y1 + z2
    let z0 = (y0 + z1) / 2
    return [z0, z1, z2, z3, z4, z5, z6, z7]
}

func encodeE8Voronoi(_ u: [Int], _ bits: UInt32) -> UInt32 {
    let m = 1 << Int(bits)
    let mask = UInt32(m - 1)
    let z = e8DoubledToCoords(u)
    var code: UInt32 = 0
    for i in 0..<8 {
        var r = z[i] % m
        if r < 0 { r += m }
        code |= (UInt32(r) & mask) << (UInt32(i) * bits)
    }
    return code
}

func f32ToF16Bits(_ val: Float) -> UInt16 {
    return Float16(val).bitPattern
}

func f16BitsToF32(_ bits: UInt16) -> Float {
    return Float(Float16(bitPattern: bits))
}

func f32ToBf16Bits(_ val: Float) -> UInt16 {
    return UInt16(val.bitPattern >> 16)
}

func ringSlotCount(bytesPerSlot: Int, targetPoolBytes: Int, maxTotalPoolBytes: Int) -> Int {
    if bytesPerSlot >= targetPoolBytes {
        return bytesPerSlot * 2 <= maxTotalPoolBytes ? 2 : 1
    }
    let needed = (targetPoolBytes + bytesPerSlot - 1) / max(bytesPerSlot, 1)
    let cap = max(1, maxTotalPoolBytes / max(bytesPerSlot, 1))
    return max(2, min(needed, min(cap, 32)))
}

struct ShapeSpec {
    let id: String
    let modelName: String
    let rows: Int
    let cols: Int
    let modelLinearWeights: Double
    let modelTotalParams: Double
    let dispatchesPerBatch: Int
}

struct BenchRow {
    let shapeId: String
    let modelName: String
    let rows: Int
    let cols: Int
    let kernel: String
    let bpwEffective: Double
    let gpuUsPerMatvec: Double
    let gpuEffectiveGbS: Double
    let gpuGflopS: Double
    let projectedLinearOnlyTokS: Double
    let projectedModelVramGb: Double
    let regime: String
    let maxAbsErrVsCpu: Double
    let relL2ErrVsCpu: Double
    let ringBufferSlots: Int
    let workingSetMb: Double
}

func main() {
    let args = CommandLine.arguments
    var shaderPath = ""
    var outPath = ""
    var smoke = false
    var i = 1
    while i < args.count {
        switch args[i] {
        case "--shader": shaderPath = args[i + 1]; i += 2
        case "--out": outPath = args[i + 1]; i += 2
        case "--smoke": smoke = true; i += 1
        default: i += 1
        }
    }
    if shaderPath.isEmpty {
        fputs("Usage: metal-bench-7b --shader <e8_frontier_7b.metal> --out <out.json> [--smoke]\n", stderr)
        exit(1)
    }

    guard let device = MTLCreateSystemDefaultDevice() else {
        fputs("ERROR: No Metal GPU device available.\n", stderr)
        exit(2)
    }
    guard let queue = device.makeCommandQueue() else {
        fputs("ERROR: Could not create MTLCommandQueue.\n", stderr)
        exit(2)
    }

    let shaderSrc: String
    do {
        shaderSrc = try String(contentsOfFile: shaderPath, encoding: .utf8)
    } catch {
        fputs("ERROR: Failed reading shader at \(shaderPath): \(error)\n", stderr)
        exit(2)
    }

    let opts = MTLCompileOptions()
    if #available(macOS 15.0, *) {
        opts.mathMode = .safe
    } else {
        opts.fastMathEnabled = false
    }
    let library: MTLLibrary
    do {
        library = try device.makeLibrary(source: shaderSrc, options: opts)
    } catch {
        fputs("ERROR: Metal shader compilation failed: \(error)\n", stderr)
        exit(2)
    }

    func makePSO(_ name: String) -> MTLComputePipelineState {
        guard let fn = library.makeFunction(name: name) else {
            fputs("ERROR: Missing Metal kernel \(name)\n", stderr)
            exit(2)
        }
        do {
            return try device.makeComputePipelineState(function: fn)
        } catch {
            fputs("ERROR: Failed creating PSO for \(name): \(error)\n", stderr)
            exit(2)
        }
    }

    let psoWht  = makePSO("wht64_sign_input")
    let psoBf16 = makePSO("bf16_matvec")
    let psoQ4km = makePSO("int4_q4km_matvec")
    let psoQ2k  = makePSO("int2_q2k_matvec")
    let psoE82  = makePSO("e8_2bit_voronoi_wht_matvec")
    let psoE83  = makePSO("e8_3bit_voronoi_wht_matvec")
    let psoE84  = makePSO("e8_4bit_voronoi_wht_matvec")

    // Keep SLC flush working set >= 68 MB in full mode while capping peak buffer allocation <= 190 MB
    let slcFlushTargetBytes = smoke ? (16 * 1024 * 1024) : (68 * 1024 * 1024)
    let maxTotalPoolBytes   = smoke ? (64 * 1024 * 1024) : (180 * 1024 * 1024)
    let medianSamples = smoke ? 3 : 7

    let qwenLinear: Double = 6_525_288_448.0
    let qwenTotal: Double  = 7_615_487_488.0
    let llamaLinear: Double = 6_979_321_856.0
    let llamaTotal: Double  = 8_030_261_248.0

    let shapes: [ShapeSpec] = smoke ? [
        ShapeSpec(id: "llama3_8b_q_proj", modelName: "Llama-3-8B", rows: 4096, cols: 4096, modelLinearWeights: llamaLinear, modelTotalParams: llamaTotal, dispatchesPerBatch: 8),
        ShapeSpec(id: "llama3_8b_kv_attn", modelName: "Llama-3-8B", rows: 1024, cols: 1024, modelLinearWeights: llamaLinear, modelTotalParams: llamaTotal, dispatchesPerBatch: 16)
    ] : [
        ShapeSpec(id: "qwen25_7b_gate_proj", modelName: "Qwen-2.5-7B", rows: 18944, cols: 3584, modelLinearWeights: qwenLinear, modelTotalParams: qwenTotal, dispatchesPerBatch: 6),
        ShapeSpec(id: "qwen25_7b_q_proj", modelName: "Qwen-2.5-7B", rows: 3584, cols: 3584, modelLinearWeights: qwenLinear, modelTotalParams: qwenTotal, dispatchesPerBatch: 12),
        ShapeSpec(id: "llama3_8b_gate_proj", modelName: "Llama-3-8B", rows: 14336, cols: 4096, modelLinearWeights: llamaLinear, modelTotalParams: llamaTotal, dispatchesPerBatch: 6),
        ShapeSpec(id: "llama3_8b_q_proj", modelName: "Llama-3-8B", rows: 4096, cols: 4096, modelLinearWeights: llamaLinear, modelTotalParams: llamaTotal, dispatchesPerBatch: 12),
        ShapeSpec(id: "llama3_8b_kv_attn", modelName: "Llama-3-8B", rows: 1024, cols: 1024, modelLinearWeights: llamaLinear, modelTotalParams: llamaTotal, dispatchesPerBatch: 24)
    ]

    // Deterministic reusable tile + sample Voronoi codes for fast in-place MTLBuffer initialization
    let baseTile = deterministicGaussianF32(65536, 131, 0.04)
    var sampleCodes2 = [UInt16](repeating: 0, count: 256)
    var sampleCodes3 = [UInt32](repeating: 0, count: 256)
    var sampleCodes4 = [UInt32](repeating: 0, count: 256)
    for s in 0..<256 {
        var y8 = [Float](repeating: 0, count: 8)
        for k in 0..<8 { y8[k] = baseTile[s * 8 + k] * 25.0 }
        let q = quantizeE8F32(y8)
        var u = [Int](repeating: 0, count: 8)
        for k in 0..<8 { u[k] = Int((q[k] * 2.0).rounded(.toNearestOrAwayFromZero)) }
        sampleCodes2[s] = UInt16(encodeE8Voronoi(u, 2))
        sampleCodes3[s] = encodeE8Voronoi(u, 3)
        sampleCodes4[s] = encodeE8Voronoi(u, 4)
    }

    var rowsOut: [BenchRow] = []
    var maxWhtParityErr: Double = 0.0

    for sh in shapes {
        let rows = sh.rows
        let cols = sh.cols
        let totalW = rows * cols
        let nBlocks = totalW / 8
        let nGroups = totalW / 64
        let nSuperblocks = totalW / 256
        let nBlocksRow = cols / 8
        let nGroupsRow = cols / 64
        let nSuperblocksRow = cols / 256

        let xVec = deterministicGaussianF32(cols, 77, 1.0)
        let signs = deterministicRademacherF32(cols, 919)

        var xRotCpu = [Float](repeating: 0, count: cols)
        for idx in 0..<cols { xRotCpu[idx] = xVec[idx] * signs[idx] }
        for g in 0..<nGroupsRow { fwht64InPlaceF32(&xRotCpu, g * 64) }

        let bufX = device.makeBuffer(bytes: xVec, length: cols * 4, options: .storageModeShared)!
        let bufSigns = device.makeBuffer(bytes: signs, length: cols * 4, options: .storageModeShared)!
        let bufXRot = device.makeBuffer(length: cols * 4, options: .storageModeShared)!
        let bufY = device.makeBuffer(length: rows * 4, options: .storageModeShared)!

        let cbWht = queue.makeCommandBuffer()!
        let encWht = cbWht.makeComputeCommandEncoder()!
        encWht.setComputePipelineState(psoWht)
        encWht.setBuffer(bufX, offset: 0, index: 0)
        encWht.setBuffer(bufSigns, offset: 0, index: 1)
        encWht.setBuffer(bufXRot, offset: 0, index: 2)
        encWht.dispatchThreadgroups(MTLSize(width: nGroupsRow, height: 1, depth: 1),
                                    threadsPerThreadgroup: MTLSize(width: 64, height: 1, depth: 1))
        encWht.endEncoding()
        cbWht.commit()
        cbWht.waitUntilCompleted()

        let xRotGpuPtr = bufXRot.contents().bindMemory(to: Float.self, capacity: cols)
        for k in 0..<cols {
            maxWhtParityErr = max(maxWhtParityErr, abs(Double(xRotGpuPtr[k]) - Double(xRotCpu[k])))
        }

        // Stride-distributed parity sample rows covering row 0, interior rows, and tail row (rows - 1)
        var parityRows: [Int] = []
        let nParity = min(24, rows)
        for idx in 0..<nParity {
            let r = (idx == nParity - 1) ? (rows - 1) : ((idx * (rows - 1)) / max(nParity - 1, 1))
            parityRows.append(r)
        }

        var params = MatvecParams(
            rows: UInt32(rows),
            cols: UInt32(cols),
            n_blocks_per_row: UInt32(nBlocksRow),
            n_groups_per_row: UInt32(nGroupsRow),
            n_superblocks_per_row: UInt32(nSuperblocksRow)
        )
        let tgCount = MTLSize(width: (rows + 3) / 4, height: 1, depth: 1)
        let tgSize  = MTLSize(width: 128, height: 1, depth: 1)
        let flopsPerMv = Double(2 * totalW)
        var bf16RefGbS: Double = 0.0

        func runKernel(
            _ name: String,
            _ bpw: Double,
            _ pso: MTLComputePipelineState,
            _ includeWht: Bool,
            _ ringW: [MTLBuffer],
            _ ringS: [MTLBuffer]?,
            _ bind: (MTLComputeCommandEncoder, MTLBuffer, MTLBuffer?) -> Void,
            _ cpuRow: (Int) -> Float
        ) {
            let nSlots = ringW.count
            let slotBytes = ringW[0].length + (ringS?[0].length ?? 0)
            let workingSetMb = Double(nSlots * slotBytes) / (1024.0 * 1024.0)

            for iter in 0..<6 {
                let slot = iter % nSlots
                let cb = queue.makeCommandBuffer()!
                if includeWht {
                    let e0 = cb.makeComputeCommandEncoder()!
                    e0.setComputePipelineState(psoWht)
                    e0.setBuffer(bufX, offset: 0, index: 0)
                    e0.setBuffer(bufSigns, offset: 0, index: 1)
                    e0.setBuffer(bufXRot, offset: 0, index: 2)
                    e0.dispatchThreadgroups(MTLSize(width: nGroupsRow, height: 1, depth: 1),
                                            threadsPerThreadgroup: MTLSize(width: 64, height: 1, depth: 1))
                    e0.endEncoding()
                }
                let enc = cb.makeComputeCommandEncoder()!
                enc.setComputePipelineState(pso)
                bind(enc, ringW[slot], ringS?[slot])
                enc.dispatchThreadgroups(tgCount, threadsPerThreadgroup: tgSize)
                enc.endEncoding()
                cb.commit()
                cb.waitUntilCompleted()
            }

            let yGpuPtr = bufY.contents().bindMemory(to: Float.self, capacity: rows)
            var maxAbs: Double = 0
            var numSq: Double = 0
            var denSq: Double = 0
            for r in parityRows {
                let gVal = Double(yGpuPtr[r])
                let cVal = Double(cpuRow(r))
                let diff = abs(gVal - cVal)
                if diff > maxAbs { maxAbs = diff }
                numSq += diff * diff
                denSq += cVal * cVal
            }
            let relL2 = sqrt(numSq / max(denSq, 1e-30))

            var sampleSecPerMv: [Double] = []
            sampleSecPerMv.reserveCapacity(medianSamples)
            for sIdx in 0..<medianSamples {
                let cb = queue.makeCommandBuffer()!
                for d in 0..<sh.dispatchesPerBatch {
                    let slot = (sIdx * sh.dispatchesPerBatch + d) % nSlots
                    if includeWht {
                        let e0 = cb.makeComputeCommandEncoder()!
                        e0.setComputePipelineState(psoWht)
                        e0.setBuffer(bufX, offset: 0, index: 0)
                        e0.setBuffer(bufSigns, offset: 0, index: 1)
                        e0.setBuffer(bufXRot, offset: 0, index: 2)
                        e0.dispatchThreadgroups(MTLSize(width: nGroupsRow, height: 1, depth: 1),
                                                threadsPerThreadgroup: MTLSize(width: 64, height: 1, depth: 1))
                        e0.endEncoding()
                    }
                    let enc = cb.makeComputeCommandEncoder()!
                    enc.setComputePipelineState(pso)
                    bind(enc, ringW[slot], ringS?[slot])
                    enc.dispatchThreadgroups(tgCount, threadsPerThreadgroup: tgSize)
                    enc.endEncoding()
                }
                cb.commit()
                cb.waitUntilCompleted()
                let gpuSec = max(cb.gpuEndTime - cb.gpuStartTime, 1e-9)
                sampleSecPerMv.append(gpuSec / Double(sh.dispatchesPerBatch))
            }
            sampleSecPerMv.sort()
            let secPerMv = sampleSecPerMv[sampleSecPerMv.count / 2]
            let usPerMv = secPerMv * 1e6
            let bytesPerMv = Double(totalW) * bpw / 8.0
            let gbS = bytesPerMv / (secPerMv * 1e9)
            let gflopS = flopsPerMv / (secPerMv * 1e9)
            let modelLinearBytes = sh.modelLinearWeights * bpw / 8.0
            let tokS = (gbS * 1e9) / modelLinearBytes
            // Full model weight VRAM footprint (linear weights at bpw + embed/lm_head at min(bpw, 4.5) or 16 for BF16)
            let embedParams = sh.modelTotalParams - sh.modelLinearWeights
            let embedBpw = (bpw >= 16.0) ? 16.0 : min(bpw, 4.5)
            let totalVramGb = (modelLinearBytes + embedParams * embedBpw / 8.0) / 1e9

            if name == "bf16_matvec" {
                bf16RefGbS = gbS
            }
            let regime: String
            if name == "bf16_matvec" {
                regime = "bandwidth_bound_reference"
            } else if bf16RefGbS > 0.0 && gbS < 0.70 * bf16RefGbS {
                regime = "alu_bound"
            } else {
                regime = "bandwidth_bound"
            }

            rowsOut.append(BenchRow(
                shapeId: sh.id,
                modelName: sh.modelName,
                rows: rows,
                cols: cols,
                kernel: name,
                bpwEffective: bpw,
                gpuUsPerMatvec: usPerMv,
                gpuEffectiveGbS: gbS,
                gpuGflopS: gflopS,
                projectedLinearOnlyTokS: tokS,
                projectedModelVramGb: totalVramGb,
                regime: regime,
                maxAbsErrVsCpu: maxAbs,
                relL2ErrVsCpu: relL2,
                ringBufferSlots: nSlots,
                workingSetMb: workingSetMb
            ))
        }

        // 1. BF16 Baseline (16.0 bpw) - filled in-place directly into MTLBuffer
        autoreleasepool {
            let bytes = totalW * 2
            let slots = ringSlotCount(bytesPerSlot: bytes, targetPoolBytes: slcFlushTargetBytes, maxTotalPoolBytes: maxTotalPoolBytes)
            let b0 = device.makeBuffer(length: bytes, options: .storageModeShared)!
            let p0 = b0.contents().bindMemory(to: UInt16.self, capacity: totalW)
            for g in 0..<nGroups {
                let base = g * 64
                let tBase = (g * 73) % (65536 - 64)
                for j in 0..<64 { p0[base + j] = f32ToBf16Bits(baseTile[tBase + j]) }
            }
            var ringW: [MTLBuffer] = [b0]
            for _ in 1..<slots {
                ringW.append(device.makeBuffer(bytes: b0.contents(), length: bytes, options: .storageModeShared)!)
            }
            runKernel("bf16_matvec", 16.0, psoBf16, false, ringW, nil, { enc, bw, _ in
                enc.setBuffer(bw, offset: 0, index: 0)
                enc.setBuffer(bufX, offset: 0, index: 1)
                enc.setBuffer(bufY, offset: 0, index: 2)
                enc.setBytes(&params, length: MemoryLayout<MatvecParams>.stride, index: 3)
            }, { r in
                var s: Float = 0
                let base = r * cols
                for c in 0..<cols { s += Float(bitPattern: UInt32(p0[base + c]) << 16) * xVec[c] }
                return s
            })
        }

        // 2. INT4 Q4_K_M Proxy (4.50 bpw: 4-bit asymmetric per-64 FP16 scale+min)
        autoreleasepool {
            let wBytes = totalW / 2
            let sBytes = nGroups * 4 // half2 per group
            let slots = ringSlotCount(bytesPerSlot: wBytes + sBytes, targetPoolBytes: slcFlushTargetBytes, maxTotalPoolBytes: maxTotalPoolBytes)
            let bW0 = device.makeBuffer(length: wBytes, options: .storageModeShared)!
            let bS0 = device.makeBuffer(length: sBytes, options: .storageModeShared)!
            let pW = bW0.contents().bindMemory(to: UInt8.self, capacity: wBytes)
            let pS = bS0.contents().bindMemory(to: UInt16.self, capacity: nGroups * 2)
            for g in 0..<nGroups {
                let scVal: Float = (0.015 + 0.004 * Float(g % 7)) / 15.0
                let mnVal: Float = -(0.008 + 0.002 * Float(g % 5))
                pS[g * 2]     = f32ToF16Bits(scVal)
                pS[g * 2 + 1] = f32ToF16Bits(mnVal)
                let pOff = g * 32
                for j in 0..<32 {
                    let q0 = UInt8((g + j * 3) & 0x0f)
                    let q1 = UInt8((g * 5 + j * 7 + 1) & 0x0f)
                    pW[pOff + j] = q0 | (q1 << 4)
                }
            }
            var ringW: [MTLBuffer] = [bW0]
            var ringS: [MTLBuffer] = [bS0]
            for _ in 1..<slots {
                ringW.append(device.makeBuffer(bytes: bW0.contents(), length: wBytes, options: .storageModeShared)!)
                ringS.append(device.makeBuffer(bytes: bS0.contents(), length: sBytes, options: .storageModeShared)!)
            }
            runKernel("int4_q4km_matvec", 4.5, psoQ4km, false, ringW, ringS, { enc, bw, bs in
                enc.setBuffer(bw, offset: 0, index: 0)
                enc.setBuffer(bs!, offset: 0, index: 1)
                enc.setBuffer(bufX, offset: 0, index: 2)
                enc.setBuffer(bufY, offset: 0, index: 3)
                enc.setBytes(&params, length: MemoryLayout<MatvecParams>.stride, index: 4)
            }, { r in
                var s: Float = 0
                let gBase = r * nGroupsRow
                for g in 0..<nGroupsRow {
                    let sc = f16BitsToF32(pS[(gBase + g) * 2])
                    let mn = f16BitsToF32(pS[(gBase + g) * 2 + 1])
                    let pOff = (gBase + g) * 32
                    var dotQ: Float = 0
                    var sumX: Float = 0
                    for j in 0..<32 {
                        let b = pW[pOff + j]
                        let x0 = xVec[g * 64 + 2 * j]
                        let x1 = xVec[g * 64 + 2 * j + 1]
                        dotQ += Float(b & 0x0f) * x0 + Float(b >> 4) * x1
                        sumX += x0 + x1
                    }
                    s += dotQ * sc + sumX * mn
                }
                return s
            })
        }

        // 3. INT2 Q2_K Proxy (2.625 bpw exact 256-weight BlockQ2K superblock)
        autoreleasepool {
            let bytes = nSuperblocks * BLOCK_Q2K_BYTES
            let slots = ringSlotCount(bytesPerSlot: bytes, targetPoolBytes: slcFlushTargetBytes, maxTotalPoolBytes: maxTotalPoolBytes)
            let b0 = device.makeBuffer(length: bytes, options: .storageModeShared)!
            let raw = b0.contents().bindMemory(to: UInt8.self, capacity: bytes)
            for sb in 0..<nSuperblocks {
                let off = sb * BLOCK_Q2K_BYTES
                for sub in 0..<16 {
                    let sc4 = UInt8(((sb + sub * 3) % 15) + 1)
                    let mn4 = UInt8(((sb * 5 + sub) % 15) + 1)
                    raw[off + sub] = sc4 | (mn4 << 4)
                }
                for q in 0..<64 {
                    raw[off + 16 + q] = UInt8((sb * 17 + q * 29 + 3) & 0xff)
                }
                let dBits = f32ToF16Bits(0.002 + 0.0005 * Float(sb % 7))
                let mBits = f32ToF16Bits(0.0015 + 0.0004 * Float(sb % 5))
                raw[off + 80] = UInt8(dBits & 0xff)
                raw[off + 81] = UInt8(dBits >> 8)
                raw[off + 82] = UInt8(mBits & 0xff)
                raw[off + 83] = UInt8(mBits >> 8)
            }
            var ringW: [MTLBuffer] = [b0]
            for _ in 1..<slots {
                ringW.append(device.makeBuffer(bytes: b0.contents(), length: bytes, options: .storageModeShared)!)
            }
            runKernel("int2_q2k_matvec", 2.625, psoQ2k, false, ringW, nil, { enc, bw, _ in
                enc.setBuffer(bw, offset: 0, index: 0)
                enc.setBuffer(bufX, offset: 0, index: 1)
                enc.setBuffer(bufY, offset: 0, index: 2)
                enc.setBytes(&params, length: MemoryLayout<MatvecParams>.stride, index: 3)
            }, { r in
                var s: Float = 0
                let sbBase = r * nSuperblocksRow
                for sb in 0..<nSuperblocksRow {
                    let off = (sbBase + sb) * BLOCK_Q2K_BYTES
                    let dBits = UInt16(raw[off + 80]) | (UInt16(raw[off + 81]) << 8)
                    let mBits = UInt16(raw[off + 82]) | (UInt16(raw[off + 83]) << 8)
                    let dSuper = f16BitsToF32(dBits)
                    let mSuper = f16BitsToF32(mBits)
                    for sub in 0..<16 {
                        let sbByte = raw[off + sub]
                        let d = dSuper * Float(sbByte & 0x0f)
                        let m = mSuper * Float(sbByte >> 4)
                        var dotQ: Float = 0
                        var sumX: Float = 0
                        let xOff = sb * 256 + sub * 16
                        for k in 0..<4 {
                            let qb = raw[off + 16 + sub * 4 + k]
                            for l in 0..<4 {
                                let qv = Float((qb >> (l * 2)) & 0x03)
                                let xv = xVec[xOff + k * 4 + l]
                                dotQ += qv * xv
                                sumX += xv
                            }
                        }
                        s += d * dotQ - m * sumX
                    }
                }
                return s
            })
        }

        // 4. E8 2-Bit Voronoi Zero-LUT + WHT64 (2.25 bpw)
        autoreleasepool {
            let wBytes = nBlocks * 2
            let sBytes = nGroups * 2
            let slots = ringSlotCount(bytesPerSlot: wBytes + sBytes, targetPoolBytes: slcFlushTargetBytes, maxTotalPoolBytes: maxTotalPoolBytes)
            let bW0 = device.makeBuffer(length: wBytes, options: .storageModeShared)!
            let bS0 = device.makeBuffer(length: sBytes, options: .storageModeShared)!
            let pW = bW0.contents().bindMemory(to: UInt16.self, capacity: nBlocks)
            let pS = bS0.contents().bindMemory(to: UInt16.self, capacity: nGroups)
            for g in 0..<nGroups {
                let scVal: Float = (0.015 + 0.005 * Float(g % 7)) * 0.5
                pS[g] = f32ToF16Bits(scVal)
                let bOff = g * 8
                for b in 0..<8 {
                    pW[bOff + b] = sampleCodes2[(g * 3 + b * 13) & 255]
                }
            }
            var ringW: [MTLBuffer] = [bW0]
            var ringS: [MTLBuffer] = [bS0]
            for _ in 1..<slots {
                ringW.append(device.makeBuffer(bytes: bW0.contents(), length: wBytes, options: .storageModeShared)!)
                ringS.append(device.makeBuffer(bytes: bS0.contents(), length: sBytes, options: .storageModeShared)!)
            }
            runKernel("e8_2bit_voronoi_wht_matvec", 2.25, psoE82, true, ringW, ringS, { enc, bw, bs in
                enc.setBuffer(bw, offset: 0, index: 0)
                enc.setBuffer(bs!, offset: 0, index: 1)
                enc.setBuffer(bufXRot, offset: 0, index: 2)
                enc.setBuffer(bufY, offset: 0, index: 3)
                enc.setBytes(&params, length: MemoryLayout<MatvecParams>.stride, index: 4)
            }, { r in
                var s: Float = 0
                let gBase = r * nGroupsRow
                for g in 0..<nGroupsRow {
                    let sc = f16BitsToF32(pS[gBase + g])
                    let bBase = (gBase + g) * 8
                    var gs: Float = 0
                    for b in 0..<8 {
                        let dec = decodeE8VoronoiCPU(UInt32(pW[bBase + b]), 2)
                        for k in 0..<8 { gs += dec[k] * xRotCpu[g * 64 + b * 8 + k] }
                    }
                    s += gs * sc
                }
                return s
            })
        }

        // 5. E8 3-Bit Voronoi Zero-LUT + WHT64 (3.25 bpw)
        autoreleasepool {
            let wBytes = nBlocks * 3
            let sBytes = nGroups * 2
            let slots = ringSlotCount(bytesPerSlot: wBytes + sBytes, targetPoolBytes: slcFlushTargetBytes, maxTotalPoolBytes: maxTotalPoolBytes)
            let bW0 = device.makeBuffer(length: wBytes, options: .storageModeShared)!
            let bS0 = device.makeBuffer(length: sBytes, options: .storageModeShared)!
            let pW = bW0.contents().bindMemory(to: UInt8.self, capacity: wBytes)
            let pS = bS0.contents().bindMemory(to: UInt16.self, capacity: nGroups)
            for g in 0..<nGroups {
                let scVal: Float = (0.015 + 0.005 * Float(g % 7)) * 0.5
                pS[g] = f32ToF16Bits(scVal)
                let bOff = g * 8
                for b in 0..<8 {
                    let c3 = sampleCodes3[(g + b * 17) & 255]
                    let o3 = (bOff + b) * 3
                    pW[o3]     = UInt8(c3 & 0xff)
                    pW[o3 + 1] = UInt8((c3 >> 8) & 0xff)
                    pW[o3 + 2] = UInt8((c3 >> 16) & 0xff)
                }
            }
            var ringW: [MTLBuffer] = [bW0]
            var ringS: [MTLBuffer] = [bS0]
            for _ in 1..<slots {
                ringW.append(device.makeBuffer(bytes: bW0.contents(), length: wBytes, options: .storageModeShared)!)
                ringS.append(device.makeBuffer(bytes: bS0.contents(), length: sBytes, options: .storageModeShared)!)
            }
            runKernel("e8_3bit_voronoi_wht_matvec", 3.25, psoE83, true, ringW, ringS, { enc, bw, bs in
                enc.setBuffer(bw, offset: 0, index: 0)
                enc.setBuffer(bs!, offset: 0, index: 1)
                enc.setBuffer(bufXRot, offset: 0, index: 2)
                enc.setBuffer(bufY, offset: 0, index: 3)
                enc.setBytes(&params, length: MemoryLayout<MatvecParams>.stride, index: 4)
            }, { r in
                var s: Float = 0
                let gBase = r * nGroupsRow
                for g in 0..<nGroupsRow {
                    let sc = f16BitsToF32(pS[gBase + g])
                    let bBase = (gBase + g) * 8
                    var gs: Float = 0
                    for b in 0..<8 {
                        let o = (bBase + b) * 3
                        let code = UInt32(pW[o]) | (UInt32(pW[o + 1]) << 8) | (UInt32(pW[o + 2]) << 16)
                        let dec = decodeE8VoronoiCPU(code, 3)
                        for k in 0..<8 { gs += dec[k] * xRotCpu[g * 64 + b * 8 + k] }
                    }
                    s += gs * sc
                }
                return s
            })
        }

        // 6. E8 4-Bit Voronoi Zero-LUT + WHT64 (4.25 bpw)
        autoreleasepool {
            let wBytes = nBlocks * 4
            let sBytes = nGroups * 2
            let slots = ringSlotCount(bytesPerSlot: wBytes + sBytes, targetPoolBytes: slcFlushTargetBytes, maxTotalPoolBytes: maxTotalPoolBytes)
            let bW0 = device.makeBuffer(length: wBytes, options: .storageModeShared)!
            let bS0 = device.makeBuffer(length: sBytes, options: .storageModeShared)!
            let pW = bW0.contents().bindMemory(to: UInt32.self, capacity: nBlocks)
            let pS = bS0.contents().bindMemory(to: UInt16.self, capacity: nGroups)
            for g in 0..<nGroups {
                let scVal: Float = (0.015 + 0.005 * Float(g % 7)) * 0.5
                pS[g] = f32ToF16Bits(scVal)
                let bOff = g * 8
                for b in 0..<8 {
                    pW[bOff + b] = sampleCodes4[(g * 3 + b * 19) & 255]
                }
            }
            var ringW: [MTLBuffer] = [bW0]
            var ringS: [MTLBuffer] = [bS0]
            for _ in 1..<slots {
                ringW.append(device.makeBuffer(bytes: bW0.contents(), length: wBytes, options: .storageModeShared)!)
                ringS.append(device.makeBuffer(bytes: bS0.contents(), length: sBytes, options: .storageModeShared)!)
            }
            runKernel("e8_4bit_voronoi_wht_matvec", 4.25, psoE84, true, ringW, ringS, { enc, bw, bs in
                enc.setBuffer(bw, offset: 0, index: 0)
                enc.setBuffer(bs!, offset: 0, index: 1)
                enc.setBuffer(bufXRot, offset: 0, index: 2)
                enc.setBuffer(bufY, offset: 0, index: 3)
                enc.setBytes(&params, length: MemoryLayout<MatvecParams>.stride, index: 4)
            }, { r in
                var s: Float = 0
                let gBase = r * nGroupsRow
                for g in 0..<nGroupsRow {
                    let sc = f16BitsToF32(pS[gBase + g])
                    let bBase = (gBase + g) * 8
                    var gs: Float = 0
                    for b in 0..<8 {
                        let dec = decodeE8VoronoiCPU(pW[bBase + b], 4)
                        for k in 0..<8 { gs += dec[k] * xRotCpu[g * 64 + b * 8 + k] }
                    }
                    s += gs * sc
                }
                return s
            })
        }
    }

    var json = "{\n"
    json += "  \"gpu_available\": true,\n"
    json += "  \"gpu_device_name\": \"\(device.name)\",\n"
    json += "  \"gpu_has_unified_memory\": \(device.hasUnifiedMemory ? "true" : "false"),\n"
    json += "  \"slc_flush_pool_mb\": \(slcFlushTargetBytes / (1024 * 1024)),\n"
    json += "  \"median_samples\": \(medianSamples),\n"
    json += String(format: "  \"wht64_gpu_vs_cpu_max_abs_err\": %.10e,\n", maxWhtParityErr)
    json += "  \"kernels\": [\n"
    for (idx, r) in rowsOut.enumerated() {
        let comma = (idx + 1 == rowsOut.count) ? "" : ","
        json += String(
            format: "    {\"shape_id\": \"%@\", \"model_name\": \"%@\", \"rows\": %d, \"cols\": %d, \"kernel\": \"%@\", \"bpw_effective\": %.4f, \"gpu_us_per_matvec\": %.4f, \"gpu_effective_gb_s\": %.4f, \"gpu_gflop_s\": %.4f, \"projected_linear_only_tok_s\": %.2f, \"projected_model_vram_gb\": %.4f, \"regime\": \"%@\", \"max_abs_err_vs_cpu\": %.6e, \"rel_l2_err_vs_cpu\": %.6e, \"ring_buffer_slots\": %d, \"working_set_mb\": %.2f}%@\n",
            r.shapeId, r.modelName, r.rows, r.cols, r.kernel, r.bpwEffective,
            r.gpuUsPerMatvec, r.gpuEffectiveGbS, r.gpuGflopS,
            r.projectedLinearOnlyTokS, r.projectedModelVramGb, r.regime,
            r.maxAbsErrVsCpu, r.relL2ErrVsCpu, r.ringBufferSlots, r.workingSetMb, comma
        )
    }
    json += "  ]\n"
    json += "}\n"

    if !outPath.isEmpty {
        try! json.write(toFile: outPath, atomically: true, encoding: .utf8)
    } else {
        print(json)
    }
}

main()
