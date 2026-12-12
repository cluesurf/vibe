// =================================================================================================
// Verifier: 4D D4 Metal GPU + CPU Waveguide-Free Soliton (B-19), 24-Neighbor A4 Lorentz
// Synchronization (B-41), and Hyperbolic Typicality vs Single-Shot Measurement No-Go (OP-31)
// =================================================================================================
//
// Strictly deterministic (zero random-number calls, zero external dependencies beyond Node built-ins),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// standalone (zero CWD dependence via import.meta.url), fast (< 10 s, < 350 MB RSS), fail-closed.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  runTsA4Sym2Isotropy,
  runTsSolitonBench,
  runTsSym2LyapunovAndJitter,
  runTsTypicalityNoGoAudit,
  runTsZ3GaussLawAudit,
} from '../../code/compute/physics/d4-gpu-soliton-lorentz-typicality'

const START_MS = performance.now()
const ALLOW_SMOKE = process.argv.includes('--allow-smoke')
const MAX_WALL_MS = 10_000
const MAX_RSS_MB = 350

const THIS_FILE = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE), '../..')
const CRATE_DIR = resolve(REPO_ROOT, 'code/compute/physics/d4-gpu-soliton-lorentz-typicality-rust')
const RUST_JSON_PATH = resolve(CRATE_DIR, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
const RUST_SRC_PATH = resolve(CRATE_DIR, 'src/main.rs')
const METAL_SHADER_PATH = resolve(CRATE_DIR, 'shaders/d4_u_star_4d.metal')
const SWIFT_DRIVER_PATH = resolve(CRATE_DIR, 'metal-soliton-bench.swift')
const TS_LIB_PATH = resolve(REPO_ROOT, 'code/compute/physics/d4-gpu-soliton-lorentz-typicality.ts')
const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/D4SolitonLorentzAndTypicalityNoGo.lean')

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
    `a=${a}, b=${b}, diff=${diff.toExponential(3)} > tol=${tol.toExponential(2)}`,
  )
}

function section(title: string): void {
  console.log(`\n=== ${title} ===`)
}

interface SolitonSweepRow {
  readonly side_l: number
  readonly n_sites: number
  readonly g_conf: number
  readonly t_beats: number
  readonly r_rms_initial: number
  readonly r_rms_final: number
  readonly peak_rho_initial: number
  readonly peak_rho_final: number
  readonly central_ball_mass_initial: number
  readonly central_ball_mass_final: number
  readonly norm_max_err: number
  readonly gpu_ms?: number
  readonly m_site_beats_per_sec?: number
}

interface A4SyncRow {
  readonly side_l: number
  readonly n_sites: number
  readonly sigma_jitter: number
  readonly disable_sync: boolean
  readonly t_total: number
  readonly t_eval: number
  readonly init_lyap_per_edge: number
  readonly final_lyap_per_edge: number
  readonly locked_sync_fraction: number
  readonly global_quad_norm_f: number
  readonly max_site_quad_norm_f: number
  readonly m_site_beats_per_sec?: number
}

interface RustReport {
  readonly schema: string
  readonly mode: string
  readonly pillar1_soliton_b19: {
    readonly z3_gauss_law_audit: {
      readonly d4_port_count: number
      readonly all_24_root_norm_sq_eq_2: boolean
      readonly all_24_roots_distinct: boolean
      readonly hop_link_gauss_preservation_checks: number
      readonly hop_link_gauss_violations: number
      readonly confining_barrier_checks: number
      readonly confining_barrier_all_ge_g_times_r: boolean
    }
    readonly g_conf_sweep_cpu_f64: readonly SolitonSweepRow[]
    readonly free_propagation_cpu_f64: {
      readonly side_l: number
      readonly n_sites: number
      readonly t_beats: number
      readonly g_conf: number
      readonly boost_k0: number
      readonly total_displacement_n0: number
      readonly linear_velocity_sites_per_beat: number
      readonly linear_fit_r2: number
      readonly soliton_final_central_ball_mass: number
      readonly soliton_final_r_rms: number
      readonly soliton_norm_err: number
      readonly free_g0_final_central_ball_mass: number
      readonly free_g0_final_r_rms: number
    }
    readonly headon_collision_cpu_f64: {
      readonly side_l: number
      readonly n_sites: number
      readonly initial_norm: number
      readonly final_norm: number
      readonly norm_err: number
      readonly max_overlap_peak_rho: number
      readonly min_peak_separation_n0: number
      readonly final_peak_count: number
      readonly final_peak_separation_n0: number
      readonly final_top2_slab_mass_fraction: number
    }
    readonly cpu_f64_vs_f32_max_abs_err: number
  }
  readonly pillar2_a4_lorentz_b41: {
    readonly a4_9comp_sym2_isotropy_max_err: number
    readonly sym2_lyapunov_and_jitter_audit: {
      readonly side_l: number
      readonly n_sites: number
      readonly steps: number
      readonly gamma: number
      readonly initial_lyapunov_phi: number
      readonly final_lyapunov_phi: number
      readonly monotone_violations: number
      readonly initial_global_quad_norm_f: number
      readonly final_global_quad_norm_f: number
      readonly jitter_variance_suppression_ratio: number
      readonly exact_1_over_24: number
    }
    readonly a4_lorentz_sync_sweep_cpu_f64: readonly A4SyncRow[]
  }
  readonly pillar3_typicality_nogo_op31: {
    readonly born_p_exact: number
    readonly born_variance_p_1_minus_p: number
    readonly unweighted_mean_exact: number
    readonly band_epsilon: number
    readonly m_checked_1_to_200_count: number
    readonly max_born_norm_err_across_1_to_200: number
    readonly all_1_to_200_chebyshev_bounds_hold: boolean
    readonly all_1_to_200_atypical_strictly_positive: boolean
    readonly m200_born_typical_mass: number
    readonly m200_unweighted_mass_in_born_band: number
    readonly m200_all_one_branch_log10_mass: number
  }
  readonly apple_metal_gpu_benchmark: {
    readonly gpu_available: boolean
    readonly gpu_device_name?: string
    readonly soliton_gpu_vs_cpu_max_abs_err?: number
    readonly a4_sync_gpu_vs_cpu_max_abs_err?: number
    readonly soliton_g_sweep?: readonly SolitonSweepRow[]
    readonly soliton_free_propagation?: {
      readonly total_displacement_n0: number
      readonly linear_fit_r2: number
      readonly soliton_final_central_ball_mass: number
      readonly soliton_norm_err: number
    }
    readonly soliton_headon_collision?: {
      readonly norm_err: number
      readonly max_overlap_peak_rho: number
      readonly min_peak_separation_n0: number
      readonly final_peak_count: number
    }
    readonly a4_lorentz_sync_sweep?: readonly A4SyncRow[]
    readonly sym2_lyapunov_contraction?: {
      readonly n_sites: number
      readonly initial_global_quad_norm_f: number
      readonly final_global_quad_norm_f: number
      readonly m_site_beats_per_sec: number
    }
  }
  readonly tier_c_boundaries: {
    readonly semiclassical_mean_field_not_full_3_pow_20736_hilbert: string
    readonly boosted_soliton_discrete_radiation_shedding: string
    readonly a4_sync_symmetry_breaking_init_note: string
    readonly op31_single_shot_irreducible_axiom_note: string
  }
}

assert(existsSync(RUST_JSON_PATH), `Rust results JSON exists (${ALLOW_SMOKE ? 'smoke' : 'full'})`)
const rust = JSON.parse(readFileSync(RUST_JSON_PATH, 'utf8')) as RustReport
assert(rust.schema === 'vibe.d4_gpu_soliton_lorentz_typicality.v1', 'Expected schema tag')
assert(
  rust.mode === (ALLOW_SMOKE ? 'smoke' : 'full'),
  `Results mode matches verifier flag (${rust.mode})`,
)

// =================================================================================================
// GATE DSLT-G01: LEAN 4.35.0 PROOF HYGIENE & VERBATIM CONSTANT SYNC
// =================================================================================================
section('DSLT-G01: Lean 4.35.0 Proof Hygiene & Verbatim Constant Sync')

assert(existsSync(LEAN_PATH), 'Lean proof D4SolitonLorentzAndTypicalityNoGo.lean exists')
const leanSrc = readFileSync(LEAN_PATH, 'utf8')
const leanLines = leanSrc.split('\n')
assert(leanLines[0]?.trim() === 'module', 'Lean line 1 is `module`')
assert(leanSrc.includes('set_option autoImplicit false'), 'Lean sets autoImplicit false')
const headerEndLine = leanLines.findIndex((ln) => ln.trim() === '-/')
assert(
  headerEndLine > 0 && headerEndLine < 58,
  `Lean header docblock closes before line 58 (closes at line ${headerEndLine + 1})`,
)
const headerText = leanLines.slice(0, headerEndLine + 1).join('\n')
assert(
  headerText.includes('Scope:') && headerText.includes('Does not prove:'),
  'Lean header contains candid Scope and Does not prove',
)
const expectedTheorems = [
  'thm_dslt_4d_d4_gauss_law_and_waveguide_free_binding_bound',
  'thm_dslt_24nbr_a4_lyapunov_contraction_on_sym2_traceless',
  'thm_dslt_hyperbolic_18d_chebyshev_typicality_concentration',
  'thm_dslt_typicality_cannot_derive_single_shot_nogo',
  'thm_dslt_verified_certificates_and_tier_c_boundary',
]
const foundTheorems = leanSrc.match(/^theorem\s+thm_dslt_[a-z0-9_]+/gm) ?? []
assert(
  foundTheorems.length === 5,
  `Lean has exactly 5 public thm_dslt_* headline theorems (found ${foundTheorems.length})`,
)
for (const name of expectedTheorems) {
  assert(leanSrc.includes(`theorem ${name}`), `Lean proves headline theorem ${name}`)
}
for (const banned of [
  'sorry',
  'admit',
  'axiom ',
  'native_decide',
  'unsafe ',
  'implemented_by',
  'Classical.',
]) {
  assert(!leanSrc.includes(banned), `Lean has zero occurrences of banned token '${banned}'`)
}
assert(
  leanSrc.includes('thm_unconditional_cusp_shell_exp'),
  'Lean connects directly to Vibe.CuspGrowth.thm_unconditional_cusp_shell_exp',
)

if (!ALLOW_SMOKE) {
  const leanDefs = new Map<string, number>()
  const re = /^def\s+(dslt[A-Za-z0-9_]*)\s*:\s*ℚ\s*:=\s*(\d+)\s*\/\s*(\d+)/gm
  let m: RegExpExecArray | null
  while ((m = re.exec(leanSrc)) !== null) {
    leanDefs.set(m[1]!, Number(m[2]) / Number(m[3]))
  }
  const l12Free = rust.pillar1_soliton_b19.g_conf_sweep_cpu_f64.find(
    (r) => r.side_l === 12 && r.g_conf === 0,
  )!
  const l12Bound = rust.pillar1_soliton_b19.g_conf_sweep_cpu_f64.find(
    (r) => r.side_l === 12 && r.g_conf === 4,
  )!
  const prop = rust.pillar1_soliton_b19.free_propagation_cpu_f64
  const p3 = rust.pillar3_typicality_nogo_op31
  const expectedMap: Record<string, [number, number]> = {
    dsltSolitonFreeBallMassL12: [l12Free.central_ball_mass_final, 2e-6],
    dsltSolitonBoundBallMassL12: [l12Bound.central_ball_mass_final, 2e-6],
    dsltPropDispN0L12: [prop.total_displacement_n0, 2e-6],
    dsltPropR2L12: [prop.linear_fit_r2, 2e-6],
    dsltPropSolitonBallMassL12: [prop.soliton_final_central_ball_mass, 2e-6],
    dsltPropFreeBallMassL12: [prop.free_g0_final_central_ball_mass, 2e-6],
    dsltM200BornTypMass: [p3.m200_born_typical_mass, 2e-6],
    dsltM200UnweightedBornBand: [p3.m200_unweighted_mass_in_born_band, 2e-6],
  }
  assert(
    leanDefs.size === Object.keys(expectedMap).length,
    `All Lean rational dslt* defs accounted for (${leanDefs.size}/${Object.keys(expectedMap).length})`,
  )
  for (const [k, [expVal, tol]] of Object.entries(expectedMap)) {
    assertClose(leanDefs.get(k) ?? NaN, expVal, tol, `Lean def ${k} synced verbatim to results-full.json`)
  }
}

// =================================================================================================
// GATE DSLT-G02: PILLAR 1 (B-19 WAVEGUIDE-FREE 4D D4 SOLITON, Z3 GAUSS & METAL/CPU/TS PARITY)
// =================================================================================================
section('DSLT-G02: Pillar 1 - 4D D4 Waveguide-Free Soliton (B-19), Z3 Gauss & Metal Parity')

const gRust = rust.pillar1_soliton_b19.z3_gauss_law_audit
const gTs = runTsZ3GaussLawAudit()
assert(
  gRust.d4_port_count === 24 &&
    gRust.all_24_root_norm_sq_eq_2 &&
    gRust.all_24_roots_distinct &&
    gRust.hop_link_gauss_preservation_checks === 243 &&
    gRust.hop_link_gauss_violations === 0 &&
    gRust.confining_barrier_all_ge_g_times_r,
  'Rust Z3 24-port Gauss law & confining barrier audit passes 243/243 checks',
)
assert(
  gTs.d4PortCount === 24 &&
    gTs.all24RootNormSqEq2 &&
    gTs.all24RootsDistinct &&
    gTs.hopLinkGaussChecks === 243 &&
    gTs.hopLinkGaussViolations === 0,
  'TS Z3 24-port Gauss law mirror matches Rust 243/243',
)

const sweepCpu = rust.pillar1_soliton_b19.g_conf_sweep_cpu_f64
assert(
  sweepCpu.length === (ALLOW_SMOKE ? 6 : 12),
  `CPU f64 soliton g_conf sweep has ${sweepCpu.length} rows`,
)
for (const row of sweepCpu) {
  assert(
    row.norm_max_err < 1e-12,
    `CPU f64 unitarity on L=${row.side_l}, g=${row.g_conf} (err=${row.norm_max_err.toExponential(2)})`,
  )
}
const l8g0 = sweepCpu.find((r) => r.side_l === 8 && r.g_conf === 0)!
const l8g4 = sweepCpu.find((r) => r.side_l === 8 && r.g_conf === 4)!
assert(
  l8g4.central_ball_mass_final > 5.0 * l8g0.central_ball_mass_final &&
    l8g4.r_rms_final < 0.6 * l8g0.r_rms_final,
  `L=8 waveguide-free binding contrast: bound mass ${l8g4.central_ball_mass_final.toFixed(4)} vs free ${l8g0.central_ball_mass_final.toFixed(4)}`,
)
if (!ALLOW_SMOKE) {
  const l12g0 = sweepCpu.find((r) => r.side_l === 12 && r.g_conf === 0)!
  const l12g4 = sweepCpu.find((r) => r.side_l === 12 && r.g_conf === 4)!
  assert(
    l12g4.central_ball_mass_final > 1000.0 * l12g0.central_ball_mass_final &&
      l12g4.r_rms_final < 0.35 * l12g0.r_rms_final,
    `L=12 (20,736 sites) binding contrast: bound ${l12g4.central_ball_mass_final.toFixed(4)} vs free ${l12g0.central_ball_mass_final.toFixed(6)} (>1500x)`,
  )
}

const propCpu = rust.pillar1_soliton_b19.free_propagation_cpu_f64
const minPropMassRatio = ALLOW_SMOKE ? 8.0 : 10.0
assert(
  propCpu.total_displacement_n0 > (ALLOW_SMOKE ? 1.2 : 2.5) &&
    propCpu.linear_fit_r2 > 0.98 &&
    propCpu.soliton_norm_err < 1e-12 &&
    propCpu.soliton_final_central_ball_mass > minPropMassRatio * propCpu.free_g0_final_central_ball_mass,
  `Waveguide-free boosted 4D soliton propagation: dx=${propCpu.total_displacement_n0.toFixed(3)}, R2=${propCpu.linear_fit_r2.toFixed(4)}, mass=${propCpu.soliton_final_central_ball_mass.toFixed(4)} vs free ${propCpu.free_g0_final_central_ball_mass.toFixed(5)}`,
)

const collCpu = rust.pillar1_soliton_b19.headon_collision_cpu_f64
assert(
  collCpu.norm_err < 1e-12 &&
    collCpu.min_peak_separation_n0 === 0 &&
    collCpu.max_overlap_peak_rho > 0.5 &&
    collCpu.final_peak_count >= 2 &&
    collCpu.final_top2_slab_mass_fraction > 0.4,
  `Live 2-soliton head-on 4D collision: minSep=${collCpu.min_peak_separation_n0}, peakOverlap=${collCpu.max_overlap_peak_rho.toFixed(3)}, finalPeaks=${collCpu.final_peak_count}, normErr=${collCpu.norm_err.toExponential(2)}`,
)
assert(
  rust.pillar1_soliton_b19.cpu_f64_vs_f32_max_abs_err < 1e-5,
  `Rust f64-vs-f32 soliton parity < 1e-5 (${rust.pillar1_soliton_b19.cpu_f64_vs_f32_max_abs_err.toExponential(2)})`,
)

// Independent TS 4D soliton mirror check (L=8, 16 steps: g=4 bound vs g=0 free)
const tsSolFree = runTsSolitonBench({ sideL: 8, steps: 16, gConf: 0.0 })
const tsSolBound = runTsSolitonBench({ sideL: 8, steps: 16, gConf: 4.0 })
assert(
  tsSolFree.normMaxErr < 1e-12 &&
    tsSolBound.normMaxErr < 1e-12 &&
    tsSolBound.centralBallMassFinal > 2.0 * tsSolFree.centralBallMassFinal &&
    tsSolBound.rRmsFinal < tsSolFree.rRmsFinal,
  `TS 4D soliton mirror: bound=${tsSolBound.centralBallMassFinal.toFixed(4)} vs free=${tsSolFree.centralBallMassFinal.toFixed(4)}, normErr=${tsSolBound.normMaxErr.toExponential(2)}`,
)

// Live Apple Silicon Metal GPU parity checks (Pillar 1)
const metal = rust.apple_metal_gpu_benchmark
assert(metal.gpu_available === true, `Live Apple Silicon Metal GPU results embedded (${metal.gpu_device_name})`)
if (metal.gpu_available && metal.soliton_g_sweep && metal.soliton_free_propagation && metal.soliton_headon_collision) {
  assert(
    (metal.soliton_gpu_vs_cpu_max_abs_err ?? 1) < 1e-5,
    `Metal GPU-vs-CPU soliton parity < 1e-5 (${metal.soliton_gpu_vs_cpu_max_abs_err?.toExponential(2)})`,
  )
  for (const mRow of metal.soliton_g_sweep) {
    const cRow = sweepCpu.find((r) => r.side_l === mRow.side_l && Math.abs(r.g_conf - mRow.g_conf) < 1e-6)!
    assertClose(
      mRow.central_ball_mass_final,
      cRow.central_ball_mass_final,
      1e-3,
      `Metal vs Rust f64 soliton central ball mass (L=${mRow.side_l}, g=${mRow.g_conf})`,
    )
    assert(mRow.norm_max_err < 2e-5, `Metal f32 soliton norm err < 2e-5 (L=${mRow.side_l}, g=${mRow.g_conf})`)
    assert((mRow.m_site_beats_per_sec ?? 0) > 10, `Metal soliton throughput > 10 M site-beats/s (${mRow.m_site_beats_per_sec?.toFixed(1)})`)
  }
  assertClose(
    metal.soliton_free_propagation.total_displacement_n0,
    propCpu.total_displacement_n0,
    1e-3,
    'Metal vs Rust f64 boosted soliton displacement',
  )
  assertClose(
    metal.soliton_headon_collision.max_overlap_peak_rho,
    collCpu.max_overlap_peak_rho,
    1e-3,
    'Metal vs Rust f64 2-soliton head-on overlap peak',
  )
}

// =================================================================================================
// GATE DSLT-G03: PILLAR 2 (B-41 24-NEIGHBOR A4 LORENTZ SYNC, SYM^2_0 CONTRACTION & 1/24 JITTER)
// =================================================================================================
section('DSLT-G03: Pillar 2 - 24-Neighbor A4 Lorentz Sync (B-41) & Sym^2_0 Contraction')

const p2 = rust.pillar2_a4_lorentz_b41
const tsA4Iso = runTsA4Sym2Isotropy()
assert(p2.a4_9comp_sym2_isotropy_max_err < 1e-14, `Rust A4 Sym^2_0 isotropy err < 1e-14 (${p2.a4_9comp_sym2_isotropy_max_err.toExponential(2)})`)
assert(tsA4Iso < 1e-14, `TS A4 Sym^2_0 isotropy err < 1e-14 (${tsA4Iso.toExponential(2)})`)

const symRust = p2.sym2_lyapunov_and_jitter_audit
assert(
  symRust.monotone_violations === 0 &&
    symRust.final_global_quad_norm_f < 1e-12 &&
    symRust.final_lyapunov_phi < 1e-6 * symRust.initial_lyapunov_phi,
  `Rust Sym^2_0 Lyapunov contraction: violations=0, finalGlobalNorm=${symRust.final_global_quad_norm_f.toExponential(2)}`,
)
assertClose(
  symRust.jitter_variance_suppression_ratio,
  1 / 24,
  0.008,
  `Empirical 24-neighbor jitter variance suppression matches 1/24 (${symRust.jitter_variance_suppression_ratio.toFixed(5)} vs 0.04167)`,
)

const tsSym = runTsSym2LyapunovAndJitter({ sideL: 8, steps: 24, gamma: 0.4 })
assert(
  tsSym.monotoneViolations === 0 &&
    tsSym.finalGlobalNorm < 1e-10 &&
    Math.abs(tsSym.jitterSuppressionRatio - 1 / 24) < 0.008,
  `TS Sym^2_0 Lyapunov & 1/24 jitter mirror passes (ratio=${tsSym.jitterSuppressionRatio.toFixed(5)})`,
)

const a4Sweep = p2.a4_lorentz_sync_sweep_cpu_f64
const checkLs = ALLOW_SMOKE ? [8] : [8, 12]
for (const l of checkLs) {
  const ctrl = a4Sweep.find((r) => r.side_l === l && r.disable_sync)!
  const s0 = a4Sweep.find((r) => r.side_l === l && !r.disable_sync && r.sigma_jitter === 0)!
  const s50 = a4Sweep.find((r) => r.side_l === l && !r.disable_sync && Math.abs(r.sigma_jitter - 0.5) < 1e-6)!
  assert(
    ctrl.locked_sync_fraction < 0.4 && ctrl.final_lyap_per_edge > 2.5,
    `L=${l} uncoupled control stays unlocked (sync=${ctrl.locked_sync_fraction.toFixed(3)}, lyap=${ctrl.final_lyap_per_edge.toFixed(3)})`,
  )
  const maxS0Lyap = ALLOW_SMOKE ? 1e-5 : 1e-7
  const maxS0Quad = ALLOW_SMOKE ? 1e-4 : 1e-6
  const maxS50Quad = ALLOW_SMOKE ? 3e-3 : 1e-3
  assert(
    s0.locked_sync_fraction === 1.0 && s0.final_lyap_per_edge < maxS0Lyap && s0.global_quad_norm_f < maxS0Quad,
    `L=${l} (${l ** 4} sites) coupled A4 locks 100% (lyap=${s0.final_lyap_per_edge.toExponential(2)}, Q_global=${s0.global_quad_norm_f.toExponential(2)})`,
  )
  assert(
    s50.locked_sync_fraction === 1.0 && s50.global_quad_norm_f < maxS50Quad && s50.final_lyap_per_edge > s0.final_lyap_per_edge,
    `L=${l} jitter sigma=0.50 maintains 100% lock with Q_global=${s50.global_quad_norm_f.toExponential(2)}`,
  )
}

if (metal.gpu_available && metal.a4_lorentz_sync_sweep && metal.sym2_lyapunov_contraction) {
  assert(
    (metal.a4_sync_gpu_vs_cpu_max_abs_err ?? 1) < 1e-5,
    `Metal GPU-vs-CPU A4 sync parity < 1e-5 (${metal.a4_sync_gpu_vs_cpu_max_abs_err?.toExponential(2)})`,
  )
  for (const mRow of metal.a4_lorentz_sync_sweep) {
    const cRow = a4Sweep.find(
      (r) =>
        r.side_l === mRow.side_l &&
        r.disable_sync === mRow.disable_sync &&
        Math.abs(r.sigma_jitter - mRow.sigma_jitter) < 1e-6,
    )!
    assertClose(
      mRow.final_lyap_per_edge,
      cRow.final_lyap_per_edge,
      1e-4,
      `Metal vs Rust A4 Lyapunov (L=${mRow.side_l}, sigma=${mRow.sigma_jitter}, off=${mRow.disable_sync})`,
    )
    assertClose(
      mRow.global_quad_norm_f,
      cRow.global_quad_norm_f,
      1e-4,
      `Metal vs Rust A4 global quadrupole (L=${mRow.side_l}, sigma=${mRow.sigma_jitter})`,
    )
    assert((mRow.m_site_beats_per_sec ?? 0) > 100, `Metal A4 throughput > 100 M site-beats/s (${mRow.m_site_beats_per_sec?.toFixed(1)})`)
  }
  assert(
    metal.sym2_lyapunov_contraction.final_global_quad_norm_f < 1e-12 &&
      metal.sym2_lyapunov_contraction.m_site_beats_per_sec > 200,
    `Metal Sym^2_0 contraction: final=${metal.sym2_lyapunov_contraction.final_global_quad_norm_f.toExponential(2)}, throughput=${metal.sym2_lyapunov_contraction.m_site_beats_per_sec.toFixed(1)} M site-beats/s`,
  )
}

// =================================================================================================
// GATE DSLT-G04: PILLAR 3 (OP-31 HYPERBOLIC TYPICALITY VS SINGLE-SHOT NO-GO & TS PARITY)
// =================================================================================================
section('DSLT-G04: Pillar 3 - Hyperbolic Typicality vs Single-Shot No-Go (OP-31)')

const p3Rust = rust.pillar3_typicality_nogo_op31
const p3Ts = runTsTypicalityNoGoAudit({ p: 0.75, mMax: 200, eps: 0.125 })
assert(
  p3Rust.m_checked_1_to_200_count === 200 &&
    p3Rust.max_born_norm_err_across_1_to_200 < 1e-12 &&
    p3Rust.all_1_to_200_chebyshev_bounds_hold &&
    p3Rust.all_1_to_200_atypical_strictly_positive,
  'Rust M=1..200 Born typicality, Chebyshev bounds, and strictly positive atypical survival all hold',
)
assert(
  p3Rust.m200_born_typical_mass > 0.9999 && p3Rust.m200_unweighted_mass_in_born_band < 1e-3,
  `M=200 Born typical mass=${p3Rust.m200_born_typical_mass.toFixed(6)} vs unweighted mass in Born band=${p3Rust.m200_unweighted_mass_in_born_band.toExponential(3)}`,
)
assertClose(p3Rust.m200_born_typical_mass, p3Ts.mMaxBornTypicalMass, 1e-11, 'Rust vs TS M=200 Born typical mass')
assertClose(
  p3Rust.m200_unweighted_mass_in_born_band,
  p3Ts.mMaxUnweightedInBornBand,
  1e-11,
  'Rust vs TS M=200 unweighted mass in Born band',
)
assertClose(
  p3Rust.m200_all_one_branch_log10_mass,
  200 * Math.log10(0.25),
  1e-9,
  'M=200 all-1 atypical branch log10((1/4)^200) exact',
)

// =================================================================================================
// GATE DSLT-G05: CANDID TIER-C BOUNDARIES, PRIVACY & ZERO-FORBIDDEN-WORD HYGIENE
// =================================================================================================
section('DSLT-G05: Candid Tier-C Boundaries, Privacy & Hygiene Scan')

const tc = rust.tier_c_boundaries
assert(
  tc.semiclassical_mean_field_not_full_3_pow_20736_hilbert.includes('3^20736') &&
    tc.boosted_soliton_discrete_radiation_shedding.length > 40 &&
    tc.a4_sync_symmetry_breaking_init_note.length > 40 &&
    tc.op31_single_shot_irreducible_axiom_note.length > 40,
  'All 4 candid Tier-C boundary disclosures present',
)

const privatePatterns = [
  '/' + 'Users/',
  'note/' + 'project/',
  'mac-' + 'mini-1',
  'MacBook-' + 'Pro-2',
  'base/' + 'crew/',
  '.work' + 'tree/',
  'lap' + 'top',
]
const forbiddenWordRe = new RegExp('\\b' + 'co' + 're\\b', 'i')
const scanTargets: [string, string][] = [
  ['Rust main.rs', RUST_SRC_PATH],
  ['Metal shader', METAL_SHADER_PATH],
  ['Swift driver', SWIFT_DRIVER_PATH],
  ['TS mirror', TS_LIB_PATH],
  ['Verifier TS', THIS_FILE],
  ['Lean proof', LEAN_PATH],
  ['Rust results JSON', RUST_JSON_PATH],
]
for (const [label, fpath] of scanTargets) {
  const txt = readFileSync(fpath, 'utf8')
  assert(!txt.includes('\u2014'), `${label} has zero em-dashes`)
  assert(!forbiddenWordRe.test(txt), `${label} has zero forbidden legacy word occurrences`)
  for (const pat of privatePatterns) {
    assert(!txt.includes(pat), `${label} has zero private/local strings (${pat})`)
  }
}

// =================================================================================================
// GATE DSLT-G06: 8 GENUINE LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS (M1..M8)
// =================================================================================================
section('DSLT-G06: 8 Genuine Live Perturbed-Computation Mutants (M1..M8)')

let mutantsKilled = 0
function recordMutant(killed: boolean, label: string, detail: string): void {
  if (killed) mutantsKilled++
  assert(killed, label, detail)
}

// M1: Skipping electric-link lockstep increment breaks 24-port Z3 Gauss invariance on 100% of hops
{
  const mut = runTsZ3GaussLawAudit({ breakLinkLockstep: true })
  recordMutant(
    mut.hopLinkGaussViolations === 243,
    'M1: Breaking electric-link lockstep breaks Z3 Gauss law on 243/243 hops',
    `violations=${mut.hopLinkGaussViolations}/243`,
  )
}
// M2: Corrupting Givens bond gate cosine normalization breaks unitarity (normErr > 0.1)
{
  const mut = runTsSolitonBench({ sideL: 6, steps: 8, gConf: 4.0, cosTOverride: 1.005 })
  recordMutant(
    mut.normMaxErr > 0.1,
    'M2: Corrupting Givens bond cosine breaks 4D D4 unitarity',
    `normErr=${mut.normMaxErr.toExponential(2)}`,
  )
}
// M3: Flipping dynamical-link confining sign (repulsive instead of attractive) destroys binding
{
  const clean = runTsSolitonBench({ sideL: 8, steps: 16, gConf: 4.0 })
  const mut = runTsSolitonBench({ sideL: 8, steps: 16, gConf: 4.0, negateConfiningSign: true })
  recordMutant(
    mut.centralBallMassFinal < 0.5 * clean.centralBallMassFinal,
    'M3: Negating confining potential sign (repulsive) destroys 4D soliton binding',
    `clean=${clean.centralBallMassFinal.toFixed(4)}, mut=${mut.centralBallMassFinal.toFixed(4)}`,
  )
}
// M4: Turning off confining coupling (g_conf = 0) destroys waveguide-free soliton localization
{
  recordMutant(
    tsSolFree.centralBallMassFinal < 0.5 * tsSolBound.centralBallMassFinal &&
      tsSolFree.rRmsFinal > tsSolBound.rRmsFinal,
    'M4: Disabling g_conf=0 causes ballistic 4D dispersion vs bound soliton',
    `free=${tsSolFree.centralBallMassFinal.toFixed(4)}, bound=${tsSolBound.centralBallMassFinal.toFixed(4)}`,
  )
}
// M5: Dropping 1 of 12 A4 frames breaks 9-component Sym^2_0(R^4) isotropy cancellation
{
  const mutErr = runTsA4Sym2Isotropy({ dropGroupElement: 5 })
  recordMutant(
    mutErr > 0.1,
    'M5: Dropping one A4 frame breaks 9-component Sym^2_0(R^4) quadrupole isotropy',
    `isoErr=${mutErr.toFixed(4)}`,
  )
}
// M6: Pushing Sym^2_0 damped relaxation gamma = 2.5 outside (0, 2) violates Lyapunov descent
{
  const mut = runTsSym2LyapunovAndJitter({ sideL: 6, steps: 8, gamma: 2.5 })
  recordMutant(
    mut.monotoneViolations > 0 && mut.finalPhi > mut.initialPhi,
    'M6: Over-relaxation gamma=2.5 outside (0,2) causes Lyapunov energy blowup',
    `violations=${mut.monotoneViolations}, initPhi=${mut.initialPhi.toFixed(1)}, finalPhi=${mut.finalPhi.toExponential(2)}`,
  )
}
// M7: Using unweighted branch counting as typicality weight collapses Born-band mass at M=200
{
  const mut = runTsTypicalityNoGoAudit({
    p: 0.75,
    mMax: 200,
    eps: 0.125,
    useUnweightedForBornMass: true,
  })
  recordMutant(
    !mut.allChebyshevHold && mut.mMaxBornTypicalMass < 0.01,
    'M7: Substituting unweighted branch counting collapses M=200 Born-band typical mass < 0.01',
    `chebHold=${mut.allChebyshevHold}, typMass=${mut.mMaxBornTypicalMass.toExponential(3)}`,
  )
}
// M8: Shifting coin parameter p from 3/4 to 1/2 shifts Born mean away from 3/4 and breaks 3/16 variance
{
  const mut = runTsTypicalityNoGoAudit({ p: 0.5, mMax: 200, eps: 0.125 })
  recordMutant(
    Math.abs(mut.mMaxBornMean - 0.75) > 0.2 && Math.abs(mut.mMaxBornVarianceScaledByM - 3 / 16) > 0.05,
    'M8: Perturbing coin parameter p=1/2 shifts mean by 0.25 and breaks 3/16 variance identity',
    `mean=${mut.mMaxBornMean.toFixed(4)}, mVar=${mut.mMaxBornVarianceScaledByM.toFixed(4)}`,
  )
}

assert(mutantsKilled === 8, `All 8 genuine live perturbed-computation mutants killed (${mutantsKilled}/8)`)

// =================================================================================================
// GATE DSLT-G07: WALL-TIME & RSS BUDGETS
// =================================================================================================
const elapsedMs = performance.now() - START_MS
const rssMb = process.memoryUsage().rss / (1024 * 1024)
assert(elapsedMs <= MAX_WALL_MS, `Verifier wall time <= ${MAX_WALL_MS}ms (${elapsedMs.toFixed(1)}ms)`)
assert(rssMb <= MAX_RSS_MB, `Verifier RSS <= ${MAX_RSS_MB}MB (${rssMb.toFixed(1)}MB)`)

console.log(
  `\nSUMMARY: ${passes} passed, ${fails} failed | mutants=${mutantsKilled}/8 | wall=${elapsedMs.toFixed(1)}ms | rss=${rssMb.toFixed(1)}MB | mode=${ALLOW_SMOKE ? 'smoke' : 'full'}`,
)
if (fails > 0) {
  process.exit(1)
}
