# Congruence qLDPC Towers, Zero-Leakage Qutrit QPU Submission Package, and Preregistered EEG Unity Pipeline

This dossier synchronizes verbatim with `code/compute/physics/congruence-qldpc-qpu-rust/results-full.json`, `code/physics/congruence-qldpc-qpu-and-eeg-prereg.ts`, `code/proof/Vibe/CongruenceQLDPCQPUAndEEGPrereg.lean`, and `test/verify/congruence-qldpc-qpu-and-eeg-prereg.ts`. Every numerical claim below is reproduced identically across Rust and TypeScript ($`< 1 \times 10^{-9}`$ parity, exact integer and SHA-256 parity) and paired with five constructive Lean `4.35.0` theorems (`0 sorry`, 0 custom axioms, 0 warnings).

---

## Part 1: Compact 4D qLDPC Congruence-Cover Tower and Dual-Cocycle Symplectic Verification

We construct compact oriented 4D hyperbolic product manifolds $`M_G = Sigma_G x Sigma_G`$ over the genus-2 hyperbolic octagon surface $`Sigma_0 = <a, b, c, d | [a, b][c, d] = 1>`$ ($`chi(Sigma_0) = -2`$, $`chi(M_0) = +4`$, $`f_2(M_0) = 18`$). Every non-abelian congruence cover rung enforces $`[g_a, g_b] \neq 1`$ (eliminating the bounded weight-4 commutator 1-cycle present in every abelian cover $`Z_m`$), exact $`O(1)`$ dual-symmetric LDPC check and meta-check weights ($`w_X = w_Z = 10`$, $`w_{MX} = w_{MZ} = 16`$), exact `0/0/0` integer and $`\mathrm{GF}(3)`$ chain-complex defects, and explicit separation between primal 2-cycles $`L_Z in ker(H_X) \ rowSpan(H_Z)`$ and genuine dual 2-cocycles $`L_X in ker(H_Z) \ rowSpan(H_X)`$ with exact full `k x k` Kronecker symplectic pairing $`L_Z * L_X^T = I_k mod 3`$.

### 1.1 Compact 4D Congruence-Cover Tower (`results-full.json`)

| Cover Rung | Deck Group | Non-Abelian | Involutions | Degree $`N`$ | $`chi = 4N`$ | $`n = f_2`$ | $`k = b_2`$ | Rate $`k/n`$ | $`H_X L_Z^T`$ / $`H_Z L_X^T`$ | $`H_Z L_Z^T \neq 0`$ | Pairing Rank | Exact $`d_Z, d_X`$ | Abelian `wt-4` Trap |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Abelian Control | $`Z_5 x Z_5`$ | No | 0 | 25 | 100 | 450 | 146 | 0.324444 | `0 / 0` | 2,720 | `146 / 146` | `4, 4` | Yes |
| Rung 1 | $`\mathrm{SL}(2,F_2) x \mathrm{SL}(2,F_2)`$ | Yes | 6 | 36 | 144 | 648 | 198 | 0.305556 | `0 / 0` | 4,408 | `198 / 198` | `4, 4` | No |
| Rung 2 | $`Heis(F_2) x Heis(F_2)`$ | Yes | 10 | 64 | 256 | 1,152 | 326 | 0.282986 | `0 / 0` | 9,214 | `326 / 326` | `4, 4` | No |
| Rung 3 | $`PSL(2,F_3) x PSL(2,F_3)`$ | Yes | 6 | 144 | 576 | 2,592 | 678 | 0.261574 | `0 / 0` | 32,946 | `678 / 678` | `9, 9` | No |
| Rung 4 (nested cover of Rung 3) | $`\mathrm{SL}(2,F_3) x \mathrm{SL}(2,F_3)`$ | Yes | 2 | 576 | 2,304 | 10,368 | 2,502 | 0.241319 | `0 / 0` | 217,096 | `2,502 / 2,502` | `9, 9` | No |
| Rung 5 (involution-free) | $`Heis(F_3) x Heis(F_3)`$ | Yes | 0 | 729 | 2,916 | 13,122 | 3,138 | 0.239140 | `0 / 0` | 301,468 | `3,138 / 3,138` | `9, 9` | No |

Every rung satisfies the uniform constant rate floor $`k / n > 2 / 9 = 0.222222\text{–}.`$ proved in `thm_cqpe_congruence_euler_rate_and_dual_cocycle_orthogonality`. Confusing primal cycles $`L_Z`$ with dual cocycles $`L_X`$ produces 4,408 to 301,468 check violations under $`H_Z * L_Z^T`$, confirming strict primal-vs-dual hygiene.

### 1.2 Principal Congruence Kernel $`\Gamma(p) \le \mathrm{SL}(2, Z)`$ Systolic Trace Tower

In `thm_cqpe_principal_congruence_trace_lower_bound_and_systole`, every non-parabolic element `M in Gamma(p)` ($`p \ge 3`$) satisfies $`\mathrm{Tr}(M) = 2 (mod p^2)`$, hence $`|\mathrm{Tr}(M)| \ge p^2 - 2 \ge p`$ and hyperbolic geodesic length $`ell(M) = 2 arccosh(|\mathrm{Tr}(M)| / 2) \ge 2 arccosh((p^2 - 2) / 2) = Omega(\log |PSL(2, F_p)|)`$. Explicit sharpness witnesses $`gamma_{\mathrm{min}}(p)`$ achieve $`|\mathrm{Tr}(gamma_{\mathrm{min}}(p))| = p^2 - 2`$ identically across all seven odd primes:

| Prime $`p`$ | $`\vert PSL(2, F_p)\vert`$ | Sharpness Witness $`gamma_{\mathrm{min}}(p)`$ | $`\mathrm{Tr}(gamma_{\mathrm{min}})`$ | Exact $`\vert \mathrm{Tr}\vert`$ Floor $`p^2 - 2`$ | Geodesic Systole Lower Bound `ell_min` | $`ell_{\mathrm{min}} / \ln(N_p)`$ | Words Verified |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 3 | 12 | `[[-2, 3], [3, -5]]` | $`-7`$ | 7 | 3.849695 | 1.549231 | `16 / 16` |
| 5 | 60 | `[[-9, 25], [5, -14]]` | $`-23`$ | 23 | 6.267197 | 1.530696 | `16 / 16` |
| 7 | 168 | `[[-20, 77], [7, -27]]` | $`-47`$ | 47 | 7.699389 | 1.502624 | `16 / 16` |
| 11 | 660 | `[[-54, 319], [11, -65]]` | $`-119`$ | 119 | 9.558106 | 1.472235 | `16 / 16` |
| 13 | 1,092 | `[[-77, 533], [13, -90]]` | $`-167`$ | 167 | 10.235916 | 1.463159 | `16 / 16` |
| 17 | 2,448 | `[[-135, 1207], [17, -152]]` | $`-287`$ | 287 | 11.318940 | 1.450583 | `16 / 16` |
| 19 | 3,420 | `[[-170, 1691], [19, -189]]` | $`-359`$ | 359 | 11.766629 | 1.445994 | `16 / 16` |

### 1.3 Single-Shot Multi-Round ($`R = 1, 2, 4, 8`$) Circuit-Level Decoding Benchmark

Tested at $`p_{\mathrm{data}} = 0.0015`$, $`p_{\mathrm{meas}} = 0.025`$, 48 independent SplitMix64 `from_stream` trials per point, with exact BFS shortest-path meta-check repair on $`M_X = d_1`$ (yielding 0 residual meta-check violations across every round of every 4D code) contrasted against a single-round flat 2D toric surface-code control ($`L = 5`$, $`n = 50`$, $`k = 2`$, no local meta-checks). Zero-noise control fails `0 / 8` (0.000000).

| Rounds $`R`$ | Rung 1 ($`n=648, d=4`$) Fail Rate | Rung 3 ($`n=2592, k=678, d=9`$) Fail Rate | 2D Toric Control ($`L=5, k=2`$) Fail Rate | 4D Residual Meta Violations |
| --- | --- | --- | --- | --- |
| 1 | 0.020833 | 0.000000 | 0.000000 | 0 |
| 2 | 0.020833 | 0.000000 | 0.020833 | 0 |
| 4 | 0.083333 | 0.000000 | 0.104167 | 0 |
| 8 | 0.187500 | 0.083333 | 0.125000 | 0 |

### 1.4 Tier C Epistemic Boundary (Part 1)

Logarithmic congruence-kernel systolic growth $`sys = Omega(\log n)`$ ($`|\mathrm{Tr}(M)| \ge p^2 - 2`$) and exact finite-tower dual-cocycle symplectic rank are proved (`logarithmic_congruence_systole_proved = true`, `finite_tower_dual_cocycle_symplectic_rank_proved = true`). Both the asymptotic polynomial distance conjecture $`d = Omega(n^{alpha})`$ ($`alpha > 0`$) for compact 4D hyperbolic manifolds and an infinite-volume single-shot circuit threshold theorem remain strictly open (`asymptotic_polynomial_distance_conjecture_proved = false`, `infinite_volume_4d_threshold_proved = false`).

---

## Part 2: Cloud QPU Submission Package ($`[[12, 1, 4]]_3`$ and $`[[11, 1, 5]]_3`$ Zero-Leakage OpenQASM 3.0)

Every binary-encoded qutrit gate ($`|0> = |00>`$, $`|1> = |01>`$, $`|2> = |10>`$, $`|11> = leakage`$) is audited by exact $`4^n`$ two-qubit unitary matrix simulation restricted to the $`3^n`$ computational subspace (`qasm3_gate_library_sha256 = d2b213f3c1f4199a6ee55034abfb7d2cf1e8aee3280b0fa841149612fbd2a12e`).

### 2.1 Zero-Leakage Gate Unitary Audit and Broken-Lowering Negative Control

| Gate | Qutrits | Unitarity Error | Leakage Amplitude | $`3^n`$ Subspace Match Error | Verdict |
| --- | --- | --- | --- | --- | --- |
| `x3_qutrit` | 1 | $`0.000 \times 10^{0}`$ | $`0.000 \times 10^{0}`$ | $`0.000 \times 10^{0}`$ | `PASS` |
| `z3_qutrit` | 1 | $`2.220 \times 10^{-16}`$ | $`0.000 \times 10^{0}`$ | $`0.000 \times 10^{0}`$ | `PASS` |
| `t3_diag` | 1 | $`0.000 \times 10^{0}`$ | $`0.000 \times 10^{0}`$ | $`1.570 \times 10^{-16}`$ | `PASS` |
| `h3_qutrit` | 1 | $`4.441 \times 10^{-16}`$ | $`0.000 \times 10^{0}`$ | $`3.140 \times 10^{-16}`$ | `PASS` |
| `sum3_qutrit` | 2 | $`0.000 \times 10^{0}`$ | $`0.000 \times 10^{0}`$ | $`0.000 \times 10^{0}`$ | `PASS` |
| `x3_broken_negative_control` (`x q1; cx q1, q0`) | 1 | $`0.000 \times 10^{0}`$ | 1.000000 | 1.414 | `REJECTED` |

Exact microscopic 2-qubit Pauli enumeration reproduces Lean Theorem 3 identically: intra-pair bare leakage $`12 / 45 = 4 / 15 = 0.266667`$ and inter-pair bare leakage $`44 / 135 = 0.325926`$ across all four `(bitA, bitB)` pairs (`[44, 44, 44, 44] / 135`).

### 2.2 Stage-1 6-Qubit ($`[[3, 1, 2]]_3`$) Petz Recovery vs Clifford Mimicry Control

| Perturbation Regime | Petz Trace Distance | Fixed-Clifford Trace Distance | Petz Recovered Entropy | Clifford Recovered Entropy | Control Canceled by Petz |
| --- | --- | --- | --- | --- | --- |
| `stabilizer_baseline` | $`1.665 \times 10^{-16}`$ | $`1.665 \times 10^{-16}`$ | $`0.000 \times 10^{0}`$ | $`0.000 \times 10^{0}`$ | Yes |
| `coherent_zz_050_crosscut` | $`1.665 \times 10^{-16}`$ | 0.240830 | $`0.000 \times 10^{0}`$ | 0.249007 | Yes |
| `coherent_zx_040_kept` | $`3.886 \times 10^{-16}`$ | 0.068937 | $`0.000 \times 10^{0}`$ | 0.296633 | Yes |
| `bare_u_magic_d10_crosscut` | 0.033224 | 0.313115 | 0.134582 | 0.421301 | No (genuine bulk signal) |

### 2.3 $`[[11, 1, 5]]_3`$ Golay Distillation, Hoeffding Shot Budgets, and Hard Dollar-Spend Guardrails

- Leading $`[[11, 1, 5]]_3`$ Golay magic-state distillation output error at $`p_{\mathrm{in}} = 0.01`$: $`p_{\mathrm{out},\mathrm{leading}} = 55 p_{\mathrm{in}}^3 = 5.50 \times 10^{-5}`$ (`181.82x` suppression).
- Exact Hoeffding shot budgets at $`eps = 0.02`$: 33,039 shots (3-sigma, $`delta = 0.0027`$) and 75,326 shots (5-sigma, $`delta = 5.733 \times 10^{-7}`$).
- Hard dollar-spend cap check rejects an over-budget 100,000-shot IonQ Forte run (`$8,000.30 > $1,000.00` cap, `over_cap_guardrail_rejected = true`) while approving all six staged backends within cap (`IBM Open Plan $0`, `Rigetti Cepheus $4.55 / $50`, `IQM Garnet $14.80 / $50`, `AQT IBEX-Q1 $235.30 / $300`, `IonQ Forte-1 $800.30 / $1,000`, `Native Ba-137 29-MS $0`, break-even $`p_{\mathrm{2q}}^* = 1.30 \times 10^{-3}`$ perturbation-only and $`6.87 \times 10^{-3}`$ native `Ba-137`).

---

## Part 3: Preregistered `$0` Open-Data Human EEG / ECoG Unity-Boundary Pipeline

The frozen preregistration manifest targeting Cambridge Propofol EEG (`10.17863/CAM.68959`) and OpenNeuro PRIOS intracranial ECoG (`ds004370`) carries deterministic SHA-256 `759660b6cd38e374d726e2bfa3a3df3a36204af1d803d1b54e89cabfee6056d9`. Before ingesting any real human recording, the exact Ledoit-Wolf shrinkage, Cholesky SSA/CMI, exhaustive bipartition cut, laminar non-crossing, Gaussian Wiener/Petz recovery, Page's $`L`$ trend test, 100-surrogate full-Nyquist IAAFT ($`0\text{–}=T/2`$, zero harmonic cap), and 100 deterministic Fisher-Yates channel-shuffle routines are validated on full-rank i.i.d. deterministic Box-Muller 2,048-sample neural covariance phantoms ($`fs = 204.8\,\mathrm{Hz}`$ over a $`10 s`$ epoch, Nyquist $`102.4\,\mathrm{Hz} > 80\,\mathrm{Hz}`$, `capacity_norm_awake = 0.328931`).

### 3.1 Four-State Propofol Sedation Phantom (`awake -> mild -> moderate -> recovery`)

| State | Shrinkage `delta*` | Min SSA CMI | `B_int` (Whole) | `E_ext` (Whole) | Graded Unity `u_whole` | Laminar Crossings | No-Penalty Crossings | Blanket `I(I:E\|B)` | Wiener `F_root` | Petz $`\exp(-I/2)`$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `baseline_awake` | 0.003038 | $`9.305 \times 10^{-3}`$ | 0.328931 | 0.042443 | 0.870968 | 0 | 23,310 | 0.029353 | 0.999889 | 0.985431 |
| `mild_sedation` | 0.004160 | $`5.123 \times 10^{-3}`$ | 0.118866 | 0.053923 | 0.197439 | 0 | 60 | 0.030881 | 0.999864 | 0.984678 |
| `moderate_sedation` | 0.006488 | $`2.608 \times 10^{-3}`$ | 0.024385 | 0.084815 | 0.000000 | 0 | 60 | 0.046704 | 0.999708 | 0.976919 |
| `recovery` | 0.003144 | $`1.183 \times 10^{-2}`$ | 0.230806 | 0.036126 | 0.591859 | 0 | 19,075 | 0.022467 | 0.999930 | 0.988830 |

### 3.2 Synthetic Callosotomy Ablation (`Sigma_LR -> (1 - p) Sigma_LR`)

| Cut Fraction `p_cut` | `u_whole` | Whole-Brain `macro_margin` | Left Hemisphere Margin | Right Hemisphere Margin | Laminar Crossings |
| --- | --- | --- | --- | --- | --- |
| 0.00 | 0.870968 | $`+0.286488`$ | $`+0.180518`$ | $`+0.167035`$ | 0 |
| 0.25 | 0.356610 | $`+0.117300`$ | $`+0.352258`$ | $`+0.338776`$ | 0 |
| 0.50 | 0.072445 | $`+0.023829`$ | $`+0.446898`$ | $`+0.433415`$ | 0 |
| 0.75 | 0.000000 | $`-0.024913`$ | $`+0.496271`$ | $`+0.482788`$ | 0 |
| 1.00 | 0.000000 | $`-0.040097`$ | $`+0.511794`$ | $`+0.498311`$ | 0 |

### 3.3 Preregistered Page's $`L`$ Trend Test and Three Negative Controls

1. **Page's $`L`$ Ordered Sedation Trend Test ($`N = 12`$ phantom subjects, $`k = 3`$ levels $`moderate < mild < awake`$):** Under the null, $`mu_L = 144.0`$ and $`sigma_L = 4.898979`$. On the sedation phantom, $`L = 168.0`$, $`z_L = +4.898979`$, exact permutation $`p_{\mathrm{exact}} = 4.5939 \times 10^{-10} < 0.01`$, and normal-approximation $`p_{\mathrm{norm}} = 4.8168 \times 10^{-7} < 0.01`$ (`sedation_passes_p001 = true`). On the matched flat null control (three independent draws from identical awake covariance), $`L = 144.0`$, $`z_L = 0.000000`$, and $`p_{\mathrm{exact}} = 0.5401 > 0.05`$ (`flat_null_passes_no_false_positive = true`).
2. **100-Surrogate Full-Nyquist IAAFT (10 Schreiber-Schmitz iterations, 1,024 Nyquist bins up to $`102.4\,\mathrm{Hz}`$, zero harmonic truncation):** On the final spectral-projected surrogate, single-channel full-Nyquist power spectrum is preserved to $`6.022 \times 10^{-14} < 1 \times 10^{-12}`$, and on the penultimate rank-order restoration half-step, marginal amplitude error is identically 0.0. Across all 100 surrogates, awake graded unity collapses to $`mean = 0.000000`$, $`p95 = 0.000000`$, $`\max = 0.000000`$, and exact permutation $`p = 1/101 = 0.009901 < 0.01`$ (`moderate`: $`mean = 0.000000`$, $`\max = 0.000000`$).
3. **100 Deterministic Spatial Channel-Label Shuffles:** Across 100 Fisher-Yates permutations of all 10 channels, whole-brain graded unity collapses to $`mean = 0.000000`$, $`p95 = 0.000000`$, $`\max = 0.000000`$, and $`p = 1/101 = 0.009901 < 0.01`$, while shuffled hemisphere unity averages $`0.008027 < 0.01`$.
4. **Un-CSD Scalp Volume-Conduction Smudge Audit:** Midline current spread inflates inter-hemispheric mutual information on a truly split-hemisphere baseline from 0.000000 (CSD-deconvolved) to 1.182973 nats (raw un-CSD), confirming why spherical-spline CSD is mandatory on scalp EEG (`10.17863/CAM.68959`) and why intracranial ECoG (`ds004370`) serves as the spatial-localization control.

### 3.4 Epistemic Boundary (Part 3)

This module freezes and validates the preregistered estimator on synthetic deterministic neural phantoms prior to live human dataset execution (`phantom_estimator_frozen_and_validated = true`, `real_human_eeg_ingested = false`). It makes zero empirical claims about real human anesthesia or callosotomy recordings until those public archives are ingested and reported separately.
