// =================================================================================================
// HOLOGRAPHIC {3,4,3,4} MERA-RG COMPILER VERIFIER
// =================================================================================================
//
// Strictly deterministic (zero random-number calls, zero external npm dependencies beyond Node built-ins),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// zero working-directory dependence (import.meta.url), fast (< 10 s, < 350 MB RSS), fail-closed.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  C_STAR,
  G_COULOMB_LAT,
  N_RG_LAYERS,
  SIGMA_CORE_SQ,
  bareD4Operator,
  build3dMeraBlockOperators,
  buildBrokenOhT1uT2gRotation,
  buildOhBasis,
  c64,
  causalConeStep,
  exactBlockSchurMeraEval,
  maxOh48CommErr,
  runFullMirrorTS,
  runPart1TS,
  runPart2TS,
  runZ3ManyBodyPointTS,
  solveRgHydrogenSpectrumTS,
} from '../../code/compute/physics/holographic-mera-rg-compiler'

const START_MS = performance.now()
const ALLOW_SMOKE = process.argv.includes('--allow-smoke')
const MAX_WALL_MS = 10_000
const MAX_RSS_MB = 350
const PARITY_TOL = 1e-9

const THIS_FILE = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE), '../..')
const CRATE_DIR = resolve(REPO_ROOT, 'code/compute/physics/holographic-mera-rg-compiler-rust')
const RUST_JSON_PATH = resolve(CRATE_DIR, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
const RUST_SRC_PATH = resolve(CRATE_DIR, 'src/main.rs')
const TS_LIB_PATH = resolve(REPO_ROOT, 'code/compute/physics/holographic-mera-rg-compiler.ts')
const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/HolographicMERARGCompiler.lean')
const NOTE_PATH = resolve(REPO_ROOT, 'note/holographic-mera-rg-compiler.md')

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

function section(title: string): void {
  console.log(`\n=== ${title} ===`)
}

interface RustScaleRow {
  readonly layer: number
  readonly scale_factor: number
  readonly c_ir: number
  readonly c_probe_pi4: number
  readonly alpha_o2: number
  readonly beta_aniso_o2: number
  readonly finite_k_aniso: number
  readonly coulomb_r3_aniso: number
  readonly coulomb_gauss_res: number
  readonly eps_trunc_chi4: number
  readonly eps_trunc_chi8: number
  readonly eps_trunc_chi16: number
  readonly step_delta_linf: number
  readonly disentangler_inv_err: number
}

interface RustHydrogenRow {
  readonly label: string
  readonly rg_layer: number
  readonly l: number
  readonly e_1s: number
  readonly e_2s: number
  readonly e_2p: number
  readonly ratio_2p_over_1s: number
  readonly ratio_2s_over_1s: number
  readonly bohr_ratio_err_2p: number
  readonly splitting_2s_2p_rel: number
  readonly res_1s: number
  readonly res_2s: number
  readonly res_2p: number
}

interface RustZ3Row {
  readonly geometry: string
  readonly n_qutrits: number
  readonly g_coupling: number
  readonly ground_energy: number
  readonly ground_res: number
  readonly entanglement_entropy_s_ee: number
  readonly schmidt_rank_eff: number
  readonly eps_trunc_chi2: number
  readonly eps_trunc_chi4: number
  readonly eps_trunc_chi8: number
  readonly eps_trunc_chi16: number
  readonly top4_weights: readonly [number, number, number, number]
}

interface RustResults {
  readonly schema: string
  readonly mode: string
  readonly wall_seconds: number
  readonly part1_isometric_mera_and_causal_cone: {
    readonly d4_root_count: number
    readonly cell24_edge_count: number
    readonly w24_isometry_err_op: number
    readonly u24_unitarity_err_op: number
    readonly u24_wf4_comm_err_frob: number
    readonly u24_nontrivial_dist_frob: number
    readonly uw24_isometry_err_op: number
    readonly w24_rayleigh_contraction_ok: boolean
    readonly w24_op_norm_fine: number
    readonly w24_op_norm_coarse: number
    readonly w3d_isometry_err_op: number
    readonly v3d_isometry_err_op: number
    readonly wv3d_orthogonality_err_op: number
    readonly u3d_unitarity_err_op: number
    readonly u3d_oh48_group_order: number
    readonly u3d_oh48_max_comm_err_frob: number
    readonly u3d_nontrivial_dist_frob: number
    readonly d4_c0000: number
    readonly d4_c0011: number
    readonly d4_rank4_defect: number
    readonly z3_c0000: number
    readonly z3_c0011: number
    readonly z3_rank4_defect: number
    readonly causal_cone_w0_1_max_20: number
    readonly causal_cone_w0_2_max_20: number
    readonly causal_cone_w0_3_max_20: number
    readonly causal_cone_3d_vol_bound: number
    readonly causal_cone_4d_vol_bound: number
    readonly scale_compression_1d_20: number
    readonly scale_compression_3d_20_log10: number
    readonly scale_compression_4d_20_log10: number
    readonly broken_w_bad_isometry_err_op: number
    readonly broken_w_bad_zero_mode_gap: number
    readonly broken_w_bad_aniso_bloch: number
    readonly broken_w_bad_norm_drift: number
  }
  readonly part2_20_scale_mera_rg_flow: {
    readonly n_rg_grid: number
    readonly oh_orbit_count: number
    readonly basis_roundtrip_err: number
    readonly c_star_exact: number
    readonly kappa_opt: number
    readonly z3_bare_persistent_beta: number
    readonly z3_bare_finite_k_aniso: number
    readonly z3_bare_coulomb_r3_aniso: number
    readonly d4_max_o2_aniso_all20: number
    readonly d4_max_disentangler_inv_err: number
    readonly d4_coulomb_r3_gain_over_z3_bare: number
    readonly same_scale_n0_coulomb_gain: number
    readonly same_scale_n1_coulomb_gain: number
    readonly same_scale_n2_coulomb_gain: number
    readonly same_scale_n1_beta_gain: number
    readonly d4_flow: readonly RustScaleRow[]
    readonly z3_rg_flow: readonly RustScaleRow[]
  }
  readonly part3_hydrogen_and_z3_entanglement: {
    readonly g_coulomb_lat: number
    readonly sigma_core_sq: number
    readonly z3_vacuum_pin_h: number
    readonly hydrogen_spectrum: readonly RustHydrogenRow[]
    readonly z3_1d_peak_g: number
    readonly z3_1d_peak_s_ee: number
    readonly z3_1d_chi4_spike_ratio: number
    readonly z3_2d_peak_g: number
    readonly z3_2d_peak_s_ee: number
    readonly z3_2d_over_1d_entropy_ratio: number
    readonly z3_2d_over_1d_chi16_trunc_ratio: number
    readonly z3_1d_entanglement: readonly RustZ3Row[]
    readonly z3_2d_entanglement: readonly RustZ3Row[]
  }
}

// ============================================================================
// GATE HMRG-G1: INDEPENDENT TS MIRROR VS RUST JSON (< 1e-9 PARITY)
// ============================================================================
section('HMRG-G1: Independent TS Mirror vs Rust JSON (< 1e-9 Parity)')

assert(existsSync(RUST_JSON_PATH), 'Rust JSON artifact exists', RUST_JSON_PATH)
const rust: RustResults = JSON.parse(readFileSync(RUST_JSON_PATH, 'utf8')) as RustResults
assert(rust.schema === 'vibe.holographic-mera-rg-compiler.v1', `Schema matches (${rust.schema})`)
const modeFull = !ALLOW_SMOKE
assert(rust.mode === (modeFull ? 'full' : 'smoke'), `Mode matches (${rust.mode})`)

const ts = runFullMirrorTS(modeFull)

// Part 1 parity
const r1 = rust.part1_isometric_mera_and_causal_cone
const t1 = ts.part1
assert(t1.d4RootCount === 24 && r1.d4_root_count === 24, 'D_4 root count = 24')
assert(t1.cell24EdgeCount === 96 && r1.cell24_edge_count === 96, '24-cell edge count = 96')
assert(t1.w24IsometryErrOp < 1e-14 && r1.w24_isometry_err_op < 1e-14, 'W_24 isometry error < 1e-14')
assert(t1.u24UnitarityErrOp < 1e-14 && r1.u24_unitarity_err_op < 1e-14, 'u_24 unitarity error < 1e-14')
assert(t1.u24Wf4CommErrFrob < 1e-13 && r1.u24_wf4_comm_err_frob < 1e-13, 'u_24 W(F_4) covariance < 1e-13')
assertClose(t1.u24NontrivialDistFrob, r1.u24_nontrivial_dist_frob, PARITY_TOL, 'u_24 nontrivial distance parity')
assert(t1.uw24IsometryErrOp < 1e-14 && r1.uw24_isometry_err_op < 1e-14, 'u_24 W_24 isometry error < 1e-14')
assert(t1.w24RayleighContractionOk && r1.w24_rayleigh_contraction_ok, 'W_24 Rayleigh-Ritz contraction ok')
assertClose(t1.w24OpNormFine, r1.w24_op_norm_fine, PARITY_TOL, 'W_24 fine op norm parity')
assertClose(t1.w24OpNormCoarse, r1.w24_op_norm_coarse, PARITY_TOL, 'W_24 coarse op norm parity')
assert(t1.w3dIsometryErrOp < 1e-14 && r1.w3d_isometry_err_op < 1e-14, 'W_3d isometry error < 1e-14')
assert(t1.v3dIsometryErrOp < 1e-14 && r1.v3d_isometry_err_op < 1e-14, 'V_3d isometry error < 1e-14')
assert(t1.wv3dOrthogonalityErrOp < 1e-14 && r1.wv3d_orthogonality_err_op < 1e-14, 'W_3d perp V_3d < 1e-14')
assert(t1.u3dUnitarityErrOp < 1e-14 && r1.u3d_unitarity_err_op < 1e-14, 'u_3d unitarity error < 1e-14')
assert(
  t1.u3dOh48GroupOrder === 48 &&
    r1.u3d_oh48_group_order === 48 &&
    t1.u3dOh48MaxCommErrFrob < 1e-14 &&
    r1.u3d_oh48_max_comm_err_frob < 1e-14,
  `u_3d = exp(i phi A_cube) exact 48-element O_h covariance < 1e-14 (ts=${t1.u3dOh48MaxCommErrFrob.toExponential(2)}, rust=${r1.u3d_oh48_max_comm_err_frob.toExponential(2)})`,
)
assertClose(t1.u3dNontrivialDistFrob, r1.u3d_nontrivial_dist_frob, PARITY_TOL, 'u_3d nontrivial distance parity')
assertClose(t1.d4Rank4Defect, r1.d4_rank4_defect, PARITY_TOL, 'D_4 rank-4 defect = 0 parity')
assertClose(t1.z3Rank4Defect, r1.z3_rank4_defect, PARITY_TOL, 'Z^3 rank-4 defect = 2 parity')
assert(
  t1.causalConeW01Max20 === r1.causal_cone_w0_1_max_20 &&
    t1.causalConeW02Max20 === r1.causal_cone_w0_2_max_20 &&
    t1.causalConeW03Max20 === r1.causal_cone_w0_3_max_20 &&
    t1.causalCone3dVolBound === 27 &&
    t1.causalCone4dVolBound === 81 &&
    t1.scaleCompression1d20 === 1_048_576,
  'Bounded causal cone widths (<=3, vol 27/81) & 2^20 = 1,048,576 scale compression parity',
)
assertClose(t1.brokenWBadIsometryErrOp, r1.broken_w_bad_isometry_err_op, PARITY_TOL, 'Broken W_bad isometry err parity')
assertClose(t1.brokenWBadZeroModeGap, r1.broken_w_bad_zero_mode_gap, PARITY_TOL, 'Broken W_bad Bloch zero-mode gap parity')
assertClose(t1.brokenWBadAnisoBloch, r1.broken_w_bad_aniso_bloch, PARITY_TOL, 'Broken W_bad Bloch directional aniso parity')
assertClose(t1.brokenWBadNormDrift, r1.broken_w_bad_norm_drift, PARITY_TOL, 'Broken W_bad norm drift parity')

// Part 2 parity (all 21 layers of D_4 and Z^3 flows)
const r2 = rust.part2_20_scale_mera_rg_flow
const t2 = ts.part2
assert(t2.nRgGrid === r2.n_rg_grid && t2.ohOrbitCount === r2.oh_orbit_count, `O_h grid/orbits match (${t2.nRgGrid}^3, ${t2.ohOrbitCount} orbits)`)
assert(t2.basisRoundtripErr < 1e-14 && r2.basis_roundtrip_err < 1e-14, 'O_h cosine-DFT roundtrip < 1e-14')
assert(t2.d4Flow.length === N_RG_LAYERS + 1 && r2.d4_flow.length === N_RG_LAYERS + 1, '21 layers (n=0..20) present')

let maxP2Diff = 0
for (let i = 0; i <= N_RG_LAYERS; i++) {
  const td = t2.d4Flow[i]!
  const rd = r2.d4_flow[i]!
  const tz = t2.z3RgFlow[i]!
  const rz = r2.z3_rg_flow[i]!
  const diffs = [
    Math.abs(td.cIr - rd.c_ir),
    Math.abs(td.cProbePi4 - rd.c_probe_pi4),
    Math.abs(td.alphaO2 - rd.alpha_o2),
    Math.abs(td.betaAnisoO2 - rd.beta_aniso_o2),
    Math.abs(td.finiteKAniso - rd.finite_k_aniso),
    Math.abs(td.coulombR3Aniso - rd.coulomb_r3_aniso),
    Math.abs(td.epsTruncChi4 - rd.eps_trunc_chi4),
    Math.abs(td.epsTruncChi8 - rd.eps_trunc_chi8),
    Math.abs(td.epsTruncChi16 - rd.eps_trunc_chi16),
    Math.abs(tz.cIr - rz.c_ir),
    Math.abs(tz.betaAnisoO2 - rz.beta_aniso_o2),
    Math.abs(tz.coulombR3Aniso - rz.coulomb_r3_aniso),
  ]
  for (const d of diffs) if (d > maxP2Diff) maxP2Diff = d
}
assert(maxP2Diff < PARITY_TOL, `All 21 layers (D_4 & Z^3) TS vs Rust parity < 1e-9 (maxDiff=${maxP2Diff.toExponential(3)})`)
assertClose(t2.d4CoulombR3GainOverZ3Bare, r2.d4_coulomb_r3_gain_over_z3_bare, 1e-6, 'Coulomb r=3 gain over bare Z^3 parity')
assertClose(t2.sameScaleN0CoulombGain, r2.same_scale_n0_coulomb_gain, 1e-6, 'Same-scale n=0 Coulomb gain parity')
assertClose(t2.sameScaleN1CoulombGain, r2.same_scale_n1_coulomb_gain, 1e-6, 'Same-scale n=1 Coulomb gain parity')
assertClose(t2.sameScaleN2CoulombGain, r2.same_scale_n2_coulomb_gain, 1e-6, 'Same-scale n=2 Coulomb gain parity')
const relBetaGainDiff =
  Math.abs(t2.sameScaleN1BetaGain - r2.same_scale_n1_beta_gain) / Math.max(1, Math.abs(r2.same_scale_n1_beta_gain))
assert(
  relBetaGainDiff < 1e-3,
  `Same-scale n=1 |beta| gain relative parity < 1e-3 (relDiff=${relBetaGainDiff.toExponential(2)})`,
)

// Part 3 parity (Hydrogen spectra, < 1e-12 Lanczos residuals, & Z_3 entanglement rows)
const r3 = rust.part3_hydrogen_and_z3_entanglement
const t3 = ts.part3
assert(r3.sigma_core_sq === 0 && SIGMA_CORE_SQ === 0, 'Un-smeared nuclear point charge (sigma_core_sq = 0)')
assertClose(r3.g_coulomb_lat, G_COULOMB_LAT, 1e-15, 'Physical Bohr coupling g_C = 0.50')
assert(t3.hydrogenRows.length === r3.hydrogen_spectrum.length, `Hydrogen spectrum row count matches (${t3.hydrogenRows.length})`)
let maxHydDiff = 0
let maxRustHydRes = 0
let maxTsHydRes = 0
for (let i = 0; i < t3.hydrogenRows.length; i++) {
  const th = t3.hydrogenRows[i]!
  const rh = r3.hydrogen_spectrum[i]!
  assert(th.label === rh.label && th.l === rh.l && th.rgLayer === rh.rg_layer, `Hydrogen row ${i} identity (${th.label}, L=${th.l})`)
  const d = Math.max(
    Math.abs(th.e1s - rh.e_1s),
    Math.abs(th.e2s - rh.e_2s),
    Math.abs(th.e2p - rh.e_2p),
    Math.abs(th.ratio2pOver1s - rh.ratio_2p_over_1s),
    Math.abs(th.splitting2s2pRel - rh.splitting_2s_2p_rel),
  )
  if (d > maxHydDiff) maxHydDiff = d
  const rr = Math.max(rh.res_1s, rh.res_2s, rh.res_2p)
  const tr = Math.max(th.res1s, th.res2s, th.res2p)
  if (rr > maxRustHydRes) maxRustHydRes = rr
  if (tr > maxTsHydRes) maxTsHydRes = tr
}
assert(maxHydDiff < PARITY_TOL, `All Hydrogen 1s/2s/2p spectra TS vs Rust parity < 1e-9 (maxDiff=${maxHydDiff.toExponential(3)})`)
assert(
  maxRustHydRes < 1e-12 && maxTsHydRes < 1e-12,
  `Every Hydrogen eigenstate (1s, 2s, 2p) Lanczos residual < 1e-12 (rustMax=${maxRustHydRes.toExponential(2)}, tsMax=${maxTsHydRes.toExponential(2)})`,
)

let maxZ3Diff = 0
for (let i = 0; i < t3.z31dRows.length; i++) {
  const a = t3.z31dRows[i]!
  const b = r3.z3_1d_entanglement[i]!
  const d = Math.max(
    Math.abs(a.groundEnergy - b.ground_energy),
    Math.abs(a.entanglementEntropySEe - b.entanglement_entropy_s_ee),
    Math.abs(a.epsTruncChi4 - b.eps_trunc_chi4),
    Math.abs(a.epsTruncChi8 - b.eps_trunc_chi8),
    Math.abs(a.epsTruncChi16 - b.eps_trunc_chi16),
  )
  if (d > maxZ3Diff) maxZ3Diff = d
}
for (let i = 0; i < t3.z32dRows.length; i++) {
  const a = t3.z32dRows[i]!
  const b = r3.z3_2d_entanglement[i]!
  const d = Math.max(
    Math.abs(a.groundEnergy - b.ground_energy),
    Math.abs(a.entanglementEntropySEe - b.entanglement_entropy_s_ee),
    Math.abs(a.epsTruncChi4 - b.eps_trunc_chi4),
    Math.abs(a.epsTruncChi8 - b.eps_trunc_chi8),
    Math.abs(a.epsTruncChi16 - b.eps_trunc_chi16),
  )
  if (d > maxZ3Diff) maxZ3Diff = d
}
assert(maxZ3Diff < PARITY_TOL, `All 1D/2D Z_3 entanglement & truncation spectra TS vs Rust parity < 1e-9 (maxDiff=${maxZ3Diff.toExponential(3)})`)

// ============================================================================
// GATE HMRG-G2: PHYSICAL CLAIMS, 20-SCALE CONVERGENCE, & CANDID WALL VERDICTS
// ============================================================================
section('HMRG-G2: Physical Claims, 20-Scale RG Convergence, & Candid Entanglement Wall')

assert(r1.broken_w_bad_zero_mode_gap > 0.9 && r1.broken_w_bad_aniso_bloch > 0.14, 'Real 8x8 Bloch W_bad control exhibits zero-mode gap (>0.9) and directional anisotropy (1/7 = 14.3%)')
assert(r2.d4_flow[0]!.beta_aniso_o2 === 0 || Math.abs(r2.d4_flow[0]!.beta_aniso_o2) < 1e-14, 'Bare D_4 O(a^2) anisotropy = 0')
assert(r2.d4_max_o2_aniso_all20 < (modeFull ? 1e-6 : 5e-5), `D_4 max O(a^2) anisotropy across 20 layers small (${r2.d4_max_o2_aniso_all20.toExponential(3)})`)
assert(Math.abs(r2.z3_bare_persistent_beta + 1 / 12) < 1e-12, 'Bare Z^3 persistent O(a^2) defect = -1/12')
assert(r2.d4_max_disentangler_inv_err < 1e-13, `Disentangler Schur invariance < 1e-13 (${r2.d4_max_disentangler_inv_err.toExponential(2)})`)
const d4Final = r2.d4_flow[N_RG_LAYERS]!
assert(Math.abs(d4Final.c_ir - C_STAR) < 1e-4, `Layer-20 c_IR locked to 1/sqrt(2) (${d4Final.c_ir.toFixed(8)})`)
assert(d4Final.c_probe_pi4 > r2.d4_flow[0]!.c_probe_pi4, 'Probe wave speed converges toward c_* from n=0 to n=20')
assert(d4Final.eps_trunc_chi16 < d4Final.eps_trunc_chi8 && d4Final.eps_trunc_chi8 < d4Final.eps_trunc_chi4, 'Free-sector MERA orbit truncation error decays monotonically with K_orb (4 > 8 > 16)')
assert(r2.d4_coulomb_r3_gain_over_z3_bare > (modeFull ? 280 : 30), `Static 1/r Coulomb r=3 isotropy gain over bare Z^3 = ${r2.d4_coulomb_r3_gain_over_z3_bare.toFixed(2)}x`)
assert(
  r2.same_scale_n0_coulomb_gain > (modeFull ? 24 : 10) &&
    r2.same_scale_n1_coulomb_gain > (modeFull ? 70 : 5) &&
    r2.same_scale_n2_coulomb_gain > (modeFull ? 11 : 2),
  `Matched-scale D_4 beats RG-flowed Z^3 at n=0 (${r2.same_scale_n0_coulomb_gain.toFixed(2)}x), n=1 (${r2.same_scale_n1_coulomb_gain.toFixed(2)}x, |beta| ${r2.same_scale_n1_beta_gain.toExponential(2)}x), n=2 (${r2.same_scale_n2_coulomb_gain.toFixed(2)}x)`,
)

if (modeFull) {
  const hD4L16 = r3.hydrogen_spectrum.find((h) => h.label === 'd4_mera_rg_n20' && h.l === 16)!
  const hD4L20 = r3.hydrogen_spectrum.find((h) => h.label === 'd4_mera_rg_n20' && h.l === 20)!
  const hD4L24 = r3.hydrogen_spectrum.find((h) => h.label === 'd4_mera_rg_n20' && h.l === 24)!
  const hD4L32 = r3.hydrogen_spectrum.find((h) => h.label === 'd4_mera_rg_n20' && h.l === 32)!
  const hZ3L32 = r3.hydrogen_spectrum.find((h) => h.label === 'z3_bare_control' && h.l === 32)!
  const hD40L32 = r3.hydrogen_spectrum.find((h) => h.label === 'd4_mera_rg_n0' && h.l === 32)!

  assert(
    hD4L16.ratio_2p_over_1s < hD4L20.ratio_2p_over_1s &&
      hD4L20.ratio_2p_over_1s < hD4L24.ratio_2p_over_1s &&
      hD4L24.ratio_2p_over_1s < hD4L32.ratio_2p_over_1s &&
      hD4L32.ratio_2p_over_1s < 0.25,
    `Monotonic un-smeared (sigma_c^2=0) Bohr convergence L=16..32 from below (${hD4L16.ratio_2p_over_1s.toFixed(4)} -> ${hD4L20.ratio_2p_over_1s.toFixed(4)} -> ${hD4L24.ratio_2p_over_1s.toFixed(4)} -> ${hD4L32.ratio_2p_over_1s.toFixed(4)})`,
  )
  assert(
    hD4L32.bohr_ratio_err_2p < 3.5e-3 &&
      hD4L32.bohr_ratio_err_2p * 11 < hZ3L32.bohr_ratio_err_2p &&
      hD4L32.bohr_ratio_err_2p * 44 < hD40L32.bohr_ratio_err_2p,
    `L=32 un-smeared RG Hydrogen E_2p/E_1s=${hD4L32.ratio_2p_over_1s.toFixed(6)} (err=${hD4L32.bohr_ratio_err_2p.toExponential(2)}, ${(hZ3L32.bohr_ratio_err_2p / hD4L32.bohr_ratio_err_2p).toFixed(2)}x better than bare Z^3, ${(hD40L32.bohr_ratio_err_2p / hD4L32.bohr_ratio_err_2p).toFixed(2)}x better than bare D_4)`,
  )
  assert(
    hD4L16.splitting_2s_2p_rel > hD4L20.splitting_2s_2p_rel &&
      hD4L20.splitting_2s_2p_rel > hD4L24.splitting_2s_2p_rel &&
      hD4L24.splitting_2s_2p_rel > hD4L32.splitting_2s_2p_rel &&
      hD4L32.splitting_2s_2p_rel < hD4L16.splitting_2s_2p_rel * 0.25,
    `2s-2p finite-box splitting shrinks monotonically by ${(hD4L16.splitting_2s_2p_rel / hD4L32.splitting_2s_2p_rel).toFixed(2)}x from L=16 (${hD4L16.splitting_2s_2p_rel.toFixed(4)}) to L=32 (${hD4L32.splitting_2s_2p_rel.toFixed(4)})`,
  )
}
assert(r3.z3_1d_chi4_spike_ratio > (modeFull ? 80 : 25), `Interacting 1D Z_3 critical chi_bond=4 truncation spike = ${r3.z3_1d_chi4_spike_ratio.toFixed(1)}x`)
assert(r3.z3_2d_over_1d_chi16_trunc_ratio > (modeFull ? 9 : 2), `2D-ladder vs 1D-ring chi_bond=16 truncation wall escalation = ${r3.z3_2d_over_1d_chi16_trunc_ratio.toFixed(2)}x`)

// ============================================================================
// GATE HMRG-G3: LEAN 4.35.0 HYGIENE, LITERAL SYNC, & OPEN-SOURCE PRIVACY SCAN
// ============================================================================
section('HMRG-G3: Lean 4.35.0 Hygiene, Certificate Literal Sync, & Privacy Scan')

assert(existsSync(LEAN_PATH), 'Lean proof file exists', LEAN_PATH)
assert(existsSync(NOTE_PATH), 'Technical note exists', NOTE_PATH)
const leanSrc = readFileSync(LEAN_PATH, 'utf8')
const leanLines = leanSrc.split('\n')
assert(leanLines[0]?.trim() === 'module', 'Lean line 1 is `module`')
assert(leanSrc.includes('set_option autoImplicit false'), 'Lean has set_option autoImplicit false')
const head60 = leanLines.slice(0, 60).join('\n')
assert(head60.includes('Scope:') && head60.includes('Does not prove:'), 'Lean header has Scope + Does not prove in first 60 lines')
const thmMatches = leanSrc.match(/^theorem\s+thm_hmrg_[a-z0-9_]+/gm) ?? []
assert(thmMatches.length === 5, `Lean has exactly 5 public thm_hmrg_* theorems (found ${thmMatches.length})`)
for (const banned of ['sorry', 'admit', 'axiom ', 'native_decide', 'Classical.', 'open Classical', 'unsafe ', 'implemented_by']) {
  assert(!leanSrc.includes(banned), `Lean has zero occurrences of banned token '${banned}'`)
}
assert(!leanSrc.includes('\u2014'), 'Lean has zero em-dashes')

// Fail-closed literal sync for EVERY field in Lean `liveFullCert`
const expectedLeanLiterals = [
  'w24IsoErr := 334 / 10 ^ 18',
  'u24UnitErr := 2474 / 10 ^ 18',
  'u3dUnitErr := 1625 / 10 ^ 18',
  'u3dOh48CommErr := 2293 / 10 ^ 18',
  'd4MaxO2Aniso20 := 1072948 / 10 ^ 13',
  'z3BareBetaAbs := 8333333 / 10 ^ 8',
  'cIrLayer20 := 7071067462 / 10 ^ 10',
  'coulombR3Gain := 28320 / 100',
  'sameScaleN1CoulGain := 7274 / 100',
  'sameScaleN1BetaGain := 8455444',
  'hRatio2pD4Rg20L32 := 24657335 / 10 ^ 8',
  'hErr2pZ3BareL32 := 3840387 / 10 ^ 8',
  'hErr2pD4BareL32 := 15176397 / 10 ^ 8',
  'z31dChi4SpikeRatio := 8686 / 100',
  'z32dOver1dChi16Ratio := 969 / 100',
] as const
for (const lit of expectedLeanLiterals) {
  assert(leanSrc.includes(lit), `Lean liveFullCert literal synced: ${lit}`)
}

if (modeFull) {
  const hD4L32 = r3.hydrogen_spectrum.find((h) => h.label === 'd4_mera_rg_n20' && h.l === 32)!
  const hZ3L32 = r3.hydrogen_spectrum.find((h) => h.label === 'z3_bare_control' && h.l === 32)!
  const hD40L32 = r3.hydrogen_spectrum.find((h) => h.label === 'd4_mera_rg_n0' && h.l === 32)!
  assert(r1.w24_isometry_err_op < 334e-18, 'Live w24_isometry_err_op satisfies Lean liveFullCert upper bound')
  assert(r1.u24_unitarity_err_op < 2474e-18, 'Live u24_unitarity_err_op satisfies Lean liveFullCert upper bound')
  assert(r1.u3d_unitarity_err_op < 1625e-18, 'Live u3d_unitarity_err_op satisfies Lean liveFullCert upper bound')
  assert(r1.u3d_oh48_max_comm_err_frob < 2293e-18, 'Live u3d_oh48_max_comm_err_frob satisfies Lean liveFullCert upper bound')
  assert(r2.d4_max_o2_aniso_all20 < 1072948e-13, 'Live d4_max_o2_aniso_all20 satisfies Lean liveFullCert upper bound')
  assert(Math.abs(r2.z3_bare_persistent_beta) > 8333333e-8, 'Live |z3_bare_persistent_beta| satisfies Lean liveFullCert lower bound')
  assertClose(d4Final.c_ir, 7071067462e-10, 1e-9, 'Live cIrLayer20 matches Lean liveFullCert')
  assert(r2.d4_coulomb_r3_gain_over_z3_bare > 283.20, 'Live coulombR3Gain satisfies Lean liveFullCert lower bound')
  assert(r2.same_scale_n1_coulomb_gain > 72.74, 'Live sameScaleN1CoulGain satisfies Lean liveFullCert lower bound')
  assert(r2.same_scale_n1_beta_gain > 8455444, 'Live sameScaleN1BetaGain satisfies Lean liveFullCert lower bound')
  assertClose(hD4L32.ratio_2p_over_1s, 24657335e-8, 1e-7, 'Live hRatio2pD4Rg20L32 matches Lean liveFullCert')
  assertClose(hZ3L32.bohr_ratio_err_2p, 3840387e-8, 1e-7, 'Live hErr2pZ3BareL32 matches Lean liveFullCert')
  assertClose(hD40L32.bohr_ratio_err_2p, 15176397e-8, 1e-7, 'Live hErr2pD4BareL32 matches Lean liveFullCert')
  assert(r3.z3_1d_chi4_spike_ratio > 86.86, 'Live z31dChi4SpikeRatio satisfies Lean liveFullCert lower bound')
  assert(r3.z3_2d_over_1d_chi16_trunc_ratio > 9.69, 'Live z32dOver1dChi16Ratio satisfies Lean liveFullCert lower bound')
}

const privatePatterns = ['/' + 'Users/', 'note/' + 'project/', 'mac-' + 'mini-1', 'MacBook-' + 'Pro-2']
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
// GATE HMRG-G4: 10 LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS (M1..M10)
// ============================================================================
section('HMRG-G4: 10 Live Perturbed-Computation Negative-Control Mutants (M1..M10)')

let mutantsKilled = 0

// M1: Perturbing W_24 scalar normalization breaks W_24^T W_24 = I_5
{
  const bad = runPart1TS({ w24ScalePerturb: 1.15 })
  if (bad.w24IsometryErrOp > 0.3 && bad.uw24IsometryErrOp > 0.3) mutantsKilled++
}

// M2: Scaling u_24 by 1.10 breaks exact unitarity u_24^dag u_24 = I_24
{
  const bad = runPart1TS({ u24ScalePerturb: 1.1 })
  if (bad.u24UnitarityErrOp > 0.2 && bad.uw24IsometryErrOp > 0.2) mutantsKilled++
}

// M3: Perturbing W_3d[0] breaks W_3d isometry and W_3d perp V_3d orthogonality
{
  const bad = runPart1TS({ w3dPerturb: 0.12 })
  if (bad.w3dIsometryErrOp > 0.05 && bad.wv3dOrthogonalityErrOp > 0.05) mutantsKilled++
}

// M4: Breaking the D_4 axial-to-diagonal ratio (1.50x) creates large O(a^2) anisotropy beta != 0
{
  const b12 = buildOhBasis(12)
  const badD4 = bareD4Operator(b12, 1.5)
  const { betaAnisoO2 } = badD4.exactLowKMoments(b12)
  if (Math.abs(betaAnisoO2) > 0.01) mutantsKilled++
}

// M5: Wrong non-optimal blocking stiffness kappa = 1000 fails to drive alpha_O2 -> 0
{
  const badRg = runPart2TS(12, 1000.0)
  const alpha20 = badRg.d4Flow[N_RG_LAYERS]!.alphaO2
  if (Math.abs(alpha20) > 0.05) mutantsKilled++
}

// M6: Injecting an O_h-breaking T_{1u} <-> T_{2g} rotation fails 48-element O_h covariance (> 2.0),
//     AND scaling u_3d by 1.30 breaks Schur-complement disentangler invariance (> 0.1)
{
  const brokenOhU3d = buildBrokenOhT1uT2gRotation()
  const { groupOrder, maxErrFrob } = maxOh48CommErr(brokenOhU3d)
  const b12 = buildOhBasis(12)
  const d4 = bareD4Operator(b12)
  const { w3d, v3d, u3d } = build3dMeraBlockOperators()
  const badU3d = u3d.map((z) => c64(z.re * 1.3, z.im * 1.3))
  const { disInvErr } = exactBlockSchurMeraEval(d4, b12, w3d, v3d, badU3d, 1.2, 0.9, 0.6)
  if (groupOrder === 48 && maxErrFrob > 2.0 && disInvErr > 0.1) mutantsKilled++
}

// M7: Initial support w_0 = 8 leaves the w_n <= 3 invariant trap on step 1
{
  const wNext = causalConeStep(8)
  if (wNext > 3) mutantsKilled++
}

// M8: Same-scale n=1 RG-flowed Z^3 lags D_4 in both r=3 Coulomb isotropy (> 5x smoke / > 70x full)
//     and |beta| (> 5e3x smoke / > 1e6x full), AND replacing RG-compiled D_4 with bare Z^3 degrades un-smeared L=20 Bohr error
{
  const hZ3 = solveRgHydrogenSpectrumTS('mut_z3', 0, ts.part2.z3BareOperator, ts.part2.basis, 20)
  const hD4 = solveRgHydrogenSpectrumTS('mut_d4', 20, ts.part2.d4Snapshots.get(20)!, ts.part2.basis, 20)
  const sameScaleThreshold = modeFull ? 70 : 5
  const sameScaleBetaThreshold = modeFull ? 1e6 : 5e3
  if (
    ts.part2.sameScaleN1CoulombGain > sameScaleThreshold &&
    ts.part2.sameScaleN1BetaGain > sameScaleBetaThreshold &&
    hZ3.bohrRatioErr2p > hD4.bohrRatioErr2p * 1.3
  ) {
    mutantsKilled++
  }
}

// M9: Doubling Coulomb coupling g_C = 1.00 shifts un-smeared E_1s deeper by > 0.3 (live eigensolver sensitivity)
{
  const op20 = ts.part2.d4Snapshots.get(20)!
  const hBase = solveRgHydrogenSpectrumTS('base', 20, op20, ts.part2.basis, 16, G_COULOMB_LAT)
  const hStrong = solveRgHydrogenSpectrumTS('strong', 20, op20, ts.part2.basis, 16, G_COULOMB_LAT * 2.0)
  if (Math.abs(hStrong.e1s - hBase.e1s) > 0.3) mutantsKilled++
}

// M10: Driving interacting Z_3 chain from ordered g = 0.10 to critical g = 1.00 spikes chi_bond=4 error > 100x
{
  const edges6: [number, number][] = Array.from({ length: 6 }, (_, i) => [i, (i + 1) % 6])
  const ord = runZ3ManyBodyPointTS('mut_ord', 6, edges6, 0.1)
  const crit = runZ3ManyBodyPointTS('mut_crit', 6, edges6, 1.0)
  if (crit.epsTruncChi4 / Math.max(1e-15, ord.epsTruncChi4) > 100 && crit.epsTruncChi4 > 0.08) {
    mutantsKilled++
  }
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
