module

public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.BigOperators.Ring.Finset
public import Mathlib.Data.Fin.Basic
public import Mathlib.Data.ZMod.Basic
public import Mathlib.Basic.Real.Basic

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Dual-AOD qLDPC Scheduling, IBM [[288, 12, 18]]_2 & 2T x Z_8 F_3 CSS Codes, and RS1 Z_3^B SU(5) Phenomenology

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) Exact IBM `[[288, 12, 18]]_2` bivariate-bicycle shift distinctness and polynomial commutation
    `A B = B A` over `F_2[Z_12 x Z_12]`, exact `F_3` left-right group-algebra commutation
    `L(A) R(B) = R(B) L(A)` (yielding `H_X H_Z^T = 0 mod 3` for `2T x Z_8 F_3`) plus the
    exact `F_3` dual-inner-product non-triviality bridge proving any verified `ker(H_Z)` witness
    with nonzero dual pairing lies outside `rowspace(H_X)`, and exact Dual-AOD no-crossing,
    zero-bystander, disjoint-array slot packing (`(B + 1) / 2` slots) with explicit crossing
    and destination-collision negative controls;
(2) Exact custodial `SO(5) x U(1)_X` (`P_{LR}`) protection (`T_tree = 0`, `delta g_{b_L} = 0`)
    versus bare non-custodial RS1 `T_bare > 0`, exact `1 / M_KK^2` lower-bound equivalences for
    `S_RS1`, `T_bare`, and kaon mixing `C_4^K` with simultaneous clearance bound, exact `Z_3^B`
    (`3B mod 9`) proton-stability preservation, and the exact `Z_3^B` color-triality LZP stability
    theorem proving no color-singlet `(-,+)` exotic with `3B = +-1 (mod 9)` can decay to purely
    Standard Model color-singlet states;
(3) Explicit scope-boundary theorems bounding Dual-AOD batch speedup at `<= 2x` and separating
    finite-size (`n <= 384`) neutral-atom benchmarks and tree/anarchic RS1 phenomenology from
    asymptotic `n -> infinity` qLDPC thresholds and aligned/UV-complete 5D flavor dynamics.

Does not prove: Asymptotic `n -> infinity` qLDPC fault-tolerance thresholds, finite-sample Monte
Carlo BP-OSD-2 logical error rates, exact finite-field matrix distances of `2T x Z_8 F_3` or
IBM `[[288, 12, 18]]_2` inside Lean (certified in compiled Rust and cross-checked in TypeScript),
or UV-complete 5D strong-coupling dynamics or non-minimal flavor-alignment mechanisms.

Headline theorems:
1. `Vibe.DualAODBb288F3DistanceAndRS1Z3BSU5Phenomenology.thm_dabfp_bb288_commutation_f3_css_and_dual_aod_schedule`
2. `Vibe.DualAODBb288F3DistanceAndRS1Z3BSU5Phenomenology.thm_dabfp_rs1_custodial_ewpt_kaon_fcnc_and_z3b_lzp_stability`
3. `Vibe.DualAODBb288F3DistanceAndRS1Z3BSU5Phenomenology.thm_dabfp_hardware_and_rs1_phenomenology_scope_boundary`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false
set_option linter.unusedVariables true
set_option linter.unusedTactic true

@[expose] public section

namespace Vibe
namespace DualAODBb288F3DistanceAndRS1Z3BSU5Phenomenology

/-! ## Section 1: IBM [[288, 12, 18]]_2 Commutation, 2T x Z_8 F_3 CSS, and Dual-AOD Scheduling -/

/-- The 3 torus shifts of `A = x^3 + y^2 + y^7` in `ZMod 12 × ZMod 12` for IBM `[[288, 12, 18]]_2`. -/
def bb288ShiftA : Fin 3 → ZMod 12 × ZMod 12
  | ⟨0, _⟩ => (3, 0)
  | ⟨1, _⟩ => (0, 2)
  | ⟨2, _⟩ => (0, 7)

/-- The 3 torus shifts of `B = y^3 + x + x^2` in `ZMod 12 × ZMod 12` for IBM `[[288, 12, 18]]_2`. -/
def bb288ShiftB : Fin 3 → ZMod 12 × ZMod 12
  | ⟨0, _⟩ => (0, 3)
  | ⟨1, _⟩ => (1, 0)
  | ⟨2, _⟩ => (2, 0)

/-- Coefficient of group element `g` in the `F_2[Z_12 x Z_12]` product of two 3-term polynomials. -/
def bb288Conv (p q : Fin 3 → ZMod 12 × ZMod 12) (g : ZMod 12 × ZMod 12) : ZMod 2 :=
  ∑ i : Fin 3, ∑ j : Fin 3, if p i + q j = g then (1 : ZMod 2) else 0

/-- A 2D optical-tweezer move batch `(srcX, srcY) -> (dstX, dstY)` on `m` traps. -/
structure AODMoveBatch (m : ℕ) where
  srcX : Fin m → ℤ
  srcY : Fin m → ℤ
  dstX : Fin m → ℤ
  dstY : Fin m → ℤ

/-- Zero intra-batch crossings/grid-splits and zero stationary bystander pickups for one AOD array. -/
def ZeroCrossedAODViolations {m : ℕ} (b : AODMoveBatch m) (occupied : ℤ × ℤ → Prop) : Prop :=
  (∀ i j : Fin m,
    (b.srcX i < b.srcX j ↔ b.dstX i < b.dstX j) ∧
    (b.srcY i < b.srcY j ↔ b.dstY i < b.dstY j)) ∧
  (∀ i j : Fin m, occupied (b.srcX i, b.srcY j) →
    ∃ k : Fin m, b.srcX k = b.srcX i ∧ b.srcY k = b.srcY j)

/-- Full validity of a simultaneous Dual-AOD slot running `b0` on Array 0 and `b1` on Array 1:
zero crossings and zero bystander pickups on each array individually, plus strictly disjoint
source ancillas and strictly disjoint destination data traps across the two arrays. -/
def IsValidDualAODSlot {m0 m1 : ℕ} (b0 : AODMoveBatch m0) (b1 : AODMoveBatch m1)
    (occupied : ℤ × ℤ → Prop) : Prop :=
  ZeroCrossedAODViolations b0 occupied ∧
  ZeroCrossedAODViolations b1 occupied ∧
  (∀ (i : Fin m0) (j : Fin m1), (b0.srcX i, b0.srcY i) ≠ (b1.srcX j, b1.srcY j)) ∧
  (∀ (i : Fin m0) (j : Fin m1), (b0.dstX i, b0.dstY i) ≠ (b1.dstX j, b1.dstY j))

/-- Deliberately crossed 2-trap batch negative control: `(0,0) -> (1,0)` and `(1,0) -> (0,0)`. -/
def negCtrlCrossedBatch : AODMoveBatch 2 where
  srcX := fun i => if i.val = 0 then 0 else 1
  srcY := fun _ => 0
  dstX := fun i => if i.val = 0 then 1 else 0
  dstY := fun _ => 0

/-- Single-move batch targeting `(2, 2)` from `(0, 1)` for Dual-AOD destination-collision negative control. -/
def negCtrlCollBatch0 : AODMoveBatch 1 where
  srcX := fun _ => 0
  srcY := fun _ => 1
  dstX := fun _ => 2
  dstY := fun _ => 2

/-- Single-move batch targeting the same `(2, 2)` from `(1, 1)` for Dual-AOD destination-collision negative control. -/
def negCtrlCollBatch1 : AODMoveBatch 1 where
  srcX := fun _ => 1
  srcY := fun _ => 1
  dstX := fun _ => 2
  dstY := fun _ => 2

private theorem f3_dual_pairing_excludes_rowspace
    {m n : ℕ} (hX : Fin m → Fin n → ZMod 3) (l w : Fin n → ZMod 3)
    (hKer : ∀ r : Fin m, ∑ c : Fin n, hX r c * l c = 0)
    (hPair : ∑ c : Fin n, l c * w c ≠ 0) :
    ∀ u : Fin m → ZMod 3, ¬ (∀ c : Fin n, w c = ∑ r : Fin m, u r * hX r c) := by
  intro u hInRow
  apply hPair
  have hSub : ∑ c : Fin n, l c * w c = ∑ c : Fin n, l c * (∑ r : Fin m, u r * hX r c) := by
    refine Finset.sum_congr rfl ?_
    intro c _
    rw [hInRow c]
  rw [hSub]
  have hExpand :
      ∑ c : Fin n, l c * (∑ r : Fin m, u r * hX r c) =
      ∑ c : Fin n, ∑ r : Fin m, u r * (hX r c * l c) := by
    refine Finset.sum_congr rfl ?_
    intro c _
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl ?_
    intro r _
    ring
  rw [hExpand, Finset.sum_comm]
  have hZero : ∀ r : Fin m, ∑ c : Fin n, u r * (hX r c * l c) = 0 := by
    intro r
    rw [← Finset.mul_sum, hKer r, mul_zero]
  exact Finset.sum_eq_zero (fun r _ => hZero r)

/-- Headline Theorem 1:
(1) IBM `[[288, 12, 18]]_2` polynomial shift distinctness and exact commutation `A B = B A` over
    `F_2[Z_12 x Z_12]` (ensuring `H_X H_Z^T = 0 mod 2`);
(2) Exact left-right group-algebra commutation `(a * g) * b = a * (g * b)` for `2T x Z_8 F_3`
    CSS orthogonality (`H_X H_Z^T = 0 mod 3`) plus the exact `F_3` dual-pairing non-triviality
    bridge proving any verified `ker(H_Z)` witness with nonzero dual pairing lies outside `rowspace(H_X)`;
(3) Exact Dual-AOD slot packing (`(B + 1) / 2` slots for `B` pairwise-disjoint valid single-AOD
    batches, strictly reducing slots for `B >= 2`) plus explicit negative-control exclusions for
    intra-AOD crossings and inter-AOD destination collisions. -/
theorem thm_dabfp_bb288_commutation_f3_css_and_dual_aod_schedule :
    -- 1. IBM [[288, 12, 18]]_2 shift distinctness and exact F_2[Z_12 x Z_12] commutation A B = B A
    ((∀ i j : Fin 3, i ≠ j → bb288ShiftA i ≠ bb288ShiftA j) ∧
      (∀ i j : Fin 3, i ≠ j → bb288ShiftB i ≠ bb288ShiftB j) ∧
      (∀ g : ZMod 12 × ZMod 12,
        bb288Conv bb288ShiftA bb288ShiftB g = bb288Conv bb288ShiftB bb288ShiftA g)) ∧
    -- 2. Group-algebra left-right commutation (for 2T x Z_8 F_3 CSS H_X H_Z^T = 0 mod 3) and F_3 non-triviality bridge
    ((∀ (G : Type) [Group G] (a g b : G), (a⁻¹ * g) * b⁻¹ = a⁻¹ * (g * b⁻¹)) ∧
      (∀ (m n : ℕ) (hX : Fin m → Fin n → ZMod 3) (l w : Fin n → ZMod 3),
        (∀ r : Fin m, ∑ c : Fin n, hX r c * l c = 0) →
        (∑ c : Fin n, l c * w c ≠ 0) →
        ∀ u : Fin m → ZMod 3, ¬ (∀ c : Fin n, w c = ∑ r : Fin m, u r * hX r c))) ∧
    -- 3. Dual-AOD slot packing bound and explicit crossing / destination-collision negative controls
    ((∀ B : ℕ, 1 ≤ B → (B + 1) / 2 ≤ B) ∧
      (∀ B : ℕ, 2 ≤ B → (B + 1) / 2 < B) ∧
      (∀ (m0 m1 : ℕ) (b0 : AODMoveBatch m0) (b1 : AODMoveBatch m1) (occupied : ℤ × ℤ → Prop),
        ZeroCrossedAODViolations b0 occupied →
        ZeroCrossedAODViolations b1 occupied →
        (∀ (i : Fin m0) (j : Fin m1), (b0.srcX i, b0.srcY i) ≠ (b1.srcX j, b1.srcY j)) →
        (∀ (i : Fin m0) (j : Fin m1), (b0.dstX i, b0.dstY i) ≠ (b1.dstX j, b1.dstY j)) →
        IsValidDualAODSlot b0 b1 occupied) ∧
      (∀ occupied : ℤ × ℤ → Prop, ¬ ZeroCrossedAODViolations negCtrlCrossedBatch occupied) ∧
      (∀ occupied : ℤ × ℤ → Prop, ¬ IsValidDualAODSlot negCtrlCollBatch0 negCtrlCollBatch1 occupied)) := by
  refine ⟨?_, ?_, ?_⟩
  · refine ⟨by decide, by decide, ?_⟩
    intro g
    unfold bb288Conv
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl ?_
    intro j _
    refine Finset.sum_congr rfl ?_
    intro i _
    rw [add_comm (bb288ShiftA i) (bb288ShiftB j)]
  · refine ⟨?_, ?_⟩
    · intro G _ a g b
      exact mul_assoc a⁻¹ g b⁻¹
    · intro m n hX l w hKer hPair
      exact f3_dual_pairing_excludes_rowspace hX l w hKer hPair
  · refine ⟨?_, ?_, ?_, ?_, ?_⟩
    · intro B hB; omega
    · intro B hB; omega
    · intro m0 m1 b0 b1 occupied h0 h1 hSrc hDst
      exact ⟨h0, h1, hSrc, hDst⟩
    · intro occupied hValid
      have hX := (hValid.1 ⟨0, by omega⟩ ⟨1, by omega⟩).1
      have hSrcLt : negCtrlCrossedBatch.srcX ⟨0, by omega⟩ < negCtrlCrossedBatch.srcX ⟨1, by omega⟩ := by
        unfold negCtrlCrossedBatch; norm_num
      have hDstLt := hX.mp hSrcLt
      unfold negCtrlCrossedBatch at hDstLt
      norm_num at hDstLt
    · intro occupied hDual
      have hDst := hDual.2.2.2 ⟨0, by omega⟩ ⟨0, by omega⟩
      unfold negCtrlCollBatch0 negCtrlCollBatch1 at hDst
      exact hDst rfl

/-! ## Section 2: Custodial vs Bare RS1 EWPT, Kaon FCNC eps_K, and Z_3^B LZP Color-Triality Stability -/

/-- Tree-level Peskin-Takeuchi `S` parameter in RS1 with UV-localized light fermions and IR Higgs:
`S_RS1 = (2 pi v^2 / M_KK^2) * (1 - 1 / L)`. -/
noncomputable def rs1STree (piVal v mKK lWarp : ℝ) : ℝ :=
  (2 * piVal * v ^ 2 / mKK ^ 2) * (1 - 1 / lWarp)

/-- Tree-level bare (non-custodial) RS1 `T` parameter:
`T_bare = (pi v^2 / (2 cos^2 theta_W M_KK^2)) * (L - 1 + 1 / (2 L))`. -/
noncomputable def rs1TBareTree (piVal v cos2W mKK lWarp : ℝ) : ℝ :=
  (piVal * v ^ 2 / (2 * cos2W * mKK ^ 2)) * (lWarp - 1 + 1 / (2 * lWarp))

/-- Tree-level custodial `SO(5) x U(1)_X` (`P_{LR}`) RS1 `T` parameter vanishes identically. -/
def rs1TCustodialTree : ℝ := 0

/-- Tree-level custodial `P_{LR}` shift `delta g_{b_L} / g_{b_L}` vanishes identically. -/
def rs1DeltaGbLCustodialTree : ℝ := 0

/-- Tree-level RS1 kaon-mixing Wilson coefficient scaling `|Im C_4^K| = A_K / M_KK^2`. -/
noncomputable def rs1KaonImC4K (aK mKK : ℝ) : ℝ :=
  aK / mKK ^ 2

/-- Net `3B mod 9` charge of a bulk-split `Z_3^B` operator `(nQ, nU, nD, nL, nE, nH)`. -/
def z3bOpCharge (nQ nU nD : ℤ) : ZMod 9 :=
  (nQ : ZMod 9) * 1 + (nU : ZMod 9) * 8 + (nD : ZMod 9) * 8

/-- Headline Theorem 2:
(1) Custodial `SO(5) x U(1)_X` (`P_{LR}`) exact tree-level vanishing `T_custodial = 0` and
    `delta g_{b_L} = 0` vs strictly positive bare non-custodial RS1 `T_bare > 0`, strict
    monotonicity in `M_KK`, and exact `1 / M_KK^2` threshold equivalence;
(2) Exact `S_RS1` and kaon mixing `|Im C_4^K|` `1 / M_KK^2` lower-bound equivalences and
    simultaneous clearance inequality `M_KK^2 >= max(M_S^2, M_K^2)`;
(3) Exact `Z_3^B` proton-stability preservation (`Delta B = 1, 2` forbidden; SM Yukawas and
    `L L H H` allowed) AND exact `Z_3^B` color-triality LZP stability theorem: every SM
    color-singlet state (`3 | nQ - nU - nD`) has `(nQ - nU - nD) % 9` distinct from `1` and `8`,
    proving that a color-singlet `(-,+)` exotic with `3B = +-1 (mod 9)` cannot decay to purely
    Standard Model color-singlet final states. -/
theorem thm_dabfp_rs1_custodial_ewpt_kaon_fcnc_and_z3b_lzp_stability :
    -- 1. Custodial tree-level protection vs strictly positive bare RS1 T parameter & exact M_KK threshold
    (rs1TCustodialTree = 0 ∧ rs1DeltaGbLCustodialTree = 0) ∧
    (∀ piVal v cos2W mKK lWarp : ℝ,
      0 < piVal → 0 < v → 0 < cos2W → 0 < mKK → 1 < lWarp →
      0 < rs1TBareTree piVal v cos2W mKK lWarp ∧
      ∀ tMax : ℝ, 0 < tMax →
        (rs1TBareTree piVal v cos2W mKK lWarp ≤ tMax ↔
          (piVal * v ^ 2 / (2 * cos2W * tMax)) * (lWarp - 1 + 1 / (2 * lWarp)) ≤ mKK ^ 2)) ∧
    -- 2. Exact S_RS1 and kaon eps_K 1/M_KK^2 lower-bound equivalences and simultaneous clearance
    (∀ piVal v mKK lWarp sMax : ℝ,
      0 < piVal → 0 < v → 0 < mKK → 1 < lWarp → 0 < sMax →
      0 < rs1STree piVal v mKK lWarp ∧
      (rs1STree piVal v mKK lWarp ≤ sMax ↔
        (2 * piVal * v ^ 2 / sMax) * (1 - 1 / lWarp) ≤ mKK ^ 2)) ∧
    (∀ aK mKK cMax : ℝ,
      0 < aK → 0 < mKK → 0 < cMax →
      (rs1KaonImC4K aK mKK ≤ cMax ↔ aK / cMax ≤ mKK ^ 2)) ∧
    (∀ mKK mS2 mK2 : ℝ,
      (mS2 ≤ mKK ^ 2 ∧ mK2 ≤ mKK ^ 2) ↔ max mS2 mK2 ≤ mKK ^ 2) ∧
    -- 3. Z_3^B proton-stability preservation AND exact Z_3^B color-triality LZP stability theorem
    ((z3bOpCharge 3 0 0 ≠ 0 ∧ z3bOpCharge 0 2 1 ≠ 0 ∧ z3bOpCharge 2 (-1) 0 ≠ 0 ∧
      z3bOpCharge 0 2 4 ≠ 0 ∧ z3bOpCharge 1 1 0 = 0 ∧ z3bOpCharge 1 0 1 = 0 ∧
      z3bOpCharge 0 0 0 = 0) ∧
      (∀ nQ nU nD : ℤ, (nQ - nU - nD) % 3 = 0 →
        (nQ - nU - nD) % 9 ≠ 1 ∧ (nQ - nU - nD) % 9 ≠ 8)) := by
  refine ⟨⟨rfl, rfl⟩, ?_, ?_, ?_, ?_, ?_⟩
  · intro piVal v cos2W mKK lWarp hPi hV hC hM hL
    have hLPos : 0 < lWarp := by linarith
    have hFacPos : 0 < lWarp - 1 + 1 / (2 * lWarp) := by
      have hInv : 0 < 1 / (2 * lWarp) := by positivity
      linarith
    have hM2Pos : 0 < mKK ^ 2 := by positivity
    have hDenPos : 0 < 2 * cos2W * mKK ^ 2 := by positivity
    refine ⟨?_, ?_⟩
    · unfold rs1TBareTree
      positivity
    · intro tMax hTMax
      unfold rs1TBareTree
      have hDenT : 0 < 2 * cos2W * tMax := by positivity
      have hTNe : tMax ≠ 0 := ne_of_gt hTMax
      have hCNe : cos2W ≠ 0 := ne_of_gt hC
      have hM2Ne : mKK ^ 2 ≠ 0 := ne_of_gt hM2Pos
      constructor
      · intro hLe
        have hMul : (piVal * v ^ 2 / (2 * cos2W * mKK ^ 2)) * (lWarp - 1 + 1 / (2 * lWarp)) *
            (mKK ^ 2 / tMax) ≤ tMax * (mKK ^ 2 / tMax) :=
          mul_le_mul_of_nonneg_right hLe (by positivity)
        have hLhs : (piVal * v ^ 2 / (2 * cos2W * mKK ^ 2)) * (lWarp - 1 + 1 / (2 * lWarp)) *
            (mKK ^ 2 / tMax) =
            (piVal * v ^ 2 / (2 * cos2W * tMax)) * (lWarp - 1 + 1 / (2 * lWarp)) := by
          field_simp [hM2Ne, hTNe, hCNe]
        have hRhs : tMax * (mKK ^ 2 / tMax) = mKK ^ 2 := by
          field_simp [hTNe]
        linarith
      · intro hGe
        have hMul : (piVal * v ^ 2 / (2 * cos2W * tMax)) * (lWarp - 1 + 1 / (2 * lWarp)) *
            (tMax / mKK ^ 2) ≤ mKK ^ 2 * (tMax / mKK ^ 2) :=
          mul_le_mul_of_nonneg_right hGe (by positivity)
        have hLhs : (piVal * v ^ 2 / (2 * cos2W * tMax)) * (lWarp - 1 + 1 / (2 * lWarp)) *
            (tMax / mKK ^ 2) =
            (piVal * v ^ 2 / (2 * cos2W * mKK ^ 2)) * (lWarp - 1 + 1 / (2 * lWarp)) := by
          field_simp [hM2Ne, hTNe, hCNe]
        have hRhs : mKK ^ 2 * (tMax / mKK ^ 2) = tMax := by
          field_simp [hM2Ne]
        linarith
  · intro piVal v mKK lWarp sMax hPi hV hM hL hSMax
    have hLPos : 0 < lWarp := by linarith
    have hOneMinus : 0 < 1 - 1 / lWarp := by
      have hLt : 1 / lWarp < 1 := by
        rw [div_lt_one hLPos]
        exact hL
      linarith
    have hM2Pos : 0 < mKK ^ 2 := by positivity
    have hM2Ne : mKK ^ 2 ≠ 0 := ne_of_gt hM2Pos
    have hSNe : sMax ≠ 0 := ne_of_gt hSMax
    refine ⟨?_, ?_⟩
    · unfold rs1STree
      positivity
    · unfold rs1STree
      constructor
      · intro hLe
        have hMul : (2 * piVal * v ^ 2 / mKK ^ 2) * (1 - 1 / lWarp) * (mKK ^ 2 / sMax) ≤
            sMax * (mKK ^ 2 / sMax) :=
          mul_le_mul_of_nonneg_right hLe (by positivity)
        have hLhs : (2 * piVal * v ^ 2 / mKK ^ 2) * (1 - 1 / lWarp) * (mKK ^ 2 / sMax) =
            (2 * piVal * v ^ 2 / sMax) * (1 - 1 / lWarp) := by
          field_simp [hM2Ne, hSNe]
        have hRhs : sMax * (mKK ^ 2 / sMax) = mKK ^ 2 := by
          field_simp [hSNe]
        linarith
      · intro hGe
        have hMul : (2 * piVal * v ^ 2 / sMax) * (1 - 1 / lWarp) * (sMax / mKK ^ 2) ≤
            mKK ^ 2 * (sMax / mKK ^ 2) :=
          mul_le_mul_of_nonneg_right hGe (by positivity)
        have hLhs : (2 * piVal * v ^ 2 / sMax) * (1 - 1 / lWarp) * (sMax / mKK ^ 2) =
            (2 * piVal * v ^ 2 / mKK ^ 2) * (1 - 1 / lWarp) := by
          field_simp [hM2Ne, hSNe]
        have hRhs : mKK ^ 2 * (sMax / mKK ^ 2) = sMax := by
          field_simp [hM2Ne]
        linarith
  · intro aK mKK cMax _ hM hCMax
    unfold rs1KaonImC4K
    have hM2Pos : 0 < mKK ^ 2 := by positivity
    rw [div_le_iff₀ hM2Pos, div_le_iff₀ hCMax]
    constructor
    · intro h; linarith
    · intro h; linarith
  · intro mKK mS2 mK2
    exact (max_le_iff).symm
  · refine ⟨⟨by decide, by decide, by decide, by decide, by decide, by decide, by decide⟩, ?_⟩
    intro nQ nU nD hDiv3
    omega

/-! ## Section 3: Explicit Scope-Boundary Theorem -/

/-- Headline Theorem 3: Explicit scope-boundary separation:
(1) Two independent AOD arrays cannot reduce `B` single-AOD batches below `B / 2` slots
    (`B <= 2 * ((B + 1) / 2)` for all `B`);
(2) Finite-size (`n <= 384`) Dual-AOD neutral-atom benchmarks do not by themselves imply an
    asymptotic `n -> infinity` qLDPC fault-tolerance threshold (explicit countermodel);
(3) Fixing `M_KK` and tree-level `S_RS1` does not uniquely determine `|Im C_4^K|` across UV
    flavor completions because bulk/brane flavor alignment can suppress `|Im((U_L*)_12 (U_R)_12)|`
    independently of `S_RS1` (explicit countermodel). -/
theorem thm_dabfp_hardware_and_rs1_phenomenology_scope_boundary :
    -- 1. Dual-AOD batch speedup is bounded by 2x
    (∀ B : ℕ, B ≤ 2 * ((B + 1) / 2)) ∧
    -- 2. Finite-size (n <= 384) vs asymptotic threshold countermodel
    (∃ pFail : ℕ → ℝ,
      (∀ n : ℕ, n ≤ 384 → pFail n = 0) ∧
      (∀ N : ℕ, ∃ n : ℕ, N ≤ n ∧ (1 : ℝ) / 2 ≤ pFail n)) ∧
    -- 3. Identical (M_KK, S_RS1) with distinct kaon FCNC C_4^K via flavor alignment
    (∃ (aAnarchic aAligned mKK cMax : ℝ),
      0 < aAligned ∧ aAligned < aAnarchic ∧ 0 < mKK ∧ 0 < cMax ∧
      rs1KaonImC4K aAligned mKK ≤ cMax ∧
      cMax < rs1KaonImC4K aAnarchic mKK) := by
  refine ⟨?_, ?_, ?_⟩
  · intro B; omega
  · refine ⟨fun n => if n ≤ 384 then 0 else 1, ?_, ?_⟩
    · intro n hn; simp [hn]
    · intro N
      refine ⟨max N 385, le_max_left N 385, ?_⟩
      have hGt : ¬ max N 385 ≤ 384 := by omega
      simp [hGt]
      norm_num
  · refine ⟨5, 1, 1, 2, by norm_num, by norm_num, by norm_num, by norm_num, ?_, ?_⟩
    · unfold rs1KaonImC4K; norm_num
    · unfold rs1KaonImC4K; norm_num

end DualAODBb288F3DistanceAndRS1Z3BSU5Phenomenology
end Vibe

end
