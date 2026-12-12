module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Fintype.Card
public import Mathlib.Data.Rat.Defs
public import Mathlib.Data.ZMod.Basic
public import Vibe.Base.D4Roots
public import Vibe.Base.Spin10
public import Vibe.ChiralSU5D4AuditAndObstructions
public import Vibe.D4ChiralSU5PfaffianAndGrassmannBlocking

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: 4D `D_4` Yang-Mills Measure-to-Gap Provenance, `Spin(10)` Center, and Yuan Transfer Audit

Scope: Five constructive Lean 4.35.0 theorems covering Dobrushin provenance assembly, the
`Spin(10)` center vs Standard Model quotient, and Xing-Bo Yuan (`arXiv:2612.01398`) on 4D `D_4`:
(1) `Fin 5`-indexed `D_4` `B_17`/`S_13` incidence (`80+64=144`, `18+2+114=134`) + dropped-coupling control;
(2) Compositional `SingleLinkConditionalOscillation` -> `Fin 5` matrix -> `k`-step `r^k` contraction,
    `(1-r)/2 <= (-Real.log r)/2`, rational stability margin, and `SU(2)`/`SU(3)` outward-rounded
    certificates imported from `ym-16to1-fp-ghost-rust` (plus universal failure of the upper-bound
    matrix at `beta = 0.347 / 0.636`);
(3) `Z(Spin(10)) ≃ ZMod 4` (`¬ 6 ∣ 4`, no injection `ZMod 6 -> ZMod 4`) vs faithful SM `ℤ₆` quotient
    `(SU(3) × SU(2) × U(1))/ℤ₆ ⊆ SU(5) ⊆ Spin(10)` and `Q = T_3 + Y_SM / 2` quantization;
(4) Symbolic `SU(5)` `10 ⊕ 5̄` `Δ_k = 0` (`k ≤ 4`, `Δ_5 ≠ 0`), extremal `D_4` vs `ℤ⁴` Wilson `H_W^2`
    ratios (`50/9` vs `49` at `M = 1`), `D_4` trisection transverse coupling, and odd-box vs
    `W(D_4)` root-hyperplane (`x_μ = ±x_ν`) / `W(B_4) ⊂ W(F_4)` axis (`x_μ = 0`) parity;
(5) Flat-torus arithmetic blind spots (`8(+1) ⊕ (-2)`, `SU(2)^3` `2 ⊠ 2 ⊠ 2` multiplicity witness)
    and the `10⁻¹¹` admissibility wall against finite-`β` plaquettes.

Does not prove: Multi-link cluster oscillation envelopes from continuous Haar integrals (imported
from outward-rounded interval Rust computation), continuum 4D Yang-Mills mass gap, `[β_c, β_UV]`
crossover closure, or infinite-volume 3+1D chiral lattice gauge theory at finite `β`.

Five public headline theorems:
1. `Vibe.D4YangMillsMeasureToGapProvenance.thm_ymmp_d4_block_boundary_incidence_and_dropped_coupling_control`
2. `Vibe.D4YangMillsMeasureToGapProvenance.thm_ymmp_measure_to_matrix_dobrushin_gap_chain`
3. `Vibe.D4YangMillsMeasureToGapProvenance.thm_ymmp_spin10_center_z4_and_faithful_sm_quotient`
4. `Vibe.D4YangMillsMeasureToGapProvenance.thm_ymmp_yuan_ordered_trace_and_d4_transfer_obstructions`
5. `Vibe.D4YangMillsMeasureToGapProvenance.thm_ymmp_yuan_torus_blind_spots_and_admissibility_wall`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace D4YangMillsMeasureToGapProvenance

open Vibe.Base.D4
open Vibe.Base.Spin10

/-! ## Section 1: 4D `D_4` `B_17` / `S_13` Block-Boundary Incidence & Dropped-Coupling Control -/

/-- Two block types in the 4D `D_4` coarse Dobrushin partition (`B_17` hub-star and `S_13` shell). -/
inductive BlockKind where
  | b17
  | s13
  deriving DecidableEq, Repr

/-- One boundary-triangle coupling class between source and target blocks. -/
structure BoundaryCouplingClass where
  src : BlockKind
  dst : BlockKind
  isDirectHub : Bool
  multiplicity : ℕ
  deriving DecidableEq, Repr

/-- Exact 5-class `D_4` `B_17`/`S_13` boundary-triangle incidence table:
    - `0`: `B_17 -> B_17` arm-mediated `d0a` (`80` boundary couplings)
    - `1`: `B_17 -> S_13` arm-mediated `d0a` (`64` boundary couplings)
    - `2`: `S_13 -> B_17` arm-mediated `d0a` (`18` boundary couplings)
    - `3`: `S_13 -> S_13` direct hub `d00` (`2` boundary couplings)
    - `4`: `S_13 -> S_13` arm-mediated `d0a` (`114` boundary couplings). -/
def d4BoundaryClass (c : Fin 5) : BoundaryCouplingClass :=
  match c.val with
  | 0 => ⟨.b17, .b17, false, 80⟩
  | 1 => ⟨.b17, .s13, false, 64⟩
  | 2 => ⟨.s13, .b17, false, 18⟩
  | 3 => ⟨.s13, .s13, true, 2⟩
  | _ => ⟨.s13, .s13, false, 114⟩

/-- Exact true multiplicity of boundary coupling class `c : Fin 5`. -/
def trueD4BoundaryCount (c : Fin 5) : ℕ :=
  (d4BoundaryClass c).multiplicity

/-- Total boundary coupling count emanating from block `blk` for an enumerated count table `counts`. -/
def blockBoundaryTotal (blk : BlockKind) (counts : Fin 5 → ℕ) : ℕ :=
  ∑ c : Fin 5, if (d4BoundaryClass c).src = blk then counts c else 0

/-- Soundness predicate: an enumerated coupling count table never undercounts any boundary class. -/
def soundBoundaryEnumeration (counts : Fin 5 → ℕ) : Prop :=
  ∀ c : Fin 5, trueD4BoundaryCount c ≤ counts c

/-- Dropped-coupling mutation: drops exactly one boundary coupling from class `k : Fin 5`. -/
def dropOneCoupling (k : Fin 5) (c : Fin 5) : ℕ :=
  if c = k then trueD4BoundaryCount c - 1 else trueD4BoundaryCount c

/-- Per-coupling conditional oscillation bound associated with boundary class `c : Fin 5`. -/
def classOscBound (c : Fin 5) (d0aB17 d0aS13 d00S13 : ℚ) : ℚ :=
  match (d4BoundaryClass c).src, (d4BoundaryClass c).isDirectHub with
  | .b17, _ => d0aB17
  | .s13, true => d00S13
  | .s13, false => d0aS13

/-- Enumerated unweighted Dobrushin row sum for block `blk` assembled as a `Fin 5` sum. -/
def blockRowSum (blk : BlockKind) (counts : Fin 5 → ℕ) (d0aB17 d0aS13 d00S13 : ℚ) : ℚ :=
  ∑ c : Fin 5,
    if (d4BoundaryClass c).src = blk then
      (counts c : ℚ) * classOscBound c d0aB17 d0aS13 d00S13
    else 0

private theorem d4_boundary_totals :
    blockBoundaryTotal .b17 trueD4BoundaryCount = 144 ∧
    blockBoundaryTotal .s13 trueD4BoundaryCount = 134 ∧
    (∑ c : Fin 5, trueD4BoundaryCount c) = 278 := by
  decide

private theorem dropOneCoupling_not_sound (k : Fin 5) :
    ¬ soundBoundaryEnumeration (dropOneCoupling k) := by
  intro h
  have hk := h k
  fin_cases k <;> simp [dropOneCoupling, trueD4BoundaryCount, d4BoundaryClass] at hk

private theorem dropOneCoupling_strictly_decreases_row (k : Fin 5)
    (d0aB17 d0aS13 d00S13 : ℚ) (h1 : 0 < d0aB17) (h2 : 0 < d0aS13) (h3 : 0 < d00S13) :
    blockRowSum (d4BoundaryClass k).src (dropOneCoupling k) d0aB17 d0aS13 d00S13 <
      blockRowSum (d4BoundaryClass k).src trueD4BoundaryCount d0aB17 d0aS13 d00S13 := by
  fin_cases k <;>
    (simp [blockRowSum, dropOneCoupling, classOscBound, trueD4BoundaryCount, d4BoundaryClass,
      Fin.sum_univ_five]; linarith)

/-- Theorem 1 (4D `D_4` `B_17`/`S_13` Block-Boundary Incidence Conservation and Dropped-Coupling
    Mutation Negative Control):
    1. Exact `Fin 5`-indexed boundary incidence conservation: `B_17` has `80 + 64 = 144` boundary
       couplings, `S_13` has `18 + 2 + 114 = 134` boundary couplings, total `278`.
    2. The true `D_4` incidence table satisfies `soundBoundaryEnumeration`.
    3. Dropped-coupling negative control: dropping even one positive boundary coupling from ANY of
       the 5 classes (`80 -> 79`, `64 -> 63`, `18 -> 17`, `2 -> 1`, `114 -> 113`) fails
       `soundBoundaryEnumeration` and strictly understates the corresponding Dobrushin row bound
       below the true conditional-variation sum. -/
theorem thm_ymmp_d4_block_boundary_incidence_and_dropped_coupling_control :
    (blockBoundaryTotal .b17 trueD4BoundaryCount = 144 ∧
     blockBoundaryTotal .s13 trueD4BoundaryCount = 134 ∧
     (∑ c : Fin 5, trueD4BoundaryCount c) = 278) ∧
    soundBoundaryEnumeration trueD4BoundaryCount ∧
    (∀ k : Fin 5, ¬ soundBoundaryEnumeration (dropOneCoupling k)) ∧
    (∀ k : Fin 5, ∀ d0aB17 d0aS13 d00S13 : ℚ,
      0 < d0aB17 → 0 < d0aS13 → 0 < d00S13 →
      blockRowSum (d4BoundaryClass k).src (dropOneCoupling k) d0aB17 d0aS13 d00S13 <
        blockRowSum (d4BoundaryClass k).src trueD4BoundaryCount d0aB17 d0aS13 d00S13) := by
  refine ⟨d4_boundary_totals, fun c => le_rfl, dropOneCoupling_not_sound, ?_⟩
  intro k d0aB17 d0aS13 d00S13 h1 h2 h3
  exact dropOneCoupling_strictly_decreases_row k d0aB17 d0aS13 d00S13 h1 h2 h3

/-! ## Section 2: End-to-End Measure-to-Matrix Dobrushin Contraction & Mass-Gap Chain -/

/-- Rational `2 × 2` block Dobrushin matrix. -/
structure Mat2Q where
  a00 : ℚ
  a01 : ℚ
  a10 : ℚ
  a11 : ℚ
  deriving DecidableEq, Repr

/-- Identity `2 × 2` rational matrix. -/
def mat2One : Mat2Q := ⟨1, 0, 0, 1⟩

/-- Product of two `2 × 2` rational matrices. -/
def mat2Mul (A B : Mat2Q) : Mat2Q :=
  ⟨A.a00 * B.a00 + A.a01 * B.a10,
   A.a00 * B.a01 + A.a01 * B.a11,
   A.a10 * B.a00 + A.a11 * B.a10,
   A.a10 * B.a01 + A.a11 * B.a11⟩

/-- Nonnegative integer power of a `2 × 2` rational matrix. -/
def mat2Pow (M : Mat2Q) : ℕ → Mat2Q
  | 0 => mat2One
  | k + 1 => mat2Mul (mat2Pow M k) M

/-- Entrywise nonnegativity of a `2 × 2` rational matrix. -/
def mat2Nonneg (M : Mat2Q) : Prop :=
  0 ≤ M.a00 ∧ 0 ≤ M.a01 ∧ 0 ≤ M.a10 ∧ 0 ≤ M.a11

/-- Entrywise partial order `A ≤ B` on `2 × 2` rational matrices. -/
def mat2Le (A B : Mat2Q) : Prop :=
  A.a00 ≤ B.a00 ∧ A.a01 ≤ B.a01 ∧ A.a10 ≤ B.a10 ∧ A.a11 ≤ B.a11

/-- Weighted row-sum contraction bound `max(a00 + a01 / w, a10 * w + a11)` for `v = (w, 1)`. -/
def weightedRowBound (M : Mat2Q) (w : ℚ) : ℚ :=
  max (M.a00 + M.a01 / w) (M.a10 * w + M.a11)

/-- Exact rational mass-gap lower bound `(1 - r) / 2` implied by `(-ln r) / 2 ≥ (1 - r) / 2`. -/
def massGapLower (r : ℚ) : ℚ :=
  (1 - r) / 2

/-- Assemble one entry `(src, dst)` of the `2 × 2` Dobrushin matrix as a `Fin 5` incidence sum. -/
def incidenceEntry (src dst : BlockKind) (counts : Fin 5 → ℕ)
    (d0aB17 d0aS13 d00S13 : ℚ) : ℚ :=
  ∑ c : Fin 5,
    if (d4BoundaryClass c).src = src ∧ (d4BoundaryClass c).dst = dst then
      (counts c : ℚ) * classOscBound c d0aB17 d0aS13 d00S13
    else 0

/-- Full `2 × 2` Dobrushin matrix generated from a `Fin 5` boundary-coupling enumeration. -/
def matrixFromIncidence (counts : Fin 5 → ℕ) (d0aB17 d0aS13 d00S13 : ℚ) : Mat2Q :=
  ⟨incidenceEntry .b17 .b17 counts d0aB17 d0aS13 d00S13,
   incidenceEntry .b17 .s13 counts d0aB17 d0aS13 d00S13,
   incidenceEntry .s13 .b17 counts d0aB17 d0aS13 d00S13,
   incidenceEntry .s13 .s13 counts d0aB17 d0aS13 d00S13⟩

/-- Abstract finite-volume Haar product measure conditional oscillation witness linking single-link
    triangle bounds (`d0aB17`, `d0aS13`, `d00S13`), a sound `D_4` boundary enumeration (`counts`),
    and an outward-rounded `2 × 2` Dobrushin enclosure matrix (`matHi`). -/
structure SingleLinkConditionalOscillation where
  d0aB17 : ℚ
  d0aS13 : ℚ
  d00S13 : ℚ
  hPos : 0 < d0aB17 ∧ 0 < d0aS13 ∧ 0 < d00S13
  counts : Fin 5 → ℕ
  hSound : soundBoundaryEnumeration counts
  matHi : Mat2Q
  hDom : mat2Le (matrixFromIncidence counts d0aB17 d0aS13 d00S13) matHi

/-- True enumerated `D_4` Dobrushin matrix induced by the oscillation bounds of `osc`. -/
def SingleLinkConditionalOscillation.trueMatrix (osc : SingleLinkConditionalOscillation) : Mat2Q :=
  matrixFromIncidence trueD4BoundaryCount osc.d0aB17 osc.d0aS13 osc.d00S13

private theorem incidenceEntry_monotone (src dst : BlockKind) (c1 c2 : Fin 5 → ℕ)
    (d0aB17 d0aS13 d00S13 : ℚ) (h1 : 0 ≤ d0aB17) (h2 : 0 ≤ d0aS13) (h3 : 0 ≤ d00S13)
    (hle : ∀ c : Fin 5, c1 c ≤ c2 c) :
    incidenceEntry src dst c1 d0aB17 d0aS13 d00S13 ≤
      incidenceEntry src dst c2 d0aB17 d0aS13 d00S13 := by
  unfold incidenceEntry
  apply Finset.sum_le_sum
  intro c _
  split_ifs
  · have hc : (c1 c : ℚ) ≤ (c2 c : ℚ) := Nat.cast_le.mpr (hle c)
    have hcoeff : 0 ≤ classOscBound c d0aB17 d0aS13 d00S13 := by
      unfold classOscBound
      cases (d4BoundaryClass c).src <;> cases (d4BoundaryClass c).isDirectHub <;> assumption
    exact mul_le_mul_of_nonneg_right hc hcoeff
  · exact le_rfl

private theorem incidenceEntry_nonneg (src dst : BlockKind) (counts : Fin 5 → ℕ)
    (d0aB17 d0aS13 d00S13 : ℚ) (h1 : 0 ≤ d0aB17) (h2 : 0 ≤ d0aS13) (h3 : 0 ≤ d00S13) :
    0 ≤ incidenceEntry src dst counts d0aB17 d0aS13 d00S13 := by
  unfold incidenceEntry
  apply Finset.sum_nonneg
  intro c _
  split_ifs
  · have hc : (0 : ℚ) ≤ (counts c : ℚ) := Nat.cast_nonneg _
    have hcoeff : 0 ≤ classOscBound c d0aB17 d0aS13 d00S13 := by
      unfold classOscBound
      cases (d4BoundaryClass c).src <;> cases (d4BoundaryClass c).isDirectHub <;> assumption
    exact mul_nonneg hc hcoeff
  · exact le_rfl

private theorem osc_trueMatrix_le_matHi (osc : SingleLinkConditionalOscillation) :
    mat2Nonneg osc.trueMatrix ∧ mat2Le osc.trueMatrix osc.matHi := by
  have h1 : 0 ≤ osc.d0aB17 := le_of_lt osc.hPos.1
  have h2 : 0 ≤ osc.d0aS13 := le_of_lt osc.hPos.2.1
  have h3 : 0 ≤ osc.d00S13 := le_of_lt osc.hPos.2.2
  refine ⟨⟨incidenceEntry_nonneg .b17 .b17 _ _ _ _ h1 h2 h3,
           incidenceEntry_nonneg .b17 .s13 _ _ _ _ h1 h2 h3,
           incidenceEntry_nonneg .s13 .b17 _ _ _ _ h1 h2 h3,
           incidenceEntry_nonneg .s13 .s13 _ _ _ _ h1 h2 h3⟩,
          ⟨le_trans (incidenceEntry_monotone .b17 .b17 _ _ _ _ _ h1 h2 h3 osc.hSound) osc.hDom.1,
           le_trans (incidenceEntry_monotone .b17 .s13 _ _ _ _ _ h1 h2 h3 osc.hSound) osc.hDom.2.1,
           le_trans (incidenceEntry_monotone .s13 .b17 _ _ _ _ _ h1 h2 h3 osc.hSound) osc.hDom.2.2.1,
           le_trans (incidenceEntry_monotone .s13 .s13 _ _ _ _ _ h1 h2 h3 osc.hSound) osc.hDom.2.2.2⟩⟩

private theorem weightedRowBound_monotone {A B : Mat2Q} {w : ℚ} (hw : 0 < w) (hle : mat2Le A B) :
    weightedRowBound A w ≤ weightedRowBound B w := by
  unfold weightedRowBound
  have h0 : A.a00 + A.a01 / w ≤ B.a00 + B.a01 / w :=
    add_le_add hle.1 (div_le_div_of_nonneg_right hle.2.1 (le_of_lt hw))
  have h1 : A.a10 * w + A.a11 ≤ B.a10 * w + B.a11 :=
    add_le_add (mul_le_mul_of_nonneg_right hle.2.2.1 (le_of_lt hw)) hle.2.2.2
  exact max_le_max h0 h1

private theorem mat2Pow_weightedRowBound (M : Mat2Q) (w r : ℚ)
    (hnn : mat2Nonneg M) (hw : 0 < w) (hr : 0 ≤ r) (hb : weightedRowBound M w ≤ r) :
    ∀ k : ℕ, mat2Nonneg (mat2Pow M k) ∧ weightedRowBound (mat2Pow M k) w ≤ r ^ k := by
  intro k
  induction k with
  | zero =>
    refine ⟨?_, ?_⟩
    · unfold mat2Pow mat2One mat2Nonneg
      norm_num
    · unfold mat2Pow mat2One weightedRowBound
      simp
  | succ k ih =>
    obtain ⟨hAnn, hAb⟩ := ih
    set A := mat2Pow M k
    have hM0 : M.a00 + M.a01 / w ≤ r := (max_le_iff.mp hb).1
    have hM1 : M.a10 * w + M.a11 ≤ r := (max_le_iff.mp hb).2
    have hA0 : A.a00 + A.a01 / w ≤ r ^ k := (max_le_iff.mp hAb).1
    have hA1 : A.a10 * w + A.a11 ≤ r ^ k := (max_le_iff.mp hAb).2
    have hA01w : 0 ≤ A.a01 / w := div_nonneg hAnn.2.1 (le_of_lt hw)
    have hA10w : 0 ≤ A.a10 * w := mul_nonneg hAnn.2.2.1 (le_of_lt hw)
    have hwne : w ≠ 0 := ne_of_gt hw
    have hBnn : mat2Nonneg (mat2Mul A M) := by
      unfold mat2Mul mat2Nonneg
      exact ⟨add_nonneg (mul_nonneg hAnn.1 hnn.1) (mul_nonneg hAnn.2.1 hnn.2.2.1),
             add_nonneg (mul_nonneg hAnn.1 hnn.2.1) (mul_nonneg hAnn.2.1 hnn.2.2.2),
             add_nonneg (mul_nonneg hAnn.2.2.1 hnn.1) (mul_nonneg hAnn.2.2.2 hnn.2.2.1),
             add_nonneg (mul_nonneg hAnn.2.2.1 hnn.2.1) (mul_nonneg hAnn.2.2.2 hnn.2.2.2)⟩
    have hrow0 : (mat2Mul A M).a00 + (mat2Mul A M).a01 / w ≤ r ^ (k + 1) := by
      have hid : (mat2Mul A M).a00 + (mat2Mul A M).a01 / w =
          A.a00 * (M.a00 + M.a01 / w) + (A.a01 / w) * (M.a10 * w + M.a11) := by
        unfold mat2Mul
        field_simp
        ring
      rw [hid]
      calc A.a00 * (M.a00 + M.a01 / w) + (A.a01 / w) * (M.a10 * w + M.a11)
          ≤ A.a00 * r + (A.a01 / w) * r :=
            add_le_add (mul_le_mul_of_nonneg_left hM0 hAnn.1)
              (mul_le_mul_of_nonneg_left hM1 hA01w)
        _ = (A.a00 + A.a01 / w) * r := by ring
        _ ≤ r ^ k * r := mul_le_mul_of_nonneg_right hA0 hr
        _ = r ^ (k + 1) := by ring
    have hrow1 : (mat2Mul A M).a10 * w + (mat2Mul A M).a11 ≤ r ^ (k + 1) := by
      have hid : (mat2Mul A M).a10 * w + (mat2Mul A M).a11 =
          (A.a10 * w) * (M.a00 + M.a01 / w) + A.a11 * (M.a10 * w + M.a11) := by
        unfold mat2Mul
        field_simp
        ring
      rw [hid]
      calc (A.a10 * w) * (M.a00 + M.a01 / w) + A.a11 * (M.a10 * w + M.a11)
          ≤ (A.a10 * w) * r + A.a11 * r :=
            add_le_add (mul_le_mul_of_nonneg_left hM0 hA10w)
              (mul_le_mul_of_nonneg_left hM1 hAnn.2.2.2)
        _ = (A.a10 * w + A.a11) * r := by ring
        _ ≤ r ^ k * r := mul_le_mul_of_nonneg_right hA1 hr
        _ = r ^ (k + 1) := by ring
    exact ⟨hBnn, max_le hrow0 hrow1⟩

private theorem weightedRowBound_stability_margin (M M' : Mat2Q) (w r ε : ℚ)
    (hw : 0 < w) (hb : weightedRowBound M w ≤ r)
    (hε0 : 0 ≤ ε) (hε : ε < (1 - r) / (1 + max w (1 / w)))
    (hpert : M'.a00 ≤ M.a00 + ε ∧ M'.a01 ≤ M.a01 + ε ∧
             M'.a10 ≤ M.a10 + ε ∧ M'.a11 ≤ M.a11 + ε) :
    weightedRowBound M' w < 1 := by
  have hmax_pos : 0 < max w (1 / w) := lt_of_lt_of_le hw (le_max_left w (1 / w))
  have hden_pos : 0 < 1 + max w (1 / w) := by linarith
  have hε_mul : ε * (1 + max w (1 / w)) < 1 - r := (lt_div_iff₀ hden_pos).mp hε
  have hM0 : M.a00 + M.a01 / w ≤ r := (max_le_iff.mp hb).1
  have hM1 : M.a10 * w + M.a11 ≤ r := (max_le_iff.mp hb).2
  have hrow0 : M'.a00 + M'.a01 / w < 1 := by
    have h1 : M'.a00 + M'.a01 / w ≤ (M.a00 + ε) + (M.a01 + ε) / w :=
      add_le_add hpert.1 (div_le_div_of_nonneg_right hpert.2.1 (le_of_lt hw))
    have h2 : (M.a00 + ε) + (M.a01 + ε) / w = (M.a00 + M.a01 / w) + ε * (1 + 1 / w) := by
      have hwne : w ≠ 0 := ne_of_gt hw
      field_simp
      ring
    have h3 : ε * (1 + 1 / w) ≤ ε * (1 + max w (1 / w)) :=
      mul_le_mul_of_nonneg_left (by linarith [le_max_right w (1 / w)]) hε0
    linarith
  have hrow1 : M'.a10 * w + M'.a11 < 1 := by
    have h1 : M'.a10 * w + M'.a11 ≤ (M.a10 + ε) * w + (M.a11 + ε) :=
      add_le_add (mul_le_mul_of_nonneg_right hpert.2.2.1 (le_of_lt hw)) hpert.2.2.2
    have h2 : (M.a10 + ε) * w + (M.a11 + ε) = (M.a10 * w + M.a11) + ε * (1 + w) := by ring
    have h3 : ε * (1 + w) ≤ ε * (1 + max w (1 / w)) :=
      mul_le_mul_of_nonneg_left (by linarith [le_max_left w (1 / w)]) hε0
    linarith
  exact max_lt hrow0 hrow1

private theorem weightedRowBound_gt_one_of_det_obstruction (M : Mat2Q)
    (h01 : 0 ≤ M.a01) (h10 : 0 ≤ M.a10)
    (hdet : (1 - M.a00) * (1 - M.a11) < M.a01 * M.a10) :
    ∀ w : ℚ, 0 < w → 1 < weightedRowBound M w := by
  intro w hw
  by_contra hnot
  have hle : weightedRowBound M w ≤ 1 := not_lt.mp hnot
  have h0 : M.a00 + M.a01 / w ≤ 1 := (max_le_iff.mp hle).1
  have h1 : M.a10 * w + M.a11 ≤ 1 := (max_le_iff.mp hle).2
  have h0' : M.a01 / w ≤ 1 - M.a00 := by linarith
  have h1' : M.a10 * w ≤ 1 - M.a11 := by linarith
  have h0nn : 0 ≤ M.a01 / w := div_nonneg h01 (le_of_lt hw)
  have h1nn : 0 ≤ M.a10 * w := mul_nonneg h10 (le_of_lt hw)
  have hmul : (M.a01 / w) * (M.a10 * w) ≤ (1 - M.a00) * (1 - M.a11) :=
    mul_le_mul h0' h1' h1nn (le_trans h0nn h0')
  have hcancel : (M.a01 / w) * (M.a10 * w) = M.a01 * M.a10 := by
    have hwne : w ≠ 0 := ne_of_gt hw
    field_simp
  rw [hcancel] at hmul
  linarith

private theorem massGapLower_le_neg_log_div_two (r : ℚ) (hr0 : 0 < r) :
    (massGapLower r : ℝ) ≤ -Real.log (r : ℝ) / 2 := by
  have hr0R : (0 : ℝ) < (r : ℝ) := Rat.cast_pos.mpr hr0
  have hlog : Real.log (r : ℝ) ≤ (r : ℝ) - 1 := Real.log_le_sub_one_of_pos hr0R
  unfold massGapLower
  push_cast
  linarith

/-- Certified `SU(2)` `β = 0.346` outward-rounded multi-link oscillation witness imported from
    `ym-16to1-fp-ghost-rust` (`d00S13 = 90917279 / 10^9 >= 0.09091727878975`) and assembled
    through `Fin 5` `D_4` boundary incidence. -/
def su2Beta0346Osc : SingleLinkConditionalOscillation where
  d0aB17 := 72873696 / 10000000000
  d0aS13 := 60366723 / 10000000000
  d00S13 := 90917279 / 1000000000
  hPos := by norm_num
  counts := trueD4BoundaryCount
  hSound := fun _ => le_rfl
  matHi := ⟨582989568 / 1000000000, 466391655 / 1000000000,
            108660102 / 1000000000, 870015201 / 1000000000⟩
  hDom := by
    simp [mat2Le, matrixFromIncidence, incidenceEntry, classOscBound, trueD4BoundaryCount,
      d4BoundaryClass, Fin.sum_univ_five]
    norm_num

/-- Certified `SU(2)` `β = 0.347` lower-envelope oscillation matrix assembled via `Fin 5`
    `D_4` incidence (certifies that *this Dobrushin upper-bound matrix* fails to contract for
    every positive weight `w > 0`, not that the physical measure lacks a mass gap). -/
def su2Beta0347FailMat : Mat2Q :=
  matrixFromIncidence trueD4BoundaryCount
    (7370408 / 1000000000) (6099115 / 1000000000) (9124534 / 100000000)

/-- Certified `SU(3)` `β = 0.635` outward-rounded multi-link oscillation witness imported from
    `ym-16to1-fp-ghost-rust` (`d00S13 = 79304050 / 10^9 >= 0.07930404949992`) and assembled
    through `Fin 5` `D_4` boundary incidence. -/
def su3Beta0635Osc : SingleLinkConditionalOscillation where
  d0aB17 := 70602812 / 10000000000
  d0aS13 := 62963462 / 10000000000
  d00S13 := 79304050 / 1000000000
  hPos := by norm_num
  counts := trueD4BoundaryCount
  hSound := fun _ => le_rfl
  matHi := ⟨564822496 / 1000000000, 451857997 / 1000000000,
            113334232 / 1000000000, 876391567 / 1000000000⟩
  hDom := by
    simp [mat2Le, matrixFromIncidence, incidenceEntry, classOscBound, trueD4BoundaryCount,
      d4BoundaryClass, Fin.sum_univ_five]
    norm_num

/-- Certified `SU(3)` `β = 0.636` lower-envelope oscillation matrix assembled via `Fin 5`
    `D_4` incidence (certifies that *this Dobrushin upper-bound matrix* fails to contract for
    every positive weight `w > 0`, not that the physical measure lacks a mass gap). -/
def su3Beta0636FailMat : Mat2Q :=
  matrixFromIncidence trueD4BoundaryCount
    (7103123 / 1000000000) (6330530 / 1000000000) (7946829 / 100000000)

/-- Theorem 2 (Compositional Incidence-to-Dobrushin-Gap Chain, Exact Log-Rate Inequality, and
    Rational Stability Margin):
    1. Universal compositional chain: any `SingleLinkConditionalOscillation` whose outward-rounded
       `2 × 2` Dobrushin matrix satisfies `weightedRowBound matHi w ≤ r < 1` (`w > 0`) implies
       that the true enumerated matrix satisfies `∀ k : ℕ, weightedRowBound (M_true^k) w ≤ r^k`,
       strictly positive mass-gap lower bound `massGapLower r = (1 - r)/2 > 0`, exact real-analytic
       inequality `(1 - r)/2 ≤ (-Real.log r)/2` for every `0 < r`, and rational contraction
       stability under any entrywise perturbation `0 ≤ ε < (1 - r)/(1 + max(w, 1/w))`.
    2. `SU(2)` outward-rounded provenance certificate (envelopes imported from `ym-16to1-fp-ghost-rust`
       with `d00S13 = 90917279 / 10^9`): `β = 0.346` contracts with `w = 1.1362`, `r = 0.9934749 < 1`,
       `massGapLower r > 0.00326`, and stability margin `ε = 0.00305`, while the `β = 0.347`
       `Fin 5`-assembled Dobrushin upper-bound matrix fails to contract for EVERY `w > 0`.
    3. `SU(3)` outward-rounded provenance certificate (`d00S13 = 79304050 / 10^9`): `β = 0.635`
       contracts with `w = 1.04956`, `r = 0.9953439 < 1`, `massGapLower r > 0.00232`, and stability
       margin `ε = 0.00227`, while the `β = 0.636` `Fin 5`-assembled Dobrushin upper-bound matrix
       fails to contract for EVERY `w > 0`. -/
theorem thm_ymmp_measure_to_matrix_dobrushin_gap_chain :
    -- 1. Universal compositional incidence-to-gap, log-rate, and stability theorem
    ((∀ (osc : SingleLinkConditionalOscillation) (w r : ℚ),
      0 < w → 0 ≤ r → r < 1 → weightedRowBound osc.matHi w ≤ r →
      (∀ k : ℕ, weightedRowBound (mat2Pow osc.trueMatrix k) w ≤ r ^ k) ∧
      0 < massGapLower r ∧
      (∀ (M' : Mat2Q) (ε : ℚ),
        0 ≤ ε → ε < (1 - r) / (1 + max w (1 / w)) →
        (M'.a00 ≤ osc.matHi.a00 + ε ∧ M'.a01 ≤ osc.matHi.a01 + ε ∧
         M'.a10 ≤ osc.matHi.a10 + ε ∧ M'.a11 ≤ osc.matHi.a11 + ε) →
        weightedRowBound M' w < 1)) ∧
     (∀ r : ℚ, 0 < r → (massGapLower r : ℝ) ≤ -Real.log (r : ℝ) / 2)) ∧
    -- 2. SU(2) beta = 0.346 pass + stability budget vs beta = 0.347 Dobrushin matrix failure
    (weightedRowBound su2Beta0346Osc.matHi (11362 / 10000) ≤ (9934749 / 10000000 : ℚ) ∧
     (326 / 100000 : ℚ) < massGapLower (9934749 / 10000000) ∧
     (305 / 100000 : ℚ) <
       (1 - (9934749 / 10000000 : ℚ)) / (1 + max (11362 / 10000 : ℚ) (1 / (11362 / 10000))) ∧
     (∀ w : ℚ, 0 < w → 1 < weightedRowBound su2Beta0347FailMat w)) ∧
    -- 3. SU(3) beta = 0.635 pass + stability budget vs beta = 0.636 Dobrushin matrix failure
    (weightedRowBound su3Beta0635Osc.matHi (104956 / 100000) ≤ (9953439 / 10000000 : ℚ) ∧
     (232 / 100000 : ℚ) < massGapLower (9953439 / 10000000) ∧
     (227 / 100000 : ℚ) <
       (1 - (9953439 / 10000000 : ℚ)) / (1 + max (104956 / 100000 : ℚ) (1 / (104956 / 100000))) ∧
     (∀ w : ℚ, 0 < w → 1 < weightedRowBound su3Beta0636FailMat w)) := by
  refine ⟨⟨?_, massGapLower_le_neg_log_div_two⟩, ?_, ?_⟩
  · intro osc w r hw hr0 hr1 hb
    obtain ⟨hnn, hle⟩ := osc_trueMatrix_le_matHi osc
    have htrue_b : weightedRowBound osc.trueMatrix w ≤ r :=
      le_trans (weightedRowBound_monotone hw hle) hb
    refine ⟨fun k => (mat2Pow_weightedRowBound osc.trueMatrix w r hnn hw hr0 htrue_b k).2,
            ?_, ?_⟩
    · unfold massGapLower; linarith
    · intro M' ε hε0 hε hpert
      exact weightedRowBound_stability_margin osc.matHi M' w r ε hw hb hε0 hε hpert
  · refine ⟨?_, ?_, ?_, ?_⟩
    · unfold su2Beta0346Osc weightedRowBound
      apply max_le <;> norm_num
    · unfold massGapLower
      norm_num
    · rw [max_eq_left (by norm_num : (1 : ℚ) / (11362 / 10000) ≤ 11362 / 10000)]
      norm_num
    · exact weightedRowBound_gt_one_of_det_obstruction su2Beta0347FailMat
        (by simp [su2Beta0347FailMat, matrixFromIncidence, incidenceEntry, classOscBound,
              trueD4BoundaryCount, d4BoundaryClass, Fin.sum_univ_five]; norm_num)
        (by simp [su2Beta0347FailMat, matrixFromIncidence, incidenceEntry, classOscBound,
              trueD4BoundaryCount, d4BoundaryClass, Fin.sum_univ_five]; norm_num)
        (by simp [su2Beta0347FailMat, matrixFromIncidence, incidenceEntry, classOscBound,
              trueD4BoundaryCount, d4BoundaryClass, Fin.sum_univ_five]; norm_num)
  · refine ⟨?_, ?_, ?_, ?_⟩
    · unfold su3Beta0635Osc weightedRowBound
      apply max_le <;> norm_num
    · unfold massGapLower
      norm_num
    · rw [max_eq_left (by norm_num : (1 : ℚ) / (104956 / 100000) ≤ 104956 / 100000)]
      norm_num
    · exact weightedRowBound_gt_one_of_det_obstruction su3Beta0636FailMat
        (by simp [su3Beta0636FailMat, matrixFromIncidence, incidenceEntry, classOscBound,
              trueD4BoundaryCount, d4BoundaryClass, Fin.sum_univ_five]; norm_num)
        (by simp [su3Beta0636FailMat, matrixFromIncidence, incidenceEntry, classOscBound,
              trueD4BoundaryCount, d4BoundaryClass, Fin.sum_univ_five]; norm_num)
        (by simp [su3Beta0636FailMat, matrixFromIncidence, incidenceEntry, classOscBound,
              trueD4BoundaryCount, d4BoundaryClass, Fin.sum_univ_five]; norm_num)

/-! ## Section 3: `Z(Spin(10)) ≃ ℤ₄` vs Faithful Standard Model `ℤ₆` Quotient -/

/-- Exact Standard Model hypercharge `Y_SM = 2 Y_GUT = (6 Y) / 3` satisfying `Q = T_3 + Y_SM / 2`. -/
def smHyperchargeY (f : Fin 16) : ℚ :=
  (y6 f : ℚ) / 3

private theorem no_inj_zmod6_to_zmod4 (f : ZMod 6 → ZMod 4) : ¬ Function.Injective f := by
  intro hf
  have hle : Fintype.card (ZMod 6) ≤ Fintype.card (ZMod 4) := Fintype.card_le_of_injective f hf
  rw [ZMod.card, ZMod.card] at hle
  omega

private theorem sm_z6_generator_exact_order_6 :
    ∀ k : Fin 6,
      (((k.val : ZMod 3) = 0 ∧ (k.val : ZMod 2) = 0 ∧ (k.val : ZMod 6) = 0) ↔ k.val = 0) := by
  decide

private theorem color_singlet_integer_charge :
    ∀ f : Fin 16, (weyl16 f).triality = 0 → (((weyl16 f).sixQ : ℤ) : ZMod 6) = 0 := by
  decide

private theorem quark_fractional_charge (f : Fin 16) (hc : (weyl16 f).triality ≠ 0) :
    chargeQ f = 2 / 3 ∨ chargeQ f = -(1 / 3) ∨ chargeQ f = -(2 / 3) ∨ chargeQ f = 1 / 3 := by
  fin_cases f
  all_goals first
    | exact absurd (by decide : (weyl16 _).triality = 0) hc
    | (simp [chargeQ, weyl16, Weyl16State.sixQ]; norm_num)

private theorem chargeQ_eq_T3_plus_half_Y (f : Fin 16) :
    chargeQ f = weakT3 f + smHyperchargeY f / 2 := by
  unfold chargeQ weakT3 smHyperchargeY y6 Weyl16State.sixQ
  push_cast
  ring

/-- Theorem 3 (`Z(Spin(10)) ≃ ℤ₄` Refutation of `Spin(10)/ℤ₆` and Faithful Standard Model `ℤ₆`
    Quotient `(SU(3) × SU(2) × U(1))/ℤ₆ ⊆ SU(5) ⊆ Spin(10)`):
    1. `Z(Spin(10)) ≃ ZMod 4` has order `4`, `¬ (6 ∣ 4)`, and admits NO injective map
       `ZMod 6 → ZMod 4`, formally refuting the invalid quotient notation `Spin(10)/ℤ₆`.
    2. In `ℤ₃ × ℤ₂ × ℤ₆`, the Standard Model center generator `(1, 1, 1)` has exact order `6`
       and acts trivially on all 16 Weyl fermions (`2 t + 3 d + 6 Y ≡ 0 mod 6`).
    3. Every Weyl fermion obeys exact electric charge quantization `Q = T_3 + Y_SM / 2`, with
       color-singlets carrying exact integer charges (`6 Q ≡ 0 mod 6`) and quarks carrying
       exact fractional charges `±1/3, ±2/3`. -/
theorem thm_ymmp_spin10_center_z4_and_faithful_sm_quotient :
    (Fintype.card (ZMod 4) = 4 ∧ ¬ (6 ∣ 4) ∧ (∀ f : ZMod 6 → ZMod 4, ¬ Function.Injective f)) ∧
    ((∀ k : Fin 6,
      (((k.val : ZMod 3) = 0 ∧ (k.val : ZMod 2) = 0 ∧ (k.val : ZMod 6) = 0) ↔ k.val = 0)) ∧
     (∀ f : Fin 16,
      (((2 * (weyl16 f).triality + 3 * (weyl16 f).isDoublet + (weyl16 f).sixY : ℤ)) : ZMod 6) = 0)) ∧
    ((∀ f : Fin 16, chargeQ f = weakT3 f + smHyperchargeY f / 2) ∧
     (∀ f : Fin 16, (weyl16 f).triality = 0 → (((weyl16 f).sixQ : ℤ) : ZMod 6) = 0) ∧
     (∀ f : Fin 16, (weyl16 f).triality ≠ 0 →
       chargeQ f = 2 / 3 ∨ chargeQ f = -(1 / 3) ∨ chargeQ f = -(2 / 3) ∨ chargeQ f = 1 / 3)) := by
  exact ⟨⟨ZMod.card 4, by decide, no_inj_zmod6_to_zmod4⟩,
         ⟨sm_z6_generator_exact_order_6, z6_center_congruence⟩,
         ⟨chargeQ_eq_T3_plus_half_Y, color_singlet_integer_charge, quark_fractional_charge⟩⟩

/-! ## Section 4: Yuan (`arXiv:2612.01398`) Ordered Traces, `D_4` Compression & Geometric Obstructions -/

/-- Sum of `k`-th powers of the 10 Cartan weights `x_i + x_j` (`0 ≤ i < j ≤ 4`) of `SU(5)` `10`. -/
def su5Rep10TracePow (x : Fin 5 → ℤ) (k : ℕ) : ℤ :=
  (x 0 + x 1) ^ k + (x 0 + x 2) ^ k + (x 0 + x 3) ^ k + (x 0 + x 4) ^ k +
  (x 1 + x 2) ^ k + (x 1 + x 3) ^ k + (x 1 + x 4) ^ k +
  (x 2 + x 3) ^ k + (x 2 + x 4) ^ k + (x 3 + x 4) ^ k

/-- Sum of `k`-th powers of the 5 Cartan weights `-x_i` of `SU(5)` `5̄`. -/
def su5Rep5BarTracePow (x : Fin 5 → ℤ) (k : ℕ) : ℤ :=
  ∑ i : Fin 5, (-x i) ^ k

/-- Total Cartan trace `Tr_{10 ⊕ 5̄}(X^k)`. -/
def su5ChiralTracePow (x : Fin 5 → ℤ) (k : ℕ) : ℤ :=
  su5Rep10TracePow x k + su5Rep5BarTracePow x k

/-- Yuan ordered-trace chiral asymmetry `Δ_k(X) = Tr_R(X^k) - Tr_{R̄}(X^k)` for `R = 10 ⊕ 5̄`. -/
def yuanOrderedTraceDelta (x : Fin 5 → ℤ) (k : ℕ) : ℤ :=
  su5ChiralTracePow x k - su5ChiralTracePow (fun i => -x i) k

/-- Traceless `su(5)` Cartan witness `X_5 = diag(1, 1, 1, -1, -2)` with `Δ_5(X_5) = -240 ≠ 0`. -/
def su5Degree5Witness : Fin 5 → ℤ := ![1, 1, 1, -1, -2]

/-- Free 24-neighbor `D_4` squared Hermitian Wilson operator `H_W^2(m_0, p)` with `|r| = √2` normalization. -/
noncomputable def freeD4HwSq (m0 : ℝ) (p : Fin 4 → ℝ) : ℝ :=
  Vibe.ChiralSU5D4AuditAndObstructions.wilsonMassD4 m0 p ^ 2 +
    (1 / 18 : ℝ) *
      (Real.sin (p 0) ^ 2 * (Real.cos (p 1) + Real.cos (p 2) + Real.cos (p 3)) ^ 2 +
       Real.sin (p 1) ^ 2 * (Real.cos (p 0) + Real.cos (p 2) + Real.cos (p 3)) ^ 2 +
       Real.sin (p 2) ^ 2 * (Real.cos (p 0) + Real.cos (p 1) + Real.cos (p 3)) ^ 2 +
       Real.sin (p 3) ^ 2 * (Real.cos (p 0) + Real.cos (p 1) + Real.cos (p 2)) ^ 2)

/-- Free hypercubic `ℤ^4` squared Hermitian Wilson operator `H_W^2(m_0, p)`. -/
noncomputable def freeZ4HwSq (m0 : ℝ) (p : Fin 4 → ℝ) : ℝ :=
  Vibe.ChiralSU5D4AuditAndObstructions.wilsonMassZ4 m0 p ^ 2 +
    ∑ μ : Fin 4, Real.sin (p μ) ^ 2

/-- Number of nonzero coordinates (support size) of a `D_4` root `r : Fin 24`. -/
def d4RootSupportCount (r : Fin 24) : ℕ :=
  (Finset.univ.filter (fun μ : Fin 4 => root24 r μ ≠ 0)).card

/-- Number of nonzero coordinates (support size) of a `ℤ^4` neighbor `i : Fin 8`. -/
def z4NeighborSupportCount (i : Fin 8) : ℕ :=
  (Finset.univ.filter (fun μ : Fin 4 => z4Neighbor i μ ≠ 0)).card

/-- Coordinate-sum parity of an integer lattice vector `x : Fin 4 → ℤ` (`0` iff `x ∈ D_4`). -/
def d4Parity (x : Fin 4 → ℤ) : ℤ :=
  (∑ μ : Fin 4, x μ) % 2

/-- Odd-length box reflection `x_0 ↦ L - x_0` across a coordinate cut of length `L`. -/
def boxReflectAxis0 (L : ℤ) (x : Fin 4 → ℤ) : Fin 4 → ℤ :=
  fun μ => if μ = 0 then L - x 0 else x μ

/-- `W(B_4) ⊂ W(F_4)` (order 384) outer coordinate-axis reflection `x_μ = 0` (flips one sign;
    lies outside `W(D_4)` of order 192, yet preserves `D_4` even-sum parity identically). -/
def wb4ReflectAxis (μ : Fin 4) (x : Fin 4 → ℤ) : Fin 4 → ℤ :=
  fun ν => if ν = μ then -x μ else x ν

/-- `W(D_4)` (order 192) root hyperplane reflection `x_μ = x_ν` (swaps coordinates `μ` and `ν`). -/
def wd4ReflectDiagPlus (μ ν : Fin 4) (x : Fin 4 → ℤ) : Fin 4 → ℤ :=
  fun a => if a = μ then x ν else if a = ν then x μ else x a

/-- `W(D_4)` (order 192) root hyperplane reflection `x_μ = -x_ν` (swaps and negates `μ` and `ν`). -/
def wd4ReflectDiagMinus (μ ν : Fin 4) (x : Fin 4 → ℤ) : Fin 4 → ℤ :=
  fun a => if a = μ then -x ν else if a = ν then -x μ else x a

private theorem yuan_delta_vanishes_up_to_4 (x : Fin 5 → ℤ)
    (htr : (∑ i : Fin 5, x i) = 0) :
    yuanOrderedTraceDelta x 1 = 0 ∧
    yuanOrderedTraceDelta x 2 = 0 ∧
    yuanOrderedTraceDelta x 3 = 0 ∧
    yuanOrderedTraceDelta x 4 = 0 := by
  simp only [Fin.sum_univ_five] at htr
  have hx4 : x 4 = -(x 0 + x 1 + x 2 + x 3) := by linarith
  refine ⟨?_, ?_, ?_, ?_⟩
  · unfold yuanOrderedTraceDelta su5ChiralTracePow su5Rep10TracePow su5Rep5BarTracePow
    simp only [Fin.sum_univ_five]
    rw [hx4]; ring
  · unfold yuanOrderedTraceDelta su5ChiralTracePow su5Rep10TracePow su5Rep5BarTracePow
    simp only [Fin.sum_univ_five]
    ring
  · unfold yuanOrderedTraceDelta su5ChiralTracePow su5Rep10TracePow su5Rep5BarTracePow
    simp only [Fin.sum_univ_five]
    rw [hx4]; ring
  · unfold yuanOrderedTraceDelta su5ChiralTracePow su5Rep10TracePow su5Rep5BarTracePow
    simp only [Fin.sum_univ_five]
    ring

private theorem yuan_delta5_witness :
    (∑ i : Fin 5, su5Degree5Witness i) = 0 ∧
    yuanOrderedTraceDelta su5Degree5Witness 5 = -240 := by
  decide

private theorem d4_vs_z4_hw_sq_cond_at_m1 :
    freeD4HwSq 1 ![Real.pi / 2, 0, 0, 0] = 1 / 2 ∧
    freeD4HwSq 1 ![Real.pi, Real.pi, 0, 0] = 25 / 9 ∧
    freeD4HwSq 1 ![Real.pi, Real.pi, 0, 0] / freeD4HwSq 1 ![Real.pi / 2, 0, 0, 0] = 50 / 9 ∧
    freeZ4HwSq 1 ![0, 0, 0, 0] = 1 ∧
    freeZ4HwSq 1 ![Real.pi, Real.pi, Real.pi, Real.pi] = 49 ∧
    freeZ4HwSq 1 ![Real.pi, Real.pi, Real.pi, Real.pi] / freeZ4HwSq 1 ![0, 0, 0, 0] = 49 := by
  have hD4_min : freeD4HwSq 1 ![Real.pi / 2, 0, 0, 0] = 1 / 2 := by
    unfold freeD4HwSq Vibe.ChiralSU5D4AuditAndObstructions.wilsonMassD4
      Vibe.ChiralSU5D4AuditAndObstructions.wilsonTermD4
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val,
      add_zero, sub_zero, zero_add, Real.cos_zero, Real.sin_zero,
      Real.cos_pi_div_two, Real.sin_pi_div_two]
    norm_num
  have hD4_max : freeD4HwSq 1 ![Real.pi, Real.pi, 0, 0] = 25 / 9 := by
    have h4 := Vibe.ChiralSU5D4AuditAndObstructions.thm_csau_d4_vs_z4_wilson_doubler_mass_windows
    have hm := (h4.2.2.1 1).2.2.2.2.2.2
    unfold freeD4HwSq
    rw [hm]
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val,
      Real.sin_pi, Real.sin_zero]
    norm_num
  have hZ4_min : freeZ4HwSq 1 ![0, 0, 0, 0] = 1 := by
    have h4 := Vibe.ChiralSU5D4AuditAndObstructions.thm_csau_d4_vs_z4_wilson_doubler_mass_windows
    have hm := (h4.1.2.1 1).1
    unfold freeZ4HwSq
    rw [hm]
    simp only [Fin.sum_univ_four, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val,
      Real.sin_zero]
    norm_num
  have hZ4_max : freeZ4HwSq 1 ![Real.pi, Real.pi, Real.pi, Real.pi] = 49 := by
    have h4 := Vibe.ChiralSU5D4AuditAndObstructions.thm_csau_d4_vs_z4_wilson_doubler_mass_windows
    have hm := (h4.1.2.1 1).2.2.2.2
    unfold freeZ4HwSq
    rw [hm]
    simp only [Fin.sum_univ_four, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val,
      Real.sin_pi]
    norm_num
  refine ⟨hD4_min, hD4_max, ?_, hZ4_min, hZ4_max, ?_⟩
  · rw [hD4_max, hD4_min]; norm_num
  · rw [hZ4_max, hZ4_min]; norm_num

private theorem d4_root_support_and_transverse_coupling :
    (∀ r : Fin 24, d4RootSupportCount r = 2) ∧
    (∀ i : Fin 8, z4NeighborSupportCount i = 1) ∧
    (∀ r : Fin 24, ∀ μ : Fin 4, root24 r μ ≠ 0 → ∃ ν : Fin 4, ν ≠ μ ∧ root24 r ν ≠ 0) := by
  decide

private theorem odd_box_reflection_breaks_d4_parity (L : ℤ) (hL : L % 2 = 1) (x : Fin 4 → ℤ)
    (hx : d4Parity x = 0) :
    d4Parity (boxReflectAxis0 L x) = 1 := by
  unfold d4Parity boxReflectAxis0 at *
  simp [Fin.sum_univ_four] at *
  omega

private theorem wd4_and_wb4_hyperplanes_preserve_d4_parity (x : Fin 4 → ℤ) (hx : d4Parity x = 0) :
    (∀ μ : Fin 4, d4Parity (wb4ReflectAxis μ x) = 0) ∧
    (∀ μ ν : Fin 4, d4Parity (wd4ReflectDiagPlus μ ν x) = 0) ∧
    (∀ μ ν : Fin 4, μ ≠ ν → d4Parity (wd4ReflectDiagMinus μ ν x) = 0) := by
  unfold d4Parity at *
  simp only [Fin.sum_univ_four] at hx
  refine ⟨?_, ?_, ?_⟩
  · intro μ
    fin_cases μ <;> simp only [Fin.sum_univ_four, wb4ReflectAxis] <;> simp <;> omega
  · intro μ ν
    fin_cases μ <;> fin_cases ν <;> simp only [Fin.sum_univ_four, wd4ReflectDiagPlus] <;> simp <;> omega
  · intro μ ν hne
    fin_cases μ <;> fin_cases ν
    all_goals first | contradiction | (simp only [Fin.sum_univ_four, wd4ReflectDiagMinus]; simp; omega)

/-- Theorem 4 (Yuan `arXiv:2612.01398` Ordered-Trace Vanishing, Extremal `D_4` Wilson Band
    Compression, and Geometric Obstructions to Rectangular Trisection and Odd Box Reflection):
    1. Exact algebraic anomaly cancellation on `SU(5)` `10 ⊕ 5̄` (`1 - 1 = 0`, even long-root
       `SU(2)` index `2 T = 4`) and `Spin(10)` `16` (`4` doublets, even), proving `Δ_k(X) = 0`
       for all `k ≤ 4` and every traceless Cartan `X ∈ su(5)`, with explicit witness `Δ_5 = -240 ≠ 0`
       (`d(10 ⊕ 5̄) = 5`).
    2. Exact `D_4` vs `ℤ⁴` Wilson band compression (`W_{D_4} ∈ [0, 8/3]` vs `W_{Z^4} ∈ [0, 8]`,
       `9×` doubler band ratio) and exact `H_W^2` extremal-point ratios `50/9` at
       `(π, π, 0, 0) / (π/2, 0, 0, 0)` vs `49` at `(π, π, π, π) / (0, 0, 0, 0)` at `M = 1`
       (global Brillouin-zone grid extremality is verified numerically in Rust across `32^4`).
    3. Geometric obstructions on `D_4`: every one of the 24 `D_4` roots has support size `2`
       (never `1`, unlike `ℤ⁴`), so every root crossing any axis cut couples a transverse hop;
       odd-length coordinate-box reflection breaks `D_4` even-sum parity (`0 -> 1`), whereas all
       `W(D_4)` root-hyperplane reflections (`x_μ = ±x_ν`, order 192) and `W(B_4) ⊂ W(F_4)` outer
       coordinate-axis reflections (`x_μ = 0`, order 384) preserve `D_4` parity identically. -/
theorem thm_ymmp_yuan_ordered_trace_and_d4_transfer_obstructions :
    -- 1. SU(5) 10 (+) 5bar & Spin(10) 16 algebraic anomaly cancellation and ordered-trace degree 5
    ((Vibe.D4ChiralSU5PfaffianAndGrassmannBlocking.anomalyTen +
        Vibe.D4ChiralSU5PfaffianAndGrassmannBlocking.anomalyFiveBar = 0 ∧
      (∑ f : Fin 16, su2Weight f) = 8 ∧
      (∀ x : Fin 5 → ℤ, (∑ i : Fin 5, x i) = 0 →
        yuanOrderedTraceDelta x 1 = 0 ∧ yuanOrderedTraceDelta x 2 = 0 ∧
        yuanOrderedTraceDelta x 3 = 0 ∧ yuanOrderedTraceDelta x 4 = 0) ∧
      ((∑ i : Fin 5, su5Degree5Witness i) = 0 ∧ yuanOrderedTraceDelta su5Degree5Witness 5 ≠ 0))) ∧
    -- 2. D_4 vs Z^4 Wilson band compression & extremal H_W^2 ratio 50/9 vs 49 at M = 1
    (((∀ p : Fin 4 → ℝ,
        0 ≤ Vibe.ChiralSU5D4AuditAndObstructions.wilsonTermD4 p ∧
        Vibe.ChiralSU5D4AuditAndObstructions.wilsonTermD4 p ≤ 8 / 3) ∧
      (∀ p : Fin 4 → ℝ,
        0 ≤ Vibe.ChiralSU5D4AuditAndObstructions.wilsonTermZ4 p ∧
        Vibe.ChiralSU5D4AuditAndObstructions.wilsonTermZ4 p ≤ 8) ∧
      ((8 - 2 : ℝ) / (8 / 3 - 2) = 9) ∧
      freeD4HwSq 1 ![Real.pi, Real.pi, 0, 0] / freeD4HwSq 1 ![Real.pi / 2, 0, 0, 0] = 50 / 9 ∧
      freeZ4HwSq 1 ![Real.pi, Real.pi, Real.pi, Real.pi] / freeZ4HwSq 1 ![0, 0, 0, 0] = 49)) ∧
    -- 3. D_4 trisection transverse-hop obstruction & odd-box vs W(D_4)/W(B_4) parity law
    (((∀ r : Fin 24, d4RootSupportCount r = 2) ∧
      (∀ i : Fin 8, z4NeighborSupportCount i = 1) ∧
      (∀ r : Fin 24, ∀ μ : Fin 4, root24 r μ ≠ 0 → ∃ ν : Fin 4, ν ≠ μ ∧ root24 r ν ≠ 0)) ∧
     (∀ L : ℤ, L % 2 = 1 → ∀ x : Fin 4 → ℤ, d4Parity x = 0 → d4Parity (boxReflectAxis0 L x) = 1) ∧
     (∀ x : Fin 4 → ℤ, d4Parity x = 0 →
       (∀ μ : Fin 4, d4Parity (wb4ReflectAxis μ x) = 0) ∧
       (∀ μ ν : Fin 4, d4Parity (wd4ReflectDiagPlus μ ν x) = 0) ∧
       (∀ μ ν : Fin 4, μ ≠ ν → d4Parity (wd4ReflectDiagMinus μ ν x) = 0))) := by
  have hup := Vibe.D4ChiralSU5PfaffianAndGrassmannBlocking.thm_dcsp_su5_symmetric_unitary_pairing_matrix_and_anomalies
  have hw := Vibe.ChiralSU5D4AuditAndObstructions.thm_csau_d4_vs_z4_wilson_doubler_mass_windows
  have hc := d4_vs_z4_hw_sq_cond_at_m1
  refine ⟨⟨hup.2.2.2.2.2.2.1, witten_su2_doublets, yuan_delta_vanishes_up_to_4,
           ⟨yuan_delta5_witness.1, by rw [yuan_delta5_witness.2]; decide⟩⟩,
          ⟨hw.2.1, hw.1.1, by norm_num, hc.2.2.1, hc.2.2.2.2.2⟩,
          ⟨d4_root_support_and_transverse_coupling,
           odd_box_reflection_breaks_d4_parity,
           wd4_and_wb4_hyperplanes_preserve_d4_parity⟩⟩

/-! ## Section 5: Yuan Section 11-12 Flat-Torus Arithmetic Blind Spots & Admissibility Wall -/

/-- Nine-fermion `U(1)` spectrum `8(+1) ⊕ (-2)` that passes flat-torus `∑ Y^3 = 0` yet fails `∑ Y ≠ 0`. -/
def u1TorusBlindSpotCharge (i : Fin 9) : ℤ :=
  if i.val < 8 then 1 else -2

/-- Doublet multiplicity of the `SU(2)^3` trifundamental `2 ⊠ 2 ⊠ 2` on each `SU(2)` factor (`4`, even). -/
def su2CubedFactorDoublets (_factor : Fin 3) : ℕ :=
  2 * 2

/-- Arithmetic irrep multiplicity (`1`, odd) of the `SU(2)^3` trifundamental `2 ⊠ 2 ⊠ 2`
    (representation-theoretic input to the known `Ω_5^{Spin}(B(SU(2)^3))` torsion invariant;
    cobordism homology itself is not formalized here). -/
def su2CubedTrifundamentalCount : ℕ := 1

/-- Yuan lattice Weyl-measure admissibility ceiling `ε_Yuan = 10⁻¹¹`. -/
def yuanAdmissibilityLimit : ℚ := 1 / (10 ^ 11 : ℚ)

/-- Theorem 5 (Yuan Section 11-12 Flat-Torus Arithmetic Blind Spots and Finite-`β` Admissibility Wall):
    1. Mixed gauge-gravitational blind spot: `8(+1) ⊕ (-2)` satisfies cubic gauge anomaly
       cancellation `∑ Y^3 = 8 · 1^3 + (-2)^3 = 0` (passing every flat-torus lattice test) yet
       violates mixed gravitational anomaly cancellation `∑ Y = 6 ≠ 0` (obstructed on K3).
    2. Arithmetic witness for the non-cyclic torsion global anomaly: the `SU(2)³` trifundamental
       `2 ⊠ 2 ⊠ 2` has even `SU(2)` doublet count `4` (`4 % 2 = 0`) on each factor (passing every
       individual Witten `SU(2)` test) while carrying odd trifundamental multiplicity `1`
       (`1 % 2 = 1 ≠ 0`, the representation-theoretic parity input to `Ω_5^{Spin}(B(SU(2)^3))`).
    3. Finite-`β` admissibility wall: `ε_Yuan = 10⁻¹¹` lies `10¹⁰×` below `O(0.1)` finite-`β`
       plaquettes and more than `6.5 × 10⁶×` below the already-severe `1 / 15360` coarsened-link cliff. -/
theorem thm_ymmp_yuan_torus_blind_spots_and_admissibility_wall :
    ((∑ i : Fin 9, u1TorusBlindSpotCharge i ^ 3) = 0 ∧
     (∑ i : Fin 9, u1TorusBlindSpotCharge i) = 6 ∧
     (∑ i : Fin 9, u1TorusBlindSpotCharge i) ≠ 0) ∧
    ((∀ a : Fin 3, su2CubedFactorDoublets a = 4 ∧ su2CubedFactorDoublets a % 2 = 0) ∧
     su2CubedTrifundamentalCount % 2 = 1) ∧
    (0 < yuanAdmissibilityLimit ∧
     (1 / 10 : ℚ) / yuanAdmissibilityLimit = (10 ^ 10 : ℚ) ∧
     (6500000 : ℚ) < (1 / 15360 : ℚ) / yuanAdmissibilityLimit) := by
  refine ⟨by decide, ⟨by decide, by decide⟩, ?_⟩
  unfold yuanAdmissibilityLimit
  norm_num

end D4YangMillsMeasureToGapProvenance
end Vibe
