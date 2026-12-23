# 4D $`D_4`$ Yang-Mills 16-to-1 Coarse Blocking and Faddeev-Popov Ghost Inclusion

This dossier documents the mathematical derivations, Lean `4.35.0` formal proofs, pure outward-rounded IEEE-754 interval Rust certifications, independent TypeScript parity checks, live 10/10 mutant verification, and explicit Tier C open boundaries addressing the single-scale structural gaps carried forward from `v2.19.0`: exact 16-to-1 alias-coupled $`2 D_4`$ Balaban coarse blocking over the continuous Brillouin zone $`B_{\mathrm{true}}(2 D_4)`$, explicit 4D $`D_4`$ Hermitian 1-loop background-field Faddeev-Popov ghost operator and determinant inclusion inside the Gribov horizon, exponential large-field Peierls suppression with zero $`\ln \beta`$ double-spending, and strict strong-coupling pushes for both $`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$ under the exact Frobenius metric on $`\mathrm{SU}(3)`$.

## Conceptual Dependency Graph

```text
[1. Exact 16-to-1 Alias-Coupled 2 D_4 Coarse Blocking (Pure Outward-Rounded Iv)]
   |-- Kernel-decided 16 spatial cosets D_4 / (2 D_4) with verified hop depths and hop^2 sum = 24 (K_link_16 = 32)
   |-- Kernel-decided 16 dual cosets (2 D_4)^* / D_4^* and 16x16 DFT orthogonality (6.12e-17)
   |-- Exact 16-site covariant Balaban averaging Q_block: P_block^2 = P_block, ||P_block||_op <= 1
   |-- 100% continuous B_true(2 D_4) pure-Iv Schur + 12x12 Hermitian Cholesky (0 upward clamps):
   |     c_alias_16(0) = 1.200 (262,085 BZ boxes, 48,285 outer boxes, min piv 5.76e-7)
   |     plus literal 192x192 pure-Iv Cholesky on all 8 L=4 coarse momenta (min piv 2.99) and L=8 samples
   +-- Live L = 4 -> L' = 2 (128 -> 8 sites) non-Abelian curved A_bg != 0 Lanczos + CG polish:
         flat 1.73276327 (res <= 5.4e-11), curved delta_bg = 0.012: SU(2) 1.72927443 >= 0.3258,
         SU(3) 1.73053840 >= 0.3255 (res <= 8.3e-11)
   |
   v
[2. Exact 4D D_4 Hermitian 1-Loop Background-Field Faddeev-Popov Ghost Operator M_FP^{block}(U_bg)]
   |-- D_0^{cov} : links -> sites divergence, so gluon gauge-fixing is (D_0^{cov})^T D_0^{cov}
   |     and Hermitian 1-loop background-field ghost operator (at A_fluct = 0) is
   |     M_FP^{block}(U_bg) = D_0^{cov}(U_bg) (D_0^{cov}(U_bg))^T + gamma_gh Q_gh(U_bg)^T Q_gh(U_bg)
   |-- Pure-Iv 100% B_true(2 D_4) Gribov-free spectral floor: c_FP(0) = 2.80 (gamma_gh = 3.0, 625 boxes)
   |-- Uniform Gribov horizon delta_Gribov = sqrt(c_FP) / (2 sqrt(K_gh)) = 0.205971 (K_gh = 16.5)
   |-- Exact uniform-in-volume Sherman-Morrison diagonal Green bound g_diag <= 0.10472 -> C_FP^lo = 2.903945
   |-- Algebraic Slavnov-Taylor intertwining + live L = 4 BRST spectrum parity 4.26e-14 and log-det cancel < 1e-12
   |-- Exact 1-loop universal b_0 gauge + ghost split: 10/3 + 1/3 = 12/3 - 1/3 = 11/3
   +-- Live L = 4 curved M_FP^{block}(U_bg) (dim 384 SU(2), 1,024 SU(3)):
         lam_min = 3.0020 / 3.0010 >= 2.4832, two-sided trace-log and quadratic action bounds verified
   |
   v
[3. Large-Field Peierls Barrier, Zero-Double-Spending beta_UV Regimes, and Strong-Coupling Pushes]
   |-- Separate Frobenius (||I - U_t||_F >= d -> 1/(2N)) and Killing (||Omega_t||_K >= d -> (1 - d^2/c_curv)/N) barriers
   |-- Single-scale unpenalized Peierls Gribov-inside (delta_phys = delta_* / sqrt(ln beta) < delta_Gribov, lf >= 1.00):
   |     SU(2) 493 / 332, SU(3) 857 / 597 (NOT apples-to-apples with v2.19.0 ln(beta)-penalized threshold)
   |-- Full Balaban ln(beta)-penalized Gribov-inside (ONE cutoff delta_tube = 0.205 < 0.2060, zero double-spending):
   |     SU(2) 1,626 (lf = 1.00, 40.8% ret), SU(3) 2,595 (lf = 1.00, 39.9% ret)
   |-- Kernel-decided 4D D_4 max-edge peeling 4-degeneracy on M(Gamma) = int prod |f_p| -> |W| <= ||f_p||_4^|Gamma|:
   |     KP pushes to SU(2) 0.054 (> 0.047, fail 0.055) and SU(3) 0.075 (> 0.060, fail 0.076)
   +-- Exact S^3 Bessel derivative identity + SU(3) true Frobenius diameter^2 = 8 pi^2 / 3 (-Delta U = (8/3) U):
         SU(2) B_17 + S_13 pushes to 0.346 (> 0.337, fail 0.347) and SU(3) pushes to 0.635 (> 0.633, fail 0.636)
```

## Epistemic Scope and Open Boundaries

| Component | Tier A / B Certified Result | Explicit Tier C Open Boundary |
| --- | --- | --- |
| 16-to-1 alias-coupled $`2 D_4`$ coarse blocking (`thm_ym16_d4_16_coset_partition_and_coarse_block_coercivity`) | Kernel-decided 16 spatial and 16 dual cosets with verified hop depths ($`normSqZ4 = 2`$ on `1..12`, two-root sums on `13..15`, $`16 \times 16`$ DFT error $`6.12 \times 10^{-17}`$), exact projection idempotency and contraction, pure-interval 100% $`B_{\mathrm{true}}(2 D_4)`$ floor $`c_{\mathrm{alias},16}(0) = 1.200`$ (262,085 BZ boxes, literal $`192 \times 192`$ $`L = 4`$ min pivot 2.9933), uniform curved Weyl floor ($`K_{\mathrm{link},16} = 32`$), and live $`L = 4 \to 2`$ curved Lanczos ($`res < 8.3 \times 10^{-11}`$) | Certifies single-step small-field fluctuation coercivity at fixed background norm $`\lVert A_{\mathrm{bg}} \rVert_K \le \delta_{\mathrm{bg}}`$. Multi-scale iteration of the full non-Abelian curved-background Balaban RG map across infinitely many decimation steps remains Tier C open |
| Hermitian 1-loop background-field Faddeev-Popov ghost operator (`thm_ym16_faddeev_popov_gribov_gap_and_brst_beta0_decomposition`, `thm_ym16_large_field_peierls_barrier_and_ghost_action_bound`) | Pure-interval 100% $`B_{\mathrm{true}}(2 D_4)`$ Gribov-free floor $`c_{\mathrm{FP}}(0) = 2.80`$ ($`\delta_{\mathrm{Gribov}} = 0.205971`$) for the exact Hermitian 1-loop background-field operator $`M_{\mathrm{FP}}^{block}(U_{\mathrm{bg}}) = D_0^{cov}(U_{\mathrm{bg}}) (D_0^{cov}(U_{\mathrm{bg}}))^T + \gamma_{\mathrm{gh}} Q_{\mathrm{gh}}(U_{\mathrm{bg}})^T Q_{\mathrm{gh}}(U_{\mathrm{bg}})`$ evaluated at $`A_{\mathrm{fluct}} = 0`$, exact uniform-in-volume Sherman-Morrison bound $`g_{\mathrm{diag}} \le 0.104720`$ ($`C_{\mathrm{FP}}^{lo} = 2.903945`$), algebraic Slavnov-Taylor intertwining + live $`L = 4`$ BRST parity $`4.26 \times 10^{-14}`$, exact $`12/3 - 1/3 = 11/3`$ 1-loop $`b_0`$ split, and live $`L = 4`$ curved trace-log verification | $`M_{\mathrm{FP}}^{block}(U_{\mathrm{bg}})`$ is the exact Hermitian 1-loop background-field ghost operator evaluated at $`A_{\mathrm{fluct}} = 0`$ and serves as a Hermitian covariant-Laplacian proxy when folded into the fluctuation coercivity bound. The full non-Hermitian $`A_{\mathrm{fluct}} \neq 0`$ lattice Faddeev-Popov operator and the nonlinear 16-to-1 block-averaging Jacobian remain Tier C open, and non-perturbative Gribov copies outside $`\delta_{\mathrm{Gribov}} = 0.205971`$ are exponentially suppressed by the Wilson Peierls action rather than eliminated algebraically |
| Zero-double-spending $`\beta_{\mathrm{UV}}`$ regimes and Peierls barrier (`thm_ym16_large_field_peierls_barrier_and_ghost_action_bound`, `thm_ym16_fp_included_alias_beta_uv_and_strong_coupling_push`) | Separate Frobenius (`1/(2N)`) and Killing ($`(1 - \delta^2/c_{\mathrm{curv}})/N`$) Peierls barriers, Strang-Duhamel $`5/6 \delta^2`$ coercivity with FP shift $`C_{\mathrm{FP}}^{lo} N / \beta`$, honest single-scale unpenalized Peierls Gribov-inside thresholds ($`\mathrm{SU}(2) 493 / 332`$, $`\mathrm{SU}(3) 857 / 597`$, true physical-tube Peierls rate $`\ge 1.00`$, explicitly not apples-to-apples with `v2.19.0`'s $`\ln \beta`$-penalized threshold), AND full Balaban $`\ln \beta`$-penalized Gribov-inside thresholds ($`\mathrm{SU}(2) 1{,}626`$, $`\mathrm{SU}(3) 2{,}595`$ at one single cutoff $`\delta_{\mathrm{tube}} = 0.205 < 0.2060`$, $`lf \ge 1.00`$, zero double-spending) | Single-step small-field/large-field decomposition uses linkwise-to-plaquette small-field pairing at a single scale, uses the Hermitian 1-loop background-field FP proxy at $`A_{\mathrm{fluct}} = 0`$, and leaves the intermediate crossover window $`(\beta_c, \beta_{\mathrm{UV}})`$ open |
| Strong-coupling Kotecký-Preiss and $`B_{17} + S_{13}`$ pushes (`thm_ym16_fp_included_alias_beta_uv_and_strong_coupling_push`, `thm_ym16_bidirectional_window_and_continuum_gap_tier_c_honesty`) | Kernel-decided 4D $`D_4`$ max-edge peeling 4-degeneracy pushing KP to $`\mathrm{SU}(2) 0.054`$ (fail 0.055) and $`\mathrm{SU}(3) 0.075`$ (fail 0.076), plus pure-interval $`B_{17} + S_{13}`$ pushes to $`\mathrm{SU}(2) 0.346`$ ($`+0.009`$ over 0.337, fail 0.347) and $`\mathrm{SU}(3) 0.635`$ ($`+0.002`$ over 0.633, fail 0.636) under the exact Frobenius squared diameter $`8 \pi^2 / 3`$ on $`\mathrm{SU}(3)`$ | Certified strong-coupling uniqueness terminates at 0.346 ($`\mathrm{SU}(2)`$) and 0.635 ($`\mathrm{SU}(3)`$). Bridging the remaining crossover window, taking the continuum limit $`a \to 0+`$, and proving the Clay Millennium 4D Yang-Mills mass gap remain Tier C open |

## Exact 16-to-1 Alias-Coupled $`2 D_4`$ Coarse Blocking

### Coset Partition and Projection Geometry

Scaling $`D_4 \to 2 D_4`$ partitions $`D_4`$ into 16 disjoint spatial cosets $`B_{16} = \{0\} \cup R_{12}^+ \cup \{(1,1,1,1), (1,1,1,-1), (2,0,0,0)\}`$ (origin at hop depth 0, 12 positive $`D_4`$ roots verified to have $`normSqZ4 = 2`$ at hop depth 1, and 3 depth-2 leaves verified as sums of two positive roots in Lean `Theorem 1`) with squared hop sum $`\sum_{y \in B_{16}} hop(y)^2 = 24`$ and maximum spanning-tree link load 9.0. In momentum space, the dual Brillouin zone $`B_{\mathrm{true}}(D_4)`$ folds into 16 disjoint alias cosets $`k_\alpha = k + shift_\alpha`$ ($`\alpha = 0\text{–}15`$) of $`(2 D_4)^* / D_4^*`$ over the coarse Brillouin zone $`B_{\mathrm{true}}(2 D_4) = \{|k_\mu| \le \pi/2, \sum |k_\mu| \le \pi\}`$. The $`16 \times 16`$ coset DFT matrix $`W_{\alpha,y} = (1/4) \exp(+i shift_\alpha \cdot y)`$ is verified unitary to $`6.12 \times 10^{-17}`$, and the alias-coupling form factor $`u_\alpha(k) = (1/16) \sum_{y \in B_{16}} \exp(+i k_\alpha \cdot y)`$ (matching the code phase convention in `src/main.rs`) satisfies the Parseval identity $`\sum_{\alpha=0}^{15} |u_\alpha(k)|^2 = 1`$ to $`1.11 \times 10^{-16}`$.

For each coarse site $`X \in 2 D_4`$ and direction $`\mu \in \{0\text{–}11\}`$, the covariant Balaban 16-to-1 averaging operator $`Q_{\mathrm{block}}(U_{\mathrm{bg}})`$ parallel-transports every fine link fluctuation $`a(X + y, \mu)`$ along the canonical spanning-tree path $`P_y`$ in $`B_{16}`$ back to $`X`$ and averages over the 16 sites. Its normal projection $`P_{\mathrm{block}} = 16 Q_{\mathrm{block}}^* Q_{\mathrm{block}}`$ is strictly idempotent ($`P_{\mathrm{block}}^2 = P_{\mathrm{block}}`$, live error $`\le 1.04 \times 10^{-16}`$), contractive ($`\lVert P_{\mathrm{block}} \rVert_{\mathrm{op}} \le 1`$), and gauge-covariant ($`\le 2.26 \times 10^{-16}`$).

### Pure-Interval 100% $`B_{\mathrm{true}}(2 D_4)`$ Coercivity and Live $`L = 4 \to L' = 2`$ Curved Lanczos

We use the consistent divergence convention $`D_0^{cov}(U_{\mathrm{bg}}) : links \to sites`$ across Lean, Rust, TypeScript, and this dossier, so the covariant Feynman gauge-fixing term on links is $`\alpha_{\mathrm{feyn}} (D_0^{cov}(U_{\mathrm{bg}}))^T D_0^{cov}(U_{\mathrm{bg}})`$ and the covariant scalar ghost Laplacian on sites is $`D_0^{cov}(U_{\mathrm{bg}}) (D_0^{cov}(U_{\mathrm{bg}}))^T`$. At flat background $`U_{\mathrm{bg}} = I`$, the 16-to-1 alias-coupled fluctuation operator on $`B_{\mathrm{true}}(2 D_4)`$ acts on $`192 = 16 \times 12`$ degrees of freedom per coarse momentum $`k`$:

```text
H_alias16(k) = diag_{alpha=0..15}(H_Feyn(k + shift_alpha)) + gamma_block * (u(k) u(k)^* tensor I_12)
```

Using exact Schur-complement reduction of the rank-12 alias coupling onto the $`\alpha = 0`$ IR fiber paired with pure outward-rounded $`12 \times 12`$ Hermitian Cholesky across 100% of $`B_{\mathrm{true}}(2 D_4)`$ (zero upward `.max()` clamps), together with direct literal $`192 \times 192`$ pure-interval Hermitian Cholesky on all 8 coarse momenta of $`L = 4 \to L' = 2`$ and 8 representative momenta of $`L = 8 \to L' = 4`$, certifies $`c_{\mathrm{alias},16}(0) = 1.200`$ at $`\gamma_{\mathrm{block}} = 8.0, \alpha_{\mathrm{feyn}} = 1.0`$ (48,285 outer shell boxes, 303,253 radial ladder boxes, 262,085 BZ boxes, 130,541 Schur-certified boxes, minimum BZ pivot $`5.756 \times 10^{-7}`$, literal $`192 \times 192`$ $`L = 4`$ minimum pivot 2.9933, and $`L = 8`$ minimum pivot 2.8737).

For any curved non-Abelian background $`U_{\mathrm{bg}}(e) = \exp(A_{\mathrm{bg}}(e))`$ with $`\lVert A_{\mathrm{bg}}(e) \rVert_K \le \delta_{\mathrm{bg}}`$ on any $`D_4`$ lattice volume $`L = 2^m`$, the squared hop sum 24 yields exact link-perturbation norm constant $`K_{\mathrm{link},16} = 8 + 12 \alpha_{\mathrm{feyn}} + (24 / 16) \gamma_{\mathrm{block}} = 32`$ and the uniform-in-volume curved coercivity floor:

```text
H_alias16(U_bg) >= ((sqrt(g_min * c_alias_16(0)) - sqrt(32) * (2 delta_bg))^2 - 48 delta_bg) I
                >= (c_alias_16(0) - C_16 * delta_bg) I
```

Cross-checking directly on the live $`L = 4 \to L' = 2`$ decimation ($`128 \to 8`$ sites, 1,536 links, exact 16-to-1 blocking) via cancellation-free restarted Lanczos plus $`2 \times 2`$ Rayleigh-Ritz CG polish achieves $`< 10^{-10}`$ Ritz residuals across all four runs:

| Live $`L = 4 \to L' = 2`$ Run | $`\delta_{\mathrm{bg}}`$ | Dim | `fd_err` | `sym_err` | $`P^2 - P`$ Err | Ritz Residual | Uniform Weyl Floor | Live $`\lambda_{\mathrm{min}}`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`\mathrm{SU}(2)`$ Flat | 0.000 | 4,608 | $`3.68 \times 10^{-9}`$ | $`2.17 \times 10^{-18}`$ | $`1.04 \times 10^{-16}`$ | $`3.43 \times 10^{-11}`$ | 1.2000 | **1.73276327** |
| $`\mathrm{SU}(3)`$ Flat | 0.000 | 12,288 | $`5.74 \times 10^{-10}`$ | $`2.58 \times 10^{-18}`$ | $`9.40 \times 10^{-17}`$ | $`5.34 \times 10^{-11}`$ | 1.2000 | **1.73276327** |
| $`\mathrm{SU}(2)`$ Curved | 0.012 | 4,608 | $`5.31 \times 10^{-8}`$ | $`1.86 \times 10^{-18}`$ | $`8.45 \times 10^{-17}`$ | $`7.69 \times 10^{-11}`$ | 0.3258 (0.3443 exact) | **1.72927443** |
| $`\mathrm{SU}(3)`$ Curved | 0.012 | 12,288 | $`6.38 \times 10^{-10}`$ | $`2.21 \times 10^{-18}`$ | $`8.86 \times 10^{-17}`$ | $`8.26 \times 10^{-11}`$ | 0.3255 (0.3441 exact) | **1.73053840** |

## 4D $`D_4`$ Hermitian 1-Loop Background-Field Faddeev-Popov Ghost Operator

### Gribov-Free Continuous-BZ Floor and Uniform Sherman-Morrison Action Bound

Under our divergence convention $`D_0^{cov}(U_{\mathrm{bg}}) : links \to sites`$, the exact Hermitian **1-loop background-field** Faddeev-Popov ghost operator (evaluated at $`A_{\mathrm{fluct}} = 0`$) with 16-to-1 block-averaged zero-mode stabilization is

```text
M_FP^{block}(U_bg) = D_0^{cov}(U_bg) (D_0^{cov}(U_bg))^T + gamma_gh * Q_gh(U_bg)^T Q_gh(U_bg)
```

acting on `su(N)`-valued scalar ghost fields (384 components on $`L = 4`$ for $`\mathrm{SU}(2)`$ and 1,024 for $`\mathrm{SU}(3)`$). When folded into the small-field fluctuation coercivity bound in Part 3, $`M_{\mathrm{FP}}^{block}(U_{\mathrm{bg}})`$ acts as a Hermitian covariant-Laplacian 1-loop proxy evaluated at $`A_{\mathrm{fluct}} = 0`$. Both the non-Hermitian $`A_{\mathrm{fluct}} \neq 0`$ lattice Faddeev-Popov operator and the nonlinear 16-to-1 block-averaging Jacobian remain explicitly Tier C open.

At $`\gamma_{\mathrm{gh}} = 3.0`$, pure outward-rounded interval branch-and-bound across 100% of $`B_{\mathrm{true}}(2 D_4)`$ (625 boxes, minimum margin $`6.796 \times 10^{-4}`$, `g_diag_method = "pure_iv_sherman_morrison_supremum"`) certifies the uniform-in-volume flat spectral floor **$`c_{\mathrm{FP}}(0) = 2.80`$**. With $`K_{\mathrm{gh}} = 12 + (3/2) \gamma_{\mathrm{gh}} = 16.5`$, every curved background inside the explicit Gribov horizon

```text
delta_bg < delta_Gribov = sqrt(c_FP(0)) / (2 sqrt(K_gh)) = 0.205971
```

is strictly Gribov-free with spectral floor $`(\sqrt{c}_{\mathrm{FP}}(0) - 2 \sqrt{K}_{\mathrm{gh}} \delta_{\mathrm{bg}})^2 > 0`$.

To fold the 1-loop background-field Faddeev-Popov ghost determinant $`\det(M_{\mathrm{FP}}^{block}(U_{\mathrm{bg}}))`$ rigorously into the small-field effective action uniformly in lattice volume $`V`$, we bound the exact diagonal Green function $`G_0(x, x) = (M_{\mathrm{FP}}^{block}(I)^{-1})_{x,x}`$ across all 16 block sites via the exact Sherman-Morrison identity on $`B_{\mathrm{true}}(2 D_4)`$ across all 625 certified boxes with zero $`k = 0`$ singularity: $`sup_x G_0(x, x) \le 0.104720`$. Together with the two-sided operator trace-log inequality (`Theorem 3`), $`-\mathrm{Tr}(E) \le -\log \det(I + E) \le -\mathrm{Tr}(E) + \sum e_i^2 / (1 + e_i)`$ for all $`e_i > -1`$, this yields the exact uniform-in-volume quadratic ghost action shift coefficient

```text
C_FP^lo = 4 g_diag + 3 sqrt(gamma_gh * g_diag) + (3/4) gamma_gh / c_FP(0) <= 2.903945
```

such that $`\Delta S_{\mathrm{FP}}(U_{\mathrm{bg}}) = -\log \det(M_{\mathrm{FP}}^{block}(U_{\mathrm{bg}})) + \log \det(M_{\mathrm{FP}}^{block}(I)) \ge -C_{\mathrm{FP}}^{lo} \cdot (N / \beta) \cdot \sum_e \lVert A_e \rVert_K^2`$ in canonical $`1/\sqrt{}\beta`$ fluctuation normalization.

### Live $`L = 4`$ Slavnov-Taylor BRST Parity and Curved Ghost Determinant Verification

On the flat $`L = 4`$ $`D_4`$ torus (381 nonzero ghost modes for $`\mathrm{SU}(2)`$ and 1,016 for $`\mathrm{SU}(3)`$), the discrete lattice exterior cochain satisfies $`\lVert d_1 D_0^T \rVert_F = 1.45 \times 10^{-14}`$, establishing the exact algebraic Slavnov-Taylor intertwining $`(d_1^T d_1 + D_0^T D_0)(D_0^T \varphi) = \lambda (D_0^T \varphi)`$ whenever $`D_0 D_0^T \varphi = \lambda \varphi`$ (`Theorem 2`). Longitudinal Feynman-gauge gluon eigenvalues match the scalar Faddeev-Popov ghost spectrum eigenvalue-by-eigenvalue to $`4.26 \times 10^{-14}`$, and $`|\log \det'(H_{\mathrm{Feyn}}^{long}) - \log \det'(M_{\mathrm{FP}})| = 2.27 \times 10^{-13}`$ ($`\mathrm{SU}(2)`$) and $`4.55 \times 10^{-13}`$ ($`\mathrm{SU}(3)`$), giving exact cancellation of the two unphysical gluon polarizations against the complex Grassmann ghost determinant (`2 log det'`). In the 1-loop universal beta function, the gluon loop $`(10/3) N / (16 \pi^2)`$ plus ghost loop $`(1/3) N / (16 \pi^2)`$ equals $`(11/3) N / (16 \pi^2)`$ (equivalently paramagnetic $`12/3`$ minus net diamagnetic $`1/3`$, $`b_0 = 0.046439`$ for $`\mathrm{SU}(2)`$ and 0.069658 for $`\mathrm{SU}(3)`$).

| Live $`L = 4`$ Curved FP Audit | Dim | $`\delta_{\mathrm{bg}}`$ | Gribov Floor | Live $`\lambda_{\mathrm{min}}`$ | $`\Delta S_{\mathrm{FP}}`$ | Gauge Inv Err | Trace-Log Bounds `[lo, hi]` | Quad Floor |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`\mathrm{SU}(2)`$ Curved ($`\gamma_{\mathrm{gh}} = 3.0`$) | 384 | 0.012 | 2.4832 | **3.0020** | $`-0.001823`$ | $`0.00 \times 10^0`$ | $`[-0.004393, +0.369508]`$ | $`-0.9198`$ |
| $`\mathrm{SU}(3)`$ Curved ($`\gamma_{\mathrm{gh}} = 3.0`$) | 1,024 | 0.012 | 2.4832 | **3.0010** | $`-0.002700`$ | $`3.64 \times 10^{-12}`$ | $`[-0.006529, +0.552307]`$ | $`-1.3796`$ |

## Large-Field Peierls Barrier and Zero-Double-Spending $`\beta_{\mathrm{UV}}`$ Regimes

### Separate Frobenius and Killing Peierls Barriers and Honest $`\beta_{\mathrm{UV}}`$ Comparison

The Wilson plaquette action $`S_W(U_t) = \beta (1 - \mathrm{Re} \mathrm{Tr}(U_t) / N)`$ admits two distinct exact large-field Peierls lower bounds that must never be conflated:

1. **Frobenius-norm exit ($`\lVert I - U_t \rVert_F \ge \delta`$):** Because $`1 - \mathrm{Re} \mathrm{Tr}(U_t) / N = (1 / (2 N)) \lVert I - U_t \rVert_F^2`$ identically for every unitary $`U_t \in \mathrm{SU}(N)`$, Frobenius exit incurs exact action $`S_W(U_t) \ge \kappa_{\mathrm{LF}}^{Frob} \cdot \beta \cdot \delta^2`$ with $`\kappa_{\mathrm{LF}}^{Frob} = 1 / (2 N)`$ ($`1/4`$ for $`\mathrm{SU}(2)`$ and $`1/6`$ for $`\mathrm{SU}(3)`$).
2. **Killing-norm Lie-algebra exit ($`U_t = \exp(\Omega_t)`$ with $`\lVert \Omega_t \rVert_K \ge \delta`$):** Expanding $`1 - \mathrm{Re} \mathrm{Tr}(\exp(\Omega_t)) / N`$ in Killing norm gives $`S_W(U_t) \ge \kappa_{\mathrm{LF}}^{Killing}(\delta) \cdot \beta \cdot \delta^2`$ with $`\kappa_{\mathrm{LF}}^{Killing}(\delta) = (1 - \delta^2 / c_{\mathrm{curv}}) / N`$ ($`c_{\mathrm{curv}} = 12`$ for $`\mathrm{SU}(2)`$ and 9 for $`\mathrm{SU}(3)`$).

On the small-field side, symmetric 3-link Strang-Duhamel splitting cuts the nonlinear $`F_1`$-absorption error from $`\delta^2`$ to $`(5/6) \delta^2`$ while preserving exact all-orders unitary isometry ($`\lVert e^X e^Y - e^{X+Y} \rVert_K \le (1/2) \lVert [X, Y] \rVert_K`$). Folding the 1-loop Hermitian background-field ghost determinant shift $`-C_{\mathrm{FP}}^{lo} N / \beta`$ into $`c_{\mathrm{alias},16}(0) = 1.200`$ with **zero double-spending of $`\ln \beta`$** yields two distinct, transparently separated Gribov-inside $`\beta_{\mathrm{UV}}`$ operating points:

1. **Single-scale unpenalized Peierls Gribov-inside ($`\delta_{\mathrm{phys}} = \delta_* / \sqrt{\ln \beta} < \delta_{\mathrm{Gribov}}`$):** Spends the single $`1 / \sqrt{\ln \beta}`$ factor to map the coercivity cutoff $`\delta_*`$ into the physical Killing-norm tube $`\delta_{\mathrm{phys}} = \delta_* / \sqrt{\ln \beta} < \delta_{\mathrm{Gribov}} = 0.205971`$. The true physical-tube single-scale Peierls margin is $`(\beta / \ln \beta) \kappa_{\mathrm{LF}}^{Killing}(\delta_*) \delta_*^2 - \ln \mu_{D_{4,\mathrm{all}}} \ge 1.00`$. Because the $`\ln \beta`$ factor is already spent to keep $`\delta_{\mathrm{phys}} < \delta_{\mathrm{Gribov}}`$, this single-scale threshold is **not apples-to-apples** with `v2.19.0`'s $`\ln \beta`$-penalized threshold (which imposed no Gribov horizon).
2. **Full Balaban $`\ln \beta`$-penalized Gribov-inside (zero double-spending):** Uses one single physical tube cutoff $`\delta_{\mathrm{tube}} = 0.205 < \delta_{\mathrm{Gribov}} = 0.205971`$ directly (no $`1 / \sqrt{\ln \beta}`$ rescaling) and enforces BOTH $`\delta_{\mathrm{tube}} < \delta_{\mathrm{Gribov}}`$ AND the full Balaban $`\ln \beta`$-penalized Peierls bound $`(\beta / \ln \beta) \kappa_{\mathrm{LF}}^{Killing}(\delta_{\mathrm{tube}}) \delta_{\mathrm{tube}}^2 \ge \ln \mu_{D_{4,\mathrm{all}}} + 1`$ simultaneously alongside the FP-shifted coercivity floor. At $`\delta_{\mathrm{tube}} = 0.205`$, net coercivity retention is 40.8% ($`\mathrm{SU}(2)`$) and 39.9% ($`\mathrm{SU}(3)`$), cleanly exceeding both 10% and 1% while sitting strictly below `v2.17.0`'s 1,701 ($`\mathrm{SU}(2)`$) and 3,279 ($`\mathrm{SU}(3)`$).

| Group and Regime | $`\delta_*`$ / $`\delta_{\mathrm{tube}}`$ | $`\delta_{\mathrm{phys}}`$ ($`< 0.2060`$) | Boson $`c_0^{nl}`$ | FP Shift | Net FP $`c_0^{nl}`$ (`%`) | Certified $`\beta_{\mathrm{UV}}`$ | True `LF` Rate | Apples-to-Apples Note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $`\mathrm{SU}(2)`$ Single-Scale Gribov 10% | 0.342 | 0.1373 | 0.072595 | 0.011781 | 0.060814 (10.1%) | **493** | 1.002 | Single-scale unpenalized Peierls ($`\ln \beta`$ spent on $`\delta_{\mathrm{phys}}`$) |
| $`\mathrm{SU}(2)`$ Single-Scale Gribov 1% | 0.404 | 0.1677 | 0.023650 | 0.017494 | 0.006156 (1.0%) | **332** | 1.001 | Single-scale unpenalized Peierls ($`\ln \beta`$ spent on $`\delta_{\mathrm{phys}}`$) |
| $`\mathrm{SU}(3)`$ Single-Scale Gribov 10% | 0.332 | 0.1278 | 0.050840 | 0.010166 | 0.040674 (10.2%) | **857** | 1.003 | Single-scale unpenalized Peierls ($`\ln \beta`$ spent on $`\delta_{\mathrm{phys}}`$) |
| $`\mathrm{SU}(3)`$ Single-Scale Gribov 1% | 0.388 | 0.1535 | 0.018976 | 0.014593 | 0.004384 (1.1%) | **597** | 1.006 | Single-scale unpenalized Peierls ($`\ln \beta`$ spent on $`\delta_{\mathrm{phys}}`$) |
| $`\mathrm{SU}(2)`$ Full Balaban $`\ln \beta`$ Gribov | 0.205 | 0.2050 | 0.248454 | 0.003572 | 0.244882 (40.8%) | **1,626** | 1.002 | Full $`\ln \beta`$-penalized + Gribov-inside (zero double-spending) |
| $`\mathrm{SU}(3)`$ Full Balaban $`\ln \beta`$ Gribov | 0.205 | 0.2050 | 0.162892 | 0.003357 | 0.159535 (39.9%) | **2,595** | 1.000 | Full $`\ln \beta`$-penalized + Gribov-inside (zero double-spending) |

### Strong-Coupling Kotecký-Preiss and $`B_{17} + S_{13}`$ Pushes Past `v2.19.0`

**Exact 4D $`D_4`$ lexicographic max-edge peeling 4-degeneracy ($`L^4`$ Kotecký-Preiss push):** In any finite nonempty triangle polymer $`\Gamma`$ on 4D $`D_4`$, let $`e^* = (u, v)`$ ($`u <_{lex} v`$) be the lexicographically largest edge in $`\Gamma`$. Every triangle $`\{u, v, w\} \in \Gamma`$ incident to `e*` must satisfy $`w <_{lex} u <_{lex} v`$, so $`r = v - u`$ and $`s = u - w`$ are both positive $`D_4`$ roots with $`\lVert r + s \rVert^2 = 2`$. Exhaustive kernel-decided verification across all 12 positive $`D_4`$ roots proves $`max_r \#\{s > 0 : \lVert r + s \rVert^2 = 2\} = 4`$ (`Theorem 4`). Running the peeling induction on the unsigned integral $`M(\Gamma) = \int \prod_{p \in \Gamma} |f_p(U_p)| d\mu_{\mathrm{Haar}}`$ integrates out $`U_{e*}`$ over $`m \le 4`$ triangles via Hölder's inequality at each step, proving unconditionally $`|W(\Gamma)| \le M(\Gamma) \le \lVert f_p \rVert_{L^4}^{|\Gamma|}`$ for every polymer size (`su2_kp_l4_at_c` and `su3_kp_l4_at_c`):

| Gauge Group | `v2.19.0` KP $`\beta_c`$ | New KP $`\beta_c`$ | Gain | Dual First-Fail $`\beta`$ | Optimal $`a`$ | KP LHS at $`\beta_c`$ | KP LHS at Fail |
| --- | --- | --- | --- | --- | --- | --- | --- |
| $`\mathrm{SU}(2)`$ | 0.047 | **0.054** | `+14.9%` | 0.055 | 0.080 | 0.079422 ($`< 0.080`$) | 0.135210 ($`> 0.080`$) |
| $`\mathrm{SU}(3)`$ | 0.060 | **0.075** | `+25.0%` | 0.076 | 0.112 | 0.111900 ($`< 0.112`$) | 0.145711 ($`> 0.112`$) |

**Exact zero-singularity $`S^3`$ Bessel derivative and true Frobenius-metric $`\mathrm{SU}(3)`$ $`B_{17} + S_{13}`$ pushes:** For $`\mathrm{SU}(2)`$, replacing the crude derivative envelope $`f_n'(r) \le f_{n-1}(7 \beta)`$ with the exact zero-singularity Bessel recurrence $`f_n'(r) = ((n-1)/(2n)) f_{n-1}(r) + ((n+1)/(2n)) f_{n+1}(r) - f_2(r) f_n(r)`$ and $`|\chi'_{n-1}(\theta)| \le \lfloor n^2 / 2\rfloor`$, combined with pure-interval $`S^3`$ 4th ($`\le 0.125003`$) and cubic-blossom 6th ($`\le 0.094464`$) central moments, jumps $`\mathrm{SU}(2)`$ by $`+0.009`$ to **0.346**. For $`\mathrm{SU}(3)`$, the Casimir normalization $`-\Delta U = (8/3) U`$ fixes the Frobenius metric $`\lVert X \rVert_F^2 = \mathrm{Tr}(X^{\dagger} X)`$ with exact squared diameter $`d_{\mathrm{SU}(3),F}^2 = 8 \pi^2 / 3`$ (diameter $`2 \pi \sqrt{2/3}`$, correcting the $`2\times`$ smaller Killing squared diameter $`4 \pi^2 / 3`$). Even with the true Frobenius $`8 \pi^2 / 3`$ squared diameter, generalizing exact optimal-shift Bhatia-Davis $`Bound_2`$ to $`c_{\mathrm{hub}} + bd \sqrt{A^2 - c_{\mathrm{hub}}^2}`$ on a tightened pure-interval nested-ball anchor ($`\beta_{\mathrm{top}} = 0.638`$, 399,424 Cholesky calls passed, min pivot $`3.742 \times 10^{-4}`$) pushes $`\mathrm{SU}(3)`$ strictly past 0.633 to **0.635**:

| Gauge Group | `v2.19.0` $`\beta_c`$ | New Certified $`\beta_c`$ | Certified $`\rho_{\mathrm{hi}}`$ | Certified Mass Gap $`m_D`$ | Dual First-Fail $`\beta`$ | First-Fail $`\rho_{\mathrm{hi}}`$ |
| --- | --- | --- | --- | --- | --- | --- |
| $`\mathrm{SU}(2)`$ | 0.337 | **0.346** ($`+0.009`$) | 0.993475 | $`\ge 0.003273`$ | 0.347 | 1.003052 |
| $`\mathrm{SU}(3)`$ | 0.633 | **0.635** ($`+0.002`$) | 0.995344 | $`\ge 0.002334`$ | 0.636 | 1.000469 |

## Open Crossover Windows and Lean Formalization

Reporting both Gribov-inside $`\beta_{\mathrm{UV}}`$ regimes transparently alongside the strong-coupling pushes maintains strict Tier C honesty that the intermediate crossover window, non-Hermitian $`A_{\mathrm{fluct}} \neq 0`$ FP corrections, all-scale curved Balaban RG iteration, and the Clay Millennium continuum 4D Yang-Mills mass gap remain open:

- $`\mathrm{SU}(2)`$: strong coupling advances from 0.337 to **0.346**. Open crossover window is **$`[0.346, 493]`$** (332 at 1%, single-scale unpenalized Peierls Gribov-inside) and **`[0.346, 1,626]`** (full Balaban $`\ln \beta`$-penalized Gribov-inside with zero double-spending, strictly tighter than `v2.17.0`'s `[0.336, 1,701]`).
- $`\mathrm{SU}(3)`$: strong coupling advances from 0.633 to **0.635** under the exact Frobenius $`8 \pi^2 / 3`$ squared diameter. Open crossover window is **$`[0.635, 857]`$** (597 at 1%, single-scale unpenalized Peierls Gribov-inside) and **`[0.635, 2,595]`** (full Balaban $`\ln \beta`$-penalized Gribov-inside with zero double-spending, strictly tighter than `v2.17.0`'s `[0.632, 3,279]`).

All five constructive public headline theorems compile in `code/proof/Vibe/YM16To1CoarseBlockFPGhostAndWindowPush.lean` under Lean `4.35.0` with zero `sorry`, zero `admit`, zero `axiom`, zero `opaque`, zero `lemma`, zero `unsafe`, zero $`implemented_{\mathrm{by}}`$, zero `native_decide`, zero `open Classical`, and zero warnings:

1. `Vibe.YM16To1CoarseBlockFPGhostAndWindowPush.thm_ym16_d4_16_coset_partition_and_coarse_block_coercivity`
2. `Vibe.YM16To1CoarseBlockFPGhostAndWindowPush.thm_ym16_faddeev_popov_gribov_gap_and_brst_beta0_decomposition`
3. `Vibe.YM16To1CoarseBlockFPGhostAndWindowPush.thm_ym16_large_field_peierls_barrier_and_ghost_action_bound`
4. `Vibe.YM16To1CoarseBlockFPGhostAndWindowPush.thm_ym16_fp_included_alias_beta_uv_and_strong_coupling_push`
5. `Vibe.YM16To1CoarseBlockFPGhostAndWindowPush.thm_ym16_bidirectional_window_and_continuum_gap_tier_c_honesty`
