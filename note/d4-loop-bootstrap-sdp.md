# 4D $`D_4`$ Makeenko-Migdal and Reflection-Positivity SDP Bootstrap

## Overview

This module formulates and certifies the **Lattice Gauge Bootstrap** on the 4D $`D_4`$ root lattice across the intermediate coupling crossover window $`\beta \in [0.20, 6.00]`$, combining exact $`W(F_4)`$ Wilson-loop orbit reduction, exact $`D_4`$ Schwinger-Dyson (Makeenko-Migdal) loop equations, Osterwalder-Seiler site-hyperplane Reflection-Positivity Hankel matrices $`M_{\mathrm{RP}} \succeq 0`$, exact $`\mathrm{SU}(2)`$ Mandelstam and single-link heat-bath conditional-expectation inequalities, a pure-Rust primal-dual interior-point SDP solver with arbitrary-precision rational $`LDL^T`$ dual certificate extraction, independent `BigInt` rational verification in TypeScript, Lean `4.35.0` formal proofs, and live $`L = 4`$ $`D_4`$ $`\mathrm{SU}(2)`$ Monte Carlo cross-checks.

## Part 1: Exact $`D_4`$ Geometry and $`W(F_4)`$ Orbit Compression

Every $`D_4`$ site has 24 nearest-neighbor roots $`(\pm1, \pm1, 0, 0)`$ of squared norm 2 (12 undirected links per site). For every directed root $`r`$, exactly 8 roots $`s`$ satisfy $`r \cdot s = 1`$ (so $`s - r \in D_4`$), forming 8 equilateral triangles sharing every link, 96 unoriented triangles incident to every site ($`24 \times 8 / 2 = 96`$), and 32 unique triangular plaquettes per site ($`96 / 3 = 32`$).

The full $`D_4`$ point symmetry group is the Weyl group $`W(F_4)`$ of order $`1{,}152 = 3 \times 384`$, generated over the hyperoctahedral group $`B_4`$ (384) by the orthogonal Hadamard reflection $`2 H_4`$ ($`H_4^T H_4 = I_4`$). Enumerating all non-backtracking closed Wilson loops yields:

| Lattice | Perimeter $`L`$ | Raw Rooted NB Loops | Oriented Orbits | Unoriented Orbits | Compression Ratio |
| :---: | :---: | :---: | :---: | :---: | :---: |
| $`D_4`$ | 3 | 192 | 1 | 1 | $`192.0\times`$ |
| $`D_4`$ | 4 | 2,256 | 4 | 4 | $`564.0\times`$ |
| $`D_4`$ | 5 | 29,760 | 9 | 7 | $`4{,}251.4\times`$ |
| $`D_4`$ | 6 | 534,000 | 140 | 99 | $`5{,}393.9\times`$ |
| $`\mathbb{Z}^4`$ | 4 | 48 | 1 | 1 | $`48.0\times`$ |
| $`\mathbb{Z}^4`$ | 6 | 912 | 3 | 3 | $`304.0\times`$ |

The 4 unoriented $`L = 4`$ orbits on $`D_4`$ are completely classified: $`w_{4,a}`$ (3-cube edge bent 4-loop, apex dot 1, multiplicity 3), $`w_{4,b}`$ (3-cube face-diagonal bent 4-loop, apex dot 0, multiplicity 3), $`w_{4,rhomb}`$ (planar $`60^{\circ}`$ rhombus, apex dot $`-1`$, multiplicity 1), and $`w_{4,sq}`$ (planar $`90^{\circ}`$ square).

## Part 2: Exact Schwinger-Dyson Equations and Reflection-Positivity Matrices

Under the standard Wilson action $`S_W(U) = \beta \sum_p (1 - (1/N) \mathrm{Re} \mathrm{Tr}(U_p))`$ summed over unoriented triangular plaquettes (32 per site, 8 sharing each link), left-invariant link variation produces exact $`D_4`$ loop equations:

1. **$`\mathrm{SU}(2)`$ plaquette ($`L = 3`$):**
   $`(3/4) u_P + (\beta/8) [ (w_{P^2} + 3 w_{6,a} + 3 w_{6,b} + w_{6,rhomb}) - (1 + 3 w_{4,a} + 3 w_{4,b} + w_{4,rhomb}) ] = 0`$.
2. **$`\mathrm{SU}(2)`$ double-wound plaquette ($`L = 6`$, using exact Mandelstam $`2 W(A) W(B) = W(AB) + W(AB^{-1})`$):**
   $`w_{P^2} + 1/2 + (\beta/8) [ (w_{P^3} + 7 s_9) - (u_P + 7 s_7) ] = 0`$.
3. **$`\mathrm{SU}(2)`$ $`L = 4`$ loops ($`w_{4,a}, w_{4,b}, w_{4,rhomb}`$):**
   Exact symbolic generation yields triangle multiplicities $`2, 1, 1`$ (and 0 for $`w_{4,sq}`$) on the staple-cancellation side.
4. **$`\mathrm{SU}(\infty)`$ planar large-$`N`$ ($`\lambda = 4 / \beta`$):**
   $`(1/2) u_P + (1/(4\lambda)) (T_+ - T_-) = 0`$ and $`(1/2) w_{P^2} + (1/2) u_P^2 + (1/(4\lambda)) [ (w_{P^3} + 7 s_9) - (u_P + 7 s_7) ] = 0`$ (Shor-relaxed via $`[[1, u_P], [u_P, q_{PP}]] \succeq 0`$).
5. **$`\mathrm{SU}(3)`$ exact Cayley-Hamilton ($`\mathrm{Re}(W(P)^2) = (1/3) \mathrm{Re} W(P^2) + (2/3) \mathrm{Re} W(P)`$):**
   Retains the exact non-vanishing imaginary-trace correlation term $`-\langle \mathrm{Re}(W(P)(W(P_j) - W(P_j)^{\dagger}))\rangle`$, bounded strictly via the Hermitian moment matrix $`[[1, u_P], [u_P, \langle|W(P)|^2\rangle]] \succeq 0`$ and Cauchy-Schwarz.

Because every $`D_4`$ root satisfies $`|r_0| \le 1`$, no $`D_4`$ triangle crosses the coordinate site-hyperplane $`H_0 = \{x_0 = 0\}`$, giving unconditional Osterwalder-Seiler site-hyperplane Reflection Positivity across all $`\beta \in \mathbb{R}`$:
- Matrix-valued RP $`M_{\mathrm{RP}}^{(0, (0,1,1,0))} \succeq 0`$ ($`5\times5`$ block coupling $`1, u_P, w_{4,a}, w_{4,b}, w_{4,rhomb}`$),
- Matrix-valued RP $`M_{\mathrm{RP}}^{(0, (0,2,0,0))} \succeq 0`$ ($`2\times2`$ block proving $`w_{4,sq} \ge 0`$ and coupling $`w_{4,sq}, w_{4,b}`$),
- Scalar Mandelstam RP $`M_{\mathrm{RP}}^{scalar} \succeq 0`$ ($`3\times3`$ block coupling $`1, u_P, w_{4,b}, w_{6,b}, w_{4,rhomb}, w_{6,rhomb}`$),
- Closed-loop Gram matrices $`M_6 \succeq 0`$ ($`6\times6`$) and $`L = 4`$ SD Gram blocks ($`4\times4`$), $`\mathrm{SU}(2)`$ Chebyshev trigonometric moment and localizing blocks ($`3\times3`$ and $`2\times2`$), 3-cube irrep non-negativities, and exact single-link $`\mathrm{SU}(2)`$ heat-bath conditional-expectation bounds $`u_P \ge c_{\mathrm{HB}}(\beta) T_-`$ and concave tangent upper bounds from $`8 u_P = \mathbb{E}[\sqrt{k_\ell^2} I_2(\beta \sqrt{k_\ell^2}) / I_1(\beta \sqrt{k_\ell^2})]`$.

## Part 3 and Part 4: Certified Crossover Brackets vs Live $`L = 4`$ $`D_4`$ Monte Carlo

Every lower and upper bound across all solves (`compact`, `expanded`, `rhombus`, $`\mathrm{SU}(\infty)`$, $`\mathrm{SU}(3)`$, continuum-matched $`\mathbb{Z}^4`$, and bare $`\mathbb{Z}^4`$) is convergence-asserted ($`primal_{\mathrm{res}} < 1 \times 10^{-5}`$, $`dual_{\mathrm{res}} < 1 \times 10^{-5}`$, $`gap < 1 \times 10^{-4}`$) and certified by an explicit arbitrary-precision rational dual witness $`(\nu_\mathbb{Q}, \{L_k, D_k > 0\})`$ verified via exact rational $`LDL^T`$ factorization ($`Y_k = L_k D_k L_k^T`$) with exact $`|x_i| \le 1`$ box-residual absorption. At $`\beta \ge 1.50`$ (and for $`\mathbb{Z}^4`$ at $`\beta_{Z4} \ge 2.0`$), the combined lower bound also incorporates the non-circular inductive Gibbs-Bogoliubov convexity bound $`(F_{\mathrm{var}}(\beta) - F_{\mathrm{hi}}(\beta_0)) / (\beta - \beta_0)`$ built strictly from previously certified SDP upper bounds $`u_P^{hi}(t)`$ for $`t < \beta`$.

For an apples-to-apples lattice comparison against hypercubic $`\mathbb{Z}^4`$, we match tree-level continuum coupling $`\beta_{Z4} = 2 \beta_{D4}`$ (since $`\beta_{D4} = 2 / g_0^2`$ with 32 triangles/site and $`\beta_{Z4} = 4 / g_0^2`$ with 6 squares/site give the identical continuum $`\int F_{\mu\nu}^2 d^4 x`$ prefactor) and equip $`\mathbb{Z}^4`$ with the exact same next-order machinery (14-variable expanded SDP with $`L = 6`$ Schwinger-Dyson equations $`SD(w_{6,bent}), SD(w_{6,rect})`$, two $`4\times4`$ closed-loop Gram blocks, and $`\mathbb{Z}^4`$ Gibbs-Bogoliubov lower bound `F_{Z4}(β) ≥ β r(α)⁴ - (2/3) D_KL(ν_α || μ)`). We also report bare-$`\beta`$ $`\mathbb{Z}^4`$ ($`\beta_{Z4} = \beta_{D4}`$) explicitly labeled as bare.

Live $`\mathrm{SU}(2)`$ Monte Carlo runs on the periodic $`L = 4`$ $`D_4`$ torus (128 even-sum sites, 1,536 links, 4,096 triangular plaquettes, shortest Polyakov loop length 4) using exact Kennedy-Pendleton heat-bath updates with 150 thermalization sweeps and 300 measurement sweeps from both hot and cold starts (600 measured sweeps total per $`\beta`$, using per-direction $`12 \times 8 \times 8`$ staple pair-class lookup tables).

| $`\beta_{D4}`$ | $`D_4`$ $`\mathrm{SU}(2)`$ Combined `[lo, hi]` (Width) | $`\mathbb{Z}^4`$ Cont. ($`2\beta`$) Width | $`\mathbb{Z}^4`$ Bare ($`\beta`$) Width | Live $`L = 4`$ MC $`\langle P\rangle \pm \mathrm{err}`$ | $`w_{4,a}/w_{4,b}`$ | Live `SD(P)` Res | $`D_4`$ $`\mathrm{SU}(3)`$ `[lo, hi]` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 0.20 | $`[+0.03140, +0.13614]`$ (0.1047) | 0.2432 | 0.0675 | $`+0.05039 \pm 0.00032`$ | 1.94 | `+9.54e-5` | $`[-0.1030, +0.2250]`$ |
| 0.35 | $`[+0.04121, +0.33575]`$ (0.2945) | 0.4909 | 0.1948 | $`+0.08910 \pm 0.00039`$ | 1.87 | `-8.87e-6` | $`[-0.1813, +0.3822]`$ |
| 0.50 | $`[+0.04485, +0.50604]`$ (0.4612) | 0.6193 | 0.3377 | $`+0.12999 \pm 0.00037`$ | 1.88 | `+4.07e-5` | $`[-0.2607, +0.5178]`$ |
| 0.75 | $`[+0.04681, +0.65671]`$ (0.6099) | 0.7286 | 0.5190 | $`+0.20473 \pm 0.00050`$ | 1.75 | `-3.92e-5` | $`[-0.3952, +0.6320]`$ |
| 1.00 | $`[+0.04642, +0.73881]`$ (0.6924) | 0.7862 | 0.6193 | $`+0.29812 \pm 0.00028`$ | 1.54 | `+2.66e-5` | $`[-0.5000, +0.7042]`$ |
| 1.50 | $`[+0.06027, +0.82384]`$ (0.7636) | 0.8464 | 0.7286 | $`+0.59715 \pm 0.00060`$ | 1.13 | `+4.84e-4` | $`[-0.5000, +0.7885]`$ |
| 2.00 | $`[+0.20878, +0.86722]`$ (0.6584) | 0.7245 | 0.7862 | $`+0.71681 \pm 0.00028`$ | 1.08 | `-3.63e-4` | $`[-0.5000, +0.8358]`$ |
| 3.00 | $`[+0.40392, +0.91108]`$ (0.5072) | 0.5510 | 0.8464 | $`+0.81864 \pm 0.00022`$ | 1.04 | `-6.57e-4` | $`[-0.5000, +0.8867]`$ |
| 4.00 | $`[+0.51916, +0.93322]`$ (0.4141) | 0.4466 | 0.7197 | $`+0.86617 \pm 0.00009`$ | 1.03 | `-4.02e-4` | $`[-0.5000, +0.9136]`$ |
| 6.00 | $`[+0.64911, +0.95540]`$ (0.3063) | 0.3273 | 0.5435 | $`+0.91204 \pm 0.00010`$ | 1.02 | `+2.82e-5` | $`[-0.5000, +0.9414]`$ |

Key empirical and certified findings:
1. Every live $`L = 4`$ $`D_4`$ $`\mathrm{SU}(2)`$ Monte Carlo measurement (10/10 couplings, hot-vs-cold start parity $`< 0.0012`$) sits strictly inside all three certified brackets (`compact`, `expanded`, and `combined`), satisfies `SD(P)` with residual $`\le 6.6 \times 10^{-4}`$, and reproduces the exact strong-coupling $`K_4`$ double-tiling orbit ratio $`w_{4,a} / w_{4,b} = 1.94`$ at $`\beta = 0.20`$ (approaching `2:1`).
2. At tree-level continuum-matched coupling ($`\beta_{Z4} = 2 \beta_{D4}`$) with full $`L = 6`$ SD and Gibbs-Bogoliubov parity on both lattices, $`D_4`$ strictly beats $`\mathbb{Z}^4`$ across all 10/10 couplings ($`2.32\times`$ tighter at $`\beta = 0.20`$, $`1.34\times`$ tighter at $`\beta = 0.50`$, $`1.14\times`$ tighter at $`\beta = 1.00`$, $`1.10\times`$ tighter at $`\beta = 2.00`$, and $`1.07\times`$ tighter at $`\beta = 6.00`$). At bare equal $`\beta`$, $`\mathbb{Z}^4`$ is narrower only in the strong-coupling regime ($`\beta \le 1.50`$) where $`\beta_{Z4} = \beta`$ sits at twice the bare coupling $`g_0^2`$, while $`D_4`$ becomes strictly tighter for $`\beta \ge 2.00`$.
3. **Formal vs Exact-BigInt Certificate Scope:** Inside the Lean `4.35.0` kernel (`Vibe.D4LoopBootstrapSDP`, Theorem 4), Theorem 3 (`thm_dlbs_rational_ldlt_psd_and_weak_sdp_duality`) is instantiated directly on 6 concrete sparse active-block rational $`LDL^T`$ dual witnesses (3 active PSD blocks for lower bounds, 5 active PSD blocks for upper bounds), kernel-proving unconditional two-sided crossover brackets $`[+0.04203, +0.50617]`$ ($`\beta = 1/2`$), $`[+0.04478, +0.73890]`$ ($`\beta = 1`$), and $`[+0.04112, +0.86729]`$ ($`\beta = 2`$) for every feasible 19-variable $`D_4`$ $`\mathrm{SU}(2)`$ expectation vector. All 6/6 full 21-block certificates ($`[+0.04485, +0.50604]`$, $`[+0.04642, +0.73881]`$, $`[+0.04197, +0.86722]`$) and all 6/6 sparse Lean-kernel certificates are independently re-verified bit-for-bit in Rust and TypeScript exact `BigInt` rational arithmetic.

## Honest Crossover Bottleneck and Tier C Boundary

At the $`L \le 6`$ (with $`L = 4`$ Schwinger-Dyson) relaxation order, the certified bracket width peaks at 0.692 ($`\beta = 1.00`$) to 0.764 ($`\beta = 1.50`$) right at the $`D_4`$ $`\mathrm{SU}(2)`$ crossover jump ($`\langle P\rangle_{\mathrm{MC}} = 0.298 \to 0.597`$), which is still wider than the 10% target around the crossover peak. Narrowing the crossover peak below 10% requires extending the explicit SDP loop hierarchy to $`L = 5, 6`$ Schwinger-Dyson equations coupled to $`L \le 10`$ Reflection-Positivity Hankel blocks.

What remains **Tier C open** (and is formalized as a constructive countermodel in Theorem 5 of `Vibe.D4LoopBootstrapSDP`):
- Closing the infinite-perimeter loop hierarchy $`L \to \infty`$,
- Controlling continuum $`a \to 0+`$ scaling of loop ratios across all scales,
- Proving a positive continuum Yang-Mills mass gap $`\Delta > 0`$.
