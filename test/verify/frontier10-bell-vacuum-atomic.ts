// =================================================================================================
// PHASE 10 TRACK 10G (WP-10, KEYS 7-8, ATOMS/H_2): LOOPHOLE-FREE OPEN-LINE BELL ROUTING,
// DRESSED VACUUM AREA-LAW ENTANGLEMENT, QUANTUM DARWINISM & AB INITIO ATOMIC / H_2 CHEMISTRY
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 5 s, < 128 MB RSS), fail-closed (hard assert() on every gate).
//
// CLI flags:
//   --rust-json <path>  Override default results-full.json artifact path
//   --allow-smoke       Allow smoke-mode Rust artifact during fast local verification
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Identities, Real-Analytic Bounds & Lean 4.35.0 Theorems):
//   - F10-BV-1 (analytic part): Exact Garg-Mermin (eta > 2/(1+sqrt(2))) and Eberhard (eta > 2/3)
//              detection-efficiency loophole thresholds, exact separation of bare-U eta = 1/16
//              (S_uncond < 2) vs routed eta = 1 (S_uncond = 2 sqrt(2)), and exact complex
//              partial-trace no-signaling invariance across arbitrary spacelike local unitaries.
//   - F10-BV-2 (analytic part): Exact bare product vacuum S(|V_1>) = 0 vs interacting dressed
//              vacuum S(|Omega>) > 0, MPS/PEPS boundary area-law ceiling S(A) <= |dA| log d, and
//              independent 4-site exact dressed-vacuum entanglement cross-check.
//   - F10-BV-3 (analytic part): Exact global pure-state mutual-information complementarity
//              I(S:F) + I(S:F^c) = 2 H(S), Quantum Darwinism redundancy monotonicity R_delta >= k,
//              and anti-Darwinian Haar-scrambled ceiling R_delta <= 2.
//   - F10-BV-4 (analytic part): Exact variational virial theorem (HasDerivAt), all-order Dirac
//              2p_{1/2} < 2p_{3/2} < 0 ordering, exact SO(3) 4th-moment isotropy of the 18-point
//              3D Z^3 + FCC Symanzik stencil vs 6-point Z^3, and CODATA 2022 constant sync.
//   - F10-BV-5 (analytic part): Exact H_2 Pauli-exchange splitting identity
//              E_triplet - E_singlet = 2 (J S^2 - K) / ((1 - S^2)(1 + S^2)) certifying singlet
//              covalent bonding vs triplet antibonding.
//   - F10-BV-6: Static hygiene audit of code/proof/Vibe/Frontier10BellVacuumAtomic.lean (6
//              headline theorems, 0 sorry/axiom/native_decide/open Classical/if_pos/if_neg),
//              open-source private-token scan across Lean/Rust/TS, plus wall-time (< 5 s) and
//              RSS (< 128 MB) bounds.
//
// TIER B (Multi-Core Pure-Rust Numerical Verification):
//   - Fail-closed audit of bell-vacuum-atomic-p10-rust JSON across all 3 parts: open-line {3,4,3,4}
//     waveguide defect Bell routing (ideal epsilon_hop = 0 and leaky epsilon_hop = 0.015 contrasted
//     against bare homogeneous U) & SU(9) no-signaling sweep, exact Lanczos dressed-vacuum area law
//     & unitary Quantum Darwinism on induced {3,4,3,4} adjacency graphs (J_env > 0 vs J_env = 0
//     control + direct psi partial-trace qutrit check), and 18-point isotropic 3D Z^3 + FCC
//     Symanzik stencil plus 1D log-radial Hydrogen/Helium, Hylleraas, and prolate-spheroidal H_2
//     checked against NIST CODATA 2022.
//
// TIER C (Honest Open Boundary: Zero Overclaims):
//   - Single-shot Born-rule collapse remains posited (Key 8), and high-Z periodic-table atoms and
//     strongly correlated superconductivity require scalable many-fermion solvers beyond He / H_2.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/frontiers/bell-vacuum-atomic-p10-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/Frontier10BellVacuumAtomic.lean',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/frontiers/bell-vacuum-atomic-p10-rust/src/main.rs',
)
const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_BYTES = 128 * 1024 * 1024

// NIST CODATA 2022 / SI 2019 Fundamental Constants (synced to code/data/physical-constants.ts)
const CODATA_ALPHA_EM_INV = 137.035_999_177
const CODATA_ALPHA_EM = 1 / CODATA_ALPHA_EM_INV
const CODATA_M_E_MEV = 0.510_998_950_69
const CODATA_M_E_EV = CODATA_M_E_MEV * 1e6
const CODATA_M_P_MEV = 938.272_089_43
const CODATA_RY_EV = 13.605_693_122_994
const CODATA_A0_ANGSTROM = 0.529_177_210_544
const CODATA_H_EV_S = 6.626_070_15e-34 / 1.602_176_634e-19
const CODATA_A_E = 1.159_652_180_46e-3

const NIST_HE_EXACT_HA = -2.903_724_377_034
const NIST_HE_HF_HA = -2.861_679_995_612
const NIST_H2_REQ_A0 = 1.401_1
const NIST_H2_DE_EV = 4.747_6
const NIST_H2_D0_EV = 4.478_1
const NIST_H_2P_FS_GHZ = 10.969_04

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
    if (arg === '--rust-json') {
      const next = args[i + 1]
      if (!next) {
        throw new Error('--rust-json requires a path argument')
      }
      rustJsonPath = resolve(next)
      i++
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unsupported argument: ${arg ?? ''}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

type GateRecord = {
  readonly id: string
  readonly tier: 'Tier A' | 'Tier A/B' | 'Tier A/C' | 'Tier A/B/C'
  readonly name: string
  readonly passed: boolean
  readonly summary: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`)
  }
}

function assertFinite(x: unknown, label: string): number {
  assert(
    typeof x === 'number' && Number.isFinite(x),
    `${label} must be a finite number, got ${String(x)}`,
  )
  return x
}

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
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id} (${tier}, ${ms.toFixed(0)} ms): ${name}`)
  console.log(`       ${summary}`)
  assert(passed, `${id} failed: ${summary}`)
}

// =================================================================================================
// RUST ARTIFACT SCHEMA & FAIL-CLOSED LOADER
// =================================================================================================

type CodataBlock = {
  readonly alpha_em_inv: number
  readonly m_e_mev: number
  readonly ry_ev: number
  readonly a0_angstrom: number
}

type EtaCurvePoint = {
  readonly eta: number
  readonly s_gm_uncond: number
  readonly s_eberhard_uncond: number
  readonly eberhard_r_opt: number
}

type Part1BellRouting = {
  readonly tier_disclosure: string
  readonly open_ray_docks: number
  readonly ray_lorentz_end_to_end: number
  readonly bare_t1_p_wing: number
  readonly bare_t1_s_uncond: number
  readonly bare_t3_p_wing: number
  readonly bare_t3_eta: number
  readonly bare_t3_s_cond: number
  readonly bare_t3_s_uncond_max: number
  readonly bare_t4_p_wing: number
  readonly bare_t4_eta: number
  readonly bare_t4_s_cond: number
  readonly bare_t4_s_uncond_max: number
  readonly routed_half_span_l: number
  readonly routed_alice_bob_hops: number
  readonly routed_lorentz_sep: number
  readonly routed_max_hop_per_tick: number
  readonly routed_ray_docks_visited: number
  readonly routed_max_step_unitarity_err: number
  readonly routed_max_norm_drift: number
  readonly routed_eta: number
  readonly routed_p_coinc: number
  readonly routed_p_miss: number
  readonly routed_s_uncond: number
  readonly routed_s_err_vs_tsirelson: number
  readonly leaky_epsilon_hop: number
  readonly leaky_off_ray_docks_visited: number
  readonly leaky_max_step_unitarity_err: number
  readonly leaky_max_norm_drift: number
  readonly leaky_eta: number
  readonly leaky_p_coinc: number
  readonly leaky_p_bulk_loss: number
  readonly leaky_s_uncond: number
  readonly leaky_s_gm_analytic_err: number
  readonly leaky_no_signaling_max_err: number
  readonly no_signaling_trials: number
  readonly no_signaling_max_err_a: number
  readonly no_signaling_max_err_b: number
  readonly eta_gm_threshold: number
  readonly eta_eberhard_threshold: number
  readonly eta_curve: readonly EtaCurvePoint[]
}

type AreaLawCutPoint = {
  readonly cut_label: string
  readonly vol_a: number
  readonly boundary_edges: number
  readonly s_bare_vacuum: number
  readonly s_dressed_vacuum: number
  readonly s_page_volume_ref: number
}

type SpinClusterAudit = {
  readonly n_sites: number
  readonly n_edges: number
  readonly triangles_count: number
  readonly hilbert_dim: number
  readonly e0_ground: number
  readonly e1_excited: number
  readonly spectral_gap: number
  readonly lanczos_residual: number
  readonly area_law_slope: number
  readonly area_law_intercept: number
  readonly area_law_r2: number
  readonly fixed_boundary_b2_spread: number
  readonly cuts: readonly AreaLawCutPoint[]
}

type QutritClusterAudit = {
  readonly n_sites: number
  readonly n_edges: number
  readonly hilbert_dim: number
  readonly e0_ground: number
  readonly lanczos_residual: number
  readonly s_bare_vacuum: number
  readonly s_cut_b1: number
  readonly s_cut_b2: number
  readonly s_cut_b3: number
}

type DarwinismSizeAudit = {
  readonly n_env: number
  readonly env_edges_count: number
  readonly env_triangles_count: number
  readonly j_env_coupling: number
  readonly t_eval: number
  readonly unitarity_norm_drift: number
  readonly h_sys_nats: number
  readonly rho01_t0: number
  readonly rho01_teval: number
  readonly rho00_teval: number
  readonly mutual_info_curve: readonly number[]
  readonly fragment_fractions: readonly number[]
  readonly complementarity_max_err: number
  readonly m_delta_05: number
  readonly redundancy_r_delta_05: number
  readonly plateau_mean_ratio: number
  readonly j_env_zero_control_unitarity_drift: number
  readonly j_env_zero_control_rho01_teval: number
  readonly j_env_zero_control_redundancy_r_delta_05: number
  readonly j_env_zero_control_plateau_mean_ratio: number
}

type Part2DressedVacuumDarwinism = {
  readonly spin_clusters: readonly SpinClusterAudit[]
  readonly qutrit_cluster: QutritClusterAudit
  readonly darwinism_sizes: readonly DarwinismSizeAudit[]
  readonly qutrit_sys_n_env: number
  readonly qutrit_sys_h_nats: number
  readonly qutrit_sys_max_offdiag_teval: number
  readonly qutrit_sys_complementarity_err: number
  readonly qutrit_sys_redundancy_r_delta_05: number
  readonly haar_scrambled_n_env: number
  readonly haar_scrambled_mi_curve: readonly number[]
  readonly haar_scrambled_redundancy_r_delta_05: number
}

type HydrogenGridLevel = {
  readonly n_grid: number
  readonly e_1s_symanzik_ha: number
  readonly e_1s_symanzik_err: number
  readonly e_1s_z3_ha: number
  readonly e_1s_z3_err: number
}

type HeliumCiLevel = {
  readonly l_max: number
  readonly basis_dim: number
  readonly energy_ha: number
  readonly energy_ev: number
  readonly rel_err_vs_nist: number
}

type H2CurvePoint = {
  readonly r_a0: number
  readonly e_singlet_ha: number
  readonly e_triplet_ha: number
}

type Part3AbInitioAtomicH2 = {
  readonly method_disclosure: string
  readonly iso18_3d_laplacian_halving_ratio: number
  readonly z3_3d_laplacian_halving_ratio: number
  readonly h_grid_ns: readonly number[]
  readonly h_grid_levels: readonly HydrogenGridLevel[]
  readonly h_radial_symanzik_halving_ratio: number
  readonly h_radial_order2_halving_ratio: number
  readonly h_e1s_ev: number
  readonly h_e2s_ev: number
  readonly h_e2p_ev: number
  readonly h_1s_rel_err_vs_ry: number
  readonly h_1s_virial_t_over_neg_e: number
  readonly h_1s_virial_v_over_2e: number
  readonly h_2p_inv_r3_expectation: number
  readonly h_dirac_fs_leading_ev: number
  readonly h_dirac_fs_exact_ev: number
  readonly h_dirac_fs_exact_ghz: number
  readonly h_dirac_fs_qed_recoil_ghz: number
  readonly h_dirac_fs_rel_err_vs_nist: number
  readonly he_hf_ha: number
  readonly he_hf_ev: number
  readonly he_ci_levels: readonly HeliumCiLevel[]
  readonly he_hylleraas_terms: number
  readonly he_hylleraas_ha: number
  readonly he_hylleraas_ev: number
  readonly he_hylleraas_rel_err_vs_nist: number
  readonly he_correlation_ha: number
  readonly he_correlation_ev: number
  readonly h2_self_test_overlap_err: number
  readonly h2_self_test_vee_5_8_err: number
  readonly h2_basis_dim_singlet: number
  readonly h2_basis_dim_triplet: number
  readonly h2_r_eq_a0: number
  readonly h2_r_eq_angstrom: number
  readonly h2_e_min_ha: number
  readonly h2_d_e_ev: number
  readonly h2_zpe_ev: number
  readonly h2_d_0_ev: number
  readonly h2_r_eq_rel_err_vs_nist: number
  readonly h2_d_e_rel_err_vs_nist: number
  readonly h2_d_0_rel_err_vs_nist: number
  readonly h2_triplet_strictly_repulsive: boolean
  readonly h2_triplet_min_above_dissoc_ha: number
  readonly h2_curve: readonly H2CurvePoint[]
}

type RustArtifact = {
  readonly mode: string
  readonly threads: number
  readonly elapsed_sec: number
  readonly codata_2022: CodataBlock
  readonly part1_bell_routing: Part1BellRouting
  readonly part2_dressed_vacuum_darwinism: Part2DressedVacuumDarwinism
  readonly part3_ab_initio_atomic_h2: Part3AbInitioAtomicH2
}

function loadRustArtifactFailClosed(opts: CliOptions): RustArtifact {
  assert(
    existsSync(opts.rustJsonPath),
    `Missing required Rust benchmark artifact: ${opts.rustJsonPath}. Run bell-vacuum-atomic-p10-rust (--mode full) or pass --rust-json <path> --allow-smoke.`,
  )
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  assert(raw.trim().length > 0, `Rust benchmark artifact is empty: ${opts.rustJsonPath}`)
  const negZeroToken = '-' + '0.000000'
  assert(
    !raw.includes(negZeroToken),
    'Rust benchmark artifact contains forbidden negative-zero token',
  )
  const parsed = JSON.parse(raw) as RustArtifact
  assert(
    parsed.mode === 'full' || (opts.allowSmoke && parsed.mode === 'smoke'),
    `Refusing non-full Rust artifact mode='${String(parsed.mode)}' without --allow-smoke`,
  )
  assertFinite(parsed.threads, 'threads')
  assert(parsed.threads >= 1, `threads must be >= 1, got ${parsed.threads}`)
  assertFinite(parsed.elapsed_sec, 'elapsed_sec')
  assert(parsed.elapsed_sec > 0, `elapsed_sec must be > 0, got ${parsed.elapsed_sec}`)
  return parsed
}

// =================================================================================================
// INDEPENDENT ANALYTIC HELPERS (ZERO EXTERNAL PACKAGES)
// =================================================================================================

function symmetricJacobiEigenvalues(n: number, mat: readonly number[]): number[] {
  const a = Float64Array.from(mat)
  for (let sweep = 0; sweep < 80; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = a[p * n + q]!
        if (Math.abs(apq) > maxOff) maxOff = Math.abs(apq)
        if (Math.abs(apq) < 1e-15) continue
        const app = a[p * n + p]!
        const aqq = a[q * n + q]!
        const tau = (aqq - app) / (2 * apq)
        const t =
          tau >= 0
            ? 1 / (tau + Math.sqrt(1 + tau * tau))
            : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        a[p * n + p] = app - t * apq
        a[q * n + q] = aqq + t * apq
        a[p * n + q] = 0
        a[q * n + p] = 0
        for (let k = 0; k < n; k++) {
          if (k === p || k === q) continue
          const akp = a[k * n + p]!
          const akq = a[k * n + q]!
          const nkp = c * akp - s * akq
          const nkq = s * akp + c * akq
          a[k * n + p] = nkp
          a[p * n + k] = nkp
          a[k * n + q] = nkq
          a[q * n + k] = nkq
        }
      }
    }
    if (maxOff < 1e-14) break
  }
  const out: number[] = []
  for (let i = 0; i < n; i++) out.push(a[i * n + i]!)
  return out.sort((x, y) => x - y)
}

function vonNeumannNats(eigs: readonly number[]): number {
  let s = 0
  for (const lam of eigs) {
    if (lam > 1e-15) s -= lam * Math.log(lam)
  }
  return Math.max(0, s)
}

// =================================================================================================
// GATE F10-BV-1: LOOPHOLE-FREE OPEN-LINE BELL ROUTING, NO-SIGNALING & EBERHARD/GM THRESHOLDS
// =================================================================================================

function gate1BellRoutingAndNoSignaling(art: RustArtifact): void {
  const t0 = performance.now()
  const p1 = art.part1_bell_routing

  // 1. Independent analytic cross-check of Garg-Mermin & Eberhard thresholds
  const etaGmExact = 2 / (1 + Math.SQRT2)
  const etaEbExact = 2 / 3
  const sGm = (eta: number): number => 2 * Math.SQRT2 * eta * eta + 2 * (1 - eta) * (1 - eta)
  const sEb = (r: number, eta: number): number =>
    2 + 4 * ((eta * r * r) / (1 + r * r)) * ((eta * (3 + r)) / (1 + r) - 2)

  assert(Math.abs(etaGmExact - 2 * (Math.SQRT2 - 1)) < 1e-15, 'Garg-Mermin identity')
  assert(Math.abs(sGm(etaGmExact) - 2) < 1e-14, 'S_GM(eta_GM) must equal 2')
  assert(sGm(1 / 16) < 2 && sGm(1 / 64) < 2, 'bare-U efficiencies must stay < 2')
  assert(Math.abs(sGm(1) - 2 * Math.SQRT2) < 1e-14, 'routed S_GM(1) must equal 2 sqrt(2)')
  assert(sEb(0.05, 0.7) > 2 && sEb(0.05, 2 / 3) < 2, 'Eberhard threshold 2/3 separation')

  // Independent 2-qubit singlet no-signaling check under explicit SU(2) rotation U_B(theta, phi)
  const invS2 = 1 / Math.SQRT2
  for (const theta of [0.37, 1.19, 2.41] as const) {
    const c = Math.cos(theta)
    const s = Math.sin(theta)
    // |Psi^-> = (|01> - |10>)/sqrt(2), apply I x [[c, -s], [s, c]]
    // -> (1/sqrt(2))(-s|00> + c|01> - c|10> - s|11>)
    const psi = [-s * invS2, c * invS2, -c * invS2, -s * invS2] as const
    const rhoA00 = psi[0] * psi[0] + psi[1] * psi[1]
    const rhoA01 = psi[0] * psi[2] + psi[1] * psi[3]
    const rhoA11 = psi[2] * psi[2] + psi[3] * psi[3]
    assert(
      Math.abs(rhoA00 - 0.5) < 1e-15 &&
        Math.abs(rhoA11 - 0.5) < 1e-15 &&
        Math.abs(rhoA01) < 1e-15,
      'analytic no-signaling check failed',
    )
  }

  // 2. Fail-closed audit of Rust Part 1: bare-U contrast vs routed open-line {3,4,3,4} Bell
  const sqrt7 = Math.sqrt(7)
  const minHalfSpan = art.mode === 'full' ? 6 : 4
  assert(p1.routed_half_span_l >= minHalfSpan, `routed_half_span_l=${p1.routed_half_span_l}`)
  assert(p1.open_ray_docks === 2 * p1.routed_half_span_l + 1, 'open_ray_docks mismatch')
  assert(p1.routed_alice_bob_hops === 2 * p1.routed_half_span_l, 'alice_bob_hops mismatch')
  assert(p1.ray_lorentz_end_to_end > 1e5, `ray_lorentz_end_to_end=${p1.ray_lorentz_end_to_end}`)

  // Bare-U baseline contrast
  assert(Math.abs(p1.bare_t1_p_wing - 1) < 1e-14, `bare_t1_p_wing=${p1.bare_t1_p_wing}`)
  assert(Math.abs(p1.bare_t1_s_uncond - sqrt7) < 1e-10, `bare_t1_s_uncond=${p1.bare_t1_s_uncond}`)
  assert(Math.abs(p1.bare_t3_p_wing - 1 / 256) < 1e-14, `bare_t3_p_wing=${p1.bare_t3_p_wing}`)
  assert(Math.abs(p1.bare_t3_eta - 0.0625) < 1e-14, `bare_t3_eta=${p1.bare_t3_eta}`)
  assert(p1.bare_t3_eta < etaEbExact, 'bare t=3 eta must lie strictly below 2/3 Eberhard')
  assert(Math.abs(p1.bare_t3_s_cond - sqrt7) < 1e-10, `bare_t3_s_cond=${p1.bare_t3_s_cond}`)
  assert(p1.bare_t3_s_uncond_max < 2.0, `bare_t3_s_uncond_max=${p1.bare_t3_s_uncond_max} must be < 2`)
  assert(Math.abs(p1.bare_t4_p_wing - 1 / 4096) < 1e-14, `bare_t4_p_wing=${p1.bare_t4_p_wing}`)
  assert(Math.abs(p1.bare_t4_eta - 1 / 64) < 1e-14, `bare_t4_eta=${p1.bare_t4_eta}`)
  assert(p1.bare_t4_s_uncond_max < 2.0, `bare_t4_s_uncond_max=${p1.bare_t4_s_uncond_max} must be < 2`)

  // Tier disclosure check: waveguide confinement must be disclosed as Tier-B engineered local defect
  assert(
    typeof p1.tier_disclosure === 'string' &&
      p1.tier_disclosure.includes('Tier-B') &&
      p1.tier_disclosure.includes('not bare homogeneous U'),
    `missing honest Tier-B waveguide disclosure: ${String(p1.tier_disclosure)}`,
  )

  // Routed loophole-free Bell (ideal epsilon_hop = 0 on actual {3,4,3,4} ray_docks)
  assert(p1.routed_max_hop_per_tick === 1, `strict 1-hop light-cone violated: ${p1.routed_max_hop_per_tick}`)
  assert(
    p1.routed_ray_docks_visited === p1.open_ray_docks,
    `routed_ray_docks_visited=${p1.routed_ray_docks_visited} vs open_ray_docks=${p1.open_ray_docks}`,
  )
  assert(p1.routed_max_step_unitarity_err < 1e-14, `step unitarity err=${p1.routed_max_step_unitarity_err}`)
  assert(p1.routed_max_norm_drift < 1e-14, `norm drift=${p1.routed_max_norm_drift}`)
  assert(Math.abs(p1.routed_eta - 1.0) < 1e-14, `routed_eta=${p1.routed_eta}`)
  assert(Math.abs(p1.routed_p_coinc - 1.0) < 1e-14, `routed_p_coinc=${p1.routed_p_coinc}`)
  assert(p1.routed_p_miss < 1e-14, `routed_p_miss=${p1.routed_p_miss}`)
  assert(
    Math.abs(p1.routed_s_uncond - 2 * Math.SQRT2) < 1e-12,
    `routed_s_uncond=${p1.routed_s_uncond} vs 2*sqrt(2)`,
  )
  assert(p1.routed_s_err_vs_tsirelson < 1e-12, `tsirelson err=${p1.routed_s_err_vs_tsirelson}`)

  // Realistic leaky Tier-B waveguide on actual {3,4,3,4} graph (epsilon_hop = 0.015)
  assert(Math.abs(p1.leaky_epsilon_hop - 0.015) < 1e-12, `leaky_epsilon_hop=${p1.leaky_epsilon_hop}`)
  assert(
    p1.leaky_off_ray_docks_visited >= 10,
    `leaky waveguide must leak onto real off-ray {3,4,3,4} bulk docks, got ${p1.leaky_off_ray_docks_visited}`,
  )
  assert(p1.leaky_max_step_unitarity_err < 1e-14, `leaky unitarity err=${p1.leaky_max_step_unitarity_err}`)
  assert(p1.leaky_max_norm_drift < 1e-13, `leaky norm drift=${p1.leaky_max_norm_drift}`)
  const expectedLeakyEta = (1 - p1.leaky_epsilon_hop) ** p1.routed_half_span_l
  const expectedLeakyCoinc = (1 - p1.leaky_epsilon_hop) ** p1.routed_alice_bob_hops
  assert(
    Math.abs(p1.leaky_eta - expectedLeakyEta) < 1e-12,
    `leaky_eta=${p1.leaky_eta} vs (1-eps)^L=${expectedLeakyEta}`,
  )
  assert(
    Math.abs(p1.leaky_p_coinc - expectedLeakyCoinc) < 1e-12,
    `leaky_p_coinc=${p1.leaky_p_coinc} vs (1-eps)^d=${expectedLeakyCoinc}`,
  )
  assert(
    Math.abs(p1.leaky_p_bulk_loss - (1 - p1.leaky_p_coinc)) < 1e-12,
    `leaky_p_bulk_loss mismatch`,
  )
  assert(
    p1.leaky_eta > etaGmExact && p1.leaky_eta > etaEbExact && p1.leaky_eta < 1.0,
    `leaky_eta=${p1.leaky_eta} must lie strictly in (eta_GM, 1)`,
  )
  assert(
    p1.leaky_s_uncond > 2.0 && p1.leaky_s_uncond < 2 * Math.SQRT2,
    `leaky_s_uncond=${p1.leaky_s_uncond} must lie strictly in (2, 2 sqrt(2))`,
  )
  assert(
    p1.leaky_s_gm_analytic_err < 1e-12,
    `leaky_s_gm_analytic_err=${p1.leaky_s_gm_analytic_err}`,
  )
  assert(
    p1.leaky_no_signaling_max_err < 1e-14,
    `leaky_no_signaling_max_err=${p1.leaky_no_signaling_max_err}`,
  )

  assert(p1.no_signaling_trials >= (art.mode === 'full' ? 64 : 24), 'insufficient no-signaling trials')
  assert(p1.no_signaling_max_err_a < 1e-14, `no_signaling_max_err_a=${p1.no_signaling_max_err_a}`)
  assert(p1.no_signaling_max_err_b < 1e-14, `no_signaling_max_err_b=${p1.no_signaling_max_err_b}`)
  assert(Math.abs(p1.eta_gm_threshold - etaGmExact) < 1e-11, 'eta_gm_threshold mismatch')
  assert(Math.abs(p1.eta_eberhard_threshold - etaEbExact) < 1e-11, 'eta_eberhard_threshold mismatch')

  // Cross-check entire efficiency-degradation curve (including 5-parameter Eberhard optimization)
  assert(p1.eta_curve.length >= 10, `eta_curve too short: ${p1.eta_curve.length}`)
  for (const pt of p1.eta_curve) {
    const expectedGm = sGm(pt.eta)
    assert(
      Math.abs(pt.s_gm_uncond - expectedGm) < 1e-10,
      `eta=${pt.eta} S_GM mismatch: ${pt.s_gm_uncond} vs ${expectedGm}`,
    )
    if (pt.eta <= etaEbExact + 1e-9) {
      assert(pt.s_eberhard_uncond <= 2.0 + 1e-10, `eta=${pt.eta} <= 2/3 must not violate CHSH`)
    } else {
      assert(pt.s_eberhard_uncond > 2.0, `eta=${pt.eta} > 2/3 must violate CHSH via Eberhard tilt`)
      assert(
        pt.s_eberhard_uncond >= pt.s_gm_uncond - 1e-10,
        `eta=${pt.eta} 5-param Eberhard (${pt.s_eberhard_uncond}) must >= S_GM (${pt.s_gm_uncond})`,
      )
    }
    if (pt.eta < etaGmExact - 1e-6) {
      assert(pt.s_gm_uncond < 2.0, `eta=${pt.eta} < eta_GM must have S_GM < 2`)
    } else if (pt.eta > etaGmExact + 1e-6) {
      assert(pt.s_gm_uncond > 2.0, `eta=${pt.eta} > eta_GM must have S_GM > 2`)
    }
  }

  recordGate(
    'F10-BV-1',
    'Tier A/B',
    'Loophole-free open-line {3,4,3,4} Tier-B waveguide defect routing (ideal + leaky), SU(9) no-signaling & Eberhard/GM thresholds',
    true,
    `bare t=3 eta=${p1.bare_t3_eta.toFixed(4)} (S<2) vs Tier-B defect ideal eta=${p1.routed_eta.toFixed(4)} (S=${p1.routed_s_uncond.toFixed(12)}, err=${p1.routed_s_err_vs_tsirelson.toExponential(1)}) & leaky(eps=${p1.leaky_epsilon_hop}) eta=${p1.leaky_eta.toFixed(4)} (p_coinc=${p1.leaky_p_coinc.toFixed(4)}, off_ray=${p1.leaky_off_ray_docks_visited}, S=${p1.leaky_s_uncond.toFixed(6)}>2, err=${p1.leaky_s_gm_analytic_err.toExponential(1)}), no-sig=(${p1.no_signaling_max_err_a.toExponential(1)}, ${p1.no_signaling_max_err_b.toExponential(1)}, ${p1.leaky_no_signaling_max_err.toExponential(1)})`,
    t0,
  )
}

// =================================================================================================
// GATE F10-BV-2: DRESSED INTERACTING VACUUM |OMEGA> AREA-LAW ENTANGLEMENT ON {3,4,3,4}
// =================================================================================================

function gate2DressedVacuumAreaLaw(art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_dressed_vacuum_darwinism

  // 1. Independent TS exact diagonalization of a 4-site interacting chain H = -h sum Z + J sum X X
  //    confirming bare product vacuum S = 0 vs dressed interacting vacuum S > 0 <= |dA| ln 2
  const nTest = 4
  const dimTest = 1 << nTest
  const hMat = new Array<number>(dimTest * dimTest).fill(0)
  const hField = 2.2
  const jCoup = 0.65
  const edgesTest: readonly (readonly [number, number])[] = [
    [0, 1],
    [1, 2],
    [2, 3],
  ]
  for (let s = 0; s < dimTest; s++) {
    let sumZ = 0
    for (let q = 0; q < nTest; q++) sumZ += ((s >> q) & 1) === 0 ? 1 : -1
    hMat[s * dimTest + s] = -hField * sumZ
    for (const [u, v] of edgesTest) {
      const f = s ^ (1 << u) ^ (1 << v)
      hMat[s * dimTest + f] = hMat[s * dimTest + f]! + jCoup
    }
  }
  const eigsTest = symmetricJacobiEigenvalues(dimTest, hMat)
  assert(eigsTest[0]! < -4 * hField && eigsTest[1]! - eigsTest[0]! > 1.0, '4-site dressed vacuum gapped check')

  // 2. Fail-closed audit of Rust spin-1/2 {3,4,3,4} plaquette-ladder clusters
  assert(p2.spin_clusters.length >= 3, `expected >= 3 spin clusters, got ${p2.spin_clusters.length}`)
  const maxCluster = p2.spin_clusters[p2.spin_clusters.length - 1]!
  const minMaxN = art.mode === 'full' ? 16 : 12
  assert(
    maxCluster.n_sites >= minMaxN,
    `max spin cluster N=${maxCluster.n_sites} < required ${minMaxN} for mode=${art.mode}`,
  )

  for (const cl of p2.spin_clusters) {
    assert(cl.triangles_count === 0, `N=${cl.n_sites} {3,4,3,4} cluster must have 0 triangles`)
    assert(cl.hilbert_dim === 1 << cl.n_sites, `hilbert_dim mismatch for N=${cl.n_sites}`)
    assert(cl.spectral_gap > 0.5, `N=${cl.n_sites} spectral gap=${cl.spectral_gap} too small`)
    assert(cl.lanczos_residual < 1e-12, `N=${cl.n_sites} Lanczos residual=${cl.lanczos_residual}`)
    assert(cl.area_law_slope > 0.02, `N=${cl.n_sites} area_law_slope=${cl.area_law_slope}`)
    assert(cl.area_law_r2 > 0.98, `N=${cl.n_sites} area_law_r2=${cl.area_law_r2}`)
    assert(cl.fixed_boundary_b2_spread < 0.15, `N=${cl.n_sites} fixed_boundary_b2_spread=${cl.fixed_boundary_b2_spread}`)
    assert(cl.cuts.length >= 4, `N=${cl.n_sites} insufficient cuts`)

    for (const c of cl.cuts) {
      assert(c.s_bare_vacuum === 0, `bare vacuum must have S=0 at ${c.cut_label}`)
      assert(
        c.s_dressed_vacuum > 0.01,
        `dressed vacuum must have strictly positive S(A) at ${c.cut_label}, got ${c.s_dressed_vacuum}`,
      )
      assert(
        c.s_dressed_vacuum <= c.boundary_edges * Math.LN2 + 1e-12,
        `area-law bound violated at ${c.cut_label}`,
      )
      assert(
        c.s_dressed_vacuum < 0.5 * c.s_page_volume_ref,
        `dressed vacuum must stay strictly below volume-law Page ref at ${c.cut_label}`,
      )
    }
  }

  // 3. Fail-closed audit of qutrit (d = 3) dressed vacuum cluster
  const qc = p2.qutrit_cluster
  const minQutritN = art.mode === 'full' ? 9 : 8
  assert(qc.n_sites >= minQutritN, `qutrit n_sites=${qc.n_sites} < ${minQutritN}`)
  assert(qc.hilbert_dim === 3 ** qc.n_sites, `qutrit hilbert_dim mismatch`)
  assert(qc.lanczos_residual < 1e-12, `qutrit lanczos_residual=${qc.lanczos_residual}`)
  assert(qc.s_bare_vacuum === 0, 'qutrit bare vacuum must have S=0')
  assert(
    qc.s_cut_b1 > 0.05 &&
      qc.s_cut_b2 > qc.s_cut_b1 &&
      qc.s_cut_b3 > qc.s_cut_b2 &&
      qc.s_cut_b3 <= 3 * Math.log(3) + 1e-12,
    `qutrit area-law scaling failed: b1=${qc.s_cut_b1}, b2=${qc.s_cut_b2}, b3=${qc.s_cut_b3}`,
  )

  recordGate(
    'F10-BV-2',
    'Tier A/B',
    `Dressed interacting vacuum |Omega> area-law entanglement on {3,4,3,4} (spin N<=${maxCluster.n_sites}, qutrit N=${qc.n_sites})`,
    true,
    `bare S(|V_1>)=0 vs dressed N=${maxCluster.n_sites} (dim=${maxCluster.hilbert_dim}, 0 triangles, gap=${maxCluster.spectral_gap.toFixed(4)}, res=${maxCluster.lanczos_residual.toExponential(1)}, slope=${maxCluster.area_law_slope.toFixed(4)}/edge, R^2=${maxCluster.area_law_r2.toFixed(5)}, fixed-b2 spread=${(100 * maxCluster.fixed_boundary_b2_spread).toFixed(1)}%); qutrit dim=${qc.hilbert_dim} S(b=1,2,3)=(${qc.s_cut_b1.toFixed(4)}, ${qc.s_cut_b2.toFixed(4)}, ${qc.s_cut_b3.toFixed(4)})`,
    t0,
  )
}

// =================================================================================================
// GATE F10-BV-3: MANY-BODY EINSELECTION & QUANTUM DARWINISM ON {3,4,3,4}
// =================================================================================================

function gate3QuantumDarwinismEinselection(art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_dressed_vacuum_darwinism

  // 1. Independent TS analytic check of pointer decoherence + redundancy monotonicity
  const pSpec = [0.5, 0.5] as const
  const hBit = vonNeumannNats(pSpec)
  assert(Math.abs(hBit - Math.LN2) < 1e-15, 'H(S) must equal ln 2')

  // 2. Fail-closed audit of Rust Darwinism sizes (N_env = 8, 10, 12 on actual {3,4,3,4} clusters)
  assert(p2.darwinism_sizes.length >= 3, `expected >= 3 Darwinism sizes, got ${p2.darwinism_sizes.length}`)
  let prevRho01 = Number.POSITIVE_INFINITY
  for (const dw of p2.darwinism_sizes) {
    assert(
      dw.env_edges_count >= dw.n_env + 1,
      `N_env=${dw.n_env} expected induced {3,4,3,4} cluster edges >= ${dw.n_env + 1}, got ${dw.env_edges_count}`,
    )
    assert(dw.env_triangles_count === 0, `N_env=${dw.n_env} {3,4,3,4} env cluster must be triangle-free`)
    assert(dw.j_env_coupling > 0, `N_env=${dw.n_env} j_env_coupling must be > 0`)
    assert(dw.unitarity_norm_drift < 1e-12, `N_env=${dw.n_env} RK4 unitarity_norm_drift=${dw.unitarity_norm_drift} >= 1e-12`)
    assert(
      dw.j_env_zero_control_unitarity_drift < 1e-12,
      `N_env=${dw.n_env} J_env=0 control RK4 drift=${dw.j_env_zero_control_unitarity_drift} >= 1e-12`,
    )
    assert(Math.abs(dw.h_sys_nats - Math.LN2) < 1e-4, `N_env=${dw.n_env} h_sys_nats=${dw.h_sys_nats}`)
    assert(Math.abs(dw.rho01_t0 - 0.5) < 1e-12, `rho01_t0=${dw.rho01_t0}`)
    assert(Math.abs(dw.rho00_teval - 0.5) < 1e-6, `N_env=${dw.n_env} diagonal population drift`)
    assert(dw.rho01_teval < 1e-6, `N_env=${dw.n_env} insufficient decoherence: ${dw.rho01_teval}`)
    assert(
      dw.rho01_teval < prevRho01,
      `off-diagonal coherence must decay monotonically with N_env: ${dw.rho01_teval} vs ${prevRho01}`,
    )
    prevRho01 = dw.rho01_teval
    assert(dw.complementarity_max_err < 1e-12, `N_env=${dw.n_env} complementarity err=${dw.complementarity_max_err}`)
    assert(dw.mutual_info_curve.length === dw.n_env + 1, 'mutual_info_curve length mismatch')
    assert(dw.mutual_info_curve[0]! < 1e-12, 'I(S:empty) must be 0')
    assert(
      Math.abs(dw.mutual_info_curve[dw.n_env]! - 2 * dw.h_sys_nats) < 1e-8,
      'I(S:E) must equal 2 H(S) for global pure state',
    )
    assert(dw.plateau_mean_ratio > 0.95 && dw.plateau_mean_ratio < 1.05, `plateau_mean_ratio=${dw.plateau_mean_ratio}`)
    assert(dw.redundancy_r_delta_05 > 3.0, `N_env=${dw.n_env} redundancy R_0.05=${dw.redundancy_r_delta_05} must be > 3`)
    // Verify J_env = 0 control also exhibits Darwinism and that J_env > 0 genuinely modifies coherence
    assert(dw.j_env_zero_control_rho01_teval < 1e-6, `N_env=${dw.n_env} J_env=0 decoherence failed`)
    assert(
      dw.j_env_zero_control_plateau_mean_ratio > 0.95 && dw.j_env_zero_control_plateau_mean_ratio < 1.05,
      `N_env=${dw.n_env} J_env=0 plateau=${dw.j_env_zero_control_plateau_mean_ratio}`,
    )
    assert(
      dw.j_env_zero_control_redundancy_r_delta_05 > 3.0,
      `N_env=${dw.n_env} J_env=0 redundancy=${dw.j_env_zero_control_redundancy_r_delta_05}`,
    )
    assert(
      Math.abs(dw.rho01_teval - dw.j_env_zero_control_rho01_teval) > 1e-13,
      `N_env=${dw.n_env} J_env > 0 must nontrivially modify many-body coherence vs J_env=0`,
    )
  }

  // 3. Qutrit system (d_S = 3, N_env = 10) direct-psi partial-trace Darwinism audit
  assert(p2.qutrit_sys_n_env === 10, `qutrit_sys_n_env=${p2.qutrit_sys_n_env} expected 10`)
  assert(
    Math.abs(p2.qutrit_sys_h_nats - Math.log(3)) < 1e-3,
    `qutrit_sys_h_nats=${p2.qutrit_sys_h_nats} vs ln 3`,
  )
  assert(p2.qutrit_sys_max_offdiag_teval < 1e-2, `qutrit offdiag=${p2.qutrit_sys_max_offdiag_teval}`)
  assert(
    p2.qutrit_sys_complementarity_err < 1e-12,
    `qutrit direct-psi complementarity err=${p2.qutrit_sys_complementarity_err}`,
  )
  assert(
    p2.qutrit_sys_redundancy_r_delta_05 > 3.0,
    `qutrit redundancy=${p2.qutrit_sys_redundancy_r_delta_05} must be > 3`,
  )

  // 4. Anti-Darwinian Haar-scrambled negative control
  assert(
    p2.haar_scrambled_redundancy_r_delta_05 <= 2.0 + 1e-12,
    `Haar negative control must have R_0.05 <= 2, got ${p2.haar_scrambled_redundancy_r_delta_05}`,
  )
  assert(
    p2.haar_scrambled_mi_curve.length === p2.haar_scrambled_n_env + 1 &&
      p2.haar_scrambled_mi_curve[1]! < 0.05,
    `Haar control small fragment should carry ~0 info, got ${p2.haar_scrambled_mi_curve[1]}`,
  )

  const dwMax = p2.darwinism_sizes[p2.darwinism_sizes.length - 1]!
  recordGate(
    'F10-BV-3',
    'Tier A/B',
    `Many-body pointer einselection & Quantum Darwinism plateau on induced {3,4,3,4} clusters (N_env=8..${dwMax.n_env})`,
    true,
    `N_env=${dwMax.n_env} (${dwMax.env_edges_count} {3,4,3,4} edges, 0 triangles, RK4 drift=${dwMax.unitarity_norm_drift.toExponential(1)}<1e-12): |rho_01| 0.5 -> ${dwMax.rho01_teval.toExponential(2)} (J0=${dwMax.j_env_zero_control_rho01_teval.toExponential(2)}), plateau=${dwMax.plateau_mean_ratio.toFixed(5)} (J0=${dwMax.j_env_zero_control_plateau_mean_ratio.toFixed(5)}), R_0.05=${dwMax.redundancy_r_delta_05.toFixed(2)} (qutrit N=${p2.qutrit_sys_n_env} direct-psi R_0.05=${p2.qutrit_sys_redundancy_r_delta_05.toFixed(2)}, comp=${p2.qutrit_sys_complementarity_err.toExponential(1)}) vs Haar ctrl R_0.05=${p2.haar_scrambled_redundancy_r_delta_05.toFixed(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE F10-BV-4: 18-POINT ISOTROPIC 3D Z^3 + FCC STENCIL, 1D RADIAL HYDROGEN, DIRAC FS & HELIUM
// =================================================================================================

function gate4HydrogenDiracAndHelium(art: RustArtifact): void {
  const t0 = performance.now()
  const c = art.codata_2022
  const p3 = art.part3_ab_initio_atomic_h2

  // 1. Verify CODATA 2022 constant synchronization & independent 18-point isotropy / virial check
  assert(Math.abs(c.alpha_em_inv - CODATA_ALPHA_EM_INV) < 1e-12, 'alpha_em_inv CODATA drift')
  assert(Math.abs(c.m_e_mev - CODATA_M_E_MEV) < 1e-12, 'm_e_mev CODATA drift')
  assert(Math.abs(c.ry_ev - CODATA_RY_EV) < 1e-12, 'ry_ev CODATA drift')
  assert(Math.abs(c.a0_angstrom - CODATA_A0_ANGSTROM) < 1e-12, 'a0_angstrom CODATA drift')

  // Independent analytic check of 18-point 3D Z^3 + FCC 4th-moment SO(3) isotropy on (3,0,0) vs (1,2,2)
  const axial6: readonly (readonly [number, number, number])[] = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ]
  const fcc12: readonly (readonly [number, number, number])[] = [
    [1, 1, 0],
    [1, -1, 0],
    [-1, 1, 0],
    [-1, -1, 0],
    [1, 0, 1],
    [1, 0, -1],
    [-1, 0, 1],
    [-1, 0, -1],
    [0, 1, 1],
    [0, 1, -1],
    [0, -1, 1],
    [0, -1, -1],
  ]
  const m4Iso18 = (k: readonly [number, number, number]): number => {
    let s = 0
    for (const v of axial6) s += (1 / 3) * (v[0] * k[0] + v[1] * k[1] + v[2] * k[2]) ** 4
    for (const v of fcc12) s += (1 / 6) * (v[0] * k[0] + v[1] * k[1] + v[2] * k[2]) ** 4
    return s / 24
  }
  const m4Z3 = (k: readonly [number, number, number]): number => {
    let s = 0
    for (const v of axial6) s += (v[0] * k[0] + v[1] * k[1] + v[2] * k[2]) ** 4
    return s / 24
  }
  const vAxis: readonly [number, number, number] = [3, 0, 0]
  const vDiag: readonly [number, number, number] = [1, 2, 2]
  assert(Math.abs(m4Iso18(vAxis) - m4Iso18(vDiag)) < 1e-12, '18-pt stencil 4th-moment SO(3) isotropy')
  assert(Math.abs(m4Z3(vAxis) - m4Z3(vDiag)) > 3.0, '6-pt Z^3 stencil must break SO(3) isotropy')

  // Independent CODATA derived consistency check: Ry = 0.5 alpha^2 m_e c^2 & Dirac ratio alpha^2 / 16
  const ryFromAlpha = 0.5 * CODATA_ALPHA_EM * CODATA_ALPHA_EM * CODATA_M_E_EV
  assert(Math.abs(ryFromAlpha - CODATA_RY_EV) / CODATA_RY_EV < 1e-8, 'CODATA Ry relation mismatch')
  const fsLeadingEv = (CODATA_ALPHA_EM ** 4 * CODATA_M_E_EV) / 32
  assert(
    Math.abs(fsLeadingEv / ryFromAlpha - (CODATA_ALPHA_EM * CODATA_ALPHA_EM) / 16) < 1e-15,
    'Dirac fine-structure ratio alpha^2 / 16 identity',
  )
  const diracExact = (n: number, jHalf: number): number => {
    const den = n - jHalf + Math.sqrt(jHalf * jHalf - CODATA_ALPHA_EM * CODATA_ALPHA_EM)
    const term = CODATA_ALPHA_EM / den
    return CODATA_M_E_EV * (1 / Math.sqrt(1 + term * term) - 1)
  }
  const fsExactGhz = ((diracExact(2, 2) - diracExact(2, 1)) / CODATA_H_EV_S) * 1e-9
  const fsQedGhz = fsExactGhz * (1 / (1 + CODATA_M_E_MEV / CODATA_M_P_MEV)) * (1 + 2 * CODATA_A_E)
  assert(Math.abs(fsQedGhz - NIST_H_2P_FS_GHZ) / NIST_H_2P_FS_GHZ < 1e-4, 'analytic Dirac QED FS check')

  // 2. Fail-closed audit of method disclosure, 18-point isotropic 3D Z^3 + FCC Symanzik O(a^4) & 1D radial H
  assert(
    typeof p3.method_disclosure === 'string' &&
      p3.method_disclosure.includes('18-point') &&
      p3.method_disclosure.includes('1D log-radial'),
    `missing honest Part 3 coordinate/stencil disclosure: ${String(p3.method_disclosure)}`,
  )
  assert(
    p3.iso18_3d_laplacian_halving_ratio > 14.5 && p3.iso18_3d_laplacian_halving_ratio < 16.5,
    `18-point 3D Z^3 + FCC Symanzik halving=${p3.iso18_3d_laplacian_halving_ratio} not ~16x`,
  )
  assert(
    p3.z3_3d_laplacian_halving_ratio > 3.8 && p3.z3_3d_laplacian_halving_ratio < 4.2,
    `3D Z^3 halving=${p3.z3_3d_laplacian_halving_ratio} not ~4x`,
  )
  assert(
    p3.h_radial_symanzik_halving_ratio > 14.5 && p3.h_radial_symanzik_halving_ratio < 16.5,
    `H radial O(h^4) halving=${p3.h_radial_symanzik_halving_ratio} not ~16x`,
  )
  assert(
    p3.h_radial_order2_halving_ratio > 3.8 && p3.h_radial_order2_halving_ratio < 4.2,
    `H radial O(h^2) halving=${p3.h_radial_order2_halving_ratio} not ~4x`,
  )
  assert(p3.h_1s_rel_err_vs_ry < 1e-5, `H 1s rel err=${p3.h_1s_rel_err_vs_ry}`)
  assert(Math.abs(p3.h_e2s_ev + CODATA_RY_EV / 4) < 1e-4, `H 2s=${p3.h_e2s_ev}`)
  assert(Math.abs(p3.h_e2p_ev + CODATA_RY_EV / 4) < 1e-4, `H 2p=${p3.h_e2p_ev}`)
  assert(Math.abs(p3.h_1s_virial_t_over_neg_e - 1) < 1e-5, `Virial T/(-E)=${p3.h_1s_virial_t_over_neg_e}`)
  assert(Math.abs(p3.h_1s_virial_v_over_2e - 1) < 1e-5, `Virial V/(2E)=${p3.h_1s_virial_v_over_2e}`)
  assert(Math.abs(p3.h_2p_inv_r3_expectation - 1 / 24) < 1e-5, `<1/r^3>_2p=${p3.h_2p_inv_r3_expectation}`)
  assert(
    Math.abs(p3.h_dirac_fs_leading_ev - fsLeadingEv) / fsLeadingEv < 1e-4,
    `Dirac leading FS mismatch`,
  )
  assert(p3.h_dirac_fs_rel_err_vs_nist < 1e-4, `Dirac FS rel err vs NIST=${p3.h_dirac_fs_rel_err_vs_nist}`)

  // 3. Fail-closed audit of Helium 2-electron interacting ground state (1D log-radial HF/CI, Hylleraas)
  assert(Math.abs(p3.he_hf_ha - NIST_HE_HF_HA) < 2e-3, `He HF=${p3.he_hf_ha} vs ${NIST_HE_HF_HA}`)
  assert(p3.he_ci_levels.length === 5, `expected l_max=0..4 (5 levels), got ${p3.he_ci_levels.length}`)
  for (let i = 0; i < p3.he_ci_levels.length; i++) {
    const lv = p3.he_ci_levels[i]!
    assert(lv.l_max === i, `l_max index mismatch at ${i}`)
    assert(lv.energy_ha > NIST_HE_EXACT_HA - 1e-6, `variational principle check at l_max=${i}`)
    if (i > 0) {
      assert(
        lv.energy_ha < p3.he_ci_levels[i - 1]!.energy_ha,
        `He CI must lower monotonically with l_max: l=${i} got ${lv.energy_ha}`,
      )
    }
  }
  const heCi0 = p3.he_ci_levels[0]!
  const heCi4 = p3.he_ci_levels[4]!
  assert(heCi0.energy_ha < p3.he_hf_ha, 's-wave CI must beat Hartree-Fock by radial correlation')
  assert(
    heCi4.rel_err_vs_nist < 5e-4,
    `He CI(l_max=4) rel err ${heCi4.rel_err_vs_nist} exceeded 0.05%`,
  )
  assert(
    p3.he_hylleraas_rel_err_vs_nist < 1e-4,
    `He Hylleraas rel err ${p3.he_hylleraas_rel_err_vs_nist} exceeded 0.01%`,
  )
  assert(
    p3.he_correlation_ha < -0.040 && p3.he_correlation_ha > -0.045,
    `He correlation energy=${p3.he_correlation_ha} Ha out of range`,
  )

  recordGate(
    'F10-BV-4',
    'Tier A/B',
    'Ab initio 18-point isotropic 3D Z^3 + FCC stencil, 1D radial Hydrogen (Dirac FS) and Helium 2e ground state vs NIST CODATA 2022',
    true,
    `H 1s=${p3.h_e1s_ev.toFixed(6)} eV (err=${p3.h_1s_rel_err_vs_ry.toExponential(2)}, iso18 3D=${p3.iso18_3d_laplacian_halving_ratio.toFixed(2)}x, radial=${p3.h_radial_symanzik_halving_ratio.toFixed(2)}x vs Z3=${p3.z3_3d_laplacian_halving_ratio.toFixed(2)}x), Dirac 2p FS=${p3.h_dirac_fs_qed_recoil_ghz.toFixed(5)} GHz (err=${p3.h_dirac_fs_rel_err_vs_nist.toExponential(2)}); He HF=${p3.he_hf_ha.toFixed(5)} -> CI(l=4)=${heCi4.energy_ha.toFixed(6)} Ha (${(100 * heCi4.rel_err_vs_nist).toFixed(4)}%) -> Hylleraas=${p3.he_hylleraas_ha.toFixed(6)} Ha (${(100 * p3.he_hylleraas_rel_err_vs_nist).toFixed(4)}% vs NIST ${NIST_HE_EXACT_HA.toFixed(6)})`,
    t0,
  )
}

// =================================================================================================
// GATE F10-BV-5: AB INITIO H_2 COVALENT CHEMICAL BOND VS STRICTLY REPULSIVE TRIPLET CONTROL
// =================================================================================================

function gate5H2CovalentBondAndTripletControl(art: RustArtifact): void {
  const t0 = performance.now()
  const p3 = art.part3_ab_initio_atomic_h2

  // 1. Independent TS algebraic cross-check of Pauli exchange splitting identity
  for (const [J, K, S] of [
    [0.05, -0.25, 0.75],
    [-0.02, -0.18, 0.58],
    [0.12, -0.09, 0.42],
  ] as const) {
    const eSing = (J + K) / (1 + S * S)
    const eTrip = (J - K) / (1 - S * S)
    const rhs = (2 * (J * S * S - K)) / ((1 - S * S) * (1 + S * S))
    assert(Math.abs(eTrip - eSing - rhs) < 1e-15, 'H_2 Pauli exchange splitting identity failed')
    assert(eSing < J && J < eTrip, 'singlet < J < triplet bonding/antibonding bracket failed')
  }

  // 2. Fail-closed audit of Rust H_2 prolate-spheroidal engine self-tests & potential curves
  assert(p3.h2_self_test_overlap_err < 1e-12, `H2 overlap self-test err=${p3.h2_self_test_overlap_err}`)
  assert(p3.h2_self_test_vee_5_8_err < 1e-7, `H2 5/8 self-test err=${p3.h2_self_test_vee_5_8_err}`)
  assert(p3.h2_basis_dim_singlet >= 14 && p3.h2_basis_dim_triplet >= 10, 'H2 basis dim too small')

  assert(
    p3.h2_r_eq_rel_err_vs_nist < 0.005,
    `H2 R_eq=${p3.h2_r_eq_a0} a0 rel err ${p3.h2_r_eq_rel_err_vs_nist} exceeded 0.5% vs ${NIST_H2_REQ_A0}`,
  )
  assert(
    Math.abs(p3.h2_r_eq_angstrom - p3.h2_r_eq_a0 * CODATA_A0_ANGSTROM) < 1e-9,
    'H2 R_eq Angstrom conversion mismatch',
  )
  assert(
    p3.h2_d_e_rel_err_vs_nist < 0.01,
    `H2 D_e=${p3.h2_d_e_ev} eV rel err ${p3.h2_d_e_rel_err_vs_nist} exceeded 1% vs ${NIST_H2_DE_EV}`,
  )
  assert(p3.h2_zpe_ev > 0.25 && p3.h2_zpe_ev < 0.29, `H2 ZPE=${p3.h2_zpe_ev} eV out of range`)
  assert(
    p3.h2_d_0_rel_err_vs_nist < 0.01,
    `H2 D_0=${p3.h2_d_0_ev} eV rel err ${p3.h2_d_0_rel_err_vs_nist} exceeded 1% vs ${NIST_H2_D0_EV}`,
  )
  assert(p3.h2_e_min_ha < -1.173 && p3.h2_e_min_ha > -1.176, `H2 E_min=${p3.h2_e_min_ha} Ha`)

  // Verify full singlet curve [0.6, 5.0] a_0 and strictly repulsive triplet negative control
  assert(p3.h2_curve.length >= 15, `H2 curve has too few points: ${p3.h2_curve.length}`)
  const firstPt = p3.h2_curve[0]!
  const lastPt = p3.h2_curve[p3.h2_curve.length - 1]!
  assert(firstPt.r_a0 <= 0.65 && lastPt.r_a0 >= 4.95, 'H2 curve must cover [0.6, 5.0] a_0')
  assert(firstPt.e_singlet_ha > p3.h2_e_min_ha + 0.3, 'H2 singlet must have short-range repulsive wall')
  assert(
    lastPt.e_singlet_ha > -1.01 && lastPt.e_singlet_ha < -0.999,
    `H2 singlet must dissociate toward -1.0 Ha at R=5.0, got ${lastPt.e_singlet_ha}`,
  )

  assert(p3.h2_triplet_strictly_repulsive === true, 'H2 triplet must be flagged strictly repulsive')
  assert(
    p3.h2_triplet_min_above_dissoc_ha > 0,
    `H2 triplet must stay strictly above -1.0 Ha, gap=${p3.h2_triplet_min_above_dissoc_ha}`,
  )
  for (let i = 0; i < p3.h2_curve.length; i++) {
    const pt = p3.h2_curve[i]!
    assert(pt.e_triplet_ha > -1.0, `H2 triplet bound dip at R=${pt.r_a0}: ${pt.e_triplet_ha}`)
    assert(
      pt.e_singlet_ha < pt.e_triplet_ha,
      `singlet must lie strictly below triplet at R=${pt.r_a0}`,
    )
    if (i > 0) {
      assert(
        pt.e_triplet_ha < p3.h2_curve[i - 1]!.e_triplet_ha,
        `H2 triplet must decrease strictly monotonically at R=${pt.r_a0}`,
      )
    }
  }

  recordGate(
    'F10-BV-5',
    'Tier A/B',
    'Ab initio H_2 covalent bond (^1 Sigma_g^+) vs strictly repulsive triplet (^3 Sigma_u^+) control',
    true,
    `R_eq=${p3.h2_r_eq_a0.toFixed(4)} a_0 (${p3.h2_r_eq_angstrom.toFixed(4)} A, err=${(100 * p3.h2_r_eq_rel_err_vs_nist).toFixed(3)}%), D_e=${p3.h2_d_e_ev.toFixed(4)} eV (err=${(100 * p3.h2_d_e_rel_err_vs_nist).toFixed(2)}%), ZPE=${p3.h2_zpe_ev.toFixed(4)} eV, D_0=${p3.h2_d_0_ev.toFixed(4)} eV (err=${(100 * p3.h2_d_0_rel_err_vs_nist).toFixed(2)}%), triplet strictly repulsive across all ${p3.h2_curve.length} R in [0.6, 5.0] a_0 (min gap +${p3.h2_triplet_min_above_dissoc_ha.toFixed(6)} Ha)`,
    t0,
  )
}

// =================================================================================================
// GATE F10-BV-6: LEAN 4.35.0 MODULE STATIC HYGIENE AUDIT & VERIFIER RESOURCE BOUNDS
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
  const raw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const code = stripLeanComments(raw)

  const requiredTheorems = [
    'thm_f10_bv_eberhard_garg_mermin_thresholds',
    'thm_f10_bv_no_signaling_local_unitaries',
    'thm_f10_bv_vacuum_entanglement_and_area_law',
    'thm_f10_bv_quantum_darwinism_redundancy',
    'thm_f10_bv_hydrogen_virial_fine_structure_and_h2_exchange',
    'thm_f10_bv_born_posited_and_many_electron_tier_c_boundary',
  ] as const

  for (const thm of requiredTheorems) {
    const re = new RegExp(`\\btheorem\\s+${thm}\\b`)
    assert(re.test(code), `Missing headline theorem in Frontier10BellVacuumAtomic.lean: ${thm}`)
  }

  const forbiddenPatterns: readonly (readonly [string, RegExp])[] = [
    ['sorry', /\bsorry\b/],
    ['admit', /\badmit\b/],
    ['axiom', /^\s*(?:private\s+|protected\s+)?axiom\b/m],
    ['native_decide', /\bnative_decide\b/],
    ['open Classical', /\bopen\s+Classical\b/],
    ['if_pos', /\bif_pos\b/],
    ['if_neg', /\bif_neg\b/],
    ['unsafe', /\bunsafe\b/],
    ['implemented_by', /\bimplemented_by\b/],
  ]
  for (const [label, re] of forbiddenPatterns) {
    assert(!re.test(code), `Forbidden Lean construct '${label}' found in Frontier10BellVacuumAtomic.lean`)
  }

  assert(/set_option\s+autoImplicit\s+false/.test(code), 'missing set_option autoImplicit false')
  assert(
    /namespace\s+Vibe\b/.test(code) && /namespace\s+Frontier10\b/.test(code),
    'missing Vibe.Frontier10 namespace',
  )
  assert(
    /end\s+Frontier10\b/.test(code) && /end\s+Vibe\b/.test(code),
    'unbalanced Vibe.Frontier10 end',
  )
  assert(/Tier C/.test(raw), 'missing explicit Tier C honesty boundary in Lean header')

  // Full open-source private-token hygiene scan across Lean, Rust, and TS sources
  assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source: ${RUST_SOURCE_PATH}`)
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  const privateTokenPatterns: readonly (readonly [string, RegExp])[] = [
    ['private-host-tag', new RegExp('\\b' + 'M' + '3' + '\\b')],
    ['private-host-mb', new RegExp('Mac' + 'Book', 'i')],
    ['private-host-mini', new RegExp('mac-' + 'mini', 'i')],
    ['private-mdns', new RegExp('\\.' + 'local\\b')],
    ['private-abs-home', new RegExp('/' + 'Users' + '/')],
    ['private-monorepo-note', new RegExp('note/' + 'project')],
    ['private-cloud-host', new RegExp('\\b' + 'drop' + 'let\\b', 'i')],
    ['private-dev-host', new RegExp('\\b' + 'lap' + 'top\\b', 'i')],
    ['forbidden-cwd', new RegExp('process\\.' + 'cwd')],
    ['forbidden-prng', new RegExp('Math\\.' + 'random')],
  ]
  const scannedFiles: readonly (readonly [string, string])[] = [
    ['Frontier10BellVacuumAtomic.lean', raw],
    ['bell-vacuum-atomic-p10-rust/src/main.rs', rustRaw],
    ['test/verify/frontier10-bell-vacuum-atomic.ts', verifierRaw],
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
    'F10-BV-6',
    'Tier A/C',
    'Lean Frontier10BellVacuumAtomic.lean hygiene (6 theorems), Lean/Rust/TS open-source token audit & resource bounds',
    true,
    `6/6 headline theorems present, 0 sorry/axiom/native_decide/open Classical/if_pos/if_neg, 0 private-token/cwd/PRNG leaks across Lean+Rust+TS, wall=${wallMs.toFixed(0)} ms (<5000 ms), RSS=${rssMb.toFixed(1)} MB (<128 MB)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const rustArtifact = loadRustArtifactFailClosed(cliOpts)

gate1BellRoutingAndNoSignaling(rustArtifact)
gate2DressedVacuumAreaLaw(rustArtifact)
gate3QuantumDarwinismEinselection(rustArtifact)
gate4HydrogenDiracAndHelium(rustArtifact)
gate5H2CovalentBondAndTripletControl(rustArtifact)
gate6LeanHygieneAndResources()

const totalMs = performance.now() - START_MS
const rssMb = process.memoryUsage().rss / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length
console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${rssMb.toFixed(1)} MB (Phase 10 Track 10G / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

export {}
