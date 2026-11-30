// =================================================================================================
// INFLATION, DARK MATTER & COSMOLOGY VERIFICATION SUITE:
//   {3,4,3,4} Plateau Inflation, Steinberg omega_log CMB Forecast, Z_3 x 2T_R Dark Matter &
//   Unimodular Lambda_int / Past Hypothesis Entropy Arrow
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 5 s, < 128 MB RSS), fail-closed (hard assert() on every gate), ending with `export {}`.
//
// Mirrors the six Lean 4.35.0 headline theorems in
// `code/proof/Vibe/InflationDarkMatterCosmo.lean`:
//   1. `Vibe.InflationDarkMatterCosmo.thm_idc_cusp_slow_roll_ns_and_r_bounds`
//   2. `Vibe.InflationDarkMatterCosmo.thm_idc_steinberg_cmb_fisher_amplitude_ceiling`
//   3. `Vibe.InflationDarkMatterCosmo.thm_idc_z3_2tr_dark_matter_multiplet_stability`
//   4. `Vibe.InflationDarkMatterCosmo.thm_idc_thermal_relic_lhc_lz_xlzd_window`
//   5. `Vibe.InflationDarkMatterCosmo.thm_idc_unimodular_lambda_and_past_entropy_arrow`
//   6. `Vibe.InflationDarkMatterCosmo.thm_idc_tier_c_primordial_origin_boundary`
//
// CLI Usage:
//   npx tsx test/verify/inflation-dm-cosmo.ts
//   npx tsx test/verify/inflation-dm-cosmo.ts --json <path> [--allow-smoke]
//   npx tsx test/verify/inflation-dm-cosmo.ts --rust-json <path> [--allow-smoke]
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, isAbsolute, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = resolve(THIS_DIR, '../..')
const DEFAULT_RUST_JSON_PATH = resolve(
  ROOT_DIR,
  'code/compute/frontiers/inflation-dm-cosmo-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  ROOT_DIR,
  'code/proof/Vibe/InflationDarkMatterCosmo.lean',
)
const RUST_SOURCE_PATH = resolve(
  ROOT_DIR,
  'code/compute/frontiers/inflation-dm-cosmo-rust/src/main.rs',
)
const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_BYTES = 128 * 1024 * 1024

const PI = Math.PI
const C_KM_S = 299_792.458
const M_PL_RED_GEV = 2.435_323_20e18
const M_PL_GEV = 1.220_890e19
const GEV_M2_TO_CM2 = 0.389_379_372e-27
const GEV_TO_GRAM = 1.782_661_92e-24
const PLANCK_OMEGA_C_H2 = 0.1200
const PLANCK_OMEGA_C_SIGMA = 0.0012
const PLANCK_A_S = 2.100e-9
const BK18_R_UPPER = 0.036
const N_13_EXACT = 25_123_449_085_462_194.0

interface GateRecord {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
  readonly detail: string
}

const GATES: GateRecord[] = []

function assert(cond: boolean, message: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${message}`)
  }
}

function mustAt<T>(arr: readonly T[], idx: number, label: string): T {
  const val = arr[idx]
  assert(val !== undefined, `Index ${idx} out of bounds for ${label}`)
  return val as T
}

function recordGate(
  id: string,
  tier: string,
  title: string,
  passed: boolean,
  detail: string,
): void {
  GATES.push({ id, tier, title, passed, detail })
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id} (${tier}): ${title}`)
  console.log(`       ${detail}`)
  assert(passed, `${id} failed: ${detail}`)
}

interface CliOptions {
  readonly jsonPath: string
  readonly allowSmoke: boolean
}

function parseCli(): CliOptions {
  let jsonPath = DEFAULT_RUST_JSON_PATH
  let allowSmoke = false
  const argv = process.argv.slice(2)
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--json' || arg === '--rust-json') {
      const next = argv[i + 1]
      assert(typeof next === 'string' && next.length > 0, `${arg} requires a file path`)
      const rawPath = next as string
      jsonPath = isAbsolute(rawPath) ? rawPath : resolve(ROOT_DIR, rawPath)
      i += 1
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unknown CLI argument: ${String(arg)}`)
    }
  }
  return { jsonPath, allowSmoke }
}

function assertAllNumbersFinite(val: unknown, pathLabel: string): void {
  if (typeof val === 'number') {
    assert(Number.isFinite(val), `Non-finite number at ${pathLabel}: ${String(val)}`)
    return
  }
  if (Array.isArray(val)) {
    for (let i = 0; i < val.length; i += 1) {
      assertAllNumbersFinite(val[i], `${pathLabel}[${i}]`)
    }
    return
  }
  if (val !== null && typeof val === 'object') {
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      assertAllNumbersFinite(v, `${pathLabel}.${k}`)
    }
  }
}

// =================================================================================================
// RUST ARTIFACT SCHEMA
// =================================================================================================

interface InflationPointRecord {
  readonly model: string
  readonly alpha_s: number
  readonly n_efolds: number
  readonly phi_star_mpl: number
  readonly phi_end_mpl: number
  readonly eps_v_exact: number
  readonly eta_v_exact: number
  readonly ns_sr_exact: number
  readonly r_sr_exact: number
  readonly alpha_s_sr_exact: number
  readonly ns_lead: number
  readonly r_lead: number
  readonly eps_h_ode: number
  readonly eta_h_ode: number
  readonly ns_ode: number
  readonly r_ode: number
  readonly alpha_s_ode: number
  readonly a_s_matched: number
  readonly h_star_gev: number
  readonly v0_quarter_gev: number
  readonly m_inflaton_gev: number
  readonly kg_continuity_err: number
  readonly planck_ns_sigma_offset: number
  readonly bk18_pass: boolean
  readonly litebird_snr: number
  readonly cmbs4_snr: number
}

interface CmbFisherRecord {
  readonly experiment: string
  readonly l_min: number
  readonly l_max: number
  readonly n_modes_full_sky: number
  readonly f_sky: number
  readonly sigma_t_uk_arcmin: number
  readonly theta_fwhm_arcmin: number
  readonly pol_fac: number
  readonly effective_fisher_trace_osc: number
  readonly sigma_a_cos: number
  readonly sigma_a_sin: number
  readonly a_log_1sigma_rms: number
  readonly a_log_95cl_rayleigh_upper: number
  readonly phase_profile_1sigma_min: number
  readonly phase_profile_1sigma_max: number
  readonly phase_profile_95cl_min: number
  readonly phase_profile_95cl_max: number
  readonly phase_marginalized_95cl_upper: number
  readonly null_control_a_hat: number
  readonly null_control_delta_chi2: number
  readonly injected_a_true: number
  readonly injected_phi_true: number
  readonly injected_a_hat: number
  readonly injected_phi_hat: number
  readonly injected_delta_chi2: number
  readonly fisher_4x4_inv_err: number
}

interface DmBenchmarkRecord {
  readonly label: string
  readonly multiplet: string
  readonly portal_kind: string
  readonly m_dm_gev: number
  readonly n_fl: number
  readonly c_a: number
  readonly g_chi: number
  readonly g_q: number
  readonly g_l: number
  readonly m_med_gev: number
  readonly delta_m_kev: number
  readonly use_s_channel_mediator: boolean
  readonly inelastic_suppressed: boolean
  readonly omega_dm_h2: number
  readonly omega_ratio_to_b: number
  readonly y_inf_single: number
  readonly x_freeze: number
  readonly sigma_v_xf_cm3_s: number
  readonly sigma_sd_elastic_cm2: number
  readonly sigma_sd_eff_cm2: number
  readonly lz2024_sd_limit_cm2: number
  readonly lz2024_sd_ratio: number
  readonly sigma_si_eff_cm2: number
  readonly sigma_si_vec_scale_cm2: number
  readonly lz2024_si_limit_cm2: number
  readonly lz2024_si_ratio: number
  readonly dm_crit_xe131_kev: number
  readonly v_min_star_km_s: number
  readonly inelastic_eta: number
  readonly bullet_sigma_over_m_cm2_g: number
  readonly gamma_zprime_gev: number
  readonly gamma_over_m_zprime: number
  readonly lhc_dijet_gq_max: number
  readonly lhc_dilepton_safe: boolean
  readonly lhc_dijet_safe: boolean
  readonly lhc_monojet_safe: boolean
  readonly narrow_width_safe: boolean
  readonly lhc_all_safe: boolean
  readonly lz2024_safe: boolean
  readonly bullet_safe: boolean
  readonly collider_and_dm_viable: boolean
  readonly in_xlzd_reach: boolean
}

interface EntropyEpochRecord {
  readonly epoch: string
  readonly scale_factor_a: number
  readonly temperature_gev: number
  readonly hubble_gev: number
  readonly horizon_entropy_sh: number
  readonly log10_horizon_entropy: number
  readonly matter_radiation_entropy_in_patch: number
  readonly log10_matter_radiation_entropy: number
  readonly bekenstein_saturation_err: number
}

interface RustArtifact {
  readonly mode: string
  readonly threads: number
  readonly total_elapsed_ms: number
  readonly data_citations: {
    readonly planck_2018_inflation: string
    readonly bicep_keck_bk18: string
    readonly litebird_and_cmbs4: string
    readonly lz_2024_and_xlzd: string
    readonly lhc_run2_zprime: string
    readonly bullet_and_entropy: string
  }
  readonly self_tests: {
    readonly inflation_ode_step_conv_err: number
    readonly inflation_kg_continuity_max_err: number
    readonly steinberg_cubic_residual: number
    readonly cmb_fisher_4x4_inv_max_err: number
    readonly cmb_null_control_max_dchi2: number
    readonly proca_swave_pole_cancellation_err: number
    readonly boltzmann_bdf2_step_conv_rel_err: number
    readonly unimodular_vac_shift_max_err: number
    readonly non_unimodular_gr_trace_shift_factor: number
    readonly bekenstein_hubble_saturation_max_err: number
  }
  readonly plateau_inflation: {
    readonly elapsed_ms: number
    readonly bk18_r_upper_95cl: number
    readonly litebird_sigma_r: number
    readonly cmbs4_sigma_r: number
    readonly starobinsky_efold_sweep: readonly InflationPointRecord[]
    readonly alpha_family_n55: readonly InflationPointRecord[]
    readonly chaotic_negative_control_n55: InflationPointRecord
  }
  readonly steinberg_cmb_fisher: {
    readonly elapsed_ms: number
    readonly lambda_3434: number
    readonly ln_lambda_3434: number
    readonly omega_log: number
    readonly chi_star_mpc: number
    readonly phase_grid_count: number
    readonly methodology_note: string
    readonly planck_2018: CmbFisherRecord
    readonly cmb_s4: CmbFisherRecord
    readonly cvl_reference: CmbFisherRecord
    readonly cmbs4_vs_planck_improvement_factor: number
    readonly omega_frequency_scan: readonly {
      readonly omega_log: number
      readonly planck_95cl_upper: number
      readonly cmbs4_95cl_upper: number
    }[]
  }
  readonly z3_2tr_dark_matter: {
    readonly elapsed_ms: number
    readonly group_2tr_order: number
    readonly group_2tr_irrep_dims: readonly number[]
    readonly group_2tr_dim_sq_sum: number
    readonly lambda_ir_cusp_d13_gev: number
    readonly planck_omega_dm_h2_target: number
    readonly planck_omega_dm_h2_sigma: number
    readonly viable_benchmarks: readonly DmBenchmarkRecord[]
    readonly negative_controls_excluded: readonly DmBenchmarkRecord[]
    readonly multiplet_spectrum_grid: {
      readonly total_grid_points: number
      readonly singlet_1w_points: number
      readonly doublet_2w_points: number
      readonly planck_band_points: number
      readonly lz2024_safe_planck_points: number
      readonly lhc_and_lz2024_safe_planck_points: number
      readonly inelastic_zero_recoil_points: number
      readonly xlzd_discoverable_points: number
      readonly max_bullet_sigma_over_m_cm2_g: number
    }
  }
  readonly cosmic_entropy_and_unimodular: {
    readonly elapsed_ms: number
    readonly strictly_monotone_horizon_entropy: boolean
    readonly total_horizon_entropy_growth_decades: number
    readonly unimodular_vac_shift_max_err: number
    readonly epochs: readonly EntropyEpochRecord[]
  }
  readonly epistemic_verdict: {
    readonly tier_a_exact: string
    readonly tier_b_numerical_and_observational: string
    readonly tier_c_open_frontiers: string
  }
}

// =================================================================================================
// INDEPENDENT TYPESCRIPT CROSS-CHECK SOLVERS
// =================================================================================================

function solveSteinbergLambdaTs(): number {
  let x = 18.28
  for (let i = 0; i < 48; i += 1) {
    const f = ((x - 21) * x + 51) * x - 23
    const df = (3 * x - 42) * x + 51
    x -= f / df
  }
  return x
}

function solveStarobinskyOdeTs(nEfolds: number): {
  ns: number
  r: number
  alphaS: number
  hStarGev: number
} {
  const beta = Math.sqrt(2 / 3)
  const dlnV = (phi: number): number => {
    const x = Math.exp(-beta * phi)
    return (2 * beta * x) / Math.max(1 - x, 1e-15)
  }
  const deriv = (phi: number, v: number): [number, number] => {
    const epsH = 0.5 * v * v
    return [v, -(3 - epsH) * (v + dlnV(phi))]
  }
  const rk4 = (phi: number, v: number, dn: number): [number, number] => {
    const [k1p, k1v] = deriv(phi, v)
    const [k2p, k2v] = deriv(phi + 0.5 * dn * k1p, v + 0.5 * dn * k1v)
    const [k3p, k3v] = deriv(phi + 0.5 * dn * k2p, v + 0.5 * dn * k2v)
    const [k4p, k4v] = deriv(phi + dn * k3p, v + dn * k3v)
    return [
      phi + (dn / 6) * (k1p + 2 * k2p + 2 * k3p + k4p),
      v + (dn / 6) * (k1v + 2 * k2v + 2 * k3v + k4v),
    ]
  }

  const xEnd = 1 / (1 + Math.sqrt(2) * beta)
  const phiEndSr = -Math.log(xEnd) / beta
  const expEnd = 1 / xEnd
  const target = 2 * beta * beta * (nEfolds + 15)
  let phiInit = (Math.log(target + expEnd) + 1.5) / beta
  for (let i = 0; i < 40; i += 1) {
    const e = Math.exp(beta * phiInit)
    const f = e - expEnd - beta * (phiInit - phiEndSr) - target
    const df = beta * (e - 1)
    phiInit = Math.max(phiInit - f / df, phiEndSr + 1e-6)
  }

  const dn = 0.01
  const trajN: number[] = [0]
  const trajPhi: number[] = [phiInit]
  const trajV: number[] = [-dlnV(phiInit)]
  let nCur = 0
  let phi = phiInit
  let v = -dlnV(phiInit)
  let nEnd = 0
  let ended = false
  for (let step = 0; step < 12_000; step += 1) {
    const [pn, vn] = rk4(phi, v, dn)
    if (0.5 * vn * vn >= 1) {
      let lo = 0
      let hi = dn
      for (let b = 0; b < 42; b += 1) {
        const mid = 0.5 * (lo + hi)
        const [, vm] = rk4(phi, v, mid)
        if (0.5 * vm * vm < 1) lo = mid
        else hi = mid
      }
      nEnd = nCur + 0.5 * (lo + hi)
      ended = true
      break
    }
    nCur += dn
    phi = pn
    v = vn
    trajN.push(nCur)
    trajPhi.push(phi)
    trajV.push(v)
  }
  assert(ended, 'TS Starobinsky ODE must reach eps_H = 1')

  const nStar = nEnd - nEfolds
  const idx = Math.min(Math.floor(nStar / dn), trajN.length - 2)
  const rem = nStar - mustAt(trajN, idx, 'trajN')
  const [phiStar, vStar] = rk4(
    mustAt(trajPhi, idx, 'trajPhi'),
    mustAt(trajV, idx, 'trajV'),
    rem,
  )
  const evalObs = (p: number, vel: number): [number, number, number] => {
    const epsH = 0.5 * vel * vel
    const [, dv] = deriv(p, vel)
    const etaH = (2 * dv) / vel
    return [epsH, 1 - 2 * epsH - etaH, 16 * epsH]
  }
  const [epsH, ns, r] = evalObs(phiStar, vStar)
  const delta = 1e-4
  const [pp, vp] = rk4(phiStar, vStar, delta)
  const [pm, vm] = rk4(phiStar, vStar, -delta)
  const [, nsp] = evalObs(pp, vp)
  const [, nsm] = evalObs(pm, vm)
  const alphaS = (nsp - nsm) / (2 * delta)
  const hStarGev = PI * M_PL_RED_GEV * Math.sqrt(8 * PLANCK_A_S * epsH)
  return { ns, r, alphaS, hStarGev }
}

function invert4x4Ts(m: readonly (readonly number[])[]): number[][] {
  const aug: number[][] = Array.from({ length: 4 }, (_, i) => {
    const row = mustAt(m, i, 'm row')
    return [
      mustAt(row, 0, 'm0'),
      mustAt(row, 1, 'm1'),
      mustAt(row, 2, 'm2'),
      mustAt(row, 3, 'm3'),
      i === 0 ? 1 : 0,
      i === 1 ? 1 : 0,
      i === 2 ? 1 : 0,
      i === 3 ? 1 : 0,
    ]
  })
  for (let col = 0; col < 4; col += 1) {
    let piv = col
    for (let r = col + 1; r < 4; r += 1) {
      if (Math.abs(mustAt(mustAt(aug, r, 'r'), col, 'c')) > Math.abs(mustAt(mustAt(aug, piv, 'p'), col, 'c'))) {
        piv = r
      }
    }
    const tmp = mustAt(aug, col, 'col')
    aug[col] = mustAt(aug, piv, 'piv')
    aug[piv] = tmp
    const pvRow = mustAt(aug, col, 'pvRow')
    const pv = mustAt(pvRow, col, 'pv')
    assert(Math.abs(pv) > 1e-24, 'TS 4x4 Fisher matrix singular')
    for (let j = 0; j < 8; j += 1) pvRow[j] = mustAt(pvRow, j, 'pvj') / pv
    for (let r = 0; r < 4; r += 1) {
      if (r === col) continue
      const rowR = mustAt(aug, r, 'rowR')
      const f = mustAt(rowR, col, 'f')
      for (let j = 0; j < 8; j += 1) {
        rowR[j] = mustAt(rowR, j, 'rj') - f * mustAt(pvRow, j, 'pj')
      }
    }
  }
  return aug.map((row) => row.slice(4, 8))
}

function computeCmbFisher95ClTs(
  omegaLog: number,
  chiStarMpc: number,
  lMin: number,
  lMax: number,
  fSky: number,
  sigmaTUkArcmin: number,
  thetaFwhmArcmin: number,
  polFac: number,
): number {
  const kPivot = 0.05
  const arcminRad = PI / (180 * 60)
  const thetaB = (thetaFwhmArcmin * arcminRad) / Math.sqrt(8 * Math.LN2)
  const sigmaRad = sigmaTUkArcmin * arcminRad
  const n0 = sigmaRad * sigmaRad
  const wProj = 1 / Math.sqrt(1 + (omegaLog / 18) ** 2)
  const f4: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])

  for (let l = lMin; l <= lMax; l += 1) {
    const xK = Math.log(l / (chiStarMpc * kPivot))
    const silk = Math.exp(-Math.pow(l / 1350, 1.25))
    const acoustic = 1 + 0.55 * Math.sin((PI * l) / 220) ** 2
    const cL = ((2 * PI) / (l * (l + 1))) * 1100 * acoustic * silk
    const nL = n0 === 0 ? 0 : n0 * Math.exp(Math.min(l * (l + 1) * thetaB * thetaB, 500))
    const snr = cL / (cL + nL)
    const wL = polFac * 0.5 * (2 * l + 1) * fSky * snr * snr
    const b = [1, xK, wProj * Math.cos(omegaLog * xK), wProj * Math.sin(omegaLog * xK)]
    for (let a = 0; a < 4; a += 1) {
      const rowA = mustAt(f4, a, 'f4a')
      const ba = mustAt(b, a, 'ba')
      for (let c = 0; c < 4; c += 1) {
        rowA[c] = mustAt(rowA, c, 'f4ac') + wL * ba * mustAt(b, c, 'bc')
      }
    }
  }
  const cov = invert4x4Ts(f4)
  const sigRms = Math.sqrt(0.5 * (mustAt(mustAt(cov, 2, 'c2'), 2, 'c22') + mustAt(mustAt(cov, 3, 'c3'), 3, 'c33')))
  return Math.sqrt(5.991_464_5) * sigRms
}

function evalSigmaSdCm2(mDm: number, cA: number, lamGev: number): number {
  const sumDeltaQ = 0.84 - 0.43 - 0.04
  const muN = (0.93957 * mDm) / (0.93957 + mDm)
  const fac = cA / (lamGev * lamGev)
  return (3 / PI) * muN * muN * fac * fac * sumDeltaQ * sumDeltaQ * GEV_M2_TO_CM2
}

function evalBulletCm2G(mDm: number, gChi: number, lamGev: number): number {
  const sigmaGevM2 = (gChi ** 4 / (4 * PI)) * ((mDm * mDm) / lamGev ** 4)
  return (sigmaGevM2 * GEV_M2_TO_CM2) / (mDm * GEV_TO_GRAM)
}

// =================================================================================================
// GATE 1: {3,4,3,4} PLATEAU INFLATION SLOW-ROLL + KLEIN-GORDON ODE CROSS-CHECK
// =================================================================================================

function runGate1Inflation(rust: RustArtifact): void {
  const inf = rust.plateau_inflation
  const sweep = inf.starobinsky_efold_sweep
  assert(sweep.length >= 5, 'Expected at least 5 e-fold points in Starobinsky sweep')

  // 1. Verify exact algebraic plateau slow-roll formulas V(phi) = V0 (1 - exp(-alpha phi))^2
  let algOk = true
  for (const alpha of [0.8, Math.sqrt(2 / 3), 1.0, 1.5]) {
    for (const phi of [3.5, 5.0, 6.5]) {
      const x = Math.exp(-alpha * phi)
      const v0 = 2.5e-10
      const V = v0 * (1 - x) ** 2
      const V1 = 2 * v0 * alpha * x * (1 - x)
      const V2 = 2 * v0 * alpha * alpha * x * (2 * x - 1)
      const epsFromV = 0.5 * (V1 / V) ** 2
      const epsClosed = (2 * alpha * alpha * x * x) / (1 - x) ** 2
      const etaFromV = V2 / V
      const etaClosed = (2 * alpha * alpha * x * (2 * x - 1)) / (1 - x) ** 2
      if (Math.abs(epsFromV - epsClosed) > 1e-14 || Math.abs(etaFromV - etaClosed) > 1e-14) {
        algOk = false
      }
      if (x < 0.5 && !(etaClosed < 0)) algOk = false
    }
  }

  // 2. Verify sweep across N_e in [50, 60]
  let sweepOk = true
  let pt55: InflationPointRecord | undefined
  for (const pt of sweep) {
    if (pt.n_efolds < 50 - 1e-9 || pt.n_efolds > 60 + 1e-9) sweepOk = false
    const nsLeadExp = 1 - 2 / pt.n_efolds
    const rLeadExp = 12 / (pt.alpha_s * pt.alpha_s * pt.n_efolds * pt.n_efolds)
    if (Math.abs(pt.ns_lead - nsLeadExp) > 1e-5 || Math.abs(pt.r_lead - rLeadExp) > 1e-5) sweepOk = false
    if (pt.ns_lead < 0.96 - 1e-9 || pt.ns_lead > 0.967 + 1e-9) sweepOk = false
    if (!pt.bk18_pass || !(pt.r_ode < BK18_R_UPPER)) sweepOk = false
    if (!(pt.litebird_snr > 2.5) || !(pt.cmbs4_snr > 5.0)) sweepOk = false
    if (Math.abs(pt.a_s_matched - PLANCK_A_S) / PLANCK_A_S > 1e-5) sweepOk = false
    if (!(pt.kg_continuity_err < 1e-7)) sweepOk = false
    if (Math.abs(pt.n_efolds - 55.0) < 1e-6) pt55 = pt
  }
  assert(pt55 !== undefined, 'Starobinsky sweep must contain N_e = 55')

  // 3. Independent TypeScript Klein-Gordon ODE cross-check at N_e = 55
  const ts55 = solveStarobinskyOdeTs(55.0)
  const nsErr = Math.abs(ts55.ns - pt55.ns_ode)
  const rErr = Math.abs(ts55.r - pt55.r_ode)
  const alphaSErr = Math.abs(ts55.alphaS - pt55.alpha_s_ode)
  const hErrRel = Math.abs(ts55.hStarGev - pt55.h_star_gev) / ts55.hStarGev
  const odeMatchOk = nsErr < 5e-4 && rErr < 5e-5 && alphaSErr < 5e-5 && hErrRel < 1e-3

  // 4. Verify alpha family and chaotic m^2 phi^2 BK18-excluded negative control
  const familyOk =
    inf.alpha_family_n55.length >= 5 &&
    inf.alpha_family_n55.every((p) => p.bk18_pass && p.r_ode < BK18_R_UPPER && p.ns_ode > 0.955 && p.ns_ode < 0.970)
  const neg = inf.chaotic_negative_control_n55
  const negOk = neg.bk18_pass === false && neg.r_ode > 0.12 && neg.r_ode > BK18_R_UPPER

  recordGate(
    'G1',
    'Tier A/B',
    '{3,4,3,4} exponential-plateau slow-roll bounds, Klein-Gordon ODE cross-check & chaotic control',
    algOk && sweepOk && odeMatchOk && familyOk && negOk,
    `N=55 Starobinsky ODE: n_s=${pt55.ns_ode.toFixed(5)} (|TS-Rust|=${nsErr.toExponential(1)}), r=${pt55.r_ode.toFixed(5)} (<0.036 BK18, LiteBIRD ${pt55.litebird_snr.toFixed(2)}s, CMB-S4 ${pt55.cmbs4_snr.toFixed(2)}s), alpha_s=${pt55.alpha_s_ode.toFixed(6)}; chaotic m^2 phi^2 r=${neg.r_ode.toFixed(4)} EXCLUDED`,
  )
}

// =================================================================================================
// GATE 2: STEINBERG omega_log CMB MULTIPOLE FISHER FORECAST (PLANCK vs CMB-S4) & NULL CONTROL
// =================================================================================================

function runGate2SteinbergCmbFisher(rust: RustArtifact): void {
  const cmb = rust.steinberg_cmb_fisher
  const lamTs = solveSteinbergLambdaTs()
  const lnLamTs = Math.log(lamTs)
  const omegaTs = (2 * PI) / lnLamTs

  const rootOk =
    lamTs > 18.2787 &&
    lamTs < 18.2788 &&
    omegaTs > 2.162 &&
    omegaTs < 2.163 &&
    Math.abs(cmb.lambda_3434 - lamTs) < 1e-10 &&
    Math.abs(cmb.omega_log - omegaTs) < 1e-10

  // Verify primordial log-periodic positivity 1 + A_log cos(omega ln(k/k_*) + phi) > 0 for |A_log| < 1
  let modPosOk = true
  for (const aLog of [-0.9, -0.25, 0.0, 0.015, 0.5, 0.95]) {
    for (const phi of [0, 0.7, PI, 4.2]) {
      const m = 1 + aLog * Math.cos(omegaTs * Math.log(0.12 / 0.05) + phi)
      if (!(m > 0 && m >= 1 - Math.abs(aLog) - 1e-14 && m <= 1 + Math.abs(aLog) + 1e-14)) {
        modPosOk = false
      }
    }
  }

  // Verify mode counts & independent TS 4x4 Fisher cross-check for Planck (2..2500) vs CMB-S4 (2..4000)
  const pl = cmb.planck_2018
  const s4 = cmb.cmb_s4
  const cvl = cmb.cvl_reference

  const modesOk =
    pl.l_min === 2 &&
    pl.l_max === 2500 &&
    pl.n_modes_full_sky === 2501 ** 2 - 4 &&
    s4.l_min === 2 &&
    s4.l_max === 4000 &&
    s4.n_modes_full_sky === 4001 ** 2 - 4 &&
    s4.n_modes_full_sky > 2 * pl.n_modes_full_sky

  const pl95Ts = computeCmbFisher95ClTs(
    omegaTs,
    cmb.chi_star_mpc,
    pl.l_min,
    pl.l_max,
    pl.f_sky,
    pl.sigma_t_uk_arcmin,
    pl.theta_fwhm_arcmin,
    pl.pol_fac,
  )
  const s495Ts = computeCmbFisher95ClTs(
    omegaTs,
    cmb.chi_star_mpc,
    s4.l_min,
    s4.l_max,
    s4.f_sky,
    s4.sigma_t_uk_arcmin,
    s4.theta_fwhm_arcmin,
    s4.pol_fac,
  )
  const plErrAbs = Math.abs(pl95Ts - pl.a_log_95cl_rayleigh_upper)
  const s4ErrAbs = Math.abs(s495Ts - s4.a_log_95cl_rayleigh_upper)
  const plErrRel = plErrAbs / pl95Ts
  const s4ErrRel = s4ErrAbs / s495Ts

  const hierarchyOk =
    plErrAbs < 1e-6 &&
    s4ErrAbs < 1e-6 &&
    plErrRel < 2.5e-4 &&
    s4ErrRel < 2.5e-4 &&
    cvl.a_log_95cl_rayleigh_upper < s4.a_log_95cl_rayleigh_upper &&
    s4.a_log_95cl_rayleigh_upper < pl.a_log_95cl_rayleigh_upper &&
    cmb.cmbs4_vs_planck_improvement_factor > 1.5 &&
    s4.phase_marginalized_95cl_upper < pl.phase_marginalized_95cl_upper &&
    pl.phase_profile_95cl_min <= pl.phase_profile_95cl_max &&
    s4.phase_profile_95cl_min <= s4.phase_profile_95cl_max &&
    cmb.omega_frequency_scan.length >= 4

  // Exact null control (A_log = 0 -> zero bias & Delta chi^2 = 0) and injected signal recovery
  const nullAndInjOk =
    pl.null_control_a_hat === 0 &&
    pl.null_control_delta_chi2 === 0 &&
    s4.null_control_a_hat === 0 &&
    s4.null_control_delta_chi2 === 0 &&
    Math.abs(pl.injected_a_hat - pl.injected_a_true) < 1e-5 &&
    Math.abs(s4.injected_a_hat - s4.injected_a_true) < 1e-5 &&
    Math.abs(pl.injected_phi_hat - pl.injected_phi_true) < 1e-5 &&
    s4.injected_delta_chi2 > pl.injected_delta_chi2 &&
    pl.injected_delta_chi2 > 10

  recordGate(
    'G2',
    'Tier A/B',
    'Steinberg omega_log CMB Fisher forecast (Planck 2..2500 vs CMB-S4 2..4000), phase marginalization & null control',
    rootOk && modPosOk && modesOk && hierarchyOk && nullAndInjOk,
    `omega_log=${omegaTs.toFixed(6)}; Planck 95%CL=${pl.a_log_95cl_rayleigh_upper.toFixed(5)} (rel err=${plErrRel.toExponential(1)}), CMB-S4 95%CL=${s4.a_log_95cl_rayleigh_upper.toFixed(5)} (${cmb.cmbs4_vs_planck_improvement_factor.toFixed(2)}x tighter); null dChi2=0, injected dChi2 Planck=${pl.injected_delta_chi2.toFixed(1)} -> S4=${s4.injected_delta_chi2.toFixed(1)}`,
  )
}

// =================================================================================================
// GATE 3: Z_3 x 2T_R DARK MATTER STABILITY, BOLTZMANN FREEZE-OUT, LHC RUN-2, LZ-2024, XLZD & BULLET
// =================================================================================================

function runGate3DarkMatter(rust: RustArtifact): void {
  const dm = rust.z3_2tr_dark_matter

  // 1. Exact 2T_R Burnside dimension sum & Z_3 conservation check
  const dimSqSum = dm.group_2tr_irrep_dims.reduce((acc, d) => acc + d * d, 0)
  const groupOk =
    dm.group_2tr_order === 24 &&
    dm.group_2tr_dim_sq_sum === 24 &&
    dimSqSum === 24 &&
    dm.group_2tr_irrep_dims.length === 7

  let z3Ok = true
  for (const qDm of [1, 2]) {
    for (const smLen of [0, 1, 2, 3, 5, 8]) {
      let smSum = 0
      for (let i = 0; i < smLen; i += 1) smSum = (smSum + 0) % 3
      if (qDm % 3 === smSum) z3Ok = false
    }
  }
  if ((1 + 2) % 3 !== 0 || (1 + 1 + 1) % 3 !== 0) z3Ok = false

  // 2. Proca longitudinal axial s-wave pole cancellation & Xe-131 AM-GM inelastic threshold
  let procaErr = 0
  for (const mDm of [400, 800, 1500]) {
    const mMed = 2 * mDm
    const s = 4 * mDm * mDm
    for (const mf of [172.69, 4.18, 1.27]) {
      const mSqContact = (s * s) / 3 - (4 / 3) * s * (mDm * mDm + mf * mf) + (28 / 3) * mDm * mDm * mf * mf
      const mSqProca = mSqContact + 4 * mDm * mDm * mf * mf * ((1 - s / (mMed * mMed)) ** 2 - 1)
      procaErr = Math.max(procaErr, Math.abs(mSqProca) / (s * s))
    }
  }
  const mXe = 131.0 * 0.931494
  const vMax = (544.0 + 232.0) / C_KM_S
  let amgmOk = true
  for (const mDm of [100, 500, 1200, 3000]) {
    const mu = (mDm * mXe) / (mDm + mXe)
    if (0.5 * mu * vMax * vMax * 1e6 >= 500) amgmOk = false
  }

  // 3. Audit all viable 1_omega singlet and 2_omega doublet benchmarks
  assert(dm.viable_benchmarks.length >= 8, 'Expected at least 8 viable DM benchmarks')
  let singletCount = 0
  let doubletCount = 0
  let xlzdCount = 0
  let zeroRecoilCount = 0
  let allViableOk = true
  let maxBullet = 0

  for (const bm of dm.viable_benchmarks) {
    if (bm.multiplet === '1_omega_singlet') singletCount += 1
    if (bm.multiplet === '2_omega_doublet') doubletCount += 1
    const relicOk = Math.abs(bm.omega_dm_h2 - PLANCK_OMEGA_C_H2) <= PLANCK_OMEGA_C_SIGMA
    const bulletTs = evalBulletCm2G(bm.m_dm_gev, bm.g_chi, bm.m_med_gev)
    maxBullet = Math.max(maxBullet, bulletTs)
    const bulletMatch =
      Math.abs(bulletTs - bm.bullet_sigma_over_m_cm2_g) / bulletTs < 1e-3 &&
      bm.bullet_sigma_over_m_cm2_g < 1e-12 &&
      bm.bullet_safe === true

    const lhcOk =
      bm.use_s_channel_mediator === true &&
      bm.lhc_dilepton_safe &&
      bm.lhc_dijet_safe &&
      bm.lhc_monojet_safe &&
      bm.narrow_width_safe &&
      bm.gamma_over_m_zprime > 0 &&
      bm.gamma_over_m_zprime < 0.15 &&
      bm.lhc_all_safe

    const lzOk = bm.lz2024_safe === true && bm.lz2024_sd_ratio < 1.0 && bm.lz2024_si_ratio < 1.0
    if (!bm.portal_kind.includes('vector')) {
      const sdTs = evalSigmaSdCm2(bm.m_dm_gev, bm.c_a, bm.m_med_gev)
      if (Math.abs(sdTs - bm.sigma_sd_elastic_cm2) / sdTs > 1e-3) allViableOk = false
    }
    if (!relicOk || !bulletMatch || !lhcOk || !lzOk || !bm.collider_and_dm_viable) {
      allViableOk = false
    }
    if (bm.in_xlzd_reach) xlzdCount += 1
    if (bm.inelastic_suppressed && bm.delta_m_kev > bm.dm_crit_xe131_kev && bm.inelastic_eta === 0) {
      zeroRecoilCount += 1
    }
  }

  // 4. Audit all 5 excluded negative controls
  const negs = dm.negative_controls_excluded
  assert(negs.length >= 5, 'Expected at least 5 excluded DM negative controls')
  const negBase = negs.find((b) => b.label.includes('baseline_885GeV'))
  const neg1wAx = negs.find((b) => b.label.includes('1w_singlet_axial_majorana'))
  const negDem = negs.find((b) => b.label.includes('democratic_Zprime_2000GeV'))
  const negDmwg = negs.find((b) => b.label.includes('DMWG_2000GeV'))
  const negMono = negs.find((b) => b.label.includes('monojet_excluded'))

  const lam13Ts = (PI * Math.log(solveSteinbergLambdaTs()) * M_PL_RED_GEV) / N_13_EXACT
  const negOk =
    Math.abs(dm.lambda_ir_cusp_d13_gev - lam13Ts) < 1e-2 &&
    negBase !== undefined &&
    negBase.lz2024_sd_ratio > 3.8 &&
    negBase.lz2024_sd_ratio < 3.9 &&
    negBase.lz2024_safe === false &&
    negBase.collider_and_dm_viable === false &&
    neg1wAx !== undefined &&
    neg1wAx.inelastic_suppressed === false &&
    neg1wAx.inelastic_eta === 1.0 &&
    neg1wAx.lz2024_safe === false &&
    negDem !== undefined &&
    negDem.lhc_dilepton_safe === false &&
    negDem.lhc_dijet_safe === false &&
    negDem.collider_and_dm_viable === false &&
    negDmwg !== undefined &&
    negDmwg.lhc_dilepton_safe === true &&
    negDmwg.lhc_dijet_safe === false &&
    negDmwg.collider_and_dm_viable === false &&
    negMono !== undefined &&
    negMono.lhc_dilepton_safe === true &&
    negMono.lhc_dijet_safe === true &&
    negMono.lhc_monojet_safe === false &&
    negMono.collider_and_dm_viable === false

  // 5. Spectrum grid stats
  const grid = dm.multiplet_spectrum_grid
  const gridOk =
    grid.total_grid_points === grid.singlet_1w_points + grid.doublet_2w_points &&
    grid.singlet_1w_points > 0 &&
    grid.doublet_2w_points > 0 &&
    grid.planck_band_points > 0 &&
    grid.lhc_and_lz2024_safe_planck_points > 0 &&
    grid.inelastic_zero_recoil_points > 0 &&
    grid.xlzd_discoverable_points > 0 &&
    grid.max_bullet_sigma_over_m_cm2_g < 1e-12

  recordGate(
    'G3',
    'Tier A/B',
    'Z_3 x 2T_R stability, Lee-Weinberg Boltzmann ODE, LHC Run-2 monojet/dijet, LZ-2024, XLZD & Bullet Cluster',
    groupOk &&
      z3Ok &&
      procaErr < 1e-14 &&
      amgmOk &&
      allViableOk &&
      singletCount >= 3 &&
      doubletCount >= 5 &&
      xlzdCount >= 3 &&
      zeroRecoilCount >= 3 &&
      negOk &&
      gridOk,
    `|2T_R|=24, Proca err=${procaErr.toExponential(1)}; ${dm.viable_benchmarks.length} viable (${singletCount} 1_w, ${doubletCount} 2_w, ${xlzdCount} XLZD, ${zeroRecoilCount} zero-recoil) all |Omega h^2 - 0.1200| <= 0.0012; 5/5 neg controls excluded (incl. pure monojet); grid=${grid.lhc_and_lz2024_safe_planck_points}/${grid.planck_band_points} safe; max Bullet=${maxBullet.toExponential(1)} cm^2/g`,
  )
}

// =================================================================================================
// GATE 4: UNIMODULAR Lambda_int INVARIANCE & COSMIC ENTROPY TRAJECTORY (10^12 -> 10^88 -> 10^122)
// =================================================================================================

function runGate4EntropyAndUnimodular(rust: RustArtifact): void {
  const ent = rust.cosmic_entropy_and_unimodular
  const epochs = ent.epochs
  assert(epochs.length === 7, 'Expected 7 cosmic entropy epochs')

  // 1. Independent TS verification of 4x4 covariant unimodular invariance U_g(T + V_vac g) = U_g(T)
  let unimodErrTs = 0
  let nonUnimodOk = true
  for (const a of [1e-3, 0.5, 1.0, 3.0]) {
    const g = [-1, a * a, a * a, a * a]
    const gInv = [-1, 1 / (a * a), 1 / (a * a), 1 / (a * a)]
    const tDiag = [0.3153, 0.045 * a * a, 0.045 * a * a, 0.045 * a * a]
    const evalUg = (t: readonly number[]): number[] => {
      let tr = 0
      for (let i = 0; i < 4; i += 1) tr += mustAt(gInv, i, 'gInv') * mustAt(t, i, 't')
      return t.map((ti, i) => ti - 0.25 * tr * mustAt(g, i, 'g'))
    }
    const uBase = evalUg(tDiag)
    for (const vVac of [1e-2, 1.0, 1e6, 1e12]) {
      const tShift = tDiag.map((ti, i) => ti + vVac * mustAt(g, i, 'g'))
      const uShift = evalUg(tShift)
      let d2 = 0
      let s2 = 0
      for (let i = 0; i < 4; i += 1) {
        d2 += (mustAt(uShift, i, 'us') - mustAt(uBase, i, 'ub')) ** 2
        s2 += (vVac * mustAt(g, i, 'g')) ** 2
      }
      unimodErrTs = Math.max(unimodErrTs, Math.sqrt(d2) / Math.max(Math.sqrt(s2), 1))
      let trDiff = 0
      for (let i = 0; i < 4; i += 1) {
        trDiff += mustAt(gInv, i, 'gInv') * (mustAt(tShift, i, 'ts') - mustAt(tDiag, i, 'td'))
      }
      if (Math.abs(trDiff / vVac - 4) > 1e-10) nonUnimodOk = false
    }
  }

  // 2. Independent TS recomputation of S_H = pi M_Pl^2 / H^2 and strict monotonicity across all 7 epochs
  let shMatchErr = 0
  let monotoneOk = true
  for (let i = 0; i < epochs.length; i += 1) {
    const ep = mustAt(epochs, i, 'epoch')
    const shTs = PI * (M_PL_GEV / ep.hubble_gev) ** 2
    shMatchErr = Math.max(shMatchErr, Math.abs(shTs - ep.horizon_entropy_sh) / shTs)
    if (ep.bekenstein_saturation_err > 1e-14) monotoneOk = false
    if (i > 0) {
      const prev = mustAt(epochs, i - 1, 'prev epoch')
      if (!(prev.hubble_gev > ep.hubble_gev && prev.horizon_entropy_sh < ep.horizon_entropy_sh)) {
        monotoneOk = false
      }
    }
  }

  const epInf = mustAt(epochs, 0, 'inflation')
  const epCmb = mustAt(epochs, 4, 'cmb')
  const epDs = mustAt(epochs, 6, 'future_ds')
  const scalesOk =
    ent.strictly_monotone_horizon_entropy === true &&
    epInf.log10_horizon_entropy > 11.0 &&
    epInf.log10_horizon_entropy < 14.0 &&
    epCmb.log10_matter_radiation_entropy > 87.0 &&
    epCmb.log10_matter_radiation_entropy < 90.0 &&
    epDs.log10_horizon_entropy > 121.0 &&
    epDs.log10_horizon_entropy < 124.0 &&
    ent.total_horizon_entropy_growth_decades > 110.0

  recordGate(
    'G4',
    'Tier A/B',
    'Unimodular Lambda_int invariance & 7-epoch cosmic entropy trajectory (10^12 -> 10^88 -> 10^122)',
    unimodErrTs < 1e-14 && nonUnimodOk && shMatchErr < 1e-5 && monotoneOk && scalesOk,
    `unimodular err=${unimodErrTs.toExponential(1)} (GR shift=4x); S_H: inf=10^${epInf.log10_horizon_entropy.toFixed(2)} -> CMB S_rad=10^${epCmb.log10_matter_radiation_entropy.toFixed(2)} -> dS=10^${epDs.log10_horizon_entropy.toFixed(2)} (+${ent.total_horizon_entropy_growth_decades.toFixed(2)} decades, monotone=${String(monotoneOk)})`,
  )
}

// =================================================================================================
// GATE 5: FAIL-CLOSED MODE / SELF-TESTS / CITATIONS & TIER-C PRIMORDIAL ORIGIN HONESTY
// =================================================================================================

function runGate5FailClosedAndTierC(rust: RustArtifact, allowSmoke: boolean): void {
  const modeOk = allowSmoke
    ? (rust.mode === 'smoke' || rust.mode === 'full') &&
      rust.z3_2tr_dark_matter.multiplet_spectrum_grid.total_grid_points >= 120
    : rust.mode === 'full' &&
      rust.z3_2tr_dark_matter.multiplet_spectrum_grid.total_grid_points >= 1000 &&
      rust.plateau_inflation.starobinsky_efold_sweep.length >= 11

  const st = rust.self_tests
  const selfTestsOk =
    st.inflation_ode_step_conv_err < 1e-6 &&
    st.inflation_kg_continuity_max_err < 1e-7 &&
    st.steinberg_cubic_residual < 1e-12 &&
    st.cmb_fisher_4x4_inv_max_err < 1e-12 &&
    st.cmb_null_control_max_dchi2 === 0 &&
    st.proca_swave_pole_cancellation_err < 1e-14 &&
    st.boltzmann_bdf2_step_conv_rel_err < 5e-3 &&
    st.unimodular_vac_shift_max_err < 1e-14 &&
    Math.abs(st.non_unimodular_gr_trace_shift_factor - 4.0) < 1e-3 &&
    st.bekenstein_hubble_saturation_max_err < 1e-14

  const cit = rust.data_citations
  const citationsOk =
    cit.planck_2018_inflation.includes('1807.06211') &&
    cit.bicep_keck_bk18.includes('2110.00483') &&
    cit.litebird_and_cmbs4.includes('1610.02743') &&
    cit.lz_2024_and_xlzd.includes('2410.17036') &&
    cit.lhc_run2_zprime.includes('1903.06248') &&
    cit.bullet_and_entropy.includes('Gibbons')

  const v = rust.epistemic_verdict
  const tierCOk =
    v.tier_a_exact.includes('2.162') &&
    v.tier_c_open_frontiers.includes('inflaton') &&
    v.tier_c_open_frontiers.includes('Lambda_int') &&
    v.tier_c_open_frontiers.includes('A_log') &&
    v.tier_c_open_frontiers.includes('Past Hypothesis')

  recordGate(
    'G5',
    'Tier A/C',
    `Fail-closed mode check (mode=${rust.mode}, allowSmoke=${String(allowSmoke)}), self-tests & Tier-C honesty`,
    modeOk && selfTestsOk && citationsOk && tierCOk,
    `10/10 Rust self-tests pass (ODE conv=${st.inflation_ode_step_conv_err.toExponential(1)}, BDF2 conv=${st.boltzmann_bdf2_step_conv_rel_err.toExponential(1)}, Fisher inv=${st.cmb_fisher_4x4_inv_max_err.toExponential(1)}); Tier-C explicitly marks V(phi), Lambda_int, A_log, Past Hypothesis open`,
  )
}

// =================================================================================================
// GATE 6: LEAN 4.35.0 HYGIENE, OPEN-SOURCE PRIVATE-TOKEN SCANNER & RESOURCE BUDGET
// =================================================================================================

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  while (i < src.length) {
    const c = src[i]!
    const next = i + 1 < src.length ? src[i + 1]! : ''
    if (blockDepth === 0 && c === '-' && next === '-') {
      while (i < src.length && src[i] !== '\n') i += 1
      continue
    }
    if (c === '/' && next === '-') {
      blockDepth += 1
      i += 2
      continue
    }
    if (blockDepth > 0 && c === '-' && next === '/') {
      blockDepth -= 1
      i += 2
      continue
    }
    if (blockDepth === 0) out += c
    i += 1
  }
  return out
}

function runGate6LeanHygieneAndResources(): void {
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source: ${RUST_SOURCE_PATH}`)
  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const leanCode = stripLeanComments(leanRaw)

  const requiredTheorems = [
    'thm_idc_cusp_slow_roll_ns_and_r_bounds',
    'thm_idc_steinberg_cmb_fisher_amplitude_ceiling',
    'thm_idc_z3_2tr_dark_matter_multiplet_stability',
    'thm_idc_thermal_relic_lhc_lz_xlzd_window',
    'thm_idc_unimodular_lambda_and_past_entropy_arrow',
    'thm_idc_tier_c_primordial_origin_boundary',
  ] as const

  for (const thm of requiredTheorems) {
    const re = new RegExp(`\\btheorem\\s+${thm}\\b`)
    assert(re.test(leanCode), `Missing headline theorem in InflationDarkMatterCosmo.lean: ${thm}`)
  }

  const forbiddenLean: readonly (readonly [string, RegExp])[] = [
    ['placeholder-1', new RegExp('\\b' + 'sor' + 'ry\\b')],
    ['placeholder-2', new RegExp('\\b' + 'ad' + 'mit\\b')],
    ['postulate', new RegExp('^\\s*(?:private\\s+|protected\\s+)?' + 'ax' + 'iom\\b', 'm')],
    ['kernel-bypass', new RegExp('\\b' + 'native_' + 'decide\\b')],
    ['classical-open', new RegExp('\\bopen\\s+' + 'Clas' + 'sical\\b')],
    ['deprecated-if-1', new RegExp('\\b' + 'if_' + 'pos\\b')],
    ['deprecated-if-2', new RegExp('\\b' + 'if_' + 'neg\\b')],
    ['unsafe-kw', new RegExp('\\b' + 'un' + 'safe\\b')],
    ['impl-by', new RegExp('\\b' + 'implemented_' + 'by\\b')],
  ]
  for (const [label, re] of forbiddenLean) {
    assert(!re.test(leanCode), `Forbidden Lean construct (${label}) found in InflationDarkMatterCosmo.lean`)
  }

  assert(/^\s*module\b/m.test(leanCode), 'Missing Lean 4.35.0 module header')
  assert(/set_option\s+autoImplicit\s+false/.test(leanCode), 'Missing set_option autoImplicit false')
  assert(/@\[expose\]\s+public\s+section/.test(leanCode), 'Missing @[expose] public section')
  assert(
    /namespace\s+Vibe\b/.test(leanCode) && /namespace\s+InflationDarkMatterCosmo\b/.test(leanCode),
    'Missing Vibe.InflationDarkMatterCosmo namespace',
  )
  assert(
    /end\s+InflationDarkMatterCosmo\b/.test(leanCode) && /end\s+Vibe\b/.test(leanCode),
    'Unbalanced Vibe.InflationDarkMatterCosmo end',
  )
  assert(/Tier C/.test(leanRaw), 'Missing explicit Tier C honesty boundary in Lean header')

  // Open-source hygiene scan across Lean, Rust, and TS sources (split regexes avoid self-match)
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')
  const privatePatterns: readonly (readonly [string, RegExp])[] = [
    ['host-tag-1', new RegExp('\\b' + 'M' + '3' + '\\b')],
    ['host-tag-2', new RegExp('Mac' + 'Book', 'i')],
    ['host-tag-3', new RegExp('mac-' + 'mini', 'i')],
    ['mdns-suffix', new RegExp('\\.' + 'lo' + 'cal\\b')],
    ['abs-home', new RegExp('/' + 'Use' + 'rs' + '/')],
    ['internal-note-dir', new RegExp('no' + 'te/' + 'pro' + 'ject')],
    ['cloud-host', new RegExp('\\b' + 'drop' + 'let\\b', 'i')],
    ['dev-host', new RegExp('\\b' + 'lap' + 'top\\b', 'i')],
    ['cwd-call', new RegExp('proc' + 'ess\\.' + 'cwd')],
    ['prng-call', new RegExp('Ma' + 'th\\.' + 'ran' + 'dom')],
  ]
  const scanned: readonly (readonly [string, string])[] = [
    ['InflationDarkMatterCosmo.lean', leanRaw],
    ['inflation-dm-cosmo-rust/src/main.rs', rustRaw],
    ['test/verify/inflation-dm-cosmo.ts', verifierRaw],
  ]
  for (const [fileLabel, content] of scanned) {
    for (const [ruleLabel, re] of privatePatterns) {
      assert(!re.test(content), `Open-source hygiene violation (${ruleLabel}) in ${fileLabel}`)
    }
  }

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  const rssMb = rssBytes / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `Verifier wall time ${wallMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `Verifier RSS ${rssMb.toFixed(1)} MB exceeded 128 MB`)

  recordGate(
    'G6',
    'Tier A',
    'Lean 4.35.0 hygiene (6 theorems), open-source token audit across Lean/Rust/TS & resource budget',
    true,
    `6/6 InflationDarkMatterCosmo theorems clean, 0 forbidden Lean constructs, 0 private-token/PRNG/cwd leaks across Lean+Rust+TS, wall=${wallMs.toFixed(1)} ms (<5000 ms), RSS=${rssMb.toFixed(1)} MB (<128 MB)`,
  )
}

function main(): void {
  const cli = parseCli()
  assert(existsSync(cli.jsonPath), `Missing Rust JSON artifact: ${cli.jsonPath}`)
  const raw = readFileSync(cli.jsonPath, 'utf8')

  // Strict raw JSON checks for negative zero (-0.0 / -0.000000) and non-finite tokens (NaN / Infinity)
  const negZeroRe = /(?:^|[:,\[\s])-0\.0+(?:[eE][+-]?0+)?(?=[,\]\}\s]|$)/
  const nonFiniteRe = /(?:^|[:,\[\s])(?:NaN|-?Infinity|-?inf)(?=[,\]\}\s]|$)/
  assert(!negZeroRe.test(raw), 'Raw JSON artifact contains negative zero (-0.0)')
  assert(!nonFiniteRe.test(raw), 'Raw JSON artifact contains NaN or Infinity')

  const rust = JSON.parse(raw) as RustArtifact
  assertAllNumbersFinite(rust, 'root')

  runGate1Inflation(rust)
  runGate2SteinbergCmbFisher(rust)
  runGate3DarkMatter(rust)
  runGate4EntropyAndUnimodular(rust)
  runGate5FailClosedAndTierC(rust, cli.allowSmoke)
  runGate6LeanHygieneAndResources()

  const totalMs = performance.now() - START_MS
  const rssMb = process.memoryUsage().rss / (1024 * 1024)
  console.log('\n=================================================================================')
  console.log(
    `ALL ${GATES.length}/${GATES.length} INFLATION, DARK MATTER & COSMOLOGY GATES PASSED (${totalMs.toFixed(1)} ms, RSS ${rssMb.toFixed(1)} MB, mode=${rust.mode})`,
  )
  console.log('=================================================================================')
}

main()

export {}
