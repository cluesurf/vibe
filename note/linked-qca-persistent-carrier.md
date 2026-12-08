# Linked-QCA Persistent 4D Carrier and Sustained `C`-Odd Cycle

Unmodified zero-link bare `U` on `{3,4,3,4}` disperses multi-vibe packets ballistically into the exponentially expanding bulk (`|S₀| = 1`, `|S₁| = 24`, `|S₂| = 456`, `|S₃| = 8,376`, cusp shells `N_D ≥ 18^D`), collapsing carrier persistence (`B-19`), memory-guided integration (`B-50`), and `C`-odd value persistence (`B-54`) within two beats unless an external `[[24, 18, 3]]₃` error-correcting skin is bolted on. This dossier audits whether the link-bearing **Tier B Proposed Extension `U_*^{3×2}`** can stabilize a persistent 4D carrier, a sustained `C`-odd valence cycle, and memory-guided counterfactual boundary action purely through local unitary gauge dynamics with zero external error-correction recovery.

Every numerical result below is independently computed and cross-checked to `< 10⁻¹¹` between the zero-dependency pure-Rust engine [linked-qca-persistent-carrier-rust](../code/compute/physics/linked-qca-persistent-carrier-rust/src/main.rs) (`6/6` unit tests passing, zero external crates, zero `unsafe`, `1.96 s` full runtime writing `results-full.json`) and the pure-TypeScript simulator [linked-qca-persistent-carrier.ts](../code/physics/linked-qca-persistent-carrier.ts), audited fail-closed by [test/verify/linked-qca-persistent-carrier.ts](../test/verify/linked-qca-persistent-carrier.ts) (`8/8` gates passing, `10/10` live perturbed-computation mutants killed via `runMutantSuite`), and backed by five constructive Lean `4.35.0` headline theorems in [LinkedQCAPersistentCarrier.lean](../code/proof/Vibe/LinkedQCAPersistentCarrier.lean).

## Epistemic Boundary Table

| Tier | Scope and Verified Claims | Evidence Basis |
| :--- | :--- | :--- |
| **Tier A** | Exact layer-composition unitarity and all-time local Gauss commutation, exact `2 × 2` brickwork bond unitarity, exact `Δ(27)` central `ℤ₃` holonomy invariance (`27/27`), unconditional spectral energy-conservation confinement lower bound `c ≥ (Δ − B_ext)² / ((Δ − B_ext)² + 4 B²)`, exact palindromic `SU(2)` chiral bag formula `2 n_x n_z sin²(t Ω_eff)` with exact `Φ_odd = 0` vanishing and `O(1 / T)` bare-flash ceiling, exact `486`-state bijective unitarity and counterfactual separation `ΔP = 1` vs `0`, and preservation of the 0-link bare-`U` obstruction plus `Δ(27)` vs continuous `SU(3)` trace-gap dichotomy | Five machine-checked Lean `4.35.0` theorems (`thm_lqpc_*`), independent TS-Rust algebraic parity (`< 10⁻¹¹`), and `10/10` killed negative-control mutants |
| **Tier B** | **Proposed Extension `U_*^{3×2}` (NOT unmodified 0-link bare `U`):** head-to-head octahedral `Δ(27) × 2T` and dense `LPS(S₅ / S₁₃)` gauge QCA checks, `D₄ / 3 D₄` freezing escape, `40`-beat purely unitary confining flux-loop bag carrier (`external_qec_skin_used = false`) across `α ∈ {0, 0.25, 0.5, 1.0, 1.5, 2.0}`, sustained `C`-odd valence cycle over `t = 1..40`, and gauge-invariant `ℤ₃` Wilson-loop memory counterfactual branching with open `≥ 18^D` bulk wake venting | Deterministic Rust (`results-full.json`, fixed SplitMix64 seed `0x243f6a8885a308d3` for `D₄ / 3 D₄` sweeps) and independent TypeScript simulation (`8/8` fail-closed gates) |
| **Tier C** | Explicitly **OPEN** boundaries: unmodified 0-link bare-`U` persistent 4D carrier (`false`), spontaneous thermal nucleation of a confining flux-loop carrier from a cold vacuum without preparing an initial closed loop (`false`), continuum `β → ∞` 4D Yang-Mills scaling (`false`), and autonomous macroscopic self-assembly without an initial loop (`false`) | Explicitly encoded as `false` in `epistemic_ledger` and guarded by fail-closed negative-control mutant `M10` |

## Head-to-Head Link-Bearing QCA Comparison

Four microscopic unitary rules were evaluated on matched `{3,4,3,4}` / 24-cell octahedral (`V = 6`, `E = 12`, `F = 8`, `χ = 2`) and 4D `D₄ / 3 D₄` (`81` vertices, `972` edges, `2,592` triangles, `8` triangles per edge) complexes.

| Candidate Rule | Unitarity Error | 6-Vertex Gauss Error | Bianchi Error | Multi-Plaquette Behavior and Scope Verdict |
| :--- | :---: | :---: | :---: | :--- |
| **0-link bare `U` (Negative Control)** | exact | `16.432` (fails) | n/a | On exact `B₂ = 481` (`[1, 24, 456]`, `95.83%` `S₁ → S₂` outward, `94.96%` `S₂ → S₃` escape): `c(2) = 0.2500 < 0.50`, `c(40) = 2.64 × 10⁻⁵`, `V_odd` drops `256×` by beat `2` (`40`-beat mean `1.20 × 10⁻⁴`) |
| **`Δ(27) × 2T` discrete link QCA** | `1.55 × 10⁻¹⁵` | `1.86 × 10⁻¹⁵` | `2.02 × 10⁻¹⁵` | Exact non-Abelian Gauss invariance, but sharp first-order freezing near `β_f ≈ 1.60` (`C_v = 397.6` at `β = 1.55`, hysteresis `0.898`, frozen `0.937` hot / `1.000` cold at `β = 4.0`) due to minimal trace gap `Δ_{Δ(27)} = 1` |
| **Dense `LPS(S₅)` link QCA** | `2.17 × 10⁻¹⁵` | `2.67 × 10⁻¹⁵` | `4.11 × 10⁻¹⁶` | Exact local unitarity and Gauss invariance, smoothly escapes `Δ(27)` freezing and tracks continuous `SU(3)` Haar past `β = 4.0` (`0.4939` vs `0.4801` at `β = 4.0`, `0.6896` vs `0.6796` at `β = 5.0`, max dev `0.0138`) |
| **Dense `LPS(S₁₃)` link QCA** | `2.89 × 10⁻¹⁵` | `2.20 × 10⁻¹⁴` | `1.94 × 10⁻¹⁵` | Exact local unitarity and Gauss invariance, smoothly tracks continuous `SU(3)` Haar past `β = 4.0` (`0.4873` vs `0.4801` at `β = 4.0`, `0.6753` vs `0.6796` at `β = 5.0`, max dev `0.0072`) |

Analytic evaluation of the 8-plaquette octahedral `S²` character expansion for `Δ(27)` confirms the freezing wall directly: the mean plaquette rises steeply from `0.1363` (`β = 0.5`) and `0.4647` (`β = 1.0`) to `0.9607` (`β = 1.5`) and `0.9988` (`β = 2.0`), while specific heat peaks near `β = 1.0` (`C_v = 2.974`) and collapses to `1.83 × 10⁻⁶` by `β = 4.0` (single-plaquette defect probability `1.47 × 10⁻⁴`). Dense `LPS(S₅)` and `LPS(S₁₃)` link pools eliminate this finite-subgroup freezing ceiling while keeping exact discrete matrix transport and local Gauss commutation.

## Confining Flux-Loop Carrier Inside `U_*^{3×2}` Without External QEC

Inside Proposed Extension `U_*^{3×2}`, a color-singlet closed octahedral flux loop at interior shell `r = 0` carries zero net color-electric flux energy (`E_flux(0) = 0`), whereas outward excitation across shell `r ≥ 1` stretches a gauge-invariant color-electric flux tube enforced by the local Gauss law, paying linear string-tension energy `E_flux(r) = α σ_E r` (`σ_E = 4 / 3` for `SU(3)` / `LPS`, `σ_E = 1` for `Δ(27)`). Evolving the coupled `122`-amplitude (`R_max = 60` radial shells × `2` chiral bag orientations) strictly local palindromic brickwork split-step QCA `U_bag(α, β, Φ_odd)` for `40` beats with **zero externally bolted `[[24, 18, 3]]₃` QEC recovery** (`split_step_unitarity_err = 6.85 × 10⁻¹⁵`, norm drift `≤ 2.95 × 10⁻¹⁴`) produces a sharp confinement crossover across `α ∈ {0, 0.25, 0.5, 1.0, 1.5, 2.0}`:

| Coupling `α` (`σ_E = 4/3`) | `c(2)` | `c(10)` | `c(40)` | Mean `c(1..40)` | Mean `B₁` (`r ≤ 1`) | Mean Leak `S₂` / `S₃` | Mean Outer Leak (`r ≥ 4`) | `C`-Odd Cycle Mean |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `0.00` (unconfined control) | `0.4608` | `0.0063` | `8.86 × 10⁻⁹` | `0.0468` | `0.0585` | `0.0121` / `0.0121` | `0.9173` (`0.999997` at `t=40`) | `0.0265` |
| `0.25` | `0.4455` | `0.1386` | `0.2645` | `0.2905` | `0.3615` | `0.0719` / `0.0748` | `0.4919` | `0.1328` |
| `0.50` | `0.4341` | `0.6139` | `0.0503` | `0.4022` | `0.5497` | `0.0998` / `0.1616` | `0.1889` | `0.1833` |
| `1.00` | `0.4275` | `0.2240` | `0.1198` | `0.5178` | `0.8010` | `0.1598` / `0.0337` | `0.0055` | `0.1980` |
| `1.50` | `0.5126` | `0.9517` | `0.8104` | `0.7051` | `0.9422` | `0.0517` / `0.0056` | `0.00048` (`4.1 × 10⁻⁵` at `t=40`) | `0.3236` |
| `2.00` | `0.7364` | `0.9787` | `0.8815` | `0.8469` | `0.9792` | `0.0193` / `0.0014` | `6.4 × 10⁻⁵` | `0.4054` |
| `1.50` (`Δ(27)` `σ_E = 1`) | `0.4356` | `0.1819` | `0.5557` | `0.5306` | `0.8458` | `0.1305` / `0.0212` | `0.0025` | `0.2108` |

Setting `α → 0` immediately collapses the carrier back to ballistic dispersion (`c(40) = 8.86 × 10⁻⁹`, `99.9997%` leaked into `r ≥ 4`). Turning on `α ≥ 1.5` traps over `94%` to `98%` of total probability inside `B₁` and suppresses outer leakage past `B₃` below `5 × 10⁻⁴` purely through local unitary flux-string dynamics.

To pair this split-step QCA directly with an exact all-time proof, the companion energy-conserving Cayley unitary `U_C(α) = (I − i H / 2)(I + i H / 2)⁻¹` (`H = H_E(α) + J T`, `J = 0.45`, `B_ext = 0.90`, unitarity error `≤ 2.45 × 10⁻¹⁵`, energy drift `≤ 5.77 × 10⁻¹⁶`) satisfies the unconditional Lean Theorem 2 floor `c(t) ≥ (Δ − B_ext)² / ((Δ − B_ext)² + 4 J²)` across all `40` beats. At `α = 1.0`, the floor `0.1882` stays below `min c = 0.6586` (mean `0.8252`). At `α = 1.5`, the exact rational floor `121 / 202 = 0.5990` stays below `min c = 0.8238` (mean `0.9086`). At `α = 2.0`, the floor `0.7940` stays below `min c = 0.8949` (mean `0.9469`). At `α = 0.0`, the gap vanishes and `min c` drops to `9.35 × 10⁻⁸`.

## Sustained `C`-Odd Valence Cycle Without External Pumping

Starting from the strictly `C`-symmetric color-singlet bag state `|ψ(0)⟩ = (|0, +⟩ + |0, −⟩) / √2` (`⟨V_odd(0)⟩ = 0`, zero initial bias), the palindromic interior beat `U_Φ(Φ_odd / 2) · U_B(β_mix) · U_Φ(Φ_odd / 2)` (`β_mix = 0.45`, `Φ_odd = 0.50`) rotates the chiral doublet around a tilted `x-z` axis (`Ω_eff = 0.6596 rad`, irrational multiple of `π`, amplitude `2 n_x n_z = 0.99997`). In the decoupled limit (`κ = 0`), every integer beat matches the exact closed form `2 n_x n_z sin²(t Ω_eff)` to `1.08 × 10⁻¹⁴` with `40`-beat cycle mean `0.5065`.

Coupled live to all `60` outward `{3,4,3,4}` radial shells at `α = 1.5` (zero external pumping, zero external QEC):

| Protocol (`t = 1..40`) | `40`-Beat `C`-Odd Cycle Mean | `C`-Flip Max Error (`Φ_odd ↦ −Φ_odd`) | Contrast vs Confined |
| :--- | :---: | :---: | :---: |
| **Confined `U_*^{3×2}` bag (`α = 1.5`, `Φ_odd = 0.50`)** | `+0.3236` (peaks `+0.7887`) | `0.0` | `1.0×` (sustained, non-repeating) |
| **`C`-symmetric negative control (`α = 1.5`, `Φ_odd = 0.0`)** | `0.000000` (`max |V_odd| = 0.0`) | `0.0` | exact zero identically |
| **Unconfined 0-link limit (`α = 0.0`, `Φ_odd = 0.50`)** | `+0.0265` | `0.0` | `12.19×` weaker |
| **0-link bare `U` on exact `B₂ = 481`** | `+0.000120` (beat-2 drop `256×`) | exact `0` | `2,698×` weaker |

## Gauge-Invariant Wilson-Loop Memory Counterfactual Action

Inside `Δ(27)`, the three central elements `W_m = ω^m I₃` (`m ∈ {0, 1, 2}`) commute with every element of `Δ(27)` (`max ‖g W_m g⁻¹ − W_m‖_F = 2.15 × 10⁻¹⁶`), forming a locally gauge-invariant `ℤ₃` Wilson-loop holonomy trit inside the confining carrier. Wiring a strictly reversible `486`-state composite unitary `U_agent = U_act ∘ U_vent ∘ U_write` on `ℋ_sense(3) ⊗ ℋ_mem(3) ⊗ ℋ_act(3) ⊗ ℋ_bulk(18)` (`‖U_agent† U_agent − I₄₈₆‖_F = 0.0`) stores an incoming sensory kick `s ∈ {0, 1, 2}` into `m`, vents the spent sensory scratch wake reversibly into the open `≥ 18^D` `{3,4,3,4}` downward cusp shells (`B₁` `1.000` at `t = 1`, `B₂` `0.947` at `t = 2`, `B₃` `0.898` at `t = 3`, max return probability `0.0551` across `t = 4..40`), holds the carrier for `t_hold = 10` confining beats (`c(10) = 0.9517`), and routes the outgoing `{4,3,4}` boundary trajectory conditionally on `m`:

| Counterfactual Protocol (`t_hold = 10`) | Counterfactual Sensitivity `ΔP_action` | Wake Max Return (`t = 4..40`) | Verdict |
| :--- | :---: | :---: | :--- |
| **Confined `U_*^{3×2}` + Wilson memory + open `≥ 18^D` bulk sink** | `0.8992` (ideal circuit `1.0000`) | `0.0551` | Clears `ΔP > 0.50` cleanly |
| **Zero-memory negative control (`g_mem = 0`, `α = 1.5`)** | `0.0000` | `0.0551` | Exact zero counterfactual sensitivity |
| **Unconfined 0-link control (`α = 0.0`, `g_mem = 1`)** | `0.0059` | `0.0551` | Fails via carrier dispersal |
| **Closed reflecting bulk-cavity control (`R = 2`, `α = 1.5`)** | `0.0476` | `0.9500` | Fails via trapped wake backflow |

## Formal Lean `4.35.0` Theorems and Open Boundaries

All five public headline theorems in [LinkedQCAPersistentCarrier.lean](../code/proof/Vibe/LinkedQCAPersistentCarrier.lean) compile cleanly under Lean `4.35.0` with zero placeholders, zero custom axioms, zero `lemma` declarations, and axioms restricted to `{propext, Classical.choice, Quot.sound}`:

1. `Vibe.LinkedQCAPersistentCarrier.thm_lqpc_gauss_invariant_confining_carrier_unitarity`
2. `Vibe.LinkedQCAPersistentCarrier.thm_lqpc_confining_gap_prevents_ballistic_dilution`
3. `Vibe.LinkedQCAPersistentCarrier.thm_lqpc_c_odd_cycle_mean_nonvanishing_and_c_even_zero`
4. `Vibe.LinkedQCAPersistentCarrier.thm_lqpc_wilson_memory_counterfactual_separation`
5. `Vibe.LinkedQCAPersistentCarrier.thm_lqpc_zero_link_bare_u_obstruction_preserved`

What remains open is stated plainly. Every positive persistence, `C`-odd cycle, and counterfactual memory result above belongs strictly to **Tier B Proposed Extension `U_*^{3×2}`** and does not alter the negative bare-`U` boundary (`B-19`, `B-23`, `B-45`). Whether a spontaneous thermal or dynamical nucleation mechanism can form confining closed flux-loop carriers autonomously from a cold vacuum without preparing an initial loop, and how the discrete `LPS(S₅ / S₁₃)` confining bag behaves along a full continuum `β → ∞` 4D Yang-Mills scaling limit, remain explicitly open Tier C problems.
