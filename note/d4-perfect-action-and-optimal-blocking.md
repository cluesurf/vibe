# Exact 4D $`D_4`$ Hasenfratz-Niedermayer Perfect Action and Optimal $`W(F_4)`$ Blocking

This note documents the exact 4D $`D_4`$ Hasenfratz-Niedermayer fixed-point (perfect) action and the convex-optimized $`W(F_4)`$-covariant 3-weight blocking kernel on the 16-site coset block $`B_{16} = D_4 / 2 D_4`$. Every analytical bound in Part 1 is certified in pure outward-rounded IEEE-754 interval arithmetic with zero upward clamps across 100% of the continuous coarse Brillouin zone $`B_{\mathrm{true}}(2 D_4)`$, independently cross-checked by a pure TypeScript interval mirror ($`< 10^{-9}`$ absolute / $`< 10^{-12}`$ relative parity across all checks and 10/10 live perturbed-computation mutants), and backed by five Lean `4.35.0` theorems (`0 sorry`, 0 axioms, `0 native_decide`, `0 classical`).

## Executive Summary

| Quantity | Baseline / Reference | New Certified Result | Improvement |
| --- | --- | --- | --- |
| $`W(F_4)`$ blocking kernel $`(w_0, w_1, w_2)`$ | Uniform `(1/16, 1/16, 1/16)` | Balanced `(2/5, 1/20, 0)` (global $`10^{-4}`$ winner) | Depth-2 leaf weight $`w_2 = 0`$, $`L_{\mathrm{max}}: 6 \to 4`$ |
| Polar remainder radius $`e_{\mathrm{coeff}} = E[L^2] + E[L]^2`$ | $`593/16 = 37.0625`$ | $`536/25 = 21.44`$ (`(3/10, 7/120, 0): 23.96`) | $`1.729\times`$ smaller |
| Polar Jacobian horizon $`\delta_{\mathrm{Jac}}`$ ($`\mathrm{SU}(2)`$ / $`\mathrm{SU}(3)`$) | 0.1558 / 0.1349 | 0.2048 / 0.1774 | `+31.5%` / `+31.5%` |
| 2-step $`\beta_{\mathrm{UV}}^{(2)}`$ on `v2.21.0` $`10^{-3}`$ $`\delta_0`$-grid ($`\mathrm{SU}(2)`$ / $`\mathrm{SU}(3)`$) | 26,989 / 47,422 | 19,063 / 32,995 | $`1.416\times`$ / $`1.437\times`$ lower |
| 2-step $`\beta_{\mathrm{UV}}^{(2)}`$ on refined $`10^{-4}`$ $`\delta_0`$-grid ($`\mathrm{SU}(2)`$ / $`\mathrm{SU}(3)`$) | 26,888 / 46,684 | 18,759 / 32,021 | $`1.433\times`$ / $`1.458\times`$ lower |
| Tree-level dispersion max error ($`\vert k\vert \le 1.4`$) | $`\mathbb{Z}^4: 0.1338`$, bare $`D_4: 0.0199`$ | $`D_4`$ Perfect: $`1.860 \times 10^{-6}`$ | $`10{,}685\times`$ vs $`D_4`$, $`71{,}903\times`$ vs $`\mathbb{Z}^4`$ |
| Universal $`C = 1`$ locality rate $`\gamma_{\mathrm{loc}}`$ (per $`a_{\mathrm{nn}}`$ / per $`V_{\mathrm{site}}^{1/4}`$) | $`\mathbb{Z}^4: 3.044`$ / 3.044 ($`\kappa = 4.1`$) | $`D_4: 3.584`$ / 3.013 ($`\kappa = 2.2`$) | `+17.7%` per $`a_{\mathrm{nn}}`$, matched (`-1.0%`) per $`V_{\mathrm{site}}^{1/4}`$ |
| Non-Abelian $`\mathrm{SU}(2)`$ true final-`c*` FP residual (train / held-out) | 4.2332 / 4.3129 (bare $`D_4`$ Wilson) | 0.0521 / 0.0728 ($`c^* = (0.0807, 0.0158, 0.0343)`$) | $`81.31\times`$ train / $`59.28\times`$ held-out |
| Wick-bubble spin-2 splitting $`\vert 1 - m_E / m_{T_2}\vert`$ at $`\vert q\vert = \pi/(2 a_{\mathrm{nn}})`$ | $`\mathbb{Z}^4: 1.01 \times 10^{-2}`$, $`D_4`$ Wilson: $`1.37 \times 10^{-4}`$ | $`D_4`$ 3-loop `c*`: $`6.14 \times 10^{-3}`$, exact $`G_{\mathrm{FP}}`$: $`9.08 \times 10^{-6}`$ | Exact $`G_{\mathrm{FP}}`$ $`15\times`$ vs $`D_4`$, $`1{,}113\times`$ vs $`\mathbb{Z}^4`$ |

## Part 1: Optimal $`W(F_4)`$-Covariant 3-Weight Blocking Kernel on $`B_{16}`$

### Coset Geometry and Exact Algebraic Moments

Under $`D_4 \to 2 D_4`$, the 16 spatial cosets of $`B_{16} = D_4 / 2 D_4`$ decompose into exactly three $`W(F_4)`$ orbits:

1. 1 origin coset $`(0, 0, 0, 0)`$, contributing 2-hop direct paths ($`L_0 = 2`$) with weight $`w_0`$.
2. 12 nearest-neighbor root cosets ($`r \in \Phi^+(D_4)`$), contributing 4-hop conjugated paths ($`L_1 = 4`$) with weight $`w_1`$.
3. 3 depth-2 leaf cosets $`(1, 1, 1, 1)`$, `(1, 1, 1, -1)`, and $`(2, 0, 0, 0)`$, contributing 6-hop paths ($`L_2 = 6`$) with weight $`w_2`$.

Every nonnegative normalized $`W(F_4)`$-covariant kernel satisfies $`w_0 + 12 w_1 + 3 w_2 = 1`$ ($`w_0, w_1, w_2 \ge 0`$). The exact path-length moments, Baker-Campbell-Hausdorff leading quadratic coefficient, polar remainder radius coefficient, Parseval norm $`W_2`$, linear Faddeev-Popov tree-load cross-term coefficient, and ghost-coupling constant $`K_{\mathrm{gh}}`$ are closed-form rational functions of $`(w_0, w_1, w_2)`$:

```text
E[L]           = 2 w₀ + 48 w₁ + 18 w₂
E[L²]          = 4 w₀ + 192 w₁ + 108 w₂
B(w)           = w₀ + 72 w₁ + 45 w₂          (exact leading 1/2 E[L(L-1)] BCH remainder)
E[L³]          = 8 w₀ + 768 w₁ + 648 w₂
e_coeff        = E[L²] + E[L]²
W₂(w)          = 16 (w₀² + 12 w₁² + 3 w₂²)
K_block²       = 192 (w₁² + w₂²)
K_gh(w)        = 12 + 3 K_block²(w)
L_cross(w)     = 16 (w₁ + 2 w₂)              (exact linear cross-term coefficient; 3 at uniform)
L_64(w)        = 64 (w₁² + 2 w₂²)            (exact quadratic tree-load coefficient; 3/4 at uniform)
C_FP^lo(w)     = 4 g_diag + L_cross(w) √(γ_gh g_diag) + L_64(w) γ_gh / c_FP(0)
```

At the uniform `v2.21.0` baseline $`w_{\mathrm{uni}} = (1/16, 1/16, 1/16)`$, these specialize identically to $`E[L] = 17/4`$, $`E[L^2] = 19`$, $`B = 59/8`$, $`E[L^3] = 89`$, $`L_{\mathrm{max}} = 6`$, $`e_{\mathrm{coeff}} = 593/16`$, $`W_2 = 1`$, $`K_{\mathrm{block}}^2 = 3/2`$, $`K_{\mathrm{gh}} = 33/2`$, $`L_{\mathrm{cross}} = 3`$, and $`L_{64} = 3/4`$. The polymer entropy constant $`\mu_{\mathrm{all}} = 14^{14} / 13^{13}`$ and $`\ln \mu_{\mathrm{all}}`$ are derived directly in pure `Iv` in both Rust and TypeScript with zero hardcoded literals.

### Exact Real-Axis Unitary Polar Remainder and $`10^{-3}`$ vs $`10^{-4}`$ Optimization

For $`\mathrm{SU}(N)`$ with real-axis norm factor $`r_0 = 1`$ ($`\mathrm{SU}(2)`$) or $`r_0 = 2 / \sqrt{3}`$ ($`\mathrm{SU}(3)`$), the nonlinear unitary polar remainder of the weighted 16-path block map satisfies $`\lVert \log Q_w(U) - D Q_w(1) A \rVert_K \le C_{\mathrm{nl}}(w, \delta) \delta^2`$ inside the real-axis invertibility disk $`e(w, \delta) = e_{\mathrm{coeff}}(w) r_0^2 \delta^2 < 1`$, $`s(w, \delta) = E[L] r_0 \delta < 1`$. Dropping the depth-2 leaf weight ($`w_2 = 0`$) eliminates every 6-hop path ($`L_{\mathrm{max}}: 6 \to 4`$), contracting `e_coeff` and $`C_{\mathrm{nl}}`$ sharply while preserving a strictly positive continuous-BZ alias-coupled coercivity floor $`c_{\mathrm{alias},16}(w) > 0`$.

On the `v2.21.0`-matched $`10^{-3}`$ $`\delta_0`$-grid, three zero-leaf kernels (`(8,1,0)/20`, `(12,1,0)/24`, and `(36,7,0)/120`) tie at 19,063 ($`\mathrm{SU}(2)`$) / 32,995 ($`\mathrm{SU}(3)`$) because the binding Step-1 Peierls constraint $`peierls_1(\beta_0, \delta_0) \ge 1`$ depends only on $`(\beta_0, \delta_0, \ln \mu_{\mathrm{all}})`$ once $`r_1 < r_{\mathrm{adm},\mathrm{max}}`$ closes at $`\delta_0 = 0.069`$ ($`\mathrm{SU}(2)`$) / 0.066 ($`\mathrm{SU}(3)`$). Refining the sweep to $`10^{-4}`$ across all kernels (including `uniform_baseline`) cleanly breaks the discretization tie and selects **`balanced_8_1_0_over_20` = `(2/5, 1/20, 0)`** as the true global minimum at 18,759 ($`\mathrm{SU}(2)`$) / 32,021 ($`\mathrm{SU}(3)`$), while **`high_coerc_36_7_0_over_120` = `(3/10, 7/120, 0)`** remains the strongest Pareto option when simultaneously widening $`\delta_{\mathrm{Gribov},\mathrm{NH}}`$ ($`0.1116 > 0.1108`$) and lowering 1-step $`\beta_{\mathrm{UV}}^{(1,NH)}`$ ($`6{,}710 < 6{,}850`$, $`10{,}590 < 10{,}809`$).

In `--mode full`, every kernel in the table below is certified across 100% of $`B_{\mathrm{true}}(2 D_4)`$ in pure outward-rounded `Iv` (0 upward clamps) AND verified via literal $`192 \times 192`$ pure-`Iv` Hermitian Cholesky across all 8 coarse $`L = 4`$ Bloch momentum sectors of $`2 D_4 / (4 \mathbb{Z})^4`$. In `--mode smoke`, skipped $`192 \times 192`$ checks honestly emit `direct_192_all8_certified: false` and `direct_192_min_piv: 0.0`.

| Kernel $`(p_0, p_1, p_2) / q`$ | `e_coeff` | `c_alias_16` | $`c_{\mathrm{FP}}(0)`$ | $`\delta_{\mathrm{Gribov},\mathrm{NH}}`$ | $`10^{-3}`$ $`\mathrm{SU}(2)`$ / $`\mathrm{SU}(3)`$ | $`10^{-4}`$ $`\mathrm{SU}(2)`$ / $`\mathrm{SU}(3)`$ | $`10^{-4}`$ Gain vs Uniform |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Uniform `(1, 1, 1) / 16` | 37.0625 | 1.200 | 2.800 | 0.1108 | 26,989 / 47,422 | 26,888 / 46,684 | $`1.000\times`$ / $`1.000\times`$ |
| No-leaf `(1, 1, 0) / 13` | 29.870 | 0.850 | 2.800 | 0.1128 | 22,532 / 37,884 | 21,844 / 37,884 | $`1.231\times`$ / $`1.232\times`$ |
| High-coerc `(36, 7, 0) / 120` | 23.960 | 0.850 | 2.600 | 0.1116 | 19,063 / 32,995 | 19,001 / 32,665 | $`1.415\times`$ / $`1.429\times`$ |
| Integer-moment `(12, 1, 0) / 24` | 19.000 | 0.500 | 2.060 | 0.1012 | 19,063 / 32,995 | 18,879 / 32,021 | $`1.424\times`$ / $`1.458\times`$ |
| **Balanced `(8, 1, 0) / 20`** | **21.440** | **0.650** | **2.340** | **0.1069** | **19,063 / 32,995** | **18,759 / 32,021** | **$`1.433\times`$ / $`1.458\times`$** |

### Live $`L = 4`$ Curved Jacobian Verification for `(8, 1, 0) / 20`

Direct curved gauge-link evaluation on the 16-path `(8, 1, 0) / 20` block map confirms every analytical bound with wide headroom:

- $`\mathrm{SU}(2)`$: unitarity error $`6.28 \times 10^{-16}`$, gauge covariance error $`5.40 \times 10^{-16}`$, Jacobian finite-difference error $`2.63 \times 10^{-12}`$, live $`C_{\mathrm{nl}}(0.08) = 0.2204 \le 8.3480`$, live $`\Delta S_{\mathrm{Jac}} / \delta^2 = 2.0641 \le 3.8562`$.
- $`\mathrm{SU}(3)`$: unitarity error $`7.77 \times 10^{-16}`$, gauge covariance error $`5.67 \times 10^{-16}`$, Jacobian finite-difference error $`1.07 \times 10^{-12}`$, live $`C_{\mathrm{nl}}(0.08) = 0.2174 \le 10.0618`$, live $`\Delta S_{\mathrm{Jac}} / \delta^2 = 2.9268 \le 15.4197`$.

## Part 2: Exact Classical 4D $`D_4`$ Hasenfratz-Niedermayer Perfect Action

### Canonical 24-Cell Voronoi Blocking Kernel $`u_{\mathrm{Vor}}(p)`$

On 4D $`D_4`$, the $`W(F_4)`$-invariant 49-site 24-cell Voronoi kernel sums over the origin (1), the 24 nearest-neighbor roots ($`r \in \Phi(D_4)`$, weight $`1/2`$ each), and the 24 second-shell vertices ($`v \in S_4`$, $`|v|^2 = 4`$, weight $`1/8`$ each):

```text
u_Vor(p) = (1/16) (1 + ∑_{a=1..12} cos(p · r_a) + (1/4) ∑_{b=1..12} cos(p · v_b))
```

This kernel satisfies $`u_{\mathrm{Vor}}(0) = 1`$, exact double zeros ($`u_{\mathrm{Vor}}(s_\alpha) = 0`$ and $`\nabla u_{\mathrm{Vor}}(s_\alpha) = 0`$) at all 15 nonzero coarse alias momenta $`s_\alpha \in (\pi D_4^*) / (2\pi D_4^*)`$ (proved directly in Lean `4.35.0` and verified numerically to $`< 10^{-15}`$), and exact partition of unity $`\sum_{\alpha=0\text{–}15} u_{\mathrm{Vor}}(k + s_\alpha) = 1`$. Defining $`\omega(q) = \prod_{j=1}^\infty u_{\mathrm{Vor}}(q / 2^j)`$ obeys $`\omega(2 q) = u_{\mathrm{Vor}}(q) \omega(q)`$, which guarantees exact quadratic RG fixed-point invariance at $`\kappa = \infty`$:

```text
G_0(2 k) = (1/4) ∑_{α=0..15} |u_Vor(k + s_α)|² G_0(k + s_α)
```

verified numerically to relative residual $`1.815 \times 10^{-7}`$. For Parseval-sum-1 non-overlapping blocking, adding a constant $`1 / \kappa`$ produces the exact geometric fixed point $`C_{\mathrm{FP}} = 4 / (3 \kappa)`$. For overlapping $`u_{\mathrm{Vor}}`$, $`G_{\mathrm{FP}}(k) = G_0(k) + 1 / \kappa`$ adds a strictly local contact term $`1 / \kappa`$ at $`r = 0`$ that optimizes real-space locality while leaving all $`t \ge 1`$ Euclidean time-slice propagators and the continuum dispersion pole $`E(k) = |k|`$ identically unchanged.

### Exact Continuum Dispersion Across All Directions

Extracting the pole energy $`E(k)`$ from the unfolded Euclidean time-slice propagator $`G_{\mathrm{FP}}(t, k)`$ across $`[1,0,0]`$, $`[1,1,0]`$, and $`[1,1,1]`$ up to $`|k| = 1.4`$ confirms zero tree-level cutoff artifacts:

| Direction and $`\vert k\vert`$ | Continuum $`E`$ | $`\mathbb{Z}^4`$ Bare Rel. Err | $`D_4`$ Bare Rel. Err | $`D_4`$ Perfect Rel. Err |
| --- | --- | --- | --- | --- |
| $`[1,0,0]`$, 0.35 | 0.35 | $`1.006 \times 10^{-2}`$ | $`3.040 \times 10^{-7}`$ | $`3.362 \times 10^{-9}`$ |
| $`[1,0,0]`$, 1.40 | 1.40 | $`1.338 \times 10^{-1}`$ | $`1.265 \times 10^{-3}`$ | $`1.860 \times 10^{-6}`$ |
| $`[1,1,0]`$, 1.40 | 1.40 | $`1.009 \times 10^{-1}`$ | $`1.589 \times 10^{-2}`$ | $`3.940 \times 10^{-7}`$ |
| $`[1,1,1]`$, 1.40 | 1.40 | $`8.984 \times 10^{-2}`$ | $`1.988 \times 10^{-2}`$ | $`1.626 \times 10^{-6}`$ |
| **Max across BZ** | `all` | **$`1.338 \times 10^{-1}`$** | **$`1.988 \times 10^{-2}`$** | **$`1.860 \times 10^{-6}`$** |

### All-Orbit Exponential Locality on $`D_4`$ vs $`\mathbb{Z}^4`$

Evaluating `rho_abs_max` across every distinct symmetry orbit in every shell (including multi-orbit shells $`D_4`$ $`r^2 = 4, 10, 12`$ and $`\mathbb{Z}^4`$ $`r^2 = 4`$) and tuning $`\kappa`$ to maximize the universal $`C = 1`$ minimax exponential decay rate gives:

- **Per nearest-neighbor hop ($`a_{\mathrm{nn}}`$: `√2` on $`D_4`$, 1 on $`\mathbb{Z}^4`$):** $`\gamma_{\mathrm{loc}}(D_4) = 3.584`$ ($`\kappa_{\mathrm{opt}} = 2.2`$) vs $`\gamma_{\mathrm{loc}}(\mathbb{Z}^4) = 3.044`$ ($`\kappa_{\mathrm{opt}} = 4.1`$), `+17.7%` sharper decay per hop on $`D_4`$.
- **Per matched 4-volume site-density scale ($`V_{\mathrm{site}}^{1/4} = 2^{1/4}`$ on $`D_4`$, 1 on $`\mathbb{Z}^4`$):** $`\gamma_{\mathrm{vsite}}(D_4) = 3.584 \times 2^{-1/4} = 3.013`$ vs $`\gamma_{\mathrm{vsite}}(\mathbb{Z}^4) = 3.044`$, matched within 1.0% at equal physical site density while enjoying exact $`W(F_4)`$ isotropy.

| $`D_4`$ Shell $`r^2`$ | $`\vert r\vert / a_{\mathrm{nn}}`$ | Multiplicity | $`\vert \rho_{\mathrm{FP}}(r) / \rho_{\mathrm{FP}}(0)\vert`$ (all-orbit max) | $`\exp(-3.5837 \vert r\vert / a_{\mathrm{nn}})`$ |
| --- | --- | --- | --- | --- |
| 0 | 0.000 | 1 | 1.000000 | 1.000000 |
| 2 | 1.000 | 24 | $`2.3226 \times 10^{-2}`$ | $`2.7774 \times 10^{-2}`$ |
| 4 | 1.414 | 24 | $`6.2946 \times 10^{-3}`$ | $`6.2946 \times 10^{-3}`$ |
| 6 | 1.732 | 96 | $`2.0076 \times 10^{-3}`$ | $`2.0151 \times 10^{-3}`$ |
| 8 | 2.000 | 24 | $`7.2450 \times 10^{-4}`$ | $`7.7139 \times 10^{-4}`$ |
| 10 | 2.236 | 144 | $`3.1481 \times 10^{-4}`$ | $`3.3099 \times 10^{-4}`$ |
| 12 | 2.449 | 96 | $`1.4202 \times 10^{-4}`$ | $`1.5407 \times 10^{-4}`$ |
| 14 | 2.646 | 192 | $`6.5759 \times 10^{-5}`$ | $`7.6249 \times 10^{-5}`$ |

## Part 3: Non-Abelian $`\mathrm{SU}(2)`$ Saddle-Point Blocking and Wick-Bubble Isotropy

### Exact $`W(F_4)`$ 3-Loop Action Census and Saddle-Point Minimization

Enumerating minimal $`W(F_4)`$-invariant gauge loops per $`D_4`$ site gives 32 triangles ($`1\times`$ continuum $`F^2`$), 48 planar 60/120-degree rhombi ($`6\times`$ continuum $`F^2`$), and 48 twisted 6-link chairs (12 orthogonal positive-root triples times 4 orientations, $`24\times`$ continuum $`F^2`$), yielding the exact tree-level continuum normalization $`c_1 + 6 c_2 + 24 c_3 = 1`$.

Solving the nonlinear $`\mathrm{SU}(2)`$ fixed-point saddle-point problem $`S_{\mathrm{FP}}(V) = min_U [S_{\mathrm{FP}}(U) + \kappa T_{D_4}(V, U)]`$ ($`\kappa = 2.0`$) via **Riemannian Barzilai-Borwein gradient descent with Armijo backtracking** and analytic $`\mathrm{SU}(2)`$ link gradients achieves:

- Analytic gradient finite-difference error: $`2.84 \times 10^{-10}`$.
- Exact gauge invariance $`|S_{\mathrm{FP}}(V^g) - S_{\mathrm{FP}}(V)| / S_{\mathrm{FP}}(V)`$: $`6.43 \times 10^{-14}`$ ($`< 10^{-13}`$).
- Maximum stationary gradient $`\lVert \nabla S \rVert_\infty`$: $`9.80 \times 10^{-8}`$.
- Fitted 3-loop $`W(F_4)`$ Perfect Action: $`c_1 = 0.080746`$, $`c_2 = 0.015824`$, $`c_3 = 0.034346`$ ($`c_1 + 6 c_2 + 24 c_3 = 1.000000000000`$).
- **True final-`c*` self-consistency residual** (re-minimizing $`min_U [S(U; c^*) + \kappa T(V, U)]`$ at final `c*`):
  - Training ensemble: 0.0521 vs bare $`D_4`$ Wilson 4.2332 (**$`81.31\times`$ reduction**).
  - Unseen held-out ensemble: 0.0728 vs bare $`D_4`$ Wilson 4.3129 (**$`59.28\times`$ reduction**).

### Free Massive Constituent-Gluon Wick-Bubble Rotational-Isotropy Diagnostic

To measure tree-level lattice rotational-symmetry breaking cleanly without Monte Carlo noise, we evaluate a deterministic zero-PRNG **free massive constituent-gluon Wick-bubble rotational-isotropy diagnostic** on the 26-point degree-5 $`O_h`$ Lebedev sphere shell at $`|q| = \pi / (2 a_{\mathrm{nn}})`$ across all four actions (explicitly NOT a non-perturbative $`L = 4`$ Monte Carlo or transfer-matrix glueball spectrum):

| Lattice Action | `m(0++)` | `m(2++ E)` | $`m(2++ T_2)`$ | Spin-2 Splitting $`\vert 1 - m_E/m_{T_2}\vert`$ | Dispersion Anisotropy $`\vert v_{110}/v_{100} - 1\vert`$ |
| --- | --- | --- | --- | --- | --- |
| Cubic $`\mathbb{Z}^4`$ Wilson | 1.2781 | 2.9187 | 2.9485 | $`1.011 \times 10^{-2}`$ | $`3.846 \times 10^{-2}`$ |
| Bare $`D_4`$ Wilson ($`c = (1, 0, 0)`$) | 1.2937 | 3.7054 | 3.7059 | $`1.367 \times 10^{-4}`$ | $`5.947 \times 10^{-4}`$ |
| Fitted 3-loop $`D_4`$ ($`c^* = (0.0807, 0.0158, 0.0343)`$) | 1.2801 | 3.5761 | 3.5543 | $`6.144 \times 10^{-3}`$ | $`2.860 \times 10^{-2}`$ |
| Exact infinite-range $`D_4`$ $`G_{\mathrm{FP}}`$ | 1.2999 | 3.3997 | 3.3998 | $`9.084 \times 10^{-6}`$ | $`3.121 \times 10^{-5}`$ |

Evaluating the actual fitted 3-loop action `c*` reveals an authentic physical tradeoff: the compact 3-loop fit places $`24 c_3 = 82.4\%`$ of its $`F^2`$ normalization into the 6-link twisted chair to achieve a $`59.3\times`$ held-out non-Abelian fixed-point residual drop on coarse $`L' = 2`$ fields, which remains $`1.65\times`$ more isotropic than cubic $`\mathbb{Z}^4`$ Wilson on spin-2 splitting ($`6.14 \times 10^{-3}`$ vs $`1.01 \times 10^{-2}`$) while trading away part of the bare $`D_4`$ triangle's $`W(F_4)`$ 5-design $`O(k^4)`$ isotropy ($`1.37 \times 10^{-4}`$). The exact infinite-range $`D_4`$ $`G_{\mathrm{FP}}`$ eliminates both $`O(k^4)`$ and $`O(k^6)`$ cutoff artifacts ($`9.08 \times 10^{-6}`$, $`15\times`$ below bare $`D_4`$ and $`1{,}113\times`$ below $`\mathbb{Z}^4`$).

## Part 4: Lean `4.35.0` Formalization and Epistemic Boundaries

The Lean module `code/proof/Vibe/D4PerfectActionAndOptimalBlocking.lean` compiles cleanly under Lean `4.35.0` (`0 sorry`, 0 axioms, `0 native_decide`, `0 open Classical`, 0 warnings) with five headline theorems:

1. `thm_dpab_weighted_b16_moments_and_polar_remainder`: exact algebraic moments, $`L_{\mathrm{cross}} = 16 (w_1 + 2 w_2)`$, $`K_{\mathrm{gh}}`$, and `e_coeff` for any normalized $`W(F_4)`$ kernel, specializing to $`593/16`$ (uniform), $`536/25`$ (`(2/5, 1/20, 0)`), $`599/25`$ (`(3/10, 7/120, 0)`), and 19 (`(1/2, 1/24, 0)`).
2. `thm_dpab_optimal_kernel_strict_beta_uv_reduction`: direct Lean `Real.sqrt` Fan-Hoffman separation from `kGh` (uniform fails at `1109/10000`, `(3/10, 7/120, 0)` passes at `1116/10000`, `(2/5, 1/20, 0)` passes at `1069/10000`), direct `polarECoeff` disk separation ($`\le 9/10`$ at optimal horizons vs $`> 9/10`$ past uniform horizons), scoped rational ratio verification of the `Iv`-certified $`10^{-3}`$ and $`10^{-4}`$ thresholds, and inverse-square Peierls scaling monotonicity.
3. `thm_dpab_fixed_point_rg_eigenvalue_and_continuum_dispersion`: direct Lean proof of $`u_{\mathrm{Vor}}(0) = 1`$ and exact double zeros $`u_{\mathrm{Vor}}(s_\alpha) = 0`$, $`\nabla u_{\mathrm{Vor}}(s_\alpha) = 0`$ at all 15 nonzero $`D_4`$ aliases, exact finite-shell quadratic RG invariance at $`\kappa = \infty`$, geometric fixed point $`C_{\mathrm{FP}} = 4 / (3 \kappa)`$ for non-overlapping Parseval-sum-1 blocking, zero-artifact continuum dispersion pole $`E = |k|`$, and kernel-decided 3-loop $`W(F_4)`$ census (32 triangles, 48 rhombi, 48 twisted 6-link chairs, `1 : 6 : 24` normalization).
4. `thm_dpab_d4_exponential_locality_envelope`: universal $`C = 1`$ exponential locality envelope monotonicity and stability plus exact rational verification of the all-orbit $`D_4`$ vs $`\mathbb{Z}^4`$ locality and dispersion hierarchy.
5. `thm_dpab_tier_c_quantum_perfect_action_boundary`: concrete mathematical Euclidean correlator boundary proving that $`G_{\mathrm{free}}(t) = 1 / (t + 1)^2`$ and $`G_{\mathrm{gapped}}(1, t) = \exp(-t)`$ are both strictly positive on $`[0, \infty)`$ and compatible with exact tree-level dispersion $`E = |k|`$, yet `G_free` violates every exponential decay bound `C exp(-m t)` ($`\forall m > 0, C > 0, \exists t : \mathbb{N}`$).

### Epistemic Boundaries (Tier C)

This work proves exact finite-step $`a \to 2a \to 4a`$ UV RG threshold reductions, exact classical tree-level fixed-point perfection, non-Abelian $`\mathrm{SU}(2)`$ saddle-point blocking fits on training and held-out ensembles, and free constituent-gluon Wick-bubble rotational-isotropy diagnostics. It does **not** run a non-perturbative Monte Carlo glueball spectrum, does **not** construct an all-orders non-perturbative quantum perfect action, and does **not** prove the continuum 4D Yang-Mills mass gap.

## Reproducibility

```sh
cargo test --manifest-path code/compute/physics/d4-perfect-action-and-optimal-blocking-rust/Cargo.toml
cargo test --release --manifest-path code/compute/physics/d4-perfect-action-and-optimal-blocking-rust/Cargo.toml
cargo run --release --manifest-path code/compute/physics/d4-perfect-action-and-optimal-blocking-rust/Cargo.toml -- --mode full --out code/compute/physics/d4-perfect-action-and-optimal-blocking-rust/results-full.json
npx tsx test/verify/d4-perfect-action-and-optimal-blocking.ts
```
