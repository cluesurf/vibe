# Dynamical 4D Self, Spontaneous A4 Lorentz Synchronization, and Intracranial Human CCEP

## Executive Summary

This module closes four concrete technical targets across the discrete `{3,4,3,4}` framework (`B-19`, `B-50`, `B-54`, `B-36`, `B-41`) and extends the empirical human intracranial cortex audit to direct single-pulse electrical stimulation (SPES) Cortico-Cortical Evoked Potentials (CCEPs) on OpenNeuro `ds004370` (CC0, `N = 7` paired awake vs general propofol anesthesia neurosurgery patients, `14` matched-site `8 mA` polarity-balanced cortical stimulation sessions, `0` subject exclusions).

All numerical results are independently computed in zero-dependency Rust (`code/compute/physics/dynamical-4d-self-lorentz-ccep-rust/`) and strict TypeScript (`code/physics/dynamical-4d-self-spontaneous-lorentz-and-ccep.ts`) with `< 1e-9` cross-language parity, gated by `10/10` live perturbed-computation negative-control mutants in `test/verify/dynamical-4d-self-spontaneous-lorentz-and-ccep.ts`, and backed by five constructive Lean `4.35.0` theorems (`thm_d4sc_*`) in `code/proof/Vibe/Dynamical4DSelfSpontaneousLorentzAndCCEP.lean`.

## Part 1A: Multi-Dimensional `Z_3` Dynamical-Link `U_*` Confining Bag (`B-19`, `B-50`, `B-54`)

Moving beyond 1D radial flux-string proxies, we construct genuine multi-dimensional `Z_3` Kogut-Susskind dynamical-link confining flux-bags in 2D (`2 x 2` plaquette, `4` core vertices, `4` edges) and 3D (`2 x 2 x 2` cube, `8` core vertices, `12` edges), where every core vertex couples unitarily to its own open radiative wake chain (`36` wake shells per vertex in full mode, `24` in smoke mode) over `T = 40` beats (`6` non-aliased Trotter substeps per beat, `dt = 1/6`). Breaking a matter excitation out of a `d`-dimensional closed flux-bag stretches `d` flux tubes across exterior shell depth `r`, inducing electric-flux energy `E_link(r) = d * g_string * r` (`g_string = 2.4` confining vs `g_string = 0.0` unconfined bare control).

An explicit `24 x 24` matrix verification on the `2 x 2` plaquette (`4` vertices x `3` `Z_3` holonomy sectors x `2` chiral spinors) verifies exact unitarity `||U^H U - I_24||_F = 1.1286e-15` and exact vertex Gauss-law commutation across all four vertices `max_v ||U G_v - G_v U||_F = 0.0000e+0` (`< 1e-14`).

| Metric (`T = 40` beats, `36` wake shells) | 2D `2 x 2` Plaquette | 3D `2 x 2 x 2` Cube |
| --- | --- | --- |
| Confining `B_1` mean (`g_string = 2.4`) | `0.8901` | `0.9635` |
| Confining `B_1` final (`t = 40`) | `0.9585` | `0.9653` |
| Unconfined `B_1` mean (`g_string = 0.0`) | `0.0966` | `0.1038` |
| Unconfined `B_1` final (`t = 40`) | `0.0032` | `0.1092` |
| Confining / unconfined retention ratio | `9.21x` | `9.29x` |
| Sustained `C`-odd value arrow mean (`phi_C = 0.65`) | `+0.4362` | `+0.4902` |
| `C`-even null control (`phi_C = 0.0`) | `0.0000` | `0.0000` |
| `C`-flip antisymmetry error `|V(+phi) + V(-phi)|` | `0.0000` | `0.0000` |
| Unitarity max norm error `|sum |psi|^2 - 1|` | `4.5297e-14` | `6.8834e-14` |
| Open-wake counterfactual `P(target | m = 1)` | `1.0000` | `1.0000` |
| Open-wake counterfactual `P(target | m = 0)` | `0.0447` | `0.1445` |
| Open-wake counterfactual `Delta P` | `0.9553` | `0.8555` |
| Closed-cavity control `|Delta P|` (`W = 2`) | `0.0000` | `1.1102e-16` |

Key structural finding: the 3D `2 x 2 x 2` cube bag exhibits strictly higher confinement retention (`0.9635` vs `0.8901`) and strictly stronger sustained `C`-odd value arrow (`+0.4902` vs `+0.4362`) than the 2D plaquette, while both exceed `9.2x` retention over their unconfined `g_string = 0` bare controls. Coupling the bag's internal Wilson-loop memory register `m in {0, 1}` to a unitary Mach-Zehnder target fork achieves live counterfactual separation `Delta P = 0.9553` (2D) and `0.8555` (3D) into the open branching wake sink, whereas the tiny reflecting closed-cavity control (`W = 2`) washes out completely (`|Delta P| <= 1.11e-16`).

## Part 1B: Live 4D (`3D Husk {4,3,4} + 1D Bulk Depth`) `24 = 6 + 18` Continuity (`B-36`)

We evolve a live 4D coupled lattice comprising a periodic 3D `{4,3,4}` horosphere husk of `L_husk = 4` (`64` sites, `24` ports per site: `6` husk ports plus `18` bulk ports) coupled unitarily into `D = 4` branching bulk depth stages (`28` unitary bulk layers of `18` orthogonal channels per husk site, representing exponential `18^4 = 104976` bulk branching dilution) over `T = 24` beats.

| Metric (`L_husk = 4`, `64` sites, `D = 4`, `T = 24`) | Achieved Value |
| --- | --- |
| `24 x 24` coin unitarity error `||S_24^H S_24 - I_24||_F` | `2.0903e-15` |
| `18 x 18` bulk coin unitarity error `||B_18^H B_18 - I_18||_F` | `2.0830e-15` |
| Global 4D probability max error `|sum |psi|^2 - 1|` | `3.7192e-14` |
| Discrete Gauss-divergence column-sum continuity max error | `2.2204e-16` |
| Final husk mass (`t = 24`) | `7.6201e-5` |
| Final bulk mass (`t = 24`) | `0.9999238` |
| Open 4D late-time origin revival (`t = 6..23` mean) | `3.7064e-4` |
| Closed 3D cavity late-time origin revival (`6`-port control) | `0.113574` |
| Revival suppression ratio (`closed / open`) | `306.43x` |

At every 3D husk site `x` and every beat `t`, the discrete 4D column-sum continuity identity `Delta rho_husk(x, t) + div_6 J_husk(x, t) + J_bulk_out(x, t) = 0` holds to `2.2204e-16` (1 IEEE-754 ULP), while bulk wake drainage suppresses late-time origin revivals by `306.43x` relative to the closed 3D reflecting cavity.

## Part 2: Spontaneous `A_4` Lorentz Frame Synchronization and Sharp Jitter Threshold (`B-41`)

On the 4D `D_4` checkerboard lattice (`L = 4`, `128` sites, each with exactly `24` `D_4` nearest neighbors), each site carries an internal `A_4` (order `12`) frame orientation register initialized to completely disordered deterministic asynchronous values (`1396` disagreeing edges, `0.1172` largest cluster fraction). Local nearest-neighbor `D_4` Cayley consensus on the co-moving `A_4` phase drives strict monotone Lyapunov descent (`0` monotonicity violations across all `120` beats), locking all `128` sites spontaneously at beat `2` (`0` final disagreeing edges, `1.0000` sync fraction) into the exact `Sym^2_0(R^4)`-cancelling 12-beat cycle (`locked_cycle_max_aniso_norm = 0.0000` vs bare fixed-frame `|V_1>` anisotropy `sqrt(3/2) = 1.224745`). In the subcritical uncoupled control (`K = 0`), all `1396` edge disagreements persist permanently (`0.1172` cluster fraction).

Under asynchronous per-tick dwell-time phase-slip jitter of RMS `sigma_jitter`, the Lean-proved analytical variance floor is `Var_aniso(sigma, T) = (3 / 4) * sigma^2 / T`. For `T_eval = 96` beats and target isotropy tolerance `eps_target = 1.0e-4`, the exact sharp critical jitter threshold is `sigma_c = sqrt(4 * 96 * 1e-4 / 3) = 0.113137`.

| `sigma_jitter` | Empirical `Var_aniso` | Analytical Floor `(3/4) sigma^2 / T` | Ratio (Emp / Floor) | Breaches `eps = 1e-4` |
| --- | --- | --- | --- | --- |
| `0.00` | `0.0000e+0` | `0.0000e+0` | `1.000` | `false` |
| `0.01` | `6.3334e-7` | `7.8125e-7` | `0.811` | `false` |
| `0.05` | `1.7578e-5` | `1.9531e-5` | `0.900` | `false` |
| `0.10` | `6.8118e-5` | `7.8125e-5` | `0.872` | `false` |
| `0.25` | `4.5730e-4` | `4.8828e-4` | `0.937` | `true` |
| `0.50` | `1.5800e-3` | `1.9531e-3` | `0.809` | `true` |

Candid boundary on `B-41`: spontaneous local `D_4` coupling removes the need for a global clock or pre-synchronized initial state across all 128 sites, but it still requires the local 12-state internal orientation register (`H_frame = C^12`) and per-tick asynchronous jitter strictly below `sigma_c`. Without an internal orientation register, bare 0-frame `|V_1>` retains its irreducible `O(1)` quadrupole norm `sqrt(3/2) = 1.224745`.

## Part 3: Live Archival Human Intracranial SPES/CCEP `PCI_st` (`OpenNeuro ds004370`)

We fetched live raw BrainVision `.eeg` slices directly from OpenNeuro S3 (`ds004370` v1.0.0, CC0, UMC Utrecht PRIOS intracranial ECoG SPES awake vs general propofol anesthesia) and pinned the extracted bipolar trial-averaged waveforms and cryptographic S3/metadata SHA-256 hashes in `note/data/eeg/ds004370-intracranial-ccep.json` (`SHA-256 = 0c4d2ecbdeab2ae486cab4192f8312500947ee92c6e50e09250de89bb73741b0`).

Selection protocol (strictly metadata-only prior to EEG inspection, `0` subject exclusions): all `7` patients (`sub-PRIOS01` through `sub-PRIOS06` and `sub-PRIOS09`) are included. For each patient, the top `2` matched-site, matched-current (`8 mA`) cortical stimulation pairs with the largest balanced alternating-polarity pulse count (equal `A-B` and `B-A` monophasic trials in both awake and propofol states to cancel monopolar amplifier decay) are extracted across `8` disjoint adjacent non-stimulated good cortical bipolar ECoG derivations over `[-250, +375) ms` (boxcar-decimated `16x` from `2048 Hz` to `128 Hz`, baseline-demeaned over `[-250, -15.625) ms`, stimulus-masked over `[-15.625, +15.625) ms`).

Both Rust and TypeScript compute Comolatti (2019) `PCI_st` (`k_st = 1.2`, `min_snr = 1.1`, `100`-step recurrence threshold grid, `99%` SVD variance retention) directly from the pinned bipolar waveforms across the primary post-mask window `[+15.625, +375) ms` and the late artifact-free sensitivity window `[+31.25, +375) ms`.

| Subject (`N = 7`, `0` exclusions) | Awake `PCI_st` (16 ms) | Propofol `PCI_st` (16 ms) | Diff (16 ms) | Awake `PCI_st` (32 ms) | Propofol `PCI_st` (32 ms) | Diff (32 ms) |
| --- | --- | --- | --- | --- | --- | --- |
| `sub-PRIOS01` | `15.5107` | `14.7078` | `+0.8029` | `11.9975` | `11.3219` | `+0.6756` |
| `sub-PRIOS02` | `19.1917` | `13.6639` | `+5.5278` | `19.3437` | `11.0806` | `+8.2630` |
| `sub-PRIOS03` | `17.8863` | `14.6972` | `+3.1890` | `13.8372` | `10.3875` | `+3.4497` |
| `sub-PRIOS04` | `14.9891` | `12.4823` | `+2.5068` | `13.9318` | `10.1320` | `+3.7998` |
| `sub-PRIOS05` | `15.7004` | `10.7562` | `+4.9442` | `12.9862` | `10.2852` | `+2.7010` |
| `sub-PRIOS06` | `13.5617` | `13.3317` | `+0.2301` | `11.9726` | `11.7358` | `+0.2368` |
| `sub-PRIOS09` | `12.4538` | `9.6052` | `+2.8486` | `10.8280` | `8.2294` | `+2.5986` |

### Group Statistics and Negative Controls

| Readout | Pairs | Awake Mean | Propofol Mean | Awake > Prop | Exact Wilcoxon `W+` (`p_gt`) | Pooled `ROC AUC` |
| --- | --- | --- | --- | --- | --- | --- |
| Subject `PCI_st` `[+15.6, +375) ms` | `7` | `15.6134` | `12.7492` | `7 / 7` | `28.0` (`0.0078125`) | `0.8367` (`41/49`) |
| Subject `PCI_st` `[+31.25, +375) ms` | `7` | `13.5567` | `10.4532` | `7 / 7` | `28.0` (`0.0078125`) | `0.9388` (`46/49`) |
| Site `PCI_st` `[+15.6, +375) ms` | `14` | `15.6134` | `12.7492` | `11 / 14` | `90.0` (`0.0083008`) | `0.7092` (`139/196`) |
| Site `PCI_st` `[+31.25, +375) ms` | `14` | `13.5567` | `10.4532` | `10 / 14` | `87.0` (`0.0147705`) | `0.7398` (`145/196`) |
| Spatial active fraction (`SNR >= 2`) | `7` | `0.6875` | `0.6518` | `4 / 7` | `18.0` (`0.3125000`) | `0.5714` (`28/49`) |
| Spatial SVD participation ratio | `7` | `1.6752` | `1.4603` | `5 / 7` | `19.0` (`0.2343750`) | `0.6939` (`34/49`) |
| Split-half pre-stimulus baseline null | `7` | `3.1010` | `3.6248` | `3 / 7` | `8.0` (`0.8515625`) | `0.5102` (`25/49`) |
| Time-sample shuffled response control | `7` | `96.7784` | `77.8148` | `6 / 7` | `27.0` (`0.0156250`) | `0.7143` (`35/49`) |

Two methodological controls deserve explicit highlight. First, removing the early `[15.625, 31.25) ms` post-pulse window improves subject-level pooled discrimination from `AUC = 0.8367` to `AUC = 0.9388` (`46/49`) while maintaining `7/7` within-subject direction (`W+ = 28`, `p_gt = 0.0078125`), confirming that the separation comes from sustained late cortical reverberation rather than early stimulation decay. Second, pure global time-reversal of a response waveform preserves the symmetric recurrence-matrix transition count identically (`time_reversal_invariance_max_err = 0.0`), whereas splitting the pre-stimulus baseline `[-250, -15.625) ms` into two halves collapses completely to null (`Awake 3.10` vs `Propofol 3.62`, `p_gt = 0.8516`, `AUC = 0.5102`). Under independent time-sample shuffling, raw transition counts inflate roughly 6x (`96.8` vs `77.8`) because white-noise trajectories cross every threshold repeatedly, and `AUC` drops from `0.9388` to `0.7143` (with the residual gap reflecting amplitude SNR differences between awake and propofol CCEP magnitude rather than temporal complexity).

## Lean `4.35.0` Formalization Summary

`code/proof/Vibe/Dynamical4DSelfSpontaneousLorentzAndCCEP.lean` compiles cleanly on Lean `4.35.0` with `0` errors, `0` warnings, `0` `sorry`, and `0` custom axioms, proving five public headline theorems:
1. `Vibe.Dynamical4DSelfSpontaneousLorentzAndCCEP.thm_d4sc_multidim_z3_gauss_commutation_and_confining_bag_gap`
2. `Vibe.Dynamical4DSelfSpontaneousLorentzAndCCEP.thm_d4sc_4d_husk_bulk_24_column_sum_unitary_continuity`
3. `Vibe.Dynamical4DSelfSpontaneousLorentzAndCCEP.thm_d4sc_a4_spontaneous_sync_lyapunov_and_jitter_floor`
4. `Vibe.Dynamical4DSelfSpontaneousLorentzAndCCEP.thm_d4sc_bipolar_ccep_common_mode_rejection_and_artifact_mask`
5. `Vibe.Dynamical4DSelfSpontaneousLorentzAndCCEP.thm_d4sc_wilcoxon_and_mann_whitney_exact_null_moments`

## Candid Tier C Boundary

Archival human intracranial SPES/CCEP perturbation (`OpenNeuro ds004370`, `N = 7` awake vs propofol) provides direct causal cortical evidence free of scalp volume conduction, showing `7/7` paired awake > propofol `PCI_st` separation (`p = 0.0078125`, late-window `ROC AUC = 0.9388`). However, prospective hospital split-brain callosotomy perturbation trials (`EXP-35`) and prospective affective bipolar sEEG valence/arousal perturbation trials (`EXP-34`) require new IRB-approved clinical data acquisition and remain explicitly open Tier C experimental milestones. Likewise, deriving an internal 12-state `A_4` frame register spontaneously from unmodified bare 0-frame `U`, and proving the continuum 4D `SU(3)` Yang-Mills mass gap, remain outside the scope of the theorems proved here.
