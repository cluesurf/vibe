# Certified Coupled $`B_{17}`$ 4D $`D_4`$ Yang-Mills Bounds and Exact $`L^2(\mathrm{Haar})`$ Witten-Schrödinger Perturbation

This document records the exact mathematical constructions, Lean `4.35.0` formal proofs, deterministic Rust certifier outputs, standalone verification results, and explicit open boundaries for coupled 17-link strong-coupling Dobrushin contraction on the four-dimensional $`D_4`$ triangular-plaquette lattice together with exact $`L^2(\mathrm{Haar})`$ Witten-Schrödinger spectral-gap perturbation. Every bound below is certified without Monte Carlo sampling by `code/compute/physics/b17-interval-dobrushin-rust/` (using pure outward-rounded IEEE-754 interval arithmetic throughout $`\mathrm{SU}(2)`$ including the $`S^3`$ interval Cholesky certification, and a hybrid `f64`-anchored Schur/Peter-Weyl spectral evaluation with explicit Rump/Higham Cholesky residual verification feeding outward-rounded IEEE-754 interval Dobrushin assembly for $`\mathrm{SU}(3)`$), independently audited by `test/verify/certified-b17-yang-mills-and-witten-schrodinger.ts` (7/7 fail-closed gates, 8/8 live perturbed-computation mutants killed), and backed by six formal theorems in `code/proof/Vibe/CertifiedB17YangMillsAndWittenSchrodinger.lean`.

## Conceptual Dependency Graph

```text
[1. Exact L^2(Haar) Witten-Schrodinger Operator and Holley-Stroock Stability]
   |-- Unitary Doob transform u = exp(V / 2) f maps -L_V on L^2(mu_V) to H_V = -Delta + W_V on L^2(Haar)
   |-- Exact Witten potential W_V = (1/4)|nabla V|^2 - (1/2) Delta V (annihilates psi_0 = exp(-V / 2))
   |-- Perturbation V -> V + dV shifts H_V by -(1/2) Delta(dV) + (1/2)<nabla V, nabla dV> + (1/4)|nabla dV|^2
   |     and shifts generator L_V = -H_V by +(1/2) Delta(dV) - (1/4)|nabla dV|^2 - (1/2)<nabla V, nabla dV>
   |-- Omitting (1/4)|nabla dV|^2 fails on S^1 at c = 4 (true shift 2.3342 > linear bound 2.0000)
   +-- Exact Holley-Stroock bound: gap(V + dV) >= exp(-osc(dV)) * gap(V)
   |
   v
[2. 4D D_4 Coupled B_17(U) Star Geometry Across All Three U-Directions]
   |-- 1D-axial gauge (F = (0,0,1,1) frozen to identity) leaves U_c = (1,1,0,0), U_s = {(1,-1,0,0), (0,0,1,-1)}, and 8 R-directions
   |-- Every U-direction hub e_0 has 8 Q_3 apices, 16 R-spokes (8 two-link arms), 0 direct hub externals
   |-- 12 cube edges split into 4 frozen F matching edges (8 frozen triangles) + 8 active U edges (16 active triangles)
   +-- Every spoke has internal degree 4 (1 arm partner + 3 cube neighbors) and external profile (5 U, 4 R) -> (80 U, 64 R)
   |
   v
[3. Zero-Truncation Coupled B_17 Contraction via t in [0, 1] Hub-Coupling Interpolation]
   |-- Exact 8-arm / 16-spoke Dobrushin amplification (1 - c)/(1 - 4 c) strictly exceeds invalid heuristic 1/(1 - 3 c)
   |-- Reference measure nu_0 (S_hub = 0) splits the 16 spokes into two disjoint 8-spoke cubes
   |-- Interpolating t * S_hub from t = 0 to t = 1 bounds ALL O(beta^4) tetrahedral and higher inter-arm couplings
   |-- Linear + nonlinear split of d_t Phi_17(e_0) = <H_lin, e_0> + Psi_{2a} + Psi_{2b} + Psi_{2c}
   +-- Outward-rounded Collatz-Wielandt 2x2 Weitz Theorem 2.5 contraction -> certified beta_D and mass gap m_D > 0
   |
   v
[4. Sharp Negative Controls and Explicit Open Crossover Boundary]
   |-- 4D U(1) fails both single-link (rho = 2.311) and coupled B_17 (rho_lo = 1.138) contraction at SU(2) beta_D = 0.317
   |-- Migdal-Kadanoff truncation falsely predicts rho < 1 on O_6 and C_24 at beta = 0.260 where true Neumann has rho > 1
   +-- Open crossover windows remain SU(2) [0.317, 18.563] and SU(3) [0.601, 49.500]
```

## Epistemic Scope and Open Boundary

| Component | Formally Proved or Deterministically Certified (Tier A / B) | Explicit Open Boundary (Tier C) |
| --- | --- | --- |
| Witten-Schrödinger $`L^2(\mathrm{Haar})`$ perturbation (`thm_b17ws_witten_schrodinger_hasderiv_ground_state_transform`, `thm_b17ws_holley_stroock_spectral_gap_stability`, `thm_b17ws_witten_schrodinger_quadratic_form_and_linear_failure`) | Exact `HasDerivAt` unitary Doob transform, exact $`\pm(1/4)\vert \nabla(\delta V)\vert ^2`$ quadratic gradient shift in both $`H_V`$ and generator $`L_V = -H_V`$, unconditional finite-space Holley-Stroock oscillation stability, $`S^1`$ 41-mode violation witness at $`c = 4`$, and pure outward-rounded interval $`S^3`$ `2048`-bin Cholesky gap $`\lambda_1 \ge 2.999`$ on $`\kappa \in [0, 1]`$ | Finite-dimensional matrix and smooth 1D/manifold identities certify single-block spectral gaps and do not by themselves establish uniform infinite-volume log-Sobolev inequalities across intermediate coupling |
| Coupled $`B_{17}(U)`$ combinatorics and $`16 \times 16`$ amplification (`thm_b17ws_coupled_b17_geometry_and_schur_contraction`) | `decide`-verified exact $`D_4`$ root geometry across all three $`U`$-directions (1,1,0,0), `(1,-1,0,0)`, `(0,0,1,-1)`, plus exact algebraic separation $`(1 - c)/(1 - 4c) - 1/(1 - 3c) = 3c^2/((1 - 3c)(1 - 4c)) > 0`$ | Applies to the 17-link star block under 1D-axial gauge fixing ($`4c < 1`$) |
| Zero-truncation coupled $`B_{17}`$ certificates (`thm_b17ws_zero_truncation_dobrushin_mass_gap_and_mk_separation`, `results-full.json`) | Pure outward-rounded IEEE-754 interval certification for $`\mathrm{SU}(2)`$ yielding $`\beta_D = 0.317`$ ($`\rho_{\mathrm{hi}} = 0.999697`$, $`m_D \ge 0.000152`$) and hybrid `f64`-anchored Schur/Peter-Weyl spectral evaluation (with explicit Rump/Higham Cholesky residual $`\lVert A_{\mathrm{pad}} - L L^* \rVert_F \le 8.41 \times 10^{-13} < 10^{-9}`$ safety pad across 718,321 `4D` boxes) feeding strictly outward-rounded IEEE-754 interval (`next_down`/$`next_{\mathrm{up}}`$) Dobrushin contraction assembly for $`\mathrm{SU}(3)`$ yielding $`\beta_D = 0.601`$ ($`\rho_{\mathrm{hi}} = 0.995414`$, $`m_D \ge 0.002298`$), both instantiated as exact `norm_num`-verified rational certificates in Lean Theorem 5 | Certified strong-coupling uniqueness terminates honestly at $`\beta_D = 0.317`$ ($`\mathrm{SU}(2)`$) and $`\beta_D = 0.601`$ ($`\mathrm{SU}(3)`$), with honest failures immediately above at 0.318 ($`\rho_{\mathrm{hi}} = 1.00801`$) and 0.602 ($`\rho_{\mathrm{hi}} = 1.00180`$) |
| Crossover window and `4D U(1)` obstruction (`thm_b17ws_crossover_window_honesty_and_u1_countermodel`) | Explicit positive-endpoint crossover gap profile vanishing at $`(\beta_D + \beta_{\mathrm{UV}}) / 2`$, gapless `4D U(1)` rational decay countermodel $`1 / (1 + \vert x - y\vert ^2)`$, and `4D U(1)` contraction failure | Unconditional bridging of [0.317, 18.563] ($`\mathrm{SU}(2)`$) and [0.601, 49.500] ($`\mathrm{SU}(3)`$), full $`N`$-point $`D_4`$ Wilson-plaquette OS reflection positivity, and the continuum 4D Yang-Mills mass gap remain open |

## Exact $`L^2(\mathrm{Haar})`$ Witten-Schrödinger Perturbation and Quadratic Gradient Penalty

For a compact Lie group $`G`$ with Haar measure $`d\mu_0`$ and Gibbs measure $`d\mu_V = Z_V^{-1} e^{-V} d\mu_0`$, the unitary Doob transform $`u = e^{V/2} f`$ maps the symmetric positive Dirichlet form $`\int |\nabla u|^2 d\mu_V`$ to the $`L^2(\mathrm{Haar})`$ Witten-Schrödinger quadratic form

```text
<f, H_V f>_{L^2(Haar)} = integral ( |nabla f|^2 + W_V |f|^2 ) d mu_0,
W_V = (1/4) |nabla V|^2 - (1/2) Delta V
```

where $`\Delta = div \nabla \le 0`$ is the analyst Laplacian and $`H_V = -\Delta + W_V \ge 0`$ annihilates the ground state $`\psi_0 = e^{-V/2}`$ identically. Under a potential perturbation $`V \to V + \delta V`$, expanding $`|\nabla(V + \delta V)|^2 = |\nabla V|^2 + 2\langle\nabla V, \nabla(\delta V)\rangle + |\nabla(\delta V)|^2`$ yields the exact forward Hamiltonian shift and negative-semidefinite generator shift $`L_V = -H_V`$:

```text
<f, H_{V+dV} f> = <f, H_V f> + integral ( -(1/2) Delta(dV) + (1/2) <nabla V, nabla dV> + (1/4) |nabla dV|^2 ) |f|^2 d mu_0
<f, L_{V+dV} f> = <f, L_V f> + integral ( +(1/2) Delta(dV) - (1/4) |nabla dV|^2 - (1/2) <nabla V, nabla dV> ) |f|^2 d mu_0
```

Omitting the quadratic $`(1/4)|\nabla(\delta V)|^2`$ gradient-norm term invalidates Weyl eigenvalue perturbation whenever $`|\nabla(\delta V)|^2`$ is non-negligible. On the circle $`S^1`$ with $`V = 0`$ and $`\delta V(\theta) = c \cos \theta`$, the unperturbed Haar spectrum has $`\lambda_0 = 0`$ and $`\lambda_1 = 1`$, while the true Witten potential is $`W_{\delta V}(\theta) = (1/4) c^2 \sin^2\theta + (1/2) c \cos \theta`$. At $`\theta = \pi/2`$, $`\delta V''(\pi/2) = 0`$ so a linear formula predicts zero potential shift, whereas $`W_{\delta V}(\pi/2) = (1/4) c^2 > 0`$. Diagonalizing $`H_{\delta V}`$ in the 41-mode real Fourier basis ($`k \le 20`$) confirms that the omitted-quadratic linear bound $`(1/2)\lVert \delta V'' \rVert_\infty = c/2`$ fails strictly at $`c = 4`$ and $`c = 5`$, while both the exact quadratic Weyl bound $`(1/2)c + (1/4)c^2`$ and the Holley-Stroock oscillation floor $`e^{-2c}`$ hold across every value:

| $`c`$ | $`\lambda_0(H_{\delta V})`$ | $`\lambda_1(H_{\delta V})`$ | True Shift $`\vert \lambda_1 - 1\vert`$ | Invalid Linear $`c/2`$ | Quadratic Penalty $`c^2/4`$ | Exact Quadratic Weyl | Sharp $`\lVert W_{\delta V} \rVert_\infty`$ | Holley-Stroock $`e^{-2c}`$ | Linear Violated |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.5 | 0.0000 | 1.0416 | 0.0416 | 0.2500 | 0.0625 | 0.3125 | 0.2500 | 0.3679 | no |
| 1.0 | 0.0000 | 1.1655 | 0.1655 | 0.5000 | 0.2500 | 0.7500 | 0.5000 | 0.1353 | no |
| 2.0 | 0.0000 | 1.6474 | 0.6474 | 1.0000 | 1.0000 | 2.0000 | 1.2500 | 0.0183 | no |
| 3.0 | 0.0000 | 2.3982 | 1.3982 | 1.5000 | 2.2500 | 3.7500 | 2.5000 | 0.0025 | no |
| 4.0 | 0.0000 | 3.3342 | 2.3342 | 2.0000 | 4.0000 | 6.0000 | 4.2500 | 0.0003 | **yes** |
| 5.0 | 0.0000 | 4.3550 | 3.3550 | 2.5000 | 6.2500 | 8.7500 | 6.5000 | 0.00005 | **yes** |

On $`S^3 = \mathrm{SU}(2)`$ with linear tilt $`V(\theta) = -\kappa \cos \theta`$ ($`\kappa \in [0, 1]`$), the exact Witten potential is $`W_\kappa(\theta) = (1/4) \kappa^2 \sin^2\theta - (3/2) \kappa \cos \theta`$. Retaining the exact quadratic Weyl box radius $`(3/2) \delta\kappa + (1/2) \kappa_{\mathrm{mid}} \delta\kappa + (1/4) \delta\kappa^2`$ across `2048` subintervals with pure outward-rounded IEEE-754 interval $`16 \times 16`$ Schur-complement Cholesky certification in both the $`j = 0`$ and $`j = 1`$ harmonic sectors (plus analytic $`j \ge 2`$ floor $`8 - 3\kappa/2 \ge 6.5`$) certifies $`\lambda_1(e^{\kappa \cos \theta}) \ge 2.9990`$ for all $`\kappa \in [0, 1]`$ with minimum interval Cholesky pivot $`6.338 \times 10^{-4}`$.

## Zero-Truncation Coupled $`B_{17}(U)`$ Contraction on 4D $`D_4`$

Under 1D-axial gauge fixing ($`F = (0,0,1,1)`$ frozen to identity), every one of the three $`U`$-directions $`U_c = (1,1,0,0)`$ and $`U_s = (1,-1,0,0), (0,0,1,-1)`$ has an identical 17-link star $`B_{17}(U)`$ consisting of 1 central hub $`e_0`$ and 16 $`R`$-class spokes grouped into 8 two-link arms $`(a_q, b_q)`$ indexed by the 3-cube $`Q_3`$. The 12 cube edges split into 4 frozen $`F`$ matching edges (8 frozen cube triangles creating direct $`O(\beta)`$ 2-link spoke couplings) and 8 active $`U`$-class cube edges (16 active cube triangles). Every spoke has internal spoke degree 4 (1 arm partner plus 3 cube neighbors) and external profile `(5 U, 4 R)`, giving `(80 U, 64 R)` external incidences and 0 direct hub externals.

Previous heuristic $`B_{17}`$ estimates replaced the coupled 16-spoke measure by an uncertified $`1 / (1 - 3c)`$ factor and an $`O(\beta^6)`$ oscillation estimate that omitted $`O(\beta^4)`$ tetrahedral hub-to-cube couplings and inter-arm correlations. Our zero-truncation certifier closes both gaps directly:

1. **Exact 8-arm / 16-spoke Dobrushin contraction:** Conditioned on $`e_0`$, each two-link arm $`(a_q, b_q)`$ responds to its 6 cube neighbors with sensitivity $`3c / (1 - c^2) + 3c^2 / (1 - c^2) = 3c / (1 - c)`$. Solving $`M \le d_0 + (3c / (1 - c)) M`$ for $`4c < 1`$ yields the exact amplification factor $`(1 - c) / (1 - 4c)`$, which strictly exceeds the heuristic $`1 / (1 - 3c)`$ by $`3c^2 / ((1 - 3c)(1 - 4c)) > 0`$.
2. **Exact $`t \in [0, 1]`$ hub-coupling interpolation:** Introducing $`\nu_{e_0, t}`$ with hub coupling $`t \cdot S_{\mathrm{hub}}`$ ($`t \in [0, 1]`$) and $`S_{\mathrm{hub}} = 0`$ reference measure $`\nu_0`$ splits $`\Phi_{17}(e_0) = \log Z_{B_{17}}(e_0)`$ into a constant linear tilt $`H_* = \sum_q E_{\nu_0}[H_{arm,q}]`$, the averaged single-arm remainder ($`osc \le 8 \omega_{\mathrm{arm}}`$), and an exact $`t`$-integral over $`(E_{\nu_{e_{0,t}}} - E_{\nu_0})[\varphi_q(t, e_0)]`$. Using $`W_1(\nu_{e_{0,t}}|_s, \nu_0|_s) \le t \cdot \kappa_G \cdot ((1 - c)/(1 - 4c)) \cdot \alpha_{13,7}`$ ($`\kappa_{\mathrm{SU}(2)} = 1`$, $`\kappa_{\mathrm{SU}(3)} = \sqrt{3}`$) and the exact two-link arm Lipschitz bound on $`\varphi_q(t, e_0)`$ retains every $`O(\beta^4)`$ and higher-order inter-arm coupling with zero truncation.
3. **Exact linear plus nonlinear $`W_1`$ sensitivity split:** Differentiating $`\Phi_{17}(e_0)`$ with respect to an external link $`y`$ incident to spoke $`a_{q_0}`$ yields $`\partial_t \Phi_{17}(e_0) = \langle H_{\mathrm{lin}}, e_0\rangle + \Psi_{2a}(e_0) + \Psi_{2b}(e_0) + \Psi_{2c}(e_0)`$, where $`H_{\mathrm{lin}} = E_{\nu_0}[\delta H_{q_0}]`$ uses the exact linear-tilt constant on the certified hub ball, $`\Psi_{2a}`$ bounds the direct nonlinear arm remainder, $`\Psi_{2c}`$ bounds the $`e_0`$-drift of $`E_{\nu_{e_0}}[C_0]`$ across the 3 cube neighbors of $`a_{q_0}`$, and $`\Psi_{2b}`$ bounds the $`e_0`$-drift of $`\delta H_{q_0}`$ across all 6 cube neighbors (using the unconditional Cauchy-Schwarz $`\mathrm{SU}(3)`$ oscillation bound $`\lVert Z - E[Z] \rVert_\infty \le 2\sqrt{3}`$, which strictly dominates both `2√2` and the exact $`\mathfrak{su}(3)`$ extremum $`2 \times 1.43718`$ attained at $`T = (i/\sqrt{6}) \mathrm{diag}(1, 1, -2)`$).
4. **Outward-rounded Collatz-Wielandt Weitz contraction:** Pairing the zero-truncation $`B_{17}(U)`$ row ($`80 d_{0a}^{(17)}`$, $`64 d_{0a}^{(17)}`$) with the audited $`B_9(U)`$ row for class $`R`$ in Weitz Theorem 2.5 yields certified $`2 \times 2`$ spectral-radius upper bounds $`\rho_{\mathrm{hi}} < 1`$ and strictly positive lattice mass gaps $`m_D = -\ln(\rho_{\mathrm{hi}}) / 2 > 0`$.

## Certified $`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$ Comparison Against $`B_9`$

| Gauge Group | Audited $`B_9`$ Baseline $`\beta_D`$ | Collatz-Wielandt $`B_9`$ $`\beta_D`$ | Certified Zero-Truncation Coupled $`B_{17}`$ $`\beta_D`$ | Gain Over $`B_9`$ Baseline | Certified $`\rho_{\mathrm{hi}}`$ at $`B_{17}`$ Ceiling | Certified Mass Gap $`m_D`$ | Honest Failure Above Ceiling | Open Crossover Window $`[\beta_D, \beta_{\mathrm{UV}}]`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`\mathrm{SU}(2)`$ | 0.311 | 0.311 ($`\rho_{\mathrm{hi}} = 0.99711`$) | **0.317** | **+0.006** | 0.999697 | ≥ 0.000152 | 0.318 ($`\rho_{\mathrm{hi}} = 1.00801`$) | [0.317, 18.563] |
| $`\mathrm{SU}(3)`$ | 0.589 | 0.599 ($`\rho_{\mathrm{hi}} = 0.99942`$) | **0.601** | **+0.012** | 0.995414 | ≥ 0.002298 | 0.602 ($`\rho_{\mathrm{hi}} = 1.00180`$) | [0.601, 49.500] |

At $`\mathrm{SU}(2) \beta = 0.311`$ (the $`B_9`$ ceiling), coupled $`B_{17}`$ drops $`\rho_{\mathrm{hi}}`$ from 0.997113 down to 0.951722 ($`m_D \ge 0.02474`$). At $`\mathrm{SU}(3) \beta = 0.589`$ (the prior $`B_9`$ baseline), coupled $`B_{17}`$ drops $`\rho_{\mathrm{hi}}`$ from 0.966290 down to 0.925365 ($`m_D \ge 0.03878`$), and certifies strictly beyond both the old uncertified $`B_{17}`$ heuristic (0.595) and the Collatz-Wielandt $`B_9`$ ceiling (0.599) to 0.601 ($`\rho_{\mathrm{hi}} = 0.995414`$, honest failure at 0.602 with $`\rho_{\mathrm{hi}} = 1.001803`$) across 715,885 spoke boxes and 2,436 hub boxes in the 155-dimensional $`K = 2`$ Peter-Weyl subspace, with maximum Rump/Higham Cholesky backward-error Frobenius residual $`8.41 \times 10^{-13}`$ (more than 1,000× below the $`10^{-9}`$ diagonal pad).

## Sharp Negative Controls

1. **Abelian `4D U(1)` fails contraction:** On $`S^1`$, $`\lambda_1(\mathrm{Haar}) = 1`$ gives single-link sensitivity $`c_{U(1)}(\beta) = \beta / 2`$ (double $`\mathrm{SU}(2)`$). At the certified $`\mathrm{SU}(2)`$ coupling $`\beta = 0.317`$, `4D U(1)` has single-link 1D-axial spectral radius $`\rho_{1D} = 2.3114 > 1`$ and coupled $`B_{17}`$ lower bound $`\rho_{B_{17}, lo} = 1.1381 > 1`$. Theorem 6 additionally proves that the `4D U(1)` rational decay profile $`1 / (1 + |x - y|^2)`$ violates exponential clustering for every $`(C, m) > 0`$.
2. **Migdal-Kadanoff truncation fails past the Neumann boundary:** At $`\beta = 0.260`$ ($`c = 13 / 200`$), discarding multi-link couplings predicts $`\rho_{\mathrm{MK}}(O_6) = 0.780 < 1`$ and $`\rho_{\mathrm{MK}}(C_{24}) = 0.650 < 1`$, whereas the true zero-truncation Neumann ratios are $`\rho_{\mathrm{true}}(O_6) = 1.0541 > 1`$ and $`\rho_{\mathrm{true}}(C_{24}) = 1.0656 > 1`$.
3. **Eight live perturbed-computation mutants killed (8/8, 0 survivors):** Dropping $`(1/4)|\nabla(\delta V)|^2`$ from the $`S^1`$ Weyl bound (M1), dropping $`(1/4)(V')^2`$ from $`H_V`$ (`M2`), replacing $`(1 - c)/(1 - 4c)`$ with $`1/(1 - 3c)`$ (`M3`), exceeding $`\mathrm{SU}(2)`$ $`\beta_D`$ (`M4`), substituting `4D U(1)` sensitivity (`M5`), dropping multi-link $`C_4 + C_6 + C_{\mathrm{rem}}`$ and $`\Psi_{2a\text{–}2c}`$ couplings inside the live $`\mathrm{SU}(2)`$ coupled $`B_{17}`$ evaluator (`M6`), omitting inter-arm oscillation from $`\Omega_{hub,17}`$ (`M7`), and omitting the cube-neighbor $`C_0`$ drift $`\Psi_{2c}`$ (`M8`) are all caught deterministically by the standalone verifier.

## Lean `4.35.0` Formalization Summary

All six headline theorems compile cleanly in `code/proof/Vibe/CertifiedB17YangMillsAndWittenSchrodinger.lean` with zero `sorry`, zero `axiom`, zero `native_decide`, zero `open Classical`, and zero warnings:

1. `thm_b17ws_witten_schrodinger_hasderiv_ground_state_transform`
2. `thm_b17ws_holley_stroock_spectral_gap_stability`
3. `thm_b17ws_witten_schrodinger_quadratic_form_and_linear_failure`
4. `thm_b17ws_coupled_b17_geometry_and_schur_contraction`
5. `thm_b17ws_zero_truncation_dobrushin_mass_gap_and_mk_separation`
6. `thm_b17ws_crossover_window_honesty_and_u1_countermodel`
