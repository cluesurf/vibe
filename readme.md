<br/>
<br/>
<br/>
<br/>
<br/>
<br/>
<br/>

<p align='center'>
  <a href="https://www.youtube.com/watch?v=9ftVzOO9Y2I"><img src='https://github.com/cluesurf/vibe/blob/make/view/vibe-mesh-{7,3}.png?raw=true' height='256'/></a>
</p>

<h3 align='center'>Vibe Theory</h3>
<p align='center'>
  Valenced Information as Base Experience
</p>
<br/>
<br/>
<br/>

A deterministic, reversible ternary quantum cellular automaton on the
infinite 4D `{3,4,3,4}` hyperbolic honeycomb of regular 24-cells,
evolving exact cyclotomic amplitudes in `ℤ[ζ₉][1/6]` with zero floats
and zero PRNGs. Every positive result, effective-theory compatibility
check, and negative control stays in git under a strict three-tier
boundary separating bare QCA runs from background-field bridges and
continuum EFT benchmarks.

- **Interactive site:** [clue.surf/vibe](https://clue.surf/vibe) ·
  [Live WebGPU simulation](https://clue.surf/vibe/simulation) ·
  [Reversible pulse computer](https://clue.surf/vibe/simulation/pulse) ·
  [62-decade multiscale viewer](https://clue.surf/vibe/multiscale) ·
  [Physics ledger](https://clue.surf/vibe/ledger) ·
  [Break-it challenges](https://clue.surf/vibe/challenges) ·
  [Foundations](https://clue.surf/vibe/base)
- [**Reversible Computation on the 4D `{3,4,3,4}` Hyperbolic Honeycomb**](text/0020-reversible-cellular-automata-on-the-4d-honeycomb/paper.pdf)
  (Nov 28, 2026)
- [**Quantum Dynamics on the Fixed 4D `{3,4,3,4}` Hyperbolic Honeycomb**](https://zenodo.org/records/24568984)
  (Nov 26, 2026)
- [**A Reversible Ternary Quantum Cellular Automaton on the 4D `{3,4,3,4}` Honeycomb**](https://zenodo.org/records/24503628)
  (Nov 24, 2026)
- [**Master Closure Ledger**](note/master-closure-ledger.md),
  [**Open Physics Problems Registry (`physics-problems.json`)**](note/data/physics-problems.json),
  and [**Frontier Proof and Experiment Map**](note/open/frontier-proof-and-experiment-map.md):
  full zero-duplicate audit separating 6 base-geometry/rule structural
  results, 21 explicitly scoped extension-layer results, 14 open
  fundamental physics frontiers, and 5 model-specific gaps, paired with
  the exact mathematical proof vs physical experiment requirements for
  every frontier
- [**Experiential Unity Boundary Formalism**](note/experiential-unity-boundary.md):
  observer-independent SSA quantum laminarity, Petz recovery bounds,
  branch-resolved Darwinism, and graded split-brain bifurcation

## 5-Second Quick Start

Run the standalone zero-import `BigInt` kernel directly with zero package
installs (finishes in under `0.2 s`):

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
  W(F_4)^+ covariance       : 4 proper generators (|G|=576), 7 states, covDiff=0
  Discrete T, CP, CPT, C, P : tDiff=0, cpDiff=0, cptDiff=0, C-viol(mixed/X1)=12/8, P-viol(mixed/X1)=12/8
  elapsed                   : 75 ms  ALL CHECKS PASSED
```

Full test and Lean 4 verification:

```sh
pnpm install
pnpm check:verify
pnpm check:lean
```

## The Core Model (`test/universe.ts`)

[`test/universe.ts`](test/universe.ts) is the standalone, zero-import
core kernel for the bare QCA (the trivial-gauge sector, while gauge
links and extended stores live in [`code/rule/`](code/rule/)). It runs
in under `0.2 s` with exact `BigInt` arithmetic in `ℤ[ζ₉][1/6]`, zero
floats, and zero PRNGs.

- **Space:** Each dock on the 4D `{3,4,3,4}` honeycomb has 24
  directional slots (12 antipodal lines along the roots of `D₄`). Each
  slot holds a ternary tone in `{-1, 0, +1}` plus a 9-state role index,
  where `0` is the neutral quiescent mesh.
- **One beat:** A single reversible step applies 8 layers (6 distinct
  unitary gates) in palindromic order, with `applyBeatInverse` running
  their exact adjoints in reverse.
- **Self-checks:** Running `npx tsx test/universe.ts` verifies `D₄`
  isotropy, `{3,4,3,4}` Coxeter shell counts `[1, 24, 456]`, neutral
  mesh stationarity, exact `W(F₄)⁺` covariance, exact `T`, `CP`, and
  `CPT` invariance alongside genuine `C` and `P` breaking, exact unit
  norm, and exact memoryless reversal.

```ts
// One reversible beat (applied top to bottom):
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

## Repository Layout and Negative-Result Discipline

[`test/registry.csv`](test/registry.csv),
[`test/mesh.csv`](test/mesh.csv), and
[`test/catalog.csv`](test/catalog.csv) are synchronized 1-to-1 at exact
**`1,845` canonical rows** (`0` duplicates, `0` orphans, `0` diffs).
That number is a **cumulative research archive**, not a scoreboard:
retired rules, failed self-keeping runs, negative controls, and early
flat-box explorations stay intact in git alongside the curated Tier
A/B/C runs above.

- [`test/universe.ts`](test/universe.ts): standalone, zero-import,
  pure-`BigInt` core Tier A microscopic QCA (`< 0.2 s`)
- [`code/proof/`](code/proof/): Lean `4.35.0` proof suite built on
  Mathlib `v4.35.0` (`181` `.lean` files including `9` shared `Vibe/Base/`
  algebra, analysis, spectral, and Mathlib structural bridge libraries,
  `1,239` substantive headline / `2,324` public theorems, `0` `sorry`,
  `0` `axiom`, `0` `native_decide`, root `Vibe.lean`, `Statements.lean`,
  fail-closed `comparator.json` freeze, and machine-checked epistemic
  dependency DAG `assumption-dag.json` under `pnpm check:lean`)
- [`test/verify/`](test/verify/): `146` deterministic verification
  scripts (`143` standalone plus `3` importing `@/code/`), with `102`
  gated suites and `10` automated in-memory mutant negative controls
  under `pnpm check:verify` (plus `6` external-oracle mutants under
  `pnpm check:oracles`), backed by `38` zero-dependency zero-PRNG Rust
  physics engines (`code/compute/physics/*-rust`), plus the zero-build
  standalone WebGPU reversible pulse simulator
  [`view/reversible-pulse-sim.html`](view/reversible-pulse-sim.html),
  partitioned by scope in
  [`note/master-closure-ledger.md`](note/master-closure-ledger.md) and
  [`note/data/physics-problems.json`](note/data/physics-problems.json):

| Tier | Scope | Selected Verified Suites (`test/verify/` and `code/proof/`) |
| --- | --- | --- |
| **Tier A: Base QCA and Formal Structure** | Exact properties of the bare `{3,4,3,4}` honeycomb and unitary beat `U` with zero bolted-on fields | `D_4` isotropy, `W(F_4)^+` covariance, exact `T`/`CP`/`CPT` with `C`/`P` breaking, spectral collapse `[11.442271, 11.443099]`, all-radius `[[24, 1, 8]]_3` ternary HaPPY QEC (`d = 8 -> 40 -> >= 98`), `28`-gate and trackless reversible Turing universality, conservative fluidic Fredkin / 4-bit Bennett adder & 24-port `D_4` reversible pulse router (`view/reversible-pulse-sim.html`), associative hyperbolic memory, `227`-model classification (`201` emergent / `26` excluded), and ballistic no-compacton bounds |
| **Tier B: Scoped Bridges and EFT Benchmarks** | Continuum, gauge, gravity, cosmology, chemistry, and mind models requiring explicitly stated extensions or background structures | Unconditional `D_4` Yang-Mills mass gap (`SU(2): 0.287849`, `SU(3): 0.563500`), 4D `D_4` vs `Z^4` static Coulomb `O(a^4)` isotropy (`30.3x` at `R = 3`, `107.2x` at `R = 5`), Watson tadpole extrapolation (`I_Z4 = 0.15493394`) + `SU(2)` 2-loop tadpole-improved scaling and 4D `b = 2` Tomboulis-MK RG glueball flow vs deconfining `U(1)`, 2D `2 x 4` and 3D cubic `Q_3` local weight-4 `GF(3)` (`531,441`-dim) and `Q_8 < SU(2)` (`32,768`-dim) brickwork dynamical gauge QCAs with strict `3 x 2 x 2` 2-cube spatial light cones + wall-free open-plane `15 x 23` 2D and open-space `13 x 15 x 15` (`20,475`-dim) 3D collimated composite-meson Bell transport (`eta > 0.85`, `S_ZX = S_XY > 2.15`, `J > 0.01`) and `9 x 9` dynamical spin dephasing, complete 4-topology 2-loop QED on `D_4^*` with unprojected 9-term Ward cancellation (`13.5-13.6` decades, `L = 4 -> 6 -> 8`) + actual 4D `D_4` IR/UV smeared OS reflection-positivity Gram matrices + `S_h` hyperbolic RG (`k = 80 <-> 141.0` e-folds), unitary 24-port walks on exact `{3,4,3,4}` Coxeter balls `B_1..B_3` (`8,857` vertices, causal boundary echo `5.54x` drop `B_2 -> B_3`, `65.1x` below flat `D_4` torus) + exact qubit/qutrit thermal Landauer horizon bounds and canonical `[[24, 1, 8]]_3` bulk QEC, `D_4` tadpole & Machacek-Vaughn `Spin(10)` 2-loop unification (`Hyper-K tau_p = 9.31e34 yr`), 7-coupling 2-loop Higgs portal phase map, full-rank Froggatt-Nielsen vs shared-`q_L` `O(1)` moduli, `Z_5..Z_18` axion quality & `4 x 4` Nelson-Barr portal flow, strict weight-4 `SL(2, Z)`-invariant modular `A_4`/`S_4` Type-I seesaw (`err = 3.44e-13`) and IO `|m_bb| >= 18.17 meV`, genuine 14-term `Spin(7)` Cayley 4-form SMG + 8-site 3D cube `Q_3` (`4,900`-dim) SMG + coupled `K_4` dynamical `Z_2` plaquette gauge backreaction (`16,384`-dim `[H,G] = 0`, static vs dynamical shift) + 4D `D_4` Kaplan-Shamir domain-wall fermions (`L_s = 4..16`, `m_res = 3.608e-7`), 3-generation 4D `64 -> 32 -> 16 -> 8` simplicial stiffness Schur RG semigroup + genuine curved `S^4` Bahr-Dittrich `O(N^{-4})` restoration (`61,106x` drop) + exact `BigInt` `SU(2)` `6j`/`{15j}` Barrett-Crane asymptotics + Litim FRG fixed point, 12-qubit unitary Page curves & Oppenheimer-Snyder bounce, real NASA IRSA Planck 2018 PR3 TT GLS (`omega_log = 2.162338`, `p = 0.9484`), Cobaya DESI DR2 + SH0ES 2022 6-model fits, HEPData LZ 2024 `U(1)_{B-L}` dark twin with Helm Xe-131, 64-trajectory `L = 64` lattice sphaleron diffusion (`Arrhenius R^2 = 0.972`) + 3-flavor leptogenesis, and cross-lab human OpenNeuro EEG (`ds005620` TMS-EEG `N = 12` & resting `N = 19`, `ds004541` clinical propofol `N = 7`, `ds002721` music `N = 31`, `ds003751` DENS affective `N = 40/49`) ([`note/experiential-unity-boundary.md`](note/experiential-unity-boundary.md)) |
| **Tier C: Negative Controls and Open Frontiers** | Deliberately broken mutants, empirical baselines, and unsolved physics or model-specific gaps kept public | `10` in-memory mutant negative controls (`pnpm check:verify`), `6` external-oracle mutants against NIST CODATA 2022, PDG 2026, DESI, Pantheon+, and `Physlib` (`pnpm check:oracles`), structural no-go walls (discrete bare-`alpha` `291 sigma` wall, unit-coefficient Froggatt-Nielsen wall, `n = 3` axion EDE runaway vs Planck `omega_c h^2`, Cheeger HDE falsification `Delta chi^2 = +100.2`), real human EEG dissociation & null baselines (`ds005620` resting CAR `B_int` alpha hypersynchrony increase vs interventional `PCI_st` collapse, `ds004541` early-`roc` incomplete recovery and `60.71%` `common_12` bad-slot audit, `ds002721` and `ds003751` null `C`-odd scalp asymmetries), registered prospective `N = 84` simultaneous TMS-EEG PCI/valence protocol ([`note/registered-report-valence-pci.md`](note/registered-report-valence-pci.md)), `14` open fundamental physics frontiers, and `5` model-specific gaps |

| Domain | Headline Formal and Computational Verification Coverage | Key Entry Points |
| --- | --- | --- |
| **Spacetime and Geometry** | `{3,4,3,4}` Coxeter uniqueness, `O^+(4,1; Z[sqrt(2)])` transport & `lambda = 3 + 2 sqrt(2)` horosphere scale tower (`k = 80 <-> 141.0` e-folds), unconditional `W(F_4)` degree-2/4 invariant collapse (`rank(R_2) = rank(R_4) = 1`), complete 4-topology 2-loop QED on `D_4^*` with unprojected 9-term photon Ward cancellation (`L = 4 -> 6 -> 8`) vs Collins `O_h`, actual 4D `D_4` IR/UV smeared OS Gram matrices, curved `{3,4,3,4}` Dirac walks, and `> 41`-decade dim-8 Crab / Fermi-LAT / LHAASO bounds | [`Uniqueness4D.lean`](code/proof/Vibe/Uniqueness4D.lean), [`FullTwoLoopQEDAndLorentzianWickProtection.lean`](code/proof/Vibe/FullTwoLoopQEDAndLorentzianWickProtection.lean), [`full-twoloop-qed-lorentzian.ts`](test/verify/full-twoloop-qed-lorentzian.ts) |
| **Quantum Mechanics and QEC** | Exact `Z[zeta_9][1/6]` unitarity, `W(F_4)^+` covariance, `T/CP/CPT`, all-radius `[[24, 1, 8]]_3` HaPPY holography, unitary 24-port walks on exact `{3,4,3,4}` Coxeter balls `B_1..B_3` (`8,857` vertices) with causal boundary-echo decay (`65.1x` below flat `D_4`), exact qubit/qutrit thermal Landauer horizon bounds, closed-unitary shift-bath sinks & Quantum Poincare Recurrence, wall-free open-plane `15 x 23` 2D and open-space `13 x 15 x 15` 3D collimated composite-meson Bell transport + `9 x 9` dynamical spin dephasing, and Wigner / Gisin-Polchinski / exact 1D CSL MAQRO discriminators | [`FockBeat.lean`](code/proof/Vibe/FockBeat.lean), [`Bulk3434AutonomousQECAndThermalHorizon.lean`](code/proof/Vibe/Bulk3434AutonomousQECAndThermalHorizon.lean), [`Open3DGaugeQCAAndCollimatedBell.lean`](code/proof/Vibe/Open3DGaugeQCAAndCollimatedBell.lean), [`open3d-gauge-bell-qca.ts`](test/verify/open3d-gauge-bell-qca.ts) |
| **Gauge Theory and Yang-Mills** | 4D `D_4` reflection positivity, unconditional Dobrushin block mass gaps (`SU(2)`, `SU(3)`), 4D `D_4` vs `Z^4` static Coulomb `O(a^4)` isotropy (`107.2x`), Watson tadpole extrapolation + `SU(2)` 2-loop tadpole-improved scaling and 4D `b = 2` Tomboulis-MK RG glueball flow vs deconfining `U(1)`, 2D `2 x 4` and 3D cubic `Q_3` local weight-4 `GF(3)` (`531,441`-dim) and `Q_8 < SU(2)` (`32,768`-dim) brickwork QCAs with strict `3 x 2 x 2` 2-cube light cone and non-Eisenstein `Z[zeta_9][1/6]` reversal, 4D `K_5` `SU(2)` spin-network & `Delta(27) < SU(3)` dynamical gauge QCAs, fermion-gauge string breaking, and `N_f = 2+1` `D_4` lattice QCD HMC | [`SpectralBlockMassGap.lean`](code/proof/Vibe/SpectralBlockMassGap.lean), [`Open3DGaugeQCAAndCollimatedBell.lean`](code/proof/Vibe/Open3DGaugeQCAAndCollimatedBell.lean), [`ContinuumD4YangMillsScalingAndReggeRG.lean`](code/proof/Vibe/ContinuumD4YangMillsScalingAndReggeRG.lean), [`continuum-d4-ym-regge.ts`](test/verify/continuum-d4-ym-regge.ts) |
| **Standard Model and Flavor** | `Spin(10)/Z_6` charge quantization and 5-anomaly cancellation, `D_4` tadpole & Machacek-Vaughn `Spin(10)` 2-loop proton-decay window (`Hyper-K tau_p = 9.31e34 yr`), `D_4` overlap Dirac + 4D `D_4` Kaplan-Shamir domain-wall fermions (`L_s = 4..16`), genuine 14-term `Spin(7)` Cayley 4-form SMG + 8-site 3D cube `Q_3` SMG & coupled `K_4` dynamical `Z_2` plaquette gauge backreaction, 7-coupling 2-loop Higgs portal phase map & MCHM4/5 bounds, Koide/GST/Fritzsch/Froggatt-Nielsen wall vs shared-`q_L` `O(1)` moduli, `Z_5..Z_18` axion quality & `4 x 4` Nelson-Barr portal flow, and strict weight-4 `SL(2, Z)`-invariant `A_4`/`S_4` Type-I seesaw + IO `|m_bb| >= 18.17 meV` | [`StandardModelMathlib.lean`](code/proof/Vibe/StandardModelMathlib.lean), [`Coupled3DChiralSMGAndGaugeBackreaction.lean`](code/proof/Vibe/Coupled3DChiralSMGAndGaugeBackreaction.lean), [`coupled-3d-chiral-smg.ts`](test/verify/coupled-3d-chiral-smg.ts) |
| **Gravity and Black Holes** | 4-simplex / `S^4` Plebanski bivector closure, 3-generation `64 -> 32 -> 16 -> 8` 4D simplicial stiffness Schur RG semigroup + genuine curved-simplex `S^4` Bahr-Dittrich `O(N^{-4})` diffeomorphism restoration (`61,106x` drop) + exact `BigInt` Racah `SU(2)` `6j`/`{15j}` Barrett-Crane spin-foam asymptotics, Reuter-Wetterich Litim FRG UV fixed point, 16-cell 4D Regge backreaction and Weyl vacuum, Oppenheimer-Snyder & FLRW holonomy bounces, Hayward core ceiling, QES island Page transition, and 12-qubit unitary Page curves + Hayden-Preskill recovery | [`NonlinearReggeEvaporation.lean`](code/proof/Vibe/NonlinearReggeEvaporation.lean), [`ContinuumD4YangMillsScalingAndReggeRG.lean`](code/proof/Vibe/ContinuumD4YangMillsScalingAndReggeRG.lean), [`continuum-d4-ym-regge.ts`](test/verify/continuum-d4-ym-regge.ts) |
| **Cosmology and Baryogenesis** | Unimodular vacuum decoupling, real NASA IRSA Planck 2018 PR3 TT GLS test of `{3,4,3,4}` `omega_log = 2.162338`, Past Hypothesis cusp entropy arrow, real Cobaya DESI DR2 + SH0ES 2022 6-model fits (thawing NEC vs falsified Cheeger HDE & `n = 3` axion EDE), HEPData LZ 2024 `U(1)_{B-L}` inelastic dark twin with Helm Xe-131, Harvey-Turner `28/79` sphaleron equilibrium, 64-trajectory `L = 64` lattice sphaleron diffusion (`Arrhenius R^2 = 0.972`), and 3-flavor leptogenesis | [`InflationDarkMatterCosmo.lean`](code/proof/Vibe/InflationDarkMatterCosmo.lean), [`CosmologyRealDataAndBaryogenesis.lean`](code/proof/Vibe/CosmologyRealDataAndBaryogenesis.lean), [`cosmology-realdata-baryogenesis.ts`](test/verify/cosmology-realdata-baryogenesis.ts) |
| **Reversible Computation** | `28`-gate Turing and 3-counter Minsky universality, conservative fluidic 5-port 6-Fredkin & 4-bit Bennett full adders, 24-port `D_4` ternary pulse router + 16-bit Gray swirl capacitor vs leaky-AND Landauer control + standalone WebGPU viewer (`view/reversible-pulse-sim.html`), homogeneous `Sym5` and pure-binary full-`W(F_4)` trackless PCAs, Potter bit-slice associative memory, `227`-model classification table, and multiscale RG / hyperbolic federation | [`ReversibleFluidicAndHoneycombPulseComputer.lean`](code/proof/Vibe/ReversibleFluidicAndHoneycombPulseComputer.lean), [`reversible-fluidic-pulse.ts`](test/verify/reversible-fluidic-pulse.ts), [`reversible-pulse-sim.html`](view/reversible-pulse-sim.html) |
| **Matter, Agency, and Mind** | `Z = 1..10` HF/LSDA atoms, covalent bonding, `{4,3,4}` BCS, 4D `D_4` hydrodynamics, SSA quantum laminarity & Petz Markov blankets, cross-lab real human OpenNeuro EEG (`ds005620` TMS-EEG `PCI_st` `N = 12` with condition-blind bi-exponential stress tests & resting `N = 19`, `ds004541` clinical propofol `N = 7`, `ds002721` music `N = 31`, `ds003751` DENS affective `N = 40/49`), `1 + 8` `ASL(2,3)` valence, and `AxiomE` model-theoretic independence | [`CrossLabHumanEEGAndAnesthesiaReplication.lean`](code/proof/Vibe/CrossLabHumanEEGAndAnesthesiaReplication.lean), [`ExperientialUnityBoundary.lean`](code/proof/Vibe/ExperientialUnityBoundary.lean), [`crosslab-human-eeg-replication.ts`](test/verify/crosslab-human-eeg-replication.ts) |

- [`test/model-table/`](test/model-table/): `227`-model computation
  classification table across `3` CSV parts (`201`
  `emerges_with_structure`, `26` `excluded`, `0` `open`;
  `pnpm check:model-table`, fail-closed)
- [`code/`](code/): Coxeter `{3,4,3,4}` engine, exact cyclotomic QCA
  rules, operators, and measurement library
- [`test/experiment/`](test/experiment/): deterministic registered
  experiments (`pnpm rerun E-GRV-0163`, `pnpm rerun E-FND-0190`)
- [`text/0018-emergent-physics-on-the-fixed-honeycomb/`](text/0018-emergent-physics-on-the-fixed-honeycomb/):
  LaTeX source and 64-page PDF for Paper `0018`
- [`text/0019-exact-holography-and-dynamics-on-the-honeycomb/`](text/0019-exact-holography-and-dynamics-on-the-honeycomb/):
  LaTeX source and 48-page PDF for Paper `0019`
- [`text/0020-reversible-cellular-automata-on-the-4d-honeycomb/`](text/0020-reversible-cellular-automata-on-the-4d-honeycomb/):
  LaTeX source and 28-page PDF for Paper `0020`
- [`note/experimental-methodology.md`](note/experimental-methodology.md)
  and [`note/architecture.md`](note/architecture.md): grading rubric,
  controls, and codebase map

## Inspect or Falsify

Evaluating the whole archive is not required. Any single claim can be
tested in isolation in under a minute:

1. **Kernel mechanics (`< 0.2 s`):** Run `npx tsx test/universe.ts` and
   check that zero floating-point operations or PRNG calls appear in
   [`test/universe.ts`](test/universe.ts).
2. **Formal proofs:** Inspect any standalone file in
   [`code/proof/`](code/proof/) (`0 sorry`, `0 axiom`, `0 native_decide`),
   check [`code/proof/assumption-dag.json`](code/proof/assumption-dag.json)
   with `pnpm check:dag`, or run `pnpm check:lean -- --no-build` for the
   static, DAG, and `BigInt` audit.
3. **Mutant controls and oracles:** Run `pnpm check:verify` (`102` suites,
   `10` mutant controls) or `pnpm check:oracles` (`6` external dataset
   cross-checks).
4. **Open challenges:** Review the active falsification challenges at
   [clue.surf/vibe/challenges](https://clue.surf/vibe/challenges) and
   [clue.surf/vibe/objections](https://clue.surf/vibe/objections), and open
   an issue if you find a circular hypothesis, hidden assumption, or
   numerical discrepancy.

## External Verification Benchmarks

Vibe's canonical empirical constants live in
[`code/data/physical-constants.ts`](code/data/physical-constants.ts)
with explicit provenance tags (`EXACT`, `CODATA_EVAL`, `PDG_AVERAGE`,
`PDG_EVAL`, `PDG_FIT`, `PDG_LIMIT`, `DERIVED`) and are continuously
cross-checked by the fail-closed 6-gate suite
[`test/verify/external-oracle-cross-check.ts`](test/verify/external-oracle-cross-check.ts)
(`pnpm check:oracles`, configurable via `VIBE_ORACLE_ROOT` or
`--oracle-root`, with `6/6` automated negative-control mutants).

### Empirical Physics Datasets

| Dataset | Edition / Source | What Vibe Verifies Against It |
| --- | --- | --- |
| [**NIST CODATA**](https://physics.nist.gov/cuu/Constants/) | 2022 (`allascii.txt`) | Exact SI constants (`c`, `hbar`, `hbar*c`), `alpha_EM^-1(0)`, `G_N`, `M_Pl`, `M_Pl_red`, `l_P`, `G_F`, `v_Higgs`, `m_e`, `m_mu`, `m_p`, `m_n`, `r_e`, `a_e`, `a_mu` (`EXO-1`) |
| [**Particle Data Group (PDG)**](https://pdg.lbl.gov/api) | 2026 (`pdgall-2026.0.sqlite`, `mass_width_2026.txt`) | All 17 SM elementary particles (`m`, `Q = T_3 + Y`, spin `J`, `Gamma_W`, `Gamma_Z`, `Gamma_t`, `m_pi0`, photon mass limit), provenance classes (`V`, `AC`, `FC`, `L`), and live Koide ratio `Q` (`EXO-2`) |
| [**DESI BAO (Cobaya)**](https://github.com/CobayaSampler/bao_data) | DR1 (`12` pts, 2024) & DR2 (`13` pts, 2025) | Full Cholesky-checked covariance matrices, `D_V/r_d`, `D_M/r_d`, `D_H/r_d` fits for flat `LambdaCDM`, `{3,4,3,4}` Cheeger HDE, and CPL (`EXO-3`, `CB-3/5`) |
| [**Pantheon+ SH0ES**](https://github.com/PantheonPlusSH0ES/DataRelease) | Brout et al. 2022 (`1,701` SNe, full stat+sys cov, `emcee` chains) | Catalog and covariance integrity plus flat-`LambdaCDM` `Omega_m` posterior consistency strictly isolated from HDE/CPL likelihoods (`EXO-4`, `CB-5`) |
| [**Planck 2018 PR3 TT & Distance Priors**](https://irsa.ipac.caltech.edu/data/Planck/release_3/) | NASA IRSA PR3 TT + best-fit theory & Chen-Huang-Wang 2019 (`R`, `l_A`, `omega_b`) | Direct GLS test of `{3,4,3,4}` `omega_log = 2.162338` (`A_hat = 0.00057`, `p = 0.9484`, `A_95 = 0.00378`, real `D_ell^EE` CMB-S4 forecast) plus compressed 3x3 CMB distance priors paired with DESI DR1/DR2 BAO (`cosmology-realdata-baryogenesis.ts`, `CB-3/5`) |
| [**LZ 2024 Direct Detection (HEPData)**](https://www.hepdata.net/record/ins2841863) | HEPData `ins2841863` v2 (4.2 tonne-yr WS2024 WIMP limit) | Direct spin-independent exclusion check of perturbative LEP-II-safe `U(1)_{B-L}` `Z'` inelastic dark twins with exact Helm Xe-131 form factor and 3-body decay kinematics (`cosmology-realdata-baryogenesis.ts`) |
| [**OpenNeuro Human EEG (`ds005620`, `ds004541`, `ds002721`, `ds003751`)**](https://openneuro.org/datasets/ds005620) | Bajwa/Nilsen/Storm/Juel (`N = 12` TMS-EEG + `N = 19` resting), clinical propofol `ds004541` (`N = 7`), Daly music `ds002721` (`N = 31`, `1,240` trials), DENS affective `ds003751` (`N = 40/49`) | Real human interventional TMS-EEG `PCI_st` with condition-blind bi-exponential stress tests, cross-lab clinical propofol `7 x 8 s` LZC and `D_eff` replication (`6/7`, `p = 0.03125`), peripheral `VEOG`/`HEOG`/`EMG` confound audit, objective `500 uV` RMS artifact gates, exact tied-rank Wilcoxon DP, BH-FDR / Holm multiple-testing correction, and honest `C`-odd scalp null baselines (`multicohort-human-eeg-pci.ts`, `crosslab-human-eeg-replication.ts`) |
| **Empirical PCI & Valence Studies** | Casali 2013, Sarasso 2015, Casarotto 2016, DEAP 2012, DREAMER 2018 | Published cohort benchmarks (`PCI* = 0.31`, 10-cohort AUC, permutation controls, within-subject power `N = 84`) in [`note/registered-report-valence-pci.md`](note/registered-report-valence-pci.md) |

### Formal Verification Libraries

| Library | Repository | What Vibe Cross-Checks Against It |
| --- | --- | --- |
| [**Mathlib4**](https://github.com/leanprover-community/mathlib4) | `v4.35.0` (direct kernel dependency) | Full Lean `4.35.0` kernel compilation (`181` files, `1,239` headline / `2,324` public theorems, `0` warnings, standard axioms only), including native `RootPairing`/`IsRootSystem`/`IsReduced`/`IsCrystallographic` for `D_4`, `Polynomial.cyclotomic 3/9 Z` and `IsPrimitiveRoot`, `QuaternionGroup 2` and `SL(2, ZMod 3) ->* Matrix.specialUnitaryGroup`, `Quaternion Q`/`R`, `O^+(4,1; Zsqrtd 2)`, `Matrix.det_fromBlocks_zero₁₂`, `HasDerivAt`, and Sylvester `Matrix.PosDef` |
| [**Physlib**](https://github.com/leanprover-community/physlib) | `leanprover-community/physlib` | Exact structural match on SM 16-Weyl hypercharges `(1,-4,2,-3,6,0)` & anomaly polynomials (`SMACCs`/`SMνACCs`), `Z_6` quotient exponents `(2,-3,1)`, Pati-Salam/`Spin(10)` signs, Higgs vacuum, CKM Jarlskog quartet, all 6 `4x4` Lorentz generators `K_i, J_i`, passive boosts, and FLRW `3 M_Pl^2 H^2` (`EXO-5`) |
| [**physicslib4**](https://github.com/physicslib/physicslib4) | `physicslib/physicslib4` | Minkowski signature `(-,+,+,+)` alignment and relativistic spacetime conventions (`EXO-5`) |
| [**QICLean**](https://github.com/LionSR/QICLean) | `LionSR/QICLean` | Quantum channel, instrument, and Bell-inequality formalism consistency (`EXO-5`) |
| [**Lean-QuantumInfo**](https://github.com/Timeroot/Lean-QuantumInfo) | `Timeroot/Lean-QuantumInfo` | Finite-dimensional density matrices, partial trace, and POVM measurement semantics |
| [**CSLib**](https://github.com/leanprover/cslib) | `leanprover/cslib` | Circuit and abstract-machine simulation contracts compared with Vibe's reversible CA lumpability contracts (`EXO-5`) |

## Running Experiments and Dev Workflow

```sh
# Core bare-rule kernel (< 0.2 s, zero install needed)
npx tsx test/universe.ts

# Fast typecheck, core kernel, and 166 library conformance checks (< 10 s)
pnpm test

# Run the full 1,800+ archival experiment suite (multi-minute)
pnpm test:archive
pnpm test:full

# Rerun any single registered experiment by code
pnpm rerun E-GRV-0163
pnpm rerun E-FND-0190

# Inspect recorded metrics for an experiment
pnpm result E-FND-0188

# Run any standalone breakthrough verification script (zero imports)
npx tsx test/verify/combes-thomas-d4-mass-gap.ts
npx tsx test/verify/horizon-one-hop.ts

# Run all 102 gated verification suites + 10 in-memory mutant controls
pnpm check:verify

# Run the live external-oracle cross-check (CODATA 2022, PDG 2026, DESI DR1/DR2, Pantheon+, Physlib)
pnpm check:oracles

# Verify the Lean 4.35.0 proof suite (181 files, 1,239 headline / 2,324 public theorems)
pnpm check:lean
pnpm check:lean -- --no-build   # structural + assumption DAG + BigInt audit without Lean installed
pnpm check:dag                  # verify code/proof/assumption-dag.json (6 epistemic layers, 0 cycles)

# Catalog, model table, build, and formatting
pnpm check:labels
pnpm check:constants
pnpm check:coverage
pnpm check:model-table
pnpm make
pnpm lint
pnpm format
```

Typical dev workflow:

1. Edit rules, geometry, or measurement helpers in [`code/`](code/) or
   add/update a deterministic experiment in
   [`test/experiment/`](test/experiment/).
2. Run `pnpm rerun <CODE>` to verify gates and negative controls, and
   `pnpm test` to confirm `tsc --noEmit` and core tests stay clean.
3. For formal proofs in [`code/proof/`](code/proof/), run
   `pnpm check:lean` to verify `lake build` (`0` warnings), `#print
   axioms`, the `comparator.json` freeze, and `assumption-dag.json`, and
   run `pnpm check:verify` for the `102` gated verification suites.
4. Rebuild any manuscript PDF (`text/0018-*`, `text/0019-*`, or
   `text/0020-*`) with `make` inside its directory when figures or
   tables change.

## Reproducing in Docker

[`Dockerfile`](Dockerfile) builds a self-contained `ubuntu:24.04` image
for `linux/amd64` and `linux/arm64` with Node.js 24, `pnpm`, Rust
stable, Lean `4.35.0`, and cached Mathlib4 `.olean` files. Every mode
runs through [`task/reproduce.sh`](task/reproduce.sh).

```sh
docker build -t vibe-reproduce .
docker run --rm vibe-reproduce --mode=full
```

Targeted runs and Devcontainer support:

- `--mode=quick` (default): checks toolchains, runs `check:layers`,
  `check:verify --group=base` (with all 10 mutants), and the Lean 4
  static + `BigInt` audit (`0 sorry`, `0 axiom`, `0 native_decide`).
- `--mode=lean`: runs `pnpm run check:lean` (`lake build`, `#print
  axioms`, `comparator.json` freeze, and exact `BigInt` certificates).
- `--mode=verify`: runs `pnpm run check:verify` (all `102` gated
  verification suites and `10` in-memory mutant controls).
- `--mode=rust`: builds, unit-tests, and runs release smoke checks on
  the zero-dependency Rust physics crates (pass `--crate=<name>` to run
  one crate).
- `--mode=full`: runs `check:layers`, `check:model-table`,
  `test/universe.ts`, `check:lean`, `check:verify`, and all Rust crates
  end-to-end.
- Compose and IDE: run `docker compose run --rm reproduce --mode=full`
  via [`docker-compose.yml`](docker-compose.yml) to write summary JSON
  and Rust smoke outputs to `out/reproduce/`, or open the repository in
  a Devcontainer using [`.devcontainer/devcontainer.json`](.devcontainer/devcontainer.json).

## License

MIT. Open for science: use, modify, and build on it freely, with
attribution. See [LICENSE](LICENSE). The written results and figures are
shared under CC-BY-4.0 (attribution).

## ClueSurf

Made by [ClueSurf](https://clue.surf) · Interactive explorer at
[clue.surf/vibe](https://clue.surf/vibe).
