# Complete Open Problems and Closure Roadmap

This document catalogs every open mathematical, physical, formal-verification, computational, and publishing gap remaining in `@cluesurf/vibe` after the Lean `4.35.0` rigor audit and the `1,167`-theorem closure, and organizes them into concrete, bounded work chunks that can be solved or decisively narrowed one sitting at a time.

Nothing in this roadmap relies on hand-waving or hidden assumptions. Every open wall is separated cleanly into three buckets: what can be closed completely by engineering and proof hardening today, what can be chipped away systematically through focused mathematical and numerical sprints (yielding either a positive construction or a sharp no-go theorem), and what remains an irreducible postulate or external physical experiment.

## Why Systematic Chunking Works

Hard physics and math walls rarely collapse in one jump. They collapse when you peel away every removable ambiguity around them in five concentric rings:

1. **Ring 1 (Repo Hygiene and Ghost Scrub):** Eliminate every failing gate, stale count, and retired module reference so the entire repository speaks with one audited voice.
2. **Ring 2 (Formal Rigor and Verifier Fortress):** Close every remaining Lean anti-cheat hole, `strictStandalone` exception, unmutated verifier, paper-DAG gap, and Rust smoke gap so no weak claim can ever slip back in.
3. **Ring 3 (Tractable Pure-Math and Unified-Rule Sprints):** Solve the discrete math, spectral, homological, curved-horizon, observer-patch, and cross-sector parameter-locking problems that are genuinely reachable in finite sprints, either proving a construction or locking a sharp no-go theorem that removes dead branches forever.
4. **Ring 4 (Grand Non-Perturbative Frontier Milestones):** Push measurable mathematical and numerical progress on the deep continuum walls (4D Yang-Mills crossover window, 3+1D dynamical chiral gauge theory, nonlinear 4D Lorentzian quantum gravity, unquenched UV Lorentz protection, and 4D thermal self-correction).
5. **Ring 5 (Irreducible Postulates and Empirical Measurements):** Keep the true external boundaries (SI units, `AxiomE`, single-shot Born selection, Past Hypothesis, and live laboratory experiments) explicitly isolated from what pure mathematics can decide.

---

## Ring 1: Immediate Repo Hygiene and Ghost-Scrub Closure

Every item in Ring 1 is 100% solvable immediately with zero research uncertainty.

### 1.1 Failing Quality Gates

- **`task/check-private.ts` (`178` hits across `55` tracked files):**
  - `176` hits across `54` files under `test/probe-log/*.jsonl` expose internal checklist identifiers and scratch runner paths.
  - `2` hits in `test/verify/spectral-radius-full-survivor-closure.ts` (line 411) embed literal internal-path regex strings.
  - **Chunked fix:** Split the regex literal in `spectral-radius-full-survivor-closure.ts` (matching the pattern in `task/check-private.ts`), scrub or retire internal identifiers from `test/probe-log/`, and verify `pnpm run check:private` exits `0`.
- **`task/check-constants.ts` (`16` typed constants reaching verdicts):**
  - `test/experiment/foundations/gauge-group-from-octonions.ts:71` (`u1Dimension = 1`), `gauge/quaternionic-family-count.ts:103`, `geometry/loop-holonomy.ts:75`, `gravity/step-field-depths-beat.ts:484`, `holography/sea-entanglement.ts:267`, `selves/controlled-hallucination.ts:85`, `selves/persistent-self.ts:206`, and `spin/{frame-mixed-vacuum, line-liquid-vacuum, spinor-register, string-gated-mixer, swap-two-beat}.ts`.
  - **Chunked fix:** Compute each verdict from the measured numerical output directly or mark archived negative experiments explicitly so `pnpm run check:constants` exits `0`.
- **`task/check-labels.ts` (`20` experiments held for review):**
  - `20` octonion-algebra scripts under `test/experiment/{addressing,foundations,gauge,geometry,method,spin}/` declare `3434` while running algebraically with no mesh.
  - **Chunked fix:** Re-label those `20` rows to algebraic/substrate-free scope so `pnpm run check:labels` exits `0`.

### 1.2 Retired Module Ghosts and Stale Counts

- **Active Lean docstrings and comments:**
  - `code/proof/Vibe.lean` header docstring still lists `50` retired modules.
  - `11` active `.lean` files mention retired modules in header docstrings (`ChiralGaugeSMGAndNonPertLorentz`, `CosmologyRealDataAndBaryogenesis`, `D4ReflectionPositivityAndQuantumLinkDTheory`, `D4YangMillsMassGapAnd24CellGauge`, `ExperientialUnityBoundary`, `FreeWillArchitectures3434`, `FullTwoLoopQEDAndLorentzianWickProtection`, `HyperbolicMorphismsAndDistortion`, `ModularFlavorHiggs`, `TracklessAndSpectralClosure`, `WilsonFlowJacobianAndPolchinskiLSI`).
  - `17` active boundary `.lean` files state stale headline theorem counts in their top docstrings after helper demotions.
  - `task/check-lean.ts` retains dead comment headers for retired modules inside `REQUIRED_THEOREMS`.
- **Registry, ledger, changelog, and README drift:**
  - `note/data/physics-problems.json` cites `39` retired Lean modules and omits the `5` newest active modules (`PlanckLengthMeshRatio`, `ChiralWalkAndCurvedHorizon`, `HyperbolicSystoleAndSubstrates`, `PhysicsWallsAndIdentifiability`, `ObserverPatchReggeEquilibrium`).
  - `note/master-closure-ledger.md` still cites `20` retired Lean modules and omits dark matter (`FP-11`) and black hole information (`FP-02`) as explicit rows.
  - `note/open-challenges.md` cites `1` retired module (`Vibe.D3D4BlockMassGapAnd3DBalabanBridge`).
  - `note/lean-proof-rigor-audit.md` still reports pre-closure totals (`185` active modules, `1,136` headlines, `8,300` definitions, `72` boundary modules) instead of `190` / `1,167` / `8,443` / `77`.
  - `readme.md` states `172` registered suites where `task/check-verify.ts` `SUITE_REGISTRY` actually holds `168` (`149` strict + `19` non-strict).
  - `CHANGELOG.md` stops at `[2.9.0]` (`1,525` theorems) and needs the post-audit release notes.
- **Unwired scripts:**
  - Wire `check:lean-mutants`, `check:lean-link`, and `test:private` into `package.json`, and wire `check:paper-dag`, `check:lean-mutants`, `check:private`, `check:oracles`, and `check:dag` into `task/reproduce.sh`.

---

## Ring 2: Formal Rigor, Verifiers, Papers, and Rust Fortress

Every item in Ring 2 closes a structural verification gap and can be completed in bounded chunks.

### 2.1 Hardening Lean `4.35.0` Anti-Cheat and Mutant Coverage

- **Close remaining static/semantic cheat paths in `task/check-lean.ts`:**
  1. Extend `scanLeanFile` to track `lemma` declarations identically to `theorem` (preventing silent `lemma` smuggling past `#print axioms`, `Statements.lean`, and `comparator.json`).
  2. Add `admit`, `sorryAx`, and `opaque` to the static forbidden-token scanner.
  3. Strengthen `isTrivialTautologyProofBody` to catch `by simp`, `by decide` over `Bool`-flag ledger structs, pure cross-module re-export conjuncts, and multi-line `by constructor <;> rfl`.
  4. Switch `buildKernelInspectorSource` to hash the exact kernel `Expr` AST (`cmpHashExprIter`) universally rather than pretty-printed strings (`pp.all false`) for definitions under depth `120`, and upgrade FNV-1a (`cmpMix64`) to SHA-256 or dual-keyed cryptographic hashing if feasible inside Lean or post-inspection.
  5. Strengthen Gate B (`verifyBoundaryScopeContract`) to reject placeholder `Scope:` / `Does not prove:` lines.
- **Expand live negative-control mutants from `LM1..LM5` to `LM1..LM10` (`task/check-lean-mutants.ts`):**
  - `LM6`: `lemma` / `admit` / `opaque` smuggling test.
  - `LM7`: `Bool`-flag struct `decide`/`rfl` smuggling and pure cross-module re-export conjunct test.
  - `LM8`: `check-assumption-dag.ts` layer-inversion (`core_substrate` importing `frontier_boundary`) and cycle-injection negative control.
  - `LM9`: `comparator.json` tampering (dropped theorem, mutated signature) and missing `Statements.lean` reference negative control.
  - `LM10`: `check-paper-dag.ts` cycle-injection and undefined-`\ref` negative control.
- **Clean remaining Grade-B / boundary-ledger debt across the `190` active modules:**
  1. Audit the `21` active modules still containing `*_tier_c_*` / `*_boundary` / `*_honest_*` headline theorems (`comparator.json`), demoting pure summary re-export conjuncts to `-- [helper]` while keeping genuine mathematical obstructions.
  2. Remove the `6` dead `TierCScope` / `ScopeBoundary` structs left behind in active modules (`BskScopeBoundary`, `RqdTierCScope`, `HdgpTierCModel`, `HdgpTierCScope`, `SqcTierCScope`, `WfjTierCScope`).
  3. Audit the `13` boundary modules that import zero non-`Vibe.Base.*` substrate modules (especially the `3` importing zero `Vibe.*` modules at all: `ChiralGaugeSMG4D`, `MagneticChernHallAndHuskLandau3434`, `PhysicsWallsAndIdentifiability`) and tighten operator links where possible.
  4. Audit heavy `norm_num` / pasted-fraction concentrations (`SpectralSurvivorKillAndExactB2Distance`, `BornMeasureUniqueness3434`, `HyperbolicSystoleAndSubstrates`, `InducedCouplingAndDiscreteFlavor3434`, `CosmologyRealDataAndBaryogenesis`) so rational outputs are derived from algebraic definitions rather than pasted literals wherever tractable.
  5. Close the `5` allowlisted unbridged exports in `code/proof/Vibe/Generated/` (`BareBeat` lone-walk Mat5 exports + `CertificatesGateSet.gateSetDimension`) and shrink the `8`-file `AUDITED_CLASSICAL_ALLOWLIST` where constructive proofs suffice.

### 2.2 Verifier Suite and External Oracle Closure

- **Convert `19` `strictStandalone: false` suites in `task/check-verify.ts` to `strictStandalone: true`:** Start with the two newest (`theory-consistency-closure.ts`, `chiral-walk-and-curved-horizon.ts`), then batch the remaining `17`.
- **Add per-equation negative-control mutants to the `33` unmutated registered suites** (`verification-discipline.md` Section 8), bringing registered mutant coverage from `135/168` to `168/168`.
- **Triage the `44` unregistered `test/verify/*.ts` files:** Register active ones (such as `combes-thomas-d4-mass-gap.ts` and `horizon-one-hop.ts`) in `SUITE_REGISTRY` and explicitly archive or mark superseded prototypes.
- **Standardize empirical verifier discipline (`verification-discipline.md` Sections 2, 3, 4, 6):**
  - Pin SHA-256 digests and archival DOIs across all empirical verifiers (currently `8` of `~97` empirical verifiers hash inputs) and inside `external-oracle-cross-check.ts` (also updating its stale `951 theorems` comment and adding Planck PR3, LZ 2024 HEPData, and Sleep-EDF/OpenNeuro cross-checks).
  - Retrofit nuisance-projected Jacobian (`P_perp J_theta`, `sigma_min`) into `empirical-affect-tms-power-pipeline.ts`, `empirical-valence-protocol.ts`, `dark-sector-joint-cosmology.ts`, and `cosmology-realdata-baryogenesis.ts`.
  - Add Three-Horizon Admissibility Diagnostics to `nonlinear-regge-evaporation.ts`, `nonlinear-gravity-gr.ts`, and `quantum-gravity-black-hole-evap.ts`.
- **Back argument-only rows in `test/model-table/`:** `112` of `227` rows in `check-model-table.ts` are `argument only` with no experiment code or Lean theorem. Chip them down in batches of `15` to `20` by linking existing or new witness tests.

### 2.3 Papers, Citation Metadata, and Paper-DAG Sync

- **Expand `task/check-paper-dag.ts` from `3` papers (`0018..0020`) to all `12` active papers (`0018..0029`)** and make missing Lean modules/theorems fail closed.
- **Add machine-checked `thm_*` citations and equation-to-verifier derivation manifests** (`verification-discipline.md` Section 9) into `.tex` sources (currently `0` direct `thm_*` citations across `0018..0029`).
- **Add front-of-paper Supersession Record tables** (`verification-discipline.md` Section 1) to revised preprints (`0018`, `0019`, and updated standalone papers).
- **Sync `readme.md`, `CITATION.cff`, and `.zenodo.json`** so all published papers (`0020..0029`) are listed cleanly and package `arxiv-submission.zip` bundles where ready.

### 2.4 Rust, Kernel, and Package Completeness

- **Wire the `18` unlisted Rust crates under `code/compute/physics/` into `task/reproduce.sh`** and relocate `task/free-will-architectures-rust/` into `code/compute/physics/` so all `106` crates live in one layout.
- **Add `#[test]` unit tests to the `19` untested Rust crates** and add `--mode`/`--smoke` CLI flags to the `2` missing crates (`dynamical-quantum-link-rust`, `tractable-frontiers-rust`).
- **Commit reproducible `Cargo.lock` files** for the `49` crates lacking lockfiles (or evaluate a unified Cargo workspace for shared target caching).
- **Add `code/kernel/crate/` (`vibe-kernel`) builds and parity checks to `task/reproduce.sh`**, add inverse/reversed-cycle parity checks in `task/kernel/parity.ts`, and resolve cross-architecture `fdlibm`/FMA last-bit drift on `E-SPN-0178` and `E-SPN-0179`.
- **Complete public package exports in `code/index.ts` and `package.json`** (`code/rule/bare-beat.ts`, `code/algebra/ninth-field.ts`, `code/data/physical-constants.ts`, `code/verify/mutant.ts`, `code/kernel/`, `code/multiscale/`).

---

## Ring 3: Tractable Pure-Math and Unified-Rule Sprints

These are real mathematical and physical open problems where focused multi-step sprints can either prove a complete construction or establish a definitive no-go theorem, permanently shrinking the open frontier.

### 3.1 One Canonical Extended Unitary Rule `U_*` (`VR-01`, `VR-02`, `VR-03`, `VR-04`)

- **Why this is stuck today:** Four separate bare-rule bridges stay "open" because unmodified 0-link bare `U` has proved structural obstructions (`Z_2^{216}` line-parity freezing of spin-1, `3^k` odd-dimension `2T` spinor obstruction, `M_pair` breaking `18/23` `[[24,1,8]]_3` stabilizers, `eta = 1/16` free dispersion killing bare Bell violations, and `46x` bare cusp-Dirac speed gap). Meanwhile, the extensions that solve each piece live in separate files.
- **Chunked attack:**
  1. **Close Challenge 3 on 0-link bare `U` once and for all:** Either extend the `Z_2^{216}` obstruction to all finite-density `k >= 3` transverse spin-1 sectors (decisively retiring 0-link gauge hopes) or test a concrete finite-density loop-gas/string-net ansatz in bare `U`.
  2. **Test bare-`U` composite Bell transport (`VR-04`):** Check whether exact `l^2` bare-`U` bound states (`M_meet` `sym(+)` doublon or `Sym^3` trion) can carry an entangled internal role qubit along a geodesic line with `eta > 2/3` without waveguides or gauge links.
  3. **Construct ONE unified link-bearing canonical QCA `U_*` on `{3,4,3,4}`:** Combine the `2T` spinor fiber, dynamical `Q_8` / `2T` / `Delta(27)` gauge links, chiral walk step, and 4D `{3,3,4,3}` 2-form stabilizers into one explicit unitary operator `U_*` and verify all five simultaneously: `[U_*, G_v] = 0`, zero `46x` speed gap, positive `G_ind`, zero 1-loop discrete-time `|k_CP|` Collins splitting, and dynamical-link CHSH `S > 2`.

### 3.2 Spectral Radius `rho({3,4,3,4})` and 4D Hyperbolic `l^2` Bound States (Challenges 1 and 5b)

- **Open gap:** `rho({3,4,3,4})` sits in `[11.443031576, U_7]` (width `6.76e-5`) numerically, while the Lean kernel only holds the Depth-2 bracket (width `0.0856`). For Challenge 5b, `16.88%` of the `M_pair(zeta_18)` (`k = 2`) Bethe window remains open, and `Sym^4` tetron BICs are only checked on finite `M = 5..10`.
- **Chunked attack:**
  1. **Port Depth-3..7 rational Nagnibeda and Rayleigh-Ritz certificates into Lean 4:** Shrink the Lean kernel bracket by `> 1,000x` with zero floating-point trust.
  2. **High-degree algebraic-relation search (PSLQ/LLL):** Test whether `rho` matches a higher-degree algebraic root of the `{3,4,3,4}` tree-return or Coxeter growth recurrence, or certify transcendence/non-algebraicity up to degree `16`.
  3. **Close the `16.88%` `k = 2` Bethe window:** Compute the 4D hyperbolic wave-operator resolvent / scattering transfer matrix for `M_pair(zeta_18)` on growing Coxeter shells (`t = 4..8`) to settle whether cross-line hyperbolic leakage kills all `k = 2` `l^2` bound states.
  4. **Test `Sym^4` tetron BIC scaling:** Push finite-size scaling from `M = 10` to `M = 16..24` in Rust to test whether the decay rate vanishes as `M -> infinity` or saturates at a finite resonance width.

### 3.3 Hyperbolic Systole, Surjectivity at `p >= 5`, and Compact Covers (`HyperbolicSystoleAndSubstrates`)

- **Open gap:** Surjectivity `W(Gamma_24) -> O_1(5, F_p)` is proved exhaustively only at `p = 3` (`51,840`), the `4 p^2` cusp torus ceiling rules out `alpha > 1/5` on unfilled cusped covers, and no unconditional polynomial `sys_2 >= c N^alpha` (`0 < alpha <= 1/5`) is proved on unfilled `{3,4,3,4}` towers.
- **Chunked attack:**
  1. **Certify `W(Gamma_24) -> O_1(5, F_p)` surjectivity at `p = 5` in Lean 4:** Construct a finite generator-order / maximal-subgroup elimination certificate inside Lean (removing the strong-approximation assumption at `p = 5`).
  2. **Test whether cusp tori are homologically trivial in `H_2(M_p; F_3)`:** Compute exact `F_3` chain-complex homology on `M_3` (`N = 51,840`) or intermediate index covers between `W_3_ref` (`N = 32`) and `M_3`. If cusp tori are boundaries (`0` in `H_2`), the `4 p^2` area bound does not even obstruct `sys_2`!
  3. **Benchmark compact `{5,3,3,4}` / Anderson Dehn-filled covers:** Formalize explicit finite-cover systolic lower bounds and compare physical trade-offs (loss of flat 3D `D_3` horosphere cusps vs `O(a^{10})` isotropy and cusp-free polynomial `sys_2`).

### 3.4 Planck Ratio `l_P / a`, Curved-Horizon `s_link`, and Chordal vs Quasienergy `G_ind`

- **Open gap:** Canonical `m_0 = 1` chordal overlap gives `N_eff = +8.068` (`G_ind > 0`, `l_P / a_vol1 = 0.3891`), while direct quasienergy `E_GW(k)^2` flips negative (`-13.554`, threshold `m_0^* = 0.7842`). Curved 24-port `{3,4,3,4}` drives scrambled balanced states to `100%` of `ln 3` (`0.2754`), `BareBeat` curved-horizon entanglement is only computed up to `9` qutrits (`dim = 1680`), and bare Regge `kappa_R` is unfixed.
- **Chunked attack:**
  1. **Derive the exact discrete trace-log operator for 1-loop induced gravity on a unitary walk:** Compute `Tr ln(I - U(g))` explicitly in curved background metric perturbation `h_mu_nu` to prove mathematically whether the chordal (`D_ov^dagger D_ov`) or quasienergy (`E(k)^2`) operator governs `G_ind`, ending the UV-action ambiguity.
  2. **Scale `BareBeat` curved-horizon entanglement to `12..15` qutrits and tensor networks (MPS/TEBD):** Pin the thermodynamic limit of `s_link / ln 3` (`50.1%` vs `75%` vs `100%`) as complement size grows, and determine whether `kappa_R = 0` matches `m_0 = 1` or forces `m_0 ~ 0.91` or `kappa_R > 0`.
  3. **Check discrete Laplacian / holographic fixed-point selection of `k_EW = 20` and `k_Lambda = 80`:** Test whether `k_EW` and `k_Lambda = 4 k_EW` emerge from intrinsic `{3,4,3,4}` spectrum or horizon-entropy counting (`S_dS ~ 10^{122}`) without continuous `gw_eps`.

### 3.5 Full Linearized Tensor Jacobson Gravity and Observer-Patch Gluing (`FP-01`, `FP-02`)

- **Open gap:** `ObserverPatchReggeEquilibrium` proves linearized `G_00 = 8 pi G_eff delta T_00` only on a static (`K_ij = 0`) geodesic 3-ball assuming `delta S_matter = 2 pi delta <K>` and uniform `s_link`, and quantum observer-patch gluing is only verified on a `4`-qutrit (`dim = 81`) circuit.
- **Chunked attack:**
  1. **Boosted / null causal diamonds on `D_4` 16-cells:** Extend the fixed-volume variation from static `K_ij = 0` (`G_00`) to arbitrary timelike/null observer frames (`u^mu`) on `D_4`, deriving all `10` components of linearized `G_mu_nu = 8 pi G_eff T_mu_nu` (plus the off-shell conservation check `nabla^mu G_mu_nu = 0`).
  2. **Microscopic modular first-law test:** Compute exact `delta S_A` vs `2 pi delta <K_A>` on finite multi-qutrit `BareBeat` + link-bearing clusters under small local perturbations to see when and where the modular first law holds dynamically.
  3. **Multi-generation indefinite Regge Schur RG (`3+` generations) with matter backreaction:** Track the negative conformal mode, diffeomorphism nullspace, and positive transverse-traceless sector beyond `2` generations.
  4. **Coupled 1+1D JT/dilaton + `{3,4,3,4}` hyperbolic radiation bath (`FP-02`):** Wire a live dynamical 1+1D collapsing shell into a `{3,4,3,4}` bath, track the live QES island shift, and execute explicit rotated-Petz decoding from late bath shells.

### 3.6 Cross-Sector Standard Model Parameter Locking (`FP-05`, `FP-06`, `FP-08`, `FP-09`, `FP-10`, `FP-11`, `FP-14`)

- **Why this matters:** Seven Standard Model / BSM frontiers currently hold separate continuous EFT inputs (`M_PS`, `gw_eps`, modular `tau` and `O(1)` Yukawas, Nelson-Barr portal `lambda_portal`, seesaw `M_R`, KK dark matter `1150 GeV`, leptogenesis CP asymmetries). Locking them against each other eliminates free parameters and forces falsifiable cross-sector predictions.
- **Chunked attack:**
  1. **Zero-free-scale lock `M_R = M_PS = 1.434e11 GeV` (`FP-05` + `FP-10` + `FP-14`):** Test whether `A_4`/`S_4` fixed-modulus Type-I seesaw (`NuFIT 6.0`, `sum m_nu`, `|m_beta_beta|`) AND 3-flavor leptogenesis (`eta_B = 6.12e-10`) survive simultaneously when `M_R` is pinned to the `Spin(10) -> PS` scale with zero free scale parameter.
  2. **Discrete cyclotomic Yukawa test (`FP-08`):** Restrict the `O(1)` modular Yukawa prefactors (`[0.61, 1.69]`) to exact low-height elements of `Z[zeta_9][1/6]` and `2T` Clebsch-Gordan ratios, either discovering a zero-parameter quark/CKM solution or proving a sharp discrete-Yukawa no-go theorem.
  3. **KK-tower mutual consistency lock (`FP-06` + `FP-11`):** Check whether the `1150 GeV` KK-parity dark matter benchmark is consistent with the `k_* = 20` `{3,4,3,4}` Goldberger-Wise KK graviton scale (`m_1^{KK} = 4.56 TeV`), and compute exact HL-LHC / FCC-hh di-Higgs `lambda_HHH` and radion-Higgs mixing contours.
  4. **Orbifold threshold and spontaneous CP test (`FP-05` + `FP-09`):** Check whether `W(F_4)` / `2T` orbifold boundary conditions fix the `Spin(10)` heavy threshold splitting (`Delta alpha_GUT^{-1} = 0.345`) and whether a compact `{3,4,3,4}` quotient breaks palindromic `CP` spontaneously into the Nelson-Barr block-triangular texture while preserving radiative portal sequestering under Pati-Salam running.
  5. **Horosphere `A_log` UV-to-IR damping (`FP-13`):** Compute the predicted amplitude window of `A_log` at `omega_log = 2.162338` from discrete horosphere shell exit so CMB-S4 (`2.48x` tighter than Planck PR3) becomes a decisive yes/no falsification test rather than an unconstrained amplitude scan.

### 3.7 Empirical EEG and Split-Brain Audits (`VR-05`)

- **Open gap:** Public EEG cohorts showed honest nulls on scalp `C`-odd FAA (`p = 0.779`, `p > 0.54`), nonlinear LZC excess (`p >= 0.120`), and cross-cohort universal-Holm anesthesia (`0/6`), and no real human split-brain dataset has been audited yet.
- **Chunked attack:**
  1. **Source-localized cortical/subcortical audit:** Test whether scalp `C`-odd asymmetry nulls arise from cortical dipole cancellation in scalp EEG by running source-localized (sLORETA / beamformer) or intracranial stereo-EEG `C`-odd checks on open-access datasets before the prospective `N = 84` trial.
  2. **Open-access human split-brain / callosotomy audit:** Evaluate the 3-regime split-brain unity phase diagram (`ExperientialUnityBoundary.lean`) on a real public callosotomy EEG/fMRI dataset.

### 3.8 Remaining Discrete Research Targets (Tier-2 Census)

- **Vacuum entanglement area law** on `{3,4,3,4}` and `D_4` beyond finite clusters.
- **Lean simulation theorem** for trackless `Sym5` / `|Sigma| = 2` partitioned cellular automata and `227`-model witness linking.
- **3D Aharonov-Bohm diffraction and double-slit interference** of composite bare-rule bound particles (extending Ledger `#5` beyond 1-line Yang R-matrix and `6 x 6` beamsplitter).
- **Bare-`U` Hong-Ou-Mandel Bose bunching**, `g = 2` knit turn-schedule, `Sigma(648)` Berry phase, self-bound moving clocks on `{3,4,3,4}`, `H^4` associative memory capacity `alpha_c`, and the remaining `30` open knit CKW triples (`377` total).
- **QCA microcausality and orthogonal subspace additivity (`FP-07`):** Test whether `{3,4,3,4}` local microcausality + `W(F_4)^+` covariance forces orthogonal subspace additivity (eliminating the last Born axiom) or admits an explicit non-Born local QCA countermodel.

---

## Ring 4: Grand Non-Perturbative Frontier Milestones

These are famous open problems in mathematical physics. We cannot promise instant total closure, but we CAN chip away with verifiable, publishable milestones:

1. **Continuum 4D Yang-Mills Mass Gap (`FP-03`, Clay Millennium):**
   - *Open crossover windows:* `SU(2)` `beta in [0.311, 18.563]`, `SU(3)` `beta in [0.589, 49.500]`.
   - *Next concrete chunks:*
     - Push zero-truncation multi-link `D_4` block-Dobrushin bounds (octahedral / 24-cell cluster blocks) past `beta_D = 0.311` (`SU(2)`) and `0.589` (`SU(3)`), rigorously bounding generated 4-link and 6-link terms.
     - Formalize multi-step Balaban small-field / large-field Peierls polymer bounds on `D_4` triangles inside Lean 4 (beyond single-step 24-cell coercivity).
     - Replace the demoted 1D scalar OS reconstruction schema in `OsterwalderSchraderContinuumMassGap.lean` with genuine 4D `D_4` multi-point Euclidean Schwinger functions in Lean 4.
2. **Non-Perturbative 3+1D Lattice Chiral Gauge Theory (`FP-04`):**
   - *Open wall:* Infinite-volume 3+1D non-Abelian chiral gauge theory evading Golterman-Shamir propagator-zero obstructions.
   - *Next concrete chunks:* Couple live dynamical non-Abelian (`Q_8` or `2T`) chiral gauge links (`P_L != P_R`) onto the 5D `D_4^*` Kaplan-Shamir slab with `Spin(7)` mirror-wall SMG, directly measuring Luttinger-zero pole-vs-zero spectral weight and mirror-wall gap `Delta_mirror(L, g_SMG)` under live gauge fluctuations.
3. **Non-Perturbative 4D Lorentzian Quantum Gravity and 3+1D Black Hole Evaporation (`FP-01`, `FP-02`):**
   - *Open wall:* Full multi-simplex 4D Lorentzian EPRL continuum limit and nonlinear 3+1D collapse + Hawking evaporation + singularity bounce from discrete QCA dynamics.
   - *Next concrete chunks:* Move Lorentzian EPRL past the 1D symmetric-boost slice to full multi-simplex 4D asymmetric-boost vertex amplitudes, and extend 3+1D LTB holonomy bounce to live backreacting quantum radiation.
4. **Non-Perturbative UV Lorentz Protection (`VR-02`) and 4D Thermal QEC (`VR-03`):**
   - *Next concrete chunks:* Unquenched dynamical `D_4` QED/Yukawa MC on `L = 12, 16` tori measuring `|c_f / c_b - 1|`, 1-loop discrete-time `|k_CP|` on live gauge-coupled `U_tot`, and `L = 4, 5` uncensored `GF(3)` `D_4` `{3,3,4,3}` 4D toric thermal memory scaling.

---

## Ring 5: Irreducible Postulates and External Empirical Boundaries

No amount of pure mathematics can remove these five boundaries, and keeping them explicitly isolated is what makes the rest of the program scientifically airtight:

1. **SI Meter/Second Scale Anchor:** Dimensionless discrete dynamics are strictly invariant under `(a, l_P) -> (c a, c l_P)`. Fixing `a` in meters or `c = 1` cell/beat in m/s is an external unit convention.
2. **Psychophysical Bridge (`AxiomE`, `VR-05`):** Formally proved model-theoretically independent of all third-person structural predicates, so it remains an explicit starting postulate.
3. **Single-Shot Born Outcome Selection (`FP-07`):** Linear unitary evolution `U` does not select one single outcome in an individual trial. Orthogonal additivity is the proved 1-axiom floor, and distinguishing unitary branching (`lambda = 0`) from GRW/CSL/Diosi-Penrose awaits nanoparticle matter-wave interferometry (MAQRO / levitated nanospheres).
4. **Past Hypothesis (`FP-13`):** Exact time-reversal `T U T = U^{-1}` proves symmetric outward dispersion in both `+/- t` from any `T`-symmetric minimum-support waist, leaving the low-entropy smooth initial state as an external boundary condition.
5. **Pending Laboratory and Observational Tests:** Prospective `N = 84` simultaneous TMS-EEG PCI + valence clinical trial (`note/registered-report-valence-pci.md`), Hyper-Kamiokande (proton decay), JUNO / DUNE / LEGEND-1000 (neutrino ordering, `delta_CP`, Majorana `|m_beta_beta|`), XLZD and axion haloscopes (dark matter), CMB-S4 (`A_log` at `omega_log = 2.162338`), DESI DR3 and Euclid (`w_0, w_a` and Hubble tension), `n2EDM` (`theta_bar`), and HL-LHC / FCC-hh (`lambda_HHH` and radion).

---

## Recommended Starting Execution Order

Work through these in crisp, self-contained PRs inside this worktree so every sitting leaves the repo strictly stronger with zero regressions:

1. **Chunk 1 (Ring 1 Hygiene Sweep):** Zero out `check:private` (`178 -> 0`), `check:constants` (`16 -> 0`), `check:labels` (`20 -> 0`), scrub retired-module ghosts from `Vibe.lean`, `physics-problems.json`, `master-closure-ledger.md`, `open-challenges.md`, `lean-proof-rigor-audit.md`, `11` `.lean` docstrings, `17` stale header counts, `readme.md` (`168` suites), and `CHANGELOG.md`, and wire all check scripts into `package.json` and `task/reproduce.sh`.
2. **Chunk 2 (Ring 2 Lean and Verifier Fortress):** Add `lemma` / `admit` / `opaque` enforcement, universal `cmpHashExprIter` hashing, `LM6..LM10` mutants, audit the `21` `tier_c`/`boundary` headlines + `6` dead structs, flip the `19` `strictStandalone: false` suites to `true`, add mutants to the `33` unmutated suites, and expand `check-paper-dag.ts` to all `12` papers (`0018..0029`).
3. **Chunk 3 (Ring 3A Spectral, Homology, and Planck Micro-Closures):** Port Depth-3..7 `rho({3,4,3,4})` certificates into Lean 4, certify `W(Gamma_24) -> O_1(5, F_5)` surjectivity + `H_2(M_3; F_3)` cusp triviality, and derive the exact discrete `Tr ln(I - U)` induced-gravity operator (`chordal` vs `E(k)^2`).
4. **Chunk 4 (Ring 3B One Canonical Unified QCA `U_*` + Cross-Sector SM Locks):** Close Challenge 3 on 0-link bare `U`, test bare-`U` doublon/trion Bell transport, unify `U_*` on `{3,4,3,4}`, and run the zero-free-scale `M_R = M_PS` + cyclotomic Yukawa + KK-DM cross-sector locks.
5. **Chunk 5 (Ring 3C Boosted Jacobson Gravity + Curved-Horizon `s_link` + Split-Brain EEG):** Extend `ObserverPatchReggeEquilibrium` to arbitrary observer frames (`G_mu_nu`), scale `BareBeat` curved-horizon entanglement to `12..15` qutrits/MPS, and audit open-access split-brain / source-localized EEG.
6. **Chunk 6 (Ring 4 Grand Frontier Sprints):** Push zero-truncation `D_4` multi-link Dobrushin & multi-step Balaban Peierls in Lean (`FP-03`), live non-Abelian chiral gauging on the 5D `D_4^*` Kaplan-Shamir `Spin(7)` slab (`FP-04`), and multi-simplex Lorentzian EPRL (`FP-01`).
