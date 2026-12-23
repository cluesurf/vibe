# Unified Arithmetic Parent for Dual Signatures and Nonlinear 3+1D D4 Regge Gravity

## Executive Summary

Two structural open walls sit at the boundary of discrete 3+1D gravity on the D4 / {3, 3, 3, 4, 3} architecture. The first wall is the dual-signature split between Euclidean $`O(5, 1; Z)`$ (the compact-stabilizer 5-orthoplex honeycomb $`\{3, 3, 3, 4, 3\}`$ carrying $`W(B_5)`$ and $`\mathrm{Spin}(10)`$ geometry) and intrinsic Lorentzian $`O(4, 2; Z)`$ on $`L_{4, 2} = D_{3, 1} + U`$ (carrying exact $`c = 1`$ null horospheres, infinite-order integer boosts, and $`\mathrm{SU}(2, 2)`$ twistors, but suffering from a non-compact $`\mathrm{SO}^+(4, 1)`$ point stabilizer on $`AdS_5`$). The second wall is the continuum `a -> 0` convergence of nonlinear 3+1D discrete gravity on $`D_4`$, including the Gibbons-Hawking-Perry conformal-factor instability, higher-derivative stabilization, 4D Functional RG behavior, and the exact non-perturbative continuum quantum gravity measure boundary.

All results below are backed by deterministic, zero-PRNG exact `bigint` and `Float64` verification in `code/physics/unified-tube-domain-o52-and-nonlinear-d4-regge-gravity-lab.ts` and `test/experiment/unified-tube-domain-o52-and-nonlinear-d4-regge-gravity-lab.ts` (full runtime 4.47 s).

---

## 1. Resolving the Dual-Signature Trade-Off ($`O(5, 1; Z)`$ vs $`O(4, 2; Z)`$)

### 1A. Compact-Stabilizer Forward Tube Domain $`T_+`$ inside Pure Lorentzian $`O(4, 2; Z)`$

On $`L_{4, 2} = D_{3, 1} + U`$ (ambient quadratic form $`Q(x_0, x_1, x_2, x_3, u, w) = -x_0^2 + x_1^2 + x_2^2 + x_3^2 + 2 u w`$ with $`x_0 + x_1 + x_2 + x_3`$ even, $`\det = +4`$, signature $`(4, 2)`$), points of the 5D Lorentzian $`AdS_5`$ hyperboloid $`Q(x) = -2`$ have non-compact stabilizer $`O(4, 1; Z)`$. Passing to the 8D Hermitian symmetric space of oriented negative-definite 2-planes in $`R^{4, 2}`$ yields the exact Bargmann-Hall-Wightman Forward Tube of 3+1D Lorentzian QFT:

```text
T_+ = { z = x + i y in C^4 | y_0 > 0, -y_0^2 + y_1^2 + y_2^2 + y_3^2 < 0 } = SO^+(4, 2) / (SO(4) x SO(2))
```

The Borel/Cayley biholomorphism maps every $`z in T_+`$ to the complex null line $`Z(z) = (z_0, z_1, z_2, z_3, -(1/2) eta(z, z), 1)`$ in $`C^6`$, satisfying exact nullity `<Z, Z> = 0` ($`maxErr = 8.88 \times 10^{-16}`$) and negative Hermitian norm `<Z, conj(Z)> = 2 eta(y, y) < 0` ($`maxErr = 4.44 \times 10^{-16}`$), so $`P(z) = span_R(\mathrm{Re} Z(z), \mathrm{Im} Z(z))`$ is an exact orthogonal negative-definite 2-plane. Every point in $`T_+`$ has a finite compact stabilizer in $`O(L_{4, 2})`$. Constructive enumeration of all lattice-preserving elements verifies two canonical finite-stabilizer points:

| Point in $`T_+`$ | Negative 2-Plane $`P cap L_{4,2}`$ | Positive Orthogonal $`P^{perp} cap L_{4,2}`$ | Roots in $`P^{perp}`$ | $`\vert Stab_O(L_{4,2})\vert`$ | $`\vert Stab_{\mathrm{SO}^+}(L_{4,2})\vert`$ |
| --- | --- | --- | ---: | ---: | ---: |
| $`z_0 = i sqrt(2) e_0`$ | $`<-4> + <-2>`$ | $`D_3 + A_1`$ ($`\det = 8`$) | 14 | 384 | 96 |
| $`z_* = (1 + i, 0, 0, 0)`$ | $`<-2> + <-2>`$ | $`D_4`$ 24-cell ($`\det = 4`$) | 24 | 3,072 | 768 |

Key verified properties of $`T_+`$:

1. At $`z_* = (1 + i, 0, 0, 0)`$, the orthogonal complement $`P_*^{perp} cap L_{4, 2}`$ is literally the 24-cell lattice $`D_4`$ ($`\det = +4`$, 24 norm-2 roots), with exact glue-preserving symmetry $`W(B_2) x W(B_4)`$ of order $`8 x 384 = 3{,}072`$ in $`O(L_{4, 2})`$ and $`Z_4 x \mathrm{SO}(B_4)`$ of order $`4 x 192 = 768`$ in $`\mathrm{SO}^+(L_{4, 2})`$.
2. Exact equivariance holds to machine precision for all 24 minimal Eichler-Siegel translations $`T_v`$ (`z -> z + v`, $`\mathrm{err} = 0.00 \times 10^{+0}`$), all 4 infinite-order integer Lorentz boosts $`Lambda_{xy}`$, $`Lambda_{yz}`$, $`Lambda_{zx}`$, $`Lambda_{111}`$ (`z -> Lambda z`, $`\mathrm{err} = 0.00 \times 10^{+0}`$), and proper conformal inversion $`J_+`$ (maps `T_+ -> T_+`, $`\mathrm{err} = 0.00 \times 10^{+0}`$).
3. The real Shilov boundary `y -> 0^+` is native Lorentzian $`D_{3, 1}`$ Minkowski space. Inside $`T_+`$, the Bergman Kahler metric derived from $`K = -\log(-eta(y, y))`$ is strictly positive definite ($`minEig = 0.036119`$ across the test grid), restricts on the purely imaginary cone `Fix(z -> -conj(z))` ($`x = 0, y in V_+`$) to the exact totally geodesic Riemannian product $`(dr/r)^2 + ds^2_{H^3}`$ ($`\mathrm{err} = 5.55 \times 10^{-17}`$), and restricts on the Wick involution locus $`Fix(sigma_W)`$ ($`z = (i r, x_1, x_2, x_3)`$) to the exact totally geodesic 4D hyperbolic space $`H^4_{\mathrm{Wick}}`$ with metric $`(dr^2 + dx_1^2 + dx_2^2 + dx_3^2) / r^2`$ ($`\mathrm{err} = 2.22 \times 10^{-16}`$).
4. Group-theoretic obstruction inside $`O(4, 2)`$: the maximal compact subgroup of $`\mathrm{SO}^+(5, 1)`$ is $`\mathrm{SO}(5)`$ ($`\dim = 10`$), which cannot embed into the maximal compact subgroup $`\mathrm{SO}(4) x \mathrm{SO}(2)`$ ($`\dim = 7`$) of $`\mathrm{SO}^+(4, 2)`$. Holding both 5D $`\{3, 3, 3, 4, 3\}`$ and Lorentzian $`O(4, 2; Z)`$ simultaneously therefore requires passing to rank 7.

### 1B. Exact Single 7D $`O(5, 2; Z)`$ Parent Lattice $`L_{5, 2} = D_4 + U + <-2>`$

Define the rank-7 even integer lattice $`L_{5, 2} = D_4 + U + <-2>`$ in coordinates $`(x_0, x_1, x_2, x_3, u, w, s) in Z^7`$ with $`x_0 + x_1 + x_2 + x_3`$ even and quadratic form:

```text
Q_{5, 2}(x_0, x_1, x_2, x_3, u, w, s) = x_0^2 + x_1^2 + x_2^2 + x_3^2 + 2 u w - 2 s^2
```

In its integer $`Z`$-basis, $`L_{5, 2}`$ has $`\det = +8`$, even diagonal, and signature $`(5, 2)`$. Exact `bigint` verification proves that $`L_{5, 2}`$ splits simultaneously as TWO orthogonal direct sums:

1. **Euclidean $`\{3, 3, 3, 4, 3\}`$ slice ($`s = 0 = e_s^{perp}`$, $`Q(e_s) = -2`$):** $`L_{5, 2} = L_{5, 1} + Z e_s`$, where $`L_{5, 1} = D_4 + U`$ matches $`GRAM_{V,33343}`$ identically ($`\det = -4`$, signature $`(5, 1)`$). All 6 $`[3, 3, 3, 4, 3]`$ Coxeter reflections lift globally into $`\mathrm{GL}(7, Z)`$ preserving $`L_{5, 2}`$, $`G_{5, 2}`$, and $`e_s`$, and satisfy all 15 Coxeter braid orders exactly.
2. **Lorentzian $`O(4, 2; Z)`$ slice ($`s = x_0 = v_+^{perp}`$, $`v_+ = (2, 0, 0, 0, 0, 0, 1)`$, $`Q(v_+) = +2`$):** Because `<v, v_+> = 2(x_0 - s)` is even for every $`v in L_{5, 2}`$, the vector $`v_+`$ splits off orthogonally to give $`L_{5, 2} = L_{4, 2} + Z v_+`$ where $`Q|_{s=x_0} = -x_0^2 + x_1^2 + x_2^2 + x_3^2 + 2 u w`$ is literally $`D_{3, 1} + U`$ ($`\det = +4`$, signature $`(4, 2)`$). All 24 minimal $`T_v`$, all 4 boosts, $`J_+`$, all 24 $`K_v`$, and the pure-integer $`phi^4`$ hyperbolic element $`H_v`$ ($`\mathrm{Tr} = 12`$ on $`L_{5, 2}`$) lift globally into $`\mathrm{GL}(7, Z)`$ fixing $`v_+`$.
3. **Shared 5D intersection:** $`L_{5, 1} cap L_{4, 2} = \{x_0 = 0, s = 0\} = D_3 + U`$ ($`rank = 5`$, $`\det = -4`$, signature $`(4, 1)`$).
4. **Exact analytic Wick continuation and integer boost:** The 2-plane $`span(v_+, e_s)`$ has Gram matrix `[[2, -2], [-2, -2]]` ($`\det = -8`$, signature $`(1, 1)`$). Inside $`\mathrm{SO}(1, 1; C) < \mathrm{SO}(5, 2; C)`$, the complex rapidity $`psi_{\mathrm{Wick}} = \log(1 + sqrt(2)) + i pi/2`$ maps `e_E -> i e_L` and `e_s -> i v_+` ($`maxErr = 8.88 \times 10^{-16}`$) while fixing $`D_3 + U`$ pointwise. The real part $`\mathrm{Re}(psi_{\mathrm{Wick}}) = \log(1 + sqrt(2))`$ is exactly half the rapidity ($`arcosh(3) = 2 \log(1 + sqrt(2))`$, $`\mathrm{err} = 0.00 \times 10^{+0}`$) of the exact integer $`\mathrm{SO}^+(L_{5, 2})`$ boost ($`\mathrm{Tr} = 11`$) acting in the $`(x_0, s)`$ Wick plane.

### 1C. Single 12D Even Unimodular F-Theory Parent $`\mathrm{II}_{10, 2} = E_8 + U_1 + U_2`$

All lattices above embed primitively and isometrically into the unique rank-12 even unimodular lattice of signature $`(10, 2)`$, $`\mathrm{II}_{10, 2} = E_8 + U_1 + U_2`$ ($`\det = +1`$):

1. $`E_{10} = E_8 + U_1`$ sits primitively at $`u_2 = w_2 = 0`$.
2. $`L_{5, 2} = D_4 + U_1 + Z(u_2=1, w_2=-1)`$ embeds primitively and isometrically with orthogonal complement $`L_{5, 2}^{perp} cap \mathrm{II}_{10, 2} = D_4 + <+2>`$ ($`\det = +8`$, 26 norm-2 roots, exact glue index 8).
3. Both the direct $`L_{5, 1}`$ copy inside $`L_{5, 2}`$ and the $`E_6^{++}`$-folded $`\{3, 3, 3, 4, 3\}`$ copy inside $`E_{10}`$, as well as Lorentzian $`L_{4, 2} = D_{3, 1} + U_1`$, sit primitively and isometrically inside the same $`\mathrm{II}_{10, 2}`$.
4. **Honest boundary on $`\mathrm{II}_{10, 2}`$:** Because $`\mathrm{II}_{10, 2}`$ is even unimodular, no single norm-4 reflection ($`s_{r_4}`$) preserves $`\mathrm{II}_{10, 2}`$ individually (verified constructively), so $`[3, 3, 3, 4, 3]`$ acts inside $`W(\mathrm{II}_{10, 2})`$ via folded norm-2 pairs whereas it acts directly inside $`O(L_{5, 2})`$. Moreover, arithmetic containment in $`\mathrm{II}_{10, 2}`$ does not by itself eliminate $`(10, 2)`$ two-time ghosts or dynamically select the physical $`(3, 1)`$ slicing without an auxiliary-time constraint (as in F-theory elliptic fibrations).

---

## 2. Live `a -> 0` Nonlinear 3+1D $`D_4`$ Regge Calculus Convergence

### 2A. Exact Periodic 4-Simplex Triangulations ($`D_4`$ vs $`Z^4`$)

We construct periodic 4-simplex complexes of the 4-torus $`T^4 = [0, 1]^4`$ at resolutions $`N = 2, 3, 4, 5, 6`$ ($`a = 1/N`$) on both:

1. **$`D_4`$ 16-cell honeycomb $`\{3, 3, 4, 3\}`$** on $`Z^4 union (Z^4 + (1/2)^4)`$: $`2 N^4`$ vertices, $`6 N^4`$ regular 16-cells, each subdivided cleanly across one interior diagonal into 8 congruent 4-simplices ($`48 N^4`$ 4-simplices) without subdividing any of the 16 regular boundary tetrahedra.
2. **$`Z^4`$ Kuhn-Freudenthal control:** $`N^4`$ vertices and $`24 N^4`$ congruent Kuhn 4-simplices.

Every resolution ($`N = 2\text{–}6`$, up to 62,208 4-simplices on $`D_4`$) passes exact pseudomanifold closure (0 non-manifold 3-faces, every 3-simplex shared by exactly 2 4-simplices), exact Euler characteristic $`chi(T^4) = V - E + F - T + P = 0`$, exact flat deficit angle ($`\max|eps_t| = 1.78 \times 10^{-15}`$ on $`D_4`$, $`2.22 \times 10^{-15}`$ on $`Z^4`$), and exact unit flat volume ($`volErr \le 1.40 \times 10^{-12}`$). Geometrically, $`D_4`$ 16-cell 4-simplices are strictly superior in shape quality to $`Z^4`$ Kuhn 4-simplices:

| Metric | $`D_4`$ 16-Cell 4-Simplex | $`Z^4`$ Kuhn 4-Simplex | Ratio ($`D_4 / Z^4`$) |
| --- | ---: | ---: | ---: |
| Simplex fatness $`Vol_4 / l_{\mathrm{max}}^4`$ | 0.005208 | 0.002604 | 2.00x fatter |
| Canonical $`v_0`$-anchored edge-vector Gram condition number | 13.93 | 29.28 | 2.10x better conditioned |
| Edge aspect ratio $`l_{\mathrm{max}} / l_{\mathrm{min}}`$ | 1.4142 (`sqrt(2)`) | 2.0000 | tighter isotropic range |

Fatness $`Vol_4 / l_{\mathrm{max}}^4`$ (`2x`) and edge aspect ratio $`l_{\mathrm{max}} / l_{\mathrm{min}}`$ ($`sqrt(2) < 2`$) are intrinsic vertex-ordering-invariant simplex quality metrics, whereas the edge-vector Gram condition number $`kappa(G_{v_i})`$ depends on the choice of anchor vertex $`v_i`$ (for instance, anchoring the Kuhn simplex at $`v_2 = (1, 1, 0, 0)`$ decouples its Gram matrix into two 2D blocks with $`kappa = phi^4 = 6.854`$, while at the canonical origin $`v_0 = (0, 0, 0, 0)`$, $`kappa(G_{D4, v_0}) = 7 + 4 sqrt(3) < 14 < 29 < kappa(G_{Kuhn, v_0})`$).

### 2B. Geodesic Edge Lengths to $`O(a^6)`$ and Convergence across Three Nonlinear Curved 4D Metrics

Assigning exact $`O(a^6)`$-accurate geodesic squared edge lengths (incorporating both the $`(1/24) d_a d_b g`$ midpoint Hessian term and the `-(1/12) g(Gamma Delta Delta, Gamma Delta Delta)` geodesic-bending term, which are required to prevent $`O(1)`$ bias in 4D Regge action) and computing all 10 dihedral angles per 4-simplex via exact `4 x 4` Cholesky inverse Gram matrices, we measure $`S_{\mathrm{Regge}}(a) = sum_t A_t eps_t`$ against the exact continuum Einstein-Hilbert action $`I_{\mathrm{EH}} = (1/2) int_{T^4} sqrt(g) R d^4x`$:

| Curved 4D Metric | Continuum $`I_{\mathrm{EH}}`$ | $`\max\vert Weyl_{0101}\vert`$ | $`D_4`$ Slope $`p`$ (`N=3..6`) | $`Z^4`$ Slope $`p`$ (`N=3..6`) | $`\vert err_{D_4}\vert / \vert err_{\mathrm{Z4}}\vert`$ at `N=4` | $`D_4`$ Rel. Err at `N=6` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Metric A:** Conformal warped $`g = e^{2 phi} delta`$ ($`eps = 0.08`$) | $`+1.55026204`$ | 0.0000 | 1.9015 | 1.7105 | 0.5204 | 4.601% |
| **Metric B:** Unimodular $`\det(g) = 1`$ shear ($`eps_H = 0.14, eps_K = 0.12`$) | $`-0.67672208`$ | 0.8094 | 1.8147 | 1.9503 | 1.3560 | 9.273% |
| **Metric C:** Regularized 4D Schwarzschild well ($`m = 0.09, r_0 = 0.36`$) | $`-0.01826790`$ | 0.7278 | 1.8464 | 2.1419 | 0.3455 | 3.265% |

Every metric exhibits clean $`O(a^2)`$ Cheeger-Muller-Schrader convergence on $`D_4`$ ($`p = 1.81`$ to 1.90 over $`N = 3\text{–}6`$), including Metric B whose linearized Ricci scalar vanishes identically so the entire signal is purely nonlinear spin-2 shear with large Weyl curvature (0.8094), and Metric C where $`D_4`$ is `2.9x` to `3.0x` more accurate than $`Z^4`$ at matched grid spacing (3.27% vs 9.76% at $`N = 6`$).

### 2C. Schlafli Identity and Discrete Nonlinear Einstein Equations

1. **Exact Schlafli identity on curved 4D $`D_4`$:** Across all three curved metrics and 8 distinct edge orientations, 4th-order Richardson differentiation verifies $`\max |sum_t A_t (d eps_t / d l_e)| = 1.255 \times 10^{-11}`$, and the Schlafli-reduced first variation $`sum_e E_e (d l_e / ds)`$ (where $`E_e = sum_{t ni e} (d A_t / d l_e) eps_t`$ is the discrete nonlinear Regge equation) agrees with direct differentiation $`d S_{\mathrm{Regge}} / ds`$ to $`3.720 \times 10^{-8}`$.
2. **Convergence of discrete Regge equations to the continuum Einstein tensor:** Testing $`sum_e E_e (d l_e / ds)`$ against the continuum Einstein-Hilbert variation $`-(1/2) int sqrt(g) G^{mu nu} delta g_{mu nu} d^4x`$ over $`N = 3\text{–}6`$ on $`D_4`$:
   - Conformal perturbation on Metric A ($`continuum = +39.62219462`$): $`O(a^2)`$ convergence with slope **$`p = 1.8975`$**.
   - Transverse-traceless spin-2 shear perturbation on Metric B ($`continuum = -5.60696783`$): $`O(a^2)`$ convergence with slope **$`p = 1.7878`$**.

---

## 3. Conformal-Factor Wall, Higher-Derivative / Lorentzian Stabilization, and 4D FRG Flow

### 3A. Gibbons-Hawking-Perry Conformal-Factor Spectrum and Hamber-Williams Hinge Curvature-Squared Stabilization

1. **Full `32 x 32` curved $`D_4`$ conformal Hessian ($`N = 2`$, Metric A):** Evaluating $`H_E = -d^2 S_{\mathrm{Regge}} / d Omega_i d Omega_j`$ ($`8 pi G = 1`$) on all 32 vertices proves that **all 31 non-constant conformal eigenvalues are strictly negative**, spanning $`[-11.5407, -3.3259]`$ (with constant scaling mode $`-0.0634`$). This reproduces the Gibbons-Hawking-Perry Euclidean conformal-factor unboundedness directly on the curved 4D $`D_4`$ complex.
2. **Joint mode-subspace Hessian ($`N = 4`$ $`D_4`$):** Separating physical spin-2 TT graviton modes, conformal modes, and longitudinal diffeomorphisms gives:
   - Spin-2 transverse-traceless graviton mode: **$`+37.4903`$** (strictly positive in Euclidean $`S_E`$).
   - Conformal mode: **$`-106.8387`$** (strictly negative).
   - Pure longitudinal diffeomorphism mode: **$`+0.0006`$** ($`O(a^2)`$ gauge invariance, `1 / 60,000` of TT).
   - Canonical kinetic ratio per unit Frobenius norm `||delta g||_F^2`: **$`-1.4249`$**, closely tracking the exact 4D continuum ratio **$`-1.5000`$** (`-3/2`).
3. **Hamber-Williams hinge curvature-squared stabilization:** Adding the canonical Hamber-Williams hinge curvature-squared action $`S_{HW} = 4 sum_t (A_t eps_t)^2 / V_t`$ (which avoids the vertex-averaging checkerboard zero-mode trap) flips **all 31/31 non-constant conformal eigenvalues strictly positive** above the exact threshold **$`alpha_{\mathrm{crit}} = 7.2242 \times 10^{-4}`$**, reaching $`minEig = +4.4529`$ at $`2 alpha_{\mathrm{crit}}`$. In 4D, however, this hinge curvature-squared term approximates Riemann-squared $`int sqrt(g) R_{mu nu rho sigma}^2`$, which contains a nonzero Weyl-squared $`C^2`$ projection and therefore already carries the perturbative Stelle (1977) spin-2 ghost tension unless resolved non-perturbatively (unlike pure scalar $`int sqrt(g) R^2`$).
4. **Wick-free Lorentzian Fresnel phase:** On the conformal mode $`S_{\mathrm{Regge}}(q) = +c q^2`$ ($`c = +53.419`$), the Euclidean integral $`int \exp(+c q^2) dq`$ diverges exponentially, whereas deterministic Abel-regulated quadrature of the Lorentzian oscillatory integral $`int \exp(i c q^2) dq`$ converges to the exact Fresnel value `0.171479 + 0.171479 i` ($`numerical = 0.171522 + 0.171436 i`$, error $`6.06 \times 10^{-5}`$). In infinite dimensions, however, conditional Fresnel convergence does not construct a countably additive measure.

### 3B. Exact 4D Litim-Cutoff Wetterich / Reuter Functional RG Flow

Integrating the exact Type-II covariant Litim-cutoff $`d = 4`$ Einstein-Hilbert + matter FRG beta functions across six matter spectra yields:

| Matter Content $`(N_S, N_D, N_V)`$ | $`g_*`$ | $`lambda_*`$ | Critical Exponents $`(theta_1, theta_2)`$ | Rel. Dirs | IR to UV Flow | $`g(k_{\mathrm{UV}})`$ at $`0.231 M_{Pl,red}`$ |
| --- | ---: | ---: | --- | ---: | :---: | ---: |
| Pure 4D Gravity $`(0, 0, 0)`$ | 0.7073 | $`+0.1932`$ | `1.475 +- 3.043 i` | 2 | yes | $`2.121 \times 10^{-3}`$ ($`0.30\% g_*`$) |
| Standard Model + $`3 nu_R`$ ($`3 x 16_L`$ from $`\{3,3,3,4,3\}`$) $`(4, 24, 12)`$ | 4.1800 | $`-6.2377`$ | `(3.949, 2.099)` | 2 | yes | $`2.121 \times 10^{-3}`$ ($`0.05\% g_*`$) |
| Standard Model minimal `(4, 22.5, 12)` | 3.2172 | $`-4.3931`$ | `(3.926, 2.083)` | 2 | yes | $`2.121 \times 10^{-3}`$ ($`0.07\% g_*`$) |
| Minimal $`\mathrm{Spin}(10)`$ bulk $`(10, 24, 45)`$ | 0.2522 | $`+0.0551`$ | `(3.122, 2.252)` | 2 | yes | $`2.106 \times 10^{-3}`$ ($`0.83\% g_*`$) |
| Heavy-Higgs $`\mathrm{Spin}(10)`$ $`(10_H + 126bar_H)`$ $`(262, 24, 45)`$ | 0.0640 | $`+0.4129`$ | `(27.217, 4.917)` (near $`lambda=1/2`$ pole) | 2 | yes | $`2.136 \times 10^{-3}`$ ($`3.34\% g_*`$) |
| Over-scalarized SM $`(34, 24, 12)`$ (DEP bound) | none | none | UV fixed point destroyed | 0 | no | n/a |

Two quantitative conclusions stand out:

1. For Pure Gravity, Standard Model $`3 x 16_L`$ (the exact 3-colored 5-orthoplex spectrum), and Minimal $`\mathrm{Spin}(10)`$ ($`45 + 3 x 16_L + 10_H`$), a UV non-Gaussian fixed point with two UV-attractive directions exists and connects smoothly by RK4 integration to a tiny positive IR cosmological constant $`Lambda_{\mathrm{IR}} > 0`$ and physical $`G_N`$. At the $`D_4`$ UV cutoff $`k_{\mathrm{UV}} = 0.231 M_{Pl,red}`$, the dimensionless Newton coupling $`g(k_{\mathrm{UV}}) = 2.12 \times 10^{-3}`$ is below 1% of $`g_*`$, placing the $`D_4`$ lattice squarely in the weakly coupled semiclassical EFT window.
2. The Dona-Eichhorn-Percacci scalar screening bound appears sharply in two forms: pushing scalar count to $`N_S = 262`$ ($`10_H + 126bar_H`$) drives the $`\mathrm{Spin}(10)`$ fixed point into the singular `lambda_* = 0.413 -> 1/2` pole regime ($`theta_1 = 27.2`$, signaling Einstein-Hilbert truncation breakdown), while adding 30 scalars to the Standard Model ($`N_S = 34, N_D = 24, N_V = 12`$) destroys the UV fixed point outright.

---

## 4. Honest Separation of Closed Results vs Irreducible Open Walls

### Closed and Verified

1. **Single arithmetic/geometric unification of $`O(5, 1; Z)`$ and $`O(4, 2; Z)`$:** Pure Lorentzian $`O(4, 2; Z)`$ acquires finite compact stabilizers (3,072 / 768 with exact 24-cell $`D_4`$ orthogonal complement at $`z_* = (1+i, 0, 0, 0)`$) on the Forward Tube $`T_+ = \mathrm{SO}^+(4, 2) / (\mathrm{SO}(4) x \mathrm{SO}(2))`$, and both $`\{3, 3, 3, 4, 3\}`$ ($`L_{5, 1}`$) and $`D_{3, 1} + U`$ ($`L_{4, 2}`$) sit as exact orthogonal direct summands inside ONE 7D lattice $`L_{5, 2} = D_4 + U + <-2>`$ (linked by an exact $`\mathrm{SO}(1, 1; C)`$ Wick continuation) and ONE 12D even unimodular parent $`\mathrm{II}_{10, 2} = E_8 + U_1 + U_2`$.
2. **Classical `a -> 0` nonlinear 3+1D $`D_4`$ Regge convergence:** Exact $`O(a^2)`$ convergence of both the 4D Regge action and the Schlafli-reduced discrete nonlinear Regge equations to smooth Einstein-Hilbert gravity across conformally warped, unimodular shear (nonzero Weyl), and isotropic Schwarzschild-like metrics on genuine periodic 4-simplex $`D_4`$ complexes.
3. **Conformal-factor diagnosis, Hamber-Williams hinge curvature-squared UV stabilization, and 4D FRG flow:** Direct numerical reproduction of the 31-mode GHP instability, canonical `-3/2` conformal/TT Frobenius ratio, full 31-mode UV stabilization via Hamber-Williams hinge curvature-squared $`4 sum_t (A_t eps_t)^2 / V_t`$ (with its 4D Riemann-squared / $`C^2`$ Stelle ghost tension explicitly noted), conditional Fresnel Lorentzian convergence, and exact 4D Litim FRG trajectories confirming weak coupling $`g(k_{\mathrm{UV}}) << g_*`$ at $`k_{\mathrm{UV}} = 0.231 M_{Pl,red}`$ for SM $`3 x 16_L`$ and Minimal $`\mathrm{Spin}(10)`$.

### Irreducible Remaining Open Walls

1. **Non-perturbative 3+1D continuum quantum gravity measure:** Proving existence of a rigorous, non-perturbative, reflection-positive (or unitarily causal), diffeomorphism-invariant continuum `a -> 0` path-integral measure over 4D metrics beyond finite-dimensional FRG truncations, classical Regge convergence, and 1D Fresnel integrals remains an unsolved universal problem in mathematical physics.
2. **Higher-derivative unitarity vs Euclidean boundedness trade-off:** The Hamber-Williams hinge curvature-squared term $`4 sum_t (A_t eps_t)^2 / V_t`$ stabilizes Euclidean UV conformal fluctuations, but in 4D it approximates Riemann-squared $`int sqrt(g) R_{mu nu rho sigma}^2`$ (containing a nonzero Weyl-squared $`C^2`$ projection) and therefore already carries the perturbative Stelle (1977) spin-2 ghost tension unless controlled non-perturbatively (unlike pure scalar $`int sqrt(g) R^2`$). Conversely, conditional Lorentzian $`e^{i S_{\mathrm{Regge}}}`$ oscillation does not by itself supply a countably additive infinite-dimensional measure.
3. **Dynamical selection of the physical $`(3, 1)`$ slice inside $`L_{5, 2} subset \mathrm{II}_{10, 2}`$:** Arithmetic containment in signature $`(5, 2)`$ and $`(10, 2)`$ unifies the Euclidean and Lorentzian symmetry groups cleanly, but does not dynamically explain why the physical universe selects the $`(3, 1)`$ slicing without two-time ghosts.
