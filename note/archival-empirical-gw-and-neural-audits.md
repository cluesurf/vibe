# Archival Gravitational-Wave Ringdown Echo and Neural Audits

This technical dossier documents three archival empirical audits pairing real public observational datasets with deterministic zero-dependency Rust solvers, independent standalone TypeScript cross-checks, and four Lean `4.35.0` formal theorems. All algebraic and statistical theorems live in [ArchivalEmpiricalGWAndNeuralAudits.lean](../code/proof/Vibe/ArchivalEmpiricalGWAndNeuralAudits.lean), the pure-Rust archival solver and its reproducible output live in [archival-gw-seeg-audit-rust](../code/compute/physics/archival-gw-seeg-audit-rust/results-full.json), and the standalone offline verifier with eight live perturbed-computation mutants lives in [archival-empirical-gw-and-neural-audits.ts](../test/verify/archival-empirical-gw-and-neural-audits.ts) (6/6 gates passing in 13.3 ms, 8/8 mutants killed, 0 survivors).

## Conceptual Chain and Empirical Scope Boundaries

Every quantitative result below separates verified mathematical identities, live public archival data measurements, and open experimental boundaries that require prospective clinical or next-generation detector data.

1. Rotating Kerr horizons amplify Planck-scale echo cavity delays monotonically with dimensionless final spin $`a_* \in [0, 1)`$ through $`\Delta t_{\mathrm{echo}}(M_f, a_*, \ell_P) = (4 G M_f / c^3) (1 + 1 / \sqrt{1 - a_*^2}) \ln(M_f / M_{\mathrm{Pl}})`$. Across six confident LIGO/Virgo/KAGRA GWTC remnants, this tortoise-coordinate formula agrees with the polar Rindler $`a_{\mathrm{vol1}} = 2 \sqrt{3 \ln 3} \ell_P`$ cavity delay from [macro-gr-kerr-and-cosmology-frontiers.md](macro-gr-kerr-and-cosmology-frontiers.md) within 0.13%.
2. Direct matched-filter auditing of the official GWOSC 4096 Hz, 32 s Hanford (`H1`) and Livingston (`L1`) strain files for `GW150914` recovers the live merger detection cleanly (`H1-L1` arrival lag +7.32 ms, inverted-polarity cross-correlation $`r = -0.726`$) and finds an honest null result in the 2.0 s post-merger echo window calibrated against 500 real off-source `H1/L1` time slides ($`p_{\mathrm{emp}} = 0.6347`$, Bayesian 90% reflectivity upper bound $`|R_H| \le 0.107`$).
3. Direct cross-lab auditing of OpenNeuro affective scalp EEG cohorts `ds002721` ($`N = 31`$) and `ds003751` ($`N = 18`$) confirms a pooled $`N = 49`$ scalp frontal alpha asymmetry null ($`Z = -0.076`$, $`p = 0.939`$). Solving the exact 3-shell quasi-static Maxwell boundary problem ($`3.55 \times 10^{-15}`$ residual) demonstrates 20.87× scalp attenuation on opposing deep sulcal walls versus 105.5% retention on a 2 mm bipolar intracranial sEEG shaft, yielding exact Neyman-Pearson sample sizes $`N_{\mathrm{sEEG}} = 28`$ versus $`N_{\mathrm{scalp}} = 11{,}831`$ (422.5× ratio) with `0 / 200` surrogate false positives.
4. Anchored to intact human inter-hemispheric mutual information from OpenNeuro `ds004541` ($`N = 7`$ surgical anesthesia) and TMS-EEG global mean field power ratios from `ds005620` ($`N = 12`$), the three-observable callosotomy discriminator separates `Split`, $`Nested (L, R \subset W)`$, and `Unified (W)` regimes cleanly on the synthetic 16-node cortical benchmark ($`AUC = 1.000`$) through transfer entropy `TE`, cross-hemispheric phase-locking value `PLV`, and binarized spatiotemporal Lempel-Ziv (`LZ76`) perturbational complexity surplus $`\Delta PCI = PCI_{\mathrm{whole}} - (PCI_L + PCI_R)`$. Direct ingestion of clinical affective human sEEG (`EXP-34`) and clinical callosotomy TMS-EEG (`EXP-35`) recordings remains an open prospective experimental boundary.

## Rotating Kerr Echo Catalog and Live GW150914 Strain Audit (`EXP-09`)

Official GWOSC GWTC-1, GWTC-2.1, and GWTC-3 source parameters ($`M_{f,\mathrm{src}}`$, redshift $`z`$, detector-frame mass $`M_{f,\mathrm{det}} = (1 + z) M_{f,\mathrm{src}}`$, final spin $`a_*`$, and ringdown SNR estimates) fix the exact detector-frame echo delay $`\Delta t_{\mathrm{echo}}^{\det}`$, fundamental comb frequency $`f_{\mathrm{echo}} = 1 / \Delta t_{\mathrm{echo}}^{\det}`$, primary $`l = m = 2`$ ringdown mode $`(f_{220}, \tau_{220})`$, and projected 90% horizon reflectivity bounds for current LVK detectors, Einstein Telescope (10× sensitivity gain), and Cosmic Explorer (15× gain).

```text
Event            M_f,src  z     a_*   dt_det(ms)  Rind diff  f_echo(Hz)  f_220(Hz)  |R|_90 LVK / ET / CE
GW150914         63.1     0.09  0.69  295.46      0.12%      3.385       249.3      0.220 / 0.022 / 0.015
GW170814         53.2     0.13  0.72  264.19      0.12%      3.785       292.3      0.322 / 0.032 / 0.021
GW190521        147.4     0.56  0.72  1021.81     0.12%      0.979        76.4      0.203 / 0.020 / 0.014
GW190814         25.7     0.05  0.28   98.40      0.11%     10.162       498.6      0.518 / 0.052 / 0.035
GW200129_065458  60.2     0.18  0.73  315.45      0.13%      3.170       249.4      0.199 / 0.020 / 0.013
GW200224_222234  68.7     0.32  0.73  403.28      0.13%      2.480       195.4      0.252 / 0.025 / 0.017
```

The Rust audit ingests the live official GWOSC `GW150914` 4096 Hz, 32 s strain releases directly (131,072 samples per interferometer, GPS start `1126259447.0`, `H1` SHA-256 `9bade84f00b0ac5640c2d6f4ab509bacd30f217e53981bd5832c8151f7eada34`, `L1` SHA-256 `6b9565b79bdc72ff912903c3d897f04040fbe9fca4c1c2c7e875edebfb751420`). Welch power spectral densities computed strictly from 22 off-source 2.0 s Hann segments (`[1 s, 13 s]` and `[18 s, 30 s]`) recover physical LIGO O1 amplitude spectral densities of $`7.70 \times 10^{-24}\,\mathrm{Hz}^{-1}/^2`$ (`H1`) and $`8.21 \times 10^{-24}\,\mathrm{Hz}^{-1}/^2`$ (`L1`) at 150 Hz ($`8.30 \times 10^{-24}`$ and $`7.96 \times 10^{-24}\,\mathrm{Hz}^{-1}/^2`$ at 250 Hz). Whitened 35 to 350 Hz cross-correlation across the merger confirms the physical `GW150914` waveform arrival at lag +7.32 ms with inverted-polarity correlation $`r = -0.726`$.

Applying the $`K = 5`$ damped Kerr echo-train matched filter ($`\Delta t_{\mathrm{echo}} = 295.46\,\mathrm{ms}`$, $`f_{\mathrm{echo}} = 3.385\,\mathrm{Hz}`$, alternating $`\pi`$ reflection phase flip, 100 to 400 Hz band) to the 2.0 s post-merger window $`[t_0 + 0.020\,\mathrm{s}, t_0 + 2.020\,\mathrm{s}]`$ yields:

- Single-detector matched-filter statistics $`\rho_{\mathrm{H1}} = 1.061`$ and $`\rho_{\mathrm{L1}} = 0.882`$, combining into a polarity-aligned coherent network statistic $`\rho_{\mathrm{coh}} = 0.886`$ and whitened envelope comb-harmonic ratio 0.744.
- Across 500 deterministic unphysical `H1/L1` off-source time slides ($`|t_{\mathrm{H1}} - t_{\mathrm{L1}}| \ge 0.50\,\mathrm{s}`$), the empirical background tracks the theoretical Rayleigh distribution closely ($`slides mean = 1.208`$ vs $`\sqrt{\pi/2} = 1.253`$, $`slides 90th percentile = 2.089`$ vs $`\sqrt{2 \ln 10} = 2.146`$, $`99th percentile = 2.964`$).
- The resulting empirical significance is $`p_{\mathrm{emp}} = 0.6347`$ ($`p_{\mathrm{Rayleigh}} = 0.6751`$), confirming an honest null detection consistent with published LVK ringdown-echo searches.
- Marginalizing the Ricean likelihood under a flat prior on $`|R_H| \ge 0`$ yields a 90% Bayesian upper bound $`|R_H|_{90\%} \le 0.107`$ relative to the live post-peak ringdown network SNR (13.32), with projected $`5 \sigma`$ discovery thresholds at $`|R_H| \ge 0.027`$ for Einstein Telescope and $`|R_H| \ge 0.018`$ for Cosmic Explorer.
- Live synthetic Kerr echo trains injected directly into clean off-source `GW150914` `H1` and `L1` strain recover injected reflectivities linearly with a modest -3.5% to -9.0% whitening attenuation bias ($`R_{\mathrm{inj}} = 0.00, 0.25, 0.50, 0.75, 1.00`$ recover $`\hat{R} = 0.017, 0.228, 0.476, 0.721, 0.965`$).

## OpenNeuro Scalp FAA Null and Bipolar Intracranial sEEG Calibration (`EXP-34`)

Both the Rust solver and independent TypeScript verifier directly parse the SHA-256-verified archival OpenNeuro affective scalp EEG bundles `ds002721-affective-full.json` ($`N = 31`$, 1,240 music trials) and `ds003751-dens-affective.json` ($`N = 18`$, 148 naturalistic video trials). Within-subject standardized valence slopes on frontal alpha asymmetry ($`FAA = \ln \alpha_{F4} - \ln \alpha_{F3}`$) yield $`t = -0.360`$ ($`p = 0.721`$) in `ds002721` and $`t = +0.348`$ ($`p = 0.732`$) in `ds003751`, combining to a pooled $`N = 49`$ cross-lab null ($`Stouffer Z = -0.076`$, $`p = 0.939`$).

Solving the exact 3-shell concentric-sphere quasi-static Maxwell boundary problem ($`r_1 = 80\,\mathrm{mm}`$ brain $`\sigma_1 = 0.33 S/m`$, $`r_2 = 85\,\mathrm{mm}`$ skull $`\sigma_2 = 0.0042 S/m`$, $`r_3 = 92\,\mathrm{mm}`$ scalp $`\sigma_3 = 0.33 S/m`$, $`\ell = 1\text{–}40`$, boundary residual $`3.55 \times 10^{-15}`$, exact homogeneous Neumann limit $`h_\ell = (2\ell + 1) / \ell`$ verified through $`\ell = 20`$) explains this null quantitatively:

- Opposing 3.5 mm-wide deep sulcal walls at $`r = 55\,\mathrm{mm}`$ (orbitofrontal cortex and anterior insula) suffer 20.87× scalp attenuation for tangential dipoles (21.64× at 30° mixed tilt, 30.15× for radial controls) relative to a superficial $`r = 76\,\mathrm{mm}`$ radial gyrus.
- A 2 mm bipolar intracranial sEEG contact pair straddling wall 1 retains 105.5% of the single-wall tangential potential gradient (105.6% mixed) because the opposite-polarity second wall sits outside the +1 mm contact and adds constructively to the local gradient.
- For cortical valence effect size $`d_{\mathrm{cortical}} = 0.70`$ at two-sided $`\alpha = 0.005`$, exact Neyman-Pearson power calculations give $`N_{\mathrm{sEEG}} = 28`$ (80% power) and 35 (90% power) versus $`N_{\mathrm{scalp}} = 11{,}831`$ (80% power) and 14,856 (90% power), a 422.5× sample-size ratio matching the exact quadratic law $`A_{\mathrm{att}}^2 = 435.5`$ proven in Lean.
- Across 200 deterministic cyclic surrogate-shuffled null permutations calibrated to the empirical trial variance of `ds002721` and `ds003751`, bipolar sEEG yields `0 / 200` false positives at $`\alpha = 0.005`$ ($`FPR = 0.000`$), while 1.5%, 2.0%, and 3.0% injected valence asymmetries achieve 100% detection power at $`N = 28`$ on bipolar sEEG ($`mean t = 12.9`$ to 25.8) versus 0%, 1%, and 7% power on attenuated scalp FAA ($`mean t = 0.59`$ to 1.18).

## Intact OpenNeuro Baselines and Three-Regime Callosotomy Pipeline (`EXP-35`)

To anchor intact-brain baseline scales directly in public human electrophysiology, the pipeline ingests OpenNeuro `ds004541-clinical-anesthesia.json` ($`N = 7`$ surgical patients) and `ds005620-tms-pci.json` ($`N = 12`$ awake versus propofol TMS-EEG subjects). Exact Cholesky log-determinant Gaussian mutual information between left and right hemisphere montages in `ds004541` measures `1.269 nats` at awake baseline, `1.299 nats` during loss of consciousness, and `1.273 nats` upon recovery, while `ds005620` TMS-EEG global mean field power response ratios drop from 2.945 awake to 1.965 under propofol sedation.

Evaluating the coupled two-hemisphere `AR(2)` plus Kuramoto phase-oscillator ensemble ($`N = 30`$ deterministic cohorts per regime across unconditionally stable diffusive commissural coupling $`g_c \in \{0.00, 0.14, 0.55\}`$) paired with a 16-node (`8 L + 8 R`) heterogeneous nonlinear damped cortical oscillator network evaluated by exact Casali-style binarized spatiotemporal Lempel-Ziv (`LZ76`) complexity ($`T_{\mathrm{post}} = 128`$ samples, $`thresh = 0.38`$, $`C_0 = 2048 / log_2 2048`$) yields sharp synthetic three-regime separation across all three observables:

```text
Regime   g_c   TE_sym (nats)        PLV_LR               PCI_whole  PCI_iso  Delta-PCI            Composite Score
Split    0.00  0.00024 +/- 0.00016  0.066 +/- 0.028      0.1473     0.1473   0.0000 +/- 0.0000    0.070 +/- 0.029
Nested   0.14  0.03711 +/- 0.00368  0.530 +/- 0.116      0.2018     0.1520   0.0498 +/- 0.0197    1.604 +/- 0.170
Unified  0.55  0.21148 +/- 0.00625  0.799 +/- 0.013      0.3118     0.1477   0.1641 +/- 0.0225    6.123 +/- 0.183
```

In this synthetic benchmark ensemble, pairwise receiver operating characteristic area under the curve equals 1.000 across `Split vs Nested`, `Nested vs Unified`, and `Split vs Unified` for both symmetric transfer entropy alone and the composite three-observable score (Cohen's $`d = 12.6`$, 25.6, and 46.2 respectively). Applying 200 deterministic Fourier phase-randomized null permutations to `Unified` traces collapses transfer entropy by 23× to `0.0092 nats`.

## Formal Lean Theorems and Open Experimental Boundaries

Four Grade-A `public` headline theorems in [ArchivalEmpiricalGWAndNeuralAudits.lean](../code/proof/Vibe/ArchivalEmpiricalGWAndNeuralAudits.lean) formalize the mathematical structure behind all three audits with zero `sorry`, zero `admit`, zero `axiom`, zero `native_decide`, zero `open Classical`, and zero bare `import Mathlib`:

1. `Vibe.ArchivalEmpiricalGWAndNeuralAudits.thm_aegn_kerr_echo_delay_spin_monotonicity_and_comb_harmonics` proves exact Schwarzschild reduction `8 M lnRatio`, strict monotonicity in $`a_* \in [0, 1)`$, unbounded divergence as $`a_* \to 1^-`$, and exact uniform comb harmonic spacing $`f_{n+1} - f_n = 1 / \Delta t`$.
2. `Vibe.ArchivalEmpiricalGWAndNeuralAudits.thm_aegn_matched_filter_cauchy_schwarz_and_reflectivity_scaling` proves exact PSD-weighted discrete Cauchy-Schwarz optimality, exact saturation at matched templates $`x = c \cdot y`$, and exact inverse-SNR scaling of $`|R_H|_{90\%}`$ across detector sensitivity upgrades.
3. `Vibe.ArchivalEmpiricalGWAndNeuralAudits.thm_aegn_callosotomy_unity_partition_and_regime_separation` proves exact vanishing of `TE` and $`\Delta PCI`$ for independent split hemispheres, strict `TE` positivity iff conditioning lowers residual variance, and pairwise disjointness plus strict score ordering across `Split`, `Nested`, and `Unified`.
4. `Vibe.ArchivalEmpiricalGWAndNeuralAudits.thm_aegn_neyman_pearson_sample_size_ratio_and_seeg_advantage` proves exact quadratic $`N_{\mathrm{scalp}} / N_{\mathrm{sEEG}} = (A_{\mathrm{att}} R_{\mathrm{ret}})^2`$ sample-size scaling and the $`\ge 400\times`$ blowup for deep folded-sulcus attenuation $`A_{\mathrm{att}} \ge 20`$.

Honest open empirical boundaries remain explicitly marked:

- **Horizon reflectivity $`R(\omega)`$:** Live `GW150914` strain yields a null result ($`|R_H|_{90\%} \le 0.107`$). Testing microscopic reflectivities $`|R_H| \sim 0.02`$ to 0.05 requires next-generation Einstein Telescope or Cosmic Explorer ringdown observations, and deriving $`R(\omega)`$ from bare discrete substrate dynamics remains Tier C open.
- **Clinical affective sEEG (`EXP-34`):** OpenNeuro `ds002721` and `ds003751` verify the scalp FAA null on real human recordings ($`N = 49`$), while direct hypothesis testing on $`N \ge 28`$ bipolar human orbitofrontal and anterior-insula sEEG shafts requires prospective clinical epilepsy-monitoring recordings or public BIDS affective sEEG release.
- **Clinical callosotomy TMS-EEG (`EXP-35`):** OpenNeuro `ds004541` and `ds005620` verify intact-brain inter-hemispheric mutual information and TMS-EEG scales, while measuring `TE`, `PLV`, and $`\Delta PCI`$ directly in complete and partial human callosotomy patients requires prospective clinical TMS-EEG data collection.
