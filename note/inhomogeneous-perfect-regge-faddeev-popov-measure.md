# Inhomogeneous 4D D4 Perfect Regge Action and Discrete Faddeev-Popov Quantum Measure

**Source Lab:** [code/physics/inhomogeneous-perfect-regge-faddeev-popov-measure-lab.ts](../code/physics/inhomogeneous-perfect-regge-faddeev-popov-measure-lab.ts)
**Verification Runner:** [test/verify/inhomogeneous-perfect-regge-faddeev-popov-measure-lab.ts](../test/verify/inhomogeneous-perfect-regge-faddeev-popov-measure-lab.ts)
**Lean `4.35.0` Formalization:** [code/proof/Vibe/InhomogeneousPerfectReggeFaddeevPopovMeasure.lean](../code/proof/Vibe/InhomogeneousPerfectReggeFaddeevPopovMeasure.lean) (3 public headline theorems, zero custom axioms)
**Reproducibility:** 100% deterministic (zero pseudorandom generators), `19 / 19` fail-closed assertions passing in $`< 15 s`$

## Executive Summary

This laboratory tests finite-$`a_0`$ diffeomorphism invariance and a Gaussian-regulated Lorentzian path-integral measure on an inhomogeneous 4D $`D_4`$ Regge simplicial complex with movable interior vertices and independent physical curvature-bearing edges, paired with three machine-checked Lean `4.35.0` algebraic and analytic theorems. Every geometric invariant, derivative, Hessian block, barycenter-pinned dome Schur complement, discrete Faddeev-Popov determinant, and complexified Picard-Lefschetz thimble integral is evaluated deterministically from exact 4D Cayley-Menger determinants, exact Hartle-Sorkin boundary dihedral terms, and exact holomorphic dual-number automatic differentiation.

| Audit Sector | Metric | Live Verified Value | Verdict |
| :--- | :--- | :--- | :--- |
| **Part 1A (Flat 2-Vertex Star + Pachner 1-5, 2-4)** | Interior diffeomorphism zero modes ($`4 V_{\mathrm{int}} = 8`$) | $`\max \Vert \lambda_{\mathrm{gauge}}\Vert = 1.21 \times 10^{-14}`$, $`\Vert H J\Vert _F / \Vert H\Vert _F = 6.03 \times 10^{-16}`$ | **PASS** |
| **Part 1A (Analytical vs Finite Difference)** | Full $`37 \times 37`$ curved Regge Hessian and gradient | Gradient $`2.93 \times 10^{-10}`$, Hessian $`3.94 \times 10^{-10}`$, asymmetry $`2.31 \times 10^{-14}`$ | **PASS** |
| **Part 1A (Discrete Bianchi Identities)** | Flat nonlinear, linearized, and curved $`\mathrm{SO}^+(3,1)`$ | $`3.44 \times 10^{-15}`$, $`5.43 \times 10^{-16}`$, $`7.88 \times 10^{-15}`$ (at $`\Vert [U_{1,U,2}]\Vert = 4.650`$) | **PASS** |
| **Part 1A (Pachner 2-4 Bipyramid Control)** | Flat action difference $`\Vert S_2 - S_4\Vert`$ | $`7.11 \times 10^{-15}`$ (max interior deficit $`5.33 \times 10^{-15}`$) | **PASS** |
| **Part 1B (Curved Bare Negative Control)** | Inhomogeneous bare breaking across $`\epsilon_0 \in \{0.02, 0.05, 0.10, 0.20\}`$ | Log-log slope $`p_\epsilon = 2.0454`$, $`p_K = 1.9280`$ ($`O(\epsilon_0^2)`$) | **PASS** |
| **Part 1C (Bahr-Dittrich Dome Refinement)** | $`D_4`$ star Level 0 $`\to`$ 1 ($`N_z = 16`$) $`\to`$ 2 ($`N_z = 96`$) gauge suppression | `1.00x` $`\to`$ `2.84x` $`\to`$ `3.73x` (Schur vs FD $`\le 3.33 \times 10^{-9}`$) | **PASS** |
| **Part 1C (Anisotropic Stretched Control)** | Stretched star bare penalty and Level 2 degradation | Bare penalty `1.26x`, Level 1 `2.77x` $`\to`$ Level 2 degrades to `1.88x` | **PASS** |
| **Part 1C (Dispersion Isotropy)** | Angular anisotropy slope ($`D_4`$ vs stretched vs cubic $`\mathbb{Z}^4`$) | $`D_4`$: 4.002 ($`O((k a_0)^4)`$), stretched: 2.001, cubic: 2.001 | **PASS** |
| **Part 2A (Lorentzian Causal Diamond Saddle)** | Stationary saddle, Schlafli, CM, complex-step, indefinite Hessian | $`\Vert \nabla\Vert = 1.42 \times 10^{-15}`$, Schlafli $`1.52 \times 10^{-16}`$, Hessian $`[-1.7856, 17.6272]`$ | **PASS** |
| **Part 2A (Pure Picard-Lefschetz Invariants)** | Downward/upward Morse monotonicity and constant imaginary phase | Monotonic `true/true`, $`\max \Vert \Delta \Im I\Vert = 2.66 \times 10^{-15}`$, Jac err $`6.25 \times 10^{-11}`$ | **PASS** |
| **Part 2A (Sign-Problem Cure & Cauchy Invariance)** | Gaussian-regulated contour phase modulus and spread across $`T \in [0, 1.5]`$ | 0.24057 $`\to`$ 0.99386 (`4.13x`), spreads $`\le 2.69 \times 10^{-5}`$ | **PASS** |
| **Part 2A (Gauge 1 vs Gauge 2 WITH $`\Delta_{\mathrm{FP}}`$)** | Holomorphic Jacobian cancellation on $`\xi = 0`$ orbit-reduced action ($`T = 1.50`$) | $`\langle V_{4,L} \rangle`$ $`8.01 \times 10^{-13}`$, $`\langle \sum A_h \epsilon_h \rangle`$ $`7.26 \times 10^{-13}`$, $`\mathrm{Var}(q)`$ $`2.02 \times 10^{-12}`$ | **PASS** |
| **Part 2A (Missing-$`\Delta_{\mathrm{FP}}`$ Negative Control)** | Omitting $`\Delta_{\mathrm{FP}}^{(1)}`$ from Gauge 1 at $`T = 1.50`$ breaks gauge invariance | $`\langle V_{4,L} \rangle`$ 10.99%, $`\langle \sum A_h \epsilon_h \rangle`$ 9.63%, $`\mathrm{Var}(q)`$ 6.10% | **PASS** |
| **Part 2B (Spin-2 Helicities & Zero Trace Ghost)** | Analytic $`10 \times 10`$ Lichnerowicz propagator and $`N = 2`$ periodic $`D_4`$ torus Ward | Active helicities 2 ($`R_{\pm 2} = 2.000000`$), trace ghost $`0.00 \times 10^{+0}`$, torus Ward $`1.03 \times 10^{-15}`$ | **PASS** |
| **Part 2B (Off-Shell Non-FP Trace Shift)** | Flat-space harmonic-gauge-fixed trace susceptibility shift $`\lambda / [k^2(k^2+\lambda)]`$ | $`3.868 \times 10^{-1}`$ $`\to`$ $`1.398 \times 10^{-1}`$ $`\to`$ $`1.070 \times 10^{-1}`$ (`3.61x` suppression across L0 $`\to`$ L2) | **PASS** |

---

## Part 1: Inhomogeneous 4D $`D_4`$ Regge Complex and Bahr-Dittrich Restoration

### 1.1 Exact 4D Simplicial Geometry and Closed-Form Regge Hessian

Every Euclidean and complexified Lorentzian 4-simplex $`\sigma = (v_0, v_1, v_2, v_3, v_4)`$ is evaluated directly from its 10 squared edge lengths $`s_{ab}`$ via the $`4 \times 4`$ edge Gram matrix $`G_{ij} = \frac{1}{2}(s_{0i} + s_{0j} - s_{ij})`$ and cross-checked against the $`6 \times 6`$ bordered Cayley-Menger determinant for $`V_4(\sigma)^2`$ and the $`4 \times 4`$ bordered Cayley-Menger determinant for triangle areas $`A_h^2`$. From the symmetric $`5 \times 5`$ barycentric inverse matrix $`B_{ab}`$ (satisfying $`\sum_b B_{ab} = 0`$ and $`B_{ij} = (G^{-1})_{ij}`$ for $`i, j \in \{1,2,3,4\}`$), all first and second Regge derivatives are evaluated analytically in closed form without numerical differentiation:

$$\frac{\partial V_4}{\partial s_{ab}} = -\frac{1}{2} V_4 B_{ab}, \qquad \frac{\partial^2 V_4}{\partial s_{ab} \partial s_{cd}} = \frac{1}{4} V_4 \left(B_{ab} B_{cd} - B_{ac} B_{bd} - B_{ad} B_{bc}\right)$$

$$\frac{\partial \theta_{pq}}{\partial s_{cd}} = \frac{6 V_4}{A_{h(p,q)}} \left(B_{pc} B_{qd} + B_{pd} B_{qc} - \frac{B_{pq}}{B_{pp}} B_{pc} B_{pd} - \frac{B_{pq}}{B_{qq}} B_{qc} B_{qd}\right)$$

Every bounded patch includes the exact Hartle-Sorkin boundary curvature term $`\sum_{h \in \partial} A_h \left(\pi - \sum_{\sigma \supset h} \theta_{h,\sigma}\right)`$ alongside the interior Einstein-Hilbert and cosmological terms, ensuring the discrete Schlafli identity holds identically for every 4-simplex ($`\max |\sum_h A_h \partial \theta_{h,\sigma}| / (1 + \sum_h |A_h \partial \theta_{h,\sigma}|) = 1.68 \times 10^{-15}`$).

### 1.2 Test 1A: Flat Inhomogeneous 2-Vertex $`D_4`$ Star with Pachner 1-5 and 2-4 Subdivisions

Starting from the 16-cell star around an interior vertex $`v_0`$ with 8 boundary vertices on the anisotropic cross-polytope $`[1.00, 1.07, 0.94, 1.03]`$, we apply an exact Pachner 1-5 subdivision to the positive-orthant 4-simplex to introduce a second movable interior vertex $`v_1`$. Both interior vertices are placed off-center at $`x_{v_0} = (0.07, -0.05, 0.04, -0.03)`$ and $`x_{v_1} = (0.24, 0.21, 0.19, 0.17)`$, yielding a genuinely inhomogeneous 4D pseudomanifold with $`V = 10`$ ($`V_{\mathrm{int}} = 2`$), $`E = 37`$ ($`E_{\mathrm{int}} = 13`$), $`F_{\mathrm{int}} = 34`$, $`S = 20`$, and 0 non-manifold tetrahedra.

The 13 interior edge degrees of freedom decompose directly into $`4 V_{\mathrm{int}} = 8`$ local vertex-displacement diffeomorphism modes and $`13 - 8 = 5`$ physical curvature-bearing interior modes. Verified measurements:

- **Flat geometry and derivatives:** Maximum interior deficit $`1.78 \times 10^{-15}`$, flat interior gradient norm $`4.19 \times 10^{-15}`$, bordered Cayley-Menger discrepancy $`1.90 \times 10^{-16}`$, simplex Schlafli residual $`1.68 \times 10^{-15}`$.
- **Curved analytical vs finite-difference cross-check:** At a generic curved edge perturbation with $`\Lambda = 0.15`$, the analytical Schlafli gradient matches 4th-order Richardson finite differences to $`2.93 \times 10^{-10}`$, the full $`37 \times 37`$ analytical Regge Hessian matches finite differences to $`3.94 \times 10^{-10}`$, and Hessian asymmetry is $`2.31 \times 10^{-14}`$.
- **Exact vertex-translation kernel:** The vertex-displacement Jacobian $`J = \partial s_{\mathrm{int}} / \partial x_{\mathrm{int}}`$ has full rank 8. Projecting the flat $`13 \times 13`$ interior Hessian onto $`\mathrm{range}(J)`$ yields $`\max |\lambda_{\mathrm{gauge}}| = 1.21 \times 10^{-14}`$ and $`\Vert H J\Vert _F / \Vert H\Vert _F = 6.03 \times 10^{-16}`$, while the smallest physical eigenvalue modulus is 1.8001 (a 14-order-of-magnitude spectral gap between gauge and physical modes).
- **Exact discrete Bianchi identities:** Under finite inhomogeneous displacements of both interior vertices along the flat orbit, the nonlinear Bianchi residual is $`\Vert J^T E_{\mathrm{Regge}}\Vert = 3.44 \times 10^{-15}`$. For a non-flat physical edge variation, the linearized Bianchi residual is $`\Vert J^T H \delta s\Vert / \Vert H \delta s\Vert = 5.43 \times 10^{-16}`$. On a single tetrahedron carrying $`O(1)`$ non-commuting $`\mathrm{SO}^+(3,1)`$ face holonomies ($`\Vert [U_1, U_2]\Vert _F = 4.650`$), the whiskered non-Abelian Bianchi product satisfies $`\Vert U_1 U_2 U_3 U_4 - I_4\Vert _F = 7.88 \times 10^{-15}`$.
- **Pachner 2-4 bipyramid control:** On an inhomogeneous 6-vertex bipyramid ($`\Lambda = 0.25`$), the 2-simplex and 4-simplex subdivisions agree to $`|S_2 - S_4| = 7.11 \times 10^{-15}`$ with maximum interior deficit $`5.33 \times 10^{-15}`$.

### 1.3 Test 1B: Curved Inhomogeneous Bare Regge Negative Control ($`O(\epsilon_0^2)`$ Gauge Breaking)

To quantify bare diffeomorphism breaking in the presence of genuine inhomogeneous curvature, we apply a Weyl-anisotropic boundary distortion ($`weylAnisotropyAmplitude = 0.08`$) to the 16-cell star and solve the bare Regge field equations $`\partial S_{\mathrm{Regge}} / \partial s_{\mathrm{int}} = 0`$ via damped Newton-Raphson across four curvature targets $`\epsilon_0 \in \{0.02, 0.05, 0.10, 0.20\}`$ rad. Every interior hinge carries a strictly positive deficit with 80.9% to 99.7% spatial spread across the 24 interior triangles (confirming genuine inhomogeneity rather than constant-curvature symmetry reduction). At the curved solution, the analytical interior Hessian matches finite differences to $`3.09 \times 10^{-10}`$.

| Target $`\epsilon_0`$ (rad) | Constant-Curvature $`K`$ | $`\Lambda`$ | Mean $`\epsilon_h`$ [min, max] (spread) | On-Shell $`\Vert \nabla S\Vert`$ | $`\Vert \lambda_{\mathrm{bare,gauge}}\Vert`$ | $`\Vert \lambda_{\mathrm{phys}}\Vert`$ | Ratio $`\Vert \lambda_{\mathrm{gauge}}\Vert / \Vert \lambda_{\mathrm{phys}}\Vert`$ |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 0.02 | 0.03044 | 0.18263 | 0.02000 [0.01019, 0.02637] (80.9%) | $`1.21 \times 10^{-15}`$ | $`2.8539 \times 10^{-4}`$ | 1.9536 | $`1.461 \times 10^{-4}`$ |
| 0.05 | 0.07781 | 0.46688 | 0.05000 [0.02463, 0.06642] (83.6%) | $`9.30 \times 10^{-16}`$ | $`1.8144 \times 10^{-3}`$ | 1.8836 | $`9.632 \times 10^{-4}`$ |
| 0.10 | 0.16175 | 0.97047 | 0.10000 [0.04624, 0.13464] (88.4%) | $`1.04 \times 10^{-15}`$ | $`7.4721 \times 10^{-3}`$ | 1.7657 | $`4.232 \times 10^{-3}`$ |
| 0.20 | 0.35160 | 2.10958 | 0.20000 [0.07820, 0.27767] (99.7%) | $`1.83 \times 10^{-15}`$ | $`3.1791 \times 10^{-2}`$ | 1.5256 | $`2.084 \times 10^{-2}`$ |

Log-log regression yields bare gauge-breaking exponents **$`p_{\mathrm{epsilon}} = 2.0454`$** and **$`p_K = 1.9280`$**, verifying explicitly that bare flat-simplex Regge action breaks vertex-displacement invariance at $`O(\epsilon_0^2)`$ and generates spurious Stückelberg-like gauge-mode stiffness proportional to curvature squared.

### 1.4 Test 1C: Bahr-Dittrich Geodesic-Refined Effective Action and $`D_4`$ Isotropy Advantage

At the curved inhomogeneous reference point ($`\epsilon_0 = 0.10`$ rad, $`K = 0.16175`$), we construct the Bahr-Dittrich-Steinhaus effective action by recursive 1-step and 2-step geodesic 1-5 simplicial subdivision with a Lagrange barycenter-pinned 5D spherical-dome ansatz. Because the right-corner 16-cell simplices have circumcenters outside their outer tetrahedral face, pinning fine interior vertices to exact barycentric coordinates of their parent simplex and parameterizing each fine edge as $`s_{AB}(s_c, z) = \sum_{e \in c} L_{AB,e} s_e + (z_A - z_B)^2`$ keeps every refined simplex strictly non-degenerate ($`badTets = 0`$) while decoupling fine variational coordinates into per-parent blocks with $`N_z = 16`$ variational dome-elevation degrees of freedom at Level 1 (1 per coarse simplex across 80 fine edges) and $`N_z = 96`$ variational dome-elevation degrees of freedom at Level 2 (6 per coarse simplex across 480 fine edges). For every coarse configuration $`s_c`$, the barycenter-pinned dome stationarity equations $`\partial S_{\mathrm{Regge}}(s_c, z) / \partial z = 0`$ are solved deterministically by damped Newton-Raphson to residual $`< 1 \times 10^{-13}`$, and the effective coarse Hessian is computed from the exact dome-elimination Schur complement $`H_{\mathrm{eff}} = H_{cc} - H_{cz} H_{zz}^{-1} H_{zc}`$ and verified against finite differences of the refined effective gradient to $`\le 3.33 \times 10^{-9}`$.

| Geometry & Refinement Level | Depth | Simplices $`S`$ | Fine Edges $`E_{\mathrm{fine}}`$ | Dome DOFs $`N_z`$ | $`\Vert \nabla_z\Vert`$ | $`\Vert \nabla_{\mathrm{coarse}}\Vert`$ | Schur vs FD | $`\Vert \lambda_{\mathrm{gauge}}\Vert`$ | Ratio | Suppression vs Bare |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **$`D_4`$ star, Level 0 (bare)** | 0 | 16 | 0 | 0 | $`0.00 \times 10^{+0}`$ | $`4.64 \times 10^{-15}`$ | $`1.46 \times 10^{-9}`$ | $`7.4721 \times 10^{-3}`$ | $`4.232 \times 10^{-3}`$ | `1.00x` |
| **$`D_4`$ star, Level 1 (geodesic 1-5)** | 1 | 80 | 80 | 16 | $`5.10 \times 10^{-14}`$ | $`8.04 \times 10^{-15}`$ | $`1.84 \times 10^{-9}`$ | $`2.6283 \times 10^{-3}`$ | $`1.490 \times 10^{-3}`$ | **`2.84x`** |
| **$`D_4`$ star, Level 2 (recursive 1-5)** | 2 | 400 | 480 | 96 | $`9.68 \times 10^{-14}`$ | $`1.25 \times 10^{-14}`$ | $`3.33 \times 10^{-9}`$ | $`2.0041 \times 10^{-3}`$ | $`1.137 \times 10^{-3}`$ | **`3.73x`** |
| **Stretched negative control, Level 0** | 0 | 16 | 0 | 0 | $`0.00 \times 10^{+0}`$ | N/A* | N/A* | $`7.5787 \times 10^{-3}`$ | $`5.338 \times 10^{-3}`$ | `1.00x` |
| **Stretched negative control, Level 1** | 1 | 80 | 80 | 16 | $`1.03 \times 10^{-14}`$ | N/A* | N/A* | $`2.7312 \times 10^{-3}`$ | $`1.926 \times 10^{-3}`$ | `2.77x` |
| **Stretched negative control, Level 2** | 2 | 400 | 480 | 96 | $`9.81 \times 10^{-14}`$ | N/A* | N/A* | $`4.0363 \times 10^{-3}`$ | $`2.850 \times 10^{-3}`$ | `1.88x` (degrades) |

*\*Footnote:* Stretched-control coarse on-shell gradients and Level 0–1 Schur finite-difference errors are computed internally in `inhomogeneous-perfect-regge-faddeev-popov-measure-lab.ts`, while `N/A*` denotes cells not printed in the verifier console summary table.

Two decisive structural contrasts appear in this table. First, on the $`D_4`$-isotropic star, recursive geodesic 1-5 coarse-graining monotonically suppresses the spurious curved gauge eigenvalue from $`7.4721 \times 10^{-3}`$ (bare) to $`2.6283 \times 10^{-3}`$ (`2.84x` at Level 1) and $`2.0041 \times 10^{-3}`$ (`3.73x` at Level 2). Second, on the anisotropic stretched negative-control simplices, not only is the bare gauge-to-physical ratio already `1.26x` worse ($`5.338 \times 10^{-3}`$ vs $`4.232 \times 10^{-3}`$), recursive Level 2 refinement actually degrades from `2.77x` back down to `1.88x` due to acute/obtuse aspect-ratio distortion.

Complementing this simplicial hierarchy, the calibrated positive-weight 24-cell Laplacian stencil on $`D_4`$ eliminates the leading $`O((k a_0)^2)`$ angular dispersion anisotropy identically (a consequence of the $`D_4`$ spherical 5-design property), leaving $`O((k a_0)^4)`$ isotropy versus $`O((k a_0)^2)`$ for both anisotropic stretched simplices and the hypercubic $`\mathbb{Z}^4`$ lattice:

| Wave Number $`k a_0`$ | $`D_4`$ Isotropic Anisotropy | Stretched Negative Control | Cubic $`\mathbb{Z}^4`$ Control |
| :---: | :---: | :---: | :---: |
| 0.05 | $`8.681 \times 10^{-9}`$ | $`1.060 \times 10^{-4}`$ | $`1.563 \times 10^{-4}`$ |
| 0.10 | $`1.389 \times 10^{-7}`$ | $`4.241 \times 10^{-4}`$ | $`6.251 \times 10^{-4}`$ |
| 0.20 | $`2.224 \times 10^{-6}`$ | $`1.697 \times 10^{-3}`$ | $`2.501 \times 10^{-3}`$ |
| 0.40 | $`3.567 \times 10^{-5}`$ | $`6.805 \times 10^{-3}`$ | $`1.002 \times 10^{-2}`$ |
| **Fitted Log-Log Slope** | **4.002 ($`O((k a_0)^4)`$)** | **2.001 ($`O((k a_0)^2)`$)** | **2.001 ($`O((k a_0)^2)`$)** |

---

## Part 2: Exact Discrete Faddeev-Popov Determinant and Regulated Finite-Diamond Measure

### 2.1 Part 2A: Gaussian-Regulated 2-Modulus Orbit-Reduced Lorentzian Picard-Lefschetz Integral

We construct the 16-simplex Lorentzian 16-cell causal diamond with fixed spacelike boundary ($`T_b = 0.45`$, $`L_b = 1.0`$, all 16 boundary tetrahedra strictly spacelike, all 16 4-simplices strictly Lorentzian with $`V_4^2 < 0`$, and equatorial boundary triangles carrying zero lightcone crossings so $`\theta_{\mathrm{target}} = 0`$). The physical bulk degrees of freedom are parameterized by the ADM proper-time lapse modulus $`r`$ ($`a_0 = T_0 e^r`$, $`T_0 = 0.48`$, free of any real branch point on $`r \in (-\infty, +\infty)`$ along $`q = 0`$, whereas at nonzero $`q`$ real triangle-inequality branch points occur at $`|q| \approx 0.615`$) and the volume-preserving transverse-traceless spin-2 shear modulus $`q`$ ($`a_1 = L_0 e^{+q}`$, $`a_2 = L_0 e^{-q}`$, $`a_3 = L_0`$, $`L_0 = 1.08`$). Machine-precision parity between the full 16-simplex complex and its 1-orbit octant reduction is enforced to $`< 1 \times 10^{-13}`$.

The four interior vertex-translation diffeomorphism coordinates $`\xi \in \mathbb{R}^4`$ are parameterized along the orbit map $`\Phi(v) = \xi`$ with $`v_\mu = 2 \eta_{\mu\mu} a_\mu \xi_\mu`$, and factored out via two independent holomorphic discrete gauge conditions on the $`\xi = 0`$ orbit-reduced action ($`s_{\mu,+} = s_{\mu,-} = \eta_{\mu\mu} a_\mu^2`$):

1. **Gauge 1 (Inhomogeneous Discrete Harmonic / de Donder Gauge):**
   $`\chi^{(1)}_\alpha(s) = (g^{\alpha\alpha} / (-g)^{3/2}) \sum_\mu M_{\alpha\mu} \left[ w_{\mu,+}(s_{\mu,+} - s_{\mu,+}^{(0)}) - w_{\mu,-}(s_{\mu,-} - s_{\mu,-}^{(0)}) \right] = 0`$,
   with unequal off-center weights $`w_{\mu,+} \neq w_{\mu,-}`$ and non-diagonal mixing matrix $`M_{\alpha\mu}`$. The gauge slice sits at a nontrivial field-dependent shift $`\xi_*^{(1)}(r, q) \neq 0`$ (verified to $`|\chi^{(1)}| = 7.22 \times 10^{-17}`$ at the saddle), carrying a strongly field-dependent holomorphic $`4 \times 4`$ Faddeev-Popov determinant $`\Delta_{\mathrm{FP}}^{(1)} = -\det(\partial \chi^{(1)} / \partial \xi) \sim e^{-13 r}`$ spanning $`[14.615, 1588.296]`$ along the sampled real $`r`$-window.
2. **Gauge 2 (Discrete Synchronous / Axial Coordinate Gauge):**
   $`\chi^{(2)}_\mu(s) = \Delta x_{v_0, \mu}(s) = 0`$,
   pinning $`\xi_*^{(2)} = 0`$ with holomorphic $`\Delta_{\mathrm{FP}}^{(2)} = 1.000`$ and signed holomorphic slice-elimination weight $`[-\det(\partial \chi^{(2)} / \partial v)]^{-1} = 16 a_0 a_1 a_2 a_3`$.

Using holomorphic signed determinants (rather than non-holomorphic moduli $`|\det(\cdots)|`$) keeps the gauge-fixed weight analytic for Cauchy contour deformation onto the complexified thimble. In `evaluateConstraintAsFunctionOfV`, the gauge comparison tests the pointwise holomorphic Jacobian identity

$$\frac{-\det(\partial \chi^{(1)} / \partial \xi)}{\det(\partial (\chi^{(1)} \circ \Phi) / \partial v)} = 16 \, a_0 a_1 a_2 a_3 = \frac{\det(\partial \chi^{(2)} / \partial \xi)}{-\det(\partial (\chi^{(2)} \circ \Phi) / \partial v)}$$

integrated against the $`\xi = 0`$ orbit-reduced Regge action ($`s_{\mu,+} = s_{\mu,-} = \eta_{\mu\mu} a_\mu^2`$), so the $`8.01 \times 10^{-13}`$ / $`7.26 \times 10^{-13}`$ / $`2.02 \times 10^{-12}`$ differences verify numerical holomorphic Jacobian cancellation (down to $`O(10^{-12})`$ finite-difference truncation of $`\partial \chi / \partial v`$) across the complexified contour rather than re-evaluating bare curved Regge at $`\xi_*^{(1)} \neq 0`$ (where bare flat-simplex Regge breaks vertex-shift invariance at $`O(\epsilon_0^2)`$ per Part 1B).

#### Exact Lorentzian Saddle and Unpreconditioned Picard-Lefschetz Invariants

- **Saddle location and action:** $`r_* = 0.00014104`$, $`q_* = 0.000000`$, $`S_L(r_*, q_*) = -4.101275`$, $`|\Re(I)| = 0.00 \times 10^0`$, $`|\nabla I| = 1.42 \times 10^{-15}`$.
- **Saddle derivative checks:** Bordered Cayley-Menger discrepancy $`4.16 \times 10^{-17}`$, simplex Schlafli residual $`1.52 \times 10^{-16}`$, 4th-order Richardson complex-step gradient error $`2.45 \times 10^{-11}`$.
- **Indefinite Lorentzian Hessian:** Eigenvalues $`[-1.7856, +17.6272]`$ (`indefinite = true`), displaying the negative lapse/conformal mode opposite the positive spin-2 shear mode. Because the integration contour is deformed directly onto the Lorentzian Picard-Lefschetz thimble, there is no Euclidean Wick rotation and zero Gibbons-Hawking-Perry conformal blowup.
- **Unpreconditioned Picard-Lefschetz flow ($`\alpha = 0`$):** Downward steepest descent is strictly Morse-monotonic ($`h_{\mathrm{end}} = -0.00066`$, max imaginary phase drift $`2.66 \times 10^{-15}`$), upward steepest ascent is strictly Morse-monotonic ($`h_{\mathrm{end}} = +0.00066`$, max imaginary phase drift $`2.66 \times 10^{-15}`$), and tangent-space Jacobian transport matches finite differences to $`6.25 \times 10^{-11}`$.

#### Generalized Thimble Contour Deformation ($`T = 0.00 \to 1.50`$) and Holomorphic Jacobian Verification

Part 2A integrates the holomorphic 2-modulus orbit-reduced causal-diamond integral regulated by an explicit Gaussian localization factor $`\exp\!\left(-\frac{1}{2}\left(35 (z_r - r_*)^2 + 155 (z_q - q_*)^2\right)\right)`$ centered at the saddle $`(r_*, q_*)`$ with coupling $`\kappa_{\mathrm{eff}} = 52`$:

$$I_{\mathrm{reg}}(z_r, z_q) = \kappa_{\mathrm{eff}} \left(I_{\mathrm{Regge}}(z_r, z_q) - I_{\mathrm{Regge}}(r_*, q_*)\right) - \frac{1}{2}\left(35 (z_r - r_*)^2 + 155 (z_q - q_*)^2\right)$$

This regulator confines all four generalized thimble manifolds $`M_T`$ ($`T \in \{0.00, 0.50, 1.00, 1.50\}`$) inside the branch-free analytic disk around $`(r_*, q_*)`$ while retaining a strong oscillatory sign problem on the real axis ($`|<e^{i\phi}>| = 0.24057`$), demonstrating simultaneous sign-problem cure, Cauchy contour invariance, and holomorphic Faddeev-Popov Jacobian cancellation against the missing-$`\Delta_{\mathrm{FP}}`$ control:

| Flow Time $`T`$ | Grid ($`N_r \times N_q`$) | Phase Modulus $`\Vert \langle e^{i\phi} \rangle\Vert`$ | Gauge 1 $`\langle V_{4,L} \rangle`$ (with $`\Delta_{\mathrm{FP}}`$) | Gauge 2 $`\langle V_{4,L} \rangle`$ (with $`\Delta_{\mathrm{FP}}`$) | Missing-$`\Delta_{\mathrm{FP}}`$ Control $`\langle V_{4,L} \rangle`$ | $`\min \Vert V_4\Vert`$ |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 0.00 | `128x96` | 0.24057 | `0.40209 - 0.00508i` | `0.40209 - 0.00508i` | `0.35436 - 0.33410i` | $`1.55 \times 10^{-2}`$ |
| 0.50 | `22x24` | 0.83748 | `0.40210 - 0.00507i` | `0.40210 - 0.00507i` | `0.41173 - 0.05003i` | $`1.79 \times 10^{-2}`$ |
| 1.00 | `16x16` | 0.97320 | `0.40209 - 0.00507i` | `0.40209 - 0.00507i` | `0.41071 - 0.04901i` | $`1.86 \times 10^{-2}`$ |
| 1.50 | `16x16` | 0.99386 | `0.40210 - 0.00507i` | `0.40210 - 0.00507i` | `0.41074 - 0.04905i` | $`1.88 \times 10^{-2}`$ |

At $`T = 0.00`$, the $`Missing-\Delta_{\mathrm{FP}}`$ entry (`0.35436 - 0.33410i`) is tail-truncated because dropping $`\Delta_{\mathrm{FP}}^{(1)} \sim e^{-13 r}`$ multiplies the integrand by $`e^{+13 r}`$, shifting the Gaussian peak by $`+13 / 35 \approx +0.37`$ ($`+2.2 \sigma`$) so its upper tail extends past the $`T = 0`$ $`5.5 \sigma`$ cutoff ($`r = +0.93`$), whereas the reported 6.10% to 10.99% missing-$`\Delta_{\mathrm{FP}}`$ discrepancy is evaluated at peak thimble flow $`T = 1.50`$.

Summary of Gaussian-regulated measure invariants at peak thimble flow ($`T = 1.50`$):

- **Sign-problem cure:** Raw real-axis phase modulus 0.24057 rises to 0.99386 on $`M_{1.5}`$ (**`4.13x` cure**), while $`\min |V_4| \ge 1.55 \times 10^{-2}`$ confirms every quadrature node stays strictly inside the branch-free analytic disk.
- **Cauchy contour independence across $`T \in [0, 1.5]`$:** Maximum relative spread across all four manifolds $`M_T`$ is **$`2.69 \times 10^{-5}`$** for $`\langle V_{4,L} \rangle`$, **$`2.06 \times 10^{-5}`$** for $`\langle \sum_h A_h \epsilon_h \rangle`$, and **$`2.30 \times 10^{-5}`$** for $`\mathrm{Var}(q)`$.
- **Holomorphic Gauge 1 vs Gauge 2 Jacobian cancellation (WITH $`\Delta_{\mathrm{FP}}`$ on the $`\xi = 0`$ orbit-reduced action):**
  - $`\langle V_{4,L} \rangle`$: `0.40210 - 0.00507i` vs `0.40210 - 0.00507i` (relative discrepancy **$`8.01 \times 10^{-13}`$**)
  - $`\langle \sum_h A_h \epsilon_h \rangle`$: `-2.17594 - 0.00633i` vs `-2.17594 - 0.00633i` (relative discrepancy **$`7.26 \times 10^{-13}`$**)
  - $`\mathrm{Var}(q)`$: `0.000174 + 0.001065i` vs `0.000174 + 0.001065i` (relative discrepancy **$`2.02 \times 10^{-12}`$**)
- **Missing-$`\Delta_{\mathrm{FP}}`$ negative control (OMITTING $`\Delta_{\mathrm{FP}}^{(1)}`$ from Gauge 1 at $`T = 1.50`$):**
  - $`\langle V_{4,L} \rangle`$: shifts to `0.41074 - 0.04905i` (**10.99% violation**)
  - $`\langle \sum_h A_h \epsilon_h \rangle`$: shifts to `-2.12005 - 0.20604i` (**9.63% violation**)
  - $`\mathrm{Var}(q)`$: shifts to `0.000240 + 0.001072i` (**6.10% violation**)

### 2.2 Part 2B: Periodic $`D_4`$ Torus Ward Check and Spin-2 Helicity Audit

We audit both the real-space finite-$`a_0`$ periodic 4D $`D_4`$ torus and the analytic continuum $`10 \times 10`$ Lorentzian Lichnerowicz operator:

- **Real-space periodic $`N = 2`$ 4D $`D_4`$ torus ($`V = 32, E = 480, S = 768`$):** Zero non-manifold tetrahedra ($`badTets = 0`$), flat maximum deficit $`8.88 \times 10^{-16}`$, and exact finite-$`a_0`$ diffeomorphism Ward identity $`\Vert H J\Vert _F / \Vert H\Vert _F = 1.03 \times 10^{-15}`$ across all $`4 V = 128`$ local vertex translations on the full $`480 \times 480`$ real-space Regge Hessian.
- **Analytic $`10 \times 10`$ Lorentzian Lichnerowicz propagator:** Exact Ward residual $`0.00 \times 10^{+0}`$. On the 6-dimensional conserved-source ($`k^\mu T_{\mu\nu} = 0`$) subspace in Frobenius-unit-normalized basis at the lightcone pole, the residue spectrum is `[0.000e+0, 0.000e+0, 0.000e+0, 1.490e-16, 2.000e+0, 2.000e+0]`: strictly **2 degenerate positive-norm transverse-traceless massless helicities** ($`R_{+2} = 2.000000`$, $`R_{-2} = 2.000000`$, birefringence $`|R_{+2} - R_{-2}| = 8.88 \times 10^{-16}`$) and **zero massless scalar/trace ghost residue ($`0.00 \times 10^{+0}`$)**.
- **Flat-space off-shell harmonic-gauge-fixed trace susceptibility shift:** At fixed spacelike momentum $`k = (1.0, 0, 0, 1.05)`$ ($`k^2 = 0.1025`$) with harmonic gauge fixing active ($`includeHarmonicGaugeFixing = true`$), injecting a toy non-Fierz-Pauli mass perturbation $`M_{\mathrm{bare}} = \frac{1}{2} \lambda (h_{\mu\nu} h^{\mu\nu} - 0.25 \, h^2)`$ parameterized by Part 1C's `gaugeToPhysicalRatio` $`\lambda \in \{4.232 \times 10^{-3}, 1.490 \times 10^{-3}, 1.137 \times 10^{-3}\}`$ produces an off-shell trace susceptibility shift $`|T_{\mathrm{tr}}^T (D_{\mathrm{broken}}(k) - D_{\mathrm{exact}}(k)) T_{\mathrm{tr}}| = \lambda / [k^2 (k^2 + \lambda)]`$ that drops monotonically from $`3.868 \times 10^{-1}`$ (Level 0) to $`1.398 \times 10^{-1}`$ (Level 1) and $`1.070 \times 10^{-1}`$ (Level 2) (**`3.61x` suppression**). This quantity is a flat-space off-shell harmonic-gauge-fixed susceptibility diagnostic for the injected toy perturbation rather than a curved Regge propagator pole residue or non-gauge-fixed diagnostic.

---

## Lean `4.35.0` Formalization Summary

The companion module [code/proof/Vibe/InhomogeneousPerfectReggeFaddeevPopovMeasure.lean](../code/proof/Vibe/InhomogeneousPerfectReggeFaddeevPopovMeasure.lean) machine-checks three custom-axiom-free public headline theorems (`[propext, Classical.choice, Quot.sound]` only):

1. `thm_flat_regge_diffeomorphism_kernel_bianchi_and_schur_complement_restoration`: Proves the abstract nonlinear discrete Bianchi identity along any differentiable one-parameter symmetry orbit, the linearized gauge kernel $`H * J = 0`$ and linearized Bianchi identity $`J^T * H = 0`$ for any symmetric gauge-invariant Hessian $`H`$, and exact Bahr-Dittrich block Schur-complement $`M_{\mathrm{eff}} = A - B * D^{-1} * B^T`$ symmetry, variational fine-mode elimination, zero-mode preservation, strict algebraic quadratic-form decrease $`v^T M_{\mathrm{eff}} v < v^T A v`$ for strictly positive-definite $`D`$ and $`B^T *_v v \neq 0`$, and strict magnitude suppression $`0 \le v^T M_{\mathrm{eff}} v < v^T A v`$ whenever $`Matrix.fromBlocks A B B^T D`$ is positive semidefinite. *Boundary:* formalizes abstract orbit-invariance and block-Schur matrix identities rather than proving flat invariance or fine-block positive definiteness for the 4D simplicial Regge action itself.
2. `thm_exact_discrete_faddeev_popov_gauge_invariance_and_missing_fp_breaking`: Proves exact 1D continuous real-interval $`C^1`$ gauge-slice change of variables with Jacobian $`\Delta_{\mathrm{FP}}(u) = |g'(u)| = g'(u)`$ for complex-weighted expectations, together with the concrete nonlinear slice $`g_{\mathrm{nl}}(\alpha, u) = u + \alpha u^2`$ negative control proving exact discrepancy $`\alpha / 6 > 0`$ for all $`\alpha > 0`$ when $`\Delta_{\mathrm{FP}}`$ is omitted. *Boundary:* formalizes a 1D real-interval change-of-variables model rather than the 4D gauge-orbit Faddeev-Popov quotient $`\det(\partial\chi / \partial\xi) / \det(\partial\chi / \partial v)`$ or holomorphic multi-dimensional contour deformation.
3. `thm_lorentzian_lichnerowicz_spin2_two_helicities_and_zero_trace_ghost`: Proves 4D mostly-plus momentum-space linearized Einstein/Lichnerowicz symmetry, diffeomorphism kernel, Ward/Bianchi identity, the exact algebraic de Donder propagator-inversion bridge $`(-G_{\mathrm{lin}} + G_{\mathrm{gf}})(2 \cdot P(T)) = k^2 \cdot T`$ (with exact de Donder gauge satisfaction and $`-G_{\mathrm{lin}}(2 \cdot P(T)) = k^2 \cdot T`$ on conserved sources, exact contraction $`\langle T, 2 \cdot P(T)\rangle_\eta = 2 * gravitonResidue (1 / 2) T`$, and exact factor-of-2 basis-normalization equivalence $`R_{+2} = R_{-2} = 2`$ on unit-Frobenius-norm basis modes $`c \cdot e_+`$, $`c \cdot e_\times`$ with $`c^2 = 1 / 2`$), and the on-shell null-momentum residue decomposition separating massless GR ($`a = 1 / 2`$, zero massless trace ghost), the massive Fierz-Pauli $`m \to 0`$ vDVZ trace weight ($`a = 1 / 3`$, residue $`2 / 3 > 0`$), and negative-norm massless scalar/trace ghost regimes ($`a > 1 / 2`$, residue $`< 0`$). *Boundary:* formalizes the single-pole massless residue functional rather than the nonlinear or massive 6th-DOF Boulware-Deser pole at $`m_{\mathrm{BD}}^2`$.

---

## Structural Boundaries: Verified Finite-$`a_0`$ Scope vs Open Continuum $`a \to 0`$ Limit

It is essential to separate what is machine-checked in Lean `4.35.0` or verified numerically at finite lattice spacing $`a_0`$ from what remains open in the infinite-refinement continuum limit:

1. **Verified numerically at finite $`a_0`$ (TypeScript laboratory) and machine-checked in Lean `4.35.0`:**
   - Exact $`4 V_{\mathrm{int}}`$-dimensional local diffeomorphism kernel and nonlinear/linearized/non-Abelian discrete Bianchi identities verified numerically on inhomogeneous 4D $`D_4`$ simplicial complexes ($`\le 1.21 \times 10^{-14}`$), backed by abstract orbit-invariance and block-Schur theorems in Lean Theorem 1.
   - Explicit negative-control verification that bare curved flat-simplex Regge breaks vertex-shift invariance at $`O(\epsilon_0^2)`$ ($`p_{\mathrm{epsilon}} = 2.0454`$), plus monotonic suppression (`2.84x` at Level 1 with $`N_z = 16`$ barycenter-pinned dome DOFs across 80 fine edges, `3.73x` at Level 2 with $`N_z = 96`$ dome DOFs across 480 fine edges) via the dome-elimination Schur-complement Hessian $`H_{cc} - H_{cz} H_{zz}^{-1} H_{zc}`$ (with $`O((k a_0)^4)`$ $`D_4`$ dispersion isotropy versus $`O((k a_0)^2)`$ stretched and cubic controls).
   - A well-defined, Gaussian-regulated ($`\alpha_r = 35`$, $`\alpha_q = 155`$) 2-modulus orbit-reduced Lorentzian causal-diamond integral on generalized Picard-Lefschetz thimbles with zero Gibbons-Hawking-Perry conformal instability, Cauchy contour invariance ($`\le 2.69 \times 10^{-5}`$), $`< 2.02 \times 10^{-12}`$ holomorphic Jacobian cancellation between two discrete gauges on the $`\xi = 0`$ orbit-reduced action when the signed holomorphic $`4 \times 4`$ determinant $`\Delta_{\mathrm{FP}}`$ is included, and an explicit 6.10% to 10.99% breakdown at $`T = 1.50`$ when $`\Delta_{\mathrm{FP}}`$ is omitted (backed by the 1D real-interval change-of-variables model in Lean Theorem 2).
   - Machine-checked exact de Donder propagator inversion and 2-helicity (`+2, -2`) massless spin-2 residue decomposition with zero massless scalar/trace ghost in Lean Theorem 3, paired with the `10 x 10` numerical propagator audit, the flat-space off-shell harmonic-gauge-fixed trace susceptibility shift $`\lambda / [k^2 (k^2 + \lambda)]`$ (`3.61x` suppression across L0 $`\to`$ L2), and the real-space $`480 \times 480`$ periodic $`D_4`$ torus Ward check ($`1.03 \times 10^{-15}`$).
2. **Remaining open problems for the continuum $`a \to 0`$ infinite-refinement limit:**
   - Constructing the exact infinite-refinement Bahr-Dittrich perfect fixed-point action $`S_*`$ across arbitrary curved inhomogeneous 4D topologies (where Level 2 here eliminates $`N_z = 96`$ barycenter-pinned dome DOFs and achieves `3.73x` suppression on the curved star rather than exact zero at finite refinement depth, and without freeing all 480 fine edges independently).
   - Removing the explicit Gaussian localization regulator ($`\alpha_r, \alpha_q \to 0`$) and proving non-perturbative existence and universality of the full $`N \to \infty, a_0 \to 0`$ thermodynamic and continuum scaling limit of the multi-simplex Lorentzian Picard-Lefschetz measure (including multi-thimble Stokes crossings, branch-point avoidance beyond $`|q| \approx 0.615`$, and global Gribov-horizon copies beyond a single connected gauge slice).
   - Extending the discrete Faddeev-Popov gauge-fixing construction from holomorphic Jacobian cancellation on the $`\xi = 0`$ orbit-reduced 2-modulus diamond to off-center curved Regge evaluations ($`\xi_*^{(1)} \neq 0`$) on arbitrary many-vertex inhomogeneous bulk interiors with simultaneous graviton-matter backreaction, and analyzing the nonlinear/massive 6th-DOF Boulware-Deser pole at $`m_{\mathrm{BD}}^2`$ beyond the single-pole massless residue functional.
