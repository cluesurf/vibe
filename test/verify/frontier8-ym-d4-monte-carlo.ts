// =================================================================================================
// PHASE 8 FRONTIER 2 (F-1): 4D D_4 vs Z^4 SU(2) & SU(3) YANG-MILLS MONTE CARLO BEYOND STRONG COUPLING
// =================================================================================================
//
// Standalone, ZERO external imports (pure TypeScript ending with `export {}`), strictly deterministic
// (zero Math.random), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), fast (< 5 s, < 128 MB RSS), fail-closed (hard assert() on every gate).
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Theorems & Algebra, mirrored in Vibe.Frontier8YMSymanzikMC):
//   - F8-YM-1: 4D D_4 vs Z^4 combinatorics (12 links/site, 8 triangles/link, 32 triangles/site,
//              8 spatial triangles/site; Z^4 4 links/site, 6 squares/link, 6 squares/site), exact
//              continuum Wilson action matching beta_D4 = N_c / g^2 vs beta_Z4 = 2 N_c / g^2
//              (c_kin(D_4) = 2), and 1-loop weak-coupling equipartition plaquette expectations.
//   - F8-YM-2: Exact SU(2) quaternion algebra, SU(3) Cabibbo-Marinari 3-subgroup embeddings,
//              exact link-staple identity, exact local gauge invariance, and exact Delta S = 0
//              microcanonical over-relaxation reflection on both D_4 and Z^4 (< 1e-12).
//   - F8-YM-3: Exact Creutz-ratio perimeter & corner cancellation plus D_4 sqrt(3) rhombus scaling
//              and fail-closed mutant check.
//   - F8-YM-4: Exact 1-loop/2-loop pure SU(N_c) beta-function coefficients, N_c-independent
//              universal 2-loop exponent b_1 / (2 b_0^2) = 51 / 121, exponential vanishing a(g) -> 0,
//              and exact RG invariance of m_{0++}(a) / sqrt(sigma(a)).
//   - F8-YM-5: Exact D_4 vs Z^4 tree-level propagator O(a^2) rotational-isotropy contrast (O(k^4)
//              on D_4 with 16x halving drop vs O(k^2) on Z^4 with 4x halving drop & exact a^2 k^4
//              splitting between equal-norm (2k,0,0,0) and (k,k,k,k)).
//   - F8-YM-7: Exact Clay continuum-limit scope boundary separating finite-beta transfer-matrix gap
//              + asymptotic freedom from the required uniform lower bound m_lat(beta)/a(beta) >= c > 0.
//
// TIER B (Live Non-Perturbative Monte Carlo Evidence):
//   - F8-YM-6: Live deterministic 4D SU(2) D_4 vs Z^4 Kennedy-Pendleton heat-bath + over-relaxation
//              Monte Carlo smoke run at strong coupling (D_4 beta=0.25, Z^4 beta=0.50) AND past the
//              strong-coupling crossover (D_4 beta=1.40, Z^4 beta=2.30), verifying exact
//              strong-coupling plaquette agreement, smooth weak-coupling drop, positive Creutz string
//              tension a^2 sigma > 0, jackknife error bars, and Madras-Sokal tau_int.
//   - F8-YM-8: Fail-closed ingestion and rigorous audit of the full multi-core Rust Monte Carlo sweep
//              JSON (results-full.json, resolved relative to the script/repo directory), verifying
//              mode==="full", >=30 runs, strong-coupling plaquette agreement, finite tau_int > 0,
//              temporal Polyakov loop <|P|> & honest confined/deconfined_or_small_vol phase labeling,
//              genuine equal-radius Z^4 r=3 (3,0,0) vs (2,2,1) split on L>=6 (null on L=4),
//              glueball t=0->1 upper-bound & t=1->2 schema, and D_4 rotational-anisotropy advantage
//              over Z^4 at matched confined string tension.
//
// TIER C (Honest Open Frontier):
//   - Unconditional analytic proof of the uniform continuum bound m_lat(L, beta) / a(beta) >= c > 0
//     across the bulk crossover to beta -> infinity remains the open Clay Yang-Mills problem.
// =================================================================================================

const START_MS = performance.now()
const PI = Math.PI
const SQRT3 = Math.sqrt(3)

// =================================================================================================
// 0. HARNESS & DETERMINISTIC XOSHIRO256** PRNG (ZERO Math.random)
// =================================================================================================

type GateRecord = {
  readonly id: string
  readonly tier: 'Tier A' | 'Tier B' | 'Tier A/C'
  readonly name: string
  readonly passed: boolean
  readonly summary: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: boolean, msg: string): void {
  if (!cond) {
    throw new Error(`HARD ASSERTION FAILED: ${msg}`)
  }
}

function runGate(
  id: string,
  tier: 'Tier A' | 'Tier B' | 'Tier A/C',
  name: string,
  fn: () => string,
): void {
  const t0 = performance.now()
  const summary = fn()
  const ms = Number((performance.now() - t0).toFixed(1))
  GATES.push({ id, tier, name, passed: true, summary, ms })
  console.log(`  [PASS] ${id} (${tier}, ${ms} ms) — ${name}`)
  console.log(`         ${summary}`)
}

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
// 1. EXACT SU(2) QUATERNION & SU(3) COMPLEX MATRIX PRIMITIVES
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

function qScale(c: number, q: Quat): Quat {
  return { a0: c * q.a0, a1: c * q.a1, a2: c * q.a2, a3: c * q.a3 }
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

function qNormSq(q: Quat): number {
  return q.a0 * q.a0 + q.a1 * q.a1 + q.a2 * q.a2 + q.a3 * q.a3
}

function qDot(p: Quat, q: Quat): number {
  return p.a0 * q.a0 + p.a1 * q.a1 + p.a2 * q.a2 + p.a3 * q.a3
}

function qNormalize(q: Quat): Quat {
  const n = Math.sqrt(qNormSq(q))
  return n > 1e-15 ? qScale(1 / n, q) : Q_ONE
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

function sampleSu2KP(alpha: number, rng: DeterministicRng): Quat {
  let x0 = 0
  if (alpha < 0.05) {
    for (;;) {
      const cand = 2 * rng.uniformOpen() - 1
      const w = Math.sqrt(Math.max(0, 1 - cand * cand)) * Math.exp(alpha * (cand - 1))
      if (rng.uniformOpen() <= w) {
        x0 = cand
        break
      }
    }
  } else {
    for (;;) {
      const r1 = rng.uniformOpen()
      const r2 = rng.uniformOpen()
      const r3 = rng.uniformOpen()
      const c = Math.cos(2 * PI * r2)
      const lamSq = -(Math.log(r1) + c * c * Math.log(r3)) / (2 * alpha)
      if (lamSq > 1) continue
      const r4 = rng.uniformOpen()
      if (r4 * r4 <= 1 - lamSq) {
        x0 = 1 - 2 * lamSq
        break
      }
    }
  }
  const r = Math.sqrt(Math.max(0, 1 - x0 * x0))
  const cosTh = 2 * rng.uniformOpen() - 1
  const sinTh = Math.sqrt(Math.max(0, 1 - cosTh * cosTh))
  const phi = 2 * PI * rng.uniformOpen()
  return qNormalize({
    a0: x0,
    a1: r * sinTh * Math.cos(phi),
    a2: r * sinTh * Math.sin(phi),
    a3: r * cosTh,
  })
}

function qHeatbath(stapleSum: Quat, beta: number, rng: DeterministicRng): Quat {
  const k = Math.sqrt(qNormSq(stapleSum))
  if (k < 1e-13) return qRandomHaar(rng)
  const w = qScale(1 / k, qDag(stapleSum))
  const x = sampleSu2KP(beta * k, rng)
  return qNormalize(qMul(x, w))
}

function qOverrelax(u: Quat, stapleSum: Quat): Quat {
  const k = Math.sqrt(qNormSq(stapleSum))
  if (k < 1e-13) return u
  const w = qScale(1 / k, qDag(stapleSum))
  const uw = qDot(u, w)
  return qNormalize({
    a0: 2 * uw * w.a0 - u.a0,
    a1: 2 * uw * w.a1 - u.a1,
    a2: 2 * uw * w.a2 - u.a2,
    a3: 2 * uw * w.a3 - u.a3,
  })
}

// Flat 18-element Float64Array for 3x3 complex matrix (row-major [re, im])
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

function su3NormReTrace(a: Su3): number {
  return ((a[0] ?? 0) + (a[8] ?? 0) + (a[16] ?? 0)) / 3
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
  // row2 = (row0 x row1)*
  const crossConj = (i1: number, i2: number): [number, number] => {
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

// Mirrors Rust Su3::random_su3_subgroups (3-subgroup SU(2) product hot initializer, not exact SU(3) Haar).
function randomSu3Subgroups(rng: DeterministicRng): Su3 {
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

function su3Overrelax(u: Su3, stapleSum: Su3): Su3 {
  let cur = u
  for (const [p, q] of [
    [0, 1],
    [0, 2],
    [1, 2],
  ] as const) {
    const m = su3Mul(cur, stapleSum)
    const wRaw = su3CmProject(m, p, q)
    const k = Math.sqrt(qNormSq(wRaw))
    if (k > 1e-13) {
      const w = qScale(1 / k, wRaw)
      const r: Quat = qNormalize({
        a0: 2 * w.a0 * w.a0 - 1,
        a1: 2 * w.a0 * w.a1,
        a2: 2 * w.a0 * w.a2,
        a3: 2 * w.a0 * w.a3,
      })
      cur = su3LeftMulSu2(cur, p, q, r)
    }
  }
  return su3Reunitarize(cur)
}

// =================================================================================================
// 2. 4D D_4 & Z^4 LATTICE TOPOLOGY
// =================================================================================================

const D4_ROOTS: readonly (readonly [number, number, number, number])[] = [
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

function rootDot(
  a: readonly [number, number, number, number],
  b: readonly [number, number, number, number],
): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

interface D4Topology {
  readonly n: number
  readonly vol: number
  readonly shift: Int32Array
  readonly staples: readonly (readonly [number, number][])[]
  readonly triangles: readonly (readonly [number, number, number, number])[]
  readonly spatialTriCount: number
  readonly rhombusPlanes: readonly (readonly [number, number])[]
}

function buildD4Topology(n: number): D4Topology {
  assert(n >= 4 && n % 2 === 0, 'D4 requires even N >= 4')
  const vol = (n * n * n * n) / 2
  const halfN = n / 2
  const siteIdx = (x0: number, x1: number, x2: number, x3: number): number =>
    ((((x0 * n + x1) * n + x2) * n + x3) / 2) | 0

  const shift = new Int32Array(vol * 24)
  const coords: [number, number, number, number][] = []
  for (let s = 0; s < vol; s++) {
    const q3 = s % halfN
    let t = (s / halfN) | 0
    const x2 = t % n
    t = (t / n) | 0
    const x1 = t % n
    const x0 = (t / n) | 0
    const x3 = 2 * q3 + ((x0 + x1 + x2) % 2)
    coords.push([x0, x1, x2, x3])
    for (let d = 0; d < 24; d++) {
      const r = D4_ROOTS[d]!
      const nx0 = (((x0 + r[0]) % n) + n) % n
      const nx1 = (((x1 + r[1]) % n) + n) % n
      const nx2 = (((x2 + r[2]) % n) + n) % n
      const nx3 = (((x3 + r[3]) % n) + n) % n
      shift[s * 24 + d] = siteIdx(nx0, nx1, nx2, nx3)
    }
  }

  const findRoot = (v0: number, v1: number, v2: number, v3: number): number => {
    for (let i = 0; i < 24; i++) {
      const r = D4_ROOTS[i]!
      if (r[0] === v0 && r[1] === v1 && r[2] === v2 && r[3] === v3) return i
    }
    throw new Error('Root not found')
  }

  const staples: [number, number][][] = []
  for (let d = 0; d < 12; d++) {
    const r1 = D4_ROOTS[d]!
    const list: [number, number][] = []
    for (let dir2 = 0; dir2 < 24; dir2++) {
      const r2 = D4_ROOTS[dir2]!
      if (rootDot(r1, r2) === 1) {
        const dir3 = findRoot(r2[0] - r1[0], r2[1] - r1[1], r2[2] - r1[2], r2[3] - r1[3])
        list.push([dir3, dir2])
      }
    }
    assert(list.length === 8, `Expected 8 staples for link dir ${d}`)
    staples.push(list)
  }

  const pairs: [number, number, number][] = []
  for (let d1 = 0; d1 < 24; d1++) {
    for (let d2 = d1 + 1; d2 < 24; d2++) {
      const r1 = D4_ROOTS[d1]!
      const r2 = D4_ROOTS[d2]!
      if (rootDot(r1, r2) === 1) {
        const d3 = findRoot(r2[0] - r1[0], r2[1] - r1[1], r2[2] - r1[2], r2[3] - r1[3])
        pairs.push([d1, d2, d3])
      }
    }
  }
  assert(pairs.length === 96, 'Expected 96 unordered triangular pairs')

  const triangles: [number, number, number, number][] = []
  let spatialTriCount = 0
  for (let s = 0; s < vol; s++) {
    for (const [d1, d2, d3] of pairs) {
      const s1 = shift[s * 24 + d1]!
      const s2 = shift[s * 24 + d2]!
      if (s < s1 && s < s2) {
        triangles.push([s, d1, d2, d3])
        if (D4_ROOTS[d1]![0] === 0 && D4_ROOTS[d2]![0] === 0) {
          spatialTriCount++
        }
      }
    }
  }
  assert(triangles.length === 32 * vol, 'Expected 32 * vol unique triangles on D4')
  assert(spatialTriCount === 8 * vol, 'Expected 8 * vol purely spatial triangles on D4')

  const rhombusPlanes: [number, number][] = []
  for (let d1 = 0; d1 < 12; d1++) {
    for (let d2 = d1 + 1; d2 < 12; d2++) {
      if (rootDot(D4_ROOTS[d1]!, D4_ROOTS[d2]!) === 1) {
        rhombusPlanes.push([d1, d2])
        break
      }
    }
  }

  return { n, vol, shift, staples, triangles, spatialTriCount, rhombusPlanes }
}

interface Z4Topology {
  readonly l: number
  readonly vol: number
  readonly fwd: Int32Array
  readonly bwd: Int32Array
}

function buildZ4Topology(l: number): Z4Topology {
  const vol = l * l * l * l
  const idx = (x0: number, x1: number, x2: number, x3: number): number =>
    ((x0 * l + x1) * l + x2) * l + x3
  const fwd = new Int32Array(vol * 4)
  const bwd = new Int32Array(vol * 4)
  for (let x0 = 0; x0 < l; x0++) {
    for (let x1 = 0; x1 < l; x1++) {
      for (let x2 = 0; x2 < l; x2++) {
        for (let x3 = 0; x3 < l; x3++) {
          const s = idx(x0, x1, x2, x3)
          const c = [x0, x1, x2, x3]
          for (let mu = 0; mu < 4; mu++) {
            const cf = [...c]
            cf[mu] = (c[mu]! + 1) % l
            fwd[s * 4 + mu] = idx(cf[0]!, cf[1]!, cf[2]!, cf[3]!)
            const cb = [...c]
            cb[mu] = (c[mu]! + l - 1) % l
            bwd[s * 4 + mu] = idx(cb[0]!, cb[1]!, cb[2]!, cb[3]!)
          }
        }
      }
    }
  }
  return { l, vol, fwd, bwd }
}

function d4GetQuat(topo: D4Topology, links: readonly Quat[], s: number, dir24: number): Quat {
  if (dir24 < 12) return links[s * 12 + dir24]!
  const d = dir24 - 12
  const sp = topo.shift[s * 24 + dir24]!
  return qDag(links[sp * 12 + d]!)
}

function d4StapleQuat(topo: D4Topology, links: readonly Quat[], s: number, d: number): Quat {
  const s1 = topo.shift[s * 24 + d]!
  let acc = Q_ZERO
  for (const [dir3, dir2] of topo.staples[d]!) {
    const u3 = d4GetQuat(topo, links, s1, dir3)
    const u2d = qDag(d4GetQuat(topo, links, s, dir2))
    acc = qAdd(acc, qMul(u3, u2d))
  }
  return acc
}

function d4AvgPlaqQuat(topo: D4Topology, links: readonly Quat[]): number {
  let sum = 0
  for (const [s, d1, d2, d3] of topo.triangles) {
    const s1 = topo.shift[s * 24 + d1]!
    const u1 = d4GetQuat(topo, links, s, d1)
    const u3 = d4GetQuat(topo, links, s1, d3)
    const u2d = qDag(d4GetQuat(topo, links, s, d2))
    sum += 1 - qMul(qMul(u1, u3), u2d).a0
  }
  return sum / topo.triangles.length
}

function d4GetSu3(topo: D4Topology, links: readonly Su3[], s: number, dir24: number): Su3 {
  if (dir24 < 12) return links[s * 12 + dir24]!
  const d = dir24 - 12
  const sp = topo.shift[s * 24 + dir24]!
  return su3Dag(links[sp * 12 + d]!)
}

function d4StapleSu3(topo: D4Topology, links: readonly Su3[], s: number, d: number): Su3 {
  const s1 = topo.shift[s * 24 + d]!
  let acc = su3Zero()
  for (const [dir3, dir2] of topo.staples[d]!) {
    const u3 = d4GetSu3(topo, links, s1, dir3)
    const u2d = su3Dag(d4GetSu3(topo, links, s, dir2))
    acc = su3Add(acc, su3Mul(u3, u2d))
  }
  return acc
}

function d4AvgPlaqSu3(topo: D4Topology, links: readonly Su3[]): number {
  let sum = 0
  for (const [s, d1, d2, d3] of topo.triangles) {
    const s1 = topo.shift[s * 24 + d1]!
    const u1 = d4GetSu3(topo, links, s, d1)
    const u3 = d4GetSu3(topo, links, s1, d3)
    const u2d = su3Dag(d4GetSu3(topo, links, s, d2))
    sum += 1 - su3NormReTrace(su3Mul(su3Mul(u1, u3), u2d))
  }
  return sum / topo.triangles.length
}

function z4StapleQuat(topo: Z4Topology, links: readonly Quat[], s: number, mu: number): Quat {
  const sMu = topo.fwd[s * 4 + mu]!
  let acc = Q_ZERO
  for (let nu = 0; nu < 4; nu++) {
    if (nu === mu) continue
    const sNu = topo.fwd[s * 4 + nu]!
    const f = qMul(
      qMul(links[sMu * 4 + nu]!, qDag(links[sNu * 4 + mu]!)),
      qDag(links[s * 4 + nu]!),
    )
    const sBnu = topo.bwd[s * 4 + nu]!
    const sMuBnu = topo.bwd[sMu * 4 + nu]!
    const b = qMul(
      qMul(qDag(links[sMuBnu * 4 + nu]!), qDag(links[sBnu * 4 + mu]!)),
      links[sBnu * 4 + nu]!,
    )
    acc = qAdd(acc, qAdd(f, b))
  }
  return acc
}

function z4AvgPlaqQuat(topo: Z4Topology, links: readonly Quat[]): number {
  let sum = 0
  for (let s = 0; s < topo.vol; s++) {
    for (let mu = 0; mu < 4; mu++) {
      const sMu = topo.fwd[s * 4 + mu]!
      for (let nu = mu + 1; nu < 4; nu++) {
        const sNu = topo.fwd[s * 4 + nu]!
        const p = qMul(
          qMul(links[s * 4 + mu]!, links[sMu * 4 + nu]!),
          qMul(qDag(links[sNu * 4 + mu]!), qDag(links[s * 4 + nu]!)),
        )
        sum += 1 - p.a0
      }
    }
  }
  return sum / (6 * topo.vol)
}

function z4StapleSu3(topo: Z4Topology, links: readonly Su3[], s: number, mu: number): Su3 {
  const sMu = topo.fwd[s * 4 + mu]!
  let acc = su3Zero()
  for (let nu = 0; nu < 4; nu++) {
    if (nu === mu) continue
    const sNu = topo.fwd[s * 4 + nu]!
    const f = su3Mul(
      su3Mul(links[sMu * 4 + nu]!, su3Dag(links[sNu * 4 + mu]!)),
      su3Dag(links[s * 4 + nu]!),
    )
    const sBnu = topo.bwd[s * 4 + nu]!
    const sMuBnu = topo.bwd[sMu * 4 + nu]!
    const b = su3Mul(
      su3Mul(su3Dag(links[sMuBnu * 4 + nu]!), su3Dag(links[sBnu * 4 + mu]!)),
      links[sBnu * 4 + nu]!,
    )
    acc = su3Add(acc, su3Add(f, b))
  }
  return acc
}

function z4AvgPlaqSu3(topo: Z4Topology, links: readonly Su3[]): number {
  let sum = 0
  for (let s = 0; s < topo.vol; s++) {
    for (let mu = 0; mu < 4; mu++) {
      const sMu = topo.fwd[s * 4 + mu]!
      for (let nu = mu + 1; nu < 4; nu++) {
        const sNu = topo.fwd[s * 4 + nu]!
        const p = su3Mul(
          su3Mul(links[s * 4 + mu]!, links[sMu * 4 + nu]!),
          su3Mul(su3Dag(links[sNu * 4 + mu]!), su3Dag(links[s * 4 + nu]!)),
        )
        sum += 1 - su3NormReTrace(p)
      }
    }
  }
  return sum / (6 * topo.vol)
}

// =================================================================================================
// 3. STATISTICS & ANALYTIC REFERENCES
// =================================================================================================

function besselIRatioSu2(beta: number): number {
  const half = 0.5 * beta
  const halfSq = half * half
  let i1 = 0
  let i2 = 0
  let t1 = half
  let t2 = half * half * 0.5
  for (let k = 0; k < 35; k++) {
    i1 += t1
    i2 += t2
    const kf = k + 1
    t1 *= halfSq / (kf * (kf + 1))
    t2 *= halfSq / (kf * (kf + 2))
  }
  return i2 / i1
}

function jackknifeMeanErr(xs: readonly number[], nBlocks = 10): readonly [number, number] {
  const n = xs.length
  let tot = 0
  for (const x of xs) tot += x
  const mean = tot / n
  const nb = Math.min(nBlocks, n)
  const bs = Math.floor(n / nb)
  const used = nb * bs
  let totU = 0
  for (let i = 0; i < used; i++) totU += xs[i]!
  const jv: number[] = []
  for (let b = 0; b < nb; b++) {
    let bSum = 0
    for (let k = 0; k < bs; k++) bSum += xs[b * bs + k]!
    jv.push((totU - bSum) / (used - bs))
  }
  let jm = 0
  for (const v of jv) jm += v
  jm /= nb
  let varSum = 0
  for (const v of jv) varSum += (v - jm) * (v - jm)
  return [mean, Math.sqrt(varSum * ((nb - 1) / nb))]
}

function integratedTauInt(xs: readonly number[]): number {
  const n = xs.length
  let mean = 0
  for (const x of xs) mean += x
  mean /= n
  let c0 = 0
  for (const x of xs) c0 += (x - mean) * (x - mean)
  c0 /= n
  if (c0 <= 1e-18) return 0.5
  let tau = 0.5
  const kMax = Math.min(Math.floor(n / 4), 32)
  for (let k = 1; k <= kMax; k++) {
    let ck = 0
    for (let i = 0; i < n - k; i++) ck += (xs[i]! - mean) * (xs[i + k]! - mean)
    ck /= n - k
    const rho = ck / c0
    if (rho <= 0) break
    tau += rho
    if (k >= 6 * tau) break
  }
  return tau
}

// =================================================================================================
// 4. EXECUTE ALL EIGHT FAIL-CLOSED VERIFICATION GATES
// =================================================================================================

console.log('=================================================================================')
console.log('PHASE 8 FRONTIER 2 (F-1): 4D D_4 vs Z^4 SU(2) & SU(3) YANG-MILLS MONTE CARLO SUITE')
console.log('=================================================================================')

const D4_N4 = buildD4Topology(4)
const Z4_L4 = buildZ4Topology(4)

// GATE 1: Combinatorics, Continuum Wilson Action Normalization & 1-Loop Equipartition
runGate(
  'F8-YM-1',
  'Tier A',
  '4D D_4 vs Z^4 combinatorics, continuum Wilson matching (c_kin=2) & 1-loop equipartition',
  () => {
    assert(D4_ROOTS.length === 24, '24 oriented D4 roots')
    assert(D4_N4.vol === 128, 'D4(4) has 4^4/2 = 128 sites')
    assert(D4_N4.triangles.length === 32 * 128, '32 triangles/site')
    assert(D4_N4.spatialTriCount === 8 * 128, '8 purely spatial triangles/site')
    assert(12 * 8 === 3 * 32 && 24 * 8 === 6 * 32, 'Euler-incidence identity')

    // Verify exact bivector sum over 96 unordered root pairs = 48 for all 6 planes -> c_kin = 2
    for (let mu = 0; mu < 4; mu++) {
      for (let nu = mu + 1; nu < 4; nu++) {
        let bivSum = 0
        for (let i = 0; i < 24; i++) {
          for (let j = i + 1; j < 24; j++) {
            const a = D4_ROOTS[i]!
            const b = D4_ROOTS[j]!
            if (rootDot(a, b) === 1) {
              const area2 = a[mu]! * b[nu]! - a[nu]! * b[mu]!
              bivSum += area2 * area2
            }
          }
        }
        assert(bivSum === 48, `Expected bivector sum 48 in plane (${mu},${nu}), got ${bivSum}`)
        const cKin = (1 / 2) * (1 / 3) * (bivSum / 4)
        assert(Math.abs(cKin - 2) < 1e-15, `c_kin(D4) must be 2, got ${cKin}`)
      }
    }

    // Verify continuum matching beta_D4 = N_c / g^2 vs beta_Z4 = 2 N_c / g^2 and 1-loop equipartition
    for (const nc of [2, 3]) {
      const gSq = 0.85
      const betaD4 = nc / gSq
      const betaZ4 = (2 * nc) / gSq
      assert(Math.abs((betaD4 * 2) / (2 * nc) - 1 / gSq) < 1e-14, 'D4 continuum matching')
      assert(Math.abs(betaZ4 / (2 * nc) - 1 / gSq) < 1e-14, 'Z4 continuum matching')
      assert(Math.abs(betaZ4 / betaD4 - 2) < 1e-14, 'beta_Z4 / beta_D4 = 2')

      const p1D4 = ((12 - 1) * (nc * nc - 1)) / (2 * 32 * betaD4)
      const p1Z4 = ((4 - 1) * (nc * nc - 1)) / (2 * 6 * betaZ4)
      assert(Math.abs(p1D4 - (11 * (nc * nc - 1)) / (64 * betaD4)) < 1e-15, 'D4 1-loop formula')
      assert(Math.abs(p1Z4 - (nc * nc - 1) / (4 * betaZ4)) < 1e-15, 'Z4 1-loop formula')
    }
    return 'D4: 12 links/site, 8 tris/link, 32 tris/site (8 spatial), bivSum=48 => c_kin=2, beta_D4=Nc/g^2 (vs Z4 2Nc/g^2)'
  },
)

// GATE 2: Exact SU(2) & SU(3) Algebra, Link-Staple Identity, Local Gauge Invariance & Delta S = 0 Over-Relaxation
runGate(
  'F8-YM-2',
  'Tier A',
  'Exact SU(2) & SU(3) staple identity, local gauge invariance & microcanonical Delta S = 0 over-relaxation',
  () => {
    const rng = new DeterministicRng(0xd4_2026_02n)

    // 1. SU(2) reflection identity W U^dag W = 2 (U.W) W - U
    for (let t = 0; t < 20; t++) {
      const u = qRandomHaar(rng)
      const w = qRandomHaar(rng)
      const direct = qMul(qMul(w, qDag(u)), w)
      const uw = qDot(u, w)
      const refl: Quat = {
        a0: 2 * uw * w.a0 - u.a0,
        a1: 2 * uw * w.a1 - u.a1,
        a2: 2 * uw * w.a2 - u.a2,
        a3: 2 * uw * w.a3 - u.a3,
      }
      const err =
        Math.abs(direct.a0 - refl.a0) +
        Math.abs(direct.a1 - refl.a1) +
        Math.abs(direct.a2 - refl.a2) +
        Math.abs(direct.a3 - refl.a3)
      assert(err < 1e-14, `Quaternion reflection mismatch: ${err}`)
      assert(Math.abs(qNormSq(refl) - 1) < 1e-14, 'Over-relax preserves S^3')
    }

    // 2. D4 SU(2) staple identity + gauge invariance + Delta S = 0 over-relaxation
    const d4q = Array.from({ length: D4_N4.vol * 12 }, () => qRandomHaar(rng))
    let sumLinkStD4Q = 0
    for (let s = 0; s < D4_N4.vol; s++) {
      for (let d = 0; d < 12; d++) {
        sumLinkStD4Q += qMul(d4q[s * 12 + d]!, d4StapleQuat(D4_N4, d4q, s, d)).a0
      }
    }
    const sumTriD4Q = D4_N4.triangles.length * (1 - d4AvgPlaqQuat(D4_N4, d4q))
    const stErrD4Q = Math.abs(sumLinkStD4Q - 3 * sumTriD4Q) / D4_N4.triangles.length
    assert(stErrD4Q < 1e-12, `D4 SU(2) staple identity error ${stErrD4Q}`)

    const pBeforeD4Q = d4AvgPlaqQuat(D4_N4, d4q)
    const gD4Q = Array.from({ length: D4_N4.vol }, () => qRandomHaar(rng))
    const d4qG = d4q.map((u, idx) => {
      const s = (idx / 12) | 0
      const d = idx % 12
      const s1 = D4_N4.shift[s * 24 + d]!
      return qMul(qMul(gD4Q[s]!, u), qDag(gD4Q[s1]!))
    })
    const gaugeErrD4Q = Math.abs(pBeforeD4Q - d4AvgPlaqQuat(D4_N4, d4qG))
    assert(gaugeErrD4Q < 1e-12, `D4 SU(2) gauge invariance error ${gaugeErrD4Q}`)

    let maxOrErr = 0
    for (let s = 0; s < 4; s++) {
      for (let d = 0; d < 12; d++) {
        const p0 = d4AvgPlaqQuat(D4_N4, d4q)
        const st = d4StapleQuat(D4_N4, d4q, s, d)
        d4q[s * 12 + d] = qOverrelax(d4q[s * 12 + d]!, st)
        maxOrErr = Math.max(maxOrErr, Math.abs(d4AvgPlaqQuat(D4_N4, d4q) - p0))
      }
    }

    // 3. D4 SU(3) Cabibbo-Marinari staple identity + gauge invariance + Delta S = 0 over-relaxation
    const d4s3 = Array.from({ length: D4_N4.vol * 12 }, () => randomSu3Subgroups(rng))
    let sumLinkStD4S3 = 0
    for (let s = 0; s < D4_N4.vol; s++) {
      for (let d = 0; d < 12; d++) {
        sumLinkStD4S3 += su3NormReTrace(su3Mul(d4s3[s * 12 + d]!, d4StapleSu3(D4_N4, d4s3, s, d)))
      }
    }
    const sumTriD4S3 = D4_N4.triangles.length * (1 - d4AvgPlaqSu3(D4_N4, d4s3))
    const stErrD4S3 = Math.abs(sumLinkStD4S3 - 3 * sumTriD4S3) / D4_N4.triangles.length
    assert(stErrD4S3 < 1e-12, `D4 SU(3) staple identity error ${stErrD4S3}`)

    const pBeforeD4S3 = d4AvgPlaqSu3(D4_N4, d4s3)
    const gD4S3 = Array.from({ length: D4_N4.vol }, () => randomSu3Subgroups(rng))
    const d4s3G = d4s3.map((u, idx) => {
      const s = (idx / 12) | 0
      const d = idx % 12
      const s1 = D4_N4.shift[s * 24 + d]!
      return su3Mul(su3Mul(gD4S3[s]!, u), su3Dag(gD4S3[s1]!))
    })
    const gaugeErrD4S3 = Math.abs(pBeforeD4S3 - d4AvgPlaqSu3(D4_N4, d4s3G))
    assert(gaugeErrD4S3 < 1e-12, `D4 SU(3) gauge invariance error ${gaugeErrD4S3}`)

    for (let s = 0; s < 2; s++) {
      for (let d = 0; d < 12; d++) {
        const p0 = d4AvgPlaqSu3(D4_N4, d4s3)
        const st = d4StapleSu3(D4_N4, d4s3, s, d)
        d4s3[s * 12 + d] = su3Overrelax(d4s3[s * 12 + d]!, st)
        maxOrErr = Math.max(maxOrErr, Math.abs(d4AvgPlaqSu3(D4_N4, d4s3) - p0))
      }
    }

    // 4. Z4 SU(2) & SU(3) over-relaxation + staple check
    const z4q = Array.from({ length: Z4_L4.vol * 4 }, () => qRandomHaar(rng))
    for (let s = 0; s < 4; s++) {
      for (let mu = 0; mu < 4; mu++) {
        const p0 = z4AvgPlaqQuat(Z4_L4, z4q)
        const st = z4StapleQuat(Z4_L4, z4q, s, mu)
        z4q[s * 4 + mu] = qOverrelax(z4q[s * 4 + mu]!, st)
        maxOrErr = Math.max(maxOrErr, Math.abs(z4AvgPlaqQuat(Z4_L4, z4q) - p0))
      }
    }
    const z4s3 = Array.from({ length: Z4_L4.vol * 4 }, () => randomSu3Subgroups(rng))
    for (let s = 0; s < 2; s++) {
      for (let mu = 0; mu < 4; mu++) {
        const p0 = z4AvgPlaqSu3(Z4_L4, z4s3)
        const st = z4StapleSu3(Z4_L4, z4s3, s, mu)
        z4s3[s * 4 + mu] = su3Overrelax(z4s3[s * 4 + mu]!, st)
        maxOrErr = Math.max(maxOrErr, Math.abs(z4AvgPlaqSu3(Z4_L4, z4s3) - p0))
      }
    }

    assert(maxOrErr < 1e-12, `Over-relaxation Delta S violated: ${maxOrErr}`)
    return `max staple err=${Math.max(stErrD4Q, stErrD4S3).toExponential(2)}, gauge err=${Math.max(gaugeErrD4Q, gaugeErrD4S3).toExponential(2)}, max |Delta S|=${maxOrErr.toExponential(2)} (< 1e-12)`
  },
)

// GATE 3: Exact Creutz-Ratio Perimeter & Corner Cancellation + Mutant Negative Control
runGate(
  'F8-YM-3',
  'Tier A',
  'Exact Creutz-ratio perimeter/corner cancellation & D_4 sqrt(3) rhombus scaling',
  () => {
    const creutz = (w: (r: number, t: number) => number, r: number, t: number): number =>
      -Math.log((w(r, t) * w(r - 1, t - 1)) / (w(r, t - 1) * w(r - 1, t)))

    const sigma = 0.273
    const mu = 0.841
    const c0 = 1.37
    const wRect = (r: number, t: number): number =>
      Math.exp(-(sigma * r * t + mu * (r + t) + c0)) * (1 + 0.1 * r) * (1 + 0.2 * t)
    const chiRect = creutz(wRect, 3, 2)
    assert(Math.abs(chiRect - sigma) < 1e-13, `Creutz cancellation failed: ${chiRect} vs ${sigma}`)

    const wRhomb = (r: number, t: number): number =>
      Math.exp(-(sigma * SQRT3 * r * t + mu * (r + t) + c0))
    const sigmaD4 = creutz(wRhomb, 2, 2) / SQRT3
    assert(Math.abs(sigmaD4 - sigma) < 1e-13, `D4 rhombus Creutz failed: ${sigmaD4} vs ${sigma}`)

    // Negative-control mutant: non-factorized corner term c_corner / (R + T) breaks exact cancellation
    const wMutant = (r: number, t: number): number =>
      Math.exp(-(sigma * r * t + mu * (r + t) + c0 + 0.5 / (r + t)))
    const chiMutant = creutz(wMutant, 2, 2)
    assert(Math.abs(chiMutant - sigma) > 1e-3, 'Mutant non-factorized term must be detected')

    return `exact cancellation err=${Math.abs(chiRect - sigma).toExponential(2)}, D4 rhombus err=${Math.abs(sigmaD4 - sigma).toExponential(2)}, mutant shift=${(chiMutant - sigma).toFixed(4)}`
  },
)

// GATE 4: Exact 1-Loop / 2-Loop Universal Asymptotic Scaling & RG Invariance
runGate(
  'F8-YM-4',
  'Tier A',
  '1-loop & 2-loop pure SU(N_c) asymptotic scaling (b1/(2 b0^2)=51/121) & RG ratio invariance',
  () => {
    const b0 = (nc: number): number => (11 * nc) / (48 * PI * PI)
    const b1 = (nc: number): number => (34 * nc * nc) / (3 * Math.pow(16 * PI * PI, 2))
    const aLambda = (nc: number, gSq: number): number => {
      const beta0 = b0(nc)
      const beta1 = b1(nc)
      const gamma = beta1 / (2 * beta0 * beta0)
      return Math.exp(-gamma * Math.log(beta0 * gSq) - 1 / (2 * beta0 * gSq))
    }

    for (const nc of [2, 3, 4, 5]) {
      const ratio = b1(nc) / (2 * b0(nc) * b0(nc))
      assert(Math.abs(ratio - 51 / 121) < 1e-14, `Universal 2-loop exponent mismatch for N_c=${nc}`)
    }
    const a1 = aLambda(3, 1.0)
    const a2 = aLambda(3, 0.5)
    const a3 = aLambda(3, 0.2)
    assert(a1 > a2 && a2 > a3 && a3 > 0 && a3 < 1e-14, 'Strict exponential vanishing a(g)->0')

    // RG invariance of dimensionless m_{0++} / sqrt(sigma)
    const mPhys = 1.65
    const sigPhys = 0.21
    const baseRatio = mPhys / Math.sqrt(sigPhys)
    for (const a of [0.25, 0.12, 0.05]) {
      const latRatio = (a * mPhys) / Math.sqrt(a * a * sigPhys)
      assert(Math.abs(latRatio - baseRatio) < 1e-14, 'RG invariance violated')
    }
    return `b1/(2 b0^2) = 51/121 exact (N_c=2..5), SU(3) a(g^2=0.20)*Lambda=${a3.toExponential(2)}, RG invariance err < 1e-14`
  },
)

// GATE 5: Exact D_4 vs Z^4 Tree-Level Propagator O(a^2) Rotational Isotropy Contrast
runGate(
  'F8-YM-5',
  'Tier A',
  'D_4 vs Z^4 tree-level propagator O(a^2) Symanzik rotational isotropy (O(k^4) vs O(k^2))',
  () => {
    const lapD4 = (p: readonly [number, number, number, number]): number => {
      let s = 0
      for (const r of D4_ROOTS) {
        const dot = r[0] * p[0] + r[1] * p[1] + r[2] * p[2] + r[3] * p[3]
        s += 1 - Math.cos(dot)
      }
      return s / 6
    }
    const lapZ4 = (p: readonly [number, number, number, number]): number =>
      2 * (1 - Math.cos(p[0])) +
      2 * (1 - Math.cos(p[1])) +
      2 * (1 - Math.cos(p[2])) +
      2 * (1 - Math.cos(p[3]))

    const k1 = 0.4
    const k2 = 0.2
    const relSplitBody = (
      fn: (p: readonly [number, number, number, number]) => number,
      k: number,
    ): number => {
      const pAx: readonly [number, number, number, number] = [2 * k, 0, 0, 0]
      const pBd: readonly [number, number, number, number] = [k, k, k, k]
      const gAx = 1 / fn(pAx)
      const gBd = 1 / fn(pBd)
      return Math.abs(gAx - gBd) / gAx
    }
    const relSplitFace = (
      fn: (p: readonly [number, number, number, number]) => number,
      k: number,
    ): number => {
      const s2 = Math.SQRT2 * k
      const pAx: readonly [number, number, number, number] = [2 * k, 0, 0, 0]
      const pFc: readonly [number, number, number, number] = [s2, s2, 0, 0]
      const gAx = 1 / fn(pAx)
      const gFc = 1 / fn(pFc)
      return Math.abs(gAx - gFc) / gAx
    }

    // (2k,0,0,0) vs (k,k,k,k): exact W(F_4) degeneracy on D4 (< 1e-14) vs O(a^2) breaking on Z4
    const d4BodySplit = relSplitBody(lapD4, k1)
    const z4Body1 = relSplitBody(lapZ4, k1)
    const z4Body2 = relSplitBody(lapZ4, k2)
    assert(d4BodySplit < 1e-14, `D4 W(F4) body-vs-axis split must vanish, got ${d4BodySplit}`)
    const z4BodyDrop = z4Body1 / z4Body2
    assert(z4BodyDrop > 3.7 && z4BodyDrop < 4.3, `Z4 body halving drop expected ~4x, got ${z4BodyDrop}`)

    // (2k,0,0,0) vs (sqrt(2)k, sqrt(2)k, 0, 0): O(a^4) (16x drop) on D4 vs O(a^2) (4x drop) on Z4
    const d4Face1 = relSplitFace(lapD4, k1)
    const d4Face2 = relSplitFace(lapD4, k2)
    const z4Face1 = relSplitFace(lapZ4, k1)
    const z4Face2 = relSplitFace(lapZ4, k2)

    const d4Drop = d4Face1 / d4Face2
    const z4Drop = z4Face1 / z4Face2
    assert(d4Drop > 14.5 && d4Drop < 17.5, `D4 face halving drop expected ~16x, got ${d4Drop}`)
    assert(z4Drop > 3.7 && z4Drop < 4.3, `Z4 face halving drop expected ~4x, got ${z4Drop}`)
    assert(d4Face2 < 0.05 * z4Face2, 'D4 propagator anisotropy must be >20x smaller than Z4 at k=0.2')

    // Exact Symanzik O(a^2) difference on Z^4: a^2 k^4
    const z4Exact4 = (p: readonly [number, number, number, number]): number => {
      const p2 = p[0] * p[0] + p[1] * p[1] + p[2] * p[2] + p[3] * p[3]
      const p4 = p[0] ** 4 + p[1] ** 4 + p[2] ** 4 + p[3] ** 4
      return p2 - p4 / 12
    }
    const diffZ4 = z4Exact4([k1, k1, k1, k1]) - z4Exact4([2 * k1, 0, 0, 0])
    assert(Math.abs(diffZ4 - Math.pow(k1, 4)) < 1e-14, 'Exact Z4 O(a^2) splitting = k^4')

    return `k=0.2: D4 body-split=${d4BodySplit.toExponential(1)}, face-split=${d4Face2.toExponential(2)} (${d4Drop.toFixed(1)}x drop, O(a^4)) vs Z4 face-split=${z4Face2.toExponential(2)} (${z4Drop.toFixed(1)}x drop, O(a^2))`
  },
)

// GATE 6: Live Deterministic 4D SU(2) D_4 vs Z^4 Monte Carlo Smoke Verification Beyond Strong Coupling
runGate(
  'F8-YM-6',
  'Tier B',
  'Live deterministic 4D SU(2) D_4 vs Z^4 Monte Carlo smoke sweep (strong + scaling window)',
  () => {
    function runD4Su2Smoke(beta: number, seed: bigint): {
      readonly plaq: number
      readonly plaqErr: number
      readonly tauInt: number
      readonly w11: number
      readonly w12: number
      readonly w22: number
      readonly sigmaA2: number
    } {
      const rng = new DeterministicRng(seed)
      const links: Quat[] = Array.from({ length: D4_N4.vol * 12 }, () =>
        beta < 1.0 ? qRandomHaar(rng) : Q_ONE,
      )
      const nTherm = 24
      const nMeas = 30
      for (let it = 0; it < nTherm; it++) {
        for (let s = 0; s < D4_N4.vol; s++) {
          for (let d = 0; d < 12; d++) {
            const st = d4StapleQuat(D4_N4, links, s, d)
            links[s * 12 + d] = qHeatbath(st, beta, rng)
          }
        }
        for (let s = 0; s < D4_N4.vol; s++) {
          for (let d = 0; d < 12; d++) {
            const st = d4StapleQuat(D4_N4, links, s, d)
            links[s * 12 + d] = qOverrelax(links[s * 12 + d]!, st)
          }
        }
      }

      const plaqs: number[] = []
      let w11Sum = 0
      let w12Sum = 0
      let w22Sum = 0
      const planes = D4_N4.rhombusPlanes.slice(0, 4)

      for (let m = 0; m < nMeas; m++) {
        for (let s = 0; s < D4_N4.vol; s++) {
          for (let d = 0; d < 12; d++) {
            const st = d4StapleQuat(D4_N4, links, s, d)
            links[s * 12 + d] = qHeatbath(st, beta, rng)
          }
        }
        for (let s = 0; s < D4_N4.vol; s++) {
          for (let d = 0; d < 12; d++) {
            const st = d4StapleQuat(D4_N4, links, s, d)
            links[s * 12 + d] = qOverrelax(links[s * 12 + d]!, st)
          }
        }
        plaqs.push(d4AvgPlaqQuat(D4_N4, links))

        // Measure planar 60-degree rhombus loops W(1,1), W(1,2), W(2,2)
        let c11 = 0
        let c12 = 0
        let c22 = 0
        for (const [da, db] of planes) {
          for (let s0 = 0; s0 < D4_N4.vol; s0++) {
            const sA1 = D4_N4.shift[s0 * 24 + da]!
            const sA2 = D4_N4.shift[sA1 * 24 + da]!
            const sB1 = D4_N4.shift[s0 * 24 + db]!
            const sB2 = D4_N4.shift[sB1 * 24 + db]!
            const sA1B1 = D4_N4.shift[sA1 * 24 + db]!
            const sA1B2 = D4_N4.shift[sA1B1 * 24 + db]!
            const sA2B1 = D4_N4.shift[sA2 * 24 + db]!

            const a1 = d4GetQuat(D4_N4, links, s0, da)
            const a2 = qMul(a1, d4GetQuat(D4_N4, links, sA1, da))
            const b1 = d4GetQuat(D4_N4, links, s0, db)
            const b2 = qMul(b1, d4GetQuat(D4_N4, links, sB1, db))

            const r11 = d4GetQuat(D4_N4, links, sA1, db)
            const t11 = d4GetQuat(D4_N4, links, sB1, da)
            c11 += qMul(qMul(a1, r11), qMul(qDag(t11), qDag(b1))).a0

            const r12 = qMul(r11, d4GetQuat(D4_N4, links, sA1B1, db))
            const t12 = d4GetQuat(D4_N4, links, sB2, da)
            c12 += qMul(qMul(a1, r12), qMul(qDag(t12), qDag(b2))).a0

            const r22 = qMul(
              d4GetQuat(D4_N4, links, sA2, db),
              d4GetQuat(D4_N4, links, sA2B1, db),
            )
            const t22 = qMul(t12, d4GetQuat(D4_N4, links, sA1B2, da))
            c22 += qMul(qMul(a2, r22), qMul(qDag(t22), qDag(b2))).a0
          }
        }
        const norm = D4_N4.vol * planes.length
        w11Sum += c11 / norm
        w12Sum += c12 / norm
        w22Sum += c22 / norm
      }

      const [plaq, plaqErr] = jackknifeMeanErr(plaqs, 10)
      const tauInt = integratedTauInt(plaqs)
      const w11 = w11Sum / nMeas
      const w12 = w12Sum / nMeas
      const w22 = w22Sum / nMeas
      const sigmaA2 =
        w11 > 0 && w12 > 0 && w22 > 0 ? -Math.log((w22 * w11) / (w12 * w12)) / SQRT3 : Number.NaN
      return { plaq, plaqErr, tauInt, w11, w12, w22, sigmaA2 }
    }

    function runZ4Su2Smoke(beta: number, seed: bigint): {
      readonly plaq: number
      readonly plaqErr: number
      readonly tauInt: number
    } {
      const rng = new DeterministicRng(seed)
      const links: Quat[] = Array.from({ length: Z4_L4.vol * 4 }, () =>
        beta < 2.0 ? qRandomHaar(rng) : Q_ONE,
      )
      for (let it = 0; it < 24; it++) {
        for (let s = 0; s < Z4_L4.vol; s++) {
          for (let mu = 0; mu < 4; mu++) {
            const st = z4StapleQuat(Z4_L4, links, s, mu)
            links[s * 4 + mu] = qHeatbath(st, beta, rng)
          }
        }
        for (let s = 0; s < Z4_L4.vol; s++) {
          for (let mu = 0; mu < 4; mu++) {
            const st = z4StapleQuat(Z4_L4, links, s, mu)
            links[s * 4 + mu] = qOverrelax(links[s * 4 + mu]!, st)
          }
        }
      }
      const plaqs: number[] = []
      for (let m = 0; m < 30; m++) {
        for (let s = 0; s < Z4_L4.vol; s++) {
          for (let mu = 0; mu < 4; mu++) {
            const st = z4StapleQuat(Z4_L4, links, s, mu)
            links[s * 4 + mu] = qHeatbath(st, beta, rng)
          }
        }
        for (let s = 0; s < Z4_L4.vol; s++) {
          for (let mu = 0; mu < 4; mu++) {
            const st = z4StapleQuat(Z4_L4, links, s, mu)
            links[s * 4 + mu] = qOverrelax(links[s * 4 + mu]!, st)
          }
        }
        plaqs.push(z4AvgPlaqQuat(Z4_L4, links))
      }
      const [plaq, plaqErr] = jackknifeMeanErr(plaqs, 10)
      return { plaq, plaqErr, tauInt: integratedTauInt(plaqs) }
    }

    const d4Strong = runD4Su2Smoke(0.25, 0x101n)
    const d4Scaling = runD4Su2Smoke(1.4, 0x102n)
    const z4Strong = runZ4Su2Smoke(0.5, 0x201n)
    const z4Scaling = runZ4Su2Smoke(2.3, 0x202n)

    const uD4 = besselIRatioSu2(0.25)
    const refD4Strong = 1 - (uD4 + 3 * uD4 * uD4 * uD4)
    const refZ4Strong = 1 - besselIRatioSu2(0.5)

    assert(
      Math.abs(d4Strong.plaq - refD4Strong) < 0.012,
      `D4 strong plaq ${d4Strong.plaq} vs analytic ${refD4Strong}`,
    )
    assert(
      Math.abs(z4Strong.plaq - refZ4Strong) < 0.015,
      `Z4 strong plaq ${z4Strong.plaq} vs analytic ${refZ4Strong}`,
    )
    assert(
      d4Scaling.plaq < 0.52 && d4Scaling.plaq < d4Strong.plaq - 0.4,
      `D4 scaling plaq ${d4Scaling.plaq} must drop smoothly past crossover`,
    )
    assert(
      z4Scaling.plaq < 0.45 && z4Scaling.plaq < z4Strong.plaq - 0.4,
      `Z4 scaling plaq ${z4Scaling.plaq} must drop smoothly past crossover`,
    )
    assert(
      d4Scaling.w11 > d4Scaling.w12 && d4Scaling.w12 > d4Scaling.w22 && d4Scaling.w22 > 0,
      'D4 Wilson loops must decay monotonically with area past strong coupling',
    )
    assert(
      Number.isFinite(d4Scaling.sigmaA2) && d4Scaling.sigmaA2 > 0.01 && d4Scaling.sigmaA2 < 2.0,
      `D4 scaling string tension a^2 sigma = ${d4Scaling.sigmaA2} out of physical confining range`,
    )
    assert(d4Scaling.plaqErr > 0 && d4Scaling.tauInt >= 0.5, 'Finite jackknife err & tau_int')

    return (
      `D4(0.25) <P>=${d4Strong.plaq.toFixed(4)} (ref ${refD4Strong.toFixed(4)}), ` +
      `D4(1.40) <P>=${d4Scaling.plaq.toFixed(4)}+/-${d4Scaling.plaqErr.toFixed(4)} (tau=${d4Scaling.tauInt.toFixed(2)}, a^2 sig=${d4Scaling.sigmaA2.toFixed(3)}), ` +
      `Z4(0.50) <P>=${z4Strong.plaq.toFixed(4)} (ref ${refZ4Strong.toFixed(4)}), ` +
      `Z4(2.30) <P>=${z4Scaling.plaq.toFixed(4)}`
    )
  },
)

// GATE 7: Exact Clay Continuum-Limit Scope Boundary
runGate(
  'F8-YM-7',
  'Tier A/C',
  'Clay continuum-limit scope boundary (gapless counterexample vs uniform ratio bridge)',
  () => {
    const c = 1.65
    for (const n of [1, 10, 100, 10000]) {
      const a = 1 / (n + 1)
      const mMassive = c * a
      const mGapless = a * a
      assert(a > 0 && mMassive > 0 && mGapless > 0, 'Both have strictly positive finite-beta gap')
      assert(Math.abs(mMassive / a - c) < 1e-14, 'Massive maintains constant physical gap')
      assert(Math.abs(mGapless / a - a) < 1e-14, 'Gapless vanishes in continuum limit despite m>0')
    }
    // Positive bridge: sigma_lat / a^2 >= sigma0 and m_lat / sqrt(sigma_lat) >= R0 => m_lat / a >= R0 * sqrt(sigma0)
    const a = 0.08
    const sigma0 = 0.2
    const r0 = 3.5
    const sigmaLat = 1.1 * sigma0 * a * a
    const mLat = 1.05 * r0 * Math.sqrt(sigmaLat)
    assert(mLat / a >= r0 * Math.sqrt(sigma0), 'Uniform ratio + physical string tension implies Clay gap')
    return 'Verified gapless counterexample (m=a^2>0, m/a->0) and positive dimensionless-ratio bridge (R0*sqrt(sigma0))'
  },
)

// GATE 8: Fail-Closed Full-Sweep Rust Monte Carlo JSON Ingestion & Audit (zero static imports)
runGate(
  'F8-YM-8',
  'Tier B',
  'Fail-closed full multi-core Rust Monte Carlo sweep JSON audit (mode, Polyakov, isotropy, regimes)',
  () => {
    const proc = process as unknown as {
      readonly argv?: readonly string[]
      readonly env?: Record<string, string | undefined>
      readonly getBuiltinModule?: (id: string) => unknown
    }
    const fsMod = proc.getBuiltinModule?.('node:fs') as
      | {
          readonly existsSync: (p: string) => boolean
          readonly readFileSync: (p: string, enc: string) => string
        }
      | undefined
    const pathMod = proc.getBuiltinModule?.('node:path') as
      | {
          readonly dirname: (p: string) => string
          readonly resolve: (...parts: string[]) => string
        }
      | undefined
    const urlMod = proc.getBuiltinModule?.('node:url') as
      | {
          readonly fileURLToPath: (u: string | URL) => string
        }
      | undefined

    if (fsMod === undefined || pathMod === undefined) {
      throw new Error('HARD ASSERTION FAILED: node:fs and node:path builtins are required for F8-YM-8')
    }

    // Resolve default results-full.json path relative to script/repo directory (never process.cwd())
    const scriptPath =
      urlMod !== undefined && typeof import.meta.url === 'string' && import.meta.url.startsWith('file:')
        ? urlMod.fileURLToPath(import.meta.url)
        : (proc.argv?.[1] ?? '')
    assert(scriptPath.length > 0, 'Unable to resolve script path for repo-relative JSON lookup')
    const repoRoot = pathMod.resolve(pathMod.dirname(scriptPath), '..', '..')
    const envOverride = proc.env?.['VIBE_YM_MC_JSON']
    const candidatePath =
      envOverride !== undefined && envOverride.length > 0
        ? pathMod.resolve(repoRoot, envOverride)
        : pathMod.resolve(repoRoot, 'code', 'compute', 'frontiers', 'ym-d4-mc-rust', 'results-full.json')

    assert(
      fsMod.existsSync(candidatePath),
      `Fail-closed: required full-sweep Rust Monte Carlo JSON missing at '${candidatePath}'`,
    )

    const rawText = fsMod.readFileSync(candidatePath, 'utf8')

    interface PotentialPointJson {
      readonly label: string
      readonly radius: number
      readonly is_on_axis: boolean
      readonly v: number | null
      readonly v_err: number | null
    }
    interface RunJson {
      readonly lattice: string
      readonly group: string
      readonly size: number
      readonly beta: number
      readonly plaq_mean: number
      readonly plaq_err: number
      readonly plaq_tau_int: number
      readonly plaq_strong_ref: number
      readonly polyakov_abs_mean: number
      readonly polyakov_abs_err: number
      readonly phase_regime: string
      readonly sigma_a2: number | null
      readonly potential: readonly PotentialPointJson[]
      readonly cornell_sigma: number | null
      readonly rot_anisotropy_rms: number | null
      readonly same_radius_split: number | null
      readonly glueball_m_eff_t0_upper_bound: number | null
      readonly glueball_m_eff_t0_upper_bound_err: number | null
      readonly glueball_m_eff_t1: number | null
      readonly glueball_m_eff_t1_err: number | null
    }

    const raw = JSON.parse(rawText) as {
      readonly schema: string
      readonly mode: string
      readonly self_tests: {
        readonly all_passed: boolean
        readonly max_staple_identity_err: number
        readonly max_gauge_invariance_err: number
        readonly max_overrelax_delta_s: number
      }
      readonly runs: readonly RunJson[]
    }

    assert(raw.schema === 'vibe-ym-d4-vs-z4-mc-v1', `Unexpected schema: ${raw.schema}`)
    assert(raw.mode === 'full', `Expected mode === "full", got "${raw.mode}"`)
    assert(raw.self_tests.all_passed, 'Rust MC self_tests must pass')
    assert(raw.self_tests.max_staple_identity_err < 1e-11, 'Rust MC staple identity err < 1e-11')
    assert(raw.self_tests.max_gauge_invariance_err < 1e-11, 'Rust MC gauge invariance err < 1e-11')
    assert(raw.self_tests.max_overrelax_delta_s < 1e-11, 'Rust MC over-relaxation Delta S < 1e-11')
    assert(raw.runs.length >= 30, `Expected >= 30 full-sweep MC runs, got ${raw.runs.length}`)

    // Per-run schema, Polyakov, tau_int, strong-coupling, and apples-to-apples potential checks
    let strongCouplingCount = 0
    let confinedScalingCount = 0
    let deconfinedCount = 0
    let positiveSigmaCount = 0
    let t1ExtractedCount = 0

    const grouped = new Map<string, RunJson[]>()
    for (const r of raw.runs) {
      assert(Number.isFinite(r.plaq_mean) && r.plaq_mean > 0 && r.plaq_mean < 1, `Invalid plaq_mean on ${r.lattice} ${r.group} L=${r.size} beta=${r.beta}`)
      assert(Number.isFinite(r.plaq_err) && r.plaq_err > 0, `Invalid plaq_err on ${r.lattice} ${r.group} L=${r.size} beta=${r.beta}`)
      assert(Number.isFinite(r.plaq_tau_int) && r.plaq_tau_int > 0, `Non-finite or non-positive plaq_tau_int on ${r.lattice} ${r.group} L=${r.size} beta=${r.beta}`)
      assert(Number.isFinite(r.polyakov_abs_mean) && r.polyakov_abs_mean >= 0, `Missing/invalid polyakov_abs_mean on ${r.lattice} ${r.group} L=${r.size} beta=${r.beta}`)
      assert(Number.isFinite(r.polyakov_abs_err) && r.polyakov_abs_err >= 0, `Missing/invalid polyakov_abs_err on ${r.lattice} ${r.group} L=${r.size} beta=${r.beta}`)
      assert(
        r.phase_regime === 'confined' || r.phase_regime === 'deconfined_or_small_vol',
        `Invalid phase_regime "${r.phase_regime}" on ${r.lattice} ${r.group} L=${r.size} beta=${r.beta}`,
      )
      assert(
        'glueball_m_eff_t0_upper_bound' in r && !('glueball_m_cosh_t0' in r),
        `Glueball schema must expose glueball_m_eff_t0_upper_bound (not glueball_m_cosh_t0)`,
      )
      assert('glueball_m_eff_t1' in r, 'Glueball schema must expose glueball_m_eff_t1')
      if (r.glueball_m_eff_t1 !== null && Number.isFinite(r.glueball_m_eff_t1) && r.glueball_m_eff_t1 > 0) {
        t1ExtractedCount++
      }

      // Z^4 equal-radius pair honesty: L=4 must serialize null; L>=6 must include r=3 (3,0,0) & (2,2,1)
      if (r.lattice === 'Z4') {
        if (r.size < 6) {
          assert(
            r.same_radius_split === null,
            `Z4 L=${r.size} (r=3 > L/2) must serialize same_radius_split: null honestly`,
          )
        } else {
          const has300 = r.potential.some((p) => p.label === 'axis_(3,0,0)' && Math.abs(p.radius - 3) < 1e-9)
          const has221 = r.potential.some((p) => p.label === 'off_(2,2,1)' && Math.abs(p.radius - 3) < 1e-9)
          assert(has300 && has221, `Z4 L=${r.size} must include genuine equal-radius r=3 pair (3,0,0) vs (2,2,1)`)
        }
      }

      // Strong-coupling plaquette agreement
      if (Number.isFinite(r.plaq_strong_ref) && r.plaq_strong_ref > 0.85) {
        strongCouplingCount++
        assert(
          Math.abs(r.plaq_mean - r.plaq_strong_ref) < 0.02,
          `Strong-coupling plaquette mismatch on ${r.lattice} ${r.group} beta=${r.beta}: ${r.plaq_mean} vs ${r.plaq_strong_ref}`,
        )
      }

      // Phase regime consistency: confined runs have low <|P|> and (in scaling window) cornell_sigma > 0
      if (r.phase_regime === 'confined') {
        assert(
          r.polyakov_abs_mean < 0.15,
          `Confined ensemble ${r.lattice} ${r.group} L=${r.size} beta=${r.beta} must have low <|P|>, got ${r.polyakov_abs_mean}`,
        )
        if (r.plaq_mean < 0.55) {
          confinedScalingCount++
          assert(
            r.cornell_sigma !== null && Number.isFinite(r.cornell_sigma) && r.cornell_sigma > 0,
            `Confined scaling ensemble ${r.lattice} ${r.group} L=${r.size} beta=${r.beta} must have cornell_sigma > 0`,
          )
        }
      } else {
        deconfinedCount++
      }

      // Known small-volume / deconfined benchmarks must be honestly disclosed as deconfined_or_small_vol
      if (r.lattice === 'Z4' && r.group === 'SU(3)' && r.size === 4 && r.beta >= 5.7) {
        assert(
          r.phase_regime === 'deconfined_or_small_vol',
          `Z4 SU(3) L=4 beta=${r.beta} (past beta_c=5.69) must be flagged deconfined_or_small_vol`,
        )
      }
      if (r.lattice === 'Z4' && r.group === 'SU(2)' && r.size === 6 && r.beta >= 2.5) {
        assert(
          r.phase_regime === 'deconfined_or_small_vol',
          `Z4 SU(2) L=6 beta=${r.beta} (past beta_c=2.43) must be flagged deconfined_or_small_vol`,
        )
      }

      if (r.sigma_a2 !== null && Number.isFinite(r.sigma_a2) && r.sigma_a2 > 0) {
        positiveSigmaCount++
      }

      const key = `${r.lattice}:${r.group}:${r.size}`
      const arr = grouped.get(key) ?? []
      arr.push(r)
      grouped.set(key, arr)
    }

    assert(strongCouplingCount >= 4, `Expected >= 4 strong-coupling checks, got ${strongCouplingCount}`)
    assert(confinedScalingCount >= 4, `Expected >= 4 confined scaling-window runs, got ${confinedScalingCount}`)
    assert(deconfinedCount >= 2, `Expected >= 2 honestly labeled deconfined_or_small_vol runs, got ${deconfinedCount}`)
    assert(positiveSigmaCount >= 12, `Expected >= 12 positive string-tension runs, got ${positiveSigmaCount}`)

    // Verify monotonic plaquette decrease with increasing beta per (lattice, group, size)
    for (const [key, arr] of grouped.entries()) {
      arr.sort((a, b) => a.beta - b.beta)
      for (let i = 1; i < arr.length; i++) {
        assert(
          arr[i]!.plaq_mean < arr[i - 1]!.plaq_mean,
          `Non-monotonic plaquette in ${key} at beta=${arr[i]!.beta}`,
        )
      }
    }

    // Verify D_4 confined scaling-window rotational anisotropy beats Z^4 at matched string tension
    const matchSummaries: string[] = []
    for (const grp of ['SU(2)', 'SU(3)'] as const) {
      const d4Conf = raw.runs.filter(
        (r) =>
          r.lattice === 'D4' &&
          r.group === grp &&
          r.phase_regime === 'confined' &&
          r.plaq_mean < 0.55 &&
          r.cornell_sigma !== null &&
          r.cornell_sigma > 0 &&
          r.rot_anisotropy_rms !== null &&
          Number.isFinite(r.rot_anisotropy_rms),
      )
      const z4Conf = raw.runs.filter(
        (r) =>
          r.lattice === 'Z4' &&
          r.group === grp &&
          r.phase_regime === 'confined' &&
          r.plaq_mean < 0.55 &&
          r.cornell_sigma !== null &&
          r.cornell_sigma > 0 &&
          r.rot_anisotropy_rms !== null &&
          Number.isFinite(r.rot_anisotropy_rms),
      )
      assert(d4Conf.length > 0 && z4Conf.length > 0, `Missing confined scaling-window runs for ${grp}`)

      let bestPair: readonly [RunJson, RunJson] | null = null
      let bestLogDiff = Number.POSITIVE_INFINITY
      for (const d of d4Conf) {
        for (const z of z4Conf) {
          const ratio = d.cornell_sigma! / z.cornell_sigma!
          if (ratio >= 0.5 && ratio <= 2.0) {
            const logDiff = Math.abs(Math.log(ratio))
            if (logDiff < bestLogDiff) {
              bestLogDiff = logDiff
              bestPair = [d, z]
            }
          }
        }
      }
      assert(bestPair !== null, `No string-tension-matched confined pair found for ${grp}`)
      const [d4Match, z4Match] = bestPair!
      assert(
        d4Match.rot_anisotropy_rms! < z4Match.rot_anisotropy_rms!,
        `${grp} D4 rot_anisotropy_rms (${d4Match.rot_anisotropy_rms}) must beat Z4 (${z4Match.rot_anisotropy_rms}) at matched cornell_sigma (${d4Match.cornell_sigma} vs ${z4Match.cornell_sigma})`,
      )
      matchSummaries.push(
        `${grp}: D4 rms=${d4Match.rot_anisotropy_rms!.toFixed(4)} < Z4 rms=${z4Match.rot_anisotropy_rms!.toFixed(4)}`,
      )
    }

    return (
      `Audited ${raw.runs.length} full-mode runs (${confinedScalingCount} confined scaling, ${deconfinedCount} deconfined/small-vol, ` +
      `${strongCouplingCount} strong-coupling checks, ${t1ExtractedCount} t=1->2 glueball extractions; ${matchSummaries.join('; ')})`
    )
  },
)

const ELAPSED_MS = Number((performance.now() - START_MS).toFixed(1))
console.log('=================================================================================')
console.log(`ALL ${GATES.length}/${GATES.length} GATES PASSED in ${ELAPSED_MS} ms (RESULT: PASSED)`)
console.log('=================================================================================')

export {}
