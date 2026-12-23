# High-Order 4D $`D_4`$ Makeenko-Migdal and Multi-Plane Reflection-Positivity SDP Bootstrap

**Scope:** Exact $`W(F_4)`$ versus $`B_4`$ non-backtracking closed Wilson-loop orbit enumeration on $`D_4`$ through perimeter $`L = 8`$ (cross-checked against independent 4D dynamic programming through $`L = 10`$), exact $`H_{23} = \{x_2 = x_3\}`$ diagonal link-hyperplane self-reflection proof for all crossing $`D_4`$ equilateral triangles, high-order $`L \le 8`$ Makeenko-Migdal Schwinger-Dyson and multi-plane Osterwalder-Seiler Reflection-Positivity SDP bounds across $`\beta \in [0.35, 6.00]`$ for $`\mathrm{SU}(2)`$, $`\mathrm{SU}(3)`$, and $`\mathrm{SU}(\infty)`$ on $`D_4`$ versus continuum-matched $`\mathbb{Z}^4`$, exact arbitrary-precision rational $`LDL^T`$ dual certificates verified in Rust, TypeScript `BigInt`, and the Lean `4.35.0` kernel (`Vibe.D4HighOrderLoopBootstrapSDP`) with constructive non-vacuity proofs for all six kernel SDP systems, finite-loop Creutz ratio and string-tension proxy bracketing, paired negative controls, and live $`L = 4`$ (256-site, 8,192-triangle) and $`L = 6`$ (1,296-site, 41,472-triangle) primitive $`D_4`$ torus $`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$ Monte Carlo cross-checks.

**Does not prove:** Closure of the infinite-perimeter $`L \to \infty`$ loop hierarchy, continuum $`a \to 0^+`$ scaling of finite-loop Creutz ratios, or a positive continuum 4D Yang-Mills mass gap ($`\Delta > 0`$).

**Model and Calibration Disclosure:** $`(k_{\mathrm{continuous}} = 0, k_{\mathrm{discrete}} = 0)`$ fitted parameters, zero unseeded randomness, and zero silent clamp sentinels. Floating-point boundary:
- **Pure SDP dual bounds ($`\mathrm{SU}(2)`$ lower/upper and $`\mathrm{SU}(3)`$ upper):** zero floating-point trust in the SDP solver itself. All SDP equality coefficients, PSD matrix entries, and dual $`LDL^T`$ witnesses are exact rational numbers verified in Rust `BigRational`, TypeScript `BigInt` (15/15 certificates: 9/9 sparse Lean-kernel + 6/6 full 62-variable $`L \le 8`$), and the Lean `4.35.0` kernel (9/9 sparse certificates), given conservatively outward-rounded rational heat-bath envelope constants ($`c_{\mathrm{hb}}`$ rounded down by $`-2 \times 10^{-6}`$, concave upper tangents rounded up by $`+2 \times 10^{-6}`$, and quadratic lower envelopes checked on a 4,096-point `f64` grid with explicit safety margin).
- **Combined Gibbs-Bogoliubov lower bounds ($`\mathrm{SU}(2)`$ at $`\beta \ge 2.00`$, $`\mathrm{SU}(3)`$ across all $`\beta`$, and $`\mathbb{Z}^4`$):** computed in `f64` via inductive convexity integration $`(F_{\mathrm{var}}(\beta) - F_{\mathrm{hi}}(\beta_0)) / (\beta - \beta_0)`$ with an explicit $`-10^{-6}`$ safety margin on $`F_{\mathrm{var}}(\beta)`$ and certified SDP upper bounds $`u_P^{hi}`$ on $`F_{\mathrm{hi}}`$.

## Part A: Exact $`W(F_4)`$ Orbit Compression Through $`L = 8`$ and $`H_{23}`$ Reflection Positivity

Every site of the 4D $`D_4`$ root lattice has 24 nearest-neighbor roots $`(\pm1, \pm1, 0, 0)`$ of squared norm 2 (12 undirected links per site, 8 equilateral triangles sharing each link, and 32 unique triangular plaquettes per site). The point symmetry group is the Weyl group $`W(F_4)`$ of order $`1{,}152 = 3 \times 384`$, three times larger than the hyperoctahedral group $`B_4`$ (384) of $`\mathbb{Z}^4`$.

Using stabilizer-pruned canonical enumeration cross-checked against independent exact 4D dynamic programming in both Rust and TypeScript, all non-backtracking closed Wilson loops through perimeter $`L = 8`$ yield:

| Lattice | Perimeter $`L`$ | Raw Rooted NB Loops | Oriented Orbits | Unoriented Orbits | Compression Ratio |
| :---: | :---: | :---: | :---: | :---: | :---: |
| $`D_4`$ | 3 | 192 | 1 | 1 | $`192.0\times`$ |
| $`D_4`$ | 4 | 2,256 | 4 | 4 | $`564.0\times`$ |
| $`D_4`$ | 5 | 29,760 | 9 | 7 | $`4{,}251.4\times`$ |
| $`D_4`$ | 6 | 534,000 | 140 | 99 | $`5{,}393.9\times`$ |
| $`D_4`$ | 7 | 9,445,632 | 1,404 | 755 | $`12{,}510.8\times`$ |
| $`D_4`$ | 8 | 171,068,016 | 20,777 | 10,887 | $`15{,}713.1\times`$ |
| $`\mathbb{Z}^4`$ | 4 | 48 | 1 | 1 | $`48.0\times`$ |
| $`\mathbb{Z}^4`$ | 6 | 912 | 3 | 3 | $`304.0\times`$ |
| $`\mathbb{Z}^4`$ | 8 | 28,944 | 28 | 25 | $`1{,}157.8\times`$ |

At perimeter $`L = 8`$, $`W(F_4)`$ achieves $`15{,}713.1\times`$ orbit compression on $`D_4`$, which is $`13.57\times`$ higher than $`B_4`$ on $`\mathbb{Z}^4`$ ($`1{,}157.8\times`$). Exact 4D dynamic programming also counts raw non-backtracking closed walks at $`L = 9`$ and $`L = 10`$ on $`D_4`$ (3,183,951,360 and 60,435,920,160) versus $`\mathbb{Z}^4`$ at $`L = 10`$ (976,800).

### Unconditional $`H_{23}`$ Diagonal Link-Hyperplane Reflection Positivity

In addition to the coordinate site-hyperplane $`H_0 = \{x_0 = 0\}`$ (which no $`D_4`$ triangle crosses), reflection $`\Theta_{23}`$ across the diagonal hyperplane $`H_{23} = \{x_2 = x_3\}`$ (swapping $`x_2 \leftrightarrow x_3`$) is an exact lattice symmetry of $`D_4`$. Only two opposite roots $`\pm(0, 0, 1, -1)`$ cross $`H_{23}`$, forming a vertex-disjoint matching across the hyperplane that admits exact forest gauge-fixing ($`U_e = I`$ on all crossing links). Every equilateral triangle containing a crossing link (48/48 crossing triangles audited at genuine $`D_4`$ anchor sites in Rust, 16/16 root-pair checks in TypeScript, and universally proved in Lean `4.35.0`) places its third vertex strictly on $`H_{23}`$ ($`2 (s_2 - s_3) = r_2 - r_3`$), so $`\Theta_{23}`$ maps every crossing triangle onto itself with reversed orientation.

Consequently, $`H_{23}`$ Osterwalder-Seiler Reflection Positivity holds unconditionally for all $`\beta \ge 0`$ and every $`\mathrm{SU}(N)`$. Immediate rigorous consequences include:
- $`w_{4,a} \ge u_P^2 \ge 0`$ and $`w_{4,rhomb} \ge 0`$,
- $`R(2, 2) = w_{8,2\times2,rhomb} \ge 0`$ and $`S(2, 2) = w_{8,2\times2,sq} \ge S(1, 2)^2 \ge 0`$,
- $`T_- = 1 + 3 w_{4,a} + 3 w_{4,b} + w_{4,rhomb} \ge 1 + 7 u_P^2 \ge 1`$.

### Side-by-Side SDP Constraint Summary

- **$`D_4`$ $`\mathrm{SU}(2)`$ High-Order $`L \le 8`$ SDP:** 62 variables, 17 Schwinger-Dyson equalities (`SD(P)`, $`SD(P^2)`$, 3 $`L = 4`$ SD, 7 $`L = 5`$ SD, 5 $`L = 6`$ auxiliary SD), and 46 PSD blocks ($`H_0`$ and $`H_{23}`$ multi-plane RP Hankel blocks through half-space length 4, exact $`z^2`$ Mandelstam $`L \le 8`$ quadratic heat-bath moment envelopes spanning 24 distinct $`W(F_4)`$ orbits, $`\mathrm{SU}(2)`$ Chebyshev $`3\times3`$ and $`2\times2`$, 6 3-cube irreps, linear heat-bath tangents, and $`L = 4, 5`$ closed-loop Gram matrices).
- **$`\mathbb{Z}^4`$ $`\mathrm{SU}(2)`$ Continuum-Matched $`L \le 6`$ Baseline SDP ($`\beta_{Z4} = 2 \beta_{D4}`$):** 14 variables, 4 Schwinger-Dyson equalities (`SD(P)`, $`SD(P^2)`$, $`SD(w_{6,bent})`$, $`SD(w_{6,rect})`$), and 20 PSD blocks ($`z4_{\mathrm{m6}}`$, site-hyperplane $`3\times3`$ matrix RP and $`2\times2`$ scalar RP, link-hyperplane $`u_P \ge 0`$, Chebyshev $`3\times3`$ and $`2\times2`$, 6 octahedron irreps, linear heat-bath secant and tangents, and 2 $`L = 6`$ closed-loop Gram matrices). Because the $`D_4`$ relaxation goes one perimeter order deeper ($`L \le 8`$ with $`L = 5`$ SD and quadratic heat-bath envelopes) than this $`L \le 6`$ $`\mathbb{Z}^4`$ baseline, both lattice geometry ($`W(F_4)`$ compression + $`H_{23}`$ RP) and truncation order contribute to the width gap below.
- **$`D_4`$ $`\mathrm{SU}(3)`$ High-Order SDP:** 21 variables, 4 $`\mathrm{SU}(3)`$ Schwinger-Dyson equalities with exact Cayley-Hamilton (`SD(P)` and 3 $`L = 4`$ SD), 10 PSD blocks (`su3_m5_gram`, $`H_0`$ and $`H_{23}`$ $`5\times5`$ RP, 3 $`L = 4`$ Gram blocks, 4 Cauchy-Schwarz imaginary-trace blocks), paired with the verified 27/256 link-disjoint triangle packing Gibbs-Bogoliubov lower bound.
- **$`D_4`$ $`\mathrm{SU}(\infty)`$ Large-$`N`$ Planar Shor-SDP:** 19 variables using the standard coupling convention $`1/\lambda = \beta_{D_4}/4`$ (action $`S = (N^2/\lambda) \sum_P (1 - (1/N) \mathrm{Re} \mathrm{Tr} U_P)`$, matching $`\beta_{D_4} = N / g_0^2 = N^2 / \lambda = 4 / \lambda`$ at $`N = 2`$).

## Part B and Part C: High-Order Crossover Bounds, Rational $`LDL^T`$ Certificates, and Live $`L = 4, 6`$ Monte Carlo

The sweep covers 10 couplings across the crossover desert $`\beta \in [0.35, 6.00]`$ (where Dobrushin uniqueness ends near $`\beta \approx 0.35`$ to 0.64 and Balaban UV bounds do not start until $`\beta > 18{,}000`$). Live Monte Carlo runs on both $`L = 4`$ (256 sites, 3,072 links, 8,192 triangles) and $`L = 6`$ (1,296 sites, 15,552 links, 41,472 triangles) primitive $`D_4`$ tori with hot and cold starts using Kennedy-Pendleton heat-bath plus overrelaxation ($`\mathrm{SU}(2)`$) and Cabibbo-Marinari heat-bath plus overrelaxation ($`\mathrm{SU}(3)`$).

| $`\beta_{D_4}`$ | $`L \le 4`$ Width | $`L \le 6`$ Baseline `[lo, hi]` (Width) | $`L \le 8`$ Combined `[lo, hi]` (Pure / Comb Width) | $`L \le 8`$ vs $`L \le 6`$ | $`\mathbb{Z}^4`$ ($`2\beta`$) Comb Width | Live $`L = 6`$ $`\mathrm{SU}(2)`$ MC | $`D_4`$ $`\mathrm{SU}(3)`$ `[lo, hi]` | Live $`L = 6`$ $`\mathrm{SU}(3)`$ MC | $`D_4`$ $`\mathrm{SU}(\infty)`$ `[lo, hi]` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 0.35 | 0.5988 | $`[0.0413, 0.3358]`$ (0.2945) | $`[0.0703, 0.2964]`$ (0.2261 / 0.2261) | $`-23.2\%`$ | 0.4911 | $`0.08928 \pm 0.00022`$ | $`[0.0010, 0.2645]`$ | $`0.02007 \pm 0.00009`$ | $`[0.0000, 0.2806]`$ |
| 0.50 | 0.6930 | $`[0.0453, 0.5060]`$ (0.4608) | $`[0.0863, 0.4582]`$ (0.3719 / 0.3719) | $`-19.3\%`$ | 0.6192 | $`0.12959 \pm 0.00022`$ | $`[0.0015, 0.3891]`$ | $`0.02907 \pm 0.00009`$ | $`[0.0000, 0.4231]`$ |
| 0.75 | 0.7808 | $`[0.0467, 0.6567]`$ (0.6100) | $`[0.1021, 0.6237]`$ (0.5216 / 0.5216) | $`-14.5\%`$ | 0.7285 | $`0.20457 \pm 0.00033`$ | $`[0.0023, 0.5531]`$ | $`0.04463 \pm 0.00012`$ | $`[0.0000, 0.5795]`$ |
| 1.00 | 0.8300 | $`[0.0465, 0.7388]`$ (0.6923) | $`[0.1110, 0.7132]`$ (0.6022 / 0.6022) | $`-13.0\%`$ | 0.7865 | $`0.29721 \pm 0.00033`$ | $`[0.0031, 0.6557]`$ | $`0.06094 \pm 0.00012`$ | $`[0.0000, 0.6721]`$ |
| 1.25 | 0.8612 | $`[0.0454, 0.7895]`$ (0.7441) | $`[0.1168, 0.7677]`$ (0.6509 / 0.6509) | $`-12.5\%`$ | 0.8221 | $`0.43759 \pm 0.00062`$ | $`[0.0039, 0.7211]`$ | $`0.07831 \pm 0.00015`$ | $`[0.0000, 0.7321]`$ |
| 1.50 | 0.8829 | $`[0.0444, 0.8238]`$ (0.7794) | $`[0.1207, 0.8050]`$ (0.6843 / 0.6843) | $`-12.2\%`$ | 0.8464 | $`0.59590 \pm 0.00025`$ | $`[0.0048, 0.7671]`$ | $`0.09657 \pm 0.00019`$ | $`[0.0000, 0.7737]`$ |
| 2.00 | 0.9107 | $`[0.0421, 0.8672]`$ (0.8252) | $`[0.2015, 0.8524]`$ (0.7266 / 0.6509) | $`-11.9\%`$ | 0.7245 | $`0.71673 \pm 0.00012`$ | $`[0.0065, 0.8261]`$ | $`0.13818 \pm 0.00017`$ | $`[0.0000, 0.8277]`$ |
| 3.00 | 0.9395 | $`[0.0384, 0.9112]`$ (0.8729) | $`[0.3940, 0.9009]`$ (0.7697 / 0.5068) | $`-11.8\%`$ | 0.5583 | $`0.81848 \pm 0.00017`$ | $`[0.0101, 0.8853]`$ | $`0.26266 \pm 0.00036`$ | $`[0.0000, 0.8835]`$ |
| 4.00 | 0.9543 | $`[0.0353, 0.9333]`$ (0.8980) | $`[0.5137, 0.9254]`$ (0.7915 / 0.4117) | $`-11.9\%`$ | 0.4580 | $`0.86595 \pm 0.00011`$ | $`[0.0140, 0.9136]`$ | $`0.58924 \pm 0.00034`$ | $`[0.0000, 0.9120]`$ |
| 6.00 | 0.9693 | $`[0.0312, 0.9554]`$ (0.9242) | $`[0.6467, 0.9502]`$ (0.8134 / 0.3034) | $`-12.0\%`$ | 0.3362 | $`0.91196 \pm 0.00005`$ | $`[0.2235, 0.9415]`$ | $`0.74915 \pm 0.00010`$ | $`[0.0000, 0.9411]`$ |

Key verified findings across all 10/10 couplings:
1. **Monotone $`L \le 4 \to L \le 6 \to L \le 8`$ two-sided tightening:** Every coupling strictly improves both the lower bound and the upper bound over the $`L \le 6`$ baseline (11.8% to 23.2% pure-SDP width reduction). Comparing combined-to-combined widths against the 14-variable $`L \le 6`$ $`\mathbb{Z}^4`$ baseline at $`\beta_{Z4} = 2 \beta_{D4}`$, $`D_4`$ is strictly tighter across all 10/10 couplings (for transparency at $`\beta = 2.00`$, pure $`D_4`$ $`L \le 8`$ SDP width is 0.7266 versus combined $`\mathbb{Z}^4`$ 0.7245, while combined $`D_4`$ is 0.6509).
2. **Non-trivial $`D_4`$ $`\mathrm{SU}(3)`$ brackets:** Adding $`H_{23}`$ RP, $`L = 4`$ $`\mathrm{SU}(3)`$ Schwinger-Dyson equations with Cauchy-Schwarz imaginary-trace bounds, and the exact 27/256 packing Gibbs-Bogoliubov lower bound lifts $`\mathrm{SU}(3)`$ lower bounds from $`-0.50`$ to strictly positive values across all 10/10 couplings while tightening upper bounds (0.3891 vs 0.5178 at $`\beta = 0.50`$, 0.6557 vs 0.7042 at $`\beta = 1.00`$).
3. **Live $`L = 4`$ and $`L = 6`$ MC agreement:** All 40/40 live Monte Carlo measurements ($`L = 4`$ and $`L = 6`$, $`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$) sit strictly inside their certified brackets, with maximum hot-vs-cold discrepancy 0.00192 and live $`L = 6`$ Schwinger-Dyson residual $`\le 5.17 \times 10^{-4}`$ ($`\mathrm{SU}(2)`$) and $`\le 2.49 \times 10^{-4}`$ ($`\mathrm{SU}(3)`$).
4. **Finite-loop string tension and Creutz brackets:** One-plaquette effective tension $`\sigma_P = -\ln \langle P\rangle`$ is tightly bracketed at every coupling ($`[0.7805, 2.4504]`$ at $`\beta = 0.50`$, $`[0.3380, 2.1985]`$ at $`\beta = 1.00`$, $`[0.1597, 1.6019]`$ at $`\beta = 2.00`$), incremental rhombus tension $`\chi(1, 1) = -\ln(w_{4,rhomb} / u_P)`$ attains finite two-sided bounds for all $`\beta \ge 0.50`$, and live $`L = 6`$ $`\mathrm{SU}(2)`$ MC measures the planar $`2 \times 2`$ rhombus Creutz ratio with leave-one-out block-jackknife SE cleanly for $`\beta \ge 1.25`$:
   - $`\beta = 1.25`$: $`\chi_{rhomb}(2, 2) = 1.0116 \pm 0.2654`$
   - $`\beta = 1.50`$: $`\chi_{rhomb}(2, 2) = 0.2279 \pm 0.0144`$
   - $`\beta = 2.00`$: $`\chi_{rhomb}(2, 2) = 0.1074 \pm 0.0051`$
   - $`\beta = 3.00`$: $`\chi_{rhomb}(2, 2) = 0.0518 \pm 0.0023`$
   - $`\beta = 4.00`$: $`\chi_{rhomb}(2, 2) = 0.0366 \pm 0.0013`$
   - $`\beta = 6.00`$: $`\chi_{rhomb}(2, 2) = 0.0233 \pm 0.0008`$
   For strong coupling ($`\beta \le 1.00`$), $`w_{8,2\times2,rhomb}`$ falls into the statistical noise floor ($`~10^{-3}`$, with individual jackknife blocks crossing zero), so $`\chi_{rhomb}(2, 2)`$ is signal-to-noise limited there. At $`L \le 8`$ SDP order, $`w_{6,2\times1,rhomb}`$ still allows negative primal values, so certified two-sided $`\chi(2, 2)`$ bounds remain open for higher-order $`L \le 10`$ multi-plane RP blocks.

### Paired Negative Controls

At $`\beta \in \{0.50, 1.00, 2.00\}`$:
- **Dropping all Reflection-Positivity Hankel blocks** inflates the pure $`L \le 8`$ bracket width by $`1.21\times`$ ($`\beta = 0.50`$), $`1.18\times`$ ($`\beta = 1.00`$), and $`1.17\times`$ ($`\beta = 2.00`$), collapsing the lower bound near zero (0.0115, 0.0068, 0.0037).
- **Flipping the Schwinger-Dyson action sign ($`+\beta/8 \to -\beta/8`$)** causes primal infeasibility ($`primal_{\mathrm{res}} = 5.38`$, 5.12, 4.02) and produces brackets ($`[0.023, 0.023]`$, $`[0.044, 0.044]`$, $`[0.069, 0.069]`$) that sharply violate live $`L = 6`$ MC (0.1296, 0.2972, 0.7167).
- **Live TypeScript `BigInt` dual-certificate mutants (8/8 killed):** Negating the first $`LDL^T`$ pivot on $`\mathrm{SU}(2)`$ or $`\mathrm{SU}(3)`$, perturbing $`\nu_0`$, perturbing `L[1][0]`, omitting asymmetric box absorption, feeding an indefinite $`2 \times 2`$ matrix, flipping the `SD(P)` sign on live MC, and inverting Creutz loop ordering are all fail-closed rejected.

## Part C: Lean `4.35.0` Formalization (`Vibe.D4HighOrderLoopBootstrapSDP`)

Module `code/proof/Vibe/D4HighOrderLoopBootstrapSDP.lean` compiles cleanly under Lean `4.35.0` (0 errors, 0 warnings, 0 `sorry`, 0 axioms beyond standard `propext`, `Classical.choice`, `Quot.sound`, 0 `native_decide`, 0 `open Classical`, and 0 findings under `task/check-lean-hygiene.ts --strict-portability --module D4HighOrderLoopBootstrapSDP`) with 3 public headline theorems:
1. `thm_dhbs_wf4_loop_orbit_compression_and_su3_cayley_hamilton`: Proves explicit closed non-backtracking $`D_4`$ Wilson-loop witnesses for $`L = 3, 4, 5, 6, 7, 8`$, exact $`H_{23}`$ crossing-triangle self-reflection, $`|W(F_4)| = 3 |B_4|`$ together with the rational ratio check on the externally enumerated $`L = 8`$ orbit counts, and the constructive $`3 \times 3`$ complex $`\mathrm{SU}(3)`$ Newton trace-square, Cayley-Hamilton trace-cube ($`\mathrm{Tr}(U^3) - \mathrm{Tr}(U) \mathrm{Tr}(U^2) + \mathrm{Tr}(U^{\dagger}) \mathrm{Tr}(U) - 3 = 0`$), and real trace-character identities.
2. `thm_dhbs_high_order_rational_ldlt_crossover_certificates`: Proves explicit **constructive non-vacuity** ($`\exists x, IsHighOrderD4Su2Feasible \text{–}.`$ with exact outward-rounded positive $`z_0 = 40`$ tangents `(hoA0*M, hoA1*M)` and $`\exists y, IsHighOrderD4Su3Feasible \text{–}.`$) for ALL 6 kernel SDP systems ($`\mathrm{SU}(2)`$ and $`\mathrm{SU}(3)`$ at $`\beta \in \{1/2, 1, 2\}`$), and kernel-verifies 9 concrete sparse rational $`LDL^T`$ dual witnesses (6 for the 24-variable active $`L \le 8`$ $`D_4`$ $`\mathrm{SU}(2)`$ system and 3 for the 21-variable high-order $`D_4`$ $`\mathrm{SU}(3)`$ system):
   - $`\mathrm{SU}(2)`$ $`\beta = 1/2`$: $`[853445071891 / 10^{13}, 4583814581567 / 10^{13}]`$ ($`[0.08534, 0.45838]`$), strictly tighter on both sides than `Vibe.D4LoopBootstrapSDP` ($`[0.04203, 0.50617]`$),
   - $`\mathrm{SU}(2)`$ $`\beta = 1`$: $`[1077941919891 / 10^{13}, 3566299498189 / (5 \times 10^{12})]`$ ($`[0.10779, 0.71326]`$), strictly tighter on both sides than $`[0.04478, 0.73890]`$,
   - $`\mathrm{SU}(2)`$ $`\beta = 2`$: $`[1249965205459 / 10^{13}, 34100060435211 / (4 \times 10^{13})]`$ ($`[0.12500, 0.85250]`$), strictly tighter on both sides than $`[0.04112, 0.86729]`$,
   - $`\mathrm{SU}(3)`$ upper bounds: `392336423303161 / 1008000000000000` (0.38922 at $`\beta = 1/2`$), `1544098318838147 / 2352000000000000` (0.65650 at $`\beta = 1`$), and `6478783527700093 / 7840000000000000` (0.82638 at $`\beta = 2`$).
3. `thm_dhbs_creutz_ratio_monotonicity_and_continuum_scope_boundary`: Proves exact two-sided monotonicity of the log-Creutz ratio $`\chi(2, 2)`$ and 1-plaquette tension $`-\ln u_P`$ from positive Wilson-loop intervals, paired with an explicit constructive countermodel showing that finite-perimeter $`L \le L_{\mathrm{max}}`$ loop bootstrap brackets do not by themselves imply a positive continuum mass gap $`\Delta > 0`$.

## Verbatim Verification Output

Two consecutive runs of `test/verify/d4-high-order-loop-bootstrap-sdp-lab.ts` produce 0 bytes diff (bit-identical stdout):

```text
=== d4-high-order-loop-bootstrap-sdp-lab verifier (mode=full) ===
[PASS] G01 Lean 4.35.0 module structural and exact-certificate sync guard: 3/3 thm_dhbs_* theorems, header closes line 45, 0 banned tokens, 9/9 exact rational Lean-kernel certs synced
[PASS] G02 Part A W(F4) vs B4 L<=8 orbits, H_23 RP, TS DP, and SU(3) Cayley-Hamilton: D4 L=8 raw=171068016 -> 10887 unoriented (15713.1x vs Z4 L=8 1157.8x), H_23=48/48, packing=27/256, SU(3) CH err<1e-12
[PASS] G03 Part B L<=4 -> L<=6 -> L<=8 tightening, D4 vs Z4, SU(3), and SU(inf): 10/10 betas strict two-sided L<=8 tightening (11.8%-23.2%), D4<Z4 100%, SU(2)@[0.5,1,2]=w(0.3719,0.6022,0.6509)
[PASS] G04 Independent TS BigInt rational LDL^T verification of all dual certificates: 9/9 sparse Lean-kernel + 6/6 full 62-var L<=8 certs (15/15 total) independently verified in TS BigInt LDL^T, min pivot=1.00e-6
[PASS] G05 Creutz ratio monotonicity, parameter disclosure, and continuum scope boundary: (k_continuous=0, k_discrete=0), 9/10 finite chi(1,1) brackets, Creutz monotonicity + continuum countermodel verified
[PASS] G06 Part C live L=4 and L=6 D4 SU(2) and SU(3) Monte Carlo validation: 40/40 live L=4 & L=6 SU(2)+SU(3) MC measurements strictly inside brackets, max hot-cold=0.00192, max SD(P) res SU(2)=5.17e-4 SU(3)=2.49e-4
[PASS] G07 Paired negative controls and live BigInt dual-certificate mutant suite: 3/3 Rust drop-RP (min 1.17x inflation) + 3/3 Rust flip-SD infeasible/MC-violated + 8/8 live TS BigInt mutants killed
[PASS] G08 Public-safety path leak and hygiene scan: 5/5 owned source files clean (0 local paths, 0 internal refs, 0 em-dashes)
Summary: 8/8 gates passed (CLEAN PASS)
```
