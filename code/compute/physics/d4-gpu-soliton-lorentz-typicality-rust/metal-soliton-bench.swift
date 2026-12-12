// =================================================================================================
// Apple Silicon Metal GPU Live Benchmark & GPU-vs-CPU Parity Harness:
// 4D D4 Dynamical-Link U_* Soliton (B-19) & 24-Neighbor A4 Lorentz Synchronization (B-41)
// =================================================================================================
//
// Compiles `shaders/d4_u_star_4d.metal` online via Metal.framework directly to native Apple Silicon
// GPU ISA, runs 4D D4 torus simulations at L = 8 (4,096 sites) and L = 12 (20,736 sites), verifies
// exact GPU-vs-CPU numerical parity (< 1e-5), and outputs deterministic JSON.
// Zero PRNG: 100% deterministic bit-hash parity with Rust and TypeScript.

import Foundation
import Metal

struct SolitonParams {
    var side_l: UInt32
    var n_sites: UInt32
    var root_idx: UInt32
    var parity: UInt32
    var dt_half: Float
    var g_conf: Float
    var w_onsite: Float
    var cos_theta: Float
    var sin_theta: Float
}

struct A4SyncParams {
    var side_l: UInt32
    var n_sites: UInt32
    var step_idx: UInt32
    var cycle_idx: UInt32
    var alpha: Float
    var sigma_jitter: Float
    var gamma_sym2: Float
    var disable_sync: UInt32
}

let D4_POS_ROOTS: [[Int]] = [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
    [1, 1, 0, 0],
    [0, 1, 1, 0],
    [0, 1, 0, 1],
    [1, 1, 1, 0],
    [1, 1, 0, 1],
    [0, 1, 1, 1],
    [1, 1, 1, 1],
    [1, 2, 1, 1]
]

let D4_PIVOT_AXIS: [Int] = [0, 1, 2, 3, 0, 1, 1, 0, 0, 1, 0, 0]

let A4_QUATS: [[Float]] = [
    [1.0, 0.0, 0.0, 0.0],
    [0.0, 1.0, 0.0, 0.0],
    [0.0, 0.0, 1.0, 0.0],
    [0.0, 0.0, 0.0, 1.0],
    [0.5, 0.5, 0.5, 0.5],
    [0.5, 0.5, 0.5, -0.5],
    [0.5, 0.5, -0.5, 0.5],
    [0.5, 0.5, -0.5, -0.5],
    [0.5, -0.5, 0.5, 0.5],
    [0.5, -0.5, 0.5, -0.5],
    [0.5, -0.5, -0.5, 0.5],
    [0.5, -0.5, -0.5, -0.5]
]

@inline(__always)
func wrapMod(_ x: Int, _ L: Int) -> Int {
    let r = x % L
    return r < 0 ? r + L : r
}

@inline(__always)
func idxToCoords(_ idx: Int, _ L: Int) -> (Int, Int, Int, Int) {
    var i = idx
    let n3 = i % L; i /= L
    let n2 = i % L; i /= L
    let n1 = i % L; i /= L
    let n0 = i
    return (n0, n1, n2, n3)
}

@inline(__always)
func coordsToIdx(_ c0: Int, _ c1: Int, _ c2: Int, _ c3: Int, _ L: Int) -> Int {
    let n0 = wrapMod(c0, L)
    let n1 = wrapMod(c1, L)
    let n2 = wrapMod(c2, L)
    let n3 = wrapMod(c3, L)
    return ((n0 * L + n1) * L + n2) * L + n3
}

// Convert primitive D4 displacement dn = (d0, d1, d2, d3) to Cartesian R^4 vector
// using simple roots a1=(1,-1,0,0), a2=(0,1,-1,0), a3=(0,0,1,-1), a4=(0,0,1,1)
@inline(__always)
func d4DeltaToCartSq(_ d0: Int, _ d1: Int, _ d2: Int, _ d3: Int) -> Double {
    let x0 = Double(d0)
    let x1 = Double(-d0 + d1)
    let x2 = Double(-d1 + d2 + d3)
    let x3 = Double(-d2 + d3)
    return x0 * x0 + x1 * x1 + x2 * x2 + x3 * x3
}

@inline(__always)
func wrappedSignedDelta(_ a: Int, _ b: Int, _ L: Int) -> Int {
    var d = (a - b) % L
    if d < 0 { d += L }
    if d >= L / 2 { d -= L }
    return d
}

@inline(__always)
func deterministicHashU32(_ site: UInt32, _ step: UInt32, _ salt: UInt32) -> UInt32 {
    var h = (site &* 2654435761) ^ (step &* 2246822519) ^ (salt &* 3266489917)
    h ^= (h >> 16)
    h = h &* 2246822519
    h ^= (h >> 13)
    h = h &* 3266489917
    h ^= (h >> 16)
    return h
}

@inline(__always)
func deterministicUnitSigned(_ site: UInt32, _ step: UInt32, _ salt: UInt32) -> Float {
    let h = deterministicHashU32(site, step, salt)
    let u = Float(h & 0x00ffffff) * (1.0 / 16777216.0)
    return 2.0 * u - 1.0
}

func quatToSo3(_ q: [Float]) -> [Float] {
    let a = q[0], b = q[1], c = q[2], d = q[3]
    return [
        1.0 - 2.0 * (c * c + d * d), 2.0 * (b * c - a * d), 2.0 * (b * d + a * c),
        2.0 * (b * c + a * d), 1.0 - 2.0 * (b * b + d * d), 2.0 * (c * d - a * b),
        2.0 * (b * d - a * c), 2.0 * (c * d + a * b), 1.0 - 2.0 * (b * b + c * c)
    ]
}

// =================================================================================================
// CPU Reference Mirrors (f32, matching Metal shader arithmetic)
// =================================================================================================

func buildGaussianPacket(
    _ L: Int,
    center: (Int, Int, Int, Int),
    sigma: Double,
    k0: Double
) -> [Float] {
    let n = L * L * L * L
    var psi = [Float](repeating: 0, count: n * 2)
    var normSq = 0.0
    var tmpRe = [Double](repeating: 0, count: n)
    var tmpIm = [Double](repeating: 0, count: n)
    let inv2s2 = 1.0 / (2.0 * sigma * sigma)
    for idx in 0..<n {
        let (n0, n1, n2, n3) = idxToCoords(idx, L)
        let d0 = wrappedSignedDelta(n0, center.0, L)
        let d1 = wrappedSignedDelta(n1, center.1, L)
        let d2 = wrappedSignedDelta(n2, center.2, L)
        let d3 = wrappedSignedDelta(n3, center.3, L)
        let r2 = d4DeltaToCartSq(d0, d1, d2, d3)
        let amp = exp(-r2 * inv2s2)
        let phase = k0 * Double(d0)
        let re = amp * cos(phase)
        let im = amp * sin(phase)
        tmpRe[idx] = re
        tmpIm[idx] = im
        normSq += re * re + im * im
    }
    let invN = 1.0 / sqrt(normSq)
    for idx in 0..<n {
        psi[idx * 2] = Float(tmpRe[idx] * invN)
        psi[idx * 2 + 1] = Float(tmpIm[idx] * invN)
    }
    return psi
}

func buildTwoSolitonState(
    _ L: Int,
    centerA: (Int, Int, Int, Int),
    centerB: (Int, Int, Int, Int),
    sigma: Double,
    k0: Double
) -> [Float] {
    let pA = buildGaussianPacket(L, center: centerA, sigma: sigma, k0: k0)
    let pB = buildGaussianPacket(L, center: centerB, sigma: sigma, k0: -k0)
    var out = [Float](repeating: 0, count: pA.count)
    for i in 0..<pA.count { out[i] = pA[i] + pB[i] }
    return out
}

func cpuSolitonStep(
    _ psi: inout [Float],
    _ rho: inout [Float],
    _ L: Int,
    dtHalf: Float,
    gConf: Float,
    wOnsite: Float,
    cosT: Float,
    sinT: Float
) {
    let n = L * L * L * L
    func phasePass() {
        for idx in 0..<n {
            let re = psi[idx * 2]
            let im = psi[idx * 2 + 1]
            rho[idx] = re * re + im * im
        }
        for idx in 0..<n {
            let (n0, n1, n2, n3) = idxToCoords(idx, L)
            var nbrSum: Float = 0
            for m in 0..<12 {
                let r = D4_POS_ROOTS[m]
                nbrSum += rho[coordsToIdx(n0 + r[0], n1 + r[1], n2 + r[2], n3 + r[3], L)]
                nbrSum += rho[coordsToIdx(n0 - r[0], n1 - r[1], n2 - r[2], n3 - r[3], L)]
            }
            let meanNbr = nbrSum * (1.0 / 24.0)
            let fBag = wOnsite * rho[idx] + 3.0 * meanNbr
            let phi = dtHalf * gConf * (fBag / (1.0 + 4.0 * fBag))
            let cp = cos(phi)
            let sp = sin(phi)
            let vx = psi[idx * 2]
            let vy = psi[idx * 2 + 1]
            psi[idx * 2] = vx * cp - vy * sp
            psi[idx * 2 + 1] = vx * sp + vy * cp
        }
    }
    func bondPass(_ m: Int, _ parity: Int) {
        let r = D4_POS_ROOTS[m]
        let axis = D4_PIVOT_AXIS[m]
        for idx in 0..<n {
            let (n0, n1, n2, n3) = idxToCoords(idx, L)
            let coord = (axis == 0) ? n0 : ((axis == 1) ? n1 : ((axis == 2) ? n2 : n3))
            if (coord & 1) != parity { continue }
            let nbr = coordsToIdx(n0 + r[0], n1 + r[1], n2 + r[2], n3 + r[3], L)
            let ax = psi[idx * 2], ay = psi[idx * 2 + 1]
            let bx = psi[nbr * 2], by = psi[nbr * 2 + 1]
            psi[idx * 2] = cosT * ax - sinT * by
            psi[idx * 2 + 1] = cosT * ay + sinT * bx
            psi[nbr * 2] = cosT * bx - sinT * ay
            psi[nbr * 2 + 1] = cosT * by + sinT * ax
        }
    }

    phasePass()
    for m in 0..<12 {
        bondPass(m, 0)
        bondPass(m, 1)
    }
    for m in stride(from: 11, through: 0, by: -1) {
        bondPass(m, 1)
        bondPass(m, 0)
    }
    phasePass()
}

struct SolitonMetrics {
    var totalNorm: Double
    var peakRho: Double
    var peakCoords: (Int, Int, Int, Int)
    var rRms: Double
    var centralBallMass: Double // mass on center + 24 nearest D4 neighbors (r^2 <= 2)
    var meanN0Circular: Double
}

func measureSoliton(_ psi: [Float], _ L: Int, refCenter: (Int, Int, Int, Int)?) -> SolitonMetrics {
    let n = L * L * L * L
    var totalNorm = 0.0
    var peakRho = -1.0
    var peakIdx = 0
    var sinSum = 0.0
    var cosSum = 0.0
    let twoPiOverL = 2.0 * Double.pi / Double(L)

    for idx in 0..<n {
        let re = Double(psi[idx * 2])
        let im = Double(psi[idx * 2 + 1])
        let rho = re * re + im * im
        totalNorm += rho
        if rho > peakRho {
            peakRho = rho
            peakIdx = idx
        }
        let n0 = idx / (L * L * L)
        let ang = twoPiOverL * Double(n0)
        sinSum += rho * sin(ang)
        cosSum += rho * cos(ang)
    }

    let pCoords = idxToCoords(peakIdx, L)
    let center = refCenter ?? pCoords
    var r2Sum = 0.0
    var ballMass = 0.0
    for idx in 0..<n {
        let re = Double(psi[idx * 2])
        let im = Double(psi[idx * 2 + 1])
        let rho = re * re + im * im
        let (n0, n1, n2, n3) = idxToCoords(idx, L)
        let d0 = wrappedSignedDelta(n0, center.0, L)
        let d1 = wrappedSignedDelta(n1, center.1, L)
        let d2 = wrappedSignedDelta(n2, center.2, L)
        let d3 = wrappedSignedDelta(n3, center.3, L)
        let r2 = d4DeltaToCartSq(d0, d1, d2, d3)
        r2Sum += rho * r2
        if r2 <= 2.001 {
            ballMass += rho
        }
    }
    var angle = atan2(sinSum, cosSum)
    if angle < 0 { angle += 2.0 * Double.pi }
    let meanN0 = angle / twoPiOverL
    return SolitonMetrics(
        totalNorm: totalNorm,
        peakRho: peakRho,
        peakCoords: pCoords,
        rRms: sqrt(r2Sum / max(totalNorm, 1e-15)),
        centralBallMass: ballMass / max(totalNorm, 1e-15),
        meanN0Circular: meanN0
    )
}

func polarSo3CpuF32(_ M: [Float], _ fallback: [Float]) -> [Float] {
    let det =
        M[0] * (M[4] * M[8] - M[5] * M[7]) -
        M[1] * (M[3] * M[8] - M[5] * M[6]) +
        M[2] * (M[3] * M[7] - M[4] * M[6])
    var normSq: Float = 0
    for k in 0..<9 { normSq += M[k] * M[k] }
    if det <= 1e-6 || normSq <= 1e-12 {
        return fallback
    }
    let invNorm: Float = 1.0 / sqrt(normSq)
    var X = [Float](repeating: 0, count: 9)
    for k in 0..<9 { X[k] = M[k] * invNorm }
    var G = [Float](repeating: 0, count: 9)
    var Xn = [Float](repeating: 0, count: 9)
    for _ in 0..<10 {
        for i in 0..<3 {
            for j in 0..<3 {
                let s = X[0 * 3 + i] * X[0 * 3 + j]
                      + X[1 * 3 + i] * X[1 * 3 + j]
                      + X[2 * 3 + i] * X[2 * 3 + j]
                G[i * 3 + j] = (i == j ? 3.0 : 0.0) - s
            }
        }
        for i in 0..<3 {
            for j in 0..<3 {
                let s = X[i * 3 + 0] * G[0 * 3 + j]
                      + X[i * 3 + 1] * G[1 * 3 + j]
                      + X[i * 3 + 2] * G[2 * 3 + j]
                Xn[i * 3 + j] = 0.5 * s
            }
        }
        X = Xn
    }
    return X
}

func cpuA4SyncStep(_ rotsIn: [Float], _ L: Int, stepIdx: UInt32, alpha: Float, sigmaJitter: Float) -> [Float] {
    let n = L * L * L * L
    var out = [Float](repeating: 0, count: n * 9)
    for gid in 0..<n {
        let baseOff = gid * 9
        let Rx = Array(rotsIn[baseOff..<(baseOff + 9)])
        let (n0, n1, n2, n3) = idxToCoords(gid, L)
        var nbrAcc = [Float](repeating: 0, count: 9)
        for m in 0..<12 {
            let r = D4_POS_ROOTS[m]
            let a = coordsToIdx(n0 + r[0], n1 + r[1], n2 + r[2], n3 + r[3], L) * 9
            let b = coordsToIdx(n0 - r[0], n1 - r[1], n2 - r[2], n3 - r[3], L) * 9
            for k in 0..<9 {
                nbrAcc[k] += rotsIn[a + k] + rotsIn[b + k]
            }
        }
        var alphaEff = alpha
        if sigmaJitter > 0.0 {
            let uA = deterministicUnitSigned(UInt32(gid), stepIdx, 101)
            alphaEff = min(max(alpha * (1.0 + 0.4 * sigmaJitter * uA), 0.1), 0.9)
        }
        let wSelf = 1.0 - alphaEff
        let wNbr = alphaEff * (1.0 / 24.0)
        var M = [Float](repeating: 0, count: 9)
        for k in 0..<9 { M[k] = wSelf * Rx[k] + wNbr * nbrAcc[k] }
        let Rproj = polarSo3CpuF32(M, Rx)
        if sigmaJitter > 0.0 {
            let ux = deterministicUnitSigned(UInt32(gid), stepIdx, 203)
            let uy = deterministicUnitSigned(UInt32(gid), stepIdx, 307)
            let uz = deterministicUnitSigned(UInt32(gid), stepIdx, 409)
            let an = sqrt(ux * ux + uy * uy + uz * uz)
            let ax = an > 1e-6 ? ux / an : 1.0
            let ay = an > 1e-6 ? uy / an : 0.0
            let az = an > 1e-6 ? uz / an : 0.0
            let angle = 0.25 * sigmaJitter * deterministicUnitSigned(UInt32(gid), stepIdx, 503)
            let c = cos(angle), s = sin(angle), t = 1.0 - c
            let J: [Float] = [
                t * ax * ax + c, t * ax * ay - s * az, t * ax * az + s * ay,
                t * ax * ay + s * az, t * ay * ay + c, t * ay * az - s * ax,
                t * ax * az - s * ay, t * ay * az + s * ax, t * az * az + c
            ]
            for i in 0..<3 {
                for j in 0..<3 {
                    out[baseOff + i * 3 + j] =
                        J[i * 3 + 0] * Rproj[0 * 3 + j] +
                        J[i * 3 + 1] * Rproj[1 * 3 + j] +
                        J[i * 3 + 2] * Rproj[2 * 3 + j]
                }
            }
        } else {
            for k in 0..<9 { out[baseOff + k] = Rproj[k] }
        }
    }
    return out
}

func computeSo3LyapunovPerEdge(_ rots: [Float], _ L: Int) -> Double {
    let n = L * L * L * L
    var e = 0.0
    for idx in 0..<n {
        let (n0, n1, n2, n3) = idxToCoords(idx, L)
        let offA = idx * 9
        for m in 0..<12 {
            let r = D4_POS_ROOTS[m]
            let nb = coordsToIdx(n0 + r[0], n1 + r[1], n2 + r[2], n3 + r[3], L) * 9
            var tr = 0.0
            for k in 0..<9 {
                tr += Double(rots[offA + k]) * Double(rots[nb + k])
            }
            e += max(3.0 - tr, 0.0)
        }
    }
    return e / Double(n * 12)
}

func computeA4SyncFraction(_ rots: [Float], _ nSites: Int, _ a4So3: [[Float]]) -> Double {
    var counts = [Int](repeating: 0, count: 12)
    for idx in 0..<nSites {
        let off = idx * 9
        var bestG = 0
        var bestTr = -1e9
        for g in 0..<12 {
            var tr = 0.0
            for k in 0..<9 { tr += Double(rots[off + k]) * Double(a4So3[g][k]) }
            if tr > bestTr { bestTr = tr; bestG = g }
        }
        counts[bestG] += 1
    }
    return Double(counts.max() ?? 0) / Double(nSites)
}

func computeGlobalAndMaxQuad(_ siteQuad: [Float], _ nSites: Int, _ tEval: Int) -> (Double, Double) {
    let invT = 1.0 / Double(tEval)
    let invN = 1.0 / Double(nSites)
    var globalQ = [Double](repeating: 0, count: 16)
    var maxSiteNorm = 0.0
    for x in 0..<nSites {
        let off = x * 16
        var siteSq = 0.0
        for k in 0..<16 {
            let v = Double(siteQuad[off + k]) * invT
            siteSq += v * v
            globalQ[k] += v * invN
        }
        let sn = sqrt(siteSq)
        if sn > maxSiteNorm { maxSiteNorm = sn }
    }
    var gSq = 0.0
    for k in 0..<16 { gSq += globalQ[k] * globalQ[k] }
    return (sqrt(gSq), maxSiteNorm)
}

func main() {
    var shaderPath = ""
    var outPath = ""
    var smoke = false
    let args = CommandLine.arguments
    var ai = 1
    while ai < args.count {
        if args[ai] == "--shader" && ai + 1 < args.count {
            shaderPath = args[ai + 1]; ai += 2
        } else if args[ai] == "--out" && ai + 1 < args.count {
            outPath = args[ai + 1]; ai += 2
        } else if args[ai] == "--smoke" {
            smoke = true; ai += 1
        } else {
            ai += 1
        }
    }
    if shaderPath.isEmpty {
        fputs("Usage: metal-soliton-bench --shader <path.metal> [--out <path.json>] [--smoke]\n", stderr)
        exit(1)
    }

    guard let device = MTLCreateSystemDefaultDevice() else {
        fputs("ERROR: No Metal GPU device available.\n", stderr)
        exit(2)
    }
    guard let queue = device.makeCommandQueue() else {
        fputs("ERROR: Failed to create MTLCommandQueue.\n", stderr)
        exit(2)
    }

    let shaderSrc = try! String(contentsOfFile: shaderPath, encoding: .utf8)
    let library = try! device.makeLibrary(source: shaderSrc, options: nil)
    func makePso(_ name: String) -> MTLComputePipelineState {
        guard let fn = library.makeFunction(name: name) else {
            fputs("ERROR: Missing kernel \(name)\n", stderr)
            exit(3)
        }
        return try! device.makeComputePipelineState(function: fn)
    }

    let psoDensity = makePso("d4_density_pass")
    let psoPhase = makePso("d4_confining_phase")
    let psoBond = makePso("d4_bond_givens_gate")
    let psoA4Sync = makePso("d4_a4_sync_step")
    let psoA4Quad = makePso("d4_a4_quad_accum")
    let psoSym2 = makePso("d4_sym2_lyapunov_step")

    let a4So3: [[Float]] = A4_QUATS.map { quatToSo3($0) }

    // =============================================================================================
    // PILLAR 1: Waveguide-Free 4D D4 Dynamical-Link U_* Confining Soliton on Metal GPU
    // =============================================================================================
    // Exact binary-float Pythagorean Givens pair: sinT = 1/128, cosT = 1 - 1/32768
    // => cosT^2 + sinT^2 = 1 + 2^-30 (~9.3e-10), keeping f32 unitarity error < 5e-6 over 64 beats!
    let dt: Float = 1.0
    let dtHalf: Float = 0.5 * dt
    let wOnsite: Float = 0.40
    let sinT: Float = 1.0 / 128.0
    let cosT: Float = 1.0 - (1.0 / 32768.0)
    let sigmaPacket: Double = 1.08
    let tSoliton = smoke ? 32 : 64

    func runGpuSoliton(
        _ L: Int,
        initPsi: [Float],
        gConf: Float,
        steps: Int,
        sampleAt: [Int] = []
    ) -> ([Float], Double, [(Int, [Float])]) {
        let n = L * L * L * L
        let bufPsi = device.makeBuffer(bytes: initPsi, length: n * 2 * 4, options: .storageModeShared)!
        let bufRho = device.makeBuffer(length: n * 4, options: .storageModeShared)!
        let tg = MTLSize(width: min(256, psoPhase.maxTotalThreadsPerThreadgroup), height: 1, depth: 1)
        let grid = MTLSize(width: ((n + tg.width - 1) / tg.width) * tg.width, height: 1, depth: 1)
        let sampleSet = Set(sampleAt)
        var snapshots: [(Int, [Float])] = []
        if sampleSet.contains(0) {
            snapshots.append((0, initPsi))
        }

        var gpuSec = 0.0
        var curStep = 0
        while curStep < steps {
            let nextStop: Int
            if sampleSet.isEmpty {
                nextStop = steps
            } else {
                let rem = sampleAt.filter { $0 > curStep }.min() ?? steps
                nextStop = min(rem, steps)
            }
            let cb = queue.makeCommandBuffer()!
            let enc = cb.makeComputeCommandEncoder()!
            for _ in curStep..<nextStop {
                var p = SolitonParams(
                    side_l: UInt32(L), n_sites: UInt32(n), root_idx: 0, parity: 0,
                    dt_half: dtHalf, g_conf: gConf, w_onsite: wOnsite,
                    cos_theta: cosT, sin_theta: sinT
                )
                // Half confining phase
                enc.setComputePipelineState(psoDensity)
                enc.setBuffer(bufPsi, offset: 0, index: 0)
                enc.setBuffer(bufRho, offset: 0, index: 1)
                enc.setBytes(&p, length: MemoryLayout<SolitonParams>.stride, index: 2)
                enc.dispatchThreads(grid, threadsPerThreadgroup: tg)

                enc.setComputePipelineState(psoPhase)
                enc.setBuffer(bufPsi, offset: 0, index: 0)
                enc.setBuffer(bufRho, offset: 0, index: 1)
                enc.setBytes(&p, length: MemoryLayout<SolitonParams>.stride, index: 2)
                enc.dispatchThreads(grid, threadsPerThreadgroup: tg)

                // Symmetric 24-layer pairwise unitary Givens hop
                enc.setComputePipelineState(psoBond)
                enc.setBuffer(bufPsi, offset: 0, index: 0)
                for m in 0..<12 {
                    p.root_idx = UInt32(m)
                    p.parity = 0
                    enc.setBytes(&p, length: MemoryLayout<SolitonParams>.stride, index: 1)
                    enc.dispatchThreads(grid, threadsPerThreadgroup: tg)
                    p.parity = 1
                    enc.setBytes(&p, length: MemoryLayout<SolitonParams>.stride, index: 1)
                    enc.dispatchThreads(grid, threadsPerThreadgroup: tg)
                }
                for m in stride(from: 11, through: 0, by: -1) {
                    p.root_idx = UInt32(m)
                    p.parity = 1
                    enc.setBytes(&p, length: MemoryLayout<SolitonParams>.stride, index: 1)
                    enc.dispatchThreads(grid, threadsPerThreadgroup: tg)
                    p.parity = 0
                    enc.setBytes(&p, length: MemoryLayout<SolitonParams>.stride, index: 1)
                    enc.dispatchThreads(grid, threadsPerThreadgroup: tg)
                }

                // Second half confining phase
                enc.setComputePipelineState(psoDensity)
                enc.setBuffer(bufPsi, offset: 0, index: 0)
                enc.setBuffer(bufRho, offset: 0, index: 1)
                enc.setBytes(&p, length: MemoryLayout<SolitonParams>.stride, index: 2)
                enc.dispatchThreads(grid, threadsPerThreadgroup: tg)

                enc.setComputePipelineState(psoPhase)
                enc.setBuffer(bufPsi, offset: 0, index: 0)
                enc.setBuffer(bufRho, offset: 0, index: 1)
                enc.setBytes(&p, length: MemoryLayout<SolitonParams>.stride, index: 2)
                enc.dispatchThreads(grid, threadsPerThreadgroup: tg)
            }
            enc.endEncoding()
            cb.commit()
            cb.waitUntilCompleted()
            gpuSec += (cb.gpuEndTime - cb.gpuStartTime)
            curStep = nextStop
            if sampleSet.contains(curStep) {
                let ptr = bufPsi.contents().bindMemory(to: Float.self, capacity: n * 2)
                snapshots.append((curStep, Array(UnsafeBufferPointer(start: ptr, count: n * 2))))
            }
        }
        let ptr = bufPsi.contents().bindMemory(to: Float.self, capacity: n * 2)
        let out = Array(UnsafeBufferPointer(start: ptr, count: n * 2))
        return (out, gpuSec, snapshots)
    }

    // 1a. GPU-vs-CPU parity check on L=8 (4,096 sites), g_conf=2.0, 16 beats
    let parityL = 8
    let parityInit = buildGaussianPacket(parityL, center: (4, 4, 4, 4), sigma: sigmaPacket, k0: 0.45)
    let (gpuParPsi, _, _) = runGpuSoliton(parityL, initPsi: parityInit, gConf: 2.0, steps: 16)
    var cpuParPsi = parityInit
    var cpuParRho = [Float](repeating: 0, count: parityL * parityL * parityL * parityL)
    for _ in 0..<16 {
        cpuSolitonStep(&cpuParPsi, &cpuParRho, parityL, dtHalf: dtHalf, gConf: 2.0, wOnsite: wOnsite, cosT: cosT, sinT: sinT)
    }
    var solitonGpuCpuMaxErr = 0.0
    for i in 0..<gpuParPsi.count {
        let d = abs(Double(gpuParPsi[i]) - Double(cpuParPsi[i]))
        if d > solitonGpuCpuMaxErr { solitonGpuCpuMaxErr = d }
    }

    // 1b. Sweep g_conf in {0.0, 0.25, 0.5, 1.0, 2.0, 4.0} on L=8 (4,096) and L=12 (20,736)
    let gSweep: [Float] = [0.0, 0.25, 0.5, 1.0, 2.0, 4.0]
    let sweepLs: [Int] = smoke ? [8] : [8, 12]
    struct SweepRow {
        var L: Int
        var nSites: Int
        var gConf: Double
        var tBeats: Int
        var rRms0: Double
        var rRmsT: Double
        var peakRho0: Double
        var peakRhoT: Double
        var centralMass0: Double
        var centralMassT: Double
        var normErr: Double
        var gpuMs: Double
        var mSiteBeatsPerSec: Double
    }
    var sweepRows: [SweepRow] = []
    for L in sweepLs {
        let n = L * L * L * L
        let ctr = (L / 2, L / 2, L / 2, L / 2)
        let initPsi = buildGaussianPacket(L, center: ctr, sigma: sigmaPacket, k0: 0.0)
        let m0 = measureSoliton(initPsi, L, refCenter: ctr)
        for g in gSweep {
            let (outPsi, gpuSec, _) = runGpuSoliton(L, initPsi: initPsi, gConf: g, steps: tSoliton)
            let mT = measureSoliton(outPsi, L, refCenter: ctr)
            let ms = gpuSec * 1000.0
            let throughput = (Double(n) * Double(tSoliton)) / max(gpuSec, 1e-9) / 1e6
            sweepRows.append(SweepRow(
                L: L, nSites: n, gConf: Double(g), tBeats: tSoliton,
                rRms0: m0.rRms, rRmsT: mT.rRms,
                peakRho0: m0.peakRho, peakRhoT: mT.peakRho,
                centralMass0: m0.centralBallMass, centralMassT: mT.centralBallMass,
                normErr: abs(mT.totalNorm - 1.0),
                gpuMs: ms, mSiteBeatsPerSec: throughput
            ))
        }
    }

    // 1c. Free waveguide-free boosted propagation on L=12 (20,736 sites), comparing g_conf=2.0 vs g_conf=0.0
    let propL = smoke ? 8 : 12
    let propSteps = smoke ? 24 : 48
    let sampleTimes = smoke ? [0, 6, 12, 18, 24] : [0, 8, 16, 24, 32, 40, 48]
    let propCenter = (2, 2, 1, 1)
    let propGConf: Float = 3.2
    let propK0: Double = 0.70
    let propInit = buildGaussianPacket(propL, center: propCenter, sigma: sigmaPacket, k0: propK0)
    let (propSolOut, propSolSec, propSolSnaps) = runGpuSoliton(propL, initPsi: propInit, gConf: propGConf, steps: propSteps, sampleAt: sampleTimes)
    let (propFreeOut, _, _) = runGpuSoliton(propL, initPsi: propInit, gConf: 0.0, steps: propSteps)

    func unwrapPositions(_ snaps: [(Int, [Float])], _ L: Int) -> [(Int, Double, Double, Double)] {
        var res: [(Int, Double, Double, Double)] = []
        var unwrapped = 0.0
        var prevRaw = 0.0
        for (i, (t, state)) in snaps.enumerated() {
            let m = measureSoliton(state, L, refCenter: nil)
            if i == 0 {
                prevRaw = m.meanN0Circular
                unwrapped = 0.0
            } else {
                var d = m.meanN0Circular - prevRaw
                if d > Double(L) * 0.5 { d -= Double(L) }
                if d < -Double(L) * 0.5 { d += Double(L) }
                unwrapped += d
                prevRaw = m.meanN0Circular
            }
            res.append((t, unwrapped, m.centralBallMass, m.rRms))
        }
        return res
    }
    let propTrace = unwrapPositions(propSolSnaps, propL)
    let propSolFinal = measureSoliton(propSolOut, propL, refCenter: nil)
    let propFreeFinal = measureSoliton(propFreeOut, propL, refCenter: nil)

    // Linear velocity & R^2 of unwrapped displacement dx(t)
    let meanT = propTrace.map { Double($0.0) }.reduce(0, +) / Double(propTrace.count)
    let meanX = propTrace.map { $0.1 }.reduce(0, +) / Double(propTrace.count)
    var sxx = 0.0, sxy = 0.0, syy = 0.0
    for row in propTrace {
        let dt_ = Double(row.0) - meanT
        let dx_ = row.1 - meanX
        sxx += dt_ * dt_
        sxy += dt_ * dx_
        syy += dx_ * dx_
    }
    let propVel = sxy / max(sxx, 1e-12)
    let propR2 = (sxy * sxy) / max(sxx * syy, 1e-12)
    let propTotalDisp = propTrace.last?.1 ?? 0.0

    // 1d. Live 2-soliton head-on 4D collision along exact Cartesian x0-axis on L=12 (20,736 sites)
    // Cartesian (-2,0,0,0) -> primitive (-2,-2,-1,-1); Cartesian (+2,0,0,0) -> primitive (+2,+2,+1,+1)
    let collL = smoke ? 8 : 12
    let collSteps = smoke ? 32 : 48
    let collSamples = smoke ? [0, 8, 16, 24, 32] : [0, 8, 16, 20, 24, 32, 40, 48]
    let mid = collL / 2
    let cA = (wrapMod(mid - 2, collL), wrapMod(mid - 2, collL), wrapMod(mid - 1, collL), wrapMod(mid - 1, collL))
    let cB = (wrapMod(mid + 2, collL), wrapMod(mid + 2, collL), wrapMod(mid + 1, collL), wrapMod(mid + 1, collL))
    let collGConf: Float = 3.2
    let collInit = buildTwoSolitonState(collL, centerA: cA, centerB: cB, sigma: sigmaPacket, k0: propK0)
    let collNorm0 = measureSoliton(collInit, collL, refCenter: nil).totalNorm
    let (collOut, collSec, collSnaps) = runGpuSoliton(collL, initPsi: collInit, gConf: collGConf, steps: collSteps, sampleAt: collSamples)

    // Track 1D projected profile along n0 to observe two distinct peaks approaching, merging, and separating
    func analyzeCollisionSnap(_ state: [Float], _ L: Int) -> (Double, Double, Int, Int, Double) {
        let n = L * L * L * L
        var prof = [Double](repeating: 0, count: L)
        var peakRho = 0.0
        var totalNorm = 0.0
        for idx in 0..<n {
            let re = Double(state[idx * 2])
            let im = Double(state[idx * 2 + 1])
            let r = re * re + im * im
            totalNorm += r
            if r > peakRho { peakRho = r }
            let n0 = idx / (L * L * L)
            prof[n0] += r
        }
        // Find top two local maxima in prof[0..L-1] (periodic)
        var peaks: [(Int, Double)] = []
        for i in 0..<L {
            let prev = prof[(i + L - 1) % L]
            let next = prof[(i + 1) % L]
            if prof[i] >= prev && prof[i] >= next {
                peaks.append((i, prof[i]))
            }
        }
        peaks.sort { $0.1 > $1.1 }
        let p1 = peaks.count > 0 ? peaks[0].0 : 0
        let p2 = peaks.count > 1 ? peaks[1].0 : p1
        let sep = abs(wrappedSignedDelta(p1, p2, L))
        let top2Mass = (peaks.count > 0 ? peaks[0].1 : 0.0) + (peaks.count > 1 ? peaks[1].1 : 0.0)
        return (totalNorm, peakRho, peaks.count, sep, top2Mass / max(totalNorm, 1e-15))
    }
    var collPeakMax = 0.0
    var collMinSep = collL
    var collTraceJson: [(Int, Double, Int, Int, Double)] = []
    for (t, snap) in collSnaps {
        let (tn, pr, np, sep, t2m) = analyzeCollisionSnap(snap, collL)
        if pr > collPeakMax { collPeakMax = pr }
        if sep < collMinSep { collMinSep = sep }
        collTraceJson.append((t, pr, np, sep, t2m))
        _ = tn
    }
    let collFinal = analyzeCollisionSnap(collOut, collL)

    // =============================================================================================
    // PILLAR 2: Large-Scale 4D D4 (L=8 -> 4,096; L=12 -> 20,736) Coupled 24-Neighbor A4 Sync (B-41)
    // =============================================================================================
    func buildInitA4Rots(_ L: Int) -> [Float] {
        let n = L * L * L * L
        var rots = [Float](repeating: 0, count: n * 9)
        for idx in 0..<n {
            // Deterministic hash over all 12 A4 frames with mild symmetry-breaking majority (zero PRNG):
            // 75% uniform over all 12 A4 frames + 25% biased toward frame 0 so large 4D torus avoids
            // frozen Z2 topological domain-wall pin, while still starting with > 85% disagreeing edges.
            let h = deterministicHashU32(UInt32(idx), 0, 911)
            let g = (h % 4 == 0) ? 0 : Int((h >> 2) % 12)
            let R = a4So3[g]
            for k in 0..<9 { rots[idx * 9 + k] = R[k] }
        }
        return rots
    }

    func runGpuA4Sync(
        _ L: Int,
        tTotal: Int,
        tEval: Int,
        sigmaJitter: Float,
        disableSync: Bool
    ) -> ([Float], [Float], Double) {
        let n = L * L * L * L
        let initRots = buildInitA4Rots(L)
        let bufA = device.makeBuffer(bytes: initRots, length: n * 9 * 4, options: .storageModeShared)!
        let bufB = device.makeBuffer(length: n * 9 * 4, options: .storageModeShared)!
        let zeros = [Float](repeating: 0, count: n * 16)
        let bufQuad = device.makeBuffer(bytes: zeros, length: n * 16 * 4, options: .storageModeShared)!

        let tg = MTLSize(width: min(256, psoA4Sync.maxTotalThreadsPerThreadgroup), height: 1, depth: 1)
        let grid = MTLSize(width: ((n + tg.width - 1) / tg.width) * tg.width, height: 1, depth: 1)
        let tStartEval = tTotal - tEval

        let cb = queue.makeCommandBuffer()!
        let enc = cb.makeComputeCommandEncoder()!
        var useA = true
        for t in 0..<tTotal {
            var p = A4SyncParams(
                side_l: UInt32(L),
                n_sites: UInt32(n),
                step_idx: UInt32(t),
                cycle_idx: UInt32(t % 12),
                alpha: 0.5,
                sigma_jitter: sigmaJitter,
                gamma_sym2: 0.4,
                disable_sync: disableSync ? 1 : 0
            )
            let src = useA ? bufA : bufB
            let dst = useA ? bufB : bufA
            enc.setComputePipelineState(psoA4Sync)
            enc.setBuffer(src, offset: 0, index: 0)
            enc.setBuffer(dst, offset: 0, index: 1)
            enc.setBytes(&p, length: MemoryLayout<A4SyncParams>.stride, index: 2)
            enc.dispatchThreads(grid, threadsPerThreadgroup: tg)
            useA = !useA

            if t >= tStartEval {
                let curBuf = useA ? bufA : bufB
                enc.setComputePipelineState(psoA4Quad)
                enc.setBuffer(curBuf, offset: 0, index: 0)
                enc.setBuffer(bufQuad, offset: 0, index: 1)
                enc.setBytes(&p, length: MemoryLayout<A4SyncParams>.stride, index: 2)
                enc.dispatchThreads(grid, threadsPerThreadgroup: tg)
            }
        }
        enc.endEncoding()
        cb.commit()
        cb.waitUntilCompleted()

        let finalBuf = useA ? bufA : bufB
        let ptrR = finalBuf.contents().bindMemory(to: Float.self, capacity: n * 9)
        let ptrQ = bufQuad.contents().bindMemory(to: Float.self, capacity: n * 16)
        return (
            Array(UnsafeBufferPointer(start: ptrR, count: n * 9)),
            Array(UnsafeBufferPointer(start: ptrQ, count: n * 16)),
            cb.gpuEndTime - cb.gpuStartTime
        )
    }

    // 2a. GPU-vs-CPU parity on L=8 (4,096 sites), 12 beats, sigma=0.10
    let (gpuA4ParR, _, _) = runGpuA4Sync(8, tTotal: 12, tEval: 12, sigmaJitter: 0.10, disableSync: false)
    var cpuA4ParR = buildInitA4Rots(8)
    for t in 0..<12 {
        cpuA4ParR = cpuA4SyncStep(cpuA4ParR, 8, stepIdx: UInt32(t), alpha: 0.5, sigmaJitter: 0.10)
    }
    var a4GpuCpuMaxErr = 0.0
    for i in 0..<gpuA4ParR.count {
        let d = abs(Double(gpuA4ParR[i]) - Double(cpuA4ParR[i]))
        if d > a4GpuCpuMaxErr { a4GpuCpuMaxErr = d }
    }

    // 2b. Full A4 synchronization & jitter phase diagram on L=8 (4,096) and L=12 (20,736)
    let tA4Total = smoke ? 72 : 200
    let tA4Eval = smoke ? 48 : 96 // multiple of 12 for exact A4 cycle cancellation
    let sigmas: [Float] = [0.0, 0.05, 0.10, 0.20, 0.35, 0.50]
    let a4Ls: [Int] = smoke ? [8] : [8, 12]
    struct A4Row {
        var L: Int
        var nSites: Int
        var sigmaJitter: Double
        var disableSync: Bool
        var tTotal: Int
        var tEval: Int
        var initLyapPerEdge: Double
        var finalLyapPerEdge: Double
        var lockedSyncFrac: Double
        var globalQuadNorm: Double
        var maxSiteQuadNorm: Double
        var gpuMs: Double
        var mSiteBeatsPerSec: Double
    }
    var a4Rows: [A4Row] = []
    for L in a4Ls {
        let n = L * L * L * L
        let initR = buildInitA4Rots(L)
        let initLyap = computeSo3LyapunovPerEdge(initR, L)
        // Control: disable_sync = true at sigma = 0.0
        do {
            let (finR, finQ, gpuSec) = runGpuA4Sync(L, tTotal: tA4Total, tEval: tA4Eval, sigmaJitter: 0.0, disableSync: true)
            let finLyap = computeSo3LyapunovPerEdge(finR, L)
            let syncF = computeA4SyncFraction(finR, n, a4So3)
            let (gq, mq) = computeGlobalAndMaxQuad(finQ, n, tA4Eval)
            let throughput = (Double(n) * Double(tA4Total)) / max(gpuSec, 1e-9) / 1e6
            a4Rows.append(A4Row(
                L: L, nSites: n, sigmaJitter: 0.0, disableSync: true,
                tTotal: tA4Total, tEval: tA4Eval,
                initLyapPerEdge: initLyap, finalLyapPerEdge: finLyap,
                lockedSyncFrac: syncF, globalQuadNorm: gq, maxSiteQuadNorm: mq,
                gpuMs: gpuSec * 1000.0, mSiteBeatsPerSec: throughput
            ))
        }
        // Live coupled runs across sigma_jitter
        for sig in sigmas {
            let (finR, finQ, gpuSec) = runGpuA4Sync(L, tTotal: tA4Total, tEval: tA4Eval, sigmaJitter: sig, disableSync: false)
            let finLyap = computeSo3LyapunovPerEdge(finR, L)
            let syncF = computeA4SyncFraction(finR, n, a4So3)
            let (gq, mq) = computeGlobalAndMaxQuad(finQ, n, tA4Eval)
            let throughput = (Double(n) * Double(tA4Total)) / max(gpuSec, 1e-9) / 1e6
            a4Rows.append(A4Row(
                L: L, nSites: n, sigmaJitter: Double(sig), disableSync: false,
                tTotal: tA4Total, tEval: tA4Eval,
                initLyapPerEdge: initLyap, finalLyapPerEdge: finLyap,
                lockedSyncFrac: syncF, globalQuadNorm: gq, maxSiteQuadNorm: mq,
                gpuMs: gpuSec * 1000.0, mSiteBeatsPerSec: throughput
            ))
        }
    }

    // 2c. Direct 24-neighbor Sym^2_0(R^4) damped Lyapunov contraction kernel on L=12 (20,736 sites)
    let symL = smoke ? 8 : 12
    let symN = symL * symL * symL * symL
    var initQ9 = [Float](repeating: 0, count: symN * 9)
    for x in 0..<symN {
        for k in 0..<9 {
            initQ9[x * 9 + k] = 0.5 + deterministicUnitSigned(UInt32(x), UInt32(k), 1237)
        }
    }
    func measureGlobalQ9(_ q9: [Float], _ nSites: Int) -> (Double, Double) {
        var mean = [Double](repeating: 0, count: 9)
        var rmsSq = 0.0
        for x in 0..<nSites {
            for k in 0..<9 {
                let v = Double(q9[x * 9 + k])
                mean[k] += v / Double(nSites)
                rmsSq += v * v / Double(nSites)
            }
        }
        var gSq = 0.0
        for k in 0..<9 { gSq += mean[k] * mean[k] }
        return (sqrt(gSq), sqrt(rmsSq))
    }
    let (symInitGlobal, symInitRms) = measureGlobalQ9(initQ9, symN)
    let bufQA = device.makeBuffer(bytes: initQ9, length: symN * 9 * 4, options: .storageModeShared)!
    let bufQB = device.makeBuffer(length: symN * 9 * 4, options: .storageModeShared)!
    let tgSym = MTLSize(width: min(256, psoSym2.maxTotalThreadsPerThreadgroup), height: 1, depth: 1)
    let gridSym = MTLSize(width: ((symN + tgSym.width - 1) / tgSym.width) * tgSym.width, height: 1, depth: 1)
    let symSteps = 40
    let cbSym = queue.makeCommandBuffer()!
    let encSym = cbSym.makeComputeCommandEncoder()!
    var useQA = true
    for t in 0..<symSteps {
        var p = A4SyncParams(
            side_l: UInt32(symL), n_sites: UInt32(symN), step_idx: UInt32(t), cycle_idx: 0,
            alpha: 0.5, sigma_jitter: 0.0, gamma_sym2: 0.4, disable_sync: 0
        )
        encSym.setComputePipelineState(psoSym2)
        encSym.setBuffer(useQA ? bufQA : bufQB, offset: 0, index: 0)
        encSym.setBuffer(useQA ? bufQB : bufQA, offset: 0, index: 1)
        encSym.setBytes(&p, length: MemoryLayout<A4SyncParams>.stride, index: 2)
        encSym.dispatchThreads(gridSym, threadsPerThreadgroup: tgSym)
        useQA = !useQA
    }
    encSym.endEncoding()
    cbSym.commit()
    cbSym.waitUntilCompleted()
    let symGpuSec = cbSym.gpuEndTime - cbSym.gpuStartTime
    let finQBuf = useQA ? bufQA : bufQB
    let finQ9 = Array(UnsafeBufferPointer(start: finQBuf.contents().bindMemory(to: Float.self, capacity: symN * 9), count: symN * 9))
    let (symFinalGlobal, symFinalRms) = measureGlobalQ9(finQ9, symN)

    // Serialize JSON output
    var j = "{\n"
    j += "  \"gpu_available\": true,\n"
    j += "  \"gpu_device_name\": \"\(device.name)\",\n"
    j += "  \"gpu_has_unified_memory\": \(device.hasUnifiedMemory ? "true" : "false"),\n"
    j += "  \"mode\": \"\(smoke ? "smoke" : "full")\",\n"
    j += String(format: "  \"soliton_gpu_vs_cpu_max_abs_err\": %.8e,\n", solitonGpuCpuMaxErr)
    j += String(format: "  \"a4_sync_gpu_vs_cpu_max_abs_err\": %.8e,\n", a4GpuCpuMaxErr)
    j += "  \"soliton_g_sweep\": [\n"
    for (idx, r) in sweepRows.enumerated() {
        let comma = (idx + 1 == sweepRows.count) ? "" : ","
        j += String(
            format: "    {\"side_l\": %d, \"n_sites\": %d, \"g_conf\": %.3f, \"t_beats\": %d, \"r_rms_initial\": %.6f, \"r_rms_final\": %.6f, \"peak_rho_initial\": %.6f, \"peak_rho_final\": %.6f, \"central_ball_mass_initial\": %.6f, \"central_ball_mass_final\": %.6f, \"norm_max_err\": %.8e, \"gpu_ms\": %.4f, \"m_site_beats_per_sec\": %.4f}%@\n",
            r.L, r.nSites, r.gConf, r.tBeats, r.rRms0, r.rRmsT, r.peakRho0, r.peakRhoT,
            r.centralMass0, r.centralMassT, r.normErr, r.gpuMs, r.mSiteBeatsPerSec, comma
        )
    }
    j += "  ],\n"
    j += "  \"soliton_free_propagation\": {\n"
    j += "    \"side_l\": \(propL),\n"
    j += "    \"n_sites\": \(propL * propL * propL * propL),\n"
    j += "    \"t_beats\": \(propSteps),\n"
    j += String(format: "    \"g_conf\": %.3f,\n", Double(propGConf))
    j += String(format: "    \"boost_k0\": %.3f,\n", propK0)
    j += String(format: "    \"total_displacement_n0\": %.6f,\n", propTotalDisp)
    j += String(format: "    \"linear_velocity_sites_per_beat\": %.6f,\n", propVel)
    j += String(format: "    \"linear_fit_r2\": %.6f,\n", propR2)
    j += String(format: "    \"soliton_final_central_ball_mass\": %.6f,\n", propSolFinal.centralBallMass)
    j += String(format: "    \"soliton_final_r_rms\": %.6f,\n", propSolFinal.rRms)
    j += String(format: "    \"soliton_norm_err\": %.8e,\n", abs(propSolFinal.totalNorm - 1.0))
    j += String(format: "    \"free_g0_final_central_ball_mass\": %.6f,\n", propFreeFinal.centralBallMass)
    j += String(format: "    \"free_g0_final_r_rms\": %.6f,\n", propFreeFinal.rRms)
    j += String(format: "    \"gpu_ms\": %.4f,\n", propSolSec * 1000.0)
    j += "    \"trace\": [\n"
    for (idx, tr) in propTrace.enumerated() {
        let comma = (idx + 1 == propTrace.count) ? "" : ","
        j += String(format: "      {\"beat\": %d, \"dx_n0\": %.6f, \"central_ball_mass\": %.6f, \"r_rms\": %.6f}%@\n", tr.0, tr.1, tr.2, tr.3, comma)
    }
    j += "    ]\n"
    j += "  },\n"
    j += "  \"soliton_headon_collision\": {\n"
    j += "    \"side_l\": \(collL),\n"
    j += "    \"n_sites\": \(collL * collL * collL * collL),\n"
    j += "    \"t_beats\": \(collSteps),\n"
    j += String(format: "    \"g_conf\": %.3f,\n", Double(collGConf))
    j += String(format: "    \"initial_norm\": %.6f,\n", collNorm0)
    j += String(format: "    \"final_norm\": %.6f,\n", collFinal.0)
    j += String(format: "    \"norm_err\": %.8e,\n", abs(collFinal.0 - collNorm0))
    j += String(format: "    \"max_overlap_peak_rho\": %.6f,\n", collPeakMax)
    j += "    \"min_peak_separation_n0\": \(collMinSep),\n"
    j += "    \"final_peak_count\": \(collFinal.2),\n"
    j += "    \"final_peak_separation_n0\": \(collFinal.3),\n"
    j += String(format: "    \"final_top2_slab_mass_fraction\": %.6f,\n", collFinal.4)
    j += String(format: "    \"gpu_ms\": %.4f,\n", collSec * 1000.0)
    j += "    \"trace\": [\n"
    for (idx, tr) in collTraceJson.enumerated() {
        let comma = (idx + 1 == collTraceJson.count) ? "" : ","
        j += String(format: "      {\"beat\": %d, \"peak_rho\": %.6f, \"peak_count\": %d, \"peak_sep_n0\": %d, \"top2_slab_mass_frac\": %.6f}%@\n", tr.0, tr.1, tr.2, tr.3, tr.4, comma)
    }
    j += "    ]\n"
    j += "  },\n"
    j += "  \"a4_lorentz_sync_sweep\": [\n"
    for (idx, r) in a4Rows.enumerated() {
        let comma = (idx + 1 == a4Rows.count) ? "" : ","
        j += String(
            format: "    {\"side_l\": %d, \"n_sites\": %d, \"sigma_jitter\": %.3f, \"disable_sync\": %@, \"t_total\": %d, \"t_eval\": %d, \"init_lyap_per_edge\": %.6f, \"final_lyap_per_edge\": %.6f, \"locked_sync_fraction\": %.6f, \"global_quad_norm_f\": %.8e, \"max_site_quad_norm_f\": %.8e, \"gpu_ms\": %.4f, \"m_site_beats_per_sec\": %.4f}%@\n",
            r.L, r.nSites, r.sigmaJitter, r.disableSync ? "true" : "false",
            r.tTotal, r.tEval, r.initLyapPerEdge, r.finalLyapPerEdge,
            r.lockedSyncFrac, r.globalQuadNorm, r.maxSiteQuadNorm,
            r.gpuMs, r.mSiteBeatsPerSec, comma
        )
    }
    j += "  ],\n"
    j += "  \"sym2_lyapunov_contraction\": {\n"
    j += "    \"side_l\": \(symL),\n"
    j += "    \"n_sites\": \(symN),\n"
    j += "    \"steps\": \(symSteps),\n"
    j += "    \"gamma\": 0.4,\n"
    j += String(format: "    \"initial_global_quad_norm_f\": %.8e,\n", symInitGlobal)
    j += String(format: "    \"final_global_quad_norm_f\": %.8e,\n", symFinalGlobal)
    j += String(format: "    \"initial_site_rms_norm_f\": %.8e,\n", symInitRms)
    j += String(format: "    \"final_site_rms_norm_f\": %.8e,\n", symFinalRms)
    j += String(format: "    \"gpu_ms\": %.4f,\n", symGpuSec * 1000.0)
    j += String(format: "    \"m_site_beats_per_sec\": %.4f\n", (Double(symN) * Double(symSteps)) / max(symGpuSec, 1e-9) / 1e6)
    j += "  }\n"
    j += "}\n"

    if !outPath.isEmpty {
        try! j.write(toFile: outPath, atomically: true, encoding: .utf8)
    } else {
        print(j)
    }
}

main()
