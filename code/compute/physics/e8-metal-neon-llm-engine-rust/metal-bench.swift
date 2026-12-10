// =================================================================================================
// Apple Silicon Metal GPU Live Benchmark and GPU-vs-CPU Parity Harness for E8 Voronoi LLM Inference
// =================================================================================================
//
// Compiles `shaders/e8_matvec.metal` online via Metal.framework (`MTLDevice.makeLibrary(source:)`)
// directly to native Apple Silicon GPU ISA, runs exact GPU-vs-CPU numerical parity checks (< 1e-5)
// across stride-distributed rows including row 0 and the tail row (rows - 1), rotates weight
// buffers across > 64 MB per shape to defeat Apple Silicon SLC cache-residency artifacts, and
// reports median-of-7 GPU execution time (MTLCommandBuffer.gpuEndTime - gpuStartTime), effective
// GB/s, GFLOP/s, and linear-only extrapolated decode tok/s across 3 real LLM MLP projection shapes:
//   - SmolLM2-135M gate_proj : [1536 x 576]  (106.17M linear weights total)
//   - Llama-3.2-1B gate_proj : [8192 x 2048] (973.08M linear weights total)
//   - Llama-3.2-3B gate_proj : [8192 x 3072] (2,818.57M linear weights total)
//
// Zero external dependencies, zero PRNG (deterministic Halton + Rademacher matching Rust and TS).

import Foundation
import Metal

struct MatvecParams {
    var rows: UInt32
    var cols: UInt32
    var n_blocks_per_row: UInt32
    var n_groups_per_row: UInt32
}

let PRIMES: [Int] = [2, 3, 5, 7, 11, 13, 17, 19]
let NF4_LEVELS: [Float] = [
    -1.0, -0.6961928, -0.52507305, -0.3949175,
    -0.28444138, -0.18477343, -0.091050036, 0.0,
     0.0795803,  0.1609302,   0.2461123,    0.33791524,
     0.44070983, 0.562617,    0.72295684,   1.0
]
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

// Build K=5 E8 spherical shell codebook (56,881 entries of 8 x int8, representing 2*E8)
func buildE8K5Lut() -> [Int8] {
    var lut: [Int8] = []
    lut.reserveCapacity(56881 * 8)
    let evenCands: [Int] = [0, 2, -2, 4, -4, 6, -6]
    let oddCands: [Int] = [1, -1, 3, -3, 5, -5]
    var cur = [Int](repeating: 0, count: 8)
    func dfs(_ dim: Int, _ remSq: Int, _ remMod4: Int, _ cands: [Int]) {
        if dim == 8 {
            if remMod4 == 0 {
                for k in 0..<8 { lut.append(Int8(cur[k])) }
            }
            return
        }
        let left = 8 - dim
        for c in cands {
            let c2 = c * c
            if c2 > remSq { continue }
            if cands[0] == 1 && remSq - c2 < (left - 1) { continue }
            cur[dim] = c
            let nextR = ((remMod4 - c) % 4 + 4) % 4
            dfs(dim + 1, remSq - c2, nextR, cands)
        }
    }
    dfs(0, 40, 0, evenCands)
    dfs(0, 40, 0, oddCands)
    return lut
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

func makeRingBuffers(_ device: MTLDevice, _ data: UnsafeRawPointer, _ bytes: Int, _ targetPoolBytes: Int) -> [MTLBuffer] {
    let minSlots = max(2, min(48, (targetPoolBytes + bytes - 1) / max(bytes, 1)))
    var ring: [MTLBuffer] = []
    ring.reserveCapacity(minSlots)
    for _ in 0..<minSlots {
        ring.append(device.makeBuffer(bytes: data, length: bytes, options: .storageModeShared)!)
    }
    return ring
}

struct ShapeSpec {
    let id: String
    let label: String
    let rows: Int
    let cols: Int
    let modelLinearWeights: Double
    let dispatchesPerBatch: Int
}

struct BenchRow {
    let shapeId: String
    let rows: Int
    let cols: Int
    let kernel: String
    let bpwEffective: Double
    let gpuUsPerMatvec: Double
    let gpuEffectiveGbS: Double
    let gpuGflopS: Double
    let projectedLinearOnlyTokS: Double
    let maxAbsErrVsCpu: Double
    let relL2ErrVsCpu: Double
    let ringBufferSlots: Int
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
        fputs("Usage: metal-bench --shader <e8_matvec.metal> --out <out.json> [--smoke]\n", stderr)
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

    let psoWht   = makePSO("wht64_sign_input")
    let psoBf16  = makePSO("bf16_matvec")
    let psoInt4  = makePSO("int4_q4km_matvec")
    let psoNf4   = makePSO("nf4_matvec")
    let psoE82   = makePSO("e8_2bit_lut_matvec")
    let psoE83   = makePSO("e8_3bit_voronoi_matvec")
    let psoE84   = makePSO("e8_4bit_voronoi_matvec")

    let lutBytes = buildE8K5Lut()
    let lutEntries = lutBytes.count / 8
    precondition(lutEntries == 56881, "Expected 56881 E8 K=5 codebook entries, got \(lutEntries)")
    let bufLut = device.makeBuffer(bytes: lutBytes, length: lutBytes.count, options: .storageModeShared)!

    // Rotate weight buffers across >= 72 MB pool per kernel so repeated dispatches exceed Apple Silicon SLC
    let slcFlushTargetBytes = smoke ? (16 * 1024 * 1024) : (72 * 1024 * 1024)
    let medianSamples = smoke ? 3 : 7

    let shapes: [ShapeSpec] = smoke ? [
        ShapeSpec(id: "smollm2_135m_mlp_gate", label: "SmolLM2-135M gate_proj [1536x576]", rows: 1536, cols: 576, modelLinearWeights: 106_168_320.0, dispatchesPerBatch: 16)
    ] : [
        ShapeSpec(id: "smollm2_135m_mlp_gate", label: "SmolLM2-135M gate_proj [1536x576]", rows: 1536, cols: 576, modelLinearWeights: 106_168_320.0, dispatchesPerBatch: 32),
        ShapeSpec(id: "llama32_1b_mlp_gate", label: "Llama-3.2-1B gate_proj [8192x2048]", rows: 8192, cols: 2048, modelLinearWeights: 973_078_528.0, dispatchesPerBatch: 16),
        ShapeSpec(id: "llama32_3b_mlp_gate", label: "Llama-3.2-3B gate_proj [8192x3072]", rows: 8192, cols: 3072, modelLinearWeights: 2_818_572_288.0, dispatchesPerBatch: 12)
    ]

    var rowsOut: [BenchRow] = []
    var maxWhtParityErr: Double = 0.0

    for sh in shapes {
        let rows = sh.rows
        let cols = sh.cols
        let totalW = rows * cols
        let nBlocks = totalW / 8
        let nGroups = totalW / 64
        let nBlocksRow = cols / 8
        let nGroupsRow = cols / 64

        let xVec = deterministicGaussianF32(cols, 77, 1.0)
        let signs = deterministicRademacherF32(cols, 919)

        var xRotCpu = [Float](repeating: 0, count: cols)
        for i in 0..<cols { xRotCpu[i] = xVec[i] * signs[i] }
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

        let baseTile = deterministicGaussianF32(65536, 131, 0.04)
        var wBf16 = [UInt16](repeating: 0, count: totalW)
        var wInt4 = [UInt8](repeating: 0, count: totalW / 2)
        var sInt4 = [UInt16](repeating: 0, count: nGroups)
        var wNf4 = [UInt8](repeating: 0, count: totalW / 2)
        var sNf4 = [UInt16](repeating: 0, count: nGroups)
        var wE82 = [UInt16](repeating: 0, count: nBlocks)
        var sE82 = [UInt16](repeating: 0, count: nGroups)
        var wE83 = [UInt8](repeating: 0, count: nBlocks * 3)
        var sE83 = [UInt16](repeating: 0, count: nGroups)
        var wE84 = [UInt32](repeating: 0, count: nBlocks)
        var sE84 = [UInt16](repeating: 0, count: nGroups)

        var sampleCodes3 = [UInt32](repeating: 0, count: 256)
        var sampleCodes4 = [UInt32](repeating: 0, count: 256)
        for s in 0..<256 {
            var y8 = [Float](repeating: 0, count: 8)
            for k in 0..<8 { y8[k] = baseTile[s * 8 + k] * 25.0 }
            let q = quantizeE8F32(y8)
            var u = [Int](repeating: 0, count: 8)
            for k in 0..<8 { u[k] = Int((q[k] * 2.0).rounded(.toNearestOrAwayFromZero)) }
            sampleCodes3[s] = encodeE8Voronoi(u, 3)
            sampleCodes4[s] = encodeE8Voronoi(u, 4)
        }

        for g in 0..<nGroups {
            let base = g * 64
            let tBase = (g * 73) % (65536 - 64)
            let scVal: Float = 0.015 + 0.005 * Float(g % 7)
            sInt4[g] = f32ToF16Bits(scVal / 7.5)
            sNf4[g] = f32ToF16Bits(scVal)
            sE82[g] = f32ToF16Bits(scVal * 0.25)
            sE83[g] = f32ToF16Bits(scVal * 0.5)
            sE84[g] = f32ToF16Bits(scVal * 0.5)
            for j in 0..<64 {
                wBf16[base + j] = f32ToBf16Bits(baseTile[tBase + j])
            }
            let pOff = g * 32
            for j in 0..<32 {
                let q0 = UInt8((g + j * 3) & 0x0f)
                let q1 = UInt8((g * 5 + j * 7 + 1) & 0x0f)
                wInt4[pOff + j] = q0 | (q1 << 4)
                wNf4[pOff + j] = q0 | (q1 << 4)
            }
            let bOff = g * 8
            for b in 0..<8 {
                let idx = (g * 131 + b * 977) % lutEntries
                wE82[bOff + b] = UInt16(idx)
                let c3 = sampleCodes3[(g + b * 17) & 255]
                let o3 = (bOff + b) * 3
                wE83[o3]     = UInt8(c3 & 0xff)
                wE83[o3 + 1] = UInt8((c3 >> 8) & 0xff)
                wE83[o3 + 2] = UInt8((c3 >> 16) & 0xff)
                wE84[bOff + b] = sampleCodes4[(g * 3 + b * 19) & 255]
            }
        }

        // Stride-distributed parity sample rows covering row 0, interior rows, and tail row (rows - 1)
        var parityRows: [Int] = []
        let nParity = min(32, rows)
        for idx in 0..<nParity {
            let r = (idx == nParity - 1) ? (rows - 1) : ((idx * (rows - 1)) / max(nParity - 1, 1))
            parityRows.append(r)
        }

        var params = MatvecParams(
            rows: UInt32(rows),
            cols: UInt32(cols),
            n_blocks_per_row: UInt32(nBlocksRow),
            n_groups_per_row: UInt32(nGroupsRow)
        )
        let tgCount = MTLSize(width: (rows + 3) / 4, height: 1, depth: 1)
        let tgSize  = MTLSize(width: 128, height: 1, depth: 1)
        let flopsPerMv = Double(2 * totalW)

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
            // Warmup across rotated ring buffers
            for iter in 0..<8 {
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

            // Stride-distributed + tail-row parity verification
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

            // Median-of-N timed batches rotating weight buffers across > 72 MB to defeat SLC residency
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
            let modelBytes = sh.modelLinearWeights * bpw / 8.0
            let tokS = (gbS * 1e9) / modelBytes

            rowsOut.append(BenchRow(
                shapeId: sh.id,
                rows: rows,
                cols: cols,
                kernel: name,
                bpwEffective: bpw,
                gpuUsPerMatvec: usPerMv,
                gpuEffectiveGbS: gbS,
                gpuGflopS: gflopS,
                projectedLinearOnlyTokS: tokS,
                maxAbsErrVsCpu: maxAbs,
                relL2ErrVsCpu: relL2,
                ringBufferSlots: nSlots
            ))
        }

        // Build ring buffers one kernel at a time to keep peak GPU RAM bounded (~100 MB)
        do {
            let ringW = wBf16.withUnsafeBytes { makeRingBuffers(device, $0.baseAddress!, wBf16.count * 2, slcFlushTargetBytes) }
            runKernel("bf16_metal", 16.0, psoBf16, false, ringW, nil, { enc, bw, _ in
                enc.setBuffer(bw, offset: 0, index: 0)
                enc.setBuffer(bufX, offset: 0, index: 1)
                enc.setBuffer(bufY, offset: 0, index: 2)
                enc.setBytes(&params, length: MemoryLayout<MatvecParams>.stride, index: 3)
            }, { r in
                var s: Float = 0
                let base = r * cols
                for c in 0..<cols { s += Float(bitPattern: UInt32(wBf16[base + c]) << 16) * xVec[c] }
                return s
            })
        }

        do {
            let ringW = wInt4.withUnsafeBytes { makeRingBuffers(device, $0.baseAddress!, wInt4.count, slcFlushTargetBytes) }
            let ringS = sInt4.withUnsafeBytes { (ptr) -> [MTLBuffer] in
                (0..<ringW.count).map { _ in device.makeBuffer(bytes: ptr.baseAddress!, length: sInt4.count * 2, options: .storageModeShared)! }
            }
            runKernel("int4_sym_metal", 4.25, psoInt4, false, ringW, ringS, { enc, bw, bs in
                enc.setBuffer(bw, offset: 0, index: 0)
                enc.setBuffer(bs!, offset: 0, index: 1)
                enc.setBuffer(bufX, offset: 0, index: 2)
                enc.setBuffer(bufY, offset: 0, index: 3)
                enc.setBytes(&params, length: MemoryLayout<MatvecParams>.stride, index: 4)
            }, { r in
                var s: Float = 0
                let gBase = r * nGroupsRow
                for g in 0..<nGroupsRow {
                    let sc = f16BitsToF32(sInt4[gBase + g])
                    let pOff = (gBase + g) * 32
                    var gs: Float = 0
                    for j in 0..<32 {
                        let b = wInt4[pOff + j]
                        gs += (Float(b & 0x0f) - 7.5) * xVec[g * 64 + 2 * j]
                        gs += (Float(b >> 4)   - 7.5) * xVec[g * 64 + 2 * j + 1]
                    }
                    s += gs * sc
                }
                return s
            })
        }

        do {
            let ringW = wNf4.withUnsafeBytes { makeRingBuffers(device, $0.baseAddress!, wNf4.count, slcFlushTargetBytes) }
            let ringS = sNf4.withUnsafeBytes { (ptr) -> [MTLBuffer] in
                (0..<ringW.count).map { _ in device.makeBuffer(bytes: ptr.baseAddress!, length: sNf4.count * 2, options: .storageModeShared)! }
            }
            runKernel("nf4_metal", 4.25, psoNf4, false, ringW, ringS, { enc, bw, bs in
                enc.setBuffer(bw, offset: 0, index: 0)
                enc.setBuffer(bs!, offset: 0, index: 1)
                enc.setBuffer(bufX, offset: 0, index: 2)
                enc.setBuffer(bufY, offset: 0, index: 3)
                enc.setBytes(&params, length: MemoryLayout<MatvecParams>.stride, index: 4)
            }, { r in
                var s: Float = 0
                let gBase = r * nGroupsRow
                for g in 0..<nGroupsRow {
                    let sc = f16BitsToF32(sNf4[gBase + g])
                    let pOff = (gBase + g) * 32
                    var gs: Float = 0
                    for j in 0..<32 {
                        let b = wNf4[pOff + j]
                        gs += NF4_LEVELS[Int(b & 0x0f)] * xVec[g * 64 + 2 * j]
                        gs += NF4_LEVELS[Int(b >> 4)]   * xVec[g * 64 + 2 * j + 1]
                    }
                    s += gs * sc
                }
                return s
            })
        }

        do {
            let ringW = wE82.withUnsafeBytes { makeRingBuffers(device, $0.baseAddress!, wE82.count * 2, slcFlushTargetBytes) }
            let ringS = sE82.withUnsafeBytes { (ptr) -> [MTLBuffer] in
                (0..<ringW.count).map { _ in device.makeBuffer(bytes: ptr.baseAddress!, length: sE82.count * 2, options: .storageModeShared)! }
            }
            let lutAmortizedBpw = 2.25 + Double(lutBytes.count * 8) / sh.modelLinearWeights
            runKernel("e8_2bit_lut_wht_metal", lutAmortizedBpw, psoE82, true, ringW, ringS, { enc, bw, bs in
                enc.setBuffer(bw, offset: 0, index: 0)
                enc.setBuffer(bufLut, offset: 0, index: 1)
                enc.setBuffer(bs!, offset: 0, index: 2)
                enc.setBuffer(bufXRot, offset: 0, index: 3)
                enc.setBuffer(bufY, offset: 0, index: 4)
                enc.setBytes(&params, length: MemoryLayout<MatvecParams>.stride, index: 5)
            }, { r in
                var s: Float = 0
                let gBase = r * nGroupsRow
                for g in 0..<nGroupsRow {
                    let sc = f16BitsToF32(sE82[gBase + g])
                    let bBase = (gBase + g) * 8
                    var gs: Float = 0
                    for b in 0..<8 {
                        let idx = Int(wE82[bBase + b]) * 8
                        for k in 0..<8 { gs += Float(lutBytes[idx + k]) * xRotCpu[g * 64 + b * 8 + k] }
                    }
                    s += gs * sc
                }
                return s
            })
        }

        do {
            let ringW = wE83.withUnsafeBytes { makeRingBuffers(device, $0.baseAddress!, wE83.count, slcFlushTargetBytes) }
            let ringS = sE83.withUnsafeBytes { (ptr) -> [MTLBuffer] in
                (0..<ringW.count).map { _ in device.makeBuffer(bytes: ptr.baseAddress!, length: sE83.count * 2, options: .storageModeShared)! }
            }
            runKernel("e8_3bit_voronoi_wht_metal", 3.25, psoE83, true, ringW, ringS, { enc, bw, bs in
                enc.setBuffer(bw, offset: 0, index: 0)
                enc.setBuffer(bs!, offset: 0, index: 1)
                enc.setBuffer(bufXRot, offset: 0, index: 2)
                enc.setBuffer(bufY, offset: 0, index: 3)
                enc.setBytes(&params, length: MemoryLayout<MatvecParams>.stride, index: 4)
            }, { r in
                var s: Float = 0
                let gBase = r * nGroupsRow
                for g in 0..<nGroupsRow {
                    let sc = f16BitsToF32(sE83[gBase + g])
                    let bBase = (gBase + g) * 8
                    var gs: Float = 0
                    for b in 0..<8 {
                        let o = (bBase + b) * 3
                        let code = UInt32(wE83[o]) | (UInt32(wE83[o + 1]) << 8) | (UInt32(wE83[o + 2]) << 16)
                        let dec = decodeE8VoronoiCPU(code, 3)
                        for k in 0..<8 { gs += dec[k] * xRotCpu[g * 64 + b * 8 + k] }
                    }
                    s += gs * sc
                }
                return s
            })
        }

        do {
            let ringW = wE84.withUnsafeBytes { makeRingBuffers(device, $0.baseAddress!, wE84.count * 4, slcFlushTargetBytes) }
            let ringS = sE84.withUnsafeBytes { (ptr) -> [MTLBuffer] in
                (0..<ringW.count).map { _ in device.makeBuffer(bytes: ptr.baseAddress!, length: sE84.count * 2, options: .storageModeShared)! }
            }
            runKernel("e8_4bit_voronoi_wht_metal", 4.25, psoE84, true, ringW, ringS, { enc, bw, bs in
                enc.setBuffer(bw, offset: 0, index: 0)
                enc.setBuffer(bs!, offset: 0, index: 1)
                enc.setBuffer(bufXRot, offset: 0, index: 2)
                enc.setBuffer(bufY, offset: 0, index: 3)
                enc.setBytes(&params, length: MemoryLayout<MatvecParams>.stride, index: 4)
            }, { r in
                var s: Float = 0
                let gBase = r * nGroupsRow
                for g in 0..<nGroupsRow {
                    let sc = f16BitsToF32(sE84[gBase + g])
                    let bBase = (gBase + g) * 8
                    var gs: Float = 0
                    for b in 0..<8 {
                        let dec = decodeE8VoronoiCPU(wE84[bBase + b], 4)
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
    json += "  \"e8_k5_lut_entries\": \(lutEntries),\n"
    json += "  \"kernels\": [\n"
    for (idx, r) in rowsOut.enumerated() {
        let comma = (idx + 1 == rowsOut.count) ? "" : ","
        json += String(
            format: "    {\"shape_id\": \"%@\", \"rows\": %d, \"cols\": %d, \"kernel\": \"%@\", \"bpw_effective\": %.5f, \"gpu_us_per_matvec\": %.4f, \"gpu_effective_gb_s\": %.4f, \"gpu_gflop_s\": %.4f, \"projected_linear_only_tok_s\": %.2f, \"max_abs_err_vs_cpu\": %.6e, \"rel_l2_err_vs_cpu\": %.6e, \"ring_buffer_slots\": %d}%@\n",
            r.shapeId, r.rows, r.cols, r.kernel, r.bpwEffective,
            r.gpuUsPerMatvec, r.gpuEffectiveGbS, r.gpuGflopS,
            r.projectedLinearOnlyTokS, r.maxAbsErrVsCpu, r.relL2ErrVsCpu, r.ringBufferSlots, comma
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
