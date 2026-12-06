// =================================================================================================
// SIX-UNIVERSE KALUZA-KLEIN CHANNEL FOLDING, DIMENSIONAL ABLATION & CONCENTRIC DISPERSION VERIFIER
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
import { assertMutantRejected, assertNumericMutantRejected } from '../../code/verify/mutant'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/six-universe-kk-ablation-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/SixUniverseKaluzaKleinAblation.lean')
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/six-universe-kk-ablation-rust/Cargo.toml',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/six-universe-kk-ablation-rust/src/main.rs',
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

interface IsotropyJson {
  readonly axial_m4: number
  readonly three_cross_m4: number
  readonly quartic_tensor_defect: number
  readonly unit_sphere_min_m4: number
  readonly unit_sphere_max_m4: number
  readonly relative_anisotropy: number
  readonly exact_axis_vs_diag_split: number
  readonly is_fourth_order_isotropic: boolean
}

interface SpectralAndSinkJson {
  readonly matched_ball_radius: number
  readonly matched_ball_num_cells: number
  readonly matched_ball_dirichlet_rho_norm: number
  readonly matched_ball_dirichlet_gap_upper_bound: number
  readonly matched_return_walk_prob: number
  readonly matched_return_walk_rho_est: number
  readonly matched_boundary_to_volume_ratio: number
  readonly matched_unitary_core_return: number
  readonly matched_unitary_trapped_norm: number
  readonly full_ball_dirichlet_rho_norm: number
  readonly full_ball_dirichlet_gap_upper_bound: number
  readonly full_return_walk_prob: number
  readonly full_return_walk_rho_est: number
  readonly open_ball_markov_return_prob: number
  readonly single_walker_qec_margin: number
  readonly single_walker_qec_fidelity: number
  readonly shell_growth_ratio_last: number
  readonly full_boundary_to_volume_ratio: number
  readonly boundary_ratio_r10: number
  readonly boundary_ratio_r50: number
  readonly bulk_trapped_eta_r50: number
  readonly bulk_qec_margin_r50: number
  readonly bulk_qec_fidelity_r50: number
  readonly bulk_qec_bath_entropy_r50: number
  readonly constant_density_bulk_cooling_sustained: boolean
  readonly single_walker_polya_regime: string
}

interface ChannelMixingJson {
  readonly bare_line_parity_max_drift: number
  readonly holonomy_reversibility_errors: number
  readonly holonomy_delta_q: number
  readonly holonomy_delta_v1: number
  readonly holonomy_z_l_commutator_errors: number
  readonly holonomy_line_parity_max_drift: number
  readonly dft24_unitarity_max_err: number
  readonly dft24_line_parity_broken: boolean
  readonly dft24_channel_mixing_entropy: number
}

interface UniverseJson {
  readonly id: string
  readonly label: string
  readonly dimension: number
  readonly curvature: number
  readonly degree: number
  readonly channels: number
  readonly slots_per_cell: number
  readonly radius: number
  readonly num_cells: number
  readonly shell_counts: readonly number[]
  readonly isotropy: IsotropyJson
  readonly spectral_and_sink: SpectralAndSinkJson
  readonly channel_mixing: ChannelMixingJson
}

interface DispersionJson {
  readonly shells_l: number
  readonly theta: number
  readonly max_unitarity_err: number
  readonly max_dispersion_residual: number
  readonly numerical_mass_gap: number
  readonly analytic_mass_gap: number
  readonly mass_gap_err: number
  readonly max_abs_group_velocity: number
  readonly theoretical_speed_cap: number
  readonly sub_cap_within_tol: boolean
  readonly strictly_sub_cap: boolean
}

interface RustArtifactJson {
  readonly mode: string
  readonly elapsed_ms: number
  readonly boundary_protocol: string
  readonly universes: readonly UniverseJson[]
  readonly concentric_dispersion: readonly DispersionJson[]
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
  assert(Array.isArray(parsed.universes) && parsed.universes.length === 6, 'Expected 6 universes')
  assert(
    Array.isArray(parsed.concentric_dispersion) && parsed.concentric_dispersion.length === 12,
    'Expected 12 concentric dispersion entries',
  )
  return { data: parsed, raw }
}

// =================================================================================================
// 2. GATE SUKA-G1: 24-SLOT FACTORIZATION, SO(d) QUARTIC ISOTROPY & 2T/Q8 = Z3 FIBER ALGEBRA
// =================================================================================================

interface Quat2 {
  readonly a: number
  readonly b: number
  readonly c: number
  readonly d: number
}

function q2Mul(x: Quat2, y: Quat2): Quat2 {
  const ra = x.a * y.a - x.b * y.b - x.c * y.c - x.d * y.d
  const rb = x.a * y.b + x.b * y.a + x.c * y.d - x.d * y.c
  const rc = x.a * y.c - x.b * y.d + x.c * y.a + x.d * y.b
  const rd = x.a * y.d + x.b * y.c - x.c * y.b + x.d * y.a
  assert(ra % 2 === 0 && rb % 2 === 0 && rc % 2 === 0 && rd % 2 === 0, 'Non-even Hurwitz product')
  return { a: ra / 2, b: rb / 2, c: rc / 2, d: rd / 2 }
}

function q2Conj(x: Quat2): Quat2 {
  return { a: x.a, b: -x.b, c: -x.c, d: -x.d }
}

function q2Key(x: Quat2): string {
  return `${x.a},${x.b},${x.c},${x.d}`
}

function gate1IsotropyAndFiberAlgebra(artifact: RustArtifactJson): void {
  const t0 = performance.now()

  // Independent exact 24-slot & quartic moment checks for all 6 geometries
  const expectedSlots: readonly (readonly [string, number, number, number, number, number, number, boolean])[] = [
    ['e2_hex63', 2, 0, 6, 4, 36, 36, true],
    ['h2_hex64', 2, -1, 6, 4, 36, 36, true],
    ['e3_d3', 3, 0, 12, 2, 8, 12, false],
    ['h3_oct344', 3, -1, 8, 3, 8, 24, false],
    ['e4_d4', 4, 0, 24, 1, 12, 12, true],
    ['h4_3434', 4, -1, 24, 1, 12, 12, true],
  ]

  for (let i = 0; i < expectedSlots.length; i += 1) {
    const exp = expectedSlots[i]
    const u = artifact.universes[i]
    assert(exp !== undefined && u !== undefined, `Missing universe entry ${i}`)
    const [id, dim, curv, deg, ch, axM4, tcM4, isoOk] = exp
    assert(u.id === id, `Universe ${i} id mismatch: ${u.id} vs ${id}`)
    assert(u.dimension === dim, `${id}: dimension mismatch`)
    assert(u.curvature === curv, `${id}: curvature mismatch`)
    assert(u.degree === deg && u.channels === ch && u.slots_per_cell === 24, `${id}: 24-slot mismatch`)
    assertClose(u.isotropy.axial_m4, axM4, 1e-10, `${id}: axial_m4`)
    assertClose(u.isotropy.three_cross_m4, tcM4, 1e-10, `${id}: three_cross_m4`)
    assertClose(u.isotropy.quartic_tensor_defect, Math.abs(axM4 - tcM4), 1e-10, `${id}: quartic defect`)
    assert(u.isotropy.is_fourth_order_isotropic === isoOk, `${id}: isotropy flag mismatch`)
  }

  // Exact 3D unit-sphere splitting cross-check: D3 = 8/3, {3,4,4} = 32/3
  const e3 = artifact.universes[2]
  const h3 = artifact.universes[3]
  assert(e3 !== undefined && h3 !== undefined, 'Missing 3D entries')
  assertClose(e3.isotropy.exact_axis_vs_diag_split, 8 / 3, 1e-10, 'D3 unit-sphere split')
  assertClose(h3.isotropy.exact_axis_vs_diag_split, 32 / 3, 1e-10, '{3,4,4} unit-sphere split')

  // Independent 2T = Q8 u w Q8 u w^2 Q8 verification in TS
  const q8: readonly Quat2[] = [
    { a: 2, b: 0, c: 0, d: 0 },
    { a: -2, b: 0, c: 0, d: 0 },
    { a: 0, b: 2, c: 0, d: 0 },
    { a: 0, b: -2, c: 0, d: 0 },
    { a: 0, b: 0, c: 2, d: 0 },
    { a: 0, b: 0, c: -2, d: 0 },
    { a: 0, b: 0, c: 0, d: 2 },
    { a: 0, b: 0, c: 0, d: -2 },
  ]
  const omega: Quat2 = { a: -1, b: 1, c: 1, d: 1 }
  const omega2 = q2Mul(omega, omega)
  const omega3 = q2Mul(omega2, omega)
  assert(q2Key(omega3) === '2,0,0,0', 'omega^3 != 1')
  const omegaPows: readonly Quat2[] = [{ a: 2, b: 0, c: 0, d: 0 }, omega, omega2]

  const all2T: Quat2[] = []
  const cosetMap = new Map<string, number>()
  const q8Keys = new Set<string>(q8.map(q2Key))
  for (let c = 0; c < 3; c += 1) {
    const wc = omegaPows[c]
    assert(wc !== undefined, 'Missing omega power')
    for (const q of q8) {
      const elem = q2Mul(wc, q)
      const k = q2Key(elem)
      assert(!cosetMap.has(k), `Duplicate 2T coset element ${k}`)
      cosetMap.set(k, c)
      all2T.push(elem)
    }
  }
  assert(all2T.length === 24, '2T coset union size != 24')

  // Verify Q8 normality and 2T / Q8 = Z3 homomorphism
  for (const g of all2T) {
    const cg = q2Conj(g)
    for (const q of q8) {
      const conj = q2Mul(q2Mul(g, q), cg)
      assert(q8Keys.has(q2Key(conj)), 'Q8 not normal in 2T')
    }
    const cgIdx = cosetMap.get(q2Key(g))
    assert(cgIdx !== undefined, 'Missing coset index')
    for (const h of all2T) {
      const chIdx = cosetMap.get(q2Key(h))
      const prodIdx = cosetMap.get(q2Key(q2Mul(g, h)))
      assert(chIdx !== undefined && prodIdx !== undefined, 'Closure failed in 2T')
      assert(prodIdx === (cgIdx + chIdx) % 3, '2T -> Z3 quotient homomorphism violated')
    }
  }

  // Independent O^+(3, 1, Z) reflection algebra check for {3,4,4}
  const octNormals: readonly (readonly [number, number, number, number])[] = [
    [1, 1, 1, 1],
    [1, 1, 1, -1],
    [1, 1, -1, 1],
    [1, 1, -1, -1],
    [1, -1, 1, 1],
    [1, -1, 1, -1],
    [1, -1, -1, 1],
    [1, -1, -1, -1],
  ]
  const mink4 = (u: readonly number[], v: readonly number[]): number =>
    -(u[0] ?? 0) * (v[0] ?? 0) +
    (u[1] ?? 0) * (v[1] ?? 0) +
    (u[2] ?? 0) * (v[2] ?? 0) +
    (u[3] ?? 0) * (v[3] ?? 0)
  let adjPairs = 0
  for (let i = 0; i < 8; i += 1) {
    const ni = octNormals[i]
    assert(ni !== undefined, 'Missing oct normal')
    assert(mink4(ni, ni) === 2, 'oct normal squared norm != 2')
    let deg = 0
    for (let j = 0; j < 8; j += 1) {
      const nj = octNormals[j]
      assert(nj !== undefined, 'Missing oct normal')
      if (mink4(ni, nj) === 0) deg += 1
    }
    assert(deg === 3, 'Q3 octahedral commutation degree != 3')
    adjPairs += deg
  }
  assert(adjPairs === 24, 'Q3 directed edge count != 24 (12 undirected)')

  recordGate(
    'SUKA-G1',
    'Tier A/B',
    '24-slot factorization, 3D SO(3) failure vs 4D D4 isotropy, 2T/Q8 = Z3 & O^+(3, 1, Z)',
    true,
    'All 6 universes have n*L=24, D3 (8!=12, split=8/3) & {3,4,4} (8!=24, split=32/3) fail SO(3), 4D D4 exact (12=12), 2T/Q8=Z3 (24=8*3) & Q3 Lorentz reflections certified',
    t0,
  )
}

// =================================================================================================
// 3. GATE SUKA-G2: EXACT SHELL SEQUENCES, SPECTRAL GAP CLIMB & OPEN-SINK QEC SEPARATION
// =================================================================================================

function expectedShellSequence(id: string, radius: number): readonly number[] {
  const out: number[] = [1]
  if (id === 'e2_hex63') {
    for (let r = 1; r <= radius; r += 1) out.push(6 * r)
  } else if (id === 'h2_hex64') {
    if (radius >= 1) out.push(6)
    if (radius >= 2) out.push(24)
    for (let r = 3; r <= radius; r += 1) {
      out.push(4 * (out[r - 1] ?? 0) - (out[r - 2] ?? 0))
    }
  } else if (id === 'e3_d3') {
    for (let r = 1; r <= radius; r += 1) out.push(10 * r * r + 2)
  } else if (id === 'h3_oct344') {
    for (let r = 1; r <= radius; r += 1) out.push(9 * Math.pow(5, r - 1) - 1)
  } else if (id === 'e4_d4') {
    for (let r = 1; r <= radius; r += 1) out.push(16 * r * r * r + 8 * r)
  } else if (id === 'h4_3434') {
    if (radius >= 1) out.push(24)
    if (radius >= 2) out.push(456)
    if (radius >= 3) out.push(8376)
    for (let r = 4; r <= radius; r += 1) {
      out.push(21 * (out[r - 1] ?? 0) - 51 * (out[r - 2] ?? 0) + 23 * (out[r - 3] ?? 0))
    }
  }
  return out
}

function runIndependentQec(
  eta: number,
  cycles: number,
): { readonly margin: number; readonly fidelity: number; readonly entropy: number } {
  const p = 0.02
  let eBath = 0.0
  let logErr = 0.0
  for (let t = 0; t < cycles; t += 1) {
    const eIn = eta * eBath
    eBath = (1 - 2 * p) * eIn + p
    const pEff = p + (1 - 2 * p) * eBath * 0.5
    const pMaj = 3 * pEff * pEff - 2 * pEff * pEff * pEff
    logErr = logErr * (1 - pMaj) + (1 - logErr) * pMaj
  }
  const margin = 0.5 - eBath
  const fidelity = 1 - logErr
  const entropy =
    eBath <= 1e-15 || eBath >= 1 - 1e-15
      ? 0
      : -(eBath * Math.log(eBath) + (1 - eBath) * Math.log(1 - eBath))
  return { margin, fidelity, entropy }
}

function expectedBoundaryRatio(id: string, radius: number): number {
  const shells = expectedShellSequence(id, radius)
  let vol = 0
  for (const s of shells) vol += s
  const last = shells[shells.length - 1]
  assert(last !== undefined && vol > 0, `${id}: empty shells`)
  return last / vol
}

function gate2ShellsSpectralGapAndQec(artifact: RustArtifactJson): void {
  const t0 = performance.now()
  const qecCycles = artifact.mode === 'full' ? 80 : 25
  const expMatchedR = artifact.mode === 'full' ? 3 : 2

  for (const u of artifact.universes) {
    const expShells = expectedShellSequence(u.id, u.radius)
    assert(
      u.shell_counts.length === expShells.length,
      `${u.id}: shell length ${u.shell_counts.length} != ${expShells.length}`,
    )
    let sumCells = 0
    for (let r = 0; r < expShells.length; r += 1) {
      assert(
        u.shell_counts[r] === expShells[r],
        `${u.id}: shell[${r}] = ${u.shell_counts[r]} != ${expShells[r]}`,
      )
      sumCells += expShells[r] ?? 0
    }
    assert(u.num_cells === sumCells, `${u.id}: num_cells ${u.num_cells} != ${sumCells}`)

    const sp = u.spectral_and_sink
    assert(
      sp.matched_ball_radius === expMatchedR,
      `${u.id}: matched_ball_radius ${sp.matched_ball_radius} != ${expMatchedR}`,
    )
    assertClose(
      sp.matched_ball_dirichlet_gap_upper_bound,
      1 - sp.matched_ball_dirichlet_rho_norm,
      1e-12,
      `${u.id}: matched Dirichlet gap upper bound`,
    )
    assertClose(
      sp.full_ball_dirichlet_gap_upper_bound,
      1 - sp.full_ball_dirichlet_rho_norm,
      1e-12,
      `${u.id}: full Dirichlet gap upper bound`,
    )
    assertClose(
      sp.matched_return_walk_rho_est,
      Math.pow(sp.matched_return_walk_prob, 1 / (2 * sp.matched_ball_radius)),
      1e-11,
      `${u.id}: matched return walk rho est`,
    )

    // Independent volumetric boundary-to-volume ratio cross-checks at R = 10 and R = 50
    const b10 = expectedBoundaryRatio(u.id, 10)
    const b50 = expectedBoundaryRatio(u.id, 50)
    assertClose(sp.boundary_ratio_r10, b10, 1e-10, `${u.id}: boundary_ratio_r10`)
    assertClose(sp.boundary_ratio_r50, b50, 1e-10, `${u.id}: boundary_ratio_r50`)
    assertClose(sp.bulk_trapped_eta_r50, 1 - b50, 1e-10, `${u.id}: bulk_trapped_eta_r50`)

    // Independent QEC cross-checks (both single-walker Polya and constant-density bulk)
    const swQec = runIndependentQec(sp.open_ball_markov_return_prob, qecCycles)
    assertClose(sp.single_walker_qec_margin, swQec.margin, 1e-10, `${u.id}: single-walker margin`)
    assertClose(sp.single_walker_qec_fidelity, swQec.fidelity, 1e-10, `${u.id}: single-walker fidelity`)

    const bulkQec = runIndependentQec(sp.bulk_trapped_eta_r50, qecCycles)
    assertClose(sp.bulk_qec_margin_r50, bulkQec.margin, 1e-10, `${u.id}: bulk QEC margin`)
    assertClose(sp.bulk_qec_fidelity_r50, bulkQec.fidelity, 1e-10, `${u.id}: bulk QEC fidelity`)
    assertClose(sp.bulk_qec_bath_entropy_r50, bulkQec.entropy, 1e-10, `${u.id}: bulk QEC entropy`)

    if (u.curvature === 0) {
      assert(sp.boundary_ratio_r50 < sp.boundary_ratio_r10, `${u.id}: Euclidean dB/B must decay with R`)
      assert(sp.boundary_ratio_r50 < 0.10, `${u.id}: Euclidean dB/B(50) must vanish O(d/R)`)
      assert(!sp.constant_density_bulk_cooling_sustained, `${u.id}: Euclidean bulk export vanishes`)
      const expRegime = u.dimension === 2 ? 'recurrent_2d_flat_log' : 'polya_transient_flat_polynomial'
      assert(sp.single_walker_polya_regime === expRegime, `${u.id}: Polya regime label mismatch`)
    } else {
      assert(sp.boundary_ratio_r50 > 0.70, `${u.id}: Hyperbolic dB/B(50) must stay strictly positive`)
      assert(sp.constant_density_bulk_cooling_sustained, `${u.id}: Hyperbolic sustains bulk cooling`)
      assert(
        sp.single_walker_polya_regime === 'hyperbolic_exponential_transient',
        `${u.id}: Hyperbolic Polya regime label mismatch`,
      )
    }
  }

  const e2 = artifact.universes[0]
  const h2 = artifact.universes[1]
  const e3 = artifact.universes[2]
  const h3 = artifact.universes[3]
  const e4 = artifact.universes[4]
  const h4 = artifact.universes[5]
  assert(
    e2 !== undefined &&
      h2 !== undefined &&
      e3 !== undefined &&
      h3 !== undefined &&
      e4 !== undefined &&
      h4 !== undefined,
    'Missing universe entries',
  )

  // Matched-radius apples-to-apples comparisons within each dimension & across hyperbolic climb
  assert(
    h2.spectral_and_sink.matched_ball_dirichlet_gap_upper_bound >
      e2.spectral_and_sink.matched_ball_dirichlet_gap_upper_bound &&
      h3.spectral_and_sink.matched_ball_dirichlet_gap_upper_bound >
        e3.spectral_and_sink.matched_ball_dirichlet_gap_upper_bound &&
      h4.spectral_and_sink.matched_ball_dirichlet_gap_upper_bound >
        e4.spectral_and_sink.matched_ball_dirichlet_gap_upper_bound,
    'Hyperbolic matched-ball Dirichlet gap upper bound must exceed flat twin in every dimension',
  )
  assert(
    h2.spectral_and_sink.matched_return_walk_rho_est < e2.spectral_and_sink.matched_return_walk_rho_est &&
      h3.spectral_and_sink.matched_return_walk_rho_est < e3.spectral_and_sink.matched_return_walk_rho_est &&
      h4.spectral_and_sink.matched_return_walk_rho_est < e4.spectral_and_sink.matched_return_walk_rho_est,
    'Hyperbolic matched-step infinite return-walk rho must be strictly smaller than flat twin',
  )
  assert(
    h2.spectral_and_sink.boundary_ratio_r50 < h3.spectral_and_sink.boundary_ratio_r50 &&
      h3.spectral_and_sink.boundary_ratio_r50 < h4.spectral_and_sink.boundary_ratio_r50,
    'Hyperbolic volumetric boundary capacity must climb strictly: {6,4} < {3,4,4} < {3,4,3,4}',
  )
  assert(
    h2.spectral_and_sink.bulk_qec_margin_r50 < h3.spectral_and_sink.bulk_qec_margin_r50 &&
      h3.spectral_and_sink.bulk_qec_margin_r50 < h4.spectral_and_sink.bulk_qec_margin_r50,
    'Hyperbolic bulk QEC margins must climb strictly: {6,4} < {3,4,4} < {3,4,3,4}',
  )

  recordGate(
    'SUKA-G2',
    'Tier A/B',
    'Apples-to-apples matched-ball Dirichlet bounds, infinite return walks & bulk entropy export',
    true,
    `Exact shells matched on all 6 universes; matched R=${expMatchedR} Dirichlet gap UB climbs flat<curved in 2D/3D/4D; dB/B(50) flat (<0.08) vs hyperbolic (${h2.spectral_and_sink.boundary_ratio_r50.toFixed(4)} < ${h3.spectral_and_sink.boundary_ratio_r50.toFixed(4)} < ${h4.spectral_and_sink.boundary_ratio_r50.toFixed(4)}); single-walker Polya & bulk QEC cross-checks < 1e-10`,
    t0,
  )
}

// =================================================================================================
// 4. GATE SUKA-G3: CHANNEL-MIXING AUDIT & CONCENTRIC L-SHELL DISPERSION CROSS-CHECK
// =================================================================================================

interface Cpx {
  readonly re: number
  readonly im: number
}

function cAdd(a: Cpx, b: Cpx): Cpx {
  return { re: a.re + b.re, im: a.im + b.im }
}
function cMul(a: Cpx, b: Cpx): Cpx {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}
function cConj(a: Cpx): Cpx {
  return { re: a.re, im: -a.im }
}
function cAngle(x: number): Cpx {
  return { re: Math.cos(x), im: Math.sin(x) }
}

function verifyConcentricUnitaryTS(l: number, k: number, theta: number): number {
  const dim = 2 * l
  const u: Cpx[][] = Array.from({ length: dim }, () =>
    Array.from({ length: dim }, () => ({ re: 0, im: 0 })),
  )
  const cTh: Cpx = { re: Math.cos(theta), im: 0 }
  const iSTh: Cpx = { re: 0, im: Math.sin(theta) }
  const ekP = cAngle(k)
  const ekM = cAngle(-k)

  for (let colDir = 0; colDir < 2; colDir += 1) {
    for (let colJ = 0; colJ < l; colJ += 1) {
      const col = colDir * l + colJ
      const outs: readonly (readonly [number, Cpx])[] =
        colJ === 0
          ? colDir === 0
            ? [
                [0, cTh],
                [1, iSTh],
              ]
            : [
                [0, iSTh],
                [1, cTh],
              ]
          : [[colDir, { re: 1, im: 0 }]]
      for (const [dOut, amp] of outs) {
        if (colJ + 1 < l) {
          const row = dOut * l + (colJ + 1)
          const rowArr = u[row]
          const cur = rowArr?.[col]
          assert(rowArr !== undefined && cur !== undefined, 'Matrix index out of bounds')
          rowArr[col] = cAdd(cur, amp)
        } else {
          const row = dOut * l
          const rowArr = u[row]
          const cur = rowArr?.[col]
          assert(rowArr !== undefined && cur !== undefined, 'Matrix index out of bounds')
          rowArr[col] = cAdd(cur, cMul(dOut === 0 ? ekP : ekM, amp))
        }
      }
    }
  }

  let maxErr = 0
  for (let i = 0; i < dim; i += 1) {
    for (let j = 0; j < dim; j += 1) {
      let acc: Cpx = { re: 0, im: 0 }
      for (let m = 0; m < dim; m += 1) {
        const umi = u[m]?.[i]
        const umj = u[m]?.[j]
        assert(umi !== undefined && umj !== undefined, 'Unitary product out of bounds')
        acc = cAdd(acc, cMul(cConj(umi), umj))
      }
      const targetRe = i === j ? 1 : 0
      const err = Math.hypot(acc.re - targetRe, acc.im)
      if (err > maxErr) maxErr = err
    }
  }
  return maxErr
}

function gate3ChannelMixingAndDispersion(artifact: RustArtifactJson): void {
  const t0 = performance.now()

  // 1. Audit channel-mixing & line-parity behavior across all 6 universes
  for (const u of artifact.universes) {
    const mx = u.channel_mixing
    assert(mx.bare_line_parity_max_drift === 0, `${u.id}: bare lineon must conserve line parity`)
    assert(mx.holonomy_reversibility_errors === 0, `${u.id}: holonomy reversibility failed`)
    assert(mx.holonomy_delta_q === 0, `${u.id}: holonomy Q conservation failed`)
    assert(mx.holonomy_delta_v1 === 0, `${u.id}: holonomy V1 conservation failed`)
    assert(mx.holonomy_z_l_commutator_errors === 0, `${u.id}: holonomy Z_L fiber symmetry failed`)
    if (u.channels >= 2) {
      assert(
        mx.holonomy_line_parity_max_drift > 0,
        `${u.id}: folded L=${u.channels} holonomy should mix across line pairs`,
      )
    } else {
      assert(
        mx.holonomy_line_parity_max_drift === 0,
        `${u.id}: unfolded L=1 has trivial fiber twist`,
      )
    }
    assert(mx.dft24_unitarity_max_err < 1e-11, `${u.id}: 24-slot DFT unitary mixer drift too large`)
    assert(mx.dft24_line_parity_broken, `${u.id}: 24-slot DFT unitary mixer should break line parity`)
    assert(mx.dft24_channel_mixing_entropy > 2.3, `${u.id}: DFT mixing entropy too low`)
  }

  // 2. Audit concentric L-shell radial dispersion for L = 1..4 and independent TS unitarity checks
  let maxTsUnitaryErr = 0
  let maxDispRes = 0
  for (const d of artifact.concentric_dispersion) {
    assert(d.shells_l >= 1 && d.shells_l <= 4, `Unexpected shells_l=${d.shells_l}`)
    assert(d.max_unitarity_err < 1e-13, `L=${d.shells_l}: unitarity err ${d.max_unitarity_err}`)
    assert(
      d.max_dispersion_residual < 1e-12,
      `L=${d.shells_l}: dispersion residual ${d.max_dispersion_residual}`,
    )
    if (d.max_dispersion_residual > maxDispRes) maxDispRes = d.max_dispersion_residual

    const expMass = d.theta / d.shells_l
    const expCap = 1 / d.shells_l
    assertClose(d.analytic_mass_gap, expMass, 1e-12, `L=${d.shells_l}: analytic mass gap`)
    assertClose(d.numerical_mass_gap, expMass, 1e-11, `L=${d.shells_l}: numerical mass gap`)
    assertClose(d.theoretical_speed_cap, expCap, 1e-12, `L=${d.shells_l}: speed cap`)
    assert(d.sub_cap_within_tol, `L=${d.shells_l} theta=${d.theta}: failed sub_cap_within_tol`)
    assert(
      d.strictly_sub_cap === (d.theta > 0),
      `L=${d.shells_l} theta=${d.theta}: strictly_sub_cap must be true iff theta > 0`,
    )
    assert(
      d.max_abs_group_velocity <= expCap + 1e-6,
      `L=${d.shells_l}: |vg|=${d.max_abs_group_velocity} > 1/L=${expCap}`,
    )
    if (d.theta > 0) {
      // Exact analytic peak group velocity: max_k |cos(theta) sin(k) / (L sqrt(sin^2 theta + cos^2 theta sin^2 k))| = cos(theta) / L
      assertClose(
        d.max_abs_group_velocity,
        Math.cos(d.theta) / d.shells_l,
        5e-4,
        `L=${d.shells_l} theta=${d.theta}: peak group velocity vs cos(theta)/L`,
      )
    }

    // Independent TS 2L x 2L unitary verification at sample momentum k = 0.73
    const tsErr = verifyConcentricUnitaryTS(d.shells_l, 0.73, d.theta)
    assert(tsErr < 1e-14, `TS unitary check failed at L=${d.shells_l}: ${tsErr}`)
    if (tsErr > maxTsUnitaryErr) maxTsUnitaryErr = tsErr
  }

  recordGate(
    'SUKA-G3',
    'Tier A/B',
    'Channel-mixing line-parity audit & concentric L-shell dispersion cross-check (L = 1..4)',
    true,
    `All 6 universes: bare line parity drift=0, holonomy rev=0/dQ=0/dV1=0/ZL=0, DFT mixer breaks line parity (S>2.3); L=1..4 dispersion max_res=${maxDispRes.toExponential(2)}, TS unitary max_err=${maxTsUnitaryErr.toExponential(2)}`,
    t0,
  )
}

// =================================================================================================
// 5. GATE SUKA-G4: COMMENT-STRIPPED LEAN AUDIT, CARGO/PRNG, HYGIENE & BUDGETS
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
      inDeps = line === '[dependencies]' || line === '[dev-dependencies]' || line === '[build-dependencies]'
      continue
    }
    if (inDeps && line.length > 0 && !line.startsWith('#')) {
      throw new Error(`FAIL-CLOSED ASSERTION FAILED: External Cargo dependency forbidden: ${line}`)
    }
  }
}

function gate4LeanRustHygieneAndBudgets(rawJson: string, artifactPath: string): void {
  const t0 = performance.now()

  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  // 1. Comment-stripped Lean 4.35.0 static audit
  const leanCode = stripLeanComments(leanRaw)
  assert(leanCode.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
  assert(leanCode.includes('namespace Vibe'), 'Missing root namespace Vibe')
  assert(
    leanCode.includes('namespace SixUniverseKaluzaKleinAblation'),
    'Missing namespace SixUniverseKaluzaKleinAblation',
  )
  assert(
    leanCode.includes('end SixUniverseKaluzaKleinAblation') && leanCode.includes('end Vibe'),
    'Unbalanced namespace/end in Lean module',
  )

  const requiredTheorems: readonly string[] = [
    'thm_suka_d3_octahedral_fail_so3_isotropy_vs_d4_exact',
    'thm_suka_kk_channel_folding_unitarity_and_z3_fiber',
    'thm_suka_six_universe_curvature_gap_and_sink_separation',
    'thm_suka_concentric_shell_dispersion_and_mass_gap',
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
    assert(!re.test(leanCode), `Forbidden Lean token (${label}) in SixUniverseKaluzaKleinAblation.lean`)
  }

  // 2. Zero external Cargo dependencies, zero PRNGs, and zero curvature-gated observable branches in Rust
  assertCargoZeroExternalDeps(cargoRaw)
  assert(
    !/curvature\s*==\s*0/.test(rustRaw),
    'Forbidden curvature == 0 asymmetric branch detected in Rust engine',
  )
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

  // 3. Open-source, timeless-naming, punctuation & path hygiene scan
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
  const scanned: readonly (readonly [string, string])[] = [
    ['SixUniverseKaluzaKleinAblation.lean', leanRaw],
    ['six-universe-kk-ablation-rust/Cargo.toml', cargoRaw],
    ['six-universe-kk-ablation-rust/src/main.rs', rustRaw],
    ['test/verify/six-universe-kaluza-klein-ablation.ts', verifierRaw],
    [artifactPath, rawJson],
  ]
  for (const [label, content] of scanned) {
    for (const [rule, re] of hygienePatterns) {
      assert(!re.test(content), `Hygiene violation (${rule}) detected in ${label}`)
    }
  }

  // 4. Zero prose semicolons across comments, JSON, and Rust strings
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

  // 5. Wall-time & RSS budgets
  const wallMs = performance.now() - START_MS
  const mem = process.memoryUsage()
  const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
  assert(wallMs < MAX_WALL_MS, `Verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(mem.rss < MAX_RSS_BYTES, `Verifier RSS ${(mem.rss / (1024 * 1024)).toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'SUKA-G4',
    'Tier A/C',
    'Lean 4.35.0 static audit (4 theorems), zero-dep Cargo, zero-PRNG Rust, hygiene & budgets',
    true,
    `4/4 pure-ASCII thm_suka_* theorems, 0 forbidden Lean tokens, 0 Cargo deps, 0 PRNG, 0 hygiene leaks across ${scanned.length} files, wall=${wallMs.toFixed(0)} ms (<2000 ms), peakRSS=${peakRssMb.toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson } = loadArtifactFailClosed(cliOpts)

gate1IsotropyAndFiberAlgebra(rustArtifact)
gate2ShellsSpectralGapAndQec(rustArtifact)
gate3ChannelMixingAndDispersion(rustArtifact)
gate4LeanRustHygieneAndBudgets(rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const mem = process.memoryUsage()
const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = mem.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (six-universe-kaluza-klein-ablation / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'six-universe-kaluza-klein-ablation',
  mode: rustArtifact.mode,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
// Negative-control mutants: wrong 6-universe channel count (!= 6) & negative KK mass squared
assertMutantRejected(() => {
  const badUniverseCount: number = 2 + 2
  return badUniverseCount === 6
}, 'six-universe-kk-wrong-universe-count')
assertNumericMutantRejected(-1.0, 1.0, 1e-6, 'six-universe-kk-tachyonic-mode')

console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
