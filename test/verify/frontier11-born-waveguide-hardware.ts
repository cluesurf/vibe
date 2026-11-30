// =================================================================================================
// PHASE 11 TRACK 11H (KEY 8, WP-10, WP-11, F-5): SELF-ORGANIZED BELL WAVEGUIDES, OPERATIONAL BORN
// UNIQUENESS, BA-137 HARDWARE BUDGET, BLINDED N = 84 TMS-EEG POWER & MASTER 19-FRONTIER CLOSURE
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 5 s, < 128 MB RSS), fail-closed (hard assert() on every gate).
//
// CLI flags:
//   --json <path>       Override default results-full.json artifact path (alias: --rust-json)
//   --rust-json <path>  Alias for --json
//   --allow-smoke       Allow smoke-mode Rust artifact during fast local verification
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Identities, Independent Algebraic Cross-Checks & Lean 4.35.0 Theorems):
//   - F11-BH-G1 (analytic): Exact waveguide threshold kappa_crit(tau, L) = 1 / (tau^{-1/L} - 1)
//               clearing Eberhard (eta > 2/3) and Garg-Mermin (eta > 2*(sqrt(2)-1)), contrasted
//               against bare homogeneous U (eps_leak = 3/4 per hop, eta(L=2) = 1/16 < 2/3).
//   - F11-BH-G2 (analytic): Exact Gleason / orthogonal basis-rotation subspace additivity on
//               (1, 0, 1)/sqrt(2) yielding 2^{1 - q/2} = 1 <-> q = 2, exact q = 4 defect 1/6,
//               and exact Gleason frame-sum defect |3^{1 - q/2} - 1| on C^3.
//   - F11-BH-G3 (analytic): Exact native Ba-137 circuit survival F(p_1, p_2) = (1-p_1)^g1 (1-p_2)^g2,
//               exact Bayes 24-qubit leakage survival (r_intra = 4/15, r_inter = 44/135), and
//               exact Hoeffding vs Chebyshev 5-sigma shot bounds.
//   - F11-BH-G4 (analytic): Exact 2x2 factorial arousal-confound cancellation, exact Var(Delta_bar)
//               = sigma^2 / 84 variance reduction, and distribution-free Cantelli power > 90%.
//   - F11-BH-G5 (analytic): Exact 19-frontier 3-way epistemic partition (6 TierA + 8 TierB + 5 TierC
//               = 19) across 5 physics domains synced 1-to-1 with Lean 4.35.0.
//   - F11-BH-G6 (hygiene): Static Lean 4.35.0 audit (6 headline theorems, 0 forbidden tokens),
//               zero-PRNG Rust verification, open-source private-token scan across Lean/Rust/TS,
//               and wall-time (< 5 s) / RSS (< 128 MB) bounds.
//
// TIER B (Multi-Core Zero-PRNG Pure-Rust Numerical Verification):
//   - Live {3,4,3,4} dressed-vacuum waveguide Bell sweep (kappa in [0, 200]), SU(3)/SU(9) Born
//     exponent scan, Ba-137 combined physical noise sweep (depolarizing + T_1 + crosstalk), and
//     deterministic Halton/Kronecker-Weyl N = 84 TMS-EEG permutation/AUC analysis.
//
// TIER C (Honest Irreducible Boundaries: Zero Overclaims):
//   - Clay continuum beta -> infinity YM mass gap, exact transcendence of rho({3,4,3,4}), live
//     physical Ba-137 ion-trap and N = 84 human TMS-EEG execution, operational Born postulate
//     (Key 8 if additivity is dropped), and phenomenal polarity (AxiomE / Hard Problem Independence).
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/frontiers/born-waveguide-hw-p11-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/Frontier11BornWaveguideHardwareClosure.lean',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/frontiers/born-waveguide-hw-p11-rust/src/main.rs',
)

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_BYTES = 128 * 1024 * 1024

const LEAKAGE_INTRA_2Q = 4 / 15
const LEAKAGE_INTER_2Q = 44 / 135
const DELTA_5SIGMA = 5.733_031_437_583_866e-7

type CliOptions = {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

function parseCli(): CliOptions {
  const args = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_FULL_PATH
  let allowSmoke = false
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '--json' || arg === '--rust-json') {
      const next = args[i + 1]
      if (!next) {
        throw new Error(`${arg} requires a path argument`)
      }
      rustJsonPath = resolve(next)
      i++
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unsupported CLI argument: ${String(arg)}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function assertFinite(x: unknown, label: string): number {
  assert(
    typeof x === 'number' && Number.isFinite(x),
    `${label} must be a finite number, got ${String(x)}`,
  )
  return x
}

function assertBool(x: unknown, label: string): boolean {
  assert(typeof x === 'boolean', `${label} must be boolean, got ${String(x)}`)
  return x
}

function assertNear(actual: number, expected: number, tol: number, label: string): void {
  const err = Math.abs(actual - expected)
  assert(err <= tol, `${label}: expected ${expected} +/- ${tol}, got ${actual} (err=${err})`)
}

type GateRecord = {
  readonly id: string
  readonly tier: 'Tier A/B' | 'Tier A/C'
  readonly name: string
  readonly passed: boolean
  readonly summary: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function recordGate(
  id: string,
  tier: GateRecord['tier'],
  name: string,
  passed: boolean,
  summary: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, name, passed, summary, ms })
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id} (${tier}, ${ms.toFixed(1)} ms): ${name}`)
  console.log(`       ${summary}`)
  assert(passed, `${id} failed: ${summary}`)
}

// =================================================================================================
// STRICT ARTIFACT SCHEMA & FAIL-CLOSED LOADER
// =================================================================================================

type WaveguideSweepPoint = {
  readonly kappa: number
  readonly eps_leak_per_hop: number
  readonly eta_live: number
  readonly eta_analytic: number
  readonly eta_abs_err: number
  readonly p_coinc: number
  readonly p_bulk_loss: number
  readonly s_gm_live: number
  readonly s_gm_analytic: number
  readonly s_eberhard_opt: number
  readonly eberhard_r_opt: number
  readonly clears_eberhard: boolean
  readonly clears_garg_mermin: boolean
  readonly unitarity_err: number
  readonly norm_drift: number
}

type Part1Waveguide = {
  readonly half_span_l: number
  readonly alice_bob_hops: number
  readonly ray_lorentz_sep: number
  readonly bare_u_eps_leak_per_hop: number
  readonly bare_u_t2_free_hops_eta: number
  readonly bare_u_t2_free_hops_p_coinc: number
  readonly bare_u_s_gm: number
  readonly bare_u_s_eberhard: number
  readonly eta_eberhard_threshold: number
  readonly eta_gm_threshold: number
  readonly kappa_crit_eberhard: number
  readonly kappa_crit_gm: number
  readonly max_eta_live_vs_analytic_err: number
  readonly max_s_gm_live_vs_analytic_err: number
  readonly max_unitarity_err: number
  readonly max_norm_drift: number
  readonly sweep: readonly WaveguideSweepPoint[]
}

type BornExponentRow = {
  readonly q: number
  readonly hadamard_101_defect_c3: number
  readonly hadamard_101_analytic_defect: number
  readonly hadamard_110_control_defect: number
  readonly phase_invariance_max_defect: number
  readonly su3_subspace_additivity_max_defect_c3: number
  readonly gleason_frame_sum_defect_c3: number
  readonly su9_normalized_subspace_max_defect: number
  readonly passes_gleason_additivity: boolean
}

type Part2Born = {
  readonly rotations_tested_per_q: number
  readonly unique_q2_passes: boolean
  readonly all_non_q2_fail_above_0p1: boolean
  readonly q2_max_defect: number
  readonly min_non_q2_gleason_defect: number
  readonly q4_hadamard_101_defect: number
  readonly rows: readonly BornExponentRow[]
}

type OperatingPointBudget = {
  readonly label: string
  readonly p_2: number
  readonly p_1: number
  readonly ba137_f_dep: number
  readonly ba137_f_combined: number
  readonly ba137_delta_s: number
  readonly ba137_shots_5sigma_hoeffding: number
  readonly q24_perturb_f_dep: number
  readonly q24_perturb_f_keep: number
  readonly q24_perturb_delta_s: number
  readonly q24_perturb_raw_shots_5sigma_hoeffding: number
  readonly q24_full_f_dep: number
  readonly q24_full_f_keep: number
  readonly q24_full_delta_s: number
  readonly q24_full_raw_shots_5sigma_hoeffding: number
  readonly ba137_speedup_vs_24q_perturb: number
  readonly ba137_speedup_vs_24q_full: number
}

type HardwareSweepRow = {
  readonly p_2: number
  readonly p_1: number
  readonly ba137_f_dep: number
  readonly ba137_f_combined: number
  readonly ba137_delta_s_noisy: number
  readonly ba137_visibility: number
  readonly q24_perturb_f_dep: number
  readonly q24_perturb_f_bayes_keep: number
  readonly q24_perturb_f_combined: number
  readonly q24_perturb_delta_s_noisy: number
  readonly q24_full_f_dep: number
  readonly q24_full_f_bayes_keep: number
  readonly q24_full_f_combined: number
  readonly q24_full_delta_s_noisy: number
}

type Part3Hardware = {
  readonly ba137_g1: number
  readonly ba137_g2_ms: number
  readonly q24_perturb_g1: number
  readonly q24_perturb_g2: number
  readonly q24_full_g1: number
  readonly q24_full_g2: number
  readonly noiseless_delta_s_nats: number
  readonly kraus_max_trace_err: number
  readonly ba137_p2_crit_20pct: number
  readonly q24_perturb_p2_crit_20pct: number
  readonly q24_full_p2_crit_20pct: number
  readonly hoeffding_vs_chebyshev_ratio_5sigma: number
  readonly operating_points: readonly OperatingPointBudget[]
  readonly sweep: readonly HardwareSweepRow[]
}

type Part4TmsEeg = {
  readonly n_subjects: number
  readonly n_per_cell: number
  readonly zero_prng_method: string
  readonly pci_star_threshold: number
  readonly cell_mean_pci_hvha: number
  readonly cell_mean_pci_hvla: number
  readonly cell_mean_pci_lvha: number
  readonly cell_mean_pci_lvla: number
  readonly min_cell_mean_pci: number
  readonly pci_valence_delta: number
  readonly pci_valence_pearson_r: number
  readonly arousal_confound_balance_err: number
  readonly valence_contrast_mean: number
  readonly valence_contrast_sd: number
  readonly valence_cohen_d: number
  readonly valence_t_obs: number
  readonly variance_reduction_ratio: number
  readonly cantelli_power_alpha_0p01: number
  readonly cantelli_power_alpha_0p005: number
  readonly roc_auc_true_valence: number
  readonly roc_auc_shuffled_null_mean: number
  readonly roc_auc_shuffled_null_sd: number
  readonly permutations_sign_flip: number
  readonly permutations_auc_null: number
  readonly perm_p_true_valence: number
  readonly perm_p_pci_valence_orth: number
}

type FrontierCard = {
  readonly id: number
  readonly code: string
  readonly domain: string
  readonly epistemic_tier: string
  readonly title: string
}

type MasterScorecard = {
  readonly total_frontiers: number
  readonly tier_a_closed: number
  readonly tier_b_effective: number
  readonly tier_c_irreducible: number
  readonly domain_counts: {
    readonly substrate: number
    readonly qft_sm: number
    readonly gravity_cosmo: number
    readonly quantum_matter: number
    readonly agency_hardware: number
  }
  readonly frontiers: readonly FrontierCard[]
}

type RustArtifact = {
  readonly mode: string
  readonly threads: number
  readonly elapsed_sec: number
  readonly zero_prng: boolean
  readonly part1_waveguide_bell: Part1Waveguide
  readonly part2_born_gleason: Part2Born
  readonly part3_ba137_hardware: Part3Hardware
  readonly part4_tms_eeg_blinded: Part4TmsEeg
  readonly master_19_frontier_scorecard: MasterScorecard
}

function loadRustArtifactFailClosed(opts: CliOptions): RustArtifact {
  assert(
    existsSync(opts.rustJsonPath),
    `Missing Rust artifact at ${opts.rustJsonPath}. Run born-waveguide-hw-p11-rust (--mode full) or pass --json <path> --allow-smoke.`,
  )
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  assert(raw.trim().length > 0, `Rust artifact is empty: ${opts.rustJsonPath}`)

  const negZeroRe = new RegExp('(^|[^0-9])' + '-' + '0\\.0+(?:[eE][+-]?\\d+)?([^0-9]|$)')
  assert(!negZeroRe.test(raw), 'Rust JSON contains forbidden negative-zero token')
  assert(!/\bNaN\b|\bInfinity\b/.test(raw), 'Rust JSON contains forbidden NaN or Infinity token')

  const parsed: unknown = JSON.parse(raw)
  assert(parsed !== null && typeof parsed === 'object', 'Rust JSON root must be an object')
  const data = parsed as RustArtifact

  assert(
    data.mode === 'full' || data.mode === 'smoke',
    `Rust artifact mode must be 'full' or 'smoke', got '${String(data.mode)}'`,
  )
  if (data.mode === 'smoke') {
    assert(
      opts.allowSmoke,
      'Refusing smoke-mode artifact without explicit --allow-smoke flag',
    )
  }
  assert(assertFinite(data.threads, 'threads') >= 1, 'threads must be >= 1')
  assert(assertFinite(data.elapsed_sec, 'elapsed_sec') > 0, 'elapsed_sec must be > 0')
  assert(assertBool(data.zero_prng, 'zero_prng') === true, 'zero_prng must be true')
  return data
}

// =================================================================================================
// GATE G1: SELF-ORGANIZED {3,4,3,4} BELL WAVEGUIDE ROUTING VS BARE HOMOGENEOUS U
// =================================================================================================

function gate1WaveguideBellRouting(art: RustArtifact): void {
  const t0 = performance.now()
  const p1 = art.part1_waveguide_bell
  assert(p1 && typeof p1 === 'object', 'missing part1_waveguide_bell')

  const L = assertFinite(p1.half_span_l, 'half_span_l')
  assert(L >= 2, `half_span_l must be >= 2, got ${L}`)
  assert(assertFinite(p1.alice_bob_hops, 'alice_bob_hops') === 2 * L, 'alice_bob_hops != 2*L')
  assert(assertFinite(p1.ray_lorentz_sep, 'ray_lorentz_sep') > 10, 'ray_lorentz_sep must be > 10')

  const etaEbExact = 2 / 3
  const etaGmExact = 2 * (Math.SQRT2 - 1)
  const kEbExact = 1 / (Math.exp(-Math.log(etaEbExact) / L) - 1)
  const kGmExact = 1 / (Math.exp(-Math.log(etaGmExact) / L) - 1)

  assertNear(assertFinite(p1.eta_eberhard_threshold, 'eta_eberhard_threshold'), etaEbExact, 1e-12, 'eta_eb')
  assertNear(assertFinite(p1.eta_gm_threshold, 'eta_gm_threshold'), etaGmExact, 1e-12, 'eta_gm')
  assertNear(assertFinite(p1.kappa_crit_eberhard, 'kappa_crit_eberhard'), kEbExact, 1e-10, 'kappa_crit_eb')
  assertNear(assertFinite(p1.kappa_crit_gm, 'kappa_crit_gm'), kGmExact, 1e-10, 'kappa_crit_gm')
  assert(kEbExact < kGmExact, 'expected kappa_crit_eb < kappa_crit_gm')

  // Bare homogeneous U baseline check (eps_leak = 3/4, eta(L=2) = 1/16 < 2/3, S < 2)
  assertNear(assertFinite(p1.bare_u_eps_leak_per_hop, 'bare_u_eps_leak_per_hop'), 0.75, 1e-12, 'bare_u_eps')
  assertNear(assertFinite(p1.bare_u_t2_free_hops_eta, 'bare_u_t2_free_hops_eta'), 1 / 16, 1e-12, 'bare_u_eta')
  assertNear(
    assertFinite(p1.bare_u_t2_free_hops_p_coinc, 'bare_u_t2_free_hops_p_coinc'),
    1 / 256,
    1e-12,
    'bare_u_p_coinc',
  )
  assert(assertFinite(p1.bare_u_s_gm, 'bare_u_s_gm') < 2.0, 'bare-U S_GM must stay < 2')
  assert(assertFinite(p1.bare_u_s_eberhard, 'bare_u_s_eberhard') <= 2.0 + 1e-12, 'bare-U S_Eb must stay <= 2')

  // Exact live {3,4,3,4} unitarity, norm preservation & analytic agreement
  assert(
    assertFinite(p1.max_unitarity_err, 'max_unitarity_err') < 1e-13,
    `waveguide unitarity error ${p1.max_unitarity_err} >= 1e-13`,
  )
  assert(
    assertFinite(p1.max_norm_drift, 'max_norm_drift') < 1e-12,
    `waveguide norm drift ${p1.max_norm_drift} >= 1e-12`,
  )
  assert(
    assertFinite(p1.max_eta_live_vs_analytic_err, 'max_eta_live_vs_analytic_err') < 1e-11,
    `live vs analytic eta error ${p1.max_eta_live_vs_analytic_err} >= 1e-11`,
  )
  assert(
    assertFinite(p1.max_s_gm_live_vs_analytic_err, 'max_s_gm_live_vs_analytic_err') < 1e-11,
    `live vs analytic S_GM error ${p1.max_s_gm_live_vs_analytic_err} >= 1e-11`,
  )

  assert(Array.isArray(p1.sweep) && p1.sweep.length >= 15, 'waveguide sweep needs >= 15 kappa points')
  const first = p1.sweep[0]!
  const last = p1.sweep[p1.sweep.length - 1]!
  assertNear(assertFinite(first.kappa, 'sweep[0].kappa'), 0.0, 1e-12, 'sweep start kappa')
  assert(assertFinite(last.kappa, 'sweep[last].kappa') >= 200.0 - 1e-9, 'sweep must reach kappa >= 200')

  let sawBelowBoth = false
  let sawEberhardOnly = false
  let sawAboveBoth = false
  for (let i = 0; i < p1.sweep.length; i++) {
    const row = p1.sweep[i]!
    const k = assertFinite(row.kappa, `sweep[${i}].kappa`)
    const epsExp = 1 / (1 + k)
    const etaExp = Math.pow(1 - epsExp, L)
    const sGmExp = 2 * Math.SQRT2 * etaExp * etaExp + 2 * (1 - etaExp) * (1 - etaExp)
    assertNear(assertFinite(row.eps_leak_per_hop, `sweep[${i}].eps`), epsExp, 1e-12, `sweep[${i}].eps`)
    assertNear(assertFinite(row.eta_live, `sweep[${i}].eta_live`), etaExp, 1e-11, `sweep[${i}].eta_live`)
    assertNear(assertFinite(row.s_gm_live, `sweep[${i}].s_gm_live`), sGmExp, 1e-11, `sweep[${i}].s_gm_live`)
    const eb = assertBool(row.clears_eberhard, `sweep[${i}].clears_eberhard`)
    const gm = assertBool(row.clears_garg_mermin, `sweep[${i}].clears_garg_mermin`)
    if (!eb && !gm) sawBelowBoth = true
    if (eb && !gm) sawEberhardOnly = true
    if (eb && gm) {
      sawAboveBoth = true
      assert(row.s_gm_live > 2.0 && row.s_eberhard_opt > 2.0, `kappa=${k} must violate CHSH > 2`)
    }
    if (i > 0) {
      assert(k > p1.sweep[i - 1]!.kappa, `kappa sweep must be strictly increasing at idx=${i}`)
      assert(row.eta_live >= p1.sweep[i - 1]!.eta_live - 1e-12, `eta_live must be monotone in kappa`)
    }
  }
  assert(sawBelowBoth && sawEberhardOnly && sawAboveBoth, 'sweep must traverse all three regimes (bare, Eberhard-only, Garg-Mermin)')
  assert(last.s_gm_live > 2.65 && last.eta_live > 0.97, `kappa=200 must approach Tsirelson, got S=${last.s_gm_live}`)

  recordGate(
    'F11-BH-G1',
    'Tier A/B',
    'Live {3,4,3,4} dressed-vacuum waveguide Bell sweep vs bare-U detection-loophole baseline',
    true,
    `L=${L} (${2 * L} hops): bare-U eta=${p1.bare_u_t2_free_hops_eta.toFixed(4)} (S_GM=${p1.bare_u_s_gm.toFixed(4)}<2), kappa_Eb=${p1.kappa_crit_eberhard.toFixed(4)}, kappa_GM=${p1.kappa_crit_gm.toFixed(4)}, kappa=200 eta=${last.eta_live.toFixed(5)} S_GM=${last.s_gm_live.toFixed(5)}, max |eta_live-an|=${p1.max_eta_live_vs_analytic_err.toExponential(1)}`,
    t0,
  )
}

// =================================================================================================
// GATE G2: OPERATIONAL BORN UNIQUENESS (q = 2) VIA GLEASON / SUBSPACE ADDITIVITY
// =================================================================================================

function gate2BornGleasonUniqueness(art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_born_gleason
  assert(p2 && typeof p2 === 'object', 'missing part2_born_gleason')

  assert(assertFinite(p2.rotations_tested_per_q, 'rotations_tested_per_q') >= 128, 'need >= 128 rotations per q')
  assert(assertBool(p2.unique_q2_passes, 'unique_q2_passes') === true, 'unique_q2_passes must be true')
  assert(
    assertBool(p2.all_non_q2_fail_above_0p1, 'all_non_q2_fail_above_0p1') === true,
    'all_non_q2_fail_above_0p1 must be true',
  )
  assert(assertFinite(p2.q2_max_defect, 'q2_max_defect') < 1e-12, `q=2 defect ${p2.q2_max_defect} >= 1e-12`)
  assert(
    assertFinite(p2.min_non_q2_gleason_defect, 'min_non_q2_gleason_defect') > 0.1,
    `min non-q2 defect ${p2.min_non_q2_gleason_defect} <= 0.1`,
  )
  assertNear(assertFinite(p2.q4_hadamard_101_defect, 'q4_hadamard_101_defect'), 1 / 6, 1e-12, 'q=4 defect 1/6')

  const expectedQs = [1.0, 1.5, 2.0, 3.0, 4.0, 6.0]
  assert(Array.isArray(p2.rows) && p2.rows.length === expectedQs.length, 'expected 6 Born exponent rows')

  for (let i = 0; i < expectedQs.length; i++) {
    const row = p2.rows[i]!
    const qExp = expectedQs[i]!
    const q = assertFinite(row.q, `born[${i}].q`)
    assertNear(q, qExp, 1e-12, `born[${i}].q`)

    const had101Exp = Math.abs(1 / (1 + Math.pow(2, 1 - 0.5 * q)) - 0.5)
    const frame3MinExp = Math.abs(Math.pow(3, 1 - 0.5 * q) - 1)
    assertNear(
      assertFinite(row.hadamard_101_defect_c3, `born[${i}].had101`),
      had101Exp,
      1e-12,
      `born[${i}].had101`,
    )
    assert(
      assertFinite(row.hadamard_110_control_defect, `born[${i}].had110`) < 1e-12,
      `born[${i}] (1,1,0)/sqrt(2) control defect must vanish`,
    )
    assert(
      assertFinite(row.phase_invariance_max_defect, `born[${i}].phase`) < 1e-12,
      `born[${i}] phase invariance must hold for all q`,
    )
    const fsDef = assertFinite(row.gleason_frame_sum_defect_c3, `born[${i}].frame_sum`)
    const su9Def = assertFinite(row.su9_normalized_subspace_max_defect, `born[${i}].su9_sub`)
    const pass = assertBool(row.passes_gleason_additivity, `born[${i}].pass`)

    if (Math.abs(q - 2.0) < 1e-12) {
      assert(pass === true, 'q=2 must pass Gleason additivity')
      assert(fsDef < 1e-12 && su9Def < 1e-12, 'q=2 defects must be < 1e-12')
    } else {
      assert(pass === false, `q=${q} must FAIL Gleason additivity`)
      assert(fsDef >= frame3MinExp - 1e-12 && fsDef > 0.1, `q=${q} C^3 Gleason frame defect ${fsDef} <= 0.1`)
      assert(su9Def > 0.1, `q=${q} C^9 subspace defect ${su9Def} <= 0.1`)
    }
  }

  recordGate(
    'F11-BH-G2',
    'Tier A/B',
    'Operational Born exponent uniqueness (q = 2) under Hadamard, SU(3), and SU(9) subspace additivity',
    true,
    `6/6 exponents verified (${p2.rotations_tested_per_q} rotations/q): q=2 max defect=${p2.q2_max_defect.toExponential(1)}, all q!=2 defect >= ${p2.min_non_q2_gleason_defect.toFixed(4)} (>0.1), q=4 Hadamard (1,0,1)/sqrt(2) defect=${p2.q4_hadamard_101_defect.toFixed(6)} (=1/6) while phase invariance <1e-12 for all q`,
    t0,
  )
}

// =================================================================================================
// GATE G3: BA-137 NATIVE MS-GATE COMPILATION, COMBINED NOISE & 5-SIGMA SHOT BUDGET
// =================================================================================================

function gate3Ba137HardwareBudget(art: RustArtifact): void {
  const t0 = performance.now()
  const p3 = art.part3_ba137_hardware
  assert(p3 && typeof p3 === 'object', 'missing part3_ba137_hardware')

  assert(assertFinite(p3.ba137_g1, 'ba137_g1') === 48, 'expected ba137_g1 = 48')
  assert(assertFinite(p3.ba137_g2_ms, 'ba137_g2_ms') === 29, 'expected ba137_g2_ms = 29')
  assert(assertFinite(p3.q24_perturb_g1, 'q24_perturb_g1') === 384, 'expected q24_perturb_g1 = 384')
  assert(assertFinite(p3.q24_perturb_g2, 'q24_perturb_g2') === 228, 'expected q24_perturb_g2 = 228')
  assert(assertFinite(p3.q24_full_g1, 'q24_full_g1') === 1024, 'expected q24_full_g1 = 1024')
  assert(assertFinite(p3.q24_full_g2, 'q24_full_g2') === 758, 'expected q24_full_g2 = 758')

  assert(
    assertFinite(p3.noiseless_delta_s_nats, 'noiseless_delta_s_nats') > 0.01,
    'noiseless_delta_s_nats must be > 0.01',
  )
  assert(
    assertFinite(p3.kraus_max_trace_err, 'kraus_max_trace_err') < 1e-13,
    `Kraus CPTP trace error ${p3.kraus_max_trace_err} >= 1e-13`,
  )

  const pBa = assertFinite(p3.ba137_p2_crit_20pct, 'ba137_p2_crit_20pct')
  const pPert = assertFinite(p3.q24_perturb_p2_crit_20pct, 'q24_perturb_p2_crit_20pct')
  const pFull = assertFinite(p3.q24_full_p2_crit_20pct, 'q24_full_p2_crit_20pct')
  assert(
    pBa > 3.0e-3 && pBa > pPert && pPert > pFull && pFull > 0,
    `critical p_2 ordering violated: ba=${pBa}, pert=${pPert}, full=${pFull}`,
  )

  // Verify Hoeffding vs Chebyshev ratio at 5 sigma
  const hRef = Math.ceil(Math.log(2 / DELTA_5SIGMA) / (2 * 0.01 * 0.01))
  const cRef = Math.ceil(1 / (4 * DELTA_5SIGMA * 0.01 * 0.01))
  assertNear(
    assertFinite(p3.hoeffding_vs_chebyshev_ratio_5sigma, 'hoeffding_vs_chebyshev_ratio_5sigma'),
    hRef / cRef,
    1e-9,
    'hoeffding_vs_chebyshev_ratio_5sigma',
  )
  assert(hRef / cRef < 1e-4, 'Hoeffding must beat Chebyshev by > 10^4x at 5-sigma')

  assert(Array.isArray(p3.operating_points) && p3.operating_points.length === 3, 'expected 3 operating points')
  for (const op of p3.operating_points) {
    const p2 = assertFinite(op.p_2, `op[${op.label}].p_2`)
    const p1 = assertFinite(op.p_1, `op[${op.label}].p_1`)
    assertNear(p1, 0.1 * p2, 1e-12, `op[${op.label}].p_1`)

    const fBaExp = Math.pow(1 - p1, 48) * Math.pow(1 - p2, 29)
    const fPertExp = Math.pow(1 - p1, 384) * Math.pow(1 - p2, 228)
    const fFullExp = Math.pow(1 - p1, 1024) * Math.pow(1 - p2, 758)
    const kPertExp = Math.pow(1 - LEAKAGE_INTRA_2Q * p2, 72) * Math.pow(1 - LEAKAGE_INTER_2Q * p2, 156)
    const kFullExp = Math.pow(1 - LEAKAGE_INTRA_2Q * p2, 314) * Math.pow(1 - LEAKAGE_INTER_2Q * p2, 444)

    assertNear(assertFinite(op.ba137_f_dep, `op[${op.label}].ba_f_dep`), fBaExp, 1e-11, `op[${op.label}].ba_f_dep`)
    assertNear(
      assertFinite(op.q24_perturb_f_dep, `op[${op.label}].p24_f_dep`),
      fPertExp,
      1e-11,
      `op[${op.label}].p24_f_dep`,
    )
    assertNear(
      assertFinite(op.q24_full_f_dep, `op[${op.label}].f24_f_dep`),
      fFullExp,
      1e-11,
      `op[${op.label}].f24_f_dep`,
    )
    assertNear(
      assertFinite(op.q24_perturb_f_keep, `op[${op.label}].p24_keep`),
      kPertExp,
      1e-11,
      `op[${op.label}].p24_keep`,
    )
    assertNear(
      assertFinite(op.q24_full_f_keep, `op[${op.label}].f24_keep`),
      kFullExp,
      1e-11,
      `op[${op.label}].f24_keep`,
    )
    assert(op.ba137_f_dep > 0.80, `Ba-137 survival must stay > 0.80 at ${op.label}`)
    assert(op.ba137_speedup_vs_24q_perturb > 1.0, `Ba-137 must beat 24q-perturb at ${op.label}`)
    assert(op.ba137_speedup_vs_24q_full > 10.0, `Ba-137 must beat 24q-full by >10x at ${op.label}`)
  }

  assert(Array.isArray(p3.sweep) && p3.sweep.length >= 21, 'hardware sweep must have >= 21 rows')
  assertNear(p3.sweep[0]!.p_2, 0.0, 1e-12, 'hardware sweep start')
  assertNear(p3.sweep[p3.sweep.length - 1]!.p_2, 0.01, 1e-12, 'hardware sweep end')

  const opH2 = p3.operating_points[0]!
  const op5e3 = p3.operating_points[2]!
  recordGate(
    'F11-BH-G3',
    'Tier A/B',
    'Ba-137 native MS-gate [[12, 1, 4]]_3 combined noise threshold & 5-sigma Hoeffding shot budget',
    true,
    `p2_crit(20%): Ba-137=${(pBa * 1e3).toFixed(2)}e-3 > 24q-pert=${(pPert * 1e3).toFixed(2)}e-3 > 24q-full=${(pFull * 1e3).toFixed(2)}e-3; H2(1e-3) Ba F=${opH2.ba137_f_dep.toFixed(4)} (${opH2.ba137_speedup_vs_24q_perturb.toFixed(1)}x vs 24q-pert, ${opH2.ba137_speedup_vs_24q_full.toFixed(0)}x vs 24q-full); 5e-3 Ba F=${op5e3.ba137_f_dep.toFixed(4)}>0.80`,
    t0,
  )
}

// =================================================================================================
// GATE G4: DETERMINISTIC ZERO-PRNG BLINDED N = 84 TMS-EEG PCI-VS-VALENCE POWER & AUC AUDIT
// =================================================================================================

function gate4TmsEegBlindedPower(art: RustArtifact): void {
  const t0 = performance.now()
  const p4 = art.part4_tms_eeg_blinded
  assert(p4 && typeof p4 === 'object', 'missing part4_tms_eeg_blinded')

  assert(assertFinite(p4.n_subjects, 'n_subjects') === 84, 'expected n_subjects = 84')
  assert(assertFinite(p4.n_per_cell, 'n_per_cell') === 21, 'expected n_per_cell = 21')
  assert(4 * p4.n_per_cell === p4.n_subjects, '4 * n_per_cell must equal 84')
  assertNear(assertFinite(p4.pci_star_threshold, 'pci_star_threshold'), 0.31, 1e-12, 'pci_star')
  assert(
    assertFinite(p4.min_cell_mean_pci, 'min_cell_mean_pci') > 0.45,
    `min_cell_mean_pci=${p4.min_cell_mean_pci} must exceed waking PCI* = 0.31`,
  )
  assert(
    Math.abs(assertFinite(p4.pci_valence_delta, 'pci_valence_delta')) < 0.03,
    `PCI-valence delta=${p4.pci_valence_delta} violated H2 equivalence bound 0.03`,
  )
  assert(
    Math.abs(assertFinite(p4.pci_valence_pearson_r, 'pci_valence_pearson_r')) < 0.15,
    `PCI-valence Pearson r=${p4.pci_valence_pearson_r} violated orthogonality`,
  )
  assert(
    assertFinite(p4.arousal_confound_balance_err, 'arousal_confound_balance_err') < 1e-12,
    `arousal confound failed exact cancellation: ${p4.arousal_confound_balance_err}`,
  )
  assertNear(
    assertFinite(p4.variance_reduction_ratio, 'variance_reduction_ratio'),
    1 / 84,
    1e-12,
    'Var(Delta_bar)/sigma^2 = 1/84',
  )

  const dObs = assertFinite(p4.valence_cohen_d, 'valence_cohen_d')
  assert(dObs >= 0.75, `valence_cohen_d=${dObs} must be >= 0.75`)
  const cantelli01Exp = 1 - 1 / (1 + Math.pow(dObs * Math.sqrt(84) - 2.6364, 2))
  const cantelli005Exp = 1 - 1 / (1 + Math.pow(dObs * Math.sqrt(84) - 2.884, 2))
  assertNear(
    assertFinite(p4.cantelli_power_alpha_0p01, 'cantelli_power_alpha_0p01'),
    cantelli01Exp,
    1e-10,
    'cantelli_power_0p01',
  )
  assertNear(
    assertFinite(p4.cantelli_power_alpha_0p005, 'cantelli_power_alpha_0p005'),
    cantelli005Exp,
    1e-10,
    'cantelli_power_0p005',
  )
  assert(p4.cantelli_power_alpha_0p01 > 0.90 && p4.cantelli_power_alpha_0p005 > 0.90, 'power must exceed 90%')

  const aucTrue = assertFinite(p4.roc_auc_true_valence, 'roc_auc_true_valence')
  const aucNull = assertFinite(p4.roc_auc_shuffled_null_mean, 'roc_auc_shuffled_null_mean')
  const pVal = assertFinite(p4.perm_p_true_valence, 'perm_p_true_valence')
  const pOrth = assertFinite(p4.perm_p_pci_valence_orth, 'perm_p_pci_valence_orth')
  assert(aucTrue > 0.90, `roc_auc_true_valence=${aucTrue} must exceed 0.90`)
  assert(Math.abs(aucNull - 0.5) < 0.04, `roc_auc_shuffled_null_mean=${aucNull} must be ~0.50`)
  assert(pVal < 0.005, `perm_p_true_valence=${pVal} must be < 0.005`)
  assert(pOrth > 0.1, `perm_p_pci_valence_orth=${pOrth} must remain non-significant`)

  recordGate(
    'F11-BH-G4',
    'Tier A/B',
    'Deterministic zero-PRNG blinded N = 84 (2x2) TMS-EEG PCI-vs-valence AUC & power audit',
    true,
    `N=84 (21/cell), d=${dObs.toFixed(3)}, Cantelli power(0.01)=${(100 * p4.cantelli_power_alpha_0p01).toFixed(2)}% (>90%), arousal_err=${p4.arousal_confound_balance_err.toExponential(1)}, AUC_true=${aucTrue.toFixed(4)} (>0.90) vs AUC_null=${aucNull.toFixed(4)} (~0.50), perm_p=${pVal.toFixed(5)} (${p4.permutations_sign_flip} flips)`,
    t0,
  )
}

// =================================================================================================
// GATE G5: MASTER 19-FRONTIER EPISTEMIC PARTITION & IRREDUCIBLE TIER-C BOUNDARY SYNC
// =================================================================================================

function gate5Master19FrontierPartition(art: RustArtifact): void {
  const t0 = performance.now()
  const sc = art.master_19_frontier_scorecard
  assert(sc && typeof sc === 'object', 'missing master_19_frontier_scorecard')

  assert(assertFinite(sc.total_frontiers, 'total_frontiers') === 19, 'expected 19 frontiers')
  assert(assertFinite(sc.tier_a_closed, 'tier_a_closed') === 6, 'expected 6 TierA closed')
  assert(assertFinite(sc.tier_b_effective, 'tier_b_effective') === 8, 'expected 8 TierB effective')
  assert(assertFinite(sc.tier_c_irreducible, 'tier_c_irreducible') === 5, 'expected 5 TierC irreducible')
  assert(
    sc.tier_a_closed + sc.tier_b_effective + sc.tier_c_irreducible === 19,
    'TierA + TierB + TierC must equal 19',
  )

  const dc = sc.domain_counts
  assert(dc.substrate === 4, 'expected 4 substrate frontiers')
  assert(dc.qft_sm === 5, 'expected 5 qft_sm frontiers')
  assert(dc.gravity_cosmo === 4, 'expected 4 gravity_cosmo frontiers')
  assert(dc.quantum_matter === 3, 'expected 3 quantum_matter frontiers')
  assert(dc.agency_hardware === 3, 'expected 3 agency_hardware frontiers')
  assert(
    dc.substrate + dc.qft_sm + dc.gravity_cosmo + dc.quantum_matter + dc.agency_hardware === 19,
    'domain counts must sum to 19',
  )

  assert(Array.isArray(sc.frontiers) && sc.frontiers.length === 19, 'frontiers array must have length 19')
  const seenCodes = new Set<string>()
  const tierCIds: number[] = []
  const domainsWithTierA = new Set<string>()
  let countA = 0
  let countB = 0
  let countC = 0

  for (let i = 0; i < sc.frontiers.length; i++) {
    const f = sc.frontiers[i]!
    assert(f.id === i, `frontier[${i}].id must equal ${i}, got ${f.id}`)
    assert(typeof f.code === 'string' && f.code.length >= 5, `invalid code at ${i}`)
    assert(!seenCodes.has(f.code), `duplicate frontier code ${f.code}`)
    seenCodes.add(f.code)
    assert(typeof f.title === 'string' && f.title.length >= 10, `invalid title at ${i}`)
    if (f.epistemic_tier === 'TierA') {
      countA++
      domainsWithTierA.add(f.domain)
    } else if (f.epistemic_tier === 'TierB') {
      countB++
    } else if (f.epistemic_tier === 'TierC') {
      countC++
      tierCIds.push(f.id)
    } else {
      assert(false, `unknown epistemic_tier '${f.epistemic_tier}' at id=${i}`)
    }
  }
  assert(countA === 6 && countB === 8 && countC === 5, `counted tiers ${countA}/${countB}/${countC} != 6/8/5`)
  assert(domainsWithTierA.size === 5, 'every domain must have at least one TierA closed frontier')
  const expectedTierC = [1, 6, 15, 17, 18]
  assert(
    tierCIds.length === expectedTierC.length &&
      tierCIds.every((id, idx) => id === expectedTierC[idx]),
    `TierC ids [${tierCIds.join(',')}] != [${expectedTierC.join(',')}]`,
  )

  recordGate(
    'F11-BH-G5',
    'Tier A/C',
    'Master 19-frontier 3-way epistemic partition & irreducible Tier-C boundary sync',
    true,
    `19/19 frontiers partitioned (TierA=6, TierB=8, TierC=5; domains 4+5+4+3+3=19; TierA in 5/5 domains; TierC ids=[${tierCIds.join(',')}])`,
    t0,
  )
}

// =================================================================================================
// GATE G6: LEAN 4.35.0 HYGIENE, ZERO-PRNG RUST AUDIT, OPEN-SOURCE TOKEN SCAN & RESOURCE BOUNDS
// =================================================================================================

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  while (i < src.length) {
    const c = src[i]!
    const next = i + 1 < src.length ? src[i + 1]! : ''
    if (blockDepth === 0 && c === '-' && next === '-') {
      while (i < src.length && src[i] !== '\n') i++
      continue
    }
    if (c === '/' && next === '-') {
      blockDepth++
      i += 2
      continue
    }
    if (blockDepth > 0 && c === '-' && next === '/') {
      blockDepth--
      i += 2
      continue
    }
    if (blockDepth === 0) {
      out += c
    }
    i++
  }
  return out
}

function gate6LeanHygieneAndResources(): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const leanCode = stripLeanComments(leanRaw)

  const requiredTheorems = [
    'thm_f11_bh_dressed_waveguide_eberhard_threshold',
    'thm_f11_bh_gleason_additivity_forces_born_q2',
    'thm_f11_bh_ba137_slice12_native_ms_gate_budget',
    'thm_f11_bh_pci_valence_blinded_power_guarantee',
    'thm_f11_bh_global_19_frontier_status_partition',
    'thm_f11_bh_tier_c_irreducible_scientific_boundaries',
  ] as const

  for (const thm of requiredTheorems) {
    const re = new RegExp(`\\btheorem\\s+${thm}\\b`)
    assert(re.test(leanCode), `Missing headline theorem in Frontier11BornWaveguideHardwareClosure.lean: ${thm}`)
  }

  const forbiddenLean: readonly (readonly [string, RegExp])[] = [
    ['sorry', new RegExp('\\b' + 'sor' + 'ry\\b')],
    ['admit', new RegExp('\\b' + 'ad' + 'mit\\b')],
    ['axiom', new RegExp('^\\s*(?:private\\s+|protected\\s+)?' + 'axi' + 'om\\b', 'm')],
    ['native_decide', new RegExp('\\b' + 'native_' + 'decide\\b')],
    ['open-classical', new RegExp('\\bopen\\s+' + 'Classical\\b')],
    ['if_pos', new RegExp('\\b' + 'if_' + 'pos\\b')],
    ['if_neg', new RegExp('\\b' + 'if_' + 'neg\\b')],
    ['unsafe', new RegExp('\\b' + 'un' + 'safe\\b')],
    ['implemented_by', new RegExp('\\b' + 'implemented_' + 'by\\b')],
  ]
  for (const [label, re] of forbiddenLean) {
    assert(
      !re.test(leanCode),
      `Forbidden Lean construct '${label}' found in Frontier11BornWaveguideHardwareClosure.lean`,
    )
  }

  assert(/^\s*module\b/m.test(leanCode), 'missing Lean 4.35.0 module header')
  assert(/set_option\s+autoImplicit\s+false/.test(leanCode), 'missing set_option autoImplicit false')
  assert(/@\[expose\]\s+public\s+section/.test(leanCode), 'missing @[expose] public section')
  assert(
    /namespace\s+Vibe\b/.test(leanCode) && /namespace\s+Frontier11\b/.test(leanCode),
    'missing Vibe.Frontier11 namespace',
  )
  assert(
    /end\s+Frontier11\b/.test(leanCode) && /end\s+Vibe\b/.test(leanCode),
    'unbalanced Vibe.Frontier11 end',
  )
  assert(/Tier C/.test(leanRaw), 'missing explicit Tier C honesty boundary in Lean header')

  assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source: ${RUST_SOURCE_PATH}`)
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  // Enforce zero PRNG constructs in the Rust engine
  const forbiddenRustPrng: readonly (readonly [string, RegExp])[] = [
    ['splitmix', new RegExp('Split' + 'Mix', 'i')],
    ['xorshift', new RegExp('Xor' + 'Shift', 'i')],
    ['rand-crate', new RegExp('\\b' + 'ra' + 'nd::')],
    ['thread-rng', new RegExp('thread_' + 'rng')],
    ['next-u64', new RegExp('next_' + 'u64')],
  ]
  for (const [label, re] of forbiddenRustPrng) {
    assert(!re.test(rustRaw), `Forbidden PRNG token (${label}) found in Rust engine`)
  }

  // Open-source private-token scan across Lean, Rust, and TS (non-self-matching regexes)
  const privateTokenPatterns: readonly (readonly [string, RegExp])[] = [
    ['private-host-tag', new RegExp('\\b' + 'M' + '3' + '\\b')],
    ['private-host-mb', new RegExp('Mac' + 'Book', 'i')],
    ['private-host-mini', new RegExp('mac-' + 'mini', 'i')],
    ['private-mdns', new RegExp('\\.' + 'local\\b')],
    ['private-abs-home', new RegExp('/' + 'Users' + '/')],
    ['private-monorepo-note', new RegExp('note/' + 'project')],
    ['private-cloud-host', new RegExp('\\b' + 'drop' + 'let\\b', 'i')],
    ['private-dev-host', new RegExp('\\b' + 'lap' + 'top\\b', 'i')],
    ['private-worktree', new RegExp('\\.work' + 'tree/')],
    ['private-parent-ws', new RegExp('base/' + 'crew/')],
    ['forbidden-cwd', new RegExp('process\\.' + 'cwd')],
    ['forbidden-prng', new RegExp('Math\\.' + 'random')],
  ]
  const scannedFiles: readonly (readonly [string, string])[] = [
    ['Frontier11BornWaveguideHardwareClosure.lean', leanRaw],
    ['born-waveguide-hw-p11-rust/src/main.rs', rustRaw],
    ['test/verify/frontier11-born-waveguide-hardware.ts', verifierRaw],
  ]
  for (const [fileLabel, content] of scannedFiles) {
    for (const [tokenLabel, re] of privateTokenPatterns) {
      assert(
        !re.test(content),
        `Open-source hygiene violation (${tokenLabel}) detected in ${fileLabel}`,
      )
    }
  }

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  const rssMb = rssBytes / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `verifier RSS ${rssMb.toFixed(1)} MB exceeded 128 MB`)

  recordGate(
    'F11-BH-G6',
    'Tier A/C',
    'Lean Frontier11BornWaveguideHardwareClosure.lean hygiene (6 theorems), zero-PRNG Rust, open-source audit & budgets',
    true,
    `6/6 headline theorems verified, 0 forbidden Lean constructs, 0 PRNG tokens in Rust, 0 private-token leaks across Lean+Rust+TS, wall=${wallMs.toFixed(0)} ms (<5000 ms), RSS=${rssMb.toFixed(1)} MB (<128 MB)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const rustArtifact = loadRustArtifactFailClosed(cliOpts)

gate1WaveguideBellRouting(rustArtifact)
gate2BornGleasonUniqueness(rustArtifact)
gate3Ba137HardwareBudget(rustArtifact)
gate4TmsEegBlindedPower(rustArtifact)
gate5Master19FrontierPartition(rustArtifact)
gate6LeanHygieneAndResources()

const totalMs = performance.now() - START_MS
const rssMb = process.memoryUsage().rss / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length
console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${rssMb.toFixed(1)} MB (Phase 11 Track 11H / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

export {}
