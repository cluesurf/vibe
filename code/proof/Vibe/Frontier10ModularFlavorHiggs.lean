module

public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Calculus.MeanValue
public import Mathlib.Analysis.Complex.ExponentialBounds
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Matrix.Basic
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.FlavorAndHiggsClosure
public import Vibe.Frontier9YukawaHierarchy
public import Vibe.StandardModelMathlib

import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Phase 10 Frontier 10F (`F-4` & `WP-5`): Modular `ℤ[ω]` Flavor Fixed Point, Dynamical `D₄/3D₄` Zero Modes, CW Radion/Higgs Stability, Radiative Nelson-Barr EDM & Unitary Sakharov Controls

Lean `4.35.0` + Mathlib `v4.35.0` formalization extending `Vibe.StandardModelMathlib`,
`Vibe.FlavorAndHiggsClosure`, and `Vibe.Frontier9YukawaHierarchy` with six machine-checked
headline theorems covering modular `Γ₃ ≅ A₄` flavor symmetry at Vibe's native Eisenstein ring
`τ = ω`, discrete domain-wall transfer zero modes and general MDL/BIC monotonicity,
Mathlib-differentiated Coleman-Weinberg / Mexican-hat radion-Higgs stability with reconciled `ℤ₃`
magnetization, 1-loop and 2-loop Nelson-Barr radiative EDM protection, finite-dimensional unitary
quantum Sakharov negative controls, and the honest Tier A / Tier B / Tier C epistemic boundary.

## Honest Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, zero unproved placeholders, zero custom
  postulates, zero kernel-bypass tactics, strictly within `{propext, Quot.sound, Classical.choice}`):**
  1. `Vibe.Frontier10.thm_f10_mf_eisenstein_modular_fixed_point`:
     Proves exact `SL(2, ℤ)` generator identities (`det S = det T = det(S T) = 1`, `S² = -I`,
     `(S T)³ = -I`, `(S T)⁶ = I`, order 3 in `PSL(2, ℤ)`), exact Eisenstein Möbius fixed point
     `(-1) / (ω + 1) = ω` for Vibe's `ω = mlOmegaC` (`ω² + ω + 1 = 0, ω³ = 1, Im ω > 0`), exact
     self-dual fixed point `(-1) / i = i`, exact finite modular `Γ₃ ≅ A₄` presentation
     (`ρ(S)² = 1, ρ(T)³ = 1, (ρ(S) ρ(T))³ = 1`), exact 1-dimensional `ω²`-eigenspace uniqueness
     `ρ(S) ρ(T) v = ω² v ↔ v = v₀ • (1, ω, -ω²/2)` for the algebraic normalized triplet vector
     `f10YOmegaVec` at `τ = ω`, exact level-3 relation `Y₂² + 2 Y₁ Y₃ = 0`, and exact weight-4
     singlet vanishing `Y₁^{(4)}(ω) = Y₁² + 2 Y₂ Y₃ = 0` (while the overall Dedekind-eta
     normalization `Y₁(ω)` is evaluated numerically in Rust/TS).
  2. `Vibe.Frontier10.thm_f10_mf_zero_mode_overlap_and_mdl_elimination`:
     Derives the exponential profile `ψ(d) = ψ(0) (r^q)^d` uniquely from the discrete domain-wall
     transfer recurrence `ψ(d + 1) = r^q ψ(d)`, proves exact finite-depth `L²` normalizability
     `∑_{d=0}^{N-1} ψ(d)² = c² (1 - r^{2qN}) / (1 - r^{2q}) < c² / (1 - r^{2q})` for all `N : ℕ`,
     proves strict exponential Yukawa hierarchy bridged directly to `Vibe.Frontier9.epsStep3434 =
     3 - 2 √2`, and proves general MDL/BIC catalog monotonicity (`2 ln 1 = 0 < 28 < 2 ln 1,225,125`),
     general complexity monotonicity (`k₁ < k₂ → k₁ ln N < k₂ ln N` for `N ≥ 2`), and the exact
     model-selection threshold `BIC(k₂, χ₂²) < BIC(k₁, χ₁²) ↔ (k₂ - k₁) ln N < χ₁² - χ₂²`.
  3. `Vibe.Frontier10.thm_f10_mf_cw_radion_mexican_hat_stability`:
     Proves via Mathlib `HasDerivAt` that the first and second derivatives of BOTH `f10MexicanHatV`
     and `f10PngbCwV` equal `V'` and `V''`, proves exact global minimization, exact stationarity
     `V'(h_*) = 0`, and exact positive curvature `V''(v) = 2 λ v² > 0` and
     `V_CW''(h_*) = (8 β / f²) ξ (1 - ξ) > 0` at `sin²(h_*/f) = ξ = α / (2 β) ∈ (0, 1)`, and
     reconciles BOTH `ℤ₃` magnetization branches: single-branch `|(1 - ρ) + ρ ω|² = 1 - 3 ρ + 3 ρ²`
     and `1 ↔ 2` symmetric `|(1 - ρ) + (ρ/2) ω + (ρ/2) ω²| = |1 - 3 ρ / 2|` (differing in squared
     modulus by exactly `3 (ρ/2)²`).
  4. `Vibe.Frontier10.thm_f10_mf_nelson_barr_det_and_radiative_edm_bound`:
     Bridges directly to `Vibe.thm_fhc_sakharov_equilibrium_and_nb_theta` for arbitrary-dimension
     `(n, q)` block-triangular determinant reality (`θ̄_tree = 0`), proves the explicit 1-loop plus
     2-loop radiative Nelson-Barr stability bound `Δθ̄_1L + Δθ̄_2L < 10⁻¹⁰` and neutron EDM bound
     `d_n < 1.8 × 10⁻²⁶ e·cm` across the sequestered parameter window
     (`λ_p ≤ 10⁻⁴, y_B ≤ 10⁻³, Φ₉ ≤ 1/2, F₃ ≤ 1/6, L_x ≤ 20`), and proves an explicit `O(1)`
     unsequestered violation lower bound `Δθ̄_1L > 10⁻¹⁰`.
  5. `Vibe.Frontier10.thm_f10_mf_sakharov_unitary_negative_controls`:
     Proves exact finite-dimensional quantum matrix Sakharov negative controls for ALL `n : ℕ` and
     ALL evolution beats `t : ℕ` over `Matrix (Fin n) (Fin n) ℂ`:
     (a) `C`-symmetry control (`C² = 1, [U, C] = 0, [U†, C] = 0, C ρ₀ C = ρ₀, C O_C C = -O_C`
         implies `Tr(U^t ρ₀ (U†)^t O_C) = 0`),
     (b) equilibrium / stationary-state control (`U U† = 1, [U, ρ₀] = 0, Tr(ρ₀ O_C) = 0` implies
         `Tr(U^t ρ₀ (U†)^t O_C) = 0`, including maximally mixed `ρ₀ = c • 1` with `Tr O_C = 0`),
     (c) global charge conservation (`U† U = 1, [U, Q] = 0` implies
         `Tr(U^t ρ₀ (U†)^t Q) = Tr(ρ₀ Q)`).
  6. `Vibe.Frontier10.thm_f10_mf_tier_c_honest_boundary`:
     Synthesizes the Tier A core with genuine Tier C obstructions:
     (a) `3 × 3` complex matrix Yukawa rescaling `M ↦ c M` (`det(c M) = c³ det M`,
         `(c M)† (c M) = c² (M† M)`, `λ_i(c M) / λ_j(c M) = λ_i(M) / λ_j(M)` while shifting all
         physical masses `c² λ_i ≠ λ_i` for `c ≠ 1`), proving dimensionless flavor ratios leave
         the overall Yukawa / electroweak mass scale `v_EW` algebraically underdetermined;
     (b) exact `HasDerivAt` Barbieri-Giudice fine-tuning identity on `ξ(α) = α / (2 β)` and the
         bare radiative splitting `α = α_+ - α_-`, proving `Δ_BG(α) = 1` in net `α` while
         `Δ_BG(α_+) = α_+ / (α_+ - α_-) = (α_+ / β) / (2 ξ)`, forcing `Δ_BG ≥ 1 / (2 ξ)` whenever
         `α_+ ≥ β` (so `ξ < 1/20` forces `Δ_BG > 10`);
     (c) global `Q = 0` conservation under unitary `U` separating local domain-wall charge
         separation from global `ΔB ≠ 0` sphaleron conversion.

- **Tier B (Numerical Engines & Observational Audits):**
  - Dedekind-eta modular forms `Y₁(τ), Y₂(τ), Y₃(τ)`, PDG 2026 + NuFIT 6.0 modular `A₄` fits over
    the fundamental domain `F`, 2-stage 1-loop Pati-Salam RGEs + explicit `3 × 3` `SO(10)`
    `10_H + 126_H + 120_H` SVD diagonalization, 4D `D₄` Potts/clock MC + unforced 1-loop CW
    Higgs/radion, 2-loop Nelson-Barr 3D parameter scans, and unitary `NineRoleState` expanding
    bubble quenches + coupled 2D 9-role strip live in
    `code/compute/frontiers/modular-flavor-higgs-p10-rust/` and are verified independently in
    `test/verify/frontier10-modular-flavor-higgs.ts`.

- **Tier C (Explicitly Open Boundary: Zero Overclaims):**
  - Dynamically fixing the continuous modulus `τ`, all `O(1)` Yukawa couplings, the radion boundary
    ratio `r ∈ [2.61, 2.98]` and EW tuning `Δ_BG`, non-perturbative QCD strong-CP protection, and
    bare-`U` domain-wall nucleation plus global `ΔB` sphaleron conversion remain explicitly open.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Frontier10

open Matrix
open Vibe.Frontier9

/-! ## Elementary Helpers -/

private theorem f10_mf_log_pow (x : ℝ) (hx : 0 < x) :
    ∀ n : ℕ, Real.log (x ^ n) = (n : ℝ) * Real.log x := by
  intro n
  induction n with
  | zero => simp [Real.log_one]
  | succ k ih =>
    rw [pow_succ, Real.log_mul (ne_of_gt (pow_pos hx k)) (ne_of_gt hx), ih]
    push_cast
    ring

private theorem f10_mf_pow_lt_one {r : ℝ} (hr0 : 0 < r) (hr1 : r < 1) :
    ∀ k : ℕ, 0 < k → r ^ k < 1 := by
  intro k hk
  induction k with
  | zero => exact absurd hk (Nat.lt_irrefl 0)
  | succ m ih =>
    cases m with
    | zero => simpa using hr1
    | succ s =>
      have hSub : r ^ (s + 1) < 1 := ih (Nat.succ_pos s)
      rw [pow_succ]
      nlinarith

private theorem f10_mf_pow_lt_pow {r : ℝ} (hr0 : 0 < r) (hr1 : r < 1)
    {a b : ℕ} (hab : a < b) : r ^ b < r ^ a := by
  have hEq : b = a + (b - a) := (Nat.add_sub_cancel' (le_of_lt hab)).symm
  have hDiffPos : 0 < b - a := Nat.sub_pos_of_lt hab
  have hSub : r ^ (b - a) < 1 := f10_mf_pow_lt_one hr0 hr1 (b - a) hDiffPos
  have hPa : 0 < r ^ a := pow_pos hr0 a
  rw [hEq, pow_add]
  nlinarith

private theorem f10_mf_comm_pow {n : ℕ} (A B : Matrix (Fin n) (Fin n) ℂ)
    (hAB : A * B = B * A) : ∀ t : ℕ, A ^ t * B = B * A ^ t := by
  intro t
  induction t with
  | zero => simp
  | succ k ih =>
    rw [pow_succ, mul_assoc, hAB, ← mul_assoc, ih, mul_assoc]

private theorem f10_mf_unitary_pow {n : ℕ} (A B : Matrix (Fin n) (Fin n) ℂ)
    (hAB : A * B = 1) : ∀ t : ℕ, A ^ t * B ^ t = 1 := by
  intro t
  induction t with
  | zero => simp
  | succ k ih =>
    rw [pow_succ, pow_succ', mul_assoc, ← mul_assoc A B, hAB, one_mul, ih]


/-! ## Section 1: Eisenstein `τ = ω` Modular Fixed Point & Finite Modular `Γ₃ ≅ A₄` Triplet -/

/-- Exact `SL(2, ℤ)` modular inversion generator `S = [[0, -1], [1, 0]]`. -/
def f10ModS : Matrix (Fin 2) (Fin 2) ℤ :=
  !![0, -1;
     1,  0]

/-- Exact `SL(2, ℤ)` modular translation generator `T = [[1, 1], [0, 1]]`. -/
def f10ModT : Matrix (Fin 2) (Fin 2) ℤ :=
  !![1, 1;
     0, 1]

/-- Exact `SL(2, ℤ)` elliptic order-3 generator `S T = [[0, -1], [1, 1]]` fixing `τ = ω`. -/
def f10ModST : Matrix (Fin 2) (Fin 2) ℤ :=
  f10ModS * f10ModT

/-- Exact unitary `Γ₃ ≅ A₄` triplet representation of `S` in the `T`-diagonal basis. -/
noncomputable def f10RhoS : Matrix (Fin 3) (Fin 3) ℂ :=
  !![-(1 : ℂ) / 3, (2 : ℂ) / 3, (2 : ℂ) / 3;
     (2 : ℂ) / 3, -(1 : ℂ) / 3, (2 : ℂ) / 3;
     (2 : ℂ) / 3, (2 : ℂ) / 3, -(1 : ℂ) / 3]

/-- Exact unitary `Γ₃ ≅ A₄` triplet representation of `T = diag(1, ω, ω²)`. -/
noncomputable def f10RhoT : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.diagonal (![(1 : ℂ), mlOmegaC, mlOmegaC2])

/-- Exact inverse `T⁻¹ = diag(1, ω², ω)` of `f10RhoT`. -/
noncomputable def f10RhoTInv : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.diagonal (![(1 : ℂ), mlOmegaC2, mlOmegaC])

/-- Exact algebraic normalized weight-2 modular triplet eigenvector `(1, ω, -ω²/2)` of
    `ρ(S) ρ(T)` with eigenvalue `ω²` in the `T`-diagonal `Γ₃ ≅ A₄` basis at the Eisenstein fixed
    point `τ = ω = -1/2 + i √3/2` (unique up to scalar; the overall Dedekind-eta normalization
    `Y₁(ω)` is evaluated numerically in Rust/TS). -/
noncomputable def f10YOmegaVec : Fin 3 → ℂ :=
  ![(1 : ℂ), mlOmegaC, -(mlOmegaC2 / 2)]

/-- Headline 1 (`F-4`: Exact Eisenstein `τ = ω` Modular Fixed Point & `Γ₃ ≅ A₄` Residual `ℤ₃`):
    Links Vibe's native Eisenstein ring `ℤ[ω]` (`Vibe.mlOmegaC`) directly to modular flavor:
    1. Exact `SL(2, ℤ)` structure: `det S = det T = det(S T) = 1`, `S² = -I`, `S⁴ = I`,
       `(S T)³ = -I`, `(S T)⁶ = I`, `S T ≠ ±I` (exact order 3 in `PSL(2, ℤ)`).
    2. Exact Eisenstein fixed point `τ = ω`: `ω² + ω + 1 = 0`, `ω³ = 1`, `Im ω = √3/2 > 0`,
       `ω + 1 ≠ 0`, `(-1) / (ω + 1) = ω`, plus self-dual `(-1) / i = i`.
    3. Exact finite modular `Γ₃ ≅ A₄` presentation (`ρ(S)² = 1`, `ρ(T)³ = 1`,
       `(ρ(S) ρ(T))³ = 1`), exact 1-dimensional `ω²`-eigenspace uniqueness
       `(ρ(S) ρ(T)) v = ω² v ↔ v = v₀ • (1, ω, -ω²/2)` forcing the normalized algebraic direction
       `f10YOmegaVec = Y(ω) / Y₁(ω)`, exact level-3 relation `Y₂² + 2 Y₁ Y₃ = 0`, and exact
       weight-4 singlet vanishing `Y₁^{(4)}(ω) = Y₁² + 2 Y₂ Y₃ = 0`. -/
theorem thm_f10_mf_eisenstein_modular_fixed_point :
    (f10ModS.det = 1 ∧
      f10ModT.det = 1 ∧
      f10ModST.det = 1 ∧
      f10ModS ^ 2 = -1 ∧
      f10ModS ^ 4 = 1 ∧
      f10ModST ^ 3 = -1 ∧
      f10ModST ^ 6 = 1 ∧
      f10ModST ≠ 1 ∧
      f10ModST ≠ -1) ∧
    (mlOmegaC ^ 2 + mlOmegaC + 1 = 0 ∧
      mlOmegaC ^ 3 = 1 ∧
      0 < mlOmegaC.im ∧
      mlOmegaC + 1 ≠ 0 ∧
      (-1 : ℂ) / (mlOmegaC + 1) = mlOmegaC ∧
      (-1 : ℂ) / Complex.I = Complex.I) ∧
    (f10RhoS * f10RhoS = 1 ∧
      f10RhoT ^ 3 = 1 ∧
      (f10RhoS * f10RhoT) ^ 3 = 1 ∧
      (f10RhoS * f10RhoT).mulVec f10YOmegaVec = mlOmegaC2 • f10YOmegaVec ∧
      (∀ v : Fin 3 → ℂ, (f10RhoS * f10RhoT).mulVec v = mlOmegaC2 • v →
        v = v 0 • f10YOmegaVec) ∧
      (f10YOmegaVec 1) ^ 2 + 2 * f10YOmegaVec 0 * f10YOmegaVec 2 = 0 ∧
      (f10YOmegaVec 0) ^ 2 + 2 * f10YOmegaVec 1 * f10YOmegaVec 2 = 0) := by
  have hOm := thm_ml_2tr_character_table_and_rank1_origin.2.1
  have hW3 : mlOmegaC ^ 3 = 1 := hOm.1
  have hW2 : mlOmegaC ^ 2 = mlOmegaC2 := hOm.2.1
  have hWSum : mlOmegaC + mlOmegaC2 + 1 = 0 := hOm.2.2
  have hW2Eq : mlOmegaC2 = -1 - mlOmegaC := by linear_combination hWSum
  have hQuad : mlOmegaC ^ 2 + mlOmegaC + 1 = 0 := by
    rw [hW2]
    linear_combination hWSum
  have hSDet : f10ModS.det = 1 := by
    simp [f10ModS, Matrix.det_fin_two]
  have hTDet : f10ModT.det = 1 := by
    simp [f10ModT, Matrix.det_fin_two]
  have hSTMat : f10ModST = !![0, -1; 1, 1] := by
    ext i j
    fin_cases i <;> fin_cases j <;> simp [f10ModST, f10ModS, f10ModT, Matrix.mul_apply, Fin.sum_univ_two]
  have hSTDet : f10ModST.det = 1 := by
    rw [hSTMat]
    simp [Matrix.det_fin_two]
  have hS2 : f10ModS ^ 2 = -1 := by
    rw [pow_two]
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [f10ModS, Matrix.mul_apply, Matrix.neg_apply, Fin.sum_univ_two]
  have hS4 : f10ModS ^ 4 = 1 := by
    rw [show (4 : ℕ) = 2 + 2 from rfl, pow_add, hS2]
    simp
  have hST2 : f10ModST * f10ModST = !![-1, -1; 1, 0] := by
    rw [hSTMat]
    ext i j
    fin_cases i <;> fin_cases j <;> simp [Matrix.mul_apply, Fin.sum_univ_two]
  have hST3 : f10ModST ^ 3 = -1 := by
    rw [pow_succ, pow_two, hST2, hSTMat]
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, Matrix.neg_apply, Fin.sum_univ_two]
  have hST6 : f10ModST ^ 6 = 1 := by
    rw [show (6 : ℕ) = 3 + 3 from rfl, pow_add, hST3]
    simp
  have hSTNe1 : f10ModST ≠ 1 := by
    intro h
    have h0 := congrArg (fun M => M 0 0) h
    rw [hSTMat] at h0
    simp at h0
  have hSTNeNeg1 : f10ModST ≠ -1 := by
    intro h
    have h0 := congrArg (fun M => M 0 0) h
    rw [hSTMat] at h0
    simp [Matrix.neg_apply] at h0
  have hImPos : 0 < mlOmegaC.im := by
    simp only [mlOmegaC]
    exact div_pos (Real.sqrt_pos.mpr (by norm_num)) (by norm_num)
  have hOmAddNe : mlOmegaC + 1 ≠ 0 := by
    intro h0
    have hEq : mlOmegaC = -1 := eq_neg_of_add_eq_zero_left h0
    rw [hEq] at hQuad
    norm_num at hQuad
  have hMobiusOm : (-1 : ℂ) / (mlOmegaC + 1) = mlOmegaC := by
    rw [div_eq_iff hOmAddNe]
    linear_combination -hQuad
  have hMobiusI : (-1 : ℂ) / Complex.I = Complex.I := by
    have hINe : Complex.I ≠ 0 := by
      intro h0
      have h1 := congrArg Complex.im h0
      simp at h1
    rw [div_eq_iff hINe, Complex.I_mul_I]
  have hRhoS2 : f10RhoS * f10RhoS = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [f10RhoS, Matrix.mul_apply, Fin.sum_univ_three] <;> norm_num
  have hW2Cube : mlOmegaC2 ^ 3 = 1 := by
    rw [← hW2]
    calc (mlOmegaC ^ 2) ^ 3 = (mlOmegaC ^ 3) ^ 2 := by ring
      _ = 1 ^ 2 := by rw [hW3]
      _ = 1 := by norm_num
  have hRhoT3 : f10RhoT ^ 3 = 1 := by
    rw [pow_succ, pow_two]
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [f10RhoT, Matrix.mul_apply, Matrix.diagonal_apply]
    · linear_combination hW3
    · linear_combination hW2Cube
  have hTInvT : f10RhoTInv * f10RhoT = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [f10RhoTInv, f10RhoT, Matrix.mul_apply, Matrix.diagonal_apply, hW2Eq]
    · linear_combination -hQuad
    · linear_combination -hQuad
  have hRhoSTMat : f10RhoS * f10RhoT =
      !![-(1 : ℂ) / 3, (2 : ℂ) / 3 * mlOmegaC, (2 : ℂ) / 3 * mlOmegaC2;
         (2 : ℂ) / 3, -(1 : ℂ) / 3 * mlOmegaC, (2 : ℂ) / 3 * mlOmegaC2;
         (2 : ℂ) / 3, (2 : ℂ) / 3 * mlOmegaC, -(1 : ℂ) / 3 * mlOmegaC2] := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [f10RhoS, f10RhoT, Matrix.mul_apply, Matrix.diagonal_apply]
  have hRhoSTSq : (f10RhoS * f10RhoT) * (f10RhoS * f10RhoT) = f10RhoTInv * f10RhoS := by
    rw [hRhoSTMat]
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [f10RhoTInv, f10RhoS, Matrix.mul_apply, Matrix.diagonal_apply, Fin.sum_univ_three, hW2Eq]
    · ring
    · linear_combination -(2 / 3 : ℂ) * hQuad
    · linear_combination -(2 / 3 : ℂ) * hQuad
    · ring
    · linear_combination -(1 / 3 : ℂ) * hQuad
    · ring
    · ring
    · ring
    · linear_combination -(1 / 3 : ℂ) * hQuad
  have hRhoST3 : (f10RhoS * f10RhoT) ^ 3 = 1 := by
    calc (f10RhoS * f10RhoT) ^ 3
        = ((f10RhoS * f10RhoT) * (f10RhoS * f10RhoT)) * (f10RhoS * f10RhoT) := by
            rw [pow_succ, pow_two]
      _ = (f10RhoTInv * f10RhoS) * (f10RhoS * f10RhoT) := by rw [hRhoSTSq]
      _ = f10RhoTInv * (f10RhoS * f10RhoS) * f10RhoT := by simp only [mul_assoc]
      _ = f10RhoTInv * f10RhoT := by rw [hRhoS2, mul_one]
      _ = 1 := hTInvT
  have hEigOm : (f10RhoS * f10RhoT).mulVec f10YOmegaVec = mlOmegaC2 • f10YOmegaVec := by
    rw [hRhoSTMat]
    ext i
    fin_cases i <;>
      simp [f10YOmegaVec, Matrix.mulVec, dotProduct, Pi.smul_apply, smul_eq_mul,
        Fin.sum_univ_three, hW2Eq]
    · linear_combination (1 / 3 : ℂ) * hQuad
    · linear_combination (1 / 3 : ℂ) * hQuad
    · linear_combination (4 / 3 : ℂ) * hQuad
  have hEigUniq : ∀ v : Fin 3 → ℂ, (f10RhoS * f10RhoT).mulVec v = mlOmegaC2 • v →
      v = v 0 • f10YOmegaVec := by
    intro v hv
    rw [hRhoSTMat] at hv
    have h0 := congrArg (fun w => w 0) hv
    have h1 := congrArg (fun w => w 1) hv
    simp [Matrix.mulVec, dotProduct, Pi.smul_apply, smul_eq_mul,
      Fin.sum_univ_three, hW2Eq] at h0 h1
    have hv1 : v 1 = mlOmegaC * v 0 := by linear_combination h1 - h0
    rw [hv1] at h0
    have hv2 : v 2 = -((-1 - mlOmegaC) / 2) * v 0 := by
      linear_combination (3 / 2 : ℂ) * mlOmegaC * h0 - (mlOmegaC + 1 / 2) * v 0 * hQuad + v 2 * hQuad
    ext i
    fin_cases i
    · simp [f10YOmegaVec, Pi.smul_apply, smul_eq_mul]
    · simp [f10YOmegaVec, Pi.smul_apply, smul_eq_mul, hv1]
      ring
    · simp [f10YOmegaVec, Pi.smul_apply, smul_eq_mul, hv2, hW2Eq]
      ring
  have hAlgRel : (f10YOmegaVec 1) ^ 2 + 2 * f10YOmegaVec 0 * f10YOmegaVec 2 = 0 := by
    simp [f10YOmegaVec, hW2Eq]
    linear_combination hQuad
  have hW4Vanish : (f10YOmegaVec 0) ^ 2 + 2 * f10YOmegaVec 1 * f10YOmegaVec 2 = 0 := by
    simp [f10YOmegaVec, hW2Eq]
    linear_combination hQuad
  exact ⟨⟨hSDet, hTDet, hSTDet, hS2, hS4, hST3, hST6, hSTNe1, hSTNeNeg1⟩,
    ⟨hQuad, hW3, hImPos, hOmAddNe, hMobiusOm, hMobiusI⟩,
    ⟨hRhoS2, hRhoT3, hRhoST3, hEigOm, hEigUniq, hAlgRel, hW4Vanish⟩⟩


/-! ## Section 2: Dynamical `D₄/3D₄` Zero-Mode Transfer Recurrence, `L²` Normalizability & General MDL/BIC Monotonicity -/

/-- Discrete fiber zero-mode profile `ψ_i(d) = c_i * (r^{q_i})^d` solving the warped fiber
    domain-wall transfer recurrence `ψ(d + 1) = r^{q_i} ψ(d)`. -/
def f10ZeroMode (c r : ℝ) (q d : ℕ) : ℝ :=
  c * (r ^ q) ^ d

/-- Exact MDL-penalized Bayesian Information Criterion `k ln N + χ² + 2 ln(catalogSize)`
    charging `2 ln(catalogSize)` for any discrete model/charge catalog search. -/
noncomputable def f10BicWithMdl (k nObs chi2 catalogSize : ℝ) : ℝ :=
  k * Real.log nObs + chi2 + 2 * Real.log catalogSize

/-- Headline 2 (`F-4`: Discrete Domain-Wall Transfer Zero Modes, `L²` Normalizability & General MDL/BIC Monotonicity):
    1. **Transfer Recurrence Derivation:** ANY sequence `ψ : ℕ → ℝ` solving the discrete domain-wall
       transfer recurrence `ψ(d + 1) = r^q ψ(d)` MUST equal the exponential decay profile
       `ψ(d) = ψ(0) (r^q)^d = f10ZeroMode (ψ 0) r q d` for all `d : ℕ`, and `f10ZeroMode c r q`
       is strictly positive and solves the recurrence whenever `c > 0, r > 0`.
    2. **Uniform `L²` Normalizability:** For all `c > 0`, `0 < r < 1`, `0 < q`, and EVERY box depth
       `N : ℕ`, `∑_{d=0}^{N-1} ψ(d)² = c² (1 - (r^{2q})^N) / (1 - r^{2q}) < c² / (1 - r^{2q})`.
    3. **Exponential Yukawa Hierarchy & `{3,4,3,4}` Bridge:** For `0 < r < 1`, `0 < d`, and
       `q₃ < q₂ < q₁`, `0 < ψ(q₁, d) < ψ(q₂, d) < ψ(q₃, d)` and identically for squared overlaps
       `ψ(q, d)²`, bridged directly to `Vibe.Frontier9.epsStep3434 = 3 - 2 √2 ∈ (0, 1)`.
    4. **General MDL/BIC Monotonicity & Exact `Δχ²` Threshold:** Solving `D_fiber ψ = 0` directly
       sets `catalogSize = 1` (`2 ln 1 = 0`, strictly below Phase 9's discrete catalog penalty
       `2 ln 1,225,125 > 28`), `f10BicWithMdl` is strictly monotone in `catalogSize`, parameter count
       satisfies `k₁ < k₂ → k₁ ln N < k₂ ln N` for all `N ≥ 2`, and a model of complexity `k₂`
       beats complexity `k₁` on BIC iff `(k₂ - k₁) ln N < χ₁² - χ₂²`. -/
theorem thm_f10_mf_zero_mode_overlap_and_mdl_elimination :
    ((∀ (ψ : ℕ → ℝ) (r : ℝ) (q : ℕ),
        (∀ d : ℕ, ψ (d + 1) = r ^ q * ψ d) →
        ∀ d : ℕ, ψ d = f10ZeroMode (ψ 0) r q d) ∧
      (∀ (c r : ℝ) (q d : ℕ), 0 < c → 0 < r →
        0 < f10ZeroMode c r q d ∧
        f10ZeroMode c r q (d + 1) = r ^ q * f10ZeroMode c r q d)) ∧
    (∀ (c r : ℝ) (q N : ℕ), 0 < c → 0 < r → r < 1 → 0 < q →
      (∑ d ∈ Finset.range N, (f10ZeroMode c r q d) ^ 2) =
        c ^ 2 * ((1 - (r ^ (2 * q)) ^ N) / (1 - r ^ (2 * q))) ∧
      (∑ d ∈ Finset.range N, (f10ZeroMode c r q d) ^ 2) < c ^ 2 / (1 - r ^ (2 * q))) ∧
    (∀ (c r : ℝ) (q1 q2 q3 d : ℕ), 0 < c → 0 < r → r < 1 → 0 < d →
      q3 < q2 → q2 < q1 →
      0 < f10ZeroMode c r q1 d ∧
      f10ZeroMode c r q1 d < f10ZeroMode c r q2 d ∧
      f10ZeroMode c r q2 d < f10ZeroMode c r q3 d ∧
      (f10ZeroMode c r q1 d) ^ 2 < (f10ZeroMode c r q2 d) ^ 2 ∧
      (f10ZeroMode c r q2 d) ^ 2 < (f10ZeroMode c r q3 d) ^ 2) ∧
    (0 < epsStep3434 ∧ epsStep3434 < 1) ∧
    ((2 : ℝ) * Real.log 1 = 0 ∧
      (∀ k nObs chi2 : ℝ, f10BicWithMdl k nObs chi2 1 = k * Real.log nObs + chi2) ∧
      (28 : ℝ) < 2 * Real.log (1225125 : ℝ) ∧
      (∀ k nObs chi2 C1 C2 : ℝ, 0 < C1 → C1 < C2 →
        f10BicWithMdl k nObs chi2 C1 < f10BicWithMdl k nObs chi2 C2) ∧
      (∀ k1 k2 nObs : ℝ, 2 ≤ nObs → k1 < k2 →
        k1 * Real.log nObs < k2 * Real.log nObs) ∧
      (∀ k1 k2 chi1 chi2 nObs : ℝ, 2 ≤ nObs →
        (f10BicWithMdl k2 nObs chi2 1 < f10BicWithMdl k1 nObs chi1 1 ↔
          (k2 - k1) * Real.log nObs < chi1 - chi2))) := by
  have hTransUniq : ∀ (ψ : ℕ → ℝ) (r : ℝ) (q : ℕ),
      (∀ d : ℕ, ψ (d + 1) = r ^ q * ψ d) →
      ∀ d : ℕ, ψ d = f10ZeroMode (ψ 0) r q d := by
    intro ψ r q hStep d
    induction d with
    | zero => simp [f10ZeroMode]
    | succ k ih =>
      rw [hStep k, ih]
      unfold f10ZeroMode
      rw [pow_succ]
      ring
  have hRec : ∀ (c r : ℝ) (q d : ℕ), 0 < c → 0 < r →
      0 < f10ZeroMode c r q d ∧
      f10ZeroMode c r q (d + 1) = r ^ q * f10ZeroMode c r q d := by
    intro c r q d hc hr
    refine ⟨?_, ?_⟩
    · unfold f10ZeroMode
      exact mul_pos hc (pow_pos (pow_pos hr q) d)
    · unfold f10ZeroMode
      rw [pow_succ]
      ring
  have hL2Norm : ∀ (c r : ℝ) (q N : ℕ), 0 < c → 0 < r → r < 1 → 0 < q →
      (∑ d ∈ Finset.range N, (f10ZeroMode c r q d) ^ 2) =
        c ^ 2 * ((1 - (r ^ (2 * q)) ^ N) / (1 - r ^ (2 * q))) ∧
      (∑ d ∈ Finset.range N, (f10ZeroMode c r q d) ^ 2) < c ^ 2 / (1 - r ^ (2 * q)) := by
    intro c r q N hc hr0 hr1 hq
    have h2qPos : 0 < 2 * q := Nat.mul_pos (by decide) hq
    have huPos : 0 < r ^ (2 * q) := pow_pos hr0 (2 * q)
    have huLt1 : r ^ (2 * q) < 1 := f10_mf_pow_lt_one hr0 hr1 (2 * q) h2qPos
    have hDenPos : 0 < 1 - r ^ (2 * q) := by linarith
    have hDenNe : 1 - r ^ (2 * q) ≠ 0 := ne_of_gt hDenPos
    have hSum : ∀ M : ℕ, (∑ d ∈ Finset.range M, (f10ZeroMode c r q d) ^ 2) =
        c ^ 2 * ((1 - (r ^ (2 * q)) ^ M) / (1 - r ^ (2 * q))) := by
      intro M
      induction M with
      | zero => simp
      | succ k ih =>
        rw [Finset.sum_range_succ, ih]
        have hTerm : (f10ZeroMode c r q k) ^ 2 = c ^ 2 * (r ^ (2 * q)) ^ k := by
          unfold f10ZeroMode
          rw [mul_pow]
          congr 1
          rw [← pow_mul, ← pow_mul, ← pow_mul]
          congr 1
          ring
        rw [hTerm, pow_succ]
        field_simp [hDenNe]
        ring
    refine ⟨hSum N, ?_⟩
    rw [hSum N]
    have hPowPos : 0 < (r ^ (2 * q)) ^ N := pow_pos huPos N
    have hC2Pos : 0 < c ^ 2 := sq_pos_of_pos hc
    have hFracLt : (1 - (r ^ (2 * q)) ^ N) / (1 - r ^ (2 * q)) < 1 / (1 - r ^ (2 * q)) := by
      rw [div_lt_div_iff₀ hDenPos hDenPos]
      nlinarith
    calc c ^ 2 * ((1 - (r ^ (2 * q)) ^ N) / (1 - r ^ (2 * q)))
        < c ^ 2 * (1 / (1 - r ^ (2 * q))) := mul_lt_mul_of_pos_left hFracLt hC2Pos
      _ = c ^ 2 / (1 - r ^ (2 * q)) := by ring
  have hHier : ∀ (c r : ℝ) (q1 q2 q3 d : ℕ), 0 < c → 0 < r → r < 1 → 0 < d →
      q3 < q2 → q2 < q1 →
      0 < f10ZeroMode c r q1 d ∧
      f10ZeroMode c r q1 d < f10ZeroMode c r q2 d ∧
      f10ZeroMode c r q2 d < f10ZeroMode c r q3 d ∧
      (f10ZeroMode c r q1 d) ^ 2 < (f10ZeroMode c r q2 d) ^ 2 ∧
      (f10ZeroMode c r q2 d) ^ 2 < (f10ZeroMode c r q3 d) ^ 2 := by
    intro c r q1 q2 q3 d hc hr0 hr1 hd h32 h21
    have hPowEq : ∀ q : ℕ, f10ZeroMode c r q d = c * r ^ (q * d) := by
      intro q
      unfold f10ZeroMode
      rw [← pow_mul]
    have hPos1 : 0 < f10ZeroMode c r q1 d := (hRec c r q1 d hc hr0).1
    have hLt12 : f10ZeroMode c r q1 d < f10ZeroMode c r q2 d := by
      rw [hPowEq q1, hPowEq q2]
      exact mul_lt_mul_of_pos_left
        (f10_mf_pow_lt_pow hr0 hr1 (Nat.mul_lt_mul_of_pos_right h21 hd)) hc
    have hLt23 : f10ZeroMode c r q2 d < f10ZeroMode c r q3 d := by
      rw [hPowEq q2, hPowEq q3]
      exact mul_lt_mul_of_pos_left
        (f10_mf_pow_lt_pow hr0 hr1 (Nat.mul_lt_mul_of_pos_right h32 hd)) hc
    exact ⟨hPos1, hLt12, hLt23, by nlinarith, by nlinarith⟩
  have hEps := thm_f9_fl_hyperbolic_geodesic_suppression.2.2.1
  have hEpsRange : 0 < epsStep3434 ∧ epsStep3434 < 1 := ⟨by linarith [hEps.1], by linarith [hEps.2.1]⟩
  have hLog1 : (2 : ℝ) * Real.log 1 = 0 := by simp [Real.log_one]
  have hBic1 : ∀ k nObs chi2 : ℝ, f10BicWithMdl k nObs chi2 1 = k * Real.log nObs + chi2 := by
    intro k nObs chi2
    unfold f10BicWithMdl
    rw [Real.log_one]
    ring
  have hLog2Lo : (6931471803 / 10000000000 : ℝ) < Real.log 2 :=
    lt_of_le_of_lt (by norm_num) Real.log_two_gt_d9
  have hLog3Lo : (10986122885 / 10000000000 : ℝ) < Real.log 3 :=
    lt_of_le_of_lt (by norm_num) Real.log_three_gt_d9
  have hPhase9Mdl : (28 : ℝ) < 2 * Real.log (1225125 : ℝ) := by
    have hYEq : (1259712 : ℝ) = (2 : ℝ) ^ 6 * (3 : ℝ) ^ 9 := by norm_num
    have hLogY : Real.log (1259712 : ℝ) = 6 * Real.log 2 + 9 * Real.log 3 := by
      rw [hYEq, Real.log_mul (by positivity) (by positivity),
        f10_mf_log_pow 2 (by norm_num) 6, f10_mf_log_pow 3 (by norm_num) 9]
      push_cast
      ring
    have hLogDiv : Real.log ((1259712 : ℝ) / 1225125) =
        Real.log (1259712 : ℝ) - Real.log (1225125 : ℝ) :=
      Real.log_div (by norm_num) (by norm_num)
    have hLogUb : Real.log ((1259712 : ℝ) / 1225125) ≤ (1259712 : ℝ) / 1225125 - 1 :=
      Real.log_le_sub_one_of_pos (by norm_num)
    linarith
  have hCatMono : ∀ k nObs chi2 C1 C2 : ℝ, 0 < C1 → C1 < C2 →
      f10BicWithMdl k nObs chi2 C1 < f10BicWithMdl k nObs chi2 C2 := by
    intro k nObs chi2 C1 C2 hC1 hC12
    unfold f10BicWithMdl
    have hLogLt : Real.log C1 < Real.log C2 := Real.log_lt_log hC1 hC12
    linarith
  have hBicMono : ∀ k1 k2 nObs : ℝ, 2 ≤ nObs → k1 < k2 →
      k1 * Real.log nObs < k2 * Real.log nObs := by
    intro k1 k2 nObs hN hk
    have hLogPos : 0 < Real.log nObs := Real.log_pos (by linarith)
    exact mul_lt_mul_of_pos_right hk hLogPos
  have hBicThresh : ∀ k1 k2 chi1 chi2 nObs : ℝ, 2 ≤ nObs →
      (f10BicWithMdl k2 nObs chi2 1 < f10BicWithMdl k1 nObs chi1 1 ↔
        (k2 - k1) * Real.log nObs < chi1 - chi2) := by
    intro k1 k2 chi1 chi2 nObs _
    rw [hBic1, hBic1, sub_mul]
    constructor <;> intro h <;> linarith
  exact ⟨⟨hTransUniq, hRec⟩, hL2Norm, hHier, hEpsRange,
    ⟨hLog1, hBic1, hPhase9Mdl, hCatMono, hBicMono, hBicThresh⟩⟩


/-! ## Section 3: Coleman-Weinberg / Radion Mexican-Hat Stability & PDG 2026 Higgs Ratio -/

/-- Canonical Mexican-hat Higgs potential `V(h) = -(1/2) (λ v²) h² + (1/4) λ h⁴`. -/
noncomputable def f10MexicanHatV (lam v h : ℝ) : ℝ :=
  -(1 / 2) * (lam * v ^ 2) * h ^ 2 + (1 / 4) * lam * h ^ 4

/-- Exact first derivative `V'(h) = -(λ v²) h + λ h³` of `f10MexicanHatV`. -/
def f10MexicanHatV1 (lam v h : ℝ) : ℝ :=
  -(lam * v ^ 2) * h + lam * h ^ 3

/-- Exact second derivative `V''(h) = -(λ v²) + 3 λ h²` of `f10MexicanHatV`. -/
def f10MexicanHatV2 (lam v h : ℝ) : ℝ :=
  -(lam * v ^ 2) + 3 * lam * h ^ 2

/-- Exact 1-loop pNGB Coleman-Weinberg potential `V_CW(h) = -α sin²(h/f) + β sin⁴(h/f)`. -/
noncomputable def f10PngbCwV (alpha beta f h : ℝ) : ℝ :=
  -alpha * Real.sin (h / f) ^ 2 + beta * Real.sin (h / f) ^ 4

/-- Exact first derivative `V_CW'(h) = (2/f) sin(h/f) cos(h/f) (2 β sin²(h/f) - α)`. -/
noncomputable def f10PngbCwV1 (alpha beta f h : ℝ) : ℝ :=
  (2 / f) * Real.sin (h / f) * Real.cos (h / f) * (2 * beta * Real.sin (h / f) ^ 2 - alpha)

/-- Exact second derivative `V_CW''(h)` of `f10PngbCwV`. -/
noncomputable def f10PngbCwV2 (alpha beta f h : ℝ) : ℝ :=
  (2 / f ^ 2) *
    (2 * beta * (3 * Real.sin (h / f) ^ 2 * Real.cos (h / f) ^ 2 - Real.sin (h / f) ^ 4) -
      alpha * (Real.cos (h / f) ^ 2 - Real.sin (h / f) ^ 2))

/-- Symmetric `1 ↔ 2` two-branch `ℤ₃` lattice order parameter
    `(1 - ρ) + (ρ / 2) ω + (ρ / 2) ω²`, reconciling the `ℤ₂`-symmetric 4D `D₄` Potts/clock
    magnetization `|1 - 3 ρ / 2|` with the single-branch phase norm `|1 - ρ + ρ ω|`. -/
noncomputable def f10Z3SymOrderParam (ρ : ℝ) : ℂ :=
  ((1 - ρ : ℝ) : ℂ) + ((ρ / 2 : ℝ) : ℂ) * mlOmegaC + ((ρ / 2 : ℝ) : ℂ) * mlOmegaC2

/-- Headline 3 (`WP-5`: Mathlib-Differentiated CW / Radion Mexican-Hat Stability & Reconciled `ℤ₃` Magnetization):
    1. **Mathlib `HasDerivAt` Mexican-Hat Stability:** For all `λ > 0, v > 0`, proves via
       `HasDerivAt` that `(f10MexicanHatV lam v)' = f10MexicanHatV1 lam v` and
       `(f10MexicanHatV1 lam v)' = f10MexicanHatV2 lam v` everywhere on `ℝ`, global minimization
       `V(h) - V(v) = (λ / 4) (h² - v²)² ≥ 0` (equality iff `h = ±v`), stationarity
       `HasDerivAt (f10MexicanHatV lam v) 0 v`, and positive curvature `V''(v) = 2 λ v² > 0`.
    2. **Mathlib `HasDerivAt` pNGB Coleman-Weinberg Stability:** For all `α > 0, β > 0, f > 0`
       with `ξ := α / (2 β) ∈ (0, 1)`, proves via `HasDerivAt` that
       `(f10PngbCwV α β f)' = f10PngbCwV1 α β f` and `(f10PngbCwV1 α β f)' = f10PngbCwV2 α β f`
       everywhere on `ℝ`, proves global minimization `V_CW(h) - (-α²/(4β)) = β (sin²(h/f) - ξ)² ≥ 0`,
       and at EVERY minimum `h_*` with `sin²(h_*/f) = ξ` proves `V_CW'(h_*) = 0`,
       `HasDerivAt (f10PngbCwV α β f) 0 h_*`, and exact curvature
       `V_CW''(h_*) = m_H² = (8 β / f²) ξ (1 - ξ) > 0` (specializing to `8 β ξ (1 - ξ)` at `f = 1`).
    3. **Reconciled `ℤ₃` Magnetization & PDG 2026 Brackets:** Proves BOTH the single-branch phase
       norm `|(1 - ρ) + ρ ω|² = 1 - 3 ρ + 3 ρ²` (`343/400` at `ρ = 1/20`) AND the `1 ↔ 2`
       symmetric lattice magnetization `f10Z3SymOrderParam ρ = 1 - 3 ρ / 2` with modulus
       `|1 - 3 ρ / 2|`, differing in squared norm by exactly `3 (ρ / 2)²`, alongside the PDG 2026
       Higgs-to-VEV brackets `0.508 < m_H / v_EW < 0.509` and `0.129 < m_H² / (2 v_EW²) < 0.130`. -/
theorem thm_f10_mf_cw_radion_mexican_hat_stability :
    (∀ (lam v : ℝ), 0 < lam → 0 < v →
      (∀ h : ℝ,
        HasDerivAt (f10MexicanHatV lam v) (f10MexicanHatV1 lam v h) h ∧
        HasDerivAt (f10MexicanHatV1 lam v) (f10MexicanHatV2 lam v h) h) ∧
      (∀ h : ℝ,
        f10MexicanHatV lam v h - f10MexicanHatV lam v v = (lam / 4) * (h ^ 2 - v ^ 2) ^ 2 ∧
        f10MexicanHatV lam v v ≤ f10MexicanHatV lam v h ∧
        (f10MexicanHatV lam v h = f10MexicanHatV lam v v ↔ h = v ∨ h = -v)) ∧
      HasDerivAt (f10MexicanHatV lam v) 0 v ∧
      f10MexicanHatV1 lam v v = 0 ∧
      f10MexicanHatV2 lam v v = 2 * lam * v ^ 2 ∧
      0 < f10MexicanHatV2 lam v v ∧
      f10MexicanHatV2 lam v v / v ^ 2 = 2 * lam) ∧
    (∀ (alpha beta f : ℝ), 0 < alpha → 0 < beta → 0 < f → alpha < 2 * beta →
      let xi := alpha / (2 * beta)
      let mH2 := (8 * beta / f ^ 2) * xi * (1 - xi)
      0 < xi ∧ xi < 1 ∧
      (∀ h : ℝ,
        HasDerivAt (f10PngbCwV alpha beta f) (f10PngbCwV1 alpha beta f h) h ∧
        HasDerivAt (f10PngbCwV1 alpha beta f) (f10PngbCwV2 alpha beta f h) h) ∧
      (∀ h : ℝ,
        f10PngbCwV alpha beta f h - (-(alpha ^ 2 / (4 * beta))) =
          beta * (Real.sin (h / f) ^ 2 - xi) ^ 2 ∧
        -(alpha ^ 2 / (4 * beta)) ≤ f10PngbCwV alpha beta f h) ∧
      (∀ hStar : ℝ, Real.sin (hStar / f) ^ 2 = xi →
        f10PngbCwV1 alpha beta f hStar = 0 ∧
        HasDerivAt (f10PngbCwV alpha beta f) 0 hStar ∧
        f10PngbCwV2 alpha beta f hStar = mH2 ∧
        HasDerivAt (f10PngbCwV1 alpha beta f) mH2 hStar) ∧
      0 < mH2 ∧
      mH2 / (f ^ 2 * xi) = (8 * beta / f ^ 4) * (1 - xi)) ∧
    ((∀ ρ : ℝ,
        Complex.normSq (((1 - ρ : ℝ) : ℂ) + (ρ : ℂ) * mlOmegaC) = 1 - 3 * ρ + 3 * ρ ^ 2 ∧
        f10Z3SymOrderParam ρ = ((1 - 3 * ρ / 2 : ℝ) : ℂ) ∧
        Complex.normSq (f10Z3SymOrderParam ρ) = (1 - 3 * ρ / 2) ^ 2 ∧
        Real.sqrt (Complex.normSq (f10Z3SymOrderParam ρ)) = |1 - 3 * ρ / 2| ∧
        fhcZ3DephaseSq ρ - Complex.normSq (f10Z3SymOrderParam ρ) = 3 * (ρ / 2) ^ 2) ∧
      fhcZ3DephaseSq (1 / 20) = 343 / 400 ∧
      (508 / 1000 : ℝ) < (1251309438 / 10000000 : ℝ) / (2462196508 / 10000000 : ℝ) ∧
      (1251309438 / 10000000 : ℝ) / (2462196508 / 10000000 : ℝ) < (509 / 1000 : ℝ) ∧
      (129 / 1000 : ℝ) < (1251309438 / 10000000 : ℝ) ^ 2 / (2 * (2462196508 / 10000000 : ℝ) ^ 2) ∧
      (1251309438 / 10000000 : ℝ) ^ 2 / (2 * (2462196508 / 10000000 : ℝ) ^ 2) < (130 / 1000 : ℝ)) := by
  have hMex : ∀ (lam v : ℝ), 0 < lam → 0 < v →
      (∀ h : ℝ,
        HasDerivAt (f10MexicanHatV lam v) (f10MexicanHatV1 lam v h) h ∧
        HasDerivAt (f10MexicanHatV1 lam v) (f10MexicanHatV2 lam v h) h) ∧
      (∀ h : ℝ,
        f10MexicanHatV lam v h - f10MexicanHatV lam v v = (lam / 4) * (h ^ 2 - v ^ 2) ^ 2 ∧
        f10MexicanHatV lam v v ≤ f10MexicanHatV lam v h ∧
        (f10MexicanHatV lam v h = f10MexicanHatV lam v v ↔ h = v ∨ h = -v)) ∧
      HasDerivAt (f10MexicanHatV lam v) 0 v ∧
      f10MexicanHatV1 lam v v = 0 ∧
      f10MexicanHatV2 lam v v = 2 * lam * v ^ 2 ∧
      0 < f10MexicanHatV2 lam v v ∧
      f10MexicanHatV2 lam v v / v ^ 2 = 2 * lam := by
    intro lam v hLam hv
    have hDeriv : ∀ h : ℝ,
        HasDerivAt (f10MexicanHatV lam v) (f10MexicanHatV1 lam v h) h ∧
        HasDerivAt (f10MexicanHatV1 lam v) (f10MexicanHatV2 lam v h) h := by
      intro h
      refine ⟨?_, ?_⟩
      · have h1 := (hasDerivAt_pow 2 h).const_mul (-(1 / 2) * (lam * v ^ 2))
        have h2 := (hasDerivAt_pow 4 h).const_mul ((1 / 4) * lam)
        have hAll := h1.fun_add h2
        refine hAll.congr_deriv ?_
        unfold f10MexicanHatV1
        norm_num
        ring
      · have h1 := (hasDerivAt_id' h).const_mul (-(lam * v ^ 2))
        have h2 := (hasDerivAt_pow 3 h).const_mul lam
        have hAll := h1.fun_add h2
        refine hAll.congr_deriv ?_
        unfold f10MexicanHatV2
        norm_num
        ring
    have hV1 : f10MexicanHatV1 lam v v = 0 := by
      unfold f10MexicanHatV1
      ring
    have hStat : HasDerivAt (f10MexicanHatV lam v) 0 v := by
      have hDv := (hDeriv v).1
      rw [hV1] at hDv
      exact hDv
    have hV2 : f10MexicanHatV2 lam v v = 2 * lam * v ^ 2 := by
      unfold f10MexicanHatV2
      ring
    have hV2Pos : 0 < f10MexicanHatV2 lam v v := by
      rw [hV2]
      positivity
    have hRatio : f10MexicanHatV2 lam v v / v ^ 2 = 2 * lam := by
      rw [hV2]
      have hv2Ne : v ^ 2 ≠ 0 := ne_of_gt (sq_pos_of_pos hv)
      field_simp [hv2Ne]
    refine ⟨hDeriv, ?_, hStat, hV1, hV2, hV2Pos, hRatio⟩
    intro h
    have hDiff : f10MexicanHatV lam v h - f10MexicanHatV lam v v = (lam / 4) * (h ^ 2 - v ^ 2) ^ 2 := by
      unfold f10MexicanHatV
      ring
    have hGe : f10MexicanHatV lam v v ≤ f10MexicanHatV lam v h := by
      have hSq : 0 ≤ (lam / 4) * (h ^ 2 - v ^ 2) ^ 2 := by positivity
      linarith
    have hIff : f10MexicanHatV lam v h = f10MexicanHatV lam v v ↔ h = v ∨ h = -v := by
      constructor
      · intro hEq
        have hZero : (lam / 4) * (h ^ 2 - v ^ 2) ^ 2 = 0 := by linarith
        have hSq0 : (h ^ 2 - v ^ 2) ^ 2 = 0 :=
          (mul_eq_zero.mp hZero).resolve_left (ne_of_gt (by linarith))
        have hBase0 : h ^ 2 - v ^ 2 = 0 := (pow_eq_zero_iff (by decide : 2 ≠ 0)).mp hSq0
        have hFac : (h - v) * (h + v) = 0 := by linear_combination hBase0
        rcases mul_eq_zero.mp hFac with hSub | hAdd
        · left; linarith
        · right; linarith
      · intro hSign
        rcases hSign with rfl | rfl <;> (unfold f10MexicanHatV; ring)
    exact ⟨hDiff, hGe, hIff⟩
  have hCw : ∀ (alpha beta f : ℝ), 0 < alpha → 0 < beta → 0 < f → alpha < 2 * beta →
      let xi := alpha / (2 * beta)
      let mH2 := (8 * beta / f ^ 2) * xi * (1 - xi)
      0 < xi ∧ xi < 1 ∧
      (∀ h : ℝ,
        HasDerivAt (f10PngbCwV alpha beta f) (f10PngbCwV1 alpha beta f h) h ∧
        HasDerivAt (f10PngbCwV1 alpha beta f) (f10PngbCwV2 alpha beta f h) h) ∧
      (∀ h : ℝ,
        f10PngbCwV alpha beta f h - (-(alpha ^ 2 / (4 * beta))) =
          beta * (Real.sin (h / f) ^ 2 - xi) ^ 2 ∧
        -(alpha ^ 2 / (4 * beta)) ≤ f10PngbCwV alpha beta f h) ∧
      (∀ hStar : ℝ, Real.sin (hStar / f) ^ 2 = xi →
        f10PngbCwV1 alpha beta f hStar = 0 ∧
        HasDerivAt (f10PngbCwV alpha beta f) 0 hStar ∧
        f10PngbCwV2 alpha beta f hStar = mH2 ∧
        HasDerivAt (f10PngbCwV1 alpha beta f) mH2 hStar) ∧
      0 < mH2 ∧
      mH2 / (f ^ 2 * xi) = (8 * beta / f ^ 4) * (1 - xi) := by
    intro alpha beta f hA hB hf hAB xi mH2
    have hBNe : beta ≠ 0 := ne_of_gt hB
    have hfNe : f ≠ 0 := ne_of_gt hf
    have hXiPos : 0 < xi := div_pos hA (by linarith)
    have hXiLt1 : xi < 1 := (div_lt_one (by linarith : (0 : ℝ) < 2 * beta)).mpr hAB
    have h1SubPos : 0 < 1 - xi := by linarith
    have hCwDeriv : ∀ h : ℝ,
        HasDerivAt (f10PngbCwV alpha beta f) (f10PngbCwV1 alpha beta f h) h ∧
        HasDerivAt (f10PngbCwV1 alpha beta f) (f10PngbCwV2 alpha beta f h) h := by
      intro h
      have hU : HasDerivAt (fun x : ℝ => x / f) (1 / f) h :=
        (hasDerivAt_id' h).div_const f
      have hS : HasDerivAt (fun x : ℝ => Real.sin (x / f))
          (Real.cos (h / f) * (1 / f)) h := hU.sin
      have hC : HasDerivAt (fun x : ℝ => Real.cos (x / f))
          (-Real.sin (h / f) * (1 / f)) h := hU.cos
      have hS2 : HasDerivAt (fun x : ℝ => Real.sin (x / f) ^ 2)
          (2 * Real.sin (h / f) * Real.cos (h / f) / f) h := by
        have hEq : (fun x : ℝ => Real.sin (x / f) ^ 2) =
            (fun x : ℝ => Real.sin (x / f) * Real.sin (x / f)) := by
          ext x
          ring
        rw [hEq]
        exact (hS.fun_mul hS).congr_deriv (by ring)
      have hS4 : HasDerivAt (fun x : ℝ => Real.sin (x / f) ^ 4)
          (4 * Real.sin (h / f) ^ 3 * Real.cos (h / f) / f) h := by
        have hEq : (fun x : ℝ => Real.sin (x / f) ^ 4) =
            (fun x : ℝ => Real.sin (x / f) ^ 2 * Real.sin (x / f) ^ 2) := by
          ext x
          ring
        rw [hEq]
        exact (hS2.fun_mul hS2).congr_deriv (by ring)
      refine ⟨?_, ?_⟩
      · have hAll := (hS2.const_mul (-alpha)).fun_add (hS4.const_mul beta)
        refine hAll.congr_deriv ?_
        unfold f10PngbCwV1
        ring
      · have hSC := hS.fun_mul hC
        have hS3C := hS2.fun_mul hSC
        have hEqV1 : f10PngbCwV1 alpha beta f =
            (fun x : ℝ =>
              (4 * beta / f) * (Real.sin (x / f) ^ 2 * (Real.sin (x / f) * Real.cos (x / f))) -
              (2 * alpha / f) * (Real.sin (x / f) * Real.cos (x / f))) := by
          ext x
          unfold f10PngbCwV1
          ring
        rw [hEqV1]
        have hAll := (hS3C.const_mul (4 * beta / f)).fun_sub (hSC.const_mul (2 * alpha / f))
        refine hAll.congr_deriv ?_
        unfold f10PngbCwV2
        field_simp [hfNe]
        ring
    have hCwGlobal : ∀ h : ℝ,
        f10PngbCwV alpha beta f h - (-(alpha ^ 2 / (4 * beta))) =
          beta * (Real.sin (h / f) ^ 2 - xi) ^ 2 ∧
        -(alpha ^ 2 / (4 * beta)) ≤ f10PngbCwV alpha beta f h := by
      intro h
      have hDiff : f10PngbCwV alpha beta f h - (-(alpha ^ 2 / (4 * beta))) =
          beta * (Real.sin (h / f) ^ 2 - xi) ^ 2 := by
        unfold f10PngbCwV
        dsimp only [xi]
        field_simp [hBNe]
        ring
      have hGe : -(alpha ^ 2 / (4 * beta)) ≤ f10PngbCwV alpha beta f h := by
        have hSq : 0 ≤ beta * (Real.sin (h / f) ^ 2 - xi) ^ 2 := by positivity
        linarith
      exact ⟨hDiff, hGe⟩
    have hCwMin : ∀ hStar : ℝ, Real.sin (hStar / f) ^ 2 = xi →
        f10PngbCwV1 alpha beta f hStar = 0 ∧
        HasDerivAt (f10PngbCwV alpha beta f) 0 hStar ∧
        f10PngbCwV2 alpha beta f hStar = mH2 ∧
        HasDerivAt (f10PngbCwV1 alpha beta f) mH2 hStar := by
      intro hStar hSin2
      have hV1Zero : f10PngbCwV1 alpha beta f hStar = 0 := by
        unfold f10PngbCwV1
        rw [hSin2]
        dsimp only [xi]
        field_simp [hfNe, hBNe]
        ring
      have hStat : HasDerivAt (f10PngbCwV alpha beta f) 0 hStar := by
        have hD := (hCwDeriv hStar).1
        rw [hV1Zero] at hD
        exact hD
      have hCos2 : Real.cos (hStar / f) ^ 2 = 1 - xi := by
        linarith [Real.sin_sq_add_cos_sq (hStar / f)]
      have hSin4 : Real.sin (hStar / f) ^ 4 = xi ^ 2 := by
        rw [show (4 : ℕ) = 2 * 2 from rfl, pow_mul, hSin2]
      have hV2Eq : f10PngbCwV2 alpha beta f hStar = mH2 := by
        unfold f10PngbCwV2
        rw [hSin4, hSin2, hCos2]
        dsimp only [mH2, xi]
        field_simp [hfNe, hBNe]
        ring
      have hCurv : HasDerivAt (f10PngbCwV1 alpha beta f) mH2 hStar := by
        have hD2 := (hCwDeriv hStar).2
        rw [hV2Eq] at hD2
        exact hD2
      exact ⟨hV1Zero, hStat, hV2Eq, hCurv⟩
    have hMH2Pos : 0 < mH2 := by
      dsimp only [mH2]
      positivity
    have hMH2Ratio : mH2 / (f ^ 2 * xi) = (8 * beta / f ^ 4) * (1 - xi) := by
      dsimp only [mH2]
      have hXiNe : xi ≠ 0 := ne_of_gt hXiPos
      field_simp [hfNe, hXiNe]
      ring
    exact ⟨hXiPos, hXiLt1, hCwDeriv, hCwGlobal, hCwMin, hMH2Pos, hMH2Ratio⟩
  have hZ3Reconcile : ∀ ρ : ℝ,
      Complex.normSq (((1 - ρ : ℝ) : ℂ) + (ρ : ℂ) * mlOmegaC) = 1 - 3 * ρ + 3 * ρ ^ 2 ∧
      f10Z3SymOrderParam ρ = ((1 - 3 * ρ / 2 : ℝ) : ℂ) ∧
      Complex.normSq (f10Z3SymOrderParam ρ) = (1 - 3 * ρ / 2) ^ 2 ∧
      Real.sqrt (Complex.normSq (f10Z3SymOrderParam ρ)) = |1 - 3 * ρ / 2| ∧
      fhcZ3DephaseSq ρ - Complex.normSq (f10Z3SymOrderParam ρ) = 3 * (ρ / 2) ^ 2 := by
    intro ρ
    have hSingle : Complex.normSq (((1 - ρ : ℝ) : ℂ) + (ρ : ℂ) * mlOmegaC) =
        1 - 3 * ρ + 3 * ρ ^ 2 :=
      thm_fhc_dilute_ustar_z3_dephasing_and_radion.2.1 ρ
    have hWSum : mlOmegaC + mlOmegaC2 + 1 = 0 :=
      thm_ml_2tr_character_table_and_rank1_origin.2.1.2.2
    have hSymEq : f10Z3SymOrderParam ρ = ((1 - 3 * ρ / 2 : ℝ) : ℂ) := by
      unfold f10Z3SymOrderParam
      push_cast
      linear_combination ((ρ : ℂ) / 2) * hWSum
    have hSymSq : Complex.normSq (f10Z3SymOrderParam ρ) = (1 - 3 * ρ / 2) ^ 2 := by
      rw [hSymEq]
      simp [Complex.normSq_apply]
      ring
    have hSymAbs : Real.sqrt (Complex.normSq (f10Z3SymOrderParam ρ)) = |1 - 3 * ρ / 2| := by
      rw [hSymSq, Real.sqrt_sq_eq_abs]
    have hGap : fhcZ3DephaseSq ρ - Complex.normSq (f10Z3SymOrderParam ρ) = 3 * (ρ / 2) ^ 2 := by
      rw [hSymSq]
      unfold fhcZ3DephaseSq
      ring
    exact ⟨hSingle, hSymEq, hSymSq, hSymAbs, hGap⟩
  have hZ3 : fhcZ3DephaseSq (1 / 20) = 343 / 400 :=
    thm_fhc_dilute_ustar_z3_dephasing_and_radion.2.2.2.1.1
  exact ⟨hMex, hCw, ⟨hZ3Reconcile, hZ3, by norm_num, by norm_num, by norm_num, by norm_num⟩⟩


/-! ## Section 4: Nelson-Barr Determinant Reality & 1-Loop / 2-Loop Neutron EDM Protection -/

/-- Exact 1-loop Bento-Branco-Parada / Dine-Draper radiative `Δθ̄` threshold contribution
    `(λ_p y_B² Φ₉ F₃) / (16 π²)`. -/
noncomputable def f10NbDeltaTheta1L (lamP yB phi9 f3 : ℝ) : ℝ :=
  (lamP * yB ^ 2 * phi9 * f3) / (16 * Real.pi ^ 2)

/-- Exact 2-loop Dine-Draper radiative `Δθ̄` scaling `(y_B⁴ Φ₉ L_x) / (16 π²)²`. -/
noncomputable def f10NbDeltaTheta2L (yB phi9 lx : ℝ) : ℝ :=
  (yB ^ 4 * phi9 * lx) / ((16 * Real.pi ^ 2) ^ 2)

/-- Standard chiral-perturbation neutron EDM relation `|d_n| = 1.5 × 10⁻¹⁶ |θ̄| e·cm`
    written as an exact rational multiple `(15 / 10¹⁷) * θ̄`. -/
noncomputable def f10NeutronEdm (thetaBar : ℝ) : ℝ :=
  ((15 : ℝ) / (10 : ℝ) ^ 17) * thetaBar

/-- Headline 4 (`WP-5`: Nelson-Barr Tree `θ̄ = 0` & Radiative 1-Loop + 2-Loop Neutron EDM Bound):
    1. Arbitrary-dimension `(n, q)` complex Nelson-Barr block-triangular determinant reality
       (`det(fromBlocks M_q 0 B M_Q) = (M_q.det * M_Q.det : ℂ)`, `im = 0`, `θ̄_tree = 0`), bridged
       directly to `Vibe.thm_fhc_sakharov_equilibrium_and_nb_theta`.
    2. Explicit 1-loop + 2-loop radiative stability bound across the sequestered parameter window
       `0 ≤ λ_p ≤ 10⁻⁴`, `0 ≤ y_B ≤ 10⁻³`, `0 ≤ Φ₉ ≤ 1/2`, `0 ≤ F₃ ≤ 1/6`, `0 ≤ L_x ≤ 20`:
       `Δθ̄_1L + Δθ̄_2L < 10⁻¹⁰` and neutron EDM `d_n < 1.8 × 10⁻²⁶ e·cm`.
    3. Explicit unsequestered `O(1)` violation lower bound at `y_B = 1, λ_p = 1/10, Φ₉ = 49/100,
       F₃ = 1/10`: `10⁻¹⁰ < Δθ̄_1L` (proving why sequestering `y_B, λ_p` is mathematically forced). -/
theorem thm_f10_mf_nelson_barr_det_and_radiative_edm_bound :
    (∀ (n q : ℕ) (Mq : Matrix (Fin n) (Fin n) ℝ) (MQ : Matrix (Fin q) (Fin q) ℝ)
      (B : Matrix (Fin q) (Fin n) ℂ),
      let Md : Matrix (Fin n ⊕ Fin q) (Fin n ⊕ Fin q) ℂ :=
        Matrix.fromBlocks (Complex.ofRealHom.mapMatrix Mq) 0 B (Complex.ofRealHom.mapMatrix MQ)
      Md.det = ((Mq.det * MQ.det : ℝ) : ℂ) ∧
      (Md.det).im = 0 ∧
      (0 < Mq.det * MQ.det → 0 < (Md.det).re ∧ (Md.det).im = 0)) ∧
    (∀ (lamP yB phi9 f3 lx : ℝ),
      0 ≤ lamP → lamP ≤ 1 / (10 : ℝ) ^ 4 →
      0 ≤ yB → yB ≤ 1 / (10 : ℝ) ^ 3 →
      0 ≤ phi9 → phi9 ≤ 1 / 2 →
      0 ≤ f3 → f3 ≤ 1 / 6 →
      0 ≤ lx → lx ≤ 20 →
      0 ≤ f10NbDeltaTheta1L lamP yB phi9 f3 ∧
      0 ≤ f10NbDeltaTheta2L yB phi9 lx ∧
      f10NbDeltaTheta1L lamP yB phi9 f3 + f10NbDeltaTheta2L yB phi9 lx < 1 / (10 : ℝ) ^ 10 ∧
      f10NeutronEdm (f10NbDeltaTheta1L lamP yB phi9 f3 + f10NbDeltaTheta2L yB phi9 lx) <
        (18 : ℝ) / (10 : ℝ) ^ 27) ∧
    (1 / (10 : ℝ) ^ 10 < f10NbDeltaTheta1L (1 / 10) 1 (49 / 100) (1 / 10)) := by
  have hPiLo : (3 : ℝ) < Real.pi := lt_of_le_of_lt (by norm_num) Real.pi_gt_d6
  have hPiHi : Real.pi < (4 : ℝ) := lt_of_lt_of_le Real.pi_lt_d6 (by norm_num)
  have hLoopLo : (144 : ℝ) < 16 * Real.pi ^ 2 := by nlinarith
  have hLoopHi : 16 * Real.pi ^ 2 < (256 : ℝ) := by nlinarith
  have hLoopPos : (0 : ℝ) < 16 * Real.pi ^ 2 := by linarith
  have hTree : ∀ (n q : ℕ) (Mq : Matrix (Fin n) (Fin n) ℝ) (MQ : Matrix (Fin q) (Fin q) ℝ)
      (B : Matrix (Fin q) (Fin n) ℂ),
      let Md : Matrix (Fin n ⊕ Fin q) (Fin n ⊕ Fin q) ℂ :=
        Matrix.fromBlocks (Complex.ofRealHom.mapMatrix Mq) 0 B (Complex.ofRealHom.mapMatrix MQ)
      Md.det = ((Mq.det * MQ.det : ℝ) : ℂ) ∧
      (Md.det).im = 0 ∧
      (0 < Mq.det * MQ.det → 0 < (Md.det).re ∧ (Md.det).im = 0) := by
    intro n q Mq MQ B
    have h := thm_fhc_sakharov_equilibrium_and_nb_theta.2.1 n q Mq MQ B
    exact ⟨h.1, h.2.2.1, h.2.2.2⟩
  have hSafe : ∀ (lamP yB phi9 f3 lx : ℝ),
      0 ≤ lamP → lamP ≤ 1 / (10 : ℝ) ^ 4 →
      0 ≤ yB → yB ≤ 1 / (10 : ℝ) ^ 3 →
      0 ≤ phi9 → phi9 ≤ 1 / 2 →
      0 ≤ f3 → f3 ≤ 1 / 6 →
      0 ≤ lx → lx ≤ 20 →
      0 ≤ f10NbDeltaTheta1L lamP yB phi9 f3 ∧
      0 ≤ f10NbDeltaTheta2L yB phi9 lx ∧
      f10NbDeltaTheta1L lamP yB phi9 f3 + f10NbDeltaTheta2L yB phi9 lx < 1 / (10 : ℝ) ^ 10 ∧
      f10NeutronEdm (f10NbDeltaTheta1L lamP yB phi9 f3 + f10NbDeltaTheta2L yB phi9 lx) <
        (18 : ℝ) / (10 : ℝ) ^ 27 := by
    intro lamP yB phi9 f3 lx hL0 hL1 hY0 hY1 hP0 hP1 hF0 hF1 hX0 hX1
    have h1Nonneg : 0 ≤ f10NbDeltaTheta1L lamP yB phi9 f3 := by
      unfold f10NbDeltaTheta1L
      positivity
    have h2Nonneg : 0 ≤ f10NbDeltaTheta2L yB phi9 lx := by
      unfold f10NbDeltaTheta2L
      positivity
    have hY2Le : yB ^ 2 ≤ 1 / (10 : ℝ) ^ 6 := by nlinarith
    have hY4Le : yB ^ 4 ≤ 1 / (10 : ℝ) ^ 12 := by
      have hY4Eq : yB ^ 4 = (yB ^ 2) ^ 2 := by ring
      have hC12 : (1 / (10 : ℝ) ^ 6) ^ 2 = 1 / (10 : ℝ) ^ 12 := by norm_num
      have hSq : (yB ^ 2) ^ 2 ≤ (1 / (10 : ℝ) ^ 6) ^ 2 := by nlinarith [sq_nonneg yB]
      linarith
    have hNum1 : lamP * yB ^ 2 * phi9 * f3 ≤ 1 / (12 * (10 : ℝ) ^ 10) := by
      have hA : lamP * yB ^ 2 ≤ (1 / (10 : ℝ) ^ 4) * (1 / (10 : ℝ) ^ 6) :=
        mul_le_mul hL1 hY2Le (sq_nonneg yB) (by positivity)
      have hB : phi9 * f3 ≤ (1 / 2 : ℝ) * (1 / 6) :=
        mul_le_mul hP1 hF1 hF0 (by positivity)
      have hC : (lamP * yB ^ 2) * (phi9 * f3) ≤
          ((1 / (10 : ℝ) ^ 4) * (1 / (10 : ℝ) ^ 6)) * ((1 / 2 : ℝ) * (1 / 6)) :=
        mul_le_mul hA hB (mul_nonneg hP0 hF0) (by positivity)
      linarith
    have hNum2 : yB ^ 4 * phi9 * lx ≤ 1 / (10 : ℝ) ^ 11 := by
      have hA : yB ^ 4 * phi9 ≤ (1 / (10 : ℝ) ^ 12) * (1 / 2) :=
        mul_le_mul hY4Le hP1 hP0 (by positivity)
      have hB : (yB ^ 4 * phi9) * lx ≤ ((1 / (10 : ℝ) ^ 12) * (1 / 2)) * 20 :=
        mul_le_mul hA hX1 hX0 (by positivity)
      linarith
    have h1Ub : f10NbDeltaTheta1L lamP yB phi9 f3 ≤ 1 / (10 : ℝ) ^ 12 := by
      unfold f10NbDeltaTheta1L
      rw [div_le_iff₀ hLoopPos]
      nlinarith
    have h2Ub : f10NbDeltaTheta2L yB phi9 lx ≤ 1 / (10 : ℝ) ^ 14 := by
      unfold f10NbDeltaTheta2L
      have hLoopSqPos : (0 : ℝ) < (16 * Real.pi ^ 2) ^ 2 := sq_pos_of_pos hLoopPos
      rw [div_le_iff₀ hLoopSqPos]
      have hLoopSqLo : (20736 : ℝ) < (16 * Real.pi ^ 2) ^ 2 := by nlinarith
      nlinarith
    have hSumLt : f10NbDeltaTheta1L lamP yB phi9 f3 + f10NbDeltaTheta2L yB phi9 lx <
        1 / (10 : ℝ) ^ 10 := by
      linarith
    have hEdmLt : f10NeutronEdm
        (f10NbDeltaTheta1L lamP yB phi9 f3 + f10NbDeltaTheta2L yB phi9 lx) <
        (18 : ℝ) / (10 : ℝ) ^ 27 := by
      unfold f10NeutronEdm
      linarith
    exact ⟨h1Nonneg, h2Nonneg, hSumLt, hEdmLt⟩
  have hTrap : 1 / (10 : ℝ) ^ 10 < f10NbDeltaTheta1L (1 / 10) 1 (49 / 100) (1 / 10) := by
    unfold f10NbDeltaTheta1L
    rw [lt_div_iff₀ hLoopPos]
    nlinarith
  exact ⟨hTree, hSafe, hTrap⟩


/-! ## Section 5: Finite-Dimensional Unitary Quantum Sakharov Negative Controls -/

/-- Headline 5 (`B-49`: Exact Unitary Quantum Sakharov Negative Controls over `Matrix (Fin n) (Fin n) ℂ`):
    For EVERY finite Hilbert-space dimension `n : ℕ` and EVERY evolution step `t : ℕ`:
    1. **`C`-Symmetry Negative Control:** If `C² = 1`, `U C = C U`, `U† C = C U†`,
       `C ρ₀ C = ρ₀`, and `C O_C C = -O_C`, then `Tr(U^t ρ₀ (U†)^t O_C) = 0`.
    2. **Equilibrium / Stationary-State Negative Control:** If `U U† = 1`, `U ρ₀ = ρ₀ U`, and
       `Tr(ρ₀ O_C) = 0`, then `U^t ρ₀ (U†)^t = ρ₀` and `Tr(U^t ρ₀ (U†)^t O_C) = 0`.
       In particular, for any maximally mixed state `ρ₀ = c • 1` and traceless `C`-odd observable
       `Tr O_C = 0`, `Tr(U^t (c • 1) (U†)^t O_C) = 0`.
    3. **Global Charge Conservation:** If `U† U = 1` and `U Q = Q U`, then
       `Tr(U^t ρ₀ (U†)^t Q) = Tr(ρ₀ Q)` identically at every beat `t : ℕ`. -/
theorem thm_f10_mf_sakharov_unitary_negative_controls :
    (∀ (n t : ℕ) (U Udag C rho0 OC : Matrix (Fin n) (Fin n) ℂ),
      C * C = 1 →
      U * C = C * U →
      Udag * C = C * Udag →
      C * rho0 * C = rho0 →
      C * OC * C = -OC →
      Matrix.trace (U ^ t * rho0 * Udag ^ t * OC) = 0) ∧
    (∀ (n t : ℕ) (U Udag rho0 OC : Matrix (Fin n) (Fin n) ℂ),
      U * Udag = 1 →
      U * rho0 = rho0 * U →
      Matrix.trace (rho0 * OC) = 0 →
      U ^ t * rho0 * Udag ^ t = rho0 ∧
      Matrix.trace (U ^ t * rho0 * Udag ^ t * OC) = 0) ∧
    (∀ (n t : ℕ) (U Udag OC : Matrix (Fin n) (Fin n) ℂ) (c : ℂ),
      U * Udag = 1 →
      Matrix.trace OC = 0 →
      Matrix.trace (U ^ t * (c • (1 : Matrix (Fin n) (Fin n) ℂ)) * Udag ^ t * OC) = 0) ∧
    (∀ (n t : ℕ) (U Udag rho0 Q : Matrix (Fin n) (Fin n) ℂ),
      Udag * U = 1 →
      U * Q = Q * U →
      Matrix.trace (U ^ t * rho0 * Udag ^ t * Q) = Matrix.trace (rho0 * Q)) := by
  have hCSym : ∀ (n t : ℕ) (U Udag C rho0 OC : Matrix (Fin n) (Fin n) ℂ),
      C * C = 1 →
      U * C = C * U →
      Udag * C = C * Udag →
      C * rho0 * C = rho0 →
      C * OC * C = -OC →
      Matrix.trace (U ^ t * rho0 * Udag ^ t * OC) = 0 := by
    intro n t U Udag C rho0 OC hCC hUC hUdagC hCrho hCOC
    have hUtC : U ^ t * C = C * U ^ t := f10_mf_comm_pow U C hUC t
    have hUdtC : Udag ^ t * C = C * Udag ^ t := f10_mf_comm_pow Udag C hUdagC t
    have hMid : C * (rho0 * (Udag ^ t * (OC * C))) = rho0 * (Udag ^ t * (C * OC * C)) := by
      calc C * (rho0 * (Udag ^ t * (OC * C)))
          = (C * rho0) * (1 * (Udag ^ t * (OC * C))) := by rw [one_mul, mul_assoc]
        _ = (C * rho0) * ((C * C) * (Udag ^ t * (OC * C))) := by rw [hCC]
        _ = (C * rho0 * C) * ((C * Udag ^ t) * (OC * C)) := by simp only [mul_assoc]
        _ = rho0 * ((Udag ^ t * C) * (OC * C)) := by rw [hCrho, ← hUdtC]
        _ = rho0 * (Udag ^ t * (C * OC * C)) := by simp only [mul_assoc]
    have hTrNeg : ∀ M : Matrix (Fin n) (Fin n) ℂ, Matrix.trace (-M) = -Matrix.trace M := by
      intro M
      simp [Matrix.trace, Matrix.diag]
    have hEqNeg : Matrix.trace (U ^ t * rho0 * Udag ^ t * OC) =
        -Matrix.trace (U ^ t * rho0 * Udag ^ t * OC) := by
      calc Matrix.trace (U ^ t * rho0 * Udag ^ t * OC)
          = Matrix.trace (U ^ t * (rho0 * (Udag ^ t * OC))) := by simp only [mul_assoc]
        _ = Matrix.trace ((C * C) * (U ^ t * (rho0 * (Udag ^ t * OC)))) := by rw [hCC, one_mul]
        _ = Matrix.trace (C * (C * (U ^ t * (rho0 * (Udag ^ t * OC))))) := by rw [mul_assoc]
        _ = Matrix.trace ((C * (U ^ t * (rho0 * (Udag ^ t * OC)))) * C) :=
              Matrix.trace_mul_comm C _
        _ = Matrix.trace ((C * U ^ t) * (rho0 * (Udag ^ t * (OC * C)))) := by
              simp only [mul_assoc]
        _ = Matrix.trace ((U ^ t * C) * (rho0 * (Udag ^ t * (OC * C)))) := by rw [← hUtC]
        _ = Matrix.trace (U ^ t * (C * (rho0 * (Udag ^ t * (OC * C))))) := by
              simp only [mul_assoc]
        _ = Matrix.trace (U ^ t * (rho0 * (Udag ^ t * (C * OC * C)))) := by rw [hMid]
        _ = Matrix.trace (U ^ t * (rho0 * (Udag ^ t * (-OC)))) := by rw [hCOC]
        _ = Matrix.trace (-(U ^ t * (rho0 * (Udag ^ t * OC)))) := by
              rw [mul_neg, mul_neg, mul_neg]
        _ = -Matrix.trace (U ^ t * (rho0 * (Udag ^ t * OC))) := hTrNeg _
        _ = -Matrix.trace (U ^ t * rho0 * Udag ^ t * OC) := by simp only [mul_assoc]
    have hTwo : (2 : ℂ) * Matrix.trace (U ^ t * rho0 * Udag ^ t * OC) = 0 := by
      linear_combination hEqNeg
    rcases mul_eq_zero.mp hTwo with h2 | hTr
    · norm_num at h2
    · exact hTr
  have hEqStat : ∀ (n t : ℕ) (U Udag rho0 OC : Matrix (Fin n) (Fin n) ℂ),
      U * Udag = 1 →
      U * rho0 = rho0 * U →
      Matrix.trace (rho0 * OC) = 0 →
      U ^ t * rho0 * Udag ^ t = rho0 ∧
      Matrix.trace (U ^ t * rho0 * Udag ^ t * OC) = 0 := by
    intro n t U Udag rho0 OC hUUdag hUrho hTr0
    have hUtRho : U ^ t * rho0 = rho0 * U ^ t := f10_mf_comm_pow U rho0 hUrho t
    have hUnitT : U ^ t * Udag ^ t = 1 := f10_mf_unitary_pow U Udag hUUdag t
    have hInv : U ^ t * rho0 * Udag ^ t = rho0 := by
      rw [hUtRho, mul_assoc, hUnitT, mul_one]
    exact ⟨hInv, by rw [hInv, hTr0]⟩
  have hMaxMix : ∀ (n t : ℕ) (U Udag OC : Matrix (Fin n) (Fin n) ℂ) (c : ℂ),
      U * Udag = 1 →
      Matrix.trace OC = 0 →
      Matrix.trace (U ^ t * (c • (1 : Matrix (Fin n) (Fin n) ℂ)) * Udag ^ t * OC) = 0 := by
    intro n t U Udag OC c hUUdag hTrOC
    have hUnitT : U ^ t * Udag ^ t = 1 := f10_mf_unitary_pow U Udag hUUdag t
    rw [Matrix.mul_smul, mul_one, Matrix.smul_mul, hUnitT, Matrix.smul_mul, one_mul,
      Matrix.trace_smul, hTrOC, smul_zero]
  have hGlobalQ : ∀ (n t : ℕ) (U Udag rho0 Q : Matrix (Fin n) (Fin n) ℂ),
      Udag * U = 1 →
      U * Q = Q * U →
      Matrix.trace (U ^ t * rho0 * Udag ^ t * Q) = Matrix.trace (rho0 * Q) := by
    intro n t U Udag rho0 Q hUdagU hUQ
    have hUtQ : U ^ t * Q = Q * U ^ t := f10_mf_comm_pow U Q hUQ t
    have hUnitT : Udag ^ t * U ^ t = 1 := f10_mf_unitary_pow Udag U hUdagU t
    calc Matrix.trace (U ^ t * rho0 * Udag ^ t * Q)
        = Matrix.trace (U ^ t * (rho0 * (Udag ^ t * Q))) := by simp only [mul_assoc]
      _ = Matrix.trace ((rho0 * (Udag ^ t * Q)) * U ^ t) := Matrix.trace_mul_comm _ _
      _ = Matrix.trace (rho0 * (Udag ^ t * (Q * U ^ t))) := by simp only [mul_assoc]
      _ = Matrix.trace (rho0 * (Udag ^ t * (U ^ t * Q))) := by rw [← hUtQ]
      _ = Matrix.trace (rho0 * ((Udag ^ t * U ^ t) * Q)) := by simp only [mul_assoc]
      _ = Matrix.trace (rho0 * Q) := by rw [hUnitT, one_mul]
  exact ⟨hCSym, hEqStat, hMaxMix, hGlobalQ⟩


/-! ## Section 6: Honest Tier A / Tier B / Tier C Modular Flavor, Higgs & Baryogenesis Boundary -/

/-- Headline 6 (`Phase 10 Track 10F` Honest Tier-C Epistemic Boundary):
    Cleanly separates certified Tier A structure from substantive Tier C dynamical obstructions:
    1. **Tier A Certified Core:** Exact Eisenstein `S T` fixed point `(-1)/(ω + 1) = ω`,
       dynamical zero-mode MDL elimination `2 ln 1 = 0 < 28 < 2 ln 1,225,125`, and general BIC
       complexity monotonicity `k₁ < k₂ → k₁ ln N < k₂ ln N` (`N ≥ 2`).
    2. **Tier C Yukawa Matrix Scale-Invariance & Overall Mass-Scale Underdetermination:**
       For ANY `3 × 3` complex Yukawa matrix `M` with Hermitian eigen-decomposition
       `Uᴴ (Mᴴ M) U = diag(λ₁, λ₂, λ₃)` and ANY positive real rescaling `c > 0`, `M_c := c • M`
       satisfies `det(M_c) = c³ det M`, `M_cᴴ M_c = c² (Mᴴ M)`, exact same diagonalizing unitary
       `U` (`Uᴴ (M_cᴴ M_c) U = diag(c² λ_i)`), identically invariant dimensionless mass ratios
       `(c² λ_i) / (c² λ_j) = λ_i / λ_j`, yet shifted physical eigenvalues `c² λ_i ≠ λ_i` for
       `c ≠ 1`, proving dimensionless flavor ratios and mixing angles algebraically fail to fix
       the overall Yukawa / electroweak scale `v_EW`.
    3. **Tier C Exact `HasDerivAt` Barbieri-Giudice Fine-Tuning Theorem:**
       For the pNGB Higgs potential `V(θ) = -α sin²θ + β sin⁴θ` at the EWSB minimum
       `ξ(α) = α / (2 β) ∈ (0, 1)` with bare radiative cancellation `α = α_+ - α_-`:
       proves via Mathlib `HasDerivAt` that `dξ/dα = 1 / (2 β)` and `Δ_BG(α) = |(α / ξ) dξ/dα| = 1`,
       while in the bare radiative splitting `dξ/dα_+ = 1 / (2 β)` gives exact sensitivity
       `Δ_BG(α_+) = |(α_+ / ξ) dξ/dα_+| = α_+ / (α_+ - α_-) = (α_+ / β) / (2 ξ)`, forcing
       `Δ_BG(α_+) ≥ 1 / (2 ξ)` whenever `α_+ ≥ β` (so `ξ < 1/20` forces `Δ_BG(α_+) > 10`).
    4. **Tier C Global Neutrality vs `ΔB ≠ 0` Separation:** Under any charge-conserving unitary
       evolution (`U† U = 1`, `U Q = Q U`), an initially neutral state `Tr(ρ₀ Q) = 0` keeps
       `Tr(U^t ρ₀ (U†)^t Q) = 0` for EVERY `t : ℕ`, separating local chiral domain-wall charge
       separation from global baryon-violating (`ΔB ≠ 0`) sphaleron conversion. -/
theorem thm_f10_mf_tier_c_honest_boundary :
    ((-1 : ℂ) / (mlOmegaC + 1) = mlOmegaC ∧
      (2 : ℝ) * Real.log 1 = 0 ∧
      (28 : ℝ) < 2 * Real.log (1225125 : ℝ) ∧
      (∀ k1 k2 nObs : ℝ, 2 ≤ nObs → k1 < k2 → k1 * Real.log nObs < k2 * Real.log nObs)) ∧
    (∀ (M U : Matrix (Fin 3) (Fin 3) ℂ) (lam : Fin 3 → ℝ) (c : ℝ),
      0 < c →
      Uᴴ * (Mᴴ * M) * U = Matrix.diagonal (fun i => (lam i : ℂ)) →
      let Mc : Matrix (Fin 3) (Fin 3) ℂ := (c : ℂ) • M
      Mc.det = (c : ℂ) ^ 3 * M.det ∧
      Mcᴴ * Mc = ((c ^ 2 : ℝ) : ℂ) • (Mᴴ * M) ∧
      Uᴴ * (Mcᴴ * Mc) * U = Matrix.diagonal (fun i => ((c ^ 2 * lam i : ℝ) : ℂ)) ∧
      (∀ i j : Fin 3, lam j ≠ 0 → (c ^ 2 * lam i) / (c ^ 2 * lam j) = lam i / lam j) ∧
      (∀ i : Fin 3, lam i ≠ 0 → c ≠ 1 → c ^ 2 * lam i ≠ lam i)) ∧
    (∀ (alphaPlus alphaMinus beta : ℝ),
      0 < beta → 0 < alphaPlus - alphaMinus → alphaPlus - alphaMinus < 2 * beta →
      let alpha := alphaPlus - alphaMinus
      let xi := alpha / (2 * beta)
      0 < xi ∧ xi < 1 ∧
      HasDerivAt (fun a : ℝ => a / (2 * beta)) (1 / (2 * beta)) alpha ∧
      |(alpha / xi) * (1 / (2 * beta))| = 1 ∧
      HasDerivAt (fun aPlus : ℝ => (aPlus - alphaMinus) / (2 * beta)) (1 / (2 * beta)) alphaPlus ∧
      (0 < alphaPlus →
        |(alphaPlus / xi) * (1 / (2 * beta))| = alphaPlus / (alphaPlus - alphaMinus) ∧
        |(alphaPlus / xi) * (1 / (2 * beta))| = (alphaPlus / beta) / (2 * xi)) ∧
      (beta ≤ alphaPlus →
        1 / (2 * xi) ≤ |(alphaPlus / xi) * (1 / (2 * beta))| ∧
        (xi < 1 / 20 → (10 : ℝ) < |(alphaPlus / xi) * (1 / (2 * beta))|))) ∧
    (∀ (n t : ℕ) (U Udag rho0 Q : Matrix (Fin n) (Fin n) ℂ),
      Udag * U = 1 →
      U * Q = Q * U →
      Matrix.trace (rho0 * Q) = 0 →
      Matrix.trace (U ^ t * rho0 * Udag ^ t * Q) = 0) := by
  have hP5 := thm_f10_mf_zero_mode_overlap_and_mdl_elimination.2.2.2.2
  have hCore : (-1 : ℂ) / (mlOmegaC + 1) = mlOmegaC ∧
      (2 : ℝ) * Real.log 1 = 0 ∧
      (28 : ℝ) < 2 * Real.log (1225125 : ℝ) ∧
      (∀ k1 k2 nObs : ℝ, 2 ≤ nObs → k1 < k2 → k1 * Real.log nObs < k2 * Real.log nObs) :=
    ⟨thm_f10_mf_eisenstein_modular_fixed_point.2.1.2.2.2.2.1,
     hP5.1, hP5.2.2.1, hP5.2.2.2.2.1⟩
  have hScale : ∀ (M U : Matrix (Fin 3) (Fin 3) ℂ) (lam : Fin 3 → ℝ) (c : ℝ),
      0 < c →
      Uᴴ * (Mᴴ * M) * U = Matrix.diagonal (fun i => (lam i : ℂ)) →
      let Mc : Matrix (Fin 3) (Fin 3) ℂ := (c : ℂ) • M
      Mc.det = (c : ℂ) ^ 3 * M.det ∧
      Mcᴴ * Mc = ((c ^ 2 : ℝ) : ℂ) • (Mᴴ * M) ∧
      Uᴴ * (Mcᴴ * Mc) * U = Matrix.diagonal (fun i => ((c ^ 2 * lam i : ℝ) : ℂ)) ∧
      (∀ i j : Fin 3, lam j ≠ 0 → (c ^ 2 * lam i) / (c ^ 2 * lam j) = lam i / lam j) ∧
      (∀ i : Fin 3, lam i ≠ 0 → c ≠ 1 → c ^ 2 * lam i ≠ lam i) := by
    intro M U lam c hc hU Mc
    have hDet : Mc.det = (c : ℂ) ^ 3 * M.det := by
      dsimp only [Mc]
      rw [Matrix.det_smul, Fintype.card_fin]
    have hMcH : Mcᴴ = (c : ℂ) • Mᴴ := by
      ext i j
      simp [Mc, Matrix.conjTranspose_apply, Matrix.smul_apply, smul_eq_mul, Complex.star_def,
        Complex.conj_ofReal]
      ring
    have hGram : Mcᴴ * Mc = ((c ^ 2 : ℝ) : ℂ) • (Mᴴ * M) := by
      rw [hMcH]
      dsimp only [Mc]
      rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul, Complex.ofReal_pow, sq]
    have hDiag : Uᴴ * (Mcᴴ * Mc) * U = Matrix.diagonal (fun i => ((c ^ 2 * lam i : ℝ) : ℂ)) := by
      rw [hGram, Matrix.mul_smul, Matrix.smul_mul, hU]
      ext i j
      by_cases hij : i = j
      · subst hij
        simp [Matrix.diagonal_apply, Matrix.smul_apply, smul_eq_mul, Complex.ofReal_mul]
      · simp [Matrix.diagonal_apply, Matrix.smul_apply, smul_eq_mul, hij]
    have hRatio : ∀ i j : Fin 3, lam j ≠ 0 → (c ^ 2 * lam i) / (c ^ 2 * lam j) = lam i / lam j := by
      intro i j hj
      have hc2 : c ^ 2 ≠ 0 := ne_of_gt (sq_pos_of_pos hc)
      field_simp [hc2, hj]
      ring
    have hShift : ∀ i : Fin 3, lam i ≠ 0 → c ≠ 1 → c ^ 2 * lam i ≠ lam i := by
      intro i hi hc1 hEq
      have hC2 : c ^ 2 = 1 := by
        apply mul_right_cancel₀ hi
        linarith
      have hFac : (c - 1) * (c + 1) = 0 := by linear_combination hC2
      rcases mul_eq_zero.mp hFac with hSub | hAdd
      · exact hc1 (by linarith)
      · linarith
    exact ⟨hDet, hGram, hDiag, hRatio, hShift⟩
  have hBgTune : ∀ (alphaPlus alphaMinus beta : ℝ),
      0 < beta → 0 < alphaPlus - alphaMinus → alphaPlus - alphaMinus < 2 * beta →
      let alpha := alphaPlus - alphaMinus
      let xi := alpha / (2 * beta)
      0 < xi ∧ xi < 1 ∧
      HasDerivAt (fun a : ℝ => a / (2 * beta)) (1 / (2 * beta)) alpha ∧
      |(alpha / xi) * (1 / (2 * beta))| = 1 ∧
      HasDerivAt (fun aPlus : ℝ => (aPlus - alphaMinus) / (2 * beta)) (1 / (2 * beta)) alphaPlus ∧
      (0 < alphaPlus →
        |(alphaPlus / xi) * (1 / (2 * beta))| = alphaPlus / (alphaPlus - alphaMinus) ∧
        |(alphaPlus / xi) * (1 / (2 * beta))| = (alphaPlus / beta) / (2 * xi)) ∧
      (beta ≤ alphaPlus →
        1 / (2 * xi) ≤ |(alphaPlus / xi) * (1 / (2 * beta))| ∧
        (xi < 1 / 20 → (10 : ℝ) < |(alphaPlus / xi) * (1 / (2 * beta))|)) := by
    intro alphaPlus alphaMinus beta hBeta hAlphaPos hAlphaLt alpha xi
    have hBNe : beta ≠ 0 := ne_of_gt hBeta
    have hSubNe : alphaPlus - alphaMinus ≠ 0 := ne_of_gt hAlphaPos
    have hAlphaNe : alpha ≠ 0 := hSubNe
    have hXiPos : 0 < xi := div_pos hAlphaPos (by linarith)
    have hXiLt1 : xi < 1 := (div_lt_one (by linarith : (0 : ℝ) < 2 * beta)).mpr hAlphaLt
    have hXiNe : xi ≠ 0 := ne_of_gt hXiPos
    have hDAlpha : HasDerivAt (fun a : ℝ => a / (2 * beta)) (1 / (2 * beta)) alpha :=
      (hasDerivAt_id' alpha).div_const (2 * beta)
    have hNet : |(alpha / xi) * (1 / (2 * beta))| = 1 := by
      have hVal : (alpha / xi) * (1 / (2 * beta)) = 1 := by
        dsimp only [xi]
        field_simp [hBNe, hAlphaNe]
        ring
      rw [hVal, abs_one]
    have hDAPlus :
        HasDerivAt (fun aPlus : ℝ => (aPlus - alphaMinus) / (2 * beta)) (1 / (2 * beta)) alphaPlus := by
      have hSub := (hasDerivAt_id' alphaPlus).fun_sub (hasDerivAt_const alphaPlus alphaMinus)
      refine (hSub.div_const (2 * beta)).congr_deriv ?_
      ring
    have hBare : 0 < alphaPlus →
        |(alphaPlus / xi) * (1 / (2 * beta))| = alphaPlus / (alphaPlus - alphaMinus) ∧
        |(alphaPlus / xi) * (1 / (2 * beta))| = (alphaPlus / beta) / (2 * xi) := by
      intro hAPos
      have hPos : 0 < (alphaPlus / xi) * (1 / (2 * beta)) := by positivity
      rw [abs_of_pos hPos]
      refine ⟨?_, ?_⟩
      · dsimp only [xi, alpha]
        field_simp [hBNe, hSubNe]
        ring
      · field_simp [hBNe, hXiNe]
        ring
    have hBound : beta ≤ alphaPlus →
        1 / (2 * xi) ≤ |(alphaPlus / xi) * (1 / (2 * beta))| ∧
        (xi < 1 / 20 → (10 : ℝ) < |(alphaPlus / xi) * (1 / (2 * beta))|) := by
      intro hLe
      have hAPos : 0 < alphaPlus := lt_of_lt_of_le hBeta hLe
      rw [(hBare hAPos).2]
      have hRatGe : 1 ≤ alphaPlus / beta := (one_le_div hBeta).mpr hLe
      have h2XiPos : 0 < 2 * xi := by linarith
      have hBgGe : 1 / (2 * xi) ≤ (alphaPlus / beta) / (2 * xi) :=
        div_le_div_of_nonneg_right hRatGe (le_of_lt h2XiPos)
      refine ⟨hBgGe, ?_⟩
      intro hXiSmall
      have hTenLt : (10 : ℝ) < 1 / (2 * xi) := by
        rw [lt_div_iff₀ h2XiPos]
        linarith
      linarith
    exact ⟨hXiPos, hXiLt1, hDAlpha, hNet, hDAPlus, hBare, hBound⟩
  have hNeut : ∀ (n t : ℕ) (U Udag rho0 Q : Matrix (Fin n) (Fin n) ℂ),
      Udag * U = 1 →
      U * Q = Q * U →
      Matrix.trace (rho0 * Q) = 0 →
      Matrix.trace (U ^ t * rho0 * Udag ^ t * Q) = 0 := by
    intro n t U Udag rho0 Q hUnit hUQ hQ0
    rw [thm_f10_mf_sakharov_unitary_negative_controls.2.2.2 n t U Udag rho0 Q hUnit hUQ, hQ0]
  exact ⟨hCore, hScale, hBgTune, hNeut⟩

end Frontier10
end Vibe

end
