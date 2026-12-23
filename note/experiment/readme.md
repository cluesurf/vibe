# The Vibe experiment suite: index and map

This tree lets you see the whole experiment corpus at a glance, find any single
experiment fast, understand what is covered and what is not, and extend the
suite without reverse-engineering it.

The live experiment catalog in `test/registry.csv` holds **1,845 canonical rows** as the authoritative count (see [../verification-discipline.md](../verification-discipline.md)). Each is a small,
deterministic kernel or simulation that states one claim, grades itself
at a depth tier, and (for the strong ones) compares against a computed
control that could have failed. Not every experiment runs on the
discrete substrate: the `substrates` field says which do, and
`pnpm check:labels` keeps that field honest. No one is going to read
over a thousand files directly, so this folder is the way in.

## The suite in one paragraph

Vibe theory says reality is a growing {3,4,3,4} hyperbolic honeycomb carrying a
ternary tone, updated by one reversible conserving local rule, with physics, the
quantum, and selves all emergent from that discrete base. The experiments test
that program piece by piece: the base axioms, the forced substrate, the
emergence of the Standard Model, gravity, the quantum, spacetime, and the self.
Each result is a measured quantity on the substrate, graded plainly, with the
negatives kept.

## How this tree is organized

- **This file** is the master map: the arenas, the coverage, the tiers, the
  themes, the reading paths, and how to extend.
- **`<arena>/readme.md`** (one per arena, 19 of them) is the full, distilled
  index of that arena, every experiment grouped by sub-theme with a one-line
  distillation. Start in an arena when you know the topic.
- **[concepts.md](concepts.md)** is the cross-index: it walks the big ideas
  (reversibility, emergence, the forced substrate, controls, and so on) and
  points into the arenas. Start here when you know the idea but not the arena.
- **[../library/readme.md](../library/readme.md)** documents the reusable code
  the experiments are built from.

## The arenas

Every experiment lives in exactly one arena (its `test/experiment/<arena>/`
folder). Counts are file counts.

| arena | files | registered | what it tests |
|:--- | ---: | ---: |:--- |
| [selves](selves/readme.md) | 176 | 175 | whether a bound, self-maintaining self emerges from lossy coarse-graining: binding, agency, integration, identity, death, nesting, self-model, self-localization |
| [gauge](gauge/readme.md) | 223 | 228 | the Standard Model gauge group, charges, forces, the mass hierarchy, Koide, and generations, emerging from the substrate, and the strong force simulated and mapped to published values, with SU(3) measured absent from the rule ([strong-force](gauge/strong-force.md)) and what a base would need to carry it ([what-the-base-needs](gauge/what-the-base-needs.md)) |
| [foundations](foundations/readme.md) | 143 | 151 | the base axioms: the ternary tone, the one reversible rule, records and the arrow, the pinch to dimension eight, the substrate forced, the SM from the seed, and the rule's own limits (no amplitudes, a period-three vacuum) |
| [quantum](quantum/readme.md) | 149 | 157 | the quantum on stated models (the coined Dirac walk, tight-binding chains, small Hilbert spaces): Born rule, entanglement, measurement as settling, topological walks. None of it yet runs the base rule, see [../verification-discipline.md](../verification-discipline.md) |
| [gravity](gravity/readme.md) | 55 | 55 | gravity as emergent and entropic: curvature from the area law, Einstein as an equation of state, the dark sector, horizons |
| [cosmology](cosmology/readme.md) | 57 | 57 | the growing wake: self-creation from the void, expansion, dimension selection, inflation, the CMB, dark energy |
| [spin](spin/readme.md) | 67 | 75 | spinors and fermions from the 24-cell and D4 coin: the double cover, Dirac, triality, anyons, and textbook atomic and nuclear calculations |
| [relativity](relativity/readme.md) | 88 | 86 | Lorentz invariance and the light cone as emergent from a fixed lattice (the hard problem for any discrete theory) |
| [geometry](geometry/readme.md) | 38 | 38 | why {3,4,3,4}: the 24-cell, F4, hyperbolic tessellation, curvature, the exceptional-algebra spine |
| [holography](holography/readme.md) | 36 | 36 | bulk-boundary duality: the area law, Ryu-Takayanagi, celestial holography, error-correcting codes |
| [substrate-survey](substrate-survey/readme.md) | 30 | 30 | why this geometry and not another: the same battery re-run on rival lattices |
| [data-structure](data-structure/readme.md) | 28 | 28 | the substrate as a data plane: capacity, indexes, paths, routing |
| [associative](associative/readme.md) | 16 | 16 | content-addressable memory on the bulk: recall, Hopfield attractors, capacity from curvature |
| [renormalization](renormalization/readme.md) | 17 | 19 | the coarse-graining tower and the renormalization-group flow to the continuum, and the committed rule's screen ([engine-and-screen](scale/engine-and-screen.md)) |
| [computation](computation/readme.md) | 17 | 17 | universal computation on the substrate: reversible CA, the railway, goal-directed search |
| [fluids](fluids/readme.md) | 33 | 33 | lattice-gas hydrodynamics: emergent Navier-Stokes, conservation laws, exotic phases |
| [addressing](addressing/readme.md) | 14 | 14 | the addressing scheme and greedy geometric routing on the honeycomb |
| [method](method/readme.md) | 24 | 24 | meta-experiments about the suite: the rigidity test, the anti-fooling gates, the integer-relation null, the eigensolver witness, the determinism and continuity scans, and verdicts over a family of link starts |
| matter | 16 | (under spin and quantum) | stand-in atoms and molecules, the electron token's band and g, and the doublet as the electron's label |
| [general](general/readme.md) | 1 | (under renormalization) | the exact renormalization mechanism |
| **total** | **1,228** | **1,239** | a file may register more than one experiment |

## The coverage map

Depth tier by arena, plus the paper-grade count. This is the scope-and-coverage
view: where the suite is deep, where it is thin, and where it has no
control-gated result yet.

Counts by catalog category, regenerated 2026-09-26 from
`test/catalog.csv` (1,239 experiments), after the 2026-08-31 audit
regraded every L3 that never ran a substrate.

| arena | L0 | L1 | L2 | L3 | paper |
|:--- | ---: | ---: | ---: | ---: | ---: |
| selves | 3 | 14 | 144 | 14 | 109 |
| foundations | 0 | 40 | 109 | 2 | 115 |
| gauge | 3 | 49 | 166 | 10 | 46 |
| quantum | 1 | 31 | 125 | **0** | 68 |
| cosmology | 1 | 11 | 38 | 7 | 37 |
| gravity | 4 | 12 | 38 | 1 | 24 |
| relativity | 1 | 7 | 75 | 3 | 35 |
| spin | 1 | 22 | 52 | **0** | 30 |
| geometry | 0 | 13 | 23 | 2 | 20 |
| holography | 0 | 8 | 24 | 4 | 18 |
| substrate-survey | 0 | 17 | 12 | 1 | 13 |
| data-structure | 0 | 16 | 12 | **0** | 28 |
| fluids | 0 | 1 | 31 | 1 | 15 |
| renormalization | 0 | 3 | 13 | 3 | 8 |
| associative | 0 | 2 | 9 | 5 | 16 |
| computation | 0 | 2 | 15 | **0** | 10 |
| addressing | 0 | 5 | 9 | **0** | 3 |
| method | 0 | 7 | 17 | 0 | 9 |
| **total** | **14** | **260** | **912** | **53** | **604** |

The bulk of the suite is L2 (known physics reproduced on a stated
model). 53 experiments reach L3 (one base rule, a measured consequence,
a computed control), down from 92 before the audit (50 after its first
sitting, 45 once the five geometry-only holography results were
regraded, 52 with the committed-rule measurements since, the latest the screen renderer and the charge-mode law, 53 with the finite-state limit of counted light, E-FRC-0204), and 604 are paper-grade. The bolded zeros are the arenas with no L3. Quantum and
spin are zero because every former L3 there ran a hand-written coined
walk or a textbook calculation, never the rule
(`foundations/rule-has-no-amplitudes`). That is the clearest place to
strengthen, and the honest statement of where the program stands.

## The depth tiers

Every experiment declares a `depth`. The tiers are a plain grading scale, not a
quality ranking.

These are the rubric's definitions from `../experimental-methodology.md`,
which this file used to paraphrase loosely (it called L0 "illustrative").
The rubric is the authority.

- **L0** circular. The answer was put in by hand, so the experiment
  proves nothing on its own. Kept only as an honest consistency note.
- **L1** known math. Correctly confirms an established mathematical fact
  (the 24 directions form the binary tetrahedral group, the antisymmetric
  combination of a vector with itself vanishes).
- **L2** known physics. Reproduces a known construction on a stated model
  (a coined Dirac walk, lattice gauge theory, a free-fermion chain).
  Most of the suite, and most of what the papers call "reproduced".
- **L3** emergent. One base rule (a mesh plus a collision run through
  `beat`, or a substrate builder plus a dynamics on it) produces the
  result as a measured consequence, **with a computed control that could
  have failed** (a scramble, a flat lattice, a lossy rule, the arrow off).
  A controlless L3 is downgraded to `partial` by the runner. A textbook
  calculation or a model with no rule in it is never L3, whatever its
  control.
- **paper: true** marks an experiment whose result is clean enough to cite.

The controls (`code/control/`) are the discipline: `scrambleNeighbors` (breaks
the geometry), a flat lattice (removes curvature), and `erasingCollision` (a
lossy rule, removes reversibility). An L3 claim has to beat its control.

## The cross-cutting themes

The arenas are folders, but the ideas run across them. The full walk is in
[concepts.md](concepts.md). The big ones:

- **The substrate is forced, not chosen.** foundations, geometry, and
  substrate-survey converge on {3,4,3,4} and the 24-cell from many independent
  routes, and show rival lattices failing.
- **Everything is emergent.** gauge, quantum, gravity, relativity, and selves
  each grow a piece of known physics out of the same base, none put in by hand.
- **Reversibility and records.** the one rule is exactly reversible and erases
  nothing, so the arrow of time is emergent (foundations, cosmology, quantum).
- **Controls are the point.** the L3 experiments across every arena compare
  against a scramble, a flat lattice, or a lossy rule.
- **The self is a pattern, not a thing.** selves is the largest arena because
  binding, agency, and identity are the hardest and most-tested claims.

## Reading paths (start here)

Four curated walks for diving in cold.

- **The newcomer.** [foundations](foundations/readme.md) (the base) then
  [geometry](geometry/readme.md) (the substrate) then one emergence arena you
  like ([quantum](quantum/readme.md) or [selves](selves/readme.md)).
- **The physicist.** [foundations](foundations/readme.md) then
  [gauge](gauge/readme.md), [spin](spin/readme.md),
  [gravity](gravity/readme.md), [relativity](relativity/readme.md),
  [holography](holography/readme.md). The Standard Model and spacetime program.
- **The mind-and-self reader.** [selves](selves/readme.md) start to finish,
  then [quantum](quantum/readme.md) (measurement) and
  [associative](associative/readme.md).
- **The skeptic.** [method](method/readme.md) (the anti-fooling gates) then
  [substrate-survey](substrate-survey/readme.md) (rival lattices) then scan any
  arena's "controls and negatives" section.

## Coverage gaps and where to extend

The suite catches its own holes. The clearest ones:

- **Arenas with no L3 yet:** foundations, data-structure, computation, fluids,
  addressing. Each has substantive L2 work but no control-gated result. Adding
  a scramble or flat-lattice control to a key L2 experiment there is the highest
  value extension.
- **A registry gap:** `renormalization-tower.ts` declares [`E-SLF-0100`](../../test/experiment/selves/renormalization-tower.ts) inside
  the file, but `registry.csv` skips 0100 (175 selves rows for 176 files). The
  registry needs that row added and the catalog regenerated.
- **Thin arenas by count:** method (3) and general (1) are meta and could hold
  more anti-fooling and cross-suite consistency checks.
- **Open frontiers named in the arenas:** the three-generations count (gauge,
  spin), Lorentz-from-a-fixed-lattice at high energy (relativity), fully
  reversible bulk gravity (gravity), and the single definite quantum outcome
  (quantum) are the standing open problems, each flagged in its arena doc.

## How to add an experiment

The suite is meant to grow. To add one:

1. **Write the file** at `test/experiment/<arena>/<slug>.ts`. Use the
   `experiment()` and `verdict()` scaffold from `test/scaffold/`. Give it an
   `id`, a `code`, a `title`, a `category`, a `depth` (L0 to L3), and `paper`.
2. **Add a control if you want L3.** Compare against `scrambleNeighbors`, a flat
   lattice, or `erasingCollision`, and pass the control result in `control`. An
   L3 claim without a separating control downgrades to L2.
3. **Pick the next code.** Codes are $`E-<ARENA>-<NNNN>`$, numbered per arena. Use
   the next free number for that arena (see the arena doc or the registry).
4. **Register it.** Add the row to `test/registry.csv`, import it in the barrel
   `test/experiment/all.ts`, and regenerate `test/catalog.ts`. Update the arena
   count in this map and add the one-line to the arena doc.
5. **Keep it deterministic.** No `Math.random`, no seed, no generator, no
   hash used as a draw (E-MTH-0015 fails the file). Starts and nulls come from
   enumeration or `code/tool/weyl` (`makeWeyl({ start })`, `weylPoint`). A
   probability is a count over deterministic histories. Vary size and the
   enumerated starts. Surface the negatives.

## Where the code lives

The experiments are thin. The physics lives in `code/`, documented in
[../library/readme.md](../library/readme.md): the substrate, the tone, the rule,
the dynamics, the coarse-graining, the measures, the controls, and the rest.
