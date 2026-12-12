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

## 2. Four Mathematical Mechanisms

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

## 3. Interactive Verification Lab and Chart 24 Reference Benchmarks

The offline browser workbench [`view/reversible-self-veiling-lab.html`](../view/reversible-self-veiling-lab.html) implements all four mechanisms with zero external dependencies and zero pseudo-random number generators:

1. **24-Port `D₄` Swap Register:** Visualizes the `12` antipodal port pairs, applies `S_veil` and reunion `S_veil² = I` live, and checks `Δ‖ψ‖² = 0` and exact register identity.
2. **Causal Interventional Test:** Compares Live Steering against Sealed Playback across all `64` deterministic worlds under `c₀ → c'` value perturbations.
3. **Competence-Mystery Frontier and `7 × 7` Evolutionary Grid:** Sweeps all `49 × 64 = 3,136` crossings live, highlighting Full Access `(6, 6)`, Zero-Cost Last-Moment `(5, 6)`, Deep Veil `(0, 1)`, and single-step evolutionary lineages vs global peaks as `λ` varies.

Exact 64-world averages on reference Chart `24` (`c₀ = 0.4`, suffix memory order, exact integer-scaled `D₄` swap register):

| Configuration | Controller | `E[U]` (Score) | Loss vs Full | `E[H]` (Bits) | Causal Flex (`flex / 6`) | `Δ‖ψ‖²` |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Full Access `(6, 6)` | Live Steering | `+3.319` | `0.000` | `0.000` | `2.672` | `0.00e+0` |
| Zero-Cost Last-Moment `(5, 6)` | Live Steering | `+3.319` | `0.000` | `0.375` | `2.672` | `0.00e+0` |
| Default Veil `(1, 2)` | Live Steering | `+2.231` | `1.088` | `3.188` | `3.984` | `0.00e+0` |
| Default Veil `(1, 2)` | Sealed Playback | `+2.231` | `1.088` | `3.188` | `0.000` | `0.00e+0` |
| Deep Veil `(0, 1)` | Live Steering | `+1.559` | `1.760` | `3.125` | `3.844` | `0.00e+0` |

At `λ = 0.00`, `(6, 6)` achieves maximum fitness `F = 3.319`. At `λ = 1.20`, the global fitness optimum moves to `(0, 3)` (`F = 7.909`), while a single-step evolutionary lineage initialized at `(6, 6)` stalls at the local peak `(0, 6)` with a `2.059` fitness gap below the global optimum.

## 4. Scope and Open Boundaries

Architecture VI is strictly a formal and computational model of **functional two-level agency** inside deterministic reversible dynamics. Three foundational boundaries remain candidly open:

1. **No libertarian indeterminism:** Every crossing is strictly deterministic once the schedule, chart, partition `(m, h)`, and preference weight `c` are fixed. Once the incoming signal is read at step `t`, conditional action entropy is zero. All pre-decision uncertainty arises strictly from reversible epistemic partitioning across the local shell boundary.
2. **No derivation of subjective personal continuity:** Applying `S_veil² = I` restores the archived register alongside the newly recorded epoch trace, proving mathematical continuity of state and record. Whether the reunited system and the veiled local planner share subjective first-person identity is not derived by register unitarity alone.
3. **`AxiomE` independence preserved:** Neither the `D₄` swap involution nor the causal sensitivity metric proves that a software planner or local circuit possesses phenomenal experience. The mathematics and browser simulator stand completely independently of Vibe Theory's experience-first postulate.
