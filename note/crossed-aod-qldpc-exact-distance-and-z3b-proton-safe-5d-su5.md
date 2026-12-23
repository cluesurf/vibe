# Crossed-AOD 2D Neutral-Atom qLDPC Compilation, Exact Distance Certification, and Z_3^B Proton-Safe Bulk-Split 5D SU(5)

**Scope:** Compiled Rust (`code/compute/physics/crossed-aod-qldpc-z3b-5d-su5-rust/src/main.rs`), fail-closed TypeScript cross-verification (`test/verify/crossed-aod-qldpc-exact-distance-and-z3b-proton-safe-5d-su5-lab.ts`), and custom-axiom-free Lean 4.35.0 formalization (`code/proof/Vibe/CrossedAODQLDPCExactDistanceAndZ3BProtonSafe5DSU5.lean`) addressing two open walls: (1) replacing idealized parallel neutral-atom scheduling with a real zero-crossing, zero-bystander-pickup 2D crossed-AOD optical-tweezer compiler while resolving exact minimum distances ($`d_X`$, $`d_Z`$) on $`2T x Z_8`$ and direct 4D $`D_4`$ qLDPC codes, and (2) protecting TeV-scale 5D $`\mathrm{SU}(5)`$ KK states against proton decay via an explicit $`Z_3^B`$ baryon-number parity on bulk-split $`10_Q + 10_u + 10_e + 5bar_d + 5bar_L`$ multiplets while auditing two-loop gauge unification and zero-leakage out-of-sample flavor (`CV_P9`).

**Does not prove:** Asymptotic `n -> infinity` qLDPC fault-tolerance thresholds, continuous-time Rydberg master-equation simulation, exact finite-field matrix distances inside Lean (certified in compiled Rust and independently cross-checked in TypeScript), or a zero-free-parameter derivation of all 18 Standard Model flavor observables or UV-brane gauge counterterms.

## Reproducibility and Parameter Disclosure

- **Rust full artifact:** `code/compute/physics/crossed-aod-qldpc-z3b-5d-su5-rust/results-full.json`
- **Full payload SHA-256:** `ab69df96f62a5b5253faeff6e816d73cda58d87df44f1c08ac186a8ccb2b5c42`
- **Smoke artifact:** `code/compute/physics/crossed-aod-qldpc-z3b-5d-su5-rust/results-smoke.json` (SHA-256 `562af3bd650d...`, 120 shots/point, 200 null trials)
- **Full run budget:** 2,000 Monte Carlo shots per point, 500 shots for the rushed-shuttle heating control, 2,000 matched stars-and-bars uniform lattice-prior null trials per flavor tier (reporting exact finite trial counts `fin7` and using `fin7 + 1` in $`p_{\mathrm{CV}}`$), and exact exhaustive Branch-and-Bound distance certification across all four codes.
- **Parameter count:** $`k_{\mathrm{continuous}} = 6`$, $`k_{\mathrm{discrete}} = 4`$.
  - Continuous physical inputs: $`m_{\mathrm{Rb87}} = 1.443160895 \times 10^{-25} kg`$, optical-tweezer pitch `4.0 um`, trap depth `1.0 mK`, nominal trap frequency $`50\,\mathrm{kHz}`$, $`T_2 = 1.5 s`$, circuit noise parameters $`p_{\mathrm{2q}} in \{1.5 \times 10^{-3}, 4.0 \times 10^{-3}\}`$, $`p_{\mathrm{meas}} in \{3.0 \times 10^{-3}, 8.0 \times 10^{-3}\}`$, $`p_{\mathrm{loss}} in \{0, 1.0 \times 10^{-3}\}`$, PDG 2024 electroweak inputs ($`alpha_{\mathrm{em}}^-1 = 127.930`$, $`\sin^2 theta_W = 0.23129`$, $`alpha_s = 0.1180`$, $`M_Z = 91.188\,\mathrm{GeV}`$), and warped 5D background ($`k / M_{\mathrm{Pl},\mathrm{red}} = 0.231`$, $`L_5 = 34`$, $`Lambda_{\mathrm{UV}} = M_5 = 2.656 k`$).
  - Discrete algorithmic and model choices: exact Patience-Sorting and zero-bystander rectangular subgrid crossed-AOD decomposition, Monte Carlo shot and BnB budgets, $`Z_3^B`$ (`3B mod 9`) bulk-split orbifold parity assignment, and $`Z/24`$ discrete flavor tiers $`k_{\mathrm{disc}} in \{9, 10, 11, 12\}`$.

## Part 1A: Real Crossed-AOD 2D Neutral-Atom Routing Compiler

Previous neutral-atom comparisons evaluated $`2T x Z_8`$ $`[[384, 8, d]]_2`$ against IBM BB12 $`[[144, 12, 12]]`$ under an idealized parallel clock (12 simultaneous layers per round). Real 2D crossed acousto-optic deflector (AOD) tweezers enforce two simultaneous hardware constraints on every parallel move batch:

1. **Order preservation and grid coherence:** for any two moved traps `i, j`, $`x_i < x_j \le > x'_i < x'_j`$ and $`y_i < y_j \le > y'_i < y'_j`$.
2. **Zero bystander pickup:** energizing column tones `X_active` and row tones `Y_active` traps every site in the Cartesian product $`X_{\mathrm{active}} x Y_{\mathrm{active}}`$, so $`(X_{\mathrm{active}} x Y_{\mathrm{active}}) \ batch_{\mathrm{src}}`$ must contain zero stationary occupied atoms.

The Rust compiler constructs explicit 2D SLM+AOD coordinates at $`grid_{\mathrm{spacing}} = 4.0 um`$, decomposes every parity-check CNOT layer into zero-crossing and zero-bystander-pickup AOD move batches, exports 100% of all 12 X and Z layers (including the non-product shift layers `3..5` of $`singleshot_{\mathrm{4d}}`$) alongside the full occupied-site set, and verifies 0 crossings and 0 bystander pickups across every single batch (independently re-verified in TypeScript across all 275 batches and 8,544 trap moves).

Each compiled batch $`b`$ shuttles $`|B_b|`$ ancillas outbound and back in time $`2 T_{s,b} + T_{\mathrm{CZ}}`$, incurring exact round-trip motional heating $`2 * n_{\mathrm{bar}}(d_b, T_{s,b})`$. Normalizing by total shuttled ancillas $`m_x + m_z`$ gives the per-shuttled-ancilla round-trip phonon heating $`sum_b (|B_b| / (m_x + m_z)) * 2 * n_{\mathrm{bar}}(d_b, T_{s,b})`$. In the circuit-level simulator, the resulting heating error `p_heat` is lumped with array idle dephasing $`p_{\mathrm{idle}} = 1 - \exp(-T_{\mathrm{round}} / T_2)`$ into the effective per-round transport error channel $`p_{\mathrm{transport}} = 1 - (1 - p_{\mathrm{heat}})(1 - p_{\mathrm{idle}})`$ applied per data qubit.

### Compiled Batch Counts and Layout Negative Controls

| Code | AOD-Aware Layout | Crossed-AOD Batches / Round | Overhead vs Ideal 12 | RMS Shuttle X / Z (um) | Max Shuttle (um) | Naive 2-Opt / Folded Batches | Naive Blowup | AOD-Aware `f_phys` (R3) | Naive `f_phys` (R3) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `ibm_bb_144_12_12_r12` | Natural Abelian `12 x 6` torus | 24 (`12X + 12Z`) | `2.00x` | 29.62 / 29.62 | 88.09 | 40 | `1.67x` | 14.52 Hz | 9.91 Hz |
| `lifted_2t_z8_n384_k8_gf2_r12` | Product $`Z_8 x 2T`$ (LDS-opt $`2T`$) | 68 (`34X + 34Z`) | `5.67x` | 57.57 / 57.57 | 170.88 | 918 | `13.50x` | 5.83 Hz | 0.86 Hz |
| `lifted_2t_z8_n384_k8_gf3_r12` | Product $`Z_8 x 2T`$ (LDS-opt $`2T`$) | 68 (`34X + 34Z`) | `5.67x` | 51.28 / 51.28 | 160.10 | 821 | `12.07x` | 5.60 Hz | 0.95 Hz |
| `singleshot_4d_d2x2twist_v64_n384_k6_gf2` | Factored $`2D_2 x 2D_2`$ `8x8` patches | 115 (`60X + 55Z`) | `9.58x` | 41.09 / 41.47 | 108.07 | 514 | `4.47x` | 47.15 Hz | 15.53 Hz |

The structural separation between Abelian and non-Abelian group codes is exact. Every Abelian cyclic shift on $`Z_{12} x Z_6`$ splits into at most 2 monotone crossed-AOD pieces (`per_layer_batch_counts = [2, 2, 2, 2, 2, 2]` on both X and Z, giving 24 batches for IBM BB12). On the LDS-optimized fixed $`2T`$ layout, $`2T x Z_8 \mathrm{GF}(2)`$ yields per-layer batch counts $`[1, 6, 8, 1, 6, 12]`$ (X) and $`[1, 6, 12, 1, 6, 8]`$ (Z), corresponding to $`2T`$ $`y`$-axis LDS values of 3, 4, and 6 multiplied by the 2-piece $`Z_8`$ shift (68 total batches), while $`2T x Z_8 \mathrm{GF}(3)`$ yields $`[1, 8, 8, 1, 6, 10]`$ (X) and $`[1, 6, 10, 1, 8, 8]`$ (Z), corresponding to $`2T`$ $`y`$-axis LDS values of 3, 4, and 5 (68 total batches). Note that any single order-3 $`2T`$ permutation in isolation can be relabeled to $`LDS = 2`$. Multi-batch splitting arises because a single fixed physical layout must accommodate multiple non-commuting $`2T`$ generators simultaneously. Under strict zero-bystander enforcement, a naive 2-opt Euclidean layout without AOD grid coherence blows batch counts up by `13.50x` (918 vs 68) on $`2T x Z_8 \mathrm{GF}(2)`$ and `4.47x` (514 vs 115) on $`singleshot_{\mathrm{4d}}`$.

### Matched 2,000-Shot Damped BP-OSD-2 Shootout (Regime 2 Hardware Baseline)

Noise inputs: $`p_{\mathrm{2q}} = 1.5 \times 10^{-3}`$, $`p_{\mathrm{meas}} = 3.0 \times 10^{-3}`$, $`p_{\mathrm{loss}} = 0`$, with `1.5x` qutrit gate factor and $`p_{\mathrm{leak}} = 7.5 \times 10^{-4}`$ on $`\mathrm{GF}(3)`$.

| Code | Schedule | Batches | `f_phys` (Hz) | `p_trans` / rd | Failures (`HX / HZ / Joint`) | $`p_1`$ / Cycle | Cycles / Atom | Lifetime / Atom (s) |
| --- | --- | ---: | ---: | ---: | --- | ---: | ---: | ---: |
| `ibm_bb_144_12_12_r12` | Ideal parallel | 12 | 24.68 | $`2.47 \times 10^{-3}`$ | `0 / 0 / 0` | $`< 1.25 \times 10^{-4}`$ | $`> 333.8`$ | $`> 13.53`$ |
| `ibm_bb_144_12_12_r12` | Physical AOD | 24 | 14.91 | $`4.01 \times 10^{-3}`$ | `0 / 3 / 3` | $`1.25 \times 10^{-4}`$ | 333.1 | 22.34 |
| `lifted_2t_z8_n384_k8_gf2_r12` | Ideal parallel | 12 | 26.61 | $`2.40 \times 10^{-3}`$ | `0 / 0 / 0` | $`< 1.87 \times 10^{-4}`$ | $`> 55.64`$ | $`> 2.09`$ |
| `lifted_2t_z8_n384_k8_gf2_r12` | Physical AOD | 68 | 5.89 | $`1.05 \times 10^{-2}`$ | `0 / 0 / 0` | $`< 1.87 \times 10^{-4}`$ | $`> 55.64`$ | $`> 9.44`$ |
| `lifted_2t_z8_n384_k8_gf3_r12` | Ideal parallel | 12 | 20.67 | $`2.86 \times 10^{-3}`$ | `0 / 0 / 0` | $`< 1.18 \times 10^{-4}`$ | $`> 139.8`$ | $`> 6.76`$ |
| `lifted_2t_z8_n384_k8_gf3_r12` | Physical AOD | 68 | 5.66 | $`1.06 \times 10^{-2}`$ | `0 / 0 / 0` | $`< 1.18 \times 10^{-4}`$ | $`> 139.8`$ | $`> 24.69`$ |
| `singleshot_4d_d2x2twist_v64_n384_k6_gf2` | Ideal parallel | 12 | 226.67 | $`3.00 \times 10^{-3}`$ | `0 / 0 / 0` | $`< 6.24 \times 10^{-5}`$ | $`> 107.3`$ | $`> 0.473`$ |
| `singleshot_4d_d2x2twist_v64_n384_k6_gf2` | Physical AOD | 115 | 47.49 | $`1.46 \times 10^{-2}`$ | `2 / 4 / 6` | $`1.25 \times 10^{-4}`$ | 53.49 | 1.126 |

### Matched 2,000-Shot Damped BP-OSD-2 Shootout (Regime 3 Stress with Atom Loss)

Noise inputs: $`p_{\mathrm{2q}} = 4.0 \times 10^{-3}`$, $`p_{\mathrm{meas}} = 8.0 \times 10^{-3}`$, $`p_{\mathrm{loss}} = 1.0 \times 10^{-3}`$.

| Code | Schedule | Batches | Round (us) | `f_phys` (Hz) | `p_heat` / `p_idle` / `p_trans` | Failures (`HX / HZ / Joint`) | $`p_1`$ / Cycle (Wilson 95% CI) | Cycles / Atom | Lifetime / Atom (s) |
| --- | --- | ---: | ---: | ---: | --- | --- | --- | ---: | ---: |
| `ibm_bb_144_12_12_r12` | Ideal parallel | 12 | 3526.9 | 23.63 | $`2.25 \times 10^{-4}`$ / $`2.35 \times 10^{-3}`$ / $`2.57 \times 10^{-3}`$ | `40 / 41 / 77` | $`3.27 \times 10^{-3}`$ (`[2.61e-3, 4.08e-3]`) | 12.76 | 0.540 |
| `ibm_bb_144_12_12_r12` | Physical AOD | 24 | 5739.5 | 14.52 | $`2.96 \times 10^{-4}`$ / $`3.82 \times 10^{-3}`$ / $`4.11 \times 10^{-3}`$ | `39 / 33 / 70` | $`2.96 \times 10^{-3}`$ (`[2.35e-3, 3.74e-3]`) | 14.06 | 0.968 |
| `lifted_2t_z8_n384_k8_gf2_r12` | Ideal parallel | 12 | 3281.9 | 25.39 | $`3.12 \times 10^{-4}`$ / $`2.19 \times 10^{-3}`$ / $`2.50 \times 10^{-3}`$ | `0 / 0 / 0` | $`< 1.87 \times 10^{-4}`$ (`[0, 2.40e-4]`) | $`> 55.64`$ | $`> 2.19`$ |
| `lifted_2t_z8_n384_k8_gf2_r12` | Physical AOD | 68 | 14291.1 | 5.83 | $`1.09 \times 10^{-3}`$ / $`9.48 \times 10^{-3}`$ / $`1.06 \times 10^{-2}`$ | `4 / 3 / 7` | $`4.38 \times 10^{-4}`$ (`[2.12e-4, 9.04e-4]`) | 23.77 | 4.077 |
| `lifted_2t_z8_n384_k8_gf3_r12` | Ideal parallel | 12 | 4181.0 | 19.93 | $`1.75 \times 10^{-4}`$ / $`2.78 \times 10^{-3}`$ / $`2.96 \times 10^{-3}`$ | `6 / 10 / 16` | $`6.33 \times 10^{-4}`$ (`[3.90e-4, 1.03e-3]`) | 26.07 | 1.308 |
| `lifted_2t_z8_n384_k8_gf3_r12` | Physical AOD | 68 | 14869.9 | 5.60 | $`8.62 \times 10^{-4}`$ / $`9.86 \times 10^{-3}`$ / $`1.07 \times 10^{-2}`$ | `28 / 19 / 45` | $`1.79 \times 10^{-3}`$ (`[1.34e-3, 2.40e-3]`) | 9.21 | 1.643 |
| `singleshot_4d_d2x2twist_v64_n384_k6_gf2` | Ideal parallel | 12 | 4561.8 | 219.21 | $`6.22 \times 10^{-5}`$ / $`3.04 \times 10^{-3}`$ / $`3.10 \times 10^{-3}`$ | `55 / 83 / 135` | $`2.91 \times 10^{-3}`$ (`[2.46e-3, 3.44e-3]`) | 2.30 | 0.0105 |
| `singleshot_4d_d2x2twist_v64_n384_k6_gf2` | Physical AOD | 115 | 21208.2 | 47.15 | $`6.77 \times 10^{-4}`$ / $`1.40 \times 10^{-2}`$ / $`1.47 \times 10^{-2}`$ | `110 / 135 / 233` | $`5.15 \times 10^{-3}`$ (`[4.53e-3, 5.85e-3]`) | 1.30 | 0.0276 |

### Candid Physical Hardware Verdict

Replacing the idealized parallel clock with a real zero-crossing, zero-bystander crossed-AOD compiler and full round-trip $`2 * n_{\mathrm{bar}}`$ motional heating exposes a sharp, honest architectural tradeoff:

1. **$`2T x Z_8`$ $`\mathrm{GF}(2)`$ $`[[384, 8, 16]]_2`$ still wins decisively on error rate, cycle efficiency, and passive memory lifetime under real crossed-AOD routing.** In Regime 3 stress with atom loss, $`2T x Z_8 \mathrm{GF}(2)`$ yields 7/2,000 failures ($`p_1 = 4.38 \times 10^{-4}`$) versus 70/2,000 ($`p_1 = 2.96 \times 10^{-3}`$) for IBM BB12, a **`6.77x` lower logical error rate per cycle**, **`1.69x` more logical cycles per dedicated atom** (23.77 vs 14.06), and **`4.21x` longer memory lifetime per atom** ($`4.077 s`$ vs $`0.968 s`$), even though its per-round transport noise rises to $`1.06 \times 10^{-2}`$ (`2.57x` higher than BB12's $`4.11 \times 10^{-3}`$).
2. **IBM BB12 wins on physical logical clock speed by `2.49x` ($`14.52\,\mathrm{Hz}`$ vs $`5.83\,\mathrm{Hz}`$) over $`2T x Z_8`$ $`\mathrm{GF}(2)`$.** Because BB12's Abelian torus shifts decompose into 24 crossing-free, zero-bystander batches versus 68 for non-Abelian $`2T x Z_8`$ (`2.83x` batch ratio), BB12 runs `2.49x` faster logical cycles on a single crossed-AOD pair.
3. **4D twisted single-shot $`[[384, 6, 8]]_2`$ wins on physical logical clock speed by `3.25x` over IBM BB12 ($`47.15\,\mathrm{Hz}`$ vs $`14.52\,\mathrm{Hz}`$) and `8.09x` over $`2T x Z_8`$**, despite requiring 115 zero-bystander batches per round, because single-shot 4D redundancy cuts syndrome rounds per logical cycle from 12 to 1. Its tradeoff is Regime 3 error rate ($`5.15 \times 10^{-3}`$, `1.74x` worse than BB12).
4. **$`2T x Z_8`$ $`\mathrm{GF}(3)`$ degrades harder under physical AOD transport** (45/2,000 vs 16/2,000 idealized): it beats BB12 on $`p_1`$ (`1.65x`) and memory lifetime (`1.70x`), while trailing BB12 on cycles/atom (9.21 vs 14.06) and clock ($`5.60\,\mathrm{Hz}`$ vs $`14.52\,\mathrm{Hz}`$).
5. **Rushed-shuttle heating negative control ($`2T x Z_8 \mathrm{GF}(2)`$, Regime 2, 500 shots):** compressing shuttle times to $`0.4x T_s^*`$ increases logical clock from $`5.89\,\mathrm{Hz}`$ to $`13.28\,\mathrm{Hz}`$ at the cost of catastrophic motional heating (`6999.9` vs 4.362 phonons/atom/round, a `1,605x` spike), driving failures from 0/500 to 500/500.

## Part 1B: Exact Minimum-Distance Certification

Using exact finite-field information-set Stern-2 upper bounds paired with **Dual-Logical-Constrained MRV Branch-and-Bound with Disjoint-Check Packing** over the orthogonal logical coset basis, every previously bracketed distance is resolved exactly ($`d_{\mathrm{lb}} == d_{\mathrm{ub}}`$, `exact = true`). All four codes' explicit minimum-weight logical codeword witnesses are independently verified in TypeScript against freshly reconstructed $`\mathrm{GF}(2)`$ and $`\mathrm{GF}(3)`$ parity-check matrices ($`H_Z w_X = 0`$, $`H_X w_Z = 0`$, and full Gaussian-elimination proof that $`w_X`$ lies outside $`rowspace(H_X)`$ and $`w_Z`$ lies outside $`rowspace(H_Z)`$):

| Code | Field | Parameters | Prior Bracket | Exact $`d_X`$ (Exhausted `<=`) | $`d_X`$ BnB Nodes | Exact $`d_Z`$ (Exhausted `<=`) | $`d_Z`$ BnB Nodes | Certified Exact Code |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | --- |
| `ibm_bb_144_12_12_r12` | $`\mathrm{GF}(2)`$ | $`n=144, k=12`$ | $`[12, 12]`$ | 12 ($`\le 11`$) | 3,422,996 | 12 ($`\le 11`$) | 3,698,960 | $`[[144, 12, 12]]_2`$ |
| `singleshot_4d_d2x2twist_v64_n384_k6_gf2` | $`\mathrm{GF}(2)`$ | $`n=384, k=6`$ | $`[8, 8]`$ | 8 ($`\le 7`$) | 11,499 | 8 ($`\le 7`$) | 11,709 | $`[[384, 6, 8]]_2`$ |
| `lifted_2t_z8_n384_k8_gf2_r12` | $`\mathrm{GF}(2)`$ | $`n=384, k=8`$ | $`[13, 16]`$ | 16 ($`\le 15`$) | 105,166,147 | 16 ($`\le 15`$) | 102,208,361 | **$`[[384, 8, 16]]_2`$** |
| `direct_4d_d4_16cell_v9_gf3` | $`\mathrm{GF}(3)`$ | $`n=288, k=6`$ | $`d_X in [13, 18], d_Z = 6`$ | 18 ($`\le 17`$) | 11,629,909 | 6 ($`\le 5`$) | 41,375 | **$`[[288, 6, (18, 6)]]_3`$** |

Both open distance brackets are closed at their upper bounds: $`2T x Z_8`$ $`\mathrm{GF}(2)`$ is certified as exact **$`[[384, 8, 16]]_2`$** ($`d_X = d_Z = 16`$, strictly exceeding IBM BB12's $`d = 12`$ by 4 units), and the direct 4D $`D_4`$ 16-cell $`V = 9`$ qutrit code is certified as exact **$`d_X = 18`$, $`d_Z = 6`$**.

## Part 2A: Explicit Z_3^B Proton-Safe Bulk-Split 5D SU(5) Orbifold

In the unprotected `(-,+)` $`8.32\,\mathrm{TeV}`$ `X, Y` KK benchmark, locating a unified $`10_1`$ at $`c(10_1) = 0.625`$ gave $`tau_p = 0.809\,\mathrm{yr}`$ (conservative matrix element) and $`5.514\,\mathrm{yr}`$ (JLQCD) against Super-Kamiokande's `2.4e34 yr` bound, ruling out unprotected TeV-KK unified 10 multiplets even at $`theta_{13} = 0`$.

To forbid proton decay to all orders without killing Standard Model Yukawas or Majorana seesaw neutrino masses while keeping $`q(5_H) = 0`$, we split each generation across five bulk $`\mathrm{SU}(5)`$ multiplets on $`S^1/(Z_2 x Z_2')`$ carrying an exact $`\mathrm{SU}(5)`$-commuting $`Z_3^B`$ baryon-number parity (`3B mod 9`, which reduces on every $`\mathrm{SU}(3)_c`$ color-singlet operator to `B mod 3`):

| Bulk Multiplet | Zero-Mode SM State | Orbifold Parity | `3B` | `3B mod 9` | Dynkin $`(T_1, T_2, T_3)`$ |
| --- | --- | --- | ---: | ---: | --- |
| $`24_{\mathrm{gauge}}`$ | $`G_{\mathrm{SM}} = (8,1)_0 + (1,3)_0 + (1,1)_0`$ | `(+,+)` | 0 | 0 | `(0.0, 2.0, 3.0)` |
| $`24_{\mathrm{gauge}}`$ | $`X, Y = (3,2)_{-5/6} + (3bar,2)_{+5/6}`$ | `(-,+)` | 0 | 0 | `(5.0, 3.0, 2.0)` |
| $`5_H`$ | $`H_2 = (1,2)_{+1/2}`$ | `(+,+)` | 0 | 0 | `(0.3, 0.5, 0.0)` |
| $`5_H`$ | $`H_3 = (3,1)_{-1/3}`$ | `(-,+)` | 0 | 0 | `(0.2, 0.0, 0.5)` |
| $`10_Q`$ | $`Q_L = (3,2)_{+1/6}`$ (partners $`u^{c'}, e^{c'}`$ `(-,+)`) | `(+,+)` | $`+1`$ | 1 | `(0.1, 1.5, 1.0)` |
| $`10_u`$ | $`u^c_R = (3bar,1)_{-2/3}`$ (partners $`Q', e^{c'}`$ `(-,+)`) | `(+,+)` | $`-1`$ | 8 | `(0.8, 0.0, 0.5)` |
| $`10_e`$ | $`e^c_R = (1,1)_{+1}`$ (partners $`Q'', u^{c''}`$ `(-,+)`) | `(+,+)` | 0 | 0 | `(0.6, 0.0, 0.0)` |
| $`5bar_d`$ | $`d^c_R = (3bar,1)_{+1/3}`$ (partner `L'` `(-,+)`) | `(+,+)` | $`-1`$ | 8 | `(0.2, 0.0, 0.5)` |
| $`5bar_L`$ | $`L_L = (1,2)_{-1/2}`$ (partner $`d^{c'}`$ `(-,+)`) | `(+,+)` | 0 | 0 | `(0.3, 0.5, 0.0)` |

### Exact Operator Selection Audit

| Operator | Physical Role | Dim | `Delta B` | `Delta L` | `3B mod 9` | `B mod 3` | Allowed under $`Z_3^B`$ | Allowed under 4-Mult $`Z_3`$ ($`q(5_H)=0`$) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| $`Q Q u^{c*} e^{c*}`$ | dim-6 `X,Y` proton decay (10-10) | 6 | $`+1`$ | $`+1`$ | 3 | 1 | **Forbidden** | Forbidden |
| $`Q L u^{c*} d^{c*}`$ | dim-6 `X,Y` proton decay (`10-5bar`) | 6 | $`+1`$ | $`+1`$ | 3 | 1 | **Forbidden** | Forbidden |
| `Q Q Q L` | dim-5 triplet-Higgs proton decay (`LLLL`) | 5 | $`+1`$ | $`+1`$ | 3 | 1 | **Forbidden** | Forbidden |
| $`u^c u^c d^c e^c`$ | dim-5 triplet-Higgs proton decay (`RRRR`) | 5 | $`-1`$ | $`-1`$ | 6 | 2 | **Forbidden** | Forbidden |
| $`(u^c d^c d^c)^2`$ | dim-9 $`Delta B = 2`$ `n-nbar` oscillation | 9 | $`-2`$ | 0 | 3 | 1 | **Forbidden** | Allowed |
| $`Q u^c H`$ | SM up-quark Yukawa | 4 | 0 | 0 | 0 | 0 | **Allowed** | Allowed |
| $`Q d^c H^*`$ | SM down-quark Yukawa | 4 | 0 | 0 | 0 | 0 | **Allowed** | Allowed |
| $`L e^c H^*`$ | SM charged-lepton Yukawa | 4 | 0 | 0 | 0 | 0 | **Allowed** | Allowed |
| `L L H H` | Weinberg $`Delta L = 2`$ Majorana seesaw | 5 | 0 | $`+2`$ | 0 | 0 | **Allowed** | **Forbidden** |
| $`Q^9 L^3`$ | $`Delta B = 3`$ multi-nucleon operator | 18 | $`+3`$ | $`+3`$ | 0 | 0 | **Allowed** | Allowed |

Note the exact $`q(5_H)`$ dichotomy proved in Lean and verified in TypeScript: for a 4-multiplet split ($`10_Q + 10_{u,e} + 5bar_d + 5bar_L`$), imposing a neutral Higgs $`q(5_H) = 0 (mod 3)`$ forces `L L H H` to have nonzero charge whenever `Q Q Q L` is forbidden, killing Majorana seesaw neutrino masses. Conversely, if $`5_H`$ carries nonzero charge $`q(5_H) = 1 (mod 3)`$, the 4-multiplet assignment $`(q_Q, q_{u,e}, q_d, q_L, q_H) = (0, 2, 1, 2, 1) mod 3`$ permits all three SM Yukawas and `L L H H` while forbidding all $`Delta B = 1`$ and $`Delta B = 2`$ operators. Splitting 10 into three bulk fields $`10_Q (+1) + 10_u (-1) + 10_e (0)`$ both restores $`q(5_H) = 0`$ proton stability ($`tau_p(X, Y) = infinity`$ at tree and all loop orders) and provides the independent $`c(u^c) \neq c(e^c)`$ localization freedom required to relieve the Georgi-Jarlskog flavor tension in Part 2C.

## Part 2B: Two-Loop Gauge Unification with Split-Bulk KK Thresholds

In warped 5D $`\mathrm{SU}(5)`$ at $`L_5 = 34`$ ($`M_{\mathrm{KK}} = 3.46\,\mathrm{TeV}`$, $`m_1^{(+,+)} = 8.49\,\mathrm{TeV}`$, $`Lambda_{\mathrm{UV}} = M_5 = 2.656 k`$), UV-localized split multiplets ($`c \ge 1/2`$) contribute zero IR logarithmic splitting, whereas IR-localized split multiplets ($`c < 1/2`$) shift the unified two-loop differential invariant $`I(v_1, v_2, v_3) = v_2 - (5/12) v_1 - (7/12) v_3`$ proportionally to the exact rational combination:

$`Delta_{\mathrm{split}} = (7/8) * \max(0, 1/2 - c_Q) - (5/8) * \max(0, 1/2 - c_u) - (1/4) * \max(0, 1/2 - c_e)`$

Because $`7 - 5 - 2 = 0`$, any generation with $`c_Q = c_u = c_e`$ cancels identically, and any split generation lying on the exact rational cancellation hyperplane $`7(1/2 - c_Q)_+ - 5(1/2 - c_u)_+ - 2(1/2 - c_e)_+ = 0`$ also preserves unification. Conversely, naively pushing $`e_3^c`$ to the UV brane ($`c_{e3} = 1/2`$) while leaving $`Q_3, u_3^c`$ at $`c = 0`$ breaks $`\mathrm{SU}(5)`$ unification badly.

| Scenario ($`L_5 = 34, Lambda_{\mathrm{UV}} = M_5`$) | $`(c_{Q3}, c_{u3}, c_{e3})`$ | Split `Delta I` | $`Delta delta_{\mathrm{UV}}`$ | `r_inf` | Ratio to `1/(4 pi)` | Ratio to `5/(4 pi)` | Passes Both NDA |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| $`M1_{\mathrm{UV},\mathrm{SPLIT},\mathrm{CUSTODIAL},\mathrm{3RD},\mathrm{GEN}}`$ | $`(0, 0, 0)`$ | 0.0000 | 0.0425 | 0.0212 | `0.534x` | `0.107x` | **Yes** |
| $`M1_{\mathrm{SPLIT10},\mathrm{EXACT},\mathrm{Z24},\mathrm{CANCEL},\mathrm{LINE}}`$ | `(7/24, 5/24, 12/24)` | $`+0.0004`$ | **0.0382** | 0.0191 | **`0.480x`** | **`0.096x`** | **Yes** |
| $`M1_{\mathrm{SPLIT10},\mathrm{IR},\mathrm{E3},\mathrm{UV},\mathrm{NAIVE},\mathrm{TENSION}}`$ | `(0, 0, 12/24)` | $`-0.8984`$ | **0.8699** | 0.4349 | `10.931x` | `2.186x` | **No (Fails Both)** |
| $`M1_{\mathrm{SPLIT10},\mathrm{IR},\mathrm{QU},\mathrm{SPLIT},\mathrm{NEG},\mathrm{CTRL}}`$ | `(0, 12/24, 12/24)` | $`-3.1442`$ | 3.1228 | 1.5614 | `39.242x` | `7.848x` | **No (Fails Both)** |

Bessel KK-sum truncation stability ($`N = 200`$ vs $`N = 400`$) is $`\le 6.25 \times 10^{-4}`$ across all four scenarios. Bulk-splitting 10 in the third generation does not automatically preserve NDA-safe unification. It preserves sub-`1/(4 pi)` unification ($`Delta delta_{\mathrm{UV}} = 0.0382`$, `0.48x` single-mode NDA) only when the IR split respects the cancellation line $`7 w_Q - 5 w_u - 2 w_e = 0`$.

## Part 2C: Zero-Leakage Predictive Flavor (`CV_P9`) Under Bulk-Split 10

Using the exact PDG 2024 18-observable flavor target, $`Z/24`$ discrete bulk charges, strict 10-train / 7-held-out zero-leakage cross-validation (`CV_P9`), and 2,000 matched stars-and-bars uniform lattice-prior null draws per tier (computing $`p_{\mathrm{CV}} = (1 + beats) / (fin7 + 1)`$ over the `fin7` finite draws, 1,962 to 1,984 out of 2,000), we compare the unsplit baseline against three progressively freer bulk-split 10 tiers:

| Tier | $`k_d`$ | `dof` | All-18 RMS (dex) | GJ RMS ($`m_b/m_{\mathrm{tau}}`$, $`m_s/m_{\mathrm{mu}}`$, $`m_d/m_e`$) | $`chi^2`$ | `BIC_chi2` | $`BIC_{\mathrm{2x}}`$ | Within `2x` | `CV` Train -> Held7 (dex) | Finite Nulls (`fin7/2000`) | Null $`p_{\mathrm{CV}}`$ (`z_log`) | Coupled $`Delta delta_{\mathrm{UV}}`$ |
| --- | ---: | ---: | ---: | --- | ---: | ---: | ---: | ---: | --- | ---: | --- | --- |
| $`UNSPLIT_{\mathrm{P9},\mathrm{BASELINE}}`$ | 9 | 9 | 0.3041 | 0.4752 (`0.214, 0.283, 0.743`) | 104,180.3 | 104,206.3 | 44.38 | $`14/18`$ | `0.3487 -> 0.5887` | 1,974 | $`1.67 \times 10^{-2}`$ ($`-1.82`$) | 0.0425 (unsafe $`tau_p`$) |
| $`SPLIT10_{\mathrm{P10},\mathrm{UNIFORM},E}`$ | 10 | 8 | 0.3041 | 0.4752 (`0.214, 0.283, 0.743`) | 104,180.3 | 104,209.2 | 47.27 | $`14/18`$ | `0.3341 -> 2.0537` | 1,962 | $`5.38 \times 10^{-1}`$ ($`+0.09`$) | 0.0425 (NDA pass) |
| **$`SPLIT10_{\mathrm{P11},\mathrm{UNIF},\mathrm{SAFE}}`$** | **11** | **7** | **0.2665** | **0.1981 (`0.126, 0.285, 0.144`)** | **12,127.7** | **12,159.5** | **45.90** | **$`15/18`$** | **`0.2888 -> 0.5903`** | **1,982** | **$`1.92 \times 10^{-2}`$ ($`-1.78`$)** | **0.1150 (`0.289x` $`\mathrm{SU}(5)`$ NDA)** |
| $`SPLIT10_{\mathrm{P12},\mathrm{FULL}}`$ | 12 | 6 | 0.1943 | 0.2039 (`0.151, 0.285, 0.144`) | 11,554.7 | 11,589.4 | 42.18 | $`16/18`$ | `0.1454 -> 1.1562` | 1,984 | $`2.64 \times 10^{-1}`$ ($`-0.76`$) | 0.1861 (`0.468x` $`\mathrm{SU}(5)`$ NDA) |

Dual SVD versus Hermitian $`Y Y^{dagger}`$ eigendecomposition agrees to `max |Delta |V_ij|| <= 2.33e-10` across all four tiers. Three clear findings emerge:

1. **A generation-uniform $`10_e`$ shift ($`SPLIT10_{\mathrm{P10}}`$, $`k_d = 10`$) fails completely** because $`m_b / m_{\mathrm{tau}}`$ and $`m_d / m_e`$ have opposite-sign Georgi-Jarlskog tensions. Adding a uniform shift leaves all-18 RMS unchanged ($`0.3041\,\mathrm{dex}`$) and collapses held-out CV ($`2.0537\,\mathrm{dex}`$, $`p_{\mathrm{CV}} = 0.538`$).
2. **The unification-safe split tier ($`SPLIT10_{\mathrm{P11},\mathrm{UNIF},\mathrm{SAFE}}`$, $`k_d = 11`$) resolves the Georgi-Jarlskog conflict without overfitting and stays $`Z_3^B`$ proton-safe.** Coupling $`n_{u3}`$ to $`n_{e3}`$ along the $`\mathrm{SU}(5)`$ cancellation constraint cuts Georgi-Jarlskog RMS by **`2.40x`** (`0.4752 -> 0.1981 dex`, reducing $`m_d / m_e`$ error from 0.743 to $`0.144\,\mathrm{dex}`$), cuts `BIC_chi2` by **`8.57x`** (`104,206 -> 12,159`), keeps held-out CV statistically significant ($`0.5903\,\mathrm{dex}`$, $`p_{\mathrm{CV}} = 1.92 \times 10^{-2}`$, $`z = -1.78`$), and keeps the coupled UV threshold (0.1150) at `0.289x` of the $`\mathrm{SU}(5)`$ NDA scale (`5/(4 pi)`).
3. **Unconstrained 3-shift splitting ($`SPLIT10_{\mathrm{P12},\mathrm{FULL}}`$, $`k_d = 12`$) overfits out of sample.** While training RMS drops to $`0.1943\,\mathrm{dex}`$ ($`16/18`$ within `2x`), held-out CV degrades to $`1.1562\,\mathrm{dex}`$ ($`p_{\mathrm{CV}} = 0.264`$), confirming the $`k_{\mathrm{disc}} \ge 12`$ overfitting wall.

## Part 3: Lean 4.35.0 Formal Theorems

Module: `code/proof/Vibe/CrossedAODQLDPCExactDistanceAndZ3BProtonSafe5DSU5.lean` (compiled with Lean 4.35.0, 0 errors, 0 warnings, 0 custom axioms, `check-lean-hygiene.ts --strict-portability` `CLEAN PASS`):

1. **`thm_caod_order_preservation_and_lds_batch_lower_bound`**: Proves that a 2D crossed-AOD move batch has zero crossings and zero stationary bystander pickups iff its $`x`$ and $`y`$ maps are order-preserving, grid-coherent, and satisfy `ZeroBystanderPickup b occupied`, proves every strictly decreasing subsequence of length $`L`$ forces $`L \le B`$ crossing-free batches via Pigeonhole/Dilworth, proves every Abelian cyclic shift on $`Z_M`$ decomposes into $`\le 2`$ crossing-free batches (1 for zero shift), and constructs the exact Hurwitz binary tetrahedral $`2T = \mathrm{SL}(2, 3)`$ left-multiplication permutation $`u_8 * (-)`$ directly from the 24-element quaternion multiplication table, proving $`perm^3 = id`$, zero fixed points (cycle type $`3^8`$), and an explicit `Fin 7` decreasing subsequence $`(2, 3, 5, 7, 18, 20, 22)`$ forcing $`B \ge 7`$ on the canonical Hurwitz ordering.
2. **`thm_caod_z3b_baryon_parity_proton_stability_and_split_su5_unification`**: Proves that under the explicit $`Z_3^B`$ (`3B mod 9`) assignment on $`10_Q + 10_u + 10_e + 5bar_d + 5bar_L`$, every $`Delta B = 1`$ four-fermion proton-decay operator and $`Delta B = 2`$ operator carries nonzero `ZMod 9` charge and is strictly forbidden, whereas SM Yukawas, `L L H H` ($`Delta L = 2`$), and $`Q^9 L^3`$ ($`Delta B = 3`$) carry exact `0 : ZMod 9`, proves both halves of the 4-multiplet $`Z_3`$ dichotomy ($`q(5_H) = 0 mod 3`$ forbids `L L H H` while $`q(5_H) = 1 mod 3`$ admits the $`(0, 2, 1, 2, 1)`$ witness), and proves the exact rational $`\mathrm{SU}(5)`$ cancellation law $`7 w_Q - 5 w_u - 2 w_e = 0`$ with $`Z/24`$ witness $`(w_Q, w_u, w_e) = (5/24, 7/24, 0)`$.
3. **`thm_caod_finite_size_and_effective_model_scope_boundary`**: Explicitly separates finite-size crossed-AOD benchmarks ($`n < 1000`$) and discrete-charge split-10 5D $`\mathrm{SU}(5)`$ scans from asymptotic `n -> infinity` qLDPC thresholds and zero-parameter SM derivations.

## Verification Command and Gate Summary

Run offline verification:

```sh
tsx test/verify/crossed-aod-qldpc-exact-distance-and-z3b-proton-safe-5d-su5-lab.ts
```

Verified gates (7/7 PASS, 9/9 live perturbed-computation mutants killed, bit-identical deterministic stdout):

- `G01` Cryptographic SHA-256 and finiteness integrity across `results-smoke.json` and `results-full.json`
- `G02` Independent TS 100%-layer crossed-AOD 0-crossing and 0-bystander-pickup check (275 batches, 8,544 trap moves, 0 crossings, 0 bystanders, explicitly covering shift layers `3..5` of $`singleshot_{\mathrm{4d}}`$) and naive-layout blowup controls
- `G03` Independent TS Rb-87 timing and shootout cross-check ($`maxRelErrPhys = 2.86 \times 10^{-16}`$) and rushed `0.4x` heating control (`6999.9` vs 4.362 phonons/round, 500/500 vs 0/500)
- `G04` Independent TS parity-check matrix and stabilizer-rowspace witness verification on all 4 codes ($`\mathrm{GF}(2)`$ $`[[144, 12, 12]]_2`$, $`[[384, 6, 8]]_2`$, $`[[384, 8, 16]]_2`$, and $`\mathrm{GF}(3)`$ $`[[288, 6, (18, 6)]]_3`$)
- `G05` Independent TS $`Z_3^B`$ operator charges, 4-multiplet $`q(5_H)`$ dichotomy, split-10 $`\mathrm{SU}(5)`$ invariant, and `CV_P9` flavor tier audit
- `G06` Lean 4.35.0 static hygiene plus private-path, phase-token, and internal-tag leak scan across Lean, Rust, and note
- `G07` Live perturbed-computation mutant suite via `runMutantSuite` (9/9 mutants killed, 0 survived)
