# Single-Shot 4D Expander Soundness Radius-3 Quotients and Loopy Critical Pinch

This research dossier documents the discrete-mathematics, quantum error-correction, geometric group theory, and statistical-mechanics closures built on the infinite $`X^{17, q}`$ Ramanujan tower and the 4D hyperbolic $`\{3,4,3,4\}`$ 24-cell honeycomb. Every analytical theorem is formally verified in Lean `4.35.0` inside `code/proof/Vibe/SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.lean` with zero `sorry`, zero axioms, and zero `native_decide`, and every numerical simulation is independently implemented in both zero-dependency Rust (`code/compute/physics/singleshot-radius3-loopy-rust/src/main.rs`) and strict TypeScript (`code/physics/single-shot-expander-soundness-radius3-quotients-and-loopy-betaf.ts`) with $`< 1 \times 10^{-9}`$ bit-for-bit parity.

## Box-Supported Single-Shot Soundness on the Infinite 4D Expander Tower

Classical Sipser-Spielman expander codes built on 18-regular Lubotzky-Phillips-Sarnak (LPS) Ramanujan graphs $`X^{17, q}`$ with the $`[18, 10, 9]_{27}`$ shortened Reed-Solomon local base over $`\mathrm{GF}(27)`$ (viewed as $`\mathrm{GF}(3)^3`$) satisfy the strict Ramanujan distance margin $`d_0 = 9 > 2 sqrt(17) = 8.246211251`$.

Using the Expander Mixing Lemma on the 18-regular graph with spectral cap $`lambda = 2 sqrt(17)`$ and the two-sided local minimum distances $`d_0 = 9`$ (primal) and $`d_0^{perp} = 11`$ (dual), both the primal coboundary map $`H`$ (for vertex-support radius $`t \le 54 c_0 N = ((9 - 2 sqrt(17)) / 36) N`$, implied by $`|e|_3 \le c_0 (27 N)`$ with $`t \le 2 |e|_3`$) and the dual coboundary map $`H^T`$ obey explicit $`q`$-independent linear soundness bounds proved constructively in `thm_ssrl_sipser_spielman_coboundary_expansion_and_linear_soundness`:

| Analytical Constant | Formula / Value | Certified Bound |
| --- | --- | --- |
| Ramanujan spectral cap $`lambda = 2 sqrt(17)`$ | 8.246211251235 | $`< 8.25`$ |
| Primal Sipser-Spielman linear soundness $`alpha_{\mathrm{cl}}`$ | 0.003642292 | $`> 1 / 280`$ |
| Primal small-set linear radius $`c_0`$ | 0.000387751 ($`54 c_0 = (9 - 2 sqrt(17)) / 36`$) | $`> 1 / 2700`$ |
| Dual coboundary soundness `alpha_dual` | 0.057370599 | $`> 1 / 35`$ |
| Dual check-coset expansion `rho_perp` | 0.076494132 | $`> 1 / 14`$ |
| Box-supported $`B_2`$-slice soundness $`C_{\mathrm{ss}}^{box} = 1 / (2 alpha_{\mathrm{cl}})`$ | 137.276217 | $`< 140`$ (conditional CQ) |
| Box-supported $`B_2`$-slice residual multiplier $`C_{\mathrm{res}}^{box} = 2 C_{\mathrm{ss}}^{box}`$ | 274.552433 | $`< 280`$ (conditional CQ) |
| Asymptotic 4D homological-product rate $`k_{\mathrm{4D}} / n_{\mathrm{4D}}`$ | $`3.185423502 \times 10^{-5}`$ (`81 / 2542833`) | $`> 1 / 31394`$ |

In `thm_ssrl_4d_homological_product_o1_single_shot_soundness`, we prove three distinct statements with explicit scope boundaries. First, kernel-projection puncturing and box-supported $`B_2`$-slice linear soundness hold unconditionally for any error matrix `X - K` supported on a small rectangle $`I_{\mathrm{err}} x J_{\mathrm{err}}`$ ($`|I_{\mathrm{err}}|, |J_{\mathrm{err}}| \le t_0`$), yielding $`C_{\mathrm{ss}}^{box} = 137.276217 < 140`$ and $`C_{\mathrm{res}}^{box} = 274.552433 < 280`$. Second, the abstract Campbell-Quintavalle single-shot reduction proves $`|e_{\mathrm{res}}|_{\mathrm{red}} \le 2 kappa_Z |m|`$ conditional on exactness $`ker(M_Z) = im(H_Z)`$ and global 4D $`kappa_Z`$-soundness. Third, unconditional instantiation of $`C_{\mathrm{ss}}^{box}`$ and $`C_{\mathrm{res}}^{box}`$ on the full 4D $`X^{17, q}`$ complex requires two open Tier C hypotheses: full mixed $`C_2 = (B_2 (x) B_0^*) (+) (B_1 (x) B_1^*) (+) (B_0 (x) B_2^*)`$ product-expansion soundness beyond box-supported $`B_2`$-slice errors, and global surjectivity $`ker(H^T) = 0`$.

### Live Empirical Coboundary Expansion on LPS Graphs

Direct sparse matrix-vector evaluation of the exact $`[18, 10, 9]_{27}`$ Tanner operators over $`\mathrm{GF}(3)`$ on live LPS Cayley graphs (48 deterministic low-weight probes per rung) confirms that empirical primal and dual syndrome ratios exceed the certified analytical floors by more than an order of magnitude at every rung:

| LPS Rung | Vertices $`N`$ | Base Trits $`m`$ | Min Primal $`\vert H e\vert / \vert e\vert`$ | Mean Primal | Min Dual $`\vert H^T u\vert / \vert u\vert`$ | Mean Dual |
| --- | --- | --- | --- | --- | --- | --- |
| `lps_17_5` | 120 | 3,240 | 11.105 | 14.757 | 3.200 | 6.485 |
| `lps_17_7` | 336 | 9,072 | 10.917 | 16.212 | 2.125 | 7.134 |
| `lps_17_13` | 1,092 | 29,484 | 6.667 | 15.090 | 3.273 | 7.391 |

### Open-Boundary 4D Repetition Homological-Product Benchmark

As a separate finite-size single-shot simulation benchmark (distinct from the $`X^{17, q}`$ expander tower), we run sustained $`T = 3`$ rounds of coupled data-and-measurement noise (160 trials per noise rate) on the exact open-boundary $`k = 1`$ 4D repetition homological product `A (x) A (x) A* (x) A*` ($`L = 2, 3, 4`$ with $`n = 33, 241, 913`$ data trits and distance $`d = 4, 9, 16`$, exact $`M_Z H_Z = 0`$ with 0 violations). Before meta-repair, an algebraically invariant greedy $`H_Z`$ pre-peel computes $`s_{\mathrm{peel}} = s_{\mathrm{noisy}} - H_Z e_{\mathrm{peel}}`$ satisfying $`M_Z s_{\mathrm{peel}} = M_Z s_{\mathrm{noisy}} = mu`$ identically ($`M_Z H_Z = 0`$), stripping indisputable data-syndrome support so $`M_Z`$ meta-repair resolves boundary ties and clusters on `s_peel` support before iterative $`H_Z`$-column coset reduction of $`(|\hat{m}|, |s_{\mathrm{peel}} - \hat{m}|)`$. Intact meta-repair achieves 0.00% meta-syndrome violations across all three rungs and all six fault rates while cutting sub-threshold raw measurement error rates `3.8x` to `135x` across all three rungs:

| Fault Rate $`p`$ | $`L = 2`$ ($`n = 33`$) Fail `[95% CI]` / $`\vert e_{\mathrm{res}}\vert /\vert m\vert`$ | $`L = 3`$ ($`n = 241`$) Fail `[95% CI]` / $`\vert e_{\mathrm{res}}\vert /\vert m\vert`$ | $`L = 4`$ ($`n = 913`$) Fail `[95% CI]` / $`\vert e_{\mathrm{res}}\vert /\vert m\vert`$ | Regime |
| --- | --- | --- | --- | --- |
| 0.002 | 0.0000 $`[0.000, 0.023]`$ / 0.000 | 0.0000 $`[0.000, 0.023]`$ / 0.026 | 0.0000 $`[0.000, 0.023]`$ / 0.015 | Sub-threshold |
| 0.005 | 0.0000 $`[0.000, 0.023]`$ / 0.011 | 0.0000 $`[0.000, 0.023]`$ / 0.029 | 0.0000 $`[0.000, 0.023]`$ / 0.032 | Sub-threshold |
| 0.010 | 0.0063 $`[0.001, 0.035]`$ / 0.061 | 0.0000 $`[0.000, 0.023]`$ / 0.177 | 0.0000 $`[0.000, 0.023]`$ / 0.097 | Sub-threshold suppression |
| 0.020 | 0.0063 $`[0.001, 0.035]`$ / 0.249 | 0.0063 $`[0.001, 0.035]`$ / 0.403 | 0.0188 $`[0.006, 0.054]`$ / 0.258 | Sub-threshold ($`\vert e_{\mathrm{res}}\vert /\vert m\vert < 0.5`$, $`L = 4 < L = 3`$) |
| 0.050 | 0.1875 $`[0.135, 0.255]`$ / 1.237 | 0.1688 $`[0.119, 0.234]`$ / 1.516 | 0.4438 $`[0.369, 0.521]`$ / 1.196 | Crossing ($`L = 3 < L = 2 < L = 4`$) |
| 0.075 | 0.3688 $`[0.298, 0.446]`$ / 2.459 | 0.4500 $`[0.375, 0.527]`$ / 2.729 | 0.9688 $`[0.929, 0.987]`$ / 2.383 | Super-threshold degradation |

On this open-boundary $`k = 1`$ benchmark, $`p \le 0.010`$ achieves 0/160 failures on $`L = 3`$ and $`L = 4`$ (vs 1/160 at $`L = 2, p = 0.010`$), $`p = 0.050`$ still sees $`L = 3`$ (0.1688) suppress failures below $`L = 2`$ (0.1875) before $`p = 0.075`$ inverts strictly to $`0.3688 < 0.4500 < 0.9688`$, and worst-case sub-threshold single-shot residual error stays $`O(1)`$ at $`\max(|e_{\mathrm{res}}| / |m|) = 10.0`$ (not compared directly to the $`X^{17, q}`$ analytical constant $`C_{\mathrm{res}}^{box}`$). At every sub-threshold rate $`p \le 0.020`$, explicit $`M_Z`$ meta-repair reduces residual measurement error rate strongly across all three rungs: at $`L = 2, p = 0.020`$ by `4.31x` (`0.018854 -> 0.004375`), at $`L = 3, p = 0.020`$ by `4.37x` (`0.019778 -> 0.004527`), at $`L = 4, p = 0.020`$ by `3.80x` (`0.020191 -> 0.005319`), and at $`L = 4, p = 0.002`$ by `135.0x` (`0.001875 -> 0.000014`). Comparing the two-stage explicit $`M_Z + H_Z`$ decoder against the single-stage implicit greedy $`H_Z`$ control (`noMetaControlL3P020`, $`\hat{m} = 0`$) on the exact paired RNG stream at $`L = 3, p = 0.020`$ ($`meanRawMeasRate = 0.019778`$): explicit $`M_Z + H_Z`$ enforces exact syndrome consistency ($`metaSynViolationRate = 0.0000`$ vs 0.95625 for $`\hat{m} = 0`$) and cuts `meanResMeasRate` from 0.019778 down to 0.004527, with $`failures = 1`$ ($`remFails = 1`$, $`logFails = 0`$, $`failRate = 0.0063`$, `95% CI [0.001, 0.035]`) and $`meanResOverM = 0.4034`$, whereas single-stage implicit greedy $`H_Z`$ ($`\hat{m} = 0`$) yields $`failures = 0`$ ($`failRate = 0.0000`$, `95% CI [0.000, 0.023]`) and $`meanResOverM = 0.3113`$. The reason single-stage greedy $`H_Z`$ ($`min_{\mathrm{gain}} = 1`$) achieves slightly lower per-round `meanResOverM` on this open-boundary product is structural: $`H_Z`$ columns have degree 3 to 4 in the bulk (so $`min_{\mathrm{gain}} = 1`$ already ignores isolated weight-1 measurement faults and skips inconsistent clusters safely), whereas $`M_Z`$ is a degree-$`\le 2`$ incidence matrix ($`d_{\mathrm{meta}} = 2`$ on the open boundary) where any $`M_Z`$ mis-pairing projects $`m_{\mathrm{err}} - \hat{m}`$ into $`im(H_Z)`$ as a valid data syndrome decoded by stage 2. The same qualitative comparison persists at $`T = 10`$ rounds ($`L = 3, p = 0.010`$: both 0/160 failures and `resMeas` cut `7.1x`, and $`L = 4, p = 0.020`$: $`meanResOverM = 0.557`$ vs 0.398, `resMeas` cut `4.0x`, 0.00% vs 100.00% meta violations).

## Non-Abelian Radius-3 and Radius-4 Congruence Quotients of the 24-Cell Honeycomb

The reflection group $`W(\{3,4,3,4\})`$ embeds canonically into the integral Lorentz group $`O^+(4, 1, Z)`$ via the 24 unit-norm spacelike roots $`n_a = (r_a, 1)`$ where $`r_a`$ runs over the 24 roots of $`D_4`$ ($`|r_a|^2 = 2`$, Minkowski norm $`n_a^T eta n_a = 1`$ under $`eta = \mathrm{diag}(1, 1, 1, 1, -1)`$). Reducing the `5 x 5` integer reflection matrices $`R_a = I - 2 n_a n_a^T eta`$ modulo any odd prime $`p`$ produces a genuine finite-group homomorphism `phi_p : W({3,4,3,4}) -> O^+(5, F_p)`.

For every antipodal root pair $`(r_a, -r_a)`$, the Minkowski inner product is `<n_a, n_{-a}>_eta = r_a . (-r_a) - 1 = -3`, so on the 2-plane $`span(n_a, n_{-a})`$ the product $`R_a R_{-a}`$ has exact trace $`tr_{\mathrm{2D}} = 4 (-3)^2 - 2 = 34`$ (and full `5 x 5` trace $`tr_{\mathrm{5D}} = 3 + 34 = 37`$). Enumerating the exact Coxeter balls $`B_3`$ ($`1 + 24 + 456 + 8{,}376 = 8{,}857`$ reduced words) and $`B_4`$ (162,049 reduced words) across the prime ladder uncovers the exact arithmetic obstruction at $`p = 5, 7`$ and certifies the first exact radius-3 ($`p = 11`$) and radius-4 ($`p = 23`$) congruence quotients:

| Prime $`p`$ | Orth. Inv. | Comm. Pairs | $`tr_{\mathrm{2D}} mod p`$ | Opp. Order | $`\vert B_3\vert`$ | $`B_3`$ Collisions | Exact R3 | $`\vert B_4\vert`$ | $`B_4`$ Collisions | Exact R4 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 3 | 24 | 108 | 1 | 2 | 2,765 | 6,092 | No | not run | 0 | No |
| 5 | 24 | 96 | 4 ($`-1`$) | 3 | 8,066 | 791 | No | not run | 0 | No |
| 7 | 24 | 96 | 6 ($`-1`$) | 3 | 8,557 | 300 | No | not run | 0 | No |
| 11 | 24 | 96 | 1 | 6 | 8,857 | 0 | Yes | 159,649 | 2,400 | No |
| 13 | 24 | 96 | 8 | 7 | 8,857 | 0 | Yes | not run | 0 | No |
| 17 | 24 | 96 | 0 | 4 | 8,857 | 0 | Yes | not run | 0 | No |
| 19 | 24 | 96 | 15 | 10 | 8,857 | 0 | Yes | not run | 0 | No |
| 23 | 24 | 96 | 11 | 11 | 8,857 | 0 | Yes | 162,049 | 0 | Yes |

Why $`p = 7`$ fails at radius 3 is proved constructively in `thm_ssrl_lorentz_mod7_racg_homomorphism_and_exact_ridge_relations`. All 24 matrices in $`O^+(5, F_7)`$ are exact orthogonal involutions preserving all 96 commuting ridge pairs (with exactly 8 commuting ridge neighbors per root) and all 180 non-commuting pairs, yet for every antipodal root pair $`(r_a, -r_a)`$ the matrix product $`R_a R_{-a}`$ has `5D` trace $`37 = 2 (mod 7)`$ and 2-plane trace $`4 (-3)^2 - 2 = 34 = 6 = -1 (mod 7)`$. Its 2-plane characteristic polynomial is therefore $`lambda^2 + lambda + 1 = 0`$, forcing $`(R_a R_{-a})^3 = I`$ in $`O^+(5, F_7)`$. Those 12 spurious length-6 opposite-pair cycles collapse 300 distinct $`B_3`$ words ($`|B_3| = 8{,}557 < 8{,}857`$).

At $`p = 11`$, every opposite-pair product has 2-plane trace $`34 = 1 (mod 11)`$ ($`lambda^2 - lambda + 1 = 0`$, order 6, first closing at word length 12), and `thm_ssrl_radius3_b3_8857_injectivity_and_6cycle_freeness` certifies inside Lean's pure kernel via an $`O(N \log N)`$ binary key tree that all 8,857 canonical $`B_3`$ words map to 8,857 pairwise strictly distinct matrices in $`O^+(5, F_{11})`$, with zero spurious $`\le 6`$-cycles. Extracting the induced 8,857-vertex $`\{3,4,3,4\}`$ radius-3 ball graph yields the exact local census distinguishing counts **through each vertex** from normalized densities **per vertex**: 96 undirected 4-cycles (squares) through each vertex ($`96 / 4 = 24`$ squares per vertex), 2,304 undirected 6-cycles through each vertex (`672 + 1,344 + 288`), 96 mutually commuting triples / local 3-cubes $`Q_3`$ through each vertex ($`96 / 8 = 12`$ 3-cubes per vertex), 8 square plaquettes containing each edge, and exact 4-cycle plaquette-adjacency degree $`Delta_{\mathrm{plaq}} = 8 x 3 = 24`$ distinct adjacent edges per edge (verified programmatically with zero double-counting across all 24 origin edges of $`B_3(O^+(5, F_{11}))`$). At $`p = 23`$, injectivity extends all the way through $`B_4`$ ($`|B_4| = 162{,}049`$, zero spurious $`\le 8`$-cycles).

### Non-Abelian Finite Cayley Quotients and Live Hybrid Wolff-Metropolis Monte Carlo

Because any vertex-transitive finite Cayley quotient of exact radius 3 must avoid collisions across 8,857 ball sites (pushing the minimum group order well above 65,536 by the pigeonhole and birthday floors), we pair two complementary finite-memory Monte Carlo ensembles:

1. **Boundaryless non-abelian Cayley quotients $`G_{16384}`$ and $`G_{65536}`$:** Extending the central commutator subgroup from $`|[G, G]| = 16`$ ($`G_{16384}`$, $`|B_2| = 481`$ exact, $`|B_3| = 4{,}762`$, 4,095 distance-3 collisions) to $`|[G, G]| = 64`$ ($`G_{65536}`$, $`|B_2| = 481`$ exact, $`|B_3| = 6{,}242`$, 2,615 distance-3 collisions) cuts radius-3 collisions by 36.1% while preserving exact vertex-transitive $`B_2`$ isomorphism across all 65,536 vertices. Four-chain hybrid Wolff plus Metropolis Ising Monte Carlo (with 2 full Metropolis sweeps per thermalization step and the non-double-counting $`\max(between-chain, autocorrelation-adjusted within-chain)`$ SE envelope) confirms clean thermalization ($`hotColdSigma \le 1.27`$ on $`G_{16384}`$ and $`\le 2.40`$ on $`G_{65536}`$, all $`< 2.5 sigma`$) and a sharp ferromagnetic susceptibility peak at $`beta = 0.0435`$:

| Inverse Temp `beta` | $`G_{16384}`$ $`<\vert M\vert >`$ / `chi` / `hotColdSigma` | $`G_{65536}`$ $`<\vert M\vert >`$ / `chi` / `hotColdSigma` |
| --- | --- | --- |
| 0.0360 | 0.0144 / 1.49 / 0.73 | 0.0076 / 2.02 / 1.02 |
| 0.0420 | 0.0313 / 8.32 / 0.69 | 0.0146 / 6.89 / 0.21 |
| 0.0435 | 0.0740 / 21.93 / 0.14 | 0.0461 / 36.39 / 0.38 |
| 0.0445 | 0.2614 / 11.94 / 0.49 | 0.2670 / 9.55 / 0.63 |
| 0.0460 | 0.4078 / 7.26 / 1.27 | 0.4081 / 7.64 / 1.19 |
| 0.0520 | 0.6726 / 1.67 / 0.43 | 0.6723 / 1.31 / 2.40 |

2. **Exact radius-3 free-versus-wired ball $`B_3(O^+(5, F_{11}))`$ (8,857 sites, zero spurious $`\le 6`$-cycles):** Measuring core magnetization on the inner $`B_2`$ core (481 sites) under free versus $`+1`$-wired shell-3 boundary conditions exhibits the non-amenable Gibbs non-uniqueness split cleanly across the entire intermediate regime ($`beta = 0.035\text{–}0.110`$), reaching $`wiredOriginM = 0.9792`$, $`wiredCoreM = 0.9887`$, $`freeCoreAbsM = 0.0597`$, and $`wiredMinusFreeCore = +0.9291`$ at $`beta = 0.110`$.

## Order-of-Magnitude Analytic Pinch on Loopy 24-Cell Honeycomb Critical Temperatures

On non-amenable graphs such as $`\{3,4,3,4\}`$, the Ising and Potts models possess distinct critical inverse temperatures that must never be conflated: the Gibbs uniqueness threshold $`beta_u`$ (onset of wired-versus-free magnetization separation), the free-boundary Fortuin-Kasteleyn random-cluster percolation threshold $`beta_c^{FK,free}`$ (onset of infinite FK clusters under free boundary conditions), and the free-boundary long-range-order threshold $`beta_f^{LRO}`$ (onset of non-vanishing free two-point correlation / unique infinite FK cluster).

All unconditional analytic inequalities below are formally proved in `thm_ssrl_loopy_3434_fk_free_benjamini_schramm_pinch_and_tier_c_honesty`:

1. **4-cycle-avoiding SAW lower bound on $`beta_u`$:** Avoiding both 2-step backtracks and all 96 local 4-cycles through a vertex yields exact walk counts $`c_1\text{–}c_6 = [24, 552, 12696, 291816, 6707544, 154176360]`$ and a positive eigenvector Collatz-Wielandt spectral radius bound $`lambda_{\mathrm{4cyc}} = 22.985515628533 < 22.986`$, proving $`beta_u \ge atanh(1 / lambda_{\mathrm{4cyc}}) = 0.043533138336`$ (`+2.745e-5` strictly above the loopless Bethe bound $`atanh(1 / 23) = 0.043505688495`$).
2. **Grimmett plus Benjamini-Schramm FK-free upper bound (chained to kernel-proved $`U_4`$, refined numerically by $`U_7`$):** Chaining directly to the Lean-kernel-certified Depth-4 spectral bound $`U_4 = 237833635627383 / 20779385000000`$ from `Vibe.SpectralDepth4Bracket` (which inherits `Vibe.SpectralDepth4Bracket`'s automaton-bijection boundary: the bijection from $`W(Gamma_{24})`$ to the 2,197-state transition table `SpectralDepth4Data` is verified in `spectral-survivor-elim-rust`) proves unconditionally $`h_E \ge 24 - U_4 = 12.554346742 > 12.5543 > 12.55`$, yielding via Benjamini-Schramm ($`p_c^{bond} \le 1 / (1 + h_E)`$) and Grimmett stochastic domination ($`phi_{p, q}^{free} \ge _{st} Bern(p / (p + q(1 - p)))`$) the unconditional Lean-certified ceilings $`beta_c^{FK,free}(Ising) \le (1 / 2) \ln(1 + 2 / h_E) = 0.073911367 < 0.0740`$ and $`beta_c^{FK,free}(Potts-3) \le \ln(1 + 3 / h_E) = 0.214273173 < 0.215`$. Using the tighter Rust-witnessed Depth-7 spectral upper bound $`U_7 = 789343379044279 / 68979860000000`$ ($`h_E \ge 12.556900825`$) sharpens these numerically to 0.073897392 (`34.72x` below the legacy Peierls LRO ceiling 2.566 previously serving as the only available upper bound on $`beta_c^{FK,free}`$) for Ising and 0.214233942 (`27.76x` below legacy 5.948) for Potts-3, whereas $`beta_f^{LRO}`$ itself tightens from `2.566 -> 2.399` and `5.948 -> 5.201`.
3. **Babson-Benjamini plus Grimmett free-boundary plaquette-cutset LRO upper bound ($`Delta_{\mathrm{plaq}} = 24`$):** Because $`W(\{3,4,3,4\})`$ is a right-angled Coxeter group whose relator 2-complex consists solely of 4-cycle squares, every minimal edge cutset is connected in the 4-cycle plaquette-adjacency graph whose degree is programmatically verified as $`Delta_{\mathrm{plaq}} = 8 x 3 = 24`$ across all 24 origin edges of $`B_3(O^+(5, F_{11}))`$. By Klarner's lattice-animal bound, the minimal cutset branching factor is $`mu_{\mathrm{cut}} = 23 x (23 / 22)^22 = 61.156307`$. Applying Grimmett's exact free-boundary FK(`p, q`) closed-edge bound $`q e^{-beta_q} / (1 + (q - 1) e^{-beta_q}) \le 1 / mu_{\mathrm{cut}}`$ gives $`beta_q \ge \ln(q mu_{\mathrm{cut}} - (q - 1))`$, formally proved in Lean Theorem 5 and yielding $`beta_f^{LRO}(Ising) \le (1 / 2) \ln(2 mu_{\mathrm{cut}} - 1) = 2.399185 < 2.40`$ (vs legacy 2.566) and $`beta_f^{LRO}(Potts-3) \le \ln(3 mu_{\mathrm{cut}} - 2) = 5.201084 < 5.21`$ (vs legacy 5.948).
4. **4-cycle and 3-Cube $`Q_3`$ Kikuchi CVM ladder:** Adding the 12 local 3-cubes per vertex (96 3-cubes through each vertex) shifts the Ising CVM critical point smoothly upward from the 4-cycle Square CVM value 0.043535518392 to the 3-Cube $`Q_3`$ CVM value 0.043535698171 (`+1.79779e-7`).

| Critical Quantity or Bound | Ising ($`q = 2`$) | Potts ($`q = 3`$) | Provenance |
| --- | --- | --- | --- |
| Bethe tree wired uniqueness $`beta_u`$ | 0.043505688495 | 0.118014679 | Exact $`T_{24}`$ tree reference |
| Bethe tree FK-free $`beta_c^{FK,free}`$ | 0.043505688495 | 0.127833372 ($`\ln(25/22)`$) | Exact $`T_{24}`$ tree reference |
| 4-cycle SAW lower bound $`beta_u \ge`$ | 0.043533138336 | N/A | Certified Collatz-Wielandt + Lean |
| 4-cycle Square Kikuchi CVM estimate | 0.043535518392 | N/A | Exact 24 squares/v CVM |
| 3-Cube $`Q_3`$ (4+6-cycle) Kikuchi CVM estimate | 0.043535698171 | N/A | Exact 12 cubes/v CVM |
| FK-free upper bound (Lean kernel $`U_4`$) $`beta_c^{FK,free} \le`$ | 0.073911367 ($`< 0.0740`$) | 0.214273173 ($`< 0.215`$) | Grimmett + BS + Lean $`U_4`$ |
| FK-free upper bound (Rust $`U_7`$ refinement) $`beta_c^{FK,free} \le`$ | 0.073897392 (`34.72x` vs legacy LRO 2.566) | 0.214233942 (`27.76x` vs legacy LRO 5.948) | Grimmett + BS + Rust $`U_7`$ |
| Plaquette-cutset LRO upper bound ($`Delta_{\mathrm{plaq}} = 24`$) $`beta_f^{LRO} \le`$ | 2.399185 ($`< 2.40`$) | 5.201084 ($`< 5.21`$) | Babson-Benjamini + Grimmett + Lean |

The proved loopy $`\{3,4,3,4\}`$ Ising chain is $`0.043533138336 \le beta_u \le beta_c^{FK,free} \le 0.073911367 (U_4) / 0.073897392 (U_7) \le beta_f^{LRO} \le 2.399185`$. As a separate loopless Bethe-tree reference only (not proved to sit inside the loopy $`\{3,4,3,4\}`$ chain), the $`T_{24}`$ spin-glass reconstruction threshold is $`beta_{\mathrm{SG}}^{Bethe} = atanh(1 / sqrt(23)) = 0.211617730`$.

## Lean Formal Verification Summary

All five headline theorems in `code/proof/Vibe/SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF.lean` compile cleanly under Lean `4.35.0` (`lake build Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF`) with zero warnings and zero axioms:

1. `thm_ssrl_sipser_spielman_coboundary_expansion_and_linear_soundness`
2. `thm_ssrl_4d_homological_product_o1_single_shot_soundness`
3. `thm_ssrl_lorentz_mod7_racg_homomorphism_and_exact_ridge_relations`
4. `thm_ssrl_radius3_b3_8857_injectivity_and_6cycle_freeness`
5. `thm_ssrl_loopy_3434_fk_free_benjamini_schramm_pinch_and_tier_c_honesty`

## Candid Tier C Boundaries

Three boundaries remain explicitly open and are never overstated:

1. **Unconditional 4D $`X^{17, q}`$ instantiation of $`C_{\mathrm{ss}}^{box}`$ and $`C_{\mathrm{res}}^{box}`$:** Our Lean theorems prove $`q`$-independent linear soundness on the primal and dual $`\mathrm{GF}(3)`$ Sipser-Spielman factors, box-supported $`B_2`$-slice linear soundness ($`C_{\mathrm{ss}}^{box} < 140`$, $`C_{\mathrm{res}}^{box} < 280`$), and the conditional Campbell-Quintavalle reduction, whereas unconditional full-complex 4D $`X^{17, q}`$ soundness requires two open Tier C hypotheses: full mixed $`C_2 = (B_2 (x) B_0^*) (+) (B_1 (x) B_1^*) (+) (B_0 (x) B_2^*)`$ product-expansion soundness and global surjectivity $`ker(H^T) = 0`$.
2. **Compact boundaryless finite Cayley quotients at exact radius 3:** While $`O^+(5, F_{11})`$ and $`O^+(5, F_{23})`$ are proven finite non-abelian groups achieving exact radius-3 ($`|B_3| = 8{,}857`$) and exact radius-4 ($`|B_4| = 162{,}049`$) injectivity, their full group orders exceed $`10^8`$, so practical boundaryless Cayley Monte Carlo at $`\le 65{,}536`$ vertices still carries residual distance-3 collisions ($`G_{65536}`$ reduces them 36.1% relative to $`G_{16384}`$), complemented by exact-radius-3 free-versus-wired Monte Carlo on $`B_3(O^+(5, F_{11}))`$.
3. **Single-point exact infinite-volume value of $`beta_f^{LRO}`$ on $`\{3,4,3,4\}`$:** Grimmett plus Benjamini-Schramm pinches $`beta_c^{FK,free}`$ rigorously into $`[0.043533138336, 0.073911367]`$ (Lean kernel $`U_4`$) and $`[0.043533138336, 0.073897392]`$ (Rust $`U_7`$ refinement), while the Babson-Benjamini plus Grimmett plaquette-cutset bound proves $`beta_f^{LRO} \le 2.399185`$ (Ising) and $`\le 5.201084`$ (Potts-3), leaving the exact single-point value of $`beta_f^{LRO}`$ inside $`(beta_c^{FK,free}, beta_f^{LRO,upper}]`$ open.
