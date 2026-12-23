# Lean 4.35.0 Refuto Definition-Perturbation and Vacuity Audit

## Motivation

In formalized mathematics, a theorem that passes the proof-assistant kernel can still be mathematically vacuous or underconstrained if a local definition collapses to a trivial constant, if a hypothesis predicate is never actually used by the proof, or if a hypothesis predicate is unsatisfiable so the implication holds vacuously. Inspired by He et al., *Refuto: Testing Formalized Mathematics by Interpretation* (`arXiv:2612.29792`), `task/check-lean-refuto.ts` adds an automated, strictly deterministic, fail-closed definition-perturbation and vacuity auditor for Vibe Theory Lean `4.35.0` modules.

## Architecture

`task/check-lean-refuto.ts` combines two independent verification layers and a built-in paired positive and negative `--self-test` harness.

### 1. Static Vacuity and Unconstrained-Definition Pre-Scanner

Every audited Lean module under `code/proof/Vibe/` is parsed after comment and string stripping (`stripLeanCommentsPreserveLines`) into top-level `def`/`abbrev` declarations and `theorem`/`lemma` declarations, and a transitive symbol-reference graph is constructed from all public `thm_*` headline theorem statements. The pre-scanner checks four classes of defects:

- **Scope-boundary header contract (fail-closed error):** verifies both `Scope:` and `Does not prove:` documentation headers are present.
- **Trivial-constant definitions (fail-closed error):** rejects any public `def` or `abbrev` referenced by a headline theorem whose body is already a trivial constant (0, `True`, `False`, or $`fun _ => 0/True/False`$).
- **Tautological headline conclusions (fail-closed error):** rejects public `thm_*` statements that conclude bare `True`, syntactic reflexivity $`e = e`$, or trivial implication `P -> P`.
- **Underconstrained witness advisories (non-blocking advisory):** flags unused named hypothesis binders, purely abstract headline theorems with zero concrete witness or `example` instantiation, and `Prop` predicates that appear exclusively on both sides of biconditionals ($`P (f x) \leftrightarrow P x`$) without a concrete positive and negative separation witness ($`P v_{\mathrm{pos}} \land \neg P v_{\mathrm{neg}}`$).

### 2. Live Kernel-Checked Definition-Perturbation Engine

For each target module, `task/check-lean-refuto.ts` deterministically selects headline-referenced `def`/`abbrev` declarations (up to `--max-mutants-per-module`, default 3) and synthesizes type-preserving collapsed interpretations:

- Numeric scalar ($`\mathbb{R}`$, $`\mathbb{Q}`$, $`\mathbb{Z}`$, $`\mathbb{N}`$, $`\mathbb{C}`$, `Nat`, `Int`, `Rat`, `Real`, `Complex`, `ZMod k`), matrix (`Matrix ...`), tuple, and numeric-valued function definitions are collapsed to 0 (or $`fun _ => 0`$ / `(0, ..., 0)` / $`\langle0, by omega\rangle`$).
- Predicate definitions (`: Prop`) are tested under both `True` collapse (detecting unused or redundant hypotheses) and `False` collapse (detecting vacuously unsatisfiable hypotheses).

Each perturbed module is written to a fixed gitignored scratch slot under `tmp/refuto-probes/` (never modifying tracked repository files and never deleting files) and checked live by the pinned `leanprover/lean4:v4.35.0` kernel against the Lake `.olean` environment.

Three fail-closed guards govern every probe:

1. **Proof-level survival detection:** if `lean` exits 0 on the perturbed module, the mutant survived and the audit fails closed with exit code 1.
2. **Well-typedness guard against false kills:** exact `[mutatedStartLine, mutatedEndLine]` boundaries are computed from the mutated `def` insertion offset, and Lean error line numbers are parsed from compiler diagnostics. If zero parseable error lines are produced, or if ANY error occurs inside `[mutatedStartLine, mutatedEndLine]` (even when it triggers cascading downstream errors), or if no error occurs strictly downstream ($`line > mutatedEndLine`$), the probe is classified as `malformed-probe` (never credited as a killed mutant) and fails closed.
3. **Statement-level triviality check for `Prop` collapses:** if a `Prop` collapse breaks the original tactic proof syntactically, the auditor also checks a second probe in which referencing headline proofs are replaced by an automated triviality tactic ($`dsimp only [<def>] \text{ at } *; contradiction`$ / $`simp_{\mathrm{all}} [<def>]`$ / `rfl`). Rather than requiring whole-file exit code 0, the checker parses exact `[startLine, endLine]` spans of every rewritten headline in the probe and checks that the mutated `def` span and every target headline span elaborate with zero errors. This catches vacuously false hypotheses (such as $`x < 0`$ on `Nat`) even when a `private theorem` helper earlier in the file breaks syntactically under $`:= False`$.

Default text and `--json` stdout omit volatile wall-clock timings so repeated runs produce bit-identical output (wall-clock milliseconds are opt-in via `--timing`).

### 3. Built-In `--self-test` Paired Controls

Running `npx tsx --tsconfig tsconfig.json task/check-lean-refuto.ts --self-test` executes six live Lean `4.35.0` synthetic control modules:

- `ST-NEG-1` (negative control, tautological reflexivity): $`def badWeight (n : Nat) : Nat := 2 * n + 5`$ with `thm_bad_taut : badWeight n = badWeight n`. Must be rejected by both live survival and static tautology checks.
- `ST-NEG-2` (negative control, unused hypothesis): $`def BadConstraint (x : Nat) : Prop := x > 7`$ in `thm_bad_unused : BadConstraint x → x + 0 = x`. Must be rejected when $`BadConstraint := True`$ survives compilation.
- `ST-NEG-3` (negative control, direct vacuous false hypothesis): $`def ImpossibleHyp (x : Nat) : Prop := x < 0`$ in `thm_bad_vacuous : ImpossibleHyp x → x = 42`. Must be rejected when statement-level `False` collapse succeeds.
- `ST-NEG-3b` (negative control, vacuous false hypothesis behind broken `private theorem` helper): `thm_bad_vacuous` delegates to `private theorem helper_bad_vacuous` which fails syntactically under $`ImpossibleHyp := False`$. Must still be caught as `survived-statement` via per-headline span verification.
- `ST-NEG-4` (negative control, ill-typed `def` with cascading downstream error): perturbing `badWeight : Nat` to $`"not_{a,\mathrm{nat}}"`$ produces both a `def`-line type error and a downstream theorem failure. Must fail closed as `malformed-probe` and never be credited as `killed`.
- `ST-POS-1` (positive control, well-constrained module): `goodWeight` and `GoodRange` constrained simultaneously by a concrete value ($`goodWeight 2 = 7`$), a non-vacuity witness ($`\exists x, GoodRange x`$), and an upper bound ($`\forall x, GoodRange x \to goodWeight x \le 13`$). Must pass with 3/3 perturbations killed ($`goodWeight := 0`$, $`GoodRange := True`$, $`GoodRange := False`$).

## Live Audit Results

Audited live with `leanprover/lean4:v4.35.0` (`--max-mutants-per-module=3`, covering the default four baseline modules via `--self-test`, four recent Preprint `0056` modules via `--recent`, and four new Preprint `0057` modules via `--modules=...`):

| Module | Headlines | Perturbed Definitions | Killed | Survived | Malformed | Static Errors | Advisories |
| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: |
| `Vibe.D4GlueballSDPAndAdmissibleChiralOverlap` | 3 | `effMass`, `hankel2Mat`, `hankel3Mat` | 3 / 3 | 0 | 0 | 0 | 0 |
| `Vibe.MultiPlaquette2TQLinkFermionAndCausalSetScattering` | 3 | `bareStringEnergy`, `normalizedMatrixTrace`, `ckrU1` | 3 / 3 | 0 | 0 | 0 | 1 |
| `Vibe.MultiModulusReggeMultiSheetThimbleAndNonlinearScriPlus` | 3 | `sheetSqrt`, `circleMeasureDz`, `principalCutJump` | 3 / 3 | 0 | 0 | 0 | 0 |
| `Vibe.CrossedAODQLDPCExactDistanceAndZ3BProtonSafe5DSU5` | 3 | `opChargeZ9`, `unifInvariantQ`, `z3bChargeMod9` | 3 / 3 | 0 | 0 | 0 | 0 |
| `Vibe.ZeroMomentumGlueballSDPAndLargeVolumeOverlap` | 3 | `IsZeroMomHankelFeasible` (`True` / `False`) | 2 / 2 | 0 | 0 | 0 | 0 |
| `Vibe.Renormalized4DCausalScatteringAndUnitary2TLinks` | 3 | `bareBubble4D`, `bphzSubtract`, `lsDenom` | 3 / 3 | 0 | 0 | 0 | 0 |
| `Vibe.HyperboloidalExcisionRingdownAndCasimirDeSitterUplift` | 3 | `strandD10`, `strandInner10`, `hyperboloidalLambdaIn` | 3 / 3 | 0 | 0 | 0 | 0 |
| `Vibe.DualAODBb288F3DistanceAndRS1Z3BSU5Phenomenology` | 3 | `bb288Conv`, `groupLeftMat`, `groupRightMat` | 3 / 3 | 0 | 0 | 0 | 0 |
| `Vibe.DynamicalExcisionAndBackreactingRingdown` | 3 | `dynamicalInvTildeASq`, `dynamicalBoost`, `dynamicalLambdaOut` | 3 / 3 | 0 | 0 | 0 | 0 |
| `Vibe.MassiveCausalPropagatorAndHigherSpin2TLinks` | 3 | `bareBubble4D`, `bphzSubtract`, `lsDenom` | 3 / 3 | 0 | 0 | 0 | 0 |
| `Vibe.CustodialSO5RS1AndNeutralLZPCompletion` | 3 | `rs1STree`, `neumannIRGF`, `custodialTFromGF` | 3 / 3 | 0 | 0 | 0 | 0 |
| `Vibe.TwoSliceD4TransferPositivityAndRefutoFlagships` | 3 | `singleStepCorr`, `evenLagCorr`, `twoStepEffMass` | 3 / 3 | 0 | 0 | 0 | 0 |
| **Total (12 recent & new modules)** | **36** | **35 live kernel probes** | **35 / 35** | **0** | **0** | **0** | **1** |

In addition, `task/check-lean-refuto.ts --flagships` audits 7 core foundational flagship modules (`Uniqueness4D`, `Geometry`, `CuspGrowth`, `D4HypercubePurityAndQutritGapBootstrap`, `D4ChiralSU5PfaffianAndGrassmannBlocking`, `D4HurwitzInclinedO4AndCurvedWaveStability`, `D4HawkingPagePLRigidityAndModularScaling`, 59 public `thm_*` headlines total), achieving a 100% live mutation kill rate (21/21 killed, 0 survived, 0 malformed) while surfacing 7 legacy static errors (`missing-scope-header` / `missing-does-not-prove-header` on older `core_substrate` files `Uniqueness4D`, `Geometry`, `CuspGrowth`, and `trivial-constant-def` on $`weylConformallyFlat4D := fun _ => 0`$ in `D4HawkingPagePLRigidityAndModularScaling`) and 13 static advisories (11 `abstract-only-headline-theorem` in `Uniqueness4D`, 1 in `CuspGrowth`, and 1 `unused-hypothesis-binder` in `D4HypercubePurityAndQutritGapBootstrap`).

Note that `Vibe.ZeroMomentumGlueballSDPAndLargeVolumeOverlap` defines a single local `: Prop` predicate (`IsZeroMomHankelFeasible`), yielding 2/2 (`True` and `False`) probes under `--max-mutants-per-module=3`.

### Advisory Finding

On `Vibe.MultiPlaquette2TQLinkFermionAndCausalSetScattering`, the static pre-scanner surfaced one genuine Refuto-style advisory:

- **`symmetric-only-predicate` on `isFutureTimelike` (line 551):** in `thm_mpqcs_causal_set_boost_invariance_and_optical_unitarity`, `isFutureTimelike` appears only symmetrically on both sides of $`\leftrightarrow`$ ($`isFutureTimelike (boostX53.mulVec v) \leftrightarrow isFutureTimelike v`$ and $`isFutureTimelike (boost111Gam2.mulVec v) \leftrightarrow isFutureTimelike v`$). Although collapsing `isFutureTimelike` breaks the proof of `boosts_preserve_minkowski_causal_cone`, the biconditional conjunct itself would remain true under $`isFutureTimelike v := True`$ or $`isFutureTimelike v := False`$. In `Vibe.Renormalized4DCausalScatteringAndUnitary2TLinks` and the subsequent Preprint `0057` modules, framing boost invariance via exact Minkowski interval invariance paired with explicit timelike and spacelike separation witnesses ($`s(2, 0, 0, 0) = 4 > 0 > -1 = s(0, 1, 0, 0)`$) resolved this pattern cleanly (0 advisories across all eight Preprint `0056` and `0057` modules).

## Verification Entry Points

- Direct Refuto CLI (default four baseline modules + built-in self-test):
  `npx tsx --tsconfig tsconfig.json task/check-lean-refuto.ts --self-test`
- Direct Refuto CLI on the four newest modules:
  `npx tsx --tsconfig tsconfig.json task/check-lean-refuto.ts --modules=DynamicalExcisionAndBackreactingRingdown,MassiveCausalPropagatorAndHigherSpin2TLinks,CustodialSO5RS1AndNeutralLZPCompletion,TwoSliceD4TransferPositivityAndRefutoFlagships`
- Direct Refuto CLI on the seven Tier-A flagship modules and four prior recent modules:
  `npx tsx --tsconfig tsconfig.json task/check-lean-refuto.ts --flagships`
  `npx tsx --tsconfig tsconfig.json task/check-lean-refuto.ts --recent`
- Standalone deterministic verifier lab (wired into `task/check-verify.ts`):
  `npx tsx --tsconfig tsconfig.json test/verify/lean-refuto-auditor-lab.ts`

## Scope Boundaries

- **What this proves:** For every tested definition across all twelve audited recent and new modules (35/35 live kernel probes, 0 surviving, 0 malformed) and all seven Tier-A flagship modules (21/21 live kernel probes, 0 surviving, 0 malformed; 56/56 total live probes killed), collapsing that definition to its degenerate constant or truth value breaks Lean `4.35.0` kernel verification of the downstream module, and the auditor catches tautological reflexivity, unused hypotheses, and vacuously false hypotheses on all 6/6 paired synthetic controls.
- **What this does not prove:** Automated perturbation of a bounded subset of local definitions (`--max-mutants-per-module=3`) is a strong necessary falsification test, not a complete semantic equivalence proof between informal physics prose and formal Lean statements. Statement-level triviality probing tests `: Prop` collapses under a bounded tactic basis (non-`Prop` definitions test proof-level breakage only) and does not perform unbounded ATP search for alternative proofs of mutated statements.
