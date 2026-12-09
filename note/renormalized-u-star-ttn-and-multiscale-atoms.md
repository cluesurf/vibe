# Renormalized `U_*` Tree-Tensor-Network Decimation and Multiscale Atoms

Literal single-tick direct simulation spanning the `10²⁵` Planck-to-Bohr ratio (`3.5097 × 10⁷⁶` 3D lattice sites inside a `10 a₀` atomic box) remains physically impossible on any finite computer. Exact-error certified real-space block-spin and Tree-Tensor-Network (TTN) renormalization defeats that `3.51 × 10⁷⁶`-site ceiling algorithmically by executing `N_RG = 84` consecutive scale-doubling operator decimations (`2⁸⁴ = 1.9343 × 10²⁵`, achieving `4.1783 × 10⁷⁴×` step compression and `2.9016 × 10⁷²×` active-DOF compression at bond dimension `χ = 12`), carrying an explicit Schur-complement truncation error certificate `ε_n = ‖(I − P_n) H_n P_n‖_op² / Δ_gap(n)` across every step and feeding the `n = 84` `D₄` Gauss-law effective operator directly into live multi-electron atomic and molecular spectra (`H`, `He`, `H₂⁺`, and `H₂`) with zero external Cornell, Slater, or analytical Coulomb formulas.

Every observable below is cross-checked to `< 10⁻⁹` between the pure TypeScript engine [renormalized-u-star-ttn-and-multiscale-atoms.ts](../code/physics/renormalized-u-star-ttn-and-multiscale-atoms.ts) and the zero-dependency Rust crate [renormalized-u-star-ttn-rust](../code/compute/physics/renormalized-u-star-ttn-rust/src/main.rs) (`5/5` debug and release unit tests, zero external crates, `#![forbid(unsafe_code)]`, `#![deny(warnings)]`, `68.2 ms` full runtime writing `results-full.json` and `57.5 ms` smoke runtime writing `results-smoke.json`), audited fail-closed by [test/verify/renormalized-u-star-ttn-and-multiscale-atoms.ts](../test/verify/renormalized-u-star-ttn-and-multiscale-atoms.ts) (`8/8` gates passing, `10/10` live perturbed-computation mutants killed), and backed by five constructive Lean `4.35.0` headline theorems in [RenormalizedUStarTTNAndMultiscaleAtoms.lean](../code/proof/Vibe/RenormalizedUStarTTNAndMultiscaleAtoms.lean).

## Epistemic Scope Ledger

| Tier | Scope and Verified Claims | Evidence Basis |
| :--- | :--- | :--- |
| **Tier A** | Exact real block-spin isometry composition (`(W₁ W₂)^T (W₁ W₂) = I`) and projected Hamiltonian symmetry (`(W^T H W)^T = W^T H W`), unconditional Schur-complement and Kato-Temple spectral truncation lower bound `E_A x² + λ_D y² − 2 b |x| |y| ≥ E_A − b² / (λ_D − E_A)` with exact telescoping accumulation across `N` steps, exact `84`-step scale-doubling coverage `2⁸⁴ > 19 × 10²⁴` and `> 10⁷⁴×` algorithmic compression against the `(32 × 10²⁴)³ > 3.2 × 10⁷⁶` Tier C ceiling, exact 3D `D₄` 18-neighbor fourth-moment rotational isotropy `2 |k|⁴` versus cubic `ℤ³` defect (`6 ≠ 18`) and `84`-step anisotropy advantage `4⁸⁴ > 3 × 10⁵⁰`, exact Helium two-electron Pauli antisymmetry (`ψ_T(x, x) = 0`) and live Coulomb repulsion shift, and exact `H₂` covalent bonding minimum criterion with repulsive inner wall, positive dissociation energy, and unbound Pauli `³Σ_u⁺` triplet control | Five kernel-checked Lean `4.35.0` theorems (`thm_rusttn_*`, zero `sorry`, `admit`, `axiom`, `opaque`, `native_decide`, `unsafe`, `implemented_by`, `lemma`, or `open Classical`), independent TS/Rust parity (`< 10⁻⁹`), and `10/10` live perturbed-computation mutants killed |
| **Tier B** | Exact-error certified binary TTN decimation on literal microscopic `U_*` `ℤ₃` link-matter blocks (`N = 8, 16, 32` 1D blocks plus a `2 × 2 × 2` 3D `D₄` cube, full-`χ` parity `6.66 × 10⁻¹⁵`, all compressed `χ` strictly bounded by `∑ ε_n`, `518.47×` error jump under aggressive `χ = 1` truncation, and certification rejection under bad-projector control), continuous `84`-step RG operator flow (`n = 0..84`) with explicit per-step regime tags, `2`-loop QCD running (`α_s(M_Z) = 0.118000`) and exact piecewise-analytic `1`-loop QED running (`α_em(IR) = 1 / 137.035999084`), live per-step Schur-complement cumulative error `ε_cum(84) = 0.057889`, and live `n = 84` `D₄` Gauss-law spectra for `H` (`8.863×` cleaner `D₄` isotropy on `L = 12`), `He` (`¹S` vs Pauli `³S`), `H₂⁺`, and `H₂` (`¹Σ_g⁺` covalent bond vs unbound Pauli `³Σ_u⁺`) | Deterministic pure Rust (`results-full.json`, `results-smoke.json`) and independent pure TypeScript engine verified fail-closed |
| **Tier C** | Explicitly **OPEN** boundaries: literal un-renormalized single-tick simulation of `3.5097 × 10⁷⁶` 3D Planck-scale sites remains physically impossible (`direct_planck_to_bohr_single_tick_simulation_possible = false`), and the non-perturbative `SU(3)` QCD hadronization step at `n = 66..68` (`r ≈ 1.19 fm .. 4.77 fm`) is explicitly tagged as a non-perturbative bridge rather than derived analytically from scratch (`qcd_confinement_step_derived_analytically_from_scratch = false`) | Explicitly encoded in `epistemic_ledger`, step-level `regime_tag`, Lean `Does not prove:` contracts, and enforced fail-closed in the verifier |

## Part 1 Exact-Error Certified Microscopic `U_*` TTN Decimation

Starting directly from the literal microscopic `U_*` `ℤ₃` link-matter Hamiltonian `H₀` (`d_loc = 3` electric-flux states `E ∈ {0, +1, −1}`, electric Casimir `g_E² C₂(E)` with `g_E² = 1.20` and `C₂(±1) = 4/3`, magnetic plaquette mixing `−t_mag (P + P†)`, covariant hopping `−t_hop`, flux-assisted hopping `−t_cov`, `D₄`-projected next-nearest-neighbor hopping `−t_nnn`, and center-anchored link-string tension `σ_str |x − x_c|`), exact binary-tree isometric block-spin decimation `H_{n+1} = W_n^T H_n W_n` is verified on `N = 2³ = 8` (`dim = 24`), `N = 2⁴ = 16` (`dim = 48`), `N = 2⁵ = 32` (`dim = 96`), and a 3D `2 × 2 × 2` `D₄`-projected cube (`dim = 24`).

Across every full-`χ` run, TTN diagonalization matches full-space exact diagonalization to `max |E₀,TTN − E₀,exact| = 6.661 × 10⁻¹⁵` (`< 10⁻¹²`) and `max |Gap_TTN − Gap_exact| = 4.441 × 10⁻¹⁵`, with global isometry deviation `max ‖W_n^T W_n − I‖_F = 2.100 × 10⁻¹⁴`. Every compressed bond dimension strictly satisfies the Schur-complement spectral bound `0 ≤ E₀,TTN(χ) − E₀,exact ≤ ∑_n ε_n` where `ε_n = ‖(I − P_n) H_n P_n‖_op² / (λ_min(D_n) − E₀(H_{n+1}))`:

| Block and Bond Dimension `χ` | Exact `E₀` | TTN `E₀` | `\|E₀,TTN − E₀\|` | Certified `∑ ε₀` | Certified |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **`1D N = 8` (`χ = 24` full)** | `−0.770481` | `−0.770481` | `8.882 × 10⁻¹⁶` | `0.000000` | `true` |
| **`1D N = 8` (`χ = 8`)** | `−0.770481` | `−0.770094` | `0.000387` | `0.003006` | `true` |
| **`1D N = 16` (`χ = 48` full)** | `−0.772285` | `−0.772285` | `6.661 × 10⁻¹⁵` | `0.000000` | `true` |
| **`1D N = 16` (`χ = 8`)** | `−0.772285` | `−0.771813` | `0.000471` | `0.065513` | `true` |
| **`1D N = 32` (`χ = 96` full)** | `−0.772285` | `−0.772285` | `8.882 × 10⁻¹⁶` | `0.000000` | `true` |
| **`1D N = 32` (`χ = 4`)** | `−0.772285` | `−0.769405` | `0.002879` | `0.197677` | `true` |
| **`1D N = 32` (`χ = 6`)** | `−0.772285` | `−0.770548` | `0.001736` | `0.161568` | `true` |
| **`1D N = 32` (`χ = 8`)** | `−0.772285` | `−0.771812` | `0.000472` | `0.132624` | `true` |
| **`1D N = 32` (`χ = 12`)** | `−0.772285` | `−0.772222` | `6.252 × 10⁻⁵` | `0.057879` | `true` |
| **`3D 2×2×2 D₄` (`χ = 24` full)** | `−0.537485` | `−0.537485` | `2.220 × 10⁻¹⁶` | `0.000000` | `true` |
| **`3D 2×2×2 D₄` (`χ = 6`)** | `−0.537485` | `−0.537485` | `1.332 × 10⁻¹⁵` | `0.000773` | `true` |
| **Control `N = 32` aggressive `χ = 1`** | `−0.772285` | `−0.739869` | `0.032415` (`518.47×` jump) | `0.255364` (gap fail) | `bound_gap = false` |
| **Control `N = 32` bad projector `χ = 8`** | `−0.772285` | `+6.651258` | `7.423543` | `Δ_gap = −2.801463` | `false` |

## Part 2 Continuous 84-Step Scale-Doubling Renormalized Operator Flow

Executing `N_RG = 84` consecutive scale-doubling steps (`2⁸⁴ = 1.934281 × 10²⁵`) bridges `ℓ_P = 1.616255 × 10⁻³⁵ m` (`M_Pl = 1.22089 × 10¹⁹ GeV`) to `r₈₄ = 3.126292 × 10⁻¹⁰ m = 5.907835 a₀`, replacing a literal `3.509730 × 10⁷⁶`-site `10 a₀` 3D lattice with `84` renormalized operator steps (`4.178250 × 10⁷⁴×` step compression and `2.901563 × 10⁷²×` active-DOF compression at `χ = 12`). Every step `n = 0..84` carries an explicit regime tag so no crossover seam is hidden:

1. **Exact Microscopic TTN Decimation (`n = 0..4`):** Tagged `exact_microscopic_ttn_block_decimation`, sourcing `ε_step(0..4)` literally from Part 1's `N = 32`, `χ = 12` microscopic block decimation (`∑_{0..4} ε_step = 0.057879`).
2. **Perturbative Two-Loop UV-to-QCD RG (`n = 5..65`):** Tagged `perturbative_two_loop_rg_uv_to_qcd`, integrating 2-loop `SU(3)` running across quark flavor thresholds (`α_s(M_Z) = 0.118000`) and exact piecewise-analytic 1-loop `U(1)` QED running (`α_em(M_Pl) = 0.016240`), with live `8 × 8 → 4 × 4` block-RG Schur-complement certification at every step.
3. **Non-Perturbative QCD Hadronization Bridge (`n = 66..68`):** Tagged `nonperturbative_qcd_hadronization_bridge` starting at `r₆₆ = 1.192586 fm` (`μ₆₆ = 0.165461 GeV`), where color-charged flux saturates into color-singlet nuclei and hands long-range dynamics to the surviving `U(1)` Gauss-law field.
4. **Atomic `U(1)` `D₄` Gauss Effective Flow (`n = 69..84`):** Tagged `atomic_u1_gauss_effective_rg_flow`, freezing cleanly at the physical atomic fine-structure constant `α_em(84) = 0.007297352569284` (`1 / 137.035999084`), `t_eff(84) = 1.000000`, `m_eff(84) = 0.000511 GeV`, and total cumulative certified truncation bound `ε_cum(84) = 0.057889` (`all_85_points_certified = true`).

Along the entire `84`-step trajectory, the 3D `D₄` stencil's `O(a⁴)` rotational anisotropy contracts by exact `1/16 = 0.0625` per doubling step (`c_D4(0) = 3.8123 × 10⁻⁵ → c_D4(84) = 2.7234 × 10⁻¹⁰⁶`), whereas cubic `ℤ³` `O(a²)` anisotropy contracts by only `1/4 = 0.25` per step (`c_Z3(0) = 0.013735 → c_Z3(84) = 3.6711 × 10⁻⁵³`), yielding a `3.741444 × 10⁵⁰×` (`4⁸⁴ = 2¹⁶⁸`) rotational-isotropy advantage for `D₄` at the atomic scale.

## Part 3 Live Renormalized Multi-Electron Atomic and Molecular Spectra

Feeding `t_eff(84) = 1.0` and `g_eff(84) = α_em(84)` directly into live lattice Gauss-law Poisson and exact multi-electron Fock solvers produces Hydrogen (`H`), Helium (`He`), `H₂⁺`, and `H₂` spectra with zero external Slater or analytical Coulomb formulas:

1. **Hydrogen (`H`) on 3D `D₄` vs `ℤ³` Lattice Gauss-Law Potential (`L = 12` full, `L = 8` smoke):** Real-space discrete Gauss residuals are `7.772 × 10⁻¹⁶` (`D₄`) and `8.882 × 10⁻¹⁶` (`ℤ³`). At equal Euclidean radius `|r| = 3` (`(3, 0, 0)` vs `(2, 2, 1)`), the `D₄` potential reduces anisotropy by `8.863108×` (`0.011886` vs `0.105345` on `ℤ³`). Exact `O_h` irrep diagonalization lifted back to all `1,728` sites (`max residual = 2.108 × 10⁻¹⁴`) yields strictly bound orbitals `E_1s = −13.076871 < E_2s = −1.400153 < E_2p = −0.678886 < 0` on `D₄` (compared to `−8.059864 < −1.131134 < −0.638714` on `ℤ³`).
2. **Helium (`He`, `Z = 2`) Two-Electron Singlet vs Pauli-Forbidden Triplet:** Using the exact 3D `D₄` Gauss-law Green's function (`L_green = 24` full, `20` smoke) on `M = 12` (`10` smoke) sites with live electron-electron repulsion `+V_D4(|x₁ − x₂|)` and nuclear charge `Z = 2`, the `1s²` spin-singlet stabilizes at `E_He(¹S) = −11.821872` (on-site double occupancy `0.813647`), shifted by live positive Coulomb repulsion `+4.540743` above the non-interacting baseline `2 E_He+(1s) = −16.362616`. Pauli antisymmetry forces exact zero double occupancy (`0.0`) on the spin-aligned `1s 2s` triplet at `E_He(³S) = −8.414363` (singlet-triplet splitting `3.407510`). The second electron remains strictly bound with first ionization energy `IE₁(He) = 3.640565`, strictly exceeding Hydrogen's `IE₁(H) = 3.446889` on the same `D₄` slice.
3. **`H₂⁺` and `H₂` Born-Oppenheimer Potential Energy Curves (`R = 0..6`, `M = 14`):** Scanning nuclear separation `R = 0..6` with live nuclear-nuclear repulsion `+V_D4(R)` and two-electron `+V_D4(|x₁ − x₂|)` produces genuine bonding minima for both `H₂⁺` and `H₂` singlet, contrasted directly against an unbound repulsive Pauli `³Σ_u⁺` triplet:

| Separation `R` | `H₂⁺` Bonding `1σ_g` | `H₂⁺` Antibonding `1σ_u` | `H₂` Singlet `¹Σ_g⁺` | `H₂` Pauli Triplet `³Σ_u⁺` | Triplet Double Occ |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **`0` (inner wall)** | `−3.217558` | `+4.023458` | `−6.858122` | `−3.460429` | `0.0` |
| **`1` (`R_eq`)** | `−4.146965` | `−2.250434` | `−7.262965` | `−6.467946` | `0.0` |
| **`2`** | `−3.678771` | `−3.206825` | `−6.926802` | `−6.856504` | `0.0` |
| **`3`** | `−3.507821` | `−3.398185` | `−6.895240` | `−6.890778` | `0.0` |
| **`4`** | `−3.461791` | `−3.437975` | `−6.893703` | `−6.893460` | `0.0` |
| **`5`** | `−3.450871` | `−3.445896` | `−6.893728` | `−6.893716` | `0.0` |
| **`6` (dissoc)** | `−3.448239` | `−3.447224` | `−6.893740` | `−6.893739` | `0.0` |

At equilibrium `R_eq = 1`, `H₂⁺` exhibits inner-wall barrier `0.929408`, dissociation energy `D_e(H₂⁺) = 0.698726`, and antibonding gap `1.896531`. Two-electron `H₂` (`¹Σ_g⁺`) exhibits inner-wall barrier `0.404843`, covalent dissociation energy `D_e(H₂) = 0.369225`, and singlet-triplet exchange splitting `0.795019`, while the Pauli triplet `³Σ_u⁺` remains strictly above its dissociated asymptote at every `R < 6` (`h2_triplet_is_unbound = true`, `0.0` double occupancy everywhere).

## Constructive Lean `4.35.0` Theorems

All five public headline theorems in [RenormalizedUStarTTNAndMultiscaleAtoms.lean](../code/proof/Vibe/RenormalizedUStarTTNAndMultiscaleAtoms.lean) carry explicit `Scope:` and `Does not prove:` contracts and compile cleanly under Lean `4.35.0` with zero warnings:

1. `Vibe.RenormalizedUStarTTNAndMultiscaleAtoms.thm_rusttn_isometric_block_decimation_rayleigh_and_schur_error_bound`
2. `Vibe.RenormalizedUStarTTNAndMultiscaleAtoms.thm_rusttn_scale_doubling_84_step_compression_and_tier_c_ceiling`
3. `Vibe.RenormalizedUStarTTNAndMultiscaleAtoms.thm_rusttn_d4_o_a4_vs_z3_o_a2_rg_anisotropy_suppression`
4. `Vibe.RenormalizedUStarTTNAndMultiscaleAtoms.thm_rusttn_helium_two_electron_pauli_exclusion_and_coulomb_repulsion`
5. `Vibe.RenormalizedUStarTTNAndMultiscaleAtoms.thm_rusttn_h2_covalent_bonding_minimum_and_pauli_triplet_repulsion`
