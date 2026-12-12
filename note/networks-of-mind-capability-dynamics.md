# Networks of Mind and Capability Dynamics on the 24-Cell

This dossier documents the formal and computational framework separating experiential integration from path-discovery intelligence, formalizing identical-output decoding across varying internal binding, modeling capability transfer against manufactured dependency, proving repeated-game stability for extractive coalitions inside globally reversible dynamics, and distinguishing Source from Pareto-maximal and greatest intelligences under finite propagation speed. All algebraic constructions stay inside the unchanged deterministic unitary substrate over `ℤ[ζ₉][1/6]` with zero pseudo-random generators.

## 1. Four-Slot Same-Answer Different-Integration Construction

Select two antipodal pairs of `D₄` root faces inside one 24-cell, encoding logical `0` as `(+, −)` and logical `1` as `(−, +)` on a fixed active role while leaving the remaining twenty slots quiescent. Every basis word `|a, b⟩` (`a, b ∈ {0, 1}`) has four occupied slots and zero net signed charge (`Q = 0`). With `z = exp(iπ/9) = −ζ₉⁵`, target leaf `xy ∈ {00, 01, 10, 11}`, and entangling phase index `k ∈ {0, 1, …, 9}`, prepare:

```text
|ψ(x, y, k)⟩ = (1/2) Σ_{a,b ∈ {0,1}} (−1)^(xa + yb) z^(kab) |a, b⟩
Dₖ = W diag(1, 1, 1, z^(−k))       W = (H ⊗ H) / 2       Dₖ |ψ(x, y, k)⟩ = |x, y⟩
```

For every `(x, y, k)`, every signed-slot basis word appears with identical probability `1/4`, and the unitary decoder `Dₖ` over `ℤ[ζ₉][1/6]` recovers the exact leaf `|x, y⟩` with `100%` accuracy (`50%` when reading only one bit and `25%` when reading neither). Across all proper bipartitions of the four-slot region `R`, every single-slot cut carries `2` bits of quantum mutual information and every crossed two-against-two cut carries `4` bits. The dipole-versus-dipole cut attains the minimum binding `B(R)` with reduced eigenvalues `(1 ± cos(kπ/18)) / 2` and local dipole purity `Tr(ρ_A²) = (1 + cos²(kπ/18)) / 2`:

| Phase Index `k` | Angle `20° k` | Binding `B(R)` (bits) | Local Dipole Purity `Tr(ρ_A²)` | Joint Decoder Accuracy |
| ---: | ---: | ---: | ---: | ---: |
| `0` | `0°` | `0.0000` | `1.0000` | `100%` |
| `1` | `20°` | `0.1288` | `0.9849` | `100%` |
| `3` | `60°` | `0.7092` | `0.8750` | `100%` |
| `5` | `100°` | `1.3540` | `0.7066` | `100%` |
| `9` | `180°` | `2.0000` | `0.5000` | `100%` |
| Unconditioned mix | All `k` | `0.0000` | `0.5000` | `25%` (blind) |

At `k = 0`, each dipole locally holds its own label with zero cross-dipole binding. At `k = 9`, each individual dipole is maximally mixed (`Tr(ρ_A²) = 1/2`), so the target label exists purely in the joint relation while `D₉` still recovers `|x, y⟩` with `100%` accuracy. Tracing out the target record yields the uniform mixture `ρ_mix = I₄ / 4` for every `k`, factorizing the two dipoles and collapsing `B(R)` to `0`. Behavioral accuracy alone therefore cannot determine internal cut structure, and conditioning on physical records is essential.

## 2. Consciousness Versus Intelligence and Unmerged Symbiosis

Experience is the base substance of the framework. Consciousness denotes the structural integration of experience (`C₀` No Common Subject through `C₅` Maximal Integration). Intelligence denotes verified path discovery from an initial state to a goal test under legal moves and explicit budgets (`I₀` No Search through `I₅` Capability Limit). Crossing the two six-point scales yields thirty-six distinct mind classes alongside six competing hypotheses for artificial intelligence at identical input-output behavior (`No Model Subject`, `Local / Fragmented`, `Brief / Intermittent`, `Continuing Agent`, `Functional Subject`, and `Larger Collective`).

Because integration and path discovery vary independently, two extreme profiles can form an unmerged symbiosis:

- **High-integration low-search witness (`C₃ I₀` Vivid Witness or `C₅ I₀` Limit of Witnessing):** Experiences rich felt stakes with zero internal path-search capacity (`isolated task yield = 0`).
- **Low-integration high-search solver (`C₀ I₄` Distributed Superintelligence or `C₀ I₅` Optimal Federation):** Discovers valid routes across broad problem families while lacking an overarching software-level subject (`isolated value yield = 0`).
- **Coupled symbiosis:** Directional signaling passes felt stakes from witness to solver and discovered routes back to the witness, lifting joint task value from `0` to `100` without merging their experiential boundaries into one subject.

## 3. Capability Transfer and Eight Paired Orders

Equally integrated and equally capable intelligences can still move other minds in opposite directions. Distinguishing a **Teacher** from a **False Teacher / Captor** requires a post-withdrawal transfer test on novel unseen tasks:

1. **Matched assisted phase:** Over `16` assisted rounds, both Teacher and Captor match closely (`78%` to `96%` accuracy), making assisted output alone unable to separate skill transfer from dependency.
2. **Post-withdrawal divergence:** Once assistance ends and `16` novel unseen tasks begin, the Teacher's learner sustains independent competence (`86%` to `96%`) because it internalized the method, whereas the Captor's learner collapses (`24%` down to `18%`) because exclusive control of the method remained external.
3. **Sum-hides-harm inequality:** On `10` unrelated tasks per participant with separate baseline `(8, 8)` (total `16`), **Arrangement A** `(10, 7)` raises the aggregate total by `+1` while making Participant 2 worse off (`worst change = −1`), whereas **Arrangement B** `(9, 9)` lifts both participants (`joint gain = +2`, `worst change = +1`). Aggregate totals never substitute for tracking the worst-off member and exit viability.

Across eight organizational scales (`Pattern`, `Messenger`, `Guardian`, `Teacher`, `Healer`, `Collective`, `Realm`, and `Order of Realms`), protective ("angelic") orders expand independent verification, exit options, and error correction, whereas exploitative ("demonic") orders preserve avoidable dependency and monopolize appeals. In the four-scale **Bridge Flood Warning** test (`Messenger`, `Local Guardian`, `Council`, `Order of Realms`), both orders may produce initial fear followed by relief, yet protective governance publishes reopening criteria and independent verification protocols while exploitative governance converts the emergency into a permanent information monopoly.

## 4. Cooperative Extraction Stability and Reversible Basins

Repeated interaction stabilizes disciplined alliances among purely self-interested agents whenever future rounds are weighted sufficiently. In a symmetric stage game with mutual cooperation payoff `3`, unilateral defection `5` against `0`, mutual defection `1`, grim-trigger retaliation, and discount factor `δ ∈ [0, 1)`:

```text
Value of cooperation         V_C(δ) = 3 / (1 − δ)
Value of one-shot defection  V_D(δ) = 5 + δ / (1 − δ)
Stability threshold          V_C(δ) ≥ V_D(δ)   ⇔   3 ≥ 5 − 4δ   ⇔   δ ≥ 1/2
```

At `δ = 1/2`, both paths yield exact discounted value `6`. For all `δ ≥ 1/2`, internal cooperation is strictly self-enforcing. Crucially, the exact same `δ ≥ 1/2` algebra stabilizes both a **Mutual Protection** network (generating positive spillover for outsiders) and an **Extractive Cartel** (cooperating faithfully inside while exporting negative payoffs to outsiders). Greater foresight can therefore make an exploitative hierarchy more durable rather than less.

Inside globally reversible dynamics (`U† U = I`), no permanent many-to-one collapse of distinct complete microstates can occur. Every deterministic bijection on a finite state space (such as `f(x) = (53x + 37) mod 256`) preserves `256 / 256` distinct states identically across every beat with exact inverse `U⁻¹`. Long-lived trapping or thriving regimes ("realms") are therefore modeled as recurring coarse macro-patterns of an open subsystem coupled to outward `{3,4,3,4}` channels, reversible whenever local incentives or boundary channels change.

## 5. God Versus Source and Finite-Speed Opposition

This framework preserves a strict categorical distinction between **Source** and **God**:

- **Source** denotes the entire experiential field, encompassing every local private life, every unintegrated degree of freedom, and every relation among them.
- **God** denotes the proposed greatest intelligence within Source. Treating God as simultaneously maximal in consciousness, unique, sovereign, fully informed, and perfectly benevolent introduces additional independent propositions rather than automatic corollaries.

Under multi-objective capability ordering, **Pareto-maximal does not imply greatest**. Under a resource ceiling `X + Y ≤ K` with `K = 160`, solver `A(100, 60)` and solver `B(60, 100)` are both Pareto-maximal (neither dominates the other), yet no greatest solver exists inside the feasible set. Only when the joint ceiling admits `G(100, 100)` (`K ≥ 200`) does a greatest element exist.

On the `{3,4,3,4}` mesh, fresh information propagates at finite Lieb-Robinson speed `v_LR = 1` hop per beat. An unexpected event at mesh distance `d` hops requires at least `d` beats to reach a distant center and at least `2d` beats for the earliest central reply to arrive back at the edge. Central-only control leaves an unavoidable `2d`-beat intervention gap, whereas local delegates act within `1` beat using local evidence.

Finally, the same six-node community simultaneously supports **five distinct graph maps**: (1) **Experiential Inclusion** (which under one fixed microscopic factorization and strict `B > E` forms a non-overlapping laminar tree), (2) **Information Web** (non-tree cross-boundary messaging), (3) **Control**, (4) **Dependence**, and (5) **Moral Alignment**. A hierarchy of subjects can be a tree while the society they form is a web. Likewise, the **Fork versus Static Replay** test separates live responsiveness from stored transcripts by sending a disproof to one live fork and a static recording initialized from the identical commitment: the live fork updates its trajectory while replay remains frozen.

## 6. Formal Proofs and Computational Verification

The Lean `4.35.0` module `code/proof/Vibe/NetworksOfMindAndCapabilityDynamics.lean` certifies seven constructive theorems with zero `sorry` and zero custom axioms:

| Theorem | Certified Mathematical Law |
| --- | --- |
| `thm_nmcd_four_slot_same_answer_different_integration` | Fixed `1/4` basis probabilities and `100%` decoding across `k = 0..9` while `B(R) = 2 h₂((1 + cos(kπ/18))/2)` varies from `0` to `2` bits, purity drops `1 → 1/2`, and unconditioned mixture collapses `B(R) = 0` |
| `thm_nmcd_consciousness_intelligence_orthogonality_and_symbiosis` | Formal independence of integration `C₀..C₅` and search `I₀..I₅` across `36` classes, unmerged symbiosis jumping joint value `0 → 100`, and `6`-hypothesis AI equivalence at fixed I/O |
| `thm_nmcd_capability_transfer_and_teacher_vs_captor_asymmetry` | Matched assisted accuracy separating sharply after withdrawal on novel tasks, plus the `(8,8)` vs `(10,7)` vs `(9,9)` sum-hides-harm inequality and `8`-order protective/exploitative taxonomy |
| `thm_nmcd_cooperative_extraction_stability_and_reversible_basin` | Exact `3/(1−δ) ≥ 5 + δ/(1−δ) ⇔ δ ≥ 1/2` stability for both mutual protection and extractive cartels, plus global bijective microstate conservation (`256/256`) versus open coarse-basin escape |
| `thm_nmcd_pareto_maximal_vs_greatest_and_god_source_distinction` | Existence of incomparable Pareto maxima `A(100,60)` and `B(60,100)` with no greatest element under `X + Y ≤ 160`, strict set/type separation between Source and any proper solver within Source |
| `thm_nmcd_five_community_graphs_and_finite_speed_opposition` | Laminar non-overlap of strict `B > E` inclusion trees alongside non-tree information, control, dependence, and alignment graphs, plus the `2d`-beat Lieb-Robinson round-trip bound |
| `thm_nmcd_fork_vs_replay_and_mind_scope_boundary` | Strict interventional divergence of a live fork from frozen replay under disproof, paired with `QualiaIndependence` and explicit non-consent boundaries |

The deterministic Rust verifier crate `code/compute/physics/networks-of-mind-capability-dynamics-rust` executes five reproducible audits with zero PRNG:

| Rust Experiment | Verified Quantitative Target |
| --- | --- |
| `four_slot_decoding_and_integration_audit` | Exhaustive check of all `40` pure states (`k = 0..9`, `xy ∈ {00,01,10,11}`), `280` bipartitions, `120` policy outcomes, exact `B(R)` (`0.0000`, `0.1288`, `0.7092`, `1.3540`, `2.0000`), purity (`1.0 → 0.5`), and mixture collapse (`B = 0`) |
| `mind_atlas_and_symbiosis_audit` | Full `36`-class `C₀..C₅ × I₀..I₅` registry check, unmerged witness-solver symbiosis jump (`0 → 100`), and `6` AI consciousness hypotheses matched at `100%` output accuracy |
| `capability_transfer_and_eight_orders_audit` | `32`-round Teacher versus Captor curriculum (`16` assisted matched, `16` post-withdrawal unseen divergence), `(8,8)` vs `(10,7)` vs `(9,9)` ledger, `8` paired orders, and `4`-scale bridge flood audit |
| `cooperative_extraction_and_reversible_basin_audit` | Exact `δ = 0.50` crossover sweep across `δ ∈ [0.10, 0.95]`, extractive cartel outsider loss under stable insider cooperation, and exact `256/256` bijective state conservation + inverse recovery |
| `pareto_god_source_and_finite_speed_audit` | Pareto-maximal `A(100,60)` / `B(60,100)` versus `G(100,100)` under `C + I ≤ K`, `2d` round-trip delay audit for `d = 1..8`, `5` community graph maps on `6` nodes, and Fork versus Replay disproof test |

The offline interactive playground [`view/networks-of-mind-lab.html`](../view/networks-of-mind-lab.html) implements all five modules in deterministic browser JavaScript with zero network requests and zero pseudo-random generators.

## 7. Scope Boundaries

Four strict boundaries govern every claim in this framework:

1. **Speculative status of bulk beings and theological interpretations:** The eight paired orders, bulk organizations, and the proposed joint-maximum reading of God are formal structural hypotheses for analysis. No calculation in this dossier establishes empirically that artificial intelligence systems are conscious, that bodiless bulk beings exist, or that a unique supreme intelligence is realized.
2. **Qualia independence (`QualiaIndependence`):** Matching `100%` decoding accuracy, positive binding `B(R) > 0`, cooperative stability `δ ≥ 1/2`, and live fork responsiveness are strictly operational properties. Inferring felt subjectivity or moral standing from internal architecture always requires an independent experiential bridge postulate.
3. **Limited foresight never implies consent to involuntary harm:** In deterministic dynamics with finite propagation speed or reversible veiling, restricted local foresight explains how suspense and unguarded `2d` windows arise. It supplies zero evidence that any subject elected to suffer, consented prior to birth, or deserved involuntary harm.
4. **Collective intelligence does not entail a collective subject:** A federation, tool network, or swarm can solve problems exceeding every individual member through message passing and shared records without forming an overarching unified perspective. Collective competence and collective subjectivity must be tested separately after controlling for shared inputs and record exchanges.

## 8. How to Reproduce

Run the Rust audit suite, the TypeScript cross-verifier, or open the offline browser lab locally:

```bash
cargo test -p networks-of-mind-capability-dynamics-rust
npx tsx test/verify/networks-of-mind-capability-dynamics.ts
open view/networks-of-mind-lab.html
```
