# Free-Fermion Entanglement Shift-Variance and DLR Gibbs Uniqueness on `D₄`

## Executive Summary

Three structural statistical-mechanics questions separate the four-dimensional root lattice `D₄` and the hyperbolic honeycomb `{3, 4, 3, 4}` from standard hypercubic `ℤ⁴` models. First, how much of the rational-normal free-fermion entanglement area-law shift jump and directional anisotropy on `ℤᵈ` is solved by switching to root lattices (`A₂`, `D₃`, `D₄`) versus what any periodic Euclidean lattice retains. Second, what rigorous strong-coupling Dobrushin uniqueness thresholds `β_D` guarantee existence, uniqueness, and exponential clustering of the infinite-volume weak-`*` DLR Gibbs measure for `SU(2)` and `SU(3)` Wilson lattice gauge theory on `D₄` (`8` equilateral triangular plaquettes per link and `16` un-gauged neighbor links) versus `ℤ⁴` (`6` square plaquettes per link and `18` un-gauged neighbor links), and how pure total-variation (`d_TV`) single-link and Haar-integrated block bounds compare with certified `W₁`-Wasserstein `B₁₇` bounds. Third, why Euclidean amenable two-replica swap bounds that enforce continuous magnetization and boundary-independent free energy on `ℤ⁴` and `D₄` break down quantitatively on the non-amenable hyperbolic honeycomb `{3, 4, 3, 4}`.

Every numerical result in this note is computed deterministically (zero PRNG) by `code/physics/d4-vs-z4-entanglement-shift-variance-and-dlr-gibbs-lab.ts` and verified fail-closed by `test/experiment/d4-vs-z4-entanglement-shift-variance-and-dlr-gibbs-lab.ts` (`0` assertion failures, `~7.3 s` runtime).

The empirical findings draw sharp boundaries without spin:

1. **Directional Widom area-law isotropy is genuinely solved by `D₄` (`778.6×` suppression at `k_F = 0.4`), whereas rational-normal shift jumps persist on every periodic lattice.** On nearest-neighbor tight-binding Fermi surfaces, `W(F₄)` spherical 5-design symmetry cancels the entire `O(k⁴)` quartic dispersion harmonic identically (`8.882e-16` quartic deviation on `D₄` and `1.184e-15` on `A₂`, versus `1.466` on `ℤ⁴` and `0.276` on 3D `D₃`). Consequently, the directional Widom surface-flux anisotropy `(W_max - W_min) / W_mean` drops from `O(k_F²)` on `ℤ²`, `ℤ³`, `D₃`, and `ℤ⁴` (fitted slopes `2.05` to `2.12`) to `O(k_F⁴)` on `A₂` (slope `4.22`) and `D₄` (slope `4.16`), cutting 4D directional area-law anisotropy by `778.6×` at `k_F = 0.4` (`3.93e-6` vs `3.06e-3`) and `33.4×` even at `k_F = 1.6`. On matched-volume 4D Voronoi polytopes, `D₄`'s 24-cell cuts shift variance by `3.51×` relative to `ℤ⁴`'s hypercube (`8.12%` vs `28.48%` relative standard deviation, range `7.416` vs `16.646`). However, two honest limitations remain. First, on flat slabs aligned parallel to ANY dual-lattice hyperplane (including `D₄`'s `(1, 0, 0, 0)` minimal-dual planes and `(1, 1, 0, 0)` root hyperplanes), `D₄` still exhibits macroscopic `O(L^{d-1})` shift jumps (`15.35%` to `16.67%` relative standard deviation, matching `17.36%` on `ℤ⁴`, also confirmed on finite-torus tight-binding correlation matrices at `17.56%` vs `16.57%`). Eliminating coherent slab jumps requires irrational facet orientation (`2.76%` on `D₄`, `2.11%` on `ℤ⁴`). Second, across a five-radius finite spherical ball sweep (`R = 1.65..2.05`, ~55 sites), `D₄` has `1.35×` higher mean ball shift variance than `ℤ⁴` (`4.24%` vs `3.14%`) because `D₄`'s dense radial shell degeneracies (`24, 24, 96`) create sharper concentric shell crossings at small finite radii.
2. **Exact total-variation (`d_TV`) Dobrushin matrices certify unique infinite-volume weak-`*` DLR Gibbs measures on 4D `D₄` Wilson lattice gauge theory with an exact `+12.5%` un-gauged combinatorial advantage over `ℤ⁴` for `SU(2)`.** Direct enumeration of the 24 `D₄` roots proves that every link lies in `8` equilateral triangular plaquettes (`2` other links per triangle) with `16` distinct un-gauged neighbor links (at most `1` shared plaquette per pair), versus `6` square plaquettes (`3` other links per square) and `18` distinct un-gauged neighbors on `ℤ⁴`. For `SU(2)`, an exact modified-Bessel variance proof (`σ_∥²(κ) ≤ σ_⊥²(κ) = I₂(κ) / (κ I₁(κ)) ≤ 1/4` for all `κ ≥ 0`) certifies `C_{ij}^{TV} ≤ β / 2` unconditionally (`β_D = 0.1249` un-gauged on `D₄` vs `0.1111` on `ℤ⁴`, `0.1371` in 1D-axial `D₄`), and exact closed-form `S³` Weyl `L¹` integration sharpens this to `4 / (3π) = 0.424413` (`β_D = 0.1472` un-gauged `D₄` vs `0.1308` `ℤ⁴`, `0.1615` 1D-axial `D₄`). Integrating 2-link (`B₃`), 4-link (`B₅`), and 8-link (`B₉`) triangular arms via zero-truncation Bessel Peter-Weyl convolution monotonically raises `SU(2)` `D₄` thresholds to `0.1420 -> 0.1470 -> 0.1610` in TV and `0.2800 -> 0.2860 -> 0.2980` in `W₁` (approaching the published coupled `B₁₇` certificate `0.3170`), whereas un-integrated `O₆` Neumann blocking reproduces the exact single-link threshold (`0.1249`, Stein-Rosenberg equivalence). For `SU(3)`, exact 2D maximal-torus Weyl integration (`1.44e-15` normalization error, `3.33e-16` variance error) paired with the unconditional `Z_t ≥ 1` density tilt `exp(m_plaq β / 2)` certifies single-link TV DLR uniqueness to `β_D = 0.1608` un-gauged (`0.1656` on `ℤ⁴`, honestly reflecting `m_plaq = 8` vs `6` in the coarse exponential tilt) and `0.1701` in 1D-axial `D₄`. Including the exact Parseval `K ≥ 3` tail shows why coarse TV bounds saturate near `0.169` for `SU(3)`, explaining why reaching the certified `B₁₇` threshold `0.6010` requires `W₁` Witten-Schrödinger spectral-gap and Schur-complement Cholesky certification.
3. **Euclidean two-replica amenable swap bounds fail by an `O(1)` margin on `{3, 4, 3, 4}`, sustaining boundary-driven free-energy splits and nonzero-field magnetization jumps.** Exact BFS verified against closed-form Ehrhart polynomials confirms that both `ℤ⁴` and `D₄` satisfy Følner decay `|∂_V B_R| / |B_R| ~ 4 / R -> 0` and `|∂_E B_R| / |B_R| -> 0` (`0.159` on `ℤ⁴` and `0.239` on `D₄` at `R = 100`), forcing the two-replica swap energy penalty per site to vanish as `O(1/R)` and enforcing continuous magnetization at all nonzero fields. On `{3, 4, 3, 4}` (same local degree `24` as `D₄`), the exact `BigInt` Steinberg cubic recurrence (`λ = 18.278708`) and exact bipartite edge-boundary recurrence prove uniform non-vanishing floors `|∂_V B_R| / |B_R| ≥ 0.945292 > 17/18` and `|∂_E B_R| / |B_R| ≥ 21.510207` (`4 J |∂_E B_R| / |B_R| ≥ 86.0408 J` for every `R ≥ 0`, already `9.43×` larger than `D₄` at `R = 10` and `90.08×` larger at `R = 100`). Exact finite-ball Ising recursion at `β = 0.100` witnesses `O(1)` wired-vs-free free-energy splits (`16.10` on `b = 23`, `11.51` on `b = λ`) and persistent boundary-driven magnetization jumps at strictly nonzero field `h = +0.10` (`Δm = 1.9627` on `b = 23` up to `h_c = 0.7497`, and `Δm = 1.8903` on `b = λ` up to `h_c = 0.4119`).

---

## Part 1: Free-Fermion Entanglement Shift-Variance and Widom Isotropy

### 1A. Unit-Covolume Root Lattice Geometry

Every lattice is normalized to unit covolume `det(Λ) = 1` so matched continuous volumes contain the same asymptotic site count across `A₂` vs `ℤ²`, `D₃` (FCC) vs `ℤ³`, and `D₄` vs `ℤ⁴`. For any primitive dual vector `G ∈ Λ*`, adjacent hyperplanes `G · x ∈ 2π ℤ` have spacing `d_G = 2π / |G|` and planar site density `σ_G = d_G / det(Λ) = d_G`. Larger dual-lattice systoles `|G_min|` therefore reduce the maximum single-layer site density `d_max`, while leaving `d_max > 0` strictly positive on every periodic lattice.

| Lattice | `d` | Coordination `z` | Nearest-Neighbor `a` | `|G_min| / (2π)` | `r_BZ` | `d_max` | `d_root` | Quartic Deviation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `ℤ²` | `2` | `4` | `1.0000` | `1.0000` | `3.1416` | `1.0000` | `1.0000` | `6.570e-1` |
| `A₂` | `2` | `6` | `1.0746` | `1.0746` | `3.3759` | `0.9306` | `0.5373` | `1.184e-15` |
| `ℤ³` | `3` | `6` | `1.0000` | `1.0000` | `3.1416` | `1.0000` | `1.0000` | `1.143e+0` |
| `D₃` | `3` | `12` | `1.1225` | `1.0911` | `3.4279` | `0.9165` | `0.5612` | `2.759e-1` |
| `ℤ⁴` | `4` | `8` | `1.0000` | `1.0000` | `3.1416` | `1.0000` | `1.0000` | `1.466e+0` |
| `D₄` | `4` | `24` | `1.1892` | `1.1892` | `3.7360` | `0.8409` | `0.5946` | `8.882e-16` |

### 1B. Exact Correlation-Matrix Entanglement Shift-Variance Across Cut Geometries

For any Fermi wavevector `k_F < r_BZ(ℤᵈ) = π`, the infinite-volume continuum spherical Fermi-sea kernel

```text
K(r) = (k_F / (2 pi r))^(d / 2) J_{d / 2}(k_F r)
```

defines an exact orthogonal projection on `l²(Λ)` by Poisson summation (`0 ≤ λ_i ≤ 1` identically on every finite region `Ω ⊂ Λ`, zero finite-box discretization error). Using `k_F = 2.4` (`2D`), `2.7` (`3D`), and `2.9` (`4D`), exact symmetric Jacobi diagonalization verifies `0.0e+0` eigenvalue violation across every cut and lattice.

| Lattice | Cut Geometry | Mean Sites `[min..max]` | Von Neumann `S₁` (Rel Std, Range) | Rényi `S₂` (Rel Std, Range) | Rényi `S₃` (Rel Std) |
| --- | --- | --- | --- | --- | --- |
| `ℤ²` | Spherical ball (`R = 4.0`) | `50.3 [47..52]` | `11.821` (`1.24%`, `0.574`) | `9.194` (`1.08%`, `0.400`) | `8.223` (`0.93%`) |
| `ℤ²` | Aligned minimal-dual slab | `52.5 [45..60]` | `13.988` (`6.68%`, `1.868`) | `10.925` (`5.90%`, `1.290`) | `9.702` (`5.67%`) |
| `ℤ²` | Irrational rotated slab | `52.5 [52..53]` | `15.584` (`0.83%`, `0.431`) | `12.313` (`0.94%`, `0.377`) | `11.154` (`1.02%`) |
| `A₂` | Spherical ball (`R = 4.0`) | `50.4 [48..55]` | `11.904` (`2.72%`, `1.266`) | `9.276` (`2.69%`, `0.975`) | `8.337` (`2.50%`) |
| `A₂` | Aligned minimal-dual slab | `52.5 [45..60]` | `15.135` (`6.47%`, `1.959`) | `11.837` (`6.81%`, `1.612`) | `10.553` (`7.68%`) |
| `A₂` | Irrational rotated slab | `51.7 [51..52]` | `15.730` (`0.54%`, `0.333`) | `12.375` (`0.56%`, `0.277`) | `11.173` (`0.61%`) |
| `ℤ³` | Spherical ball (`R = 2.35`) | `54.5 [51..58]` | `19.000` (`3.76%`, `2.864`) | `15.101` (`3.94%`, `2.375`) | `13.557` (`4.00%`) |
| `ℤ³` | Aligned minimal-dual slab | `62.5 [50..75]` | `20.735` (`14.43%`, `5.983`) | `16.503` (`13.25%`, `4.374`) | `14.854` (`12.67%`) |
| `ℤ³` | Irrational rotated slab | `55.9 [53..59]` | `21.537` (`2.17%`, `1.912`) | `17.438` (`2.10%`, `1.504`) | `15.783` (`2.06%`) |
| `D₃` | Spherical ball (`R = 2.35`) | `54.8 [50..58]` | `19.438` (`3.21%`, `2.229`) | `15.261` (`3.12%`, `1.706`) | `13.670` (`3.08%`) |
| `D₃` | Aligned minimal-dual slab | `53.5 [43..64]` | `20.058` (`14.20%`, `5.695`) | `15.993` (`13.08%`, `4.184`) | `14.398` (`12.52%`) |
| `D₃` | Irrational rotated slab | `53.0 [51..54]` | `20.351` (`2.90%`, `2.009`) | `16.256` (`3.24%`, `1.794`) | `14.643` (`3.34%`) |
| `ℤ⁴` | Spherical ball (`R = 1.85`) | `57.5 [54..61]` | `20.265` (`2.85%`, `2.043`) | `15.947` (`2.85%`, `1.608`) | `14.313` (`2.90%`) |
| `ℤ⁴` | Aligned minimal-dual slab | `45.0 [36..54]` | `15.465` (`17.36%`, `5.371`) | `12.162` (`17.14%`, `4.169`) | `10.901` (`17.07%`) |
| `ℤ⁴` | Irrational rotated slab | `55.0 [53..57]` | `21.057` (`2.11%`, `1.782`) | `16.745` (`2.16%`, `1.456`) | `15.032` (`2.15%`) |
| `ℤ⁴` | Voronoi hypercube polytope | `59.7 [24..81]` | `19.592` (`28.48%`, `16.646`) | `15.333` (`28.05%`, `12.869`) | `13.716` (`27.86%`) |
| `D₄` | Spherical ball (`R = 1.85`) | `56.9 [47..61]` | `20.835` (`4.25%`, `4.077`) | `15.980` (`4.14%`, `3.026`) | `14.241` (`4.21%`) |
| `D₄` | Aligned minimal-dual slab | `60.0 [48..72]` | `22.040` (`16.67%`, `7.349`) | `16.874` (`16.41%`, `5.540`) | `14.968` (`16.46%`) |
| `D₄` | Aligned root-hyperplane slab | `68.0 [56..80]` | `24.961` (`15.35%`, `7.663`) | `19.272` (`15.65%`, `6.034`) | `17.152` (`15.98%`) |
| `D₄` | Irrational rotated slab | `51.9 [48..55]` | `20.097` (`2.76%`, `2.041`) | `15.633` (`2.48%`, `1.464`) | `13.937` (`2.41%`) |
| `D₄` | Voronoi 24-cell polytope | `53.4 [40..62]` | `19.853` (`8.12%`, `7.416`) | `15.245` (`8.34%`, `5.843`) | `13.549` (`8.48%`) |

To prevent single-radius artifacts, we sweep five spherical ball radii spanning a full nearest-neighbor shell in each dimension:

| Lattice | `d` | Five-Radius Sweep | Mean Rel Std (`S₁`) | Mean Range (`S₁`) | Root / Cubic Ratio |
| --- | --- | --- | --- | --- | --- |
| `ℤ²` vs `A₂` | `2` | `R = 3.60..4.40` | `1.76%` vs `2.16%` | `0.783` vs `0.791` | `1.23×` |
| `ℤ³` vs `D₃` | `3` | `R = 2.15..2.55` | `3.42%` vs `2.69%` | `2.576` vs `1.895` | `0.79×` |
| `ℤ⁴` vs `D₄` | `4` | `R = 1.65..2.05` | `3.14%` vs `4.24%` | `2.170` vs `3.372` | `1.35×` |

Finite-torus tight-binding cross-checks (`L = 20` in `2D`, `L = 6` in `4D`, `eigErr = 0.0e+0`) confirm the same separation: aligned rational slabs jump strongly on both `ℤ⁴` (`16.57%`) and `D₄` (`17.56%`), and ball shift variance at small finite volume is `3.86%` on `D₄` versus `1.48%` on `ℤ⁴`.

### 1C. Directional Widom Area-Law Isotropy

For a flat boundary with unit normal `n ∈ S^{d-1}`, the leading Gioev-Klich / Widom free-fermion entanglement coefficient is proportional to the Fermi-surface flux integral

```text
W(n) = (1 / (2 pi)^(d - 1)) * integral_{epsilon(k) = mu} |n . n_k| dS_k
```

We evaluate `W(n)` for nearest-neighbor tight-binding dispersions normalized to `ε(k) = (1/2) |k|² + O(|k|⁴)` using Householder pole-aligned split-hemisphere Gauss-Legendre quadrature (exact spherical benchmark error `≤ 1.7e-14`, `W(F₄)` Hadamard symmetry `W(1,0,0,0) = W(1/2,1/2,1/2,1/2)` verified to `6.8e-12`).

| Lattice | `d` | Fitted Slope `p` | `k_F = 0.4` | `k_F = 0.6` | `k_F = 0.9` | `k_F = 1.2` | `k_F = 1.6` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `ℤ²` | `2` | `2.119` (`O(k_F²)`) | `3.41e-3` | `7.89e-3` | `1.90e-2` | `3.76e-2` | `8.57e-2` |
| `A₂` | `2` | `4.217` (`O(k_F⁴)`) | `6.17e-6` | `3.29e-5` | `1.89e-4` | `7.25e-4` | `3.56e-3` |
| `ℤ³` | `3` | `2.079` (`O(k_F²)`) | `3.41e-3` | `7.75e-3` | `1.84e-2` | `3.49e-2` | `7.20e-2` |
| `D₃` | `3` | `2.113` (`O(k_F²)`) | `1.07e-3` | `2.47e-3` | `5.94e-3` | `1.17e-2` | `2.60e-2` |
| `ℤ⁴` | `4` | `2.048` (`O(k_F²)`) | `3.06e-3` | `6.97e-3` | `1.61e-2` | `3.03e-2` | `5.95e-2` |
| `D₄` | `4` | `4.164` (`O(k_F⁴)`) | `3.93e-6` | `2.07e-5` | `1.15e-4` | `4.19e-4` | `1.79e-3` |

At `k_F = 0.4`, `D₄` suppresses directional Widom area-law anisotropy by `778.6×` compared to `ℤ⁴` (and `A₂` by `553×` compared to `ℤ²`), whereas 3D `D₃` remains quadratic (`O(k_F²)`, `3.18×` smaller amplitude) because `D₃` is only a spherical 3-design.

---

## Part 2: Infinite-Volume DLR Gibbs Specification and Dobrushin Uniqueness on `D₄`

### 2A. Exact Plaquette and Link-Neighbor Combinatorics

Because `SU(N)` is compact, the product configuration space `SU(N)^{E(Λ)}` is compact metrizable, guaranteeing Prokhorov tightness of finite-volume Gibbs measures and existence of infinite-volume weak-`*` DLR Gibbs measures (Krein-Milman extreme points) for every `β ≥ 0`. Uniqueness (`|G(γ)| = 1`) and exponential clustering follow rigorously whenever the Dobrushin interdependence matrix `C_{ij} = sup_{ω =_j ω'} d_TV(γ_i(· | ω), γ_i(· | ω'))` satisfies `α_D = sup_i ∑_j C_{ij} < 1`, yielding Neumann operator norm `‖(I - C)^{-1}‖_∞ ≤ 1 / (1 - α_D)`.

Direct root enumeration establishes the exact link-neighborhood geometry:

| Lattice | Roots | Plaquette Edges | Plaquettes / Link | Un-gauged Neighbor Links | 1D-Axial Matrix | 1D-Axial Perron Eigenvalue | Max Shared Plaquettes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `D₄` | `24` | `3` (triangles) | `8` | `16` | `[[0, 16], [6, 8]]` | `4 + 4√7 = 14.583005` | `1` |
| `ℤ⁴` | `8` | `4` (squares) | `6` | `18` | `[[14, 0], [0, 14]]` | `14.000000` | `1` |

Although `D₄` carries `33%` more plaquettes per link (`8` triangles vs `6` squares), each triangle contains only `2` other links instead of `3`, yielding `16` un-gauged neighbor links versus `18` on `ℤ⁴` (an exact `+12.5%` combinatorial gain for un-gauged single-link bounds).

### 2B. Single-Link Dobrushin Uniqueness Thresholds

For `SU(2)` Wilson action `S_p = (β / 2) Re Tr(U_p)`, writing the single-link staple sum as `h ∈ ℝ⁴` (`κ = β |h|`) and perturbation as `δ = v₂ - v₁` (`|δ| ≤ 2`), the exact modified-Bessel variance eigenvalues `σ_⊥²(κ) = I₂(κ) / (κ I₁(κ))` and `σ_∥²(κ) = 1 - 3 σ_⊥²(κ) - (I₂(κ) / I₁(κ))²` satisfy `σ_∥²(κ) ≤ σ_⊥²(κ) ≤ 1/4` monotonically for all `κ ≥ 0`. Cauchy-Schwarz along the linear path `t ∈ [0, 1]` yields `C_{ij}^{TV} ≤ β / 2` unconditionally. Evaluating the exact closed-form azimuthal `L¹` integral over `S³` confirms that the supremum over all backgrounds `κ ≥ 0` and angles `α ∈ [0, π/2]` equals the exact Haar value `4 / (3π) = 0.424413` (cross-checked against direct antipodal `d_TV` at `β = 0.001` to `2.48e-8`).

For `SU(3)` Wilson action `S_p = (β / 3) Re Tr(U_p)`, exact `48 × 48` 2D maximal-torus Weyl quadrature reproduces Haar normalization to `1.44e-15`, exact Weingarten variance `E_Haar[(Re Tr U)²] = 1/2` to `3.33e-16`, Haar `L¹` sensitivity `0.160805`, and character coefficients `u_{(1,0)}(0.5) = 0.028932`, `u_{(1,1)}(0.5) = 0.000916`, and `u_{(2,0)}(0.5) = 0.000627`. Using Jensen's inequality `Z_t ≥ 1` gives the unconditional density ratio `dμ_t / dHaar ≤ exp(m_plaq β)` and rigorous TV sensitivity `C_{ij}^{TV} ≤ (β / (2√6)) exp(m_plaq β / 2)`.

| Group | Lattice | Gauge | Metric | Certificate Method | `β_D` | `α_D(β_D)` | `‖(I - C)^{-1}‖_∞` | `m_D(0.5 β_D)` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `SU(2)` | `D₄` | un-gauged | `d_TV` | Georgii oscillation `tanh(β)` | `0.0625` | `0.9987` | `≤ 769.2` | `≥ 0.3467` |
| `SU(2)` | `ℤ⁴` | un-gauged | `d_TV` | Georgii oscillation `tanh(β)` | `0.0556` | `0.9998` | `≤ 4347.7` | `≥ 0.3463` |
| `SU(2)` | `D₄` | un-gauged | `d_TV` | Bessel variance Cauchy-Schwarz | `0.1249` | `0.9992` | `≤ 1250.0` | `≥ 0.3470` |
| `SU(2)` | `ℤ⁴` | un-gauged | `d_TV` | Bessel variance Cauchy-Schwarz | `0.1111` | `0.9999` | `≤ 10000.0` | `≥ 0.3466` |
| `SU(2)` | `D₄` | 1D-axial | `d_TV` | Bessel variance Cauchy-Schwarz | `0.1371` | `0.9997` | `≤ 2985.2` | `≥ 0.3467` |
| `SU(2)` | `ℤ⁴` | 1D-axial | `d_TV` | Bessel variance Cauchy-Schwarz | `0.1428` | `0.9996` | `≤ 2500.0` | `≥ 0.3468` |
| `SU(2)` | `D₄` | un-gauged | `d_TV` | Exact `S³` Weyl `L¹` (`4 / (3π)`) | `0.1472` | `0.9996` | `≤ 2381.6` | `≥ 0.3468` |
| `SU(2)` | `ℤ⁴` | un-gauged | `d_TV` | Exact `S³` Weyl `L¹` (`4 / (3π)`) | `0.1308` | `0.9992` | `≤ 1316.8` | `≥ 0.3470` |
| `SU(2)` | `D₄` | 1D-axial | `d_TV` | Exact `S³` Weyl `L¹` (`4 / (3π)`) | `0.1615` | `0.9996` | `≤ 2278.7` | `≥ 0.3468` |
| `SU(3)` | `D₄` | un-gauged | `d_TV` | Georgii oscillation `tanh(3β / 4)` | `0.0834` | `0.9995` | `≤ 1987.4` | `≥ 0.3463` |
| `SU(3)` | `ℤ⁴` | un-gauged | `d_TV` | Georgii oscillation `tanh(3β / 4)` | `0.0741` | `0.9993` | `≤ 1473.6` | `≥ 0.3465` |
| `SU(3)` | `D₄` | un-gauged | `d_TV` | Weingarten-Jensen tilted CS | `0.1608` | `0.9992` | `≤ 1202.3` | `≥ 0.5078` |
| `SU(3)` | `ℤ⁴` | un-gauged | `d_TV` | Weingarten-Jensen tilted CS | `0.1656` | `1.0000` | `≤ 28414.2` | `≥ 0.4708` |
| `SU(3)` | `D₄` | 1D-axial | `d_TV` | Weingarten-Jensen tilted CS | `0.1701` | `0.9999` | `≤ 7201.6` | `≥ 0.5167` |
| `SU(2)` | `D₄` | un-gauged | `W₁` | Single-link `c = β / 4` | `0.2499` | `0.9996` | `≤ 2500.0` | `≥ 0.3468` |
| `SU(2)` | `ℤ⁴` | un-gauged | `W₁` | Single-link `c = β / 4` | `0.2222` | `0.9999` | `≤ 10000.0` | `≥ 0.3466` |
| `SU(2)` | `D₄` | 1D-axial | `W₁` | Single-link `c = β / 4` | `0.2742` | `0.9997` | `≤ 2985.2` | `≥ 0.3467` |

### 2C. Multi-Link Block Progression on `D₄` Versus Certified `B₁₇`

Grouping links without Haar integration (such as the 12-link octahedron `O₆` with internal degree `4` and external degree `12`) satisfies exact Stein-Rosenberg equivalence and hits `ρ = 1` at the exact single-link threshold (`0.1249` for `SU(2)` TV CS). Pushing past single-link uniqueness requires exact Haar integration of internal 2-link triangular arms:

| Group | Metric | Block on `D₄` (1D-Axial) | Internal Links | `β_D` | `ρ(β_D)` | `m_D(β_D)` | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `SU(2)` | `d_TV` | `O₆` un-integrated Neumann | `12` | `0.1249` | `0.998934` | `0` | Stein-Rosenberg equivalence |
| `SU(2)` | `d_TV` | `B₃` (`1` integrated 2-link arm) | `2` | `0.1420` | `0.998488` | `≥ 0.000756` | Certified zero-truncation |
| `SU(2)` | `d_TV` | `B₅` (`2` integrated arms, 4 links) | `4` | `0.1470` | `0.993670` | `≥ 0.003175` | Certified zero-truncation |
| `SU(2)` | `d_TV` | `B₉` (`4` integrated arms, 8 links) | `8` | `0.1610` | `0.994377` | `≥ 0.002819` | Certified zero-truncation |
| `SU(2)` | `W₁` | `B₃` (`1` integrated 2-link arm) | `2` | `0.2800` | `0.999070` | `≥ 0.000465` | Certified zero-truncation |
| `SU(2)` | `W₁` | `B₅` (`2` integrated arms, 4 links) | `4` | `0.2860` | `0.998649` | `≥ 0.000676` | Certified zero-truncation |
| `SU(2)` | `W₁` | `B₉` (`4` integrated arms, 8 links) | `8` | `0.2980` | `0.996296` | `≥ 0.001855` | Certified zero-truncation |
| `SU(2)` | `W₁` | `B₁₇` coupled 8-arm star | `16` | `0.3170` | `0.999697` | `≥ 0.000152` | Reference published certificate |
| `SU(3)` | `d_TV` | `B₃` (`1` arm, Parseval-bounded) | `2` | `0.1690` | `0.995913` | `≥ 0.002048` | Parseval-bounded Weyl TV |
| `SU(3)` | `d_TV` | `B₅` (`2` arms, Parseval-bounded) | `4` | `0.1680` | `0.992364` | `≥ 0.003833` | Parseval-bounded Weyl TV |
| `SU(3)` | `d_TV` | `B₉` (`4` arms, Parseval-bounded) | `8` | `0.1670` | `0.995583` | `≥ 0.002213` | Parseval-bounded Weyl TV |
| `SU(3)` | `W₁` | `B₁₇` coupled 8-arm star | `16` | `0.6010` | `0.995414` | `≥ 0.002298` | Reference published certificate |

For `SU(3)`, retaining the exact `K ≥ 3` Parseval tail `R_{≥3}(β) R_{≥3}(7β)²` under the coarse `exp(4β)` TV density tilt causes multi-arm TV bounds to saturate near `0.169`, demonstrating directly why the `3.5×` gain to `β_D = 0.6010` in [certified-b17-yang-mills-and-witten-schrodinger.md](certified-b17-yang-mills-and-witten-schrodinger.md) requires `W₁` Witten-Schrödinger spectral-gap bounds.

---

## Part 3: Non-Amenable `{3, 4, 3, 4}` Breakdown of Two-Replica Swap Bounds

### 3A. Exact Boundary-to-Volume and Swap-Penalty Scaling

For an Ising ferromagnet at coupling `J > 0`, exchanging two replicas inside a finite ball `B_R` leaves every interior and exterior edge unchanged and incurs a total energy penalty bounded by `4 J |∂_E B_R|`. The per-site swap penalty `4 J |∂_E B_R| / |B_R|` controls boundary-condition sensitivity of the bulk free energy per site (`|f_{B_R}^+ - f_{B_R}^{free}| ≤ J |∂_E B_R| / |B_R|`).

On Euclidean `ℤ⁴` (`|B_R| = (2 R⁴ + 4 R³ + 10 R² + 8 R + 3) / 3`, verified by exact BFS through `R = 5`) and `D₄` (`|B_R| = (2 R² + 2 R + 1)²`, verified by exact BFS through `R = 4`), both vertex and edge boundary ratios decay as `O(1/R) -> 0`. On hyperbolic `{3, 4, 3, 4}` (identical local degree `24` to `D₄`, girth `4` bipartite dual graph), the exact Steinberg recurrence `s_{n+4} = 21 s_{n+3} - 51 s_{n+2} + 23 s_{n+1}` (`λ = 18.278708`) and exact bipartite edge identity `e_R = 24 s_R - e_{R-1}` lock both ratios above strict positive constants for every `R ≥ 0`.

| Radius `R` | `ℤ⁴` `|∂_V| / |B|` | `ℤ⁴` `|∂_E| / |B|` | `D₄` `|∂_V| / |B|` | `D₄` `|∂_E| / |B|` | `{3,4,3,4}` `|∂_V| / |B|` | `{3,4,3,4}` `|∂_E| / |B|` | `{3,4,3,4}` Swap `4 |∂_E| / |B|` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `0` | `1.000000` | `8.000000` | `1.000000` | `24.000000` | `1.000000` | `24.000000` | `96.0000` |
| `1` | `0.888889` | `6.222222` | `0.960000` | `14.400000` | `0.960000` | `22.080000` | `88.3200` |
| `2` | `0.780488` | `4.878049` | `0.852071` | `9.230769` | `0.948025` | `21.604990` | `86.4200` |
| `3` | `0.682171` | `3.906977` | `0.729600` | `6.720000` | `0.945693` | `21.523315` | `86.0933` |
| `5` | `0.528634` | `2.713656` | `0.548240` | `4.327869` | `0.945298` | `21.510407` | `86.0416` |
| `10` | `0.325320` | `1.493601` | `0.329232` | `2.280543` | `0.945292` | `21.510207` | `86.0408` |
| `20` | `0.180591` | `0.776341` | `0.181201` | `1.170036` | `0.945292` | `21.510207` | `86.0408` |
| `100` | `0.039204` | `0.159169` | `0.039210` | `0.238800` | `0.945292` | `21.510207` | `86.0408` |

At `R = 10`, the per-site swap penalty on `{3, 4, 3, 4}` exceeds `D₄` by `9.43×` and `ℤ⁴` by `14.40×`. As `R -> ∞`, the Euclidean swap penalty vanishes while `{3, 4, 3, 4}` converges to the nonzero floor `24 (λ - 1) / (λ + 1) = 21.510207` (`4 × 21.510207 = 86.0408`).

### 3B. Direct Thermodynamic Witness of Nonzero-Field Coexistence

On finite balls `B_{20}` with branching `b = 23` (24-regular Bethe upper envelope) and effective Steinberg branching `b = λ = 18.278708`, exact Ising recursion directly witnesses the breakdown of Euclidean swap continuity:

| Branching Model | `β` | Field `h` | `|f⁺ - f_free|` | Swap Upper Bound | `m_free` | `m⁺` | `m⁻` | Jump `Δm = m⁺ - m⁻` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Bethe (`b = 23`) | `0.025` | `0.00` | `6.0751` | `22.0000` | `0.0000` | `0.0000` | `0.0000` | `0.0000` |
| Bethe (`b = 23`) | `0.100` | `0.00` | `16.1009` | `22.0000` | `0.0000` | `+0.9819` | `-0.9819` | `1.9637` |
| Bethe (`b = 23`) | `0.100` | `+0.10` | `17.0105` | `22.0000` | `+0.9854` | `+0.9854` | `-0.9773` | `1.9627` |
| Steinberg (`b = λ`) | `0.100` | `0.00` | `11.5090` | `17.2787` | `0.0000` | `+0.9474` | `-0.9474` | `1.8947` |
| Steinberg (`b = λ`) | `0.100` | `+0.10` | `12.3982` | `17.2787` | `+0.9589` | `+0.9589` | `-0.9315` | `1.8903` |

In the disordered regime (`β = 0.025 < β_u`), boundary conditions still shift the total per-site free energy by an `O(1)` amount (`6.0751`), yet the bulk origin state is unique (`Δm = 0`). Inside the intermediate non-unique phase (`β = 0.100`), wired-plus and wired-minus DLR Gibbs states coexist across a macroscopic nonzero external field window `|h| < h_c` (`h_c = 0.7497` on `b = 23`, `h_c = 0.4119` on `b = λ`), sustaining boundary-driven magnetization jumps that are strictly forbidden on amenable Euclidean lattices (`ℤ⁴`, `D₄`).

---

## Scope and Open Boundaries

| Component | Deterministically Verified Here | Explicit Open Boundary |
| --- | --- | --- |
| Free-fermion shift variance & Widom isotropy | Exact `O(k_F⁴)` Widom suppression on `D₄` (`778.6×` at `k_F = 0.4`), `3.51×` Voronoi 24-cell suppression, exact persistence of rational-normal slab jumps (`15%` to `17%`), and `1.35×` small-radius spherical ball shell-clustering variance on `D₄` | Asymptotic large-`R` (`R -> ∞`) Gauss-sphere variance exponents on `D₄` versus `ℤ⁴` and interacting many-body entanglement spectra go beyond the finite-region free-fermion tests here |
| 4D `D₄` DLR Gibbs Dobrushin uniqueness | Rigorous single-link TV and `W₁` uniqueness certificates, exact `SU(2)` Bessel and `SU(3)` 2D Weyl integrations, Stein-Rosenberg `O₆` verification, and multi-arm `B₃`/`B₅`/`B₉` progression compared to published `B₁₇` (`0.317` / `0.601`) | Intermediate crossover windows `[0.317, 18.563]` (`SU(2)`) and `[0.601, 49.500]` (`SU(3)`) and the continuum Yang-Mills mass gap remain open |
| Non-amenable `{3, 4, 3, 4}` swap breakdown | Exact `BigInt` Steinberg growth and bipartite edge-boundary floor (`≥ 21.5102`), BFS-verified `O(1/R)` Euclidean decay on `ℤ⁴` and `D₄`, and exact tree-branching nonzero-field coexistence witnesses | Exact critical coexistence field `h_c(β)` on the full infinite 4-cycle graph `{3, 4, 3, 4}` (including loop corrections beyond `b = λ` tree recursion) requires infinite-volume hyperbolic polymer expansions or exact hyperbolic Monte Carlo |
