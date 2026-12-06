module

public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.Rat.Defs
public import Mathlib.Data.ZMod.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.Rule
public import Vibe.StandardModelMathlib

import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Algebra.Order.Field.Rat
import Mathlib.LinearAlgebra.FiniteDimensional.Basic
import Mathlib.LinearAlgebra.Matrix.ToLin
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Canonical UV Rule, OS Reflection Positivity, Wick/Lorentz Bridge & `B-41` Cusp Leak

Scope: Exact GF(3)^2 edge-dual Gauss closure, finite-block Osterwalder-Schrader reflection positivity, unified M_pair bare and zero-veto limits, W(F_4) dim-4 LV cancellation, and B-41 cusp leak algebra.
Does not prove: Non-perturbative Lorentz invariance under a fixed discrete time beat or continuum interacting Yang-Mills existence.

Lean 4.35.0 + Mathlib formalization for Foundations Phase 1 Track 1A (`WP-1`, Gate `U3`, `B-41`),
building directly on `Vibe.Rule` (`Ninth`, `Eis`, `Mat2Eis`, `halfCoin2`, `coin2`, `mpair12`,
`thm2_halfCoin_sq_eq_coin`, `thm4_mpair12_*`) and `Vibe.StandardModelMathlib` (`ℂ`, `ℝ`, `ℚ`,
`ZMod`, `Matrix`).

Headline theorems (`0 sorry`, `0 axiom`, `0 native_decide`, `0 open Classical`, `#print axioms` clean):
1. `thm_uv_gf3_edge_dual_bijection_and_gauss`: Exact `GF(3)^2` edge-dual bijection
   `(τ_L, τ_R) ↦ (A_e, σ_e) = (τ_L - τ_R, τ_L + τ_R)` with inverse `(A_e, σ_e) ↦ (2*(σ_e + A_e), 2*(σ_e - A_e))`
   over `ZMod 3`, lifted to the 729-state single isolated oriented `D_4` triangle (`|E| = |V| = 3`,
   `6` facing slot tones). Explicitly separates the connection/magnetic representation `A_e` (where
   pairwise-commuting vertex gauge shifts `A_e ↦ A_e + α_u - α_v` leave the magnetic holonomy
   `Φ(A) = A_0 + A_1 + A_2` invariant, with `Φ = 0 ↔ ∑ τ_L = ∑ τ_R`) from the canonically dual
   electric representation `E_e` (where uniform closed-loop plaquette electric shifts `E_e ↦ E_e + δ`
   leave the vertex Gauss-law charges `G_v(E, q) = E_v - E_{v-1} - q_v` invariant).
2. `thm_uv_os_reflection_positivity_gram_and_semigroup`: Universal Osterwalder-Schrader reflection
   positivity and all-power semigroup positivity (`∀ m : ℕ`, `(T^m)ᵀ = T^m` and `vᵀ T^m v ≥ 0`)
   for `T = Bᵀ * B` over `Matrix (Fin n) (Fin n) ℚ`; concrete instantiation on the canonical `3 × 3`
   `D_4` `Z_3` positive transfer block (`λ_0 = 16 > λ_1 = 1 > 0`, strict positive definiteness,
   trace `18`, det `16`); and unconditional Wick / Cayley-Padé unitary compatibility over `ℂ`
   for EVERY Hermitian `H` (`Hᴴ = H`) and real `t : ℝ`: proves `Apᴴ * Ap = 1 + t² H²`, proves
   unconditional invertibility `IsUnit (1 + (t·i) H)` (from `ker(1 + (t·i) H) = 0`), and constructs
   `invA` with `invA * Ap = Ap * invA = 1` and exact unitarity `Uᴴ U = U Uᴴ = 1` for `U = Am * invA`.
3. `thm_uv_canonical_limit_bare_and_zeroveto`: Exact unified 12-line pair-mixing operator
   `M_pair^{canon}(S)` over `UVNinth6 = ℤ[ζ_9][1/6]` via `W(F_4)^+`-stabilizer orbits (order `576`
   within `|W(F_4)| = 1,152`): proves `W(F_4)^+` transitivity on all `12` antipodal `D_4` lines
   and entry-for-entry reduction to bare `U`'s `12 × 12` `M_pair(ζ_18)` (`Vibe.Rule.mpair12`) at
   `S = ∅` (`k = 2`), and proves the exact `11 = 3 + 8` `Stab_{W(F_4)^+}(l_0)` orbit split at
   `S = {l_0}` (`k = 3`, both `3 ∣ 288` and `8 ∣ 288` 3-smooth) with exact `11 × 11` unitarity
   (`Mᴴ M = M Mᴴ = 1`), palindromic symmetry (`Mᵀ = M`), and active off-diagonal pair hopping.
4. `thm_u3_euclidean_wf4_kills_dim4_lv_tensor`: Certifies faithfulness (`Function.Injective uvWF4MatQ`
   across all `1,152` elements), orthogonality, exact matrix determinant `(uvWF4MatQ g).det = uvWF4Det g`,
   and exact `D_4`-root closure (`uvWF4MatQ g *ᵥ uvD4RootQ a = uvD4RootQ b`) of `uvWF4MatQ`; proves over
   `ℚ` that ANY `W(F_4)`-invariant (in fact even `W(D_4)^+`-invariant) symmetric traceless `4 × 4`
   rank-2 tensor `T` vanishes identically (`T = 0`), AND proves the exact 1,152-element `W(F_4)`
   Reynolds orbit-average identity `uvWF4Avg T = (T.trace / 4) • 1` (vanishing for every traceless `T`).
5. `thm_u3_discrete_beat_foliation_allows_dim4_cp_tensor`: Sharp Gate `U3` structural no-go theorem:
   constructs the full 48-element spatial octahedral stabilizer `O_h = W(B_3) = Stab_{W(F_4)}(e_0)`,
   proves explicit subgroup membership `∀ p s, ∃ g : UVWF4Elem, uvWF4MatQ g = uvOhMat p s`, proves
   that the nonzero traceless Collins-Perez tensor `T_CP = diag(3, -1, -1, -1)` is 100% `O_h`-invariant
   and spans the EXACT 1-dimensional `O_h`-invariant symmetric traceless space (while violating
   `W(F_4)` under the `0 ↔ 1` space-time reflection), and generalizes to arbitrary fixed staircase
   normals `n` (including `(1,1,0,0)` and `(1,1,1,1)`), yielding the sharp `dim = 0` (4D Euclidean
   `W(F_4)`) vs `dim = 1` (fixed-foliation `3+1D` discrete-beat QCA) dichotomy.
6. `thm_u3_b41_cusp_screen_leak_exact`: Exact `B-41` bare-`U` cusp dispersion & `1/32` screen-leak
   certificate over `ℚ`, `ℝ`, and `ℤ[ω]`, certifying exact `D`/`C`/`C^2` transmission/reflection
   weights (`3/4` vs `1/4`, `1/16, 3/16, 3/4` 2-step geodesic distribution), exact real 1D Bloch
   velocity-squared bound `v(k)^2 = ((1/2) sin k)^2 / (1 - ((1/2) cos k)^2) = (sin k)^2 / (4 - (cos k)^2) ≤ 1/4`
   for `cos E(k) = (1/2) cos k` (attaining `v_max^2 = 1/4` iff `cos k = 0`, witnessed at `k = π/2`),
   exact `6 + 12 + 6 = 24` `{4,3,4}` cusp facet height split (`v_cusp = (1,1,1,1,2)` null ray in
   `O^+(4,1)`), and the exact rational weight sum `18 × (1/24) × (2/48) = 18/576 = 1/32` vs
   along-layer `6/576 = 1/96` (`ratio = 3`, total `1/24`) from the 24-cell `{4,3,4}` height split
   and singlet/partner weights (`1/24`, `‖r_b‖^2/48`), paired with the explicit `192 × 192` `Cl(4)`
   projector construction `Q_S, Q_D` in `test/verify/canonical-uv-rule-and-lorentz-bridge.ts`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe

open Matrix

/-! ## Section 1: Exact `GF(3)^2` Edge-Dual Bijection & Single-Triangle `Z_3` Gauge/Electric Algebra -/

/-- Single-edge `GF(3)^2` forward bijection `(τ_L, τ_R) ↦ (A_e, σ_e) = (τ_L - τ_R, τ_L + τ_R)`
    over `ZMod 3`. On a single isolated `D_4` triangle (`|E| = |V| = 3`), the same `GF(3)^2` linear
    change of variables applies either in the link-connection representation `(A_e, σ_e)` or in the
    canonically conjugate (Fourier-dual) electric-flux representation `(E_e, q_e)`. -/
def uvEdgeDualFwd (p : ZMod 3 × ZMod 3) : ZMod 3 × ZMod 3 :=
  (p.1 - p.2, p.1 + p.2)

/-- Single-edge `GF(3)^2` inverse map `(A_e, σ_e) ↦ (2*(σ_e + A_e), 2*(σ_e - A_e)) = (-(σ_e + A_e), -(σ_e - A_e))`
    over `ZMod 3` (using `2⁻¹ = 2 = -1` in `GF(3)`). -/
def uvEdgeDualInv (q : ZMod 3 × ZMod 3) : ZMod 3 × ZMod 3 :=
  (2 * (q.2 + q.1), 2 * (q.2 - q.1))

/-- 729-state single isolated oriented `D_4` triangle (`|E| = |V| = 3`, `6` facing slot tones)
    forward edge-dual map `(τ_L, τ_R) ↦ (A_e, σ_e)` (equivalently `(E_e, q_e)` in the dual
    electric basis). -/
def uvTriFwd (τ : Fin 3 → ZMod 3 × ZMod 3) : (Fin 3 → ZMod 3) × (Fin 3 → ZMod 3) :=
  (fun e => (uvEdgeDualFwd (τ e)).1, fun e => (uvEdgeDualFwd (τ e)).2)

/-- 729-state single isolated oriented `D_4` triangle inverse edge-dual map recovering all 6 facing
    slot tones. -/
def uvTriInv (as : (Fin 3 → ZMod 3) × (Fin 3 → ZMod 3)) : Fin 3 → ZMod 3 × ZMod 3 :=
  fun e => uvEdgeDualInv (as.1 e, as.2 e)

/-- Oriented single-triangle magnetic holonomy `Φ(A) = A_0 + A_1 + A_2 ∈ ZMod 3` in the link
    connection representation `A : Fin 3 → ZMod 3`. -/
def uvTriHolonomy (A : Fin 3 → ZMod 3) : ZMod 3 :=
  A 0 + A 1 + A 2

/-- Vertex `Z_3` gauge transformation `A_e ↦ A_e + α_u - α_v` at vertex `v ∈ Fin 3` on the 3 oriented
    triangle edges `e_0=(0→1), e_1=(1→2), e_2=(2→0)`: shifts outgoing edge `e_v` by `+α` and
    incoming edge `e_{(v+2)%3}` by `-α`, leaving the magnetic holonomy `Φ(A)` invariant. -/
def uvVertexGaugeShift (v : Fin 3) (α : ZMod 3) (A : Fin 3 → ZMod 3) : Fin 3 → ZMod 3 :=
  match v.val with
  | 0 => ![A 0 + α, A 1, A 2 - α]
  | 1 => ![A 0 - α, A 1 + α, A 2]
  | _ => ![A 0, A 1 - α, A 2 + α]

/-- Dual electric-representation vertex `Z_3` Gauss-law defect `G_v(E, q) = E_v - E_{(v+2)%3} - q_v`
    at vertex `v ∈ Fin 3` on the single isolated triangle (`|E| = |V| = 3`). -/
def uvGaussCharge (E q : Fin 3 → ZMod 3) : Fin 3 → ZMod 3
  | ⟨0, _⟩ => E 0 - E 2 - q 0
  | ⟨1, _⟩ => E 1 - E 0 - q 1
  | ⟨2, _⟩ => E 2 - E 1 - q 2

/-- Dual electric-representation closed-loop plaquette electric shift `E_e ↦ E_e + δ` on all 3 edges
    of the isolated triangle (generated by the magnetic plaquette operator), leaving every vertex
    Gauss charge `G_v(E, q)` invariant. -/
def uvPlaquetteElectricShift (δ : ZMod 3) (E : Fin 3 → ZMod 3) : Fin 3 → ZMod 3 :=
  fun e => E e + δ

/-- Headline 1: Exact `GF(3)^2` Edge-Dual Bijection & Single-Triangle (`|E| = |V| = 3`) `Z_3`
    Gauge-Connection vs Dual-Electric Algebra Theorem.
    Scope note: certifies the exact bijection and both dual representations (`A_e` connection with
    vertex gauge shifts preserving magnetic holonomy `Φ(A) = A_0 + A_1 + A_2`, and dual electric
    flux `E_e` with plaquette electric shifts `E_e ↦ E_e + δ` preserving vertex Gauss charges
    `G_v(E, q) = E_v - E_{v-1} - q_v`) on the single isolated `D_4` triangle (`|E| = |V| = 3`,
    `3^6 = 729` states); on a multi-plaquette lattice `|E| ≠ |V|` and `A_e, E_e` are canonically
    conjugate (Fourier-dual) variables rather than identical coordinates. -/
theorem thm_uv_gf3_edge_dual_bijection_and_gauss :
    (∀ p : ZMod 3 × ZMod 3, uvEdgeDualInv (uvEdgeDualFwd p) = p) ∧
    (∀ q : ZMod 3 × ZMod 3, uvEdgeDualFwd (uvEdgeDualInv q) = q) ∧
    Function.Bijective uvEdgeDualFwd ∧
    (∀ q : ZMod 3 × ZMod 3, uvEdgeDualInv q = (-(q.2 + q.1), -(q.2 - q.1))) ∧
    (∀ τ : Fin 3 → ZMod 3 × ZMod 3, uvTriInv (uvTriFwd τ) = τ) ∧
    (∀ as : (Fin 3 → ZMod 3) × (Fin 3 → ZMod 3), uvTriFwd (uvTriInv as) = as) ∧
    Function.Bijective uvTriFwd ∧
    (3 ^ 6 = 729) ∧
    (∀ (u v : Fin 3) (α β : ZMod 3) (A : Fin 3 → ZMod 3),
      uvVertexGaugeShift u α (uvVertexGaugeShift v β A) =
        uvVertexGaugeShift v β (uvVertexGaugeShift u α A)) ∧
    (∀ (v : Fin 3) (α β : ZMod 3) (A : Fin 3 → ZMod 3),
      uvVertexGaugeShift v α (uvVertexGaugeShift v β A) = uvVertexGaugeShift v (α + β) A) ∧
    (∀ (v : Fin 3) (α : ZMod 3) (A : Fin 3 → ZMod 3),
      uvTriHolonomy (uvVertexGaugeShift v α A) = uvTriHolonomy A) ∧
    (∀ τ : Fin 3 → ZMod 3 × ZMod 3,
      uvTriHolonomy (uvTriFwd τ).1 = 0 ↔
        (τ 0).1 + (τ 1).1 + (τ 2).1 = (τ 0).2 + (τ 1).2 + (τ 2).2) ∧
    (∀ (E q : Fin 3 → ZMod 3) (δ : ZMod 3) (v : Fin 3),
      uvGaussCharge (uvPlaquetteElectricShift δ E) q v = uvGaussCharge E q v) ∧
    (∀ E q : Fin 3 → ZMod 3,
      (∑ v : Fin 3, uvGaussCharge E q v) = -(q 0 + q 1 + q 2)) := by
  have hInvFwd : ∀ p : ZMod 3 × ZMod 3, uvEdgeDualInv (uvEdgeDualFwd p) = p := by decide
  have hFwdInv : ∀ q : ZMod 3 × ZMod 3, uvEdgeDualFwd (uvEdgeDualInv q) = q := by decide
  have hNegForm : ∀ q : ZMod 3 × ZMod 3, uvEdgeDualInv q = (-(q.2 + q.1), -(q.2 - q.1)) := by decide
  have hEdgeBij : Function.Bijective uvEdgeDualFwd :=
    Function.bijective_iff_has_inverse.mpr ⟨uvEdgeDualInv, hInvFwd, hFwdInv⟩
  have hTriInvFwd : ∀ τ : Fin 3 → ZMod 3 × ZMod 3, uvTriInv (uvTriFwd τ) = τ := by
    intro τ; funext e; exact hInvFwd (τ e)
  have hTriFwdInv : ∀ as : (Fin 3 → ZMod 3) × (Fin 3 → ZMod 3), uvTriFwd (uvTriInv as) = as := by
    rintro ⟨A, S⟩
    apply Prod.ext <;> funext e
    · exact congrArg Prod.fst (hFwdInv (A e, S e))
    · exact congrArg Prod.snd (hFwdInv (A e, S e))
  have hTriBij : Function.Bijective uvTriFwd :=
    Function.bijective_iff_has_inverse.mpr ⟨uvTriInv, hTriInvFwd, hTriFwdInv⟩
  have hComm : ∀ (u v : Fin 3) (α β : ZMod 3) (A : Fin 3 → ZMod 3),
      uvVertexGaugeShift u α (uvVertexGaugeShift v β A) =
        uvVertexGaugeShift v β (uvVertexGaugeShift u α A) := by
    intro u v α β A; funext e
    fin_cases u <;> fin_cases v <;> fin_cases e <;> simp [uvVertexGaugeShift] <;> ring
  have hAdd : ∀ (v : Fin 3) (α β : ZMod 3) (A : Fin 3 → ZMod 3),
      uvVertexGaugeShift v α (uvVertexGaugeShift v β A) = uvVertexGaugeShift v (α + β) A := by
    intro v α β A; funext e
    fin_cases v <;> fin_cases e <;> simp [uvVertexGaugeShift] <;> ring
  have hHolInv : ∀ (v : Fin 3) (α : ZMod 3) (A : Fin 3 → ZMod 3),
      uvTriHolonomy (uvVertexGaugeShift v α A) = uvTriHolonomy A := by
    intro v α A
    fin_cases v <;> simp [uvTriHolonomy, uvVertexGaugeShift] <;> ring
  have hHolIff : ∀ τ : Fin 3 → ZMod 3 × ZMod 3,
      uvTriHolonomy (uvTriFwd τ).1 = 0 ↔
        (τ 0).1 + (τ 1).1 + (τ 2).1 = (τ 0).2 + (τ 1).2 + (τ 2).2 := by
    intro τ
    have hDiff : uvTriHolonomy (uvTriFwd τ).1 =
        ((τ 0).1 + (τ 1).1 + (τ 2).1) - ((τ 0).2 + (τ 1).2 + (τ 2).2) := by
      simp only [uvTriHolonomy, uvTriFwd, uvEdgeDualFwd]; ring
    rw [hDiff, sub_eq_zero]
  have hPlaqGauss : ∀ (E q : Fin 3 → ZMod 3) (δ : ZMod 3) (v : Fin 3),
      uvGaussCharge (uvPlaquetteElectricShift δ E) q v = uvGaussCharge E q v := by
    intro E q δ v
    fin_cases v <;> simp [uvGaussCharge, uvPlaquetteElectricShift]
  have hGaussSum : ∀ E q : Fin 3 → ZMod 3,
      (∑ v : Fin 3, uvGaussCharge E q v) = -(q 0 + q 1 + q 2) := by
    intro E q
    rw [Fin.sum_univ_three]
    change (E 0 - E 2 - q 0) + (E 1 - E 0 - q 1) + (E 2 - E 1 - q 2) = -(q 0 + q 1 + q 2)
    ring
  exact ⟨hInvFwd, hFwdInv, hEdgeBij, hNegForm, hTriInvFwd, hTriFwdInv, hTriBij, by decide,
    hComm, hAdd, hHolInv, hHolIff, hPlaqGauss, hGaussSum⟩


/-! ## Section 2: Finite-Block OS Reflection Positivity, Semigroup Positivity & Cayley-Padé Wick Bridge -/

/-- Canonical `3 × 3` `D_4` half-space `Z_3` transfer factor `B = I + J`, yielding the reflection-
    positive transfer operator `T = Bᵀ B = I + 5 J` with exact spectrum `{16, 1, 1}` (`λ_0 > λ_1 > 0`). -/
def uvD4HalfB : Matrix (Fin 3) (Fin 3) ℚ :=
  !![2, 1, 1;
     1, 2, 1;
     1, 1, 2]

/-- Canonical reflection-positive `D_4` transfer matrix `T = Bᵀ B`. -/
def uvD4TransferT : Matrix (Fin 3) (Fin 3) ℚ :=
  uvD4HalfBᵀ * uvD4HalfB

/-- Vacuum eigenmode `v_0 = (1, 1, 1)` of `uvD4TransferT` (`λ_0 = 16`). -/
def uvD4VacMode : Fin 3 → ℚ := ![1, 1, 1]

/-- First charged excited eigenmode `v_1 = (1, -1, 0)` of `uvD4TransferT` (`λ_1 = 1`). -/
def uvD4ExcMode1 : Fin 3 → ℚ := ![1, -1, 0]

/-- Second charged excited eigenmode `v_2 = (1, 1, -2)` of `uvD4TransferT` (`λ_2 = 1`). -/
def uvD4ExcMode2 : Fin 3 → ℚ := ![1, 1, -2]

private theorem uv_gram_quad_eq_sum_sq {n : ℕ} (B : Matrix (Fin n) (Fin n) ℚ) (v : Fin n → ℚ) :
    dotProduct v ((Bᵀ * B).mulVec v) = ∑ k : Fin n, (B.mulVec v k) ^ 2 := by
  rw [← Matrix.mulVec_mulVec, Matrix.dotProduct_mulVec, Matrix.vecMul_transpose]
  simp only [dotProduct, sq]

private theorem uv_symm_pow_transpose {n : ℕ} (T : Matrix (Fin n) (Fin n) ℚ)
    (hT : Tᵀ = T) : ∀ m : ℕ, (T ^ m)ᵀ = T ^ m := by
  intro m
  induction m with
  | zero => simp [Matrix.transpose_one]
  | succ k ih =>
    rw [pow_succ, Matrix.transpose_mul, hT, ih, ← pow_succ, pow_succ']

private theorem uv_gram_pow_psd {n : ℕ} (B : Matrix (Fin n) (Fin n) ℚ) (m : ℕ) (v : Fin n → ℚ) :
    0 ≤ dotProduct v (((Bᵀ * B) ^ m).mulVec v) := by
  let T := Bᵀ * B
  have hTsym : Tᵀ = T := by simp only [T, Matrix.transpose_mul, Matrix.transpose_transpose]
  rcases Nat.even_or_odd m with ⟨k, rfl⟩ | ⟨k, rfl⟩
  · have hEq : T ^ (k + k) = (T ^ k)ᵀ * T ^ k := by
      rw [uv_symm_pow_transpose T hTsym k, ← pow_add]
    change 0 ≤ dotProduct v ((T ^ (k + k)).mulVec v)
    rw [hEq, uv_gram_quad_eq_sum_sq]
    exact Finset.sum_nonneg fun i _ => sq_nonneg _
  · have hEq : T ^ (2 * k + 1) = (B * T ^ k)ᵀ * (B * T ^ k) := by
      rw [Matrix.transpose_mul, uv_symm_pow_transpose T hTsym k, Matrix.mul_assoc,
        ← Matrix.mul_assoc Bᵀ B, show Bᵀ * B = T from rfl, ← Matrix.mul_assoc, ← pow_succ,
        ← pow_add]
      congr 1; omega
    change 0 ≤ dotProduct v ((T ^ (2 * k + 1)).mulVec v)
    rw [hEq, uv_gram_quad_eq_sum_sq]
    exact Finset.sum_nonneg fun i _ => sq_nonneg _

/-- Headline 2: Finite-Block Osterwalder-Schrader Reflection Positivity, Semigroup Positivity &
    Unconditional Wick / Cayley-Padé Invertibility and Unitarity Theorem. -/
theorem thm_uv_os_reflection_positivity_gram_and_semigroup :
    (∀ (n : ℕ) (B : Matrix (Fin n) (Fin n) ℚ),
      (Bᵀ * B)ᵀ = Bᵀ * B ∧
      (∀ v : Fin n → ℚ,
        dotProduct v ((Bᵀ * B).mulVec v) = ∑ k : Fin n, (B.mulVec v k) ^ 2 ∧
        0 ≤ dotProduct v ((Bᵀ * B).mulVec v)) ∧
      (∀ m : ℕ, ((Bᵀ * B) ^ m)ᵀ = (Bᵀ * B) ^ m ∧
        ∀ v : Fin n → ℚ, 0 ≤ dotProduct v (((Bᵀ * B) ^ m).mulVec v))) ∧
    (uvD4TransferT.mulVec uvD4VacMode = (16 : ℚ) • uvD4VacMode ∧
      uvD4TransferT.mulVec uvD4ExcMode1 = (1 : ℚ) • uvD4ExcMode1 ∧
      uvD4TransferT.mulVec uvD4ExcMode2 = (1 : ℚ) • uvD4ExcMode2 ∧
      uvD4TransferT.trace = 18 ∧
      uvD4TransferT.det = 16 ∧
      (∀ v : Fin 3 → ℚ, 0 ≤ dotProduct v (uvD4TransferT.mulVec v) ∧
        (dotProduct v (uvD4TransferT.mulVec v) = 0 ↔ v = 0)) ∧
      (∀ (m : ℕ) (v : Fin 3 → ℚ), 0 ≤ dotProduct v ((uvD4TransferT ^ m).mulVec v))) ∧
    (∀ (n : ℕ) (t : ℝ) (H : Matrix (Fin n) (Fin n) ℂ),
      Hᴴ = H →
      let z : ℂ := (t : ℂ) * Complex.I
      let Ap : Matrix (Fin n) (Fin n) ℂ := 1 + z • H
      let Am : Matrix (Fin n) (Fin n) ℂ := 1 - z • H
      Apᴴ = Am ∧
      Amᴴ = Ap ∧
      Apᴴ * Ap = 1 + ((t ^ 2 : ℝ) : ℂ) • (H * H) ∧
      Amᴴ * Am = 1 + ((t ^ 2 : ℝ) : ℂ) • (H * H) ∧
      Ap * Am = Am * Ap ∧
      IsUnit Ap ∧
      (∃ invA : Matrix (Fin n) (Fin n) ℂ,
        invA * Ap = 1 ∧ Ap * invA = 1 ∧
        (Am * invA)ᴴ * (Am * invA) = 1 ∧ (Am * invA) * (Am * invA)ᴴ = 1)) := by
  have hUniv : ∀ (n : ℕ) (B : Matrix (Fin n) (Fin n) ℚ),
      (Bᵀ * B)ᵀ = Bᵀ * B ∧
      (∀ v : Fin n → ℚ,
        dotProduct v ((Bᵀ * B).mulVec v) = ∑ k : Fin n, (B.mulVec v k) ^ 2 ∧
        0 ≤ dotProduct v ((Bᵀ * B).mulVec v)) ∧
      (∀ m : ℕ, ((Bᵀ * B) ^ m)ᵀ = (Bᵀ * B) ^ m ∧
        ∀ v : Fin n → ℚ, 0 ≤ dotProduct v (((Bᵀ * B) ^ m).mulVec v)) := by
    intro n B
    have hSym : (Bᵀ * B)ᵀ = Bᵀ * B := by
      simp only [Matrix.transpose_mul, Matrix.transpose_transpose]
    refine ⟨hSym, ?_, ?_⟩
    · intro v
      have hEq := uv_gram_quad_eq_sum_sq B v
      exact ⟨hEq, hEq ▸ Finset.sum_nonneg fun k _ => sq_nonneg _⟩
    · intro m
      exact ⟨uv_symm_pow_transpose (Bᵀ * B) hSym m, fun v => uv_gram_pow_psd B m v⟩
  have hVac : uvD4TransferT.mulVec uvD4VacMode = (16 : ℚ) • uvD4VacMode := by
    funext i; fin_cases i <;>
      simp [uvD4TransferT, uvD4HalfB, uvD4VacMode, Matrix.mulVec, dotProduct, Matrix.mul_apply,
        Fin.sum_univ_three] <;> norm_num
  have hExc1 : uvD4TransferT.mulVec uvD4ExcMode1 = (1 : ℚ) • uvD4ExcMode1 := by
    funext i; fin_cases i <;>
      simp [uvD4TransferT, uvD4HalfB, uvD4ExcMode1, Matrix.mulVec, dotProduct, Matrix.mul_apply,
        Fin.sum_univ_three] <;> norm_num
  have hExc2 : uvD4TransferT.mulVec uvD4ExcMode2 = (1 : ℚ) • uvD4ExcMode2 := by
    funext i; fin_cases i <;>
      simp [uvD4TransferT, uvD4HalfB, uvD4ExcMode2, Matrix.mulVec, dotProduct, Matrix.mul_apply,
        Fin.sum_univ_three] <;> norm_num
  have hTr : uvD4TransferT.trace = 18 := by
    simp [uvD4TransferT, uvD4HalfB, Matrix.trace, Matrix.diag, Matrix.mul_apply, Fin.sum_univ_three]
    norm_num
  have hDet : uvD4TransferT.det = 16 := by
    have hBDet : uvD4HalfB.det = 4 := by
      simp [uvD4HalfB, Matrix.det_fin_three]; norm_num
    rw [uvD4TransferT, Matrix.det_mul, Matrix.det_transpose, hBDet]; norm_num
  have hPosDef : ∀ v : Fin 3 → ℚ, 0 ≤ dotProduct v (uvD4TransferT.mulVec v) ∧
      (dotProduct v (uvD4TransferT.mulVec v) = 0 ↔ v = 0) := by
    intro v
    have hEq := uv_gram_quad_eq_sum_sq uvD4HalfB v
    refine ⟨hEq ▸ Finset.sum_nonneg fun k _ => sq_nonneg _, ?_⟩
    constructor
    · intro h0
      rw [uvD4TransferT, hEq, Fin.sum_univ_three] at h0
      have hSq0 : (uvD4HalfB.mulVec v 0) ^ 2 ≥ 0 := sq_nonneg _
      have hSq1 : (uvD4HalfB.mulVec v 1) ^ 2 ≥ 0 := sq_nonneg _
      have hSq2 : (uvD4HalfB.mulVec v 2) ^ 2 ≥ 0 := sq_nonneg _
      have e0 : uvD4HalfB.mulVec v 0 = 0 := by nlinarith
      have e1 : uvD4HalfB.mulVec v 1 = 0 := by nlinarith
      have e2 : uvD4HalfB.mulVec v 2 = 0 := by nlinarith
      simp only [uvD4HalfB, Matrix.mulVec, dotProduct, Fin.sum_univ_three, Matrix.of_apply,
        Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val] at e0 e1 e2
      funext i; fin_cases i <;> simp <;> linarith
    · rintro rfl; simp [dotProduct, Matrix.mulVec]
  have hCayley : ∀ (n : ℕ) (t : ℝ) (H : Matrix (Fin n) (Fin n) ℂ),
      Hᴴ = H →
      let z : ℂ := (t : ℂ) * Complex.I
      let Ap : Matrix (Fin n) (Fin n) ℂ := 1 + z • H
      let Am : Matrix (Fin n) (Fin n) ℂ := 1 - z • H
      Apᴴ = Am ∧ Amᴴ = Ap ∧
      Apᴴ * Ap = 1 + ((t ^ 2 : ℝ) : ℂ) • (H * H) ∧
      Amᴴ * Am = 1 + ((t ^ 2 : ℝ) : ℂ) • (H * H) ∧
      Ap * Am = Am * Ap ∧
      IsUnit Ap ∧
      (∃ invA : Matrix (Fin n) (Fin n) ℂ,
        invA * Ap = 1 ∧ Ap * invA = 1 ∧
        (Am * invA)ᴴ * (Am * invA) = 1 ∧ (Am * invA) * (Am * invA)ᴴ = 1) := by
    intro n t H hH z Ap Am
    have hzStar : star z = -z := by
      simp only [z, star_mul', Complex.star_def, Complex.conj_I, Complex.conj_ofReal]; ring
    have hzSq : -(z * z) = ((t ^ 2 : ℝ) : ℂ) := by
      simp only [z, Complex.ofReal_pow]
      calc -((t : ℂ) * Complex.I * ((t : ℂ) * Complex.I))
          = -((t : ℂ) ^ 2 * (Complex.I * Complex.I)) := by ring
        _ = -((t : ℂ) ^ 2 * (-1)) := by rw [Complex.I_mul_I]
        _ = (t : ℂ) ^ 2 := by ring
    have hApDag : Apᴴ = Am := by
      simp only [Ap, Am, Matrix.conjTranspose_add, Matrix.conjTranspose_one,
        Matrix.conjTranspose_smul, hzStar, hH, neg_smul, sub_eq_add_neg]
    have hAmDag : Amᴴ = Ap := by rw [← hApDag, Matrix.conjTranspose_conjTranspose]
    have hProdComm : Ap * Am = Am * Ap := by
      ext i j
      simp only [Ap, Am, Matrix.mul_apply, Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply,
        Matrix.one_apply, smul_eq_mul]
      have h1 : ∀ k : Fin n,
          ((if i = k then (1 : ℂ) else 0) + z * H i k) * ((if k = j then 1 else 0) - z * H k j) =
          ((if i = k then (1 : ℂ) else 0) - z * H i k) * ((if k = j then 1 else 0) + z * H k j) +
            (if i = k then -2 * z * H k j else 0) + (if k = j then 2 * z * H i k else 0) := by
        intro k; split_ifs <;> ring
      simp_rw [h1, Finset.sum_add_distrib]
      simp only [Finset.sum_ite_eq, Finset.sum_ite_eq', Finset.mem_univ, ↓reduceIte]
      ring
    have hApNorm : Apᴴ * Ap = 1 + ((t ^ 2 : ℝ) : ℂ) • (H * H) := by
      rw [hApDag]
      ext i j
      simp only [Ap, Am, Matrix.mul_apply, Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply,
        Matrix.one_apply, smul_eq_mul, ← hzSq]
      have h1 : ∀ k : Fin n,
          ((if i = k then (1 : ℂ) else 0) - z * H i k) * ((if k = j then 1 else 0) + z * H k j) =
          (if i = k then if k = j then (1 : ℂ) else 0 else 0) +
            (if i = k then z * H k j else 0) - (if k = j then z * H i k else 0) +
            (-(z * z)) * (H i k * H k j) := by
        intro k; split_ifs <;> ring
      simp_rw [h1, Finset.sum_add_distrib, Finset.sum_sub_distrib, Finset.sum_add_distrib,
        ← Finset.mul_sum]
      simp only [Finset.sum_ite_eq, Finset.sum_ite_eq', Finset.mem_univ, ↓reduceIte]
      ring
    have hAmNorm : Amᴴ * Am = 1 + ((t ^ 2 : ℝ) : ℂ) • (H * H) := by
      rw [hAmDag, hProdComm, ← hApDag]; exact hApNorm
    have hKerTriv : ∀ v : Fin n → ℂ, Ap.mulVec v = 0 → v = 0 := by
      intro v hv0
      have hQuad0 : dotProduct (star v) ((Apᴴ * Ap).mulVec v) = 0 := by
        rw [← Matrix.mulVec_mulVec, hv0, Matrix.mulVec_zero, dotProduct_zero]
      have hStarDotRe : ∀ u : Fin n → ℂ,
          (dotProduct (star u) u).re = ∑ k : Fin n, ((u k).re ^ 2 + (u k).im ^ 2) := by
        intro u
        simp only [dotProduct, Complex.re_sum, Pi.star_apply, Complex.star_def, Complex.mul_re,
          Complex.conj_re, Complex.conj_im]
        refine Finset.sum_congr rfl fun k _ => by ring
      have hHHQuad : dotProduct (star v) ((H * H).mulVec v) =
          dotProduct (star (H.mulVec v)) (H.mulVec v) := by
        have hHH : H * H = Hᴴ * H := by rw [hH]
        have hVecMul : vecMul (star v) Hᴴ = star (H.mulVec v) := by
          funext k
          simp only [Matrix.vecMul, Matrix.mulVec, dotProduct, Pi.star_apply,
            Matrix.conjTranspose_apply, star_sum, star_mul']
          refine Finset.sum_congr rfl fun i _ => mul_comm _ _
        rw [hHH, ← Matrix.mulVec_mulVec, Matrix.dotProduct_mulVec, hVecMul]
      rw [hApNorm, Matrix.add_mulVec, Matrix.one_mulVec, Matrix.smul_mulVec,
        dotProduct_add, dotProduct_smul, smul_eq_mul, hHHQuad] at hQuad0
      have hRe0 : (∑ k : Fin n, ((v k).re ^ 2 + (v k).im ^ 2)) +
          t ^ 2 * (∑ k : Fin n, (((H.mulVec v) k).re ^ 2 + ((H.mulVec v) k).im ^ 2)) = 0 := by
        have h := congrArg Complex.re hQuad0
        simp only [Complex.add_re, Complex.mul_re, Complex.ofReal_re, Complex.ofReal_im,
          zero_mul, sub_zero, Complex.zero_re, hStarDotRe] at h
        exact h
      have hS1Nonneg : 0 ≤ ∑ k : Fin n, ((v k).re ^ 2 + (v k).im ^ 2) :=
        Finset.sum_nonneg fun k _ => add_nonneg (sq_nonneg _) (sq_nonneg _)
      have hS2Nonneg : 0 ≤ t ^ 2 * ∑ k : Fin n, (((H.mulVec v) k).re ^ 2 + ((H.mulVec v) k).im ^ 2) :=
        mul_nonneg (sq_nonneg t) (Finset.sum_nonneg fun k _ => add_nonneg (sq_nonneg _) (sq_nonneg _))
      have hSumZero : ∑ k : Fin n, ((v k).re ^ 2 + (v k).im ^ 2) = 0 := by linarith
      have hEachZero := (Finset.sum_eq_zero_iff_of_nonneg
        (fun k _ => add_nonneg (sq_nonneg (v k).re) (sq_nonneg (v k).im))).mp hSumZero
      funext k
      have hk := hEachZero k (Finset.mem_univ k)
      have hReK : (v k).re = 0 := by nlinarith [sq_nonneg (v k).re, sq_nonneg (v k).im]
      have hImK : (v k).im = 0 := by nlinarith [sq_nonneg (v k).re, sq_nonneg (v k).im]
      exact Complex.ext hReK hImK
    have hInj : Function.Injective (Matrix.toLin' Ap) := by
      intro u v huv
      have hSub : Ap.mulVec (u - v) = 0 := by
        rw [Matrix.mulVec_sub, sub_eq_zero]
        exact huv
      exact sub_eq_zero.mp (hKerTriv (u - v) hSub)
    let e := LinearEquiv.ofInjectiveEndo (Matrix.toLin' Ap) hInj
    let invA : Matrix (Fin n) (Fin n) ℂ := Matrix.toLin'.symm e.symm.toLinearMap
    have hL : invA * Ap = 1 := by
      apply Matrix.toLin'.injective
      rw [Matrix.toLin'_mul, Matrix.toLin'_one, Matrix.toLin'.apply_symm_apply]
      exact LinearEquiv.ofInjectiveEndo_left_inv (Matrix.toLin' Ap) hInj
    have hR : Ap * invA = 1 := by
      apply Matrix.toLin'.injective
      rw [Matrix.toLin'_mul, Matrix.toLin'_one, Matrix.toLin'.apply_symm_apply]
      exact LinearEquiv.ofInjectiveEndo_right_inv (Matrix.toLin' Ap) hInj
    have hIsUnitAp : IsUnit Ap := ⟨⟨Ap, invA, hR, hL⟩, rfl⟩
    have hInvDagL : invAᴴ * Am = 1 := by
      have h := congrArg Matrix.conjTranspose hR
      rwa [Matrix.conjTranspose_mul, hApDag, Matrix.conjTranspose_one] at h
    have hInvDagR : Am * invAᴴ = 1 := by
      have h := congrArg Matrix.conjTranspose hL
      rwa [Matrix.conjTranspose_mul, hApDag, Matrix.conjTranspose_one] at h
    have hInvComm : invA * Am = Am * invA := by
      calc invA * Am = invA * (Am * 1) := by rw [mul_one]
        _ = invA * (Am * (Ap * invA)) := by rw [hR]
        _ = invA * ((Am * Ap) * invA) := by rw [Matrix.mul_assoc]
        _ = invA * ((Ap * Am) * invA) := by rw [hProdComm]
        _ = (invA * Ap) * (Am * invA) := by simp only [Matrix.mul_assoc]
        _ = Am * invA := by rw [hL, one_mul]
    have hUnitL : (Am * invA)ᴴ * (Am * invA) = 1 := by
      rw [Matrix.conjTranspose_mul, hAmDag]
      calc (invAᴴ * Ap) * (Am * invA)
          = invAᴴ * ((Ap * Am) * invA) := by simp only [Matrix.mul_assoc]
        _ = invAᴴ * ((Am * Ap) * invA) := by rw [hProdComm]
        _ = (invAᴴ * Am) * (Ap * invA) := by simp only [Matrix.mul_assoc]
        _ = 1 := by rw [hInvDagL, hR, one_mul]
    have hUnitR : (Am * invA) * (Am * invA)ᴴ = 1 := by
      rw [Matrix.conjTranspose_mul, hAmDag, ← hInvComm]
      calc (invA * Am) * (invAᴴ * Ap)
          = invA * ((Am * invAᴴ) * Ap) := by simp only [Matrix.mul_assoc]
        _ = invA * Ap := by rw [hInvDagR, one_mul]
        _ = 1 := hL
    exact ⟨hApDag, hAmDag, hApNorm, hAmNorm, hProdComm, hIsUnitAp, ⟨invA, hL, hR, hUnitL, hUnitR⟩⟩
  exact ⟨hUniv, ⟨hVac, hExc1, hExc2, hTr, hDet, hPosDef, fun m v => uv_gram_pow_psd uvD4HalfB m v⟩,
    hCayley⟩


/-! ## Section 3: Exact `ℤ[ζ_9][1/6]` Ring, `W(F_4)` Action on `D_4` Lines & Unified `M_pair^{canon}(S)` -/

/-- Exact integer powers of `6`: `uvPow6 n = 6^n`. -/
def uvPow6 : ℕ → ℤ
  | 0 => 1
  | n + 1 => 6 * uvPow6 n

private theorem uv_pow6_add (a b : ℕ) : uvPow6 (a + b) = uvPow6 a * uvPow6 b := by
  induction a with
  | zero => simp [uvPow6]
  | succ k ih =>
    have h1 : (k + 1) + b = (k + b) + 1 := by omega
    rw [h1]; simp only [uvPow6, ih]; ring

private theorem uv_pow6_cancel_zero (k : ℕ) (z : ℤ) (h : uvPow6 k * z = 0) : z = 0 := by
  induction k with
  | zero => simpa [uvPow6] using h
  | succ m ih => simp only [uvPow6, mul_assoc] at h; exact ih (by omega)

private theorem uv_ninth_scale_eq_mul (k : ℤ) (x : Ninth) :
    Ninth.scale k x = Ninth.ofInt k * x := by
  change Ninth.scale k x = Ninth.mul (Ninth.ofInt k) x
  cases x; ext <;> dsimp [Ninth.scale, Ninth.ofInt, Ninth.mul] <;> ring

private theorem uv_ninth_ofInt_mul (a b : ℤ) :
    Ninth.ofInt (a * b) = Ninth.ofInt a * Ninth.ofInt b := by
  change Ninth.ofInt (a * b) = Ninth.mul (Ninth.ofInt a) (Ninth.ofInt b)
  ext <;> dsimp [Ninth.ofInt, Ninth.mul] <;> ring

private theorem uv_ninth_conj_ofInt (k : ℤ) : star (Ninth.ofInt k) = Ninth.ofInt k := by
  change Ninth.conj (Ninth.ofInt k) = Ninth.ofInt k
  ext <;> simp [Ninth.ofInt, Ninth.conj]

/-- Raw fraction `num / 6^exp` representing an element of `ℤ[ζ_9][1/6]`. -/
structure UVNinthRaw6 where
  num : Ninth
  exp : ℕ
  deriving DecidableEq, Repr

/-- Fraction equivalence `x.num / 6^{x.exp} = y.num / 6^{y.exp}` in `ℤ[ζ_9][1/6]`. -/
def UVNinthRaw6.equiv (x y : UVNinthRaw6) : Prop :=
  Ninth.scale (uvPow6 y.exp) x.num = Ninth.scale (uvPow6 x.exp) y.num

instance instDecidableUVNinthRaw6Equiv (x y : UVNinthRaw6) : Decidable (UVNinthRaw6.equiv x y) :=
  inferInstanceAs (Decidable (Ninth.scale (uvPow6 y.exp) x.num = Ninth.scale (uvPow6 x.exp) y.num))

private theorem uv_raw6_equiv_iff (x y : UVNinthRaw6) :
    UVNinthRaw6.equiv x y ↔ Ninth.ofInt (uvPow6 y.exp) * x.num = Ninth.ofInt (uvPow6 x.exp) * y.num := by
  simp only [UVNinthRaw6.equiv, uv_ninth_scale_eq_mul]

/-- Exact dyadic-triadic ninth cyclotomic ring `ℤ[ζ_9][1/6]` for the unified UV operator. -/
def UVNinth6 : Type := Quot UVNinthRaw6.equiv

namespace UVNinth6

def mk (num : Ninth) (exp : ℕ) : UVNinth6 := Quot.mk UVNinthRaw6.equiv ⟨num, exp⟩
def ofNinth (x : Ninth) : UVNinth6 := mk x 0
def ofInt (k : ℤ) : UVNinth6 := ofNinth (Ninth.ofInt k)
def zero : UVNinth6 := ofNinth Ninth.zero
def one : UVNinth6 := ofNinth Ninth.one
def zeta18 : UVNinth6 := ofNinth Ninth.zeta18
def inv3 : UVNinth6 := mk (Ninth.ofInt 2) 1
def inv8 : UVNinth6 := mk (Ninth.ofInt 27) 3
def inv12 : UVNinth6 := mk (Ninth.ofInt 3) 2

def rawAdd (x y : UVNinthRaw6) : UVNinthRaw6 :=
  ⟨Ninth.add (Ninth.scale (uvPow6 y.exp) x.num) (Ninth.scale (uvPow6 x.exp) y.num), x.exp + y.exp⟩
def rawNeg (x : UVNinthRaw6) : UVNinthRaw6 := ⟨Ninth.neg x.num, x.exp⟩
def rawMul (x y : UVNinthRaw6) : UVNinthRaw6 := ⟨Ninth.mul x.num y.num, x.exp + y.exp⟩
def rawConj (x : UVNinthRaw6) : UVNinthRaw6 := ⟨Ninth.conj x.num, x.exp⟩

-- [helper]
theorem rawAdd_resp (a₁ a₂ b₁ b₂ : UVNinthRaw6)
    (ha : UVNinthRaw6.equiv a₁ a₂) (hb : UVNinthRaw6.equiv b₁ b₂) :
    Quot.mk UVNinthRaw6.equiv (rawAdd a₁ b₁) = Quot.mk UVNinthRaw6.equiv (rawAdd a₂ b₂) := by
  apply Quot.sound; rw [uv_raw6_equiv_iff] at ha hb ⊢
  change Ninth.ofInt (uvPow6 (a₂.exp + b₂.exp)) *
      (Ninth.scale (uvPow6 b₁.exp) a₁.num + Ninth.scale (uvPow6 a₁.exp) b₁.num) =
    Ninth.ofInt (uvPow6 (a₁.exp + b₁.exp)) *
      (Ninth.scale (uvPow6 b₂.exp) a₂.num + Ninth.scale (uvPow6 a₂.exp) b₂.num)
  simp only [uv_ninth_scale_eq_mul, uv_pow6_add, uv_ninth_ofInt_mul]
  calc Ninth.ofInt (uvPow6 a₂.exp) * Ninth.ofInt (uvPow6 b₂.exp) *
        (Ninth.ofInt (uvPow6 b₁.exp) * a₁.num + Ninth.ofInt (uvPow6 a₁.exp) * b₁.num)
      = Ninth.ofInt (uvPow6 b₂.exp) * Ninth.ofInt (uvPow6 b₁.exp) * (Ninth.ofInt (uvPow6 a₂.exp) * a₁.num) +
        Ninth.ofInt (uvPow6 a₂.exp) * Ninth.ofInt (uvPow6 a₁.exp) * (Ninth.ofInt (uvPow6 b₂.exp) * b₁.num) := by ring
    _ = Ninth.ofInt (uvPow6 b₂.exp) * Ninth.ofInt (uvPow6 b₁.exp) * (Ninth.ofInt (uvPow6 a₁.exp) * a₂.num) +
        Ninth.ofInt (uvPow6 a₂.exp) * Ninth.ofInt (uvPow6 a₁.exp) * (Ninth.ofInt (uvPow6 b₁.exp) * b₂.num) := by rw [ha, hb]
    _ = Ninth.ofInt (uvPow6 a₁.exp) * Ninth.ofInt (uvPow6 b₁.exp) *
        (Ninth.ofInt (uvPow6 b₂.exp) * a₂.num + Ninth.ofInt (uvPow6 a₂.exp) * b₂.num) := by ring

-- [helper]
theorem rawNeg_resp (a₁ a₂ : UVNinthRaw6) (ha : UVNinthRaw6.equiv a₁ a₂) :
    Quot.mk UVNinthRaw6.equiv (rawNeg a₁) = Quot.mk UVNinthRaw6.equiv (rawNeg a₂) := by
  apply Quot.sound; rw [uv_raw6_equiv_iff] at ha ⊢
  change Ninth.ofInt (uvPow6 a₂.exp) * -a₁.num = Ninth.ofInt (uvPow6 a₁.exp) * -a₂.num
  calc Ninth.ofInt (uvPow6 a₂.exp) * -a₁.num = -(Ninth.ofInt (uvPow6 a₂.exp) * a₁.num) := by ring
    _ = -(Ninth.ofInt (uvPow6 a₁.exp) * a₂.num) := by rw [ha]
    _ = Ninth.ofInt (uvPow6 a₁.exp) * -a₂.num := by ring

-- [helper]
theorem rawMul_resp (a₁ a₂ b₁ b₂ : UVNinthRaw6)
    (ha : UVNinthRaw6.equiv a₁ a₂) (hb : UVNinthRaw6.equiv b₁ b₂) :
    Quot.mk UVNinthRaw6.equiv (rawMul a₁ b₁) = Quot.mk UVNinthRaw6.equiv (rawMul a₂ b₂) := by
  apply Quot.sound; rw [uv_raw6_equiv_iff] at ha hb ⊢
  change Ninth.ofInt (uvPow6 (a₂.exp + b₂.exp)) * (a₁.num * b₁.num) =
    Ninth.ofInt (uvPow6 (a₁.exp + b₁.exp)) * (a₂.num * b₂.num)
  simp only [uv_pow6_add, uv_ninth_ofInt_mul]
  calc Ninth.ofInt (uvPow6 a₂.exp) * Ninth.ofInt (uvPow6 b₂.exp) * (a₁.num * b₁.num)
      = (Ninth.ofInt (uvPow6 a₂.exp) * a₁.num) * (Ninth.ofInt (uvPow6 b₂.exp) * b₁.num) := by ring
    _ = (Ninth.ofInt (uvPow6 a₁.exp) * a₂.num) * (Ninth.ofInt (uvPow6 b₁.exp) * b₂.num) := by rw [ha, hb]
    _ = Ninth.ofInt (uvPow6 a₁.exp) * Ninth.ofInt (uvPow6 b₁.exp) * (a₂.num * b₂.num) := by ring

-- [helper]
theorem rawConj_resp (a₁ a₂ : UVNinthRaw6) (ha : UVNinthRaw6.equiv a₁ a₂) :
    Quot.mk UVNinthRaw6.equiv (rawConj a₁) = Quot.mk UVNinthRaw6.equiv (rawConj a₂) := by
  apply Quot.sound; rw [uv_raw6_equiv_iff] at ha ⊢
  change Ninth.ofInt (uvPow6 a₂.exp) * star a₁.num = Ninth.ofInt (uvPow6 a₁.exp) * star a₂.num
  have h := congrArg star ha
  simp only [star_mul, uv_ninth_conj_ofInt] at h
  simpa only [_root_.mul_comm] using h

def add : UVNinth6 → UVNinth6 → UVNinth6 :=
  Quot.lift
    (fun a => Quot.lift (fun b => Quot.mk UVNinthRaw6.equiv (rawAdd a b)) (fun _ _ hb => rawAdd_resp a a _ _ rfl hb))
    (fun a₁ a₂ ha => funext fun q =>
      Quot.ind (β := fun q =>
        Quot.lift (fun b => Quot.mk UVNinthRaw6.equiv (rawAdd a₁ b)) (fun _ _ hb => rawAdd_resp a₁ a₁ _ _ rfl hb) q =
        Quot.lift (fun b => Quot.mk UVNinthRaw6.equiv (rawAdd a₂ b)) (fun _ _ hb => rawAdd_resp a₂ a₂ _ _ rfl hb) q)
        (fun b => rawAdd_resp a₁ a₂ b b ha rfl) q)

def neg : UVNinth6 → UVNinth6 := Quot.lift (fun x => Quot.mk UVNinthRaw6.equiv (rawNeg x)) rawNeg_resp
def sub (x y : UVNinth6) : UVNinth6 := add x (neg y)

def mul : UVNinth6 → UVNinth6 → UVNinth6 :=
  Quot.lift
    (fun a => Quot.lift (fun b => Quot.mk UVNinthRaw6.equiv (rawMul a b)) (fun _ _ hb => rawMul_resp a a _ _ rfl hb))
    (fun a₁ a₂ ha => funext fun q =>
      Quot.ind (β := fun q =>
        Quot.lift (fun b => Quot.mk UVNinthRaw6.equiv (rawMul a₁ b)) (fun _ _ hb => rawMul_resp a₁ a₁ _ _ rfl hb) q =
        Quot.lift (fun b => Quot.mk UVNinthRaw6.equiv (rawMul a₂ b)) (fun _ _ hb => rawMul_resp a₂ a₂ _ _ rfl hb) q)
        (fun b => rawMul_resp a₁ a₂ b b ha rfl) q)

def conj : UVNinth6 → UVNinth6 := Quot.lift (fun x => Quot.mk UVNinthRaw6.equiv (rawConj x)) rawConj_resp

-- [helper]
theorem isZero_resp (a₁ a₂ : UVNinthRaw6) (ha : UVNinthRaw6.equiv a₁ a₂) :
    (a₁.num = Ninth.zero) = (a₂.num = Ninth.zero) := by
  have hCanc : ∀ (k : ℕ) (x : Ninth), Ninth.scale (uvPow6 k) x = Ninth.zero → x = Ninth.zero := by
    intro k x hx; cases x
    simp only [Ninth.scale, Ninth.zero, Ninth.mk.injEq] at hx ⊢
    exact ⟨uv_pow6_cancel_zero k _ hx.1, uv_pow6_cancel_zero k _ hx.2.1, uv_pow6_cancel_zero k _ hx.2.2.1,
      uv_pow6_cancel_zero k _ hx.2.2.2.1, uv_pow6_cancel_zero k _ hx.2.2.2.2.1, uv_pow6_cancel_zero k _ hx.2.2.2.2.2⟩
  apply propext; constructor
  · intro h1; unfold UVNinthRaw6.equiv at ha; rw [h1, uv_ninth_scale_eq_mul] at ha
    have h0 : Ninth.ofInt (uvPow6 a₂.exp) * Ninth.zero = Ninth.zero := by change _ * (0 : Ninth) = 0; ring
    rw [h0] at ha; exact hCanc a₁.exp a₂.num ha.symm
  · intro h2; unfold UVNinthRaw6.equiv at ha; rw [h2, uv_ninth_scale_eq_mul (uvPow6 a₁.exp)] at ha
    have h0 : Ninth.ofInt (uvPow6 a₁.exp) * Ninth.zero = Ninth.zero := by change _ * (0 : Ninth) = 0; ring
    rw [h0] at ha; exact hCanc a₂.exp a₁.num ha

def isZero : UVNinth6 → Prop := Quot.lift (fun a => a.num = Ninth.zero) isZero_resp
def pairHop : UVNinth6 := mul (sub zeta18 one) inv12

instance : Zero UVNinth6 := ⟨zero⟩
instance : One UVNinth6 := ⟨one⟩
instance : Add UVNinth6 := ⟨add⟩
instance : Neg UVNinth6 := ⟨neg⟩
instance : Sub UVNinth6 := ⟨sub⟩
instance : Mul UVNinth6 := ⟨mul⟩
instance : Star UVNinth6 := ⟨conj⟩

-- [helper]
theorem add_assoc_aux (x y z : UVNinth6) : add (add x y) z = add x (add y z) := by
  induction x using Quot.ind with | _ a =>
  induction y using Quot.ind with | _ b =>
  induction z using Quot.ind with | _ c =>
    apply Quot.sound; rw [uv_raw6_equiv_iff]
    change Ninth.ofInt (uvPow6 (a.exp + (b.exp + c.exp))) *
        (Ninth.scale (uvPow6 c.exp) (Ninth.scale (uvPow6 b.exp) a.num + Ninth.scale (uvPow6 a.exp) b.num) +
          Ninth.scale (uvPow6 (a.exp + b.exp)) c.num) =
      Ninth.ofInt (uvPow6 (a.exp + b.exp + c.exp)) *
        (Ninth.scale (uvPow6 (b.exp + c.exp)) a.num +
          Ninth.scale (uvPow6 a.exp) (Ninth.scale (uvPow6 c.exp) b.num + Ninth.scale (uvPow6 b.exp) c.num))
    simp only [uv_ninth_scale_eq_mul, uv_pow6_add, uv_ninth_ofInt_mul]; ring

-- [helper]
theorem zero_add_aux (x : UVNinth6) : add zero x = x := by
  induction x using Quot.ind with | _ a =>
    apply Quot.sound; rw [uv_raw6_equiv_iff]
    change Ninth.ofInt (uvPow6 a.exp) * (Ninth.scale (uvPow6 a.exp) 0 + Ninth.scale (uvPow6 0) a.num) =
      Ninth.ofInt (uvPow6 (0 + a.exp)) * a.num
    simp only [uv_ninth_scale_eq_mul, uvPow6, Nat.zero_add]
    change Ninth.ofInt (uvPow6 a.exp) * (Ninth.ofInt (uvPow6 a.exp) * 0 + 1 * a.num) = Ninth.ofInt (uvPow6 a.exp) * a.num; ring

-- [helper]
theorem add_zero_aux (x : UVNinth6) : add x zero = x := by
  induction x using Quot.ind with | _ a =>
    apply Quot.sound; rw [uv_raw6_equiv_iff]
    change Ninth.ofInt (uvPow6 a.exp) * (Ninth.scale (uvPow6 0) a.num + Ninth.scale (uvPow6 a.exp) 0) =
      Ninth.ofInt (uvPow6 (a.exp + 0)) * a.num
    simp only [uv_ninth_scale_eq_mul, uvPow6, Nat.add_zero]
    change Ninth.ofInt (uvPow6 a.exp) * (1 * a.num + Ninth.ofInt (uvPow6 a.exp) * 0) = Ninth.ofInt (uvPow6 a.exp) * a.num; ring

-- [helper]
theorem add_comm_aux (x y : UVNinth6) : add x y = add y x := by
  induction x using Quot.ind with | _ a =>
  induction y using Quot.ind with | _ b =>
    apply Quot.sound; rw [uv_raw6_equiv_iff]
    change Ninth.ofInt (uvPow6 (b.exp + a.exp)) * (Ninth.scale (uvPow6 b.exp) a.num + Ninth.scale (uvPow6 a.exp) b.num) =
      Ninth.ofInt (uvPow6 (a.exp + b.exp)) * (Ninth.scale (uvPow6 a.exp) b.num + Ninth.scale (uvPow6 b.exp) a.num)
    simp only [uv_ninth_scale_eq_mul, uv_pow6_add, uv_ninth_ofInt_mul]; ring

-- [helper]
theorem add_neg_aux (x : UVNinth6) : add x (neg x) = zero := by
  induction x using Quot.ind with | _ a =>
    apply Quot.sound; rw [uv_raw6_equiv_iff]
    change Ninth.ofInt (uvPow6 0) * (Ninth.scale (uvPow6 a.exp) a.num + Ninth.scale (uvPow6 a.exp) (-a.num)) =
      Ninth.ofInt (uvPow6 (a.exp + a.exp)) * 0
    simp only [uv_ninth_scale_eq_mul]; ring

-- [helper]
theorem mul_assoc_aux (x y z : UVNinth6) : mul (mul x y) z = mul x (mul y z) := by
  induction x using Quot.ind with | _ a =>
  induction y using Quot.ind with | _ b =>
  induction z using Quot.ind with | _ c =>
    apply Quot.sound; rw [uv_raw6_equiv_iff]
    change Ninth.ofInt (uvPow6 (a.exp + (b.exp + c.exp))) * (a.num * b.num * c.num) =
      Ninth.ofInt (uvPow6 (a.exp + b.exp + c.exp)) * (a.num * (b.num * c.num))
    simp only [uv_pow6_add, uv_ninth_ofInt_mul]; ring

-- [helper]
theorem mul_comm_aux (x y : UVNinth6) : mul x y = mul y x := by
  induction x using Quot.ind with | _ a =>
  induction y using Quot.ind with | _ b =>
    apply Quot.sound; rw [uv_raw6_equiv_iff]
    change Ninth.ofInt (uvPow6 (b.exp + a.exp)) * (a.num * b.num) =
      Ninth.ofInt (uvPow6 (a.exp + b.exp)) * (b.num * a.num)
    simp only [uv_pow6_add, uv_ninth_ofInt_mul]; ring

-- [helper]
theorem one_mul_aux (x : UVNinth6) : mul one x = x := by
  induction x using Quot.ind with | _ a =>
    apply Quot.sound; rw [uv_raw6_equiv_iff]
    change Ninth.ofInt (uvPow6 a.exp) * (1 * a.num) = Ninth.ofInt (uvPow6 (0 + a.exp)) * a.num
    simp only [Nat.zero_add]; ring

-- [helper]
theorem mul_one_aux (x : UVNinth6) : mul x one = x := by
  rw [mul_comm_aux, one_mul_aux]

-- [helper]
theorem mul_zero_aux (x : UVNinth6) : mul x zero = zero := by
  induction x using Quot.ind with | _ a =>
    apply Quot.sound; rw [uv_raw6_equiv_iff]
    change Ninth.ofInt (uvPow6 0) * (a.num * 0) = Ninth.ofInt (uvPow6 (a.exp + 0)) * 0; ring

-- [helper]
theorem mul_add_aux (x y z : UVNinth6) : mul x (add y z) = add (mul x y) (mul x z) := by
  induction x using Quot.ind with | _ a =>
  induction y using Quot.ind with | _ b =>
  induction z using Quot.ind with | _ c =>
    apply Quot.sound; rw [uv_raw6_equiv_iff]
    change Ninth.ofInt (uvPow6 (a.exp + b.exp + (a.exp + c.exp))) *
        (a.num * (Ninth.scale (uvPow6 c.exp) b.num + Ninth.scale (uvPow6 b.exp) c.num)) =
      Ninth.ofInt (uvPow6 (a.exp + (b.exp + c.exp))) *
        (Ninth.scale (uvPow6 (a.exp + c.exp)) (a.num * b.num) +
          Ninth.scale (uvPow6 (a.exp + b.exp)) (a.num * c.num))
    simp only [uv_ninth_scale_eq_mul, uv_pow6_add, uv_ninth_ofInt_mul]; ring

-- [helper]
theorem conj_conj_aux (x : UVNinth6) : conj (conj x) = x := by
  induction x using Quot.ind with | _ a =>
    apply Quot.sound; rw [uv_raw6_equiv_iff]
    change Ninth.ofInt (uvPow6 a.exp) * star (star a.num) = Ninth.ofInt (uvPow6 a.exp) * a.num
    rw [star_star]

-- [helper]
theorem conj_add_aux (x y : UVNinth6) : conj (add x y) = add (conj x) (conj y) := by
  induction x using Quot.ind with | _ a =>
  induction y using Quot.ind with | _ b =>
    apply Quot.sound; rw [uv_raw6_equiv_iff]
    change Ninth.ofInt (uvPow6 (a.exp + b.exp)) *
        star (Ninth.scale (uvPow6 b.exp) a.num + Ninth.scale (uvPow6 a.exp) b.num) =
      Ninth.ofInt (uvPow6 (a.exp + b.exp)) *
        (Ninth.scale (uvPow6 b.exp) (star a.num) + Ninth.scale (uvPow6 a.exp) (star b.num))
    simp only [uv_ninth_scale_eq_mul, star_add, star_mul, uv_ninth_conj_ofInt]; ring

-- [helper]
theorem conj_mul_aux (x y : UVNinth6) : conj (mul x y) = mul (conj x) (conj y) := by
  induction x using Quot.ind with | _ a =>
  induction y using Quot.ind with | _ b =>
    apply Quot.sound; rw [uv_raw6_equiv_iff]
    change Ninth.ofInt (uvPow6 (a.exp + b.exp)) * star (a.num * b.num) =
      Ninth.ofInt (uvPow6 (a.exp + b.exp)) * (star a.num * star b.num)
    rw [star_mul, _root_.mul_comm (star b.num)]

instance : CommRing UVNinth6 where
  add_assoc := add_assoc_aux
  zero_add := zero_add_aux
  add_zero := add_zero_aux
  nsmul := nsmulRec
  zsmul := zsmulRec
  neg_add_cancel a := by change add (neg a) a = zero; rw [add_comm_aux, add_neg_aux]
  add_comm := add_comm_aux
  sub_eq_add_neg _ _ := rfl
  left_distrib := mul_add_aux
  right_distrib a b c := by
    change mul (add a b) c = add (mul a c) (mul b c)
    rw [mul_comm_aux, mul_add_aux, mul_comm_aux c a, mul_comm_aux c b]
  zero_mul a := by change mul zero a = zero; rw [mul_comm_aux, mul_zero_aux]
  mul_zero := mul_zero_aux
  mul_assoc := mul_assoc_aux
  one_mul := one_mul_aux
  mul_one := mul_one_aux
  mul_comm := mul_comm_aux
  npow := npowRec

instance : StarRing UVNinth6 where
  star_involutive := conj_conj_aux
  star_mul a b := by change conj (mul a b) = mul (conj b) (conj a); rw [conj_mul_aux, mul_comm_aux]
  star_add := conj_add_aux

end UVNinth6

instance : StarCommRing UVNinth6 where
  zero := UVNinth6.zero
  one := UVNinth6.one
  add := UVNinth6.add
  neg := UVNinth6.neg
  mul := UVNinth6.mul
  conj := UVNinth6.conj
  add_zero := UVNinth6.add_zero_aux
  zero_add := UVNinth6.zero_add_aux
  add_comm := UVNinth6.add_comm_aux
  add_assoc := UVNinth6.add_assoc_aux
  add_neg := UVNinth6.add_neg_aux
  mul_one := UVNinth6.mul_one_aux
  one_mul := UVNinth6.one_mul_aux
  mul_zero := UVNinth6.mul_zero_aux
  zero_mul a := by change (0 : UVNinth6) * a = 0; ring
  mul_comm := UVNinth6.mul_comm_aux
  mul_assoc := UVNinth6.mul_assoc_aux
  mul_add := UVNinth6.mul_add_aux
  add_mul a b c := by change (a + b) * c = a * c + b * c; ring
  conj_conj := UVNinth6.conj_conj_aux
  conj_add := UVNinth6.conj_add_aux
  conj_mul := UVNinth6.conj_mul_aux
  conj_one := Quot.sound (by decide)

/-- 3-smoothness predicate `k = 2^a * 3^b` certifying exact invertibility inside `ℤ[ζ_9][1/6]`. -/
def uvIsThreeSmooth (k : ℕ) : Prop :=
  ∃ a b : ℕ, k = 2 ^ a * 3 ^ b

/-- All `24` coordinate permutations of `S_4` on `Fin 4`. -/
def uvPerm4 (p : Fin 24) : Fin 4 → Fin 4 :=
  match p.val with
  | 0  => ![0, 1, 2, 3] | 1  => ![0, 1, 3, 2] | 2  => ![0, 2, 1, 3] | 3  => ![0, 2, 3, 1]
  | 4  => ![0, 3, 1, 2] | 5  => ![0, 3, 2, 1] | 6  => ![1, 0, 2, 3] | 7  => ![1, 0, 3, 2]
  | 8  => ![1, 2, 0, 3] | 9  => ![1, 2, 3, 0] | 10 => ![1, 3, 0, 2] | 11 => ![1, 3, 2, 0]
  | 12 => ![2, 0, 1, 3] | 13 => ![2, 0, 3, 1] | 14 => ![2, 1, 0, 3] | 15 => ![2, 1, 3, 0]
  | 16 => ![2, 3, 0, 1] | 17 => ![2, 3, 1, 0] | 18 => ![3, 0, 1, 2] | 19 => ![3, 0, 2, 1]
  | 20 => ![3, 1, 0, 2] | 21 => ![3, 1, 2, 0] | 22 => ![3, 2, 0, 1] | _  => ![3, 2, 1, 0]

/-- Exact sign `det ∈ {±1}` of each `S_4` permutation `uvPerm4 p`. -/
def uvPerm4Det (p : Fin 24) : ℤ :=
  match p.val with
  | 0 | 3 | 4 | 7 | 8 | 11 | 12 | 15 | 16 | 19 | 20 | 23 => 1
  | _ => -1

/-- All `8` even-parity coordinate sign vectors `(s_0, s_1, s_2, s_3) ∈ {±1}^4` (`∏ s_i = +1`). -/
def uvEvenSign4 (e : Fin 8) : Fin 4 → ℤ :=
  match e.val with
  | 0 => ![ 1,  1,  1,  1] | 1 => ![ 1,  1, -1, -1]
  | 2 => ![ 1, -1,  1, -1] | 3 => ![ 1, -1, -1,  1]
  | 4 => ![-1,  1,  1, -1] | 5 => ![-1,  1, -1,  1]
  | 6 => ![-1, -1,  1,  1] | _ => ![-1, -1, -1, -1]

/-- Exact doubled `S_3` triality-and-parity matrices `2 M ∈ M_4(ℤ)` inside `W(F_4) = W(D_4) ⋊ S_3`. -/
def uvS3Mat2 (c : Fin 6) : Matrix (Fin 4) (Fin 4) ℤ :=
  match c.val with
  | 0 => !![2, 0, 0, 0; 0, 2, 0, 0; 0, 0, 2, 0; 0, 0, 0, 2]
  | 1 => !![1, 1, 1, 1; 1, 1, -1, -1; 1, -1, 1, -1; -1, 1, 1, -1]
  | 2 => !![1, 1, 1, -1; 1, 1, -1, 1; 1, -1, 1, 1; 1, -1, -1, -1]
  | 3 => !![2, 0, 0, 0; 0, 2, 0, 0; 0, 0, 2, 0; 0, 0, 0, -2]
  | 4 => !![1, 1, 1, 1; 1, 1, -1, -1; 1, -1, 1, -1; 1, -1, -1, 1]
  | _ => !![1, 1, 1, -1; 1, 1, -1, 1; 1, -1, 1, 1; -1, 1, 1, 1]

/-- Determinant `±1` of each `S_3` factor (`{I, T, T^2}` proper, `{P, PT, PT^2}` improper). -/
def uvS3Det (c : Fin 6) : ℤ := if c.val < 3 then 1 else -1

/-- Exact semidirect-product element of `W(F_4) = W(D_4) ⋊ S_3` (`24 × 8 × 6 = 1,152` elements). -/
abbrev UVWF4Elem := Fin 24 × Fin 8 × Fin 6

/-- Exact determinant `±1` of `g ∈ W(F_4)` (`576` proper `W(F_4)^+` elements have `uvWF4Det g = 1`). -/
def uvWF4Det (g : UVWF4Elem) : ℤ := uvPerm4Det g.1 * uvS3Det g.2.2

/-- Exact `4 × 4` rational orthogonal permutation matrix of `uvPerm4 p`. -/
def uvPermMatQ (p : Fin 24) : Matrix (Fin 4) (Fin 4) ℚ :=
  Matrix.of fun i j => if j = uvPerm4 p i then 1 else 0

/-- Exact `4 × 4` rational diagonal even-sign matrix of `uvEvenSign4 e`. -/
def uvSignMatQ (e : Fin 8) : Matrix (Fin 4) (Fin 4) ℚ :=
  Matrix.diagonal fun i => (uvEvenSign4 e i : ℚ)

/-- Exact `4 × 4` rational orthogonal `S_3` matrix `(1/2) uvS3Mat2 c`. -/
def uvS3MatQ (c : Fin 6) : Matrix (Fin 4) (Fin 4) ℚ :=
  Matrix.of fun i j => (uvS3Mat2 c i j : ℚ) / 2

/-- Exact `4 × 4` rational orthogonal matrix of any `g = (p, e, c) ∈ W(F_4)`. -/
def uvWF4MatQ (g : UVWF4Elem) : Matrix (Fin 4) (Fin 4) ℚ :=
  uvSignMatQ g.2.1 * uvPermMatQ g.1 * uvS3MatQ g.2.2

/-- Explicit enumeration of all 24 `D_4` roots `(±1, ±1, 0, 0)` in `ℤ^4`. -/
def uvD4Root (i : Fin 24) : Fin 4 → ℤ :=
  match i.val with
  | 0  => ![ 1,  1,  0,  0] | 1  => ![ 1, -1,  0,  0] | 2  => ![-1,  1,  0,  0] | 3  => ![-1, -1,  0,  0]
  | 4  => ![ 1,  0,  1,  0] | 5  => ![ 1,  0, -1,  0] | 6  => ![-1,  0,  1,  0] | 7  => ![-1,  0, -1,  0]
  | 8  => ![ 1,  0,  0,  1] | 9  => ![ 1,  0,  0, -1] | 10 => ![-1,  0,  0,  1] | 11 => ![-1,  0,  0, -1]
  | 12 => ![ 0,  1,  1,  0] | 13 => ![ 0,  1, -1,  0] | 14 => ![ 0, -1,  1,  0] | 15 => ![ 0, -1, -1,  0]
  | 16 => ![ 0,  1,  0,  1] | 17 => ![ 0,  1,  0, -1] | 18 => ![ 0, -1,  0,  1] | 19 => ![ 0, -1,  0, -1]
  | 20 => ![ 0,  0,  1,  1] | 21 => ![ 0,  0,  1, -1] | 22 => ![ 0,  0, -1,  1] | _  => ![ 0,  0, -1, -1]

/-- Rational `ℚ^4` embedding of the 24 `D_4` roots. -/
def uvD4RootQ (i : Fin 24) : Fin 4 → ℚ :=
  fun a => (uvD4Root i a : ℚ)

/-- Exact 4D Euclidean inner product on `ℤ^4`. -/
def uvDot4 (u v : Fin 4 → ℤ) : ℤ :=
  u 0 * v 0 + u 1 * v 1 + u 2 * v 2 + u 3 * v 3

/-- Canonical representative root slot in `Fin 24` (`uvD4Root`) for each of the 12 antipodal lines. -/
def uvLineRep : Fin 12 → Fin 24
  | ⟨0, _⟩  => ⟨0, by decide⟩   -- ±(1, 1, 0, 0)  Frame 0
  | ⟨1, _⟩  => ⟨1, by decide⟩   -- ±(1,-1, 0, 0)  Frame 0
  | ⟨2, _⟩  => ⟨4, by decide⟩   -- ±(1, 0, 1, 0)  Frame 1
  | ⟨3, _⟩  => ⟨5, by decide⟩   -- ±(1, 0,-1, 0)  Frame 1
  | ⟨4, _⟩  => ⟨8, by decide⟩   -- ±(1, 0, 0, 1)  Frame 2
  | ⟨5, _⟩  => ⟨9, by decide⟩   -- ±(1, 0, 0,-1)  Frame 2
  | ⟨6, _⟩  => ⟨12, by decide⟩  -- ±(0, 1, 1, 0)  Frame 2
  | ⟨7, _⟩  => ⟨13, by decide⟩  -- ±(0, 1,-1, 0)  Frame 2
  | ⟨8, _⟩  => ⟨16, by decide⟩  -- ±(0, 1, 0, 1)  Frame 1
  | ⟨9, _⟩  => ⟨17, by decide⟩  -- ±(0, 1, 0,-1)  Frame 1
  | ⟨10, _⟩ => ⟨20, by decide⟩  -- ±(0, 0, 1, 1)  Frame 0
  | ⟨11, _⟩ => ⟨21, by decide⟩  -- ±(0, 0, 1,-1)  Frame 0

/-- Partition of the 12 antipodal `D_4` lines into the 3 orthogonal 16-cell frames `F_0, F_1, F_2`. -/
def uvLineFrame : Fin 12 → Fin 3
  | ⟨0, _⟩  | ⟨1, _⟩  | ⟨10, _⟩ | ⟨11, _⟩ => ⟨0, by decide⟩
  | ⟨2, _⟩  | ⟨3, _⟩  | ⟨8, _⟩  | ⟨9, _⟩  => ⟨1, by decide⟩
  | ⟨4, _⟩  | ⟨5, _⟩  | ⟨6, _⟩  | ⟨7, _⟩  => ⟨2, by decide⟩

/-- O(1) antipodal line index of any `D_4` root vector `v ∈ ℤ^4` (ignoring global sign `±v`). -/
def uvLineOfVec (v : Fin 4 → ℤ) : Fin 12 :=
  match v 0, v 1, v 2, v 3 with
  |  1,  1,  0,  0 | -1, -1,  0,  0 => ⟨0, by decide⟩
  |  1, -1,  0,  0 | -1,  1,  0,  0 => ⟨1, by decide⟩
  |  1,  0,  1,  0 | -1,  0, -1,  0 => ⟨2, by decide⟩
  |  1,  0, -1,  0 | -1,  0,  1,  0 => ⟨3, by decide⟩
  |  1,  0,  0,  1 | -1,  0,  0, -1 => ⟨4, by decide⟩
  |  1,  0,  0, -1 | -1,  0,  0,  1 => ⟨5, by decide⟩
  |  0,  1,  1,  0 |  0, -1, -1,  0 => ⟨6, by decide⟩
  |  0,  1, -1,  0 |  0, -1,  1,  0 => ⟨7, by decide⟩
  |  0,  1,  0,  1 |  0, -1,  0, -1 => ⟨8, by decide⟩
  |  0,  1,  0, -1 |  0, -1,  0,  1 => ⟨9, by decide⟩
  |  0,  0,  1,  1 |  0,  0, -1, -1 => ⟨10, by decide⟩
  |  0,  0,  1, -1 |  0,  0, -1,  1 => ⟨11, by decide⟩
  | _, _, _, _ => ⟨0, by decide⟩

/-- Induced `S_3` factor action on the 12 antipodal `D_4` lines. -/
def uvS3LinePerm (c : Fin 6) (l : Fin 12) : Fin 12 :=
  let r := uvD4Root (uvLineRep l)
  uvLineOfVec fun i =>
    (uvS3Mat2 c i 0 * r 0 + uvS3Mat2 c i 1 * r 1 +
      uvS3Mat2 c i 2 * r 2 + uvS3Mat2 c i 3 * r 3) / 2

/-- Induced `S_4` coordinate-permutation action on the 12 antipodal `D_4` lines. -/
def uvPermLinePerm (p : Fin 24) (l : Fin 12) : Fin 12 :=
  uvLineOfVec fun i => uvD4Root (uvLineRep l) (uvPerm4 p i)

/-- Induced even-sign action on the 12 antipodal `D_4` lines. -/
def uvSignLinePerm (e : Fin 8) (l : Fin 12) : Fin 12 :=
  uvLineOfVec fun i => uvEvenSign4 e i * uvD4Root (uvLineRep l) i

/-- Exact induced `W(F_4)` action on the 12 antipodal `D_4` lines. -/
def uvWF4LinePerm (g : UVWF4Elem) (l : Fin 12) : Fin 12 :=
  uvSignLinePerm g.2.1 (uvPermLinePerm g.1 (uvS3LinePerm g.2.2 l))

/-- General block-orbit `M_pair` operator over `UVNinth6 = ℤ[ζ_9][1/6]` for any orbit partition
    `orbitId : Fin n → Fin k` with exact `ℤ[1/6]` orbit-size inverses `orbitInv : Fin k → UVNinth6`. -/
def uvOrbitMPairMat {n k : ℕ} (orbitId : Fin n → Fin k) (orbitInv : Fin k → UVNinth6) :
    Matrix (Fin n) (Fin n) UVNinth6 :=
  Matrix.of fun i j =>
    let hop := (UVNinth6.zeta18 - 1) * orbitInv (orbitId i)
    if i = j then 1 + hop
    else if orbitId i = orbitId j then hop
    else 0

/-- Empty-dock (`k = 2`, `S = ∅`) canonical `12 × 12` `M_pair^{canon}(∅)` over `ℤ[ζ_9][1/6]`. -/
def uvMPairEmpty : Matrix (Fin 12) (Fin 12) UVNinth6 :=
  uvOrbitMPairMat (fun _ : Fin 12 => (0 : Fin 1)) (fun _ => UVNinth6.inv12)

/-- Single-spectator (`k = 3`, `S = {l_0}`) orbit index on the `11` remaining lines `l_1..l_11`:
    orbit `0` (size `3`, same 16-cell frame `{1, 10, 11}`) vs orbit `1` (size `8`, cross frames `{2..9}`). -/
def uvSingleSpecOrbit (i : Fin 11) : Fin 2 :=
  if uvLineFrame ⟨i.val + 1, by omega⟩ = uvLineFrame 0 then 0 else 1

/-- Single-spectator (`k = 3`, `S = {l_0}`) canonical `11 × 11` zero-veto `M_pair^{canon}({l_0})`
    over `ℤ[ζ_9][1/6]`, block-diagonal over the exact `3 + 8` `Stab_{W(F_4)^+}(l_0)` orbits. -/
def uvMPairSingleSpec : Matrix (Fin 11) (Fin 11) UVNinth6 :=
  uvOrbitMPairMat uvSingleSpecOrbit ![UVNinth6.inv3, UVNinth6.inv8]

private theorem uv_factors_preserve_frame_iff :
    (∀ c : Fin 6, ∀ l1 l2 : Fin 12,
      uvLineFrame (uvS3LinePerm c l1) = uvLineFrame (uvS3LinePerm c l2) ↔
        uvLineFrame l1 = uvLineFrame l2) ∧
    (∀ p : Fin 24, ∀ l1 l2 : Fin 12,
      uvLineFrame (uvPermLinePerm p l1) = uvLineFrame (uvPermLinePerm p l2) ↔
        uvLineFrame l1 = uvLineFrame l2) ∧
    (∀ e : Fin 8, ∀ l1 l2 : Fin 12,
      uvLineFrame (uvSignLinePerm e l1) = uvLineFrame (uvSignLinePerm e l2) ↔
        uvLineFrame l1 = uvLineFrame l2) := by
  decide

private theorem uv_orbit_mpair_sym_and_unitary {n k : ℕ}
    (orbitId : Fin n → Fin k) (orbitInv : Fin k → UVNinth6)
    (hInv : ∀ c : Fin k,
      ((Finset.univ.filter fun i : Fin n => orbitId i = c).card : UVNinth6) * orbitInv c = 1)
    (hReal : ∀ c : Fin k, star (orbitInv c) = orbitInv c) :
    let M := uvOrbitMPairMat orbitId orbitInv
    Mᵀ = M ∧ Mᴴ * M = 1 ∧ M * Mᴴ = 1 := by
  intro M
  have hZetaUnit : star UVNinth6.zeta18 * UVNinth6.zeta18 = 1 := Quot.sound (by decide)
  have hSym : Mᵀ = M := by
    ext i j
    simp only [M, uvOrbitMPairMat, Matrix.transpose_apply, Matrix.of_apply]
    by_cases hij : i = j
    · subst hij; simp
    · have hji : j ≠ i := Ne.symm hij
      simp only [hij, hji, ↓reduceIte]
      by_cases ho : orbitId j = orbitId i
      · rw [ho]
      · simp only [ho, Ne.symm ho, ↓reduceIte]
  have hDagMul : Mᴴ * M = 1 := by
    ext i j
    simp only [Matrix.mul_apply, Matrix.conjTranspose_apply, Matrix.one_apply]
    let u := UVNinth6.zeta18
    have hEntry : ∀ a b : Fin n,
        M a b = (if a = b then (1 : UVNinth6) else 0) +
          (if orbitId a = orbitId b then (u - 1) * orbitInv (orbitId a) else 0) := by
      intro a b; simp only [M, uvOrbitMPairMat, Matrix.of_apply, u]
      by_cases hab : a = b
      · subst hab; simp
      · simp [hab]
    have hStarEntry : ∀ a b : Fin n,
        star (M a b) = (if a = b then (1 : UVNinth6) else 0) +
          (if orbitId a = orbitId b then (star u - 1) * orbitInv (orbitId a) else 0) := by
      intro a b; rw [hEntry a b, star_add]; congr 1
      · split_ifs <;> simp
      · split_ifs
        · rw [star_mul, star_sub, star_one, hReal, mul_comm]
        · simp
    simp_rw [hStarEntry, hEntry]
    have hExpand : ∀ r : Fin n,
        ((if r = i then (1 : UVNinth6) else 0) +
          (if orbitId r = orbitId i then (star u - 1) * orbitInv (orbitId r) else 0)) *
        ((if r = j then (1 : UVNinth6) else 0) +
          (if orbitId r = orbitId j then (u - 1) * orbitInv (orbitId r) else 0)) =
        (if r = i ∧ r = j then (1 : UVNinth6) else 0) +
        (if r = i ∧ orbitId i = orbitId j then (u - 1) * orbitInv (orbitId i) else 0) +
        (if r = j ∧ orbitId i = orbitId j then (star u - 1) * orbitInv (orbitId i) else 0) +
        (if orbitId r = orbitId i ∧ orbitId i = orbitId j then
          ((star u - 1) * (u - 1)) * (orbitInv (orbitId i) * orbitInv (orbitId i)) else 0) := by
      intro r
      by_cases hri : r = i <;> by_cases hrj : r = j <;> by_cases hoij : orbitId i = orbitId j
      · subst hri; subst hrj; simp; ring
      · subst hri; subst hrj; exact absurd rfl hoij
      · subst hri; simp [hrj, hoij]; ring
      · subst hri; simp [hrj, hoij]
      · subst hrj; simp [hri, hoij]; ring
      · subst hrj; simp [hri, hoij, Ne.symm hoij]
      · by_cases hori : orbitId r = orbitId i
        · simp [hri, hrj, hori, hoij]; ring
        · have horj : orbitId r ≠ orbitId j := fun h => hori (h.trans hoij.symm)
          rw [hoij]; simp [hri, hrj, horj]
      · by_cases hori : orbitId r = orbitId i
        · simp [hri, hrj, hori, hoij]
        · simp [hri, hrj, hori, hoij]
    simp_rw [hExpand, Finset.sum_add_distrib]
    have hS1 : (∑ r : Fin n, if r = i ∧ r = j then (1 : UVNinth6) else 0) = if i = j then 1 else 0 := by
      by_cases hij : i = j
      · subst hij; simp
      · have hzero : ∀ r : Fin n, ¬ (r = i ∧ r = j) := fun r ⟨h1, h2⟩ => hij (h1.symm.trans h2)
        simp [hij, hzero]
    have hS2 : (∑ r : Fin n, if r = i ∧ orbitId i = orbitId j then (u - 1) * orbitInv (orbitId i) else 0) =
        if orbitId i = orbitId j then (u - 1) * orbitInv (orbitId i) else 0 := by
      by_cases ho : orbitId i = orbitId j <;> simp [ho]
    have hS3 : (∑ r : Fin n, if r = j ∧ orbitId i = orbitId j then (star u - 1) * orbitInv (orbitId i) else 0) =
        if orbitId i = orbitId j then (star u - 1) * orbitInv (orbitId i) else 0 := by
      by_cases ho : orbitId i = orbitId j <;> simp [ho]
    have hS4 : (∑ r : Fin n, if orbitId r = orbitId i ∧ orbitId i = orbitId j then
          ((star u - 1) * (u - 1)) * (orbitInv (orbitId i) * orbitInv (orbitId i)) else 0) =
        if orbitId i = orbitId j then ((star u - 1) * (u - 1)) * orbitInv (orbitId i) else 0 := by
      by_cases ho : orbitId i = orbitId j
      · simp only [ho, and_true, ↓reduceIte, Finset.sum_ite, Finset.sum_const_zero, add_zero,
          Finset.sum_const, nsmul_eq_mul]
        have hCard := hInv (orbitId j)
        calc ((Finset.univ.filter fun r : Fin n => orbitId r = orbitId j).card : UVNinth6) *
              (((star u - 1) * (u - 1)) * (orbitInv (orbitId j) * orbitInv (orbitId j)))
            = ((star u - 1) * (u - 1)) *
                (((Finset.univ.filter fun r : Fin n => orbitId r = orbitId j).card : UVNinth6) *
                  orbitInv (orbitId j)) * orbitInv (orbitId j) := by ring
          _ = ((star u - 1) * (u - 1)) * 1 * orbitInv (orbitId j) := by rw [hCard]
          _ = ((star u - 1) * (u - 1)) * orbitInv (orbitId j) := by ring
      · simp [ho]
    rw [hS1, hS2, hS3, hS4]
    by_cases ho : orbitId i = orbitId j
    · simp only [ho, ↓reduceIte]
      have hCancel : (u - 1) * orbitInv (orbitId j) + (star u - 1) * orbitInv (orbitId j) +
          (star u - 1) * (u - 1) * orbitInv (orbitId j) = 0 := by
        have hAlg : (u - 1) + (star u - 1) + (star u - 1) * (u - 1) = star u * u - 1 := by ring
        calc (u - 1) * orbitInv (orbitId j) + (star u - 1) * orbitInv (orbitId j) +
              (star u - 1) * (u - 1) * orbitInv (orbitId j)
            = ((u - 1) + (star u - 1) + (star u - 1) * (u - 1)) * orbitInv (orbitId j) := by ring
          _ = (star u * u - 1) * orbitInv (orbitId j) := by rw [hAlg]
          _ = (1 - 1) * orbitInv (orbitId j) := by rw [hZetaUnit]
          _ = 0 := by ring
      calc (if i = j then (1 : UVNinth6) else 0) + (u - 1) * orbitInv (orbitId j) +
            (star u - 1) * orbitInv (orbitId j) +
            (star u - 1) * (u - 1) * orbitInv (orbitId j)
          = (if i = j then (1 : UVNinth6) else 0) +
              ((u - 1) * orbitInv (orbitId j) + (star u - 1) * orbitInv (orbitId j) +
                (star u - 1) * (u - 1) * orbitInv (orbitId j)) := by ring
        _ = if i = j then (1 : UVNinth6) else 0 := by rw [hCancel, add_zero]
    · simp [ho]
  have hMulDag : M * Mᴴ = 1 := by
    have hTrans := congrArg Matrix.transpose hDagMul
    rw [Matrix.transpose_mul, Matrix.transpose_one, hSym] at hTrans
    have hConjTrans : (Mᴴ)ᵀ = Mᴴ := by
      ext i j; simp only [Matrix.transpose_apply, Matrix.conjTranspose_apply]
      have hij := congrArg (fun A : Matrix (Fin n) (Fin n) UVNinth6 => A j i) hSym
      simp only [Matrix.transpose_apply] at hij; rw [hij]
    rwa [hConjTrans] at hTrans
  exact ⟨hSym, hDagMul, hMulDag⟩

private def uvTrans12Witness (l : Fin 12) : UVWF4Elem :=
  match l.val with
  | 0  => (⟨0, by decide⟩,  ⟨0, by decide⟩, ⟨0, by decide⟩)
  | 1  => (⟨0, by decide⟩,  ⟨2, by decide⟩, ⟨0, by decide⟩)
  | 2  => (⟨4, by decide⟩,  ⟨0, by decide⟩, ⟨0, by decide⟩)
  | 3  => (⟨4, by decide⟩,  ⟨1, by decide⟩, ⟨0, by decide⟩)
  | 4  => (⟨3, by decide⟩,  ⟨0, by decide⟩, ⟨0, by decide⟩)
  | 5  => (⟨3, by decide⟩,  ⟨1, by decide⟩, ⟨0, by decide⟩)
  | 6  => (⟨12, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩)
  | 7  => (⟨12, by decide⟩, ⟨1, by decide⟩, ⟨0, by decide⟩)
  | 8  => (⟨15, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩)
  | 9  => (⟨15, by decide⟩, ⟨1, by decide⟩, ⟨0, by decide⟩)
  | 10 => (⟨16, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩)
  | _  => (⟨16, by decide⟩, ⟨2, by decide⟩, ⟨0, by decide⟩)

private def uvStab0Witness (l : Fin 12) : UVWF4Elem :=
  match l.val with
  | 0  => (⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩)
  | 1  => (⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩)
  | 2  => (⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩)
  | 3  => (⟨0, by decide⟩, ⟨1, by decide⟩, ⟨0, by decide⟩)
  | 4  => (⟨1, by decide⟩, ⟨0, by decide⟩, ⟨4, by decide⟩)
  | 5  => (⟨1, by decide⟩, ⟨1, by decide⟩, ⟨4, by decide⟩)
  | 6  => (⟨6, by decide⟩, ⟨0, by decide⟩, ⟨3, by decide⟩)
  | 7  => (⟨6, by decide⟩, ⟨1, by decide⟩, ⟨3, by decide⟩)
  | 8  => (⟨7, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩)
  | 9  => (⟨7, by decide⟩, ⟨1, by decide⟩, ⟨0, by decide⟩)
  | 10 => (⟨0, by decide⟩, ⟨0, by decide⟩, ⟨2, by decide⟩)
  | _  => (⟨0, by decide⟩, ⟨0, by decide⟩, ⟨1, by decide⟩)

/-- Headline 3: Exact Unified `W(F_4)^+` Zero-Veto `M_pair^{canon}(S)` Limit & Closure Theorem
    over `UVNinth6 = ℤ[ζ_9][1/6]`. -/
theorem thm_uv_canonical_limit_bare_and_zeroveto :
    ((∀ l : Fin 12, ∃ g : UVWF4Elem, uvWF4Det g = 1 ∧ uvWF4LinePerm g 0 = l) ∧
      uvIsThreeSmooth 12 ∧ 12 ∣ 288 ∧
      uvMPairEmptyᵀ = uvMPairEmpty ∧
      uvMPairEmptyᴴ * uvMPairEmpty = 1 ∧
      uvMPairEmpty * uvMPairEmptyᴴ = 1 ∧
      (∀ i j : Fin 12,
        uvMPairEmpty i j = if i = j then 1 + UVNinth6.pairHop else UVNinth6.pairHop) ∧
      (∀ (v : Fin 12 → UVNinth6) (i : Fin 12),
        (12 : UVNinth6) * uvMPairEmpty.mulVec v i =
          mpair12 UVNinth6.zeta18 (fun k => if h : k < 12 then v ⟨k, h⟩ else 0) i.val)) ∧
    ((∀ g : UVWF4Elem, uvWF4Det g = 1 → uvWF4LinePerm g 0 = 0 →
        ∀ l : Fin 12, uvLineFrame (uvWF4LinePerm g l) = uvLineFrame 0 ↔ uvLineFrame l = uvLineFrame 0) ∧
      (∀ l : Fin 12, l ≠ 0 → uvLineFrame l = uvLineFrame 0 →
        ∃ g : UVWF4Elem, uvWF4Det g = 1 ∧ uvWF4LinePerm g 0 = 0 ∧ uvWF4LinePerm g 1 = l) ∧
      (∀ l : Fin 12, uvLineFrame l ≠ uvLineFrame 0 →
        ∃ g : UVWF4Elem, uvWF4Det g = 1 ∧ uvWF4LinePerm g 0 = 0 ∧ uvWF4LinePerm g 2 = l) ∧
      ((Finset.univ.filter fun i : Fin 11 => uvSingleSpecOrbit i = 0).card = 3 ∧
        (Finset.univ.filter fun i : Fin 11 => uvSingleSpecOrbit i = 1).card = 8)) ∧
    ((3 ∣ 288 ∧ 8 ∣ 288 ∧ uvIsThreeSmooth 3 ∧ uvIsThreeSmooth 8 ∧
        (3 : UVNinth6) * UVNinth6.inv3 = 1 ∧ (8 : UVNinth6) * UVNinth6.inv8 = 1) ∧
      uvMPairSingleSpecᵀ = uvMPairSingleSpec ∧
      uvMPairSingleSpecᴴ * uvMPairSingleSpec = 1 ∧
      uvMPairSingleSpec * uvMPairSingleSpecᴴ = 1 ∧
      uvMPairSingleSpec ⟨0, by decide⟩ ⟨9, by decide⟩ ≠ 0 ∧
      uvMPairSingleSpec ⟨1, by decide⟩ ⟨2, by decide⟩ ≠ 0) := by
  have hTrans12 : ∀ l : Fin 12, ∃ g : UVWF4Elem, uvWF4Det g = 1 ∧ uvWF4LinePerm g 0 = l := by
    intro l; refine ⟨uvTrans12Witness l, ?_⟩; revert l; decide
  have hInv12 : (12 : UVNinth6) * UVNinth6.inv12 = 1 := Quot.sound (by decide)
  have hInv3 : (3 : UVNinth6) * UVNinth6.inv3 = 1 := Quot.sound (by decide)
  have hInv8 : (8 : UVNinth6) * UVNinth6.inv8 = 1 := Quot.sound (by decide)
  have hReal12 : star UVNinth6.inv12 = UVNinth6.inv12 := Quot.sound (by decide)
  have hReal3 : star UVNinth6.inv3 = UVNinth6.inv3 := Quot.sound (by decide)
  have hReal8 : star UVNinth6.inv8 = UVNinth6.inv8 := Quot.sound (by decide)
  have hEmptyUnit := uv_orbit_mpair_sym_and_unitary (n := 12) (k := 1)
    (fun _ => (0 : Fin 1)) (fun _ => UVNinth6.inv12)
    (fun c => by fin_cases c; simpa using hInv12)
    (fun c => by fin_cases c; exact hReal12)
  have hEmptyEntry : ∀ i j : Fin 12,
      uvMPairEmpty i j = if i = j then 1 + UVNinth6.pairHop else UVNinth6.pairHop := by
    intro i j
    simp only [uvMPairEmpty, uvOrbitMPairMat, Matrix.of_apply, UVNinth6.pairHop]
    have hHop : (UVNinth6.zeta18 - 1) * UVNinth6.inv12 =
        UVNinth6.mul (UVNinth6.sub UVNinth6.zeta18 UVNinth6.one) UVNinth6.inv12 := rfl
    rw [hHop]; split_ifs <;> rfl
  have hEmptyBare : ∀ (v : Fin 12 → UVNinth6) (i : Fin 12),
      (12 : UVNinth6) * uvMPairEmpty.mulVec v i =
        mpair12 UVNinth6.zeta18 (fun k => if h : k < 12 then v ⟨k, h⟩ else 0) i.val := by
    intro v i
    have hSum12 : sum12 (fun k => if h : k < 12 then v ⟨k, h⟩ else (0 : UVNinth6)) =
        ∑ j : Fin 12, v j := by
      simp only [sum12, StarCommRing.sumN, Fin.sum_univ_def, List.finRange]
      change (((((((((((((0 : UVNinth6) + v 0) + v 1) + v 2) + v 3) + v 4) + v 5) + v 6) + v 7) +
        v 8) + v 9) + v 10) + v 11) =
        v 0 + (v 1 + (v 2 + (v 3 + (v 4 + (v 5 + (v 6 + (v 7 + (v 8 + (v 9 + (v 10 + (v 11 + 0)))))))))))
      ring
    have h12Hop : (12 : UVNinth6) * UVNinth6.pairHop = UVNinth6.zeta18 - 1 := by
      change (12 : UVNinth6) * ((UVNinth6.zeta18 - 1) * UVNinth6.inv12) = UVNinth6.zeta18 - 1
      calc (12 : UVNinth6) * ((UVNinth6.zeta18 - 1) * UVNinth6.inv12)
          = (UVNinth6.zeta18 - 1) * ((12 : UVNinth6) * UVNinth6.inv12) := by ring
        _ = (UVNinth6.zeta18 - 1) * 1 := by rw [hInv12]
        _ = UVNinth6.zeta18 - 1 := mul_one _
    have hMulVec : uvMPairEmpty.mulVec v i = v i + UVNinth6.pairHop * ∑ j : Fin 12, v j := by
      simp only [Matrix.mulVec, dotProduct, hEmptyEntry]
      have hSplit : ∀ j : Fin 12,
          (if i = j then (1 : UVNinth6) + UVNinth6.pairHop else UVNinth6.pairHop) * v j =
          (if i = j then v j else 0) + UVNinth6.pairHop * v j := by
        intro j; split_ifs <;> ring
      simp_rw [hSplit, Finset.sum_add_distrib, ← Finset.mul_sum]; simp
    have hTwelveR : (twelveR : UVNinth6) = (12 : UVNinth6) := Quot.sound (by decide)
    rw [hMulVec, mul_add, ← mul_assoc, h12Hop]
    change (12 : UVNinth6) * v i + (UVNinth6.zeta18 - 1) * ∑ j : Fin 12, v j =
      twelveR * (if h : i.val < 12 then v ⟨i.val, h⟩ else 0) +
        (UVNinth6.zeta18 - 1) * sum12 (fun k => if h : k < 12 then v ⟨k, h⟩ else 0)
    simp only [i.isLt, ↓reduceDIte, hSum12, hTwelveR]
  have hStabInv : ∀ g : UVWF4Elem, uvWF4Det g = 1 → uvWF4LinePerm g 0 = 0 →
      ∀ l : Fin 12, uvLineFrame (uvWF4LinePerm g l) = uvLineFrame 0 ↔ uvLineFrame l = uvLineFrame 0 := by
    intro g _ hFix0 l
    have h0 : uvLineFrame (uvWF4LinePerm g l) = uvLineFrame (uvWF4LinePerm g 0) ↔
        uvLineFrame l = uvLineFrame 0 := by
      unfold uvWF4LinePerm
      rw [uv_factors_preserve_frame_iff.2.2, uv_factors_preserve_frame_iff.2.1,
        uv_factors_preserve_frame_iff.1]
    rwa [hFix0] at h0
  have hStabTrans3 : ∀ l : Fin 12, l ≠ 0 → uvLineFrame l = uvLineFrame 0 →
      ∃ g : UVWF4Elem, uvWF4Det g = 1 ∧ uvWF4LinePerm g 0 = 0 ∧ uvWF4LinePerm g 1 = l := by
    intro l hl0 hF; refine ⟨uvStab0Witness l, ?_⟩; revert l hl0 hF; decide
  have hStabTrans8 : ∀ l : Fin 12, uvLineFrame l ≠ uvLineFrame 0 →
      ∃ g : UVWF4Elem, uvWF4Det g = 1 ∧ uvWF4LinePerm g 0 = 0 ∧ uvWF4LinePerm g 2 = l := by
    intro l hF; refine ⟨uvStab0Witness l, ?_⟩; revert l hF; decide
  have hCard3 : (Finset.univ.filter fun i : Fin 11 => uvSingleSpecOrbit i = 0).card = 3 := by decide
  have hCard8 : (Finset.univ.filter fun i : Fin 11 => uvSingleSpecOrbit i = 1).card = 8 := by decide
  have hSingleUnit := uv_orbit_mpair_sym_and_unitary (n := 11) (k := 2)
    uvSingleSpecOrbit ![UVNinth6.inv3, UVNinth6.inv8]
    (fun c => by fin_cases c <;> simp [hCard3, hCard8, hInv3, hInv8])
    (fun c => by fin_cases c <;> assumption)
  have hHop3Ne : uvMPairSingleSpec ⟨0, by decide⟩ ⟨9, by decide⟩ ≠ 0 := by
    intro h0
    have hz : UVNinth6.isZero (uvMPairSingleSpec ⟨0, by decide⟩ ⟨9, by decide⟩) := by rw [h0]; rfl
    have hNe : ¬ UVNinth6.isZero ((UVNinth6.zeta18 - 1) * UVNinth6.inv3) := by
      change ¬ Ninth.mul (Ninth.add (Ninth.scale 1 Ninth.zeta18) (Ninth.scale 1 (Ninth.neg Ninth.one)))
        (Ninth.ofInt 2) = Ninth.zero
      decide
    exact hNe (by simpa [uvMPairSingleSpec, uvOrbitMPairMat, uvSingleSpecOrbit, uvLineFrame] using hz)
  have hHop8Ne : uvMPairSingleSpec ⟨1, by decide⟩ ⟨2, by decide⟩ ≠ 0 := by
    intro h0
    have hz : UVNinth6.isZero (uvMPairSingleSpec ⟨1, by decide⟩ ⟨2, by decide⟩) := by rw [h0]; rfl
    have hNe : ¬ UVNinth6.isZero ((UVNinth6.zeta18 - 1) * UVNinth6.inv8) := by
      change ¬ Ninth.mul (Ninth.add (Ninth.scale 1 Ninth.zeta18) (Ninth.scale 1 (Ninth.neg Ninth.one)))
        (Ninth.ofInt 27) = Ninth.zero
      decide
    exact hNe (by simpa [uvMPairSingleSpec, uvOrbitMPairMat, uvSingleSpecOrbit, uvLineFrame] using hz)
  exact ⟨⟨hTrans12, ⟨2, 1, by norm_num⟩, by decide, hEmptyUnit.1, hEmptyUnit.2.1, hEmptyUnit.2.2,
      hEmptyEntry, hEmptyBare⟩,
    ⟨hStabInv, hStabTrans3, hStabTrans8, hCard3, hCard8⟩,
    ⟨⟨by decide, by decide, ⟨0, 1, by norm_num⟩, ⟨3, 0, by norm_num⟩, hInv3, hInv8⟩,
      hSingleUnit.1, hSingleUnit.2.1, hSingleUnit.2.2, hHop3Ne, hHop8Ne⟩⟩


/-! ## Section 4: 4D Euclidean `W(F_4)` Kills ALL Dimension-4 Traceless Lorentz-Violating Tensors -/

/-- Full 1,152-element `W(F_4)` Reynolds group average of any `4 × 4` rational tensor `T`. -/
def uvWF4Avg (T : Matrix (Fin 4) (Fin 4) ℚ) : Matrix (Fin 4) (Fin 4) ℚ :=
  (1 / 1152 : ℚ) • ∑ g : UVWF4Elem, uvWF4MatQ g * T * (uvWF4MatQ g)ᵀ

/-- Six explicit proper `W(D_4)^+ ⊂ W(F_4)^+` generators (`det = +1`):
    3 double sign flips and 3 Klein-4 even permutations `(0 1)(2 3)`, `(0 2)(1 3)`, `(0 3)(1 2)`. -/
def uvWD4PlusGen (k : Fin 6) : UVWF4Elem :=
  match k.val with
  | 0 => (⟨0, by decide⟩,  ⟨1, by decide⟩, ⟨0, by decide⟩)
  | 1 => (⟨0, by decide⟩,  ⟨2, by decide⟩, ⟨0, by decide⟩)
  | 2 => (⟨0, by decide⟩,  ⟨3, by decide⟩, ⟨0, by decide⟩)
  | 3 => (⟨7, by decide⟩,  ⟨0, by decide⟩, ⟨0, by decide⟩)
  | 4 => (⟨16, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩)
  | _ => (⟨23, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩)

private theorem uv_perm4_bijective (p : Fin 24) : Function.Bijective (uvPerm4 p) := by
  refine ⟨?_, ?_⟩
  · intro i j hEq; revert p i j hEq; decide
  · intro j; exact (by decide : ∀ (p : Fin 24) (k : Fin 4), ∃ i : Fin 4, uvPerm4 p i = k) p j

private theorem uv_signMatQ_orth (e : Fin 8) :
    uvSignMatQ e * (uvSignMatQ e)ᵀ = 1 ∧ (uvSignMatQ e)ᵀ * uvSignMatQ e = 1 := by
  have hSq : ∀ i : Fin 4, (uvEvenSign4 e i : ℚ) * (uvEvenSign4 e i : ℚ) = 1 := by
    intro i; fin_cases e <;> fin_cases i <;> simp [uvEvenSign4]
  constructor
  · ext i j
    by_cases hij : i = j
    · subst hij; simp [uvSignMatQ, Matrix.mul_apply, Matrix.diagonal_apply, hSq]
    · simp [uvSignMatQ, Matrix.mul_apply, Matrix.diagonal_apply, hij]
  · ext i j
    by_cases hij : i = j
    · subst hij; simp [uvSignMatQ, Matrix.mul_apply, Matrix.diagonal_apply, hSq]
    · simp [uvSignMatQ, Matrix.mul_apply, Matrix.diagonal_apply, hij]

private theorem uv_permMatQ_orth (p : Fin 24) :
    uvPermMatQ p * (uvPermMatQ p)ᵀ = 1 ∧ (uvPermMatQ p)ᵀ * uvPermMatQ p = 1 := by
  have hBij := uv_perm4_bijective p
  constructor
  · ext i j
    simp only [uvPermMatQ, Matrix.mul_apply, Matrix.transpose_apply, Matrix.of_apply, Matrix.one_apply]
    by_cases hij : i = j
    · subst hij; simp
    · have hNe : uvPerm4 p i ≠ uvPerm4 p j := fun h => hij (hBij.1 h)
      have hZ : ∀ k : Fin 4, (if k = uvPerm4 p i then (1 : ℚ) else 0) *
          (if k = uvPerm4 p j then (1 : ℚ) else 0) = 0 := by
        intro k; by_cases hk : k = uvPerm4 p i
        · subst hk; simp [hNe]
        · simp [hk]
      simp [hij, hZ]
  · ext i j
    simp only [uvPermMatQ, Matrix.mul_apply, Matrix.transpose_apply, Matrix.of_apply, Matrix.one_apply]
    obtain ⟨a, ha⟩ := hBij.2 i
    by_cases hij : i = j
    · subst hij
      rw [Finset.sum_eq_single a]
      · simp [ha]
      · intro b _ hba; have hNe : i ≠ uvPerm4 p b := by rw [← ha]; exact fun h => hba (hBij.1 h.symm)
        simp [hNe]
      · intro h; exact absurd (Finset.mem_univ a) h
    · have hZ : ∀ k : Fin 4, (if i = uvPerm4 p k then (1 : ℚ) else 0) *
          (if j = uvPerm4 p k then (1 : ℚ) else 0) = 0 := by
        intro k; by_cases hk : i = uvPerm4 p k
        · subst hk; simp [Ne.symm hij]
        · simp [hk]
      simp [hij, hZ]

private theorem uv_s3Mat2_orth_int :
    (∀ (c : Fin 6) (i j : Fin 4),
      uvS3Mat2 c i 0 * uvS3Mat2 c j 0 + uvS3Mat2 c i 1 * uvS3Mat2 c j 1 +
      uvS3Mat2 c i 2 * uvS3Mat2 c j 2 + uvS3Mat2 c i 3 * uvS3Mat2 c j 3 =
        if i = j then 4 else 0) ∧
    (∀ (c : Fin 6) (i j : Fin 4),
      uvS3Mat2 c 0 i * uvS3Mat2 c 0 j + uvS3Mat2 c 1 i * uvS3Mat2 c 1 j +
      uvS3Mat2 c 2 i * uvS3Mat2 c 2 j + uvS3Mat2 c 3 i * uvS3Mat2 c 3 j =
        if i = j then 4 else 0) := by
  decide

private theorem uv_s3MatQ_orth (c : Fin 6) :
    uvS3MatQ c * (uvS3MatQ c)ᵀ = 1 ∧ (uvS3MatQ c)ᵀ * uvS3MatQ c = 1 := by
  constructor
  · ext i j
    simp only [uvS3MatQ, Matrix.mul_apply, Matrix.transpose_apply, Matrix.of_apply,
      Matrix.one_apply, Fin.sum_univ_four]
    have hInt := uv_s3Mat2_orth_int.1 c i j
    have hQ : (((uvS3Mat2 c i 0 * uvS3Mat2 c j 0 + uvS3Mat2 c i 1 * uvS3Mat2 c j 1 +
        uvS3Mat2 c i 2 * uvS3Mat2 c j 2 + uvS3Mat2 c i 3 * uvS3Mat2 c j 3 : ℤ) : ℚ)) =
        ((if i = j then (4 : ℤ) else 0 : ℤ) : ℚ) := congrArg Int.cast hInt
    push_cast at hQ
    split_ifs at hQ ⊢ <;> linarith
  · ext i j
    simp only [uvS3MatQ, Matrix.mul_apply, Matrix.transpose_apply, Matrix.of_apply,
      Matrix.one_apply, Fin.sum_univ_four]
    have hInt := uv_s3Mat2_orth_int.2 c i j
    have hQ : (((uvS3Mat2 c 0 i * uvS3Mat2 c 0 j + uvS3Mat2 c 1 i * uvS3Mat2 c 1 j +
        uvS3Mat2 c 2 i * uvS3Mat2 c 2 j + uvS3Mat2 c 3 i * uvS3Mat2 c 3 j : ℤ) : ℚ)) =
        ((if i = j then (4 : ℤ) else 0 : ℤ) : ℚ) := congrArg Int.cast hInt
    push_cast at hQ
    split_ifs at hQ ⊢ <;> linarith

private theorem uv_wf4MatQ_orth (g : UVWF4Elem) :
    uvWF4MatQ g * (uvWF4MatQ g)ᵀ = 1 ∧ (uvWF4MatQ g)ᵀ * uvWF4MatQ g = 1 := by
  rcases uv_signMatQ_orth g.2.1 with ⟨hSL, hSR⟩
  rcases uv_permMatQ_orth g.1 with ⟨hPL, hPR⟩
  rcases uv_s3MatQ_orth g.2.2 with ⟨hCL, hCR⟩
  constructor
  · unfold uvWF4MatQ
    simp only [Matrix.transpose_mul, Matrix.mul_assoc]
    rw [← Matrix.mul_assoc (uvS3MatQ g.2.2), hCL, one_mul,
      ← Matrix.mul_assoc (uvPermMatQ g.1), hPL, one_mul, hSL]
  · unfold uvWF4MatQ
    simp only [Matrix.transpose_mul, Matrix.mul_assoc]
    rw [← Matrix.mul_assoc (uvSignMatQ g.2.1)ᵀ, hSR, one_mul,
      ← Matrix.mul_assoc (uvPermMatQ g.1)ᵀ, hPR, one_mul, hCR]

private theorem uv_wd4_gen_explicit :
    uvWF4MatQ (uvWD4PlusGen 0) = Matrix.diagonal ![1, 1, -1, -1] ∧
    uvWF4MatQ (uvWD4PlusGen 1) = Matrix.diagonal ![1, -1, 1, -1] ∧
    uvWF4MatQ (uvWD4PlusGen 2) = Matrix.diagonal ![1, -1, -1, 1] ∧
    uvWF4MatQ (uvWD4PlusGen 3) = !![0, 1, 0, 0; 1, 0, 0, 0; 0, 0, 0, 1; 0, 0, 1, 0] ∧
    uvWF4MatQ (uvWD4PlusGen 4) = !![0, 0, 1, 0; 0, 0, 0, 1; 1, 0, 0, 0; 0, 1, 0, 0] ∧
    uvWF4MatQ (uvWD4PlusGen 5) = !![0, 0, 0, 1; 0, 0, 1, 0; 0, 1, 0, 0; 1, 0, 0, 0] := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩ <;>
    (ext i j; fin_cases i <;> fin_cases j <;>
      simp [uvWF4MatQ, uvWD4PlusGen, uvSignMatQ, uvPermMatQ, uvS3MatQ, uvEvenSign4, uvPerm4,
        uvS3Mat2, Matrix.mul_apply, Fin.sum_univ_four])

private theorem uv_wd4_invariant_is_scalar (T : Matrix (Fin 4) (Fin 4) ℚ)
    (hInv : ∀ k : Fin 6, uvWF4MatQ (uvWD4PlusGen k) * T * (uvWF4MatQ (uvWD4PlusGen k))ᵀ = T) :
    T = (T.trace / 4) • (1 : Matrix (Fin 4) (Fin 4) ℚ) := by
  have hG := uv_wd4_gen_explicit
  have h0 := hInv 0; rw [hG.1] at h0
  have h1 := hInv 1; rw [hG.2.1] at h1
  have h3 := hInv 3; rw [hG.2.2.2.1] at h3
  have h4 := hInv 4; rw [hG.2.2.2.2.1] at h4
  have hOff : ∀ i j : Fin 4, i ≠ j → T i j = 0 := by
    intro i j hij
    have e0 := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℚ => M i j) h0
    have e1 := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℚ => M i j) h1
    fin_cases i <;> fin_cases j
    · exact absurd rfl hij
    · simp [Matrix.mul_apply, Fin.sum_univ_four] at e1 ⊢; linarith
    · simp [Matrix.mul_apply, Fin.sum_univ_four] at e0 ⊢; linarith
    · simp [Matrix.mul_apply, Fin.sum_univ_four] at e0 ⊢; linarith
    · simp [Matrix.mul_apply, Fin.sum_univ_four] at e1 ⊢; linarith
    · exact absurd rfl hij
    · simp [Matrix.mul_apply, Fin.sum_univ_four] at e0 ⊢; linarith
    · simp [Matrix.mul_apply, Fin.sum_univ_four] at e0 ⊢; linarith
    · simp [Matrix.mul_apply, Fin.sum_univ_four] at e0 ⊢; linarith
    · simp [Matrix.mul_apply, Fin.sum_univ_four] at e0 ⊢; linarith
    · exact absurd rfl hij
    · simp [Matrix.mul_apply, Fin.sum_univ_four] at e1 ⊢; linarith
    · simp [Matrix.mul_apply, Fin.sum_univ_four] at e0 ⊢; linarith
    · simp [Matrix.mul_apply, Fin.sum_univ_four] at e0 ⊢; linarith
    · simp [Matrix.mul_apply, Fin.sum_univ_four] at e1 ⊢; linarith
    · exact absurd rfl hij
  have hD01 : T 0 0 = T 1 1 := by
    have e := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℚ => M 0 0) h3
    simp [Matrix.mul_apply, Matrix.vecMul, dotProduct, Fin.sum_univ_four] at e; linarith
  have hD02 : T 0 0 = T 2 2 := by
    have e := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℚ => M 0 0) h4
    simp [Matrix.mul_apply, Matrix.vecMul, dotProduct, Fin.sum_univ_four] at e; linarith
  have hD13 : T 1 1 = T 3 3 := by
    have e := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℚ => M 1 1) h4
    simp [Matrix.mul_apply, Matrix.vecMul, dotProduct, Fin.sum_univ_four] at e; linarith
  have hTr : T.trace = 4 * T 0 0 := by
    simp only [Matrix.trace, Matrix.diag, Fin.sum_univ_four]; linarith
  ext i j
  by_cases hij : i = j
  · subst hij
    simp only [Matrix.smul_apply, smul_eq_mul, Matrix.one_apply_eq, mul_one, hTr]
    fin_cases i <;> simp <;> linarith
  · simp [hij, hOff i j hij]

private theorem uv_sign_avg_entry (X : Matrix (Fin 4) (Fin 4) ℚ) (i j : Fin 4) :
    (∑ e : Fin 8, (uvSignMatQ e * X * (uvSignMatQ e)ᵀ) i j) =
      if i = j then 8 * X i i else 0 := by
  have hTerm : ∀ e : Fin 8, (uvSignMatQ e * X * (uvSignMatQ e)ᵀ) i j =
      ((uvEvenSign4 e i * uvEvenSign4 e j : ℤ) : ℚ) * X i j := by
    intro e
    simp only [uvSignMatQ, Matrix.mul_apply, Matrix.transpose_apply, Matrix.diagonal_apply,
      Int.cast_mul]
    simp only [ite_mul, zero_mul, mul_ite, mul_zero, Finset.sum_ite_eq,
      Finset.mem_univ, ↓reduceIte]
    ring
  simp_rw [hTerm, ← Finset.sum_mul]
  have hSignSumAll : ∀ a b : Fin 4,
      (∑ e : Fin 8, (uvEvenSign4 e a * uvEvenSign4 e b : ℤ)) = if a = b then 8 else 0 := by
    decide
  have hSignSumQ : (∑ e : Fin 8, ((uvEvenSign4 e i * uvEvenSign4 e j : ℤ) : ℚ)) =
      if i = j then (8 : ℚ) else 0 := by
    have hCast : ((∑ e : Fin 8, uvEvenSign4 e i * uvEvenSign4 e j : ℤ) : ℚ) =
        ((if i = j then (8 : ℤ) else 0 : ℤ) : ℚ) := congrArg Int.cast (hSignSumAll i j)
    push_cast at hCast
    split_ifs at hCast ⊢ <;> simpa using hCast
  rw [hSignSumQ]
  split_ifs with h
  · subst h; rfl
  · simp

private theorem uv_perm_avg_diag (X : Matrix (Fin 4) (Fin 4) ℚ) (i : Fin 4) :
    (∑ p : Fin 24, (uvPermMatQ p * X * (uvPermMatQ p)ᵀ) i i) = 6 * X.trace := by
  have hTerm : ∀ p : Fin 24, (uvPermMatQ p * X * (uvPermMatQ p)ᵀ) i i =
      X (uvPerm4 p i) (uvPerm4 p i) := by
    intro p
    simp only [uvPermMatQ, Matrix.mul_apply, Matrix.transpose_apply, Matrix.of_apply]
    simp only [ite_mul, one_mul, zero_mul, mul_ite, mul_one, mul_zero, Finset.sum_ite_eq',
      Finset.mem_univ, ↓reduceIte]
  simp_rw [hTerm]
  have hFibAll : ∀ b a : Fin 4, (Finset.univ.filter fun p : Fin 24 => uvPerm4 p b = a).card = 6 := by
    decide
  have hFib : ∀ a : Fin 4, (Finset.univ.filter fun p : Fin 24 => uvPerm4 p i = a).card = 6 :=
    hFibAll i
  have hSplit : (∑ p : Fin 24, X (uvPerm4 p i) (uvPerm4 p i)) =
      ∑ a : Fin 4, ∑ _p ∈ Finset.univ.filter (fun p : Fin 24 => uvPerm4 p i = a), X a a := by
    rw [← Finset.sum_fiberwise_of_maps_to (g := fun p : Fin 24 => uvPerm4 p i)
      (fun _ _ => Finset.mem_univ _)]
    refine Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun p hp => ?_
    rw [(Finset.mem_filter.mp hp).2]
  rw [hSplit]
  simp_rw [Finset.sum_const, hFib, nsmul_eq_mul, ← Finset.mul_sum]
  rfl

private theorem uv_wf4MatQ_injective : Function.Injective uvWF4MatQ := by
  have hS3Sep : ∀ c1 c2 : Fin 6,
      (∀ i j : Fin 4,
        let v := uvS3Mat2 c2 i 0 * uvS3Mat2 c1 j 0 + uvS3Mat2 c2 i 1 * uvS3Mat2 c1 j 1 +
          uvS3Mat2 c2 i 2 * uvS3Mat2 c1 j 2 + uvS3Mat2 c2 i 3 * uvS3Mat2 c1 j 3
        v = 0 ∨ v = 4 ∨ v = -4) →
      (∏ i : Fin 4, ∑ j : Fin 4,
        (uvS3Mat2 c2 i 0 * uvS3Mat2 c1 j 0 + uvS3Mat2 c2 i 1 * uvS3Mat2 c1 j 1 +
          uvS3Mat2 c2 i 2 * uvS3Mat2 c1 j 2 + uvS3Mat2 c2 i 3 * uvS3Mat2 c1 j 3)) = 256 →
      c1 = c2 := by
    decide
  have hEvenProd : ∀ e : Fin 8, (∏ i : Fin 4, uvEvenSign4 e i) = 1 := by decide
  have hPermInj : ∀ p1 p2 : Fin 24, (∀ i : Fin 4, uvPerm4 p1 i = uvPerm4 p2 i) → p1 = p2 := by decide
  have hSignInj : ∀ e1 e2 : Fin 8, (∀ i : Fin 4, uvEvenSign4 e1 i = uvEvenSign4 e2 i) → e1 = e2 := by decide
  rintro ⟨p1, e1, c1⟩ ⟨p2, e2, c2⟩ hEq
  let W1 := uvSignMatQ e1 * uvPermMatQ p1
  let W2 := uvSignMatQ e2 * uvPermMatQ p2
  have hWEntry : ∀ (p : Fin 24) (e : Fin 8) (i j : Fin 4),
      (uvSignMatQ e * uvPermMatQ p) i j = if j = uvPerm4 p i then (uvEvenSign4 e i : ℚ) else 0 := by
    intro p e i j
    simp only [uvSignMatQ, uvPermMatQ, Matrix.mul_apply, Matrix.diagonal_apply, Matrix.of_apply]
    rw [Finset.sum_eq_single i]
    · simp
    · intro x _ hxi; simp [Ne.symm hxi]
    · intro h; exact absurd (Finset.mem_univ i) h
  have hWOrth : ∀ (p : Fin 24) (e : Fin 8),
      (uvSignMatQ e * uvPermMatQ p)ᵀ * (uvSignMatQ e * uvPermMatQ p) = 1 := by
    intro p e
    rw [Matrix.transpose_mul, Matrix.mul_assoc, ← Matrix.mul_assoc (uvSignMatQ e)ᵀ,
      (uv_signMatQ_orth e).2, one_mul, (uv_permMatQ_orth p).2]
  have hRel : W2ᵀ * W1 = uvS3MatQ c2 * (uvS3MatQ c1)ᵀ := by
    have hMul : W2ᵀ * (W1 * uvS3MatQ c1) * (uvS3MatQ c1)ᵀ =
        W2ᵀ * (W2 * uvS3MatQ c2) * (uvS3MatQ c1)ᵀ := by
      simpa only [W1, W2, uvWF4MatQ] using
        congrArg (fun M => W2ᵀ * M * (uvS3MatQ c1)ᵀ) hEq
    simp only [Matrix.mul_assoc] at hMul
    rw [(uv_s3MatQ_orth c1).1, Matrix.mul_one, ← Matrix.mul_assoc W2ᵀ W2, hWOrth p2 e2,
      one_mul] at hMul
    exact hMul
  have hBij2 := uv_perm4_bijective p2
  have hDEntry : ∀ i j : Fin 4,
      (W2ᵀ * W1) i j = ∑ k : Fin 4,
        if i = uvPerm4 p2 k ∧ j = uvPerm4 p1 k then
          ((uvEvenSign4 e2 k * uvEvenSign4 e1 k : ℤ) : ℚ)
        else 0 := by
    intro i j
    simp only [Matrix.mul_apply, Matrix.transpose_apply, W1, W2, hWEntry]
    refine Finset.sum_congr rfl fun k _ => ?_
    by_cases h1 : i = uvPerm4 p2 k <;> by_cases h2 : j = uvPerm4 p1 k <;> simp [h1, h2]
  have hS3Entry : ∀ i j : Fin 4,
      (uvS3MatQ c2 * (uvS3MatQ c1)ᵀ) i j =
        (((uvS3Mat2 c2 i 0 * uvS3Mat2 c1 j 0 + uvS3Mat2 c2 i 1 * uvS3Mat2 c1 j 1 +
          uvS3Mat2 c2 i 2 * uvS3Mat2 c1 j 2 + uvS3Mat2 c2 i 3 * uvS3Mat2 c1 j 3 : ℤ) : ℚ) / 4) := by
    intro i j
    simp only [uvS3MatQ, Matrix.mul_apply, Matrix.transpose_apply, Matrix.of_apply, Fin.sum_univ_four]
    push_cast; ring
  have hEntries4 : ∀ i j : Fin 4,
      let v := uvS3Mat2 c2 i 0 * uvS3Mat2 c1 j 0 + uvS3Mat2 c2 i 1 * uvS3Mat2 c1 j 1 +
        uvS3Mat2 c2 i 2 * uvS3Mat2 c1 j 2 + uvS3Mat2 c2 i 3 * uvS3Mat2 c1 j 3
      v = 0 ∨ v = 4 ∨ v = -4 := by
    intro i j
    obtain ⟨k0, hk0⟩ := hBij2.2 i
    have hMat := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℚ => M i j) hRel
    rw [hDEntry, hS3Entry] at hMat
    have hSingle : (∑ k : Fin 4,
        if i = uvPerm4 p2 k ∧ j = uvPerm4 p1 k then
          ((uvEvenSign4 e2 k * uvEvenSign4 e1 k : ℤ) : ℚ)
        else 0) = if j = uvPerm4 p1 k0 then ((uvEvenSign4 e2 k0 * uvEvenSign4 e1 k0 : ℤ) : ℚ) else 0 := by
      rw [Finset.sum_eq_single k0]
      · simp [hk0]
      · intro k _ hkne
        have hNe : i ≠ uvPerm4 p2 k := by rw [← hk0]; exact fun h => hkne (hBij2.1 h.symm)
        simp [hNe]
      · intro h; exact absurd (Finset.mem_univ k0) h
    rw [hSingle] at hMat
    have hSignVal : ∀ e : Fin 8, ∀ k : Fin 4, uvEvenSign4 e k = 1 ∨ uvEvenSign4 e k = -1 := by decide
    have hIntCast : ∀ x y : ℤ, (x : ℚ) = (y : ℚ) → x = y := fun _ _ h => Int.cast_injective h
    by_cases hj : j = uvPerm4 p1 k0
    · subst hj
      simp only [↓reduceIte] at hMat
      rcases hSignVal e2 k0 with h2 | h2 <;> rcases hSignVal e1 k0 with h1 | h1
      · right; left; exact hIntCast _ _ (by rw [h1, h2] at hMat; push_cast at hMat ⊢; linarith)
      · right; right; exact hIntCast _ _ (by rw [h1, h2] at hMat; push_cast at hMat ⊢; linarith)
      · right; right; exact hIntCast _ _ (by rw [h1, h2] at hMat; push_cast at hMat ⊢; linarith)
      · right; left; exact hIntCast _ _ (by rw [h1, h2] at hMat; push_cast at hMat ⊢; linarith)
    · simp only [hj, ↓reduceIte] at hMat
      left; exact hIntCast _ _ (by push_cast at hMat ⊢; linarith)
  have hRowProd : (∏ i : Fin 4, ∑ j : Fin 4,
      (uvS3Mat2 c2 i 0 * uvS3Mat2 c1 j 0 + uvS3Mat2 c2 i 1 * uvS3Mat2 c1 j 1 +
        uvS3Mat2 c2 i 2 * uvS3Mat2 c1 j 2 + uvS3Mat2 c2 i 3 * uvS3Mat2 c1 j 3)) = 256 := by
    have hRowQ : ∀ i : Fin 4,
        (∑ j : Fin 4, (W2ᵀ * W1) i j) =
          ∑ k : Fin 4, if i = uvPerm4 p2 k then ((uvEvenSign4 e2 k * uvEvenSign4 e1 k : ℤ) : ℚ) else 0 := by
      intro i
      simp_rw [hDEntry]
      rw [Finset.sum_comm]
      refine Finset.sum_congr rfl fun k _ => ?_
      by_cases hi : i = uvPerm4 p2 k
      · simp [hi]
      · simp [hi]
    have hProdD : (∏ i : Fin 4, ∑ j : Fin 4, (W2ᵀ * W1) i j) = 1 := by
      simp_rw [hRowQ]
      have hPermProd : ∀ (f : Fin 4 → ℚ),
          (∏ i : Fin 4, ∑ k : Fin 4, if i = uvPerm4 p2 k then f k else 0) = ∏ k : Fin 4, f k := by
        intro f
        let σ : Equiv.Perm (Fin 4) := Equiv.ofBijective (uvPerm4 p2) hBij2
        have hEach : ∀ i : Fin 4,
            (∑ k : Fin 4, if i = uvPerm4 p2 k then f k else 0) = f (σ.symm i) := by
          intro i
          rw [Finset.sum_eq_single (σ.symm i)]
          · have hAp : uvPerm4 p2 (σ.symm i) = i := σ.apply_symm_apply i
            simp [hAp]
          · intro k _ hkne
            have hNe : i ≠ uvPerm4 p2 k := fun h => hkne (by
              have : σ k = i := h.symm
              rw [← this, σ.symm_apply_apply])
            simp [hNe]
          · intro h; exact absurd (Finset.mem_univ _) h
        simp_rw [hEach]
        exact Fintype.prod_equiv σ.symm _ _ fun _ => rfl
      rw [hPermProd]
      simp only [Int.cast_mul, Finset.prod_mul_distrib]
      have hCastProd : ∀ e : Fin 8, (∏ k : Fin 4, (uvEvenSign4 e k : ℚ)) = 1 := by
        intro e
        have h := congrArg (Int.cast : ℤ → ℚ) (hEvenProd e)
        simpa using h
      rw [hCastProd e2, hCastProd e1, mul_one]
    have hProdCast : (((∏ i : Fin 4, ∑ j : Fin 4,
        (uvS3Mat2 c2 i 0 * uvS3Mat2 c1 j 0 + uvS3Mat2 c2 i 1 * uvS3Mat2 c1 j 1 +
          uvS3Mat2 c2 i 2 * uvS3Mat2 c1 j 2 + uvS3Mat2 c2 i 3 * uvS3Mat2 c1 j 3)) : ℤ) : ℚ) =
        (256 : ℚ) := by
      have hRow4 : ∀ i : Fin 4,
          (((∑ j : Fin 4,
            (uvS3Mat2 c2 i 0 * uvS3Mat2 c1 j 0 + uvS3Mat2 c2 i 1 * uvS3Mat2 c1 j 1 +
              uvS3Mat2 c2 i 2 * uvS3Mat2 c1 j 2 + uvS3Mat2 c2 i 3 * uvS3Mat2 c1 j 3)) : ℤ) : ℚ) =
          4 * ∑ j : Fin 4, (W2ᵀ * W1) i j := by
        intro i
        rw [Finset.mul_sum, Int.cast_sum]
        refine Finset.sum_congr rfl fun j _ => ?_
        have hMat := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℚ => M i j) hRel
        rw [hS3Entry] at hMat
        linarith
      rw [Int.cast_prod]
      simp_rw [hRow4, Finset.prod_mul_distrib, Finset.prod_const, Finset.card_univ, Fintype.card_fin,
        hProdD]
      norm_num
    exact Int.cast_injective hProdCast
  have hC : c1 = c2 := hS3Sep c1 c2 hEntries4 hRowProd
  subst hC
  have hWEq : W1 = W2 := by
    have hMul := congrArg (fun M => M * (uvS3MatQ c1)ᵀ) hEq
    simpa only [W1, W2, uvWF4MatQ, Matrix.mul_assoc, (uv_s3MatQ_orth c1).1, Matrix.mul_one] using hMul
  have hP : p1 = p2 := by
    apply hPermInj
    intro i
    have hi := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℚ => M i (uvPerm4 p1 i)) hWEq
    simp only [W1, W2, hWEntry, ↓reduceIte] at hi
    by_contra hNe
    simp only [hNe, ↓reduceIte] at hi
    have hSignNe0 : ∀ e : Fin 8, ∀ a : Fin 4, uvEvenSign4 e a ≠ 0 := by decide
    exact hSignNe0 e1 i (by simpa using hi)
  subst hP
  have hE : e1 = e2 := by
    apply hSignInj
    intro i
    have hi := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℚ => M i (uvPerm4 p1 i)) hWEq
    simp only [W1, W2, hWEntry, ↓reduceIte] at hi
    exact Int.cast_injective hi
  subst hE
  rfl

private theorem uv_det_fin4_eq_sum {R : Type*} [CommRing R] (M : Matrix (Fin 4) (Fin 4) R) :
    M.det =
      M 0 0 * (M 1 1 * (M 2 2 * M 3 3 - M 2 3 * M 3 2) - M 1 2 * (M 2 1 * M 3 3 - M 2 3 * M 3 1) +
        M 1 3 * (M 2 1 * M 3 2 - M 2 2 * M 3 1)) -
      M 0 1 * (M 1 0 * (M 2 2 * M 3 3 - M 2 3 * M 3 2) - M 1 2 * (M 2 0 * M 3 3 - M 2 3 * M 3 0) +
        M 1 3 * (M 2 0 * M 3 2 - M 2 2 * M 3 0)) +
      M 0 2 * (M 1 0 * (M 2 1 * M 3 3 - M 2 3 * M 3 1) - M 1 1 * (M 2 0 * M 3 3 - M 2 3 * M 3 0) +
        M 1 3 * (M 2 0 * M 3 1 - M 2 1 * M 3 0)) -
      M 0 3 * (M 1 0 * (M 2 1 * M 3 2 - M 2 2 * M 3 1) - M 1 1 * (M 2 0 * M 3 2 - M 2 2 * M 3 0) +
        M 1 2 * (M 2 0 * M 3 1 - M 2 1 * M 3 0)) := by
  rw [Matrix.det_succ_row_zero, Fin.sum_univ_four]
  simp only [Matrix.submatrix_apply, Matrix.det_fin_three, Fin.succ_zero_eq_one, Fin.succ_one_eq_two,
    Fin.val_zero, Fin.val_one, Fin.val_two, pow_zero, pow_one, Fin.succAbove]
  norm_num
  ring

private theorem uv_wf4MatQ_det (g : UVWF4Elem) :
    (uvWF4MatQ g).det = (uvWF4Det g : ℚ) := by
  rcases g with ⟨p, e, c⟩
  unfold uvWF4MatQ uvWF4Det
  rw [Matrix.det_mul, Matrix.det_mul]
  have hDetSign : (uvSignMatQ e).det = 1 := by
    rw [uvSignMatQ, Matrix.det_diagonal, Fin.prod_univ_four]
    have hInt : (uvEvenSign4 e 0 * uvEvenSign4 e 1 * uvEvenSign4 e 2 * uvEvenSign4 e 3 : ℤ) = 1 := by
      revert e; decide
    have hQ := congrArg (Int.cast : ℤ → ℚ) hInt
    simpa [mul_assoc] using hQ
  have hDetPerm : (uvPermMatQ p).det = (uvPerm4Det p : ℚ) := by
    let Pz : Matrix (Fin 4) (Fin 4) ℤ := Matrix.of fun i j => if j = uvPerm4 p i then 1 else 0
    have hMap : uvPermMatQ p = (Int.castRingHom ℚ).mapMatrix Pz := by
      ext i j; simp [uvPermMatQ, Pz]
    rw [hMap, ← RingHom.map_det (Int.castRingHom ℚ) Pz]
    have hPzDet : Pz.det = uvPerm4Det p := by
      rw [uv_det_fin4_eq_sum]
      change (let M := fun i j : Fin 4 => if j = uvPerm4 p i then (1 : ℤ) else 0
        M 0 0 * (M 1 1 * (M 2 2 * M 3 3 - M 2 3 * M 3 2) - M 1 2 * (M 2 1 * M 3 3 - M 2 3 * M 3 1) +
          M 1 3 * (M 2 1 * M 3 2 - M 2 2 * M 3 1)) -
        M 0 1 * (M 1 0 * (M 2 2 * M 3 3 - M 2 3 * M 3 2) - M 1 2 * (M 2 0 * M 3 3 - M 2 3 * M 3 0) +
          M 1 3 * (M 2 0 * M 3 2 - M 2 2 * M 3 0)) +
        M 0 2 * (M 1 0 * (M 2 1 * M 3 3 - M 2 3 * M 3 1) - M 1 1 * (M 2 0 * M 3 3 - M 2 3 * M 3 0) +
          M 1 3 * (M 2 0 * M 3 1 - M 2 1 * M 3 0)) -
        M 0 3 * (M 1 0 * (M 2 1 * M 3 2 - M 2 2 * M 3 1) - M 1 1 * (M 2 0 * M 3 2 - M 2 2 * M 3 0) +
          M 1 2 * (M 2 0 * M 3 1 - M 2 1 * M 3 0))) = uvPerm4Det p
      revert p; decide
    rw [hPzDet]; rfl
  have hDetS3 : (uvS3MatQ c).det = (uvS3Det c : ℚ) := by
    have hScale : uvS3MatQ c = (1 / 2 : ℚ) • (Int.castRingHom ℚ).mapMatrix (uvS3Mat2 c) := by
      ext i j; simp [uvS3MatQ, div_eq_inv_mul]
    rw [hScale, Matrix.det_smul, Fintype.card_fin, ← RingHom.map_det (Int.castRingHom ℚ) (uvS3Mat2 c)]
    have hS3Int : (uvS3Mat2 c).det = 16 * uvS3Det c := by
      clear hScale
      rw [uv_det_fin4_eq_sum]
      revert c; decide
    rw [hS3Int]
    change (1 / 2 : ℚ) ^ 4 * ((16 * uvS3Det c : ℤ) : ℚ) = (uvS3Det c : ℚ)
    push_cast
    ring
  rw [hDetSign, hDetPerm, hDetS3, one_mul, Int.cast_mul]

private theorem uv_wf4MatQ_preserves_d4 (g : UVWF4Elem) (a : Fin 24) :
    ∃ b : Fin 24, (uvWF4MatQ g).mulVec (uvD4RootQ a) = uvD4RootQ b := by
  have hS3 : ∀ (c : Fin 6) (x : Fin 24), ∃ y : Fin 24,
      ∀ i : Fin 4, uvS3Mat2 c i 0 * uvD4Root x 0 + uvS3Mat2 c i 1 * uvD4Root x 1 +
        uvS3Mat2 c i 2 * uvD4Root x 2 + uvS3Mat2 c i 3 * uvD4Root x 3 = 2 * uvD4Root y i := by
    decide
  have hPerm : ∀ (p : Fin 24) (x : Fin 24), ∃ y : Fin 24,
      ∀ i : Fin 4, uvD4Root x (uvPerm4 p i) = uvD4Root y i := by
    decide
  have hSign : ∀ (e : Fin 8) (x : Fin 24), ∃ y : Fin 24,
      ∀ i : Fin 4, uvEvenSign4 e i * uvD4Root x i = uvD4Root y i := by
    decide
  rcases g with ⟨p, e, c⟩
  obtain ⟨b1, hb1⟩ := hS3 c a
  obtain ⟨b2, hb2⟩ := hPerm p b1
  obtain ⟨b3, hb3⟩ := hSign e b2
  refine ⟨b3, ?_⟩
  unfold uvWF4MatQ
  rw [← Matrix.mulVec_mulVec, ← Matrix.mulVec_mulVec]
  have hStep1 : (uvS3MatQ c).mulVec (uvD4RootQ a) = uvD4RootQ b1 := by
    funext i
    simp only [uvS3MatQ, uvD4RootQ, Matrix.mulVec, dotProduct, Matrix.of_apply, Fin.sum_univ_four]
    have hQ := congrArg (Int.cast : ℤ → ℚ) (hb1 i)
    push_cast at hQ
    linarith
  have hStep2 : (uvPermMatQ p).mulVec (uvD4RootQ b1) = uvD4RootQ b2 := by
    funext i
    simp only [uvPermMatQ, uvD4RootQ, Matrix.mulVec, dotProduct, Matrix.of_apply,
      ite_mul, one_mul, zero_mul, Finset.sum_ite_eq', Finset.mem_univ, ↓reduceIte]
    exact congrArg (Int.cast : ℤ → ℚ) (hb2 i)
  have hStep3 : (uvSignMatQ e).mulVec (uvD4RootQ b2) = uvD4RootQ b3 := by
    funext i
    simp only [uvSignMatQ, uvD4RootQ, Matrix.mulVec_diagonal]
    have hQ := congrArg (Int.cast : ℤ → ℚ) (hb3 i)
    simpa using hQ
  rw [hStep1, hStep2, hStep3]

/-- Headline 4: 4D Euclidean `W(F_4)` Kills ALL Dimension-4 Traceless Lorentz-Violating Tensors
    (with certified faithfulness, exact determinant `±1`, and exact `D_4`-root closure). -/
theorem thm_u3_euclidean_wf4_kills_dim4_lv_tensor :
    (Fintype.card UVWF4Elem = 1152 ∧
      Function.Injective uvWF4MatQ ∧
      (∀ g : UVWF4Elem, uvWF4MatQ g * (uvWF4MatQ g)ᵀ = 1) ∧
      (∀ g : UVWF4Elem, (uvWF4MatQ g).det = (uvWF4Det g : ℚ)) ∧
      (∀ g : UVWF4Elem, ∀ a : Fin 24, ∃ b : Fin 24,
        (uvWF4MatQ g).mulVec (uvD4RootQ a) = uvD4RootQ b) ∧
      (∀ k : Fin 6, uvWF4Det (uvWD4PlusGen k) = 1)) ∧
    (∀ T : Matrix (Fin 4) (Fin 4) ℚ,
      Tᵀ = T → T.trace = 0 →
      (∀ k : Fin 6, uvWF4MatQ (uvWD4PlusGen k) * T * (uvWF4MatQ (uvWD4PlusGen k))ᵀ = T) →
      T = 0) ∧
    (∀ T : Matrix (Fin 4) (Fin 4) ℚ,
      Tᵀ = T → T.trace = 0 →
      (∀ g : UVWF4Elem, uvWF4Det g = 1 → uvWF4MatQ g * T * (uvWF4MatQ g)ᵀ = T) →
      T = 0) ∧
    (∀ T : Matrix (Fin 4) (Fin 4) ℚ,
      uvWF4Avg T = (T.trace / 4) • (1 : Matrix (Fin 4) (Fin 4) ℚ)) ∧
    (∀ T : Matrix (Fin 4) (Fin 4) ℚ, T.trace = 0 → uvWF4Avg T = 0) := by
  have hCard1152 : Fintype.card UVWF4Elem = 1152 := by
    simp only [UVWF4Elem, Fintype.card_prod, Fintype.card_fin]
  have hDet1 : ∀ k : Fin 6, uvWF4Det (uvWD4PlusGen k) = 1 := by decide
  have hKill6 : ∀ T : Matrix (Fin 4) (Fin 4) ℚ,
      Tᵀ = T → T.trace = 0 →
      (∀ k : Fin 6, uvWF4MatQ (uvWD4PlusGen k) * T * (uvWF4MatQ (uvWD4PlusGen k))ᵀ = T) →
      T = 0 := by
    intro T _ hTr hInv
    have hSc := uv_wd4_invariant_is_scalar T hInv
    rw [hTr] at hSc; simpa using hSc
  have hKillWF4 : ∀ T : Matrix (Fin 4) (Fin 4) ℚ,
      Tᵀ = T → T.trace = 0 →
      (∀ g : UVWF4Elem, uvWF4Det g = 1 → uvWF4MatQ g * T * (uvWF4MatQ g)ᵀ = T) →
      T = 0 :=
    fun T hSym hTr hInv => hKill6 T hSym hTr fun k => hInv (uvWD4PlusGen k) (hDet1 k)
  have hAvgEq : ∀ T : Matrix (Fin 4) (Fin 4) ℚ,
      uvWF4Avg T = (T.trace / 4) • (1 : Matrix (Fin 4) (Fin 4) ℚ) := by
    intro T
    ext i j
    simp only [uvWF4Avg, Matrix.smul_apply, smul_eq_mul, Matrix.sum_apply, Matrix.one_apply]
    simp_rw [Fintype.sum_prod_type]
    have hReassoc : ∀ (p : Fin 24) (e : Fin 8) (c : Fin 6),
        (uvWF4MatQ (p, e, c) * T * (uvWF4MatQ (p, e, c))ᵀ) i j =
        (uvSignMatQ e * (uvPermMatQ p * (uvS3MatQ c * T * (uvS3MatQ c)ᵀ) * (uvPermMatQ p)ᵀ) *
          (uvSignMatQ e)ᵀ) i j := by
      intro p e c; unfold uvWF4MatQ
      simp only [Matrix.transpose_mul, Matrix.mul_assoc]
    simp_rw [hReassoc]
    have hSwap :
        (∑ p : Fin 24, ∑ e : Fin 8, ∑ c : Fin 6,
          (uvSignMatQ e * (uvPermMatQ p * (uvS3MatQ c * T * (uvS3MatQ c)ᵀ) * (uvPermMatQ p)ᵀ) *
            (uvSignMatQ e)ᵀ) i j) =
        ∑ c : Fin 6, ∑ p : Fin 24, ∑ e : Fin 8,
          (uvSignMatQ e * (uvPermMatQ p * (uvS3MatQ c * T * (uvS3MatQ c)ᵀ) * (uvPermMatQ p)ᵀ) *
            (uvSignMatQ e)ᵀ) i j := by
      trans (∑ p : Fin 24, ∑ c : Fin 6, ∑ e : Fin 8,
          (uvSignMatQ e * (uvPermMatQ p * (uvS3MatQ c * T * (uvS3MatQ c)ᵀ) * (uvPermMatQ p)ᵀ) *
            (uvSignMatQ e)ᵀ) i j)
      · refine Finset.sum_congr rfl fun p _ => Finset.sum_comm
      · exact Finset.sum_comm
    rw [hSwap]
    simp_rw [uv_sign_avg_entry]
    by_cases hij : i = j
    · subst hij
      simp only [↓reduceIte, ← Finset.mul_sum]
      have hEachC : ∀ c : Fin 6,
          (∑ p : Fin 24, (uvPermMatQ p * (uvS3MatQ c * T * (uvS3MatQ c)ᵀ) * (uvPermMatQ p)ᵀ) i i) =
          6 * T.trace := by
        intro c
        rw [uv_perm_avg_diag]
        have hTrC : (uvS3MatQ c * T * (uvS3MatQ c)ᵀ).trace = T.trace := by
          rw [Matrix.trace_mul_comm, ← Matrix.mul_assoc, (uv_s3MatQ_orth c).2, one_mul]
        rw [hTrC]
      simp_rw [hEachC, Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
      ring
    · simp [hij]
  refine ⟨⟨hCard1152, uv_wf4MatQ_injective, fun g => (uv_wf4MatQ_orth g).1, uv_wf4MatQ_det,
      uv_wf4MatQ_preserves_d4, hDet1⟩, hKill6, hKillWF4, hAvgEq, ?_⟩
  intro T hTr; rw [hAvgEq T, hTr]; simp


/-! ## Section 5: Gate `U3` Sharp No-Go — Fixed-Foliation `O_h` Preserves Dim-4 Collins-Perez Tensor -/

/-- All `6` spatial permutations of `{1, 2, 3}` fixing coordinate `0`. -/
def uvSpatialPerm3 (p : Fin 6) : Fin 4 → Fin 4 :=
  match p.val with
  | 0 => ![0, 1, 2, 3]
  | 1 => ![0, 1, 3, 2]
  | 2 => ![0, 2, 1, 3]
  | 3 => ![0, 2, 3, 1]
  | 4 => ![0, 3, 1, 2]
  | _ => ![0, 3, 2, 1]

/-- All `8` spatial sign flips `(1, ε₁, ε₂, ε₃) ∈ {1} × {±1}^3` fixing coordinate `0`. -/
def uvSpatialSign3 (s : Fin 8) (i : Fin 4) : ℚ :=
  match i.val with
  | 0 => 1
  | 1 => if s.val % 2 = 0 then 1 else -1
  | 2 => if (s.val / 2) % 2 = 0 then 1 else -1
  | _ => if (s.val / 4) % 2 = 0 then 1 else -1

/-- Full `48`-element spatial octahedral stabilizer `O_h = W(B_3) = Stab_{W(F_4)}(e_0)` over `ℚ`. -/
def uvOhMat (p : Fin 6) (s : Fin 8) : Matrix (Fin 4) (Fin 4) ℚ :=
  Matrix.of fun i j => if j = uvSpatialPerm3 p i then uvSpatialSign3 s i else 0

/-- Canonical dimension-4 preferred-foliation Collins-Perez tensor `T_CP = diag(3, -1, -1, -1)`. -/
def uvCPTensor : Matrix (Fin 4) (Fin 4) ℚ :=
  Matrix.diagonal ![3, -1, -1, -1]

/-- Space-time `0 ↔ 1` reflection `(p=6, e=0, c=0) ∈ W(F_4)` exchanging time axis `e_0` and space `e_1`. -/
def uvSwap01Elem : UVWF4Elem := (⟨6, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩)

/-- Traceless symmetric preferred-foliation tensor `T(n)_{ij} = 4 n_i n_j - ‖n‖^2 δ_{ij}` for ANY
    fixed foliation / staircase normal `n : Fin 4 → ℚ` (covers `(1,0,0,0)`, `(1,1,0,0)`, `(1,1,1,1)`). -/
def uvNormalTensor (n : Fin 4 → ℚ) : Matrix (Fin 4) (Fin 4) ℚ :=
  let q := ∑ a : Fin 4, (n a) ^ 2
  Matrix.of fun i j => 4 * n i * n j - (if i = j then q else 0)

private theorem uv_spatialPerm3_bijective (p : Fin 6) : Function.Bijective (uvSpatialPerm3 p) := by
  refine ⟨?_, ?_⟩
  · intro i j hEq; revert p i j hEq; decide
  · intro j; exact (by decide : ∀ (p : Fin 6) (k : Fin 4), ∃ i : Fin 4, uvSpatialPerm3 p i = k) p j

private theorem uv_oh_col0 (p : Fin 6) (s : Fin 8) (k : Fin 4) :
    uvOhMat p s k 0 = if k = 0 then 1 else 0 := by
  have h0 : uvSpatialPerm3 p 0 = 0 := by fin_cases p <;> rfl
  have hNe0 : ∀ a : Fin 4, a ≠ 0 → (0 : Fin 4) ≠ uvSpatialPerm3 p a := by
    intro a ha hEq; exact ha ((uv_spatialPerm3_bijective p).1 (hEq.symm.trans h0.symm))
  simp only [uvOhMat, Matrix.of_apply]
  fin_cases k
  · simp [h0, uvSpatialSign3]
  · simp [hNe0 1 (by decide)]
  · simp [hNe0 2 (by decide)]
  · simp [hNe0 3 (by decide)]

private theorem uv_oh_orth_and_fix (p : Fin 6) (s : Fin 8) :
    uvOhMat p s * (uvOhMat p s)ᵀ = 1 ∧
    (uvOhMat p s).mulVec ![1, 0, 0, 0] = ![1, 0, 0, 0] := by
  constructor
  · ext i j
    simp only [uvOhMat, Matrix.mul_apply, Matrix.transpose_apply, Matrix.of_apply, Matrix.one_apply]
    have hInj := (uv_spatialPerm3_bijective p).1
    by_cases hij : i = j
    · subst hij
      have hSq : uvSpatialSign3 s i * uvSpatialSign3 s i = 1 := by
        fin_cases s <;> fin_cases i <;> simp [uvSpatialSign3]
      simp [hSq]
    · have hNe : uvSpatialPerm3 p i ≠ uvSpatialPerm3 p j := fun h => hij (hInj h)
      have hZ : ∀ k : Fin 4,
          (if k = uvSpatialPerm3 p i then uvSpatialSign3 s i else 0) *
          (if k = uvSpatialPerm3 p j then uvSpatialSign3 s j else 0) = 0 := by
        intro k; by_cases hk : k = uvSpatialPerm3 p i
        · subst hk; simp [hNe]
        · simp [hk]
      simp [hij, hZ]
  · funext i
    simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_four, uv_oh_col0]
    fin_cases i <;> simp

private theorem uv_oh_preserves_cp (p : Fin 6) (s : Fin 8) :
    uvOhMat p s * uvCPTensor * (uvOhMat p s)ᵀ = uvCPTensor := by
  have hOrth := (uv_oh_orth_and_fix p s).1
  have hDecomp : uvCPTensor = (4 : ℚ) • Matrix.of (fun i j : Fin 4 => if i = 0 ∧ j = 0 then (1 : ℚ) else 0) - 1 := by
    ext i j; fin_cases i <;> fin_cases j <;> simp [uvCPTensor]; norm_num
  have hFixE0 : uvOhMat p s * Matrix.of (fun i j : Fin 4 => if i = 0 ∧ j = 0 then (1 : ℚ) else 0) *
      (uvOhMat p s)ᵀ = Matrix.of (fun i j : Fin 4 => if i = 0 ∧ j = 0 then (1 : ℚ) else 0) := by
    ext i j
    simp only [Matrix.mul_apply, Matrix.transpose_apply, Matrix.of_apply, Fin.sum_univ_four]
    fin_cases i <;> fin_cases j <;> simp [uv_oh_col0]
  rw [hDecomp, Matrix.mul_sub, Matrix.sub_mul, Matrix.mul_smul, Matrix.smul_mul, hFixE0,
    Matrix.mul_one, hOrth]

private def uvSpatialSign3Z (s : Fin 8) (i : Fin 4) : ℤ :=
  match i.val with
  | 0 => 1
  | 1 => if s.val % 2 = 0 then 1 else -1
  | 2 => if (s.val / 2) % 2 = 0 then 1 else -1
  | _ => if (s.val / 4) % 2 = 0 then 1 else -1

private theorem uv_spatialSign3_eq_cast (s : Fin 8) (i : Fin 4) :
    uvSpatialSign3 s i = (uvSpatialSign3Z s i : ℚ) := by
  fin_cases s <;> fin_cases i <;> simp [uvSpatialSign3, uvSpatialSign3Z]

private def uvOhToWF4 (p : Fin 6) (s : Fin 8) : UVWF4Elem :=
  let oddPar : Bool := ((s.val % 2) + ((s.val / 2) % 2) + ((s.val / 4) % 2)) % 2 = 1
  let c : Fin 6 := if oddPar then ⟨3, by decide⟩ else ⟨0, by decide⟩
  let b1 : ℤ := uvSpatialSign3Z s 1 * (if oddPar && uvSpatialPerm3 p 1 == 3 then -1 else 1)
  let b2 : ℤ := uvSpatialSign3Z s 2 * (if oddPar && uvSpatialPerm3 p 2 == 3 then -1 else 1)
  let e : Fin 8 :=
    if b1 == 1 && b2 == 1 then ⟨0, by decide⟩
    else if b1 == 1 && b2 == -1 then ⟨1, by decide⟩
    else if b1 == -1 && b2 == 1 then ⟨2, by decide⟩
    else ⟨3, by decide⟩
  (⟨p.val, by omega⟩, e, c)

private theorem uv_oh_mem_wf4 (p : Fin 6) (s : Fin 8) :
    uvWF4MatQ (uvOhToWF4 p s) = uvOhMat p s := by
  have hEntryInt : ∀ (p : Fin 6) (s : Fin 8) (i j : Fin 4),
      let g := uvOhToWF4 p s
      uvEvenSign4 g.2.1 i * uvS3Mat2 g.2.2 (uvPerm4 g.1 i) j =
        if j = uvSpatialPerm3 p i then 2 * uvSpatialSign3Z s i else 0 := by
    decide
  ext i j
  simp only [uvWF4MatQ, uvSignMatQ, uvPermMatQ, uvS3MatQ, uvOhMat, uv_spatialSign3_eq_cast,
    Matrix.mul_apply, Matrix.diagonal_apply, Matrix.of_apply]
  have hInner : ∀ x : Fin 4,
      (∑ y : Fin 4, (if i = y then (uvEvenSign4 (uvOhToWF4 p s).2.1 i : ℚ) else 0) *
        (if x = uvPerm4 (uvOhToWF4 p s).1 y then (1 : ℚ) else 0)) =
      if x = uvPerm4 (uvOhToWF4 p s).1 i then (uvEvenSign4 (uvOhToWF4 p s).2.1 i : ℚ) else 0 := by
    intro x
    rw [Finset.sum_eq_single i]
    · simp
    · intro y _ hyi; simp [Ne.symm hyi]
    · intro h; exact absurd (Finset.mem_univ i) h
  simp_rw [hInner]
  have hLhs : (∑ x : Fin 4,
      (if x = uvPerm4 (uvOhToWF4 p s).1 i then (uvEvenSign4 (uvOhToWF4 p s).2.1 i : ℚ) else 0) *
        ((uvS3Mat2 (uvOhToWF4 p s).2.2 x j : ℚ) / 2)) =
      ((uvEvenSign4 (uvOhToWF4 p s).2.1 i : ℚ) *
        (uvS3Mat2 (uvOhToWF4 p s).2.2 (uvPerm4 (uvOhToWF4 p s).1 i) j : ℚ)) / 2 := by
    rw [Finset.sum_eq_single (uvPerm4 (uvOhToWF4 p s).1 i)]
    · simp only [↓reduceIte]; ring
    · intro x _ hx; simp [hx]
    · intro h; exact absurd (Finset.mem_univ _) h
  rw [hLhs]
  have hQ := congrArg (Int.cast : ℤ → ℚ) (hEntryInt p s i j)
  split_ifs at hQ ⊢
  · push_cast at hQ; linarith
  · push_cast at hQ; linarith

/-- Headline 5: Sharp Gate `U3` Fixed-Foliation Collins-Perez No-Go & Dichotomy Theorem
    (certifying explicit subgroup membership `O_h ⊂ W(F_4)` inside `uvWF4MatQ`). -/
theorem thm_u3_discrete_beat_foliation_allows_dim4_cp_tensor :
    (Fintype.card (Fin 6 × Fin 8) = 48 ∧
      Function.Injective (fun ps : Fin 6 × Fin 8 => uvOhMat ps.1 ps.2) ∧
      (∀ (p : Fin 6) (s : Fin 8), ∃ g : UVWF4Elem, uvWF4MatQ g = uvOhMat p s) ∧
      (∀ (p : Fin 6) (s : Fin 8),
        uvOhMat p s * (uvOhMat p s)ᵀ = 1 ∧
        (uvOhMat p s).mulVec ![1, 0, 0, 0] = ![1, 0, 0, 0])) ∧
    (uvCPTensorᵀ = uvCPTensor ∧ uvCPTensor.trace = 0 ∧ uvCPTensor ≠ 0 ∧ uvCPTensor 0 0 = 3 ∧
      ∀ (p : Fin 6) (s : Fin 8), uvOhMat p s * uvCPTensor * (uvOhMat p s)ᵀ = uvCPTensor) ∧
    (∀ T : Matrix (Fin 4) (Fin 4) ℚ, Tᵀ = T → T.trace = 0 →
      ((∀ (p : Fin 6) (s : Fin 8), uvOhMat p s * T * (uvOhMat p s)ᵀ = T) ↔
        ∃ c : ℚ, T = c • uvCPTensor)) ∧
    (uvWF4MatQ uvSwap01Elem * uvCPTensor * (uvWF4MatQ uvSwap01Elem)ᵀ = Matrix.diagonal ![-1, 3, -1, -1] ∧
      uvWF4MatQ uvSwap01Elem * uvCPTensor * (uvWF4MatQ uvSwap01Elem)ᵀ ≠ uvCPTensor) ∧
    (∀ n : Fin 4 → ℚ, (∃ a : Fin 4, n a ≠ 0) →
      (uvNormalTensor n)ᵀ = uvNormalTensor n ∧
      (uvNormalTensor n).trace = 0 ∧
      uvNormalTensor n ≠ 0 ∧
      (∀ R : Matrix (Fin 4) (Fin 4) ℚ, R * Rᵀ = 1 →
        (R.mulVec n = n ∨ R.mulVec n = -n) →
        R * uvNormalTensor n * Rᵀ = uvNormalTensor n)) := by
  have hInj : Function.Injective (fun ps : Fin 6 × Fin 8 => uvOhMat ps.1 ps.2) := by
    rintro ⟨p1, s1⟩ ⟨p2, s2⟩ hEq
    have hEntry : ∀ i j : Fin 4, uvOhMat p1 s1 i j = uvOhMat p2 s2 i j :=
      fun i j => congrArg (fun M : Matrix (Fin 4) (Fin 4) ℚ => M i j) hEq
    have hP : p1 = p2 := by
      have hPermEq : ∀ i : Fin 4, uvSpatialPerm3 p1 i = uvSpatialPerm3 p2 i := by
        intro i
        have hi := hEntry i (uvSpatialPerm3 p1 i)
        simp only [uvOhMat, Matrix.of_apply, ↓reduceIte] at hi
        by_contra hNe
        simp only [hNe, ↓reduceIte] at hi
        fin_cases s1 <;> fin_cases i <;> simp [uvSpatialSign3] at hi
      have hPermInj : ∀ a b : Fin 6, (∀ i : Fin 4, uvSpatialPerm3 a i = uvSpatialPerm3 b i) → a = b := by
        decide
      exact hPermInj p1 p2 hPermEq
    subst hP
    have hS : s1 = s2 := by
      have hSigEq : ∀ i : Fin 4, uvSpatialSign3 s1 i = uvSpatialSign3 s2 i := by
        intro i; have hi := hEntry i (uvSpatialPerm3 p1 i); simpa [uvOhMat] using hi
      have h1 := hSigEq 1; have h2 := hSigEq 2; have h3 := hSigEq 3
      fin_cases s1 <;> fin_cases s2 <;> (try rfl) <;>
        (simp [uvSpatialSign3] at h1 h2 h3; linarith)
    exact Prod.ext rfl hS
  have hCPSym : uvCPTensorᵀ = uvCPTensor := by
    ext i j; fin_cases i <;> fin_cases j <;> simp [uvCPTensor]
  have hCPTr : uvCPTensor.trace = 0 := by
    simp [uvCPTensor, Matrix.trace, Matrix.diag, Fin.sum_univ_four]; norm_num
  have hCP00 : uvCPTensor 0 0 = 3 := by simp [uvCPTensor]
  have hCPNe : uvCPTensor ≠ 0 := by
    intro h0; have h := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℚ => M 0 0) h0
    rw [hCP00] at h; norm_num at h
  have hChar : ∀ T : Matrix (Fin 4) (Fin 4) ℚ, Tᵀ = T → T.trace = 0 →
      ((∀ (p : Fin 6) (s : Fin 8), uvOhMat p s * T * (uvOhMat p s)ᵀ = T) ↔
        ∃ c : ℚ, T = c • uvCPTensor) := by
    intro T _ hTr
    constructor
    · intro hInv
      have hS1 := hInv ⟨0, by decide⟩ ⟨1, by decide⟩
      have hS2 := hInv ⟨0, by decide⟩ ⟨2, by decide⟩
      have hS4 := hInv ⟨0, by decide⟩ ⟨4, by decide⟩
      have hP12 := hInv ⟨2, by decide⟩ ⟨0, by decide⟩
      have hP13 := hInv ⟨4, by decide⟩ ⟨0, by decide⟩
      have hOff : ∀ i j : Fin 4, i ≠ j → T i j = 0 := by
        intro i j hij
        have e1 := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℚ => M i j) hS1
        have e2 := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℚ => M i j) hS2
        have e4 := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℚ => M i j) hS4
        fin_cases i <;> fin_cases j
        · exact absurd rfl hij
        · simp [uvOhMat, uvSpatialPerm3, uvSpatialSign3, Matrix.mul_apply] at e1 ⊢; linarith
        · simp [uvOhMat, uvSpatialPerm3, uvSpatialSign3, Matrix.mul_apply] at e2 ⊢; linarith
        · simp [uvOhMat, uvSpatialPerm3, uvSpatialSign3, Matrix.mul_apply] at e4 ⊢; linarith
        · simp [uvOhMat, uvSpatialPerm3, uvSpatialSign3, Matrix.mul_apply] at e1 ⊢; linarith
        · exact absurd rfl hij
        · simp [uvOhMat, uvSpatialPerm3, uvSpatialSign3, Matrix.mul_apply] at e1 ⊢; linarith
        · simp [uvOhMat, uvSpatialPerm3, uvSpatialSign3, Matrix.mul_apply] at e1 ⊢; linarith
        · simp [uvOhMat, uvSpatialPerm3, uvSpatialSign3, Matrix.mul_apply] at e2 ⊢; linarith
        · simp [uvOhMat, uvSpatialPerm3, uvSpatialSign3, Matrix.mul_apply] at e1 ⊢; linarith
        · exact absurd rfl hij
        · simp [uvOhMat, uvSpatialPerm3, uvSpatialSign3, Matrix.mul_apply] at e2 ⊢; linarith
        · simp [uvOhMat, uvSpatialPerm3, uvSpatialSign3, Matrix.mul_apply] at e4 ⊢; linarith
        · simp [uvOhMat, uvSpatialPerm3, uvSpatialSign3, Matrix.mul_apply] at e1 ⊢; linarith
        · simp [uvOhMat, uvSpatialPerm3, uvSpatialSign3, Matrix.mul_apply] at e2 ⊢; linarith
        · exact absurd rfl hij
      have h12 : T 1 1 = T 2 2 := by
        have e := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℚ => M 1 1) hP12
        simp [uvOhMat, uvSpatialPerm3, uvSpatialSign3, Matrix.mul_apply] at e; linarith
      have h13 : T 1 1 = T 3 3 := by
        have e := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℚ => M 1 1) hP13
        simp [uvOhMat, uvSpatialPerm3, uvSpatialSign3, Matrix.mul_apply] at e; linarith
      have hTrSum : T 0 0 + T 1 1 + T 2 2 + T 3 3 = 0 := by
        simpa [Matrix.trace, Matrix.diag, Fin.sum_univ_four] using hTr
      refine ⟨-T 1 1, ?_⟩
      ext i j
      by_cases hij : i = j
      · subst hij; fin_cases i <;> simp [uvCPTensor] <;> linarith
      · simp [uvCPTensor, hij, hOff i j hij]
    · rintro ⟨c, rfl⟩ p s
      rw [Matrix.mul_smul, Matrix.smul_mul, uv_oh_preserves_cp p s]
  have hSwap01Mat : uvWF4MatQ uvSwap01Elem =
      !![0, 1, 0, 0; 1, 0, 0, 0; 0, 0, 1, 0; 0, 0, 0, 1] := by
    ext i j; fin_cases i <;> fin_cases j <;>
      simp [uvWF4MatQ, uvSwap01Elem, uvSignMatQ, uvPermMatQ, uvS3MatQ, uvEvenSign4, uvPerm4,
        uvS3Mat2, Matrix.mul_apply, Fin.sum_univ_four]
  have hSwap01Img : uvWF4MatQ uvSwap01Elem * uvCPTensor * (uvWF4MatQ uvSwap01Elem)ᵀ =
      Matrix.diagonal ![-1, 3, -1, -1] := by
    rw [hSwap01Mat]
    ext i j; fin_cases i <;> fin_cases j <;>
      simp [uvCPTensor, Matrix.mul_apply, Matrix.vecMul, dotProduct, Fin.sum_univ_four]
  have hSwap01Ne : uvWF4MatQ uvSwap01Elem * uvCPTensor * (uvWF4MatQ uvSwap01Elem)ᵀ ≠ uvCPTensor := by
    rw [hSwap01Img]; intro h0
    have h := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℚ => M 0 0) h0
    simp [uvCPTensor] at h; norm_num at h
  have hNormal : ∀ n : Fin 4 → ℚ, (∃ a : Fin 4, n a ≠ 0) →
      (uvNormalTensor n)ᵀ = uvNormalTensor n ∧
      (uvNormalTensor n).trace = 0 ∧
      uvNormalTensor n ≠ 0 ∧
      (∀ R : Matrix (Fin 4) (Fin 4) ℚ, R * Rᵀ = 1 →
        (R.mulVec n = n ∨ R.mulVec n = -n) →
        R * uvNormalTensor n * Rᵀ = uvNormalTensor n) := by
    intro n ⟨a0, ha0⟩
    have hqPos : 0 < ∑ a : Fin 4, (n a) ^ 2 := by
      refine Finset.sum_pos' (fun a _ => sq_nonneg (n a)) ⟨a0, Finset.mem_univ a0, ?_⟩
      exact sq_pos_of_ne_zero ha0
    refine ⟨?_, ?_, ?_, ?_⟩
    · ext i j; simp only [uvNormalTensor, Matrix.transpose_apply, Matrix.of_apply]
      by_cases hij : i = j
      · subst hij; ring
      · simp [hij, Ne.symm hij]; ring
    · simp only [uvNormalTensor, Matrix.trace, Matrix.diag, Matrix.of_apply, ↓reduceIte,
        Fin.sum_univ_four]; ring
    · intro h0
      have hQuad : ∑ i : Fin 4, ∑ j : Fin 4, n i * (uvNormalTensor n i j) * n j =
          3 * (∑ a : Fin 4, (n a) ^ 2) ^ 2 := by
        simp [uvNormalTensor, Fin.sum_univ_four]; ring
      rw [h0] at hQuad
      simp only [Matrix.zero_apply, mul_zero, zero_mul, Finset.sum_const_zero] at hQuad
      have hPos : 0 < 3 * (∑ a : Fin 4, (n a) ^ 2) ^ 2 := by positivity
      linarith
    · intro R hOrth hFix
      have hOuter : R * Matrix.of (fun i j : Fin 4 => n i * n j) * Rᵀ =
          Matrix.of (fun i j : Fin 4 => n i * n j) := by
        ext i j; simp only [Matrix.mul_apply, Matrix.transpose_apply, Matrix.of_apply]
        have hFac : (∑ k : Fin 4, (∑ l : Fin 4, R i l * (n l * n k)) * R j k) =
            (R.mulVec n i) * (R.mulVec n j) := by
          simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_four]; ring
        rw [hFac]
        rcases hFix with hP | hM
        · rw [hP]
        · rw [hM]; simp
      have hSplit : uvNormalTensor n =
          (4 : ℚ) • Matrix.of (fun i j : Fin 4 => n i * n j) -
          (∑ a : Fin 4, (n a) ^ 2) • (1 : Matrix (Fin 4) (Fin 4) ℚ) := by
        ext i j; simp [uvNormalTensor, Matrix.one_apply]; ring
      rw [hSplit, Matrix.mul_sub, Matrix.sub_mul, Matrix.mul_smul, Matrix.smul_mul,
        Matrix.mul_smul, Matrix.smul_mul, hOuter, Matrix.mul_one, hOrth]
  exact ⟨⟨by decide, hInj, fun p s => ⟨uvOhToWF4 p s, uv_oh_mem_wf4 p s⟩, uv_oh_orth_and_fix⟩,
    ⟨hCPSym, hCPTr, hCPNe, hCP00, uv_oh_preserves_cp⟩,
    hChar, ⟨hSwap01Img, hSwap01Ne⟩, hNormal⟩


/-! ## Section 6: Exact `B-41` Bare-`U` Cusp Dispersion & `1/32` Screen-Leak Certificate -/

/-- Exact `S`-sector singlet slot weight `w_S = 1/24` on the 24-slot 24-cell dock. -/
def uvCuspSingletWeight : ℚ := 1 / 24

/-- Exact `D`-sector Clifford partner slot weight `w_D(b) = ‖r_b‖^2 / 48` on `uvD4Root b`. -/
def uvCuspPartnerWeight (b : Fin 24) : ℚ := (uvDot4 (uvD4Root b) (uvD4Root b) : ℚ) / 48

/-- Exact bare-`U` half-coin keep/flip rational probabilities `|D_diag|^2 = 3/4`, `|D_off|^2 = 1/4`
    derived directly from `Vibe.Rule.halfCoin2`. -/
def uvHalfCoinProbDiag : ℚ := (Eis.normSq halfCoin2.m00 : ℚ) / 4
def uvHalfCoinProbOff  : ℚ := (Eis.normSq halfCoin2.m01 : ℚ) / 4

/-- Exact bare-`U` full-coin transmission/reflection probabilities `|C_diag|^2 = 1/4`, `|C_off|^2 = 3/4`
    derived directly from `Vibe.Rule.coin2 = halfCoin2^2 / 2`. -/
def uvFullCoinProbDiag : ℚ := (Eis.normSq coin2.m00 : ℚ) / 4
def uvFullCoinProbOff  : ℚ := (Eis.normSq coin2.m01 : ℚ) / 4

/-- Exact 2-step full-coin squared matrix probabilities `|(C^2)_diag|^2`, `|(C^2)_off|^2`. -/
def uvCoin2StepProbDiag : ℚ := (Eis.normSq (Mat2Eis.mul coin2 coin2).m00 : ℚ) / 16
def uvCoin2StepProbOff  : ℚ := (Eis.normSq (Mat2Eis.mul coin2 coin2).m01 : ℚ) / 16

/-- Exact `O^+(4,1)` Minkowski horosphere height `-⟨v_cusp, k_a(c_0)⟩ = 6 - 2 ∑_μ r_{a,μ}`
    for the null cusp ideal vertex `v_cusp = (1, 1, 1, 1, 2)` (`1^2+1^2+1^2+1^2 - 2^2 = 0`),
    base center `c_0 = (0, 0, 0, 0, 1)`, and reflected neighbor center `k_a(c_0) = (2 r_a, 3)`.
    Height `2` marks the `6` along-layer `{4,3,4}` facets; heights `6` (`12` facets) and `10`
    (`6` opposite facets) mark the `18` down-into-bulk facets. -/
def uvCuspFacetHeight (a : Fin 24) : ℤ :=
  6 - 2 * (uvD4Root a 0 + uvD4Root a 1 + uvD4Root a 2 + uvD4Root a 3)

/-- Headline 6: Exact `B-41` Bare-`U` Cusp Dispersion, Bloch `v_max^2 = 1/4` Velocity Bound &
    `1/32` Screen-Leak Rational Weight-Sum Certificate.
    Scope note: certifies (i) exact `D`/`C`/`C^2` coin probabilities from `Vibe.Rule`,
    (ii) the exact real 1D Bloch velocity-squared identity and sharp ceiling `v(k)^2 ≤ 1/4`
    for `cos E(k) = (1/2) cos k` (attaining `v_max^2 = 1/4` iff `cos k = 0`, at `k = π/2`), and
    (iii) the exact rational weight sum `18 × (1/24) × (2/48) = 1/32` vs along-layer `1/96` from
    the 24-cell `{4,3,4}` cusp height split (`6, 12, 6`) and singlet/partner weights (`1/24`,
    `‖r_b‖^2/48`), paired with the explicit `192 × 192` `Cl(4)` projector construction `Q_S, Q_D`
    in `test/verify/canonical-uv-rule-and-lorentz-bridge.ts`. -/
theorem thm_u3_b41_cusp_screen_leak_exact :
    (Mat2Eis.mul halfCoin2 halfCoin2 = Mat2Eis.scale 2 coin2 ∧
      uvHalfCoinProbDiag = 3 / 4 ∧ uvHalfCoinProbOff = 1 / 4 ∧
      uvHalfCoinProbDiag + uvHalfCoinProbOff = 1 ∧
      uvFullCoinProbDiag = 1 / 4 ∧ uvFullCoinProbOff = 3 / 4 ∧
      uvFullCoinProbDiag + uvFullCoinProbOff = 1 ∧
      uvCoin2StepProbDiag = 1 / 4 ∧ uvCoin2StepProbOff = 3 / 4 ∧
      uvFullCoinProbDiag ^ 2 = 1 / 16 ∧
      uvFullCoinProbDiag * uvFullCoinProbOff = 3 / 16 ∧
      uvFullCoinProbDiag * uvFullCoinProbOff + uvFullCoinProbOff ^ 2 = 3 / 4 ∧
      uvFullCoinProbDiag ^ 2 + uvFullCoinProbDiag * uvFullCoinProbOff +
        (uvFullCoinProbDiag * uvFullCoinProbOff + uvFullCoinProbOff ^ 2) = 1) ∧
    ((∀ k : ℝ,
        0 < 4 - (Real.cos k) ^ 2 ∧
        ((1 / 2 : ℝ) * Real.sin k) ^ 2 / (1 - ((1 / 2 : ℝ) * Real.cos k) ^ 2) =
          (Real.sin k) ^ 2 / (4 - (Real.cos k) ^ 2) ∧
        (Real.sin k) ^ 2 / (4 - (Real.cos k) ^ 2) ≤ 1 / 4 ∧
        ((Real.sin k) ^ 2 / (4 - (Real.cos k) ^ 2) = 1 / 4 ↔ Real.cos k = 0)) ∧
      (Real.sin (Real.pi / 2)) ^ 2 / (4 - (Real.cos (Real.pi / 2)) ^ 2) = 1 / 4) ∧
    ((∀ b : Fin 24, uvDot4 (uvD4Root b) (uvD4Root b) = 2 ∧ uvCuspPartnerWeight b = 1 / 24 ∧
        uvCuspSingletWeight * uvCuspPartnerWeight b = 1 / 576) ∧
      ((1 : ℤ) ^ 2 + 1 ^ 2 + 1 ^ 2 + 1 ^ 2 - 2 ^ 2 = 0) ∧
      (Finset.univ.filter fun a : Fin 24 => uvCuspFacetHeight a = 2).card = 6 ∧
      (Finset.univ.filter fun a : Fin 24 => uvCuspFacetHeight a = 6).card = 12 ∧
      (Finset.univ.filter fun a : Fin 24 => uvCuspFacetHeight a = 10).card = 6 ∧
      (Finset.univ.filter fun a : Fin 24 => uvCuspFacetHeight a ≠ 2).card = 18 ∧
      (∑ a ∈ Finset.univ.filter (fun a : Fin 24 => uvCuspFacetHeight a ≠ 2),
        uvCuspSingletWeight * uvCuspPartnerWeight a) = 1 / 32 ∧
      (∑ a ∈ Finset.univ.filter (fun a : Fin 24 => uvCuspFacetHeight a = 2),
        uvCuspSingletWeight * uvCuspPartnerWeight a) = 1 / 96 ∧
      (∑ a : Fin 24, uvCuspSingletWeight * uvCuspPartnerWeight a) = 1 / 24 ∧
      ((1 / 32 : ℚ) + (1 / 96 : ℚ) = 1 / 24 ∧ (1 / 32 : ℚ) / (1 / 96 : ℚ) = 3)) := by
  have hNorm2 : ∀ b : Fin 24, uvDot4 (uvD4Root b) (uvD4Root b) = 2 := by decide
  have hSlotW : ∀ b : Fin 24, uvDot4 (uvD4Root b) (uvD4Root b) = 2 ∧ uvCuspPartnerWeight b = 1 / 24 ∧
      uvCuspSingletWeight * uvCuspPartnerWeight b = 1 / 576 := by
    intro b; have hn := hNorm2 b
    refine ⟨hn, ?_, ?_⟩
    · simp [uvCuspPartnerWeight, hn]; norm_num
    · simp [uvCuspSingletWeight, uvCuspPartnerWeight, hn]; norm_num
  have hAlongCard : (Finset.univ.filter fun a : Fin 24 => uvCuspFacetHeight a = 2).card = 6 := by decide
  have hDiagCard : (Finset.univ.filter fun a : Fin 24 => uvCuspFacetHeight a = 6).card = 12 := by decide
  have hOppCard : (Finset.univ.filter fun a : Fin 24 => uvCuspFacetHeight a = 10).card = 6 := by decide
  have hDownCard : (Finset.univ.filter fun a : Fin 24 => uvCuspFacetHeight a ≠ 2).card = 18 := by decide
  have hDownSum :
      (∑ a ∈ Finset.univ.filter (fun a : Fin 24 => uvCuspFacetHeight a ≠ 2),
        uvCuspSingletWeight * uvCuspPartnerWeight a) = 1 / 32 := by
    have hEq : ∀ a ∈ Finset.univ.filter (fun a : Fin 24 => uvCuspFacetHeight a ≠ 2),
        uvCuspSingletWeight * uvCuspPartnerWeight a = (1 / 576 : ℚ) :=
      fun a _ => (hSlotW a).2.2
    rw [Finset.sum_congr rfl hEq, Finset.sum_const, hDownCard, nsmul_eq_mul]; norm_num
  have hAlongSum :
      (∑ a ∈ Finset.univ.filter (fun a : Fin 24 => uvCuspFacetHeight a = 2),
        uvCuspSingletWeight * uvCuspPartnerWeight a) = 1 / 96 := by
    have hEq : ∀ a ∈ Finset.univ.filter (fun a : Fin 24 => uvCuspFacetHeight a = 2),
        uvCuspSingletWeight * uvCuspPartnerWeight a = (1 / 576 : ℚ) :=
      fun a _ => (hSlotW a).2.2
    rw [Finset.sum_congr rfl hEq, Finset.sum_const, hAlongCard, nsmul_eq_mul]; norm_num
  have hTotSum : (∑ a : Fin 24, uvCuspSingletWeight * uvCuspPartnerWeight a) = 1 / 24 := by
    have hEq : ∀ a ∈ (Finset.univ : Finset (Fin 24)),
        uvCuspSingletWeight * uvCuspPartnerWeight a = (1 / 576 : ℚ) :=
      fun a _ => (hSlotW a).2.2
    rw [Finset.sum_congr rfl hEq, Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
    norm_num
  have hD0 : uvHalfCoinProbDiag = 3 / 4 := by
    simp [uvHalfCoinProbDiag, halfCoin2, Eis.normSq]
  have hD1 : uvHalfCoinProbOff = 1 / 4 := by
    simp [uvHalfCoinProbOff, halfCoin2, Eis.normSq]
  have hC0 : uvFullCoinProbDiag = 1 / 4 := by
    simp [uvFullCoinProbDiag, coin2, Eis.normSq]
  have hC1 : uvFullCoinProbOff = 3 / 4 := by
    simp [uvFullCoinProbOff, coin2, Eis.normSq]
  have hC20 : uvCoin2StepProbDiag = 1 / 4 := by
    simp [uvCoin2StepProbDiag, coin2, Mat2Eis.mul, Eis.add, Eis.mul, Eis.normSq]; norm_num
  have hC21 : uvCoin2StepProbOff = 3 / 4 := by
    simp [uvCoin2StepProbOff, coin2, Mat2Eis.mul, Eis.add, Eis.mul, Eis.normSq]; norm_num
  have hBlochAll : ∀ k : ℝ,
      0 < 4 - (Real.cos k) ^ 2 ∧
      ((1 / 2 : ℝ) * Real.sin k) ^ 2 / (1 - ((1 / 2 : ℝ) * Real.cos k) ^ 2) =
        (Real.sin k) ^ 2 / (4 - (Real.cos k) ^ 2) ∧
      (Real.sin k) ^ 2 / (4 - (Real.cos k) ^ 2) ≤ 1 / 4 ∧
      ((Real.sin k) ^ 2 / (4 - (Real.cos k) ^ 2) = 1 / 4 ↔ Real.cos k = 0) := by
    intro k
    have hTrig : (Real.sin k) ^ 2 + (Real.cos k) ^ 2 = 1 := Real.sin_sq_add_cos_sq k
    have hDenPos : 0 < 4 - (Real.cos k) ^ 2 := by nlinarith [sq_nonneg (Real.sin k)]
    have hDenNe : 4 - (Real.cos k) ^ 2 ≠ 0 := ne_of_gt hDenPos
    have hHalfDenNe : 1 - ((1 / 2 : ℝ) * Real.cos k) ^ 2 ≠ 0 := by nlinarith [sq_nonneg (Real.sin k)]
    refine ⟨hDenPos, ?_, ?_, ?_⟩
    · rw [div_eq_div_iff hHalfDenNe hDenNe]; ring
    · rw [div_le_div_iff₀ hDenPos (by norm_num : (0 : ℝ) < 4)]
      nlinarith [sq_nonneg (Real.cos k)]
    · rw [div_eq_iff hDenNe]
      constructor
      · intro hEq
        have hCosSq : (Real.cos k) ^ 2 = 0 := by linarith
        exact sq_eq_zero_iff.mp hCosSq
      · intro hC0k
        have hSinSq : (Real.sin k) ^ 2 = 1 := by rw [hC0k] at hTrig; linarith
        rw [hC0k, hSinSq]; norm_num
  have hBlochMax : (Real.sin (Real.pi / 2)) ^ 2 / (4 - (Real.cos (Real.pi / 2)) ^ 2) = 1 / 4 := by
    rw [Real.sin_pi_div_two, Real.cos_pi_div_two]; norm_num
  refine ⟨⟨thm2_halfCoin_sq_eq_coin, hD0, hD1, ?_, hC0, hC1, ?_, hC20, hC21, ?_, ?_, ?_, ?_⟩,
    ⟨hBlochAll, hBlochMax⟩,
    ⟨hSlotW, by norm_num, hAlongCard, hDiagCard, hOppCard, hDownCard, hDownSum, hAlongSum, hTotSum,
      by norm_num, by norm_num⟩⟩
  · rw [hD0, hD1]; norm_num
  · rw [hC0, hC1]; norm_num
  · rw [hC0]; norm_num
  · rw [hC0, hC1]; norm_num
  · rw [hC0, hC1]; norm_num
  · rw [hC0, hC1]; norm_num

end Vibe

end
