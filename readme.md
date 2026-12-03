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
- [**Master Closure Ledger**](note/master-closure-ledger.md) and
  [**Open Physics Problems Registry (`physics-problems.json`)**](note/data/physics-problems.json):
  full zero-duplicate audit separating 6 base-geometry/rule structural
  results, 21 explicitly scoped extension-layer results, 14 open
  fundamental physics frontiers, and 5 model-specific gaps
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
  Mathlib `v4.35.0` (`170` `.lean` files including `9` shared `Vibe/Base/`
  algebra, analysis, spectral, and Mathlib structural bridge libraries,
  `1,173` substantive headline / `2,258` public theorems, `0` `sorry`,
  `0` `axiom`, `0` `native_decide`, root `Vibe.lean`, `Statements.lean`,
  fail-closed `comparator.json` freeze, and machine-checked epistemic
  dependency DAG `assumption-dag.json` under `pnpm check:lean`)
- [`test/verify/`](test/verify/): `135` deterministic verification
  scripts (`132` standalone plus `3` importing `@/code/`), with `91`
  gated suites and `10` automated in-memory mutant negative controls
  under `pnpm check:verify` (plus `6` external-oracle mutants under
  `pnpm check:oracles`), backed by `27` zero-dependency zero-PRNG Rust
  physics engines (`code/compute/physics/*-rust`), partitioned by scope in
  [`note/master-closure-ledger.md`](note/master-closure-ledger.md) and
  [`note/data/physics-problems.json`](note/data/physics-problems.json):

| Tier | Scope | Selected Verified Suites (`test/verify/` and `code/proof/`) |
| --- | --- | --- |
| **Tier A: Base QCA and Formal Structure** | Exact properties of the bare `{3,4,3,4}` honeycomb and unitary beat `U` with zero bolted-on fields | `D_4` isotropy, `W(F_4)^+` covariance, exact `T`/`CP`/`CPT` with `C`/`P` breaking, spectral collapse `[11.442271, 11.443099]`, all-radius `[[24, 1, 8]]_3` ternary HaPPY QEC (`d = 8 -> 40 -> >= 98`), `28`-gate and trackless reversible Turing universality, associative hyperbolic memory, `227`-model classification (`201` emergent / `26` excluded), and ballistic no-compacton bounds |
| **Tier B: Scoped Bridges and EFT Benchmarks** | Continuum, gauge, gravity, cosmology, chemistry, and mind models requiring explicitly stated extensions or background structures | Unconditional `D_4` Yang-Mills mass gap (`SU(2): 0.287849`, `SU(3): 0.563500`), canonical multi-site 1-hop `GF(3)` brickwork QCA `U_canon` (`4,374`-dim non-Eisenstein `Z[zeta_9][1/6]` reversible) + 1D-4D `SU(2)`/`Delta(27) < SU(3)` dynamical gauge QCAs + receiver-free `q_bg = 0` color-neutral composite-meson Bell/Eberhard transport (`S = 2.516` at fixed `t_pred`, plus `1,728`-dim `2 x 4` `GF(3)` hard-walled strip `S = 2.087` vs free/confined single-quark & `k = 0` controls), unconditional `W(F_4)` degree-2/4 invariant collapse (`rank(R_2) = rank(R_4) = 1`) + 2-loop interacting `D_4^*` QED skeleton (`|Delta c^{(2)}_{1PI}| = 4.82e-21`, `|Delta c^{(2)}_{tot}| = 8.35e-19` vs Collins `O_h` `+7.14e-6`, `> 41`-decade dim-8 Crab/Fermi-LAT/LHAASO clearance) + exact `O^+(4,1; Z[sqrt(2)])` `lambda = 3 + 2 sqrt(2)` horosphere scale tower (`k = 80` spans `10^{61}`) + curved `{3,4,3,4}` Dirac walks, closed-unitary shift-bath & boundary-dispersed hyperbolic tree horizon entropy sinks (`1,024`/`2,048`-dim & `GF(3)` `729`/`2,187`-dim, `b = 11` `1,465`-vertex walk-fed QEC `M = +1.807 bits` vs uniform `+1` refocusing & Past-Hypothesis collapse) + 3D Toom NEC & 4D Peierls persistence, dynamical `N_f = 2+1` QCD, `D_4` overlap chiral fermions & coupled SMG Luttinger zeros, composite Higgs + 2-loop SM RGE, Nelson-Barr + `Z_18` axion quality, `A_4` modular neutrinos, 4D Regge backreaction & unitary black-hole Page curves, Manton sphaleron winding & 3-flavor leptogenesis, DESI DR1/DR2 + Pantheon+ cosmology, `Z = 1..10` HF/LSDA atoms & BCS, `D_4` LBM hydrodynamics, multiscale RG towers, and real human OpenNeuro TMS-EEG `PCI_st` (`ds005620`, `N = 12` awake vs propofol `23.89 -> 9.36`, `d = -1.60`, clean `N = 10` `d = -2.99`, `10/10` drop), full resting EEG (`N = 19`), and full affective music EEG (`ds002721`, `N = 31`, `1,240` trials) ([`note/experiential-unity-boundary.md`](note/experiential-unity-boundary.md)) |
| **Tier C: Negative Controls and Open Frontiers** | Deliberately broken mutants, empirical baselines, and unsolved physics or model-specific gaps kept public | `10` in-memory mutant negative controls (`pnpm check:verify`), `6` external-oracle mutants against NIST CODATA 2022, PDG 2026, DESI, Pantheon+, and `Physlib` (`pnpm check:oracles`), real human EEG dissociation & null baselines (`ds005620` resting CAR `B_int` alpha hypersynchrony increase vs interventional `PCI_st` collapse, unipolar EOG volume conduction, and `ds002721` null `C`-odd scalp asymmetries at `N = 31`), registered prospective `N = 84` simultaneous TMS-EEG PCI/valence protocol ([`note/registered-report-valence-pci.md`](note/registered-report-valence-pci.md)), `14` open fundamental physics frontiers, and `5` model-specific gaps |

| Domain | Headline Formal and Computational Verification Coverage | Key Entry Points |
| --- | --- | --- |
| **Spacetime and Geometry** | `{3,4,3,4}` Coxeter uniqueness, `O^+(4,1; Z[sqrt(2)])` transport & `lambda = 3 + 2 sqrt(2)` horosphere scale tower (`k = 80` spans `10^{61}`), unconditional `W(F_4)` degree-2/4 invariant collapse (`rank(R_2) = rank(R_4) = 1`), 2-loop interacting `D_4^*` QED skeleton vs Collins `O_h`, curved `{3,4,3,4}` `Spin(4,1)`/`Spin(4)` Dirac walks, and `> 41`-decade dim-8 Crab / Fermi-LAT / LHAASO bounds | [`Uniqueness4D.lean`](code/proof/Vibe/Uniqueness4D.lean), [`AllLoopLorentzAndScaleHierarchy.lean`](code/proof/Vibe/AllLoopLorentzAndScaleHierarchy.lean), [`all-loop-lorentz-hierarchy.ts`](test/verify/all-loop-lorentz-hierarchy.ts) |
| **Quantum Mechanics and QEC** | Exact `Z[zeta_9][1/6]` unitarity, `W(F_4)^+` covariance, `T/CP/CPT`, all-radius `[[24, 1, 8]]_3` HaPPY holography, closed-unitary shift-bath & boundary-dispersed hyperbolic tree horizon entropy sinks (`1,024`/`2,048`-dim & `GF(3)` `729`/`2,187`-dim, continuous Quantum Poincare Recurrence), 3D Toom NEC & 4D Peierls persistence, receiver-free `q_bg = 0` composite-meson Eberhard/CHSH Bell violations, and Wigner-von Neumann / CSL discriminators | [`FockBeat.lean`](code/proof/Vibe/FockBeat.lean), [`DynamicalHorizonEntropySink.lean`](code/proof/Vibe/DynamicalHorizonEntropySink.lean), [`dynamical-horizon-entropy-sink.ts`](test/verify/dynamical-horizon-entropy-sink.ts) |
| **Gauge Theory and Yang-Mills** | 4D `D_4` reflection positivity, unconditional Dobrushin block mass gaps (`SU(2)`, `SU(3)`), canonical multi-site 1-hop `GF(3)` brickwork QCA `U_canon` (`4,374`-dim non-Eisenstein `Z[zeta_9][1/6]` reversible), 3D cube `Q_8` Bianchi, 4D `K_5` `SU(2)` spin-network & Eisenstein `Delta(27) < SU(3)` dynamical gauge QCAs, dynamical `U(1)`/`SU(2)`/`GF(3)` fermion-gauge string breaking, and `N_f = 2+1` `D_4` lattice QCD HMC | [`SpectralBlockMassGap.lean`](code/proof/Vibe/SpectralBlockMassGap.lean), [`CanonicalLinkRuleAndAutonomousBell.lean`](code/proof/Vibe/CanonicalLinkRuleAndAutonomousBell.lean), [`canonical-link-autonomous-bell.ts`](test/verify/canonical-link-autonomous-bell.ts) |
| **Standard Model and Flavor** | `Spin(10)/Z_6` charge quantization and 5-anomaly cancellation, `D_4` Neuberger overlap Dirac and multi-site coupled SMG Luttinger zeros, `SO(5)/SO(4)` composite Higgs + 2-loop SM RGE metastability, 2-loop GUT proton window, modular `A_4` TM1 / GST mixing, and Nelson-Barr + `Z_18` axion quality | [`StandardModelMathlib.lean`](code/proof/Vibe/StandardModelMathlib.lean), [`ChiralSMGHiggsStrongCP.lean`](code/proof/Vibe/ChiralSMGHiggsStrongCP.lean), [`chiral-smg-higgs-strong-cp.ts`](test/verify/chiral-smg-higgs-strong-cp.ts) |
| **Gravity and Black Holes** | 4-simplex / `S^4` Plebanski bivector closure, flat vs curved 4D Regge vertex-translation diffeomorphism modes, 16-cell 4D Regge backreaction and Weyl vacuum, holonomy-regularized FLRW and Hayward bounces, QES island Page phase transition, and deterministic unitary many-body evaporation + Hayden-Preskill recovery | [`NonlinearReggeEvaporation.lean`](code/proof/Vibe/NonlinearReggeEvaporation.lean), [`QuantumGravityBlackHoleEvap.lean`](code/proof/Vibe/QuantumGravityBlackHoleEvap.lean), [`quantum-gravity-black-hole-evap.ts`](test/verify/quantum-gravity-black-hole-evap.ts) |
| **Cosmology and Baryogenesis** | Unimodular vacuum decoupling, `{3,4,3,4}` DSI CMB (`omega_log = 2.162338`), DESI DR1/DR2 thawing quintessence vs falsified Cheeger HDE, inelastic `U(1)_{B-L}` dark matter under LZ 2024, Harvey-Turner `28/79` sphaleron equilibrium, `L = 64` Manton sphaleron winding, and 3-flavor leptogenesis | [`InflationDarkMatterCosmo.lean`](code/proof/Vibe/InflationDarkMatterCosmo.lean), [`MeasurementCollapseAndSphaleronBaryogenesis.lean`](code/proof/Vibe/MeasurementCollapseAndSphaleronBaryogenesis.lean), [`cosmo-backreaction-desi.ts`](test/verify/cosmo-backreaction-desi.ts) |
| **Reversible Computation** | `28`-gate Turing and 3-counter Minsky universality, homogeneous `Sym5` and pure-binary full-`W(F_4)` trackless PCAs, Potter bit-slice associative memory, `227`-model classification table, and multiscale RG / hyperbolic federation | [`CounterUniversality3434.lean`](code/proof/Vibe/Compute/CounterUniversality3434.lean), [`FullSymmetryAndMinState.lean`](code/proof/Vibe/FullSymmetryAndMinState.lean), [`MultiscaleHierarchies.lean`](code/proof/Vibe/MultiscaleHierarchies.lean) |
| **Matter, Agency, and Mind** | `Z = 1..10` HF/LSDA atoms, covalent bonding, `{4,3,4}` BCS, 4D `D_4` hydrodynamics, SSA quantum laminarity & Petz Markov blankets, real human OpenNeuro TMS-EEG `PCI_st` (`ds005620`, `N = 12`), full resting propofol (`N = 19`), and full affective music EEG (`ds002721`, `N = 31`, `1,240` trials, exact tied-rank Wilcoxon DP + BH-FDR), `1 + 8` `ASL(2,3)` valence, and `AxiomE` model-theoretic independence | [`MultiCohortHumanEEGAndPCI.lean`](code/proof/Vibe/MultiCohortHumanEEGAndPCI.lean), [`ExperientialUnityBoundary.lean`](code/proof/Vibe/ExperientialUnityBoundary.lean), [`multicohort-human-eeg-pci.ts`](test/verify/multicohort-human-eeg-pci.ts) |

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
3. **Mutant controls and oracles:** Run `pnpm check:verify` (`91` suites,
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
| [**Planck 2018 CMB Priors**](https://arxiv.org/abs/1808.05724) | Chen, Huang & Wang 2019 (`R`, `l_A`, `omega_b`) | Compressed 3x3 correlated CMB distance priors paired with DESI DR1 BAO (`CB-3/5`) |
| [**OpenNeuro Human EEG (`ds005620`, `ds002721`)**](https://openneuro.org/datasets/ds005620) | Bajwa/Nilsen/Storm/Juel (`N = 12` TMS-EEG + `N = 19` resting, propofol vs awake) & Daly et al. (`N = 31`, `1,240` music trials) | Real human interventional TMS-EEG `PCI_st` (Comolatti 100-step grid, delayed `[+32/+40 ms]` & clean `N = 10` controls), full resting scalp covariance (`0` ridge) + peripheral `VEOG`/`HEOG`/`EMG` & CAR confound audit, `992/992` exact Trial-0 trigger bijection, exact tied-rank Wilcoxon DP, continuous bivariate OLS, BH-FDR / Holm multiple-testing correction, and zero-overlap Stouffer calibration (`multicohort-human-eeg-pci.ts`) |
| **Empirical PCI & Valence Studies** | Casali 2013, Sarasso 2015, Casarotto 2016, DEAP 2012, DREAMER 2018 | Published cohort benchmarks (`PCI* = 0.31`, 10-cohort AUC, permutation controls, within-subject power `N = 84`) in [`note/registered-report-valence-pci.md`](note/registered-report-valence-pci.md) |

### Formal Verification Libraries

| Library | Repository | What Vibe Cross-Checks Against It |
| --- | --- | --- |
| [**Mathlib4**](https://github.com/leanprover-community/mathlib4) | `v4.35.0` (direct kernel dependency) | Full Lean `4.35.0` kernel compilation (`170` files, `1,173` headline / `2,258` public theorems, `0` warnings, standard axioms only), including native `RootPairing`/`IsRootSystem`/`IsReduced`/`IsCrystallographic` for `D_4`, `Polynomial.cyclotomic 3/9 Z` and `IsPrimitiveRoot`, `QuaternionGroup 2` and `SL(2, ZMod 3) ->* Matrix.specialUnitaryGroup`, `Quaternion Q`/`R`, `O^+(4,1; Zsqrtd 2)`, `Matrix.det_fromBlocks_zero₁₂`, and Sylvester `Matrix.PosDef` |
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

# Run all 91 gated verification suites + 10 in-memory mutant controls
pnpm check:verify

# Run the live external-oracle cross-check (CODATA 2022, PDG 2026, DESI DR1/DR2, Pantheon+, Physlib)
pnpm check:oracles

# Verify the Lean 4.35.0 proof suite (170 files, 1,173 headline / 2,258 public theorems)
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
   run `pnpm check:verify` for the `91` gated verification suites.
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
- `--mode=verify`: runs `pnpm run check:verify` (all `91` gated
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
