# Free-Fermion Entanglement Shift-Variance and DLR Gibbs Uniqueness on $`D_4`$

## Executive Summary

Three structural statistical-mechanics questions separate the four-dimensional root lattice $`D_4`$ and the hyperbolic honeycomb $`\{3, 4, 3, 4\}`$ from standard hypercubic $`\mathbb{Z}^4`$ models. First, how much of the rational-normal free-fermion entanglement area-law shift jump and directional anisotropy on $`\mathbb{Z}^d`$ is solved by switching to root lattices ($`A_2`$, $`D_3`$, $`D_4`$) versus what any periodic Euclidean lattice retains. Second, what rigorous strong-coupling Dobrushin uniqueness thresholds $`\beta_D`$ guarantee existence, uniqueness, and exponential clustering of the infinite-volume weak-`*` DLR Gibbs measure for $`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$ Wilson lattice gauge theory on $`D_4`$ (8 equilateral triangular plaquettes per link and 16 un-gauged neighbor links) versus $`\mathbb{Z}^4`$ (6 square plaquettes per link and 18 un-gauged neighbor links), and how pure total-variation ($`d_{\mathrm{TV}}`$) single-link and Haar-integrated block bounds compare with certified $`W_1`$-Wasserstein $`B_{17}`$ bounds. Third, why Euclidean amenable two-replica swap bounds that enforce continuous magnetization and boundary-independent free energy on $`\mathbb{Z}^4`$ and $`D_4`$ break down quantitatively on the non-amenable hyperbolic honeycomb $`\{3, 4, 3, 4\}`$.

Every numerical result in this note is computed deterministically (zero PRNG) by `code/physics/d4-vs-z4-entanglement-shift-variance-and-dlr-gibbs-lab.ts` and verified fail-closed by `test/experiment/d4-vs-z4-entanglement-shift-variance-and-dlr-gibbs-lab.ts` (0 assertion failures, $`~7.3 s`$ runtime).

The empirical findings draw sharp boundaries without spin:

1. **Directional Widom area-law isotropy is genuinely solved by $`D_4`$ ($`778.6\times`$ suppression at $`k_F = 0.4`$), whereas rational-normal shift jumps persist on every periodic lattice.** On nearest-neighbor tight-binding Fermi surfaces, $`W(F_4)`$ spherical 5-design symmetry cancels the entire $`O(k^4)`$ quartic dispersion harmonic identically ($`8.882 \times 10^{-16}`$ quartic deviation on $`D_4`$ and $`1.184 \times 10^{-15}`$ on $`A_2`$, versus 1.466 on $`\mathbb{Z}^4`$ and 0.276 on 3D $`D_3`$). Consequently, the directional Widom surface-flux anisotropy $`(W_{\mathrm{max}} - W_{\mathrm{min}}) / W_{\mathrm{mean}}`$ drops from $`O(k_F^2)`$ on $`\mathbb{Z}^2`$, $`\mathbb{Z}^3`$, $`D_3`$, and $`\mathbb{Z}^4`$ (fitted slopes 2.05 to 2.12) to $`O(k_F^4)`$ on $`A_2`$ (slope 4.22) and $`D_4`$ (slope 4.16), cutting 4D directional area-law anisotropy by $`778.6\times`$ at $`k_F = 0.4`$ ($`3.93 \times 10^{-6}`$ vs $`3.06 \times 10^{-3}`$) and $`33.4\times`$ even at $`k_F = 1.6`$. On matched-volume 4D Voronoi polytopes, $`D_4`$'s 24-cell cuts shift variance by $`3.51\times`$ relative to $`\mathbb{Z}^4`$'s hypercube (8.12% vs 28.48% relative standard deviation, range 7.416 vs 16.646). However, two honest limitations remain. First, on flat slabs aligned parallel to ANY dual-lattice hyperplane (including $`D_4`$'s $`(1, 0, 0, 0)`$ minimal-dual planes and $`(1, 1, 0, 0)`$ root hyperplanes), $`D_4`$ still exhibits macroscopic $`O(L^{d-1})`$ shift jumps (15.35% to 16.67% relative standard deviation, matching 17.36% on $`\mathbb{Z}^4`$, also confirmed on finite-torus tight-binding correlation matrices at 17.56% vs 16.57%). Eliminating coherent slab jumps requires irrational facet orientation (2.76% on $`D_4`$, 2.11% on $`\mathbb{Z}^4`$). Second, across a five-radius finite spherical ball sweep ($`R = 1.65\text{–}2.05`$, ~55 sites), $`D_4`$ has $`1.35\times`$ higher mean ball shift variance than $`\mathbb{Z}^4`$ (4.24% vs 3.14%) because $`D_4`$'s dense radial shell degeneracies ($`24, 24, 96`$) create sharper concentric shell crossings at small finite radii.
2. **Exact total-variation ($`d_{\mathrm{TV}}`$) Dobrushin matrices certify unique infinite-volume weak-`*` DLR Gibbs measures on 4D $`D_4`$ Wilson lattice gauge theory with an exact `+12.5%` un-gauged combinatorial advantage over $`\mathbb{Z}^4`$ for $`\mathrm{SU}(2)`$.** Direct enumeration of the 24 $`D_4`$ roots proves that every link lies in 8 equilateral triangular plaquettes (2 other links per triangle) with 16 distinct un-gauged neighbor links (at most 1 shared plaquette per pair), versus 6 square plaquettes (3 other links per square) and 18 distinct un-gauged neighbors on $`\mathbb{Z}^4`$. For $`\mathrm{SU}(2)`$, an exact modified-Bessel variance proof ($`\sigma_\parallel^2(\kappa) \le \sigma_{\perp}^2(\kappa) = I_2(\kappa) / (\kappa I_1(\kappa)) \le 1/4`$ for all $`\kappa \ge 0`$) certifies $`C_{ij}^{TV} \le \beta / 2`$ unconditionally ($`\beta_D = 0.1249`$ un-gauged on $`D_4`$ vs 0.1111 on $`\mathbb{Z}^4`$, 0.1371 in 1D-axial $`D_4`$), and exact closed-form $`S^3`$ Weyl $`L^1`$ integration sharpens this to $`4 / (3\pi) = 0.424413`$ ($`\beta_D = 0.1472`$ un-gauged $`D_4`$ vs 0.1308 $`\mathbb{Z}^4`$, 0.1615 1D-axial $`D_4`$). Integrating 2-link ($`B_3`$), 4-link ($`B_5`$), and 8-link ($`B_9`$) triangular arms via zero-truncation Bessel Peter-Weyl convolution monotonically raises $`\mathrm{SU}(2)`$ $`D_4`$ thresholds to `0.1420 -> 0.1470 -> 0.1610` in TV and `0.2800 -> 0.2860 -> 0.2980` in $`W_1`$ (approaching the published coupled $`B_{17}`$ certificate 0.3170), whereas un-integrated $`O_6`$ Neumann blocking reproduces the exact single-link threshold (0.1249, Stein-Rosenberg equivalence). For $`\mathrm{SU}(3)`$, exact 2D maximal-torus Weyl integration ($`1.44 \times 10^{-15}`$ normalization error, $`3.33 \times 10^{-16}`$ variance error) paired with the unconditional $`Z_t \ge 1`$ density tilt $`\exp(m_{\mathrm{plaq}} \beta / 2)`$ certifies single-link TV DLR uniqueness to $`\beta_D = 0.1608`$ un-gauged (0.1656 on $`\mathbb{Z}^4`$, honestly reflecting $`m_{\mathrm{plaq}} = 8`$ vs 6 in the coarse exponential tilt) and 0.1701 in 1D-axial $`D_4`$. Including the exact Parseval $`K \ge 3`$ tail shows why coarse TV bounds saturate near 0.169 for $`\mathrm{SU}(3)`$, explaining why reaching the certified $`B_{17}`$ threshold 0.6010 requires $`W_1`$ Witten-Schrödinger spectral-gap and Schur-complement Cholesky certification.
3. **Euclidean two-replica amenable swap bounds fail by an $`O(1)`$ margin on $`\{3, 4, 3, 4\}`$, sustaining boundary-driven free-energy splits and nonzero-field magnetization jumps.** Exact BFS verified against closed-form Ehrhart polynomials confirms that both $`\mathbb{Z}^4`$ and $`D_4`$ satisfy Følner decay `|∂_V B_R| / |B_R| ~ 4 / R -> 0` and `|∂_E B_R| / |B_R| -> 0` (0.159 on $`\mathbb{Z}^4`$ and 0.239 on $`D_4`$ at $`R = 100`$), forcing the two-replica swap energy penalty per site to vanish as $`O(1/R)`$ and enforcing continuous magnetization at all nonzero fields. On $`\{3, 4, 3, 4\}`$ (same local degree 24 as $`D_4`$), the exact `BigInt` Steinberg cubic recurrence ($`\lambda = 18.278708`$) and exact bipartite edge-boundary recurrence prove uniform non-vanishing floors $`|\partial_V B_R| / |B_R| \ge 0.945292 > 17/18`$ and $`|\partial_E B_R| / |B_R| \ge 21.510207`$ ($`4 J |\partial_E B_R| / |B_R| \ge 86.0408 J`$ for every $`R \ge 0`$, already $`9.43\times`$ larger than $`D_4`$ at $`R = 10`$ and $`90.08\times`$ larger at $`R = 100`$). Exact finite-ball Ising recursion at $`\beta = 0.100`$ witnesses $`O(1)`$ wired-vs-free free-energy splits (16.10 on $`b = 23`$, 11.51 on $`b = \lambda`$) and persistent boundary-driven magnetization jumps at strictly nonzero field $`h = +0.10`$ ($`\Delta m = 1.9627`$ on $`b = 23`$ up to $`h_c = 0.7497`$, and $`\Delta m = 1.8903`$ on $`b = \lambda`$ up to $`h_c = 0.4119`$).

---

## Part 1: Free-Fermion Entanglement Shift-Variance and Widom Isotropy

### 1A. Unit-Covolume Root Lattice Geometry

Every lattice is normalized to unit covolume $`\det(\Lambda) = 1`$ so matched continuous volumes contain the same asymptotic site count across $`A_2`$ vs $`\mathbb{Z}^2`$, $`D_3`$ (FCC) vs $`\mathbb{Z}^3`$, and $`D_4`$ vs $`\mathbb{Z}^4`$. For any primitive dual vector $`G \in \Lambda^*`$, adjacent hyperplanes $`G \cdot x \in 2\pi \mathbb{Z}`$ have spacing $`d_G = 2\pi / |G|`$ and planar site density $`\sigma_G = d_G / \det(\Lambda) = d_G`$. Larger dual-lattice systoles $`|G_{\mathrm{min}}|`$ therefore reduce the maximum single-layer site density $`d_{\mathrm{max}}`$, while leaving $`d_{\mathrm{max}} > 0`$ strictly positive on every periodic lattice.

| Lattice | $`d`$ | Coordination $`z`$ | Nearest-Neighbor $`a`$ | $`\vert G_{\mathrm{min}}\vert / (2\pi)`$ | $`r_{\mathrm{BZ}}`$ | $`d_{\mathrm{max}}`$ | $`d_{\mathrm{root}}`$ | Quartic Deviation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`\mathbb{Z}^2`$ | 2 | 4 | 1.0000 | 1.0000 | 3.1416 | 1.0000 | 1.0000 | $`6.570 \times 10^{-1}`$ |
| $`A_2`$ | 2 | 6 | 1.0746 | 1.0746 | 3.3759 | 0.9306 | 0.5373 | $`1.184 \times 10^{-15}`$ |
| $`\mathbb{Z}^3`$ | 3 | 6 | 1.0000 | 1.0000 | 3.1416 | 1.0000 | 1.0000 | $`1.143 \times 10^{+0}`$ |
| $`D_3`$ | 3 | 12 | 1.1225 | 1.0911 | 3.4279 | 0.9165 | 0.5612 | $`2.759 \times 10^{-1}`$ |
| $`\mathbb{Z}^4`$ | 4 | 8 | 1.0000 | 1.0000 | 3.1416 | 1.0000 | 1.0000 | $`1.466 \times 10^{+0}`$ |
| $`D_4`$ | 4 | 24 | 1.1892 | 1.1892 | 3.7360 | 0.8409 | 0.5946 | $`8.882 \times 10^{-16}`$ |

### 1B. Exact Correlation-Matrix Entanglement Shift-Variance Across Cut Geometries

For any Fermi wavevector $`k_F < r_{\mathrm{BZ}}(\mathbb{Z}^d) = \pi`$, the infinite-volume continuum spherical Fermi-sea kernel

```text
K(r) = (k_F / (2 pi r))^(d / 2) J_{d / 2}(k_F r)
```

defines an exact orthogonal projection on $`l^2(\Lambda)`$ by Poisson summation ($`0 \le \lambda_i \le 1`$ identically on every finite region $`\Omega \subset \Lambda`$, zero finite-box discretization error). Using $`k_F = 2.4`$ (`2D`), 2.7 (`3D`), and 2.9 (`4D`), exact symmetric Jacobi diagonalization verifies $`0.0 \times 10^{+0}`$ eigenvalue violation across every cut and lattice.

| Lattice | Cut Geometry | Mean Sites `[min..max]` | Von Neumann $`S_1`$ (Rel Std, Range) | Rényi $`S_2`$ (Rel Std, Range) | Rényi $`S_3`$ (Rel Std) |
| --- | --- | --- | --- | --- | --- |
| $`\mathbb{Z}^2`$ | Spherical ball ($`R = 4.0`$) | `50.3 [47..52]` | 11.821 (1.24%, 0.574) | 9.194 (1.08%, 0.400) | 8.223 (0.93%) |
| $`\mathbb{Z}^2`$ | Aligned minimal-dual slab | `52.5 [45..60]` | 13.988 (6.68%, 1.868) | 10.925 (5.90%, 1.290) | 9.702 (5.67%) |
| $`\mathbb{Z}^2`$ | Irrational rotated slab | `52.5 [52..53]` | 15.584 (0.83%, 0.431) | 12.313 (0.94%, 0.377) | 11.154 (1.02%) |
| $`A_2`$ | Spherical ball ($`R = 4.0`$) | `50.4 [48..55]` | 11.904 (2.72%, 1.266) | 9.276 (2.69%, 0.975) | 8.337 (2.50%) |
| $`A_2`$ | Aligned minimal-dual slab | `52.5 [45..60]` | 15.135 (6.47%, 1.959) | 11.837 (6.81%, 1.612) | 10.553 (7.68%) |
| $`A_2`$ | Irrational rotated slab | `51.7 [51..52]` | 15.730 (0.54%, 0.333) | 12.375 (0.56%, 0.277) | 11.173 (0.61%) |
| $`\mathbb{Z}^3`$ | Spherical ball ($`R = 2.35`$) | `54.5 [51..58]` | 19.000 (3.76%, 2.864) | 15.101 (3.94%, 2.375) | 13.557 (4.00%) |
| $`\mathbb{Z}^3`$ | Aligned minimal-dual slab | `62.5 [50..75]` | 20.735 (14.43%, 5.983) | 16.503 (13.25%, 4.374) | 14.854 (12.67%) |
| $`\mathbb{Z}^3`$ | Irrational rotated slab | `55.9 [53..59]` | 21.537 (2.17%, 1.912) | 17.438 (2.10%, 1.504) | 15.783 (2.06%) |
| $`D_3`$ | Spherical ball ($`R = 2.35`$) | `54.8 [50..58]` | 19.438 (3.21%, 2.229) | 15.261 (3.12%, 1.706) | 13.670 (3.08%) |
| $`D_3`$ | Aligned minimal-dual slab | `53.5 [43..64]` | 20.058 (14.20%, 5.695) | 15.993 (13.08%, 4.184) | 14.398 (12.52%) |
| $`D_3`$ | Irrational rotated slab | `53.0 [51..54]` | 20.351 (2.90%, 2.009) | 16.256 (3.24%, 1.794) | 14.643 (3.34%) |
| $`\mathbb{Z}^4`$ | Spherical ball ($`R = 1.85`$) | `57.5 [54..61]` | 20.265 (2.85%, 2.043) | 15.947 (2.85%, 1.608) | 14.313 (2.90%) |
| $`\mathbb{Z}^4`$ | Aligned minimal-dual slab | `45.0 [36..54]` | 15.465 (17.36%, 5.371) | 12.162 (17.14%, 4.169) | 10.901 (17.07%) |
| $`\mathbb{Z}^4`$ | Irrational rotated slab | `55.0 [53..57]` | 21.057 (2.11%, 1.782) | 16.745 (2.16%, 1.456) | 15.032 (2.15%) |
| $`\mathbb{Z}^4`$ | Voronoi hypercube polytope | `59.7 [24..81]` | 19.592 (28.48%, 16.646) | 15.333 (28.05%, 12.869) | 13.716 (27.86%) |
| $`D_4`$ | Spherical ball ($`R = 1.85`$) | `56.9 [47..61]` | 20.835 (4.25%, 4.077) | 15.980 (4.14%, 3.026) | 14.241 (4.21%) |
| $`D_4`$ | Aligned minimal-dual slab | `60.0 [48..72]` | 22.040 (16.67%, 7.349) | 16.874 (16.41%, 5.540) | 14.968 (16.46%) |
| $`D_4`$ | Aligned root-hyperplane slab | `68.0 [56..80]` | 24.961 (15.35%, 7.663) | 19.272 (15.65%, 6.034) | 17.152 (15.98%) |
| $`D_4`$ | Irrational rotated slab | `51.9 [48..55]` | 20.097 (2.76%, 2.041) | 15.633 (2.48%, 1.464) | 13.937 (2.41%) |
| $`D_4`$ | Voronoi 24-cell polytope | `53.4 [40..62]` | 19.853 (8.12%, 7.416) | 15.245 (8.34%, 5.843) | 13.549 (8.48%) |

To prevent single-radius artifacts, we sweep five spherical ball radii spanning a full nearest-neighbor shell in each dimension:

| Lattice | $`d`$ | Five-Radius Sweep | Mean Rel Std ($`S_1`$) | Mean Range ($`S_1`$) | Root / Cubic Ratio |
| --- | --- | --- | --- | --- | --- |
| $`\mathbb{Z}^2`$ vs $`A_2`$ | 2 | $`R = 3.60\text{–}4.40`$ | 1.76% vs 2.16% | 0.783 vs 0.791 | $`1.23\times`$ |
| $`\mathbb{Z}^3`$ vs $`D_3`$ | 3 | $`R = 2.15\text{–}2.55`$ | 3.42% vs 2.69% | 2.576 vs 1.895 | $`0.79\times`$ |
| $`\mathbb{Z}^4`$ vs $`D_4`$ | 4 | $`R = 1.65\text{–}2.05`$ | 3.14% vs 4.24% | 2.170 vs 3.372 | $`1.35\times`$ |

Finite-torus tight-binding cross-checks ($`L = 20`$ in `2D`, $`L = 6`$ in `4D`, $`eigErr = 0.0 \times 10^{+0}`$) confirm the same separation: aligned rational slabs jump strongly on both $`\mathbb{Z}^4`$ (16.57%) and $`D_4`$ (17.56%), and ball shift variance at small finite volume is 3.86% on $`D_4`$ versus 1.48% on $`\mathbb{Z}^4`$.

### 1C. Directional Widom Area-Law Isotropy

For a flat boundary with unit normal $`n \in S^{d-1}`$, the leading Gioev-Klich / Widom free-fermion entanglement coefficient is proportional to the Fermi-surface flux integral

```text
W(n) = (1 / (2 pi)^(d - 1)) * integral_{epsilon(k) = mu} |n . n_k| dS_k
```

We evaluate $`W(n)`$ for nearest-neighbor tight-binding dispersions normalized to $`\varepsilon(k) = (1/2) |k|^2 + O(|k|^4)`$ using Householder pole-aligned split-hemisphere Gauss-Legendre quadrature (exact spherical benchmark error $`\le 1.7 \times 10^{-14}`$, $`W(F_4)`$ Hadamard symmetry $`W(1,0,0,0) = W(1/2,1/2,1/2,1/2)`$ verified to $`6.8 \times 10^{-12}`$).

| Lattice | $`d`$ | Fitted Slope $`p`$ | $`k_F = 0.4`$ | $`k_F = 0.6`$ | $`k_F = 0.9`$ | $`k_F = 1.2`$ | $`k_F = 1.6`$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| $`\mathbb{Z}^2`$ | 2 | 2.119 ($`O(k_F^2)`$) | $`3.41 \times 10^{-3}`$ | $`7.89 \times 10^{-3}`$ | $`1.90 \times 10^{-2}`$ | $`3.76 \times 10^{-2}`$ | $`8.57 \times 10^{-2}`$ |
| $`A_2`$ | 2 | 4.217 ($`O(k_F^4)`$) | $`6.17 \times 10^{-6}`$ | $`3.29 \times 10^{-5}`$ | $`1.89 \times 10^{-4}`$ | $`7.25 \times 10^{-4}`$ | $`3.56 \times 10^{-3}`$ |
| $`\mathbb{Z}^3`$ | 3 | 2.079 ($`O(k_F^2)`$) | $`3.41 \times 10^{-3}`$ | $`7.75 \times 10^{-3}`$ | $`1.84 \times 10^{-2}`$ | $`3.49 \times 10^{-2}`$ | $`7.20 \times 10^{-2}`$ |
| $`D_3`$ | 3 | 2.113 ($`O(k_F^2)`$) | $`1.07 \times 10^{-3}`$ | $`2.47 \times 10^{-3}`$ | $`5.94 \times 10^{-3}`$ | $`1.17 \times 10^{-2}`$ | $`2.60 \times 10^{-2}`$ |
| $`\mathbb{Z}^4`$ | 4 | 2.048 ($`O(k_F^2)`$) | $`3.06 \times 10^{-3}`$ | $`6.97 \times 10^{-3}`$ | $`1.61 \times 10^{-2}`$ | $`3.03 \times 10^{-2}`$ | $`5.95 \times 10^{-2}`$ |
| $`D_4`$ | 4 | 4.164 ($`O(k_F^4)`$) | $`3.93 \times 10^{-6}`$ | $`2.07 \times 10^{-5}`$ | $`1.15 \times 10^{-4}`$ | $`4.19 \times 10^{-4}`$ | $`1.79 \times 10^{-3}`$ |

At $`k_F = 0.4`$, $`D_4`$ suppresses directional Widom area-law anisotropy by $`778.6\times`$ compared to $`\mathbb{Z}^4`$ (and $`A_2`$ by $`553\times`$ compared to $`\mathbb{Z}^2`$), whereas 3D $`D_3`$ remains quadratic ($`O(k_F^2)`$, $`3.18\times`$ smaller amplitude) because $`D_3`$ is only a spherical 3-design.

---

## Part 2: Infinite-Volume DLR Gibbs Specification and Dobrushin Uniqueness on $`D_4`$

### 2A. Exact Plaquette and Link-Neighbor Combinatorics

Because $`\mathrm{SU}(N)`$ is compact, the product configuration space $`\mathrm{SU}(N)^{E(\Lambda)}`$ is compact metrizable, guaranteeing Prokhorov tightness of finite-volume Gibbs measures and existence of infinite-volume weak-`*` DLR Gibbs measures (Krein-Milman extreme points) for every $`\beta \ge 0`$. Uniqueness ($`|G(\gamma)| = 1`$) and exponential clustering follow rigorously whenever the Dobrushin interdependence matrix $`C_{ij} = sup_{\omega =_j \omega'} d_{\mathrm{TV}}(\gamma_i(\cdot | \omega), \gamma_i(\cdot | \omega'))`$ satisfies $`\alpha_D = sup_i \sum_j C_{ij} < 1`$, yielding Neumann operator norm $`\lVert (I - C)^{-1} \rVert_\infty \le 1 / (1 - \alpha_D)`$.

Direct root enumeration establishes the exact link-neighborhood geometry:

| Lattice | Roots | Plaquette Edges | Plaquettes / Link | Un-gauged Neighbor Links | 1D-Axial Matrix | 1D-Axial Perron Eigenvalue | Max Shared Plaquettes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| $`D_4`$ | 24 | 3 (triangles) | 8 | 16 | $`[[0, 16], [6, 8]]`$ | $`4 + 4\sqrt{7} = 14.583005`$ | 1 |
| $`\mathbb{Z}^4`$ | 8 | 4 (squares) | 6 | 18 | $`[[14, 0], [0, 14]]`$ | 14.000000 | 1 |

Although $`D_4`$ carries 33% more plaquettes per link (8 triangles vs 6 squares), each triangle contains only 2 other links instead of 3, yielding 16 un-gauged neighbor links versus 18 on $`\mathbb{Z}^4`$ (an exact `+12.5%` combinatorial gain for un-gauged single-link bounds).

### 2B. Single-Link Dobrushin Uniqueness Thresholds

For $`\mathrm{SU}(2)`$ Wilson action $`S_p = (\beta / 2) \mathrm{Re} \mathrm{Tr}(U_p)`$, writing the single-link staple sum as $`h \in \mathbb{R}^4`$ ($`\kappa = \beta |h|`$) and perturbation as $`\delta = v_2 - v_1`$ ($`|\delta| \le 2`$), the exact modified-Bessel variance eigenvalues $`\sigma_{\perp}^2(\kappa) = I_2(\kappa) / (\kappa I_1(\kappa))`$ and $`\sigma_\parallel^2(\kappa) = 1 - 3 \sigma_{\perp}^2(\kappa) - (I_2(\kappa) / I_1(\kappa))^2`$ satisfy $`\sigma_\parallel^2(\kappa) \le \sigma_{\perp}^2(\kappa) \le 1/4`$ monotonically for all $`\kappa \ge 0`$. Cauchy-Schwarz along the linear path $`t \in [0, 1]`$ yields $`C_{ij}^{TV} \le \beta / 2`$ unconditionally. Evaluating the exact closed-form azimuthal $`L^1`$ integral over $`S^3`$ confirms that the supremum over all backgrounds $`\kappa \ge 0`$ and angles $`\alpha \in [0, \pi/2]`$ equals the exact Haar value $`4 / (3\pi) = 0.424413`$ (cross-checked against direct antipodal $`d_{\mathrm{TV}}`$ at $`\beta = 0.001`$ to $`2.48 \times 10^{-8}`$).

For $`\mathrm{SU}(3)`$ Wilson action $`S_p = (\beta / 3) \mathrm{Re} \mathrm{Tr}(U_p)`$, exact $`48 \times 48`$ 2D maximal-torus Weyl quadrature reproduces Haar normalization to $`1.44 \times 10^{-15}`$, exact Weingarten variance $`E_{\mathrm{Haar}}[(\mathrm{Re} \mathrm{Tr} U)^2] = 1/2`$ to $`3.33 \times 10^{-16}`$, Haar $`L^1`$ sensitivity 0.160805, and character coefficients $`u_{(1,0)}(0.5) = 0.028932`$, $`u_{(1,1)}(0.5) = 0.000916`$, and $`u_{(2,0)}(0.5) = 0.000627`$. Using Jensen's inequality $`Z_t \ge 1`$ gives the unconditional density ratio $`d\mu_t / dHaar \le \exp(m_{\mathrm{plaq}} \beta)`$ and rigorous TV sensitivity $`C_{ij}^{TV} \le (\beta / (2\sqrt{6})) \exp(m_{\mathrm{plaq}} \beta / 2)`$.

| Group | Lattice | Gauge | Metric | Certificate Method | $`\beta_D`$ | $`\alpha_D(\beta_D)`$ | $`\lVert (I - C)^{-1} \rVert_\infty`$ | $`m_D(0.5 \beta_D)`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`\mathrm{SU}(2)`$ | $`D_4`$ | un-gauged | $`d_{\mathrm{TV}}`$ | Georgii oscillation $`tanh(\beta)`$ | 0.0625 | 0.9987 | $`\le 769.2`$ | $`\ge 0.3467`$ |
| $`\mathrm{SU}(2)`$ | $`\mathbb{Z}^4`$ | un-gauged | $`d_{\mathrm{TV}}`$ | Georgii oscillation $`tanh(\beta)`$ | 0.0556 | 0.9998 | $`\le 4347.7`$ | $`\ge 0.3463`$ |
| $`\mathrm{SU}(2)`$ | $`D_4`$ | un-gauged | $`d_{\mathrm{TV}}`$ | Bessel variance Cauchy-Schwarz | 0.1249 | 0.9992 | $`\le 1250.0`$ | $`\ge 0.3470`$ |
| $`\mathrm{SU}(2)`$ | $`\mathbb{Z}^4`$ | un-gauged | $`d_{\mathrm{TV}}`$ | Bessel variance Cauchy-Schwarz | 0.1111 | 0.9999 | $`\le 10000.0`$ | $`\ge 0.3466`$ |
| $`\mathrm{SU}(2)`$ | $`D_4`$ | 1D-axial | $`d_{\mathrm{TV}}`$ | Bessel variance Cauchy-Schwarz | 0.1371 | 0.9997 | $`\le 2985.2`$ | $`\ge 0.3467`$ |
| $`\mathrm{SU}(2)`$ | $`\mathbb{Z}^4`$ | 1D-axial | $`d_{\mathrm{TV}}`$ | Bessel variance Cauchy-Schwarz | 0.1428 | 0.9996 | $`\le 2500.0`$ | $`\ge 0.3468`$ |
| $`\mathrm{SU}(2)`$ | $`D_4`$ | un-gauged | $`d_{\mathrm{TV}}`$ | Exact $`S^3`$ Weyl $`L^1`$ ($`4 / (3\pi)`$) | 0.1472 | 0.9996 | $`\le 2381.6`$ | $`\ge 0.3468`$ |
| $`\mathrm{SU}(2)`$ | $`\mathbb{Z}^4`$ | un-gauged | $`d_{\mathrm{TV}}`$ | Exact $`S^3`$ Weyl $`L^1`$ ($`4 / (3\pi)`$) | 0.1308 | 0.9992 | $`\le 1316.8`$ | $`\ge 0.3470`$ |
| $`\mathrm{SU}(2)`$ | $`D_4`$ | 1D-axial | $`d_{\mathrm{TV}}`$ | Exact $`S^3`$ Weyl $`L^1`$ ($`4 / (3\pi)`$) | 0.1615 | 0.9996 | $`\le 2278.7`$ | $`\ge 0.3468`$ |
| $`\mathrm{SU}(3)`$ | $`D_4`$ | un-gauged | $`d_{\mathrm{TV}}`$ | Georgii oscillation $`tanh(3\beta / 4)`$ | 0.0834 | 0.9995 | $`\le 1987.4`$ | $`\ge 0.3463`$ |
| $`\mathrm{SU}(3)`$ | $`\mathbb{Z}^4`$ | un-gauged | $`d_{\mathrm{TV}}`$ | Georgii oscillation $`tanh(3\beta / 4)`$ | 0.0741 | 0.9993 | $`\le 1473.6`$ | $`\ge 0.3465`$ |
| $`\mathrm{SU}(3)`$ | $`D_4`$ | un-gauged | $`d_{\mathrm{TV}}`$ | Weingarten-Jensen tilted CS | 0.1608 | 0.9992 | $`\le 1202.3`$ | $`\ge 0.5078`$ |
| $`\mathrm{SU}(3)`$ | $`\mathbb{Z}^4`$ | un-gauged | $`d_{\mathrm{TV}}`$ | Weingarten-Jensen tilted CS | 0.1656 | 1.0000 | $`\le 28414.2`$ | $`\ge 0.4708`$ |
| $`\mathrm{SU}(3)`$ | $`D_4`$ | 1D-axial | $`d_{\mathrm{TV}}`$ | Weingarten-Jensen tilted CS | 0.1701 | 0.9999 | $`\le 7201.6`$ | $`\ge 0.5167`$ |
| $`\mathrm{SU}(2)`$ | $`D_4`$ | un-gauged | $`W_1`$ | Single-link $`c = \beta / 4`$ | 0.2499 | 0.9996 | $`\le 2500.0`$ | $`\ge 0.3468`$ |
| $`\mathrm{SU}(2)`$ | $`\mathbb{Z}^4`$ | un-gauged | $`W_1`$ | Single-link $`c = \beta / 4`$ | 0.2222 | 0.9999 | $`\le 10000.0`$ | $`\ge 0.3466`$ |
| $`\mathrm{SU}(2)`$ | $`D_4`$ | 1D-axial | $`W_1`$ | Single-link $`c = \beta / 4`$ | 0.2742 | 0.9997 | $`\le 2985.2`$ | $`\ge 0.3467`$ |

### 2C. Multi-Link Block Progression on $`D_4`$ Versus Certified $`B_{17}`$

Grouping links without Haar integration (such as the 12-link octahedron $`O_6`$ with internal degree 4 and external degree 12) satisfies exact Stein-Rosenberg equivalence and hits $`\rho = 1`$ at the exact single-link threshold (0.1249 for $`\mathrm{SU}(2)`$ TV CS). Pushing past single-link uniqueness requires exact Haar integration of internal 2-link triangular arms:

| Group | Metric | Block on $`D_4`$ (1D-Axial) | Internal Links | $`\beta_D`$ | $`\rho(\beta_D)`$ | $`m_D(\beta_D)`$ | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| $`\mathrm{SU}(2)`$ | $`d_{\mathrm{TV}}`$ | $`O_6`$ un-integrated Neumann | 12 | 0.1249 | 0.998934 | 0 | Stein-Rosenberg equivalence |
| $`\mathrm{SU}(2)`$ | $`d_{\mathrm{TV}}`$ | $`B_3`$ (1 integrated 2-link arm) | 2 | 0.1420 | 0.998488 | $`\ge 0.000756`$ | Certified zero-truncation |
| $`\mathrm{SU}(2)`$ | $`d_{\mathrm{TV}}`$ | $`B_5`$ (2 integrated arms, 4 links) | 4 | 0.1470 | 0.993670 | $`\ge 0.003175`$ | Certified zero-truncation |
| $`\mathrm{SU}(2)`$ | $`d_{\mathrm{TV}}`$ | $`B_9`$ (4 integrated arms, 8 links) | 8 | 0.1610 | 0.994377 | $`\ge 0.002819`$ | Certified zero-truncation |
| $`\mathrm{SU}(2)`$ | $`W_1`$ | $`B_3`$ (1 integrated 2-link arm) | 2 | 0.2800 | 0.999070 | $`\ge 0.000465`$ | Certified zero-truncation |
| $`\mathrm{SU}(2)`$ | $`W_1`$ | $`B_5`$ (2 integrated arms, 4 links) | 4 | 0.2860 | 0.998649 | $`\ge 0.000676`$ | Certified zero-truncation |
| $`\mathrm{SU}(2)`$ | $`W_1`$ | $`B_9`$ (4 integrated arms, 8 links) | 8 | 0.2980 | 0.996296 | $`\ge 0.001855`$ | Certified zero-truncation |
| $`\mathrm{SU}(2)`$ | $`W_1`$ | $`B_{17}`$ coupled 8-arm star | 16 | 0.3170 | 0.999697 | $`\ge 0.000152`$ | Reference published certificate |
| $`\mathrm{SU}(3)`$ | $`d_{\mathrm{TV}}`$ | $`B_3`$ (1 arm, Parseval-bounded) | 2 | 0.1690 | 0.995913 | $`\ge 0.002048`$ | Parseval-bounded Weyl TV |
| $`\mathrm{SU}(3)`$ | $`d_{\mathrm{TV}}`$ | $`B_5`$ (2 arms, Parseval-bounded) | 4 | 0.1680 | 0.992364 | $`\ge 0.003833`$ | Parseval-bounded Weyl TV |
| $`\mathrm{SU}(3)`$ | $`d_{\mathrm{TV}}`$ | $`B_9`$ (4 arms, Parseval-bounded) | 8 | 0.1670 | 0.995583 | $`\ge 0.002213`$ | Parseval-bounded Weyl TV |
| $`\mathrm{SU}(3)`$ | $`W_1`$ | $`B_{17}`$ coupled 8-arm star | 16 | 0.6010 | 0.995414 | $`\ge 0.002298`$ | Reference published certificate |

For $`\mathrm{SU}(3)`$, retaining the exact $`K \ge 3`$ Parseval tail $`R_{\ge3}(\beta) R_{\ge3}(7\beta)^2`$ under the coarse $`\exp(4\beta)`$ TV density tilt causes multi-arm TV bounds to saturate near 0.169, demonstrating directly why the $`3.5\times`$ gain to $`\beta_D = 0.6010`$ in [certified-b17-yang-mills-and-witten-schrodinger.md](certified-b17-yang-mills-and-witten-schrodinger.md) requires $`W_1`$ Witten-Schrödinger spectral-gap bounds.

---

## Part 3: Non-Amenable $`\{3, 4, 3, 4\}`$ Breakdown of Two-Replica Swap Bounds

### 3A. Exact Boundary-to-Volume and Swap-Penalty Scaling

For an Ising ferromagnet at coupling $`J > 0`$, exchanging two replicas inside a finite ball $`B_R`$ leaves every interior and exterior edge unchanged and incurs a total energy penalty bounded by $`4 J |\partial_E B_R|`$. The per-site swap penalty $`4 J |\partial_E B_R| / |B_R|`$ controls boundary-condition sensitivity of the bulk free energy per site ($`|f_{B_R}^+ - f_{B_R}^{free}| \le J |\partial_E B_R| / |B_R|`$).

On Euclidean $`\mathbb{Z}^4`$ ($`|B_R| = (2 R^4 + 4 R^3 + 10 R^2 + 8 R + 3) / 3`$, verified by exact BFS through $`R = 5`$) and $`D_4`$ ($`|B_R| = (2 R^2 + 2 R + 1)^2`$, verified by exact BFS through $`R = 4`$), both vertex and edge boundary ratios decay as `O(1/R) -> 0`. On hyperbolic $`\{3, 4, 3, 4\}`$ (identical local degree 24 to $`D_4`$, girth 4 bipartite dual graph), the exact Steinberg recurrence $`s_{n+4} = 21 s_{n+3} - 51 s_{n+2} + 23 s_{n+1}`$ ($`\lambda = 18.278708`$) and exact bipartite edge identity $`e_R = 24 s_R - e_{R-1}`$ lock both ratios above strict positive constants for every $`R \ge 0`$.

| Radius $`R`$ | $`\mathbb{Z}^4`$ $`\vert \partial_V\vert / \vert B\vert`$ | $`\mathbb{Z}^4`$ $`\vert \partial_E\vert / \vert B\vert`$ | $`D_4`$ $`\vert \partial_V\vert / \vert B\vert`$ | $`D_4`$ $`\vert \partial_E\vert / \vert B\vert`$ | $`\{3,4,3,4\}`$ $`\vert \partial_V\vert / \vert B\vert`$ | $`\{3,4,3,4\}`$ $`\vert \partial_E\vert / \vert B\vert`$ | $`\{3,4,3,4\}`$ Swap $`4 \vert \partial_E\vert / \vert B\vert`$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 1.000000 | 8.000000 | 1.000000 | 24.000000 | 1.000000 | 24.000000 | 96.0000 |
| 1 | 0.888889 | 6.222222 | 0.960000 | 14.400000 | 0.960000 | 22.080000 | 88.3200 |
| 2 | 0.780488 | 4.878049 | 0.852071 | 9.230769 | 0.948025 | 21.604990 | 86.4200 |
| 3 | 0.682171 | 3.906977 | 0.729600 | 6.720000 | 0.945693 | 21.523315 | 86.0933 |
| 5 | 0.528634 | 2.713656 | 0.548240 | 4.327869 | 0.945298 | 21.510407 | 86.0416 |
| 10 | 0.325320 | 1.493601 | 0.329232 | 2.280543 | 0.945292 | 21.510207 | 86.0408 |
| 20 | 0.180591 | 0.776341 | 0.181201 | 1.170036 | 0.945292 | 21.510207 | 86.0408 |
| 100 | 0.039204 | 0.159169 | 0.039210 | 0.238800 | 0.945292 | 21.510207 | 86.0408 |

At $`R = 10`$, the per-site swap penalty on $`\{3, 4, 3, 4\}`$ exceeds $`D_4`$ by $`9.43\times`$ and $`\mathbb{Z}^4`$ by $`14.40\times`$. As `R -> ∞`, the Euclidean swap penalty vanishes while $`\{3, 4, 3, 4\}`$ converges to the nonzero floor $`24 (\lambda - 1) / (\lambda + 1) = 21.510207`$ ($`4 \times 21.510207 = 86.0408`$).

### 3B. Direct Thermodynamic Witness of Nonzero-Field Coexistence

On finite balls $`B_{20}`$ with branching $`b = 23`$ (24-regular Bethe upper envelope) and effective Steinberg branching $`b = \lambda = 18.278708`$, exact Ising recursion directly witnesses the breakdown of Euclidean swap continuity:

| Branching Model | $`\beta`$ | Field $`h`$ | $`\vert f^+ - f_{\mathrm{free}}\vert`$ | Swap Upper Bound | `m_free` | $`m^+`$ | $`m^-`$ | Jump $`\Delta m = m^+ - m^-`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Bethe ($`b = 23`$) | 0.025 | 0.00 | 6.0751 | 22.0000 | 0.0000 | 0.0000 | 0.0000 | 0.0000 |
| Bethe ($`b = 23`$) | 0.100 | 0.00 | 16.1009 | 22.0000 | 0.0000 | $`+0.9819`$ | $`-0.9819`$ | 1.9637 |
| Bethe ($`b = 23`$) | 0.100 | $`+0.10`$ | 17.0105 | 22.0000 | $`+0.9854`$ | $`+0.9854`$ | $`-0.9773`$ | 1.9627 |
| Steinberg ($`b = \lambda`$) | 0.100 | 0.00 | 11.5090 | 17.2787 | 0.0000 | $`+0.9474`$ | $`-0.9474`$ | 1.8947 |
| Steinberg ($`b = \lambda`$) | 0.100 | $`+0.10`$ | 12.3982 | 17.2787 | $`+0.9589`$ | $`+0.9589`$ | $`-0.9315`$ | 1.8903 |

In the disordered regime ($`\beta = 0.025 < \beta_u`$), boundary conditions still shift the total per-site free energy by an $`O(1)`$ amount (6.0751), yet the bulk origin state is unique ($`\Delta m = 0`$). Inside the intermediate non-unique phase ($`\beta = 0.100`$), wired-plus and wired-minus DLR Gibbs states coexist across a macroscopic nonzero external field window $`|h| < h_c`$ ($`h_c = 0.7497`$ on $`b = 23`$, $`h_c = 0.4119`$ on $`b = \lambda`$), sustaining boundary-driven magnetization jumps that are strictly forbidden on amenable Euclidean lattices ($`\mathbb{Z}^4`$, $`D_4`$).

---

## Scope and Open Boundaries

| Component | Deterministically Verified Here | Explicit Open Boundary |
| --- | --- | --- |
| Free-fermion shift variance & Widom isotropy | Exact $`O(k_F^4)`$ Widom suppression on $`D_4`$ ($`778.6\times`$ at $`k_F = 0.4`$), $`3.51\times`$ Voronoi 24-cell suppression, exact persistence of rational-normal slab jumps (15% to 17%), and $`1.35\times`$ small-radius spherical ball shell-clustering variance on $`D_4`$ | Asymptotic large-$`R`$ (`R -> ∞`) Gauss-sphere variance exponents on $`D_4`$ versus $`\mathbb{Z}^4`$ and interacting many-body entanglement spectra go beyond the finite-region free-fermion tests here |
| 4D $`D_4`$ DLR Gibbs Dobrushin uniqueness | Rigorous single-link TV and $`W_1`$ uniqueness certificates, exact $`\mathrm{SU}(2)`$ Bessel and $`\mathrm{SU}(3)`$ 2D Weyl integrations, Stein-Rosenberg $`O_6`$ verification, and multi-arm $`B_3`$/$`B_5`$/$`B_9`$ progression compared to published $`B_{17}`$ (0.317 / 0.601) | Intermediate crossover windows $`[0.317, 18.563]`$ ($`\mathrm{SU}(2)`$) and $`[0.601, 49.500]`$ ($`\mathrm{SU}(3)`$) and the continuum Yang-Mills mass gap remain open |
| Non-amenable $`\{3, 4, 3, 4\}`$ swap breakdown | Exact `BigInt` Steinberg growth and bipartite edge-boundary floor ($`\ge 21.5102`$), BFS-verified $`O(1/R)`$ Euclidean decay on $`\mathbb{Z}^4`$ and $`D_4`$, and exact tree-branching nonzero-field coexistence witnesses | Exact critical coexistence field $`h_c(\beta)`$ on the full infinite 4-cycle graph $`\{3, 4, 3, 4\}`$ (including loop corrections beyond $`b = \lambda`$ tree recursion) requires infinite-volume hyperbolic polymer expansions or exact hyperbolic Monte Carlo |
