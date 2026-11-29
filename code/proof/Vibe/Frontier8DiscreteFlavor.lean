module

public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Bounds
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Data.Matrix.Basic
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Mathlib.LinearAlgebra.UnitaryGroup
public import Vibe.FrontierUVFlavorExperience
public import Vibe.StandardModelMathlib

import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Phase 8 Frontier `F-4` — Discrete-Geometry Quark/Lepton Mixing, CKM CP Phase, PMNS Sum Rules & Look-Elsewhere Audit

Lean `4.35.0` + Mathlib `v4.35.0` formalization extending `Vibe.FrontierUVFlavorExperience`
and `Vibe.FlavorAndHiggsClosure` without duplicating prior theorems.

Headline theorems (`0 sorry`, `0 axiom`, `0 native_decide`, `0 open Classical`):
1. `Vibe.Frontier8.thm_f8_fl_jarlskog_rephasing_and_real_nogo`:
   - Exact `3 × 3` Jarlskog CP-violation invariant `J_CP(V) = Im(V_us V_cb conj(V_ub) conj(V_cs))`
     over `Matrix (Fin 3) (Fin 3) ℂ`.
   - Exact invariance under ALL `6` quark-field rephasings `V_{ij} ↦ e^{i(φ_i - ψ_j)} V_{ij}`.
   - Exact real-matrix CP no-go: `J_CP(V) = 0` for EVERY matrix with `Im V_{ij} = 0` (including
     every real orthogonal `O(3)` matrix), paired with an explicit complex CP-violating witness.
2. `Vibe.Frontier8.thm_f8_fl_wolfenstein_unitarity_and_pdg_bracket`:
   - Exact Jarlskog evaluation on the `O(λ^3)` Wolfenstein matrix `V_W(λ, A, ρ, η)`:
     `J_CP(V_W) = A^2 λ^6 η (1 - λ^2 / 2)` with exact `O(λ^8)` residual `-(A^2 λ^8 η / 2)`.
   - Exact unitarity triangle closure `V_ud V_ub^* + V_cd V_cb^* + V_td V_tb^* = 0` and row
     orthogonality for EVERY `V ∈ Matrix.unitaryGroup (Fin 3) ℂ`.
   - Exact PDG Wolfenstein benchmark certification at `λ = 225/1000, A = 826/1000, ρ = 159/1000,
     η = 348/1000`: both leading `A^2 λ^6 η` and exact `J_CP(V_W)` lie strictly in `(2.9e-5, 3.3e-5)`.
3. `Vibe.Frontier8.thm_f8_fl_zeta18_cyclotomic_cp_phase`:
   - Exact ring embedding `ζ_18 = -(ζ_9^5) ∈ ℤ[ζ_9]` (`ζ_18^18 = 1`, `ζ_9^9 = 1`).
   - Exact CP-active cyclotomic angles: `Im(ζ_18^3) = sin(π/3) = √3/2 > 86/100` (`60°`),
     `Im(ζ_18^4) = sin(4π/9) = cos(π/18) > 98/100` (`80°`), and `i ζ_18^* = e^{7 i π / 18}`
     (`70°`, within `1.3°` of PDG `δ_CKM ≈ 68.7°`) with exact analytic lower bound
     `sin(7π/18) = cos(π/9) > 93/100`.
4. `Vibe.Frontier8.thm_f8_fl_nni_cabibbo_interference_sum_rule`:
   - Exact `2 × 2` complex NNI/Fritzsch mixing product `V_2 = R_uᵀ diag(1, e^{i φ}) R_d ∈ U(2)`.
   - Exact Cabibbo modulus-squared interference law
     `|V_us|^2 = c_u^2 s_d^2 + s_u^2 c_d^2 - 2 c_u s_u c_d s_d cos φ` and leading Fritzsch law
     `|√(m_d/m_s) - e^{i φ} √(m_u/m_c)|^2 = m_d/m_s + m_u/m_c - 2 √(m_d m_u / (m_s m_c)) cos φ`.
   - Exact PDG Cabibbo-window certificates at `φ = π/2` (`m_d/m_s = 1/19`), `Z_18` phase
     `φ = 4π/9` (`80°`, `m_d/m_s = 1/18`), and `70°` phase `φ = 7π/18` (`m_d/m_s = 1/17`),
     showing up-sector complex interference shifts `|V_us|` cleanly into the PDG `0.2250` band.
5. `Vibe.Frontier8.thm_f8_fl_tbm_obstruction_and_cabibbo_reactor_sum_rule`:
   - Exact `3 × 3` Tribimaximal matrix `U_TBM` orthogonality (`U_TBMᵀ U_TBM = 1`, `U_TBM U_TBMᵀ = 1`,
     `det U_TBM = 1`), exact TBM predictions (`sin^2 θ_12 = 1/3`, `sin^2 θ_23 = 1/2`, `sin^2 θ_13 = 0`),
     and exact Daya Bay reactor-angle obstruction (`0 < 2/100`).
   - Exact `3 × 3` charged-lepton Cabibbo-corrected PMNS matrix `U_PMNS = U_e(θ_e, φ)ᴴ U_TBM ∈ U(3)`
     satisfying the exact Cabibbo-reactor sum rule `|U_{e3}|^2 = sin^2 θ_e / 2` (independent of `φ`),
     exact leptonic Jarlskog invariant `J_PMNS = -(cos θ_e sin θ_e sin φ) / 6`, and exact reactor
     clearance `(22/1000) < (225/1000)^2 / 2 < (26/1000)` and `(√(1/20))^2 / 2 = 1/40`.
6. `Vibe.Frontier8.thm_f8_fl_parameter_compression_and_moduli_audit`:
   - Exact degree-of-freedom accounting bridged directly to `Vibe.Frontier.smFlavorObs` (`19 = 11 + 8`):
     discrete `ℤ_18` phase quantization compresses `19 → 17` (`2 → 0` continuous phases), adding
     `5` geometric texture constraints (`GST + TBM(θ_12, θ_23) + Cabibbo-reactor + Koide`) compresses
     `19 → 12` continuous moduli, with `12 > 0` certifying the Tier C empirical moduli floor.
   - Exact look-elsewhere discrete phase-grid null probability theorem `p_0 = 2 ε / Δ`: on a `20°`
     `ℤ_18` grid, a `1.3°` residual (`70°` vs `68.7°`) has single-trial null `p_0 = 13/100 > 1/10`,
     and an `8.7°` residual (`60°`/`80°` vs `68.7°`) has `p_0 = 87/100 > 4/5`.

**Honest Epistemic Scope:** All six theorems below are exact Tier A algebraic/analytic theorems
in Lean `4.35.0`. Numerical `3 × 3` NNI/Fritzsch discrete-phase sweeps, exact `W(F_4)/2T/S_4/A_4`
subgroup Clebsch-Gordan scans, and multi-core `100,000`-trial look-elsewhere permutation controls
live at Tier B in `code/compute/frontiers/flavor-discrete-rust/` and
`test/verify/frontier8-discrete-flavor-ckm.ts`. Dynamically deriving the remaining continuous
Yukawa mass-scale ratios from bare `U` remains Tier C open.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Frontier8

open Matrix

/-! ## Section 0: Unit-Circle Phase Helper `phaseC θ = exp(i θ)` -/

/-- Unit-modulus complex phase `e^{i θ} = Complex.exp (θ * I)`. -/
noncomputable def phaseC (θ : ℝ) : ℂ :=
  Complex.exp ((θ : ℂ) * Complex.I)

private theorem phaseC_eq (θ : ℝ) :
    phaseC θ = (Real.cos θ : ℂ) + (Real.sin θ : ℂ) * Complex.I := by
  unfold phaseC
  rw [Complex.exp_mul_I, ← Complex.ofReal_cos, ← Complex.ofReal_sin]

private theorem phaseC_re (θ : ℝ) : (phaseC θ).re = Real.cos θ := by
  rw [phaseC_eq]
  simp only [Complex.add_re, Complex.mul_re, Complex.ofReal_re, Complex.ofReal_im,
    Complex.I_re, Complex.I_im]
  ring

private theorem phaseC_im (θ : ℝ) : (phaseC θ).im = Real.sin θ := by
  rw [phaseC_eq]
  simp only [Complex.add_im, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im,
    Complex.I_re, Complex.I_im]
  ring

private theorem phaseC_conj (θ : ℝ) : starRingEnd ℂ (phaseC θ) = phaseC (-θ) := by
  rw [phaseC_eq, phaseC_eq]
  simp only [map_add, map_mul, Complex.conj_ofReal, Complex.conj_I, Real.cos_neg, Real.sin_neg,
    Complex.ofReal_neg]
  ring

private theorem phaseC_mul (a b : ℝ) : phaseC a * phaseC b = phaseC (a + b) := by
  unfold phaseC
  rw [← Complex.exp_add]
  congr 1
  push_cast
  ring

private theorem phaseC_zero : phaseC 0 = 1 := by
  unfold phaseC
  simp

private theorem phaseC_pow (θ : ℝ) (n : ℕ) : (phaseC θ) ^ n = phaseC ((n : ℝ) * θ) := by
  unfold phaseC
  rw [← Complex.exp_nat_mul]
  congr 1
  push_cast
  ring

private theorem phaseC_mul_neg (φ : ℝ) : phaseC φ * phaseC (-φ) = 1 := by
  rw [phaseC_mul]
  have h0 : φ + -φ = 0 := by ring
  rw [h0, phaseC_zero]

private theorem phaseC_neg_mul (φ : ℝ) : phaseC (-φ) * phaseC φ = 1 := by
  rw [mul_comm, phaseC_mul_neg]

private theorem phaseC_mul_conj (θ : ℝ) : phaseC θ * starRingEnd ℂ (phaseC θ) = 1 := by
  rw [phaseC_conj, phaseC_mul_neg]

private theorem phaseC_conj_mul (θ : ℝ) : starRingEnd ℂ (phaseC θ) * phaseC θ = 1 := by
  rw [mul_comm, phaseC_mul_conj]

private theorem phaseC_normSq (θ : ℝ) : Complex.normSq (phaseC θ) = 1 := by
  rw [Complex.normSq_apply, phaseC_re, phaseC_im]
  have h := Real.cos_sq_add_sin_sq θ
  nlinarith


/-! ## Section 1: Exact `3 × 3` Jarlskog CP-Violation Invariant & Real-Matrix No-Go -/

/-- Exact `3 × 3` Jarlskog CP-violation invariant `J_CP(V) = Im(V_01 V_12 V_02^* V_11^*)`. -/
noncomputable def jarlskogCP (V : Matrix (Fin 3) (Fin 3) ℂ) : ℝ :=
  (V 0 1 * V 1 2 * starRingEnd ℂ (V 0 2) * starRingEnd ℂ (V 1 1)).im

/-- General `6`-parameter quark-field rephasing `V_{ij} ↦ e^{i(φ_i - ψ_j)} V_{ij}`. -/
noncomputable def rephase3 (φ ψ : Fin 3 → ℝ) (V : Matrix (Fin 3) (Fin 3) ℂ) :
    Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.of fun i j => phaseC (φ i - ψ j) * V i j

/-- Explicit `3 × 3` complex matrix witnessing strictly nonzero Jarlskog invariant (`J = -1`). -/
noncomputable def cpWitnessMat : Matrix (Fin 3) (Fin 3) ℂ :=
  !![1, 1, Complex.I;
     0, 1, 1;
     0, 0, 1]

/-- Headline 1 (`F-4` — Exact `3 × 3` Jarlskog CP Rephasing Invariance & Real-Matrix No-Go):
    1. For EVERY `V : Matrix (Fin 3) (Fin 3) ℂ` and ALL `6` field rephasing angles
       `φ ψ : Fin 3 → ℝ`, `jarlskogCP (rephase3 φ ψ V) = jarlskogCP V`.
    2. For EVERY `V : Matrix (Fin 3) (Fin 3) ℂ` with real entries (`∀ i j, (V i j).im = 0`),
       `jarlskogCP V = 0`, and in particular `jarlskogCP (ofRealHom.mapMatrix R) = 0` for
       EVERY real matrix `R : Matrix (Fin 3) (Fin 3) ℝ` (including every `O(3)` matrix).
    3. Complex phases are strictly necessary and sufficient for nonzero `J_CP`: the explicit
       witness `cpWitnessMat` satisfies `jarlskogCP cpWitnessMat = -1 ≠ 0`. -/
theorem thm_f8_fl_jarlskog_rephasing_and_real_nogo :
    (∀ (V : Matrix (Fin 3) (Fin 3) ℂ) (φ ψ : Fin 3 → ℝ),
      jarlskogCP (rephase3 φ ψ V) = jarlskogCP V) ∧
    (∀ V : Matrix (Fin 3) (Fin 3) ℂ,
      (∀ i j : Fin 3, (V i j).im = 0) → jarlskogCP V = 0) ∧
    (∀ R : Matrix (Fin 3) (Fin 3) ℝ,
      jarlskogCP (Complex.ofRealHom.mapMatrix R) = 0) ∧
    (jarlskogCP cpWitnessMat = -1 ∧ jarlskogCP cpWitnessMat ≠ 0) := by
  have hReph : ∀ (V : Matrix (Fin 3) (Fin 3) ℂ) (φ ψ : Fin 3 → ℝ),
      jarlskogCP (rephase3 φ ψ V) = jarlskogCP V := by
    intro V φ ψ
    unfold jarlskogCP rephase3
    simp only [Matrix.of_apply, map_mul, phaseC_conj]
    have hPhase :
        phaseC (φ 0 - ψ 1) * phaseC (φ 1 - ψ 2) *
          phaseC (-(φ 0 - ψ 2)) * phaseC (-(φ 1 - ψ 1)) = 1 := by
      rw [phaseC_mul, phaseC_mul, phaseC_mul]
      have hZero :
          (φ 0 - ψ 1) + (φ 1 - ψ 2) + -(φ 0 - ψ 2) + -(φ 1 - ψ 1) = 0 := by
        ring
      rw [hZero, phaseC_zero]
    have hReord :
        phaseC (φ 0 - ψ 1) * V 0 1 * (phaseC (φ 1 - ψ 2) * V 1 2) *
            (phaseC (-(φ 0 - ψ 2)) * starRingEnd ℂ (V 0 2)) *
            (phaseC (-(φ 1 - ψ 1)) * starRingEnd ℂ (V 1 1)) =
        (phaseC (φ 0 - ψ 1) * phaseC (φ 1 - ψ 2) *
            phaseC (-(φ 0 - ψ 2)) * phaseC (-(φ 1 - ψ 1))) *
            (V 0 1 * V 1 2 * starRingEnd ℂ (V 0 2) * starRingEnd ℂ (V 1 1)) := by
      ring
    rw [hReord, hPhase, one_mul]
  have hReal : ∀ V : Matrix (Fin 3) (Fin 3) ℂ,
      (∀ i j : Fin 3, (V i j).im = 0) → jarlskogCP V = 0 := by
    intro V hIm
    unfold jarlskogCP
    simp [Complex.mul_im, Complex.mul_re, Complex.conj_im, Complex.conj_re,
      hIm 0 1, hIm 1 2, hIm 0 2, hIm 1 1]
  have hRealMat : ∀ R : Matrix (Fin 3) (Fin 3) ℝ,
      jarlskogCP (Complex.ofRealHom.mapMatrix R) = 0 := by
    intro R
    apply hReal
    intro i j
    simp [RingHom.mapMatrix_apply, Complex.ofRealHom_eq_coe]
  have hWit : jarlskogCP cpWitnessMat = -1 ∧ jarlskogCP cpWitnessMat ≠ 0 := by
    have hVal : jarlskogCP cpWitnessMat = -1 := by
      unfold jarlskogCP cpWitnessMat
      simp [Complex.conj_I]
    exact ⟨hVal, by linarith⟩
  exact ⟨hReph, hReal, hRealMat, hWit⟩


/-! ## Section 2: Exact Wolfenstein Parameterization, Unitarity Triangle & PDG Benchmark -/

/-- Standard `O(λ^3)` Wolfenstein parameterization `V_W(λ, A, ρ, η)` over `ℂ`. -/
noncomputable def wolfensteinMat (lam A rho eta : ℝ) : Matrix (Fin 3) (Fin 3) ℂ :=
  !![((1 - lam ^ 2 / 2 : ℝ) : ℂ), (lam : ℂ),
       ((A * lam ^ 3 : ℝ) : ℂ) * ((rho : ℂ) - (eta : ℂ) * Complex.I);
     ((-lam : ℝ) : ℂ), ((1 - lam ^ 2 / 2 : ℝ) : ℂ), ((A * lam ^ 2 : ℝ) : ℂ);
     ((A * lam ^ 3 : ℝ) : ℂ) * (((1 - rho : ℝ) : ℂ) - (eta : ℂ) * Complex.I),
       ((-A * lam ^ 2 : ℝ) : ℂ), (1 : ℂ)]

/-- Headline 2 (`F-4` — Exact Wolfenstein Jarlskog Formula, Unitarity Triangle & PDG Bracket):
    1. Exact Jarlskog invariant of `V_W(λ, A, ρ, η)`:
       `jarlskogCP (wolfensteinMat λ A ρ η) = A^2 λ^6 η (1 - λ^2 / 2)`, differing from the
       leading `O(λ^6)` term `A^2 λ^6 η` by exactly `-(A^2 λ^8 η / 2)`.
    2. Exact unitarity triangle identity for EVERY `V ∈ Matrix.unitaryGroup (Fin 3) ℂ`:
       `V_ud V_ub^* + V_cd V_cb^* + V_td V_tb^* = 0` AND
       `V_ud^* V_ub + V_cd^* V_cb + V_td^* V_tb = 0` AND
       `V_ud V_td^* + V_us V_ts^* + V_ub V_tb^* = 0`.
    3. Exact PDG Wolfenstein benchmark certification at `λ = 225/1000, A = 826/1000,
       ρ = 159/1000, η = 348/1000`: both `A^2 λ^6 η` and `jarlskogCP (wolfensteinMat ...)`
       lie strictly inside `(2.9e-5, 3.3e-5)`. -/
theorem thm_f8_fl_wolfenstein_unitarity_and_pdg_bracket :
    (∀ lam A rho eta : ℝ,
      jarlskogCP (wolfensteinMat lam A rho eta) =
        A ^ 2 * lam ^ 6 * eta * (1 - lam ^ 2 / 2) ∧
      jarlskogCP (wolfensteinMat lam A rho eta) - A ^ 2 * lam ^ 6 * eta =
        -(A ^ 2 * lam ^ 8 * eta / 2)) ∧
    (∀ V : Matrix (Fin 3) (Fin 3) ℂ,
      V ∈ Matrix.unitaryGroup (Fin 3) ℂ →
      (starRingEnd ℂ (V 0 0) * V 0 2 + starRingEnd ℂ (V 1 0) * V 1 2 +
        starRingEnd ℂ (V 2 0) * V 2 2 = 0) ∧
      (V 0 0 * starRingEnd ℂ (V 0 2) + V 1 0 * starRingEnd ℂ (V 1 2) +
        V 2 0 * starRingEnd ℂ (V 2 2) = 0) ∧
      (V 0 0 * starRingEnd ℂ (V 2 0) + V 0 1 * starRingEnd ℂ (V 2 1) +
        V 0 2 * starRingEnd ℂ (V 2 2) = 0)) ∧
    (let lam : ℝ := 225 / 1000
     let A : ℝ := 826 / 1000
     let rho : ℝ := 159 / 1000
     let eta : ℝ := 348 / 1000
     (29 / 1000000 : ℝ) < A ^ 2 * lam ^ 6 * eta ∧
     A ^ 2 * lam ^ 6 * eta < (33 / 1000000 : ℝ) ∧
     (29 / 1000000 : ℝ) < jarlskogCP (wolfensteinMat lam A rho eta) ∧
     jarlskogCP (wolfensteinMat lam A rho eta) < (33 / 1000000 : ℝ)) := by
  have hWolf : ∀ lam A rho eta : ℝ,
      jarlskogCP (wolfensteinMat lam A rho eta) =
        A ^ 2 * lam ^ 6 * eta * (1 - lam ^ 2 / 2) := by
    intro lam A rho eta
    have h01 : wolfensteinMat lam A rho eta 0 1 = (lam : ℂ) := rfl
    have h12 : wolfensteinMat lam A rho eta 1 2 = ((A * lam ^ 2 : ℝ) : ℂ) := rfl
    have h02 : wolfensteinMat lam A rho eta 0 2 =
        ((A * lam ^ 3 : ℝ) : ℂ) * ((rho : ℂ) - (eta : ℂ) * Complex.I) := rfl
    have h11 : wolfensteinMat lam A rho eta 1 1 = ((1 - lam ^ 2 / 2 : ℝ) : ℂ) := rfl
    unfold jarlskogCP
    rw [h01, h12, h02, h11]
    simp only [map_mul, map_sub, Complex.conj_ofReal, Complex.conj_I,
      Complex.mul_im, Complex.mul_re, Complex.sub_re, Complex.sub_im,
      Complex.ofReal_re, Complex.ofReal_im, Complex.I_re, Complex.I_im,
      Complex.neg_re, Complex.neg_im]
    ring
  refine ⟨?_, ?_, ?_⟩
  · intro lam A rho eta
    rw [hWolf lam A rho eta]
    exact ⟨rfl, by ring⟩
  · intro V hU
    have hL : star V * V = 1 := (Matrix.mem_unitaryGroup_iff').mp hU
    have hR : V * star V = 1 := (Matrix.mem_unitaryGroup_iff).mp hU
    have hCol :
        starRingEnd ℂ (V 0 0) * V 0 2 + starRingEnd ℂ (V 1 0) * V 1 2 +
          starRingEnd ℂ (V 2 0) * V 2 2 = 0 := by
      have h02 := congrFun (congrFun hL 0) 2
      rw [Matrix.star_eq_conjTranspose] at h02
      simp [Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_three] at h02
      exact h02
    have hColConj :
        V 0 0 * starRingEnd ℂ (V 0 2) + V 1 0 * starRingEnd ℂ (V 1 2) +
          V 2 0 * starRingEnd ℂ (V 2 2) = 0 := by
      have hC := congrArg (starRingEnd ℂ) hCol
      simp only [map_add, map_mul, map_zero, Complex.conj_conj] at hC
      exact hC
    have hRow :
        V 0 0 * starRingEnd ℂ (V 2 0) + V 0 1 * starRingEnd ℂ (V 2 1) +
          V 0 2 * starRingEnd ℂ (V 2 2) = 0 := by
      have h02 := congrFun (congrFun hR 0) 2
      rw [Matrix.star_eq_conjTranspose] at h02
      simp [Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_three] at h02
      exact h02
    exact ⟨hCol, hColConj, hRow⟩
  · dsimp only
    rw [hWolf (225 / 1000) (826 / 1000) (159 / 1000) (348 / 1000)]
    refine ⟨by norm_num, by norm_num, by norm_num, by norm_num⟩


/-! ## Section 3: Exact `ℤ_18` / `ℤ_9` Cyclotomic CP Phase Theorem (Native `ℤ[ζ_9]` Ring) -/

/-- Primitive 18th root of unity `ζ_18 = exp(i π / 9)` (`20°`). -/
noncomputable def zeta18C : ℂ :=
  phaseC (Real.pi / 9)

/-- Primitive 9th root of unity `ζ_9 = exp(2 i π / 9)` (`40°`, Vibe bare-`U` ring `ℤ[ζ_9]`). -/
noncomputable def zeta9C : ℂ :=
  phaseC (2 * Real.pi / 9)

/-- Exact `70°` cyclotomic phase `e^{7 i π / 18} = i ζ_18^* ∈ ℤ[ζ_9, i]`. -/
noncomputable def phase70C : ℂ :=
  phaseC (7 * Real.pi / 18)

private theorem phaseC_pi : phaseC Real.pi = -1 := by
  unfold phaseC
  exact Complex.exp_pi_mul_I

private theorem phaseC_two_pi : phaseC (2 * Real.pi) = 1 := by
  unfold phaseC
  push_cast
  exact Complex.exp_two_pi_mul_I

private theorem phaseC_pi_div_two : phaseC (Real.pi / 2) = Complex.I := by
  rw [phaseC_eq, Real.cos_pi_div_two, Real.sin_pi_div_two]
  simp

private theorem cos_pi_div_nine_gt : (93 / 100 : ℝ) < Real.cos (Real.pi / 9) := by
  have hpiPos : 0 < Real.pi := Real.pi_pos
  have hpiLt : Real.pi < 3.15 := Real.pi_lt_d2
  have hne : Real.pi / 9 ≠ 0 := by positivity
  have hLow := Real.one_sub_sq_div_two_lt_cos hne
  have hArgLt : Real.pi / 9 < 7 / 20 := by linarith
  have hArgPos : 0 < Real.pi / 9 := by positivity
  have hSq : (Real.pi / 9) ^ 2 < (7 / 20 : ℝ) ^ 2 := by nlinarith
  linarith

private theorem cos_pi_div_eighteen_gt : (98 / 100 : ℝ) < Real.cos (Real.pi / 18) := by
  have hpiPos : 0 < Real.pi := Real.pi_pos
  have hpiLt : Real.pi < 3.15 := Real.pi_lt_d2
  have hne : Real.pi / 18 ≠ 0 := by positivity
  have hLow := Real.one_sub_sq_div_two_lt_cos hne
  have hArgLt : Real.pi / 18 < 7 / 40 := by linarith
  have hArgPos : 0 < Real.pi / 18 := by positivity
  have hSq : (Real.pi / 18) ^ 2 < (7 / 40 : ℝ) ^ 2 := by nlinarith
  linarith

/-- Headline 3 (`F-4` — Exact `ℤ_18` / `ℤ_9` Cyclotomic CP Phase Theorem in `ℤ[ζ_9]`):
    1. Exact ring embedding: `ζ_9 = ζ_18^2`, `ζ_18 = -(ζ_9^5) ∈ ℤ[ζ_9]`, `ζ_18^18 = 1`, `ζ_9^9 = 1`.
    2. Exact `60°` phase `ζ_18^3 ∈ ℤ[ζ_9]`: `(ζ_18^3).im = sin(π/3) = √3 / 2 > 86/100` (`≠ 0`).
    3. Exact `80°` phase `ζ_18^4 ∈ ℤ[ζ_9]`: `(ζ_18^4).im = sin(4π/9) = cos(π/18) > 98/100` (`≠ 0`).
    4. Exact `70°` phase `phase70C = e^{7 i π / 18} = i ζ_18^* ∈ ℤ[ζ_9, i]` (within `1.3°` of
       PDG `δ_CKM ≈ 68.7°`): `sin(7π/18) = cos(π/9) > 93/100`, `(phase70C).im = cos(π/9) ≠ 0`. -/
theorem thm_f8_fl_zeta18_cyclotomic_cp_phase :
    (zeta9C = zeta18C ^ 2 ∧
     zeta18C = -(zeta9C ^ 5) ∧
     zeta18C ^ 18 = 1 ∧
     zeta9C ^ 9 = 1) ∧
    (Real.sin (Real.pi / 3) = Real.sqrt 3 / 2 ∧
     (zeta18C ^ 3).im = Real.sqrt 3 / 2 ∧
     (86 / 100 : ℝ) < (zeta18C ^ 3).im ∧
     (zeta18C ^ 3).im ≠ 0) ∧
    (Real.sin (4 * Real.pi / 9) = Real.cos (Real.pi / 18) ∧
     (zeta18C ^ 4).im = Real.cos (Real.pi / 18) ∧
     (98 / 100 : ℝ) < (zeta18C ^ 4).im ∧
     (zeta18C ^ 4).im ≠ 0) ∧
    (phase70C = Complex.I * starRingEnd ℂ zeta18C ∧
     Real.sin (7 * Real.pi / 18) = Real.cos (Real.pi / 9) ∧
     phase70C.im = Real.cos (Real.pi / 9) ∧
     (93 / 100 : ℝ) < Real.sin (7 * Real.pi / 18) ∧
     phase70C.im ≠ 0) := by
  have hZ9Sq : zeta9C = zeta18C ^ 2 := by
    unfold zeta9C zeta18C
    rw [phaseC_pow]
    congr 1
    push_cast
    ring
  have hEmbed : zeta18C = -(zeta9C ^ 5) := by
    unfold zeta9C zeta18C
    rw [phaseC_pow]
    have hNeg : -(phaseC ((5 : ℕ) * (2 * Real.pi / 9))) =
        phaseC Real.pi * phaseC ((5 : ℕ) * (2 * Real.pi / 9)) := by
      rw [phaseC_pi]
      ring
    rw [hNeg, phaseC_mul]
    have hArg : Real.pi + (5 : ℕ) * (2 * Real.pi / 9) = Real.pi / 9 + 2 * Real.pi := by
      push_cast
      ring
    rw [hArg, ← phaseC_mul, phaseC_two_pi, mul_one]
  have h18 : zeta18C ^ 18 = 1 := by
    unfold zeta18C
    rw [phaseC_pow]
    have hArg : ((18 : ℕ) : ℝ) * (Real.pi / 9) = 2 * Real.pi := by push_cast; ring
    rw [hArg, phaseC_two_pi]
  have h9 : zeta9C ^ 9 = 1 := by
    unfold zeta9C
    rw [phaseC_pow]
    have hArg : ((9 : ℕ) : ℝ) * (2 * Real.pi / 9) = 2 * Real.pi := by push_cast; ring
    rw [hArg, phaseC_two_pi]
  have h60Im : (zeta18C ^ 3).im = Real.sqrt 3 / 2 := by
    unfold zeta18C
    rw [phaseC_pow, phaseC_im]
    have hArg : ((3 : ℕ) : ℝ) * (Real.pi / 9) = Real.pi / 3 := by push_cast; ring
    rw [hArg, Real.sin_pi_div_three]
  have h60Gt : (86 / 100 : ℝ) < (zeta18C ^ 3).im := by
    rw [h60Im]
    have hSq3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
    have hNn3 : 0 ≤ Real.sqrt 3 := Real.sqrt_nonneg 3
    nlinarith
  have h80Sin : Real.sin (4 * Real.pi / 9) = Real.cos (Real.pi / 18) := by
    have hArg : (4 * Real.pi / 9 : ℝ) = Real.pi / 2 - Real.pi / 18 := by ring
    rw [hArg, Real.sin_pi_div_two_sub]
  have h80Im : (zeta18C ^ 4).im = Real.cos (Real.pi / 18) := by
    unfold zeta18C
    rw [phaseC_pow, phaseC_im]
    have hArg : ((4 : ℕ) : ℝ) * (Real.pi / 9) = 4 * Real.pi / 9 := by push_cast; ring
    rw [hArg, h80Sin]
  have h80Gt : (98 / 100 : ℝ) < (zeta18C ^ 4).im := by
    rw [h80Im]
    exact cos_pi_div_eighteen_gt
  have h70Eq : phase70C = Complex.I * starRingEnd ℂ zeta18C := by
    unfold phase70C zeta18C
    rw [← phaseC_pi_div_two, phaseC_conj, phaseC_mul]
    congr 1
    ring
  have h70Sin : Real.sin (7 * Real.pi / 18) = Real.cos (Real.pi / 9) := by
    have hArg : (7 * Real.pi / 18 : ℝ) = Real.pi / 2 - Real.pi / 9 := by ring
    rw [hArg, Real.sin_pi_div_two_sub]
  have h70Im : phase70C.im = Real.cos (Real.pi / 9) := by
    unfold phase70C
    rw [phaseC_im, h70Sin]
  have h70Gt : (93 / 100 : ℝ) < Real.sin (7 * Real.pi / 18) := by
    rw [h70Sin]
    exact cos_pi_div_nine_gt
  refine ⟨⟨hZ9Sq, hEmbed, h18, h9⟩,
    ⟨Real.sin_pi_div_three, h60Im, h60Gt, by linarith⟩,
    ⟨h80Sin, h80Im, h80Gt, by linarith⟩,
    ⟨h70Eq, h70Sin, h70Im, h70Gt, by linarith [cos_pi_div_nine_gt]⟩⟩


/-! ## Section 4: Exact `2 × 2` Complex NNI / Fritzsch Cabibbo Interference Sum Rule -/

/-- `2 × 2` real orthogonal rotation embedded in `Matrix (Fin 2) (Fin 2) ℂ`. -/
def rot2C (c s : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![(c : ℂ), (s : ℂ);
     (-(s : ℂ)), (c : ℂ)]

/-- `2 × 2` relative complex phase matrix `diag(1, e^{i φ})`. -/
noncomputable def diagPhase2C (φ : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![(1 : ℂ), 0;
     0, phaseC φ]

/-- Exact `2 × 2` NNI/Fritzsch Cabibbo mixing matrix `V_2 = R_uᵀ diag(1, e^{i φ}) R_d`. -/
noncomputable def nniCabibboMat (cu su cd sd φ : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  (rot2C cu su)ᵀ * diagPhase2C φ * rot2C cd sd

private theorem sin_pi_div_eighteen_bounds :
    (17 / 100 : ℝ) < Real.sin (Real.pi / 18) ∧ Real.sin (Real.pi / 18) < (18 / 100 : ℝ) := by
  have hpiGt : 3.14 < Real.pi := Real.pi_gt_d2
  have hpiLt : Real.pi < 3.15 := Real.pi_lt_d2
  have hPos : 0 < Real.pi / 18 := by linarith
  have hUp : Real.sin (Real.pi / 18) < Real.pi / 18 := Real.sin_lt hPos
  have hLo : Real.pi / 18 - (Real.pi / 18) ^ 3 / 6 < Real.sin (Real.pi / 18) :=
    Real.sin_gt_sub_cube hPos
  have hXlt : Real.pi / 18 < 7 / 40 := by linarith
  have hXgt : 157 / 900 < Real.pi / 18 := by linarith
  have hSq : (Real.pi / 18) ^ 2 < (7 / 40 : ℝ) ^ 2 := by nlinarith
  have hCube : (Real.pi / 18) ^ 3 < (7 / 40 : ℝ) ^ 3 := by
    have h1 : (Real.pi / 18) ^ 2 * (Real.pi / 18) < (7 / 40 : ℝ) ^ 2 * (Real.pi / 18) :=
      mul_lt_mul_of_pos_right hSq hPos
    have h2 : (7 / 40 : ℝ) ^ 2 * (Real.pi / 18) < (7 / 40 : ℝ) ^ 2 * (7 / 40) :=
      mul_lt_mul_of_pos_left hXlt (by norm_num)
    linarith [show (Real.pi / 18) ^ 3 = (Real.pi / 18) ^ 2 * (Real.pi / 18) by ring,
      show (7 / 40 : ℝ) ^ 3 = (7 / 40 : ℝ) ^ 2 * (7 / 40) by ring]
  exact ⟨by linarith, by linarith⟩

private theorem sin_pi_div_nine_bounds :
    (34 / 100 : ℝ) < Real.sin (Real.pi / 9) ∧ Real.sin (Real.pi / 9) < (35 / 100 : ℝ) := by
  have hpiGt : 3.14 < Real.pi := Real.pi_gt_d2
  have hpiLt : Real.pi < 3.15 := Real.pi_lt_d2
  have hPos : 0 < Real.pi / 9 := by linarith
  have hUp : Real.sin (Real.pi / 9) < Real.pi / 9 := Real.sin_lt hPos
  have hLo : Real.pi / 9 - (Real.pi / 9) ^ 3 / 6 < Real.sin (Real.pi / 9) :=
    Real.sin_gt_sub_cube hPos
  have hXlt : Real.pi / 9 < 7 / 20 := by linarith
  have hXgt : 157 / 450 < Real.pi / 9 := by linarith
  have hSq : (Real.pi / 9) ^ 2 < (7 / 20 : ℝ) ^ 2 := by nlinarith
  have hCube : (Real.pi / 9) ^ 3 < (7 / 20 : ℝ) ^ 3 := by
    have h1 : (Real.pi / 9) ^ 2 * (Real.pi / 9) < (7 / 20 : ℝ) ^ 2 * (Real.pi / 9) :=
      mul_lt_mul_of_pos_right hSq hPos
    have h2 : (7 / 20 : ℝ) ^ 2 * (Real.pi / 9) < (7 / 20 : ℝ) ^ 2 * (7 / 20) :=
      mul_lt_mul_of_pos_left hXlt (by norm_num)
    linarith [show (Real.pi / 9) ^ 3 = (Real.pi / 9) ^ 2 * (Real.pi / 9) by ring,
      show (7 / 20 : ℝ) ^ 3 = (7 / 20 : ℝ) ^ 2 * (7 / 20) by ring]
  exact ⟨by linarith, by linarith⟩

/-- Headline 4 (`F-4` — Exact NNI / Fritzsch Cabibbo Interference Sum Rule & PDG Windows):
    1. Exact `U(2)` unitarity: for ALL `cu^2 + su^2 = 1`, `cd^2 + sd^2 = 1`, and ALL `φ : ℝ`,
       `nniCabibboMat cu su cd sd φ ∈ Matrix.unitaryGroup (Fin 2) ℂ`.
    2. Exact modulus-squared Cabibbo interference formula:
       `|V_us|^2 = cu^2 sd^2 + su^2 cd^2 - 2 cu su cd sd cos φ`, bounded strictly between
       `(cu sd - su cd)^2` and `(cu sd + su cd)^2`, with exact quadrature at `φ = π / 2`.
    3. Exact leading Fritzsch formula for ALL `0 ≤ rd, ru`:
       `|√rd - e^{i φ} √ru|^2 = rd + ru - 2 √(rd ru) cos φ`.
    4. Exact PDG Cabibbo-window certificates (`|V_us| ≈ 0.2250`):
       - `m_d/m_s = 1/19`, `m_u/m_c = 1/500`, `φ = π/2`: `|V_us|^2 = 519 / 10020 ∈ (0.224^2, 0.228^2)`.
       - `m_d/m_s = 1/18`, `m_u/m_c = 1/500`, `ℤ_18` phase `φ = 4π/9` (`80°`):
         `|V_us|^2 ∈ (0.224^2, 0.227^2)`.
       - `m_d/m_s = 1/17`, `m_u/m_c = 1/500`, `70°` phase `φ = 7π/18`:
         `|V_us|^2 ∈ (0.223^2, 0.226^2)`. -/
theorem thm_f8_fl_nni_cabibbo_interference_sum_rule :
    (∀ cu su cd sd φ : ℝ, cu ^ 2 + su ^ 2 = 1 → cd ^ 2 + sd ^ 2 = 1 →
      nniCabibboMat cu su cd sd φ ∈ Matrix.unitaryGroup (Fin 2) ℂ) ∧
    (∀ cu su cd sd φ : ℝ,
      Complex.normSq (nniCabibboMat cu su cd sd φ 0 1) =
        cu ^ 2 * sd ^ 2 + su ^ 2 * cd ^ 2 - 2 * cu * su * cd * sd * Real.cos φ ∧
      (0 ≤ cu → 0 ≤ su → 0 ≤ cd → 0 ≤ sd →
        (cu * sd - su * cd) ^ 2 ≤ Complex.normSq (nniCabibboMat cu su cd sd φ 0 1) ∧
        Complex.normSq (nniCabibboMat cu su cd sd φ 0 1) ≤ (cu * sd + su * cd) ^ 2) ∧
      Complex.normSq (nniCabibboMat cu su cd sd (Real.pi / 2) 0 1) =
        cu ^ 2 * sd ^ 2 + su ^ 2 * cd ^ 2) ∧
    (∀ rd ru φ : ℝ, 0 ≤ rd → 0 ≤ ru →
      Complex.normSq ((Real.sqrt rd : ℂ) - phaseC φ * (Real.sqrt ru : ℂ)) =
        rd + ru - 2 * Real.sqrt (rd * ru) * Real.cos φ) ∧
    (let cu := Real.sqrt (500 / 501)
     let su := Real.sqrt (1 / 501)
     (let cd := Real.sqrt (19 / 20)
      let sd := Real.sqrt (1 / 20)
      Complex.normSq (nniCabibboMat cu su cd sd (Real.pi / 2) 0 1) = 519 / 10020 ∧
      ((224 / 1000 : ℝ) ^ 2) < Complex.normSq (nniCabibboMat cu su cd sd (Real.pi / 2) 0 1) ∧
      Complex.normSq (nniCabibboMat cu su cd sd (Real.pi / 2) 0 1) < ((228 / 1000 : ℝ) ^ 2)) ∧
     (let cd := Real.sqrt (18 / 19)
      let sd := Real.sqrt (1 / 19)
      ((224 / 1000 : ℝ) ^ 2) < Complex.normSq (nniCabibboMat cu su cd sd (4 * Real.pi / 9) 0 1) ∧
      Complex.normSq (nniCabibboMat cu su cd sd (4 * Real.pi / 9) 0 1) < ((227 / 1000 : ℝ) ^ 2)) ∧
     (let cd := Real.sqrt (17 / 18)
      let sd := Real.sqrt (1 / 18)
      ((223 / 1000 : ℝ) ^ 2) < Complex.normSq (nniCabibboMat cu su cd sd (7 * Real.pi / 18) 0 1) ∧
      Complex.normSq (nniCabibboMat cu su cd sd (7 * Real.pi / 18) 0 1) < ((226 / 1000 : ℝ) ^ 2))) := by
  have hV01 : ∀ cu su cd sd φ : ℝ,
      nniCabibboMat cu su cd sd φ 0 1 =
        (cu : ℂ) * (sd : ℂ) - (su : ℂ) * (cd : ℂ) * phaseC φ := by
    intro cu su cd sd φ
    unfold nniCabibboMat rot2C diagPhase2C
    simp [Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_two]
    ring
  have hNormSq : ∀ cu su cd sd φ : ℝ,
      Complex.normSq (nniCabibboMat cu su cd sd φ 0 1) =
        cu ^ 2 * sd ^ 2 + su ^ 2 * cd ^ 2 - 2 * cu * su * cd * sd * Real.cos φ := by
    intro cu su cd sd φ
    rw [hV01, Complex.normSq_apply]
    simp only [Complex.sub_re, Complex.sub_im, Complex.mul_re, Complex.mul_im,
      Complex.ofReal_re, Complex.ofReal_im, phaseC_re, phaseC_im]
    have hTrig : Real.cos φ ^ 2 + Real.sin φ ^ 2 = 1 := Real.cos_sq_add_sin_sq φ
    linear_combination (su * cd) ^ 2 * hTrig
  have hUnit : ∀ cu su cd sd φ : ℝ, cu ^ 2 + su ^ 2 = 1 → cd ^ 2 + sd ^ 2 = 1 →
      nniCabibboMat cu su cd sd φ ∈ Matrix.unitaryGroup (Fin 2) ℂ := by
    intro cu su cd sd φ hu hd
    have huC : (cu : ℂ) ^ 2 + (su : ℂ) ^ 2 = 1 := by exact_mod_cast hu
    have hdC : (cd : ℂ) ^ 2 + (sd : ℂ) ^ 2 = 1 := by exact_mod_cast hd
    have hRotU : (rot2C cu su)ᵀ ∈ Matrix.unitaryGroup (Fin 2) ℂ := by
      rw [Matrix.mem_unitaryGroup_iff', Matrix.star_eq_conjTranspose]
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [rot2C, Matrix.mul_apply, Matrix.conjTranspose_apply, Matrix.transpose_apply,
          Fin.sum_univ_two, Complex.conj_ofReal] <;>
        first | linear_combination huC | ring
    have hDiagU : diagPhase2C φ ∈ Matrix.unitaryGroup (Fin 2) ℂ := by
      rw [Matrix.mem_unitaryGroup_iff', Matrix.star_eq_conjTranspose]
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [diagPhase2C, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_two,
          phaseC_conj_mul]
    have hRotD : rot2C cd sd ∈ Matrix.unitaryGroup (Fin 2) ℂ := by
      rw [Matrix.mem_unitaryGroup_iff', Matrix.star_eq_conjTranspose]
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [rot2C, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_two,
          Complex.conj_ofReal] <;>
        first | linear_combination hdC | ring
    unfold nniCabibboMat
    exact Submonoid.mul_mem _ (Submonoid.mul_mem _ hRotU hDiagU) hRotD
  refine ⟨hUnit, ?_, ?_, ?_⟩
  · intro cu su cd sd φ
    refine ⟨hNormSq cu su cd sd φ, ?_, ?_⟩
    · intro hcu hsu hcd hsd
      rw [hNormSq cu su cd sd φ]
      have hCosLo : -1 ≤ Real.cos φ := Real.neg_one_le_cos φ
      have hCosHi : Real.cos φ ≤ 1 := Real.cos_le_one φ
      have hProdNn : 0 ≤ cu * su * cd * sd := by positivity
      exact ⟨by nlinarith, by nlinarith⟩
    · rw [hNormSq cu su cd sd (Real.pi / 2), Real.cos_pi_div_two]
      ring
  · intro rd ru φ hrd hru
    rw [Complex.normSq_apply]
    simp only [Complex.sub_re, Complex.sub_im, Complex.mul_re, Complex.mul_im,
      Complex.ofReal_re, Complex.ofReal_im, phaseC_re, phaseC_im]
    have hTrig : Real.cos φ ^ 2 + Real.sin φ ^ 2 = 1 := Real.cos_sq_add_sin_sq φ
    have hSqD : Real.sqrt rd ^ 2 = rd := Real.sq_sqrt hrd
    have hSqU : Real.sqrt ru ^ 2 = ru := Real.sq_sqrt hru
    have hMul : Real.sqrt rd * Real.sqrt ru = Real.sqrt (rd * ru) :=
      (Real.sqrt_mul hrd ru).symm
    linear_combination hSqD + Real.sqrt ru ^ 2 * hTrig + hSqU - 2 * Real.cos φ * hMul
  · dsimp only
    have hCuSq : Real.sqrt (500 / 501) ^ 2 = 500 / 501 := Real.sq_sqrt (by norm_num)
    have hSuSq : Real.sqrt (1 / 501) ^ 2 = 1 / 501 := Real.sq_sqrt (by norm_num)
    have hCuNn : 0 ≤ Real.sqrt (500 / 501) := Real.sqrt_nonneg _
    have hSuNn : 0 ≤ Real.sqrt (1 / 501) := Real.sqrt_nonneg _
    refine ⟨?_, ?_, ?_⟩
    · have hCdSq : Real.sqrt (19 / 20) ^ 2 = 19 / 20 := Real.sq_sqrt (by norm_num)
      have hSdSq : Real.sqrt (1 / 20) ^ 2 = 1 / 20 := Real.sq_sqrt (by norm_num)
      have hVal : Complex.normSq
          (nniCabibboMat (Real.sqrt (500 / 501)) (Real.sqrt (1 / 501))
            (Real.sqrt (19 / 20)) (Real.sqrt (1 / 20)) (Real.pi / 2) 0 1) = 519 / 10020 := by
        rw [hNormSq, Real.cos_pi_div_two, hCuSq, hSuSq, hCdSq, hSdSq]
        norm_num
      exact ⟨hVal, by rw [hVal]; norm_num, by rw [hVal]; norm_num⟩
    · have hCdSq : Real.sqrt (18 / 19) ^ 2 = 18 / 19 := Real.sq_sqrt (by norm_num)
      have hSdSq : Real.sqrt (1 / 19) ^ 2 = 1 / 19 := Real.sq_sqrt (by norm_num)
      have hCdNn : 0 ≤ Real.sqrt (18 / 19) := Real.sqrt_nonneg _
      have hSdNn : 0 ≤ Real.sqrt (1 / 19) := Real.sqrt_nonneg _
      have hCosEq : Real.cos (4 * Real.pi / 9) = Real.sin (Real.pi / 18) := by
        have hArg : (4 * Real.pi / 9 : ℝ) = Real.pi / 2 - Real.pi / 18 := by ring
        rw [hArg, Real.cos_pi_div_two_sub]
      rcases sin_pi_div_eighteen_bounds with ⟨hSlo, hShi⟩
      set p := Real.sqrt (500 / 501) * Real.sqrt (1 / 501) *
        Real.sqrt (18 / 19) * Real.sqrt (1 / 19)
      have hpNn : 0 ≤ p := by positivity
      have hpSq : p ^ 2 = 9000 / 9519 ^ 2 := by
        dsimp only [p]
        have h1 : (Real.sqrt (500 / 501) * Real.sqrt (1 / 501) *
            Real.sqrt (18 / 19) * Real.sqrt (1 / 19)) ^ 2 =
            Real.sqrt (500 / 501) ^ 2 * Real.sqrt (1 / 501) ^ 2 *
            Real.sqrt (18 / 19) ^ 2 * Real.sqrt (1 / 19) ^ 2 := by ring
        rw [h1, hCuSq, hSuSq, hCdSq, hSdSq]
        norm_num
      have hpLo : (94 / 9519 : ℝ) < p := by nlinarith
      have hpHi : p < (95 / 9519 : ℝ) := by nlinarith
      rw [hNormSq, hCosEq, hCuSq, hSuSq, hCdSq, hSdSq]
      have hReord :
          (500 / 501 : ℝ) * (1 / 19) + (1 / 501) * (18 / 19) -
            2 * Real.sqrt (500 / 501) * Real.sqrt (1 / 501) *
              Real.sqrt (18 / 19) * Real.sqrt (1 / 19) * Real.sin (Real.pi / 18) =
          518 / 9519 - 2 * p * Real.sin (Real.pi / 18) := by
        dsimp only [p]
        ring
      rw [hReord]
      exact ⟨by nlinarith, by nlinarith⟩
    · have hCdSq : Real.sqrt (17 / 18) ^ 2 = 17 / 18 := Real.sq_sqrt (by norm_num)
      have hSdSq : Real.sqrt (1 / 18) ^ 2 = 1 / 18 := Real.sq_sqrt (by norm_num)
      have hCdNn : 0 ≤ Real.sqrt (17 / 18) := Real.sqrt_nonneg _
      have hSdNn : 0 ≤ Real.sqrt (1 / 18) := Real.sqrt_nonneg _
      have hCosEq : Real.cos (7 * Real.pi / 18) = Real.sin (Real.pi / 9) := by
        have hArg : (7 * Real.pi / 18 : ℝ) = Real.pi / 2 - Real.pi / 9 := by ring
        rw [hArg, Real.cos_pi_div_two_sub]
      rcases sin_pi_div_nine_bounds with ⟨hSlo, hShi⟩
      set p := Real.sqrt (500 / 501) * Real.sqrt (1 / 501) *
        Real.sqrt (17 / 18) * Real.sqrt (1 / 18)
      have hpNn : 0 ≤ p := by positivity
      have hpSq : p ^ 2 = 8500 / 9018 ^ 2 := by
        dsimp only [p]
        have h1 : (Real.sqrt (500 / 501) * Real.sqrt (1 / 501) *
            Real.sqrt (17 / 18) * Real.sqrt (1 / 18)) ^ 2 =
            Real.sqrt (500 / 501) ^ 2 * Real.sqrt (1 / 501) ^ 2 *
            Real.sqrt (17 / 18) ^ 2 * Real.sqrt (1 / 18) ^ 2 := by ring
        rw [h1, hCuSq, hSuSq, hCdSq, hSdSq]
        norm_num
      have hpLo : (92 / 9018 : ℝ) < p := by nlinarith
      have hpHi : p < (93 / 9018 : ℝ) := by nlinarith
      rw [hNormSq, hCosEq, hCuSq, hSuSq, hCdSq, hSdSq]
      have hReord :
          (500 / 501 : ℝ) * (1 / 18) + (1 / 501) * (17 / 18) -
            2 * Real.sqrt (500 / 501) * Real.sqrt (1 / 501) *
              Real.sqrt (17 / 18) * Real.sqrt (1 / 18) * Real.sin (Real.pi / 9) =
          517 / 9018 - 2 * p * Real.sin (Real.pi / 9) := by
        dsimp only [p]
        ring
      rw [hReord]
      exact ⟨by nlinarith, by nlinarith⟩


/-! ## Section 5: Tribimaximal Mixing Obstruction & Charged-Lepton Cabibbo-Reactor Sum Rule -/

/-- Exact `3 × 3` Tribimaximal (`A_4` / `S_4`) neutrino mixing matrix `U_TBM` over `ℝ`. -/
noncomputable def uTbmMat : Matrix (Fin 3) (Fin 3) ℝ :=
  !![Real.sqrt (2 / 3), Real.sqrt (1 / 3), 0;
    -Real.sqrt (1 / 6), Real.sqrt (1 / 3), Real.sqrt (1 / 2);
     Real.sqrt (1 / 6), -Real.sqrt (1 / 3), Real.sqrt (1 / 2)]

/-- `3 × 3` complex charged-lepton `(1,2)` unitary rotation `U_e(ce, se, φ)`. -/
noncomputable def cabibboLepRot (ce se φ : ℝ) : Matrix (Fin 3) (Fin 3) ℂ :=
  !![(ce : ℂ), (se : ℂ) * phaseC (-φ), 0;
     (-(se : ℂ)) * phaseC φ, (ce : ℂ), 0;
     0, 0, (1 : ℂ)]

/-- Charged-lepton Cabibbo-corrected PMNS matrix `U_PMNS = U_e(ce, se, φ)ᴴ * U_TBM`. -/
noncomputable def cabibboTbmPmns (ce se φ : ℝ) : Matrix (Fin 3) (Fin 3) ℂ :=
  (cabibboLepRot ce se φ)ᴴ * Complex.ofRealHom.mapMatrix uTbmMat

/-- Headline 5 (`F-4` — Tribimaximal Obstruction & Charged-Lepton Cabibbo-Reactor Sum Rule):
    1. Exact `SO(3)` unitarity of `U_TBM`: `U_TBMᵀ * U_TBM = 1`, `U_TBM * U_TBMᵀ = 1`, `det U_TBM = 1`.
    2. Exact TBM mixing angles & Daya Bay reactor obstruction:
       `(U_TBM 0 1)^2 = 1/3`, `(U_TBM 1 2)^2 = 1/2`, `(U_TBM 0 2)^2 = 0 < 2/100`
       (falsified by Daya Bay `sin^2 θ_13 ≈ 0.0220`).
    3. Exact `U(3)` unitarity of `cabibboTbmPmns ce se φ` whenever `ce^2 + se^2 = 1`.
    4. Exact Cabibbo-reactor sum rule `Complex.normSq (U_PMNS 0 2) = se^2 / 2` (independent of `φ`)
       AND exact leptonic Jarlskog invariant `jarlskogCP U_PMNS = -(ce * se * sin φ) / 6`.
    5. Exact Daya Bay clearance at `se = 225/1000` (`sin θ_C`):
       `(22/1000) < se^2 / 2 < (26/1000)`, and at `se = √(1/20)`: `se^2 / 2 = 1/40`. -/
theorem thm_f8_fl_tbm_obstruction_and_cabibbo_reactor_sum_rule :
    (uTbmMatᵀ * uTbmMat = 1 ∧
     uTbmMat * uTbmMatᵀ = 1 ∧
     uTbmMat.det = 1) ∧
    ((uTbmMat 0 1) ^ 2 = 1 / 3 ∧
     (uTbmMat 1 2) ^ 2 = 1 / 2 ∧
     (uTbmMat 0 2) ^ 2 = 0 ∧
     (uTbmMat 0 2) ^ 2 < (2 / 100 : ℝ)) ∧
    (∀ ce se φ : ℝ, ce ^ 2 + se ^ 2 = 1 →
      cabibboTbmPmns ce se φ ∈ Matrix.unitaryGroup (Fin 3) ℂ ∧
      Complex.normSq (cabibboTbmPmns ce se φ 0 2) = se ^ 2 / 2 ∧
      jarlskogCP (cabibboTbmPmns ce se φ) = -(ce * se * Real.sin φ) / 6) ∧
    ((22 / 1000 : ℝ) < (225 / 1000 : ℝ) ^ 2 / 2 ∧
     (225 / 1000 : ℝ) ^ 2 / 2 < (26 / 1000 : ℝ) ∧
     (Real.sqrt (1 / 20)) ^ 2 / 2 = 1 / 40) := by
  have hs13 : Real.sqrt (1 / 3) ^ 2 = 1 / 3 := Real.sq_sqrt (by norm_num)
  have hs12 : Real.sqrt (1 / 2) ^ 2 = 1 / 2 := Real.sq_sqrt (by norm_num)
  have hS2Ne : Real.sqrt 2 ≠ 0 := by positivity
  have hS2Mul : Real.sqrt 2 * (Real.sqrt 2)⁻¹ = 1 := mul_inv_cancel₀ hS2Ne
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hInvSq2 : (Real.sqrt 2)⁻¹ ^ 2 = 1 / 2 := by
    rw [inv_pow, Real.sq_sqrt (by norm_num)]
    norm_num
  have hInvSq3 : (Real.sqrt 3)⁻¹ ^ 2 = 1 / 3 := by
    rw [inv_pow, Real.sq_sqrt (by norm_num)]
    norm_num
  have hInv6 : (Real.sqrt 6)⁻¹ = (Real.sqrt 2)⁻¹ * (Real.sqrt 3)⁻¹ := by
    have h6 : Real.sqrt 6 = Real.sqrt 2 * Real.sqrt 3 := by
      rw [← Real.sqrt_mul (by norm_num)]
      norm_num
    rw [h6, _root_.mul_inv_rev, mul_comm]
  have hTbmL : uTbmMatᵀ * uTbmMat = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [uTbmMat, Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_three, hInv6] <;>
      first
        | linear_combination (Real.sqrt 3)⁻¹ ^ 2 * hSq2 +
            2 * (Real.sqrt 3)⁻¹ ^ 2 * hInvSq2 + 3 * hInvSq3
        | linear_combination (Real.sqrt 2)⁻¹ * (Real.sqrt 3)⁻¹ ^ 2 * hSq2 -
            Real.sqrt 2 * (Real.sqrt 3)⁻¹ ^ 2 * hS2Mul
        | linear_combination 3 * hInvSq3
        | linear_combination 2 * hInvSq2
  have hTbmR : uTbmMat * uTbmMatᵀ = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [uTbmMat, Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_three, hInv6] <;>
      first
        | linear_combination (Real.sqrt 3)⁻¹ ^ 2 * hSq2 + 3 * hInvSq3
        | linear_combination -(Real.sqrt 3)⁻¹ ^ 2 * hS2Mul
        | linear_combination (Real.sqrt 3)⁻¹ ^ 2 * hS2Mul
        | linear_combination (Real.sqrt 3)⁻¹ ^ 2 * hInvSq2 + (3 / 2 : ℝ) * hInvSq3 + hInvSq2
        | linear_combination -(Real.sqrt 3)⁻¹ ^ 2 * hInvSq2 - (3 / 2 : ℝ) * hInvSq3 + hInvSq2
  have hTbmDet : uTbmMat.det = 1 := by
    simp [uTbmMat, Matrix.det_fin_three, hInv6]
    linear_combination 2 * (Real.sqrt 3)⁻¹ ^ 2 * hS2Mul +
      2 * (Real.sqrt 2)⁻¹ ^ 2 * hInvSq3 + (2 / 3 : ℝ) * hInvSq2 + 2 * hInvSq3
  have hTbmAng :
      (uTbmMat 0 1) ^ 2 = 1 / 3 ∧
      (uTbmMat 1 2) ^ 2 = 1 / 2 ∧
      (uTbmMat 0 2) ^ 2 = 0 ∧
      (uTbmMat 0 2) ^ 2 < (2 / 100 : ℝ) := by
    have h01 : (uTbmMat 0 1) ^ 2 = 1 / 3 := by simp [uTbmMat]
    have h12 : (uTbmMat 1 2) ^ 2 = 1 / 2 := by simp [uTbmMat]
    have h02 : (uTbmMat 0 2) ^ 2 = 0 := by simp [uTbmMat]
    exact ⟨h01, h12, h02, by linarith⟩
  have hPmns : ∀ ce se φ : ℝ, ce ^ 2 + se ^ 2 = 1 →
      cabibboTbmPmns ce se φ ∈ Matrix.unitaryGroup (Fin 3) ℂ ∧
      Complex.normSq (cabibboTbmPmns ce se φ 0 2) = se ^ 2 / 2 ∧
      jarlskogCP (cabibboTbmPmns ce se φ) = -(ce * se * Real.sin φ) / 6 := by
    intro ce se φ hcs
    have hcsC : (ce : ℂ) ^ 2 + (se : ℂ) ^ 2 = 1 := by exact_mod_cast hcs
    have hUe : cabibboLepRot ce se φ ∈ Matrix.unitaryGroup (Fin 3) ℂ := by
      rw [Matrix.mem_unitaryGroup_iff', Matrix.star_eq_conjTranspose]
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [cabibboLepRot, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_three,
          Complex.conj_ofReal, phaseC_conj, neg_neg] <;>
        first
          | linear_combination hcsC + (se : ℂ) ^ 2 * phaseC_neg_mul φ
          | linear_combination hcsC + (se : ℂ) ^ 2 * phaseC_mul_neg φ
          | ring
    have hUeH : (cabibboLepRot ce se φ)ᴴ ∈ Matrix.unitaryGroup (Fin 3) ℂ := by
      rw [Matrix.mem_unitaryGroup_iff', Matrix.star_eq_conjTranspose, Matrix.conjTranspose_conjTranspose,
        ← Matrix.star_eq_conjTranspose]
      exact (Matrix.mem_unitaryGroup_iff).mp hUe
    have hTbmC : Complex.ofRealHom.mapMatrix uTbmMat ∈ Matrix.unitaryGroup (Fin 3) ℂ := by
      rw [Matrix.mem_unitaryGroup_iff', Matrix.star_eq_conjTranspose]
      ext i j
      have hRealEntry := congrFun (congrFun hTbmL i) j
      have hCast : ((uTbmMatᵀ * uTbmMat) i j : ℂ) = ((1 : Matrix (Fin 3) (Fin 3) ℝ) i j : ℂ) := by
        exact_mod_cast hRealEntry
      fin_cases i <;> fin_cases j <;>
        simpa [Matrix.mul_apply, Matrix.conjTranspose_apply, Matrix.transpose_apply,
          RingHom.mapMatrix_apply, Complex.ofRealHom_eq_coe, Complex.conj_ofReal,
          Fin.sum_univ_three, Complex.ofReal_add, Complex.ofReal_mul] using hCast
    have hMem : cabibboTbmPmns ce se φ ∈ Matrix.unitaryGroup (Fin 3) ℂ :=
      Submonoid.mul_mem _ hUeH hTbmC
    have hU02 : cabibboTbmPmns ce se φ 0 2 =
        (-(se : ℂ)) * phaseC (-φ) * (Real.sqrt (1 / 2) : ℂ) := by
      unfold cabibboTbmPmns cabibboLepRot uTbmMat
      simp [Matrix.mul_apply, Matrix.conjTranspose_apply, RingHom.mapMatrix_apply,
        Complex.ofRealHom_eq_coe, Fin.sum_univ_three, Complex.conj_ofReal, phaseC_conj]
    have hNorm02 : Complex.normSq (cabibboTbmPmns ce se φ 0 2) = se ^ 2 / 2 := by
      rw [hU02, Complex.normSq_mul, Complex.normSq_mul, phaseC_normSq,
        Complex.normSq_neg, Complex.normSq_ofReal, Complex.normSq_ofReal]
      have h1 : Real.sqrt (1 / 2) * Real.sqrt (1 / 2) = 1 / 2 := by
        rw [← sq, hs12]
      rw [h1]
      ring
    have hU01 : cabibboTbmPmns ce se φ 0 1 =
        ((ce : ℂ) - (se : ℂ) * phaseC (-φ)) * (Real.sqrt (1 / 3) : ℂ) := by
      unfold cabibboTbmPmns cabibboLepRot uTbmMat
      simp [Matrix.mul_apply, Matrix.conjTranspose_apply, RingHom.mapMatrix_apply,
        Complex.ofRealHom_eq_coe, Fin.sum_univ_three, Complex.conj_ofReal, phaseC_conj]
      ring
    have hU12 : cabibboTbmPmns ce se φ 1 2 = (ce : ℂ) * (Real.sqrt (1 / 2) : ℂ) := by
      unfold cabibboTbmPmns cabibboLepRot uTbmMat
      simp [Matrix.mul_apply, Matrix.conjTranspose_apply, RingHom.mapMatrix_apply,
        Complex.ofRealHom_eq_coe, Fin.sum_univ_three, Complex.conj_ofReal, phaseC_conj]
    have hU11 : cabibboTbmPmns ce se φ 1 1 =
        ((se : ℂ) * phaseC φ + (ce : ℂ)) * (Real.sqrt (1 / 3) : ℂ) := by
      unfold cabibboTbmPmns cabibboLepRot uTbmMat
      simp [Matrix.mul_apply, Matrix.conjTranspose_apply, RingHom.mapMatrix_apply,
        Complex.ofRealHom_eq_coe, Fin.sum_univ_three, Complex.conj_ofReal, phaseC_conj, neg_neg]
      ring
    have hJ : jarlskogCP (cabibboTbmPmns ce se φ) = -(ce * se * Real.sin φ) / 6 := by
      unfold jarlskogCP
      rw [hU01, hU12, hU02, hU11]
      simp only [map_mul, map_add, map_neg, Complex.conj_ofReal, phaseC_conj, neg_neg]
      have hSq13C : (Real.sqrt (1 / 3) : ℂ) * (Real.sqrt (1 / 3) : ℂ) = ((1 / 3 : ℝ) : ℂ) := by
        exact_mod_cast (by rw [← sq, hs13] : Real.sqrt (1 / 3) * Real.sqrt (1 / 3) = 1 / 3)
      have hSq12C : (Real.sqrt (1 / 2) : ℂ) * (Real.sqrt (1 / 2) : ℂ) = ((1 / 2 : ℝ) : ℂ) := by
        exact_mod_cast (by rw [← sq, hs12] : Real.sqrt (1 / 2) * Real.sqrt (1 / 2) = 1 / 2)
      have hSimpl :
          ((ce : ℂ) - (se : ℂ) * phaseC (-φ)) * (Real.sqrt (1 / 3) : ℂ) *
            ((ce : ℂ) * (Real.sqrt (1 / 2) : ℂ)) *
            (-(se : ℂ) * phaseC φ * (Real.sqrt (1 / 2) : ℂ)) *
            (((se : ℂ) * phaseC (-φ) + (ce : ℂ)) * (Real.sqrt (1 / 3) : ℂ)) =
          -((ce : ℂ) * (se : ℂ)) *
            (((Real.sqrt (1 / 3) : ℂ) * (Real.sqrt (1 / 3) : ℂ)) *
             ((Real.sqrt (1 / 2) : ℂ) * (Real.sqrt (1 / 2) : ℂ))) *
            ((ce : ℂ) * (ce : ℂ) * phaseC φ -
              (se : ℂ) * (se : ℂ) * (phaseC (-φ) * phaseC (-φ) * phaseC φ)) := by
        ring
      rw [hSimpl, hSq13C, hSq12C, phaseC_mul, phaseC_mul]
      have hArg : -φ + -φ + φ = -φ := by ring
      rw [hArg]
      have hCast :
          -((ce : ℂ) * (se : ℂ)) * (((1 / 3 : ℝ) : ℂ) * ((1 / 2 : ℝ) : ℂ)) *
            ((ce : ℂ) * (ce : ℂ) * phaseC φ - (se : ℂ) * (se : ℂ) * phaseC (-φ)) =
          ((-(ce * se) / 6 : ℝ) : ℂ) *
            (((ce ^ 2 : ℝ) : ℂ) * phaseC φ - ((se ^ 2 : ℝ) : ℂ) * phaseC (-φ)) := by
        push_cast
        ring
      rw [hCast]
      simp only [Complex.mul_im, Complex.mul_re, Complex.sub_re, Complex.sub_im,
        Complex.ofReal_re, Complex.ofReal_im, phaseC_re, phaseC_im, Real.sin_neg, Real.cos_neg,
        zero_mul, add_zero, sub_zero]
      have hSum :
          -(ce * se) / 6 * (ce ^ 2 * Real.sin φ - se ^ 2 * -Real.sin φ) =
          -(ce * se * (ce ^ 2 + se ^ 2) * Real.sin φ) / 6 := by
        ring
      rw [hSum, hcs]
      ring
    exact ⟨hMem, hNorm02, hJ⟩
  refine ⟨⟨hTbmL, hTbmR, hTbmDet⟩, hTbmAng, hPmns, ?_⟩
  have h20 : (Real.sqrt (1 / 20)) ^ 2 = 1 / 20 := Real.sq_sqrt (by norm_num)
  exact ⟨by norm_num, by norm_num, by rw [h20]; norm_num⟩


/-! ## Section 6: Parameter-Compression Ledger & Exact Look-Elsewhere Phase-Grid Control -/

/-- Explicit degree-of-freedom ledger comparing unconstrained SM flavor (`19` real parameters)
    against discrete-geometry phase quantization + texture constraints. -/
structure FlavorBudgetLedger where
  nObsTotal : ℕ
  rDiscretePhases : ℕ
  rGeometricTextures : ℕ
  kEmpiricalModuli : ℕ

/-- Vibe discrete-geometry flavor ledger: `19` SM observables minus `2` discrete `ℤ_18` CP phases
    and `5` geometric texture relations (`GST Cabibbo`, `TBM θ_12, θ_23`, `Cabibbo-reactor θ_13`,
    `charged-lepton Koide Q = 2/3`), leaving `12` irreducible continuous mass/hierarchy moduli. -/
def vibeFlavorLedger : FlavorBudgetLedger :=
  ⟨19, 2, 5, 12⟩

/-- Single-trial null probability `p_0 = 2 ε / Δ` of a uniform phase landing within `ε` of a
    uniform discrete grid of spacing `Δ`. -/
noncomputable def phaseGridNullProb (eps deltaGrid : ℝ) : ℝ :=
  2 * eps / deltaGrid

/-- Headline 6 (`F-4` — Parameter-Compression Accounting & Honest Look-Elsewhere Closure Audit):
    1. Exact bridge to `Vibe.Frontier.smFlavorObs`: `smFlavorObs.total = 19` (`11` mass + `8` mixing),
       `vibeFlavorLedger.nObsTotal = smFlavorObs.total`.
    2. Exact progressive parameter compression:
       - Discrete `ℤ_18` phase quantization alone removes `2` continuous CP phases (`19 → 17`).
       - Adding the `5` discrete-geometry texture constraints (`GST + TBM + Cabibbo-reactor + Koide`)
         compresses `19 → 12` continuous moduli (`rTotal = 7`, `19 - 7 = 12`).
       - Honest Tier C moduli floor: `vibeFlavorLedger.kEmpiricalModuli = 12 > 0` continuous
         mass/hierarchy ratios remain empirical inputs unless dynamically derived from bare `U`.
    3. Exact look-elsewhere discrete phase-grid null probability theorem:
       - For ANY grid spacing `Δ > 0` and tolerance `0 < ε ≤ Δ / 2`, `0 < 2 ε / Δ ≤ 1`.
       - On a `20°` `ℤ_18` grid (`Δ = 20`):
         (i) hitting within `1.3°` (`70°` vs PDG `68.7°`) has exact single-trial null
             `p_0 = 13 / 100 > 1 / 10`;
         (ii) hitting within `8.7°` (`60°`/`80°` vs PDG `68.7°`) has exact single-trial null
             `p_0 = 87 / 100 > 4 / 5`. -/
theorem thm_f8_fl_parameter_compression_and_moduli_audit :
    (Vibe.Frontier.smFlavorObs.total = 19 ∧
     Vibe.Frontier.smFlavorObs.nMass = 11 ∧
     Vibe.Frontier.smFlavorObs.nMix = 8 ∧
     vibeFlavorLedger.nObsTotal = Vibe.Frontier.smFlavorObs.total) ∧
    (vibeFlavorLedger.nObsTotal - vibeFlavorLedger.rDiscretePhases = 17 ∧
     vibeFlavorLedger.rDiscretePhases + vibeFlavorLedger.rGeometricTextures = 7 ∧
     vibeFlavorLedger.nObsTotal -
       (vibeFlavorLedger.rDiscretePhases + vibeFlavorLedger.rGeometricTextures) =
       vibeFlavorLedger.kEmpiricalModuli ∧
     vibeFlavorLedger.kEmpiricalModuli = 12 ∧
     0 < vibeFlavorLedger.kEmpiricalModuli) ∧
    (∀ eps deltaGrid : ℝ, 0 < deltaGrid → 0 < eps → eps ≤ deltaGrid / 2 →
      0 < phaseGridNullProb eps deltaGrid ∧ phaseGridNullProb eps deltaGrid ≤ 1) ∧
    (phaseGridNullProb (13 / 10) 20 = 13 / 100 ∧
     (1 / 10 : ℝ) < phaseGridNullProb (13 / 10) 20 ∧
     phaseGridNullProb (87 / 10) 20 = 87 / 100 ∧
     (4 / 5 : ℝ) < phaseGridNullProb (87 / 10) 20) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · refine ⟨by decide, by decide, by decide, by decide⟩
  · refine ⟨by decide, by decide, by decide, by decide, by decide⟩
  · intro eps deltaGrid hDelta hEps hLe
    unfold phaseGridNullProb
    refine ⟨div_pos (by linarith) hDelta, ?_⟩
    rw [div_le_one hDelta]
    linarith
  · unfold phaseGridNullProb
    exact ⟨by norm_num, by norm_num, by norm_num, by norm_num⟩

end Frontier8
end Vibe

end
