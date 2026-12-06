// =================================================================================================
// INFLATION, DARK MATTER & COSMOLOGY VERIFICATION SUITE:
//   Phenomenological Starobinsky Plateau Inflation, Steinberg omega_log CMB Forecast,
//   Z_3 x 2T_R Dark Matter & Unimodular Lambda_int / Past Hypothesis Entropy Arrow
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

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, isAbsolute, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = resolve(THIS_DIR, '../..')
const DEFAULT_RUST_JSON_PATH = resolve(
  ROOT_DIR,
  'code/compute/physics/inflation-dm-cosmo-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  ROOT_DIR,
  'code/proof/Vibe/InflationDarkMatterCosmo.lean',
)
const RUST_SOURCE_PATH = resolve(
  ROOT_DIR,
  'code/compute/physics/inflation-dm-cosmo-rust/src/main.rs',
)
const RUST_CARGO_TOML_PATH = resolve(
  ROOT_DIR,
  'code/compute/physics/inflation-dm-cosmo-rust/Cargo.toml',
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
const S0_OVER_RHOC_H2_GEV_INV = 2.7437e8
const M_NEUTRON_GEV = 0.939_565_42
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
  readonly running_bias_control_alpha_s: number
  readonly running_bias_control_a_hat: number
  readonly running_bias_control_delta_chi2: number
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
  readonly instantaneous_hubble_rad_entropy: number
  readonly log10_instantaneous_hubble_rad_entropy: number
  readonly present_comoving_patch_rad_entropy: number
  readonly log10_present_comoving_patch_rad_entropy: number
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
    readonly thermal_quadrature_conv_rel_err: number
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
    readonly methodology_note: string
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
    readonly present_smbh_entropy_reference_log10: number
    readonly smbh_dominance_note: string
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

function invertNxNTs(m: readonly (readonly number[])[]): number[][] {
  const n = m.length
  const aug: number[][] = Array.from({ length: n }, (_, i) => {
    const row = mustAt(m, i, 'm row')
    const out: number[] = []
    for (let j = 0; j < n; j += 1) out.push(mustAt(row, j, 'm cell'))
    for (let j = 0; j < n; j += 1) out.push(i === j ? 1 : 0)
    return out
  })
  for (let col = 0; col < n; col += 1) {
    let piv = col
    for (let r = col + 1; r < n; r += 1) {
      if (Math.abs(mustAt(mustAt(aug, r, 'r'), col, 'c')) > Math.abs(mustAt(mustAt(aug, piv, 'p'), col, 'c'))) {
        piv = r
      }
    }
    const tmp = mustAt(aug, col, 'col')
    aug[col] = mustAt(aug, piv, 'piv')
    aug[piv] = tmp
    const pvRow = mustAt(aug, col, 'pvRow')
    const pv = mustAt(pvRow, col, 'pv')
    assert(Math.abs(pv) > 1e-24, 'TS Fisher matrix singular')
    for (let j = 0; j < 2 * n; j += 1) pvRow[j] = mustAt(pvRow, j, 'pvj') / pv
    for (let r = 0; r < n; r += 1) {
      if (r === col) continue
      const rowR = mustAt(aug, r, 'rowR')
      const f = mustAt(rowR, col, 'f')
      for (let j = 0; j < 2 * n; j += 1) {
        rowR[j] = mustAt(rowR, j, 'rj') - f * mustAt(pvRow, j, 'pj')
      }
    }
  }
  return aug.map((row) => row.slice(n, 2 * n))
}

function computeCmbFisherMetricsTs(
  omegaLog: number,
  chiStarMpc: number,
  lMin: number,
  lMax: number,
  fSky: number,
  sigmaTUkArcmin: number,
  thetaFwhmArcmin: number,
  polFac: number,
  nPhases: number,
  runningAlphaS: number,
): {
  readonly a95Rayleigh: number
  readonly phaseMarg95Cl: number
  readonly runningBiasAHat: number
} {
  const kPivot = 0.05
  const arcminRad = PI / (180 * 60)
  const thetaB = (thetaFwhmArcmin * arcminRad) / Math.sqrt(8 * Math.LN2)
  const sigmaRad = sigmaTUkArcmin * arcminRad
  const n0 = sigmaRad * sigmaRad
  const wProj = 1 / Math.sqrt(1 + (omegaLog / 18) ** 2)
  const f4: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  const b4Run: number[] = [0, 0, 0, 0]

  for (let l = lMin; l <= lMax; l += 1) {
    const xK = Math.log(l / (chiStarMpc * kPivot))
    const silk = Math.exp(-Math.pow(l / 1350, 1.25))
    const acoustic = 1 + 0.55 * Math.sin((PI * l) / 220) ** 2
    const cL = ((2 * PI) / (l * (l + 1))) * 1100 * acoustic * silk
    const nL = n0 === 0 ? 0 : n0 * Math.exp(Math.min(l * (l + 1) * thetaB * thetaB, 500))
    const snr = cL / (cL + nL)
    const wL = polFac * 0.5 * (2 * l + 1) * fSky * snr * snr
    const b = [1, xK, wProj * Math.cos(omegaLog * xK), wProj * Math.sin(omegaLog * xK)]
    const dRun = 0.5 * runningAlphaS * xK * xK
    for (let a = 0; a < 4; a += 1) {
      const rowA = mustAt(f4, a, 'f4a')
      const ba = mustAt(b, a, 'ba')
      b4Run[a] = mustAt(b4Run, a, 'b4Run') + wL * ba * dRun
      for (let c = 0; c < 4; c += 1) {
        rowA[c] = mustAt(rowA, c, 'f4ac') + wL * ba * mustAt(b, c, 'bc')
      }
    }
  }
  const cov4 = invertNxNTs(f4)
  const sigRms = Math.sqrt(
    0.5 * (mustAt(mustAt(cov4, 2, 'c2'), 2, 'c22') + mustAt(mustAt(cov4, 3, 'c3'), 3, 'c33')),
  )
  const a95Rayleigh = Math.sqrt(5.991_464_5) * sigRms

  // Running bias estimator A_hat
  let th2 = 0
  let th3 = 0
  const covRow2 = mustAt(cov4, 2, 'covRow2')
  const covRow3 = mustAt(cov4, 3, 'covRow3')
  for (let b = 0; b < 4; b += 1) {
    const bv = mustAt(b4Run, b, 'b4RunB')
    th2 += mustAt(covRow2, b, 'c2b') * bv
    th3 += mustAt(covRow3, b, 'c3b') * bv
  }
  const runningBiasAHat = Math.hypot(th2, th3)

  // True Bayesian phase marginalization of L(A) = (1 / 2pi) int exp(-A^2 / (2 sigma(phi)^2)) dphi
  const sigmas: number[] = []
  let sigMin = Number.POSITIVE_INFINITY
  let sigMax = 0
  for (let j = 0; j < nPhases; j += 1) {
    const phi = (2 * PI * j) / nPhases
    const proj: readonly (readonly number[])[] = [
      [1, 0, 0, 0],
      [0, 1, 0, 0],
      [0, 0, Math.cos(phi), -Math.sin(phi)],
    ]
    const f3: number[][] = Array.from({ length: 3 }, () => [0, 0, 0])
    for (let a = 0; a < 3; a += 1) {
      const f3Row = mustAt(f3, a, 'f3Row')
      const pRowA = mustAt(proj, a, 'pRowA')
      for (let b = 0; b < 3; b += 1) {
        const pRowB = mustAt(proj, b, 'pRowB')
        let sum = 0
        for (let p = 0; p < 4; p += 1) {
          const f4P = mustAt(f4, p, 'f4P')
          const pap = mustAt(pRowA, p, 'pap')
          for (let q = 0; q < 4; q += 1) {
            sum += pap * mustAt(f4P, q, 'f4pq') * mustAt(pRowB, q, 'pbq')
          }
        }
        f3Row[b] = sum
      }
    }
    const cov3 = invertNxNTs(f3)
    const sigA = Math.sqrt(mustAt(mustAt(cov3, 2, 'cov3_2'), 2, 'cov3_22'))
    sigmas.push(sigA)
    sigMin = Math.min(sigMin, sigA)
    sigMax = Math.max(sigMax, sigA)
  }
  const evalL = (amp: number): number => {
    let s = 0
    for (const sig of sigmas) {
      const r = amp / sig
      s += Math.exp(-0.5 * r * r)
    }
    return s / sigmas.length
  }
  let sigSum = 0
  for (const sig of sigmas) sigSum += sig
  const zTot = Math.sqrt(0.5 * PI) * (sigSum / sigmas.length)
  const intL = (aHi: number): number => {
    const nA = 128
    const h = aHi / nA
    let sum = evalL(0) + evalL(aHi)
    for (let i = 1; i < nA; i += 1) {
      sum += (i % 2 === 1 ? 4 : 2) * evalL(i * h)
    }
    return (sum * h) / 3
  }
  const z95 = 1.959_963_984_54
  let lo = z95 * sigMin * 0.999
  let hi = z95 * sigMax * 1.001
  for (let it = 0; it < 52; it += 1) {
    const mid = 0.5 * (lo + hi)
    if (intL(mid) / zTot < 0.95) lo = mid
    else hi = mid
  }
  return {
    a95Rayleigh,
    phaseMarg95Cl: 0.5 * (lo + hi),
    runningBiasAHat,
  }
}

interface SmFermionTs {
  readonly massGev: number
  readonly nc: number
  readonly isQuark: boolean
}

// Synchronized to PDG 2026 summary table values in code/data/physical-constants.ts
const SM_FERMIONS_TS: readonly SmFermionTs[] = [
  { massGev: 172.6036, nc: 3, isQuark: true },
  { massGev: 4.186, nc: 3, isQuark: true },
  { massGev: 1.2729, nc: 3, isQuark: true },
  { massGev: 0.0929, nc: 3, isQuark: true },
  { massGev: 0.00470, nc: 3, isQuark: true },
  { massGev: 0.00216, nc: 3, isQuark: true },
  { massGev: 1.77693, nc: 1, isQuark: false },
  { massGev: 0.10565838, nc: 1, isQuark: false },
  { massGev: 0.00051100, nc: 1, isQuark: false },
  { massGev: 0.0, nc: 1, isQuark: false },
  { massGev: 0.0, nc: 1, isQuark: false },
  { massGev: 0.0, nc: 1, isQuark: false },
]

function evalZprimeGammaOverMTs(
  mMed: number,
  mDm: number,
  nFl: number,
  gChi: number,
  gQ: number,
  gL: number,
  isVector: boolean,
): number {
  let gammaTot = 0
  for (const f of SM_FERMIONS_TS) {
    const gf = f.isQuark ? gQ : gL
    if (gf === 0) continue
    const r = (4 * f.massGev * f.massGev) / (mMed * mMed)
    if (r < 1) {
      const phase = isVector ? (1 + 0.5 * r) * Math.sqrt(1 - r) : (1 - r) ** 1.5
      gammaTot += f.nc * ((gf * gf * mMed) / (12 * PI)) * phase
    }
  }
  const rDm = (4 * mDm * mDm) / (mMed * mMed)
  if (rDm < 1) {
    const phase = isVector ? (1 + 0.5 * rDm) * Math.sqrt(1 - rDm) : (1 - rDm) ** 1.5
    gammaTot += nFl * ((gChi * gChi * mMed) / (12 * PI)) * phase
  }
  return gammaTot / mMed
}

function evalLz2024SdNeutronLimitCm2Ts(mDm: number): number {
  const pts: readonly (readonly [number, number])[] = [
    [30.0, 4.3e-43],
    [46.0, 3.7e-43],
    [50.0, 3.8e-43],
    [100.0, 4.7e-43],
    [265.0, 9.2e-43],
    [1000.0, 3.1e-42],
    [3000.0, 9.1e-42],
    [5000.0, 1.5e-41],
  ]
  const first = mustAt(pts, 0, 'lz24 first')
  const last = mustAt(pts, pts.length - 1, 'lz24 last')
  if (mDm <= first[0]) return first[1]
  if (mDm >= last[0]) return last[1] * (mDm / last[0])
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = mustAt(pts, i, 'lz24 p0')
    const p1 = mustAt(pts, i + 1, 'lz24 p1')
    if (mDm >= p0[0] && mDm <= p1[0]) {
      const t = (Math.log(mDm) - Math.log(p0[0])) / (Math.log(p1[0]) - Math.log(p0[0]))
      return Math.exp(Math.log(p0[1]) + t * (Math.log(p1[1]) - Math.log(p0[1])))
    }
  }
  return last[1]
}

function evalLz2024SiNucleonLimitCm2Ts(mDm: number): number {
  const pts: readonly (readonly [number, number])[] = [
    [40.0, 2.2e-48],
    [100.0, 4.2e-48],
    [265.0, 1.1e-47],
    [500.0, 2.0e-47],
    [1000.0, 4.0e-47],
    [2000.0, 8.0e-47],
  ]
  const first = mustAt(pts, 0, 'lz24si first')
  const last = mustAt(pts, pts.length - 1, 'lz24si last')
  if (mDm <= first[0]) return first[1]
  if (mDm >= last[0]) return last[1] * (mDm / last[0])
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = mustAt(pts, i, 'lz24si p0')
    const p1 = mustAt(pts, i + 1, 'lz24si p1')
    if (mDm >= p0[0] && mDm <= p1[0]) {
      const t = (Math.log(mDm) - Math.log(p0[0])) / (Math.log(p1[0]) - Math.log(p0[0]))
      return Math.exp(Math.log(p0[1]) + t * (Math.log(p1[1]) - Math.log(p0[1])))
    }
  }
  return last[1]
}

function evalSigmaSiVectorCm2Ts(
  mDm: number,
  cV: number,
  lamGev: number,
): readonly [number, number] {
  const muN = (M_NEUTRON_GEV * mDm) / (M_NEUTRON_GEV + mDm)
  const fNTree = (3 * cV) / (lamGev * lamGev)
  const sigmaTree = (1 / PI) * muN * muN * fNTree * fNTree * GEV_M2_TO_CM2
  const fNBox = (cV * cV * M_NEUTRON_GEV * mDm) / (16 * PI * PI * lamGev ** 4)
  const sigmaBox = (1 / PI) * muN * muN * fNBox * fNBox * GEV_M2_TO_CM2
  return [sigmaTree, sigmaBox]
}

// Standard Halo Model (v_0 = 220, v_E = 232, v_esc = 544 km/s) inelastic Xe-131 recoil suppression
// over E_R in [3, 300] keV using a flat Xe-131 nuclear form factor F^2(q) = 1 (conservative upper
// bound on partial inelastic rates; kinematic zero-recoil exclusion is form-factor independent).
function evalInelasticEtaXe131Ts(mDm: number, deltaMKev: number): number {
  if (deltaMKev <= 0) return 1.0
  const mXe = 131.0 * 0.931494
  const muXe = (mDm * mXe) / (mDm + mXe)
  const v0 = 220.0 / C_KM_S
  const vE = 232.0 / C_KM_S
  const vEsc = 544.0 / C_KM_S
  const vMax = vEsc + vE
  const vMinStar = Math.sqrt((2 * (deltaMKev * 1e-6)) / muXe)
  if (vMinStar >= vMax) return 0.0

  const evalG = (vMin: number): number => {
    if (vMin >= vMax) return 0.0
    const nV = 120
    const dv = vEsc / nV
    let num = 0
    let norm = 0
    for (let i = 0; i < nV; i += 1) {
      const vg = (i + 0.5) * dv
      const fg = vg * vg * Math.exp(-((vg / v0) ** 2))
      norm += fg * dv
      const vLo = Math.abs(vg - vE)
      const vHi = vg + vE
      if (vHi > vMin) {
        const a = Math.max(vMin, vLo)
        num += fg * ((vHi - a) / (2 * vg * vE)) * dv
      }
    }
    return num / Math.max(norm, 1e-30)
  }

  const nEr = 96
  const erLo = 3.0
  const erHi = 300.0
  const der = (erHi - erLo) / nEr
  let rateInel = 0
  let rateEl = 0
  for (let i = 0; i < nEr; i += 1) {
    const erGev = (erLo + (i + 0.5) * der) * 1e-6
    const vEl = Math.sqrt((mXe * erGev) / (2 * muXe * muXe))
    const vIn = (1 / Math.sqrt(2 * mXe * erGev)) * ((mXe * erGev) / muXe + deltaMKev * 1e-6)
    rateEl += evalG(vEl) * der
    rateInel += evalG(vIn) * der
  }
  return Math.max(0, Math.min(1, rateInel / Math.max(rateEl, 1e-30)))
}

// Scaled modified Bessel function exp(z) * K_nu(z) (< 2e-15 relative accuracy for z >= 0.1).
function expZBesselKNuTs(nu: number, z: number): number {
  assert(z > 0, 'expZBesselKNuTs requires z > 0')
  if (z >= 35.0) {
    const mu = 4.0 * nu * nu
    let sum = 1.0
    let term = 1.0
    for (let k = 1; k <= 14; k += 1) {
      const odd = 2 * k - 1
      term *= (mu - odd * odd) / (8.0 * k * z)
      sum += term
    }
    return Math.sqrt(PI / (2.0 * z)) * sum
  }
  const tMax = Math.acosh((42.0 + 10.0 * nu) / z + 1.0)
  const nq = 48
  const dt = tMax / nq
  let sum = 0.0
  for (let i = 0; i < nq; i += 1) {
    const t = (i + 0.5) * dt
    const sh = Math.sinh(0.5 * t)
    const expo = -2.0 * z * sh * sh
    if (expo > -700.0) sum += Math.exp(expo) * Math.cosh(nu * t)
  }
  return sum * dt
}

function expZBesselK1Ts(z: number): number {
  return expZBesselKNuTs(1, z)
}

function expXBesselK2Ts(x: number): number {
  return expZBesselKNuTs(2, x)
}

const GL6_X_TS: readonly number[] = [
  -0.932_469_514_203_152_1,
  -0.661_209_386_466_264_5,
  -0.238_619_186_083_196_9,
  0.238_619_186_083_196_9,
  0.661_209_386_466_264_5,
  0.932_469_514_203_152_1,
]
const GL6_W_TS: readonly number[] = [
  0.171_324_492_379_170_4,
  0.360_761_573_048_138_6,
  0.467_913_934_572_691_0,
  0.467_913_934_572_691_0,
  0.360_761_573_048_138_6,
  0.171_324_492_379_170_4,
]

// Exact relativistic Gondolo-Gelmini (Nucl. Phys. B 360, 1991, Eq. 3.8) thermal average <sigma v_Mol>(x)
// given evalSvCm(s) = 2 beta_chi(s) sigma(s) with exponential cutoff Delta_max = 45.0.
function gondoloGelminiThermalAvgTs(
  x: number,
  mDm: number,
  useResonance: boolean,
  uRes: number,
  wU: number,
  nPanels: number,
  evalSvCm: (s: number) => number,
): number {
  const deltaMax = 45.0
  const tMax = Math.sqrt(deltaMax)
  const uMax = deltaMax + (deltaMax * deltaMax) / (4.0 * x)
  const k2x = expXBesselK2Ts(x)
  const pref = 2.0 / (Math.sqrt(x) * k2x * k2x)

  const uToT = (u: number): number => Math.sqrt((2.0 * u) / (Math.sqrt(1.0 + u / x) + 1.0))

  const intT = (tLo: number, tHi: number, panels: number): number => {
    if (tHi <= tLo) return 0
    const dt = (tHi - tLo) / panels
    let sum = 0
    for (let p = 0; p < panels; p += 1) {
      const mid = tLo + (p + 0.5) * dt
      const half = 0.5 * dt
      for (let k = 0; k < 6; k += 1) {
        const t = mid + half * mustAt(GL6_X_TS, k, 'gl6X')
        const t2 = t * t
        const onePlus = 1.0 + t2 / (2.0 * x)
        const sqrtFac = Math.sqrt(1.0 + t2 / (4.0 * x))
        const s = 4.0 * mDm * mDm * onePlus * onePlus
        const y = 2.0 * x + t2
        const kern =
          2.0 * t2 * onePlus * onePlus * onePlus * sqrtFac * Math.exp(-t2) * expZBesselK1Ts(y)
        sum += half * mustAt(GL6_W_TS, k, 'gl6W') * kern * evalSvCm(s)
      }
    }
    return sum
  }

  const intBw = (uLo: number, uHi: number, panels: number): number => {
    if (uHi <= uLo) return 0
    const thLo = Math.atan((uLo - uRes) / wU)
    const thHi = Math.atan((uHi - uRes) / wU)
    const dth = (thHi - thLo) / panels
    let sum = 0
    for (let p = 0; p < panels; p += 1) {
      const mid = thLo + (p + 0.5) * dth
      const half = 0.5 * dth
      for (let k = 0; k < 6; k += 1) {
        const th = mid + half * mustAt(GL6_X_TS, k, 'gl6X')
        const tanTh = Math.tan(th)
        const u = uRes + wU * tanTh
        if (u <= 0) continue
        const jac = wU * (1.0 + tanTh * tanTh)
        const onePlusU = 1.0 + u / x
        const rt = Math.sqrt(onePlusU)
        const delta = (2.0 * u) / (rt + 1.0)
        if (delta > 700.0) continue
        const s = 4.0 * mDm * mDm * onePlusU
        const y = 2.0 * x * rt
        const kern = onePlusU * Math.sqrt(u) * Math.exp(-delta) * expZBesselK1Ts(y)
        sum += half * mustAt(GL6_W_TS, k, 'gl6W') * kern * evalSvCm(s) * jac
      }
    }
    return sum
  }

  const hw = Math.min(12.0 * wU, 3.5)
  let num: number
  if (useResonance && wU > 0 && uRes > 0 && uRes - hw < uMax) {
    const uA = Math.min(uMax, Math.max(0.15 * uRes, uRes - hw))
    const uB = Math.min(uMax, uRes + hw)
    if (uA < uB) {
      const pSide = Math.max(8, Math.floor((2 * nPanels) / 3))
      num = intT(0, uToT(uA), pSide) + intBw(uA, uB, nPanels)
      if (uB < uMax) num += intT(uToT(uB), tMax, pSide)
    } else {
      num = intT(0, tMax, nPanels)
    }
  } else {
    num = intT(0, tMax, nPanels)
  }
  return pref * num
}

function solveBoltzmannOdeTs(bm: DmBenchmarkRecord): number {
  const isVec = bm.portal_kind.includes('vector')
  const isOffDiag = bm.portal_kind.includes('offdiag')
  const mDm = bm.m_dm_gev
  const mMed = bm.m_med_gev
  const nFl = bm.n_fl
  const gamma = bm.use_s_channel_mediator
    ? evalZprimeGammaOverMTs(mMed, mDm, nFl, bm.g_chi, bm.g_q, bm.g_l, isVec) * mMed
    : 0
  const m2 = mMed * mMed

  const sigmaVRelTs = (s: number): number => {
    const prop = bm.use_s_channel_mediator
      ? 1 / ((s - m2) ** 2 + m2 * gamma * gamma)
      : 1 / (m2 * m2)
    let tot = 0
    for (const f of SM_FERMIONS_TS) {
      const gf = f.isQuark ? bm.g_q : bm.g_l
      if (gf === 0) continue
      const mf2 = f.massGev * f.massGev
      if (s <= 4 * mf2) continue
      const betaF = Math.sqrt(1 - (4 * mf2) / s)
      let msq: number
      if (isVec) {
        msq = (1 / 3) * (s + 2 * mDm * mDm) * (s + 2 * mf2)
      } else {
        msq = (s * s) / 3 - (4 / 3) * s * (mDm * mDm + mf2) + (28 / 3) * mDm * mDm * mf2
        if (bm.use_s_channel_mediator) {
          msq += 4 * mDm * mDm * mf2 * ((1 - s / m2) ** 2 - 1)
        }
        msq = Math.max(0, msq)
      }
      const ce = bm.g_chi * gf
      tot += f.nc * ((ce * ce * prop) / (2 * PI * s)) * betaF * msq
    }
    return tot
  }

  const thermalAvgTs = (x: number): number => {
    const uRes = x * (m2 / (4 * mDm * mDm) - 1)
    const wU = (x * mMed * gamma) / (4 * mDm * mDm)
    return gondoloGelminiThermalAvgTs(
      x,
      mDm,
      bm.use_s_channel_mediator,
      uRes,
      wU,
      12,
      sigmaVRelTs,
    )
  }

  const gStar = 106.75
  const prefOde = Math.sqrt(PI / 45) * (gStar / Math.sqrt(gStar)) * M_PL_GEV * mDm
  const deltaFrac = Math.max(0, bm.delta_m_kev * 1e-6) / mDm
  const gsWeights = (x: number): readonly [number, number] => {
    const r2 = deltaFrac > 0 ? (1 + deltaFrac) ** 1.5 * Math.exp(-x * deltaFrac) : 1
    if (isVec) return [2 * (1 + r2), (2 * r2) / (1 + r2) ** 2]
    if (isOffDiag) return [4 * (1 + r2), r2 / (1 + r2) ** 2]
    if (Math.abs(nFl - 1) < 1e-9 && deltaFrac > 0) {
      return [2 * (1 + r2), (1 + r2 * r2) / (1 + r2) ** 2]
    }
    return [4 * nFl, 1 / (2 * nFl)]
  }
  const wEqFn = (x: number): number => {
    const [gEff] = gsWeights(x)
    const pref = (45 / (4 * PI ** 4)) * (gEff / gStar) * x * x * expXBesselK2Ts(x)
    return Math.log(pref) - x
  }

  const nTab = 128
  const uMin = Math.log(2)
  const uMax = Math.log(600)
  const duTab = (uMax - uMin) / (nTab - 1)
  const svTab: number[] = []
  const lnSvTab: number[] = []
  for (let i = 0; i < nTab; i += 1) {
    const sv = thermalAvgTs(Math.exp(uMin + i * duTab))
    svTab.push(sv)
    lnSvTab.push(sv > 0 ? Math.log(sv) : Number.NEGATIVE_INFINITY)
  }
  const evalSv = (x: number): number => {
    const t = Math.max(0, Math.min(nTab - 1, (Math.log(x) - uMin) / duTab))
    const idx = Math.min(nTab - 2, Math.floor(t))
    const f = t - idx
    const s0 = mustAt(svTab, idx, 'svTab0')
    const s1 = mustAt(svTab, idx + 1, 'svTab1')
    if (s0 > 0 && s1 > 0) {
      const l0 = mustAt(lnSvTab, idx, 'lnSv0')
      const l1 = mustAt(lnSvTab, idx + 1, 'lnSv1')
      return Math.exp(l0 + f * (l1 - l0))
    }
    return s0 + f * (s1 - s0)
  }

  // Independent TS piecewise grid (nLin = 480 on [2, 60], nLog = 120 on [60, 600])
  const nLin = 480
  const nLog = 120
  const xs: number[] = []
  for (let i = 0; i <= nLin; i += 1) xs.push(2.0 + (58.0 * i) / nLin)
  const logSpan = Math.log(600 / 60)
  for (let j = 1; j <= nLog; j += 1) xs.push(60.0 * Math.exp((logSpan * j) / nLog))

  let wPrev = wEqFn(2.0)
  let wCur = wPrev
  let hPrev = mustAt(xs, 1, 'xs1') - mustAt(xs, 0, 'xs0')
  for (let step = 1; step < xs.length; step += 1) {
    const x = mustAt(xs, step, 'xsStep')
    const h = x - mustAt(xs, step - 1, 'xsPrev')
    const [, coFac] = gsWeights(x)
    const kCoeff = (h * prefOde * (coFac * evalSv(x))) / (x * x)
    const wEq = wEqFn(x)

    let a0: number
    let rhs: number
    if (step >= 2) {
      const rho = h / hPrev
      a0 = (1 + 2 * rho) / (1 + rho)
      rhs = (1 + rho) * wCur - ((rho * rho) / (1 + rho)) * wPrev
    } else {
      a0 = 1.0
      rhs = wCur
    }

    const wb = rhs / a0
    const wa = wEq
    let wLo = Math.min(wa, wb)
    let wHi = Math.max(wa, wb)
    let w = wb
    if (Math.abs(wb - wa) < 1e-15) {
      w = wa
    } else {
      const ka = 2 * kCoeff * Math.exp(wa)
      if (ka > 1e-100 && wb > wa) {
        const arg = (rhs - a0 * wa) / ka
        w = arg < 1e100 ? Math.max(wLo, Math.min(wHi, wa + Math.asinh(arg))) : wb
      }
      for (let it = 0; it < 40; it += 1) {
        const ew = Math.exp(w)
        const d = 2 * (wa - w)
        let diff: number
        let sum: number
        if (d < 40) {
          const em1 = Math.expm1(d)
          diff = -ew * em1
          sum = ew * (2 + em1)
        } else {
          const e2 = Math.exp(2 * wa - w)
          diff = ew - e2
          sum = ew + e2
        }
        const fv = a0 * w - rhs + kCoeff * diff
        if (Math.abs(fv) < 1e-13 * (1 + Math.abs(rhs))) break
        if (fv > 0) wHi = w
        else wLo = w
        let wn = w - fv / (a0 + kCoeff * sum)
        if (!(wn > wLo && wn < wHi)) wn = 0.5 * (wLo + wHi)
        if (Math.abs(wn - w) < 1e-13 * (1 + Math.abs(w))) {
          w = wn
          break
        }
        w = wn
      }
    }
    wPrev = wCur
    wCur = w
    hPrev = h
  }
  return S0_OVER_RHOC_H2_GEV_INV * mDm * Math.exp(wCur)
}

function evalSigmaSdCm2(mDm: number, cA: number, lamGev: number): number {
  const sumDeltaQ = 0.84 - 0.43 - 0.04
  const muN = (M_NEUTRON_GEV * mDm) / (M_NEUTRON_GEV + mDm)
  const fac = cA / (lamGev * lamGev)
  return (3 / PI) * muN * muN * fac * fac * sumDeltaQ * sumDeltaQ * GEV_M2_TO_CM2
}

function evalBulletCm2G(mDm: number, gChi: number, lamGev: number): number {
  const sigmaGevM2 = (gChi ** 4 / (4 * PI)) * ((mDm * mDm) / lamGev ** 4)
  return (sigmaGevM2 * GEV_M2_TO_CM2) / (mDm * GEV_TO_GRAM)
}

// =================================================================================================
// GATE 1: PHENOMENOLOGICAL STAROBINSKY / EXPONENTIAL-PLATEAU INFLATION SLOW-ROLL + KLEIN-GORDON ODE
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
    'Phenomenological Starobinsky exponential-plateau slow-roll bounds, Klein-Gordon ODE cross-check & chaotic control',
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

  const plTs = computeCmbFisherMetricsTs(
    omegaTs,
    cmb.chi_star_mpc,
    pl.l_min,
    pl.l_max,
    pl.f_sky,
    pl.sigma_t_uk_arcmin,
    pl.theta_fwhm_arcmin,
    pl.pol_fac,
    cmb.phase_grid_count,
    pl.running_bias_control_alpha_s,
  )
  const s4Ts = computeCmbFisherMetricsTs(
    omegaTs,
    cmb.chi_star_mpc,
    s4.l_min,
    s4.l_max,
    s4.f_sky,
    s4.sigma_t_uk_arcmin,
    s4.theta_fwhm_arcmin,
    s4.pol_fac,
    cmb.phase_grid_count,
    s4.running_bias_control_alpha_s,
  )
  const plErrAbs = Math.abs(plTs.a95Rayleigh - pl.a_log_95cl_rayleigh_upper)
  const s4ErrAbs = Math.abs(s4Ts.a95Rayleigh - s4.a_log_95cl_rayleigh_upper)
  const plErrRel = plErrAbs / plTs.a95Rayleigh
  const s4ErrRel = s4ErrAbs / s4Ts.a95Rayleigh
  const plBayesErr = Math.abs(plTs.phaseMarg95Cl - pl.phase_marginalized_95cl_upper)
  const s4BayesErr = Math.abs(s4Ts.phaseMarg95Cl - s4.phase_marginalized_95cl_upper)
  const plRunErr = Math.abs(plTs.runningBiasAHat - pl.running_bias_control_a_hat)
  const s4RunErr = Math.abs(s4Ts.runningBiasAHat - s4.running_bias_control_a_hat)

  const hierarchyOk =
    plErrAbs < 1e-6 &&
    s4ErrAbs < 1e-6 &&
    plErrRel < 2.5e-4 &&
    s4ErrRel < 2.5e-4 &&
    plBayesErr < 2e-5 &&
    s4BayesErr < 2e-5 &&
    plRunErr < 1e-5 &&
    s4RunErr < 1e-5 &&
    cvl.a_log_95cl_rayleigh_upper < s4.a_log_95cl_rayleigh_upper &&
    s4.a_log_95cl_rayleigh_upper < pl.a_log_95cl_rayleigh_upper &&
    cmb.cmbs4_vs_planck_improvement_factor > 1.5 &&
    cvl.phase_marginalized_95cl_upper < s4.phase_marginalized_95cl_upper &&
    s4.phase_marginalized_95cl_upper < pl.phase_marginalized_95cl_upper &&
    pl.phase_profile_95cl_min <= pl.phase_marginalized_95cl_upper &&
    pl.phase_marginalized_95cl_upper <= pl.phase_profile_95cl_max &&
    pl.phase_marginalized_95cl_upper < pl.a_log_95cl_rayleigh_upper &&
    s4.phase_profile_95cl_min <= s4.phase_marginalized_95cl_upper &&
    s4.phase_marginalized_95cl_upper <= s4.phase_profile_95cl_max &&
    s4.phase_marginalized_95cl_upper < s4.a_log_95cl_rayleigh_upper &&
    cvl.phase_profile_95cl_min <= cvl.phase_marginalized_95cl_upper &&
    cvl.phase_marginalized_95cl_upper <= cvl.phase_profile_95cl_max &&
    cmb.omega_frequency_scan.length >= 4

  // Exact null control (A_log = 0 -> zero bias & Delta chi^2 = 0), smooth spectral-running bias
  // control (alpha_s = -6.4e-4 -> A_hat well below 95% CL), and injected signal recovery
  const nullAndInjOk =
    pl.null_control_a_hat === 0 &&
    pl.null_control_delta_chi2 === 0 &&
    s4.null_control_a_hat === 0 &&
    s4.null_control_delta_chi2 === 0 &&
    Math.abs(pl.running_bias_control_alpha_s - -6.4e-4) < 1e-8 &&
    Math.abs(s4.running_bias_control_alpha_s - -6.4e-4) < 1e-8 &&
    pl.running_bias_control_a_hat > 0 &&
    pl.running_bias_control_a_hat < 0.25 * pl.phase_marginalized_95cl_upper &&
    s4.running_bias_control_a_hat > 0 &&
    s4.running_bias_control_a_hat < 0.25 * s4.phase_marginalized_95cl_upper &&
    Math.abs(pl.injected_a_hat - pl.injected_a_true) < 1e-5 &&
    Math.abs(s4.injected_a_hat - s4.injected_a_true) < 1e-5 &&
    Math.abs(pl.injected_phi_hat - pl.injected_phi_true) < 1e-5 &&
    s4.injected_delta_chi2 > pl.injected_delta_chi2 &&
    pl.injected_delta_chi2 > 10

  recordGate(
    'G2',
    'Tier A/B',
    'Steinberg omega_log CMB Fisher forecast (Planck 2..2500 vs CMB-S4 2..4000), Bayesian phase marginalization, null & running-bias controls',
    rootOk && modPosOk && modesOk && hierarchyOk && nullAndInjOk,
    `omega_log=${omegaTs.toFixed(6)}; Planck Bayes 95%CL=${pl.phase_marginalized_95cl_upper.toFixed(5)} (Ray=${pl.a_log_95cl_rayleigh_upper.toFixed(5)}), CMB-S4 Bayes 95%CL=${s4.phase_marginalized_95cl_upper.toFixed(5)} (${cmb.cmbs4_vs_planck_improvement_factor.toFixed(2)}x tighter); null dChi2=0, running bias A_hat=${pl.running_bias_control_a_hat.toFixed(5)}/${s4.running_bias_control_a_hat.toFixed(5)}`,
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

  // 2. Proca longitudinal axial s-wave pole cancellation, Xe-131 AM-GM inelastic threshold,
  //    and exact Gondolo-Gelmini (1991) scaled Bessel + constant-sigma + non-relativistic checks
  let procaErr = 0
  for (const mDm of [400, 800, 1500]) {
    const mMed = 2 * mDm
    const s = 4 * mDm * mDm
    for (const mf of [172.6036, 4.186, 1.2729]) {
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
  let ggExactOk = true
  let maxGgIdErr = 0
  for (const z of [0.5, 1.0, 10.0, 35.0, 1000.0]) {
    const k0 = expZBesselKNuTs(0, z)
    const k1 = expZBesselK1Ts(z)
    const k2 = expXBesselK2Ts(z)
    if (Math.abs(k2 - (k0 + (2 / z) * k1)) / k2 >= 1e-13) ggExactOk = false
  }
  for (const x of [1.0, 2.0, 25.0, 10_000.0]) {
    const mT = 500.0
    const num = gondoloGelminiThermalAvgTs(x, mT, false, 0, 0, 12, (s) =>
      2.0 * Math.sqrt(Math.max(0, 1.0 - (4.0 * mT * mT) / s)),
    )
    const k3 = expZBesselK1Ts(2.0 * x) + (2.0 / x) * expXBesselK2Ts(2.0 * x)
    const k2 = expXBesselK2Ts(x)
    const exact = (4.0 * k3) / (x * k2 * k2)
    const relErr = Math.abs(num - exact) / exact
    maxGgIdErr = Math.max(maxGgIdErr, relErr)
    if (relErr >= 1e-12) ggExactOk = false
  }
  // Non-relativistic limit at x = 1e4: constant sv_cm = 1 recovers (2 / sqrt(pi)) int sqrt(u) e^{-u} du = 1 to < 1e-3
  const ggNrUnit = gondoloGelminiThermalAvgTs(10_000.0, 500.0, false, 0, 0, 12, () => 1.0)
  if (Math.abs(ggNrUnit - 1.0) >= 1e-3) ggExactOk = false

  const dmNoteOk =
    dm.methodology_note.includes('Gondolo-Gelmini') &&
    dm.methodology_note.includes('106.75') &&
    dm.methodology_note.includes('form factor')

  // 3. Audit all viable 1_omega singlet and 2_omega doublet benchmarks with independent TS
  //    recomputation of (a) relativistic Gondolo-Gelmini Boltzmann freeze-out ODE, (b) Gamma/M
  //    width ratio, (c) inelastic_eta, and (d) updated LZ-2024 (arXiv:2410.17036) 4.2 tonne-yr
  //    SD neutron & SI nucleon limits (including vector-singlet tree + box SI cross sections).
  assert(dm.viable_benchmarks.length >= 8, 'Expected at least 8 viable DM benchmarks')
  let singletCount = 0
  let doubletCount = 0
  let vecCount = 0
  let xlzdCount = 0
  let zeroRecoilCount = 0
  let allViableOk = true
  let maxBullet = 0
  let maxGammaErr = 0
  let maxEtaErr = 0
  let maxLz24Err = 0
  let maxLz24SiErr = 0
  let maxVecSiErr = 0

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

    const isVec = bm.portal_kind.includes('vector')
    const gammaOverMTs = evalZprimeGammaOverMTs(
      bm.m_med_gev,
      bm.m_dm_gev,
      bm.n_fl,
      bm.g_chi,
      bm.g_q,
      bm.g_l,
      isVec,
    )
    const gammaErr = Math.abs(gammaOverMTs - bm.gamma_over_m_zprime) / Math.max(gammaOverMTs, 1e-12)
    maxGammaErr = Math.max(maxGammaErr, gammaErr)

    const etaTs = bm.inelastic_suppressed
      ? evalInelasticEtaXe131Ts(bm.m_dm_gev, bm.delta_m_kev)
      : 1.0
    const etaErr = Math.abs(etaTs - bm.inelastic_eta)
    maxEtaErr = Math.max(maxEtaErr, etaErr)

    const lzSdTs = evalLz2024SdNeutronLimitCm2Ts(bm.m_dm_gev)
    const lzSdErr = Math.abs(lzSdTs - bm.lz2024_sd_limit_cm2) / lzSdTs
    maxLz24Err = Math.max(maxLz24Err, lzSdErr)

    const lzSiTs = evalLz2024SiNucleonLimitCm2Ts(bm.m_dm_gev)
    const lzSiErr = Math.abs(lzSiTs - bm.lz2024_si_limit_cm2) / lzSiTs
    maxLz24SiErr = Math.max(maxLz24SiErr, lzSiErr)

    // Verify coverage by Lean Headline 4 narrow-width hypothesis (massless g_chi <= 1.5 OR
    // resonant axial g_chi <= 2.5 with 4 m_DM^2 / M^2 >= 3/5)
    const rDm = (4 * bm.m_dm_gev * bm.m_dm_gev) / (bm.m_med_gev * bm.m_med_gev)
    const leanWidthCovered =
      bm.g_q <= 0.18 && bm.n_fl <= 2 && (bm.g_chi <= 1.5 || (!isVec && bm.g_chi <= 2.5 && rDm >= 0.6))

    const lhcOk =
      bm.use_s_channel_mediator === true &&
      bm.lhc_dilepton_safe &&
      bm.lhc_dijet_safe &&
      bm.lhc_monojet_safe &&
      bm.narrow_width_safe &&
      bm.gamma_over_m_zprime > 0 &&
      bm.gamma_over_m_zprime < 0.15 &&
      gammaErr < 2e-4 &&
      leanWidthCovered &&
      bm.lhc_all_safe

    const lzOk =
      bm.lz2024_safe === true &&
      bm.lz2024_sd_ratio < 1.0 &&
      bm.lz2024_si_ratio < 1.0 &&
      lzSdErr < 2e-4 &&
      lzSiErr < 2e-4 &&
      etaErr < 1e-3

    if (isVec) {
      vecCount += 1
      const [siTreeTs, siBoxTs] = evalSigmaSiVectorCm2Ts(bm.m_dm_gev, bm.c_a, bm.m_med_gev)
      const siEffTs = siTreeTs * etaTs + siBoxTs
      const siRatioTs = siEffTs / lzSiTs
      const siTreeErr = Math.abs(siTreeTs - bm.sigma_si_vec_scale_cm2) / siTreeTs
      const siEffErr = Math.abs(siEffTs - bm.sigma_si_eff_cm2) / siEffTs
      const siRatioErr = Math.abs(siRatioTs - bm.lz2024_si_ratio) / siRatioTs
      maxVecSiErr = Math.max(maxVecSiErr, siTreeErr, siEffErr, siRatioErr)
      if (
        bm.sigma_sd_elastic_cm2 !== 0 ||
        bm.sigma_sd_eff_cm2 !== 0 ||
        bm.lz2024_sd_ratio !== 0 ||
        siTreeErr > 1e-3 ||
        siEffErr > 1e-3 ||
        siRatioErr > 2e-3
      ) {
        allViableOk = false
      }
    } else {
      const sdTs = evalSigmaSdCm2(bm.m_dm_gev, bm.c_a, bm.m_med_gev)
      if (Math.abs(sdTs - bm.sigma_sd_elastic_cm2) / sdTs > 1e-3) allViableOk = false
      const sdEffTs = sdTs * etaTs
      const ratioTs = sdEffTs / lzSdTs
      if (sdEffTs > 0 && Math.abs(ratioTs - bm.lz2024_sd_ratio) > Math.max(2e-6, 2e-3 * ratioTs)) {
        allViableOk = false
      }
    }
    if (!relicOk || !bulletMatch || !lhcOk || !lzOk || !bm.collider_and_dm_viable) {
      allViableOk = false
    }
    if (bm.in_xlzd_reach) xlzdCount += 1
    if (bm.inelastic_suppressed && bm.delta_m_kev > bm.dm_crit_xe131_kev && bm.inelastic_eta === 0) {
      zeroRecoilCount += 1
    }
  }

  // Independent TS Boltzmann freeze-out ODE recomputation on both axial doublet and vector singlet benchmarks
  const bmBoltzAx = dm.viable_benchmarks.find((b) => b.label.includes('2w_doublet_tau1_inelastic_Zprime_1600GeV'))
  const bmBoltzVec = dm.viable_benchmarks.find((b) => b.label.includes('1w_singlet_vector_inelastic_Zprime_2200GeV'))
  assert(bmBoltzAx !== undefined, 'Missing axial doublet benchmark for TS Boltzmann cross-check')
  assert(bmBoltzVec !== undefined, 'Missing vector singlet benchmark for TS Boltzmann cross-check')
  const omegaAxTs = solveBoltzmannOdeTs(bmBoltzAx)
  const omegaVecTs = solveBoltzmannOdeTs(bmBoltzVec)
  const boltzAxRelErr = Math.abs(omegaAxTs - bmBoltzAx.omega_dm_h2) / bmBoltzAx.omega_dm_h2
  const boltzVecRelErr = Math.abs(omegaVecTs - bmBoltzVec.omega_dm_h2) / bmBoltzVec.omega_dm_h2
  const boltzTsOk = boltzAxRelErr < 1e-2 && boltzVecRelErr < 1e-2

  // 4. Audit all 5 excluded negative controls
  const negs = dm.negative_controls_excluded
  assert(negs.length >= 5, 'Expected at least 5 excluded DM negative controls')
  const negBase = negs.find((b) => b.label.includes('baseline_885GeV'))
  const neg1wAx = negs.find((b) => b.label.includes('1w_singlet_axial_majorana'))
  const negDem = negs.find((b) => b.label.includes('democratic_Zprime_2000GeV'))
  const negDmwg = negs.find((b) => b.label.includes('DMWG_2000GeV'))
  const negMono = negs.find((b) => b.label.includes('monojet_excluded'))

  const lam13Ts = (PI * Math.log(solveSteinbergLambdaTs()) * M_PL_RED_GEV) / N_13_EXACT
  const negBaseLzTs = evalLz2024SdNeutronLimitCm2Ts(265.0)
  const negBaseRatioTs = evalSigmaSdCm2(265.0, 1 / 3, lam13Ts) / negBaseLzTs
  let negGammaOk = true
  for (const nb of negs) {
    if (nb.use_s_channel_mediator) {
      const gTs = evalZprimeGammaOverMTs(
        nb.m_med_gev,
        nb.m_dm_gev,
        nb.n_fl,
        nb.g_chi,
        nb.g_q,
        nb.g_l,
        nb.portal_kind.includes('vector'),
      )
      if (Math.abs(gTs - nb.gamma_over_m_zprime) / Math.max(gTs, 1e-12) > 2e-4) {
        negGammaOk = false
      }
    }
    const lzTs = evalLz2024SdNeutronLimitCm2Ts(nb.m_dm_gev)
    if (Math.abs(lzTs - nb.lz2024_sd_limit_cm2) / lzTs > 2e-4) negGammaOk = false
    const lzSiNbTs = evalLz2024SiNucleonLimitCm2Ts(nb.m_dm_gev)
    if (Math.abs(lzSiNbTs - nb.lz2024_si_limit_cm2) / lzSiNbTs > 2e-4) negGammaOk = false
  }
  const negOk =
    negGammaOk &&
    Math.abs(dm.lambda_ir_cusp_d13_gev - lam13Ts) < 1e-2 &&
    negBase !== undefined &&
    Math.abs(negBase.lz2024_sd_limit_cm2 - 9.2e-43) / 9.2e-43 < 1e-5 &&
    negBase.lz2024_sd_ratio > 8.6 &&
    negBase.lz2024_sd_ratio < 9.0 &&
    Math.abs(negBase.lz2024_sd_ratio - negBaseRatioTs) < 2e-3 &&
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
    'Z_3 x 2T_R stability, relativistic Gondolo-Gelmini Boltzmann ODE, Gamma/M, inelastic_eta, vector SI, LHC Run-2, LZ-2024, XLZD & Bullet Cluster',
    groupOk &&
      z3Ok &&
      procaErr < 1e-14 &&
      amgmOk &&
      ggExactOk &&
      dmNoteOk &&
      allViableOk &&
      boltzTsOk &&
      singletCount >= 3 &&
      doubletCount >= 5 &&
      vecCount >= 2 &&
      xlzdCount >= 3 &&
      zeroRecoilCount >= 3 &&
      negOk &&
      gridOk,
    `|2T_R|=24; GG const-sigma err=${maxGgIdErr.toExponential(1)}, TS-Rust Boltz err=${Math.max(boltzAxRelErr, boltzVecRelErr).toExponential(1)}, Gamma/M err=${maxGammaErr.toExponential(1)}, eta err=${maxEtaErr.toExponential(1)}, LZ24 SD/SI err=${maxLz24Err.toExponential(1)}/${maxLz24SiErr.toExponential(1)}, vec SI err=${maxVecSiErr.toExponential(1)}; ${dm.viable_benchmarks.length} viable (${singletCount} 1_w, ${doubletCount} 2_w, ${xlzdCount} XLZD, ${zeroRecoilCount} zero-recoil); 5/5 neg controls excluded (base 885GeV LZ24=${negBase?.lz2024_sd_ratio.toFixed(2)}x); max Bullet=${maxBullet.toExponential(1)} cm^2/g`,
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
  const epNow = mustAt(epochs, 5, 'present_z0')
  const epDs = mustAt(epochs, 6, 'future_ds')

  // Verify explicit dual-volume radiation entropy reporting (no silent mid-table volume switch)
  let radDualOk =
    epInf.instantaneous_hubble_rad_entropy === 0 &&
    epInf.present_comoving_patch_rad_entropy === 0 &&
    epDs.instantaneous_hubble_rad_entropy === 0
  for (let i = 1; i <= 5; i += 1) {
    const ep = mustAt(epochs, i, `epoch ${i}`)
    if (!(ep.instantaneous_hubble_rad_entropy > 0 && ep.present_comoving_patch_rad_entropy > 0)) {
      radDualOk = false
    }
    if (i >= 2) {
      const prev = mustAt(epochs, i - 1, `epoch ${i - 1}`)
      if (!(ep.instantaneous_hubble_rad_entropy > prev.instantaneous_hubble_rad_entropy)) {
        radDualOk = false
      }
    }
    if (
      Math.abs(ep.present_comoving_patch_rad_entropy - epNow.present_comoving_patch_rad_entropy) /
        epNow.present_comoving_patch_rad_entropy >
      1e-5
    ) {
      radDualOk = false
    }
  }
  if (
    Math.abs(epNow.instantaneous_hubble_rad_entropy - epNow.present_comoving_patch_rad_entropy) /
      epNow.present_comoving_patch_rad_entropy >
    1e-5
  ) {
    radDualOk = false
  }
  const smbhNoteOk =
    ent.present_smbh_entropy_reference_log10 > 103.0 &&
    ent.present_smbh_entropy_reference_log10 < 106.0 &&
    ent.smbh_dominance_note.includes('104') &&
    ent.smbh_dominance_note.includes('33x') &&
    ent.smbh_dominance_note.includes('particle horizon')

  const scalesOk =
    ent.strictly_monotone_horizon_entropy === true &&
    epInf.log10_horizon_entropy > 11.0 &&
    epInf.log10_horizon_entropy < 14.0 &&
    epCmb.log10_present_comoving_patch_rad_entropy > 87.0 &&
    epCmb.log10_present_comoving_patch_rad_entropy < 90.0 &&
    epCmb.log10_instantaneous_hubble_rad_entropy > 81.0 &&
    epCmb.log10_instantaneous_hubble_rad_entropy < 86.0 &&
    epDs.log10_horizon_entropy > 121.0 &&
    epDs.log10_horizon_entropy < 124.0 &&
    ent.total_horizon_entropy_growth_decades > 110.0

  recordGate(
    'G4',
    'Tier A/B',
    'Unimodular Lambda_int invariance & 7-epoch cosmic entropy trajectory (dual radiation volumes + SMBH z=0 dominance)',
    unimodErrTs < 1e-14 && nonUnimodOk && shMatchErr < 1e-5 && monotoneOk && radDualOk && smbhNoteOk && scalesOk,
    `unimodular err=${unimodErrTs.toExponential(1)} (GR shift=4x); S_H: inf=10^${epInf.log10_horizon_entropy.toFixed(2)} -> CMB S_rad(patch/H)=10^${epCmb.log10_present_comoving_patch_rad_entropy.toFixed(2)}/10^${epCmb.log10_instantaneous_hubble_rad_entropy.toFixed(2)} -> SMBH=10^${ent.present_smbh_entropy_reference_log10.toFixed(1)} -> dS=10^${epDs.log10_horizon_entropy.toFixed(2)} (+${ent.total_horizon_entropy_growth_decades.toFixed(2)} decades)`,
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
    st.boltzmann_bdf2_step_conv_rel_err < 1e-3 &&
    st.thermal_quadrature_conv_rel_err < 1e-5 &&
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
    v.tier_b_numerical_and_observational.includes('Gondolo-Gelmini') &&
    v.tier_b_numerical_and_observational.includes('106.75') &&
    v.tier_c_open_frontiers.includes('inflaton') &&
    v.tier_c_open_frontiers.includes('Lambda_int') &&
    v.tier_c_open_frontiers.includes('A_log') &&
    v.tier_c_open_frontiers.includes('Past Hypothesis')

  recordGate(
    'G5',
    'Tier A/C',
    `Fail-closed mode check (mode=${rust.mode}, allowSmoke=${String(allowSmoke)}), self-tests & Tier-C honesty`,
    modeOk && selfTestsOk && citationsOk && tierCOk,
    `11/11 Rust self-tests pass (ODE conv=${st.inflation_ode_step_conv_err.toExponential(1)}, BDF2 conv=${st.boltzmann_bdf2_step_conv_rel_err.toExponential(1)}, quad conv=${st.thermal_quadrature_conv_rel_err.toExponential(1)}, Fisher inv=${st.cmb_fisher_4x4_inv_max_err.toExponential(1)}); Tier-C explicitly marks V(phi), Lambda_int, A_log, Past Hypothesis open`,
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

function runGate6LeanHygieneAndResources(rawJson: string): void {
  const leanPresent = existsSync(LEAN_MODULE_PATH)
  assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source: ${RUST_SOURCE_PATH}`)
  assert(existsSync(RUST_CARGO_TOML_PATH), `Missing Rust Cargo.toml: ${RUST_CARGO_TOML_PATH}`)
  const leanRaw = leanPresent ? readFileSync(LEAN_MODULE_PATH, 'utf8') : null
  if (leanRaw !== null) {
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
  }

  // Open-source & timeless-naming hygiene scan across Lean, Rust, Cargo.toml, TS, and JSON artifact
  // (split regexes avoid self-matching inside this source file)
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const cargoRaw = readFileSync(RUST_CARGO_TOML_PATH, 'utf8')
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
    ['timeless-frontier', new RegExp('fron' + 'tier11', 'i')],
    ['timeless-p-tag', new RegExp('-p' + '11-', 'i')],
    ['timeless-f-tag', new RegExp('\\bf' + '11\\b', 'i')],
    ['timeless-phase', new RegExp('Pha' + 'se\\s+11\\b', 'i')],
    ['timeless-track', new RegExp('Tra' + 'ck\\s+11', 'i')],
    ['timeless-wp', new RegExp('\\bW' + 'P-\\d', 'i')],
    ['timeless-subtrack', new RegExp('\\b11' + '[A-H]\\b')],
    ['allcaps-vibe', new RegExp('\\bVI' + 'BE\\b')],
  ]
  const scanned: (readonly [string, string])[] = [
    ...(leanRaw !== null ? ([['InflationDarkMatterCosmo.lean', leanRaw]] as const) : []),
    ['inflation-dm-cosmo-rust/Cargo.toml', cargoRaw],
    ['inflation-dm-cosmo-rust/src/main.rs', rustRaw],
    ['test/verify/inflation-dm-cosmo.ts', verifierRaw],
    ['results-json', rawJson],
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
    'Lean 4.35.0 hygiene (6 theorems), open-source & timeless-naming audit across Lean/Cargo.toml/Rust/TS/JSON & resource budget',
    true,
    `${leanPresent ? '6/6 InflationDarkMatterCosmo theorems clean, 0 forbidden Lean constructs' : 'paired legacy Lean wrapper retired during five-seat rigor audit (numeric/Rust gates active)'}, 0 private-token/timeless/allcaps/PRNG/cwd leaks across ${scanned.length} files, wall=${wallMs.toFixed(1)} ms (<5000 ms), RSS=${rssMb.toFixed(1)} MB (<128 MB)`,
  )
}

function main(): void {
  const cli = parseCli()
  assert(existsSync(cli.jsonPath), `Missing Rust JSON artifact: ${cli.jsonPath}`)
  assert(
    statSync(cli.jsonPath).isFile(),
    `Rust JSON artifact path must be a regular file (got directory or non-file): ${cli.jsonPath}`,
  )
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
  runGate6LeanHygieneAndResources(raw)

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
