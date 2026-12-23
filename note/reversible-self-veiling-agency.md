# Architecture VI: Reversible Epistemic Partitioning on $`\{3,4,3,4\}`$

This dossier documents **Architecture VI (Reversible Epistemic Partitioning)** as an extension to the five agency architectures classified in `FreeWillArchitectures3434` (the companion Lean 4 module classifying deterministic and indeterministic agency architectures on the 4D $`\{3,4,3,4\}`$ hyperbolic honeycomb and its 24-port $`D_4`$ root geometry). Architecture VI introduces no modifications to the bare unitary evolution $`U`$, no stochastic source, and no extension beyond the exact cyclotomic amplitude ring $`\mathbb{Z}[\zeta_9][1/6]`$.

## 1. Relation to Architectures I to V

In `FreeWillArchitectures3434`, Architectures I through V classify agency mechanisms across the unitarity and no-signaling boundary:

| Architecture | Substrate Change | Mechanism | Boundary Property |
| --- | --- | --- | --- |
| I. Open-Sink Counterfactual | None ($`U`$ unchanged) | Reversible preview circuit venting deliberation wake into $`\ge 18^D`$ radial shells | Strict determinism, epistemic openness only |
| II. Iso-Action Local Unitary | Bubble-gated $`F(B)`$ (bubble-localized operator) | Local unitary choice commuting with bubble charge $`Q_B`$ and free Hamiltonian $`H_0`$ | Linear zero-signaling, Gisin-Polchinski nonlinear no-go |
| III. Coherent Valence Steering | None ($`U`$ unchanged) | Pre-decoherence unitary steering $`M_3`$ (3-branch mixer) over $`\mathbb{Z}[\zeta_9][1/6]`$ | Concentrates Born weight before decoherence |
| IV. Collapse Firewall | Projective branch | Born-faithful rotated-basis martingale unraveling | Single-trajectory irreversibility |
| V. Two-Boundary Authorship | Boundary pair | Forward/backward $`U`$ and $`U^{-1}`$ compatibility | Grandfather-paradox exclusion, ABL (Aharonov-Bergmann-Lebowitz) postselection |
| **VI. Reversible Epistemic Partitioning** | **None ($`U`$ unchanged)** | **Unitary $`S_{\mathrm{veil}}^2 = I_{48}`$ swap partitioning between local shell and bulk basket** | **Two-level functional agency, zero erasure, causal split** |

Architecture I shows that a reversible planner inside an unchanged unitary substrate can evaluate counterfactual rollouts and export scratch wake into the fixed outward-branching $`\{3,4,3,4\}`$ bulk. Architecture VI addresses the complementary problem: how a deterministic system that possesses long-horizon foresight can perform objective-driven local epistemic hiding, restoring pre-decision uncertainty, local deliberation, and causal steering under a higher-order objective without erasing a single bit or leaving deterministic reversible dynamics.

## 2. Six Mathematical Mechanisms and Three Distinct Models

To prevent any conflation between proof abstractions, numerical ensembles, and browser visualizations, Architecture VI parameterizes each veil by retained advance-forecast memory $`m \in \{0\text{–}6\}`$ (pre-crossing legs retained in local memory: prefix in Rust, suffix in Chart 24) and planning horizon $`h \in \{0\text{–}6\}`$ (active planning leg cutoff in Rust, counterfactual DP lookahead depth in Chart 24, restricted to $`Fin 5 \times Fin 5`$ in the Lean evolutionary grid) and separates three explicit formal models:

1. **Lean 4 constructive models (`code/proof/Vibe/ReversibleSelfVeilingAgency.lean`):** Exact finite-domain proofs over a 48-port bipartite $`D_4`$ register (`Fin 24` active paired with `Fin 24` basket), a 3-leg `Fin 8` causal separation witness, a 4-leg `Fin 16` timing and outcome-dominance model, and a $`Fin 5 \times Fin 5`$ integer evolutionary grid combining a quadratic mismatch penalty $`-9(m - h)^2`$ with a bilinear planning cost $`-c_{\mathrm{cost}} \cdot m h`$.
2. **Rust 32-regime binary-tide verifier (`code/compute/physics/reversible-self-veiling-agency-rust`):** Exhaustive deterministic 6-leg (64-world) ensemble across 32 binary tide payoff regimes (100,352 crossings) over $`(m, h) \in \{0\text{–}6\}^2`$ using `veiled_leg_action`, prefix memory order, bijective $`\ell^2`$-norm-conserving cyclic shift evolution, multi-`(m, h)` causal sweeps, and multi-parameter evolutionary sweeps over $`F(m, h) = E[U] + \lambda E[H] - c_{\mathrm{cost}} \cdot m h - w_{\mathrm{mis}} (m - h)^2`$, where `c_cost` is the bilinear evaluation cost and `w_mis` is the quadratic mismatch weight.
3. **Interactive Chart 24 browser playground (`view/reversible-self-veiling-lab.html`):** A standalone implementation of Chart 24 (the single-regime 3-action DP benchmark: 364 forks, 64 worlds, 3,136 crossings, baseline local preference weight $`\beta_0 = 0.4`$, suffix memory order, linear fitness $`F(m, h) = E[U] + \lambda E[H]`$ with $`w_{\mathrm{mis}} = 0`$, and a 12-pair single-dock visual projection of the swap register).

### 2.1 Unitary Swap Involution Without Erasure ($`S_{\mathrm{veil}}^2 = I_{48}`$)

In the Lean proof and Rust verifier, the state space is a **48-port bipartite register** pairing an **Active Local Shell** ($`active : Fin 24 \to R`$) with an **Isolated Bulk Basket** ($`basket : Fin 24 \to R`$), where each index $`i \in \{0, \text{–}., 23\}`$ corresponds to the same $`D_4`$ root vector $`r_i`$ ($`\pm e_a \pm e_b`$, squared norm 2) across both halves, plus a reversible lived trajectory record. Between veil entry and reunion, the basket is an isolated register decoupled from the local update circuit.

For any concealment mask $`M_{\mathrm{veil}} \subseteq \{0, \text{–}., 23\}`$, define the matching-index bipartite swap operator `S_veil` exchanging $`active[i] \leftrightarrow basket[i]`$ for $`i \in M_{\mathrm{veil}}`$ and acting as the identity on unmasked indices:

```text
S_veil = (⊕_{i ∈ M_veil} SWAP(active[i], basket[i])) ⊕ I_{rest}
```

Because every entry of `S_veil` belongs to $`\{0, 1\} \subset \mathbb{Z}[\zeta_9][1/6]`$, the partition satisfies exact algebraic reversibility across all 25 active/basket split sizes ($`k = 0\text{–}24`$):

- **Exact involution and bijectivity:** $`S_{\mathrm{veil}}^2 = I_{48}`$, so applying `S_veil` once seals the masked forecast channels into the isolated Bulk Basket, and applying `S_veil` again at epoch reunion restores every masked slot alongside the newly recorded epoch history.
- **Exact unitarity, $`\ell^2`$ norm, and 4D $`D_4`$ momentum conservation:** Because each swapped pair shares the identical $`D_4`$ root $`r_i`$, $`S_{\mathrm{veil}}^{\dagger} S_{\mathrm{veil}} = I_{48}`$, $`\lVert S_{\mathrm{veil}} \psi \rVert^2 - \lVert \psi \rVert^2 = 0`$, total signed charge is invariant, and every component $`\mu \in \{0, 1, 2, 3\}`$ of total $`D_4`$ momentum $`\sum_i (active[i] + basket[i]) r_{i,\mu}`$ is conserved identically.
- **Bijective local epoch evolution and zero Landauer erasure:** During the veiled epoch, the Rust verifier evolves only the active shell via a strictly bijective, $`\ell^2`$-norm-conserving cyclic shift $`out[i] = active[(i + 1) mod 24]`$ with exact two-sided inverse and zero basket coupling ($`erased_{\mathrm{bits}} = 0`$).

### 2.2 Causal Interventional Separation (Live Steering vs Sealed Playback)

Pre-decision choice uncertainty $`H(A_t | M_{\mathrm{local}})`$ measures how many upcoming decisions remain undetermined by the local memory `M_local` before the current environmental signal arrives. Pre-decision uncertainty is necessary for local discovery yet **insufficient** to establish live local agency.

Consider two controllers on the exact same world schedule $`s`$ at baseline local preference weight $`\beta_0`$:

1. **Live Steering:** Reads the active local signal and executes the veiled policy using the live local preference weight $`\beta`$.
2. **Sealed Playback:** Executes a precomputed read-only tape of the identical baseline action sequence without reading $`\beta`$.

At baseline $`\beta_0`$, both controllers produce identical trajectories, identical outcomes, and identical pre-decision conditional entropy $`H(A_t | M_{\mathrm{local}})`$. The operational separator is a **local causal intervention**: hold the world schedule $`s`$, payoff regime, and prior trajectory fixed, and perturb the local value weight $`\beta_0 \to \beta'`$. Under Live Steering, the trajectory forks whenever local preference sensitivity is nonzero ($`flex > 0`$), whereas Sealed Playback remains rigidly locked to the recorded tape ($`flex = 0`$). This directly separates causal local steering from epiphenomenal playback inside deterministic dynamics.

### 2.3 Pure-Outcome Dominance and Zero-Cost Last-Moment Timing

In single-agent fixed-schedule decision problems (excluding multi-agent strategic commitment games where credibly hiding information can alter an opponent's move), evaluating deterministic policies `(m, h)` committed prior to inspecting the world schedule $`s`$ establishes two structural laws:

- **Single-agent pure-outcome dominance ($`\lambda = 0`$, $`c_{\mathrm{cost}} = 0`$, $`w_{\mathrm{mis}} = 0`$):** Full access $`(6, 6)`$ maximizes expected outcome `E[U]` across all `(m, h)` in single-agent fixed-schedule tasks. Because an unrestricted planner can simulate any restricted policy, self-limitation does not raise pure single-agent outcome utility on its own. Selecting a veil requires an explicit higher-order term such as positive discovery weight $`\lambda > 0`$, bilinear evaluation cost $`c_{\mathrm{cost}} > 0`$, or finite local shell capacity.
- **Zero-cost last-moment timing (additive, zero-latency payoffs):** Under additive leg payoffs with zero action-preparation latency, withholding a leg reading until the exact decision instant yields strictly positive pre-decision uncertainty $`H(A_t | M_{\mathrm{local}}) > 0`$ while achieving the **exact same expected outcome** ($`loss = 0`$) as full advance access. By contrast, concealing readings past the decision point trades expected outcome downward to gain higher cumulative uncertainty.

### 2.4 Evolutionary Local-Peak Trapping vs Coordinated Multi-Parameter Jump

On the `(m, h)` veil-parameter grid, single-step evolutionary selection (evaluating Manhattan-distance-1 neighbors $`(m \pm 1, h)`$ and $`(m, h \pm 1)`$ and advancing only to strictly fitter variants) exhibits sharp regime separation:

- At pure outcome ($`\lambda = 0`$, $`c_{\mathrm{cost}} = 0`$, $`w_{\mathrm{mis}} = 0`$), unrestricted foresight is globally optimal with zero local peak traps.
- Under positive discovery weight and cost, interior veils overtake full access even at $`w_{\mathrm{mis}} = 0`$ (for example $`(0, 6)`$ at $`F = 5.79`$ vs 2.88 full in the Rust binary-tide sweep).
- When memory-horizon mismatch carries a quadratic penalty ($`-9(m - h)^2`$ in the Lean $`Fin 5 \times Fin 5`$ model, or $`-w_{\mathrm{mis}}(m - h)^2`$ with $`w_{\mathrm{mis}} = 1.80`$ in the Rust $`7 \times 7`$ sweep) or when non-monotonic 3-action DP interaction occurs (the Chart 24 browser model at $`\lambda = 1.20`$, $`w_{\mathrm{mis}} = 0`$), strict Manhattan-distance-1 local fitness peaks arise strictly below the global interior optimum. Escaping a trapped basin requires a coordinated multi-parameter jump in `(m, h)`.

### 2.5 Finite-Speed Latency Veil and Hyperbolic Bulk Capacity

Taking as external parameters the $`\{3,4,3,4\}`$ structural parameters proved in `FockBeat` (unit Lieb-Robinson propagation speed $`v_{\mathrm{LR}} = 1`$ cell per beat) and `CuspGrowth` (radial shell growth lower bound $`\ge 18^D`$ at depth $`D`$), relocating archived foresight to radial graph distance `d_ret` imposes an exact causal round-trip retrieval floor $`T_{\mathrm{ret}} = 2 d_{\mathrm{ret}}`$. Whenever the decision deadline and epoch duration satisfy the latency veil inequality:

```text
T_decision < 2 d_ret < T_epoch
```

every step $`k \le T_{\mathrm{decision}}`$ occurs strictly inside the causal horizon $`k < 2 d_{\mathrm{ret}}`$, so archived bulk knowledge cannot return before local deliberation finishes without erasing a single bit, while lossless retrieval still completes strictly inside `T_epoch`. The $`\ge 18^D`$ radial shell growth (18, 324, 5,832, ..., 34,012,224 at $`D = 6`$) supplies exponential bulk register capacity for archived sectors at depth $`D`$ (it is a geometric volume bound on available storage shells, not a simulation of simultaneous multi-agent dynamics).

### 2.6 Illustrative Multiplicative Tradeoff Heuristic and Memoryless Policy Check

Two secondary diagnostic checks accompany the main dynamical audits and are deliberately scoped as schematic arithmetic and policy checks rather than physical derivations:

- **Illustrative multiplicative tradeoff heuristic ($`F = C \times U \times A \times S / 10^8`$):** Across four integer-scaled functional factors (`0..100` each) representing reasoning capacity $`C`$, pre-decision uncertainty $`U`$, local autonomy $`A`$, and decision weight $`S`$, setting any single factor to zero collapses $`F`$ identically to 0. Evaluated on 6 hand-chosen schematic capability profiles, the balanced interior profile $`(90, 85, 95, 95)`$ gives $`F = 0.6904125`$, whereas the low-reasoning profile $`(5, 99, 20, 90)`$ and near-certain profile $`(100, 1, 99, 90)`$ both give $`F = 0.00891`$. This ratio is purely illustrative arithmetic on chosen schematic profiles showing boundary-zero collapse versus an interior peak, not an empirical physical measurement.
- **Parameterized memoryless ($`m = 0`$) policy check (`evalZeroMemoryPolicy`):** Evaluating a cue-and-disposition policy ($`0 = cautious`$, $`1 = cue-responsive`$, $`2 = bold`$) across all 64 hidden episodic histories verifies 0 history-dependence flips, 1.0000 policy fidelity, and separation of all `3 / 3` disposition pairs on witness cues, confirming that embedded behavioral dispositions remain distinguishable without episodic state.

## 3. Verified Exhaustive Rust Benchmark (100,352 Crossings)

The deterministic Rust verifier crate (`code/compute/physics/reversible-self-veiling-agency-rust`, zero PRNG, zero `unsafe`) audits all six mechanisms exhaustively across 32 payoff regimes, 64 deterministic 6-leg binary tide worlds, and all 49 `(m, h)` veil pairs (100,352 crossings in full mode, 25,088 across 8 regimes in smoke mode):

- **48-port bipartite $`D_4`$ swap involution and bijective shift (`d4_swap_audit`):** Across all 25 active/basket partitions ($`k = 0\text{–}24`$ over both `i64` and exact cyclotomic $`\mathbb{Z}[\zeta_9]`$ registers, all 24 $`D_4`$ roots of squared norm 2), $`S_{\mathrm{veil}}^2 = I_{48}`$, $`erased_{\mathrm{bits}} = 0`$, `max_delta_norm_sq = 0`, `max_delta_sum = 0`, exact 4D $`D_4`$ momentum conservation, exact two-sided bijectivity and $`\ell^2`$/Hermitian norm conservation of the cyclic local epoch shift (`max_local_epoch_delta_norm_sq = 0`), and lossless reunion hold identically.
- **Competence-mystery crossing sweep (`crossing_sweep`):** Averaged across all $`32 \times 64 = 2{,}048`$ regime-world pairs per `(m, h)` point:
  - Full foresight $`(6, 6)`$ achieves expected utility 5.04 with pre-decision entropy $`H = 0.0`$ bits.
  - Zero-cost last-moment timing $`(5, 6)`$ matches full foresight exactly (5.04, utility gap 0.0) while restoring $`H = 1.0`$ bit of pre-decision entropy, and all-leg last-moment disclosure (`last_moment_all_legs`) achieves 5.04 (0.0 gap) with $`H = 6.0`$ bits across all 6 legs.
  - Deep veil $`(1, 3)`$ trades expected utility down to 3.04 (4 post-decision unresolved legs) while raising pre-decision entropy to $`H = 4.0`$ bits.
- **Multi-point causal interventional separation (`causal_test` across $`(1, 3)`$, $`(2, 4)`$, $`(3, 5)`$, 64 worlds, 384 decisions each):** At every sweep point, Live Steering and Sealed Playback match on 100% of baseline actions (1.0000) with zero baseline entropy difference ($`\Delta = 0.0`$), while Sealed Playback stays at 0.0000 interventional flex under local preference perturbations $`\beta = \pm1`$. Live interventional flex is 0.3750 ($`3/8`$, $`H = 4.0`$ bits) at $`(1, 3)`$, 0.2917 ($`7/24`$, 96/384 bold and 128/384 cautious flips, $`H = 3.0`$ bits) at primary $`(2, 4)`$, and 0.2083 ($`5/24`$, $`H = 2.0`$ bits) at $`(3, 5)`$.
- **Multi-parameter evolutionary $`7 \times 7`$ sweep (`evolution_sweep`):** Sweeping four $`(\lambda, c_{\mathrm{cost}}, w_{\mathrm{mis}})`$ points across the exact $`7 \times 7`$ grid:
  - Pure outcome `(0.00, 0.00, 0.00)`: full foresight $`(6, 6)`$ and last-moment timing $`(5, 6)`$ tie for maximum fitness at 5.04 (with $`(6, 6)`$ selected by the `m + h` tie-breaker) with 0 local peak traps.
  - Zero-mismatch discovery and cost `(0.65, 0.06, 0.00)`: interior veil $`(0, 6)`$ achieves 5.79 (beating $`(6, 6)`$ at 2.88) with 0 traps, isolating the role of mismatch penalty in generating diagonal traps.
  - Primary discovery, cost, and mismatch `(0.65, 0.06, 1.80)`: global optimum moves to interior $`(2, 2)`$ at 4.69 (vs 2.88 full), with 3 interior strict Manhattan-distance-1 local peak traps (scanned over $`1 \le m, h \le 5`$) at $`(3, 3)`$ ($`F = 4.24`$, jump gain $`+0.45`$), $`(4, 4)`$ ($`F = 3.67`$, jump gain $`+1.02`$), and $`(5, 5)`$ ($`F = 2.98`$, jump gain $`+1.71`$).
  - High-discovery ridge `(1.20, 0.06, 1.80)`: global optimum remains at $`(2, 2)`$ at 6.34 (vs 2.88 full), with the same 3 interior strict Manhattan-distance-1 local peak traps (scanned over $`1 \le m, h \le 5`$) at $`(3, 3)`$ ($`F = 5.34`$), $`(4, 4)`$ ($`F = 4.22`$), and $`(5, 5)`$ ($`F = 2.98`$).
- **Lieb-Robinson latency veil and bulk shell capacity (`latency_veil_audit`):** Verifies $`T_{\mathrm{decision}} < 2 d_{\mathrm{ret}} < T_{\mathrm{epoch}}`$ across all 12 radial depths $`d_{\mathrm{ret}} = 1\text{–}12`$ (with strict round-trip monotonicity) and exact $`18^D`$ radial shell capacity floor from $`D = 1`$ (18) through $`D = 6`$ (34,012,224).
- **Schematic tradeoff heuristic and memoryless policy (`openness_and_character_audit`):** Verifies boundary-zero collapse on all 4 factor slots, interior schematic profile $`F = 0.6904125`$ above both endpoint profiles (0.00891), and zero-memory ($`m = 0`$) policy invariance across all 64 hidden histories (0 history flips, 1.0000 fidelity, `3 / 3` disposition pairs separated).

| Rust Benchmark Metric (`results-full.json`) | Point / Regime | Expected Utility / Fitness | Pre-Decision $`H`$ (Bits) | Causal Flex / Traps |
| --- | --- | ---: | ---: | --- |
| Full Foresight | $`(6, 6)`$ across $`32 \times 64`$ | 5.04 | 0.0 | 0 unresolved legs |
| Last-Moment Timing | $`(5, 6)`$ (1 leg) / all 6 legs | 5.04 (0.0 loss) | 1.0 / 6.0 | 0 unresolved legs |
| Deep Veil | $`(1, 3)`$ across $`32 \times 64`$ | 3.04 | 4.0 | 4 unresolved legs |
| Causal Test (Primary + Sweep) | $`(1, 3)`$, $`(2, 4)`$, $`(3, 5)`$ | 1.0000 baseline match | 4.0, 3.0, 2.0 ($`\Delta = 0.0`$) | 0.3750, 0.2917, 0.2083 live vs 0.0000 sealed |
| Evolutionary Pure Outcome | $`\lambda = 0.00, c_{\mathrm{cost}} = 0.00, w_{\mathrm{mis}} = 0.00`$ | 5.04 at $`(6, 6)`$ / $`(5, 6)`$ tie | `0.0 / 1.0` | 0 local peak traps |
| Evolutionary Zero-Mismatch | $`\lambda = 0.65, c_{\mathrm{cost}} = 0.06, w_{\mathrm{mis}} = 0.00`$ | 5.79 at $`(0, 6)`$ vs 2.88 full | 5.0 | 0 local peak traps |
| Evolutionary Discovery + Ridge | $`\lambda = 0.65, c_{\mathrm{cost}} = 0.06, w_{\mathrm{mis}} = 1.80`$ | 4.69 at $`(2, 2)`$ vs 2.88 full | 3.0 | 3 interior traps ($`1 \le m, h \le 5`$): $`(3, 3)`$, $`(4, 4)`$, $`(5, 5)`$ |
| Evolutionary High Discovery | $`\lambda = 1.20, c_{\mathrm{cost}} = 0.06, w_{\mathrm{mis}} = 1.80`$ | 6.34 at $`(2, 2)`$ vs 2.88 full | 3.0 | 3 interior traps ($`1 \le m, h \le 5`$): $`(3, 3)`$, $`(4, 4)`$, $`(5, 5)`$ |
| Latency Veil + Shell Capacity | $`d_{\mathrm{ret}} = 1\text{–}12`$, $`D = 1\text{–}6`$ | `12 / 12` veils hold | $`2 d_{\mathrm{ret}}`$ monotone | $`18^6 = 34{,}012{,}224`$ shell floor |
| Memoryless Policy + Schematic $`F`$ | 64 histories, 6 profiles | $`F = 0.6904125`$ vs 0.00891 | 0 history flips | 1.0000 fidelity (`3 / 3` pairs) |

## 4. Interactive Verification Lab (Single-Regime Chart 24 Model)

The offline browser workbench [`view/reversible-self-veiling-lab.html`](../view/reversible-self-veiling-lab.html) implements the single-regime 3-action DP benchmark (Chart 24, 364 decision forks, baseline local preference weight $`\beta_0 = 0.4`$, suffix memory order, $`49 \times 64 = 3{,}136`$ crossings, and linear fitness $`F(m, h) = E[U] + \lambda \cdot E[H]`$ with $`w_{\mathrm{mis}} = 0`$) with zero external dependencies and zero pseudo-random number generators so the first four mechanisms (Sections 2.1 to 2.4) can be manipulated directly in the browser. For visual compactness on a single 24-port dock canvas, the playground displays a 12-pair single-dock visual projection of the swap register ($`S_{\mathrm{veil}}^2 = I_{24}`$, $`\Delta\lVert \psi \rVert^2 = 0`$), while the full 48-port bipartite $`D_4`$-momentum-conserving register is proved in Lean and verified in Rust. Its numerical scores differ from the 32-regime binary crossing ensemble in Section 3 because it evaluates a single 3-action DP tree with suffix memory order rather than averaging across 32 binary tide regimes with prefix memory order:

1. **Swap Register Projection:** Visualizes the 12 port pairs on a single dock, applies `S_veil` and reunion $`S_{\mathrm{veil}}^2 = I`$ live, and checks $`\Delta\lVert \psi \rVert^2 = 0`$ and exact register identity.
2. **Causal Interventional Test:** Compares Live Steering against Sealed Playback across all 64 deterministic worlds under $`\beta_0 \to \beta'`$ value perturbations.
3. **Competence-Mystery Frontier and $`7 \times 7`$ Evolutionary Grid:** Sweeps all $`49 \times 64 = 3{,}136`$ Chart 24 crossings live, highlighting Full Access $`(6, 6)`$, Zero-Cost Last-Moment $`(5, 6)`$, Deep Veil $`(0, 1)`$, and single-step evolutionary lineages vs global peaks as $`\lambda`$ varies.

Exact 64-world averages on the browser playground's single-regime Chart 24 model ($`\beta_0 = 0.4`$, suffix memory order, $`w_{\mathrm{mis}} = 0`$):

| Configuration (Chart 24 Playground) | Controller | `E[U]` (Score) | Loss vs Full | `E[H]` (Bits) | Causal Flex (`flex / 6`) | $`\Delta\lVert \psi \rVert^2`$ |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Full Access $`(6, 6)`$ | Live Steering | $`+3.319`$ | 0.000 | 0.000 | 2.672 | $`0.00 \times 10^{+0}`$ |
| Zero-Cost Last-Moment $`(5, 6)`$ | Live Steering | $`+3.319`$ | 0.000 | 0.375 | 2.672 | $`0.00 \times 10^{+0}`$ |
| Default Veil $`(1, 2)`$ | Live Steering | $`+2.231`$ | 1.088 | 3.188 | 3.984 | $`0.00 \times 10^{+0}`$ |
| Default Veil $`(1, 2)`$ | Sealed Playback | $`+2.231`$ | 1.088 | 3.188 | 0.000 | $`0.00 \times 10^{+0}`$ |
| Deep Veil $`(0, 1)`$ | Live Steering | $`+1.559`$ | 1.759 | 3.125 | 3.844 | $`0.00 \times 10^{+0}`$ |

On the Chart 24 playground, at $`\lambda = 0.00`$, $`(6, 6)`$ achieves maximum fitness $`F = 3.319`$. At $`\lambda = 1.20`$, the global fitness optimum moves to $`(0, 3)`$ ($`F = 7.909`$), while a single-step evolutionary lineage initialized at $`(6, 6)`$ stalls at the local peak $`(0, 6)`$ with a 2.059 fitness gap below the global optimum.

## 5. Scope and Open Boundaries

Architecture VI is strictly a formal and computational model of **functional two-level agency** inside deterministic reversible dynamics. Three foundational boundaries remain candidly open:

1. **No libertarian indeterminism:** Every crossing is strictly deterministic once the world schedule $`s`$, payoff tree, partition `(m, h)`, and local preference weight $`\beta`$ are fixed. Once the incoming signal is read at step $`t`$, conditional action entropy is zero. All pre-decision uncertainty arises strictly from reversible epistemic partitioning across the local shell boundary.
2. **No derivation of subjective personal continuity:** Applying $`S_{\mathrm{veil}}^2 = I_{48}`$ restores the archived register alongside the newly recorded epoch trace, proving mathematical continuity of state and record. Whether the reunited system and the veiled local planner share subjective first-person identity is not derived by register unitarity alone.
3. **`AxiomE` and `QualiaIndependence` preserved:** `AxiomE` (Vibe Theory's independent experience-first postulate) and `QualiaIndependence` (the formal two-model theorem separating reversible dynamics from phenomenal predicates) remain strictly independent here. Neither the $`D_4`$ swap involution nor the causal sensitivity metric proves that a software planner or local circuit possesses phenomenal experience. The mathematics, Rust verifier, and browser simulator stand completely independently of any experience-first postulate.

## 6. How to Reproduce

Run all commands from the repository root:

```bash
# 1. Run all Rust unit tests (0 warnings)
cargo test -p reversible-self-veiling-agency-rust

# 2. Regenerate deterministic smoke and full JSON artifacts
cargo run --release -p reversible-self-veiling-agency-rust -- --mode smoke --out code/compute/physics/reversible-self-veiling-agency-rust/results-smoke.json
cargo run --release -p reversible-self-veiling-agency-rust -- --mode full --out code/compute/physics/reversible-self-veiling-agency-rust/results-full.json

# 3. Run the 7-gate TypeScript verifier (including canonical SHA-256 check, VM DOM audit, and 10/10 live mutants)
npx tsx test/verify/reversible-self-veiling-agency.ts
npx tsx test/verify/reversible-self-veiling-agency.ts --allow-smoke --json

# 4. Run via the repository reproducibility runner
bash task/reproduce.sh --mode=rust --crate=reversible-self-veiling-agency-rust

# 5. Typecheck the Lean 4 formalization module
lake --dir code/proof build Vibe.ReversibleSelfVeilingAgency
```
