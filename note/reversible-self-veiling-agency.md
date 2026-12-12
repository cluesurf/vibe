# Architecture VI: Reversible Epistemic Partitioning on `{3,4,3,4}`

This dossier documents **Architecture VI (Reversible Epistemic Partitioning)** as an extension to the five agency architectures analyzed in `FreeWillArchitectures3434` on the 4D `{3,4,3,4}` hyperbolic honeycomb and its 24-port `D₄` root geometry. Architecture VI introduces no modifications to the bare unitary evolution `U`, no stochastic source, and no extension beyond the exact cyclotomic amplitude ring `ℤ[ζ₉][1/6]`.

## 1. Relation to Architectures I to V

In `FreeWillArchitectures3434`, Architectures I through V classify agency mechanisms across the unitarity and no-signaling boundary:

| Architecture | Substrate Change | Mechanism | Boundary Property |
| --- | --- | --- | --- |
| I. Open-Sink Counterfactual | None (`U` unchanged) | Reversible preview circuit venting deliberation wake into `≥ 18^D` radial shells | Strict determinism, epistemic openness only |
| II. Iso-Action Local Unitary | Bubble-gated `F(B)` | Local unitary choice commuting with `Q_B` and `H_0` | Linear zero-signaling, Gisin-Polchinski nonlinear no-go |
| III. Coherent Valence Steering | None (`U` unchanged) | Pre-decoherence unitary steering `M_3` over `ℤ[ζ₉][1/6]` | Concentrates Born weight before decoherence |
| IV. Collapse Firewall | Projective branch | Born-faithful rotated-basis martingale unraveling | Single-trajectory irreversibility |
| V. Two-Boundary Authorship | Boundary pair | Forward/backward `U` and `U⁻¹` compatibility | Grandfather-paradox exclusion, ABL postselection |
| **VI. Reversible Epistemic Partitioning** | **None (`U` unchanged)** | **Unitary `S_veil² = I` swap partitioning between local shell and bulk basket** | **Two-level functional agency, zero erasure, causal split** |

Architecture I proves that a reversible planner inside an unchanged unitary substrate can evaluate counterfactual rollouts and export scratch wake into the exponentially expanding `{3,4,3,4}` bulk. Architecture VI addresses the complementary problem: how a system that already possesses long-horizon foresight can voluntarily restore genuine pre-decision uncertainty, local deliberation, and causal steering without destroying a single bit of information or leaving deterministic unitary dynamics.

## 2. Six Mathematical Mechanisms

### 2.1 Unitary Swap Involution Without Erasure (`S_veil² = I`)

Let the 24 `D₄` root ports (`±e_i ± e_j`, squared norm `2`) be paired antipodally as `12` pairs `(p, p + 12)` for `p ∈ {0, ..., 11}`. Ports `0..11` form the **Active Local Shell** (`6` schedule-memory channels plus `6` planning-horizon channels), and ports `12..23` form the **Bulk Basket** (an isolated register separated by an information barrier or Markov blanket on `{3,4,3,4}`).

For any concealment subset `M_veil ⊆ {0, ..., 11}`, define the block-diagonal swap operator:

```text
S_veil = (⊕_{p ∈ M_veil} SWAP(p, p + 12)) ⊕ I_{rest}
```

Because every entry of `S_veil` belongs to `{0, 1} ⊂ ℤ[ζ₉][1/6]`, the partition satisfies exact algebraic reversibility:

- **Exact involution:** `S_veil² = I_24`, so applying `S_veil` once seals the chosen forecast and horizon channels into the Bulk Basket, and applying `S_veil` again at epoch reunion restores the exact archived register alongside the newly recorded epoch history.
- **Exact unitarity and `ℓ²` norm conservation:** `S_veil† S_veil = I_24` and `‖S_veil ψ‖² - ‖ψ‖² = 0` identically.
- **Zero Landauer erasure:** Concealing foresight relocates amplitudes across orthogonal ports rather than resetting or projecting bits.

### 2.2 Causal Interventional Separation (Live Steering vs Sealed Playback)

Pre-decision choice uncertainty `H(A_t | M_local)` measures how many upcoming decisions remain undetermined by the local memory `M_local` before the current environmental signal arrives. On the deterministic 6-leg, 64-world benchmark (`364` forks, `3` actions per fork, `2^6 = 64` binary schedules), pre-decision uncertainty is necessary for genuine discovery yet **insufficient** to establish live local agency.

Consider two controllers on the exact same schedule `w ∈ {0, ..., 63}` at baseline preference weight `c₀`:

1. **Live Steering:** Reads the current signal from the active shell and executes the depth-`h` dynamic program using local preference weight `c`.
2. **Sealed Playback:** Executes a precomputed read-only tape of the identical baseline action sequence without reading `c`.

At baseline `c₀`, both controllers produce identical trajectories, identical outcomes, and identical pre-decision conditional entropy `H(A_t | M_local)`. The operational separator is a **local causal intervention**: hold the world `w`, chart, and prior trajectory fixed, and perturb the local value weight `c₀ → c'` at step `t`. Under Live Steering, the trajectory forks whenever local preference sensitivity is nonzero (`flex > 0`), whereas Sealed Playback remains rigidly locked to the recorded tape (`flex = 0`, `0 / 6` diverged legs across all `64` worlds). This directly distinguishes causal local steering from epiphenomenal playback inside a deterministic universe.

### 2.3 Pure-Outcome Dominance and Zero-Cost Last-Moment Timing

Evaluate all `49` deterministic policies `(m, h) ∈ {0, ..., 6} × {0, ..., 6}` uniformly across all `64` schedules (`3,136` crossings per chart), committing to `(m, h)` before inspecting `w` so the partition choice itself leaks zero hidden bits. Two exact structural laws govern the Competence-Mystery Pareto frontier:

- **Pure-outcome dominance (`λ = 0`, `cost = 0`):** Full access `(6, 6)` maximizes expected outcome `E[U]` across all `(m, h)`. Any restricted strategy can be simulated by an unrestricted planner, so self-limitation never improves pure outcome utility on its own. Voluntarily selecting a veil requires an additional term in the higher-order objective, such as positive discovery weight `λ > 0`, evaluation cost `cost > 0`, or finite local shell capacity.
- **Zero-cost last-moment timing:** Retaining a contiguous suffix of `m = 5` readings while concealing only the first leg (`(m, h) = (5, 6)`) yields strictly positive pre-decision uncertainty `H(A_0 | M_local) > 0` before leg `0` is read, while achieving the **exact same expected outcome** (`loss = 0`) as full access `(6, 6)` because the concealed reading arrives at the exact moment of decision. By contrast, concealing readings past the decision point (such as Deep Veil `(0, 1)`) trades expected outcome downward to gain high cumulative uncertainty.

### 2.4 Evolutionary Local-Peak Trapping vs Coordinated Multi-Parameter Jump

Under the higher-order fitness objective `F(m, h) = E[U] + λ · E[H]` on the `7 × 7` grid, single-step evolutionary selection (evaluating Manhattan-distance-`1` neighbors `(m ± 1, h)` and `(m, h ± 1)` and advancing only to strictly fitter variants) exhibits regime separation:

- At `λ = 0`, pure-outcome dominance holds and `(6, 6)` is globally optimal.
- For `λ > 0`, the landscape develops strict non-monotonic ridges where a single-step lineage starting from `(6, 6)` or `(0, 0)` can stall at a **local fitness peak** strictly below the global optimum `(m*, h*)`. Reaching the global peak from a trapped basin requires a coordinated multi-parameter jump in `(m, h)`, illustrating the formal gap between myopic local adaptation and higher-order partition selection.

### 2.5 Finite-Speed Latency Veil and Hyperbolic Parallel Branches

At unit Lieb-Robinson propagation speed (`v_LR = 1` cell per beat) on `{3,4,3,4}`, relocating archived foresight to radial graph distance `d_ret` imposes an exact causal round-trip retrieval floor `T_ret = 2 d_ret`. Whenever the decision deadline and epoch duration satisfy the latency veil inequality:

```text
T_decision < 2 d_ret < T_epoch
```

every step `k ≤ T_decision` occurs strictly inside the causal horizon `k < 2 d_ret`, so archived bulk knowledge cannot return before local deliberation finishes without erasing a single bit, while lossless retrieval still completes strictly inside `T_epoch`. Because `{3,4,3,4}` expands at least as `18^D` per radial shell (`18`, `324`, `5,832`, ..., `34,012,224` at `D = 6`), the hyperbolic bulk supplies an exponential number of causally decoupled parallel branches for simultaneous veiled exploration.

### 2.6 Experienced Openness Interior Peak and Zero-Memory Character Persistence

Define integer-scaled experienced openness `F = C × U × A × S / 10^8` across reasoning capacity `C`, pre-decision uncertainty `U`, local autonomy `A`, and lived stakes `S` (each on `0..100`):

- **Boundary collapse:** Setting any single factor (`C`, `U`, `A`, or `S`) to zero collapses `F` identically to `0`.
- **Interior peak dominance:** Across the 6-regime capability spectrum, the self-veiled interior point `(90, 85, 95, 95)` achieves `F = 0.6904125`, beating both the primitive low-reasoning endpoint `(5, 99, 20, 90)` (`F = 0.00891`) and the hyper-predictive omniscient endpoint `(100, 1, 99, 90)` (`F = 0.00891`) by `77.487×`.
- **Zero-memory (`m = 0`) character persistence:** A local policy conditioned strictly on the immediate cue and embedded disposition (`0 = cautious`, `1 = cue-responsive`, `2 = bold`) exhibits `0` dependence flips across all `64` hidden episodic histories while maintaining `100%` disposition fidelity and separating all `3` disposition pairs on witness cues, proving that embedded character persists operationally without episodic recall.

## 3. Verified Exhaustive Rust Benchmark (`100,352` Crossings)

The deterministic Rust verifier crate (`code/compute/physics/reversible-self-veiling-agency-rust`, zero PRNG, zero `unsafe`) audits all four mechanisms exhaustively across `32` payoff regimes, `64` deterministic 6-leg binary tide worlds, and all `49` `(m, h)` veil pairs (`100,352` crossings in full mode, `25,088` across `8` regimes in smoke mode):

- **24-port `D₄` swap involution (`d4_swap_audit`):** Across all `25` active/basket partitions (`k = 0..24` over both `i64` and exact cyclotomic `ℤ[ζ₉]` registers, all `24` `D₄` roots of squared norm `2`), `S_veil² = I`, `erased_bits = 0`, `max_delta_norm_sq = 0`, `max_delta_sum = 0`, exact 4D `D₄` momentum conservation, and lossless reunion after local active-only evolution hold identically.
- **Competence-mystery crossing sweep (`crossing_sweep`):** Averaged across all `32 × 64 = 2,048` regime-world pairs per `(m, h)` point:
  - Full foresight `(6, 6)` achieves expected utility `5.04` with pre-decision entropy `H = 0.0` bits.
  - Zero-cost last-moment timing `(5, 6)` matches full foresight exactly (`5.04`, utility gap `0.0`) while restoring `H = 1.0` bit of pre-decision entropy, and all-leg last-moment disclosure (`last_moment_all_legs`) achieves `5.04` (`0.0` gap) with `H = 6.0` bits across all 6 legs.
  - Deep veil `(1, 3)` trades expected utility down to `3.04` (`4` post-decision unresolved legs) while raising pre-decision entropy to `H = 4.0` bits.
- **Causal interventional separation (`causal_test` at `(m, h) = (2, 4)`, `64` worlds, `384` decisions):** At baseline `c = 0`, Live Steering and Sealed Playback match on `100%` of baseline actions (`1.0000`) with identical pre-decision conditional entropy (`3.0` bits, difference `0.0`). Under value perturbations `c = +1` (bold) and `c = -1` (cautious), Live Steering flips `96 / 384` (`0.2500`) and `128 / 384` (`0.3333`) decisions for a mean live interventional flex of `0.2917` (`7/24`), whereas Sealed Playback flips `0 / 384` in both directions (`0.0000` flex).
- **Evolutionary `7 × 7` fitness landscape (`evolution_sweep`):** At pure outcome (`λ = 0.00`, `cost = 0.00`, `mismatch = 0.00`), full foresight `(6, 6)` uniquely maximizes fitness at `5.04` with `0` local peak traps. Under the discovery-and-cost regime (`λ = 0.65`, `cost = 0.06`, `mismatch = 1.80`), the global optimum moves to the interior self-veiled point `(2, 2)` at fitness `4.69` (beating full foresight `(6, 6)` at `2.88`), while `3` strict Manhattan-distance-`1` local peak traps arise at `(3, 3)` (`F = 4.24`, jump gain `+0.45`), `(4, 4)` (`F = 3.67`, jump gain `+1.02`), and `(5, 5)` (`F = 2.98`, jump gain `+1.71`), each strictly fitter than all four orthogonal neighbors yet requiring a coordinated multi-parameter jump to reach `(2, 2)`.
- **Lieb-Robinson latency veil and hyperbolic branches (`latency_veil_audit`):** Verifies `T_decision < 2 d_ret < T_epoch` across all `12` radial depths `d_ret = 1..12` (with strict round-trip monotonicity) and exact `18^D` parallel branch capacity from `D = 1` (`18`) through `D = 6` (`34,012,224`).
- **Experienced openness and character persistence (`openness_and_character_audit`):** Verifies exact boundary collapse, interior peak `F = 0.6904125` (`77.487×` above primitive `0.00891` and hyper-predictive `0.00891`), and zero-memory (`m = 0`) character persistence across all `64` hidden histories (`0` history flips, `1.0000` disposition fidelity, `3 / 3` pairs separated).

| Rust Benchmark Metric (`results-full.json`) | Point / Regime | Expected Utility / Fitness | Pre-Decision `H` (Bits) | Causal Flex / Traps |
| --- | --- | ---: | ---: | --- |
| Full Foresight | `(6, 6)` across `32 × 64` | `5.04` | `0.0` | `0` unresolved legs |
| Last-Moment Timing | `(5, 6)` (`1` leg) / all `6` legs | `5.04` (`0.0` loss) | `1.0` / `6.0` | `0` unresolved legs |
| Deep Veil | `(1, 3)` across `32 × 64` | `3.04` | `4.0` | `4` unresolved legs |
| Causal Test (Live vs Sealed) | `(2, 4)`, `384` decisions | `1.0000` baseline match | `3.0` vs `3.0` (`Δ = 0.0`) | `0.2917` live vs `0.0000` sealed |
| Evolutionary Pure Outcome | `λ = 0.00, cost = 0.00` | `5.04` at `(6, 6)` | `0.0` | `0` local peak traps |
| Evolutionary Discovery + Cost | `λ = 0.65, cost = 0.06, w = 1.80` | `4.69` at `(2, 2)` vs `2.88` full | `3.0` | `3` traps: `(3, 3)`, `(4, 4)`, `(5, 5)` |
| Latency Veil + Branches | `d_ret = 1..12`, `D = 1..6` | `12 / 12` veils hold | `2 d_ret` monotone | `18^6 = 34,012,224` branches |
| Openness + Zero-Memory Character | `6` regimes, `64` histories | `0.6904125` (`77.487×` peak) | `0` history flips | `1.0000` fidelity (`3 / 3` pairs) |

## 4. Interactive Verification Lab (Single-Regime Chart 24 Model)

The offline browser workbench [`view/reversible-self-veiling-lab.html`](../view/reversible-self-veiling-lab.html) implements a separate single-regime 3-action interactive model (Chart `24`, `364` decision forks, `c₀ = 0.4`, suffix memory order, `49 × 64 = 3,136` crossings, and linear fitness `F(m, h) = E[U] + λ · E[H]`) with zero external dependencies and zero pseudo-random number generators so all four mechanisms can be manipulated directly in the browser. Its numerical scores differ from the 32-regime binary crossing ensemble in Section 3 because it uses a single 3-action payoff tree rather than averaging across 32 binary tide regimes, while exhibiting the exact same qualitative laws:

1. **24-Port `D₄` Swap Register:** Visualizes the `12` antipodal port pairs, applies `S_veil` and reunion `S_veil² = I` live, and checks `Δ‖ψ‖² = 0` and exact register identity.
2. **Causal Interventional Test:** Compares Live Steering against Sealed Playback across all `64` deterministic worlds under `c₀ → c'` value perturbations.
3. **Competence-Mystery Frontier and `7 × 7` Evolutionary Grid:** Sweeps all `49 × 64 = 3,136` Chart `24` crossings live, highlighting Full Access `(6, 6)`, Zero-Cost Last-Moment `(5, 6)`, Deep Veil `(0, 1)`, and single-step evolutionary lineages vs global peaks as `λ` varies.

Exact 64-world averages on the browser playground's single-regime Chart `24` model (`c₀ = 0.4`, suffix memory order, exact integer-scaled `D₄` swap register):

| Configuration (Chart 24 Playground) | Controller | `E[U]` (Score) | Loss vs Full | `E[H]` (Bits) | Causal Flex (`flex / 6`) | `Δ‖ψ‖²` |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Full Access `(6, 6)` | Live Steering | `+3.319` | `0.000` | `0.000` | `2.672` | `0.00e+0` |
| Zero-Cost Last-Moment `(5, 6)` | Live Steering | `+3.319` | `0.000` | `0.375` | `2.672` | `0.00e+0` |
| Default Veil `(1, 2)` | Live Steering | `+2.231` | `1.088` | `3.188` | `3.984` | `0.00e+0` |
| Default Veil `(1, 2)` | Sealed Playback | `+2.231` | `1.088` | `3.188` | `0.000` | `0.00e+0` |
| Deep Veil `(0, 1)` | Live Steering | `+1.559` | `1.760` | `3.125` | `3.844` | `0.00e+0` |

On the Chart `24` playground, at `λ = 0.00`, `(6, 6)` achieves maximum fitness `F = 3.319`. At `λ = 1.20`, the global fitness optimum moves to `(0, 3)` (`F = 7.909`), while a single-step evolutionary lineage initialized at `(6, 6)` stalls at the local peak `(0, 6)` with a `2.059` fitness gap below the global optimum.

## 5. Scope and Open Boundaries

Architecture VI is strictly a formal and computational model of **functional two-level agency** inside deterministic reversible dynamics. Three foundational boundaries remain candidly open:

1. **No libertarian indeterminism:** Every crossing is strictly deterministic once the schedule, chart, partition `(m, h)`, and preference weight `c` are fixed. Once the incoming signal is read at step `t`, conditional action entropy is zero. All pre-decision uncertainty arises strictly from reversible epistemic partitioning across the local shell boundary.
2. **No derivation of subjective personal continuity:** Applying `S_veil² = I` restores the archived register alongside the newly recorded epoch trace, proving mathematical continuity of state and record. Whether the reunited system and the veiled local planner share subjective first-person identity is not derived by register unitarity alone.
3. **`AxiomE` independence preserved:** Neither the `D₄` swap involution nor the causal sensitivity metric proves that a software planner or local circuit possesses phenomenal experience. The mathematics and browser simulator stand completely independently of Vibe Theory's experience-first postulate.
