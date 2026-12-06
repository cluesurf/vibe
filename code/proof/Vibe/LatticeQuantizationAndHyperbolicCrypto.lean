module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Group.Defs
public import Mathlib.Algebra.Order.BigOperators.Group.Finset
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Rat.Defs
public import Vibe.Algebra

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Half-Edge Port-Map Confluence, Walsh-Hadamard Quantization, Cyclotomic `ℤ[ζ₉]` Ring-LWE, and Cayley Hash Algebra

Scope: Half-edge port-map interaction-net strong confluence, arbitrary-dimension Walsh-Hadamard quantization MSE preservation, exact ninth cyclotomic ring `ℤ[ζ₉]` Galois norms and `E₈` separation, and Cayley-graph walk hash homomorphism and parity obstructions.
1. Half-edge port-map interaction net structure (`wire (wire p) = p`, `wire p ≠ p`), exact wire
   contraction `splice`, preservation of the port-map involution, unconditional one-step
   Church-Rosser commutation of `splice` and multi-port `spliceList` steps across arbitrary
   shared auxiliary wires and closed loops, and active-pair annihilation commutation.
2. Arbitrary-dimension `2^k` recursive Walsh-Hadamard transform over `ℚ` paired with Rademacher
   sign flips: exact `2^k`-scaled squared-norm isometry, exact involution, and exact
   quantization-MSE preservation between the original and Hadamard domains.
3. Exact ninth cyclotomic ring `ℤ[ζ₉]` (`Φ₉(x) = x⁶ + x³ + 1`, bridged to `Vibe.Ninth`): all
   six Galois automorphisms as ring homomorphisms, multiplicativity of the algebraic field norm,
   ramified-prime norm `N(1 - ζ₉) = 3`, and constructive proof that every pair of distinct points
   in `E₈ = D₈ ∪ (D₈ + (1/2)⁸)` has squared Euclidean separation at least `2`.
4. Cayley-graph walk hash over arbitrary monoids: left-translation equivariance, concatenation
   homomorphism `H(m₁ ++ m₂) = H(m₁) * H(m₂)`, collision extension, explicit involution
   backtracking and commuting-pair collisions, and exact determinant-parity homomorphism leak.

Does not prove: Empirical neural perplexity curves, finite-precision IEEE-754 rounding error
bounds, cryptographic collision resistance or post-quantum security reductions of Cayley hashes
or low-degree cyclotomic Ring-LWE instances, or physical hardware throughput guarantees.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace LatticeQuantizationAndHyperbolicCrypto

/-! ## Section 1: Half-Edge Port-Map Interaction Nets and Shared-Wire Strong Confluence -/

/-- A half-edge port belonging to node `node` at port index `slot` (`0` principal, `1..2` auxiliary). -/
structure Port (α : Type) where
  node : α
  slot : Fin 3
  deriving DecidableEq

/-- A valid half-edge wiring map is an irreflexive involution on ports. -/
def IsPortWiring {P : Type} (w : P → P) : Prop :=
  (∀ p : P, w (w p) = p) ∧ (∀ p : P, w p ≠ p)

/-- Two distinct nodes form an active pair when their principal ports (`slot = 0`) are wired together. -/
def IsActivePair {α : Type} (w : Port α → Port α) (u v : α) : Prop :=
  u ≠ v ∧ w ⟨u, 0⟩ = ⟨v, 0⟩

/-- Two active pairs denote the same unordered redex. -/
def SameRedex {α : Type} (u₁ v₁ u₂ v₂ : α) : Prop :=
  (u₁ = u₂ ∧ v₁ = v₂) ∨ (u₁ = v₂ ∧ v₁ = u₂)

/-- Exact half-edge wire contraction: bridges `w a` directly to `w b` and retires `a ↔ b`.
    When `w a = b`, `a` and `b` are already wired together and the map is unchanged. -/
def splice {P : Type} [DecidableEq P] (w : P → P) (a b : P) : P → P :=
  if w a = b then w
  else fun p =>
    if p = a then b
    else if p = b then a
    else if p = w a then w b
    else if p = w b then w a
    else w p

/-- Sequential application of a list of half-edge wire contractions. -/
def spliceList {P : Type} [DecidableEq P] (w : P → P) : List (P × P) → (P → P)
  | [] => w
  | (a, b) :: rest => spliceList (splice w a b) rest

/-- Port-level annihilation step on an active pair `(u, v)`: splices both auxiliary wire pairs
    `(⟨u, 1⟩, ⟨v, 1⟩)` and `(⟨u, 2⟩, ⟨v, 2⟩)`. -/
def annihilateStep {α : Type} [DecidableEq α] (w : Port α → Port α) (u v : α) :
    Port α → Port α :=
  splice (splice w ⟨u, 1⟩ ⟨v, 1⟩) ⟨u, 2⟩ ⟨v, 2⟩

private theorem wiring_inj {P : Type} {w : P → P} (hw : IsPortWiring w) {x y : P}
    (h : w x = w y) : x = y := by
  have h1 := congrArg w h
  rw [hw.1 x, hw.1 y] at h1
  exact h1

private theorem wiring_symm {P : Type} {w : P → P} (hw : IsPortWiring w) {x y : P}
    (h : w x = y) : w y = x := by
  rw [← h, hw.1 x]

private theorem splice_eq_self {P : Type} [DecidableEq P] {w : P → P} {a b : P}
    (h : w a = b) : splice w a b = w := by
  unfold splice; simp [h]

private theorem splice_apply_ne {P : Type} [DecidableEq P] {w : P → P} {a b : P}
    (h : w a ≠ b) (p : P) :
    splice w a b p =
      if p = a then b
      else if p = b then a
      else if p = w a then w b
      else if p = w b then w a
      else w p := by
  unfold splice; simp [h]

private theorem splice_preserves_wiring {P : Type} [DecidableEq P] {w : P → P}
    (hw : IsPortWiring w) {a b : P} (hab : a ≠ b) : IsPortWiring (splice w a b) := by
  by_cases hwa : w a = b
  · rw [splice_eq_self hwa]; exact hw
  · have hwa_ne_a : w a ≠ a := hw.2 a
    have hwb_ne_b : w b ≠ b := hw.2 b
    have hwb_ne_a : w b ≠ a := fun h => hwa (wiring_symm hw h)
    have hwa_ne_wb : w a ≠ w b := fun h => hab (wiring_inj hw h)
    constructor
    · intro p
      rw [splice_apply_ne hwa, splice_apply_ne hwa]
      by_cases hpa : p = a
      · subst hpa; simp [hab.symm]
      · by_cases hpb : p = b
        · subst hpb; simp
        · by_cases hpwa : p = w a
          · subst hpwa; simp [hwa_ne_a, hwa, hwb_ne_a, hwb_ne_b, hwa_ne_wb.symm]
          · by_cases hpwb : p = w b
            · subst hpwb; simp [hwb_ne_a, hwb_ne_b, hwa_ne_wb.symm, hwa_ne_a, hwa]
            · have hwpa : w p ≠ a := fun h => hpwa (wiring_symm hw h).symm
              have hwpb : w p ≠ b := fun h => hpwb (wiring_symm hw h).symm
              have hwpwa : w p ≠ w a := fun h => hpa (wiring_inj hw h)
              have hwpwb : w p ≠ w b := fun h => hpb (wiring_inj hw h)
              simp [hpa, hpb, hpwa, hpwb, hwpa, hwpb, hwpwa, hwpwb, hw.1 p]
    · intro p
      rw [splice_apply_ne hwa]
      by_cases hpa : p = a
      · subst hpa; simp [hab.symm]
      · by_cases hpb : p = b
        · subst hpb; simp [hpa, hab]
        · by_cases hpwa : p = w a
          · subst hpwa; simp [hwa_ne_a, hwa, hwa_ne_wb.symm]
          · by_cases hpwb : p = w b
            · subst hpwb; simp [hwb_ne_a, hwb_ne_b, hwa_ne_wb.symm, hwa_ne_wb]
            · simp [hpa, hpb, hpwa, hpwb, hw.2 p]

private theorem splice_symm {P : Type} [DecidableEq P] {w : P → P}
    (hw : IsPortWiring w) {a b : P} (hab : a ≠ b) :
    splice w a b = splice w b a := by
  by_cases hwa : w a = b
  · have hwb : w b = a := wiring_symm hw hwa
    rw [splice_eq_self hwa, splice_eq_self hwb]
  · have hwb : w b ≠ a := fun h => hwa (wiring_symm hw h)
    have hwa_ne_a : w a ≠ a := hw.2 a
    have hwb_ne_b : w b ≠ b := hw.2 b
    have hwa_ne_wb : w a ≠ w b := fun h => hab (wiring_inj hw h)
    funext p
    rw [splice_apply_ne hwa, splice_apply_ne hwb]
    by_cases hpa : p = a
    · subst hpa; simp [hab]
    · by_cases hpb : p = b
      · subst hpb; simp [hab.symm]
      · by_cases hpwa : p = w a
        · subst hpwa; simp [hwa_ne_a, hwa, hwa_ne_wb]
        · by_cases hpwb : p = w b
          · subst hpwb; simp [hwb, hwb_ne_b, hwa_ne_wb.symm]
          · simp [hpa, hpb, hpwa, hpwb]

private theorem splice_comm_two_shared {P : Type} [DecidableEq P] {w : P → P}
    (hw : IsPortWiring w) {a₁ b₁ a₂ b₂ : P}
    (hab1 : a₁ ≠ b₁) (ha1a2 : a₁ ≠ a₂) (ha1b2 : a₁ ≠ b₂)
    (hb1a2 : b₁ ≠ a₂) (hb1b2 : b₁ ≠ b₂) (hab2 : a₂ ≠ b₂)
    (hsh1 : w a₁ = a₂) (hsh2 : w b₁ = b₂) :
    splice (splice w a₁ b₁) a₂ b₂ = splice (splice w a₂ b₂) a₁ b₁ := by
  have hwa2 : w a₂ = a₁ := wiring_symm hw hsh1
  have hwb2 : w b₂ = b₁ := wiring_symm hw hsh2
  have h1ne : w a₁ ≠ b₁ := by rw [hsh1]; exact hb1a2.symm
  have h2ne : w a₂ ≠ b₂ := by rw [hwa2]; exact ha1b2
  have hstep1 : splice w a₁ b₁ a₂ = b₂ := by
    rw [splice_apply_ne h1ne]
    simp [ha1a2.symm, hb1a2.symm, hsh1, hsh2]
  have hstep2 : splice w a₂ b₂ a₁ = b₁ := by
    rw [splice_apply_ne h2ne]
    simp [ha1a2, ha1b2, hwa2, hwb2]
  rw [splice_eq_self hstep1, splice_eq_self hstep2]
  funext p
  rw [splice_apply_ne h1ne, splice_apply_ne h2ne, hsh1, hsh2, hwa2, hwb2]
  by_cases h1 : p = a₁
  · subst h1; simp [ha1a2, ha1b2]
  · by_cases h2 : p = b₁
    · subst h2; simp [hb1a2, hb1b2, hab1.symm]
    · by_cases h3 : p = a₂
      · subst h3; simp [ha1a2.symm, hb1a2.symm]
      · by_cases h4 : p = b₂
        · subst h4; simp [ha1b2.symm, hb1b2.symm, hab2.symm]
        · simp [h1, h2, h3, h4]

private theorem splice_comm_one_shared {P : Type} [DecidableEq P] {w : P → P}
    (hw : IsPortWiring w) {a₁ b₁ a₂ b₂ : P}
    (hab1 : a₁ ≠ b₁) (ha1a2 : a₁ ≠ a₂) (ha1b2 : a₁ ≠ b₂)
    (hb1a2 : b₁ ≠ a₂) (hb1b2 : b₁ ≠ b₂) (hab2 : a₂ ≠ b₂)
    (hsh : w b₁ = a₂)
    (hwa1_ne_b1 : w a₁ ≠ b₁) (hwa1_ne_b2 : w a₁ ≠ b₂) :
    splice (splice w a₁ b₁) a₂ b₂ = splice (splice w a₂ b₂) a₁ b₁ := by
  have hwa2 : w a₂ = b₁ := wiring_symm hw hsh
  have hwa1_ne_a1 : w a₁ ≠ a₁ := hw.2 a₁
  have hwa1_ne_a2 : w a₁ ≠ a₂ := fun h => hab1 (wiring_inj hw (h.trans hsh.symm))
  have hwb2_ne_b2 : w b₂ ≠ b₂ := hw.2 b₂
  have hwb2_ne_a2 : w b₂ ≠ a₂ := fun h => hb1b2 (wiring_inj hw (hsh.trans h.symm))
  have hwb2_ne_b1 : w b₂ ≠ b₁ := fun h => hab2 (wiring_inj hw (hwa2.trans h.symm))
  have hwb2_ne_a1 : w b₂ ≠ a₁ := fun h => hwa1_ne_b2 (wiring_symm hw h)
  have hwa1_ne_wb2 : w a₁ ≠ w b₂ := fun h => ha1b2 (wiring_inj hw h)
  have h1ne : w a₁ ≠ b₁ := hwa1_ne_b1
  have h2ne : w a₂ ≠ b₂ := by rw [hwa2]; exact hb1b2
  have hw1_a2 : splice w a₁ b₁ a₂ = w a₁ := by
    rw [splice_apply_ne h1ne]
    simp [ha1a2.symm, hb1a2.symm, hwa1_ne_a2.symm, hsh]
  have hw1_b2 : splice w a₁ b₁ b₂ = w b₂ := by
    rw [splice_apply_ne h1ne]
    simp [ha1b2.symm, hb1b2.symm, hwa1_ne_b2.symm, hsh, hab2.symm]
  have hw2_a1 : splice w a₂ b₂ a₁ = w a₁ := by
    rw [splice_apply_ne h2ne]
    simp [ha1a2, ha1b2, hwa2, hab1, hwb2_ne_a1.symm]
  have hw2_b1 : splice w a₂ b₂ b₁ = w b₂ := by
    rw [splice_apply_ne h2ne]
    simp [hb1a2, hb1b2, hwa2]
  have hL_ne : splice w a₁ b₁ a₂ ≠ b₂ := by rw [hw1_a2]; exact hwa1_ne_b2
  have hR_ne : splice w a₂ b₂ a₁ ≠ b₁ := by rw [hw2_a1]; exact hwa1_ne_b1
  funext p
  rw [splice_apply_ne hL_ne, splice_apply_ne hR_ne, hw1_a2, hw1_b2, hw2_a1, hw2_b1]
  by_cases h1 : p = a₁
  · subst h1; simp only [ha1a2, ha1b2, hwa1_ne_a1.symm, hwb2_ne_a1.symm, ↓reduceIte]
    rw [splice_apply_ne h1ne]; simp
  · by_cases h2 : p = b₁
    · subst h2; simp only [hb1a2, hb1b2, hwa1_ne_b1.symm, hwb2_ne_b1.symm, hab1.symm, ↓reduceIte]
      rw [splice_apply_ne h1ne]; simp [hab1.symm]
    · by_cases h3 : p = a₂
      · subst h3; simp only [ha1a2.symm, hb1a2.symm, hwa1_ne_a2.symm, hwb2_ne_a2.symm, ↓reduceIte]
        rw [splice_apply_ne h2ne]; simp
      · by_cases h4 : p = b₂
        · subst h4; simp only [ha1b2.symm, hb1b2.symm, hwa1_ne_b2.symm, hwb2_ne_b2.symm, hab2.symm, ↓reduceIte]
          rw [splice_apply_ne h2ne]; simp [hab2.symm]
        · by_cases h5 : p = w a₁
          · subst h5; simp [hwa1_ne_a1, hwa1_ne_b1, hwa1_ne_a2, hwa1_ne_b2]
          · by_cases h6 : p = w b₂
            · subst h6; simp [hwb2_ne_a1, hwb2_ne_b1, hwb2_ne_a2, hwb2_ne_b2, hwa1_ne_wb2.symm]
            · simp only [h1, h2, h3, h4, h5, h6, ↓reduceIte]
              rw [splice_apply_ne h1ne, splice_apply_ne h2ne]
              simp [h1, h2, h3, h4, h5, h6, hsh, hwa2]

private theorem splice_comm_zero_shared {P : Type} [DecidableEq P] {w : P → P}
    (hw : IsPortWiring w) {a₁ b₁ a₂ b₂ : P}
    (hab1 : a₁ ≠ b₁) (ha1a2 : a₁ ≠ a₂) (ha1b2 : a₁ ≠ b₂)
    (hb1a2 : b₁ ≠ a₂) (hb1b2 : b₁ ≠ b₂) (hab2 : a₂ ≠ b₂)
    (h1ne : w a₁ ≠ b₁) (h2ne : w a₂ ≠ b₂)
    (hwa1_ne_a2 : w a₁ ≠ a₂) (hwa1_ne_b2 : w a₁ ≠ b₂)
    (hwb1_ne_a2 : w b₁ ≠ a₂) (hwb1_ne_b2 : w b₁ ≠ b₂) :
    splice (splice w a₁ b₁) a₂ b₂ = splice (splice w a₂ b₂) a₁ b₁ := by
  have hwa1_ne_a1 : w a₁ ≠ a₁ := hw.2 a₁
  have hwb1_ne_b1 : w b₁ ≠ b₁ := hw.2 b₁
  have hwb1_ne_a1 : w b₁ ≠ a₁ := fun h => h1ne (wiring_symm hw h)
  have hwa2_ne_a2 : w a₂ ≠ a₂ := hw.2 a₂
  have hwb2_ne_b2 : w b₂ ≠ b₂ := hw.2 b₂
  have hwb2_ne_a2 : w b₂ ≠ a₂ := fun h => h2ne (wiring_symm hw h)
  have hwa2_ne_a1 : w a₂ ≠ a₁ := fun h => hwa1_ne_a2 (wiring_symm hw h)
  have hwa2_ne_b1 : w a₂ ≠ b₁ := fun h => hwb1_ne_a2 (wiring_symm hw h)
  have hwb2_ne_a1 : w b₂ ≠ a₁ := fun h => hwa1_ne_b2 (wiring_symm hw h)
  have hwb2_ne_b1 : w b₂ ≠ b₁ := fun h => hwb1_ne_b2 (wiring_symm hw h)
  have hwa1_ne_wb1 : w a₁ ≠ w b₁ := fun h => hab1 (wiring_inj hw h)
  have hwa2_ne_wb2 : w a₂ ≠ w b₂ := fun h => hab2 (wiring_inj hw h)
  have hwa1_ne_wa2 : w a₁ ≠ w a₂ := fun h => ha1a2 (wiring_inj hw h)
  have hwa1_ne_wb2 : w a₁ ≠ w b₂ := fun h => ha1b2 (wiring_inj hw h)
  have hwb1_ne_wa2 : w b₁ ≠ w a₂ := fun h => hb1a2 (wiring_inj hw h)
  have hwb1_ne_wb2 : w b₁ ≠ w b₂ := fun h => hb1b2 (wiring_inj hw h)
  have hw1_a2 : splice w a₁ b₁ a₂ = w a₂ := by
    rw [splice_apply_ne h1ne]
    simp [ha1a2.symm, hb1a2.symm, hwa1_ne_a2.symm, hwb1_ne_a2.symm]
  have hw1_b2 : splice w a₁ b₁ b₂ = w b₂ := by
    rw [splice_apply_ne h1ne]
    simp [ha1b2.symm, hb1b2.symm, hwa1_ne_b2.symm, hwb1_ne_b2.symm]
  have hw2_a1 : splice w a₂ b₂ a₁ = w a₁ := by
    rw [splice_apply_ne h2ne]
    simp [ha1a2, ha1b2, hwa2_ne_a1.symm, hwb2_ne_a1.symm]
  have hw2_b1 : splice w a₂ b₂ b₁ = w b₁ := by
    rw [splice_apply_ne h2ne]
    simp [hb1a2, hb1b2, hwa2_ne_b1.symm, hwb2_ne_b1.symm]
  have hL_ne : splice w a₁ b₁ a₂ ≠ b₂ := by rw [hw1_a2]; exact h2ne
  have hR_ne : splice w a₂ b₂ a₁ ≠ b₁ := by rw [hw2_a1]; exact h1ne
  funext p
  rw [splice_apply_ne hL_ne, splice_apply_ne hR_ne, hw1_a2, hw1_b2, hw2_a1, hw2_b1]
  by_cases h1 : p = a₁
  · subst h1; simp only [ha1a2, ha1b2, hwa2_ne_a1.symm, hwb2_ne_a1.symm, ↓reduceIte]
    rw [splice_apply_ne h1ne]; simp
  · by_cases h2 : p = b₁
    · subst h2; simp only [hb1a2, hb1b2, hwa2_ne_b1.symm, hwb2_ne_b1.symm, hab1.symm, ↓reduceIte]
      rw [splice_apply_ne h1ne]; simp [hab1.symm]
    · by_cases h3 : p = a₂
      · subst h3; simp only [ha1a2.symm, hb1a2.symm, hwa1_ne_a2.symm, hwb1_ne_a2.symm, ↓reduceIte]
        rw [splice_apply_ne h2ne]; simp
      · by_cases h4 : p = b₂
        · subst h4; simp only [ha1b2.symm, hb1b2.symm, hwa1_ne_b2.symm, hwb1_ne_b2.symm, hab2.symm, ↓reduceIte]
          rw [splice_apply_ne h2ne]; simp [hab2.symm]
        · by_cases h5 : p = w a₁
          · subst h5; simp only [hwa1_ne_a1, h1ne, hwa1_ne_a2, hwa1_ne_b2, hwa1_ne_wa2, hwa1_ne_wb2, ↓reduceIte]
            rw [splice_apply_ne h1ne]; simp [hwa1_ne_a1, h1ne]
          · by_cases h6 : p = w b₁
            · subst h6; simp only [hwb1_ne_a1, hwb1_ne_b1, hwb1_ne_a2, hwb1_ne_b2, hwa1_ne_wb1.symm, hwb1_ne_wa2, hwb1_ne_wb2, ↓reduceIte]
              rw [splice_apply_ne h1ne]; simp [hwb1_ne_a1, hwb1_ne_b1, hwa1_ne_wb1.symm]
            · by_cases h7 : p = w a₂
              · subst h7; simp only [hwa2_ne_a1, hwa2_ne_b1, hwa2_ne_a2, h2ne, hwa1_ne_wa2.symm, hwb1_ne_wa2.symm, ↓reduceIte]
                rw [splice_apply_ne h2ne]; simp [hwa2_ne_a2, h2ne]
              · by_cases h8 : p = w b₂
                · subst h8; simp only [hwb2_ne_a1, hwb2_ne_b1, hwb2_ne_a2, hwb2_ne_b2, hwa1_ne_wb2.symm, hwb1_ne_wb2.symm, hwa2_ne_wb2.symm, ↓reduceIte]
                  rw [splice_apply_ne h2ne]; simp [hwb2_ne_a2, hwb2_ne_b2, hwa2_ne_wb2.symm]
                · simp only [h1, h2, h3, h4, h5, h6, h7, h8, ↓reduceIte]
                  rw [splice_apply_ne h1ne, splice_apply_ne h2ne]
                  simp [h1, h2, h3, h4, h5, h6, h7, h8]

/-- Fundamental Half-Edge Confluence Lemma: contracting any two disjoint port pairs commutes
    unconditionally, including when 1 or 2 auxiliary wires directly link the two pairs. -/
private theorem splice_comm {P : Type} [DecidableEq P] {w : P → P}
    (hw : IsPortWiring w) {a₁ b₁ a₂ b₂ : P}
    (hab1 : a₁ ≠ b₁) (ha1a2 : a₁ ≠ a₂) (ha1b2 : a₁ ≠ b₂)
    (hb1a2 : b₁ ≠ a₂) (hb1b2 : b₁ ≠ b₂) (hab2 : a₂ ≠ b₂) :
    splice (splice w a₁ b₁) a₂ b₂ = splice (splice w a₂ b₂) a₁ b₁ := by
  by_cases h1 : w a₁ = b₁
  · rw [splice_eq_self h1]
    by_cases h2 : w a₂ = b₂
    · rw [splice_eq_self h2, splice_eq_self h1]
    · have hwa2_ne_a1 : w a₂ ≠ a₁ := fun h => hb1a2 (by rw [← h1, ← h, hw.1 a₂])
      have hwb2_ne_a1 : w b₂ ≠ a₁ := fun h => hb1b2 (by rw [← h1, ← h, hw.1 b₂])
      have hkeep : splice w a₂ b₂ a₁ = b₁ := by
        rw [splice_apply_ne h2]
        simp [ha1a2, ha1b2, hwa2_ne_a1.symm, hwb2_ne_a1.symm, h1]
      rw [splice_eq_self hkeep]
  · by_cases h2 : w a₂ = b₂
    · rw [splice_eq_self h2]
      have hwa1_ne_a2 : w a₁ ≠ a₂ := fun h => ha1b2 (by rw [← h2, ← h, hw.1 a₁])
      have hwb1_ne_a2 : w b₁ ≠ a₂ := fun h => hb1b2 (by rw [← h2, ← h, hw.1 b₁])
      have hkeep : splice w a₁ b₁ a₂ = b₂ := by
        rw [splice_apply_ne h1]
        simp [ha1a2.symm, hb1a2.symm, hwa1_ne_a2.symm, hwb1_ne_a2.symm, h2]
      rw [splice_eq_self hkeep]
    · by_cases hwa1_a2 : w a₁ = a₂
      · by_cases hwb1_b2 : w b₁ = b₂
        · exact splice_comm_two_shared hw hab1 ha1a2 ha1b2 hb1a2 hb1b2 hab2 hwa1_a2 hwb1_b2
        · rw [splice_symm hw hab1, splice_symm (splice_preserves_wiring hw hab2) hab1]
          exact splice_comm_one_shared hw hab1.symm hb1a2 hb1b2 ha1a2 ha1b2 hab2 hwa1_a2
            (fun h => h1 (wiring_symm hw h)) hwb1_b2
      · by_cases hwa1_b2 : w a₁ = b₂
        · by_cases hwb1_a2 : w b₁ = a₂
          · rw [splice_symm (splice_preserves_wiring hw hab1) hab2, splice_symm hw hab2]
            exact splice_comm_two_shared hw hab1 ha1b2 ha1a2 hb1b2 hb1a2 hab2.symm hwa1_b2 hwb1_a2
          · rw [splice_symm hw hab1, splice_symm (splice_preserves_wiring hw hab2) hab1,
                splice_symm (splice_preserves_wiring hw hab1.symm) hab2, splice_symm hw hab2]
            exact splice_comm_one_shared hw hab1.symm hb1b2 hb1a2 ha1b2 ha1a2 hab2.symm hwa1_b2
              (fun h => h1 (wiring_symm hw h)) hwb1_a2
        · by_cases hwb1_a2 : w b₁ = a₂
          · exact splice_comm_one_shared hw hab1 ha1a2 ha1b2 hb1a2 hb1b2 hab2 hwb1_a2 h1 hwa1_b2
          · by_cases hwb1_b2 : w b₁ = b₂
            · rw [splice_symm (splice_preserves_wiring hw hab1) hab2, splice_symm hw hab2]
              exact splice_comm_one_shared hw hab1 ha1b2 ha1a2 hb1b2 hb1a2 hab2.symm hwb1_b2 h1 hwa1_a2
            · exact splice_comm_zero_shared hw hab1 ha1a2 ha1b2 hb1a2 hb1b2 hab2 h1 h2
                hwa1_a2 hwa1_b2 hwb1_a2 hwb1_b2

private theorem spliceList_preserves_wiring {P : Type} [DecidableEq P]
    (ops : List (P × P)) (hValid : ∀ p ∈ ops, p.1 ≠ p.2) :
    ∀ w : P → P, IsPortWiring w → IsPortWiring (spliceList w ops) := by
  induction ops with
  | nil => intro w hw; exact hw
  | cons hd tl ih =>
    intro w hw
    have hhd : hd.1 ≠ hd.2 := hValid hd (List.Mem.head _)
    have htl : ∀ p ∈ tl, p.1 ≠ p.2 := fun p hp => hValid p (List.Mem.tail _ hp)
    exact ih htl (splice w hd.1 hd.2) (splice_preserves_wiring hw hhd)

private theorem spliceList_comm_single {P : Type} [DecidableEq P]
    (ops : List (P × P)) (a b : P) (hab : a ≠ b)
    (hValid : ∀ p ∈ ops, p.1 ≠ p.2)
    (hDisj : ∀ p ∈ ops, p.1 ≠ a ∧ p.1 ≠ b ∧ p.2 ≠ a ∧ p.2 ≠ b) :
    ∀ w : P → P, IsPortWiring w →
      splice (spliceList w ops) a b = spliceList (splice w a b) ops := by
  induction ops with
  | nil => intro w _; rfl
  | cons hd tl ih =>
    intro w hw
    have hhd : hd.1 ≠ hd.2 := hValid hd (List.Mem.head _)
    have htl : ∀ p ∈ tl, p.1 ≠ p.2 := fun p hp => hValid p (List.Mem.tail _ hp)
    have hhdD := hDisj hd (List.Mem.head _)
    have htlD : ∀ p ∈ tl, p.1 ≠ a ∧ p.1 ≠ b ∧ p.2 ≠ a ∧ p.2 ≠ b :=
      fun p hp => hDisj p (List.Mem.tail _ hp)
    dsimp [spliceList]
    rw [ih htl htlD (splice w hd.1 hd.2) (splice_preserves_wiring hw hhd)]
    rw [splice_comm hw hhd hhdD.1 hhdD.2.1 hhdD.2.2.1 hhdD.2.2.2 hab]

private theorem spliceList_comm {P : Type} [DecidableEq P]
    (ops₁ ops₂ : List (P × P))
    (hV₁ : ∀ p ∈ ops₁, p.1 ≠ p.2)
    (hV₂ : ∀ p ∈ ops₂, p.1 ≠ p.2)
    (hDisj : ∀ p ∈ ops₁, ∀ q ∈ ops₂, p.1 ≠ q.1 ∧ p.1 ≠ q.2 ∧ p.2 ≠ q.1 ∧ p.2 ≠ q.2) :
    ∀ w : P → P, IsPortWiring w →
      spliceList (spliceList w ops₁) ops₂ = spliceList (spliceList w ops₂) ops₁ := by
  induction ops₂ with
  | nil => intro w _; rfl
  | cons hd tl ih =>
    intro w hw
    have hhd : hd.1 ≠ hd.2 := hV₂ hd (List.Mem.head _)
    have htl : ∀ q ∈ tl, q.1 ≠ q.2 := fun q hq => hV₂ q (List.Mem.tail _ hq)
    have hhdD : ∀ p ∈ ops₁, p.1 ≠ hd.1 ∧ p.1 ≠ hd.2 ∧ p.2 ≠ hd.1 ∧ p.2 ≠ hd.2 :=
      fun p hp => hDisj p hp hd (List.Mem.head _)
    have htlD : ∀ p ∈ ops₁, ∀ q ∈ tl, p.1 ≠ q.1 ∧ p.1 ≠ q.2 ∧ p.2 ≠ q.1 ∧ p.2 ≠ q.2 :=
      fun p hp q hq => hDisj p hp q (List.Mem.tail _ hq)
    dsimp [spliceList]
    rw [spliceList_comm_single ops₁ hd.1 hd.2 hhd hV₁ hhdD w hw]
    exact ih htl htlD (splice w hd.1 hd.2) (splice_preserves_wiring hw hhd)

private theorem active_pairs_disjoint {α : Type} {w : Port α → Port α} (hw : IsPortWiring w)
    {u₁ v₁ u₂ v₂ : α}
    (h1 : IsActivePair w u₁ v₁) (h2 : IsActivePair w u₂ v₂)
    (hNe : ¬ SameRedex u₁ v₁ u₂ v₂) :
    u₁ ≠ u₂ ∧ u₁ ≠ v₂ ∧ v₁ ≠ u₂ ∧ v₁ ≠ v₂ := by
  have h1s : w ⟨v₁, 0⟩ = ⟨u₁, 0⟩ := wiring_symm hw h1.2
  have h2s : w ⟨v₂, 0⟩ = ⟨u₂, 0⟩ := wiring_symm hw h2.2
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro heq
    subst heq
    have hv := h1.2.symm.trans h2.2
    exact hNe (Or.inl ⟨rfl, (Port.mk.inj hv).1⟩)
  · intro heq
    subst heq
    have hv := h1.2.symm.trans h2s
    exact hNe (Or.inr ⟨rfl, (Port.mk.inj hv).1⟩)
  · intro heq
    subst heq
    have hu := h1s.symm.trans h2.2
    exact hNe (Or.inr ⟨(Port.mk.inj hu).1, rfl⟩)
  · intro heq
    subst heq
    have hu := h1s.symm.trans h2s
    exact hNe (Or.inl ⟨(Port.mk.inj hu).1, rfl⟩)

/-- Headline Theorem 1 (Half-Edge Port-Map Interaction-Net Strong Confluence):
    1. Every half-edge `splice` preserves the loopless port-map involution `IsPortWiring`.
    2. Contracting any two disjoint port pairs commutes unconditionally in one step, including
       when the pairs are directly linked by 1 or 2 shared auxiliary wires.
    3. Multi-port `spliceList` rewrites (annihilation, commutation, erasure split) supported on
       disjoint port sets preserve `IsPortWiring` and commute identically in one step.
    4. Firing `annihilateStep` on any two distinct active pairs `(u₁, v₁)` and `(u₂, v₂)` in any
       half-edge `PortNet` preserves `IsPortWiring` and commutes strictly in one step with zero
       restriction on shared auxiliary wires between the two redexes. -/
theorem thm_lqhc_port_map_interaction_net_confluence :
    (∀ {P : Type} [DecidableEq P] {w : P → P} {a b : P},
      IsPortWiring w → a ≠ b → IsPortWiring (splice w a b)) ∧
    (∀ {P : Type} [DecidableEq P] {w : P → P} {a₁ b₁ a₂ b₂ : P},
      IsPortWiring w →
      a₁ ≠ b₁ → a₁ ≠ a₂ → a₁ ≠ b₂ → b₁ ≠ a₂ → b₁ ≠ b₂ → a₂ ≠ b₂ →
      splice (splice w a₁ b₁) a₂ b₂ = splice (splice w a₂ b₂) a₁ b₁) ∧
    (∀ {P : Type} [DecidableEq P] (ops₁ ops₂ : List (P × P)) (w : P → P),
      IsPortWiring w →
      (∀ p ∈ ops₁, p.1 ≠ p.2) →
      (∀ q ∈ ops₂, q.1 ≠ q.2) →
      (∀ p ∈ ops₁, ∀ q ∈ ops₂, p.1 ≠ q.1 ∧ p.1 ≠ q.2 ∧ p.2 ≠ q.1 ∧ p.2 ≠ q.2) →
      spliceList (spliceList w ops₁) ops₂ = spliceList (spliceList w ops₂) ops₁) ∧
    (∀ {α : Type} [DecidableEq α] {w : Port α → Port α} {u₁ v₁ u₂ v₂ : α},
      IsPortWiring w →
      IsActivePair w u₁ v₁ →
      IsActivePair w u₂ v₂ →
      ¬ SameRedex u₁ v₁ u₂ v₂ →
      IsPortWiring (annihilateStep w u₁ v₁) ∧
      annihilateStep (annihilateStep w u₁ v₁) u₂ v₂ =
        annihilateStep (annihilateStep w u₂ v₂) u₁ v₁) := by
  refine ⟨fun hw hab => splice_preserves_wiring hw hab,
    fun hw h1 h2 h3 h4 h5 h6 => splice_comm hw h1 h2 h3 h4 h5 h6,
    fun ops₁ ops₂ w hw hv1 hv2 hd => spliceList_comm ops₁ ops₂ hv1 hv2 hd w hw,
    ?_⟩
  intro α _ w u₁ v₁ u₂ v₂ hw h1 h2 hNe
  have hD := active_pairs_disjoint hw h1 h2 hNe
  let ops₁ : List (Port α × Port α) := [(⟨u₁, 1⟩, ⟨v₁, 1⟩), (⟨u₁, 2⟩, ⟨v₁, 2⟩)]
  let ops₂ : List (Port α × Port α) := [(⟨u₂, 1⟩, ⟨v₂, 1⟩), (⟨u₂, 2⟩, ⟨v₂, 2⟩)]
  have hV1 : ∀ p ∈ ops₁, p.1 ≠ p.2 := by
    intro p hp
    simp only [ops₁, List.mem_cons, List.not_mem_nil, or_false] at hp
    rcases hp with rfl | rfl <;> intro h <;> exact h1.1 (Port.mk.inj h).1
  have hV2 : ∀ q ∈ ops₂, q.1 ≠ q.2 := by
    intro q hq
    simp only [ops₂, List.mem_cons, List.not_mem_nil, or_false] at hq
    rcases hq with rfl | rfl <;> intro h <;> exact h2.1 (Port.mk.inj h).1
  have hDisj : ∀ p ∈ ops₁, ∀ q ∈ ops₂, p.1 ≠ q.1 ∧ p.1 ≠ q.2 ∧ p.2 ≠ q.1 ∧ p.2 ≠ q.2 := by
    intro p hp q hq
    simp only [ops₁, ops₂, List.mem_cons, List.not_mem_nil, or_false] at hp hq
    rcases hp with rfl | rfl <;> rcases hq with rfl | rfl <;>
      exact ⟨fun h => hD.1 (Port.mk.inj h).1, fun h => hD.2.1 (Port.mk.inj h).1,
             fun h => hD.2.2.1 (Port.mk.inj h).1, fun h => hD.2.2.2 (Port.mk.inj h).1⟩
  refine ⟨?_, ?_⟩
  · change IsPortWiring (spliceList w ops₁)
    exact spliceList_preserves_wiring ops₁ hV1 w hw
  · change spliceList (spliceList w ops₁) ops₂ = spliceList (spliceList w ops₂) ops₁
    exact spliceList_comm ops₁ ops₂ hV1 hV2 hDisj w hw


/-! ## Section 2: Arbitrary-Dimension `2^k` Walsh-Hadamard Orthogonality & MSE Preservation -/

/-- Exact `2^k`-dimensional rational vector structured as a balanced binary tree. -/
abbrev Vec2 : Nat → Type
  | 0 => ℚ
  | k + 1 => Vec2 k × Vec2 k

def vecAdd : {k : Nat} → Vec2 k → Vec2 k → Vec2 k
  | 0, x, y => x + y
  | _ + 1, (x1, x2), (y1, y2) => (vecAdd x1 y1, vecAdd x2 y2)

def vecSub : {k : Nat} → Vec2 k → Vec2 k → Vec2 k
  | 0, x, y => x - y
  | _ + 1, (x1, x2), (y1, y2) => (vecSub x1 y1, vecSub x2 y2)

def vecScale : {k : Nat} → ℚ → Vec2 k → Vec2 k
  | 0, c, x => c * x
  | _ + 1, c, (x1, x2) => (vecScale c x1, vecScale c x2)

def vecSqNorm : {k : Nat} → Vec2 k → ℚ
  | 0, x => x ^ 2
  | _ + 1, (x1, x2) => vecSqNorm x1 + vecSqNorm x2

/-- Coordinatewise Rademacher sign multiplication. -/
def signFlip : {k : Nat} → Vec2 k → Vec2 k → Vec2 k
  | 0, s, x => s * x
  | _ + 1, (s1, s2), (x1, x2) => (signFlip s1 x1, signFlip s2 x2)

/-- Predicate asserting every coordinate of `s` is `+1` or `-1`. -/
def IsRademacher : {k : Nat} → Vec2 k → Prop
  | 0, s => s = 1 ∨ s = -1
  | _ + 1, (s1, s2) => IsRademacher s1 ∧ IsRademacher s2

/-- Exact recursive `2^k`-dimensional unnormalized Walsh-Hadamard transform `H_k`. -/
def wht : {k : Nat} → Vec2 k → Vec2 k
  | 0, x => x
  | _ + 1, (x1, x2) => (vecAdd (wht x1) (wht x2), vecSub (wht x1) (wht x2))

private theorem vecSqNorm_parallelogram : ∀ {k : Nat} (a b : Vec2 k),
    vecSqNorm (vecAdd a b) + vecSqNorm (vecSub a b) = 2 * (vecSqNorm a + vecSqNorm b)
  | 0, a, b => by dsimp [vecSqNorm, vecAdd, vecSub]; ring
  | _ + 1, (a1, a2), (b1, b2) => by
    dsimp [vecSqNorm, vecAdd, vecSub]
    have h1 := vecSqNorm_parallelogram a1 b1
    have h2 := vecSqNorm_parallelogram a2 b2
    linarith

private theorem wht_add : ∀ {k : Nat} (x y : Vec2 k),
    wht (vecAdd x y) = vecAdd (wht x) (wht y)
  | 0, _, _ => rfl
  | _ + 1, (x1, x2), (y1, y2) => by
    have h1 := wht_add x1 y1
    have h2 := wht_add x2 y2
    have hadd_comm_assoc : ∀ {m : Nat} (a b c d : Vec2 m),
        vecAdd (vecAdd a b) (vecAdd c d) = vecAdd (vecAdd a c) (vecAdd b d) := by
      intro m
      induction m with
      | zero => intro a b c d; dsimp [vecAdd]; ring
      | succ m ihm =>
        intro (a1, a2) (b1, b2) (c1, c2) (d1, d2)
        exact Prod.ext (ihm a1 b1 c1 d1) (ihm a2 b2 c2 d2)
    have hsub_add : ∀ {m : Nat} (a b c d : Vec2 m),
        vecSub (vecAdd a b) (vecAdd c d) = vecAdd (vecSub a c) (vecSub b d) := by
      intro m
      induction m with
      | zero => intro a b c d; dsimp [vecAdd, vecSub]; ring
      | succ m ihm =>
        intro (a1, a2) (b1, b2) (c1, c2) (d1, d2)
        exact Prod.ext (ihm a1 b1 c1 d1) (ihm a2 b2 c2 d2)
    dsimp [wht, vecAdd]
    rw [h1, h2]
    exact Prod.ext (hadd_comm_assoc _ _ _ _) (hsub_add _ _ _ _)

private theorem wht_sub : ∀ {k : Nat} (x y : Vec2 k),
    wht (vecSub x y) = vecSub (wht x) (wht y)
  | 0, _, _ => rfl
  | _ + 1, (x1, x2), (y1, y2) => by
    have h1 := wht_sub x1 y1
    have h2 := wht_sub x2 y2
    have hadd_sub : ∀ {m : Nat} (a b c d : Vec2 m),
        vecAdd (vecSub a b) (vecSub c d) = vecSub (vecAdd a c) (vecAdd b d) := by
      intro m
      induction m with
      | zero => intro a b c d; dsimp [vecAdd, vecSub]; ring
      | succ m ihm =>
        intro (a1, a2) (b1, b2) (c1, c2) (d1, d2)
        exact Prod.ext (ihm a1 b1 c1 d1) (ihm a2 b2 c2 d2)
    have hsub_sub : ∀ {m : Nat} (a b c d : Vec2 m),
        vecSub (vecSub a b) (vecSub c d) = vecSub (vecSub a c) (vecSub b d) := by
      intro m
      induction m with
      | zero => intro a b c d; dsimp [vecSub]; ring
      | succ m ihm =>
        intro (a1, a2) (b1, b2) (c1, c2) (d1, d2)
        exact Prod.ext (ihm a1 b1 c1 d1) (ihm a2 b2 c2 d2)
    dsimp [wht, vecSub]
    rw [h1, h2]
    exact Prod.ext (hadd_sub _ _ _ _) (hsub_sub _ _ _ _)

private theorem wht_scale : ∀ {k : Nat} (c : ℚ) (x : Vec2 k),
    wht (vecScale c x) = vecScale c (wht x)
  | 0, _, _ => rfl
  | _ + 1, c, (x1, x2) => by
    have hscale_add : ∀ {m : Nat} (a b : Vec2 m),
        vecAdd (vecScale c a) (vecScale c b) = vecScale c (vecAdd a b) := by
      intro m
      induction m with
      | zero => intro a b; dsimp [vecAdd, vecScale]; ring
      | succ m ihm => intro (a1, a2) (b1, b2); exact Prod.ext (ihm a1 b1) (ihm a2 b2)
    have hscale_sub : ∀ {m : Nat} (a b : Vec2 m),
        vecSub (vecScale c a) (vecScale c b) = vecScale c (vecSub a b) := by
      intro m
      induction m with
      | zero => intro a b; dsimp [vecSub, vecScale]; ring
      | succ m ihm => intro (a1, a2) (b1, b2); exact Prod.ext (ihm a1 b1) (ihm a2 b2)
    dsimp [wht, vecScale]
    rw [wht_scale c x1, wht_scale c x2]
    exact Prod.ext (hscale_add _ _) (hscale_sub _ _)

private theorem wht_sqNorm : ∀ {k : Nat} (x : Vec2 k),
    vecSqNorm (wht x) = ((2 : ℚ) ^ k) * vecSqNorm x
  | 0, x => by dsimp [wht, vecSqNorm]; ring
  | k + 1, (x1, x2) => by
    dsimp [wht, vecSqNorm]
    rw [vecSqNorm_parallelogram (wht x1) (wht x2), wht_sqNorm x1, wht_sqNorm x2]
    ring

private theorem wht_invol : ∀ {k : Nat} (x : Vec2 k),
    wht (wht x) = vecScale ((2 : ℚ) ^ k) x
  | 0, x => by dsimp [wht, vecScale]; ring
  | k + 1, (x1, x2) => by
    have hadd_sub_cancel : ∀ {m : Nat} (a b : Vec2 m),
        vecAdd (vecAdd a b) (vecSub a b) = vecScale 2 a := by
      intro m
      induction m with
      | zero => intro a b; dsimp [vecAdd, vecSub, vecScale]; ring
      | succ m ihm => intro (a1, a2) (b1, b2); exact Prod.ext (ihm a1 b1) (ihm a2 b2)
    have hsub_sub_cancel : ∀ {m : Nat} (a b : Vec2 m),
        vecSub (vecAdd a b) (vecSub a b) = vecScale 2 b := by
      intro m
      induction m with
      | zero => intro a b; dsimp [vecAdd, vecSub, vecScale]; ring
      | succ m ihm => intro (a1, a2) (b1, b2); exact Prod.ext (ihm a1 b1) (ihm a2 b2)
    have hscale_mul : ∀ {m : Nat} (c1 c2 : ℚ) (a : Vec2 m),
        vecScale c1 (vecScale c2 a) = vecScale (c1 * c2) a := by
      intro m
      induction m with
      | zero => intro c1 c2 a; dsimp [vecScale]; ring
      | succ m ihm => intro c1 c2 (a1, a2); exact Prod.ext (ihm c1 c2 a1) (ihm c1 c2 a2)
    dsimp [wht]
    rw [wht_add, wht_sub, hadd_sub_cancel, hsub_sub_cancel, wht_invol x1, wht_invol x2,
        hscale_mul, hscale_mul]
    have hpow : (2 : ℚ) * (2 : ℚ) ^ k = (2 : ℚ) ^ (k + 1) := by ring
    rw [hpow]
    rfl

private theorem signFlip_sqNorm : ∀ {k : Nat} (s x : Vec2 k),
    IsRademacher s → vecSqNorm (signFlip s x) = vecSqNorm x
  | 0, s, x, hs => by
    dsimp [vecSqNorm, signFlip]
    rcases hs with rfl | rfl <;> ring
  | _ + 1, (s1, s2), (x1, x2), ⟨h1, h2⟩ => by
    dsimp [vecSqNorm, signFlip]
    rw [signFlip_sqNorm s1 x1 h1, signFlip_sqNorm s2 x2 h2]

private theorem signFlip_invol : ∀ {k : Nat} (s x : Vec2 k),
    IsRademacher s → signFlip s (signFlip s x) = x
  | 0, s, x, hs => by
    dsimp [signFlip]
    rcases hs with rfl | rfl <;> ring
  | _ + 1, (s1, s2), (x1, x2), ⟨h1, h2⟩ => by
    dsimp [signFlip]
    exact Prod.ext (signFlip_invol s1 x1 h1) (signFlip_invol s2 x2 h2)

private theorem signFlip_sub : ∀ {k : Nat} (s x y : Vec2 k),
    signFlip s (vecSub x y) = vecSub (signFlip s x) (signFlip s y)
  | 0, s, x, y => by dsimp [signFlip, vecSub]; ring
  | _ + 1, (s1, s2), (x1, x2), (y1, y2) =>
    Prod.ext (signFlip_sub s1 x1 y1) (signFlip_sub s2 x2 y2)

private theorem vecScale_inv_cancel : ∀ {k : Nat} (c : ℚ) (_hc : c ≠ 0) (x : Vec2 k),
    vecScale c⁻¹ (vecScale c x) = x
  | 0, c, hc, x => by dsimp [vecScale]; rw [inv_mul_cancel_left₀ hc]
  | _ + 1, c, hc, (x1, x2) =>
    Prod.ext (vecScale_inv_cancel c hc x1) (vecScale_inv_cancel c hc x2)

/-- Headline Theorem 2 (Arbitrary-Dimension Walsh-Hadamard Orthogonality & Quantization MSE Preservation):
    For every dimension `2^k` (`k : Nat`), every Rademacher sign pattern `s`, every input `x : Vec2 k`,
    and every Hadamard-domain quantized representation `q : Vec2 k`:
    1. `‖H_k x‖² = 2^k ‖x‖²` (exact orthogonality of `H_k / √(2^k)`),
    2. `H_k (H_k x) = 2^k x` (exact self-inverse involution),
    3. Rademacher sign flips preserve squared norm and are involutive,
    4. Quantizing `H_k (D x)` to `q` and inverting via `D (2^{-k} H_k q)` incurs exact
       original-domain squared error `‖x - x_hat‖² = 2^{-k} ‖H_k (D x) - q‖²`, i.e., identical
       MSE under the orthonormal transform `(2^{-k/2} H_k) D`. -/
theorem thm_lqhc_walsh_hadamard_norm_and_mse_preservation :
    (∀ {k : Nat} (x : Vec2 k), vecSqNorm (wht x) = ((2 : ℚ) ^ k) * vecSqNorm x) ∧
    (∀ {k : Nat} (x : Vec2 k), wht (wht x) = vecScale ((2 : ℚ) ^ k) x) ∧
    (∀ {k : Nat} (s x : Vec2 k), IsRademacher s →
      vecSqNorm (signFlip s x) = vecSqNorm x ∧ signFlip s (signFlip s x) = x) ∧
    (∀ {k : Nat} (s x q : Vec2 k), IsRademacher s →
      ((2 : ℚ) ^ k) * vecSqNorm (vecSub x (signFlip s (vecScale ((2 : ℚ) ^ k)⁻¹ (wht q)))) =
        vecSqNorm (vecSub (wht (signFlip s x)) q)) := by
  refine ⟨fun x => wht_sqNorm x, fun x => wht_invol x,
    fun s x hs => ⟨signFlip_sqNorm s x hs, signFlip_invol s x hs⟩, ?_⟩
  intro k s x q hs
  have h2ne : (2 : ℚ) ^ k ≠ 0 := by positivity
  let xHat := signFlip s (vecScale ((2 : ℚ) ^ k)⁻¹ (wht q))
  have h1 : vecSqNorm (vecSub x xHat) = vecSqNorm (signFlip s (vecSub x xHat)) :=
    (signFlip_sqNorm s (vecSub x xHat) hs).symm
  rw [h1, signFlip_sub, signFlip_invol s _ hs]
  rw [← wht_sqNorm (vecSub (signFlip s x) (vecScale ((2 : ℚ) ^ k)⁻¹ (wht q)))]
  rw [wht_sub, wht_scale, wht_invol, vecScale_inv_cancel ((2 : ℚ) ^ k) h2ne q]


/-! ## Section 3: Exact Ninth Cyclotomic Ring `ℤ[ζ₉]` Galois Norm & `E₈` CVP Distance Separation -/

/-- Exact Galois automorphism `σ_2 : ζ₉ ↦ ζ₉²` on `Vibe.Ninth`. -/
def galois2 (x : Ninth) : Ninth :=
  ⟨x.c0 - x.c3, x.c5, x.c1 - x.c4, -x.c3, x.c2, -x.c4⟩

/-- Exact Galois automorphism `σ_4 : ζ₉ ↦ ζ₉⁴` on `Vibe.Ninth`. -/
def galois4 (x : Ninth) : Ninth :=
  ⟨x.c0, -x.c4, x.c5 - x.c2, x.c3, x.c1 - x.c4, -x.c2⟩

/-- Exact Galois automorphism `σ_5 : ζ₉ ↦ ζ₉⁵` on `Vibe.Ninth`. -/
def galois5 (x : Ninth) : Ninth :=
  ⟨x.c0 - x.c3, x.c2 - x.c5, x.c4, -x.c3, -x.c5, x.c1⟩

/-- Exact Galois automorphism `σ_7 : ζ₉ ↦ ζ₉⁷ = -ζ₉ - ζ₉⁴` on `Vibe.Ninth`. -/
def galois7 (x : Ninth) : Ninth :=
  ⟨x.c0, x.c4 - x.c1, -x.c5, x.c3, -x.c1, x.c2 - x.c5⟩

/-- Exact algebraic field norm `N_{ℚ(ζ₉)/ℚ}(x) = ∏_{k ∈ (ℤ/9ℤ)^×} σ_k(x)` in `ℤ[ζ₉]`. -/
def ninthFieldNorm (x : Ninth) : Ninth :=
  Ninth.mul (Ninth.mul (Ninth.mul x (galois2 x)) (Ninth.mul (galois4 x) (galois5 x)))
    (Ninth.mul (galois7 x) (Ninth.conj x))

private theorem galois2_mul (x y : Ninth) : galois2 (Ninth.mul x y) = Ninth.mul (galois2 x) (galois2 y) := by
  cases x; cases y; apply Ninth.ext <;> dsimp [galois2, Ninth.mul] <;> ring

private theorem galois4_mul (x y : Ninth) : galois4 (Ninth.mul x y) = Ninth.mul (galois4 x) (galois4 y) := by
  cases x; cases y; apply Ninth.ext <;> dsimp [galois4, Ninth.mul] <;> ring

private theorem galois5_mul (x y : Ninth) : galois5 (Ninth.mul x y) = Ninth.mul (galois5 x) (galois5 y) := by
  cases x; cases y; apply Ninth.ext <;> dsimp [galois5, Ninth.mul] <;> ring

private theorem galois7_mul (x y : Ninth) : galois7 (Ninth.mul x y) = Ninth.mul (galois7 x) (galois7 y) := by
  cases x; cases y; apply Ninth.ext <;> dsimp [galois7, Ninth.mul] <;> ring

private theorem conj_mul_ninth (x y : Ninth) :
    Ninth.conj (Ninth.mul x y) = Ninth.mul (Ninth.conj x) (Ninth.conj y) := by
  cases x; cases y; apply Ninth.ext <;> dsimp [Ninth.conj, Ninth.mul] <;> ring

private theorem ninth_mul_comm (x y : Ninth) : Ninth.mul x y = Ninth.mul y x := by
  cases x; cases y; apply Ninth.ext <;> dsimp [Ninth.mul] <;> ring

private theorem ninth_mul_assoc (x y z : Ninth) :
    Ninth.mul (Ninth.mul x y) z = Ninth.mul x (Ninth.mul y z) := by
  cases x; cases y; cases z; apply Ninth.ext <;> dsimp [Ninth.mul] <;> ring

private theorem ninth_mul_four_swap (a b c d : Ninth) :
    Ninth.mul (Ninth.mul a b) (Ninth.mul c d) = Ninth.mul (Ninth.mul a c) (Ninth.mul b d) := by
  rw [ninth_mul_assoc, ← ninth_mul_assoc b c d, ninth_mul_comm b c, ninth_mul_assoc c b d,
      ← ninth_mul_assoc a c (Ninth.mul b d)]

/-- Exact membership predicate for the 8D even unimodular lattice `E₈ = D₈ ∪ (D₈ + (1/2)⁸)`. -/
def IsE8Point (v : Fin 8 → ℚ) : Prop :=
  (∃ z : Fin 8 → ℤ, (∑ i : Fin 8, z i) % 2 = 0 ∧ ∀ i : Fin 8, v i = (z i : ℚ)) ∨
  (∃ z : Fin 8 → ℤ, (∑ i : Fin 8, z i) % 2 = 0 ∧ ∀ i : Fin 8, v i = (z i : ℚ) + (1 : ℚ) / 2)

private theorem e8_sub_closed {u v : Fin 8 → ℚ} (hu : IsE8Point u) (hv : IsE8Point v) :
    IsE8Point (fun i => u i - v i) := by
  rcases hu with ⟨zu, hzu, huq⟩ | ⟨zu, hzu, huq⟩ <;> rcases hv with ⟨zv, hzv, hvq⟩ | ⟨zv, hzv, hvq⟩
  · left
    refine ⟨fun i => zu i - zv i, ?_, fun i => by dsimp only; rw [huq i, hvq i]; push_cast; ring⟩
    rw [Finset.sum_sub_distrib]
    omega
  · right
    refine ⟨fun i => zu i - zv i - 1, ?_, fun i => by dsimp only; rw [huq i, hvq i]; push_cast; ring⟩
    have hsum : (∑ i : Fin 8, (zu i - zv i - 1)) = (∑ i : Fin 8, zu i) - (∑ i : Fin 8, zv i) - 8 := by
      simp [Finset.sum_sub_distrib]
    rw [hsum]
    omega
  · right
    refine ⟨fun i => zu i - zv i, ?_, fun i => by dsimp only; rw [huq i, hvq i]; push_cast; ring⟩
    rw [Finset.sum_sub_distrib]
    omega
  · left
    refine ⟨fun i => zu i - zv i, ?_, fun i => by dsimp only; rw [huq i, hvq i]; push_cast; ring⟩
    rw [Finset.sum_sub_distrib]
    omega

private theorem int_half_sq_ge_quarter (n : ℤ) : ((1 : ℚ) / 4) ≤ ((n : ℚ) + (1 : ℚ) / 2) ^ 2 := by
  have h1 : (1 : ℤ) ≤ (2 * n + 1) ^ 2 := by
    by_cases hn : 0 ≤ n
    · nlinarith
    · nlinarith
  have h1q : (1 : ℚ) ≤ ((2 * n + 1 : ℤ) : ℚ) ^ 2 := by exact_mod_cast h1
  push_cast at h1q
  nlinarith

private theorem e8_nonzero_sqNorm_ge_two {w : Fin 8 → ℚ} (hw : IsE8Point w)
    (hne : ∃ i : Fin 8, w i ≠ 0) :
    (2 : ℚ) ≤ ∑ i : Fin 8, (w i) ^ 2 := by
  rcases hw with ⟨z, hz, hwq⟩ | ⟨z, _, hwq⟩
  · have hsum_eq : (∑ i : Fin 8, (w i) ^ 2) = ((∑ i : Fin 8, (z i) ^ 2 : ℤ) : ℚ) := by
      push_cast
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [hwq i]
    rw [hsum_eq]
    suffices hint : (2 : ℤ) ≤ ∑ i : Fin 8, (z i) ^ 2 by exact_mod_cast hint
    rcases hne with ⟨i0, hi0⟩
    have hzi0 : z i0 ≠ 0 := by
      intro h0
      apply hi0
      rw [hwq i0, h0]
      norm_num
    have hge1 : ∀ i : Fin 8, z i ≠ 0 → (1 : ℤ) ≤ (z i) ^ 2 := by
      intro i hi
      have hcases : z i ≤ -1 ∨ 1 ≤ z i := by omega
      rcases hcases with h | h <;> nlinarith
    by_cases hbig : ∃ j : Fin 8, (2 : ℤ) ≤ (z j) ^ 2
    · rcases hbig with ⟨j, hj⟩
      have hle : (z j) ^ 2 ≤ ∑ i : Fin 8, (z i) ^ 2 :=
        Finset.single_le_sum (f := fun i : Fin 8 => (z i) ^ 2)
          (fun i _ => sq_nonneg (z i)) (Finset.mem_univ j)
      linarith
    · have hall : ∀ i : Fin 8, z i = 0 ∨ z i = 1 ∨ z i = -1 := by
        intro i
        have hlt : (z i) ^ 2 < 2 := by
          by_contra hge
          exact hbig ⟨i, by linarith⟩
        have habs : -1 ≤ z i ∧ z i ≤ 1 := by constructor <;> nlinarith
        omega
      have hother : ∃ j : Fin 8, j ≠ i0 ∧ z j ≠ 0 := by
        by_contra hnone
        have hzero : ∀ j : Fin 8, j ≠ i0 → z j = 0 := by
          intro j hj
          by_contra hnz
          exact hnone ⟨j, hj, hnz⟩
        have hsum_single : ∑ i : Fin 8, z i = z i0 := by
          rw [Finset.sum_eq_single i0]
          · intro j _ hj; exact hzero j hj
          · intro hmem; exact False.elim (hmem (Finset.mem_univ i0))
        rw [hsum_single] at hz
        rcases hall i0 with h0 | h1 | hm1
        · exact hzi0 h0
        · omega
        · omega
      rcases hother with ⟨j, hjne, hzj⟩
      have hpair : (z i0) ^ 2 + (z j) ^ 2 ≤ ∑ i : Fin 8, (z i) ^ 2 := by
        have hsub : ({i0, j} : Finset (Fin 8)) ⊆ Finset.univ := Finset.subset_univ _
        have hle := Finset.sum_le_sum_of_subset_of_nonneg hsub (fun i _ _ => sq_nonneg (z i))
        rw [Finset.sum_pair hjne.symm] at hle
        exact hle
      linarith [hge1 i0 hzi0, hge1 j hzj]
  · have hterm : ∀ i : Fin 8, ((1 : ℚ) / 4) ≤ (w i) ^ 2 := fun i => by
      rw [hwq i]
      exact int_half_sq_ge_quarter (z i)
    have hsum := Finset.sum_le_sum (s := (Finset.univ : Finset (Fin 8)))
      (fun i _ => hterm i)
    have hconst : (∑ _i : Fin 8, ((1 : ℚ) / 4)) = 2 := by
      simp
      norm_num
    linarith

/-- Headline Theorem 3 (Exact `ℤ[ζ₉]` Cyclotomic Galois Norm & `E₈` CVP Error-Correction Margin):
    1. Minimal polynomial `ζ₉^6 + ζ₉^3 + 1 = 0` and exact order `ζ₉^9 = 1` in `Vibe.Ninth`.
    2. All nontrivial Galois automorphisms `σ₂, σ₄, σ₅, σ₇, σ₈` are exact ring homomorphisms,
       giving multiplicative field norm `ninthFieldNorm (x * y) = ninthFieldNorm x * ninthFieldNorm y`
       and exact ramified-prime norm `ninthFieldNorm (1 - ζ₉) = 3`.
    3. Exact `E₈ = D₈ ∪ (D₈ + (1/2)⁸)` difference closure and minimum squared Euclidean separation:
       any two distinct points `u, v ∈ E₈` satisfy `∑_{i : Fin 8} (u i - v i)^2 ≥ 2` (exact `2×`
       squared noise-ball capacity / `+3.01 dB` CVP coding gain over `ℤ⁸` at equal unit covolume). -/
theorem thm_lqhc_cyclotomic_z9_ring_and_e8_margin :
    (Ninth.add (Ninth.add (Ninth.pow Ninth.zeta9 6) (Ninth.pow Ninth.zeta9 3)) Ninth.one = Ninth.zero) ∧
    (Ninth.pow Ninth.zeta9 9 = Ninth.one) ∧
    (∀ x y : Ninth, ninthFieldNorm (Ninth.mul x y) = Ninth.mul (ninthFieldNorm x) (ninthFieldNorm y)) ∧
    (ninthFieldNorm (Ninth.sub Ninth.one Ninth.zeta9) = Ninth.ofInt 3) ∧
    (∀ u v : Fin 8 → ℚ, IsE8Point u → IsE8Point v → u ≠ v →
      (2 : ℚ) ≤ ∑ i : Fin 8, (u i - v i) ^ 2) := by
  refine ⟨by decide, by decide, ?_, by decide, ?_⟩
  · intro x y
    unfold ninthFieldNorm
    rw [galois2_mul, galois4_mul, galois5_mul, galois7_mul, conj_mul_ninth]
    rw [ninth_mul_four_swap x y (galois2 x) (galois2 y)]
    rw [ninth_mul_four_swap (galois4 x) (galois4 y) (galois5 x) (galois5 y)]
    rw [ninth_mul_four_swap (galois7 x) (galois7 y) (Ninth.conj x) (Ninth.conj y)]
    rw [ninth_mul_four_swap (Ninth.mul x (galois2 x)) (Ninth.mul y (galois2 y))
          (Ninth.mul (galois4 x) (galois5 x)) (Ninth.mul (galois4 y) (galois5 y))]
    rw [ninth_mul_four_swap
          (Ninth.mul (Ninth.mul x (galois2 x)) (Ninth.mul (galois4 x) (galois5 x)))
          (Ninth.mul (Ninth.mul y (galois2 y)) (Ninth.mul (galois4 y) (galois5 y)))
          (Ninth.mul (galois7 x) (Ninth.conj x))
          (Ninth.mul (galois7 y) (Ninth.conj y))]
  · intro u v hu hv hne
    have hdiff : IsE8Point (fun i => u i - v i) := e8_sub_closed hu hv
    have hex : ∃ i : Fin 8, u i - v i ≠ 0 := by
      by_contra hall
      apply hne
      funext i
      have h0 : u i - v i = 0 := by
        by_contra hnz
        exact hall ⟨i, hnz⟩
      linarith
    exact e8_nonzero_sqNorm_ge_two hdiff hex


/-! ## Section 4: Cayley-Graph Cryptographic Hash Homomorphism, Invariance & Obstructions -/

/-- Left-seeded Cayley-graph walk hash `init * gen m₁ * gen m₂ * ... * gen m_L`. -/
def cayleyWalk {G A : Type} [Monoid G] (gen : A → G) (init : G) (m : List A) : G :=
  m.foldl (fun acc a => acc * gen a) init

/-- Cayley-graph cryptographic hash `H(m) = cayleyWalk gen 1 m`. -/
def cayleyHash {G A : Type} [Monoid G] (gen : A → G) (m : List A) : G :=
  cayleyWalk gen 1 m

private theorem cayleyWalk_left_mul {G A : Type} [Monoid G] (gen : A → G) (g : G) :
    ∀ (m : List A) (h : G), cayleyWalk gen (g * h) m = g * cayleyWalk gen h m
  | [], _ => rfl
  | a :: rest, h => by
    change cayleyWalk gen (g * h * gen a) rest = g * cayleyWalk gen (h * gen a) rest
    rw [mul_assoc, cayleyWalk_left_mul gen g rest (h * gen a)]

private theorem cayleyHash_append {G A : Type} [Monoid G] (gen : A → G) (m₁ m₂ : List A) :
    cayleyHash gen (m₁ ++ m₂) = cayleyHash gen m₁ * cayleyHash gen m₂ := by
  unfold cayleyHash cayleyWalk
  rw [List.foldl_append]
  have h := cayleyWalk_left_mul gen (List.foldl (fun acc a => acc * gen a) 1 m₁) m₂ 1
  simpa [cayleyWalk] using h

private theorem cayleyWalk_parity {G A : Type} [Monoid G] (gen : A → G)
    (χ : G → Bool)
    (hχ_mul : ∀ x y : G, χ (x * y) = xor (χ x) (χ y))
    (hχ_gen : ∀ a : A, χ (gen a) = true) :
    ∀ (m : List A) (init : G),
      χ (cayleyWalk gen init m) = xor (χ init) (decide (m.length % 2 = 1))
  | [], init => by
    simp [cayleyWalk]
  | a :: rest, init => by
    change χ (cayleyWalk gen (init * gen a) rest) =
      xor (χ init) (decide ((rest.length + 1) % 2 = 1))
    rw [cayleyWalk_parity gen χ hχ_mul hχ_gen rest (init * gen a), hχ_mul, hχ_gen a]
    cases χ init <;> cases hmod : rest.length % 2 with
    | zero => simp [Nat.add_mod, hmod]
    | succ k =>
      have hk : k = 0 := by omega
      subst hk
      simp [Nat.add_mod, hmod]

/-- Headline Theorem 4 (Cayley-Graph Hash Homomorphism, Right-Invariance & Structural Obstructions):
    For any monoid `G` and generator map `gen : A → G`:
    1. Left-translation equivariance (right-invariance of the walk):
       `cayleyWalk gen (g * h) m = g * cayleyWalk gen h m`.
    2. Exact concatenation homomorphism:
       `cayleyHash gen (m₁ ++ m₂) = cayleyHash gen m₁ * cayleyHash gen m₂`.
    3. Collision extension: any collision `H(m₁) = H(m₂)` extends to `H(p ++ m₁ ++ s) = H(p ++ m₂ ++ s)`.
    4. Reflection backtracking & commuting-pair collisions: `gen a * gen a = 1` forces
       `H([a, a]) = H([])`, and `gen a * gen b = gen b * gen a` forces `H([a, b]) = H([b, a])`.
    5. Determinant-parity leak: any Boolean homomorphism `χ` sending all generators to `true`
       satisfies `χ (H(m)) = decide (m.length % 2 = 1)`, forbidding odd/even collisions and
       motivating restriction to the non-bipartite simple index-2 subgroup `Ω(5, 𝔽₅)`. -/
theorem thm_lqhc_cayley_hash_homomorphism_and_invariance :
    (∀ {G A : Type} [Monoid G] (gen : A → G) (g h : G) (m : List A),
      cayleyWalk gen (g * h) m = g * cayleyWalk gen h m) ∧
    (∀ {G A : Type} [Monoid G] (gen : A → G) (m₁ m₂ : List A),
      cayleyHash gen (m₁ ++ m₂) = cayleyHash gen m₁ * cayleyHash gen m₂) ∧
    (∀ {G A : Type} [Monoid G] (gen : A → G) (m₁ m₂ p s : List A),
      cayleyHash gen m₁ = cayleyHash gen m₂ →
      cayleyHash gen (p ++ m₁ ++ s) = cayleyHash gen (p ++ m₂ ++ s)) ∧
    (∀ {G A : Type} [Monoid G] (gen : A → G) (a b : A),
      (gen a * gen a = 1 → cayleyHash gen [a, a] = cayleyHash gen []) ∧
      (gen a * gen b = gen b * gen a → cayleyHash gen [a, b] = cayleyHash gen [b, a])) ∧
    (∀ {G A : Type} [Monoid G] (gen : A → G) (χ : G → Bool),
      χ 1 = false →
      (∀ x y : G, χ (x * y) = xor (χ x) (χ y)) →
      (∀ a : A, χ (gen a) = true) →
      ∀ m : List A, χ (cayleyHash gen m) = decide (m.length % 2 = 1)) := by
  refine ⟨fun gen g h m => cayleyWalk_left_mul gen g m h,
    fun gen m₁ m₂ => cayleyHash_append gen m₁ m₂,
    ?_, ?_, ?_⟩
  · intro G A _ gen m₁ m₂ p s hcol
    rw [cayleyHash_append, cayleyHash_append, cayleyHash_append, cayleyHash_append, hcol]
  · intro G A _ gen a b
    constructor
    · intro hinv
      simp [cayleyHash, cayleyWalk, hinv]
    · intro hcomm
      simp [cayleyHash, cayleyWalk, hcomm]
  · intro G A _ gen χ h1 hmul hgen m
    unfold cayleyHash
    rw [cayleyWalk_parity gen χ hmul hgen m 1, h1]
    simp

end LatticeQuantizationAndHyperbolicCrypto
end Vibe

end
