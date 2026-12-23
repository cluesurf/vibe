# Networks of Mind and Capability Dynamics on the 24-Cell

This dossier documents the formal and computational framework separating structural integration from path-discovery intelligence, formalizing identical-output decoding across varying internal binding, modeling capability transfer against manufactured dependency, proving repeated-game stability for extractive coalitions inside globally reversible dynamics, and distinguishing a full state space from Pareto-maximal and greatest-element optima under finite propagation speed. Section 1's four-slot state family and full matched decoder $`D_k`$ operate in the unchanged unitary $`\mathbb{Z}[\zeta_9][1/6]`$ subspace (with Lean proving the $`\mathbb{Q}(i)`$ base and Rust checking $`k = 0\text{–}9`$ plus `Complex64` partial-readout policies), while Sections 2 to 5 are deterministic classical, game-theoretic, bijective, order-theoretic, and graph models with zero pseudo-random generators.

## 1. Four-Slot Same-Answer Different-Integration Construction

Select two antipodal pairs of $`D_4`$ root faces inside one 24-cell, encoding logical 0 as $`(+, -)`$ and logical 1 as $`(-, +)`$ on a fixed active role while leaving the remaining twenty slots quiescent. Every basis word $`|a, b\rangle`$ ($`a, b \in \{0, 1\}`$) has four occupied slots and zero net signed charge ($`Q = 0`$). With $`z = \exp(i\pi/9) = -\zeta_9^5`$, target leaf $`xy \in \{00, 01, 10, 11\}`$, unnormalized $`2 \times 2`$ Walsh-Hadamard matrix $`H_2 = [[1, 1], [1, -1]]`$, and entangling phase index $`k \in \{0, 1, \dots, 9\}`$, prepare:

```text
|ψ(x, y, k)⟩ = (1/2) Σ_{a,b ∈ {0,1}} (−1)^(xa + yb) z^(kab) |a, b⟩
Dₖ = W diag(1, 1, 1, z^(−k))       W = (H₂ ⊗ H₂) / 2 = H_unitary ⊗ H_unitary       Dₖ |ψ(x, y, k)⟩ = |x, y⟩
```

Here $`W`$ has rational entries $`\pm1/2 \in \mathbb{Z}[1/2] \subset \mathbb{Z}[\zeta_9][1/6]`$, so every matched decoder $`D_k`$ stays exact over $`\mathbb{Z}[\zeta_9][1/6]`$. For every `(x, y, k)`, every signed-slot basis word appears with identical probability $`1/4`$, and $`D_k`$ recovers the exact leaf $`|x, y\rangle`$ with 100% accuracy (50% when reading only one bit and 25% when reading neither, evaluated numerically in `Complex64`). Across all proper bipartitions of the four-slot region $`R`$, every single-slot cut carries 2 bits of quantum mutual information and every crossed two-against-two cut carries 4 bits. The dipole-versus-dipole cut attains the minimum binding $`B(R)`$ with reduced eigenvalues $`(1 \pm \cos(k\pi/18)) / 2`$ and local dipole purity $`\mathrm{Tr}(\rho_A^2) = (1 + \cos^2(k\pi/18)) / 2`$:

| Phase Index $`k`$ | Angle $`20^{\circ} k`$ | Binding $`B(R)`$ (bits) | Local Dipole Purity $`\mathrm{Tr}(\rho_A^2)`$ | Joint Decoder Accuracy |
| ---: | ---: | ---: | ---: | ---: |
| 0 | $`0^{\circ}`$ | 0.0000 | 1.0000 | 100% |
| 1 | $`20^{\circ}`$ | 0.1288 | 0.9849 | 100% |
| 3 | $`60^{\circ}`$ | 0.7092 | 0.8750 | 100% |
| 5 | $`100^{\circ}`$ | 1.3540 | 0.7066 | 100% |
| 9 | $`180^{\circ}`$ | 2.0000 | 0.5000 | 100% |
| Unconditioned mix | All $`k`$ | 0.0000 | 0.5000 | 25% (blind) |

At $`k = 0`$, each dipole locally holds its own label with zero cross-dipole binding. At $`k = 9`$, each individual dipole is maximally mixed ($`\mathrm{Tr}(\rho_A^2) = 1/2`$), so the target label exists purely in the joint relation while $`D_9`$ still recovers $`|x, y\rangle`$ with 100% accuracy. Tracing out the target record yields the uniform mixture $`\rho_{\mathrm{mix}} = I_4 / 4`$ for every $`k`$, factorizing the two dipoles and collapsing $`B(R)`$ to 0. Behavioral accuracy alone therefore cannot determine internal cut structure, and conditioning on physical records is essential.

## 2. Consciousness Versus Intelligence and Unmerged Symbiosis

Under Vibe Theory's optional experience-first postulate (`AxiomE`), experience is taken as the base substance of the framework, with consciousness denoting the structural integration of experience ($`C_0`$ No Common Subject through $`C_5`$ Maximal Integration) and intelligence denoting verified path discovery from an initial state to a goal test under legal moves and explicit budgets ($`I_0`$ No Search through $`I_5`$ Capability Limit). Postulate independence holds strictly: the $`C_0\text{–}C_5 \times I_0\text{–}I_5`$ operational classification grid, the six behaviorally identical AI architecture classes, and every Lean and Rust construction in this dossier stand completely independently of `AxiomE`. Crossing the two six-point scales yields thirty-six distinct mind classes alongside six competing hypotheses for artificial intelligence at identical input-output behavior (`No Model Subject`, `Local / Fragmented`, `Brief / Intermittent`, `Continuing Agent`, `Functional Subject`, and `Larger Collective`).

Because integration and path discovery vary independently, two extreme profiles can form an unmerged symbiosis. As a stylized minimal witness, define the multiplicative product $`jointValue(v, s) = v \cdot s`$ alongside the Rust crate's 16-task deterministic valley navigation benchmark (50% witness-alone and 25% solver-alone versus 100% coupled):

- **High-integration low-search witness ($`C_3 I_0`$ Vivid Witness or $`C_5 I_0`$ Limit of Witnessing):** Holds evaluative stakes with zero internal path-search capacity ($`jointValue(10, 0) = 0`$ in the stylized product witness, 50% solo navigation in Rust).
- **Low-integration high-search solver ($`C_0 I_4`$ Distributed Superintelligence or $`C_0 I_5`$ Optimal Federation):** Discovers valid routes across broad problem families while lacking an overarching software-level subject ($`jointValue(0, 10) = 0`$ in the stylized product witness, 25% solo navigation in Rust).
- **Coupled symbiosis:** Directional signaling passes hazard or stake tags from witness to solver and discovered routes back to the witness, lifting the stylized product witness from `0, 0` to 100 ($`jointValue(10, 10) = 100`$) and the 16-task valley navigation rate to 100% without merging their internal boundaries into one subject.

## 3. Capability Transfer and Eight Organizational Scales

Equally integrated and equally capable intelligences can still move other agents in opposite directions. Distinguishing a **Teacher** from a **False Teacher / Captor** requires a post-withdrawal transfer test on novel unseen tasks:

1. **Matched assisted phase:** During 16 assisted rounds, both Teacher and Captor match identically (100% scaffolded accuracy in the deterministic Rust linear-rule audit, and matched 78% to 94% curves in the offline browser lab), making assisted output alone unable to separate skill transfer from dependency.
2. **Post-withdrawal divergence:** Once assistance ends and 16 novel unseen tasks begin, the Teacher's learner sustains independent competence (100% accuracy, `+37.5%` above the 62.5% unassisted baseline in the Rust audit, and 86% to 95% in the browser lab) because it internalized the method, whereas the Captor's learner collapses (25% accuracy, $`-37.5\%`$ below baseline in Rust, and 24% down to 18% in the browser lab) because exclusive control of the method remained external.
3. **Sum-hides-harm inequality (stylized minimal witness):** On 10 unrelated tasks per participant with separate baseline $`(8, 8)`$ (total 16), **Arrangement A** $`(10, 7)`$ raises the aggregate total by $`+1`$ while making Participant 2 worse off ($`worst change = -1`$), whereas **Arrangement B** $`(9, 9)`$ lifts both participants ($`joint gain = +2`$, $`worst change = +1`$). Aggregate totals never substitute for tracking the worst-off member and exit viability.

Across eight organizational scales (`local rule`, `relay`, `monitor`, `educator`, `restorer`, `collective`, `jurisdiction`, and `federation`), protective governance expands independent verification, exit options, and error correction, whereas extractive governance preserves avoidable dependency and monopolizes appeals. In the companion Rust crate, this eight-scale comparison is encoded as a static reference taxonomy table rather than a dynamical simulation. Alongside it, the four-scale **Bridge Flood Warning** benchmark (`relay`, `local monitor`, `council`, `federation`, 24 beats) is a prescribed-schedule schematic scenario whose scripted input delays (2, 4, and 6 beats for protective propagation versus 9, 14, and 18 beats for extractive monopolization) produce 0 versus 48 casualties and 96.5% versus 30.0% infrastructure preservation under its per-beat damage rule.

## 4. Cooperative Extraction Stability and Reversible Basins

Repeated interaction stabilizes disciplined alliances among purely self-interested agents whenever future rounds are weighted sufficiently. In a symmetric stage game with mutual cooperation payoff 3, unilateral defection 5 against 0, mutual defection 1, grim-trigger retaliation, and discount factor $`\delta \in [0, 1)`$:

```text
Value of cooperation         V_C(δ) = 3 / (1 − δ)
Value of one-shot defection  V_D(δ) = 5 + δ / (1 − δ)
Stability threshold          V_C(δ) ≥ V_D(δ)   ⇔   3 ≥ 5 − 4δ   ⇔   δ ≥ 1/2
```

At $`\delta = 1/2`$, both paths yield exact discounted value 6. For all $`\delta \ge 1/2`$, internal cooperation is strictly self-enforcing (for example, at $`\delta = 3/4`$, $`V_C = 12 \ge 8 = V_D`$ while a protective federation yields `+1/round` or $`+4`$ discounted outsider value and an extractive cartel imposes $`-2/round`$ or $`-8`$ discounted outsider loss). Crucially, the exact same $`\delta \ge 1/2`$ algebra stabilizes both a **Mutual Protection** network and an **Extractive Cartel**. Greater foresight can therefore make an exploitative hierarchy more durable rather than less.

Inside globally reversible dynamics ($`U^{\dagger} U = I`$), no permanent many-to-one collapse of distinct complete microstates can occur. Every deterministic bijection on a finite state space (implemented in the Rust audit as a two-region 256-state bijection over 128 steps with an exact involutive portal swap, and visualized in the browser lab via $`f(x) = (53x + 37) mod 256`$) preserves `256 / 256` distinct states identically across every beat with exact inverse $`U^{-1}`$. Long-lived trapping or thriving regimes are therefore modeled as recurring coarse macro-patterns of an open subsystem coupled to outward $`\{3,4,3,4\}`$ channels, escapable at step 1 under reversible boundary intervention without merging any microstates.

## 5. Full State Space Versus Greatest-Element Optima and Finite-Speed Governance

This framework preserves a strict order-theoretic separation between the **full state space** and a putative **unique Pareto-greatest optimizer** operating inside it:

- **Full state space:** The complete ensemble of all local subsystems, private internal trajectories, unintegrated degrees of freedom, and inter-subsystem relations.
- **Unique greatest-element optimizer:** A hypothetical single agent attaining the unique componentwise maximum across all objectives inside the feasible region. Treating such an optimizer as simultaneously attainable, unique, sovereign, fully informed, and protective introduces independent propositions rather than automatic corollaries of the full state space.
- **Optional philosophical mapping:** Readers working within Vibe Theory's optional `AxiomE` vocabulary can map the full state space to `Source` and the putative unique greatest-element optimizer inside it to `God`. All order-theoretic theorems and numerical checks below hold purely as partial-order and constraint results without adopting that vocabulary.

Under multi-objective capability ordering, **Pareto-maximal does not imply greatest**. Under a resource ceiling $`X + Y \le K`$ with $`K = 160`$, solver $`A(100, 60)`$ and solver $`B(60, 100)`$ are both Pareto-maximal (neither dominates the other), yet no greatest solver exists inside the feasible set. Only when the joint ceiling admits $`G(100, 100)`$ ($`K \ge 200`$) does a greatest element exist.

On the $`\{3,4,3,4\}`$ mesh, fresh information propagates at finite Lieb-Robinson speed $`v_{\mathrm{LR}} = 1`$ hop per beat. An unexpected event at mesh distance $`d`$ hops requires at least $`d`$ beats to reach a distant center and at least `2d` beats for the earliest central reply to arrive back at the edge. Central-only control leaves an unavoidable `2d`-beat intervention gap, whereas a 1-hop local delegate ($`d_{\mathrm{local}} = 1`$) closes its detect-and-respond loop in 2 beats using local evidence, saving $`2d - 2`$ beats for every $`d \ge 2`$ (up to 14 beats saved at $`d = 8`$).

Finally, the same six-node community simultaneously supports **five distinct graph maps**: (1) **Experiential Inclusion** (which under one fixed microscopic factorization and strict $`B > E`$ forms a non-overlapping laminar tree), (2) **Information Web** (non-tree cross-boundary messaging), (3) **Control**, (4) **Dependence**, and (5) **Moral Alignment**. A hierarchy of nested regions can be a tree while the society they form is a web. Likewise, the **Fork versus Static Replay** test separates live responsiveness from stored transcripts by sending a disproof to one live fork and a static recording initialized from the identical commitment: the live fork updates its trajectory while replay remains frozen.

## 6. Formal Proofs and Computational Verification

The Lean `4.35.0` module `code/proof/Vibe/NetworksOfMindAndCapabilityDynamics.lean` certifies seven constructive algebraic theorems with zero `sorry` and zero custom axioms, relying only on Lean's standard foundational axioms, with no `open Classical` in the module. Transcendental entropy curves ($`B(R)`$ across intermediate $`k = 1\text{–}8`$), multi-round task simulations, static eight-scale taxonomy comparisons, prescribed-schedule flood benchmarks, and $`N = 6`$ graph distances are audited in the companion Rust crate rather than in Lean. Throughout both tables below, exact algebraic, Hermitian, game-theoretic, bijective, order-theoretic, and graph proofs are distinguished explicitly from stylized minimal witnesses and schematic scenario benchmarks.

| Theorem | Certified Algebraic Law (Lean `4.35.0`) |
| --- | --- |
| `thm_nmcd_four_slot_same_answer_different_integration` | Exact proof over Gaussian rationals $`\mathbb{Q}(i)`$ with $`\vert z\vert ^2 = 1`$: exact 100% recovery under $`D_z`$ and constant $`1/4`$ basis probabilities for all `(x, y, z)`, product-state $`\det M = \det \rho_A = 0`$ at $`z = +1`$ versus maximally mixed $`\rho_A = (1/2) I_2`$ ($`\det \rho_A = 1/4`$) at $`z = -1`$, and exact $`(1/4) I_4`$ unconditioned mixture collapse for every unit $`z`$ |
| `thm_nmcd_consciousness_intelligence_orthogonality_and_symbiosis` | Exact cardinality $`Fintype.card (Fin 6 \times Fin 6) = 36`$ with four distinct corners `(5,0), (0,5), (5,5), (0,0)` and opposing 6-axis `MindVector` profiles, stylized minimal multiplicative witness $`jointValue(10,0) = jointValue(0,10) = 0 < 100 = jointValue(10,10)`$ (and $`vA * sB > 0`$ for all $`vA, sB > 0`$), and 6 distinct `AiConsciousnessModel` variants sharing an identical observable transcript |
| `thm_nmcd_capability_transfer_and_teacher_vs_captor_asymmetry` | Stylized minimal sum-hides-harm witness ($`(8,8)`$ sum 16 / min 8, $`(10,7)`$ sum 17 / min 7, $`(9,9)`$ sum 18 / min 9), matched assisted witness scores $`(9 = 9)`$ separating post-withdrawal (`teacher` $`9 > 4`$ gain $`+5`$ versus `captor` $`3 < 4`$ loss $`-1`$), and 6-cell $`Valence3 \times Orientation2`$ independence |
| `thm_nmcd_cooperative_extraction_stability_and_reversible_basin` | Exact game-theoretic biconditional $`3/(1-\delta) \ge 5 + \delta/(1-\delta) \Leftrightarrow 1/2 \le \delta`$ for all rational $`0 \le \delta < 1`$, concrete $`\delta = 3/4`$ extractive-coalition witness ($`12 \ge 8`$ inside, $`-2/round`$ and $`-8`$ discounted outside), and universal bijective non-merging ($`x \neq y \to U^{[k]} x \neq U^{[k]} y`$ for every type $`S`$, bijection $`U`$, and $`k : \mathbb{N}`$) |
| `thm_nmcd_pareto_maximal_vs_greatest_and_god_source_distinction` | Exact order-theoretic mutual incomparability of $`A(100,60)`$ and $`B(60{,}100)`$ dominated by $`G(100{,}100)`$, no greatest element in any strictly ascending $`\mathbb{N} \to \mathbb{N}`$ chain, budgeted mutual exclusion $`\neg(c = K \land i = K)`$ for $`c + i \le K`$ ($`K \ge 2`$), and stylized minimal proper-subset witness $`\{0, 1, 2\} \subset Fin 4`$ inside the full state space |
| `thm_nmcd_five_community_graphs_and_finite_speed_opposition` | Exact graph separation: pairwise injectivity of five distinct community relations on `Fin 3` (`inclusion` antisymmetric, `alignment` symmetric with triangle, `information` without control, `control` without information, `dependence` reversing control) and the `2d` finite-speed round-trip bound ($`tRespond \ge 2d`$ leaving `[0, 2d)` open for $`d \ge 1`$) |
| `thm_nmcd_fork_vs_replay_and_mind_scope_boundary` | Exact interventional divergence of `liveRespond` on `(true, false)` versus constant `staticReplay`, paired with two `MindDynamicsModel` structures agreeing identically on all observable scores and transcripts while disagreeing on `CollectiveSubjectBridge` (`C0` vs `C4`) and `ForesightConsentPolicy` |

The deterministic Rust verifier crate `code/compute/physics/networks-of-mind-capability-dynamics-rust` executes five reproducible numerical audits with zero PRNG and zero `unsafe`:

| Rust Experiment | Audit Type and Verified Numerical Target (`results-full.json`) |
| --- | --- |
| `four_slot_decoding_and_integration_audit` | **Exact Hermitian and policy audit:** Exhaustive check of all 40 pure preparations ($`k = 0\text{–}9`$, $`xy \in \{00,01,10,11\}`$), 280 proper bipartitions via Hermitian eigendecomposition, 120 `Complex64` policy outcomes (100% / 50% / 25%), exact $`B(R)`$ (0.0000, 0.1288, 0.7092, 1.3540, 2.0000, max closed-form error $`1.22 \times 10^{-15}`$), and unconditioned mixture collapse ($`(1/4) I_4`$, $`B = 0.0`$) |
| `mind_atlas_and_symbiosis_audit` | **Registry + schematic scenario benchmark:** Full 36-class $`C_0\text{–}C_5 \times I_0\text{–}I_5`$ registry check (4 corners), 6 AI consciousness models matching 100% accuracy and identical SHA-256 transcript digest across 16 queries, plus 16-task four-role symbiotic valley navigation (100% symbiotic vs 50% witness-alone and 25% solver-alone, gain $`+0.50`$, stylized algebraic product witness `0, 0 -> 100`) |
| `capability_transfer_and_eight_orders_audit` | **Deterministic transfer audit + stylized witnesses / schematic scenario:** 16 assisted + 16 novel post-withdrawal linear-rule tasks (100% matched assisted, 62.5% baseline, 100% Teacher vs 25% Captor post-withdrawal), stylized $`(8,8)`$ vs $`(10,7)`$ vs $`(9,9)`$ ledger witness, static 8-scale protective-vs-extractive reference taxonomy table (not dynamically simulated), and prescribed-schedule 24-beat 4-scale bridge flood schematic (0 vs 48 casualties, 96.5% vs 30.0% preserved) |
| `cooperative_extraction_and_reversible_basin_audit` | **Exact game-theoretic and bijection audit:** Exact $`\delta = 0.50`$ crossover across 7 discount points (`0.10, 0.25, 0.45, 0.50, 0.60, 0.75, 0.90`), cartel outsider loss ($`-8.0`$ at $`\delta = 0.75`$), and 256-state two-region bijection over 128 steps verifying 256/256 distinct states, exact inverse, autonomous trap residence (128 steps), and step-1 portal escape |
| `pareto_god_source_and_finite_speed_audit` | **Exact order, finite-speed, and graph audit:** 12-solver Pareto frontier (7 maximal, 5 dominated, no greatest under budget vs unique greatest 1-element front with $`G(100{,}100)`$), `2d` round-trip delay for $`d = 1\text{–}8`$ (`2..16` beats vs 2-beat 1-hop local delegate saving $`2d - 2`$ beats, up to 14 at $`d = 8`$), Fork vs Replay disproof divergence, and 5 distinct community graphs on 6 agents (min pairwise Hamming distance 3) |

The offline interactive playground [`view/networks-of-mind-lab.html`](../view/networks-of-mind-lab.html) implements all five modules in deterministic browser JavaScript with zero network requests and zero pseudo-random generators.

## 7. Scope Boundaries

Four strict boundaries govern every claim in this framework:

1. **Speculative status of nonlocal collectives and greatest-element interpretations:** The eight-scale protective-versus-extractive governance taxonomy, nonlocal collective organizations, and the proposed joint-maximum greatest-element hypothesis are formal structural hypotheses for analysis. No calculation in this dossier establishes empirically that artificial intelligence systems are conscious, that unembodied or nonlocal collective hypotheses are realized, or that a unique supreme optimizer exists.
2. **Qualia independence (`QualiaIndependence`):** Matching 100% decoding accuracy, positive binding $`B(R) > 0`$, cooperative stability $`\delta \ge 1/2`$, and live fork responsiveness are strictly operational properties. Inferring felt subjectivity or moral standing from internal architecture requires an independent experiential bridge postulate (`AxiomE`).
3. **Limited foresight never implies consent to involuntary harm:** In deterministic dynamics with finite propagation speed or reversible veiling, restricted local foresight explains how suspense and unguarded `2d` windows arise. It supplies zero evidence that any subject elected to suffer, consented prior to birth, or deserved involuntary harm.
4. **Collective intelligence does not entail a collective subject:** A federation, tool network, or swarm can solve problems exceeding every individual member through message passing and shared records without forming an overarching unified perspective. Collective competence and collective subjectivity must be tested separately after controlling for shared inputs and record exchanges.

## 8. How to Reproduce

Run the Lean proof check, Rust unit tests, deterministic smoke and full artifact generators, TypeScript cross-verifier and mutant suite, or repository reproducibility harness:

```bash
lake --dir code/proof build Vibe.NetworksOfMindAndCapabilityDynamics
cargo test -p networks-of-mind-capability-dynamics-rust
cargo run --release -p networks-of-mind-capability-dynamics-rust -- --mode smoke --out code/compute/physics/networks-of-mind-capability-dynamics-rust/results-smoke.json
cargo run --release -p networks-of-mind-capability-dynamics-rust -- --mode full --out code/compute/physics/networks-of-mind-capability-dynamics-rust/results-full.json
npx tsx test/verify/networks-of-mind-capability-dynamics.ts
bash task/reproduce.sh --mode=rust --crate=networks-of-mind-capability-dynamics-rust
```

Open the standalone zero-CDN interactive workbench locally via `view/networks-of-mind-lab.html`.
