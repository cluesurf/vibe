<br/>
<br/>
<br/>
<br/>
<br/>
<br/>
<br/>

<p align='center'>
  <a href='https://clue.surf/vibe'><img src='https://github.com/cluesurf/vibe/blob/make/view/vibe-mesh-{7,3}.png?raw=true' alt='Vibe Theory hyperbolic mesh' height='256'/></a>
</p>

<h3 align='center'>Vibe Theory</h3>
<p align='center'>
  A discrete possible universe Ω
</p>
<br/>
<br/>
<br/>

Vibe Theory is a discrete, reversible 4D curved-space cellular automaton where
waves spread smoothly in every direction and run backward from the current
state alone without storing past history. Every step runs in exact arithmetic
with zero floating-point rounding and zero randomness.

Formally, it is a quantum cellular automaton (QCA) on the fixed, infinite 4D
spatial `{3,4,3,4}` hyperbolic honeycomb of identical 24-cell blocks (regular
4D polytopes with `24` octahedral facets). Each block connects to `24`
neighbors along the `D₄` root directions, canceling leading grid-spacing `a`
directional distortion from `O(a²)` down to `O(a⁴)` rotational isotropy. Each
hop outward at distance `D` reaches exponentially more blocks (`≥ 18^D` per
outward cusp shell), giving reversible processes an open hyperbolic sink for
leftover scratch wake while one reversible 8-layer unitary beat updates local
amplitudes over the localized cyclotomic ring `ℤ[ζ₉][1/6]`.

Each directional port carries a ternary tone in `{−1, 0, +1}` paired with a
conserved local role tag (`2` roles in the base Fock kernel, expanding to `9`
in multi-role scattering). Treating local valenced experience as the base 4D
interior (the bulk) while reading physical laws on flat 3D horospherical slices
(flat 3D cross-sections of the curved interior, the husk) is stated upfront as
an explicit starting postulate rather than derived from inert matter. Subject
valence (pleasure, peace, pain) is a sign-flipping (`C`-odd) reading belonging
to the subject rather than conserved net electric charge, and the Born rule is
likewise posited rather than derived.

The discrete automaton, fast `f64` Rust engine ([`code/kernel/`](code/kernel/)),
exact `BigInt` TypeScript verifier ([`code/rule/bare-beat.ts`](code/rule/bare-beat.ts)
built on [`code/algebra/ninth-field.ts`](code/algebra/ninth-field.ts), plus
standalone [`test/universe.ts`](test/universe.ts)), and Lean `4.35.0` proofs
([`code/proof/Vibe/`](code/proof/Vibe/)) stand completely on their own. Anyone
can inspect, run, fork, or falsify every line of the mathematics and open
physics frontiers without adopting the experience-first postulate.

## Start Here

Plain-language guides, interactive browser simulations, and full domain
breakdowns live on the companion site:

- [Walkthrough](https://clue.surf/vibe/walkthrough) and
  [interactive simulations](https://clue.surf/vibe/simulation) at
  [clue.surf/vibe](https://clue.surf/vibe)
- [Model rules](https://clue.surf/vibe/model),
  [domain map](https://clue.surf/vibe/domains), and
  [closure ledger](https://clue.surf/vibe/ledger)
- [Open problems](https://clue.surf/vibe/open-problems),
  [testable predictions](https://clue.surf/vibe/predictions), and
  [falsification challenges](https://clue.surf/vibe/challenges)
- [Papers](https://clue.surf/vibe/papers) and
  [verification results](https://clue.surf/vibe/results)

## 5-Second Quick Start

Run the standalone zero-import `BigInt` kernel directly without `pnpm install`
(finishes in under `0.2 s`):

```sh
git clone https://github.com/cluesurf/vibe.git && cd vibe
npx tsx test/universe.ts
```

Observed output:

```text
Core Tier A Microscopic QCA (zero-import, pure BigInt, Z[zeta_9][1/6] on {3,4,3,4})
  D_4 rank-4 SO(4) isotropy : sum r0^4=12 = 3*sum r0^2 r1^2=3*4 (defect=0n)
  {3,4,3,4} O^+(4,1;Z[s2])  : shells=[1, 24, 456], det(T_s)=-1 (24/24), parity=det(frame) (481/481), inconsistentSteps=0
  V1 neutral quiescent mesh : U|V1> = |V1> exact (diff=0, normErr=0n)
  1-vibe (T=4 fwd + 4 back) : 8 branches, 5 docks, max -2B=1154 (r=4 > R=3 max 198), normErr=0n, revDiff=0
  2-vibe pair (T=4 + back)  : 576 branches, 481 docks, M_pair 12-line scatter, max -2B=1154 (r=4 > R=3), normErr=0n, revDiff=0
  2-vibe neutral (T=2+back) : 4 branches, 3 docks, K-bounce exact (M_pair skipped), normErr=0n, revDiff=0
  chi_odd W(F_4)xZ_2^C      : |W(F_4)|=1152, k=1..3 orbits=[1,8,29] (0 chiral, k*=4), chi(mixed)=1, chi(X1)=1, chi(0184: [0,1,4,10]/[1,3,4,10])=0/1
  4-vibe chiral (T=1+back)  : mixed=16 branches, X1=16 branches (palindromic Phi_odd active), normErr=0n, revDiff=0
  W(F_4)^+ covariance       : 4 proper generators (|G|=576), 7 states, covDiff=0
  Discrete T, CP, CPT, C, P : tDiff=0, cpDiff=0, cptDiff=0, C-viol(mixed/X1)=12/8, P-viol(mixed/X1)=12/8
  elapsed                   : 72 ms  ALL CHECKS PASSED
```

This verifies isotropic `24`-direction wave spread (`defect=0n`), exponential
shell growth (`1, 24, 456`), empty-space stability (`U|V1> = |V1>`), exact
memoryless reversal (`normErr=0n, revDiff=0`), `576`-way rotational symmetry
(`covDiff=0`), handedness turning on at `k* = 4` interacting ripples, and exact
`T`, `CP`, and `CPT` symmetry alongside individual `C` and `P` breaking.

Run the full TypeScript verification suites and Lean `4.35.0` proof check:

```sh
pnpm install
pnpm check:verify
pnpm check:lean
```

## How the Rule Works

Unlike flat cubic grids (which suffer `O(a²)` axis distortion and slow `r³`
boundary growth) or ad-hoc graph rewriting, Vibe Theory uses one rigid,
infinite `{3,4,3,4}` honeycomb of 24-cells with exact unitary dynamics over
`ℤ[ζ₉][1/6]`. Each beat applies `8` local layers (`6` distinct unitary gates)
in palindromic order, updating every block strictly from its own `24` ports and
immediate neighbors. Applying the exact adjoints in reverse order recovers the
prior state from the current state alone.

```ts
const BEAT_LAYERS: readonly LayerOp[] = [
  applyOddChiralPhase,     // 1. Scale-4 chiral 4-body phase (Phi_odd)
  applyHalfCoinD,          // 2. First half-coin (Strang split)
  applyOppositeSignBounce, // 3. Opposite-sign bounce (K)
  applyPairLineMixer,      // 4. Pair line mixer (M_pair)
  applyRoleMeet,           // 5. Like-sign role meeting (M_meet)
  applyHalfCoinD,          // 6. Second half-coin
  applyOddChiralPhase,     // 7. Palindromic chiral phase (Phi_odd)
  applyStream,             // 8. Exact hyperbolic stream across docks (S)
]

function applyBeat(state: State): State {
  return BEAT_LAYERS.reduce((cur, layer) => layer(cur, false), state)
}

function applyBeatInverse(state: State): State {
  return [...BEAT_LAYERS]
    .reverse()
    .reduce((cur, layer) => layer(cur, true), state)
}
```

See [clue.surf/vibe/model](https://clue.surf/vibe/model) for the visual guide,
and [`code/rule/bare-beat.ts`](code/rule/bare-beat.ts) with
[`code/proof/Vibe/Rule.lean`](code/proof/Vibe/Rule.lean) for the exact gate
definitions and unitarity proofs.

## Scope and Open Problems

Every claim in this repository is partitioned into three strict tiers so
bare-rule theorems are never conflated with added effective-theory bridges or
unsolved physics walls:

- **Tier A (bare rule).** Results proved from the fixed `{3,4,3,4}` honeycomb
  and unmodified 8-layer beat `U` alone, including `{3,4,3,4}` uniqueness,
  `D₄` `O(a⁴)` isotropy, exact `ℤ[ζ₉][1/6]` unitarity, `≥ 18^D` shell growth,
  ternary QEC geometry, and ballistic compacton obstructions.
- **Tier B (scoped extensions).** Results proved when explicit local rules,
  gauge links, or continuum bridges are added, including reversible Turing
  universality, 4D `D₄` reflection positivity and strong-coupling mass gaps,
  `Spin(10)/ℤ₆` anomaly cancellation, compact 4D hyperbolic qutrit qLDPC codes,
  reversible agency rollouts venting scratch wake into `≥ 18^D` shells, and the
  quantum laminarity boundary in
  [`ExperientialUnityBoundary.lean`](code/proof/Vibe/ExperientialUnityBoundary.lean)
  (which keeps the experiential valence postulate outside pure third-person
  math, see [`note/experiential-unity-boundary.md`](note/experiential-unity-boundary.md)).
  Every active Lean bridge module declares explicit `Scope:` and
  `Does not prove:` contracts at the top of the file.
- **Tier C (negative controls and open frontiers).** Deliberately broken
  mutants verified to fail closed, proved no-go obstructions, null real-data
  baselines, and open physics walls including fixed-clock Lorentz violation,
  the continuum Yang-Mills mass gap, dynamical chiral gauge theory, and
  non-perturbative 4D quantum gravity.

Full domain breakdowns live on [clue.surf/vibe/domains](https://clue.surf/vibe/domains)
and in the main repository dossiers:

- [Master Closure Ledger](note/master-closure-ledger.md) partitions every
  tracked target into bare-rule theorems, scoped extensions, open physics
  frontiers, and laboratory boundaries.
- [QFT and Standard Model Coverage Inventory](note/open/qft-sm-master-coverage-inventory.md)
  audits standard QFT and Standard Model machinery item by item against active
  Lean modules and verifiers.
- [Complete Open Problems and Closure Roadmap](note/open/complete-closure-roadmap.md)
  organizes completed engineering sprints, non-perturbative frontiers, and open
  substrate stresses.
- [Testable Predictions and Experimental Program](note/open/testable-predictions-and-experiments.md)
  catalogs falsifiable predictions and experimental protocols across ten
  domains.
- [Open Challenges](note/open-challenges.md) and the
  [Open Physics Problems Registry](note/data/physics-problems.json) list
  falsification targets and literature bounds.

- [`code/proof/Vibe/`](code/proof/Vibe/) and [`note/rust-audit-receipts.md`](note/rust-audit-receipts.md) alongside [`note/lean-proof-rigor-audit.md`](note/lean-proof-rigor-audit.md) document formal proof hygiene and independent Rust audit receipts.

## Proof Rigor and External Cross-Checks

Passing a typechecker only confirms syntactic validity. Every active Lean
`4.35.0` module is verified with `0 sorry`, `0` custom axioms, and
`0 native_decide`, backed by four fail-closed anti-cheat controls documented in
[`note/lean-proof-rigor-audit.md`](note/lean-proof-rigor-audit.md),
[`note/rust-audit-receipts.md`](note/rust-audit-receipts.md), and
[`note/verification-discipline.md`](note/verification-discipline.md):

- **Transitive definition freeze.** [`code/proof/comparator.json`](code/proof/comparator.json)
  hashes transitive `def` and `structure` kernel ASTs alongside theorem
  signatures so altering an underlying definition fails closed.
- **Epistemic dependency DAG.** [`code/proof/assumption-dag.json`](code/proof/assumption-dag.json)
  enforces `0`-cycle layer ordering across active Lean modules, paired with
  LaTeX paper backward-DAG checks (`pnpm check:paper-dag`).
- **Negative-control mutants.** [`task/check-lean-mutants.ts`](task/check-lean-mutants.ts)
  and [`code/verify/mutant.ts`](code/verify/mutant.ts) deliberately break Lean
  proofs, TypeScript verifiers, and external oracles to confirm every gate
  catches real regressions.
- **Independent external benchmarks.** [`code/data/physical-constants.ts`](code/data/physical-constants.ts)
  and [`test/verify/external-oracle-cross-check.ts`](test/verify/external-oracle-cross-check.ts)
  cross-check empirical constants and fits against NIST CODATA 2022, PDG 2026,
  DESI DR1/DR2, and Pantheon+ SH0ES, plus structural equivalences against
  Physlib, `physicslib4`, QICLean, and CSLib (while the Lean suite builds
  directly on Mathlib4). Dedicated suites in [`test/verify/`](test/verify/)
  audit Planck 2018 PR3 CMB spectra, LZ 2024 dark-matter limits, PhysioNet
  Sleep-EDF, and OpenNeuro human EEG cohorts. Full benchmark tables live at
  [clue.surf/vibe/results](https://clue.surf/vibe/results) and
  [clue.surf/vibe/references](https://clue.surf/vibe/references).

## Papers

Full abstracts and reading notes live at [clue.surf/vibe/papers](https://clue.surf/vibe/papers).

- [*Discrete Quantum Models on the Four-Dimensional `{3,4,3,4}` Hyperbolic Honeycomb*](https://zenodo.org/records/25051178) ([source](text/0047-single-shot-qldpc-quotients-and-dmrg/)). Mixed-`C₂` 4D ternary qLDPC single-shot decoding, `O⁺(5, 𝔽₁₁)` and `O⁺(5, 𝔽₂₃)` congruence quotients up to radius `4`, order-12 loopy `{3,4,3,4}` spin-glass and `Q₃` Kikuchi CVM thermodynamics, and matrix-free 24-qutrit MPO/DMRG with unitary `A₄` recoil locking.
- [*Constructive Discrete Boundaries for Four-Dimensional Gravity and Chiral Fermions*](https://zenodo.org/records/25051152) ([source](text/0046-eprl-thimbles-scri-plus-and-overlap/)). Non-factorized 24D `SL(2, ℂ)⁴` EPRL Lefschetz-thimble quadrature and closed-interior `Δ₃` flatness suppression, nonlinear hyperboloidal `scri⁺` Bondi-Sachs backreaction and blind Schwarzschild `l = 2` ringdown, and unimodular curved `D₄` overlap fermions with 4D chiral gauge and SMG audits.
- [*Modular Yukawa Rigidity and Quotiented Flux Landscapes on the Discrete Hyperbolic Honeycomb*](https://zenodo.org/records/25050367) ([source](text/0045-modular-rigidity-and-flux-landscapes/)). Orbifold fixed-point Yukawa rigidity, `2T = SL(2, 3)` covariant quark-lepton flavor at a dynamically stabilized de Sitter modulus, `2^J`-quotiented Bousso-Polchinski `M₆₄₀` flux neutralization, and Pell warp anchor sensitivity.
- [*Coarse Blocking and Bidirectional Yang-Mills Bounds on the Four-Dimensional Root Lattice*](https://zenodo.org/records/25052034) ([source](text/0044-balaban-ghost-and-yang-mills/)). Exact `16`-to-`1` `D₄` blocking, Hermitian and non-Hermitian Faddeev-Popov Gribov horizons, nonlinear polar block Jacobians, two-step Balaban RG, super-logarithmic UV existence with random-tag kernels and `D₄` tree-gauge peeling, and strong-coupling Dobrushin/cluster mass-gap bounds.
- [*Constructive `E₈` Transformer Quantization Alongside `Φ₇₂₉` Cyclotomic Lattice Security*](https://zenodo.org/records/24954646) ([source](text/0042-multilayer-e8-transformer-quantization-and-phi729-security/)). Constructive `E₈` Voronoi lattice quantization on a four-layer causal Transformer, `aarch64` NEON codecs, and `Φ₇₂₉` cyclotomic module-LWE primal uSVP security bounds.
- [*Falsifiability Boundaries of Discrete Spacetime Models*](https://zenodo.org/records/24954642) ([source](text/0041-modular-locality-multi-hinge-eprl-and-observational-bounds/)). Perturbative modular locality on `D₄` slabs, wide-dihedral `Δ₄` Lorentzian EPRL interference, dynamical BH+bath Page/Petz recovery, dark-sector UV bounds, GW150914 echo audits, and OpenNeuro cortical asymmetry.
- [*Spectral Radius Collapse Driving Bound-State Excision on `{3,4,3,4}`*](https://zenodo.org/records/24954636) ([source](text/0040-spectral-radius-collapse-and-hyperbolic-bound-state-excision/)). Tightened `{3,4,3,4}` Coxeter spectral bracket, universal degree-2 through degree-6 algebraic eliminations, Birman-Schwinger `M_pair` pole excision, and `ℤ₃` link-mediated corner turns.
- [*Constructive `D₄` Lattice Gauge Certification with Chiral Mirrors*](https://zenodo.org/records/24954632) ([source](text/0039-d4-reflection-positivity-pure-interval-su3-and-chiral-mirrors/)). Finite-volume full `N`-point `D₄` Osterwalder-Schrader reflection positivity, pure-interval `SU(3)` `B₁₇` mass-gap certification, and Golterman-Shamir chiral mirror audits.
- [*Cyclotomic Qutrit Synthesis for Four-Dimensional Hyperbolic qLDPC Surgery*](https://zenodo.org/records/24954626) ([source](text/0038-cyclotomic-pu3-synthesis-and-hyperbolic-qldpc-surgery/)). Exact `ℤ[ζ₉][1/6]` `PU(3)` synthesis with `O(log(1/ε))` `T₃`-count, constant-weight `𝔽₃` homological bridge surgery, and circuit-level 4D hyperbolic single-shot thresholds.
- [*Microscopic Obstructions on Four-Dimensional Hyperbolic Honeycombs*](https://zenodo.org/records/24954622) ([source](text/0037-quenched-multiframe-lorentz-and-nonamenable-thermodynamics/)). Quenched multi-frame `W(F₄)` Lorentz schedules, open-sink `𝔽₃` ternary persistence, finite-subgroup gauge freezing, and non-amenable `{3,4,3,4}` KMS/FDT thermodynamics.
- [*Foliation-Free Multi-Frame Quantum Cellular Automata*](https://zenodo.org/records/24952543) ([source](text/0036-foliation-free-multi-frame-qca-and-empirical-bounds/)). Annealed 12-frame `W(F₄)` `O(a⁴)` restoration, 4D `D₄` toric memory, open-sink `[[24, 18, 3]]₃` persistence, Planck PR3/LZ 2024 bounds, and 3-shell cortical dipole attenuation.
- [*Curved-Overlap Induced Gravity and Interior-Hinge Lorentzian Spin Foams*](https://zenodo.org/records/24952538) ([source](text/0035-curved-overlap-induced-gravity-and-delta3-eprl/)). Ghost-free `D₄` overlap and domain-wall induced gravity, interior-hinge `Δ₃` Lorentzian EPRL spin foams, `D₄` tensor inversion, modular nonlocality, and macroscopic relativistic tests.
- [*Formalized Algebraic Foundations of Quantum Field Theory*](https://zenodo.org/records/24915879) ([source](text/0034-formalized-brst-cohomology-and-algebraic-qft-in-lean4/)). Machine-checked scattering positivity, off-shell `su(3)` BRST cohomology, OPE and trace anomalies, finite-volume algebraic QFT, and on-shell double copy.
- [*Cyclotomic Qutrit Gates and Ternary Quantum Singular Value Transformation*](https://zenodo.org/records/24915873) ([source](text/0033-universal-cyclotomic-qutrit-gates-and-ternary-qsvt/)). Exact `ℤ[ζ₉][1/3]` qutrit universality, ternary Golay distillation, QSVT, hyperbolic qRAM, and `Φ₉` lattice cryptography.
- [*Exact Lattice Quantization and Hyperbolic Routing on `{3,4,3,4}`*](https://zenodo.org/records/24915871) ([source](text/0032-d4-e8-lattice-quantization-and-zero-table-hyperbolic-routing/)). Constructive `D₄`/`E₈` nearest-point quantization, open-shell Cartier-Foata routing, Cayley expanders, and half-edge interaction combinators.
- [*Coupled Block Dobrushin Mass Gaps on the 4D `D₄` Lattice*](https://zenodo.org/records/24915869) ([source](text/0031-coupled-b17-dobrushin-mass-gap-bounds-on-d4/)). Zero-truncation 17-link Dobrushin `SU(2)`/`SU(3)` mass-gap bounds, exact `L²(Haar)` Witten-Schrödinger perturbation, and 73-link Balaban coercivity.
- [*Compact 4D Hyperbolic Qutrit qLDPC Codes*](https://zenodo.org/records/24915867) ([source](text/0030-compact-zero-cusp-4d-hyperbolic-qutrit-qldpc-codes/)). Closed zero-cusp 120-cell qLDPC covers, circuit-level 4D single-shot decoding, weight-2 hyperbolic Floquet codes, and hardware compilation.
- [*Boundaryless Ideal 24-Cell Hyperbolic 4-Manifolds*](https://zenodo.org/records/24861646) ([source](text/0029-boundaryless-ideal-24-cell-4-manifolds-and-ternary-qldpc-codes/)). Smooth boundaryless 24-cell 4-manifolds and homological ternary qLDPC codes.
- [*Born-Measure Uniqueness Beyond Unitary Basis Equivariance*](https://zenodo.org/records/24861644) ([source](text/0028-born-measure-uniqueness-and-zero-axiom-impossibility/)). Born `q = 2` uniqueness from fine-graining, cyclotomic rigidity, and countermodels.
- [*Reversible Agency Architectures on the 4D `{3,4,3,4}` Hyperbolic Honeycomb*](https://zenodo.org/records/24861642) ([source](text/0027-reversible-agency-architectures-on-3434/)). Five reversible agency architectures and Gisin-Polchinski no-signaling bounds.
- [*Ballistic Compacton Obstructions in Cyclotomic Quantum Walks*](https://zenodo.org/records/24845598) ([source](text/0026-ballistic-compacton-obstructions-and-cyclotomic-bound-states/)). Finite-support compacton exclusion alongside cyclotomic `ℓ²` bound states.
- [*Ternary 24-Cell Holographic Codes and 4D Toric Memory*](https://zenodo.org/records/24845596) ([source](text/0025-ternary-holographic-codes-and-4d-toric-memory/)). `W(F₄)`-covariant `[[24, 1, 8]]₃` codes, `[[768, 111, 8]]₃` qLDPC, and 4D toric memory.
- [*All-Order `W(F₄)` Invariant Collapse and Lattice Dispersion*](https://zenodo.org/records/24845592) ([source](text/0024-wf4-invariant-collapse-and-lattice-lorentz-protection/)). `W(F₄)` invariant collapse canceling leading lattice anisotropy to `O(a⁴)`.
- [*Osterwalder-Schrader Mass Gap Bounds on the 4D `D₄` Lattice*](https://zenodo.org/records/24845589) ([source](text/0023-d4-yang-mills-reflection-positivity-and-mass-gap/)). Unconditional 4D `D₄` reflection positivity and strong-coupling Dobrushin mass gaps.
- [*Spectral Radius Brackets on the `{3,4,3,4}` Coxeter Graph*](https://zenodo.org/records/24845587) ([source](text/0022-spectral-radius-brackets-3434-coxeter-graph/)). Outward-rounded rational spectral brackets eliminating low-height algebraic candidates.
- [*Uniqueness of the 4D `{3,4,3,4}` Hyperbolic Honeycomb*](https://zenodo.org/records/24845581) ([source](text/0021-unique-4d-hyperbolic-honeycomb-flat-horospheres/)). Exact `ℤ[√5]` uniqueness of `{3,4,3,4}` with flat 3D cubic horospheres.
- [*Reversible Computation on the 4D `{3,4,3,4}` Hyperbolic Honeycomb*](https://zenodo.org/records/24625871) ([source](text/0020-reversible-cellular-automata-on-the-4d-honeycomb/)). Reversible Turing universality and hyperbolic associative memory via added rules.
- [*Quantum Dynamics on the Fixed 4D `{3,4,3,4}` Hyperbolic Honeycomb*](https://zenodo.org/records/24568984) ([source](text/0019-exact-holography-and-dynamics-on-the-honeycomb/)). Exact holography, ternary QEC, spectral brackets, and unitary dynamics.
- [*A Reversible Ternary Quantum Cellular Automaton on the 4D `{3,4,3,4}` Honeycomb*](https://zenodo.org/records/24503628) ([source](text/0018-emergent-physics-on-the-fixed-honeycomb/)). Foundational introduction to the 24-port cyclotomic beat and effective bridges.

## Repository Layout

- [`test/universe.ts`](test/universe.ts) runs the standalone zero-import `BigInt` base QCA kernel (`< 0.2 s`).
- [`code/`](code/) holds the Coxeter `{3,4,3,4}` engine, exact `BigInt` 0-link baseline ([`code/rule/bare-beat.ts`](code/rule/bare-beat.ts)) alongside the canonical minimal link-bearing base `U_*` ([`code/rule/canonical-link-beat.ts`](code/rule/canonical-link-beat.ts), verified by [`test/conformance-u-star.ts`](test/conformance-u-star.ts)), fast `f64` Rust kernel ([`code/kernel/`](code/kernel/)), hyperbolic compute and systems runtimes ([`hyperbolic-runtime.ts`](code/compute/hyperbolic-runtime.ts), [`potter-associative-mesh.ts`](code/compute/potter-associative-mesh.ts), [`hyperbolic-knowledge-tree.ts`](code/compute/hyperbolic-knowledge-tree.ts), [`hyperbolic-interaction-net.ts`](code/compute/hyperbolic-interaction-net.ts), [`associative-hyperbolic-interaction-net.ts`](code/compute/associative-hyperbolic-interaction-net.ts), [`chained-hyperbolic-associative-memory.ts`](code/compute/chained-hyperbolic-associative-memory.ts), [`hyperbolic-vector-index-and-tribank-filter.ts`](code/compute/hyperbolic-vector-index-and-tribank-filter.ts), [`coxeter-tree-crdt-and-overlay-dht.ts`](code/compute/coxeter-tree-crdt-and-overlay-dht.ts), [`reversible-bijective-db-and-asclog.ts`](code/compute/reversible-bijective-db-and-asclog.ts), [`isotropic-rollback-wave-engine.ts`](code/compute/isotropic-rollback-wave-engine.ts)), scoped physics frontier engines ([`linked-qca-persistent-carrier.ts`](code/physics/linked-qca-persistent-carrier.ts), [`unitary-local-lorentz-balancing.ts`](code/physics/unitary-local-lorentz-balancing.ts), [`covariant-multiloop-lorentz-protection.ts`](code/physics/covariant-multiloop-lorentz-protection.ts), [`noncyclic-lorentz-chromatic-odometer.ts`](code/physics/noncyclic-lorentz-chromatic-odometer.ts), [`lorentz-rg-self-sync-and-finite-link-gauge.ts`](code/physics/lorentz-rg-self-sync-and-finite-link-gauge.ts), [`quantum-darwinism-and-nonamenable-kms.ts`](code/physics/quantum-darwinism-and-nonamenable-kms.ts), [`curved-d4-overlap-a1-and-area-law-jacobson.ts`](code/physics/curved-d4-overlap-a1-and-area-law-jacobson.ts), [`d4-plastic-peierls-and-nonlinear-balaban.ts`](code/physics/d4-plastic-peierls-and-nonlinear-balaban.ts), [`yang-mills-crossover-and-tight-balaban.ts`](code/physics/yang-mills-crossover-and-tight-balaban.ts), [`unquenched-spin7-chiral-smg.ts`](code/physics/unquenched-spin7-chiral-smg.ts), [`chiral-overlap-luscher-measure-and-gauged-smg.ts`](code/physics/chiral-overlap-luscher-measure-and-gauged-smg.ts), [`hyperbolic-radion-and-modular-flavor.ts`](code/physics/hyperbolic-radion-and-modular-flavor.ts), [`parameter-free-yukawa-and-k19-bounds.ts`](code/physics/parameter-free-yukawa-and-k19-bounds.ts), [`congruence-qldpc-qpu-and-eeg-prereg.ts`](code/physics/congruence-qldpc-qpu-and-eeg-prereg.ts), [`real-human-eeg-unity-boundary-audit.ts`](code/physics/real-human-eeg-unity-boundary-audit.ts), [`asymptotic-qldpc-and-nonamenable-thermodynamics.ts`](code/physics/asymptotic-qldpc-and-nonamenable-thermodynamics.ts), [`multiscale-particles-to-atoms.ts`](code/physics/multiscale-particles-to-atoms.ts), [`unified-u-star-microscopic-composites.ts`](code/physics/unified-u-star-microscopic-composites.ts), [`husk-confinement-and-4p1d-localization.ts`](code/physics/husk-confinement-and-4p1d-localization.ts), [`gauss-codazzi-husk-gravity-and-desitter-drift.ts`](code/physics/gauss-codazzi-husk-gravity-and-desitter-drift.ts), [`dynamical-husk-backreaction-and-quadrupole-gw.ts`](code/physics/dynamical-husk-backreaction-and-quadrupole-gw.ts), [`ym-all-scale-balaban-and-continuum-trajectory.ts`](code/physics/ym-all-scale-balaban-and-continuum-trajectory.ts), [`nonabelian-luscher-measure-and-chiral-smg-scaling.ts`](code/physics/nonabelian-luscher-measure-and-chiral-smg-scaling.ts), [`nonspherical-bssn-eprl-backreaction-and-heat-kernel-rg.ts`](code/physics/nonspherical-bssn-eprl-backreaction-and-heat-kernel-rg.ts), [`dynamical-moduli-stabilization-and-overconstrained-flavor.ts`](code/physics/dynamical-moduli-stabilization-and-overconstrained-flavor.ts), [`renormalized-u-star-ttn-and-multiscale-atoms.ts`](code/physics/renormalized-u-star-ttn-and-multiscale-atoms.ts), [`multiscale-3d-d4-atoms-and-visualization.ts`](code/physics/multiscale-3d-d4-atoms-and-visualization.ts), [`multiscale-d4-wavelet-amr-and-cusp-atoms.ts`](code/physics/multiscale-d4-wavelet-amr-and-cusp-atoms.ts), [`multiscale-many-atom-d4-crystal-and-fmm.ts`](code/physics/multiscale-many-atom-d4-crystal-and-fmm.ts), [`polynomial-distance-4d-qldpc-and-loopy-3434-kms.ts`](code/physics/polynomial-distance-4d-qldpc-and-loopy-3434-kms.ts), [`intracranial-ecog-source-localized-eeg-and-callosotomy-audit.ts`](code/physics/intracranial-ecog-source-localized-eeg-and-callosotomy-audit.ts), [`expander-qldpc-and-nonabelian-3434-quotients.ts`](code/physics/expander-qldpc-and-nonabelian-3434-quotients.ts), [`lattice-pi4-witten-and-4d-chiral-smg.ts`](code/physics/lattice-pi4-witten-and-4d-chiral-smg.ts), [`live-sl2c-eprl-wave-zone-bssn-and-curved-d4-overlap.ts`](code/physics/live-sl2c-eprl-wave-zone-bssn-and-curved-d4-overlap.ts), [`modular-ads-ds-uplift-and-2t-joint-flavor.ts`](code/physics/modular-ads-ds-uplift-and-2t-joint-flavor.ts), [`many-body-tensor-product-ttn-and-3d-atoms.ts`](code/physics/many-body-tensor-product-ttn-and-3d-atoms.ts), [`ym-window-compression-and-curved-abg-balaban.ts`](code/physics/ym-window-compression-and-curved-abg-balaban.ts), [`dynamical-4d-self-spontaneous-lorentz-and-ccep.ts`](code/physics/dynamical-4d-self-spontaneous-lorentz-and-ccep.ts), [`ym-16to1-coarse-block-fp-ghost-and-window-push.ts`](code/physics/ym-16to1-coarse-block-fp-ghost-and-window-push.ts), [`full-24d-eprl-hyperboloidal-scri-plus-and-nonconformal-overlap.ts`](code/physics/full-24d-eprl-hyperboloidal-scri-plus-and-nonconformal-overlap.ts), [`chiral-4d-continuum-extrapolation-and-nonabelian-measure.ts`](code/physics/chiral-4d-continuum-extrapolation-and-nonabelian-measure.ts), [`single-shot-expander-soundness-radius3-quotients-and-loopy-betaf.ts`](code/physics/single-shot-expander-soundness-radius3-quotients-and-loopy-betaf.ts), [`beyond-ed-many-body-ttn-and-unitary-a4-lorentz-locking.ts`](code/physics/beyond-ed-many-body-ttn-and-unitary-a4-lorentz-locking.ts), [`discrete-flux-cc-landscape-modular-rigidity-and-clinical-meta-audit.ts`](code/physics/discrete-flux-cc-landscape-modular-rigidity-and-clinical-meta-audit.ts), [`curved-momentum-d4-rg-and-chiral-mirrors.ts`](code/physics/curved-momentum-d4-rg-and-chiral-mirrors.ts), [`backreacting-horizon-and-systolic-qldpc.ts`](code/physics/backreacting-horizon-and-systolic-qldpc.ts), [`bulk-husk-navigation.ts`](code/physics/bulk-husk-navigation.ts), [`dynamical-entanglement-and-er-epr.ts`](code/physics/dynamical-entanglement-and-er-epr.ts)), and fault-tolerant hyperbolic qutrit hardware compilers ([`hyperbolic-qutrit-compiler.ts`](code/hardware/hyperbolic-qutrit-compiler.ts), [`fault-tolerant-hyperbolic-qutrit-computer.ts`](code/hardware/fault-tolerant-hyperbolic-qutrit-computer.ts)).
- [`code/proof/`](code/proof/) holds the audited Lean `4.35.0` proof suite (`1,740` headline theorems across `283` active theorem-bearing manifest lists and `312` active Lean modules), transitive definition freeze, and assumption DAG.
- [`test/verify/`](test/verify/) holds `293` deterministic TypeScript verification suites backed by `201` zero-dependency Rust crates registered in [`task/reproduce.sh`](task/reproduce.sh).
- [`test/model-table/`](test/model-table/) and [`test/experiment/`](test/experiment/) hold the fail-closed computation classification table and registered reproducible experiments (`pnpm rerun E-GRV-0163`).
- [`view/`](view/) holds the zero-CDN standalone playgrounds index ([`view/index.html`](view/index.html)) linking all fifteen offline browser simulations ([`lorentz-clock-lab.html`](view/lorentz-clock-lab.html), [`hyperbolic-husk-explorer.html`](view/hyperbolic-husk-explorer.html), [`u-star-universe-sandbox.html`](view/u-star-universe-sandbox.html), [`epistemic-map.html`](view/epistemic-map.html), [`multiscale-3d-d4-atoms-playground.html`](view/multiscale-3d-d4-atoms-playground.html), [`multiscale-many-atom-d4-playground.html`](view/multiscale-many-atom-d4-playground.html), [`d4-rollback-wave-playground.html`](view/d4-rollback-wave-playground.html), [`coxeter-crdt-playground.html`](view/coxeter-crdt-playground.html), [`vibenet-playground.html`](view/vibenet-playground.html), [`qutrit-zx-holographic-playground.html`](view/qutrit-zx-holographic-playground.html), [`bulk-husk-navigation-playground.html`](view/bulk-husk-navigation-playground.html), [`entanglement-er-epr-playground.html`](view/entanglement-er-epr-playground.html), [`multiscale-particles-to-atoms-playground.html`](view/multiscale-particles-to-atoms-playground.html), [`multiscale-zoom.html`](view/multiscale-zoom.html), and [`reversible-pulse-sim.html`](view/reversible-pulse-sim.html)).
- [`note/`](note/) and [`text/`](text/) hold verification dossiers, open-problem ledgers, methodology notes, and LaTeX manuscript sources.

## Verification and Reproduction

```sh
# Fast typecheck, base kernel, and library conformance (< 10 s)
pnpm test

# All gated verification suites + in-memory mutant controls
pnpm check:verify

# External-oracle cross-check (standalone embedded or strict live-mirror)
npx tsx test/verify/external-oracle-cross-check.ts
pnpm check:oracles  # requires VIBE_ORACLE_ROOT pointing to a local mirror

# Lean 4.35.0 proof suite, transitive freeze, DAG, paper backward DAG, and mutants
pnpm check:lean
pnpm check:dag
pnpm check:paper-dag
pnpm check:lean-mutants

# Catalog, constants, model table, private-leak check, and build
pnpm check:labels
pnpm check:constants
pnpm check:model-table
pnpm check:private
pnpm make
```

To reproduce everything inside a self-contained `ubuntu:24.04` container with
Node.js 24, `pnpm`, Rust stable, Lean `4.35.0`, and cached Mathlib4 `.olean`
files (supporting `--mode=quick`, `lean`, `verify`, `rust`, or `full`):

```sh
docker build -t vibe-reproduce .
docker run --rm vibe-reproduce --mode=full
```

See [`Dockerfile`](Dockerfile), [`docker-compose.yml`](docker-compose.yml), and
[`.devcontainer/devcontainer.json`](.devcontainer/devcontainer.json) for
container setup, and [`note/experimental-methodology.md`](note/experimental-methodology.md)
with [`note/architecture.md`](note/architecture.md) for the grading rubric and
codebase map.

## License

MIT license. Use, modify, and build on it freely with attribution. See
[LICENSE](LICENSE). Written results and figures are shared under CC-BY-4.0
(attribution).

## ClueSurf

Made by [ClueSurf](https://clue.surf) · Interactive explorer at
[clue.surf/vibe](https://clue.surf/vibe).
