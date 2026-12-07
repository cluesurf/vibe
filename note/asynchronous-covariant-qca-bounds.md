# Asynchronous and Quenched Multi-Frame Covariant QCA Lorentz Bounds

This technical report quantifies single-realization Lorentz bounds across asynchronous, block-balanced, and quasi-periodic multi-frame `W(F₄)` quantum cellular automaton (QCA) schedules. All numerical measurements are produced by the zero-dependency Rust engine in [src/main.rs](../code/compute/physics/async-covariant-qca-rust/src/main.rs) (saved in [results-full.json](../code/compute/physics/async-covariant-qca-rust/results-full.json), `196.6 ms` wall time, `6/6` Rust unit tests passing), verified independently across `6/6` fail-closed gates with `10/10` live perturbed-computation negative-control mutants killed (`0` survivors) in [asynchronous-covariant-qca-bounds.ts](../test/verify/asynchronous-covariant-qca-bounds.ts), and paired with five Lean `4.35.0` formal headline theorems in [AsynchronousCovariantQCABounds.lean](../code/proof/Vibe/AsynchronousCovariantQCABounds.lean).

## Scope and Limitations

**Scope:** Exact 1-loop interacting Yukawa-QED `L = 8` kinetic tensors (`m₀ = 0.45`, `m_ph = 0.35`, `r_W = 1.0`, `α = 1 / 137.036`) and exact `4 × 4` Hermitian Dirac-Yukawa Floquet extraction (maximum reconstruction error `1.36 × 10⁻¹³`) across four asynchronous schedule families: uniform i.i.d. and continuous-time Poisson-sprinkled `W(F₄)` frame draws, Fisher-Yates block-balanced random permutations (`δw = 0` per 12-frame epoch) compared against deterministic palindromic (`O(a²)`) and 4th-order Yoshida (`O(a⁴)`) compositions, binary Thue-Morse (`TM₁` through `TM₄`) and base-12 Prouhet-Tarry-Escott (`PTM₁` through `PTM₃`) quasi-periodic deterministic schedules, and exact causal-diamond light-cone preservation on a local unitary 4-component QCA under arbitrary asynchronous frame orders.

**Does not prove:** Non-perturbative multi-loop renormalization beyond 1-loop Yukawa-QED dispersion and Baker-Campbell-Hausdorff (BCH) Floquet extraction, or a microscopic local self-balancing dynamical law that autonomously produces Fisher-Yates balanced epochs or Prouhet-Tarry-Escott sequences from uncorrelated local asynchronous updates without global synchronization.

## 1. Poisson Sprinkling and Uniform i.i.d. Frame Draws

A single fixed-clock `O_h × ℤ_t` frame generates 1-loop Yukawa-QED dimension-4 speed splitting `|Δc / g²| = 1.309 × 10⁻²` (`|Δc(α)| = 1.201 × 10⁻³`, exceeding the `1.09 × 10⁻¹⁴` Crab synchrotron limit by `1.10 × 10¹¹×`). Averaging uniformly across all `12` `W(F₄)` frames (`3` Hurwitz triality frames times `4` slicing axes) reduces this splitting to numerical floor (`3.18 × 10⁻¹¹`).

For any single quenched trajectory with uncorrelated random frame draws, empirical frame weights fluctuate with exact single-draw variance `(1 / 12)(11 / 12) = 11 / 144` per frame and `(1 / 4)(3 / 4) = 3 / 16` per marginal slicing axis. Theorem `thm_acqb_iid_martingale_variance_and_crab_horizon` proves that pairwise-orthogonal martingale differences obey `Var(δw_frame) = (11 / 144) / T` and `Var(δw_axis) = (3 / 16) / T`, forcing `|δw| ≤ 6.8125 × 10⁻¹²` to clear `1.09 × 10⁻¹⁴` and establishing exact 1-sigma horizon lower bounds `T ≥ 1.646 × 10²¹` (frame variance) and `T ≥ 4.040 × 10²¹` (axis variance).

Direct `64`-seed ensemble measurements across horizons `T ∈ {120, 480, 1920, 7680, 30720}` confirm both scaling laws:

- **Uniform i.i.d. `W(F₄)` draws:** Empirical-to-theoretical variance ratio `Var(δw_frame) / ((11 / 144) / T)` lies in `[0.951, 1.026]` across all five horizons. Mean `|Δc / g²|` drops from `7.501 × 10⁻⁴` at `T = 120` to `5.020 × 10⁻⁵` at `T = 30720` with fitted Central Limit Theorem log-log slope `−0.500`. Clearing the `1.09 × 10⁻¹⁴` Crab synchrotron limit requires mean horizon `T_Crab = 5.48 × 10²¹` ticks per wavepacket coherence volume (`6.51 × 10²³` for `1.0 × 10⁻¹⁵`).
- **Continuous-time Poisson sprinkling (`Exp(1)` inter-arrival times):** Count-weighted draws match the i.i.d. law (CLT slope `−0.502`, `T_Crab = 5.19 × 10²¹`). Dwell-time-weighted Poisson sprinkling doubles the empirical variance (`dwell / count` variance ratio in `[1.88, 2.21]`, matching the exact factor of `2` from exponential dwell-time second moments), obeying CLT slope `−0.493` and raising the Crab synchrotron horizon to `T_Crab = 9.64 × 10²¹`.

## 2. Fisher-Yates Block-Balanced Permutations vs Palindromic and Yoshida Schedules

Restricting each 12-tick epoch to an independent Fisher-Yates permutation `π_e ∈ S₁₂` eliminates the `O(a⁰)` weight-imbalance wall identically (`max |δw| = 0.0` at every epoch boundary, proved formally in `thm_acqb_balanced_permutation_epoch_zero_imbalance`) and isolates pure non-commuting BCH `[H_j, H_k]` dynamics. Across `48` deterministic seeds (`p = 0.12`):

- **Step-size sweep (`a ∈ {0.08, 0.04, 0.02, 0.01}`, `4` epochs):** Unsymmetrized Fisher-Yates epochs retain an `O(a)` odd-order bivector commutator defect (mean `6.630 × 10⁻⁶` at `a = 0.04`, scaling slope `1.008`). Local palindromic epoch pairing (`π_e ++ rev(π_e)` at half-step `a / 2`) kills the `O(a)` bivector on every single epoch to machine floor (`6.11 × 10⁻¹⁶`) and achieves `O(a²)` double-commutator scaling (mean `3.903 × 10⁻⁷` at `a = 0.04`, slope `2.140`, with inter-epoch `[E_{3,e}, E_{3,e'}]` bivectors entering only at `O(a³)`).
- **Deterministic benchmarks at `a = 0.04`:** Deterministic palindromic 24-step Suzuki-Trotter gives `‖H_eff − H̄‖_F = 4.188 × 10⁻⁷` (massive `m₀ = 0.45`, slope `2.004`) and `1.517 × 10⁻⁸` in the massless IR limit (`m₀ = 0`, slope `2.000`, `27.6×` smaller because `[v_j · γ, v_k · γ]` is dimension-6 `p²`-suppressed). Fourth-order Yoshida palindromic composition hits `4.268 × 10⁻⁹` (slope `4.009`) at the explicit physical cost of a negative backward-time sub-step `s₂ = −2^{1/3} / (2 − 2^{1/3}) = −1.7024 < 0`, whose strict negativity is proved algebraically in `thm_acqb_palindromic_and_pte_bch_commutator_cancellation`.
- **Epoch-count random-walk averaging (`N_epochs ∈ {1, 4, 16, 64}` at `a = 0.0015`):** Because independent epoch commutators `C(π_e)` are zero-mean under uniform permutation averaging, the unsymmetrized `O(a)` BCH defect decays as `O(a / √N_epochs)` from `4.642 × 10⁻⁷` (`N = 1`) down to `6.113 × 10⁻⁸` (`N = 64`, log-log slope `−0.490`). For palindromic epochs, both the mean double-commutator defect (`1.024 × 10⁻⁹` down to `1.309 × 10⁻¹⁰`, `7.8×` drop) and realization-to-realization dispersion (`2.247 × 10⁻¹⁰` down to `4.500 × 10⁻¹¹`, slope `−0.359`) decay with epoch randomization.

## 3. Thue-Morse and Prouhet-Tarry-Escott Quasi-Periodic Schedules

Prouhet-Tarry-Escott (PTE) sequences cancel low-order polynomial time moments using strictly positive step sizes (`+a > 0`) and zero random draws. For any generator decomposition `H_f = H̄ + Δ_f` with `∑ Δ_f = 0`, vanishing moments `r = 0, 1, ..., m − 1` eliminate every linear-in-`Δ` nested commutator `[H̄, [H̄, ... [H̄, Δ_f]...]]` through order `O(a^{m−1})` without negative backward sub-steps.

- **Binary Thue-Morse dipole ladder (`TM₁` through `TM₄`, lengths `2, 4, 8, 16`):** Evaluated on the live 1-loop `W(F₄)` pair `H̄ ± Δ` (`p = 0.12`, `a ∈ {0.05, 0.025}`), the exact discrete PTE moments `[M₀, M₁, M₂, M₃]` are `[0, −1, −1, −1]` (`TM₁`), `[0, 0, 4, 18]` (`TM₂`), `[0, 0, 0, −48]` (`TM₃`), and `[0, 0, 0, 0]` (`TM₄`). Because `‖Δ‖ ≪ ‖H̄‖` at 1-loop (`α ≈ 1 / 137`), the live `4 × 4` Floquet error elevates cleanly across positive-time orders: `TM₁` scales as `O(a¹)` (`slope = 1.000`, `1.973 × 10⁻⁶`), `TM₂` as `O(a²)` (`slope = 2.001`, `9.331 × 10⁻⁸`, odd bivector `3.25 × 10⁻¹⁸`), `TM₃` as `O(a³)` (`slope = 3.004`, `8.848 × 10⁻⁹`, `10.55×` below `TM₂`), and `TM₄` as `O(a⁴)` (`slope = 4.015`, `1.694 × 10⁻⁹`, odd bivector `1.29 × 10⁻¹⁷`).
- **Candid Sheng-Suzuki positive-time boundary:** Testing `TM₃` on an `O(1)` non-commuting Dirac witness (`H̄ = 0.4 γ₅`, `Δ = 0.35 γ₀`, where `‖Δ‖ ~ ‖H̄‖`) recovers the exact `O(a²)` slope `2.041` (`‖H_eff − H̄‖_F = 1.697 × 10⁻⁴` at `a = 0.05`). Positive-time PTE schedules cancel the leading linear-in-`Δ` `[H̄, [H̄, Δ]]` term identically (`thm_acqb_palindromic_and_pte_bch_commutator_cancellation`) while leaving the quadratic-in-`Δ` Sheng-Suzuki residual `[Δ, [H̄, Δ]] ≠ 0` strictly nonzero.
- **Full 12-frame base-12 Prouhet-Thue-Morse (`PTM₁ = 12`, `PTM₂ = 144`, `PTM₃ = 1728` at `a = 0.0002`):** Exact frame-weight balance (`max |δw| = 0.0`) holds at all three orders, with exact moment spreads `[0, 11, 121]` (`m = 1`), `[0, 0, 5184]` (`m = 2`, common first moment `858` proved across all `12` frames), and `[0, 0, 0]` (`m = 3`). On the live 12-frame Dirac-Yukawa generators, `PTM₂` suppresses the `O(a)` bivector defect by `22,532×` relative to `PTM₁` (`3.161 × 10⁻⁸` down to `1.403 × 10⁻¹²`), `PTM₃` suppresses total `‖H_eff − H̄‖_F` by `3,684×` (`3.161 × 10⁻⁸` down to `8.579 × 10⁻¹²`), and palindromic-symmetrized `PTM₂` (`288` half-steps) drives the odd bivector to machine floor (`6.11 × 10⁻¹⁶`).

## 4. Exact Causal-Diamond Light-Cone Preservation

Frame-order irregularity never violates relativistic causality in a local unitary QCA. Theorem `thm_acqb_asynchronous_causal_diamond_lightcone` proves by structural induction that for any 1-hop local `12`-frame operator family and any arbitrary asynchronous schedule `sched : List (Fin 12)`, initial support inside `B(x₀, R)` remains strictly inside `B(x₀, R + |sched|)` with zero superluminal leakage.

A live 41-site, 4-component local unitary QCA (`12` non-commuting `W(F₄)` Dirac coins paired with nearest-neighbor shifts over `T = 12` steps) verifies this invariant across four schedules (`iid_poisson_random`, `fisher_yates_balanced`, `prouhet_thue_morse_12`, and `adversarial_alternating`): maximum unitarity error is `5.11 × 10⁻¹⁵`, boundary light-cone amplitude exceeds `0.137` on every schedule, and maximum amplitude at every site `|x − x₀| > T` is identically `0.0`.

## 5. Sharp Asynchronous Lorentz Dichotomy and Formal Verification

Theorem `thm_acqb_sharp_asynchronous_lorentz_dichotomy` unifies the Crab synchrotron separation cleanly:

- **Uncorrelated i.i.d. or Poisson schedules** strictly fail the `1.09 × 10⁻¹⁴` Crab synchrotron variance bound at every horizon `T < 1.646 × 10²¹` (empirical `5.19 × 10²¹` to `9.64 × 10²¹` including Poisson dwell-time variance).
- **Block-balanced palindromic and PTE schedules** achieve exact `δw = 0`, cancel `O(a)` odd bivectors, and clear the Crab ceiling via `O(a²)` defects (`C₂ a² ≤ 1.09 × 10⁻¹⁴` for `a ≤ 10⁻⁸`, `C₂ ≤ 100`, with additional `27.6×` / `(p / M_Pl)²` dimension-6 IR suppression for massless modes).
- **Fourth-order Yoshida schedules** clear the Crab ceiling at `O(a⁴)` (`a ≤ 10⁻⁴`, `C₄ ≤ 100`), at the proven formal cost of backward-time sub-steps (`s₂ < 0`).
- **Open physical problem:** Any local asynchronous update rule with residual `c / √T` weight imbalance cannot clear tolerance `ε` below `T = (c / ε)²`. Identifying a strictly local microscopic self-balancing mechanism that enforces epoch-balanced or PTE frame statistics without a global clock remains open.

Five Grade-A public Lean `4.35.0` headline theorems in [AsynchronousCovariantQCABounds.lean](../code/proof/Vibe/AsynchronousCovariantQCABounds.lean) compile with zero warnings and pass the static hygiene gate `ACQB-5` (zero `sorry`, `admit`, `axiom`, `opaque`, `native_decide`, `open Classical`, `lemma`, bare `import Mathlib`, or private path leaks):

1. `Vibe.AsynchronousCovariantQCABounds.thm_acqb_iid_martingale_variance_and_crab_horizon`
2. `Vibe.AsynchronousCovariantQCABounds.thm_acqb_balanced_permutation_epoch_zero_imbalance`
3. `Vibe.AsynchronousCovariantQCABounds.thm_acqb_palindromic_and_pte_bch_commutator_cancellation`
4. `Vibe.AsynchronousCovariantQCABounds.thm_acqb_asynchronous_causal_diamond_lightcone`
5. `Vibe.AsynchronousCovariantQCABounds.thm_acqb_sharp_asynchronous_lorentz_dichotomy`

Gate `ACQB-6` kills `10/10` live perturbed-computation negative-control mutants (`ACQB-M1` through `ACQB-M10`) with `0` survivors in `3.9 ms` total verifier runtime (`80.9 MB` RSS).
