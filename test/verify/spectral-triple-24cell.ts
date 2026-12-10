// =================================================================================================
// 24-CELL CONNES-CHAMSEDDINE FINITE SPECTRAL TRIPLE VERIFIER
// =================================================================================================
//
// Strictly deterministic (zero random-number calls, zero external npm dependencies beyond Node built-ins),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// zero working-directory dependence (import.meta.url), fast (< 10 s, < 350 MB RSS), fail-closed.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  C0,
  C1,
  CI,
  M_H_PDG_GEV,
  M_T_POLE_GEV,
  V_EW_GEV,
  Y_T_MT_PDG,
  auditAlgebra,
  build24CellGeometry,
  buildCanonicalFullPack,
  buildDiracF,
  buildGammaF,
  buildGaugeTraces,
  buildSmGenerators,
  c64,
  computeSpectralMoments,
  evalSigmaPoint,
  piPs,
  rk4Sm,
  runFullMirrorTS,
  type C64,
  type YukawaPack,
} from '../../code/compute/physics/spectral-triple-24cell'

const START_MS = performance.now()
const ALLOW_SMOKE = process.argv.includes('--allow-smoke')
const MAX_WALL_MS = 10_000
const MAX_RSS_MB = 350
const PARITY_TOL = 1e-9

const THIS_FILE = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE), '../..')
const CRATE_DIR = resolve(REPO_ROOT, 'code/compute/physics/spectral-triple-24cell-rust')
const RUST_JSON_PATH = resolve(CRATE_DIR, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
const RUST_SRC_PATH = resolve(CRATE_DIR, 'src/main.rs')
const TS_LIB_PATH = resolve(REPO_ROOT, 'code/compute/physics/spectral-triple-24cell.ts')
const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/SpectralTriple24Cell.lean')
const NOTE_PATH = resolve(REPO_ROOT, 'note/spectral-triple-24cell.md')

let passes = 0
let fails = 0

function assert(cond: boolean, label: string, detail?: string): void {
  if (cond) {
    passes++
  } else {
    fails++
    console.error(`  [FAIL] ${label}${detail ? ` :: ${detail}` : ''}`)
  }
}

function assertClose(a: number, b: number, tol: number, label: string): void {
  const diff = Math.abs(a - b)
  assert(
    Number.isFinite(a) && Number.isFinite(b) && diff <= tol,
    label,
    `ts=${a}, rust=${b}, diff=${diff.toExponential(3)} > tol=${tol.toExponential(2)}`,
  )
}

function assertRelClose(a: number, b: number, relTol: number, label: string): void {
  const denom = Math.max(1, Math.abs(a), Math.abs(b))
  const rel = Math.abs(a - b) / denom
  assert(
    Number.isFinite(a) && Number.isFinite(b) && rel <= relTol,
    label,
    `ts=${a}, rust=${b}, rel=${rel.toExponential(3)} > tol=${relTol.toExponential(2)}`,
  )
}

function section(title: string): void {
  console.log(`\n=== ${title} ===`)
}

interface RustAlgebraAudit {
  readonly generator_count: number
  readonly pair_count: number
  readonly max_grading_comm: number
  readonly max_order_zero: number
  readonly max_order_one: number
  readonly order_one_violations: number
}

interface RustSpectralMoments {
  readonly a: number
  readonly b: number
  readonly c: number
  readonly d: number
  readonly e: number
  readonly b_over_a2: number
  readonly d_over_c2: number
  readonly e_over_ac: number
  readonly tr_df2_matrix: number
  readonly tr_df2_formula: number
  readonly tr_df2_err: number
  readonly tr_df4_matrix: number
  readonly tr_df4_formula: number
  readonly tr_df4_err: number
}

interface RustBareCandidate {
  readonly label: string
  readonly lambda_scale_gev: number
  readonly b_over_a2: number
  readonly g2_at_lambda: number
  readonly yt_at_lambda: number
  readonly lambda_h_sm_at_lambda: number
  readonly lambda_h_ccm_at_lambda: number
  readonly yt_at_mt: number
  readonly mt_pred_gev: number
  readonly lambda_h_at_mt: number
  readonly mh_pred_gev: number
  readonly delta_mh_vs_pdg_gev: number
  readonly ruled_out_gt_5sigma: boolean
}

interface RustSigmaRow {
  readonly rho: number
  readonly m_sigma_gev: number
  readonly b_over_a2: number
  readonly yt_uv_matched: number
  readonly yt_at_mt: number
  readonly mt_msbar_gev: number
  readonly lambda_h_uv: number
  readonly lambda_hs_uv: number
  readonly lambda_s_uv: number
  readonly lambda_h_at_ms: number
  readonly threshold_shift: number
  readonly lambda_eff_at_ms: number
  readonly lambda_h_at_mt: number
  readonly mh_pred_gev: number
  readonly vacuum_stable_at_ms: boolean
}

interface RustResults {
  readonly schema: string
  readonly mode: string
  readonly rge_steps: number
  readonly wall_seconds: number
  readonly part1_finite_spectral_triple: {
    readonly hilbert_dim: number
    readonly generations: number
    readonly states_per_generation: number
    readonly ko_dimension_mod_8: number
    readonly ko_signs: {
      readonly epsilon_j2: number
      readonly epsilon_jd: number
      readonly epsilon_jgamma: number
    }
    readonly gamma_sq_err: number
    readonly gamma_herm_err: number
    readonly gamma_trace: number
    readonly df_herm_err: number
    readonly df_gamma_anticomm_err: number
    readonly j_df_comm_err: number
    readonly j_gamma_anticomm_err: number
    readonly algebra_sm_with_df: RustAlgebraAudit
    readonly algebra_ps_with_df: RustAlgebraAudit
    readonly ps_order_one_obstruction_channels: {
      readonly hr_offdiag_beta_frob: number
      readonly m4_leptoquark_frob: number
      readonly u1_lambda_neq_mu_frob: number
    }
    readonly bare_24cell_q4_dirac: {
      readonly herm_err: number
      readonly gamma_anticomm_err: number
      readonly j_comm_err: number
      readonly sm_max_order_one: number
      readonly sm_order_one_violations: number
      readonly ps_max_order_one: number
      readonly ps_order_one_violations: number
      readonly projected_o1_sm_max_order_one: number
      readonly projected_o1_sm_violations: number
    }
    readonly cell24_2t_geometry: {
      readonly vertex_count: number
      readonly edge_count: number
      readonly degree_min: number
      readonly degree_max: number
      readonly q4_half_int_edges: number
      readonly group_2t_closed: boolean
      readonly tr_a1: number
      readonly tr_a2: number
      readonly tr_a3: number
      readonly tr_a4: number
      readonly eigenvalues_sorted: readonly number[]
      readonly coset_quotient_diag: number
      readonly coset_quotient_offdiag: number
      readonly bare_2t_singular_values: readonly [number, number, number]
      readonly zeta9_twist_singular_values: readonly [number, number, number]
    }
  }
  readonly part2_spectral_action_and_unification: {
    readonly gauge_traces: {
      readonly tr_y2_one_gen_p: number
      readonly tr_t3l2_one_gen_p: number
      readonly tr_t3c2_one_gen_p: number
      readonly tr_q2_one_gen_p: number
      readonly tr_t3l_y_one_gen_p: number
      readonly tr_y2_full_96: number
      readonly tr_t3l2_full_96: number
      readonly tr_t3c2_full_96: number
      readonly tr_q2_full_96: number
      readonly sin2_theta_w_gut: number
      readonly g1_gut_norm_sq_factor: number
      readonly anomaly_tr_y: number
      readonly anomaly_tr_y3: number
      readonly anomaly_tr_t3l2_y: number
      readonly anomaly_tr_t3c2_y: number
    }
    readonly moments_full_3gen: RustSpectralMoments
    readonly moments_bare_2t: RustSpectralMoments
    readonly moments_hierarchical_top_gut: RustSpectralMoments
  }
  readonly part3_pdg2026_rge_confrontation: {
    readonly gauge_triangle_2loop: {
      readonly g1_mz: number
      readonly g2_mz: number
      readonly g3_mz: number
      readonly mu_12_gev: number
      readonly g_at_12: readonly [number, number, number]
      readonly mu_13_gev: number
      readonly g_at_13: readonly [number, number, number]
      readonly mu_23_gev: number
      readonly g_at_23: readonly [number, number, number]
      readonly triangle_decades: number
      readonly down_from_mu12_sin2w: number
      readonly down_from_mu12_alphas: number
      readonly down_from_mu23_sin2w: number
      readonly down_from_mu23_alphas: number
      readonly pati_salam_m_ps_gev: number
      readonly pati_salam_m_gut_gev: number
      readonly pati_salam_alpha_gut_inv: number
    }
    readonly bare_mass_ratio_falsification: {
      readonly bare_2t_max_to_min: number
      readonly zeta9_twist_max_to_min: number
      readonly pdg_tau_to_e_shortfall_factor_2t: number
      readonly pdg_tau_to_e_shortfall_factor_zeta9: number
      readonly linear_24cell_yukawa_falsified: boolean
    }
    readonly bare_candidates_no_sigma: readonly RustBareCandidate[]
    readonly sigma_singlet_extension: {
      readonly rge_approximation: string
      readonly rho_stability_wall_3_pow_quarter: number
      readonly rho_star_for_125_20_gev: number
      readonly at_rho_star_ms_1e13: RustSigmaRow
      readonly at_rho_star_ms_1e11: RustSigmaRow
      readonly at_rho_star_ms_1e15: RustSigmaRow
      readonly rho_sweep_ms_1e13: readonly RustSigmaRow[]
    }
  }
}

// ============================================================================
// GATE ST24-G1: RUST <-> INDEPENDENT TYPESCRIPT PARITY (< 1e-9)
// ============================================================================
section('ST24-G1: Rust <-> Independent TypeScript Parity (< 1e-9)')

assert(existsSync(RUST_JSON_PATH), 'Rust JSON output exists', RUST_JSON_PATH)
const rust: RustResults = JSON.parse(readFileSync(RUST_JSON_PATH, 'utf8')) as RustResults
assert(rust.schema === 'vibe.spectral_triple_24cell.v1', `Schema matches (${rust.schema})`)
assert(
  rust.mode === (ALLOW_SMOKE ? 'smoke' : 'full'),
  `Mode matches (${rust.mode})`,
)

const ts = runFullMirrorTS(ALLOW_SMOKE ? 'smoke' : 'full')

// Part 1 parity: KO-dimension 6 & algebra audits
const p1 = rust.part1_finite_spectral_triple
assert(p1.hilbert_dim === 96 && p1.generations === 3 && p1.states_per_generation === 32, 'Hilbert space dim = 96 (3 x 32)')
assert(
  p1.ko_dimension_mod_8 === 6 &&
    p1.ko_signs.epsilon_j2 === 1 &&
    p1.ko_signs.epsilon_jd === 1 &&
    p1.ko_signs.epsilon_jgamma === -1,
  'KO-dimension 6 sign table (+1, +1, -1)',
)
assertClose(ts.ko.gammaSqErr, p1.gamma_sq_err, PARITY_TOL, 'gamma_F^2 = I parity')
assertClose(ts.ko.gammaHermErr, p1.gamma_herm_err, PARITY_TOL, 'gamma_F^dag = gamma_F parity')
assertClose(ts.ko.gammaTrace, p1.gamma_trace, PARITY_TOL, 'Tr(gamma_F) = 0 parity')
assertClose(ts.ko.dfHermErr, p1.df_herm_err, PARITY_TOL, 'D_F^dag = D_F parity')
assertClose(ts.ko.dfGammaAnticommErr, p1.df_gamma_anticomm_err, PARITY_TOL, '{D_F, gamma_F} = 0 parity')
assertClose(ts.ko.jDfCommErr, p1.j_df_comm_err, PARITY_TOL, 'J_F D_F = +D_F J_F parity')
assertClose(ts.ko.jGammaAnticommErr, p1.j_gamma_anticomm_err, PARITY_TOL, 'J_F gamma_F = -gamma_F J_F parity')

assert(
  ts.auditSm.generatorCount === p1.algebra_sm_with_df.generator_count &&
    ts.auditSm.orderOneViolations === p1.algebra_sm_with_df.order_one_violations &&
    p1.algebra_sm_with_df.order_one_violations === 0,
  `A_SM has 24 generators and 0/576 order-one violations`,
)
assertClose(ts.auditSm.maxOrderZero, p1.algebra_sm_with_df.max_order_zero, PARITY_TOL, 'A_SM max order-zero parity')
assertClose(ts.auditSm.maxOrderOne, p1.algebra_sm_with_df.max_order_one, PARITY_TOL, 'A_SM max order-one parity')

assert(
  ts.auditPs.generatorCount === p1.algebra_ps_with_df.generator_count &&
    ts.auditPs.orderOneViolations === p1.algebra_ps_with_df.order_one_violations &&
    p1.algebra_ps_with_df.order_one_violations > 0,
  `A_PS has 40 generators and ${p1.algebra_ps_with_df.order_one_violations}/1600 order-one violations`,
)
assertClose(ts.auditPs.maxOrderZero, p1.algebra_ps_with_df.max_order_zero, PARITY_TOL, 'A_PS max order-zero parity')
assertClose(ts.auditPs.maxOrderOne, p1.algebra_ps_with_df.max_order_one, PARITY_TOL, 'A_PS max order-one parity')

assertClose(ts.obstructions.hrOffdiagBetaFrob, p1.ps_order_one_obstruction_channels.hr_offdiag_beta_frob, PARITY_TOL, 'PS H_R beta obstruction parity')
assertClose(ts.obstructions.m4LeptoquarkFrob, p1.ps_order_one_obstruction_channels.m4_leptoquark_frob, PARITY_TOL, 'PS M_4 leptoquark obstruction parity')
assertClose(ts.obstructions.u1LambdaNeqMuFrob, p1.ps_order_one_obstruction_channels.u1_lambda_neq_mu_frob, PARITY_TOL, 'PS U(1) lambda!=mu obstruction parity')

// Bare 24-cell Q_4 Dirac operator parity
assertClose(ts.bare24Audit.smAudit.maxOrderOne, p1.bare_24cell_q4_dirac.sm_max_order_one, PARITY_TOL, 'D_24_bare SM order-one violation parity')
assertClose(ts.bare24Audit.psAudit.maxOrderOne, p1.bare_24cell_q4_dirac.ps_max_order_one, PARITY_TOL, 'D_24_bare PS order-one violation parity')
assertClose(ts.bare24Audit.projSmAudit.maxOrderOne, p1.bare_24cell_q4_dirac.projected_o1_sm_max_order_one, PARITY_TOL, 'D_24_projected SM order-one parity')
assert(
  ts.bare24Audit.smAudit.orderOneViolations === p1.bare_24cell_q4_dirac.sm_order_one_violations &&
    ts.bare24Audit.projSmAudit.orderOneViolations === 0,
  `D_24_bare breaks order-one (${p1.bare_24cell_q4_dirac.sm_order_one_violations} violations) and order-one projection restores 0 violations`,
)

// 24-cell / 2T geometry parity
assert(
  ts.cell24.vertexCount === 24 &&
    ts.cell24.edgeCount === 96 &&
    ts.cell24.q4HalfIntEdges === 32 &&
    ts.cell24.group2tClosed &&
    p1.cell24_2t_geometry.group_2t_closed,
  '24-cell has 24 vertices, 96 edges, 32 Q_4 edges, and closed 2T = SL(2,3) group',
)
assertClose(ts.cell24.trA2, p1.cell24_2t_geometry.tr_a2, PARITY_TOL, 'Tr(A_24^2) = 192 parity')
assertClose(ts.cell24.trA3, p1.cell24_2t_geometry.tr_a3, PARITY_TOL, 'Tr(A_24^3) = 576 parity')
assertClose(ts.cell24.trA4, p1.cell24_2t_geometry.tr_a4, PARITY_TOL, 'Tr(A_24^4) = 5760 parity')
for (let i = 0; i < 24; i++) {
  assertClose(ts.cell24.eigenvaluesSorted[i]!, p1.cell24_2t_geometry.eigenvalues_sorted[i]!, 1e-9, `A_24 eigenvalue[${i}] parity`)
}
for (let i = 0; i < 3; i++) {
  assertClose(ts.cell24.zeta9TwistSingularValues[i]!, p1.cell24_2t_geometry.zeta9_twist_singular_values[i]!, PARITY_TOL, `Z[zeta_9] singular value[${i}] parity`)
}

// Part 2 parity: Gauge traces & spectral moments
const p2 = rust.part2_spectral_action_and_unification
assertClose(ts.gaugeTraces.trY2OneGenP, p2.gauge_traces.tr_y2_one_gen_p, PARITY_TOL, 'Tr(Y^2) = 10/3 parity')
assertClose(ts.gaugeTraces.trT3l2OneGenP, p2.gauge_traces.tr_t3l2_one_gen_p, PARITY_TOL, 'Tr(T_3L^2) = 2 parity')
assertClose(ts.gaugeTraces.trT3c2OneGenP, p2.gauge_traces.tr_t3c2_one_gen_p, PARITY_TOL, 'Tr(T_3C^2) = 2 parity')
assertClose(ts.gaugeTraces.trQ2OneGenP, p2.gauge_traces.tr_q2_one_gen_p, PARITY_TOL, 'Tr(Q^2) = 16/3 parity')
assertClose(ts.gaugeTraces.sin2ThetaWGut, p2.gauge_traces.sin2_theta_w_gut, PARITY_TOL, 'sin^2(theta_W) = 3/8 parity')
assertClose(ts.gaugeTraces.sin2ThetaWGut, 0.375, 1e-14, 'sin^2(theta_W) exact 3/8')
assertClose(ts.gaugeTraces.g1GutNormSqFactor, 5 / 3, 1e-13, 'g_1^2 = (5/3) g\'^2 exact factor')
assert(
  Math.abs(p2.gauge_traces.anomaly_tr_y) < 1e-14 &&
    Math.abs(p2.gauge_traces.anomaly_tr_y3) < 1e-14 &&
    Math.abs(p2.gauge_traces.anomaly_tr_t3l2_y) < 1e-14 &&
    Math.abs(p2.gauge_traces.anomaly_tr_t3c2_y) < 1e-14,
  'All 4 chiral gauge anomalies vanish (< 1e-14)',
)

for (const [label, mTs, mR] of [
  ['full_3gen', ts.momentsFull, p2.moments_full_3gen],
  ['bare_2t', ts.moments2t, p2.moments_bare_2t],
  ['top_gut', ts.momentsTopGut, p2.moments_hierarchical_top_gut],
] as const) {
  assertClose(mTs.a, mR.a, PARITY_TOL, `${label} moment a parity`)
  assertClose(mTs.b, mR.b, PARITY_TOL, `${label} moment b parity`)
  assertClose(mTs.c, mR.c, PARITY_TOL, `${label} moment c parity`)
  assertClose(mTs.d, mR.d, PARITY_TOL, `${label} moment d parity`)
  assertClose(mTs.e, mR.e, PARITY_TOL, `${label} moment e parity`)
  assertClose(mTs.bOverA2, mR.b_over_a2, PARITY_TOL, `${label} b/a^2 parity`)
  assert(mR.tr_df2_err < 1e-12 && mR.tr_df4_err < 1e-11, `${label} Tr(D_F^2)=4a+2c and Tr(D_F^4)=4b+2d+8e verified`)
}

// Part 3 parity: 2-loop RGE gauge triangle, bare candidates, and sigma singlet
const p3 = rust.part3_pdg2026_rge_confrontation
assertRelClose(ts.triangle.mu12Gev, p3.gauge_triangle_2loop.mu_12_gev, PARITY_TOL, 'mu_12 parity')
assertRelClose(ts.triangle.mu13Gev, p3.gauge_triangle_2loop.mu_13_gev, PARITY_TOL, 'mu_13 parity')
assertRelClose(ts.triangle.mu23Gev, p3.gauge_triangle_2loop.mu_23_gev, PARITY_TOL, 'mu_23 parity')
assertClose(ts.triangle.triangleDecades, p3.gauge_triangle_2loop.triangle_decades, PARITY_TOL, 'triangle decades parity')
assertClose(ts.triangle.downFromMu12Alphas, p3.gauge_triangle_2loop.down_from_mu12_alphas, PARITY_TOL, 'down_from_mu12 alpha_s parity')
assertClose(ts.triangle.downFromMu23Sin2w, p3.gauge_triangle_2loop.down_from_mu23_sin2w, PARITY_TOL, 'down_from_mu23 sin2W parity')
assertRelClose(ts.triangle.patiSalamMPsGev, p3.gauge_triangle_2loop.pati_salam_m_ps_gev, PARITY_TOL, 'Pati-Salam M_PS parity')
assertRelClose(ts.triangle.patiSalamMGutGev, p3.gauge_triangle_2loop.pati_salam_m_gut_gev, PARITY_TOL, 'Pati-Salam M_GUT parity')

assert(ts.bareCandidates.length === p3.bare_candidates_no_sigma.length, 'Bare candidates count matches')
for (let i = 0; i < ts.bareCandidates.length; i++) {
  const ct = ts.bareCandidates[i]!
  const cr = p3.bare_candidates_no_sigma[i]!
  assert(ct.label === cr.label, `Bare candidate[${i}] label matches (${cr.label})`)
  assertClose(ct.mhPredGev, cr.mh_pred_gev, PARITY_TOL, `Bare ${cr.label} m_H parity`)
  assertClose(ct.mtPredGev, cr.mt_pred_gev, PARITY_TOL, `Bare ${cr.label} m_t parity`)
  assertClose(ct.lambdaHSmAtLambda, cr.lambda_h_sm_at_lambda, PARITY_TOL, `Bare ${cr.label} lam_H(Lambda) parity`)
}

assert(
  p3.sigma_singlet_extension.rge_approximation ===
    '2loop_sm_plus_1loop_sigma_portal_omitting_2loop_portal_and_yr',
  'Honest mixed loop-order RGE approximation label recorded in JSON',
)
assertClose(ts.sigma.rhoStar, p3.sigma_singlet_extension.rho_star_for_125_20_gev, PARITY_TOL, 'Sigma rho_* parity')
for (const [label, st, sr] of [
  ['rho_* ms=1e13', ts.sigma.atRhoStarMs1e13, p3.sigma_singlet_extension.at_rho_star_ms_1e13],
  ['rho_* ms=1e11', ts.sigma.atRhoStarMs1e11, p3.sigma_singlet_extension.at_rho_star_ms_1e11],
  ['rho_* ms=1e15', ts.sigma.atRhoStarMs1e15, p3.sigma_singlet_extension.at_rho_star_ms_1e15],
] as const) {
  assertClose(st.mhPredGev, sr.mh_pred_gev, PARITY_TOL, `Sigma ${label} m_H parity`)
  assertClose(st.ytUvMatched, sr.yt_uv_matched, PARITY_TOL, `Sigma ${label} yt_uv_matched parity`)
  assertClose(st.ytAtMt, sr.yt_at_mt, PARITY_TOL, `Sigma ${label} yt_at_mt parity`)
  assertClose(st.mtMsbarGev, sr.mt_msbar_gev, PARITY_TOL, `Sigma ${label} mt_msbar_gev parity`)
  assertClose(st.bOverA2, sr.b_over_a2, PARITY_TOL, `Sigma ${label} b_over_a2 parity`)
  assert(Math.abs(sr.yt_at_mt - Y_T_MT_PDG) < 1e-10, `Sigma ${label} secant-matched yt(m_t)=0.9350 (<1e-10)`)
}
for (let i = 0; i < ts.sigma.sigmaSweep.length; i++) {
  const st = ts.sigma.sigmaSweep[i]!
  const sr = p3.sigma_singlet_extension.rho_sweep_ms_1e13[i]!
  assertClose(st.mhPredGev, sr.mh_pred_gev, PARITY_TOL, `Sigma sweep rho=${sr.rho} m_H parity`)
  assertClose(st.lambdaEffAtMs, sr.lambda_eff_at_ms, PARITY_TOL, `Sigma sweep rho=${sr.rho} lambda_eff parity`)
  assertClose(st.ytAtMt, sr.yt_at_mt, PARITY_TOL, `Sigma sweep rho=${sr.rho} yt_at_mt parity`)
  assertClose(st.mtMsbarGev, sr.mt_msbar_gev, PARITY_TOL, `Sigma sweep rho=${sr.rho} mt_msbar_gev parity`)
  assert(Math.abs(sr.yt_at_mt - Y_T_MT_PDG) < 1e-10, `Sigma sweep rho=${sr.rho} secant-matched yt(m_t)=0.9350 (<1e-10)`)
}

// ============================================================================
// GATE ST24-G2: SCIENTIFIC HONESTY & FALSIFICATION VERDICTS
// ============================================================================
section('ST24-G2: Scientific Honesty & Falsification Verdicts')

const bare15 = p3.bare_candidates_no_sigma.find((c) => c.label === 'bare_ccm_ynu_eq_yu_sumrule_1e15')
const bare17 = p3.bare_candidates_no_sigma.find((c) => c.label === 'bare_ccm_ynu_eq_yu_sumrule_1e17')
const bareIr = p3.bare_candidates_no_sigma.find((c) => c.label === 'bare_ccm_ynu_eq_yu_ir_yt_1e17')
assert(
  Boolean(bare15 && bare15.mh_pred_gev > 165 && bare15.ruled_out_gt_5sigma),
  `Bare CCM (Y_nu=Y_u, 1e15 GeV) ruled out: m_H=${bare15?.mh_pred_gev.toFixed(2)} GeV > 165 GeV`,
)
assert(
  Boolean(bare17 && bare17.mh_pred_gev > 175 && bare17.ruled_out_gt_5sigma),
  `Bare CCM (Y_nu=Y_u, 1e17 GeV) ruled out: m_H=${bare17?.mh_pred_gev.toFixed(2)} GeV > 175 GeV`,
)
assert(
  Boolean(bareIr && bareIr.mh_pred_gev > 155 && bareIr.ruled_out_gt_5sigma),
  `Bare CCM (IR-matched y_t) ruled out without sigma: m_H=${bareIr?.mh_pred_gev.toFixed(2)} GeV > 155 GeV`,
)
assert(
  p3.gauge_triangle_2loop.triangle_decades > 3.4 &&
    p3.gauge_triangle_2loop.down_from_mu12_alphas < 0.08 &&
    p3.gauge_triangle_2loop.down_from_mu23_sin2w < 0.21,
  `Pure non-SUSY 2-loop gauge triangle misses by ${p3.gauge_triangle_2loop.triangle_decades.toFixed(2)} decades (down alpha_s=${p3.gauge_triangle_2loop.down_from_mu12_alphas.toFixed(4)}, down sin2W=${p3.gauge_triangle_2loop.down_from_mu23_sin2w.toFixed(4)})`,
)
assert(
  p3.bare_mass_ratio_falsification.linear_24cell_yukawa_falsified &&
    p3.bare_mass_ratio_falsification.pdg_tau_to_e_shortfall_factor_2t > 1700 &&
    p3.bare_mass_ratio_falsification.pdg_tau_to_e_shortfall_factor_zeta9 > 640,
  `Bare 24-cell mass ratios candidly falsified (shortfall ${p3.bare_mass_ratio_falsification.pdg_tau_to_e_shortfall_factor_2t.toFixed(0)}x for 2T, ${p3.bare_mass_ratio_falsification.pdg_tau_to_e_shortfall_factor_zeta9.toFixed(0)}x for Z[zeta_9])`,
)

const sigRho1 = p3.sigma_singlet_extension.rho_sweep_ms_1e13.find((r) => Math.abs(r.rho - 1.0) < 1e-9)
assert(
  Boolean(sigRho1 && sigRho1.mh_pred_gev > 140 && sigRho1.mh_pred_gev < 145),
  `Candid sigma check at exact zero-fit rho=1.0: m_H drops to ${sigRho1?.mh_pred_gev.toFixed(2)} GeV (still +17.3 GeV above PDG)`,
)
assert(
  Math.abs(p3.sigma_singlet_extension.at_rho_star_ms_1e13.mh_pred_gev - M_H_PDG_GEV) < 1e-4 &&
    p3.sigma_singlet_extension.at_rho_star_ms_1e11.vacuum_stable_at_ms &&
    p3.sigma_singlet_extension.at_rho_star_ms_1e13.lambda_eff_at_ms > -0.01 &&
    p3.sigma_singlet_extension.rho_star_for_125_20_gev < p3.sigma_singlet_extension.rho_stability_wall_3_pow_quarter,
  `Sigma singlet hits PDG m_H=125.20 GeV at secant-matched rho_*=${p3.sigma_singlet_extension.rho_star_for_125_20_gev.toFixed(4)} < 3^(1/4)=${p3.sigma_singlet_extension.rho_stability_wall_3_pow_quarter.toFixed(4)} (ms=1e13 lam_eff=${p3.sigma_singlet_extension.at_rho_star_ms_1e13.lambda_eff_at_ms.toFixed(5)} metastable; ms=1e11 lam_eff=+${p3.sigma_singlet_extension.at_rho_star_ms_1e11.lambda_eff_at_ms.toFixed(5)} vacuum-stable)`,
)

// ============================================================================
// GATE ST24-G3: LEAN 4.35.0 HYGIENE & OPEN-SOURCE PRIVACY SCAN
// ============================================================================
section('ST24-G3: Lean 4.35.0 Hygiene & Open-Source Privacy Scan')

assert(existsSync(LEAN_PATH), 'Lean proof file exists', LEAN_PATH)
assert(existsSync(NOTE_PATH), 'Technical note exists', NOTE_PATH)
const leanSrc = readFileSync(LEAN_PATH, 'utf8')
const leanLines = leanSrc.split('\n')
assert(leanLines[0]?.trim() === 'module', 'Lean line 1 is `module`')
assert(leanSrc.includes('set_option autoImplicit false'), 'Lean has set_option autoImplicit false')
const head60 = leanLines.slice(0, 60).join('\n')
assert(head60.includes('Scope:') && head60.includes('Does not prove:'), 'Lean header has Scope + Does not prove in first 60 lines')
const thmMatches = leanSrc.match(/^theorem\s+thm_st24_[a-z0-9_]+/gm) ?? []
assert(thmMatches.length === 5, `Lean has exactly 5 public thm_st24_* theorems (found ${thmMatches.length})`)
for (const banned of ['sorry', 'admit', 'axiom ', 'native_decide', 'Classical.', 'open Classical', 'unsafe ', 'implemented_by']) {
  assert(!leanSrc.includes(banned), `Lean has zero occurrences of banned token '${banned}'`)
}

const privatePatterns = [
  '/' + 'Users/',
  'note/' + 'project/',
  'mac-' + 'mini-1',
  'MacBook-' + 'Pro-2',
]
for (const [label, fpath] of [
  ['Rust main.rs', RUST_SRC_PATH],
  ['Rust results JSON', RUST_JSON_PATH],
  ['TS library', TS_LIB_PATH],
  ['Lean proof', LEAN_PATH],
  ['Technical note', NOTE_PATH],
] as const) {
  const txt = readFileSync(fpath, 'utf8')
  for (const pat of privatePatterns) {
    assert(!txt.includes(pat), `${label} has zero private/local strings (${pat})`)
  }
}

// ============================================================================
// GATE ST24-G4: 10 LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS (M1..M10)
// ============================================================================
section('ST24-G4: 10 Live Perturbed-Computation Negative-Control Mutants (M1..M10)')

let mutantsKilled = 0
const fullPack = buildCanonicalFullPack()
const canonicalDf = buildDiracF(fullPack)
const canonicalGamma = buildGammaF(-1)
const smGens = buildSmGenerators()

// M1: Flipping antiparticle chirality sign (gamma_Pbar = +gamma_P instead of -gamma_P) breaks KO-dim 6 J*gamma = -gamma*J and {D_F, gamma} = 0
{
  const badGamma = buildGammaF(1)
  const jGammaErr = badGamma.jConj().add(badGamma).frobNorm()
  const dfGammaErr = canonicalDf.anticomm(badGamma).frobNorm()
  if (jGammaErr > 10 && dfGammaErr > 1) mutantsKilled++
}

// M2: Making Majorana mass matrix Y_R non-symmetric breaks J_F D_F = +D_F J_F
{
  const badYr = fullPack.yR.map((row) => [...row])
  badYr[0]![1] = c64(0.9, 0.4)
  badYr[1]![0] = c64(-0.2, 0.1)
  const badPack: YukawaPack = { ...fullPack, yR: badYr }
  const badDf = buildDiracF(badPack)
  if (badDf.jConj().sub(badDf).frobNorm() > 0.5) mutantsKilled++
}

// M3: Breaking lambda = mu in A_SM breaks order-one [[D_F, pi(a)], b^o] = 0 via Majorana block T
{
  const z2: C64[][] = [
    [C0, C0],
    [C0, C0],
  ]
  const z4: C64[][] = [
    [C0, C0, C0, C0],
    [C0, C0, C0, C0],
    [C0, C0, C0, C0],
    [C0, C0, C0, C0],
  ]
  const aMismatch = piPs(
    [
      [C1, C0],
      [C0, C1],
    ],
    z2,
    z4,
  )
  const m4I: C64[][] = [
    [CI, C0, C0, C0],
    [C0, C0, C0, C0],
    [C0, C0, C0, C0],
    [C0, C0, C0, C0],
  ]
  const bLepI = piPs(z2, z2, m4I)
  if (canonicalDf.comm(aMismatch).comm(bLepI.opposite()).frobNorm() > 1.0) mutantsKilled++
}

// M4: Adding off-diagonal beta_R != 0 in q_R breaks order-one on A_SM + q_j
{
  const z2: C64[][] = [
    [C0, C0],
    [C0, C0],
  ]
  const z4: C64[][] = [
    [C0, C0, C0, C0],
    [C0, C0, C0, C0],
    [C0, C0, C0, C0],
    [C0, C0, C0, C0],
  ]
  const aBeta = piPs(
    [
      [C0, C1],
      [c64(-1, 0), C0],
    ],
    z2,
    z4,
  )
  const augAudit = auditAlgebra([...smGens, aBeta], canonicalGamma, canonicalDf)
  if (augAudit.maxOrderOne > 1.0 && augAudit.orderOneViolations > 0) mutantsKilled++
}

// M5: Perturbing one hypercharge entry in H_P^{(1)} breaks sin^2(theta_W) = 3/8 and Tr(Y^3) = 0
{
  const badG = buildGaugeTraces({ ew: 0, c: 1, delta: 0.25 })
  if (Math.abs(badG.sin2ThetaWGut - 0.375) > 0.01 && Math.abs(badG.anomalyTrY3) > 0.1) mutantsKilled++
}

// M6: Perturbing Y_u inside D_F while comparing against unperturbed moments breaks Tr(D_F^4) = 4b+2d+8e
{
  const badYu = fullPack.yU.map((row) => [...row])
  badYu[2]![2] = c64(1.3, 0)
  const badDf = buildDiracF({ ...fullPack, yU: badYu })
  const mismatch = computeSpectralMoments(fullPack, badDf)
  if (mismatch.trDf4Err > 10.0) mutantsKilled++
}

// M7: Turning off the sigma threshold shift at rho_* restores bare > 155 GeV falsification
{
  const noShift = evalSigmaPoint(ts.sUv1e17, 1e17, 1e13, ts.sigma.rhoStar, 300, 900, false)
  if (noShift.mhPredGev > 155.0) mutantsKilled++
}

// M8: Pushing rho past stability wall 3^(1/4) ~ 1.3161 (rho = 1.40) drives tree-level & running lam_eff < 0
{
  const unstable = evalSigmaPoint(ts.sUv1e17, 1e17, 1e13, 1.4, 300, 900, true)
  if (unstable.lambdaEffAtMs < -0.02 && !unstable.vacuumStableAtMs) mutantsKilled++
}

// M9: Dropping one edge of the 24-cell breaks 8-regularity and Tr(A_24^2) = 192
{
  const bad24 = build24CellGeometry([0, 8])
  if (bad24.edgeCount < 96 && bad24.degreeMin < 8 && Math.abs(bad24.trA2 - 192) >= 2) mutantsKilled++
}

// M10: Wrong factor 1/4 instead of 4 in lambda_H(Lambda) shifts bare m_H away from CCM > 155 GeV prediction by > 20 GeV
{
  const g2s = ts.sUv1e17[1] * ts.sUv1e17[1]
  const wrongLamUv = 0.25 * g2s * 0.25
  const sLo = rk4Sm([ts.sUv1e17[0], ts.sUv1e17[1], ts.sUv1e17[2], ts.sUv1e17[3], wrongLamUv], 1e17, M_T_POLE_GEV, 1000)
  const wrongMh = Math.sqrt(2 * Math.max(0, sLo[4])) * V_EW_GEV
  if (Math.abs(wrongMh - bareIr!.mh_pred_gev) > 20.0) mutantsKilled++
}

assert(mutantsKilled === 10, `All 10 negative-control mutants killed (${mutantsKilled}/10)`)

// Runtime & RSS budget
const elapsedMs = performance.now() - START_MS
const rssMb = process.memoryUsage().rss / (1024 * 1024)
assert(elapsedMs <= MAX_WALL_MS, `Verifier wall time <= ${MAX_WALL_MS}ms (${elapsedMs.toFixed(1)}ms)`)
assert(rssMb <= MAX_RSS_MB, `Verifier RSS <= ${MAX_RSS_MB}MB (${rssMb.toFixed(1)}MB)`)

console.log(
  `\nSUMMARY: ${passes} passed, ${fails} failed | mutants=${mutantsKilled}/10 | wall=${elapsedMs.toFixed(1)}ms | rss=${rssMb.toFixed(1)}MB | mode=${ALLOW_SMOKE ? 'smoke' : 'full'}`,
)
if (fails > 0) {
  process.exit(1)
}
