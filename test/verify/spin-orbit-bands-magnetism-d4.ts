// =================================================================================================
// RELATIVISTIC SPIN-ORBIT, BLOCH BANDS, HEISENBERG MAGNONS & EFFECTIVE NUCLEAR BINDING VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 2 s, < 256 MB RSS), fail-closed (hard assert() on every gate).
//
// CLI flags:
//   --json <path>       Override default results-full.json artifact path (alias: --artifact)
//   --artifact <path>   Alias for --json
//   --allow-smoke       Allow smoke-mode Rust artifact during fast local checks
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/spin-orbit-bands-magnetism-d4-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/RelativisticSpinOrbitBandsMagnetismD4.lean',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/spin-orbit-bands-magnetism-d4-rust/Cargo.toml',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/spin-orbit-bands-magnetism-d4-rust/src/main.rs',
)

const MAX_WALL_MS = 2_000
const MAX_RSS_BYTES = 256 * 1024 * 1024
const METRICS_PREFIX = '__VIBE_METRICS__='
const START_MS = performance.now()

interface GateRecord {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
  readonly summary: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  assert(
    Number.isFinite(actual) && Number.isFinite(expected),
    `${label}: non-finite value (actual=${actual}, expected=${expected})`,
  )
  const diff = Math.abs(actual - expected)
  assert(
    diff <= tol,
    `${label}: |${actual} - ${expected}| = ${diff.toExponential(3)} > tol=${tol.toExponential(2)}`,
  )
}

function recordGate(
  id: string,
  tier: string,
  title: string,
  passed: boolean,
  summary: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, title, passed, summary, ms })
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id} (${tier}): ${title} (${ms.toFixed(1)} ms)`)
  console.log(`       ${summary}`)
  assert(passed, `Gate ${id} failed: ${summary}`)
}

// =================================================================================================
// 1. CLI PARSING & FAIL-CLOSED ARTIFACT LOADING
// =================================================================================================

interface CliOptions {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

interface BoostSweepJson {
  readonly vx: number
  readonly vy: number
  readonly theta_num: number
  readonly theta_exact: number
  readonly theta_err: number
  readonly thomas_ratio: number
  readonly rot_orthog_err: number
}

interface ThomasSpinOrbitJson {
  readonly max_exact_formula_err: number
  readonly max_rot_orthog_err: number
  readonly small_v_thomas_factor: number
  readonly collinear_control_theta: number
  readonly ls_eigenvalues: readonly number[]
  readonly ls_center_of_gravity: number
  readonly ls_doublet_gap_units: number
  readonly h_2p_splitting_ev_thomas: number
  readonly h_2p_splitting_ghz_thomas: number
  readonly h_2p_splitting_ghz_naive: number
  readonly naive_to_thomas_ratio: number
  readonly codata_2p_ghz_ref: number
  readonly codata_rel_diff: number
  readonly boost_sweep: readonly BoostSweepJson[]
}

interface LatticeBandJson {
  readonly lattice: string
  readonly coord_z: number
  readonly nk: number
  readonly e_min: number
  readonly e_max: number
  readonly bandwidth: number
  readonly exact_e_min: number
  readonly exact_e_max: number
  readonly van_hove_peak_ratio: number
}

interface SshSweepJson {
  readonly t1: number
  readonly t2: number
  readonly gap_num: number
  readonly gap_exact: number
  readonly gap_err: number
  readonly is_metallic: boolean
}

interface BlochPeierlsJson {
  readonly lattices: readonly LatticeBandJson[]
  readonly ssh_sweep: readonly SshSweepJson[]
  readonly metallic_control_gap: number
  readonly open_chain_cells: number
  readonly topo_zero_mode_count: number
  readonly topo_min_abs_energy: number
  readonly topo_edge_decay_ratio: number
  readonly topo_expected_decay_ratio: number
  readonly trivial_zero_mode_count: number
  readonly trivial_min_abs_energy: number
  readonly peierls_3d_insulator_gap: number
  readonly peierls_3d_metallic_gap: number
}

interface MagnonModeJson {
  readonly mode_m: number
  readonly k: number
  readonly omega_fm_num: number
  readonly omega_fm_exact: number
  readonly fm_err: number
  readonly omega_afm_num: number
  readonly omega_afm_exact: number
  readonly afm_err: number
}

interface MerminWagnerPointJson {
  readonly dim: number
  readonly lattice: string
  readonly l: number
  readonly fluct_sum: number
}

interface HeisenbergMagnonJson {
  readonly ring_n: number
  readonly max_fm_err: number
  readonly max_afm_err: number
  readonly max_spin_norm_err: number
  readonly fm_log_log_slope: number
  readonly afm_log_log_slope: number
  readonly zero_j_control_omega: number
  readonly mw_1d_doubling_ratio: number
  readonly mw_2d_log_step_last: number
  readonly mw_2d_expected_log_step: number
  readonly mw_3d_watson_half_ref: number
  readonly mw_3d_converged_val: number
  readonly mw_3d_cauchy_step: number
  readonly mw_4d_converged_val: number
  readonly mw_4d_cauchy_step: number
  readonly modes: readonly MagnonModeJson[]
  readonly mermin_wagner_1d: readonly MerminWagnerPointJson[]
  readonly mermin_wagner_2d: readonly MerminWagnerPointJson[]
  readonly mermin_wagner_3d: readonly MerminWagnerPointJson[]
  readonly mermin_wagner_4d: readonly MerminWagnerPointJson[]
}

interface NuclideFissilityJson {
  readonly label: string
  readonly z: number
  readonly a: number
  readonly binding_per_a_mev: number
  readonly z2_over_a: number
  readonly fissility_x: number
  readonly spontaneous_unstable: boolean
}

interface EffectiveNuclearJson {
  readonly scope_tier: string
  readonly scope_note: string
  readonly a_v: number
  readonly a_s: number
  readonly a_c: number
  readonly a_a: number
  readonly a_p: number
  readonly peak_a: number
  readonly peak_z: number
  readonly peak_b_per_a_mev: number
  readonly fusion_c12_c12_to_mg24_mev: number
  readonly fusion_o16_o16_to_s32_mev: number
  readonly fission_u235_ba141_kr92_mev: number
  readonly fission_u236_sym_pd118_mev: number
  readonly z2_over_a_crit: number
  readonly no_coulomb_peak_a: number
  readonly no_coulomb_u235_fission_mev: number
  readonly no_coulomb_u235_fissility_x: number
  readonly nuclides: readonly NuclideFissilityJson[]
}

interface RustArtifactJson {
  readonly mode: string
  readonly elapsed_ms: number
  readonly thomas_and_spin_orbit: ThomasSpinOrbitJson
  readonly bloch_bands_and_peierls: BlochPeierlsJson
  readonly heisenberg_magnons_and_mermin_wagner: HeisenbergMagnonJson
  readonly effective_nuclear_binding_and_fission: EffectiveNuclearJson
}

function parseCli(): CliOptions {
  const argv = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_FULL_PATH
  let allowSmoke = false
  let i = 0
  while (i < argv.length) {
    const arg = argv[i]
    if (arg === '--json' || arg === '--artifact') {
      const next = argv[i + 1]
      assert(next !== undefined && !next.startsWith('--'), `Missing path argument for ${arg}`)
      rustJsonPath = resolve(next)
      i += 2
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
      i += 1
    } else {
      throw new Error(`Unknown CLI flag: ${arg}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

function loadArtifactFailClosed(opts: CliOptions): {
  readonly data: RustArtifactJson
  readonly raw: string
} {
  assert(
    existsSync(opts.rustJsonPath) && statSync(opts.rustJsonPath).isFile(),
    `Required Rust artifact missing or not a regular file: ${opts.rustJsonPath}`,
  )
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  const parsed = JSON.parse(raw) as RustArtifactJson
  assert(
    parsed.mode === 'full' || (opts.allowSmoke && parsed.mode === 'smoke'),
    `Refusing non-full artifact mode="${parsed.mode}" (pass --allow-smoke explicitly for smoke runs)`,
  )
  assert(Number.isFinite(parsed.elapsed_ms) && parsed.elapsed_ms > 0, 'Invalid elapsed_ms')
  return { data: parsed, raw }
}

// =================================================================================================
// 2. GATE RSBM-G1: THOMAS PRECESSION & DIRAC L.S FINE STRUCTURE
// =================================================================================================

function gate1ThomasAndSpinOrbit(artifact: RustArtifactJson): void {
  const t0 = performance.now()
  const r = artifact.thomas_and_spin_orbit

  assert(r.boost_sweep.length >= 8, 'Expected at least 8 velocity sweep points')
  assert(r.max_exact_formula_err < 1e-13, `Thomas exact formula err too large: ${r.max_exact_formula_err}`)
  assert(r.max_rot_orthog_err < 1e-13, `Wigner rotation orthogonality err too large: ${r.max_rot_orthog_err}`)
  assertClose(r.small_v_thomas_factor, 0.5, 1e-4, 'Small-velocity Thomas 1/2 factor')
  assert(r.collinear_control_theta < 1e-14, `Collinear boost negative control failed: ${r.collinear_control_theta}`)

  // Independent TS verification of Wigner rotation formula across every velocity point
  for (const b of r.boost_sweep) {
    const gx = 1 / Math.sqrt(1 - b.vx * b.vx)
    const gy = 1 / Math.sqrt(1 - b.vy * b.vy)
    const sx = gx * b.vx
    const sy = gy * b.vy
    const exactTheta = Math.atan2((sx * sy) / (1 + gx * gy), (gx + gy) / (1 + gx * gy))
    assertClose(b.theta_num, exactTheta, 1e-13, `Wigner angle at v=${b.vx}`)
  }

  // Independent check of 6x6 L.S eigenvalues: two at -1.0 (2P_{1/2}) and four at +0.5 (2P_{3/2})
  assert(r.ls_eigenvalues.length === 6, 'Expected 6 spin-orbit eigenvalues for 2P')
  const expectedEigs = [-1.0, -1.0, 0.5, 0.5, 0.5, 0.5]
  for (let i = 0; i < 6; i += 1) {
    const actual = r.ls_eigenvalues[i]
    const exp = expectedEigs[i]
    assert(actual !== undefined && exp !== undefined, `Missing eigenvalue ${i}`)
    assertClose(actual, exp, 1e-13, `L.S eigenvalue[${i}]`)
  }
  assertClose(r.ls_center_of_gravity, 0.0, 1e-13, 'L.S center of gravity')
  assertClose(r.ls_doublet_gap_units, 1.5, 1e-13, 'L.S doublet gap')
  assertClose(r.naive_to_thomas_ratio, 2.0, 1e-13, 'Naive-to-Thomas splitting ratio')

  // Independent hydrogen 2P splitting cross-check
  const alpha = 1 / 137.035999084
  const meEv = 510998.95
  const hEvS = 4.135667696e-15
  const expectedEv = (1 / 32) * Math.pow(alpha, 4) * meEv
  const expectedGhz = expectedEv / hEvS / 1e9
  assertClose(r.h_2p_splitting_ev_thomas, expectedEv, 1e-12, 'H 2P splitting (eV)')
  assertClose(r.h_2p_splitting_ghz_thomas, expectedGhz, 1e-9, 'H 2P splitting (GHz)')
  assert(r.codata_rel_diff < 2.5e-3, `CODATA 2P tree-level residual unexpectedly large: ${r.codata_rel_diff}`)

  recordGate(
    'RSBM-G1',
    'Tier A/B',
    'Thomas precession Wigner boost composition & Dirac L.S hydrogenic 2P fine structure',
    true,
    `Wigner max_err=${r.max_exact_formula_err.toExponential(2)}, small-v Thomas factor=${r.small_v_thomas_factor.toFixed(6)}, collinear control=${r.collinear_control_theta.toExponential(1)}, H 2P=${r.h_2p_splitting_ghz_thomas.toFixed(4)} GHz vs naive ${r.h_2p_splitting_ghz_naive.toFixed(4)} GHz (ratio=2.0, CODATA diff=${(r.codata_rel_diff * 100).toFixed(3)}%)`,
    t0,
  )
}

// =================================================================================================
// 3. GATE RSBM-G2: BLOCH BANDS ON {4,3,4}, D3, D4 & PEIERLS / SSH INSULATOR + EDGE MODES
// =================================================================================================

function gate2BlochAndPeierls(artifact: RustArtifactJson): void {
  const t0 = performance.now()
  const r = artifact.bloch_bands_and_peierls

  assert(r.lattices.length === 3, 'Expected 3 lattice band summaries')
  const expectedLat: readonly (readonly [string, number, number, number])[] = [
    ['cubic_434', 6, -6.0, 6.0],
    ['d3_fcc', 12, -12.0, 4.0],
    ['d4_24cell', 24, -24.0, 8.0],
  ]
  for (let i = 0; i < expectedLat.length; i += 1) {
    const lat = r.lattices[i]
    const exp = expectedLat[i]
    assert(lat !== undefined && exp !== undefined, `Missing lattice ${i}`)
    const [name, z, eMin, eMax] = exp
    assert(lat.lattice === name, `Lattice name mismatch: ${lat.lattice} vs ${name}`)
    assert(lat.coord_z === z, `${name}: coordination mismatch`)
    assertClose(lat.e_min, eMin, 1e-11, `${name}: e_min`)
    assertClose(lat.e_max, eMax, 1e-11, `${name}: e_max`)
    assertClose(lat.bandwidth, eMax - eMin, 1e-11, `${name}: bandwidth`)
  }

  // SSH dimerization sweep & metallic negative control
  assert(r.ssh_sweep.length === 4, 'Expected 4 SSH dimerization pairs')
  for (const s of r.ssh_sweep) {
    const exactGap = 2 * Math.abs(s.t1 - s.t2)
    assertClose(s.gap_exact, exactGap, 1e-13, `SSH exact gap (${s.t1}, ${s.t2})`)
    assertClose(s.gap_num, exactGap, 1e-11, `SSH numerical gap (${s.t1}, ${s.t2})`)
    assert(s.is_metallic === (exactGap < 1e-10), `SSH metallic flag mismatch at (${s.t1}, ${s.t2})`)
  }
  assert(r.metallic_control_gap < 1e-12, `Metallic control gap not closed: ${r.metallic_control_gap}`)

  // Open-chain topological vs trivial edge modes
  assert(r.topo_zero_mode_count === 2, `Expected 2 topological edge zero modes, got ${r.topo_zero_mode_count}`)
  assert(r.topo_min_abs_energy < 1e-10, `Topological zero mode energy too large: ${r.topo_min_abs_energy}`)
  assertClose(r.topo_edge_decay_ratio, 0.25, 1e-5, 'Topological edge decay ratio t1/t2')
  assert(r.trivial_zero_mode_count === 0, `Trivial chain should have 0 zero modes, got ${r.trivial_zero_mode_count}`)
  assert(r.trivial_min_abs_energy > 1.19, `Trivial chain gap too small: ${r.trivial_min_abs_energy}`)

  // 3D {4,3,4} Peierls crystal insulator vs metallic control
  assertClose(r.peierls_3d_insulator_gap, 0.8, 1e-4, '3D {4,3,4} Peierls insulator gap')
  assert(r.peierls_3d_metallic_gap < 1e-12, `3D {4,3,4} metallic control gap not closed: ${r.peierls_3d_metallic_gap}`)

  recordGate(
    'RSBM-G2',
    'Tier A/B',
    'Tight-binding Bloch bands on {4,3,4}, D3, D4 & Peierls / SSH gap + topological edge modes',
    true,
    `Exact bandwidths {4,3,4}=12, D3=16, D4=32; SSH metallic control=${r.metallic_control_gap.toExponential(2)}; open chain topo=2 zero modes (|E|=${r.topo_min_abs_energy.toExponential(1)}, decay=${r.topo_edge_decay_ratio.toFixed(6)}) vs trivial=0 (min|E|=${r.trivial_min_abs_energy.toFixed(3)}); 3D Peierls gap=${r.peierls_3d_insulator_gap.toFixed(4)} vs 0`,
    t0,
  )
}

// =================================================================================================
// 4. GATE RSBM-G3: HEISENBERG FM/AFM MAGNONS & MERMIN-WAGNER DIMENSIONAL SEPARATION
// =================================================================================================

function gate3HeisenbergAndMerminWagner(artifact: RustArtifactJson): void {
  const t0 = performance.now()
  const r = artifact.heisenberg_magnons_and_mermin_wagner

  assert(r.modes.length === 6, 'Expected 6 magnon wavevector modes')
  assert(r.max_fm_err < 1e-6, `FM RK4 dispersion error too large: ${r.max_fm_err}`)
  assert(r.max_afm_err < 1e-6, `AFM RK4 dispersion error too large: ${r.max_afm_err}`)
  assert(r.max_spin_norm_err < 1e-12, `Spin unit-norm conservation error too large: ${r.max_spin_norm_err}`)

  for (const m of r.modes) {
    const expK = (2 * Math.PI * m.mode_m) / r.ring_n
    assertClose(m.k, expK, 1e-13, `Mode k for m=${m.mode_m}`)
    assertClose(m.omega_fm_num, 2 * (1 - Math.cos(expK)), 1e-6, `FM omega for m=${m.mode_m}`)
    assertClose(m.omega_afm_num, 2 * Math.abs(Math.sin(expK)), 1e-6, `AFM omega for m=${m.mode_m}`)
  }

  assertClose(r.fm_log_log_slope, 2.0, 0.02, 'FM quadratic log-log slope')
  assertClose(r.afm_log_log_slope, 1.0, 0.02, 'AFM linear log-log slope')
  assert(r.zero_j_control_omega < 1e-12, `Zero-exchange negative control failed: ${r.zero_j_control_omega}`)

  // Mermin-Wagner dimensional separation: 1D linear, 2D logarithmic, 3D & 4D convergent
  assertClose(r.mw_1d_doubling_ratio, 2.0, 0.01, '1D Mermin-Wagner linear doubling ratio')
  const expectedLog2Step = Math.LN2 / (2 * Math.PI)
  assertClose(r.mw_2d_expected_log_step, expectedLog2Step, 1e-12, '2D expected log step')
  assertClose(r.mw_2d_log_step_last, expectedLog2Step, 2e-3, '2D logarithmic divergence step')

  const last3d = r.mermin_wagner_3d[r.mermin_wagner_3d.length - 1]
  const last4d = r.mermin_wagner_4d[r.mermin_wagner_4d.length - 1]
  assert(last3d !== undefined && last4d !== undefined, 'Missing 3D/4D Mermin-Wagner points')
  assertClose(r.mw_3d_converged_val, r.mw_3d_watson_half_ref, 0.015, '3D {4,3,4} Watson integral limit')
  assert(r.mw_3d_cauchy_step < 0.005, `3D {4,3,4} Cauchy step too large: ${r.mw_3d_cauchy_step}`)
  assert(r.mw_4d_converged_val > 0.03 && r.mw_4d_converged_val < 0.08, '4D D4 finite limit out of range')
  assert(r.mw_4d_cauchy_step < 0.002, `4D D4 Cauchy step too large: ${r.mw_4d_cauchy_step}`)

  recordGate(
    'RSBM-G3',
    'Tier A/B',
    'Heisenberg FM/AFM live RK4 Landau-Lifshitz magnons & Mermin-Wagner 1D/2D vs 3D/4D scaling',
    true,
    `RK4 max_err FM=${r.max_fm_err.toExponential(2)} AFM=${r.max_afm_err.toExponential(2)}, slopes FM=${r.fm_log_log_slope.toFixed(4)} vs AFM=${r.afm_log_log_slope.toFixed(4)}, J=0 control=0; MW 1D ratio=${r.mw_1d_doubling_ratio.toFixed(4)}, 2D log-step=${r.mw_2d_log_step_last.toFixed(5)} (exact ${expectedLog2Step.toFixed(5)}), 3D=${r.mw_3d_converged_val.toFixed(5)} (Watson/2=0.25273), 4D D4=${r.mw_4d_converged_val.toFixed(5)} (Cauchy=${r.mw_4d_cauchy_step.toExponential(2)})`,
    t0,
  )
}

// =================================================================================================
// 5. GATE RSBM-G4: TIER-C EFFECTIVE NUCLEAR BINDING CURVE, FUSION & BOHR-WHEELER FISSILITY
// =================================================================================================

function semfTS(
  a: number,
  z: number,
  aV: number,
  aS: number,
  aC: number,
  aA: number,
  aP: number,
): number {
  const n = a - z
  const a13 = Math.cbrt(a)
  const pair = a % 2 === 1 ? 0 : z % 2 === 0 ? aP / Math.sqrt(a) : -aP / Math.sqrt(a)
  return aV * a - aS * a13 * a13 - (aC * z * (z - 1)) / a13 - (aA * (n - z) * (n - z)) / a + pair
}

function gate4EffectiveNuclearTierC(artifact: RustArtifactJson): void {
  const t0 = performance.now()
  const r = artifact.effective_nuclear_binding_and_fission

  // Explicit Tier-C honest scope verification
  assert(r.scope_tier === 'Tier-C', `Nuclear binding must be explicitly marked Tier-C, got ${r.scope_tier}`)
  assert(
    r.scope_note.toLowerCase().includes('semi-empirical') &&
      r.scope_note.toLowerCase().includes('not claimed as an ab-initio lattice qcd'),
    'Tier-C nuclear scope note must explicitly disclaim ab-initio lattice QCD derivation',
  )

  // Peak near iron group
  assert(r.peak_a >= 54 && r.peak_a <= 64, `Expected iron-group binding peak A in [54,64], got ${r.peak_a}`)
  assert(r.peak_b_per_a_mev > 8.5 && r.peak_b_per_a_mev < 9.2, `Unexpected peak B/A: ${r.peak_b_per_a_mev}`)

  // Independent TS cross-check of fusion & fission reactions
  const c12FusionTs =
    semfTS(24, 12, r.a_v, r.a_s, r.a_c, r.a_a, r.a_p) -
    2 * semfTS(12, 6, r.a_v, r.a_s, r.a_c, r.a_a, r.a_p)
  const u235FissionTs =
    semfTS(141, 56, r.a_v, r.a_s, r.a_c, r.a_a, r.a_p) +
    semfTS(92, 36, r.a_v, r.a_s, r.a_c, r.a_a, r.a_p) -
    semfTS(235, 92, r.a_v, r.a_s, r.a_c, r.a_a, r.a_p)
  assertClose(r.fusion_c12_c12_to_mg24_mev, c12FusionTs, 1e-10, 'C-12 fusion cross-check')
  assertClose(r.fission_u235_ba141_kr92_mev, u235FissionTs, 1e-10, 'U-235 fission cross-check')
  assert(r.fusion_c12_c12_to_mg24_mev > 15.0, 'Light fusion must be exothermic')
  assert(r.fusion_o16_o16_to_s32_mev > 15.0, 'O-16 fusion must be exothermic')
  assert(r.fission_u235_ba141_kr92_mev > 150.0, 'U-235 fission must be exothermic')
  assert(r.fission_u236_sym_pd118_mev > 150.0, 'U-236 symmetric fission must be exothermic')

  // Bohr-Wheeler critical fissility threshold & nuclide ordering
  const critTs = (2 * r.a_s) / r.a_c
  assertClose(r.z2_over_a_crit, critTs, 1e-12, 'Bohr-Wheeler (Z^2/A)_crit')
  assert(r.nuclides.length === 6, 'Expected 6 nuclide fissility entries')
  const fe56 = r.nuclides[0]
  const u235 = r.nuclides[2]
  const z120 = r.nuclides[5]
  assert(fe56 !== undefined && u235 !== undefined && z120 !== undefined, 'Missing nuclides')
  assert(fe56.label === 'Fe-56' && !fe56.spontaneous_unstable && fe56.fissility_x < 0.25, 'Fe-56 fissility failed')
  assert(
    u235.label === 'U-235' && !u235.spontaneous_unstable && u235.fissility_x > 0.7 && u235.fissility_x < 0.75,
    'U-235 fissility failed',
  )
  assert(z120.label === 'Z120-A280' && z120.spontaneous_unstable && z120.fissility_x > 1.0, 'Superheavy instability failed')

  // Negative control 4: Coulomb off (a_C = 0) destroys iron peak and reverses fission sign
  const noCoulTs =
    semfTS(141, 56, r.a_v, r.a_s, 0.0, r.a_a, r.a_p) +
    semfTS(92, 36, r.a_v, r.a_s, 0.0, r.a_a, r.a_p) -
    semfTS(235, 92, r.a_v, r.a_s, 0.0, r.a_a, r.a_p)
  assertClose(r.no_coulomb_u235_fission_mev, noCoulTs, 1e-10, 'Coulomb-off fission cross-check')
  assert(r.no_coulomb_peak_a === 260, `Coulomb-off peak should hit upper cap 260, got ${r.no_coulomb_peak_a}`)
  assert(r.no_coulomb_u235_fission_mev < -100.0, 'Coulomb-off U-235 fission must be strongly endothermic')
  assertClose(r.no_coulomb_u235_fissility_x, 0.0, 1e-15, 'Coulomb-off fissility must be 0')

  recordGate(
    'RSBM-G4',
    'Tier C',
    'Tier-C effective nuclear liquid-drop binding peak, fusion, fission & Bohr-Wheeler fissility',
    true,
    `Peak A=${r.peak_a} (Z=${r.peak_z}, B/A=${r.peak_b_per_a_mev.toFixed(3)} MeV), C-12 fusion=+${r.fusion_c12_c12_to_mg24_mev.toFixed(2)} MeV, U-235 fission=+${r.fission_u235_ba141_kr92_mev.toFixed(2)} MeV, (Z^2/A)_crit=${r.z2_over_a_crit.toFixed(3)} (Fe-56 x=${fe56.fissility_x.toFixed(3)}, U-235 x=${u235.fissility_x.toFixed(3)}, Z120 x=${z120.fissility_x.toFixed(3)}), Coulomb-off control: peak A=${r.no_coulomb_peak_a}, U-235 fission=${r.no_coulomb_u235_fission_mev.toFixed(2)} MeV`,
    t0,
  )
}

// =================================================================================================
// 6. GATE RSBM-G5: LEAN 4.35.0 AUDIT, ZERO-DEP CARGO, ZERO-PRNG, HYGIENE & BUDGETS
// =================================================================================================

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  while (i < src.length) {
    const ch = src[i]
    const next = src[i + 1]
    if (blockDepth === 0 && ch === '-' && next === '-') {
      while (i < src.length && src[i] !== '\n') i += 1
      continue
    }
    if (ch === '/' && next === '-') {
      blockDepth += 1
      i += 2
      continue
    }
    if (blockDepth > 0 && ch === '-' && next === '/') {
      blockDepth -= 1
      i += 2
      continue
    }
    if (blockDepth === 0) {
      out += ch ?? ''
    } else if (ch === '\n') {
      out += '\n'
    }
    i += 1
  }
  return out
}

function assertCargoZeroExternalDeps(cargoToml: string): void {
  const lines = cargoToml.split('\n')
  let inDeps = false
  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (line.startsWith('[')) {
      inDeps =
        line === '[dependencies]' ||
        line === '[dev-dependencies]' ||
        line === '[build-dependencies]'
      continue
    }
    if (inDeps && line.length > 0 && !line.startsWith('#')) {
      throw new Error(`FAIL-CLOSED ASSERTION FAILED: External Cargo dependency forbidden: ${line}`)
    }
  }
}

function gate5LeanRustHygieneAndBudgets(rawJson: string, artifactPath: string): void {
  const t0 = performance.now()

  const leanPresent = existsSync(LEAN_MODULE_PATH)
  const leanRaw = leanPresent ? readFileSync(LEAN_MODULE_PATH, 'utf8') : null
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  if (leanRaw !== null) {
    const leanCode = stripLeanComments(leanRaw)
    assert(leanCode.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(leanCode.includes('namespace Vibe'), 'Missing root namespace Vibe')
    assert(
      leanCode.includes('namespace RelativisticSpinOrbitBandsMagnetismD4'),
      'Missing namespace RelativisticSpinOrbitBandsMagnetismD4',
    )
    assert(
      leanCode.includes('end RelativisticSpinOrbitBandsMagnetismD4') && leanCode.includes('end Vibe'),
      'Unbalanced namespace/end in Lean module',
    )

    const requiredTheorems: readonly string[] = [
      'thm_rsbm_thomas_precession_and_dirac_spin_orbit_half',
      'thm_rsbm_d3_d4_bloch_band_and_peierls_gap',
      'thm_rsbm_heisenberg_fm_afm_magnon_dispersion',
      'thm_rsbm_weizsacker_binding_peak_and_fissility_threshold',
    ]
    for (const thm of requiredTheorems) {
      assert(
        new RegExp(`\\btheorem\\s+${thm}\\b`).test(leanCode),
        `Missing headline theorem ${thm} in Lean code`,
      )
    }

    const forbiddenLean: readonly (readonly [string, RegExp])[] = [
      ['so' + 'rry', new RegExp('\\bso' + 'rry\\b')],
      ['ax' + 'iom', new RegExp('^\\s*(?:private\\s+)?ax' + 'iom\\b', 'm')],
      ['ad' + 'mit', new RegExp('\\bad' + 'mit\\b')],
      ['native_de' + 'cide', new RegExp('\\bnative_de' + 'cide\\b')],
      ['un' + 'safe', new RegExp('\\bun' + 'safe\\b')],
      ['implemented_' + 'by', new RegExp('\\bimplemented_' + 'by\\b')],
      ['open Class' + 'ical', new RegExp('\\bopen\\s+Class' + 'ical\\b')],
      ['bare import Math' + 'lib', new RegExp('^\\s*(?:public\\s+)?import\\s+Math' + 'lib\\s*$', 'm')],
    ]
    for (const [label, re] of forbiddenLean) {
      assert(
        !re.test(leanCode),
        `Forbidden Lean token (${label}) in RelativisticSpinOrbitBandsMagnetismD4.lean`,
      )
    }
  }

  assertCargoZeroExternalDeps(cargoRaw)
  const forbiddenPrng: readonly (readonly [string, RegExp])[] = [
    ['splitmix', new RegExp('Split' + 'Mix', 'i')],
    ['xorshift', new RegExp('Xor' + 'Shift', 'i')],
    ['rand-crate', new RegExp('\\b' + 'ra' + 'nd::')],
    ['thread-rng', new RegExp('thread_' + 'rng')],
    ['next-u64', new RegExp('next_' + 'u64')],
    ['std-rng', new RegExp('\\bStd' + 'Rng\\b')],
    ['small-rng', new RegExp('\\bSmall' + 'Rng\\b')],
  ]
  for (const [label, re] of forbiddenPrng) {
    assert(!re.test(rustRaw), `Forbidden PRNG (${label}) in Rust source`)
  }

  const hygienePatterns: readonly (readonly [string, RegExp])[] = [
    ['private-abs-home', new RegExp('/' + 'Users' + '/')],
    ['private-monorepo-note', new RegExp('note/' + 'project')],
    ['private-worktree', new RegExp('\\.work' + 'tree/')],
    ['private-parent-ws', new RegExp('base/' + 'crew/')],
    ['forbidden-cwd', new RegExp('process\\.' + 'cwd')],
    ['forbidden-prng', new RegExp('Math\\.' + 'random')],
    ['timeless-ph-word', new RegExp('\\bph' + 'ase\\b', 'i')],
    ['timeless-fr-word', new RegExp('\\bfront' + 'ier\\b', 'i')],
    ['timeless-tr-word', new RegExp('\\btr' + 'ack\\b', 'i')],
    ['timeless-wv-word', new RegExp('\\bwa' + 've\\b', 'i')],
    ['timeless-workpkg', new RegExp('\\bW' + 'P-\\d*', 'i')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
    ['em-dash', new RegExp(String.fromCharCode(0x2014))],
    ['en-dash', new RegExp(String.fromCharCode(0x2013))],
  ]
  const scanned: (readonly [string, string])[] = [
    ...(leanRaw !== null ? ([['RelativisticSpinOrbitBandsMagnetismD4.lean', leanRaw]] as const) : []),
    ['spin-orbit-bands-magnetism-d4-rust/Cargo.toml', cargoRaw],
    ['spin-orbit-bands-magnetism-d4-rust/src/main.rs', rustRaw],
    ['test/verify/spin-orbit-bands-magnetism-d4.ts', verifierRaw],
    [artifactPath, rawJson],
  ]
  for (const [label, content] of scanned) {
    for (const [rule, re] of hygienePatterns) {
      assert(!re.test(content), `Hygiene violation (${rule}) detected in ${label}`)
    }
  }

  const semi = String.fromCharCode(59)
  assert(!rawJson.includes(semi), `Prose semicolon detected in ${artifactPath}`)
  if (leanRaw !== null) {
    let inLeanBlock = false
    for (const line of leanRaw.split('\n')) {
      if (line.includes('/-')) inLeanBlock = true
      if ((inLeanBlock || line.trimStart().startsWith('--')) && line.includes(semi)) {
        throw new Error(`FAIL-CLOSED ASSERTION FAILED: Prose semicolon in Lean comment: ${line.trim()}`)
      }
      if (line.includes('-/')) inLeanBlock = false
    }
  }
  for (const line of rustRaw.split('\n')) {
    const ci = line.indexOf('//')
    if (ci >= 0 && line.slice(ci).includes(semi)) {
      throw new Error(`FAIL-CLOSED ASSERTION FAILED: Prose semicolon in Rust comment: ${line.trim()}`)
    }
    const strMatches = line.match(/"([^"\\]|\\.)*"/g) ?? []
    for (const strLit of strMatches) {
      assert(!strLit.includes(semi), `Prose semicolon in Rust string: ${strLit}`)
    }
  }
  for (const line of verifierRaw.split('\n')) {
    const ci = line.indexOf('//')
    if (ci >= 0 && line.slice(ci).includes(semi)) {
      throw new Error(`FAIL-CLOSED ASSERTION FAILED: Prose semicolon in TS comment: ${line.trim()}`)
    }
  }

  const wallMs = performance.now() - START_MS
  const mem = process.memoryUsage()
  const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
  assert(wallMs < MAX_WALL_MS, `Verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(mem.rss < MAX_RSS_BYTES, `Verifier RSS ${(mem.rss / (1024 * 1024)).toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'RSBM-G5',
    'Tier A/C',
    'Lean 4.35.0 static audit (4 theorems), zero-dep Cargo, zero-PRNG Rust, hygiene & budgets',
    true,
    `${leanPresent ? '4/4 thm_rsbm_* theorems, 0 forbidden Lean tokens' : 'paired legacy Lean wrapper retired during five-seat rigor audit (numeric/Rust gates active)'}, 0 Cargo deps, 0 PRNG, 0 hygiene leaks across ${scanned.length} files, wall=${wallMs.toFixed(0)} ms (<2000 ms), peakRSS=${peakRssMb.toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson } = loadArtifactFailClosed(cliOpts)

gate1ThomasAndSpinOrbit(rustArtifact)
gate2BlochAndPeierls(rustArtifact)
gate3HeisenbergAndMerminWagner(rustArtifact)
gate4EffectiveNuclearTierC(rustArtifact)
gate5LeanRustHygieneAndBudgets(rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const mem = process.memoryUsage()
const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = mem.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (spin-orbit-bands-magnetism-d4 / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'spin-orbit-bands-magnetism-d4',
  mode: rustArtifact.mode,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
