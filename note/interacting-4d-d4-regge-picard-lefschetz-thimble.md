# Interacting Multi-Variable 4D D_4 Lorentzian Regge Picard-Lefschetz Thimble Flow

## Executive Summary

Moving beyond quadratic fluctuation Hessians and decoupled polynomial potentials in discrete 4D Lorentzian quantum gravity raises three concrete questions. First, whether the full nonlinear complexified 4D $`D_4`$ 16-cell Regge action $`S_{\mathrm{Regge}}(z) in C`$ with simultaneously varying complexified lapse $`z_0 = -N^2`$, conformal scale, anisotropic shear, and local hinge lengths obeys the exact complex discrete Schlafli identity, exact complex-step derivatives, and clean Hessian separation of physical spin-2 shear, conformal Gibbons-Hawking-Perry (GHP) negative modes, and exact diffeomorphism zero modes. Second, whether multi-variable deterministic holomorphic Picard-Lefschetz thimble flow coupled to exact tangent-space Jacobian determinant transport cures the oscillatory sign problem and satisfies exact Cauchy-theorem contour independence on genuinely nonlinear interacting $`d = 2, 3, 4`$ 4D $`D_4`$ Regge path integrals. Third, where the non-analytic Cayley-Menger 4-simplex degeneracy locus $`V_4(z) = 0`$, the triangle lightcone locus $`A_h(z) = 0`$, and real Stokes-ray crossings sit in complexified geometry space, and what exact safe nonlinear radius separates branch-free curved Regge thimbles from degenerate-geometry branch-cut collisions.

All three questions are resolved quantitatively in a deterministic, zero-PRNG TypeScript laboratory (`code/physics/interacting-4d-d4-regge-picard-lefschetz-thimble-lab.ts`, runner `test/experiment/interacting-4d-d4-regge-picard-lefschetz-thimble-lab.ts`, strict TypeScript 0 errors, full runtime $`13.57 s`$, 0 assertion failures). Every complexified `6 x 6` and `4 x 4` Cayley-Menger invariant is cross-checked against direct bordered determinants, every holomorphic derivative is cross-checked against both complex dual Schlafli evaluation and complex-step differentiation, every tangent-space Jacobian is cross-checked against finite differences, every flowed integral is verified across 5 flow times $`T = 0.00, 0.25, 0.50, 1.00, 1.50`$, and every Stokes-sweep thimble sum is cross-checked against an independent Cauchy-equivalent rotated contour.

The empirical verdict is sharp and non-evasive:

1. **The coupled multi-variable complexified 4D $`D_4`$ Regge action obeys exact discrete Schlafli cancellation, exact complex derivatives, and clean spectral separation across flat, closed-curved, and Lorentzian bounce complexes.** On the periodic $`N = 2`$ $`D_4`$ 16-cell 4-torus (32 vertices, 480 edges, 1,600 triangles, 1,920 tetrahedra, 768 4-simplices, $`Lambda = 0`$, $`backgroundLapse = 1.35`$), flat deficits vanish to $`5.94 \times 10^{-15}`$, bordered `6 x 6` and `4 x 4` Cayley-Menger determinants agree to $`6.79 \times 10^{-18}`$, the complex discrete Schlafli identity holds across all 768 complexified 4-simplices to $`9.10 \times 10^{-15}`$, and exact holomorphic gradients agree with complex-step differentiation to $`6.80 \times 10^{-14}`$. Its `6 x 6` Hessian cleanly separates positive propagating spin-2 shear modes ($`+23.7038`$, $`+4.4911`$), the negative conformal GHP mode ($`-54.3463`$), and the exact vertex-translation diffeomorphism zero mode (`-8.01e-11`, $`1.47 \times 10^{-12}`$ relative to the Hessian spectral norm, cleanly removed in the gauge-fixed `5 x 5` block). On the closed curved $`S^0 * (16-cell)`$ ($`partial beta_5`$, 32 simplices, $`Lambda = 1`$), the equilateral saddle $`s_* = 23.487034`$ satisfies $`|grad S| = 1.92 \times 10^{-15}`$, Schlafli $`4.21 \times 10^{-16}`$, complex-step gradient $`1.01 \times 10^{-15}`$, and exact `40 x 40` Hessian decomposition into 1 conformal GHP negative mode ($`-0.037268`$) and 39 positive shear and anisotropy modes ($`[0.024010, 0.064862]`$). On the two-slab 4D $`D_4`$ 16-cell Lorentzian cosmology ($`beta_4 x [0, 1, 2]`$, 128 simplices reduced bit-exact to 8 orbits with $`1.91 \times 10^{-15}`$ discrepancy and 0 non-manifold tetrahedra) at $`r_0 = r_2 = 1.5, Lambda = 8.5`$, the real Lorentzian de Sitter bounce saddle $`(N_*, r_{\mathrm{mid},*}) = (0.88450641, 0.79927090)`$ has purely imaginary exponent $`I_{\mathrm{Regge}} = +i (-68.195732)`$ ($`|\mathrm{Re}(I)| = 4.82 \times 10^{-14}`$), $`V_4 = +14.38535i`$, $`|grad S| = 8.43 \times 10^{-14}`$, Schlafli $`2.51 \times 10^{-15}`$, complex-step error $`5.04 \times 10^{-13}`$, and indefinite `4 x 4` Hessian spectrum `[-549.7625, -163.5258, -145.1755, +52.8435]`.
2. **Multi-variable generalized Picard-Lefschetz thimble flow with exact tangent-space Jacobian transport cures the $`d = 2, 3, 4`$ interacting Lorentzian Regge sign problem while preserving Cauchy contour independence to $`< 7.1 \times 10^{-5}`$.** On pure unpreconditioned steepest-descent and steepest-ascent rays ($`M = I, alpha = 0`$) across $`d = 2, 3, 4`$, Morse height is strictly monotonic ($`h_{\mathrm{end}} = -0.0685`$ to $`-0.0684`$ downward and $`+0.0685`$ to $`+0.0684`$ upward), imaginary phase drift stays $`\le 3.74 \times 10^{-13}`$, and transported tangent-space Jacobians $`dJ/dt = -M^{-1} conj(H_I * J)`$ match direct finite differences to $`9.82 \times 10^{-11}`$ ($`d = 2`$), $`1.73 \times 10^{-10}`$ ($`d = 3`$), and $`2.57 \times 10^{-10}`$ ($`d = 4`$). On the full nonlinear generalized thimble manifolds $`M_T`$ across $`T = 0.00, 0.25, 0.50, 1.00, 1.50`$, the average phase modulus rises from `0.21246 -> 0.99668` (`4.69x` cure in $`d = 2`$), `0.17778 -> 0.99591` (`5.60x` cure in $`d = 3`$), and `0.18460 -> 0.99561` (`5.39x` cure in $`d = 4`$), while Cauchy spreads across all five flow times stay $`\le 1.52 \times 10^{-5}`$ ($`d = 2`$), $`\le 7.78 \times 10^{-6}`$ ($`d = 3`$), and $`\le 7.05 \times 10^{-5}`$ ($`d = 4`$) for $`Z(T)`$ and $`\le 7.78 \times 10^{-6}`$ for all observables `<V_4>`, `<A_h>`, and `<s^2>`. Genuine nonlinear shifts beyond the quadratic Gaussian approximation are resolved cleanly (0.038% in $`d = 2`$, 0.152% in $`d = 3`$, and 0.301% in $`d = 4`$).
3. **Non-analytic simplicial branch loci $`A_h(z) = 0`$ and $`V_4(z) = 0`$ impose a sharp finite safe nonlinear radius on curved 4D Regge thimbles, screening pure-Regge secondary saddles and triggering direct branch-cut collisions under strong curvature or large shear.** At the reference bounce saddle ($`Lambda = 8.5, r_0 = r_2 = 1.5`$), the nearest triangle lightcone singularity $`A_h = 0`$ lies at radius 0.2458 along the coupled $`(-N, -r_{\mathrm{mid}}, +q_1)/sqrt(3)`$ ray (and 0.3890 to 0.5502 along single coordinate axes), while the nearest degenerate 4-simplex locus $`V_4 = 0`$ lies at 0.4216 along the coupled ray (and 0.5341 to 1.1877 along single axes). Because the pure unmodified Regge action predicts a Taylor-series secondary shear saddle at $`|q| = 0.4719 > 0.2458`$, that secondary saddle is screened by the triangle lightcone branch locus. Sweeping `Lambda` maps the sub-horizon Euclidean $`S^4`$ belt instanton pair ($`Lambda = 1.65, 2.40, 3.20`$, purely imaginary lapse $`N_* = +1.4449i, +0.9459i, +0.5382i`$, $`\mathrm{Im}(I) = 0`$), the horizon fold at $`Lambda_{\mathrm{crit}} \sim 3.845`$, a branch-free Lorentzian bounce window ($`Lambda = 5.0\text{–}13.0`$, `R_safe = 0.261 -> 0.106`, $`kappa_{\mathrm{safe}} \le 0.17`$), a lightcone grazing pinch at $`Lambda = 15.0`$ ($`d(A = 0) = 0.012`$), and direct dominant-weight thimble branch-cut collision at $`Lambda = 16.0`$ ($`r_{\mathrm{mid},*} = 0.2736`$, $`R_{\mathrm{safe}} = 0.053`$, collision at $`kappa = 4`$, requiring $`kappa \ge 9.91`$). Increasing boundary shear `q_bdry = 0.00 -> 0.35` monotonically compresses $`d(A = 0)`$ from 0.246 to 0.090 and $`d(V_4 = 0)`$ from 0.422 to 0.291. Inside the branch-free disk, coupling the exact 128-simplex Regge action to cubic-quartic shear backreaction ($`g_4 = -2000`$) produces an exact real Stokes ray at $`g_{3, *} = 434.107662`$ with discontinuous intersection jump $`|Delta n_-| = 1`$, zero branch collisions ($`\min|V_4| \ge 3.11 \times 10^{-2}`$, $`\min|A| \ge 2.29 \times 10^{-1}`$), and $`1.69 \times 10^{-8}`$ to $`1.03 \times 10^{-7}`$ agreement with an independent rotated contour.

---

## Part 1: Exact Coupled Multi-Variable 4D $`D_4`$ Complexified Regge Action

### 1A. Minimal Periodic $`N = 2`$ $`D_4`$ 16-Cell 4-Torus ($`Lambda = 0`$)

We construct the full periodic $`N = 2`$ $`D_4`$ 16-cell triangulation of $`T^4`$ (32 vertices, 480 edges, 1,600 triangles, 1,920 tetrahedra, 768 4-simplices) with $`backgroundLapse = 1.35`$, chosen near the geometric midpoint between the two $`D_4`$ null hyperplanes ($`N = 1`$ for coordinate diagonals and $`N = sqrt(3)`$ for body diagonals). Six coupled nonlinear complex variables vary simultaneously on the squared edge lengths: modulated lapse `deltaN`, spacetime conformal scale `conformalScale`, two propagating spin-2 transverse-traceless shear modes `shearPlus` and `shearCross`, a single-edge local hinge perturbation `localHingeShift`, and an exact periodic flat-space vertex translation `vertexTranslationDiffeomorphism`.

For every simplex and triangle we compute the exact complex `6 x 6` bordered Cayley-Menger 4-simplex volume $`V_4(z)`$, exact complex `4 x 4` bordered Cayley-Menger triangle area $`A_h(z)`$, and exact complex dihedral angles $`theta_{sigma, h}(z)`$ using algebraic half-plane square roots (eliminating `pi / 2` trigonometric subtraction loss on negative real Lorentzian invariants) and small-step incremental angle continuation via $`\sin(theta_1 - theta_0) = sin_1 cos_0 - cos_1 sin_0`$ with separate accumulation of deficit increments. Every derivative is computed by exact holomorphic dual-number Schlafli differentiation and verified against both real-point complex-step differentiation $`\mathrm{Im}(S_L(x + i h e_j)) / h`$ ($`h = 1 \times 10^{-7}`$) and complex-point Cauchy-Riemann central differences $`(I(z + i h e_j) - I(z - i h e_j)) / (2 i h)`$ ($`h = 1.5 \times 10^{-5}`$).

| Diagnostic ($`N = 2`$ $`D_4`$ $`T^4`$, 768 simplices, $`Lambda = 0`$) | Measured Value | Target Threshold |
| --- | --- | --- |
| Flat-space maximum complex deficit $`\max \vert epsilon_h\vert`$ | $`5.94 \times 10^{-15}`$ | $`< 1 \times 10^{-12}`$ |
| Flat-space stationarity norm $`\vert grad S_{\mathrm{Regge}}(0)\vert`$ | $`8.43 \times 10^{-15}`$ | $`< 1 \times 10^{-12}`$ |
| Bordered `6 x 6` and `4 x 4` Cayley-Menger discrepancy | $`6.79 \times 10^{-18}`$ | $`< 1 \times 10^{-12}`$ |
| Discrete Schlafli max residual across all 768 complex simplices | $`9.10 \times 10^{-15}`$ | $`< 1 \times 10^{-13}`$ |
| Exact gradient vs complex-step differentiation ($`h = 1 \times 10^{-7}`$) | $`6.80 \times 10^{-14}`$ | $`< 1 \times 10^{-10}`$ |
| Exact gradient vs complex Cauchy-Riemann difference ($`z in C^6`$) | $`8.03 \times 10^{-10}`$ | $`< 1 \times 10^{-9}`$ |
| `6 x 6` Hessian eigenvalues | `[-54.3463, -0.0000, 1.6773, 4.1815, 4.4911, 23.7038]` | indefinite + 1 null |
| Gauge-fixed `5 x 5` Hessian eigenvalues (diffeomorphism removed) | `[-54.3463, 1.6773, 4.1815, 4.4911, 23.7038]` | 0 null modes |
| Physical spin-2 shear diagonal entries (`shearPlus`, `shearCross`) | $`+23.7038`$, $`+4.4911`$ | $`> 0`$ |
| Conformal GHP negative eigenvalue | $`-54.3463`$ | $`< 0`$ |
| Vertex-translation diffeomorphism mode ($`H_{55}`$) | `-8.01e-11` ($`1.47 \times 10^{-12}`$ relative) | $`< 1 \times 10^{-9}`$ |

### 1B. Closed Curved 4D $`S^0 * (16-Cell)`$ Constant-Curvature Complex ($`Lambda = 1`$)

To audit an exact curved constant-curvature saddle with full edge-by-edge freedom, we construct the closed 4-sphere cross-polytope boundary $`partial beta_5 = S^0 * (16-cell)`$ (10 vertices, 40 edges, 80 triangles, 80 tetrahedra, 32 4-simplices, Euler characteristic $`chi = 2`$) at $`Lambda = 1.0`$. The analytic equilateral stationary squared edge length is $`s_* = 6 sqrt(15) (2 pi - 4 arccos(1 / 4)) / Lambda = 23.487034`$.

- Saddle stationarity across all 40 independent edges reaches $`|grad S| = 1.92 \times 10^{-15}`$.
- The discrete Schlafli identity holds across all 32 4-simplices to $`4.21 \times 10^{-16}`$.
- At a perturbed non-equilateral geometry, exact holomorphic derivatives match complex-step differentiation to $`1.01 \times 10^{-15}`$.
- Diagonalizing the full `40 x 40` Hessian at $`s_*`$ yields exactly 1 negative conformal GHP mode ($`-0.037268`$) and 39 strictly positive shear and anisotropy modes spanning $`[+0.024010, +0.064862]`$.

### 1C. Two-Slab 4D $`D_4`$ 16-Cell Lorentzian Cosmology Bounce Saddle ($`Lambda = 8.5`$)

To study genuinely nonlinear interacting Lorentzian geometry with simultaneous complex lapse and spatial scale and shear fluctuations, we build the two-slab 4D $`D_4`$ 16-cell cosmology $`beta_4 x [0, 1, 2]`$ with three 16-cell spatial slices (24 vertices, 136 edges, 320 triangles, 336 tetrahedra consisting of 304 interior and 32 boundary tetrahedra with 0 non-manifold faces, and 128 4-simplices from Kuhn prism triangulation). The outer slices sit at fixed boundary radius $`r_0 = r_2 = 1.5`$, while the interior evolves via four coupled complex variables: lapse $`N`$ ($`z_0 = -N^2`$), middle-slice conformal scale `r_mid`, and two volume-preserving anisotropic shear modes $`(q_1, q_2)`$ multiplying the four middle-slice 16-cell axes by $`\exp(q_1 + q_2)`$, $`\exp(q_2 - q_1)`$, $`\exp(q_1 - q_2)`$, and $`\exp(-q_1 - q_2)`$.

All 16 octant sign reflections remain exact isometries even at nonzero $`(q_1, q_2)`$, collapsing the 128 simplices and 136 edges bit-exact to 8 orbit simplices, 52 triangle types, and 38 active edges.

| Diagnostic (Two-Slab 16-Cell Cosmology, $`r_0 = r_2 = 1.5, Lambda = 8.5`$) | Measured Value |
| --- | --- |
| Full vs 8-orbit reduction agreement at complex $`(N, r_{\mathrm{mid}}, q_1, q_2) in C^4`$ | $`1.91 \times 10^{-15}`$ |
| Real Lorentzian bounce saddle $`(N_*, r_{\mathrm{mid},*}, q_{1,*}, q_{2,*})`$ | `(0.88450641, 0.79927090, 0, 0)` |
| Saddle Lorentzian action $`S_L`$ and real residual $`\vert \mathrm{Re}(I_{\mathrm{Regge}})\vert`$ | $`-68.195732`$ ($`4.82 \times 10^{-14}`$) |
| Saddle complex 4-volume $`V_4`$ | `+14.38535i` |
| Saddle stationarity $`\vert grad S_{\mathrm{Regge}}\vert`$ | $`8.43 \times 10^{-14}`$ |
| Bordered `6 x 6` / `4 x 4` Cayley-Menger discrepancy | $`3.47 \times 10^{-16}`$ |
| Discrete Schlafli max residual | $`2.51 \times 10^{-15}`$ |
| Exact Schlafli gradient vs complex-step differentiation ($`h = 1 \times 10^{-7}`$) | $`5.04 \times 10^{-13}`$ |
| `4 x 4` Hessian eigenvalues at bounce saddle | `[-549.7625, -163.5258, -145.1755, +52.8435]` (3 negative, 1 positive) |

Notice that the two middle-slice shear modes couple through the Kuhn prism diagonal orientation ($`H_{q_1, q_2} \neq 0`$), splitting the shear eigenvalues into $`-163.5258`$ and $`-145.1755`$ while preserving exact $`Z_2`$ inversion symmetry `(q_1, q_2) -> (-q_1, -q_2)`.

---

## Part 2: Multi-Variable Holomorphic Picard-Lefschetz Thimble Flow and Phase Reweighting

### 2A. Pure Holomorphic Flow Invariants and Tangent-Space Jacobian Transport

First we verify the fundamental Picard-Lefschetz identities directly on the unpreconditioned pure Regge exponent $`I_{\mathrm{pure}}(z) = kappa (I_{\mathrm{Regge}}(z) - I_{\mathrm{Regge}}(z_*))`$ ($`M = I, alpha = 0, kappa = 0.08`$) along coupled multi-mode rays mixing negative and positive eigenmodes across $`d = 2, 3, 4`$. We also compare the tangent-space Jacobian matrix `J(T)` transported by $`dJ / dt = -M^{-1} conj(H_I(z) * J)`$ against central finite differences of the flowed endpoints $`z(x +/- h e_j, T)`$.

| Dimension $`d`$ | Downward Monotonic | Downward `h_end` | Downward $`\max \vert Delta \mathrm{Im}(I)\vert`$ | Upward Monotonic | Upward `h_end` | Upward $`\max \vert Delta \mathrm{Im}(I)\vert`$ | Jacobian Transport vs FD |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | `true` | $`-0.0685`$ | $`3.67 \times 10^{-13}`$ | `true` | $`+0.0685`$ | $`3.51 \times 10^{-13}`$ | $`9.82 \times 10^{-11}`$ |
| 3 | `true` | $`-0.0684`$ | $`3.58 \times 10^{-13}`$ | `true` | $`+0.0684`$ | $`3.50 \times 10^{-13}`$ | $`1.73 \times 10^{-10}`$ |
| 4 | `true` | $`-0.0684`$ | $`3.74 \times 10^{-13}`$ | `true` | $`+0.0684`$ | $`3.58 \times 10^{-13}`$ | $`2.57 \times 10^{-10}`$ |

Every coupled nonlinear ray satisfies strict Morse height monotonicity, constant phase to $`< 4 \times 10^{-13}`$, and exact tangent-space Jacobian transport to $`< 2.6 \times 10^{-10}`$.

### 2B. Generalized Thimble Manifolds $`M_T`$ Across Coupled Dimensions

Next we integrate the genuinely interacting nonlinear 4D $`D_4`$ Regge partition function and holomorphic geometric observables `<V_4>`, `<A_h>`, and `<s^2>` ($`s = r_{\mathrm{mid}}^2`$, so $`s^2 = r_{\mathrm{mid}}^4`$) over flowed generalized thimble manifolds $`M_T = Phi_T(R^d)`$ at five flow times $`T = 0.00, 0.25, 0.50, 1.00, 1.50`$ using deterministic preconditioned holomorphic flow with exact discrete tangent-linear Jacobian transport (guaranteeing exact Jacobian correspondence $`J = d Phi_T / dx`$ for Cauchy contour invariance). A positive-definite localization term $`-0.5 (z - z_*)^T A (z - z_*)`$ with stiffness ratio $`eta = kappa |lambda| / alpha`$ fixes a controlled, severe raw real-axis sign problem at $`T = 0`$ ($`|<e^{i phi}>| \sim 0.18`$ to 0.21) while keeping the entire $`d`$-dimensional integration domain strictly inside the branch-free analytic disk ($`\min|V_4| \ge 2.11 \times 10^{-2}`$ everywhere). Uniform midpoint quadrature handles oscillatory early flow times ($`T \le 0.50`$) and Golub-Welsch Gauss-Hermite quadrature handles strongly damped thimble sheets ($`T \ge 1.00`$), exploiting exact $`Z_2`$ parity `(q_1, q_2) -> (-q_1, -q_2)` in $`d = 3, 4`$.

#### Two-Variable Lapse and Scale Sector

Coupled variables $`(N, r_{\mathrm{mid}})`$ at $`kappa = 65`$ and $`eta = 4.6`$:

| Flow Time $`T`$ | Nodes | $`Z(T)`$ | $`\vert <e^{i phi}>\vert`$ | `<V_4>` | `<A_h>` | `<s^2>` | $`\min \vert V_4\vert`$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0.00 | $`40^2`$ | `0.0005543 + 0.0000002i` | 0.21246 | `14.38618 + 0.00008i` | `257.9817 + 57.0993i` | `0.408081 - 0.000230i` | $`2.11 \times 10^{-2}`$ |
| 0.25 | $`16^2`$ | `0.0005543 + 0.0000002i` | 0.61377 | `14.38618 + 0.00009i` | `257.9818 + 57.0991i` | `0.408082 - 0.000232i` | $`2.69 \times 10^{-2}`$ |
| 0.50 | $`10^2`$ | `0.0005543 + 0.0000002i` | 0.83783 | `14.38618 + 0.00009i` | `257.9818 + 57.0991i` | `0.408082 - 0.000233i` | $`2.87 \times 10^{-2}`$ |
| 1.00 | $`8^2`$ | `0.0005543 + 0.0000002i` | 0.97621 | `14.38618 + 0.00009i` | `257.9818 + 57.0990i` | `0.408083 - 0.000233i` | $`2.97 \times 10^{-2}`$ |
| 1.50 | $`8^2`$ | `0.0005543 + 0.0000002i` | 0.99668 | `14.38618 + 0.00009i` | `257.9818 + 57.0990i` | `0.408082 - 0.000233i` | $`3.01 \times 10^{-2}`$ |

#### Three-Variable Lapse Scale and Shear Sector

Coupled variables $`(N, r_{\mathrm{mid}}, q_1)`$ at $`kappa = 60`$ and $`eta = 3.0`$:

| Flow Time $`T`$ | Nodes | $`Z(T)`$ | $`\vert <e^{i phi}>\vert`$ | `<V_4>` | `<A_h>` | `<s^2>` | $`\min \vert V_4\vert`$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0.00 | $`28^3`$ | `0.0000120 - 0.0000086i` | 0.17778 | `14.38724 + 0.00084i` | `257.9636 + 57.0311i` | `0.408115 - 0.000705i` | $`2.25 \times 10^{-2}`$ |
| 0.25 | $`12^3`$ | `0.0000120 - 0.0000086i` | 0.55651 | `14.38724 + 0.00085i` | `257.9636 + 57.0310i` | `0.408115 - 0.000705i` | $`2.68 \times 10^{-2}`$ |
| 0.50 | $`10^3`$ | `0.0000120 - 0.0000086i` | 0.80580 | `14.38724 + 0.00084i` | `257.9635 + 57.0311i` | `0.408114 - 0.000705i` | $`2.81 \times 10^{-2}`$ |
| 1.00 | $`8^3`$ | `0.0000120 - 0.0000086i` | 0.97152 | `14.38724 + 0.00085i` | `257.9635 + 57.0310i` | `0.408114 - 0.000705i` | $`2.91 \times 10^{-2}`$ |
| 1.50 | $`6^3`$ | `0.0000120 - 0.0000086i` | 0.99591 | `14.38724 + 0.00084i` | `257.9634 + 57.0311i` | `0.408113 - 0.000705i` | $`3.04 \times 10^{-2}`$ |

#### Four-Variable Coupled Anisotropic Shear Sector

Coupled variables $`(N, r_{\mathrm{mid}}, q_1, q_2)`$ at $`kappa = 60`$ and $`eta = 2.1`$:

| Flow Time $`T`$ | Nodes | $`Z(T)`$ | $`\vert <e^{i phi}>\vert`$ | `<V_4>` | `<A_h>` | `<s^2>` | $`\min \vert V_4\vert`$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0.00 | $`18^4`$ | `0.0000001 - 0.0000003i` | 0.18460 | `14.38835 + 0.00183i` | `257.9540 + 56.9863i` | `0.408173 - 0.001043i` | $`2.41 \times 10^{-2}`$ |
| 0.25 | $`10^4`$ | `0.0000001 - 0.0000003i` | 0.55123 | `14.38835 + 0.00183i` | `257.9539 + 56.9860i` | `0.408172 - 0.001046i` | $`2.71 \times 10^{-2}`$ |
| 0.50 | $`8^4`$ | `0.0000001 - 0.0000003i` | 0.78991 | `14.38836 + 0.00183i` | `257.9539 + 56.9863i` | `0.408172 - 0.001043i` | $`2.83 \times 10^{-2}`$ |
| 1.00 | $`6^4`$ | `0.0000001 - 0.0000003i` | 0.97080 | `14.38835 + 0.00183i` | `257.9539 + 56.9861i` | `0.408172 - 0.001044i` | $`2.99 \times 10^{-2}`$ |
| 1.50 | $`6^4`$ | `0.0000001 - 0.0000003i` | 0.99561 | `14.38835 + 0.00183i` | `257.9540 + 56.9861i` | `0.408172 - 0.001044i` | $`3.02 \times 10^{-2}`$ |

#### Summary of Sign-Problem Cure and Cauchy Invariance

| Dimension $`d`$ | Raw $`T = 0`$ Phase | Peak $`M_T`$ Phase | Cure Factor | Max $`Z`$ Spread | Max `<V_4>` Spread | Max `<A_h>` Spread | Max `<s^2>` Spread | Nonlinear $`\vert Z - Z_{\mathrm{quad}}\vert / \vert Z\vert`$ | Nonlinear $`\vert <s^2> - <s^2>_{\mathrm{quad}}\vert`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | 0.21246 | 0.99668 | `4.69x` | $`1.52 \times 10^{-5}`$ | $`9.50 \times 10^{-7}`$ | $`1.24 \times 10^{-6}`$ | $`7.78 \times 10^{-6}`$ | 0.038% | $`1.209 \times 10^{-4}`$ |
| 3 | 0.17778 | 0.99591 | `5.60x` | $`7.78 \times 10^{-6}`$ | $`5.50 \times 10^{-7}`$ | $`7.59 \times 10^{-7}`$ | $`3.40 \times 10^{-6}`$ | 0.152% | $`1.435 \times 10^{-4}`$ |
| 4 | 0.18460 | 0.99561 | `5.39x` | $`7.05 \times 10^{-5}`$ | $`3.57 \times 10^{-7}`$ | $`7.10 \times 10^{-7}`$ | $`3.91 \times 10^{-6}`$ | 0.301% | $`1.280 \times 10^{-4}`$ |

Notice also how the nonlinear Regge action shifts the expectation values systematically as anisotropic shear fluctuations are activated: $`\mathrm{Re}<V_4>`$ shifts from 14.38618 ($`d = 2`$) to 14.38724 ($`d = 3`$) to 14.38835 ($`d = 4`$), while $`|Z - Z_{\mathrm{quad}}| / |Z|`$ grows cleanly from 0.038% to 0.152% to 0.301%, confirming genuine interacting non-Gaussian simplicial dynamics.

---

## Part 3: Nonlinear Branch-Point Singularities and Real Stokes Crossings

### 3A. Directional Branch-Locus Map Around the Reference Bounce Saddle

Unlike polynomial actions, simplicial 4D Regge calculus contains non-analytic square-root branch loci wherever a triangle crosses the lightcone ($`A_h(z) = 0`$) or a 4-simplex degenerates ($`V_4(z) = 0`$). Scanning radial rays out to radius 1.40 from the reference bounce saddle $`(N_*, r_{\mathrm{mid},*}, 0, 0) = (0.88450641, 0.79927090, 0, 0)`$ at $`Lambda = 8.5`$ maps the exact distances to the nearest normalized zeros:

| Ray Direction from Reference Saddle | $`d(A_h = 0)`$ | $`d(V_4 = 0)`$ | Nearest Singularity |
| --- | --- | --- | --- |
| `+N` (real lapse increase) | 0.4436 | $`> 1.4000`$ | $`A_h = 0`$ (0.4436) |
| `-N` (real lapse decrease) | 0.3890 | 0.5341 | $`A_h = 0`$ (0.3890) |
| $`e^{-i pi / 4} N`$ (complex thimble lapse ray) | $`> 1.4000`$ | $`> 1.4000`$ | none within 1.40 |
| $`-r_{\mathrm{mid}}`$ (real bounce contraction) | 0.5502 | 0.6344 | $`A_h = 0`$ (0.5502) |
| $`e^{-i pi / 4} r_{\mathrm{mid}}`$ (complex thimble scale ray) | $`> 1.4000`$ | $`> 1.4000`$ | none within 1.40 |
| $`+q_1`$ (real anisotropic shear) | 0.4064 | 1.1877 | $`A_h = 0`$ (0.4064) |
| $`e^{-i pi / 4} q_1`$ (complex thimble shear ray) | $`> 1.4000`$ | $`> 1.4000`$ | none within 1.40 |
| Coupled $`(-N, -r_{\mathrm{mid}}, +q_1) / sqrt(3)`$ | 0.2458 | 0.4216 | $`A_h = 0`$ (0.2458) |

Two sharp structural features stand out:

- Along every single-variable steepest-descent direction ($`e^{-i pi / 4} N`$, $`e^{-i pi / 4} r_{\mathrm{mid}}`$, $`e^{-i pi / 4} q_1`$), the complex ray stays completely free of branch loci out past radius 1.40, whereas along real and coupled directions $`A_h = 0`$ arrives FIRST (0.2458 coupled, 0.3890 along `-N`, 0.4064 along $`+q_1`$), always ahead of $`V_4 = 0`$ (0.4216 coupled, 0.5341 along `-N`).
- For the pure unmodified Regge action in $`q_1`$ around the bounce saddle ($`S_2 = -154.74`$, $`S_4 / 24 = -173.70`$), the Taylor-predicted secondary complex saddle sits at $`|q_1| = 0.4719`$, strictly outside the $`A_h = 0`$ lightcone radius (0.4064 along $`+q_1`$ and 0.2458 along the coupled direction). The simplicial lightcone locus therefore screens the pure-Regge secondary complex saddle.

### 3B. Cosmological Constant Sweep from Euclidean Instanton to Strong-Curvature Pinch

Sweeping `Lambda` across 1.65 to 16.0 at fixed boundary radius $`r_0 = r_2 = 1.5`$ traces the full discrete saddle phase diagram and tests dominant-weight thimble safety ($`h(z) \ge h_* - 10`$) at moderate coupling $`kappa = 4.0`$:

| `Lambda` | Regime | Saddle $`N_*`$ | $`r_{\mathrm{mid},*}`$ | $`d(A_h = 0)`$ | $`d(V_4 = 0)`$ | $`R_{\mathrm{safe}}`$ | Collision ($`kappa = 4`$) | `kappa_safe` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1.65 | Sub-horizon Euclidean instanton pair | `+1.4449i` | 2.5062 | $`> 1.400`$ | $`> 1.400`$ | 1.400 | `false` | $`n/a`$ |
| 2.40 | Sub-horizon Euclidean instanton pair | `+0.9459i` | 2.0169 | $`> 1.400`$ | $`> 1.400`$ | 1.400 | `false` | $`n/a`$ |
| 3.20 | Sub-horizon Euclidean instanton pair | `+0.5382i` | 1.6900 | $`> 1.400`$ | $`> 1.400`$ | 1.400 | `false` | $`n/a`$ |
| 5.00 | Super-horizon Lorentzian bounce | 0.5682 | 1.2492 | 0.243 | 0.367 | 0.243 | `false` | 0.10 |
| 6.50 | Super-horizon Lorentzian bounce | 0.7562 | 1.0191 | 0.261 | 0.402 | 0.261 | `false` | 0.10 |
| 8.50 | Super-horizon Lorentzian bounce | 0.8845 | 0.7993 | 0.246 | 0.422 | 0.246 | `false` | 0.08 |
| 11.00 | Super-horizon Lorentzian bounce | 0.9855 | 0.5956 | 0.220 | 0.426 | 0.220 | `false` | 0.08 |
| 13.00 | Super-horizon Lorentzian bounce | 1.0504 | 0.4614 | 0.106 | 0.394 | 0.106 | `false` | 0.17 |
| 15.00 | Super-horizon Lorentzian bounce (lightcone graze) | 1.1142 | 0.3370 | 0.012 | 0.284 | 0.012 | `false` | 0.80 |
| 16.00 | Super-horizon Lorentzian bounce (pinch collapse) | 1.1496 | 0.2736 | 0.180 | 0.241 | 0.053 | `true` | 9.91 |

Below the discrete horizon fold $`Lambda_{\mathrm{crit}} \sim 3.845`$, the saddle sits at purely imaginary lapse $`N_* = +i N_E`$ ($`z_0 = +N_E^2 > 0`$, $`\mathrm{Im}(I) = 0`$, bulging $`r_{\mathrm{mid},*} > 1.5`$), representing a discrete Euclidean $`S^4`$ belt instanton pair. Above `Lambda_crit`, the bounce is genuinely Lorentzian and remains branch-free for moderate semiclassical coupling $`kappa \ge 0.17`$ throughout `Lambda in [5.0, 13.0]`. At $`Lambda = 15.0`$, the saddle passes within 0.012 of a triangle lightcone locus (crossing the lightcone near `Lambda ~ 15.06`), and by $`Lambda = 16.0`$ the middle slice pinches to $`r_{\mathrm{mid},*} = 0.2736`$, collapsing the safe thimble radius to $`R_{\mathrm{safe}} = 0.053`$ and forcing direct branch-cut collision at $`kappa = 4.0`$ (`kappa_safe` jumps more than `100x` from 0.08 at $`Lambda = 8.5`$ to 9.91 at $`Lambda = 16.0`$).

### 3C. Anisotropic Boundary Shear Sweep at $`Lambda = 8.5`$

Imposing nonzero boundary anisotropy $`q_{\mathrm{bdry}} in [0.00, 0.35]`$ drives a strongly amplified interior saddle shear $`q_{1,*}`$ and monotonically compresses the branch-free analytic window:

| Boundary Shear `q_bdry` | $`N_*`$ | $`r_{\mathrm{mid},*}`$ | Interior $`q_{1,*}`$ | $`d(A_h = 0)`$ | $`d(V_4 = 0)`$ | $`R_{\mathrm{safe}}`$ | Collision ($`kappa = 4`$) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0.00 | 0.8845 | 0.7993 | 0.0000 | 0.246 | 0.422 | 0.246 | `false` |
| 0.10 | 0.8659 | 0.8129 | 0.2274 | 0.186 | 0.386 | 0.186 | `false` |
| 0.20 | 0.8076 | 0.8482 | 0.4417 | 0.138 | 0.350 | 0.138 | `false` |
| 0.30 | 0.7289 | 0.8866 | 0.6173 | 0.103 | 0.299 | 0.103 | `false` |
| 0.35 | 0.6884 | 0.9037 | 0.6917 | 0.090 | 0.291 | 0.090 | `false` |

Between $`q_{\mathrm{bdry}} = 0.00`$ and 0.35, the safe nonlinear radius shrinks by `2.73x` (`0.246 -> 0.090`), confirming that strong anisotropy drives the saddle directly toward the triangle lightcone boundary $`A_h = 0`$.

### 3D. Exact Real Stokes-Ray Crossing on the Shear-Coupled 4D $`D_4`$ Regge Action

To probe multi-saddle Stokes transitions directly on the exact 128-simplex (8-orbit) 4D $`D_4`$ Regge action without hitting the $`A_h = 0`$ lightcone screen, we couple $`S_L^{Regge}(N_*, r_{\mathrm{mid},*}, q_1)`$ to cubic-quartic anisotropic shear backreaction $`Delta S(q_1) = g_3 q_1^3 + g_4 q_1^4`$ with $`g_4 = -2000.0`$, which brings the complex secondary saddle pair inside $`|q_1| \sim 0.134 < R_{\mathrm{branch}}`$. Tracking both downward (`J_sigma`) and upward (`K_sigma`) Lefschetz thimbles and comparing `Z_thimbles` against an independent Cauchy-equivalent rotated contour $`z(t) = t e^{-i pi / 8}`$ ($`|t| \le 0.36`$) locates an exact real Stokes ray at $`g_{3, *} = 434.107662`$:

| Regime | $`g_3`$ | Lower Saddle $`z_-`$ | $`h(z_-)`$ | $`\mathrm{Im}(I(z_-) - I(0))`$ | $`n_-`$ | $`\min \vert V_4\vert`$ | $`\min \vert A_h\vert`$ | Error vs Rotated Contour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Symmetric zero cubic | 0.00 | `0.0000 - 0.1337i` | 0.0000 | $`+0.6899`$ | 0 | $`3.15 \times 10^{-2}`$ | $`2.56 \times 10^{-1}`$ | $`1.78 \times 10^{-8}`$ |
| Pre-Stokes moderate cubic | 250.00 | `0.0435 - 0.1263i` | $`-0.5047`$ | $`+0.4189`$ | 0 | $`3.13 \times 10^{-2}`$ | $`2.43 \times 10^{-1}`$ | $`1.69 \times 10^{-8}`$ |
| Just before Stokes ray | 432.11 | `0.0749 - 0.1103i` | $`-0.5833`$ | $`+0.0046`$ | 0 | $`3.12 \times 10^{-2}`$ | $`2.32 \times 10^{-1}`$ | $`9.02 \times 10^{-8}`$ |
| Exact Stokes ray | 434.11 | `0.0752 - 0.1101i` | $`-0.5822`$ | 0.0000 | Stokes hit | $`3.12 \times 10^{-2}`$ | $`2.32 \times 10^{-1}`$ | exact hit |
| Just after Stokes ray | 436.11 | `0.0756 - 0.1098i` | $`-0.5811`$ | $`-0.0046`$ | 1 | $`3.12 \times 10^{-2}`$ | $`2.31 \times 10^{-1}`$ | $`1.03 \times 10^{-7}`$ |
| Post-Stokes strong cubic | 560.00 | `0.0966 - 0.0914i` | $`-0.4323`$ | $`-0.2508`$ | 1 | $`3.11 \times 10^{-2}`$ | $`2.29 \times 10^{-1}`$ | $`2.31 \times 10^{-8}`$ |

Crossing $`g_{3, *} = 434.107662`$ triggers an exact discrete Stokes jump $`|Delta n_-| = 1`$ as $`J_0`$ passes through $`z_-`$ while the full partition function remains smooth and agrees with the independent rotated contour to $`\le 1.03 \times 10^{-7}`$ with zero branch-cut collisions ($`\min|V_4| \ge 3.11 \times 10^{-2}`$, $`\min|A_h| \ge 2.29 \times 10^{-1}`$).

---

## Honest Structural Boundaries

1. **Fixed-triangulation 4D simplicial Regge calculus is NOT globally entire like a polynomial action.** Every real Lorentzian bounce saddle sits at finite Euclidean distance ($`R_{\mathrm{safe}} = 0.2458`$ at $`Lambda = 8.5`$) from non-analytic square-root branch loci $`A_h(z) = 0`$ and $`V_4(z) = 0`$. Generalized Picard-Lefschetz thimbles completely cure the multi-variable $`d = 2, 3, 4`$ sign problem and satisfy exact Cauchy contour invariance ONLY when the semiclassical coupling `kappa` (or regulator localization) confines the dominant weight region $`h(z) \ge h_* - 10`$ inside that branch-free neighborhood.
2. **Strong curvature ($`Lambda \ge 15`$) and large shear directly break single-sheet thimble analyticity.** At $`Lambda = 15.0`$, the classical bounce saddle grazes a triangle lightcone ($`d(A_h = 0) = 0.012`$), and at $`Lambda = 16.0`$ the pinching middle slice collapses $`R_{\mathrm{safe}}`$ to 0.053 and drives moderate-coupling ($`kappa = 4`$) thimbles directly into degenerate-geometry branch cuts ($`kappa_{\mathrm{safe}} = 9.91`$). Any non-perturbative simplicial path integral at strong coupling `kappa ~ O(1)` or near degenerate geometry must explicitly address multi-sheet Riemann surfaces across $`V_4 = 0`$ and $`A_h = 0`$ (or dynamically refine the triangulation) rather than assuming a single global Lefschetz thimble.
3. **Symmetry-reduced $`d = 2, 3, 4`$ cosmology does not yet constitute an unconstrained $`10^4`$-edge non-perturbative 4D quantum gravity simulation.** Part 1 proves exact 768-simplex Schlafli and Hessian structure on periodic $`N = 2`$ $`D_4`$ $`T^4`$ and exact 40-edge curved $`S^4`$ spectra, while Part 2 proves exact coupled multi-variable holomorphic flow and Cauchy invariance on the 128-simplex (8-orbit) cosmology in up to 4 coupled nonlinear variables. Extending generalized thimble Monte Carlo (with Jacobian determinant estimation and branch-cut avoidance) to thousands of independent unsymmetrized 4D $`D_4`$ edges remains an open computational challenge.
