# Intracranial ECoG Source-Localized EEG and Callosotomy Audit

This audit closes the real human intracranial ECoG ingestion milestone (`real_human_intracranial_ecog_ingested: true`) by running the frozen Gaussian Cholesky Strong Subadditivity (`SSA`), exhaustive minimum bipartition (`B_int`), extracranial leakage (`E_ext`), graded unity (`u_whole`), laminar non-crossing, and Wiener/Petz recovery fidelity estimators directly on `7` real human neurosurgical intracranial ECoG patients (`OpenNeuro ds004370`, `42` real monopolar, CAR, and disjoint bipolar matrices plus `28` Fourier and time-reversed surrogate matrices) alongside a biophysical 3-shell spherical-head eLORETA source-localization audit across `80` additional real human scalp EEG subjects (`OpenNeuro ds005620` resting propofol `N = 19`, `ds005620` TMS-EEG `PCI_st` `N = 12`, `ds002721` affective music `N = 31`, and `ds003751` DENS affective film `N = 18`) and an exact split-brain callosotomy forward-and-inverse diagnostic. Every numerical figure below is reproduced to `< 1e-9` parity between the zero-dependency Rust engine (`code/compute/physics/intracranial-ecog-eeg-rust/`) and the strict TypeScript engine (`code/physics/intracranial-ecog-source-localized-eeg-and-callosotomy-audit.ts`), accompanied by five machine-checked Lean 4.35.0 theorems (`code/proof/Vibe/IntracranialECoGSourceEEGAndCallosotomy.lean`).

## Cryptographic Dataset Pins

Every execution of the Rust and TypeScript verifiers hashes the raw bytes of all five public human archives and fails closed on any single-byte mismatch.

| Archive | Dataset | Subjects | Role in Audit | SHA-256 Pin |
| --- | --- | --- | --- | --- |
| `note/data/eeg/ds004370-intracranial-ecog.json` | OpenNeuro `ds004370` v1.0.0 (CC0) | `7` paired awake and propofol | Direct human intracranial ECoG (`mono`, `CAR`, disjoint `bipolar`, surrogates) | `f15a6d5a9fee4d2565e328a6ac4a227bf8af1b766c76e518b3191ffad23bb89e` |
| `note/data/eeg/ds005620-propofol-full-cov.json` | OpenNeuro `ds005620` v1.0.0 (CC0) | `19` paired awake and propofol | 3-shell eLORETA source localization vs raw and CAR scalp | `5403b93462c79359bac7f324c1d10bd421bf1638d852fbb958f14861f0e22111` |
| `note/data/eeg/ds005620-tms-pci.json` | OpenNeuro `ds005620` v1.0.0 (CC0) | `12` paired awake and propofol | Exact Comolatti 2019 TMS-EEG `PCI_st` perturbational complexity | `3b09cb19040c05de95458ac64f341fcb02b83ffe351d0dbddeaec62b9188d054` |
| `note/data/eeg/ds002721-affective-full.json` | OpenNeuro `ds002721` v1.0.1 (CC0/CC-BY-4.0) | `31` (`1,240` trials) | 3-shell eLORETA and valence vs arousal OLS orthogonality | `9b7c4352ef0474d7bba74a42ae3e7f981df5e8a64d1e545c2d1374f65eb0387b` |
| `note/data/eeg/ds003751-dens-affective.json` | OpenNeuro `ds003751` v1.0.2 (CC0/ODbL) | `18` (`147` clean scalp trials) | 3-shell eLORETA and valence vs arousal with peripheral EMG control | `126e7a48f225640894d9c3a45bcc1e5b9bee28cf879ac07b74ddb35d99b8b735` |

## Cross-Archive Structural Invariants

All positive-definite Gaussian structural theorems hold without exception across every audited intracranial, source-localized, surrogate, and callosotomy matrix. Each invariant is checked against its exact applicable matrix denominator.

| Structural Invariant | Matrices Checked | Observed Value | Exact Requirement | Status |
| --- | --- | --- | --- | --- |
| Zero-ridge Cholesky minimum diagonal | `194/194` | `0.018168876570` | `> 0` | Pass |
| Minimum Gaussian SSA conditional mutual information | `160/160` | `0.000144829244` nats | `>= 0` | Pass |
| Minimum Wiener/Petz gap `F_root - exp(-I/2)` | `80/80` | `+0.001918330371` | `>= 0` | Pass |
| Maximum Wiener/Petz root fidelity `F_root` | `80/80` | `0.999997591779` | `<= 1` | Pass |
| Autonomous laminar crossing overlaps | `160/160` | `0` | `= 0` | Pass |
| Crossing overlaps when external penalty `E_ext` is dropped | `160/160` | `2,484,744` | `> 0` control | Pass |
| Maximum correlation vs covariance MI scale error (`ds004370`) | `42/42` | `1.155e-14` nats | `< 1e-12` | Pass |

## Part 1 OpenNeuro PRIOS Intracranial ECoG

Part 1 ingests all `7` human neurosurgical patients in OpenNeuro `ds004370` (`sub-PRIOS01` through `sub-PRIOS06` and `sub-PRIOS09`, zero subject exclusions) across paired awake clinical recordings (`task-SPESclin`) and general propofol anesthesia (`task-SPESprop`). Each recording uses a pre-registered, duration-matched `12.0` s stimulation-free, seizure-free, artefact-free resting window (`2048 Hz` decimated by exact 8-sample boxcar to `256 Hz`, `3,072` samples, zero-phase `1` to `45 Hz` bandpass) over `8` disjoint adjacent good cortical ECoG contact pairs (`16` distinct contacts with zero shared contacts across bipolar pairs, ordered strictly anterior to posterior by pair midpoint MNI305 `y` coordinate across `7/7` patients) paired with each patient's matched extracranial peripheral channels (`ECG`, `EOG`, and `EMG`).

| Metric (`N = 7` paired patients) | Monopolar Awake | Monopolar Propofol | CAR Awake | CAR Propofol | Disjoint Bipolar Awake | Disjoint Bipolar Propofol |
| --- | --- | --- | --- | --- | --- | --- |
| Exhaustive cortical `B_int` (8 ch, nats) | `0.062215` | `0.053825` | `0.055872` | `0.078181` | `0.027707` | `0.037942` |
| Extracranial leakage `E_ext` (nats) | `0.026388` | `0.104708` | `0.022088` | `0.070526` | `0.021050` | `0.073489` |
| Raw margin `B_int - E_ext` (nats) | `+0.035827` | `-0.050883` | `+0.033784` | `+0.007655` | `+0.006657` | `-0.035547` |
| Graded unity `u_whole` | `0.486088` (`6/7 > 0`) | `0.228158` | `0.509551` | `0.399937` | `0.160382` (`3/7 > 0`) | `0.000000` (`0/7 > 0`) |
| Anterior-posterior `I(Ant; Post)` (nats) | `0.214197` | `0.313844` | N/A | N/A | `0.188138` | `0.257100` |

Four empirical findings stand out directly from the real intracranial data. First, switching from clinical extracranial-referenced monopolar ECoG to disjoint local bipolar ECoG on the exact same `8` cortical sites reduces awake cortical `B_int` by `55.5%` (`0.062215` to `0.027707` nats, `6/7` patients drop, exact Wilcoxon `W+ = 27`, `W- = 1`, one-sided `p = 0.015625`, two-sided `p = 0.03125`), directly confirming common-reference mixing inflation even inside the skull. Second, compared with scalp EEG (`ds005620`, where awake `E_ext = 1.758089` nats forced `u_whole = 0` on `19/19` raw recordings), direct cortical ECoG lowers awake extracranial peripheral leakage by roughly `80x` (`0.026388` nats monopolar and `0.021050` nats bipolar), lifting awake graded unity above zero on `6/7` monopolar patients (`mean = 0.486088`) and `3/7` strict disjoint bipolar patients (`mean = 0.160382`), whereas under propofol general anesthesia `0/7` patients retain positive disjoint bipolar unity (`mean = 0.000000`). Third, raw autonomous margin `B_int - E_ext` drops under propofol in monopolar (`+0.035827` to `-0.050883` nats, `W+ = 26`, `p_gt = 0.023438`) and shows a borderline drop in disjoint bipolar (`+0.006657` to `-0.035547` nats, `W+ = 24`, `p_gt = 0.054688`), while raw bipolar `B_int` alone does not drop (`0.027707` awake vs `0.037942` propofol, `W+ = 14`, `p_gt = 0.531250`) because deep propofol burst-suppression and slow-wave synchrony still raise local zero-lag correlation (notably `sub-PRIOS06`, where bipolar `B_int` rises to `0.173190`). Fourth, real awake bipolar `B_int` (`0.027707` nats) cleanly exceeds both deterministic Fourier phase-randomized surrogates (`0.010006` nats, `W+ = 26`, `p_gt = 0.023438`) and alternating-channel time-reversed surrogates (`0.019591` nats, `7/7` patients, `W+ = 28`, `W- = 0`, `p_gt = 0.007813`), and real awake cortical-vs-peripheral boundaries beat `100/100` SplitMix64 Fisher-Yates channel-label shuffles (`p = 0.009901`) in both bipolar (`E_ext = 0.021050` vs shuffled `0.291471` and `u_whole = 0.160382` vs `0.018733`) and monopolar (`E_ext = 0.026388` vs `0.462562`).

## Part 2 Three-Shell eLORETA TMS-EEG PCI and Affective EEG

Part 2 constructs an exact 3-shell concentric spherical-head forward lead-field `L` (`12 x 12` canonical bilateral 10-20 montage, `r_cortex = 0.82`, `r_brain_skull = 0.87`, `r_skull_scalp = 0.92`, skull-to-brain conductivity ratio `0.05`, exact Laplace boundary-value Legendre expansion `n = 1..12`) and iterates the exact eLORETA cortical inverse operator `W = D^{-1} L^T (L D^{-1} L^T + lambda I)^{-1}` at `lambda = 0.05` to relative diagonal-weight convergence `7.003e-15`.

| Real Human Scalp Archive | Metric | Raw Unipolar | CAR | 3-Shell eLORETA (`lambda = 0.05`) | Exact Wilcoxon Summary |
| --- | --- | --- | --- | --- | --- |
| `ds005620` propofol (`N = 19`) | Awake vs propofol `B_int` (nats) | `0.864473` vs `0.943404` | `0.526712` vs `0.755991` | `0.885150` vs `0.999743` | Propofol synchrony persists in 12-ch linear source space (`W+ = 73`, `p_lt = 0.1977`) |
| `ds005620` propofol (`N = 19`) | Awake vs propofol raw margin (nats) | `-0.893616` vs `-1.490263` | `-0.565824` vs `-0.938822` | `-0.872939` vs `-1.433923` | Strong propofol margin drop preserved (`W+ = 178`, `p_gt = 0.000134`) |
| `ds005620` propofol (`N = 19`) | Awake inter-hemispheric `I(L; R)` (nats) | `1.948391` | `2.235076` | `2.013589` (`+3.3%`) | eLORETA increases `I(L; R)` vs raw (`W+ = 11`, `W- = 179`, `p_two = 0.000210`) |
| `ds005620` TMS-EEG (`N = 12`) | Exact Comolatti `PCI_st` (`[16, 304]` ms) | `23.8699` awake vs `9.3374` propofol | `11/12` drop, pooled Mann-Whitney ROC `AUC = 0.9236` | `10/10` clean10 (`26.4206` vs `8.8469`) | `W+ = 76`, `p_gt = 0.000732` (`clean10`: `W+ = 55`, `p_gt = 0.000977`) |
| `ds005620` TMS-EEG (`N = 12`) | Decay-controlled `PCI_st` (`[40, 304]` ms) | `18.5927` awake vs `7.2224` propofol | `11/12` drop, pooled Mann-Whitney ROC `AUC = 0.9236` | `r(delta PCI, delta margin) = +0.2653` | `W+ = 76`, `p_gt = 0.000732` (robust to early pulse decay) |
| `ds002721` music (`N = 31`) | Baseline inter-hemispheric `I(L; R)` (nats) | `1.813350` | N/A | `1.775694` (`-2.1%`, `music = 1.647258`) | eLORETA reduces `I(L; R)` vs raw (`W+ = 401`, `W- = 95`, `p_two = 0.002000`) |
| `ds003751` DENS (`N = 18`) | Baseline `B_int` and `I(L; R)` (nats) | `0.560024` and `2.095977` | `5.003494` and `8.061658` | `0.557145` and `2.144657` (`+2.3%`) | eLORETA increases `I(L; R)` (`W+ = 39`, `W- = 132`, `p_two = 0.043167`), sparse 12-ch CAR rank-11 singular ridge inflates `-0.5 * log det` |

Three candid scientific conclusions emerge from Part 2. First, across the three real scalp cohorts, generic 12-channel spherical eLORETA does not uniformly reduce resting inter-hemispheric `I(L; R)`: it lowers baseline `I(L; R)` by `-2.1%` in `ds002721` (`1.813350` to `1.775694` nats, `W+ = 401`, `W- = 95`, `p_two = 0.002000`), but increases `I(L; R)` by `+3.3%` in `ds005620` (`1.948391` to `2.013589` nats, `W+ = 11`, `W- = 179`, `p_two = 0.000210`) and by `+2.3%` in `ds003751` (`2.095977` to `2.144657` nats, `W+ = 39`, `W- = 132`, `p_two = 0.043167`). This sparse-12-channel generic-sphere real-data behavior reflects forward-model mismatch, unknown reference mixing, and genuine broadband cortical synchrony, in direct contrast to the matched-forward-model synthetic callosotomy suppression in Part 3 where `W` inverts the exact generating lead-field `L`. Similarly, on `ds003751`, applying common average reference directly to the sparse 12-channel montage subtracts the 12-channel mean and creates a rank-11 singular covariance matrix stabilized only by ridge regularization (`min_cholesky_diag_car` archive metadata `0.002806` on `sub-mit003`, live recomputed cohort minimum `0.001742`), which drives `log det` deeply negative and inflates `-0.5 * log det` to `B_int = 5.003494` nats and `I(L; R) = 8.061658` nats, whereas regularized 3-shell eLORETA stays well-conditioned (`0.557145` and `2.144657` nats). Second, on `12`-channel resting scalp propofol EEG (`ds005620`), an invertible `12 x 12` linear source inverse `W` leaves `I(scalp_12; periph) = 1.758089` nats invariant by the data-processing identity and does not eliminate broadband propofol slow-wave synchrony (`u_whole = 0` on `19/19`). By contrast, on the exact same `12` overlapping human subjects, direct causal perturbation via TMS-EEG `PCI_st` collapses sharply under propofol (`23.8699` to `9.3374`, pooled Mann-Whitney ROC `AUC = 0.9236`, `p_gt = 0.000732`), and under the objective QA filter derived directly from archive fields (`kept_awake >= 49` and `gmfp_base_uv <= 1.2` uV, excluding `sub-1067` with `22/50` kept and `2.3364` uV and `sub-1071` with `47/50` kept and `1.4037` uV while retaining all `10/10` subjects with `>= 49/50` kept and `<= 1.1315` uV), `10/10` subjects drop (`26.4206` to `8.8469`, `W+ = 55`, `p_gt = 0.000977`), confirming why perturbational complexity resolves what zero-lag resting scalp covariance confounds. Third, across both affective EEG archives (`ds002721` `N = 31`, `1,240` trials, behavioral `r(val, aro) = 0.1147`, `VIF = 1.3433`, neural axis `|cos(theta)| = 0.0689`, and `ds003751` `N = 18`, `147` clean trials, behavioral `r(val, aro) = -0.0720`, `VIF = 1.7003`), canonical frontal alpha asymmetry `FAA` is statistically null for valence in both datasets (`ds002721` `mean = +0.001661`, `p_two = 0.9923` and `ds003751` `mean = +0.114893`, `p_two = 0.7660`), whereas bilateral frontotemporal beta-gamma loads positively on valence in both datasets (`ds002721` `mean = +0.059607`, `W+ = 350`, `p_two = 0.0456` and `ds003751` `mean = +0.414264`, `W+ = 151`, `p_two = 0.002808`), mean frontal alpha loads negatively on arousal in `ds002721` (`mean = -0.092088`, `W+ = 130`, `p_two = 0.0198`), and peripheral EMG gamma in clean `ds003751` trials is null for both valence (`p_two = 1.0000`) and arousal (`p_two = 0.9323`).

## Part 3 Split-Brain Callosotomy Forward Inverse and Power Bounds

Part 3 evaluates the exact `12`-source bilateral cortical Gaussian model with tunable inter-hemispheric callosal coupling `kappa` from intact (`kappa = 1.0`) through partial (`kappa = 0.05`) to complete surgical callosotomy (`kappa = 0.0`) passed through the 3-shell skull lead-field `L` (`SNR = 20`) and inverted via 3-shell eLORETA (`lambda = 0.05`).

| Callosal Coupling `kappa` | True Cortical `I(L; R)` (nats) | Cortical `u_whole` / `u_hemi_L` | Raw Scalp `I(L; R)` (nats) | eLORETA `I(L; R)` (nats) | Leakage Ratio `eLORETA / Scalp` | Synthetic Hill `PCI_{L->R}` |
| --- | --- | --- | --- | --- | --- | --- |
| `1.00` (intact) | `1.174401` | `1.000000` / `0.000000` | `0.952766` | `1.028351` | `1.079332` | `22.1018` |
| `0.50` | `0.242848` | `1.000000` / `0.000000` | `0.257416` | `0.209356` | `0.813299` | `18.0833` |
| `0.25` | `0.058533` | `1.000000` / `0.000000` | `0.142352` | `0.048820` | `0.342952` | `10.4693` |
| `0.10` | `0.009274` | `1.000000` / `0.832977` | `0.123718` | `0.007172` | `0.057972` | `2.6522` |
| `0.05` (partial) | `0.002315` | `1.000000` / `0.958302` | `0.125277` | `0.001711` | `0.013659` | `0.7233` |
| `0.00` (complete split) | `0.000000` | `0.000000` / `1.000000` | `0.130649` | `0.000375` | `0.002868` | `0.0000` |

At complete callosotomy (`kappa = 0.0`), true cortical `I_cort(L; R)` vanishes identically (`1.11e-16` floating-point rounding), splitting whole-brain unity (`u_cort_whole = 0.0`) into two autonomous hemispheres (`u_cort_hemi_L = 1.0`), whereas 3-shell skull volume conduction injects `0.130649` nats of spurious scalp `I_scalp(L; R)`. Under this matched forward-and-inverse head model at `SNR = 20` and `lambda = 0.05`, exact 3-shell eLORETA suppresses that spurious leakage by `348.6x` down to `0.000375` nats, boosting intact-to-callosotomy contrast from `7.29x` (raw scalp) to `2,744x` (eLORETA, and up to `124,276x` at `SNR = 50, lambda = 0.005`).

To size prospective callosotomy (`kappa = 0`) vs intact (`kappa = 1`) clinical cohorts without asymptotic `z`-test underpowering or cross-scale SD inflation, inter-subject dispersion is calibrated uniformly by empirical coefficient-of-variation matching (`sd_cv_matched = empirical_CV * synthetic_intact_mean`) from `ds005620` and `ds004370`, and required group sizes are computed by exact finite-sample two-sample noncentral-`t` power integration (`df = 2n - 2`, two-sided `alpha = 0.05`, noncentrality `delta = d * sqrt(n / 2)`). Both the primary CV-matched exact `t` bounds and the raw unscaled empirical SD sensitivity values are reported below. Note that `PCI_{L->R}` uses a synthetic Hill transfer curve (`PCI_intact * kappa^2 / (kappa^2 + 0.08)`), that exact nonparametric two-sided Wilcoxon rank-sum significance (`p <= 0.05`) independently requires at least `n >= 4` subjects per group (`2 / C(6, 3) = 0.10 > 0.05`, `2 / C(8, 4) = 0.02857 <= 0.05`), and that `direct_intracranial_ecog_i_lr` carries a large empirical `CV = 0.9363` because `ds004370` records heterogeneous unilateral surgical grid locations (`I_AP` mean `0.188138`, SD `0.176145`), lowering its CV-matched Cohen's `d` from the raw unscaled `6.6672` to `1.0681`.

| Modality | Empirical `CV` | CV-Matched `SD` | CV-Matched `d` | Exact `t` `N_80%` (Power) | Exact `t` `N_90%` (Power) | Raw Unscaled `SD` (`d`) | Raw Unscaled Exact `t` `N_80%` / `N_90%` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `raw_scalp_resting_i_lr` | `0.2421` | `0.230658` | `3.5642` | `3` (`0.8963`) | `4` (`0.9854`) | `0.471692` (`1.7429`) | `7` / `9` |
| `eloreta_source_resting_i_lr` | `0.2513` | `0.258415` | `3.9780` | `3` (`0.9460`) | `3` (`0.9460`) | `0.505996` (`2.0316`) | `5` / `7` |
| `lateralized_tms_eeg_pci_l_to_r` (synthetic Hill) | `0.3775` | `8.343678` | `2.6489` | `4` (`0.8745`) | `5` (`0.9544`) | `9.011172` (`2.4527`) | `4` / `5` |
| `direct_intracranial_ecog_i_lr` | `0.9363` | `1.099540` | `1.0681` | `15` (`0.8061`) | `20` (`0.9084`) | `0.176145` (`6.6672`) | `2` / `3` |

## Machine-Checked Lean Theorems

All five headline theorems in `code/proof/Vibe/IntracranialECoGSourceEEGAndCallosotomy.lean` compile with zero warnings under Lean 4.35.0 (`module`, `set_option autoImplicit false`, zero `sorry`, zero `axiom`, zero `native_decide`, zero `open Classical`):

1. `thm_ieeg_bipolar_common_reference_annihilation`: exact cancellation of arbitrary time-varying common reference `r(t)` under local bipolar re-referencing versus strictly positive monopolar common-reference correlation and MI inflation.
2. `thm_ieeg_tikhonov_eloreta_inverse_consistency`: exact Tikhonov and eLORETA spectral filter bounds `0 < s^2 / (s^2 + lambda) < 1`, strict monotonicity in `lambda`, tight noise-amplification ceiling `1 / (2 * sqrt(lambda))`, and exact noiseless recovery at `lambda = 0`.
3. `thm_ieeg_split_brain_cortical_zero_and_skull_leakage`: exact zero cortical `I_cort(L; R) = 0`, explicit whole-brain collapse `gradedUnity 0 eExt = 0`, and exact hemisphere autonomy `gradedUnity bHemi 0 = 1` at `kappa = 0` versus strictly positive spurious scalp MI `I_scalp(L; R) > 0` under any nonzero non-singular symmetric skull lead-field `L(alpha)` with sensor noise `sn2 >= 0`.
4. `thm_ieeg_callosotomy_monotonic_coupling_and_power_bound`: exact zero at `kappa = 0`, strict positivity and strict monotonicity of `I_cort(kappa)` in callosal coupling `kappa`, and strict decrease of asymptotic required clinical cohort size `C / d^2` with effect size `d`.
5. `thm_ieeg_orthogonal_affective_axis_projection`: unit Gram determinant and `VIF = 1` for orthogonal valence and arousal axes versus strictly contracted determinant `1 - c^2 < 1` and strictly inflated `VIF > 1` under collinear mixing.

## Epistemic Boundaries

Closed in this audit:
- `real_human_intracranial_ecog_ingested: true` across all `7` paired awake and propofol patients in OpenNeuro `ds004370`.
- `real_human_tms_eeg_pci_audited: true` across all `12` paired awake and propofol TMS-EEG recordings in OpenNeuro `ds005620`.
- `real_human_affective_eeg_source_audited: true` across `49` subjects (`1,387` clean affective trials) in OpenNeuro `ds002721` and `ds003751`.
- `intracranial_bipolar_demixing_tested: true` showing `55.5%` awake `B_int` de-mixing reduction (`p_gt = 0.015625`) and `~80x` extracranial leakage drop relative to scalp EEG.

Remaining prospective clinical open boundaries:
- `prospective_clinical_callosotomy_tmseeg_ingested: false`: prospective surgical callosotomy patient acquisition with lateralized TMS-EEG (`PCI_L`, `PCI_R`, `PCI_{L->R}`) remains open.
- `prospective_affective_bipolar_seeg_ingested: false`: prospective intracranial bipolar affective sEEG acquisition remains open.
