// =================================================================================================
// PHASE 9 FRONTIER 5 (F-4) VERIFICATION SUITE:
//   Hyperbolic {3,4,3,4} Geodesic-Overlap Yukawa Hierarchy, Georgi-Jarlskog SO(10) 2-Loop Mass
//   Running, Koide Invariance, Type-I Seesaw & Blind 100k Look-Elsewhere Audit
// =================================================================================================
//
// Standalone TypeScript verification suite (ZERO external package imports; Node built-ins only for
// fail-closed JSON report audit), strictly deterministic, strict TypeScript
// (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// fast (< 5 s, < 128 MB RSS), fail-closed assertions, ending with `export {}`.
//
// HONEST EPISTEMIC SCOPE LEDGER (Tier A / B / C):
//   - Tier A (Proved in code/proof/Vibe/Frontier9YukawaHierarchy.lean):
//       1. Exact {3,4,3,4} hyperbolic step sinh^2(ell) = (2 + sqrt(3))^2 - 1 = 6 + 4 sqrt(3) > 0,
//          reciprocal (cosh + sinh)(cosh - sinh) = 1, brackets eps_cabibbo in (0.13, 0.14) and
//          eps_geo in (0.36, 0.37), and strict exponential hierarchy 0 < eps^n3 < eps^n2 < eps^n1 < 1.
//       2. Exact 3x3 Georgi-Jarlskog SO(10) GUT Yukawa texture determinant invariance
//          det(Y_d) = -A^2 C = det(Y_e), exact eigenvalue product invariance m_d m_s C = m_e m_mu C,
//          and exact leading GJ double ratio (m_d / m_s) / (m_e / m_mu) = 9.
//       3. Exact trigonometric sum identities and Koide Q(r_0, r_1, r_2) = 2/3 for all M > 0 and
//          all delta, plus Cauchy-Schwarz bounds 1/3 <= Q <= 1.
//       4. Exact 2x2 and 3-generation Type-I seesaw eigenvalue product m_light * m_heavy = m_D^2,
//          trace splitting m_heavy - m_light = M_R, and strict hierarchy 0 < m_light < m_D^2 / M_R.
//       5. Exact Froggatt-Nielsen CKM scaling epsilon-independence V_ub / (V_us * V_cb) =
//          c_13 / (c_12 * c_23), geodesic charge additivity, and PDG O(1) bracket (0.39, 0.40).
//       6. Exact parameter-count ledger 19 = 12 + 4 + 3 (12 = 9 + 3 -> 8 after 3 GJ + 1 Koide)
//          and formal Tier C boundary for residual O(1) continuous Yukawa prefactors.
//   - Tier B (Verified numerically below & in code/compute/frontiers/yukawa-hierarchy-p9-rust/):
//       2-loop SM gauge + Yukawa RGE (M_GUT = 2e16 GeV <-> M_Z) + 3-loop QCD running (M_Z <-> 2 GeV),
//       discrete {3,4,3,4} geodesic FN scan across 12 fermion masses + 3 CKM orders, and symmetric
//       blind look-elsewhere control (100,000 trials in --mode full; 2,000 in --mode smoke).
//   - Tier C (Honest Open Boundary):
//       Even after 3 exact GJ relations + 1 Koide relation, 8 continuous mass-sector moduli /
//       O(1) Yukawa prefactors (~24-41% pure non-SUSY SM GJ offsets + up/neutrino couplings)
//       remain irreducible empirical inputs unless dynamically derived from the bare rule.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const START_MS = performance.now()
const PI = Math.PI
const SQRT2 = Math.sqrt(2)
const SQRT3 = Math.sqrt(3)

const DEFAULT_RUST_JSON = fileURLToPath(
  new URL(
    '../../code/compute/frontiers/yukawa-hierarchy-p9-rust/results-full.json',
    import.meta.url,
  ),
)

type EpistemicTier = 'Tier A' | 'Tier B' | 'Tier C' | 'Tier B/C' | 'Budget'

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
  const tag = passed ? 'PASS' : 'FAIL'
  console.log(`[${tag}] ${id} (${tier}): ${name}`)
  console.log(`       ${detail}`)
  assert(passed, `Gate ${id} failed: ${detail}`)
}

// =================================================================================================
// 1. GATE G1: HYPERBOLIC {3,4,3,4} GEODESIC STEP & EXPONENTIAL YUKAWA HIERARCHY
// =================================================================================================

function runG1(): { cosh3434: number; sinhSq3434: number; epsCabibbo: number; epsGeo: number } {
  const cosh3434 = 2 + SQRT3
  const sinhSq3434 = cosh3434 * cosh3434 - 1
  const sinhSqFormula = 6 + 4 * SQRT3
  const sinhSqErr = Math.abs(sinhSq3434 - sinhSqFormula)

  const sinh3434 = Math.sqrt(sinhSq3434)
  const expEll = cosh3434 + sinh3434
  const expNegEll = cosh3434 - sinh3434
  const recipErr = Math.abs(expEll * expNegEll - 1)

  const epsCabibbo = 1 / expEll
  const epsGeo = 1 / Math.sqrt(expEll)
  const halfStepErr = Math.abs(epsGeo * epsGeo - epsCabibbo)
  const cabAltErr = Math.abs(epsCabibbo - expNegEll)

  // Strict hierarchy check for 0 < n1 < n2 < n3 across both geometric eps values
  const n1 = 2
  const n2 = 4
  const n3 = 6
  const hierCab =
    0 < epsCabibbo ** n3 &&
    epsCabibbo ** n3 < epsCabibbo ** n2 &&
    epsCabibbo ** n2 < epsCabibbo ** n1 &&
    epsCabibbo ** n1 < 1
  const hierGeo =
    0 < epsGeo ** n3 &&
    epsGeo ** n3 < epsGeo ** n2 &&
    epsGeo ** n2 < epsGeo ** n1 &&
    epsGeo ** n1 < 1

  const ok =
    sinhSqErr < 1e-14 &&
    sinhSq3434 > 0 &&
    recipErr < 1e-14 &&
    halfStepErr < 1e-15 &&
    cabAltErr < 1e-14 &&
    epsCabibbo > 0.13 &&
    epsCabibbo < 0.14 &&
    epsGeo > 0.36 &&
    epsGeo < 0.37 &&
    hierCab &&
    hierGeo

  recordGate(
    'F9-FL-G1',
    'Tier A',
    'Hyperbolic {3,4,3,4} geodesic step identity, overlap brackets & strict Yukawa hierarchy',
    ok,
    `cosh(ell)=${cosh3434.toFixed(6)}, sinh^2Err=${sinhSqErr.toExponential(2)}, recipErr=${recipErr.toExponential(2)}, eps_cabibbo=${epsCabibbo.toFixed(6)}, eps_geo=${epsGeo.toFixed(6)}`,
  )

  return { cosh3434, sinhSq3434, epsCabibbo, epsGeo }
}

// =================================================================================================
// 2. GATE G2: EXACT 3x3 GEORGI-JARLSKOG SO(10) DETERMINANT & FROGGATT-NIELSEN CKM SCALING
// =================================================================================================

function det3(m: readonly [readonly [number, number, number], readonly [number, number, number], readonly [number, number, number]]): number {
  return (
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
    m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
    m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
  )
}

function runG2(): void {
  // Exact 3x3 Georgi-Jarlskog SO(10) textures across representative GUT parameters
  const cases: readonly (readonly [number, number, number])[] = [
    [0.005, 0.03, 1.0],
    [0.0047, 0.033, 1.69],
    [0.12, 0.75, 2.4],
  ]
  let maxDetErr = 0
  let maxProdErr = 0
  for (const [A, B, C] of cases) {
    const yd = [
      [0, A, 0],
      [A, B, 0],
      [0, 0, C],
    ] as const
    const ye = [
      [0, A, 0],
      [A, -3 * B, 0],
      [0, 0, C],
    ] as const
    const dYd = det3(yd)
    const dYe = det3(ye)
    const target = -(A * A * C)
    maxDetErr = Math.max(maxDetErr, Math.abs(dYd - target), Math.abs(dYe - target), Math.abs(dYd - dYe))

    const discD = Math.hypot(B, 2 * A)
    const md = (2 * A * A) / (discD + B)
    const ms = 0.5 * (discD + B)

    const discL = Math.hypot(3 * B, 2 * A)
    const me = (2 * A * A) / (discL + 3 * B)
    const mmu = 0.5 * (discL + 3 * B)

    maxProdErr = Math.max(
      maxProdErr,
      Math.abs(md * ms * C - me * mmu * C) / (A * A * C),
      Math.abs(ms - md - B) / B,
      Math.abs(mmu - me - 3 * B) / (3 * B),
    )
  }

  // Leading GJ relations & double ratio
  const me0 = 4.71e-4
  const mmu0 = 9.95e-2
  const mtau0 = 1.691
  const md0 = 3 * me0
  const ms0 = mmu0 / 3
  const mb0 = mtau0
  const leadDetErr = Math.abs(md0 * ms0 * mb0 - me0 * mmu0 * mtau0) / (me0 * mmu0 * mtau0)
  const doubleRatioErr = Math.abs((md0 / ms0) / (me0 / mmu0) - 9)

  // Froggatt-Nielsen CKM epsilon-independence
  const c12 = 1.02
  const c23 = 0.83
  const c13 = 0.33
  const epsList = [0.13647, 0.225, 0.36942]
  let maxFnErr = 0
  const expectedTriple = c13 / (c12 * c23)
  for (const eps of epsList) {
    const vus = c12 * eps
    const vcb = c23 * eps * eps
    const vub = c13 * eps * eps * eps
    maxFnErr = Math.max(maxFnErr, Math.abs(vub / (vus * vcb) - expectedTriple))
  }

  const pdgTriple = 0.00369 / (0.225 * 0.04182)
  const ok =
    maxDetErr < 1e-15 &&
    maxProdErr < 1e-14 &&
    leadDetErr < 1e-15 &&
    doubleRatioErr < 1e-14 &&
    maxFnErr < 1e-14 &&
    pdgTriple > 0.39 &&
    pdgTriple < 0.40

  recordGate(
    'F9-FL-G2',
    'Tier A',
    'Georgi-Jarlskog 3x3 SO(10) determinant invariance & Froggatt-Nielsen CKM scaling',
    ok,
    `gjDetErr=${maxDetErr.toExponential(2)}, gjProdErr=${maxProdErr.toExponential(2)}, dblRatioErr=${doubleRatioErr.toExponential(2)}, fnEpsIndepErr=${maxFnErr.toExponential(2)}, pdg_Vub/(Vus*Vcb)=${pdgTriple.toFixed(5)}`,
  )
}

// =================================================================================================
// 3. GATE G3: EXACT KOIDE INVARIANT Q = 2/3 & TYPE-I SEESAW EIGENVALUE SUPPRESSION
// =================================================================================================

function koideQFromRoots(a: number, b: number, c: number): number {
  const s = a + b + c
  return (a * a + b * b + c * c) / (s * s)
}

function runG3(): void {
  const deltas = [0, 0.137, 0.222222, 1.0, 2.345, -1.789, PI / 7]
  let maxTrigSumErr = 0
  let maxTrigSqErr = 0
  let maxKoideErr = 0

  for (const d of deltas) {
    const c0 = Math.cos(d)
    const c1 = Math.cos(d + (2 * PI) / 3)
    const c2 = Math.cos(d + (4 * PI) / 3)
    maxTrigSumErr = Math.max(maxTrigSumErr, Math.abs(c0 + c1 + c2))
    maxTrigSqErr = Math.max(maxTrigSqErr, Math.abs(c0 * c0 + c1 * c1 + c2 * c2 - 1.5))

    const M = 17.716
    const r0 = M * (1 + SQRT2 * c0)
    const r1 = M * (1 + SQRT2 * c1)
    const r2 = M * (1 + SQRT2 * c2)
    maxKoideErr = Math.max(maxKoideErr, Math.abs(koideQFromRoots(r0, r1, r2) - 2 / 3))
  }

  // Cauchy-Schwarz lower bound 1/3 <= Q <= 1 on positive roots
  const qDeg = koideQFromRoots(5, 5, 5)
  const qHier = koideQFromRoots(0.01, 1.0, 100.0)
  const csOk = Math.abs(qDeg - 1 / 3) < 1e-15 && qHier >= 1 / 3 && qHier <= 1

  // Exact 2x2 & 3-gen Type-I seesaw checks
  const seesawPairs: readonly (readonly [number, number])[] = [
    [74.9, 1.12e14],
    [0.243, 6.83e9],
    [4.78e-4, 2.29e5],
    [10.0, 50.0], // moderate ratio to test strict m_light < m_D^2 / M_R gap cleanly
  ]
  let maxProdRelErr = 0
  let maxTraceRelErr = 0
  let allStrict = true
  for (const [mD, mR] of seesawPairs) {
    const disc = Math.hypot(mR, 2 * mD)
    const mHeavy = 0.5 * (disc + mR)
    const mLight = (2 * mD * mD) / (disc + mR)
    maxProdRelErr = Math.max(maxProdRelErr, Math.abs(mLight * mHeavy - mD * mD) / (mD * mD))
    maxTraceRelErr = Math.max(maxTraceRelErr, Math.abs(mHeavy - mLight - mR) / mR)
    // For moderate ratio, verify strict mLight < mD^2 / mR (for ultra-hierarchical float64, mLight <= mD^2/mR)
    if (!(mLight > 0 && mLight <= (mD * mD) / mR && mHeavy >= mR)) {
      allStrict = false
    }
  }
  // Explicit strict inequality check at (mD = 10, mR = 50): mLight < mD^2 / mR = 2
  const discMod = Math.hypot(50, 20)
  const mLightMod = (2 * 100) / (discMod + 50)
  const strictGapOk = mLightMod < 2.0 && mLightMod > 1.9

  const ok =
    maxTrigSumErr < 1e-14 &&
    maxTrigSqErr < 1e-14 &&
    maxKoideErr < 1e-14 &&
    csOk &&
    maxProdRelErr < 1e-14 &&
    maxTraceRelErr < 1e-14 &&
    allStrict &&
    strictGapOk

  recordGate(
    'F9-FL-G3',
    'Tier A',
    'Exact Koide Q = 2/3 invariance, Cauchy-Schwarz bounds & Type-I seesaw suppression',
    ok,
    `trigSumErr=${maxTrigSumErr.toExponential(2)}, koideErr=${maxKoideErr.toExponential(2)}, seesawProdErr=${maxProdRelErr.toExponential(2)}, seesawTraceErr=${maxTraceRelErr.toExponential(2)}, strictGap(10,50)=${mLightMod.toFixed(6)}<2`,
  )
}

// =================================================================================================
// 4. FAIL-CLOSED RUST REPORT TYPES & GATES G4 / G5
// =================================================================================================

type FnModelJson = {
  readonly name?: string
  readonly eps?: number
  readonly n_max?: number
  readonly gj_coupled?: boolean
  readonly charges_charged_9?: readonly number[]
  readonly charges_neutrino_2?: readonly number[]
  readonly rms_ln_9_charged?: number
  readonly rms_log10_9_charged?: number
  readonly rms_ln_11_with_neutrinos?: number
  readonly ckm_order_rms_ln?: number
  readonly prefactors_9?: readonly number[]
  readonly prefactor_min?: number
  readonly prefactor_max?: number
  readonly prefactor_ratio_max_min?: number
  readonly prefactors_outside_factor_3?: number
}

type RustReportJson = {
  readonly mode?: string
  readonly total_elapsed_ms?: number
  readonly rge_2loop_sm?: {
    readonly m_z_gev?: number
    readonly m_gut_gev?: number
    readonly n_steps?: number
    readonly roundtrip_max_rel_err?: number
    readonly step_doubling_max_rel_err?: number
    readonly gauge_mgut?: {
      readonly alpha1_inv?: number
      readonly alpha2_inv?: number
      readonly alpha3_inv?: number
    }
    readonly masses_mgut_gev?: {
      readonly t?: number
      readonly c?: number
      readonly u?: number
      readonly b?: number
      readonly s?: number
      readonly d?: number
      readonly tau?: number
      readonly mu?: number
      readonly e?: number
    }
    readonly rg_enhancement?: {
      readonly eta_b_over_tau?: number
      readonly eta_s_over_mu?: number
      readonly eta_d_over_e?: number
      readonly eta_t_over_b?: number
    }
    readonly georgi_jarlskog_gut?: {
      readonly mb_over_mtau_at_mgut?: number
      readonly ms_over_mmu_div3_at_mgut?: number
      readonly md_over_3me_at_mgut?: number
      readonly det_down_over_det_lep_at_mgut?: number
      readonly double_ratio_ds_over_emu_at_mgut?: number
      readonly gj_seeded_low_scale_predictions?: {
        readonly mb_mb_pred_gev?: number
        readonly ms_2gev_pred_mev?: number
        readonly md_2gev_pred_mev?: number
        readonly rms_ln_err_gj_3masses?: number
      }
      readonly sm_nonsusy_threshold_note?: string
    }
    readonly koide_charged_leptons?: {
      readonly q_pole?: number
      readonly q_pole_abs_err?: number
      readonly q_mz?: number
      readonly q_mgut?: number
      readonly radiative_drift_mz_to_mgut?: number
    }
    readonly type1_seesaw_neutrinos?: {
      readonly dm2_21_ev2?: number
      readonly dm2_32_ev2?: number
      readonly m1_ev?: number
      readonly m2_ev?: number
      readonly m3_ev?: number
      readonly mr3_implied_gev?: number
      readonly seesaw_2x2_max_product_rel_err?: number
      readonly seesaw_ratio_sqrt_dm21_over_dm32?: number
    }
  }
  readonly geodesic_fn_scan?: {
    readonly cosh_3434?: number
    readonly sinh_sq_3434?: number
    readonly ell_3434?: number
    readonly eps_geo?: number
    readonly eps_cabibbo?: number
    readonly lambda_cabibbo_pdg?: number
    readonly models?: readonly FnModelJson[]
  }
  readonly look_elsewhere_control?: {
    readonly n_trials?: number
    readonly catalog_symmetric?: boolean
    readonly unconstrained_fn_catalog_size?: number
    readonly gj_coupled_catalog_size?: number
    readonly pdg_rms_fn_eps_cabibbo?: number
    readonly null_hits_fn_eps_cabibbo?: number
    readonly p_value_fn_eps_cabibbo?: number
    readonly null_mean_rms_fn_eps_cabibbo?: number
    readonly quantization_analytic_rms_eps_cabibbo?: number
    readonly pdg_rms_fn_lambda_c?: number
    readonly p_value_fn_lambda_c?: number
    readonly pdg_rms_gj_coupled_eps_cabibbo?: number
    readonly null_hits_gj_coupled_eps_cabibbo?: number
    readonly p_value_gj_coupled_eps_cabibbo?: number
    readonly pdg_rms_gj_coupled_lambda_c?: number
    readonly p_value_gj_coupled_lambda_c?: number
    readonly null_hits_joint_gj_koide?: number
    readonly p_value_joint_gj_koide?: number
    readonly aic_bic_comparison?: {
      readonly sm_12_param?: { readonly k?: number; readonly aic?: number; readonly bic?: number }
      readonly fn_geo_3434?: { readonly k?: number; readonly aic?: number; readonly bic?: number }
      readonly fn_1param_eps?: { readonly k?: number; readonly aic?: number; readonly bic?: number }
      readonly gj_coupled_fn_geo_3434?: {
        readonly k?: number
        readonly aic?: number
        readonly bic?: number
      }
    }
  }
  readonly epistemic_verdict?: {
    readonly tier_a_exact?: string
    readonly tier_b_verified?: string
    readonly tier_c_open?: string
    readonly exact_symmetry_relations_removed?: number
    readonly irreducible_tier_c_mass_moduli?: number
    readonly o1_charged_prefactors_nonzero_residual?: number
  }
}

function loadRustReport(): { raw: RustReportJson; path: string; allowSmoke: boolean } {
  const flagIdx = process.argv.indexOf('--rust-json')
  const allowSmoke = process.argv.includes('--allow-smoke')
  const rustJsonPath =
    flagIdx >= 0 && flagIdx + 1 < process.argv.length
      ? process.argv[flagIdx + 1]!
      : DEFAULT_RUST_JSON

  assert(
    existsSync(rustJsonPath),
    `Fail-closed Rust JSON audit: report file missing at ${rustJsonPath}`,
  )
  const raw = JSON.parse(readFileSync(rustJsonPath, 'utf8')) as RustReportJson
  return { raw, path: rustJsonPath, allowSmoke }
}

function runG4(
  raw: RustReportJson,
  geo: { cosh3434: number; sinhSq3434: number; epsCabibbo: number; epsGeo: number },
): void {
  const rge = raw.rge_2loop_sm
  assert(rge !== undefined, 'Missing rge_2loop_sm in Rust JSON')

  const rtErr = rge.roundtrip_max_rel_err ?? 1
  const sdErr = rge.step_doubling_max_rel_err ?? 1
  const a1g = rge.gauge_mgut?.alpha1_inv ?? 0
  const a2g = rge.gauge_mgut?.alpha2_inv ?? 0
  const a3g = rge.gauge_mgut?.alpha3_inv ?? 0

  const mg = rge.masses_mgut_gev
  const mtG = mg?.t ?? 0
  const mbG = mg?.b ?? 0
  const mtauG = mg?.tau ?? 0
  const msG = mg?.s ?? 0
  const mmuG = mg?.mu ?? 0
  const mdG = mg?.d ?? 0
  const meG = mg?.e ?? 0

  // Independent cross-check of Georgi-Jarlskog ratios directly from reported M_GUT masses
  const gj = rge.georgi_jarlskog_gut
  const btCalc = mbG / mtauG
  const smCalc = msG / (mmuG / 3)
  const deCalc = mdG / (3 * meG)
  const detCalc = (mdG * msG * mbG) / (meG * mmuG * mtauG)
  const drCalc = (mdG / msG) / (meG / mmuG)

  const btErr = Math.abs(btCalc - (gj?.mb_over_mtau_at_mgut ?? -1))
  const smErr = Math.abs(smCalc - (gj?.ms_over_mmu_div3_at_mgut ?? -1))
  const deErr = Math.abs(deCalc - (gj?.md_over_3me_at_mgut ?? -1))
  const detErr = Math.abs(detCalc - (gj?.det_down_over_det_lep_at_mgut ?? -1))
  const drErr = Math.abs(drCalc - (gj?.double_ratio_ds_over_emu_at_mgut ?? -1))

  const etaBT = rge.rg_enhancement?.eta_b_over_tau ?? 0
  const etaSM = rge.rg_enhancement?.eta_s_over_mu ?? 0

  // Koide & Type-I seesaw checks
  const koide = rge.koide_charged_leptons
  const qPoleErr = koide?.q_pole_abs_err ?? 1
  const qDrift = koide?.radiative_drift_mz_to_mgut ?? 1
  const qMgutCalc = koideQFromRoots(Math.sqrt(meG), Math.sqrt(mmuG), Math.sqrt(mtauG))
  const qMgutDiff = Math.abs(qMgutCalc - (koide?.q_mgut ?? -1))

  const nu = rge.type1_seesaw_neutrinos
  const ssProdErr = nu?.seesaw_2x2_max_product_rel_err ?? 1
  const mr3 = nu?.mr3_implied_gev ?? 0
  const ssRatio = nu?.seesaw_ratio_sqrt_dm21_over_dm32 ?? 0
  const ssRatioCalc = Math.sqrt(7.41e-5 / 2.437e-3)

  // Geodesic FN scan cross-check
  const scan = raw.geodesic_fn_scan
  assert(scan !== undefined && Array.isArray(scan.models), 'Missing geodesic_fn_scan.models')
  const epsCabDiff = Math.abs((scan.eps_cabibbo ?? 0) - geo.epsCabibbo)
  const epsGeoDiff = Math.abs((scan.eps_geo ?? 0) - geo.epsGeo)

  const mCab = scan.models.find((m) => m.name === 'eps_cabibbo_3434_n0_8')
  const mGjCab = scan.models.find((m) => m.name === 'gj_coupled_eps_cabibbo_3434')
  const mOpt = scan.models.find((m) => m.name === 'eps_opt_1param_n0_8')
  assert(mCab !== undefined && mGjCab !== undefined && mOpt !== undefined, 'Missing required FN models')

  // Independent recomputation of rms_ln_9_charged for eps_cabibbo_3434_n0_8
  const massesArr = [mtG, mg?.c ?? 0, mg?.u ?? 0, mbG, msG, mdG, mtauG, mmuG, meG]
  const chCab = mCab.charges_charged_9 ?? []
  assert(chCab.length === 9, 'charges_charged_9 must have length 9')
  let sseCheck = 0
  for (let i = 0; i < 9; i++) {
    const x = Math.log(massesArr[i]! / mtG)
    const pred = chCab[i]! * Math.log(geo.epsCabibbo)
    sseCheck += (x - pred) * (x - pred)
  }
  const rmsCabCheck = Math.sqrt(sseCheck / 9)
  const rmsCabDiff = Math.abs(rmsCabCheck - (mCab.rms_ln_9_charged ?? -1))

  const ok =
    rtErr < 1e-10 &&
    sdErr < 1e-10 &&
    a1g > 35 &&
    a1g < 40 &&
    a2g > 43 &&
    a2g < 48 &&
    a3g > 43 &&
    a3g < 48 &&
    mtG > 65 &&
    mtG < 85 &&
    etaBT > 2.4 &&
    etaBT < 3.2 &&
    etaSM > 3.5 &&
    etaSM < 5.0 &&
    btErr < 1e-5 &&
    smErr < 1e-5 &&
    deErr < 1e-5 &&
    detErr < 1e-5 &&
    drErr < 1e-4 &&
    (gj?.sm_nonsusy_threshold_note?.length ?? 0) > 20 &&
    qPoleErr < 1e-5 &&
    qDrift < 1e-4 &&
    qMgutDiff < 1e-6 &&
    ssProdErr < 1e-13 &&
    mr3 > 5e13 &&
    mr3 < 5e14 &&
    Math.abs(ssRatio - ssRatioCalc) < 1e-5 &&
    epsCabDiff < 1e-10 &&
    epsGeoDiff < 1e-10 &&
    rmsCabDiff < 1e-5 &&
    (mCab.rms_ln_9_charged ?? 10) < 0.45 &&
    (mCab.prefactors_outside_factor_3 ?? 9) === 0 &&
    (mGjCab.rms_ln_9_charged ?? 10) < 0.45 &&
    (mGjCab.prefactors_outside_factor_3 ?? 9) === 0 &&
    Math.abs((mOpt.eps ?? 0) - geo.epsCabibbo) < 0.01

  recordGate(
    'F9-FL-G4',
    'Tier B',
    '2-loop SM + 3-loop QCD RGE convergence, Georgi-Jarlskog SO(10) ratios, Koide, seesaw & {3,4,3,4} FN scan',
    ok,
    `rtErr=${rtErr.toExponential(2)}, sdErr=${sdErr.toExponential(2)}, m_b/m_tau@GUT=${btCalc.toFixed(3)}, m_s/(m_mu/3)=${smCalc.toFixed(3)}, m_d/(3m_e)=${deCalc.toFixed(3)}, Q_poleErr=${qPoleErr.toExponential(2)}, M_R3=${mr3.toExponential(2)} GeV, rms_cab=${(mCab.rms_ln_9_charged ?? 0).toFixed(4)} (eps_opt=${(mOpt.eps ?? 0).toFixed(3)})`,
  )
}

function runG5(raw: RustReportJson, allowSmoke: boolean): void {
  const mode = raw.mode ?? ''
  const modeOk = allowSmoke ? mode === 'full' || mode === 'smoke' : mode === 'full'
  const minTrials = allowSmoke && mode === 'smoke' ? 2000 : 100_000

  const le = raw.look_elsewhere_control
  assert(le !== undefined, 'Missing look_elsewhere_control in Rust JSON')

  const nTrials = le.n_trials ?? 0
  const catSym = le.catalog_symmetric === true
  const uncCat = le.unconstrained_fn_catalog_size ?? 0
  const gjCat = le.gj_coupled_catalog_size ?? 0
  const pFnCab = le.p_value_fn_eps_cabibbo ?? -1
  const pFnLam = le.p_value_fn_lambda_c ?? -1
  const pGjCab = le.p_value_gj_coupled_eps_cabibbo ?? 1
  const pGjLam = le.p_value_gj_coupled_lambda_c ?? 1
  const pJoint = le.p_value_joint_gj_koide ?? 1
  const qAnalytic = le.quantization_analytic_rms_eps_cabibbo ?? 0
  const nullMeanCab = le.null_mean_rms_fn_eps_cabibbo ?? 0

  const aic = le.aic_bic_comparison
  const smAic = aic?.sm_12_param?.aic ?? 0
  const smBic = aic?.sm_12_param?.bic ?? 0
  const gjAic = aic?.gj_coupled_fn_geo_3434?.aic ?? 1000
  const gjBic = aic?.gj_coupled_fn_geo_3434?.bic ?? 1000

  const ev = raw.epistemic_verdict
  const evOk =
    ev !== undefined &&
    (ev.tier_a_exact?.length ?? 0) > 20 &&
    (ev.tier_b_verified?.length ?? 0) > 20 &&
    (ev.tier_c_open?.length ?? 0) > 20 &&
    ev.exact_symmetry_relations_removed === 4 &&
    ev.irreducible_tier_c_mass_moduli === 8 &&
    ev.o1_charged_prefactors_nonzero_residual === 8

  // Expected exact unfiltered catalog sizes: 45 * 165 * 165 = 1,225,125 and 45 * 165 = 7,425
  const ok =
    modeOk &&
    nTrials >= minTrials &&
    catSym &&
    uncCat === 1_225_125 &&
    gjCat === 7_425 &&
    pFnCab > 0 &&
    pFnCab <= 1 &&
    pFnLam > 0.1 &&
    Math.abs(nullMeanCab - qAnalytic) < 0.08 &&
    pGjCab < 0.01 &&
    pGjLam < 0.01 &&
    pJoint < 0.01 &&
    gjAic < smAic &&
    gjBic < smBic &&
    evOk

  recordGate(
    'F9-FL-G5',
    'Tier B/C',
    'Fail-closed symmetric look-elsewhere control, AIC/BIC comparison & honest epistemic verdict',
    ok,
    `mode=${mode}, trials=${nTrials}, sym=${catSym}, cat=${uncCat}/${gjCat}, p_FN_cab=${pFnCab.toExponential(2)}, p_FN_lam=${pFnLam.toFixed(3)}, p_GJ_cab=${pGjCab.toExponential(2)}, p_joint=${pJoint.toExponential(2)}, BIC(GJ+FN)=${gjBic.toFixed(2)} vs SM=${smBic.toFixed(2)}`,
  )
}

// =================================================================================================
// 5. GATE G6: PARAMETER-ACCOUNTING LEDGER & RUNTIME / RSS BUDGET
// =================================================================================================

function runG6(): void {
  const nFlavorTotal = 19
  const nMasses = 12
  const nCkm = 4
  const nPmnsAngles = 3
  const nCharged = 9
  const nNu = 3
  const rGj = 3
  const rKoide = 1

  const splitOk =
    nFlavorTotal === nMasses + nCkm + nPmnsAngles &&
    nMasses === nCharged + nNu &&
    nCharged - rGj === 6 &&
    nCharged - (rGj + rKoide) === 5 &&
    nMasses - (rGj + rKoide) === 8

  const elapsedMs = performance.now() - START_MS
  const rssMb = process.memoryUsage().rss / (1024 * 1024)
  const ok = splitOk && elapsedMs < 5000 && rssMb < 128

  recordGate(
    'F9-FL-G6',
    'Budget',
    'Parameter-accounting ledger (19 = 12 + 4 + 3; 12 -> 8 Tier C floor) & runtime/RSS budget',
    ok,
    `19=12+4+3, 12=9+3 -> GJ(6) -> GJ+Koide(5 charged / 8 total Tier C floor), elapsed=${elapsedMs.toFixed(1)} ms (< 5000 ms), RSS=${rssMb.toFixed(1)} MB (< 128 MB)`,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

console.log(
  '=== PHASE 9 FRONTIER 5 (F-4): HYPERBOLIC {3,4,3,4} YUKAWA HIERARCHY, GEORGI-JARLSKOG & LOOK-ELSEWHERE ===',
)
const g1 = runG1()
runG2()
runG3()
const loaded = loadRustReport()
runG4(loaded.raw, g1)
runG5(loaded.raw, loaded.allowSmoke)
runG6()

console.log(
  `\nALL ${GATES.length}/${GATES.length} GATES PASSED (Phase 9 F-4 Yukawa Hierarchy, Georgi-Jarlskog & Look-Elsewhere Closure).`,
)

export {}
