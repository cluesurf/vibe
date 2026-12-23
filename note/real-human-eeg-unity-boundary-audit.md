# Real Human EEG Unity Boundary Audit

This audit closes the real human EEG ingestion milestone (`real_human_eeg_ingested: true`) by running the frozen Gaussian Cholesky Strong Subadditivity (`SSA`), exhaustive minimum bipartition (`B_int`), external leakage (`E_ext`), graded unity (`u_whole`), laminar non-crossing, and Wiener/Petz recovery fidelity estimators directly on 38 real human participants (211 strictly positive-definite correlation and covariance matrices) across three SHA-256-verified public human EEG archives. Every numerical figure in this report is reproduced bit-for-bit ($`< 1 \times 10^{-9}`$ parity) between the zero-dependency Rust engine (`code/compute/physics/real-human-eeg-unity-rust/`) and the strict TypeScript engine (`code/physics/real-human-eeg-unity-boundary-audit.ts`), accompanied by five machine-checked Lean 4.35.0 theorems (`code/proof/Vibe/RealHumanEEGUnityBoundaryAudit.lean`).

## Cryptographic Dataset Pins

Every run of the Rust and TypeScript verifiers hashes the raw bytes of all three checked-in public archives and fails closed on any mismatch.

| Archive | Dataset | Subjects | Matrices Audited | SHA-256 Pin |
| --- | --- | --- | --- | --- |
| `note/data/eeg/ds005620-propofol-full-cov.json` | OpenNeuro `ds005620` v1.0.0 (CC0) | 19 (10 with EMG) | 76 (raw and CAR) | `5403b93462c79359bac7f324c1d10bd421bf1638d852fbb958f14861f0e22111` |
| `note/data/eeg/ds004541-clinical-anesthesia.json` | OpenNeuro `ds004541` v1.0.0 (CC0) | 7 | 63 (raw, CAR, good-TSV) | `3823b598a7b34e9a83e40c52891c1ffe5bc4fa9118887a03dedf69bff9eb142e` |
| `note/data/eeg/sleep-edfx-within-subject.json` | PhysioNet `sleep-edfx-1.0.0` (ODC-By) | 12 | 72 (`6x6` and `4x4`) | `d8dc64283d93cba3f04ddbfc2c3e7d726e50479e021829c7c99f33425f54358f` |

## Cross-Cohort Structural Invariants

All mathematical invariants proved for positive-definite Gaussian states hold with zero exceptions across every applicable real human matrix. Each invariant is verified against its exact applicable denominator across the 38 participants (211/211 zero-ridge Cholesky PD across every cohort matrix, 190/190 Wiener/Petz across all fixed-montage matrices excluding the 21 variable-$`k`$ `good_tsv_primary` matrices that lack a midline conditioning partition, 154/154 SSA CMI and laminar non-crossing across all $`\ge 6`$-channel fixed-montage matrices excluding the 21 variable-$`k`$ `good_tsv_primary` and 36 `4x4` sleep matrices, and 76/76 correlation-vs-covariance scale invariance across all `ds005620` raw and CAR matrices carrying per-channel variances).

| Structural Invariant | Matrices Checked | Observed Value | Exact Requirement | Status |
| --- | --- | --- | --- | --- |
| Zero-ridge Cholesky minimum diagonal | 211/211 | 0.015366195434 | $`> 0`$ | Pass |
| Minimum Gaussian SSA conditional mutual information | 154/154 | 0.000043354942 nats | $`\ge 0`$ | Pass |
| Minimum Wiener/Petz gap $`F_{\mathrm{root}} - \exp(-I/2)`$ | 190/190 | $`+0.000102593704`$ | $`\ge 0`$ | Pass |
| Maximum Wiener/Petz root fidelity `F_root` | 190/190 | 0.999999991167 | $`\le 1`$ | Pass |
| Autonomous laminar crossing overlaps | 154/154 | 0 | $`= 0`$ | Pass |
| Crossing overlaps when external penalty `E_ext` is dropped | 154/154 | 1,739,565 | $`> 0`$ control | Pass |
| Maximum correlation vs covariance MI scale error (`ds005620`) | 76/76 | $`3.713 \times 10^{-13}`$ nats | $`< 1 \times 10^{-12}`$ | Pass |

## Cohort 1 OpenNeuro Propofol Sedation

Cohort 1 audits all 19 clean participants in OpenNeuro `ds005620` across resting eyes-closed wakefulness ($`awake_{\mathrm{ec}}`$) and propofol sedation (`propofol_sedation`) on both the raw montage ($`corr_{\mathrm{ut}}`$) and the 62-channel global Common Average Reference montage (`corr_car_ut`). Twelve bilateral scalp channels (`F3, F7, C3, T7, P3, O1` left and `F4, F8, C4, T8, P4, O2` right) are evaluated with exhaustive 2,047-bipartition `B_int` against the peripheral ocular and muscle channels (`VEOG, HEOG` plus `EMG` for the 10 subjects with EMG).

| Metric ($`N = 19`$ within-subject) | Raw Awake | Raw Propofol | Raw Exact Wilcoxon (`awake - sed`) | CAR Awake | CAR Propofol | CAR Exact Wilcoxon (`awake - sed`) |
| --- | --- | --- | --- | --- | --- | --- |
| Exhaustive `B_int` (12 scalp, nats) | 0.864473 | 0.943404 | $`W+ = 74`$, $`p_{\mathrm{gt}} = 0.802269`$, $`8/19`$ drop | 0.526712 | 0.755991 | $`W+ = 9`$, $`p_{\mathrm{lt}} = 0.000063`$, $`2/19`$ drop |
| External leakage `E_ext` (nats) | 1.758089 | 2.433667 | $`W+ = 12`$, $`p_{\mathrm{lt}} = 0.000134`$ (rises) | 1.092536 | 1.694813 | $`W+ = 9`$, $`p_{\mathrm{lt}} = 0.000063`$ (rises) |
| Raw margin $`B_{\mathrm{int}} - E_{\mathrm{ext}}`$ (nats) | $`-0.893616`$ | $`-1.490263`$ | $`W+ = 185`$, $`p_{\mathrm{gt}} = 0.000019`$, $`18/19`$ drop | $`-0.565824`$ | $`-0.938822`$ | $`W+ = 159`$, $`p_{\mathrm{gt}} = 0.004116`$, $`14/19`$ drop |
| Clamped unity `u_whole` | 0.000000 ($`0/19 > 0`$) | 0.000000 ($`0/19 > 0`$) | Floored at 0 | 0.005961 ($`1/19 > 0`$) | 0.000000 ($`0/19 > 0`$) | $`1/19`$ positive awake only |
| Inter-hemispheric `I(L; R)` (nats) | 1.948391 | 2.586015 | $`W+ = 25`$, $`p_{\mathrm{lt}} = 0.001671`$, $`4/19`$ drop | 2.235076 | 2.920358 | $`W+ = 13`$, $`p_{\mathrm{lt}} = 0.000168`$, $`2/19`$ drop |
| Wiener/Petz `F_root` | 0.998755 | 0.973375 | All 76/76 matrices $`\ge \exp(-I/2)`$ | 0.992843 | 0.984091 | All 76/76 matrices $`\ge \exp(-I/2)`$ |

Two candid empirical findings emerge directly from these numbers. First, the raw autonomous margin $`B_{\mathrm{int}} - E_{\mathrm{ext}}`$ drops strongly under propofol sedation in both montages ($`18/19`$ raw, exact one-sided $`p = 0.00001907`$ and $`14/19`$ CAR, exact one-sided $`p = 0.004116`$). Second, raw `B_int`, CAR `B_int`, and inter-hemispheric `I(L; R)` all rise rather than fall under propofol because propofol induces broadband slow-wave and frontal-alpha hypersynchrony that volume-conducts across scalp electrodes and into facial `VEOG` and `HEOG` electrodes, driving $`E_{\mathrm{ext}} > B_{\mathrm{int}}`$ and clamping $`u_{\mathrm{whole}} = \max(0, (B_{\mathrm{int}} - E_{\mathrm{ext}}) / B_{\mathrm{int}})`$ to 0 on 19/19 raw and $`18/19`$ CAR awake recordings. Applying 62-channel CAR cuts awake `B_int` from 0.864473 to 0.526712 nats and awake `E_ext` from 1.758089 to 1.092536 nats, directly confirming raw scalp volume-conduction inflation, while still leaving frontal-alpha hypersynchrony unremoved at the sensor level.

Across 100 deterministic SplitMix64 Fisher-Yates channel-label shuffles on awake `ds005620` recordings, true anatomical boundaries strongly separate from random channel labelings. On the 8-channel canonical bilateral core (`F3, C3, P3, O1, F4, C4, P4, O2`), the observed awake margin is $`+0.236374`$ nats raw ($`+0.073478`$ CAR) against a shuffled mean of $`-1.841847`$ nats raw ($`-1.346833`$ CAR), achieving $`p = 1 / 101 = 0.009901`$ in both montages. Real scalp-to-peripheral leakage `E_ext` (1.758089 raw, 1.092536 CAR) is far lower than shuffled leakage (2.767419 raw, 2.010176 CAR, $`p = 0.009901`$), and real anatomical `I(L; R)` (1.948391 raw, 2.235076 CAR) is strictly lower than 100/100 shuffled cuts (3.513894 raw, 2.622454 CAR), showing that the inter-hemispheric fissure acts as a true coupling bottleneck relative to intra-hemispheric cohesion.

## Cohort 2 OpenNeuro Clinical Anesthesia

Cohort 2 audits all 7 surgical general anesthesia patients in OpenNeuro `ds004541` with complete three-state trajectories (`baseline`, `loc`, `roc`). Because simultaneous fNIRS optodes displaced $`51/84`$ (60.7%) of $`common_{12}`$ patient-channel slots (`status=bad` in BIDS `channels.tsv`) and no external peripheral channel is included in the 12-channel scalp montage, both $`common_{12}`$ (raw and CAR) and each patient's clean BIDS `good_tsv_primary` subset are audited candidly.

| Montage and Metric ($`N = 7`$) | Baseline Mean | LOC Mean | ROC Mean | Page's $`L`$ ($`loc < roc < base`$, null 84) | Exact Wilcoxon (`base - loc`) |
| --- | --- | --- | --- | --- | --- |
| Raw $`common_{12}`$ `B_int` (nats) | 0.232573 | 0.186016 | 0.433454 | $`L = 82`$, $`z = -0.5345`$, $`p_{\mathrm{gt}} = 0.744181`$ (null) | $`W+ = 15`$, $`p_{\mathrm{gt}} = 0.468750`$ ($`3/7`$ drop) |
| CAR $`common_{12}`$ `B_int` (nats) | 0.521457 | 0.443711 | 0.663936 | $`L = 86`$, $`z = +0.5345`$, $`p_{\mathrm{gt}} = 0.347565`$ (null) | $`W+ = 16`$, $`p_{\mathrm{gt}} = 0.406250`$ ($`4/7`$ drop) |
| Raw $`common_{12}`$ `I(L; R \| Mid)` | 0.784753 | 0.862210 | 0.829453 | $`L = 82`$, $`z = -0.5345`$, $`p_{\mathrm{gt}} = 0.744181`$ (null) | Null |
| CAR $`common_{12}`$ `I(L; R \| Mid)` | 1.071226 | 1.224304 | 1.306612 | $`L = 83`$, $`z = -0.2673`$, $`p_{\mathrm{gt}} = 0.652435`$ (null) | Null |
| Clean `good_tsv_primary` `I(L; R)` | Variable $`k = 6\text{–}23`$ | Variable $`k`$ | Variable $`k`$ | $`L = 79`$, $`z = -1.3363`$, $`p_{\mathrm{gt}} = 0.928423`$ (null) | Null |
| Clean `good_tsv_primary` `h_eig_norm` | Spectral complexity | Drops at LOC | Recovers at ROC | $`L = 92`$, $`z = +2.1381`$, $`p_{\mathrm{gt}} = 0.021133`$ | $`W+ = 23`$, $`p_{\mathrm{gt}} = 0.078125`$ |
| Clean `good_tsv_primary` `lzc_norm` | Lempel-Ziv complexity | Drops at LOC | Recovers at ROC | $`L = 90`$, $`z = +1.6036`$, $`p_{\mathrm{gt}} = 0.071577`$ | $`W+ = 25`$, $`p_{\mathrm{gt}} = 0.039063`$ |

On `ds004541`, zero-lag Gaussian `B_int` and midline-conditioned `I(L; R | Mid)` are statistically null ($`p = 0.3476`$ CAR, $`p = 0.7442`$ raw) on the small $`N = 7`$ clinical sample with 60.7% optode-displaced common-12 slots, whereas scale-invariant eigenvalue entropy `h_eig_norm` on the clean `good_tsv_primary` subset captures the $`loc < roc < baseline`$ anesthesia trajectory ($`L = 92`$, $`p = 0.021133`$) and `lzc_norm` drops from baseline to LOC ($`W+ = 25`$, $`p = 0.039063`$). Across 100 Fisher-Yates channel-label shuffles on $`common_{12}`$ baseline, real anatomical `I(L; R)` (1.268616 raw, 1.660816 CAR) again lies strictly below 100/100 shuffled cuts (2.440769 raw, 2.427371 CAR), and anatomical subset shuffles on the 12-channel cohort mean matrix confirm the same separation (`left5 vs right5` `I(L; R)` 0.930891 vs shuffled `1.546244 +/- 0.417851` raw and 1.030314 vs `1.498534 +/- 0.330087` CAR, and `core8` margin $`-0.915589`$ vs `-1.693803 +/- 0.455339` raw and $`-0.865553`$ vs `-1.414218 +/- 0.372983` CAR), confirming the anatomical inter-hemispheric bottleneck.

## Cohort 3 PhysioNet Within-Subject Sleep

Cohort 3 audits all 12 Night-1 subjects (`SC4001` through `SC4121`, excluding `SC4101` per the archive QC protocol) in PhysioNet `sleep-edfx-1.0.0` across `wake`, deep slow-wave $`nrem_{\mathrm{n3}}`$, and `rem` on both the `6x6` multi-band cortical Hilbert-envelope correlation matrix (`Fpz-Cz` and `Pz-Oz` across delta, theta-alpha, and beta-gamma) and the `4x4` 1 Hz RMS cortical-vs-peripheral matrix (`Fpz-Cz, Pz-Oz, EOG, EMG`).

| Matrix and Metric ($`N = 12`$) | Wake Mean | NREM N3 Mean | REM Mean | Page's $`L`$ ($`nrem < rem < wake`$, null 144) | Exact Wilcoxon (`wake - nrem`) |
| --- | --- | --- | --- | --- | --- |
| `6x6` cortical `B_int` (nats) | 0.013776 | 0.010690 | 0.013243 | $`L = 147`$, $`z = +0.6124`$, $`p_{\mathrm{gt}} = 0.307219`$ | $`W+ = 51`$, $`p_{\mathrm{gt}} = 0.190186`$ |
| `6x6` real vs Bluestein Fourier surrogate | 0.013776 vs 0.000524 | 0.010690 vs 0.001065 | 0.013243 vs 0.000635 | 12/12 subjects beat Fourier in all 3 states | $`W+ = 78, W- = 0`$, $`p_{\mathrm{gt}} = 0.000244`$ |
| `6x6` real vs time-reversed surrogate (wake) | 0.013776 vs 0.002403 | N/A | N/A | 12/12 subjects beat time-reversed surrogate | $`W+ = 78, W- = 0`$, $`p_{\mathrm{gt}} = 0.000244`$ |
| `4x4` cortical `B_int` (`Fpz-Cz; Pz-Oz`) | 0.043302 | 0.148499 | 0.107956 | $`L = 128`$, $`z = -3.2660`$, $`p_{\mathrm{lt}} = 0.000451`$ (NREM highest) | Reversed by slow-wave synchrony |
| `4x4` peripheral `E_ext` (`cortex; EOG,EMG`) | 0.096540 | 0.044266 | 0.076730 | Wake highest (blinks and muscle tone) | Ocular and EMG coupling drops in NREM |
| `4x4` raw margin $`B_{\mathrm{int}} - E_{\mathrm{ext}}`$ | $`-0.053238`$ | $`+0.104232`$ | $`+0.031227`$ | $`L = 127`$, $`z = -3.4701`$, $`p_{\mathrm{lt}} = 0.000177`$ (NREM highest) | Physiological sign reversal |
| `4x4` graded unity `u_whole` | 0.081065 | 0.694676 | 0.276751 | $`L = 126`$, $`z = -3.8376`$, $`p_{\mathrm{lt}} = 0.000019`$ ($`4/12`$ tied, $`Var = 22.0`$, NREM highest) | $`W+ = 1, W- = 77`$, $`p_{\mathrm{lt}} = 0.000488`$ |
| Reference `lzc_mean` | 0.721280 | 0.355330 | 0.599311 | $`L = 167`$, $`z = +4.6949`$, $`p_{\mathrm{gt}} = 1.149 \times 10^{-8}`$ | Strong awake > REM > NREM separation |

Cohort 3 demonstrates two sharp empirical boundaries simultaneously. On the `6x6` multi-band cortical envelope matrix, real `B_int` is directionally ordered $`nrem < rem < wake`$ in cohort mean ($`0.010690 < 0.013243 < 0.013776`$) though statistically non-significant across $`N = 12`$ on two bipolar channels ($`L = 147`$, $`p = 0.3072`$), while decisively beating both archived Bluestein Fourier-angle surrogates (`26.3x` wake, `10.0x` NREM, `20.9x` REM) and time-reversed surrogates (`5.7x` wake) in 12/12 subjects ($`W+ = 78, W- = 0, p = 0.000244`$). Conversely, on the `4x4` 1 Hz RMS cortical-vs-peripheral matrix, naive `u_whole` exhibits a statistically decisive sign reversal ($`wake = 0.081065`$, $`rem = 0.276751`$, $`nrem_{\mathrm{n3}} = 0.694676`$, exact half-integer tie-conditional Page's $`L = 126`$, $`4/12`$ two-way tied subjects, $`null_{\mathrm{var}} = 22.0`$, $`null_{\mathrm{std}} = 4.690416`$, $`z = -3.837613`$, $`p_{\mathrm{lt}} = 1.9339 \times 10^{-5}`$, beating 100 channel-label shuffles in NREM 0.694676 vs 0.113534, $`p = 0.009901`$) because wake eye blinks and submental EMG inflate `E_ext` (0.096540) while deep slow-wave sleep quiets EOG and EMG (0.044266) and synchronizes low-frequency cortical envelopes (0.148499).

## Scalp Volume-Conduction Mixing Inflation Analysis

To isolate the exact algebraic mechanism behind the `ds005620` raw-vs-CAR shift and propofol hypersynchrony inflation, Lean Theorem 5 (`thm_rheg_volume_conduction_mixing_inflation`) proves that observing two completely independent unit-variance hemispheres ($`I_{\mathrm{true}} = 0`$) through a symmetric linear mixing matrix $`M(alpha) = [[1, alpha], [alpha, 1]]`$ induces Pearson correlation $`rho(alpha) = 2 * alpha / (1 + alpha^2)`$, exact correlation determinant $`1 - rho(alpha)^2 = ((1 - alpha^2) / (1 + alpha^2))^2`$, and strictly positive apparent mutual information $`I_{\mathrm{obs}}(alpha) = -(1/2) * \ln(1 - rho(alpha)^2) > 0`$ for every nonzero non-singular `alpha`.

| Mixing Strength `alpha` | Induced Correlation `rho(alpha)` | Exact $`1 - rho(alpha)^2`$ | Induced Apparent MI (nats) |
| --- | --- | --- | --- |
| 0.00 | 0.000000 | 1.000000 | 0.000000 |
| 0.10 | 0.198020 | 0.960788 | 0.020001 |
| 0.25 | 0.470588 | 0.778547 | 0.125163 |
| 0.50 | 0.800000 | 0.360000 | 0.510826 |
| 0.75 | 0.960000 | 0.078400 | 1.272966 |

Moderate sensor mixing ($`alpha = 0.50`$) creates 0.510826 nats of spurious mutual information between completely uncoupled sources, and strong frontal-to-EOG mixing ($`alpha = 0.75`$) creates 1.272966 nats of spurious leakage, directly explaining why zero-lag scalp Gaussian MI cannot separate genuine cortico-cortical binding from volume-conducted slow-wave or frontal-alpha synchrony without intracranial recording or source-space deconvolution.

## Machine-Checked Lean Theorems

All five headline theorems in `code/proof/Vibe/RealHumanEEGUnityBoundaryAudit.lean` typecheck cleanly under Lean 4.35.0 (`module`, $`set_{\mathrm{option}} autoImplicit false`$, zero `sorry`, zero `axiom`, zero `native_decide`, zero `open Classical`):

1. `thm_rheg_gaussian_mi_nonneg_and_scale_invariance`: exact Gaussian MI nonnegativity, block-independence characterization, symmetry, arbitrary positive diagonal rescaling invariance (correlation MI equals covariance MI identically), and exact `2 x 2` formula $`-(1/2) * \log(1 - r^2)`$.
2. `thm_rheg_gaussian_petz_wiener_fidelity_bound`: exact single-mode and multi-mode `Fin m` Gaussian Wiener/Petz recovery root-fidelity lower bound $`\exp(-I / 2) \le F_{\mathrm{root}} \le 1`$, strict monotonicity in the conditional-variance ratio `r in (0, 1]`, and unit fidelity at $`I = 0`$.
3. `thm_rheg_laminar_noncrossing_and_bipartition_symmetry`: exact bipartition symmetry $`I(P; R \ P) = I(R \ P; P)`$, unconditional laminar non-crossing of autonomous regions under submodular SSA (`Disjoint A B \/ A <= B \/ B <= A`), and constructive 3-node necessity witness showing crossing overlaps appear whenever `E_ext` is dropped.
4. `thm_rheg_page_trend_and_wilcoxon_null_moments`: exact $`k = 3`$ Page's $`L`$ null moments ($`mean = 12 * n`$, $`variance = 2 * n`$, bounds $`10 * n \le L \le 14 * n`$) and inductive Wilcoxon signed-rank null moments ($`W+ + W- = n(n+1)/2`$, $`mean = n(n+1)/4`$, `variance = n(n+1)(2n+1)/24`) for all $`n : \mathbb{N}`$.
5. `thm_rheg_volume_conduction_mixing_inflation`: exact determinant identity $`1 - rho(alpha)^2 = ((1 - alpha^2) / (1 + alpha^2))^2`$, strict positivity and monotonicity of spurious inter-hemispheric MI under linear scalp mixing $`M(alpha)`$, and raw-margin inversion below zero whenever facial/ocular mixing exceeds internal cohesion.

## Epistemic Boundaries

Closed in this audit:
- `real_human_eeg_ingested: true` across 38 real human subjects (211 matrices) spanning propofol sedation (`ds005620`, $`N = 19`$), surgical general anesthesia (`ds004541`, $`N = 7`$), and within-subject sleep (`sleep-edfx-1.0.0`, $`N = 12`$).
- Exact structural validity of Gaussian SSA CMI nonnegativity, correlation-vs-covariance scale invariance, laminar non-crossing (0 crossings vs 1,739,565 without `E_ext`), and Gaussian Wiener/Petz recovery bounds on real human neurophysiological covariance matrices.
- Direct empirical and algebraic demonstration that zero-lag scalp Gaussian MI is confounded by volume conduction, propofol frontal-alpha hypersynchrony, and ocular/EMG coupling (`volume_conduction_scalp_confound_demonstrated: true`).

Remaining prospective clinical open boundaries:
- `prospective_intracranial_ecog_ds004370_ingested: false`: direct cortical intracranial human ECoG (OpenNeuro `ds004370`) is required to eliminate scalp volume conduction and facial EOG/EMG coupling cleanly.
- `prospective_affective_seeg_exp34_ingested: false`: affective bipolar intracranial sEEG (`EXP-34`) remains prospective.
- `prospective_clinical_callosotomy_tmseeg_exp35_ingested: false`: clinical split-brain callosotomy TMS-EEG (`EXP-35`) remains prospective.
