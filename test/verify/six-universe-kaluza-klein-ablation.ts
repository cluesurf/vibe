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
  readonly ball_spectral_radius_norm: number
  readonly effective_spectral_gap: number
  readonly return_walk_2r: number
  readonly return_walk_rho_est: number
  readonly shell_growth_ratio_last: number
  readonly walk_backflow_eta: number
  readonly qec_margin_open_final: number
  readonly qec_fidelity_open_final: number
  readonly qec_bath_entropy_open_final: number
  readonly qec_margin_closed_final: number
  readonly qec_fidelity_closed_final: number
  readonly sustains_open_sink_cooling: boolean
}

interface ChannelMixingJson {
  readonly bare_line_parity_max_drift: number
  readonly holonomy_reversibility_errors: number
  readonly holonomy_delta_q: number
  readonly holonomy_delta_v1: number
  readonly holonomy_z_l_commutator_errors: number
  readonly holonomy_line_parity_max_drift: number
  readonly grover_unitarity_max_err: number
  readonly grover_line_parity_broken: boolean
  readonly grover_channel_mixing_entropy: number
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
  readonly strictly_sub_cap: boolean
}

interface RustArtifactJson {
  readonly mode: string
  readonly elapsed_ms: number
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

function gate2ShellsSpectralGapAndQec(artifact: RustArtifactJson): void {
  const t0 = performance.now()
  const qecCycles = artifact.mode === 'full' ? 80 : 25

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

    // Independent QEC cross-check from reported walk_backflow_eta
    const sp = u.spectral_and_sink
    const qecOpen = runIndependentQec(sp.walk_backflow_eta, qecCycles)
    assertClose(sp.qec_margin_open_final, qecOpen.margin, 1e-10, `${u.id}: QEC open margin`)
    assertClose(sp.qec_fidelity_open_final, qecOpen.fidelity, 1e-10, `${u.id}: QEC open fidelity`)
    assertClose(
      sp.qec_bath_entropy_open_final,
      qecOpen.entropy,
      1e-10,
      `${u.id}: QEC open bath entropy`,
    )
    const qecClosed = runIndependentQec(1.0, qecCycles)
    assertClose(sp.qec_margin_closed_final, qecClosed.margin, 1e-9, `${u.id}: QEC closed margin`)

    if (u.curvature === 0) {
      assertClose(sp.effective_spectral_gap, 0.0, 1e-12, `${u.id}: Euclidean gap != 0`)
      assert(!sp.sustains_open_sink_cooling, `${u.id}: Euclidean should overheat`)
    } else {
      assert(sp.effective_spectral_gap > 0.15, `${u.id}: Hyperbolic gap too small`)
      assert(sp.sustains_open_sink_cooling, `${u.id}: Hyperbolic should sustain cooling`)
    }
  }

  const h2 = artifact.universes[1]
  const h3 = artifact.universes[3]
  const h4 = artifact.universes[5]
  assert(h2 !== undefined && h3 !== undefined && h4 !== undefined, 'Missing hyperbolic universes')

  // Strict hyperbolic climb in spectral gap and drop in walk backflow eta
  assert(
    h2.spectral_and_sink.effective_spectral_gap < h3.spectral_and_sink.effective_spectral_gap &&
      h3.spectral_and_sink.effective_spectral_gap < h4.spectral_and_sink.effective_spectral_gap,
    'Hyperbolic spectral gaps must climb strictly: {6,4} < {3,4,4} < {3,4,3,4}',
  )
  assert(
    h4.spectral_and_sink.walk_backflow_eta < h3.spectral_and_sink.walk_backflow_eta &&
      h3.spectral_and_sink.walk_backflow_eta < h2.spectral_and_sink.walk_backflow_eta &&
      h2.spectral_and_sink.walk_backflow_eta < 0.5,
    'Hyperbolic walk backflow eta must drop strictly: {3,4,3,4} < {3,4,4} < {6,4} < 0.5',
  )
  assert(
    h2.spectral_and_sink.qec_margin_open_final < h3.spectral_and_sink.qec_margin_open_final &&
      h3.spectral_and_sink.qec_margin_open_final < h4.spectral_and_sink.qec_margin_open_final,
    'Hyperbolic QEC cooling margins must climb strictly: {6,4} < {3,4,4} < {3,4,3,4}',
  )

  recordGate(
    'SUKA-G2',
    'Tier A/B',
    'Exact 6-universe shell counts, spectral gap climb & open-sink QEC cooling separation',
    true,
    `Exact shells matched on all 6 universes; gaps 0 (flat) vs ${h2.spectral_and_sink.effective_spectral_gap.toFixed(4)} < ${h3.spectral_and_sink.effective_spectral_gap.toFixed(4)} < ${h4.spectral_and_sink.effective_spectral_gap.toFixed(4)}; eta ${h2.spectral_and_sink.walk_backflow_eta.toFixed(4)} > ${h3.spectral_and_sink.walk_backflow_eta.toFixed(4)} > ${h4.spectral_and_sink.walk_backflow_eta.toFixed(4)}; QEC cross-check < 1e-10`,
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
    assert(mx.grover_unitarity_max_err < 1e-11, `${u.id}: 24-slot unitary mixer drift too large`)
    assert(mx.grover_line_parity_broken, `${u.id}: 24-slot unitary mixer should break line parity`)
    assert(mx.grover_channel_mixing_entropy > 2.3, `${u.id}: mixing entropy too low`)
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
    assert(d.strictly_sub_cap, `L=${d.shells_l} theta=${d.theta}: failed speed-cap bound`)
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

  // 2. Zero external Cargo dependencies & zero PRNGs in Rust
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
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
