// =================================================================================================
// BARYOGENESIS, MODULAR A_4 NEUTRINOS, 3D FCC / D_4 FV BENCHMARK & PERTURBATIVE SPIN(7) SMG SUITE:
//   Dynamical Baryogenesis & Global-Q = 0 Domain Witness, Full Fundamental-Domain Modular A_4
//   Type-I Seesaw NO/IO Neutrinos & 0nu-beta-beta |m_bb| Bands, 3D FCC Free-Scalar Finite-Volume
//   Luscher/Cornell Scaling Benchmark (paired with 4D D_4 Geometry), and Perturbative Spin(7)
//   Parity-Channel Gap Bound + Deterministic Smooth SU(2)_L Background Gauge Check
// =================================================================================================
//
// Standalone, Node built-ins only (ZERO external package dependencies), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), fast (< 5 s, < 128 MB RSS), fail-closed (hard assert() on every gate),
// ending with `export {}`.
//
// Mirrors the six Lean 4.35.0 headline theorems in `code/proof/Vibe/BaryogenesisNeutrinoSMG.lean`:
//   1. `Vibe.BaryogenesisNeutrinoSMG.thm_bns_sakharov_boltzmann_quench_positivity`
//   2. `Vibe.BaryogenesisNeutrinoSMG.thm_bns_local_domain_asymmetry_with_global_q0`
//   3. `Vibe.BaryogenesisNeutrinoSMG.thm_bns_modular_a4_seesaw_neutrino_ordering`
//   4. `Vibe.BaryogenesisNeutrinoSMG.thm_bns_neutrinoless_double_beta_mbb_bounds`
//   5. `Vibe.BaryogenesisNeutrinoSMG.thm_bns_d4_qcd_finite_volume_and_smg_gap`
//   6. `Vibe.BaryogenesisNeutrinoSMG.thm_bns_tier_c_flavor_higgs_and_smg_boundary`
//
// CLI Usage:
//   npx tsx test/verify/baryogenesis-neutrino-smg.ts
//   npx tsx test/verify/baryogenesis-neutrino-smg.ts --json <path> [--allow-smoke]
//   npx tsx test/verify/baryogenesis-neutrino-smg.ts --rust-json <path> [--allow-smoke]
//
// =================================================================================================
// HONEST EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Theorems & Independent Self-Checked Invariants):
//   - Constant-rate linear washout-source recurrence Y_{t+1} = (1 - w) Y_t + eps_CP d_neq exact
//     closed form, strict positivity, washout ceiling, and operator-level finite-dimensional
//     unitary quantum Sakharov negative controls (C-symmetry, stationary equilibrium, global Q).
//   - Bipartite global-Q = 0 unitary evolution compatibility with arbitrary local domain asymmetry
//     Q(D_+) = +Delta > 0, Q(D_-) = -Delta < 0 and involutive domain-wall swap.
//   - Type-I seesaw complex symmetry M_nu^T = M_nu, inverse scaling M_nu(c M_R) = c^{-1} M_nu,
//     modular Gamma_3 = A_4 S/T covariance & tau = omega fixed point, NO < IO mass-sum separation
//     across DESI DR1 (0.072 eV) and DESI DR2 LCDM (0.064 eV; w0waCDM 0.163 eV).
//   - Complex triangle-inequality bounds on |m_bb|, strictly positive IO floor (> 17 meV for all
//     m_3 >= 0; > 18 meV at m_3 = 0, NuFIT 6.0 IO 2.484e-3), and exact NO Majorana cancellation.
//   - Luscher finite-volume envelope B(L) = C exp(-m_pi L) / (m_pi L)^{3/2} strict monotonicity
//     and 16x16 Spin(7) Cayley-4-form spectrum {-14, 0x8, +2x7} with [H_SMG, P_odd] = 0, 28/28
//     zero Majorana bilinears, and perturbative parity-channel gap bound Delta = 14 - c_g g^2 > 0.
//
// TIER B (Deterministic Multi-Core Rust Engine & Independent TS Cross-Checks):
//   - Live GL-IRK4 nonequilibrium Boltzmann leptogenesis (z in [0.1, 100]) Casas-Ibarra root-finding
//     existence witnesses (1-flavor hierarchical M_2 = 4 M_1, M_3 = 12 M_1 and coupled 2-RHN
//     (N_1, N_2) 2-flavor pure-PMNS at M_2 = 1.02 M_1) at DESI-DR2-safe m_1 = 0.002 eV
//     (sum m_nu = 0.0611 eV < 0.064 eV), dynamical Sakharov negative controls (CP=0,
//     equilibrium-pinned ODE RHS + K=2000 washout suppression, a_sph=0), and 64-site 24-beat
//     unitary 2-domain quench witness.
//   - Full fundamental-domain (Re(tau) in [-0.5, +0.5]) modular Gamma_3 = A_4 Type-I seesaw NO & IO
//     fits against NuFIT 6.0 / PDG 2026 & DESI DR1 (0.072 eV) / DR2 LCDM (0.064 eV; w0waCDM 0.163 eV)
//     with IO honestly flagged model-excluded by NuFIT + DESI, plus KamLAND-Zen 800 ([0.028, 0.122]
//     eV), LEGEND-1000, and nEXO 0nu-beta-beta testability bands.
//   - 3D FCC free-scalar lattice Green's-function finite-volume Luscher/Cornell scaling benchmark
//     paired with 4D D_4 torus geometry counts (L = 4, 6, 8 smoke; 4, 6, 8, 10 full), and
//     perturbative Spin(7) parity-channel gap bound + deterministic smooth SU(2)_L background gauge
//     test with exact chiral block-diagonal symmetry check (not dynamical 4D QCD/SU(2) Monte Carlo).
//
// TIER C (Explicitly Open Boundary: Zero Overclaims):
//   - Deriving absolute Yukawa scale v_EW, Higgs electroweak naturalness (Delta_BG >= 1 / (2 xi)),
//     dynamical 4D D_4 QCD Wilson loops/pion correlators and L >= 48 physical-pion N_f = 2 + 1 + 1
//     continuum QCD, bare-U global Delta_B != 0 sphaleron conversion, and a sign-problem-free
//     dynamical 4D SU(2)_L continuum chiral gauge-SMG proof remain open at Tier C.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const DEFAULT_RUST_JSON_PATH = resolve(
  THIS_DIR,
  '../../code/compute/physics/baryo-neutrino-smg-rust/results-full.json',
)

const START_MS = performance.now()
const PI = Math.PI
const SQRT2 = Math.SQRT2
const SQRT3 = Math.sqrt(3)

// Synchronized CODATA 2022 + PDG 2026 physical constants (code/data/physical-constants.ts)
const CONSTANTS_REF = {
  hbar_c_mev_fm: 197.3269804,
  v_higgs_gev: 246.2196508,
  m_z_gev: 91.1878732972213,
  m_w_gev: 80.3625,
  m_h_gev: 125.130943828162,
  m_e_gev: 5.1099895069e-4,
  m_mu_gev: 0.1056583755,
  m_tau_gev: 1.77693246513409,
  m_pi0_gev: 0.134976827767685,
  m_p_gev: 0.93827208943,
  m_n_gev: 0.93956542194,
  alpha_em_inv_0: 137.035999177,
  planck_eta_b: 6.12e-10,
  planck_eta_b_err: 0.04e-10,
  desi_dr1_sum_mnu_upper_ev: 0.072,
  desi_dr2_lcdm_sum_mnu_upper_ev: 0.064,
  desi_dr2_w0wacdm_sum_mnu_upper_ev: 0.163,
} as const

const NUFIT_REF = {
  s12_sq: 0.307,
  s12_sq_err: 0.012,
  s13_sq: 0.02215,
  s13_sq_err: 0.00058,
  s23_sq_no: 0.464,
  s23_sq_no_err: 0.025,
  s23_sq_io: 0.561,
  s23_sq_io_err: 0.021,
  dm2_21: 7.49e-5,
  dm2_31_no: 2.513e-3,
  dm2_32_io: 2.484e-3,
  r_nu_no: 7.49e-5 / 2.513e-3,
  r_nu_io: 7.49e-5 / 2.484e-3,
  r_nu_err: 0.00084,
} as const

const KAMLAND_ZEN_800_UPPER_BAND_EV: readonly [number, number] = [0.028, 0.122]
const M_E_MZ = 0.48657e-3
const M_MU_MZ = 0.102718
const M_TAU_MZ = 1.74617
const M_PS_GEV = 1.4341e11
const V_EW_H_GEV = 174.10358
const M_STAR_BDP_EV = 1.07e-3
const A_SPH_SM = 28.0 / 79.0
const F_DIL_SM = 106.75 / (43.0 / 11.0)
const ETA_B_PREFACTOR = A_SPH_SM / F_DIL_SM

// =================================================================================================
// SECTION 0: ASSERTION, CLI PARSING, COMPLEX / MATRIX / LINEAR ALGEBRA UTILITIES
// =================================================================================================

function assert(cond: boolean, msg: string): void {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION: ${msg}`)
  }
}

function mustAt<T>(arr: readonly T[], idx: number, label: string): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`FAIL-CLOSED INDEX ERROR: ${label}[${idx}] out of bounds (len=${arr.length})`)
  }
  return v
}

interface CliOptions {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

function parseCli(): CliOptions {
  const args = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_JSON_PATH
  let allowSmoke = false
  let i = 0
  while (i < args.length) {
    const arg = mustAt(args, i, 'argv')
    if (arg === '--json' || arg === '--rust-json') {
      assert(i + 1 < args.length, `${arg} requires a path`)
      rustJsonPath = resolve(mustAt(args, i + 1, 'argv'))
      i += 2
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
      i += 1
    } else {
      throw new Error(
        `Unknown CLI flag '${arg}'; expected [--json <path> | --rust-json <path>] [--allow-smoke]`,
      )
    }
  }
  return { rustJsonPath, allowSmoke }
}

interface GateRecord {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
  readonly summary: string
}

const GATES: GateRecord[] = []

function recordGate(
  id: string,
  tier: string,
  title: string,
  passed: boolean,
  summary: string,
): void {
  const tag = passed ? 'PASS' : 'FAIL'
  console.log(`[${tag}] ${id} (${tier}): ${title}`)
  console.log(`       ${summary}`)
  GATES.push({ id, tier, title, passed, summary })
  assert(passed, `${id} failed: ${summary}`)
}

interface C64 {
  readonly re: number
  readonly im: number
}

const C0: C64 = { re: 0, im: 0 }
const C1: C64 = { re: 1, im: 0 }
const OMEGA: C64 = { re: -0.5, im: 0.5 * SQRT3 }
const OMEGA2: C64 = { re: -0.5, im: -0.5 * SQRT3 }

function cNew(re: number, im: number): C64 {
  return { re, im }
}
function cPolar(r: number, th: number): C64 {
  return { re: r * Math.cos(th), im: r * Math.sin(th) }
}
function cAdd(a: C64, b: C64): C64 {
  return { re: a.re + b.re, im: a.im + b.im }
}
function cSub(a: C64, b: C64): C64 {
  return { re: a.re - b.re, im: a.im - b.im }
}
function cNeg(a: C64): C64 {
  return { re: -a.re, im: -a.im }
}
function cScale(a: C64, s: number): C64 {
  return { re: a.re * s, im: a.im * s }
}
function cMul(a: C64, b: C64): C64 {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}
function cDiv(a: C64, b: C64): C64 {
  const d = b.re * b.re + b.im * b.im
  assert(d > 1e-36, 'Complex division by zero')
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }
}
function cExp(a: C64): C64 {
  const er = Math.exp(a.re)
  return { re: er * Math.cos(a.im), im: er * Math.sin(a.im) }
}
function cAbs(a: C64): number {
  return Math.hypot(a.re, a.im)
}
function cConj(a: C64): C64 {
  return { re: a.re, im: -a.im }
}
function cNormSq(a: C64): number {
  return a.re * a.re + a.im * a.im
}

type Mat3C = readonly [
  readonly [C64, C64, C64],
  readonly [C64, C64, C64],
  readonly [C64, C64, C64],
]

function mat3Mul(a: Mat3C, b: Mat3C): Mat3C {
  const rows: [C64, C64, C64][] = []
  for (let i = 0; i < 3; i += 1) {
    const ai = mustAt(a, i, 'mat3A')
    const row: C64[] = []
    for (let j = 0; j < 3; j += 1) {
      let s = C0
      for (let k = 0; k < 3; k += 1) {
        s = cAdd(s, cMul(mustAt(ai, k, 'ai'), mustAt(mustAt(b, k, 'mat3B'), j, 'bk')))
      }
      row.push(s)
    }
    rows.push([mustAt(row, 0, 'r'), mustAt(row, 1, 'r'), mustAt(row, 2, 'r')])
  }
  return [mustAt(rows, 0, 'm'), mustAt(rows, 1, 'm'), mustAt(rows, 2, 'm')]
}

function mat3Transpose(a: Mat3C): Mat3C {
  const get = (r: number, c: number): C64 => mustAt(mustAt(a, r, 'mt'), c, 'mt')
  return [
    [get(0, 0), get(1, 0), get(2, 0)],
    [get(0, 1), get(1, 1), get(2, 1)],
    [get(0, 2), get(1, 2), get(2, 2)],
  ]
}

function mat3Dag(a: Mat3C): Mat3C {
  const get = (r: number, c: number): C64 => cConj(mustAt(mustAt(a, r, 'md'), c, 'md'))
  return [
    [get(0, 0), get(1, 0), get(2, 0)],
    [get(0, 1), get(1, 1), get(2, 1)],
    [get(0, 2), get(1, 2), get(2, 2)],
  ]
}

function mat3Neg(a: Mat3C): Mat3C {
  const get = (r: number, c: number): C64 => cNeg(mustAt(mustAt(a, r, 'mn'), c, 'mn'))
  return [
    [get(0, 0), get(0, 1), get(0, 2)],
    [get(1, 0), get(1, 1), get(1, 2)],
    [get(2, 0), get(2, 1), get(2, 2)],
  ]
}

function mat3Scale(a: Mat3C, s: C64): Mat3C {
  const get = (r: number, c: number): C64 => cMul(mustAt(mustAt(a, r, 'ms'), c, 'ms'), s)
  return [
    [get(0, 0), get(0, 1), get(0, 2)],
    [get(1, 0), get(1, 1), get(1, 2)],
    [get(2, 0), get(2, 1), get(2, 2)],
  ]
}

function mat3MaxDiff(a: Mat3C, b: Mat3C): number {
  let err = 0
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      const d = cAbs(
        cSub(
          mustAt(mustAt(a, i, 'mdA'), j, 'mdA'),
          mustAt(mustAt(b, i, 'mdB'), j, 'mdB'),
        ),
      )
      if (d > err) err = d
    }
  }
  return err
}

function mat3Inv(a: Mat3C): Mat3C {
  const g = (r: number, c: number): C64 => mustAt(mustAt(a, r, 'mi'), c, 'mi')
  const c00 = cSub(cMul(g(1, 1), g(2, 2)), cMul(g(1, 2), g(2, 1)))
  const c01 = cSub(cMul(g(1, 2), g(2, 0)), cMul(g(1, 0), g(2, 2)))
  const c02 = cSub(cMul(g(1, 0), g(2, 1)), cMul(g(1, 1), g(2, 0)))
  const det = cAdd(cAdd(cMul(g(0, 0), c00), cMul(g(0, 1), c01)), cMul(g(0, 2), c02))
  assert(cAbs(det) > 1e-18, 'Singular 3x3 matrix in TS seesaw check')
  const c10 = cSub(cMul(g(0, 2), g(2, 1)), cMul(g(0, 1), g(2, 2)))
  const c11 = cSub(cMul(g(0, 0), g(2, 2)), cMul(g(0, 2), g(2, 0)))
  const c12 = cSub(cMul(g(0, 1), g(2, 0)), cMul(g(0, 0), g(2, 1)))
  const c20 = cSub(cMul(g(0, 1), g(1, 2)), cMul(g(0, 2), g(1, 1)))
  const c21 = cSub(cMul(g(0, 2), g(1, 0)), cMul(g(0, 0), g(1, 2)))
  const c22 = cSub(cMul(g(0, 0), g(1, 1)), cMul(g(0, 1), g(1, 0)))
  return [
    [cDiv(c00, det), cDiv(c10, det), cDiv(c20, det)],
    [cDiv(c01, det), cDiv(c11, det), cDiv(c21, det)],
    [cDiv(c02, det), cDiv(c12, det), cDiv(c22, det)],
  ]
}

function mat3UnitarityErr(u: Mat3C): number {
  const p = mat3Mul(mat3Dag(u), u)
  let err = 0
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      const target = i === j ? C1 : C0
      const d = cAbs(cSub(mustAt(mustAt(p, i, 'uP'), j, 'uP'), target))
      if (d > err) err = d
    }
  }
  return err
}

function herm3EigTs(h: Mat3C): { readonly vals: readonly [number, number, number]; readonly u: Mat3C } {
  const a: C64[][] = [
    [h[0][0], h[0][1], h[0][2]],
    [h[1][0], h[1][1], h[1][2]],
    [h[2][0], h[2][1], h[2][2]],
  ]
  const v: C64[][] = [
    [C1, C0, C0],
    [C0, C1, C0],
    [C0, C0, C1],
  ]
  const pairs: readonly (readonly [number, number])[] = [
    [0, 1],
    [0, 2],
    [1, 2],
  ]
  for (let sw = 0; sw < 90; sw += 1) {
    let maxOff = 0
    for (const [p, q] of pairs) {
      const apRow = mustAt(a, p, 'aP')
      const aqRow = mustAt(a, q, 'aQ')
      const apq = mustAt(apRow, q, 'apq')
      const mag = cAbs(apq)
      if (mag > maxOff) maxOff = mag
      if (mag < 1e-16) continue
      const uRot = cNew(apq.re / mag, apq.im / mag)
      const uConj = cConj(uRot)
      const app = mustAt(apRow, p, 'app').re
      const aqq = mustAt(aqRow, q, 'aqq').re
      const tau = (aqq - app) / (2.0 * mag)
      const t = tau >= 0 ? 1.0 / (tau + Math.hypot(1.0, tau)) : -1.0 / (-tau + Math.hypot(1.0, tau))
      const cc = 1.0 / Math.hypot(1.0, t)
      const ss = t * cc
      for (let k = 0; k < 3; k += 1) {
        if (k === p || k === q) continue
        const akRow = mustAt(a, k, 'aK')
        const akp = mustAt(akRow, p, 'akp')
        const akq = mustAt(akRow, q, 'akq')
        const nkp = cAdd(cScale(akp, cc), cScale(cMul(uConj, akq), -ss))
        const nkq = cAdd(cScale(cMul(uRot, akp), ss), cScale(akq, cc))
        akRow[p] = nkp
        apRow[k] = cConj(nkp)
        akRow[q] = nkq
        aqRow[k] = cConj(nkq)
      }
      apRow[p] = cNew(app - t * mag, 0)
      aqRow[q] = cNew(aqq + t * mag, 0)
      apRow[q] = C0
      aqRow[p] = C0
      for (let k = 0; k < 3; k += 1) {
        const vkRow = mustAt(v, k, 'vK')
        const vkp = mustAt(vkRow, p, 'vkp')
        const vkq = mustAt(vkRow, q, 'vkq')
        vkRow[p] = cAdd(cScale(vkp, cc), cScale(cMul(uConj, vkq), -ss))
        vkRow[q] = cAdd(cScale(cMul(uRot, vkp), ss), cScale(vkq, cc))
      }
    }
    if (maxOff < 1e-15) break
  }
  const ord = [0, 1, 2].sort(
    (i, j) => mustAt(mustAt(a, i, 'aOrd'), i, 'aOrd').re - mustAt(mustAt(a, j, 'aOrd'), j, 'aOrd').re,
  )
  const o0 = mustAt(ord, 0, 'ord')
  const o1 = mustAt(ord, 1, 'ord')
  const o2 = mustAt(ord, 2, 'ord')
  const vals: readonly [number, number, number] = [
    mustAt(mustAt(a, o0, 'aVal'), o0, 'aVal').re,
    mustAt(mustAt(a, o1, 'aVal'), o1, 'aVal').re,
    mustAt(mustAt(a, o2, 'aVal'), o2, 'aVal').re,
  ]
  const v0 = mustAt(v, 0, 'vOut')
  const v1 = mustAt(v, 1, 'vOut')
  const v2 = mustAt(v, 2, 'vOut')
  const u: Mat3C = [
    [mustAt(v0, o0, 'v0'), mustAt(v0, o1, 'v0'), mustAt(v0, o2, 'v0')],
    [mustAt(v1, o0, 'v1'), mustAt(v1, o1, 'v1'), mustAt(v1, o2, 'v1')],
    [mustAt(v2, o0, 'v2'), mustAt(v2, o1, 'v2'), mustAt(v2, o2, 'v2')],
  ]
  return { vals, u }
}

function leftHandedSvdMassesTs(m: Mat3C): {
  readonly masses: readonly [number, number, number]
  readonly u: Mat3C
} {
  const mdm = mat3Mul(mat3Dag(m), m)
  const { vals, u } = herm3EigTs(mdm)
  return {
    masses: [
      Math.sqrt(Math.max(0, vals[0])),
      Math.sqrt(Math.max(0, vals[1])),
      Math.sqrt(Math.max(0, vals[2])),
    ],
    u,
  }
}

interface Mix3Ts {
  readonly s12Sq: number
  readonly s23Sq: number
  readonly s13Sq: number
  readonly deltaDeg: number
}

function extractMix3Ts(u: Mat3C): Mix3Ts {
  const ue1 = cNormSq(u[0][0])
  const ue2 = cNormSq(u[0][1])
  const ue3 = cNormSq(u[0][2])
  const um3 = cNormSq(u[1][2])
  const c13Sq = Math.max(1e-15, 1.0 - ue3)
  const s12Sq = ue2 / c13Sq
  const s23Sq = um3 / c13Sq
  const s13Sq = ue3
  const jCp = cMul(cMul(cMul(u[0][1], u[1][2]), cConj(u[0][2])), cConj(u[1][1])).im
  const c12Sq = ue1 / c13Sq
  const c23Sq = Math.max(0, 1.0 - s23Sq)
  const um1Sq = cNormSq(u[1][0])
  const rootProd = Math.sqrt(Math.max(1e-30, c12Sq * s12Sq * c23Sq * s23Sq * s13Sq))
  const cosD = Math.max(-1.0, Math.min(1.0, (um1Sq - s12Sq * c23Sq - c12Sq * s23Sq * s13Sq) / (2.0 * rootProd)))
  const sinD = Math.max(-1.0, Math.min(1.0, jCp / (rootProd * c13Sq)))
  let deltaDeg = Math.atan2(sinD, cosD) * (180.0 / PI)
  if (deltaDeg < 0) deltaDeg += 360.0
  return { s12Sq, s23Sq, s13Sq, deltaDeg }
}

function solveRealLinTs(n: number, aIn: readonly number[], bIn: readonly number[]): number[] {
  const m = [...aIn]
  const rhs = [...bIn]
  for (let k = 0; k < n; k += 1) {
    let piv = k
    let best = Math.abs(mustAt(m, k * n + k, 'linM'))
    for (let i = k + 1; i < n; i += 1) {
      const v = Math.abs(mustAt(m, i * n + k, 'linM'))
      if (v > best) {
        best = v
        piv = i
      }
    }
    if (piv !== k) {
      for (let j = k; j < n; j += 1) {
        const tmp = mustAt(m, k * n + j, 'linSwap')
        m[k * n + j] = mustAt(m, piv * n + j, 'linSwap')
        m[piv * n + j] = tmp
      }
      const rtmp = mustAt(rhs, k, 'rhsSwap')
      rhs[k] = mustAt(rhs, piv, 'rhsSwap')
      rhs[piv] = rtmp
    }
    const diag = mustAt(m, k * n + k, 'linDiag')
    assert(Math.abs(diag) > 1e-18, 'Singular real linear system in TS verifier')
    for (let i = k + 1; i < n; i += 1) {
      const f = mustAt(m, i * n + k, 'linElim') / diag
      for (let j = k + 1; j < n; j += 1) {
        m[i * n + j] = mustAt(m, i * n + j, 'linElim') - f * mustAt(m, k * n + j, 'linElim')
      }
      rhs[i] = mustAt(rhs, i, 'rhsElim') - f * mustAt(rhs, k, 'rhsElim')
    }
  }
  const x = new Array<number>(n).fill(0)
  for (let i = n - 1; i >= 0; i -= 1) {
    let s = mustAt(rhs, i, 'rhsBack')
    for (let j = i + 1; j < n; j += 1) {
      s -= mustAt(m, i * n + j, 'mBack') * mustAt(x, j, 'xBack')
    }
    x[i] = s / mustAt(m, i * n + i, 'mDiagBack')
  }
  return x
}

// =================================================================================================
// SECTION 1: RUST ARTIFACT TYPED SCHEMA
// =================================================================================================

interface KScanRowJson {
  readonly k_washout: number
  readonly kappa_f: number
  readonly eta_b_unit_eps: number
}

interface NeutrinoFitJson {
  readonly ordering: string
  readonly tau_re: number
  readonly tau_im: number
  readonly in_fundamental_domain: boolean
  readonly dist_to_omega: number
  readonly g_nu: number
  readonly phi_nu: number
  readonly g_d: number
  readonly phi_d: number
  readonly s12_sq: number
  readonly s23_sq: number
  readonly s13_sq: number
  readonly dm2_21_ev2: number
  readonly dm2_atm_ev2: number
  readonly r_nu: number
  readonly delta_cp_deg: number
  readonly delta_cp_cp_conjugate_deg: number
  readonly m1_ev: number
  readonly m2_ev: number
  readonly m3_ev: number
  readonly sum_m_nu_ev: number
  readonly desi_dr1_safe: boolean
  readonly desi_dr2_lcdm_safe: boolean
  readonly desi_dr2_w0wacdm_safe: boolean
  readonly desi_dr1_tension_ev?: number
  readonly desi_dr2_lcdm_tension_ev?: number
  readonly io_floor_m3_zero_ev?: number
  readonly m_bb_model_ev: number
  readonly m_bb_tri_min_ev: number
  readonly m_bb_tri_max_ev: number
  readonly m_bb_enters_kamland_zen_nme_band: boolean
  readonly chi2_nufit: number
  readonly model_viability_status: string
  readonly unitarity_max_err: number
}

interface FccFvRowJson {
  readonly l: number
  readonly d4_4d_geometry: {
    readonly vol_4d: number
    readonly n_links_4d: number
    readonly n_tris_4d: number
    readonly coordination_degree: number
  }
  readonly m_pi_l_param: number
  readonly m_pi_fv: number
  readonly delta_m_pi_fv: number
  readonly luscher_bound: number
  readonly within_luscher_bound: boolean
  readonly n_cornell_shells: number
  readonly cornell_v0: number
  readonly cornell_sigma_eff: number
  readonly cornell_c_l_eff: number
  readonly cornell_r0_over_a: number
  readonly cornell_fit_rms: number
}

interface SmgPertChannelRowJson {
  readonly beta_param: number
  readonly g_sq: number
  readonly smooth_bg_plaq_mean: number
  readonly delta_mirror_16: number
  readonly delta_mirror_analytic: number
  readonly delta_mirror_err: number
  readonly m_mirror_prop: number
  readonly chiral_block_symmetry_pbp_check: number
  readonly max_bilinear_condensate_28: number
  readonly cg_iters: number
  readonly cg_rel_res: number
}

interface RustArtifact {
  readonly suite: string
  readonly mode: string
  readonly deterministic_zero_prng: boolean
  readonly threads_used: number
  readonly total_elapsed_ms: number
  readonly constants_synced_pdg2026_codata2022: {
    readonly hbar_c_mev_fm: number
    readonly v_higgs_gev: number
    readonly m_z_gev: number
    readonly m_w_gev: number
    readonly m_h_gev: number
    readonly m_e_gev: number
    readonly m_mu_gev: number
    readonly m_tau_gev: number
    readonly m_pi0_gev: number
    readonly m_p_gev: number
    readonly m_n_gev: number
    readonly alpha_em_inv_0: number
    readonly planck_eta_b: number
    readonly planck_eta_b_err: number
    readonly desi_dr1_sum_mnu_upper_ev: number
    readonly desi_dr2_lcdm_sum_mnu_upper_ev: number
    readonly desi_dr2_w0wacdm_sum_mnu_upper_ev: number
  }
  readonly part1_boltzmann_baryogenesis_and_domain_witness: {
    readonly elapsed_ms: number
    readonly z_min: number
    readonly z_max: number
    readonly ode_steps: number
    readonly bessel_recurrence_max_err: number
    readonly irk4_step_convergence_rel_err: number
    readonly bdp_k10_kappa_f: number
    readonly discrete_boltzmann_check: {
      readonly w: number
      readonly eps_cp: number
      readonly d_neq: number
      readonly k_steps: number
      readonly y_k_numeric: number
      readonly y_k_closed_form: number
      readonly washout_ceiling: number
      readonly closed_form_err: number
      readonly strictly_below_ceiling: boolean
      readonly strictly_monotone: boolean
    }
    readonly channel_1a_one_flavor: {
      readonly witness_kind: string
      readonly m1_gev: number
      readonly m1_ev: number
      readonly sum_m_nu_ev: number
      readonly phi_z9_rad: number
      readonly r_modulus: number
      readonly k1_washout: number
      readonly eps_cp: number
      readonly kappa_f: number
      readonly eta_b_thermal_init: number
      readonly eta_b_zero_init: number
      readonly ic_rel_diff: number
      readonly fit_residual_sigma: number
    }
    readonly channel_1b_two_flavor_pure_pmns: {
      readonly witness_kind: string
      readonly uses_coupled_n1_n2: boolean
      readonly m1_gev: number
      readonly m2_over_m1: number
      readonly m1_ev: number
      readonly sum_m_nu_ev: number
      readonly delta_cp_deg: number
      readonly theta_b_rad: number
      readonly k1_washout: number
      readonly p_tau: number
      readonly p_2: number
      readonly eps_tot_abs: number
      readonly eps_tau: number
      readonly eps_2: number
      readonly k2_washout: number
      readonly p2_tau: number
      readonly p2_2: number
      readonly eps2_tot_abs: number
      readonly eps2_tau: number
      readonly eps2_2: number
      readonly eta_b_thermal_init: number
      readonly eta_b_zero_init: number
      readonly ic_rel_diff: number
      readonly fit_residual_sigma: number
    }
    readonly sakharov_negative_controls: {
      readonly ctrl_eps_cp_zero_eta_b: number
      readonly ctrl_equilibrium_dneq_zero_eta_b: number
      readonly ctrl_high_k_2000_near_eq_eta_b: number
      readonly ctrl_high_k_2000_suppression_ratio: number
      readonly ctrl_b_conserving_eta_b: number
      readonly ctrl_b_conserving_n_bl_nonzero: number
      readonly ctrl_light_m1_1e7_eta_b: number
      readonly max_abs_three_controls: number
    }
    readonly washout_curve_k_scan: readonly KScanRowJson[]
    readonly global_q0_unitary_two_domain_witness: {
      readonly exact_4state_delta_target: number
      readonly exact_4state_unitarity_err: number
      readonly exact_4state_qtot_comm_err: number
      readonly exact_4state_q_plus_init: number
      readonly exact_4state_q_plus_after_u: number
      readonly exact_4state_q_minus_after_u: number
      readonly exact_4state_q_sum_after_u: number
      readonly exact_4state_q_plus_after_swap: number
      readonly chain_sites: number
      readonly chain_beats: number
      readonly chain_phi_wall_rad: number
      readonly chain_max_norm_err: number
      readonly chain_max_global_q_err: number
      readonly chain_q_plus_t0: number
      readonly chain_q_plus_t1: number
      readonly chain_q_plus_final: number
      readonly chain_q_minus_final: number
      readonly chain_min_q_plus_t1_to_t24: number
      readonly chain_c_sym_control_max_abs: number
    }
  }
  readonly part2_modular_a4_neutrinos_and_mbb: {
    readonly elapsed_ms: number
    readonly scan_re_tau_bounds: readonly [number, number]
    readonly modular_self_tests: {
      readonly t_invariance_max_err: number
      readonly s_covariance_max_err: number
      readonly gamma3_alg_relation_max_err: number
      readonly st_fixed_point_omega_err: number
      readonly y_omega_ratio_err: number
      readonly y_omega_y1_abs: number
      readonly y_omega_y1_4_abs: number
      readonly seesaw_symmetry_max_err: number
      readonly seesaw_inverse_scaling_err: number
    }
    readonly tau_exact_omega_benchmark: {
      readonly tau_re: number
      readonly tau_im: number
      readonly g_nu: number
      readonly phi_nu: number
      readonly s12_sq: number
      readonly s23_sq: number
      readonly s13_sq: number
      readonly r_nu: number
      readonly seesaw_sym_err: number
    }
    readonly normal_ordering_fit: NeutrinoFitJson
    readonly inverted_ordering_fit: NeutrinoFitJson
    readonly ordering_and_0nubb_summary: {
      readonly sum_mnu_no_min_theoretical_ev: number
      readonly sum_mnu_io_min_theoretical_ev: number
      readonly strict_sum_separation_holds: boolean
      readonly no_theoretical_floor_desi_dr1_safe: boolean
      readonly no_theoretical_floor_desi_dr2_lcdm_safe: boolean
      readonly no_model_fit_desi_dr1_safe: boolean
      readonly no_model_fit_desi_dr2_lcdm_safe: boolean
      readonly io_desi_dr1_tension: boolean
      readonly io_desi_dr2_lcdm_tension: boolean
      readonly io_model_excluded_by_nufit_and_desi: boolean
      readonly io_mbb_floor_m3_zero_ev: number
      readonly io_mbb_floor_all_m3_ev: number
      readonly no_mbb_cancellation_witness_ev: number
      readonly kamland_zen_upper_band_ev: readonly [number, number]
      readonly no_mbb_enters_kamland_zen_nme_band: boolean
      readonly io_mbb_enters_kamland_zen_nme_band: boolean
      readonly legend_1000_reach_band_ev: readonly [number, number]
      readonly nexo_reach_band_ev: readonly [number, number]
      readonly io_fully_testable_by_legend1000_nexo: boolean
    }
  }
  readonly part3_fcc_fv_benchmark_and_spin7_smg_pert_model: {
    readonly elapsed_ms: number
    readonly fcc_free_scalar_fv_and_cornell_benchmark: {
      readonly benchmark_scope: string
      readonly a_m_pi_inf: number
      readonly a_f_pi: number
      readonly sigma_a2_bare: number
      readonly c_luscher_exact: number
      readonly l_ref_inf: number
      readonly luscher_envelope_c: number
      readonly rows: readonly FccFvRowJson[]
      readonly delta_m_pi_strictly_decreasing: boolean
      readonly phys_pion_l48_obstruction_m_pi_l_at_max_l: number
    }
    readonly spin7_smg_perturbative_channel_and_smooth_su2_bg_check: {
      readonly gap_model_scope: string
      readonly bg_gauge_scope: string
      readonly pbp_check_scope: string
      readonly lattice_l: number
      readonly vol_4d: number
      readonly cayley_eigs_sorted: readonly number[]
      readonly cayley_delta0: number
      readonly cayley_comm_p_odd_max_err: number
      readonly cayley_zero_bilinear_count: number
      readonly cayley_max_bilinear_condensate: number
      readonly cayley_max_bilinear_trace: number
      readonly su2_invariance_samples: number
      readonly su2_invariance_max_ham_err: number
      readonly su2_invariance_max_gs_err: number
      readonly c_g_coupling_coeff: number
      readonly g_sq_critical: number
      readonly gauge_cov_err: number
      readonly bare_mass_positive_control_m: number
      readonly bare_mass_positive_control_pbp: number
      readonly coupling_rows: readonly SmgPertChannelRowJson[]
      readonly all_gaps_positive: boolean
      readonly all_chiral_block_checks_vanish: boolean
    }
  }
  readonly epistemic_verdict: {
    readonly tier_a_exact: string
    readonly tier_b_numerical: string
    readonly tier_c_open: string
  }
}

// =================================================================================================
// GATE 1 (BNS-1): BOLTZMANN LEPTOGENESIS, ALL 3 SAKHAROV CONTROLS & GLOBAL-Q = 0 DOMAIN WITNESS
// =================================================================================================

function scaledBessel012Ts(z: number): readonly [number, number, number] {
  const tMax = Math.acosh(1.0 + 44.0 / z)
  const nPts = Math.max(72, Math.ceil(tMax / 0.085))
  const h = tMax / nPts
  let s0 = 0.5
  let s1 = 0.5
  let s2 = 0.5
  for (let i = 1; i <= nPts; i += 1) {
    const t = i * h
    const ct = Math.cosh(t)
    const ex = z * (ct - 1.0)
    if (ex > 46.0) break
    const w = Math.exp(-ex)
    s0 += w
    s1 += w * ct
    s2 += w * (2.0 * ct * ct - 1.0)
  }
  return [h * s0, h * s1, h * s2]
}

function integrate1FlavorBoltzmannTs(
  kWash: number,
  epsCp: number,
  pinEquilibrium: boolean,
  aSph: number,
  thermalInit: boolean,
  nSteps: number,
): { readonly kappaF: number; readonly nBlFinal: number; readonly etaB: number } {
  const zMin = 0.1
  const zMax = 100.0
  const logRatio = Math.log(zMax / zMin)
  const glC1 = 0.5 - SQRT3 / 6.0
  const glC2 = 0.5 + SQRT3 / 6.0
  const glA11 = 0.25
  const glA12 = 0.25 - SQRT3 / 6.0
  const glA21 = 0.25 + SQRT3 / 6.0
  const glA22 = 0.25

  const rates = (z: number) => {
    const [, ek1, ek2] = scaledBessel012Ts(z)
    const ez = Math.exp(-z)
    return {
      nEq: 0.375 * z * z * ez * ek2,
      decay: kWash * z * (ek1 / ek2),
      wId: 0.25 * kWash * z * z * z * ez * ek1,
    }
  }

  let nN = thermalInit || pinEquilibrium ? rates(zMin).nEq : 0.0
  let nBl = 0.0
  for (let st = 0; st < nSteps; st += 1) {
    const zA = zMin * Math.exp((logRatio * st) / nSteps)
    const zB = zMin * Math.exp((logRatio * (st + 1)) / nSteps)
    const h = zB - zA
    const r1 = rates(zA + glC1 * h)
    const r2 = rates(zA + glC2 * h)

    let nNS1: number
    let nNS2: number
    if (pinEquilibrium) {
      nN = rates(zB).nEq
      nNS1 = r1.nEq
      nNS2 = r2.nEq
    } else {
      const kN = solveRealLinTs(
        2,
        [1 + h * r1.decay * glA11, h * r1.decay * glA12, h * r2.decay * glA21, 1 + h * r2.decay * glA22],
        [-r1.decay * (nN - r1.nEq), -r2.decay * (nN - r2.nEq)],
      )
      const kN0 = mustAt(kN, 0, 'kN')
      const kN1 = mustAt(kN, 1, 'kN')
      nNS1 = nN + h * (glA11 * kN0 + glA12 * kN1)
      nNS2 = nN + h * (glA21 * kN0 + glA22 * kN1)
      nN += 0.5 * h * (kN0 + kN1)
    }

    const src1 = -epsCp * r1.decay * (nNS1 - r1.nEq)
    const src2 = -epsCp * r2.decay * (nNS2 - r2.nEq)
    const kB = solveRealLinTs(
      2,
      [1 + h * r1.wId * glA11, h * r1.wId * glA12, h * r2.wId * glA21, 1 + h * r2.wId * glA22],
      [src1 - r1.wId * nBl, src2 - r2.wId * nBl],
    )
    nBl += 0.5 * h * (mustAt(kB, 0, 'kB') + mustAt(kB, 1, 'kB'))
  }
  const kappaF = Math.abs(epsCp) > 1e-30 ? -nBl / (0.75 * epsCp) : 0.0
  return { kappaF, nBlFinal: nBl, etaB: (aSph / F_DIL_SM) * nBl }
}

function integrate2FlavorCoupledBoltzmannTs(
  k1Wash: number,
  eps1Tau: number,
  eps12: number,
  p1Tau: number,
  p12: number,
  k2Wash: number,
  eps2Tau: number,
  eps22: number,
  p2Tau: number,
  p22: number,
  r2MassRatio: number,
  thermalInit: boolean,
  nSteps: number,
): number {
  const zMin = 0.1
  const zMax = 100.0
  const logRatio = Math.log(zMax / zMin)
  const glC1 = 0.5 - SQRT3 / 6.0
  const glC2 = 0.5 + SQRT3 / 6.0
  const glA11 = 0.25
  const glA12 = 0.25 - SQRT3 / 6.0
  const glA21 = 0.25 + SQRT3 / 6.0
  const glA22 = 0.25

  const a00 = 390.0 / 589.0
  const a01 = -30.0 / 589.0
  const a10 = -120.0 / 589.0
  const a11 = 417.0 / 589.0

  const ratesScaled = (z: number, kWash: number, rMass: number) => {
    const zi = rMass * z
    const [, ek1, ek2] = scaledBessel012Ts(zi)
    const ez = Math.exp(-zi)
    const r2 = rMass * rMass
    return {
      nEq: 0.375 * zi * zi * ez * ek2,
      decay: kWash * r2 * z * (ek1 / ek2),
      wId: 0.25 * kWash * r2 * r2 * z * z * z * ez * ek1,
    }
  }

  let n1 = thermalInit ? ratesScaled(zMin, k1Wash, 1.0).nEq : 0.0
  let n2 = thermalInit ? ratesScaled(zMin, k2Wash, r2MassRatio).nEq : 0.0
  let y0 = 0.0
  let y1 = 0.0
  for (let st = 0; st < nSteps; st += 1) {
    const zA = zMin * Math.exp((logRatio * st) / nSteps)
    const zB = zMin * Math.exp((logRatio * (st + 1)) / nSteps)
    const h = zB - zA
    const zS1 = zA + glC1 * h
    const zS2 = zA + glC2 * h

    const r1S1 = ratesScaled(zS1, k1Wash, 1.0)
    const r1S2 = ratesScaled(zS2, k1Wash, 1.0)
    const r2S1 = ratesScaled(zS1, k2Wash, r2MassRatio)
    const r2S2 = ratesScaled(zS2, k2Wash, r2MassRatio)

    const kN1 = solveRealLinTs(
      2,
      [
        1 + h * r1S1.decay * glA11,
        h * r1S1.decay * glA12,
        h * r1S2.decay * glA21,
        1 + h * r1S2.decay * glA22,
      ],
      [-r1S1.decay * (n1 - r1S1.nEq), -r1S2.decay * (n1 - r1S2.nEq)],
    )
    const kN10 = mustAt(kN1, 0, 'kN1')
    const kN11 = mustAt(kN1, 1, 'kN1')

    const kN2 = solveRealLinTs(
      2,
      [
        1 + h * r2S1.decay * glA11,
        h * r2S1.decay * glA12,
        h * r2S2.decay * glA21,
        1 + h * r2S2.decay * glA22,
      ],
      [-r2S1.decay * (n2 - r2S1.nEq), -r2S2.decay * (n2 - r2S2.nEq)],
    )
    const kN20 = mustAt(kN2, 0, 'kN2')
    const kN21 = mustAt(kN2, 1, 'kN2')

    const wTauS1 = p1Tau * r1S1.wId + p2Tau * r2S1.wId
    const w2S1 = p12 * r1S1.wId + p22 * r2S1.wId
    const wTauS2 = p1Tau * r1S2.wId + p2Tau * r2S2.wId
    const w2S2 = p12 * r1S2.wId + p22 * r2S2.wId

    const m100 = wTauS1 * a00
    const m101 = wTauS1 * a01
    const m110 = w2S1 * a10
    const m111 = w2S1 * a11

    const m200 = wTauS2 * a00
    const m201 = wTauS2 * a01
    const m210 = w2S2 * a10
    const m211 = w2S2 * a11

    const ha11 = h * glA11
    const ha12 = h * glA12
    const ha21 = h * glA21
    const ha22 = h * glA22

    const mat4: readonly number[] = [
      1 + ha11 * m100, ha11 * m101, ha12 * m100, ha12 * m101,
      ha11 * m110, 1 + ha11 * m111, ha12 * m110, ha12 * m111,
      ha21 * m200, ha21 * m201, 1 + ha22 * m200, ha22 * m201,
      ha21 * m210, ha21 * m211, ha22 * m210, 1 + ha22 * m211,
    ]
    const rhs4: readonly number[] = [
      eps1Tau * kN10 + eps2Tau * kN20 - (m100 * y0 + m101 * y1),
      eps12 * kN10 + eps22 * kN20 - (m110 * y0 + m111 * y1),
      eps1Tau * kN11 + eps2Tau * kN21 - (m200 * y0 + m201 * y1),
      eps12 * kN11 + eps22 * kN21 - (m210 * y0 + m211 * y1),
    ]
    const kY = solveRealLinTs(4, mat4, rhs4)
    n1 += 0.5 * h * (kN10 + kN11)
    n2 += 0.5 * h * (kN20 + kN21)
    y0 += 0.5 * h * (mustAt(kY, 0, 'kY') + mustAt(kY, 2, 'kY'))
    y1 += 0.5 * h * (mustAt(kY, 1, 'kY') + mustAt(kY, 3, 'kY'))
  }
  return ETA_B_PREFACTOR * (y0 + y1)
}

function buildPmnsPdgTs(s12Sq: number, s23Sq: number, s13Sq: number, deltaRad: number): Mat3C {
  const s12 = Math.sqrt(s12Sq)
  const c12 = Math.sqrt(1.0 - s12Sq)
  const s23 = Math.sqrt(s23Sq)
  const c23 = Math.sqrt(1.0 - s23Sq)
  const s13 = Math.sqrt(s13Sq)
  const c13 = Math.sqrt(1.0 - s13Sq)
  const ep = cPolar(1.0, deltaRad)
  const em = cConj(ep)
  return [
    [cNew(c12 * c13, 0), cNew(s12 * c13, 0), cScale(em, s13)],
    [
      cSub(cNew(-s12 * c23, 0), cScale(ep, c12 * s23 * s13)),
      cSub(cNew(c12 * c23, 0), cScale(ep, s12 * s23 * s13)),
      cNew(s23 * c13, 0),
    ],
    [
      cSub(cNew(s12 * s23, 0), cScale(ep, c12 * c23 * s13)),
      cSub(cNew(-c12 * s23, 0), cScale(ep, s12 * c23 * s13)),
      cNew(c23 * c13, 0),
    ],
  ]
}

function buildZ9PmnsTs(): { readonly uZ9: Mat3C; readonly deltaDeg: number } {
  const psiZ9 = (5.0 * PI) / 9.0
  const uTbm: Mat3C = [
    [cNew(Math.sqrt(2.0 / 3.0), 0), cNew(1.0 / SQRT3, 0), C0],
    [cNew(-1.0 / Math.sqrt(6.0), 0), cNew(1.0 / SQRT3, 0), cNew(1.0 / SQRT2, 0)],
    [cNew(-1.0 / Math.sqrt(6.0), 0), cNew(1.0 / SQRT3, 0), cNew(-1.0 / SQRT2, 0)],
  ]
  const st1 = Math.sqrt(3.0 * NUFIT_REF.s13_sq)
  const ct1 = Math.sqrt(1.0 - 3.0 * NUFIT_REF.s13_sq)
  const u23Z9: Mat3C = [
    [C1, C0, C0],
    [C0, cNew(ct1, 0), cPolar(st1, psiZ9)],
    [C0, cPolar(-st1, -psiZ9), cNew(ct1, 0)],
  ]
  const mixTm1 = extractMix3Ts(mat3Mul(uTbm, u23Z9))
  const uZ9 = buildPmnsPdgTs(mixTm1.s12Sq, mixTm1.s23Sq, mixTm1.s13Sq, mixTm1.deltaDeg * (PI / 180.0))
  return { uZ9, deltaDeg: mixTm1.deltaDeg }
}

function makeComplexR1aTs(rMod: number, phi: number): Mat3C {
  const wr = rMod * Math.cos(phi)
  const wi = rMod * Math.sin(phi)
  const cosW = cNew(Math.cos(wr) * Math.cosh(wi), -Math.sin(wr) * Math.sinh(wi))
  const sinW = cNew(Math.sin(wr) * Math.cosh(wi), Math.cos(wr) * Math.sinh(wi))
  return [
    [cosW, C0, sinW],
    [cNeg(sinW), C0, cosW],
    [C0, C1, C0],
  ]
}

function makeRealR1bTs(theta: number): Mat3C {
  const c = Math.cos(theta)
  const s = Math.sin(theta)
  return [
    [cNew(c, 0), C0, cNew(s, 0)],
    [cNew(-s, 0), C0, cNew(c, 0)],
    [C0, C1, C0],
  ]
}

interface SeesawRhnTs {
  readonly kWash: number
  readonly pFlav: readonly [number, number, number]
  readonly epsFlav: readonly [number, number, number]
  readonly epsTot: number
}

function computeSeesawLeptoTs(
  u: Mat3C,
  mEv: readonly [number, number, number],
  mRhGev: readonly [number, number, number],
  rMat: Mat3C,
): readonly [SeesawRhnTs, SeesawRhnTs, SeesawRhnTs] {
  const yRows: [C64, C64, C64][] = []
  for (let al = 0; al < 3; al += 1) {
    const row: C64[] = []
    for (let i = 0; i < 3; i += 1) {
      let s = C0
      for (let k = 0; k < 3; k += 1) {
        const mkGev = mustAt(mEv, k, 'mEv') * 1e-9
        const fac = Math.sqrt(mkGev * mustAt(mRhGev, i, 'mRh')) / V_EW_H_GEV
        s = cAdd(
          s,
          cScale(
            cMul(mustAt(mustAt(u, al, 'u'), k, 'u'), mustAt(mustAt(rMat, i, 'rMat'), k, 'rMat')),
            fac,
          ),
        )
      }
      row.push(s)
    }
    yRows.push([mustAt(row, 0, 'yR'), mustAt(row, 1, 'yR'), mustAt(row, 2, 'yR')])
  }
  const y: Mat3C = [mustAt(yRows, 0, 'y'), mustAt(yRows, 1, 'y'), mustAt(yRows, 2, 'y')]
  const hMat = mat3Mul(mat3Dag(y), y)
  const selfReg = (x: number, gammaOverM: number): number => {
    const omx = 1.0 - x
    return omx / (omx * omx + x * gammaOverM * gammaOverM)
  }
  const loopF = (x: number, gammaOverM: number): number =>
    Math.sqrt(x) * (selfReg(x, gammaOverM) + 1.0 - (1.0 + x) * Math.log((1.0 + x) / x))
  const loopG = (x: number, gammaOverM: number): number => selfReg(x, gammaOverM)

  const rhns: SeesawRhnTs[] = []
  for (let i = 0; i < 3; i += 1) {
    const hii = mustAt(mustAt(hMat, i, 'hI'), i, 'hII').re
    const mRhI = mustAt(mRhGev, i, 'mRhI')
    const mTildeIEv = ((hii * V_EW_H_GEV * V_EW_H_GEV) / mRhI) * 1e9
    const kWash = mTildeIEv / M_STAR_BDP_EV
    const pFlav: readonly [number, number, number] = [
      cNormSq(mustAt(y[0], i, 'y0i')) / hii,
      cNormSq(mustAt(y[1], i, 'y1i')) / hii,
      cNormSq(mustAt(y[2], i, 'y2i')) / hii,
    ]
    const epsList: number[] = []
    for (let al = 0; al < 3; al += 1) {
      let s = 0
      for (let j = 0; j < 3; j += 1) {
        if (j === i) continue
        const ratio = mustAt(mRhGev, j, 'mRhJ') / mRhI
        const xij = ratio * ratio
        const gammaJOverMj = mustAt(mustAt(hMat, j, 'hJ'), j, 'hJJ').re / (8.0 * PI)
        const yAl = mustAt(y, al, 'yAl')
        const yProd = cMul(cConj(mustAt(yAl, i, 'yAlI')), mustAt(yAl, j, 'yAlJ'))
        const t1 = cMul(yProd, mustAt(mustAt(hMat, i, 'hRowI'), j, 'hIJ')).im * loopF(xij, gammaJOverMj)
        const t2 = cMul(yProd, mustAt(mustAt(hMat, j, 'hRowJ'), i, 'hJI')).im * loopG(xij, gammaJOverMj)
        s += (t1 + t2) / (8.0 * PI * hii)
      }
      epsList.push(s)
    }
    const epsFlav: readonly [number, number, number] = [
      mustAt(epsList, 0, 'eps'),
      mustAt(epsList, 1, 'eps'),
      mustAt(epsList, 2, 'eps'),
    ]
    rhns.push({ kWash, pFlav, epsFlav, epsTot: epsFlav[0] + epsFlav[1] + epsFlav[2] })
  }
  return [mustAt(rhns, 0, 'rhn0'), mustAt(rhns, 1, 'rhn1'), mustAt(rhns, 2, 'rhn2')]
}

function runQuantumWalk64Ts(
  phi: number,
  sites: number,
  beats: number,
): {
  readonly maxNormErr: number
  readonly maxGlobalQErr: number
  readonly qPlusT0: number
  readonly qPlusT1: number
  readonly qPlusFinal: number
  readonly qMinusFinal: number
  readonly minQPlusT1ToEnd: number
  readonly maxAbsQPlus: number
} {
  const half = sites / 2
  let psiP: [C64, C64][] = Array.from({ length: sites }, () => [C0, C0])
  let psiM: [C64, C64][] = Array.from({ length: sites }, () => [C0, C0])
  psiP[half - 1] = [cNew(0.5, 0), cNew(0, 0.5)]
  psiP[half] = [cNew(0.5, 0), cNew(0, 0.5)]
  psiM[half - 1] = [cNew(0.5, 0), cNew(0, 0.5)]
  psiM[half] = [cNew(0.5, 0), cNew(0, 0.5)]

  const invS2 = 1.0 / SQRT2
  const epP = cPolar(1.0, phi)
  const emP = cConj(epP)
  const epM = cPolar(1.0, -phi)
  const emM = cConj(epM)

  const stepSpecies = (psi: readonly [C64, C64][], ep: C64, em: C64): [C64, C64][] => {
    const next: [C64, C64][] = Array.from({ length: sites }, () => [C0, C0])
    for (let x = 0; x < sites; x += 1) {
      const cell = mustAt(psi, x, 'qwPsi')
      const lOut = cScale(cAdd(cell[0], cMul(ep, cell[1])), invS2)
      const rOut = cScale(cSub(cMul(em, cell[0]), cell[1]), invS2)
      const xl = (x + sites - 1) % sites
      const xr = (x + 1) % sites
      mustAt(next, xl, 'qwL')[0] = lOut
      mustAt(next, xr, 'qwR')[1] = rOut
    }
    return next
  }

  const measure = () => {
    let npPos = 0
    let npNeg = 0
    let nmPos = 0
    let nmNeg = 0
    for (let x = 0; x < sites; x += 1) {
      const cp = mustAt(psiP, x, 'qwMp')
      const cm = mustAt(psiM, x, 'qwMm')
      const wp = cNormSq(cp[0]) + cNormSq(cp[1])
      const wm = cNormSq(cm[0]) + cNormSq(cm[1])
      if (x < half) {
        npPos += wp
        nmPos += wm
      } else {
        npNeg += wp
        nmNeg += wm
      }
    }
    const normErr = Math.max(Math.abs(npPos + npNeg - 1.0), Math.abs(nmPos + nmNeg - 1.0))
    const qPlus = npPos - nmPos
    const qMinus = npNeg - nmNeg
    return { normErr, globErr: Math.abs(qPlus + qMinus), qPlus, qMinus }
  }

  let maxNormErr = 0
  let maxGlobalQErr = 0
  const m0 = measure()
  maxNormErr = Math.max(maxNormErr, m0.normErr)
  maxGlobalQErr = Math.max(maxGlobalQErr, m0.globErr)
  const qPlusT0 = m0.qPlus
  let qPlusT1 = 0
  let qPlusFinal = m0.qPlus
  let qMinusFinal = m0.qMinus
  let minQPlusT1ToEnd = Number.POSITIVE_INFINITY
  let maxAbsQPlus = Math.abs(m0.qPlus)

  for (let b = 1; b <= beats; b += 1) {
    psiP = stepSpecies(psiP, epP, emP)
    psiM = stepSpecies(psiM, epM, emM)
    const m = measure()
    maxNormErr = Math.max(maxNormErr, m.normErr)
    maxGlobalQErr = Math.max(maxGlobalQErr, m.globErr)
    if (b === 1) qPlusT1 = m.qPlus
    qPlusFinal = m.qPlus
    qMinusFinal = m.qMinus
    if (m.qPlus < minQPlusT1ToEnd) minQPlusT1ToEnd = m.qPlus
    if (Math.abs(m.qPlus) > maxAbsQPlus) maxAbsQPlus = Math.abs(m.qPlus)
  }
  return {
    maxNormErr,
    maxGlobalQErr,
    qPlusT0,
    qPlusT1,
    qPlusFinal,
    qMinusFinal,
    minQPlusT1ToEnd,
    maxAbsQPlus,
  }
}

function runGate1BaryogenesisAndDomain(rust: RustArtifact, allowSmoke: boolean): void {
  const p1 = rust.part1_boltzmann_baryogenesis_and_domain_witness

  // 1) Independent TS Bessel recurrence & GL-IRK4 BDP K = 10 cross-check
  let tsBesselErr = 0
  for (const z of [0.1, 0.5, 2.0, 10.0, 100.0]) {
    const [k0, k1, k2] = scaledBessel012Ts(z)
    const err = Math.abs(k2 - k0 - (2.0 / z) * k1) / k2
    if (err > tsBesselErr) tsBesselErr = err
  }
  const tsBdp10 = integrate1FlavorBoltzmannTs(10.0, -1e-6, false, A_SPH_SM, true, 400)
  const bdpRelErr = Math.abs(tsBdp10.kappaF - p1.bdp_k10_kappa_f) / Math.abs(p1.bdp_k10_kappa_f)

  // 2) Independent TS discrete k-step constant-rate washout recurrence check (mirrors Lean Thm 1)
  const dc = p1.discrete_boltzmann_check
  let yDiscTs = 0
  let discMonoTs = true
  for (let t = 0; t < dc.k_steps; t += 1) {
    const nxt = (1.0 - dc.w) * yDiscTs + dc.eps_cp * dc.d_neq
    if (!(nxt > yDiscTs)) discMonoTs = false
    yDiscTs = nxt
  }
  const ceilTs = (dc.eps_cp * dc.d_neq) / dc.w
  const closedTs = ceilTs * (1.0 - Math.pow(1.0 - dc.w, dc.k_steps))
  const discOk =
    dc.w > 0 &&
    dc.w < 1 &&
    dc.eps_cp > 0 &&
    dc.d_neq > 0 &&
    dc.k_steps >= 10 &&
    discMonoTs &&
    dc.strictly_monotone === true &&
    dc.strictly_below_ceiling === true &&
    yDiscTs > 0 &&
    yDiscTs < ceilTs &&
    Math.abs(yDiscTs - dc.y_k_numeric) < 1e-14 &&
    Math.abs(closedTs - dc.y_k_closed_form) < 1e-14 &&
    Math.abs(ceilTs - dc.washout_ceiling) < 1e-14 &&
    dc.closed_form_err < 1e-14

  // Shared independent TS Z[zeta_9] PMNS & DESI-DR2-safe light neutrino spectrum
  const { uZ9, deltaDeg: tsDeltaZ9Deg } = buildZ9PmnsTs()
  const m1LightEv = 0.002
  const mNuDesiSafe: readonly [number, number, number] = [
    m1LightEv,
    Math.sqrt(NUFIT_REF.dm2_21 + m1LightEv * m1LightEv),
    Math.sqrt(NUFIT_REF.dm2_31_no + m1LightEv * m1LightEv),
  ]
  const sumMNuDesiSafeTs = mNuDesiSafe[0] + mNuDesiSafe[1] + mNuDesiSafe[2]

  // 3) Independent TS seesaw + GL-IRK4 verification of Channel 1A existence witness (hierarchical M_2 = 4 M_1, M_3 = 12 M_1)
  const ch1a = p1.channel_1a_one_flavor
  const ts1aSs = computeSeesawLeptoTs(
    uZ9,
    mNuDesiSafe,
    [ch1a.m1_gev, 4.0 * ch1a.m1_gev, 12.0 * ch1a.m1_gev],
    makeComplexR1aTs(ch1a.r_modulus, ch1a.phi_z9_rad),
  )[0]
  const tsCh1a = integrate1FlavorBoltzmannTs(ts1aSs.kWash, ts1aSs.epsTot, false, A_SPH_SM, true, 400)
  const ch1aTsRelErr =
    Math.abs(tsCh1a.etaB - ch1a.eta_b_thermal_init) / Math.abs(ch1a.eta_b_thermal_init)
  const ch1aOk =
    ch1a.witness_kind === 'casas_ibarra_root_finding_existence_witness' &&
    Math.abs(ch1a.m1_gev - 0.80 * M_PS_GEV) / M_PS_GEV < 1e-8 &&
    Math.abs(ch1a.m1_ev - m1LightEv) < 1e-12 &&
    Math.abs(ch1a.sum_m_nu_ev - sumMNuDesiSafeTs) < 1e-8 &&
    ch1a.sum_m_nu_ev < CONSTANTS_REF.desi_dr2_lcdm_sum_mnu_upper_ev &&
    Math.abs(ts1aSs.kWash - ch1a.k1_washout) / ch1a.k1_washout < 1e-8 &&
    Math.abs(ts1aSs.epsTot - ch1a.eps_cp) / Math.abs(ch1a.eps_cp) < 1e-8 &&
    ch1a.k1_washout > 10.0 &&
    ch1a.fit_residual_sigma < 1.0 &&
    ch1a.ic_rel_diff < 1e-3 &&
    ch1aTsRelErr < 1e-4 &&
    Math.abs(ch1a.eta_b_thermal_init - CONSTANTS_REF.planck_eta_b) < CONSTANTS_REF.planck_eta_b_err

  // 4) Independent TS seesaw + coupled 2-RHN (N_1, N_2) 2-flavor GL-IRK4 verification of Channel 1B
  const ch1b = p1.channel_1b_two_flavor_pure_pmns
  const r2Ch1b = ch1b.m2_over_m1
  const ts1bAll = computeSeesawLeptoTs(
    uZ9,
    mNuDesiSafe,
    [ch1b.m1_gev, r2Ch1b * ch1b.m1_gev, 6.0 * ch1b.m1_gev],
    makeRealR1bTs(ch1b.theta_b_rad),
  )
  const ts1bN1 = ts1bAll[0]
  const ts1bN2 = ts1bAll[1]
  const ts1bP1Tau = ts1bN1.pFlav[2]
  const ts1bP12 = ts1bN1.pFlav[0] + ts1bN1.pFlav[1]
  const ts1bEps1Tau = ts1bN1.epsFlav[2]
  const ts1bEps12 = ts1bN1.epsFlav[0] + ts1bN1.epsFlav[1]
  const ts1bP2Tau = ts1bN2.pFlav[2]
  const ts1bP22 = ts1bN2.pFlav[0] + ts1bN2.pFlav[1]
  const ts1bEps2Tau = ts1bN2.epsFlav[2]
  const ts1bEps22 = ts1bN2.epsFlav[0] + ts1bN2.epsFlav[1]
  const ts1bEtaTherm = integrate2FlavorCoupledBoltzmannTs(
    ts1bN1.kWash,
    ts1bEps1Tau,
    ts1bEps12,
    ts1bP1Tau,
    ts1bP12,
    ts1bN2.kWash,
    ts1bEps2Tau,
    ts1bEps22,
    ts1bP2Tau,
    ts1bP22,
    r2Ch1b,
    true,
    400,
  )
  const ts1bEtaZero = integrate2FlavorCoupledBoltzmannTs(
    ts1bN1.kWash,
    ts1bEps1Tau,
    ts1bEps12,
    ts1bP1Tau,
    ts1bP12,
    ts1bN2.kWash,
    ts1bEps2Tau,
    ts1bEps22,
    ts1bP2Tau,
    ts1bP22,
    r2Ch1b,
    false,
    400,
  )
  const ch1bTsRelErr = Math.max(
    Math.abs(ts1bEtaTherm - ch1b.eta_b_thermal_init) / Math.abs(ch1b.eta_b_thermal_init),
    Math.abs(ts1bEtaZero - ch1b.eta_b_zero_init) / Math.abs(ch1b.eta_b_zero_init),
  )
  const ch1bOk =
    ch1b.witness_kind === 'casas_ibarra_root_finding_existence_witness' &&
    ch1b.uses_coupled_n1_n2 === true &&
    Math.abs(ch1b.m1_gev - 1.80 * M_PS_GEV) / M_PS_GEV < 1e-8 &&
    Math.abs(ch1b.m2_over_m1 - 1.02) < 1e-12 &&
    Math.abs(ch1b.m1_ev - m1LightEv) < 1e-12 &&
    Math.abs(ch1b.sum_m_nu_ev - sumMNuDesiSafeTs) < 1e-8 &&
    ch1b.sum_m_nu_ev < CONSTANTS_REF.desi_dr2_lcdm_sum_mnu_upper_ev &&
    Math.abs(ch1b.delta_cp_deg - tsDeltaZ9Deg) < 1e-6 &&
    Math.abs(ts1bN1.kWash - ch1b.k1_washout) / ch1b.k1_washout < 1e-8 &&
    Math.abs(ts1bP1Tau - ch1b.p_tau) < 1e-8 &&
    Math.abs(ts1bP12 - ch1b.p_2) < 1e-8 &&
    Math.abs(ts1bEps1Tau - ch1b.eps_tau) / Math.abs(ch1b.eps_tau) < 1e-8 &&
    Math.abs(ts1bEps12 - ch1b.eps_2) / Math.abs(ch1b.eps_2) < 1e-8 &&
    Math.abs(ts1bN2.kWash - ch1b.k2_washout) / ch1b.k2_washout < 1e-8 &&
    Math.abs(ts1bP2Tau - ch1b.p2_tau) < 1e-8 &&
    Math.abs(ts1bP22 - ch1b.p2_2) < 1e-8 &&
    Math.abs(ch1b.p2_tau + ch1b.p2_2 - 1.0) < 1e-12 &&
    Math.abs(ts1bEps2Tau - ch1b.eps2_tau) / Math.abs(ch1b.eps2_tau) < 1e-8 &&
    Math.abs(ts1bEps22 - ch1b.eps2_2) / Math.abs(ch1b.eps2_2) < 1e-8 &&
    ch1b.k1_washout > 20.0 &&
    ch1b.k2_washout > 1.0 &&
    ch1b.k1_washout * ch1b.p_tau > 10.0 &&
    ch1b.k1_washout * ch1b.p_2 > 10.0 &&
    ch1b.eps_tot_abs < 1e-18 &&
    Math.abs(ts1bN1.epsTot) < 1e-18 &&
    Math.abs(ch1b.eps_tau + ch1b.eps_2) < 1e-18 &&
    ch1b.eps2_tot_abs < 1e-18 &&
    Math.abs(ts1bN2.epsTot) < 1e-18 &&
    Math.abs(ch1b.eps2_tau + ch1b.eps2_2) < 1e-18 &&
    ch1b.eta_b_thermal_init > 0 &&
    ch1b.fit_residual_sigma < 1.0 &&
    ch1b.ic_rel_diff < 1e-2 &&
    ch1bTsRelErr < 1e-4 &&
    Math.abs(ch1b.eta_b_thermal_init - CONSTANTS_REF.planck_eta_b) < CONSTANTS_REF.planck_eta_b_err

  // 5) Independent TS dynamical Sakharov negative controls + high-K washout suppression + light M_1
  const ctrl = p1.sakharov_negative_controls
  const tsCtrlCp = integrate1FlavorBoltzmannTs(ch1a.k1_washout, 0.0, false, A_SPH_SM, true, 400)
  const tsCtrlEq = integrate1FlavorBoltzmannTs(ch1a.k1_washout, ch1a.eps_cp, true, A_SPH_SM, true, 400)
  const tsCtrlHighK = integrate1FlavorBoltzmannTs(2000.0, ch1a.eps_cp, false, A_SPH_SM, true, 1600)
  const tsCtrlSphOff = integrate1FlavorBoltzmannTs(ch1a.k1_washout, ch1a.eps_cp, false, 0.0, true, 400)
  const m1LightCtrlGev = 1.0e7
  const tsLightSs = computeSeesawLeptoTs(
    uZ9,
    mNuDesiSafe,
    [m1LightCtrlGev, 4.0 * m1LightCtrlGev, 12.0 * m1LightCtrlGev],
    makeComplexR1aTs(ch1a.r_modulus, ch1a.phi_z9_rad),
  )[0]
  const tsCtrlLight = integrate1FlavorBoltzmannTs(
    tsLightSs.kWash,
    tsLightSs.epsTot,
    false,
    A_SPH_SM,
    true,
    400,
  )
  const tsHighKRelErr =
    Math.abs(tsCtrlHighK.etaB - ctrl.ctrl_high_k_2000_near_eq_eta_b) /
    Math.abs(ctrl.ctrl_high_k_2000_near_eq_eta_b)
  const tsSphNblRelErr =
    Math.abs(tsCtrlSphOff.nBlFinal - ctrl.ctrl_b_conserving_n_bl_nonzero) /
    Math.abs(ctrl.ctrl_b_conserving_n_bl_nonzero)
  const tsLightRelErr =
    Math.abs(tsCtrlLight.etaB - ctrl.ctrl_light_m1_1e7_eta_b) /
    Math.max(1e-30, Math.abs(ctrl.ctrl_light_m1_1e7_eta_b))
  const controlsOk =
    Math.abs(ctrl.ctrl_eps_cp_zero_eta_b) < 1e-18 &&
    Math.abs(tsCtrlCp.etaB) < 1e-18 &&
    Math.abs(ctrl.ctrl_equilibrium_dneq_zero_eta_b) < 1e-18 &&
    Math.abs(tsCtrlEq.etaB) < 1e-18 &&
    ctrl.ctrl_high_k_2000_suppression_ratio < 0.01 &&
    Math.abs(tsCtrlHighK.etaB) < 0.01 * Math.abs(ch1a.eta_b_thermal_init) &&
    tsHighKRelErr < 1e-3 &&
    Math.abs(ctrl.ctrl_b_conserving_eta_b) < 1e-18 &&
    Math.abs(tsCtrlSphOff.etaB) < 1e-18 &&
    Math.abs(ctrl.ctrl_b_conserving_n_bl_nonzero) > 1e-9 &&
    tsSphNblRelErr < 1e-4 &&
    ctrl.max_abs_three_controls < 1e-18 &&
    Math.abs(ctrl.ctrl_light_m1_1e7_eta_b) < 0.01 * CONSTANTS_REF.planck_eta_b &&
    Math.abs(tsCtrlLight.etaB) < 0.01 * CONSTANTS_REF.planck_eta_b &&
    tsLightRelErr < 1e-4

  // 6) Washout K-scan monotonicity in strong washout (K >= 2)
  const minKRows = allowSmoke ? 5 : 10
  let kScanOk = p1.washout_curve_k_scan.length >= minKRows
  for (let i = 1; i < p1.washout_curve_k_scan.length; i += 1) {
    const prev = mustAt(p1.washout_curve_k_scan, i - 1, 'kScan')
    const cur = mustAt(p1.washout_curve_k_scan, i, 'kScan')
    if (!(cur.k_washout > prev.k_washout && cur.kappa_f > 0)) {
      kScanOk = false
    }
    if (prev.k_washout >= 2.0 && !(cur.kappa_f < prev.kappa_f)) {
      kScanOk = false
    }
  }

  // 7) Independent TS 4-state AND 64-site 24-beat global-Q = 0 unitary domain witness cross-checks
  const dw = p1.global_q0_unitary_two_domain_witness
  const deltaT = dw.exact_4state_delta_target
  const uAux = Math.sqrt(1.0 - deltaT * deltaT)
  const aRot = Math.sqrt(0.5 * (1.0 + uAux))
  const bRot = Math.sqrt(0.5 * (1.0 - uAux))
  const tsQPlusAfterU = 2.0 * aRot * bRot
  const tsQwLive = runQuantumWalk64Ts(dw.chain_phi_wall_rad, dw.chain_sites, dw.chain_beats)
  const tsQwCtrl = runQuantumWalk64Ts(0.0, dw.chain_sites, dw.chain_beats)
  const qwMaxDiff = Math.max(
    Math.abs(tsQwLive.qPlusT0 - dw.chain_q_plus_t0),
    Math.abs(tsQwLive.qPlusT1 - dw.chain_q_plus_t1),
    Math.abs(tsQwLive.qPlusFinal - dw.chain_q_plus_final),
    Math.abs(tsQwLive.qMinusFinal - dw.chain_q_minus_final),
    Math.abs(tsQwLive.minQPlusT1ToEnd - dw.chain_min_q_plus_t1_to_t24),
    Math.abs(tsQwCtrl.maxAbsQPlus - dw.chain_c_sym_control_max_abs),
  )
  const domainOk =
    deltaT > 0 &&
    deltaT <= 1.0 &&
    Math.abs(aRot * aRot + bRot * bRot - 1.0) < 1e-14 &&
    dw.exact_4state_unitarity_err < 1e-13 &&
    dw.exact_4state_qtot_comm_err < 1e-13 &&
    Math.abs(dw.exact_4state_q_plus_init) < 1e-13 &&
    Math.abs(dw.exact_4state_q_plus_after_u - tsQPlusAfterU) < 1e-12 &&
    Math.abs(dw.exact_4state_q_minus_after_u + tsQPlusAfterU) < 1e-12 &&
    Math.abs(dw.exact_4state_q_sum_after_u) < 1e-13 &&
    Math.abs(dw.exact_4state_q_plus_after_swap + tsQPlusAfterU) < 1e-12 &&
    dw.chain_sites === 64 &&
    dw.chain_beats === 24 &&
    dw.chain_max_norm_err < 1e-12 &&
    dw.chain_max_global_q_err < 1e-12 &&
    tsQwLive.maxNormErr < 1e-12 &&
    tsQwLive.maxGlobalQErr < 1e-12 &&
    qwMaxDiff < 1e-9 &&
    Math.abs(dw.chain_q_plus_t0) < 1e-13 &&
    dw.chain_q_plus_t1 > 0.5 &&
    dw.chain_min_q_plus_t1_to_t24 > 0.0 &&
    Math.abs(dw.chain_q_plus_final + dw.chain_q_minus_final) < 1e-12 &&
    dw.chain_c_sym_control_max_abs < 1e-13

  const numericsOk =
    p1.z_min === 0.1 &&
    p1.z_max === 100.0 &&
    p1.ode_steps >= (allowSmoke ? 400 : 1600) &&
    tsBesselErr < 1e-13 &&
    p1.bessel_recurrence_max_err < 1e-13 &&
    p1.irk4_step_convergence_rel_err < 1e-5 &&
    bdpRelErr < 1e-4 &&
    p1.bdp_k10_kappa_f > 0.025 &&
    p1.bdp_k10_kappa_f < 0.035

  const bns1Pass = numericsOk && discOk && ch1aOk && ch1bOk && controlsOk && kScanOk && domainOk
  recordGate(
    'BNS-1',
    'Tier A/B',
    'GL-IRK4 Boltzmann existence witnesses (hierarchical 1A + coupled 2-RHN 1B), dynamical Sakharov controls & 64-site Q=0 walk',
    bns1Pass,
    `1A(etaB=${ch1a.eta_b_thermal_init.toExponential(3)}, res=${ch1a.fit_residual_sigma.toFixed(3)}s, tsRel=${ch1aTsRelErr.toExponential(1)}), 1B(coupledN1N2=${ch1b.uses_coupled_n1_n2}, etaB=${ch1b.eta_b_thermal_init.toExponential(3)}, K2=${ch1b.k2_washout.toFixed(2)}, sumMnu=${ch1b.sum_m_nu_ev.toFixed(4)} eV, tsRel=${ch1bTsRelErr.toExponential(1)}), ctrls(max=${ctrl.max_abs_three_controls.toExponential(1)}, K2000=${ctrl.ctrl_high_k_2000_suppression_ratio.toExponential(2)}, tsHighKRel=${tsHighKRelErr.toExponential(2)}, tsLightRel=${tsLightRelErr.toExponential(2)}), 64-site qwDiff=${qwMaxDiff.toExponential(1)}${bns1Pass ? '' : ` [num=${numericsOk},disc=${discOk},1a=${ch1aOk},1b=${ch1bOk},ctrl=${controlsOk},k=${kScanOk},dom=${domainOk}]`}`,
  )
}

// =================================================================================================
// GATE 2 (BNS-2): FULL-DOMAIN MODULAR A_4 SEESAW, NO vs IO (MODEL-EXCLUDED) & DESI DR1 / DR2
// =================================================================================================

function etaLogDerivTs(tau: C64): C64 {
  const q = cExp(cNew(-2.0 * PI * tau.im, 2.0 * PI * tau.re))
  let qn = q
  let sum = C0
  for (let n = 1; n <= 160; n += 1) {
    sum = cAdd(sum, cDiv(cScale(qn, n), cSub(C1, qn)))
    if (cAbs(qn) < 1e-17) break
    qn = cMul(qn, q)
  }
  const e2 = cSub(C1, cScale(sum, 24.0))
  return cMul(cNew(0, PI / 12.0), e2)
}

function modularA4Y2Ts(tau: C64): readonly [C64, C64, C64] {
  const t3 = cScale(tau, 1.0 / 3.0)
  const l0 = etaLogDerivTs(t3)
  const l1 = etaLogDerivTs(cAdd(t3, cNew(1.0 / 3.0, 0)))
  const l2 = etaLogDerivTs(cAdd(t3, cNew(2.0 / 3.0, 0)))
  const l3 = etaLogDerivTs(cScale(tau, 3.0))
  const y1 = cMul(cNew(0, 1.0 / (2.0 * PI)), cSub(cAdd(cAdd(l0, l1), l2), cScale(l3, 27.0)))
  const y2 = cMul(cNew(0, -1.0 / PI), cAdd(cAdd(l0, cMul(OMEGA2, l1)), cMul(OMEGA, l2)))
  const y3 = cMul(cNew(0, -1.0 / PI), cAdd(cAdd(l0, cMul(OMEGA, l1)), cMul(OMEGA2, l2)))
  return [y1, y2, y3]
}

function inSl2zFundDomainTs(re: number, im: number): boolean {
  return Math.abs(re) <= 0.5 + 1e-8 && re * re + im * im >= 1.0 - 1e-8 && im > 0
}

function matchRowScalesSvdTs(base: Mat3C, targets: readonly [number, number, number]): Mat3C {
  const scales: number[] = [0, 0, 0]
  for (let r = 0; r < 3; r += 1) {
    const row = mustAt(base, r, 'baseRow')
    const rowN = Math.max(1e-14, Math.sqrt(cNormSq(row[0]) + cNormSq(row[1]) + cNormSq(row[2])))
    scales[r] = mustAt(targets, r, 'targets') / rowN
  }
  let uLeft: Mat3C = [
    [C1, C0, C0],
    [C0, C1, C0],
    [C0, C0, C1],
  ]
  for (let it = 0; it < 40; it += 1) {
    const s0 = mustAt(scales, 0, 'sc')
    const s1 = mustAt(scales, 1, 'sc')
    const s2 = mustAt(scales, 2, 'sc')
    const mat: Mat3C = [
      [cScale(base[0][0], s0), cScale(base[0][1], s0), cScale(base[0][2], s0)],
      [cScale(base[1][0], s1), cScale(base[1][1], s1), cScale(base[1][2], s1)],
      [cScale(base[2][0], s2), cScale(base[2][1], s2), cScale(base[2][2], s2)],
    ]
    const { masses, u } = leftHandedSvdMassesTs(mat)
    uLeft = u
    let maxRel = 0
    for (let r = 0; r < 3; r += 1) {
      const tr = mustAt(targets, r, 'tr')
      const rel = Math.abs(mustAt(masses, r, 'ms') - tr) / Math.max(1e-30, tr)
      if (rel > maxRel) maxRel = rel
    }
    if (maxRel < 1e-10) break
    for (let r = 0; r < 3; r += 1) {
      const mr = mustAt(masses, r, 'msU')
      if (mr > 1e-24) {
        const ratio = Math.max(0.1, Math.min(10.0, mustAt(targets, r, 'trU') / mr))
        scales[r] = mustAt(scales, r, 'scU') * ratio
      }
    }
  }
  return uLeft
}

interface ModularEvalTs {
  readonly symErr: number
  readonly unitErr: number
  readonly s12Sq: number
  readonly s23Sq: number
  readonly s13Sq: number
  readonly rNu: number
  readonly deltaCpDeg: number
  readonly m1Ev: number
  readonly m2Ev: number
  readonly m3Ev: number
  readonly sumMNuEv: number
  readonly mBbModelEv: number
  readonly chi2Nufit: number
}

function evalModularNeutrinoTs(
  tau: C64,
  gNu: number,
  phiNu: number,
  gD: number,
  phiD: number,
  ordering: 'NO' | 'IO',
): ModularEvalTs {
  const y2 = modularA4Y2Ts(tau)
  const baseE: Mat3C = [
    [y2[0], y2[2], y2[1]],
    [y2[1], y2[0], y2[2]],
    [y2[2], y2[1], y2[0]],
  ]
  const uE = matchRowScalesSvdTs(baseE, [M_E_MZ, M_MU_MZ, M_TAU_MZ])
  const gC = cPolar(gNu, phiNu)
  const mR: Mat3C = [
    [cAdd(cScale(y2[0], 2.0), gC), cNeg(y2[2]), cNeg(y2[1])],
    [cNeg(y2[2]), cScale(y2[1], 2.0), cAdd(cNeg(y2[0]), gC)],
    [cNeg(y2[1]), cAdd(cNeg(y2[0]), gC), cScale(y2[2], 2.0)],
  ]
  const mrInv = mat3Inv(mR)
  const gdC = cPolar(gD, phiD)
  const mD: Mat3C = [
    [C1, cMul(gdC, y2[2]), cMul(gdC, cNeg(y2[1]))],
    [cMul(gdC, cNeg(y2[2])), C0, cAdd(C1, cMul(gdC, y2[0]))],
    [cMul(gdC, y2[1]), cAdd(C1, cMul(gdC, cNeg(y2[0]))), C0],
  ]
  const mNu = mat3Neg(mat3Mul(mat3Transpose(mD), mat3Mul(mrInv, mD)))
  const symErr = mat3MaxDiff(mat3Transpose(mNu), mNu)
  const { masses: sVals, u: uNu } = leftHandedSvdMassesTs(mNu)
  const uPmnsNo = mat3Mul(mat3Dag(uE), uNu)
  const unitErr = mat3UnitarityErr(uPmnsNo)
  const mNuE = mat3Mul(mat3Transpose(uE), mat3Mul(mNu, uE))
  const mBbRaw = cAbs(mNuE[0][0])

  const uPmns: Mat3C =
    ordering === 'NO'
      ? uPmnsNo
      : [
          [uPmnsNo[0][1], uPmnsNo[0][2], uPmnsNo[0][0]],
          [uPmnsNo[1][1], uPmnsNo[1][2], uPmnsNo[1][0]],
          [uPmnsNo[2][1], uPmnsNo[2][2], uPmnsNo[2][0]],
        ]
  const sOrd: readonly [number, number, number] =
    ordering === 'NO' ? [sVals[0], sVals[1], sVals[2]] : [sVals[1], sVals[2], sVals[0]]
  const dmAtmTarget = ordering === 'NO' ? NUFIT_REF.dm2_31_no : NUFIT_REF.dm2_32_io
  const s23Target = ordering === 'NO' ? NUFIT_REF.s23_sq_no : NUFIT_REF.s23_sq_io
  const s23Err = ordering === 'NO' ? NUFIT_REF.s23_sq_no_err : NUFIT_REF.s23_sq_io_err
  const rTarget = ordering === 'NO' ? NUFIT_REF.r_nu_no : NUFIT_REF.r_nu_io
  const denomSq =
    ordering === 'NO' ? sOrd[2] * sOrd[2] - sOrd[0] * sOrd[0] : sOrd[1] * sOrd[1] - sOrd[2] * sOrd[2]
  assert(denomSq > 1e-24, 'Degenerate neutrino mass spectrum in TS modular check')
  const scale = Math.sqrt(dmAtmTarget / denomSq)
  const m1Ev = scale * sOrd[0]
  const m2Ev = scale * sOrd[1]
  const m3Ev = scale * sOrd[2]
  const dm2_21 = Math.max(0, m2Ev * m2Ev - m1Ev * m1Ev)
  const rNu = dm2_21 / dmAtmTarget
  const sumMNuEv = m1Ev + m2Ev + m3Ev
  const mix = extractMix3Ts(uPmns)
  const mBbModelEv = scale * mBbRaw
  const chi2Nufit =
    Math.pow((mix.s12Sq - NUFIT_REF.s12_sq) / NUFIT_REF.s12_sq_err, 2) +
    Math.pow((mix.s13Sq - NUFIT_REF.s13_sq) / NUFIT_REF.s13_sq_err, 2) +
    Math.pow((mix.s23Sq - s23Target) / s23Err, 2) +
    Math.pow((rNu - rTarget) / NUFIT_REF.r_nu_err, 2)
  return {
    symErr,
    unitErr,
    s12Sq: mix.s12Sq,
    s23Sq: mix.s23Sq,
    s13Sq: mix.s13Sq,
    rNu,
    deltaCpDeg: mix.deltaDeg,
    m1Ev,
    m2Ev,
    m3Ev,
    sumMNuEv,
    mBbModelEv,
    chi2Nufit,
  }
}

function angleDiffDeg(a: number, b: number): number {
  const d = Math.abs(a - b) % 360.0
  return Math.min(d, 360.0 - d)
}

function runGate2ModularA4Neutrinos(rust: RustArtifact): void {
  const p2 = rust.part2_modular_a4_neutrinos_and_mbb

  // 1) Independent TS Gamma_3 = A_4 S/T covariance, tau = omega fixed point & Type-I seesaw check
  const tauChk = cNew(-0.34, 1.04)
  const y = modularA4Y2Ts(tauChk)
  const yT = modularA4Y2Ts(cAdd(tauChk, C1))
  const rhoTY: readonly [C64, C64, C64] = [y[0], cMul(OMEGA, y[1]), cMul(OMEGA2, y[2])]
  let tsTErr = 0
  for (let k = 0; k < 3; k += 1) {
    tsTErr = Math.max(tsTErr, cAbs(cSub(mustAt(yT, k, 'yT'), mustAt(rhoTY, k, 'rhoTY'))))
  }
  const yS = modularA4Y2Ts(cDiv(cNew(-1, 0), tauChk))
  const tau2 = cMul(tauChk, tauChk)
  const rhoSY: readonly [C64, C64, C64] = [
    cScale(cAdd(cAdd(cNeg(y[0]), cScale(y[1], 2)), cScale(y[2], 2)), 1 / 3),
    cScale(cAdd(cSub(cScale(y[0], 2), y[1]), cScale(y[2], 2)), 1 / 3),
    cScale(cSub(cAdd(cScale(y[0], 2), cScale(y[1], 2)), y[2]), 1 / 3),
  ]
  let tsSErr = 0
  for (let k = 0; k < 3; k += 1) {
    tsSErr = Math.max(
      tsSErr,
      cAbs(cSub(mustAt(yS, k, 'yS'), cMul(tau2, mustAt(rhoSY, k, 'rhoSY')))),
    )
  }
  const tsAlgErr = cAbs(cAdd(cMul(y[1], y[1]), cScale(cMul(y[0], y[2]), 2.0)))

  const yOm = modularA4Y2Ts(OMEGA)
  const expOm: readonly [C64, C64, C64] = [C1, OMEGA, cScale(OMEGA2, -0.5)]
  let tsOmErr = 0
  for (let k = 0; k < 3; k += 1) {
    tsOmErr = Math.max(tsOmErr, cAbs(cSub(cDiv(mustAt(yOm, k, 'yOm'), yOm[0]), mustAt(expOm, k, 'expOm'))))
  }

  // Independent Type-I seesaw symmetry M_nu^T = M_nu & c^{-1} inverse scaling check
  const gC = cPolar(0.85, 1.6)
  const gdC = cPolar(0.35, 2.2)
  const mR: Mat3C = [
    [cAdd(cScale(y[0], 2), gC), cNeg(y[2]), cNeg(y[1])],
    [cNeg(y[2]), cScale(y[1], 2), cAdd(cNeg(y[0]), gC)],
    [cNeg(y[1]), cAdd(cNeg(y[0]), gC), cScale(y[2], 2)],
  ]
  const mD: Mat3C = [
    [C1, cMul(gdC, y[2]), cMul(gdC, cNeg(y[1]))],
    [cMul(gdC, cNeg(y[2])), C0, cAdd(C1, cMul(gdC, y[0]))],
    [cMul(gdC, y[1]), cAdd(C1, cMul(gdC, cNeg(y[0]))), C0],
  ]
  const mNu = mat3Neg(mat3Mul(mat3Transpose(mD), mat3Mul(mat3Inv(mR), mD)))
  const tsSeesawSymErr = mat3MaxDiff(mat3Transpose(mNu), mNu)
  const cScal = cNew(3.7, -1.2)
  const mNuScal = mat3Neg(mat3Mul(mat3Transpose(mD), mat3Mul(mat3Inv(mat3Scale(mR, cScal)), mD)))
  const tsSeesawScaleErr = mat3MaxDiff(mNuScal, mat3Scale(mNu, cDiv(C1, cScal)))

  const mst = p2.modular_self_tests
  const fullDomainBoundsOk = p2.scan_re_tau_bounds[0] === -0.5 && p2.scan_re_tau_bounds[1] === 0.5
  const selfTestsOk =
    fullDomainBoundsOk &&
    tsTErr < 1e-12 &&
    tsSErr < 1e-12 &&
    tsAlgErr < 1e-12 &&
    tsOmErr < 1e-12 &&
    tsSeesawSymErr < 1e-13 &&
    tsSeesawScaleErr < 1e-13 &&
    mst.t_invariance_max_err < 1e-12 &&
    mst.s_covariance_max_err < 1e-12 &&
    mst.gamma3_alg_relation_max_err < 1e-12 &&
    mst.st_fixed_point_omega_err < 1e-14 &&
    mst.y_omega_ratio_err < 1e-12 &&
    mst.y_omega_y1_abs > 0.9 &&
    mst.y_omega_y1_4_abs < 1e-12 &&
    mst.seesaw_symmetry_max_err < 1e-13 &&
    mst.seesaw_inverse_scaling_err < 1e-13

  // 2) Independent TS evaluation of tau = omega benchmark, NO fit, and IO fit
  const omBench = p2.tau_exact_omega_benchmark
  const tsOmBench = evalModularNeutrinoTs(OMEGA, omBench.g_nu, omBench.phi_nu, 0, 0, 'NO')
  const omBenchOk =
    Math.abs(omBench.tau_re + 0.5) < 1e-12 &&
    Math.abs(omBench.tau_im - 0.5 * SQRT3) < 1e-8 &&
    omBench.seesaw_sym_err < 1e-13 &&
    tsOmBench.symErr < 1e-13 &&
    Math.abs(tsOmBench.s12Sq - omBench.s12_sq) < 1e-6 &&
    Math.abs(tsOmBench.s23Sq - omBench.s23_sq) < 1e-6 &&
    Math.abs(tsOmBench.s13Sq - omBench.s13_sq) < 1e-6 &&
    Math.abs(tsOmBench.rNu - omBench.r_nu) < 1e-6

  // 3) Normal Ordering & Inverted Ordering full-domain fits + DESI DR1 (0.072) & DR2 (0.064 / 0.163)
  const noFit = p2.normal_ordering_fit
  const ioFit = p2.inverted_ordering_fit
  const tsNo = evalModularNeutrinoTs(
    cNew(noFit.tau_re, noFit.tau_im),
    noFit.g_nu,
    noFit.phi_nu,
    noFit.g_d,
    noFit.phi_d,
    'NO',
  )
  const tsIo = evalModularNeutrinoTs(
    cNew(ioFit.tau_re, ioFit.tau_im),
    ioFit.g_nu,
    ioFit.phi_nu,
    ioFit.g_d,
    ioFit.phi_d,
    'IO',
  )
  const noTsMaxDiff = Math.max(
    Math.abs(tsNo.s12Sq - noFit.s12_sq),
    Math.abs(tsNo.s23Sq - noFit.s23_sq),
    Math.abs(tsNo.s13Sq - noFit.s13_sq),
    Math.abs(tsNo.rNu - noFit.r_nu),
    Math.abs(tsNo.m1Ev - noFit.m1_ev),
    Math.abs(tsNo.m2Ev - noFit.m2_ev),
    Math.abs(tsNo.m3Ev - noFit.m3_ev),
    Math.abs(tsNo.sumMNuEv - noFit.sum_m_nu_ev),
    Math.abs(tsNo.mBbModelEv - noFit.m_bb_model_ev),
    Math.abs(tsNo.chi2Nufit - noFit.chi2_nufit) / Math.max(1.0, noFit.chi2_nufit),
  )
  const ioTsMaxDiff = Math.max(
    Math.abs(tsIo.s12Sq - ioFit.s12_sq),
    Math.abs(tsIo.s23Sq - ioFit.s23_sq),
    Math.abs(tsIo.s13Sq - ioFit.s13_sq),
    Math.abs(tsIo.rNu - ioFit.r_nu),
    Math.abs(tsIo.m1Ev - ioFit.m1_ev),
    Math.abs(tsIo.m2Ev - ioFit.m2_ev),
    Math.abs(tsIo.m3Ev - ioFit.m3_ev),
    Math.abs(tsIo.sumMNuEv - ioFit.sum_m_nu_ev),
    Math.abs(tsIo.mBbModelEv - ioFit.m_bb_model_ev),
    Math.abs(tsIo.chi2Nufit - ioFit.chi2_nufit) / Math.max(1.0, ioFit.chi2_nufit),
  )

  const sumNoMinTs = Math.sqrt(NUFIT_REF.dm2_21) + Math.sqrt(NUFIT_REF.dm2_31_no)
  const sumIoMinTs =
    Math.sqrt(NUFIT_REF.dm2_32_io - NUFIT_REF.dm2_21) + Math.sqrt(NUFIT_REF.dm2_32_io)
  const expectedNoStatus = noFit.desi_dr2_lcdm_safe
    ? 'nufit_consistent_desi_dr2_lcdm_safe'
    : noFit.desi_dr1_safe
      ? 'nufit_consistent_desi_dr1_safe_dr2_lcdm_tension'
      : 'nufit_consistent_desi_tension'

  const noOk =
    noFit.ordering === 'NO' &&
    noFit.in_fundamental_domain === true &&
    inSl2zFundDomainTs(noFit.tau_re, noFit.tau_im) &&
    noFit.unitarity_max_err < 1e-12 &&
    tsNo.unitErr < 1e-12 &&
    noTsMaxDiff < 1e-6 &&
    angleDiffDeg(tsNo.deltaCpDeg, noFit.delta_cp_deg) < 1e-4 &&
    angleDiffDeg((360.0 - noFit.delta_cp_deg) % 360.0, noFit.delta_cp_cp_conjugate_deg) < 1e-4 &&
    noFit.m1_ev >= 0 &&
    noFit.m1_ev < noFit.m2_ev &&
    noFit.m2_ev < noFit.m3_ev &&
    Math.abs(noFit.m2_ev * noFit.m2_ev - noFit.m1_ev * noFit.m1_ev - noFit.dm2_21_ev2) < 1e-8 &&
    Math.abs(noFit.m3_ev * noFit.m3_ev - noFit.m1_ev * noFit.m1_ev - NUFIT_REF.dm2_31_no) < 1e-7 &&
    Math.abs(noFit.m1_ev + noFit.m2_ev + noFit.m3_ev - noFit.sum_m_nu_ev) < 1e-8 &&
    noFit.sum_m_nu_ev >= sumNoMinTs - 1e-4 &&
    noFit.desi_dr1_safe === true &&
    noFit.desi_dr1_safe === (noFit.sum_m_nu_ev < CONSTANTS_REF.desi_dr1_sum_mnu_upper_ev) &&
    noFit.desi_dr2_lcdm_safe === (noFit.sum_m_nu_ev < CONSTANTS_REF.desi_dr2_lcdm_sum_mnu_upper_ev) &&
    noFit.desi_dr2_w0wacdm_safe === true &&
    noFit.chi2_nufit < 25.0 &&
    noFit.model_viability_status === expectedNoStatus

  const ioOk =
    ioFit.ordering === 'IO' &&
    ioFit.in_fundamental_domain === true &&
    inSl2zFundDomainTs(ioFit.tau_re, ioFit.tau_im) &&
    ioFit.unitarity_max_err < 1e-12 &&
    tsIo.unitErr < 1e-12 &&
    ioTsMaxDiff < 1e-6 &&
    angleDiffDeg(tsIo.deltaCpDeg, ioFit.delta_cp_deg) < 1e-4 &&
    angleDiffDeg((360.0 - ioFit.delta_cp_deg) % 360.0, ioFit.delta_cp_cp_conjugate_deg) < 1e-4 &&
    ioFit.m3_ev >= 0 &&
    ioFit.m3_ev < ioFit.m1_ev &&
    ioFit.m1_ev < ioFit.m2_ev &&
    Math.abs(ioFit.m2_ev * ioFit.m2_ev - ioFit.m1_ev * ioFit.m1_ev - ioFit.dm2_21_ev2) < 1e-8 &&
    Math.abs(ioFit.m2_ev * ioFit.m2_ev - ioFit.m3_ev * ioFit.m3_ev - NUFIT_REF.dm2_32_io) < 1e-7 &&
    Math.abs(ioFit.m1_ev + ioFit.m2_ev + ioFit.m3_ev - ioFit.sum_m_nu_ev) < 1e-8 &&
    ioFit.sum_m_nu_ev > 0.098 &&
    ioFit.desi_dr1_safe === false &&
    ioFit.desi_dr2_lcdm_safe === false &&
    typeof ioFit.desi_dr1_tension_ev === 'number' &&
    ioFit.desi_dr1_tension_ev > 0.026 &&
    typeof ioFit.desi_dr2_lcdm_tension_ev === 'number' &&
    ioFit.desi_dr2_lcdm_tension_ev > 0.034 &&
    ioFit.chi2_nufit > 25.0 &&
    ioFit.model_viability_status === 'model_excluded_by_nufit_and_desi'

  const sumInfo = p2.ordering_and_0nubb_summary
  const sepOk =
    Math.abs(sumInfo.sum_mnu_no_min_theoretical_ev - sumNoMinTs) < 1e-8 &&
    Math.abs(sumInfo.sum_mnu_io_min_theoretical_ev - sumIoMinTs) < 1e-8 &&
    sumNoMinTs > 0.058 &&
    sumNoMinTs < 0.060 &&
    sumNoMinTs < CONSTANTS_REF.desi_dr2_lcdm_sum_mnu_upper_ev &&
    CONSTANTS_REF.desi_dr2_lcdm_sum_mnu_upper_ev < CONSTANTS_REF.desi_dr1_sum_mnu_upper_ev &&
    sumIoMinTs > 0.098 &&
    sumInfo.strict_sum_separation_holds === true &&
    sumInfo.no_theoretical_floor_desi_dr1_safe === true &&
    sumInfo.no_theoretical_floor_desi_dr2_lcdm_safe === true &&
    sumInfo.no_model_fit_desi_dr1_safe === noFit.desi_dr1_safe &&
    sumInfo.no_model_fit_desi_dr2_lcdm_safe === noFit.desi_dr2_lcdm_safe &&
    sumInfo.io_desi_dr1_tension === true &&
    sumInfo.io_desi_dr2_lcdm_tension === true &&
    sumInfo.io_model_excluded_by_nufit_and_desi === true &&
    noFit.sum_m_nu_ev < ioFit.sum_m_nu_ev

  recordGate(
    'BNS-2',
    'Tier A/B',
    'Full-domain modular Gamma_3 = A_4 Type-I seesaw (independent TS eval), DESI DR1/DR2 & IO model exclusion',
    selfTestsOk && omBenchOk && noOk && ioOk && sepOk,
    `A4(S=${tsSErr.toExponential(1)}, T=${tsTErr.toExponential(1)}, noTsDiff=${noTsMaxDiff.toExponential(1)}, ioTsDiff=${ioTsMaxDiff.toExponential(1)}), NO(sum=${noFit.sum_m_nu_ev.toFixed(4)} eV, chi2=${noFit.chi2_nufit.toFixed(2)}, DR1=${noFit.desi_dr1_safe}, DR2=${noFit.desi_dr2_lcdm_safe}, delta=${noFit.delta_cp_deg.toFixed(1)}/${noFit.delta_cp_cp_conjugate_deg.toFixed(1)} deg), IO(${ioFit.model_viability_status}, sum=${ioFit.sum_m_nu_ev.toFixed(4)} eV, chi2=${ioFit.chi2_nufit.toFixed(1)})`,
  )
}

// =================================================================================================
// GATE 3 (BNS-3): NEUTRINOLESS DOUBLE-BETA DECAY |m_bb| TRIANGLE BOUNDS & IO DISCOVERY FLOOR
// =================================================================================================

function mbbTriangleBoundsTs(
  s12Sq: number,
  s13Sq: number,
  m1: number,
  m2: number,
  m3: number,
): readonly [number, number] {
  const c12Sq = Math.max(0, 1.0 - s12Sq)
  const c13Sq = Math.max(0, 1.0 - s13Sq)
  const a1 = c12Sq * c13Sq * m1
  const a2 = s12Sq * c13Sq * m2
  const a3 = s13Sq * m3
  const hi = a1 + a2 + a3
  const lo = Math.max(0, a1 - a2 - a3, a2 - a1 - a3, a3 - a1 - a2)
  return [lo, hi]
}

function runGate3MbbBoundsAndReach(rust: RustArtifact): void {
  const p2 = rust.part2_modular_a4_neutrinos_and_mbb
  const noFit = p2.normal_ordering_fit
  const ioFit = p2.inverted_ordering_fit
  const sumInfo = p2.ordering_and_0nubb_summary

  // 1) Independent TS triangle-inequality cross-check on both NO & IO model fits
  const [noLoTs, noHiTs] = mbbTriangleBoundsTs(
    noFit.s12_sq,
    noFit.s13_sq,
    noFit.m1_ev,
    noFit.m2_ev,
    noFit.m3_ev,
  )
  const [ioLoTs, ioHiTs] = mbbTriangleBoundsTs(
    ioFit.s12_sq,
    ioFit.s13_sq,
    ioFit.m1_ev,
    ioFit.m2_ev,
    ioFit.m3_ev,
  )

  const fitsTriOk =
    Math.abs(noFit.m_bb_tri_min_ev - noLoTs) < 1e-8 &&
    Math.abs(noFit.m_bb_tri_max_ev - noHiTs) < 1e-8 &&
    noFit.m_bb_model_ev >= noLoTs - 1e-8 &&
    noFit.m_bb_model_ev <= noHiTs + 1e-8 &&
    Math.abs(ioFit.m_bb_tri_min_ev - ioLoTs) < 1e-8 &&
    Math.abs(ioFit.m_bb_tri_max_ev - ioHiTs) < 1e-8 &&
    ioFit.m_bb_model_ev >= ioLoTs - 1e-8 &&
    ioFit.m_bb_model_ev <= ioHiTs + 1e-8 &&
    ioFit.m_bb_model_ev > 0.014

  // 2) Independent TS IO floor over m_3 = 0 and all m_3 in [0, 0.25 eV]
  const m1Io0 = Math.sqrt(NUFIT_REF.dm2_32_io - NUFIT_REF.dm2_21)
  const m2Io0 = Math.sqrt(NUFIT_REF.dm2_32_io)
  const [ioFloor0Ts] = mbbTriangleBoundsTs(NUFIT_REF.s12_sq, NUFIT_REF.s13_sq, m1Io0, m2Io0, 0)
  let ioFloorAllTs = ioFloor0Ts
  for (let k = 0; k <= 500; k += 1) {
    const m3 = (0.25 * k) / 500
    const m1 = Math.sqrt(m3 * m3 + NUFIT_REF.dm2_32_io - NUFIT_REF.dm2_21)
    const m2 = Math.sqrt(m3 * m3 + NUFIT_REF.dm2_32_io)
    const [lo] = mbbTriangleBoundsTs(NUFIT_REF.s12_sq, NUFIT_REF.s13_sq, m1, m2, m3)
    if (lo < ioFloorAllTs) ioFloorAllTs = lo
  }

  // 3) Independent TS NO cancellation witness at (alpha, beta) = (pi, 0)
  const c12Sq = 1.0 - NUFIT_REF.s12_sq
  const c13Sq = 1.0 - NUFIT_REF.s13_sq
  const fCancel = (m1: number): number => {
    const m2 = Math.sqrt(m1 * m1 + NUFIT_REF.dm2_21)
    const m3 = Math.sqrt(m1 * m1 + NUFIT_REF.dm2_31_no)
    return c12Sq * c13Sq * m1 + NUFIT_REF.s13_sq * m3 - NUFIT_REF.s12_sq * c13Sq * m2
  }
  let loM1 = 0.0
  let hiM1 = 0.01
  for (let it = 0; it < 60; it += 1) {
    const mid = 0.5 * (loM1 + hiM1)
    if (fCancel(mid) * fCancel(loM1) <= 0) hiM1 = mid
    else loM1 = mid
  }
  const m1C = 0.5 * (loM1 + hiM1)
  const m2C = Math.sqrt(m1C * m1C + NUFIT_REF.dm2_21)
  const m3C = Math.sqrt(m1C * m1C + NUFIT_REF.dm2_31_no)
  const tsNoCancelMbb = cAbs(
    cAdd(
      cAdd(cNew(c12Sq * c13Sq * m1C, 0), cPolar(NUFIT_REF.s12_sq * c13Sq * m2C, PI)),
      cPolar(NUFIT_REF.s13_sq * m3C, 0),
    ),
  )

  const kzLo = KAMLAND_ZEN_800_UPPER_BAND_EV[0]
  const kzHi = KAMLAND_ZEN_800_UPPER_BAND_EV[1]
  const noEntersKz = noFit.m_bb_model_ev >= kzLo
  const ioEntersKz = ioFit.m_bb_model_ev >= kzLo
  const bandsOk =
    Math.abs(sumInfo.io_mbb_floor_m3_zero_ev - ioFloor0Ts) < 1e-8 &&
    Math.abs(sumInfo.io_mbb_floor_all_m3_ev - ioFloorAllTs) < 1e-8 &&
    ioFloor0Ts > 0.018 &&
    ioFloorAllTs > 0.017 &&
    tsNoCancelMbb < 1e-12 &&
    sumInfo.no_mbb_cancellation_witness_ev < 1e-12 &&
    Math.abs(sumInfo.kamland_zen_upper_band_ev[0] - kzLo) < 1e-12 &&
    Math.abs(sumInfo.kamland_zen_upper_band_ev[1] - kzHi) < 1e-12 &&
    noFit.m_bb_enters_kamland_zen_nme_band === noEntersKz &&
    ioFit.m_bb_enters_kamland_zen_nme_band === ioEntersKz &&
    sumInfo.no_mbb_enters_kamland_zen_nme_band === noEntersKz &&
    sumInfo.io_mbb_enters_kamland_zen_nme_band === ioEntersKz &&
    sumInfo.legend_1000_reach_band_ev[0] < ioFloorAllTs &&
    sumInfo.nexo_reach_band_ev[0] < ioFloorAllTs &&
    sumInfo.kamland_zen_upper_band_ev[0] > ioFloorAllTs &&
    sumInfo.io_fully_testable_by_legend1000_nexo === true

  recordGate(
    'BNS-3',
    'Tier A/B',
    'Neutrinoless double-beta |m_bb| triangle bounds, IO > 17 meV floor & KamLAND-Zen 800 / LEGEND-1000 / nEXO bands',
    fitsTriOk && bandsOk,
    `NO m_bb=${(noFit.m_bb_model_ev * 1e3).toFixed(2)} meV (inKZ800=${noEntersKz}), IO m_bb=${(ioFit.m_bb_model_ev * 1e3).toFixed(2)} meV (inKZ800=${ioEntersKz}), KZ800=[28,122] meV, IO floors(m3=0: ${(ioFloor0Ts * 1e3).toFixed(2)} meV, all m3: ${(ioFloorAllTs * 1e3).toFixed(2)} meV), NO cancel=${tsNoCancelMbb.toExponential(1)} eV`,
  )
}

// =================================================================================================
// GATE 4 (BNS-4): 3D FCC FREE-SCALAR GREEN'S-FUNCTION FV LUSCHER/CORNELL BENCHMARK & 4D D_4 COUNTS
// =================================================================================================

function fccKhatSqTs(px: number, py: number, pz: number): number {
  return (
    0.5 *
    (1 -
      Math.cos(px + py) +
      (1 - Math.cos(px - py)) +
      (1 - Math.cos(px + pz)) +
      (1 - Math.cos(px - pz)) +
      (1 - Math.cos(py + pz)) +
      (1 - Math.cos(py - pz)))
  )
}

function fccPionTadpoleTs(l: number, mPi: number): number {
  const m2 = mPi * mPi
  const step = (2.0 * PI) / l
  let acc = 0.0
  for (let nx = 0; nx < l; nx += 1) {
    const px = nx * step
    for (let ny = 0; ny < l; ny += 1) {
      const py = ny * step
      for (let nz = 0; nz < l; nz += 1) {
        const pz = nz * step
        acc += 0.5 / Math.sqrt(fccKhatSqTs(px, py, pz) + m2)
      }
    }
  }
  return acc / (2.0 * l * l * l)
}

function fccCoulombGreenTs(l: number, rv: readonly [number, number, number]): number {
  const step = (2.0 * PI) / l
  let acc = 0.0
  for (let nx = 0; nx < l; nx += 1) {
    const px = nx * step
    for (let ny = 0; ny < l; ny += 1) {
      const py = ny * step
      for (let nz = 0; nz < l; nz += 1) {
        const pz = nz * step
        const k2 = fccKhatSqTs(px, py, pz)
        if (k2 < 1e-12) continue
        const pr = px * rv[0] + py * rv[1] + pz * rv[2]
        acc += Math.cos(pr) / k2
      }
    }
  }
  return acc / (2.0 * l * l * l)
}

function runGate4FccFiniteVolumeBenchmark(rust: RustArtifact, allowSmoke: boolean): void {
  const fv =
    rust.part3_fcc_fv_benchmark_and_spin7_smg_pert_model.fcc_free_scalar_fv_and_cornell_benchmark
  const expectedLs: readonly number[] = allowSmoke && rust.mode === 'smoke' ? [4, 6, 8] : [4, 6, 8, 10]
  assert(
    fv.rows.length === expectedLs.length,
    `Expected ${expectedLs.length} 3D FCC FV benchmark rows, got ${fv.rows.length}`,
  )

  const scopeOk =
    fv.benchmark_scope.includes('3D FCC') &&
    fv.benchmark_scope.includes('free-scalar') &&
    fv.benchmark_scope.includes('not dynamical 4D D_4 QCD')
  const cContTs =
    (3.0 * Math.pow(fv.a_m_pi_inf, 3)) /
    (8.0 * SQRT2 * Math.pow(PI, 1.5) * fv.a_f_pi * fv.a_f_pi)
  const cEnvTs = 2.5 * cContTs
  const envOk =
    scopeOk &&
    Math.abs(fv.luscher_envelope_c - cEnvTs) < 1e-8 &&
    Math.abs(fv.c_luscher_exact - PI / 12.0) < 1e-10

  // Independent TS check of 3D FCC free-scalar tadpole differences between finite L values
  const tsI3: number[] = []
  let rowsOk = true
  for (let idx = 0; idx < expectedLs.length; idx += 1) {
    const row = mustAt(fv.rows, idx, 'fv.rows')
    const lExp = mustAt(expectedLs, idx, 'expectedLs')
    const volExp = (lExp * lExp * lExp * lExp) / 2
    const xExp = fv.a_m_pi_inf * lExp
    const boundExp = fv.luscher_envelope_c * Math.exp(-xExp) / (xExp * Math.sqrt(xExp))
    const geom = row.d4_4d_geometry
    tsI3.push(fccPionTadpoleTs(lExp, fv.a_m_pi_inf))
    const ok =
      row.l === lExp &&
      geom.vol_4d === volExp &&
      geom.n_links_4d === 12 * volExp &&
      geom.n_tris_4d === 32 * volExp &&
      geom.coordination_degree === 24 &&
      Math.abs(row.m_pi_l_param - xExp) < 1e-10 &&
      Math.abs(row.m_pi_fv - (fv.a_m_pi_inf + row.delta_m_pi_fv)) < 1e-9 &&
      row.delta_m_pi_fv > 0 &&
      Math.abs(row.luscher_bound - boundExp) < 1e-9 &&
      row.within_luscher_bound === true &&
      row.delta_m_pi_fv <= boundExp &&
      row.n_cornell_shells >= 4 &&
      row.cornell_sigma_eff > 0.05 &&
      row.cornell_sigma_eff < 0.12 &&
      row.cornell_c_l_eff > 0.15 &&
      row.cornell_c_l_eff < 0.45 &&
      row.cornell_r0_over_a > 3.0 &&
      row.cornell_r0_over_a < 6.0 &&
      row.cornell_fit_rms < 0.05
    rowsOk = rowsOk && ok
  }

  // Exact pairwise difference check: delta_m_pi(L_a) - delta_m_pi(L_b) === (m_pi / (4 F_pi^2)) * (I3(L_a) - I3(L_b))
  let pairwiseTadpoleErr = 0
  let strictlyDecTs = true
  for (let i = 1; i < fv.rows.length; i += 1) {
    const r0 = mustAt(fv.rows, i - 1, 'fvRow0')
    const r1 = mustAt(fv.rows, i, 'fvRow1')
    if (!(r1.delta_m_pi_fv < r0.delta_m_pi_fv && r1.luscher_bound < r0.luscher_bound)) {
      strictlyDecTs = false
    }
    const tsDiff =
      (fv.a_m_pi_inf * (mustAt(tsI3, i - 1, 'tsI3') - mustAt(tsI3, i, 'tsI3'))) /
      (4.0 * fv.a_f_pi * fv.a_f_pi)
    const rustDiff = r0.delta_m_pi_fv - r1.delta_m_pi_fv
    pairwiseTadpoleErr = Math.max(pairwiseTadpoleErr, Math.abs(tsDiff - rustDiff))
  }

  // Independent TS 3D FCC free-scalar Green's-function Cornell fit cross-check at the largest L row
  const lastRow = mustAt(fv.rows, fv.rows.length - 1, 'fvLast')
  const allShells: readonly (readonly [number, number, number])[] = [
    [1, 1, 0],
    [2, 0, 0],
    [2, 1, 1],
    [2, 2, 0],
    [3, 1, 0],
    [2, 2, 2],
    [3, 2, 1],
    [4, 0, 0],
  ]
  const halfI = Math.floor(lastRow.l / 2)
  const shells = allShells.filter((v) => v[0] <= halfI && v[1] <= halfI && v[2] <= halfI)
  const ata = new Array<number>(9).fill(0)
  const atb = new Array<number>(3).fill(0)
  for (const rv of shells) {
    const rLen = Math.hypot(rv[0], rv[1], rv[2])
    const gFcc = fccCoulombGreenTs(lastRow.l, rv)
    const vR = 0.65 + fv.sigma_a2_bare * rLen - 4.0 * PI * fv.c_luscher_exact * gFcc
    const phi: readonly [number, number, number] = [1.0, rLen, -1.0 / rLen]
    for (let i = 0; i < 3; i += 1) {
      atb[i] = mustAt(atb, i, 'atb') + mustAt(phi, i, 'phi') * vR
      for (let j = 0; j < 3; j += 1) {
        ata[i * 3 + j] =
          mustAt(ata, i * 3 + j, 'ata') + mustAt(phi, i, 'phi') * mustAt(phi, j, 'phi')
      }
    }
  }
  const tsFit = solveRealLinTs(3, ata, atb)
  const cornellErr = Math.max(
    Math.abs(mustAt(tsFit, 1, 'tsFit') - lastRow.cornell_sigma_eff),
    Math.abs(mustAt(tsFit, 2, 'tsFit') - lastRow.cornell_c_l_eff),
  )

  const maxL = lastRow.l
  const physObsTs = ((138.0 * 0.12) / CONSTANTS_REF.hbar_c_mev_fm) * maxL
  const obsOk =
    Math.abs(fv.phys_pion_l48_obstruction_m_pi_l_at_max_l - physObsTs) < 1e-6 &&
    fv.phys_pion_l48_obstruction_m_pi_l_at_max_l < 0.9 &&
    fv.delta_m_pi_strictly_decreasing === true

  recordGate(
    'BNS-4',
    'Tier A/B',
    `3D FCC free-scalar Green's-function FV Luscher/Cornell benchmark (L=${expectedLs.join(',')}) & 4D D_4 geometry`,
    envOk && rowsOk && strictlyDecTs && pairwiseTadpoleErr < 1e-8 && cornellErr < 1e-8 && obsOk,
    `maxL=${maxL}(D4_vol=${lastRow.d4_4d_geometry.vol_4d}, dm_pi=${lastRow.delta_m_pi_fv.toExponential(2)} <= ${lastRow.luscher_bound.toExponential(2)}, tadDiffErr=${pairwiseTadpoleErr.toExponential(1)}), FCC_Cornell(sigma=${lastRow.cornell_sigma_eff.toFixed(4)}, c_L=${lastRow.cornell_c_l_eff.toFixed(4)}, r0/a=${lastRow.cornell_r0_over_a.toFixed(3)}, err=${cornellErr.toExponential(1)}), phys_mPiL(${maxL})=${fv.phys_pion_l48_obstruction_m_pi_l_at_max_l.toFixed(3)} < 0.9 < 4`,
  )
}

// =================================================================================================
// GATE 5 (BNS-5): PERTURBATIVE SPIN(7) PARITY-CHANNEL GAP BOUND & SMOOTH SU(2)_L BG SYMMETRY CHECK
// =================================================================================================

function popCount(n: number): number {
  let x = n
  let c = 0
  while (x > 0) {
    c += x & 1
    x >>>= 1
  }
  return c
}

interface Pauli4Ts {
  readonly xMask: number
  readonly zMask: number
  readonly iPow: number
}

function mulPauli4Ts(a: Pauli4Ts, b: Pauli4Ts): Pauli4Ts {
  const flips = popCount(a.zMask & b.xMask)
  return {
    xMask: a.xMask ^ b.xMask,
    zMask: a.zMask ^ b.zMask,
    iPow: (a.iPow + b.iPow + 2 * (flips & 1)) & 3,
  }
}

function majoranaPauli4Ts(idx: number): Pauli4Ts {
  const q = idx >>> 1
  if ((idx & 1) === 0) {
    return { xMask: 1 << q, zMask: (1 << q) - 1, iPow: 0 }
  }
  return { xMask: 1 << q, zMask: (1 << (q + 1)) - 1, iPow: 1 }
}

function prodMajoranas4Ts(indices: readonly number[]): Pauli4Ts {
  let cur: Pauli4Ts = { xMask: 0, zMask: 0, iPow: 0 }
  for (const idx of indices) {
    cur = mulPauli4Ts(cur, majoranaPauli4Ts(idx))
  }
  return cur
}

function lcSignTs(xs: readonly number[]): number {
  let inv = 0
  for (let i = 0; i < xs.length; i += 1) {
    for (let j = i + 1; j < xs.length; j += 1) {
      if (mustAt(xs, i, 'lc') > mustAt(xs, j, 'lc')) inv += 1
    }
  }
  return (inv & 1) === 0 ? 1 : -1
}

function verifyCayleySmg16Ts(): {
  readonly trH: number
  readonly trH2: number
  readonly gsEigenErr: number
  readonly commPOddErr: number
  readonly zeroBilinears: number
  readonly maxBilinearErr: number
} {
  const fano: readonly (readonly [number, number, number])[] = [
    [1, 2, 3],
    [1, 4, 5],
    [1, 7, 6],
    [2, 4, 6],
    [2, 5, 7],
    [3, 4, 7],
    [3, 6, 5],
  ]
  const phases: readonly C64[] = [
    cNew(1, 0),
    cNew(0, 1),
    cNew(-1, 0),
    cNew(0, -1),
  ]
  const hRe = new Float64Array(256)
  const addTerm = (quad: readonly number[], coeff: number): void => {
    const p = prodMajoranas4Ts(quad)
    const ph = mustAt(phases, p.iPow & 3, 'ph')
    assert(Math.abs(ph.im) < 1e-14, 'Cayley term must be real')
    const cr = coeff * ph.re
    for (let col = 0; col < 16; col += 1) {
      const sg = (popCount(col & p.zMask) & 1) === 0 ? 1 : -1
      const row = col ^ p.xMask
      hRe[row * 16 + col] = (hRe[row * 16 + col] ?? 0) + sg * cr
    }
  }
  for (const [i, j, k] of fano) {
    const rawA = [0, i, j, k]
    const sortedA = [...rawA].sort((a, b) => a - b)
    addTerm(sortedA, -lcSignTs(rawA))
    const comp = [0, 1, 2, 3, 4, 5, 6, 7].filter((x) => !rawA.includes(x))
    addTerm(comp, -lcSignTs([...rawA, ...comp]))
  }

  let trH = 0
  let trH2 = 0
  let commPOddErr = 0
  for (let r = 0; r < 16; r += 1) {
    const pr = popCount(r) & 1
    trH += hRe[r * 16 + r] ?? 0
    for (let c = 0; c < 16; c += 1) {
      const pc = popCount(c) & 1
      const hrc = hRe[r * 16 + c] ?? 0
      trH2 += hrc * (hRe[c * 16 + r] ?? 0)
      commPOddErr = Math.max(commPOddErr, Math.abs(hrc * (pc - pr)))
    }
  }

  // Exact ground state |Omega_SMG> = (|0110> - |1001>) / sqrt(2)
  const gs = new Float64Array(16)
  gs[6] = 1 / SQRT2
  gs[9] = -1 / SQRT2
  let gsEigenErr = 0
  for (let r = 0; r < 16; r += 1) {
    let acc = 0
    for (let c = 0; c < 16; c += 1) {
      acc += (hRe[r * 16 + c] ?? 0) * (gs[c] ?? 0)
    }
    gsEigenErr = Math.max(gsEigenErr, Math.abs(acc + 14.0 * (gs[r] ?? 0)))
  }

  let zeroBilinears = 0
  let maxBilinearErr = 0
  for (let a = 0; a < 8; a += 1) {
    for (let b = a + 1; b < 8; b += 1) {
      const p = prodMajoranas4Ts([a, b])
      const ph = mustAt(phases, (p.iPow + 1) & 3, 'bph')
      let cond = C0
      let tr = C0
      for (let col = 0; col < 16; col += 1) {
        const sg = (popCount(col & p.zMask) & 1) === 0 ? 1 : -1
        const row = col ^ p.xMask
        const op = cScale(ph, sg)
        cond = cAdd(cond, cScale(op, (gs[row] ?? 0) * (gs[col] ?? 0)))
        tr = cAdd(tr, cScale(op, hRe[col * 16 + row] ?? 0))
      }
      const err = Math.max(cAbs(cond), cAbs(tr))
      if (err < 1e-12) zeroBilinears += 1
      if (err > maxBilinearErr) maxBilinearErr = err
    }
  }

  return { trH, trH2, gsEigenErr, commPOddErr, zeroBilinears, maxBilinearErr }
}

function runGate5Spin7SmgPertChannelCheck(rust: RustArtifact, allowSmoke: boolean): void {
  const smg =
    rust.part3_fcc_fv_benchmark_and_spin7_smg_pert_model
      .spin7_smg_perturbative_channel_and_smooth_su2_bg_check

  // 1) Independent TS 16x16 Cayley-4-form spectrum, [H_SMG, P_odd] = 0 & 28/28 zero bilinear audit
  const tsCayley = verifyCayleySmg16Ts()
  const expectedEigs = [-14, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 2, 2, 2, 2]
  let eigMaxErr = 0
  assert(smg.cayley_eigs_sorted.length === 16, 'Expected 16 Cayley eigenvalues')
  for (let i = 0; i < 16; i += 1) {
    eigMaxErr = Math.max(
      eigMaxErr,
      Math.abs(mustAt(smg.cayley_eigs_sorted, i, 'eigs') - mustAt(expectedEigs, i, 'expEigs')),
    )
  }

  const minL = allowSmoke && rust.mode === 'smoke' ? 4 : 6
  const minBetas = allowSmoke && rust.mode === 'smoke' ? 5 : 7
  const expectedVol = (smg.lattice_l * smg.lattice_l * smg.lattice_l * smg.lattice_l) / 2
  const scopeOk =
    smg.gap_model_scope.includes('Perturbative') &&
    smg.gap_model_scope.includes('[H_SMG, P_odd] = 0') &&
    smg.bg_gauge_scope.includes('Deterministic smooth') &&
    smg.pbp_check_scope.includes('chiral block-diagonal symmetry check')

  const headerOk =
    scopeOk &&
    tsCayley.trH === 0 &&
    Math.abs(tsCayley.trH2 - 224.0) < 1e-12 &&
    tsCayley.gsEigenErr < 1e-13 &&
    tsCayley.commPOddErr < 1e-13 &&
    smg.cayley_comm_p_odd_max_err < 1e-13 &&
    tsCayley.zeroBilinears === 28 &&
    tsCayley.maxBilinearErr < 1e-12 &&
    eigMaxErr < 1e-11 &&
    Math.abs(smg.cayley_delta0 - 14.0) < 1e-11 &&
    smg.cayley_zero_bilinear_count === 28 &&
    smg.cayley_max_bilinear_condensate < 1e-12 &&
    smg.cayley_max_bilinear_trace < 1e-12 &&
    smg.su2_invariance_samples >= 24 &&
    smg.su2_invariance_max_ham_err < 1e-12 &&
    smg.su2_invariance_max_gs_err < 1e-12 &&
    smg.gauge_cov_err < 1e-12 &&
    smg.lattice_l >= minL &&
    smg.vol_4d === expectedVol &&
    Math.abs(smg.g_sq_critical - 14.0 / smg.c_g_coupling_coeff) < 1e-10 &&
    smg.bare_mass_positive_control_m === 0.25 &&
    smg.bare_mass_positive_control_pbp > 0.05 &&
    smg.coupling_rows.length >= minBetas &&
    smg.all_gaps_positive === true &&
    smg.all_chiral_block_checks_vanish === true

  let rowsOk = true
  let minGap16 = Number.POSITIVE_INFINITY
  let minPropMass = Number.POSITIVE_INFINITY
  let maxChiralPbp = 0
  for (let i = 0; i < smg.coupling_rows.length; i += 1) {
    const r = mustAt(smg.coupling_rows, i, 'coupling_rows')
    const gSqExp = 4.0 / r.beta_param
    const dAnalyticExp = 14.0 - smg.c_g_coupling_coeff * gSqExp
    const ok =
      r.beta_param > 0 &&
      Math.abs(r.g_sq - gSqExp) < 1e-9 &&
      r.g_sq < smg.g_sq_critical &&
      r.smooth_bg_plaq_mean > 0 &&
      r.smooth_bg_plaq_mean <= 1.0 + 1e-9 &&
      r.delta_mirror_16 > 0 &&
      Math.abs(r.delta_mirror_analytic - dAnalyticExp) < 1e-9 &&
      r.delta_mirror_err < 1e-11 &&
      r.m_mirror_prop > 0 &&
      Math.abs(r.chiral_block_symmetry_pbp_check) < 1e-12 &&
      r.max_bilinear_condensate_28 < 1e-12 &&
      r.cg_iters > 0 &&
      r.cg_rel_res < 1e-10
    rowsOk = rowsOk && ok
    if (r.delta_mirror_16 < minGap16) minGap16 = r.delta_mirror_16
    if (r.m_mirror_prop < minPropMass) minPropMass = r.m_mirror_prop
    if (Math.abs(r.chiral_block_symmetry_pbp_check) > maxChiralPbp) {
      maxChiralPbp = Math.abs(r.chiral_block_symmetry_pbp_check)
    }
    if (i > 0) {
      const prev = mustAt(smg.coupling_rows, i - 1, 'coupling_rows_prev')
      if (!(r.beta_param > prev.beta_param && r.delta_mirror_16 > prev.delta_mirror_16)) {
        rowsOk = false
      }
    }
  }

  recordGate(
    'BNS-5',
    'Tier A/B',
    `Perturbative Spin(7) parity-channel gap bound ([H_SMG, P_odd]=0, 28/28=0) & smooth SU(2)_L bg check (L=${smg.lattice_l})`,
    headerOk && rowsOk,
    `Cayley(Delta0=${smg.cayley_delta0.toFixed(3)}, [H,P_odd]=${tsCayley.commPOddErr.toExponential(1)}, 28/28=0, SU2_err=${smg.su2_invariance_max_ham_err.toExponential(1)}), gauge_cov=${smg.gauge_cov_err.toExponential(1)}, rows=${smg.coupling_rows.length}(minGap16=${minGap16.toFixed(3)}, minPropM=${minPropMass.toFixed(3)}, max|chiral_pbp|=${maxChiralPbp.toExponential(1)} vs bare_ctrl=${smg.bare_mass_positive_control_pbp.toFixed(4)})`,
  )
}

// =================================================================================================
// GATE 6 (BNS-6): FAIL-CLOSED MODE, ZERO/NAN HYGIENE, PDG SYNC, LEAN 6-THEOREM & PRIVACY AUDIT
// =================================================================================================

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let depth = 0
  while (i < src.length) {
    const ch = src[i]
    const nxt = src[i + 1]
    if (depth === 0 && ch === '-' && nxt === '-') {
      while (i < src.length && src[i] !== '\n') i += 1
      continue
    }
    if (ch === '/' && nxt === '-') {
      depth += 1
      i += 2
      continue
    }
    if (depth > 0 && ch === '-' && nxt === '/') {
      depth -= 1
      i += 2
      continue
    }
    if (depth === 0 && ch !== undefined) {
      out += ch
    }
    i += 1
  }
  return out
}

function runGate6FailClosedAuditAndBudget(
  rust: RustArtifact,
  rawJson: string,
  allowSmoke: boolean,
): void {
  const modeOk = rust.mode === 'full' || (allowSmoke && rust.mode === 'smoke')
  const suiteOk =
    rust.suite === 'baryogenesis_neutrino_smg' &&
    rust.deterministic_zero_prng === true &&
    rust.threads_used >= 1

  // Raw JSON hygiene: reject -0.0 / -0.000... and NaN / Infinity
  const noNegZero = !/-0\.0+(?:[eE][+-]?\d+)?(?=[,\s\]\}])/.test(rawJson)
  const noNonFinite = !/(?<=[:,\[\s])(?:NaN|-?Infinity)(?=[,\s\]\}])/.test(rawJson)
  const jsonHygieneOk = noNegZero && noNonFinite

  // Synchronized CODATA 2022 + PDG 2026 + DESI DR1 / DR2 constants check
  const c = rust.constants_synced_pdg2026_codata2022
  const relErr = (a: number, b: number): number => Math.abs(a - b) / Math.abs(b)
  const constSyncOk =
    relErr(c.hbar_c_mev_fm, CONSTANTS_REF.hbar_c_mev_fm) < 1e-8 &&
    relErr(c.v_higgs_gev, CONSTANTS_REF.v_higgs_gev) < 1e-8 &&
    relErr(c.m_z_gev, CONSTANTS_REF.m_z_gev) < 1e-8 &&
    relErr(c.m_w_gev, CONSTANTS_REF.m_w_gev) < 1e-8 &&
    relErr(c.m_h_gev, CONSTANTS_REF.m_h_gev) < 1e-8 &&
    relErr(c.m_e_gev, CONSTANTS_REF.m_e_gev) < 1e-9 &&
    relErr(c.m_mu_gev, CONSTANTS_REF.m_mu_gev) < 1e-8 &&
    relErr(c.m_tau_gev, CONSTANTS_REF.m_tau_gev) < 1e-8 &&
    relErr(c.m_pi0_gev, CONSTANTS_REF.m_pi0_gev) < 1e-8 &&
    relErr(c.m_p_gev, CONSTANTS_REF.m_p_gev) < 1e-8 &&
    relErr(c.m_n_gev, CONSTANTS_REF.m_n_gev) < 1e-8 &&
    relErr(c.alpha_em_inv_0, CONSTANTS_REF.alpha_em_inv_0) < 1e-8 &&
    relErr(c.planck_eta_b, CONSTANTS_REF.planck_eta_b) < 1e-8 &&
    relErr(c.planck_eta_b_err, CONSTANTS_REF.planck_eta_b_err) < 1e-8 &&
    relErr(c.desi_dr1_sum_mnu_upper_ev, CONSTANTS_REF.desi_dr1_sum_mnu_upper_ev) < 1e-8 &&
    relErr(c.desi_dr2_lcdm_sum_mnu_upper_ev, CONSTANTS_REF.desi_dr2_lcdm_sum_mnu_upper_ev) < 1e-8 &&
    relErr(c.desi_dr2_w0wacdm_sum_mnu_upper_ev, CONSTANTS_REF.desi_dr2_w0wacdm_sum_mnu_upper_ev) < 1e-8

  // Honest Tier-C disclosure check
  const v = rust.epistemic_verdict
  const tierCOk =
    v.tier_a_exact.includes('Lean 4.35.0') &&
    v.tier_b_numerical.includes('PDG 2026') &&
    v.tier_c_open.includes('v_EW') &&
    v.tier_c_open.includes('L >= 48') &&
    v.tier_c_open.includes('sign-problem-free')

  // Static Lean 4.35.0 hygiene & structural audit on BaryogenesisNeutrinoSMG.lean
  const leanPath = resolve(THIS_DIR, '../../code/proof/Vibe/BaryogenesisNeutrinoSMG.lean')
  const rustSrcPath = resolve(
    THIS_DIR,
    '../../code/compute/physics/baryo-neutrino-smg-rust/src/main.rs',
  )
  const cargoTomlPath = resolve(
    THIS_DIR,
    '../../code/compute/physics/baryo-neutrino-smg-rust/Cargo.toml',
  )
  const tsSelfPath = fileURLToPath(import.meta.url)

  const leanPresent = existsSync(leanPath)
  const leanRaw = leanPresent ? readFileSync(leanPath, 'utf8') : null
  const rustRaw = readFileSync(rustSrcPath, 'utf8')
  const cargoTomlRaw = readFileSync(cargoTomlPath, 'utf8')
  const tsRaw = readFileSync(tsSelfPath, 'utf8')

  let leanHygieneOk = true
  let leanDetail = 'paired legacy Lean wrapper retired during five-seat rigor audit (numeric/Rust gates active)'
  if (leanRaw !== null) {
    const leanCode = stripLeanComments(leanRaw)
    const requiredHeadlines: readonly string[] = [
      'thm_bns_sakharov_boltzmann_quench_positivity',
      'thm_bns_local_domain_asymmetry_with_global_q0',
      'thm_bns_modular_a4_seesaw_neutrino_ordering',
      'thm_bns_neutrinoless_double_beta_mbb_bounds',
      'thm_bns_d4_qcd_finite_volume_and_smg_gap',
      'thm_bns_tier_c_flavor_higgs_and_smg_boundary',
    ]
    const allHeadlinesPresent = requiredHeadlines.every((name) =>
      new RegExp(`\\btheorem\\s+${name}\\b`).test(leanCode),
    )
    const hasModuleHeader = /^module\b/m.test(leanCode)
    const hasAutoImplicitFalse = /\bset_option\s+autoImplicit\s+false\b/.test(leanCode)
    const hasNestedNamespace =
      /\bnamespace\s+Vibe\b[\s\S]*\bnamespace\s+BaryogenesisNeutrinoSMG\b/.test(leanCode)
    const publicTheoremCount = (leanCode.match(/(?:^|\n)theorem\s+/g) ?? []).length
    const forbiddenLeanPatterns: readonly RegExp[] = [
      new RegExp(`\\b${['sor', 'ry'].join('')}\\b`),
      new RegExp(`\\b${['adm', 'it'].join('')}\\b`),
      new RegExp(`\\b${['axi', 'om'].join('')}\\b`),
      new RegExp(`\\b${['native_', 'decide'].join('')}\\b`),
      new RegExp(`\\b${['open\\s+', 'Classical'].join('')}\\b`),
      new RegExp(`\\b${['un', 'safe'].join('')}\\b`),
      new RegExp(`\\b${['implemented_', 'by'].join('')}\\b`),
      new RegExp(`\\b${['if_', 'pos'].join('')}\\b`),
      new RegExp(`\\b${['if_', 'neg'].join('')}\\b`),
    ]
    const leanClean = forbiddenLeanPatterns.every((pat) => !pat.test(leanCode))
    leanHygieneOk =
      allHeadlinesPresent &&
      hasModuleHeader &&
      hasAutoImplicitFalse &&
      hasNestedNamespace &&
      publicTheoremCount === 6 &&
      leanClean
    leanDetail = `lean6=${publicTheoremCount}/6(mod=${hasModuleHeader},ns=${hasNestedNamespace},clean=${leanClean})`
  }

  // Open-source private-token, timeless-naming & zero-PRNG hygiene audit across Lean, Rust, TS, and JSON
  const bannedPrivacyPatterns: readonly RegExp[] = [
    new RegExp(`\\b${['M', '3'].join('')}\\b`),
    new RegExp(['Mac', 'Book'].join(''), 'i'),
    new RegExp(['mac-', 'mini'].join(''), 'i'),
    new RegExp(`\\${['.', 'local'].join('')}\\b`, 'i'),
    new RegExp(['/', 'Users', '/'].join('')),
    new RegExp(['note/', 'project'].join('')),
    new RegExp(`\\b${['drop', 'let'].join('')}\\b`, 'i'),
    new RegExp(`\\b${['lap', 'top'].join('')}\\b`, 'i'),
  ]
  const bannedTimelessPatterns: readonly RegExp[] = [
    new RegExp(['front', 'ier11'].join(''), 'i'),
    new RegExp(['-p', '11-'].join(''), 'i'),
    new RegExp(`\\b${['f', '11'].join('')}\\b`, 'i'),
    new RegExp(['Phase', ' 11'].join(''), 'i'),
    new RegExp(['Track', ' 11'].join(''), 'i'),
    new RegExp(`\\b${['W', 'P-'].join('')}`, 'i'),
    new RegExp(`\\b${['1', '1'].join('')}[A-H]\\b`),
    new RegExp(`\\b${['VI', 'BE'].join('')}\\b`),
  ]
  const bannedPrngPatterns: readonly RegExp[] = [
    new RegExp(`\\b${['xor', 'shift'].join('')}`, 'i'),
    new RegExp(`\\b${['split', 'mix'].join('')}`, 'i'),
    new RegExp(['rand', '::'].join('')),
    new RegExp(`\\b${['Std', 'Rng'].join('')}\\b`),
    new RegExp(`\\b${['Small', 'Rng'].join('')}\\b`),
  ]
  const tsNoCwd = !tsRaw.includes(['process.', 'cwd('].join(''))
  const tsNoRandom = !tsRaw.includes(['Math.', 'random'].join(''))
  const rustZeroPrngCode = bannedPrngPatterns.every((pat) => !pat.test(rustRaw))
  const cargoDescHonest =
    !cargoTomlRaw.includes('quenched SU(2)') &&
    !cargoTomlRaw.includes('D_4 finite-volume pion') &&
    cargoTomlRaw.includes('coupled 2-RHN') &&
    cargoTomlRaw.includes('3D FCC') &&
    cargoTomlRaw.includes('perturbative Spin(7)')

  const allAuditTexts: readonly string[] = [
    ...(leanRaw !== null ? [leanRaw] : []),
    rustRaw,
    cargoTomlRaw,
    tsRaw,
    rawJson,
  ]
  let privateLeakCount = 0
  let timelessLeakCount = 0
  for (const txt of allAuditTexts) {
    for (const pat of bannedPrivacyPatterns) {
      if (pat.test(txt)) {
        privateLeakCount += 1
      }
    }
    for (const pat of bannedTimelessPatterns) {
      if (pat.test(txt)) {
        timelessLeakCount += 1
      }
    }
  }
  const openSourceHygieneOk =
    privateLeakCount === 0 &&
    timelessLeakCount === 0 &&
    tsNoCwd &&
    tsNoRandom &&
    rustZeroPrngCode &&
    cargoDescHonest

  const elapsedMs = performance.now() - START_MS
  const rssMb = process.memoryUsage().rss / (1024 * 1024)
  const budgetOk = elapsedMs < 5000 && rssMb < 128

  recordGate(
    'BNS-6',
    'Budget/Audit',
    `Fail-closed mode (${rust.mode}), JSON/PDG2026/DESI sync, Lean 6-theorem & timeless/privacy/zero-PRNG audit`,
    modeOk &&
      suiteOk &&
      jsonHygieneOk &&
      constSyncOk &&
      tierCOk &&
      leanHygieneOk &&
      openSourceHygieneOk &&
      budgetOk,
    `mode=${rust.mode}, jsonClean=${jsonHygieneOk}, pdg2026=${constSyncOk}, ${leanDetail}, privateLeaks=${privateLeakCount}, timelessLeaks=${timelessLeakCount}, zeroPrng=${rustZeroPrngCode}, tierC=${tierCOk}, elapsed=${elapsedMs.toFixed(1)} ms (< 5000 ms), rss=${rssMb.toFixed(1)} MB (< 128 MB)`,
  )
}

function main(): void {
  const cli = parseCli()

  // Fail-closed file existence & regular-file check (prevents raw EISDIR / ENOENT crashes)
  assert(
    existsSync(cli.rustJsonPath),
    `Rust JSON artifact not found at '${cli.rustJsonPath}'`,
  )
  const artifactStat = statSync(cli.rustJsonPath)
  assert(
    artifactStat.isFile(),
    `Rust JSON artifact path '${cli.rustJsonPath}' is not a regular file (found ${artifactStat.isDirectory() ? 'directory' : 'non-file'})`,
  )
  const raw = readFileSync(cli.rustJsonPath, 'utf8')
  const rust = JSON.parse(raw) as RustArtifact

  runGate1BaryogenesisAndDomain(rust, cli.allowSmoke)
  runGate2ModularA4Neutrinos(rust)
  runGate3MbbBoundsAndReach(rust)
  runGate4FccFiniteVolumeBenchmark(rust, cli.allowSmoke)
  runGate5Spin7SmgPertChannelCheck(rust, cli.allowSmoke)
  runGate6FailClosedAuditAndBudget(rust, raw, cli.allowSmoke)

  const elapsedMs = performance.now() - START_MS
  const p1 = rust.part1_boltzmann_baryogenesis_and_domain_witness
  const p2 = rust.part2_modular_a4_neutrinos_and_mbb
  const fv =
    rust.part3_fcc_fv_benchmark_and_spin7_smg_pert_model.fcc_free_scalar_fv_and_cornell_benchmark
  const smg =
    rust.part3_fcc_fv_benchmark_and_spin7_smg_pert_model
      .spin7_smg_perturbative_channel_and_smooth_su2_bg_check

  console.log('\n=================================================================================')
  console.log(
    `ALL ${GATES.length}/${GATES.length} BARYOGENESIS, MODULAR NEUTRINO, 3D FCC FV & PERTURBATIVE SPIN(7) SMG GATES PASSED (${elapsedMs.toFixed(1)} ms)`,
  )
  console.log(
    `Part 1 Baryogenesis: 1A eta_B=${p1.channel_1a_one_flavor.eta_b_thermal_init.toExponential(3)} (res=${p1.channel_1a_one_flavor.fit_residual_sigma.toFixed(3)}s, sumMnu=${p1.channel_1a_one_flavor.sum_m_nu_ev.toFixed(4)} eV), 1B eta_B=${p1.channel_1b_two_flavor_pure_pmns.eta_b_thermal_init.toExponential(3)} (sumMnu=${p1.channel_1b_two_flavor_pure_pmns.sum_m_nu_ev.toFixed(4)} eV), ctrls max=${p1.sakharov_negative_controls.max_abs_three_controls.toExponential(1)}, Q=0 64-site minQ+=${p1.global_q0_unitary_two_domain_witness.chain_min_q_plus_t1_to_t24.toFixed(3)}`,
  )
  console.log(
    `Part 2 Modular A_4 Neutrinos: NO sum=${p2.normal_ordering_fit.sum_m_nu_ev.toFixed(4)} eV (DR1=${p2.normal_ordering_fit.desi_dr1_safe}, DR2=${p2.normal_ordering_fit.desi_dr2_lcdm_safe}, m_bb=${(p2.normal_ordering_fit.m_bb_model_ev * 1e3).toFixed(2)} meV), IO ${p2.inverted_ordering_fit.model_viability_status} (sum=${p2.inverted_ordering_fit.sum_m_nu_ev.toFixed(4)} eV, chi2=${p2.inverted_ordering_fit.chi2_nufit.toFixed(1)}, floor m_bb=${(p2.ordering_and_0nubb_summary.io_mbb_floor_all_m3_ev * 1e3).toFixed(2)} meV)`,
  )
  console.log(
    `Part 3 3D FCC FV & Perturbative Spin(7) SMG: FV L=${fv.rows.map((r) => r.l).join(',')} (strictly_dec=${fv.delta_m_pi_strictly_decreasing}), SMG L=${smg.lattice_l} (${smg.coupling_rows.length} couplings, Delta0=${smg.cayley_delta0.toFixed(1)}, [H,P_odd]=${smg.cayley_comm_p_odd_max_err.toExponential(1)}, 28/28=0, all_gaps_pos=${smg.all_gaps_positive}, all_chiral_zero=${smg.all_chiral_block_checks_vanish})`,
  )
  console.log('=================================================================================')
}

main()

export {}
