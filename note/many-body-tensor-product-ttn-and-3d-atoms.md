# Many-Body Tensor-Product TTN and Full 3D $`D_4`$ Two-Electron Atoms

This module closes two explicit structural boundaries left open by earlier single-particle direct-sum decimation and 1D axial-slice atomic studies. First, Part 1 builds a genuine **many-body $`3^N`$ tensor-product Tree Tensor Network ($`d_{\mathrm{pair}} = d_L \times d_R`$)** on the true exponential Hilbert space $`\mathcal{H}_N = (\mathbb{C}^3)^{\otimes N}`$ ($`N = 4, 6, 8, 10`$, dimensions 81, 729, 6,561, and 59,049) for the interacting chiral $`\mathbb{Z}_3`$ clock / Potts-$`U_*`$ Hamiltonian with canonical variational tree sweeps, full-$`3^N`$ matrix-free Lanczos exact diagonalization, live energy-variance Kato-Temple and Weinstein lower bounds, and exact central-cut Schmidt entanglement entropy against an unentangled $`\chi = 1`$ product control. Second, Part 2 eliminates the 1D axial-slice restriction by solving **Hydrogen ($`H`$), Helium ($`He^+`$, `He`), $`H_2^+`$, and $`H_2`$ directly on the full 3D $`D_4`$ periodic lattice** ($`L = 12`$, 1,728 sites full and $`L = 8`$, 512 sites smoke) with one unified dimensionless Coulomb coupling $`g_{\mathrm{coul}} = 14.0`$, exact 3D Gauss-law Coulomb kernel $`V_{D4}(r)`$, LCAO-seeded block-Lanczos 3D molecular orbitals ($`M = 6`$), fast 3D DFT 4-index Coulomb integrals `(pq|rs)`, Restricted Hartree-Fock (RHF), antisymmetrized Full Configuration Interaction (FCI), exact 3D Hund ortho-para exchange splitting, static correlation diagnosis, and 3D $`D_4`$ versus $`\mathbb{Z}^3`$ rotational invariance of the $`H_2`$ bond energy.

Every observable is cross-checked to $`< 10^{-9}`$ between the pure TypeScript engine [many-body-tensor-product-ttn-and-3d-atoms.ts](../code/physics/many-body-tensor-product-ttn-and-3d-atoms.ts) and the zero-dependency Rust crate [many-body-ttn-3d-atoms-rust](../code/compute/physics/many-body-ttn-3d-atoms-rust/src/main.rs) (5/5 debug and release unit tests, zero external crates, `#![forbid(unsafe_code)]`, `#![deny(warnings)]`, writing `results-full.json` and `results-smoke.json`), audited fail-closed by [test/verify/many-body-tensor-product-ttn-and-3d-atoms.ts](../test/verify/many-body-tensor-product-ttn-and-3d-atoms.ts) (7/7 gates passing, 10/10 live perturbed-computation mutants killed), and backed by five constructive Lean `4.35.0` headline theorems in [ManyBodyTensorProductTTNAnd3DAtoms.lean](../code/proof/Vibe/ManyBodyTensorProductTTNAnd3DAtoms.lean).

## Epistemic Scope Ledger

| Tier | Scope and Verified Claims | Evidence Basis |
| :--- | :--- | :--- |
| **Tier A** | Exact exponential Hilbert-space scaling $`3^4 = 81`$, $`3^6 = 729`$, $`3^8 = 6{,}561`$, $`3^{10} = 59{,}049`$, strict Kronecker dominance $`d_L + d_R < d_L \cdot d_R`$ for $`d_L, d_R \ge 3`$, and polynomial-vs-exponential separation $`n \cdot 18^3 < 3^n`$ for all $`n \ge 11`$, exact variational Rayleigh-Ritz upper bound $`e_0 \le E_{\mathrm{TTN}}`$, energy variance identity $`\sigma_H^2 = \langle H^2\rangle - \langle H\rangle^2 \ge 0`$, exact Kato-Temple lower bound $`E_{\mathrm{TTN}} - \sigma_H^2 / (e_1 - E_{\mathrm{TTN}}) \le e_0`$, and Weinstein bound $`E_{\mathrm{TTN}} - \sqrt{}\sigma_H^2 \le e_0`$, exact Schmidt entanglement entropy $`S_{\mathrm{vN}} = 0`$ for $`\chi = 1`$ product states and $`0 < 1 - \sum p_i^2 \le S_{\mathrm{vN}}(p)`$ for any entangled state, exact two-electron FCI dimensions $`M(M+1)/2 + M(M-1)/2 = M^2`$ ($`21 + 15 = 36`$ at $`M = 6`$) with strictly positive Fourier-space 3D exchange integral $`K_{12} > 0`$ and Hund ordering $`E(^3S) < E(^1S_{\mathrm{exc}})`$, and exact 3D $`D_4`$ fourth-moment isotropy $`2 \vert k\vert ^4`$ on the Pythagorean pair (3,0,0) versus (2,2,1) ($`162 = 162`$ on $`D_4`$ versus $`162 \neq 66`$ on $`\mathbb{Z}^3`$) with exact point-group invariance of 3D two-electron integrals `(pq\|rs)` | Five kernel-checked Lean `4.35.0` theorems (`thm_mbtn_*`, zero `sorry`, `admit`, `axiom`, `opaque`, `native_decide`, `unsafe`, $`implemented_{\mathrm{by}}`$, `lemma`, or `open Classical`), independent TS/Rust parity ($`< 10^{-9}`$), and 10/10 live perturbed-computation mutants killed |
| **Tier B** | Genuine many-body $`3^N`$ tensor-product TTN variational convergence across $`N = 4, 6, 8, 10`$ ($`\dim = 81`$ to 59,049, $`J = 0.65`$, $`h = 1.0`$, $`g_{\mathrm{chiral}} = 0.15`$), matching full-$`3^N`$ matrix-free Lanczos ED ($`\max ed_{\mathrm{res0}} = 7.744 \times 10^{-14}`$, $`\max ed_{\mathrm{res1}} = 2.176 \times 10^{-13}`$, both $`< 10^{-11}`$ across all four sizes) to $`6.118521 \times 10^{-7}`$ at $`N = 10, \chi = 18`$ with certified Kato-Temple bracket width $`6.044916 \times 10^{-6}`$, 15.924757× parameter compression at $`N = 10, \chi = 12`$ (3,708 parameters vs 59,049 amplitudes, error $`8.848851 \times 10^{-6}`$), and central-cut Schmidt entropy $`S_{\mathrm{vN}} = 0.176082`$ versus 0.0 for the $`\chi = 1`$ product control, plus full 3D $`D_4`$ two-electron level-shifted RHF ($`\max \lVert [F, P] \rVert_F = 7.453 \times 10^{-12}`$) and FCI for $`H`$, $`He^+`$, `He`, $`H_2^+`$, and $`H_2`$ on $`L = 12`$ (1,728 sites) with unified $`g_{\mathrm{coul}} = 14.0`$, discrete Gauss residual $`1.443 \times 10^{-15}`$, core orbital eigen-residual $`1.392 \times 10^{-13}`$ and all-orbital eigen-residual $`6.782 \times 10^{-13}`$ (both $`< 10^{-11}`$), 8.863108× cleaner $`D_4`$ potential isotropy, bound `He` ($`IE_1(He) = 2.387990 > IE_1(H) = 2.343054`$), positive 3D Hund ortho-para splitting 0.031073 ($`K_{12} = 0.016961`$), bound covalent $`H_2`$ singlet ($`D_e = 0.031436`$, inner wall 0.039937) against unbound Pauli $`^3\Sigma_u^+`$ triplet everywhere, static RHF correlation error 1.841798 at $`R = 5`$, and 29.597967× cleaner $`D_4`$ rotational isotropy of $`H_2`$ at equal radius $`\vert R\vert = 3`$ | Deterministic pure Rust (`results-full.json`, `results-smoke.json`) and independent pure TypeScript engine verified fail-closed |
| **Tier C** | Explicitly **OPEN** boundaries: analytic infinite-volume continuum $`a \to 0^+`$ derivation, multi-nuclear relativistic QED radiative corrections (Lamb shift and spin-orbit fine structure), and many-body $`3^N`$ exact diagonalization beyond desktop memory ($`N \ge 16`$) | Explicitly encoded in `epistemic_ledger`, Lean `Does not prove:` contracts, and enforced fail-closed in the verifier |

## Part 1 Many-Body $`3^N`$ Tensor-Product Tree Tensor Network

Part 1 solves the interacting chiral $`\mathbb{Z}_3`$ clock / Potts-$`U_*`$ many-body Hamiltonian on the full exponential tensor-product Hilbert space $`\mathcal{H}_N = (\mathbb{C}^3)^{\otimes N}`$ ($`\dim = 3^N`$) with parameters $`J = 0.65`$, $`h = 1.0`$, and $`g_{\mathrm{chiral}} = 0.15`$:

```
H = -J sum_{i=0}^{N-2} (Z_i Z_{i+1}^dag + Z_i^dag Z_{i+1}) - h sum_{i=0}^{N-1} (X_i + X_i^dag) + g_chiral sum_{i=0}^{N-2} i (Z_i Z_{i+1}^dag - Z_i^dag Z_{i+1})
```

Writing $`Z = C + i S`$ with real diagonal $`3 \times 3`$ matrices $`C = \mathrm{diag}(1, -1/2, -1/2)`$ and $`S = \mathrm{diag}(0, \sqrt{3}/2, -\sqrt{3}/2)`$ yields an exact real symmetric operator with rank-4 Kronecker boundary coupling $`H_{\mathrm{int}}(L, R) = -2 J (C_L \otimes C_R + S_L \otimes S_R) + 2 g_{\mathrm{chiral}} (C_L \otimes S_R - S_L \otimes C_R)`$. Every internal binary-tree node merges its children strictly by Kronecker tensor product ($`d_{\mathrm{pair}} = d_L \times d_R`$, never direct-sum $`d_L + d_R`$), maintains machine-precision isometries $`W_u^T W_u = I`$ ($`\max \lVert W^T W - I \rVert_F = 2.116 \times 10^{-15}`$), and optimizes tensors by canonical variational tree sweeps. Each converged TTN state is contracted back into $`\mathbb{R}^{3^N}`$ to verify $`|E_{\mathrm{tree}} - \langle\psi_{\mathrm{TTN}}|H|\psi_{\mathrm{TTN}}\rangle| \le 6.715 \times 10^{-13}`$, compute exact energy variance $`\sigma_H^2 = \lVert (H - E_{\mathrm{TTN}})|\psi_{\mathrm{TTN}}\rangle \rVert^2`$, and certify exact Kato-Temple and Weinstein lower bounds against full-$`3^N`$ matrix-free Lanczos exact diagonalization.

Across all four system sizes ($`N = 4, 6, 8, 10`$), variational bounds $`E_0^{TTN}(\chi) \ge E_0^{exact}`$, strict monotonic convergence with $`\chi`$, and certified Kato-Temple brackets $`E_{\mathrm{temple}}(\chi) \le E_0^{exact} \le E_0^{TTN}(\chi)`$ hold unconditionally. At $`N = 10`$ ($`\dim = 59{,}049`$, exact $`E_0 = -21.485135460`$, exact gap $`\Delta = 1.455343`$):

| Bond Dimension $`\chi`$ | TTN Params | Compression | $`E_0^{TTN}`$ | $`\Vert E_0^{TTN} - E_0\Vert`$ | Energy $`\sigma_H^2`$ | Temple Lower Bound | Central $`S_{\mathrm{vN}}`$ |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **1 (product)** | 45 | 1312.20× | −20.630715 | 0.854421 | 4.462145 | −28.056212 | 0.000000 |
| **3** | 225 | 262.44× | −21.310791 | 0.174344 | 0.893653 | −22.008413 | 0.001372 |
| **6** | 900 | 65.61× | −21.466879 | 0.018256 | 0.190818 | −21.599660 | 0.156237 |
| **9** | 2,349 | 25.14× | −21.485044 | $`9.129207 \times 10^{-5}`$ | $`6.114005 \times 10^{-4}`$ | −21.485464 | 0.175798 |
| **12** | 3,708 | 15.924757× | −21.485127 | $`8.848851 \times 10^{-6}`$ | $`9.945709 \times 10^{-5}`$ | −21.485195 | 0.176052 |
| **18** | 7,452 | 7.923913× | −21.485135 | $`6.118521 \times 10^{-7}`$ | $`8.797420 \times 10^{-6}`$ | −21.485141 | 0.176082 |

Summary across all four system sizes at maximum tested bond dimension:

| Sites $`N`$ | $`\dim = 3^N`$ | Exact $`E_0`$ | Exact Gap $`\Delta`$ | Best $`\chi`$ | $`\Vert E_0^{TTN} - E_0\Vert`$ | Temple Width | Central $`S_{\mathrm{vN}}`$ |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **4** | 81 | −8.489277 | 1.771848 | 9 | $`1.776 \times 10^{-15}`$ | 0.000000 | 0.170178 |
| **6** | 729 | −12.821198 | 1.588839 | 18 | $`1.066 \times 10^{-14}`$ | $`7.994 \times 10^{-14}`$ | 0.174876 |
| **8** | 6,561 | −17.153166 | 1.502657 | 18 | $`1.990 \times 10^{-13}`$ | $`1.229 \times 10^{-12}`$ | 0.175865 |
| **10** | 59,049 | −21.485135 | 1.455343 | 18 | $`6.118521 \times 10^{-7}`$ | $`6.044916 \times 10^{-6}`$ | 0.176082 |

## Part 2 Full 3D $`D_4`$ Two-Electron RHF and FCI for $`H`$ `He` $`H_2^+`$ and $`H_2`$

Part 2 solves the full 3D periodic $`D_4`$-projected 18-neighbor lattice ($`L = 12`$, 1,728 sites full, kinetic operator $`T = (1/2)(-\Delta_{D4})`$) with one unified dimensionless Coulomb coupling $`g_{\mathrm{coul}} = 14.0`$ across every atomic and molecular species. The discrete 3D Gauss-law Poisson equation $`(-\Delta) G(r) = \delta_{r,0} - 1/L^3`$ is solved by exact 3D cosine transform with real-space residuals $`1.443 \times 10^{-15}`$ ($`D_4`$) and $`1.121 \times 10^{-15}`$ ($`\mathbb{Z}^3`$), shifted to $`V(r) = G(r) - G(L/2, L/2, L/2) \ge 0`$ so every Fourier mode $`\hat{V}(k) > 0`$ is strictly positive definite. At equal Euclidean radius $`|r| = 3`$ ((3,0,0) versus (2,2,1)), the 3D $`D_4`$ Coulomb potential is 8.863108× more rotationally isotropic than cubic $`\mathbb{Z}^3`$ (0.011886 vs 0.105345).

LCAO-seeded block-Lanczos extracts the lowest $`M = 6`$ orthonormal 3D molecular orbitals (`max_core_residual = 1.392 × 10⁻¹³`, `max_all_orbital_residual = 6.782 × 10⁻¹³`, both strictly $`< 10^{-11}`$ across every orbital $`m = 0\text{–}M-1`$), and fast 3D complex DFT convolution evaluates all $`6^4`$ four-index two-electron Coulomb integrals $`(pq|rs) = (g_{\mathrm{coul}} / L^3) \sum_k \hat{V}(k) \mathrm{Re}(\hat{\rho}*_{pq}(k) \hat{\rho}_{rs}(k))`$ (verified against direct $`O(L^6)`$ real-space double summation on $`L = 4`$ to $`< 10^{-11}`$) to assemble exact Saunders-Hillier level-shifted Restricted Hartree-Fock ($`\max \lVert [F, P] \rVert_F = 7.453 \times 10^{-12}`$, positive-definite orbital Hessian and strict variational ordering $`E_{\mathrm{FCI}} \le E_{\mathrm{RHF}} \le E_{\mathrm{bare}}`$ at every geometry) and antisymmetrized Full Configuration Interaction (21 singlet states and 15 triplet states):

1. **Full 3D $`D_4`$ Hydrogen ($`H`$, $`Z = 1`$):** Strictly bound 1s, 2s, and `2p` shells $`E_{\mathrm{1s}} = -2.343054 < E_{\mathrm{2s}} = -0.160497 < E_{\mathrm{2p}} = -0.001819 < 0`$ ($`IE_1(H) = 2.343054`$).
2. **Full 3D $`D_4`$ Helium ($`He^+`$ and `He`, $`Z = 2`$):** One-electron $`He^+`$ yields $`E_{\mathrm{1s}} = -6.538436 < E_{\mathrm{2s}} = -0.700077 < E_{\mathrm{2p}} = -0.339443 < 0`$. Two-electron FCI stabilizes the $`1s^2`$ singlet at $`E_{\mathrm{FCI}}(He ^1S) = -8.926425`$, strictly below both RHF ($`E_{\mathrm{RHF}} = -8.925132`$, correlation energy $`E_{\mathrm{corr}} = -0.001293`$) and $`He^+`$, giving positive first ionization energy $`IE_1(He) = 2.387990 > IE_1(H) = 2.343054`$, live Coulomb repulsion shift +4.150446 above $`2 E_0(He^+) = -13.076871`$, and on-site double occupancy 0.936573 versus exact 0.0 for the Pauli triplet. Exact 3D exchange ($`K_{12} = 0.016961 > 0`$, $`J_{11} = 4.202828`$, $`J_{12} = 0.637040`$) produces Hund's rule ortho-para splitting $`E_{\mathrm{FCI}}(1s2s ^3S) = -6.709005 < E_{\mathrm{FCI}}(1s2s ^1S) = -6.677932`$ ($`\Delta E_{\mathrm{Hund}} = 0.031073`$).
3. **Full 3D $`D_4`$ $`H_2^+`$ and $`H_2`$ Born-Oppenheimer Potential Curves ($`R = 0\text{–}5`$, unified $`g_{\mathrm{coul}} = 14.0`$):**

| Separation $`R`$ | $`H_2^+`$ $`1\sigma_g`$ | $`H_2^+`$ $`1\sigma_u`$ | $`H_2`$ RHF | $`H_2`$ FCI Singlet $`^1\Sigma_g^+`$ | $`H_2`$ FCI Triplet $`^3\Sigma_u^+`$ | $`E_{\mathrm{corr}} = E_{\mathrm{FCI}} - E_{\mathrm{RHF}}`$ | Triplet Double Occ |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **0 (wall)** | −2.289617 | +3.548742 | −4.676314 | −4.677607 | −2.460187 | −0.001293 | 0.0 |
| **1 ($`R_{\mathrm{eq}}`$)** | −2.522096 | −2.117014 | −3.594321 | −4.717543 | −4.654308 | −1.123222 | 0.0 |
| **2** | −2.370178 | −2.316108 | −3.125248 | −4.685914 | −4.684400 | −1.560666 | 0.0 |
| **3** | −2.346649 | −2.339838 | −2.951287 | −4.685948 | −4.685920 | −1.734661 | 0.0 |
| **4** | −2.343598 | −2.342709 | −2.877008 | −4.686074 | −4.686073 | −1.809065 | 0.0 |
| **5** | −2.343191 | −2.343072 | −2.844302 | −4.686100 | −4.686100 | −1.841798 | 0.0 |

At equilibrium $`R_{\mathrm{eq}} = 1`$, $`H_2^+`$ exhibits dissociation energy $`D_e(H_2^+) = 0.179042`$, inner-wall barrier 0.232479, and antibonding gap 0.405081. Two-electron $`H_2`$ FCI exhibits covalent dissociation energy $`D_e(H_2) = 0.031436`$ below $`2 E_0(H) = -4.686107`$, inner-wall barrier 0.039937, and singlet-triplet splitting 0.063235, while the Pauli triplet $`^3\Sigma_u^+`$ stays strictly above $`2 E_0(H)`$ at every finite $`R`$ (`h2_triplet_is_unbound = true`, $`\min(E_{\mathrm{triplet}} - 2 E_H) = 7.411 \times 10^{-6}`$, 0.0 double occupancy). Converged symmetric closed-shell RHF satisfies $`E_{\mathrm{FCI}} \le E_{\mathrm{RHF}} \le E_{\mathrm{bare}}(1\sigma_g^2)`$ with $`\lVert [F, P] \rVert_F \le 7.453 \times 10^{-12}`$ at every $`R`$ and exhibits the textbook Coulson-Fischer static-correlation dissociation error ($`E_{\mathrm{RHF}} - E_{\mathrm{FCI}} = 1.841798`$ at $`R = 5`$, approaching $`U_H / 2`$), whereas full 3D FCI dissociates cleanly to $`2 E_0(H)`$.

4. **3D $`D_4`$ vs 3D $`\mathbb{Z}^3`$ Rotational Invariance of the $`H_2`$ Bond Energy:**

| Orientation | Vector `(dx, dy, dz)` | $`\vert R\vert`$ | $`E_{\mathrm{FCI}}(D_4)`$ | $`E_{\mathrm{FCI}}(\mathbb{Z}^3)`$ | $`2 E_H - E(D_4)`$ | $`2 E_H - E(\mathbb{Z}^3)`$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **$`axial_{100}`$** | (1, 0, 0) | 1.000000 | −4.717543 | −2.270060 | 0.031436 | 0.191176 |
| **$`diag_{110}`$** | (1, 1, 0) | 1.414214 | −4.696418 | −2.149982 | 0.010311 | 0.071099 |
| **$`axial_{300}`$** | (3, 0, 0) | 3.000000 | −4.685948 | −2.077834 | −0.000160 | −0.001049 |
| **$`oblique_{221}`$** | (2, 2, 1) | 3.000000 | −4.685966 | −2.078364 | −0.000142 | −0.000520 |

At exact equal Euclidean radius $`|R| = 3.000000`$ ((3,0,0) versus (2,2,1)), 3D $`D_4`$ reduces rotational splitting of the two-electron $`H_2`$ energy by 29.597967× compared to cubic $`\mathbb{Z}^3`$ ($`1.790 \times 10^{-5}`$ on $`D_4`$ versus $`5.297 \times 10^{-4}`$ on $`\mathbb{Z}^3`$), and across the axial (1,0,0) versus diagonal (1,1,0) bond orientations the binding variation shrinks by 5.68× (0.021125 on $`D_4`$ versus 0.120077 on $`\mathbb{Z}^3`$).

## Constructive Lean `4.35.0` Theorems

All five public headline theorems in [ManyBodyTensorProductTTNAnd3DAtoms.lean](../code/proof/Vibe/ManyBodyTensorProductTTNAnd3DAtoms.lean) carry explicit `Scope:` and `Does not prove:` contracts and compile cleanly under Lean `4.35.0` with zero warnings:

1. `Vibe.ManyBodyTensorProductTTNAnd3DAtoms.thm_mbtn_exponential_hilbert_vs_ttn_parameter_separation`
2. `Vibe.ManyBodyTensorProductTTNAnd3DAtoms.thm_mbtn_variational_rayleigh_ritz_and_temple_weinstein_lower_bound`
3. `Vibe.ManyBodyTensorProductTTNAnd3DAtoms.thm_mbtn_schmidt_entanglement_positivity_and_product_zero`
4. `Vibe.ManyBodyTensorProductTTNAnd3DAtoms.thm_mbtn_two_electron_fci_dimensions_and_hund_exchange_splitting`
5. `Vibe.ManyBodyTensorProductTTNAnd3DAtoms.thm_mbtn_3d_d4_isotropy_invariance_of_coulomb_and_two_electron_integrals`
