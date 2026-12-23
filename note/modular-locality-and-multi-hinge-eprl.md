# Modular Hamiltonian Locality Scaling and Multi-Hinge $`\mathrm{SL}(2, \mathbb{C})`$ EPRL Spin Foams

Two gravitational walls remained open after [tensor-jacobson-and-hyperbolic-bath.md](tensor-jacobson-and-hyperbolic-bath.md) and [curved-overlap-gravity-and-delta3-eprl.md](curved-overlap-gravity-and-delta3-eprl.md). First, while a dynamically evolved 6-qutrit circuit satisfied the exact microscopic modular first law $`\delta S_A = 2 \pi \delta\langle K_A\rangle + O(\varepsilon^2)`$, its modular Hamiltonian $`K_A = -\ln \rho_A`$ carried an 81.67% 3-body nonlocal operator weight that blocked local geometric modularity ($`K_A = \int T_{00}`$) at $`O(1)`$. Separating generic non-equilibrium scrambling from relativistic field vacua, gapped holographic stabilizer codes, and weakly interacting RG flows remained untested. Second, the coupled three-simplex $`\Delta_3`$ Lorentzian $`\mathrm{SL}(2, \mathbb{C})`$ Engle-Pereira-Rovelli-Livine (EPRL) spin-foam amplitude integrated only `4 / 44` real degrees of freedom per 4-simplex (the four boost rapidities) around a single interior bulk hinge, leaving $`\mathrm{SU}(2)`$ Euler rotation coupling and multi-hinge bulk curvature interference open.

This note reports the deterministic pure-Rust compute engine `code/compute/physics/modular-locality-eprl-rust/` (`12 / 12` unit tests passing, zero external crates, zero PRNG, $`2.97 s`$ total runtime), the independent fail-closed TypeScript verification suite `test/verify/modular-locality-and-multi-hinge-eprl.ts` (`8 / 8` gates passing, `10 / 10` live perturbed-computation negative-control mutants killed with zero survivors), and five machine-checked public headline theorems in `code/proof/Vibe/ModularLocalityAndMultiHingeEPRL.lean` (zero placeholders, zero custom axioms, zero classical or native-decide escapes).

## Modular Hamiltonian Locality Scaling Across Four Microscopic Regimes

To resolve when local geometric modularity holds and when it fails, we compute the exact $`k`$-body operator decomposition ($`w_1, w_2, w_{\ge3}`$) of $`K_A = -\ln \rho_A`$ across four distinct microscopic regimes on increasing causal-diamond and interval sizes.

### Negative Control: Dynamically Evolved Six-Qutrit Circuit

Reproducing the exact 6-qutrit $`\zeta_9`$ circuit from [tensor-jacobson-and-hyperbolic-bath.md](tensor-jacobson-and-hyperbolic-bath.md) ($`\dim = 729`$, reduced subsystem $`A_3 = \{0, 1, 2\}`$, $`\dim = 27`$, $`S(\rho_{012}) = 2.7830`$ nats) yields exact orthogonal Gell-Mann weights $`w_1 = 21.11\%`$ ($`w_1^2 = 4.46\%`$), $`w_2 = 53.71\%`$ ($`w_2^2 = 28.84\%`$), and $`w_3 = 81.67\%`$ ($`w_3^2 = 66.70\%`$, partition of unity 1.000000000000). On the same 3-qutrit Hilbert space, a local thermal Gibbs state $`\exp(-\beta H_{\mathrm{loc}}) / Z`$ built from 1- and 2-body Gell-Mann couplings exhibits exact $`w_3 = 0.00\%`$ ($`< 10^{-15}`$). Generic non-equilibrium scrambling states therefore carry an $`O(1)`$ 3-body nonlocal modular wall.

### Peschel Gaussian Free Relativistic Lattice Vacua

For any free relativistic lattice fermion or scalar vacuum, Peschel's theorem fixes the reduced density matrix in Gaussian normal-mode form $`\rho_A = Z^{-1} \exp(-\sum_k \varepsilon_k n_k)`$. Theorem `thm_mlme_peschel_gaussian_zero_higher_body_weight` proves that $`K_A = -\ln \rho_A = \ln Z + \sum_k \varepsilon_k n_k`$ has identically zero $`k \ge 3`$-body (non-quadratic) weight ($`w_{\ge3} = 0`$), while `thm_mlme_bisognano_wichmann_ramp_and_first_law` proves the exact Bisognano-Wichmann linear Rindler ramp $`\beta_{\mathrm{loc}}(x) = 2 \pi x`$, finite-interval CFT profile $`\beta_{\mathrm{CFT}}(x, L) = 2 \pi x (L - x) / L`$, exact horizon-limit convergence $`\beta_{\mathrm{CFT}}(x, L) / \beta_{\mathrm{loc}}(x) = 1 - x / L \to 1`$, and the diagonal normal-mode modular first law $`\delta\langle K_q\rangle - \delta S = D(p \lVert q) \ge 0`$.

Computing the exact correlation matrices on $`L = 256`$ periodic chains (1+1D half-filled Dirac fermions and $`m = 0.20`$ massive scalars) and $`L_x = 128, L_{\perp} = 8 \times 8`$ 3+1D $`D_3 \subset D_4`$ FCC scalar slabs ($`m = 0.35`$, with thermal recovery verified to $`4.44 \times 10^{-15}`$ in Rust and $`< 10^{-12}`$ live in TypeScript) demonstrates exact zero higher-body weight and clean Bisognano-Wichmann convergence as interval width $`N`$ grows:

| Relativistic Gaussian Vacuum | Sites $`N`$ | Entanglement $`S_A`$ (nats) | Non-Quadratic $`w_{\ge3}`$ | BW/CFT Profile Corr $`r`$ | Horizon Slope / $`2 \pi`$ or Edge Ratio | Local Dominance (`NN` or Diag) |
| --- | --- | --- | --- | --- | --- | --- |
| 1+1D free fermion (Fock verified) | 4 | 1.1867 | 0.0000 ($`\mathrm{err} 3.7 \times 10^{-14}`$) | 1.00000 | 1.0089 (edge ratio) | 99.997% |
| 1+1D free fermion (Fock verified) | 6 | 1.3225 | 0.0000 ($`\mathrm{err} 2.8 \times 10^{-8}`$) | 0.99996 | 1.0120 (edge ratio) | 99.988% |
| 1+1D free fermion | 12 | 1.5531 | 0.0000 | 0.99967 | 1.0054 (edge ratio) | 99.971% |
| 1+1D free fermion | 24 | 1.7806 | 0.0000 | 0.99893 | 1.0026 (edge ratio) | 99.909% |
| 1+1D free scalar ($`m = 0.20`$) | $`4 \to 12`$ | $`0.5202 \to 0.5447`$ | 0.0000 | 0.99963 (`N=12`) | $`0.696 \to 0.961`$ | 97.52% |
| 3+1D $`D_3 \subset D_4`$ scalar slab ($`m = 0.35`$) | 4 | `0.0431 / cell` | 0.0000 | 1.00000 | 0.7631 | 99.55% |
| 3+1D $`D_3 \subset D_4`$ scalar slab ($`m = 0.35`$) | 8 | `0.0432 / cell` | 0.0000 | 0.99621 | 0.9471 | 99.55% |
| 3+1D $`D_3 \subset D_4`$ scalar slab ($`m = 0.35`$) | 12 | `0.0433 / cell` | 0.0000 | 0.99921 | 0.9823 | 98.84% |

Across every interval size $`N \in \{4, 6, 8, 10, 12\}`$ on both 1+1D and 3+1D $`D_3 \subset D_4`$ relativistic vacua, $`w_{\ge3}`$ vanishes identically and the local momentum-density modular temperature $`B_{\mathrm{mod}}[x, x]`$ approaches the exact Bisognano-Wichmann linear slope $`2 \pi`$ monotonically ($`0.763 \to 0.894 \to 0.947 \to 0.971 \to 0.982`$ on $`D_3 \subset D_4`$).

### Gapped $`[[24, 1, 8]]_3`$ Holographic Stabilizer Code

Evaluating the full-$`W(F_4)`$-covariant $`[[24, 1, 8]]_3`$ holographic stabilizer code (`hcBulk23` of rank 23, pure Lagrangian `hcPure24` of rank 24, canonical logical commutator $`\langle X_L, Z_L\rangle_\omega = 1 mod 3`$) directly over $`\mathrm{GF}(3)`$ in both Rust and TypeScript yields a structurally distinct regime captured by `thm_mlme_stabilizer_flat_spectrum_and_erasure_wedge`:

1. **Exact flat Rényi spectrum ($`Var(K_A) = 0`$ on support):** Every reduced density matrix $`\rho_A`$ has uniform spectrum of rank $`3^{|A| - r_A}`$, giving $`S_2(\rho_A) = S_1(\rho_A) = (|A| - r_A) \ln 3`$ identically with zero modular variance across all boundary sizes $`|A| \in \{4\text{–}20\}`$.
2. **Exact erasure-wedge constancy and bulk reconstruction:** For every contiguous region $`|A| \le 6`$, $`r_A = 0`$ so $`\rho_A = I / 3^{|A|}`$ has zero traceless modular Hamiltonian ($`w_{\ge1} = 0`$). Once $`|A| \ge 17`$ ($`|B| \le 7 < d = 8`$), both bulk logical operators $`X_L`$ and $`Z_L`$ reconstruct with 100% fidelity inside $`A`$.
3. **Sharp locality contrast:** Because every nontrivial stabilizer supported inside a subregion of $`[[24, 1, 8]]_3`$ carries Pauli weight at least 8 ($`\ge 6`$ across all orbits), stabilizer holographic codes deliver exact entanglement-wedge reconstruction and flat spectra rather than a continuous 2-body Bisognano-Wichmann linear ramp.

### Interacting ANNNI Chain and Real-Space RG Coarse-Graining

To quantify honestly how non-Gaussian interactions and RG coarse-graining affect $`w_{\ge3}`$, we solve the 12-site interacting axial next-nearest-neighbor Ising (ANNNI) chain $`H(g) = -\sum X_i X_{i+1} - h_z \sum Z_i + g \sum X_i X_{i+2}`$ via deterministic Lanczos ($`T = 0`$, residual $`< 1.4 \times 10^{-13}`$, audited on well-conditioned $`N_A = 3`$) alongside exact full-spectrum low-temperature states ($`L = 8, \beta = 1.6`$, $`min_{\mathrm{eig}} > 1.6 \times 10^{-7}`$ on $`N_A = 4, 6`$ with zero eigenvalue-floor clamping). In the Jordan-Wigner Majorana basis, $`g = 0`$ is purely quadratic (2-Majorana) and $`g \neq 0`$ injects a genuine 4-Majorana interaction $`\gamma_{2i+1} \gamma_{2i+2} \gamma_{2i+3} \gamma_{2i+4}`$.

Block-spin RG ($`b = 1 \to b = 2`$) projects six physical sites ($`N_A = 6`$, $`\dim = 64`$) onto three coarse-grained effective block spins ($`\dim = 8`$) via the dominant 2-site density-matrix doublet isometry $`V_{block} : \mathbb{C}^2 \to \mathbb{C}^4`$. Measuring both Majorana non-Gaussian weight ($`\ge 4`$-Majorana) and Pauli $`k \ge 3`$-body weight yields a sharp basis-dependent result:

| Phase ($`h_z`$) | Coupling $`g`$ | $`b = 1`$ ($`N_A = 6`$) Majorana Non-Gauss | $`b = 2`$ (`RG 3`) Majorana Non-Gauss | Majorana RG Ratio | $`b = 1`$ ($`N_A = 6`$) Pauli $`w_{\ge3}`$ | $`b = 2`$ (`RG 3`) Pauli $`w_{\ge3}`$ | Discarded Weight |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Gapped (1.15) | 0.00 | $`4.67 \times 10^{-9}`$ | $`4.02 \times 10^{-15}`$ | Exact 0 | 0.31% | 4.39% | 6.72% |
| Gapped (1.15) | 0.10 | 5.59% | 1.09% | $`5.1\times`$ suppressed | 0.30% | 3.96% | 7.49% |
| Gapped (1.15) | 0.25 | 13.76% | 2.49% | $`5.5\times`$ suppressed | 0.85% | 3.36% | 8.89% |
| Gapped (1.15) | 0.50 | 26.54% | 3.59% | $`7.4\times`$ suppressed | 2.78% | 3.01% | 12.01% |
| Gapped (1.15) | 1.00 | 49.34% | 4.43% | $`11.1\times`$ suppressed | 5.65% | 7.14% | 19.03% |
| Near-critical (1.00) | 0.00 | $`4.05 \times 10^{-10}`$ | $`2.03 \times 10^{-15}`$ | Exact 0 | 0.27% | 5.10% | 7.70% |
| Near-critical (1.00) | 0.25 | 15.01% | 2.97% | $`5.1\times`$ suppressed | 0.67% | 4.28% | 10.91% |
| Near-critical (1.00) | 0.50 | 28.89% | 4.36% | $`6.6\times`$ suppressed | 2.28% | 3.86% | 15.06% |

Real-space RG strongly suppresses genuine 4-fermion non-Gaussian weight by $`5.1\times`$ to $`11.1\times`$ across both gapped and near-critical phases, driving the IR modular Hamiltonian back toward the Gaussian fixed point. In the raw Pauli spin basis, however, $`b = 1 \to b = 2`$ slightly enhances $`w_{\ge3}`$ (from 0.31% to 4.39% even at the free point $`g = 0`$) because Jordan-Wigner strings dress quadratic fermion bilinears across coarse-grained blocks into 3-body Pauli strings $`X_0 Z_1 X_2`$.

## Beyond the Pure-Boost Slice in Multi-Hinge $`\mathrm{SL}(2, \mathbb{C})`$ EPRL Spin Foams

Each 4-simplex carries 44 real spin-foam integration degrees of freedom ($`4 \times 6 = 24`$ in $`\mathrm{SL}(2, \mathbb{C})^4`$ after gauge-fixing one tetrahedron to the identity, plus $`10 \times 2 = 20`$ coherent face-spinor parameters in $`(CP^1)^{10}`$). Theorem `thm_mlme_sl2c_cartan_dof_and_su2_closure_stationarity` formalizes this exact Cartan/polar parameter count ($`44 = 4 + 12 + 8 + 20`$) and proves symbolically that 3D bivector closure $`\sum_b A_b \hat{n}_b = 0`$ forces exact first-order $`\mathrm{SU}(2)`$ stationarity ($`\partial S / \partial\varphi_a = 0`$) and a strictly negative-definite $`\mathrm{SU}(2)`$ real Hessian $`-(1/2) \sum_b A_b (\lVert \varphi_a \rVert^2 - (\varphi_a \cdot \hat{n}_b)^2) < 0`$ on every non-degenerate tetrahedron.

### Releasing $`\mathrm{SU}(2)`$ Euler Rotations on $`\Delta_3`$

Parameterizing each moving tetrahedron by $`g_a^{-1} = u_a^{\dagger}(\varphi_a) B(-r_a, \hat{m}_a)`$ with exact BDFGH antipodal-$`J`$ conjugation sign $`s_{\mathrm{match}} = -(\varepsilon_a \varepsilon_b)`$ on thick wedges achieves exact 24-dimensional $`\mathrm{SL}(2, \mathbb{C})^4`$ saddle stationarity across all three simplices of $`\Delta_3`$ ($`\max \lVert \nabla_{24D} S(g^*) \rVert_\infty = 3.14 \times 10^{-10}`$, all `24 / 24` real Hessian eigenvalues strictly negative, softest eigenvalue $`-6.67 \times 10^{-4}`$). Releasing $`\mathrm{SU}(2)`$ Euler rotation angles progressively from `4 / 44` (pure boost) to `8 / 44`, `12 / 44`, and `16 / 44` (all 4 boost rapidities plus all 12 $`\mathrm{SU}(2)^4`$ Euler angles) at $`\lambda = 1600`$ (with live non-perturbative tensor-product Gauss-Legendre cross-checks: $`12^4 = 20{,}736`$ nodes in 4D matching complex-Hessian integration to 1.20% at $`\lambda = 1600`$ and $`< 0.5\%`$ at $`\lambda = 16000`$ with exact $`O(1/\lambda)`$ convergence, plus $`3^8 = 6{,}561`$ nodes in 8D) produces the following multi-DOF sensitivity at $`\gamma = 0.5`$:

| Active DOF / Simplex | Boost-$`\mathrm{SU}(2)`$ Cross-Hessian $`\lVert H_{r,\varphi} \rVert_F`$ | Total Hessian Phase $`\varphi_H`$ (rad) | Phase Shift $`\Delta\varphi_H`$ vs 4-DOF | Bulk-$`j`$ Regge Corr $`r`$ | Flatness Ratio $`C(\pm0.18) / C(0)`$ | $`2^{-d/2}`$ Scaling Error |
| --- | --- | --- | --- | --- | --- | --- |
| `4 / 44` (pure boost) | 0.000 | $`+0.3934`$ | 0.0000 | 1.000000 | `0.2182 / 0.2182` | $`1.87 \times 10^{-12}`$ |
| `8 / 44` (boost + 1 $`\mathrm{SU}(2)`$) | 0.378 | $`+0.2057`$ | $`-0.1877`$ | 1.000000 | `0.2182 / 0.2182` | $`1.87 \times 10^{-12}`$ |
| `12 / 44` (boost + 2 $`\mathrm{SU}(2)`$) | 0.518 | $`+0.0249`$ | $`-0.3684`$ | 1.000000 | `0.2182 / 0.2182` | $`1.87 \times 10^{-12}`$ |
| `16 / 44` (boost + full $`\mathrm{SU}(2)^4`$) | 1.733 | $`+0.0067`$ | $`-0.3867`$ | 1.000000 | `0.2182 / 0.2182` | $`1.87 \times 10^{-12}`$ |
| `16 / 44` Barrett-Crane ($`\gamma = 0`$) | 1.733 | 0.0000 | 0.0000 | Flat ($`std = 2.3 \times 10^{-14}`$) | Flat (`1.000 / 1.000`) | $`1.87 \times 10^{-12}`$ |

Releasing all 12 $`\mathrm{SU}(2)^4`$ Euler angles couples boosts to rotations ($`\lVert H_{r,\varphi} \rVert_F = 1.733`$) and shifts the total Maslov/Hessian phase by $`-0.387 rad`$ at $`\gamma = 0.5`$ ($`-0.407 rad`$ at $`\gamma = 0.2375`$, $`-0.326 rad`$ at $`\gamma = 1.0`$), while leaving the coupled bulk-hinge Regge oscillation $`\exp(i \gamma j_{\mathrm{bulk}} \varepsilon_{\mathrm{bulk}})`$, flatness resonance suppression, and exact $`2^{-d/2}`$ BDFGH amplitude scaling completely intact.

### Minimal Two-Interior-Hinge Complex $`\Delta_4^{(2h)}`$ and Coupled $`(j_1, j_2)`$ Interference

A single interior hinge requires 3 four-simplices ($`\Delta_3`$ on 6 vertices). Gluing 4 four-simplices on 6 vertices closes all four triangles around an interior edge (2–4 Pachner complex). Obtaining **exact two interior triangle hinges** with 4-ball topology requires at least 5 four-simplices on 7 vertices ($`\Delta_4^{(2h)}`$):

```text
σ₀ = {0, 1, 2, 3, 4}   (contains BOTH interior hinges t₁ = {0,1,2} and t₂ = {0,1,3})
σ₁ = {0, 1, 2, 4, 5}   (contains t₁)
σ₂ = {0, 1, 2, 3, 5}   (contains BOTH interior hinges t₁ = {0,1,2} and t₂ = {0,1,3})
σ₃ = {0, 1, 3, 4, 6}   (contains t₂)
σ₄ = {0, 1, 3, 5, 6}   (contains t₂)
```

Theorem `thm_mlme_two_hinge_delta4_combinatorics_and_interference` proves kernel-decidably over 7-vertex bitmasks that $`\Delta_4^{(2h)}`$ has exact $`f`$-vector $`(7, 20, 28, 19, 5)`$, $`\chi(\Delta_4^{(2h)}) = 1`$, $`\chi(\partial\Delta_4^{(2h)}) = 0`$, 6 interior tetrahedra, 13 boundary tetrahedra, and exactly two interior bulk hinges $`t_1 = \{0, 1, 2\}`$ (valence 3) and $`t_2 = \{0, 1, 3\}`$ (valence 4) sharing two 4-simplices ($`\sigma_0`$ and $`\sigma_2`$).

Embedding all five simplices in $`\mathbb{R}^{1,3}`$ and applying exact orthogonal-plane Lorentzian boosts around $`t_1`$ (in $`\sigma_1`$) and $`t_2`$ (in $`\sigma_4`$) yields independently tunable bulk deficits $`(\varepsilon_1, \varepsilon_2)`$ with isometric gluing error $`8.88 \times 10^{-16}`$ across all 6 interior tetrahedra, 3D bivector closure residual $`9.99 \times 10^{-16}`$ across all 25 tetrahedron incidences, Lorentzian Schläfli / discrete Bianchi residual $`5.30 \times 10^{-9}`$ across all 5 simplices, and 8-DOF saddle gradient $`1.29 \times 10^{-10}`$.

Summing dynamically over both coupled bulk spins $`(j_1, j_2)`$ with measure $`(2 j_1 + 1)(2 j_2 + 1)`$ at $`\gamma = 0.5, (\varepsilon_1, \varepsilon_2) = (+0.14, -0.11)`$ produces coupled 2-hinge Regge phase correlation $`r = 0.999998`$ (versus $`r = -0.0972`$ when flipping $`\varepsilon_2 \to -\varepsilon_2`$ and flat $`std = 7.50 \times 10^{-8}`$ for Barrett-Crane $`\gamma = 0`$), non-factorizability 0.7401 against frozen $`(j_1^*, j_2^*)`$, and nonzero cross-hinge Hessian coupling $`3.64 \times 10^{-6}`$ against the marginal hinge-factorized product. Across the $`3 \times 3`$ 2D curvature grid $`(\varepsilon_1, \varepsilon_2) \in \{-0.14, 0, +0.14\}^2`$, the envelope-normalized amplitude peaks sharply at flat bulk curvature $`(0, 0) = 1.0000`$, suppressing every curved point (0.179 at $`(\pm0.14, -0.14)`$, 0.366 at $`(\pm0.14, +0.14)`$, 0.423 at $`(\pm0.14, 0)`$ and $`(0, -0.14)`$, 0.863 at `(0, +0.14)`), while Barrett-Crane $`\gamma = 0`$ remains identically 1.0000 across all nine grid points.

## Explicit Open Boundaries and Formal Verification Summary

Three boundaries are stated plainly:

1. **Non-equilibrium modularity wall:** Generic scrambled states retain $`O(1)`$ 3-body nonlocal modular weight (81.67%). Local geometric Bisognano-Wichmann modularity requires near-vacuum relativistic Gaussianity or an IR fixed point reached by RG suppression of non-Gaussian interactions, not arbitrary bare-$`U`$ dynamics.
2. **Basis dependence of RG suppression:** Real-space block-spin RG suppresses genuine 4-fermion Majorana non-Gaussianity by $`5\times`$ to $`11\times`$, while raw Pauli $`k \ge 3`$ weights can rise slightly due to Jordan-Wigner string dressing.
3. **Spin-foam DOF disclosure:** Multi-DOF EPRL dynamically integrates up to `16 / 44` real DOF per 4-simplex (all 4 boost rapidities plus all 12 $`\mathrm{SU}(2)^4`$ Euler angles, validated against live 4D and 8D tensor Gauss-Legendre quadrature) and audits saddle stationarity and Hessian negativity across all `24 / 24` real $`\mathrm{SL}(2, \mathbb{C})^4`$ group DOF, while holding the 8 boost-axis angles $`\hat{m}_a \in S^2`$ and 20 coherent face-spinor DOF $`z_{ab} \in (CP^1)^{10}`$ fixed at the Regge saddle during integration. Full unconstrained 44-dimensional integration and continuum spin-foam renormalization remain open.

| Theorem (`Vibe.ModularLocalityAndMultiHingeEPRL`) | Exact Mathematical Result Proved | Remaining Open Boundary |
| --- | --- | --- |
| `thm_mlme_peschel_gaussian_zero_higher_body_weight` | Exact Peschel quadratic modular recovery ($`w_{\ge3} = 0`$), orthogonal $`k`$-body partition of unity, and Gaussian vs interacting separation | Dynamical derivation of free relativistic vacuum from bare discrete evolution |
| `thm_mlme_bisognano_wichmann_ramp_and_first_law` | Exact Rindler ramp $`2 \pi x`$, finite-interval CFT positivity, symmetry, midpoint peak, horizon convergence $`1 - x / L`$, and diagonal modular first law | Non-commuting quantum relative entropy and continuum boost covariance inside Lean |
| `thm_mlme_stabilizer_flat_spectrum_and_erasure_wedge` | Exact Rényi flatness $`S_2 = S_1 = \ln r`$, zero modular variance on support, and $`(\vert A\vert - r_A) \ln d`$ erasure-wedge constancy | Bridging flat stabilizer spectra to continuous BW ramps in interacting holographic codes |
| `thm_mlme_sl2c_cartan_dof_and_su2_closure_stationarity` | Exact $`44 = 4 + 12 + 8 + 20`$ Cartan/polar 4-simplex DOF count, symbolic $`\mathrm{SU}(2)`$ stationarity from 3D closure, and strict negative-definite $`\mathrm{SU}(2)`$ Hessian | Unconstrained integration over $`S^2`$ boost axes and $`(CP^1)^{10}`$ boundary spinors |
| `thm_mlme_two_hinge_delta4_combinatorics_and_interference` | Kernel-decidable $`\Delta_4^{(2h)}`$ $`f`$-vector $`(7, 20, 28, 19, 5)`$, $`\chi = 1 / 0`$, exact interior hinges $`\{0,1,2\}`$ and $`\{0,1,3\}`$, multi-hinge Schläfli linearity, and 2D flatness-peak interference | Large-complex 4D spin-foam coarse-graining and continuum Einstein-Hilbert RG |
