module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Vibe.Algebra
public import Vibe.Base.RealAnalysis
public import Vibe.CuspGrowth
public import Vibe.Fock.Ring

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Dynamical Entanglement, ER = EPR Bulk Chords, and Exact Cyclotomic Bell Transport

Scope: Universal partial-trace no-signaling invariance over arbitrary commutative star-rings (covering both complex numbers and exact Z[zeta_9][1/6]), exact deterministic CHSH and qutrit CGLMP_3 local hidden variable bounds contrasted against quantum Tsirelson clearance and the 1/12 and 1/24 bare-U isotropic dilution wall, exact zero-float Z[zeta_9][1/6] qutrit teleportation (all 9 Bell outcomes plus uncorrected I_3/3 zero-transfer proof), 81-dimensional qutrit entanglement swapping and unitary delayed-choice order commutation, exact 4-qutrit AME(4, 3) maximal bipartite entanglement across all three balanced 2-vs-2 cuts paired with universal Acin-canonical CKW 3-qubit tangle monogamy, and exact O^+(4,1; Z) horosphere parabolic orbits bridged to Vibe.CuspGrowth proving O(log R) bulk-chord dominance over O(R) husk paths.
Does not prove: Adoption of a link-bearing confining waveguide channel U_* as bare-U base dynamics, continuous-time relativistic quantum field theory entanglement entropy, or multi-particle 3D/4D loophole-free Bell transport inside unmodified 0-link bare U.

Lean `4.35.0` + Mathlib `v4.35.0` formalization containing five unconditional headline theorems:

1. `Vibe.DynamicalEntanglementAndEREPR.thm_deer_partial_trace_no_signaling_exact`
2. `Vibe.DynamicalEntanglementAndEREPR.thm_deer_chsh_lhv_bound_vs_tsirelson_and_dilution_wall`
3. `Vibe.DynamicalEntanglementAndEREPR.thm_deer_exact_cyclotomic_qutrit_teleportation_and_swap`
4. `Vibe.DynamicalEntanglementAndEREPR.thm_deer_ame43_maximal_bipartite_entanglement_and_monogamy`
5. `Vibe.DynamicalEntanglementAndEREPR.thm_deer_hyperbolic_bulk_chord_log_vs_husk_linear`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace DynamicalEntanglementAndEREPR

open scoped Matrix

/-! ## Section 1: Universal Partial-Trace No-Signaling over Arbitrary Commutative Star-Rings -/

/-- Reduced density matrix on Bob's register `Fin dB` obtained by tracing out Alice's register
    `Fin dA` from any bipartite operator `ρ` over an arbitrary commutative star-ring `R`. -/
def partialTraceA {R : Type} [CommRing R] {dA dB : Nat}
    (ρ : Matrix (Fin dA × Fin dB) (Fin dA × Fin dB) R) : Matrix (Fin dB) (Fin dB) R :=
  fun b₁ b₂ => ∑ a : Fin dA, ρ (a, b₁) (a, b₂)

/-- Local conjugation `(U_A ⊗ I_B) ρ (U_A† ⊗ I_B)` acting exclusively on Alice's register. -/
def applyLocalA {R : Type} [CommRing R] [StarRing R] {dA dB : Nat}
    (U : Matrix (Fin dA) (Fin dA) R)
    (ρ : Matrix (Fin dA × Fin dB) (Fin dA × Fin dB) R) :
    Matrix (Fin dA × Fin dB) (Fin dA × Fin dB) R :=
  fun p q =>
    ∑ a₁ : Fin dA, ∑ a₂ : Fin dA, U p.1 a₁ * ρ (a₁, p.2) (a₂, q.2) * star (U q.1 a₂)

private theorem deer_sum_ite_eq {R : Type} [CommRing R] {n : Nat}
    (i : Fin n) (f : Fin n → R) :
    (∑ j : Fin n, (if j = i then (1 : R) else 0) * f j) = f i := by
  rw [Finset.sum_eq_single i]
  · simp
  · intro j _ hji
    simp [hji]
  · intro hi
    exact absurd (Finset.mem_univ i) hi

/-- Headline Theorem 1 (Universal Exact Partial-Trace No-Signaling):
    For ANY commutative star-ring `R` (instantiated explicitly for both arbitrary `R` and exact
    `NinthLoc6 = ℤ[ζ_9][1/6]`), ANY finite dimensions `dA, dB`, ANY bipartite state `ρ`, and
    ANY local unitary `U_A` on Alice's space (`U_Aᴴ * U_A = 1`), Bob's reduced density matrix
    `Tr_A((U_A ⊗ I) ρ (U_A† ⊗ I))` equals `Tr_A(ρ)` identically, ruling out FTL signaling. -/
theorem thm_deer_partial_trace_no_signaling_exact :
    (∀ {R : Type} [CommRing R] [StarRing R] {dA dB : Nat}
       (U : Matrix (Fin dA) (Fin dA) R)
       (ρ : Matrix (Fin dA × Fin dB) (Fin dA × Fin dB) R),
       Uᴴ * U = 1 →
       partialTraceA (applyLocalA U ρ) = partialTraceA ρ) ∧
    (∀ (U : Matrix (Fin 3) (Fin 3) NinthLoc6)
       (ρ : Matrix (Fin 3 × Fin 3) (Fin 3 × Fin 3) NinthLoc6),
       Uᴴ * U = 1 →
       partialTraceA (applyLocalA U ρ) = partialTraceA ρ) := by
  have hGen :
      ∀ {R : Type} [CommRing R] [StarRing R] {dA dB : Nat}
        (U : Matrix (Fin dA) (Fin dA) R)
        (ρ : Matrix (Fin dA × Fin dB) (Fin dA × Fin dB) R),
        Uᴴ * U = 1 →
        partialTraceA (applyLocalA U ρ) = partialTraceA ρ := by
    intro R _ _ dA dB U ρ hUnit
    ext b₁ b₂
    unfold partialTraceA applyLocalA
    dsimp only
    calc
      (∑ a : Fin dA, ∑ a₁ : Fin dA, ∑ a₂ : Fin dA, U a a₁ * ρ (a₁, b₁) (a₂, b₂) * star (U a a₂))
          = ∑ a₁ : Fin dA, ∑ a : Fin dA, ∑ a₂ : Fin dA,
              U a a₁ * ρ (a₁, b₁) (a₂, b₂) * star (U a a₂) := Finset.sum_comm
      _ = ∑ a₁ : Fin dA, ∑ a₂ : Fin dA, ∑ a : Fin dA,
              U a a₁ * ρ (a₁, b₁) (a₂, b₂) * star (U a a₂) := by
            refine Finset.sum_congr rfl fun a₁ _ => Finset.sum_comm
      _ = ∑ a₁ : Fin dA, ∑ a₂ : Fin dA,
              (∑ a : Fin dA, star (U a a₂) * U a a₁) * ρ (a₁, b₁) (a₂, b₂) := by
            refine Finset.sum_congr rfl fun a₁ _ => Finset.sum_congr rfl fun a₂ _ => ?_
            rw [Finset.sum_mul]
            refine Finset.sum_congr rfl fun a _ => by ring
      _ = ∑ a₁ : Fin dA, ∑ a₂ : Fin dA,
              (if a₂ = a₁ then (1 : R) else 0) * ρ (a₁, b₁) (a₂, b₂) := by
            refine Finset.sum_congr rfl fun a₁ _ => Finset.sum_congr rfl fun a₂ _ => ?_
            have hEntry : (Uᴴ * U) a₂ a₁ = (1 : Matrix (Fin dA) (Fin dA) R) a₂ a₁ :=
              congrFun (congrFun hUnit a₂) a₁
            have hLhs : (Uᴴ * U) a₂ a₁ = ∑ a : Fin dA, star (U a a₂) * U a a₁ := by
              simp [Matrix.mul_apply, Matrix.conjTranspose_apply]
            have hRhs : (1 : Matrix (Fin dA) (Fin dA) R) a₂ a₁ = if a₂ = a₁ then 1 else 0 := by
              simp [Matrix.one_apply]
            rw [← hLhs, hEntry, hRhs]
      _ = ∑ a₁ : Fin dA, ρ (a₁, b₁) (a₁, b₂) := by
            refine Finset.sum_congr rfl fun a₁ _ => deer_sum_ite_eq a₁ (fun a₂ => ρ (a₁, b₁) (a₂, b₂))
  exact ⟨@hGen, fun U ρ hUnit => hGen U ρ hUnit⟩

/-! ## Section 2: CHSH & CGLMP_3 LHV Ceilings vs Quantum Tsirelson Clearance & 1/24 Dilution Wall -/

/-- Deterministic local hidden variable score for the 3-outcome CGLMP_3 Bell functional. -/
def cglmp3DetScore (a1 a2 b1 b2 : Fin 3) : Int :=
  let scoreTerm : Fin 3 → Int := fun x =>
    if x = ⟨0, by decide⟩ then 1 else if x = ⟨1, by decide⟩ then -1 else 0
  scoreTerm (a1 - b1) + scoreTerm (b1 - a2) + scoreTerm (a2 - b2 + ⟨1, by decide⟩) +
    scoreTerm (b2 - a1)

/-- Bipartite arrival-loss CHSH value `S(eta, V) = 2 sqrt(2) V eta^2 + 2 (1 - eta)^2`. -/
noncomputable def deerChsh (η V : ℝ) : ℝ :=
  2 * Real.sqrt 2 * V * η ^ 2 + 2 * (1 - η) ^ 2

/-- Exact closed-form quantum Eberhard Bell functional `J(eta, V, r)` for the tilted dephased state
    `rho_r(V) = (1 / (1 + r^2)) (|00><00| + r^2 |11><11| + V r (|00><11| + |11><00|))`
    at the exact quantum POVM angles `t_2 = atan(sqrt(r))` and `t_1 = -atan(r^(3/2))`. -/
noncomputable def deerEberhardJ (η V r : ℝ) : ℝ :=
  (r ^ 2 * η / ((1 + r ^ 2) * (1 - r + r ^ 2) ^ 2)) *
    (η * (3 - 4 * r + 3 * r ^ 2) - 2 * (1 - r + r ^ 2) -
      2 * η * (1 - V) * (1 + r ^ 4) / (1 + r) ^ 2)

private theorem deer_lhv_chsh_bound (a0 a1 b0 b1 : Int)
    (ha0 : a0 = 1 ∨ a0 = -1) (ha1 : a1 = 1 ∨ a1 = -1)
    (hb0 : b0 = 1 ∨ b0 = -1) (hb1 : b1 = 1 ∨ b1 = -1) :
    -2 ≤ a0 * b0 + a0 * b1 + a1 * b0 - a1 * b1 ∧
      a0 * b0 + a0 * b1 + a1 * b0 - a1 * b1 ≤ 2 := by
  rcases ha0 with rfl | rfl <;> rcases ha1 with rfl | rfl <;>
    rcases hb0 with rfl | rfl <;> rcases hb1 with rfl | rfl <;> omega

private theorem deer_lhv_cglmp3_bound (a1 a2 b1 b2 : Fin 3) :
    cglmp3DetScore a1 a2 b1 b2 ≤ 2 := by
  revert a1 a2 b1 b2
  decide

/-- Headline Theorem 2 (LHV Ceilings vs Quantum Tsirelson Clearance & 1/12-1/24 Dilution Wall):
    1. Every deterministic CHSH local hidden variable strategy obeys `|S_LHV| ≤ 2`, and every
       deterministic qutrit CGLMP_3 strategy across all `3^4 = 81` assignments obeys `I_3 ≤ 2`.
    2. The optimal quantum Bell correlator achieves `S_Q = 2 sqrt(2)` with `S_Q^2 = 8 > 4`
       and `2 < S_Q`, and the exact quantum Eberhard POVM clears `J(7/10, 1, 1/10) > 0`
       immediately above the `eta > 2/3` Eberhard efficiency threshold.
    3. Bare-`U` 0-link isotropic dilution (`eta = 1/12` and `eta = 1/24`) strictly fails both
       CHSH (`S < 2`) and exact quantum Eberhard (`J < 0` for all `r > 0`), and dephasing
       (`V = 1/4`) also strictly fails for all `eta ∈ (0, 1]` and all `r > 0`.
    4. Guided confining waveguide transport (`eta ≥ 975/1000`, `V ≥ 99/100`) strictly clears
       `S > 2.65 > 2` and loophole-free exact quantum Eberhard `J(eta, V, 1/4) > 0`. -/
theorem thm_deer_chsh_lhv_bound_vs_tsirelson_and_dilution_wall :
    (∀ a0 a1 b0 b1 : Int,
       (a0 = 1 ∨ a0 = -1) → (a1 = 1 ∨ a1 = -1) → (b0 = 1 ∨ b0 = -1) → (b1 = 1 ∨ b1 = -1) →
       -2 ≤ a0 * b0 + a0 * b1 + a1 * b0 - a1 * b1 ∧
       a0 * b0 + a0 * b1 + a1 * b0 - a1 * b1 ≤ 2) ∧
    (∀ a1 a2 b1 b2 : Fin 3, cglmp3DetScore a1 a2 b1 b2 ≤ 2) ∧
    ((2 * Real.sqrt 2 : ℝ) ^ 2 = 8 ∧ (2 : ℝ) < 2 * Real.sqrt 2 ∧
      0 < deerEberhardJ (7 / 10) 1 (1 / 10)) ∧
    (deerChsh (1 / 12) 1 < 2 ∧ deerChsh (1 / 24) 1 < 2 ∧
      (∀ r : ℝ, 0 < r → deerEberhardJ (1 / 12) 1 r < 0 ∧ deerEberhardJ (1 / 24) 1 r < 0)) ∧
    (∀ η : ℝ, 0 < η → η ≤ 1 →
      deerChsh η (1 / 4) < 2 ∧ ∀ r : ℝ, 0 < r → deerEberhardJ η (1 / 4) r < 0) ∧
    (∀ η V : ℝ, 975 / 1000 ≤ η → η ≤ 1 → 99 / 100 ≤ V → V ≤ 1 →
      265 / 100 < deerChsh η V ∧ 0 < deerEberhardJ η V (1 / 4)) := by
  have hSqrt2Gt : (14142 / 10000 : ℝ) < Real.sqrt 2 :=
    Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt (by norm_num) (by norm_num)
  have hSqrt2Lt : Real.sqrt 2 < (14143 / 10000 : ℝ) :=
    Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)
  have hQuadPos : ∀ r : ℝ, 0 < 1 - r + r ^ 2 := by
    intro r
    nlinarith [sq_nonneg (r - 1 / 2)]
  refine ⟨deer_lhv_chsh_bound, deer_lhv_cglmp3_bound, ?_, ?_, ?_, ?_⟩
  · refine ⟨?_, ?_, ?_⟩
    · have hSq : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by norm_num)
      nlinarith
    · linarith
    · unfold deerEberhardJ
      norm_num
  · refine ⟨?_, ?_, ?_⟩
    · unfold deerChsh; nlinarith
    · unfold deerChsh; nlinarith
    · intro r hr
      have hu : 0 < 1 - r + r ^ 2 := hQuadPos r
      constructor
      · unfold deerEberhardJ
        have hPre : 0 < r ^ 2 * (1 / 12 : ℝ) / ((1 + r ^ 2) * (1 - r + r ^ 2) ^ 2) := by
          positivity
        have hNeg :
            (1 / 12 : ℝ) * (3 - 4 * r + 3 * r ^ 2) - 2 * (1 - r + r ^ 2) -
              2 * (1 / 12 : ℝ) * (1 - 1) * (1 + r ^ 4) / (1 + r) ^ 2 < 0 := by
          have h0 : 2 * (1 / 12 : ℝ) * (1 - 1 : ℝ) * (1 + r ^ 4) / (1 + r) ^ 2 = 0 := by ring
          rw [h0]
          nlinarith [sq_nonneg (r - 10 / 21)]
        exact mul_neg_of_pos_of_neg hPre hNeg
      · unfold deerEberhardJ
        have hPre : 0 < r ^ 2 * (1 / 24 : ℝ) / ((1 + r ^ 2) * (1 - r + r ^ 2) ^ 2) := by
          positivity
        have hNeg :
            (1 / 24 : ℝ) * (3 - 4 * r + 3 * r ^ 2) - 2 * (1 - r + r ^ 2) -
              2 * (1 / 24 : ℝ) * (1 - 1) * (1 + r ^ 4) / (1 + r) ^ 2 < 0 := by
          have h0 : 2 * (1 / 24 : ℝ) * (1 - 1 : ℝ) * (1 + r ^ 4) / (1 + r) ^ 2 = 0 := by ring
          rw [h0]
          nlinarith [sq_nonneg (r - 22 / 45)]
        exact mul_neg_of_pos_of_neg hPre hNeg
  · intro η hηPos hηLe1
    have hη2Pos : 0 < η ^ 2 := sq_pos_of_pos hηPos
    refine ⟨?_, ?_⟩
    · unfold deerChsh
      have hC : 2 * Real.sqrt 2 * (1 / 4 : ℝ) ≤ (14143 / 20000 : ℝ) := by linarith
      have h1 : 2 * Real.sqrt 2 * (1 / 4 : ℝ) * η ^ 2 ≤ (14143 / 20000 : ℝ) * η ^ 2 :=
        mul_le_mul_of_nonneg_right hC (le_of_lt hη2Pos)
      have h2 : (14143 / 20000 : ℝ) * η ^ 2 + 2 * (1 - η) ^ 2 - 2 =
          η * ((54143 / 20000 : ℝ) * η - 4) := by ring
      nlinarith
    · intro r hr
      unfold deerEberhardJ
      have hu : 0 < 1 - r + r ^ 2 := hQuadPos r
      have hPre : 0 < r ^ 2 * η / ((1 + r ^ 2) * (1 - r + r ^ 2) ^ 2) := by positivity
      have hDenPos : 0 < (1 + r) ^ 2 := by positivity
      have hCoeffLt :
          (3 - 4 * r + 3 * r ^ 2) - 2 * (1 - 1 / 4 : ℝ) * (1 + r ^ 4) / (1 + r) ^ 2 <
            2 * (1 - r + r ^ 2) := by
        rw [sub_lt_iff_lt_add, ← sub_lt_iff_lt_add']
        have hSub : (3 - 4 * r + 3 * r ^ 2) - 2 * (1 - r + r ^ 2) = (1 - r) ^ 2 := by ring
        rw [hSub, lt_div_iff₀ hDenPos]
        have hDiff : 2 * (1 - 1 / 4 : ℝ) * (1 + r ^ 4) - (1 - r) ^ 2 * (1 + r) ^ 2 =
            (1 + 4 * r ^ 2 + r ^ 4) / 2 := by ring
        have hPosD : 0 < (1 + 4 * r ^ 2 + r ^ 4) / 2 := by positivity
        linarith
      have hBrack :
          η * (3 - 4 * r + 3 * r ^ 2) - 2 * (1 - r + r ^ 2) -
            2 * η * (1 - 1 / 4 : ℝ) * (1 + r ^ 4) / (1 + r) ^ 2 =
          η * ((3 - 4 * r + 3 * r ^ 2) - 2 * (1 - 1 / 4 : ℝ) * (1 + r ^ 4) / (1 + r) ^ 2) -
            2 * (1 - r + r ^ 2) := by ring
      rw [hBrack]
      have hMul :
          η * ((3 - 4 * r + 3 * r ^ 2) - 2 * (1 - 1 / 4 : ℝ) * (1 + r ^ 4) / (1 + r) ^ 2) <
            η * (2 * (1 - r + r ^ 2)) :=
        mul_lt_mul_of_pos_left hCoeffLt hηPos
      have hEtaLe : η * (2 * (1 - r + r ^ 2)) ≤ 2 * (1 - r + r ^ 2) := by nlinarith
      exact mul_neg_of_pos_of_neg hPre (by linarith)
  · intro η V hηLo hηHi hVLo hVHi
    have hηPos : 0 < η := by linarith
    have hη2Pos : 0 < η ^ 2 := sq_pos_of_pos hηPos
    refine ⟨?_, ?_⟩
    · unfold deerChsh
      have hCoeff : (2800116 / 1000000 : ℝ) < 2 * Real.sqrt 2 * V := by nlinarith
      have h1 := mul_lt_mul_of_pos_right hCoeff hη2Pos
      have hQuad : (265 / 100 : ℝ) < (2800116 / 1000000 : ℝ) * η ^ 2 + 2 * (1 - η) ^ 2 := by
        nlinarith [sq_nonneg (η - 975 / 1000)]
      linarith
    · unfold deerEberhardJ
      have hPre :
          0 < (1 / 4 : ℝ) ^ 2 * η / ((1 + (1 / 4 : ℝ) ^ 2) * (1 - 1 / 4 + (1 / 4 : ℝ) ^ 2) ^ 2) := by
        positivity
      have hIn :
          0 < η * (3 - 4 * (1 / 4) + 3 * (1 / 4 : ℝ) ^ 2) - 2 * (1 - 1 / 4 + (1 / 4 : ℝ) ^ 2) -
            2 * η * (1 - V) * (1 + (1 / 4 : ℝ) ^ 4) / (1 + 1 / 4) ^ 2 := by
        have hEq :
            η * (3 - 4 * (1 / 4) + 3 * (1 / 4 : ℝ) ^ 2) - 2 * (1 - 1 / 4 + (1 / 4 : ℝ) ^ 2) -
              2 * η * (1 - V) * (1 + (1 / 4 : ℝ) ^ 4) / (1 + 1 / 4) ^ 2 =
            (35 / 16 : ℝ) * η - 13 / 8 - (257 / 200 : ℝ) * η * (1 - V) := by ring
        rw [hEq]
        nlinarith
      exact mul_pos hPre hIn

/-! ## Section 3: Exact `ℤ[ζ_9][1/6]` Qutrit Teleportation, Swapping & Delayed-Choice Commutation -/

/-- Exact `i / √3 = (1 + 2 ω) / 3 = (2 + 4 ω) / 6` inside `NinthLoc6 = ℤ[ζ_9][1/6]`. -/
def qutritAlpha : NinthLoc6 := NinthLoc6.mk ⟨2, 0, 0, 4, 0, 0⟩ 1

/-- Exact `1 / 9` inside `NinthLoc6 = ℤ[ζ_9][1/6]`. -/
def qutritInv9 : NinthLoc6 := NinthLoc6.inv3 * NinthLoc6.inv3

/-- Exact powers `ω^k` (`k : Fin 3`) inside `NinthLoc6 = ℤ[ζ_9][1/6]`. -/
def qutritOmegaPow (k : Fin 3) : NinthLoc6 :=
  match k.val with
  | 0 => NinthLoc6.one
  | 1 => NinthLoc6.omega
  | _ => NinthLoc6.ofNinth ⟨-1, 0, 0, -1, 0, 0⟩

/-- The `9` orthonormal qutrit Bell states `|Ψ_{m,n}⟩ = α ∑_j ω^{n j} |j, j + m mod 3⟩`
    strictly inside `ℤ[ζ_9][1/6]`. -/
def qutritBell (m n : Fin 3) (a b : Fin 3) : NinthLoc6 :=
  if b = a + m then qutritAlpha * qutritOmegaPow (n * a) else 0

/-- Exact qutrit Pauli-Weyl correction `Z_3^z X_3^x` acting on an arbitrary `ℤ[ζ_9][1/6]` qutrit. -/
def pauliWeylApply (zPow xPow : Fin 3) (v : Fin 3 → NinthLoc6) (c : Fin 3) : NinthLoc6 :=
  qutritOmegaPow (zPow * c) * v (c - xPow)

/-- Exact Bell-projected post-measurement state on Bob's register `C` during qutrit teleportation
    of arbitrary `ψ : Fin 3 → NinthLoc6` upon outcome `(m, n) ∈ Fin 3 × Fin 3`. -/
def teleportPostC (m n : Fin 3) (ψ : Fin 3 → NinthLoc6) (c : Fin 3) : NinthLoc6 :=
  ∑ a : Fin 3, ∑ b : Fin 3,
    star (qutritBell m n a b) * (ψ a * qutritBell 0 0 b c)

/-- Exact Bell-swapped conditional state on distant registers `(A, B)` upon junction `(C, D)`
    outcome `(m, n)` from initial product of local Bell pairs `|Ψ_{0,0}⟩_{AC} ⊗ |Ψ_{0,0}⟩_{DB}`. -/
def swapBranchAB (m n : Fin 3) (a b : Fin 3) : NinthLoc6 :=
  ∑ c : Fin 3, ∑ d : Fin 3,
    star (qutritBell m n c d) * (qutritBell 0 0 a c * qutritBell 0 0 d b)

/-- Local unitary action `(U_A ⊗ I_C ⊗ I_D ⊗ U_B)` on the `81`-dimensional 4-qutrit space. -/
def apply4QutritAB (UA UB : Matrix (Fin 3) (Fin 3) NinthLoc6)
    (Ψ : Fin 3 → Fin 3 → Fin 3 → Fin 3 → NinthLoc6)
    (a c d b : Fin 3) : NinthLoc6 :=
  ∑ a' : Fin 3, ∑ b' : Fin 3, UA a a' * UB b b' * Ψ a' c d b'

/-- Junction unitary action `(I_A ⊗ U_CD ⊗ I_B)` on the `81`-dimensional 4-qutrit space. -/
def apply4QutritCD (UCD : Matrix (Fin 3 × Fin 3) (Fin 3 × Fin 3) NinthLoc6)
    (Ψ : Fin 3 → Fin 3 → Fin 3 → Fin 3 → NinthLoc6)
    (a c d b : Fin 3) : NinthLoc6 :=
  ∑ c' : Fin 3, ∑ d' : Fin 3, UCD (c, d) (c', d') * Ψ a c' d' b

private theorem deer_alpha_star_mul_alpha : star qutritAlpha * qutritAlpha = NinthLoc6.inv3 :=
  Quot.sound (by decide)

private theorem deer_three_mul_inv3 : (3 : NinthLoc6) * NinthLoc6.inv3 = 1 :=
  Quot.sound (by decide)

private theorem deer_three_mul_inv9 : (3 : NinthLoc6) * qutritInv9 = NinthLoc6.inv3 :=
  Quot.sound (by decide)

private theorem deer_inv3_star : star NinthLoc6.inv3 = NinthLoc6.inv3 :=
  Quot.sound (by decide)

private theorem deer_omegaPow_mul (x y : Fin 3) :
    qutritOmegaPow x * qutritOmegaPow y = qutritOmegaPow (x + y) := by
  fin_cases x <;> fin_cases y <;> exact Quot.sound (by decide)

private theorem deer_omegaPow_star (x : Fin 3) :
    star (qutritOmegaPow x) = qutritOmegaPow (-x) := by
  fin_cases x <;> exact Quot.sound (by decide)

private theorem deer_ite_pos {α : Type} {p : Prop} [Decidable p] {a b : α} (h : p) :
    (if p then a else b) = a := by
  split
  · rfl
  · contradiction

private theorem deer_ite_neg {α : Type} {p : Prop} [Decidable p] {a b : α} (h : ¬ p) :
    (if p then a else b) = b := by
  split
  · contradiction
  · rfl

private theorem deer_omegaPow_sum (k : Fin 3) :
    (∑ j : Fin 3, qutritOmegaPow (k * j)) = if k = 0 then (3 : NinthLoc6) else 0 := by
  fin_cases k
  · simp only [Fin.sum_univ_three]
    exact Quot.sound (by decide)
  · simp only [Fin.sum_univ_three]
    have hne : (⟨1, by decide⟩ : Fin 3) ≠ 0 := by decide
    rw [deer_ite_neg hne]
    exact Quot.sound (by decide)
  · simp only [Fin.sum_univ_three]
    have hne : (⟨2, by decide⟩ : Fin 3) ≠ 0 := by decide
    rw [deer_ite_neg hne]
    exact Quot.sound (by decide)

private theorem deer_bell_orthonormal (m n m' n' : Fin 3) :
    (∑ a : Fin 3, ∑ b : Fin 3, star (qutritBell m n a b) * qutritBell m' n' a b) =
      if m = m' ∧ n = n' then 1 else 0 := by
  fin_cases m <;> fin_cases n <;> fin_cases m' <;> fin_cases n' <;>
    (simp only [Fin.sum_univ_three, qutritBell]; exact Quot.sound (by decide))

private theorem deer_fin3_add_zero (x : Fin 3) : x = x + 0 := by
  fin_cases x <;> decide

private theorem deer_fin3_sub_add (c m : Fin 3) : c = c - m + m := by
  fin_cases c <;> fin_cases m <;> decide

private theorem deer_fin3_eq_sub_of_add {a b m : Fin 3} (h : b = a + m) : a = b - m := by
  revert h; fin_cases a <;> fin_cases b <;> fin_cases m <;> decide

private theorem deer_fin3_neg_add_mul (r col m n : Fin 3) :
    -(n * (r - m)) + n * (col - m) = (col - r) * n := by
  fin_cases r <;> fin_cases col <;> fin_cases m <;> fin_cases n <;> decide

private theorem deer_fin3_neg_mul_left (n a : Fin 3) : -(n * a) = -n * a := by
  fin_cases n <;> fin_cases a <;> decide

private theorem deer_fin3_add_neg_zero (x : Fin 3) : x + -x = 0 := by
  fin_cases x <;> decide

private theorem deer_fin3_sub_self (x : Fin 3) : x - x = 0 := by
  fin_cases x <;> decide

private theorem deer_fin3_sub_ne_zero {r col : Fin 3} (h : r ≠ col) : col - r ≠ 0 := by
  revert h; fin_cases r <;> fin_cases col <;> decide

private theorem deer_teleportPostC_closed (m n : Fin 3) (ψ : Fin 3 → NinthLoc6) (c : Fin 3) :
    teleportPostC m n ψ c = NinthLoc6.inv3 * qutritOmegaPow (-(n * (c - m))) * ψ (c - m) := by
  unfold teleportPostC
  rw [Finset.sum_eq_single (c - m)]
  · rw [Finset.sum_eq_single c]
    · unfold qutritBell
      rw [deer_ite_pos (deer_fin3_sub_add c m), deer_ite_pos (deer_fin3_add_zero c)]
      have h0 : qutritOmegaPow (0 * c) = 1 := by fin_cases c <;> rfl
      rw [h0, mul_one, star_mul, deer_omegaPow_star]
      calc
        qutritOmegaPow (-(n * (c - m))) * star qutritAlpha * (ψ (c - m) * qutritAlpha)
            = (star qutritAlpha * qutritAlpha) * qutritOmegaPow (-(n * (c - m))) * ψ (c - m) := by ring
        _ = NinthLoc6.inv3 * qutritOmegaPow (-(n * (c - m))) * ψ (c - m) := by
              rw [deer_alpha_star_mul_alpha]
    · intro b _ hbc
      have hne : c ≠ b + 0 := by
        intro heq; apply hbc
        have hb : b + 0 = b := (deer_fin3_add_zero b).symm
        rw [hb] at heq; exact heq.symm
      unfold qutritBell
      rw [deer_ite_neg hne, mul_zero, mul_zero]
    · intro hc; exact absurd (Finset.mem_univ c) hc
  · intro a _ ha
    refine Finset.sum_eq_zero fun b _ => ?_
    by_cases hbc : b = c
    · subst hbc
      have hne : b ≠ a + m := fun heq => ha (deer_fin3_eq_sub_of_add heq)
      unfold qutritBell
      rw [deer_ite_neg hne, star_zero, zero_mul]
    · have hne : c ≠ b + 0 := by
        intro heq; apply hbc
        have hb : b + 0 = b := (deer_fin3_add_zero b).symm
        rw [hb] at heq; exact heq.symm
      unfold qutritBell
      rw [deer_ite_neg hne, mul_zero, mul_zero]
  · intro hcm; exact absurd (Finset.mem_univ (c - m)) hcm

private theorem deer_teleport_reconstruct (m n : Fin 3) (ψ : Fin 3 → NinthLoc6) (c : Fin 3) :
    (3 : NinthLoc6) * pauliWeylApply n (-m) (teleportPostC m n ψ) c = ψ c := by
  unfold pauliWeylApply
  rw [deer_teleportPostC_closed]
  have hSub : c - -m - m = c := by fin_cases c <;> fin_cases m <;> decide
  rw [hSub]
  have hCancel : qutritOmegaPow (n * c) * qutritOmegaPow (-(n * c)) = 1 := by
    rw [deer_omegaPow_mul, deer_fin3_add_neg_zero]; rfl
  calc
    (3 : NinthLoc6) * (qutritOmegaPow (n * c) * (NinthLoc6.inv3 * qutritOmegaPow (-(n * c)) * ψ c))
        = ((3 : NinthLoc6) * NinthLoc6.inv3) *
            (qutritOmegaPow (n * c) * qutritOmegaPow (-(n * c))) * ψ c := by ring
    _ = 1 * 1 * ψ c := by rw [deer_three_mul_inv3, hCancel]
    _ = ψ c := by ring

private theorem deer_sum_sub_perm (r : Fin 3) (f : Fin 3 → NinthLoc6) :
    (∑ m : Fin 3, f (r - m)) = ∑ j : Fin 3, f j := by
  fin_cases r
  · simp only [Fin.sum_univ_three]
    have h0 : (⟨0, by decide⟩ : Fin 3) - 0 = 0 := by decide
    have h1 : (⟨0, by decide⟩ : Fin 3) - 1 = 2 := by decide
    have h2 : (⟨0, by decide⟩ : Fin 3) - 2 = 1 := by decide
    rw [h0, h1, h2]; ring
  · simp only [Fin.sum_univ_three]
    have h0 : (⟨1, by decide⟩ : Fin 3) - 0 = 1 := by decide
    have h1 : (⟨1, by decide⟩ : Fin 3) - 1 = 0 := by decide
    have h2 : (⟨1, by decide⟩ : Fin 3) - 2 = 2 := by decide
    rw [h0, h1, h2]; ring
  · simp only [Fin.sum_univ_three]
    have h0 : (⟨2, by decide⟩ : Fin 3) - 0 = 2 := by decide
    have h1 : (⟨2, by decide⟩ : Fin 3) - 1 = 1 := by decide
    have h2 : (⟨2, by decide⟩ : Fin 3) - 2 = 0 := by decide
    rw [h0, h1, h2]; ring

private theorem deer_teleport_uncorrected_mixed (ψ : Fin 3 → NinthLoc6) (r col : Fin 3) :
    (∑ m : Fin 3, ∑ n : Fin 3, teleportPostC m n ψ r * star (teleportPostC m n ψ col)) =
      if r = col then NinthLoc6.inv3 * (∑ j : Fin 3, ψ j * star (ψ j)) else 0 := by
  simp_rw [deer_teleportPostC_closed]
  have hInner : ∀ m : Fin 3,
      (∑ n : Fin 3,
        (NinthLoc6.inv3 * qutritOmegaPow (-(n * (r - m))) * ψ (r - m)) *
        star (NinthLoc6.inv3 * qutritOmegaPow (-(n * (col - m))) * ψ (col - m))) =
      qutritInv9 * (ψ (r - m) * star (ψ (col - m))) *
        (∑ n : Fin 3, qutritOmegaPow ((col - r) * n)) := by
    intro m
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun n _ => ?_
    simp only [star_mul, deer_inv3_star, deer_omegaPow_star]
    have hNegNeg : -( -(n * (col - m))) = n * (col - m) := by
      fin_cases n <;> fin_cases col <;> fin_cases m <;> decide
    rw [hNegNeg]
    have hPow : qutritOmegaPow (-(n * (r - m))) * qutritOmegaPow (n * (col - m)) =
        qutritOmegaPow ((col - r) * n) := by
      rw [deer_omegaPow_mul, deer_fin3_neg_add_mul]
    unfold qutritInv9
    calc
      NinthLoc6.inv3 * qutritOmegaPow (-(n * (r - m))) * ψ (r - m) *
          (star (ψ (col - m)) * (qutritOmegaPow (n * (col - m)) * NinthLoc6.inv3))
          = (NinthLoc6.inv3 * NinthLoc6.inv3) * (ψ (r - m) * star (ψ (col - m))) *
              (qutritOmegaPow (-(n * (r - m))) * qutritOmegaPow (n * (col - m))) := by ring
      _ = (NinthLoc6.inv3 * NinthLoc6.inv3) * (ψ (r - m) * star (ψ (col - m))) *
            qutritOmegaPow ((col - r) * n) := by rw [hPow]
  simp_rw [hInner, deer_omegaPow_sum]
  by_cases hrc : r = col
  · subst hrc
    rw [deer_ite_pos (deer_fin3_sub_self r), deer_ite_pos rfl]
    have hFactor :
        (∑ m : Fin 3, qutritInv9 * (ψ (r - m) * star (ψ (r - m))) * (3 : NinthLoc6)) =
        ((3 : NinthLoc6) * qutritInv9) * ∑ m : Fin 3, ψ (r - m) * star (ψ (r - m)) := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun m _ => by ring
    rw [hFactor, deer_three_mul_inv9]
    congr 1
    exact deer_sum_sub_perm r (fun j => ψ j * star (ψ j))
  · rw [deer_ite_neg (deer_fin3_sub_ne_zero hrc), deer_ite_neg hrc]
    simp only [mul_zero, Finset.sum_const_zero]

private theorem deer_swap_branch_closed (m n a b : Fin 3) :
    (3 : NinthLoc6) * swapBranchAB m n a b = qutritBell m (-n) a b := by
  unfold swapBranchAB
  rw [Finset.sum_eq_single a]
  · rw [Finset.sum_eq_single b]
    · unfold qutritBell
      rw [deer_ite_pos (deer_fin3_add_zero a), deer_ite_pos (deer_fin3_add_zero b)]
      have h0a : qutritOmegaPow (0 * a) = 1 := by fin_cases a <;> rfl
      have h0b : qutritOmegaPow (0 * b) = 1 := by fin_cases b <;> rfl
      rw [h0a, h0b, mul_one]
      by_cases hba : b = a + m
      · rw [deer_ite_pos hba, deer_ite_pos hba, star_mul, deer_omegaPow_star, deer_fin3_neg_mul_left]
        calc
          (3 : NinthLoc6) * (qutritOmegaPow (-n * a) * star qutritAlpha * (qutritAlpha * qutritAlpha))
              = ((3 : NinthLoc6) * (star qutritAlpha * qutritAlpha)) *
                  (qutritAlpha * qutritOmegaPow (-n * a)) := by ring
          _ = ((3 : NinthLoc6) * NinthLoc6.inv3) * (qutritAlpha * qutritOmegaPow (-n * a)) := by
                rw [deer_alpha_star_mul_alpha]
          _ = 1 * (qutritAlpha * qutritOmegaPow (-n * a)) := by rw [deer_three_mul_inv3]
          _ = qutritAlpha * qutritOmegaPow (-n * a) := by ring
      · rw [deer_ite_neg hba, deer_ite_neg hba, star_zero, zero_mul, mul_zero]
    · intro d _ hdb
      have hne : b ≠ d + 0 := by
        intro heq; apply hdb
        have hd : d + 0 = d := (deer_fin3_add_zero d).symm
        rw [hd] at heq; exact heq.symm
      unfold qutritBell
      rw [deer_ite_neg hne, mul_zero, mul_zero]
    · intro hb; exact absurd (Finset.mem_univ b) hb
  · intro c _ hca
    refine Finset.sum_eq_zero fun d _ => ?_
    have hne : c ≠ a + 0 := by
      intro heq; apply hca
      have ha : a + 0 = a := (deer_fin3_add_zero a).symm
      rw [ha] at heq; exact heq
    unfold qutritBell
    rw [deer_ite_neg hne, zero_mul, mul_zero]
  · intro ha; exact absurd (Finset.mem_univ a) ha

private theorem deer_delayed_choice_commute
    (UA UB : Matrix (Fin 3) (Fin 3) NinthLoc6)
    (UCD : Matrix (Fin 3 × Fin 3) (Fin 3 × Fin 3) NinthLoc6)
    (Ψ : Fin 3 → Fin 3 → Fin 3 → Fin 3 → NinthLoc6)
    (a c d b : Fin 3) :
    apply4QutritCD UCD (apply4QutritAB UA UB Ψ) a c d b =
      apply4QutritAB UA UB (apply4QutritCD UCD Ψ) a c d b := by
  unfold apply4QutritCD apply4QutritAB
  calc
    (∑ c' : Fin 3, ∑ d' : Fin 3, UCD (c, d) (c', d') *
        ∑ a' : Fin 3, ∑ b' : Fin 3, UA a a' * UB b b' * Ψ a' c' d' b')
        = ∑ c' : Fin 3, ∑ d' : Fin 3, ∑ a' : Fin 3, ∑ b' : Fin 3,
            UCD (c, d) (c', d') * (UA a a' * UB b b' * Ψ a' c' d' b') := by
          refine Finset.sum_congr rfl fun c' _ => Finset.sum_congr rfl fun d' _ => ?_
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl fun a' _ => by rw [Finset.mul_sum]
    _ = ∑ c' : Fin 3, ∑ a' : Fin 3, ∑ d' : Fin 3, ∑ b' : Fin 3,
            UCD (c, d) (c', d') * (UA a a' * UB b b' * Ψ a' c' d' b') := by
          refine Finset.sum_congr rfl fun c' _ => Finset.sum_comm
    _ = ∑ a' : Fin 3, ∑ c' : Fin 3, ∑ d' : Fin 3, ∑ b' : Fin 3,
            UCD (c, d) (c', d') * (UA a a' * UB b b' * Ψ a' c' d' b') := Finset.sum_comm
    _ = ∑ a' : Fin 3, ∑ c' : Fin 3, ∑ b' : Fin 3, ∑ d' : Fin 3,
            UCD (c, d) (c', d') * (UA a a' * UB b b' * Ψ a' c' d' b') := by
          refine Finset.sum_congr rfl fun a' _ => Finset.sum_congr rfl fun c' _ => Finset.sum_comm
    _ = ∑ a' : Fin 3, ∑ b' : Fin 3, ∑ c' : Fin 3, ∑ d' : Fin 3,
            UCD (c, d) (c', d') * (UA a a' * UB b b' * Ψ a' c' d' b') := by
          refine Finset.sum_congr rfl fun a' _ => Finset.sum_comm
    _ = ∑ a' : Fin 3, ∑ b' : Fin 3, ∑ c' : Fin 3, ∑ d' : Fin 3,
            UA a a' * UB b b' * (UCD (c, d) (c', d') * Ψ a' c' d' b') := by
          refine Finset.sum_congr rfl fun a' _ => Finset.sum_congr rfl fun b' _ =>
            Finset.sum_congr rfl fun c' _ => Finset.sum_congr rfl fun d' _ => by ring
    _ = ∑ a' : Fin 3, ∑ b' : Fin 3, UA a a' * UB b b' *
            ∑ c' : Fin 3, ∑ d' : Fin 3, UCD (c, d) (c', d') * Ψ a' c' d' b' := by
          refine Finset.sum_congr rfl fun a' _ => Finset.sum_congr rfl fun b' _ => ?_
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl fun c' _ => by rw [Finset.mul_sum]

/-- Headline Theorem 3 (Exact `ℤ[ζ_9][1/6]` Qutrit Teleportation, Swapping & Delayed-Choice Commutation):
    1. All `9` qutrit Bell states `|Ψ_{m,n}⟩` form an exact orthonormal basis in `ℤ[ζ_9][1/6]`.
    2. For ANY arbitrary symbolic qutrit state `ψ : Fin 3 → NinthLoc6` and EVERY outcome
       `(m, n) ∈ Fin 3 × Fin 3`, Pauli-Weyl correction `Z_3^n X_3^{-m}` reconstructs `ψ` identically.
    3. Omitting classical `c = 1` feed-forward leaves Bob with `(1/3) ‖ψ‖^2 I_3` (zero FTL state transfer).
    4. Exact 81-dimensional qutrit entanglement swapping projects `(A, B)` onto maximally entangled
       `|Ψ_{m,-n}⟩_{AB}` on every branch `(m, n)`, AND local `(A, B)` analyzers commute identically
       with junction `(C, D)` swap unitaries (`U_CD U_AB Ψ = U_AB U_CD Ψ`), ruling out retro-causality. -/
theorem thm_deer_exact_cyclotomic_qutrit_teleportation_and_swap :
    (∀ m n m' n' : Fin 3,
       (∑ a : Fin 3, ∑ b : Fin 3, star (qutritBell m n a b) * qutritBell m' n' a b) =
         if m = m' ∧ n = n' then 1 else 0) ∧
    (∀ (m n : Fin 3) (ψ : Fin 3 → NinthLoc6) (c : Fin 3),
       (3 : NinthLoc6) * pauliWeylApply n (-m) (teleportPostC m n ψ) c = ψ c) ∧
    (∀ (ψ : Fin 3 → NinthLoc6) (r col : Fin 3),
       (∑ m : Fin 3, ∑ n : Fin 3, teleportPostC m n ψ r * star (teleportPostC m n ψ col)) =
         if r = col then NinthLoc6.inv3 * (∑ j : Fin 3, ψ j * star (ψ j)) else 0) ∧
    (∀ (m n a b : Fin 3),
       (3 : NinthLoc6) * swapBranchAB m n a b = qutritBell m (-n) a b) ∧
    (∀ (UA UB : Matrix (Fin 3) (Fin 3) NinthLoc6)
       (UCD : Matrix (Fin 3 × Fin 3) (Fin 3 × Fin 3) NinthLoc6)
       (Ψ : Fin 3 → Fin 3 → Fin 3 → Fin 3 → NinthLoc6)
       (a c d b : Fin 3),
       apply4QutritCD UCD (apply4QutritAB UA UB Ψ) a c d b =
         apply4QutritAB UA UB (apply4QutritCD UCD Ψ) a c d b) :=
  ⟨deer_bell_orthonormal, deer_teleport_reconstruct, deer_teleport_uncorrected_mixed,
   deer_swap_branch_closed, deer_delayed_choice_commute⟩

/-! ## Section 4: Exact 4-Qutrit `AME(4, 3)` Maximal Bipartite Entanglement & CKW Monogamy -/

/-- Exact 9-term 4-qutrit Absolutely Maximally Entangled state `AME(4, 3)` in `ℤ[ζ_9][1/6]`:
    `(1/3) ∑_{i,j ∈ ℤ_3} |i, j, i + j, i + 2j⟩`. -/
def ame43State (a b c d : Fin 3) : NinthLoc6 :=
  if c = a + b ∧ d = a + 2 * b then NinthLoc6.inv3 else 0

/-- Explicit 8-amplitude real Acin canonical 3-qubit pure statevector `ψ : Fin 2 → Fin 2 → Fin 2 → ℝ`:
    `l0 |000⟩ + l1 |100⟩ + l2 |101⟩ + l3 |110⟩ + l4 |111⟩`. -/
def acinState (l0 l1 l2 l3 l4 : ℝ) (a b c : Fin 2) : ℝ :=
  if a.val = 0 then
    if b.val = 0 ∧ c.val = 0 then l0 else 0
  else
    if b.val = 0 then
      if c.val = 0 then l1 else l2
    else
      if c.val = 0 then l3 else l4

/-- Exact `2 × 2` reduced density matrix `ρ_A = Tr_{BC}(|ψ⟩⟨ψ|)` of any 8-amplitude 3-qubit state. -/
def rhoA3 (ψ : Fin 2 → Fin 2 → Fin 2 → ℝ) (a₁ a₂ : Fin 2) : ℝ :=
  ∑ b : Fin 2, ∑ c : Fin 2, ψ a₁ b c * ψ a₂ b c

/-- Exact bipartite tangle `τ(A:BC) = 4 det(ρ_A)` derived from `ρ_A = Tr_{BC}(|ψ⟩⟨ψ|)`. -/
def ckwTauABCFromState (ψ : Fin 2 → Fin 2 → Fin 2 → ℝ) : ℝ :=
  4 * (rhoA3 ψ 0 0 * rhoA3 ψ 1 1 - rhoA3 ψ 0 1 * rhoA3 ψ 1 0)

/-- Exact `4 × 4` reduced density matrix `ρ_{AB} = Tr_C(|ψ⟩⟨ψ|)` indexed by `Fin 4`. -/
def rhoAB3 (ψ : Fin 2 → Fin 2 → Fin 2 → ℝ) (i j : Fin 4) : ℝ :=
  let a1 : Fin 2 := ⟨i.val / 2, by omega⟩
  let b1 : Fin 2 := ⟨i.val % 2, by omega⟩
  let a2 : Fin 2 := ⟨j.val / 2, by omega⟩
  let b2 : Fin 2 := ⟨j.val % 2, by omega⟩
  ∑ c : Fin 2, ψ a1 b1 c * ψ a2 b2 c

/-- Exact `4 × 4` reduced density matrix `ρ_{AC} = Tr_B(|ψ⟩⟨ψ|)` indexed by `Fin 4`. -/
def rhoAC3 (ψ : Fin 2 → Fin 2 → Fin 2 → ℝ) (i j : Fin 4) : ℝ :=
  let a1 : Fin 2 := ⟨i.val / 2, by omega⟩
  let c1 : Fin 2 := ⟨i.val % 2, by omega⟩
  let a2 : Fin 2 := ⟨j.val / 2, by omega⟩
  let c2 : Fin 2 := ⟨j.val % 2, by omega⟩
  ∑ b : Fin 2, ψ a1 b c1 * ψ a2 b c2

/-- Explicit `4 × 4` real matrix multiplication `(A B)_{i,j} = ∑_k A_{i,k} B_{k,j}`. -/
def matMul4 (A B : Matrix (Fin 4) (Fin 4) ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  fun i j => ∑ k : Fin 4, A i k * B k j

/-- Wootters spin-flip operator `σ_y ⊗ σ_y` on `Fin 4`. -/
def woottersFlip4 : Matrix (Fin 4) (Fin 4) ℝ :=
  !![0, 0, 0, -1;
     0, 0, 1, 0;
     0, 1, 0, 0;
     -1, 0, 0, 0]

/-- Exact `4 × 4` Wootters matrix product `M(ρ) = ρ (σ_y ⊗ σ_y) ρ (σ_y ⊗ σ_y)` for real `ρ`. -/
def woottersProd4 (ρ : Matrix (Fin 4) (Fin 4) ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  matMul4 (matMul4 (matMul4 ρ woottersFlip4) ρ) woottersFlip4

/-- Exact rank-`≤ 2` Wootters concurrence squared `C(ρ)^2 = Tr(M) - 2 sqrt((Tr(M)^2 - Tr(M^2))/2)`
    computed directly from the `4 × 4` matrix product `M(ρ) = ρ (σ_y ⊗ σ_y) ρ (σ_y ⊗ σ_y)`. -/
noncomputable def woottersTangle4 (ρ : Matrix (Fin 4) (Fin 4) ℝ) : ℝ :=
  let M := woottersProd4 ρ
  let tr1 : ℝ := ∑ i : Fin 4, M i i
  let tr2 : ℝ := ∑ i : Fin 4, matMul4 M M i i
  tr1 - 2 * Real.sqrt ((tr1 ^ 2 - tr2) / 2)

/-- Exact Coffman-Kundu-Wootters Cayley hyperdeterminant 3-tangle `τ_3(ψ) = 4 |d_1 - 2 d_2 + 4 d_3|`
    directly on an arbitrary 8-amplitude pure 3-qubit state `ψ : Fin 2 → Fin 2 → Fin 2 → ℝ`. -/
def cayleyTau3 (ψ : Fin 2 → Fin 2 → Fin 2 → ℝ) : ℝ :=
  let a000 := ψ 0 0 0
  let a001 := ψ 0 0 1
  let a010 := ψ 0 1 0
  let a011 := ψ 0 1 1
  let a100 := ψ 1 0 0
  let a101 := ψ 1 0 1
  let a110 := ψ 1 1 0
  let a111 := ψ 1 1 1
  let d1 := a000 ^ 2 * a111 ^ 2 + a001 ^ 2 * a110 ^ 2 + a010 ^ 2 * a101 ^ 2 + a100 ^ 2 * a011 ^ 2
  let d2 :=
    a000 * a111 * a011 * a100 + a000 * a111 * a101 * a010 + a000 * a111 * a110 * a001 +
    a011 * a100 * a101 * a010 + a011 * a100 * a110 * a001 + a101 * a010 * a110 * a001
  let d3 := a000 * a110 * a101 * a011 + a111 * a001 * a010 * a100
  4 * |d1 - 2 * d2 + 4 * d3|

private theorem deer_acin_tauABC (l0 l1 l2 l3 l4 : ℝ) :
    ckwTauABCFromState (acinState l0 l1 l2 l3 l4) = 4 * l0 ^ 2 * (l2 ^ 2 + l3 ^ 2 + l4 ^ 2) := by
  unfold ckwTauABCFromState rhoA3
  simp only [Fin.sum_univ_two, acinState]
  norm_num
  ring

private theorem deer_acin_cayley_tau3 (l0 l1 l2 l3 l4 : ℝ) :
    cayleyTau3 (acinState l0 l1 l2 l3 l4) = 4 * l0 ^ 2 * l4 ^ 2 := by
  unfold cayleyTau3
  simp only [acinState]
  norm_num
  ring

private def acinRhoABMat (l0 l1 l2 l3 l4 : ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  !![l0 ^ 2, 0, l0 * l1, l0 * l3;
     0, 0, 0, 0;
     l1 * l0, 0, l1 ^ 2 + l2 ^ 2, l1 * l3 + l2 * l4;
     l3 * l0, 0, l3 * l1 + l4 * l2, l3 ^ 2 + l4 ^ 2]

private def acinRFMat (l0 l1 l2 l3 l4 : ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  !![-(l0 * l3), l0 * l1, 0, -(l0 ^ 2);
     0, 0, 0, 0;
     -(l1 * l3 + l2 * l4), l1 ^ 2 + l2 ^ 2, 0, -(l1 * l0);
     -(l3 ^ 2 + l4 ^ 2), l3 * l1 + l4 * l2, 0, -(l3 * l0)]

private def acinRFRMat (l0 l1 l2 l3 l4 : ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  !![-(2 * l0 ^ 3 * l3), 0, -(l0 * l3 * (l0 * l1) + l0 ^ 2 * (l3 * l1 + l4 * l2)),
       -(l0 ^ 2 * (2 * l3 ^ 2 + l4 ^ 2));
     0, 0, 0, 0;
     -((l1 * l3 + l2 * l4) * l0 ^ 2 + l1 * l0 * (l3 * l0)), 0,
       -((l1 * l3 + l2 * l4) * (l0 * l1) + l1 * l0 * (l3 * l1 + l4 * l2)),
       -((l1 * l3 + l2 * l4) * (l0 * l3) + l1 * l0 * (l3 ^ 2 + l4 ^ 2));
     -(l0 ^ 2 * (2 * l3 ^ 2 + l4 ^ 2)), 0,
       -((l3 ^ 2 + l4 ^ 2) * (l0 * l1) + l3 * l0 * (l3 * l1 + l4 * l2)),
       -(2 * l0 * l3 * (l3 ^ 2 + l4 ^ 2))]

private def acinMABExact (l0 l1 l2 l3 l4 : ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  !![l0 ^ 2 * (2 * l3 ^ 2 + l4 ^ 2), -(l0 * l3 * (l0 * l1) + l0 ^ 2 * (l3 * l1 + l4 * l2)), 0,
       2 * l0 ^ 3 * l3;
     0, 0, 0, 0;
     (l1 * l3 + l2 * l4) * (l0 * l3) + l1 * l0 * (l3 ^ 2 + l4 ^ 2),
       -((l1 * l3 + l2 * l4) * (l0 * l1) + l1 * l0 * (l3 * l1 + l4 * l2)), 0,
       (l1 * l3 + l2 * l4) * l0 ^ 2 + l1 * l0 * (l3 * l0);
     2 * l0 * l3 * (l3 ^ 2 + l4 ^ 2),
       -((l3 ^ 2 + l4 ^ 2) * (l0 * l1) + l3 * l0 * (l3 * l1 + l4 * l2)), 0,
       l0 ^ 2 * (2 * l3 ^ 2 + l4 ^ 2)]

private theorem deer_acin_rhoAB_eq (l0 l1 l2 l3 l4 : ℝ) :
    rhoAB3 (acinState l0 l1 l2 l3 l4) = acinRhoABMat l0 l1 l2 l3 l4 := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    (simp [rhoAB3, acinState, acinRhoABMat, Fin.sum_univ_two]; try ring)

private theorem deer_acin_rhoAC_eq (l0 l1 l2 l3 l4 : ℝ) :
    rhoAC3 (acinState l0 l1 l2 l3 l4) = acinRhoABMat l0 l1 l3 l2 l4 := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    (simp [rhoAC3, acinState, acinRhoABMat, Fin.sum_univ_two]; try ring)

private theorem deer_acin_rf_eq (l0 l1 l2 l3 l4 : ℝ) :
    matMul4 (acinRhoABMat l0 l1 l2 l3 l4) woottersFlip4 = acinRFMat l0 l1 l2 l3 l4 := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [matMul4, acinRhoABMat, woottersFlip4, acinRFMat, Fin.sum_univ_four]

private theorem deer_acin_rfr_eq (l0 l1 l2 l3 l4 : ℝ) :
    matMul4 (acinRFMat l0 l1 l2 l3 l4) (acinRhoABMat l0 l1 l2 l3 l4) =
      acinRFRMat l0 l1 l2 l3 l4 := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    (simp [matMul4, acinRFMat, acinRhoABMat, acinRFRMat, Fin.sum_univ_four]; try ring)

private theorem deer_acin_woottersProd_eq (l0 l1 l2 l3 l4 : ℝ) :
    woottersProd4 (acinRhoABMat l0 l1 l2 l3 l4) = acinMABExact l0 l1 l2 l3 l4 := by
  unfold woottersProd4
  rw [deer_acin_rf_eq, deer_acin_rfr_eq]
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [matMul4, acinRFRMat, woottersFlip4, acinMABExact, Fin.sum_univ_four]

private theorem deer_acin_woottersTangle_mat (l0 l1 l2 l3 l4 : ℝ) :
    woottersTangle4 (acinRhoABMat l0 l1 l2 l3 l4) = 4 * l0 ^ 2 * l3 ^ 2 := by
  unfold woottersTangle4
  rw [deer_acin_woottersProd_eq]
  have hTr1 :
      (∑ i : Fin 4, acinMABExact l0 l1 l2 l3 l4 i i) = 2 * l0 ^ 2 * (2 * l3 ^ 2 + l4 ^ 2) := by
    simp [Fin.sum_univ_four, acinMABExact]
    ring
  have hTr2 :
      ((∑ i : Fin 4, acinMABExact l0 l1 l2 l3 l4 i i) ^ 2 -
       ∑ i : Fin 4, matMul4 (acinMABExact l0 l1 l2 l3 l4) (acinMABExact l0 l1 l2 l3 l4) i i) / 2 =
        (l0 ^ 2 * l4 ^ 2) ^ 2 := by
    simp [Fin.sum_univ_four, matMul4, acinMABExact]
    ring
  dsimp only
  rw [hTr2, hTr1, Real.sqrt_sq (by positivity)]
  ring

private theorem deer_acin_wootters_ab (l0 l1 l2 l3 l4 : ℝ) :
    woottersTangle4 (rhoAB3 (acinState l0 l1 l2 l3 l4)) = 4 * l0 ^ 2 * l3 ^ 2 := by
  rw [deer_acin_rhoAB_eq, deer_acin_woottersTangle_mat]

private theorem deer_acin_wootters_ac (l0 l1 l2 l3 l4 : ℝ) :
    woottersTangle4 (rhoAC3 (acinState l0 l1 l2 l3 l4)) = 4 * l0 ^ 2 * l2 ^ 2 := by
  rw [deer_acin_rhoAC_eq, deer_acin_woottersTangle_mat]

private theorem deer_ame43_norm :
    (∑ a : Fin 3, ∑ b : Fin 3, ∑ c : Fin 3, ∑ d : Fin 3,
      star (ame43State a b c d) * ame43State a b c d) = 1 := by
  have hInner : ∀ a b : Fin 3,
      (∑ c : Fin 3, ∑ d : Fin 3, star (ame43State a b c d) * ame43State a b c d) = qutritInv9 := by
    intro a b
    rw [Finset.sum_eq_single (a + b)]
    · rw [Finset.sum_eq_single (a + 2 * b)]
      · unfold ame43State qutritInv9
        rw [deer_ite_pos ⟨rfl, rfl⟩, deer_inv3_star]
      · intro d _ hd
        unfold ame43State
        rw [deer_ite_neg (fun h => hd h.2), star_zero, zero_mul]
      · intro hd; exact absurd (Finset.mem_univ (a + 2 * b)) hd
    · intro c _ hc
      refine Finset.sum_eq_zero fun d _ => ?_
      unfold ame43State
      rw [deer_ite_neg (fun h => hc h.1), star_zero, zero_mul]
    · intro hc; exact absurd (Finset.mem_univ (a + b)) hc
  simp_rw [hInner]
  simp only [Fin.sum_univ_three]
  exact Quot.sound (by decide)

private theorem deer_ame43_cut_ab (a₁ b₁ a₂ b₂ : Fin 3) :
    (∑ c : Fin 3, ∑ d : Fin 3, ame43State a₁ b₁ c d * star (ame43State a₂ b₂ c d)) =
      if a₁ = a₂ ∧ b₁ = b₂ then qutritInv9 else 0 := by
  rw [Finset.sum_eq_single (a₁ + b₁)]
  · rw [Finset.sum_eq_single (a₁ + 2 * b₁)]
    · unfold ame43State qutritInv9
      rw [deer_ite_pos ⟨rfl, rfl⟩]
      have hEquiv : (a₁ + b₁ = a₂ + b₂ ∧ a₁ + 2 * b₁ = a₂ + 2 * b₂) ↔ (a₁ = a₂ ∧ b₁ = b₂) := by
        fin_cases a₁ <;> fin_cases b₁ <;> fin_cases a₂ <;> fin_cases b₂ <;> decide
      by_cases h : a₁ = a₂ ∧ b₁ = b₂
      · rw [deer_ite_pos (hEquiv.mpr h), deer_ite_pos h, deer_inv3_star]
      · rw [deer_ite_neg (fun x => h (hEquiv.mp x)), deer_ite_neg h, star_zero, mul_zero]
    · intro d _ hd
      unfold ame43State
      rw [deer_ite_neg (fun h => hd h.2), zero_mul]
    · intro hd; exact absurd (Finset.mem_univ _) hd
  · intro c _ hc
    refine Finset.sum_eq_zero fun d _ => ?_
    unfold ame43State
    rw [deer_ite_neg (fun h => hc h.1), zero_mul]
  · intro hc; exact absurd (Finset.mem_univ _) hc

private theorem deer_ame43_cut_ac (a₁ c₁ a₂ c₂ : Fin 3) :
    (∑ b : Fin 3, ∑ d : Fin 3, ame43State a₁ b c₁ d * star (ame43State a₂ b c₂ d)) =
      if a₁ = a₂ ∧ c₁ = c₂ then qutritInv9 else 0 := by
  rw [Finset.sum_eq_single (c₁ - a₁)]
  · rw [Finset.sum_eq_single (a₁ + 2 * (c₁ - a₁))]
    · unfold ame43State qutritInv9
      have h1 : c₁ = a₁ + (c₁ - a₁) := by fin_cases c₁ <;> fin_cases a₁ <;> decide
      rw [deer_ite_pos ⟨h1, rfl⟩]
      have hEquiv :
          (c₂ = a₂ + (c₁ - a₁) ∧ a₁ + 2 * (c₁ - a₁) = a₂ + 2 * (c₁ - a₁)) ↔
          (a₁ = a₂ ∧ c₁ = c₂) := by
        fin_cases a₁ <;> fin_cases c₁ <;> fin_cases a₂ <;> fin_cases c₂ <;> decide
      by_cases h : a₁ = a₂ ∧ c₁ = c₂
      · rw [deer_ite_pos (hEquiv.mpr h), deer_ite_pos h, deer_inv3_star]
      · rw [deer_ite_neg (fun x => h (hEquiv.mp x)), deer_ite_neg h, star_zero, mul_zero]
    · intro d _ hd
      unfold ame43State
      rw [deer_ite_neg (fun h => hd h.2), zero_mul]
    · intro hd; exact absurd (Finset.mem_univ _) hd
  · intro b _ hb
    refine Finset.sum_eq_zero fun d _ => ?_
    have hne : c₁ ≠ a₁ + b := by
      intro heq; apply hb
      revert heq; fin_cases a₁ <;> fin_cases b <;> fin_cases c₁ <;> decide
    unfold ame43State
    rw [deer_ite_neg (fun h => hne h.1), zero_mul]
  · intro hb; exact absurd (Finset.mem_univ _) hb

private theorem deer_ame43_cut_ad (a₁ d₁ a₂ d₂ : Fin 3) :
    (∑ b : Fin 3, ∑ c : Fin 3, ame43State a₁ b c d₁ * star (ame43State a₂ b c d₂)) =
      if a₁ = a₂ ∧ d₁ = d₂ then qutritInv9 else 0 := by
  rw [Finset.sum_eq_single (2 * (d₁ - a₁))]
  · rw [Finset.sum_eq_single (a₁ + 2 * (d₁ - a₁))]
    · unfold ame43State qutritInv9
      have h1 : d₁ = a₁ + 2 * (2 * (d₁ - a₁)) := by
        fin_cases a₁ <;> fin_cases d₁ <;> decide
      rw [deer_ite_pos ⟨rfl, h1⟩]
      have hEquiv :
          (a₁ + 2 * (d₁ - a₁) = a₂ + 2 * (d₁ - a₁) ∧ d₂ = a₂ + 2 * (2 * (d₁ - a₁))) ↔
          (a₁ = a₂ ∧ d₁ = d₂) := by
        fin_cases a₁ <;> fin_cases d₁ <;> fin_cases a₂ <;> fin_cases d₂ <;> decide
      by_cases h : a₁ = a₂ ∧ d₁ = d₂
      · rw [deer_ite_pos (hEquiv.mpr h), deer_ite_pos h, deer_inv3_star]
      · rw [deer_ite_neg (fun x => h (hEquiv.mp x)), deer_ite_neg h, star_zero, mul_zero]
    · intro c _ hc
      unfold ame43State
      rw [deer_ite_neg (fun h => hc h.1), zero_mul]
    · intro hc; exact absurd (Finset.mem_univ _) hc
  · intro b _ hb
    refine Finset.sum_eq_zero fun c _ => ?_
    have hne : d₁ ≠ a₁ + 2 * b := by
      intro heq; apply hb
      revert heq; fin_cases a₁ <;> fin_cases d₁ <;> fin_cases b <;> decide
    unfold ame43State
    rw [deer_ite_neg (fun h => hne h.2), zero_mul]
  · intro hb; exact absurd (Finset.mem_univ _) hb

/-- Headline Theorem 4 (Exact 4-Qutrit `AME(4, 3)` Maximal Bipartite Entanglement & CKW Monogamy):
    1. The 9-term 4-qutrit `AME(4, 3)` state in `ℤ[ζ_9][1/6]` has exact unit norm and yields
       exact maximally mixed reduced density matrix `I_9 / 9` across ALL THREE balanced
       2-vs-2 bipartitions (`{A,B}|{C,D}`, `{A,C}|{B,D}`, `{A,D}|{B,C}`).
    2. Directly from the 8-amplitude real Acin canonical pure 3-qubit statevector
       `ψ = acinState l0 l1 l2 l3 l4`, its exact `2 × 2` partial trace `ρ_A`, its exact `4 × 4`
       partial traces `ρ_{AB}, ρ_{AC}`, the `4 × 4` Wootters spin-flip matrix products
       `M(ρ) = ρ (σ_y ⊗ σ_y) ρ (σ_y ⊗ σ_y)`, and the Cayley hyperdeterminant `τ_3(ψ)`:
       exact Coffman-Kundu-Wootters tangle monogamy
       `C(ρ_{AB})^2 + C(ρ_{AC})^2 + τ_3(ψ) = 4 det(ρ_A)` holds unconditionally with `τ_3(ψ) ≥ 0`. -/
theorem thm_deer_ame43_maximal_bipartite_entanglement_and_monogamy :
    ((∑ a : Fin 3, ∑ b : Fin 3, ∑ c : Fin 3, ∑ d : Fin 3,
        star (ame43State a b c d) * ame43State a b c d) = 1) ∧
    (∀ a₁ b₁ a₂ b₂ : Fin 3,
       (∑ c : Fin 3, ∑ d : Fin 3, ame43State a₁ b₁ c d * star (ame43State a₂ b₂ c d)) =
         if a₁ = a₂ ∧ b₁ = b₂ then qutritInv9 else 0) ∧
    (∀ a₁ c₁ a₂ c₂ : Fin 3,
       (∑ b : Fin 3, ∑ d : Fin 3, ame43State a₁ b c₁ d * star (ame43State a₂ b c₂ d)) =
         if a₁ = a₂ ∧ c₁ = c₂ then qutritInv9 else 0) ∧
    (∀ a₁ d₁ a₂ d₂ : Fin 3,
       (∑ b : Fin 3, ∑ c : Fin 3, ame43State a₁ b c d₁ * star (ame43State a₂ b c d₂)) =
         if a₁ = a₂ ∧ d₁ = d₂ then qutritInv9 else 0) ∧
    (∀ l0 l1 l2 l3 l4 : ℝ,
       let ψ := acinState l0 l1 l2 l3 l4
       woottersTangle4 (rhoAB3 ψ) + woottersTangle4 (rhoAC3 ψ) + cayleyTau3 ψ =
         ckwTauABCFromState ψ ∧
       0 ≤ cayleyTau3 ψ ∧
       woottersTangle4 (rhoAB3 ψ) + woottersTangle4 (rhoAC3 ψ) ≤ ckwTauABCFromState ψ) := by
  refine ⟨deer_ame43_norm, deer_ame43_cut_ab, deer_ame43_cut_ac, deer_ame43_cut_ad, ?_⟩
  intro l0 l1 l2 l3 l4
  dsimp only
  rw [deer_acin_wootters_ab, deer_acin_wootters_ac, deer_acin_cayley_tau3, deer_acin_tauABC]
  refine ⟨by ring, by positivity, ?_⟩
  nlinarith [sq_nonneg (l0 * l4)]

/-! ## Section 5: Exact `O^+(4,1; ℤ)` Hyperbolic Bulk Chord `O(log R)` vs Husk Linear `O(R)` -/

/-- Exact Minkowski bilinear form `B(x, y) = x_0 y_0 + x_1 y_1 + x_2 y_2 + x_3 y_3 - x_4 y_4`
    on `ℤ^5` for `O^+(4,1; ℤ)` horosphere reflections. -/
def lorentz5Int (x y : Fin 5 → Int) : Int :=
  x 0 * y 0 + x 1 * y 1 + x 2 * y 2 + x 3 * y 3 - x 4 * y 4

/-- Exact hyperbolic reflection `F_n(x) = x - 2 B(n, x) n` across a unit spacelike normal `n`. -/
def reflect5Int (n x : Fin 5 → Int) : Fin 5 → Int :=
  fun i => x i - 2 * lorentz5Int n x * n i

def horoBaseC0 : Fin 5 → Int := ![0, 0, 0, 0, 1]
def horoMirrorN0 : Fin 5 → Int := ![1, 1, 0, 0, 1]
def horoMirrorN1 : Fin 5 → Int := ![1, -1, 0, 0, 1]
def horoIdealCusp : Fin 5 → Int := ![1, 0, 0, 0, 1]

/-- One parabolic translation `T = F_0 ∘ F_1` stepping `2` mirrors along the `{4,3,4}` horosphere. -/
def horoParabolicStep (x : Fin 5 → Int) : Fin 5 → Int :=
  reflect5Int horoMirrorN0 (reflect5Int horoMirrorN1 x)

/-- Exact closed-form `k`-th parabolic horosphere center `(8 k^2, 4 k, 0, 0, 8 k^2 + 1)`. -/
def horoOrbitClosed (k : Nat) : Fin 5 → Int :=
  ![8 * (k : Int) ^ 2, 4 * (k : Int), 0, 0, 8 * (k : Int) ^ 2 + 1]

private theorem deer_horo_orbit_closed :
    ∀ k : Nat, iter horoParabolicStep k horoBaseC0 = horoOrbitClosed k := by
  intro k
  induction k with
  | zero =>
    funext i
    fin_cases i <;> decide
  | succ m ih =>
    change horoParabolicStep (iter horoParabolicStep m horoBaseC0) = horoOrbitClosed (m + 1)
    rw [ih]
    funext i
    fin_cases i <;>
      (dsimp [horoParabolicStep, reflect5Int, lorentz5Int, horoMirrorN0, horoMirrorN1,
         horoOrbitClosed, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val];
       ring)

private theorem deer_log_four_k_plus_one_lt (k : Nat) (hk : 4 ≤ k) :
    2 * Real.log (4 * (k : ℝ) + 1) < 2 * (k : ℝ) := by
  have hkR : (4 : ℝ) ≤ (k : ℝ) := by exact_mod_cast hk
  have hPos : 0 < 4 * (k : ℝ) + 1 := by linarith
  have hStep : 1 + (k : ℝ) / 5 ≤ Real.exp ((k : ℝ) / 5) := by
    linarith [Real.add_one_le_exp ((k : ℝ) / 5)]
  have hPow : (1 + (k : ℝ) / 5) ^ 5 ≤ (Real.exp ((k : ℝ) / 5)) ^ 5 :=
    pow_le_pow_left₀ (by linarith) hStep 5
  have hExpPow : (Real.exp ((k : ℝ) / 5)) ^ 5 = Real.exp (k : ℝ) := by
    rw [← Real.exp_nat_mul]
    congr 1
    ring
  have hPoly : 4 * (k : ℝ) + 1 < (1 + (k : ℝ) / 5) ^ 5 := by
    set u : ℝ := (k : ℝ) - 4
    have hu : 0 ≤ u := by dsimp [u]; linarith
    have hDiff : (1 + (k : ℝ) / 5) ^ 5 - (4 * (k : ℝ) + 1) =
        (u ^ 5 + 45 * u ^ 4 + 810 * u ^ 3 + 7290 * u ^ 2 + 20305 * u + 5924) / 3125 := by
      dsimp [u]; ring
    have hPosDiff :
        0 < (u ^ 5 + 45 * u ^ 4 + 810 * u ^ 3 + 7290 * u ^ 2 + 20305 * u + 5924) / 3125 := by
      positivity
    linarith
  have hLtExp : 4 * (k : ℝ) + 1 < Real.exp (k : ℝ) := by linarith
  have hLogLt : Real.log (4 * (k : ℝ) + 1) < (k : ℝ) :=
    calc
      Real.log (4 * (k : ℝ) + 1) < Real.log (Real.exp (k : ℝ)) := Real.log_lt_log hPos hLtExp
      _ = (k : ℝ) := Real.log_exp (k : ℝ)
  linarith

/-- Headline Theorem 5 (Exact `{3,4,3,4}` Hyperbolic Bulk-Chord `O(log R)` vs Husk Linear `O(R)`):
    1. Both parabolic horosphere mirrors fix the ideal cusp `v = (1, 0, 0, 0, 1)`, and for every
       `k : Nat` (husk mirror distance `R = 2 k`), the exact `O^+(4,1; ℤ)` orbit equals
       `(8 k^2, 4 k, 0, 0, 8 k^2 + 1)` on the hyperboloid (`B = -1`) with exact chord invariant
       `-B(T^k c_0, c_0) = 8 k^2 + 1` (quadratic in `R`, yielding `arccosh(8 k^2 + 1) = O(log R)`).
    2. Bridged unconditionally to `Vibe.CuspGrowth`: `{3,4,3,4}` bulk cusp shells grow as
       `cuspShell D ≥ 18^D` and wall lateral links satisfy `wallCusp D = cuspLateralLinks D`.
    3. For every `k ≥ 4`, the bulk chord upper bound `2 log(4 k + 1)` is strictly less than
       the linear husk path length `2 k`. -/
theorem thm_deer_hyperbolic_bulk_chord_log_vs_husk_linear :
    (reflect5Int horoMirrorN0 horoIdealCusp = horoIdealCusp ∧
     reflect5Int horoMirrorN1 horoIdealCusp = horoIdealCusp) ∧
    (∀ k : Nat,
       iter horoParabolicStep k horoBaseC0 = horoOrbitClosed k ∧
       lorentz5Int (iter horoParabolicStep k horoBaseC0) (iter horoParabolicStep k horoBaseC0) = -1 ∧
       -lorentz5Int (iter horoParabolicStep k horoBaseC0) horoBaseC0 = 8 * (k : Int) ^ 2 + 1) ∧
    ((∀ D : Nat, Vibe.cuspShell D ≥ 18 ^ D) ∧
     (∀ D : Nat, Vibe.wallCusp D = Vibe.cuspLateralLinks D)) ∧
    (∀ k : Nat, 4 ≤ k → 2 * Real.log (4 * (k : ℝ) + 1) < 2 * (k : ℝ)) := by
  refine ⟨⟨by funext i; fin_cases i <;> decide, by funext i; fin_cases i <;> decide⟩, ?_,
          ⟨Vibe.thm_unconditional_cusp_shell_exp, Vibe.thm_wall_cusp_eq_cuspLateralLinks.2⟩,
          deer_log_four_k_plus_one_lt⟩
  intro k
  have hOrb := deer_horo_orbit_closed k
  refine ⟨hOrb, ?_, ?_⟩
  · rw [hOrb]
    dsimp [lorentz5Int, horoOrbitClosed, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    ring
  · rw [hOrb]
    dsimp [lorentz5Int, horoOrbitClosed, horoBaseC0, Matrix.cons_val_zero, Matrix.cons_val_one,
      Matrix.cons_val]
    ring

end DynamicalEntanglementAndEREPR
end Vibe

end
