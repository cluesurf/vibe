# Arousal-Matched Dissociation of Perturbational Complexity and Signed Affective Valence

## Abstract

Models of consciousness often conflate global cortical integration with signed affective valence or reduce both quantities to autonomic arousal. Vibe Theory separates these dimensions into three distinct axes: first-person experiential presence (`E`), signed charge-odd phenomenal valence (`V`), and task intelligence (`I`). Formal model-theoretic results prove that third-person dynamics alone cannot entail first-person qualia without an explicit psychophysical bridge postulate (`Axiom E`) linking signed valence to a charge-odd (`C`-odd) neural observable. This Stage-1 registered report specifies a prospective human 64-channel transcranial magnetic stimulation and electroencephalography (TMS-EEG) protocol designed to test `Axiom E` empirically at a strict pre-registered significance threshold of `alpha = 0.005`. Healthy adult participants complete an arousal-matched `2 x 2` affective induction crossing signed valence (positive versus negative) with autonomic arousal (high versus low) while receiving neuronavigated biphasic TMS pulses. We test four pre-registered hypotheses (`H1` through `H4`) establishing baseline Perturbational Complexity Index (`PCI`) stability above the published conscious threshold (`PCI* = 0.31`), orthogonal invariance of `PCI` under balanced valence reversals, recovery of a `C`-odd signed valence contrast invariant to `C`-even autonomic arousal, and failure of rank-1 arousal-only or `PCI`-only collapse models. Explicit falsification rules specify exact outcomes that would refute `Axiom E`.

## Epistemic Scope and Published Reference Benchmarks

This protocol separates formal proof, published summary benchmarks, and prospective laboratory testing into three explicit tiers:

- **Tier A (Formal Guarantees):** Model-theoretic independence of qualia from third-person physics, uniqueness of `Axiom E` under calibrated `C`-odd matching, and exact zero-correlation orthogonality of `PCI` and balanced `+/-V` valence flips are machine-checked in `code/proof/Vibe/Frontier9QualiaIndependence.lean`.
- **Tier B (Published Cohort Summaries):** All pre-study numerical benchmarks in `code/compute/frontiers/empirical-valence-p9-rust/` rely exclusively on peer-reviewed summary statistics and cohort ranges without fabricated participant records:
  - Casali et al. (2013), *Science Translational Medicine* 5(198):198ra105, DOI `10.1126/scitranslmed.3006294` (`PCI* = 0.31` separating conscious states Wake `0.44-0.67`, REM `0.41-0.48`, Ketamine `0.35-0.55`, MCS `0.32-0.49`, EMCS/LIS `0.45-0.62` from unconscious states NREM `0.18-0.28`, Midazolam `0.23-0.31`, Xenon `0.12-0.22`, Propofol `0.13-0.30`, UWS `0.19-0.31`).
  - Casarotto et al. (2016), *Annals of Neurology* 80(5):718-726, DOI `10.1002/ana.24779` (`N = 150` reference cohort, `100%` conscious control sensitivity, `94.7%` MCS sensitivity at `PCI* = 0.31`).
  - Koelstra et al. (2012), *IEEE Transactions on Affective Computing* 3(1):18-31, DOI `10.1109/T-AFFC.2011.15` (DEAP benchmark, `N = 32` participants, `40` trials each across four `2 x 2` valence-by-arousal quadrants `HVHA`, `HVLA`, `LVHA`, `LVLA`).
  - Katsigiannis and Ramzan (2018), *IEEE Journal of Biomedical and Health Informatics* 22(1):98-107, DOI `10.1109/JBHI.2017.2688239` (DREAMER benchmark, `N = 23` participants, `18` trials each establishing distinct EEG separability of valence and arousal).
- **Tier C (Prospective Laboratory Acquisition):** No raw prospective TMS-EEG participant data have been collected. All hypotheses below await fresh blinded laboratory testing under institutional review board approval.

## Study Design Table

| Question | Hypothesis | Sampling Plan | Analysis Plan | Interpretation Given Outcomes |
| --- | --- | --- | --- | --- |
| Does waking `PCI` remain strictly above the conscious threshold across all affective cells? | **H1:** Group mean `PCI` in every cell (`HVHA`, `HVLA`, `LVHA`, `LVLA`) exceeds `PCI* = 0.31` (`PCI_min_cell > 0.31`, target range `0.44-0.67`). | `N = 84` healthy adults (`95%` power for `d = 0.50` at two-sided `alpha = 0.005`, while `N = 71` achieves `90%` power). | One-sample right-tailed permutation test of `PCI - 0.31` per cell (`100,000` sign flips, `alpha = 0.005` Bonferroni-corrected across four cells). | Pass confirms valid waking TMS-EEG cortical integration. Failure indicates hardware, stimulation-intensity, or vigilance failure and aborts confirmatory inference on `H2`-`H4`. |
| Is cortical integration (`PCI`) orthogonal to balanced signed valence reversals? | **H2:** Within arousal-matched conscious wakefulness, the paired `PCI` difference between positive and negative valence falls within an equivalence margin `|Delta_PCI| < 0.03` and shows near-zero correlation with signed valence (`|r(PCI, V)| < 0.15`). | Same `N = 84` within-subject `2 x 2` balanced cohort. | Two one-sided permutation equivalence tests (TOST) on `Delta_PCI = 0.5 * ((PCI_HVHA + PCI_HVLA) - (PCI_LVHA + PCI_LVLA))` with bounds `[-0.03, +0.03]` at `alpha = 0.005`, plus permutation test of `r(PCI, V)`. | Pass supports axis separation between `E` (`PCI`) and `V`. Significant valence-driven shift in `PCI` beyond `0.03` contradicts strict orthogonality. |
| Does a `C`-odd paired neural contrast recover signed valence while cancelling autonomic arousal? | **H3:** The paired `C`-odd frontal-asymmetry and late-positive-potential contrast `Delta_V = 0.5 * (S(+V, A) - S(-V, A))` differs strictly from zero (`p < 0.005`, `|d| >= 0.50`) while remaining invariant across high versus low arousal (`|Delta_V(HA) - Delta_V(LA)|` inside equivalence bound). | Same `N = 84` cohort with autonomic arousal matched within `10%` across `+V` and `-V` within each arousal stratum. | Two-sided within-subject sign-flip permutation test (`100,000` iterations, `alpha = 0.005`) on `Delta_V`, paired with residual regression controlling for SCR, HRV, and pupil diameter. | Pass corroborates the operational `Axiom E` signed valence readout. Null `Delta_V` (`p >= 0.005`) or collapse after autonomic control refutes the proposed neural `C`-odd correlate. |
| Does the `2 x 2` neural readout reject single-axis collapse onto arousal or `PCI`? | **H4:** The `2 x 2` sensitivity Jacobian mapping `(Arousal, Valence) -> (Y_autonomic, Y_valence)` has strictly nonzero determinant (`|det J| > 0`, `p < 0.005`), falsifying rank-1 arousal-only and `PCI`-only collapse models. | Same `N = 84` cohort with split-half cross-validation (`50/50` trial blocks per subject). | Out-of-fold linear readout fit estimating `det J`, evaluated against `100,000` within-subject condition-label permutations (`alpha = 0.005`). | Pass confirms two-dimensional affective identifiability. Failure (`det J` indistinguishable from zero) falsifies the separate-axis prediction and supports a one-dimensional arousal or integration model. |

## Experimental Protocol

### Participants and Eligibility

We will recruit `N = 84` right-handed, neurotypical adult volunteers aged `18-45` years (plus up to `12` replacement slots strictly bounded by pre-registered artifact exclusion rules to preserve `N = 84` evaluable datasets). Screening excludes history of seizures, metallic cranial implants, psychoactive medication within `30` days, sleep deprivation (`< 6` hours prior night), or color-vision deficits. Written informed consent will be obtained under institutional ethics review prior to enrollment.

### Factorial Stimulus Design and Arousal Matching

Each participant completes four counterbalanced blocks corresponding to the `2 x 2` factorial crossing of signed valence (`+V` pleasant versus `-V` unpleasant) and arousal (`HA` high arousal versus `LA` low arousal): `HVHA`, `HVLA`, `LVHA`, and `LVLA`. Stimuli are drawn from standardized audiovisual affective sets validated for independent valence and arousal ratings (following the DEAP and DREAMER four-quadrant calibration protocol). Within each arousal stratum (`HA` and `LA`), stimulus pairs for `+V` and `-V` are prospectively matched on normative arousal rating (`|A_+ - A_-| <= 0.3` on a `1-9` Self-Assessment Manikin scale), luminance, and acoustic RMS energy.

Autonomic arousal is continuously verified online and offline using three peripheral channels:

- **Skin Conductance Response (SCR):** palmar electrodermal activity sampled at `1000 Hz`, baseline-corrected per trial (`0.05-5.0 Hz` bandpass).
- **Heart-Rate Variability (HRV):** three-lead ECG R-R intervals computing RMSSD and instantaneous heart-rate change per block.
- **Pupil Diameter:** binocular infrared eye tracking at `250 Hz` under constant `120 lux` ambient illumination, measuring tonic pupil baseline and phasic dilation.

A block pair passes autonomic arousal matching if mean standardized composite autonomic arousal (`z_SCR + z_HRV_inv + z_pupil`) differs by less than `0.20 SD` between `+V` and `-V` inside the same arousal stratum. Any residual arousal imbalance enters the pre-registered nuisance covariate regression in `H3`.

### TMS-EEG Acquisition Parameters

- **EEG Recording:** `64`-channel TMS-compatible passive Ag/AgCl cap arranged in the extended `10-20` layout, DC-coupled amplifier, `5000 Hz` sampling rate, `0.01-1000 Hz` hardware anti-aliasing filter, electrode impedances kept strictly below `5 kOhm`, reference at FCz, ground at AFz.
- **TMS Delivery:** Biphasic figure-of-eight coil (`70 mm` wing diameter) positioned via MRI-guided optical neuronavigation over right premotor cortex (BA6, avoiding direct cranial muscle twitches) with coil handle oriented `45` degrees posterolaterally.
- **Stimulation Intensity:** Calibrated per participant to induce a cortical electric field of `110-120 V/m` at the cortical target (corresponding to approximately `100-110%` of resting motor threshold), verified to produce a reproducible early TMS-evoked potential exceeding `10 microV` peak-to-peak without auditory click contamination (continuous white-noise masking through insert earphones calibrated to attenuate coil clicks, plus foam layer between coil and cap).
- **Trial Counts:** `120` jittered TMS pulses (`0.4-0.6 Hz` random inter-pulse interval) delivered during each of the four affective blocks (`480` total TMS-EEG trials per participant), interleaved with `60` stimulus-locked non-TMS epochs per block (`240` non-TMS EEG trials) for clean affective ERP and frontal asymmetry extraction.

## Preprocessing and Feature Extraction Pipeline

All preprocessing parameters are locked prior to unblinding condition labels:

1. **TMS Pulse Removal:** Cut `-2 ms` to `+10 ms` around each TMS trigger, apply cubic spline interpolation across the excised pulse window, and downsample TMS-EEG epochs to `1000 Hz` after zero-phase low-pass filtering (`80 Hz`).
2. **Epoching and Bad-Channel Handling:** Segment TMS-EEG epochs from `-400 ms` to `+600 ms` relative to pulse onset and non-TMS affective epochs from `-200 ms` to `+1000 ms` relative to stimulus onset. Reject epochs exceeding `+/- 150 microV` on non-ocular channels. Interpolate up to `6` bad channels using spherical splines. Participants with fewer than `80` clean TMS trials in any cell or more than `10%` interpolated channels are excluded before unblinding.
3. **ICA Artifact Rejection:** Run two-stage FastICA on concatenated epochs using an automated blinded classifier: Stage 1 removes residual TMS decay and cranial muscle components (`< 20 ms` high-frequency spatial dipoles), and Stage 2 removes ocular blinks, saccades, and cardiac artifacts.
4. **Baseline Normalization:** Re-reference to common average and subtract pre-stimulus baseline (`-400 ms` to `-50 ms` for TMS-EEG and `-200 ms` to `0 ms` for affective epochs).
5. **PCI Extraction (`E`-Axis):** Perform cortical source reconstruction on individual structural MRI meshes (weighted minimum-norm estimate), threshold significant spatiotemporal activations (`0` to `+300 ms`) via non-parametric bootstrap against the `-400` to `-50 ms` baseline (`alpha_boot = 0.01`), construct the binary spatiotemporal matrix `SS(x, t)`, and compute Lempel-Ziv complexity normalized by source entropy following Casali et al. (2013) (`DOI: 10.1126/scitranslmed.3006294`).
6. **`C`-Odd Signed Valence Contrast (`V`-Axis):** Compute the pre-registered composite signed valence score `S_val` per cell from non-TMS epochs combining `z`-scored frontal alpha asymmetry (`ln(P_alpha,F4) - ln(P_alpha,F3)` in `8-13 Hz`) and centroparietal valence-signed late positive potential (`400-800 ms`). Form the `C`-odd paired contrast within each arousal stratum:
   `Delta_V = 0.25 * ((S_val(HVHA) - S_val(LVHA)) + (S_val(HVLA) - S_val(LVLA)))`
   and the orthogonal `C`-even arousal contrast:
   `Delta_A = 0.25 * ((S_val(HVHA) + S_val(LVHA)) - (S_val(HVLA) + S_val(LVLA)))`.

## Statistical Inference and Power Calibration

### Pre-Registered Permutation Test Specification

All primary confirmatory hypothesis tests use exact within-subject sign-flip or label permutation tests at strict two-sided `alpha = 0.005` (`100,000` deterministic permutations seeded by a public SHA-256 hash of the frozen raw dataset archive). For a subject-level paired contrast vector `x = (x_1, ..., x_N)`:

```text
Input: subject contrasts x[1..N], B = 100000 deterministic sign-flip vectors s_b in {-1, +1}^N
1. Compute observed Studentized statistic:
   t_obs = mean(x) / (sd(x) / sqrt(N))
2. For b = 1 .. B:
   y_b[i] = s_b[i] * x[i]
   t_b    = mean(y_b) / (sd(y_b) / sqrt(N))
3. Exact two-sided permutation p-value:
   p_perm = (1 + count(|t_b| >= |t_obs|)) / (B + 1)
4. Reject H0 iff p_perm < 0.005.
```

### Sample Size and Power Calibration (`alpha = 0.005`)

Exact paired finite-sample Student-t power bounds computed in `code/compute/frontiers/empirical-valence-p9-rust/` at two-sided `alpha = 0.005` establish required sample sizes across plausible effect sizes:

| Cohen's `d` | `alpha` | `N_min` (`90%` power) | `t_crit` (`df = N_90 - 1`) | `N_min` (`95%` power) | `t_crit` (`df = N_95 - 1`) | Chebyshev Ceiling `ceil(8/(alpha*d^2))` |
| --- | --- | --- | --- | --- | --- | --- |
| `0.40` | `0.005` | `109` | `2.8658` | `128` | `2.8569` | `10000` |
| `0.50` | `0.005` | `71` | `2.8987` | `84` | `2.8840` | `6400` |
| `0.60` | `0.005` | `51` | `2.9370` | `60` | `2.9164` | `4445` |
| `0.80` | `0.005` | `31` | `3.0298` | `35` | `3.0020` | `2500` |

We fix our primary confirmatory sample size at `N = 84` evaluable participants (`95%` power at `d = 0.50`, `alpha = 0.005`), with no optional peeking or adaptive sample-size expansion beyond the blinded artifact-replacement cap.

### Stopping Rules and Negative Controls

- **Hard Stopping Rule:** Data collection halts strictly when `84` artifact-passing participants complete all four blocks. Condition labels remain encrypted until preprocessing quality checks are locked and committed.
- **Sham-TMS Acoustic Control:** A subset of `24` participants completes an additional `40`-trial sham-coil block (coil tilted `90` degrees with matched acoustic click and scalp sensation) verifying that `PCI` reflects genuine transcranial cortical perturbation rather than auditory-evoked responses (`PCI_active - PCI_sham > 0.15`, `p < 0.005`).
- **Arousal-Only Null Control:** Within the neutral-valence high-arousal versus neutral-valence low-arousal calibration run (`20` trials per participant), `Delta_V` must remain statistically indistinguishable from zero (`|t| < 1.96`), confirming zero `C`-even arousal bleed into the `C`-odd estimator.

## Explicit Falsification Criteria for Axiom E

The empirical bridge proposed by Vibe Theory (`Axiom E`) is **strictly falsified** if any of the following pre-registered failure conditions occur in the locked `N = 84` dataset (provided `H1` quality checks pass):

1. **Valence Null Failure:** The `C`-odd paired valence contrast `Delta_V` fails to differ from zero at `p < 0.005` (`|d| < 0.25`) despite verified subjective SAM valence separation exceeding `3.0` points between `+V` and `-V` blocks.
2. **Arousal Confound Collapse:** The apparent `Delta_V` contrast loses statistical significance (`p >= 0.005`) or changes sign once autonomic arousal covariates (`SCR`, `HRV`, pupil diameter) are regressed out, demonstrating that the signal tracks `C`-even salience rather than `C`-odd valence.
3. **Rank-1 Jacobian Collapse (`H4` Failure):** The out-of-fold `2 x 2` readout Jacobian determinant `det J` fails to exceed its permutation null at `p < 0.005`, showing that cortical valence and arousal/integration readouts are collinear on a single axis.
4. **Systematic `PCI`-Valence Coupling (`H2` Failure):** Balanced `+V` versus `-V` valence shifts at matched arousal induce a reproducible `PCI` shift exceeding `0.05` (`p < 0.005`), contradicting axis independence between global integration (`E`) and signed valence (`V`).

If any falsification trigger fires, the authors commit to publishing the negative result verbatim and retiring the tested operational mapping for `Axiom E` without post-hoc redefinition of channels, time windows, or thresholds.
