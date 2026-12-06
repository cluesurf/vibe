# Certified Coupled `B₁₇` 4D `D₄` Yang-Mills Bounds and Exact `L²(Haar)` Witten-Schrödinger Perturbation

This document records the exact mathematical constructions, Lean `4.35.0` formal proofs, deterministic Rust certifier outputs, standalone verification results, and explicit open boundaries for coupled 17-link strong-coupling Dobrushin contraction on the four-dimensional `D₄` triangular-plaquette lattice together with exact `L²(Haar)` Witten-Schrödinger spectral-gap perturbation. Every bound below is certified without Monte Carlo sampling by `code/compute/physics/b17-interval-dobrushin-rust/` (using pure outward-rounded IEEE-754 interval arithmetic throughout `SU(2)` including the `S³` interval Cholesky certification, and a hybrid `f64`-anchored Schur/Peter-Weyl spectral evaluation with explicit Rump/Higham Cholesky residual verification feeding outward-rounded IEEE-754 interval Dobrushin assembly for `SU(3)`), independently audited by `test/verify/certified-b17-yang-mills-and-witten-schrodinger.ts` (`7/7` fail-closed gates, `8/8` live perturbed-computation mutants killed), and backed by six formal theorems in `code/proof/Vibe/CertifiedB17YangMillsAndWittenSchrodinger.lean`.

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
| Witten-Schrödinger `L²(Haar)` perturbation (`thm_b17ws_witten_schrodinger_hasderiv_ground_state_transform`, `thm_b17ws_holley_stroock_spectral_gap_stability`, `thm_b17ws_witten_schrodinger_quadratic_form_and_linear_failure`) | Exact `HasDerivAt` unitary Doob transform, exact `±(1/4)|∇(δV)|²` quadratic gradient shift in both `H_V` and generator `L_V = -H_V`, unconditional finite-space Holley-Stroock oscillation stability, `S¹` `41`-mode violation witness at `c = 4`, and pure outward-rounded interval `S³` `2048`-bin Cholesky gap `λ₁ ≥ 2.999` on `κ ∈ [0, 1]` | Finite-dimensional matrix and smooth 1D/manifold identities certify single-block spectral gaps and do not by themselves establish uniform infinite-volume log-Sobolev inequalities across intermediate coupling |
| Coupled `B₁₇(U)` combinatorics and `16 × 16` amplification (`thm_b17ws_coupled_b17_geometry_and_schur_contraction`) | `decide`-verified exact `D₄` root geometry across all three `U`-directions `(1,1,0,0)`, `(1,-1,0,0)`, `(0,0,1,-1)`, plus exact algebraic separation `(1 − c)/(1 − 4c) − 1/(1 − 3c) = 3c²/((1 − 3c)(1 − 4c)) > 0` | Applies to the 17-link star block under 1D-axial gauge fixing (`4c < 1`) |
| Zero-truncation coupled `B₁₇` certificates (`thm_b17ws_zero_truncation_dobrushin_mass_gap_and_mk_separation`, `results-full.json`) | Pure outward-rounded IEEE-754 interval certification for `SU(2)` yielding `β_D = 0.317` (`ρ_hi = 0.999697`, `m_D ≥ 0.000152`) and hybrid `f64`-anchored Schur/Peter-Weyl spectral evaluation (with explicit Rump/Higham Cholesky residual `‖A_pad − L L*‖_F ≤ 8.41 × 10⁻¹³ < 10⁻⁹` safety pad across `718,321` `4D` boxes) feeding strictly outward-rounded IEEE-754 interval (`next_down`/`next_up`) Dobrushin contraction assembly for `SU(3)` yielding `β_D = 0.601` (`ρ_hi = 0.995414`, `m_D ≥ 0.002298`), both instantiated as exact `norm_num`-verified rational certificates in Lean Theorem 5 | Certified strong-coupling uniqueness terminates honestly at `β_D = 0.317` (`SU(2)`) and `β_D = 0.601` (`SU(3)`), with honest failures immediately above at `0.318` (`ρ_hi = 1.00801`) and `0.602` (`ρ_hi = 1.00180`) |
| Crossover window and `4D U(1)` obstruction (`thm_b17ws_crossover_window_honesty_and_u1_countermodel`) | Explicit positive-endpoint crossover gap profile vanishing at `(β_D + β_UV) / 2`, gapless `4D U(1)` rational decay countermodel `1 / (1 + |x − y|²)`, and `4D U(1)` contraction failure | Unconditional bridging of `[0.317, 18.563]` (`SU(2)`) and `[0.601, 49.500]` (`SU(3)`), full `N`-point `D₄` Wilson-plaquette OS reflection positivity, and the continuum 4D Yang-Mills mass gap remain open |

## Exact `L²(Haar)` Witten-Schrödinger Perturbation and Quadratic Gradient Penalty

For a compact Lie group `G` with Haar measure `dμ₀` and Gibbs measure `dμ_V = Z_V⁻¹ e^{-V} dμ₀`, the unitary Doob transform `u = e^{V/2} f` maps the symmetric positive Dirichlet form `∫ |∇u|² dμ_V` to the `L²(Haar)` Witten-Schrödinger quadratic form

```text
<f, H_V f>_{L^2(Haar)} = integral ( |nabla f|^2 + W_V |f|^2 ) d mu_0,
W_V = (1/4) |nabla V|^2 - (1/2) Delta V
```

where `Δ = div ∇ ≤ 0` is the analyst Laplacian and `H_V = -Δ + W_V ≥ 0` annihilates the ground state `ψ₀ = e^{-V/2}` identically. Under a potential perturbation `V → V + δV`, expanding `|∇(V + δV)|² = |∇V|² + 2⟨∇V, ∇(δV)⟩ + |∇(δV)|²` yields the exact forward Hamiltonian shift and negative-semidefinite generator shift `L_V = -H_V`:

```text
<f, H_{V+dV} f> = <f, H_V f> + integral ( -(1/2) Delta(dV) + (1/2) <nabla V, nabla dV> + (1/4) |nabla dV|^2 ) |f|^2 d mu_0
<f, L_{V+dV} f> = <f, L_V f> + integral ( +(1/2) Delta(dV) - (1/4) |nabla dV|^2 - (1/2) <nabla V, nabla dV> ) |f|^2 d mu_0
```

Omitting the quadratic `(1/4)|∇(δV)|²` gradient-norm term invalidates Weyl eigenvalue perturbation whenever `|∇(δV)|²` is non-negligible. On the circle `S¹` with `V = 0` and `δV(θ) = c cos θ`, the unperturbed Haar spectrum has `λ₀ = 0` and `λ₁ = 1`, while the true Witten potential is `W_{δV}(θ) = (1/4) c² sin²θ + (1/2) c cos θ`. At `θ = π/2`, `δV''(π/2) = 0` so a linear formula predicts zero potential shift, whereas `W_{δV}(π/2) = (1/4) c² > 0`. Diagonalizing `H_{δV}` in the `41`-mode real Fourier basis (`k ≤ 20`) confirms that the omitted-quadratic linear bound `(1/2)‖δV''‖_∞ = c/2` fails strictly at `c = 4` and `c = 5`, while both the exact quadratic Weyl bound `(1/2)c + (1/4)c²` and the Holley-Stroock oscillation floor `e^{-2c}` hold across every value:

| `c` | `λ₀(H_{δV})` | `λ₁(H_{δV})` | True Shift `|λ₁ − 1|` | Invalid Linear `c/2` | Quadratic Penalty `c²/4` | Exact Quadratic Weyl | Sharp `‖W_{δV}‖_∞` | Holley-Stroock `e^{-2c}` | Linear Violated |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `0.5` | `0.0000` | `1.0416` | `0.0416` | `0.2500` | `0.0625` | `0.3125` | `0.2500` | `0.3679` | no |
| `1.0` | `0.0000` | `1.1655` | `0.1655` | `0.5000` | `0.2500` | `0.7500` | `0.5000` | `0.1353` | no |
| `2.0` | `0.0000` | `1.6474` | `0.6474` | `1.0000` | `1.0000` | `2.0000` | `1.2500` | `0.0183` | no |
| `3.0` | `0.0000` | `2.3982` | `1.3982` | `1.5000` | `2.2500` | `3.7500` | `2.5000` | `0.0025` | no |
| `4.0` | `0.0000` | `3.3342` | `2.3342` | `2.0000` | `4.0000` | `6.0000` | `4.2500` | `0.0003` | **yes** |
| `5.0` | `0.0000` | `4.3550` | `3.3550` | `2.5000` | `6.2500` | `8.7500` | `6.5000` | `0.00005` | **yes** |

On `S³ = SU(2)` with linear tilt `V(θ) = −κ cos θ` (`κ ∈ [0, 1]`), the exact Witten potential is `W_κ(θ) = (1/4) κ² sin²θ − (3/2) κ cos θ`. Retaining the exact quadratic Weyl box radius `(3/2) δκ + (1/2) κ_mid δκ + (1/4) δκ²` across `2048` subintervals with pure outward-rounded IEEE-754 interval `16 × 16` Schur-complement Cholesky certification in both the `j = 0` and `j = 1` harmonic sectors (plus analytic `j ≥ 2` floor `8 − 3κ/2 ≥ 6.5`) certifies `λ₁(e^{κ cos θ}) ≥ 2.9990` for all `κ ∈ [0, 1]` with minimum interval Cholesky pivot `6.338 × 10⁻⁴`.

## Zero-Truncation Coupled `B₁₇(U)` Contraction on 4D `D₄`

Under 1D-axial gauge fixing (`F = (0,0,1,1)` frozen to identity), every one of the three `U`-directions `U_c = (1,1,0,0)` and `U_s = (1,-1,0,0), (0,0,1,-1)` has an identical 17-link star `B₁₇(U)` consisting of `1` central hub `e₀` and `16` `R`-class spokes grouped into `8` two-link arms `(a_q, b_q)` indexed by the 3-cube `Q₃`. The `12` cube edges split into `4` frozen `F` matching edges (`8` frozen cube triangles creating direct `O(β)` 2-link spoke couplings) and `8` active `U`-class cube edges (`16` active cube triangles). Every spoke has internal spoke degree `4` (`1` arm partner plus `3` cube neighbors) and external profile `(5 U, 4 R)`, giving `(80 U, 64 R)` external incidences and `0` direct hub externals.

Previous heuristic `B₁₇` estimates replaced the coupled 16-spoke measure by an uncertified `1 / (1 − 3c)` factor and an `O(β⁶)` oscillation estimate that omitted `O(β⁴)` tetrahedral hub-to-cube couplings and inter-arm correlations. Our zero-truncation certifier closes both gaps directly:

1. **Exact 8-arm / 16-spoke Dobrushin contraction:** Conditioned on `e₀`, each two-link arm `(a_q, b_q)` responds to its `6` cube neighbors with sensitivity `3c / (1 − c²) + 3c² / (1 − c²) = 3c / (1 − c)`. Solving `M ≤ d₀ + (3c / (1 − c)) M` for `4c < 1` yields the exact amplification factor `(1 − c) / (1 − 4c)`, which strictly exceeds the heuristic `1 / (1 − 3c)` by `3c² / ((1 − 3c)(1 − 4c)) > 0`.
2. **Exact `t ∈ [0, 1]` hub-coupling interpolation:** Introducing `ν_{e₀, t}` with hub coupling `t · S_hub` (`t ∈ [0, 1]`) and `S_hub = 0` reference measure `ν₀` splits `Φ₁₇(e₀) = log Z_{B₁₇}(e₀)` into a constant linear tilt `H_* = ∑_q E_{ν₀}[H_{arm,q}]`, the averaged single-arm remainder (`osc ≤ 8 ω_arm`), and an exact `t`-integral over `(E_{ν_{e₀,t}} − E_{ν₀})[φ_q(t, e₀)]`. Using `W₁(ν_{e₀,t}|_s, ν₀|_s) ≤ t · κ_G · ((1 − c)/(1 − 4c)) · α_{13,7}` (`κ_{SU(2)} = 1`, `κ_{SU(3)} = √3`) and the exact two-link arm Lipschitz bound on `φ_q(t, e₀)` retains every `O(β⁴)` and higher-order inter-arm coupling with zero truncation.
3. **Exact linear plus nonlinear `W₁` sensitivity split:** Differentiating `Φ₁₇(e₀)` with respect to an external link `y` incident to spoke `a_{q₀}` yields `∂_t Φ₁₇(e₀) = ⟨H_lin, e₀⟩ + Ψ_{2a}(e₀) + Ψ_{2b}(e₀) + Ψ_{2c}(e₀)`, where `H_lin = E_{ν₀}[δH_{q₀}]` uses the exact linear-tilt constant on the certified hub ball, `Ψ_{2a}` bounds the direct nonlinear arm remainder, `Ψ_{2c}` bounds the `e₀`-drift of `E_{ν_{e₀}}[C₀]` across the `3` cube neighbors of `a_{q₀}`, and `Ψ_{2b}` bounds the `e₀`-drift of `δH_{q₀}` across all `6` cube neighbors (using the unconditional Cauchy-Schwarz `SU(3)` oscillation bound `‖Z − E[Z]‖_∞ ≤ 2√3`, which strictly dominates both `2√2` and the exact `su(3)` extremum `2 × 1.43718` attained at `T = (i/√6) diag(1, 1, −2)`).
4. **Outward-rounded Collatz-Wielandt Weitz contraction:** Pairing the zero-truncation `B₁₇(U)` row (`80 d_{0a}^{(17)}`, `64 d_{0a}^{(17)}`) with the audited `B₉(U)` row for class `R` in Weitz Theorem 2.5 yields certified `2 × 2` spectral-radius upper bounds `ρ_hi < 1` and strictly positive lattice mass gaps `m_D = −ln(ρ_hi) / 2 > 0`.

## Certified `SU(2)` and `SU(3)` Comparison Against `B₉`

| Gauge Group | Audited `B₉` Baseline `β_D` | Collatz-Wielandt `B₉` `β_D` | Certified Zero-Truncation Coupled `B₁₇` `β_D` | Gain Over `B₉` Baseline | Certified `ρ_hi` at `B₁₇` Ceiling | Certified Mass Gap `m_D` | Honest Failure Above Ceiling | Open Crossover Window `[β_D, β_UV]` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `SU(2)` | `0.311` | `0.311` (`ρ_hi = 0.99711`) | **`0.317`** | **`+0.006`** | `0.999697` | `≥ 0.000152` | `0.318` (`ρ_hi = 1.00801`) | `[0.317, 18.563]` |
| `SU(3)` | `0.589` | `0.599` (`ρ_hi = 0.99942`) | **`0.601`** | **`+0.012`** | `0.995414` | `≥ 0.002298` | `0.602` (`ρ_hi = 1.00180`) | `[0.601, 49.500]` |

At `SU(2) β = 0.311` (the `B₉` ceiling), coupled `B₁₇` drops `ρ_hi` from `0.997113` down to `0.951722` (`m_D ≥ 0.02474`). At `SU(3) β = 0.589` (the prior `B₉` baseline), coupled `B₁₇` drops `ρ_hi` from `0.966290` down to `0.925365` (`m_D ≥ 0.03878`), and certifies strictly beyond both the old uncertified `B₁₇` heuristic (`0.595`) and the Collatz-Wielandt `B₉` ceiling (`0.599`) to `0.601` (`ρ_hi = 0.995414`, honest failure at `0.602` with `ρ_hi = 1.001803`) across `715,885` spoke boxes and `2,436` hub boxes in the `155`-dimensional `K = 2` Peter-Weyl subspace, with maximum Rump/Higham Cholesky backward-error Frobenius residual `8.41 × 10⁻¹³` (more than `1,000×` below the `10⁻⁹` diagonal pad).

## Sharp Negative Controls

1. **Abelian `4D U(1)` fails contraction:** On `S¹`, `λ₁(Haar) = 1` gives single-link sensitivity `c_{U(1)}(β) = β / 2` (double `SU(2)`). At the certified `SU(2)` coupling `β = 0.317`, `4D U(1)` has single-link 1D-axial spectral radius `ρ_{1D} = 2.3114 > 1` and coupled `B₁₇` lower bound `ρ_{B₁₇, lo} = 1.1381 > 1`. Theorem 6 additionally proves that the `4D U(1)` rational decay profile `1 / (1 + |x − y|²)` violates exponential clustering for every `(C, m) > 0`.
2. **Migdal-Kadanoff truncation fails past the Neumann boundary:** At `β = 0.260` (`c = 13 / 200`), discarding multi-link couplings predicts `ρ_MK(O₆) = 0.780 < 1` and `ρ_MK(C₂₄) = 0.650 < 1`, whereas the true zero-truncation Neumann ratios are `ρ_true(O₆) = 1.0541 > 1` and `ρ_true(C₂₄) = 1.0656 > 1`.
3. **Eight live perturbed-computation mutants killed (`8/8`, `0` survivors):** Dropping `(1/4)|∇(δV)|²` from the `S¹` Weyl bound (`M1`), dropping `(1/4)(V')²` from `H_V` (`M2`), replacing `(1 − c)/(1 − 4c)` with `1/(1 − 3c)` (`M3`), exceeding `SU(2)` `β_D` (`M4`), substituting `4D U(1)` sensitivity (`M5`), dropping multi-link `C₄ + C₆ + C_rem` and `Ψ_{2a..2c}` couplings inside the live `SU(2)` coupled `B₁₇` evaluator (`M6`), omitting inter-arm oscillation from `Ω_{hub,17}` (`M7`), and omitting the cube-neighbor `C₀` drift `Ψ_{2c}` (`M8`) are all caught deterministically by the standalone verifier.

## Lean `4.35.0` Formalization Summary

All six headline theorems compile cleanly in `code/proof/Vibe/CertifiedB17YangMillsAndWittenSchrodinger.lean` with zero `sorry`, zero `axiom`, zero `native_decide`, zero `open Classical`, and zero warnings:

1. `thm_b17ws_witten_schrodinger_hasderiv_ground_state_transform`
2. `thm_b17ws_holley_stroock_spectral_gap_stability`
3. `thm_b17ws_witten_schrodinger_quadratic_form_and_linear_failure`
4. `thm_b17ws_coupled_b17_geometry_and_schur_contraction`
5. `thm_b17ws_zero_truncation_dobrushin_mass_gap_and_mk_separation`
6. `thm_b17ws_crossover_window_honesty_and_u1_countermodel`
