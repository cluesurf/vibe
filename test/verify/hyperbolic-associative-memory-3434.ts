// Hyperbolic & Modern Associative Memory Verification Suite on 4D {3,4,3,4} (H^4 / O^+(4,1; Z))
//
// Epistemic Ledger (Tier A / Tier B / Tier C):
//   - TIER A (Exact Base Layer):
//       Exact O^+(4,1; Z) {3,4,3,4} Coxeter reflection matrices F_a (a = 0..23), exact integer cell centers
//       g c_0 in H^4 (<g c_0, g c_0>_L = -1, x_0 > 0; exact ball sizes B_0=1, B_1=25, B_2=481, B_3=8,857),
//       exact order-1,152 W(F_4) facet permutation group, and exact closed reversible conservative bijection
//       U_rev (exact permutation cycles, ZERO attracting fixed points).
//   - TIER B (Emergent Dissipative / Open-Sink Layer):
//       Auto-associative attractor recall requires dissipation / energy descent (Delta E <= 0 via an open sink)
//       and CANNOT occur on a closed reversible bijection (proved directly in Gate HAM-6). Verified live:
//         * HAMN (OpenReview 2026) & Karcher-Flow Model (KFM, Wu et al. arXiv 2606.10238) on {3,4,3,4} H^4
//         * 4D Capacity Shootout vs Classical Hopfield, Krotov-Hopfield (2016) Dense Polynomial (p=3,6;
//           with p=4 24-cell spherical 5-design identity degeneracy explicitly verified & disclosed),
//           Ramsauer (2020) Modern Hopfield on S^3, and Wu et al. (2024) Optimal Spherical-Code Control on S^3
//         * Hierarchy-Sensitivity Hypothesis (deep tree vs flat shallow) & Synaptic/Geodesic Noise Robustness
//           (Bhattacharjee & Martin arXiv 2503.00241, including 1-bit clipping and 30% deletion channels)
//         * Krotov (2021) 3-Layer Hierarchical Associative Memory (HAM, arXiv 2107.06446) on {3,4,3,4} shells
//           with exact W_down = W_up^T, monotonic global Lyapunov energy, and live top-down disambiguation
//         * Discrete & VSA Associative Models (227-Model Table Rows 57, 58, 61, 63, 65, 66, 67, 69, 70):
//           Kanerva SDM on B_3, Ternary HDC/VSA with W(F_4) permutation binding, Kosko BAM, ART1
//           stability-plasticity, and Hyperbolic Spreading-Activation Semantic Network vs flat D_4.
//   - TIER C (Open / Not Claimed Here):
//       Asymptotic infinite-R thermodynamic capacity constants of deep multi-layer HAM (left open by
//       Krotov 2021) and physical hardware energy-per-bit implementation bounds are not claimed here.
//
// Strictly standalone (ZERO external imports, ends with `export {}`), strictly deterministic
// (ZERO Math.random()), strict TypeScript clean (--strict --noUncheckedIndexedAccess
// --noUnusedLocals --noUnusedParameters), and fast (< 8 s, < 256 MB RSS).
//
// SIX FAIL-CLOSED MACHINE-CERTIFIED GATES (HAM-1 through HAM-6):
//   HAM-1: Exact {3,4,3,4} H^4 Manifold, Exp/Log, Frechet Mean, KFM/HAMN Monotonicity & 4D Capacity Shootout
//   HAM-2: Hierarchy-Sensitivity Hypothesis (Deep Tree vs Flat) & Synaptic/Geodesic Noise Robustness
//   HAM-3: Krotov (2021) 3-Layer HAM on {3,4,3,4} Shells (Global Lyapunov Descent + Top-Down Disambiguation)
//   HAM-4: Kanerva SDM on B_3 + Ternary HDC/VSA (Exact Binding, Role-Filler Records & W(F_4) Permutations)
//   HAM-5: Kosko BAM (Delta E <= 0), ART1 Stability-Plasticity & Hyperbolic Spreading-Activation Semantics
//   HAM-6: Honest Base-Rule Negative Control (Exact Reversible Conservative Bijection -> Zero Contraction)

const T_START_MS = performance.now()

interface GateResult {
  readonly gate: string
  readonly name: string
  readonly passed: boolean
  readonly detail: string
}

const GATES: GateResult[] = []

function assert(cond: boolean, msg: string): void {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function recordGate(gate: string, name: string, passed: boolean, detail: string): void {
  assert(passed, `${gate} (${name}): ${detail}`)
  GATES.push({ gate, name, passed, detail })
  console.log(`  [PASS] ${gate} | ${name} :: ${detail}`)
}

// ============================================================================
// 0. STANDALONE DETERMINISTIC WEYL KRONECKER STREAM (ZERO Math.random)
// ============================================================================

const TWO_32 = 4294967296
const WEYL_DIM = 64

const SLOT_PRIMES: readonly number[] = (() => {
  const primes: number[] = []
  for (let n = 2; primes.length < WEYL_DIM; n++) {
    let ok = true
    for (const p of primes) {
      if (n % p === 0) {
        ok = false
        break
      }
    }
    if (ok) primes.push(n)
  }
  return primes
})()

function isPrimeSmall(n: number): boolean {
  if (n < 2) return false
  for (const p of SLOT_PRIMES) {
    if (n === p) return true
    if (n % p === 0) return false
  }
  for (let d = 313; d * d <= n; d += 2) {
    if (n % d === 0) return false
  }
  return true
}

const STREAM_PRIME_CACHE = new Map<number, number>()
function streamPrime(start: number): number {
  const u = ((Math.round(start) % 1048576) + 1048576) % 1048576
  const hit = STREAM_PRIME_CACHE.get(u)
  if (hit !== undefined) return hit
  let n = 400 + 1000 * u
  while (!isPrimeSmall(n)) n++
  STREAM_PRIME_CACHE.set(u, n)
  return n
}

function inverseNormal(u: number): number {
  // Acklam rational approximation (< 1.2e-9 relative error)
  const a0 = -39.69683028665376
  const a1 = 220.9460984245205
  const a2 = -275.9285104469687
  const a3 = 138.357751867269
  const a4 = -30.66479806614716
  const a5 = 2.506628277459239
  const b0 = -54.47609879822406
  const b1 = 161.5858368580409
  const b2 = -155.6989798598866
  const b3 = 66.80131188771972
  const b4 = -13.28068155288572
  const c0 = -0.007784894002430293
  const c1 = -0.3223964580411365
  const c2 = -2.400758277161838
  const c3 = -2.549732539343734
  const c4 = 4.374664141464968
  const c5 = 2.938163982698783
  const d0 = 0.007784695709041462
  const d1 = 0.3224671290700398
  const d2 = 2.445134137142996
  const d3 = 3.754408661907416
  if (u < 0.02425) {
    const q = Math.sqrt(-2 * Math.log(u))
    return (
      (((((c0 * q + c1) * q + c2) * q + c3) * q + c4) * q + c5) /
      ((((d0 * q + d1) * q + d2) * q + d3) * q + 1)
    )
  }
  if (u > 1 - 0.02425) {
    const q = Math.sqrt(-2 * Math.log(1 - u))
    return -(
      (((((c0 * q + c1) * q + c2) * q + c3) * q + c4) * q + c5) /
      ((((d0 * q + d1) * q + d2) * q + d3) * q + 1)
    )
  }
  const q = u - 0.5
  const r = q * q
  return (
    ((((((a0 * r + a1) * r + a2) * r + a3) * r + a4) * r + a5) * q) /
    (((((b0 * r + b1) * r + b2) * r + b3) * r + b4) * r + 1)
  )
}

interface WeylStream {
  next(): number
  nextInt(max: number): number
  nextGaussian(): number
}

function makeWeyl(start: number): WeylStream {
  const prime = streamPrime(start)
  const rates = Uint32Array.from(SLOT_PRIMES, q => {
    const x = Math.sqrt(q * prime)
    return (Math.floor((x - Math.floor(x)) * TWO_32) | 1) >>> 0
  })
  let slot = 0
  let step = 1
  const advance = (): number => {
    const val = Math.imul(step, rates[slot]!) >>> 0
    slot++
    if (slot === WEYL_DIM) {
      slot = 0
      step++
    }
    return val
  }
  return {
    next: () => advance() / TWO_32,
    nextInt: (max: number) => Math.floor((advance() / TWO_32) * max),
    nextGaussian: () => inverseNormal((advance() + 0.5) / TWO_32),
  }
}

// ============================================================================
// 1. EXACT O^+(4,1; Z) {3,4,3,4} LORENTZ H^4 GEOMETRY & COXETER ENGINE
// ============================================================================

type Vec4 = readonly [number, number, number, number]
type Vec5 = readonly [number, number, number, number, number]
type Mat5 = readonly [Vec5, Vec5, Vec5, Vec5, Vec5]

const LORENTZ_ORIGIN: Vec5 = [1, 0, 0, 0, 0]
const ADJACENT_DIST = Math.acosh(3)

function lorentzDot(x: Vec5, y: Vec5): number {
  return -x[0] * y[0] + x[1] * y[1] + x[2] * y[2] + x[3] * y[3] + x[4] * y[4]
}

function hyperboloidResidual(x: Vec5): number {
  return Math.abs(lorentzDot(x, x) + 1)
}

function projectToH4(x: Vec5): Vec5 {
  const spSq = x[1] * x[1] + x[2] * x[2] + x[3] * x[3] + x[4] * x[4]
  const negSq = x[0] * x[0] - spSq
  if (negSq > 1e-24 && x[0] > 0) {
    const inv = 1 / Math.sqrt(negSq)
    const x1 = x[1] * inv
    const x2 = x[2] * inv
    const x3 = x[3] * inv
    const x4 = x[4] * inv
    return [Math.sqrt(1 + x1 * x1 + x2 * x2 + x3 * x3 + x4 * x4), x1, x2, x3, x4]
  }
  return [Math.sqrt(1 + spSq), x[1], x[2], x[3], x[4]]
}

function hyperbolicDistance(x: Vec5, y: Vec5): number {
  const negIp = -lorentzDot(x, y)
  if (negIp > 1.01) return Math.acosh(negIp)
  const d0 = x[0] - y[0]
  const d1 = x[1] - y[1]
  const d2 = x[2] - y[2]
  const d3 = x[3] - y[3]
  const d4 = x[4] - y[4]
  const diffSq = Math.max(0, -d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3 + d4 * d4)
  return 2 * Math.asinh(0.5 * Math.sqrt(diffSq))
}

function projectTangentH4(x: Vec5, u: Vec5): Vec5 {
  const ip = lorentzDot(x, u)
  return [u[0] + ip * x[0], u[1] + ip * x[1], u[2] + ip * x[2], u[3] + ip * x[3], u[4] + ip * x[4]]
}

function tangentNormH4(v: Vec5): number {
  return Math.sqrt(Math.max(0, lorentzDot(v, v)))
}

function boostToOriginH4(x: Vec5, z: Vec5): Vec5 {
  const s = x[1] * z[1] + x[2] * z[2] + x[3] * z[3] + x[4] * z[4]
  const w0 = x[0] * z[0] - s
  const f = s / (x[0] + 1) - z[0]
  return [w0, z[1] + f * x[1], z[2] + f * x[2], z[3] + f * x[3], z[4] + f * x[4]]
}

function boostFromOriginH4(x: Vec5, w: Vec5): Vec5 {
  const s = x[1] * w[1] + x[2] * w[2] + x[3] * w[3] + x[4] * w[4]
  const z0 = x[0] * w[0] + s
  const f = s / (x[0] + 1) + w[0]
  return [z0, w[1] + f * x[1], w[2] + f * x[2], w[3] + f * x[3], w[4] + f * x[4]]
}

function snapToH4(z: Vec5): Vec5 {
  const spSq = z[1] * z[1] + z[2] * z[2] + z[3] * z[3] + z[4] * z[4]
  return [Math.sqrt(1 + spSq), z[1], z[2], z[3], z[4]]
}

function expMapH4(x: Vec5, v: Vec5): Vec5 {
  const w = boostToOriginH4(x, v)
  const r = Math.hypot(w[1], w[2], w[3], w[4])
  if (r < 1e-12) {
    return snapToH4(boostFromOriginH4(x, [Math.sqrt(1 + r * r), w[1], w[2], w[3], w[4]]))
  }
  const shR = Math.sinh(r) / r
  return snapToH4(boostFromOriginH4(x, [Math.cosh(r), w[1] * shR, w[2] * shR, w[3] * shR, w[4] * shR]))
}

function logMapH4(x: Vec5, y: Vec5): Vec5 {
  const wy = boostToOriginH4(x, y)
  const spNorm = Math.hypot(wy[1], wy[2], wy[3], wy[4])
  if (spNorm < 1e-15) return [0, 0, 0, 0, 0]
  const d = Math.asinh(spNorm)
  const sc = d / spNorm
  return boostFromOriginH4(x, [0, wy[1] * sc, wy[2] * sc, wy[3] * sc, wy[4] * sc])
}

function lorentzCentroid(points: readonly Vec5[], weights?: readonly number[]): Vec5 {
  let s0 = 0
  let s1 = 0
  let s2 = 0
  let s3 = 0
  let s4 = 0
  const n = points.length
  for (let i = 0; i < n; i++) {
    const p = points[i]!
    const w = weights ? weights[i]! : 1 / n
    s0 += w * p[0]
    s1 += w * p[1]
    s2 += w * p[2]
    s3 += w * p[3]
    s4 += w * p[4]
  }
  return projectToH4([s0, s1, s2, s3, s4])
}

function frechetMeanH4(
  points: readonly Vec5[],
  weights: readonly number[],
): { readonly mean: Vec5; readonly gradNorm: number } {
  let x = lorentzCentroid(points, weights)
  let gradNorm = Infinity
  for (let it = 0; it < 80; it++) {
    let v0 = 0
    let v1 = 0
    let v2 = 0
    let v3 = 0
    let v4 = 0
    let maxD = 0
    for (let i = 0; i < points.length; i++) {
      const w = weights[i]!
      const d = hyperbolicDistance(x, points[i]!)
      if (d > maxD) maxD = d
      const lg = logMapH4(x, points[i]!)
      v0 += w * lg[0]
      v1 += w * lg[1]
      v2 += w * lg[2]
      v3 += w * lg[3]
      v4 += w * lg[4]
    }
    const v: Vec5 = [v0, v1, v2, v3, v4]
    gradNorm = tangentNormH4(v)
    if (gradNorm < 1e-12) break
    const lip = maxD > 1e-6 ? maxD / Math.tanh(maxD) : 1
    const step = 1.5 / (1 + lip)
    x = expMapH4(x, [v0 * step, v1 * step, v2 * step, v3 * step, v4 * step])
  }
  return { mean: x, gradNorm }
}

function perturbH4(x: Vec5, radius: number, rng: WeylStream): Vec5 {
  if (radius <= 0) return x
  const raw: Vec5 = [0, rng.nextGaussian(), rng.nextGaussian(), rng.nextGaussian(), rng.nextGaussian()]
  const t = projectTangentH4(x, raw)
  const n = tangentNormH4(t)
  const sc = radius / Math.max(1e-15, n)
  return expMapH4(x, [t[0] * sc, t[1] * sc, t[2] * sc, t[3] * sc, t[4] * sc])
}

const D4_ROOTS: readonly Vec4[] = (() => {
  const out: Vec4[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [1, -1]) {
        for (const sj of [1, -1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          out.push(v)
        }
      }
    }
  }
  return out
})()

const COXETER_NORMALS: readonly Vec5[] = D4_ROOTS.map(r => [1, r[0], r[1], r[2], r[3]] as const)

const COXETER_FACES: readonly Mat5[] = COXETER_NORMALS.map(n => {
  const rows: Vec5[] = []
  for (let i = 0; i < 5; i++) {
    const r: [number, number, number, number, number] = [0, 0, 0, 0, 0]
    for (let j = 0; j < 5; j++) {
      r[j] = (i === j ? 1 : 0) - 2 * n[i]! * (j === 0 ? -1 : 1) * n[j]!
    }
    rows.push(r)
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!] as const
})

const I5: Mat5 = [
  [1, 0, 0, 0, 0],
  [0, 1, 0, 0, 0],
  [0, 0, 1, 0, 0],
  [0, 0, 0, 1, 0],
  [0, 0, 0, 0, 1],
]

function mat5Mul(a: Mat5, b: Mat5): Mat5 {
  const rows: Vec5[] = []
  for (let i = 0; i < 5; i++) {
    const ai = a[i]!
    const r: [number, number, number, number, number] = [0, 0, 0, 0, 0]
    for (let j = 0; j < 5; j++) {
      r[j] =
        ai[0] * b[0][j]! +
        ai[1] * b[1][j]! +
        ai[2] * b[2][j]! +
        ai[3] * b[3][j]! +
        ai[4] * b[4][j]!
    }
    rows.push(r)
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!]
}

function mat5Vec(a: Mat5, v: Vec5): Vec5 {
  return [
    a[0][0] * v[0] + a[0][1] * v[1] + a[0][2] * v[2] + a[0][3] * v[3] + a[0][4] * v[4],
    a[1][0] * v[0] + a[1][1] * v[1] + a[1][2] * v[2] + a[1][3] * v[3] + a[1][4] * v[4],
    a[2][0] * v[0] + a[2][1] * v[1] + a[2][2] * v[2] + a[2][3] * v[3] + a[2][4] * v[4],
    a[3][0] * v[0] + a[3][1] * v[1] + a[3][2] * v[2] + a[3][3] * v[3] + a[3][4] * v[4],
    a[4][0] * v[0] + a[4][1] * v[1] + a[4][2] * v[2] + a[4][3] * v[3] + a[4][4] * v[4],
  ]
}

interface CoxeterBall {
  readonly centers: readonly Vec5[]
  readonly shells: readonly number[]
  readonly shellCounts: readonly number[]
  readonly neighbors: readonly (readonly number[])[]
}

function buildCoxeter3434Ball(maxRadius: number): CoxeterBall {
  const mats: Mat5[] = [I5]
  const centers: Vec5[] = [LORENTZ_ORIGIN]
  const shells: number[] = [0]
  const neighbors: number[][] = [[]]
  const seen = new Map<string, number>([['1,0,0,0,0', 0]])
  const shellCounts = new Array<number>(maxRadius + 1).fill(0)
  shellCounts[0] = 1

  for (let head = 0; head < centers.length; head++) {
    const r = shells[head]!
    if (r >= maxRadius) continue
    const g = mats[head]!
    const needMat = r + 1 < maxRadius
    for (let fi = 0; fi < 24; fi++) {
      const f = COXETER_FACES[fi]!
      const childMat = needMat ? mat5Mul(g, f) : I5
      const center = needMat
        ? mat5Vec(childMat, LORENTZ_ORIGIN)
        : mat5Vec(g, [f[0][0], f[1][0], f[2][0], f[3][0], f[4][0]])
      const key = `${center[0]},${center[1]},${center[2]},${center[3]},${center[4]}`
      let id = seen.get(key)
      if (id === undefined) {
        id = centers.length
        seen.set(key, id)
        centers.push(center)
        mats.push(childMat)
        shells.push(r + 1)
        shellCounts[r + 1] = (shellCounts[r + 1] ?? 0) + 1
        neighbors.push([])
      }
      if (!neighbors[head]!.includes(id)) {
        neighbors[head]!.push(id)
        neighbors[id]!.push(head)
      }
    }
  }
  return { centers, shells, shellCounts, neighbors }
}

function buildFlatD4Ball(maxRadius: number): {
  readonly cellCount: number
  readonly shellCounts: readonly number[]
} {
  const coords: Vec4[] = [[0, 0, 0, 0]]
  const shells: number[] = [0]
  const seen = new Map<string, number>([['0,0,0,0', 0]])
  const shellCounts = new Array<number>(maxRadius + 1).fill(0)
  shellCounts[0] = 1
  for (let head = 0; head < coords.length; head++) {
    const r = shells[head]!
    if (r >= maxRadius) continue
    const p = coords[head]!
    for (const o of D4_ROOTS) {
      const q: Vec4 = [p[0] + o[0], p[1] + o[1], p[2] + o[2], p[3] + o[3]]
      const k = `${q[0]},${q[1]},${q[2]},${q[3]}`
      if (!seen.has(k)) {
        seen.set(k, coords.length)
        coords.push(q)
        shells.push(r + 1)
        shellCounts[r + 1] = (shellCounts[r + 1] ?? 0) + 1
      }
    }
  }
  return { cellCount: coords.length, shellCounts }
}

// ============================================================================
// 2. HYPERBOLIC HAMN / KFM & EUCLIDEAN S^3 CONTROLS
// ============================================================================

function dot4(a: Vec4, b: Vec4): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

function normalize4(v: Vec4): Vec4 {
  const n = Math.hypot(v[0], v[1], v[2], v[3])
  return n > 1e-15 ? [v[0] / n, v[1] / n, v[2] / n, v[3] / n] : [1, 0, 0, 0]
}

function sphericalDistance(a: Vec4, b: Vec4): number {
  const dp = dot4(a, b)
  if (dp > 0.99) {
    const chord = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3])
    return 2 * Math.asin(Math.min(1, 0.5 * chord))
  }
  return Math.acos(Math.max(-1, Math.min(1, dp)))
}

function perturbS3(x: Vec4, angle: number, rng: WeylStream): Vec4 {
  if (angle <= 0) return x
  const raw: Vec4 = [rng.nextGaussian(), rng.nextGaussian(), rng.nextGaussian(), rng.nextGaussian()]
  const dp = dot4(x, raw)
  const u = normalize4([raw[0] - dp * x[0], raw[1] - dp * x[1], raw[2] - dp * x[2], raw[3] - dp * x[3]])
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  return normalize4([c * x[0] + s * u[0], c * x[1] + s * u[1], c * x[2] + s * u[2], c * x[3] + s * u[3]])
}

function weylPointsS3(count: number, start: number): Vec4[] {
  const rng = makeWeyl(start)
  const out: Vec4[] = []
  for (let i = 0; i < count; i++) {
    out.push(normalize4([rng.nextGaussian(), rng.nextGaussian(), rng.nextGaussian(), rng.nextGaussian()]))
  }
  return out
}

function optimalSphericalCodeS3(count: number, iters = 80): Vec4[] {
  if (count === 24) return D4_ROOTS.map(normalize4)
  const pts: [number, number, number, number][] = weylPointsS3(count, 77).map(p => [p[0], p[1], p[2], p[3]])
  const invCbrtM = 0.18 / Math.cbrt(Math.max(1, count))
  for (let it = 0; it < iters; it++) {
    const step = invCbrtM * Math.pow(0.04, it / Math.max(1, iters))
    const fx = new Float64Array(count)
    const fy = new Float64Array(count)
    const fz = new Float64Array(count)
    const fw = new Float64Array(count)
    for (let i = 0; i < count; i++) {
      const pi = pts[i]!
      for (let j = i + 1; j < count; j++) {
        const pj = pts[j]!
        const dx = pi[0] - pj[0]
        const dy = pi[1] - pj[1]
        const dz = pi[2] - pj[2]
        const dw = pi[3] - pj[3]
        const d2 = dx * dx + dy * dy + dz * dz + dw * dw + 1e-6
        // Hypersingular Riesz s=4 gradient: -grad(|x-y|^-4) ~ (x - y) / d2^3
        const inv = 1 / (d2 * d2 * d2)
        fx[i] = fx[i]! + dx * inv
        fy[i] = fy[i]! + dy * inv
        fz[i] = fz[i]! + dz * inv
        fw[i] = fw[i]! + dw * inv
        fx[j] = fx[j]! - dx * inv
        fy[j] = fy[j]! - dy * inv
        fz[j] = fz[j]! - dz * inv
        fw[j] = fw[j]! - dw * inv
      }
    }
    for (let i = 0; i < count; i++) {
      const p = pts[i]!
      const f: Vec4 = [fx[i]!, fy[i]!, fz[i]!, fw[i]!]
      const rad = dot4(p, f)
      const tx = f[0] - rad * p[0]
      const ty = f[1] - rad * p[1]
      const tz = f[2] - rad * p[2]
      const tw = f[3] - rad * p[3]
      const tn = Math.hypot(tx, ty, tz, tw)
      if (tn > 1e-12) {
        const move = step / tn
        const nxt = normalize4([p[0] + move * tx, p[1] + move * ty, p[2] + move * tz, p[3] + move * tw])
        pts[i] = [nxt[0], nxt[1], nxt[2], nxt[3]]
      }
    }
  }
  return pts
}

function minSphericalSep(pts: readonly Vec4[]): number {
  let m = Infinity
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const d = sphericalDistance(pts[i]!, pts[j]!)
      if (d < m) m = d
    }
  }
  return m
}

function minHyperbolicSep(pts: readonly Vec5[]): number {
  let m = Infinity
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const d = hyperbolicDistance(pts[i]!, pts[j]!)
      if (d < m) m = d
    }
  }
  return m
}

function hyperbolicEnergy(x: Vec5, patterns: readonly Vec5[], beta: number): number {
  const n = patterns.length
  const sc = new Float64Array(n)
  let mx = -Infinity
  for (let i = 0; i < n; i++) {
    const u = beta * lorentzDot(x, patterns[i]!)
    sc[i] = u
    if (u > mx) mx = u
  }
  let sum = 0
  for (let i = 0; i < n; i++) sum += Math.exp(sc[i]! - mx)
  return -(mx + Math.log(sum)) / beta
}

function kfmEnergy(x: Vec5, patterns: readonly Vec5[], beta: number): number {
  const n = patterns.length
  const sc = new Float64Array(n)
  let mx = -Infinity
  for (let i = 0; i < n; i++) {
    const d = hyperbolicDistance(x, patterns[i]!)
    const u = -0.5 * beta * d * d
    sc[i] = u
    if (u > mx) mx = u
  }
  let sum = 0
  for (let i = 0; i < n; i++) sum += Math.exp(sc[i]! - mx)
  return -(mx + Math.log(sum)) / beta
}

function hamnCccpStep(x: Vec5, patterns: readonly Vec5[], beta: number): Vec5 {
  const n = patterns.length
  const sc = new Float64Array(n)
  let mx = -Infinity
  for (let i = 0; i < n; i++) {
    const u = beta * lorentzDot(x, patterns[i]!)
    sc[i] = u
    if (u > mx) mx = u
  }
  let s0 = 0
  let s1 = 0
  let s2 = 0
  let s3 = 0
  let s4 = 0
  for (let i = 0; i < n; i++) {
    const e = Math.exp(sc[i]! - mx)
    const p = patterns[i]!
    s0 += e * p[0]
    s1 += e * p[1]
    s2 += e * p[2]
    s3 += e * p[3]
    s4 += e * p[4]
  }
  return projectToH4([s0, s1, s2, s3, s4])
}

function karcherFlowStep(x: Vec5, patterns: readonly Vec5[], beta: number, stepSize = 1.0): Vec5 {
  const n = patterns.length
  const sc = new Float64Array(n)
  let mx = -Infinity
  for (let i = 0; i < n; i++) {
    const d = hyperbolicDistance(x, patterns[i]!)
    const u = -0.5 * beta * d * d
    sc[i] = u
    if (u > mx) mx = u
  }
  let sum = 0
  const w = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    const e = Math.exp(sc[i]! - mx)
    w[i] = e
    sum += e
  }
  const e0 = -(mx + Math.log(sum)) / beta
  const inv = sum > 0 ? 1 / sum : 1 / Math.max(1, n)

  let v0 = 0
  let v1 = 0
  let v2 = 0
  let v3 = 0
  let v4 = 0
  for (let i = 0; i < n; i++) {
    const wi = w[i]! * inv
    if (wi < 1e-16) continue
    const lg = logMapH4(x, patterns[i]!)
    v0 += wi * lg[0]
    v1 += wi * lg[1]
    v2 += wi * lg[2]
    v3 += wi * lg[3]
    v4 += wi * lg[4]
  }
  const vNormSq = Math.max(0, lorentzDot([v0, v1, v2, v3, v4], [v0, v1, v2, v3, v4]))
  if (vNormSq < 1e-24) return x

  let eta = stepSize
  for (let bt = 0; bt < 32; bt++) {
    const cand = expMapH4(x, [v0 * eta, v1 * eta, v2 * eta, v3 * eta, v4 * eta])
    const eCand = kfmEnergy(cand, patterns, beta)
    if (eCand <= e0 - 1e-4 * eta * vNormSq || (bt >= 16 && eCand <= e0 + 1e-13)) {
      return cand
    }
    eta *= 0.5
  }
  return x
}

function retrieveHyperbolic(
  cue: Vec5,
  patterns: readonly Vec5[],
  beta: number,
  maxSteps = 15,
  mode: 'cccp' | 'karcher' = 'cccp',
): {
  readonly finalState: Vec5
  readonly nearestIndex: number
  readonly finalDist: number
  readonly maxResidual: number
  readonly maxEnergyIncrease: number
  readonly initEnergy: number
  readonly finalEnergy: number
} {
  let x = projectToH4(cue)
  const energyFn = mode === 'cccp' ? hyperbolicEnergy : kfmEnergy
  const initE = energyFn(x, patterns, beta)
  let prevE = initE
  let maxRes = hyperboloidResidual(x)
  let maxInc = -Infinity
  for (let t = 0; t < maxSteps; t++) {
    const nxt = mode === 'cccp' ? hamnCccpStep(x, patterns, beta) : karcherFlowStep(x, patterns, beta, 1.0)
    const nextE = energyFn(nxt, patterns, beta)
    const inc = nextE - prevE
    if (inc > maxInc) maxInc = inc
    prevE = nextE
    const res = hyperboloidResidual(nxt)
    if (res > maxRes) maxRes = res
    const stepD = hyperbolicDistance(x, nxt)
    x = nxt
    if (stepD < 1e-10) break
  }
  let best = 0
  let bestD = Infinity
  for (let i = 0; i < patterns.length; i++) {
    const d = hyperbolicDistance(x, patterns[i]!)
    if (d < bestD) {
      bestD = d
      best = i
    }
  }
  return {
    finalState: x,
    nearestIndex: best,
    finalDist: bestD,
    maxResidual: maxRes,
    maxEnergyIncrease: maxInc === -Infinity ? 0 : maxInc,
    initEnergy: initE,
    finalEnergy: prevE,
  }
}

function retrieveClassicalS3(cue: Vec4, patterns: readonly Vec4[]): Vec4 {
  const W = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]
  for (const p of patterns) {
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) W[i]![j] = W[i]![j]! + p[i]! * p[j]!
    }
  }
  let x = normalize4(cue)
  for (let t = 0; t < 12; t++) {
    x = normalize4([
      W[0]![0]! * x[0] + W[0]![1]! * x[1] + W[0]![2]! * x[2] + W[0]![3]! * x[3],
      W[1]![0]! * x[0] + W[1]![1]! * x[1] + W[1]![2]! * x[2] + W[1]![3]! * x[3],
      W[2]![0]! * x[0] + W[2]![1]! * x[1] + W[2]![2]! * x[2] + W[2]![3]! * x[3],
      W[3]![0]! * x[0] + W[3]![1]! * x[1] + W[3]![2]! * x[2] + W[3]![3]! * x[3],
    ])
  }
  return x
}

function retrievePolyDamS3(cue: Vec4, patterns: readonly Vec4[], power: number): Vec4 {
  let x = normalize4(cue)
  for (let t = 0; t < 15; t++) {
    let s0 = 0
    let s1 = 0
    let s2 = 0
    let s3 = 0
    for (const p of patterns) {
      const ov = Math.max(0, dot4(x, p))
      const w = Math.pow(ov, power - 1)
      s0 += w * p[0]
      s1 += w * p[1]
      s2 += w * p[2]
      s3 += w * p[3]
    }
    const nxt = normalize4([s0, s1, s2, s3])
    if (sphericalDistance(x, nxt) < 1e-10) return nxt
    x = nxt
  }
  return x
}

function retrieveModernS3(cue: Vec4, patterns: readonly Vec4[], beta: number): Vec4 {
  let x = normalize4(cue)
  const n = patterns.length
  const sc = new Float64Array(n)
  for (let t = 0; t < 15; t++) {
    let mx = -Infinity
    for (let i = 0; i < n; i++) {
      const u = beta * dot4(x, patterns[i]!)
      sc[i] = u
      if (u > mx) mx = u
    }
    let s0 = 0
    let s1 = 0
    let s2 = 0
    let s3 = 0
    for (let i = 0; i < n; i++) {
      const e = Math.exp(sc[i]! - mx)
      const p = patterns[i]!
      s0 += e * p[0]
      s1 += e * p[1]
      s2 += e * p[2]
      s3 += e * p[3]
    }
    const nxt = normalize4([s0, s1, s2, s3])
    if (sphericalDistance(x, nxt) < 1e-10) return nxt
    x = nxt
  }
  return x
}

function nearestS3(x: Vec4, pats: readonly Vec4[]): { readonly idx: number; readonly dist: number } {
  let best = 0
  let bestD = Infinity
  for (let k = 0; k < pats.length; k++) {
    const d = sphericalDistance(x, pats[k]!)
    if (d < bestD) {
      bestD = d
      best = k
    }
  }
  return { idx: best, dist: bestD }
}

// ============================================================================
// BUILD SHARED {3,4,3,4} COXETER BALL B_3 ONCE (8,857 EXACT INTEGER H^4 CELLS)
// ============================================================================

console.log('=== Hyperbolic & Modern Associative Memory Suite on 4D {3,4,3,4} ===')

const BALL_3 = buildCoxeter3434Ball(3)
const BALL_2_CENTERS = BALL_3.centers.slice(0, 481)

// ============================================================================
// GATE HAM-1: EXACT {3,4,3,4} H^4 MANIFOLD, EXP/LOG, KFM/HAMN & 4D CAPACITY SHOOTOUT
// ============================================================================
{
  // 1A: Exact {3,4,3,4} shell counts and integer hyperboloid invariant
  assert(BALL_3.shellCounts[0] === 1, `B0 shell 0 = ${BALL_3.shellCounts[0]}`)
  assert(BALL_3.shellCounts[1] === 24, `B1 shell 1 = ${BALL_3.shellCounts[1]}`)
  assert(BALL_3.shellCounts[2] === 456, `B2 shell 2 = ${BALL_3.shellCounts[2]}`)
  assert(BALL_3.shellCounts[3] === 8376, `B3 shell 3 = ${BALL_3.shellCounts[3]}`)
  assert(BALL_3.centers.length === 8857, `|B_3| = ${BALL_3.centers.length}`)

  let maxCellResidual = 0
  for (const c of BALL_3.centers) {
    const res = hyperboloidResidual(c)
    if (res > maxCellResidual) maxCellResidual = res
  }
  assert(maxCellResidual === 0, `Exact integer H^4 residual must be 0, got ${maxCellResidual}`)

  // 1B: Exp / Log round-trip & Frechet / Karcher centroid certification
  let maxRoundTripErr = 0
  let maxTangOrthoErr = 0
  const sampleIndices = [0, 1, 7, 19, 25, 110, 300, 480]
  for (const i of sampleIndices) {
    const xi = BALL_2_CENTERS[i]!
    for (const j of sampleIndices) {
      const yj = BALL_2_CENTERS[j]!
      const v = logMapH4(xi, yj)
      const ortho = Math.abs(lorentzDot(xi, v))
      if (ortho > maxTangOrthoErr) maxTangOrthoErr = ortho
      const yRec = expMapH4(xi, v)
      const err = hyperbolicDistance(yj, yRec)
      if (err > maxRoundTripErr) maxRoundTripErr = err
    }
  }
  assert(maxTangOrthoErr < 1e-11, `Tangent orthogonality err ${maxTangOrthoErr}`)
  assert(maxRoundTripErr < 1e-11, `Exp/Log round-trip err ${maxRoundTripErr}`)

  const samplePts = [BALL_2_CENTERS[1]!, BALL_2_CENTERS[5]!, BALL_2_CENTERS[11]!, BALL_2_CENTERS[40]!]
  const fm = frechetMeanH4(samplePts, [0.4, 0.3, 0.2, 0.1])
  assert(fm.gradNorm < 1e-11, `Frechet mean gradient ${fm.gradNorm}`)
  assert(hyperboloidResidual(fm.mean) < 1e-12, `Frechet mean H^4 residual ${hyperboloidResidual(fm.mean)}`)

  // 1C: Direct paired Lyapunov monotonicity check for BOTH energies in BOTH sharp (beta=10, noise=0.4)
  //     AND challenging soft/far (beta=1.5, noise=1.2) regimes:
  //       - HAMN CCCP step paired with Lorentz energy E_H(x)
  //       - KFM Karcher-flow step paired with squared-geodesic energy E_KFM(x)
  const monoPats = BALL_2_CENTERS.slice(1, 101)
  const monoRngSharp = makeWeyl(501)
  const monoRngSoft = makeWeyl(502)
  let maxCccpInc = -Infinity
  let maxCccpRes = 0
  let maxKarcherInc = -Infinity
  let maxKarcherRes = 0
  for (let i = 0; i < 25; i++) {
    // Sharp regime: beta = 10.0, noise = 0.4
    const cueSharp = perturbH4(monoPats[i]!, 0.4, monoRngSharp)
    const rC = retrieveHyperbolic(cueSharp, monoPats, 10.0, 15, 'cccp')
    const rK = retrieveHyperbolic(cueSharp, monoPats, 10.0, 15, 'karcher')
    if (rC.maxEnergyIncrease > maxCccpInc) maxCccpInc = rC.maxEnergyIncrease
    if (rC.maxResidual > maxCccpRes) maxCccpRes = rC.maxResidual
    if (rK.maxEnergyIncrease > maxKarcherInc) maxKarcherInc = rK.maxEnergyIncrease
    if (rK.maxResidual > maxKarcherRes) maxKarcherRes = rK.maxResidual
    assert(rC.nearestIndex === i && rC.finalDist < 0.05, `CCCP sharp recall failed on pattern ${i}`)
    assert(rK.nearestIndex === i && rK.finalDist < 0.05, `KFM Karcher sharp recall failed on pattern ${i}`)

    // Challenging soft/far regime: beta = 1.5, noise = 1.2 (tests exact Lyapunov descent under wide multi-pattern overlap)
    const cueSoft = perturbH4(monoPats[i]!, 1.2, monoRngSoft)
    const rCS = retrieveHyperbolic(cueSoft, monoPats, 1.5, 20, 'cccp')
    const rKS = retrieveHyperbolic(cueSoft, monoPats, 1.5, 20, 'karcher')
    if (rCS.maxEnergyIncrease > maxCccpInc) maxCccpInc = rCS.maxEnergyIncrease
    if (rCS.maxResidual > maxCccpRes) maxCccpRes = rCS.maxResidual
    if (rKS.maxEnergyIncrease > maxKarcherInc) maxKarcherInc = rKS.maxEnergyIncrease
    if (rKS.maxResidual > maxKarcherRes) maxKarcherRes = rKS.maxResidual
    assert(rCS.finalEnergy <= rCS.initEnergy + 1e-11, `CCCP soft total energy increased on pattern ${i}`)
    assert(rKS.finalEnergy <= rKS.initEnergy + 1e-11, `KFM soft total energy increased on pattern ${i}`)
  }
  assert(maxCccpInc <= 1e-11, `CCCP energy E_H increased by ${maxCccpInc}`)
  assert(maxCccpRes < 1e-12, `CCCP residual ${maxCccpRes}`)
  assert(maxKarcherInc <= 1e-11, `KFM Karcher energy E_KFM increased by ${maxKarcherInc}`)
  assert(maxKarcherRes < 1e-12, `KFM Karcher residual ${maxKarcherRes}`)

  // 1D: 4D Capacity Shootout (d = 4, beta = 20.0, geodesic noise = 0.35, strict cleanup < 0.08)
  // Note on DAM p=4 vs p=6: the D_4 24-cell (M=24) is an antipodally symmetric spherical 5-design on S^3,
  // so sum_mu max(0, <x, xi_mu>)^3 xi_mu = (1/2) sum_mu <x, xi_mu>^3 xi_mu = (3/2) x (identically the
  // identity map after S^3 normalization). We certify this exact 5-design degeneracy at M=24 and evaluate
  // polynomial DAM at p=6 (above design degree 5, where M=24 genuinely recalls) alongside p=3.
  const beta = 20.0
  const noise = 0.35
  const cleanTol = 0.08
  const sizes = [24, 100, 300]
  const summaryParts: string[] = []
  let maxDam4IdentityShift = 0

  for (const M of sizes) {
    const h4Pats = BALL_2_CENTERS.slice(1, 1 + M)
    const weylS3 = weylPointsS3(M, 300 + M)
    const codeS3 = optimalSphericalCodeS3(M, 80)
    const rawSep = minSphericalSep(weylS3)
    const codeSep = minSphericalSep(codeS3)
    const h4Sep = minHyperbolicSep(h4Pats)
    assert(codeSep > rawSep, `Optimal spherical code (M=${M}) must beat raw Weyl sep: ${codeSep} vs ${rawSep}`)
    if (M === 100) {
      assert(codeSep >= 0.54, `S^3 spherical code at M=100 must achieve minSep >= 0.54, got ${codeSep.toFixed(4)}`)
    }
    if (M === 300) {
      assert(codeSep >= 0.37, `S^3 spherical code at M=300 must achieve minSep >= 0.37, got ${codeSep.toFixed(4)}`)
    }

    const rngC = makeWeyl(1000 + M)
    const rngP3 = makeWeyl(2000 + M)
    const rngP6 = makeWeyl(3000 + M)
    const rngW = makeWeyl(4000 + M)
    const rngS = makeWeyl(5000 + M)
    const rngH = makeWeyl(6000 + M)

    let cHits = 0
    let p3Hits = 0
    let p6Hits = 0
    let wHits = 0
    let sHits = 0
    let hHits = 0

    for (let mu = 0; mu < M; mu++) {
      const nC = nearestS3(retrieveClassicalS3(perturbS3(codeS3[mu]!, noise, rngC), codeS3), codeS3)
      if (nC.idx === mu && nC.dist < cleanTol) cHits++

      const nP3 = nearestS3(retrievePolyDamS3(perturbS3(codeS3[mu]!, noise, rngP3), codeS3, 3), codeS3)
      if (nP3.idx === mu && nP3.dist < cleanTol) p3Hits++

      const cueP6 = perturbS3(codeS3[mu]!, noise, rngP6)
      if (M === 24) {
        // Certify exact 5-design identity degeneracy of DAM p=4 on the 24-cell
        const recP4 = retrievePolyDamS3(cueP6, codeS3, 4)
        const sh = sphericalDistance(cueP6, recP4)
        if (sh > maxDam4IdentityShift) maxDam4IdentityShift = sh
      }
      const nP6 = nearestS3(retrievePolyDamS3(cueP6, codeS3, 6), codeS3)
      if (nP6.idx === mu && nP6.dist < cleanTol) p6Hits++

      const nW = nearestS3(retrieveModernS3(perturbS3(weylS3[mu]!, noise, rngW), weylS3, beta), weylS3)
      if (nW.idx === mu && nW.dist < cleanTol) wHits++

      const nS = nearestS3(retrieveModernS3(perturbS3(codeS3[mu]!, noise, rngS), codeS3, beta), codeS3)
      if (nS.idx === mu && nS.dist < cleanTol) sHits++

      const rH = retrieveHyperbolic(perturbH4(h4Pats[mu]!, noise, rngH), h4Pats, beta, 15, 'cccp')
      if (rH.nearestIndex === mu && rH.finalDist < cleanTol) hHits++
    }

    const cAcc = cHits / M
    const p3Acc = p3Hits / M
    const p6Acc = p6Hits / M
    const wAcc = wHits / M
    const sAcc = sHits / M
    const hAcc = hHits / M

    summaryParts.push(
      `M=${M}(h4Sep=${h4Sep.toFixed(3)},s3Sep=${codeSep.toFixed(3)})[H4=${(hAcc * 100).toFixed(1)}%, S3Code=${(sAcc * 100).toFixed(1)}%, S3Weyl=${(wAcc * 100).toFixed(1)}%, DAM6=${(p6Acc * 100).toFixed(1)}%, DAM3=${(p3Acc * 100).toFixed(1)}%, Class=${(cAcc * 100).toFixed(1)}%]`,
    )

    assert(hAcc >= 0.98, `H4 KFM/HAMN recall at M=${M} was ${(hAcc * 100).toFixed(1)}% (< 98%)`)
    assert(cAcc <= 0.25, `Classical Hopfield in d=4 should saturate at M=${M}, got ${cAcc}`)
    if (M === 24) {
      assert(maxDam4IdentityShift < 1e-12, `DAM p=4 on D_4 5-design must be identity, got shift ${maxDam4IdentityShift}`)
      assert(sAcc >= 0.95, `24-cell S^3 optimal spherical code should recall at M=24, got ${sAcc}`)
      assert(p6Acc >= 0.90, `DAM p=6 (above 5-design degree) should genuinely recall on 24-cell, got ${p6Acc}`)
    }
    if (M === 100) {
      assert(hAcc > sAcc + 0.15, `At M=100 H^4 (${hAcc}) must beat S^3 Spherical Code (${sAcc}) by >15%`)
    }
    if (M === 300) {
      assert(hAcc >= 0.98 && sAcc < 0.35, `At M=300 H^4 (${hAcc}) >= 98% while S^3 Code (${sAcc}) collapses < 35%`)
    }
  }

  // Full B_2 (M = 481) {3,4,3,4} stress check
  const rng481 = makeWeyl(6481)
  let h481Hits = 0
  for (let mu = 0; mu < 481; mu++) {
    const r = retrieveHyperbolic(perturbH4(BALL_2_CENTERS[mu]!, noise, rng481), BALL_2_CENTERS, beta, 15, 'cccp')
    if (r.nearestIndex === mu && r.finalDist < cleanTol) h481Hits++
  }
  const h481Acc = h481Hits / 481
  assert(h481Acc >= 0.98, `Full B_2 M=481 H^4 recall was ${h481Acc}`)

  recordGate(
    'HAM-1',
    'H^4 Manifold, KFM/HAMN & 4D Capacity Shootout',
    true,
    `B0..B3=[1,25,481,8857] exactRes=0 expLogErr=${maxRoundTripErr.toExponential(2)} maxΔE_H=${maxCccpInc.toExponential(1)} maxΔE_KFM=${maxKarcherInc.toExponential(1)} (sharp+soft/far) DAM4_24cell_idShift=${maxDam4IdentityShift.toExponential(1)} | ${summaryParts.join(' ; ')} ; M=481[H4=${(h481Acc * 100).toFixed(1)}%]`,
  )
}

// ============================================================================
// GATE HAM-2: HIERARCHY-SENSITIVITY HYPOTHESIS & SYNAPTIC/GEODESIC NOISE ROBUSTNESS
// ============================================================================
{
  const beta = 24.0
  const noise = 0.25
  const cleanTol = 0.08

  // 2A: Hierarchy-Sensitivity Test: 3-level tree (6 -> 30 -> 150) on {3,4,3,4} vs S^3
  const l1H4 = [1, 5, 9, 13, 17, 21]
  const l2H4: number[] = []
  const l3H4: number[] = []
  const used = new Set<number>([0, ...l1H4])
  for (const p1 of l1H4) {
    let added = 0
    for (const nb of BALL_3.neighbors[p1]!) {
      if (BALL_3.shells[nb] === 2 && !used.has(nb)) {
        used.add(nb)
        l2H4.push(nb)
        if (++added === 5) break
      }
    }
  }
  for (const p2 of l2H4) {
    let added = 0
    for (const nb of BALL_3.neighbors[p2]!) {
      if (BALL_3.shells[nb] === 3 && !used.has(nb)) {
        used.add(nb)
        l3H4.push(nb)
        if (++added === 5) break
      }
    }
  }
  assert(l2H4.length === 30 && l3H4.length === 150, `Tree sizes ${l1H4.length}/${l2H4.length}/${l3H4.length}`)

  const l1S3: Vec4[] = [
    [1, 0, 0, 0],
    [-1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, -1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, -1, 0],
  ]
  const tangentBasisS3 = (p: Vec4): [Vec4, Vec4, Vec4] => {
    const cands: Vec4[] = [
      [1, 0, 0, 0],
      [0, 1, 0, 0],
      [0, 0, 1, 0],
      [0, 0, 0, 1],
    ]
    const basis: Vec4[] = []
    for (const e of cands) {
      let v: Vec4 = [e[0], e[1], e[2], e[3]]
      const dp = dot4(v, p)
      v = [v[0] - dp * p[0], v[1] - dp * p[1], v[2] - dp * p[2], v[3] - dp * p[3]]
      for (const u of basis) {
        const du = dot4(v, u)
        v = [v[0] - du * u[0], v[1] - du * u[1], v[2] - du * u[2], v[3] - du * u[3]]
      }
      const n = Math.hypot(v[0], v[1], v[2], v[3])
      if (n > 1e-6) {
        basis.push([v[0] / n, v[1] / n, v[2] / n, v[3] / n])
        if (basis.length === 3) break
      }
    }
    return [basis[0]!, basis[1]!, basis[2]!]
  }
  const childDirs: readonly [number, number, number][] = [
    [1, 0, 0],
    [-0.5, 0.8660254037844386, 0],
    [-0.5, -0.8660254037844386, 0],
    [0, 0, 1],
    [0, 0, -1],
  ]
  const placeChildrenS3 = (parents: readonly Vec4[], alpha: number): Vec4[] => {
    const out: Vec4[] = []
    const ca = Math.cos(alpha)
    const sa = Math.sin(alpha)
    for (const p of parents) {
      const [b0, b1, b2] = tangentBasisS3(p)
      for (const [c0, c1, c2] of childDirs) {
        out.push(
          normalize4([
            ca * p[0] + sa * (c0 * b0[0] + c1 * b1[0] + c2 * b2[0]),
            ca * p[1] + sa * (c0 * b0[1] + c1 * b1[1] + c2 * b2[1]),
            ca * p[2] + sa * (c0 * b0[2] + c1 * b1[2] + c2 * b2[2]),
            ca * p[3] + sa * (c0 * b0[3] + c1 * b1[3] + c2 * b2[3]),
          ]),
        )
      }
    }
    return out
  }
  // Disjoint parent cones on S^3 (alpha_1 = 0.45, alpha_2 = 0.16):
  // alpha_1 + alpha_2 = 0.61 < pi/4 = 0.785, and level-2 sibling half-sep = 0.312 > alpha_2 = 0.16 -> zero branch crossover!
  const l2S3 = placeChildrenS3(l1S3, 0.45)
  const l3S3 = placeChildrenS3(l2S3, 0.16)

  // Certify strict disjoint parent-cone hierarchy preservation on S^3 (zero cousin crossover)
  for (let p1 = 0; p1 < l1S3.length; p1++) {
    for (let c = 0; c < 5; c++) {
      const idx2 = p1 * 5 + c
      const child2 = l2S3[idx2]!
      const ownD = sphericalDistance(child2, l1S3[p1]!)
      for (let q1 = 0; q1 < l1S3.length; q1++) {
        if (q1 === p1) continue
        assert(ownD < sphericalDistance(child2, l1S3[q1]!) - 0.1, `L2 cone crossover at p1=${p1}, c=${c}`)
      }
      for (let c3 = 0; c3 < 5; c3++) {
        const child3 = l3S3[idx2 * 5 + c3]!
        const ownD2 = sphericalDistance(child3, l2S3[idx2]!)
        for (let q2 = 0; q2 < l2S3.length; q2++) {
          if (q2 === idx2) continue
          assert(ownD2 < sphericalDistance(child3, l2S3[q2]!) - 0.1, `L3 cone crossover at p2=${idx2}, c3=${c3}`)
        }
        const ownD1 = sphericalDistance(child3, l1S3[p1]!)
        for (let q1 = 0; q1 < l1S3.length; q1++) {
          if (q1 === p1) continue
          assert(ownD1 < sphericalDistance(child3, l1S3[q1]!) - 0.1, `L3 grandparent cone crossover at p1=${p1}`)
        }
      }
    }
  }

  const evalDepth = (depth: number, hIds: readonly number[], sPts: readonly Vec4[]) => {
    const hPts = hIds.map(id => BALL_3.centers[id]!)
    const n = hPts.length
    const h4MinSep = minHyperbolicSep(hPts)
    const s3MinSep = minSphericalSep(sPts)
    const rH = makeWeyl(7000 + depth * 31)
    const rS = makeWeyl(8000 + depth * 31)
    let hh = 0
    let sh = 0
    for (let i = 0; i < n; i++) {
      const recH = retrieveHyperbolic(perturbH4(hPts[i]!, noise, rH), hPts, beta)
      if (recH.nearestIndex === i && recH.finalDist < cleanTol) hh++
      const recS = nearestS3(retrieveModernS3(perturbS3(sPts[i]!, noise, rS), sPts, beta), sPts)
      if (recS.idx === i && recS.dist < cleanTol) sh++
    }
    return { n, hAcc: hh / n, sAcc: sh / n, gap: (hh - sh) / n, h4MinSep, s3MinSep }
  }

  // Evaluate on the FULL multi-level tree up to depth L (6, 36, 186 nodes — not just leaves)
  const d1 = evalDepth(1, l1H4, l1S3)
  const d2 = evalDepth(2, [...l1H4, ...l2H4], [...l1S3, ...l2S3])
  const d3 = evalDepth(3, [...l1H4, ...l2H4, ...l3H4], [...l1S3, ...l2S3, ...l3S3])
  assert(d1.n === 6 && d2.n === 36 && d3.n === 186, `Cumulative tree counts ${d1.n}/${d2.n}/${d3.n}`)
  assert(d1.hAcc >= 0.99 && d2.hAcc >= 0.99 && d3.hAcc >= 0.99, `H4 full-tree recall dropped`)
  assert(d3.gap > d2.gap && d2.gap > d1.gap, `Hierarchy gap must widen with depth: L1=${d1.gap} L2=${d2.gap} L3=${d3.gap}`)
  assert(d3.gap >= 0.70, `Depth-3 hyperbolic hierarchy gap too small: ${d3.gap}`)

  // Flat shallow control (M = 16): near tie
  const flatM = 16
  const flatH4 = BALL_2_CENTERS.slice(1, 1 + flatM)
  const flatS3 = optimalSphericalCodeS3(flatM, 80)
  const rFH = makeWeyl(9101)
  const rFS = makeWeyl(9202)
  let fh = 0
  let fs = 0
  for (let i = 0; i < flatM; i++) {
    const recH = retrieveHyperbolic(perturbH4(flatH4[i]!, noise, rFH), flatH4, beta)
    if (recH.nearestIndex === i && recH.finalDist < cleanTol) fh++
    const recS = nearestS3(retrieveModernS3(perturbS3(flatS3[i]!, noise, rFS), flatS3, beta), flatS3)
    if (recS.idx === i && recS.dist < cleanTol) fs++
  }
  const flatGap = Math.abs(fh / flatM - fs / flatM)
  assert(fh / flatM >= 0.95 && fs / flatM >= 0.95 && flatGap <= 0.1, `Flat shallow tie failed: H4=${fh / flatM} S3=${fs / flatM}`)

  // 2B: Synaptic/Geodesic noise robustness sweep (0%, 5%, 10%, 20%, 30%) on M = 100 (beta = 24.0 aligned with library)
  const M = 100
  const cleanH4 = BALL_2_CENTERS.slice(1, 1 + M)
  const cleanS3 = optimalSphericalCodeS3(M, 80)
  const cleanS3Sep = minSphericalSep(cleanS3)
  assert(cleanS3Sep >= 0.54, `HAM-2B S^3 spherical code minSep at M=100 must be >= 0.54, got ${cleanS3Sep.toFixed(4)}`)
  const noiseLevels = [0, 0.05, 0.1, 0.2, 0.3]
  const noiseParts: string[] = []
  for (let li = 0; li < noiseLevels.length; li++) {
    const frac = noiseLevels[li]!
    const synR = frac * ADJACENT_DIST * 0.45
    const cueR = 0.2 + frac * 0.7
    const synH = makeWeyl(11000 + li * 47)
    const synS = makeWeyl(12000 + li * 47)
    const memH = cleanH4.map(p => perturbH4(p, synR, synH))
    const memS = cleanS3.map(p => perturbS3(p, synR, synS))

    const cueH = makeWeyl(13000 + li * 47)
    const cueS = makeWeyl(14000 + li * 47)
    let hh = 0
    let sh = 0
    for (let mu = 0; mu < M; mu++) {
      const rH = retrieveHyperbolic(perturbH4(cleanH4[mu]!, cueR, cueH), memH, beta)
      if (rH.nearestIndex === mu && rH.finalDist < 0.12) hh++
      const rS = nearestS3(retrieveModernS3(perturbS3(cleanS3[mu]!, cueR, cueS), memS, beta), memS)
      if (rS.idx === mu && rS.dist < 0.12) sh++
    }
    const hA = hh / M
    const sA = sh / M
    noiseParts.push(`${Math.round(frac * 100)}%:${(hA * 100).toFixed(0)}%v${(sA * 100).toFixed(0)}%`)
    if (frac === 0) {
      // Honest sanity check: at 0% drift with cueR = 0.20 < minSep/2 (>= 0.27), a genuine S^3 spherical code cleanly recalls >= 90%
      assert(hA >= 0.98 && sA >= 0.90, `0% noise baseline sanity failed: H4=${hA} S3Code=${sA}`)
    }
    if (frac <= 0.3) assert(hA >= 0.95, `H4 recall under ${frac * 100}% noise was ${hA}`)
    if (frac >= 0.2) assert(hA > sA + 0.15, `H4 (${hA}) must beat S3Code (${sA}) by >15% at high noise=${frac}`)
  }

  // 2C: Bhattacharjee & Martin (arXiv 2503.00241) true 3-spin tensor T_{ijk} with 1-bit sign clipping & 30% deletion
  const N = 28
  const K = 10 // 2.5x above classical n=2 limit 0.14 * 28 = 3.9
  const pRng = makeWeyl(15101)
  const pats = Array.from({ length: K }, () => Int8Array.from({ length: N }, () => (pRng.next() < 0.5 ? -1 : 1)))
  const dRng = makeWeyl(15202)
  const pairCount = (N * (N - 1)) / 2
  const tClip = new Int8Array(N * pairCount)
  const tDel = new Int16Array(N * pairCount)
  for (let i = 0; i < N; i++) {
    let pIdx = 0
    for (let j = 0; j < N; j++) {
      for (let k = j + 1; k < N; k++) {
        if (j !== i && k !== i) {
          let sum = 0
          for (let mu = 0; mu < K; mu++) sum += pats[mu]![i]! * pats[mu]![j]! * pats[mu]![k]!
          const off = i * pairCount + pIdx
          tClip[off] = sum > 0 ? 1 : sum < 0 ? -1 : 0
          tDel[off] = dRng.next() < 0.3 ? 0 : sum
        }
        pIdx++
      }
    }
  }
  const jMat = new Int16Array(N * N)
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      if (i === j) continue
      let sum = 0
      for (let mu = 0; mu < K; mu++) sum += pats[mu]![i]! * pats[mu]![j]!
      jMat[i * N + j] = sum
    }
  }

  const evalSpinNet = (mode: 'n3_clipped' | 'n3_deleted' | 'n2_clean'): number => {
    const cRng = makeWeyl(15303)
    let hits = 0
    for (let mu = 0; mu < K; mu++) {
      const tgt = pats[mu]!
      const st = Int8Array.from(tgt)
      const flips = new Set<number>()
      while (flips.size < 4) flips.add(cRng.nextInt(N))
      for (const idx of flips) st[idx] = -st[idx]!
      for (let it = 0; it < 6; it++) {
        const nxt = new Int8Array(N)
        for (let i = 0; i < N; i++) {
          let field = 0
          if (mode === 'n2_clean') {
            const rowOff = i * N
            for (let j = 0; j < N; j++) field += jMat[rowOff + j]! * st[j]!
          } else {
            const arr = mode === 'n3_clipped' ? tClip : tDel
            const base = i * pairCount
            let pIdx = 0
            for (let j = 0; j < N; j++) {
              const sj = st[j]!
              for (let k = j + 1; k < N; k++) {
                const w = arr[base + pIdx]!
                if (w !== 0) field += w * sj * st[k]!
                pIdx++
              }
            }
          }
          nxt[i] = field > 0 ? 1 : field < 0 ? -1 : st[i]!
        }
        st.set(nxt)
      }
      let same = 0
      for (let i = 0; i < N; i++) if (st[i] === tgt[i]) same++
      if (same === N) hits++
    }
    return hits / K
  }

  const dam3Clipped = evalSpinNet('n3_clipped')
  const dam3Deleted = evalSpinNet('n3_deleted')
  const classN2Clean = evalSpinNet('n2_clean')
  assert(dam3Clipped >= 0.85 && dam3Deleted >= 0.85, `DAM3 noisy channels failed: clip=${dam3Clipped} del=${dam3Deleted}`)
  assert(dam3Clipped > classN2Clean + 0.3 && dam3Deleted > classN2Clean + 0.3, `DAM3 noisy must beat clean n=2 (${classN2Clean})`)

  recordGate(
    'HAM-2',
    'Hierarchy Sensitivity & Synaptic Noise Robustness',
    true,
    `FullTree(6/36/186) Gap=[${(d1.gap * 100).toFixed(0)}%,${(d2.gap * 100).toFixed(0)}%,${(d3.gap * 100).toFixed(0)}%] H4MinSep=[${d1.h4MinSep.toFixed(3)},${d2.h4MinSep.toFixed(3)},${d3.h4MinSep.toFixed(3)}] S3MinSep=[${d1.s3MinSep.toFixed(3)},${d2.s3MinSep.toFixed(3)},${d3.s3MinSep.toFixed(3)}] FlatGap=${(flatGap * 100).toFixed(0)}% | Noise(M=100,s3Sep=${cleanS3Sep.toFixed(3)},H4vS3)=${noiseParts.join(' ')} | DAM3(clip=${(dam3Clipped * 100).toFixed(0)}%,del30=${(dam3Deleted * 100).toFixed(0)}%) vs n2=${(classN2Clean * 100).toFixed(0)}%`,
  )
}

// ============================================================================
// GATE HAM-3: KROTOV (2021) 3-LAYER HAM ON {3,4,3,4} SHELLS (LYAPUNOV + TOP-DOWN)
// ============================================================================
{
  const n0 = 24
  const n1 = 12
  const n2 = 6
  const u0 = [0.5, 0.5, 0.5, 0.5]
  const u1 = [0.5, -0.5, 0.5, -0.5]
  const motifPats = [u0, u1]

  const w1: Float64Array[] = Array.from({ length: n1 }, () => new Float64Array(n0))
  for (let slot = 0; slot < 6; slot++) {
    for (let k = 0; k < 4; k++) {
      w1[slot * 2]![slot * 4 + k] = 0.8 * u0[k]!
      w1[slot * 2 + 1]![slot * 4 + k] = 0.8 * u1[k]!
    }
  }
  const assemblies: readonly (readonly number[])[] = [
    [0, 0, 0, 0, 0, 0],
    [1, 1, 1, 0, 0, 0],
    [0, 0, 0, 1, 1, 1],
    [1, 1, 0, 1, 1, 0],
    [1, 0, 1, 1, 0, 1],
    [0, 1, 1, 0, 1, 1],
  ]
  const w2: Float64Array[] = Array.from({ length: n2 }, () => new Float64Array(n1))
  for (let a = 0; a < n2; a++) {
    const code = assemblies[a]!
    for (let slot = 0; slot < 6; slot++) {
      w2[a]![slot * 2 + code[slot]!] = 2.4
      w2[a]![slot * 2 + (1 - code[slot]!)] = -2.4
    }
  }

  // Explicitly materialize W_down = W_up^T and verify entrywise transpose symmetry
  const w1Down: Float64Array[] = Array.from({ length: n0 }, (_, i) =>
    Float64Array.from({ length: n1 }, (_, j) => w1[j]![i]!),
  )
  const w2Down: Float64Array[] = Array.from({ length: n1 }, (_, j) =>
    Float64Array.from({ length: n2 }, (_, k) => w2[k]![j]!),
  )
  for (let j = 0; j < n1; j++) {
    for (let i = 0; i < n0; i++) assert(w1Down[i]![j] === w1[j]![i], 'W1 transpose symmetry broken')
  }
  for (let k = 0; k < n2; k++) {
    for (let j = 0; j < n1; j++) assert(w2Down[j]![k] === w2[k]![j], 'W2 transpose symmetry broken')
  }

  const beta0 = 4.5
  const beta1 = 4.0
  const beta2 = 3.5

  const hamEnergy = (g0: Float64Array, g1: Float64Array, g2: Float64Array): number => {
    const tanhConj = (g: Float64Array, b: number): number => {
      let s = 0
      for (let i = 0; i < g.length; i++) {
        const v = Math.max(-1 + 1e-15, Math.min(1 - 1e-15, g[i]!))
        const p = 0.5 * (1 + v)
        const q = 0.5 * (1 - v)
        s += p * Math.log(p) + q * Math.log(q)
      }
      return s / b
    }
    let e = tanhConj(g0, beta0) + tanhConj(g1, beta1)
    let s2 = 0
    for (let k = 0; k < n2; k++) {
      const v = Math.max(1e-15, g2[k]!)
      s2 += v * Math.log(v)
    }
    e += s2 / beta2
    for (let j = 0; j < n1; j++) {
      let d = 0
      for (let i = 0; i < n0; i++) d += w1[j]![i]! * g0[i]!
      e -= g1[j]! * d
    }
    for (let k = 0; k < n2; k++) {
      let d = 0
      for (let j = 0; j < n1; j++) d += w2[k]![j]! * g1[j]!
      e -= g2[k]! * d
    }
    return e
  }

  const updateLayer = (
    g0: Float64Array,
    g1: Float64Array,
    g2: Float64Array,
    layer: 0 | 1 | 2,
  ): [Float64Array, Float64Array, Float64Array] => {
    if (layer === 0) {
      const nxt = new Float64Array(n0)
      for (let i = 0; i < n0; i++) {
        let x = 0
        for (let j = 0; j < n1; j++) x += w1Down[i]![j]! * g1[j]!
        nxt[i] = Math.tanh(beta0 * x)
      }
      return [nxt, g1, g2]
    }
    if (layer === 1) {
      const nxt = new Float64Array(n1)
      for (let j = 0; j < n1; j++) {
        let x = 0
        for (let i = 0; i < n0; i++) x += w1[j]![i]! * g0[i]!
        for (let k = 0; k < n2; k++) x += w2Down[j]![k]! * g2[k]!
        nxt[j] = Math.tanh(beta1 * x)
      }
      return [g0, nxt, g2]
    }
    const logits = new Float64Array(n2)
    let mx = -Infinity
    for (let k = 0; k < n2; k++) {
      let x = 0
      for (let j = 0; j < n1; j++) x += w2[k]![j]! * g1[j]!
      const u = beta2 * x
      logits[k] = u
      if (u > mx) mx = u
    }
    const nxt = new Float64Array(n2)
    let sum = 0
    for (let k = 0; k < n2; k++) {
      const ev = Math.exp(logits[k]! - mx)
      nxt[k] = ev
      sum += ev
    }
    for (let k = 0; k < n2; k++) nxt[k] = nxt[k]! / sum
    return [g0, g1, nxt]
  }

  let ffCorrect = 0
  let hamCorrect = 0
  let maxDeltaE = -Infinity
  let totalSteps = 0
  const schedule: readonly (0 | 1 | 2)[] = [1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 0]

  for (let a = 0; a < n2; a++) {
    const code = assemblies[a]!
    for (let badSlot = 0; badSlot < 6; badSlot++) {
      const cue = new Float64Array(n0)
      for (let slot = 0; slot < 6; slot++) {
        const mIdx = slot === badSlot ? 1 - code[slot]! : code[slot]!
        const pat = motifPats[mIdx]!
        for (let k = 0; k < 4; k++) cue[slot * 4 + k] = Math.max(-0.95, Math.min(0.95, pat[k]! * 1.8))
      }

      const trueMotif = code[badSlot]!
      const [, ffG1] = updateLayer(cue, new Float64Array(n1), new Float64Array(n2), 1)
      if (ffG1[badSlot * 2 + trueMotif]! > ffG1[badSlot * 2 + (1 - trueMotif)]!) ffCorrect++

      let g0 = cue
      let g1 = new Float64Array(n1)
      let g2 = new Float64Array(n2).fill(1 / n2)
      let prevE = hamEnergy(g0, g1, g2)
      for (const layer of schedule) {
        ;[g0, g1, g2] = updateLayer(g0, g1, g2, layer)
        const nextE = hamEnergy(g0, g1, g2)
        const dE = nextE - prevE
        if (dE > maxDeltaE) maxDeltaE = dE
        assert(dE <= 1e-12, `HAM Lyapunov violated at assembly ${a}, slot ${badSlot}: dE=${dE}`)
        prevE = nextE
        totalSteps++
      }
      let ovTrue = 0
      let ovWrong = 0
      const tp = motifPats[trueMotif]!
      const wp = motifPats[1 - trueMotif]!
      for (let k = 0; k < 4; k++) {
        ovTrue += g0[badSlot * 4 + k]! * tp[k]!
        ovWrong += g0[badSlot * 4 + k]! * wp[k]!
      }
      if (g1[badSlot * 2 + trueMotif]! > g1[badSlot * 2 + (1 - trueMotif)]! && ovTrue > ovWrong + 0.5) {
        hamCorrect++
      }
    }
  }

  assert(ffCorrect === 0, `Feedforward-only should fail corrupted slot, got ${ffCorrect}/36`)
  assert(hamCorrect === 36, `3-layer HAM must repair all 36/36 corrupted slots, got ${hamCorrect}/36`)

  recordGate(
    'HAM-3',
    'Krotov (2021) 3-Layer HAM on {3,4,3,4} Shells',
    true,
    `W_down=W_up^T exact | ${totalSteps} layer updates maxΔE=${maxDeltaE.toExponential(2)} (0 violations) | Top-down disambiguation: HAM=${hamCorrect}/36 (100%) vs Feedforward-only=${ffCorrect}/36 (0%)`,
  )
}

// ============================================================================
// GATE HAM-4: KANERVA SDM ON B_3 + TERNARY HDC/VSA WITH EXACT W(F_4) PERMUTATIONS
// ============================================================================
{
  const pop32 = (x: number): number => {
    let v = x >>> 0
    v = v - ((v >>> 1) & 0x55555555)
    v = (v & 0x33333333) + ((v >>> 2) & 0x33333333)
    return (((v + (v >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24
  }

  // 4A: Bit-packed 64-bit Kanerva SDM anchored on all 8,857 cells of {3,4,3,4} B_3 (ternary counter readout)
  const sdmDim = 64
  const sdmRadius = 22
  const hCount = BALL_3.centers.length // 8,857 exact {3,4,3,4} cells
  const addrLo = new Uint32Array(hCount)
  const addrHi = new Uint32Array(hCount)
  const addrRng = makeWeyl(22001)
  for (let h = 0; h < hCount; h++) {
    const c = BALL_3.centers[h]!
    // Mix deterministic Weyl stream with each cell's exact Lorentz coordinate parity
    const maskA = (Math.imul(c[0] ^ c[1], 2654435761) ^ Math.imul(c[2], 2246822519)) >>> 0
    const maskB = (Math.imul(c[3] ^ c[4], 3266489917) ^ Math.imul(h + 1, 668265263)) >>> 0
    let a = 0
    let b = 0
    for (let i = 0; i < 32; i++) {
      if (addrRng.next() >= 0.5) a |= 1 << i
      if (addrRng.next() >= 0.5) b |= 1 << i
    }
    addrLo[h] = (a ^ maskA) >>> 0
    addrHi[h] = (b ^ maskB) >>> 0
  }
  const counters = new Int16Array(hCount * sdmDim)

  const sdmPatternsCount = 24
  const spRng = makeWeyl(23001)
  const sdmPatterns: readonly (readonly [number, number])[] = Array.from({ length: sdmPatternsCount }, () => {
    let a = 0
    let b = 0
    for (let i = 0; i < 32; i++) {
      if (spRng.next() >= 0.5) a |= 1 << i
      if (spRng.next() >= 0.5) b |= 1 << i
    }
    return [a >>> 0, b >>> 0] as const
  })

  let totalActiveWrites = 0
  for (const [pa, pb] of sdmPatterns) {
    for (let h = 0; h < hCount; h++) {
      if (pop32(pa ^ addrLo[h]!) + pop32(pb ^ addrHi[h]!) <= sdmRadius) {
        totalActiveWrites++
        const base = h * sdmDim
        for (let i = 0; i < 32; i++) {
          counters[base + i] = counters[base + i]! + ((pa >>> i) & 1 ? 1 : -1)
          counters[base + 32 + i] = counters[base + 32 + i]! + ((pb >>> i) & 1 ? 1 : -1)
        }
      }
    }
  }
  const scRng = makeWeyl(24002)
  let sdmExact = 0
  for (const [pa, pb] of sdmPatterns) {
    let ca = pa
    let cb = pb
    const flips = new Set<number>()
    while (flips.size < 13) flips.add(scRng.nextInt(sdmDim)) // 13/64 = 20.3% bit corruption
    for (const idx of flips) {
      if (idx < 32) ca = (ca ^ (1 << idx)) >>> 0
      else cb = (cb ^ (1 << (idx - 32))) >>> 0
    }
    for (let it = 0; it < 4; it++) {
      const sum = new Int32Array(sdmDim)
      for (let h = 0; h < hCount; h++) {
        if (pop32(ca ^ addrLo[h]!) + pop32(cb ^ addrHi[h]!) <= sdmRadius) {
          const base = h * sdmDim
          for (let d = 0; d < sdmDim; d++) {
            const v = counters[base + d]!
            sum[d] = sum[d]! + (v > 0 ? 1 : v < 0 ? -1 : 0) // ternary counter readout
          }
        }
      }
      let na = 0
      let nb = 0
      for (let i = 0; i < 32; i++) {
        const sa = sum[i]!
        const sb = sum[32 + i]!
        if (sa > 0 || (sa === 0 && (ca >>> i) & 1)) na |= 1 << i
        if (sb > 0 || (sb === 0 && (cb >>> i) & 1)) nb |= 1 << i
      }
      ca = na >>> 0
      cb = nb >>> 0
    }
    if (ca === pa && cb === pb) sdmExact++
  }
  const sdmAcc = sdmExact / sdmPatternsCount
  const sdmAvgActive = totalActiveWrites / sdmPatternsCount
  assert(sdmAcc >= 0.95, `Kanerva SDM noisy recall was ${sdmAcc}`)

  // 4B: Exact W(F_4) (order 1,152) facet permutations + Ternary HDC/VSA (D = 768 = 32 x 24)
  const key4 = (r: Vec4): string => `${r[0]},${r[1]},${r[2]},${r[3]}`
  const rootIdx = new Map<string, number>()
  D4_ROOTS.forEach((r, i) => rootIdx.set(key4(r), i))
  const reflRoot = (s: Vec4): Uint8Array => {
    const ss = dot4(s, s)
    const p = new Uint8Array(24)
    for (let i = 0; i < 24; i++) {
      const r = D4_ROOTS[i]!
      const k = (2 * dot4(r, s)) / ss
      p[i] = rootIdx.get(key4([Math.round(r[0] - k * s[0]), Math.round(r[1] - k * s[1]), Math.round(r[2] - k * s[2]), Math.round(r[3] - k * s[3])]))!
    }
    return p
  }
  const gensWF4 = [
    reflRoot([1, -1, 0, 0]),
    reflRoot([0, 1, -1, 0]),
    reflRoot([0, 0, 1, -1]),
    reflRoot([0, 0, 0, 1]),
    reflRoot([1, 1, 1, 1]),
  ]
  const id24 = Uint8Array.from({ length: 24 }, (_, i) => i)
  const wf4: Uint8Array[] = [id24]
  const seenWF4 = new Set<string>([Array.from(id24).join(',')])
  for (let head = 0; head < wf4.length; head++) {
    const cur = wf4[head]!
    for (const g of gensWF4) {
      const nxt = new Uint8Array(24)
      for (let i = 0; i < 24; i++) nxt[i] = g[cur[i]!]!
      const k = Array.from(nxt).join(',')
      if (!seenWF4.has(k)) {
        seenWF4.add(k)
        wf4.push(nxt)
      }
    }
  }
  assert(wf4.length === 1152, `|W(F_4)| must equal 1152, got ${wf4.length}`)

  const hdcDim = 24 * 32 // 768
  const mkHdc = (id: number): Int8Array => {
    const r = makeWeyl(30000 + id * 19)
    return Int8Array.from({ length: hdcDim }, () => (r.next() < 0.5 ? -1 : 1))
  }
  const bind = (a: Int8Array, b: Int8Array): Int8Array => Int8Array.from(a, (v, i) => v * b[i]!)
  const bundle = (vs: readonly Int8Array[]): Int8Array => {
    const out = new Int8Array(hdcDim)
    for (let i = 0; i < hdcDim; i++) {
      let s = 0
      for (const v of vs) s += v[i]!
      out[i] = s > 0 ? 1 : s < 0 ? -1 : 0
    }
    return out
  }
  const cosSim = (a: Int8Array, b: Int8Array): number => {
    let dot = 0
    let na = 0
    let nb = 0
    for (let i = 0; i < a.length; i++) {
      dot += a[i]! * b[i]!
      na += a[i]! * a[i]!
      nb += b[i]! * b[i]!
    }
    return dot / Math.sqrt(na * nb)
  }
  const permWF4 = (v: Int8Array, perm24: Uint8Array, shift: number): Int8Array => {
    const blocks = 32
    const out = new Int8Array(hdcDim)
    const sh = ((shift % blocks) + blocks) % blocks
    for (let b = 0; b < blocks; b++) {
      const src = b * 24
      const dst = ((b + sh) % blocks) * 24
      for (let f = 0; f < 24; f++) out[dst + perm24[f]!] = v[src + f]!
    }
    return out
  }
  const unpermWF4 = (v: Int8Array, perm24: Uint8Array, shift: number): Int8Array => {
    const blocks = 32
    const out = new Int8Array(hdcDim)
    const sh = ((shift % blocks) + blocks) % blocks
    for (let b = 0; b < blocks; b++) {
      const src = b * 24
      const dst = ((b + sh) % blocks) * 24
      for (let f = 0; f < 24; f++) out[src + f] = v[dst + perm24[f]!]!
    }
    return out
  }

  // Exact binding/unbinding & W(F_4) permutation orthogonality
  const roleCountry = mkHdc(1)
  const roleCapital = mkHdc(2)
  const roleCurrency = mkHdc(3)
  const symbols: readonly (readonly [string, Int8Array])[] = [
    ['france', mkHdc(10)],
    ['paris', mkHdc(11)],
    ['euro', mkHdc(12)],
    ['japan', mkHdc(13)],
    ['tokyo', mkHdc(14)],
    ['yen', mkHdc(15)],
    ['egypt', mkHdc(16)],
    ['cairo', mkHdc(17)],
    ['pound', mkHdc(18)],
    ['brazil', mkHdc(19)],
    ['brasilia', mkHdc(20)],
    ['real', mkHdc(21)],
  ]
  const byName = new Map<string, Int8Array>(symbols)

  const exactUnbindSim = cosSim(bind(bind(roleCapital, byName.get('paris')!), roleCapital), byName.get('paris')!)
  assert(Math.abs(exactUnbindSim - 1.0) < 1e-12, `Exact unbind sim=${exactUnbindSim}`)

  const samplePerm = wf4[577]! // non-trivial W(F_4) element
  const vTest = byName.get('paris')!
  const vPerm = permWF4(vTest, samplePerm, 5)
  const permOrtho = Math.abs(cosSim(vTest, vPerm))
  const unpermSim = cosSim(vTest, unpermWF4(vPerm, samplePerm, 5))
  assert(permOrtho < 0.15, `W(F_4) permutation not quasi-orthogonal: ${permOrtho}`)
  assert(Math.abs(unpermSim - 1.0) < 1e-12, `W(F_4) unpermute failed: ${unpermSim}`)

  // Role-filler record composition & clean-up retrieval (12/12 queries)
  const records = [
    { c: 'france', k: 'paris', u: 'euro' },
    { c: 'japan', k: 'tokyo', u: 'yen' },
    { c: 'egypt', k: 'cairo', u: 'pound' },
    { c: 'brazil', k: 'brasilia', u: 'real' },
  ]
  const cleanup = (q: Int8Array): string => {
    let bestName = ''
    let bestSim = -2
    for (const [name, vec] of symbols) {
      const s = cosSim(q, vec)
      if (s > bestSim) {
        bestSim = s
        bestName = name
      }
    }
    return bestName
  }
  let rfHits = 0
  for (const rec of records) {
    const hv = bundle([
      bind(roleCountry, byName.get(rec.c)!),
      bind(roleCapital, byName.get(rec.k)!),
      bind(roleCurrency, byName.get(rec.u)!),
    ])
    if (cleanup(bind(hv, roleCountry)) === rec.c) rfHits++
    if (cleanup(bind(hv, roleCapital)) === rec.k) rfHits++
    if (cleanup(bind(hv, roleCurrency)) === rec.u) rfHits++
  }
  assert(rfHits === 12, `HDC role-filler recovery ${rfHits}/12`)

  // Sequence encoding/decoding via W(F_4) permutation powers
  const seqNames = ['france', 'japan', 'egypt', 'brazil']
  let curPerm = id24
  const permPows: Uint8Array[] = [curPerm]
  for (let k = 1; k < 4; k++) {
    const nxt = new Uint8Array(24)
    for (let i = 0; i < 24; i++) nxt[i] = samplePerm[curPerm[i]!]!
    curPerm = nxt
    permPows.push(curPerm)
  }
  const seqBundle = bundle(seqNames.map((nm, k) => permWF4(byName.get(nm)!, permPows[k]!, k)))
  let seqHits = 0
  for (let k = 0; k < 4; k++) {
    if (cleanup(unpermWF4(seqBundle, permPows[k]!, k)) === seqNames[k]) seqHits++
  }
  assert(seqHits === 4, `HDC sequence decode ${seqHits}/4`)

  recordGate(
    'HAM-4',
    'Kanerva SDM on B_3 + Ternary HDC/VSA (W(F_4))',
    true,
    `SDM(8857 B3 cells,avgActive=${sdmAvgActive.toFixed(1)},20% noise)=${sdmExact}/${sdmPatternsCount} (${(sdmAcc * 100).toFixed(0)}%) | HDC: |W(F_4)|=1152 unbind=1.000 permOrtho=${permOrtho.toFixed(3)} unperm=1.000 roleFiller=${rfHits}/12 seq=${seqHits}/4`,
  )
}

// ============================================================================
// GATE HAM-5: KOSKO BAM, ART1 STABILITY-PLASTICITY & HYPERBOLIC SPREADING ACTIVATION
// ============================================================================
{
  const hamming = (a: Int8Array, b: Int8Array): number => {
    let d = 0
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++
    return d
  }

  // 5A: Kosko BAM (rows 61 & 70)
  const nx = 48
  const ny = 36
  const bamPairsCount = 5
  const bRng = makeWeyl(35001)
  const bamPairs: [Int8Array, Int8Array][] = Array.from({ length: bamPairsCount }, () => [
    Int8Array.from({ length: nx }, () => (bRng.next() < 0.5 ? -1 : 1)),
    Int8Array.from({ length: ny }, () => (bRng.next() < 0.5 ? -1 : 1)),
  ])
  const W = Array.from({ length: nx }, () => new Int32Array(ny))
  for (const [x, y] of bamPairs) {
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) W[i]![j] = W[i]![j]! + x[i]! * y[j]!
  }
  const bamE = (x: Int8Array, y: Int8Array): number => {
    let e = 0
    for (let i = 0; i < nx; i++) {
      let s = 0
      for (let j = 0; j < ny; j++) s += W[i]![j]! * y[j]!
      e -= x[i]! * s
    }
    return e
  }
  const bamRun = (ix: Int8Array, iy: Int8Array) => {
    let x = Int8Array.from(ix)
    let y = Int8Array.from(iy)
    let prev = bamE(x, y)
    let mono = true
    for (let t = 0; t < 12; t++) {
      const nyArr = new Int8Array(ny)
      for (let j = 0; j < ny; j++) {
        let h = 0
        for (let i = 0; i < nx; i++) h += W[i]![j]! * x[i]!
        nyArr[j] = h > 0 ? 1 : h < 0 ? -1 : y[j]!
      }
      const eMid = bamE(x, nyArr)
      if (eMid > prev) mono = false
      const nxArr = new Int8Array(nx)
      for (let i = 0; i < nx; i++) {
        let h = 0
        for (let j = 0; j < ny; j++) h += W[i]![j]! * nyArr[j]!
        nxArr[i] = h > 0 ? 1 : h < 0 ? -1 : x[i]!
      }
      const eEnd = bamE(nxArr, nyArr)
      if (eEnd > eMid) mono = false
      prev = eEnd
      const done = hamming(x, nxArr) === 0 && hamming(y, nyArr) === 0
      x = nxArr
      y = nyArr
      if (done) break
    }
    return { x, y, mono }
  }
  const bcRng = makeWeyl(36002)
  let bamFwd = 0
  let bamBwd = 0
  for (const [px, py] of bamPairs) {
    const cx = Int8Array.from(px)
    const fx = new Set<number>()
    while (fx.size < Math.round(0.2 * nx)) fx.add(bcRng.nextInt(nx))
    for (const i of fx) cx[i] = -cx[i]!
    const rf = bamRun(cx, new Int8Array(ny).fill(1))
    assert(rf.mono, 'BAM forward energy increased')
    if (hamming(rf.x, px) === 0 && hamming(rf.y, py) === 0) bamFwd++

    const cy = Int8Array.from(py)
    const fy = new Set<number>()
    while (fy.size < Math.round(0.2 * ny)) fy.add(bcRng.nextInt(ny))
    for (const j of fy) cy[j] = -cy[j]!
    // Initialize x via backward pass W * cy
    const initX = new Int8Array(nx)
    for (let i = 0; i < nx; i++) {
      let h = 0
      for (let j = 0; j < ny; j++) h += W[i]![j]! * cy[j]!
      initX[i] = h >= 0 ? 1 : -1
    }
    const rb = bamRun(initX, cy)
    assert(rb.mono, 'BAM backward energy increased')
    if (hamming(rb.x, px) === 0 && hamming(rb.y, py) === 0) bamBwd++
  }
  assert(bamFwd === bamPairsCount && bamBwd === bamPairsCount, `BAM fwd=${bamFwd} bwd=${bamBwd}`)

  // 5B: Carpenter-Grossberg ART1 (row 67) stability-plasticity & vigilance control
  const runArt1 = (vigilance: number) => {
    const dim = 24
    const L = 2.0
    const templates: Uint8Array[] = []
    const bu: Float64Array[] = []
    const l1 = (v: Uint8Array): number => {
      let s = 0
      for (let i = 0; i < v.length; i++) s += v[i]!
      return s
    }
    const recompute = (c: number): void => {
      const t = templates[c]!
      const d = L - 1 + l1(t)
      for (let i = 0; i < dim; i++) bu[c]![i] = (L * t[i]!) / d
    }
    const present = (pat: Uint8Array, learn: boolean): number => {
      const pn = l1(pat)
      const scores = templates.map((_, j) => {
        let s = 0
        for (let i = 0; i < dim; i++) s += bu[j]![i]! * pat[i]!
        return { j, s }
      })
      scores.sort((a, b) => b.s - a.s || a.j - b.j)
      for (const sc of scores) {
        const inter = Uint8Array.from(pat, (v, i) => v & templates[sc.j]![i]!)
        if (l1(inter) / pn >= vigilance - 1e-12) {
          if (learn) {
            templates[sc.j] = inter
            recompute(sc.j)
          }
          return sc.j
        }
      }
      if (!learn) return -1
      const id = templates.length
      templates.push(Uint8Array.from(pat))
      bu.push(new Float64Array(dim))
      recompute(id)
      return id
    }
    return { present, categoryCount: () => templates.length }
  }

  // 6 distinct 24-bit prototypes (4 disjoint blocks + 2 overlapping-but-distinct novel patterns)
  const mkBits = (ones: readonly number[]): Uint8Array => {
    const a = new Uint8Array(24)
    for (const i of ones) a[i] = 1
    return a
  }
  const phase1 = [
    mkBits([0, 1, 2, 3, 4, 5]),
    mkBits([6, 7, 8, 9, 10, 11]),
    mkBits([12, 13, 14, 15, 16, 17]),
    mkBits([18, 19, 20, 21, 22, 23]),
  ]
  const phase2Novel = [
    mkBits([0, 1, 6, 7, 12, 13]),
    mkBits([2, 3, 8, 9, 18, 19]),
  ]

  const art = runArt1(0.75)
  const initialCats = phase1.map(p => art.present(p, true))
  assert(art.categoryCount() === 4, `ART1 Phase 1 should create 4 categories, got ${art.categoryCount()}`)
  const novelCats = phase2Novel.map(p => art.present(p, true))
  assert(art.categoryCount() === 6, `ART1 Phase 2 should add 2 novel categories -> 6, got ${art.categoryCount()}`)
  assert(novelCats[0] === 4 && novelCats[1] === 5, `Novel category ids ${novelCats.join(',')}`)
  // Stability check: ZERO catastrophic forgetting of Phase 1 patterns!
  let artRetained = 0
  for (let i = 0; i < phase1.length; i++) {
    if (art.present(phase1[i]!, false) === initialCats[i]) artRetained++
  }
  assert(artRetained === 4, `ART1 catastrophic forgetting: retained ${artRetained}/4`)

  // Vigilance sweep: low vigilance merges overlapping patterns, high vigilance splits them
  const vigStream = [
    mkBits([0, 1, 2, 3, 4, 5, 6, 7]),
    mkBits([0, 1, 2, 3, 8, 9, 10, 11]),
    mkBits([0, 1, 2, 3, 12, 13, 14, 15]),
  ]
  const artLow = runArt1(0.35)
  const artHigh = runArt1(0.85)
  for (const p of vigStream) {
    artLow.present(p, true)
    artHigh.present(p, true)
  }
  assert(artLow.categoryCount() < artHigh.categoryCount(), `ART1 vigilance control failed: low=${artLow.categoryCount()} high=${artHigh.categoryCount()}`)

  // 5C: Hyperbolic Spreading-Activation Semantic Network vs Flat D_4 (rows 65, 66)
  const flatD4 = buildFlatD4Ball(3)
  const capRatioR3 = BALL_3.centers.length / flatD4.cellCount
  assert(capRatioR3 > 10, `{3,4,3,4} B_3 must exceed flat D_4 B_3 by >10x, got ${capRatioR3.toFixed(2)}x`)

  // Build 3-level semantic tree on {3,4,3,4}: 1 -> 6 -> 24 -> 96 (127 nodes)
  const semL1 = [1, 5, 9, 13, 17, 21]
  const treeParent = new Map<number, number>()
  const treeKids = new Map<number, number[]>([[0, []]])
  const treeNodes = [0]
  const inTree = new Set<number>([0])
  for (const c1 of semL1) {
    treeNodes.push(c1)
    inTree.add(c1)
    treeKids.get(0)!.push(c1)
    treeParent.set(c1, 0)
    treeKids.set(c1, [])
  }
  const semL2: number[] = []
  for (const p1 of semL1) {
    let added = 0
    for (const nb of BALL_3.neighbors[p1]!) {
      if (BALL_3.shells[nb] === 2 && !inTree.has(nb)) {
        inTree.add(nb)
        treeNodes.push(nb)
        semL2.push(nb)
        treeKids.get(p1)!.push(nb)
        treeParent.set(nb, p1)
        treeKids.set(nb, [])
        if (++added === 4) break
      }
    }
  }
  for (const p2 of semL2) {
    let added = 0
    for (const nb of BALL_3.neighbors[p2]!) {
      if (BALL_3.shells[nb] === 3 && !inTree.has(nb)) {
        inTree.add(nb)
        treeNodes.push(nb)
        treeKids.get(p2)!.push(nb)
        treeParent.set(nb, p2)
        treeKids.set(nb, [])
        if (++added === 4) break
      }
    }
  }
  const idxOf = new Map<number, number>(treeNodes.map((id, i) => [id, i]))
  const T = treeNodes.length
  const adj: number[][] = Array.from({ length: T }, () => [])
  for (const [ch, par] of treeParent.entries()) {
    adj[idxOf.get(ch)!]!.push(idxOf.get(par)!)
    adj[idxOf.get(par)!]!.push(idxOf.get(ch)!)
  }
  const spread = (src: number, steps: number): Float64Array => {
    let a = new Float64Array(T)
    a[src] = 1
    for (let s = 0; s < steps; s++) {
      const nxt = new Float64Array(T)
      for (let u = 0; u < T; u++) {
        nxt[u] = a[u]! * 0.45
        for (const v of adj[u]!) nxt[u] = nxt[u]! + (0.65 * a[v]!) / adj[v]!.length
      }
      a = nxt
    }
    return a
  }
  let lcaHits = 0
  let lcaTotal = 0
  for (const p2 of semL2) {
    const kids = treeKids.get(p2)!
    const u = idxOf.get(kids[0]!)!
    const v = idxOf.get(kids[1]!)!
    const trueLca = idxOf.get(p2)!
    const wu = spread(u, 2)
    const wv = spread(v, 2)
    let best = -1
    let bestVal = -1
    for (let i = 0; i < T; i++) {
      if (i === u || i === v) continue
      const p = wu[i]! * wv[i]!
      if (p > bestVal) {
        bestVal = p
        best = i
      }
    }
    if (best === trueLca) lcaHits++
    lcaTotal++
  }
  for (const p1 of semL1) {
    const mid = treeKids.get(p1)!
    const u = idxOf.get(treeKids.get(mid[0]!)![0]!)!
    const v = idxOf.get(treeKids.get(mid[1]!)![0]!)!
    const trueLca = idxOf.get(p1)!
    const wu = spread(u, 3)
    const wv = spread(v, 3)
    let best = -1
    let bestVal = -1
    for (let i = 0; i < T; i++) {
      if (i === u || i === v) continue
      const p = wu[i]! * wv[i]!
      if (p > bestVal) {
        bestVal = p
        best = i
      }
    }
    if (best === trueLca) lcaHits++
    lcaTotal++
  }
  assert(lcaHits === lcaTotal, `Spreading-activation LCA ${lcaHits}/${lcaTotal}`)

  recordGate(
    'HAM-5',
    'BAM, ART1 & Hyperbolic Spreading-Activation Semantics',
    true,
    `BAM(ΔE<=0): fwd=${bamFwd}/5 bwd=${bamBwd}/5 | ART1: cats=4->6 retained=${artRetained}/4 vigLow/High=${artLow.categoryCount()}/${artHigh.categoryCount()} | Spread: LCA=${lcaHits}/${lcaTotal}, B3({3,4,3,4}=${BALL_3.centers.length} vs D4=${flatD4.cellCount}, ${capRatioR3.toFixed(1)}x)`,
  )
}

// ============================================================================
// GATE HAM-6: HONEST BASE-RULE NEGATIVE CONTROL (REVERSIBLE BIJECTION -> 0 ATTRACTORS)
// ============================================================================
{
  // 6A: Exhaustive bijection & zero-basin proof over all 3^6 = 729 ternary states
  // Charge-conserving local bijection on {-1, 0, +1}^2:
  //   q = 0: strict 3-cycle (+1,-1) -> (0,0) -> (-1,+1) -> (+1,-1)
  //   q = +/-1: swap (+1,0) <-> (0,+1) and (-1,0) <-> (0,-1)
  //   q = +/-2: fixed (+1,+1), (-1,-1)
  const collidePair = (a: number, b: number): readonly [number, number] => {
    const q = a + b
    if (q === 0) {
      if (a === 1) return [0, 0]
      if (a === 0) return [-1, 1]
      return [1, -1]
    }
    if (q === 1 || q === -1) return [b, a]
    return [a, b]
  }
  const invCollidePair = (a: number, b: number): readonly [number, number] => {
    const q = a + b
    if (q === 0) {
      if (a === 0) return [1, -1]
      if (a === -1) return [0, 0]
      return [-1, 1]
    }
    if (q === 1 || q === -1) return [b, a]
    return [a, b]
  }
  const stepSmall = (s: readonly number[]): number[] => {
    const [a0, b0] = collidePair(s[0]!, s[1]!)
    const [a1, b1] = collidePair(s[2]!, s[3]!)
    const [a2, b2] = collidePair(s[4]!, s[5]!)
    return [a2, b1, a0, b2, a1, b0]
  }
  const inDeg = new Map<string, number>()
  for (let code = 0; code < 729; code++) {
    let rem = code
    const st: number[] = []
    for (let i = 0; i < 6; i++) {
      st.push((rem % 3) - 1)
      rem = Math.floor(rem / 3)
    }
    const key = stepSmall(st).join(',')
    inDeg.set(key, (inDeg.get(key) ?? 0) + 1)
  }
  let contractingStates = 0
  for (const deg of inDeg.values()) if (deg > 1) contractingStates++
  assert(inDeg.size === 729 && contractingStates === 0, `Bijection check failed: unique=${inDeg.size} contracting=${contractingStates}`)

  // 6B: Same-cue 24-site comparison: emergent dissipative cleanup vs closed reversible interacting U_rev
  // Uses order-3 charge-conserving collision + asymmetric (+1 / -2) streaming + ternary cues containing 0s
  // to eliminate any period-2 involution no-op and certify genuine nontrivial evolution away from cue.
  const stepRev24 = (s: Int8Array): Int8Array => {
    const a = new Int8Array(12)
    const b = new Int8Array(12)
    for (let k = 0; k < 12; k++) {
      const [ak, bk] = collidePair(s[2 * k]!, s[2 * k + 1]!)
      a[k] = ak
      b[k] = bk
    }
    const out = new Int8Array(24)
    for (let k = 0; k < 12; k++) {
      out[2 * k] = a[(k + 11) % 12]!
      out[2 * k + 1] = b[(k + 2) % 12]!
    }
    return out
  }
  const invRev24 = (s: Int8Array): Int8Array => {
    const a = new Int8Array(12)
    const b = new Int8Array(12)
    for (let k = 0; k < 12; k++) {
      a[k] = s[2 * ((k + 1) % 12)]!
      b[k] = s[2 * ((k + 10) % 12) + 1]!
    }
    const out = new Int8Array(24)
    for (let k = 0; k < 12; k++) {
      const [ak, bk] = invCollidePair(a[k]!, b[k]!)
      out[2 * k] = ak
      out[2 * k + 1] = bk
    }
    return out
  }
  const hamming = (a: Int8Array, b: Int8Array): number => {
    let d = 0
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++
    return d
  }

  const pRng = makeWeyl(41001)
  const protos = Array.from({ length: 4 }, () => Int8Array.from({ length: 24 }, () => (pRng.next() < 0.5 ? -1 : 1)))
  const cRng = makeWeyl(42002)
  let dissHits = 0
  let revHits = 0
  let exactInv = true
  let qConserved = true
  let minDispFromCue = Infinity
  let sumDispFromCue = 0
  const trials = 16
  for (let t = 0; t < trials; t++) {
    const tgt = protos[t % 4]!
    const cue = Int8Array.from(tgt)
    // 5 corrupted sites (~21%): 3 sign flips + 2 ternary erasures to 0 (genuine ternary cue)
    const picked: number[] = []
    const pickedSet = new Set<number>()
    while (picked.length < 5) {
      const idx = cRng.nextInt(24)
      if (!pickedSet.has(idx)) {
        pickedSet.add(idx)
        picked.push(idx)
      }
    }
    for (let k = 0; k < 3; k++) {
      const idx = picked[k]!
      cue[idx] = -cue[idx]!
    }
    for (let k = 3; k < 5; k++) {
      cue[picked[k]!] = 0
    }

    let ds = Int8Array.from(cue)
    for (let step = 0; step < 8; step++) {
      const nxt = new Int8Array(24)
      for (let i = 0; i < 24; i++) {
        let field = 0
        for (const p of protos) {
          let ov = 0
          for (let j = 0; j < 24; j++) if (j !== i) ov += p[j]! * ds[j]!
          field += p[i]! * ov * ov * ov
        }
        nxt[i] = field > 0 ? 1 : field < 0 ? -1 : ds[i]!
      }
      ds = nxt
    }
    if (hamming(ds, tgt) === 0) dissHits++

    let rs = Int8Array.from(cue)
    const q0 = rs.reduce((acc, v) => acc + v, 0)
    for (let step = 0; step < 20; step++) {
      rs = stepRev24(rs)
      if (rs.reduce((acc, v) => acc + v, 0) !== q0) qConserved = false
    }
    const disp = hamming(rs, cue)
    assert(disp > 0, `Reversible U_rev^20 returned to cue identically on trial ${t} (period-2/20 no-op!)`)
    if (disp < minDispFromCue) minDispFromCue = disp
    sumDispFromCue += disp
    if (hamming(rs, tgt) === 0) revHits++

    let inv = Int8Array.from(rs)
    for (let step = 0; step < 20; step++) inv = invRev24(inv)
    if (hamming(inv, cue) !== 0) exactInv = false
  }

  assert(exactInv && qConserved, `Reversible control violated unitarity/charge`)
  assert(minDispFromCue > 0, `Reversible control did not evolve away from cue: minDisp=${minDispFromCue}`)
  assert(dissHits / trials >= 0.9, `Dissipative cleanup failed: ${dissHits}/${trials}`)
  assert(revHits === 0, `Closed reversible bijection unexpectedly cleaned up ${revHits}/${trials}`)

  recordGate(
    'HAM-6',
    'Honest Reversible-Bijection Negative Control',
    true,
    `Exhaustive 729/729 bijection (0 attracting basins) | Same ternary 21%-corrupted cues: Dissipative=${dissHits}/${trials} (${((dissHits / trials) * 100).toFixed(0)}%) vs Reversible U_rev=${revHits}/${trials} (0%, minHamming(rState,cue)=${minDispFromCue} avg=${(sumDispFromCue / trials).toFixed(1)}, U^{-20}U^{20}=I exact, Q conserved)`,
  )
}

const ELAPSED_MS = performance.now() - T_START_MS
const RSS_MB = process.memoryUsage().rss / (1024 * 1024)
assert(GATES.length === 6 && GATES.every(g => g.passed), 'Not all 6 gates passed')
console.log(
  `\nALL ${GATES.length}/6 GATES PASSED in ${ELAPSED_MS.toFixed(1)} ms (RSS ${RSS_MB.toFixed(1)} MB) — strict Tier A/B separation certified.`,
)

export {}
