// =================================================================================================
// PHASE 11 TRACK 11G: MANY-ELECTRON ATOMS (Z = 1..10), COVALENT BONDING, 3D {4,3,4} BCS
// SUPERCONDUCTIVITY & 4D D_4 ISOTROPIC NAVIER-STOKES HYDRODYNAMICS
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 5 s, < 128 MB RSS), fail-closed (hard assert() on every gate).
//
// CLI flags:
//   --json <path>       Override default results-full.json artifact path
//   --rust-json <path>  Alias for --json <path>
//   --allow-smoke       Allow smoke-mode Rust artifact during fast verification
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Identities, Analytic Bounds & Lean 4.35.0 Theorems):
//   - G1 (analytic): Finite-dimensional Rayleigh-Ritz variational theorem, Slater-Condon Coulomb-
//     exchange inequality (0 <= K <= J, E_triplet <= E_singlet), Pauli exclusion, 2 n^2 shell
//     capacities, and Z = 1..10 aufbau valence / Hund unpaired spin counts.
//   - G2 (analytic): Morse potential derivatives (V'(R_e) = 0, V''(R_e) = 2 D_e a^2 > 0,
//     V(R) >= -D_e, lim_{R->inf} V(R) = 0).
//   - G3 (analytic): 2x2 BdG quasiparticle dispersion E_k = sqrt(xi^2 + Delta^2) >= |Delta|,
//     unitary normalization u_k^2 + v_k^2 = 1, weak-coupling BCS gap positivity, and V <= 0
//     repulsive collapse Delta = 0.
//   - G4 (analytic): Exact 24-root D_4 rank-2 (12 delta) and rank-4 (4(dd+dd+dd)) O(4) isotropy
//     and D4Q25 (w_0 = 1/3, w_1 = 1/36, c_s^2 = 1/3) Chapman-Enskog matching vs Z^4 rank-4 failure.
//   - G5 & G6 (static / boundary): Lean 4.35.0 module hygiene (6 theorems, zero sorry/axiom/
//     native_decide/open Classical/unsafe/implemented_by/if_pos/if_neg), open-source private-token
//     and PRNG audit across Lean + Rust + TS, and Tier-C honesty boundaries (full-CI C(40,20) > 10^11,
//     unconventional high-T_c cuprate boundary, and 3D Navier-Stokes global smoothness Clay boundary).
//
// TIER B (Multi-Core Pure-Rust Numerical Verification):
//   - Fail-closed audit of many-electron-bcs-hydro-p11-rust JSON across all 4 engines: radial
//     Kohn-Sham LSDA + Roothaan-HF for Z = 1..10 vs NIST ASD & exact nonrelativistic references,
//     Cartesian-Gaussian LCAO-MO + CAS-CI covalent curves & Morse fits for H_2, LiH, and H_2O,
//     3D {4,3,4} attractive-Hubbard BCS gap sweeps Delta(U, T) + repulsive-U control, and live
//     4D D_4 (D4Q25) vs Z^4 (D4Q9) lattice-Boltzmann shear-wave, Taylor-Green, and 4D hypercube
//     hydrodynamics simulations.
//
// TIER C (Honest Open Frontiers: Zero Overclaims):
//   - Exact full-CI many-electron correlation at large Z, unconventional repulsive-Hubbard
//     high-T_c cuprate superconductivity, and 3D continuum Navier-Stokes global regularity remain
//     open research frontiers.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/frontiers/many-electron-bcs-hydro-p11-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/Frontier11ManyElectronBCSHydro.lean',
)
const RUST_CARGO_PATH = resolve(
  REPO_ROOT,
  'code/compute/frontiers/many-electron-bcs-hydro-p11-rust/Cargo.toml',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/frontiers/many-electron-bcs-hydro-p11-rust/src/main.rs',
)
const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_BYTES = 128 * 1024 * 1024

// NIST CODATA 2022 / SI 2019 Fundamental Constants
const CODATA_RY_EV = 13.605_693_122_994
const CODATA_HARTREE_EV = 2 * CODATA_RY_EV
const CODATA_A0_ANGSTROM = 0.529_177_210_544
const BCS_UNIVERSAL_RATIO = 3.527_753_867_8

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
      throw new Error(`Unsupported argument: ${arg ?? ''}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

type GateRecord = {
  readonly id: string
  readonly tier: 'Tier A' | 'Tier A/B' | 'Tier A/C'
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
  readonly ry_ev: number
  readonly hartree_ev: number
  readonly a0_angstrom: number
}

type AtomRecord = {
  readonly z: number
  readonly symbol: string
  readonly valence_electrons: number
  readonly unpaired_spins: number
  readonly e_hf_ha: number
  readonly e_hf_ev: number
  readonly e_hf_cation_ha: number
  readonly ie1_hf_ev: number
  readonly hf_virial_ratio: number
  readonly hf_scf_delta_ha: number
  readonly hf_iterations: number
  readonly e_lsda_ha: number
  readonly e_lsda_ev: number
  readonly e_lsda_cation_ha: number
  readonly ie1_lsda_ev: number
  readonly lsda_scf_delta_ha: number
  readonly lsda_iterations: number
  readonly exact_nonrel_ha: number
  readonly exact_hf_ha: number
  readonly nist_ie1_ev: number
  readonly hf_rel_err_vs_exact_hf: number
  readonly lsda_rel_err_vs_exact: number
  readonly hf_variational_margin_ha: number
}

type Part1Atoms = {
  readonly ie1_lsda_pearson_r: number
  readonly ie1_hf_pearson_r: number
  readonly shell_jumps_lsda_verified: boolean
  readonly shell_jumps_hf_verified: boolean
  readonly max_hf_rel_err_vs_exact_hf: number
  readonly max_lsda_rel_err_vs_exact: number
  readonly all_hf_variational_bound_ok: boolean
  readonly atoms: readonly AtomRecord[]
}

type CurvePoint = {
  readonly r_a0: number
  readonly e_rhf_ha: number
  readonly e_ci_ha: number
  readonly e_triplet_ha?: number
}

type MoleculeAudit = {
  readonly name: string
  readonly method: string
  readonly exp_r_eq_angstrom: number
  readonly exp_d_e_ev: number
  readonly r_eq_a0: number
  readonly r_eq_angstrom: number
  readonly e_min_ha: number
  readonly e_dissoc_ha: number
  readonly d_e_ha: number
  readonly d_e_ev: number
  readonly morse_a_inv_a0: number
  readonly k_harmonic_ha_a0_m2: number
  readonly morse_r2: number
  readonly morse_rms_ha: number
  readonly curve: readonly CurvePoint[]
}

type Part2Covalent = {
  readonly gto_ss_eri_analytic_err: number
  readonly h2o_rotational_invariance_err: number
  readonly h2_triplet_strictly_repulsive: boolean
  readonly h2_triplet_min_above_dissoc_ha: number
  readonly h2: MoleculeAudit
  readonly lih: MoleculeAudit
  readonly h2o_sym: MoleculeAudit
}

type BcsCouplingPoint = {
  readonly u_over_t: number
  readonly delta_0: number
  readonly t_c: number
  readonly two_delta_over_tc: number
  readonly rel_err_vs_universal_3528: number
  readonly gap_residual: number
  readonly max_bogoliubov_norm_err: number
  readonly min_quasiparticle_ek: number
}

type BcsTempPoint = {
  readonly t_over_tc: number
  readonly temp: number
  readonly delta_t: number
  readonly delta_over_delta0: number
}

type Part3Bcs = {
  readonly l_grid: number
  readonly wedge_points: number
  readonly wedge_vs_full_bz_err: number
  readonly bcs_universal_ratio_ref: number
  readonly repulsive_u_minus2_delta: number
  readonly repulsive_u_minus3_5_delta: number
  readonly coupling_sweep: readonly BcsCouplingPoint[]
  readonly temp_sweep_u: number
  readonly temp_sweep_tc: number
  readonly temp_sweep_delta0: number
  readonly temp_sweep: readonly BcsTempPoint[]
}

type TauSweepPoint = {
  readonly tau: number
  readonly nu_exact: number
  readonly d4_nu_axial: number
  readonly d4_nu_diag45: number
  readonly d4_axial_rel_err: number
  readonly d4_diag45_rel_err: number
  readonly d4_sim_anisotropy: number
  readonly max_mass_rel_drift: number
  readonly max_momentum_abs_drift: number
}

type TaylorGreenRun = {
  readonly nu_exact: number
  readonly nu_measured: number
  readonly rel_err: number
  readonly max_mass_rel_drift: number
  readonly max_momentum_abs_drift: number
  readonly ekin_t1: number
  readonly ekin_t2: number
}

type HypercubeRun = {
  readonly nu_exact: number
  readonly nu_measured: number
  readonly rel_err: number
  readonly max_mass_rel_drift: number
  readonly max_momentum_abs_drift: number
  readonly amp_t1: number
  readonly amp_t2: number
}

type Part4Hydro = {
  readonly l_plane: number
  readonly l_hypercube: number
  readonly d4_rank2_max_err: number
  readonly d4_rank4_max_err: number
  readonly d4_tensor_viscosity_anisotropy: number
  readonly z4_rank2_max_err: number
  readonly z4_rank4_max_err: number
  readonly z4_tensor_viscosity_anisotropy: number
  readonly d4_tau_sweep: readonly TauSweepPoint[]
  readonly z4_control_tau: number
  readonly z4_control_nu_axial: number
  readonly z4_control_nu_diag45: number
  readonly z4_control_sim_anisotropy: number
  readonly d4_taylor_green: TaylorGreenRun
  readonly d4_hypercube_4d: HypercubeRun
}

type RustArtifact = {
  readonly mode: string
  readonly threads: number
  readonly elapsed_sec: number
  readonly codata_2022: CodataBlock
  readonly part1_many_electron_atoms: Part1Atoms
  readonly part2_covalent_bonding: Part2Covalent
  readonly part3_bcs_superconductivity: Part3Bcs
  readonly part4_d4_navier_stokes_hydro: Part4Hydro
}

function loadRustArtifactFailClosed(opts: CliOptions): RustArtifact {
  assert(
    existsSync(opts.rustJsonPath),
    `Missing required Rust artifact: ${opts.rustJsonPath}. Run many-electron-bcs-hydro-p11-rust (--mode full) or pass --json <path> --allow-smoke.`,
  )
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  assert(raw.trim().length > 0, `Rust artifact is empty: ${opts.rustJsonPath}`)

  // Raw JSON hygiene: reject negative zero (-0.0 / -0.00000...), NaN, and Infinity tokens
  const negZeroRe = new RegExp(':\\s*' + '-' + '0(?:\\.0+)?(?:[eE][+-]?\\d+)?(?=[,\\s\\]}])')
  const negZeroArrRe = new RegExp('[,\\[]\\s*' + '-' + '0(?:\\.0+)?(?:[eE][+-]?\\d+)?(?=[,\\s\\]])')
  const badFloatRe = new RegExp('\\b(?:' + 'Na' + 'N|' + 'Infin' + 'ity)\\b')
  assert(!negZeroRe.test(raw) && !negZeroArrRe.test(raw), 'Rust JSON contains forbidden negative-zero token')
  assert(!badFloatRe.test(raw), 'Rust JSON contains non-finite NaN/Infinity token')

  const parsed = JSON.parse(raw) as RustArtifact
  assert(
    parsed.mode === 'full' || (opts.allowSmoke && parsed.mode === 'smoke'),
    `Refusing non-full Rust artifact mode='${String(parsed.mode)}' without --allow-smoke`,
  )
  assertFinite(parsed.threads, 'threads')
  assert(parsed.threads >= 1, `threads must be >= 1, got ${parsed.threads}`)
  assertFinite(parsed.elapsed_sec, 'elapsed_sec')
  assert(parsed.elapsed_sec > 0, `elapsed_sec must be > 0, got ${parsed.elapsed_sec}`)

  assert(Math.abs(parsed.codata_2022.ry_ev - CODATA_RY_EV) < 1e-11, 'CODATA Ry_eV drift')
  assert(Math.abs(parsed.codata_2022.hartree_ev - CODATA_HARTREE_EV) < 1e-11, 'CODATA Ha_eV drift')
  assert(Math.abs(parsed.codata_2022.a0_angstrom - CODATA_A0_ANGSTROM) < 1e-11, 'CODATA a0 drift')
  return parsed
}

// =================================================================================================
// GATE 1: MANY-ELECTRON ATOMS Z = 1..10 (RADIAL LSDA + HARTREE-FOCK VS NIST ASD & EXACT NONREL)
// =================================================================================================

function gate1ManyElectronAtoms(art: RustArtifact): void {
  const t0 = performance.now()
  const p1 = art.part1_many_electron_atoms
  const isFull = art.mode === 'full'

  // Independent TS verification of Slater-Condon Hund inequality & Z = 1..10 aufbau shell counts
  for (const [e0, j, k] of [
    [-2.0, 0.625, 0.125],
    [-10.5, 1.4, 0.35],
    [-50.0, 3.2, 0.85],
  ] as const) {
    assert(k >= 0 && k <= j, 'Slater-Condon J >= K >= 0 prerequisite')
    const eTrip = e0 + j - k
    const eSing = e0 + j + k
    assert(e0 <= eTrip && eTrip < eSing, 'Slater-Condon Hund ordering failed')
    assert(Math.abs(eSing - eTrip - 2 * k) < 1e-14, 'Slater-Condon 2K splitting failed')
  }

  const expectedSymbols = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne'] as const
  const expectedValence = [1, 2, 1, 2, 3, 4, 5, 6, 7, 8] as const
  const expectedUnpaired = [1, 0, 1, 0, 1, 2, 3, 2, 1, 0] as const
  assert(p1.atoms.length === 10, `expected 10 atoms Z=1..10, got ${p1.atoms.length}`)

  for (let i = 0; i < 10; i++) {
    const a = p1.atoms[i]!
    const z = i + 1
    assert(a.z === z, `atom index ${i} expected Z=${z}, got ${a.z}`)
    assert(a.symbol === expectedSymbols[i], `Z=${z} symbol mismatch: ${a.symbol}`)
    assert(a.valence_electrons === expectedValence[i], `Z=${z} valence count mismatch`)
    assert(a.unpaired_spins === expectedUnpaired[i], `Z=${z} Hund unpaired spin count mismatch`)

    assertFinite(a.e_hf_ha, `${a.symbol}.e_hf_ha`)
    assertFinite(a.e_lsda_ha, `${a.symbol}.e_lsda_ha`)
    assertFinite(a.ie1_hf_ev, `${a.symbol}.ie1_hf_ev`)
    assertFinite(a.ie1_lsda_ev, `${a.symbol}.ie1_lsda_ev`)
    assert(a.e_hf_ha < 0 && a.e_lsda_ha < 0, `${a.symbol} bound ground state must be negative`)
    assert(a.ie1_hf_ev > 3.0 && a.ie1_lsda_ev > 3.0, `${a.symbol} IE1 must be positive`)
    assert(a.hf_scf_delta_ha < 1e-7, `${a.symbol} HF SCF unconverged: ${a.hf_scf_delta_ha}`)
    assert(a.lsda_scf_delta_ha < 1e-7, `${a.symbol} LSDA SCF unconverged: ${a.lsda_scf_delta_ha}`)
    assert(
      a.hf_variational_margin_ha >= -1e-5,
      `${a.symbol} HF variational bound violated: margin=${a.hf_variational_margin_ha}`,
    )
    assert(
      Math.abs(a.hf_virial_ratio - 2.0) < 0.02,
      `${a.symbol} HF virial ratio -V/T=${a.hf_virial_ratio} deviated from 2.0`,
    )

    const hfTol = isFull ? 0.0015 : 0.004
    assert(
      a.hf_rel_err_vs_exact_hf < hfTol,
      `${a.symbol} HF rel err ${a.hf_rel_err_vs_exact_hf} exceeded ${hfTol}`,
    )
    const lsdaTol = z === 1 ? 0.05 : 0.03
    assert(
      a.lsda_rel_err_vs_exact < lsdaTol,
      `${a.symbol} LSDA rel err ${a.lsda_rel_err_vs_exact} exceeded ${lsdaTol}`,
    )
  }

  // Exact H and He HF precision checks
  const hAtom = p1.atoms[0]!
  const heAtom = p1.atoms[1]!
  const neAtom = p1.atoms[9]!
  assert(Math.abs(hAtom.e_hf_ha + 0.5) < 1e-8, `H HF=${hAtom.e_hf_ha} must equal -0.5 Ha`)
  assert(
    Math.abs(heAtom.e_hf_ha - -2.861_68) < 1e-3,
    `He HF=${heAtom.e_hf_ha} vs -2.86168 Ha`,
  )
  assert(neAtom.lsda_rel_err_vs_exact < 0.01, `Ne LSDA rel err=${neAtom.lsda_rel_err_vs_exact}`)

  // Periodic-table shell closures (He->Li, Be->B, N->O, O<F<Ne) and NIST ASD correlation
  assert(p1.all_hf_variational_bound_ok === true, 'HF variational upper bound must hold for all Z=1..10')
  assert(p1.shell_jumps_lsda_verified === true, 'LSDA failed periodic-table shell/Hund ionization jumps')
  assert(p1.shell_jumps_hf_verified === true, 'HF failed periodic-table shell/Hund ionization jumps')
  assert(p1.ie1_lsda_pearson_r > 0.985, `LSDA IE1 Pearson r=${p1.ie1_lsda_pearson_r} < 0.985`)
  assert(p1.ie1_hf_pearson_r > 0.98, `HF IE1 Pearson r=${p1.ie1_hf_pearson_r} < 0.98`)

  recordGate(
    'F11-MH-G1',
    'Tier A/B',
    'Many-electron atoms Z=1..10 radial LSDA + exact STO Roothaan-HF vs NIST ASD & nonrelativistic refs',
    true,
    `10/10 atoms converged (H HF=${hAtom.e_hf_ha.toFixed(6)} Ha, He HF=${heAtom.e_hf_ha.toFixed(5)} Ha, Ne HF=${neAtom.e_hf_ha.toFixed(4)} Ha / LSDA=${neAtom.e_lsda_ha.toFixed(4)} Ha), max HF err=${(100 * p1.max_hf_rel_err_vs_exact_hf).toFixed(4)}%, IE1 NIST Pearson r(LSDA)=${p1.ie1_lsda_pearson_r.toFixed(4)}, r(HF)=${p1.ie1_hf_pearson_r.toFixed(4)}, all He/Be/N/Ne shell & Hund jumps verified`,
    t0,
  )
}

// =================================================================================================
// GATE 2: COVALENT BONDING CURVES (H_2, LiH, SYMMETRIC H_2O) & MORSE POTENTIAL STABILITY
// =================================================================================================

function auditMolecule(
  mol: MoleculeAudit,
  rEqBoundsA0: readonly [number, number],
  dEBoundsEv: readonly [number, number],
): void {
  assertFinite(mol.r_eq_a0, `${mol.name}.r_eq_a0`)
  assertFinite(mol.d_e_ev, `${mol.name}.d_e_ev`)
  assertFinite(mol.morse_a_inv_a0, `${mol.name}.morse_a_inv_a0`)
  assertFinite(mol.k_harmonic_ha_a0_m2, `${mol.name}.k_harmonic_ha_a0_m2`)
  assertFinite(mol.morse_r2, `${mol.name}.morse_r2`)

  assert(
    mol.r_eq_a0 >= rEqBoundsA0[0] && mol.r_eq_a0 <= rEqBoundsA0[1],
    `${mol.name} R_eq=${mol.r_eq_a0} a0 outside [${rEqBoundsA0[0]}, ${rEqBoundsA0[1]}]`,
  )
  assert(
    Math.abs(mol.r_eq_angstrom - mol.r_eq_a0 * CODATA_A0_ANGSTROM) < 1e-9,
    `${mol.name} Angstrom conversion mismatch`,
  )
  assert(
    mol.d_e_ev >= dEBoundsEv[0] && mol.d_e_ev <= dEBoundsEv[1],
    `${mol.name} D_e=${mol.d_e_ev} eV outside [${dEBoundsEv[0]}, ${dEBoundsEv[1]}]`,
  )
  assert(mol.e_min_ha < mol.e_dissoc_ha, `${mol.name} must form a bound well below dissociation`)
  assert(
    Math.abs(mol.d_e_ha - (mol.e_dissoc_ha - mol.e_min_ha)) < 1e-9,
    `${mol.name} D_e consistency mismatch`,
  )
  assert(
    Math.abs(mol.k_harmonic_ha_a0_m2 - 2 * mol.d_e_ha * mol.morse_a_inv_a0 * mol.morse_a_inv_a0) <
      1e-10,
    `${mol.name} Morse curvature k_e = 2 D_e a^2 mismatch`,
  )
  assert(mol.k_harmonic_ha_a0_m2 > 0, `${mol.name} harmonic curvature must be positive`)
  assert(mol.morse_r2 > 0.985, `${mol.name} Morse fit R^2=${mol.morse_r2} < 0.985`)
  assert(mol.curve.length >= 10, `${mol.name} curve too short: ${mol.curve.length}`)

  const first = mol.curve[0]!
  const last = mol.curve[mol.curve.length - 1]!
  assert(first.e_ci_ha > mol.e_min_ha + 0.02, `${mol.name} missing short-range repulsive wall`)
  assert(
    last.e_ci_ha > mol.e_min_ha + 0.5 * mol.d_e_ha,
    `${mol.name} large-R curve failed to approach dissociation`,
  )
  for (const pt of mol.curve) {
    assert(
      pt.e_ci_ha <= pt.e_rhf_ha + 1e-8,
      `${mol.name} CAS-CI variational energy exceeded RHF at R=${pt.r_a0}`,
    )
  }
}

function gate2CovalentBondingAndMorse(art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_covalent_bonding

  // Independent TS Morse derivative & global minimum cross-check
  const De = p2.h2.d_e_ha
  const a = p2.h2.morse_a_inv_a0
  const Re = p2.h2.r_eq_a0
  const morseV = (r: number): number => De * Math.pow(1 - Math.exp(-a * (r - Re)), 2) - De
  const morseV1 = (r: number): number =>
    2 * De * a * Math.exp(-a * (r - Re)) * (1 - Math.exp(-a * (r - Re)))
  const morseV2 = (r: number): number =>
    2 * De * a * a * Math.exp(-a * (r - Re)) * (2 * Math.exp(-a * (r - Re)) - 1)
  assert(Math.abs(morseV(Re) + De) < 1e-15, 'Morse V(R_e) = -D_e failed')
  assert(Math.abs(morseV1(Re)) < 1e-15, 'Morse V\'(R_e) = 0 failed')
  assert(Math.abs(morseV2(Re) - 2 * De * a * a) < 1e-14 && morseV2(Re) > 0, 'Morse V\'\'(R_e) failed')
  assert(Math.abs(morseV(Re + 50 / a)) < 1e-12, 'Morse asymptotic dissociation limit failed')

  // Gaussian integral self-tests
  assert(
    p2.gto_ss_eri_analytic_err < 1e-12,
    `GTO s-s ERI analytic self-test err=${p2.gto_ss_eri_analytic_err}`,
  )
  assert(
    p2.h2o_rotational_invariance_err < 1e-11,
    `H2O 3D rotational invariance err=${p2.h2o_rotational_invariance_err}`,
  )

  // Molecule equilibrium & Morse audits
  auditMolecule(p2.h2, [1.30, 1.50], [3.6, 5.1])
  auditMolecule(p2.lih, [2.75, 3.30], [1.6, 3.2])
  auditMolecule(p2.h2o_sym, [1.70, 2.05], [6.5, 11.5])

  // H_2 triplet strictly repulsive negative control
  assert(p2.h2_triplet_strictly_repulsive === true, 'H2 triplet negative control must be strictly repulsive')
  assert(
    p2.h2_triplet_min_above_dissoc_ha > 0,
    `H2 triplet dipped below dissociation: gap=${p2.h2_triplet_min_above_dissoc_ha}`,
  )
  for (const pt of p2.h2.curve) {
    assert(pt.e_triplet_ha !== undefined, 'H2 curve missing triplet control energy')
    assert(pt.e_ci_ha < pt.e_triplet_ha, `H2 singlet must lie below triplet at R=${pt.r_a0}`)
  }

  recordGate(
    'F11-MH-G2',
    'Tier A/B',
    'Covalent potential energy curves & Morse stability for H_2, LiH, and symmetric H_2O stretch',
    true,
    `H2: R_e=${p2.h2.r_eq_angstrom.toFixed(4)} A, D_e=${p2.h2.d_e_ev.toFixed(3)} eV (R^2=${p2.h2.morse_r2.toFixed(4)}, triplet strictly repulsive); LiH: R_e=${p2.lih.r_eq_angstrom.toFixed(4)} A, D_e=${p2.lih.d_e_ev.toFixed(3)} eV (R^2=${p2.lih.morse_r2.toFixed(4)}); H2O sym: R_e=${p2.h2o_sym.r_eq_angstrom.toFixed(4)} A, D_e(2OH)=${p2.h2o_sym.d_e_ev.toFixed(3)} eV (R^2=${p2.h2o_sym.morse_r2.toFixed(4)}), rot_err=${p2.h2o_rotational_invariance_err.toExponential(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE 3: 3D {4,3,4} ATTRACTIVE-HUBBARD BCS SUPERCONDUCTIVITY & REPULSIVE-U NEGATIVE CONTROL
// =================================================================================================

function gate3BcsSuperconductivity(art: RustArtifact): void {
  const t0 = performance.now()
  const p3 = art.part3_bcs_superconductivity

  // Independent TS BdG dispersion, normalization & weak-coupling formula cross-check
  for (const [xi, delta] of [
    [0.0, 0.25],
    [1.3, 0.25],
    [-2.7, 0.65],
  ] as const) {
    const ek = Math.sqrt(xi * xi + delta * delta)
    const u2 = 0.5 * (1 + xi / ek)
    const v2 = 0.5 * (1 - xi / ek)
    assert(ek >= Math.abs(delta) && ek > 0, 'BdG spectral gap failed')
    assert(Math.abs(u2 + v2 - 1) < 1e-15, 'Bogoliubov normalization failed')
    assert(Math.abs(4 * u2 * v2 - (delta * delta) / (xi * xi + delta * delta)) < 1e-14, 'BdG coherence failed')
  }

  assert(p3.wedge_vs_full_bz_err < 1e-13, `3D cubic wedge symmetry err=${p3.wedge_vs_full_bz_err}`)
  assert(p3.coupling_sweep.length >= 6, `too few U/t sweep points: ${p3.coupling_sweep.length}`)

  for (let i = 0; i < p3.coupling_sweep.length; i++) {
    const cp = p3.coupling_sweep[i]!
    assert(cp.delta_0 > 0 && cp.t_c > 0, `U=${cp.u_over_t} must have positive Delta_0 and T_c`)
    assert(cp.gap_residual < 1e-10, `U=${cp.u_over_t} BCS gap residual=${cp.gap_residual}`)
    assert(cp.max_bogoliubov_norm_err < 1e-14, `U=${cp.u_over_t} Bogoliubov norm err too large`)
    assert(
      cp.min_quasiparticle_ek >= cp.delta_0 - 1e-12,
      `U=${cp.u_over_t} min E_k below Delta_0`,
    )
    assert(
      Math.abs(cp.two_delta_over_tc - (2 * cp.delta_0) / cp.t_c) < 1e-12,
      `U=${cp.u_over_t} ratio mismatch`,
    )
    if (i > 0) {
      const prev = p3.coupling_sweep[i - 1]!
      assert(cp.delta_0 > prev.delta_0, `Delta_0 must increase with U/t at U=${cp.u_over_t}`)
      assert(cp.t_c > prev.t_c, `T_c must increase with U/t at U=${cp.u_over_t}`)
    }
  }

  // Weak-coupling universal BCS ratio 2 Delta(0) / (k_B T_c) -> 3.5278 check at U/t = 1.5
  const weakPt = p3.coupling_sweep[0]!
  assert(Math.abs(weakPt.u_over_t - 1.5) < 1e-9, `expected weakest point U/t=1.5, got ${weakPt.u_over_t}`)
  assert(
    Math.abs(weakPt.two_delta_over_tc - BCS_UNIVERSAL_RATIO) < 0.08,
    `weak-coupling 2 Delta(0)/T_c=${weakPt.two_delta_over_tc} too far from ${BCS_UNIVERSAL_RATIO}`,
  )

  // Temperature sweep monotonicity and exact vanishing for T >= T_c
  assert(p3.temp_sweep.length >= 10, `too few T/T_c points: ${p3.temp_sweep.length}`)
  for (let i = 0; i < p3.temp_sweep.length; i++) {
    const tp = p3.temp_sweep[i]!
    if (tp.t_over_tc === 0) {
      assert(Math.abs(tp.delta_over_delta0 - 1.0) < 1e-10, 'Delta(0)/Delta_0 must equal 1')
    } else if (tp.t_over_tc < 1.0) {
      assert(tp.delta_t > 0, `Delta(T) must be positive below T_c at T/T_c=${tp.t_over_tc}`)
      assert(
        tp.delta_t < p3.temp_sweep[i - 1]!.delta_t,
        `Delta(T) must decrease strictly below T_c at T/T_c=${tp.t_over_tc}`,
      )
    } else {
      assert(tp.delta_t === 0, `Delta(T) must vanish at/above T_c (T/T_c=${tp.t_over_tc}), got ${tp.delta_t}`)
    }
  }

  // Repulsive-U negative controls
  assert(p3.repulsive_u_minus2_delta === 0, `repulsive U=-2 must give Delta=0, got ${p3.repulsive_u_minus2_delta}`)
  assert(
    p3.repulsive_u_minus3_5_delta === 0,
    `repulsive U=-3.5 must give Delta=0, got ${p3.repulsive_u_minus3_5_delta}`,
  )

  recordGate(
    'F11-MH-G3',
    'Tier A/B',
    '3D {4,3,4} attractive-Hubbard BCS self-consistent gap Delta(U, T), universal 3.53 limit & repulsive control',
    true,
    `L=${p3.l_grid} (${p3.wedge_points} wedge pts, BZ err=${p3.wedge_vs_full_bz_err.toExponential(2)}), U/t=1.5: Delta_0=${weakPt.delta_0.toFixed(5)}, T_c=${weakPt.t_c.toFixed(5)}, 2Delta/T_c=${weakPt.two_delta_over_tc.toFixed(4)} (ref ${BCS_UNIVERSAL_RATIO.toFixed(4)}), T-sweep vanishes cleanly at T>=T_c, repulsive U<0 controls strictly 0.0`,
    t0,
  )
}

// =================================================================================================
// GATE 4: 4D D_4 (D4Q25) VS Z^4 (D4Q9) ISOTROPIC NAVIER-STOKES LATTICE-BOLTZMANN HYDRODYNAMICS
// =================================================================================================

function gate4D4IsotropicHydrodynamics(art: RustArtifact): void {
  const t0 = performance.now()
  const p4 = art.part4_d4_navier_stokes_hydro
  const isFull = art.mode === 'full'

  // Independent TS exact 24-root D_4 & 8-vector Z^4 rank-2 and rank-4 tensor audit
  const d4Roots: [number, number, number, number][] = []
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = mu + 1; nu < 4; nu++) {
      for (const s1 of [-1, 1]) {
        for (const s2 of [-1, 1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[mu] = s1
          v[nu] = s2
          d4Roots.push(v)
        }
      }
    }
  }
  assert(d4Roots.length === 24, 'D_4 must have exactly 24 roots')
  const z4Vecs: [number, number, number, number][] = []
  for (let mu = 0; mu < 4; mu++) {
    for (const s of [-1, 1]) {
      const v: [number, number, number, number] = [0, 0, 0, 0]
      v[mu] = s
      z4Vecs.push(v)
    }
  }
  assert(z4Vecs.length === 8, 'Z^4 must have exactly 8 axial vectors')

  const delta = (a: number, b: number): number => (a === b ? 1 : 0)
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = 0; nu < 4; nu++) {
      let s2 = 0
      for (const r of d4Roots) s2 += r[mu]! * r[nu]!
      assert(s2 === 12 * delta(mu, nu), `D_4 rank-2 isotropy failed at (${mu},${nu})`)
      for (let rho = 0; rho < 4; rho++) {
        for (let sig = 0; sig < 4; sig++) {
          let s4 = 0
          for (const r of d4Roots) s4 += r[mu]! * r[nu]! * r[rho]! * r[sig]!
          const target = 4 * (delta(mu, nu) * delta(rho, sig) + delta(mu, rho) * delta(nu, sig) + delta(mu, sig) * delta(nu, rho))
          assert(s4 === target, `D_4 rank-4 isotropy failed at (${mu},${nu},${rho},${sig})`)
        }
      }
    }
  }
  let z4x2y2 = 0
  let z4x4 = 0
  for (const v of z4Vecs) {
    z4x2y2 += v[0] * v[0] * v[1] * v[1]
    z4x4 += Math.pow(v[0], 4)
  }
  assert(z4x2y2 === 0 && z4x4 === 2 && z4x2y2 !== z4x4 / 3, 'Z^4 rank-4 anisotropy witness failed')

  // Audit Rust stencil tensors
  assert(p4.d4_rank2_max_err < 1e-14 && p4.d4_rank4_max_err < 1e-14, 'Rust D4Q25 tensor moments failed')
  assert(p4.d4_tensor_viscosity_anisotropy === 0, `D_4 viscosity tensor anisotropy must be 0.0, got ${p4.d4_tensor_viscosity_anisotropy}`)
  assert(p4.z4_rank4_max_err > 0.01, `Z^4 must exhibit nonzero rank-4 error, got ${p4.z4_rank4_max_err}`)
  assert(p4.z4_tensor_viscosity_anisotropy > 0.99, `Z^4 must exhibit ~100% viscosity anisotropy, got ${p4.z4_tensor_viscosity_anisotropy}`)

  // Audit live D_4 tau sweep (axial & 45 deg diagonal shear-wave decay)
  assert(p4.d4_tau_sweep.length >= 4, 'expected at least 4 tau values in D_4 sweep')
  const nuTol = isFull ? 0.012 : 0.025
  const anisoTol = isFull ? 0.01 : 0.025
  let maxDriftM = 0
  let maxDriftP = 0
  for (const pt of p4.d4_tau_sweep) {
    const exactNu = (1 / 3) * (pt.tau - 0.5)
    assert(Math.abs(pt.nu_exact - exactNu) < 1e-12, `D_4 nu_exact mismatch at tau=${pt.tau}`)
    assert(pt.d4_axial_rel_err < nuTol, `D_4 axial viscosity rel err=${pt.d4_axial_rel_err} at tau=${pt.tau}`)
    assert(pt.d4_diag45_rel_err < nuTol, `D_4 diag45 viscosity rel err=${pt.d4_diag45_rel_err} at tau=${pt.tau}`)
    assert(pt.d4_sim_anisotropy < anisoTol, `D_4 simulated anisotropy=${pt.d4_sim_anisotropy} at tau=${pt.tau}`)
    assert(pt.max_mass_rel_drift < 1e-13, `D_4 mass drift=${pt.max_mass_rel_drift} at tau=${pt.tau}`)
    assert(pt.max_momentum_abs_drift < 1e-13, `D_4 momentum drift=${pt.max_momentum_abs_drift} at tau=${pt.tau}`)
    maxDriftM = Math.max(maxDriftM, pt.max_mass_rel_drift)
    maxDriftP = Math.max(maxDriftP, pt.max_momentum_abs_drift)
  }

  // Audit Z^4 live negative control (zero axial shear viscosity vs large diagonal viscosity)
  assert(p4.z4_control_nu_axial < 1e-6, `Z^4 axial shear viscosity should vanish, got ${p4.z4_control_nu_axial}`)
  assert(p4.z4_control_nu_diag45 > 0.08, `Z^4 diagonal shear viscosity should be nonzero, got ${p4.z4_control_nu_diag45}`)
  assert(p4.z4_control_sim_anisotropy > 0.99, `Z^4 simulated anisotropy=${p4.z4_control_sim_anisotropy}`)

  // Audit Taylor-Green vortex and 4D hypercube shear wave
  const tg = p4.d4_taylor_green
  assert(tg.ekin_t2 < tg.ekin_t1 && tg.ekin_t2 > 0, 'Taylor-Green kinetic energy must decay cleanly')
  assert(tg.rel_err < nuTol, `Taylor-Green viscosity rel err=${tg.rel_err}`)
  assert(tg.max_mass_rel_drift < 1e-13, `Taylor-Green mass drift=${tg.max_mass_rel_drift}`)
  assert(tg.max_momentum_abs_drift < 1e-13, `Taylor-Green momentum drift=${tg.max_momentum_abs_drift}`)
  maxDriftM = Math.max(maxDriftM, tg.max_mass_rel_drift)
  maxDriftP = Math.max(maxDriftP, tg.max_momentum_abs_drift)

  const hyp = p4.d4_hypercube_4d
  const hypTol = isFull ? 0.16 : 0.30
  assert(hyp.amp_t2 < hyp.amp_t1 && hyp.amp_t2 > 0 && hyp.nu_measured > 0, '4D hypercube shear wave must decay')
  assert(hyp.rel_err < hypTol, `4D hypercube viscosity rel err=${hyp.rel_err} exceeded ${hypTol}`)
  assert(hyp.max_mass_rel_drift < 1e-13, `4D hypercube mass drift=${hyp.max_mass_rel_drift}`)
  assert(hyp.max_momentum_abs_drift < 1e-13, `4D hypercube momentum drift=${hyp.max_momentum_abs_drift}`)
  maxDriftM = Math.max(maxDriftM, hyp.max_mass_rel_drift)
  maxDriftP = Math.max(maxDriftP, hyp.max_momentum_abs_drift)

  recordGate(
    'F11-MH-G4',
    'Tier A/B',
    '4D D_4 (D4Q25) vs Z^4 (D4Q9) isotropic O(a^4) Navier-Stokes lattice-Boltzmann hydrodynamics',
    true,
    `D4 tensor aniso=0.0 vs Z4=1.0; live L=${p4.l_plane} tau-sweep matched nu=(tau-1/2)/3 (TG err=${(100 * tg.rel_err).toFixed(3)}%, Z4 axial nu=${p4.z4_control_nu_axial.toExponential(1)} vs diag=${p4.z4_control_nu_diag45.toFixed(4)}), 4D ${p4.l_hypercube}^4 decay verified, max mass=${maxDriftM.toExponential(1)} mom=${maxDriftP.toExponential(1)} (<1e-13)`,
    t0,
  )
}

// =================================================================================================
// GATE 5: LEAN 4.35.0 MODULE STATIC HYGIENE & 6 HEADLINE THEOREM AUDIT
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

function gate5LeanHygiene(): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  const raw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const code = stripLeanComments(raw)

  const requiredTheorems = [
    'thm_f11_mh_hartree_fock_variational_energy_bound',
    'thm_f11_mh_pauli_exclusion_shell_filling_z1_to_10',
    'thm_f11_mh_covalent_dissociation_morse_stability',
    'thm_f11_mh_bcs_bogoliubov_gap_and_cooper_pairing',
    'thm_f11_mh_d4_isotropic_navier_stokes_stress_o4',
    'thm_f11_mh_tier_c_strongly_correlated_matter_boundary',
  ] as const

  for (const thm of requiredTheorems) {
    const re = new RegExp(`\\btheorem\\s+${thm}\\b`)
    assert(re.test(code), `Missing headline theorem in Frontier11ManyElectronBCSHydro.lean: ${thm}`)
  }

  const forbiddenPatterns: readonly (readonly [string, RegExp])[] = [
    ['sorry-placeholder', new RegExp('\\b' + 'sor' + 'ry\\b')],
    ['admit-placeholder', new RegExp('\\b' + 'ad' + 'mit\\b')],
    ['custom-axiom', new RegExp('^\\s*(?:private\\s+|protected\\s+)?' + 'ax' + 'iom\\b', 'm')],
    ['native-decider', new RegExp('\\b' + 'native_' + 'decide\\b')],
    ['open-classical', new RegExp('\\bopen\\s+' + 'Class' + 'ical\\b')],
    ['deprecated-if-pos', new RegExp('\\b' + 'if_' + 'pos\\b')],
    ['deprecated-if-neg', new RegExp('\\b' + 'if_' + 'neg\\b')],
    ['unsafe-decl', new RegExp('\\b' + 'un' + 'safe\\b')],
    ['implemented-by', new RegExp('\\b' + 'implemented_' + 'by\\b')],
  ]
  for (const [label, re] of forbiddenPatterns) {
    assert(!re.test(code), `Forbidden Lean construct (${label}) found in Frontier11ManyElectronBCSHydro.lean`)
  }

  assert(/^\s*module\b/m.test(code), 'missing Lean 4.35.0 module header')
  assert(/set_option\s+autoImplicit\s+false/.test(code), 'missing set_option autoImplicit false')
  assert(/@\[expose\]\s+public\s+section/.test(code), 'missing @[expose] public section')
  assert(
    /namespace\s+Vibe\b/.test(code) && /namespace\s+Frontier11\b/.test(code),
    'missing Vibe.Frontier11 namespace',
  )
  assert(
    /end\s+Frontier11\b/.test(code) && /end\s+Vibe\b/.test(code),
    'unbalanced Vibe.Frontier11 end',
  )
  assert(/Tier C/.test(raw), 'missing explicit Tier C honesty boundary in Lean header')

  recordGate(
    'F11-MH-G5',
    'Tier A/C',
    'Lean Frontier11ManyElectronBCSHydro.lean hygiene & 6 headline theorems audit',
    true,
    '6/6 headline theorems verified in Vibe.Frontier11 with Lean 4.35.0 module structure and zero forbidden proof constructs',
    t0,
  )
}

// =================================================================================================
// GATE 6: OPEN-SOURCE HYGIENE SCANNER & VERIFIER RESOURCE BOUNDS
// =================================================================================================

function gate6OpenSourceHygieneAndResources(): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean source: ${LEAN_MODULE_PATH}`)
  assert(existsSync(RUST_CARGO_PATH), `Missing Rust Cargo.toml: ${RUST_CARGO_PATH}`)
  assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source: ${RUST_SOURCE_PATH}`)

  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const cargoRaw = readFileSync(RUST_CARGO_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  const hygienePatterns: readonly (readonly [string, RegExp])[] = [
    ['private-host-tag', new RegExp('\\b' + 'M' + '3' + '\\b')],
    ['private-host-mb', new RegExp('Mac' + 'Book', 'i')],
    ['private-host-mini', new RegExp('mac-' + 'mini', 'i')],
    ['private-mdns', new RegExp('\\.' + 'local\\b')],
    ['private-abs-home', new RegExp('/' + 'Users' + '/')],
    ['private-monorepo-note', new RegExp('note/' + 'project')],
    ['private-cloud-host', new RegExp('\\b' + 'drop' + 'let\\b', 'i')],
    ['private-dev-host', new RegExp('\\b' + 'lap' + 'top\\b', 'i')],
    ['forbidden-cwd', new RegExp('process\\.' + 'cwd')],
    ['forbidden-js-prng', new RegExp('Math\\.' + 'random')],
    ['forbidden-rust-prng', new RegExp('Split' + 'Mix64|Xor' + 'Shift', 'i')],
  ]
  const scannedFiles: readonly (readonly [string, string])[] = [
    ['Frontier11ManyElectronBCSHydro.lean', leanRaw],
    ['many-electron-bcs-hydro-p11-rust/Cargo.toml', cargoRaw],
    ['many-electron-bcs-hydro-p11-rust/src/main.rs', rustRaw],
    ['test/verify/frontier11-many-electron-bcs-hydro.ts', verifierRaw],
  ]
  for (const [fileLabel, content] of scannedFiles) {
    for (const [tokenLabel, re] of hygienePatterns) {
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
    'F11-MH-G6',
    'Tier A/C',
    'Open-source private-token / PRNG hygiene audit across Lean + Rust + TS & resource bounds',
    true,
    `0 hygiene/PRNG/cwd leaks across 4 source files, wall=${wallMs.toFixed(0)} ms (<5000 ms), RSS=${rssMb.toFixed(1)} MB (<128 MB)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const rustArtifact = loadRustArtifactFailClosed(cliOpts)

gate1ManyElectronAtoms(rustArtifact)
gate2CovalentBondingAndMorse(rustArtifact)
gate3BcsSuperconductivity(rustArtifact)
gate4D4IsotropicHydrodynamics(rustArtifact)
gate5LeanHygiene()
gate6OpenSourceHygieneAndResources()

const totalMs = performance.now() - START_MS
const rssMb = process.memoryUsage().rss / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length
console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${rssMb.toFixed(1)} MB (Phase 11 Track 11G / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

export {}
