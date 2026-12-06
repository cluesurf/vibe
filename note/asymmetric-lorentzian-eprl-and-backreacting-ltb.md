# Asymmetric Lorentzian EPRL Spin-Foam Amplitudes and Backreacting Vaidya-LTB Holonomy Bounce

Two finite-model boundaries remained open in earlier discrete Lorentzian gravity checks. First, coherent Livine-Speziale `SL(2, ℂ)` Engle-Pereira-Rovelli-Livine (EPRL) 4-simplex integrals had been evaluated only on the one-dimensional symmetric-boost slice (`r₁ = r₂ = r₃ = r₄ = r`) of a single equilateral-base simplex, leaving genuine four-dimensional asymmetric-boost (`r₁ ≠ r₂ ≠ r₃ ≠ r₄`) integration and multi-simplex gluing across a shared bulk tetrahedron untested. Second, inhomogeneous 3+1D Lemaître-Tolman-Bondi (LTB) holonomy-regularized dust collapse had been integrated only at fixed shell mass `M(r)`, without live dynamical Vaidya Hawking mass-loss backreaction or explicit separation of the three geometric horizon scales.

This note documents the exact algebraic formulations, standalone deterministic numerical verification in `test/verify/asymmetric-lorentzian-eprl-and-backreacting-ltb.ts` (seven fail-closed gates, eight negative-control mutants killed with zero survivors, wall time `< 0.4 s`, RSS `< 110 MB`), and six formal theorems in `code/proof/Vibe/AsymmetricLorentzianEPRLAndBackreactingLTB.lean` (zero placeholders, zero custom axioms, zero classical or native-decide escapes).

Two physical boundaries remain explicitly open. Evaluating one-simplex and two-simplex Lorentzian EPRL amplitudes does not prove a non-perturbative continuum 4D quantum-gravity fixed point or ultraviolet-complete spin-foam renormalization group flow. Likewise, the coupled 3+1D Vaidya-LTB holonomy bounce is an effective semiclassical collapse model rather than a microscopic derivation of 3+1D black-hole collapse and evaporation directly from unmodified bare `U` on `{3,4,3,4}`.

## Principal-Series Casimirs and Asymmetric Four-Valent Boosters

In the unitary principal series of `SL(2, ℂ)` labeled by continuous rapidity parameter `ρ ∈ ℝ` and half-integer spin `k ∈ (1/2) ℤ`, the two Lorentz Casimir invariants take exact polynomial form:

```text
C₁(ρ, k) = 2 (ρ² − k² − 1)
C₂(ρ, k) = 2 ρ k
```

Imposing the EPRL linear simplicity constraint `ρ = γ k` with positive Barbero-Immirzi parameter `γ > 0` fixes both Casimirs uniquely along the minimal `Y_γ` embedding (`k = j`):

```text
C₁(γ k, k) = 2 ((γ² − 1) k² − 1)
C₂(γ k, k) = 2 γ k²
```

Theorem `thm_aleb_sl2c_principal_series_casimir_and_simplicity` proves these identities, establishes exact `γ`-injectivity (`C₂(γ₁ k, k) = C₂(γ₂ k, k) ↔ γ₁ = γ₂` for `k ≠ 0`) and unbounded Casimir ratio `C₂ / (2 k²) = γ` across all `γ > 0`, and verifies parity invariance `(ρ, k) ↦ (−ρ, −k)` alongside orientation reversal `ρ ↦ −ρ` flipping `C₂ ↦ −C₂`.

Gate `ALEB-1` independently verifies the Casimir algebra to `2.8 × 10⁻¹⁷`, cross-checks rapidity-uniform Gauss-Legendre boost matrices `d^{(ρ, k)}_{j, l, p}(r)` against Speziale's exact finite-sum closed form to `1.3 × 10⁻¹⁵`, verifies principal-series unitarity `∑_{l ≥ j} |d^{(ρ, j)}_{j, l, p}(r)|² = 1` to `4.4 × 10⁻¹⁶`, and checks parity `d^{(ρ, j)}_{j, j, −p}(r) = conj(d^{(ρ, j)}_{j, j, p}(r))` to `1.1 × 10⁻¹⁶`. Evaluating the 4-valent Lorentzian EPRL booster `B₄(j_f, l_f, i_a, k_a; γ)` across symmetric (`[1, 1, 1, 1]`), asymmetric (`[1, 1, 2, 2]` and `[1, 3/2, 2, 5/2]`), and off-diagonal (`l_f ≠ j_f`) spin tuples for `γ ∈ {0.2375, 0.5, 1.0, 2.0}` confirms `N` versus `2N` panel quadrature agreement to `7.7 × 10⁻¹⁴`, reality on diagonal tuples to `< 10⁻¹²`, and `(j₁, j₂) ↔ (j₃, j₄)` swap symmetry to `1.7 × 10⁻¹⁸`.

## Asymmetric-Boost Four-Simplex Coherent Amplitude

Moving beyond the one-dimensional symmetric-boost slice requires a Lorentzian 4-simplex in Minkowski space `ℝ^{1,3}` (`η = diag(−1, +1, +1, +1)`) whose four side tetrahedra `τ₁, τ₂, τ₃, τ₄` meet the spacelike base tetrahedron `τ₀` (`t = 0`) at four strictly distinct hyperbolic boost rapidities `r₁* ≠ r₂* ≠ r₃* ≠ r₄*`.

Fix the regular base tetrahedron `τ₀` with vertices `(0, 1, 1, 1)`, `(0, 1, −1, −1)`, `(0, −1, 1, −1)`, and `(0, −1, −1, 1)`, outward base-face unit normals `u_a`, and face areas `A_{0a} = 2 √3`. Placing the future apex at an off-centroid position `v₀ = (T, δ)` with `T > 0` and `u_a · δ < 1 / √3 − T` yields four strictly spacelike side tetrahedra with future-pointing unit timelike 4-normals `N_a = (cosh r_a*, −sinh r_a* u_a)`, where:

```text
tanh r_a* = T / (1 / √3 − u_a · δ)
```

Theorem `thm_aleb_barrett_crane_degeneracy_vs_eprl_gamma_sensitivity` proves that distinct projections `u_a · δ ≠ u_b · δ` strictly separate the boost slopes `tanh r_a* ≠ tanh r_b*`. For `Δ₁` at `T₁ = 0.34` and `δ₁ = (0.08, −0.05, 0.03)`, the four exact saddle rapidities are `r* = (0.626, 0.598, 0.869, 0.676)` with minimum pairwise gap `0.029`, exact 3D vector closure `‖A_{0a} m_a + ∑_{b ≠ a} A_{ab} w_{a→b}‖ < 10⁻¹³` in every side tetrahedron, and Lorentzian Schläfli residual `|∑_f A_f ∂Θ_f / ∂q| = 6.9 × 10⁻¹⁰` across all four deformation coordinates `(T, δx, δy, δz)`.

With `τ₀` gauge-fixed (`g₀ = I`) and boundary coherent spinors aligned at `r*`, the four-dimensional Barrett-Dowdall-Fairbairn-Gomes-Hellmann (BDFGH) action `S^{Lor}(r₁, r₂, r₃, r₄; λ, γ)` satisfies `|Re(S(r*))| < 10⁻¹³`, `|Im(S(r*)) − γ λ S_Regge(Δ₁)| < 10⁻¹¹`, full 4D gradient stationarity `‖∇_r S(r*)‖_∞ = 2.6 × 10⁻¹⁰`, and strictly negative-definite 4D real Hessian `H_Re` (softest unit-scale eigenvalue `−0.29`). Changing coordinates into the exact orthonormal eigenbasis of `H_Re` maps `Re(S)` onto an isotropic unit-width 4D Gaussian, allowing direct 4D tensor-product Gauss-Legendre integration across `γ ∈ {0.2375, 0.5, 1.0, 2.0}`. Because the 4D complex Hessian `H_C = H_Re + i H_Im(γ)` carries four eigenvalues rather than one, the analytical stationary-phase prefactor `det(−H_C)^{−1/2}` contributes an exact zero-parameter phase shift `φ₀(γ) = −(1/2) arg det(−H_C)`.

| Barbero-Immirzi `γ` | Single Asymmetric 4-Simplex `Δ₁` Corr | Glued 2-Simplex Proper `Δ₁ ∪ Δ₂` Corr | Glued 2-Simplex Unprojected Corr |
| --- | --- | --- | --- |
| `0.2375` | `1.0000` | `0.9995` | `0.9997` |
| `0.5000` | `0.9995` | `0.9964` | `0.9978` |
| `1.0000` | `0.9998` | `0.9989` | `0.9994` |
| `2.0000` | `0.9930` | `0.9952` | `0.9984` |
| `0.0000` (Barrett-Crane) | Flat `+1.0000` (no oscillation) | Flat `+1.0000` (no oscillation) | Flat `+1.0000` (no oscillation) |

Gate `ALEB-2` confirms all four `γ` correlations exceed `0.99` on `Δ₁`, while Barrett-Crane (`γ = 0`) remains strictly flat (`+1.0000`) with zero curvature response and a `0.6 rad` non-geometric spinor tilt suppresses the coherent envelope to `7.10 × 10⁻⁶`.

## Glued Two-Simplex Amplitude and Additive Deficit Curvature

Gluing a second distinct asymmetric Lorentzian 4-simplex `Δ₂` (`T₂ = 0.38`, `δ₂ = (−0.06, 0.04, −0.02)`, `S_Regge(Δ₂) = 0.5264`) onto `Δ₁` (`S_Regge(Δ₁) = 0.3676`) across their shared bulk tetrahedron `τ_shared = τ₀` tests curvature additivity across an interior interface. All four shared triangles match areas to `< 10⁻¹⁴`, carry combined dihedral rapidities `r_a^{(1)*} + r_a^{(2)*}` with total asymmetric boost deficit `0.975` relative to a symmetric reference gluing, and satisfy exact Regge action additivity `S_Regge(Δ₁ ∪ Δ₂) = S_Regge(Δ₁) + S_Regge(Δ₂) = 0.8940` to `5.6 × 10⁻¹⁵`.

Theorem `thm_aleb_two_simplex_glued_regge_additivity_and_deficit` proves exact shared-face dihedral additivity, uniform area-rescaling linearity, shared-face deficit flatness characterization `ε_shared = 2 π − (θ₁ + θ₂) = 0 ↔ θ₁ + θ₂ = 2 π`, and the exact two-orientation cosine product identity:

```text
(2 cos(γ S₁)) (2 cos(γ S₂)) = 2 cos(γ (S₁ + S₂)) + 2 cos(γ (S₁ − S₂))
```

Gate `ALEB-3` evaluates both sectors explicitly over the glued `4D × 4D` asymmetric boost space. The orientation-consistent (proper) EPRL sector tracks `cos(γ λ (S₁ + S₂) + φ₁ + φ₂)` with correlation `0.9952` to `0.9995` across all four `γ`, while the unprojected two-orientation product tracks the mixed `0.5 (cos(γ λ (S₁ + S₂) + φ₁ + φ₂) + cos(γ λ (S₁ − S₂) + φ₁ − φ₂))` superposition with minimum correlation `0.9978`. The Barrett-Crane (`γ = 0`) glued control stays strictly flat at `+1.0000`, confirming complete insensitivity to the additive deficit curvature.

## Backreacting Vaidya-LTB Holonomy Collapse and Bounce

To couple inhomogeneous 3+1D spherical dust collapse (`R(t, r)`, initial shell mass `M₀(r)` with inhomogeneity `α = 0.04`, `R_max = 8.0`, `M_tot(0) = 2.0`, `N_shells = 16`) to live dynamical Hawking mass loss without introducing a coordinate `1 / Ṙ` singularity at the bounce, each shell `k` is parameterized by its live Misner-Sharp mass `M_k(t)` and holonomy phase `θ_k(t)` defined through `ρ_k(t) = 3 M_k(t) / (4 π R_k(t)³) = ρ_c sin² θ_k(t)`.

Setting `H_max = √(8 π ρ_c / 3)` (in `G = c = 1` units), the core-regulated Vaidya Hawking mass flux and holonomy-phase evolution satisfy the nonsingular system:

```text
dM_k / dt = −(α_k / (M_k² + M_reg,k²)) (1 − ρ_k / ρ_c)
dθ_k / dt = (3 / 2) H_max sin² θ_k − (α_k / (2 M_k (M_k² + M_reg,k²))) sin θ_k cos θ_k
```

Differentiating `R_k = (3 M_k / (4 π ρ_c sin² θ_k))^{1/3}` cancels the `dM_k / dt` terms algebraically and yields `H_k = Ṙ_k / R_k = −H_max sin θ_k cos θ_k`, enforcing the exact holonomy-modified LTB Hamiltonian constraint at every instant:

```text
H_k² = (8 π / 3) ρ_k (1 − ρ_k / ρ_c)
```

At `θ_k = π / 2` (`ρ_k = ρ_c`), `H_k = 0` and `dθ_k / dt = +(3 / 2) H_max > 0`, driving a smooth nonsingular bounce exit from collapse (`θ_k < π / 2`) to expansion (`θ_k > π / 2`). Outside the bounce core (`ρ_k ≪ ρ_c`), `1 − ρ_k / ρ_c ≈ 1` reproduces the core-regulated Vaidya Hawking law `dM / dt ≈ −α_H / (M² + M_reg²)`. Theorems `thm_aleb_vaidya_ltb_hawking_mass_loss_monotonicity` and `thm_aleb_holonomy_bounce_turning_point_and_density_ceiling` prove the core-regulated rate bound `−α_H / M_reg² ≤ dM / dv < 0`, strict mass decay across discrete histories, apparent-horizon area shrinkage `A_AH(M₂) < A_AH(M₁)` versus wrong-sign growth, exact turning point `H² = 0` at `ρ = ρ_c`, repulsive bounce acceleration `+3 G M / R² > 0` versus classical `−G M / R² < 0`, and unconditional density bound `0 ≤ ρ_c sin² θ ≤ ρ_c`.

Gate `ALEB-4` integrates all `16` shells together with their exact tangent-ODE radial derivatives `(M_k', θ_k')` via fourth-order Runge-Kutta (`α_H = 0.14`, `M_reg = 0.35`, `ρ_c = 1.0`, `dt = 0.004`, `t ∈ [0, 15]`).

| Backreacting Vaidya-LTB Observable (`ALEB-4`) | Measured Value | Baseline or Negative Control |
| --- | --- | --- |
| Outer shell mass `M_out(0) → M_out(t_bounce) → M_out(15)` | `2.000 → 1.706 → 1.311` (`−34.5%`) | Wrong-sign `ALEB-MUT-6` grows mass and fails shrinkage |
| Max Hamiltonian constraint residual `|H² − (8π/3) ρ (1 − ρ/ρ_c)|` | `< 10⁻¹³` (all shells, all steps) | Exact kinematic holonomy lock |
| Outer apparent horizon `R_AH^{outer}` | `3.556` (shrunk by `0.410`) | Non-radiating holonomy LTB (`α_H = 0`): `3.966` |
| Inner apparent horizon `R_AH^{inner}` and core bounce `R_bounce` | `R_in = 0.809`, `R_b = 0.741` | Dual horizons on `≥ 6` shells, smooth exit `Ṙ_exit > 0.5` |
| Peak Kretschmann scalar `K_max` | `3,294.9` (`< 2 × 192 π² ρ_c²`) | Classical RK4 (`ρ_c → ∞`): `K_cl / K_max = 9.26 × 10⁸` |
| Peak electric Weyl scalar `max |C_{t r t r}|` | `6.322` | Homogeneous Oppenheimer-Snyder (`α = 0`): `7.0 × 10⁻¹⁴` |

## Three-Horizon Admissibility and Hyperbolic Bath Capacity

Following Section 4 of `note/verification-discipline.md`, Gate `ALEB-5` and `thm_aleb_three_horizon_admissibility_and_hyperbolic_bath_bridge` separate the three distinct geometric boundaries so discrete lattice-cutoff bounce physics is never conflated with exterior horizon structure:

1. **Lattice causal boundary (`v_lattice = 1` cell/beat):** Every `D₄` root in `Vibe.Base.D4.root24` satisfies exact squared norm `|r|² = 2`, fixing the microscopic 1-hop signaling cone while keeping the core bounce radius `R_b = 0.741 > 0` strictly resolved.
2. **Dynamical Vaidya-LTB apparent horizons (`R_in = 0.809`, `R_out = 3.556`):** Trapped-surface evolution (`Ṙ < −1`) forms dual inner and outer horizons lying strictly inside the initial classical Schwarzschild radius `2 M₀ = 4.0`, shrinks by `0.410` under live Hawking backreaction, and vanishes prior to the smooth bounce exit.
3. **Finite-resolution exterior observer boundary (`R_obs = 3.743` at `ε_SNR = 0.05`):** Satisfies the strict ordering `0 < R_b < R_in < R_out < R_obs`, separating the observable exterior from both the trapped region and the holonomy core.

Direct bridging to `Vibe.thm_unconditional_cusp_shell_exp` certifies `{3,4,3,4}` Cartier-Foata radiation bath shell counts `N_D ≥ 18^D`. At depth `D = 3`, `N₃ = 6,034` shells carry ternary log-capacity `N₃ ln 3 = 6,629.0`, vastly exceeding the outgoing Bekenstein-Hawking entropy release `ΔS_BH = 4 π (M₀² − M_final²) = 28.68` without finite-box recurrence.

## Formal Verification Summary and Negative-Control Audit

Gate `ALEB-6` verifies static Grade-A Lean `4.35.0` hygiene across `code/proof/Vibe/AsymmetricLorentzianEPRLAndBackreactingLTB.lean`, and Gate `ALEB-7` executes eight deterministic per-equation negative-control mutants (`ALEB-MUT-1` through `ALEB-MUT-8`: Barrett-Crane `γ = 0`, forced symmetric boosts on `Δ₁`, flipped glued sign `S₁ − S₂`, `0.6 rad` non-geometric spinor tilt, classical `ρ_c → ∞` singularity, wrong-sign `+α_H` Hawking emission, collapsed observer boundary `R_obs ≤ R_out`, and homogeneous `α = 0` Weyl collapse), killing `8 / 8` with zero survivors.

| Theorem (`Vibe.AsymmetricLorentzianEPRLAndBackreactingLTB`) | Exact Mathematical Result Proved | Remaining Open Boundary |
| --- | --- | --- |
| `thm_aleb_sl2c_principal_series_casimir_and_simplicity` | `C₁ = 2 ((γ² − 1) k² − 1)`, `C₂ = 2 γ k²`, `γ`-injectivity, `C₂ / (2 k²) = γ`, parity and orientation flip | Continuum 4D spin-foam renormalization group fixed point |
| `thm_aleb_two_simplex_glued_regge_additivity_and_deficit` | Glued `S(Δ₁) + S(Δ₂)` additivity, `A ↦ λ A` scaling, `ε_shared = 2 π − (θ₁ + θ₂)` flatness, cosine product decomposition | Arbitrary-valence bulk triangulations with dynamical edge sums |
| `thm_aleb_barrett_crane_degeneracy_vs_eprl_gamma_sensitivity` | Barrett-Crane `C₂ = 0`, `C₁ < 0`, `cos(0 · S) = 1` vs EPRL `γ` and curvature sensitivity, asymmetric boost-slope separation | Non-perturbative measure uniqueness in multi-simplex spin foams |
| `thm_aleb_vaidya_ltb_hawking_mass_loss_monotonicity` | Core-regulated bound `−α_H / M_reg² ≤ dM / dv < 0`, discrete mass decay, `A_AH` shrinkage vs wrong-sign growth | Microscopic derivation of 3+1D Hawking radiation from bare `U` |
| `thm_aleb_holonomy_bounce_turning_point_and_density_ceiling` | `H² = 0` at `ρ = ρ_c`, `0 ≤ H² ↔ ρ ≤ ρ_c`, `+3 G M / R²` repulsive bounce vs classical `−G M / R²`, `ρ = ρ_c sin² θ` ceiling | Non-perturbative backreaction of quantum metric fluctuations at bounce |
| `thm_aleb_three_horizon_admissibility_and_hyperbolic_bath_bridge` | `0 < R_b < R_in < R_out < R_obs`, sub-Schwarzschild `Ṙ²(2 G M) < 1`, `D₄` `|r|² = 2`, `{3,4,3,4}` `cuspShell D ≥ 18^D > D` | End-to-end 3+1D dynamical collapse and unitary Page recovery from bare `U` |
