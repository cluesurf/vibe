module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Complex.Norm
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fintype.BigOperators

import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Algebra.Order.BigOperators.GroupWithZero.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Curved Multi-Hinge Delta_4 Lorentzian SL(2, C) EPRL and Unitary Hyperbolic-Sink Page Dynamics

Scope: Kernel-decidable Fin 7 combinatorics of the minimal two-interior-hinge 5-simplex complex Delta_4^{(2h)} (f = (7, 20, 28, 19, 5), chi = 1, chi(boundary) = 0, 6 interior tetrahedra, 13 boundary tetrahedra, interior bulk hinges {0,1,2} of valence 3 and {0,1,3} of valence 4 sharing 2 four-simplices) paired with the exact parity-summed curved two-hinge Regge cosine identity 2 Re(exp(i (gamma (j_1 eps_1 + j_2 eps_2) + phi_0))) = 2 cos(gamma (j_1 eps_1 + j_2 eps_2) + phi_0), Barrett-Crane gamma = 0 curvature-blindness, and exact two-hinge oscillatory bulk-spin squared-norm flatness-peak identity and strict curved suppression; exact Barbero-Immirzi gamma finite-difference slope recovery and hinge-decoupling phase-discrepancy separation under nonzero deficit angles; exact integer cyclotomic ring Z[zeta_9] = Z[x] / (x^6 + x^3 + 1) verification of Phi_9(zeta_9) = 0, universal zeta_9^e unitarity, exact Z[zeta_9][1/6] unitarity of the 2-qutrit Fourier layer (3 (F_3 x F_3))^dag (3 (F_3 x F_3)) = 9 I_9, and exact order-3 bijection of CSUM; inductive {3,4,3,4} exponential hyperbolic bath lower bound V(D) >= 24 * 18^{D-1} >= 18^D and 1 / V(D) <= 18^{-D} paired with exact N-qudit unitary Page-curve envelope turnover (vanishing at t = 0 and t = N, midpoint symmetry, global peak at N / 2, and strict N ln d separation from the non-turning Hawking curve) plus pure-state zero von Neumann entropy; and exact Hayden-Preskill rotated-Petz recovery algebra covering the random-guess floor 1 / d^2, universal Junge-Renner-Sutter-Wilde-Winter twirling density beta_0(t) = (pi / 2) / (cosh(pi t) + 1) positivity/symmetry/peak at t = 0, strict monotonicity of the exponential decoupling recovery bound exp(-I), and t-independent support normalization |lambda^{-(1 - i t) / 2}|^2 * lambda = 1.
Does not prove: Full unconstrained 44-dimensional SL(2, C)^4 x (CP^1)^10 numerical spin-foam quadrature inside Lean, continuum 4D quantum-gravity renormalization-group fixed points from bare U, 19,683-dimensional many-body Hermitian matrix diagonalization inside Lean, non-commuting operator proof of the Junge-Renner-Sutter-Wilde-Winter universal rotated Petz theorem inside Lean, or continuum semiclassical Einstein equations coupled to evaporating black-hole geometry.

Lean `4.35.0` + Mathlib `v4.35.0` formalization accompanying the deterministic pure-Rust compute
engine `code/compute/physics/curved-eprl-page-sink-rust/` and the standalone TypeScript verifier
`test/verify/multi-hinge-curved-eprl-and-page-dynamics.ts` with five machine-checked public
headline theorems:

1. `Vibe.MultiHingeCurvedEPRLAndPageDynamics.thm_mhcp_two_hinge_delta4_curved_regge_cosine_and_flatness_peak`
2. `Vibe.MultiHingeCurvedEPRLAndPageDynamics.thm_mhcp_barbero_immirzi_scaling_and_hinge_decoupling_separation`
3. `Vibe.MultiHingeCurvedEPRLAndPageDynamics.thm_mhcp_cyclotomic_z9_qutrit_unitary_beat_closure`
4. `Vibe.MultiHingeCurvedEPRLAndPageDynamics.thm_mhcp_hyperbolic_sink_growth_and_unitary_page_turnover`
5. `Vibe.MultiHingeCurvedEPRLAndPageDynamics.thm_mhcp_hayden_preskill_petz_fidelity_and_decoupling_bound`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace MultiHingeCurvedEPRLAndPageDynamics

/-! ## Section 1: Minimal Two-Interior-Hinge Complex `Δ₄^{(2h)}` & Curved Regge Cosine Interference -/

/-- Exact subset relation on 7-vertex bitmasks (`m1 ⊆ m2` iff `m1 &&& m2 = m1`). -/
def mhcpMaskSub (m1 m2 : Nat) : Bool :=
  (m1 &&& m2) == m1

/-- Exact vertex popcount over 7 vertices `0..6`. -/
def mhcpMaskPop7 (m : Nat) : Nat :=
  (List.range 7).countP fun i => (m >>> i) &&& 1 == 1

/-- The five 4-simplices of the minimal two-interior-hinge 4-ball complex `Δ₄^{(2h)}` on `Fin 7`:
    `σ₀ = {0,1,2,3,4} = 31`, `σ₁ = {0,1,2,4,5} = 55`, `σ₂ = {0,1,2,3,5} = 47`,
    `σ₃ = {0,1,3,4,6} = 91`, `σ₄ = {0,1,3,5,6} = 107`. -/
def mhcpDelta4Simplices : List Nat :=
  [31, 55, 47, 91, 107]

/-- Number of 4-simplices in `K` containing face bitmask `f`. -/
def mhcpIncidenceCount (K : List Nat) (f : Nat) : Nat :=
  K.countP fun s => mhcpMaskSub f s

/-- All `k`-vertex faces (`(k - 1)`-simplices) of `K` on `Fin 7`. -/
def mhcpFacesOfCard7 (K : List Nat) (k : Nat) : List Nat :=
  (List.range 128).filter fun f => mhcpMaskPop7 f == k && 0 < mhcpIncidenceCount K f

/-- Boundary tetrahedra of `K` (incident to exactly 1 four-simplex). -/
def mhcpBoundaryTets7 (K : List Nat) : List Nat :=
  (mhcpFacesOfCard7 K 4).filter fun t => mhcpIncidenceCount K t == 1

/-- Interior tetrahedra of `K` (shared by exactly 2 four-simplices). -/
def mhcpInteriorTets7 (K : List Nat) : List Nat :=
  (mhcpFacesOfCard7 K 4).filter fun t => mhcpIncidenceCount K t == 2

/-- Boundary triangles of `K` (contained in at least one boundary tetrahedron). -/
def mhcpBoundaryTris7 (K : List Nat) : List Nat :=
  let bTets := mhcpBoundaryTets7 K
  (mhcpFacesOfCard7 K 3).filter fun f => bTets.any fun t => mhcpMaskSub f t

/-- Interior bulk triangles of `K` (contained in zero boundary tetrahedra). -/
def mhcpInteriorTris7 (K : List Nat) : List Nat :=
  let bTets := mhcpBoundaryTets7 K
  (mhcpFacesOfCard7 K 3).filter fun f => !(bTets.any fun t => mhcpMaskSub f t)

/-- Interior bulk triangle 1: `h₁ = {0, 1, 2}` (bitmask `7`). -/
def mhcpBulkHinge1 : Nat := 7

/-- Interior bulk triangle 2: `h₂ = {0, 1, 3}` (bitmask `11`). -/
def mhcpBulkHinge2 : Nat := 11

/-- Number of 4-simplices containing both interior hinges `h₁` and `h₂` (mask `7 ||| 11 = 15`). -/
def mhcpSharedSimplices : Nat :=
  mhcpIncidenceCount mhcpDelta4Simplices (mhcpBulkHinge1 ||| mhcpBulkHinge2)

/-- Single-orientation unit complex phase `exp(i (γ (j₁ ε₁ + j₂ ε₂) + φ₀))`. -/
noncomputable def mhcpReggePhaseUnit (j1 j2 ε1 ε2 γ φ0 : ℝ) : ℂ :=
  ⟨Real.cos (γ * (j1 * ε1 + j2 * ε2) + φ0), Real.sin (γ * (j1 * ε1 + j2 * ε2) + φ0)⟩

/-- Parity-summed real curved two-hinge Regge amplitude `A_sym = A_+ + A_- = A_+ + conj(A_+)`. -/
noncomputable def mhcpParityReggeAmp (j1 j2 ε1 ε2 γ φ0 : ℝ) : ℝ :=
  (mhcpReggePhaseUnit j1 j2 ε1 ε2 γ φ0 + starRingEnd ℂ (mhcpReggePhaseUnit j1 j2 ε1 ε2 γ φ0)).re

/-- Coupled two-hinge oscillatory bulk-spin sum
    `Z(w, j₁, j₂; γ, ε₁, ε₂) = ∑_{a, b} w_{ab} exp(i γ (j_{1,a} ε₁ + j_{2,b} ε₂))`. -/
noncomputable def mhcpTwoHingeSum {N1 N2 : ℕ}
    (w : Fin N1 → Fin N2 → ℝ) (j1 : Fin N1 → ℝ) (j2 : Fin N2 → ℝ)
    (γ ε1 ε2 : ℝ) : ℂ :=
  ∑ a : Fin N1, ∑ b : Fin N2,
    ⟨w a b * Real.cos (γ * (j1 a * ε1 + j2 b * ε2)),
     w a b * Real.sin (γ * (j1 a * ε1 + j2 b * ε2))⟩

private theorem mhcp_two_hinge_re {N1 N2 : ℕ}
    (w : Fin N1 → Fin N2 → ℝ) (j1 : Fin N1 → ℝ) (j2 : Fin N2 → ℝ) (γ ε1 ε2 : ℝ) :
    (mhcpTwoHingeSum w j1 j2 γ ε1 ε2).re =
      ∑ a : Fin N1, ∑ b : Fin N2, w a b * Real.cos (γ * (j1 a * ε1 + j2 b * ε2)) := by
  unfold mhcpTwoHingeSum
  simp [Complex.re_sum]

private theorem mhcp_two_hinge_im {N1 N2 : ℕ}
    (w : Fin N1 → Fin N2 → ℝ) (j1 : Fin N1 → ℝ) (j2 : Fin N2 → ℝ) (γ ε1 ε2 : ℝ) :
    (mhcpTwoHingeSum w j1 j2 γ ε1 ε2).im =
      ∑ a : Fin N1, ∑ b : Fin N2, w a b * Real.sin (γ * (j1 a * ε1 + j2 b * ε2)) := by
  unfold mhcpTwoHingeSum
  simp [Complex.im_sum]

private theorem mhcp_two_hinge_normSq_deficit {N1 N2 : ℕ}
    (w : Fin N1 → Fin N2 → ℝ) (j1 : Fin N1 → ℝ) (j2 : Fin N2 → ℝ) (γ ε1 ε2 : ℝ) :
    (∑ a : Fin N1, ∑ b : Fin N2, w a b) ^ 2 -
      Complex.normSq (mhcpTwoHingeSum w j1 j2 γ ε1 ε2) =
      ∑ a : Fin N1, ∑ c : Fin N1, ∑ b : Fin N2, ∑ d : Fin N2,
        w a b * w c d * (1 - Real.cos (γ * ((j1 a - j1 c) * ε1 + (j2 b - j2 d) * ε2))) := by
  rw [Complex.normSq_apply, mhcp_two_hinge_re, mhcp_two_hinge_im]
  rw [sq, Finset.sum_mul_sum, Finset.sum_mul_sum, Finset.sum_mul_sum]
  rw [← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun a _ => ?_
  rw [← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun c _ => ?_
  rw [Finset.sum_mul_sum, Finset.sum_mul_sum, Finset.sum_mul_sum]
  rw [← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun b _ => ?_
  rw [← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun d _ => ?_
  have hSub :
      γ * ((j1 a - j1 c) * ε1 + (j2 b - j2 d) * ε2) =
      γ * (j1 a * ε1 + j2 b * ε2) - γ * (j1 c * ε1 + j2 d * ε2) := by ring
  rw [hSub, Real.cos_sub]
  ring

/-- Headline Theorem 1: Kernel-decidable `Fin 7` combinatorics of the minimal two-interior-hinge
    5-simplex complex `Δ₄^{(2h)}` (`f = (7, 20, 28, 19, 5)`, `χ = 1`, `χ(∂) = 0`, `6` interior
    tetrahedra, `13` boundary tetrahedra, interior bulk hinges `{0,1,2}` valence `3` and `{0,1,3}`
    valence `4` sharing `2` four-simplices), paired with the exact parity-summed curved two-hinge
    Regge cosine identity `2 cos(γ (j₁ ε₁ + j₂ ε₂) + φ₀)`, `γ = 0` Barrett-Crane curvature
    blindness, even-parity deficit sign-flip symmetry at `φ₀ = 0`, and the exact two-hinge
    flatness-peak squared-norm identity with strict curved suppression whenever any two
    positive-weight spin pairs interfere destructively (`cos < 1`). -/
theorem thm_mhcp_two_hinge_delta4_curved_regge_cosine_and_flatness_peak :
    ((mhcpFacesOfCard7 mhcpDelta4Simplices 1).length = 7 ∧
      (mhcpFacesOfCard7 mhcpDelta4Simplices 2).length = 20 ∧
      (mhcpFacesOfCard7 mhcpDelta4Simplices 3).length = 28 ∧
      (mhcpFacesOfCard7 mhcpDelta4Simplices 4).length = 19 ∧
      (mhcpFacesOfCard7 mhcpDelta4Simplices 5).length = 5 ∧
      (mhcpInteriorTets7 mhcpDelta4Simplices).length = 6 ∧
      (mhcpBoundaryTets7 mhcpDelta4Simplices).length = 13 ∧
      mhcpInteriorTris7 mhcpDelta4Simplices = [mhcpBulkHinge1, mhcpBulkHinge2] ∧
      mhcpIncidenceCount mhcpDelta4Simplices mhcpBulkHinge1 = 3 ∧
      mhcpIncidenceCount mhcpDelta4Simplices mhcpBulkHinge2 = 4 ∧
      mhcpSharedSimplices = 2 ∧
      (((mhcpFacesOfCard7 mhcpDelta4Simplices 1).length : ℤ) -
        ((mhcpFacesOfCard7 mhcpDelta4Simplices 2).length : ℤ) +
        ((mhcpFacesOfCard7 mhcpDelta4Simplices 3).length : ℤ) -
        ((mhcpFacesOfCard7 mhcpDelta4Simplices 4).length : ℤ) +
        ((mhcpFacesOfCard7 mhcpDelta4Simplices 5).length : ℤ) = 1) ∧
      (((mhcpFacesOfCard7 mhcpDelta4Simplices 1).length : ℤ) -
        ((mhcpFacesOfCard7 mhcpDelta4Simplices 2).length : ℤ) +
        ((mhcpBoundaryTris7 mhcpDelta4Simplices).length : ℤ) -
        ((mhcpBoundaryTets7 mhcpDelta4Simplices).length : ℤ) = 0)) ∧
    (∀ j1 j2 ε1 ε2 γ φ0 : ℝ,
      mhcpParityReggeAmp j1 j2 ε1 ε2 γ φ0 = 2 * Real.cos (γ * (j1 * ε1 + j2 * ε2) + φ0) ∧
      mhcpParityReggeAmp j1 j2 ε1 ε2 0 φ0 = 2 * Real.cos φ0 ∧
      mhcpParityReggeAmp j1 j2 (-ε1) (-ε2) γ 0 = mhcpParityReggeAmp j1 j2 ε1 ε2 γ 0) ∧
    (∀ (N1 N2 : ℕ) (w : Fin N1 → Fin N2 → ℝ) (j1 : Fin N1 → ℝ) (j2 : Fin N2 → ℝ) (γ ε1 ε2 : ℝ),
      (∑ a : Fin N1, ∑ b : Fin N2, w a b) ^ 2 -
        Complex.normSq (mhcpTwoHingeSum w j1 j2 γ ε1 ε2) =
        ∑ a : Fin N1, ∑ c : Fin N1, ∑ b : Fin N2, ∑ d : Fin N2,
          w a b * w c d * (1 - Real.cos (γ * ((j1 a - j1 c) * ε1 + (j2 b - j2 d) * ε2))) ∧
      ((∀ a b, 0 ≤ w a b) →
        Complex.normSq (mhcpTwoHingeSum w j1 j2 γ ε1 ε2) ≤
          Complex.normSq (mhcpTwoHingeSum w j1 j2 γ 0 0)) ∧
      ((∀ a b, 0 ≤ w a b) →
        (∃ a c : Fin N1, ∃ b d : Fin N2,
          0 < w a b ∧ 0 < w c d ∧
          Real.cos (γ * ((j1 a - j1 c) * ε1 + (j2 b - j2 d) * ε2)) < 1) →
        Complex.normSq (mhcpTwoHingeSum w j1 j2 γ ε1 ε2) <
          Complex.normSq (mhcpTwoHingeSum w j1 j2 γ 0 0))) := by
  refine ⟨by decide, ?_, ?_⟩
  · intro j1 j2 ε1 ε2 γ φ0
    unfold mhcpParityReggeAmp mhcpReggePhaseUnit
    simp only [Complex.add_re, Complex.conj_re]
    refine ⟨by ring, ?_, ?_⟩
    · simp [zero_mul, zero_add]; ring
    · have hNeg : γ * (j1 * -ε1 + j2 * -ε2) + 0 = -(γ * (j1 * ε1 + j2 * ε2) + 0) := by ring
      rw [hNeg, Real.cos_neg]
  · intro N1 N2 w j1 j2 γ ε1 ε2
    have hId := mhcp_two_hinge_normSq_deficit w j1 j2 γ ε1 ε2
    have hFlat : Complex.normSq (mhcpTwoHingeSum w j1 j2 γ 0 0) =
        (∑ a : Fin N1, ∑ b : Fin N2, w a b) ^ 2 := by
      have h0 := mhcp_two_hinge_normSq_deficit w j1 j2 γ 0 0
      simp only [mul_zero, add_zero, Real.cos_zero, sub_self, Finset.sum_const_zero] at h0
      linarith
    refine ⟨hId, ?_, ?_⟩
    · intro hw
      have hNonneg :
          0 ≤ ∑ a : Fin N1, ∑ c : Fin N1, ∑ b : Fin N2, ∑ d : Fin N2,
            w a b * w c d * (1 - Real.cos (γ * ((j1 a - j1 c) * ε1 + (j2 b - j2 d) * ε2))) := by
        refine Finset.sum_nonneg fun a _ => Finset.sum_nonneg fun c _ =>
          Finset.sum_nonneg fun b _ => Finset.sum_nonneg fun d _ => ?_
        have hCos : Real.cos (γ * ((j1 a - j1 c) * ε1 + (j2 b - j2 d) * ε2)) ≤ 1 :=
          Real.cos_le_one _
        exact mul_nonneg (mul_nonneg (hw a b) (hw c d)) (by linarith)
      linarith
    · intro hw ⟨a0, c0, b0, d0, hwa, hwc, hCosLt⟩
      have hTermNonneg : ∀ a c : Fin N1, ∀ b d : Fin N2,
          0 ≤ w a b * w c d * (1 - Real.cos (γ * ((j1 a - j1 c) * ε1 + (j2 b - j2 d) * ε2))) := by
        intro a c b d
        have hCos : Real.cos (γ * ((j1 a - j1 c) * ε1 + (j2 b - j2 d) * ε2)) ≤ 1 :=
          Real.cos_le_one _
        exact mul_nonneg (mul_nonneg (hw a b) (hw c d)) (by linarith)
      have hPosTerm :
          0 < w a0 b0 * w c0 d0 *
            (1 - Real.cos (γ * ((j1 a0 - j1 c0) * ε1 + (j2 b0 - j2 d0) * ε2))) :=
        mul_pos (mul_pos hwa hwc) (by linarith)
      have hLe4 :
          w a0 b0 * w c0 d0 *
            (1 - Real.cos (γ * ((j1 a0 - j1 c0) * ε1 + (j2 b0 - j2 d0) * ε2))) ≤
          ∑ d : Fin N2,
            w a0 b0 * w c0 d *
              (1 - Real.cos (γ * ((j1 a0 - j1 c0) * ε1 + (j2 b0 - j2 d) * ε2))) :=
        Finset.single_le_sum (fun d _ => hTermNonneg a0 c0 b0 d) (Finset.mem_univ d0)
      have hLe3 :
          (∑ d : Fin N2,
            w a0 b0 * w c0 d *
              (1 - Real.cos (γ * ((j1 a0 - j1 c0) * ε1 + (j2 b0 - j2 d) * ε2)))) ≤
          ∑ b : Fin N2, ∑ d : Fin N2,
            w a0 b * w c0 d *
              (1 - Real.cos (γ * ((j1 a0 - j1 c0) * ε1 + (j2 b - j2 d) * ε2))) :=
        Finset.single_le_sum
          (fun b _ => Finset.sum_nonneg fun d _ => hTermNonneg a0 c0 b d)
          (Finset.mem_univ b0)
      have hLe2 :
          (∑ b : Fin N2, ∑ d : Fin N2,
            w a0 b * w c0 d *
              (1 - Real.cos (γ * ((j1 a0 - j1 c0) * ε1 + (j2 b - j2 d) * ε2)))) ≤
          ∑ c : Fin N1, ∑ b : Fin N2, ∑ d : Fin N2,
            w a0 b * w c d *
              (1 - Real.cos (γ * ((j1 a0 - j1 c) * ε1 + (j2 b - j2 d) * ε2))) :=
        Finset.single_le_sum
          (fun c _ => Finset.sum_nonneg fun b _ => Finset.sum_nonneg fun d _ =>
            hTermNonneg a0 c b d)
          (Finset.mem_univ c0)
      have hLe1 :
          (∑ c : Fin N1, ∑ b : Fin N2, ∑ d : Fin N2,
            w a0 b * w c d *
              (1 - Real.cos (γ * ((j1 a0 - j1 c) * ε1 + (j2 b - j2 d) * ε2)))) ≤
          ∑ a : Fin N1, ∑ c : Fin N1, ∑ b : Fin N2, ∑ d : Fin N2,
            w a b * w c d *
              (1 - Real.cos (γ * ((j1 a - j1 c) * ε1 + (j2 b - j2 d) * ε2))) :=
        Finset.single_le_sum
          (fun a _ => Finset.sum_nonneg fun c _ => Finset.sum_nonneg fun b _ =>
            Finset.sum_nonneg fun d _ => hTermNonneg a c b d)
          (Finset.mem_univ a0)
      linarith

/-! ## Section 2: Barbero-Immirzi `γ` Slope Recovery & Hinge-Decoupling Phase Separation -/

/-- Two-hinge coupled unwrapped linear Regge phase `Φ(j₁, j₂; ε₁, ε₂, γ) = γ (j₁ ε₁ + j₂ ε₂)`. -/
def mhcpReggePhase (j1 j2 ε1 ε2 γ : ℝ) : ℝ :=
  γ * (j1 * ε1 + j2 * ε2)

/-- Headline Theorem 2: Exact Barbero-Immirzi `γ` finite-difference slope recovery of the unwrapped
    linear Regge phase along both interior bulk hinges under nonzero deficit angles
    (`(Φ(j₁+Δj, j₂) - Φ(j₁, j₂)) / (Δj ε₁) = γ` and symmetrically for hinge 2), exact linearity in
    `γ`, and exact nonzero unwrapped linear Regge phase-discrepancy separation when hinge 2 is
    sign-flipped (`ε₂ ↦ -ε₂`) or frozen (`j₂ ↦ j₂*`). -/
theorem thm_mhcp_barbero_immirzi_scaling_and_hinge_decoupling_separation :
    (∀ j1 j2 ε1 ε2 γ dj : ℝ, dj ≠ 0 → ε1 ≠ 0 →
      (mhcpReggePhase (j1 + dj) j2 ε1 ε2 γ - mhcpReggePhase j1 j2 ε1 ε2 γ) / (dj * ε1) = γ) ∧
    (∀ j1 j2 ε1 ε2 γ dj : ℝ, dj ≠ 0 → ε2 ≠ 0 →
      (mhcpReggePhase j1 (j2 + dj) ε1 ε2 γ - mhcpReggePhase j1 j2 ε1 ε2 γ) / (dj * ε2) = γ) ∧
    (∀ j1 j2 ε1 ε2 γ1 γ2 : ℝ,
      mhcpReggePhase j1 j2 ε1 ε2 (γ1 + γ2) =
        mhcpReggePhase j1 j2 ε1 ε2 γ1 + mhcpReggePhase j1 j2 ε1 ε2 γ2 ∧
      mhcpReggePhase j1 j2 ε1 ε2 0 = 0) ∧
    (∀ j1 j2 j2star ε1 ε2 γ : ℝ,
      mhcpReggePhase j1 j2 ε1 ε2 γ - mhcpReggePhase j1 j2 ε1 (-ε2) γ = 2 * γ * j2 * ε2 ∧
      mhcpReggePhase j1 j2 ε1 ε2 γ - mhcpReggePhase j1 j2star ε1 ε2 γ = γ * (j2 - j2star) * ε2 ∧
      (γ ≠ 0 → j2 ≠ 0 → ε2 ≠ 0 →
        mhcpReggePhase j1 j2 ε1 ε2 γ ≠ mhcpReggePhase j1 j2 ε1 (-ε2) γ) ∧
      (γ ≠ 0 → j2 ≠ j2star → ε2 ≠ 0 →
        mhcpReggePhase j1 j2 ε1 ε2 γ ≠ mhcpReggePhase j1 j2star ε1 ε2 γ)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro j1 j2 ε1 ε2 γ dj hdj he1
    unfold mhcpReggePhase
    field_simp
    ring
  · intro j1 j2 ε1 ε2 γ dj hdj he2
    unfold mhcpReggePhase
    field_simp
    ring
  · intro j1 j2 ε1 ε2 γ1 γ2
    unfold mhcpReggePhase
    exact ⟨by ring, by ring⟩
  · intro j1 j2 j2star ε1 ε2 γ
    unfold mhcpReggePhase
    refine ⟨by ring, by ring, ?_, ?_⟩
    · intro hγ hj2 he2 hEq
      have hMul : 2 * γ * j2 * ε2 = 0 := by linarith
      have h2 : (2 : ℝ) ≠ 0 := by norm_num
      have hProd : 2 * γ * j2 * ε2 ≠ 0 :=
        mul_ne_zero (mul_ne_zero (mul_ne_zero h2 hγ) hj2) he2
      exact hProd hMul
    · intro hγ hjne he2 hEq
      have hSub : j2 - j2star ≠ 0 := sub_ne_zero.mpr hjne
      have hMul : γ * (j2 - j2star) * ε2 = 0 := by linarith
      have hProd : γ * (j2 - j2star) * ε2 ≠ 0 := mul_ne_zero (mul_ne_zero hγ hSub) he2
      exact hProd hMul

/-! ## Section 3: Exact Cyclotomic `ℤ[ζ₉]` Qutrit Unitary Scrambling Beat Closure -/

/-- Exact element `c0 + c1 ζ₉ + c2 ζ₉² + c3 ζ₉³ + c4 ζ₉⁴ + c5 ζ₉⁵` of `ℤ[ζ₉] = ℤ[x]/(x⁶ + x³ + 1)`. -/
structure MhcpZeta9 where
  c0 : ℤ
  c1 : ℤ
  c2 : ℤ
  c3 : ℤ
  c4 : ℤ
  c5 : ℤ
deriving DecidableEq

/-- Zero in `ℤ[ζ₉]`. -/
def mhcpZ9Zero : MhcpZeta9 := ⟨0, 0, 0, 0, 0, 0⟩

/-- Integer embedding `k ↦ k · 1` in `ℤ[ζ₉]`. -/
def mhcpZ9Int (k : ℤ) : MhcpZeta9 := ⟨k, 0, 0, 0, 0, 0⟩

/-- Addition in `ℤ[ζ₉]`. -/
def mhcpZ9Add (a b : MhcpZeta9) : MhcpZeta9 :=
  ⟨a.c0 + b.c0, a.c1 + b.c1, a.c2 + b.c2, a.c3 + b.c3, a.c4 + b.c4, a.c5 + b.c5⟩

/-- Exact multiplication in `ℤ[ζ₉]` reduced modulo `ζ₉⁶ + ζ₉³ + 1 = 0`. -/
def mhcpZ9Mul (a b : MhcpZeta9) : MhcpZeta9 :=
  let p0 := a.c0 * b.c0
  let p1 := a.c0 * b.c1 + a.c1 * b.c0
  let p2 := a.c0 * b.c2 + a.c1 * b.c1 + a.c2 * b.c0
  let p3 := a.c0 * b.c3 + a.c1 * b.c2 + a.c2 * b.c1 + a.c3 * b.c0
  let p4 := a.c0 * b.c4 + a.c1 * b.c3 + a.c2 * b.c2 + a.c3 * b.c1 + a.c4 * b.c0
  let p5 := a.c0 * b.c5 + a.c1 * b.c4 + a.c2 * b.c3 + a.c3 * b.c2 + a.c4 * b.c1 + a.c5 * b.c0
  let p6 := a.c1 * b.c5 + a.c2 * b.c4 + a.c3 * b.c3 + a.c4 * b.c2 + a.c5 * b.c1
  let p7 := a.c2 * b.c5 + a.c3 * b.c4 + a.c4 * b.c3 + a.c5 * b.c2
  let p8 := a.c3 * b.c5 + a.c4 * b.c4 + a.c5 * b.c3
  let p9 := a.c4 * b.c5 + a.c5 * b.c4
  let p10 := a.c5 * b.c5
  -- Reduction rules modulo x^6 + x^3 + 1:
  --   x^6 = -1 - x^3,  x^7 = -x - x^4,  x^8 = -x^2 - x^5,
  --   x^9 = 1,         x^10 = x
  ⟨p0 - p6 + p9,
   p1 - p7 + p10,
   p2 - p8,
   p3 - p6,
   p4 - p7,
   p5 - p8⟩

/-- Exact power `ζ₉^{e mod 9}` in `ℤ[ζ₉]`. -/
def mhcpZ9Pow (e : ℕ) : MhcpZeta9 :=
  match e % 9 with
  | 0 => ⟨1, 0, 0, 0, 0, 0⟩
  | 1 => ⟨0, 1, 0, 0, 0, 0⟩
  | 2 => ⟨0, 0, 1, 0, 0, 0⟩
  | 3 => ⟨0, 0, 0, 1, 0, 0⟩
  | 4 => ⟨0, 0, 0, 0, 1, 0⟩
  | 5 => ⟨0, 0, 0, 0, 0, 1⟩
  | 6 => ⟨-1, 0, 0, -1, 0, 0⟩
  | 7 => ⟨0, -1, 0, 0, -1, 0⟩
  | _ => ⟨0, 0, -1, 0, 0, -1⟩

/-- Exact Galois complex conjugation `ζ₉^k ↦ ζ₉^{9 - k}` in `ℤ[ζ₉]`. -/
def mhcpZ9Conj (a : MhcpZeta9) : MhcpZeta9 :=
  -- 1 -> 1, z -> z^8 = -z^2 - z^5, z^2 -> z^7 = -z - z^4,
  -- z^3 -> z^6 = -1 - z^3, z^4 -> z^5, z^5 -> z^4
  ⟨a.c0 - a.c3,
   -a.c2,
   -a.c1,
   -a.c3,
   a.c5 - a.c2,
   a.c4 - a.c1⟩

/-- Exact scaled 1-qutrit QFT entry `(√3 F₃)_{a, b} = ω^{a b} = ζ₉^{3 a b} ∈ ℤ[ζ₉]`. -/
def mhcpF3Entry (a b : Fin 3) : MhcpZeta9 :=
  mhcpZ9Pow (3 * (a.val * b.val))

/-- Exact scaled 2-qutrit QFT entry `(3 (F₃ ⊗ F₃))_{(a,b),(c,d)} = ω^{a c + b d} ∈ ℤ[ζ₉]`. -/
def mhcpF3x3Entry (a b c d : Fin 3) : MhcpZeta9 :=
  mhcpZ9Pow (3 * (a.val * c.val + b.val * d.val))

/-- Exact 1-qutrit Gram entry `∑_k conj(√3 F₃)_{k, r} (√3 F₃)_{k, c}` in `ℤ[ζ₉]`. -/
def mhcpF3Gram (r c : Fin 3) : MhcpZeta9 :=
  mhcpZ9Add
    (mhcpZ9Add
      (mhcpZ9Mul (mhcpZ9Conj (mhcpF3Entry 0 r)) (mhcpF3Entry 0 c))
      (mhcpZ9Mul (mhcpZ9Conj (mhcpF3Entry 1 r)) (mhcpF3Entry 1 c)))
    (mhcpZ9Mul (mhcpZ9Conj (mhcpF3Entry 2 r)) (mhcpF3Entry 2 c))

/-- Exact 2-qutrit `CSUM_{0→1}` permutation `|a, b⟩ ↦ |a, (a + b) mod 3⟩`. -/
def mhcpCsum (p : Fin 3 × Fin 3) : Fin 3 × Fin 3 :=
  (p.1, ⟨(p.1.val + p.2.val) % 3, Nat.mod_lt _ (by decide)⟩)

private theorem mhcp_z9_mul_add_right (a b c : MhcpZeta9) :
    mhcpZ9Mul a (mhcpZ9Add b c) = mhcpZ9Add (mhcpZ9Mul a b) (mhcpZ9Mul a c) := by
  cases a; cases b; cases c
  unfold mhcpZ9Mul mhcpZ9Add
  simp only [MhcpZeta9.mk.injEq]
  refine ⟨by ring, by ring, by ring, by ring, by ring, by ring⟩

private theorem mhcp_z9_mul_add_left (a b c : MhcpZeta9) :
    mhcpZ9Mul (mhcpZ9Add a b) c = mhcpZ9Add (mhcpZ9Mul a c) (mhcpZ9Mul b c) := by
  cases a; cases b; cases c
  unfold mhcpZ9Mul mhcpZ9Add
  simp only [MhcpZeta9.mk.injEq]
  refine ⟨by ring, by ring, by ring, by ring, by ring, by ring⟩

private theorem mhcp_z9_mul_comm (a b : MhcpZeta9) :
    mhcpZ9Mul a b = mhcpZ9Mul b a := by
  cases a; cases b
  unfold mhcpZ9Mul
  simp only [MhcpZeta9.mk.injEq]
  refine ⟨by ring, by ring, by ring, by ring, by ring, by ring⟩

private theorem mhcp_z9_mul_assoc (a b c : MhcpZeta9) :
    mhcpZ9Mul (mhcpZ9Mul a b) c = mhcpZ9Mul a (mhcpZ9Mul b c) := by
  cases a; cases b; cases c
  unfold mhcpZ9Mul
  simp only [MhcpZeta9.mk.injEq]
  refine ⟨by ring, by ring, by ring, by ring, by ring, by ring⟩

private theorem mhcp_z9_pow_mod_eq {x y : ℕ} (h : x % 9 = y % 9) :
    mhcpZ9Pow x = mhcpZ9Pow y := by
  unfold mhcpZ9Pow
  rw [h]

private theorem mhcp_z9_pow_add_fin : ∀ a b : Fin 9,
    mhcpZ9Pow (a.val + b.val) = mhcpZ9Mul (mhcpZ9Pow a.val) (mhcpZ9Pow b.val) := by
  decide

private theorem mhcp_z9_pow_add (m n : ℕ) :
    mhcpZ9Pow (m + n) = mhcpZ9Mul (mhcpZ9Pow m) (mhcpZ9Pow n) := by
  let a : Fin 9 := ⟨m % 9, Nat.mod_lt m (by decide)⟩
  let b : Fin 9 := ⟨n % 9, Nat.mod_lt n (by decide)⟩
  have h1 : mhcpZ9Pow (m + n) = mhcpZ9Pow (a.val + b.val) :=
    mhcp_z9_pow_mod_eq (Nat.add_mod m n 9)
  have h2 : mhcpZ9Pow m = mhcpZ9Pow a.val :=
    mhcp_z9_pow_mod_eq (Nat.mod_mod m 9).symm
  have h3 : mhcpZ9Pow n = mhcpZ9Pow b.val :=
    mhcp_z9_pow_mod_eq (Nat.mod_mod n 9).symm
  rw [h1, h2, h3]
  exact mhcp_z9_pow_add_fin a b

private theorem mhcp_z9_conj_mul (a b : MhcpZeta9) :
    mhcpZ9Conj (mhcpZ9Mul a b) = mhcpZ9Mul (mhcpZ9Conj a) (mhcpZ9Conj b) := by
  cases a; cases b
  unfold mhcpZ9Conj mhcpZ9Mul
  simp only [MhcpZeta9.mk.injEq]
  refine ⟨by ring, by ring, by ring, by ring, by ring, by ring⟩

private theorem mhcp_z9_pow_unitary_fin : ∀ r : Fin 9,
    mhcpZ9Mul (mhcpZ9Pow r.val) (mhcpZ9Conj (mhcpZ9Pow r.val)) = mhcpZ9Int 1 := by
  decide

private theorem mhcp_z9_pow_unitary (e : ℕ) :
    mhcpZ9Mul (mhcpZ9Pow e) (mhcpZ9Conj (mhcpZ9Pow e)) = mhcpZ9Int 1 := by
  let r : Fin 9 := ⟨e % 9, Nat.mod_lt e (by decide)⟩
  have hEq : mhcpZ9Pow e = mhcpZ9Pow r.val :=
    mhcp_z9_pow_mod_eq (Nat.mod_mod e 9).symm
  rw [hEq]
  exact mhcp_z9_pow_unitary_fin r

/-- Exact 2-qutrit Gram sum `∑_{k, l : Fin 3} conj(3 F₃⊗F₃)_{(k,l),(r1,r2)} (3 F₃⊗F₃)_{(k,l),(c1,c2)}`. -/
def mhcpF3x3Gram (r1 r2 c1 c2 : Fin 3) : MhcpZeta9 :=
  let rowSum (k : Fin 3) : MhcpZeta9 :=
    mhcpZ9Add
      (mhcpZ9Add
        (mhcpZ9Mul (mhcpZ9Conj (mhcpF3x3Entry k 0 r1 r2)) (mhcpF3x3Entry k 0 c1 c2))
        (mhcpZ9Mul (mhcpZ9Conj (mhcpF3x3Entry k 1 r1 r2)) (mhcpF3x3Entry k 1 c1 c2)))
      (mhcpZ9Mul (mhcpZ9Conj (mhcpF3x3Entry k 2 r1 r2)) (mhcpF3x3Entry k 2 c1 c2))
  mhcpZ9Add (mhcpZ9Add (rowSum 0) (rowSum 1)) (rowSum 2)

private theorem mhcp_f3x3_entry_factor (k l c1 c2 : Fin 3) :
    mhcpF3x3Entry k l c1 c2 = mhcpZ9Mul (mhcpF3Entry k c1) (mhcpF3Entry l c2) := by
  unfold mhcpF3x3Entry mhcpF3Entry
  rw [Nat.mul_add]
  exact mhcp_z9_pow_add (3 * (k.val * c1.val)) (3 * (l.val * c2.val))

private theorem mhcp_f3_gram_exact (r c : Fin 3) :
    mhcpF3Gram r c = if r = c then mhcpZ9Int 3 else mhcpZ9Zero := by
  fin_cases r <;> fin_cases c <;> decide

/-- Headline Theorem 3: Exact integer cyclotomic ring `ℤ[ζ₉] = ℤ[x] / (x⁶ + x³ + 1)` verification
    of the 2-qutrit scrambling beat primitives: proves `Φ₉(ζ₉) = ζ₉⁶ + ζ₉³ + 1 = 0`, `ζ₉⁹ = 1`,
    `ζ₉³ ≠ 1`, universal `ζ₉^e` unitarity `ζ₉^e · conj(ζ₉^e) = 1` for every `e : ℕ`, exact
    `ℤ[ζ₉][1/6]` unitarity of the 2-qutrit Fourier layer `(3 (F₃ ⊗ F₃))† (3 (F₃ ⊗ F₃)) = 9 I₉`
    for all `(r₁, r₂), (c₁, c₂) : Fin 3 × Fin 3` (with zero irrational `√3`), and exact order-3
    bijection `CSUM³ = id` on `Fin 3 × Fin 3`. -/
theorem thm_mhcp_cyclotomic_z9_qutrit_unitary_beat_closure :
    (mhcpZ9Add (mhcpZ9Add (mhcpZ9Pow 6) (mhcpZ9Pow 3)) (mhcpZ9Int 1) = mhcpZ9Zero ∧
      mhcpZ9Pow 9 = mhcpZ9Int 1 ∧
      mhcpZ9Pow 3 ≠ mhcpZ9Int 1) ∧
    (∀ e : ℕ, mhcpZ9Mul (mhcpZ9Pow e) (mhcpZ9Conj (mhcpZ9Pow e)) = mhcpZ9Int 1) ∧
    (∀ r1 r2 c1 c2 : Fin 3,
      mhcpF3x3Gram r1 r2 c1 c2 =
        if r1 = c1 ∧ r2 = c2 then mhcpZ9Int 9 else mhcpZ9Zero) ∧
    (∀ p : Fin 3 × Fin 3, mhcpCsum (mhcpCsum (mhcpCsum p)) = p) := by
  refine ⟨by decide, mhcp_z9_pow_unitary, ?_, ?_⟩
  · intro r1 r2 c1 c2
    have hFactor : mhcpF3x3Gram r1 r2 c1 c2 =
        mhcpZ9Mul (mhcpF3Gram r1 c1) (mhcpF3Gram r2 c2) := by
      unfold mhcpF3x3Gram mhcpF3Gram
      simp only [mhcp_f3x3_entry_factor, mhcp_z9_conj_mul]
      have hTerm : ∀ k l : Fin 3,
          mhcpZ9Mul
            (mhcpZ9Mul (mhcpZ9Conj (mhcpF3Entry k r1)) (mhcpZ9Conj (mhcpF3Entry l r2)))
            (mhcpZ9Mul (mhcpF3Entry k c1) (mhcpF3Entry l c2)) =
          mhcpZ9Mul
            (mhcpZ9Mul (mhcpZ9Conj (mhcpF3Entry k r1)) (mhcpF3Entry k c1))
            (mhcpZ9Mul (mhcpZ9Conj (mhcpF3Entry l r2)) (mhcpF3Entry l c2)) := by
        intro k l
        rw [mhcp_z9_mul_assoc, ← mhcp_z9_mul_assoc (mhcpZ9Conj (mhcpF3Entry l r2)),
          mhcp_z9_mul_comm (mhcpZ9Conj (mhcpF3Entry l r2)) (mhcpF3Entry k c1),
          mhcp_z9_mul_assoc, ← mhcp_z9_mul_assoc]
      simp only [hTerm, ← mhcp_z9_mul_add_right, ← mhcp_z9_mul_add_left]
    rw [hFactor, mhcp_f3_gram_exact r1 c1, mhcp_f3_gram_exact r2 c2]
    by_cases h1 : r1 = c1 <;> by_cases h2 : r2 = c2 <;> simp [h1, h2] <;> decide
  · intro ⟨a, b⟩
    fin_cases a <;> fin_cases b <;> decide

/-! ## Section 4: `{3,4,3,4}` Exponential Hyperbolic Sink Growth & Unitary Page-Curve Turnover -/

/-- Exact unitary Page upper-envelope entropy `S_env(N, d, t) = min(t, N - t) * ln d`. -/
noncomputable def mhcpPageEnvelope (N d t : ℕ) : ℝ :=
  ((Nat.min t (N - t) : ℕ) : ℝ) * Real.log (d : ℝ)

/-- Non-turning thermal Hawking entropy `S_Hawk(d, t) = t * ln d`. -/
noncomputable def mhcpHawkingCurve (d t : ℕ) : ℝ :=
  (t : ℝ) * Real.log (d : ℝ)

/-- Diagonal von Neumann entropy `S(p) = -∑_i p_i ln p_i` (with Mathlib's `0 * log 0 = 0`). -/
noncomputable def mhcpVnEntropy {n : ℕ} (p : Fin n → ℝ) : ℝ :=
  -∑ i : Fin n, p i * Real.log (p i)

/-- Pure computational-basis spectrum `p_0 = 1, p_{i > 0} = 0` on `Fin (n + 1)`. -/
def mhcpPureBasisSpec (n : ℕ) : Fin (n + 1) → ℝ :=
  fun i => if i.val = 0 then 1 else 0

private theorem mhcp_hyperbolic_growth (V : ℕ → ℕ)
    (h1 : V 1 = 24) (hStep : ∀ d : ℕ, 1 ≤ d → 18 * V d ≤ V (d + 1)) :
    ∀ d : ℕ, 1 ≤ d → 24 * 18 ^ (d - 1) ≤ V d := by
  intro d hd
  induction d with
  | zero => omega
  | succ k ih =>
    cases k with
    | zero =>
      simp [h1]
    | succ m =>
      have hk : 1 ≤ m + 1 := by omega
      have hPrev : 24 * 18 ^ m ≤ V (m + 1) := by
        simpa using ih hk
      have hNext : 18 * V (m + 1) ≤ V (m + 2) := hStep (m + 1) hk
      have hMul : 18 * (24 * 18 ^ m) ≤ 18 * V (m + 1) := Nat.mul_le_mul_left 18 hPrev
      have hPow : 24 * 18 ^ (m + 1) = 18 * (24 * 18 ^ m) := by ring
      have hSub : m + 1 + 1 - 1 = m + 1 := by omega
      rw [hSub, hPow]
      exact le_trans hMul hNext

/-- Headline Theorem 4: Proves the exact `{3,4,3,4}` exponential hyperbolic bath lower bound
    `V(D) ≥ 18^D` and echo-dilution bound `1 / V(D) ≤ 1 / 18^D` for all `D ≥ 0` (together with
    `V(D) ≥ 24 · 18^{D - 1}` for all `D ≥ 1`), paired with the exact unitary `N`-qudit Page-curve
    envelope turnover theorem (vanishing at `t = 0` and complete evaporation `t = N`, exact
    midpoint symmetry `S(N - t) = S(t)`, global peak at `t = N / 2`, strict `N ln d` gap against
    the non-turning Hawking curve at `t = N`) and exact zero von Neumann entropy for any pure
    basis state. -/
theorem thm_mhcp_hyperbolic_sink_growth_and_unitary_page_turnover :
    (∀ (V : ℕ → ℕ),
      V 0 = 1 →
      V 1 = 24 →
      (∀ d : ℕ, 1 ≤ d → 18 * V d ≤ V (d + 1)) →
      ∀ d : ℕ,
        (1 ≤ d → 24 * 18 ^ (d - 1) ≤ V d) ∧
        18 ^ d ≤ V d ∧
        (1 : ℝ) / (V d : ℝ) ≤ (1 : ℝ) / ((18 : ℝ) ^ d)) ∧
    (∀ (N d : ℕ), 2 ≤ N → 2 ≤ d →
      mhcpPageEnvelope N d 0 = 0 ∧
      mhcpPageEnvelope N d N = 0 ∧
      (∀ t : ℕ, t ≤ N → mhcpPageEnvelope N d (N - t) = mhcpPageEnvelope N d t) ∧
      (∀ t : ℕ, t ≤ N → mhcpPageEnvelope N d t ≤ mhcpPageEnvelope N d (N / 2)) ∧
      (0 < mhcpPageEnvelope N d (N / 2)) ∧
      (mhcpHawkingCurve d N - mhcpPageEnvelope N d N = (N : ℝ) * Real.log (d : ℝ)) ∧
      (0 < mhcpHawkingCurve d N - mhcpPageEnvelope N d N)) ∧
    (∀ n : ℕ, mhcpVnEntropy (mhcpPureBasisSpec n) = 0) := by
  refine ⟨?_, ?_, ?_⟩
  · intro V h0 h1 hStep d
    cases d with
    | zero =>
      refine ⟨fun hd => by omega, ?_, ?_⟩
      · rw [h0]; norm_num
      · rw [h0]; norm_num
    | succ k =>
      have hd : 1 ≤ k + 1 := by omega
      have h24 : 24 * 18 ^ ((k + 1) - 1) ≤ V (k + 1) := mhcp_hyperbolic_growth V h1 hStep (k + 1) hd
      have hPowEq : 18 ^ (k + 1) = 18 * 18 ^ ((k + 1) - 1) := by
        simp [pow_succ, mul_comm]
      have h18 : 18 ^ (k + 1) ≤ V (k + 1) := by
        rw [hPowEq]
        exact le_trans (Nat.mul_le_mul_right _ (by decide : 18 ≤ 24)) h24
      have h18Pos : (0 : ℝ) < (18 : ℝ) ^ (k + 1) := by positivity
      have h18LeR : (18 : ℝ) ^ (k + 1) ≤ (V (k + 1) : ℝ) := by
        have hCast : ((18 ^ (k + 1) : ℕ) : ℝ) ≤ (V (k + 1) : ℝ) := by exact_mod_cast h18
        simpa using hCast
      have hDiv : (1 : ℝ) / (V (k + 1) : ℝ) ≤ (1 : ℝ) / ((18 : ℝ) ^ (k + 1)) :=
        one_div_le_one_div_of_le h18Pos h18LeR
      exact ⟨fun _ => h24, h18, hDiv⟩
  · intro N d hN hd
    have hdGt1 : (1 : ℝ) < (d : ℝ) := by exact_mod_cast (by omega : 1 < d)
    have hLogPos : 0 < Real.log (d : ℝ) := Real.log_pos hdGt1
    have hZero : mhcpPageEnvelope N d 0 = 0 := by
      unfold mhcpPageEnvelope
      simp
    have hEnd : mhcpPageEnvelope N d N = 0 := by
      unfold mhcpPageEnvelope
      simp
    have hSym : ∀ t : ℕ, t ≤ N → mhcpPageEnvelope N d (N - t) = mhcpPageEnvelope N d t := by
      intro t ht
      unfold mhcpPageEnvelope
      have hMin : Nat.min (N - t) (N - (N - t)) = Nat.min t (N - t) := by
        simp only [Nat.min_def]
        split <;> split <;> omega
      rw [hMin]
    have hPeak : ∀ t : ℕ, t ≤ N → mhcpPageEnvelope N d t ≤ mhcpPageEnvelope N d (N / 2) := by
      intro t ht
      unfold mhcpPageEnvelope
      have hMinLe : Nat.min t (N - t) ≤ Nat.min (N / 2) (N - N / 2) := by
        simp only [Nat.min_def]
        split <;> split <;> omega
      have hMinR : ((Nat.min t (N - t) : ℕ) : ℝ) ≤ ((Nat.min (N / 2) (N - N / 2) : ℕ) : ℝ) := by
        exact_mod_cast hMinLe
      exact mul_le_mul_of_nonneg_right hMinR (le_of_lt hLogPos)
    have hPeakPos : 0 < mhcpPageEnvelope N d (N / 2) := by
      unfold mhcpPageEnvelope
      have hMinPos : 0 < Nat.min (N / 2) (N - N / 2) := by
        simp only [Nat.min_def]
        split <;> omega
      have hMinPosR : (0 : ℝ) < ((Nat.min (N / 2) (N - N / 2) : ℕ) : ℝ) := by
        exact_mod_cast hMinPos
      exact mul_pos hMinPosR hLogPos
    have hGap : mhcpHawkingCurve d N - mhcpPageEnvelope N d N = (N : ℝ) * Real.log (d : ℝ) := by
      unfold mhcpHawkingCurve
      rw [hEnd, sub_zero]
    have hGapPos : 0 < mhcpHawkingCurve d N - mhcpPageEnvelope N d N := by
      rw [hGap]
      have hNPos : (0 : ℝ) < (N : ℝ) := by exact_mod_cast (by omega : 0 < N)
      exact mul_pos hNPos hLogPos
    exact ⟨hZero, hEnd, hSym, hPeak, hPeakPos, hGap, hGapPos⟩
  · intro n
    unfold mhcpVnEntropy mhcpPureBasisSpec
    have hSum : (∑ i : Fin (n + 1),
        (if i.val = 0 then (1 : ℝ) else 0) * Real.log (if i.val = 0 then (1 : ℝ) else 0)) = 0 := by
      refine Finset.sum_eq_zero fun i _ => ?_
      by_cases hi : i.val = 0
      · simp [hi, Real.log_one]
      · simp [hi]
    rw [hSum, neg_zero]

/-! ## Section 5: Hayden-Preskill Rotated Petz Recovery Algebra & Decoupling Lower Bound -/

/-- Random-guess entanglement fidelity floor `1 / d²` for a `d`-dimensional diary (`1/9` for qutrits). -/
noncomputable def mhcpRandomGuessFloor (d : ℕ) : ℝ :=
  1 / ((d : ℝ) ^ 2)

/-- Universal Junge-Renner-Sutter-Wilde-Winter (2018) twirling probability density
    `β₀(t) = (π / 2) / (cosh(π t) + 1)`. -/
noncomputable def mhcpJrswBeta0 (t : ℝ) : ℝ :=
  (Real.pi / 2) / (Real.cosh (Real.pi * t) + 1)

/-- Exponential decoupling recovery lower bound `F_lb(I) = exp(-I)`. -/
noncomputable def mhcpExpRecoveryBound (I : ℝ) : ℝ :=
  Real.exp (-I)

/-- Rotated Petz modular weight `λ^{-(1 - i t) / 2} = λ^{-1/2} · (cos((t/2) ln λ) + i sin((t/2) ln λ))`. -/
noncomputable def mhcpRotPetzWeight (lam t : ℝ) : ℂ :=
  ⟨lam.sqrt⁻¹ * Real.cos ((t / 2) * Real.log lam),
   lam.sqrt⁻¹ * Real.sin ((t / 2) * Real.log lam)⟩

/-- Headline Theorem 5: Proves the exact Hayden-Preskill rotated-Petz recovery algebra:
    (1) the random-guess floor `1 / d²` lies strictly in `(0, 1)` for every `d ≥ 2` (`1 / 9` for
    qutrits `d = 3`);
    (2) the universal Junge-Renner-Sutter-Wilde-Winter twirling density
    `β₀(t) = (π / 2) / (cosh(π t) + 1)` is strictly positive, even (`β₀(-t) = β₀(t)`), equals
    `π / 4` at `t = 0`, and obeys `β₀(t) ≤ π / 4` for all `t : ℝ`;
    (3) the exponential decoupling lower bound `F_lb(I) = exp(-I)` lies in `(0, 1]` for `I ≥ 0`,
    achieves exact unit fidelity `F_lb(0) = 1` at complete decoupling, and strictly separates
    post-Page (`I_post < I_pre`) from pre-Page recovery;
    (4) the rotated Petz modular weight `λ^{-(1 - i t) / 2}` satisfies the exact `t`-independent
    support trace-preservation identity `‖λ^{-(1 - i t) / 2}‖² · λ = 1` for every `λ > 0` and
    every rotation angle `t : ℝ`. -/
theorem thm_mhcp_hayden_preskill_petz_fidelity_and_decoupling_bound :
    (∀ d : ℕ, 2 ≤ d →
      0 < mhcpRandomGuessFloor d ∧
      mhcpRandomGuessFloor d < 1 ∧
      mhcpRandomGuessFloor 3 = 1 / 9) ∧
    (∀ t : ℝ,
      0 < mhcpJrswBeta0 t ∧
      mhcpJrswBeta0 (-t) = mhcpJrswBeta0 t ∧
      mhcpJrswBeta0 0 = Real.pi / 4 ∧
      mhcpJrswBeta0 t ≤ Real.pi / 4) ∧
    (∀ I : ℝ, 0 ≤ I →
      0 < mhcpExpRecoveryBound I ∧
      mhcpExpRecoveryBound I ≤ 1 ∧
      mhcpExpRecoveryBound 0 = 1) ∧
    (∀ Ipost Ipre : ℝ, Ipost < Ipre →
      mhcpExpRecoveryBound Ipre < mhcpExpRecoveryBound Ipost) ∧
    (∀ lam t : ℝ, 0 < lam →
      Complex.normSq (mhcpRotPetzWeight lam t) * lam = 1) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro d hd
    have hdPos : (0 : ℝ) < (d : ℝ) := by exact_mod_cast (by omega : 0 < d)
    have hdGe2 : (2 : ℝ) ≤ (d : ℝ) := by exact_mod_cast hd
    have hdSqGt1 : (1 : ℝ) < (d : ℝ) ^ 2 := by nlinarith
    refine ⟨?_, ?_, ?_⟩
    · unfold mhcpRandomGuessFloor
      positivity
    · unfold mhcpRandomGuessFloor
      rw [div_lt_one (by positivity : (0 : ℝ) < (d : ℝ) ^ 2)]
      exact hdSqGt1
    · unfold mhcpRandomGuessFloor
      norm_num
  · intro t
    have hpi : 0 < Real.pi := Real.pi_pos
    have hCoshGe1 : 1 ≤ Real.cosh (Real.pi * t) := by
      rw [Real.cosh_eq, Real.exp_neg]
      have hPos : 0 < Real.exp (Real.pi * t) := Real.exp_pos (Real.pi * t)
      have hNe : Real.exp (Real.pi * t) ≠ 0 := ne_of_gt hPos
      have hSq : 0 ≤ (Real.exp (Real.pi * t) - 1) ^ 2 := sq_nonneg _
      have hMul : 2 * Real.exp (Real.pi * t) ≤ Real.exp (Real.pi * t) * Real.exp (Real.pi * t) + 1 := by
        nlinarith
      have hSum : 2 ≤ Real.exp (Real.pi * t) + (Real.exp (Real.pi * t))⁻¹ := by
        have hDiv : (2 * Real.exp (Real.pi * t)) / Real.exp (Real.pi * t) ≤
            (Real.exp (Real.pi * t) * Real.exp (Real.pi * t) + 1) / Real.exp (Real.pi * t) :=
          div_le_div_of_nonneg_right hMul (le_of_lt hPos)
        have hL : (2 * Real.exp (Real.pi * t)) / Real.exp (Real.pi * t) = 2 := by field_simp
        have hR : (Real.exp (Real.pi * t) * Real.exp (Real.pi * t) + 1) / Real.exp (Real.pi * t) =
            Real.exp (Real.pi * t) + (Real.exp (Real.pi * t))⁻¹ := by field_simp
        linarith
      linarith
    have hDenPos : 0 < Real.cosh (Real.pi * t) + 1 := by linarith
    refine ⟨?_, ?_, ?_, ?_⟩
    · unfold mhcpJrswBeta0
      exact div_pos (by linarith) hDenPos
    · unfold mhcpJrswBeta0
      have hArg : Real.pi * (-t) = -(Real.pi * t) := by ring
      rw [hArg, Real.cosh_neg]
    · unfold mhcpJrswBeta0
      rw [mul_zero, Real.cosh_zero]
      ring
    · unfold mhcpJrswBeta0
      have hDenGe2 : (2 : ℝ) ≤ Real.cosh (Real.pi * t) + 1 := by linarith
      have hPiHalfNonneg : 0 ≤ Real.pi / 2 := by linarith
      have hDiv : (Real.pi / 2) / (Real.cosh (Real.pi * t) + 1) ≤ (Real.pi / 2) / 2 :=
        div_le_div_of_nonneg_left hPiHalfNonneg (by norm_num) hDenGe2
      linarith
  · intro I hI
    unfold mhcpExpRecoveryBound
    refine ⟨Real.exp_pos (-I), ?_, by simp⟩
    exact Real.exp_le_one_iff.mpr (by linarith)
  · intro Ipost Ipre hLt
    unfold mhcpExpRecoveryBound
    exact Real.exp_lt_exp.mpr (by linarith)
  · intro lam t hLam
    unfold mhcpRotPetzWeight
    rw [Complex.normSq_apply]
    have hTrig :
        Real.cos ((t / 2) * Real.log lam) * Real.cos ((t / 2) * Real.log lam) +
          Real.sin ((t / 2) * Real.log lam) * Real.sin ((t / 2) * Real.log lam) = 1 := by
      have h := Real.cos_sq_add_sin_sq ((t / 2) * Real.log lam)
      simpa [sq] using h
    have hFactor :
        (lam.sqrt⁻¹ * Real.cos ((t / 2) * Real.log lam) *
            (lam.sqrt⁻¹ * Real.cos ((t / 2) * Real.log lam)) +
          lam.sqrt⁻¹ * Real.sin ((t / 2) * Real.log lam) *
            (lam.sqrt⁻¹ * Real.sin ((t / 2) * Real.log lam))) * lam =
        (lam.sqrt⁻¹ * lam.sqrt⁻¹ * lam) *
          (Real.cos ((t / 2) * Real.log lam) * Real.cos ((t / 2) * Real.log lam) +
            Real.sin ((t / 2) * Real.log lam) * Real.sin ((t / 2) * Real.log lam)) := by
      ring
    rw [hFactor, hTrig, mul_one]
    have hSqrtPos : 0 < Real.sqrt lam := Real.sqrt_pos.mpr hLam
    have hSqrtNe : Real.sqrt lam ≠ 0 := ne_of_gt hSqrtPos
    have hSq : Real.sqrt lam * Real.sqrt lam = lam := Real.mul_self_sqrt (le_of_lt hLam)
    calc
      (Real.sqrt lam)⁻¹ * (Real.sqrt lam)⁻¹ * lam
          = (Real.sqrt lam)⁻¹ * (Real.sqrt lam)⁻¹ * (Real.sqrt lam * Real.sqrt lam) := by rw [hSq]
      _ = ((Real.sqrt lam)⁻¹ * Real.sqrt lam) * ((Real.sqrt lam)⁻¹ * Real.sqrt lam) := by ring
      _ = 1 * 1 := by rw [inv_mul_cancel₀ hSqrtNe]
      _ = 1 := by ring

end MultiHingeCurvedEPRLAndPageDynamics
end Vibe

end
