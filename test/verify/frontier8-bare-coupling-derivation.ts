// =================================================================================================
// PHASE 8 FRONTIER 3 (F-2) VERIFICATION SUITE:
//   Exact 4D D_4 Lattice Perturbation Theory, Tadpole Improvement, 2-Loop RG Sensitivity,
//   and First-Principles Look-Elsewhere Audit of 1/g_0^2 = 5.016
// =================================================================================================
//
// Node built-ins only (ZERO external package dependencies), strictly deterministic (no Math.random),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// fast (< 5 s, < 128 MB RSS), fail-closed assertions, ending with `export {}`.
//
// HONEST EPISTEMIC SCOPE LEDGER (Tier A / Tier B / Tier C):
//   - Tier A (Exact discrete lattice perturbation theory & algebraic identities):
//       F8-UV1: 4D Z^4 and D_4 Brillouin-zone tadpole integration (S_4 + parity reduction verified
//               against unreduced N = 8 sum, Richardson convergence to textbook I_tad(Z^4) =
//               0.154933390231, 15-digit Schwinger-parameter Bessel cross-check, exact D_4
//               coercivity L_{D_4}(p) >= (1/2) L_{Z^4}(p) >= (2/pi^2) |p|^2 on [-pi/2, pi/2]^4).
//       F8-UV2 (Tier A part): First-principles 4D 24-cell Wigner-Seitz computation of
//               Delta F_0(D_4, Z^4) = +1.91834 (upgrading Celmaster 1982 from literature input to
//               direct BZ computation), smooth massive cross-check, exact Z^4 Dashen-Gross
//               benchmark (Lambda_MS/Lambda_{Z^4,W} = 28.809), and exact Lambda_MS algebra.
//       F8-UV3 (Tier A part): Exact D_4 triangular plaquette tadpole k_p(D_4) = 11/32 and exact
//               Lepage-Mackenzie mean-field rescaling (1/g_MF^2 = u_0^3 / g_0^2 on D_4 triangles
//               vs u_0^4 / g_0^2 on Z^4 squares; SO(10) shift 99/64 = 1.546875 moving
//               5.016 -> 3.469125).
//   - Tier B (Scalar-bubble + exact plaquette-tadpole matching estimates & 2-loop RG running):
//       F8-UV2 (Tier B part): D_4 Yang-Mills Lambda-ratio estimates (Lambda_MS/Lambda_{D_4,W} ~
//               19.3425, Lambda_{D_4,W}/Lambda_{Z^4,W} ~ 1.4894). Non-universal 1-loop D_4
//               gluon/ghost vertex and BCH/Villain integrals are approximated from Z^4 shifted by
//               exact first-principles Delta F_0 and exact k_p(D_4) = 11/32 plaquette tadpoles.
//       F8-UV3 (Tier B part): 4-action D_4 SO(10) matching spread estimate (~21.7%, Wilson vs
//               Villain vs Manton vs Noncompact), under the same scalar-bubble + exact plaquette-
//               tadpole approximation.
//       F8-UV4: Exact 2-loop SO(10) -> Pati-Salam -> SM RG running from 1/g_0^2 = 5.016 down to
//               M_Z (recovering alpha_EM^-1(M_Z) = 127.951 within tight precision), exact +/-1%
//               exponential UV-scale sensitivity, and unification triangle closure.
//       F8-UV6: Fail-closed ingestion and numerical cross-check of the full N=128 Rust artifact
//               `code/compute/frontiers/bare-coupling-rust/results-full.json` (resolved via
//               `import.meta.url`), certifying I_tad, Delta F_0, aligned 2-loop SO(10) matching
//               constants (< 1e-5), and K<=4 look-elsewhere statistics.
//   - Tier A/C (Strict look-elsewhere null control & honest verdict):
//       F8-UV5: Exhaustive {3,4,3,4} / 24-cell invariant scan (K <= 4) with deterministic null
//               control across 500 targets in [1, 10]: >95% of arbitrary targets are matched
//               within 0.1% at K <= 4 (100% within 0.5%). Honest verdict: 1/g_0^2 = 5.016 is
//               scheme-dependent and fails the look-elsewhere test as a pure-number coincidence;
//               predicting alpha_EM(M_Z) uniquely reduces to ONE dynamical UV matching constant
//               1/g_0^2(D_4) + Delta_1(D_4).
// =================================================================================================

import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const RUST_RESULTS_PATH = resolve(
  THIS_DIR,
  '../../code/compute/frontiers/bare-coupling-rust/results-full.json',
)

const START_MS = performance.now()
const PI = Math.PI
const SQRT2 = Math.SQRT2
const SQRT3 = Math.sqrt(3)
const LN2 = Math.LN2

const I_TAD_Z4_REF = 0.15493339023106021
const C_DG_Z4 = 0.16995599
const CELMASTER_DELTA_F0_REF = 1.91834
const INV_G0_SQ_TARGET = 5.016

type EpistemicTier = 'Tier A' | 'Tier B' | 'Tier C' | 'Tier A/B' | 'Tier A/C' | 'Budget'

type GateRow = {
  readonly id: string
  readonly tier: EpistemicTier
  readonly name: string
  readonly passed: boolean
  readonly detail: string
}

const GATES: GateRow[] = []

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`)
  }
}

function recordGate(
  id: string,
  tier: EpistemicTier,
  name: string,
  passed: boolean,
  detail: string,
): void {
  GATES.push({ id, tier, name, passed, detail })
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id} (${tier}): ${name}`)
  console.log(`       ${detail}`)
  assert(passed, `Gate ${id} failed: ${detail}`)
}

// =================================================================================================
// 1. EXACT 4D BRILLOUIN-ZONE INTEGRATORS (Z^4 & D_4) + RICHARDSON & SCHWINGER CROSS-CHECKS
// =================================================================================================

function permMult4(a: number, b: number, c: number, d: number): number {
  const eq01 = a === b
  const eq12 = b === c
  const eq23 = c === d
  if (eq01 && eq12 && eq23) return 1
  if ((eq01 && eq12) || (eq12 && eq23)) return 4
  if (eq01 && eq23) return 6
  if (eq01 || eq12 || eq23) return 12
  return 24
}

function parityMult(i: number, half: number): number {
  return i === 0 || i === half ? 1 : 2
}

type BzGridResult = {
  readonly n: number
  readonly iTadZ4: number
  readonly iTadD4Bz: number
  readonly iTadD4Coord: number
  readonly iTadD4Vol1: number
  readonly deltaF0WsCoord: number
  readonly deltaF0WsVol1: number
  readonly deltaF0WsNn1: number
  readonly weightErr: number
}

function integrateBzS4(n: number): BzGridResult {
  assert(n >= 4 && n % 2 === 0, `Grid size N must be even and >= 4, got ${n}`)
  const half = n / 2
  const cosTab = new Float64Array(half + 1)
  const multTab = new Float64Array(half + 1)
  for (let i = 0; i <= half; i++) {
    cosTab[i] = Math.cos((2 * PI * i) / n)
    multTab[i] = parityMult(i, half)
  }

  let sumZ4 = 0
  let sumD4 = 0
  let sumDf0 = 0
  let sumW = 0

  for (let i0 = 0; i0 <= half; i0++) {
    const c0 = cosTab[i0]!
    const m0 = multTab[i0]!
    for (let i1 = i0; i1 <= half; i1++) {
      const c1 = cosTab[i1]!
      const m01 = m0 * multTab[i1]!
      const c01Sum = c0 + c1
      const c01Prod = c0 * c1
      const i01 = i0 + i1
      for (let i2 = i1; i2 <= half; i2++) {
        const c2 = cosTab[i2]!
        const m012 = m01 * multTab[i2]!
        const c012Sum = c01Sum + c2
        const pair012 = c01Prod + c01Sum * c2
        const i012 = i01 + i2
        for (let i3 = i2; i3 <= half; i3++) {
          const c3 = cosTab[i3]!
          const w = m012 * multTab[i3]! * permMult4(i0, i1, i2, i3)
          sumW += w

          const lapZ4 = 8 - 2 * (c012Sum + c3)
          const lapD4 = 4 - (2 / 3) * (pair012 + c012Sum * c3)

          const isOrigin = i0 === 0 && i1 === 0 && i2 === 0 && i3 === 0
          const isPiCorner = i0 === half && i1 === half && i2 === half && i3 === half

          if (!isOrigin) {
            sumZ4 += w / lapZ4
          }
          if (!isOrigin && !isPiCorner) {
            sumD4 += w / lapD4
          }
          if (!isOrigin) {
            const manhattan = i012 + i3
            const invZ4Sq = 1 / (lapZ4 * lapZ4)
            if (manhattan < n) {
              sumDf0 += w * (1 / (lapD4 * lapD4) - invZ4Sq)
            } else if (manhattan === n) {
              sumDf0 += w * (0.5 / (lapD4 * lapD4) - invZ4Sq)
            } else {
              sumDf0 -= w * invZ4Sq
            }
          }
        }
      }
    }
  }

  const n4 = n * n * n * n
  const iTadZ4 = sumZ4 / n4
  const iTadD4Bz = sumD4 / n4
  const iTadD4Coord = 0.5 * iTadD4Bz
  const iTadD4Vol1 = iTadD4Bz / SQRT2
  const deltaF0WsCoord = 16 * PI * PI * (sumDf0 / n4)
  return {
    n,
    iTadZ4,
    iTadD4Bz,
    iTadD4Coord,
    iTadD4Vol1,
    deltaF0WsCoord,
    deltaF0WsVol1: deltaF0WsCoord + 0.5 * LN2,
    deltaF0WsNn1: deltaF0WsCoord + LN2,
    weightErr: Math.abs(sumW - n4),
  }
}

function directFullGridCheck(n: number): { readonly z4: number; readonly d4: number } {
  const cosTab = new Float64Array(n)
  for (let i = 0; i < n; i++) cosTab[i] = Math.cos((2 * PI * i) / n)
  const half = n / 2
  let sumZ4 = 0
  let sumD4 = 0
  for (let i0 = 0; i0 < n; i0++) {
    const c0 = cosTab[i0]!
    for (let i1 = 0; i1 < n; i1++) {
      const c1 = cosTab[i1]!
      for (let i2 = 0; i2 < n; i2++) {
        const c2 = cosTab[i2]!
        for (let i3 = 0; i3 < n; i3++) {
          const c3 = cosTab[i3]!
          const isZero = i0 === 0 && i1 === 0 && i2 === 0 && i3 === 0
          const isPi = i0 === half && i1 === half && i2 === half && i3 === half
          if (!isZero) sumZ4 += 1 / (8 - 2 * (c0 + c1 + c2 + c3))
          if (!isZero && !isPi) {
            const pair = c0 * c1 + c0 * c2 + c0 * c3 + c1 * c2 + c1 * c3 + c2 * c3
            sumD4 += 1 / (4 - (2 / 3) * pair)
          }
        }
      }
    }
  }
  const n4 = n * n * n * n
  return { z4: sumZ4 / n4, d4: sumD4 / n4 }
}

function smoothMassiveDeltaF0(n: number, m2: number): number {
  const half = n / 2
  const cosTab = new Float64Array(half + 1)
  const multTab = new Float64Array(half + 1)
  for (let i = 0; i <= half; i++) {
    cosTab[i] = Math.cos((2 * PI * i) / n)
    multTab[i] = parityMult(i, half)
  }
  let acc = 0
  for (let i0 = 0; i0 <= half; i0++) {
    const c0 = cosTab[i0]!
    const m0 = multTab[i0]!
    for (let i1 = i0; i1 <= half; i1++) {
      const c1 = cosTab[i1]!
      const m01 = m0 * multTab[i1]!
      const c01Sum = c0 + c1
      const c01Prod = c0 * c1
      for (let i2 = i1; i2 <= half; i2++) {
        const c2 = cosTab[i2]!
        const m012 = m01 * multTab[i2]!
        const c012Sum = c01Sum + c2
        const pair012 = c01Prod + c01Sum * c2
        for (let i3 = i2; i3 <= half; i3++) {
          const c3 = cosTab[i3]!
          const w = m012 * multTab[i3]! * permMult4(i0, i1, i2, i3)
          const lz = 8 - 2 * (c012Sum + c3) + m2
          const ld = 4 - (2 / 3) * (pair012 + c012Sum * c3) + m2
          acc += w * (0.5 / (ld * ld) - 1 / (lz * lz))
        }
      }
    }
  }
  const n4 = n * n * n * n
  return 16 * PI * PI * (acc / n4)
}

function richardsonH2(points: readonly (readonly [number, number])[]): number {
  const k = points.length
  const xs = points.map(([n]) => 1 / (n * n))
  const tab = points.map(([, y]) => y)
  for (let m = 1; m < k; m++) {
    for (let i = k - 1; i >= m; i--) {
      tab[i] = (xs[i - m]! * tab[i]! - xs[i]! * tab[i - 1]!) / (xs[i - m]! - xs[i]!)
    }
  }
  return tab[k - 1]!
}

function besselI0ExpScaled(x: number): number {
  if (x < 18) {
    const h2 = 0.25 * x * x
    let term = 1
    let sum = 1
    for (let k = 1; k <= 60; k++) {
      term *= h2 / (k * k)
      sum += term
      if (term < 1e-17 * sum) break
    }
    return Math.exp(-x) * sum
  }
  const inv8x = 1 / (8 * x)
  let term = 1
  let sum = 1
  for (let k = 1; k <= 14; k++) {
    const odd = 2 * k - 1
    term *= (odd * odd * inv8x) / k
    sum += term
  }
  return sum / Math.sqrt(2 * PI * x)
}

function schwingerITadZ4(): number {
  const steps = 2000
  const du = 1 / steps
  let sum = 0
  for (let i = 0; i < steps; i++) {
    const u = i * du
    const omu = 1 - u
    let f = 1
    if (i > 0) {
      const t = u / omu
      const b = besselI0ExpScaled(2 * t)
      f = (b * b * b * b) / (omu * omu)
    }
    const coeff = i === 0 ? 1 : i % 2 === 1 ? 4 : 2
    sum += coeff * f
  }
  sum += 1 / (16 * PI * PI)
  return (sum * du) / 3
}

// =================================================================================================
// 2. 2-LOOP SO(10) -> PATI-SALAM -> SM RG RUNNING & SCALE SENSITIVITY
// =================================================================================================

type Vec3 = readonly [number, number, number]

const M_Z = 91.1876
const ALPHA_EM_INV_MZ = 127.951
const SIN2_TW_MZ = 0.23122
const ALPHA_3_MZ = 0.118

const B1_SM: Vec3 = [41 / 10, -19 / 6, -7]
const B2_SM: readonly [Vec3, Vec3, Vec3] = [
  [199 / 50, 27 / 10, 44 / 5],
  [9 / 10, 35 / 6, 12],
  [11 / 10, 9 / 2, -26],
]
const B1_PS: Vec3 = [-23 / 3, -3, 11 / 3]
const B2_PS: readonly [Vec3, Vec3, Vec3] = [
  [643 / 6, 9 / 2, 153 / 2],
  [45 / 2, 8, 3],
  [765 / 2, 3, 584 / 3],
]

const matchSmToPs = (sm: Vec3): Vec3 => [sm[2], sm[1], (5 / 3) * sm[0] - (2 / 3) * sm[2]]
const matchPsToSm = (ps: Vec3): Vec3 => [(3 / 5) * ps[2] + (2 / 5) * ps[0], ps[1], ps[0]]

function rk4TwoLoop(
  y0: Vec3,
  dt: number,
  steps: number,
  b1: Vec3,
  b2: readonly [Vec3, Vec3, Vec3],
): Vec3 {
  const i2p = 1 / (2 * PI)
  const i8p2 = 1 / (8 * PI * PI)
  const rhs = (y: Vec3): Vec3 => {
    const a0 = 1 / y[0]
    const a1 = 1 / y[1]
    const a2 = 1 / y[2]
    return [
      -b1[0] * i2p - (b2[0][0] * a0 + b2[0][1] * a1 + b2[0][2] * a2) * i8p2,
      -b1[1] * i2p - (b2[1][0] * a0 + b2[1][1] * a1 + b2[1][2] * a2) * i8p2,
      -b1[2] * i2p - (b2[2][0] * a0 + b2[2][1] * a1 + b2[2][2] * a2) * i8p2,
    ]
  }
  const h = dt / steps
  let y: Vec3 = [y0[0], y0[1], y0[2]]
  for (let s = 0; s < steps; s++) {
    const k1 = rhs(y)
    const k2 = rhs([y[0] + 0.5 * h * k1[0], y[1] + 0.5 * h * k1[1], y[2] + 0.5 * h * k1[2]])
    const k3 = rhs([y[0] + 0.5 * h * k2[0], y[1] + 0.5 * h * k2[1], y[2] + 0.5 * h * k2[2]])
    const k4 = rhs([y[0] + h * k3[0], y[1] + h * k3[1], y[2] + h * k3[2]])
    y = [
      y[0] + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
      y[1] + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
      y[2] + (h / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]),
    ]
  }
  return y
}

function solveBaselinePS(): {
  readonly tPs: number
  readonly tGut: number
  readonly mPsGeV: number
  readonly mGutGeV: number
  readonly alphaGutInv: number
  readonly residual: number
} {
  const yMz: Vec3 = [
    (3 / 5) * ALPHA_EM_INV_MZ * (1 - SIN2_TW_MZ),
    ALPHA_EM_INV_MZ * SIN2_TW_MZ,
    1 / ALPHA_3_MZ,
  ]
  const evalUp = (tPs: number, tGut: number, steps: number) => {
    const smPs = rk4TwoLoop(yMz, tPs, steps, B1_SM, B2_SM)
    const psGut = rk4TwoLoop(matchSmToPs(smPs), tGut - tPs, steps, B1_PS, B2_PS)
    return { psGut, f0: psGut[1] - psGut[0], f1: psGut[2] - psGut[0] }
  }
  let tPs = 21.18
  let tGut = 32.1
  for (let it = 0; it < 20; it++) {
    const steps = 400
    const cur = evalUp(tPs, tGut, steps)
    if (Math.max(Math.abs(cur.f0), Math.abs(cur.f1)) < 1e-13) break
    const eps = 1e-6
    const p1 = evalUp(tPs + eps, tGut, steps)
    const p2 = evalUp(tPs, tGut + eps, steps)
    const j00 = (p1.f0 - cur.f0) / eps
    const j10 = (p1.f1 - cur.f1) / eps
    const j01 = (p2.f0 - cur.f0) / eps
    const j11 = (p2.f1 - cur.f1) / eps
    const det = j00 * j11 - j01 * j10
    tPs -= (j11 * cur.f0 - j01 * cur.f1) / det
    tGut -= (-j10 * cur.f0 + j00 * cur.f1) / det
  }
  const fin = evalUp(tPs, tGut, 400)
  const alphaGutInv = (fin.psGut[0] + fin.psGut[1] + fin.psGut[2]) / 3
  const residual = Math.max(
    Math.abs(fin.psGut[0] - alphaGutInv),
    Math.abs(fin.psGut[1] - alphaGutInv),
    Math.abs(fin.psGut[2] - alphaGutInv),
  )
  return {
    tPs,
    tGut,
    mPsGeV: M_Z * Math.exp(tPs),
    mGutGeV: M_Z * Math.exp(tGut),
    alphaGutInv,
    residual,
  }
}

// =================================================================================================
// 3. EXHAUSTIVE {3,4,3,4} GEOMETRIC-INVARIANT SCAN (K <= 4) & LOOK-ELSEWHERE NULL CALIBRATION
// =================================================================================================

type ExprEntry = {
  readonly value: number
  readonly k: number
  readonly formula: string
}

function solvePerronLambda1(): number {
  let x = 18.28
  for (let i = 0; i < 40; i++) {
    const f = ((x - 21) * x + 51) * x - 23
    const df = (3 * x - 42) * x + 51
    x -= f / df
  }
  return x
}

function dedupEntries(items: ExprEntry[]): ExprEntry[] {
  items.sort((a, b) => a.value - b.value)
  const out: ExprEntry[] = []
  for (const e of items) {
    const last = out[out.length - 1]
    if (last !== undefined) {
      const scale = Math.max(1, Math.abs(last.value))
      if (Math.abs(e.value - last.value) <= 1e-11 * scale) {
        if (e.k < last.k || (e.k === last.k && e.formula.length < last.formula.length)) {
          out[out.length - 1] = e
        }
        continue
      }
    }
    out.push(e)
  }
  return out
}

function enumerateGeometricInvariants(
  iTadD4Bz: number,
  iTadD4Coord: number,
  iTadD4Vol1: number,
  iTadZ4: number,
  maxK: number,
): ExprEntry[] {
  const atoms: readonly (readonly [number, string])[] = [
    [2, 'c_kin(D4)=2'],
    [3, '3'],
    [4, '4'],
    [6, '6'],
    [8, '8'],
    [12, '12'],
    [13, 'D*=13'],
    [24, '24'],
    [32, '32'],
    [48, '48'],
    [96, '96'],
    [1152, '|W(F4)|'],
    [PI, 'pi'],
    [SQRT2, 'sqrt(2)'],
    [SQRT3, 'sqrt(3)'],
    [LN2, 'ln(2)'],
    [Math.log(3), 'ln(3)'],
    [iTadD4Bz, 'I_tad_BZ(D4)'],
    [iTadD4Coord, 'I_tad_coord(D4)'],
    [iTadD4Vol1, 'I_tad_vol1(D4)'],
    [iTadZ4, 'I_tad(Z4)'],
    [solvePerronLambda1(), 'lambda_1'],
  ]

  const levels: ExprEntry[][] = Array.from({ length: maxK + 1 }, () => [])
  for (const [v, name] of atoms) {
    levels[1]!.push({ value: v, k: 1, formula: name })
  }

  const pushValid = (buf: ExprEntry[], value: number, k: number, formula: string): void => {
    if (Number.isFinite(value) && value > 1e-6 && value < 1e6) {
      buf.push({ value, k, formula })
    }
  }

  for (let k = 2; k <= maxK; k++) {
    const next: ExprEntry[] = []
    for (const e of levels[k - 1]!) {
      const v = e.value
      pushValid(next, 1 / v, k, `(1/${e.formula})`)
      pushValid(next, Math.sqrt(v), k, `sqrt(${e.formula})`)
      pushValid(next, v * v, k, `(${e.formula})^2`)
      if (v > 1 + 1e-9) pushValid(next, Math.log(v), k, `ln(${e.formula})`)
      if (v < 13) pushValid(next, Math.exp(v), k, `exp(${e.formula})`)
    }
    for (let k1 = 1; k1 < k; k1++) {
      const k2 = k - 1 - k1
      if (k2 < k1 || k2 === 0) continue
      const same = k1 === k2
      const L1 = levels[k1]!
      const L2 = levels[k2]!
      for (let i = 0; i < L1.length; i++) {
        const a = L1[i]!
        const j0 = same ? i : 0
        for (let j = j0; j < L2.length; j++) {
          const b = L2[j]!
          pushValid(next, a.value + b.value, k, `(${a.formula}+${b.formula})`)
          if (a.value > b.value + 1e-9) {
            pushValid(next, a.value - b.value, k, `(${a.formula}-${b.formula})`)
          } else if (b.value > a.value + 1e-9) {
            pushValid(next, b.value - a.value, k, `(${b.formula}-${a.formula})`)
          }
          pushValid(next, a.value * b.value, k, `(${a.formula}*${b.formula})`)
          pushValid(next, a.value / b.value, k, `(${a.formula}/${b.formula})`)
          if (!same || Math.abs(a.value - b.value) > 1e-12) {
            pushValid(next, b.value / a.value, k, `(${b.formula}/${a.formula})`)
          }
        }
      }
    }
    levels[k] = dedupEntries(next)
  }

  const all: ExprEntry[] = []
  for (let k = 1; k <= maxK; k++) all.push(...levels[k]!)
  return dedupEntries(all)
}

function nearestIndexAndRel(sortedVals: readonly number[], target: number): { readonly idx: number; readonly rel: number } {
  let lo = 0
  let hi = sortedVals.length
  while (lo < hi) {
    const mid = (lo + hi) >>> 1
    if (sortedVals[mid]! < target) lo = mid + 1
    else hi = mid
  }
  let bestIdx = 0
  let bestRel = Infinity
  for (const cand of [Math.max(0, lo - 1), Math.min(sortedVals.length - 1, lo)]) {
    const rel = Math.abs(sortedVals[cand]! - target) / target
    if (rel < bestRel) {
      bestRel = rel
      bestIdx = cand
    }
  }
  return { idx: bestIdx, rel: bestRel }
}

function coveredFraction(sortedVals: readonly number[], lo: number, hi: number, relTol: number): number {
  const segs: [number, number][] = []
  for (const v of sortedVals) {
    const a = Math.max(lo, v * (1 - relTol))
    const b = Math.min(hi, v * (1 + relTol))
    if (b > a) segs.push([a, b])
  }
  if (segs.length === 0) return 0
  segs.sort((x, y) => x[0] - y[0])
  let tot = 0
  let curA = segs[0]![0]
  let curB = segs[0]![1]
  for (let i = 1; i < segs.length; i++) {
    const [a, b] = segs[i]!
    if (a <= curB) {
      if (b > curB) curB = b
    } else {
      tot += curB - curA
      curA = a
      curB = b
    }
  }
  tot += curB - curA
  return tot / (hi - lo)
}

// =================================================================================================
// 4. RUN ALL 6 GATES
// =================================================================================================

function main(): void {
  console.log('=================================================================================')
  console.log('PHASE 8 FRONTIER 3 (F-2): 4D D_4 LATTICE PERTURBATION & BARE COUPLING AUDIT')
  console.log('=================================================================================\n')

  // --- Gate F8-UV1: 4D Z^4 and D_4 tadpole integration, Richardson convergence & coercivity ---
  const dir8 = directFullGridCheck(8)
  const sym8 = integrateBzS4(8)
  const symErrZ4 = Math.abs(dir8.z4 - sym8.iTadZ4)
  const symErrD4 = Math.abs(dir8.d4 - sym8.iTadD4Bz)

  const g12 = integrateBzS4(12)
  const g16 = integrateBzS4(16)
  const g24 = integrateBzS4(24)

  const iTadZ4Rich = richardsonH2([
    [g12.n, g12.iTadZ4],
    [g16.n, g16.iTadZ4],
    [g24.n, g24.iTadZ4],
  ])
  const iTadD4BzRich = richardsonH2([
    [g12.n, g12.iTadD4Bz],
    [g16.n, g16.iTadD4Bz],
    [g24.n, g24.iTadD4Bz],
  ])
  const iTadD4CoordRich = 0.5 * iTadD4BzRich
  const iTadD4Vol1Rich = iTadD4BzRich / SQRT2
  const iTadZ4Schwinger = schwingerITadZ4()

  const errZ4Rich = Math.abs(iTadZ4Rich - I_TAD_Z4_REF)
  const errZ4Schw = Math.abs(iTadZ4Schwinger - I_TAD_Z4_REF)

  // Verify exact coercivity bound (2/pi^2) |p|^2 <= (1/2) L_{Z^4}(p) <= L_{D_4}(p) <= 16/3 on [-pi/2, pi/2]^4
  let minCoercMargin = Infinity
  let maxD4Lap = 0
  const sampleCoords = [-PI / 2, -PI / 3, -PI / 6, 0, PI / 7, PI / 4, PI / 2] as const
  for (const p0 of sampleCoords) {
    for (const p1 of sampleCoords) {
      for (const p2 of sampleCoords) {
        for (const p3 of sampleCoords) {
          const c0 = Math.cos(p0)
          const c1 = Math.cos(p1)
          const c2 = Math.cos(p2)
          const c3 = Math.cos(p3)
          const lZ4 = 8 - 2 * (c0 + c1 + c2 + c3)
          const lD4 = 4 - (2 / 3) * (c0 * c1 + c0 * c2 + c0 * c3 + c1 * c2 + c1 * c3 + c2 * c3)
          const p2Norm = p0 * p0 + p1 * p1 + p2 * p2 + p3 * p3
          const jLower = (2 / (PI * PI)) * p2Norm
          minCoercMargin = Math.min(minCoercMargin, 0.5 * lZ4 - jLower, lD4 - 0.5 * lZ4)
          if (lD4 > maxD4Lap) maxD4Lap = lD4
        }
      }
    }
  }

  recordGate(
    'F8-UV1',
    'Tier A',
    '4D Z^4 & D_4 tadpole integrals, Schwinger cross-check & coercivity envelope',
    symErrZ4 < 1e-13 &&
      symErrD4 < 1e-13 &&
      g24.weightErr < 1e-9 &&
      errZ4Rich < 1e-6 &&
      errZ4Schw < 1e-13 &&
      iTadD4BzRich > 0.276 &&
      iTadD4BzRich < 0.277 &&
      minCoercMargin >= -1e-14 &&
      maxD4Lap <= 16 / 3 + 1e-12,
    `I_tad(Z^4) Rich=${iTadZ4Rich.toFixed(12)} (err=${errZ4Rich.toExponential(2)}), Schw=${iTadZ4Schwinger.toFixed(15)} (err=${errZ4Schw.toExponential(2)}); ` +
      `I_tad(D_4) BZ=${iTadD4BzRich.toFixed(9)}, coord=${iTadD4CoordRich.toFixed(9)}, vol1=${iTadD4Vol1Rich.toFixed(9)}; coercMargin=${minCoercMargin.toExponential(2)}`,
  )

  // --- Gate F8-UV2: Tier A Delta F_0(D_4, Z^4) + Tier B D_4 scalar-bubble/tadpole Lambda-ratio estimates ---
  const deltaF0CoordRich = richardsonH2([
    [g12.n, g12.deltaF0WsCoord],
    [g16.n, g16.deltaF0WsCoord],
    [g24.n, g24.deltaF0WsCoord],
  ])
  const deltaF0Vol1Rich = deltaF0CoordRich + 0.5 * LN2
  const deltaF0DiffRef = Math.abs(deltaF0Vol1Rich - CELMASTER_DELTA_F0_REF)

  // Independent smooth massive cross-check at N = 16
  const df0m1 = smoothMassiveDeltaF0(16, 0.24 * 0.24)
  const df0m2 = smoothMassiveDeltaF0(16, 0.16 * 0.16)
  const df0MassExtrapCoord = (0.24 * 0.24 * df0m2 - 0.16 * 0.16 * df0m1) / (0.24 * 0.24 - 0.16 * 0.16)
  const df0MassExtrapVol1 = df0MassExtrapCoord + 0.5 * LN2

  // Pure SU(3): Z^4 Dashen-Gross benchmark (exact) + D_4 Tier B scalar-bubble + exact k_p=11/32
  // plaquette-tadpole matching estimate (non-universal 1-loop D_4 gluon/ghost vertex and
  // BCH/Villain integrals approximated from Z^4 shifted by exact Delta F_0 and k_p(D_4) = 11/32).
  const b0Su3 = (11 * 3) / (48 * PI * PI)
  const cLoopZ4 = C_DG_Z4 - 0.125
  const cWilsonZ4Su3 = 0.25 * (4 / 3) - 3 / 24 + (cLoopZ4 + 1 / 24) * 3
  const cLoopD4 = cLoopZ4 - (11 / (48 * PI * PI)) * deltaF0Vol1Rich
  const cWilsonD4Su3 = (11 / 32) * (4 / 3) - (11 / 192) * 3 + (cLoopD4 + 1 / 24) * 3
  const lamMsOverZ4 = Math.exp(cWilsonZ4Su3 / (2 * b0Su3))
  const lamMsOverD4 = Math.exp(cWilsonD4Su3 / (2 * b0Su3))
  const lamD4OverZ4 = lamMsOverZ4 / lamMsOverD4
  const lamD4OverZ4Direct = Math.exp((cWilsonZ4Su3 - cWilsonD4Su3) / (2 * b0Su3))
  const lamInvarianceErr = Math.abs(lamD4OverZ4 - lamD4OverZ4Direct)

  recordGate(
    'F8-UV2',
    'Tier A/B',
    'Tier A 24-cell Delta F_0(D_4,Z^4) & Tier B D_4 scalar-bubble + plaquette-tadpole Lambda-ratio estimates',
    deltaF0DiffRef < 2e-5 &&
      Math.abs(df0MassExtrapVol1 - deltaF0Vol1Rich) < 0.03 &&
      Math.abs(lamMsOverZ4 - 28.8093) < 1e-3 &&
      lamMsOverD4 > 19.3 &&
      lamMsOverD4 < 19.4 &&
      lamD4OverZ4 > 1.48 &&
      lamD4OverZ4 < 1.50 &&
      lamInvarianceErr < 1e-13,
    `Tier A Delta F_0^{vol=1}(D_4,Z^4)=${deltaF0Vol1Rich.toFixed(6)} vs Celmaster ${CELMASTER_DELTA_F0_REF} (diff=${deltaF0DiffRef.toExponential(2)}, massive=${df0MassExtrapVol1.toFixed(4)}); ` +
      `SU(3) Z^4 exact Lambda_MS/Lambda_{Z^4}=${lamMsOverZ4.toFixed(4)}; Tier B D_4 estimate: Lambda_MS/Lambda_{D_4}=${lamMsOverD4.toFixed(4)}, Lambda_{D_4}/Lambda_{Z^4}=${lamD4OverZ4.toFixed(4)}`,
  )

  // --- Gate F8-UV3: Tier A Lepage-Mackenzie u_0^3 vs u_0^4 & k_p=11/32; Tier B 4-action D_4 matching estimates ---
  const psBase = solveBaselinePS()
  const invGMsGut = psBase.alphaGutInv / (4 * PI)
  // Tier B scalar-bubble + exact plaquette-tadpole SO(10) matching estimates across 4 actions on D_4
  const cSo10Wilson = (11 / 32) * 4.5 - (11 / 192) * 8 + (cLoopD4 + 1 / 24) * 8
  const cSo10Villain = (cLoopD4 + 1 / 24) * 8 + (2 * 8) / 24
  const cSo10Manton = (cLoopD4 + 1 / 24) * 8
  const cSo10Noncomp = cLoopD4 * 8

  const invG0Wilson = invGMsGut + cSo10Wilson
  const invG0Villain = invGMsGut + cSo10Villain
  const invG0Manton = invGMsGut + cSo10Manton
  const invG0Noncomp = invGMsGut + cSo10Noncomp
  const schemeRelSpread = (invG0Wilson - invG0Manton) / invG0Wilson

  // Tier A exact 1-loop Lepage-Mackenzie mean-field shift at 1/g_0^2 = 5.016 for SO(10) (C_F = 9/2)
  const shiftD4Exact = (11 / 32) * 4.5 // 99/64 = 1.546875
  const shiftZ4Exact = 0.25 * 4.5 // 9/8 = 1.125
  const u0CubedD4 = 1 - shiftD4Exact / INV_G0_SQ_TARGET
  const u0D4 = Math.cbrt(u0CubedD4)
  const invGMfD4 = u0CubedD4 * INV_G0_SQ_TARGET
  const invGMfSqSameU0 = Math.pow(u0D4, 4) * INV_G0_SQ_TARGET
  const u0FourthZ4 = 1 - shiftZ4Exact / INV_G0_SQ_TARGET
  const invGMfZ4 = u0FourthZ4 * INV_G0_SQ_TARGET

  recordGate(
    'F8-UV3',
    'Tier A/B',
    'Tier A Lepage-Mackenzie u_0^3 vs u_0^4 & k_p=11/32; Tier B 4-action D_4 SO(10) matching spread estimate',
    u0D4 > 0 &&
      u0D4 < 1 &&
      invGMfSqSameU0 < invGMfD4 &&
      invGMfD4 < INV_G0_SQ_TARGET &&
      Math.abs(INV_G0_SQ_TARGET - invGMfD4 - 99 / 64) < 1e-12 &&
      Math.abs(invGMfD4 - 27753 / 8000) < 1e-12 &&
      Math.abs(invG0Wilson - 5.0163) < 1e-3 &&
      schemeRelSpread > 0.21 &&
      schemeRelSpread < 0.225,
    `Tier A D_4 u_0=${u0D4.toFixed(6)}: 1/g_MF^2(sq)=${invGMfSqSameU0.toFixed(4)} < 1/g_MF^2(tri)=${invGMfD4.toFixed(6)} < 1/g_0^2=${INV_G0_SQ_TARGET} (Z^4 MF=${invGMfZ4.toFixed(4)}); ` +
      `Tier B SO(10) D_4 matching estimate: W=${invG0Wilson.toFixed(4)}, V=${invG0Villain.toFixed(4)}, M=${invG0Manton.toFixed(4)}, NC=${invG0Noncomp.toFixed(4)} (${(schemeRelSpread * 100).toFixed(2)}%)`,
  )

  // --- Gate F8-UV4: 2-loop RG round-trip from 1/g_0^2 = 5.016 & +/-1% exponential scale sensitivity ---
  const alpha0Target = 4 * PI * INV_G0_SQ_TARGET
  const alphaGutFromTarget = alpha0Target - 4 * PI * cSo10Wilson
  const psAtPsDown = rk4TwoLoop(
    [alphaGutFromTarget, alphaGutFromTarget, alphaGutFromTarget],
    psBase.tPs - psBase.tGut,
    500,
    B1_PS,
    B2_PS,
  )
  const smAtMzDown = rk4TwoLoop(matchPsToSm(psAtPsDown), -psBase.tPs, 500, B1_SM, B2_SM)
  const alphaEmInvPred = (5 / 3) * smAtMzDown[0] + smAtMzDown[1]
  const sin2TwPred = smAtMzDown[1] / alphaEmInvPred
  const alphaEmRelErr = Math.abs(alphaEmInvPred - ALPHA_EM_INV_MZ) / ALPHA_EM_INV_MZ

  // Exact 1-loop +/-1% UV scale sensitivity for pure SO(10) (b_1 = -88/3, b_0 = b_1/(16 pi^2))
  const b0So10Pure = -(88 / 3) / (16 * PI * PI)
  const delta1Pct = INV_G0_SQ_TARGET * 0.01
  const scaleRatioPlus = Math.exp(-delta1Pct / (2 * b0So10Pure))
  const scaleRatioBand = Math.exp(-delta1Pct / b0So10Pure)
  const sin2TwTree = 1 / (5 / 3 + 1)

  recordGate(
    'F8-UV4',
    'Tier A/B',
    '2-loop RG running from 1/g_0^2 = 5.016, +/-1% UV scale sensitivity & triangle closure',
    psBase.residual < 1e-11 &&
      alpha0Target > 63.03 &&
      alpha0Target < 63.04 &&
      alphaEmRelErr < 3e-4 &&
      Math.abs(sin2TwPred - SIN2_TW_MZ) < 2e-4 &&
      Math.abs(sin2TwTree - 3 / 8) < 1e-15 &&
      scaleRatioPlus > 1.14 &&
      Math.abs(scaleRatioBand - scaleRatioPlus * scaleRatioPlus) < 1e-12,
    `alpha_0^-1=${alpha0Target.toFixed(4)} -> alpha_EM^-1(M_Z)=${alphaEmInvPred.toFixed(4)} (PDG ${ALPHA_EM_INV_MZ}, relErr=${(alphaEmRelErr * 100).toFixed(4)}%), ` +
      `sin^2 theta_W=${sin2TwPred.toFixed(5)} (tree=3/8); +/-1% shift in 1/g_0^2 shifts M_UV by ${scaleRatioPlus.toFixed(4)}x (band ${scaleRatioBand.toFixed(4)}x)`,
  )

  // --- Gate F8-UV5: Exhaustive {3,4,3,4} geometric invariant scan (K <= 4) + look-elsewhere null control ---
  const catalog = enumerateGeometricInvariants(
    iTadD4BzRich,
    iTadD4CoordRich,
    iTadD4Vol1Rich,
    iTadZ4Rich,
    4,
  )
  const winK4 = catalog.filter(e => e.value >= 0.95 && e.value <= 10.5)
  const valsK4 = winK4.map(e => e.value)
  const in1to10K4 = winK4.filter(e => e.value >= 1 && e.value <= 10).length
  const bestK4 = nearestIndexAndRel(valsK4, INV_G0_SQ_TARGET)
  const bestEntryK4 = winK4[bestK4.idx]!

  const nullN = 500
  let hit01 = 0
  let hit05 = 0
  let asClose = 0
  for (let m = 0; m < nullN; m++) {
    const t = 1 + (9 * (m + 0.5)) / nullN
    const { rel } = nearestIndexAndRel(valsK4, t)
    if (rel <= 0.001) hit01++
    if (rel <= 0.005) hit05++
    if (rel <= bestK4.rel) asClose++
  }
  const hitRate01 = hit01 / nullN
  const hitRate05 = hit05 / nullN
  const cov01 = coveredFraction(valsK4, 1, 10, 0.001)
  const cov05 = coveredFraction(valsK4, 1, 10, 0.005)
  const empPVal = asClose / nullN

  recordGate(
    'F8-UV5',
    'Tier A/C',
    'Exhaustive {3,4,3,4} K<=4 invariant scan & deterministic look-elsewhere null control',
    in1to10K4 > 3000 &&
      hitRate01 > 0.95 &&
      hitRate05 > 0.999 &&
      cov01 > 0.95 &&
      cov05 > 0.999 &&
      empPVal >= 0.01,
    `K<=4 catalog in [1,10]: ${in1to10K4} values; null hit rate: 0.1%=${(hitRate01 * 100).toFixed(1)}% (cov=${(cov01 * 100).toFixed(1)}%), ` +
      `0.5%=${(hitRate05 * 100).toFixed(1)}%; closest to 5.016 is ${bestEntryK4.formula}=${bestEntryK4.value.toFixed(6)} (rel=${bestK4.rel.toExponential(2)}, p_LEE=${empPVal.toFixed(3)}) -> NO non-coincidental pure-number derivation`,
  )

  // --- Gate F8-UV6: Fail-closed ingestion & audit of Rust N=128 artifact (resolved via import.meta.url) ---
  type RustResultsJson = {
    readonly mode: string
    readonly symmetry_self_check_n12: {
      readonly err_z4: number
      readonly err_d4: number
      readonly weight_err: number
    }
    readonly bz_grid_sequence: readonly { readonly n: number }[]
    readonly extrapolated_integrals: {
      readonly i_tad_z4_richardson: number
      readonly i_tad_z4_schwinger: number
      readonly i_tad_d4_bz_nn1: number
      readonly i_tad_d4_coord_v2: number
      readonly i_tad_d4_unit_vol_v1: number
      readonly delta_f0_unit_vol_d4_minus_z4: number
      readonly delta_f0_celmaster_abs_diff: number
    }
    readonly one_loop_matching_and_tadpole: {
      readonly alpha_gut_ms_inv: number
      readonly d4_matching_epistemic_tier: string
      readonly c_wilson_z4_su3: number
      readonly c_wilson_d4_su3: number
      readonly lambda_msbar_over_z4_su3: number
      readonly lambda_msbar_over_d4_su3: number
      readonly lambda_d4_over_z4_su3: number
      readonly so10_inv_g0_sq_wilson: number
      readonly so10_inv_g0_sq_villain: number
      readonly so10_inv_g0_sq_manton: number
      readonly so10_inv_g0_sq_noncompact: number
      readonly so10_scheme_rel_spread_wilson_vs_manton: number
      readonly lepage_mackenzie_d4_u0: number
      readonly lepage_mackenzie_d4_inv_g_mf_sq: number
      readonly lepage_mackenzie_z4_inv_g_mf_sq: number
    }
    readonly look_elsewhere_k3: {
      readonly catalog_in_window_1_to_10: number
      readonly null_hit_rate_0_5pct: number
    }
    readonly look_elsewhere_k4: {
      readonly catalog_in_window_1_to_10: number
      readonly null_hit_rate_0_1pct: number
      readonly null_hit_rate_0_5pct: number
      readonly measure_coverage_0_1pct: number
      readonly measure_coverage_0_5pct: number
      readonly best_formula_for_5_016: string
      readonly best_value: number
      readonly empirical_look_elsewhere_p_value: number
    }
    readonly epistemic_verdict: {
      readonly tier_a_exact: string
      readonly tier_b_matching_estimate: string
      readonly tier_c_honest_closure: string
    }
  }

  const rawRustJson = readFileSync(RUST_RESULTS_PATH, 'utf8')
  const rust = JSON.parse(rawRustJson) as RustResultsJson

  const maxRustGridN = rust.bz_grid_sequence.reduce((acc, g) => Math.max(acc, g.n), 0)
  const rustInt = rust.extrapolated_integrals
  const rustMatch = rust.one_loop_matching_and_tadpole
  const rustLee3 = rust.look_elsewhere_k3
  const rustLee4 = rust.look_elsewhere_k4

  const errRustITadZ4 = Math.abs(rustInt.i_tad_z4_richardson - I_TAD_Z4_REF)
  const errRustITadD4 = Math.abs(rustInt.i_tad_d4_bz_nn1 - iTadD4BzRich)
  const errRustDeltaF0 = Math.abs(rustInt.delta_f0_unit_vol_d4_minus_z4 - deltaF0Vol1Rich)
  const errRustAlphaGut = Math.abs(rustMatch.alpha_gut_ms_inv - psBase.alphaGutInv)
  const errRustSo10Max = Math.max(
    Math.abs(rustMatch.so10_inv_g0_sq_wilson - invG0Wilson),
    Math.abs(rustMatch.so10_inv_g0_sq_villain - invG0Villain),
    Math.abs(rustMatch.so10_inv_g0_sq_manton - invG0Manton),
    Math.abs(rustMatch.so10_inv_g0_sq_noncompact - invG0Noncomp),
  )
  const errRustSpread = Math.abs(
    rustMatch.so10_scheme_rel_spread_wilson_vs_manton - schemeRelSpread,
  )
  const errRustLamZ4 = Math.abs(rustMatch.lambda_msbar_over_z4_su3 - lamMsOverZ4)
  const errRustLamD4 = Math.abs(rustMatch.lambda_msbar_over_d4_su3 - lamMsOverD4)
  const errRustLamRatio = Math.abs(rustMatch.lambda_d4_over_z4_su3 - lamD4OverZ4)
  const errRustMfMax = Math.max(
    Math.abs(rustMatch.lepage_mackenzie_d4_u0 - u0D4),
    Math.abs(rustMatch.lepage_mackenzie_d4_inv_g_mf_sq - invGMfD4),
    Math.abs(rustMatch.lepage_mackenzie_z4_inv_g_mf_sq - invGMfZ4),
  )
  const rustLeeConsistent =
    rustLee4.catalog_in_window_1_to_10 === in1to10K4 &&
    rustLee4.best_formula_for_5_016 === bestEntryK4.formula &&
    Math.abs(rustLee4.best_value - bestEntryK4.value) < 1e-8 &&
    rustLee4.null_hit_rate_0_1pct > 0.95 &&
    rustLee4.null_hit_rate_0_5pct >= 0.999 &&
    Math.abs(rustLee4.measure_coverage_0_1pct - cov01) < 1e-4 &&
    Math.abs(rustLee4.measure_coverage_0_5pct - cov05) < 1e-4 &&
    rustLee4.empirical_look_elsewhere_p_value >= 0.01 &&
    rustLee3.catalog_in_window_1_to_10 > 300 &&
    rustLee3.null_hit_rate_0_5pct > 0.8

  const rustEpistemicOk =
    typeof rustMatch.d4_matching_epistemic_tier === 'string' &&
    rustMatch.d4_matching_epistemic_tier.includes('Tier B') &&
    typeof rust.epistemic_verdict?.tier_b_matching_estimate === 'string' &&
    rust.epistemic_verdict.tier_b_matching_estimate.includes('Tier B')

  recordGate(
    'F8-UV6',
    'Tier A/B',
    'Fail-closed cross-check against Rust N=128 results-full.json (I_tad, Delta F_0, matching, LEE)',
    rust.mode === 'full' &&
      maxRustGridN >= 128 &&
      rust.symmetry_self_check_n12.err_z4 < 1e-13 &&
      rust.symmetry_self_check_n12.err_d4 < 1e-13 &&
      rust.symmetry_self_check_n12.weight_err === 0 &&
      errRustITadZ4 < 1e-12 &&
      Math.abs(rustInt.i_tad_z4_schwinger - I_TAD_Z4_REF) < 1e-12 &&
      errRustITadD4 < 1e-6 &&
      Math.abs(rustInt.i_tad_d4_coord_v2 - iTadD4CoordRich) < 1e-6 &&
      Math.abs(rustInt.i_tad_d4_unit_vol_v1 - iTadD4Vol1Rich) < 1e-6 &&
      errRustDeltaF0 < 1e-5 &&
      rustInt.delta_f0_celmaster_abs_diff < 1e-5 &&
      Number.isFinite(errRustAlphaGut) &&
      errRustAlphaGut < 1e-5 &&
      errRustSo10Max < 1e-5 &&
      errRustSpread < 1e-5 &&
      errRustLamZ4 < 1e-5 &&
      errRustLamD4 < 1e-4 &&
      errRustLamRatio < 1e-5 &&
      errRustMfMax < 1e-7 &&
      rustLeeConsistent &&
      rustEpistemicOk,
    `N_max=${maxRustGridN}: dI_tad(Z^4)=${errRustITadZ4.toExponential(2)}, dI_tad(D_4)=${errRustITadD4.toExponential(2)}, dDeltaF0=${errRustDeltaF0.toExponential(2)}, ` +
      `dAlphaGUT=${errRustAlphaGut.toExponential(2)}, dSO10_max=${errRustSo10Max.toExponential(2)}, dLamRatio=${errRustLamRatio.toExponential(2)}, LEE_K4=${rustLee4.catalog_in_window_1_to_10} (${rustLee4.best_formula_for_5_016})`,
  )

  // --- Gate F8-UV7: Runtime & memory budget ---
  const elapsedMs = performance.now() - START_MS
  const rssMb = process.memoryUsage().rss / (1024 * 1024)
  recordGate(
    'F8-UV7',
    'Budget',
    'Standalone deterministic suite runtime (< 5 s) & RSS (< 128 MB)',
    elapsedMs < 5000 && rssMb < 128,
    `elapsed=${elapsedMs.toFixed(1)} ms (< 5000 ms), rss=${rssMb.toFixed(1)} MB (< 128 MB)`,
  )

  console.log('\n=================================================================================')
  console.log(`ALL ${GATES.length}/${GATES.length} PHASE 8 FRONTIER 3 (F-2) GATES PASSED (${elapsedMs.toFixed(1)} ms)`)
  console.log('HONEST VERDICT: Tier A exact = I_tad(Z^4,D_4), Delta F_0(D_4,Z^4) = 1.91834, k_p(D_4) = 11/32,')
  console.log('                and Lepage-Mackenzie identities; Tier B = D_4 Lambda-ratios & 4-action SO(10)')
  console.log('                matching estimates (~21.7% spread); Tier C = 1/g_0^2 = 5.016 fails look-elsewhere')
  console.log('                as a pure number, reducing alpha_EM(M_Z) to 1 UV matching parameter.')
  console.log('=================================================================================')
}

main()

export {}
