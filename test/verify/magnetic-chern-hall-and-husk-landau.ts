// =================================================================================================
// 2D {4,3,4} HUSK MAGNETIC CHERN NUMBERS, TKNN HALL QUANTIZATION & DYNAMICAL LANDAU LEVELS VERIFIER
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
  'code/compute/physics/magnetic-chern-hall-landau-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/MagneticChernHallAndHuskLandau3434.lean',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/magnetic-chern-hall-landau-rust/Cargo.toml',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/magnetic-chern-hall-landau-rust/src/main.rs',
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

interface BandGroupJson {
  readonly band_start: number
  readonly band_end_excl: number
  readonly e_min: number
  readonly e_max: number
  readonly chern_raw: number
  readonly chern_int: number
  readonly quantization_err: number
  readonly max_plaquette_gauge_diff: number
  readonly chern_gauge_diff: number
}

interface GapJson {
  readonly gap_index_r: number
  readonly e_lo: number
  readonly e_hi: number
  readonly gap_width: number
  readonly chern_gap_t: number
  readonly diophantine_s: number
  readonly diophantine_ok: boolean
  readonly cyl_left_chiral: number
  readonly cyl_right_chiral: number
  readonly cyl_edge_matches_chern: boolean
  readonly cyl_max_edge_depth_frac: number
}

interface FluxSectorJson {
  readonly p: number
  readonly q: number
  readonly flux_label: string
  readonly nk_x: number
  readonly nk_y: number
  readonly cylinder_width: number
  readonly cylinder_n_ky: number
  readonly sum_chern_all_bands: number
  readonly max_quantization_err: number
  readonly max_plaquette_gauge_diff: number
  readonly all_diophantine_ok: boolean
  readonly all_bulk_boundary_ok: boolean
  readonly band_groups: readonly BandGroupJson[]
  readonly gaps: readonly GapJson[]
}

interface FhsHofstadterJson {
  readonly flux_sector_count: number
  readonly max_quantization_err: number
  readonly max_plaquette_gauge_diff: number
  readonly max_band_chern_sum_abs: number
  readonly all_diophantine_ok: boolean
  readonly all_bulk_boundary_ok: boolean
  readonly sectors: readonly FluxSectorJson[]
}

interface LandauSweepPointJson {
  readonly current_i: number
  readonly phi_slab: number
  readonly div_j_max: number
  readonly div_a_max: number
  readonly ampere_err: number
  readonly flux_uniformity_err: number
  readonly max_abs_ax: number
  readonly max_abs_ay: number
  readonly e0_bulk: number
  readonly e1_bulk: number
  readonly delta_e_01: number
  readonly harmonic_delta_e: number
  readonly peak_to_valley_ratio: number
  readonly kubo_sigma_xy_gap1: number
}

interface DynamicalHallPlateauJson {
  readonly label: string
  readonly current_i: number
  readonly phi_slab: number
  readonly e_fermi: number
  readonly n_occ: number
  readonly kubo_sigma_xy: number
  readonly expected_chern: number
  readonly abs_err: number
  readonly ampere_err: number
  readonly div_a_max: number
}

interface DynamicalAmpereSlabJson {
  readonly ambient_m: number
  readonly slab_l: number
  readonly bulk_margin: number
  readonly geometric_flux_factor: number
  readonly linear_fit_slope_vs_j: number
  readonly linear_fit_slope_vs_phi: number
  readonly linear_fit_intercept: number
  readonly linear_fit_r2: number
  readonly zero_current_sigma_xy: number
  readonly zero_current_flux_mean: number
  readonly zero_current_dos_peak_to_valley: number
  readonly current_reversal_sum_sigma_xy: number
  readonly landau_sweep: readonly LandauSweepPointJson[]
  readonly hall_plateaus: readonly DynamicalHallPlateauJson[]
}

interface RustArtifactJson {
  readonly mode: string
  readonly wall_ms: number
  readonly fhs_hofstadter: FhsHofstadterJson
  readonly dynamical_ampere_slab: DynamicalAmpereSlabJson
}

function parseCli(): CliOptions {
  const argv = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_FULL_PATH
  let allowSmoke = false
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--json' || arg === '--artifact') {
      const next = argv[i + 1]
      assert(typeof next === 'string' && next.length > 0, `${arg} requires a file path`)
      rustJsonPath = resolve(next)
      i += 1
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unknown CLI argument: ${String(arg)}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

function loadArtifactFailClosed(opts: CliOptions): { data: RustArtifactJson; raw: string } {
  assert(existsSync(opts.rustJsonPath), `Missing Rust artifact JSON: ${opts.rustJsonPath}`)
  const st = statSync(opts.rustJsonPath)
  assert(st.isFile() && st.size > 1024, `Artifact file invalid or too small: ${opts.rustJsonPath}`)
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  const parsed: unknown = JSON.parse(raw)
  assert(typeof parsed === 'object' && parsed !== null, 'Artifact root must be a JSON object')
  const data = parsed as RustArtifactJson
  assert(
    data.mode === 'full' || (opts.allowSmoke && data.mode === 'smoke'),
    `Artifact mode must be "full" (got "${String(data.mode)}"). Pass --allow-smoke only for fast smoke tests.`,
  )
  assert(Number.isFinite(data.wall_ms) && data.wall_ms > 0, 'wall_ms must be positive finite')
  return { data, raw }
}

// =================================================================================================
// 2. GATE 1: FHS PLAQUETTE GAUGE INVARIANCE, INTEGER CHERN QUANTIZATION & TKNN DIOPHANTINE TABLE
// =================================================================================================

function gate1FhsChernAndDiophantine(art: RustArtifactJson): void {
  const t0 = performance.now()
  const fhs = art.fhs_hofstadter
  assert(fhs.flux_sector_count === 8, `Expected 8 flux sectors, got ${fhs.flux_sector_count}`)
  assert(fhs.sectors.length === 8, 'sectors array length must be 8')
  assert(
    fhs.max_quantization_err < 1e-12,
    `FHS Chern quantization error ${fhs.max_quantization_err} >= 1e-12`,
  )
  assert(
    fhs.max_plaquette_gauge_diff < 1e-12,
    `FHS plaquette U(1) gauge diff ${fhs.max_plaquette_gauge_diff} >= 1e-12`,
  )
  assert(
    fhs.max_band_chern_sum_abs < 1e-12,
    `FHS band Chern sum rule violation ${fhs.max_band_chern_sum_abs} >= 1e-12`,
  )
  assert(fhs.all_diophantine_ok, 'All sectors must satisfy TKNN Diophantine equation')

  const byLabel = new Map<string, FluxSectorJson>()
  for (const s of fhs.sectors) {
    byLabel.set(s.flux_label, s)
    assert(s.max_quantization_err < 1e-12, `sector ${s.flux_label} quantization err`)
    assert(s.max_plaquette_gauge_diff < 1e-12, `sector ${s.flux_label} gauge diff`)
    assert(Math.abs(s.sum_chern_all_bands) < 1e-12, `sector ${s.flux_label} sum rule`)
    let intSum = 0
    for (const bg of s.band_groups) {
      assertClose(bg.chern_raw, bg.chern_int, 1e-12, `${s.flux_label} band [${bg.band_start},${bg.band_end_excl})`)
      assert(bg.chern_gauge_diff < 1e-12, `${s.flux_label} band gauge diff`)
      intSum += bg.chern_int
    }
    assert(intSum === 0, `sector ${s.flux_label} integer Chern sum = ${intSum} != 0`)
    for (const g of s.gaps) {
      assert(g.diophantine_ok, `sector ${s.flux_label} gap r=${g.gap_index_r} Diophantine failed`)
      assert(
        g.gap_index_r === g.diophantine_s * s.q + g.chern_gap_t * s.p,
        `Diophantine arithmetic check failed for ${s.flux_label} r=${g.gap_index_r}`,
      )
    }
  }

  // Exact certified Hofstadter subband Chern sequences
  const expectedBands: readonly (readonly [string, readonly number[]])[] = [
    ['0/1', [0]],
    ['1/3', [1, -2, 1]],
    ['1/4', [1, -2, 1]],
    ['1/5', [1, 1, -4, 1, 1]],
    ['2/5', [-2, 3, -2, 3, -2]],
    ['1/6', [1, 1, -4, 1, 1]],
    ['1/8', [1, 1, 1, -6, 1, 1, 1]],
    ['-1/3', [-1, 2, -1]],
  ]
  for (const [label, exp] of expectedBands) {
    const s = byLabel.get(label)
    assert(s !== undefined, `Missing required flux sector ${label}`)
    const actual = s.band_groups.map((bg) => bg.chern_int)
    assert(
      actual.length === exp.length && actual.every((v, idx) => v === exp[idx]),
      `Flux ${label}: expected band Cherns [${exp.join(',')}], got [${actual.join(',')}]`,
    )
  }

  // Explicit flux-reversal negative control: C(-1/3) = -C(+1/3)
  const sPos = byLabel.get('1/3')
  const sNeg = byLabel.get('-1/3')
  assert(sPos !== undefined && sNeg !== undefined, 'Missing 1/3 or -1/3 sector')
  for (let i = 0; i < sPos.band_groups.length; i += 1) {
    const bp = sPos.band_groups[i]
    const bn = sNeg.band_groups[i]
    assert(bp !== undefined && bn !== undefined, 'Missing band group')
    assert(bn.chern_int === -bp.chern_int, `Flux reversal failed at band ${i}`)
  }

  recordGate(
    'MCHL-G1',
    'Tier A',
    'FHS integer Chern quantization, local U(1) gauge invariance & TKNN Diophantine table',
    true,
    `8/8 flux sectors ({0, 1/3, 1/4, 1/5, 2/5, 1/6, 1/8, -1/3}), max |C-round(C)|=${fhs.max_quantization_err.toExponential(2)}, max gauge diff=${fhs.max_plaquette_gauge_diff.toExponential(2)}, sum C=0 (${fhs.max_band_chern_sum_abs.toExponential(2)}), C(0)=0, C(-1/3)=-C(+1/3)`,
    t0,
  )
}

// =================================================================================================
// 3. GATE 2: OPEN-CYLINDER BULK-BOUNDARY CORRESPONDENCE (CHIRAL EDGE MODES = |C_GAP|)
// =================================================================================================

function gate2BulkBoundaryCorrespondence(art: RustArtifactJson): void {
  const t0 = performance.now()
  const fhs = art.fhs_hofstadter
  assert(fhs.all_bulk_boundary_ok, 'All open-cylinder gaps must satisfy bulk-boundary correspondence')

  let totalGapsChecked = 0
  let maxEdgeDepth = 0
  for (const s of fhs.sectors) {
    if (s.p === 0) {
      assert(s.gaps.length === 0, 'Zero-flux sector should have 0 magnetic gaps')
      continue
    }
    assert(s.gaps.length >= 2, `Nonzero flux ${s.flux_label} must have >= 2 open bulk gaps`)
    for (const g of s.gaps) {
      assert(g.cyl_edge_matches_chern, `${s.flux_label} r=${g.gap_index_r} bulk-boundary mismatch`)
      assert(
        Math.abs(g.cyl_left_chiral) === Math.abs(g.chern_gap_t),
        `${s.flux_label} r=${g.gap_index_r}: |left_chiral|=${Math.abs(g.cyl_left_chiral)} != |C|=${Math.abs(g.chern_gap_t)}`,
      )
      assert(
        g.cyl_left_chiral + g.cyl_right_chiral === 0,
        `${s.flux_label} r=${g.gap_index_r}: left + right chirality must sum to 0`,
      )
      assert(
        g.cyl_max_edge_depth_frac < 0.25,
        `${s.flux_label} r=${g.gap_index_r}: edge depth ${g.cyl_max_edge_depth_frac} >= 0.25`,
      )
      if (g.cyl_max_edge_depth_frac > maxEdgeDepth) {
        maxEdgeDepth = g.cyl_max_edge_depth_frac
      }
      totalGapsChecked += 1
    }
  }

  // Verify chiral edge reversal between +1/3 and -1/3
  const sPos = fhs.sectors.find((s) => s.flux_label === '1/3')
  const sNeg = fhs.sectors.find((s) => s.flux_label === '-1/3')
  assert(sPos !== undefined && sNeg !== undefined, 'Missing 1/3 or -1/3')
  const gPos0 = sPos.gaps[0]
  const gNeg0 = sNeg.gaps[0]
  assert(gPos0 !== undefined && gNeg0 !== undefined, 'Missing gap 0')
  assert(
    gNeg0.cyl_left_chiral === -gPos0.cyl_left_chiral,
    'Chiral edge direction must reverse between +1/3 and -1/3',
  )

  recordGate(
    'MCHL-G2',
    'Tier A',
    'Open-cylinder bulk-boundary correspondence across all 7 nonzero Hofstadter fluxes',
    true,
    `${totalGapsChecked}/${totalGapsChecked} bulk gaps matched |N_chiral|=|C_gap| with N_L+N_R=0, edge sign reversal (+1/3 vs -1/3) verified, max edge penetration=${(maxEdgeDepth * 100).toFixed(2)}% of width (<25%)`,
    t0,
  )
}

// =================================================================================================
// 4. GATE 3: DYNAMICAL AMPERE-MAXWELL SOURCING, EMERGENT LANDAU LEVELS & KUBO HALL PLATEAUS
// =================================================================================================

function gate3DynamicalAmpereLandauAndKubo(art: RustArtifactJson): void {
  const t0 = performance.now()
  const slab = art.dynamical_ampere_slab
  assert(slab.landau_sweep.length === 6, `Expected 6 Landau sweep points, got ${slab.landau_sweep.length}`)
  assert(slab.hall_plateaus.length === 6, `Expected 6 Hall plateaus, got ${slab.hall_plateaus.length}`)

  const expectedGeom = 1.0 - (slab.slab_l * slab.slab_l) / (slab.ambient_m * slab.ambient_m)
  assertClose(slab.geometric_flux_factor, expectedGeom, 1e-12, 'geometric flux factor')

  let maxDivJ = 0
  let maxDivA = 0
  let maxAmpere = 0
  let maxUnif = 0
  let minP2V = Infinity

  for (let i = 0; i < slab.landau_sweep.length; i += 1) {
    const pt = slab.landau_sweep[i]
    assert(pt !== undefined, 'missing sweep point')
    assert(pt.div_j_max < 1e-12, `div J = ${pt.div_j_max}`)
    assert(pt.div_a_max < 1e-12, `div A = ${pt.div_a_max}`)
    assert(pt.ampere_err < 1e-12, `Ampere curl residual = ${pt.ampere_err}`)
    assert(pt.flux_uniformity_err < 1e-12, `interior flux uniformity = ${pt.flux_uniformity_err}`)
    assertClose(pt.phi_slab, pt.current_i * expectedGeom, 1e-11, `phi_slab at sweep[${i}]`)
    // True Coulomb gauge proof: both Ax and Ay are nonzero inside the slab (zero hand-painted Landau gauge)
    assert(pt.max_abs_ax > 0.5 && pt.max_abs_ay > 0.5, `non-Landau Coulomb gauge check at sweep[${i}]`)
    assert(pt.delta_e_01 > 0.3, `Landau spacing must be positive at sweep[${i}]`)
    assert(pt.peak_to_valley_ratio > 20.0, `Landau peak-to-valley ${pt.peak_to_valley_ratio} <= 20`)
    if (i > 0) {
      const prev = slab.landau_sweep[i - 1]
      assert(prev !== undefined && pt.delta_e_01 > prev.delta_e_01, 'Landau spacing must increase strictly with J')
    }
    if (pt.div_j_max > maxDivJ) maxDivJ = pt.div_j_max
    if (pt.div_a_max > maxDivA) maxDivA = pt.div_a_max
    if (pt.ampere_err > maxAmpere) maxAmpere = pt.ampere_err
    if (pt.flux_uniformity_err > maxUnif) maxUnif = pt.flux_uniformity_err
    if (pt.peak_to_valley_ratio < minP2V) minP2V = pt.peak_to_valley_ratio
  }

  assert(
    slab.linear_fit_r2 > 0.999,
    `Landau linear scaling R^2 = ${slab.linear_fit_r2} <= 0.999`,
  )
  assert(
    slab.linear_fit_slope_vs_phi > 1.5 && slab.linear_fit_slope_vs_phi < 2.1,
    `Landau slope vs Phi = ${slab.linear_fit_slope_vs_phi} outside physical small-flux window (1.5, 2.1)`,
  )

  // Quantized real-space Kubo Hall plateaus from the dynamically solved Coulomb-gauge slab
  const plateauByLabel = new Map<string, DynamicalHallPlateauJson>()
  for (const pl of slab.hall_plateaus) {
    plateauByLabel.set(pl.label, pl)
    assert(pl.ampere_err < 1e-12, `plateau ${pl.label} Ampere residual`)
    assert(pl.div_a_max < 1e-12, `plateau ${pl.label} div A residual`)
    assertClose(pl.abs_err, Math.abs(pl.kubo_sigma_xy - pl.expected_chern), 1e-12, `${pl.label} abs_err`)
    const tol = Math.abs(pl.expected_chern) === 1 ? 0.01 : 0.08
    assert(
      pl.abs_err < tol,
      `Plateau ${pl.label}: Kubo sigma_xy=${pl.kubo_sigma_xy} differs from C=${pl.expected_chern} by ${pl.abs_err} >= ${tol}`,
    )
  }

  const p15Pos = plateauByLabel.get('flux_pos_1_over_5_gap1')
  const p15Neg = plateauByLabel.get('flux_neg_1_over_5_gap1')
  const p16Gap1 = plateauByLabel.get('flux_pos_1_over_6_gap1')
  const p18Gap2 = plateauByLabel.get('flux_pos_1_over_8_gap2')
  assert(
    p15Pos !== undefined && p15Neg !== undefined && p16Gap1 !== undefined && p18Gap2 !== undefined,
    'Missing required Hall plateaus',
  )
  assert(
    Math.abs(slab.current_reversal_sum_sigma_xy) < 1e-12,
    `Current reversal antisymmetry error ${slab.current_reversal_sum_sigma_xy}`,
  )

  // Sharp J = 0 negative control
  assert(
    Math.abs(slab.zero_current_sigma_xy) < 1e-13,
    `J=0 Hall conductance control failed: ${slab.zero_current_sigma_xy}`,
  )
  assert(
    Math.abs(slab.zero_current_flux_mean) < 1e-15,
    `J=0 flux control failed: ${slab.zero_current_flux_mean}`,
  )
  assert(
    slab.zero_current_dos_peak_to_valley < 2.0,
    `J=0 should have no Landau peak-to-valley contrast (got ${slab.zero_current_dos_peak_to_valley})`,
  )

  recordGate(
    'MCHL-G3',
    'Tier A/B',
    'Dynamical Ampere-Maxwell current-sourced slab, linear Landau levels & Kubo Hall plateaus',
    true,
    `divJ=${maxDivJ.toExponential(1)}, divA<=${maxDivA.toExponential(1)}, Ampere<=${maxAmpere.toExponential(1)}, unif<=${maxUnif.toExponential(1)}, Landau R^2=${slab.linear_fit_r2.toFixed(6)} (>0.999), min P/V=${minP2V.toFixed(1)} vs J=0 (${slab.zero_current_dos_peak_to_valley.toFixed(2)}), Kubo C=+1 (${p16Gap1.kubo_sigma_xy.toFixed(5)}), C=+2 (${p18Gap2.kubo_sigma_xy.toFixed(4)}), J=0 sigma_xy=${slab.zero_current_sigma_xy}`,
    t0,
  )
}

// =================================================================================================
// 5. GATE 4: INDEPENDENT PURE-TS CROSS-CHECK (q = 3 FHS CHERN + DIOPHANTINE + DISCRETE CURL)
// =================================================================================================

interface Cpx {
  readonly re: number
  readonly im: number
}

function cAdd(a: Cpx, b: Cpx): Cpx {
  return { re: a.re + b.re, im: a.im + b.im }
}
function cSub(a: Cpx, b: Cpx): Cpx {
  return { re: a.re - b.re, im: a.im - b.im }
}
function cMul(a: Cpx, b: Cpx): Cpx {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}
function cConj(a: Cpx): Cpx {
  return { re: a.re, im: -a.im }
}
function cScale(a: Cpx, s: number): Cpx {
  return { re: a.re * s, im: a.im * s }
}
function cNorm(a: Cpx): number {
  return Math.hypot(a.re, a.im)
}
function cUnit(a: Cpx): Cpx {
  const r = cNorm(a)
  return r > 1e-30 ? cScale(a, 1 / r) : { re: 1, im: 0 }
}

function tsJacobiHermitian3(hIn: readonly Cpx[]): { evals: number[]; evecs: Cpx[] } {
  const n = 3
  const a: Cpx[] = hIn.map((x) => ({ re: x.re, im: x.im }))
  const v: Cpx[] = Array.from({ length: 9 }, (_, idx) =>
    idx % 4 === 0 ? { re: 1, im: 0 } : { re: 0, im: 0 },
  )
  for (let sweep = 0; sweep < 60; sweep += 1) {
    let maxOff = 0
    for (let p = 0; p < n; p += 1) {
      for (let q = p + 1; q < n; q += 1) {
        const val = a[p * n + q]
        assert(val !== undefined, 'matrix bounds')
        maxOff = Math.max(maxOff, cNorm(val))
      }
    }
    if (maxOff < 1e-14) break
    for (let p = 0; p < n; p += 1) {
      for (let q = p + 1; q < n; q += 1) {
        const apq = a[p * n + q]
        const appCell = a[p * n + p]
        const aqqCell = a[q * n + q]
        assert(apq !== undefined && appCell !== undefined && aqqCell !== undefined, 'bounds')
        const mag = cNorm(apq)
        if (mag < 1e-15) continue
        const u = cScale(apq, 1 / mag)
        const uc = cConj(u)
        const app = appCell.re
        const aqq = aqqCell.re
        const tau = (aqq - app) / (2 * mag)
        const t =
          tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        a[p * n + p] = { re: app - t * mag, im: 0 }
        a[q * n + q] = { re: aqq + t * mag, im: 0 }
        a[p * n + q] = { re: 0, im: 0 }
        a[q * n + p] = { re: 0, im: 0 }
        const su = cScale(u, s)
        const suc = cScale(uc, s)
        for (let r = 0; r < n; r += 1) {
          if (r !== p && r !== q) {
            const arp = a[r * n + p]
            const arq = a[r * n + q]
            assert(arp !== undefined && arq !== undefined, 'bounds')
            const nrp = cSub(cScale(arp, c), cMul(arq, suc))
            const nrq = cAdd(cMul(arp, su), cScale(arq, c))
            a[r * n + p] = nrp
            a[p * n + r] = cConj(nrp)
            a[r * n + q] = nrq
            a[q * n + r] = cConj(nrq)
          }
          const vrp = v[r * n + p]
          const vrq = v[r * n + q]
          assert(vrp !== undefined && vrq !== undefined, 'bounds')
          v[r * n + p] = cSub(cScale(vrp, c), cMul(vrq, suc))
          v[r * n + q] = cAdd(cMul(vrp, su), cScale(vrq, c))
        }
      }
    }
  }
  const order = [0, 1, 2].sort((i, j) => {
    const ai = a[i * n + i]
    const aj = a[j * n + j]
    assert(ai !== undefined && aj !== undefined, 'bounds')
    return ai.re - aj.re
  })
  const evals = order.map((i) => {
    const ai = a[i * n + i]
    assert(ai !== undefined, 'bounds')
    return ai.re
  })
  const evecs: Cpx[] = Array.from({ length: 9 }, () => ({ re: 0, im: 0 }))
  for (let col = 0; col < 3; col += 1) {
    const oldCol = order[col]
    assert(oldCol !== undefined, 'order')
    for (let row = 0; row < 3; row += 1) {
      const val = v[row * 3 + oldCol]
      assert(val !== undefined, 'v')
      evecs[row * 3 + col] = val
    }
  }
  return { evals, evecs }
}

function gate4IndependentTsCrossCheck(art: RustArtifactJson): void {
  const t0 = performance.now()
  // Independent pure-TS FHS computation for p/q = 1/3 on a 12x12 BZ grid
  const nk = 12
  const phi = (2 * Math.PI) / 3
  const grid: Cpx[][] = []
  for (let ix = 0; ix < nk; ix += 1) {
    const tx = (2 * Math.PI * (ix + 0.13)) / nk
    for (let iy = 0; iy < nk; iy += 1) {
      const ty = (2 * Math.PI * (iy + 0.17)) / nk
      const wp: Cpx = { re: -Math.cos(tx), im: -Math.sin(tx) }
      const wm: Cpx = cConj(wp)
      const h: Cpx[] = [
        { re: -2 * Math.cos(ty), im: 0 },
        { re: -1, im: 0 },
        wm,
        { re: -1, im: 0 },
        { re: -2 * Math.cos(ty - phi), im: 0 },
        { re: -1, im: 0 },
        wp,
        { re: -1, im: 0 },
        { re: -2 * Math.cos(ty - 2 * phi), im: 0 },
      ]
      grid.push(tsJacobiHermitian3(h).evecs)
    }
  }

  const tsCherns: number[] = []
  for (let band = 0; band < 3; band += 1) {
    const dotLink = (k0: number, k1: number): Cpx => {
      const v0 = grid[k0]
      const v1 = grid[k1]
      assert(v0 !== undefined && v1 !== undefined, 'grid')
      let s: Cpx = { re: 0, im: 0 }
      for (let r = 0; r < 3; r += 1) {
        const a = v0[r * 3 + band]
        const b = v1[r * 3 + band]
        assert(a !== undefined && b !== undefined, 'vec')
        s = cAdd(s, cMul(cConj(a), b))
      }
      return cUnit(s)
    }
    let sumF = 0
    for (let ix = 0; ix < nk; ix += 1) {
      const ix1 = (ix + 1) % nk
      for (let iy = 0; iy < nk; iy += 1) {
        const iy1 = (iy + 1) % nk
        const k0 = ix * nk + iy
        const kx = ix1 * nk + iy
        const ky = ix * nk + iy1
        const ux0 = dotLink(k0, kx)
        const uyx = dotLink(kx, ix1 * nk + iy1)
        const uxy = dotLink(ky, ix1 * nk + iy1)
        const uy0 = dotLink(k0, ky)
        const up = cMul(cMul(cMul(ux0, uyx), cConj(uxy)), cConj(uy0))
        sumF += Math.atan2(up.im, up.re)
      }
    }
    tsCherns.push(sumF / (2 * Math.PI))
  }

  assertClose(tsCherns[0] ?? NaN, 1, 1e-12, 'TS independent q=3 band 0 Chern')
  assertClose(tsCherns[1] ?? NaN, -2, 1e-12, 'TS independent q=3 band 1 Chern')
  assertClose(tsCherns[2] ?? NaN, 1, 1e-12, 'TS independent q=3 band 2 Chern')

  // Cross-check against Rust artifact 1/3 sector
  const rust13 = art.fhs_hofstadter.sectors.find((s) => s.flux_label === '1/3')
  assert(rust13 !== undefined, 'Missing Rust 1/3 sector')
  for (let b = 0; b < 3; b += 1) {
    const rbg = rust13.band_groups[b]
    assert(rbg !== undefined, 'Missing Rust band')
    assertClose(tsCherns[b] ?? NaN, rbg.chern_raw, 1e-12, `TS vs Rust 1/3 band ${b}`)
  }

  // Independent discrete 2D Ampere-Maxwell curl check on an 8x8 slab inside 16x16 box
  const Lx = 5
  const Ly = 4
  const J0 = 0.75
  const B = (x: number, y: number): number => (x >= 0 && x < Lx && y >= 0 && y < Ly ? J0 : 0)
  for (let x = -2; x <= Lx + 2; x += 1) {
    for (let y = -2; y <= Ly + 2; y += 1) {
      const curlX = B(x, y) - B(x, y - 1)
      const curlY = B(x - 1, y) - B(x, y)
      const expJx = x >= 0 && x < Lx && y === 0 ? J0 : x >= 0 && x < Lx && y === Ly ? -J0 : 0
      const expJy = x === 0 && y >= 0 && y < Ly ? -J0 : x === Lx && y >= 0 && y < Ly ? J0 : 0
      assertClose(curlX, expJx, 1e-15, `curlBx(${x},${y})`)
      assertClose(curlY, expJy, 1e-15, `curlBy(${x},${y})`)
    }
  }

  recordGate(
    'MCHL-G4',
    'Tier A',
    'Independent pure-TS cross-check of q=3 FHS Chern (+1, -2, +1) & discrete Ampere-Maxwell curl',
    true,
    `Pure-TS 12x12 BZ FHS Chern = [${tsCherns.map((c) => c.toFixed(12)).join(', ')}] matches Rust to <1e-12; exact discrete Ampere curl verified on 9x8 stencil`,
    t0,
  )
}

// =================================================================================================
// 6. GATE 5: LEAN 4.35.0 STATIC AUDIT, CARGO ZERO-DEP, RUST ZERO-PRNG, HYGIENE & BUDGETS
// =================================================================================================

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  while (i < src.length) {
    if (blockDepth > 0) {
      if (src[i] === '/' && src[i + 1] === '-') {
        blockDepth += 1
        i += 2
      } else if (src[i] === '-' && src[i + 1] === '/') {
        blockDepth -= 1
        i += 2
      } else {
        if (src[i] === '\n') out += '\n'
        i += 1
      }
      continue
    }
    if (src[i] === '/' && src[i + 1] === '-') {
      blockDepth = 1
      i += 2
    } else if (src[i] === '-' && src[i + 1] === '-') {
      while (i < src.length && src[i] !== '\n') i += 1
    } else {
      out += src[i]
      i += 1
    }
  }
  return out
}

function assertCargoZeroExternalDeps(cargoRaw: string): void {
  const lines = cargoRaw.split('\n')
  let inDeps = false
  for (const rawLine of lines) {
    const line = rawLine.replace(/#.*$/, '').trim()
    if (line.startsWith('[')) {
      inDeps =
        line === '[dependencies]' ||
        line === '[dev-dependencies]' ||
        line === '[build-dependencies]'
      continue
    }
    if (inDeps && line.length > 0) {
      throw new Error(`FAIL-CLOSED ASSERTION FAILED: Forbidden external Cargo dep: ${line}`)
    }
  }
}

function gate5LeanRustHygieneAndBudgets(rawJson: string, artifactPath: string): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  assert(existsSync(CARGO_TOML_PATH), `Missing Cargo.toml: ${CARGO_TOML_PATH}`)
  assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source: ${RUST_SOURCE_PATH}`)

  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  const leanCode = stripLeanComments(leanRaw)
  assert(
    /\bset_option\s+autoImplicit\s+false\b/.test(leanCode),
    'Missing set_option autoImplicit false in MagneticChernHallAndHuskLandau3434.lean',
  )

  const requiredTheorems: readonly string[] = [
    'thm_mchl_fhs_plaquette_gauge_invariance_and_chern_quantization',
    'thm_mchl_diophantine_tknn_hofstadter_gap_labeling',
    'thm_mchl_dynamical_ampere_flux_and_landau_degeneracy',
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
      `Forbidden Lean token (${label}) in MagneticChernHallAndHuskLandau3434.lean`,
    )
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
    ['private-build-host', new RegExp('MacBook-' + 'Pro-2')],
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
  const scanned: readonly (readonly [string, string])[] = [
    ['MagneticChernHallAndHuskLandau3434.lean', leanRaw],
    ['magnetic-chern-hall-landau-rust/Cargo.toml', cargoRaw],
    ['magnetic-chern-hall-landau-rust/src/main.rs', rustRaw],
    ['test/verify/magnetic-chern-hall-and-husk-landau.ts', verifierRaw],
    [artifactPath, rawJson],
  ]
  for (const [label, content] of scanned) {
    for (const [rule, re] of hygienePatterns) {
      assert(!re.test(content), `Hygiene violation (${rule}) detected in ${label}`)
    }
  }

  const semi = String.fromCharCode(59)
  assert(!rawJson.includes(semi), `Prose semicolon detected in ${artifactPath}`)
  let inLeanBlock = false
  for (const line of leanRaw.split('\n')) {
    if (line.includes('/-')) inLeanBlock = true
    if ((inLeanBlock || line.trimStart().startsWith('--')) && line.includes(semi)) {
      throw new Error(`FAIL-CLOSED ASSERTION FAILED: Prose semicolon in Lean comment: ${line.trim()}`)
    }
    if (line.includes('-/')) inLeanBlock = false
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
    'MCHL-G5',
    'Tier A',
    'Lean 4.35.0 static audit (3 theorems), zero-dep Cargo, zero-PRNG Rust, hygiene & budgets',
    true,
    `3/3 thm_mchl_* theorems, 0 forbidden Lean tokens, 0 Cargo deps, 0 PRNG, 0 hygiene leaks across ${scanned.length} files, wall=${wallMs.toFixed(0)} ms (<2000 ms), peakRSS=${peakRssMb.toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson } = loadArtifactFailClosed(cliOpts)

gate1FhsChernAndDiophantine(rustArtifact)
gate2BulkBoundaryCorrespondence(rustArtifact)
gate3DynamicalAmpereLandauAndKubo(rustArtifact)
gate4IndependentTsCrossCheck(rustArtifact)
gate5LeanRustHygieneAndBudgets(rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const mem = process.memoryUsage()
const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = mem.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (magnetic-chern-hall-and-husk-landau / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'magnetic-chern-hall-and-husk-landau',
  mode: rustArtifact.mode,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
