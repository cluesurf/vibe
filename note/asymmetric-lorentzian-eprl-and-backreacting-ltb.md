# Asymmetric Lorentzian EPRL Spin-Foam Amplitudes and Holonomy-Bounce Shell ODE

Two finite-model boundaries remained open in earlier discrete Lorentzian gravity checks. First, coherent Livine-Speziale `SL(2, ℂ)` Engle-Pereira-Rovelli-Livine (EPRL) 4-simplex saddle checks had been evaluated only on the one-dimensional symmetric-boost slice (`r₁ = r₂ = r₃ = r₄ = r`), leaving four-rapidity asymmetric-boost (`r₁ ≠ r₂ ≠ r₃ ≠ r₄`) saddle integration and boundary-matched two-simplex products untested. Second, inhomogeneous holonomy-regularized shell collapse had been integrated only at fixed shell mass `M(r)`, without trapped-phase-gated mass loss or an exact algebraic proof of apparent-horizon root existence and ordering above the critical holonomy mass.

This note documents the exact algebraic formulations, standalone deterministic numerical verification in `test/verify/asymmetric-lorentzian-eprl-and-backreacting-ltb.ts` (seven fail-closed gates, nine genuine perturbed-computation negative-control mutants killed with zero survivors, wall time `< 0.4 s`, RSS `< 115 MB`), and one non-tautological public headline theorem in `code/proof/Vibe/AsymmetricLorentzianEPRLAndBackreactingLTB.lean` (zero placeholders, zero custom axioms, zero classical or native-decide escapes, with elementary Casimir, cosine-product, rate, and turning-point checks demoted to private helpers).

Three physical boundaries remain explicitly open. First, `ALEB-2` is a four-rapidity local saddle-neighborhood Barrett-Dowdall-Fairbairn-Gomes-Hellmann (BDFGH) check with frozen `SU(2)` rotations and frozen boundary face spinors `z_{vf}`, not a full 24-dimensional `SL(2, ℂ)⁴` and spinor integral. Second, `ALEB-3` evaluates the factorized product of two boundary-matched 1-simplex amplitudes sharing one tetrahedron `τ_shared`, which has zero interior (bulk) triangles because every triangle of `τ_shared` remains on the boundary of `Δ₁ ∪ Δ₂`. Forming an interior bulk hinge in 4D requires at least three glued 4-simplices around a shared triangle (as in the `Δ₃` triangulation), so `ALEB-3` neither computes bulk deficit curvature nor proves a continuum 4D spin-foam renormalization group fixed point. Third, `ALEB-4` and `ALEB-5` study a 1D phenomenological holonomy-bounce shell ODE with decoupled radial shells and tangent-ODE diagnostics rather than a coupled 3+1D Vaidya-LTB Einstein solution with `G_{tr} ≠ 0`, and they do not derive black-hole collapse or evaporation microscopically from unmodified bare `U` on `{3,4,3,4}`.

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

Gate `ALEB-1` independently verifies the Casimir algebra to `2.8 × 10⁻¹⁷`, cross-checks rapidity-uniform Gauss-Legendre boost matrices `d^{(ρ, k)}_{j, l, p}(r)` against Speziale's exact finite-sum closed form to `1.3 × 10⁻¹⁵`, verifies principal-series unitarity `∑_{l ≥ j} |d^{(ρ, j)}_{j, l, p}(r)|² = 1` to `4.4 × 10⁻¹⁶`, and checks parity `d^{(ρ, j)}_{j, j, −p}(r) = conj(d^{(ρ, j)}_{j, j, p}(r))` to `1.1 × 10⁻¹⁶`. Evaluating the 4-valent Lorentzian EPRL booster `B₄(j_f, l_f, i_a, k_a | γ)` across symmetric (`[1, 1, 1, 1]`), asymmetric (`[1, 1, 2, 2]` and `[1, 3/2, 2, 5/2]`), and off-diagonal (`l_f ≠ j_f`) spin tuples for `γ ∈ {0.2375, 0.5, 1.0, 2.0}` confirms `N` versus `2N` panel quadrature agreement to `7.7 × 10⁻¹⁴`, reality on diagonal tuples to `< 10⁻¹²`, and `(j₁, j₂) ↔ (j₃, j₄)` swap symmetry to `1.7 × 10⁻¹⁸`.

## Four-Rapidity Local Saddle-Neighborhood BDFGH Check

Moving beyond the one-dimensional symmetric-boost slice places a Lorentzian 4-simplex in Minkowski space `ℝ^{1,3}` (`η = diag(−1, +1, +1, +1)`) whose four side tetrahedra `τ₁, τ₂, τ₃, τ₄` meet the spacelike base tetrahedron `τ₀` (`t = 0`) at four strictly distinct hyperbolic boost rapidities `r₁* ≠ r₂* ≠ r₃* ≠ r₄*`.

Fix the regular base tetrahedron `τ₀` with vertices `(0, 1, 1, 1)`, `(0, 1, −1, −1)`, `(0, −1, 1, −1)`, and `(0, −1, −1, 1)`, outward base-face unit normals `u_a`, and face areas `A_{0a} = 2 √3`. Placing the future apex at an off-centroid position `v₀ = (T, δ)` with `T > 0` and `u_a · δ < 1 / √3 − T` yields four strictly spacelike side tetrahedra with future-pointing unit timelike 4-normals `N_a = (cosh r_a*, −sinh r_a* u_a)`, where:

```text
tanh r_a* = T / (1 / √3 − u_a · δ)
```

For `Δ₁` at `T₁ = 0.34` and `δ₁ = (0.08, −0.05, 0.03)`, the four exact saddle rapidities are `r* = (0.626, 0.598, 0.869, 0.676)` with minimum pairwise gap `0.029`, exact 3D vector closure `‖A_{0a} m_a + ∑_{b ≠ a} A_{ab} w_{a→b}‖ < 10⁻¹³` in every side tetrahedron, and Lorentzian Schläfli residual `|∑_f A_f ∂Θ_f / ∂q| = 6.9 × 10⁻¹⁰` across all four deformation coordinates `(T, δx, δy, δz)`.

With `τ₀` gauge-fixed (`g₀ = I`), `SU(2)` rotations frozen along the pure-boost gauge `g_a = exp(r_a m_a · K)`, and boundary coherent face spinors `z_{vf}` frozen at the saddle `r*`, the four-rapidity BDFGH action `S^{Lor}(r₁, r₂, r₃, r₄ | λ, γ)` satisfies `|Re(S(r*))| < 10⁻¹³`, `|Im(S(r*)) − γ λ S_Regge(Δ₁)| < 10⁻¹¹`, full 4D rapidity gradient stationarity `‖∇_r S(r*)‖_∞ = 2.6 × 10⁻¹⁰`, and strictly negative-definite 4D real Hessian `H_Re` (softest unit-scale eigenvalue `−0.29`). Changing coordinates into the exact orthonormal eigenbasis of `H_Re` maps `Re(S)` onto an isotropic unit-width 4D Gaussian for direct 4D tensor-product Gauss-Legendre integration across `γ ∈ {0.2375, 0.5, 1.0, 2.0}`, with analytical complex-Hessian phase shift `φ₀(γ) = −(1/2) arg det(−H_C)`.

| Barbero-Immirzi `γ` | Single 4-Rapidity Saddle `Δ₁` Corr | Factorized Proper `Δ₁ × Δ₂` Corr | Factorized Unprojected Corr |
| --- | --- | --- | --- |
| `0.2375` | `1.0000` | `0.9995` | `0.9997` |
| `0.5000` | `0.9995` | `0.9964` | `0.9978` |
| `1.0000` | `0.9998` | `0.9989` | `0.9994` |
| `2.0000` | `0.9930` | `0.9952` | `0.9984` |
| `0.0000` (Barrett-Crane) | Flat `+1.0000` (no oscillation) | Flat `+1.0000` (no oscillation) | Flat `+1.0000` (no oscillation) |

Gate `ALEB-2` confirms all four `γ` correlations exceed `0.99` on `Δ₁`, while Barrett-Crane (`γ = 0`) remains strictly flat (`+1.0000`) with zero curvature response and a `0.6 rad` non-geometric spinor tilt suppresses the coherent envelope to `7.10 × 10⁻⁶`.

## Factorized Product of Two Boundary-Matched One-Simplex Amplitudes

Matching a second distinct asymmetric Lorentzian 4-simplex `Δ₂` (`T₂ = 0.38`, `δ₂ = (−0.06, 0.04, −0.02)`, `S_Regge(Δ₂) = 0.5264`) onto `Δ₁` (`S_Regge(Δ₁) = 0.3676`) along their shared boundary tetrahedron `τ_shared = τ₀` verifies exact boundary face-area matching (`0.0` error across all four shared triangles) and exact boundary Regge action additivity `S_Regge(Δ₁) + S_Regge(Δ₂) = 0.8940` to `5.6 × 10⁻¹⁵`. Because gluing two 4-simplices along one tetrahedron leaves every triangle on the boundary (zero interior bulk hinges, as forming an interior 4D hinge requires at least three 4-simplices around a shared triangle as in `Δ₃`), `ALEB-3` explicitly tests the factorized product `A(Δ₁) · A(Δ₂)` rather than bulk deficit curvature.

Under the elementary cosine product identity `(2 cos(γ S₁)) (2 cos(γ S₂)) = 2 cos(γ (S₁ + S₂)) + 2 cos(γ (S₁ − S₂))`, Gate `ALEB-3` evaluates both sectors over the factorized `4D × 4D` asymmetric boost space. The orientation-consistent (proper) EPRL product tracks `cos(γ λ (S₁ + S₂) + φ₁ + φ₂)` with correlation `0.9952` to `0.9995` across all four `γ`, while the unprojected two-orientation product tracks the `0.5 (cos(γ λ (S₁ + S₂) + φ₁ + φ₂) + cos(γ λ (S₁ − S₂) + φ₁ − φ₂))` superposition with minimum correlation `0.9978`. The Barrett-Crane (`γ = 0`) product stays strictly flat at `+1.0000`.

## Phenomenological Holonomy-Bounce Shell ODE with Trapped-Phase Mass Loss

To model radial holonomy bounce and trapped-phase mass loss as a decoupled 1D shell ODE without a coordinate `1 / Ṙ` singularity at the bounce, each shell `k` (`N_shells = 16`, `R_max = 8.0`, `M_tot(0) = 2.0`, inhomogeneity `α = 0.04`, `ρ_c = 1.0`, `G = c = 1`) evolves via its enclosed mass `M_k(t)` and holonomy phase `θ_k(t)` with `ρ_k(t) = 3 M_k(t) / (4 π R_k(t)³) = ρ_c sin² θ_k(t)` and `H_max = √(8 π ρ_c / 3)`.

To prevent unphysical horizonless mass loss before horizon formation or after the bounce, the core-regulated mass-loss rate is multiplied by a `C²` quintic smoothstep gate `g(Ṙ_k)` supported strictly on the trapped horizon phase `Ṙ_k < −1` (transition width `0.30`):

```text
g(Ṙ) = 0                                           for Ṙ ≥ −1 (no trapped horizon)
dM_k / dt = −(α_k / (M_k² + M_reg,k²)) g(Ṙ_k) cos² θ_k
dθ_k / dt = (3 / 2) H_max sin² θ_k − (α_k g(Ṙ_k) / (2 M_k (M_k² + M_reg,k²))) sin θ_k cos θ_k
```

Because `g(Ṙ_k) ≡ 0` whenever `Ṙ_k ≥ −1`, `dM_k / dt = 0` identically during both pre-horizon collapse and post-bounce horizonless expansion (`0.0%` post-bounce drift). This system is explicitly a 1D phenomenological shell ODE with tangent-ODE radial derivatives `(M_k', θ_k')`, not a coupled 3+1D Vaidya-LTB spacetime solving Einstein's equations with `G_{tr} ≠ 0`.

Gate `ALEB-4` integrates all `16` shells via fourth-order Runge-Kutta (`α_H = 0.14`, `M_reg = 0.35`, `ρ_c = 1.0`, `dt = 0.004`, `t ∈ [0, 15]`) and replaces the kinematic `sin² θ + cos² θ = 1` identity with a genuine `dt` versus `dt / 2` RK4 convergence check (`2.3 × 10⁻¹⁰`).

| 1D Holonomy-Bounce Shell ODE Observable (`ALEB-4`) | Measured Value | Baseline or Negative Control |
| --- | --- | --- |
| Outer shell mass `M_out(0) → M_out(t_bounce) → M_out(15)` | `2.000 → 1.952 → 1.952` (`−2.4%` trapped, `0.0%` post-bounce) | Wrong-sign `ALEB-MUT-6` grows mass and expands horizon |
| Pre-horizon and post-bounce mass drift | `0.0` (exact `dM/dt = 0` untrapped) | Ungated `ALEB-MUT-9` leaks mass post-bounce |
| RK4 step-size convergence (`dt = 0.004` vs `0.002`) | `2.3 × 10⁻¹⁰` | Genuine numerical convergence check |
| Quartic outer apparent horizon `R_out(M₀) → R_out(M_final)` | `3.969 → 3.873` (shrunk by `0.096`) | Subcritical `ALEB-MUT-7` (`M = 0.40 < M_crit`) forms `0` horizons |
| Inner apparent horizon `R_in` and core bounce `R_b` | `R_in = 0.840`, `R_b = 0.775` | Dual horizons on `≥ 6` shells, smooth exit `Ṙ_exit > 0.5` |
| Peak Kretschmann diagnostic `K_max` | `5,372.5` (`< 3 × 192 π² ρ_c²`) | Classical RK4 (`ρ_c → ∞`): `K_cl / K_max = 5.68 × 10⁸` |
| Peak electric Weyl diagnostic `max |C_{t r t r}|` | `9.921` | Homogeneous Oppenheimer-Snyder (`α = 0`): `7.0 × 10⁻¹⁴` |

## Quartic Apparent-Horizon Theorem and Three-Horizon Admissibility

Setting `Ṙ² = (2 G M / R) (1 − 3 M / (4 π ρ_c R³)) = 1` is algebraically equivalent for `R > 0` to the quartic horizon polynomial equation `P(R) = 0`:

```text
P(R) = R⁴ − (2 G M) R³ + 3 G M² / (2 π ρ_c)
     = (3 G M² / (16 π ρ_c)) (8 − 9 π ρ_c G³ M²)
       + (R − (3 / 2) G M)² (R² + G M R + (3 / 4) G² M²)
```

This exact quartic factorization centered at `R_peak = (3 / 2) G M` determines the exact critical holonomy mass `M_crit² = 8 / (9 π ρ_c G³)` (`M_crit = 0.531923` at `G = ρ_c = 1`). Below `M_crit`, `P(R) > 0` for all `R > 0`, so `Ṙ² < 1` everywhere and no trapped horizon can form. Above `M_crit`, `P(R_b) = R_b⁴ > 0`, `P((3 / 2) G M) < 0`, and `P(2 G M) = 3 G M² / (2 π ρ_c) > 0`, so the Intermediate Value Theorem proves the existence and strict ordering of dual apparent horizons `0 < R_b < R_in < (3 / 2) G M < R_out < 2 G M` with zero premise-echoing.

Following Section 4 of `note/verification-discipline.md`, Gate `ALEB-5` and `thm_aleb_three_horizon_admissibility_and_hyperbolic_bath_bridge` separate the three geometric scales for the final surviving mass `M_final = 1.952`:

1. **Lattice causal boundary (`v_lattice = 1` cell/beat):** Every `D₄` root in `Vibe.Base.D4.root24` satisfies exact squared norm `|r|² = 2`, fixing the microscopic 1-hop signaling cone while keeping the core bounce radius `R_b = 0.775 > 0` strictly resolved.
2. **Quartic holonomy-shell apparent horizons (`R_in = 0.841`, `R_out = 3.873`):** Solved directly from `P(R) = 0` to residual `1.1 × 10⁻¹⁶`, satisfying `0 < R_b = 0.775 < R_in = 0.841 < (3 / 2) M_final = 2.928 < R_out = 3.873 < 2 M_final = 3.905`.
3. **Finite-resolution exterior observer boundary (`R_obs = 4.077` at `ε_SNR = 0.05`):** Satisfies `R_out < R_obs = R_out / (1 − ε_SNR)`.

Direct bridging to `Vibe.thm_unconditional_cusp_shell_exp` certifies `{3,4,3,4}` Cartier-Foata radiation bath shell counts `N_D ≥ 18^D`. At depth `D = 3`, `N₃ = 6,034` shells carry ternary log-capacity `N₃ ln 3 = 6,629.0`, vastly exceeding the trapped-phase entropy release `ΔS_BH = 4 π (M₀² − M_final²) = 2.37`. At macroscopic astrophysical black hole scales (`S_BH ~ 10⁷⁹`), matching the full Bekenstein-Hawking entropy requires hyperbolic shell depth `D ~ 63` (`18⁶³ ~ 10⁷⁹`).

## Formal Verification Summary and Negative-Control Audit

Gate `ALEB-6` verifies static Grade-A Lean `4.35.0` hygiene across `code/proof/Vibe/AsymmetricLorentzianEPRLAndBackreactingLTB.lean` (one non-tautological public headline theorem plus `def alebHorizonPoly`), and Gate `ALEB-7` executes nine genuine perturbed-computation per-equation negative-control mutants (`ALEB-MUT-1` through `ALEB-MUT-9`: live recomputed Barrett-Crane `γ = 0`, forced symmetric boosts on `Δ₁`, flipped factorized sign `S₁ − S₂`, live recomputed `0.6 rad` non-geometric spinor tilt, live recomputed classical `ρ_c → ∞` singularity, wrong-sign `+α_H` trapped-phase mass growth, subcritical mass `M_tot = 0.40 < M_crit` forming zero horizons, homogeneous `α = 0` Weyl collapse, and ungated horizonless evaporation leaking mass post-bounce), killing `9 / 9` with zero survivors.

| Theorem (`Vibe.AsymmetricLorentzianEPRLAndBackreactingLTB`) | Exact Mathematical Result Proved | Remaining Open Boundary |
| --- | --- | --- |
| `thm_aleb_three_horizon_admissibility_and_hyperbolic_bath_bridge` | Supercritical quartic IVT proof of `R_b < R_in < (3 / 2) G M < R_out < 2 G M < R_obs` from `alebShellEnergySq = 1` when `9 π ρ_c G³ M² > 8`, subcritical no-horizon obstruction `alebShellEnergySq < 1` when `9 π ρ_c G³ M² < 8`, `D₄` `|r|² = 2`, and `{3,4,3,4}` `cuspShell D ≥ 18^D > D` | Full 24D `SL(2, ℂ)⁴` spin-foam integration, `≥ 3`-simplex bulk hinges (`Δ₃`), coupled 3+1D Vaidya-LTB spacetime with `G_{tr} ≠ 0`, and microscopic derivation from bare `U` |
