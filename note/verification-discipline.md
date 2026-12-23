# Verification Discipline

This guide specifies the empirical, numerical, and formal verification standards for research papers, preprints, Lean `4.35.0` proofs, and verification scripts in this repository.

Every rule translates concrete audit lessons from continuum-physics reviews and the five-seat Lean `4.35.0` rigor audit (`note/lean-proof-rigor-audit.md`) into deterministic checks that fail closed under hostile review.

## 1. Front-of-Paper Supersession Tables

Whenever a previously released paper, preprint, or technical note is revised, place a compact **Supersession Record** table in Section 1 or Section 2 listing every retired, weakened, or replaced claim from earlier versions.

| Prior Version | Retired or Revised Claim | Failure Mode or Reason | Replacement Status |
| --- | --- | --- | --- |
| `vX.Y` Section N | Exact prior formula, bound, or claim | Why the prior version failed or narrowed | Current theorem, numerical check, null result, or open boundary |

Never silently overwrite a retired number or claim across releases. Placing withdrawals on the opening pages lets referees verify which claims remain live without diffing archived PDFs.

## 2. Nuisance-Projected Jacobian Conditioning

Statistical power alone does not establish that an observable separates model predictions from conventional nuisance effects. Before launching or publishing an empirical test, compute both the rank and the smallest singular value of the signal Jacobian projected onto the orthogonal complement of the conventional nuisance subspace.

Let $`J_\theta`$ be the Jacobian of the forward observable map with respect to target model parameters $`\theta`$, and let $`J_\nu`$ be the Jacobian with respect to instrumental or astrophysical nuisance parameters $`\nu`$. Construct the orthogonal projector onto the nuisance-free subspace:

```text
P_⊥ = I − J_ν (J_νᵀ J_ν)⁺ J_νᵀ
σ_min = min singular value of (P_⊥ J_θ)
```

Report $`\mathrm{rank}(P_{\perp} J_\theta)`$, $`\sigma_{\mathrm{min}}`$, and the Fisher-matrix condition number alongside statistical power in every empirical protocol, including prospective `TMS-EEG` valence protocols ($`N = 84`$, $`2 \times 2`$ arousal-canceling design) and multi-probe cosmological likelihoods (Planck, Dark Energy Spectroscopic Instrument Data Release 2, Pantheon+, and SH0ES). If $`\sigma_{\mathrm{min}}`$ collapses under nuisance projection, classify the test as unidentifiable rather than reporting a spurious fit.

## 3. Version-Locked External Source Metadata

Published papers, data releases, and summary tables occasionally disagree on central values, significant figures, or relative uncertainties. Every verification script under `test/verify/` that references external physical constants, astrophysical bounds, particle data tables, cosmological spectra, or experimental cohorts must lock its external source metadata at the top of the file before computing any residual or $`\Delta\chi^2`$.

Required version-lock header fields:

- Exact dataset name, release tag, and archival DOI or repository commit hash.
- Exact SHA-256 digest of every local input artifact read from disk.
- Explicit unit, algebraic, and uncertainty reconciliation checks verifying that each quoted relative uncertainty matches $`\sigma / |value|`$ within rounding precision and that derived constants (such as $`\ell_P = \sqrt{\hbar G_N / c^3}`$) agree with their source anchors.

Every script must fail closed before running downstream gates if a local artifact hash or uncertainty reconciliation fails.

## 4. Three-Horizon Admissibility Diagnostics

Discrete lattice gravity and compact-object collapse analyses (`code/proof/Vibe/NonlinearReggeEvaporation.lean`, `code/proof/Vibe/NonlinearGravityGR.lean`, and computational Regge harnesses) must index three distinct geometric boundaries separately rather than collapsing them under a single horizon label.

| Boundary Object | Mathematical Definition on $`\{3,4,3,4\}`$ and $`D_4`$ | Diagnostic Role |
| --- | --- | --- |
| Lattice causal boundary | Exact 1-cell-per-beat discrete causal cone of the unitary update $`U = P \circ C`$ | Hard microscopic signaling limit of the automaton |
| Regge apparent horizon | Trapped-surface expansion locus in the continuum-limit 4D Regge metric | Effective general-relativistic gravitational trapping |
| Finite-resolution observer boundary | Practical reconstruction limit given finite coarse-graining depth and signal-to-noise | What an external observer can measure in finite time |

Separating these three boundaries prevents mistaking lattice-cutoff reflections for physical compact-object echoes or horizonless structure.

## 5. Table-Top Analog Benchmarks

Controlled condensed-matter and cold-atom experiments provide reproducible laboratory stress tests for discrete lattice transport without overreaching into cosmology. Benchmark discrete $`D_4`$ fourth-order isotropic wave propagation ($`O(a^4)`$ rotational error) and two-dimensional $`\{4,4\}`$ square-lattice slices of the three-dimensional $`\{4,3,4\}`$ horosphere (including Hofstadter and Chern-Hall edge sectors in `code/proof/Vibe/MagneticChernHallAndHuskLandau3434.lean`) against published optical-lattice and quantum-Hall interferometry datasets.

Include an explicit ontological isolation sentence in every analog benchmark paper and script: matching effective lattice transport coefficients in a laboratory analog validates the discrete numerical dynamics only and never proves that cosmological spacetime shares that material's microphysics.

## 6. Pre-Registered Verdicts and Parameter Firewalls

Every multi-arena empirical comparison must obey two mechanical rules before inspecting target residuals:

1. **Shared-parameter firewall.** No parameter may be shared across two distinct observational arenas unless one explicit microscopic rule or effective action derives its appearance in both forward maps. Ad-hoc shared constants tuned across unrelated datasets are prohibited.
2. **Pre-registered mechanical verdict table.** Freeze the acceptance, null, and falsification thresholds before running the test, and print the resulting verdict directly from code without post-hoc reinterpretation.

| Outcome Class | Mechanical Criterion | Publication Rule |
| --- | --- | --- |
| Supported | Passes pre-registered residual and nuisance-projected identifiability bounds | Report effect size, condition number, and active parameter count |
| Null | Falls within pre-registered noise envelope (such as the Planck Public Release 3 log-oscillation $`p = 0.850`$ null) | Publish prominently as a null result without post-hoc amplitude tuning |
| Falsified | Violates a pre-registered likelihood or physical bound (such as Cheeger holographic dark energy $`\Delta\chi^2 = +103.0`$) | Mark the branch retired in `note/master-closure-ledger.md` and the next Supersession Record |

## 7. Formal Verification Hygiene and Scope Contracts

Empirical discipline pairs directly with the Lean `4.35.0` formal verification hygiene contract established in `note/lean-proof-rigor-audit.md`:

- Passing `0 sorry`, 0 custom axioms, and `0 native_decide` establishes typechecker validity only. It never proves by itself that a theorem matches its prose title.
- Lock every headline theorem in `code/proof/comparator.json` with both its kernel type signature and the transitive `defBodyHash` of every `def` and `structure` it depends on, so altering an underlying definition to a tautology fails the freeze check immediately.
- Keep external numerical tables, astrophysical plug-ins, and empirical fits in `test/verify/*.ts`, never as hardcoded Lean `norm_num` or `decide` headline theorems.
- Require explicit `Scope:` and `Does not prove:` declarations at the top of every effective-bridge and frontier-boundary Lean module.
- Enforce 10/10 live Lean compilation and harness mutants (`LM1` through `LM10`) in `task/check-lean-mutants.ts` so injecting a forbidden tactic, weakening a hypothesis, tampering with a definition body, dropping a boundary header, or omitting an export triggers a deterministic build failure.

## 8. Per-Equation Negative-Control Mutants

Passing assertions on nominal parameters does not prove that a numerical verifier actually constrains its target equations. Loose tolerances, inverted inequalities, or dead assertion branches can report green runs even when the underlying physics fails.

Every numerical verification script under `test/verify/` must include a deterministic, zero-PRNG negative-control mutation gate (`PL-7`, `TC-7`, and sibling mutation gates) that executes at least four per-equation mutants against the script's live check predicates:

- **Threshold sign-flip mutant.** Perturb a critical ratio across its sign-flip boundary (such as shifting a $`D_4`$ Wilson-Dirac ratio above $`11/12`$) and verify that the sign-classification assertion fails closed.
- **Exact lattice invariant mutant.** Perturb an exact geometric flux or symmetry constant (such as shifting the $`D_3`$ spherical-average flux $`\sigma_{\mathrm{vol1}} = 3`$ or breaking $`N = 4`$ SYM $`a_1 = 0`$ cancellation) and verify that the identity check rejects it.
- **Hyperbolic geometry mutant.** Substitute an incorrect lower-dimensional parameter (such as `arccosh(2)` in place of $`\{3,4,3,4\}`$ `arccosh(3)`) and verify that exact quadratic-form and hierarchy checks kill the substitution.
- **Admissibility inequality mutant.** Violate a physical bound (such as setting coarse-graining $`b < b_{\mathrm{min}}`$ against the Dvali species ceiling or injecting negative bare Regge coupling $`\kappa_R < 0`$ into a positive-tightening check) and verify that the bound fails closed.

The mutation gate passes only when every single mutant is killed (0 surviving mutants).

## 9. Automated Acyclic Derivation Graphs

Complex multi-route papers risk circular reasoning when an effective constant inferred in one section quietly re-enters an earlier equation as an external input. To prevent hidden cycles and orphan equations, maintain a machine-checked derivation dependency graph between numbered paper equations, Lean theorem names, and `test/verify/` gate identifiers.

Every derivation manifest records nodes (`equation`, `lean_theorem`, `verify_gate`, `external_anchor`) and directed edges `premise -> derived_result`. Before release, run a deterministic topological sort check over the graph:

- **Zero cycles.** Reject the build if any directed cycle exists, including indirect loops where an empirical fit feeds back into a microscopic anchor.
- **Zero unverified leaves.** Confirm every non-axiom paper equation either derives from a frozen Lean theorem in `code/proof/comparator.json` or maps to a passing, mutant-tested gate in `test/verify/`.
- **Explicit anchor quarantine.** Mark every external physical scale anchor (such as SI $`\ell_P`$, $`M_{\mathrm{Pl}}`$, or astrophysical GRB limits) as a terminal `external_anchor` node so dimensionless substrate theorems remain strictly separated from SI unit conversions.

## 10. Banned Framing Traps

Two rhetorical failure modes are permanently banned from papers, READMEs, and technical notes:

1. **Grand architectural titles outrunning proven scope.** Never title a taxonomy, structural map, or effective bridge as a complete recovery of nature or a solved open problem. Keep titles understated, mechanism-first, and scoped to the exact mathematical object proved.
2. **Unverified metadata counts in place of runnable proof.** Never showcase bureaucratic document, node, or evaluation totals (or raw theorem counts detached from scope context) as evidence of truth. Link directly to compact, runnable, mutant-tested Lean modules and verification scripts instead.

## Pre-Ship Checklist

- [ ] Revised papers carry a front-of-paper **Supersession Record** table listing every retired or narrowed claim.
- [ ] Empirical protocols report $`\mathrm{rank}(P_{\perp} J_\theta)`$, smallest singular value $`\sigma_{\mathrm{min}}`$, and Fisher condition number under nuisance projection.
- [ ] Every empirical script under `test/verify/` version-locks dataset DOI, release tag, local artifact SHA-256 hash, and $`\sigma / |value|`$ reconciliation before computing residuals.
- [ ] Compact-object and Regge analyses separate lattice causal boundary, Regge apparent horizon, and finite-resolution observer boundary explicitly.
- [ ] Table-top analog benchmarks include the strict ontological isolation boundary sentence.
- [ ] Multi-arena tests enforce the shared-parameter firewall and emit a pre-registered mechanical verdict (`Supported`, `Null`, or `Falsified`).
- [ ] Lean boundary modules include truthful `Scope:` and `Does not prove:` headers and pass transitive `defBodyHash` locks plus 10/10 live compilation and harness mutants `LM1` through `LM10`.
- [ ] Numerical verifiers include a deterministic per-equation negative-control mutation gate with 0 surviving mutants.
- [ ] Paper-to-verifier derivation graphs pass automated acyclicity and coverage checks with external SI anchors isolated.
- [ ] Titles and intros contain zero inflated architectural claims and zero unverified metadata count padding.
