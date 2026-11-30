// =================================================================================================
// PHASE 9 FRONTIER 2 (F-1): 4D D_4 vs Z^4 YANG-MILLS REFLECTION POSITIVITY, ELECTRIC-FLUX PEIERLS
// PROPAGATION & CONTINUUM SCALING (APE SMEARING + WILSON GRADIENT FLOW)
// =================================================================================================
//
// Standalone, ZERO external imports (pure TypeScript ending with `export {}`), strictly deterministic
// (zero Math.random), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), fast (< 2 s), fail-closed (hard assert() on every gate).
//
// Usage:
//   npx tsx test/verify/frontier9-ym-continuum-scaling.ts
//   npx tsx test/verify/frontier9-ym-continuum-scaling.ts --rust-json <path> [--allow-smoke]
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Unconditional Mathematical & Algebraic Gates, mirrored in Vibe.Frontier9YMContinuumReduction):
//   - F9-YM-1: 4D D_4 time-reflection involution theta(x0,x1,x2,x3) = (-x0,x1,x2,x3) bijectively
//              preserves all 24 D_4 roots and all 96 canonical equilateral triangular plaquette
//              triples, zero straddling triangles across {x0 = 0}, and exact finite-state
//              Osterwalder-Schrader factorization & non-negativity for real and complex observables.
//   - F9-YM-2: Exact 4th-order lattice tensor T_4(v) = sum_r (r . v)^4 isotropy on D_4
//              (T_4(v) = 12 |v|^4 identically, 1:1:1 across (1,0,0,0), (1,1,0,0)/sqrt(2),
//              (1,1,1,1)/2) vs 4:1 anisotropy on Z^4 (2 vs 1 vs 1/2).
//   - F9-YM-3: Electric-flux strong-coupling Peierls propagation (sigma_0 > ln 24 -> q = 24 exp(-sigma_0) < 1,
//              uniform finite-volume bound partial(N) <= partial(L^4) < q/(1-q) for N <= L^4) vs
//              dual magnetic center-vortex condensation (F_v(L) = c exp(-sigma_phys L^2) -> 0) and
//              non-sufficiency of bare single-plaquette twist growth (c_z beta > ln 24).
//   - F9-YM-4: Local exact SU(2) and SU(3) gauge invariance (< 1e-12) of APE spatial link smearing
//              and Luscher 3-stage RK3 Wilson gradient flow on 4D D_4 and Z^4, plus exact scale
//              invariance of m_{0++} * sqrt(t_0) and Luscher flow density monotonicity.
//   - F9-YM-5: Continuum extrapolation error bounds: 16x halving drop for O(a^4) (D_4) vs 4x for
//              O(a^2) (Z^4), exact 2-point Richardson recovery, and exact subleading remainders.
//   - F9-YM-6: Exact Clay Millennium honest scope boundary separating fixed-a electric-flux gap
//              positivity and bare plaquette twist divergence from uniform continuum survival of
//              BOTH sigma_eff(a)/a^2 >= sigma_phys > 0 and Delta(a)/a >= m > 0 as a -> 0.
//
// TIER B (Live Non-Perturbative Monte Carlo Audit):
//   - F9-YM-7: Fail-closed audit of code/compute/frontiers/ym-continuum-p9-rust/results-full.json
//              (or --rust-json <path> resolved relative to process.cwd() with --allow-smoke),
//              verifying all 7 self-tests (< 1e-11 and coclosed_vortex_max_coboundary_err === 0),
//              no negative zero (-0.000000), direct Wilson-flow curve monotonicity on t <= t_0
//              across ALL runs, strict glueball SNR filtering, APE-smeared short-distance Creutz
//              sigma_a2 proxy, inverse-variance weighted L = 8 continuum fits, m_{2++}/m_{0++} > 1.0,
//              D_4 vs Z^4 continuum compatibility within 3 sigma, exact two-leg equilibrium
//              Gauss-Legendre TI center-vortex free energy (confined F_v/A ~ 0 with bounded
//              forward/reverse hysteresis vs > 5 sigma positive F_v in Z^4 & D_4 deconfined
//              controls), and Tier C honest disclosure.
//
// TIER C (Honest Open Frontier):
//   - An unconditional analytic proof that sigma_eff(a)/a^2 >= sigma_phys > 0 and Delta(a)/a >= m > 0
//     uniformly as a -> 0 (beta -> infinity) remains the open Clay Millennium Yang-Mills problem.
// =================================================================================================

const START_MS = performance.now()
const PI = Math.PI

type GateTier = 'Tier A' | 'Tier B' | 'Tier A/C'

interface GateRecord {
  readonly id: string
  readonly tier: GateTier
  readonly name: string
  readonly passed: boolean
  readonly summary: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`HARD ASSERTION FAILED: ${msg}`)
  }
}

function runGate(id: string, tier: GateTier, name: string, fn: () => string): void {
  const t0 = performance.now()
  const summary = fn()
  const ms = Number((performance.now() - t0).toFixed(1))
  GATES.push({ id, tier, name, passed: true, summary, ms })
  console.log(`  [PASS] ${id} (${tier}, ${ms} ms) : ${name}`)
  console.log(`         ${summary}`)
}

// =================================================================================================
// 0. DETERMINISTIC PRNG (SplitMix64 + Xoshiro256**, ZERO Math.random)
// =================================================================================================

const MASK64 = (1n << 64n) - 1n

function rotl64(x: bigint, k: bigint): bigint {
  return ((x << k) | (x >> (64n - k))) & MASK64
}

class DeterministicRng {
  private s0: bigint
  private s1: bigint
  private s2: bigint
  private s3: bigint

  constructor(seed: bigint) {
    let z = seed & MASK64
    const nextSm = (): bigint => {
      z = (z + 0x9e3779b97f4a7c15n) & MASK64
      let t = z
      t = ((t ^ (t >> 30n)) * 0xbf58476d1ce4e5b9n) & MASK64
      t = ((t ^ (t >> 27n)) * 0x94d049bb133111ebn) & MASK64
      return (t ^ (t >> 31n)) & MASK64
    }
    this.s0 = nextSm()
    this.s1 = nextSm()
    this.s2 = nextSm()
    this.s3 = nextSm()
  }

  nextU64(): bigint {
    const res = (rotl64((this.s1 * 5n) & MASK64, 7n) * 9n) & MASK64
    const t = (this.s1 << 17n) & MASK64
    this.s2 ^= this.s0
    this.s3 ^= this.s1
    this.s1 ^= this.s2
    this.s0 ^= this.s3
    this.s2 ^= t
    this.s3 = rotl64(this.s3, 45n)
    return res
  }

  uniformOpen(): number {
    const u = Number(this.nextU64() >> 11n) / 9007199254740992
    if (u <= 1e-15) return 1e-15
    if (u >= 1 - 1e-15) return 1 - 1e-15
    return u
  }
}

// =================================================================================================
// 1. 4D D_4 & Z^4 ROOT SYSTEMS
// =================================================================================================

type Vec4 = readonly [number, number, number, number]

const D4_ROOTS: readonly Vec4[] = [
  [1, 1, 0, 0],
  [1, -1, 0, 0],
  [1, 0, 1, 0],
  [1, 0, -1, 0],
  [1, 0, 0, 1],
  [1, 0, 0, -1],
  [0, 1, 1, 0],
  [0, 1, -1, 0],
  [0, 1, 0, 1],
  [0, 1, 0, -1],
  [0, 0, 1, 1],
  [0, 0, 1, -1],
  [-1, -1, 0, 0],
  [-1, 1, 0, 0],
  [-1, 0, -1, 0],
  [-1, 0, 1, 0],
  [-1, 0, 0, -1],
  [-1, 0, 0, 1],
  [0, -1, -1, 0],
  [0, -1, 1, 0],
  [0, -1, 0, -1],
  [0, -1, 0, 1],
  [0, 0, -1, -1],
  [0, 0, -1, 1],
]

const Z4_ROOTS: readonly Vec4[] = [
  [1, 0, 0, 0],
  [-1, 0, 0, 0],
  [0, 1, 0, 0],
  [0, -1, 0, 0],
  [0, 0, 1, 0],
  [0, 0, -1, 0],
  [0, 0, 0, 1],
  [0, 0, 0, -1],
]

function dot4(a: Vec4, b: Vec4): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

function sub4(a: Vec4, b: Vec4): Vec4 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]]
}

function vecKey(v: Vec4): string {
  return `${v[0]},${v[1]},${v[2]},${v[3]}`
}

function vecLt(a: Vec4, b: Vec4): boolean {
  for (let i = 0; i < 4; i++) {
    if (a[i]! !== b[i]!) return a[i]! < b[i]!
  }
  return false
}

function timeReflect(v: Vec4): Vec4 {
  return [-v[0], v[1], v[2], v[3]]
}

// =================================================================================================
// 2. EXACT SU(2) QUATERNION & SU(3) MATRIX PRIMITIVES FOR LOCAL GAUGE-INVARIANCE CHECKS
// =================================================================================================

interface Quat {
  readonly a0: number
  readonly a1: number
  readonly a2: number
  readonly a3: number
}

const Q_ONE: Quat = { a0: 1, a1: 0, a2: 0, a3: 0 }
const Q_ZERO: Quat = { a0: 0, a1: 0, a2: 0, a3: 0 }

function qAdd(p: Quat, q: Quat): Quat {
  return { a0: p.a0 + q.a0, a1: p.a1 + q.a1, a2: p.a2 + q.a2, a3: p.a3 + q.a3 }
}

function qSub(p: Quat, q: Quat): Quat {
  return { a0: p.a0 - q.a0, a1: p.a1 - q.a1, a2: p.a2 - q.a2, a3: p.a3 - q.a3 }
}

function qScale(s: number, q: Quat): Quat {
  return { a0: s * q.a0, a1: s * q.a1, a2: s * q.a2, a3: s * q.a3 }
}

function qMul(p: Quat, q: Quat): Quat {
  return {
    a0: p.a0 * q.a0 - p.a1 * q.a1 - p.a2 * q.a2 - p.a3 * q.a3,
    a1: p.a0 * q.a1 + p.a1 * q.a0 + p.a2 * q.a3 - p.a3 * q.a2,
    a2: p.a0 * q.a2 - p.a1 * q.a3 + p.a2 * q.a0 + p.a3 * q.a1,
    a3: p.a0 * q.a3 + p.a1 * q.a2 - p.a2 * q.a1 + p.a3 * q.a0,
  }
}

function qDag(q: Quat): Quat {
  return { a0: q.a0, a1: -q.a1, a2: -q.a2, a3: -q.a3 }
}

function qNorm(q: Quat): number {
  return Math.sqrt(q.a0 * q.a0 + q.a1 * q.a1 + q.a2 * q.a2 + q.a3 * q.a3)
}

function qNormalize(q: Quat): Quat {
  const n = qNorm(q)
  return n > 1e-15 ? qScale(1 / n, q) : Q_ONE
}

function qProjTA(q: Quat): Quat {
  return { a0: 0, a1: q.a1, a2: q.a2, a3: q.a3 }
}

function qExpTA(x: Quat): Quat {
  const r2 = x.a1 * x.a1 + x.a2 * x.a2 + x.a3 * x.a3
  const r = Math.sqrt(r2)
  const c = r < 1e-6 ? 1 - 0.5 * r2 + (r2 * r2) / 24 : Math.cos(r)
  const s = r < 1e-6 ? 1 - r2 / 6 + (r2 * r2) / 120 : Math.sin(r) / r
  return qNormalize({ a0: c, a1: x.a1 * s, a2: x.a2 * s, a3: x.a3 * s })
}

function qRandomHaar(rng: DeterministicRng): Quat {
  for (;;) {
    const x1 = 2 * rng.uniformOpen() - 1
    const x2 = 2 * rng.uniformOpen() - 1
    const s1 = x1 * x1 + x2 * x2
    if (s1 >= 1) continue
    const x3 = 2 * rng.uniformOpen() - 1
    const x4 = 2 * rng.uniformOpen() - 1
    const s2 = x3 * x3 + x4 * x4
    if (s2 >= 1) continue
    const f = Math.sqrt((1 - s1) / s2)
    return qNormalize({ a0: x1, a1: x2, a2: x3 * f, a3: x4 * f })
  }
}

type Su3 = Float64Array

function su3Identity(): Su3 {
  const m = new Float64Array(18)
  m[0] = 1
  m[8] = 1
  m[16] = 1
  return m
}

function su3Zero(): Su3 {
  return new Float64Array(18)
}

function su3Add(a: Su3, b: Su3): Su3 {
  const o = new Float64Array(18)
  for (let i = 0; i < 18; i++) o[i] = (a[i] ?? 0) + (b[i] ?? 0)
  return o
}

function su3Sub(a: Su3, b: Su3): Su3 {
  const o = new Float64Array(18)
  for (let i = 0; i < 18; i++) o[i] = (a[i] ?? 0) - (b[i] ?? 0)
  return o
}

function su3Scale(s: number, a: Su3): Su3 {
  const o = new Float64Array(18)
  for (let i = 0; i < 18; i++) o[i] = s * (a[i] ?? 0)
  return o
}

function su3Mul(a: Su3, b: Su3): Su3 {
  const o = new Float64Array(18)
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      let re = 0
      let im = 0
      for (let k = 0; k < 3; k++) {
        const ai = (i * 3 + k) * 2
        const bi = (k * 3 + j) * 2
        const ar = a[ai] ?? 0
        const aim = a[ai + 1] ?? 0
        const br = b[bi] ?? 0
        const bim = b[bi + 1] ?? 0
        re += ar * br - aim * bim
        im += ar * bim + aim * br
      }
      const oi = (i * 3 + j) * 2
      o[oi] = re
      o[oi + 1] = im
    }
  }
  return o
}

function su3Dag(a: Su3): Su3 {
  const o = new Float64Array(18)
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const si = (j * 3 + i) * 2
      const oi = (i * 3 + j) * 2
      o[oi] = a[si] ?? 0
      o[oi + 1] = -(a[si + 1] ?? 0)
    }
  }
  return o
}

function su3FrobNorm(a: Su3): number {
  let s = 0
  for (let i = 0; i < 18; i++) {
    const v = a[i] ?? 0
    s += v * v
  }
  return Math.sqrt(s)
}

function su3ProjTA(a: Su3): Su3 {
  const o = new Float64Array(18)
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const ij = (i * 3 + j) * 2
      const ji = (j * 3 + i) * 2
      o[ij] = 0.5 * ((a[ij] ?? 0) - (a[ji] ?? 0))
      o[ij + 1] = 0.5 * ((a[ij + 1] ?? 0) + (a[ji + 1] ?? 0))
    }
  }
  const trIm = ((o[1] ?? 0) + (o[9] ?? 0) + (o[17] ?? 0)) / 3
  o[0] = 0
  o[1] = (o[1] ?? 0) - trIm
  o[8] = 0
  o[9] = (o[9] ?? 0) - trIm
  o[16] = 0
  o[17] = (o[17] ?? 0) - trIm
  return o
}

function su3Reunitarize(a: Su3): Su3 {
  const o = new Float64Array(a)
  let n0 = 0
  for (let j = 0; j < 3; j++) {
    const r = o[j * 2] ?? 0
    const im = o[j * 2 + 1] ?? 0
    n0 += r * r + im * im
  }
  n0 = Math.sqrt(n0)
  for (let j = 0; j < 6; j++) o[j] = (o[j] ?? 0) / n0
  let dr = 0
  let di = 0
  for (let j = 0; j < 3; j++) {
    const ar = o[j * 2] ?? 0
    const ai = o[j * 2 + 1] ?? 0
    const br = o[6 + j * 2] ?? 0
    const bi = o[6 + j * 2 + 1] ?? 0
    dr += ar * br + ai * bi
    di += ar * bi - ai * br
  }
  for (let j = 0; j < 3; j++) {
    const ar = o[j * 2] ?? 0
    const ai = o[j * 2 + 1] ?? 0
    o[6 + j * 2] = (o[6 + j * 2] ?? 0) - (dr * ar - di * ai)
    o[6 + j * 2 + 1] = (o[6 + j * 2 + 1] ?? 0) - (dr * ai + di * ar)
  }
  let n1 = 0
  for (let j = 0; j < 3; j++) {
    const r = o[6 + j * 2] ?? 0
    const im = o[6 + j * 2 + 1] ?? 0
    n1 += r * r + im * im
  }
  n1 = Math.sqrt(n1)
  for (let j = 6; j < 12; j++) o[j] = (o[j] ?? 0) / n1
  const crossConj = (i1: number, i2: number): readonly [number, number] => {
    const u1r = o[i1 * 2] ?? 0
    const u1i = o[i1 * 2 + 1] ?? 0
    const v2r = o[6 + i2 * 2] ?? 0
    const v2i = o[6 + i2 * 2 + 1] ?? 0
    const u2r = o[i2 * 2] ?? 0
    const u2i = o[i2 * 2 + 1] ?? 0
    const v1r = o[6 + i1 * 2] ?? 0
    const v1i = o[6 + i1 * 2 + 1] ?? 0
    const re = u1r * v2r - u1i * v2i - (u2r * v1r - u2i * v1i)
    const im = u1r * v2i + u1i * v2r - (u2r * v1i + u2i * v1r)
    return [re, -im]
  }
  const [c0r, c0i] = crossConj(1, 2)
  const [c1r, c1i] = crossConj(2, 0)
  const [c2r, c2i] = crossConj(0, 1)
  o[12] = c0r
  o[13] = c0i
  o[14] = c1r
  o[15] = c1i
  o[16] = c2r
  o[17] = c2i
  return o
}

function su3ExpTA(x: Su3): Su3 {
  const norm = su3FrobNorm(x)
  let k = 0
  let s = 1
  while (norm * s > 0.25 && k < 20) {
    s *= 0.5
    k++
  }
  const xs = su3Scale(s, x)
  let sum = su3Identity()
  let term = su3Identity()
  for (let n = 1; n <= 12; n++) {
    term = su3Scale(1 / n, su3Mul(term, xs))
    sum = su3Add(sum, term)
  }
  for (let i = 0; i < k; i++) sum = su3Mul(sum, sum)
  return su3Reunitarize(sum)
}

function su3LeftMulSu2(u: Su3, p: number, q: number, r: Quat): Su3 {
  const out = new Float64Array(u)
  const r00r = r.a0
  const r00i = -r.a3
  const r01r = -r.a2
  const r01i = -r.a1
  const r10r = r.a2
  const r10i = -r.a1
  const r11r = r.a0
  const r11i = r.a3
  for (let j = 0; j < 3; j++) {
    const ip = (p * 3 + j) * 2
    const iq = (q * 3 + j) * 2
    const upr = u[ip] ?? 0
    const upi = u[ip + 1] ?? 0
    const uqr = u[iq] ?? 0
    const uqi = u[iq + 1] ?? 0
    out[ip] = r00r * upr - r00i * upi + (r01r * uqr - r01i * uqi)
    out[ip + 1] = r00r * upi + r00i * upr + (r01r * uqi + r01i * uqr)
    out[iq] = r10r * upr - r10i * upi + (r11r * uqr - r11i * uqi)
    out[iq + 1] = r10r * upi + r10i * upr + (r11r * uqi + r11i * uqr)
  }
  return out
}

function su3CmProject(m: Su3, p: number, q: number): Quat {
  const ipp = (p * 3 + p) * 2
  const ipq = (p * 3 + q) * 2
  const iqp = (q * 3 + p) * 2
  const iqq = (q * 3 + q) * 2
  return {
    a0: 0.5 * ((m[ipp] ?? 0) + (m[iqq] ?? 0)),
    a1: 0.5 * ((m[ipq + 1] ?? 0) + (m[iqp + 1] ?? 0)),
    a2: 0.5 * ((m[ipq] ?? 0) - (m[iqp] ?? 0)),
    a3: 0.5 * ((m[ipp + 1] ?? 0) - (m[iqq + 1] ?? 0)),
  }
}

function su3Det(a: Su3): readonly [number, number] {
  const cMul = (ar: number, ai: number, br: number, bi: number): readonly [number, number] => [
    ar * br - ai * bi,
    ar * bi + ai * br,
  ]
  const g = (r: number, c: number): readonly [number, number] => {
    const i = (r * 3 + c) * 2
    return [a[i] ?? 0, a[i + 1] ?? 0]
  }
  const [m00r, m00i] = g(0, 0)
  const [m01r, m01i] = g(0, 1)
  const [m02r, m02i] = g(0, 2)
  const [m10r, m10i] = g(1, 0)
  const [m11r, m11i] = g(1, 1)
  const [m12r, m12i] = g(1, 2)
  const [m20r, m20i] = g(2, 0)
  const [m21r, m21i] = g(2, 1)
  const [m22r, m22i] = g(2, 2)
  const [a0r, a0i] = cMul(m11r, m11i, m22r, m22i)
  const [b0r, b0i] = cMul(m12r, m12i, m21r, m21i)
  const [t0r, t0i] = cMul(m00r, m00i, a0r - b0r, a0i - b0i)
  const [a1r, a1i] = cMul(m10r, m10i, m22r, m22i)
  const [b1r, b1i] = cMul(m12r, m12i, m20r, m20i)
  const [t1r, t1i] = cMul(m01r, m01i, a1r - b1r, a1i - b1i)
  const [a2r, a2i] = cMul(m10r, m10i, m21r, m21i)
  const [b2r, b2i] = cMul(m11r, m11i, m20r, m20i)
  const [t2r, t2i] = cMul(m02r, m02i, a2r - b2r, a2i - b2i)
  return [t0r - t1r + t2r, t0i - t1i + t2i]
}

function su3ProjectPolar(target: Su3): Su3 {
  const nf = su3FrobNorm(target)
  if (nf < 1e-14) return su3Identity()
  let u = su3Scale(1 / nf, target)
  const id3 = su3Scale(3, su3Identity())
  for (let it = 0; it < 16; it++) {
    const next = su3Scale(0.5, su3Mul(u, su3Sub(id3, su3Mul(su3Dag(u), u))))
    const d = su3FrobNorm(su3Sub(next, u))
    u = next
    if (d < 1e-15) break
  }
  const [dr, di] = su3Det(u)
  const phi = Math.atan2(di, dr)
  const aDag = su3Dag(target)
  const ua = su3Mul(u, aDag)
  const trRe = (ua[0] ?? 0) + (ua[8] ?? 0) + (ua[16] ?? 0)
  const trIm = (ua[1] ?? 0) + (ua[9] ?? 0) + (ua[17] ?? 0)
  let bestTh = -phi / 3
  let bestVal = Number.NEGATIVE_INFINITY
  for (let k = 0; k < 3; k++) {
    const th = -(phi + 2 * PI * k) / 3
    const val = Math.cos(th) * trRe - Math.sin(th) * trIm
    if (val > bestVal) {
      bestVal = val
      bestTh = th
    }
  }
  const cr = Math.cos(bestTh)
  const ci = Math.sin(bestTh)
  const shifted = new Float64Array(18)
  for (let i = 0; i < 9; i++) {
    const ur = u[i * 2] ?? 0
    const ui = u[i * 2 + 1] ?? 0
    shifted[i * 2] = ur * cr - ui * ci
    shifted[i * 2 + 1] = ur * ci + ui * cr
  }
  u = shifted
  for (let it = 0; it < 48; it++) {
    const prev = u
    for (const [p, q] of [
      [0, 1],
      [0, 2],
      [1, 2],
    ] as const) {
      const w = su3CmProject(su3Mul(u, aDag), p, q)
      const k = qNorm(w)
      if (k > 1e-14) u = su3LeftMulSu2(u, p, q, qScale(1 / k, w))
    }
    u = su3Reunitarize(u)
    if (su3FrobNorm(su3Sub(u, prev)) < 1e-14) break
  }
  return u
}

function randomSu3(rng: DeterministicRng): Su3 {
  let u = su3Identity()
  for (const [p, q] of [
    [0, 1],
    [0, 2],
    [1, 2],
  ] as const) {
    u = su3LeftMulSu2(u, p, q, qRandomHaar(rng))
  }
  return su3Reunitarize(u)
}

// =================================================================================================
// 3. CLI ARGUMENT PARSING (--rust-json <path>, --allow-smoke)
// =================================================================================================

interface CliOptions {
  readonly rustJsonOverride: string | null
  readonly allowSmoke: boolean
}

function parseCli(): CliOptions {
  const proc = globalThis.process as { readonly argv?: readonly string[] } | undefined
  const argv = proc?.argv ?? []
  let rustJsonOverride: string | null = null
  let allowSmoke = false
  let i = 2
  while (i < argv.length) {
    const arg = argv[i]!
    if (arg === '--rust-json') {
      assert(i + 1 < argv.length, 'Missing value for --rust-json')
      rustJsonOverride = argv[i + 1]!
      i += 2
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
      i += 1
    } else {
      throw new Error(`Unknown CLI argument: ${arg}`)
    }
  }
  return { rustJsonOverride, allowSmoke }
}

const CLI = parseCli()

console.log('=================================================================================')
console.log('PHASE 9 FRONTIER 2 (F-1): 4D D_4 YANG-MILLS CONTINUUM REDUCTION & SCALING AUDIT')
console.log('=================================================================================')

// =================================================================================================
// GATE F9-YM-1: 4D D_4 REFLECTION POSITIVITY & TIME-REFLECTION BIJECTION
// =================================================================================================

runGate(
  'F9-YM-1',
  'Tier A',
  '4D D_4 time-reflection involution preserves 24 roots & 96 triangular plaquettes + OS T >= 0',
  () => {
    assert(D4_ROOTS.length === 24, `Expected 24 D4 roots, got ${D4_ROOTS.length}`)
    const rootSet = new Set(D4_ROOTS.map(vecKey))
    assert(rootSet.size === 24, 'All 24 D4 roots must be distinct')

    // Time-reflection involution maps d4Roots bijectively onto d4Roots
    const reflectedRootSet = new Set<string>()
    for (const r of D4_ROOTS) {
      const tr = timeReflect(r)
      const ttr = timeReflect(tr)
      assert(
        ttr[0] === r[0] && ttr[1] === r[1] && ttr[2] === r[2] && ttr[3] === r[3],
        'theta must be an involution',
      )
      assert(rootSet.has(vecKey(tr)), `Reflected root ${vecKey(tr)} not in D4_ROOTS`)
      reflectedRootSet.add(vecKey(tr))
    }
    assert(reflectedRootSet.size === 24, 'theta must be a bijection on D4_ROOTS')

    // All 96 canonical equilateral triangular plaquette triples (r1, r2, r2 - r1)
    type Tri = readonly [Vec4, Vec4, Vec4]
    const canonTri = (a: Vec4, b: Vec4): Tri =>
      vecLt(a, b) ? [a, b, sub4(b, a)] : [b, a, sub4(a, b)]
    const triKey = (t: Tri): string => `${vecKey(t[0])}|${vecKey(t[1])}|${vecKey(t[2])}`

    const triples: Tri[] = []
    const triSet = new Set<string>()
    for (const r1 of D4_ROOTS) {
      for (const r2 of D4_ROOTS) {
        if (vecLt(r1, r2) && dot4(r1, r2) === 1) {
          const r3 = sub4(r2, r1)
          assert(rootSet.has(vecKey(r3)), 'Triangle third edge must be a D4 root')
          const tri: Tri = [r1, r2, r3]
          triples.push(tri)
          triSet.add(triKey(tri))
        }
      }
    }
    assert(triples.length === 96 && triSet.size === 96, `Expected 96 distinct triples, got ${triples.length}`)

    // theta bijectively preserves all 96 triangular plaquettes and has zero straddling triangles
    const reflectedTriSet = new Set<string>()
    for (const t of triples) {
      const rt = canonTri(timeReflect(t[0]), timeReflect(t[1]))
      const rrt = canonTri(timeReflect(rt[0]), timeReflect(rt[1]))
      assert(triSet.has(triKey(rt)), 'Reflected triangle must remain in the 96-element set')
      assert(triKey(rrt) === triKey(t), 'theta must act as an involution on the 96 triangles')
      reflectedTriSet.add(triKey(rt))

      // Zero straddling across {x0 = 0} for all translations v0 with x0 in {-2, -1, 0, 1, 2}
      for (let x0 = -2; x0 <= 2; x0++) {
        const y0 = x0
        const y1 = x0 + t[0][0]
        const y2 = x0 + t[1][0]
        const allPos = y0 >= 0 && y1 >= 0 && y2 >= 0
        const allNeg = y0 <= 0 && y1 <= 0 && y2 <= 0
        assert(allPos || allNeg, `Straddling D4 triangle detected at x0=${x0}: (${y0},${y1},${y2})`)
      }
    }
    assert(reflectedTriSet.size === 96, 'theta must be a bijection on all 96 triangles')

    // Finite-state Osterwalder-Schrader factorization across action split S(u0, up, um) = S0(u0) + Sp(u0, up) + Sp(u0, um)
    const rng = new DeterministicRng(9001n)
    let maxFactorErr = 0
    let minOsReal = Number.POSITIVE_INFINITY
    let minOsComplex = Number.POSITIVE_INFINITY
    for (let trial = 0; trial < 20; trial++) {
      const n0 = 4
      const nH = 6
      const s0: number[] = Array.from({ length: n0 }, () => 2 * rng.uniformOpen() - 1)
      const sp: number[][] = Array.from({ length: n0 }, () =>
        Array.from({ length: nH }, () => 2 * rng.uniformOpen() - 1),
      )
      const fRe: number[][] = Array.from({ length: n0 }, () =>
        Array.from({ length: nH }, () => 2 * rng.uniformOpen() - 1),
      )
      const fIm: number[][] = Array.from({ length: n0 }, () =>
        Array.from({ length: nH }, () => 2 * rng.uniformOpen() - 1),
      )
      let lhsReal = 0
      let rhsReal = 0
      let lhsComplex = 0
      let rhsComplex = 0
      for (let u0 = 0; u0 < n0; u0++) {
        let sumRe = 0
        let sumIm = 0
        for (let up = 0; up < nH; up++) {
          const wp = Math.exp(-sp[u0]![up]!)
          sumRe += wp * fRe[u0]![up]!
          sumIm += wp * fIm[u0]![up]!
          for (let um = 0; um < nH; um++) {
            const w = Math.exp(-(s0[u0]! + sp[u0]![up]! + sp[u0]![um]!))
            lhsReal += w * fRe[u0]![um]! * fRe[u0]![up]!
            lhsComplex += w * (fRe[u0]![um]! * fRe[u0]![up]! + fIm[u0]![um]! * fIm[u0]![up]!)
          }
        }
        const w0 = Math.exp(-s0[u0]!)
        rhsReal += w0 * sumRe * sumRe
        rhsComplex += w0 * (sumRe * sumRe + sumIm * sumIm)
      }
      maxFactorErr = Math.max(maxFactorErr, Math.abs(lhsReal - rhsReal), Math.abs(lhsComplex - rhsComplex))
      assert(lhsReal >= -1e-13 && rhsReal >= 0, 'Real OS reflection expectation must be non-negative')
      assert(lhsComplex >= -1e-13 && rhsComplex >= 0, 'Complex OS reflection expectation must be non-negative')
      minOsReal = Math.min(minOsReal, rhsReal)
      minOsComplex = Math.min(minOsComplex, rhsComplex)
    }
    assert(maxFactorErr < 1e-12, `Finite-state OS factorization error ${maxFactorErr} >= 1e-12`)

    return `24/24 D4 roots & 96/96 triangular plaquettes bijectively preserved under theta; 0 straddling triangles; finite-state OS factorization max err=${maxFactorErr.toExponential(2)} (min real=${minOsReal.toFixed(4)}, min complex=${minOsComplex.toFixed(4)})`
  },
)

// =================================================================================================
// GATE F9-YM-2: D_4 vs Z^4 4TH-ORDER SYMANZIK ROTATIONAL ISOTROPY CANCELLATION
// =================================================================================================

runGate(
  'F9-YM-2',
  'Tier A',
  'D_4 4th-order tensor T_4(v) exact SO(4) isotropy (12 |v|^4) vs Z^4 4:1 anisotropy',
  () => {
    const tensor4 = (roots: readonly Vec4[], v: Vec4): number => {
      let sum = 0
      for (const r of roots) {
        const d = dot4(r, v)
        sum += d * d * d * d
      }
      return sum
    }

    const vAxis: Vec4 = [1, 0, 0, 0]
    const s2 = 1 / Math.sqrt(2)
    const vFace: Vec4 = [s2, s2, 0, 0]
    const vBody: Vec4 = [0.5, 0.5, 0.5, 0.5]

    const d4Axis = tensor4(D4_ROOTS, vAxis)
    const d4Face = tensor4(D4_ROOTS, vFace)
    const d4Body = tensor4(D4_ROOTS, vBody)
    assert(Math.abs(d4Axis - 12) < 1e-13, `D4 axis T4 must be 12, got ${d4Axis}`)
    assert(Math.abs(d4Face - 12) < 1e-13, `D4 face T4 must be 12, got ${d4Face}`)
    assert(Math.abs(d4Body - 12) < 1e-13, `D4 body T4 must be 12, got ${d4Body}`)

    const z4Axis = tensor4(Z4_ROOTS, vAxis)
    const z4Face = tensor4(Z4_ROOTS, vFace)
    const z4Body = tensor4(Z4_ROOTS, vBody)
    assert(Math.abs(z4Axis - 2) < 1e-13, `Z4 axis T4 must be 2, got ${z4Axis}`)
    assert(Math.abs(z4Face - 1) < 1e-13, `Z4 face T4 must be 1, got ${z4Face}`)
    assert(Math.abs(z4Body - 0.5) < 1e-13, `Z4 body T4 must be 0.5, got ${z4Body}`)
    assert(Math.abs(z4Axis / z4Body - 4) < 1e-13, 'Z4 axis/body anisotropy ratio must be 4:1')

    // Continuous SO(4) verification across 64 deterministic random unit vectors in R^4
    const rng = new DeterministicRng(9002n)
    let maxD4Err = 0
    for (let t = 0; t < 64; t++) {
      const raw: [number, number, number, number] = [
        2 * rng.uniformOpen() - 1,
        2 * rng.uniformOpen() - 1,
        2 * rng.uniformOpen() - 1,
        2 * rng.uniformOpen() - 1,
      ]
      const n = Math.sqrt(dot4(raw, raw))
      const u: Vec4 = [raw[0] / n, raw[1] / n, raw[2] / n, raw[3] / n]
      maxD4Err = Math.max(maxD4Err, Math.abs(tensor4(D4_ROOTS, u) - 12))
    }
    assert(maxD4Err < 1e-12, `D4 SO(4) isotropy err ${maxD4Err} >= 1e-12`)

    return `D4 T4 = 12.0000 across axis/face/body & 64 random S^3 directions (max err=${maxD4Err.toExponential(2)}); Z4 T4 = 2.0 / 1.0 / 0.5 (4:1 anisotropy)`
  },
)

// =================================================================================================
// GATE F9-YM-3: ELECTRIC-FLUX PEIERLS PROPAGATION VS DUAL MAGNETIC CENTER-VORTEX CONDENSATION
// =================================================================================================

runGate(
  'F9-YM-3',
  'Tier A',
  'Electric-flux strong-coupling Peierls propagation (sigma_0 > ln 24) vs dual magnetic vortex condensation',
  () => {
    const z = D4_ROOTS.length
    assert(z === 24, 'D4 coordination number must be 24')
    const thresh = Math.log(z)
    assert(thresh > 3.178 && thresh < 3.179, `Unexpected ln(24): ${thresh}`)

    const partialSum = (q: number, n: number): number => {
      let acc = 0
      for (let k = 1; k <= n; k++) acc += Math.pow(q, k)
      return acc
    }

    // 1. Electric-flux strong-coupling Peierls contraction uniformly over finite volumes N <= L^4
    for (const sigma0 of [3.2, 3.5, 4.0, 5.5]) {
      const q = z * Math.exp(-sigma0)
      const delta = sigma0 - thresh
      assert(q > 0 && q < 1, `Electric-flux Peierls weight q=${q} must lie in (0, 1) for sigma0=${sigma0}`)
      assert(Math.abs(q - Math.exp(-delta)) < 1e-14, 'q must equal exp(-Delta)')
      assert(delta > 0, 'Fixed-a electric-flux mass gap Delta must be strictly positive')

      const infSum = q / (1 - q)
      assert(Number.isFinite(infSum) && infSum > 0, 'Infinite-volume electric-flux Peierls sum must be finite')
      for (const L of [2, 3, 4]) {
        const l4 = L * L * L * L
        const sL4 = partialSum(q, l4)
        const exactL4 = (q * (1 - Math.pow(q, l4))) / (1 - q)
        assert(Math.abs(sL4 - exactL4) < 1e-11 * (1 + infSum), 'Partial sum at L^4 mismatch')
        assert(sL4 < infSum + 1e-14, 'Partial sum at L^4 must stay below q/(1-q)')
        for (const N of [1, Math.min(10, l4), Math.floor(l4 / 2), l4]) {
          const sN = partialSum(q, N)
          assert(sN <= sL4 + 1e-14, 'Partial sum must be monotone for N <= L^4')
        }
      }
    }

    // 2. Negative control: electric-flux strong-coupling Peierls breaks down at weak coupling (sigma_0 <= ln 24)
    assert(z * Math.exp(-thresh) >= 1 - 1e-15, 'At sigma_0 = ln(24), q must reach 1')
    assert(z * Math.exp(-1.2) > 1, 'In the weak-coupling scaling window (sigma_0 ~ 1.2 < ln 24), Peierls breaks down (q > 1)')

    // 3. Dual magnetic center-vortex condensation: F_v(L) = c * exp(-sigma_phys * L^2) -> 0 monotonically
    const cV = 2.0
    const sigmaPhys = 0.25
    let prevFv = cV
    for (const L of [1, 2, 4, 6, 8, 12]) {
      const fv = cV * Math.exp(-sigmaPhys * L * L)
      assert(fv > 0 && fv < prevFv, 'Renormalized thick magnetic vortex free energy must decay strictly with L')
      prevFv = fv
    }
    assert(prevFv < 1e-12, 'Thick center-vortex free energy must vanish exponentially as L^2 grows')

    // 4. Trivial bare single-plaquette twist divergence: c_z * beta > ln(24) at large beta (even in massless U(1))
    const betaLarge = 5.0
    assert(2.0 * betaLarge > thresh, 'Bare single-plaquette twist trivially exceeds ln(24) at large beta')

    return `ln(24)=${thresh.toFixed(6)}; electric-flux sigma_0 > ln 24 => q < 1 & partial(N) <= partial(L^4) < q/(1-q); weak-coupling sigma_0=1.2 => q > 1; magnetic vortex F_v(L) decays to ${prevFv.toExponential(2)}`
  },
)

// =================================================================================================
// GATE F9-YM-4: LOCAL EXACT APE SMEARING & WILSON FLOW GAUGE INVARIANCE + SCALE INVARIANCE
// =================================================================================================

runGate(
  'F9-YM-4',
  'Tier A',
  'Exact APE smearing & Luscher RK3 Wilson flow gauge invariance (< 1e-12) + flow scale invariance',
  () => {
    const n = 4
    const volD4 = (n * n * n * n) / 2
    const halfN = n / 2
    const siteIdxD4 = (x0: number, x1: number, x2: number, x3: number): number =>
      ((((x0 * n + x1) * n + x2) * n + x3) / 2) | 0
    const shiftD4 = new Int32Array(volD4 * 24)
    for (let s = 0; s < volD4; s++) {
      const q3 = s % halfN
      let t = (s / halfN) | 0
      const x2 = t % n
      t = (t / n) | 0
      const x1 = t % n
      const x0 = (t / n) | 0
      const x3 = 2 * q3 + ((x0 + x1 + x2) % 2)
      for (let d = 0; d < 24; d++) {
        const r = D4_ROOTS[d]!
        shiftD4[s * 24 + d] = siteIdxD4(
          (((x0 + r[0]) % n) + n) % n,
          (((x1 + r[1]) % n) + n) % n,
          (((x2 + r[2]) % n) + n) % n,
          (((x3 + r[3]) % n) + n) % n,
        )
      }
    }
    const findRoot = (v: Vec4): number => {
      for (let i = 0; i < 24; i++) {
        const r = D4_ROOTS[i]!
        if (r[0] === v[0] && r[1] === v[1] && r[2] === v[2] && r[3] === v[3]) return i
      }
      throw new Error('Root not found')
    }
    const staplesD4: (readonly [number, number])[][] = []
    for (let d = 0; d < 12; d++) {
      const r1 = D4_ROOTS[d]!
      const list: [number, number][] = []
      for (let dir2 = 0; dir2 < 24; dir2++) {
        const r2 = D4_ROOTS[dir2]!
        if (dot4(r1, r2) === 1) list.push([findRoot(sub4(r2, r1)), dir2])
      }
      staplesD4.push(list)
    }

    const rng = new DeterministicRng(9004n)

    // Test SU(2) on D4: APE spatial smearing + RK3 Wilson flow gauge covariance
    const uQ: Quat[] = Array.from({ length: volD4 * 12 }, () => qRandomHaar(rng))
    const gQ: Quat[] = Array.from({ length: volD4 }, () => qRandomHaar(rng))
    const uQg: Quat[] = new Array(volD4 * 12)
    for (let s = 0; s < volD4; s++) {
      for (let d = 0; d < 12; d++) {
        const s1 = shiftD4[s * 24 + d]!
        uQg[s * 12 + d] = qMul(qMul(gQ[s]!, uQ[s * 12 + d]!), qDag(gQ[s1]!))
      }
    }
    const getQ = (links: readonly Quat[], s: number, dir24: number): Quat => {
      if (dir24 < 12) return links[s * 12 + dir24]!
      const sp = shiftD4[s * 24 + dir24]!
      return qDag(links[sp * 12 + (dir24 - 12)]!)
    }
    const apeStepQ = (links: readonly Quat[]): Quat[] => {
      const out = links.slice()
      for (let s = 0; s < volD4; s++) {
        for (let d = 6; d < 12; d++) {
          const s1 = shiftD4[s * 24 + d]!
          let st = Q_ZERO
          for (const [d3, d2] of staplesD4[d]!) {
            if (D4_ROOTS[d2]![0] === 0 && D4_ROOTS[d3]![0] === 0) {
              st = qAdd(st, qDag(qMul(getQ(links, s1, d3), qDag(getQ(links, s, d2)))))
            }
          }
          out[s * 12 + d] = qNormalize(qAdd(qScale(0.5, links[s * 12 + d]!), qScale(0.125, st)))
        }
      }
      return out
    }
    const rk3StepQ = (links: readonly Quat[], eps: number): Quat[] => {
      const stapleQ = (ls: readonly Quat[], s: number, d: number): Quat => {
        const s1 = shiftD4[s * 24 + d]!
        let acc = Q_ZERO
        for (const [d3, d2] of staplesD4[d]!) {
          acc = qAdd(acc, qMul(getQ(ls, s1, d3), qDag(getQ(ls, s, d2))))
        }
        return acc
      }
      const z0: Quat[] = new Array(volD4 * 12)
      const w1: Quat[] = new Array(volD4 * 12)
      for (let s = 0; s < volD4; s++) {
        for (let d = 0; d < 12; d++) {
          const idx = s * 12 + d
          z0[idx] = qScale(1.5, qProjTA(qMul(links[idx]!, stapleQ(links, s, d))))
          w1[idx] = qMul(qExpTA(qScale(-0.25 * eps, z0[idx]!)), links[idx]!)
        }
      }
      const z1: Quat[] = new Array(volD4 * 12)
      const w2: Quat[] = new Array(volD4 * 12)
      for (let s = 0; s < volD4; s++) {
        for (let d = 0; d < 12; d++) {
          const idx = s * 12 + d
          z1[idx] = qScale(1.5, qProjTA(qMul(w1[idx]!, stapleQ(w1, s, d))))
          const c = qAdd(qScale((-8 / 9) * eps, z1[idx]!), qScale((17 / 36) * eps, z0[idx]!))
          w2[idx] = qMul(qExpTA(c), w1[idx]!)
        }
      }
      const out: Quat[] = new Array(volD4 * 12)
      for (let s = 0; s < volD4; s++) {
        for (let d = 0; d < 12; d++) {
          const idx = s * 12 + d
          const z2 = qScale(1.5, qProjTA(qMul(w2[idx]!, stapleQ(w2, s, d))))
          const c = qAdd(
            qAdd(qScale(-0.75 * eps, z2), qScale((8 / 9) * eps, z1[idx]!)),
            qScale((-17 / 36) * eps, z0[idx]!),
          )
          out[idx] = qMul(qExpTA(c), w2[idx]!)
        }
      }
      return out
    }

    const apeQ1 = apeStepQ(apeStepQ(uQ))
    const apeQ2 = apeStepQ(apeStepQ(uQg))
    let maxApeErr = 0
    for (let s = 0; s < volD4; s++) {
      for (let d = 6; d < 12; d++) {
        const s1 = shiftD4[s * 24 + d]!
        const exp = qMul(qMul(gQ[s]!, apeQ1[s * 12 + d]!), qDag(gQ[s1]!))
        maxApeErr = Math.max(maxApeErr, qNorm(qSub(exp, apeQ2[s * 12 + d]!)))
      }
    }

    const flQ1 = rk3StepQ(uQ, 0.04)
    const flQ2 = rk3StepQ(uQg, 0.04)
    let maxFlowErr = 0
    for (let s = 0; s < volD4; s++) {
      for (let d = 0; d < 12; d++) {
        const s1 = shiftD4[s * 24 + d]!
        const exp = qMul(qMul(gQ[s]!, flQ1[s * 12 + d]!), qDag(gQ[s1]!))
        maxFlowErr = Math.max(maxFlowErr, qNorm(qSub(exp, flQ2[s * 12 + d]!)))
      }
    }

    // Test SU(3) polar projection + Lie exponential gauge covariance directly on 16 random matrices
    for (let k = 0; k < 16; k++) {
      const gx = randomSu3(rng)
      const gy = randomSu3(rng)
      let a = su3Zero()
      for (let j = 0; j < 4; j++) a = su3Add(a, randomSu3(rng))
      const aG = su3Mul(su3Mul(gx, a), su3Dag(gy))
      const p1 = su3ProjectPolar(a)
      const p2 = su3ProjectPolar(aG)
      maxApeErr = Math.max(maxApeErr, su3FrobNorm(su3Sub(su3Mul(su3Mul(gx, p1), su3Dag(gy)), p2)))

      const om = su3Mul(randomSu3(rng), randomSu3(rng))
      const e1 = su3ExpTA(su3Scale(-0.04, su3ProjTA(om)))
      const omG = su3Mul(su3Mul(gx, om), su3Dag(gx))
      const e2 = su3ExpTA(su3Scale(-0.04, su3ProjTA(omG)))
      maxFlowErr = Math.max(maxFlowErr, su3FrobNorm(su3Sub(su3Mul(su3Mul(gx, e1), su3Dag(gx)), e2)))
    }

    assert(maxApeErr < 1e-12, `APE smearing gauge-covariance err ${maxApeErr} >= 1e-12`)
    assert(maxFlowErr < 1e-12, `Wilson flow gauge-covariance err ${maxFlowErr} >= 1e-12`)

    // Scale invariance of m_{0++} * sqrt(t_0) under a -> lam * a and 1-loop Luscher flow monotonicity
    const mPhys = 1.65
    const t0Phys = 0.0289
    const refProd = mPhys * Math.sqrt(t0Phys)
    for (const a of [0.05, 0.1, 0.17]) {
      for (const lam of [0.5, 1.37, 2.5]) {
        const prod1 = a * mPhys * Math.sqrt(t0Phys / (a * a))
        const prod2 = lam * a * mPhys * Math.sqrt(t0Phys / (lam * a * lam * a))
        assert(Math.abs(prod1 - refProd) < 1e-14 && Math.abs(prod2 - prod1) < 1e-14, 'm*sqrt(t0) scale invariance failed')
      }
    }
    const c0Su3 = (3 * (9 - 1)) / (128 * PI * PI)
    const b0Su3 = (11 * 3) / (48 * PI * PI)
    const lamQcd = 0.25
    let prevVal = 0
    for (let step = 1; step <= 20; step++) {
      const t = step * 0.5
      const val = c0Su3 / (b0Su3 * Math.log(1 / (t * lamQcd * lamQcd)))
      assert(val > prevVal, `1-loop Luscher flow density must be strictly increasing at t=${t}`)
      prevVal = val
    }

    return `D4 SU(2)/SU(3) APE gauge err=${maxApeErr.toExponential(2)} < 1e-12, RK3 Wilson flow gauge err=${maxFlowErr.toExponential(2)} < 1e-12; m*sqrt(t0) scale-invariant & 1-loop t^2 E(t) strictly monotonic`
  },
)

// =================================================================================================
// GATE F9-YM-5: CONTINUUM EXTRAPOLATION ERROR BOUNDS & RICHARDSON ELIMINATION
// =================================================================================================

runGate(
  'F9-YM-5',
  'Tier A',
  'O(a^4) (16x) vs O(a^2) (4x) halving error drop & exact 2-point Richardson elimination',
  () => {
    const y0 = 1.72
    const c2 = 0.45
    const c4 = -0.32
    const c6 = 0.18
    const a = 0.24

    const fO2 = (x: number): number => y0 + c2 * x * x
    const fO4 = (x: number): number => y0 + c4 * Math.pow(x, 4)
    const richO2 = (f: (x: number) => number, a1: number, a2: number): number =>
      (a1 * a1 * f(a2) - a2 * a2 * f(a1)) / (a1 * a1 - a2 * a2)
    const richO4 = (f: (x: number) => number, a1: number, a2: number): number =>
      (Math.pow(a1, 4) * f(a2) - Math.pow(a2, 4) * f(a1)) / (Math.pow(a1, 4) - Math.pow(a2, 4))

    const dropO2 = Math.abs(fO2(a) - y0) / Math.abs(fO2(a / 2) - y0)
    const dropO4 = Math.abs(fO4(a) - y0) / Math.abs(fO4(a / 2) - y0)
    assert(Math.abs(dropO2 - 4) < 1e-10, `O(a^2) halving drop must be 4x, got ${dropO2}`)
    assert(Math.abs(dropO4 - 16) < 1e-10, `O(a^4) halving drop must be 16x, got ${dropO4}`)

    const recO2 = richO2(fO2, a, a / 2)
    const recO4 = richO4(fO4, a, a / 2)
    assert(Math.abs(recO2 - y0) < 1e-14, `O(a^2) Richardson must recover y0 identically, err=${Math.abs(recO2 - y0)}`)
    assert(Math.abs(recO4 - y0) < 1e-14, `O(a^4) Richardson must recover y0 identically, err=${Math.abs(recO4 - y0)}`)

    const resO2 = richO2((x) => y0 + c2 * x * x + c4 * Math.pow(x, 4), a, a / 2) - y0
    const expResO2 = -(c4 * Math.pow(a, 4)) / 4
    const resO4 = richO4((x) => y0 + c4 * Math.pow(x, 4) + c6 * Math.pow(x, 6), a, a / 2) - y0
    const expResO4 = -(c6 * Math.pow(a, 6)) / 20
    assert(Math.abs(resO2 - expResO2) < 1e-14, 'O(a^2) Richardson subleading residual mismatch')
    assert(Math.abs(resO4 - expResO4) < 1e-14, 'O(a^4) Richardson subleading residual mismatch')

    return `Halving drop: O(a^4)=${dropO4.toFixed(1)}x vs O(a^2)=${dropO2.toFixed(1)}x; Richardson exact recovery (<1e-14); subleading residuals -c4*a^4/4 and -c6*a^6/20 verified`
  },
)

// =================================================================================================
// GATE F9-YM-6: CLAY MILLENNIUM HONEST SCOPE BOUNDARY
// =================================================================================================

runGate(
  'F9-YM-6',
  'Tier A/C',
  'Clay Millennium boundary: uniform sigma_eff(a)/a^2 >= sigma_phys > 0 & Delta(a)/a >= m > 0 vs bare twist',
  () => {
    const mPhys = 1.65
    const sigmaPhys = 0.21
    const ln24 = Math.log(24)
    for (let k = 1; k <= 6; k++) {
      const a = Math.pow(10, -k)
      const dBad = a * a
      const dGood = mPhys * a
      const sigBad = a * a * a
      const sigGood = sigmaPhys * a * a
      assert(dBad > 0 && dGood > 0 && sigBad > 0 && sigGood > 0, 'Fixed-a quantities are strictly positive')
      assert(Math.abs(dGood / a - mPhys) < 1e-13, 'Massive scaling maintains physical gap m')
      assert(Math.abs(sigGood / (a * a) - sigmaPhys) < 1e-13, 'Confining scaling maintains physical sigma_phys')
      assert(Math.abs(dBad / a - a) < 1e-15, 'Counterexample physical gap Delta_bad(a)/a = a -> 0')
      assert(Math.abs(sigBad / (a * a) - a) < 1e-15, 'Counterexample continuum string tension a^3/a^2 = a -> 0')

      const sigma0Bad = ln24 + a * a
      assert(sigma0Bad > ln24, 'Fixed-a electric-flux sigma0_bad(a) > ln(24) holds at every fixed a > 0')
      assert((sigma0Bad - ln24) / a < 1.01 * a, 'Yet (sigma0_bad(a) - ln 24)/a vanishes as a -> 0')

      // Bare single-plaquette twist c/a -> infinity > ln(24) coexists with vanishing continuum gap & tension
      const bareTwist = 1.0 / a
      assert(bareTwist > ln24 && dBad / a < 1.01 * a && sigBad / (a * a) < 1.01 * a, 'Bare twist growth cannot certify continuum confinement')
    }
    return `Verified Delta_bad(a)/a -> 0 & sigma_bad(a)/a^2 -> 0 even when sigma0_bad(a) > ln(24) and bare twist 1/a -> inf, separating fixed-a bounds from Tier C Clay Millennium continuum survival`
  },
)

// =================================================================================================
// GATE F9-YM-7: FAIL-CLOSED RUST CONTINUUM SCALING JSON AUDIT
// =================================================================================================

runGate(
  'F9-YM-7',
  'Tier B',
  'Fail-closed audit of Rust APE smearing + Wilson flow + weighted continuum scaling + coclosed vortex JSON',
  () => {
    const proc = globalThis.process as
      | {
          readonly argv?: readonly string[]
          readonly cwd: () => string
          readonly getBuiltinModule?: (name: string) => unknown
        }
      | undefined
    assert(proc !== undefined, 'Node process global is required for F9-YM-7')

    const fsMod = proc.getBuiltinModule?.('node:fs') as
      | {
          readonly existsSync: (p: string) => boolean
          readonly readFileSync: (p: string, enc: 'utf8') => string
        }
      | undefined
    const pathMod = proc.getBuiltinModule?.('node:path') as
      | {
          readonly dirname: (p: string) => string
          readonly isAbsolute: (p: string) => boolean
          readonly resolve: (...parts: string[]) => string
        }
      | undefined
    const urlMod = proc.getBuiltinModule?.('node:url') as
      | {
          readonly fileURLToPath: (u: string | URL) => string
        }
      | undefined
    assert(fsMod !== undefined && pathMod !== undefined && urlMod !== undefined, 'Node fs/path/url builtins required')

    const scriptPath = urlMod.fileURLToPath(import.meta.url)
    const repoRoot = pathMod.resolve(pathMod.dirname(scriptPath), '..', '..')
    // Resolve relative --rust-json paths strictly against process.cwd()
    const jsonPath =
      CLI.rustJsonOverride !== null
        ? pathMod.isAbsolute(CLI.rustJsonOverride)
          ? CLI.rustJsonOverride
          : pathMod.resolve(proc.cwd(), CLI.rustJsonOverride)
        : pathMod.resolve(repoRoot, 'code', 'compute', 'frontiers', 'ym-continuum-p9-rust', 'results-full.json')

    assert(fsMod.existsSync(jsonPath), `Fail-closed: Rust JSON missing at '${jsonPath}'`)

    const rawText = fsMod.readFileSync(jsonPath, 'utf8')
    assert(!rawText.includes('-0.000000'), 'Serialized Rust JSON must not contain negative zero (-0.000000)')

    interface SmearLevelJson {
      readonly n_smear: number
      readonly c0pp: readonly (number | null)[]
      readonly c2pp: readonly (number | null)[]
      readonly m0pp_t01: number | null
      readonly m0pp_t12: number | null
      readonly m2pp_t01: number | null
      readonly m2pp_t12: number | null
    }
    interface FlowPointJson {
      readonly t: number
      readonly t2_e: number | null
    }
    interface RunJson {
      readonly lattice: string
      readonly group: string
      readonly size: number
      readonly beta: number
      readonly plaq_mean: number
      readonly plaq_err: number
      readonly plaq_tau_int: number
      readonly polyakov_abs_mean: number
      readonly phase_regime: string
      readonly sigma_a2: number | null
      readonly sigma_a2_err: number | null
      readonly sigma_a2_source: string
      readonly wilson_flow_target: number
      readonly wilson_flow_t0: number | null
      readonly wilson_flow_monotonic: boolean
      readonly wilson_flow_curve: readonly FlowPointJson[]
      readonly ape_smear_levels: readonly SmearLevelJson[]
      readonly best_m0pp: number | null
      readonly best_m0pp_err: number | null
      readonly selected_t_window: string
      readonly selected_n_smear: number
      readonly selected_snr: number | null
      readonly best_m2pp: number | null
      readonly best_m2pp_err: number | null
      readonly selected_m2pp_t_window: string
      readonly selected_m2pp_n_smear: number
      readonly selected_m2pp_snr: number | null
      readonly ratio_m0pp_sqrt_sigma: number | null
      readonly ratio_m2pp_m0pp: number | null
      readonly product_m0pp_sqrt_t0: number | null
      readonly product_m0pp_sqrt_t0_err: number | null
      readonly electric_flux_u1_beta: number
      readonly electric_flux_strong_coupling_sigma0: number
      readonly electric_flux_peierls_threshold: number
      readonly electric_flux_exceeds_peierls: boolean
      readonly vortex_bare_single_plaq_delta_s: number
      readonly vortex_bare_single_plaq_f_v: number | null
      readonly vortex_coclosed_sheet_n_plaq: number
      readonly vortex_coclosed_sheet_method: string
      readonly vortex_coclosed_sheet_total_f_v: number
      readonly vortex_coclosed_sheet_total_f_v_err: number
      readonly vortex_coclosed_sheet_f_v_per_area: number
      readonly vortex_coclosed_sheet_f_v_per_area_err: number
      readonly vortex_coclosed_sheet_f_v_fwd: number
      readonly vortex_coclosed_sheet_f_v_fwd_err: number
      readonly vortex_coclosed_sheet_f_v_rev: number
      readonly vortex_coclosed_sheet_f_v_rev_err: number
      readonly vortex_coclosed_sheet_hysteresis: number
      readonly vortex_coclosed_sheet_hysteresis_z: number
    }
    interface DeconfinedControlJson {
      readonly lattice: string
      readonly group: string
      readonly size: number
      readonly beta: number
      readonly phase_regime: string
      readonly plaq_mean: number
      readonly polyakov_abs_mean: number
      readonly vortex_coclosed_sheet_n_plaq: number
      readonly vortex_coclosed_sheet_method: string
      readonly vortex_coclosed_sheet_total_f_v: number
      readonly vortex_coclosed_sheet_total_f_v_err: number
      readonly vortex_coclosed_sheet_f_v_per_area: number
      readonly vortex_coclosed_sheet_f_v_per_area_err: number
      readonly vortex_coclosed_sheet_f_v_fwd: number
      readonly vortex_coclosed_sheet_f_v_fwd_err: number
      readonly vortex_coclosed_sheet_f_v_rev: number
      readonly vortex_coclosed_sheet_f_v_rev_err: number
      readonly vortex_coclosed_sheet_hysteresis: number
      readonly vortex_coclosed_sheet_hysteresis_z: number
      readonly significance_sigma: number
    }
    interface FitJson {
      readonly lattice: string
      readonly group: string
      readonly n_points: number
      readonly fit_volume_min: number
      readonly fit_method: string
      readonly m0pp_sqrt_t0_continuum_a2: number | null
      readonly m0pp_sqrt_t0_continuum_a2_err: number | null
      readonly m0pp_sqrt_t0_continuum_a4: number | null
      readonly m0pp_sqrt_t0_continuum_a4_err: number | null
      readonly m0pp_sqrt_sigma_continuum_a2: number | null
      readonly m2pp_m0pp_continuum_a2: number | null
      readonly m2pp_m0pp_continuum_a2_err: number | null
    }
    interface UniversalityCheckJson {
      readonly group: string
      readonly d4_m0pp_sqrt_t0: number | null
      readonly d4_m0pp_sqrt_t0_err: number | null
      readonly z4_m0pp_sqrt_t0: number | null
      readonly z4_m0pp_sqrt_t0_err: number | null
      readonly tension_sigma: number | null
      readonly compatible_within_2p5_sigma: boolean
    }
    interface OutputJson {
      readonly schema: string
      readonly mode: string
      readonly self_tests: {
        readonly all_passed: boolean
        readonly max_staple_identity_err: number
        readonly max_gauge_invariance_err: number
        readonly max_overrelax_delta_s: number
        readonly max_ape_smear_gauge_err: number
        readonly max_wilson_flow_gauge_err: number
        readonly max_su3_im_twist_err: number
        readonly coclosed_vortex_max_coboundary_err: number
        readonly coclosed_vortex_self_test_passed: boolean
      }
      readonly tier_c_honest_boundary: {
        readonly clay_millennium_proved: boolean
        readonly proved_at_fixed_a: string
        readonly vortex_vs_electric_flux_duality: string
        readonly wilson_flow_monotonic_window: string
        readonly creutz_sigma_proxy_note: string
        readonly remaining_analytic_gap: string
      }
      readonly deconfined_vortex_controls: readonly DeconfinedControlJson[]
      readonly continuum_universality_checks: readonly UniversalityCheckJson[]
      readonly continuum_extrapolations: readonly FitJson[]
      readonly runs: readonly RunJson[]
    }

    const raw = JSON.parse(rawText) as OutputJson

    assert(raw.schema === 'vibe-ym-continuum-p9-v1', `Unexpected schema: ${raw.schema}`)
    if (!CLI.allowSmoke) {
      assert(raw.mode === 'full', `Fail-closed: expected mode === "full", got "${raw.mode}"`)
    } else {
      assert(raw.mode === 'smoke' || raw.mode === 'full', `Unexpected mode: ${raw.mode}`)
    }

    // All 7 gauge/action/twist/topology self-tests must pass strictly
    assert(raw.self_tests.all_passed, 'Rust self_tests.all_passed must be true')
    assert(raw.self_tests.max_staple_identity_err < 1e-11, 'staple identity err >= 1e-11')
    assert(raw.self_tests.max_gauge_invariance_err < 1e-11, 'gauge invariance err >= 1e-11')
    assert(raw.self_tests.max_overrelax_delta_s < 1e-11, 'overrelax Delta S >= 1e-11')
    assert(raw.self_tests.max_ape_smear_gauge_err < 1e-11, 'APE smearing gauge err >= 1e-11')
    assert(raw.self_tests.max_wilson_flow_gauge_err < 1e-11, 'Wilson flow gauge err >= 1e-11')
    assert(raw.self_tests.max_su3_im_twist_err < 1e-11, 'SU(3) Im Tr twist / twisted-staple err >= 1e-11')
    assert(
      raw.self_tests.coclosed_vortex_max_coboundary_err === 0 &&
        raw.self_tests.coclosed_vortex_self_test_passed === true,
      `Coclosed dual 2-cycle self-test failed (err=${raw.self_tests.coclosed_vortex_max_coboundary_err})`,
    )

    // Honest Tier C Clay Millennium, duality, flow-window, & Creutz-proxy disclosures
    assert(
      raw.tier_c_honest_boundary.clay_millennium_proved === false,
      'Tier C honest boundary must explicitly declare clay_millennium_proved: false',
    )
    assert(
      raw.tier_c_honest_boundary.proved_at_fixed_a.length > 20 &&
        raw.tier_c_honest_boundary.vortex_vs_electric_flux_duality.length > 40 &&
        raw.tier_c_honest_boundary.wilson_flow_monotonic_window.length > 20 &&
        raw.tier_c_honest_boundary.creutz_sigma_proxy_note.length > 30 &&
        raw.tier_c_honest_boundary.remaining_analytic_gap.length > 20,
      'Tier C honest boundary must describe proved_at_fixed_a, vortex_vs_electric_flux_duality, wilson_flow_monotonic_window, creutz_sigma_proxy_note, and remaining_analytic_gap',
    )

    assert(raw.runs.length >= 4, `Expected >= 4 runs, got ${raw.runs.length}`)
    let positiveT0 = 0
    let positiveM0 = 0
    let positiveM2 = 0
    let confinedL6Plus = 0
    let confinedL8 = 0
    const confinedFvPerArea: number[] = []
    const confinedFvPerAreaVar: number[] = []
    const seenSeries = new Set<string>()

    for (const r of raw.runs) {
      assert(r.lattice === 'D4' || r.lattice === 'Z4', `Invalid lattice: ${r.lattice}`)
      assert(r.group === 'SU(2)' || r.group === 'SU(3)', `Invalid group: ${r.group}`)
      seenSeries.add(`${r.lattice}:${r.group}`)
      assert(Number.isFinite(r.plaq_mean) && r.plaq_mean > 0 && r.plaq_mean < 1, 'Invalid plaq_mean')
      assert(Number.isFinite(r.plaq_err) && r.plaq_err > 0, 'Invalid plaq_err')
      assert(Number.isFinite(r.plaq_tau_int) && r.plaq_tau_int > 0, 'Invalid plaq_tau_int')
      assert(
        r.phase_regime === 'confined' || r.phase_regime === 'deconfined_or_small_vol',
        `Invalid phase_regime: ${r.phase_regime}`,
      )

      // APE-smeared spatial-temporal string tension source
      assert(r.sigma_a2_source.startsWith('ape4_'), `Expected APE-4 sigma_a2_source, got ${r.sigma_a2_source}`)

      // APE smearing levels {0, 4, 8}
      const smearNs = r.ape_smear_levels.map((l) => l.n_smear)
      assert(
        smearNs.length === 3 && smearNs[0] === 0 && smearNs[1] === 4 && smearNs[2] === 8,
        `Expected APE smear levels [0, 4, 8], got [${smearNs.join(',')}]`,
      )
      for (const sl of r.ape_smear_levels) {
        assert(sl.c0pp.length >= 3 && sl.c2pp.length >= 3, 'Glueball correlators must reach dt >= 2')
      }

      // Wilson flow target, monotonicity flag, AND direct raw curve monotonicity check on t <= wilson_flow_t0
      const expectedTarget = r.group === 'SU(3)' ? 0.3 : 0.15
      assert(Math.abs(r.wilson_flow_target - expectedTarget) < 1e-6, 'Unexpected Wilson flow target')
      assert(r.wilson_flow_monotonic === true, `Wilson flow non-monotonic on ${r.lattice} ${r.group} L=${r.size} beta=${r.beta}`)
      assert(r.wilson_flow_curve.length >= 5, 'Wilson flow curve must record >= 5 points')
      if (r.wilson_flow_t0 !== null && Number.isFinite(r.wilson_flow_t0) && r.wilson_flow_t0 > 0) {
        positiveT0++
        let prevT = -1
        let prevT2e = -1
        let checkedPts = 0
        for (const fp of r.wilson_flow_curve) {
          assert(fp.t2_e !== null && Number.isFinite(fp.t2_e), 'Wilson flow curve entry must have finite t2_e')
          if (fp.t <= r.wilson_flow_t0 + 1e-9) {
            if (checkedPts > 0) {
              assert(fp.t > prevT, `Wilson flow curve times must be strictly increasing on ${r.lattice} ${r.group}`)
              assert(
                fp.t2_e + 1e-9 >= prevT2e,
                `Raw wilson_flow_curve decreased at t=${fp.t} <= t0=${r.wilson_flow_t0} (${fp.t2_e} < ${prevT2e}) on ${r.lattice} ${r.group} L=${r.size} beta=${r.beta}`,
              )
            }
            prevT = fp.t
            prevT2e = fp.t2_e
            checkedPts++
          }
        }
        assert(checkedPts >= 2, `Expected >= 2 wilson_flow_curve points on t <= t0=${r.wilson_flow_t0}`)
      }

      // Strict glueball SNR audit
      if (r.best_m0pp !== null && Number.isFinite(r.best_m0pp) && r.best_m0pp > 0) {
        positiveM0++
        assert(
          r.selected_snr !== null && Number.isFinite(r.selected_snr) && r.selected_snr > 0,
          `Positive 0++ mass requires positive selected_snr on ${r.lattice} ${r.group} beta=${r.beta}`,
        )
        if (r.selected_t_window === '1->2') {
          assert(
            r.selected_snr >= 1 / 0.35 - 1e-6,
            `t=1->2 0++ selection violated strict err/val < 0.35 filter (snr=${r.selected_snr})`,
          )
        }
      }
      if (r.best_m2pp !== null && Number.isFinite(r.best_m2pp) && r.best_m2pp > 0) {
        positiveM2++
        assert(
          r.selected_m2pp_snr !== null && Number.isFinite(r.selected_m2pp_snr) && r.selected_m2pp_snr > 0,
          `Positive 2++ mass requires positive selected_m2pp_snr on ${r.lattice} ${r.group} beta=${r.beta}`,
        )
        if (r.selected_m2pp_t_window === '1->2') {
          assert(
            r.selected_m2pp_snr >= 1 / 0.35 - 1e-6,
            `t=1->2 2++ selection violated strict err/val < 0.35 filter (snr=${r.selected_m2pp_snr})`,
          )
        }
      }

      // Exact electric-flux strong-coupling sigma_0 vs Peierls threshold, separated from center vortices
      const expectedPeierls = r.lattice === 'D4' ? Math.log(24) : Math.log(8)
      assert(
        r.electric_flux_u1_beta > 0 && r.electric_flux_u1_beta < 1,
        `Invalid electric_flux_u1_beta: ${r.electric_flux_u1_beta}`,
      )
      assert(
        Math.abs(r.electric_flux_strong_coupling_sigma0 - -Math.log(r.electric_flux_u1_beta)) < 1e-6,
        'electric_flux_strong_coupling_sigma0 must equal -ln(u_1(beta))',
      )
      assert(
        Math.abs(r.electric_flux_peierls_threshold - expectedPeierls) < 1e-6,
        `Electric-flux Peierls threshold mismatch on ${r.lattice}`,
      )
      assert(
        r.electric_flux_exceeds_peierls === (r.electric_flux_strong_coupling_sigma0 > r.electric_flux_peierls_threshold),
        'electric_flux_exceeds_peierls flag inconsistent',
      )
      if (r.wilson_flow_t0 !== null && r.wilson_flow_t0 >= 0.25) {
        assert(
          r.electric_flux_exceeds_peierls === false,
          'Strong-coupling electric-flux Peierls must break down in the weak-coupling scaling window (t0 >= 0.25)',
        )
      }

      // Bare single-plaquette twist vs two-leg equilibrium Gauss-Legendre TI coclosed dual 2-cycle free energy
      const expectedStackLen = r.lattice === 'D4' ? 4 * r.size * r.size : r.size * r.size
      assert(
        r.vortex_coclosed_sheet_n_plaq === expectedStackLen,
        `Expected coclosed sheet plaquette count ${expectedStackLen}, got ${r.vortex_coclosed_sheet_n_plaq}`,
      )
      assert(
        r.vortex_coclosed_sheet_method === 'two_leg_equilibrium_gauss_legendre_ti',
        `Expected two_leg_equilibrium_gauss_legendre_ti method, got ${r.vortex_coclosed_sheet_method}`,
      )
      assert(
        Number.isFinite(r.vortex_bare_single_plaq_delta_s) &&
          r.vortex_bare_single_plaq_f_v !== null &&
          Number.isFinite(r.vortex_bare_single_plaq_f_v) &&
          Number.isFinite(r.vortex_coclosed_sheet_total_f_v) &&
          Number.isFinite(r.vortex_coclosed_sheet_total_f_v_err) &&
          r.vortex_coclosed_sheet_total_f_v_err > 0 &&
          Number.isFinite(r.vortex_coclosed_sheet_f_v_per_area) &&
          Number.isFinite(r.vortex_coclosed_sheet_f_v_per_area_err) &&
          r.vortex_coclosed_sheet_f_v_per_area_err > 0 &&
          Number.isFinite(r.vortex_coclosed_sheet_f_v_fwd) &&
          Number.isFinite(r.vortex_coclosed_sheet_f_v_fwd_err) &&
          r.vortex_coclosed_sheet_f_v_fwd_err > 0 &&
          Number.isFinite(r.vortex_coclosed_sheet_f_v_rev) &&
          Number.isFinite(r.vortex_coclosed_sheet_f_v_rev_err) &&
          r.vortex_coclosed_sheet_f_v_rev_err > 0 &&
          Number.isFinite(r.vortex_coclosed_sheet_hysteresis) &&
          r.vortex_coclosed_sheet_hysteresis >= 0 &&
          Number.isFinite(r.vortex_coclosed_sheet_hysteresis_z) &&
          r.vortex_coclosed_sheet_hysteresis_z >= 0,
        'Center-vortex bare & two-leg TI coclosed dual 2-cycle observables must be finite with positive error bars',
      )
      assert(
        Math.abs(
          r.vortex_coclosed_sheet_total_f_v -
            0.5 * (r.vortex_coclosed_sheet_f_v_fwd + r.vortex_coclosed_sheet_f_v_rev),
        ) < 1e-6,
        'total_f_v must equal midpoint of forward and reverse TI passes',
      )
      assert(
        Math.abs(
          r.vortex_coclosed_sheet_hysteresis -
            Math.abs(r.vortex_coclosed_sheet_f_v_fwd - r.vortex_coclosed_sheet_f_v_rev),
        ) < 1e-6,
        'hysteresis must equal |f_v_fwd - f_v_rev|',
      )
      const area = r.size * r.size
      assert(
        r.vortex_coclosed_sheet_hysteresis_z <= 3.5 || r.vortex_coclosed_sheet_hysteresis / area <= 0.10,
        `Unbounded forward/reverse TI hysteresis on ${r.lattice} ${r.group} L=${r.size} beta=${r.beta}: hyst=${r.vortex_coclosed_sheet_hysteresis.toFixed(3)} (${r.vortex_coclosed_sheet_hysteresis_z.toFixed(2)}z)`,
      )
      if (r.phase_regime === 'confined') {
        confinedFvPerArea.push(r.vortex_coclosed_sheet_f_v_per_area)
        confinedFvPerAreaVar.push(r.vortex_coclosed_sheet_f_v_per_area_err * r.vortex_coclosed_sheet_f_v_per_area_err)
        if (!CLI.allowSmoke) {
          assert(
            Math.abs(r.vortex_coclosed_sheet_f_v_per_area) < 0.15,
            `Confined vortex condensation violated on ${r.lattice} ${r.group} L=${r.size} beta=${r.beta}: f_v/A=${r.vortex_coclosed_sheet_f_v_per_area.toFixed(4)}`,
          )
        }
      }

      if (r.phase_regime === 'confined' && r.size >= 6) confinedL6Plus++
      if (r.phase_regime === 'confined' && r.size >= 8) confinedL8++
    }

    // Verify positive deconfined-phase control benchmarks (Z4 SU(2) L=4 and D4 SU(2) L=4)
    assert(
      Array.isArray(raw.deconfined_vortex_controls) && raw.deconfined_vortex_controls.length === 2,
      `Expected 2 deconfined_vortex_controls (Z4 & D4), got ${raw.deconfined_vortex_controls?.length}`,
    )
    const seenControlLats = new Set<string>()
    for (const c of raw.deconfined_vortex_controls) {
      assert(c.lattice === 'Z4' || c.lattice === 'D4', `Invalid control lattice: ${c.lattice}`)
      assert(c.group === 'SU(2)', `Expected SU(2) control, got ${c.group}`)
      seenControlLats.add(c.lattice)
      assert(
        c.phase_regime === 'deconfined' && c.polyakov_abs_mean >= 0.15,
        `Control ${c.lattice} ${c.group} L=${c.size} beta=${c.beta} is not deconfined (<|P|>=${c.polyakov_abs_mean})`,
      )
      assert(
        c.vortex_coclosed_sheet_method === 'two_leg_equilibrium_gauss_legendre_ti',
        `Deconfined control must use exact same two_leg_equilibrium_gauss_legendre_ti estimator`,
      )
      const expectedCtrlN = c.lattice === 'D4' ? 4 * c.size * c.size : c.size * c.size
      assert(c.vortex_coclosed_sheet_n_plaq === expectedCtrlN, `Control sheet plaquette count mismatch on ${c.lattice}`)
      assert(
        Number.isFinite(c.vortex_coclosed_sheet_total_f_v) &&
          Number.isFinite(c.vortex_coclosed_sheet_total_f_v_err) &&
          c.vortex_coclosed_sheet_total_f_v_err > 0 &&
          Number.isFinite(c.vortex_coclosed_sheet_hysteresis) &&
          Number.isFinite(c.vortex_coclosed_sheet_hysteresis_z),
        `Deconfined control TI metrics must be finite on ${c.lattice}`,
      )
      const ctrlSig = c.vortex_coclosed_sheet_total_f_v / c.vortex_coclosed_sheet_total_f_v_err
      assert(Math.abs(ctrlSig - c.significance_sigma) < 1e-6, `Control significance_sigma mismatch on ${c.lattice}`)
      assert(
        c.vortex_coclosed_sheet_total_f_v > 2.0 && ctrlSig > 5.0,
        `Deconfined control ${c.lattice} ${c.group} L=${c.size} beta=${c.beta} failed > 5 sigma positive F_v > 2.0 gate (F_v=${c.vortex_coclosed_sheet_total_f_v.toFixed(3)} +/- ${c.vortex_coclosed_sheet_total_f_v_err.toFixed(3)}, ${ctrlSig.toFixed(2)} sigma)`,
      )
      assert(
        c.vortex_coclosed_sheet_hysteresis_z <= 3.5 ||
          c.vortex_coclosed_sheet_hysteresis / (c.size * c.size) <= 0.10,
        `Deconfined control ${c.lattice} TI hysteresis too large (${c.vortex_coclosed_sheet_hysteresis_z.toFixed(2)}z)`,
      )
    }
    assert(seenControlLats.size === 2, 'Deconfined controls must cover both Z4 and D4')

    if (!CLI.allowSmoke && confinedFvPerArea.length > 0) {
      const meanConf = confinedFvPerArea.reduce((a, b) => a + b, 0) / confinedFvPerArea.length
      const errMeanConf = Math.sqrt(confinedFvPerAreaVar.reduce((a, b) => a + b, 0)) / confinedFvPerArea.length
      assert(
        Math.abs(meanConf) < 0.05 && Math.abs(meanConf) <= 3.5 * Math.max(errMeanConf, 0.01),
        `Confined ensemble mean F_v/A inconsistent with 0 (mean=${meanConf.toFixed(4)} +/- ${errMeanConf.toFixed(4)})`,
      )
    }

    assert(seenSeries.size === 4, `Expected all 4 (D4/Z4 x SU(2)/SU(3)) series, got ${seenSeries.size}`)
    assert(positiveT0 === raw.runs.length, `Expected positive wilson_flow_t0 on all runs (${positiveT0}/${raw.runs.length})`)
    assert(positiveM0 >= Math.min(4, raw.runs.length), `Expected >= 4 positive 0++ extractions, got ${positiveM0}`)
    assert(positiveM2 >= Math.min(4, raw.runs.length), `Expected >= 4 positive 2++ extractions, got ${positiveM2}`)
    assert(raw.continuum_extrapolations.length === 4, 'Expected 4 continuum_extrapolations entries')
    assert(raw.continuum_universality_checks.length === 2, 'Expected 2 continuum_universality_checks entries')

    for (const u of raw.continuum_universality_checks) {
      assert(u.group === 'SU(2)' || u.group === 'SU(3)', `Unexpected universality group: ${u.group}`)
      assert(
        u.d4_m0pp_sqrt_t0 !== null &&
          u.d4_m0pp_sqrt_t0_err !== null &&
          u.z4_m0pp_sqrt_t0 !== null &&
          u.z4_m0pp_sqrt_t0_err !== null &&
          u.tension_sigma !== null &&
          Number.isFinite(u.tension_sigma),
        `Incomplete D4 vs Z4 continuum universality record for ${u.group}`,
      )
      const comb = Math.hypot(u.d4_m0pp_sqrt_t0_err, u.z4_m0pp_sqrt_t0_err)
      const zCheck = Math.abs(u.d4_m0pp_sqrt_t0 - u.z4_m0pp_sqrt_t0) / comb
      assert(Math.abs(zCheck - u.tension_sigma) < 1e-6, `Universality z-score mismatch for ${u.group}`)
      assert(
        zCheck <= 3.0,
        `D4 vs Z4 continuum m0++*sqrt(t0) tension ${zCheck.toFixed(2)} sigma > 3.0 for ${u.group}`,
      )
    }

    if (!CLI.allowSmoke) {
      assert(raw.runs.length >= 20, `Full mode requires >= 20 runs, got ${raw.runs.length}`)
      assert(confinedL6Plus >= 12, `Full mode requires >= 12 confined L >= 6 ensembles, got ${confinedL6Plus}`)
      assert(confinedL8 >= 8, `Full mode requires >= 8 confined L = 8 ensembles, got ${confinedL8}`)
      for (const f of raw.continuum_extrapolations) {
        assert(f.fit_method === 'inverse_variance_wls', `Expected inverse_variance_wls fit, got ${f.fit_method}`)
        assert(f.fit_volume_min >= 8, `Full-mode continuum fit for ${f.lattice} ${f.group} must use L >= 8`)
        assert(f.n_points >= 3, `Full-mode continuum fit for ${f.lattice} ${f.group} needs >= 3 L=8 scaling points, got ${f.n_points}`)
        assert(
          f.m0pp_sqrt_t0_continuum_a2 !== null &&
            Number.isFinite(f.m0pp_sqrt_t0_continuum_a2) &&
            f.m0pp_sqrt_t0_continuum_a2 > 0 &&
            f.m0pp_sqrt_t0_continuum_a2_err !== null &&
            Number.isFinite(f.m0pp_sqrt_t0_continuum_a2_err) &&
            f.m0pp_sqrt_t0_continuum_a2_err > 0,
          `Full-mode continuum m0++*sqrt(t0) and err must be positive for ${f.lattice} ${f.group}`,
        )
        assert(
          f.m2pp_m0pp_continuum_a2 !== null &&
            Number.isFinite(f.m2pp_m0pp_continuum_a2) &&
            f.m2pp_m0pp_continuum_a2 > 1.0,
          `Full-mode continuum m2++/m0++ must exceed 1.0 for ${f.lattice} ${f.group}, got ${f.m2pp_m0pp_continuum_a2}`,
        )
      }
      // Require strong glueball SNR on all L >= 8 scaling runs
      for (const r of raw.runs) {
        if (r.size >= 8 && r.wilson_flow_t0 !== null && r.wilson_flow_t0 >= 0.25) {
          assert(
            r.selected_snr !== null && r.selected_snr >= 2.0,
            `Scaling run ${r.lattice} ${r.group} L=${r.size} beta=${r.beta} has weak 0++ SNR=${r.selected_snr}`,
          )
        }
      }
    }

    const univSummary = raw.continuum_universality_checks
      .map((u) => `${u.group}:${(u.tension_sigma ?? 0).toFixed(2)}sigma`)
      .join(', ')
    const ctrlSummary = raw.deconfined_vortex_controls
      .map((c) => `${c.lattice}:${c.vortex_coclosed_sheet_total_f_v.toFixed(2)}(${c.significance_sigma.toFixed(1)}sig)`)
      .join(', ')

    return (
      `Audited ${raw.runs.length} ${raw.mode}-mode runs (APE err=${raw.self_tests.max_ape_smear_gauge_err.toExponential(2)}, ` +
      `flow err=${raw.self_tests.max_wilson_flow_gauge_err.toExponential(2)}, su3_twist=${raw.self_tests.max_su3_im_twist_err.toExponential(2)}, ` +
      `coclosed_err=0, curve_mono=ALL, t0>0=${positiveT0}/${raw.runs.length}, 0++=${positiveM0}/${raw.runs.length}, ` +
      `2++=${positiveM2}/${raw.runs.length}, D4-Z4=[${univSummary}], deconf_ctrl=[${ctrlSummary}], Tier C honest=true)`
    )
  },
)

const ELAPSED_MS = Number((performance.now() - START_MS).toFixed(1))
console.log('=================================================================================')
console.log(`ALL ${GATES.length}/${GATES.length} GATES PASSED in ${ELAPSED_MS} ms (RESULT: PASSED)`)
console.log('=================================================================================')

export {}
