module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.BallisticDoublon
public import Vibe.BareUMultiBodySpin1
public import Vibe.Base.BinaryTetrahedral
public import Vibe.Base.D4Roots
public import Vibe.Base.Q8
public import Vibe.Base.RealAnalysis
public import Vibe.CanonicalUVRule
public import Vibe.ChiralWalkAndCurvedHorizon
public import Vibe.Fock.NineRoleState
public import Vibe.PlanckLengthMeshRatio

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Canonical Link-Bearing Unified QCA, Bare-`U` Spin-1 Obstruction, and Composite Bell Bounds

Scope: Arbitrary-k Z_2^216 parity and M_pair transverse spin-1 obstructions on 9-role bare U, distinct-role doublon 1D trapping and momentum-shift unitarity, unified link-bearing U_* composition unitarity and non-Abelian Q_8/2T Gauss commutation, 24-cell 2-form stabilizer compatibility, D_4 speed equality and W(F_4) vs fixed-foliation Collins-Perez dichotomy, and exact CHSH/Eberhard arrival-loss thresholds.
Does not prove: 4D Brillouin-zone numerical quadrature inside Lean, continuum SU(3) x SU(2) x U(1) Yang-Mills beta -> infinity scaling, non-perturbative real-time Lorentz invariance under a single fixed-clock foliation, or 3D multi-particle Bell transport inside unmodified 0-link bare U.

Lean `4.35.0` + Mathlib `v4.35.0` formalization bridging `Vibe.Fock.NineRoleState`,
`Vibe.BareUMultiBodySpin1`, `Vibe.BallisticDoublon`, `Vibe.Base.BinaryTetrahedral`,
`Vibe.Base.Q8`, `Vibe.Base.D4Roots`, `Vibe.Base.RealAnalysis`, `Vibe.CanonicalUVRule`,
`Vibe.ChiralWalkAndCurvedHorizon`, and `Vibe.PlanckLengthMeshRatio` with six headline theorems:

1. `Vibe.CanonicalUnifiedQCA.thm_cuq_bare_u_arbitrary_k_parity_and_mpair_transverse_obstruction`:
   Closes Challenge 3 on 0-link 9-role bare `U` (`Vibe.fockBeat9`) across arbitrary finite-density
   `k`-body sectors (`k >= 1`): proves all-time `Z_2^{216}` line-tone-role parity invariance for
   every finite-excitation state, proves exact `M_pair9` identity freezing on every dock with
   occupancy `>= 3`, and proves that even on the `k = 2` active pair channel `M_pair(e^{i theta})`
   acts as the exact identity (`M_pair v = v`) on the entire 11-dimensional zero-sum transverse
   spin-1 polarization subspace.
2. `Vibe.CanonicalUnifiedQCA.thm_cuq_bare_u_distinct_role_doublon_1d_trapping_and_unitarity`:
   Proves exact `M_pair9` inactivity on every distinct-role dock (so bare-`U` `M_meet` `sym(+)`
   doublons and distinct-role `Sym^3` trions incur zero cross-line leakage off their 1D geodesic
   line), proves exact unit-modulus shift unitarity for arbitrary center-of-mass momentum `P : R`,
   and bridges to `Vibe.BallisticDoublon` (`|7 + 15 omega|^2 = 169`, `p(r = 0) = 6 / 13`).
3. `Vibe.CanonicalUnifiedQCA.thm_cuq_unified_ustar_unitarity_and_nonabelian_gauss_commutation`:
   Constructs the unified 5-layer canonical step composition `U_* = U_F * U_E * U_B * S_cov * C`
   and proves exact unitarity and all-time Gauss commutation `(U_*^t) G = G (U_*^t)`, exact local
   `2T = SL(2, 3)` and `Q_8` gauge covariance on an oriented 24-cell triangular plaquette
   (including triangular Wilson holonomy trace invariance), and resolution of the odd-dimension
   `3^k` spinor obstruction via `rep2(-1) = -I_2`.
4. `Vibe.CanonicalUnifiedQCA.thm_cuq_unified_24cell_2form_stabilizer_and_commutation`:
   Constructs the 4D `D_4` 24-cell chain complex directly from `Vibe.Base.D4.root24` (`24` vertices,
   `96` edges, `96` triangles, `24` octahedra, Euler characteristic `0`, `partial_2 partial_3 = 0 mod 2`),
   and proves that the 2-form stabilizer phase layer `U_F(gamma_A, gamma_B)` built from commuting
   involutive Hermitian stabilizers `A, B` is strictly unitary and commutes identically with both
   `A` and `B`.
5. `Vibe.CanonicalUnifiedQCA.thm_cuq_speed_gap_closure_and_lorentz_foliation_dichotomy`:
   Proves exact `D_4` infrared speed equality `c_f = c_b = 1` (closing the `46x` bare speed gap)
   via exact quadratic and cubic `D_4` root-sum isotropy identities, bridges the Sakharov `11/12`
   positivity threshold, and formalizes the exact `W(F_4)` (`dim = 0`, `k_CP = 0`) versus single
   fixed-clock `O_h` foliation (`dim = 1`, `T_CP = diag(3, -1, -1, -1)` allowed) dichotomy.
6. `Vibe.CanonicalUnifiedQCA.thm_cuq_bell_chsh_and_eberhard_threshold_dichotomy`:
   Proves exact CHSH (`S_ZX`, `S_XY`) and Eberhard (`J`) arrival-loss / visibility bounds, showing
   strict Bell clearance (`S_ZX > 2`, `S_XY > 2`, `J > 0`) for `eta > 85/100`, `V >= 98/100` and
   `J(eta, 1, r) > 0` for all `eta > 2/3`, contrasted against strict Bell failure (`S < 2`, `J < 0`)
   under 0-link isotropic dilution (`eta <= 2/3`, including `1/12` and `1/24`) and spin-gauge
   decoherence (`V <= 3/10`).
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace CanonicalUnifiedQCA

open scoped Matrix

/-! ## Section 1: Definitive Challenge 3 Closure on 0-Link 9-Role Bare `U` -/

/-- A 9-role dock `d` has occupancy at least `3`: three pairwise distinct occupied slots. -/
def DockHasOccGe3 (d : FullDock9) : Prop :=
  ∃ a b c : Fin 24, a ≠ b ∧ a ≠ c ∧ b ≠ c ∧
    d a ≠ .empty ∧ d b ≠ .empty ∧ d c ≠ .empty

/-- A 9-role dock `d` has pairwise distinct roles on all occupied slots. -/
def DockHasDistinctRoles (d : FullDock9) : Prop :=
  ∀ (a b : Fin 24) (s1 s2 : Sign) (r1 r2 : Fin 9),
    d a = .occ s1 r1 → d b = .occ s2 r2 → a ≠ b → r1 ≠ r2

private theorem cuq_findSolePairLine9_none_of_all_false (d : FullDock9)
    (hAll : ∀ l : Fin 12, isSoleIdentPairAt9 d l = false) :
    isSoleIdentPairDock9 d = false := by
  unfold isSoleIdentPairDock9 findSolePairLine9
  have hAux : ∀ xs : List (Fin 12),
      (∀ l, l ∈ xs → isSoleIdentPairAt9 d l = false) →
      (xs.find? (fun l => isSoleIdentPairAt9 d l)).isSome = false := by
    intro xs
    induction xs with
    | nil =>
      intro _
      rfl
    | cons x rest ih =>
      intro hxs
      simp only [List.find?]
      rw [hxs x (List.Mem.head rest)]
      exact ih fun l hl => hxs l (List.Mem.tail x hl)
  exact hAux (List.finRange 12) fun l _ => hAll l

private theorem cuq_solePairAt9_false_of_occ_ge3 (d : FullDock9) (hOcc : DockHasOccGe3 d)
    (l : Fin 12) : isSoleIdentPairAt9 d l = false := by
  rcases hOcc with ⟨a, b, c, hab, hac, hbc, ha, hb, hc⟩
  cases h : isSoleIdentPairAt9 d l with
  | false => rfl
  | true =>
    exfalso
    unfold isSoleIdentPairAt9 at h
    rw [Bool.and_eq_true] at h
    have hAll := (list_all_eq_true_iff _ _).mp h.2
    have hA := of_decide_eq_true (hAll a (mem_finRange24 a))
    have hB := of_decide_eq_true (hAll b (mem_finRange24 b))
    have hC := of_decide_eq_true (hAll c (mem_finRange24 c))
    rcases hA with hA1 | hA2 | hAE
    · rcases hB with hB1 | hB2 | hBE
      · exact hab (hA1.trans hB1.symm)
      · rcases hC with hC1 | hC2 | hCE
        · exact hac (hA1.trans hC1.symm)
        · exact hbc (hB2.trans hC2.symm)
        · exact hc hCE
      · exact hb hBE
    · rcases hB with hB1 | hB2 | hBE
      · rcases hC with hC1 | hC2 | hCE
        · exact hbc (hB1.trans hC1.symm)
        · exact hac (hA2.trans hC2.symm)
        · exact hc hCE
      · exact hab (hA2.trans hB2.symm)
      · exact hb hBE
    · exact ha hAE

private theorem cuq_buC_ext {a b : BareUMultiBodySpin1.BuC} (hr : a.re = b.re) (hi : a.im = b.im) :
    a = b := by
  cases a; cases b; simp_all

private theorem cuq_mpair_fixes_zero_sum (θ : ℝ) (v : Fin 12 → BareUMultiBodySpin1.BuC)
    (hRe : ∑ j : Fin 12, (v j).re = 0)
    (hIm : ∑ j : Fin 12, (v j).im = 0) :
    ∀ i : Fin 12, BareUMultiBodySpin1.buMatVec (BareUMultiBodySpin1.buMPairMat θ) v i = v i := by
  intro i
  unfold BareUMultiBodySpin1.buMatVec BareUMultiBodySpin1.buCSum
  have hSplitRe :
      ∀ j : Fin 12,
        (BareUMultiBodySpin1.buCMul (BareUMultiBodySpin1.buMPairMat θ i j) (v j)).re =
          (if i = j then (v j).re else 0) +
          (BareUMultiBodySpin1.buCMul (BareUMultiBodySpin1.buMPairHop θ) (v j)).re := by
    intro j
    unfold BareUMultiBodySpin1.buMPairMat BareUMultiBodySpin1.buMPairKeep
      BareUMultiBodySpin1.buMPairHop BareUMultiBodySpin1.buCMul
    by_cases hij : i = j
    · simp only [hij, ↓reduceIte]; ring
    · simp only [hij, ↓reduceIte]; ring
  have hSplitIm :
      ∀ j : Fin 12,
        (BareUMultiBodySpin1.buCMul (BareUMultiBodySpin1.buMPairMat θ i j) (v j)).im =
          (if i = j then (v j).im else 0) +
          (BareUMultiBodySpin1.buCMul (BareUMultiBodySpin1.buMPairHop θ) (v j)).im := by
    intro j
    unfold BareUMultiBodySpin1.buMPairMat BareUMultiBodySpin1.buMPairKeep
      BareUMultiBodySpin1.buMPairHop BareUMultiBodySpin1.buCMul
    by_cases hij : i = j
    · simp only [hij, ↓reduceIte]; ring
    · simp only [hij, ↓reduceIte]; ring
  have hHopRe0 :
      ∑ j : Fin 12, (BareUMultiBodySpin1.buCMul (BareUMultiBodySpin1.buMPairHop θ) (v j)).re = 0 := by
    unfold BareUMultiBodySpin1.buCMul
    dsimp only
    rw [Finset.sum_sub_distrib, ← Finset.mul_sum, ← Finset.mul_sum, hRe, hIm]
    ring
  have hHopIm0 :
      ∑ j : Fin 12, (BareUMultiBodySpin1.buCMul (BareUMultiBodySpin1.buMPairHop θ) (v j)).im = 0 := by
    unfold BareUMultiBodySpin1.buCMul
    dsimp only
    rw [Finset.sum_add_distrib, ← Finset.mul_sum, ← Finset.mul_sum, hIm, hRe]
    ring
  have hSumRe :
      ∑ j : Fin 12, (BareUMultiBodySpin1.buCMul (BareUMultiBodySpin1.buMPairMat θ i j) (v j)).re =
        (v i).re := by
    simp_rw [hSplitRe]
    rw [Finset.sum_add_distrib, hHopRe0, add_zero, Finset.sum_eq_single i]
    · simp only [↓reduceIte]
    · intro j _ hji; simp only [Ne.symm hji, ↓reduceIte]
    · intro hi; exact absurd (Finset.mem_univ i) hi
  have hSumIm :
      ∑ j : Fin 12, (BareUMultiBodySpin1.buCMul (BareUMultiBodySpin1.buMPairMat θ i j) (v j)).im =
        (v i).im := by
    simp_rw [hSplitIm]
    rw [Finset.sum_add_distrib, hHopIm0, add_zero, Finset.sum_eq_single i]
    · simp only [↓reduceIte]
    · intro j _ hji; simp only [Ne.symm hji, ↓reduceIte]
    · intro hi; exact absurd (Finset.mem_univ i) hi
  exact cuq_buC_ext hSumRe hSumIm

/-- Headline Theorem 1 (Definitive Challenge 3 Closure on 0-Link 9-Role Bare `U`):
    1. All-time (`∀ t : Nat`) `Z_2^{216}` line-tone-role parity invariance on the literal 9-role
       infinite-honeycomb Fock beat `Vibe.fockBeat9` for EVERY finite-excitation `k`-body state:
       any state carrying opposite parities on distinct lines `l_1 != l_2` has strictly zero
       amplitude in every parity-flipped configuration at all times `t`.
    2. Exact `M_pair9` identity freezing on every high-occupancy (`k >= 3`) collision dock:
       whenever a dock has at least `3` occupied slots, `isSoleIdentPairDock9 d = false` and
       `(siteMPair9Unit g).op ψ c = ψ c` identically.
    3. Exact `k = 2` transverse spin-1 blindness of `M_pair(e^{i theta})`: for EVERY angle `theta`
       and EVERY zero-sum polarization vector `v : Fin 12 -> BuC` (`sum v = 0`, spanning the full
       11-dimensional transverse/dipole/quadrupole subspace), `M_pair(e^{i theta}) v = v`
       identically (zero transverse scattering amplitude). -/
theorem thm_cuq_bare_u_arbitrary_k_parity_and_mpair_transverse_obstruction :
    (∀ (χ : ChiralInvariant9) (ψ : FockVec NinthLoc6 HoneycombConfig9)
       (l₁ l₂ : Fin 12) (s : Sign) (r : Fin 9),
       InObsSector9 (lineSpeciesParity9 l₁ s r) true ψ →
       InObsSector9 (lineSpeciesParity9 l₂ s r) false ψ →
       ∀ (t : Nat) (c : HoneycombConfig9),
         (lineSpeciesParity9 l₁ s r c = false ∨ lineSpeciesParity9 l₂ s r c = true) →
         iter (fockBeat9 χ) t ψ c = NinthLoc6.zero) ∧
    (∀ (d : FullDock9), DockHasOccGe3 d → isSoleIdentPairDock9 d = false) ∧
    (∀ (g : Mat5) (ψ : FockVec NinthLoc6 HoneycombConfig9) (c : HoneycombConfig9),
       DockHasOccGe3 (c.lookup g) → (siteMPair9Unit g).op ψ c = ψ c) ∧
    (∀ (θ : ℝ) (v : Fin 12 → BareUMultiBodySpin1.BuC),
       (∑ j : Fin 12, (v j).re) = 0 → (∑ j : Fin 12, (v j).im) = 0 →
       ∀ i : Fin 12, BareUMultiBodySpin1.buMatVec (BareUMultiBodySpin1.buMPairMat θ) v i = v i) := by
  have hOccFreeze : ∀ d : FullDock9, DockHasOccGe3 d → isSoleIdentPairDock9 d = false :=
    fun d hOcc => cuq_findSolePairLine9_none_of_all_false d (cuq_solePairAt9_false_of_occ_ge3 d hOcc)
  refine ⟨?_, hOccFreeze, ?_, fun θ v hRe hIm => cuq_mpair_fixes_zero_sum θ v hRe hIm⟩
  · intro χ ψ l₁ l₂ s r h1 h2 t c hFlip
    have hC1 := (thm_fock9_charge_and_role_conservation χ ψ).2.2.1 l₁ s r true h1 t
    have hC2 := (thm_fock9_charge_and_role_conservation χ ψ).2.2.1 l₂ s r false h2 t
    rcases hFlip with hF1 | hF2
    · exact hC1 c (by rw [hF1]; decide)
    · exact hC2 c (by rw [hF2]; decide)
  · intro g ψ c hOcc
    rw [siteMPair9Unit_op, hOccFreeze (c.lookup g) hOcc]
    rfl

/-! ## Section 2: Bare-`U` Distinct-Role Composite Doublon 1D Trapping & Momentum-Shift Unitarity -/

/-- Exact `P`-dependent 1D doublon shift phase vector on `{0:++, 1:+-, 2:-+, 3:--}`:
    `(e^{i P}, 1, 1, e^{-i P})`. -/
noncomputable def cuqDoublonShiftPhase (P : ℝ) (s : Fin 4) : ℂ :=
  match s.val with
  | 0 => ⟨Real.cos P, Real.sin P⟩
  | 1 => 1
  | 2 => 1
  | _ => ⟨Real.cos P, -Real.sin P⟩

private theorem cuq_solePairAt9_false_of_distinct_roles (d : FullDock9)
    (hDist : DockHasDistinctRoles d) (l : Fin 12) :
    isSoleIdentPairAt9 d l = false := by
  cases h : isSoleIdentPairAt9 d l with
  | false => rfl
  | true =>
    exfalso
    unfold isSoleIdentPairAt9 at h
    rw [Bool.and_eq_true] at h
    have hSame := h.1
    unfold isSameSignEqRoleLine9 at hSame
    cases hA : d (lineA l) with
    | empty => rw [hA] at hSame; exact Bool.noConfusion hSame
    | occ sA rA =>
      cases hB : d (lineB l) with
      | empty => rw [hA, hB] at hSame; exact Bool.noConfusion hSame
      | occ sB rB =>
        rw [hA, hB] at hSame
        have hEq := (of_decide_eq_true hSame).2
        have hNeAB : lineA l ≠ lineB l := (line_geom_facts.1 l).2.2
        exact hDist (lineA l) (lineB l) sA sB rA rB hA hB hNeAB hEq

/-- Headline Theorem 2 (Bare-`U` Distinct-Role Doublon 1D Line Trapping & Momentum-Shift Unitarity):
    1. On ANY dock whose occupied slots carry pairwise distinct roles (including every `M_meet`
       `sym(+)` doublon and every distinct-role `Sym^3` trion), `isSoleIdentPairDock9 d = false`
       and `(siteMPair9Unit g).op ψ c = ψ c` identically, so distinct-role composites incur zero
       `M_pair` cross-line leakage off their 1D geodesic line while being strictly trapped on it.
    2. For EVERY total momentum `P : R`, the `4 x 4` diagonal center-of-mass shift phase matrix
       `diag(e^{i P}, 1, 1, e^{-i P})` of `U_2(P)` is strictly unitary (`S(P)^H S(P) = I_4`).
    3. Direct bridge to the exact `Z[omega][1/13]` `P = 0` doublon (`|7 + 15 omega|^2 = 169`,
       unit-cell squared norm `196 = 14^2`, coincidence weight `p(r = 0) = 6 / 13`). -/
theorem thm_cuq_bare_u_distinct_role_doublon_1d_trapping_and_unitarity :
    (∀ (d : FullDock9), DockHasDistinctRoles d → isSoleIdentPairDock9 d = false) ∧
    (∀ (g : Mat5) (ψ : FockVec NinthLoc6 HoneycombConfig9) (c : HoneycombConfig9),
       DockHasDistinctRoles (c.lookup g) → (siteMPair9Unit g).op ψ c = ψ c) ∧
    (∀ (P : ℝ),
       let S : Matrix (Fin 4) (Fin 4) ℂ := Matrix.diagonal (cuqDoublonShiftPhase P)
       Sᴴ * S = 1 ∧ S * Sᴴ = 1) ∧
    (Eis.normSq doublonLam13 = 169 ∧
     doublonCellNormSq = 196 ∧
     (169 : ℚ) / (169 + 196 / (1 - (1 / 13 : ℚ) ^ 2)) = 6 / 13) := by
  have hDistFreeze : ∀ d : FullDock9, DockHasDistinctRoles d → isSoleIdentPairDock9 d = false :=
    fun d hDist => cuq_findSolePairLine9_none_of_all_false d (cuq_solePairAt9_false_of_distinct_roles d hDist)
  refine ⟨hDistFreeze, ?_, ?_, ?_⟩
  · intro g ψ c hDist
    rw [siteMPair9Unit_op, hDistFreeze (c.lookup g) hDist]
    rfl
  · intro P
    dsimp only
    have hTrig : Real.cos P ^ 2 + Real.sin P ^ 2 = 1 := Real.cos_sq_add_sin_sq P
    have hPhaseUnit : ∀ s : Fin 4,
        star (cuqDoublonShiftPhase P s) * cuqDoublonShiftPhase P s = 1 := by
      intro s
      fin_cases s
      · apply Complex.ext
        · simp [cuqDoublonShiftPhase, Complex.star_def]; nlinarith [hTrig]
        · simp [cuqDoublonShiftPhase, Complex.star_def]; ring
      · simp [cuqDoublonShiftPhase]
      · simp [cuqDoublonShiftPhase]
      · apply Complex.ext
        · simp [cuqDoublonShiftPhase, Complex.star_def]; nlinarith [hTrig]
        · simp [cuqDoublonShiftPhase, Complex.star_def]; ring
    have hLeft : (Matrix.diagonal (cuqDoublonShiftPhase P))ᴴ *
        Matrix.diagonal (cuqDoublonShiftPhase P) = 1 := by
      ext i j
      rw [Matrix.mul_apply, Finset.sum_eq_single i]
      · simp only [Matrix.conjTranspose_apply, Matrix.diagonal_apply, ↓reduceIte, Matrix.one_apply]
        by_cases hij : i = j
        · subst hij; simp only [↓reduceIte, hPhaseUnit i]
        · simp only [hij, ↓reduceIte, mul_zero]
      · intro k _ hki
        simp only [Matrix.conjTranspose_apply, Matrix.diagonal_apply, hki, ↓reduceIte, star_zero, zero_mul]
      · intro hi; exact absurd (Finset.mem_univ i) hi
    have hRight : Matrix.diagonal (cuqDoublonShiftPhase P) *
        (Matrix.diagonal (cuqDoublonShiftPhase P))ᴴ = 1 := by
      ext i j
      rw [Matrix.mul_apply, Finset.sum_eq_single i]
      · simp only [Matrix.conjTranspose_apply, Matrix.diagonal_apply, ↓reduceIte, Matrix.one_apply]
        by_cases hij : i = j
        · subst hij; simp only [↓reduceIte]; rw [mul_comm]; exact hPhaseUnit i
        · simp only [Ne.symm hij, hij, ↓reduceIte, star_zero, mul_zero]
      · intro k _ hki
        simp only [Matrix.diagonal_apply, Ne.symm hki, ↓reduceIte, zero_mul]
      · intro hi; exact absurd (Finset.mem_univ i) hi
    exact ⟨hLeft, hRight⟩
  · refine ⟨thm_bd_doublon_eigenvalue_unit_modulus.1,
      thm_bd_doublon_eigenvalue_unit_modulus.2.2.2.2.2.2.2.2.2, by norm_num⟩

/-! ## Section 3: Unified Canonical Unitary Rule `U_*` Unitarity & Non-Abelian `Q_8`/`2T` Gauss Commutation -/

/-- Unified 5-layer canonical step operator `U_* = U_F * U_E * U_B * S_cov * C` on `Fin n -> C`. -/
def cuqUnifiedStep {n : ℕ} (C S UB UE UF : Matrix (Fin n) (Fin n) ℂ) :
    Matrix (Fin n) (Fin n) ℂ :=
  UF * UE * UB * S * C

/-- Oriented 3-vertex triangular plaquette configuration carrying three `2T = SL(2, 3)` gauge links
    `(u0, u1, u2)` (`v0 -> v1 -> v2 -> v0`). -/
structure TriPlaq2T where
  u0 : Fin 24
  u1 : Fin 24
  u2 : Fin 24

/-- Local `2T` gauge action `(g0, g1, g2)` on a 3-edge oriented triangular plaquette:
    `u0 -> g1 u0 g0^{-1}`, `u1 -> g2 u1 g1^{-1}`, `u2 -> g0 u2 g2^{-1}`. -/
def cuqTriGauge2T (g0 g1 g2 : Fin 24) (p : TriPlaq2T) : TriPlaq2T :=
  ⟨Vibe.Base.BinaryTetrahedral.sl23Mul
      (Vibe.Base.BinaryTetrahedral.sl23Mul g1 p.u0)
      (Vibe.Base.BinaryTetrahedral.sl23Inv g0),
   Vibe.Base.BinaryTetrahedral.sl23Mul
      (Vibe.Base.BinaryTetrahedral.sl23Mul g2 p.u1)
      (Vibe.Base.BinaryTetrahedral.sl23Inv g1),
   Vibe.Base.BinaryTetrahedral.sl23Mul
      (Vibe.Base.BinaryTetrahedral.sl23Mul g0 p.u2)
      (Vibe.Base.BinaryTetrahedral.sl23Inv g2)⟩

/-- Ordered `2T` triangular Wilson holonomy `W_Delta = rep2(u2) * rep2(u1) * rep2(u0)`. -/
noncomputable def cuqTriHolonomy2T (p : TriPlaq2T) : Matrix (Fin 2) (Fin 2) ℂ :=
  Vibe.Base.BinaryTetrahedral.rep2 p.u2 *
  Vibe.Base.BinaryTetrahedral.rep2 p.u1 *
  Vibe.Base.BinaryTetrahedral.rep2 p.u0

private theorem cuq_unitary_mul {n : ℕ} (A B : Matrix (Fin n) (Fin n) ℂ)
    (hAL : Aᴴ * A = 1) (hAR : A * Aᴴ = 1) (hBL : Bᴴ * B = 1) (hBR : B * Bᴴ = 1) :
    (A * B)ᴴ * (A * B) = 1 ∧ (A * B) * (A * B)ᴴ = 1 := by
  constructor
  · rw [Matrix.conjTranspose_mul]
    calc Bᴴ * Aᴴ * (A * B)
        = Bᴴ * ((Aᴴ * A) * B) := by simp only [Matrix.mul_assoc]
      _ = Bᴴ * (1 * B) := by rw [hAL]
      _ = Bᴴ * B := by rw [Matrix.one_mul]
      _ = 1 := hBL
  · rw [Matrix.conjTranspose_mul]
    calc A * B * (Bᴴ * Aᴴ)
        = A * ((B * Bᴴ) * Aᴴ) := by simp only [Matrix.mul_assoc]
      _ = A * (1 * Aᴴ) := by rw [hBR]
      _ = A * Aᴴ := by rw [Matrix.one_mul]
      _ = 1 := hAR

private theorem cuq_comm_mul {n : ℕ} (A B G : Matrix (Fin n) (Fin n) ℂ)
    (hAG : A * G = G * A) (hBG : B * G = G * B) :
    (A * B) * G = G * (A * B) := by
  calc (A * B) * G = A * (B * G) := by rw [Matrix.mul_assoc]
    _ = A * (G * B) := by rw [hBG]
    _ = (A * G) * B := by rw [← Matrix.mul_assoc]
    _ = (G * A) * B := by rw [hAG]
    _ = G * (A * B) := by rw [Matrix.mul_assoc]

private theorem cuq_comm_pow {n : ℕ} (U G : Matrix (Fin n) (Fin n) ℂ)
    (hUG : U * G = G * U) : ∀ t : ℕ, (U ^ t) * G = G * (U ^ t) := by
  intro t
  induction t with
  | zero => rw [pow_zero, Matrix.one_mul, Matrix.mul_one]
  | succ m ih =>
    rw [pow_succ]
    exact cuq_comm_mul (U ^ m) U G ih hUG

private theorem cuq_rep2_inv_left (g : Fin 24) :
    Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv g) *
      Vibe.Base.BinaryTetrahedral.rep2 g = 1 := by
  rw [← Vibe.Base.BinaryTetrahedral.rep2_mul,
    Vibe.Base.BinaryTetrahedral.sl23Mul_inv_left,
    Vibe.Base.BinaryTetrahedral.rep2_zero]

/-- Headline Theorem 3 (Unified Canonical Step `U_*` Unitarity, Non-Abelian `2T`/`Q_8` Gauss
    Commutation & Triangular Plaquette Gauge Invariance):
    1. Exact 5-layer composition unitarity (`U_*^H U_* = U_* U_*^H = 1`) and all-time local Gauss
       commutation (`(U_*^t) G = G (U_*^t)` for all `t : Nat`) whenever each layer `(C, S, U_B, U_E, U_F)`
       is unitary and commutes with `G`.
    2. On an oriented 24-cell triangular plaquette carrying non-Abelian `2T = SL(2, 3)` gauge links,
       every local gauge transformation `(g0, g1, g2) in (2T)^3` conjugates the Wilson holonomy by
       `rep2(g0)` (`W_Delta' = rep2(g0) W_Delta rep2(g0)^{-1}`), leaving `Tr(W_Delta)` strictly
       invariant, and every covariant edge hop over both `Q_8` and `2T` commutes with vertex gauge
       transformations.
    3. Direct bridge proving that the `2T` spinor fiber (`rep2(-1) = -I_2`, `det = +1`) resolves
       the odd-dimension `3^k` commutator-determinant obstruction. -/
theorem thm_cuq_unified_ustar_unitarity_and_nonabelian_gauss_commutation :
    (∀ {n : ℕ} (C S UB UE UF G : Matrix (Fin n) (Fin n) ℂ),
       Cᴴ * C = 1 → C * Cᴴ = 1 →
       Sᴴ * S = 1 → S * Sᴴ = 1 →
       UBᴴ * UB = 1 → UB * UBᴴ = 1 →
       UEᴴ * UE = 1 → UE * UEᴴ = 1 →
       UFᴴ * UF = 1 → UF * UFᴴ = 1 →
       C * G = G * C → S * G = G * S → UB * G = G * UB → UE * G = G * UE → UF * G = G * UF →
       let U := cuqUnifiedStep C S UB UE UF
       Uᴴ * U = 1 ∧ U * Uᴴ = 1 ∧ ∀ t : ℕ, (U ^ t) * G = G * (U ^ t)) ∧
    (∀ (g0 g1 g2 : Fin 24) (p : TriPlaq2T),
       cuqTriHolonomy2T (cuqTriGauge2T g0 g1 g2 p) =
         Vibe.Base.BinaryTetrahedral.rep2 g0 * cuqTriHolonomy2T p *
           Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv g0) ∧
       Matrix.trace (cuqTriHolonomy2T (cuqTriGauge2T g0 g1 g2 p)) =
         Matrix.trace (cuqTriHolonomy2T p)) ∧
    (∀ (S : Type) (C : S → S) (gSrc gDst : Fin 24)
       (st : ChiralWalkAndCurvedHorizon.CovLinkState S (Fin 24)),
       ChiralWalkAndCurvedHorizon.cw2TCovStep C
         (ChiralWalkAndCurvedHorizon.cw2TGaugeSrc gSrc gDst st) =
       ChiralWalkAndCurvedHorizon.cw2TGaugeDst gSrc gDst
         (ChiralWalkAndCurvedHorizon.cw2TCovStep C st)) ∧
    (Vibe.Base.BinaryTetrahedral.rep2 ⟨1, by decide⟩ = -(1 : Matrix (Fin 2) (Fin 2) ℂ) ∧
     (Vibe.Base.BinaryTetrahedral.rep2 ⟨1, by decide⟩).det = 1 ∧
     ∀ k : ℕ, 3 ^ k % 2 = 1) := by
  refine ⟨?_, ?_, ChiralWalkAndCurvedHorizon.thm_cw_covariant_link_gauss_commutation.2.1,
    ⟨ChiralWalkAndCurvedHorizon.thm_cw_2t_spinor_sign_and_odd_3k_obstruction.2.2.2.1,
     ChiralWalkAndCurvedHorizon.thm_cw_2t_spinor_sign_and_odd_3k_obstruction.2.2.2.2.1,
     ChiralWalkAndCurvedHorizon.thm_cw_2t_spinor_sign_and_odd_3k_obstruction.1⟩⟩
  · intro n C S UB UE UF G hCL hCR hSL hSR hBL hBR hEL hER hFL hFR hCG hSG hBG hEG hFG
    dsimp only [cuqUnifiedStep]
    have h1 := cuq_unitary_mul UF UE hFL hFR hEL hER
    have h2 := cuq_unitary_mul (UF * UE) UB h1.1 h1.2 hBL hBR
    have h3 := cuq_unitary_mul (UF * UE * UB) S h2.1 h2.2 hSL hSR
    have h4 := cuq_unitary_mul (UF * UE * UB * S) C h3.1 h3.2 hCL hCR
    have hc1 := cuq_comm_mul UF UE G hFG hEG
    have hc2 := cuq_comm_mul (UF * UE) UB G hc1 hBG
    have hc3 := cuq_comm_mul (UF * UE * UB) S G hc2 hSG
    have hc4 := cuq_comm_mul (UF * UE * UB * S) C G hc3 hCG
    exact ⟨h4.1, h4.2, cuq_comm_pow _ G hc4⟩
  · intro g0 g1 g2 p
    have hConj :
        cuqTriHolonomy2T (cuqTriGauge2T g0 g1 g2 p) =
          Vibe.Base.BinaryTetrahedral.rep2 g0 * cuqTriHolonomy2T p *
            Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv g0) := by
      unfold cuqTriHolonomy2T cuqTriGauge2T
      simp only [Vibe.Base.BinaryTetrahedral.rep2_mul]
      calc
        Vibe.Base.BinaryTetrahedral.rep2 g0 * Vibe.Base.BinaryTetrahedral.rep2 p.u2 *
            Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv g2) *
          (Vibe.Base.BinaryTetrahedral.rep2 g2 * Vibe.Base.BinaryTetrahedral.rep2 p.u1 *
            Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv g1)) *
          (Vibe.Base.BinaryTetrahedral.rep2 g1 * Vibe.Base.BinaryTetrahedral.rep2 p.u0 *
            Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv g0))
            = Vibe.Base.BinaryTetrahedral.rep2 g0 * Vibe.Base.BinaryTetrahedral.rep2 p.u2 *
                (Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv g2) *
                  Vibe.Base.BinaryTetrahedral.rep2 g2) *
                Vibe.Base.BinaryTetrahedral.rep2 p.u1 *
                (Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv g1) *
                  Vibe.Base.BinaryTetrahedral.rep2 g1) *
                Vibe.Base.BinaryTetrahedral.rep2 p.u0 *
                Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv g0) := by
              simp only [Matrix.mul_assoc]
        _ = Vibe.Base.BinaryTetrahedral.rep2 g0 * Vibe.Base.BinaryTetrahedral.rep2 p.u2 * 1 *
              Vibe.Base.BinaryTetrahedral.rep2 p.u1 * 1 *
              Vibe.Base.BinaryTetrahedral.rep2 p.u0 *
              Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv g0) := by
              rw [cuq_rep2_inv_left g2, cuq_rep2_inv_left g1]
        _ = Vibe.Base.BinaryTetrahedral.rep2 g0 *
              (Vibe.Base.BinaryTetrahedral.rep2 p.u2 * Vibe.Base.BinaryTetrahedral.rep2 p.u1 *
                Vibe.Base.BinaryTetrahedral.rep2 p.u0) *
              Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv g0) := by
              simp only [Matrix.mul_one, Matrix.mul_assoc]
    refine ⟨hConj, ?_⟩
    rw [hConj, Matrix.trace_mul_comm]
    calc
      Matrix.trace
          (Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv g0) *
            (Vibe.Base.BinaryTetrahedral.rep2 g0 * cuqTriHolonomy2T p))
          = Matrix.trace
              ((Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv g0) *
                Vibe.Base.BinaryTetrahedral.rep2 g0) * cuqTriHolonomy2T p) := by
            simp only [Matrix.mul_assoc]
      _ = Matrix.trace (1 * cuqTriHolonomy2T p) := by rw [cuq_rep2_inv_left g0]
      _ = Matrix.trace (cuqTriHolonomy2T p) := by rw [Matrix.one_mul]

/-! ## Section 4: 4D `D_4` 24-Cell 2-Form Chain Complex & Stabilizer Phase-Layer Compatibility -/

/-- Dual facet normal vectors of the `24` octahedral 3-cells of the 4D `D_4` 24-cell:
    `8` axial normals `+-2 e_mu` followed by `16` half-diagonal normals `(+-1, +-1, +-1, +-1)`. -/
def cuqD4DualNormal (c : Fin 24) (μ : Fin 4) : ℤ :=
  if h : c.val < 8 then
    2 * Vibe.Base.D4.z4Neighbor ⟨c.val, h⟩ μ
  else
    let m := c.val - 8
    if (m / 2 ^ μ.val) % 2 = 0 then 1 else -1

/-- Exact integer inner product between two `D_4` roots from `Vibe.Base.D4.root24`. -/
def cuqD4Dot (u v : Fin 24) : ℤ :=
  Vibe.Base.D4.root24 u 0 * Vibe.Base.D4.root24 v 0 +
  Vibe.Base.D4.root24 u 1 * Vibe.Base.D4.root24 v 1 +
  Vibe.Base.D4.root24 u 2 * Vibe.Base.D4.root24 v 2 +
  Vibe.Base.D4.root24 u 3 * Vibe.Base.D4.root24 v 3

/-- Exact facet membership of `D_4` 24-cell vertex `v : Fin 24` in octahedral 3-cell `c : Fin 24`. -/
def cuqD4OctHasVert (c v : Fin 24) : Bool :=
  (Vibe.Base.D4.root24 v 0 * cuqD4DualNormal c 0 +
   Vibe.Base.D4.root24 v 1 * cuqD4DualNormal c 1 +
   Vibe.Base.D4.root24 v 2 * cuqD4DualNormal c 2 +
   Vibe.Base.D4.root24 v 3 * cuqD4DualNormal c 3) == 2

/-- Number of edges `{u, v}` (`u < v`, `r_u . r_v = 1`) on the 4D `D_4` 24-cell (`96`). -/
def cuqD4EdgeCount : ℕ :=
  ∑ u : Fin 24, ∑ v : Fin 24, if (u.val < v.val) && (cuqD4Dot u v == 1) then 1 else 0

/-- Number of triangular 2-faces `{u, v, w}` (`u < v < w`, mutual dot `1`) on the 24-cell (`96`). -/
def cuqD4TriCount : ℕ :=
  ∑ u : Fin 24, ∑ v : Fin 24,
    if (u.val < v.val) && (cuqD4Dot u v == 1) then
      ∑ w : Fin 24,
        if (v.val < w.val) && (cuqD4Dot u w == 1) && (cuqD4Dot v w == 1) then 1 else 0
    else
      0

/-- Boundary-of-boundary count `(partial_2 * partial_3)_{(u, v), c}` on the 4D `D_4` 24-cell. -/
def cuqD4D2D3Count (c u v : Fin 24) : ℕ :=
  if cuqD4OctHasVert c u && cuqD4OctHasVert c v && (u.val < v.val) && (cuqD4Dot u v == 1) then
    ∑ w : Fin 24,
      if cuqD4OctHasVert c w && (cuqD4Dot u w == 1) && (cuqD4Dot v w == 1) then 1 else 0
  else
    0

/-- Exponential phase gate `exp(i gamma S) = (cos gamma) I + (i sin gamma) S` for any Hermitian
    involutive stabilizer `S` (`S^2 = 1`, `S^H = S`). -/
noncomputable def cuqStabGate {n : ℕ} (γ : ℝ) (S : Matrix (Fin n) (Fin n) ℂ) :
    Matrix (Fin n) (Fin n) ℂ :=
  ((Real.cos γ : ℂ) • (1 : Matrix (Fin n) (Fin n) ℂ)) +
    (((Real.sin γ : ℂ) * Complex.I) • S)

private theorem cuq_stabGate_unitary {n : ℕ} (γ : ℝ) (S : Matrix (Fin n) (Fin n) ℂ)
    (hHerm : Sᴴ = S) (hSq : S * S = 1) :
    (cuqStabGate γ S)ᴴ * cuqStabGate γ S = 1 ∧
    cuqStabGate γ S * (cuqStabGate γ S)ᴴ = 1 := by
  have hDag : (cuqStabGate γ S)ᴴ =
      ((Real.cos γ : ℂ) • (1 : Matrix (Fin n) (Fin n) ℂ)) -
        (((Real.sin γ : ℂ) * Complex.I) • S) := by
    unfold cuqStabGate
    rw [Matrix.conjTranspose_add, Matrix.conjTranspose_smul, Matrix.conjTranspose_smul,
      Matrix.conjTranspose_one, hHerm]
    have hc : star (Real.cos γ : ℂ) = (Real.cos γ : ℂ) := by
      apply Complex.ext <;> simp [Complex.star_def]
    have hs : star ((Real.sin γ : ℂ) * Complex.I) = -((Real.sin γ : ℂ) * Complex.I) := by
      apply Complex.ext <;> simp [Complex.star_def]
    rw [hc, hs, neg_smul, sub_eq_add_neg]
  have hTrigC : ((Real.cos γ : ℂ) ^ 2 + (Real.sin γ : ℂ) ^ 2) = 1 := by
    rw [← Complex.ofReal_pow, ← Complex.ofReal_pow, ← Complex.ofReal_add,
      Real.cos_sq_add_sin_sq, Complex.ofReal_one]
  have hCoef : (Real.cos γ : ℂ) * (Real.cos γ : ℂ) -
      ((Real.sin γ : ℂ) * Complex.I) * ((Real.sin γ : ℂ) * Complex.I) = 1 := by
    calc (Real.cos γ : ℂ) * (Real.cos γ : ℂ) -
          ((Real.sin γ : ℂ) * Complex.I) * ((Real.sin γ : ℂ) * Complex.I)
        = (Real.cos γ : ℂ) ^ 2 - (Real.sin γ : ℂ) ^ 2 * (Complex.I * Complex.I) := by ring
      _ = (Real.cos γ : ℂ) ^ 2 - (Real.sin γ : ℂ) ^ 2 * (-1) := by rw [Complex.I_mul_I]
      _ = (Real.cos γ : ℂ) ^ 2 + (Real.sin γ : ℂ) ^ 2 := by ring
      _ = 1 := hTrigC
  set c : ℂ := (Real.cos γ : ℂ)
  set s : ℂ := (Real.sin γ : ℂ) * Complex.I
  constructor
  · rw [hDag]
    unfold cuqStabGate
    calc (c • (1 : Matrix (Fin n) (Fin n) ℂ) - s • S) * (c • 1 + s • S)
        = (c * c) • (1 : Matrix (Fin n) (Fin n) ℂ) - (s * s) • (S * S) := by
          rw [Matrix.sub_mul, Matrix.mul_add, Matrix.mul_add, Matrix.smul_mul, Matrix.mul_smul,
            Matrix.smul_mul, Matrix.mul_smul, Matrix.smul_mul, Matrix.mul_smul, Matrix.smul_mul,
            Matrix.mul_smul, Matrix.one_mul, Matrix.mul_one, smul_smul, smul_smul, smul_smul,
            smul_smul, mul_comm s c]
          abel
      _ = (c * c - s * s) • (1 : Matrix (Fin n) (Fin n) ℂ) := by
          rw [hSq, sub_smul]
      _ = 1 := by rw [hCoef, one_smul]
  · rw [hDag]
    unfold cuqStabGate
    calc (c • (1 : Matrix (Fin n) (Fin n) ℂ) + s • S) * (c • 1 - s • S)
        = (c * c) • (1 : Matrix (Fin n) (Fin n) ℂ) - (s * s) • (S * S) := by
          rw [Matrix.add_mul, Matrix.mul_sub, Matrix.mul_sub, Matrix.smul_mul, Matrix.mul_smul,
            Matrix.smul_mul, Matrix.mul_smul, Matrix.smul_mul, Matrix.mul_smul, Matrix.smul_mul,
            Matrix.mul_smul, Matrix.one_mul, Matrix.mul_one, smul_smul, smul_smul, smul_smul,
            smul_smul, mul_comm s c]
          abel
      _ = (c * c - s * s) • (1 : Matrix (Fin n) (Fin n) ℂ) := by
          rw [hSq, sub_smul]
      _ = 1 := by rw [hCoef, one_smul]

private theorem cuq_stabGate_comm {n : ℕ} (γ : ℝ) (S X : Matrix (Fin n) (Fin n) ℂ)
    (hSX : S * X = X * S) :
    cuqStabGate γ S * X = X * cuqStabGate γ S := by
  unfold cuqStabGate
  rw [Matrix.add_mul, Matrix.mul_add, Matrix.smul_mul, Matrix.mul_smul,
    Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul, Matrix.mul_one, hSX]

private theorem cuq_d4_edge_count : cuqD4EdgeCount = 96 := by decide
private theorem cuq_d4_tri_count : cuqD4TriCount = 96 := by decide
private theorem cuq_d4_oct_vert_count :
    ∀ c : Fin 24, (∑ v : Fin 24, if cuqD4OctHasVert c v then 1 else 0) = 6 := by
  intro c; fin_cases c <;> decide
private theorem cuq_d4_d2_d3_even :
    ∀ c : Fin 24, ∀ u v : Fin 24,
      cuqD4D2D3Count c u v = 0 ∨ cuqD4D2D3Count c u v = 2 := by
  intro c; fin_cases c <;> decide

/-- Headline Theorem 4 (4D `D_4` 24-Cell 2-Form Chain Complex & Commuting Stabilizer Layer `U_F`):
    1. Directly from `Vibe.Base.D4.root24`, the 24-cell has `24` vertices, `96` edges, `96`
       triangular 2-faces, `24` octahedral 3-cells (`6` vertices each), Euler characteristic `0`,
       and exact `mod 2` boundary-of-boundary vanishing `partial_2 partial_3 = 0 mod 2`
       (`cuqD4D2D3Count c u v in {0, 2}`).
    2. For ANY pair of commuting Hermitian involutive stabilizers `A, B` (`A^H = A, A^2 = 1,
       B^H = B, B^2 = 1, A B = B A`) and ANY phase angles `gamma_A, gamma_B : R`, the 2-form
       stabilizer layer `U_F = cuqStabGate gamma_A A * cuqStabGate gamma_B B` is strictly unitary
       and commutes identically with both `A` and `B`. -/
theorem thm_cuq_unified_24cell_2form_stabilizer_and_commutation :
    (cuqD4EdgeCount = 96 ∧
     cuqD4TriCount = 96 ∧
     ((24 : ℤ) - (cuqD4EdgeCount : ℤ) + (cuqD4TriCount : ℤ) - 24 = 0) ∧
     (∀ c : Fin 24, (∑ v : Fin 24, if cuqD4OctHasVert c v then 1 else 0) = 6) ∧
     (∀ c u v : Fin 24,
       (cuqD4D2D3Count c u v = 0 ∨ cuqD4D2D3Count c u v = 2) ∧
       cuqD4D2D3Count c u v % 2 = 0)) ∧
    (∀ {n : ℕ} (γA γB : ℝ) (A B : Matrix (Fin n) (Fin n) ℂ),
       Aᴴ = A → A * A = 1 → Bᴴ = B → B * B = 1 → A * B = B * A →
       let UF := cuqStabGate γA A * cuqStabGate γB B
       UFᴴ * UF = 1 ∧ UF * UFᴴ = 1 ∧ UF * A = A * UF ∧ UF * B = B * UF) := by
  refine ⟨⟨cuq_d4_edge_count, cuq_d4_tri_count, ?_, cuq_d4_oct_vert_count, ?_⟩, ?_⟩
  · rw [cuq_d4_edge_count, cuq_d4_tri_count]; norm_num
  · intro c u v
    have h := cuq_d4_d2_d3_even c u v
    refine ⟨h, ?_⟩
    rcases h with h0 | h2 <;> omega
  · intro n γA γB A B hAH hA2 hBH hB2 hAB
    dsimp only
    have hUA := cuq_stabGate_unitary γA A hAH hA2
    have hUB := cuq_stabGate_unitary γB B hBH hB2
    have hUF := cuq_unitary_mul (cuqStabGate γA A) (cuqStabGate γB B) hUA.1 hUA.2 hUB.1 hUB.2
    have hAA : cuqStabGate γA A * A = A * cuqStabGate γA A := cuq_stabGate_comm γA A A rfl
    have hBA : cuqStabGate γB B * A = A * cuqStabGate γB B := cuq_stabGate_comm γB B A hAB.symm
    have hABg : cuqStabGate γA A * B = B * cuqStabGate γA A := cuq_stabGate_comm γA A B hAB
    have hBB : cuqStabGate γB B * B = B * cuqStabGate γB B := cuq_stabGate_comm γB B B rfl
    exact ⟨hUF.1, hUF.2, cuq_comm_mul _ _ A hAA hBA, cuq_comm_mul _ _ B hABg hBB⟩

/-! ## Section 5: `D_4` Speed-Gap Closure (`c_f = c_b = 1`) & `W(F_4)` vs Fixed-Foliation Dichotomy -/

private theorem cuq_sum_delta_mul (f : Fin 4 → ℝ) (i : Fin 4) :
    (∑ j : Fin 4, (if i = j then (1 : ℝ) else 0) * f j) = f i := by
  rw [Finset.sum_eq_single i]
  · simp
  · intro j _ hji; simp [Ne.symm hji]
  · intro h; exact absurd (Finset.mem_univ i) h

private theorem cuq_d4_quad_isotropy (k : Fin 4 → ℝ) :
    (∑ r : Fin 24, (∑ ν : Fin 4, (Vibe.Base.D4.root24 r ν : ℝ) * k ν) ^ 2) =
      12 * ∑ μ : Fin 4, k μ ^ 2 := by
  have hExp : ∀ r : Fin 24,
      (∑ ν : Fin 4, (Vibe.Base.D4.root24 r ν : ℝ) * k ν) ^ 2 =
        ∑ μ : Fin 4, ∑ ν : Fin 4,
          ((Vibe.Base.D4.root24 r μ : ℝ) * (Vibe.Base.D4.root24 r ν : ℝ)) * (k μ * k ν) := by
    intro r
    rw [sq, Finset.sum_mul]
    refine Finset.sum_congr rfl fun μ _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun ν _ => by ring
  simp_rw [hExp]
  rw [Finset.sum_comm]
  have hSwap :
      (∑ μ : Fin 4, ∑ r : Fin 24, ∑ ν : Fin 4,
        ((Vibe.Base.D4.root24 r μ : ℝ) * (Vibe.Base.D4.root24 r ν : ℝ)) * (k μ * k ν)) =
      ∑ μ : Fin 4, ∑ ν : Fin 4,
        (∑ r : Fin 24, (Vibe.Base.D4.root24 r μ : ℝ) * (Vibe.Base.D4.root24 r ν : ℝ)) * (k μ * k ν) := by
    refine Finset.sum_congr rfl fun μ _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun ν _ => by rw [Finset.sum_mul]
  rw [hSwap]
  have hMom2 : ∀ μ ν : Fin 4,
      (∑ r : Fin 24, (Vibe.Base.D4.root24 r μ : ℝ) * (Vibe.Base.D4.root24 r ν : ℝ)) =
        12 * (if μ = ν then (1 : ℝ) else 0) := by
    intro μ ν
    have hz := congrArg (Int.cast : ℤ → ℝ) (Vibe.Base.D4.root24_moment2 μ ν)
    simp only [Int.cast_sum, Int.cast_mul, Int.cast_ofNat, Vibe.Base.D4.deltaZ_cast,
      Vibe.Base.D4.deltaR] at hz
    exact hz
  simp_rw [hMom2]
  have hDiag : ∀ μ : Fin 4,
      (∑ ν : Fin 4, (12 * (if μ = ν then (1 : ℝ) else 0)) * (k μ * k ν)) = 12 * k μ ^ 2 := by
    intro μ
    have hFac :
        (∑ ν : Fin 4, (12 * (if μ = ν then (1 : ℝ) else 0)) * (k μ * k ν)) =
          (12 * k μ) * ∑ ν : Fin 4, (if μ = ν then (1 : ℝ) else 0) * k ν := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun ν _ => by ring
    rw [hFac, cuq_sum_delta_mul]
    ring
  simp_rw [hDiag, ← Finset.mul_sum]

private theorem cuq_d4_linear_dirac_isotropy (k : Fin 4 → ℝ) (μ : Fin 4) :
    (∑ r : Fin 24, (Vibe.Base.D4.root24 r μ : ℝ) *
      (∑ ν : Fin 4, (Vibe.Base.D4.root24 r ν : ℝ) * k ν)) = 12 * k μ := by
  have hExp : ∀ r : Fin 24,
      (Vibe.Base.D4.root24 r μ : ℝ) * (∑ ν : Fin 4, (Vibe.Base.D4.root24 r ν : ℝ) * k ν) =
        ∑ ν : Fin 4, ((Vibe.Base.D4.root24 r μ : ℝ) * (Vibe.Base.D4.root24 r ν : ℝ)) * k ν := by
    intro r
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun ν _ => by ring
  simp_rw [hExp]
  rw [Finset.sum_comm]
  have hPull :
      (∑ ν : Fin 4, ∑ r : Fin 24,
        ((Vibe.Base.D4.root24 r μ : ℝ) * (Vibe.Base.D4.root24 r ν : ℝ)) * k ν) =
      ∑ ν : Fin 4,
        (∑ r : Fin 24, (Vibe.Base.D4.root24 r μ : ℝ) * (Vibe.Base.D4.root24 r ν : ℝ)) * k ν := by
    refine Finset.sum_congr rfl fun ν _ => by rw [Finset.sum_mul]
  rw [hPull]
  have hMom2 : ∀ ν : Fin 4,
      (∑ r : Fin 24, (Vibe.Base.D4.root24 r μ : ℝ) * (Vibe.Base.D4.root24 r ν : ℝ)) =
        12 * (if μ = ν then (1 : ℝ) else 0) := by
    intro ν
    have hz := congrArg (Int.cast : ℤ → ℝ) (Vibe.Base.D4.root24_moment2 μ ν)
    simp only [Int.cast_sum, Int.cast_mul, Int.cast_ofNat, Vibe.Base.D4.deltaZ_cast,
      Vibe.Base.D4.deltaR] at hz
    exact hz
  simp_rw [hMom2]
  have hFac :
      (∑ ν : Fin 4, (12 * (if μ = ν then (1 : ℝ) else 0)) * k ν) =
        12 * ∑ ν : Fin 4, (if μ = ν then (1 : ℝ) else 0) * k ν := by
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun ν _ => by ring
  rw [hFac, cuq_sum_delta_mul]

/-- Headline Theorem 5 (`D_4` IR Speed Equality `c_f = c_b = 1`, Sakharov `11/12` Threshold, and
    `W(F_4)` vs Single Fixed-Clock Foliation Lorentz Dichotomy):
    1. Exact boson-fermion `D_4` infrared speed matching (`c_f = c_b = 1`, closing the `46x` bare
       speed gap): `(1/12) sum_r (r . k)^2 = |k|^2`, `(1/12) sum_r r_mu (r . k) = k_mu`, and exact
       `O(a^2)` cubic `SO(4)` isotropy `(1/12) sum_r r_mu (r . k)^3 = k_mu |k|^2`.
    2. Exact `SM + 3 nu_R` Sakharov induced-gravity positivity criterion `4 + 48 r - 48 > 0 <->
       r > 11 / 12` bridged to `Vibe.PlanckLengthMeshRatio`.
    3. Sharp Lorentz foliation dichotomy bridged to `Vibe.CanonicalUVRule`: full 4D `W(F_4)` forces
       every invariant symmetric traceless 2-tensor to vanish (`T = 0`, `k_CP = 0`), whereas a
       single fixed-clock discrete-time foliation preserving `O_h = Stab_{W(F_4)}(e_0)` leaves the
       nonzero traceless Collins-Perez tensor `uvCPTensor = diag(3, -1, -1, -1)` strictly invariant. -/
theorem thm_cuq_speed_gap_closure_and_lorentz_foliation_dichotomy :
    (∀ k : Fin 4 → ℝ,
       (1 / 12 : ℝ) * (∑ r : Fin 24, (∑ ν : Fin 4, (Vibe.Base.D4.root24 r ν : ℝ) * k ν) ^ 2) =
         ∑ μ : Fin 4, k μ ^ 2 ∧
       ∀ μ : Fin 4,
         (1 / 12 : ℝ) * (∑ r : Fin 24, (Vibe.Base.D4.root24 r μ : ℝ) *
           (∑ ν : Fin 4, (Vibe.Base.D4.root24 r ν : ℝ) * k ν)) = k μ ∧
         (1 / 12 : ℝ) * (∑ r : Fin 24, (Vibe.Base.D4.root24 r μ : ℝ) *
           (∑ ν : Fin 4, (Vibe.Base.D4.root24 r ν : ℝ) * k ν) ^ 3) =
           k μ * ∑ ν : Fin 4, k ν ^ 2) ∧
    (∀ r : ℝ, 0 < 4 + 48 * r - 48 ↔ 11 / 12 < r) ∧
    ((∀ T : Matrix (Fin 4) (Fin 4) ℚ, Tᵀ = T → T.trace = 0 →
        (∀ g : UVWF4Elem, uvWF4Det g = 1 → uvWF4MatQ g * T * (uvWF4MatQ g)ᵀ = T) → T = 0) ∧
     (uvCPTensorᵀ = uvCPTensor ∧ uvCPTensor.trace = 0 ∧ uvCPTensor ≠ 0 ∧
      ∀ (p : Fin 6) (s : Fin 8), uvOhMat p s * uvCPTensor * (uvOhMat p s)ᵀ = uvCPTensor)) := by
  refine ⟨?_, fun r => (PlanckLengthMeshRatio.thm_plm_fermion_ratio_positivity_criterion.2.1 r).1,
    ⟨thm_u3_euclidean_wf4_kills_dim4_lv_tensor.2.2.1,
     ⟨thm_u3_discrete_beat_foliation_allows_dim4_cp_tensor.2.1.1,
      thm_u3_discrete_beat_foliation_allows_dim4_cp_tensor.2.1.2.1,
      thm_u3_discrete_beat_foliation_allows_dim4_cp_tensor.2.1.2.2.1,
      thm_u3_discrete_beat_foliation_allows_dim4_cp_tensor.2.1.2.2.2.2⟩⟩⟩
  intro k
  refine ⟨?_, fun μ => ⟨?_, ?_⟩⟩
  · rw [cuq_d4_quad_isotropy k]; ring
  · rw [cuq_d4_linear_dirac_isotropy k μ]; ring
  · rw [ChiralWalkAndCurvedHorizon.thm_cw_d4_chiral_isotropy_and_gw_unitary_circle.1 k μ]; ring

/-! ## Section 6: Exact CHSH & Eberhard Bell Arrival-Loss / Visibility Dichotomy -/

/-- Exact bipartite arrival-loss CHSH value `S_ZX(eta, V) = sqrt(2) (1 + V) eta^2 + 2 (1 - eta)^2`. -/
noncomputable def cuqChshZX (η V : ℝ) : ℝ :=
  Real.sqrt 2 * (1 + V) * η ^ 2 + 2 * (1 - η) ^ 2

/-- Exact bipartite arrival-loss CHSH value `S_XY(eta, V) = 2 sqrt(2) V eta^2 + 2 (1 - eta)^2`. -/
noncomputable def cuqChshXY (η V : ℝ) : ℝ :=
  2 * Real.sqrt 2 * V * η ^ 2 + 2 * (1 - η) ^ 2

/-- Exact Eberhard Bell functional `J(eta, V, r)` for arrival efficiency `eta`, visibility `V`,
    and state tilt `r > 0`. -/
noncomputable def cuqEberhardJ (η V r : ℝ) : ℝ :=
  (r ^ 2 * η / ((1 + r ^ 2) * (1 + r))) *
    (η * (3 + r) - 2 * (1 + r) - 2 * η * (1 - V) / (1 + r))

private theorem cuq_bell_failure_le_two_thirds (η V : ℝ)
    (hηPos : 0 < η) (hηLe : η ≤ 2 / 3) (hV0 : 0 ≤ V) (hV1 : V ≤ 1) :
    cuqChshZX η V < 2 ∧ cuqChshXY η V < 2 ∧ ∀ r : ℝ, 0 < r → cuqEberhardJ η V r < 0 := by
  have hSqrt2Lt : Real.sqrt 2 < (14143 / 10000 : ℝ) :=
    Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)
  have hη2Pos : 0 < η ^ 2 := sq_pos_of_pos hηPos
  refine ⟨?_, ?_, ?_⟩
  · unfold cuqChshZX
    have hSV : Real.sqrt 2 * (1 + V) ≤ 2 * (14143 / 10000 : ℝ) := by
      nlinarith [Real.sqrt_nonneg 2]
    have h1 : Real.sqrt 2 * (1 + V) * η ^ 2 ≤ 2 * (14143 / 10000 : ℝ) * η ^ 2 :=
      mul_le_mul_of_nonneg_right hSV (le_of_lt hη2Pos)
    have h2 : 2 * (14143 / 10000 : ℝ) * η ^ 2 + 2 * (1 - η) ^ 2 - 2 =
        2 * η * ((24143 / 10000 : ℝ) * η - 2) := by ring
    nlinarith
  · unfold cuqChshXY
    have hSV : 2 * Real.sqrt 2 * V ≤ 2 * (14143 / 10000 : ℝ) := by
      nlinarith [Real.sqrt_nonneg 2]
    have h1 : 2 * Real.sqrt 2 * V * η ^ 2 ≤ 2 * (14143 / 10000 : ℝ) * η ^ 2 :=
      mul_le_mul_of_nonneg_right hSV (le_of_lt hη2Pos)
    have h2 : 2 * (14143 / 10000 : ℝ) * η ^ 2 + 2 * (1 - η) ^ 2 - 2 =
        2 * η * ((24143 / 10000 : ℝ) * η - 2) := by ring
    nlinarith
  · intro r hr
    unfold cuqEberhardJ
    have hPrePos : 0 < r ^ 2 * η / ((1 + r ^ 2) * (1 + r)) := by positivity
    have hDephNn : 0 ≤ 2 * η * (1 - V) / (1 + r) := by
      have h1mV : 0 ≤ 1 - V := by linarith
      positivity
    have hLin : η * (3 + r) - 2 * (1 + r) = (3 * η - 2) - r * (2 - η) := by ring
    have hNeg : η * (3 + r) - 2 * (1 + r) - 2 * η * (1 - V) / (1 + r) < 0 := by nlinarith
    exact mul_neg_of_pos_of_neg hPrePos hNeg

/-- Headline Theorem 6 (Exact CHSH & Eberhard Bell Arrival-Loss / Visibility Dichotomy):
    1. Positive Bell clearance (`S_ZX > 2`, `S_XY > 2`, `J(eta, V, 1/4) > 0`) for ALL
       `eta in (85/100, 1]` and `V in [98/100, 1]`, and full Eberhard clearance (`exists r > 0,
       J(eta, 1, r) > 0`) across the entire `eta in (2/3, 1]` window.
    2. Strict Bell failure (`S_ZX < 2`, `S_XY < 2`, `forall r > 0, J < 0`) across EVERY isotropic
       0-link dilution regime (`eta <= 2/3`, in particular 12-line `eta = 1/12` and 24-port
       `eta = 1/24`), AND under dynamical spin-gauge decoherence (`V <= 3/10`). -/
theorem thm_cuq_bell_chsh_and_eberhard_threshold_dichotomy :
    (∀ η V : ℝ, 85 / 100 < η → η ≤ 1 → 98 / 100 ≤ V → V ≤ 1 →
       2 < cuqChshZX η V ∧ 2 < cuqChshXY η V ∧ 0 < cuqEberhardJ η V (1 / 4)) ∧
    (∀ η : ℝ, 2 / 3 < η → η ≤ 1 → ∃ r : ℝ, 0 < r ∧ 0 < cuqEberhardJ η 1 r) ∧
    (∀ η V : ℝ, 0 < η → η ≤ 2 / 3 → 0 ≤ V → V ≤ 1 →
       cuqChshZX η V < 2 ∧ cuqChshXY η V < 2 ∧ ∀ r : ℝ, 0 < r → cuqEberhardJ η V r < 0) ∧
    (∀ η V : ℝ, 0 < η → η ≤ 1 → 0 ≤ V → V ≤ 3 / 10 →
       cuqChshZX η V < 2 ∧ cuqChshXY η V < 2 ∧ ∀ r : ℝ, 0 < r → cuqEberhardJ η V r < 0) := by
  have hSqrt2Gt : (14142 / 10000 : ℝ) < Real.sqrt 2 :=
    Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt (by norm_num) (by norm_num)
  have hSqrt2Lt : Real.sqrt 2 < (14143 / 10000 : ℝ) :=
    Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)
  refine ⟨?_, ?_, cuq_bell_failure_le_two_thirds, ?_⟩
  · intro η V hηLo hηHi hVLo hVHi
    have hηPos : 0 < η := by linarith
    have hη2Pos : 0 < η ^ 2 := sq_pos_of_pos hηPos
    have hXY : 2 < cuqChshXY η V := by
      unfold cuqChshXY
      have hCoeff : (2771832 / 1000000 : ℝ) < 2 * Real.sqrt 2 * V := by nlinarith
      have hMul := mul_lt_mul_of_pos_right hCoeff hη2Pos
      have hQuad : 2 < (2771832 / 1000000 : ℝ) * η ^ 2 + 2 * (1 - η) ^ 2 := by
        have hFac : (2771832 / 1000000 : ℝ) * η ^ 2 + 2 * (1 - η) ^ 2 - 2 =
            η * ((4771832 / 1000000 : ℝ) * η - 4) := by ring
        nlinarith
      linarith
    have hZX : 2 < cuqChshZX η V := by
      unfold cuqChshZX
      have h1mV : 0 ≤ 1 - V := by linarith
      have hDiff : 0 ≤ Real.sqrt 2 * (1 - V) * η ^ 2 := by positivity
      have hId :
          (Real.sqrt 2 * (1 + V) * η ^ 2 + 2 * (1 - η) ^ 2) - cuqChshXY η V =
            Real.sqrt 2 * (1 - V) * η ^ 2 := by
        unfold cuqChshXY; ring
      linarith
    have hEb : 0 < cuqEberhardJ η V (1 / 4) := by
      unfold cuqEberhardJ
      have hPrePos : 0 < (1 / 4 : ℝ) ^ 2 * η / ((1 + (1 / 4 : ℝ) ^ 2) * (1 + 1 / 4)) := by
        positivity
      have hIn : 0 < η * (3 + 1 / 4) - 2 * (1 + 1 / 4) - 2 * η * (1 - V) / (1 + 1 / 4) := by
        have hEq : η * (3 + 1 / 4) - 2 * (1 + 1 / 4) - 2 * η * (1 - V) / (1 + 1 / 4) =
            (13 / 4 : ℝ) * η - 5 / 2 - (8 / 5 : ℝ) * η * (1 - V) := by ring
        rw [hEq]
        nlinarith
      exact mul_pos hPrePos hIn
    exact ⟨hZX, hXY, hEb⟩
  · intro η hηLo hηHi
    have hNum : 0 < 3 * η - 2 := by linarith
    have hDen : 0 < 2 * (2 - η) := by linarith
    refine ⟨(3 * η - 2) / (2 * (2 - η)), div_pos hNum hDen, ?_⟩
    set r := (3 * η - 2) / (2 * (2 - η))
    have hrPos : 0 < r := div_pos hNum hDen
    have hηPos : 0 < η := by linarith
    unfold cuqEberhardJ
    have hPrePos : 0 < r ^ 2 * η / ((1 + r ^ 2) * (1 + r)) := by positivity
    have hRmul : r * (2 - η) = (3 * η - 2) / 2 := by
      dsimp only [r]
      have h2mNe : (2 - η : ℝ) ≠ 0 := by linarith
      field_simp [h2mNe]
    have hIn : η * (3 + r) - 2 * (1 + r) - 2 * η * (1 - 1) / (1 + r) = (3 * η - 2) / 2 := by
      have h0 : 2 * η * (1 - 1 : ℝ) / (1 + r) = 0 := by ring
      rw [h0]
      linarith
    rw [hIn]
    exact mul_pos hPrePos (by linarith)
  · intro η V hηPos hηLe1 hV0 hV3
    have hη2Pos : 0 < η ^ 2 := sq_pos_of_pos hηPos
    refine ⟨?_, ?_, ?_⟩
    · unfold cuqChshZX
      have hSV : Real.sqrt 2 * (1 + V) ≤ (14143 / 10000 : ℝ) * (13 / 10) := by
        nlinarith [Real.sqrt_nonneg 2]
      have h1 : Real.sqrt 2 * (1 + V) * η ^ 2 ≤ (14143 / 10000 : ℝ) * (13 / 10) * η ^ 2 :=
        mul_le_mul_of_nonneg_right hSV (le_of_lt hη2Pos)
      have h2 : (14143 / 10000 : ℝ) * (13 / 10) * η ^ 2 + 2 * (1 - η) ^ 2 - 2 =
          η * ((383859 / 100000 : ℝ) * η - 4) := by ring
      nlinarith
    · unfold cuqChshXY
      have hSV : 2 * Real.sqrt 2 * V ≤ 2 * (14143 / 10000 : ℝ) * (3 / 10) := by
        nlinarith [Real.sqrt_nonneg 2]
      have h1 : 2 * Real.sqrt 2 * V * η ^ 2 ≤ 2 * (14143 / 10000 : ℝ) * (3 / 10) * η ^ 2 :=
        mul_le_mul_of_nonneg_right hSV (le_of_lt hη2Pos)
      have h2 : 2 * (14143 / 10000 : ℝ) * (3 / 10) * η ^ 2 + 2 * (1 - η) ^ 2 - 2 =
          η * ((284858 / 100000 : ℝ) * η - 4) := by ring
      nlinarith
    · intro r hr
      unfold cuqEberhardJ
      have hPrePos : 0 < r ^ 2 * η / ((1 + r ^ 2) * (1 + r)) := by positivity
      have h1rPos : 0 < 1 + r := by linarith
      have hNumNeg : (η * (3 + r) - 2 * (1 + r)) * (1 + r) - 2 * η * (1 - V) < 0 := by
        have h1mV : (7 / 10 : ℝ) ≤ 1 - V := by linarith
        have hQuad : (η * (3 + r) - 2 * (1 + r)) * (1 + r) - 2 * η * (7 / 10) =
            η * (8 / 5 + 4 * r + r ^ 2) - (2 + 4 * r + 2 * r ^ 2) := by ring
        have hPosPoly : 0 < (8 / 5 : ℝ) + 4 * r + r ^ 2 := by positivity
        nlinarith
      have hInNeg : η * (3 + r) - 2 * (1 + r) - 2 * η * (1 - V) / (1 + r) < 0 := by
        have hDiv : η * (3 + r) - 2 * (1 + r) - 2 * η * (1 - V) / (1 + r) =
            ((η * (3 + r) - 2 * (1 + r)) * (1 + r) - 2 * η * (1 - V)) / (1 + r) := by
          field_simp [ne_of_gt h1rPos]
        rw [hDiv]
        exact div_neg_of_neg_of_pos hNumNeg h1rPos
      exact mul_neg_of_pos_of_neg hPrePos hInNeg

end CanonicalUnifiedQCA
end Vibe

end
