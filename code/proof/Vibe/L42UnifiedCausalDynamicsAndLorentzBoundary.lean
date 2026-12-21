module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Pow.Real
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.ZMod.Basic
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace

import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Unified Causal Quantum Dynamics on `D_{3, 1} ⊂ L_{4, 2} = D_{3, 1} ⊕ U` and Universal Radiative Lorentz Boundary

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) exact `D_{3, 1} ⊂ L_{4, 2} = D_{3, 1} ⊕ U` minimal-shell incidence (`6` future null rays with
    `Δt = 1, η = 0`, `12` spacelike `D₃` links with `Δt = 0, η = 2`, all `24` ordered orthogonal
    future null-ray pairs differing by an exact spacelike `D₃` link, and the exact `2:1` 4th-moment
    cubic anisotropy cancellation `+6` vs `-12`), exact `2T = SL(2, 3) ⊂ SU(2)` single-spinor `2π`
    rotational double-cover relations (`Q_i² = Q_j² = Q_k² = Q_i Q_j Q_k = -I₂`, `H³ = -I₂`,
    `H⁶ = I₂`, cyclic conjugation `H Q_i Hᴴ = Q_j`, `H Q_j Hᴴ = Q_k`, `H Q_k Hᴴ = Q_i`) paired with
    the exact `SO(3)` adjoint cover `π : SU(2) → M₃(ℂ)` (`π(-U) = π(U)`, `π(Q_i) ≠ I₃`,
    `π(Q_i)² = I₃` bosonic `+1` control versus `-I₂` spin-1/2 monodromy), exact local non-Abelian
    gauge covariance and global `ℓ²` norm preservation of the unified link-spinor transport step
    `unifiedRuleStep` paired with an explicit `0`-link failure witness, and exact two-site
    dynamical quantum-link Gauss-law commutation `[U_hop, G_0(g)] = [U_hop, G_1(g)] = 0` and
    `[U_E, G_0(g)] = [U_E, G_1(g)] = 0` with an explicit non-commuting link-kinetic witness
    `U_E ∘ U_hop ≠ U_hop ∘ U_E` on the order-4 subgroup `⟨Q_i⟩ ⊂ 2T`,
(2) the sharp algebraic dichotomy for rank-2 Lorentz-breaking tensors on `D_{3, 1}`: ANY `4 × 4`
    real mixed `(1, 1)` tensor `M` invariant under the spatial octahedral group `O_h = W(B₃)` and
    traceless (`Tr M = 0`) lies in the strictly 1-dimensional space spanned by
    `lvBasisTensor = diag(-3/4, 1/4, 1/4, 1/4)` (whose lowered form `T = η M = diag(3/4, 1/4, 1/4, 1/4)`
    is symmetric and speed-splitting with `T₀₀ + T₁₁ = 1 ≠ 0`), whereas adjoining a single
    `SO⁺(3, 1; ℤ)` integer boost `Λ_{xy}` (`γ = 3`) forces `M = c I₄` (`T = c η` uniquely) and
    annihilates every traceless tensor (`M = 0`), paired with the exact finite-stencil obstruction
    (`(Λ_{xy} - 1)(Λ_{xy}² - 6 Λ_{xy} + 1) = 0`, `4 · 5^m ≤ (Λ_{xy}^{m+1} v₀)₀`, constant `s² = 2`,
    impossibility of any finite `Λ_{xy}`-closed stencil containing `(0, 1, 1, 0)`),
(3) exact warped 5D `{3, 3, 3, 4, 3}` horosphere IR-RG suppression dichotomy with golden-ratio cell
    warp factor `λ = φ² = (3 + √5) / 2` (`λ² - 3λ + 1 = 0`, `2.618 < λ`, `10¹⁷ < λ⁴¹`), proving
    `|δc_UV| · (λ^N)^{-γ_LV} < 10⁻¹⁶ < 10⁻¹⁵` for all `|δc_UV| ≤ 10⁻²`, `γ_LV ≥ 15/17`, and `N ≥ 41`,
    together with the sharp UV-localized (`c > 1/2`) `O(1)` overlap floor (`uvOverlapCont c z > 2c - 1`
    and `uvOverlapDisc c N > 1 - λ^{1 - 2c} > 0` for all depths `N`) versus exponential IR-localized
    (`c < 1/2`) suppression (`uvOverlapDisc c N ≤ λ^{-N(1 - 2c)}` and
    `irOverlapCont c z ≤ 2 (1 - 2c) z^{-(1 - 2c)}` for `z^{1 - 2c} ≥ 2`).

Does not prove: Many-body fermionic 2-defect exchange statistics inside `U_†` (`B-45` remains
separate from single-spinor `2T` double-cover `2π` rotational monodromy), foliation-free dynamics
for the fixed-clock `D_{3, 1}` operators in Section 1, re-derivation of `warpLambda = (3 + √5) / 2`
from the `{3, 3, 3, 4, 3}` Coxeter transfer matrix (defined algebraically here), dynamical 4D
non-perturbative interacting QFT continuum limits, all-loop RG flow of Lorentz-violating operators
in curved 5D discrete honeycombs, dense `288 × 288` lattice numerical evolution or 2-wavepacket
scattering S-matrix extraction (verified numerically in the companion deterministic TypeScript lab),
4D Brillouin-zone numerical quadrature for Wick-rotated 1-loop self-energy integrals, or
Poisson-sprinkled causal-set ensemble statistics (verified deterministically in the companion lab).

Headline theorems:
1. `Vibe.L42UnifiedCausalDynamicsAndLorentzBoundary.thm_l42_unified_spinor_link_gauss_and_monodromy`
2. `Vibe.L42UnifiedCausalDynamicsAndLorentzBoundary.thm_l42_universal_finite_degree_lorentz_tensor_floor`
3. `Vibe.L42UnifiedCausalDynamicsAndLorentzBoundary.thm_l42_warped_ir_lorentz_suppression_dichotomy`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace L42UnifiedCausalDynamicsAndLorentzBoundary

open scoped BigOperators Matrix ComplexConjugate

/-! ## Section 1: `D_{3, 1}` Incidence, `2T` Double Cover, Global Unitarity, and Quantum-Link Gauss Law -/

/-- Exact Minkowski quadratic form `-v₀² + v₁² + v₂² + v₃²` over `ℤ`. -/
def minkowskiQuadZ (v : Fin 4 → ℤ) : ℤ :=
  -(v 0) ^ 2 + (v 1) ^ 2 + (v 2) ^ 2 + (v 3) ^ 2

/-- Exact Euclidean squared norm `v₀² + v₁² + v₂² + v₃²` over `ℤ`. -/
def euclidSqZ (v : Fin 4 → ℤ) : ℤ :=
  (v 0) ^ 2 + (v 1) ^ 2 + (v 2) ^ 2 + (v 3) ^ 2

/-- Exact `D_{3, 1}` checkerboard parity predicate `2 ∣ v₀ + v₁ + v₂ + v₃`. -/
def isD31Z (v : Fin 4 → ℤ) : Prop :=
  (2 : ℤ) ∣ (v 0 + v 1 + v 2 + v 3)

/-- Spatial dot product `u₁ v₁ + u₂ v₂ + u₃ v₃` over `ℤ`. -/
def spatialDotZ (u v : Fin 4 → ℤ) : ℤ :=
  u 1 * v 1 + u 2 * v 2 + u 3 * v 3

/-- Exact 4th-moment cubic anisotropy `x₁⁴ + x₂⁴ + x₃⁴ - 3 (x₁² x₂² + x₂² x₃² + x₃² x₁²)`. -/
def cubicAnisotropy4Z (v : Fin 4 → ℤ) : ℤ :=
  (v 1 ^ 4 + v 2 ^ 4 + v 3 ^ 4) -
    3 * (v 1 ^ 2 * v 2 ^ 2 + v 2 ^ 2 * v 3 ^ 2 + v 3 ^ 2 * v 1 ^ 2)

/-- Six future null rays of `D_{3, 1} ⊂ L_{4, 2}` (`Δt = +1, η = 0`). -/
def futureNullRay (i : Fin 6) : Fin 4 → ℤ :=
  match i.val with
  | 0 => ![1, 1, 0, 0]
  | 1 => ![1, -1, 0, 0]
  | 2 => ![1, 0, 1, 0]
  | 3 => ![1, 0, -1, 0]
  | 4 => ![1, 0, 0, 1]
  | _ => ![1, 0, 0, -1]

/-- Twelve spacelike `D₃` links of `D_{3, 1} ⊂ L_{4, 2}` (`Δt = 0, η = +2`). -/
def spacelikeD3Link (j : Fin 12) : Fin 4 → ℤ :=
  match j.val with
  | 0 => ![0, 1, 1, 0]
  | 1 => ![0, 1, -1, 0]
  | 2 => ![0, -1, 1, 0]
  | 3 => ![0, -1, -1, 0]
  | 4 => ![0, 1, 0, 1]
  | 5 => ![0, 1, 0, -1]
  | 6 => ![0, -1, 0, 1]
  | 7 => ![0, -1, 0, -1]
  | 8 => ![0, 0, 1, 1]
  | 9 => ![0, 0, 1, -1]
  | 10 => ![0, 0, -1, 1]
  | _ => ![0, 0, -1, -1]

/-- Pauli matrices `σ₁, σ₂, σ₃` indexed by `Fin 3`. -/
def pauliMat : Fin 3 → Matrix (Fin 2) (Fin 2) ℂ
  | 0 => !![0, 1; 1, 0]
  | 1 => !![0, -Complex.I; Complex.I, 0]
  | 2 => !![1, 0; 0, -1]

/-- `2T = SL(2, 3) ⊂ SU(2)` order-4 quaternion generator `Q_i = -i σ₁`. -/
def su2Qi : Matrix (Fin 2) (Fin 2) ℂ :=
  !![0, -Complex.I; -Complex.I, 0]

/-- `2T = SL(2, 3) ⊂ SU(2)` order-4 quaternion generator `Q_j = -i σ₂`. -/
def su2Qj : Matrix (Fin 2) (Fin 2) ℂ :=
  !![0, -1; 1, 0]

/-- `2T = SL(2, 3) ⊂ SU(2)` order-4 quaternion generator `Q_k = -i σ₃`. -/
def su2Qk : Matrix (Fin 2) (Fin 2) ℂ :=
  !![-Complex.I, 0; 0, Complex.I]

/-- `2T = SL(2, 3) ⊂ SU(2)` order-6 Hurwitz generator `H = (1/2) (I - i σ₁ - i σ₂ - i σ₃)`. -/
def su2H : Matrix (Fin 2) (Fin 2) ℂ :=
  let h : ℂ := (1 : ℂ) / 2
  !![h - h * Complex.I, -h - h * Complex.I;
     h - h * Complex.I, h + h * Complex.I]

/-- Exact `2`-to-`1` adjoint covering map `π : SU(2) → M₃(ℂ)` given by
    `π(U)_{ab} = (1/2) Tr(σ_a U σ_b Uᴴ)` (mapping `2T` onto `A₄ ⊂ SO(3)`). -/
def su2AdjointSo3 (U : Matrix (Fin 2) (Fin 2) ℂ) : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.of fun a b => ((1 : ℂ) / 2) * Matrix.trace (pauliMat a * U * pauliMat b * Uᴴ)

/-- Site-local gauge transformation acting on a `ℂ²`-valued spinor/matter field over any site set `V`. -/
def gaugeActState {V : Type*} (Ω : V → Matrix (Fin 2) (Fin 2) ℂ)
    (ψ : V → Fin 6 → Fin 2 → ℂ) : V → Fin 6 → Fin 2 → ℂ :=
  fun x r => (Ω x) *ᵥ (ψ x r)

/-- Site-local gauge transformation of null-ray link holonomies `U'(x, r) = Ω(dst x r) U(x, r) Ω(x)ᴴ`. -/
def gaugeActLinks {V : Type*} (dst : V → Fin 6 → V)
    (Ω : V → Matrix (Fin 2) (Fin 2) ℂ)
    (U : V → Fin 6 → Matrix (Fin 2) (Fin 2) ℂ) : V → Fin 6 → Matrix (Fin 2) (Fin 2) ℂ :=
  fun x r => Ω (dst x r) * U x r * (Ω x)ᴴ

/-- Gauge-covariant null-ray transport step `(S_null(U) ψ)(x, r) = U(src x r, r) ψ(src x r, r)`. -/
def covNullShift {V : Type*} (src : V → Fin 6 → V)
    (U : V → Fin 6 → Matrix (Fin 2) (Fin 2) ℂ)
    (ψ : V → Fin 6 → Fin 2 → ℂ) : V → Fin 6 → Fin 2 → ℂ :=
  fun x r => (U (src x r) r) *ᵥ (ψ (src x r) r)

/-- Gauge-covariant site-local plaquette/coin operator acting on `Fin 6 → Fin 2 → ℂ` at each site. -/
def covPlaqStep {V : Type*} (W : V → Matrix (Fin 2) (Fin 2) ℂ)
    (coin : Matrix (Fin 6) (Fin 6) ℂ)
    (ψ : V → Fin 6 → Fin 2 → ℂ) : V → Fin 6 → Fin 2 → ℂ :=
  fun x rOut =>
    ∑ rIn : Fin 6, coin rOut rIn • ((W x) *ᵥ (ψ x rIn))

/-- Unified microscopic causal step `U_† = C_Weyl ∘ W_plaq ∘ S_null` on `V × Fin 6 × Fin 2`. -/
def unifiedRuleStep {V : Type*} (src : V → Fin 6 → V)
    (U : V → Fin 6 → Matrix (Fin 2) (Fin 2) ℂ)
    (W : V → Matrix (Fin 2) (Fin 2) ℂ)
    (coin : Matrix (Fin 6) (Fin 6) ℂ)
    (ψ : V → Fin 6 → Fin 2 → ℂ) : V → Fin 6 → Fin 2 → ℂ :=
  covPlaqStep W coin (covNullShift src U ψ)

/-- Exact 2-component Hermitian squared norm `‖v‖² = ∑_a conj(v_a) v_a`. -/
def vec2NormSq (v : Fin 2 → ℂ) : ℂ :=
  dotProduct (star v) v

/-- Global `ℓ²` squared norm `∑_x ∑_r ‖ψ(x, r)‖²` on a finite lattice `V`. -/
def stateNormSq {V : Type*} [Fintype V] (ψ : V → Fin 6 → Fin 2 → ℂ) : ℂ :=
  ∑ x : V, ∑ r : Fin 6, vec2NormSq (ψ x r)

/-- Two-site quantum-link covariant hopping step on `Fin 2 × G × Fin 2` for a unitary group
    representation `ρ : G → M₂(ℂ)` (scaled by `√2` to stay algebraic). -/
def qlinkHop {G : Type*} (ρ : G → Matrix (Fin 2) (Fin 2) ℂ)
    (ψ : Fin 2 → G → Fin 2 → ℂ) : Fin 2 → G → Fin 2 → ℂ
  | 0, h => ψ 0 h - (ρ h)ᴴ *ᵥ ψ 1 h
  | 1, h => ψ 1 h + (ρ h) *ᵥ ψ 0 h

/-- Conjugation-invariant electric-field link kinetic operator on `ℂ[G]` with class weights `w`. -/
def qlinkElectric {G : Type*} [Fintype G] [Mul G] (w : G → ℂ)
    (ψ : Fin 2 → G → Fin 2 → ℂ) : Fin 2 → G → Fin 2 → ℂ :=
  fun site h => ∑ c : G, w c • ψ site (c * h)

/-- Site-0 Gauss-law generator `G_0(g)` acting on site-0 matter by `ρ g` and right-shifting the link. -/
def qlinkGauss0 {G : Type*} [Mul G] (ρ : G → Matrix (Fin 2) (Fin 2) ℂ) (g : G)
    (ψ : Fin 2 → G → Fin 2 → ℂ) : Fin 2 → G → Fin 2 → ℂ
  | 0, h => ρ g *ᵥ ψ 0 (h * g)
  | 1, h => ψ 1 (h * g)

/-- Site-1 Gauss-law generator `G_1(g)` acting on site-1 matter by `ρ g` and left-shifting the link. -/
def qlinkGauss1 {G : Type*} [Group G] (ρ : G → Matrix (Fin 2) (Fin 2) ℂ) (g : G)
    (ψ : Fin 2 → G → Fin 2 → ℂ) : Fin 2 → G → Fin 2 → ℂ
  | 0, h => ψ 0 (g⁻¹ * h)
  | 1, h => ρ g *ᵥ ψ 1 (g⁻¹ * h)

/-- Concrete order-4 subgroup representation `⟨Q_i⟩ ⊂ 2T` indexed by `Multiplicative (ZMod 4)`. -/
def repSubgroupQi (g : Multiplicative (ZMod 4)) : Matrix (Fin 2) (Fin 2) ℂ :=
  match (Multiplicative.toAdd g).val with
  | 0 => 1
  | 1 => su2Qi
  | 2 => -1
  | _ => -su2Qi

/-- Conjugation-invariant class-sum weights `{Q_i, -Q_i}` on `Multiplicative (ZMod 4)`. -/
def weightSubgroupQi (g : Multiplicative (ZMod 4)) : ℂ :=
  if (Multiplicative.toAdd g).val = 1 ∨ (Multiplicative.toAdd g).val = 3 then 1 else 0

private lemma l42_incidence_and_anisotropy :
    (∀ i : Fin 6, futureNullRay i 0 = 1 ∧ minkowskiQuadZ (futureNullRay i) = 0 ∧
      euclidSqZ (futureNullRay i) = 2 ∧ isD31Z (futureNullRay i)) ∧
    (∀ j : Fin 12, spacelikeD3Link j 0 = 0 ∧ minkowskiQuadZ (spacelikeD3Link j) = 2 ∧
      euclidSqZ (spacelikeD3Link j) = 2 ∧ isD31Z (spacelikeD3Link j)) ∧
    (∀ a b : Fin 6, spatialDotZ (futureNullRay a) (futureNullRay b) = 0 →
      ∃ j : Fin 12, (fun k => futureNullRay b k - futureNullRay a k) = spacelikeD3Link j) ∧
    (∑ a : Fin 6, cubicAnisotropy4Z (futureNullRay a) = 6) ∧
    (∑ j : Fin 12, cubicAnisotropy4Z (spacelikeD3Link j) = -12) ∧
    (2 * (∑ a : Fin 6, cubicAnisotropy4Z (futureNullRay a)) +
      (∑ j : Fin 12, cubicAnisotropy4Z (spacelikeD3Link j)) = 0) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro i
    fin_cases i
    all_goals
      refine ⟨by decide, by decide, by decide, ?_⟩
      unfold isD31Z futureNullRay
      decide
  · intro j
    fin_cases j
    all_goals
      refine ⟨by decide, by decide, by decide, ?_⟩
      unfold isD31Z spacelikeD3Link
      decide
  · have hDec :
        ∀ a b : Fin 6, spatialDotZ (futureNullRay a) (futureNullRay b) = 0 →
          ∃ j : Fin 12, ∀ k : Fin 4, futureNullRay b k - futureNullRay a k = spacelikeD3Link j k := by
      decide
    intro a b hOrth
    rcases hDec a b hOrth with ⟨j, hj⟩
    exact ⟨j, funext hj⟩
  · decide
  · decide
  · decide

private lemma su2_2t_relations_and_double_cover :
    (su2Qiᴴ * su2Qi = 1 ∧ su2Qi.det = 1 ∧
      su2Qjᴴ * su2Qj = 1 ∧ su2Qj.det = 1 ∧
      su2Qkᴴ * su2Qk = 1 ∧ su2Qk.det = 1 ∧
      su2Hᴴ * su2H = 1 ∧ su2H.det = 1) ∧
    (su2Qi * su2Qi = -1 ∧ su2Qj * su2Qj = -1 ∧ su2Qk * su2Qk = -1 ∧
      su2Qi * su2Qj * su2Qk = -1 ∧
      su2H * su2H * su2H = -1 ∧
      su2H ^ 6 = 1 ∧
      su2H * su2Qi * su2Hᴴ = su2Qj ∧
      su2H * su2Qj * su2Hᴴ = su2Qk ∧
      su2H * su2Qk * su2Hᴴ = su2Qi) ∧
    (∀ U : Matrix (Fin 2) (Fin 2) ℂ, su2AdjointSo3 (-U) = su2AdjointSo3 U) ∧
    (su2AdjointSo3 su2Qi ≠ 1 ∧ su2AdjointSo3 su2Qi * su2AdjointSo3 su2Qi = 1) := by
  have hI2 : Complex.I ^ 2 = -1 := Complex.I_sq
  have hI3 : Complex.I ^ 3 = -Complex.I := by
    rw [pow_succ, hI2]
    ring
  have hConj2 : (starRingEnd ℂ) (2 : ℂ) = (2 : ℂ) := map_ofNat (starRingEnd ℂ) 2
  have hQiU : su2Qiᴴ * su2Qi = 1 := by
    ext a b; fin_cases a <;> fin_cases b <;>
      simp [su2Qi, Matrix.mul_apply, Fin.sum_univ_two, Matrix.conjTranspose_apply]
  have hQiD : su2Qi.det = 1 := by
    simp [su2Qi, Matrix.det_fin_two]
  have hQjU : su2Qjᴴ * su2Qj = 1 := by
    ext a b; fin_cases a <;> fin_cases b <;>
      simp [su2Qj, Matrix.mul_apply, Fin.sum_univ_two, Matrix.conjTranspose_apply]
  have hQjD : su2Qj.det = 1 := by
    simp [su2Qj, Matrix.det_fin_two]
  have hQkU : su2Qkᴴ * su2Qk = 1 := by
    ext a b; fin_cases a <;> fin_cases b <;>
      simp [su2Qk, Matrix.mul_apply, Fin.sum_univ_two, Matrix.conjTranspose_apply]
  have hQkD : su2Qk.det = 1 := by
    simp [su2Qk, Matrix.det_fin_two]
  have hHU : su2Hᴴ * su2H = 1 := by
    ext a b; fin_cases a <;> fin_cases b <;>
      simp [su2H, Matrix.mul_apply, Fin.sum_univ_two, Matrix.conjTranspose_apply, hConj2] <;>
      ring_nf <;> simp [hI2] <;> norm_num
  have hHD : su2H.det = 1 := by
    simp [su2H, Matrix.det_fin_two]
    ring_nf
    simp [hI2]
    norm_num
  have hQiSq : su2Qi * su2Qi = -1 := by
    ext a b; fin_cases a <;> fin_cases b <;>
      simp [su2Qi, Matrix.mul_apply, Fin.sum_univ_two]
  have hQjSq : su2Qj * su2Qj = -1 := by
    ext a b; fin_cases a <;> fin_cases b <;>
      simp [su2Qj, Matrix.mul_apply, Fin.sum_univ_two]
  have hQkSq : su2Qk * su2Qk = -1 := by
    ext a b; fin_cases a <;> fin_cases b <;>
      simp [su2Qk, Matrix.mul_apply, Fin.sum_univ_two]
  have hIJK : su2Qi * su2Qj * su2Qk = -1 := by
    ext a b; fin_cases a <;> fin_cases b <;>
      simp [su2Qi, su2Qj, su2Qk, Matrix.mul_apply, Fin.sum_univ_two]
  have hH3 : su2H * su2H * su2H = -1 := by
    ext a b; fin_cases a <;> fin_cases b <;>
      simp [su2H, Matrix.mul_apply, Fin.sum_univ_two] <;>
      ring_nf <;> simp [hI2] <;> ring
  have hH6 : su2H ^ 6 = 1 := by
    have hSplit : su2H ^ 6 = (su2H * su2H * su2H) * (su2H * su2H * su2H) := by
      simp [pow_succ, Matrix.mul_assoc]
    rw [hSplit, hH3]
    simp
  have hHQi : su2H * su2Qi * su2Hᴴ = su2Qj := by
    ext a b; fin_cases a <;> fin_cases b <;>
      simp [su2H, su2Qi, su2Qj, Matrix.mul_apply, Fin.sum_univ_two, Matrix.conjTranspose_apply, hConj2] <;>
      ring_nf <;> simp [hI2]
  have hHQj : su2H * su2Qj * su2Hᴴ = su2Qk := by
    ext a b; fin_cases a <;> fin_cases b <;>
      simp [su2H, su2Qj, su2Qk, Matrix.mul_apply, Fin.sum_univ_two, Matrix.conjTranspose_apply, hConj2] <;>
      ring_nf <;> simp [hI2]
  have hHQk : su2H * su2Qk * su2Hᴴ = su2Qi := by
    ext a b; fin_cases a <;> fin_cases b <;>
      simp [su2H, su2Qk, su2Qi, Matrix.mul_apply, Fin.sum_univ_two, Matrix.conjTranspose_apply, hConj2] <;>
      ring_nf <;> simp [hI3] <;> ring
  have hNeg : ∀ U : Matrix (Fin 2) (Fin 2) ℂ, su2AdjointSo3 (-U) = su2AdjointSo3 U := by
    intro U
    ext a b
    simp [su2AdjointSo3, Matrix.conjTranspose_neg]
  have hAdQi : su2AdjointSo3 su2Qi = Matrix.diagonal ![1, -1, -1] := by
    ext a b
    fin_cases a <;> fin_cases b <;>
      simp [su2AdjointSo3, pauliMat, su2Qi, Matrix.trace, Matrix.diag, Matrix.mul_apply,
        Fin.sum_univ_two, Matrix.conjTranspose_apply] <;>
      ring_nf
  have hAdQiNe : su2AdjointSo3 su2Qi ≠ 1 := by
    intro hEq
    rw [hAdQi] at hEq
    have h11 := congr_fun (congr_fun hEq 1) 1
    simp at h11
    norm_num at h11
  have hAdQiSq : su2AdjointSo3 su2Qi * su2AdjointSo3 su2Qi = 1 := by
    rw [hAdQi]
    ext a b
    fin_cases a <;> fin_cases b <;>
      simp [Matrix.mul_apply, Fin.sum_univ_three]
  exact ⟨⟨hQiU, hQiD, hQjU, hQjD, hQkU, hQkD, hHU, hHD⟩,
    ⟨hQiSq, hQjSq, hQkSq, hIJK, hH3, hH6, hHQi, hHQj, hHQk⟩,
    hNeg, ⟨hAdQiNe, hAdQiSq⟩⟩

private lemma unitary_preserves_vec2NormSq (U : Matrix (Fin 2) (Fin 2) ℂ)
    (hU : Uᴴ * U = 1) (v : Fin 2 → ℂ) :
    vec2NormSq (U *ᵥ v) = vec2NormSq v := by
  unfold vec2NormSq
  have hStar : star (U *ᵥ v) = (star v) ᵥ* Uᴴ := by
    ext j
    simp [Matrix.mulVec, Matrix.vecMul, dotProduct, Fin.sum_univ_two, Matrix.conjTranspose_apply,
      mul_comm]
  rw [hStar, Matrix.dotProduct_mulVec, Matrix.vecMul_vecMul, hU, Matrix.vecMul_one]

private lemma coin6_preserves_sum_vec2NormSq (coin : Matrix (Fin 6) (Fin 6) ℂ)
    (hCoin : coinᴴ * coin = 1) (f : Fin 6 → Fin 2 → ℂ) :
    ∑ rOut : Fin 6, vec2NormSq (∑ rIn : Fin 6, coin rOut rIn • f rIn) =
      ∑ r : Fin 6, vec2NormSq (f r) := by
  have hExpand :
      ∀ rOut : Fin 6,
        vec2NormSq (∑ rIn : Fin 6, coin rOut rIn • f rIn) =
          ∑ a : Fin 6, ∑ b : Fin 6,
            (coinᴴ a rOut * coin rOut b) * dotProduct (star (f a)) (f b) := by
    intro rOut
    unfold vec2NormSq
    simp only [dotProduct, Pi.star_apply, Finset.sum_apply, Pi.smul_apply, smul_eq_mul,
      star_sum, star_mul']
    calc
      ∑ k : Fin 2,
          (∑ a : Fin 6, star (coin rOut a) * star (f a k)) *
            (∑ b : Fin 6, coin rOut b * f b k)
          = ∑ k : Fin 2, ∑ a : Fin 6, ∑ b : Fin 6,
              (coinᴴ a rOut * coin rOut b) * (star (f a k) * f b k) := by
            refine Finset.sum_congr rfl fun k _ => ?_
            rw [Finset.sum_mul]
            refine Finset.sum_congr rfl fun a _ => ?_
            rw [Finset.mul_sum]
            refine Finset.sum_congr rfl fun b _ => ?_
            simp only [Matrix.conjTranspose_apply]
            ring
      _ = ∑ a : Fin 6, ∑ b : Fin 6,
            (coinᴴ a rOut * coin rOut b) * ∑ k : Fin 2, star (f a k) * f b k := by
            rw [Finset.sum_comm]
            refine Finset.sum_congr rfl fun a _ => ?_
            rw [Finset.sum_comm]
            refine Finset.sum_congr rfl fun b _ => ?_
            rw [Finset.mul_sum]
  calc
    ∑ rOut : Fin 6, vec2NormSq (∑ rIn : Fin 6, coin rOut rIn • f rIn)
        = ∑ rOut : Fin 6, ∑ a : Fin 6, ∑ b : Fin 6,
            (coinᴴ a rOut * coin rOut b) * dotProduct (star (f a)) (f b) :=
          Finset.sum_congr rfl fun rOut _ => hExpand rOut
    _ = ∑ a : Fin 6, ∑ b : Fin 6,
          (∑ rOut : Fin 6, coinᴴ a rOut * coin rOut b) * dotProduct (star (f a)) (f b) := by
          rw [Finset.sum_comm]
          refine Finset.sum_congr rfl fun a _ => ?_
          rw [Finset.sum_comm]
          refine Finset.sum_congr rfl fun b _ => ?_
          rw [Finset.sum_mul]
    _ = ∑ a : Fin 6, ∑ b : Fin 6,
          ((coinᴴ * coin) a b) * dotProduct (star (f a)) (f b) := by
          refine Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun b _ => ?_
          simp only [Matrix.mul_apply]
    _ = ∑ a : Fin 6, ∑ b : Fin 6,
          ((1 : Matrix (Fin 6) (Fin 6) ℂ) a b) * dotProduct (star (f a)) (f b) := by
          rw [hCoin]
    _ = ∑ r : Fin 6, vec2NormSq (f r) := by
          refine Finset.sum_congr rfl fun a _ => ?_
          simp [Matrix.one_apply, vec2NormSq]

private lemma unifiedRuleStep_global_unitary
    {V : Type*} [Fintype V] [DecidableEq V]
    (dst src : V → Fin 6 → V)
    (hDstSrc : ∀ x r, dst (src x r) r = x)
    (hSrcDst : ∀ x r, src (dst x r) r = x)
    (U : V → Fin 6 → Matrix (Fin 2) (Fin 2) ℂ)
    (hU : ∀ x r, (U x r)ᴴ * U x r = 1)
    (W : V → Matrix (Fin 2) (Fin 2) ℂ)
    (hW : ∀ x, (W x)ᴴ * W x = 1)
    (coin : Matrix (Fin 6) (Fin 6) ℂ)
    (hCoin : coinᴴ * coin = 1)
    (ψ : V → Fin 6 → Fin 2 → ℂ) :
    stateNormSq (unifiedRuleStep src U W coin ψ) = stateNormSq ψ := by
  unfold stateNormSq unifiedRuleStep covPlaqStep covNullShift
  have hSite : ∀ x : V,
      ∑ rOut : Fin 6,
        vec2NormSq (∑ rIn : Fin 6, coin rOut rIn • (W x *ᵥ (U (src x rIn) rIn *ᵥ ψ (src x rIn) rIn))) =
      ∑ r : Fin 6, vec2NormSq (ψ (src x r) r) := by
    intro x
    rw [coin6_preserves_sum_vec2NormSq coin hCoin
      (fun rIn => W x *ᵥ (U (src x rIn) rIn *ᵥ ψ (src x rIn) rIn))]
    refine Finset.sum_congr rfl fun r _ => ?_
    rw [unitary_preserves_vec2NormSq (W x) (hW x),
      unitary_preserves_vec2NormSq (U (src x r) r) (hU (src x r) r)]
  calc
    ∑ x : V, ∑ rOut : Fin 6,
        vec2NormSq (∑ rIn : Fin 6, coin rOut rIn • (W x *ᵥ (U (src x rIn) rIn *ᵥ ψ (src x rIn) rIn)))
        = ∑ x : V, ∑ r : Fin 6, vec2NormSq (ψ (src x r) r) :=
          Finset.sum_congr rfl fun x _ => hSite x
    _ = ∑ r : Fin 6, ∑ x : V, vec2NormSq (ψ (src x r) r) := Finset.sum_comm
    _ = ∑ r : Fin 6, ∑ y : V, vec2NormSq (ψ y r) := by
          refine Finset.sum_congr rfl fun r _ => ?_
          refine Fintype.sum_equiv
            { toFun := fun x => src x r
              invFun := fun y => dst y r
              left_inv := fun x => hDstSrc x r
              right_inv := fun y => hSrcDst y r }
            _ _ (fun _ => rfl)
    _ = ∑ x : V, ∑ r : Fin 6, vec2NormSq (ψ x r) := Finset.sum_comm

private lemma unifiedRuleStep_gauge_covariant
    {V : Type*} (dst src : V → Fin 6 → V)
    (hDstSrc : ∀ x r, dst (src x r) r = x)
    (Ω : V → Matrix (Fin 2) (Fin 2) ℂ)
    (hΩ : ∀ x, (Ω x)ᴴ * Ω x = 1)
    (U : V → Fin 6 → Matrix (Fin 2) (Fin 2) ℂ)
    (W : V → Matrix (Fin 2) (Fin 2) ℂ)
    (coin : Matrix (Fin 6) (Fin 6) ℂ)
    (ψ : V → Fin 6 → Fin 2 → ℂ) :
    unifiedRuleStep src (gaugeActLinks dst Ω U) (fun x => Ω x * W x * (Ω x)ᴴ) coin
        (gaugeActState Ω ψ) =
      gaugeActState Ω (unifiedRuleStep src U W coin ψ) := by
  funext x rOut
  unfold unifiedRuleStep covPlaqStep covNullShift gaugeActLinks gaugeActState
  rw [Matrix.mulVec_sum]
  refine Finset.sum_congr rfl fun rIn _ => ?_
  rw [Matrix.mulVec_smul]
  congr 1
  have hMid :
      (Ω (dst (src x rIn) rIn) * U (src x rIn) rIn * (Ω (src x rIn))ᴴ) *ᵥ
          (Ω (src x rIn) *ᵥ ψ (src x rIn) rIn) =
        Ω x *ᵥ (U (src x rIn) rIn *ᵥ ψ (src x rIn) rIn) := by
    rw [hDstSrc x rIn, Matrix.mulVec_mulVec, Matrix.mul_assoc, Matrix.mul_assoc,
      hΩ (src x rIn), Matrix.mul_one, ← Matrix.mulVec_mulVec]
  rw [hMid, Matrix.mulVec_mulVec, Matrix.mul_assoc, Matrix.mul_assoc, hΩ x, Matrix.mul_one,
    ← Matrix.mulVec_mulVec]

private lemma qlink_gauss_commutation_and_nonstatic
    {G : Type*} [Group G] [Fintype G]
    (ρ : G → Matrix (Fin 2) (Fin 2) ℂ)
    (hMul : ∀ a b : G, ρ (a * b) = ρ a * ρ b)
    (hInv : ∀ a : G, ρ a⁻¹ = (ρ a)ᴴ)
    (hUnit : ∀ a : G, (ρ a)ᴴ * ρ a = 1 ∧ ρ a * (ρ a)ᴴ = 1)
    (w : G → ℂ)
    (hConj : ∀ g c : G, w (g⁻¹ * c * g) = w c)
    (g : G) (ψ : Fin 2 → G → Fin 2 → ℂ) :
    qlinkHop ρ (qlinkGauss0 ρ g ψ) = qlinkGauss0 ρ g (qlinkHop ρ ψ) ∧
    qlinkHop ρ (qlinkGauss1 ρ g ψ) = qlinkGauss1 ρ g (qlinkHop ρ ψ) ∧
    qlinkElectric w (qlinkGauss0 ρ g ψ) = qlinkGauss0 ρ g (qlinkElectric w ψ) ∧
    qlinkElectric w (qlinkGauss1 ρ g ψ) = qlinkGauss1 ρ g (qlinkElectric w ψ) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · funext site h
    fin_cases site
    · simp only [qlinkHop, qlinkGauss0]
      rw [Matrix.mulVec_sub, Matrix.mulVec_mulVec, hMul h g, Matrix.conjTranspose_mul,
        ← Matrix.mul_assoc, (hUnit g).2, Matrix.one_mul]
    · simp only [qlinkHop, qlinkGauss0]
      rw [Matrix.mulVec_mulVec, ← hMul h g]
  · funext site h
    fin_cases site
    · simp only [qlinkHop, qlinkGauss1]
      rw [Matrix.mulVec_mulVec, hMul g⁻¹ h, Matrix.conjTranspose_mul, hInv g,
        Matrix.conjTranspose_conjTranspose]
    · simp only [qlinkHop, qlinkGauss1]
      rw [Matrix.mulVec_add, Matrix.mulVec_mulVec, ← hMul g (g⁻¹ * h), mul_inv_cancel_left]
  · funext site h
    fin_cases site
    · simp only [qlinkElectric, qlinkGauss0]
      rw [Matrix.mulVec_sum]
      refine Finset.sum_congr rfl fun c _ => ?_
      rw [Matrix.mulVec_smul, mul_assoc]
    · simp only [qlinkElectric, qlinkGauss0]
      refine Finset.sum_congr rfl fun c _ => ?_
      rw [mul_assoc]
  · funext site h
    fin_cases site
    · simp only [qlinkElectric, qlinkGauss1]
      refine Fintype.sum_equiv
        { toFun := fun c => g⁻¹ * c * g
          invFun := fun c => g * c * g⁻¹
          left_inv := fun c => by group
          right_inv := fun c => by group }
        _ _ (fun c => ?_)
      simp only [Equiv.coe_fn_mk]
      have hArg : g⁻¹ * (c * h) = (g⁻¹ * c * g) * (g⁻¹ * h) := by group
      rw [hConj g c, hArg]
    · simp only [qlinkElectric, qlinkGauss1]
      rw [Matrix.mulVec_sum]
      refine Fintype.sum_equiv
        { toFun := fun c => g⁻¹ * c * g
          invFun := fun c => g * c * g⁻¹
          left_inv := fun c => by group
          right_inv := fun c => by group }
        _ _ (fun c => ?_)
      simp only [Equiv.coe_fn_mk]
      have hArg : g⁻¹ * (c * h) = (g⁻¹ * c * g) * (g⁻¹ * h) := by group
      rw [Matrix.mulVec_smul, hConj g c, hArg]

private lemma qlink_electric_noncommuting_witness :
    ∃ ψ : Fin 2 → Multiplicative (ZMod 4) → Fin 2 → ℂ,
      qlinkElectric weightSubgroupQi (qlinkHop repSubgroupQi ψ) ≠
        qlinkHop repSubgroupQi (qlinkElectric weightSubgroupQi ψ) := by
  let ψ : Fin 2 → Multiplicative (ZMod 4) → Fin 2 → ℂ :=
    fun site h => if site = 0 ∧ h = (1 : Multiplicative (ZMod 4)) then ![1, 0] else ![0, 0]
  refine ⟨ψ, ?_⟩
  intro hEq
  let h1 : Multiplicative (ZMod 4) := Multiplicative.ofAdd (1 : ZMod 4)
  have hAt := congr_fun (congr_fun (congr_fun hEq 1) h1) 0
  have hSumFour :
      ∀ f : Multiplicative (ZMod 4) → ℂ,
        ∑ c : Multiplicative (ZMod 4), f c =
          f (Multiplicative.ofAdd (0 : ZMod 4)) + f (Multiplicative.ofAdd (1 : ZMod 4)) +
          f (Multiplicative.ofAdd (2 : ZMod 4)) + f (Multiplicative.ofAdd (3 : ZMod 4)) := by
    intro f
    rw [← Equiv.sum_comp Multiplicative.ofAdd]
    change ∑ x : Fin 4, f (Multiplicative.ofAdd (x : ZMod 4)) = _
    rw [Fin.sum_univ_four]
    rfl
  have hMul0 : Multiplicative.ofAdd (0 : ZMod 4) * h1 = Multiplicative.ofAdd (1 : ZMod 4) := rfl
  have hMul1 : Multiplicative.ofAdd (1 : ZMod 4) * h1 = Multiplicative.ofAdd (2 : ZMod 4) := rfl
  have hMul2 : Multiplicative.ofAdd (2 : ZMod 4) * h1 = Multiplicative.ofAdd (3 : ZMod 4) := rfl
  have hMul3 : Multiplicative.ofAdd (3 : ZMod 4) * h1 = (1 : Multiplicative (ZMod 4)) := by
    change Multiplicative.ofAdd ((3 : ZMod 4) + (1 : ZMod 4)) = Multiplicative.ofAdd (0 : ZMod 4)
    congr 1
  have hW0 : weightSubgroupQi (Multiplicative.ofAdd (0 : ZMod 4)) = 0 := by
    unfold weightSubgroupQi; exact ite_eq_right (by decide)
  have hW1 : weightSubgroupQi (Multiplicative.ofAdd (1 : ZMod 4)) = 1 := by
    unfold weightSubgroupQi; exact ite_eq_left (by decide)
  have hW2 : weightSubgroupQi (Multiplicative.ofAdd (2 : ZMod 4)) = 0 := by
    unfold weightSubgroupQi; exact ite_eq_right (by decide)
  have hW3 : weightSubgroupQi (Multiplicative.ofAdd (3 : ZMod 4)) = 1 := by
    unfold weightSubgroupQi; exact ite_eq_left (by decide)
  have hNe2 : Multiplicative.ofAdd (2 : ZMod 4) ≠ (1 : Multiplicative (ZMod 4)) := by
    intro h; exact absurd (congrArg Multiplicative.toAdd h) (by decide)
  have hLhs :
      qlinkElectric weightSubgroupQi (qlinkHop repSubgroupQi ψ) 1 h1 0 = (1 : ℂ) := by
    simp only [qlinkElectric, qlinkHop, Finset.sum_apply, Pi.smul_apply, smul_eq_mul]
    rw [hSumFour]
    have hRep1 : repSubgroupQi (1 : Multiplicative (ZMod 4)) = 1 := rfl
    rw [hMul0, hMul1, hMul2, hMul3, hW0, hW1, hW2, hW3, hRep1]
    simp [ψ, hNe2, Matrix.mulVec, dotProduct, Fin.sum_univ_two]
  have hRhs :
      qlinkHop repSubgroupQi (qlinkElectric weightSubgroupQi ψ) 1 h1 0 = (0 : ℂ) := by
    simp only [qlinkHop, qlinkElectric, Pi.add_apply]
    have hZ1 : (∑ c : Multiplicative (ZMod 4), weightSubgroupQi c • ψ 1 (c * h1)) 0 = 0 := by
      simp only [Finset.sum_apply, Pi.smul_apply, smul_eq_mul]
      refine Finset.sum_eq_zero fun c _ => ?_
      simp [ψ]
    have hV0 : (∑ c : Multiplicative (ZMod 4), weightSubgroupQi c • ψ 0 (c * h1)) = ![1, 0] := by
      ext k
      simp only [Finset.sum_apply, Pi.smul_apply, smul_eq_mul]
      rw [hSumFour]
      rw [hMul0, hMul1, hMul2, hMul3, hW0, hW1, hW2, hW3]
      fin_cases k <;> simp [ψ, hNe2]
    have hRepH1 : repSubgroupQi h1 = su2Qi := rfl
    rw [hZ1, hV0, hRepH1]
    simp [su2Qi, Matrix.mulVec, dotProduct, Fin.sum_univ_two]
  rw [hLhs, hRhs] at hAt
  norm_num at hAt

private lemma zero_link_breaks_local_2t_gauge :
    ∃ (dst src : Fin 2 → Fin 6 → Fin 2)
      (Ω : Fin 2 → Matrix (Fin 2) (Fin 2) ℂ)
      (ψ : Fin 2 → Fin 6 → Fin 2 → ℂ),
      (∀ x r, dst (src x r) r = x) ∧
      (∀ x, (Ω x)ᴴ * Ω x = 1) ∧
      covNullShift src (fun _ _ => 1) (gaugeActState Ω ψ) ≠
        gaugeActState Ω (covNullShift src (fun _ _ => 1) ψ) := by
  let flip : Fin 2 → Fin 6 → Fin 2 := fun x _ => if x = 0 then 1 else 0
  let Ω : Fin 2 → Matrix (Fin 2) (Fin 2) ℂ := fun x => if x = 0 then 1 else su2Qi
  let ψ : Fin 2 → Fin 6 → Fin 2 → ℂ := fun _ _ => ![1, 0]
  refine ⟨flip, flip, Ω, ψ, ?_, ?_, ?_⟩
  · intro x _
    fin_cases x <;> simp [flip]
  · intro x
    fin_cases x
    · simp [Ω]
    · simp [Ω, su2_2t_relations_and_double_cover.1.1]
  · intro hEq
    have h0 := congr_fun (congr_fun (congr_fun hEq 0) 0) 1
    simp [covNullShift, gaugeActState, flip, Ω, ψ, su2Qi, Matrix.mulVec, dotProduct,
      Fin.sum_univ_two] at h0

/-- **Headline Theorem 1 (`D_{3, 1}` Incidence, `2T` Single-Spinor `2π` Monodromy, Global Unitarity, and Non-Static Quantum-Link Gauss Law):**
    Formalizes the exact `6 + 12` future-null and spacelike-`D₃` incidence of `D_{3, 1} ⊂ L_{4, 2}`
    (including `24/24` orthogonal null-pair differences landing in `D₃` and `2:1` 4th-moment cubic
    anisotropy cancellation `+6` vs `-12`), the exact `2T = SL(2, 3) ⊂ SU(2)` single-spinor `2π`
    rotational double cover (`Q_i² = -I₂`, `H³ = -I₂`, `H⁶ = I₂` vs `A₄` boson control
    `π(Q_i)² = +I₃` with `π(Q_i) ≠ I₃`), exact local non-Abelian gauge covariance and global `ℓ²`
    norm preservation of `unifiedRuleStep` paired with an explicit `0`-link `B-23` covariance
    failure witness, and exact two-site quantum-link Gauss commutation `[U_hop, G_0] = [U_hop, G_1] = 0`
    and `[U_E, G_0] = [U_E, G_1] = 0` with an explicit non-commuting witness `U_E ∘ U_hop ≠ U_hop ∘ U_E`
    on `⟨Q_i⟩ ⊂ 2T`. -/
theorem thm_l42_unified_spinor_link_gauss_and_monodromy :
    ((∀ i : Fin 6, futureNullRay i 0 = 1 ∧ minkowskiQuadZ (futureNullRay i) = 0 ∧
        euclidSqZ (futureNullRay i) = 2 ∧ isD31Z (futureNullRay i)) ∧
      (∀ j : Fin 12, spacelikeD3Link j 0 = 0 ∧ minkowskiQuadZ (spacelikeD3Link j) = 2 ∧
        euclidSqZ (spacelikeD3Link j) = 2 ∧ isD31Z (spacelikeD3Link j)) ∧
      (∀ a b : Fin 6, spatialDotZ (futureNullRay a) (futureNullRay b) = 0 →
        ∃ j : Fin 12, (fun k => futureNullRay b k - futureNullRay a k) = spacelikeD3Link j) ∧
      (∑ a : Fin 6, cubicAnisotropy4Z (futureNullRay a) = 6) ∧
      (∑ j : Fin 12, cubicAnisotropy4Z (spacelikeD3Link j) = -12) ∧
      (2 * (∑ a : Fin 6, cubicAnisotropy4Z (futureNullRay a)) +
        (∑ j : Fin 12, cubicAnisotropy4Z (spacelikeD3Link j)) = 0)) ∧
    ((su2Qiᴴ * su2Qi = 1 ∧ su2Qi.det = 1 ∧
        su2Qjᴴ * su2Qj = 1 ∧ su2Qj.det = 1 ∧
        su2Qkᴴ * su2Qk = 1 ∧ su2Qk.det = 1 ∧
        su2Hᴴ * su2H = 1 ∧ su2H.det = 1) ∧
      (su2Qi * su2Qi = -1 ∧ su2Qj * su2Qj = -1 ∧ su2Qk * su2Qk = -1 ∧
        su2Qi * su2Qj * su2Qk = -1 ∧
        su2H * su2H * su2H = -1 ∧
        su2H ^ 6 = 1 ∧
        su2H * su2Qi * su2Hᴴ = su2Qj ∧
        su2H * su2Qj * su2Hᴴ = su2Qk ∧
        su2H * su2Qk * su2Hᴴ = su2Qi) ∧
      (∀ U : Matrix (Fin 2) (Fin 2) ℂ, su2AdjointSo3 (-U) = su2AdjointSo3 U) ∧
      (su2AdjointSo3 su2Qi ≠ 1 ∧ su2AdjointSo3 su2Qi * su2AdjointSo3 su2Qi = 1)) ∧
    ((∀ {V : Type*} (dst src : V → Fin 6 → V),
        (∀ x r, dst (src x r) r = x) →
        ∀ (Ω : V → Matrix (Fin 2) (Fin 2) ℂ),
        (∀ x, (Ω x)ᴴ * Ω x = 1) →
        ∀ (U : V → Fin 6 → Matrix (Fin 2) (Fin 2) ℂ)
          (W : V → Matrix (Fin 2) (Fin 2) ℂ)
          (coin : Matrix (Fin 6) (Fin 6) ℂ)
          (ψ : V → Fin 6 → Fin 2 → ℂ),
        unifiedRuleStep src (gaugeActLinks dst Ω U) (fun x => Ω x * W x * (Ω x)ᴴ) coin
            (gaugeActState Ω ψ) =
          gaugeActState Ω (unifiedRuleStep src U W coin ψ)) ∧
      (∀ {V : Type*} [Fintype V] [DecidableEq V] (dst src : V → Fin 6 → V),
        (∀ x r, dst (src x r) r = x) →
        (∀ x r, src (dst x r) r = x) →
        ∀ (U : V → Fin 6 → Matrix (Fin 2) (Fin 2) ℂ),
        (∀ x r, (U x r)ᴴ * U x r = 1) →
        ∀ (W : V → Matrix (Fin 2) (Fin 2) ℂ),
        (∀ x, (W x)ᴴ * W x = 1) →
        ∀ (coin : Matrix (Fin 6) (Fin 6) ℂ),
        coinᴴ * coin = 1 →
        ∀ ψ : V → Fin 6 → Fin 2 → ℂ,
        stateNormSq (unifiedRuleStep src U W coin ψ) = stateNormSq ψ) ∧
      (∃ (dst src : Fin 2 → Fin 6 → Fin 2)
        (Ω : Fin 2 → Matrix (Fin 2) (Fin 2) ℂ)
        (ψ : Fin 2 → Fin 6 → Fin 2 → ℂ),
        (∀ x r, dst (src x r) r = x) ∧
        (∀ x, (Ω x)ᴴ * Ω x = 1) ∧
        covNullShift src (fun _ _ => 1) (gaugeActState Ω ψ) ≠
          gaugeActState Ω (covNullShift src (fun _ _ => 1) ψ))) ∧
    ((∀ {G : Type*} [Group G] [Fintype G] (ρ : G → Matrix (Fin 2) (Fin 2) ℂ),
        (∀ a b : G, ρ (a * b) = ρ a * ρ b) →
        (∀ a : G, ρ a⁻¹ = (ρ a)ᴴ) →
        (∀ a : G, (ρ a)ᴴ * ρ a = 1 ∧ ρ a * (ρ a)ᴴ = 1) →
        ∀ (w : G → ℂ), (∀ g c : G, w (g⁻¹ * c * g) = w c) →
        ∀ (g : G) (ψ : Fin 2 → G → Fin 2 → ℂ),
          qlinkHop ρ (qlinkGauss0 ρ g ψ) = qlinkGauss0 ρ g (qlinkHop ρ ψ) ∧
          qlinkHop ρ (qlinkGauss1 ρ g ψ) = qlinkGauss1 ρ g (qlinkHop ρ ψ) ∧
          qlinkElectric w (qlinkGauss0 ρ g ψ) = qlinkGauss0 ρ g (qlinkElectric w ψ) ∧
          qlinkElectric w (qlinkGauss1 ρ g ψ) = qlinkGauss1 ρ g (qlinkElectric w ψ)) ∧
      (∃ ψ : Fin 2 → Multiplicative (ZMod 4) → Fin 2 → ℂ,
        qlinkElectric weightSubgroupQi (qlinkHop repSubgroupQi ψ) ≠
          qlinkHop repSubgroupQi (qlinkElectric weightSubgroupQi ψ))) := by
  refine ⟨l42_incidence_and_anisotropy, su2_2t_relations_and_double_cover,
    ⟨fun dst src hDS Ω hΩ U W coin ψ => unifiedRuleStep_gauge_covariant dst src hDS Ω hΩ U W coin ψ,
      fun dst src hDS hSD U hU W hW coin hCoin ψ =>
        unifiedRuleStep_global_unitary dst src hDS hSD U hU W hW coin hCoin ψ,
      zero_link_breaks_local_2t_gauge⟩,
    ⟨fun ρ hMul hInv hUnit w hConj g ψ =>
        qlink_gauss_commutation_and_nonstatic ρ hMul hInv hUnit w hConj g ψ,
      qlink_electric_noncommuting_witness⟩⟩

/-! ## Section 2: Universal Finite-Degree `O_h` Lorentz-Breaking Tensor Floor vs `SO⁺(3, 1; ℤ)` Boost Rigidity -/

/-- Exact `4 × 4` integer Minkowski metric `diag(-1, 1, 1, 1)`. -/
def eta4Z : Matrix (Fin 4) (Fin 4) ℤ :=
  Matrix.diagonal ![-1, 1, 1, 1]

/-- Exact `4 × 4` real Minkowski metric `diag(-1, 1, 1, 1)`. -/
def eta4R : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.diagonal ![-1, 1, 1, 1]

/-- Canonical `O_h`-invariant traceless mixed `(1, 1)` rank-2 Lorentz-breaking tensor
    `diag(-3/4, 1/4, 1/4, 1/4)`. -/
def lvBasisTensor : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.diagonal ![-(3 : ℝ) / 4, (1 : ℝ) / 4, (1 : ℝ) / 4, (1 : ℝ) / 4]

/-- Unimodular orthochronous integer Lorentz boost `Λ_{xy} ∈ SO⁺(3, 1; ℤ)` (`γ = 3`). -/
def lambdaXYZ : Matrix (Fin 4) (Fin 4) ℤ :=
  !![3, 2, 2, 0;
     2, 2, 1, 0;
     2, 1, 2, 0;
     0, 0, 0, 1]

/-- Real cast of `Λ_{xy}`. -/
def lambdaXYR : Matrix (Fin 4) (Fin 4) ℝ :=
  !![3, 2, 2, 0;
     2, 2, 1, 0;
     2, 1, 2, 0;
     0, 0, 0, 1]

/-- Exact Minkowski inverse `Λ_{xy}⁻¹ = η Λ_{xy}ᵀ η` over `ℝ`. -/
def lambdaXYInvR : Matrix (Fin 4) (Fin 4) ℝ :=
  eta4R * lambdaXYRᵀ * eta4R

/-- Spatial octahedral generators of `W(B₃) = O_h` acting on `ℝ⁴`. -/
def ohFlip1 : Matrix (Fin 4) (Fin 4) ℝ := Matrix.diagonal ![1, -1, 1, 1]
def ohFlip2 : Matrix (Fin 4) (Fin 4) ℝ := Matrix.diagonal ![1, 1, -1, 1]
def ohFlip3 : Matrix (Fin 4) (Fin 4) ℝ := Matrix.diagonal ![1, 1, 1, -1]
def ohSwap12 : Matrix (Fin 4) (Fin 4) ℝ :=
  !![1, 0, 0, 0;
     0, 0, 1, 0;
     0, 1, 0, 0;
     0, 0, 0, 1]
def ohSwap23 : Matrix (Fin 4) (Fin 4) ℝ :=
  !![1, 0, 0, 0;
     0, 1, 0, 0;
     0, 0, 0, 1;
     0, 0, 1, 0]

/-- Mixed `(1, 1)` tensor `O_h`-invariance (`R M = M R` for all 5 involutive generators of `O_h`). -/
def IsOhMixedInvariant (M : Matrix (Fin 4) (Fin 4) ℝ) : Prop :=
  ohFlip1 * M = M * ohFlip1 ∧
  ohFlip2 * M = M * ohFlip2 ∧
  ohFlip3 * M = M * ohFlip3 ∧
  ohSwap12 * M = M * ohSwap12 ∧
  ohSwap23 * M = M * ohSwap23

/-- Minimal spacelike `D₃` seed vector `(0, 1, 1, 0) ∈ D_{3, 1}` with `s² = 2`. -/
def seedD3Z : Fin 4 → ℤ :=
  ![0, 1, 1, 0]

private lemma lvBasisTensor_props :
    lvBasisTensor ≠ 0 ∧
    Matrix.trace lvBasisTensor = 0 ∧
    IsOhMixedInvariant lvBasisTensor ∧
    (eta4R * lvBasisTensor)ᵀ = eta4R * lvBasisTensor ∧
    (eta4R * lvBasisTensor) 0 0 + (eta4R * lvBasisTensor) 1 1 = 1 := by
  refine ⟨?_, ?_, ⟨?_, ?_, ?_, ?_, ?_⟩, ?_, ?_⟩
  · intro h0
    have h11 := congr_fun (congr_fun h0 1) 1
    simp [lvBasisTensor] at h11
  · simp [lvBasisTensor, Matrix.trace, Matrix.diag, Fin.sum_univ_four]
    ring
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, Fin.sum_univ_four, ohFlip1, lvBasisTensor]
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, Fin.sum_univ_four, ohFlip2, lvBasisTensor]
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, Fin.sum_univ_four, ohFlip3, lvBasisTensor]
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, Fin.sum_univ_four, ohSwap12, lvBasisTensor]
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, Fin.sum_univ_four, ohSwap23, lvBasisTensor]
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, Fin.sum_univ_four, eta4R, lvBasisTensor]
  · simp [Matrix.mul_apply, Fin.sum_univ_four, eta4R, lvBasisTensor]
    norm_num

private lemma oh_mixed_invariant_diag (M : Matrix (Fin 4) (Fin 4) ℝ)
    (hOh : IsOhMixedInvariant M) :
    M = Matrix.diagonal ![M 0 0, M 1 1, M 1 1, M 1 1] := by
  rcases hOh with ⟨hF1, hF2, hF3, hS12, hS23⟩
  have h01 : M 0 1 = 0 := by
    have h := congr_fun (congr_fun hF1 0) 1
    simp [Matrix.mul_apply, Fin.sum_univ_four, ohFlip1] at h; linarith
  have h10 : M 1 0 = 0 := by
    have h := congr_fun (congr_fun hF1 1) 0
    simp [Matrix.mul_apply, Fin.sum_univ_four, ohFlip1] at h; linarith
  have h12 : M 1 2 = 0 := by
    have h := congr_fun (congr_fun hF1 1) 2
    simp [Matrix.mul_apply, Fin.sum_univ_four, ohFlip1] at h; linarith
  have h21 : M 2 1 = 0 := by
    have h := congr_fun (congr_fun hF1 2) 1
    simp [Matrix.mul_apply, Fin.sum_univ_four, ohFlip1] at h; linarith
  have h13 : M 1 3 = 0 := by
    have h := congr_fun (congr_fun hF1 1) 3
    simp [Matrix.mul_apply, Fin.sum_univ_four, ohFlip1] at h; linarith
  have h31 : M 3 1 = 0 := by
    have h := congr_fun (congr_fun hF1 3) 1
    simp [Matrix.mul_apply, Fin.sum_univ_four, ohFlip1] at h; linarith
  have h02 : M 0 2 = 0 := by
    have h := congr_fun (congr_fun hF2 0) 2
    simp [Matrix.mul_apply, Fin.sum_univ_four, ohFlip2] at h; linarith
  have h20 : M 2 0 = 0 := by
    have h := congr_fun (congr_fun hF2 2) 0
    simp [Matrix.mul_apply, Fin.sum_univ_four, ohFlip2] at h; linarith
  have h23 : M 2 3 = 0 := by
    have h := congr_fun (congr_fun hF2 2) 3
    simp [Matrix.mul_apply, Fin.sum_univ_four, ohFlip2] at h; linarith
  have h32 : M 3 2 = 0 := by
    have h := congr_fun (congr_fun hF2 3) 2
    simp [Matrix.mul_apply, Fin.sum_univ_four, ohFlip2] at h; linarith
  have h03 : M 0 3 = 0 := by
    have h := congr_fun (congr_fun hF3 0) 3
    simp [Matrix.mul_apply, Fin.sum_univ_four, ohFlip3] at h; linarith
  have h30 : M 3 0 = 0 := by
    have h := congr_fun (congr_fun hF3 3) 0
    simp [Matrix.mul_apply, Fin.sum_univ_four, ohFlip3] at h; linarith
  have h22 : M 2 2 = M 1 1 := by
    have h := congr_fun (congr_fun hS12 1) 2
    simp [Matrix.mul_apply, Fin.sum_univ_four, ohSwap12] at h; linarith
  have h33 : M 3 3 = M 1 1 := by
    have h := congr_fun (congr_fun hS23 2) 3
    simp [Matrix.mul_apply, Fin.sum_univ_four, ohSwap23] at h; linarith
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [h01, h10, h12, h21, h13, h31, h02, h20, h23, h32, h03, h30, h22, h33]

private lemma oh_traceless_iff_span_lvBasisTensor (M : Matrix (Fin 4) (Fin 4) ℝ) :
    (IsOhMixedInvariant M ∧ Matrix.trace M = 0) ↔ ∃ α : ℝ, M = α • lvBasisTensor := by
  constructor
  · rintro ⟨hOh, hTr⟩
    have hDiag := oh_mixed_invariant_diag M hOh
    have hTrEq : M 0 0 + 3 * M 1 1 = 0 := by
      have hT : Matrix.trace M = M 0 0 + M 1 1 + M 1 1 + M 1 1 := by
        rw [hDiag]
        simp [Matrix.trace, Matrix.diag, Fin.sum_univ_four]
      linarith
    refine ⟨4 * M 1 1, ?_⟩
    rw [hDiag]
    ext i j
    fin_cases i <;> fin_cases j <;> simp [lvBasisTensor] <;> linarith
  · rintro ⟨α, rfl⟩
    rcases lvBasisTensor_props with ⟨_, hTr0, ⟨hF1, hF2, hF3, hS12, hS23⟩, _, _⟩
    refine ⟨⟨?_, ?_, ?_, ?_, ?_⟩, ?_⟩
    · rw [Matrix.mul_smul, Matrix.smul_mul, hF1]
    · rw [Matrix.mul_smul, Matrix.smul_mul, hF2]
    · rw [Matrix.mul_smul, Matrix.smul_mul, hF3]
    · rw [Matrix.mul_smul, Matrix.smul_mul, hS12]
    · rw [Matrix.mul_smul, Matrix.smul_mul, hS23]
    · rw [Matrix.trace_smul, hTr0, smul_zero]

private lemma oh_plus_boost_forces_scalar_and_annihilates_traceless
    (M : Matrix (Fin 4) (Fin 4) ℝ)
    (hOh : IsOhMixedInvariant M)
    (hBoost : lambdaXYR * M = M * lambdaXYR) :
    (∃ c : ℝ, M = c • (1 : Matrix (Fin 4) (Fin 4) ℝ) ∧ eta4R * M = c • eta4R) ∧
    (Matrix.trace M = 0 → M = 0) := by
  have hDiag := oh_mixed_invariant_diag M hOh
  have h01 : M 0 0 = M 1 1 := by
    have h := congr_fun (congr_fun hBoost 0) 1
    rw [hDiag] at h
    simp [Matrix.mul_apply, Fin.sum_univ_four, lambdaXYR] at h
    linarith
  have hScalar : M = M 1 1 • (1 : Matrix (Fin 4) (Fin 4) ℝ) := by
    rw [hDiag]
    ext i j
    fin_cases i <;> fin_cases j <;> simp [h01]
  have hEta : eta4R * M = M 1 1 • eta4R := by
    calc
      eta4R * M = eta4R * (M 1 1 • (1 : Matrix (Fin 4) (Fin 4) ℝ)) := congrArg (eta4R * ·) hScalar
      _ = M 1 1 • (eta4R * 1) := Matrix.mul_smul eta4R (M 1 1) 1
      _ = M 1 1 • eta4R := by rw [Matrix.mul_one]
  refine ⟨⟨M 1 1, hScalar, hEta⟩, ?_⟩
  intro hTr
  have hTr1 : Matrix.trace (M 1 1 • (1 : Matrix (Fin 4) (Fin 4) ℝ)) = 0 := by
    rwa [← hScalar]
  rw [Matrix.trace_smul, Matrix.trace_one, Fintype.card_fin] at hTr1
  have hZero : M 1 1 = 0 := by
    simp only [smul_eq_mul, Nat.cast_ofNat] at hTr1
    linarith
  rw [hScalar, hZero, zero_smul]

private lemma lambdaXYZ_stencil_nogo :
    (lambdaXYZᵀ * eta4Z * lambdaXYZ = eta4Z ∧
      lambdaXYZ.det = 1 ∧
      lambdaXYInvR * lambdaXYR = 1 ∧
      (∀ v : Fin 4 → ℤ, isD31Z v ↔ isD31Z (lambdaXYZ *ᵥ v))) ∧
    ((lambdaXYZ - 1) * (lambdaXYZ ^ 2 - (6 : ℤ) • lambdaXYZ + 1) = 0 ∧
      (∀ m : ℕ, 4 * (5 : ℤ) ^ m ≤ (lambdaXYZ ^ (m + 1) *ᵥ seedD3Z) 0) ∧
      (∀ n : ℕ, minkowskiQuadZ (lambdaXYZ ^ n *ᵥ seedD3Z) = 2) ∧
      (∀ S : Finset (Fin 4 → ℤ),
        seedD3Z ∈ S → (∀ v ∈ S, lambdaXYZ *ᵥ v ∈ S) → False)) := by
  have hEta : lambdaXYZᵀ * eta4Z * lambdaXYZ = eta4Z := by
    ext i j; fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, Fin.sum_univ_four, lambdaXYZ, eta4Z]
  have hDet : lambdaXYZ.det = 1 := by
    rw [Matrix.det_succ_row_zero, Fin.sum_univ_four]
    simp only [Matrix.det_fin_three, Matrix.submatrix_apply, lambdaXYZ,
      Fin.succ_zero_eq_one, Fin.succ_one_eq_two, Fin.succAbove, Fin.castSucc, Fin.lt_def,
      Fin.val_zero, Fin.val_one, Fin.val_two]
    norm_num [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
      Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons]
  have hInvR : lambdaXYInvR * lambdaXYR = 1 := by
    ext i j; fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, Fin.sum_univ_four, lambdaXYInvR, lambdaXYR, eta4R] <;>
      norm_num
  have hParity : ∀ v : Fin 4 → ℤ, isD31Z v ↔ isD31Z (lambdaXYZ *ᵥ v) := by
    intro v
    unfold isD31Z
    have hSum :
        (lambdaXYZ *ᵥ v) 0 + (lambdaXYZ *ᵥ v) 1 + (lambdaXYZ *ᵥ v) 2 + (lambdaXYZ *ᵥ v) 3 =
          (v 0 + v 1 + v 2 + v 3) + 2 * (3 * v 0 + 2 * v 1 + 2 * v 2) := by
      simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_four, lambdaXYZ, Matrix.of_apply,
        Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
        Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons]
      ring
    rw [hSum]
    constructor
    · rintro ⟨r, hr⟩; exact ⟨r + (3 * v 0 + 2 * v 1 + 2 * v 2), by linarith⟩
    · rintro ⟨r, hr⟩; exact ⟨r - (3 * v 0 + 2 * v 1 + 2 * v 2), by linarith⟩
  have hMinPoly : (lambdaXYZ - 1) * (lambdaXYZ ^ 2 - (6 : ℤ) • lambdaXYZ + 1) = 0 := by
    ext i j; fin_cases i <;> fin_cases j <;>
      simp [sq, Matrix.mul_apply, Matrix.one_apply, Fin.sum_univ_four, lambdaXYZ]
  have hQuadSeed : (lambdaXYZ ^ 2 - (6 : ℤ) • lambdaXYZ + 1) *ᵥ seedD3Z = 0 := by
    ext i; fin_cases i <;>
      simp [sq, Matrix.mulVec, dotProduct, Matrix.one_apply, Fin.sum_univ_four, lambdaXYZ, seedD3Z]
  have hRec : ∀ n : ℕ,
      (lambdaXYZ ^ (n + 2) *ᵥ seedD3Z) 0 =
        6 * (lambdaXYZ ^ (n + 1) *ᵥ seedD3Z) 0 - (lambdaXYZ ^ n *ᵥ seedD3Z) 0 := by
    intro n
    have hMat : lambdaXYZ ^ (n + 2) - (6 : ℤ) • lambdaXYZ ^ (n + 1) + lambdaXYZ ^ n =
        lambdaXYZ ^ n * (lambdaXYZ ^ 2 - (6 : ℤ) • lambdaXYZ + 1) := by
      rw [mul_add, mul_sub, Matrix.mul_smul, mul_one, ← pow_add, ← pow_succ]
    have hVec : (lambdaXYZ ^ (n + 2) - (6 : ℤ) • lambdaXYZ ^ (n + 1) + lambdaXYZ ^ n) *ᵥ seedD3Z = 0 := by
      rw [hMat, ← Matrix.mulVec_mulVec, hQuadSeed, Matrix.mulVec_zero]
    have h0 := congr_fun hVec 0
    simp only [Matrix.add_mulVec, Matrix.sub_mulVec, Matrix.smul_mulVec, Pi.add_apply,
      Pi.sub_apply, Pi.smul_apply, smul_eq_mul, Pi.zero_apply] at h0
    linarith
  have hStep : ∀ n : ℕ,
      0 ≤ (lambdaXYZ ^ n *ᵥ seedD3Z) 0 ∧
        5 * (lambdaXYZ ^ n *ᵥ seedD3Z) 0 ≤ (lambdaXYZ ^ (n + 1) *ᵥ seedD3Z) 0 := by
    intro n
    induction n with
    | zero =>
      have h0 : (lambdaXYZ ^ 0 *ᵥ seedD3Z) 0 = 0 := by simp [seedD3Z]
      have h1 : (lambdaXYZ ^ 1 *ᵥ seedD3Z) 0 = 4 := by
        simp [Matrix.mulVec, dotProduct, Fin.sum_univ_four, lambdaXYZ, seedD3Z]
      rw [Nat.zero_add, h0, h1]
      norm_num
    | succ k ih =>
      have hk := hRec k
      exact ⟨by linarith, by linarith⟩
  have hExp : ∀ m : ℕ, 4 * (5 : ℤ) ^ m ≤ (lambdaXYZ ^ (m + 1) *ᵥ seedD3Z) 0 := by
    intro m
    induction m with
    | zero =>
      have h1 : (lambdaXYZ ^ 1 *ᵥ seedD3Z) 0 = 4 := by
        simp [Matrix.mulVec, dotProduct, Fin.sum_univ_four, lambdaXYZ, seedD3Z]
      linarith
    | succ k ih =>
      have hS := (hStep (k + 1)).2
      have hP : (5 : ℤ) ^ (k + 1) = 5 * (5 : ℤ) ^ k := by ring
      linarith
  have hMinkOne : ∀ v : Fin 4 → ℤ, minkowskiQuadZ (lambdaXYZ *ᵥ v) = minkowskiQuadZ v := by
    intro v
    simp only [minkowskiQuadZ, Matrix.mulVec, dotProduct, Fin.sum_univ_four, lambdaXYZ,
      Matrix.of_apply, Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one,
      Matrix.cons_val_two, Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons]
    ring
  have hMink : ∀ n : ℕ, minkowskiQuadZ (lambdaXYZ ^ n *ᵥ seedD3Z) = 2 := by
    intro n
    induction n with
    | zero => simp [minkowskiQuadZ, seedD3Z]
    | succ k ih =>
      rw [pow_succ', ← Matrix.mulVec_mulVec, hMinkOne, ih]
  have hFiveGe : ∀ m : ℕ, (m : ℤ) + 1 ≤ (5 : ℤ) ^ m := by
    intro m
    induction m with
    | zero => norm_num
    | succ k ih =>
      have hP : (5 : ℤ) ^ (k + 1) = 5 * (5 : ℤ) ^ k := by ring
      push_cast
      linarith
  have hNoFinite : ∀ S : Finset (Fin 4 → ℤ),
      seedD3Z ∈ S → (∀ v ∈ S, lambdaXYZ *ᵥ v ∈ S) → False := by
    intro S hMem hClosed
    have hOrb : ∀ n : ℕ, lambdaXYZ ^ n *ᵥ seedD3Z ∈ S := by
      intro n
      induction n with
      | zero => simpa using hMem
      | succ k ih =>
        rw [pow_succ', ← Matrix.mulVec_mulVec]
        exact hClosed _ ih
    let M : ℕ := S.sup (fun v => Int.toNat (v 0))
    have hIn : lambdaXYZ ^ (M + 1) *ᵥ seedD3Z ∈ S := hOrb (M + 1)
    have hLe : Int.toNat ((lambdaXYZ ^ (M + 1) *ᵥ seedD3Z) 0) ≤ M :=
      Finset.le_sup (f := fun v : Fin 4 → ℤ => Int.toNat (v 0)) hIn
    have hE := hExp M
    have hF := hFiveGe M
    have hPos : (M : ℤ) + 1 ≤ (lambdaXYZ ^ (M + 1) *ᵥ seedD3Z) 0 := by linarith
    have hNat : ((Int.toNat ((lambdaXYZ ^ (M + 1) *ᵥ seedD3Z) 0) : ℕ) : ℤ) =
        (lambdaXYZ ^ (M + 1) *ᵥ seedD3Z) 0 := Int.toNat_of_nonneg (by linarith)
    have hLeZ : ((Int.toNat ((lambdaXYZ ^ (M + 1) *ᵥ seedD3Z) 0) : ℕ) : ℤ) ≤ (M : ℤ) :=
      Int.ofNat_le.mpr hLe
    linarith
  exact ⟨⟨hEta, hDet, hInvR, hParity⟩, ⟨hMinPoly, hExp, hMink, hNoFinite⟩⟩

/-- **Headline Theorem 2 (Universal Finite-Degree `O_h` Lorentz-Breaking Tensor Floor vs `SO⁺(3, 1; ℤ)` Rigidity):**
    Proves that the space of `O_h`-invariant traceless mixed `(1, 1)` rank-2 tensors is strictly
    1-dimensional, spanned by `lvBasisTensor = diag(-3/4, 1/4, 1/4, 1/4)` (whose lowered form
    `η · lvBasisTensor = diag(3/4, 1/4, 1/4, 1/4)` is symmetric and speed-splitting with
    `T₀₀ + T₁₁ = 1 ≠ 0`), whereas adjoining a single `SO⁺(3, 1; ℤ)` boost `Λ_{xy}` (`γ = 3`)
    forces `M = c I₄` (`η M = c η` uniquely) and annihilates every traceless rank-2 tensor
    (`M = 0`). Simultaneously, `Λ_{xy}` drives the minimal spacelike `D₃` vector `(0, 1, 1, 0)`
    along an infinite constant-interval (`s² = 2`) hyperboloid orbit with `4 · 5^m` growth,
    precluding any finite `Λ_{xy}`-closed stencil on `D_{3, 1}`. -/
theorem thm_l42_universal_finite_degree_lorentz_tensor_floor :
    (lvBasisTensor ≠ 0 ∧
      Matrix.trace lvBasisTensor = 0 ∧
      IsOhMixedInvariant lvBasisTensor ∧
      (eta4R * lvBasisTensor)ᵀ = eta4R * lvBasisTensor ∧
      (eta4R * lvBasisTensor) 0 0 + (eta4R * lvBasisTensor) 1 1 = 1) ∧
    (∀ M : Matrix (Fin 4) (Fin 4) ℝ,
      (IsOhMixedInvariant M ∧ Matrix.trace M = 0) ↔ ∃ α : ℝ, M = α • lvBasisTensor) ∧
    (∀ M : Matrix (Fin 4) (Fin 4) ℝ,
      IsOhMixedInvariant M → lambdaXYR * M = M * lambdaXYR →
        (∃ c : ℝ, M = c • (1 : Matrix (Fin 4) (Fin 4) ℝ) ∧ eta4R * M = c • eta4R) ∧
        (Matrix.trace M = 0 → M = 0)) ∧
    ((lambdaXYZᵀ * eta4Z * lambdaXYZ = eta4Z ∧
        lambdaXYZ.det = 1 ∧
        lambdaXYInvR * lambdaXYR = 1 ∧
        (∀ v : Fin 4 → ℤ, isD31Z v ↔ isD31Z (lambdaXYZ *ᵥ v))) ∧
      ((lambdaXYZ - 1) * (lambdaXYZ ^ 2 - (6 : ℤ) • lambdaXYZ + 1) = 0 ∧
        (∀ m : ℕ, 4 * (5 : ℤ) ^ m ≤ (lambdaXYZ ^ (m + 1) *ᵥ seedD3Z) 0) ∧
        (∀ n : ℕ, minkowskiQuadZ (lambdaXYZ ^ n *ᵥ seedD3Z) = 2) ∧
        (∀ S : Finset (Fin 4 → ℤ),
          seedD3Z ∈ S → (∀ v ∈ S, lambdaXYZ *ᵥ v ∈ S) → False))) := by
  exact ⟨lvBasisTensor_props, oh_traceless_iff_span_lvBasisTensor,
    oh_plus_boost_forces_scalar_and_annihilates_traceless, lambdaXYZ_stencil_nogo⟩

/-! ## Section 3: Warped 5D `{3, 3, 3, 4, 3}` Horosphere IR-RG Suppression Dichotomy -/

/-- Exact 1-cell warp factor `λ = φ² = (3 + √5) / 2` defined algebraically for the `{3, 3, 3, 4, 3}`
    radial step. -/
def warpLambda : ℝ :=
  (3 + Real.sqrt 5) / 2

/-- Continuous warped AdS₅ UV-brane overlap density `(2c - 1) / (1 - z^{1 - 2c})` for UV-localized
    modes (`c > 1/2`, `z > 1`). -/
def uvOverlapCont (c z : ℝ) : ℝ :=
  (2 * c - 1) / (1 - z ^ (1 - 2 * c))

/-- Continuous warped AdS₅ UV-brane overlap density `(1 - 2c) / (z^{1 - 2c} - 1)` for IR-localized
    modes (`c < 1/2`, `z > 1`). -/
def irOverlapCont (c z : ℝ) : ℝ :=
  (1 - 2 * c) / (z ^ (1 - 2 * c) - 1)

/-- Discrete `{3, 3, 3, 4, 3}` radial-cell UV-brane overlap fraction `1 / ∑_{k=0}^N (λ^{1 - 2c})^k`. -/
def uvOverlapDisc (c : ℝ) (N : ℕ) : ℝ :=
  1 / (∑ k ∈ Finset.range (N + 1), (warpLambda ^ (1 - 2 * c)) ^ k)

private lemma warpLambda_algebraic_and_scale :
    warpLambda ^ 2 - 3 * warpLambda + 1 = 0 ∧
    (2618 : ℝ) / 1000 < warpLambda ∧
    (10 : ℝ) ^ (17 : ℕ) < warpLambda ^ (41 : ℕ) := by
  have hSq5 : Real.sqrt 5 ^ 2 = 5 := Real.sq_sqrt (by norm_num)
  have hQuad : warpLambda ^ 2 - 3 * warpLambda + 1 = 0 := by
    unfold warpLambda
    nlinarith [hSq5]
  have hSqrtGt : (2236 : ℝ) / 1000 < Real.sqrt 5 := by
    have h1 : ((2236 : ℝ) / 1000) ^ 2 < 5 := by norm_num
    have h2 : Real.sqrt (((2236 : ℝ) / 1000) ^ 2) < Real.sqrt 5 :=
      Real.sqrt_lt_sqrt (by positivity) h1
    rwa [Real.sqrt_sq (by positivity)] at h2
  have hLamGt : (2618 : ℝ) / 1000 < warpLambda := by
    unfold warpLambda
    linarith
  have hPow41 : (10 : ℝ) ^ (17 : ℕ) < warpLambda ^ (41 : ℕ) := by
    have hNum : (10 : ℝ) ^ (17 : ℕ) < ((2618 : ℝ) / 1000) ^ (41 : ℕ) := by norm_num
    have hMono : ((2618 : ℝ) / 1000) ^ (41 : ℕ) < warpLambda ^ (41 : ℕ) :=
      pow_lt_pow_left₀ hLamGt (by positivity) (by decide)
    linarith
  exact ⟨hQuad, hLamGt, hPow41⟩

private lemma warped_ir_rg_suppression_below_crab
    (dcUv γ : ℝ) (N : ℕ)
    (hUv : |dcUv| ≤ (1 : ℝ) / 100)
    (hGam : (15 : ℝ) / 17 ≤ γ)
    (hN : 41 ≤ N) :
    |dcUv| * (warpLambda ^ N) ^ (-γ) < (10 : ℝ) ^ (-16 : ℤ) ∧
    |dcUv| * (warpLambda ^ N) ^ (-γ) < (10 : ℝ) ^ (-15 : ℤ) := by
  have hLamGt : (1 : ℝ) < warpLambda := by
    have := warpLambda_algebraic_and_scale.2.1
    linarith
  have hLam41 : (10 : ℝ) ^ (17 : ℕ) < warpLambda ^ (41 : ℕ) :=
    warpLambda_algebraic_and_scale.2.2
  have hLamN : (10 : ℝ) ^ (17 : ℕ) < warpLambda ^ N := by
    have hMono : warpLambda ^ (41 : ℕ) ≤ warpLambda ^ N :=
      pow_le_pow_right₀ hLamGt.le hN
    linarith
  have hLamNPos : 0 < warpLambda ^ N := by positivity
  have hLamNGt1 : (1 : ℝ) < warpLambda ^ N := by
    have hTen : (1 : ℝ) < (10 : ℝ) ^ (17 : ℕ) := by norm_num
    linarith
  have hStep1 : ((10 : ℝ) ^ (17 : ℕ)) ^ ((15 : ℝ) / 17) < (warpLambda ^ N) ^ ((15 : ℝ) / 17) :=
    Real.rpow_lt_rpow (by positivity) hLamN (by norm_num)
  have hStep2 : (warpLambda ^ N) ^ ((15 : ℝ) / 17) ≤ (warpLambda ^ N) ^ γ :=
    Real.rpow_le_rpow_of_exponent_le hLamNGt1.le hGam
  have hExact15 : ((10 : ℝ) ^ (17 : ℕ)) ^ ((15 : ℝ) / 17) = (10 : ℝ) ^ (15 : ℕ) := by
    rw [← Real.rpow_natCast (10 : ℝ) 17, ← Real.rpow_mul (by positivity)]
    have hExp : ((17 : ℕ) : ℝ) * ((15 : ℝ) / 17) = ((15 : ℕ) : ℝ) := by norm_num
    rw [hExp, Real.rpow_natCast]
  have hPowGt : (10 : ℝ) ^ (15 : ℕ) < (warpLambda ^ N) ^ γ := by linarith
  have hNegEq : (warpLambda ^ N) ^ (-γ) = ((warpLambda ^ N) ^ γ)⁻¹ :=
    Real.rpow_neg hLamNPos.le γ
  have hInvLt : (warpLambda ^ N) ^ (-γ) < ((10 : ℝ) ^ (15 : ℕ))⁻¹ := by
    rw [hNegEq]
    exact inv_strictAnti₀ (by positivity) hPowGt
  have hNonneg : 0 ≤ (warpLambda ^ N) ^ (-γ) := Real.rpow_nonneg hLamNPos.le (-γ)
  have hMul1 : |dcUv| * (warpLambda ^ N) ^ (-γ) ≤ ((1 : ℝ) / 100) * (warpLambda ^ N) ^ (-γ) :=
    mul_le_mul_of_nonneg_right hUv hNonneg
  have hMul2 : ((1 : ℝ) / 100) * (warpLambda ^ N) ^ (-γ) < ((1 : ℝ) / 100) * ((10 : ℝ) ^ (15 : ℕ))⁻¹ :=
    mul_lt_mul_of_pos_left hInvLt (by norm_num)
  have h16 : ((1 : ℝ) / 100) * ((10 : ℝ) ^ (15 : ℕ))⁻¹ < (10 : ℝ) ^ (-16 : ℤ) := by norm_num
  have h15 : (10 : ℝ) ^ (-16 : ℤ) < (10 : ℝ) ^ (-15 : ℤ) := by norm_num
  have hLt16 : |dcUv| * (warpLambda ^ N) ^ (-γ) < (10 : ℝ) ^ (-16 : ℤ) :=
    lt_of_le_of_lt hMul1 (lt_trans hMul2 h16)
  exact ⟨hLt16, lt_trans hLt16 h15⟩

private lemma uv_localized_overlap_floor_cont_and_disc :
    (∀ c z : ℝ, (1 : ℝ) / 2 < c → 1 < z → 2 * c - 1 < uvOverlapCont c z) ∧
    (∀ c : ℝ, ∀ N : ℕ, (1 : ℝ) / 2 < c →
      0 < 1 - warpLambda ^ (1 - 2 * c) ∧ 1 - warpLambda ^ (1 - 2 * c) < uvOverlapDisc c N) := by
  constructor
  · intro c z hc hz
    unfold uvOverlapCont
    have hExpNeg : 1 - 2 * c < 0 := by linarith
    have hRpowPos : 0 < z ^ (1 - 2 * c) := Real.rpow_pos_of_pos (by linarith) _
    have hRpowLt1 : z ^ (1 - 2 * c) < 1 := Real.rpow_lt_one_of_one_lt_of_neg hz hExpNeg
    have hDenPos : 0 < 1 - z ^ (1 - 2 * c) := by linarith
    rw [lt_div_iff₀ hDenPos]
    nlinarith
  · intro c N hc
    unfold uvOverlapDisc
    have hLamGt1 : (1 : ℝ) < warpLambda := by
      have := warpLambda_algebraic_and_scale.2.1; linarith
    have hExpNeg : 1 - 2 * c < 0 := by linarith
    let r : ℝ := warpLambda ^ (1 - 2 * c)
    have hrPos : 0 < r := Real.rpow_pos_of_pos (by linarith) _
    have hrLt1 : r < 1 := Real.rpow_lt_one_of_one_lt_of_neg hLamGt1 hExpNeg
    have hOneSubPos : 0 < 1 - r := by linarith
    have hGeomMul : (1 - r) * (∑ k ∈ Finset.range (N + 1), r ^ k) = 1 - r ^ (N + 1) := by
      induction N with
      | zero => simp
      | succ m ih =>
        rw [Finset.sum_range_succ, mul_add, ih]
        ring
    have hGeom : ∑ k ∈ Finset.range (N + 1), r ^ k = (1 - r ^ (N + 1)) / (1 - r) := by
      rw [eq_div_iff (ne_of_gt hOneSubPos), mul_comm]
      exact hGeomMul
    have hrPowPos : 0 < r ^ (N + 1) := pow_pos hrPos (N + 1)
    have hrPowLt1 : r ^ (N + 1) < 1 := pow_lt_one₀ hrPos.le hrLt1 (Nat.succ_ne_zero N)
    have hNumPos : 0 < 1 - r ^ (N + 1) := by linarith
    have hSumPos : 0 < ∑ k ∈ Finset.range (N + 1), r ^ k := by
      rw [hGeom]
      exact div_pos hNumPos hOneSubPos
    refine ⟨hOneSubPos, ?_⟩
    change 1 - r < 1 / ∑ k ∈ Finset.range (N + 1), r ^ k
    rw [lt_div_iff₀ hSumPos, hGeom]
    have hProd : (1 - r) * ((1 - r ^ (N + 1)) / (1 - r)) = 1 - r ^ (N + 1) := by
      field_simp [ne_of_gt hOneSubPos]
    rw [hProd]
    linarith

private lemma ir_localized_overlap_exponential_suppression :
    (∀ c : ℝ, ∀ N : ℕ, c < (1 : ℝ) / 2 →
      0 < uvOverlapDisc c N ∧ uvOverlapDisc c N ≤ warpLambda ^ (-(N : ℝ) * (1 - 2 * c))) ∧
    (∀ c z : ℝ, c < (1 : ℝ) / 2 → 1 < z → 2 ≤ z ^ (1 - 2 * c) →
      0 < irOverlapCont c z ∧ irOverlapCont c z ≤ 2 * (1 - 2 * c) * z ^ (-(1 - 2 * c))) := by
  constructor
  · intro c N hc
    unfold uvOverlapDisc
    have hLamGt1 : (1 : ℝ) < warpLambda := by
      have := warpLambda_algebraic_and_scale.2.1; linarith
    have hLamPos : 0 < warpLambda := by linarith
    let r : ℝ := warpLambda ^ (1 - 2 * c)
    have hrPos : 0 < r := Real.rpow_pos_of_pos hLamPos _
    have hTermLe : r ^ N ≤ ∑ k ∈ Finset.range (N + 1), r ^ k := by
      have hMem : N ∈ Finset.range (N + 1) := Finset.mem_range.mpr (Nat.lt_succ_self N)
      exact Finset.single_le_sum (fun k _ => pow_nonneg hrPos.le k) hMem
    have hrNPos : 0 < r ^ N := pow_pos hrPos N
    have hSumPos : 0 < ∑ k ∈ Finset.range (N + 1), r ^ k := lt_of_lt_of_le hrNPos hTermLe
    have hEqPow : (r ^ N)⁻¹ = warpLambda ^ (-(N : ℝ) * (1 - 2 * c)) := by
      dsimp only [r]
      rw [← Real.rpow_natCast (warpLambda ^ (1 - 2 * c)) N,
        ← Real.rpow_mul hLamPos.le, ← Real.rpow_neg hLamPos.le]
      congr 1
      ring
    refine ⟨div_pos one_pos hSumPos, ?_⟩
    rw [one_div, ← hEqPow]
    exact inv_anti₀ hrNPos hTermLe
  · intro c z hc hz hGe2
    unfold irOverlapCont
    have hEpsPos : 0 < 1 - 2 * c := by linarith
    have hzPos : 0 < z := by linarith
    have hDenPos : 0 < z ^ (1 - 2 * c) - 1 := by linarith
    refine ⟨div_pos hEpsPos hDenPos, ?_⟩
    have hNeg : z ^ (-(1 - 2 * c)) = (z ^ (1 - 2 * c))⁻¹ := Real.rpow_neg hzPos.le _
    rw [hNeg, div_le_iff₀ hDenPos]
    have hHalf : z ^ (1 - 2 * c) ≤ 2 * (z ^ (1 - 2 * c) - 1) := by linarith
    have hZPos : 0 < z ^ (1 - 2 * c) := by linarith
    have hCancel : (z ^ (1 - 2 * c))⁻¹ * (z ^ (1 - 2 * c)) = 1 := inv_mul_cancel₀ (ne_of_gt hZPos)
    have hStep : (1 - 2 * c) ≤ (1 - 2 * c) * (2 * (z ^ (1 - 2 * c))⁻¹ * (z ^ (1 - 2 * c) - 1)) := by
      have h1 : 1 ≤ 2 * (z ^ (1 - 2 * c))⁻¹ * (z ^ (1 - 2 * c) - 1) := by
        have hM := mul_le_mul_of_nonneg_left hHalf (inv_nonneg.mpr hZPos.le)
        have hL : (z ^ (1 - 2 * c))⁻¹ * z ^ (1 - 2 * c) = 1 := hCancel
        linarith
      nlinarith
    linarith

/-- **Headline Theorem 3 (Warped 5D `{3, 3, 3, 4, 3}` Horosphere IR-RG Suppression Dichotomy):**
    With the exact golden-ratio cell warp factor `λ = φ² = (3 + √5) / 2` (`λ² - 3λ + 1 = 0`,
    `2.618 < λ`, `10¹⁷ < λ⁴¹`), any UV Lorentz-violating splitting `|δc_UV| ≤ 10⁻²` with anomalous
    dimension `γ_LV ≥ 15/17` over `N ≥ 41` discrete `{3, 3, 3, 4, 3}` radial cells is suppressed
    strictly below `10⁻¹⁶ < 10⁻¹⁵` (Crab Nebula bound). Conversely, UV-localized bulk modes
    (`c > 1/2`) retain a strict `O(1)` overlap floor (`uvOverlapCont c z > 2c - 1` and
    `uvOverlapDisc c N > 1 - λ^{1 - 2c} > 0`) independent of warp depth `N`, while IR-localized
    modes (`c < 1/2`) decay exponentially (`uvOverlapDisc c N ≤ λ^{-N(1 - 2c)}` and
    `irOverlapCont c z ≤ 2 (1 - 2c) z^{-(1 - 2c)}`). -/
theorem thm_l42_warped_ir_lorentz_suppression_dichotomy :
    (warpLambda ^ 2 - 3 * warpLambda + 1 = 0 ∧
      (2618 : ℝ) / 1000 < warpLambda ∧
      (10 : ℝ) ^ (17 : ℕ) < warpLambda ^ (41 : ℕ)) ∧
    (∀ (dcUv γ : ℝ) (N : ℕ),
      |dcUv| ≤ (1 : ℝ) / 100 → (15 : ℝ) / 17 ≤ γ → 41 ≤ N →
        |dcUv| * (warpLambda ^ N) ^ (-γ) < (10 : ℝ) ^ (-16 : ℤ) ∧
        |dcUv| * (warpLambda ^ N) ^ (-γ) < (10 : ℝ) ^ (-15 : ℤ)) ∧
    ((∀ c z : ℝ, (1 : ℝ) / 2 < c → 1 < z → 2 * c - 1 < uvOverlapCont c z) ∧
      (∀ c : ℝ, ∀ N : ℕ, (1 : ℝ) / 2 < c →
        0 < 1 - warpLambda ^ (1 - 2 * c) ∧ 1 - warpLambda ^ (1 - 2 * c) < uvOverlapDisc c N)) ∧
    ((∀ c : ℝ, ∀ N : ℕ, c < (1 : ℝ) / 2 →
        0 < uvOverlapDisc c N ∧ uvOverlapDisc c N ≤ warpLambda ^ (-(N : ℝ) * (1 - 2 * c))) ∧
      (∀ c z : ℝ, c < (1 : ℝ) / 2 → 1 < z → 2 ≤ z ^ (1 - 2 * c) →
        0 < irOverlapCont c z ∧ irOverlapCont c z ≤ 2 * (1 - 2 * c) * z ^ (-(1 - 2 * c)))) := by
  exact ⟨warpLambda_algebraic_and_scale, warped_ir_rg_suppression_below_crab,
    uv_localized_overlap_floor_cont_and_disc, ir_localized_overlap_exponential_suppression⟩

end L42UnifiedCausalDynamicsAndLorentzBoundary
end Vibe
