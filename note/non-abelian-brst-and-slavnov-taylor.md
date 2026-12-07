# Non-Abelian BRST Cohomology and Slavnov-Taylor Identities

Covariant quantization of non-Abelian gauge theory requires nilpotent exterior Grassmann variables, Faddeev-Popov ghost fields, an exact nilpotent BRST differential, indefinite-metric physical-state cohomology, Slavnov-Taylor Ward identities, Gribov-horizon geometry, electroweak Goldstone equivalence, and Wess-Zumino anomaly consistency. Each layer is constructed explicitly and verified end to end without conflating algebraic identities, perturbative continuum checks, and non-perturbative lattice obstructions.

All exact algebraic theorems are formalized in `code/proof/Vibe/NonAbelianBRSTAndSlavnovTaylor.lean`. All numerical benchmarks, quadrature integrals, lattice Faddeev-Popov eigensolves, and eight live perturbed-computation negative-control mutants are reproduced deterministically by `test/verify/non-abelian-brst-and-slavnov-taylor.ts`.

## Coverage of Quantization Mechanisms

| Inventory Item | Structure | Formal Proof and Deterministic Verification |
| :---: | :--- | :--- |
| `3.17` | Nilpotent exterior Grassmann algebra | `thm_brst_exterior_grassmann_algebra_and_nilpotency` and Gate `BRST-G1` |
| `7.12` | Faddeev-Popov ghosts and Nakanishi-Lautrup auxiliaries | `thm_brst_nonabelian_nilpotency_and_effective_lagrangian`, `thm_brst_kugo_ojima_quartet_cohomology_and_wz_consistency`, Gates `BRST-G2` and `BRST-G3` |
| `9.11` | Faddeev-Popov determinant | Gates `BRST-G1`, `BRST-G4`, and `BRST-G5` |
| `9.12` | BRST symmetry and Kugo-Ojima cohomology | `thm_brst_nonabelian_nilpotency_and_effective_lagrangian`, `thm_brst_kugo_ojima_quartet_cohomology_and_wz_consistency`, Gates `BRST-G2` and `BRST-G3` |
| `9.13` | Non-Abelian Slavnov-Taylor identities | `thm_brst_slavnov_taylor_and_goldstone_equivalence` and Gate `BRST-G4` |
| `9.14` | Gribov ambiguity and first Gribov region | `thm_brst_slavnov_taylor_and_goldstone_equivalence` and Gate `BRST-G5` |
| `9.22` | Electroweak Goldstone Boson Equivalence Theorem | `thm_brst_slavnov_taylor_and_goldstone_equivalence` and Gate `BRST-G6` |
| `13.13` | Wess-Zumino consistency conditions | `thm_brst_kugo_ojima_quartet_cohomology_and_wz_consistency` and Gate `BRST-G6` |

## Exterior Grassmann Algebra and Berezin Calculus

Unlike canonical anticommutation relation (`CAR`) fermion operators `{c, c†} = 1` that realize a Clifford algebra, Faddeev-Popov path integrals require a strictly nilpotent exterior Grassmann algebra `Λ(ℝⁿ)` in which every generator squares to zero. Constructing `Grassmann n` inductively as `Λ(ℝ^{n+1}) = Λ(ℝⁿ) ⊕ Λ(ℝⁿ) ∧ θ_n` with parity involution `α(a + b ∧ θ_n) = α(a) − α(b) ∧ θ_n` yields the associative exterior product

```text
(a + b ∧ θ_n) ∧ (c + d ∧ θ_n) = a ∧ c + (a ∧ d + b ∧ α(c)) ∧ θ_n
```

In `thm_brst_exterior_grassmann_algebra_and_nilpotency`, every `n : ℕ` satisfies associativity, exact anticommutativity `θ_i ∧ θ_j + θ_j ∧ θ_i = 0`, exact nilpotency `θ_i ∧ θ_i = 0`, the graded Leibniz rule `∂_i (x ∧ y) = (∂_i x) ∧ y + α(x) ∧ (∂_i y)` for left Berezin derivatives, anticommutativity and nilpotency of `∂_i`, unit top-form Berezin normalization `∫ dθ_{n−1} ... dθ_0 (θ_0 ∧ ... ∧ θ_{n−1}) = 1`, and exact vanishing of total Berezin derivatives `∫ ∂_i x = 0`.

In Gate `BRST-G1`, the bitmask exterior algebra (`n = 4, 6`) satisfies anticommutativity and nilpotency to `0.0` and the graded Leibniz rule to `1.1 × 10⁻¹⁵`. Evaluating the Berezin Gaussian integral `∫ dθ̄ dθ exp(θ̄ M θ) = det(M)` matches explicit LU determinants on non-singular `4 × 4` (`det = 2.365288`, error `8.88 × 10⁻¹⁶`) and `6 × 6` (`det = 69.380078`, error `1.42 × 10⁻¹⁴`) matrices. Flipping the exterior sign rule to commuting statistics (Mutant `BRST-M1`) destroys both `θ_0² = 0` and the determinant identity.

## Non-Abelian BRST Nilpotency and Effective Action

For any compact Lie algebra with totally antisymmetric structure constants `f^{abc}` obeying the Jacobi identity, the graded BRST differential acts on Grassmann-even gauge and Nakanishi-Lautrup fields `(A_μ^a, B^a)` and Grassmann-odd ghost fields `(c^a, c̄^a)` by

```text
s A_μ^a = ∂_μ c^a + g f^{bca} A_μ^b c^c
s c^a   = −(g / 2) f^{bca} c^b c^c
s c̄^a   = B^a
s B^a   = 0
```

In `thm_brst_nonabelian_nilpotency_and_effective_lagrangian`, both `su(2)` (`ε_{abc}`) and `su(3)` (exact Gell-Mann structure constants over `ℤ[√3]`) are certified as compact Lie structures. For every such structure, exact Grassmann-valued nilpotency `s² c = 0`, `s² A = 0` (consuming even parity `α(A) = A`), full graded-Leibniz gauge-fixing nilpotency `s(s Ψ) = 0` (retaining `(s B^a)` terms and `-α(c̄^a)(s² A^a)`), and exact effective Lagrangian invariance `s ℒ_eff = 0` follow directly from antisymmetry and the Jacobi identity. Explicit formal countermodels verify that changing the ghost factor from `1/2` to `1` violates `s² A = 0` on `su(2)`, and breaking the Jacobi identity violates `s² c = 0`.

In Gate `BRST-G2`, evaluating the full Grassmann-valued BRST algebra and graded-Leibniz `s(s Ψ)` numerically on seeded `SU(2)` (`g = 0.65`) and `SU(3)` (`g = 1.22`) configurations gives `‖s² A‖ = 2.2 × 10⁻¹⁶`, `‖s² c‖ = 1.0 × 10⁻¹⁶`, `‖s ℒ_eff‖ = 1.4 × 10⁻¹⁶` for `SU(2)` and `‖s² A‖ = 2.0 × 10⁻¹⁵`, `‖s² c‖ = 8.8 × 10⁻¹⁶`, `‖s ℒ_eff‖ = 2.0 × 10⁻¹⁵` for `SU(3)`, with `‖s² c̄‖ = 0` and `‖s² B‖ = 0`. Corrupting the ghost coefficient from `0.5` to `1.0` (Mutant `BRST-M2`) produces an `O(1)` violation of both `s² A = 0` and `s ℒ_eff = 0`.

## Kugo-Ojima Quartet Cohomology

On the `7`-dimensional gauge-ghost Fock space spanning `{|0⟩, |T₁⟩, |T₂⟩}` (positive-norm physical states) together with the Kugo-Ojima quartet `{|L⟩, |S⟩, |c⟩, |c̄⟩}` carrying indefinite Krein metric `η` (`ηᵀ = η`, `η² = I`), the BRST charge `Q_B` (`Q_B |L⟩ = |c⟩`, `Q_B |c̄⟩ = |S⟩`) and quartet homotopy `K` (`K |c⟩ = |L⟩`, `K |S⟩ = |c̄⟩`) satisfy

```text
Q_B² = 0,    Q_Bᵀ η = η Q_B,    {Q_B, K} = P_quartet
```

In `thm_brst_kugo_ojima_quartet_cohomology_and_wz_consistency`, every state `v ∈ ker Q_B` has exact quartet component `P_quartet v = Q_B (K v) ∈ im Q_B`, strictly non-negative Krein norm `⟨v | η | v⟩ = v_0² + v_1² + v_2² ≥ 0`, exact null-state characterization `⟨v | η | v⟩ = 0 ↔ v ∈ im Q_B`, and cohomology-class norm invariance `⟨v + Q_B w | η | v + Q_B w⟩ = ⟨v | η | v⟩`. The timelike state `|a_0⟩ = |L⟩ − |S⟩` carries negative Krein norm `−2` and is excluded from `ker Q_B`.

In Gate `BRST-G3`, the projected Krein metric on `ker Q_B` has exact spectrum `{+1, +1, +1, 0, 0}` (`λ_min = 0.0`) and the quartet partition function cancels to `Z_quartet(0.5) = 0.999999999990`. The control in Mutant `BRST-M3` tests the unprojected Krein space (`Q_B` absent) together with wrong-sign bosonic ghost statistics, exposing negative-norm states (`λ_min = −1.000`) and breaking quartet partition cancellation (`Z = 16.00`).

## Slavnov-Taylor Identities and Gluon Transversality

At tree level, contracting the Yang-Mills 3-gluon vertex `V_{μνρ}(k₁, k₂, k₃)` with incoming momentum `k₁^μ` (`k₁ + k₂ + k₃ = 0`) does not vanish identically as in Abelian QED. Instead, `thm_brst_slavnov_taylor_and_goldstone_equivalence` proves the exact non-Abelian Slavnov-Taylor identity

```text
k₁^μ (f^{abc} V_{μνρ}(k₁, k₂, k₃)) = f^{abc} ((k₃² η_{νρ} − k_{3ν} k_{3ρ}) − (k₂² η_{νρ} − k_{2ν} k_{2ρ}))
```

where the right-hand side is the difference of transverse inverse gluon propagators (`k^ρ T_{νρ}(k) = 0`).

At one loop (Gate `BRST-G4`), evaluating the dimensionally regulated `d = 4 − 2ε` gluon vacuum polarization `Π_{μν}^{ab}(q)` by double-exponential Feynman-parameter quadrature on dual `D₄*` Brillouin momenta for both `SU(2)` (`C_A = 2`) and `SU(3)` (`C_A = 3`) yields:

| Gauge and Content | UV `q² δ_{μν}` | UV `q_μ q_ν` | Finite Constant | `max |q^μ Π_UV|` | `max |q^μ Π_fin|` | `b₀ / C_A` |
| --- | :---: | :---: | :---: | :---: | :---: | :---: |
| Feynman (`ξ = 1`), gluon + ghost | `+5/3` (`1.666667`) | `−5/3` (`−1.666667`) | `+31/9` (`3.444444`) | `3.20 × 10⁻¹⁴` | `2.48 × 10⁻¹³` | `11/3` (`3.666667`) |
| Feynman (`ξ = 1`), ghost omitted | `+19/12` (`1.583333`) | `−11/6` (`−1.833333`) | broken | `1.500` | broken | `10/3` (`3.333333`) |

Omitting the Faddeev-Popov ghost loop (Mutant `BRST-M4`) breaks Slavnov-Taylor transversality by `O(1)` (`19/12 − 22/12 = −1/4` per `C_A q² q_ν`) and shifts the background-field asymptotic-freedom coefficient from `11/3` to `10/3`.

## Lattice Faddeev-Popov Operator and Gribov Horizon

In Landau gauge `∇ · A = 0`, the continuum and linearized lattice Faddeev-Popov operator `M_FP(A) = −∇ · D(A) = L + K(A)` is affine-linear in `A`. From this affine linearity, `thm_brst_slavnov_taylor_and_goldstone_equivalence` proves unconditionally that the first Gribov region `Ω = {A : div A = 0, wᵀ M_FP(A) w > 0}` is strictly convex and that every direction with `wᵀ K(A) w < 0` crosses the Gribov horizon `∂Ω` at a unique positive amplitude `α_* = −(wᵀ L w) / (wᵀ K(A) w)` beyond which `M_FP(α A)` becomes indefinite.

In Gate `BRST-G5`:
- On a 3D `L = 3` periodic `SU(2)` lattice with exact divergence-free non-Abelian transverse fields (`‖∇ · A‖ = 0`), the minimum non-constant eigenvalue starts at `λ_min(0) = 3.00000` (`4 sin²(π/3)`) and crosses zero at `α_* = 2.21524`. Convex combinations `(1 − t) A₁ + t A₂` of interior fields stay strictly above `(1 − t) λ₁ + t λ₂ > 0` across all sampled `t ∈ (0, 1)`. The Zwanziger horizon function `H(α A) = Tr(D M_FP⁻¹ D)` grows monotonically from `14.67` at `0.3 α_*` through `91.61` at `0.7 α_*` to `699.8` at `0.995 α_*`.
- On a 4D periodic `D₄` 8-site (`24`-link) lattice with an exact divergence-free background built from oriented triangle curls (`‖∇ · A‖ = 5.8 × 10⁻¹⁶`), `M_FP(α A)` crosses the Gribov horizon at `α_* = 2.95339` with convex midpoint minimum eigenvalue `λ_mid = 3.7151 > 0`.
- For a curved non-Abelian `SU(2)` link configuration (`min Tr(P) < 1.75`) in exact Landau gauge (`‖∇ · A‖ < 10⁻¹³`), applying the periodic gauge transformation `g(x, y, z) = exp(i (2π x / L) σ₁)` constructs an explicit second Landau-gauge Gribov copy on the identical gauge orbit (`max ΔTr(P) = 6.7 × 10⁻¹⁶`) with Landau functional separation `ΔF = 24.33`, moving from inside the first Gribov region (`λ_min = +1.498 > 0`) to outside the horizon (`λ_min = −1.802 < 0`). Pushing `α` past `α_*` (Mutant `BRST-M5`) violates positive definiteness directly.

## Goldstone Boson Equivalence and Wess-Zumino Consistency

For an on-shell massive `W` boson with 4-momentum `k = (E, 0, 0, p)` (`p = √(E² − M_W²)`) and longitudinal polarization `ε_L = (p / M_W, 0, 0, E / M_W)`, `thm_brst_slavnov_taylor_and_goldstone_equivalence` proves the exact decomposition `ε_L = k / M_W + v_rem` with `v_rem = (−M_W / (E + p), 0, 0, M_W / (E + p))` bounded strictly by `M_W / E`. Under the `R_ξ` BRST Ward identity `k · M = M_W M_φ`, the longitudinal amplitude satisfies `|ε_L · M − M_φ| ≤ (M_W / E)(|M_0| + |M_3|)`, and the `O(s² / M_W⁴)` and `O(s / M_W²)` growth in `W_L⁺ W_L⁻ → W_L⁺ W_L⁻` cancels identically between gauge contact, `γ/Z` exchange, and Higgs exchange, leaving an `O(M_W² / s)` residual.

In Gate `BRST-G6`, evaluating all tree-level Standard Model Feynman diagrams for `W_L⁺ W_L⁻ → W_L⁺ W_L⁻` against full Feynman-`t` Hooft (`ξ = 1`) Goldstone scattering `φ⁺ φ⁻ → φ⁺ φ⁻` at `θ = π/2` (`M_W = 80.377 GeV`, `M_Z = 91.1876 GeV`, `m_H = 125.13 GeV`, `v = 246.22 GeV`) gives relative deviations `5.42 × 10⁻¹` at `0.5 TeV`, `2.12 × 10⁻²` at `2 TeV`, and `8.27 × 10⁻⁴` at `10 TeV`, with asymptotic log-log slope `−2.0060` across `[4, 10] TeV`. Dropping `s`-channel Higgs exchange (Mutant `BRST-M6`) destroys `O(M_W² / s)` equivalence immediately.

For non-Abelian gauge anomalies, `thm_brst_kugo_ojima_quartet_cohomology_and_wz_consistency` proves the three-way algebraic equivalence linking bilinear Lie-bracket consistency `δ_α G(β) − δ_β G(α) = G([α, β])` (for `G(α) = ∑_a α^a A_a` and `δ_α G(β) = ∑_{a,b} α^a β^b δ_a A_b`), the component Wess-Zumino consistency condition `δ_a A_b − δ_b A_a = ∑_e f_{ab}^e A_e`, and Chevalley-Eilenberg BRST closure `s (∑_a c^a A_a) = 0`. In Gate `BRST-G6`, integrating the 4D `SU(3)` Bardeen consistent anomaly functional `G(α, A) = ∫_{T⁴} Tr((d α) (A dA + (1/2) A³))` on a periodic 4-torus with exact analytic derivatives verifies `G([α, β], A) = 8.261731` and `|δ_α G(β) − δ_β G(α) − G([α, β])| = 8.88 × 10⁻¹⁵`. Dropping the cubic `(1/2) A³` term or corrupting the `su(3)` structure constants (Mutant `BRST-M7`) breaks consistency by `O(1)`.

## Epistemic Scope and Open Boundaries

| Component | Tier | Verified Status or Open Boundary |
| --- | :---: | --- |
| Exterior Grassmann algebra, Berezin calculus and Gaussian determinant | Tier A | `thm_brst_exterior_grassmann_algebra_and_nilpotency` and Gate `BRST-G1` (`err ≤ 1.42 × 10⁻¹⁴`) |
| `SU(2)` and `SU(3)` BRST nilpotency `s² = 0` and `s ℒ_eff = 0` | Tier A | `thm_brst_nonabelian_nilpotency_and_effective_lagrangian` and Gate `BRST-G2` (`err ≤ 2.0 × 10⁻¹⁵`) |
| Kugo-Ojima quartet cohomology and Wess-Zumino Chevalley-Eilenberg equivalence | Tier A | `thm_brst_kugo_ojima_quartet_cohomology_and_wz_consistency` and Gate `BRST-G3` (`Z_quartet = 1`) |
| Tree Slavnov-Taylor identity, Goldstone Ward reduction and Gribov convexity | Tier A | `thm_brst_slavnov_taylor_and_goldstone_equivalence` and Mutant `BRST-M8` |
| One-loop `D₄*` gluon transversality, `SU(2)` Gribov copies, `W_L W_L` benchmark and 4D `SU(3)` Bardeen WZ | Tier B | Gates `BRST-G4`, `BRST-G5`, `BRST-G6` and `8/8` killed live mutants (`BRST-G7`) |
| Non-perturbative lattice BRST quantization (Neuberger `0/0` theorem) | Tier C | Open boundary. Summing signed Faddeev-Popov determinants over all Gribov copies on a compact lattice gauge group yields `Z_BRST = 0` identically (`0/0` indeterminate expectation values), preventing a naive non-perturbative lattice BRST path integral without horizon restriction or gauge-invariant link formulations. |
| All-loop continuum Yang-Mills renormalization and infrared Gribov-Zwanziger confinement | Tier C | Open boundary. Controlling Slavnov-Taylor renormalization to all loop orders and deriving infrared gluon/ghost scaling non-perturbatively in the infinite-volume continuum limit remains open alongside the 4D Yang-Mills mass gap. |
