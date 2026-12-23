# Exact Massive 4D Causal Propagator and Unitary $`j \le 3/2`$ Binary-Tetrahedral Quantum Links

## Executive Summary

This study advances two concrete open problems in discrete four-dimensional causal scattering and unitary lattice gauge theory:

1. **Exact massive 4D Johnston causal-set propagator ($`K_m`$) and continuum-kernel ($`K_1 / H_1^{(2)}`$) lightcone-collar ablation:** On 4D Poisson Alexandrov causal diamonds (`N in {128, 256, 512, 1024}`, $`m = 8`$ deterministic realizations per $`N`$ in `full` mode, fixed-seed SplitMix64), we construct the exact lower-triangular massive Johnston retarded resolvent $`K_m = K_0 (I + (m^2 / rho) K_0)^{(-1)}`$ from the Hasse-link propagator $`K_0 = (1/(2 pi)) sqrt(rho/6) L`$, build the positive-frequency Sorkin-Johnston Feynman propagator $`G_F = K_m + i W_m`$, and compare it side-by-side against both the prior massless $`K_0`$ baseline and the exact continuum 4D massive Feynman kernel ($`K_1`$ spacelike plus $`H_1^{(2)}`$ timelike, cross-checked against a 4096-point composite midpoint rule on $`K_1(z) = int_0^{\inf} e^{(-z cosh t)} cosh t dt`$ across $`|z| in [0.25, 12.0]`$ to $`6.58 \times 10^{-14}`$, including the $`r > 10.5`$ asymptotic branch). Exact $`\mathrm{SO}^+(3,1)`$ boosts leave $`C`$, $`L`$, $`K_m`$, $`G_F`$, and all BPHZ scattering observables invariant to $`\le 4.69 \times 10^{-13}`$, while the fixed-clock $`D_{3,1}`$ control shifts $`B_{\mathrm{ren}}`$ by 75.99% and `sigma_mat` by 44.90%. **Candid scaling outcome:** replacing massless $`K_0`$ by exact massive Johnston $`K_m`$ on strictly timelike Hasse links does **not** cure the $`N`$-growth of the subtracted 4D bubble (`+563.6%`, power slope $`+0.890`$, compared to `+578.4%`, slope $`+0.902`$ for $`K_0`$). In the continuum-kernel ablation, the sharp-split comparison proves `cont_sharp_full == cont_sharp_tl` bit-for-bit ($`\max diff = 0.00 \times 10^{0}`$), confirming that the strictly spacelike $`K_1(m r)`$ tail is purely real and contributes identically zero to $`\mathrm{Re} B(P) = -\mathrm{Im}(D_F^2)`$. The `+197.9%` ($`N^{(+0.518)}`$) divergence of the $`sigma < 0`$ truncation is a **one-sided lightcone-collar chopping artifact**: cutting the $`+i eps^2`$ smeared lightcone collar in half at $`sigma = 0`$ leaves an uncompensated odd $`O(1/eps^2) \sim N^{(+1/2)}`$ boundary term, whereas preserving the symmetric two-sided $`+i eps^2`$ collar across $`sigma = 0`$ suppresses the mean by 99.67% ($`|2-sided| / |1-sided| = 0.0033`$ at $`N = 1024`$), leaving sign-oscillating finite-diamond lightcone sampling noise (`+0.00011 +/- 0.00032` SEM at $`N = 1024`$, $`< 0.7 sigma`$ from zero) and infrared diamond truncation relative to the infinite-volume analytic limit $`+0.009187`$.
2. **Unitary $`j \le 3/2`$ (30-dimensional $`\mathrm{SU}(2)`$ Peter-Weyl) quantum links with faithful $`2T`$ action, step-by-step `5 -> 13/3 -> 3 -> 1` N-ality gluon screening, and unprojected 3-link staggered Fock-space string breaking:** Extending the $`\mathrm{SU}(2)`$ Peter-Weyl link truncation from $`j \le 1`$ (14-dim) to $`j \le 3/2`$ ($`1^2 + 2^2 + 3^2 + 4^2 = 30`$ dim, carrying a faithful `2T x 2T` action with $`30 > |2T| = 24`$) with exact unitary $`1/2 x 1 = 1/2 + 3/2`$ Clebsch-Gordan intertwiners satisfies full order-24 binary-tetrahedral $`2T = <Q_8, H>`$ left and right Gauss covariance to $`6.44 \times 10^{-16}`$ and **restores the exact Peter-Weyl sum rule $`sum (W^{alpha beta})^{dagger} W^{alpha beta} = 2 I`$ on $`j = 1`$** (curing the $`j \le 1`$ ceiling drop `2 -> 2/3`), moving the truncation ceiling up to $`j = 3/2`$ where the exact mathematical sum rule evaluates to $`2j/(2j+1) = 3/4 = 0.7500`$ (missing the $`j = 2`$ channel weight $`5/4`$). Sparse 27,000-dim triangular plaquette and 24,300,000-dim 3D two-plaquette hinge dynamics populate $`j = 3/2`$ dynamically (0.01155 and 0.02940) with machine-precision unitarity and $`2T`$ Gauss invariance. In the $`\mathrm{SU}(2)`$-invariant spin-network ladder (dual-verified on an 810,000-dim unprojected square plaquette to $`5.33 \times 10^{-15}`$), strong-coupling $`R = 1`$ single-tube string tensions converge to exact Casimir ratios `V_1(1)/V_{1/2}(1) -> 8/3` (2.666461, $`\mathrm{err} = 2.06 \times 10^{-4}`$) and `V_{3/2}(1)/V_{1/2}(1) -> 5` (4.999084, $`\mathrm{err} = 9.16 \times 10^{-4}`$), followed by exact step-by-step N-ality physics on $`R = 2`$ and $`R = 3`$: at $`R = 2`$, $`j = 3/2`$ lowers energy via two-rail `3/2 -> 1 + 1/2` splitting ($`28/4 < 30/4`$, step `1 -> 2` ratio 4.334818 vs exact $`13/3`$, $`\mathrm{err} = 1.48 \times 10^{-3}`$); at $`R = 3`$, $`j = 3/2`$ enters pure-gauge gluon screening `3/2 -> 1/2` ($`37/4 < 39/4`$, step `2 -> 3` ratio 3.003714 vs exact 3, $`\mathrm{err} = 3.71 \times 10^{-3}`$, with asymptotic N-ality slope 1 for $`R \ge 4`$), while $`j = 1`$ reaches glue-lump degeneracy $`6 g_E^2`$ at $`R = 3`$ (`step 2 -> 3` ratio 2.647259). Finally, direct unprojected Gauss-invariant $`j \le 1`$ (14-dim link) 3-link / 4-site staggered Kogut-Susskind Fock-space exact diagonalization ($`N_F = 4`$, exact $`2T`$ Gauss residual $`\le 5.40 \times 10^{-16}`$ verified on every basis vector) side-by-side against the reduced spin-channel chain reveals a physical staggered baryon-number selection rule at even $`R = 2`$ (confining in full ED with `<Nq> = 0.135`, prematurely broken in the reduced chain with `<Nq> = 1.874`), followed by clean meson-pair string breaking at odd $`R = 3`$ ($`flux = 0.0073`$, `<Nq> = 2.038`).

## Scope and Open Boundaries

- **Scope:** Strictly deterministic finite-$`N`$ ($`N \le 1024`$) 4D Alexandrov causal-diamond scattering, finite-dimensional $`j \le 3/2`$ (30-dim $`\mathrm{SU}(2)`$ Peter-Weyl truncation carrying a faithful `2T x 2T` action, not a subspace of $`L^2(2T)`$ since $`30 > |2T| = 24`$) and $`j \le 1`$ (14-dim) quantum-link gauge models, $`\mathrm{SU}(2)`$-invariant spin-network Casimir ladders dual-verified against an 810,000-dim unprojected square plaquette, direct unprojected 3-link / 4-site staggered Fock-space ED, and machine-checked Lean 4.35.0 algebraic proofs in `code/proof/Vibe/MassiveCausalPropagatorAndHigherSpin2TLinks.lean` (3 public `thm_mcph_*` headlines, custom-axiom-free).
- **Does not prove:** Continuum `N -> infinity` convergence of the causal-set scattering bubble to infinite-volume 4D QFT, an infinite-dimensional `j -> infinity` continuum $`\mathrm{SU}(2)`$ limit or mass gap, full `3+1`D continuum Yang-Mills confinement, or $`2T`$-to-$`\mathrm{SU}(2)`$ indistinguishability. Over $`2T = \mathrm{SL}(2,3)`$ (whose irreps have dimensions `1, 1', 1'', 2, 2', 2'', 3` with $`sum d_i^2 = 24`$), $`D^{(j)}|_{2T}`$ **already becomes reducible at $`j = 3/2`$** (`2' + 2''`), and 4-valent vertices already distinguish $`2T`$ from $`\mathrm{SU}(2)`$ at $`j \le 1`$ ($`mult = 3`$ vs 2).

## Parameter Disclosure

- **Part 1 (Causal-Set Massive Propagator and Lightcone-Collar Ablation):**
  - $`k_{\mathrm{continuous}} = 5`$: $`m = 1.5`$, $`s = 12.0`$, $`s_0 = 0.0`$, $`g_R = 40.0`$, $`c_{\mathrm{eps}} = 0.35`$.
  - $`k_{\mathrm{discrete}} = 2`$: 4D Alexandrov diamond ($`V_4 = pi / 24`$, proper-time span $`T = 1.0`$), `N in {128, 256, 512, 1024}` with $`m = 8`$ realizations per $`N`$ in `full` mode (`N in {128, 256}`, $`m = 4`$ realizations per $`N`$ in `smoke` mode).
  - Deterministic PRNG: SplitMix64 seeded explicitly per `(N, realization)` index. Zero unseeded randomness.
  - Exact $`\mathrm{SO}^+(3,1)`$ boosts tested at $`N = 256`$: $`Lambda_x`$ ($`gamma = 5/3`$), $`Lambda_{111}`$ ($`gamma = 2`$), $`Lambda_{xy,Z}`$ ($`gamma = 3`$), $`Lambda_{111,Z}`$ ($`gamma = 7`$).
  - Continuum-kernel `T_ren` / `S_ren` values (`cont_full_mean_t_ren_abs`, `cont_full_mean_s_ren_minus_1`) use the analytic continuum phase space `rho_cont`, not a discrete causal-set cut.
- **Part 2 ($`j \le 3/2`$ Unitary $`\mathrm{SU}(2)`$ Peter-Weyl / $`2T`$ Links and Unprojected ED):**
  - $`k_{\mathrm{continuous}} = 6`$: edge hopping $`g_h = 0.65`$, plaquette couplings $`g_B = 0.45`$ (triangle) / 0.35 (hinge) / 0.25 (Casimir), electric coupling $`g_E = 0.70`$ (hinge) and $`g_E^2 in \{1, 2, 4, 8\}`$ ($`\{2, 8\}`$ in `smoke` mode), staggered quark mass $`M_q = 1.4`$ and string-breaking hopping $`g_h = 0.30`$ at $`g_E^2 = 2.0`$.
  - $`k_{\mathrm{discrete}} = 4`$: $`|2T| = 24`$, link Hilbert dimension 30 ($`j \le 3/2`$ $`\mathrm{SU}(2)`$ Peter-Weyl) vs 14 ($`j \le 1`$), `1..3`-plaquette $`\mathrm{SU}(2)`$ ladders (`1..2` in `smoke` mode), and 3-link / 4-site staggered half-filling ($`N_F = 4`$) chain.

## Part 1 Results: Exact Massive 4D Johnston $`K_m`$ vs Lightcone-Collar $`K_1 / H_1^{(2)}`$ vs $`K_0`$

### Bessel Verification and Exact $`\mathrm{SO}^+(3,1)`$ Boost Invariance

- Exact complex $`K_1(z)`$ power-series / asymptotic split ($`r = 10.5`$) vs 4096-point composite midpoint rule on $`K_1(z) = int_0^{\inf} e^{(-z cosh t)} cosh t dt`$ across 7 points including $`z = 12.0`$ ($`|z| > 10.5`$ asymptotic branch): max error $`6.581928 \times 10^{-14}`$ ($`< 1 \times 10^{-12}`$). Independent 2048-point midpoint check in TypeScript: max error $`8.005932 \times 10^{-16}`$.
- Exact timelike analytic continuation $`K_1(i x) = -(pi/2)(J_1(x) - i Y_1(x))`$: max error $`8.881784 \times 10^{-16}`$.
- Exact Minkowski metric preservation `||Lambda^T eta Lambda - eta||`: $`4.440892 \times 10^{-16}`$. Free $`g_R = 0`$ control: $`|T| = 0.0`$, $`|S - 1| = 0.0`$.
- Boost invariance across all 4 exact $`\mathrm{SO}^+(3,1)`$ transformations at $`N = 256`$: $`dC = 0`$, $`dL = 0`$, $`|dB_{\mathrm{ren}}(K_m)| \le 1.18 \times 10^{-16}`$, $`|dT_{\mathrm{ren}}| \le 1.71 \times 10^{-13}`$, $`|dS_{\mathrm{ren}}| \le 8.75 \times 10^{-15}`$, $`|dsigma_{\mathrm{mat}}| \le 4.70 \times 10^{-13}`$, $`|dB_{\mathrm{ren}}(2-sided collar)| \le 2.43 \times 10^{-15}`$, boosted optical and unitarity residuals $`\le 2.18 \times 10^{-13}`$.
- Fixed-clock $`D_{3,1}`$ negative control ($`Lambda_{111}`$, $`gamma = 2`$, `N = 181 -> 181`): $`B_{\mathrm{ren}}`$ shifts by 75.99% and `sigma_mat` shifts by 44.90%.

### Density Scaling Comparison ($`N = 128, 256, 512, 1024`$, $`m = 8`$ realizations per $`N`$)

| $`N`$ | Massive Johnston $`K_m`$ $`B_{\mathrm{ren}}`$ (rel. sample SD / SEM) | Massless $`K_0`$ $`B_{\mathrm{ren}}`$ | Two-Sided $`+i eps^2`$ Collar $`B_{\mathrm{ren}}`$ (SEM) | One-Sided $`sigma < 0`$ Collar Chop $`B_{\mathrm{ren}}`$ | Single-Ch Opt Res | Multi-Ch Opt Res | Wrong-Sign `-i eps` Opt Violation |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 128 | $`-0.00009`$ (36.7% / 0.00001) | $`-0.00008`$ | $`-0.00051`$ (0.00061) | $`+0.01091`$ | $`2.66 \times 10^{-15}`$ | $`8.92 \times 10^{-14}`$ | 7.94 |
| 256 | $`-0.00022`$ (18.7% / 0.00001) | $`-0.00020`$ | $`+0.00014`$ (0.00033) | $`+0.01657`$ | $`3.55 \times 10^{-15}`$ | $`2.50 \times 10^{-13}`$ | 15.31 |
| 512 | $`-0.00036`$ (13.8% / 0.00002) | $`-0.00033`$ | $`-0.00067`$ (0.00037) | $`+0.02277`$ | $`3.55 \times 10^{-15}`$ | $`5.99 \times 10^{-13}`$ | 20.84 |
| `1024` | $`-0.00061`$ (6.9% / 0.00002) | $`-0.00056`$ | $`+0.00011`$ (0.00032) | $`+0.03251`$ | $`1.78 \times 10^{-15}`$ | $`1.33 \times 10^{-12}`$ | 28.28 |
| **128->1024 Summary** | **`+563.6%` / slope $`+0.890`$** | **`+578.4%` / slope $`+0.902`$** | **mean $`< 0.7 sigma`$ from 0 at `N=1024` ($`\vert 2-sided\vert /\vert 1-sided\vert = 0.0033`$)** | **`+197.9%` / slope $`+0.518`$** | $`\le 3.56 \times 10^{-15}`$ | $`\le 1.34 \times 10^{-12}`$ | $`\ge 7.94`$ |

Additional diagnostics across all $`N`$: `||K_m - K_0||_F / ||K_0||_F` lies in `0.93%..1.14%`, sharp-split `max |cont_sharp_full - cont_sharp_tl| = 0.00e0` bit-for-bit, triangular resolvent solve residual $`\le 2.02 \times 10^{-18}`$, Sorkin-Johnston Pauli-Jordan residual `||2 Im(W_m) - Delta_m|| <= 1.59e-13`, minimum bare spectral-matrix eigenvalue $`\ge -1.47 \times 10^{-16}`$, and wrong-sign `-i eps` unitarity violation grows from 0.080 ($`N = 128`$) to 1.233 ($`N = 1024`$).

**Physical interpretation:** The $`N`$-growth seen in massless Hasse-link $`K_0`$ scattering is **not** a massless infrared artifact. Replacing $`K_0`$ by the exact massive Johnston retarded resolvent $`K_m`$ shifts $`K`$ by only `~1%` at $`m = 1.5`$ in a unit diamond and leaves the $`~N^{(+0.89)}`$ subtracted-bubble drift intact. In the continuum-kernel ablation, because $`D_F(sigma) = (m/(4 pi^2 r)) K_1(m r)`$ is purely real for strictly spacelike $`sigma > 0`$, $`-\mathrm{Im}(D_F^2)`$ vanishes identically outside the lightcone ($`sharp_{\mathrm{full}} == sharp_{\mathrm{tl}}`$ to $`0.00 \times 10^{0}`$). The `+197.9%` ($`N^{(+0.518)}`$) divergence of the $`sigma < 0`$ truncation arises solely from chopping the $`+i eps^2`$ smeared lightcone collar in half at $`sigma = 0`$, which leaves an uncompensated odd $`O(1/eps^2) \sim N^{(+1/2)}`$ boundary artifact. Keeping both sides of the $`+i eps^2`$ collar cancels 99.67% of that artifact at $`N = 1024`$, leaving sign-oscillating zero-consistent finite-diamond sampling noise (`+0.00011 +/- 0.00032` SEM, so no power-law fit is applied to its sign-oscillating mean) and infrared diamond truncation below the infinite-volume limit $`+0.009187`$.

## Part 2 Results: Unitary $`j \le 3/2`$ (30-Dim) $`\mathrm{SU}(2)`$ Peter-Weyl Links with Faithful $`2T`$ Action and Unprojected ED

### Exact 30-Dimensional Peter-Weyl Register and $`2T`$ Algebra

- Order-24 binary-tetrahedral group $`|2T| = 24`$ with faithful 4D spin-$`3/2`$ unitary representation $`|D^{(3/2)}(2T)| = 24`$ (reducible over $`2T`$ as `2' + 2''`, unitarity $`1.57 \times 10^{-16}`$, homomorphism $`2.22 \times 10^{-16}`$).
- 30-dimensional `j in {0, 1/2, 1, 3/2}` $`\mathrm{SU}(2)`$ Peter-Weyl truncation carrying a faithful `2T x 2T` action ($`1 + 4 + 9 + 16 = 30 > |2T| = 24`$): $`[L, R] = 0.0`$, left/right $`2T`$ Gauss covariance of $`W^{alpha beta}`$ = $`6.44 \times 10^{-16}`$, pseudoreality = $`4.64 \times 10^{-16}`$.
- Exact Peter-Weyl sum rule $`sum_{alpha,beta} (W^{alpha beta})^{dagger} W^{alpha beta}`$ on each spin sector (off-diagonals $`< 1 \times 10^{-13}`$):
  - $`j = 0`$: 2.0000 (exact 2)
  - $`j = 1/2`$: 2.0000 (exact 2)
  - $`j = 1`$: **2.0000** (exact 2, restored from the $`j \le 1`$ ceiling drop $`2/3 = 0.6667`$)
  - $`j = 3/2`$ (new ceiling): **0.7500** (exact $`2j / (2j + 1) = 3/4`$, missing the truncated $`j = 2`$ upward channel $`(2j+2)/(2j+1) = 5/4`$)
- Local 480-dim matter-gauge-matter edge gate (`2 x 2 x 30 x 4`): unitarity $`9.73 \times 10^{-14}`$, $`2T`$ Gauss invariance $`5.31 \times 10^{-14}`$, dynamical $`j = 3/2`$ population 0.3663. Paired broken-CG negative controls: asymmetric $`j = 3/2`$ Clebsch-Gordan breaks unitarity by 1.4483, and corrupting $`M = 0`$ breaks $`W`$ covariance by 0.6124 and Gauss invariance by 2.2273.
- Sparse multi-link dynamics: 27,000-dim triangular plaquette ($`unit = 0.0`$, $`2T = 1.09 \times 10^{-16}`$, $`dyn_{\mathrm{j3}}/2 = 0.01155`$) and 24,300,000-dim 3D two-plaquette orthogonal hinge ($`unit = 0.0`$, $`2T = 2.10 \times 10^{-16}`$, $`dyn_{\mathrm{j3}}/2 = 0.02940`$, non-commuting plaquette commutator `||[U_B0, U_B1]|| = 0.1737`, magnetic-electric commutator `||[U_B, U_E]|| = 1.0982`).

### Casimir Scaling ($`8/3`$ and 5) and Step-by-Step Pure-Gauge N-ality Screening (`5 -> 13/3 -> 3 -> 1`)

Operated in the $`\mathrm{SU}(2)`$-invariant spin-network subspace and dual-verified against the 810,000-dim unprojected square plaquette ($`\mathrm{err} = 5.33 \times 10^{-15}`$), with exact $`g_B = 0`$ $`R = 1`$ limit `(8/3, 5.0)`:

| $`g_E^2`$ ($`g_B = 0.25`$) | $`R = 1`$ $`V_1/V_{1/2}`$ (err vs $`8/3`$) | $`R = 1`$ $`V_{3/2}/V_{1/2}`$ (err vs 5) | Step `1 -> 2` $`j = 1`$ (vs $`8/3`$) | Step `1 -> 2` $`j = 3/2`$ (err vs $`13/3`$) | Step `2 -> 3` $`j = 1`$ (glue-lump onset) | Step `2 -> 3` $`j = 3/2`$ (err vs 3) |
|---:|---:|---:|---:|---:|---:|---:|
| 1.0 | 2.657037 ($`9.63 \times 10^{-3}`$) | 4.974811 ($`2.52 \times 10^{-2}`$) | 2.639187 | 4.375998 ($`4.27 \times 10^{-2}`$) | 2.518591 | 3.253547 ($`2.54 \times 10^{-1}`$) |
| 2.0 | 2.663624 ($`3.04 \times 10^{-3}`$) | 4.988179 ($`1.18 \times 10^{-2}`$) | 2.661855 | 4.352200 ($`1.89 \times 10^{-2}`$) | 2.599196 | 3.061378 ($`6.14 \times 10^{-2}`$) |
| 4.0 | 2.665857 ($`8.09 \times 10^{-4}`$) | 4.996495 ($`3.51 \times 10^{-3}`$) | 2.665733 | 4.338995 ($`5.66 \times 10^{-3}`$) | 2.630336 | 3.014970 ($`1.50 \times 10^{-2}`$) |
| 8.0 | 2.666461 ($`2.06 \times 10^{-4}`$) | 4.999084 ($`9.16 \times 10^{-4}`$) | 2.666453 | 4.334818 ($`1.48 \times 10^{-3}`$) | 2.647259 | 3.003714 ($`3.71 \times 10^{-3}`$) |

Strong-coupling ladder physics step-by-step:
- **$`R = 1`$:** Direct $`j = 3/2`$ tube ($`15/4 g_E^2`$) and $`j = 1`$ tube ($`2 g_E^2`$) win over all split states, reproducing exact Casimir ratios $`8/3`$ and 5.
- **$`R = 2`$ (`1 -> 2` step):** The $`j = 3/2`$ tube splits across the two ladder rails into $`j = 1`$ plus $`j = 1/2`$ with two $`j = 1/2`$ end rungs ($`V_{3/2}(2)/g_E^2 = 28/4 = 7.00 < 30/4 = 7.50`$), yielding step ratio $`(28/4 - 15/4)/(3/4) = 13/3 = 4.333333`$ (4.334818, $`\mathrm{err} = 1.48 \times 10^{-3}`$ at $`g_E^2 = 8`$).
- **$`R = 3`$ (`2 -> 3` step):** Pure-gauge gluon screening `3/2 -> 1/2` activates ($`top = [1, 1/2, 1]`$, $`bottom = [1/2, 0, 1/2]`$, $`rungs = [1/2, 1/2, 1/2, 1/2]`$, total $`37/4 = 9.25 < 39/4 = 9.75`$ for two-rail splitting), yielding step ratio $`(37/4 - 28/4)/(3/4) = 3.000000`$ (3.003714, $`\mathrm{err} = 3.71 \times 10^{-3}`$ at $`g_E^2 = 8`$), followed by asymptotic $`N`$-ality $`j = 1/2`$ slope 1 for $`R \ge 4`$. Simultaneously, $`j = 1`$ reaches its exact glue-lump degeneracy $`6.0 g_E^2`$ at $`R = 3`$ (and saturates at slope 0 for $`R \ge 4`$).

### Direct Unprojected $`j \le 1`$ (14-Dim Link) 3-Link / 4-Site Staggered Fock-Space ED vs Reduced Chain

Parameters: $`M_q = 1.4`$, $`g_E^2 = 2.0`$, $`g_h = 0.30`$, half-filling $`N_F = 4`$ (vacuum sector $`\dim = 20`$, exact all-basis $`2T`$ Gauss residual $`1.47 \times 10^{-16}`$, and $`\le 5.40 \times 10^{-16}`$ across every basis vector in every $`R = 1\text{–}3`$ sector):

| Separation $`R`$ | Quenched $`V(R)`$ | Unprojected 14-Dim ED (`dim`, `mult`, all-basis $`2T`$ err) | Unprojected $`V(R)`$, `flux`, `<Nq>` | Reduced Effective Chain (`dim`) | Reduced $`V(R)`$, `flux`, `<Nq>` |
|---:|---:|---|---:|---|---:|
| 1 | 1.5000 | $`\dim = 36`$, $`mult = 3`$, $`2T = 5.40 \times 10^{-16}`$ | 1.4833, 0.7382, 0.094 (`STRING`) | $`\dim = 15`$ | 1.4654, 0.7340, 0.063 (`STRING`) |
| 2 | 3.0000 | $`\dim = 34`$, $`mult = 2`$, $`2T = 3.52 \times 10^{-16}`$ | 2.9658, 0.7375, 0.135 (`STRING`) | $`\dim = 14`$ | 2.7301, 0.0665, 1.874 (`BROKEN`) |
| 3 | 4.5000 | $`\dim = 34`$, $`mult = 1`$, $`2T = 3.61 \times 10^{-16}`$ | 2.8412, 0.0073, 2.038 (`BROKEN`) | $`\dim = 17`$ | 2.7616, 0.0021, 2.005 (`BROKEN`) |

In the unprojected staggered Kogut-Susskind Hilbert space, sites alternate in staggered charge ($`(-1)^x`$). Placing static fundamental charges at $`x = 0`$ and $`x = 2`$ (both even) forbids screening by a single quark-antiquark pair ($`2 M_q`$), requiring a $`4 M_q`$ excitation instead, so $`R = 2`$ remains confining ($`V = 2.9658`$). At odd $`R = 3`$ ($`x = 0`$ even, $`x = 3`$ odd), a single dynamical pair screens both static charges cleanly ($`V = 2.8412`$, $`flux = 0.0073`$, `<Nq> = 2.038`).

## Part 3: Lean 4.35.0 Formalization Summary

Module: `code/proof/Vibe/MassiveCausalPropagatorAndHigherSpin2TLinks.lean` (checked under Lean `4.35.0` with 0 errors and 0 warnings, zero `sorry`, zero custom axioms, zero `native_decide`, zero `open Classical`, 0 external-kernel portability findings under `check-lean-hygiene --strict-portability`, and $`killed=3/3`$, `survived=0`, `malformed=0`, `staticErr=0`, `advisories=0` under $`check-lean-refuto --modules=MassiveCausalPropagatorAndHigherSpin2TLinks`$).

1. **`thm_mcph_massive_johnston_order_invariance_bphz_and_optical_unitarity`:** Proves abstract orthogonal-conjugation equivariance of $`(1 + c \cdot K_0) * K_m = K_0`$, real $`pauliJordanDelta K = K - K^T`$, and `retardedSym K` for any $`P`$ with $`P^T * P = 1`$, the Sorkin-Johnston Feynman identity $`liftRealMat K_m + i \cdot sjWightmanMat A_1 (pauliJordanDelta K_m) = liftRealMat (retardedSym K_m) + i \cdot liftRealMat A_1`$, exact $`\mathrm{SO}^+(3,1)`$ membership ($`Lambda^T eta Lambda = eta`$, $`\det = 1`$, $`Lambda_{00} > 0`$) and preservation of `s(p)`, `sigma(x)`, and $`p \cdot x`$ across all 4 exact boosts with timelike and spacelike witnesses, exact BPHZ UV subtraction cancellation, exact elastic optical theorem and S-matrix unitarity $`|S|^2 = 1`$, exact free $`g_R = 0`$ control, and exact wrong-sign `-i eps` optical violation.
2. **`thm_mcph_thirty_dim_j_le_3_2_peter_weyl_sum_rule_and_casimir_ratios`:** Proves the 14-dim ($`j \le 1`$) and 30-dim ($`j \le 3/2`$) $`\mathrm{SU}(2)`$ Peter-Weyl dimension identities ($`1^2 + 2^2 + 3^2 = 14`$, $`1^2 + 2^2 + 3^2 + 4^2 = 30`$), exact $`R = 1`$ Casimir ratios $`8/3`$ and 5 plus the step-by-step strong-coupling N-ality screening identities ($`R = 2`$ two-rail $`13/3`$, $`R = 3`$ pure-gauge gluon screening 3, asymptotic N-ality slope 1, and $`j = 1`$ glue-lump degeneracy $`3 C_2(1) = 8 C_2(1/2)`$), unitarity, $`\det = 1`$, spinor relations, and full $`2T = Q_8 \rtimes Z_3`$ cyclic conjugation ($`H Q_i H^{dag} = Q_j`$, $`H Q_j H^{dag} = Q_k`$, $`H Q_k H^{dag} = Q_i`$) for $`D^{(3/2)}`$, exact unitarity and full-$`2T`$ intertwining of `cgFusion6`, and exact diagonal entries of `peterWeylSumOp30` (2 on $`j = 0, 1/2, 1`$, and $`3/4`$ on $`j = 3/2`$).
3. **`thm_mcph_finite_causal_set_and_truncated_j_scope_boundary`:** Formalizes the monotone ceiling progression $`2/3 < 3/4 < 2`$ comparing $`peterWeylSumOp14 5 5 = 2/3`$ against $`peterWeylSumOp30 14 14 = 3/4 < 2 = peterWeylSumOp30 5 5`$, the corrupted `6 x 6` CG negative witness breaking both unitarity and $`2T`$ $`H`$-intertwining for all $`lambda > 0, lambda \neq 1`$, and faithful normalized finite tracial states on every $`M_n(C)`$ ($`n \ge 1`$).

## Verbatim Verification Output

Command: `npx tsx test/verify/massive-causal-propagator-higher-spin-2t-lab.ts`

```text
=================================================================================
MASSIVE 4D JOHNSTON PROPAGATOR & UNITARY j<=3/2 (30-DIM) 2T QUANTUM LINKS
=================================================================================
Parameter disclosure: Part 1: k_continuous = 5 (m=1.5, s=12.0, s_0=0.0, g_R=40.0, c_eps=0.35), k_discrete = 2 (4D Alexandrov diamond V_4=pi/24, N in {128,256,512,1024}, m=8 realizations/N). Part 2: k_continuous = 6 (g_h=0.65 edge, g_B=0.45 tri / 0.35 hinge / 0.25 Casimir, g_E=0.70 hinge / g_E^2 in {1,2,4,8}, M_q=1.4, g_h_sb=0.30), k_discrete = 4 (|2T|=24, dim_link=30 for j<=3/2 SU(2) Peter-Weyl vs 14 for j<=1, 1..3-plaquette SU(2) ladders, 3-link/4-site staggered half-filling N_F=4 chain).

[PASS] GATE-1A: Part 1 Massive 4D Johnston K_m, K_1/H_1^(2), and K_0 Baseline (Smoke + Full)
  K_1 quad_err=6.581928e-14, timelike_cont_err=8.881784e-16, eta_err=4.440892e-16, free=(|T|=0.000000e+0, |S-1|=0.000000e+0)
  boost Lambda_x_gamma_5_3  : dC=0, dL=0, dKm=4.610091e-18, dT=1.432145e-14, dS=1.570092e-16, dMat=4.547474e-13, dK1H1=9.809658e-17
  boost Lambda_111_gamma_2  : dC=0, dL=0, dKm=5.220453e-17, dT=7.652779e-14, dS=3.973994e-15, dMat=1.278977e-13, dK1H1=1.598605e-16
  boost Lambda_xy_Z_gamma_3 : dC=0, dL=0, dKm=5.505570e-17, dT=7.983731e-14, dS=4.222133e-15, dMat=4.405365e-13, dK1H1=3.015547e-16
  boost Lambda_111_Z_gamma_7: dC=0, dL=0, dKm=1.171101e-16, dT=1.700206e-13, dS=8.741376e-15, dMat=4.689582e-13, dK1H1=2.419709e-15
  N= 128 (m=8): K_m B_ren=-0.00009 (SD 36.7%, SEM 0.00001), K_0=-0.00008, 2-sided collar=-0.00051 (SEM 0.00061), 1-sided chop=0.01091, opt=2.664535e-15, mat_opt=8.921039e-14, bad_opt=7.94
  N= 256 (m=8): K_m B_ren=-0.00022 (SD 18.7%, SEM 0.00001), K_0=-0.00020, 2-sided collar=0.00014 (SEM 0.00033), 1-sided chop=0.01657, opt=3.552714e-15, mat_opt=2.495831e-13, bad_opt=15.31
  N= 512 (m=8): K_m B_ren=-0.00036 (SD 13.8%, SEM 0.00002), K_0=-0.00033, 2-sided collar=-0.00067 (SEM 0.00037), 1-sided chop=0.02277, opt=3.552714e-15, mat_opt=5.994924e-13, bad_opt=20.84
  N=1024 (m=8): K_m B_ren=-0.00061 (SD 6.9%, SEM 0.00002), K_0=-0.00056, 2-sided collar=0.00011 (SEM 0.00032), 1-sided chop=0.03251, opt=1.776357e-15, mat_opt=1.332439e-12, bad_opt=28.28
  Scaling (128->1024): K_m=563.6% (slope 0.890, sd_slope -0.765), K_0=578.4% (slope 0.902), 1-sided chop=197.9% (slope 0.518), sharp_full_vs_tl=0.000000e+0, 2-sided/1-sided@Nmax=0.0033
  Fixed-clock ctrl 4D_fixed_clock_D31_vs_Lambda_111_gamma_2: N=(181->181), B_ren shift=75.99%, sigma_mat shift=44.90%

[PASS] GATE-1B: Part 2 Unitary j<=3/2 (30-Dim) 2T Quantum Links, Casimir 8/3 & 5, and Unprojected ED
  |2T|=24, |D^(3/2)(2T)|=24, dim_link=30, [L,R]=0.000000e+0, W_cov=6.438699e-16, W_pseudo=4.644396e-16
  Sum rule (30-dim): j0=2.0000, j1/2=2.0000, j1=2.0000 (RESTORED from j<=1 0.6667), j3/2=0.7500
  Edge(480): unit=9.731241e-14, 2T=5.314002e-14, dyn_j3/2=0.3663 | broken_CG=(asym:1.4483, m0_W:0.6124, m0_G:2.2273)
  Tri(27000): unit=0.000000e+0, 2T=1.092738e-16, j3/2=0.01155 | Hinge(24300000): unit=0.000000e+0, 2T=2.104234e-16, j3/2=0.02940, ||[UB0,UB1]||=0.1737, ||[UB,UE]||=1.0982
  Casimir (dual_810k=5.329071e-15, gB0=(2.666667, 5.000000)):
    g_E^2=1.0: R=1 (1/1/2=2.657037 err=9.630107e-3, 3/2/1/2=4.974811 err=2.518907e-2) | step1->2 (1:2.639187, 3/2:4.375998 err_13/3=4.266434e-2) | step2->3 (1:2.518591, 3/2:3.253547 err_3=2.535468e-1)
    g_E^2=2.0: R=1 (1/1/2=2.663624 err=3.042327e-3, 3/2/1/2=4.988179 err=1.182125e-2) | step1->2 (1:2.661855, 3/2:4.352200 err_13/3=1.886677e-2) | step2->3 (1:2.599196, 3/2:3.061378 err_3=6.137795e-2)
    g_E^2=4.0: R=1 (1/1/2=2.665857 err=8.094235e-4, 3/2/1/2=4.996495 err=3.505171e-3) | step1->2 (1:2.665733, 3/2:4.338995 err_13/3=5.661190e-3) | step2->3 (1:2.630336, 3/2:3.014970 err_3=1.497035e-2)
    g_E^2=8.0: R=1 (1/1/2=2.666461 err=2.055863e-4, 3/2/1/2=4.999084 err=9.161775e-4) | step1->2 (1:2.666453, 3/2:4.334818 err_13/3=1.484626e-3) | step2->3 (1:2.647259, 3/2:3.003714 err_3=3.714149e-3)
    SB R=1: quenched V=1.5000 | unproj(dim=36,mult=3,2T=5.399868e-16) V=1.4833 flux=0.7382 <Nq>=0.094 [STRING] | reduced(dim=15) V=1.4654 flux=0.7340 <Nq>=0.063 [STRING]
    SB R=2: quenched V=3.0000 | unproj(dim=34,mult=2,2T=3.521788e-16) V=2.9658 flux=0.7375 <Nq>=0.135 [STRING] | reduced(dim=14) V=2.7301 flux=0.0665 <Nq>=1.874 [BROKEN]
    SB R=3: quenched V=4.5000 | unproj(dim=34,mult=1,2T=3.613558e-16) V=2.8412 flux=0.0073 <Nq>=2.038 [BROKEN] | reduced(dim=17) V=2.7616 flux=0.0021 <Nq>=2.005 [BROKEN]

[PASS] GATE-2: Independent Dual-Method TypeScript Cross-Checks
  TS Bessel: quad_err=8.005932e-16, cont_err=8.881784e-16 | TS 4D CS(N=20): dC=0, dL=0, dKm=6.363335e-19, dK1H1=7.459311e-17, min_eig=0.000000e+0
  TS 30-dim & CG6: cg6_u=0.000000e+0, cg6_2T=3.682193e-16, sum=(2.0000,2.0000,2.0000,0.7500), expi_u=1.104616e-14

[PASS] GATE-3: Lean 4.35.0 Static Hygiene (3/3 theorems, 0 banned tokens, 0 temp prefixes, 0 note-vs-Lean mismatches, 0 local paths)

[PASS] GATE-4: Live Perturbed-Computation Mutant Suite (12/12 killed, 0 survived)
  [M1] wrong-sign-ieps-breaks-optical-and-unitarity: KILLED
  [M2] free-g0-control-has-zero-scattering: KILLED
  [M3] fixed-clock-d31-breaks-boost-invariance: KILLED
  [M4] one-sided-lightcone-collar-chop-diverges: KILLED
  [M5] j-le-1-truncation-drops-j1-sum-rule-to-2-3: KILLED
  [M6] broken-asymmetric-3-2-cg-breaks-unitarity: KILLED
  [M7] corrupted-m0-cg-breaks-cg6-and-2t-gauss-law: KILLED
  [M8] zeroing-j3-2-sector-collapses-sum-rule-ceiling: KILLED
  [M9] wrong-sign-timelike-hankel-continuation-fails: KILLED
  [M10] wrong-mass-sign-in-johnston-resolvent-shifts-bubble: KILLED
  [M11] quenched-3link-chain-lacks-string-breaking-at-r3: KILLED
  [M12] reduced-chain-violates-staggered-baryon-selection-at-r2: KILLED

ALL GATES PASSED (318 fail-closed assertions, 0 failures)
```
