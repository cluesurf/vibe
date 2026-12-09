module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Matrix.Basic
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.Base.BinaryTetrahedral

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Parameter-Free Yukawa No-Go Bounds, Koide Identity, and Pell `k = 19` Selection

Scope: Constructive Lean `4.35.0` formalization of five exact structural theorems governing the
parameter-free Yukawa question and the discrete `{3,4,3,4}` electroweak hierarchy shell `k = 19`:
1. Exact zero-parameter `A_4` Yukawa rank collapse and spectral degeneracy at all three `SL(2, Z)`
   orbifold fixed points `tau = i`, `tau = omega`, and `tau = i * infty`.
2. Exact generalized-CP Jarlskog vanishing theorem `det [H_1, H_2] = 0` under any unitary CP
   symmetry `X^H H_k^T X = H_k`, real-unitary quartic Jarlskog vanishing `Im(V_01 V_12 V_02* V_11*) = 0`,
   and explicit instantiation at `tau = i` (`X = I_3`), `tau = omega` (`X = rho_T`), and
   `tau = i * infty` (`X = I_3`).
3. Exact algebraic Koide `Q = 2 / 3` identity for the `Z_3`-symmetric Brannen parametrization
   `s_k(theta_0) = 1 + sqrt 2 * cos (theta_0 + 2 pi k / 3)` (`k in Fin 3`), physical mass ratio
   `(m_0 + m_1 + m_2) / (sqrt m_0 + sqrt m_1 + sqrt m_2)^2 = 2 / 3` under nonnegative roots, and
   its `3 x 3` circulant trace realization `tr(K^H K) / (tr K)^2 = 2 / 3`.
4. Exact `1 : u : u^2` modular-departure hierarchy theorem around `tau = omega`: `Z_3^{ST}`
   harmonic charge selection forcing `(a_2 u^2, b_1 u, c_0)` leading scaling, exact Cauchy-Binet
   spectral invariants `(tr H, e_2(H), det H)` of `M(u) = diag(u^2, u, 1) * G` for arbitrary real
   `3 x 3` `G`, and universal two-sided singular-value bounds `s_3 = Theta(1)`, `s_2 = Theta(u)`,
   `s_1 = Theta(u^2)`.
5. Exact `{3,4,3,4}` Pell recurrence `lambda_R^n = a_n + b_n sqrt 2` (`a_n^2 - 2 b_n^2 = 1`),
   sharp numerical brackets for `lambda_R^19` and `lambda_R^20`, exact electroweak cutoff brackets
   `lambda_R^19 < M_Pl / Lambda_cut < lambda_R^20`, and the exact unique-shell bi-implication
   `(3000 < M_Pl / lambda_R^k /\ M_Pl / lambda_R^k < 15000) <-> k = 19`.

Does not prove: Zero-free-parameter derivation of Standard Model Yukawa couplings or `k = 19` from
bare geometry without discrete fluxes or modulus departure, convergent analytic `q`-series
evaluation inside Lean (verified to `< 1e-13` in companion Rust and TypeScript), dynamical
stabilization of `tau`, or UV control of the Kähler metric.

Five public constructive Lean `4.35.0` headline theorems:
1. `Vibe.ParameterFreeYukawaAndK19Bounds.thm_pfyk_fixed_point_yukawa_rank_collapse_and_degeneracy`
2. `Vibe.ParameterFreeYukawaAndK19Bounds.thm_pfyk_cp_fixed_point_jarlskog_vanishing`
3. `Vibe.ParameterFreeYukawaAndK19Bounds.thm_pfyk_koide_two_thirds_identity`
4. `Vibe.ParameterFreeYukawaAndK19Bounds.thm_pfyk_modular_departure_hierarchy_scaling`
5. `Vibe.ParameterFreeYukawaAndK19Bounds.thm_pfyk_pell_lambda_r_k19_unique_bracket`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace ParameterFreeYukawaAndK19Bounds

open Matrix
open Vibe.Base.BinaryTetrahedral

/-! ## Elementary Private Helpers -/

private theorem pfyk_sqrt2_sq : Real.sqrt 2 ^ 2 = 2 :=
  Real.sq_sqrt (by norm_num)

private theorem pfyk_sqrt3_sq : Real.sqrt 3 ^ 2 = 3 :=
  Real.sq_sqrt (by norm_num)

private theorem pfyk_sqrt3C_sq : ((Real.sqrt 3 : ℝ) : ℂ) ^ 2 = 3 := by
  exact_mod_cast pfyk_sqrt3_sq

private theorem pfyk_omegaC_sq_eq : omegaC ^ 2 = -1 - omegaC := by
  rw [omegaC_sq, omegaC2_eq]

private theorem pfyk_conj_omegaC : (starRingEnd ℂ) omegaC = omegaC2 :=
  star_omegaC

private theorem pfyk_conj_omegaC2 : (starRingEnd ℂ) omegaC2 = omegaC := by
  change star omegaC2 = omegaC
  rw [← star_omegaC, star_star]

private theorem pfyk_pow_lt_pow {a b : ℝ} (ha : 0 ≤ a) (hab : a < b) :
    ∀ n : ℕ, 1 ≤ n → a ^ n < b ^ n := by
  intro n hn
  induction n with
  | zero => exact absurd hn (by decide)
  | succ k ih =>
    cases k with
    | zero =>
      change a ^ 1 < b ^ 1
      rw [pow_one, pow_one]
      exact hab
    | succ m =>
      have hk : 1 ≤ m + 1 := Nat.succ_le_succ (Nat.zero_le m)
      have hPrev : a ^ (m + 1) < b ^ (m + 1) := ih hk
      have hbPos : 0 < b := lt_of_le_of_lt ha hab
      have haPowNonneg : 0 ≤ a ^ (m + 1) := pow_nonneg ha (m + 1)
      have h1 : a ^ (m + 1) * a ≤ a ^ (m + 1) * b :=
        mul_le_mul_of_nonneg_left (le_of_lt hab) haPowNonneg
      have h2 : a ^ (m + 1) * b < b ^ (m + 1) * b :=
        mul_lt_mul_of_pos_right hPrev hbPos
      rw [pow_succ a (m + 1), pow_succ b (m + 1)]
      exact lt_of_le_of_lt h1 h2

/-! ## Section 1: Fixed-Point `A_4` Triplets and Zero-Parameter Rank Collapse / Degeneracy -/

/-- Exact unitary `A_4` generator `rho(T) = diag(1, omega, omega^2)`. -/
noncomputable def pfykRhoT : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.diagonal (![(1 : ℂ), omegaC, omegaC2])

/-- Exact normalized weight-2 `A_4` triplet at `tau = i`: `(1, 1 - sqrt 3, -2 + sqrt 3)`. -/
noncomputable def pfykYVecI : Fin 3 → ℂ :=
  ![(1 : ℂ), ((1 - Real.sqrt 3 : ℝ) : ℂ), ((-2 + Real.sqrt 3 : ℝ) : ℂ)]

/-- Exact normalized weight-2 `A_4` triplet at `tau = omega`: `(1, omega, -omega^2 / 2)`. -/
noncomputable def pfykYVecOmega : Fin 3 → ℂ :=
  ![(1 : ℂ), omegaC, -(omegaC2 / 2)]

/-- Exact normalized weight-2 `A_4` triplet at the cusp `tau -> i * infty`: `(1, 0, 0)`. -/
def pfykYVecInfty : Fin 3 → ℂ :=
  ![(1 : ℂ), 0, 0]

/-- `A_4` circulant charged-fermion Yukawa matrix `M_f(a, y) = diag(a) * C(y)`. -/
def pfykCircYukawa (a : Fin 3 → ℝ) (y : Fin 3 → ℂ) : Matrix (Fin 3) (Fin 3) ℂ :=
  !![(a 0 : ℂ) * y 0, (a 0 : ℂ) * y 2, (a 0 : ℂ) * y 1;
     (a 1 : ℂ) * y 1, (a 1 : ℂ) * y 0, (a 1 : ℂ) * y 2;
     (a 2 : ℂ) * y 2, (a 2 : ℂ) * y 1, (a 2 : ℂ) * y 0]

/-- Zero-parameter universal-coupling `A_4` circulant matrix `C(y)` (`a = (1, 1, 1)`). -/
def pfykZeroParamCirc (y : Fin 3 → ℂ) : Matrix (Fin 3) (Fin 3) ℂ :=
  pfykCircYukawa (fun _ => 1) y

/-- `A_4` symmetric Weinberg Majorana neutrino mass matrix `M_nu(y)`. -/
def pfykNuWeinberg (y : Fin 3 → ℂ) : Matrix (Fin 3) (Fin 3) ℂ :=
  !![2 * y 0, -y 2, -y 1;
     -y 2, 2 * y 1, -y 0;
     -y 1, -y 0, 2 * y 2]

/-- Weight-4 `A_4` singlet `Y_1^{(4)}(y) = y_1^2 + 2 y_2 y_3`. -/
def pfykY4Singlet (y : Fin 3 → ℂ) : ℂ :=
  y 0 ^ 2 + 2 * y 1 * y 2

/-- Weight-4 `A_4` triplet `Y_3^{(4)}(y) = (y_1^2 - y_2 y_3, y_3^2 - y_1 y_2, y_2^2 - y_1 y_3)`. -/
def pfykY4Triplet (y : Fin 3 → ℂ) : Fin 3 → ℂ :=
  ![y 0 ^ 2 - y 1 * y 2, y 2 ^ 2 - y 0 * y 1, y 1 ^ 2 - y 0 * y 2]

/-- Weight-6 `A_4` singlet `Y_1^{(6)}(y) = y_1^3 + y_2^3 + y_3^3 - 3 y_1 y_2 y_3`. -/
def pfykY6Singlet (y : Fin 3 → ℂ) : ℂ :=
  y 0 ^ 3 + y 1 ^ 3 + y 2 ^ 3 - 3 * y 0 * y 1 * y 2

/-- Weight-6 `A_4` first triplet `Y_{3,1}^{(6)}(y) = Y_1^{(4)}(y) • y`. -/
def pfykY6Triplet1 (y : Fin 3 → ℂ) : Fin 3 → ℂ :=
  pfykY4Singlet y • y

private theorem pfyk_Hnu_omega_mat :
    (pfykNuWeinberg pfykYVecOmega)ᴴ * pfykNuWeinberg pfykYVecOmega =
      !![(21 : ℂ) / 4, 3 * omegaC2, -(3 : ℂ) / 2 * omegaC;
         3 * omegaC, (21 : ℂ) / 4, -(3 : ℂ) / 2 * omegaC2;
         -(3 : ℂ) / 2 * omegaC2, -(3 : ℂ) / 2 * omegaC, 3] := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [pfykNuWeinberg, pfykYVecOmega, Matrix.mul_apply, Matrix.conjTranspose_apply,
      Fin.sum_univ_three, pfyk_conj_omegaC, pfyk_conj_omegaC2, map_ofNat] <;>
    simp only [omegaC2_eq] <;> ring_nf <;>
    simp only [pfyk_omegaC_sq_eq] <;> ring

/-- Headline Theorem 1 (Zero-Parameter `SL(2, Z)` Fixed-Point Rank Collapse and Degeneracy No-Go):
Scope: Proves that at every `SL(2, Z)` orbifold fixed point `tau in {i, omega, i * infty}`,
every minimal zero-parameter `A_4` Yukawa texture suffers either exact rank collapse (`det = 0`)
or exact spectral degeneracy, forbidding three distinct nonzero fermion generations:
1. At `tau = i`: `det C(c • Y(i)) = 0`, `det M_nu(c • Y(i)) = 0`,
   `M_nu(c • Y(i))^3 = 18 (2 - sqrt 3) c^2 • M_nu(c • Y(i))` (`(0, m, m)` spectrum), and
   `Y_1^{(6)}(c • Y(i)) = 0`.
2. At `tau = omega`: `C(c • Y(omega))^H * C(c • Y(omega)) = (9 / 4) (star c * c) • I_3` (triply
   degenerate singular values), `Y_1^{(4)}(c • Y(omega)) = 0` and `Y_{3,1}^{(6)}(c • Y(omega)) = 0`
   (rank 0), and `(H_nu - (9/4) |c|^2 I)(H_nu - 9 |c|^2 I) = 0` (`(1, 1, 2)` neutrino degeneracy).
3. At `tau = i * infty`: `C(c • Y(i * infty)) = c • I_3` (triply degenerate singular values),
   `Y_3^{(4)}(c • Y(i * infty)) = c^2 • (1, 0, 0)` (degenerate diagonal circulant), and
   `(H_nu - |c|^2 I)(H_nu - 4 |c|^2 I) = 0` (`(1, 1, 2)` neutrino degeneracy).
Does not prove: Convergent `q`-series evaluation at `tau = i, omega, i * infty` inside Lean
(verified numerically to `< 1e-13` in Rust and TypeScript) or multi-modulus extensions. -/
theorem thm_pfyk_fixed_point_yukawa_rank_collapse_and_degeneracy :
    (∀ c : ℂ,
      let Mi := pfykZeroParamCirc (c • pfykYVecI)
      let MnuI := pfykNuWeinberg (c • pfykYVecI)
      Matrix.det Mi = 0 ∧
      Matrix.det MnuI = 0 ∧
      MnuI ^ 3 = (((18 * (2 - Real.sqrt 3) : ℝ) : ℂ) * c ^ 2) • MnuI ∧
      pfykY6Singlet (c • pfykYVecI) = 0) ∧
    (∀ c : ℂ,
      let MOm := pfykZeroParamCirc (c • pfykYVecOmega)
      let HnuOm := (pfykNuWeinberg (c • pfykYVecOmega))ᴴ * pfykNuWeinberg (c • pfykYVecOmega)
      let s := star c * c
      MOmᴴ * MOm = ((9 / 4 : ℂ) * s) • (1 : Matrix (Fin 3) (Fin 3) ℂ) ∧
      pfykY4Singlet (c • pfykYVecOmega) = 0 ∧
      pfykY6Triplet1 (c • pfykYVecOmega) = 0 ∧
      (HnuOm - ((9 / 4 : ℂ) * s) • (1 : Matrix (Fin 3) (Fin 3) ℂ)) *
        (HnuOm - ((9 : ℂ) * s) • (1 : Matrix (Fin 3) (Fin 3) ℂ)) = 0) ∧
    (∀ c : ℂ,
      let MInf := pfykZeroParamCirc (c • pfykYVecInfty)
      let HnuInf := (pfykNuWeinberg (c • pfykYVecInfty))ᴴ * pfykNuWeinberg (c • pfykYVecInfty)
      let s := star c * c
      MInf = c • (1 : Matrix (Fin 3) (Fin 3) ℂ) ∧
      pfykY4Triplet (c • pfykYVecInfty) = c ^ 2 • pfykYVecInfty ∧
      (HnuInf - s • (1 : Matrix (Fin 3) (Fin 3) ℂ)) *
        (HnuInf - ((4 : ℂ) * s) • (1 : Matrix (Fin 3) (Fin 3) ℂ)) = 0) := by
  have hSq3C : ((Real.sqrt 3 : ℝ) : ℂ) ^ 2 = 3 := pfyk_sqrt3C_sq
  refine ⟨?_, ?_, ?_⟩
  · intro c
    dsimp only
    set Mi := pfykZeroParamCirc (c • pfykYVecI)
    set MnuI := pfykNuWeinberg (c • pfykYVecI)
    have hDetMi : Matrix.det Mi = 0 := by
      rw [Matrix.det_fin_three]
      simp [Mi, pfykZeroParamCirc, pfykCircYukawa, pfykYVecI, Pi.smul_apply, smul_eq_mul]
      ring
    have hDetNu : Matrix.det MnuI = 0 := by
      rw [Matrix.det_fin_three]
      simp [MnuI, pfykNuWeinberg, pfykYVecI, Pi.smul_apply, smul_eq_mul]
      ring
    have hCubeNu : MnuI ^ 3 = (((18 * (2 - Real.sqrt 3) : ℝ) : ℂ) * c ^ 2) • MnuI := by
      have hM3 : MnuI ^ 3 = MnuI * (MnuI * MnuI) := by rw [pow_succ, pow_two, mul_assoc]
      rw [hM3]
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [MnuI, pfykNuWeinberg, pfykYVecI, Matrix.mul_apply, Fin.sum_univ_three,
          Pi.smul_apply, smul_eq_mul]
      · linear_combination (12 * c ^ 3) * hSq3C
      · linear_combination ((12 - 6 * ((Real.sqrt 3 : ℝ) : ℂ)) * c ^ 3) * hSq3C
      · linear_combination ((-6 + 6 * ((Real.sqrt 3 : ℝ) : ℂ)) * c ^ 3) * hSq3C
      · linear_combination ((12 - 6 * ((Real.sqrt 3 : ℝ) : ℂ)) * c ^ 3) * hSq3C
      · linear_combination ((12 - 12 * ((Real.sqrt 3 : ℝ) : ℂ)) * c ^ 3) * hSq3C
      · linear_combination (-6 * c ^ 3) * hSq3C
      · linear_combination ((-6 + 6 * ((Real.sqrt 3 : ℝ) : ℂ)) * c ^ 3) * hSq3C
      · linear_combination (-6 * c ^ 3) * hSq3C
      · linear_combination ((-24 + 12 * ((Real.sqrt 3 : ℝ) : ℂ)) * c ^ 3) * hSq3C
    have hY6 : pfykY6Singlet (c • pfykYVecI) = 0 := by
      simp [pfykY6Singlet, pfykYVecI, Pi.smul_apply, smul_eq_mul]
      ring
    exact ⟨hDetMi, hDetNu, hCubeNu, hY6⟩
  · intro c
    dsimp only
    have hCircDeg :
        (pfykZeroParamCirc (c • pfykYVecOmega))ᴴ * pfykZeroParamCirc (c • pfykYVecOmega) =
          ((9 / 4 : ℂ) * (star c * c)) • (1 : Matrix (Fin 3) (Fin 3) ℂ) := by
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [pfykZeroParamCirc, pfykCircYukawa, pfykYVecOmega, Matrix.mul_apply,
          Matrix.conjTranspose_apply, Fin.sum_univ_three, Pi.smul_apply, smul_eq_mul,
          pfyk_conj_omegaC, pfyk_conj_omegaC2, map_ofNat] <;>
        simp only [omegaC2_eq] <;> ring_nf <;>
        simp only [pfyk_omegaC_sq_eq] <;> ring
    have hY4 : pfykY4Singlet (c • pfykYVecOmega) = 0 := by
      simp [pfykY4Singlet, pfykYVecOmega, Pi.smul_apply, smul_eq_mul, omegaC2_eq]
      ring_nf
      simp only [pfyk_omegaC_sq_eq]
      ring
    have hY6T1 : pfykY6Triplet1 (c • pfykYVecOmega) = 0 := by
      unfold pfykY6Triplet1
      rw [hY4, zero_smul]
    have hNuScale : pfykNuWeinberg (c • pfykYVecOmega) = c • pfykNuWeinberg pfykYVecOmega := by
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [pfykNuWeinberg, Pi.smul_apply, smul_eq_mul] <;> ring
    have hHnuScale :
        (pfykNuWeinberg (c • pfykYVecOmega))ᴴ * pfykNuWeinberg (c • pfykYVecOmega) =
          (star c * c) • ((pfykNuWeinberg pfykYVecOmega)ᴴ * pfykNuWeinberg pfykYVecOmega) := by
      rw [hNuScale]
      simp only [Matrix.conjTranspose_smul, Matrix.smul_mul, Matrix.mul_smul, smul_smul]
      rw [mul_comm c (star c)]
    have hH0Spec :
        ((pfykNuWeinberg pfykYVecOmega)ᴴ * pfykNuWeinberg pfykYVecOmega -
            (9 / 4 : ℂ) • (1 : Matrix (Fin 3) (Fin 3) ℂ)) *
          ((pfykNuWeinberg pfykYVecOmega)ᴴ * pfykNuWeinberg pfykYVecOmega -
            (9 : ℂ) • (1 : Matrix (Fin 3) (Fin 3) ℂ)) = 0 := by
      rw [pfyk_Hnu_omega_mat]
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [Matrix.mul_apply, Fin.sum_univ_three, omegaC2_eq] <;>
        ring_nf <;> simp only [pfyk_omegaC_sq_eq] <;> ring
    have hHnuDeg :
        ((pfykNuWeinberg (c • pfykYVecOmega))ᴴ * pfykNuWeinberg (c • pfykYVecOmega) -
            ((9 / 4 : ℂ) * (star c * c)) • (1 : Matrix (Fin 3) (Fin 3) ℂ)) *
          ((pfykNuWeinberg (c • pfykYVecOmega))ᴴ * pfykNuWeinberg (c • pfykYVecOmega) -
            ((9 : ℂ) * (star c * c)) • (1 : Matrix (Fin 3) (Fin 3) ℂ)) = 0 := by
      rw [hHnuScale]
      set H0 := (pfykNuWeinberg pfykYVecOmega)ᴴ * pfykNuWeinberg pfykYVecOmega
      set s := star c * c
      have hF1 : s • H0 - ((9 / 4 : ℂ) * s) • (1 : Matrix (Fin 3) (Fin 3) ℂ) =
          s • (H0 - (9 / 4 : ℂ) • (1 : Matrix (Fin 3) (Fin 3) ℂ)) := by
        rw [smul_sub, smul_smul, mul_comm s (9 / 4 : ℂ)]
      have hF2 : s • H0 - ((9 : ℂ) * s) • (1 : Matrix (Fin 3) (Fin 3) ℂ) =
          s • (H0 - (9 : ℂ) • (1 : Matrix (Fin 3) (Fin 3) ℂ)) := by
        rw [smul_sub, smul_smul, mul_comm s (9 : ℂ)]
      rw [hF1, hF2, Matrix.smul_mul, Matrix.mul_smul, hH0Spec, smul_zero, smul_zero]
    exact ⟨hCircDeg, hY4, hY6T1, hHnuDeg⟩
  · intro c
    dsimp only
    have hMInf : pfykZeroParamCirc (c • pfykYVecInfty) = c • (1 : Matrix (Fin 3) (Fin 3) ℂ) := by
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [pfykZeroParamCirc, pfykCircYukawa, pfykYVecInfty, Pi.smul_apply, smul_eq_mul]
    have hY4Inf : pfykY4Triplet (c • pfykYVecInfty) = c ^ 2 • pfykYVecInfty := by
      ext i
      fin_cases i <;>
        simp [pfykY4Triplet, pfykYVecInfty, Pi.smul_apply, smul_eq_mul]
    have hHnuInfMat :
        (pfykNuWeinberg (c • pfykYVecInfty))ᴴ * pfykNuWeinberg (c • pfykYVecInfty) =
          Matrix.diagonal (![(4 : ℂ) * (star c * c), star c * c, star c * c]) := by
      ext i j
      fin_cases i <;> fin_cases j <;>
        (simp [pfykNuWeinberg, pfykYVecInfty, Matrix.mul_apply, Matrix.conjTranspose_apply,
          Fin.sum_univ_three, Pi.smul_apply, smul_eq_mul, map_ofNat]; try ring)
    have hHnuInf :
        ((pfykNuWeinberg (c • pfykYVecInfty))ᴴ * pfykNuWeinberg (c • pfykYVecInfty) -
            (star c * c) • (1 : Matrix (Fin 3) (Fin 3) ℂ)) *
          ((pfykNuWeinberg (c • pfykYVecInfty))ᴴ * pfykNuWeinberg (c • pfykYVecInfty) -
            ((4 : ℂ) * (star c * c)) • (1 : Matrix (Fin 3) (Fin 3) ℂ)) = 0 := by
      rw [hHnuInfMat]
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [Matrix.mul_apply, Matrix.diagonal_apply, Fin.sum_univ_three]
    exact ⟨hMInf, hY4Inf, hHnuInf⟩

/-! ## Section 2: Generalized-CP Fixed-Point Jarlskog Vanishing (`J_CP = 0`) -/

/-- Exact Jarlskog quartic rephasing invariant `Im(V_{01} V_{12} star(V_{02}) star(V_{11}))`. -/
def pfykJarlskogQuartic (V : Matrix (Fin 3) (Fin 3) ℂ) : ℝ :=
  (V 0 1 * V 1 2 * star (V 0 2) * star (V 1 1)).im

private theorem pfyk_rhoT_unit :
    pfykRhoTᴴ * pfykRhoT = 1 ∧ pfykRhoT * pfykRhoTᴴ = 1 := by
  have hWStar : star omegaC * omegaC = 1 := by
    rw [star_omegaC, omegaC2_eq]; ring_nf; simp only [pfyk_omegaC_sq_eq]; ring
  have hW2Star : star omegaC2 * omegaC2 = 1 := by
    have hS : star omegaC2 = omegaC := by rw [← star_omegaC, star_star]
    rw [hS, omegaC2_eq]; ring_nf; simp only [pfyk_omegaC_sq_eq]; ring
  constructor
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [pfykRhoT, Matrix.mul_apply, Matrix.diagonal_apply]
    · exact hWStar
    · exact hW2Star
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [pfykRhoT, Matrix.mul_apply, Matrix.diagonal_apply]
    · rw [mul_comm]; exact hWStar
    · rw [mul_comm]; exact hW2Star

private theorem pfyk_gcp_commutator_det_zero
    (H1 H2 X : Matrix (Fin 3) (Fin 3) ℂ)
    (hUnitL : Xᴴ * X = 1) (hUnitR : X * Xᴴ = 1)
    (h1 : Xᴴ * H1ᵀ * X = H1) (h2 : Xᴴ * H2ᵀ * X = H2) :
    Xᴴ * (H1 * H2 - H2 * H1)ᵀ * X = -(H1 * H2 - H2 * H1) ∧
    Matrix.det (H1 * H2 - H2 * H1) = 0 := by
  have hAnti : Xᴴ * (H1 * H2 - H2 * H1)ᵀ * X = -(H1 * H2 - H2 * H1) := by
    calc Xᴴ * (H1 * H2 - H2 * H1)ᵀ * X
        = Xᴴ * (H2ᵀ * H1ᵀ - H1ᵀ * H2ᵀ) * X := by
          rw [Matrix.transpose_sub, Matrix.transpose_mul, Matrix.transpose_mul]
      _ = Xᴴ * H2ᵀ * (X * Xᴴ) * H1ᵀ * X - Xᴴ * H1ᵀ * (X * Xᴴ) * H2ᵀ * X := by
          rw [hUnitR]
          simp only [Matrix.mul_sub, Matrix.sub_mul, Matrix.mul_one, Matrix.mul_assoc]
      _ = (Xᴴ * H2ᵀ * X) * (Xᴴ * H1ᵀ * X) - (Xᴴ * H1ᵀ * X) * (Xᴴ * H2ᵀ * X) := by
          simp only [Matrix.mul_assoc]
      _ = H2 * H1 - H1 * H2 := by rw [h1, h2]
      _ = -(H1 * H2 - H2 * H1) := by abel
  have hDetEq : Matrix.det (H1 * H2 - H2 * H1) = -Matrix.det (H1 * H2 - H2 * H1) := by
    have hDet1 := congrArg Matrix.det hAnti
    rw [Matrix.det_mul, Matrix.det_mul, Matrix.det_transpose] at hDet1
    have hXDet : Matrix.det Xᴴ * Matrix.det X = 1 := by
      rw [← Matrix.det_mul, hUnitL, Matrix.det_one]
    have hLhs :
        Matrix.det Xᴴ * Matrix.det (H1 * H2 - H2 * H1) * Matrix.det X =
          Matrix.det (H1 * H2 - H2 * H1) := by
      calc Matrix.det Xᴴ * Matrix.det (H1 * H2 - H2 * H1) * Matrix.det X
          = (Matrix.det Xᴴ * Matrix.det X) * Matrix.det (H1 * H2 - H2 * H1) := by ring
        _ = Matrix.det (H1 * H2 - H2 * H1) := by rw [hXDet, one_mul]
    have hNegDet : Matrix.det (-(H1 * H2 - H2 * H1)) = -Matrix.det (H1 * H2 - H2 * H1) := by
      rw [Matrix.det_neg, Fintype.card_fin]
      norm_num
    rw [hLhs, hNegDet] at hDet1
    exact hDet1
  have hDetZero : Matrix.det (H1 * H2 - H2 * H1) = 0 := by
    have h2Det : (2 : ℂ) * Matrix.det (H1 * H2 - H2 * H1) = 0 := by
      linear_combination hDetEq
    exact (mul_eq_zero.mp h2Det).resolve_left (by norm_num)
  exact ⟨hAnti, hDetZero⟩

private theorem pfyk_H_circ_real_sym (a : Fin 3 → ℝ) (y : Fin 3 → ℝ) :
    let H := (pfykCircYukawa a (fun k => (y k : ℂ)))ᴴ * pfykCircYukawa a (fun k => (y k : ℂ))
    Hᵀ = H := by
  dsimp only
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [pfykCircYukawa, Matrix.mul_apply, Matrix.conjTranspose_apply, Matrix.transpose_apply,
      Fin.sum_univ_three] <;> ring

private theorem pfyk_H_nu_real_sym (y : Fin 3 → ℝ) :
    let H := (pfykNuWeinberg (fun k => (y k : ℂ)))ᴴ * pfykNuWeinberg (fun k => (y k : ℂ))
    Hᵀ = H := by
  dsimp only
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [pfykNuWeinberg, Matrix.mul_apply, Matrix.conjTranspose_apply, Matrix.transpose_apply,
      Fin.sum_univ_three, map_ofNat] <;> ring

private theorem pfyk_H_circ_omega_gcp (a : Fin 3 → ℝ) :
    let H := (pfykCircYukawa a pfykYVecOmega)ᴴ * pfykCircYukawa a pfykYVecOmega
    pfykRhoTᴴ * Hᵀ * pfykRhoT = H := by
  have hW4 : omegaC ^ 4 = omegaC := by
    rw [show (4 : ℕ) = 3 + 1 by rfl, pow_add, omegaC_cube, one_mul, pow_one]
  dsimp only
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [pfykRhoT, pfykCircYukawa, pfykYVecOmega, Matrix.mul_apply, Matrix.conjTranspose_apply,
      Matrix.transpose_apply, Matrix.diagonal_apply, Fin.sum_univ_three,
      pfyk_conj_omegaC, pfyk_conj_omegaC2, map_ofNat] <;>
    simp only [omegaC2_eq] <;> ring_nf <;>
    simp only [hW4, omegaC_cube, pfyk_omegaC_sq_eq] <;> ring

private theorem pfyk_H_nu_omega_gcp :
    let H := (pfykNuWeinberg pfykYVecOmega)ᴴ * pfykNuWeinberg pfykYVecOmega
    pfykRhoTᴴ * Hᵀ * pfykRhoT = H := by
  dsimp only
  rw [pfyk_Hnu_omega_mat]
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [pfykRhoT, Matrix.mul_apply, Matrix.transpose_apply,
      Matrix.diagonal_apply, pfyk_conj_omegaC, pfyk_conj_omegaC2]
  · simp only [omegaC2_eq]; ring_nf; simp only [pfyk_omegaC_sq_eq]; ring
  · simp only [omegaC2_eq]; ring_nf; simp only [pfyk_omegaC_sq_eq]; ring
  · simp only [omegaC2_eq]; ring_nf; simp only [pfyk_omegaC_sq_eq]; ring
  · simp only [omegaC2_eq]; ring_nf; simp only [pfyk_omegaC_sq_eq]; ring
  · left; simp only [omegaC2_eq]; ring_nf; simp only [pfyk_omegaC_sq_eq]; ring
  · simp only [omegaC2_eq]; ring_nf; simp only [pfyk_omegaC_sq_eq]; ring
  · left; simp only [omegaC2_eq]; ring_nf; simp only [pfyk_omegaC_sq_eq]; ring
  · simp only [omegaC2_eq]; ring_nf; simp only [pfyk_omegaC_sq_eq]; ring

/-- Headline Theorem 2 (Exact Generalized-CP Fixed-Point Jarlskog Vanishing `J_CP = 0`):
Scope: Proves exact vanishing of the Jarlskog CP-violation invariant at every CP-symmetric fixed
point:
1. Universal generalized-CP commutator theorem: for any `3 x 3` complex matrices `H_1, H_2` and any
   unitary matrix `X` satisfying `X^H H_1^T X = H_1` and `X^H H_2^T X = H_2`, the commutator obeys
   `X^H [H_1, H_2]^T X = -[H_1, H_2]` and `det [H_1, H_2] = 0` identically (forcing `J_CP = 0`).
2. Real-mixing vanishing: for any `3 x 3` complex matrix `V` with vanishing imaginary parts, the
   quartic Jarlskog invariant `Im(V_01 V_12 star(V_02) star(V_11)) = 0`.
3. Fixed-point instantiation at `tau = i` and `tau = i * infty` (`X = I_3`) for all real Yukawa
   triplets `y : Fin 3 -> R` and real couplings `a, b : Fin 3 -> R`:
   `det [H_f(a, y), H_f(b, y)] = 0` and `det [H_f(a, y), H_nu(y)] = 0`.
4. Fixed-point instantiation at `tau = omega` (`X = rho_T = diag(1, omega, omega^2)`):
   `rho_T` is unitary, preserves `H_f(a, Y(omega))` and `H_nu(Y(omega))` under generalized CP,
   and forces `det [H_f(a, Y(omega)), H_f(b, Y(omega))] = 0` and
   `det [H_f(a, Y(omega)), H_nu(Y(omega))] = 0`.
Does not prove: Spontaneous CP breaking for generic `tau` off the fixed points or higher-loop
renormalization-group evolution of `J_CP`. -/
theorem thm_pfyk_cp_fixed_point_jarlskog_vanishing :
    (∀ H1 H2 X : Matrix (Fin 3) (Fin 3) ℂ,
      Xᴴ * X = 1 → X * Xᴴ = 1 → Xᴴ * H1ᵀ * X = H1 → Xᴴ * H2ᵀ * X = H2 →
      Xᴴ * (H1 * H2 - H2 * H1)ᵀ * X = -(H1 * H2 - H2 * H1) ∧
      Matrix.det (H1 * H2 - H2 * H1) = 0) ∧
    (∀ V : Matrix (Fin 3) (Fin 3) ℂ, (∀ i j : Fin 3, (V i j).im = 0) →
      pfykJarlskogQuartic V = 0) ∧
    (∀ (a b y : Fin 3 → ℝ),
      let yc : Fin 3 → ℂ := fun k => (y k : ℂ)
      let Ha := (pfykCircYukawa a yc)ᴴ * pfykCircYukawa a yc
      let Hb := (pfykCircYukawa b yc)ᴴ * pfykCircYukawa b yc
      let Hnu := (pfykNuWeinberg yc)ᴴ * pfykNuWeinberg yc
      Matrix.det (Ha * Hb - Hb * Ha) = 0 ∧
      Matrix.det (Ha * Hnu - Hnu * Ha) = 0) ∧
    (∀ (a b : Fin 3 → ℝ),
      let Ha := (pfykCircYukawa a pfykYVecOmega)ᴴ * pfykCircYukawa a pfykYVecOmega
      let Hb := (pfykCircYukawa b pfykYVecOmega)ᴴ * pfykCircYukawa b pfykYVecOmega
      let Hnu := (pfykNuWeinberg pfykYVecOmega)ᴴ * pfykNuWeinberg pfykYVecOmega
      pfykRhoTᴴ * Haᵀ * pfykRhoT = Ha ∧
      pfykRhoTᴴ * Hnuᵀ * pfykRhoT = Hnu ∧
      Matrix.det (Ha * Hb - Hb * Ha) = 0 ∧
      Matrix.det (Ha * Hnu - Hnu * Ha) = 0) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro H1 H2 X hUL hUR h1 h2
    exact pfyk_gcp_commutator_det_zero H1 H2 X hUL hUR h1 h2
  · intro V hReal
    unfold pfykJarlskogQuartic
    simp [Complex.mul_im, Complex.mul_re, hReal 0 1, hReal 1 2, hReal 0 2, hReal 1 1]
  · intro a b y
    dsimp only
    have hIdL : (1 : Matrix (Fin 3) (Fin 3) ℂ)ᴴ * 1 = 1 := by simp
    have hIdR : (1 : Matrix (Fin 3) (Fin 3) ℂ) * (1 : Matrix (Fin 3) (Fin 3) ℂ)ᴴ = 1 := by simp
    have hHa : (1 : Matrix (Fin 3) (Fin 3) ℂ)ᴴ *
        ((pfykCircYukawa a (fun k => (y k : ℂ)))ᴴ * pfykCircYukawa a (fun k => (y k : ℂ)))ᵀ * 1 =
        (pfykCircYukawa a (fun k => (y k : ℂ)))ᴴ * pfykCircYukawa a (fun k => (y k : ℂ)) := by
      simpa using pfyk_H_circ_real_sym a y
    have hHb : (1 : Matrix (Fin 3) (Fin 3) ℂ)ᴴ *
        ((pfykCircYukawa b (fun k => (y k : ℂ)))ᴴ * pfykCircYukawa b (fun k => (y k : ℂ)))ᵀ * 1 =
        (pfykCircYukawa b (fun k => (y k : ℂ)))ᴴ * pfykCircYukawa b (fun k => (y k : ℂ)) := by
      simpa using pfyk_H_circ_real_sym b y
    have hHnu : (1 : Matrix (Fin 3) (Fin 3) ℂ)ᴴ *
        ((pfykNuWeinberg (fun k => (y k : ℂ)))ᴴ * pfykNuWeinberg (fun k => (y k : ℂ)))ᵀ * 1 =
        (pfykNuWeinberg (fun k => (y k : ℂ)))ᴴ * pfykNuWeinberg (fun k => (y k : ℂ)) := by
      simpa using pfyk_H_nu_real_sym y
    exact ⟨(pfyk_gcp_commutator_det_zero _ _ 1 hIdL hIdR hHa hHb).2,
      (pfyk_gcp_commutator_det_zero _ _ 1 hIdL hIdR hHa hHnu).2⟩
  · intro a b
    dsimp only
    have ⟨hUL, hUR⟩ := pfyk_rhoT_unit
    have hHa := pfyk_H_circ_omega_gcp a
    have hHb := pfyk_H_circ_omega_gcp b
    have hHnu := pfyk_H_nu_omega_gcp
    exact ⟨hHa, hHnu,
      (pfyk_gcp_commutator_det_zero _ _ pfykRhoT hUL hUR hHa hHb).2,
      (pfyk_gcp_commutator_det_zero _ _ pfykRhoT hUL hUR hHa hHnu).2⟩

/-! ## Section 3: Exact Algebraic Koide `Q = 2 / 3` Identity and `Z_3` Circulant Realization -/

/-- Brannen / Koide `Z_3`-symmetric root factor `s_k(theta) = 1 + sqrt 2 * cos(theta + 2 pi k / 3)`. -/
noncomputable def pfykKoideRoot (theta : ℝ) (k : Fin 3) : ℝ :=
  1 + Real.sqrt 2 * Real.cos (theta + 2 * Real.pi * (k.val : ℝ) / 3)

/-- `3 x 3` Hermitian `Z_3`-circulant Koide matrix `K(M, theta)` with eigenvalues `(sqrt M / 3) * s_k(theta)`. -/
noncomputable def pfykKoideCirculant (M theta : ℝ) : Matrix (Fin 3) (Fin 3) ℂ :=
  let sM : ℂ := ((Real.sqrt M / 3 : ℝ) : ℂ)
  let r2h : ℂ := ((Real.sqrt 2 / 2 : ℝ) : ℂ)
  let eP : ℂ := ⟨Real.cos theta, Real.sin theta⟩
  let eM : ℂ := ⟨Real.cos theta, -Real.sin theta⟩
  !![sM, sM * r2h * eP, sM * r2h * eM;
     sM * r2h * eM, sM, sM * r2h * eP;
     sM * r2h * eP, sM * r2h * eM, sM]

private theorem pfyk_cos_two_pi_div_three :
    Real.cos (2 * Real.pi / 3) = -(1 / 2 : ℝ) := by
  have hArg : 2 * Real.pi / 3 = Real.pi - Real.pi / 3 := by ring
  rw [hArg, Real.cos_pi_sub, Real.cos_pi_div_three]

private theorem pfyk_sin_two_pi_div_three :
    Real.sin (2 * Real.pi / 3) = Real.sqrt 3 / 2 := by
  have hArg : 2 * Real.pi / 3 = Real.pi - Real.pi / 3 := by ring
  rw [hArg, Real.sin_pi_sub, Real.sin_pi_div_three]

private theorem pfyk_cos_four_pi_div_three :
    Real.cos (4 * Real.pi / 3) = -(1 / 2 : ℝ) := by
  have hArg : 4 * Real.pi / 3 = Real.pi / 3 + Real.pi := by ring
  rw [hArg, Real.cos_add_pi, Real.cos_pi_div_three]

private theorem pfyk_sin_four_pi_div_three :
    Real.sin (4 * Real.pi / 3) = -(Real.sqrt 3 / 2) := by
  have hArg : 4 * Real.pi / 3 = Real.pi / 3 + Real.pi := by ring
  rw [hArg, Real.sin_add_pi, Real.sin_pi_div_three]

/-- Headline Theorem 3 (Exact Koide `Q = 2 / 3` Algebraic Identity and `Z_3` Circulant Trace):
Scope: Proves the exact parameter-free algebraic Koide identity for the `Z_3`-symmetric Brannen
parametrization `s_k(theta) = 1 + sqrt 2 * cos(theta + 2 pi k / 3)` (`k in Fin 3`):
1. Exact trigonometric sums for all `theta : R`:
   `cos(theta) + cos(theta + 2 pi / 3) + cos(theta + 4 pi / 3) = 0` and
   `cos(theta)^2 + cos(theta + 2 pi / 3)^2 + cos(theta + 4 pi / 3)^2 = 3 / 2`.
2. Exact signed Koide quotient for all `theta : R`:
   `s_0 + s_1 + s_2 = 3`, `s_0^2 + s_1^2 + s_2^2 = 6`, and
   `(s_0^2 + s_1^2 + s_2^2) / (s_0 + s_1 + s_2)^2 = 2 / 3`.
3. Exact physical mass ratio for all `M > 0` and all `theta : R` with nonnegative roots
   `0 <= s_0, 0 <= s_1, 0 <= s_2`: setting `m_k = M * s_k^2`,
   `(m_0 + m_1 + m_2) / (sqrt m_0 + sqrt m_1 + sqrt m_2)^2 = 2 / 3`.
4. Exact `3 x 3` Hermitian `Z_3`-circulant trace realization for all `M > 0` and `theta : R`:
   `trace K = sqrt M` and `trace (K^H * K) = (2 / 3) * M`, yielding
   `trace (K^H * K) / (trace K)^2 = 2 / 3`.
Does not prove: Origin of the empirical Brannen phase `theta_0 ~ 2 / 9` or mass scale `M` from
`A_4` symmetry alone, nor why quark triplets deviate from `Q = 2 / 3`. -/
theorem thm_pfyk_koide_two_thirds_identity :
    (∀ theta : ℝ,
      Real.cos theta + Real.cos (theta + 2 * Real.pi / 3) +
          Real.cos (theta + 4 * Real.pi / 3) = 0 ∧
      Real.cos theta ^ 2 + Real.cos (theta + 2 * Real.pi / 3) ^ 2 +
          Real.cos (theta + 4 * Real.pi / 3) ^ 2 = 3 / 2) ∧
    (∀ theta : ℝ,
      let s0 := pfykKoideRoot theta 0
      let s1 := pfykKoideRoot theta 1
      let s2 := pfykKoideRoot theta 2
      s0 + s1 + s2 = 3 ∧
      s0 ^ 2 + s1 ^ 2 + s2 ^ 2 = 6 ∧
      (s0 ^ 2 + s1 ^ 2 + s2 ^ 2) / (s0 + s1 + s2) ^ 2 = 2 / 3) ∧
    (∀ (M theta : ℝ), 0 < M →
      0 ≤ pfykKoideRoot theta 0 → 0 ≤ pfykKoideRoot theta 1 → 0 ≤ pfykKoideRoot theta 2 →
      let m0 := M * pfykKoideRoot theta 0 ^ 2
      let m1 := M * pfykKoideRoot theta 1 ^ 2
      let m2 := M * pfykKoideRoot theta 2 ^ 2
      (m0 + m1 + m2) / (Real.sqrt m0 + Real.sqrt m1 + Real.sqrt m2) ^ 2 = 2 / 3) ∧
    (∀ (M theta : ℝ), 0 < M →
      let K := pfykKoideCirculant M theta
      Matrix.trace K = ((Real.sqrt M : ℝ) : ℂ) ∧
      Matrix.trace (Kᴴ * K) = (((2 / 3 : ℝ) * M : ℝ) : ℂ) ∧
      Matrix.trace (Kᴴ * K) / Matrix.trace K ^ 2 = (2 / 3 : ℂ)) := by
  have hTrig : ∀ theta : ℝ,
      Real.cos theta + Real.cos (theta + 2 * Real.pi / 3) +
          Real.cos (theta + 4 * Real.pi / 3) = 0 ∧
      Real.cos theta ^ 2 + Real.cos (theta + 2 * Real.pi / 3) ^ 2 +
          Real.cos (theta + 4 * Real.pi / 3) ^ 2 = 3 / 2 := by
    intro theta
    have hc1 : Real.cos (theta + 2 * Real.pi / 3) =
        -(1 / 2 : ℝ) * Real.cos theta - (Real.sqrt 3 / 2) * Real.sin theta := by
      rw [Real.cos_add, pfyk_cos_two_pi_div_three, pfyk_sin_two_pi_div_three]
      ring
    have hc2 : Real.cos (theta + 4 * Real.pi / 3) =
        -(1 / 2 : ℝ) * Real.cos theta + (Real.sqrt 3 / 2) * Real.sin theta := by
      rw [Real.cos_add, pfyk_cos_four_pi_div_three, pfyk_sin_four_pi_div_three]
      ring
    have hPyth : Real.cos theta ^ 2 + Real.sin theta ^ 2 = 1 := Real.cos_sq_add_sin_sq theta
    have hSq3 : Real.sqrt 3 ^ 2 = 3 := pfyk_sqrt3_sq
    constructor
    · rw [hc1, hc2]; ring
    · rw [hc1, hc2]
      linear_combination (3 / 2 : ℝ) * hPyth + (1 / 2 : ℝ) * Real.sin theta ^ 2 * hSq3
  have hRoots : ∀ theta : ℝ,
      pfykKoideRoot theta 0 + pfykKoideRoot theta 1 + pfykKoideRoot theta 2 = 3 ∧
      pfykKoideRoot theta 0 ^ 2 + pfykKoideRoot theta 1 ^ 2 + pfykKoideRoot theta 2 ^ 2 = 6 ∧
      (pfykKoideRoot theta 0 ^ 2 + pfykKoideRoot theta 1 ^ 2 + pfykKoideRoot theta 2 ^ 2) /
          (pfykKoideRoot theta 0 + pfykKoideRoot theta 1 + pfykKoideRoot theta 2) ^ 2 = 2 / 3 := by
    intro theta
    have ⟨hSum, hSq⟩ := hTrig theta
    have hSq2 : Real.sqrt 2 ^ 2 = 2 := pfyk_sqrt2_sq
    have hr0 : pfykKoideRoot theta 0 = 1 + Real.sqrt 2 * Real.cos theta := by
      unfold pfykKoideRoot; simp
    have hr1 : pfykKoideRoot theta 1 =
        1 + Real.sqrt 2 * Real.cos (theta + 2 * Real.pi / 3) := by
      unfold pfykKoideRoot; simp
    have hr2 : pfykKoideRoot theta 2 =
        1 + Real.sqrt 2 * Real.cos (theta + 4 * Real.pi / 3) := by
      unfold pfykKoideRoot
      have hArg : theta + 2 * Real.pi * ((2 : ℕ) : ℝ) / 3 = theta + 4 * Real.pi / 3 := by
        push_cast; ring
      simp only [Fin.val_two]
      rw [hArg]
    have hS1 : pfykKoideRoot theta 0 + pfykKoideRoot theta 1 + pfykKoideRoot theta 2 = 3 := by
      rw [hr0, hr1, hr2]
      linear_combination Real.sqrt 2 * hSum
    have hS2 : pfykKoideRoot theta 0 ^ 2 + pfykKoideRoot theta 1 ^ 2 +
        pfykKoideRoot theta 2 ^ 2 = 6 := by
      rw [hr0, hr1, hr2]
      linear_combination 2 * Real.sqrt 2 * hSum + 2 * hSq +
        (Real.cos theta ^ 2 + Real.cos (theta + 2 * Real.pi / 3) ^ 2 +
          Real.cos (theta + 4 * Real.pi / 3) ^ 2) * hSq2
    refine ⟨hS1, hS2, ?_⟩
    rw [hS1, hS2]
    norm_num
  refine ⟨hTrig, hRoots, ?_, ?_⟩
  · intro M theta hM hs0 hs1 hs2
    dsimp only
    have ⟨hS1, hS2, _⟩ := hRoots theta
    have hSqrtM : 0 < Real.sqrt M := Real.sqrt_pos.mpr hM
    have hSqM : Real.sqrt M ^ 2 = M := Real.sq_sqrt (le_of_lt hM)
    have hm0 : Real.sqrt (M * pfykKoideRoot theta 0 ^ 2) =
        Real.sqrt M * pfykKoideRoot theta 0 := by
      rw [Real.sqrt_mul (le_of_lt hM), Real.sqrt_sq hs0]
    have hm1 : Real.sqrt (M * pfykKoideRoot theta 1 ^ 2) =
        Real.sqrt M * pfykKoideRoot theta 1 := by
      rw [Real.sqrt_mul (le_of_lt hM), Real.sqrt_sq hs1]
    have hm2 : Real.sqrt (M * pfykKoideRoot theta 2 ^ 2) =
        Real.sqrt M * pfykKoideRoot theta 2 := by
      rw [Real.sqrt_mul (le_of_lt hM), Real.sqrt_sq hs2]
    rw [hm0, hm1, hm2]
    have hNum :
        M * pfykKoideRoot theta 0 ^ 2 + M * pfykKoideRoot theta 1 ^ 2 +
            M * pfykKoideRoot theta 2 ^ 2 = 6 * M := by
      linear_combination M * hS2
    have hDen :
        (Real.sqrt M * pfykKoideRoot theta 0 + Real.sqrt M * pfykKoideRoot theta 1 +
            Real.sqrt M * pfykKoideRoot theta 2) ^ 2 = 9 * M := by
      calc (Real.sqrt M * pfykKoideRoot theta 0 + Real.sqrt M * pfykKoideRoot theta 1 +
              Real.sqrt M * pfykKoideRoot theta 2) ^ 2
          = Real.sqrt M ^ 2 *
              (pfykKoideRoot theta 0 + pfykKoideRoot theta 1 + pfykKoideRoot theta 2) ^ 2 := by
            ring
        _ = 9 * M := by rw [hSqM, hS1]; ring
    rw [hNum, hDen]
    have hMNe : M ≠ 0 := ne_of_gt hM
    field_simp [hMNe]
    norm_num
  · intro M theta hM
    dsimp only
    have hSqM : Real.sqrt M ^ 2 = M := Real.sq_sqrt (le_of_lt hM)
    have hSq2 : Real.sqrt 2 ^ 2 = 2 := pfyk_sqrt2_sq
    have hPyth : Real.cos theta ^ 2 + Real.sin theta ^ 2 = 1 := Real.cos_sq_add_sin_sq theta
    have hTr : Matrix.trace (pfykKoideCirculant M theta) = ((Real.sqrt M : ℝ) : ℂ) := by
      simp [pfykKoideCirculant, Matrix.trace, Matrix.diag, Fin.sum_univ_three]
      apply Complex.ext
      · simp; ring
      · simp
    have hTrSq : Matrix.trace ((pfykKoideCirculant M theta)ᴴ * pfykKoideCirculant M theta) =
        (((2 / 3 : ℝ) * M : ℝ) : ℂ) := by
      simp [pfykKoideCirculant, Matrix.trace, Matrix.diag, Matrix.mul_apply,
        Matrix.conjTranspose_apply, Fin.sum_univ_three, map_ofNat]
      apply Complex.ext
      · simp
        linear_combination (2 / 3 : ℝ) * hSqM +
          (1 / 3 : ℝ) * Real.sqrt M ^ 2 * hPyth +
          (1 / 6 : ℝ) * Real.sqrt M ^ 2 * (Real.cos theta ^ 2 + Real.sin theta ^ 2) * hSq2
      · simp
        ring
    refine ⟨hTr, hTrSq, ?_⟩
    rw [hTr, hTrSq]
    have hSqMC : ((Real.sqrt M : ℝ) : ℂ) ^ 2 = (M : ℂ) := by exact_mod_cast hSqM
    have hMNe : (M : ℂ) ≠ 0 := by exact_mod_cast ne_of_gt hM
    rw [hSqMC]
    push_cast
    field_simp [hMNe]

/-! ## Section 4: Exact `1 : u : u^2` Modular-Departure Hierarchy Around `tau = omega` -/

/-- Exact `Z_3^{ST}`-graded modular Yukawa matrix `M(u) = diag(u^2, u, 1) * G`. -/
def pfykGradedYukawa (u : ℝ) (G : Matrix (Fin 3) (Fin 3) ℝ) : Matrix (Fin 3) (Fin 3) ℝ :=
  Matrix.diagonal (![u ^ 2, u, (1 : ℝ)]) * G

/-- Squared Euclidean norm of row `i` of a `3 x 3` real matrix `G`. -/
def pfykRowNormSq (G : Matrix (Fin 3) (Fin 3) ℝ) (i : Fin 3) : ℝ :=
  G i 0 ^ 2 + G i 1 ^ 2 + G i 2 ^ 2

/-- Squared cross-product norm `||row_i(G) x row_j(G)||^2` of two rows of a `3 x 3` real matrix. -/
def pfykRowCrossSq (G : Matrix (Fin 3) (Fin 3) ℝ) (i j : Fin 3) : ℝ :=
  (G i 1 * G j 2 - G i 2 * G j 1) ^ 2 +
  (G i 2 * G j 0 - G i 0 * G j 2) ^ 2 +
  (G i 0 * G j 1 - G i 1 * G j 0) ^ 2

/-- Second elementary symmetric spectral invariant `e_2(H) = sum_{a < b} (H_aa H_bb - H_ab H_ba)`. -/
def pfykElemSym2 (H : Matrix (Fin 3) (Fin 3) ℝ) : ℝ :=
  (H 0 0 * H 1 1 - H 0 1 * H 1 0) +
  (H 0 0 * H 2 2 - H 0 2 * H 2 0) +
  (H 1 1 * H 2 2 - H 1 2 * H 2 1)

private theorem pfyk_graded_invariants (u : ℝ) (G : Matrix (Fin 3) (Fin 3) ℝ) :
    let H := (pfykGradedYukawa u G)ᵀ * pfykGradedYukawa u G
    Matrix.trace H =
      pfykRowNormSq G 2 + pfykRowNormSq G 1 * u ^ 2 + pfykRowNormSq G 0 * u ^ 4 ∧
    pfykElemSym2 H =
      u ^ 2 * (pfykRowCrossSq G 1 2 + pfykRowCrossSq G 0 2 * u ^ 2 +
        pfykRowCrossSq G 0 1 * u ^ 4) ∧
    Matrix.det H = u ^ 6 * Matrix.det G ^ 2 := by
  dsimp only
  refine ⟨?_, ?_, ?_⟩
  · simp [pfykGradedYukawa, pfykRowNormSq, Matrix.trace, Matrix.diag, Matrix.mul_apply,
      Matrix.transpose_apply, Matrix.diagonal_apply, Fin.sum_univ_three]
    ring
  · simp [pfykGradedYukawa, pfykElemSym2, pfykRowCrossSq, Matrix.mul_apply,
      Matrix.transpose_apply, Matrix.diagonal_apply, Fin.sum_univ_three]
    ring
  · rw [Matrix.det_mul, Matrix.det_transpose, pfykGradedYukawa, Matrix.det_mul,
      Matrix.det_diagonal, Fin.prod_univ_three]
    simp
    ring

private theorem pfyk_sv_bounds_of_invariants
    (u r2 c12 B2 detG e1 e2 e3 s1 s2 s3 : ℝ)
    (hu : 0 < u) (hr2 : 0 < r2) (hc12 : 0 < c12)
    (hs1 : 0 < s1) (hs12 : s1 ≤ s2) (hs23 : s2 ≤ s3)
    (hE1Ge : r2 ≤ e1) (hB2Ge : c12 ≤ B2)
    (hE2Eq : e2 = u ^ 2 * B2) (hE3Eq : e3 = u ^ 6 * detG ^ 2)
    (he1 : s1 ^ 2 + s2 ^ 2 + s3 ^ 2 = e1)
    (he2 : s1 ^ 2 * s2 ^ 2 + s1 ^ 2 * s3 ^ 2 + s2 ^ 2 * s3 ^ 2 = e2)
    (he3 : s1 ^ 2 * s2 ^ 2 * s3 ^ 2 = e3) :
    r2 / 3 ≤ s3 ^ 2 ∧ s3 ^ 2 ≤ e1 ∧
    c12 * u ^ 2 / (3 * e1) ≤ s2 ^ 2 ∧
    s2 ^ 2 ≤ 3 * e2 / r2 ∧
    u ^ 4 * detG ^ 2 / B2 ≤ s1 ^ 2 ∧
    s1 ^ 2 ≤ 3 * u ^ 4 * detG ^ 2 / c12 := by
  have hE1Pos : 0 < e1 := lt_of_lt_of_le hr2 hE1Ge
  have hB2Pos : 0 < B2 := lt_of_lt_of_le hc12 hB2Ge
  have hu2Pos : 0 < u ^ 2 := sq_pos_of_pos hu
  have hE2Ge : c12 * u ^ 2 ≤ e2 := by rw [hE2Eq]; nlinarith
  have hs1Sq : 0 < s1 ^ 2 := sq_pos_of_pos hs1
  have hs2Sq : 0 < s2 ^ 2 := sq_pos_of_pos (lt_of_lt_of_le hs1 hs12)
  have hs3Sq : 0 < s3 ^ 2 := sq_pos_of_pos (lt_of_lt_of_le (lt_of_lt_of_le hs1 hs12) hs23)
  have h12Sq : s1 ^ 2 ≤ s2 ^ 2 := by nlinarith
  have h23Sq : s2 ^ 2 ≤ s3 ^ 2 := by nlinarith
  have h13Sq : s1 ^ 2 ≤ s3 ^ 2 := le_trans h12Sq h23Sq
  have hs3LoE1 : e1 / 3 ≤ s3 ^ 2 := by linarith
  have hs3Lo : r2 / 3 ≤ s3 ^ 2 := by linarith
  have hs3Hi : s3 ^ 2 ≤ e1 := by linarith
  have hProdLo : e2 / 3 ≤ s2 ^ 2 * s3 ^ 2 := by
    have hA : s1 ^ 2 * s2 ^ 2 ≤ s2 ^ 2 * s3 ^ 2 := by nlinarith
    have hB : s1 ^ 2 * s3 ^ 2 ≤ s2 ^ 2 * s3 ^ 2 := by nlinarith
    linarith
  have hProdHi : s2 ^ 2 * s3 ^ 2 ≤ e2 := by
    have hA : 0 ≤ s1 ^ 2 * s2 ^ 2 := by positivity
    have hB : 0 ≤ s1 ^ 2 * s3 ^ 2 := by positivity
    linarith
  have hs2Lo : c12 * u ^ 2 / (3 * e1) ≤ s2 ^ 2 := by
    rw [div_le_iff₀ (by positivity)]
    have hStep1 : c12 * u ^ 2 ≤ 3 * (s2 ^ 2 * s3 ^ 2) := by linarith
    have hStep2 : 3 * (s2 ^ 2 * s3 ^ 2) ≤ s2 ^ 2 * (3 * e1) := by nlinarith
    linarith
  have hs2Hi : s2 ^ 2 ≤ 3 * e2 / r2 := by
    rw [le_div_iff₀ hr2]
    have hStep : s2 ^ 2 * r2 ≤ 3 * (s2 ^ 2 * s3 ^ 2) := by nlinarith
    linarith
  have hs1Lo : u ^ 4 * detG ^ 2 / B2 ≤ s1 ^ 2 := by
    rw [div_le_iff₀ hB2Pos]
    have hMul : u ^ 2 * (u ^ 4 * detG ^ 2) ≤ u ^ 2 * (s1 ^ 2 * B2) := by
      have hLHS : u ^ 2 * (u ^ 4 * detG ^ 2) = s1 ^ 2 * (s2 ^ 2 * s3 ^ 2) := by
        have : u ^ 2 * (u ^ 4 * detG ^ 2) = u ^ 6 * detG ^ 2 := by ring
        rw [this, ← hE3Eq, ← he3]; ring
      have hRHS : u ^ 2 * (s1 ^ 2 * B2) = s1 ^ 2 * e2 := by rw [hE2Eq]; ring
      rw [hLHS, hRHS]
      exact mul_le_mul_of_nonneg_left hProdHi (le_of_lt hs1Sq)
    exact le_of_mul_le_mul_left hMul hu2Pos
  have hs1Hi : s1 ^ 2 ≤ 3 * u ^ 4 * detG ^ 2 / c12 := by
    rw [le_div_iff₀ hc12]
    have hMul : u ^ 2 * (s1 ^ 2 * c12) ≤ u ^ 2 * (3 * u ^ 4 * detG ^ 2) := by
      have hLHS : u ^ 2 * (s1 ^ 2 * c12) = s1 ^ 2 * (c12 * u ^ 2) := by ring
      have hRHS : u ^ 2 * (3 * u ^ 4 * detG ^ 2) = 3 * (s1 ^ 2 * (s2 ^ 2 * s3 ^ 2)) := by
        have : u ^ 2 * (3 * u ^ 4 * detG ^ 2) = 3 * (u ^ 6 * detG ^ 2) := by ring
        rw [this, ← hE3Eq, ← he3]; ring
      rw [hLHS, hRHS]
      have hStep : c12 * u ^ 2 ≤ 3 * (s2 ^ 2 * s3 ^ 2) := by linarith
      nlinarith
    exact le_of_mul_le_mul_left hMul hu2Pos
  exact ⟨hs3Lo, hs3Hi, hs2Lo, hs2Hi, hs1Lo, hs1Hi⟩

/-- Headline Theorem 4 (Exact `1 : u : u^2` Modular-Departure Hierarchy Around `tau = omega`):
Scope: Proves the exact algebraic origin and universal singular-value scaling of the `1 : u : u^2`
fermion mass hierarchy under a small modular departure `u = (tau - omega) / (tau - omega^2)` from
the `Z_3^{ST}` fixed point `tau = omega`:
1. Exact `Z_3^{ST}` harmonic charge selection: any quadratic `3`-vector polynomial
   `v(u) = (a_0 + a_1 u + a_2 u^2, b_0 + b_1 u + b_2 u^2, c_0 + c_1 u + c_2 u^2)` over `C` obeying
   `v(omega^2 u) = (omega v_0(u), omega^2 v_1(u), v_2(u))` for all `u : C` necessarily has
   `a_0 = a_1 = 0`, `b_0 = b_2 = 0`, `c_1 = c_2 = 0`, leaving the exact leading structure
   `(a_2 u^2, b_1 u, c_0)`.
2. Exact Cauchy-Binet spectral invariants of `H(u) = (diag(u^2, u, 1) * G)^T * (diag(u^2, u, 1) * G)`
   for every real `3 x 3` coupling matrix `G` and every `u : R`:
   `tr(H) = r_2^2 + r_1^2 u^2 + r_0^2 u^4`, `e_2(H) = u^2 (c_12^2 + c_02^2 u^2 + c_01^2 u^4)`,
   and `det(H) = u^6 (det G)^2`.
3. Exact universal two-sided singular-value hierarchy bounds: for every `u > 0`, every `G` with
   `r_2^2 > 0`, `c_12^2 > 0`, `det G != 0`, and any ordered singular values `0 < s_1 <= s_2 <= s_3`
   matching `(tr H, e_2(H), det H)`:
   `r_2^2 / 3 <= s_3^2 <= tr(H)` (`s_3 = Theta(1)`),
   `c_12^2 u^2 / (3 tr(H)) <= s_2^2 <= 3 e_2(H) / r_2^2` (`s_2 = Theta(u)`), and
   `u^4 (det G)^2 / (c_12^2 + c_02^2 u^2 + c_01^2 u^4) <= s_1^2 <= 3 u^4 (det G)^2 / c_12^2`
   (`s_1 = Theta(u^2)`).
Does not prove: Dynamical stabilization of `|u|` or zero-free-parameter derivation of the `O(1)`
coupling matrix `G`. -/
theorem thm_pfyk_modular_departure_hierarchy_scaling :
    (∀ a0 a1 a2 b0 b1 b2 c0 c1 c2 : ℂ,
      (∀ u : ℂ,
        a0 + a1 * (omegaC2 * u) + a2 * (omegaC2 * u) ^ 2 = omegaC * (a0 + a1 * u + a2 * u ^ 2) ∧
        b0 + b1 * (omegaC2 * u) + b2 * (omegaC2 * u) ^ 2 = omegaC2 * (b0 + b1 * u + b2 * u ^ 2) ∧
        c0 + c1 * (omegaC2 * u) + c2 * (omegaC2 * u) ^ 2 = c0 + c1 * u + c2 * u ^ 2) →
      a0 = 0 ∧ a1 = 0 ∧ b0 = 0 ∧ b2 = 0 ∧ c1 = 0 ∧ c2 = 0) ∧
    (∀ (u : ℝ) (G : Matrix (Fin 3) (Fin 3) ℝ),
      let H := (pfykGradedYukawa u G)ᵀ * pfykGradedYukawa u G
      Matrix.trace H =
        pfykRowNormSq G 2 + pfykRowNormSq G 1 * u ^ 2 + pfykRowNormSq G 0 * u ^ 4 ∧
      pfykElemSym2 H =
        u ^ 2 * (pfykRowCrossSq G 1 2 + pfykRowCrossSq G 0 2 * u ^ 2 +
          pfykRowCrossSq G 0 1 * u ^ 4) ∧
      Matrix.det H = u ^ 6 * Matrix.det G ^ 2) ∧
    (∀ (u : ℝ) (G : Matrix (Fin 3) (Fin 3) ℝ) (s1 s2 s3 : ℝ),
      0 < u →
      0 < pfykRowNormSq G 2 →
      0 < pfykRowCrossSq G 1 2 →
      Matrix.det G ≠ 0 →
      0 < s1 → s1 ≤ s2 → s2 ≤ s3 →
      let H := (pfykGradedYukawa u G)ᵀ * pfykGradedYukawa u G
      let e1 := Matrix.trace H
      let e2 := pfykElemSym2 H
      let e3 := Matrix.det H
      let B2 := pfykRowCrossSq G 1 2 + pfykRowCrossSq G 0 2 * u ^ 2 +
        pfykRowCrossSq G 0 1 * u ^ 4
      s1 ^ 2 + s2 ^ 2 + s3 ^ 2 = e1 →
      s1 ^ 2 * s2 ^ 2 + s1 ^ 2 * s3 ^ 2 + s2 ^ 2 * s3 ^ 2 = e2 →
      s1 ^ 2 * s2 ^ 2 * s3 ^ 2 = e3 →
      pfykRowNormSq G 2 / 3 ≤ s3 ^ 2 ∧ s3 ^ 2 ≤ e1 ∧
      pfykRowCrossSq G 1 2 * u ^ 2 / (3 * e1) ≤ s2 ^ 2 ∧
      s2 ^ 2 ≤ 3 * e2 / pfykRowNormSq G 2 ∧
      u ^ 4 * Matrix.det G ^ 2 / B2 ≤ s1 ^ 2 ∧
      s1 ^ 2 ≤ 3 * u ^ 4 * Matrix.det G ^ 2 / pfykRowCrossSq G 1 2) := by
  refine ⟨?_, pfyk_graded_invariants, ?_⟩
  · intro a0 a1 a2 b0 b1 b2 c0 c1 c2 hAll
    have h0 := hAll 0
    have h1 := hAll 1
    have hM1 := hAll (-1)
    have hWNe1 : omegaC - 1 ≠ 0 := by
      intro h0'
      have hIm := congrArg Complex.im h0'
      simp [omegaC] at hIm
    have hW2Ne1 : omegaC2 - 1 ≠ 0 := by
      intro h0'
      have hIm := congrArg Complex.im h0'
      simp [omegaC2] at hIm
    have hW2SubW : omegaC2 - omegaC ≠ 0 := by
      intro h0'
      have hIm := congrArg Complex.im h0'
      simp [omegaC, omegaC2] at hIm
      linarith [Real.sqrt_pos.mpr (by norm_num : (0 : ℝ) < 3)]
    have hW2Sq : omegaC2 ^ 2 = omegaC := omegaC2_sq
    have ha0 : a0 = 0 := by
      have h := h0.1
      simp only [mul_zero, zero_pow (by norm_num : 2 ≠ 0), add_zero] at h
      have hFac : (omegaC - 1) * a0 = 0 := by linear_combination -h
      exact (mul_eq_zero.mp hFac).resolve_left hWNe1
    have hb0 : b0 = 0 := by
      have h := h0.2.1
      simp only [mul_zero, zero_pow (by norm_num : 2 ≠ 0), add_zero] at h
      have hFac : (omegaC2 - 1) * b0 = 0 := by linear_combination -h
      exact (mul_eq_zero.mp hFac).resolve_left hW2Ne1
    have ha1 : a1 = 0 := by
      have hA1 := h1.1
      have hAM1 := hM1.1
      have hDiff : 2 * (omegaC2 - omegaC) * a1 = 0 := by
        linear_combination hA1 - hAM1
      have hStep : (omegaC2 - omegaC) * a1 = 0 := by
        have h2 : (2 : ℂ) * ((omegaC2 - omegaC) * a1) = 0 := by linear_combination hDiff
        exact (mul_eq_zero.mp h2).resolve_left (by norm_num)
      exact (mul_eq_zero.mp hStep).resolve_left hW2SubW
    have hb2 : b2 = 0 := by
      have hB1 := h1.2.1
      have hBM1 := hM1.2.1
      have hSum : 2 * (omegaC2 ^ 2 - omegaC2) * b2 = 0 := by
        linear_combination hB1 + hBM1 - 2 * (1 - omegaC2) * hb0
      rw [hW2Sq] at hSum
      have hStep : (omegaC2 - omegaC) * b2 = 0 := by
        have h2 : (2 : ℂ) * ((omegaC2 - omegaC) * b2) = 0 := by linear_combination -hSum
        exact (mul_eq_zero.mp h2).resolve_left (by norm_num)
      exact (mul_eq_zero.mp hStep).resolve_left hW2SubW
    have hc1 : c1 = 0 := by
      have hC1 := h1.2.2
      have hCM1 := hM1.2.2
      have hDiff : 2 * (omegaC2 - 1) * c1 = 0 := by
        linear_combination hC1 - hCM1
      have hStep : (omegaC2 - 1) * c1 = 0 := by
        have h2 : (2 : ℂ) * ((omegaC2 - 1) * c1) = 0 := by linear_combination hDiff
        exact (mul_eq_zero.mp h2).resolve_left (by norm_num)
      exact (mul_eq_zero.mp hStep).resolve_left hW2Ne1
    have hc2 : c2 = 0 := by
      have hC1 := h1.2.2
      have hCM1 := hM1.2.2
      have hSum : 2 * (omegaC2 ^ 2 - 1) * c2 = 0 := by
        linear_combination hC1 + hCM1
      rw [hW2Sq] at hSum
      have hStep : (omegaC - 1) * c2 = 0 := by
        have h2 : (2 : ℂ) * ((omegaC - 1) * c2) = 0 := by linear_combination hSum
        exact (mul_eq_zero.mp h2).resolve_left (by norm_num)
      exact (mul_eq_zero.mp hStep).resolve_left hWNe1
    exact ⟨ha0, ha1, hb0, hb2, hc1, hc2⟩
  · intro u G s1 s2 s3 hu hr2 hc12 _hdet hs1 hs12 hs23
    dsimp only
    intro he1 he2 he3
    have ⟨hTrEq, hE2Eq, hDetEq⟩ := pfyk_graded_invariants u G
    have hr0Nonneg : 0 ≤ pfykRowNormSq G 0 := by unfold pfykRowNormSq; positivity
    have hr1Nonneg : 0 ≤ pfykRowNormSq G 1 := by unfold pfykRowNormSq; positivity
    have hc01Nonneg : 0 ≤ pfykRowCrossSq G 0 1 := by unfold pfykRowCrossSq; positivity
    have hc02Nonneg : 0 ≤ pfykRowCrossSq G 0 2 := by unfold pfykRowCrossSq; positivity
    have hE1GeR2 : pfykRowNormSq G 2 ≤ Matrix.trace ((pfykGradedYukawa u G)ᵀ * pfykGradedYukawa u G) := by
      rw [hTrEq]; nlinarith [pow_nonneg (le_of_lt hu) 2, pow_nonneg (le_of_lt hu) 4]
    have hB2GeC12 : pfykRowCrossSq G 1 2 ≤
        pfykRowCrossSq G 1 2 + pfykRowCrossSq G 0 2 * u ^ 2 + pfykRowCrossSq G 0 1 * u ^ 4 := by
      nlinarith [pow_nonneg (le_of_lt hu) 2, pow_nonneg (le_of_lt hu) 4]
    exact pfyk_sv_bounds_of_invariants u (pfykRowNormSq G 2) (pfykRowCrossSq G 1 2)
      (pfykRowCrossSq G 1 2 + pfykRowCrossSq G 0 2 * u ^ 2 + pfykRowCrossSq G 0 1 * u ^ 4)
      (Matrix.det G)
      (Matrix.trace ((pfykGradedYukawa u G)ᵀ * pfykGradedYukawa u G))
      (pfykElemSym2 ((pfykGradedYukawa u G)ᵀ * pfykGradedYukawa u G))
      (Matrix.det ((pfykGradedYukawa u G)ᵀ * pfykGradedYukawa u G))
      s1 s2 s3 hu hr2 hc12 hs1 hs12 hs23 hE1GeR2 hB2GeC12 hE2Eq hDetEq he1 he2 he3

/-! ## Section 5: Exact `{3,4,3,4}` Pell Recurrence and Unique `k = 19` Selection Bracket -/

/-- Exact `{3,4,3,4}` single-shell horosphere warp factor `lambda_R = 3 + 2 sqrt 2`. -/
noncomputable def pfykLambdaR : ℝ :=
  3 + 2 * Real.sqrt 2

/-- Reduced Planck scale in GeV (`2.4353232 * 10^18 GeV`). -/
def pfykMPlRedGev : ℝ :=
  2435323200000000000

/-- Exact Pell integer sequence `(a_n, b_n)` obeying `(3 + 2 sqrt 2)^n = a_n + b_n sqrt 2`. -/
def pfykPellPair : ℕ → ℕ × ℕ
  | 0 => (1, 0)
  | n + 1 =>
    let p := pfykPellPair n
    (3 * p.1 + 4 * p.2, 2 * p.1 + 3 * p.2)

/-- Integer rational part `a_n` of `(3 + 2 sqrt 2)^n`. -/
def pfykPellA (n : ℕ) : ℕ := (pfykPellPair n).1

/-- Integer `sqrt 2` coefficient `b_n` of `(3 + 2 sqrt 2)^n`. -/
def pfykPellB (n : ℕ) : ℕ := (pfykPellPair n).2

private theorem pfyk_pell_expansion (n : ℕ) :
    pfykLambdaR ^ n = (pfykPellA n : ℝ) + (pfykPellB n : ℝ) * Real.sqrt 2 ∧
    (pfykPellA n : ℤ) ^ 2 - 2 * (pfykPellB n : ℤ) ^ 2 = 1 := by
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := pfyk_sqrt2_sq
  induction n with
  | zero =>
    simp [pfykPellA, pfykPellB, pfykPellPair]
  | succ k ih =>
    rcases ih with ⟨hExp, hNorm⟩
    have hA : pfykPellA (k + 1) = 3 * pfykPellA k + 4 * pfykPellB k := rfl
    have hB : pfykPellB (k + 1) = 2 * pfykPellA k + 3 * pfykPellB k := rfl
    constructor
    · rw [pow_succ, hExp, hA, hB]
      unfold pfykLambdaR
      push_cast
      linear_combination 2 * (pfykPellB k : ℝ) * hSq2
    · rw [hA, hB]
      push_cast
      linear_combination hNorm

private theorem pfyk_sqrt2_tight :
    (1414213562 / 1000000000 : ℝ) < Real.sqrt 2 ∧
    Real.sqrt 2 < 1414213563 / 1000000000 := by
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := pfyk_sqrt2_sq
  have hPos : 0 < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
  constructor
  · have h1 : (1414213562 / 1000000000 : ℝ) ^ 2 < Real.sqrt 2 ^ 2 := by rw [hSq2]; norm_num
    nlinarith
  · have h2 : Real.sqrt 2 ^ 2 < (1414213563 / 1000000000 : ℝ) ^ 2 := by rw [hSq2]; norm_num
    nlinarith

/-- Headline Theorem 5 (Exact `{3,4,3,4}` Pell Recurrence and Unique `k = 19` Selection Bracket):
Scope: Proves the exact algebraic Pell arithmetic for `lambda_R = 3 + 2 sqrt 2` and proves that
`k = 19` is the unique discrete cusp shell landing inside the viable TeV electroweak window:
1. Exact Pell expansion and unit norm for all `n : N`:
   `lambda_R^n = a_n + b_n sqrt 2` and `a_n^2 - 2 b_n^2 = 1`.
2. Exact 64-bit integer Pell coefficients at `k = 19` and `k = 20`:
   `a_19 = 175568277047523`, `b_19 = 124145519261542`,
   `a_20 = 1023286908188737`, `b_20 = 723573111879672`.
3. Sharp numerical brackets for `lambda_R^18`, `lambda_R^19`, and `lambda_R^20`:
   `602455 * 10^8 < lambda_R^18 < 602456 * 10^8`,
   `3511365 * 10^8 < lambda_R^19 < 3511367 * 10^8`, and
   `2046573 * 10^9 < lambda_R^20 < 2046575 * 10^9`.
4. Exact phenomenological cutoff brackets:
   `lambda_R^19 < M_Pl / 4000 < lambda_R^20` and `lambda_R^19 < M_Pl / 3000 < lambda_R^20`.
5. Exact unique-shell bi-implication: for all `k : N`,
   `(3000 < M_Pl / lambda_R^k /\ M_Pl / lambda_R^k < 15000) <-> k = 19`.
Does not prove: Zero-free-parameter derivation of `k = 19` from bare `{3,4,3,4}` geometry without
a bulk Goldberger-Wise scalar or discrete flux branch choice. -/
theorem thm_pfyk_pell_lambda_r_k19_unique_bracket :
    (∀ n : ℕ,
      pfykLambdaR ^ n = (pfykPellA n : ℝ) + (pfykPellB n : ℝ) * Real.sqrt 2 ∧
      (pfykPellA n : ℤ) ^ 2 - 2 * (pfykPellB n : ℤ) ^ 2 = 1) ∧
    (pfykPellA 19 = 175568277047523 ∧ pfykPellB 19 = 124145519261542 ∧
      pfykPellA 20 = 1023286908188737 ∧ pfykPellB 20 = 723573111879672) ∧
    ((602455 * 10 ^ 8 : ℝ) < pfykLambdaR ^ 18 ∧ pfykLambdaR ^ 18 < 602456 * 10 ^ 8 ∧
      (3511365 * 10 ^ 8 : ℝ) < pfykLambdaR ^ 19 ∧ pfykLambdaR ^ 19 < 3511367 * 10 ^ 8 ∧
      (2046573 * 10 ^ 9 : ℝ) < pfykLambdaR ^ 20 ∧ pfykLambdaR ^ 20 < 2046575 * 10 ^ 9) ∧
    (pfykLambdaR ^ 19 < pfykMPlRedGev / 4000 ∧ pfykMPlRedGev / 4000 < pfykLambdaR ^ 20 ∧
      pfykLambdaR ^ 19 < pfykMPlRedGev / 3000 ∧ pfykMPlRedGev / 3000 < pfykLambdaR ^ 20) ∧
    (∀ k : ℕ,
      (3000 < pfykMPlRedGev / pfykLambdaR ^ k ∧ pfykMPlRedGev / pfykLambdaR ^ k < 15000) ↔
        k = 19) := by
  have ⟨hSqLo, hSqHi⟩ := pfyk_sqrt2_tight
  have hA18 : pfykPellA 18 = 30122754096401 := by decide
  have hB18 : pfykPellB 18 = 21300003689580 := by decide
  have hA19 : pfykPellA 19 = 175568277047523 := by decide
  have hB19 : pfykPellB 19 = 124145519261542 := by decide
  have hA20 : pfykPellA 20 = 1023286908188737 := by decide
  have hB20 : pfykPellB 20 = 723573111879672 := by decide
  have hExp18 := (pfyk_pell_expansion 18).1
  have hExp19 := (pfyk_pell_expansion 19).1
  have hExp20 := (pfyk_pell_expansion 20).1
  have h18Lo : (602455 * 10 ^ 8 : ℝ) < pfykLambdaR ^ 18 := by
    rw [hExp18, hA18, hB18]; push_cast; linarith
  have h18Hi : pfykLambdaR ^ 18 < 602456 * 10 ^ 8 := by
    rw [hExp18, hA18, hB18]; push_cast; linarith
  have h19Lo : (3511365 * 10 ^ 8 : ℝ) < pfykLambdaR ^ 19 := by
    rw [hExp19, hA19, hB19]; push_cast; linarith
  have h19Hi : pfykLambdaR ^ 19 < 3511367 * 10 ^ 8 := by
    rw [hExp19, hA19, hB19]; push_cast; linarith
  have h20Lo : (2046573 * 10 ^ 9 : ℝ) < pfykLambdaR ^ 20 := by
    rw [hExp20, hA20, hB20]; push_cast; linarith
  have h20Hi : pfykLambdaR ^ 20 < 2046575 * 10 ^ 9 := by
    rw [hExp20, hA20, hB20]; push_cast; linarith
  have hLamGt1 : 1 < pfykLambdaR := by
    unfold pfykLambdaR; linarith
  have hLamPos : 0 < pfykLambdaR := by linarith
  refine ⟨pfyk_pell_expansion, ⟨hA19, hB19, hA20, hB20⟩,
    ⟨h18Lo, h18Hi, h19Lo, h19Hi, h20Lo, h20Hi⟩, ?_, ?_⟩
  · unfold pfykMPlRedGev
    refine ⟨by linarith, by linarith, by linarith, by linarith⟩
  · intro k
    have hPowMono : ∀ m n : ℕ, m ≤ n → pfykLambdaR ^ m ≤ pfykLambdaR ^ n := by
      intro m n hmn
      exact pow_le_pow_right₀ (le_of_lt hLamGt1) hmn
    constructor
    · intro ⟨hLo, hHi⟩
      have hPowPos : 0 < pfykLambdaR ^ k := pow_pos hLamPos k
      have hUpper : pfykLambdaR ^ k < pfykMPlRedGev / 3000 := by
        rw [lt_div_iff₀ (by norm_num : (0 : ℝ) < 3000)]
        rw [lt_div_iff₀ hPowPos] at hLo
        linarith
      have hLower : pfykMPlRedGev / 15000 < pfykLambdaR ^ k := by
        rw [div_lt_iff₀ (by norm_num : (0 : ℝ) < 15000)]
        rw [div_lt_iff₀ hPowPos] at hHi
        linarith
      have hNotLe18 : ¬ k ≤ 18 := by
        intro hle
        have h1 : pfykLambdaR ^ k ≤ pfykLambdaR ^ 18 := hPowMono k 18 hle
        unfold pfykMPlRedGev at hLower
        linarith
      have hNotGe20 : ¬ 20 ≤ k := by
        intro hge
        have h1 : pfykLambdaR ^ 20 ≤ pfykLambdaR ^ k := hPowMono 20 k hge
        unfold pfykMPlRedGev at hUpper
        linarith
      omega
    · intro hk
      rw [hk]
      have h19Pos : 0 < pfykLambdaR ^ 19 := pow_pos hLamPos 19
      constructor
      · rw [lt_div_iff₀ h19Pos]
        unfold pfykMPlRedGev
        linarith
      · rw [div_lt_iff₀ h19Pos]
        unfold pfykMPlRedGev
        linarith

end ParameterFreeYukawaAndK19Bounds
end Vibe

end
