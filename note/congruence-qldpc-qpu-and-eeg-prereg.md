# Congruence qLDPC Towers, Zero-Leakage Qutrit QPU Submission Package, and Preregistered EEG Unity Pipeline

This dossier synchronizes verbatim with `code/compute/physics/congruence-qldpc-qpu-rust/results-full.json`, `code/physics/congruence-qldpc-qpu-and-eeg-prereg.ts`, `code/proof/Vibe/CongruenceQLDPCQPUAndEEGPrereg.lean`, and `test/verify/congruence-qldpc-qpu-and-eeg-prereg.ts`. Every numerical claim below is reproduced identically across Rust and TypeScript (`< 1e-9` parity, exact integer and SHA-256 parity) and paired with five constructive Lean `4.35.0` theorems (`0 sorry`, `0` custom axioms, `0` warnings).

---

## Part 1: Compact 4D qLDPC Congruence-Cover Tower and Dual-Cocycle Symplectic Verification

We construct compact oriented 4D hyperbolic product manifolds `M_G = Sigma_G x Sigma_G` over the genus-2 hyperbolic octagon surface `Sigma_0 = <a, b, c, d | [a, b][c, d] = 1>` (`chi(Sigma_0) = -2`, `chi(M_0) = +4`, `f_2(M_0) = 18`). Every non-abelian congruence cover rung enforces `[g_a, g_b] != 1` (eliminating the bounded weight-4 commutator 1-cycle present in every abelian cover `Z_m`), exact `O(1)` dual-symmetric LDPC check and meta-check weights (`w_X = w_Z = 10`, `w_{MX} = w_{MZ} = 16`), exact `0/0/0` integer and `GF(3)` chain-complex defects, and explicit separation between primal 2-cycles `L_Z in ker(H_X) \ rowSpan(H_Z)` and genuine dual 2-cocycles `L_X in ker(H_Z) \ rowSpan(H_X)` with exact full `k x k` Kronecker symplectic pairing `L_Z * L_X^T = I_k mod 3`.

### 1.1 Compact 4D Congruence-Cover Tower (`results-full.json`)

| Cover Rung | Deck Group | Non-Abelian | Involutions | Degree `N` | `chi = 4N` | `n = f_2` | `k = b_2` | Rate `k/n` | `H_X L_Z^T` / `H_Z L_X^T` | `H_Z L_Z^T != 0` | Pairing Rank | Exact `d_Z, d_X` | Abelian `wt-4` Trap |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Abelian Control | `Z_5 x Z_5` | No | `0` | `25` | `100` | `450` | `146` | `0.324444` | `0 / 0` | `2,720` | `146 / 146` | `4, 4` | Yes |
| Rung 1 | `SL(2,F_2) x SL(2,F_2)` | Yes | `6` | `36` | `144` | `648` | `198` | `0.305556` | `0 / 0` | `4,408` | `198 / 198` | `4, 4` | No |
| Rung 2 | `Heis(F_2) x Heis(F_2)` | Yes | `10` | `64` | `256` | `1,152` | `326` | `0.282986` | `0 / 0` | `9,214` | `326 / 326` | `4, 4` | No |
| Rung 3 | `PSL(2,F_3) x PSL(2,F_3)` | Yes | `6` | `144` | `576` | `2,592` | `678` | `0.261574` | `0 / 0` | `32,946` | `678 / 678` | `9, 9` | No |
| Rung 4 (nested cover of Rung 3) | `SL(2,F_3) x SL(2,F_3)` | Yes | `2` | `576` | `2,304` | `10,368` | `2,502` | `0.241319` | `0 / 0` | `217,096` | `2,502 / 2,502` | `9, 9` | No |
| Rung 5 (involution-free) | `Heis(F_3) x Heis(F_3)` | Yes | `0` | `729` | `2,916` | `13,122` | `3,138` | `0.239140` | `0 / 0` | `301,468` | `3,138 / 3,138` | `9, 9` | No |

Every rung satisfies the uniform constant rate floor `k / n > 2 / 9 = 0.222222...` proved in `thm_cqpe_congruence_euler_rate_and_dual_cocycle_orthogonality`. Confusing primal cycles `L_Z` with dual cocycles `L_X` produces `4,408` to `301,468` check violations under `H_Z * L_Z^T`, confirming strict primal-vs-dual hygiene.

### 1.2 Principal Congruence Kernel `Gamma(p) <= SL(2, Z)` Systolic Trace Tower

In `thm_cqpe_principal_congruence_trace_lower_bound_and_systole`, every non-parabolic element `M in Gamma(p)` (`p >= 3`) satisfies `Tr(M) = 2 (mod p^2)`, hence `|Tr(M)| >= p^2 - 2 >= p` and hyperbolic geodesic length `ell(M) = 2 arccosh(|Tr(M)| / 2) >= 2 arccosh((p^2 - 2) / 2) = Omega(log |PSL(2, F_p)|)`. Explicit sharpness witnesses `gamma_min(p)` achieve `|Tr(gamma_min(p))| = p^2 - 2` identically across all seven odd primes:

| Prime `p` | `|PSL(2, F_p)|` | Sharpness Witness `gamma_min(p)` | `Tr(gamma_min)` | Exact `|Tr|` Floor `p^2 - 2` | Geodesic Systole Lower Bound `ell_min` | `ell_min / ln(N_p)` | Words Verified |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `3` | `12` | `[[-2, 3], [3, -5]]` | `-7` | `7` | `3.849695` | `1.549231` | `16 / 16` |
| `5` | `60` | `[[-9, 25], [5, -14]]` | `-23` | `23` | `6.267197` | `1.530696` | `16 / 16` |
| `7` | `168` | `[[-20, 77], [7, -27]]` | `-47` | `47` | `7.699389` | `1.502624` | `16 / 16` |
| `11` | `660` | `[[-54, 319], [11, -65]]` | `-119` | `119` | `9.558106` | `1.472235` | `16 / 16` |
| `13` | `1,092` | `[[-77, 533], [13, -90]]` | `-167` | `167` | `10.235916` | `1.463159` | `16 / 16` |
| `17` | `2,448` | `[[-135, 1207], [17, -152]]` | `-287` | `287` | `11.318940` | `1.450583` | `16 / 16` |
| `19` | `3,420` | `[[-170, 1691], [19, -189]]` | `-359` | `359` | `11.766629` | `1.445994` | `16 / 16` |

### 1.3 Single-Shot Multi-Round (`R = 1, 2, 4, 8`) Circuit-Level Decoding Benchmark

Tested at `p_data = 0.0015`, `p_meas = 0.025`, `48` independent SplitMix64 `from_stream` trials per point, with exact BFS shortest-path meta-check repair on `M_X = d_1` (yielding `0` residual meta-check violations across every round of every 4D code) contrasted against a single-round flat 2D toric surface-code control (`L = 5`, `n = 50`, `k = 2`, no local meta-checks). Zero-noise control fails `0 / 8` (`0.000000`).

| Rounds `R` | Rung 1 (`n=648, d=4`) Fail Rate | Rung 3 (`n=2592, k=678, d=9`) Fail Rate | 2D Toric Control (`L=5, k=2`) Fail Rate | 4D Residual Meta Violations |
| --- | --- | --- | --- | --- |
| `1` | `0.020833` | `0.000000` | `0.000000` | `0` |
| `2` | `0.020833` | `0.000000` | `0.020833` | `0` |
| `4` | `0.083333` | `0.000000` | `0.104167` | `0` |
| `8` | `0.187500` | `0.083333` | `0.125000` | `0` |

### 1.4 Tier C Epistemic Boundary (Part 1)

Logarithmic congruence-kernel systolic growth `sys = Omega(log n)` (`|Tr(M)| >= p^2 - 2`) and exact finite-tower dual-cocycle symplectic rank are proved (`logarithmic_congruence_systole_proved = true`, `finite_tower_dual_cocycle_symplectic_rank_proved = true`). Both the asymptotic polynomial distance conjecture `d = Omega(n^alpha)` (`alpha > 0`) for compact 4D hyperbolic manifolds and an infinite-volume single-shot circuit threshold theorem remain strictly open (`asymptotic_polynomial_distance_conjecture_proved = false`, `infinite_volume_4d_threshold_proved = false`).

---

## Part 2: Cloud QPU Submission Package (`[[12, 1, 4]]_3` and `[[11, 1, 5]]_3` Zero-Leakage OpenQASM 3.0)

Every binary-encoded qutrit gate (`|0> = |00>`, `|1> = |01>`, `|2> = |10>`, `|11> = leakage`) is audited by exact `4^n` two-qubit unitary matrix simulation restricted to the `3^n` computational subspace (`qasm3_gate_library_sha256 = d2b213f3c1f4199a6ee55034abfb7d2cf1e8aee3280b0fa841149612fbd2a12e`).

### 2.1 Zero-Leakage Gate Unitary Audit and Broken-Lowering Negative Control

| Gate | Qutrits | Unitarity Error | Leakage Amplitude | `3^n` Subspace Match Error | Verdict |
| --- | --- | --- | --- | --- | --- |
| `x3_qutrit` | `1` | `0.000e0` | `0.000e0` | `0.000e0` | `PASS` |
| `z3_qutrit` | `1` | `2.220e-16` | `0.000e0` | `0.000e0` | `PASS` |
| `t3_diag` | `1` | `0.000e0` | `0.000e0` | `1.570e-16` | `PASS` |
| `h3_qutrit` | `1` | `4.441e-16` | `0.000e0` | `3.140e-16` | `PASS` |
| `sum3_qutrit` | `2` | `0.000e0` | `0.000e0` | `0.000e0` | `PASS` |
| `x3_broken_negative_control` (`x q1; cx q1, q0`) | `1` | `0.000e0` | `1.000000` | `1.414` | `REJECTED` |

Exact microscopic 2-qubit Pauli enumeration reproduces Lean Theorem 3 identically: intra-pair bare leakage `12 / 45 = 4 / 15 = 0.266667` and inter-pair bare leakage `44 / 135 = 0.325926` across all four `(bitA, bitB)` pairs (`[44, 44, 44, 44] / 135`).

### 2.2 Stage-1 `6`-Qubit (`[[3, 1, 2]]_3`) Petz Recovery vs Clifford Mimicry Control

| Perturbation Regime | Petz Trace Distance | Fixed-Clifford Trace Distance | Petz Recovered Entropy | Clifford Recovered Entropy | Control Canceled by Petz |
| --- | --- | --- | --- | --- | --- |
| `stabilizer_baseline` | `1.665e-16` | `1.665e-16` | `-2.220e-16` | `-2.220e-16` | Yes |
| `coherent_zz_050_crosscut` | `1.665e-16` | `0.240830` | `-2.220e-16` | `0.249007` | Yes |
| `coherent_zx_040_kept` | `3.886e-16` | `0.068937` | `-8.882e-16` | `0.296633` | Yes |
| `bare_u_magic_d10_crosscut` | `0.033224` | `0.313115` | `0.134582` | `0.421301` | No (genuine bulk signal) |

### 2.3 `[[11, 1, 5]]_3` Golay Distillation, Hoeffding Shot Budgets, and Hard Dollar-Spend Guardrails

- Leading `[[11, 1, 5]]_3` Golay magic-state distillation output error at `p_in = 0.01`: `p_out_leading = 55 p_in^3 = 5.50e-5` (`181.82x` suppression).
- Exact Hoeffding shot budgets at `eps = 0.02`: `33,039` shots (`3`-sigma, `delta = 0.0027`) and `75,326` shots (`5`-sigma, `delta = 5.733e-7`).
- Hard dollar-spend cap check rejects an over-budget `100,000`-shot IonQ Forte run (`$8,000.30 > $1,000.00` cap, `over_cap_guardrail_rejected = true`) while approving all six staged backends within cap (`IBM Open Plan $0`, `Rigetti Cepheus $4.55 / $50`, `IQM Garnet $14.80 / $50`, `AQT IBEX-Q1 $235.30 / $300`, `IonQ Forte-1 $800.30 / $1,000`, `Native Ba-137 29-MS $0`, break-even `p_2q* = 1.30e-3` perturbation-only and `6.87e-3` native `Ba-137`).

---

## Part 3: Preregistered `$0` Open-Data Human EEG / ECoG Unity-Boundary Pipeline

The frozen preregistration manifest targeting Cambridge Propofol EEG (`10.17863/CAM.68959`) and OpenNeuro PRIOS intracranial ECoG (`ds004370`) carries deterministic SHA-256 `759660b6cd38e374d726e2bfa3a3df3a36204af1d803d1b54e89cabfee6056d9`. Before ingesting any real human recording, the exact Ledoit-Wolf shrinkage, Cholesky SSA/CMI, exhaustive bipartition cut, laminar non-crossing, and Gaussian Wiener/Petz recovery pipeline is validated on deterministic `512`-sample neural covariance phantoms (`capacity_norm_awake = 0.441068`).

### 3.1 Four-State Propofol Sedation Phantom (`awake -> mild -> moderate -> recovery`)

| State | Shrinkage `delta*` | Min SSA CMI | `B_int` (Whole) | `E_ext` (Whole) | Graded Unity `u_whole` | Laminar Crossings | No-Penalty Crossings | Blanket `I(I:E|B)` | Wiener `F_root` | Petz `exp(-I/2)` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `baseline_awake` | `0.010999` | `9.666e-3` | `0.441068` | `0.143565` | `0.674507` | `0` | `22,051` | `0.074277` | `0.998712` | `0.963543` |
| `mild_sedation` | `0.016054` | `1.190e-2` | `0.260218` | `0.166157` | `0.213256` | `0` | `1,982` | `0.085717` | `0.998326` | `0.958047` |
| `moderate_sedation` | `0.024612` | `1.676e-2` | `0.164661` | `0.204712` | `0.000000` | `0` | `61` | `0.105347` | `0.997698` | `0.948690` |
| `recovery` | `0.012471` | `1.010e-2` | `0.348904` | `0.148684` | `0.453945` | `0` | `15,924` | `0.077846` | `0.998591` | `0.961825` |

### 3.2 Synthetic Callosotomy Ablation (`Sigma_LR -> (1 - p) Sigma_LR`)

| Cut Fraction `p_cut` | `u_whole` | Whole-Brain `macro_margin` | Left Hemisphere Margin | Right Hemisphere Margin | Laminar Crossings |
| --- | --- | --- | --- | --- | --- |
| `0.00` | `0.674507` | `+0.297504` | `+0.016137` | `-0.070305` | `0` |
| `0.25` | `0.174205` | `+0.076836` | `+0.241888` | `+0.155446` | `0` |
| `0.50` | `0.000000` | `-0.054008` | `+0.366829` | `+0.280387` | `0` |
| `0.75` | `0.000000` | `-0.129094` | `+0.428407` | `+0.341965` | `0` |
| `1.00` | `0.000000` | `-0.161637` | `+0.439133` | `+0.352691` | `0` |

### 3.3 Three Preregistered Negative Controls

1. **DFT Phase-Scrambled Surrogates:** Both awake and moderate graded unity collapse to `0.000000` (`phase_scrambled_u_awake = 0.000000`, `phase_scrambled_u_moderate = 0.000000`) while preserving exact single-channel power spectra.
2. **Spatial Channel-Label Shuffle:** Permuting channels across hemispheres and external references collapses hemisphere unity to `0.000000` (`channel_shuffled_hemi_u_avg = 0.000000`).
3. **Un-CSD Scalp Volume-Conduction Smudge Audit:** Midline current spread inflates inter-hemispheric mutual information on a truly split-hemisphere baseline from `0.000000` (CSD-deconvolved) to `1.182973` nats (raw un-CSD), confirming why spherical-spline CSD is mandatory on scalp EEG (`10.17863/CAM.68959`) and why intracranial ECoG (`ds004370`) serves as the spatial-localization control.

### 3.4 Epistemic Boundary (Part 3)

This module freezes and validates the preregistered estimator on synthetic deterministic neural phantoms prior to live human dataset execution (`phantom_estimator_frozen_and_validated = true`, `real_human_eeg_ingested = false`). It makes zero empirical claims about real human anesthesia or callosotomy recordings until those public archives are ingested and reported separately.
