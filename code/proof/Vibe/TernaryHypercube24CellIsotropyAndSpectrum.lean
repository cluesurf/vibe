module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.BigOperators.Ring.Finset
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Fintype.Card
public import Mathlib.Data.Fintype.Pi
public import Mathlib.Data.Fintype.Prod
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.Nat.Prime.Basic
public import Mathlib.Data.Nat.Totient
public import Mathlib.Data.Rat.Defs
public import Mathlib.Data.ZMod.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.Base.D4Roots

import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.NormNum.Prime
import Mathlib.Tactic.Ring

/-!
# Ternary 4-Cube Shells, Unique 24-Cell Fourth-Order Isotropy, Graph Spectrum, and Anti-Numerology Scope

Scope: Five constructive algebraic, combinatorial, spectral, and real-analytic theorems formalizing the `{-1, 0, +1}^4` shell decomposition, unique single-shell fourth-order `SO(4)` isotropy of the 24-cell (`D_4` root shell), adjacency action on the five distance-class matrices plus degree-5 minimal polynomial and trace-moment system of the 24-cell graph, three-orthoplex balanced 3-coloring and `ZMod 3` `27 = 3 + 24` decomposition with cyclotomic invariants `(24, 72, 73, 96, 360)`, and a candid running-coupling / anti-numerology scope boundary.

Does not prove: A zero-parameter derivation of the low-energy fine-structure constant `α⁻¹(0)` from combinatorial or cyclotomic invariants, full Bose-Mesner `bmD_i * bmD_j` (`i, j ≥ 2`) product closure, formal `S^3` hyperspherical harmonic spaces or `charpoly`/eigenspace dimension equality, QED threshold running below `m_e`, or any physical law from additive weight sums.

Five public headline theorems:
1. `Vibe.TernaryHypercube24CellIsotropyAndSpectrum.thm_th24_ternary_4cube_shell_decomposition_and_f4_roots`
2. `Vibe.TernaryHypercube24CellIsotropyAndSpectrum.thm_th24_unique_single_shell_fourth_order_isotropy`
3. `Vibe.TernaryHypercube24CellIsotropyAndSpectrum.thm_th24_24cell_graph_minimal_poly_and_trace_spectrum`
4. `Vibe.TernaryHypercube24CellIsotropyAndSpectrum.thm_th24_three_orthoplex_banks_and_ternary_27_decomposition`
5. `Vibe.TernaryHypercube24CellIsotropyAndSpectrum.thm_th24_anti_numerology_scope_and_running_alpha_boundary`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

namespace Vibe
namespace TernaryHypercube24CellIsotropyAndSpectrum

open scoped BigOperators Matrix

/-! ## Section 1: Ternary 4-Cube `{-1, 0, +1}^4` Shell Decomposition and `F_4` Roots -/

/-- A point of the signed ternary 4-cube `{-1, 0, +1}^4`, encoded as `Fin 4 → Fin 3`. -/
abbrev Ternary4 := Fin 4 → Fin 3

/-- Signed integer value of a ternary coordinate: `0 ↦ -1`, `1 ↦ 0`, `2 ↦ +1`. -/
def tritVal : Fin 3 → ℤ
  | 0 => -1
  | 1 => 0
  | 2 => 1

/-- Map an integer in `{-1, 0, +1}` back to `Fin 3`. -/
def intToTrit (z : ℤ) : Fin 3 :=
  if z = -1 then 0 else if z = 1 then 2 else 1

/-- Euclidean squared norm `∑ μ, |x_μ|^2` on `Ternary4`. -/
def normSq4 (x : Ternary4) : ℕ :=
  ∑ μ : Fin 4, (tritVal (x μ)).natAbs ^ 2

/-- Constant-radius shell `{x ∈ Ternary4 | ‖x‖² = k}`. -/
def shell (k : ℕ) : Finset Ternary4 :=
  Finset.univ.filter (fun x => normSq4 x = k)

/-- Explicit coordinate embedding of the 24 `D_4` roots `Vibe.Base.D4.root24` into `Ternary4`. -/
def root24ToTernary4 (r : Fin 24) : Ternary4 :=
  fun μ => intToTrit (Vibe.Base.D4.root24 r μ)

/-- Chiral coordinate product `∏ μ, x_μ` on `Ternary4`. -/
def chiralProd4 (x : Ternary4) : ℤ :=
  ∏ μ : Fin 4, tritVal (x μ)

/-- Base-3 decoding of `Fin 81` into `Ternary4`. -/
private def decodeTernary4 (n : Fin 81) : Ternary4 :=
  fun μ =>
    match μ.val with
    | 0 => ⟨n.val % 3, by omega⟩
    | 1 => ⟨(n.val / 3) % 3, by omega⟩
    | 2 => ⟨(n.val / 9) % 3, by omega⟩
    | _ => ⟨(n.val / 27) % 3, by omega⟩

/-- Base-3 encoding of `Ternary4` into `Fin 81`. -/
private def encodeTernary4 (x : Ternary4) : Fin 81 :=
  ⟨(x 0).val + 3 * (x 1).val + 9 * (x 2).val + 27 * (x 3).val, by
    have h0 := (x 0).isLt
    have h1 := (x 1).isLt
    have h2 := (x 2).isLt
    have h3 := (x 3).isLt
    omega⟩

private theorem encode_decode_ternary4 : ∀ n : Fin 81,
    encodeTernary4 (decodeTernary4 n) = n := by
  decide

private theorem decode_encode_ternary4 (x : Ternary4) :
    decodeTernary4 (encodeTernary4 x) = x := by
  funext μ
  have h0 := (x 0).isLt
  have h1 := (x 1).isLt
  have h2 := (x 2).isLt
  have h3 := (x 3).isLt
  match μ with
  | ⟨0, _⟩ =>
      ext
      show ((x 0).val + 3 * (x 1).val + 9 * (x 2).val + 27 * (x 3).val) % 3 = (x 0).val
      omega
  | ⟨1, _⟩ =>
      ext
      show (((x 0).val + 3 * (x 1).val + 9 * (x 2).val + 27 * (x 3).val) / 3) % 3 = (x 1).val
      omega
  | ⟨2, _⟩ =>
      ext
      show (((x 0).val + 3 * (x 1).val + 9 * (x 2).val + 27 * (x 3).val) / 9) % 3 = (x 2).val
      omega
  | ⟨3, _⟩ =>
      ext
      show (((x 0).val + 3 * (x 1).val + 9 * (x 2).val + 27 * (x 3).val) / 27) % 3 = (x 3).val
      omega

private def ternary4Equiv : Fin 81 ≃ Ternary4 where
  toFun := decodeTernary4
  invFun := encodeTernary4
  left_inv := encode_decode_ternary4
  right_inv := decode_encode_ternary4

private theorem card_filter_ternary4 (p : Ternary4 → Prop) [DecidablePred p] :
    (Finset.univ.filter p).card =
      (Finset.univ.filter (fun n : Fin 81 => p (decodeTernary4 n))).card := by
  refine Finset.card_bij (fun x _ => encodeTernary4 x) ?_ ?_ ?_
  · intro x hx
    simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hx ⊢
    rw [decode_encode_ternary4]
    exact hx
  · intro x₁ _ x₂ _ hEq
    have := congrArg decodeTernary4 hEq
    rwa [decode_encode_ternary4, decode_encode_ternary4] at this
  · intro n hn
    simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hn
    exact ⟨decodeTernary4 n, Finset.mem_filter.mpr ⟨Finset.mem_univ _, hn⟩,
      encode_decode_ternary4 n⟩

private theorem sum_filter_ternary4 {α : Type*} [AddCommMonoid α]
    (p : Ternary4 → Prop) [DecidablePred p] (f : Ternary4 → α) :
    (∑ x ∈ Finset.univ.filter p, f x) =
      ∑ n ∈ Finset.univ.filter (fun n : Fin 81 => p (decodeTernary4 n)), f (decodeTernary4 n) := by
  refine Finset.sum_bij (fun x _ => encodeTernary4 x) ?_ ?_ ?_ ?_
  · intro x hx
    simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hx ⊢
    rw [decode_encode_ternary4]
    exact hx
  · intro x₁ _ x₂ _ hEq
    have := congrArg decodeTernary4 hEq
    rwa [decode_encode_ternary4, decode_encode_ternary4] at this
  · intro n hn
    simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hn
    exact ⟨decodeTernary4 n, Finset.mem_filter.mpr ⟨Finset.mem_univ _, hn⟩,
      encode_decode_ternary4 n⟩
  · intro x _
    rw [decode_encode_ternary4]

private theorem normSq4_le_four_aux : ∀ n : Fin 81, normSq4 (decodeTernary4 n) ≤ 4 := by
  decide

private theorem normSq4_le_four (x : Ternary4) : normSq4 x ≤ 4 := by
  rw [← decode_encode_ternary4 x]
  exact normSq4_le_four_aux (encodeTernary4 x)

private theorem shell0_card : (shell 0).card = 1 := by
  unfold shell
  rw [card_filter_ternary4]
  decide

private theorem shell1_card : (shell 1).card = 8 := by
  unfold shell
  rw [card_filter_ternary4]
  decide

private theorem shell2_card : (shell 2).card = 24 := by
  unfold shell
  rw [card_filter_ternary4]
  decide

private theorem shell3_card : (shell 3).card = 32 := by
  unfold shell
  rw [card_filter_ternary4]
  decide

private theorem shell4_card : (shell 4).card = 16 := by
  unfold shell
  rw [card_filter_ternary4]
  decide

private theorem shell_disjoint {j k : ℕ} (hjk : j ≠ k) : Disjoint (shell j) (shell k) := by
  rw [Finset.disjoint_left]
  intro x hj hk
  simp only [shell, Finset.mem_filter, Finset.mem_univ, true_and] at hj hk
  exact hjk (hj.symm.trans hk)

private theorem root24ToTernary4_coords :
    ∀ (r : Fin 24) (μ : Fin 4), tritVal (root24ToTernary4 r μ) = Vibe.Base.D4.root24 r μ := by
  decide

private theorem root24ToTernary4_mem_shell2 :
    ∀ r : Fin 24, root24ToTernary4 r ∈ shell 2 := by
  intro r
  rw [shell, Finset.mem_filter]
  refine ⟨Finset.mem_univ _, ?_⟩
  have hZ : ((normSq4 (root24ToTernary4 r) : ℕ) : ℤ) = 2 := by
    unfold normSq4
    push_cast
    calc
      (∑ μ : Fin 4, |tritVal (root24ToTernary4 r μ)| ^ 2)
          = ∑ μ : Fin 4, Vibe.Base.D4.root24 r μ ^ 2 := by
              refine Finset.sum_congr rfl fun μ _ => ?_
              rw [sq_abs, root24ToTernary4_coords r μ]
      _ = 2 := Vibe.Base.D4.root24_normSq r
  exact Int.ofNat.inj hZ

private theorem root24ToTernary4_injective : Function.Injective root24ToTernary4 := by
  intro r₁ r₂ hEq
  have hC : ∀ μ : Fin 4, Vibe.Base.D4.root24 r₁ μ = Vibe.Base.D4.root24 r₂ μ := by
    intro μ
    rw [← root24ToTernary4_coords r₁ μ, ← root24ToTernary4_coords r₂ μ, hEq]
  revert r₁ r₂ hC
  decide

private theorem root24ToTernary4_image_eq_shell2 :
    Finset.univ.image root24ToTernary4 = shell 2 := by
  refine Finset.eq_of_subset_of_card_le ?_ ?_
  · intro x hx
    rcases Finset.mem_image.mp hx with ⟨r, _, rfl⟩
    exact root24ToTernary4_mem_shell2 r
  · rw [Finset.card_image_of_injective _ root24ToTernary4_injective,
      Finset.card_fin, shell2_card]

private theorem shell4_chiral_pos_card :
    ((shell 4).filter (fun x => chiralProd4 x = 1)).card = 8 := by
  have hFilt :
      (shell 4).filter (fun x => chiralProd4 x = 1) =
        Finset.univ.filter (fun x => normSq4 x = 4 ∧ chiralProd4 x = 1) := by
    ext x
    simp [shell]
  rw [hFilt, card_filter_ternary4]
  decide

private theorem shell4_chiral_neg_card :
    ((shell 4).filter (fun x => chiralProd4 x = -1)).card = 8 := by
  have hFilt :
      (shell 4).filter (fun x => chiralProd4 x = -1) =
        Finset.univ.filter (fun x => normSq4 x = 4 ∧ chiralProd4 x = -1) := by
    ext x
    simp [shell]
  rw [hFilt, card_filter_ternary4]
  decide

private theorem shell4_chiral_sign_aux :
    ∀ n : Fin 81, normSq4 (decodeTernary4 n) = 4 →
      chiralProd4 (decodeTernary4 n) = 1 ∨ chiralProd4 (decodeTernary4 n) = -1 := by
  decide

private theorem shell4_chiral_sign (x : Ternary4) (hx : x ∈ shell 4) :
    chiralProd4 x = 1 ∨ chiralProd4 x = -1 := by
  simp only [shell, Finset.mem_filter, Finset.mem_univ, true_and] at hx
  rw [← decode_encode_ternary4 x] at hx ⊢
  exact shell4_chiral_sign_aux (encodeTernary4 x) hx

/-- **Headline Theorem 1**: Exact shell decomposition of the 81-point ternary 4-cube
`{-1, 0, +1}^4` into `1 + 8 + 24 + 32 + 16 = 81`, explicit bijection between `Vibe.Base.D4.root24`
and `shell 2`, exact cardinalities of `shell 1 ∪ shell 4` (`24`, matching the 24 unit directions of
the dual 24-cell after radial normalization), `shell 1 ∪ shell 2 ∪ shell 4` (`48`, carrying three
unnormalized squared radii `(1, 2, 4)` and matching the 48 unit directions of the `F_4` root system
after radial normalization in Section 2), and the even-norm subset `shell 0 ∪ shell 2 ∪ shell 4`
(`41`), plus the exact `8 + 8` chiral product-sign split on the 16-vertex tesseract `shell 4`.

Does not prove: Equal-length crystallographic scaling of `shell 1 ∪ shell 4` without radial
normalization, Weyl group `W(F_4)` reflection closure, or higher-dimensional `{-1, 0, +1}^d`
classifications. -/
theorem thm_th24_ternary_4cube_shell_decomposition_and_f4_roots :
    Fintype.card Ternary4 = 81 ∧
    (shell 0).card = 1 ∧
    (shell 1).card = 8 ∧
    (shell 2).card = 24 ∧
    (shell 3).card = 32 ∧
    (shell 4).card = 16 ∧
    (shell 0).card + (shell 1).card + (shell 2).card + (shell 3).card + (shell 4).card = 81 ∧
    (∀ x : Ternary4, normSq4 x ≤ 4) ∧
    (∀ (r : Fin 24) (μ : Fin 4), tritVal (root24ToTernary4 r μ) = Vibe.Base.D4.root24 r μ) ∧
    (∀ r : Fin 24, root24ToTernary4 r ∈ shell 2) ∧
    Function.Injective root24ToTernary4 ∧
    Finset.univ.image root24ToTernary4 = shell 2 ∧
    (shell 1 ∪ shell 4).card = 24 ∧
    (shell 1 ∪ shell 2 ∪ shell 4).card = 48 ∧
    (shell 0 ∪ shell 2 ∪ shell 4).card = 41 ∧
    ((shell 4).filter (fun x => chiralProd4 x = 1)).card = 8 ∧
    ((shell 4).filter (fun x => chiralProd4 x = -1)).card = 8 ∧
    (∀ x ∈ shell 4, chiralProd4 x = 1 ∨ chiralProd4 x = -1) := by
  have hCard81 : Fintype.card Ternary4 = 81 := by
    rw [← Fintype.card_congr ternary4Equiv, Fintype.card_fin]
  have hSum : (shell 0).card + (shell 1).card + (shell 2).card +
      (shell 3).card + (shell 4).card = 81 := by
    rw [shell0_card, shell1_card, shell2_card, shell3_card, shell4_card]
  have hDual24 : (shell 1 ∪ shell 4).card = 24 := by
    rw [Finset.card_union_of_disjoint (shell_disjoint (by decide)), shell1_card, shell4_card]
  have hF4 : (shell 1 ∪ shell 2 ∪ shell 4).card = 48 := by
    have hD12 : Disjoint (shell 1) (shell 2) := shell_disjoint (by decide)
    have hD12_4 : Disjoint (shell 1 ∪ shell 2) (shell 4) :=
      Finset.disjoint_union_left.mpr
        ⟨shell_disjoint (by decide), shell_disjoint (by decide)⟩
    rw [Finset.card_union_of_disjoint hD12_4, Finset.card_union_of_disjoint hD12,
      shell1_card, shell2_card, shell4_card]
  have hEven41 : (shell 0 ∪ shell 2 ∪ shell 4).card = 41 := by
    have hD02 : Disjoint (shell 0) (shell 2) := shell_disjoint (by decide)
    have hD02_4 : Disjoint (shell 0 ∪ shell 2) (shell 4) :=
      Finset.disjoint_union_left.mpr
        ⟨shell_disjoint (by decide), shell_disjoint (by decide)⟩
    rw [Finset.card_union_of_disjoint hD02_4, Finset.card_union_of_disjoint hD02,
      shell0_card, shell2_card, shell4_card]
  exact ⟨hCard81, shell0_card, shell1_card, shell2_card, shell3_card, shell4_card, hSum,
    normSq4_le_four, root24ToTernary4_coords, root24ToTernary4_mem_shell2,
    root24ToTernary4_injective, root24ToTernary4_image_eq_shell2,
    hDual24, hF4, hEven41, shell4_chiral_pos_card, shell4_chiral_neg_card,
    shell4_chiral_sign⟩

/-! ## Section 2: Unique Single-Shell Fourth-Order `SO(4)` Isotropy -/

/-- Exact rational normalized rank-4 unit-sphere moment tensor on a finite subset `S ⊆ Ternary4`. -/
def tensor4Q (S : Finset Ternary4) (a b c d : Fin 4) : ℚ :=
  (∑ x ∈ S,
    (tritVal (x a) * tritVal (x b) * tritVal (x c) * tritVal (x d) : ℚ) /
      (normSq4 x : ℚ) ^ 2) / (S.card : ℚ)

/-- Exact rank-4 `SO(4)` isotropy predicate on `S ⊆ Ternary4`. -/
def IsFourthOrderIsotropic (S : Finset Ternary4) : Prop :=
  ∀ a b c d : Fin 4,
    tensor4Q S a b c d =
      ((Vibe.Base.D4.deltaZ a b * Vibe.Base.D4.deltaZ c d +
        Vibe.Base.D4.deltaZ a c * Vibe.Base.D4.deltaZ b d +
        Vibe.Base.D4.deltaZ a d * Vibe.Base.D4.deltaZ b c : ℤ) : ℚ) / 24

private def isoDelta4 (a b c d : Fin 4) : ℤ :=
  Vibe.Base.D4.deltaZ a b * Vibe.Base.D4.deltaZ c d +
  Vibe.Base.D4.deltaZ a c * Vibe.Base.D4.deltaZ b d +
  Vibe.Base.D4.deltaZ a d * Vibe.Base.D4.deltaZ b c

private def rawMoment4 (k : ℕ) (a b c d : Fin 4) : ℤ :=
  ∑ x ∈ shell k, tritVal (x a) * tritVal (x b) * tritVal (x c) * tritVal (x d)

private theorem sum_unit_shell (k : ℕ) (a b c d : Fin 4) :
    (∑ x ∈ shell k,
      (tritVal (x a) * tritVal (x b) * tritVal (x c) * tritVal (x d) : ℚ) /
        (normSq4 x : ℚ) ^ 2) =
      ((rawMoment4 k a b c d : ℤ) : ℚ) / (k : ℚ) ^ 2 := by
  have hTerm :
      (∑ x ∈ shell k,
        (tritVal (x a) * tritVal (x b) * tritVal (x c) * tritVal (x d) : ℚ) /
          (normSq4 x : ℚ) ^ 2) =
      ∑ x ∈ shell k,
        (((tritVal (x a) * tritVal (x b) * tritVal (x c) * tritVal (x d) : ℤ) : ℚ) /
          (k : ℚ) ^ 2) := by
    refine Finset.sum_congr rfl fun x hx => ?_
    simp only [shell, Finset.mem_filter, Finset.mem_univ, true_and] at hx
    rw [hx]
    push_cast
    rfl
  rw [hTerm]
  simp_rw [div_eq_mul_inv]
  rw [← Finset.sum_mul, rawMoment4]
  push_cast
  rfl

private theorem tensor4Q_shell (k : ℕ) (a b c d : Fin 4) :
    tensor4Q (shell k) a b c d =
      ((rawMoment4 k a b c d : ℤ) : ℚ) / ((k : ℚ) ^ 2 * ((shell k).card : ℚ)) := by
  unfold tensor4Q
  rw [sum_unit_shell, div_div]

private def z4ToTernary4 (i : Fin 8) : Ternary4 :=
  fun μ => intToTrit (Vibe.Base.D4.z4Neighbor i μ)

private theorem z4ToTernary4_coords :
    ∀ (i : Fin 8) (μ : Fin 4), tritVal (z4ToTernary4 i μ) = Vibe.Base.D4.z4Neighbor i μ := by
  decide

private theorem z4ToTernary4_mem_shell1 : ∀ i : Fin 8, z4ToTernary4 i ∈ shell 1 := by
  intro i
  rw [shell, Finset.mem_filter]
  refine ⟨Finset.mem_univ _, ?_⟩
  have hZ : ((normSq4 (z4ToTernary4 i) : ℕ) : ℤ) = 1 := by
    unfold normSq4
    push_cast
    calc
      (∑ μ : Fin 4, |tritVal (z4ToTernary4 i μ)| ^ 2)
          = ∑ μ : Fin 4, Vibe.Base.D4.z4Neighbor i μ ^ 2 := by
              refine Finset.sum_congr rfl fun μ _ => ?_
              rw [sq_abs, z4ToTernary4_coords i μ]
      _ = 1 := Vibe.Base.D4.z4Neighbor_normSq i
  exact Int.ofNat.inj hZ

private theorem z4ToTernary4_injective : Function.Injective z4ToTernary4 := by
  intro i₁ i₂ hEq
  have hC : ∀ μ : Fin 4, Vibe.Base.D4.z4Neighbor i₁ μ = Vibe.Base.D4.z4Neighbor i₂ μ := by
    intro μ
    rw [← z4ToTernary4_coords i₁ μ, ← z4ToTernary4_coords i₂ μ, hEq]
  revert i₁ i₂ hC
  decide

private theorem z4ToTernary4_image_eq_shell1 :
    Finset.univ.image z4ToTernary4 = shell 1 := by
  refine Finset.eq_of_subset_of_card_le ?_ ?_
  · intro x hx
    rcases Finset.mem_image.mp hx with ⟨i, _, rfl⟩
    exact z4ToTernary4_mem_shell1 i
  · rw [Finset.card_image_of_injective _ z4ToTernary4_injective, Finset.card_fin, shell1_card]

private theorem rawMoment4_shell1 (a b c d : Fin 4) :
    rawMoment4 1 a b c d =
      2 * (Vibe.Base.D4.deltaZ a b * Vibe.Base.D4.deltaZ b c * Vibe.Base.D4.deltaZ c d) := by
  unfold rawMoment4
  rw [← z4ToTernary4_image_eq_shell1,
    Finset.sum_image (fun i₁ _ i₂ _ h => z4ToTernary4_injective h)]
  have hEq :
      (∑ i : Fin 8,
        tritVal (z4ToTernary4 i a) * tritVal (z4ToTernary4 i b) *
        tritVal (z4ToTernary4 i c) * tritVal (z4ToTernary4 i d)) =
      ∑ i : Fin 8,
        Vibe.Base.D4.z4Neighbor i a * Vibe.Base.D4.z4Neighbor i b *
        Vibe.Base.D4.z4Neighbor i c * Vibe.Base.D4.z4Neighbor i d := by
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [z4ToTernary4_coords, z4ToTernary4_coords, z4ToTernary4_coords, z4ToTernary4_coords]
  rw [hEq]
  exact Vibe.Base.D4.z4Neighbor_moment4 a b c d

private theorem rawMoment4_shell2 (a b c d : Fin 4) :
    rawMoment4 2 a b c d = 4 * isoDelta4 a b c d := by
  unfold rawMoment4 isoDelta4
  rw [← root24ToTernary4_image_eq_shell2,
    Finset.sum_image (fun r₁ _ r₂ _ h => root24ToTernary4_injective h)]
  have hEq :
      (∑ r : Fin 24,
        tritVal (root24ToTernary4 r a) * tritVal (root24ToTernary4 r b) *
        tritVal (root24ToTernary4 r c) * tritVal (root24ToTernary4 r d)) =
      ∑ r : Fin 24,
        Vibe.Base.D4.root24 r a * Vibe.Base.D4.root24 r b *
        Vibe.Base.D4.root24 r c * Vibe.Base.D4.root24 r d := by
    refine Finset.sum_congr rfl fun r _ => ?_
    rw [root24ToTernary4_coords, root24ToTernary4_coords,
      root24ToTernary4_coords, root24ToTernary4_coords]
  rw [hEq]
  exact Vibe.Base.D4.root24_moment4 a b c d

private def tesseractToTernary4 (i : Fin 16) : Ternary4 :=
  fun μ => if (i.val / 2 ^ μ.val) % 2 = 0 then 0 else 2

private theorem tesseractToTernary4_mem_shell4 :
    ∀ i : Fin 16, tesseractToTernary4 i ∈ shell 4 := by
  intro i
  simp only [shell, Finset.mem_filter, Finset.mem_univ, true_and]
  revert i
  decide

private theorem tesseractToTernary4_injective : Function.Injective tesseractToTernary4 := by
  intro i₁ i₂ hEq
  have hC : ∀ μ : Fin 4, tesseractToTernary4 i₁ μ = tesseractToTernary4 i₂ μ :=
    fun μ => congrFun hEq μ
  revert i₁ i₂ hC
  decide

private theorem tesseractToTernary4_image_eq_shell4 :
    Finset.univ.image tesseractToTernary4 = shell 4 := by
  refine Finset.eq_of_subset_of_card_le ?_ ?_
  · intro x hx
    rcases Finset.mem_image.mp hx with ⟨i, _, rfl⟩
    exact tesseractToTernary4_mem_shell4 i
  · rw [Finset.card_image_of_injective _ tesseractToTernary4_injective,
      Finset.card_fin, shell4_card]

private theorem tesseract_moment4_aux :
    ∀ a b c d : Fin 4,
      (∑ i : Fin 16,
        tritVal (tesseractToTernary4 i a) * tritVal (tesseractToTernary4 i b) *
        tritVal (tesseractToTernary4 i c) * tritVal (tesseractToTernary4 i d)) =
      16 * (isoDelta4 a b c d -
        2 * (Vibe.Base.D4.deltaZ a b * Vibe.Base.D4.deltaZ b c * Vibe.Base.D4.deltaZ c d)) := by
  intro a
  fin_cases a <;> decide

private theorem rawMoment4_shell4 (a b c d : Fin 4) :
    rawMoment4 4 a b c d =
      16 * (isoDelta4 a b c d -
        2 * (Vibe.Base.D4.deltaZ a b * Vibe.Base.D4.deltaZ b c * Vibe.Base.D4.deltaZ c d)) := by
  unfold rawMoment4
  rw [← tesseractToTernary4_image_eq_shell4,
    Finset.sum_image (fun i₁ _ i₂ _ h => tesseractToTernary4_injective h)]
  exact tesseract_moment4_aux a b c d

private theorem rawMoment4_shell3_0000 : rawMoment4 3 0 0 0 0 = 24 := by
  unfold rawMoment4 shell
  rw [sum_filter_ternary4]
  decide

private theorem rawMoment4_shell3_0011 : rawMoment4 3 0 0 1 1 = 16 := by
  unfold rawMoment4 shell
  rw [sum_filter_ternary4]
  decide

private theorem dual_moment4_cancellation (a b c d : Fin 4) :
    16 * rawMoment4 1 a b c d + rawMoment4 4 a b c d = 16 * isoDelta4 a b c d := by
  rw [rawMoment4_shell1, rawMoment4_shell4]
  ring

private theorem shell2_isotropic : IsFourthOrderIsotropic (shell 2) := by
  intro a b c d
  rw [tensor4Q_shell, shell2_card, rawMoment4_shell2]
  unfold isoDelta4
  push_cast
  ring

private theorem dual_shell14_isotropic : IsFourthOrderIsotropic (shell 1 ∪ shell 4) := by
  intro a b c d
  have hDisj : Disjoint (shell 1) (shell 4) := shell_disjoint (by decide)
  unfold tensor4Q
  rw [Finset.sum_union hDisj, Finset.card_union_of_disjoint hDisj,
    sum_unit_shell 1, sum_unit_shell 4, shell1_card, shell4_card]
  have hCancel :
      ((16 : ℚ) * (rawMoment4 1 a b c d : ℚ) + (rawMoment4 4 a b c d : ℚ)) =
        (16 : ℚ) * (isoDelta4 a b c d : ℚ) := by
    exact_mod_cast dual_moment4_cancellation a b c d
  unfold isoDelta4 at hCancel
  push_cast at hCancel ⊢
  linarith

private theorem f4_shell124_isotropic : IsFourthOrderIsotropic (shell 1 ∪ shell 2 ∪ shell 4) := by
  intro a b c d
  have hD12 : Disjoint (shell 1) (shell 2) := shell_disjoint (by decide)
  have hD12_4 : Disjoint (shell 1 ∪ shell 2) (shell 4) :=
    Finset.disjoint_union_left.mpr ⟨shell_disjoint (by decide), shell_disjoint (by decide)⟩
  unfold tensor4Q
  rw [Finset.sum_union hD12_4, Finset.sum_union hD12,
    Finset.card_union_of_disjoint hD12_4, Finset.card_union_of_disjoint hD12,
    sum_unit_shell 1, sum_unit_shell 2, sum_unit_shell 4,
    shell1_card, shell2_card, shell4_card, rawMoment4_shell2]
  have hCancel :
      ((16 : ℚ) * (rawMoment4 1 a b c d : ℚ) + (rawMoment4 4 a b c d : ℚ)) =
        (16 : ℚ) * (isoDelta4 a b c d : ℚ) := by
    exact_mod_cast dual_moment4_cancellation a b c d
  unfold isoDelta4 at hCancel ⊢
  push_cast at hCancel ⊢
  linarith

/-- **Headline Theorem 2**: Uniqueness of single-shell fourth-order `SO(4)` isotropy across all
four nonzero shells of `{-1, 0, +1}^4`. Only `shell 2` (the 24-cell / `D_4` roots) is
fourth-order isotropic on its own (`tensor4Q = 1/8` on `(0,0,0,0)` and `1/24` on `(0,0,1,1)`),
while `shell 1` (`1/4, 0`), `shell 3` (`1/12, 1/18`), and `shell 4` (`1/16, 1/16`) all fail;
combining `shell 1` and `shell 4` with unit-sphere radial normalization cancels their opposite
diagonal anisotropies to restore exact fourth-order isotropy on both `shell 1 ∪ shell 4` and the
48-direction union `shell 1 ∪ shell 2 ∪ shell 4`.

Does not prove: Sixth-order `SO(4)` isotropy (which fails on the 24-cell), continuous `SO(4)`
Haar-measure integration beyond the algebraic rank-4 tensor identity, or dynamical selection of
`shell 2` by a physical action. -/
theorem thm_th24_unique_single_shell_fourth_order_isotropy :
    IsFourthOrderIsotropic (shell 2) ∧
    tensor4Q (shell 2) 0 0 0 0 = 1 / 8 ∧
    tensor4Q (shell 2) 0 0 1 1 = 1 / 24 ∧
    tensor4Q (shell 1) 0 0 0 0 = 1 / 4 ∧
    tensor4Q (shell 1) 0 0 1 1 = 0 ∧
    ¬ IsFourthOrderIsotropic (shell 1) ∧
    tensor4Q (shell 3) 0 0 0 0 = 1 / 12 ∧
    tensor4Q (shell 3) 0 0 1 1 = 1 / 18 ∧
    ¬ IsFourthOrderIsotropic (shell 3) ∧
    tensor4Q (shell 4) 0 0 0 0 = 1 / 16 ∧
    tensor4Q (shell 4) 0 0 1 1 = 1 / 16 ∧
    ¬ IsFourthOrderIsotropic (shell 4) ∧
    (∀ k : Fin 5, k.val ≠ 0 → (IsFourthOrderIsotropic (shell k.val) ↔ k.val = 2)) ∧
    IsFourthOrderIsotropic (shell 1 ∪ shell 4) ∧
    IsFourthOrderIsotropic (shell 1 ∪ shell 2 ∪ shell 4) := by
  have h2_0000 : tensor4Q (shell 2) 0 0 0 0 = 1 / 8 := by
    rw [shell2_isotropic 0 0 0 0]
    norm_num [Vibe.Base.D4.deltaZ]
  have h2_0011 : tensor4Q (shell 2) 0 0 1 1 = 1 / 24 := by
    rw [shell2_isotropic 0 0 1 1]
    norm_num [Vibe.Base.D4.deltaZ]
  have h1_0000 : tensor4Q (shell 1) 0 0 0 0 = 1 / 4 := by
    rw [tensor4Q_shell, shell1_card, rawMoment4_shell1]
    norm_num [Vibe.Base.D4.deltaZ]
  have h1_0011 : tensor4Q (shell 1) 0 0 1 1 = 0 := by
    rw [tensor4Q_shell, shell1_card, rawMoment4_shell1]
    norm_num [Vibe.Base.D4.deltaZ]
  have h1_not : ¬ IsFourthOrderIsotropic (shell 1) := by
    intro hIso
    have h0 := hIso 0 0 0 0
    rw [h1_0000] at h0
    norm_num [Vibe.Base.D4.deltaZ] at h0
  have h3_0000 : tensor4Q (shell 3) 0 0 0 0 = 1 / 12 := by
    rw [tensor4Q_shell, shell3_card, rawMoment4_shell3_0000]
    norm_num
  have h3_0011 : tensor4Q (shell 3) 0 0 1 1 = 1 / 18 := by
    rw [tensor4Q_shell, shell3_card, rawMoment4_shell3_0011]
    norm_num
  have h3_not : ¬ IsFourthOrderIsotropic (shell 3) := by
    intro hIso
    have h0 := hIso 0 0 0 0
    rw [h3_0000] at h0
    norm_num [Vibe.Base.D4.deltaZ] at h0
  have h4_0000 : tensor4Q (shell 4) 0 0 0 0 = 1 / 16 := by
    rw [tensor4Q_shell, shell4_card, rawMoment4_shell4]
    norm_num [isoDelta4, Vibe.Base.D4.deltaZ]
  have h4_0011 : tensor4Q (shell 4) 0 0 1 1 = 1 / 16 := by
    rw [tensor4Q_shell, shell4_card, rawMoment4_shell4]
    norm_num [isoDelta4, Vibe.Base.D4.deltaZ]
  have h4_not : ¬ IsFourthOrderIsotropic (shell 4) := by
    intro hIso
    have h0 := hIso 0 0 0 0
    rw [h4_0000] at h0
    norm_num [Vibe.Base.D4.deltaZ] at h0
  have hUniq : ∀ k : Fin 5, k.val ≠ 0 → (IsFourthOrderIsotropic (shell k.val) ↔ k.val = 2) := by
    intro k hk
    fin_cases k
    · exact absurd rfl hk
    · exact ⟨fun h => absurd h h1_not, fun h => by norm_num at h⟩
    · exact ⟨fun _ => rfl, fun _ => shell2_isotropic⟩
    · exact ⟨fun h => absurd h h3_not, fun h => by norm_num at h⟩
    · exact ⟨fun h => absurd h h4_not, fun h => by norm_num at h⟩
  exact ⟨shell2_isotropic, h2_0000, h2_0011, h1_0000, h1_0011, h1_not,
    h3_0000, h3_0011, h3_not, h4_0000, h4_0011, h4_not, hUniq,
    dual_shell14_isotropic, f4_shell124_isotropic⟩

/-! ## Section 3: 24-Cell Graph Distance-Class Action, Minimal Polynomial, Traces, and Vandermonde System -/

/-- Inner product of two `D_4` roots in `Vibe.Base.D4.root24`. -/
def dot24 (u v : Fin 24) : ℤ :=
  ∑ μ : Fin 4, Vibe.Base.D4.root24 u μ * Vibe.Base.D4.root24 v μ

/-- Distance-class 0 matrix (`dot24 u v = 2`, identity). -/
def bmD0 : Matrix (Fin 24) (Fin 24) ℤ :=
  Matrix.of fun u v => if dot24 u v = 2 then 1 else 0

/-- Distance-class 1 matrix (`dot24 u v = 1`, 24-cell adjacency). -/
def bmD1 : Matrix (Fin 24) (Fin 24) ℤ :=
  Matrix.of fun u v => if dot24 u v = 1 then 1 else 0

/-- Distance-class 2 matrix (`dot24 u v = 0`, orthogonal roots). -/
def bmD2 : Matrix (Fin 24) (Fin 24) ℤ :=
  Matrix.of fun u v => if dot24 u v = 0 then 1 else 0

/-- Distance-class 3 matrix (`dot24 u v = -1`). -/
def bmD3 : Matrix (Fin 24) (Fin 24) ℤ :=
  Matrix.of fun u v => if dot24 u v = -1 then 1 else 0

/-- Distance-class 4 matrix (`dot24 u v = -2`, antipodal inversion). -/
def bmD4 : Matrix (Fin 24) (Fin 24) ℤ :=
  Matrix.of fun u v => if dot24 u v = -2 then 1 else 0

/-- Adjacency matrix of the 24-cell 1-skeleton (`bmD1`). -/
def adj24 : Matrix (Fin 24) (Fin 24) ℤ := bmD1

/-- Graph Laplacian `L = 8 I - A` of the 24-cell 1-skeleton. -/
def lap24 : Matrix (Fin 24) (Fin 24) ℤ :=
  (8 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ) - adj24

private theorem dot24_symm (u v : Fin 24) : dot24 u v = dot24 v u := by
  unfold dot24
  refine Finset.sum_congr rfl fun μ _ => mul_comm _ _

private theorem adj24_transpose : adj24ᵀ = adj24 := by
  ext u v
  simp only [Matrix.transpose_apply, adj24, bmD1, Matrix.of_apply, dot24_symm]

private theorem adj24_row_sum : ∀ u : Fin 24, (∑ v : Fin 24, adj24 u v) = 8 := by
  intro u
  fin_cases u <;> decide

private theorem adj24_total_sum : (∑ u : Fin 24, ∑ v : Fin 24, adj24 u v) = 192 := by
  simp_rw [adj24_row_sum]
  decide

private theorem bmD0_eq_one : bmD0 = (1 : Matrix (Fin 24) (Fin 24) ℤ) := by
  ext u v
  simp only [bmD0, Matrix.of_apply, Matrix.one_apply]
  revert u v
  decide

private theorem adj24_mul_bmD1_entry :
    ∀ u v : Fin 24,
      (∑ w : Fin 24, bmD1 u w * bmD1 w v) =
        8 * bmD0 u v + 3 * bmD1 u v + 4 * bmD2 u v + bmD3 u v := by
  intro u
  fin_cases u <;> decide

private theorem adj24_mul_bmD1 :
    adj24 * bmD1 = (8 : ℤ) • bmD0 + (3 : ℤ) • bmD1 + (4 : ℤ) • bmD2 + bmD3 := by
  ext u v
  simp only [adj24, Matrix.mul_apply, Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]
  exact adj24_mul_bmD1_entry u v

private theorem adj24_mul_bmD2_entry :
    ∀ u v : Fin 24,
      (∑ w : Fin 24, bmD1 u w * bmD2 w v) =
        3 * bmD1 u v + 3 * bmD3 u v := by
  intro u
  fin_cases u <;> decide

private theorem adj24_mul_bmD2 :
    adj24 * bmD2 = (3 : ℤ) • bmD1 + (3 : ℤ) • bmD3 := by
  ext u v
  simp only [adj24, Matrix.mul_apply, Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]
  exact adj24_mul_bmD2_entry u v

private theorem adj24_mul_bmD3_entry :
    ∀ u v : Fin 24,
      (∑ w : Fin 24, bmD1 u w * bmD3 w v) =
        bmD1 u v + 4 * bmD2 u v + 3 * bmD3 u v + 8 * bmD4 u v := by
  intro u
  fin_cases u <;> decide

private theorem adj24_mul_bmD3 :
    adj24 * bmD3 = bmD1 + (4 : ℤ) • bmD2 + (3 : ℤ) • bmD3 + (8 : ℤ) • bmD4 := by
  ext u v
  simp only [adj24, Matrix.mul_apply, Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]
  exact adj24_mul_bmD3_entry u v

private theorem adj24_mul_bmD4_entry :
    ∀ u v : Fin 24, (∑ w : Fin 24, bmD1 u w * bmD4 w v) = bmD3 u v := by
  intro u
  fin_cases u <;> decide

private theorem adj24_mul_bmD4 : adj24 * bmD4 = bmD3 := by
  ext u v
  simp only [adj24, Matrix.mul_apply]
  exact adj24_mul_bmD4_entry u v

private theorem adj24_mul_bmD0 : adj24 * bmD0 = bmD1 := by
  rw [bmD0_eq_one, mul_one]
  rfl

private theorem adj24_pow2 :
    adj24 ^ 2 = (8 : ℤ) • bmD0 + (3 : ℤ) • bmD1 + (4 : ℤ) • bmD2 + bmD3 := by
  rw [sq]
  exact adj24_mul_bmD1

private theorem adj24_pow3 :
    adj24 ^ 3 =
      (24 : ℤ) • bmD0 + (30 : ℤ) • bmD1 + (16 : ℤ) • bmD2 + (18 : ℤ) • bmD3 + (8 : ℤ) • bmD4 := by
  have hStep : adj24 ^ 3 = adj24 * adj24 ^ 2 := by rw [pow_succ']
  rw [hStep, adj24_pow2]
  simp only [mul_add, mul_smul_comm, adj24_mul_bmD0, adj24_mul_bmD1, adj24_mul_bmD2, adj24_mul_bmD3]
  module

private theorem adj24_pow4 :
    adj24 ^ 4 =
      (240 : ℤ) • bmD0 + (180 : ℤ) • bmD1 + (192 : ℤ) • bmD2 +
        (140 : ℤ) • bmD3 + (144 : ℤ) • bmD4 := by
  have hStep : adj24 ^ 4 = adj24 * adj24 ^ 3 := by rw [pow_succ']
  rw [hStep, adj24_pow3]
  simp only [mul_add, mul_smul_comm, adj24_mul_bmD0, adj24_mul_bmD1,
    adj24_mul_bmD2, adj24_mul_bmD3, adj24_mul_bmD4]
  module

private theorem adj24_pow5 :
    adj24 ^ 5 =
      (1440 : ℤ) • bmD0 + (1496 : ℤ) • bmD1 + (1280 : ℤ) • bmD2 +
        (1320 : ℤ) • bmD3 + (1120 : ℤ) • bmD4 := by
  have hStep : adj24 ^ 5 = adj24 * adj24 ^ 4 := by rw [pow_succ']
  rw [hStep, adj24_pow4]
  simp only [mul_add, mul_smul_comm, adj24_mul_bmD0, adj24_mul_bmD1,
    adj24_mul_bmD2, adj24_mul_bmD3, adj24_mul_bmD4]
  module

private theorem adj24_minpoly_expanded :
    (adj24 - (8 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ)) *
    (adj24 - (4 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ)) *
    adj24 *
    (adj24 + (2 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ)) *
    (adj24 + (4 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ)) =
      adj24 ^ 5 - (6 : ℤ) • adj24 ^ 4 - (32 : ℤ) • adj24 ^ 3 +
        (96 : ℤ) • adj24 ^ 2 + (256 : ℤ) • adj24 := by
  simp only [sub_mul, mul_sub, add_mul, mul_add, smul_mul_assoc, mul_smul_comm,
    one_mul, mul_one, pow_succ, pow_zero, mul_assoc]
  module

private theorem adj24_minpoly_zero :
    (adj24 - (8 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ)) *
    (adj24 - (4 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ)) *
    adj24 *
    (adj24 + (2 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ)) *
    (adj24 + (4 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ)) = 0 := by
  rw [adj24_minpoly_expanded, adj24_pow5, adj24_pow4, adj24_pow3, adj24_pow2]
  change ((1440 : ℤ) • bmD0 + (1496 : ℤ) • bmD1 + (1280 : ℤ) • bmD2 +
      (1320 : ℤ) • bmD3 + (1120 : ℤ) • bmD4) -
    (6 : ℤ) • ((240 : ℤ) • bmD0 + (180 : ℤ) • bmD1 + (192 : ℤ) • bmD2 +
      (140 : ℤ) • bmD3 + (144 : ℤ) • bmD4) -
    (32 : ℤ) • ((24 : ℤ) • bmD0 + (30 : ℤ) • bmD1 + (16 : ℤ) • bmD2 +
      (18 : ℤ) • bmD3 + (8 : ℤ) • bmD4) +
    (96 : ℤ) • ((8 : ℤ) • bmD0 + (3 : ℤ) • bmD1 + (4 : ℤ) • bmD2 + bmD3) +
    (256 : ℤ) • bmD1 = 0
  module

private theorem adj24_deg4_linindep (c0 c1 c2 c3 c4 : ℤ)
    (hZero :
      c0 • (1 : Matrix (Fin 24) (Fin 24) ℤ) + c1 • adj24 + c2 • adj24 ^ 2 +
        c3 • adj24 ^ 3 + c4 • adj24 ^ 4 = 0) :
    c0 = 0 ∧ c1 = 0 ∧ c2 = 0 ∧ c3 = 0 ∧ c4 = 0 := by
  have hBM :
      (c0 + 8 * c2 + 24 * c3 + 240 * c4) • bmD0 +
      (c1 + 3 * c2 + 30 * c3 + 180 * c4) • bmD1 +
      (4 * c2 + 16 * c3 + 192 * c4) • bmD2 +
      (c2 + 18 * c3 + 140 * c4) • bmD3 +
      (8 * c3 + 144 * c4) • bmD4 = 0 := by
    rw [← hZero, ← bmD0_eq_one, adj24_pow2, adj24_pow3, adj24_pow4]
    change (c0 + 8 * c2 + 24 * c3 + 240 * c4) • bmD0 +
      (c1 + 3 * c2 + 30 * c3 + 180 * c4) • bmD1 +
      (4 * c2 + 16 * c3 + 192 * c4) • bmD2 +
      (c2 + 18 * c3 + 140 * c4) • bmD3 +
      (8 * c3 + 144 * c4) • bmD4 =
      c0 • bmD0 + c1 • bmD1 +
      c2 • ((8 : ℤ) • bmD0 + (3 : ℤ) • bmD1 + (4 : ℤ) • bmD2 + bmD3) +
      c3 • ((24 : ℤ) • bmD0 + (30 : ℤ) • bmD1 + (16 : ℤ) • bmD2 +
        (18 : ℤ) • bmD3 + (8 : ℤ) • bmD4) +
      c4 • ((240 : ℤ) • bmD0 + (180 : ℤ) • bmD1 + (192 : ℤ) • bmD2 +
        (140 : ℤ) • bmD3 + (144 : ℤ) • bmD4)
    module
  have e0 : (c0 + 8 * c2 + 24 * c3 + 240 * c4) = 0 := by
    have h := congrFun (congrFun hBM 0) 0
    have hv : bmD0 0 0 = 1 ∧ bmD1 0 0 = 0 ∧ bmD2 0 0 = 0 ∧ bmD3 0 0 = 0 ∧ bmD4 0 0 = 0 := by
      decide
    simp only [Matrix.add_apply, Matrix.smul_apply, Matrix.zero_apply, smul_eq_mul,
      hv.1, hv.2.1, hv.2.2.1, hv.2.2.2.1, hv.2.2.2.2] at h
    omega
  have e1 : (c1 + 3 * c2 + 30 * c3 + 180 * c4) = 0 := by
    have h := congrFun (congrFun hBM 0) 4
    have hv : bmD0 0 4 = 0 ∧ bmD1 0 4 = 1 ∧ bmD2 0 4 = 0 ∧ bmD3 0 4 = 0 ∧ bmD4 0 4 = 0 := by
      decide
    simp only [Matrix.add_apply, Matrix.smul_apply, Matrix.zero_apply, smul_eq_mul,
      hv.1, hv.2.1, hv.2.2.1, hv.2.2.2.1, hv.2.2.2.2] at h
    omega
  have e2 : (4 * c2 + 16 * c3 + 192 * c4) = 0 := by
    have h := congrFun (congrFun hBM 0) 1
    have hv : bmD0 0 1 = 0 ∧ bmD1 0 1 = 0 ∧ bmD2 0 1 = 1 ∧ bmD3 0 1 = 0 ∧ bmD4 0 1 = 0 := by
      decide
    simp only [Matrix.add_apply, Matrix.smul_apply, Matrix.zero_apply, smul_eq_mul,
      hv.1, hv.2.1, hv.2.2.1, hv.2.2.2.1, hv.2.2.2.2] at h
    omega
  have e3 : (c2 + 18 * c3 + 140 * c4) = 0 := by
    have h := congrFun (congrFun hBM 0) 6
    have hv : bmD0 0 6 = 0 ∧ bmD1 0 6 = 0 ∧ bmD2 0 6 = 0 ∧ bmD3 0 6 = 1 ∧ bmD4 0 6 = 0 := by
      decide
    simp only [Matrix.add_apply, Matrix.smul_apply, Matrix.zero_apply, smul_eq_mul,
      hv.1, hv.2.1, hv.2.2.1, hv.2.2.2.1, hv.2.2.2.2] at h
    omega
  have e4 : (8 * c3 + 144 * c4) = 0 := by
    have h := congrFun (congrFun hBM 0) 3
    have hv : bmD0 0 3 = 0 ∧ bmD1 0 3 = 0 ∧ bmD2 0 3 = 0 ∧ bmD3 0 3 = 0 ∧ bmD4 0 3 = 1 := by
      decide
    simp only [Matrix.add_apply, Matrix.smul_apply, Matrix.zero_apply, smul_eq_mul,
      hv.1, hv.2.1, hv.2.2.1, hv.2.2.2.1, hv.2.2.2.2] at h
    omega
  omega

private theorem lap24_minpoly_zero :
    lap24 *
    (lap24 - (4 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ)) *
    (lap24 - (8 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ)) *
    (lap24 - (10 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ)) *
    (lap24 - (12 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ)) = 0 := by
  have h1 : lap24 = -(adj24 - (8 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ)) := by
    unfold lap24; module
  have h2 : lap24 - (4 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ) =
      -(adj24 - (4 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ)) := by
    unfold lap24; module
  have h3 : lap24 - (8 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ) = -adj24 := by
    unfold lap24; module
  have h4 : lap24 - (10 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ) =
      -(adj24 + (2 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ)) := by
    unfold lap24; module
  have h5 : lap24 - (12 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ) =
      -(adj24 + (4 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ)) := by
    unfold lap24; module
  rw [h2, h3, h4, h5, h1]
  simp only [neg_mul, mul_neg, neg_neg]
  rw [adj24_minpoly_zero, neg_zero]

private theorem trace_bmD0 : Matrix.trace bmD0 = 24 := by
  unfold Matrix.trace Matrix.diag
  decide

private theorem trace_bmD1 : Matrix.trace bmD1 = 0 := by
  unfold Matrix.trace Matrix.diag
  decide

private theorem trace_bmD2 : Matrix.trace bmD2 = 0 := by
  unfold Matrix.trace Matrix.diag
  decide

private theorem trace_bmD3 : Matrix.trace bmD3 = 0 := by
  unfold Matrix.trace Matrix.diag
  decide

private theorem trace_bmD4 : Matrix.trace bmD4 = 0 := by
  unfold Matrix.trace Matrix.diag
  decide

/-- **Headline Theorem 3**: Exact adjacency action of `adj24` on all five distance-class matrices
`bmD0..bmD4`, degree-5 minimal polynomial of `adj24` (`(x - 8)(x - 4)x(x + 2)(x + 4)`) and its
degree-4 linear independence, Laplacian annihilating polynomial (`x(x - 4)(x - 8)(x - 10)(x - 12)`),
exact trace moments `[24, 0, 192, 576, 5760, 34560]`, cycle-space rank `192 / 2 - 24 + 1 = 73`
derived directly from the proved edge sum `192`, and unique integer solution `(1, 4, 9, 8, 2)` to
the five-eigenvalue Vandermonde trace system.

Does not prove: Full Bose-Mesner product closure `bmD_i * bmD_j` for `i, j ≥ 2`, formal `S^3`
hyperspherical harmonic spaces, or formal equality between `(a, b, c, d, e)` and `charpoly` roots
or eigenspace `Module.finrank` (the Vandermonde conjunct solves the integer trace system directly). -/
theorem thm_th24_24cell_graph_minimal_poly_and_trace_spectrum :
    adj24ᵀ = adj24 ∧
    (∀ u : Fin 24, (∑ v : Fin 24, adj24 u v) = 8) ∧
    (∑ u : Fin 24, ∑ v : Fin 24, adj24 u v) = 192 ∧
    ((∑ u : Fin 24, ∑ v : Fin 24, adj24 u v) / 2 - 24 + 1 : ℤ) = 73 ∧
    bmD0 = (1 : Matrix (Fin 24) (Fin 24) ℤ) ∧
    adj24 * bmD0 = bmD1 ∧
    adj24 * bmD1 = (8 : ℤ) • bmD0 + (3 : ℤ) • bmD1 + (4 : ℤ) • bmD2 + bmD3 ∧
    adj24 * bmD2 = (3 : ℤ) • bmD1 + (3 : ℤ) • bmD3 ∧
    adj24 * bmD3 = bmD1 + (4 : ℤ) • bmD2 + (3 : ℤ) • bmD3 + (8 : ℤ) • bmD4 ∧
    adj24 * bmD4 = bmD3 ∧
    (adj24 - (8 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ)) *
      (adj24 - (4 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ)) *
      adj24 *
      (adj24 + (2 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ)) *
      (adj24 + (4 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ)) = 0 ∧
    (∀ c0 c1 c2 c3 c4 : ℤ,
      c0 • (1 : Matrix (Fin 24) (Fin 24) ℤ) + c1 • adj24 + c2 • adj24 ^ 2 +
        c3 • adj24 ^ 3 + c4 • adj24 ^ 4 = 0 →
      c0 = 0 ∧ c1 = 0 ∧ c2 = 0 ∧ c3 = 0 ∧ c4 = 0) ∧
    lap24 *
      (lap24 - (4 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ)) *
      (lap24 - (8 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ)) *
      (lap24 - (10 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ)) *
      (lap24 - (12 : ℤ) • (1 : Matrix (Fin 24) (Fin 24) ℤ)) = 0 ∧
    Matrix.trace (adj24 ^ 0) = 24 ∧
    Matrix.trace (adj24 ^ 1) = 0 ∧
    Matrix.trace (adj24 ^ 2) = 192 ∧
    Matrix.trace (adj24 ^ 3) = 576 ∧
    Matrix.trace (adj24 ^ 4) = 5760 ∧
    Matrix.trace (adj24 ^ 5) = 34560 ∧
    (∀ a b c d e : ℤ,
      a + b + c + d + e = 24 →
      8 * a + 4 * b - 2 * d - 4 * e = 0 →
      64 * a + 16 * b + 4 * d + 16 * e = 192 →
      512 * a + 64 * b - 8 * d - 64 * e = 576 →
      4096 * a + 256 * b + 16 * d + 256 * e = 5760 →
      a = 1 ∧ b = 4 ∧ c = 9 ∧ d = 8 ∧ e = 2) := by
  have hCycle73 : ((∑ u : Fin 24, ∑ v : Fin 24, adj24 u v) / 2 - 24 + 1 : ℤ) = 73 := by
    rw [adj24_total_sum]
    norm_num
  have hTr0 : Matrix.trace (adj24 ^ 0) = 24 := by
    rw [pow_zero, ← bmD0_eq_one, trace_bmD0]
  have hTr1 : Matrix.trace (adj24 ^ 1) = 0 := by
    rw [pow_one]
    exact trace_bmD1
  have hTr2 : Matrix.trace (adj24 ^ 2) = 192 := by
    rw [adj24_pow2]
    simp only [Matrix.trace_add, Matrix.trace_smul, smul_eq_mul,
      trace_bmD0, trace_bmD1, trace_bmD2, trace_bmD3]
    norm_num
  have hTr3 : Matrix.trace (adj24 ^ 3) = 576 := by
    rw [adj24_pow3]
    simp only [Matrix.trace_add, Matrix.trace_smul, smul_eq_mul,
      trace_bmD0, trace_bmD1, trace_bmD2, trace_bmD3, trace_bmD4]
    norm_num
  have hTr4 : Matrix.trace (adj24 ^ 4) = 5760 := by
    rw [adj24_pow4]
    simp only [Matrix.trace_add, Matrix.trace_smul, smul_eq_mul,
      trace_bmD0, trace_bmD1, trace_bmD2, trace_bmD3, trace_bmD4]
    norm_num
  have hTr5 : Matrix.trace (adj24 ^ 5) = 34560 := by
    rw [adj24_pow5]
    simp only [Matrix.trace_add, Matrix.trace_smul, smul_eq_mul,
      trace_bmD0, trace_bmD1, trace_bmD2, trace_bmD3, trace_bmD4]
    norm_num
  have hMult : ∀ a b c d e : ℤ,
      a + b + c + d + e = 24 →
      8 * a + 4 * b - 2 * d - 4 * e = 0 →
      64 * a + 16 * b + 4 * d + 16 * e = 192 →
      512 * a + 64 * b - 8 * d - 64 * e = 576 →
      4096 * a + 256 * b + 16 * d + 256 * e = 5760 →
      a = 1 ∧ b = 4 ∧ c = 9 ∧ d = 8 ∧ e = 2 := by
    intro a b c d e h0 h1 h2 h3 h4
    omega
  exact ⟨adj24_transpose, adj24_row_sum, adj24_total_sum, hCycle73,
    bmD0_eq_one, adj24_mul_bmD0,
    adj24_mul_bmD1, adj24_mul_bmD2, adj24_mul_bmD3, adj24_mul_bmD4,
    adj24_minpoly_zero, adj24_deg4_linindep, lap24_minpoly_zero,
    hTr0, hTr1, hTr2, hTr3, hTr4, hTr5, hMult⟩

/-! ## Section 4: Three Orthoplex Banks, `27 = 3 + 24` Ternary Decomposition, and Cyclotomic Invariants -/

/-- Canonical partition of the 24 `D_4` roots into three 8-vertex orthoplex (16-cell) banks:
bank `0` (`{0..3} ∪ {20..23}`, active pairs `{0,1}, {2,3}`),
bank `1` (`{4..7} ∪ {16..19}`, active pairs `{0,2}, {1,3}`),
bank `2` (`{8..11} ∪ {12..15}`, active pairs `{0,3}, {1,2}`). -/
def orthoplexBank (v : Fin 24) : Fin 3 :=
  if v.val < 4 ∨ 20 ≤ v.val then 0
  else if v.val < 8 ∨ (16 ≤ v.val ∧ v.val < 20) then 1
  else 2

/-- Finite ternary `27 = 3 + 3 × 8` decomposition over `ZMod 3`. -/
abbrev Ternary27 := (Fin 3 → ZMod 3) × (Fin 3 → Fin 8 → ZMod 3)

/-- Diagonal trace invariant on the 3-slot diagonal block of `Ternary27`. -/
def ternary27DiagTrace (s : Ternary27) : ZMod 3 :=
  ∑ i : Fin 3, s.1 i

/-- Per-bank ternary sum invariant on each 8-slot orthoplex bank of `Ternary27`. -/
def ternary27BankSum (s : Ternary27) (b : Fin 3) : ZMod 3 :=
  ∑ j : Fin 8, s.2 b j

private theorem orthoplexBank_card :
    ∀ b : Fin 3, (Finset.univ.filter (fun v : Fin 24 => orthoplexBank v = b)).card = 8 := by
  decide

private theorem orthoplexBank_independent :
    ∀ u v : Fin 24, orthoplexBank u = orthoplexBank v →
      (dot24 u v = 2 ∨ dot24 u v = 0 ∨ dot24 u v = -2) ∧
      dot24 u v ≠ 1 ∧ dot24 u v ≠ -1 ∧ adj24 u v = 0 := by
  intro u
  fin_cases u <;> decide

private theorem orthoplexBank_cross_degree :
    ∀ (u : Fin 24) (b' : Fin 3),
      b' ≠ orthoplexBank u →
      (Finset.univ.filter (fun v : Fin 24 => orthoplexBank v = b' ∧ adj24 u v = 1)).card = 4 := by
  intro u
  fin_cases u <;> decide

private theorem totient_72 : Nat.totient 72 = 24 := by
  have hCop : Nat.Coprime (2 ^ 3) (3 ^ 2) := by decide
  have hEq : (72 : ℕ) = 2 ^ 3 * 3 ^ 2 := by norm_num
  rw [hEq, Nat.totient_mul hCop,
    Nat.totient_prime_pow Nat.prime_two (by norm_num),
    Nat.totient_prime_pow Nat.prime_three (by norm_num)]
  norm_num

private theorem totient_360 : Nat.totient 360 = 96 := by
  have hCop : Nat.Coprime 72 5 := by decide
  have hEq : (360 : ℕ) = 72 * 5 := by norm_num
  rw [hEq, Nat.totient_mul hCop, totient_72, Nat.totient_prime (by norm_num)]

/-- **Headline Theorem 4**: Balanced 3-colorability of the 24-cell graph into three 8-vertex
inscribed orthoplex (16-cell) independent banks (every intra-bank pair has inner product
`dot24 u v ∈ {2, 0, -2}`, hence equal, orthogonal, or antipodal, with `adj24 u v = 0`, and each
vertex is adjacent to exactly 4 vertices in each other bank), exact `27 = 3 + 24 = 3^3` finite
`ZMod 3` decomposition of cardinality `3^27` with `ZMod 3`-linear diagonal trace and per-bank sum
invariants, and exact cyclotomic-topological identities `φ(72) = 24`, `φ(360) = 96`, `73` prime,
`73 ≡ 1 (mod 72)`, and `φ(360) - φ(72) + 1 = 73`.

Does not prove: A Jordan-algebra multiplication or Albert algebra `J_3(𝕆(𝔽_3))` isomorphism on
`Ternary27`, uniqueness of the 3-coloring up to `W(F_4)`, or any dynamical gauge-generation
derivation from the three orthoplex banks. -/
theorem thm_th24_three_orthoplex_banks_and_ternary_27_decomposition :
    (∀ b : Fin 3, (Finset.univ.filter (fun v : Fin 24 => orthoplexBank v = b)).card = 8) ∧
    (∀ u v : Fin 24, orthoplexBank u = orthoplexBank v →
      (dot24 u v = 2 ∨ dot24 u v = 0 ∨ dot24 u v = -2) ∧
      dot24 u v ≠ 1 ∧ dot24 u v ≠ -1 ∧ adj24 u v = 0) ∧
    (∀ (u : Fin 24) (b' : Fin 3),
      b' ≠ orthoplexBank u →
      (Finset.univ.filter (fun v : Fin 24 => orthoplexBank v = b' ∧ adj24 u v = 1)).card = 4) ∧
    Fintype.card Ternary27 = 3 ^ 27 ∧
    (3 + 3 * 8 : ℕ) = 27 ∧
    (27 : ℕ) = 3 ^ 3 ∧
    (∀ (c : ZMod 3) (s t : Ternary27),
      ternary27DiagTrace (s + t) = ternary27DiagTrace s + ternary27DiagTrace t ∧
      ternary27DiagTrace (c • s) = c * ternary27DiagTrace s ∧
      (∀ b : Fin 3, ternary27BankSum (s + t) b = ternary27BankSum s b + ternary27BankSum t b) ∧
      (∀ b : Fin 3, ternary27BankSum (c • s) b = c * ternary27BankSum s b)) ∧
    Nat.totient 72 = 24 ∧
    Nat.totient 360 = 96 ∧
    Nat.Prime 73 ∧
    73 % 72 = 1 ∧
    Nat.totient 360 - Nat.totient 72 + 1 = 73 := by
  have hCard27 : Fintype.card Ternary27 = 3 ^ 27 := by
    calc
      Fintype.card Ternary27
          = Fintype.card (Fin 3 → ZMod 3) * Fintype.card (Fin 3 → Fin 8 → ZMod 3) :=
            Fintype.card_prod _ _
      _ = 3 ^ 3 * (3 ^ 8) ^ 3 := by
            simp only [Fintype.card_fun, ZMod.card, Fintype.card_fin]
      _ = 3 ^ 27 := by norm_num
  have hLin : ∀ (c : ZMod 3) (s t : Ternary27),
      ternary27DiagTrace (s + t) = ternary27DiagTrace s + ternary27DiagTrace t ∧
      ternary27DiagTrace (c • s) = c * ternary27DiagTrace s ∧
      (∀ b : Fin 3, ternary27BankSum (s + t) b = ternary27BankSum s b + ternary27BankSum t b) ∧
      (∀ b : Fin 3, ternary27BankSum (c • s) b = c * ternary27BankSum s b) := by
    intro c s t
    refine ⟨?_, ?_, ?_, ?_⟩
    · simp only [ternary27DiagTrace, Prod.fst_add, Pi.add_apply, Finset.sum_add_distrib]
    · simp only [ternary27DiagTrace, Prod.smul_fst, Pi.smul_apply, smul_eq_mul, Finset.mul_sum]
    · intro b
      simp only [ternary27BankSum, Prod.snd_add, Pi.add_apply, Finset.sum_add_distrib]
    · intro b
      simp only [ternary27BankSum, Prod.smul_snd, Pi.smul_apply, smul_eq_mul, Finset.mul_sum]
  have hDiff73 : Nat.totient 360 - Nat.totient 72 + 1 = 73 := by
    rw [totient_360, totient_72]
  exact ⟨orthoplexBank_card, orthoplexBank_independent, orthoplexBank_cross_degree,
    hCard27, by norm_num, by norm_num, hLin,
    totient_72, totient_360, by norm_num, by norm_num, hDiff73⟩

/-! ## Section 5: Anti-Numerology Arithmetic, Running Coupling Non-Constancy, and Tier-C Boundary -/

/-- Assumed perturbative one-loop logarithmic running ansatz `α⁻¹(μ) = α₀ - b * ln(μ / μ₁)` over `ℝ`
(modeling massless/high-scale QED running for `μ₂ > μ₁ ≫ m_e`, distinct from threshold-frozen
Thomson-limit `α⁻¹(0)`). -/
noncomputable def invAlphaRunning (α₀ b μ₁ μ : ℝ) : ℝ :=
  α₀ - b * Real.log (μ / μ₁)

/-- Additive weight sum `List.sum` on finite lists of natural numbers. -/
def additiveHash (w : List ℕ) : ℕ :=
  w.sum

/-- Candid Tier-C boundary separating the exact arithmetic value `137.035999177 ≠ 137` and strict
scale dependence under the assumed perturbative one-loop logarithmic running ansatz
`invAlphaRunning` (`μ₂ > μ₁ ≫ m_e`) from integer identification, together with concrete
non-injectivity witnesses of `additiveHash` (`List.sum`) at `137` and `93`. -/
def TierCAntiNumerologyBoundary : Prop :=
  (∃ (α_ref α_int : ℝ),
    α_ref = (137035999177 : ℝ) / 1000000000 ∧
    α_int = (137 : ℝ) ∧
    α_ref ≠ α_int ∧
    ∀ (b μ₁ μ₂ : ℝ), 0 < b → 0 < μ₁ → μ₁ < μ₂ →
      invAlphaRunning α_ref b μ₁ μ₂ < α_ref ∧
      invAlphaRunning α_ref b μ₁ μ₂ ≠ invAlphaRunning α_int b μ₁ μ₂) ∧
  (∃ (u₁ v₁ u₂ v₂ : List ℕ),
    u₁ ≠ v₁ ∧ additiveHash u₁ = 137 ∧ additiveHash v₁ = 137 ∧
    u₂ ≠ v₂ ∧ additiveHash u₂ = 93 ∧ additiveHash v₂ = 93)

/-- **Headline Theorem 5**: Exact arithmetic falsification of the false identity `137 * 73 = 11111`
(`137 * 73 = 10001 ≠ 11111 = 41 * 271`, `137` prime), strict real-analytic scale dependence of the
assumed perturbative one-loop logarithmic running ansatz `invAlphaRunning α₀ b μ₁ μ` across
positive energy scales `0 < μ₁ < μ₂` (showing no single integer `n : ℤ` matches `invAlphaRunning`
at both `μ₁` and `μ₂`), and the candid Tier-C boundary separating `137.035999177 ≠ 137` and
`List.sum` collisions at `137` and `93` from dynamical UV/RG derivation.

Does not prove: A derivation of the one-loop QED beta function or `α⁻¹(0)` from the microscopic
automaton, infrared threshold freezing below the electron mass `m_e`, or any general theorem about
empirical physics beyond the assumed logarithmic running ansatz `invAlphaRunning` and `List.sum`
non-injectivity. -/
theorem thm_th24_anti_numerology_scope_and_running_alpha_boundary :
    137 * 73 = 10001 ∧
    137 * 73 ≠ 11111 ∧
    41 * 271 = 11111 ∧
    Nat.Prime 137 ∧
    (∀ (α₀ b μ₁ μ₂ : ℝ), 0 < b → 0 < μ₁ → μ₁ < μ₂ →
      invAlphaRunning α₀ b μ₁ μ₁ = α₀ ∧
      invAlphaRunning α₀ b μ₁ μ₂ < α₀ ∧
      ¬ ∃ n : ℤ,
        invAlphaRunning α₀ b μ₁ μ₁ = (n : ℝ) ∧
        invAlphaRunning α₀ b μ₁ μ₂ = (n : ℝ)) ∧
    TierCAntiNumerologyBoundary := by
  have hRun : ∀ (α₀ b μ₁ μ₂ : ℝ), 0 < b → 0 < μ₁ → μ₁ < μ₂ →
      invAlphaRunning α₀ b μ₁ μ₁ = α₀ ∧
      invAlphaRunning α₀ b μ₁ μ₂ < α₀ ∧
      ¬ ∃ n : ℤ,
        invAlphaRunning α₀ b μ₁ μ₁ = (n : ℝ) ∧
        invAlphaRunning α₀ b μ₁ μ₂ = (n : ℝ) := by
    intro α₀ b μ₁ μ₂ hb hμ₁ hlt
    have hAt1 : invAlphaRunning α₀ b μ₁ μ₁ = α₀ := by
      unfold invAlphaRunning
      rw [div_self (ne_of_gt hμ₁), Real.log_one, mul_zero, sub_zero]
    have hRatio : 1 < μ₂ / μ₁ := (one_lt_div hμ₁).mpr hlt
    have hLogPos : 0 < Real.log (μ₂ / μ₁) := Real.log_pos hRatio
    have hDropPos : 0 < b * Real.log (μ₂ / μ₁) := mul_pos hb hLogPos
    have hLt : invAlphaRunning α₀ b μ₁ μ₂ < α₀ := by
      unfold invAlphaRunning
      linarith
    have hNoInt : ¬ ∃ n : ℤ,
        invAlphaRunning α₀ b μ₁ μ₁ = (n : ℝ) ∧
        invAlphaRunning α₀ b μ₁ μ₂ = (n : ℝ) := by
      rintro ⟨n, h1, h2⟩
      rw [hAt1] at h1
      linarith
    exact ⟨hAt1, hLt, hNoInt⟩
  have hBoundary : TierCAntiNumerologyBoundary := by
    refine ⟨?_, ?_⟩
    · refine ⟨(137035999177 : ℝ) / 1000000000, (137 : ℝ), rfl, rfl, by norm_num, ?_⟩
      intro b μ₁ μ₂ hb hμ₁ hlt
      refine ⟨(hRun ((137035999177 : ℝ) / 1000000000) b μ₁ μ₂ hb hμ₁ hlt).2.1, ?_⟩
      intro hEq
      unfold invAlphaRunning at hEq
      linarith
    · refine ⟨[100, 30, 7], [73, 64], [60, 33], [31, 31, 31],
        by decide, by decide, by decide, by decide, by decide, by decide⟩
  exact ⟨by norm_num, by norm_num, by norm_num, by norm_num, hRun, hBoundary⟩

end TernaryHypercube24CellIsotropyAndSpectrum
end Vibe

end
