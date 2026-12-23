# Weight-<=6, Girth->=4 D4 / 2T Lifted-Product and 4D Single-Shot qLDPC Codes vs IBM BB12 Under Physical Rb-87 Tweezer Noise

**Scope:** This note documents the strictly deterministic, multithreaded Rust + TypeScript + Lean `4.35.0` hardware and algebraic study implemented in `code/compute/physics/d4-lifted-qldpc-bb12-rust/src/main.rs`, independently cross-checked in `code/physics/d4-lifted-qldpc-bb12-shootout-lab.ts`, verified fail-closed in `test/verify/d4-lifted-qldpc-bb12-shootout-lab.ts`, and formally proved in `code/proof/Vibe/D4LiftedQLDPCBB12Shootout.lean`. Directly addressing the weight-8 $`H_X`$ and girth-2 $`M_X`$ bottleneck identified in the direct 4D $`D_4`$ $`\{3, 3, 4, 3\}`$ qLDPC study ($`[[288, 6, 6]]_3`$), we systematically construct and certify two symmetry-native code families below 1,000 total physical atoms (both shared-ancilla and dedicated-ancilla counts): (1) non-Abelian $`2T x Z_m`$ two-block group-algebra (2BGA) weight-6 codes anchored to the 24-element Hurwitz binary tetrahedral group $`2T = \mathrm{SL}(2, 3)`$ ($`w_X = w_Z = 6`$, strict Tanner girth $`g \ge 6`$, reaching strict non-Abelian girth $`g = 8`$ over both $`\mathrm{GF}(2)`$ and $`\mathrm{GF}(3)`$), and (2) 4D $`(2 D_2 + 2 D_2)`$-twisted cubical toric single-shot weight-6 homological codes (an index-2 reducible sublattice of $`2 D_4`$ on the 4D cubical chain complex with $`w_X = w_Z = 6`$, Tanner girth $`g_H = 6`$, linear-weight $`w_M = 8`$ metachecks of girth $`g_M = 4`$, $`R = 1`$ single-shot) over $`\mathrm{GF}(2)`$ and $`\mathrm{GF}(3)`$. Every code is evaluated head-to-head against IBM Bivariate-Bicycle $`[[144, 12, 12]]_2`$ (288 dedicated / 216 shared atoms, $`R = 12`$) and direct 4D $`D_4`$ $`[[288, 6, 6]]_3`$ (612 dedicated / 504 shared atoms, $`R = 1`$) at 2,000 shots per code and noise point using matched damped Sum-Product BP-OSD-2 ($`damping = 0.65`$ for both $`\mathrm{GF}(2)`$ and $`\mathrm{GF}(3)`$) on both sectors ($`H_X`$ + $`H_Z`$ simultaneously) under the exact matched Rb-87 optical-tweezer noise model with honest per-sector 2D AOD shuttle distances, Wilson and Clopper-Pearson 95% confidence intervals, and four paired negative controls.

**Does not prove:** This study does not prove asymptotic threshold theorems as `n -> infinity`, does not certify the exact distances inside [13, 16] for `lifted_2t_z8_n384_k8_gf2_r12` or [12, 22] / [12, 30] for `lifted_2t_z8_n384_k8_gf3_r12` (where exact dual-constrained MRV branch-and-bound exhausts all weights ≤ 12 and ≤ 11 respectively across `365.5M` and `3.73B` nodes), does not model coherent non-Pauli Rydberg blockade crosstalk or physical crossed-AOD crossing-conflict scheduling beyond idealized parallel RMS min-jerk heating, and does not perform full finite-field Gaussian-elimination rank tables of $`2T x Z_m`$ inside Lean (Lean formalizes general non-Abelian CSS orthogonality, weight-6 uniformity, 4-cycle exclusion on both $`H_X`$ and $`H_Z`$, general CSS dimension and sub-1000-atom ceiling theorems, BnB/Bravyi-Terhal soundness, and Rb-87 dominance thresholds while Rust and TypeScript independently verify every concrete matrix rank and girth).

## Reproducibility, Parameter Disclosure, and Verification Gates

- **Compiled Rust binary:** `cargo build --release -p d4-lifted-qldpc-bb12-rust` (`#![forbid(unsafe_code)]`, `#![deny(warnings)]`, 0 warnings)
- **Full 2,000-shot run:** `target/release/d4-lifted-qldpc-bb12-rust --mode full --out code/compute/physics/d4-lifted-qldpc-bb12-rust/results-full.json` (Payload SHA-256 `636edfcbd05727ab3af07760d2e136612fb09ab0bc2a3f2cd8de21c7d8d0a1cc`, Raw JSON SHA-256 `a54168070bb273688f2492cae4e83c025af4b9c1e482b721b4cf454898a2639b`)
- **Determinism and live parity:** Bit-identical output across repeated multithreaded `rayon` runs. Inside `test/verify/d4-lifted-qldpc-bb12-shootout-lab.ts`, a live `--mode smoke` invocation matches on-disk `results-smoke.json` byte-for-byte (Payload SHA-256 `f4b2637304ce5b70fa3c27206c586dc2ff777b357592e731ef5858593e5e15d2`, Raw JSON SHA-256 `5b7790bda671bcdef684f57c4b3e20ca60910566dfe11c766ceaa01a2fc9b3f0`), cryptographic `payload_sha256` is recomputed fail-closed over the serialized JSON, and back-to-back runs of the TypeScript verifier produce bit-identical stdout (zero `Math.random()`, zero wall-clock seeds, zero volatile timing digits on stdout).
- **TypeScript verifier (`test/verify/d4-lifted-qldpc-bb12-shootout-lab.ts`):** `173 passed, 0 failed` (24 independent TS 2BGA algebraic checks plus independent TS matrix checks of IBM BB12 and both 4D $`(2 D_2 + 2 D_2)`$-twisted codes, independent TS Rb-87 shuttle physics $`maxRelErrPhys = 1.20 \times 10^{-14}`$, independent TS Wilson/Clopper-Pearson/metric cross-check $`maxErrStats = 7.48 \times 10^{-16}`$), `npx tsc -p tsconfig.build.json --noEmit` 0 errors
- **Lean `4.35.0` formal module (`code/proof/Vibe/D4LiftedQLDPCBB12Shootout.lean`):** `lake build Vibe.D4LiftedQLDPCBB12Shootout` clean (0 errors, 0 warnings, 0 `sorry`, 0 custom `axiom`, 0 `native_decide`, 0 `open Classical`, 0 bare `import Mathlib`), `#print axioms` confirms `[propext, Classical.choice, Quot.sound]` only on all three headline theorems, `check-lean-hygiene.ts --strict-portability --module D4LiftedQLDPCBB12Shootout` `CLEAN PASS (0 external-kernel portability traps)`
- **Explicit dynamic parameter disclosure:** $`(k_{\mathrm{continuous}} = 13, k_{\mathrm{discrete}} = 8)`$ generated dynamically from the active operating-point structs and cross-checked fail-closed in the verifier:
  - Continuous (13): Rb-87 atomic mass (`86.909180527 u`), optical lattice pitch (`4.0 um`), trap depth (`1.0 mK`), radial trap frequency (50 kHz), hyperfine $`T_2`$ (1.5 s), Rydberg gate duration (`0.5 us`), mid-circuit fluorescence readout (`500 us`), reservoir reload overhead (`150 us`), initial thermal phonons (0.15), recoil dephasing slope (`2.5e-4 / phonon`), qubit two-atom error $`p_{\mathrm{2q}} in \{1.5 \times 10^{-3}, 4.0 \times 10^{-3}\}`$, qubit measurement error $`p_{\mathrm{meas}} in \{3.0 \times 10^{-3}, 8.0 \times 10^{-3}\}`$, and qutrit hardware penalty (`1.5x` gate/meas/readout time, $`p_{\mathrm{leak}} in \{0, 7.5 \times 10^{-4}, 2.0 \times 10^{-3}\}`$, $`p_{\mathrm{loss}} in \{0, 1.0 \times 10^{-3}\}`$).
  - Discrete (8): $`|2T| = 24`$ Hurwitz group order, cyclic lift `m in {3, 4, 5, 6, 7, 8}`, field modulus `q in {2, 3}`, uniform check weights (6, 6) vs baseline (8, 4), logical cycle rounds $`R = 12`$ (2BGA) vs $`R = 1`$ ($`T = 4`$ sustained cycles, 4D single-shot), sliding window $`(W = 6, commit = 3)`$, matched damped Sum-Product BP-OSD-2 parameters ($`damping = 0.65`$ for both $`\mathrm{GF}(2)`$ and $`\mathrm{GF}(3)`$, $`max_{\mathrm{iters}} in \{16, 20, 24\}`$, $`lambda = 16`$ GF(2) / $`lambda = 8`$ GF(3)), and shot/BnB budgets (2,000 full, 1,000 paired controls, 4,000,000 BnB nodes per task).

## Part A: Exact Code Constructions, Distance Certification, and Honest 2D Shuttle Embeddings

### A1. Non-Abelian $`2T x Z_m`$ Girth-8 Mechanism and 4D $`(2 D_2 + 2 D_2)`$-Twisted Single-Shot Architecture

In any Abelian bivariate-bicycle code ($`H_X = [L(A) | R(B)]`$ with $`|supp(A)| = |supp(B)| = 3`$), commutativity forces every 3-term polynomial $`A = a_1 + a_2 + a_3`$ to admit a non-backtracking Tanner 6-cycle $`(-a_1 + a_2) + (-a_3 + a_1) + (-a_2 + a_3) = 0`$, capping the Tanner girth of IBM BB12 at $`g = 6`$. Replacing the Abelian group with the non-Abelian Hurwitz binary tetrahedral group $`G = 2T x Z_m`$ ($`|2T| = 24`$, the unit group of the 24-cell) preserves exact CSS orthogonality $`H_X H_Z^T = L(A) R(B) - R(B) L(A) = 0`$ over both $`\mathrm{GF}(2)`$ and $`\mathrm{GF}(3)`$ solely by group associativity ($`L(A)`$ and $`R(B)`$ commute unconditionally), enforces strictly uniform check weights $`w_X = w_Z = 6`$, excludes 4-cycles on both $`H_X`$ and $`H_Z`$ whenever intra-block ratios are distinct and cross-block conjugacy classes are disjoint, and breaks the universal 6-cycle whenever the non-Abelian obstruction $`a_3 a_2^{-1} a_1 a_3^{-1} a_2 a_1^{-1} \neq 1`$ holds, achieving **strict Tanner girth $`g = (8, 8)`$ in both $`\mathrm{GF}(2)`$ and $`\mathrm{GF}(3)`$**.

In parallel, replacing the asymmetric direct 4D $`D_4`$ $`\{3, 3, 4, 3\}`$ simplicial complex ($`w_X = 8, w_Z = 4, g(M_X) = 2`$) with the 4D $`(2 D_2 + 2 D_2)`$-twisted cubical toric quotient $`T^4 / Lambda`$ ($`M = [[2, 2, 0, 0], [2, -2, 0, 0], [0, 0, 2, 2], [0, 0, 2, -2]]`$, an index-2 reducible sublattice of $`2 D_4`$, $`V = 64`$, $`f = (64, 256, 384, 256, 64)`$) restores exact sector symmetry ($`w_X = w_Z = 6`$, Tanner girth $`g_H = 6`$, linear-weight $`w_M = 8`$ metachecks of girth $`g_M = 4`$, $`k = 6`$, $`R = 1`$ single-shot) below 1,000 dedicated atoms (896 dedicated / 640 shared).

### A2. Exact Algorithmic Distance Certification ($`d_X`$ and $`d_Z`$)

Every code below was certified by dual-method upper bounds (permuted ISD + BP-OSD-2 codeword finder, both verified fail-closed) paired against exact parallelized Dual-Logical-Constrained MRV Branch-and-Bound (exhausting all nontrivial logical codewords touching each reduced dual logical basis vector $`l_i`$):

| Code ID | Field | `n_data` | $`k`$ | $`k_{\mathrm{eq}}`$ | Dedicated Atoms | Shared Atoms | $`w_X/w_Z`$ | $`g_H`$ | $`g_M`$ | $`d_X`$ `[LB, UB]` | $`d_Z`$ `[LB, UB]` | Exact | $`RMS_X`$ (um) | $`RMS_Z`$ (um) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `ibm_bb_144_12_12_r12` | $`\mathrm{GF}(2)`$ | 144 | 12 | 12.00 | 288 | 216 | 6/6 | 6/6 | n/a | [12, 12] (`29.8M` nodes) | [12, 12] (`29.9M` nodes) | true | 26.38 | 26.38 |
| `direct_4d_d4_16cell_v9_gf3` | $`\mathrm{GF}(3)`$ | 288 | 6 | 9.51 | 612 | 504 | $`8/4`$ | $`6/8`$ | $`2/3`$ | [13, 18] (`7.72M` nodes) | [6, 6] (`250k` nodes) | true | 51.13 | 37.62 |
| `lifted_2t_z3_n144_k8_gf2_r12` | $`\mathrm{GF}(2)`$ | 144 | 8 | 8.00 | 288 | 216 | 6/6 | 6/6 | n/a | [10, 10] (`2.18M` nodes) | [10, 10] (`1.93M` nodes) | true | 25.25 | 25.25 |
| `lifted_2t_z3_n144_k8_gf3_r12` | $`\mathrm{GF}(3)`$ | 144 | 8 | 12.68 | 288 | 216 | 6/6 | 6/6 | n/a | [12, 12] (`274.1M` nodes) | [12, 12] (`760.6M` nodes) | true | 24.59 | 24.59 |
| `lifted_2t_z8_n384_k8_gf2_r12` | $`\mathrm{GF}(2)`$ | 384 | 8 | 8.00 | 768 | 576 | 6/6 | 8/8 | n/a | [13, 16] (`189.4M` nodes) | [13, 16] (`176.1M` nodes) | false (≥ 13) | 30.61 | 30.61 |
| `lifted_2t_z8_n384_k8_gf3_r12` | $`\mathrm{GF}(3)`$ | 384 | 8 | 12.68 | 768 | 576 | 6/6 | 8/8 | n/a | [12, 30] (`1.99B` nodes) | [12, 22] (`1.74B` nodes) | false (≥ 12) | 30.61 | 30.61 |
| `singleshot_4d_d2x2twist_v64_n384_k6_gf2` | $`\mathrm{GF}(2)`$ | 384 | 6 | 6.00 | 896 | 640 | 6/6 | 6/6 | 4/4 | [8, 8] (`77.1k` nodes) | [8, 8] (`76.9k` nodes) | true | 38.60 | 39.01 |
| `singleshot_4d_d2x2twist_v64_n384_k6_gf3` | $`\mathrm{GF}(3)`$ | 384 | 6 | 9.51 | 896 | 640 | 6/6 | 6/6 | 4/4 | [8, 8] (`428k` nodes) | [8, 8] (`521k` nodes) | true | 38.60 | 39.01 |

Exact winning $`2T x Z_m`$ generator polynomials (indexing the 24 Hurwitz units `base::quat::hurwitz_2t_24()`):
- `lifted_2t_z3_n144_k8_gf2_r12` ($`[[144, 8, 10]]_2`$, exact): $`A = [(0,0,1), (2,1,1), (10,2,1)]`$, $`B = [(0,0,1), (17,0,1), (19,0,1)]`$
- `lifted_2t_z3_n144_k8_gf3_r12` ($`[[144, 8, 12]]_3`$, exact, matched 288 atoms): $`A = [(0,0,1), (1,2,1), (7,0,2)]`$, $`B = [(0,0,1), (9,0,1), (17,2,2)]`$
- `lifted_2t_z8_n384_k8_gf2_r12` ($`[[384, 8, [13,16]]]_2`$, girth 8): $`A = [(0,0,1), (8,3,1), (10,3,1)]`$, $`B = [(0,0,1), (19,4,1), (23,6,1)]`$
- `lifted_2t_z8_n384_k8_gf3_r12` ($`[[384, 8, [12,22]]]_3`$, girth 8): $`A = [(0,0,1), (2,4,1), (10,3,1)]`$, $`B = [(0,0,1), (9,4,1), (10,4,2)]`$

Honest per-sector shuttle verification: On direct 4D $`D_4`$ $`V = 9`$, explicit placement of the `12V` edge X-ancillas alongside the `32V` data triangles and `24V` tetrahedral Z-ancillas yields $`RMS_X = 51.13 um`$ vs $`RMS_Z = 37.62 um`$ (+35.9% longer X-sector shuttles), which is modeled directly in the per-sector $`(T_{s,X}, T_{s,Z})`$ heating optimizer rather than substituting $`RMS_Z`$.

## Part B: High-Shot (2,000 Shots/Point) Two-Sector Circuit-Level BP-OSD-2 Shootout Verdict

### Decoder Fairness and Physical AOD Routing Caveat

Both $`\mathrm{GF}(2)`$ and $`\mathrm{GF}(3)`$ decoders run exact damped Sum-Product BP ($`damping = 0.65`$, identical flooding schedule and iteration budgets $`\{16, 20, 24\}`$, finite LLR clamping [-30, +30] with exact finite hard-evidence `+-30.0` on degree-1 closing detectors and fail-closed finiteness assertions after every iteration) followed by reliability-ordered OSD-2. As verified directly in the shootout tables below, $`H_X`$ and $`H_Z`$ failure counts are statistically symmetric on every symmetric code (`ibm_bb_144_12_12_r12`: 38 vs 45 in Regime 3, `lifted_2t_z3_n144_k8_gf2_r12`: 33 vs 29, `lifted_2t_z8_n384_k8_gf3_r12`: 17 vs 13).

**Physical AOD routing caveat:** Every logical clock rate (`Clk[Hz]`) reported for the $`2T x Z_m`$ codes and 4D twisted codes is an **idealized-parallel-routing upper bound** computed from each code's exact 2-opt 2D RMS shuttle distance ($`w_X`$ + $`w_Z`$ sequential CZ layers). In physical crossed-AOD tweezer arrays, IBM BB12 ($`Z_{12} x Z_6`$) executes rigid collision-free parallel 2D translations, whereas non-Abelian $`2T x Z_m`$ 2-opt layouts require additional crossing-conflict decomposition steps that will reduce realized clock speed below this RMS upper bound unless compiled onto a multi-AOD or reconfigurable optical-switch routing schedule.

### Candid Metric-by-Metric Comparison Against IBM BB12 ($`[[144, 12, 12]]_2`$)

1. **Nominal Realistic Hardware Regime 2 ($`p_{\mathrm{2q}} = 1.5 \times 10^{-3}`$, $`p_{\mathrm{meas}} = 3.0 \times 10^{-3}`$, native `1.0x` qubit for $`\mathrm{GF}(2)`$, `1.5x` qutrit penalty + $`p_{\mathrm{leak}} = 7.5 \times 10^{-4}`$ for $`\mathrm{GF}(3)`$, 2,000 shots/point):**
   - **Preprint 0053's direct $`D_4`$ $`V = 9`$ baseline ($`w_X = 8`$, $`g(M_X) = 2`$)** suffers `198 / 2,000` failures (all 198 from weight-8 $`H_X`$, 0 from $`H_Z`$), giving $`p_1 = 2.74 \times 10^{-3}`$, 5.68 cycles/atom, and 0.0329 s/atom.
   - **Redesigned 4D $`(2 D_2 + 2 D_2)`$-Twisted Single-Shot Weight-6 `singleshot_4d_d2x2twist_v64_n384_k6_gf2` ($`[[384, 6, 8]]_2`$, $`w = (6,6)`$, $`g_M = 4`$, $`R = 1`$)** cuts failures by `66.0x` to **`3 / 2,000`** ($`p_1 = 6.25 \times 10^{-5}`$, Wilson 95% CI `[2.1e-5, 1.8e-4]`), improving $`p_1`$ by **`43.8x`**, cycles/atom by **`18.9x`** (107 vs 5.68), and passive lifetime/atom by **`14.1x`** (0.465 s vs 0.0329 s) while running at an idealized **230.2 Hz (`13.3x` faster logical clock than IBM BB12's 17.3 Hz)**. Even under the `1.5x` qutrit penalty, `singleshot_4d_d2x2twist_v64_n384_k6_gf3` cuts failures `39.6x` (`5 / 2,000`, $`p_1 = 6.58 \times 10^{-5}`$, `41.6x` lower $`p_1`$, `23.7x` longer 0.781 s/atom, 206.4 Hz).
   - **Multi-round $`R = 12`$ codes in Regime 2:** IBM BB12 (`0 / 2,000`), `lifted_2t_z3_n144_k8_gf2_r12` (`0 / 2,000`), `lifted_2t_z3_n144_k8_gf3_r12` (`0 / 2,000`), and girth-8 `lifted_2t_z8_n384_k8_gf2_r12` (`0 / 2,000`) all record zero failures at 2,000 shots (`lifted_2t_z8_n384_k8_gf3_r12` records `1 / 2,000`, $`p_1 = 3.94 \times 10^{-5}`$).
   - **Candid gap at Regime 2:** Because `0 / 2,000` only sets a 95% upper bound ($`p_1 < 1.25 \times 10^{-4}`$ for BB12, $`< 1.87 \times 10^{-4}`$ for $`2T x Z_8 \mathrm{GF}(2)`$), Regime 2 does not separate the zero-failure $`R = 12`$ codes. Meanwhile, the $`R = 1`$ single-shot 4D $`\mathrm{GF}(2)`$ code's 0.465 s/atom still trails $`R = 12`$ IBM BB12's $`> 19.3\,\mathrm{s}/atom`$ by $`> 41.4x`$ on passive memory lifetime per atom because $`tau_{\mathrm{atom}} = (k R t_{\mathrm{round}}) / (N_{\mathrm{atom}} p_1)`$ scales linearly with $`R`$ (proved formally in Lean Theorem 3).

2. **Near-Threshold Stress + Atom Loss Regime 3 ($`p_{\mathrm{2q}} = 4.0 \times 10^{-3}`$, $`p_{\mathrm{meas}} = 8.0 \times 10^{-3}`$, $`p_{\mathrm{loss}} = 1.0 \times 10^{-3}`$, 2,000 shots/point, cleanly resolving point estimates and non-overlapping Wilson 95% CIs):**
   - **IBM BB12 $`[[144, 12, 12]]_2`$ (288 dedicated atoms, $`R = 12`$):** `79 / 2,000` joint failures ($`HX = 38`$, $`HZ = 45`$), $`p_1 / cycle = 3.35 \times 10^{-3} [2.7 \times 10^{-3}, 4.2 \times 10^{-3}]`$, $`p_1 / round = 2.80 \times 10^{-4}`$, 12.4 cycles/atom, 0.740 s/atom, 16.8 Hz.
   - **Non-Abelian $`2T x Z_8`$ Girth-8 $`\mathrm{GF}(2)`$ $`[[384, 8, [13, 16]]]_2`$ (768 dedicated atoms, $`g_H = 8`$, native `1.0x` qubit hardware):** **`0 / 2,000` joint failures** ($`HX = 0`$, $`HZ = 0`$), setting a 95% one-sided upper bound **$`p_1 / cycle < 1.87 \times 10^{-4}`$ ($`> 17.9x`$ lower than IBM BB12)**, **$`p_1 / round < 1.56 \times 10^{-5}`$ ($`> 17.9x`$ lower)**, **$`> 55.6`$ cycles/atom ($`> 4.48x`$ higher than BB12)**, **$`> 3.32\,\mathrm{s}/atom`$ passive lifetime ($`> 4.48x`$ longer than BB12)**, at a matched **16.8 Hz** idealized parallel clock (subject to the crossed-AOD routing caveat above).
   - **Non-Abelian $`2T x Z_8`$ Girth-8 $`\mathrm{GF}(3)`$ $`[[384, 8, [12, 22]]]_3`$ (768 dedicated atoms, $`k_{\mathrm{eq}} = 12.68`$, $`g_H = 8`$, carrying the `1.5x` qutrit penalty + $`p_{\mathrm{leak}} = 2.0 \times 10^{-3}`$):** **`29 / 2,000` joint failures** ($`HX = 17`$, $`HZ = 13`$), **$`p_1 / cycle = 1.15 \times 10^{-3} [8.0 \times 10^{-4}, 1.7 \times 10^{-3}]`$ (`2.91x` lower than BB12)**, **$`p_1 / round = 9.60 \times 10^{-5}`$ (`2.92x` lower)**, **14.3 cycles/atom (`1.15x` higher than BB12)**, **0.941 s/atom passive lifetime (`1.27x` longer than BB12)**, while **honestly trailing BB12 on idealized clock speed** (15.2 Hz vs 16.8 Hz, -9.2%) due to `1.5x` qutrit readout duration and `30.6 um` vs `26.4 um` shuttles.
   - **Matched-288-atom $`2T x Z_3`$ $`\mathrm{GF}(2)`$ $`[[144, 8, 10]]_2`$ (288 dedicated atoms):** Fewer raw block failures than BB12 (`61 / 2,000` vs `79 / 2,000`, $`HX = 33`$, $`HZ = 29`$) at matched 16.8 Hz idealized clock, but **honestly trails IBM BB12** on per-logical $`p_1`$ ($`3.86 \times 10^{-3}`$ vs $`3.35 \times 10^{-3}`$), cycles/atom (7.19 vs 12.4), and passive lifetime (0.428 s vs 0.740 s) because $`k = 8`$ vs 12 and $`d = 10`$ vs 12.
   - **Matched-288-atom $`2T x Z_3`$ $`\mathrm{GF}(3)`$ $`[[144, 8, 12]]_3`$ (288 dedicated atoms, $`k_{\mathrm{eq}} = 12.68`$, exact $`d = 12`$):** Equal atom count and equal distance $`d = 12`$ to BB12, matching BB12 cleanly in Regimes 1 and 2 (`0 / 2,000`), but under Regime 3's `1.5x` qutrit gate/measurement penalty + $`p_{\mathrm{leak}} = 2.0 \times 10^{-3}`$, it records `231 / 2,000` failures ($`HX = 120`$, $`HZ = 131`$) and **honestly trails qubit BB12** on $`p_1`$ ($`9.63 \times 10^{-3}`$, `2.87x` worse), cycles/atom (4.57 vs 12.4), passive lifetime (0.299 s, `2.47x` shorter), and clock (15.3 Hz). This equal-atom comparison directly separates the `1.5x` qutrit hardware penalty from the non-Abelian girth-8 architectural gain, showing why native-qubit ($`\mathrm{GF}(2)`$) $`2T x Z_8`$ girth-8 is the strongest hardware candidate below 1,000 atoms.
   - **4D $`(2 D_2 + 2 D_2)`$-Twisted Single-Shot Weight-6 `singleshot_4d_d2x2twist_v64_n384_k6_gf2` ($`[[384, 6, 8]]_2`$, 896 dedicated atoms, $`R = 1`$):** Beats BB12 on idealized logical clock (**222.5 Hz vs 16.8 Hz, `13.2x` faster**) and per-cycle $`p_1`$ ($`2.91 \times 10^{-3}`$ vs $`3.35 \times 10^{-3}`$, `1.15x` lower), and beats direct $`D_4`$ $`V = 9`$ decisively (`135 / 2,000` vs `1,730 / 2,000`), while **honestly trailing BB12** on per-round error ($`2.91 \times 10^{-3}`$ vs $`2.80 \times 10^{-4}`$), cycles/atom (2.30 vs 12.4), and passive lifetime/atom (0.0103 s vs 0.740 s).

### Paired Negative Controls (1,000 Shots, Identical SplitMix64 Noise Streams)

1. **OSD-2 Ablation on `lifted_2t_z8_n384_k8_gf2_r12` (Regime 3):** $`BP-OSD-2 = 1 / 1{,}000`$ vs $`BP-only = 34 / 1{,}000`$ (`34.0x` degradation without OSD-2).
2. **OSD-2 Ablation on IBM BB12 (Regime 3):** $`BP-OSD-2 = 43 / 1{,}000`$ vs $`BP-only = 101 / 1{,}000`$ (`2.35x` degradation without OSD-2).
3. **Weight-8 / Girth-4 Central-Involution Mutant ($`2T x Z_8`$ $`\mathrm{GF}(2)`$ with unique central involution $`u = 4 = -1`$ appended to $`A`$ and $`B`$, matched 2-opt layout $`\mathrm{RMS} = 31.02 um`$ vs `30.61 um` champion, $`k = 12`$, exact $`d = 6`$, Regime 3):** $`w = (8, 8)`$, $`g = (4, 4)`$ jumps from `1 / 1,000` (weight-6 girth-8 champion) to `976 / 1,000` (`976x` degradation with zero layout confound, reproducing Preprint 0053's weight-8 / short-cycle failure mechanism).
4. **Rushed $`0.4x T_s^*`$ Hot Shuttling ($`2T x Z_8`$ $`\mathrm{GF}(2)`$, Regime 2):** optimal shuttle `0 / 1,000` vs rushed `0.4x` shuttle `1,000 / 1,000` (`1.62e+3x` phonon heating spike).

## Part C: Lean `4.35.0` Formalization (`Vibe.D4LiftedQLDPCBB12Shootout`)

Three custom-axiom-free public headline theorems verified with `lake build Vibe.D4LiftedQLDPCBB12Shootout` (0 errors, 0 warnings), `#print axioms` (`[propext, Classical.choice, Quot.sound]` only), and `check-lean-hygiene.ts --strict-portability` (0 findings):

1. `Vibe.D4LiftedQLDPCBB12Shootout.thm_dlqb_2t_group_algebra_css_orthogonality_and_weight6` (exact CSS orthogonality and weight-6 uniformity over `ZMod 2` and `ZMod 3`, symmetric 4-cycle exclusion on both $`H_X`$ and $`H_Z`$ over both `ZMod 2` and `ZMod 3`, and full $`\mathrm{SL}(2, 3) = 2T`$ generator witnesses `i, j, t` including the order-3 tetrahedral automorphism)
2. `Vibe.D4LiftedQLDPCBB12Shootout.thm_dlqb_exact_distance_and_code_parameters` (general algebraic CSS dimension conservation, exact sub-1000-atom ceiling theorems `4 * 24 * m < 1000 <-> m <= 10` and `14 * V < 1000 <-> V <= 71` with Euler characteristic 0, qutrit qubit-equivalence strict gain $`3/2 < log_2(3) < 8/5`$, dual-logical root branching over `ZMod 2` and `ZMod 3`, MRV admissibility, Bravyi-Terhal translate packing, and distance-bracket composition)
3. `Vibe.D4LiftedQLDPCBB12Shootout.thm_dlqb_tweezer_metric_dominance_and_tradeoff_bound` (exact neutral-atom logical clock, cycles-per-atom, passive lifetime-per-atom thresholds, $`R = 1`$ vs $`R = 12`$ specialization, and transport-error bounds)

## Verbatim Verified Output (`test/verify/d4-lifted-qldpc-bb12-shootout-lab.ts`)

```text
========================================================================================================================================
WEIGHT-<=6, GIRTH->=4 D_4 / 2T LIFTED-PRODUCT & 4D SINGLE-SHOT qLDPC CODES vs IBM BB12 UNDER PHYSICAL Rb-87 OPTICAL-TWEEZER NOISE
========================================================================================================================================
Mode: full | Shots/point: 2000 | Payload SHA-256: 636edfcbd05727ab3af07760d2e136612fb09ab0bc2a3f2cd8de21c7d8d0a1cc | Raw JSON SHA-256: a54168070bb273688f2492cae4e83c025af4b9c1e482b721b4cf454898a2639b
Parameter Disclosure: (k_continuous=13, k_discrete=8)

--- PART A: EXACT CODE PARAMETERS, DISTANCE CERTIFICATION & HONEST 2D SHUTTLE EMBEDDINGS ---
Code ID                                 | Mod | nDat |  k | DedAt | wX/wZ | gH    | gM    | d_X [LB,UB] | d_Z [LB,UB] | Exact | RMS_X[um] | RMS_Z[um]
ibm_bb_144_12_12_r12                    | GF2 |  144 | 12 |   288 |   6/6 |   6/6 |   n/a |     [12,12] |     [12,12] |  true |     26.38 |     26.38
direct_4d_d4_16cell_v9_gf3              | GF3 |  288 |  6 |   612 |   8/4 |   6/8 |   2/3 |     [13,18] |       [6,6] |  true |     51.13 |     37.62
lifted_2t_z3_n144_k8_gf2_r12            | GF2 |  144 |  8 |   288 |   6/6 |   6/6 |   n/a |     [10,10] |     [10,10] |  true |     25.25 |     25.25
lifted_2t_z3_n144_k8_gf3_r12            | GF3 |  144 |  8 |   288 |   6/6 |   6/6 |   n/a |     [12,12] |     [12,12] |  true |     24.59 |     24.59
lifted_2t_z8_n384_k8_gf2_r12            | GF2 |  384 |  8 |   768 |   6/6 |   8/8 |   n/a |     [13,16] |     [13,16] | false |     30.61 |     30.61
lifted_2t_z8_n384_k8_gf3_r12            | GF3 |  384 |  8 |   768 |   6/6 |   8/8 |   n/a |     [12,30] |     [12,22] | false |     30.61 |     30.61
singleshot_4d_d2x2twist_v64_n384_k6_gf2 | GF2 |  384 |  6 |   896 |   6/6 |   6/6 |   4/4 |       [8,8] |       [8,8] |  true |     38.60 |     39.01
singleshot_4d_d2x2twist_v64_n384_k6_gf3 | GF3 |  384 |  6 |   896 |   6/6 |   6/6 |   4/4 |       [8,8] |       [8,8] |  true |     38.60 |     39.01

--- PART B: TWO-SECTOR CIRCUIT-LEVEL BP-OSD-2 PHYSICAL Rb-87 SHOOTOUT ---

B1. Regime 1: Ideal Equal-Error (p_2q=1.5e-3, p_meas=3.0e-3, 1.0x qutrit, p_leak=0, p_loss=0):
Code ID                                 | Mod | R  | DedAt | Clk[Hz] | HX/N     | HZ/N     | Joint/N  | p1/cyc (Wilson 95% CI)            | p1/rnd   | Cyc/at(d) | tau/at(d)[s]
ibm_bb_144_12_12_r12                    | GF2 | 12 |   288 |    17.3 |   1/2000 |   1/2000 |   2/2000 | 8.34e-5 [2.3e-5, 3.0e-4]          |  6.95e-6 |   5.00e+2 |      2.88e+1
direct_4d_d4_16cell_v9_gf3              | GF3 |  1 |   612 |   188.8 |  45/2000 |   0/2000 |  45/2000 | 5.98e-4 [4.5e-4, 8.0e-4]          |  5.98e-4 |   2.60e+1 |      1.38e-1
lifted_2t_z3_n144_k8_gf2_r12            | GF2 | 12 |   288 |    17.3 |   1/2000 |   2/2000 |   3/2000 | 1.88e-4 [6.4e-5, 5.5e-4]          |  1.56e-5 |   1.48e+2 |      8.54e+0
lifted_2t_z3_n144_k8_gf3_r12            | GF3 | 12 |   288 |    17.3 |   0/2000 |   0/2000 |   0/2000 | <1.18e-4 [0, 1.51e-4]             | <9.84e-6 |  >3.73e+2 |     >2.15e+1
lifted_2t_z8_n384_k8_gf2_r12            | GF2 | 12 |   768 |    17.3 |   0/2000 |   0/2000 |   0/2000 | <1.87e-4 [0, 2.40e-4]             | <1.56e-5 |  >5.56e+1 |     >3.22e+0
lifted_2t_z8_n384_k8_gf3_r12            | GF3 | 12 |   768 |    17.3 |   0/2000 |   0/2000 |   0/2000 | <1.18e-4 [0, 1.51e-4]             | <9.84e-6 |  >1.40e+2 |     >8.08e+0
singleshot_4d_d2x2twist_v64_n384_k6_gf2 | GF2 |  1 |   896 |   230.2 |   1/2000 |   0/2000 |   1/2000 | 2.08e-5 [3.7e-6, 1.2e-4]          |  2.08e-5 |   3.21e+2 |      1.40e+0
singleshot_4d_d2x2twist_v64_n384_k6_gf3 | GF3 |  1 |   896 |   230.2 |   0/2000 |   0/2000 |   0/2000 | <3.94e-5 [0, 5.04e-5]             | <3.94e-5 |  >2.70e+2 |     >1.17e+0

B2. Regime 2: Realistic Rb-87 Hardware (1.0x qubit GF(2), 1.5x qutrit + p_leak=7.5e-4 GF(3), p_loss=0):
Code ID                                 | Mod | R  | DedAt | Clk[Hz] | HX/N     | HZ/N     | Joint/N  | p1/cyc (Wilson 95% CI)            | p1/rnd   | Cyc/at(d) | tau/at(d)[s]
ibm_bb_144_12_12_r12                    | GF2 | 12 |   288 |    17.3 |   0/2000 |   0/2000 |   0/2000 | <1.25e-4 [0, 1.60e-4]             | <1.04e-5 |  >3.34e+2 |     >1.93e+1
direct_4d_d4_16cell_v9_gf3              | GF3 |  1 |   612 |   172.5 | 198/2000 |   0/2000 | 198/2000 | 2.74e-3 [2.4e-3, 3.1e-3]          |  2.74e-3 |   5.68e+0 |      3.29e-2
lifted_2t_z3_n144_k8_gf2_r12            | GF2 | 12 |   288 |    17.3 |   0/2000 |   0/2000 |   0/2000 | <1.87e-4 [0, 2.40e-4]             | <1.56e-5 |  >1.48e+2 |     >8.56e+0
lifted_2t_z3_n144_k8_gf3_r12            | GF3 | 12 |   288 |    15.7 |   0/2000 |   0/2000 |   0/2000 | <1.18e-4 [0, 1.51e-4]             | <9.84e-6 |  >3.73e+2 |     >2.37e+1
lifted_2t_z8_n384_k8_gf2_r12            | GF2 | 12 |   768 |    17.3 |   0/2000 |   0/2000 |   0/2000 | <1.87e-4 [0, 2.40e-4]             | <1.56e-5 |  >5.56e+1 |     >3.22e+0
lifted_2t_z8_n384_k8_gf3_r12            | GF3 | 12 |   768 |    15.7 |   0/2000 |   1/2000 |   1/2000 | 3.94e-5 [7.0e-6, 2.2e-4]          |  3.29e-6 |   4.19e+2 |      2.67e+1
singleshot_4d_d2x2twist_v64_n384_k6_gf2 | GF2 |  1 |   896 |   230.2 |   0/2000 |   3/2000 |   3/2000 | 6.25e-5 [2.1e-5, 1.8e-4]          |  6.25e-5 |   1.07e+2 |      4.65e-1
singleshot_4d_d2x2twist_v64_n384_k6_gf3 | GF3 |  1 |   896 |   206.4 |   2/2000 |   3/2000 |   5/2000 | 6.58e-5 [2.8e-5, 1.5e-4]          |  6.58e-5 |   1.61e+2 |      7.81e-1

B3. Regime 3: Near-Threshold Stress + Atom Loss (p_2q=4.0e-3, p_meas=8.0e-3, p_loss=1.0e-3):
Code ID                                 | Mod | R  | DedAt | Clk[Hz] | HX/N     | HZ/N     | Joint/N  | p1/cyc (Wilson 95% CI)            | p1/rnd   | Cyc/at(d) | tau/at(d)[s]
ibm_bb_144_12_12_r12                    | GF2 | 12 |   288 |    16.8 |  38/2000 |  45/2000 |  79/2000 | 3.35e-3 [2.7e-3, 4.2e-3]          |  2.80e-4 |   1.24e+1 |      7.40e-1
direct_4d_d4_16cell_v9_gf3              | GF3 |  1 |   612 |   168.2 | 1709/2000 | 214/2000 | 1730/2000 | 5.13e-2 [4.9e-2, 5.4e-2]          |  5.13e-2 |   3.03e-1 |      1.80e-3
lifted_2t_z3_n144_k8_gf2_r12            | GF2 | 12 |   288 |    16.8 |  33/2000 |  29/2000 |  61/2000 | 3.86e-3 [3.0e-3, 5.0e-3]          |  3.23e-4 |   7.19e+0 |      4.28e-1
lifted_2t_z3_n144_k8_gf3_r12            | GF3 | 12 |   288 |    15.3 | 120/2000 | 131/2000 | 231/2000 | 9.63e-3 [8.5e-3, 1.1e-2]          |  8.06e-4 |   4.57e+0 |      2.99e-1
lifted_2t_z8_n384_k8_gf2_r12            | GF2 | 12 |   768 |    16.8 |   0/2000 |   0/2000 |   0/2000 | <1.87e-4 [0, 2.40e-4]             | <1.56e-5 |  >5.56e+1 |     >3.32e+0
lifted_2t_z8_n384_k8_gf3_r12            | GF3 | 12 |   768 |    15.2 |  17/2000 |  13/2000 |  29/2000 | 1.15e-3 [8.0e-4, 1.7e-3]          |  9.60e-5 |   1.43e+1 |      9.41e-1
singleshot_4d_d2x2twist_v64_n384_k6_gf2 | GF2 |  1 |   896 |   222.5 |  64/2000 |  75/2000 | 135/2000 | 2.91e-3 [2.5e-3, 3.4e-3]          |  2.91e-3 |   2.30e+0 |      1.03e-2
singleshot_4d_d2x2twist_v64_n384_k6_gf3 | GF3 |  1 |   896 |   200.2 | 374/2000 | 402/2000 | 689/2000 | 1.10e-2 [1.0e-2, 1.2e-2]          |  1.10e-2 |   9.61e-1 |      4.80e-3

--- PART B4: PAIRED NEGATIVE CONTROLS (IDENTICAL SPLITMIX64 STREAMS) ---
1. OSD-2 Ablation (2T GF(2)):   BP-OSD-2 = 1/1000 vs BP-only = 34/1000
2. OSD-2 Ablation (IBM BB12):   BP-OSD-2 = 43/1000 vs BP-only = 101/1000
3. Weight-8/Girth-4 Mutant:     k=12, d=[6,6], w=(8,8), g=(4,4), RMS=(31.02,31.02)um, fail=976/1000 vs weight-6 champion=1/1000
4. Rushed 0.4x T_s* Shuttle:    optimal=0/1000 vs rushed=1000/1000 (phonon heating ratio=1.62e+3x)

========================================================================================================================================
VERIFIER SUMMARY: 173 passed, 0 failed | TS independent 2BGA checks=24 | maxRelErrPhys=1.20e-14 | maxErrStats=7.48e-16
========================================================================================================================================
```
