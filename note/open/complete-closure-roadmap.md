# Complete Open Problems and Closure Roadmap

This roadmap records the live `v2.10.0` verification status of `@cluesurf/vibe` across all five concentric closure rings. Every engineering defect, proof-rigor hole, tractable discrete-math sprint, non-perturbative frontier milestone, and irreducible empirical boundary is separated cleanly so proved constructions, explicit no-go theorems, and genuinely unsolved physics walls never blur together.

## Five-Ring Architecture

Hard mathematical and physical walls collapse only when removable ambiguity is stripped away layer by layer:

1. **Ring 1 (Repository Hygiene and Ghost Scrub):** Closed in `v2.10.0`. Every failing quality gate, stale count, and retired module reference has been scrubbed so the repository speaks with one audited ledger.
2. **Ring 2 (Formal Rigor and Verifier Fortress):** Closed in `v2.10.0`. Lean anti-cheat rules, live compilation mutants, strict standalone suites, paper backward-DAG checks, Rust test wiring, and model-table witness links now fail closed across the entire repository.
3. **Ring 3 (Tractable Pure-Math and Unified-Rule Sprints):** Closed through `v2.10.0` across seven Grade-A modules and deterministic verification suites, establishing either constructive closures or sharp no-go theorems that retire dead branches.
4. **Ring 4 (Non-Perturbative Frontier Milestones):** Advanced through `v2.10.0` across four Grade-A modules plus sharpened `SU(3)` multi-link and cellular Dehn-filling bounds, isolating the exact remaining continuum walls.
5. **Ring 5 (Irreducible Postulates and Empirical Measurements):** Explicitly isolated from pure mathematics, pairing five starting postulates with `40` falsifiable laboratory and astrophysical predictions in [testable-predictions-and-experiments.md](testable-predictions-and-experiments.md).

## Ring 1: Repository Hygiene Closure

Status: **CLOSED (`v2.10.0`)**.

- **Quality gates at zero:** `pnpm run check:private` passes at `0/0` clean across all tracked files, `pnpm run check:constants` passes at `0` typed-constant verdict leaks (`16 → 0`), and `pnpm run check:labels` passes at `0` held experiments (`20 → 0`).
- **Zero retired-module ghosts:** All `54` retired legacy Grade-C modules are decoupled and removed from active `code/proof/Vibe.lean`, `code/proof/Statements.lean`, `code/proof/comparator.json`, `code/proof/assumption-dag.json`, `note/data/physics-problems.json`, `note/master-closure-ledger.md`, `note/open-challenges.md`, and [open-problems-attack-plan.md](open-problems-attack-plan.md).
- **Synchronized release metadata:** `package.json`, `CITATION.cff`, `.zenodo.json`, `CHANGELOG.md`, `readme.md`, and `note/lean-proof-rigor-audit.md` track the live `v2.10.0` corpus (`201` active Lean modules, `1,232` audited headline theorems, `181/181` strict mutated suites).

## Ring 2: Formal Rigor and Verifier Fortress

Status: **CLOSED (`v2.10.0`)**.

- **Hardened Lean `4.35.0` kernel audit:** `task/check-lean.ts` enforces `lemma` tracking alongside `theorem`, bans `sorry`, `admit`, `sorryAx`, `axiom`, `opaque`, `native_decide`, `unsafe`, `implemented_by`, bare `import Mathlib`, and `open Classical`, catches `Bool`-flag and bare `simp` tautologies, requires non-placeholder `Scope:` and `Does not prove:` docstrings across all `88` active boundary modules (`37` effective bridge and `51` frontier boundary), and hashes `8,764` transitive `def` and `structure` kernel ASTs unconditionally via `cmpHashExprIter` in `code/proof/comparator.json`.
- **Expanded live negative-control mutants:** `task/check-lean-mutants.ts` kills `10/10` live Lean compilation and harness mutants (`LM1..LM10`, `0` survived, `0` skipped), `task/check-verify.ts` kills `11/11` in-memory TypeScript verification mutants across `181/181` `strictStandalone: true` suites, and `test/verify/external-oracle-cross-check.ts` verifies `6/6` external-oracle gates and `6/6` oracle mutants with pinned SHA-256 hashes.
- **Zero dead boundary structs:** All `6` legacy dead `TierCScope` and `ScopeBoundary` structs have been removed from active Lean modules.
- **Paper backward-DAG coverage:** `task/check-paper-dag.ts` (`pnpm run check:paper-dag`) audits all `12/12` active LaTeX papers (`0018..0029`) fail-closed for theorem/equation acyclicity, zero undefined references, and verified active Lean theorem citations.
- **Rust and model-table completeness:** All `107` zero-dependency Rust physics crates are wired into `task/reproduce.sh` with `40/40` `#[test]` unit-test suites passing, and `test/model-table/` backs `189/227` computation models with live verified Lean theorems or experiment codes (`38` argument-only rows remaining, `check:model-table` `227/227 PASS`).

## Ring 3: Tractable Pure-Math and Unified-Rule Closures

Status: **CLOSED (`v2.10.0`)** across seven new Grade-A Lean `4.35.0` modules (`+42` headline theorems) and deterministic verification suites.

### Canonical Link-Bearing Unified QCA `U_*` and `Δ(27) × 2T`

- **Modules:** [CanonicalUnifiedQCA.lean](../../code/proof/Vibe/CanonicalUnifiedQCA.lean), [CurvedOverlapAndSU3UnifiedQCA.lean](../../code/proof/Vibe/CurvedOverlapAndSU3UnifiedQCA.lean)
- **Notes and suites:** [canonical-unified-qca.md](../canonical-unified-qca.md), [curved-overlap-and-su3-unified-qca.md](../curved-overlap-and-su3-unified-qca.md), `test/verify/canonical-unified-qca.ts`, `test/verify/curved-overlap-and-su3-unified-qca.ts`
- **Verified closures:**
  - Proved the arbitrary-`k` `ℤ₂²¹⁶` line-parity and 11D transverse `M_pair` spin-1 obstructions on unmodified 0-link 9-role bare `U`, retiring 0-link gauge emergence cleanly.
  - Audited bare-`U` 1D geodesic distinct-role doublon Bell transport (`S = 2.7569`, `η = 0.9872`) contrasted against isotropic 3D/4D bare dilution (`η = 1/16`, `S < 2`).
  - Constructed one unified link-bearing canonical QCA `U_*` uniting `2T = SL(2, 3)` spinors, `Q₈` and `2T` gauge links, chiral `D₄` transport (`|c_f / c_b − 1| = 3.04 × 10⁻⁹`), 24-cell 2-form stabilizers (`∂₂ ∂₃ = 0 mod 2`), and dynamical-link Bell violation (`S_ZX = 2.6536`).
  - Extended `U_*` to the order-`648` non-Abelian color-weak product group `Δ(27) × 2T` directly over `ℤ[ζ₉]` and `ℂ` (`U_*^{3×2}` on 24-cell triangular plaquettes, Hilbert dimensions up to `354,294`, unitarity `≤ 2.4 × 10⁻¹⁴`, simultaneous color-weak Gauss commutation `≤ 2.1 × 10⁻¹⁶`), proving exact `Δ(27)` color-singlet invariance of both the 3-quark Levi-Civita baryon `ε_{abc}` and the `q q̄` meson `δ_{ab}` across all `27` elements.

### Spectral Radius, `W(Γ₂₄)` Surjectivity, and `M₆₄₀` Cellular Dehn Filling

- **Modules:** [SpectralHomologyAndBoundStates.lean](../../code/proof/Vibe/SpectralHomologyAndBoundStates.lean), [DehnFillingSystoleAndSU3Margin.lean](../../code/proof/Vibe/DehnFillingSystoleAndSU3Margin.lean)
- **Notes and suites:** [spectral-homology-and-bound-states.md](../spectral-homology-and-bound-states.md), [dehn-filling-systole-and-su3-margin.md](../dehn-filling-systole-and-su3-margin.md), `test/verify/spectral-homology-and-bound-states.ts`, `test/verify/dehn-filling-systole-and-su3-margin.ts`
- **Verified closures:**
  - Tightened the Lean-kernel `{3,4,3,4}` spectral radius bracket via two-sided rational Collatz-Wielandt bounds and Depth-4 Nagnibeda certificates (`[5707/500, U_4]`, width `< 317/10000`, 4-stratum shell transfer through `r = 7` reaching `989,784,025` docks), paired with external Depth-7 elimination of all `17/17` low-height algebraic candidates.
  - Proved constructive first-principles surjectivity of `W(Γ₂₄) mod 5` onto `O₁(5, 𝔽₅)` (exact order `9,360,000`) inside Lean `4.35.0`.
  - Computed exact `𝔽₃` chain-complex homology on the torsion-free congruence cover `M₆₄₀ = Syl₃ \ O₁(5, 𝔽₃)` (`b₂ = 953`), proving all `576/576` cusp 2-tori are homologically nontrivial in `H₂(M₆₄₀; 𝔽₃)` and lift to `H₂(M₃; 𝔽₃)` (enforcing `sys₂(M₃; 𝔽₃) ≤ 36` on unfilled cusped covers).
  - Constructed explicit `𝔽₃` cellular Dehn filling on `M₆₄₀`: single-slope `D² × T²` (`384` attached 3-cells) kills `480/576` cusp tori yet leaves `96/576` core `{0} × T²₁₂` tori alive (`b₂ = 653`), whereas full cellular cusp capping (`576` attached 3-cells) kills `576/576` cusp tori with exact `∂₂ ∘ ∂₃^{filled} = 0 (mod 3)` while preserving genuine non-cuspidal bulk homology `b₂^{bulk} = 576` (`60.44%`).

### Walk-Induced Gravity, Symmetric Pauli-Villars Subtraction, and Horizon Entropy

- **Modules:** [WalkInducedGravityAndHorizonEntropy.lean](../../code/proof/Vibe/WalkInducedGravityAndHorizonEntropy.lean), [CurvedOverlapAndSU3UnifiedQCA.lean](../../code/proof/Vibe/CurvedOverlapAndSU3UnifiedQCA.lean)
- **Notes and suites:** [walk-induced-gravity-and-horizon-entropy.md](../walk-induced-gravity-and-horizon-entropy.md), [curved-overlap-and-su3-unified-qca.md](../curved-overlap-and-su3-unified-qca.md), `test/verify/walk-induced-gravity-and-horizon-entropy.ts`, `test/verify/curved-overlap-and-su3-unified-qca.ts`
- **Verified closures:**
  - Resolved the chordal-versus-quasienergy Floquet-Matsubara induced-gravity sign reversal (`r_alias = 0.4505` vs `11/12` and `44/45` thresholds), pushed curved-horizon `BareBeat` entanglement to `12` qutrits (`dim = 34,650`, Gibbs ceiling `H ≤ ln 3`), reconciled `(s_link, m₀, κ_R)`, and proved the exact `{3,4,3,4}` warp-hierarchy lock `k_Λ = 4 k_EW`.
  - Proved the exact UV-doubler sign flip of the curved-space overlap Lichnerowicz kernel (`K_lich(b, S²) > 0` for `b < 0` vs `< 0` for `b > 0`), proved exact UV cancellation of mirror Pauli-Villars (`|b| / (r S²) > 0`), and established that symmetric covariant additive Pauli-Villars (`M_PV = 2 m₀` on both fermions and bosons) restores strictly attractive induced gravity at canonical `m₀ = 1.0` (`r_symPV = 1.11618 > 11/12`, `N_eff = +9.577`, `ℓ_P / a_vol1 = 0.4851`, attractive for every `M_PV / m₀ ≥ 1.0`).

### Ten-Frame Linearized Tensor Jacobson Gravity and Hyperbolic Radiation Bath

- **Module:** [TensorJacobsonAndHyperbolicBath.lean](../../code/proof/Vibe/TensorJacobsonAndHyperbolicBath.lean)
- **Note and suite:** [tensor-jacobson-and-hyperbolic-bath.md](../tensor-jacobson-and-hyperbolic-bath.md), `test/verify/tensor-jacobson-and-hyperbolic-bath.ts`
- **Verified closures:**
  - Reconstructed all `10` independent components of linearized `G_μν = 8 π G_eff T_μν` across ten `D₄`-adapted timelike observer frames (`det(M) = −2,460,375 / 512`), paired with the `9`-null-ray cosmological-constant kernel (`k_ν Λ = 0`) and exact linearized contracted Bianchi conservation `k^μ T_μν = 0`.
  - Audited the microscopic modular first law on 6-qutrit `BareBeat` clusters (`O(ε²)` agreement vs `81.67%` nonlocal `K_A` locality boundary), proved 3-generation indefinite 24-cell Regge Schur RG (`24 → 16 → 10 → 6`, Sylvester inertia `(1, 4, n_+)`), and coupled a hyperbolic `{3,4,3,4}` radiation bath with exact Page/QES bounds and Petz recovery floors.

### Cross-Sector Locks, Associative Memory, and Vacuum Entanglement Scaling

- **Modules:** [CrossSectorLocksAndQCAFoundations.lean](../../code/proof/Vibe/CrossSectorLocksAndQCAFoundations.lean), [DehnFillingSystoleAndSU3Margin.lean](../../code/proof/Vibe/DehnFillingSystoleAndSU3Margin.lean)
- **Notes and suites:** [cross-sector-locks-and-qca-foundations.md](../cross-sector-locks-and-qca-foundations.md), [dehn-filling-systole-and-su3-margin.md](../dehn-filling-systole-and-su3-margin.md), `test/verify/cross-sector-locks-and-qca-foundations.ts`, `test/verify/dehn-filling-systole-and-su3-margin.ts`
- **Verified closures:**
  - Locked zero-free-scale Pati-Salam `M_R = M_PS = 1.434 × 10¹¹ GeV` simultaneously across `A₄` Type-I seesaw (`NuFIT 6.0`, `∑ m_ν = 63.83 meV`) and thermal leptogenesis (`η_B = 6.120 × 10⁻¹⁰`, `6.68×` Davidson-Ibarra headroom), proved discrete `ℤ[2 cos(2π/9)]` low-height Yukawa no-gos (`9.19σ`), resolved the `k_* = 20` KK-DM Bessel lock via an IR-brane dark mode (`Λ_IR = 1,189.8 GeV`), isolated orthogonal subspace additivity as the minimal 1-axiom QCA Born floor, verified HOM bunching and CKW 3-tangle monogamy, and modeled 3-shell cortical sulcal dipole cancellation (`38.7×` scalp attenuation vs `92.1%` near-field stereo-EEG retention).
  - Benchmarked deterministic Hebbian associative memory capacity `α_c` on `{3,4,3,4}` `M₆₄₀` (`P_max / d = 0.250`, `1.87×` over all-to-all `K₁₂₈`, `3×` dense capacity over `ℤ⁴`) while documenting the fixed-`N` `40`-node localized-patch trade-off (`0.031` on `M₆₄₀` vs `0.072` on `D₄`) and proving the asymptotic `R⁴ < 18^R` radius-packing separation in Lean.
  - Measured exact bare-`U` Gaussian vacuum entanglement entropy on the periodic `D₄` torus (`N = 2,048`, linear area-law fit `R² = 0.999974`, `|∂A| / |A|` dropping `24.00 → 10.69`) versus closed `24`-regular `{3,4,3,4}` `M₆₄₀` (`N = 640`, `R² = 0.999437`, Cheeger `min |∂A| / |A| = 18.34`), proving the exact Euclidean `R³ / R⁴ → 0` vs hyperbolic `O(1)` scaling separation in Lean.

## Ring 4: Non-Perturbative Frontier Milestones

Status: **ADVANCED (`v2.10.0`)** across four new Grade-A Lean `4.35.0` frontier modules (`+24` headline theorems) plus sharpened `SU(3)` multi-link Dobrushin bounds.

1. **4D `D₄` Yang-Mills Multi-Link Dobrushin and Balaban Peierls (`FP-03`):** [D4MultiLinkDobrushinAndBalabanPeierls.lean](../../code/proof/Vibe/D4MultiLinkDobrushinAndBalabanPeierls.lean) and [DehnFillingSystoleAndSU3Margin.lean](../../code/proof/Vibe/DehnFillingSystoleAndSU3Margin.lean) prove genuine 4D `D₄` multi-point Schwinger OS reflection positivity with a gapless `U(1)` countermodel, 73-link 24-cell axial-gauge Hessian coercivity (`(1/264) ‖x‖²`), multi-step `L = 2^k` Balaban coercivity and large-field Peierls polymer bounds, and zero-truncation multi-link `B₁₇`/`B₉` Dobrushin contractions retaining all 4-link, 6-link, and `≥ 8`-link remainder channels up to **`SU(2)` `β_D = 0.328`** and **`SU(3)` `β_D = 0.598`** (`ρ = 0.98650`, `m_D ≥ 6.797 × 10⁻³`, pinpointing the Row-1 `B₉` spoke crossing at `β = 0.599`).
2. **Live Non-Abelian Chiral Slab SMG (`FP-04`):** [LiveNonAbelianChiralSlabSMG.lean](../../code/proof/Vibe/LiveNonAbelianChiralSlabSMG.lean) couples live deterministic `Q₈` (`64`-cfg) and `2T = SL(2, 3)` (`576`-cfg) gauge ensembles asymmetrically (`P_L ≠ P_R`) to a 5D `D₄*` Kaplan-Shamir slab with `14`-term `Spin(7)` mirror-wall SMG (`28/28` zero condensates, `Z_phys = 0.84001`, `Δ_mirror = 2.2200`, Golterman-Shamir Luttinger zero `|G_mir(0)| = 4.2 × 10⁻¹⁷`, `0/0` mid-gap poles).
3. **Asymmetric Lorentzian EPRL and Backreacting Vaidya-LTB (`FP-01`, `FP-02`):** [AsymmetricLorentzianEPRLAndBackreactingLTB.lean](../../code/proof/Vibe/AsymmetricLorentzianEPRLAndBackreactingLTB.lean) evaluates 4D asymmetric-boost `SL(2, ℂ)` EPRL single-simplex and glued two-simplex amplitudes across unrestricted `γ > 0` (`corr ≥ 0.993` vs flat Barrett-Crane `γ = 0`) and couples 3+1D holonomy-regularized LTB collapse to live Vaidya Hawking mass loss with bounded density `ρ ≤ ρ_c` and Three-Horizon Admissibility ordering (`R_bounce < R_inner < R_outer < R_obs`).
4. **Unquenched `D₄` Lorentz Protection and 4D `GF(3)` Toric Thermal Memory (`VR-02`, `VR-03`):** [UnquenchedD4LorentzAnd4DToricThermalMemory.lean](../../code/proof/Vibe/UnquenchedD4LorentzAnd4DToricThermalMemory.lean) proves `W(F₄)` rank-2 and rank-4 tensor collapse across arbitrary unquenched Dyson-Schwinger iterates (`|c_f / c_b − 1| ≤ 1.55 × 10⁻¹⁵`, `1,100×` below `ℤ⁴`) contrasted against fixed-clock `O_h × ℤ_t` foliation splitting (`|Δc / g²| = 1.31 × 10⁻²`), and proves oriented 4D `GF(3)` `{3,3,4,3}` simplicial boundary nilpotency (`b₂ = 6`, `d = 2 L²`) with uncensored `L = 3, 4, 5` Arrhenius lifetime growth (`843×` over 2D at `L = 5`).

## True Remaining Open Frontier

With Rings 1, 2, and 3 closed and Ring 4 pushed to its current finite-cluster and analytic-perturbation boundaries, only six genuine mathematical or physical walls remain open alongside Ring 5:

1. **Clay 4D Yang-Mills Crossover Windows (`FP-03`):** Closing the intermediate-coupling windows `SU(2)` `β ∈ [0.328, 18.563]` and `SU(3)` `β ∈ [0.598, 49.500]` unconditionally in the infinite-volume continuum limit `a → 0⁺` (the open Clay Millennium problem). Pushing `SU(3)` past the Row-1 `B₉` spoke bottleneck near `0.617` already requires larger symmetric blocks or sharper spoke Witten-Laplacian spectral bounds.
2. **Infinite-Volume 3+1D Non-Abelian Chiral Gauge Continuum Limit (`FP-04`):** Upgrading live finite-subgroup (`Q₈`, `2T`) 5D `D₄*` chiral slab SMG to an unconditional infinite-volume continuum 3+1D continuous `SU(3) × SU(2)_L × U(1)_Y` lattice chiral gauge theory evading Golterman-Shamir obstructions at all scales.
3. **Full Nonlinear Continuum 4D Quantum Gravity (`FP-01`, `FP-02`):** Extending ten-frame linearized tensor Jacobson gravity, 3-generation indefinite Regge Schur RG, glued asymmetric Lorentzian EPRL simplices, and backreacting Vaidya-LTB bounces to a background-independent UV-complete continuum 4D quantum gravity and full 3+1D unitary black hole evaporation directly from bare microscopic beats.
4. **Dynamical `k_Λ = 80` and Continuous Standard Model Moduli (`FP-05`, `FP-06`, `FP-08`, `FP-09`, `FP-12`):** Deriving the cosmological constant integration scale `k_Λ = 80` (`Λ_int ~ 10⁻¹²² M_Pl²`), bare fine-structure constant `α = 1/137.036`, electroweak scale `v = 246.22 GeV`, Higgs mass `m_H = 125.13 GeV`, and continuous CKM/Yukawa moduli without EFT inputs.
5. **Riemannian Constant-Curvature `−1` Anderson Metric Pinching:** Cellular `𝔽₃` 3-cell capping on `M₆₄₀` kills `576/576` cusp 2-tori while preserving `b₂^{bulk} = 576`, yet algebraic attachment imposes zero sectional-curvature pinching (`thm_dfsm_epistemic_scope_boundary_filling_and_crossover`). Constructing a closed negatively curved metric filling requires verifying Anderson's injectivity-radius bound `L_min > 2π` on a deeper congruence cover.
6. **Ring 5 Irreducible Postulates and Pending Experiments:**
   - **SI unit anchor:** Fixing `a` in meters or `c = 1` cell/beat in m/s is an external unit convention.
   - **Psychophysical postulate (`AxiomE`, `VR-05`):** Model-theoretically independent of third-person structural predicates, so it stays an explicit starting postulate.
   - **Single-shot Born outcome selection (`FP-07`):** Orthogonal subspace additivity is the proved 1-axiom operational floor, and discriminating strict unitarity (`λ = 0`) from CSL/Diósi-Penrose awaits nanoparticle interferometry (`EXP-21`).
   - **Past Hypothesis (`FP-13`):** Palindromic `T U T = U⁻¹` proves symmetric outward dispersion in `±t` from any `T`-symmetric waist, leaving the low-entropy initial state external.
   - **Pending empirical program:** All `40` concrete, falsifiable benchtop, quantum-hardware, neuroscience, particle, and cosmological tests are cataloged with explicit falsification criteria in [testable-predictions-and-experiments.md](testable-predictions-and-experiments.md).
