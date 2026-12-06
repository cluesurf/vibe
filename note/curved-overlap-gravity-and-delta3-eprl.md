# Ghost-Free Curved-Space Overlap Induced Gravity and Interior-Hinge `Δ₃` Lorentzian EPRL

Two foundational gravitational questions remained open after the curved-space overlap Pauli-Villars audit in [curved-overlap-and-su3-unified-qca.md](curved-overlap-and-su3-unified-qca.md) and the two-simplex Lorentzian `SL(2, ℂ)` Engle-Pereira-Rovelli-Livine (EPRL) checks in [asymmetric-lorentzian-eprl-and-backreacting-ltb.md](asymmetric-lorentzian-eprl-and-backreacting-ltb.md). First, inserting the bare curved Lichnerowicz shift directly into the 4D `D₄` Neuberger overlap kernel at canonical `m₀ = 1.0` produced a strongly repulsive fermion ratio (`r_lichOv = −0.467023`, `N_eff = −66.417`), and every tested Pauli-Villars subtraction either stayed repulsive, broke locality and reflection positivity, or reverted to the flat chordal tadpole with sub-cutoff bosonic ghosts (`M_PV = 2.0 < √(16 / 3) = 2.3094`). Whether any unitary, reflection-positive, strictly ghost-free (`M_PV ≥ √(16 / 3)`) single-flavor overlap or finite-`L_s` domain-wall window restores `G_ind > 0`, or whether curved-space overlap forces multi-species scalar dominance, remained unsettled. Second, gluing two 4-simplices along one shared tetrahedron leaves every triangle on the boundary with zero interior bulk hinges, leaving genuine multi-simplex bulk deficit curvature untested in Lorentzian `SL(2, ℂ)` EPRL.

This note reports the full numerical scan in `code/compute/physics/curved-overlap-delta3-eprl-rust/` (`12` pure-Rust unit tests, zero external crates, zero PRNG), the independent fail-closed TypeScript verification suite `test/verify/curved-overlap-gravity-and-delta3-eprl.ts` (`7` gates, `8 / 8` live perturbed-computation negative-control mutants killed with zero survivors), and four machine-checked public headline theorems in `code/proof/Vibe/CurvedOverlapGravityAndDelta3EPRL.lean` (zero placeholders, zero custom axioms, zero classical or native-decide escapes).

## Ghost-Free Curved-Space Overlap and Domain-Wall Induced Gravity Scan

On the 4D `D₄` lattice, the scalar Laplacian `Δ₀(k) = 4 − (2 / 3) ∑_{μ < ν} cos(k_μ) cos(k_ν)` spans the exact interval `[0, 16 / 3]`, fixing the bosonic lattice UV cutoff at `Λ_UV = √(16 / 3) = 2.3094010768`. Every fermion doubler of `S_μ(k) = (1 / 3) sin(k_μ) ∑_{ν ≠ μ} cos(k_ν)` satisfies `Δ₀(k) ≥ 4`, so the single-flavor doubler-free Wilson-Dirac mass window for general Wilson parameter `r_W > 0` is `0 < m₀ < 2 r_W`, with mass function `b(k) = (r_W / 2) Δ₀(k) − m₀`.

Theorem `thm_cogd_ghost_free_pv_mass_ordering_and_curved_lichnerowicz_sign_invariance` proves three exact structural constraints that govern the entire scan:

1. **Spectral ghost-free mass ordering:** On the bosonic spectrum `λ ∈ [0, 16 / 3]`, a Pauli-Villars regulator denominator `λ − M_PV²` avoids on-shell sub-cutoff bosonic ghost poles everywhere in the Brillouin zone if and only if `M_PV² > 16 / 3` (`M_PV > √(16 / 3)`). At `M_PV = 2.0`, the mode `λ = 4 ∈ [0, 16 / 3]` hits an exact on-shell sub-cutoff pole.
2. **Heavy-PV sign invariance of the curved Lichnerowicz kernel:** Differentiating `ln(Δ_ov / (Δ_ov + M_PV²))` with respect to `S²` gives `K_lich^{PV}(b, S²) = (M_PV² / (Δ_ov + M_PV²)) K_lich(b, S²)`. For every `M_PV² > 0`, the prefactor is strictly positive, leaving the pointwise sign of `K_lich` completely unchanged (`> 0` on `b < 0`, `< 0` on `b > 0`). On the physical IR cone `b < 0`, `K_lich` obeys the strict pointwise upper bound `K_lich(b, S²) < (−b) / (√(b² + S²) S²) < 1 / S²`.
3. **Exact Shamir and Möbius domain-wall transfer structure:** For 5D domain-wall fermions with scale parameters `(b₅, c₅)` (`b₅ − c₅ = 1`, `α_M = b₅ + c₅`) and fifth-dimension extent `L_s`, the exact Hermitian kernel `H_M = γ₅ α_M D_W (2 + D_W)⁻¹` obeys the exact squared-radius identity `(b (2 + b) + S²)² + 4 S² = (b² + S²) ((2 + b)² + S²)`, and the finite-`L_s` polar rational sign approximation `ε_{L_s}(x) = ((1 + x)^{L_s} − (1 − x)^{L_s}) / ((1 + x)^{L_s} + (1 − x)^{L_s})` satisfies `0 < ε_{L_s}(x) < 1` for every `0 < x < 1` and `L_s ≥ 1`.

Using `S₄`-reduced 4D `D₄` Brillouin-zone quadrature (`L = 16, 24, 32, 48` with Neville `1 / L²` extrapolation, cross-checked against `L = 64` with `i0_l64_diff = 3.43 × 10⁻⁵` and centered finite-difference derivatives to `< 10⁻¹¹`), we scan three regimes:

1. **Pure single-flavor Neuberger overlap across `m₀ ∈ [0.1, 1.9]` and `r_W ∈ [0.5, 2.0]`:** Across all `52` strictly doubler-free grid points (`m₀ < 2 r_W`), `r_lichOv = I_lich / I₀` is **strictly negative everywhere**, ranging from a minimum of `min_r_lich_pure_box = −2.762213` at `(m₀ = 0.90, r_W = 0.50)` near the doubler edge (where even `Spin(10)` `N₀ = 307` dips slightly negative to `N_eff = −5.586` because `−2.762 < −127 / 48 ≈ −2.646`) up to a maximum of `−0.070604` at `(m₀ = 0.10, r_W = 2.00)`. At canonical `(m₀ = 1.0, r_W = 1.0)`, `r_lichOv = −0.467023`. Extending into the large-`r_W` asymptotic regime (`r_W = 4, 8, 16`) suppresses the `b > 0` UV doubler tail as `1 / r_W²` and flips a single Weyl fermion positive (`r_lichOv = +0.0461` at `r_W = 4, ρ = 1.0` and `+0.7823` at `r_W = 16, ρ = 1.8`), yet even at `r_W = 16, m₀ = 28.8` it stays strictly below the `11 / 12 = 0.91667` gauge-boson cancellation threshold (`N_eff^{SM + 3 ν_R} = −6.45`).
2. **Finite-`L_s` Shamir, Möbius, and Boriçi domain-wall fermions (`L_s = 4, 8, 12, 16`) with strictly ghost-free PV (`M_PV ≥ √(16 / 3)`):** In the strictly reflection-positive transfer-matrix window (`max_k |H_M(k)| < 1`), short fifth-dimension Shamir DWF at `L_s = 4, m₀ = 1.0` (`max |H_M| = 0.9637 < 1`) flips a single Weyl fermion modestly positive (`r_lich = +0.176062`, `r_lich^{PV}(M_PV = 3.0) = +0.227460`), because finite `L_s = 4` softens the `b > 0` UV derivative. As soon as `L_s ≥ 8`, every reflection-positive Shamir point reverts strictly negative (`−0.051` to `−0.47`). Across all `64` scanned DWF configurations, **zero** reflection-positive or strictly ghost-free (`M_PV > √(16 / 3)`) curved-space points reach the `11 / 12` threshold (`max r_lich(RP) = +0.176062`, `max r_lich(M_PV = 3.0) = +0.864187 < 11 / 12`, and the `0.864` point at Shamir `L_s = 4, m₀ = 1.5` violates 5D transfer-matrix reflection positivity with `max |H_M| = 2.6928 > 1`).

| Curved-Space Fermion Regime (`4D D₄`) | Parameter Point | Reflection Positive (`|H_M| < 1`) | Ghost-Free (`M_PV ≥ √(16/3)`) | `r_lich = I_lich / I_bos` | `N_eff` (`SM + 3 ν_R`, `ξ = 0`) |
| --- | --- | --- | --- | --- | --- |
| Pure Neuberger overlap (canonical) | `m₀ = 1.0, r_W = 1.0` | Yes | Yes (no PV) | `−0.467023` | `−66.417` |
| Pure Neuberger overlap (box maximum) | `m₀ = 0.1, r_W = 2.0` | Yes | Yes (no PV) | `−0.070604` | `−47.389` |
| Pure Neuberger overlap (large-`r_W`) | `m₀ = 28.8, r_W = 16.0` | Yes | Yes (no PV) | `+0.782272` | `−6.451` |
| Shamir DWF (`L_s = 4`, RP max) | `m₀ = 1.0, b₅ = 1, c₅ = 0` | Yes (`0.964`) | Yes (no PV) | `+0.176062` | `−35.549` |
| Shamir DWF (`L_s = 4`, RP + heavy PV) | `m₀ = 1.0, M_PV = 3.0` | Yes (`0.964`) | Yes (`3.0 > 2.309`) | `+0.227460` | `−33.082` |
| Shamir DWF (`L_s = 8`, chiral RP) | `m₀ = 0.5, b₅ = 1, c₅ = 0` | Yes (`0.520`) | Yes (no PV) | `−0.051442` | `−46.469` |
| Shamir DWF (`L_s = 4`, non-RP) | `m₀ = 1.5, M_PV = 3.0` | No (`2.693`) | Yes (`3.0 > 2.309`) | `+0.864187` | `−2.519` |

## Multi-Species Sakharov-Visser Classification and Scalar Dominance

The exact one-loop Seeley-DeWitt induced-gravity coefficient in minimally coupled real-scalar units (`N_eff = 6 c₁`) for `N₀` real scalars with non-minimal curvature coupling `ξ`, `N_Weyl` Weyl fermions with lattice dispersion ratio `r_f`, and `N₁` massless gauge bosons is

```text
a₀ = N₀ − 2 N_Weyl + 2 N₁
N_eff(N₀, N_Weyl, N₁, ξ, r_f) = N₀ (1 − 6 ξ) + N_Weyl r_f − 4 N₁
```

This normalization satisfies the exact `N = 4` super-Yang-Mills conformal and supersymmetric cancellation (`N₀ = 6`, `ξ = 1 / 6`, `N_Weyl = 4`, `N₁ = 1`, `r_f = 1` gives `a₀ = 0` and `N_eff = 0`). Theorem `thm_cogd_sakharov_visser_induced_gravity_sign_and_species_dominance` proves the sharp minimal-Higgs no-go: whenever `r_f < 0`, `ξ ≥ 0`, and `N₀ ≤ 4 N₁`, `N_eff` is strictly negative. Together with the `D₄` scan, this establishes a quantitative no-go against single-flavor curved-space overlap or reflection-positive ghost-free domain-wall gravity for minimal-Higgs `SM` (`N₀ = 4, N₁ = 12`) and `SM + 3 ν_R` at `ξ = 0`.

Restoring ghost-free `G_ind > 0` directly on the unsubtracted curved-space overlap kernel (`r_lichOv = −0.467023`, zero ghosts, zero non-local Pauli-Villars terms) succeeds cleanly through multi-species scalar dominance (`N₀ > 4 N₁ − N_Weyl r_f` at `ξ = 0`) or negative non-minimal Higgs curvature coupling (`ξ < (N₀ + N_Weyl r_f − 4 N₁) / (6 N₀)`):

| Matter Sector | `(N₀, N_Weyl, N₁, ξ)` | `N_eff` (Continuum `r_f = 1`) | `N_eff` (Curved Overlap `m₀ = 1`) | `N₀^{crit}` (`ξ = 0`) | `ξ^{crit}` | `ℓ_P / a_vol1` (Curved Overlap) |
| --- | --- | --- | --- | --- | --- | --- |
| Minimal SM (`ξ = 0`) | `(4, 45, 12, 0)` | `+1.000` | `−65.016` | `69.02` | `−2.7090` | Repulsive (`G_ind < 0`) |
| Minimal SM (`ξ = −3`) | `(4, 45, 12, −3)` | `+73.000` | `+6.984` | `69.02` | `−2.7090` | `0.4182` |
| `SM + 3 ν_R` (`ξ = 0`) | `(4, 48, 12, 0)` | `+4.000` | `−66.417` | `70.42` | `−2.7674` | Repulsive (`G_ind < 0`) |
| `SM + 3 ν_R` (`ξ = −3`) | `(4, 48, 12, −3)` | `+76.000` | `+5.583` | `70.42` | `−2.7674` | `0.4677` |
| `Spin(10)` minimal `10_H` | `(10, 48, 45, 0)` | `−122.000` | `−192.417` | `202.42` | `−3.2070` | Repulsive (`G_ind < 0`) |
| `Spin(10)` `10_H + 210_H` | `(220, 48, 45, 0)` | `+88.000` | `+17.583` | `202.42` | `+0.0133` | `0.2635` |
| `Spin(10)` `10_H + 126_H + 45_H` | `(307, 48, 45, 0)` | `+175.000` | `+104.583` | `202.42` | `+0.0568` | `0.1081` |
| `Spin(10)` `10_H + 126_H + 210_H` | `(472, 48, 45, 0)` | `+340.000` | `+269.583` | `202.42` | `+0.0952` | `0.0673` |

Theorem `thm_cogd_sakharov_visser_induced_gravity_sign_and_species_dominance` proves that the `Spin(10)` `10_H + 126_H + 45_H` scalar sector (`N₀ = 307, ξ = 0`) stays strictly attractive for every fermionic ratio `r_f > −127 / 48 ≈ −2.6458`, absorbing the entire repulsive curved-space overlap contribution at `m₀ = 1.0` without introducing any ghosts.

## Three-Simplex `Δ₃` Interior-Hinge Lorentzian `SL(2, ℂ)` EPRL Amplitude

Gluing two 4-simplices along one shared tetrahedron leaves every triangle on the boundary. Forming a genuine interior bulk triangle hinge in 4D requires at least three 4-simplices glued around a shared triangle: the `Δ₃` complex on six vertices `{v₀, v₁, v₂, w₀, w₁, w₂}` with 4-simplices `σ₀ = {v₀, v₁, v₂, w₀, w₁}`, `σ₁ = {v₀, v₁, v₂, w₁, w₂}`, and `σ₂ = {v₀, v₁, v₂, w₂, w₀}`.

Theorem `thm_cogd_delta3_combinatorial_incidence_and_bulk_hinge_deficit` verifies kernel-decidably over 6-vertex bitmasks that `Δ₃` has exact `f`-vector `(6, 15, 19, 12, 3)`, `3` shared interior tetrahedra (`τ₀₁, τ₁₂, τ₂₀`), `9` boundary tetrahedra, Euler characteristics `χ(Δ₃) = 1` (4-ball) and `χ(∂Δ₃) = 0` (`S³` boundary), and **exactly one interior bulk triangle `t_bulk = {v₀, v₁, v₂}`** incident to all `3` 4-simplices and `0` boundary tetrahedra (contrasted with `0` interior triangles in two-simplex gluing).

### Exact Isometric Lorentzian Geometry and Signature Distinction

Around an interior triangle `t_bulk`, the orthogonal 2-plane determines the deficit-angle signature:

1. **Spacelike bulk triangle `t_bulk` (2D Minkowski normal plane `ℝ^{1,1}`):** All `12` tetrahedra and all `19` triangles of `Δ₃` are strictly spacelike, so the standard spacelike-tetrahedron `SL(2, ℂ)` EPRL vertex amplitude applies directly. Assigning orthogonal interior tetrahedron heights `(h₁, h₂, h₃) = (0.45, 1.35, 0.90)` around the equilateral spacelike triangle `t_bulk` (side `√3`, area `A_bulk = 3 √3 / 4 = 1.299038`) with `σ₀` a thin wedge (`Θ₀ = +0.50 > 0`, opposite outward time orientations) and `σ₁, σ₂` thick wedges (`Θ₁ = Θ₂ = −0.18 < 0`, matching outward time orientations) glues all three interior tetrahedra isometrically with edge-length mismatch `8.88 × 10⁻¹⁶`, 3D bivector closure residual `4.88 × 10⁻¹⁶` across all `15` tetrahedron incidences, Lorentzian Schläfli residual `1.11 × 10⁻⁹`, and exact additive bulk boost deficit `ε_bulk^{Lor} = Θ₀ + Θ₁ + Θ₂ = +0.14` (flat iff `Θ₀ = −(Θ₁ + Θ₂)`).
2. **Compact or timelike-hinge counterpart (2D Euclidean normal plane `ℝ²`):** Around a timelike bulk hinge, the three dihedral angles `θ₁, θ₂, θ₃ ∈ (0, π)` sum to the exact compact deficit `ε_bulk^{Euc} = 2 π − (θ₁ + θ₂ + θ₃)` (tested explicitly at `θ = (1.85, 1.92, 2.05)`, giving `ε_bulk^{Euc} = +0.463185 rad`).

### Coupled Dynamical Bulk-Spin Sum, Non-Factorizability, and Flatness Peak

In each 4-simplex `σ_α` (`α = 0, 1, 2`), gauge-fixing `τ₀` to its rest frame (`g₀ = I`) yields an exact 4-rapidity BDFGH action `S^{Lor}_{σ_α}(r₁, r₂, r₃, r₄; j_bulk, λ_∂, γ)` satisfying `|Re S(r*)| < 10⁻¹²`, `|Im S(r*) − γ S_Regge| < 10⁻¹¹`, 4D gradient stationarity `‖∇_r S(r*)‖_∞ = 9.44 × 10⁻¹¹`, and strictly negative-definite 4D real Hessian `H_Re`. Integrating each 4-simplex by live 4D eigenbasis Gauss-Legendre quadrature (`n = 10`, cross-checked against `n = 12` to `4.12 × 10⁻⁴`) and summing dynamically over the shared interior bulk spin `j_bulk` defines the coupled three-simplex amplitude:

```text
A_{Δ₃}(j_∂; γ) = ∑_{j_bulk} (2 j_bulk + 1) · A_{σ₀}(j_bulk, j_{∂,0}; γ) · A_{σ₁}(j_bulk, j_{∂,1}; γ) · A_{σ₂}(j_bulk, j_{∂,2}; γ)
```

Theorem `thm_cogd_coupled_bulk_sum_non_factorizability_and_flatness_peak` proves the exact general `N`-spin squared-norm identity:

```text
(∑_k w_k)² − ‖∑_k w_k exp(i γ j_k ε_bulk)‖² = ∑_a ∑_b w_a w_b (1 − cos(γ (j_a − j_b) ε_bulk))
```

This identity proves that the coupled bulk-spin sum hits its global maximum at flat bulk curvature `ε_bulk = 0`, undergoes strict curvature suppression whenever any two positive-weight spins satisfy `cos(γ (j_a − j_b) ε_bulk) < 1`, collapses to `ε_bulk`-independent constancy for Barrett-Crane `γ = 0`, and strictly fails to factorize into either single-spin or independently-summed simplex products. All non-factorizability ratios below are measure-normalized (`13` vs `1` vs `13³` spin-count multiplicity divided out so all three expectations coincide identically if simplex amplitudes are independent of `j_bulk`):

| Barbero-Immirzi `γ` | Measure-Norm NF (vs Frozen) | Measure-Norm NF (vs Indep Sum) | Bulk-`j_bulk` 4D Quadrature Corr (Wrong / Flat) | Coupled `A_{Δ₃}(λ)` 4D Regge Corr (Wrong / Flat) | Flatness Ratio `|A(±0.18)| / |A(0)|` |
| --- | --- | --- | --- | --- | --- |
| `0.2375` | `0.1034` | `0.9888` | `0.9873` (`−0.265` / `+0.150`) | `0.9995` (`+0.014` / `−0.287`) | `0.679 / 0.577` |
| `0.5000` | `0.4193` | `0.9954` | `0.9486` (`+0.054` / `−0.143`) | `0.9988` (`+0.074` / `−0.055`) | `0.100 / 0.080` |
| `1.0000` | `1.2332` | `1.0090` | `0.9888` (`+0.020` / `+0.239`) | `0.9982` (`−0.028` / `−0.259`) | `0.092 / 0.108` |
| `0.0000` (Barrett-Crane) | Coupled sum real | Real positive | Flat (`std = 0.0`) | Flat (`std = 0.0`) | Flat (`1.000 / 1.000`) |

Separately from the 4D Lorentzian spin-foam quadrature above, the engine records an auxiliary 1D Gaussian-weighted analytic phase-sum sanity check for the compact timelike-hinge deficit `ε_bulk^{Euc} = 2 π − (θ₁ + θ₂ + θ₃) = +0.463185 rad` (`r = 0.9997, 0.9991, 0.9952` at `γ = 0.2375, 0.5, 1.0`). This auxiliary check is strictly a 1D analytic phase-sum test and is not a 4D spin-foam quadrature. All four live gravitational mutants (`COGD-MUT-4..7`) perturb the live 4D BDFGH Lorentzian quadrature directly (`γ = 0`, frozen/factorized `j_bulk`, flipped deficit `ε_bulk = −0.14`, and misaligned bulk-face coherent spinors breaking saddle stationarity).

## Explicit Degree-of-Freedom Disclosure and Open Boundaries

Two physical boundaries are stated plainly:

1. **Curved-space overlap induced gravity:** Single-flavor unitary reflection-positive ghost-free curved-space overlap and finite-`L_s` domain-wall fermions do not produce `G_ind > 0` for minimal-Higgs SM (`N₀ = 4, ξ = 0`). Achieving ghost-free `G_ind > 0` on the curved overlap kernel requires multi-species scalar dominance (such as `Spin(10)` `N₀ ≥ 203` at `ξ = 0`, staying positive across the physical interior while noting the doubler-edge dip to `−5.586` at `m₀ = 0.90, r_W = 0.50`), negative non-minimal Higgs curvature coupling (`ξ < −2.767`), or a positive bare Regge gravitational coupling `κ_R > 0`.
2. **Degrees of freedom in `Δ₃` Lorentzian EPRL:** Each 4-simplex carries `44` real spin-foam integration degrees of freedom (`24` in `SL(2, ℂ)⁴` plus `20` in ten face spinors `z_{ab} ∈ CP¹`). The `Δ₃` amplitude sums dynamically over the interior bulk spin `j_bulk` with `(2 j_bulk + 1)` measure and integrates the `4` boost rapidities per 4-simplex (`12` total, i.e., `4 / 44` real DOF per 4-simplex) via live 4D Gauss-Legendre quadrature, while holding the face spinors `z_{ab} ∈ CP¹` (`20` real DOF), boost directions `\hat{m}_a ∈ S²` (`8` real DOF), and `SU(2)` rotations (`12` real DOF) fixed to the pure-boost geometric Regge slice, and keeping boundary spins fixed per evaluation. Full unconstrained 4D spin-foam integration over all `44` real DOF per 4-simplex remains open.

## Formal Verification Summary

Four public headline theorems in `code/proof/Vibe/CurvedOverlapGravityAndDelta3EPRL.lean` build cleanly in Lean `4.35.0` with zero errors and zero warnings, paired with `12 / 12` Rust unit tests and `7 / 7` fail-closed TypeScript verification gates (`8 / 8` live perturbed-computation negative-control mutants killed with zero survivors).

| Theorem (`Vibe.CurvedOverlapGravityAndDelta3EPRL`) | Exact Mathematical Result Proved | Remaining Open Boundary |
| --- | --- | --- |
| `thm_cogd_sakharov_visser_induced_gravity_sign_and_species_dominance` | Exact `N = 4` SYM cancellation, bidirectional `N_eff` positivity, repulsive-fermion minimal-Higgs no-go, and `Spin(10)` / non-minimal `ξ` restoration thresholds | Dynamical selection of scalar sector multiplicity `N₀` or bare Regge coupling `κ_R` |
| `thm_cogd_ghost_free_pv_mass_ordering_and_curved_lichnerowicz_sign_invariance` | Ghost-free `M_PV² > 16 / 3` ordering on `D₄`, sub-cutoff ghost witness at `M_PV = 2`, heavy-PV sign invariance of `K_lich`, strict IR upper bound `< 1 / S²`, Möbius squared-radius identity, and polar tanh bounds | Non-perturbative graviton self-energy beyond one-loop heat-kernel expansion |
| `thm_cogd_delta3_combinatorial_incidence_and_bulk_hinge_deficit` | Kernel-decidable `Δ₃` `f`-vector `(6, 15, 19, 12, 3)`, `χ = 1`, unique interior bulk triangle `{0, 1, 2}` vs `0` in 2-simplex gluing, additive compact and Lorentzian deficits, and `γ > 0` vs `γ = 0` parity | Multi-hinge 4D triangulations and continuum spin-foam renormalization |
| `thm_cogd_coupled_bulk_sum_non_factorizability_and_flatness_peak` | Exact `N`-spin squared-norm flatness-peak identity, strict curvature suppression, `γ = 0` Barrett-Crane constancy, and strict coupled three-simplex non-factorizability | Full unconstrained 24D `SL(2, ℂ)⁴` and free boundary-spinor integration per 4-simplex |
