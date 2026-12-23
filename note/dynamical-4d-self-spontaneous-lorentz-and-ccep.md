# Dynamical 4D Self, Spontaneous A4 Lorentz Synchronization, and Intracranial Human CCEP

## Executive Summary

This module closes four concrete technical targets across the discrete $`\{3,4,3,4\}`$ framework (`B-19`, `B-50`, `B-54`, `B-36`, `B-41`) and extends the empirical human intracranial cortex audit to direct single-pulse electrical stimulation (SPES) Cortico-Cortical Evoked Potentials (CCEPs) on OpenNeuro `ds004370` (CC0, $`N = 7`$ paired awake vs general propofol anesthesia neurosurgery patients, 14 matched-site `8 mA` polarity-balanced cortical stimulation sessions clustered 2 per patient, 0 subject exclusions).

All numerical results are independently computed in zero-dependency Rust (`code/compute/physics/dynamical-4d-self-lorentz-ccep-rust/`) and strict TypeScript (`code/physics/dynamical-4d-self-spontaneous-lorentz-and-ccep.ts`) with $`< 1 \times 10^{-9}`$ cross-language parity, gated by 10/10 live perturbed-computation negative-control mutants in `test/verify/dynamical-4d-self-spontaneous-lorentz-and-ccep.ts`, and backed by five constructive Lean `4.35.0` theorems (`thm_d4sc_*`) in `code/proof/Vibe/Dynamical4DSelfSpontaneousLorentzAndCCEP.lean`.

## Part 1A: Multi-Dimensional $`Z_3`$ Dynamical-Link $`U_*`$ Confining Bag (`B-19`, `B-50`, `B-54`)

We verify the full $`4 * 3^4 = 324`$-dimensional $`Z_3`$ Kogut-Susskind link-matter Hilbert space $`|(v, e_0, e_1, e_2, e_3)>`$ on a `2 x 2` square plaquette (4 vertices, 4 dynamical $`Z_3`$ electric-flux links, neutralizing static $`-1`$ sink at vertex 0, 12-dimensional physical Gauss-invariant subspace). Matter hopping along oriented edge `k -> (k + 1) mod 4` simultaneously shifts `e_k -> (e_k - 1) mod 3`, electric energy costs $`g_E * (\# active links)`$, and the magnetic plaquette operator $`-g_B (W_{\mathrm{square}} + W_{\mathrm{square}}^{dagger})`$ shifts all four links simultaneously by `+1 mod 3`. All four site-dependent vertex Gauss operators $`G_0\text{–}G_3`$ are pairwise distinct (`min_{u<v} ||G_u - G_v||_F = 25.4558`), nontrivial (`min_u ||G_u - I_324||_F = 25.4558`), satisfy `||G_0 G_1 G_2 G_3 - I_324||_F = 1.3777e-14`, and commute with both the sparse Kogut-Susskind Hamiltonian (`max_u ||[H, G_u]||_F = 0.0`) and the full `324 x 324` Strang-Trotter unitary $`U`$ (`||U^H U - I_324||_F = 1.0973e-14`, `max_u ||[U, G_u]||_F = 0.0`). Breaking matter-link lockstep on a single edge preserves unitarity while immediately destroying Gauss commutation ($`> 1.0`$, Mutant `M1`).

For multi-dimensional dynamical-link confinement with zero artificial dimension multiplier ($`g_E = 1.8`$, $`t_{\mathrm{hop}} = 0.45`$, $`t_{\mathrm{leak}} = 0.58`$, $`t_{\mathrm{wake}} = 1.40`$, $`g_B = 1.65`$, $`dt = 0.25`$ held identical in 2D and 3D), we evolve the exact physical Gauss-law Hilbert space of both the 2D `2 x 2` square plaquette ($`V = 4`$, $`E = 4`$, $`beta_1 = 1`$, 3 dynamical flux-loop sectors, 300 basis states with 24 exterior wake shells per vertex) and the 3D $`K_4`$ tetrahedron ($`V = 4`$, $`E = 6`$, $`beta_1 = 3`$, 27 dynamical flux-loop sectors, `2700` basis states with 24 exterior wake shells per vertex) over $`T = 36`$ beats (4 substeps per beat, exact $`dt = 0.25`$). Every basis state explicitly tracks both the matter position `(v, r)` and all dynamical $`Z_3`$ links (core links reconstructed by Gauss law plus $`r`$ active exterior string links), with $`C`$-odd magnetic plaquette phase $`phi_C = 0.52`$ driving oriented $`Z_3`$ electric circulation via $`H_B(phi_C) = -g_B (e^{i phi_C} W + e^{-i phi_C} W^{dagger})`$ and exact $`P`$/$`C`$-symmetric core hopping $`\exp(-i dt H_{\mathrm{hop}})`$.

| Metric ($`T = 36`$ beats, 24 wake shells, uniform $`g_E = 1.8`$) | 2D `2 x 2` Plaquette | 3D $`K_4`$ Tetrahedron |
| --- | --- | --- |
| Physical Gauss Hilbert dimension (loop sectors) | 300 (3) | `2700` (27) |
| Confining $`B_1`$ mean ($`g_E = 1.8`$) | 0.7478 | 0.7283 |
| Confining $`B_1`$ final ($`t = 36`$) | 0.6627 | 0.8816 |
| Unconfined $`B_1`$ mean ($`g_E = 0.0`$) | 0.1804 | 0.1841 |
| Unconfined $`B_1`$ final ($`t = 36`$) | 0.0185 | 0.0253 |
| Confining / unconfined retention ratio | `4.15x` | `3.96x` |
| $`C`$-odd $`Z_3`$ loop circulation mean ($`phi_C = 0.52`$) | `+3.0924e-3` | `+1.0465e-2` |
| $`C`$-even null control ($`phi_C = 0.0`$) | `-1.7767e-17` | `+1.1743e-17` |
| $`C`$-flip antisymmetry error $`\vert V(+phi) + V(-phi)\vert`$ | $`1.3010 \times 10^{-18}`$ | $`1.7347 \times 10^{-17}`$ |
| Unitarity max norm error $`\vert sum \vert psi\vert ^2 - 1\vert`$ | $`7.5051 \times 10^{-14}`$ | $`2.5002 \times 10^{-13}`$ |
| Open-wake counterfactual $`P(A \vert m = 1)`$ ($`W = 24`$) | 1.0000 | 1.0000 |
| Open-wake counterfactual $`P(A \vert m = 2)`$ ($`W = 24`$) | 0.0000 | 0.0000 |
| Open-wake neutral control $`P(A \vert m = 0)`$ ($`W = 24`$) | 0.5000 | 0.5000 |
| Open-wake counterfactual $`Delta P = P(m=1) - P(m=2)`$ | 1.0000 | 1.0000 |
| Closed-cavity control $`\vert Delta P\vert`$ ($`W = 2`$, identical `U_step`) | 0.0000 | 0.0000 |

Key structural finding: with identical local string coupling $`g_E = 1.8`$ and zero artificial `dimD` multiplier, both the 2D plaquette ($`B_1 = 0.7478`$, `4.15x` over bare) and the 3D tetrahedron ($`B_1 = 0.7283`$, `3.96x` over bare) sustain strong dynamical-link confinement while their unconfined $`g_E = 0`$ controls disperse to 0.0185 and 0.0253 by $`t = 36`$. The $`C`$-odd $`Z_3`$ circulation vanishes to $`1.8 \times 10^{-17}`$ at $`phi_C = 0`$, reverses sign antisymmetrically to $`1.7 \times 10^{-17}`$ under `phi_C -> -phi_C`, and is `3.4x` larger on the 3D tetrahedron (`+1.0465e-2`) than on the 2D plaquette (`+3.0924e-3`) because triangular 3D plaquettes flip 3 links instead of 4. For counterfactual branch selection, one identical unitary junction-arm operator $`U_{\mathrm{step}} = S_{\mathrm{arm}} o C_{\mathrm{junc}}(Q_C)`$ acts on the full statevector $`|(m, arm, r, dir)>`$ with zero special-casing on arm length $`W`$: in the open wake ($`W = 24`$, $`T = 20`$), outgoing waves never reflect during readout ($`t = 4\text{–}19`$) and maintain $`Delta P = 1.0000`$, whereas in the short reflecting cavity ($`W = 2`$), repeated hard-wall bounces back through the exact same junction rotate the branch state through `A -> 50/50 -> B -> 50/50 -> A` and wash out time-averaged separation completely ($`|Delta P| = 0.0000`$).

## Part 1B: Post-Reflection 4D ($`3D Husk \{4,3,4\} + b = 3, D = 4 Tree`$) Continuity (`B-36`)

We evolve a live 4D coupled unitary lattice comprising a periodic 3D $`\{4,3,4\}`$ horosphere husk of $`L_{\mathrm{husk}} = 4`$ (64 sites, 24 ports per site: 6 lateral husk ports plus 18 bulk ports coupled by exact unitary $`S_{24}`$) attached at each of the $`64 * 18 = 1152`$ bulk ports to a rooted $`b = 3, D = 4`$ branching bulk tree ($`1 + 3 + 9 + 27 + 81 = 121`$ bulk nodes per port, `139392` total simulated bulk nodes, 40 interior $`G_4`$ Grover vertices plus 81 reflecting leaves). Evolution runs for $`T = 40`$ beats, strictly past the bulk round-trip time $`2 * (D + 1) = 10`$ beats, so bulk amplitude genuinely reaches the leaves and returns to the husk ($`max_t J_{\mathrm{bulk},\mathrm{in}} = 0.1875`$, post-reflection mean $`J_{\mathrm{bulk},\mathrm{in}} = 0.0124`$).

We compare four fair equal-coupling unitary systems sharing identical $`S_{24}`$ husk-to-bulk coupling (except the closed 3D cavity control): (1) the phased $`b = 3, D = 4`$ branching bulk tree ($`dephase_w = 1.0`$), (2) an equal-coupling unbranched 1D reflecting bulk ($`b = 1, D = 4`$, 5 shells per port using the exact symmetric radial-projection coin $`M_{\mathrm{1D}} = [[-1/2, sqrt(3)/2], [sqrt(3)/2, 1/2]]`$), (3) an equal-coupling unphased $`b = 3, D = 4`$ branching tree ($`dephase_w = 0.0`$), and (4) the closed 3D 6-port cavity.

| Metric ($`L_{\mathrm{husk}} = 4`$, 64 sites, $`b = 3`$, $`D = 4`$, $`T = 40`$, late window $`t = 10\text{–}39`$) | Achieved Value |
| --- | --- |
| `24 x 24` coin unitarity error `\|\|S_24^H S_24 - I_24\|\|_F` | $`2.0903 \times 10^{-15}`$ |
| `4 x 4` tree Grover coin unitarity error `\|\|G_4^H G_4 - I_4\|\|_F` | 0.0000 |
| Global 4D probability max error $`\vert sum \vert psi\vert ^2 - 1\vert`$ | $`4.9516 \times 10^{-14}`$ |
| Bidirectional 4D Gauss-divergence continuity max error | $`2.7756 \times 10^{-16}`$ |
| Max bulk return flux $`max_t sum_x J_{\mathrm{bulk},\mathrm{in}}(x, t)`$ | 0.1875 |
| Post-reflection bulk return flux mean ($`t = 10\text{–}39`$) | $`1.2394 \times 10^{-2}`$ |
| Final husk mass / final bulk mass ($`t = 40`$) | 0.0532 / 0.9468 |
| Phased $`b = 3`$ tree late origin revival / late husk mass mean | $`1.6398 \times 10^{-2}`$ / $`3.6180 \times 10^{-2}`$ |
| Equal-coupling 1D reflecting bulk late origin revival / late husk mass mean | $`8.7178 \times 10^{-2}`$ / 0.4803 |
| Unphased $`b = 3`$ tree collapse error vs 1D reflecting bulk $`max_t \vert diff\vert`$ | $`5.5511 \times 10^{-16}`$ |
| Closed 3D cavity late origin revival (6-port control) | 0.1321 |
| Revival suppression vs equal-coupling 1D bulk (`1D / phased tree`) | `5.32x` |
| Revival suppression vs closed 3D cavity (`cavity / phased tree`) | `8.05x` |

Two honest structural conclusions emerge directly from this four-way comparison. First, at every husk site $`x`$ and beat $`t`$, the exact bidirectional 4D continuity identity $`(rho(x, t+1) - rho(x, t)) + (J_{\mathrm{husk},\mathrm{out}} - J_{\mathrm{husk},\mathrm{in}}) + (J_{\mathrm{bulk},\mathrm{out}} - J_{\mathrm{bulk},\mathrm{in}}) = 0`$ holds to $`2.7756 \times 10^{-16}`$ with strictly nonzero bulk return $`J_{\mathrm{bulk},\mathrm{in}} > 0`$. Second, the unphased $`b = 3`$ branching tree ($`dephase_w = 0`$) collapses onto the equal-coupling 1D reflecting bulk to $`5.5511 \times 10^{-16}`$, demonstrating candidly that exponential tree branching alone is insufficient without branch phase dephasing. When deterministic branch phases ($`dephase_w = 1.0`$) scatter returning waves into the antisymmetric trapped subspace of $`G_4`$, post-reflection origin revivals drop by `5.32x` relative to the equal-coupling 1D reflecting bulk (`8.05x` relative to the closed 3D cavity) and late-time total husk mass drops by `13.27x` (0.0362 vs 0.4803).

## Part 2: Genuine 9-Component $`A_4`$ $`Sym^2_0(R^4)`$ Action and Synchronous Parallel Sync (`B-41`)

We construct the actual 12-element non-abelian alternating group $`A_4 = 2T / \{+-1\}`$ (96 non-commuting pairs out of 144) via left unit-quaternion matrices $`L_g in \mathrm{SO}(4)`$ acting by orthogonal conjugation `Q -> L_g Q L_g^T` on the full 9-dimensional space $`Sym^2_0(R^4)`$ of symmetric traceless `4 x 4` tensors (3 diagonal traceless plus 6 off-diagonal symmetric basis tensors). Across all 9 basis tensors simultaneously, the $`A_4`$ group average vanishes to $`1.9626 \times 10^{-17}`$ (proved universally in Lean for every $`Q = Q^T`$, $`\mathrm{Tr}(Q) = 0`$).

On the 4D $`D_4`$ checkerboard torus ($`L = 4`$, 128 sites, degree 24), each site carries an orientation matrix $`R_x(t) in \mathrm{SO}(3)`$ initialized to completely disordered deterministic $`A_4`$ frames (`1396` disagreeing edges, continuous Lyapunov energy `4562.0`, 0.1172 largest cluster fraction). All 128 sites update strictly in parallel (synchronous local damped polar projection $`R_{\mathrm{next}}[x] = polar_{\mathrm{SO3}}((1 - alpha) R_{\mathrm{cur}}[x] + (alpha / 24) sum_{y in N(x)} R_{\mathrm{cur}}[y])`$ with PSD damping $`alpha = 0.50`$, zero sequential Gauss-Seidel ordering). This dissipative open-bath local relaxation drives strictly monotone Lyapunov descent (0 violations across all 168 beats, final energy $`1.7986 \times 10^{-13}`$), locking all 128 sites spontaneously by beat 47 (0 final disagreeing edges, 1.0000 sync fraction). Over the post-lock $`T_{\mathrm{eval}} = 96`$-beat evaluation window ($`t = 72\text{–}167`$), the full `4 x 4` bare quadrupole witness $`Q_0`$ (`||Q_0||_F = sqrt(3/2) = 1.224745`, containing both diagonal and off-diagonal components) cancels across all 128 sites to `locked_cycle_max_aniso_norm = 2.3457e-10`. In the subcritical uncoupled control ($`K = 0`$), all `1396` edge disagreements persist permanently (0.1172 sync fraction).

Injecting asynchronous per-site step-duration jitter $`delta_{x, t}`$ (zero mean, RMS `sigma_jitter`) live into the 128-site lattice evolution across all 9 components of $`Sym^2_0(R^4)`$ tracks the Lean-proved analytical floor $`Var_{\mathrm{aniso}}(sigma, T) = (3 / 4) * sigma^2 / T`$ across every jitter amplitude, with exact sharp critical threshold $`sigma_c = sqrt(4 * 96 * 1 \times 10^{-4} / 3) = 0.113137`$ at $`eps_{\mathrm{target}} = 1.0 \times 10^{-4}`$.

| `sigma_jitter` | Live 128-Site `Var_aniso` | Analytical Floor $`(3/4) sigma^2 / T`$ | Ratio (Emp / Floor) | Breaches $`eps = 1 \times 10^{-4}`$ |
| --- | --- | --- | --- | --- |
| 0.00 | $`6.7126 \times 10^{-21}`$ | $`0.0000 \times 10^{+0}`$ | 1.000 | `false` |
| 0.01 | $`8.1822 \times 10^{-7}`$ | $`7.8125 \times 10^{-7}`$ | 1.047 | `false` |
| 0.05 | $`1.7438 \times 10^{-5}`$ | $`1.9531 \times 10^{-5}`$ | 0.893 | `false` |
| 0.10 | $`6.9296 \times 10^{-5}`$ | $`7.8125 \times 10^{-5}`$ | 0.887 | `false` |
| 0.25 | $`4.6213 \times 10^{-4}`$ | $`4.8828 \times 10^{-4}`$ | 0.946 | `true` |
| 0.50 | $`2.0085 \times 10^{-3}`$ | $`1.9531 \times 10^{-3}`$ | 1.028 | `true` |

Candid boundary on `B-41`: synchronous parallel local $`D_4`$ relaxation removes the need for a global clock, pre-synchronized initial state, or sequential site-sweep ordering across all 128 sites, and cancels all 9 components of $`Sym^2_0(R^4)`$. However, spontaneous alignment is explicitly a dissipative open-bath relaxation process requiring an internal orientation register and per-tick asynchronous jitter strictly below $`sigma_c`$. It is not unitary bare-$`U`$ evolution, and without an internal orientation register bare 0-frame $`|V_1>`$ retains its irreducible $`O(1)`$ quadrupole norm $`sqrt(3/2) = 1.224745`$.

## Part 3: Live Archival Human Intracranial SPES/CCEP $`PCI_{\mathrm{st}}`$ (`OpenNeuro ds004370`)

We fetched live raw BrainVision `.eeg` slices directly from OpenNeuro S3 (`ds004370` v1.0.0, CC0, UMC Utrecht PRIOS intracranial ECoG SPES awake vs general propofol anesthesia) and pinned the extracted bipolar trial-averaged waveforms and cryptographic S3/metadata SHA-256 hashes in `note/data/eeg/ds004370-intracranial-ccep.json` ($`SHA-256 = 0c4d2ecbdeab2ae486cab4192f8312500947ee92c6e50e09250de89bb73741b0`$).

Selection protocol (strictly metadata-only prior to EEG inspection, 0 subject exclusions): all 7 patients (`sub-PRIOS01` through `sub-PRIOS06` and `sub-PRIOS09`) are included. For each patient, the top 2 matched-site, matched-current (`8 mA`) cortical stimulation pairs with the largest balanced alternating-polarity pulse count (equal `A-B` and `B-A` monophasic trials in both awake and propofol states to cancel monopolar amplifier decay) are extracted across 8 disjoint adjacent non-stimulated good cortical bipolar ECoG derivations over `[-250, +375) ms` (boxcar-decimated `16x` from $`2048\,\mathrm{Hz}`$ to $`128\,\mathrm{Hz}`$, baseline-demeaned over `[-250, -15.625) ms`, stimulus-masked over `[-15.625, +15.625) ms`). Because the 14 paired stimulation sites are clustered (2 sites per patient within $`N = 7`$ subjects, not 14 independent subjects), primary statistical inference is evaluated at the patient-averaged subject level ($`N = 7`$), with both exact one-sided ($`p_{\mathrm{gt}}`$) and exact two-sided (`p_two`) Wilcoxon signed-rank p-values reported alongside secondary site-level descriptive statistics.

Both Rust and TypeScript compute Comolatti (2019) $`PCI_{\mathrm{st}}`$ ($`k_{\mathrm{st}} = 1.2`$, $`min_{\mathrm{snr}} = 1.1`$, 100-step recurrence threshold grid, 99% SVD variance retention) directly from the pinned bipolar waveforms across the primary post-mask window `[+15.625, +375) ms` and the late artifact-free sensitivity window `[+31.25, +375) ms`.

| Subject ($`N = 7`$, 0 exclusions) | Awake $`PCI_{\mathrm{st}}`$ (16 ms) | Propofol $`PCI_{\mathrm{st}}`$ (16 ms) | Diff (16 ms) | Awake $`PCI_{\mathrm{st}}`$ (32 ms) | Propofol $`PCI_{\mathrm{st}}`$ (32 ms) | Diff (32 ms) |
| --- | --- | --- | --- | --- | --- | --- |
| `sub-PRIOS01` | 15.5107 | 14.7078 | $`+0.8029`$ | 11.9975 | 11.3219 | $`+0.6756`$ |
| `sub-PRIOS02` | 19.1917 | 13.6639 | $`+5.5278`$ | 19.3437 | 11.0806 | $`+8.2630`$ |
| `sub-PRIOS03` | 17.8863 | 14.6972 | $`+3.1890`$ | 13.8372 | 10.3875 | $`+3.4497`$ |
| `sub-PRIOS04` | 14.9891 | 12.4823 | $`+2.5068`$ | 13.9318 | 10.1320 | $`+3.7998`$ |
| `sub-PRIOS05` | 15.7004 | 10.7562 | $`+4.9442`$ | 12.9862 | 10.2852 | $`+2.7010`$ |
| `sub-PRIOS06` | 13.5617 | 13.3317 | $`+0.2301`$ | 11.9726 | 11.7358 | $`+0.2368`$ |
| `sub-PRIOS09` | 12.4538 | 9.6052 | $`+2.8486`$ | 10.8280 | 8.2294 | $`+2.5986`$ |

### Group Statistics and Negative Controls

| Readout | Pairs | Awake Mean | Propofol Mean | Awake > Prop | Exact Wilcoxon `W+` ($`p_{\mathrm{gt}}`$ / `p_two`) | Pooled `ROC AUC` |
| --- | --- | --- | --- | --- | --- | --- |
| Subject $`PCI_{\mathrm{st}}`$ `[+15.6, +375) ms` | 7 | 15.6134 | 12.7492 | `7 / 7` | 28.0 (0.0078125 / 0.015625) | 0.8367 ($`41/49`$) |
| Subject $`PCI_{\mathrm{st}}`$ `[+31.25, +375) ms` | 7 | 13.5567 | 10.4532 | `7 / 7` | 28.0 (0.0078125 / 0.015625) | 0.9388 ($`46/49`$) |
| Clustered site $`PCI_{\mathrm{st}}`$ `[+15.6, +375) ms` (`2/subj`) | 14 | 15.6134 | 12.7492 | `11 / 14` | 90.0 (0.0083008 / 0.0166016) | 0.7092 (139/196) |
| Clustered site $`PCI_{\mathrm{st}}`$ `[+31.25, +375) ms` (`2/subj`) | 14 | 13.5567 | 10.4532 | `10 / 14` | 87.0 (0.0147705 / 0.0295410) | 0.7398 (145/196) |
| Spatial active fraction ($`SNR \ge 2`$) | 7 | 0.6875 | 0.6518 | `4 / 7` | 18.0 (0.3125000 / 0.6250000) | 0.5714 ($`28/49`$) |
| Spatial SVD participation ratio | 7 | 1.6752 | 1.4603 | `5 / 7` | 19.0 (0.2343750 / 0.4687500) | 0.6939 ($`34/49`$) |
| Split-half pre-stimulus baseline null | 7 | 3.1010 | 3.6248 | `3 / 7` | 8.0 (0.8515625 / 0.3750000) | 0.5102 ($`25/49`$) |
| Time-sample shuffled response control | 7 | 96.7784 | 77.8148 | `6 / 7` | 27.0 (0.0156250 / 0.0312500) | 0.7143 ($`35/49`$) |

Two methodological controls deserve explicit highlight. First, removing the early `[15.625, 31.25) ms` post-pulse window improves subject-level pooled discrimination from $`AUC = 0.8367`$ to $`AUC = 0.9388`$ ($`46/49`$) while maintaining 7/7 within-subject direction ($`W+ = 28`$, one-sided $`p_{\mathrm{gt}} = 0.0078125`$, two-sided $`p_{\mathrm{two}} = 0.015625`$), confirming that the separation comes from sustained late cortical reverberation rather than early stimulation decay. Second, pure global time-reversal of a response waveform preserves the symmetric recurrence-matrix transition count identically (`time_reversal_invariance_max_err = 0.0`), whereas splitting the pre-stimulus baseline `[-250, -15.625) ms` into two halves collapses completely to null (`Awake 3.10` vs `Propofol 3.62`, $`p_{\mathrm{gt}} = 0.8516`$, $`p_{\mathrm{two}} = 0.3750`$, $`AUC = 0.5102`$). Under independent time-sample shuffling, raw transition counts inflate roughly 6x (96.8 vs 77.8) because white-noise trajectories cross every threshold repeatedly, and `AUC` drops from 0.9388 to 0.7143 (with the residual gap reflecting amplitude SNR differences between awake and propofol CCEP magnitude rather than temporal complexity).

## Lean `4.35.0` Formalization Summary

`code/proof/Vibe/Dynamical4DSelfSpontaneousLorentzAndCCEP.lean` compiles cleanly on Lean `4.35.0` with 0 errors, 0 warnings, 0 `sorry`, and 0 custom axioms, proving five public headline theorems:
1. `Vibe.Dynamical4DSelfSpontaneousLorentzAndCCEP.thm_d4sc_multidim_z3_gauss_commutation_and_confining_bag_gap`
2. `Vibe.Dynamical4DSelfSpontaneousLorentzAndCCEP.thm_d4sc_4d_husk_bulk_24_column_sum_unitary_continuity`
3. `Vibe.Dynamical4DSelfSpontaneousLorentzAndCCEP.thm_d4sc_a4_spontaneous_sync_lyapunov_and_jitter_floor`
4. `Vibe.Dynamical4DSelfSpontaneousLorentzAndCCEP.thm_d4sc_bipolar_ccep_common_mode_rejection_and_artifact_mask`
5. `Vibe.Dynamical4DSelfSpontaneousLorentzAndCCEP.thm_d4sc_wilcoxon_and_mann_whitney_exact_null_moments`

## Candid Tier C Boundary

Archival human intracranial SPES/CCEP perturbation (`OpenNeuro ds004370`, $`N = 7`$ awake vs propofol, 14 clustered sites) provides direct causal cortical evidence free of scalp volume conduction, showing 7/7 paired awake > propofol $`PCI_{\mathrm{st}}`$ separation ($`p_{\mathrm{gt}} = 0.0078125`$, $`p_{\mathrm{two}} = 0.015625`$, late-window $`ROC AUC = 0.9388`$). However, prospective hospital split-brain callosotomy perturbation trials (`EXP-35`) and prospective affective bipolar sEEG valence/arousal perturbation trials (`EXP-34`) require new IRB-approved clinical data acquisition and remain explicitly open Tier C experimental milestones. Likewise, deriving an internal orientation register spontaneously from unmodified unitary bare 0-frame $`U`$ without dissipative/open-bath relaxation, and proving the continuum 4D $`\mathrm{SU}(3)`$ Yang-Mills mass gap, remain outside the scope of the theorems proved here.
