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

The discrete automaton, fast `f64` Rust kernel (`code/kernel/`), exact
`BigInt` verifier (`code/rule/bare-beat.ts`), and Lean 4 proofs stand
completely on their own. You can inspect, run, and falsify every line
of the mathematics without accepting the experience-first postulate.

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
  [**Open Problems Attack Plan**](note/open/open-problems-attack-plan.md),
  [**Gauge Freezing and Yang-Mills Maze Analysis**](note/open/vibe-gauge-freezing-and-ym-maze.md),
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
  Mathlib `v4.35.0` (`196` active modules under `Vibe.lean` plus `43`
  quarantined legacy modules excluded from the headline ledger, `1,208`
  audited headline theorems / `2,360` public declarations, `0` `sorry`,
  `0` `axiom`, `0` `native_decide`, root `Vibe.lean`, `Statements.lean`,
  fail-closed `comparator.json` freeze hashing `8,614` transitive
  definition bodies, machine-checked epistemic dependency DAG
  `assumption-dag.json` under `pnpm check:lean`, and `4/4` Lean
  negative-control compilation mutants under
  [`task/check-lean-mutants.ts`](task/check-lean-mutants.ts), with the
  full audit record in
  [`note/lean-proof-rigor-audit.md`](note/lean-proof-rigor-audit.md))
- [`test/verify/`](test/verify/): `167` deterministic verification
  scripts (`164` standalone plus `3` importing `@/code/`), with `123`
  gated suites and `10` automated in-memory mutant negative controls
  under `pnpm check:verify` (plus `6` external-oracle mutants under
  `pnpm check:oracles`), backed by `59` zero-dependency pure-Rust
  physics engines registered in [`task/reproduce.sh`](task/reproduce.sh)
  (`code/compute/physics/*-rust`), plus the zero-build
  standalone WebGPU reversible pulse simulator
  [`view/reversible-pulse-sim.html`](view/reversible-pulse-sim.html),
  partitioned by scope in
  [`note/master-closure-ledger.md`](note/master-closure-ledger.md) and
  [`note/data/physics-problems.json`](note/data/physics-problems.json):

| Tier | Scope | Selected Verified Suites (`test/verify/` and `code/proof/`) |
| --- | --- | --- |
| **Tier A: Base QCA and Formal Structure** | Exact properties of the bare `{3,4,3,4}` honeycomb and unitary beat `U` with zero bolted-on fields | `D_4` isotropy & 12-line 5-design moments (`M_2=3, M_4=3/2, M_6=3/4|9/8|11/12`), `W(F_4)^+` covariance & `384x384` `176/192` flat-band mixer certification, bound-pair quartic continuum (`rho_inf = 0.99967`), momentum-space Lande hydrogen `1s-2s` / `1s-2p` Lorentz time-dilation clocks (`0.004%` / `0.002%`), exact `T`/`CP`/`CPT` with `C`/`P` breaking, spectral collapse `[11.442271, 11.443099]`, all-radius `[[24, 1, 8]]_3` ternary HaPPY QEC (`d = 8 -> 40 -> >= 98`), `28`-gate and trackless reversible Turing universality, conservative fluidic Fredkin / 4-bit Bennett adder & 24-port `D_4` reversible pulse router (`view/reversible-pulse-sim.html`), associative hyperbolic memory, `227`-model classification (`201` emergent / `26` excluded), and ballistic no-compacton bounds |
| **Tier B: Scoped Bridges and EFT Benchmarks** | Continuum, gauge, gravity, cosmology, chemistry, and mind models requiring explicitly stated extensions or background structures | Unconditional 4D `D_4` site-mirror (`T_2 = K K^H >= 0`, all real `beta`) and root-mirror (`beta >= 0`) Osterwalder-Schrader reflection positivity with `65,536`-state `Q_4` 16-block chessboard, exact 4-dim `SO(5)` spinor Quantum Link Model with continuous `SU(2)` Gauss invariance (`64`-dim triangle, `256`-dim square, `4,096 -> 8`-dim `K_4`, `32`-dim cube with gauge-invariant `Z_2` center twist, `230`-dim `D_4` octahedron ED, plus proved intrinsic `-512 < 0` non-stoquastic sign-problem obstruction vs stoquastic `U(1)` QLM) + 5D `O(5)` FSS threshold (`beta_FSS = 5 I_5 = 0.5782`) + 5D `Z^5` and `D_4 x Z_4` orthogonal `Z_2 x Z_2` BPS twist stiffness (`Delta F = 35.83` / `139.32`, `0` defects across `6,144` 3-cell rhombohedra) and 5D slab geometry contrasts (`uniform 2.34x` vs `{3,4,3,4}` decaying warp `1.09x`), exact non-Abelian Munthe-Kaas RK4 Wilson-flow tangent ODE (`-4 Hess - 2 ad_g`, `480` 24-cell configs `max Liouville err 7.27e-10`, `36 x 36` octahedron 3-term pushforward Hessian `decomp 8.88e-16` with `28/28` negative `H_total` rows) contrasted against `S^3` Polchinski-HJB (`s3_t_pos(2.0) = 0.185941`, 4D `D_4` `t_stall(1.25) = 1/28`), outward-rounded rational-interval `SU(2)` Osterwalder-Seiler KP (`0.00556`, `sigma_KP = -log q = 0.949`) & record block Dobrushin mass gaps (3D `D_3` 100%-disjoint 5-edge diamond `0.679` / `2.95x` to crossover, 3D `Z^3` 100%-disjoint square `0.521`, 4D `D_4` `Q_3`-independent 4-triangle star `SU(2): 0.294` / `3.111x beta_BE^{24c}`, `SU(3): 0.5635` tightened to `rho = 0.9686` / `4.04x` real margin gain, and 100%-disjoint `3 x 3` stars `0.285`), 3D super-renormalizable `SU(2)` Karabali-Nair (`0.3455`) / multi-step `16^3 -> 8^3 -> 4^3 -> 2^3` Balaban covariant RG & uniform stopping-scale theorem, formal conditional Osterwalder-Schrader Clay Millennium reduction theorem (`UniformUVStability /\ CrossoverBridge => OS-RP + V/N_K + uniform gap m > 0 + non-triviality`) with explicit `U(1)` `1/(1+t)^2` and scaling-collapse independence countermodels, precision 4D `D_4` vs `Z^4` `SU(2)` 5x5 variational GEVP + multi-hit Cornell-Luscher + Sommer `r_0` + Wilson flow `t_0` universality (`m(0++)/sqrt(sigma) = 3.300` vs `3.333`, `2.20x` `D_4` anisotropy drop), native `D_4` triangular `b = 2` MK-RG (`4 b_0 ln 2` descent into certified `0.285` Dobrushin basin vs deconfining `U(1)`), 24-cell Balaban 23-link spanning-tree coercivity, live `D_4` `2T`/`2O`/`2I` binary polyhedral subgroup freezing (`1.265 < 1.865 < 3.622`), native 4D 24-cell weight-3 triangular-plaquette `GF(3)`/`Q_8` gauge QCA + 2D/3D cubic brickwork dynamical gauge QCAs, live dynamical-link `Z_2` (`331,776`-dim `6x3`) and `GF(3)` (`34,992`-dim `6x2`) 2D/3D fermion-gauge meson Bell transport (plus exact `73,728`-dim `3D 3x2x2` convergence check) and open-space 3D collimated Bell transport, 4D `Z^4` (`102.53x` uncensored growth) and `D_4` `{3,3,4,3}` (`31.39x` lower-bound growth, `> 25,000x` over 2D/3D controls) thermally self-correcting 2-form toric quantum memory, non-perturbative 4D `W(F_4)` Yukawa Schwinger-Dyson fixed point (`|c_f/c_b - 1| = 0.0` vs Collins `O_h` `4.07e-2`) + 2-body root-24 ED + 4-topology 2-loop `D_4^*` QED & smeared OS Gram matrices, asymmetric chiral `3-4-5-0` 6-fermion SMG (`4,096`-dim full Fock `0` leaked) + 5D `D_4^*` asymmetric chiral domain-wall slab + Karsten-Smit chiral triangle (`98.9%` of `+1/(4 pi^2)`) + 8-site 3D cube `Q_3` `Spin(7)` SMG & `K_4` dynamical `Z_2` backreaction, exact UV-subtracted Goldberger-Wise `k_* = 20` horosphere hierarchy (`35 < 20 ln lambda < 36`) + 1-loop pure-gauge `D_4`/`Z^4` CDG & continuum `R_xi` matching + Parker/MACRO monopole dilution, stabilized CFIQL `SL(2,Z)` modular flavor minima + holomorphic `Z_3^{ST}` Yukawa SVD + coupled Type-I seesaw/Weinberg RGE + full 6-quark/4-CKM `4x4` Nelson-Barr 1L/2L/3L RGE, exact Euclidean `0 <= gamma <= 1` EPRL 4-simplex spin-foam amplitudes (canonical unnormalized intertwiners, zero-parameter `12x12` Hessian Maslov phase `-0.648611`, signed `j^{-12}` Regge correlations `0.940 / 0.858 / 0.999` vs Barrett-Crane), true indefinite `24x24` 24-cell `B^4` Einstein-Hilbert Regge Hessian with coupled 2-generation raw 16-cell Schur RG (`-4 -> -8 -> -59.73`, Sylvester inertia `(1,4,19) -> (1,4,11) -> (1,4,5)`), 12-qubit (`4,096`-dim) Hayden-Preskill unitary scrambling-and-evaporation with explicit Petz transpose (`t = 0`) decoding (`0.981` vs Wannier-Stark `0.304`) & Oppenheimer-Snyder bounce, exact PRL 130 erratum Majorana/Gran Sasso/Vinante 47-layer cantilever/LPF collapse exclusion triangle, exact KM84 3D `SU(2)`-Higgs BVP (`9.093 TeV`) + `L = 14^3` lattice & index-1 Morse saddle + 3+1D/3D `L = 8` symplectic winding, joint real Planck PR3 `TT+TE+EE` `3x3` Knox + Chen 2019 CMB + DESI DR2 + Pantheon+ 20-bin `STAT+SYS` + SH0ES + HEPData LZ 2024 KK-WIMP/`Z_3`-SIMP/`Z_18`-axion + Starobinsky plateau RK4, and cross-lab human EEG (`PhysioNet Sleep-EDF v1.0.0 N = 12` within-subject Wake/REM/N3 with Bluestein surrogates & Freedman-Lane ANCOVA, plus OpenNeuro `ds005620`, `ds004541`, `ds002721`, `ds003751`) ([`note/experiential-unity-boundary.md`](note/experiential-unity-boundary.md)) |
| **Tier C: Negative Controls and Open Frontiers** | Deliberately broken mutants, empirical baselines, and unsolved physics or model-specific gaps kept public | `10` in-memory mutant negative controls (`pnpm check:verify`), `6` external-oracle mutants against NIST CODATA 2022, PDG 2026, DESI, Pantheon+, and `Physlib` (`pnpm check:oracles`), structural no-go walls (discrete bare-`alpha` `291 sigma` wall, smooth-pocket modular hierarchy wall `0/1000`, `2T`/`2O`/`2I` classical subgroup freezing wall, unit-coefficient Froggatt-Nielsen wall, `n = 3` axion EDE runaway vs Planck `omega_c h^2`, Cheeger HDE falsification `Delta chi^2 = +103.0`, minimal `SU(5)` proton-decay exclusion, Planck PR3 `TT+TE+EE` honest null `p = 0.850`), real human EEG dissociation & null baselines (`Sleep-EDF` 4/4 nonlinear LZC excess nulls `p >= 0.120` & `0/6` universal anesthesia Holm survivors, `ds005620` resting CAR `B_int` alpha hypersynchrony increase vs interventional `PCI_st` collapse, `ds004541` early-`roc` incomplete recovery and `60.71%` `common_12` bad-slot audit, `ds002721` and `ds003751` null `C`-odd scalp asymmetries), registered prospective `N = 84` simultaneous TMS-EEG PCI/valence protocol ([`note/registered-report-valence-pci.md`](note/registered-report-valence-pci.md)), `14` open fundamental physics frontiers, and `5` model-specific gaps |

| Domain | Headline Formal and Computational Verification Coverage | Key Entry Points |
| --- | --- | --- |
| **Spacetime and Geometry** | `{3,4,3,4}` Coxeter uniqueness, `O^+(4,1; Z[sqrt(2)])` transport & `lambda = 3 + 2 sqrt(2)` horosphere scale tower (`k = 80 <-> 141.0` e-folds), bare `D_4` 12-line 5-design moments + `384x384` `176/192` flat-band mixer certification + momentum-space Lande hydrogen `1s-2s`/`1s-2p` Lorentz time-dilation clocks (`0.004%`/`0.002%`), unconditional `W(F_4)` degree-2/4 invariant collapse, non-perturbative 4D `W(F_4)` Yukawa Schwinger-Dyson fixed point (`g = 0.5..4.0`, `|c_f/c_b - 1| = 0.0` vs Collins `O_h` `4.07e-2`) + `lambda_1`-Ball-Chiu SD QED vector Ward & quenched `SU(2)` meson dispersion + Ostrogradsky ghost obstruction vs Pick/Thiele OS Kallen-Lehmann Lorentzian lightcone isotropy (`|c_Lor - 1| = 1.0e-14`), complete 4-topology 2-loop `D_4^*` QED with unprojected 9-term photon Ward cancellation, curved `{3,4,3,4}` Dirac walks, and `> 41`-decade dim-8 Crab / Fermi-LAT / LHAASO bounds | [`Uniqueness4D.lean`](code/proof/Vibe/Uniqueness4D.lean), [`BareSubstrateKinematicsAndIsotropy.lean`](code/proof/Vibe/BareSubstrateKinematicsAndIsotropy.lean), [`DynamicalChiralGaugeSMGAndLorentzianQFT.lean`](code/proof/Vibe/DynamicalChiralGaugeSMGAndLorentzianQFT.lean) |
| **Quantum Mechanics and QEC** | Exact `Z[zeta_9][1/6]` unitarity, `W(F_4)^+` covariance, `T/CP/CPT`, all-radius `[[24, 1, 8]]_3` HaPPY holography, 4D `Z^4` and `D_4` `{3,3,4,3}` thermally self-correcting `Z_2` and native ternary `GF(3)` 2-form toric quantum memory (`b_2 = 6`, all 6 primal `D_4` 2-cycles, uncensored `L = 3` scaling `Z^4 268.4x` / `D_4 7.35x`, `> 4,834x` vs 2D & `> 27,515x` vs 3D, equalized local CA settling, BHM exponential splitting), unitary 24-port walks on `{3,4,3,4}` Coxeter balls `B_1..B_3` (`8,857` vertices) + thermal Landauer horizon bounds, live dynamical-link `Z_2`, `GF(3)`, and exact multi-link `Q_8 < SU(2)` string-breaking ED (`dim = 17..145`) + coupled `9 x 9` bipartite singlet Bell transport (5 channels including asymmetric DFS-breaking spin-dephasing control), and exact PRL 130 erratum Majorana/Gran Sasso/Vinante 47-layer cantilever/LPF/Diosi-Penrose collapse exclusion triangle | [`FockBeat.lean`](code/proof/Vibe/FockBeat.lean), [`Ternary4DAutonomousQECAndNonAbelianBell.lean`](code/proof/Vibe/Ternary4DAutonomousQECAndNonAbelianBell.lean), [`CollapseBoundsAnd3DSphaleron.lean`](code/proof/Vibe/CollapseBoundsAnd3DSphaleron.lean) |
| **Gauge Theory and Yang-Mills** | Unconditional 4D `D_4` site-mirror (`T_2 = K K^H >= 0`) and root-mirror (`beta >= 0`) OS reflection positivity + `65,536`-state `Q_4` chessboard, exact 4-dim `SO(5)` `SU(2)` and 20-dim `SU(6)` 3-rishon `SU(3)` (`1 + 9 + 9 + 1`, proved `-1280/81 < 0` sign obstruction) Quantum Link Models, LPS Ramanujan dense `S_5`/`S_13` `SU(2)` generators escaping finite `2T`/`2O`/`2I` freezing + dual Peter-Weyl `6j` ED + 4D lattice `CP^1` Ward (`5.44e-17`) + `Z_2`/`Z_3` string-net topological splitting, 5D `O(5)` FSS threshold & `Z_2 x Z_2` BPS twist stiffness, exact Munthe-Kaas RK4 Wilson-flow tangent ODE vs `S^3` Polchinski-HJB, record outward-rounded rational-interval Dobrushin mass gaps (3D `D_3` `0.679`, 3D `Z^3` `0.521`, 4D `D_4` `Q_3`-star `SU(2): 0.294`, `SU(3): 0.5635` `rho = 0.9686`), 3D `16^3 -> 2^3` and 4D `D_4` `8^4 -> 4^4 -> 2^4` covariant Balaban RG, formal conditional Osterwalder-Schrader Clay Millennium reduction theorem, precision 4D `D_4` vs `Z^4` `SU(2)` and `SU(3)` 5x5 variational GEVP + multi-hit Cornell-Luscher + Sommer `r_0` + Wilson flow `t_0` universality (`SU(3)` `4.51x` `D_4` anisotropy drop), finite `SU(3)` subgroup freezing (`Delta(27) < Delta(54) < Sigma(216) < S(1080)`) with adjoint shifts, 1-loop pure-gauge `D_4`/`Z^4` CDG matching, native 4D 24-cell `GF(3)`/`Q_8` gauge QCA, and `N_f = 2+1` `D_4` lattice QCD HMC | [`HyperbolicDenseGaugeAndDualPeterWeyl.lean`](code/proof/Vibe/HyperbolicDenseGaugeAndDualPeterWeyl.lean), [`D4SU3GlueballAndRishonQuantumLink.lean`](code/proof/Vibe/D4SU3GlueballAndRishonQuantumLink.lean), [`D3D4BlockMassGapAnd3DBalabanBridge.lean`](code/proof/Vibe/D3D4BlockMassGapAnd3DBalabanBridge.lean), [`OsterwalderSchraderContinuumMassGap.lean`](code/proof/Vibe/OsterwalderSchraderContinuumMassGap.lean) |
| **Standard Model and Flavor** | `Spin(10)/Z_6` charge quantization and 5-anomaly cancellation, live dynamical truncated `U(1)` `3-4-5-0` chiral SMG (`[H, G_v] = 0`, Ward `2.0e-13`, Aharonov-Bohm flux stiffness `|D_s^dyn| <= 0.0586` vs metallic `499.6` and Higgs `m_A = 2.519`) + 5D `D_4^*` slab with genuine 4-fermion `Spin(7)` mirror-wall SMG + Karsten-Smit chiral triangle (`98.9%` of `+1/(4 pi^2)`, `16`-Weyl `0.0` vs `15`-Weyl `0.02505`), genuine 14-term `Spin(7)` Cayley 4-form SMG on 8-site 3D cube `Q_3` & coupled `K_4` dynamical `Z_2` plaquette backreaction, Goldberger-Wise `k_* = 20` horosphere hierarchy + `D_4` CDG/`R_xi` matching + monopole Parker dilution + `Spin(10)` vs `SU(5)` proton decay, stabilized CFIQL `SL(2,Z)` modular flavor minima + holomorphic `Z_3^{ST}` Yukawa SVD + coupled Type-I seesaw/Weinberg RGE, and full 6-quark/4-CKM `4x4` Nelson-Barr 1L/2L/3L RGE + `Z_18` axion quality | [`DynamicalChiralGaugeSMGAndLorentzianQFT.lean`](code/proof/Vibe/DynamicalChiralGaugeSMGAndLorentzianQFT.lean), [`HyperbolicHierarchyAndD4Matching.lean`](code/proof/Vibe/HyperbolicHierarchyAndD4Matching.lean), [`ModularFlavorSeesawAndStrongCPRGE.lean`](code/proof/Vibe/ModularFlavorSeesawAndStrongCPRGE.lean) |
| **Gravity and Black Holes** | Unbounded Lorentzian `SL(2, C)` EPRL principal-series Casimir + 1D symmetric-boost-slice BDFGH oscillations (`gamma = 0.2375..2.0`, `corr >= 0.9565`) + 16-simplex Lorentzian tent evolution (`EOM <= 4.6e-16`), exact Euclidean `0 <= gamma <= 1` EPRL 4-simplex spin-foam amplitudes & true indefinite `24x24` 24-cell `B^4` Einstein-Hilbert Regge Hessian with coupled 2-generation Schur RG, curved `S^4` Bahr-Dittrich `O(N^{-4})` restoration (`61,106x` drop), Litim FRG UV fixed point, 1+1D JT/RST dilaton apparent horizon & exact finite-`x_R^+` QES minimax Page crossover (`u_Page/u_evap = 0.333`) + explicit JRSWW twirled-Petz interior decoding (`0.651 -> 0.958`), 3+1D inhomogeneous holonomy-regularized LTB multi-shell dust collapse with dual apparent horizons reducing to Oppenheimer-Snyder bounce physics, Hayward core ceiling, and 12-qubit Hayden-Preskill unitary scrambling-and-evaporation | [`LorentzianEPRLAndDynamicalCollapse.lean`](code/proof/Vibe/LorentzianEPRLAndDynamicalCollapse.lean), [`EPRLQuantumGravityAndUnitaryCollapse.lean`](code/proof/Vibe/EPRLQuantumGravityAndUnitaryCollapse.lean), [`lorentzian-eprl-dynamical-collapse.ts`](test/verify/lorentzian-eprl-dynamical-collapse.ts) |
| **Cosmology and Baryogenesis** | Unimodular vacuum decoupling, joint real NASA IRSA Planck 2018 PR3 `TT+TE+EE` exact `3x3` Knox GLS test of `{3,4,3,4}` `omega_log = 2.162338` (`p = 0.850`, 430-prime Weyl QMC calibration, `2.48x` CMB-S4 gain), conditional Starobinsky/horosphere plateau RK4 (`N = 58: n_s = 0.9667, r = 0.00316`), Past Hypothesis cusp entropy arrow, joint Chen 2019 CMB + DESI DR2 + Pantheon+ 20-bin `STAT+SYS` + SH0ES 4-probe cosmology fits (warped-scalar NEC vs falsified Cheeger HDE `Delta chi^2 = +103.0`), HEPData LZ 2024 KK-WIMP / `Z_3` SIMP / `Z_18` axion + `U(1)_{B-L}` inelastic dark twin, Harvey-Turner `28/79` sphaleron equilibrium, exact KM84 3D `SU(2)`-Higgs BVP (`9.093 TeV`) + `L = 14^3` lattice & index-1 Morse saddle + 3+1D/3D `L = 8` symplectic winding, and 3-flavor leptogenesis | [`DarkSectorAndJointCosmology.lean`](code/proof/Vibe/DarkSectorAndJointCosmology.lean), [`CollapseBoundsAnd3DSphaleron.lean`](code/proof/Vibe/CollapseBoundsAnd3DSphaleron.lean), [`CosmologyRealDataAndBaryogenesis.lean`](code/proof/Vibe/CosmologyRealDataAndBaryogenesis.lean) |
| **Reversible Computation** | `28`-gate Turing and 3-counter Minsky universality, conservative fluidic 5-port 6-Fredkin & 4-bit Bennett full adders, 24-port `D_4` ternary pulse router + 16-bit Gray swirl capacitor vs leaky-AND Landauer control + standalone WebGPU viewer (`view/reversible-pulse-sim.html`), homogeneous `Sym5` and pure-binary full-`W(F_4)` trackless PCAs, Potter bit-slice associative memory, `227`-model classification table, and multiscale RG / hyperbolic federation | [`ReversibleFluidicAndHoneycombPulseComputer.lean`](code/proof/Vibe/ReversibleFluidicAndHoneycombPulseComputer.lean), [`reversible-fluidic-pulse.ts`](test/verify/reversible-fluidic-pulse.ts), [`reversible-pulse-sim.html`](view/reversible-pulse-sim.html) |
| **Matter, Agency, and Mind** | `Z = 1..10` HF/LSDA atoms, covalent bonding, `{4,3,4}` BCS, 4D `D_4` hydrodynamics, SSA quantum laminarity & Petz Markov blankets, real PhysioNet Sleep-EDF Expanded v1.0.0 (`N = 12` within-subject Wake/REM/N3, `180` condition-blind 60 s epochs, exact Bluestein surrogates, Freedman-Lane ANCOVA `4/4` REM > N3 Holm-FL survivors, honest 4/4 nonlinear nulls & `0/6` universal anesthesia Holm audit), cross-lab real human OpenNeuro EEG (`ds005620` TMS-EEG `PCI_st` `N = 12` & resting `N = 19`, `ds004541` clinical propofol `N = 7`, `ds002721` music `N = 31`, `ds003751` DENS affective `N = 40/49`), `1 + 8` `ASL(2,3)` valence, and `AxiomE` model-theoretic independence | [`HumanSleepStageUnityAndValence.lean`](code/proof/Vibe/HumanSleepStageUnityAndValence.lean), [`CrossLabHumanEEGAndAnesthesiaReplication.lean`](code/proof/Vibe/CrossLabHumanEEGAndAnesthesiaReplication.lean), [`ExperientialUnityBoundary.lean`](code/proof/Vibe/ExperientialUnityBoundary.lean) |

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
   read the blind five-seat audit in
   [`note/lean-proof-rigor-audit.md`](note/lean-proof-rigor-audit.md),
   check [`code/proof/assumption-dag.json`](code/proof/assumption-dag.json)
   with `pnpm check:dag`, run `pnpm check:lean -- --no-build` for the
   static, DAG, and `BigInt` audit, or run
   [`task/check-lean-mutants.ts`](task/check-lean-mutants.ts) to test
   the `4` Lean negative-control mutants.
3. **Mutant controls and oracles:** Run `pnpm check:verify` (`123` suites,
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
| [**Pantheon+ SH0ES**](https://github.com/PantheonPlusSH0ES/DataRelease) | Brout et al. 2022 (`1,701` SNe, 20-bin `STAT+SYS` cov, `emcee` chains) | Catalog and covariance integrity plus flat-`LambdaCDM` `Omega_m = 0.3327 +- 0.0182` consistency and 4-probe joint fits with Planck CMB + DESI DR2 + SH0ES (`EXO-4`, `dark-sector-joint-cosmology.ts`) |
| [**Planck 2018 PR3 TT/TE/EE & Distance Priors**](https://irsa.ipac.caltech.edu/data/Planck/release_3/) | NASA IRSA PR3 `TT`, `TE`, `EE` + best-fit theory & verbatim Chen-Huang-Wang 2019 (`R`, `l_A`, `omega_b`) | Direct GLS and exact `3x3` Knox `TT+TE+EE` test of `{3,4,3,4}` `omega_log = 2.162338` (`A_hat = 0.00101`, `p = 0.850`, 430-prime Weyl QMC calibration, `2.48x` CMB-S4 tightening) plus 4-probe cosmology fits (`cosmology-realdata-baryogenesis.ts`, `dark-sector-joint-cosmology.ts`) |
| [**LZ 2024 Direct Detection (HEPData)**](https://www.hepdata.net/record/ins2841863) | HEPData `ins2841863` v2 (4.2 tonne-yr WS2024 WIMP limit) | Direct spin-independent exclusion checks of KK WIMP (`1150 GeV`, `0.246x`), `Z_3` SIMP, `Z_18` axion, and perturbative `U(1)_{B-L}` `Z'` inelastic dark twins with exact Helm Xe-131 form factor (`cosmology-realdata-baryogenesis.ts`, `dark-sector-joint-cosmology.ts`) |
| [**PhysioNet Sleep-EDF Expanded**](https://physionet.org/content/sleep-edfx/1.0.0/) | Kemp et al. v1.0.0 (`N = 12` within-subject Wake/REM/N3, `180` 60 s epochs) | Condition-blind within-subject sleep-stage complexity and unity audit (`72/72` zero-ridge SPD matrices, exact length-6000 Bluestein DFT phase-randomized surrogates, Freedman-Lane ANCOVA `4/4` `REM > N3` Holm-FL survivors, honest 4/4 nonlinear LZC excess nulls, and `0/6` universal anesthesia Holm audit; `human-sleep-unity-valence.ts`) |
| [**OpenNeuro Human EEG (`ds005620`, `ds004541`, `ds002721`, `ds003751`)**](https://openneuro.org/datasets/ds005620) | Bajwa/Nilsen/Storm/Juel (`N = 12` TMS-EEG + `N = 19` resting), clinical propofol `ds004541` (`N = 7`), Daly music `ds002721` (`N = 31`, `1,240` trials), DENS affective `ds003751` (`N = 40/49`) | Real human interventional TMS-EEG `PCI_st` with condition-blind bi-exponential stress tests, cross-lab clinical propofol `7 x 8 s` LZC and `D_eff` replication (`6/7`, `p = 0.03125`), peripheral `VEOG`/`HEOG`/`EMG` confound audit, objective `500 uV` RMS artifact gates, exact tied-rank Wilcoxon DP, BH-FDR / Holm multiple-testing correction, and honest `C`-odd scalp null baselines (`multicohort-human-eeg-pci.ts`, `crosslab-human-eeg-replication.ts`) |
| **Empirical PCI & Valence Studies** | Casali 2013, Sarasso 2015, Casarotto 2016, DEAP 2012, DREAMER 2018 | Published cohort benchmarks (`PCI* = 0.31`, 10-cohort AUC, permutation controls, within-subject power `N = 84`) in [`note/registered-report-valence-pci.md`](note/registered-report-valence-pci.md) |

### Formal Verification Libraries

| Library | Repository | What Vibe Cross-Checks Against It |
| --- | --- | --- |
| [**Mathlib4**](https://github.com/leanprover-community/mathlib4) | `v4.35.0` (direct kernel dependency) | Full Lean `4.35.0` kernel compilation (`0` warnings, standard axioms only, fail-closed transitive definition-body freeze in `comparator.json`), including native `RootPairing`/`IsRootSystem`/`IsReduced`/`IsCrystallographic` for `D_4`, `Polynomial.cyclotomic 3/9 Z` and `IsPrimitiveRoot`, `QuaternionGroup 2` and `SL(2, ZMod 3) ->* Matrix.specialUnitaryGroup`, `Quaternion Q`/`R`, `O^+(4,1; Zsqrtd 2)`, `Matrix.det_fromBlocks_zero₁₂`, `HasDerivAt`, and Sylvester `Matrix.PosDef` |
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

# Run all 123 gated verification suites + 10 in-memory mutant controls
pnpm check:verify

# Run the live external-oracle cross-check (CODATA 2022, PDG 2026, DESI DR1/DR2, Pantheon+, Physlib)
pnpm check:oracles

# Verify the Lean 4.35.0 proof suite, transitive freeze, and Lean compilation mutants
pnpm check:lean
pnpm check:lean -- --no-build   # structural + assumption DAG + BigInt audit without Lean installed
pnpm check:dag                  # verify code/proof/assumption-dag.json (0 cycles, quarantined_legacy isolated)
npx tsx --tsconfig tsconfig.json task/check-lean-mutants.ts  # 4/4 Lean negative-control mutants (LM1..LM4)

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
   run `pnpm check:verify` for the `123` gated verification suites.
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
- `--mode=verify`: runs `pnpm run check:verify` (all `123` gated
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
