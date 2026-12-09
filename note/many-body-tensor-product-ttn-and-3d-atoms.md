# Many-Body Tensor-Product TTN and Full 3D `D₄` Two-Electron Atoms

This module closes two explicit structural boundaries left open by earlier single-particle direct-sum decimation and 1D axial-slice atomic studies. First, Part 1 builds a genuine **many-body `3^N` tensor-product Tree Tensor Network (`d_pair = d_L × d_R`)** on the true exponential Hilbert space `ℋ_N = (ℂ³)^{⊗ N}` (`N = 4, 6, 8, 10`, dimensions `81`, `729`, `6,561`, and `59,049`) for the interacting chiral `ℤ₃` clock / Potts-`U_*` Hamiltonian with canonical variational tree sweeps, full-`3^N` matrix-free Lanczos exact diagonalization, live energy-variance Kato-Temple and Weinstein lower bounds, and exact central-cut Schmidt entanglement entropy against an unentangled `χ = 1` product control. Second, Part 2 eliminates the 1D axial-slice restriction by solving **Hydrogen (`H`), Helium (`He⁺`, `He`), `H₂⁺`, and `H₂` directly on the full 3D `D₄` periodic lattice** (`L = 12`, `1,728` sites full and `L = 8`, `512` sites smoke) with one unified dimensionless Coulomb coupling `g_coul = 14.0`, exact 3D Gauss-law Coulomb kernel `V_{D4}(r)`, LCAO-seeded block-Lanczos 3D molecular orbitals (`M = 6`), fast 3D DFT 4-index Coulomb integrals `(pq|rs)`, Restricted Hartree-Fock (RHF), antisymmetrized Full Configuration Interaction (FCI), exact 3D Hund ortho-para exchange splitting, static correlation diagnosis, and 3D `D₄` versus `ℤ³` rotational invariance of the `H₂` bond energy.

Every observable is cross-checked to `< 10⁻⁹` between the pure TypeScript engine [many-body-tensor-product-ttn-and-3d-atoms.ts](../code/physics/many-body-tensor-product-ttn-and-3d-atoms.ts) and the zero-dependency Rust crate [many-body-ttn-3d-atoms-rust](../code/compute/physics/many-body-ttn-3d-atoms-rust/src/main.rs) (`5/5` debug and release unit tests, zero external crates, `#![forbid(unsafe_code)]`, `#![deny(warnings)]`, writing `results-full.json` and `results-smoke.json`), audited fail-closed by [test/verify/many-body-tensor-product-ttn-and-3d-atoms.ts](../test/verify/many-body-tensor-product-ttn-and-3d-atoms.ts) (`7/7` gates passing, `10/10` live perturbed-computation mutants killed), and backed by five constructive Lean `4.35.0` headline theorems in [ManyBodyTensorProductTTNAnd3DAtoms.lean](../code/proof/Vibe/ManyBodyTensorProductTTNAnd3DAtoms.lean).

## Epistemic Scope Ledger

| Tier | Scope and Verified Claims | Evidence Basis |
| :--- | :--- | :--- |
| **Tier A** | Exact exponential Hilbert-space scaling `3⁴ = 81`, `3⁶ = 729`, `3⁸ = 6,561`, `3¹⁰ = 59,049`, strict Kronecker dominance `d_L + d_R < d_L · d_R` for `d_L, d_R ≥ 3`, and polynomial-vs-exponential separation `n · 18³ < 3^n` for all `n ≥ 11`, exact variational Rayleigh-Ritz upper bound `e₀ ≤ E_TTN`, energy variance identity `σ_H² = ⟨H²⟩ − ⟨H⟩² ≥ 0`, exact Kato-Temple lower bound `E_TTN − σ_H² / (e₁ − E_TTN) ≤ e₀`, and Weinstein bound `E_TTN − √σ_H² ≤ e₀`, exact Schmidt entanglement entropy `S_vN = 0` for `χ = 1` product states and `0 < 1 − ∑ p_i² ≤ S_vN(p)` for any entangled state, exact two-electron FCI dimensions `M(M+1)/2 + M(M−1)/2 = M²` (`21 + 15 = 36` at `M = 6`) with strictly positive Fourier-space 3D exchange integral `K₁₂ > 0` and Hund ordering `E(³S) < E(¹S_exc)`, and exact 3D `D₄` fourth-moment isotropy `2 |k|⁴` on the Pythagorean pair `(3,0,0)` versus `(2,2,1)` (`162 = 162` on `D₄` versus `162 ≠ 66` on `ℤ³`) with exact point-group invariance of 3D two-electron integrals `(pq\|rs)` | Five kernel-checked Lean `4.35.0` theorems (`thm_mbtn_*`, zero `sorry`, `admit`, `axiom`, `opaque`, `native_decide`, `unsafe`, `implemented_by`, `lemma`, or `open Classical`), independent TS/Rust parity (`< 10⁻⁹`), and `10/10` live perturbed-computation mutants killed |
| **Tier B** | Genuine many-body `3^N` tensor-product TTN variational convergence across `N = 4, 6, 8, 10` (`dim = 81` to `59,049`, `J = 0.65`, `h = 1.0`, `g_chiral = 0.15`), matching full-`3^N` matrix-free Lanczos ED (`max ed_res0 = 7.744 × 10⁻¹⁴`, `max ed_res1 = 2.176 × 10⁻¹³`, both `< 10⁻¹¹` across all four sizes) to `6.118521 × 10⁻⁷` at `N = 10, χ = 18` with certified Kato-Temple bracket width `6.044916 × 10⁻⁶`, `15.924757×` parameter compression at `N = 10, χ = 12` (`3,708` parameters vs `59,049` amplitudes, error `8.848851 × 10⁻⁶`), and central-cut Schmidt entropy `S_vN = 0.176082` versus `0.0` for the `χ = 1` product control, plus full 3D `D₄` two-electron level-shifted RHF (`max ‖[F, P]‖_F = 7.453 × 10⁻¹²`) and FCI for `H`, `He⁺`, `He`, `H₂⁺`, and `H₂` on `L = 12` (`1,728` sites) with unified `g_coul = 14.0`, discrete Gauss residual `1.443 × 10⁻¹⁵`, core orbital eigen-residual `1.392 × 10⁻¹³` and all-orbital eigen-residual `6.782 × 10⁻¹³` (both `< 10⁻¹¹`), `8.863108×` cleaner `D₄` potential isotropy, bound `He` (`IE₁(He) = 2.387990 > IE₁(H) = 2.343054`), positive 3D Hund ortho-para splitting `0.031073` (`K₁₂ = 0.016961`), bound covalent `H₂` singlet (`D_e = 0.031436`, inner wall `0.039937`) against unbound Pauli `³Σ_u⁺` triplet everywhere, static RHF correlation error `1.841798` at `R = 5`, and `29.597967×` cleaner `D₄` rotational isotropy of `H₂` at equal radius `|R| = 3` | Deterministic pure Rust (`results-full.json`, `results-smoke.json`) and independent pure TypeScript engine verified fail-closed |
| **Tier C** | Explicitly **OPEN** boundaries: analytic infinite-volume continuum `a → 0⁺` derivation, multi-nuclear relativistic QED radiative corrections (Lamb shift and spin-orbit fine structure), and many-body `3^N` exact diagonalization beyond desktop memory (`N ≥ 16`) | Explicitly encoded in `epistemic_ledger`, Lean `Does not prove:` contracts, and enforced fail-closed in the verifier |

## Part 1 Many-Body `3^N` Tensor-Product Tree Tensor Network

Part 1 solves the interacting chiral `ℤ₃` clock / Potts-`U_*` many-body Hamiltonian on the full exponential tensor-product Hilbert space `ℋ_N = (ℂ³)^{⊗ N}` (`dim = 3^N`) with parameters `J = 0.65`, `h = 1.0`, and `g_chiral = 0.15`:

```
H = -J sum_{i=0}^{N-2} (Z_i Z_{i+1}^dag + Z_i^dag Z_{i+1}) - h sum_{i=0}^{N-1} (X_i + X_i^dag) + g_chiral sum_{i=0}^{N-2} i (Z_i Z_{i+1}^dag - Z_i^dag Z_{i+1})
```

Writing `Z = C + i S` with real diagonal `3 × 3` matrices `C = diag(1, −1/2, −1/2)` and `S = diag(0, √3/2, −√3/2)` yields an exact real symmetric operator with rank-4 Kronecker boundary coupling `H_int(L, R) = −2 J (C_L ⊗ C_R + S_L ⊗ S_R) + 2 g_chiral (C_L ⊗ S_R − S_L ⊗ C_R)`. Every internal binary-tree node merges its children strictly by Kronecker tensor product (`d_pair = d_L × d_R`, never direct-sum `d_L + d_R`), maintains machine-precision isometries `W_u^T W_u = I` (`max ‖W^T W − I‖_F = 2.116 × 10⁻¹⁵`), and optimizes tensors by canonical variational tree sweeps. Each converged TTN state is contracted back into `ℝ^{3^N}` to verify `|E_tree − ⟨ψ_TTN|H|ψ_TTN⟩| ≤ 6.715 × 10⁻¹³`, compute exact energy variance `σ_H² = ‖(H − E_TTN)|ψ_TTN⟩‖²`, and certify exact Kato-Temple and Weinstein lower bounds against full-`3^N` matrix-free Lanczos exact diagonalization.

Across all four system sizes (`N = 4, 6, 8, 10`), variational bounds `E_0^TTN(χ) ≥ E_0^exact`, strict monotonic convergence with `χ`, and certified Kato-Temple brackets `E_temple(χ) ≤ E_0^exact ≤ E_0^TTN(χ)` hold unconditionally. At `N = 10` (`dim = 59,049`, exact `E_0 = −21.485135460`, exact gap `Δ = 1.455343`):

| Bond Dimension `χ` | TTN Params | Compression | `E₀^TTN` | `\|E₀^TTN − E₀\|` | Energy `σ_H²` | Temple Lower Bound | Central `S_vN` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`1` (product)** | `45` | `1312.20×` | `−20.630715` | `0.854421` | `4.462145` | `−28.056212` | `0.000000` |
| **`3`** | `225` | `262.44×` | `−21.310791` | `0.174344` | `0.893653` | `−22.008413` | `0.001372` |
| **`6`** | `900` | `65.61×` | `−21.466879` | `0.018256` | `0.190818` | `−21.599660` | `0.156237` |
| **`9`** | `2,349` | `25.14×` | `−21.485044` | `9.129207 × 10⁻⁵` | `6.114005 × 10⁻⁴` | `−21.485464` | `0.175798` |
| **`12`** | `3,708` | `15.924757×` | `−21.485127` | `8.848851 × 10⁻⁶` | `9.945709 × 10⁻⁵` | `−21.485195` | `0.176052` |
| **`18`** | `7,452` | `7.923913×` | `−21.485135` | `6.118521 × 10⁻⁷` | `8.797420 × 10⁻⁶` | `−21.485141` | `0.176082` |

Summary across all four system sizes at maximum tested bond dimension:

| Sites `N` | `dim = 3^N` | Exact `E₀` | Exact Gap `Δ` | Best `χ` | `\|E₀^TTN − E₀\|` | Temple Width | Central `S_vN` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`4`** | `81` | `−8.489277` | `1.771848` | `9` | `1.776 × 10⁻¹⁵` | `0.000000` | `0.170178` |
| **`6`** | `729` | `−12.821198` | `1.588839` | `18` | `1.066 × 10⁻¹⁴` | `7.994 × 10⁻¹⁴` | `0.174876` |
| **`8`** | `6,561` | `−17.153166` | `1.502657` | `18` | `1.990 × 10⁻¹³` | `1.229 × 10⁻¹²` | `0.175865` |
| **`10`** | `59,049` | `−21.485135` | `1.455343` | `18` | `6.118521 × 10⁻⁷` | `6.044916 × 10⁻⁶` | `0.176082` |

## Part 2 Full 3D `D₄` Two-Electron RHF and FCI for `H` `He` `H₂⁺` and `H₂`

Part 2 solves the full 3D periodic `D₄`-projected 18-neighbor lattice (`L = 12`, `1,728` sites full, kinetic operator `T = (1/2)(−Δ_{D4})`) with one unified dimensionless Coulomb coupling `g_coul = 14.0` across every atomic and molecular species. The discrete 3D Gauss-law Poisson equation `(−Δ) G(r) = δ_{r,0} − 1/L³` is solved by exact 3D cosine transform with real-space residuals `1.443 × 10⁻¹⁵` (`D₄`) and `1.121 × 10⁻¹⁵` (`ℤ³`), shifted to `V(r) = G(r) − G(L/2, L/2, L/2) ≥ 0` so every Fourier mode `V̂(k) > 0` is strictly positive definite. At equal Euclidean radius `|r| = 3` (`(3,0,0)` versus `(2,2,1)`), the 3D `D₄` Coulomb potential is `8.863108×` more rotationally isotropic than cubic `ℤ³` (`0.011886` vs `0.105345`).

LCAO-seeded block-Lanczos extracts the lowest `M = 6` orthonormal 3D molecular orbitals (`max_core_residual = 1.392 × 10⁻¹³`, `max_all_orbital_residual = 6.782 × 10⁻¹³`, both strictly `< 10⁻¹¹` across every orbital `m = 0..M−1`), and fast 3D complex DFT convolution evaluates all `6⁴` four-index two-electron Coulomb integrals `(pq|rs) = (g_coul / L³) ∑_k V̂(k) Re(ρ̂*_{pq}(k) ρ̂_{rs}(k))` (verified against direct `O(L⁶)` real-space double summation on `L = 4` to `< 10⁻¹¹`) to assemble exact Saunders-Hillier level-shifted Restricted Hartree-Fock (`max ‖[F, P]‖_F = 7.453 × 10⁻¹²`, positive-definite orbital Hessian and strict variational ordering `E_FCI ≤ E_RHF ≤ E_bare` at every geometry) and antisymmetrized Full Configuration Interaction (`21` singlet states and `15` triplet states):

1. **Full 3D `D₄` Hydrogen (`H`, `Z = 1`):** Strictly bound `1s`, `2s`, and `2p` shells `E_1s = −2.343054 < E_2s = −0.160497 < E_2p = −0.001819 < 0` (`IE₁(H) = 2.343054`).
2. **Full 3D `D₄` Helium (`He⁺` and `He`, `Z = 2`):** One-electron `He⁺` yields `E_1s = −6.538436 < E_2s = −0.700077 < E_2p = −0.339443 < 0`. Two-electron FCI stabilizes the `1s²` singlet at `E_FCI(He ¹S) = −8.926425`, strictly below both RHF (`E_RHF = −8.925132`, correlation energy `E_corr = −0.001293`) and `He⁺`, giving positive first ionization energy `IE₁(He) = 2.387990 > IE₁(H) = 2.343054`, live Coulomb repulsion shift `+4.150446` above `2 E_0(He⁺) = −13.076871`, and on-site double occupancy `0.936573` versus exact `0.0` for the Pauli triplet. Exact 3D exchange (`K₁₂ = 0.016961 > 0`, `J₁₁ = 4.202828`, `J₁₂ = 0.637040`) produces Hund's rule ortho-para splitting `E_FCI(1s2s ³S) = −6.709005 < E_FCI(1s2s ¹S) = −6.677932` (`ΔE_Hund = 0.031073`).
3. **Full 3D `D₄` `H₂⁺` and `H₂` Born-Oppenheimer Potential Curves (`R = 0..5`, unified `g_coul = 14.0`):**

| Separation `R` | `H₂⁺` `1σ_g` | `H₂⁺` `1σ_u` | `H₂` RHF | `H₂` FCI Singlet `¹Σ_g⁺` | `H₂` FCI Triplet `³Σ_u⁺` | `E_corr = E_FCI − E_RHF` | Triplet Double Occ |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`0` (wall)** | `−2.289617` | `+3.548742` | `−4.676314` | `−4.677607` | `−2.460187` | `−0.001293` | `0.0` |
| **`1` (`R_eq`)** | `−2.522096` | `−2.117014` | `−3.594321` | `−4.717543` | `−4.654308` | `−1.123222` | `0.0` |
| **`2`** | `−2.370178` | `−2.316108` | `−3.125248` | `−4.685914` | `−4.684400` | `−1.560666` | `0.0` |
| **`3`** | `−2.346649` | `−2.339838` | `−2.951287` | `−4.685948` | `−4.685920` | `−1.734661` | `0.0` |
| **`4`** | `−2.343598` | `−2.342709` | `−2.877008` | `−4.686074` | `−4.686073` | `−1.809065` | `0.0` |
| **`5`** | `−2.343191` | `−2.343072` | `−2.844302` | `−4.686100` | `−4.686100` | `−1.841798` | `0.0` |

At equilibrium `R_eq = 1`, `H₂⁺` exhibits dissociation energy `D_e(H₂⁺) = 0.179042`, inner-wall barrier `0.232479`, and antibonding gap `0.405081`. Two-electron `H₂` FCI exhibits covalent dissociation energy `D_e(H₂) = 0.031436` below `2 E_0(H) = −4.686107`, inner-wall barrier `0.039937`, and singlet-triplet splitting `0.063235`, while the Pauli triplet `³Σ_u⁺` stays strictly above `2 E_0(H)` at every finite `R` (`h2_triplet_is_unbound = true`, `min(E_triplet − 2 E_H) = 7.411 × 10⁻⁶`, `0.0` double occupancy). Converged symmetric closed-shell RHF satisfies `E_FCI ≤ E_RHF ≤ E_bare(1σ_g²)` with `‖[F, P]‖_F ≤ 7.453 × 10⁻¹²` at every `R` and exhibits the textbook Coulson-Fischer static-correlation dissociation error (`E_RHF − E_FCI = 1.841798` at `R = 5`, approaching `U_H / 2`), whereas full 3D FCI dissociates cleanly to `2 E_0(H)`.

4. **3D `D₄` vs 3D `ℤ³` Rotational Invariance of the `H₂` Bond Energy:**

| Orientation | Vector `(dx, dy, dz)` | `|R|` | `E_FCI(D₄)` | `E_FCI(ℤ³)` | `2 E_H − E(D₄)` | `2 E_H − E(ℤ³)` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **`axial_100`** | `(1, 0, 0)` | `1.000000` | `−4.717543` | `−2.270060` | `0.031436` | `0.191176` |
| **`diag_110`** | `(1, 1, 0)` | `1.414214` | `−4.696418` | `−2.149982` | `0.010311` | `0.071099` |
| **`axial_300`** | `(3, 0, 0)` | `3.000000` | `−4.685948` | `−2.077834` | `−0.000160` | `−0.001049` |
| **`oblique_221`** | `(2, 2, 1)` | `3.000000` | `−4.685966` | `−2.078364` | `−0.000142` | `−0.000520` |

At exact equal Euclidean radius `|R| = 3.000000` (`(3,0,0)` versus `(2,2,1)`), 3D `D₄` reduces rotational splitting of the two-electron `H₂` energy by `29.597967×` compared to cubic `ℤ³` (`1.790 × 10⁻⁵` on `D₄` versus `5.297 × 10⁻⁴` on `ℤ³`), and across the axial `(1,0,0)` versus diagonal `(1,1,0)` bond orientations the binding variation shrinks by `5.68×` (`0.021125` on `D₄` versus `0.120077` on `ℤ³`).

## Constructive Lean `4.35.0` Theorems

All five public headline theorems in [ManyBodyTensorProductTTNAnd3DAtoms.lean](../code/proof/Vibe/ManyBodyTensorProductTTNAnd3DAtoms.lean) carry explicit `Scope:` and `Does not prove:` contracts and compile cleanly under Lean `4.35.0` with zero warnings:

1. `Vibe.ManyBodyTensorProductTTNAnd3DAtoms.thm_mbtn_exponential_hilbert_vs_ttn_parameter_separation`
2. `Vibe.ManyBodyTensorProductTTNAnd3DAtoms.thm_mbtn_variational_rayleigh_ritz_and_temple_weinstein_lower_bound`
3. `Vibe.ManyBodyTensorProductTTNAnd3DAtoms.thm_mbtn_schmidt_entanglement_positivity_and_product_zero`
4. `Vibe.ManyBodyTensorProductTTNAnd3DAtoms.thm_mbtn_two_electron_fci_dimensions_and_hund_exchange_splitting`
5. `Vibe.ManyBodyTensorProductTTNAnd3DAtoms.thm_mbtn_3d_d4_isotropy_invariance_of_coulomb_and_two_electron_integrals`
