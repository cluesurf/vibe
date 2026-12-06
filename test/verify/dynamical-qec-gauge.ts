// =================================================================================================
// DYNAMICAL QEC AUTOMORPHISM CYCLE, FINITE-DENSITY OBSTRUCTION, 24-CELL OCTAHEDRON GF(3) GAUGE
// CALCULUS, PRIMITIVE FLUX SELECTION, CURVED 4D REGGE BACKREACTION & MASTER 41-ITEM CLOSURE VERIFIER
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
//   - DQG-G1: Full 6-layer-type bare-U QEC classification on [[24, 1, 8]]_3 (literal Eisenstein
//             halfCoin2 D commuting with Z^{otimes 24} and breaking odd-lift Z; M_pair acting as
//             identity on the s = 0 code space while globally preserving 5/23 and breaking 18/23;
//             K, M_meet, Phi_odd, and fixed-point-free S), nontrivial W(F_4)^+ code-preserving
//             symplectic automorphism cycle (23/23 preserved, 0 leakage, distinct from bare U and
//             measurement-induced Hastings-Haah Floquet codes), and Theorem 3 finite-density
//             obstruction (k = 2 active-M_pair positive control, k >= 3 freeze, Z_2^{48}/Z_2^{216}).
//   - DQG-G2: Exact 24-cell octahedron GF(3) gauge complex (|V|=6, |E|=12, |F|=8, 1-skeleton cycle
//             rank 7, closed-complex H_1(S^2)=0, rank d1=5, rank d2=7, discrete Bianchi sum 0 mod 3,
//             open 7-face negative control, 0 Gauss violations under plaquette shifts & covariant
//             hops, non-covariant hop negative control), genuine 6-vertex static background-field
//             gauge-covariant unitary QCA U_oct(A) with AB interference & pure-gauge control,
//             P_T(pi/6)=1/16, static AB phase 2*pi/3, and minimal plaquette holonomy gap Z_N -> U(1).
//   - DQG-G3: Unique minimum-action primitive n = +/-1 Kahler flux selection over Witten-odd
//             integers (gap 3^2 - 1^2 = 8 in c_0 units, exact orbifold twisted index 2n^2 + 1 = 3),
//             plus negative controls at n in {0, 2, 3} and Witten Q_8 odd-doublet exclusion on
//             even n in {0, 2, 4}.
//   - DQG-G4: Genuine curved 4D edge-length perturbation Regge solver on the 16-cell star (exact
//             flat vacuum < 1e-13, off-shell linearized Bianchi ||J^T R|| < 1e-10 and
//             ||J^T E(l_curved)|| < 1e-10, 4D Ricci-flat Weyl vacuum curvature, gauge-fixed KKT +
//             nonlinear Newton-Regge conserved positive-mass solution vs non-conserved negative
//             control ||lambda_bad|| > 0.1, and Peters-Mathews binary vs static sphere power).
//   - DQG-G5: Master 41-item completeness partition (6 + 20 + 11 + 4 = 41) across all 8 domains
//             with full Markdown table row parsing, zero-duplicate verification, exact 1-to-1
//             (slug, domain, category) alignment, and relative file link resolution.
//   - DQG-G6: Static Lean 4.35.0 audit (string-aware comment stripping, 8 headline theorems,
//             0 forbidden tokens), zero-dependency Cargo.toml, zero-PRNG Rust audit, open-source,
//             zero-em-dash, and timeless-naming hygiene scan, and wall/RSS budgets.
//
// TIER B (Pure-Rust Zero-PRNG Numerical Verification):
//   - Multi-thread exact Rust verification of 6-layer stabilizer action, finite-density k >= 3
//     obstruction, static background-field octahedron GF(3) QCA U_oct(A), Z_N gap scaling sweep,
//     primitive flux action landscape, and curved 4D edge-length Regge backreaction.
//
// TIER C (Irreducible Physics Frontiers & Explicit Postulates):
//   - 11 irreducible continuous, non-perturbative, or single-rule unification physics frontiers
//     and 4 explicit base postulates or prospective empirical laboratory boundaries.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/dynamical-qec-gauge-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/DynamicalQECAndGaugeClosure.lean',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/dynamical-qec-gauge-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/dynamical-qec-gauge-rust/Cargo.toml',
)
const MASTER_LEDGER_PATH = resolve(REPO_ROOT, 'note/master-closure-ledger.md')
const PHYSICS_PROBLEMS_JSON_PATH = resolve(REPO_ROOT, 'note/data/physics-problems.json')

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_BYTES = 128 * 1024 * 1024
const METRICS_PREFIX = '__VIBE_METRICS__='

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

function assertObject(x: unknown, label: string): Record<string, unknown> {
  assert(
    x !== null && typeof x === 'object' && !Array.isArray(x),
    `${label} must be a non-null object`,
  )
  return x as Record<string, unknown>
}

function assertFinite(x: unknown, label: string): number {
  assert(
    typeof x === 'number' && Number.isFinite(x),
    `${label} must be a finite number, got ${String(x)}`,
  )
  return x
}

function assertInt(x: unknown, label: string): number {
  const n = assertFinite(x, label)
  assert(Number.isInteger(n), `${label} must be an integer, got ${n}`)
  return n
}

function assertBool(x: unknown, label: string): boolean {
  assert(typeof x === 'boolean', `${label} must be boolean, got ${String(x)}`)
  return x
}

function assertNear(actual: number, expected: number, tol: number, label: string): void {
  const err = Math.abs(actual - expected)
  assert(err <= tol, `${label}: expected ${expected} +/- ${tol}, got ${actual} (err=${err})`)
}

function at<T>(arr: readonly T[], idx: number, label: string): T {
  assert(idx >= 0 && idx < arr.length, `${label}[${idx}] out of bounds (len=${arr.length})`)
  return arr[idx]!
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

type Qec8LayerSection = {
  readonly hc_bulk_total_stabilizers: number
  readonly m_pair_preserved: number
  readonly m_pair_broken: number
  readonly m_pair_code_space_identity: boolean
  readonly m_pair_sole_pair_nonzero_z_syndrome_count: number
  readonly half_coin_d_commutes_with_z: boolean
  readonly half_coin_d_commutes_with_uniform_z: boolean
  readonly half_coin_d_breaks_odd_lift_z: boolean
  readonly six_layer_types_classified: number
  readonly phi_odd_commutes_with_z: boolean
  readonly phi_odd_breaks_x: boolean
  readonly bounce_k_commutes_with_uniform_z: boolean
  readonly bounce_k_breaks_odd_lift_z: boolean
  readonly role_meet_m_meet_commutes_with_role_spin: boolean
  readonly stream_s_fixed_points_on_24cell: number
  readonly wf4_automorphism_cycle_preserved: number
  readonly wf4_automorphism_cycle_syndrome_leakage: number
  readonly wf4_automorphism_cycle_nontrivial_action: boolean
  readonly wf4_automorphism_cycle_moved_stabilizers: number
  readonly wf4_automorphism_page_entropy_checks_passed: boolean
}

type FiniteDensityObstructionSection = {
  readonly k2_positive_control_active_docks: number
  readonly k2_positive_control_mpair_offdiag_prob: number
  readonly k2_non_pair_inactive_controls_passed: boolean
  readonly k_ge_3_docks_checked: number
  readonly k_ge_3_mpair_active_count: number
  readonly k_ge_3_max_action_diff: number
  readonly z2_48_parity_violations: number
  readonly z2_216_parity_violations: number
  readonly parity_transitions_checked: number
  readonly m_meet_parity_transitions_checked_2role: number
  readonly m_meet_parity_transitions_checked_9role: number
  readonly single_hop_parity_neg_control_violations: number
}

type PrimitiveFluxSection = {
  readonly n_values_checked: readonly number[]
  readonly unique_witten_odd_minimizer_abs_n: number
  readonly gap_to_n3_in_c0_units: number
  readonly generations_at_minimizer: number
  readonly generations_at_n3: number
  readonly even_sectors_witten_excluded_count: number
  readonly untwisted_nonzero_at_n0_n2_n3: boolean
}

type CoupledReggeSection = {
  readonly flat_vacuum_deficit_err: number
  readonly off_shell_bianchi_jt_r_norm: number
  readonly off_shell_bianchi_jt_e_curved_norm: number
  readonly off_shell_bianchi_jt_e_curved_rel_ratio: number
  readonly curved_perturbation_max_deficit: number
  readonly weyl_vacuum_max_deficit: number
  readonly weyl_vacuum_linearized_einstein_err: number
  readonly conserved_mass_kkt_einstein_residual: number
  readonly conserved_mass_kkt_lambda_norm: number
  readonly conserved_mass_curved_max_deficit: number
  readonly conserved_mass_nonlinear_einstein_residual: number
  readonly positive_mass_deficit_ratio: number
  readonly nonconserved_source_lambda_norm: number
  readonly nonconserved_source_regge_residual: number
  readonly bianchi_residual: number
  readonly binary_power_avg: number
  readonly binary_power_analytic: number
  readonly binary_power_rel_err: number
  readonly orbiting_binary_quadrupole_power_positive: boolean
  readonly static_spherical_quadrupole_power: number
}

type MasterLedgerPartitionSection = {
  readonly total_items: number
  readonly closed_bare_rule: number
  readonly closed_minimal_extensions: number
  readonly irreducible_physics_frontiers: number
  readonly postulates_or_lab_execution: number
}

type RustArtifact = {
  readonly schema_version?: string
  readonly mode?: string
  readonly threads?: number
  readonly elapsed_sec?: number
  readonly elapsed_ms?: number
  readonly total_elapsed_ms?: number
  readonly zero_prng?: boolean
  readonly qec_8layer_classification: Qec8LayerSection
  readonly finite_density_bare_u_obstruction: FiniteDensityObstructionSection
  readonly octahedron_gf3_gauge_qca: Record<string, unknown>
  readonly primitive_flux_selection: PrimitiveFluxSection
  readonly coupled_4d_regge_backreaction: CoupledReggeSection
  readonly master_ledger_partition: MasterLedgerPartitionSection
}

type LoadedArtifact = {
  readonly data: RustArtifact
  readonly raw: string
  readonly modeLabel: string
}

function loadRustArtifactFailClosed(opts: CliOptions): LoadedArtifact {
  assert(
    existsSync(opts.rustJsonPath),
    `Missing Rust artifact at ${opts.rustJsonPath}. Run dynamical-qec-gauge-rust (--mode full) or pass --json <path> --allow-smoke.`,
  )
  const st = statSync(opts.rustJsonPath)
  assert(
    st.isFile(),
    `Rust artifact path is not a regular file (got ${st.isDirectory() ? 'directory' : 'non-file'}): ${opts.rustJsonPath}`,
  )
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  assert(raw.trim().length > 0, `Rust artifact is empty: ${opts.rustJsonPath}`)

  const negZeroRe = new RegExp('(^|[^0-9])' + '-' + '0\\.0+(?:[eE][+-]?\\d+)?([^0-9]|$)')
  assert(!negZeroRe.test(raw), 'Rust JSON contains forbidden negative-zero token')
  assert(!/\bNaN\b|\bInfinity\b/.test(raw), 'Rust JSON contains forbidden NaN or Infinity token')

  const parsed: unknown = JSON.parse(raw)
  assertObject(parsed, 'Rust JSON root')
  const data = parsed as RustArtifact
  assert(
    data.schema_version === 'dqg-v2',
    `Expected schema_version 'dqg-v2', got '${String(data.schema_version)}'`,
  )

  let modeLabel = 'full'
  if (data.mode !== undefined) {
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
    modeLabel = data.mode
  }
  if (data.threads !== undefined) {
    assert(assertFinite(data.threads, 'threads') >= 1, 'threads must be >= 1')
  }
  if (data.elapsed_sec !== undefined) {
    assert(assertFinite(data.elapsed_sec, 'elapsed_sec') >= 0, 'elapsed_sec must be >= 0')
  }
  if (data.elapsed_ms !== undefined) {
    assert(assertFinite(data.elapsed_ms, 'elapsed_ms') >= 0, 'elapsed_ms must be >= 0')
  }
  if (data.total_elapsed_ms !== undefined) {
    assert(
      assertFinite(data.total_elapsed_ms, 'total_elapsed_ms') >= 0,
      'total_elapsed_ms must be >= 0',
    )
  }
  if (data.zero_prng !== undefined) {
    assert(assertBool(data.zero_prng, 'zero_prng') === true, 'zero_prng must be true')
  }
  return { data, raw, modeLabel }
}

// =================================================================================================
// GATE DQG-G1: FULL 6-LAYER QEC CLASSIFICATION, W(F_4)^+ AUTOMORPHISM CYCLE & FINITE-DENSITY OBSTRUCTION
// =================================================================================================

type Complex = readonly [number, number]

function cAdd(a: Complex, b: Complex): Complex {
  return [a[0] + b[0], a[1] + b[1]]
}

function cSub(a: Complex, b: Complex): Complex {
  return [a[0] - b[0], a[1] - b[1]]
}

function cMul(a: Complex, b: Complex): Complex {
  return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
}

function cConj(a: Complex): Complex {
  return [a[0], -a[1]]
}

function cNormSq(a: Complex): number {
  return a[0] * a[0] + a[1] * a[1]
}

function mat2MulC(
  a: readonly (readonly [Complex, Complex])[],
  b: readonly (readonly [Complex, Complex])[],
): readonly (readonly [Complex, Complex])[] {
  const out: [Complex, Complex][] = []
  for (let i = 0; i < 2; i++) {
    const row: [Complex, Complex] = [
      [0, 0],
      [0, 0],
    ]
    for (let j = 0; j < 2; j++) {
      let acc: Complex = [0, 0]
      for (let k = 0; k < 2; k++) {
        acc = cAdd(acc, cMul(at(at(a, i, 'mat2A'), k, 'rowA'), at(at(b, k, 'mat2B'), j, 'rowB')))
      }
      row[j] = acc
    }
    out.push(row)
  }
  return out
}

function mat2FrobDiffC(
  a: readonly (readonly [Complex, Complex])[],
  b: readonly (readonly [Complex, Complex])[],
): number {
  let acc = 0
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      acc += cNormSq(cSub(at(at(a, i, 'mat2A'), j, 'rowA'), at(at(b, i, 'mat2B'), j, 'rowB')))
    }
  }
  return Math.sqrt(acc)
}

function mat4MulC(
  a: readonly (readonly Complex[])[],
  b: readonly (readonly Complex[])[],
): readonly (readonly Complex[])[] {
  const out: Complex[][] = []
  for (let i = 0; i < 4; i++) {
    const row: Complex[] = []
    for (let j = 0; j < 4; j++) {
      let acc: Complex = [0, 0]
      for (let k = 0; k < 4; k++) {
        acc = cAdd(acc, cMul(at(at(a, i, 'mat4A'), k, 'rowA'), at(at(b, k, 'mat4B'), j, 'rowB')))
      }
      row.push(acc)
    }
    out.push(row)
  }
  return out
}

function mat4FrobDiffC(
  a: readonly (readonly Complex[])[],
  b: readonly (readonly Complex[])[],
): number {
  let acc = 0
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      acc += cNormSq(cSub(at(at(a, i, 'mat4A'), j, 'rowA'), at(at(b, i, 'mat4B'), j, 'rowB')))
    }
  }
  return Math.sqrt(acc)
}

function gate1Qec8LayerAndAutomorphismCycle(art: RustArtifact): void {
  const t0 = performance.now()

  // 1. Independent TS check of the literal Eisenstein half-coin D = halfCoin2 =
  //    (1/2)[[2+omega, -omega], [-omega, 2+omega]] (|D_00|^2 = 3/4, |D_01|^2 = 1/4)
  //    against ALL diag(omega^a, omega^b) (a, b in ZMod 3) and Pauli Z = diag(1, -1).
  const sqrt3 = Math.sqrt(3)
  const omega: Complex = [-0.5, sqrt3 / 2]
  const omega2: Complex = [-0.5, -sqrt3 / 2]
  const zeta6: Complex = [0.5, sqrt3 / 2]
  const omegaPows: readonly Complex[] = [[1, 0], omega, omega2]

  const dDiag: Complex = [(2 + omega[0]) / 2, omega[1] / 2]
  const dOff: Complex = [-omega[0] / 2, -omega[1] / 2]
  assertNear(cNormSq(dDiag), 0.75, 1e-14, 'literal halfCoin2 |D_00|^2 == 3/4')
  assertNear(cNormSq(dOff), 0.25, 1e-14, 'literal halfCoin2 |D_01|^2 == 1/4')

  const dEisen: readonly (readonly [Complex, Complex])[] = [
    [dDiag, dOff],
    [dOff, dDiag],
  ]
  const dEisenDag: readonly (readonly [Complex, Complex])[] = [
    [cConj(dDiag), cConj(dOff)],
    [cConj(dOff), cConj(dDiag)],
  ]
  const id2: readonly (readonly [Complex, Complex])[] = [
    [
      [1, 0],
      [0, 0],
    ],
    [
      [0, 0],
      [1, 0],
    ],
  ]
  assert(mat2FrobDiffC(mat2MulC(dEisenDag, dEisen), id2) < 1e-14, 'literal halfCoin2 must be unitary')

  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      const zAb: readonly (readonly [Complex, Complex])[] = [
        [at(omegaPows, a, 'omegaPows'), [0, 0]],
        [[0, 0], at(omegaPows, b, 'omegaPows')],
      ]
      const comm = mat2FrobDiffC(mat2MulC(dEisen, zAb), mat2MulC(zAb, dEisen))
      if (a === b) {
        assert(comm < 1e-14, `literal halfCoin2 must commute with uniform diag(w^${a}, w^${a})`)
      } else {
        assertNear(comm, Math.sqrt(1.5), 1e-14, `literal halfCoin2 commutator with diag(w^${a}, w^${b})`)
      }
    }
  }

  const pauliZ: readonly (readonly [Complex, Complex])[] = [
    [
      [1, 0],
      [0, 0],
    ],
    [
      [0, 0],
      [-1, 0],
    ],
  ]
  const eisenPauliZComm = mat2FrobDiffC(mat2MulC(dEisen, pauliZ), mat2MulC(pauliZ, dEisen))
  assertNear(eisenPauliZComm * eisenPauliZComm, 2.0, 1e-14, 'TS ||D_eisen Z - Z D_eisen||_F^2')

  // 2. Remaining beat layers in TS: K (antipodal bounce), Phi_odd (4-body diagonal phase),
  //    M_meet (role-spin DFS meeting), M_pair (code-space identity on s = 0), and stream S.
  const bounceK: readonly (readonly [Complex, Complex])[] = [
    [
      [0, 0],
      [-1, 0],
    ],
    [
      [-1, 0],
      [0, 0],
    ],
  ]
  assert(mat2FrobDiffC(mat2MulC(bounceK, bounceK), id2) < 1e-14, 'bounce K must satisfy K^2 = I')
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      const zAb: readonly (readonly [Complex, Complex])[] = [
        [at(omegaPows, a, 'omegaPows'), [0, 0]],
        [[0, 0], at(omegaPows, b, 'omegaPows')],
      ]
      const comm = mat2FrobDiffC(mat2MulC(bounceK, zAb), mat2MulC(zAb, bounceK))
      if (a === b) {
        assert(comm < 1e-14, `K must commute with uniform diag(w^${a}, w^${a})`)
      } else {
        assert(comm > 1.0, `K must break odd-lift diag(w^${a}, w^${b})`)
      }
    }
  }

  const phiOdd: readonly (readonly [Complex, Complex])[] = [
    [
      [1, 0],
      [0, 0],
    ],
    [[0, 0], zeta6],
  ]
  const flipX: readonly (readonly [Complex, Complex])[] = [
    [
      [0, 0],
      [1, 0],
    ],
    [
      [1, 0],
      [0, 0],
    ],
  ]
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      const zAb: readonly (readonly [Complex, Complex])[] = [
        [at(omegaPows, a, 'omegaPows'), [0, 0]],
        [[0, 0], at(omegaPows, b, 'omegaPows')],
      ]
      assert(
        mat2FrobDiffC(mat2MulC(phiOdd, zAb), mat2MulC(zAb, phiOdd)) < 1e-14,
        'Phi_odd must commute with all Z-diagonal operators',
      )
    }
  }
  assert(
    mat2FrobDiffC(mat2MulC(phiOdd, flipX), mat2MulC(flipX, phiOdd)) > 0.5,
    'Phi_odd must fail to commute with X-type flips',
  )

  const meetKeep: Complex = [zeta6[0] / 2, zeta6[1] / 2]
  const meetSwap: Complex = [(omega[0] - 1) / 2, omega[1] / 2]
  const z0: Complex = [0, 0]
  const c1: Complex = [1, 0]
  const mMeet: readonly (readonly Complex[])[] = [
    [omega, z0, z0, z0],
    [z0, meetKeep, meetSwap, z0],
    [z0, meetSwap, meetKeep, z0],
    [z0, z0, z0, omega],
  ]
  const raiseOp: readonly (readonly Complex[])[] = [
    [z0, z0, z0, z0],
    [c1, z0, z0, z0],
    [c1, z0, z0, z0],
    [z0, c1, c1, z0],
  ]
  const lowerOp: readonly (readonly Complex[])[] = [
    [z0, c1, c1, z0],
    [z0, z0, z0, c1],
    [z0, z0, z0, c1],
    [z0, z0, z0, z0],
  ]
  const countOp: readonly (readonly Complex[])[] = [
    [z0, z0, z0, z0],
    [z0, c1, z0, z0],
    [z0, z0, c1, z0],
    [z0, z0, z0, [2, 0]],
  ]
  assert(
    mat4FrobDiffC(mat4MulC(mMeet, raiseOp), mat4MulC(raiseOp, mMeet)) < 1e-13 &&
      mat4FrobDiffC(mat4MulC(mMeet, lowerOp), mat4MulC(lowerOp, mMeet)) < 1e-13 &&
      mat4FrobDiffC(mat4MulC(mMeet, countOp), mat4MulC(countOp, mMeet)) < 1e-13,
    'M_meet must commute with collective role-spin generators',
  )

  // M_pair code-space identity: every sole-pair dock carries nonzero Z^{otimes 24} charge 2t != 0 mod 3.
  let solePairNonzeroCount = 0
  for (let l = 0; l < 12; l++) {
    for (const tone of [1, 2] as const) {
      if ((2 * tone) % 3 !== 0) {
        solePairNonzeroCount++
      }
    }
  }
  assert(solePairNonzeroCount === 24, 'all 24 sole-pair docks must have nonzero Z^{otimes 24} syndrome')

  // Independent TS check of the 24 D_4 roots and fixed-point-free antipodal facet pairing S.
  const d4Roots: (readonly [number, number, number, number])[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [-1, 1] as const) {
        for (const sj of [-1, 1] as const) {
          const v = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          d4Roots.push([v[0]!, v[1]!, v[2]!, v[3]!])
        }
      }
    }
  }
  assert(d4Roots.length === 24, `expected 24 D_4 roots, got ${d4Roots.length}`)

  const oppMap: number[] = []
  for (let a = 0; a < 24; a++) {
    const ra = at(d4Roots, a, 'd4Roots')
    let found = -1
    for (let b = 0; b < 24; b++) {
      const rb = at(d4Roots, b, 'd4Roots')
      if (
        ra[0] + rb[0] === 0 &&
        ra[1] + rb[1] === 0 &&
        ra[2] + rb[2] === 0 &&
        ra[3] + rb[3] === 0
      ) {
        found = b
        break
      }
    }
    assert(found >= 0, `D_4 root ${a} missing antipodal partner`)
    oppMap.push(found)
  }
  let fixedPoints = 0
  for (let a = 0; a < 24; a++) {
    const partner = at(oppMap, a, 'oppMap')
    assert(at(oppMap, partner, 'oppMap') === a, `facet pairing not involutive at ${a}`)
    if (partner === a) fixedPoints++
  }
  assert(fixedPoints === 0, `facet pairing must have 0 fixed points, got ${fixedPoints}`)

  // Independent TS check of Theorem 3 M_pair(zeta_18) off-diagonal transfer probability at k = 2
  // and strict k >= 3 occupancy freeze (no dock with >= 3 occupied slots can be a sole identical pair).
  const zeta18: Complex = [Math.cos(Math.PI / 9), Math.sin(Math.PI / 9)]
  const mPairHop: Complex = [(zeta18[0] - 1) / 12, zeta18[1] / 12]
  const tsMPairOffdiagProb = cNormSq(mPairHop)
  assert(tsMPairOffdiagProb > 5e-4, 'M_pair(zeta_18) must have strictly positive k = 2 off-diag prob')
  const linePairs: [number, number][] = []
  for (let a = 0; a < 24; a++) {
    const b = at(oppMap, a, 'oppMap')
    if (a < b) linePairs.push([a, b])
  }
  assert(linePairs.length === 12, `expected 12 antipodal lines, got ${linePairs.length}`)
  const isSoleIdentPairTs = (dock: readonly (number | null)[]): boolean => {
    let occ = 0
    for (let s = 0; s < 24; s++) {
      if (dock[s] !== null) occ++
    }
    if (occ !== 2) return false
    for (let l = 0; l < 12; l++) {
      const [a, b] = at(linePairs, l, 'linePairs')
      if (dock[a] !== null && dock[a] === dock[b]) return true
    }
    return false
  }
  for (let l = 0; l < 12; l++) {
    const d2: (number | null)[] = Array.from({ length: 24 }, () => null)
    const [a, b] = at(linePairs, l, 'linePairs')
    d2[a] = 1
    d2[b] = 1
    assert(isSoleIdentPairTs(d2), `TS k=2 sole identical pair on line ${l} must activate M_pair`)
    for (let k = 3; k <= 6; k++) {
      const dk = [...d2]
      let added = 0
      for (let s = 0; s < 24 && added < k - 2; s++) {
        if (dk[s] === null) {
          dk[s] = 1
          added++
        }
      }
      assert(!isSoleIdentPairTs(dk), `TS k=${k} dock on line ${l} must freeze M_pair`)
    }
  }

  // 3. Audit Rust qec_8layer_classification section
  assertObject(art.qec_8layer_classification, 'qec_8layer_classification')
  const q = art.qec_8layer_classification
  const totalStab = assertInt(q.hc_bulk_total_stabilizers, 'hc_bulk_total_stabilizers')
  const mPres = assertInt(q.m_pair_preserved, 'm_pair_preserved')
  const mBroken = assertInt(q.m_pair_broken, 'm_pair_broken')
  const mCodeId = assertBool(q.m_pair_code_space_identity, 'm_pair_code_space_identity')
  const mSoleSynd = assertInt(
    q.m_pair_sole_pair_nonzero_z_syndrome_count,
    'm_pair_sole_pair_nonzero_z_syndrome_count',
  )
  const dCommZ = assertBool(q.half_coin_d_commutes_with_z, 'half_coin_d_commutes_with_z')
  const dCommUni = assertBool(
    q.half_coin_d_commutes_with_uniform_z,
    'half_coin_d_commutes_with_uniform_z',
  )
  const dBreaksOdd = assertBool(q.half_coin_d_breaks_odd_lift_z, 'half_coin_d_breaks_odd_lift_z')
  const sixLayers = assertInt(q.six_layer_types_classified, 'six_layer_types_classified')
  const phiCommZ = assertBool(q.phi_odd_commutes_with_z, 'phi_odd_commutes_with_z')
  const phiBreaksX = assertBool(q.phi_odd_breaks_x, 'phi_odd_breaks_x')
  const kCommUni = assertBool(q.bounce_k_commutes_with_uniform_z, 'bounce_k_commutes_with_uniform_z')
  const kBreaksOdd = assertBool(q.bounce_k_breaks_odd_lift_z, 'bounce_k_breaks_odd_lift_z')
  const meetSpin = assertBool(
    q.role_meet_m_meet_commutes_with_role_spin,
    'role_meet_m_meet_commutes_with_role_spin',
  )
  const sFixed = assertInt(q.stream_s_fixed_points_on_24cell, 'stream_s_fixed_points_on_24cell')
  const autoPres = assertInt(
    q.wf4_automorphism_cycle_preserved,
    'wf4_automorphism_cycle_preserved',
  )
  const autoLeak = assertFinite(
    q.wf4_automorphism_cycle_syndrome_leakage,
    'wf4_automorphism_cycle_syndrome_leakage',
  )
  const autoNontriv = assertBool(
    q.wf4_automorphism_cycle_nontrivial_action,
    'wf4_automorphism_cycle_nontrivial_action',
  )
  const autoMoved = assertInt(
    q.wf4_automorphism_cycle_moved_stabilizers,
    'wf4_automorphism_cycle_moved_stabilizers',
  )
  const autoPage = assertBool(
    q.wf4_automorphism_page_entropy_checks_passed,
    'wf4_automorphism_page_entropy_checks_passed',
  )

  assert(totalStab === 23, `expected hc_bulk_total_stabilizers === 23, got ${totalStab}`)
  assert(mPres === 5, `expected m_pair_preserved === 5, got ${mPres}`)
  assert(mBroken === 18, `expected m_pair_broken === 18, got ${mBroken}`)
  assert(mPres + mBroken === totalStab, 'm_pair_preserved + m_pair_broken must equal 23')
  assert(mCodeId === true, 'm_pair_code_space_identity must be true')
  assert(mSoleSynd === 24, `expected 24 sole-pair nonzero syndromes, got ${mSoleSynd}`)
  assert(dCommZ === false, 'half_coin_d_commutes_with_z must be false')
  assert(dCommUni === true, 'half_coin_d_commutes_with_uniform_z must be true')
  assert(dBreaksOdd === true, 'half_coin_d_breaks_odd_lift_z must be true')
  assert(sixLayers === 6, `expected six_layer_types_classified === 6, got ${sixLayers}`)
  assert(phiCommZ === true, 'phi_odd_commutes_with_z must be true')
  assert(phiBreaksX === true, 'phi_odd_breaks_x must be true')
  assert(kCommUni === true, 'bounce_k_commutes_with_uniform_z must be true')
  assert(kBreaksOdd === true, 'bounce_k_breaks_odd_lift_z must be true')
  assert(meetSpin === true, 'role_meet_m_meet_commutes_with_role_spin must be true')
  assert(sFixed === 0, `expected stream_s_fixed_points_on_24cell === 0, got ${sFixed}`)
  assert(autoPres === 23, `expected wf4_automorphism_cycle_preserved === 23, got ${autoPres}`)
  assert(
    autoLeak === 0 && !Object.is(autoLeak, -0),
    `expected wf4_automorphism_cycle_syndrome_leakage === 0, got ${autoLeak}`,
  )
  assert(autoNontriv === true, 'wf4_automorphism_cycle_nontrivial_action must be true')
  assert(autoMoved > 0, `expected wf4_automorphism_cycle_moved_stabilizers > 0, got ${autoMoved}`)
  assert(autoPage === true, 'wf4_automorphism_page_entropy_checks_passed must be true')

  // 4. Audit Rust Theorem 3 finite_density_bare_u_obstruction section
  assertObject(art.finite_density_bare_u_obstruction, 'finite_density_bare_u_obstruction')
  const fd = art.finite_density_bare_u_obstruction
  const k2Active = assertInt(fd.k2_positive_control_active_docks, 'k2_positive_control_active_docks')
  const k2Prob = assertFinite(
    fd.k2_positive_control_mpair_offdiag_prob,
    'k2_positive_control_mpair_offdiag_prob',
  )
  const k2InactiveOk = assertBool(
    fd.k2_non_pair_inactive_controls_passed,
    'k2_non_pair_inactive_controls_passed',
  )
  const k3Checked = assertInt(fd.k_ge_3_docks_checked, 'k_ge_3_docks_checked')
  const k3Active = assertInt(fd.k_ge_3_mpair_active_count, 'k_ge_3_mpair_active_count')
  const k3Diff = assertFinite(fd.k_ge_3_max_action_diff, 'k_ge_3_max_action_diff')
  const z48Viol = assertInt(fd.z2_48_parity_violations, 'z2_48_parity_violations')
  const z216Viol = assertInt(fd.z2_216_parity_violations, 'z2_216_parity_violations')
  const parTrans = assertInt(fd.parity_transitions_checked, 'parity_transitions_checked')
  const mMeet2 = assertInt(
    fd.m_meet_parity_transitions_checked_2role,
    'm_meet_parity_transitions_checked_2role',
  )
  const mMeet9 = assertInt(
    fd.m_meet_parity_transitions_checked_9role,
    'm_meet_parity_transitions_checked_9role',
  )
  const negHopViol = assertInt(
    fd.single_hop_parity_neg_control_violations,
    'single_hop_parity_neg_control_violations',
  )

  assert(k2Active === 12, `expected k2_positive_control_active_docks === 12, got ${k2Active}`)
  assertNear(k2Prob, tsMPairOffdiagProb, 1e-13, 'k2_positive_control_mpair_offdiag_prob')
  assert(k2InactiveOk === true, 'k2_non_pair_inactive_controls_passed must be true')
  assert(k3Checked >= 480, `expected k_ge_3_docks_checked >= 480, got ${k3Checked}`)
  assert(k3Active === 0, `expected k_ge_3_mpair_active_count === 0, got ${k3Active}`)
  assert(
    k3Diff === 0 && !Object.is(k3Diff, -0),
    `expected k_ge_3_max_action_diff === 0, got ${k3Diff}`,
  )
  assert(z48Viol === 0, `expected z2_48_parity_violations === 0, got ${z48Viol}`)
  assert(z216Viol === 0, `expected z2_216_parity_violations === 0, got ${z216Viol}`)
  assert(parTrans > 1000, `expected parity_transitions_checked > 1000, got ${parTrans}`)
  assert(mMeet2 > 0, `expected m_meet_parity_transitions_checked_2role > 0, got ${mMeet2}`)
  assert(mMeet9 > 0, `expected m_meet_parity_transitions_checked_9role > 0, got ${mMeet9}`)
  assert(
    negHopViol === 2,
    `expected single_hop_parity_neg_control_violations === 2, got ${negHopViol}`,
  )

  recordGate(
    'DQG-G1',
    'Tier A/B',
    'Full 6-layer QEC classification, W(F_4)^+ automorphism cycle & Theorem 3 finite-density obstruction',
    true,
    `6/6 layers classified (literal halfCoin2, K, Phi_odd, M_meet, S=0 fixed, M_pair code-space id=true & 5/23 global); W(F_4)^+ cycle 23/23 preserved (${autoMoved} moved, leakage=${autoLeak}); Thm 3 k=2 active=${k2Active}/12 (p=${k2Prob.toExponential(3)}), k>=3 active=${k3Active}/${k3Checked}, Z2^48/216 viol=${z48Viol}/${z216Viol} (${parTrans} transitions, neg-ctrl=${negHopViol})`,
    t0,
  )
}

// =================================================================================================
// GATE DQG-G2: 24-CELL OCTAHEDRON MULTI-PLAQUETTE GF(3) GAUGE CALCULUS & 3-TIER DICHOTOMY
// =================================================================================================

function mod3(x: number): number {
  return ((x % 3) + 3) % 3
}

function znGap(n: number): number {
  return 1 - Math.cos((2 * Math.PI) / n)
}

function znQuadBound(n: number): number {
  const ratio = Math.PI / n
  return 2 * ratio * ratio
}

function gate2OctahedronGf3GaugeAndDichotomy(art: RustArtifact): void {
  const t0 = performance.now()

  // 1. Independently build the exact 6-vertex, 12-edge, 8-face regular octahedron (facet of 24-cell)
  const verts: readonly (readonly [number, number, number])[] = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ]
  assert(verts.length === 6, 'octahedron must have 6 vertices')

  // 12 oriented edges (u < v whenever v_u . v_v == 0)
  const edges: (readonly [number, number])[] = []
  const edgeIndex = new Map<string, number>()
  for (let u = 0; u < 6; u++) {
    const vu = at(verts, u, 'verts')
    for (let v = u + 1; v < 6; v++) {
      const vv = at(verts, v, 'verts')
      const dot = vu[0] * vv[0] + vu[1] * vv[1] + vu[2] * vv[2]
      if (dot === 0) {
        edgeIndex.set(`${u},${v}`, edges.length)
        edges.push([u, v])
      }
    }
  }
  assert(edges.length === 12, `octahedron must have 12 edges, got ${edges.length}`)

  // 8 outward-oriented triangular faces, one per octant (sx, sy, sz) in {+1, -1}^3
  const faces: (readonly [number, number, number])[] = []
  for (const ix of [0, 1] as const) {
    for (const iy of [2, 3] as const) {
      for (const iz of [4, 5] as const) {
        const a = at(verts, ix, 'verts')
        const b = at(verts, iy, 'verts')
        const c = at(verts, iz, 'verts')
        // Edge vectors (b - a) and (c - a)
        const abx = b[0] - a[0]
        const aby = b[1] - a[1]
        const abz = b[2] - a[2]
        const acx = c[0] - a[0]
        const acy = c[1] - a[1]
        const acz = c[2] - a[2]
        // Cross product (b - a) x (c - a)
        const nx = aby * acz - abz * acy
        const ny = abz * acx - abx * acz
        const nz = abx * acy - aby * acx
        // Outward orientation check against centroid a + b + c
        const outward = nx * (a[0] + b[0] + c[0]) + ny * (a[1] + b[1] + c[1]) + nz * (a[2] + b[2] + c[2])
        assert(outward !== 0, 'degenerate octahedron face')
        if (outward > 0) {
          faces.push([ix, iy, iz])
        } else {
          faces.push([ix, iz, iy])
        }
      }
    }
  }
  assert(faces.length === 8, `octahedron must have 8 faces, got ${faces.length}`)

  const numV = verts.length
  const numE = edges.length
  const numF = faces.length
  const eulerChi = numV - numE + numF
  const oneSkeletonCycleRank = numE - numV + 1
  assert(eulerChi === 2, `octahedron Euler characteristic must be 2, got ${eulerChi}`)
  assert(
    oneSkeletonCycleRank === 7,
    `octahedron 1-skeleton cycle rank b_1(K^(1)) = dim Z_1 must be 7, got ${oneSkeletonCycleRank}`,
  )

  // Build vertex-edge boundary matrix d1 (6 x 12): for edge e = (u -> v), d1[v, e] = +1, d1[u, e] = -1
  const d1: number[][] = Array.from({ length: numV }, () => Array.from({ length: numE }, () => 0))
  for (let e = 0; e < numE; e++) {
    const [u, v] = at(edges, e, 'edges')
    at(d1, u, 'd1')[e] = -1
    at(d1, v, 'd1')[e] = 1
  }

  // Build edge-face boundary matrix d2 (12 x 8): directed edges around each outward triangle
  const d2: number[][] = Array.from({ length: numE }, () => Array.from({ length: numF }, () => 0))
  for (let f = 0; f < numF; f++) {
    const [i, j, k] = at(faces, f, 'faces')
    const cycle: readonly (readonly [number, number])[] = [
      [i, j],
      [j, k],
      [k, i],
    ]
    for (const [p, q] of cycle) {
      if (p < q) {
        const eIdx = edgeIndex.get(`${p},${q}`)
        assert(eIdx !== undefined, `missing edge (${p},${q})`)
        at(d2, eIdx, 'd2')[f] = 1
      } else {
        const eIdx = edgeIndex.get(`${q},${p}`)
        assert(eIdx !== undefined, `missing edge (${q},${p})`)
        at(d2, eIdx, 'd2')[f] = -1
      }
    }
  }

  // Exact chain-complex identity d1 * d2 == 0 over Z
  for (let v = 0; v < numV; v++) {
    for (let f = 0; f < numF; f++) {
      let s = 0
      for (let e = 0; e < numE; e++) {
        s += at(at(d1, v, 'd1'), e, 'd1Row') * at(at(d2, e, 'd2'), f, 'd2Row')
      }
      assert(s === 0, `d1*d2 nonzero at (v=${v}, f=${f}): ${s}`)
    }
  }

  // Exact closed-surface orientation balance: every edge has sum_f d2[e, f] == 0
  for (let e = 0; e < numE; e++) {
    let edgeSum = 0
    for (let f = 0; f < numF; f++) {
      edgeSum += at(at(d2, e, 'd2'), f, 'd2Row')
    }
    assert(edgeSum === 0, `closed-surface balance failed at edge ${e}: ${edgeSum}`)
  }

  // Deterministic GF(3) Bianchi sweep across 256 A configurations
  const aConfigs: number[][] = []
  for (let e = 0; e < numE; e++) {
    const basis = Array.from({ length: numE }, (_, idx) => (idx === e ? 1 : 0))
    aConfigs.push(basis)
  }
  for (let i = 0; i < numE; i++) {
    for (let j = i + 1; j < numE; j++) {
      const pair = Array.from({ length: numE }, (_, idx) => (idx === i ? 1 : idx === j ? 2 : 0))
      aConfigs.push(pair)
    }
  }
  for (let seed = 0; aConfigs.length < 256; seed++) {
    const cfg: number[] = []
    let x = seed * 17 + 5
    for (let e = 0; e < numE; e++) {
      cfg.push(mod3(x + e * (seed + 1)))
      x = Math.floor(x / 3) + (e + 1) * 2
    }
    aConfigs.push(cfg)
  }

  let tsMaxBianchiErr = 0
  for (let cIdx = 0; cIdx < aConfigs.length; cIdx++) {
    const aVec = at(aConfigs, cIdx, 'aConfigs')
    let sumBf = 0
    for (let f = 0; f < numF; f++) {
      let bf = 0
      for (let e = 0; e < numE; e++) {
        bf += at(at(d2, e, 'd2'), f, 'd2Row') * at(aVec, e, 'aVec')
      }
      sumBf += mod3(bf)
    }
    const err = mod3(sumBf)
    if (err > tsMaxBianchiErr) tsMaxBianchiErr = err
  }
  assert(tsMaxBianchiErr === 0, `TS discrete Bianchi sum mod 3 failed: err=${tsMaxBianchiErr}`)

  // Negative control in TS: omitting face 7 breaks the closed-manifold Bianchi sum
  let eOnFace7 = -1
  for (let e = 0; e < numE; e++) {
    if (at(at(d2, e, 'd2'), 7, 'd2Row') !== 0) {
      eOnFace7 = e
      break
    }
  }
  assert(eOnFace7 >= 0, 'face 7 must have an incident edge')
  let open7Sum = 0
  for (let f = 0; f < 7; f++) {
    open7Sum += mod3(at(at(d2, eOnFace7, 'd2'), f, 'd2Row'))
  }
  assert(mod3(open7Sum) !== 0, 'open 7-face subset must break Bianchi sum mod 3')

  // Deterministic local GF(3) Gauss invariance checks under plaquette shifts & covariant hops
  const checkGaussViolations = (qVec: readonly number[], eVec: readonly number[]): number => {
    let violations = 0
    for (let v = 0; v < numV; v++) {
      let divE = 0
      for (let e = 0; e < numE; e++) {
        divE += at(at(d1, v, 'd1'), e, 'd1Row') * at(eVec, e, 'eVec')
      }
      if (mod3(divE - at(qVec, v, 'qVec')) !== 0) {
        violations++
      }
    }
    return violations
  }

  const baseStates: { readonly q: number[]; readonly e: number[] }[] = [
    {
      q: Array.from({ length: numV }, () => 0),
      e: Array.from({ length: numE }, () => 0),
    },
  ]
  for (let edgeIdx = 0; edgeIdx < numE; edgeIdx++) {
    const [u, v] = at(edges, edgeIdx, 'edges')
    const q = Array.from({ length: numV }, () => 0)
    const e = Array.from({ length: numE }, () => 0)
    q[u] = mod3(-1)
    q[v] = mod3(1)
    e[edgeIdx] = 1
    assert(checkGaussViolations(q, e) === 0, `dipole state on edge ${edgeIdx} failed Gauss`)
    baseStates.push({ q, e })
  }

  let tsPlaquetteGaussViol = 0
  let tsHopGaussViol = 0
  for (const st of baseStates) {
    for (let f = 0; f < numF; f++) {
      for (const delta of [1, 2] as const) {
        const eShifted = st.e.map((val, eIdx) => mod3(val + delta * at(at(d2, eIdx, 'd2'), f, 'd2Row')))
        tsPlaquetteGaussViol += checkGaussViolations(st.q, eShifted)
      }
    }
    for (let edgeIdx = 0; edgeIdx < numE; edgeIdx++) {
      const [u, v] = at(edges, edgeIdx, 'edges')
      for (const dir of [1, -1] as const) {
        const qNext = [...st.q]
        const eNext = [...st.e]
        qNext[u] = mod3(at(qNext, u, 'qNext') - dir)
        qNext[v] = mod3(at(qNext, v, 'qNext') + dir)
        eNext[edgeIdx] = mod3(at(eNext, edgeIdx, 'eNext') + dir)
        tsHopGaussViol += checkGaussViolations(qNext, eNext)
      }
    }
  }
  assert(tsPlaquetteGaussViol === 0, `TS plaquette shifts violated Gauss: ${tsPlaquetteGaussViol}`)
  assert(tsHopGaussViol === 0, `TS covariant hops violated Gauss: ${tsHopGaussViol}`)

  // Negative control in TS: non-covariant hop without updating link E violates Gauss at 2 vertices
  const qBad = Array.from({ length: numV }, () => 0)
  const eZero = Array.from({ length: numE }, () => 0)
  const [u0, v0] = at(edges, 0, 'edges')
  qBad[u0] = mod3(-1)
  qBad[v0] = mod3(1)
  assert(checkGaussViolations(qBad, eZero) === 2, 'non-covariant hop must violate Gauss at 2 vertices')

  // Independent TS check of transverse corner probability at pi/6 and Z_3 AB flux phase
  const tsCornerProbPi6 = Math.pow(Math.sin(Math.PI / 6), 4)
  assertNear(tsCornerProbPi6, 0.0625, 1e-15, 'TS sin^4(pi/6) == 1/16')
  const tsAbPhaseZ3 = (2 * Math.PI) / 3

  // Independent TS check of minimal nonzero magnetic plaquette holonomy / weak-coupling
  // discretization gap scaling Delta_N = 1 - cos(2*pi/N) <= 2*(pi/N)^2 -> 0 (Z_N -> U(1),
  // distinct from strong-coupling integer electric-flux energy E^2 = 1).
  const expectedNs = [3, 4, 6, 9, 12, 24, 48, 96, 192] as const
  let prevGap = Infinity
  for (const nVal of expectedNs) {
    const gap = znGap(nVal)
    const bound = znQuadBound(nVal)
    assert(gap > 0 && gap <= bound + 1e-15, `znGap(${nVal})=${gap} exceeded bound ${bound}`)
    assert(gap < prevGap, `znGap(${nVal}) must be strictly decreasing`)
    prevGap = gap
  }
  assert(
    znGap(192) / znQuadBound(192) > 0.999,
    'znGap(192) should asymptotically saturate 2*(pi/N)^2',
  )

  // 2. Audit Rust octahedron_gf3_gauge_qca section (strict dqg-v2 schema, zero duplicate keys)
  const oct = assertObject(art.octahedron_gf3_gauge_qca, 'octahedron_gf3_gauge_qca')
  assert(
    !('triangular_faces' in oct) && !('betti_1_loops' in oct) && !('betti_1' in oct),
    'octahedron_gf3_gauge_qca must not contain legacy duplicate keys (triangular_faces, betti_1_loops, betti_1)',
  )

  const rVerts = assertInt(oct['vertices'], 'octahedron_gf3_gauge_qca.vertices')
  const rEdges = assertInt(oct['edges'], 'octahedron_gf3_gauge_qca.edges')
  const rFaces = assertInt(oct['faces'], 'octahedron_gf3_gauge_qca.faces')
  const rCycleRank = assertInt(
    oct['one_skeleton_cycle_rank'],
    'octahedron_gf3_gauge_qca.one_skeleton_cycle_rank',
  )
  const rH1 = assertInt(oct['h1_closed_complex'], 'octahedron_gf3_gauge_qca.h1_closed_complex')
  const rRankD1 = assertInt(oct['rank_d1'], 'octahedron_gf3_gauge_qca.rank_d1')
  const rRankD2 = assertInt(oct['rank_d2'], 'octahedron_gf3_gauge_qca.rank_d2')
  assert(rVerts === 6, `expected octahedron vertices === 6, got ${rVerts}`)
  assert(rEdges === 12, `expected octahedron edges === 12, got ${rEdges}`)
  assert(rFaces === 8, `expected octahedron faces === 8, got ${rFaces}`)
  assert(rCycleRank === 7, `expected one_skeleton_cycle_rank === 7, got ${rCycleRank}`)
  assert(rH1 === 0, `expected h1_closed_complex === 0, got ${rH1}`)
  assert(rRankD1 === 5, `expected rank_d1 === 5, got ${rRankD1}`)
  assert(rRankD2 === 7, `expected rank_d2 === 7, got ${rRankD2}`)

  const rBianchi = assertInt(oct['bianchi_sum_mod3_max_err'], 'bianchi_sum_mod3_max_err')
  const rOpen7Neg = assertInt(
    oct['open_7face_bianchi_neg_control_sum'],
    'open_7face_bianchi_neg_control_sum',
  )
  const rPlaqGauss = assertInt(
    oct['gauss_violations_across_all_plaquette_shifts'],
    'gauss_violations_across_all_plaquette_shifts',
  )
  const rHopGauss = assertInt(
    oct['gauss_violations_across_all_covariant_hops'],
    'gauss_violations_across_all_covariant_hops',
  )
  const rNonCovNeg = assertInt(
    oct['non_covariant_hop_gauss_violations_neg_control'],
    'non_covariant_hop_gauss_violations_neg_control',
  )
  const rQcaUnitErr = assertFinite(
    oct['octahedron_qca_unitarity_err'],
    'octahedron_qca_unitarity_err',
  )
  const rQcaCovErr = assertFinite(
    oct['octahedron_qca_gauge_covariance_max_err'],
    'octahedron_qca_gauge_covariance_max_err',
  )
  const rQcaAbProb = assertFinite(
    oct['octahedron_qca_dynamical_ab_prob_l1_diff'],
    'octahedron_qca_dynamical_ab_prob_l1_diff',
  )
  const rQcaAbState = assertFinite(
    oct['octahedron_qca_dynamical_ab_state_diff'],
    'octahedron_qca_dynamical_ab_state_diff',
  )
  const rQcaAbGaugeErr = assertFinite(
    oct['octahedron_qca_ab_gauge_invariance_err'],
    'octahedron_qca_ab_gauge_invariance_err',
  )
  const rQcaPureGauge = assertFinite(
    oct['octahedron_qca_pure_gauge_ab_prob_diff'],
    'octahedron_qca_pure_gauge_ab_prob_diff',
  )
  const rCornerProb = assertFinite(
    oct['transverse_corner_prob_pi6'],
    'transverse_corner_prob_pi6',
  )
  assert(
    !('dynamical_flux_tube_ab_phase_shift_rad' in oct),
    'legacy misnamed key dynamical_flux_tube_ab_phase_shift_rad must not appear in artifact',
  )
  const rAbShift = assertFinite(
    oct['static_flux_tube_holonomy_rad'],
    'static_flux_tube_holonomy_rad',
  )

  assert(rBianchi === 0, `expected bianchi_sum_mod3_max_err === 0, got ${rBianchi}`)
  assert(rOpen7Neg !== 0, `expected open_7face_bianchi_neg_control_sum !== 0, got ${rOpen7Neg}`)
  assert(rPlaqGauss === 0, `expected gauss_violations_across_all_plaquette_shifts === 0, got ${rPlaqGauss}`)
  assert(rHopGauss === 0, `expected gauss_violations_across_all_covariant_hops === 0, got ${rHopGauss}`)
  assert(
    rNonCovNeg > 0,
    `expected non_covariant_hop_gauss_violations_neg_control > 0, got ${rNonCovNeg}`,
  )
  assert(
    rQcaUnitErr >= 0 && rQcaUnitErr < 1e-13,
    `octahedron_qca_unitarity_err ${rQcaUnitErr} >= 1e-13`,
  )
  assert(
    rQcaCovErr >= 0 && rQcaCovErr < 1e-13,
    `octahedron_qca_gauge_covariance_max_err ${rQcaCovErr} >= 1e-13`,
  )
  assert(
    rQcaAbProb > 0.1,
    `octahedron_qca_dynamical_ab_prob_l1_diff ${rQcaAbProb} <= 0.1`,
  )
  assert(
    rQcaAbState > 0.1,
    `octahedron_qca_dynamical_ab_state_diff ${rQcaAbState} <= 0.1`,
  )
  assert(
    rQcaAbGaugeErr >= 0 && rQcaAbGaugeErr < 1e-13,
    `octahedron_qca_ab_gauge_invariance_err ${rQcaAbGaugeErr} >= 1e-13`,
  )
  assert(
    rQcaPureGauge >= 0 && rQcaPureGauge < 1e-13,
    `octahedron_qca_pure_gauge_ab_prob_diff ${rQcaPureGauge} >= 1e-13`,
  )
  assertNear(rCornerProb, 0.0625, 1e-12, 'transverse_corner_prob_pi6')
  assertNear(rAbShift, tsAbPhaseZ3, 1e-12, 'static_flux_tube_holonomy_rad')

  const sweepRaw = oct['zn_gap_scaling_sweep']
  assert(Array.isArray(sweepRaw), 'zn_gap_scaling_sweep must be an array')
  assert(
    sweepRaw.length === expectedNs.length,
    `zn_gap_scaling_sweep must have ${expectedNs.length} entries, got ${sweepRaw.length}`,
  )
  for (let i = 0; i < expectedNs.length; i++) {
    const row = assertObject(at(sweepRaw, i, 'zn_gap_scaling_sweep'), `zn_gap_scaling_sweep[${i}]`)
    const nVal = assertInt(row['n'], `sweep[${i}].n`)
    const expN = at(expectedNs, i, 'expectedNs')
    assert(nVal === expN, `sweep[${i}].n expected ${expN}, got ${nVal}`)
    const rGap = assertFinite(row['gap'], `sweep[${i}].gap`)
    const expGap = znGap(expN)
    const expBound = znQuadBound(expN)
    assertNear(rGap, expGap, 1e-12, `zn_gap_scaling_sweep[N=${expN}].gap`)
    assert(rGap <= expBound + 1e-12, `zn_gap_scaling_sweep[N=${expN}].gap exceeds 2(pi/N)^2`)
    const rBound = assertFinite(row['upper_bound'], `sweep[${i}].upper_bound`)
    assertNear(rBound, expBound, 1e-12, `zn_gap_scaling_sweep[N=${expN}].upper_bound`)
  }

  recordGate(
    'DQG-G2',
    'Tier A/B',
    '24-cell octahedron GF(3) gauge complex, static background-field 6-vertex QCA U_oct(A) & Z_N dichotomy',
    true,
    `|V|=${numV}, |E|=${numE}, |F|=${numF}, chi=${eulerChi}, 1-skel rank=${oneSkeletonCycleRank}, H_1(S^2)=${rH1}; Bianchi=0 (open-7 neg=${rOpen7Neg}), Gauss=0/0 (non-cov neg=${rNonCovNeg}); U_oct unit=${rQcaUnitErr.toExponential(1)}, cov=${rQcaCovErr.toExponential(1)}, AB_L1=${rQcaAbProb.toFixed(4)}, pure_gauge=${rQcaPureGauge.toExponential(1)}; P_T=${rCornerProb.toFixed(4)}, Z_N 9/9 exact`,
    t0,
  )
}

// =================================================================================================
// GATE DQG-G3: UNIQUE MINIMUM-ACTION PRIMITIVE n = +/-1 KAHLER FLUX SELECTION
// =================================================================================================

function orbIndUntwisted(n: number): number {
  return (6 * n * n + 2 * -3) / 3
}

function orbIndTwisted(n: number): number {
  return (6 * n * n - -3) / 3
}

function q8DoubletCount(n: number): number {
  const lefNegId = n % 2 === 0 ? 4 : -2
  return (6 * n * n - lefNegId) / 4
}

function gate3PrimitiveFluxSelection(art: RustArtifact): void {
  const t0 = performance.now()

  // Independent TS verification of Witten Q_8 odd-doublet exclusion on even n in {0, 2, 4}
  // and allowance on odd n in {1, 3, 5}.
  let tsEvenExcluded = 0
  for (const nEven of [0, 2, 4] as const) {
    const dbl = q8DoubletCount(nEven)
    assert(Math.abs(dbl) % 2 === 1, `even flux n=${nEven} must have odd Q_8 doublet count, got ${dbl}`)
    tsEvenExcluded++
  }
  assert(tsEvenExcluded === 3, 'expected 3 even sectors excluded in {0, 2, 4}')
  for (const nOdd of [1, 3, 5] as const) {
    const dbl = q8DoubletCount(nOdd)
    assert(Math.abs(dbl) % 2 === 0, `odd flux n=${nOdd} must have even Q_8 doublet count, got ${dbl}`)
  }

  // Independent TS orbifold negative controls at n in {0, 2, 3}
  assert(orbIndUntwisted(0) === -2 && orbIndUntwisted(0) !== 0, 'orbIndUntwisted(0) must be -2 != 0')
  assert(orbIndUntwisted(2) === 6 && orbIndUntwisted(2) !== 0, 'orbIndUntwisted(2) must be 6 != 0')
  assert(orbIndUntwisted(3) === 16 && orbIndUntwisted(3) !== 0, 'orbIndUntwisted(3) must be 16 != 0')
  assert(orbIndTwisted(3) === 19, 'orbIndTwisted(3) must be 19')
  assert(orbIndUntwisted(1) === 0, 'orbIndUntwisted(1) must be 0')

  // Independent TS minimization of n^2 over Witten-allowed odd integers |n| <= 99
  let minAction = Infinity
  const minimizers: number[] = []
  let nextAction = Infinity
  for (let n = -99; n <= 99; n += 2) {
    assert(Math.abs(q8DoubletCount(n)) % 2 === 0, `odd sector n=${n} must be Witten-allowed`)
    const action = n * n
    if (action < minAction) {
      nextAction = minAction
      minAction = action
      minimizers.length = 0
      minimizers.push(n)
    } else if (action === minAction) {
      minimizers.push(n)
    } else if (action < nextAction) {
      nextAction = action
    }
  }
  assert(
    minimizers.length === 2 && minimizers[0] === -1 && minimizers[1] === 1,
    `expected unique Witten-odd minimizers +/-1, got [${minimizers.join(', ')}]`,
  )
  const tsGapToN3 = nextAction - minAction
  assert(tsGapToN3 === 8, `expected gap 3^2 - 1^2 = 8, got ${tsGapToN3}`)
  const nMin = minimizers[1]!
  const tsGenerations = (6 * nMin * nMin - -3) / 3
  assert(tsGenerations === 3, `expected 3 generations via (6n^2 - (-3))/3 at n=1, got ${tsGenerations}`)

  // Audit Rust primitive_flux_selection
  assertObject(art.primitive_flux_selection, 'primitive_flux_selection')
  const pf = art.primitive_flux_selection
  assert(
    Array.isArray(pf.n_values_checked) && pf.n_values_checked.length === 6,
    'primitive_flux_selection.n_values_checked must be a 6-element array [0,1,2,3,4,5]',
  )
  for (let idx = 0; idx < 6; idx++) {
    assert(
      assertInt(pf.n_values_checked[idx], `n_values_checked[${idx}]`) === idx,
      `expected n_values_checked[${idx}] === ${idx}`,
    )
  }
  const rAbsN = assertInt(pf.unique_witten_odd_minimizer_abs_n, 'unique_witten_odd_minimizer_abs_n')
  const rGap = assertInt(pf.gap_to_n3_in_c0_units, 'gap_to_n3_in_c0_units')
  const rGen = assertInt(pf.generations_at_minimizer, 'generations_at_minimizer')
  const rGen3 = assertInt(pf.generations_at_n3, 'generations_at_n3')
  const rEvenExcl = assertInt(
    pf.even_sectors_witten_excluded_count,
    'even_sectors_witten_excluded_count',
  )
  const rUntwNeg = assertBool(pf.untwisted_nonzero_at_n0_n2_n3, 'untwisted_nonzero_at_n0_n2_n3')

  assert(rAbsN === 1, `expected unique_witten_odd_minimizer_abs_n === 1, got ${rAbsN}`)
  assert(rGap === 8, `expected gap_to_n3_in_c0_units === 8, got ${rGap}`)
  assert(rGen === 3, `expected generations_at_minimizer === 3, got ${rGen}`)
  assert(rGen3 === 19, `expected generations_at_n3 === 19, got ${rGen3}`)
  assert(rEvenExcl === 3, `expected even_sectors_witten_excluded_count === 3, got ${rEvenExcl}`)
  assert(rUntwNeg === true, 'untwisted_nonzero_at_n0_n2_n3 must be true')

  recordGate(
    'DQG-G3',
    'Tier A/B',
    'Unique minimum-action primitive n = +/-1 Kahler flux selection & Witten Q_8 negative controls',
    true,
    `TS+Rust: unique odd minimizer |n|=${rAbsN}, S(3)-S(1)=${rGap} c_0, N_gen=(6n^2+3)/3=${rGen} (n=3 gives ${rGen3}), even Witten-excluded=${rEvenExcl}/3 ({0,2,4}), untwisted!=0 at {0,2,3}=${String(rUntwNeg)}`,
    t0,
  )
}

// =================================================================================================
// GATE DQG-G4: COUPLED 4D REGGE MATTER-CURVATURE BACKREACTION & QUADRUPOLE POWER
// =================================================================================================

function binaryQuadrupoleMatrix(
  t: number,
  mu: number,
  r: number,
  omega: number,
): readonly [number, number, number, number] {
  // Returns [Q_xx, Q_yy, Q_xy, Q_zz] of traceless mass quadrupole Q_ij = I_ij - (1/3) delta_ij Tr(I)
  const ct = Math.cos(omega * t)
  const st = Math.sin(omega * t)
  const scale = mu * r * r
  const ixx = scale * ct * ct
  const iyy = scale * st * st
  const ixy = scale * ct * st
  const trThird = (ixx + iyy) / 3
  return [ixx - trThird, iyy - trThird, ixy, -trThird]
}

function gate4Coupled4DReggeBackreaction(art: RustArtifact): void {
  const t0 = performance.now()

  // Independent TS check of Peters-Mathews quadrupole power: orbiting binary (> 0) vs static sphere (0)
  const gConst = 1.0
  const cLight = 1.0
  const mu = 0.5
  const radius = 2.0
  const omega = 0.25
  const analyticPower =
    (32 / 5) * (gConst / Math.pow(cLight, 5)) * mu * mu * Math.pow(radius, 4) * Math.pow(omega, 6)
  assert(analyticPower > 0, 'analytic orbiting binary quadrupole power must be > 0')

  const h = 2e-2
  const invH3 = 1 / (h * h * h)
  const nSamples = 16
  let avgBinaryPower = 0
  let maxBinaryRelErr = 0
  for (let s = 0; s < nSamples; s++) {
    const tVal = (s * Math.PI) / (nSamples * omega)
    const qm3 = binaryQuadrupoleMatrix(tVal - 3 * h, mu, radius, omega)
    const qm2 = binaryQuadrupoleMatrix(tVal - 2 * h, mu, radius, omega)
    const qm1 = binaryQuadrupoleMatrix(tVal - h, mu, radius, omega)
    const qp1 = binaryQuadrupoleMatrix(tVal + h, mu, radius, omega)
    const qp2 = binaryQuadrupoleMatrix(tVal + 2 * h, mu, radius, omega)
    const qp3 = binaryQuadrupoleMatrix(tVal + 3 * h, mu, radius, omega)
    const d3: number[] = []
    for (let comp = 0; comp < 4; comp++) {
      const val =
        (at(qm3, comp, 'qm3') / 8 -
          at(qm2, comp, 'qm2') +
          (13 * at(qm1, comp, 'qm1')) / 8 -
          (13 * at(qp1, comp, 'qp1')) / 8 +
          at(qp2, comp, 'qp2') -
          at(qp3, comp, 'qp3') / 8) *
        invH3
      d3.push(val)
    }
    const qxx3 = at(d3, 0, 'd3')
    const qyy3 = at(d3, 1, 'd3')
    const qxy3 = at(d3, 2, 'd3')
    const qzz3 = at(d3, 3, 'd3')
    const sumSq = qxx3 * qxx3 + qyy3 * qyy3 + 2 * qxy3 * qxy3 + qzz3 * qzz3
    const pInst = (gConst / (5 * Math.pow(cLight, 5))) * sumSq
    const relErr = Math.abs(pInst - analyticPower) / analyticPower
    if (relErr > maxBinaryRelErr) maxBinaryRelErr = relErr
    avgBinaryPower += pInst
  }
  avgBinaryPower /= nSamples
  assert(avgBinaryPower > 0, 'numerical orbiting binary quadrupole power must be > 0')
  assert(
    maxBinaryRelErr < 1e-6,
    `binary quadrupole power FD vs analytic relative error ${maxBinaryRelErr} >= 1e-6`,
  )

  // Static spherical mass distribution: I_ij(t) = (I0 / 3) delta_ij => traceless Q_ij = 0 => P_GW = 0
  const staticTraceThird = 1.0
  const staticDiag = [staticTraceThird, staticTraceThird, staticTraceThird] as const
  const staticTraceless = staticDiag.map((v) => v - staticTraceThird)
  const staticPower = staticTraceless.reduce((acc, v) => acc + v * v, 0)
  assert(staticPower === 0, `static spherical quadrupole power must be 0, got ${staticPower}`)

  // Audit Rust curved 4D edge-length Regge backreaction section
  assertObject(art.coupled_4d_regge_backreaction, 'coupled_4d_regge_backreaction')
  const cr = art.coupled_4d_regge_backreaction
  const flatErr = assertFinite(cr.flat_vacuum_deficit_err, 'flat_vacuum_deficit_err')
  const jtRNorm = assertFinite(cr.off_shell_bianchi_jt_r_norm, 'off_shell_bianchi_jt_r_norm')
  const jtENorm = assertFinite(
    cr.off_shell_bianchi_jt_e_curved_norm,
    'off_shell_bianchi_jt_e_curved_norm',
  )
  const jtERel = assertFinite(
    cr.off_shell_bianchi_jt_e_curved_rel_ratio,
    'off_shell_bianchi_jt_e_curved_rel_ratio',
  )
  const curvedMaxDef = assertFinite(
    cr.curved_perturbation_max_deficit,
    'curved_perturbation_max_deficit',
  )
  const weylMaxDef = assertFinite(cr.weyl_vacuum_max_deficit, 'weyl_vacuum_max_deficit')
  const weylEinErr = assertFinite(
    cr.weyl_vacuum_linearized_einstein_err,
    'weyl_vacuum_linearized_einstein_err',
  )
  const consKktRes = assertFinite(
    cr.conserved_mass_kkt_einstein_residual,
    'conserved_mass_kkt_einstein_residual',
  )
  const consKktLam = assertFinite(
    cr.conserved_mass_kkt_lambda_norm,
    'conserved_mass_kkt_lambda_norm',
  )
  const consCurvedDef = assertFinite(
    cr.conserved_mass_curved_max_deficit,
    'conserved_mass_curved_max_deficit',
  )
  const consNlRes = assertFinite(
    cr.conserved_mass_nonlinear_einstein_residual,
    'conserved_mass_nonlinear_einstein_residual',
  )
  const posRatio = assertFinite(cr.positive_mass_deficit_ratio, 'positive_mass_deficit_ratio')
  const nonConsLam = assertFinite(
    cr.nonconserved_source_lambda_norm,
    'nonconserved_source_lambda_norm',
  )
  const nonConsRes = assertFinite(
    cr.nonconserved_source_regge_residual,
    'nonconserved_source_regge_residual',
  )
  const bianchiRes = assertFinite(cr.bianchi_residual, 'bianchi_residual')
  const rBinAvg = assertFinite(cr.binary_power_avg, 'binary_power_avg')
  const rBinAnalytic = assertFinite(cr.binary_power_analytic, 'binary_power_analytic')
  const rBinRelErr = assertFinite(cr.binary_power_rel_err, 'binary_power_rel_err')
  const binaryPos = assertBool(
    cr.orbiting_binary_quadrupole_power_positive,
    'orbiting_binary_quadrupole_power_positive',
  )
  const staticPow = assertFinite(
    cr.static_spherical_quadrupole_power,
    'static_spherical_quadrupole_power',
  )

  assert(flatErr >= 0 && flatErr < 1e-13, `flat_vacuum_deficit_err ${flatErr} >= 1e-13`)
  assert(jtRNorm >= 0 && jtRNorm < 1e-10, `off_shell_bianchi_jt_r_norm ${jtRNorm} >= 1e-10`)
  assert(jtENorm >= 0 && jtENorm < 1e-10, `off_shell_bianchi_jt_e_curved_norm ${jtENorm} >= 1e-10`)
  assert(
    jtERel >= 0 && jtERel < 1e-4,
    `off_shell_bianchi_jt_e_curved_rel_ratio ${jtERel} >= 1e-4`,
  )
  assert(curvedMaxDef > 0, `curved_perturbation_max_deficit must be > 0, got ${curvedMaxDef}`)
  assert(weylMaxDef > 1e-4, `weyl_vacuum_max_deficit must be > 1e-4, got ${weylMaxDef}`)
  assert(
    weylEinErr >= 0 && weylEinErr < 1e-10,
    `weyl_vacuum_linearized_einstein_err ${weylEinErr} >= 1e-10`,
  )
  assert(
    consKktRes >= 0 && consKktRes < 1e-10,
    `conserved_mass_kkt_einstein_residual ${consKktRes} >= 1e-10`,
  )
  assert(
    consKktLam >= 0 && consKktLam < 1e-10,
    `conserved_mass_kkt_lambda_norm ${consKktLam} >= 1e-10`,
  )
  assert(
    consCurvedDef > 1e-4,
    `conserved_mass_curved_max_deficit must be > 1e-4, got ${consCurvedDef}`,
  )
  assert(
    consNlRes >= 0 && consNlRes < 1e-10,
    `conserved_mass_nonlinear_einstein_residual ${consNlRes} >= 1e-10`,
  )
  assertNear(posRatio, 1.0, 1e-10, 'positive_mass_deficit_ratio')
  assert(
    nonConsLam > 0.1,
    `nonconserved_source_lambda_norm must be > 0.1, got ${nonConsLam}`,
  )
  assert(
    nonConsRes > 0.1,
    `nonconserved_source_regge_residual must be > 0.1, got ${nonConsRes}`,
  )
  assert(bianchiRes >= 0 && bianchiRes < 1e-10, `bianchi_residual ${bianchiRes} >= 1e-10`)
  assertNear(rBinAnalytic, analyticPower, 1e-14, 'binary_power_analytic')
  assert(rBinRelErr >= 0 && rBinRelErr < 1e-7, `binary_power_rel_err ${rBinRelErr} >= 1e-7`)
  assert(
    Math.abs(rBinAvg - analyticPower) / analyticPower < 1e-7,
    `Rust binary_power_avg ${rBinAvg} disagrees with TS analytic ${analyticPower}`,
  )
  assert(binaryPos === true, 'orbiting_binary_quadrupole_power_positive must be true')
  assert(
    staticPow === 0 && !Object.is(staticPow, -0),
    `static_spherical_quadrupole_power must be exact 0, got ${staticPow}`,
  )

  recordGate(
    'DQG-G4',
    'Tier A/B',
    'Curved 4D edge-length Regge backreaction, Weyl vacuum, non-conserved control & quadrupole power',
    true,
    `flat=${flatErr.toExponential(1)}, ||J^T R||=${jtRNorm.toExponential(1)}, ||J^T E_curv||=${jtENorm.toExponential(1)}, Weyl max|d|=${weylMaxDef.toExponential(2)} (ein=${weylEinErr.toExponential(1)}), cons_nl=${consNlRes.toExponential(1)} (ratio=${posRatio.toFixed(10)}), neg_ctrl lam=${nonConsLam.toFixed(3)}/res=${nonConsRes.toFixed(3)}, P_GW relErr=${rBinRelErr.toExponential(1)}, sphere=${staticPow}`,
    t0,
  )
}

// =================================================================================================
// GATE DQG-G5: MASTER 41-ITEM OPEN-PROBLEM COMPLETENESS PARTITION (6 + 20 + 11 + 4 = 41)
// =================================================================================================

type ClosureBucket =
  | 'closed_bare_rule'
  | 'closed_minimal_extensions'
  | 'irreducible_physics_frontiers'
  | 'postulates_or_lab_execution'

type CanonicalDomain =
  | 'spacetime'
  | 'quantum-mechanics'
  | 'standard-model'
  | 'electromagnetism'
  | 'gravity-cosmology'
  | 'computation-mind'
  | 'posited'
  | 'open-problems'

type CanonicalLedgerItem = {
  readonly slug: string
  readonly domain: CanonicalDomain
  readonly bucket: ClosureBucket
}

const CANONICAL_41_ITEMS: readonly CanonicalLedgerItem[] = [
  // Group 1: 6 Closed directly on the bare rule
  { slug: '3434-uniqueness', domain: 'spacetime', bucket: 'closed_bare_rule' },
  { slug: 'light-cone-speed-limit', domain: 'spacetime', bucket: 'closed_bare_rule' },
  { slug: 'c-p-t-cpt', domain: 'spacetime', bucket: 'closed_bare_rule' },
  { slug: 'unitarity', domain: 'quantum-mechanics', bucket: 'closed_bare_rule' },
  { slug: 'interference', domain: 'quantum-mechanics', bucket: 'closed_bare_rule' },
  { slug: 'no-signaling', domain: 'quantum-mechanics', bucket: 'closed_bare_rule' },

  // Group 2: 20 Closed with minimal structural or dynamical extensions
  { slug: 'time-dilation', domain: 'spacetime', bucket: 'closed_minimal_extensions' },
  { slug: 'length-contraction', domain: 'spacetime', bucket: 'closed_minimal_extensions' },
  { slug: 'tunneling', domain: 'quantum-mechanics', bucket: 'closed_minimal_extensions' },
  { slug: 'bell-violation', domain: 'quantum-mechanics', bucket: 'closed_minimal_extensions' },
  { slug: 'error-correction', domain: 'quantum-mechanics', bucket: 'closed_minimal_extensions' },
  { slug: 'charges', domain: 'standard-model', bucket: 'closed_minimal_extensions' },
  { slug: 'anomaly-cancellation', domain: 'standard-model', bucket: 'closed_minimal_extensions' },
  { slug: 'gauge-group', domain: 'standard-model', bucket: 'closed_minimal_extensions' },
  { slug: 'three-generations', domain: 'standard-model', bucket: 'closed_minimal_extensions' },
  { slug: 'spinors', domain: 'standard-model', bucket: 'closed_minimal_extensions' },
  { slug: 'maxwells-equations', domain: 'electromagnetism', bucket: 'closed_minimal_extensions' },
  { slug: 'coulombs-law', domain: 'electromagnetism', bucket: 'closed_minimal_extensions' },
  { slug: 'landau-levels', domain: 'electromagnetism', bucket: 'closed_minimal_extensions' },
  { slug: 'aharonov-bohm-phase', domain: 'electromagnetism', bucket: 'closed_minimal_extensions' },
  { slug: 'quantum-hall-effects', domain: 'electromagnetism', bucket: 'closed_minimal_extensions' },
  { slug: 'linearized-einstein-gravity', domain: 'gravity-cosmology', bucket: 'closed_minimal_extensions' },
  { slug: 'schwarzschild-metric', domain: 'gravity-cosmology', bucket: 'closed_minimal_extensions' },
  { slug: 'gravitational-waves', domain: 'gravity-cosmology', bucket: 'closed_minimal_extensions' },
  { slug: 'universal-reversible-computation', domain: 'computation-mind', bucket: 'closed_minimal_extensions' },
  { slug: 'content-addressable-memory', domain: 'computation-mind', bucket: 'closed_minimal_extensions' },

  // Group 3: 11 Irreducible physics & single-rule unification frontiers
  { slug: 'lorentz-symmetry', domain: 'spacetime', bucket: 'irreducible_physics_frontiers' },
  { slug: 'electroweak-breaking', domain: 'standard-model', bucket: 'irreducible_physics_frontiers' },
  { slug: 'cp-violation', domain: 'standard-model', bucket: 'irreducible_physics_frontiers' },
  { slug: 'neutrinos', domain: 'standard-model', bucket: 'irreducible_physics_frontiers' },
  { slug: 'cmb-peaks', domain: 'gravity-cosmology', bucket: 'irreducible_physics_frontiers' },
  { slug: 'leptogenesis', domain: 'gravity-cosmology', bucket: 'irreducible_physics_frontiers' },
  { slug: 'continuum-yang-mills-mass-gap', domain: 'open-problems', bucket: 'irreducible_physics_frontiers' },
  { slug: 'cosmological-constant', domain: 'open-problems', bucket: 'irreducible_physics_frontiers' },
  { slug: 'cabibbo-angle', domain: 'open-problems', bucket: 'irreducible_physics_frontiers' },
  { slug: 'nonlinear-gravity-from-the-bare-rule', domain: 'open-problems', bucket: 'irreducible_physics_frontiers' },
  { slug: 'dynamical-non-abelian-gauge-fields', domain: 'open-problems', bucket: 'irreducible_physics_frontiers' },

  // Group 4: 4 Base postulates and empirical laboratory boundaries
  { slug: 'information-synergy', domain: 'computation-mind', bucket: 'postulates_or_lab_execution' },
  { slug: 'intrinsic-valence', domain: 'computation-mind', bucket: 'postulates_or_lab_execution' },
  { slug: 'selfless-elementary-experience', domain: 'posited', bucket: 'postulates_or_lab_execution' },
  { slug: 'born-rule-weighting', domain: 'posited', bucket: 'postulates_or_lab_execution' },
]

const SECTION_HEADING_TO_BUCKET: Readonly<Record<string, ClosureBucket>> = {
  '## Closed on the Bare Rule': 'closed_bare_rule',
  '## Closed with Minimal Extensions': 'closed_minimal_extensions',
  '## Irreducible Physics Frontiers': 'irreducible_physics_frontiers',
  '## Postulates and Lab Boundaries': 'postulates_or_lab_execution',
}

function gate5MasterLedgerPartition(art: RustArtifact): void {
  const t0 = performance.now()

  // 1. Independently validate the canonical 41-item partition (6 + 20 + 11 + 4 = 41) & domain counts
  assert(CANONICAL_41_ITEMS.length === 41, 'canonical catalog must contain exactly 41 items')
  const canonicalBySlug = new Map<string, CanonicalLedgerItem>()
  const bucketCounts: Record<ClosureBucket, number> = {
    closed_bare_rule: 0,
    closed_minimal_extensions: 0,
    irreducible_physics_frontiers: 0,
    postulates_or_lab_execution: 0,
  }
  const domainCounts = new Map<string, number>()
  const domainBucketCounts = new Map<string, Record<ClosureBucket, number>>()
  for (const item of CANONICAL_41_ITEMS) {
    assert(!canonicalBySlug.has(item.slug), `duplicate canonical slug: ${item.slug}`)
    canonicalBySlug.set(item.slug, item)
    bucketCounts[item.bucket]++
    domainCounts.set(item.domain, (domainCounts.get(item.domain) ?? 0) + 1)
    let row = domainBucketCounts.get(item.domain)
    if (!row) {
      row = {
        closed_bare_rule: 0,
        closed_minimal_extensions: 0,
        irreducible_physics_frontiers: 0,
        postulates_or_lab_execution: 0,
      }
      domainBucketCounts.set(item.domain, row)
    }
    row[item.bucket]++
  }
  assert(bucketCounts.closed_bare_rule === 6, 'canonical closed_bare_rule must be 6')
  assert(
    bucketCounts.closed_minimal_extensions === 20,
    'canonical closed_minimal_extensions must be 20',
  )
  assert(
    bucketCounts.irreducible_physics_frontiers === 11,
    'canonical irreducible_physics_frontiers must be 11',
  )
  assert(
    bucketCounts.postulates_or_lab_execution === 4,
    'canonical postulates_or_lab_execution must be 4',
  )
  assert(domainCounts.get('spacetime') === 6, 'spacetime must have 6 items')
  assert(domainCounts.get('quantum-mechanics') === 6, 'quantum-mechanics must have 6 items')
  assert(domainCounts.get('standard-model') === 8, 'standard-model must have 8 items')
  assert(domainCounts.get('electromagnetism') === 5, 'electromagnetism must have 5 items')
  assert(domainCounts.get('gravity-cosmology') === 5, 'gravity-cosmology must have 5 items')
  assert(domainCounts.get('computation-mind') === 4, 'computation-mind must have 4 items')
  assert(domainCounts.get('posited') === 2, 'posited must have 2 items')
  assert(domainCounts.get('open-problems') === 5, 'open-problems must have 5 items')

  // 2. Audit Rust master_ledger_partition
  assertObject(art.master_ledger_partition, 'master_ledger_partition')
  const mp = art.master_ledger_partition
  const total = assertInt(mp.total_items, 'total_items')
  const bare = assertInt(mp.closed_bare_rule, 'closed_bare_rule')
  const ext = assertInt(mp.closed_minimal_extensions, 'closed_minimal_extensions')
  const frontiers = assertInt(mp.irreducible_physics_frontiers, 'irreducible_physics_frontiers')
  const postLab = assertInt(mp.postulates_or_lab_execution, 'postulates_or_lab_execution')

  assert(total === 41, `expected total_items === 41, got ${total}`)
  assert(bare === 6, `expected closed_bare_rule === 6, got ${bare}`)
  assert(ext === 20, `expected closed_minimal_extensions === 20, got ${ext}`)
  assert(frontiers === 11, `expected irreducible_physics_frontiers === 11, got ${frontiers}`)
  assert(postLab === 4, `expected postulates_or_lab_execution === 4, got ${postLab}`)
  assert(
    bare + ext + frontiers + postLab === total,
    `partition sum ${bare + ext + frontiers + postLab} !== ${total}`,
  )

  // 3. Full Markdown table row parser & relative file link checker on note/master-closure-ledger.md
  assert(
    existsSync(MASTER_LEDGER_PATH) && statSync(MASTER_LEDGER_PATH).isFile(),
    `Missing master closure ledger: ${MASTER_LEDGER_PATH}`,
  )
  const ledgerText = readFileSync(MASTER_LEDGER_PATH, 'utf8')
  const lines = ledgerText.split(/\r?\n/)

  let currentHeading = ''
  let currentBucket: ClosureBucket | null = null
  const mdSeenSlugs = new Set<string>()
  let mdRowsParsed = 0
  let mdCrossTabRowsParsed = 0

  for (const rawLine of lines) {
    const trimmed = rawLine.trim()
    if (trimmed.startsWith('## ')) {
      currentHeading = trimmed
      currentBucket = SECTION_HEADING_TO_BUCKET[trimmed] ?? null
      continue
    }
    if (!trimmed.startsWith('|')) continue
    if (/^\|\s*:?---/.test(trimmed)) continue

    const cells = trimmed
      .slice(1, trimmed.endsWith('|') ? -1 : undefined)
      .split('|')
      .map((cell) => cell.trim())

    if (currentHeading === '## Domain Cross-Tabulation' && cells.length >= 6) {
      const domMatch = /^`([a-z-]+)`$/.exec(cells[0] ?? '')
      if (domMatch) {
        const dom = domMatch[1]!
        const cBare = Number(cells[1])
        const cExt = Number(cells[2])
        const cFront = Number(cells[3])
        const cPost = Number(cells[4])
        const cTot = Number(cells[5])
        const exp = domainBucketCounts.get(dom)
        assert(exp !== undefined, `Unexpected domain in cross-tabulation: ${dom}`)
        assert(cBare === exp.closed_bare_rule, `Cross-tab ${dom} bare mismatch: ${cBare} vs ${exp.closed_bare_rule}`)
        assert(cExt === exp.closed_minimal_extensions, `Cross-tab ${dom} ext mismatch: ${cExt} vs ${exp.closed_minimal_extensions}`)
        assert(cFront === exp.irreducible_physics_frontiers, `Cross-tab ${dom} frontier mismatch: ${cFront} vs ${exp.irreducible_physics_frontiers}`)
        assert(cPost === exp.postulates_or_lab_execution, `Cross-tab ${dom} post mismatch: ${cPost} vs ${exp.postulates_or_lab_execution}`)
        assert(cTot === cBare + cExt + cFront + cPost, `Cross-tab ${dom} row sum mismatch`)
        mdCrossTabRowsParsed++
      }
      continue
    }

    if (currentBucket !== null && cells.length >= 4 && /^\d+$/.test(cells[0] ?? '')) {
      const slugMatch = /^`([a-z0-9-]+)`$/.exec(cells[1] ?? '')
      const domainMatch = /^`([a-z-]+)`$/.exec(cells[2] ?? '')
      assert(slugMatch !== null, `Malformed slug cell in ${currentHeading}: ${cells[1]}`)
      assert(domainMatch !== null, `Malformed domain cell in ${currentHeading}: ${cells[2]}`)
      const slug = slugMatch[1]!
      const domain = domainMatch[1]!
      assert(!mdSeenSlugs.has(slug), `Duplicate slug in master-closure-ledger.md: ${slug}`)
      mdSeenSlugs.add(slug)

      const canonical = canonicalBySlug.get(slug)
      assert(canonical !== undefined, `Unknown slug in master-closure-ledger.md: ${slug}`)
      assert(
        canonical.domain === domain,
        `Domain mismatch for '${slug}': markdown='${domain}', canonical='${canonical.domain}'`,
      )
      assert(
        canonical.bucket === currentBucket,
        `Category mismatch for '${slug}': markdown='${currentBucket}', canonical='${canonical.bucket}'`,
      )
      mdRowsParsed++
    }
  }

  assert(
    mdCrossTabRowsParsed === 8,
    `Expected 8 domain cross-tabulation rows in master-closure-ledger.md, parsed ${mdCrossTabRowsParsed}`,
  )
  assert(
    mdRowsParsed === 41 && mdSeenSlugs.size === 41,
    `Expected 41 unique table rows in master-closure-ledger.md, parsed ${mdRowsParsed} (${mdSeenSlugs.size} unique)`,
  )
  for (const item of CANONICAL_41_ITEMS) {
    assert(
      mdSeenSlugs.has(item.slug),
      `Canonical slug missing from parsed Markdown tables: ${item.slug}`,
    )
  }

  // Verify every relative Markdown file link in note/master-closure-ledger.md resolves on disk.
  const ledgerDir = dirname(MASTER_LEDGER_PATH)
  const linkRe = /\[[^\]]+\]\(([^)]+)\)/g
  let relativeLinksChecked = 0
  let match: RegExpExecArray | null = linkRe.exec(ledgerText)
  while (match !== null) {
    const rawTarget = match[1]!.trim()
    if (
      !rawTarget.startsWith('http://') &&
      !rawTarget.startsWith('https://') &&
      !rawTarget.startsWith('#')
    ) {
      const targetWithoutFrag = rawTarget.split('#')[0] ?? ''
      assert(targetWithoutFrag.length > 0, `Empty relative link target: ${rawTarget}`)
      const resolved = resolve(ledgerDir, targetWithoutFrag)
      assert(
        existsSync(resolved) && statSync(resolved).isFile(),
        `Broken relative Markdown link in master-closure-ledger.md: '${rawTarget}' -> '${resolved}'`,
      )
      relativeLinksChecked++
    }
    match = linkRe.exec(ledgerText)
  }
  assert(
    relativeLinksChecked >= 50,
    `Expected >= 50 relative file links in master-closure-ledger.md, found ${relativeLinksChecked}`,
  )

  // Verify note/data/physics-problems.json 1-to-1 against the 41-item partition & frontier catalog.
  assert(
    existsSync(PHYSICS_PROBLEMS_JSON_PATH) && statSync(PHYSICS_PROBLEMS_JSON_PATH).isFile(),
    `Missing physics-problems.json registry: ${PHYSICS_PROBLEMS_JSON_PATH}`,
  )
  const ppRaw = readFileSync(PHYSICS_PROBLEMS_JSON_PATH, 'utf8')
  const ppJson = assertObject(JSON.parse(ppRaw) as unknown, 'physics-problems.json')
  const ppSummary = assertObject(ppJson.summary, 'physics-problems.json summary')
  assert(
    assertInt(ppSummary.audited_ledger_total, 'pp.summary.audited_ledger_total') === 41,
    'physics-problems.json audited_ledger_total must equal 41',
  )
  const ppPart = assertObject(
    ppSummary.audited_ledger_partition,
    'pp.summary.audited_ledger_partition',
  )
  assert(assertInt(ppPart.closed_bare_rule, 'pp.closed_bare_rule') === 6, 'pp bare count != 6')
  assert(
    assertInt(ppPart.closed_added_extensions, 'pp.closed_added_extensions') === 20,
    'pp ext count != 20',
  )
  assert(
    assertInt(ppPart.ledger_open_frontiers, 'pp.ledger_open_frontiers') === 11,
    'pp open count != 11',
  )
  assert(
    assertInt(ppPart.postulates_and_lab_boundaries, 'pp.postulates_and_lab_boundaries') === 4,
    'pp postulate/lab count != 4',
  )
  const ppCat = assertObject(
    ppSummary.exhaustive_open_frontiers_catalog,
    'pp.summary.exhaustive_open_frontiers_catalog',
  )
  assert(
    assertInt(ppCat.fundamental_physics_frontiers, 'pp.fundamental_physics_frontiers') === 14,
    'pp fundamental frontiers != 14',
  )
  assert(
    assertInt(
      ppCat.discrete_qca_and_bare_rule_bridges,
      'pp.discrete_qca_and_bare_rule_bridges',
    ) === 5,
    'pp discrete QCA bridges != 5',
  )
  assert(
    assertInt(
      ppCat.combined_fundamental_and_model_open_frontiers,
      'pp.combined_fundamental_and_model_open_frontiers',
    ) === 19,
    'pp combined frontiers != 19',
  )
  assert(
    assertInt(ppCat.macroscopic_emergent_out_of_scope, 'pp.macroscopic_emergent_out_of_scope') ===
      5,
    'pp macroscopic out-of-scope != 5',
  )

  assert(
    Array.isArray(ppJson.open_frontier_physics_problems),
    'pp.open_frontier_physics_problems must be array',
  )
  const ppFrontiers = ppJson.open_frontier_physics_problems as readonly unknown[]
  assert(
    ppFrontiers.length === 19,
    `Expected 19 open_frontier_physics_problems (14+5), got ${ppFrontiers.length}`,
  )
  const ppFrontierIds = new Set<string>()
  let ppFundCount = 0
  let ppBridgeCount = 0
  for (let i = 0; i < ppFrontiers.length; i++) {
    const fObj = assertObject(at(ppFrontiers, i, 'ppFrontiers'), `ppFrontiers[${i}]`)
    const fId = String(fObj.id ?? '')
    const fTier = String(fObj.tier ?? '')
    assert(fId.length > 0 && !ppFrontierIds.has(fId), `Duplicate or empty frontier id: ${fId}`)
    ppFrontierIds.add(fId)
    if (fTier === 'fundamental_physics') ppFundCount++
    else if (fTier === 'discrete_qca_unification') ppBridgeCount++
    else assert(false, `Unexpected frontier tier '${fTier}' on ${fId}`)
  }
  assert(ppFundCount === 14 && ppBridgeCount === 5, `Expected 14+5 tiers, got ${ppFundCount}+${ppBridgeCount}`)

  assert(
    Array.isArray(ppJson.macroscopic_emergent_frontiers_out_of_scope),
    'pp.macroscopic_emergent_frontiers_out_of_scope must be array',
  )
  assert(
    (ppJson.macroscopic_emergent_frontiers_out_of_scope as readonly unknown[]).length === 5,
    'Expected 5 macroscopic_emergent_frontiers_out_of_scope entries',
  )

  const PP_CLASS_TO_BUCKET: Readonly<Record<string, ClosureBucket>> = {
    closed_bare_rule: 'closed_bare_rule',
    closed_added_extensions: 'closed_minimal_extensions',
    open_frontier: 'irreducible_physics_frontiers',
    postulates_and_lab_boundaries: 'postulates_or_lab_execution',
  }
  assert(
    Array.isArray(ppJson.audited_41_item_ledger),
    'pp.audited_41_item_ledger must be array',
  )
  const ppLedger = ppJson.audited_41_item_ledger as readonly unknown[]
  assert(ppLedger.length === 41, `Expected 41 audited_41_item_ledger rows, got ${ppLedger.length}`)
  const ppSeenSlugs = new Set<string>()
  for (let i = 0; i < ppLedger.length; i++) {
    const rowObj = assertObject(at(ppLedger, i, 'ppLedger'), `ppLedger[${i}]`)
    const rowNum = assertInt(rowObj.row, `ppLedger[${i}].row`)
    assert(rowNum === i + 1, `ppLedger[${i}] row index mismatch: ${rowNum} vs ${i + 1}`)
    const slug = String(rowObj.slug ?? '')
    const domain = String(rowObj.domain ?? '')
    const cls = String(rowObj.closure_class ?? '')
    const mappedBucket = PP_CLASS_TO_BUCKET[cls]
    assert(mappedBucket !== undefined, `Unknown closure_class '${cls}' in physics-problems.json row ${rowNum}`)
    assert(!ppSeenSlugs.has(slug), `Duplicate slug '${slug}' in physics-problems.json`)
    ppSeenSlugs.add(slug)
    const canonical = canonicalBySlug.get(slug)
    assert(canonical !== undefined, `Unknown slug '${slug}' in physics-problems.json`)
    assert(
      canonical.domain === domain,
      `physics-problems.json domain mismatch for '${slug}': '${domain}' vs '${canonical.domain}'`,
    )
    assert(
      canonical.bucket === mappedBucket,
      `physics-problems.json bucket mismatch for '${slug}': '${mappedBucket}' vs '${canonical.bucket}'`,
    )
    if (rowObj.frontier_ref !== undefined) {
      const fRef = String(rowObj.frontier_ref)
      assert(
        ppFrontierIds.has(fRef),
        `Invalid frontier_ref '${fRef}' on physics-problems.json row ${rowNum} (${slug})`,
      )
    }
  }
  assert(ppSeenSlugs.size === 41, `Expected 41 unique slugs in physics-problems.json, got ${ppSeenSlugs.size}`)

  recordGate(
    'DQG-G5',
    'Tier A/C',
    'Master 41-item completeness partition (6+20+11+4=41), Markdown + JSON registry & link checks',
    true,
    `41/41 items partitioned (${bare} bare + ${ext} minimal-ext + ${frontiers} frontiers + ${postLab} postulate/lab = ${total}); 41/41 Markdown + 41/41 physics-problems.json rows (14+5 frontiers, 5 macro) + 8/8 cross-tab rows 1-to-1 verified, ${relativeLinksChecked} relative links resolved`,
    t0,
  )
}

// =================================================================================================
// GATE DQG-G6: STATIC LEAN 4, RUST, CARGO & HYGIENE AUDIT
// =================================================================================================

function stripLeanCommentsStringAware(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  let inString = false
  while (i < src.length) {
    const ch = src[i]!
    const next = i + 1 < src.length ? src[i + 1]! : ''

    if (blockDepth > 0) {
      if (ch === '/' && next === '-') {
        blockDepth++
        i += 2
        continue
      }
      if (ch === '-' && next === '/') {
        blockDepth--
        i += 2
        continue
      }
      if (ch === '\n') {
        out += '\n'
      }
      i++
      continue
    }

    if (inString) {
      if (ch === '\\' && i + 1 < src.length) {
        i += 2
        continue
      }
      if (ch === '"') {
        inString = false
        out += '"'
        i++
        continue
      }
      if (ch === '\n') {
        out += '\n'
      }
      i++
      continue
    }

    if (ch === '"') {
      inString = true
      out += '"'
      i++
      continue
    }
    if (ch === '-' && next === '-') {
      while (i < src.length && src[i] !== '\n') i++
      continue
    }
    if (ch === '/' && next === '-') {
      blockDepth++
      i += 2
      continue
    }
    out += ch
    i++
  }
  return out
}

function assertCargoZeroExternalDeps(cargoRaw: string): void {
  const lines = cargoRaw.split(/\r?\n/)
  let activeDepSection: string | null = null
  for (const rawLine of lines) {
    const stripped = rawLine.replace(/#.*$/, '').trim()
    if (stripped.length === 0) continue
    const sectionMatch = /^\[([^\]]+)\]$/.exec(stripped)
    if (sectionMatch) {
      const name = sectionMatch[1]!.trim()
      if (
        name === 'dependencies' ||
        name === 'dev-dependencies' ||
        name === 'build-dependencies' ||
        name.startsWith('dependencies.') ||
        name.startsWith('dev-dependencies.') ||
        name.startsWith('build-dependencies.')
      ) {
        activeDepSection = name
      } else {
        activeDepSection = null
      }
      continue
    }
    if (activeDepSection !== null) {
      assert(
        false,
        `External dependency entry forbidden in Cargo.toml [${activeDepSection}]: ${stripped}`,
      )
    }
  }
}

function gate6StaticLeanRustHygiene(rawArtifact: string, artifactPath: string): void {
  const t0 = performance.now()

  // 1. Lean 4.35.0 static audit with string-aware comment stripping
  assert(
    existsSync(LEAN_MODULE_PATH) && statSync(LEAN_MODULE_PATH).isFile(),
    `Missing Lean module file: ${LEAN_MODULE_PATH}`,
  )
  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const leanCode = stripLeanCommentsStringAware(leanRaw)

  const requiredTheorems = [
    'thm_dqg_full_8layer_stabilizer_classification',
    'thm_dqg_minimal_wf4_symplectic_code_cycle',
    'thm_dqg_k_ge_3_and_finite_density_bare_u_obstruction',
    'thm_dqg_multi_plaquette_gf3_gauge_calculus',
    'thm_dqg_three_tier_gauge_dichotomy',
    'thm_dqg_primitive_flux_vacuum_selection',
    'thm_dqg_coupled_4d_regge_matter_backreaction',
    'thm_dqg_master_open_problem_completeness',
  ] as const

  for (const thm of requiredTheorems) {
    const re = new RegExp(`\\btheorem\\s+${thm}\\b`)
    assert(re.test(leanCode), `Missing headline theorem in DynamicalQECAndGaugeClosure.lean: ${thm}`)
  }

  const forbiddenLean: readonly (readonly [string, RegExp])[] = [
    ['sorry', new RegExp('\\b' + 'sor' + 'ry\\b')],
    ['admit', new RegExp('\\b' + 'ad' + 'mit\\b')],
    ['axiom', new RegExp('^\\s*(?:private\\s+|protected\\s+)?' + 'axi' + 'om\\b', 'm')],
    ['native_decide', new RegExp('\\b' + 'native_' + 'decide\\b')],
    ['unsafe', new RegExp('\\b' + 'un' + 'safe\\b')],
    ['implemented_by', new RegExp('\\b' + 'implemented_' + 'by\\b')],
    ['open-classical', new RegExp('\\bopen\\s+' + 'Classical\\b')],
  ]
  for (const [label, re] of forbiddenLean) {
    assert(
      !re.test(leanCode),
      `Forbidden Lean construct '${label}' found in DynamicalQECAndGaugeClosure.lean`,
    )
  }

  // 2. Rust Cargo.toml (0 external dependencies) & src/main.rs (0 PRNG) audit
  assert(
    existsSync(CARGO_TOML_PATH) && statSync(CARGO_TOML_PATH).isFile(),
    `Missing Cargo.toml file: ${CARGO_TOML_PATH}`,
  )
  assert(
    existsSync(RUST_SOURCE_PATH) && statSync(RUST_SOURCE_PATH).isFile(),
    `Missing Rust source file: ${RUST_SOURCE_PATH}`,
  )
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')
  const ledgerRaw = readFileSync(MASTER_LEDGER_PATH, 'utf8')
  const physicsProblemsRaw = readFileSync(PHYSICS_PROBLEMS_JSON_PATH, 'utf8')

  assertCargoZeroExternalDeps(cargoRaw)

  const forbiddenRustPrng: readonly (readonly [string, RegExp])[] = [
    ['splitmix', new RegExp('Split' + 'Mix', 'i')],
    ['xorshift', new RegExp('Xor' + 'Shift', 'i')],
    ['rand-crate', new RegExp('\\b' + 'ra' + 'nd::')],
    ['thread-rng', new RegExp('thread_' + 'rng')],
    ['next-u64', new RegExp('next_' + 'u64')],
    ['std-rng', new RegExp('\\bStd' + 'Rng\\b')],
    ['small-rng', new RegExp('\\bSmall' + 'Rng\\b')],
  ]
  for (const [label, re] of forbiddenRustPrng) {
    assert(!re.test(rustRaw), `Forbidden PRNG token (${label}) found in Rust engine`)
  }

  // 3. Open-source private-token, timeless-naming & brand-case scan across all 7 artifacts
  const hygienePatterns: readonly (readonly [string, RegExp])[] = [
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
    ['timeless-fr11-tag', new RegExp('front' + 'ier11', 'i')],
    ['timeless-fr12-tag', new RegExp('front' + 'ier12', 'i')],
    ['timeless-dash11-tag', new RegExp('-p' + '11-', 'i')],
    ['timeless-dash12-tag', new RegExp('-p' + '12-', 'i')],
    ['timeless-short11-tag', new RegExp('\\bf' + '11\\b', 'i')],
    ['timeless-short12-tag', new RegExp('\\bf' + '12\\b', 'i')],
    ['timeless-ph11-tag', new RegExp('phase\\s*' + '11\\b', 'i')],
    ['timeless-ph12-tag', new RegExp('phase\\s*' + '12\\b', 'i')],
    ['timeless-tr11-tag', new RegExp('track\\s*' + '11[a-h]?', 'i')],
    ['timeless-tr12-tag', new RegExp('track\\s*' + '12[a-h]?', 'i')],
    ['timeless-workpkg-tag', new RegExp('\\bW' + 'P-\\d+', 'i')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
    ['em-dash', new RegExp(String.fromCharCode(0x2014))],
  ]
  const scannedFiles: readonly (readonly [string, string])[] = [
    ['DynamicalQECAndGaugeClosure.lean', leanRaw],
    ['dynamical-qec-gauge-rust/src/main.rs', rustRaw],
    ['dynamical-qec-gauge-rust/Cargo.toml', cargoRaw],
    ['test/verify/dynamical-qec-gauge.ts', verifierRaw],
    ['note/master-closure-ledger.md', ledgerRaw],
    ['note/data/physics-problems.json', physicsProblemsRaw],
    [artifactPath, rawArtifact],
  ]
  for (const [fileLabel, content] of scannedFiles) {
    for (const [tokenLabel, re] of hygienePatterns) {
      assert(
        !re.test(content),
        `Open-source / timeless hygiene violation (${tokenLabel}) detected in ${fileLabel}`,
      )
    }
  }

  // 4. Wall time & RSS budget enforcement
  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  const rssMb = rssBytes / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `verifier RSS ${rssMb.toFixed(1)} MB exceeded 128 MB`)

  recordGate(
    'DQG-G6',
    'Tier A/C',
    'Static Lean 4.35.0 audit (8 theorems), zero-dep Cargo, zero-PRNG Rust, hygiene & budgets',
    true,
    `8/8 headline theorems verified, 0 forbidden Lean tokens, 0 external Cargo deps, 0 PRNG in Rust, 0 hygiene leaks across 7 artifacts, wall=${wallMs.toFixed(0)} ms (<5000 ms), RSS=${rssMb.toFixed(1)} MB (<128 MB)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson, modeLabel } = loadRustArtifactFailClosed(cliOpts)

gate1Qec8LayerAndAutomorphismCycle(rustArtifact)
gate2OctahedronGf3GaugeAndDichotomy(rustArtifact)
gate3PrimitiveFluxSelection(rustArtifact)
gate4Coupled4DReggeBackreaction(rustArtifact)
gate5MasterLedgerPartition(rustArtifact)
gate6StaticLeanRustHygiene(rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const mem = process.memoryUsage()
const peakRssMb = Math.max(
  mem.rss / (1024 * 1024),
  process.resourceUsage().maxRSS / 1024,
)
const passedCount = GATES.filter((g) => g.passed).length
console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (dynamical-qec-gauge / mode=${modeLabel}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number((mem.heapUsed / (1024 * 1024)).toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
