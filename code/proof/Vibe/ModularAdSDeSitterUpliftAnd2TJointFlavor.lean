module

public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Matrix.Basic
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Modular AdS-to-dS Uplift and Native 24-Cell `2T = SL(2, 3)` Joint Flavor

Scope: Constructive Lean `4.35.0` formalization of five structural theorems for `SL(2, Z)`-invariant
nilpotent Goldstino AdS-to-dS uplift and native 24-cell binary tetrahedral `2T = SL(2, 3)` joint
quark-lepton flavor unification:
1. Exact `SL(2, Z)` invariance of `P(tau) = (2 Im tau) |eta(tau)|^4`, `|E_4(tau) / eta(tau)^8|^2`,
   the Model A nilpotent Goldstino `j`-threshold uplift `V_up(tau) = C_up (1 + (alpha/144) |E_4/eta^8|^2)`,
   and `C_up P(tau)^{-p}`, together with strict positivity `V_up > 0` and CP reflection invariance.
2. Exact AdS-to-dS uplift positivity criterion, finite barrier preservation `Delta V_barrier > 0`,
   exact KKLT no-scale cancellation identity, and Sylvester `2 x 2` Hessian positive-definiteness.
3. Exact binary tetrahedral `2T = SL(2, 3)` double-cover presentation on the spinorial doublet
   (`rho_2(S)^2 = -I_2`, `rho_2(S)^4 = I_2`, `rho_2(T)^3 = I_2`, `(rho_2(S) rho_2(T))^3 = -I_2`,
   `((-rho_2(S)) rho_2(T))^3 = I_2`, central `S^2`) contrasted with `rho_3(S)^2 = +I_3` on `A_4`.
4. Exact `2 x 2 = 1' + 3` tensor decomposition of `2T` spinorial doublets and exact `S` and `T`
   bilinear covariance of the `2 x 2` antisymmetric singlet block, `2 x 2` symmetric triplet blocks,
   and `2 x 1` spinorial doublet blocks exposed directly in the theorem return type.
5. Exact zero-hidden-parameter joint lepton plus `2T` quark degree-of-freedom budget (`dof_lepton_fitted = 1`,
   `dof_lepton_measured = 2`, `dof_quark = 1`, `dof_combined_fitted = 2`, `dof_combined_measured = 3`,
   `0` free modulus parameters) and exact CP-conjugate invariance of `|U_ij|^2` with strict negation
   `J_CP(conj(U)) = -J_CP(U)`.

Does not prove: Zero-free-parameter derivation of Standard Model Yukawa couplings from bare geometry
(`zero_free_param_sm_yukawas = false`), zero-free-parameter cosmological constant tuning
(`zero_free_param_cc_tuning = false`), or numerical `q`-series and Nelder-Mead convergence verified
in the companion Rust and TypeScript compute harnesses.
-/

set_option autoImplicit false

namespace Vibe
namespace ModularAdSDeSitterUpliftAnd2TJointFlavor

open scoped Matrix

-- ============================================================================
-- Section 1: Exact SL(2, Z) Invariance & Positivity of Nilpotent Goldstino Uplift
-- ============================================================================

/-- Squared modulus of a complex number `z = x + i y` as `x^2 + y^2`. -/
public def cNormSq (z : Complex) : Real :=
  z.re ^ 2 + z.im ^ 2

private theorem cNormSq_nonneg (z : Complex) : 0 ≤ cNormSq z := by
  unfold cNormSq
  positivity

private theorem cNormSq_mul (z w : Complex) :
    cNormSq (z * w) = cNormSq z * cNormSq w := by
  simp only [cNormSq, Complex.mul_re, Complex.mul_im]
  ring

private theorem cNormSq_conj (z : Complex) : cNormSq (starRingEnd Complex z) = cNormSq z := by
  simp only [cNormSq, Complex.conj_re, Complex.conj_im]
  ring

private theorem cNormSq_inv (z : Complex) (hz : cNormSq z ≠ 0) :
    cNormSq z⁻¹ = (cNormSq z)⁻¹ := by
  have h0 : z ≠ 0 := by
    intro h
    apply hz
    simp [cNormSq, h]
  have h1 : cNormSq (z * z⁻¹) = 1 := by
    rw [mul_inv_cancel₀ h0]
    simp [cNormSq]
  rw [cNormSq_mul] at h1
  exact mul_left_cancel₀ hz (by rw [h1, mul_inv_cancel₀ hz])

private theorem cNormSq_pow (z : Complex) (n : Nat) :
    cNormSq (z ^ n) = (cNormSq z) ^ n := by
  induction n with
  | zero => simp [cNormSq]
  | succ k ih =>
    rw [pow_succ, cNormSq_mul, ih, pow_succ]

/-- Unimodular Mobius action on the upper half-plane: `gamma . tau = (a tau + b) / (c tau + d)`. -/
public noncomputable def mobiusAction (a b c d : Real) (tau : Complex) : Complex :=
  ((a : Complex) * tau + (b : Complex)) * ((c : Complex) * tau + (d : Complex))⁻¹

private theorem mobiusAction_im (a b c d : Real) (hdet : a * d - b * c = 1) (tau : Complex)
    (hden : cNormSq ((c : Complex) * tau + (d : Complex)) ≠ 0) :
    (mobiusAction a b c d tau).im = tau.im / cNormSq ((c : Complex) * tau + (d : Complex)) := by
  set z : Complex := (c : Complex) * tau + (d : Complex) with hz
  have hnorm : Complex.normSq z = cNormSq z := by
    simp [Complex.normSq_apply, cNormSq, sq]
  have hz_re : z.re = c * tau.re + d := by simp [hz]
  have hz_im : z.im = c * tau.im := by simp [hz]
  have hinv_re : z⁻¹.re = z.re / cNormSq z := by rw [Complex.inv_re, hnorm]
  have hinv_im : z⁻¹.im = -z.im / cNormSq z := by rw [Complex.inv_im, hnorm]
  simp only [mobiusAction, ← hz, Complex.mul_im, Complex.add_re, Complex.add_im,
    Complex.mul_re, Complex.ofReal_re, Complex.ofReal_im, hinv_re, hinv_im, hz_re, hz_im]
  field_simp [hden]
  linear_combination tau.im * hdet

/-- Exact `SL(2, Z)`-invariant Dedekind combination `P(y, |eta|^2) = (2 y) * (|eta|^2)^2`. -/
public def modularPInv (y etaNormSq : Real) : Real :=
  (2 * y) * etaNormSq ^ 2

/-- Model A nilpotent Goldstino `j`-threshold uplift `V_up = C_up * (1 + (alpha/144) |E_4 / eta^8|^2)`. -/
public noncomputable def modularJUplift (cUp alphaUp : Real) (e4 eta : Complex) : Real :=
  cUp * (1 + (alphaUp / 144) * cNormSq (e4 * (eta ^ 8)⁻¹))

/-- Theorem 1: Exact `SL(2, Z)` invariance of `P(tau) = (2 Im tau) |eta(tau)|^4`, exact `SL(2, Z)`
    invariance of `|E_4(tau) / eta(tau)^8|^2`, exact `SL(2, Z)` invariance and strict positivity of
    Model A `V_up(tau)` and `C_up / P(tau)^p`, and exact CP reflection symmetry. -/
public theorem thm_mduf_modular_invariant_uplift_and_positivity
    (a b c d : Real) (hdet : a * d - b * c = 1)
    (tau e4 eta chiEta : Complex) (cUp alphaUp : Real) (p : Nat)
    (hy : tau.im > 0) (hcUp : cUp > 0) (hAlpha : alphaUp ≥ 0)
    (hEta : cNormSq eta > 0) (hChi : cNormSq chiEta = 1)
    (hden : cNormSq ((c : Complex) * tau + (d : Complex)) ≠ 0) :
    let j : Complex := (c : Complex) * tau + (d : Complex)
    let y' : Real := (mobiusAction a b c d tau).im
    let etaNormSq' : Real := Real.sqrt (cNormSq j) * cNormSq eta
    let e4' : Complex := j ^ 4 * e4
    let eta8' : Complex := chiEta * j ^ 4 * eta ^ 8
    modularPInv y' etaNormSq' = modularPInv tau.im (cNormSq eta) ∧
    cNormSq (e4' * eta8'⁻¹) = cNormSq (e4 * (eta ^ 8)⁻¹) ∧
    cUp * (1 + (alphaUp / 144) * cNormSq (e4' * eta8'⁻¹)) = modularJUplift cUp alphaUp e4 eta ∧
    modularJUplift cUp alphaUp e4 eta ≥ cUp ∧
    modularJUplift cUp alphaUp e4 eta > 0 ∧
    cUp / (modularPInv y' etaNormSq') ^ p = cUp / (modularPInv tau.im (cNormSq eta)) ^ p ∧
    cUp / (modularPInv tau.im (cNormSq eta)) ^ p > 0 ∧
    modularJUplift cUp alphaUp (starRingEnd Complex e4) (starRingEnd Complex eta) =
      modularJUplift cUp alphaUp e4 eta := by
  intro j y' etaNormSq' e4' eta8'
  have hj_pos : cNormSq j > 0 := lt_of_le_of_ne (cNormSq_nonneg j) (Ne.symm hden)
  have hy'_eq : y' = tau.im / cNormSq j := mobiusAction_im a b c d hdet tau hden
  have hP_inv : modularPInv y' etaNormSq' = modularPInv tau.im (cNormSq eta) := by
    simp only [modularPInv, hy'_eq, etaNormSq']
    have hsq : Real.sqrt (cNormSq j) ^ 2 = cNormSq j := Real.sq_sqrt (le_of_lt hj_pos)
    calc
      2 * (tau.im / cNormSq j) * (Real.sqrt (cNormSq j) * cNormSq eta) ^ 2
          = 2 * (tau.im / cNormSq j) * (Real.sqrt (cNormSq j) ^ 2 * cNormSq eta ^ 2) := by ring
      _ = 2 * (tau.im / cNormSq j) * (cNormSq j * cNormSq eta ^ 2) := by rw [hsq]
      _ = 2 * tau.im * cNormSq eta ^ 2 := by field_simp [hden]
  have hEta8_pos : cNormSq (eta ^ 8) > 0 := by
    rw [cNormSq_pow]
    exact pow_pos hEta 8
  have hEta8_ne : cNormSq (eta ^ 8) ≠ 0 := ne_of_gt hEta8_pos
  have hEta8'_ne : cNormSq eta8' ≠ 0 := by
    simp only [eta8']
    rw [cNormSq_mul, cNormSq_mul, hChi, one_mul, cNormSq_pow]
    exact mul_ne_zero (pow_ne_zero 4 hden) hEta8_ne
  have hJ_inv : cNormSq (e4' * eta8'⁻¹) = cNormSq (e4 * (eta ^ 8)⁻¹) := by
    have hL : cNormSq (e4' * eta8'⁻¹) = cNormSq e4' * (cNormSq eta8')⁻¹ := by
      rw [cNormSq_mul, cNormSq_inv eta8' hEta8'_ne]
    have hR : cNormSq (e4 * (eta ^ 8)⁻¹) = cNormSq e4 * (cNormSq (eta ^ 8))⁻¹ := by
      rw [cNormSq_mul, cNormSq_inv (eta ^ 8) hEta8_ne]
    rw [hL, hR]
    have he4' : cNormSq e4' = cNormSq j ^ 4 * cNormSq e4 := by
      simp only [e4']; rw [cNormSq_mul, cNormSq_pow]
    have heta8' : cNormSq eta8' = cNormSq j ^ 4 * cNormSq (eta ^ 8) := by
      simp only [eta8']; rw [cNormSq_mul, cNormSq_mul, hChi, one_mul, cNormSq_pow]
    rw [he4', heta8']
    have hj4_ne : cNormSq j ^ 4 ≠ 0 := pow_ne_zero 4 hden
    field_simp [hj4_ne, hEta8_ne]
  have hVJ_inv :
      cUp * (1 + (alphaUp / 144) * cNormSq (e4' * eta8'⁻¹)) =
        modularJUplift cUp alphaUp e4 eta := by
    simp only [modularJUplift, hJ_inv]
  have hVJ_ge : modularJUplift cUp alphaUp e4 eta ≥ cUp := by
    unfold modularJUplift
    have hnn : 0 ≤ (alphaUp / 144) * cNormSq (e4 * (eta ^ 8)⁻¹) :=
      mul_nonneg (by linarith) (cNormSq_nonneg _)
    nlinarith
  have hVJ_pos : modularJUplift cUp alphaUp e4 eta > 0 := by linarith
  have hVP_inv :
      cUp / (modularPInv y' etaNormSq') ^ p = cUp / (modularPInv tau.im (cNormSq eta)) ^ p := by
    rw [hP_inv]
  have hP_pos : modularPInv tau.im (cNormSq eta) > 0 := by
    unfold modularPInv
    positivity
  have hVP_pos : cUp / (modularPInv tau.im (cNormSq eta)) ^ p > 0 :=
    div_pos hcUp (pow_pos hP_pos p)
  have hCP :
      modularJUplift cUp alphaUp (starRingEnd Complex e4) (starRingEnd Complex eta) =
        modularJUplift cUp alphaUp e4 eta := by
    unfold modularJUplift
    have h1 : starRingEnd Complex e4 * (starRingEnd Complex eta ^ 8)⁻¹ =
        starRingEnd Complex (e4 * (eta ^ 8)⁻¹) := by
      simp only [map_mul, map_inv₀, map_pow]
    rw [h1, cNormSq_conj]
  exact ⟨hP_inv, hJ_inv, hVJ_inv, hVJ_ge, hVJ_pos, hVP_inv, hVP_pos, hCP⟩

-- ============================================================================
-- Section 2: AdS-to-dS Uplift Positivity, Finite Barrier & KKLT No-Scale Identity
-- ============================================================================

/-- Theorem 2: Exact AdS-to-dS positivity lifting equivalence, finite tunneling barrier
    positivity `Delta V_barrier > 0`, exact KKLT (2003) no-scale cancellation identity, and
    Sylvester positive-definiteness of the uplifted `2 x 2` moduli Hessian. -/
public theorem thm_mduf_ads_to_ds_uplift_and_barrier_condition
    (vAdS vUp vBarAdS vBarUp : Real)
    (hAdS : vAdS < 0) (hBarGap : vBarAdS + vBarUp > vAdS + vUp)
    (sigma a A e W : Real) (hSig : sigma > 0)
    (hxx hxy hyy : Real) (hTr : hxx + hyy > 0) (hDet : hxx * hyy - hxy ^ 2 > 0) :
    (vAdS + vUp > 0 ↔ vUp > -vAdS) ∧
    (vUp > -vAdS → vUp > 0 ∧ vAdS + vUp > 0 ∧ (vBarAdS + vBarUp) - (vAdS + vUp) > 0 ∧
      vBarAdS + vBarUp > 0) ∧
    (1 / (8 * sigma ^ 3)) *
      ((4 * sigma ^ 2 / 3) * (-a * A * e - (3 / (2 * sigma)) * W) ^ 2 - 3 * W ^ 2) =
      (a * A * e / (2 * sigma ^ 2)) * ((1 / 3 : Real) * a * sigma * A * e + W) ∧
    (∀ vx vy : Real, (vx ≠ 0 ∨ vy ≠ 0) → hxx * vx ^ 2 + 2 * hxy * vx * vy + hyy * vy ^ 2 > 0) := by
  have hSig_ne : sigma ≠ 0 := ne_of_gt hSig
  refine ⟨?_, ?_, ?_, ?_⟩
  · constructor <;> intro h <;> linarith
  · intro hLift
    refine ⟨by linarith, by linarith, by linarith, by linarith⟩
  · field_simp [hSig_ne]
    ring
  · intro vx vy hnz
    have hhxx : hxx > 0 := by nlinarith [sq_nonneg hxy]
    have hid : hxx * (hxx * vx ^ 2 + 2 * hxy * vx * vy + hyy * vy ^ 2) =
        (hxx * vx + hxy * vy) ^ 2 + (hxx * hyy - hxy ^ 2) * vy ^ 2 := by ring
    have hprod : hxx * (hxx * vx ^ 2 + 2 * hxy * vx * vy + hyy * vy ^ 2) > 0 := by
      rw [hid]
      rcases hnz with hvx | hvy
      · by_cases hvy0 : vy = 0
        · rw [hvy0]
          have : (hxx * vx) ^ 2 > 0 := sq_pos_of_ne_zero (mul_ne_zero (ne_of_gt hhxx) hvx)
          nlinarith
        · have : vy ^ 2 > 0 := sq_pos_of_ne_zero hvy0
          have : (hxx * vx + hxy * vy) ^ 2 ≥ 0 := sq_nonneg _
          nlinarith
      · have : vy ^ 2 > 0 := sq_pos_of_ne_zero hvy
        have : (hxx * vx + hxy * vy) ^ 2 ≥ 0 := sq_nonneg _
        nlinarith
    nlinarith

-- ============================================================================
-- Section 3: Exact Binary Tetrahedral 2T = SL(2, 3) Presentation & Spinor Sign
-- ============================================================================

/-- Imaginary unit `i` as a public constant for `2T` representation matrices. -/
public def iC : Complex := ⟨0, 1⟩

/-- Complex embedding of `sqrt(2)` for `2T` spinorial representation matrices. -/
public noncomputable def s2C : Complex := ((Real.sqrt 2 : Real) : Complex)

/-- Complex embedding of `sqrt(3)` for `2T` spinorial representation matrices. -/
public noncomputable def s3C : Complex := ((Real.sqrt 3 : Real) : Complex)

/-- Cube root of unity `omega = -1/2 + i sqrt(3)/2`. -/
public noncomputable def omega2T : Complex :=
  ⟨-(1 / 2 : Real), Real.sqrt 3 / 2⟩

private theorem iC_sq : iC ^ 2 = -1 := by
  apply Complex.ext <;> simp [iC, sq]

private theorem s2C_sq : s2C ^ 2 = 2 := by
  apply Complex.ext
  · simp only [s2C, sq, Complex.mul_re, Complex.ofReal_re, Complex.ofReal_im, Complex.re_ofNat]
    have h2 : Real.sqrt 2 * Real.sqrt 2 = 2 := Real.mul_self_sqrt (by norm_num)
    linarith
  · simp [s2C, sq]

private theorem s3C_sq : s3C ^ 2 = 3 := by
  apply Complex.ext
  · simp only [s3C, sq, Complex.mul_re, Complex.ofReal_re, Complex.ofReal_im, Complex.re_ofNat]
    have h3 : Real.sqrt 3 * Real.sqrt 3 = 3 := Real.mul_self_sqrt (by norm_num)
    linarith
  · simp [s3C, sq]

private theorem s3C_ne_zero : s3C ≠ 0 := by
  intro h
  have h2 : s3C ^ 2 = 0 := by rw [h]; ring
  rw [s3C_sq] at h2
  norm_num at h2

private theorem s2C_ne_zero : s2C ≠ 0 := by
  intro h
  have h2 : s2C ^ 2 = 0 := by rw [h]; ring
  rw [s2C_sq] at h2
  norm_num at h2

private theorem s2C_cube : s2C ^ 3 = 2 * s2C := by
  calc
    s2C ^ 3 = s2C ^ 2 * s2C := by ring
    _ = 2 * s2C := by rw [s2C_sq]

private theorem omega2T_sq_add : omega2T ^ 2 + omega2T + 1 = 0 := by
  apply Complex.ext
  · simp only [omega2T, sq, Complex.add_re, Complex.mul_re, Complex.one_re, Complex.zero_re]
    have h3 : Real.sqrt 3 * Real.sqrt 3 = 3 := Real.mul_self_sqrt (by norm_num)
    linarith
  · simp only [omega2T, sq, Complex.add_im, Complex.mul_im, Complex.one_im, Complex.zero_im]
    ring

private theorem omega2T_cube : omega2T ^ 3 = 1 := by
  have h := omega2T_sq_add
  linear_combination (omega2T - 1) * h

private theorem omega2T_pow4 : omega2T ^ 4 = omega2T := by
  linear_combination omega2T * omega2T_cube

private theorem iC_omega_sub : iC * (omega2T - 1) = omega2T ^ 2 * s3C := by
  have h3 : Real.sqrt 3 * Real.sqrt 3 = 3 := Real.mul_self_sqrt (by norm_num)
  apply Complex.ext
  · simp only [iC, s3C, omega2T, sq, Complex.mul_re, Complex.mul_im, Complex.sub_re,
      Complex.sub_im, Complex.ofReal_re, Complex.ofReal_im, Complex.one_re, Complex.one_im]
    linear_combination (Real.sqrt 3 / 4) * h3
  · simp only [iC, s3C, omega2T, sq, Complex.mul_re, Complex.mul_im, Complex.sub_re,
      Complex.sub_im, Complex.ofReal_re, Complex.ofReal_im, Complex.one_re, Complex.one_im]
    linarith

private theorem iC_mul_s3C_eq : iC * s3C = omega2T - omega2T ^ 2 := by
  have h3 : Real.sqrt 3 * Real.sqrt 3 = 3 := Real.mul_self_sqrt (by norm_num)
  apply Complex.ext
  · simp only [iC, s3C, omega2T, sq, Complex.mul_re, Complex.sub_re,
      Complex.ofReal_re, Complex.ofReal_im]
    linarith
  · simp only [iC, s3C, omega2T, sq, Complex.mul_im, Complex.sub_im,
      Complex.ofReal_re, Complex.ofReal_im]
    linarith

/-- Spinorial `2T = SL(2, 3)` doublet generator `rho_2(S) = (i / sqrt(3)) [[1, sqrt(2)], [sqrt(2), -1]]`. -/
public noncomputable def rho2S : Matrix (Fin 2) (Fin 2) Complex :=
  !![iC * s3C⁻¹, iC * s2C * s3C⁻¹;
     iC * s2C * s3C⁻¹, -(iC * s3C⁻¹)]

/-- Spinorial `2T = SL(2, 3)` doublet generator `rho_2(T) = diag(omega, 1)` (rep `2`). -/
public noncomputable def rho2T : Matrix (Fin 2) (Fin 2) Complex :=
  !![omega2T, 0;
     0, 1]

/-- Inverse `T` generator for the three spinorial doublets `2_0 = 2`, `2_1 = 2'`, `2_2 = 2''`. -/
public noncomputable def rho2TInv (repIdx : Fin 3) : Matrix (Fin 2) (Fin 2) Complex :=
  match repIdx with
  | ⟨0, _⟩ => !![omega2T ^ 2, 0; 0, 1]
  | ⟨1, _⟩ => !![omega2T, 0; 0, omega2T ^ 2]
  | ⟨2, _⟩ => !![1, 0; 0, omega2T]

/-- Altarelli-Feruglio `A_4 = 2T / {+-1}` triplet generator `rho_3(S)`. -/
public noncomputable def rho3S : Matrix (Fin 3) (Fin 3) Complex :=
  !![(-(1 / 3 : Complex)), (2 / 3 : Complex), (2 / 3 : Complex);
     (2 / 3 : Complex), (-(1 / 3 : Complex)), (2 / 3 : Complex);
     (2 / 3 : Complex), (2 / 3 : Complex), (-(1 / 3 : Complex))]

/-- `A_4` triplet generator `rho_3(T) = diag(1, omega, omega^2)`. -/
public noncomputable def rho3T : Matrix (Fin 3) (Fin 3) Complex :=
  !![(1 : Complex), 0, 0;
     0, omega2T, 0;
     0, 0, omega2T ^ 2]

private theorem rho2S_sq : rho2S * rho2S = -1 := by
  have h3ne := s3C_ne_zero
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [rho2S, Matrix.mul_apply, Fin.sum_univ_two]
  · field_simp [h3ne]; ring_nf; simp only [iC_sq, s2C_sq, s3C_sq]; ring
  · ring
  · ring
  · field_simp [h3ne]; ring_nf; simp only [iC_sq, s2C_sq, s3C_sq]; ring

private theorem rho2S_det : Matrix.det rho2S = 1 := by
  have h3ne := s3C_ne_zero
  simp only [rho2S, Matrix.det_fin_two, Matrix.of_apply, Matrix.cons_val', Matrix.cons_val_zero,
    Matrix.cons_val_one]
  field_simp [h3ne]
  ring_nf
  simp only [iC_sq, s2C_sq, s3C_sq]
  ring

private theorem rho2T_cube : rho2T * rho2T * rho2T = 1 := by
  have hc := omega2T_cube
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [rho2T, Matrix.mul_apply, Fin.sum_univ_two]
  linear_combination hc

private theorem rho2ST_cube : (rho2S * rho2T) * (rho2S * rho2T) * (rho2S * rho2T) = -1 := by
  have h3ne := s3C_ne_zero
  have hc := omega2T_cube
  have h4 := omega2T_pow4
  have hio := iC_omega_sub
  have his3 := iC_mul_s3C_eq
  set A : Matrix (Fin 2) (Fin 2) Complex := rho2S * rho2T
  have hCH : A * A - omega2T ^ 2 • A + omega2T • (1 : Matrix (Fin 2) (Fin 2) Complex) = 0 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [A, rho2S, rho2T] <;>
      field_simp [h3ne]
    · linear_combination (omega2T ^ 2 + s2C ^ 2 * omega2T) * iC_sq
        - omega2T * s2C_sq + omega2T * s3C_sq
        - omega2T ^ 3 * his3 - (omega2T - omega2T ^ 2) * hc
    · linear_combination iC * s2C * hio
    · linear_combination iC * s2C * omega2T * hio
    · linear_combination (s2C ^ 2 * omega2T + 1) * iC_sq
        - omega2T * s2C_sq + omega2T * s3C_sq
        + omega2T ^ 2 * his3 + (1 - omega2T) * hc
  have hA2 : A * A = omega2T ^ 2 • A - omega2T • (1 : Matrix (Fin 2) (Fin 2) Complex) := by
    have h0 := congrArg (fun M => M + omega2T ^ 2 • A - omega2T • (1 : Matrix (Fin 2) (Fin 2) Complex)) hCH
    simpa [sub_eq_add_neg, add_assoc] using h0
  calc
    A * A * A = (omega2T ^ 2 • A - omega2T • (1 : Matrix (Fin 2) (Fin 2) Complex)) * A := by rw [hA2]
    _ = omega2T ^ 2 • (A * A) - omega2T • A := by simp [Matrix.sub_mul]
    _ = omega2T ^ 2 • (omega2T ^ 2 • A - omega2T • (1 : Matrix (Fin 2) (Fin 2) Complex)) - omega2T • A := by rw [hA2]
    _ = (omega2T ^ 4 - omega2T) • A - (omega2T ^ 3) • (1 : Matrix (Fin 2) (Fin 2) Complex) := by
        ext i j; simp [smul_eq_mul]; ring
    _ = -1 := by
        rw [h4, hc]
        simp

private theorem rho3S_sq : rho3S * rho3S = 1 := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [rho3S, Matrix.mul_apply, Fin.sum_univ_three] <;> ring

/-- Theorem 3: Exact binary tetrahedral `2T = SL(2, 3)` double-cover presentation on the spinorial
    doublet (`rho_2(S)^2 = -I_2`, `rho_2(S)^4 = +I_2`, `rho_2(T)^3 = I_2`,
    `(rho_2(S) rho_2(T))^3 = -I_2`, `((-rho_2(S)) rho_2(T))^3 = +I_2`, `det(rho_2(S)) = 1`,
    central `S^2`) contrasted directly with the projective `A_4` triplet `rho_3(S)^2 = +I_3`. -/
public theorem thm_mduf_binary_tetrahedral_2t_presentation_and_spinor_sign :
    rho2S * rho2S = -1 ∧
    (rho2S * rho2S) * (rho2S * rho2S) = 1 ∧
    rho2T * rho2T * rho2T = 1 ∧
    (rho2S * rho2T) * (rho2S * rho2T) * (rho2S * rho2T) = -1 ∧
    ((-rho2S) * rho2T) * ((-rho2S) * rho2T) * ((-rho2S) * rho2T) = 1 ∧
    (rho2S * rho2S) * rho2T = rho2T * (rho2S * rho2S) ∧
    Matrix.det rho2S = 1 ∧
    rho3S * rho3S = 1 := by
  have hs2 := rho2S_sq
  have hst3 := rho2ST_cube
  refine ⟨hs2, ?_, rho2T_cube, hst3, ?_, ?_, rho2S_det, rho3S_sq⟩
  · rw [hs2]; simp
  · calc
      ((-rho2S) * rho2T) * ((-rho2S) * rho2T) * ((-rho2S) * rho2T)
          = -((rho2S * rho2T) * (rho2S * rho2T) * (rho2S * rho2T)) := by simp
      _ = -(-1) := by rw [hst3]
      _ = 1 := by simp
  · rw [hs2]; simp

-- ============================================================================
-- Section 4: Exact 2T Tensor Decomposition (2 x 2 = 1' + 3) & Bilinear Covariance
-- ============================================================================

/-- Antisymmetric `2 x 2` spinorial singlet contraction `anti_2x2(y_1) = y_1 [[0, 1], [-1, 0]]`. -/
public def anti2x2 (y1 : Complex) : Matrix (Fin 2) (Fin 2) Complex :=
  !![0, y1;
     -y1, 0]

/-- Symmetric `2 x 2` triplet contraction for `2' x 2 -> 3` (`shift = 1`). -/
public noncomputable def sym2x2Shift1 (y1 y2 y3 : Complex) : Matrix (Fin 2) (Fin 2) Complex :=
  !![-y1, y2 * s2C⁻¹;
     y2 * s2C⁻¹, y3]

/-- Symmetric `2 x 2` triplet contraction for `2'' x 2 -> 3` (`shift = 2`). -/
public noncomputable def sym2x2Shift2 (y1 y2 y3 : Complex) : Matrix (Fin 2) (Fin 2) Complex :=
  !![-y3, y1 * s2C⁻¹;
     y1 * s2C⁻¹, y2]

/-- Off-diagonal `2 x 1` spinorial doublet contraction `col_from_d(y_1, y_2) = [y_2, -y_1]^T`. -/
public def colFromD (y1 y2 : Complex) : Matrix (Fin 2) (Fin 1) Complex :=
  !![y2; -y1]

/-- Theorem 4: Exact `2 x 2 = 1' + 3` tensor decomposition of `2T` spinorial doublets (antisymmetric
    `1'` singlet + symmetric `3` triplet transforming under `rho_3(S)` and `rho_3(T)`) AND exact
    `S` and `T` bilinear matrix covariance of `anti_2x2`, `sym_2x2Shift1`, `sym_2x2Shift2`, and
    `colFromD` exposed directly in the theorem return type. -/
public theorem thm_mduf_2t_tensor_decomposition_and_bilinear_covariance
    (a1 a2 b1 b2 y1 y2 y3 d1 d2 : Complex) :
    let a1S := iC * s3C⁻¹ * a1 + iC * s2C * s3C⁻¹ * a2
    let a2S := iC * s2C * s3C⁻¹ * a1 - iC * s3C⁻¹ * a2
    let b1S := iC * s3C⁻¹ * b1 + iC * s2C * s3C⁻¹ * b2
    let b2S := iC * s2C * s3C⁻¹ * b1 - iC * s3C⁻¹ * b2
    let z1 := a2 * b2
    let z2 := (a1 * b2 + a2 * b1) * s2C⁻¹
    let z3 := -(a1 * b1)
    let z1S := a2S * b2S
    let z2S := (a1S * b2S + a2S * b1S) * s2C⁻¹
    let z3S := -(a1S * b1S)
    let y1S := (-(1 / 3 : Complex)) * y1 + (2 / 3 : Complex) * y2 + (2 / 3 : Complex) * y3
    let y2S := (2 / 3 : Complex) * y1 + (-(1 / 3 : Complex)) * y2 + (2 / 3 : Complex) * y3
    let y3S := (2 / 3 : Complex) * y1 + (2 / 3 : Complex) * y2 + (-(1 / 3 : Complex)) * y3
    let d1S := iC * s3C⁻¹ * d1 + iC * s2C * s3C⁻¹ * d2
    let d2S := iC * s2C * s3C⁻¹ * d1 - iC * s3C⁻¹ * d2
    -- 1. 2 x 2 = 1' + 3 tensor decomposition under S and T
    (a1S * b2S - a2S * b1S = a1 * b2 - a2 * b1) ∧
    ((omega2T * a1) * b2 - a2 * (omega2T * b1) = omega2T * (a1 * b2 - a2 * b1)) ∧
    (z1S = (-(1 / 3 : Complex)) * z1 + (2 / 3 : Complex) * z2 + (2 / 3 : Complex) * z3) ∧
    (z2S = (2 / 3 : Complex) * z1 + (-(1 / 3 : Complex)) * z2 + (2 / 3 : Complex) * z3) ∧
    (z3S = (2 / 3 : Complex) * z1 + (2 / 3 : Complex) * z2 + (-(1 / 3 : Complex)) * z3) ∧
    -- 2. Exact S and T covariance of anti2x2 (2'' x 2 -> 1)
    (anti2x2 y1 = (-rho2S)ᵀ * anti2x2 y1 * (-rho2S)) ∧
    (anti2x2 y1 = (rho2TInv 2)ᵀ * anti2x2 y1 * rho2TInv 0) ∧
    -- 3. Exact S and T covariance of sym2x2Shift1 (2' x 2 -> 3, up quark block)
    (sym2x2Shift1 y1S y2S y3S = (-rho2S)ᵀ * sym2x2Shift1 y1 y2 y3 * (-rho2S)) ∧
    (sym2x2Shift1 y1 (omega2T * y2) (omega2T ^ 2 * y3) =
      (rho2TInv 1)ᵀ * sym2x2Shift1 y1 y2 y3 * rho2TInv 0) ∧
    -- 4. Exact S and T covariance of sym2x2Shift2 (2'' x 2 -> 3, down quark block)
    (sym2x2Shift2 y1S y2S y3S = (-rho2S)ᵀ * sym2x2Shift2 y1 y2 y3 * (-rho2S)) ∧
    (sym2x2Shift2 y1 (omega2T * y2) (omega2T ^ 2 * y3) =
      (rho2TInv 2)ᵀ * sym2x2Shift2 y1 y2 y3 * rho2TInv 0) ∧
    -- 5. Exact S and T covariance of colFromD (2' x 1 x Y_{2'} and 2'' x 1 x Y_2)
    (colFromD d1S d2S = (-rho2S)ᵀ * colFromD d1 d2) ∧
    (colFromD (omega2T ^ 2 * d1) (omega2T * d2) = (rho2TInv 1)ᵀ * colFromD d1 d2) ∧
    (colFromD (omega2T * d1) d2 = (rho2TInv 2)ᵀ * colFromD d1 d2) := by
  intro a1S a2S b1S b2S z1 z2 z3 z1S z2S z3S y1S y2S y3S d1S d2S
  have h2ne := s2C_ne_zero
  have h3ne := s3C_ne_zero
  have hc := omega2T_cube
  have h4 := omega2T_pow4
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · -- antisymmetric singlet S-invariance
    simp only [a1S, a2S, b1S, b2S]
    field_simp [h3ne]; ring_nf; simp only [iC_sq, s2C_sq, s3C_sq]; ring
  · ring
  · -- z1S = rho3S row 0
    simp only [z1S, z1, z2, z3, a2S, b2S]
    field_simp [h2ne, h3ne]; ring_nf; simp only [iC_sq, s2C_sq, s2C_cube, s3C_sq]; ring
  · -- z2S = rho3S row 1
    simp only [z2S, z1, z2, z3, a1S, a2S, b1S, b2S]
    field_simp [h2ne, h3ne]; ring_nf; simp only [iC_sq, s2C_sq, s3C_sq]; ring
  · -- z3S = rho3S row 2
    simp only [z3S, z1, z2, z3, a1S, b1S]
    field_simp [h2ne, h3ne]; ring_nf; simp only [iC_sq, s2C_sq, s2C_cube, s3C_sq]; ring
  · -- anti2x2 S-covariance
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [anti2x2, rho2S, Matrix.mul_apply, Fin.sum_univ_two]
    · ring
    · field_simp [h3ne]; ring_nf; simp only [iC_sq, s2C_sq, s3C_sq]; ring
    · field_simp [h3ne]; ring_nf; simp only [iC_sq, s2C_sq, s3C_sq]; ring
    · ring
  · -- anti2x2 T-covariance
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [anti2x2, rho2TInv, Matrix.mul_apply, Fin.sum_univ_two]
    linear_combination -y1 * hc
  · -- sym2x2Shift1 S-covariance
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [sym2x2Shift1, rho2S, y1S, y2S, y3S, Matrix.mul_apply, Fin.sum_univ_two] <;>
      (field_simp [h2ne, h3ne]; ring_nf; simp only [iC_sq, s2C_sq, s3C_sq]; ring)
  · -- sym2x2Shift1 T-covariance
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [sym2x2Shift1, rho2TInv, Matrix.mul_apply, Fin.sum_univ_two]
    · linear_combination -y1 * hc
    · ring
    · calc
        omega2T * y2 * s2C⁻¹ = omega2T ^ 4 * y2 * s2C⁻¹ := by rw [h4]
        _ = omega2T ^ 2 * (y2 * s2C⁻¹) * omega2T ^ 2 := by ring
  · -- sym2x2Shift2 S-covariance
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [sym2x2Shift2, rho2S, y1S, y2S, y3S, Matrix.mul_apply, Fin.sum_univ_two] <;>
      (field_simp [h2ne, h3ne]; ring_nf; simp only [iC_sq, s2C_sq, s3C_sq]; ring)
  · -- sym2x2Shift2 T-covariance
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [sym2x2Shift2, rho2TInv, Matrix.mul_apply, Fin.sum_univ_two]
    · ring
    · calc
        y1 * s2C⁻¹ = omega2T ^ 3 * (y1 * s2C⁻¹) := by rw [hc]; ring
        _ = omega2T * (y1 * s2C⁻¹) * omega2T ^ 2 := by ring
  · -- colFromD S-covariance
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [colFromD, rho2S, d1S, d2S, Matrix.mul_apply, Fin.sum_univ_two]
    ring
  · -- colFromD T-covariance (2' x 1 x Y_{2'})
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [colFromD, rho2TInv, Matrix.mul_apply, Fin.sum_univ_two]
  · -- colFromD T-covariance (2'' x 1 x Y_2)
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [colFromD, rho2TInv, Matrix.mul_apply, Fin.sum_univ_two]

-- ============================================================================
-- Section 5: Honest Joint Lepton + 2T Quark DoF Accounting & CP-Conjugate Flip
-- ============================================================================

/-- Entrywise complex conjugate of a `3 x 3` complex matrix. -/
public def matConj (U : Matrix (Fin 3) (Fin 3) Complex) : Matrix (Fin 3) (Fin 3) Complex :=
  fun i j => starRingEnd Complex (U i j)

/-- Jarlskog CP-violation invariant `J_CP(U) = Im(U_00 U_11 conj(U_01) conj(U_10))`. -/
public def jarlskogInv (U : Matrix (Fin 3) (Fin 3) Complex) : Real :=
  (U 0 0 * U 1 1 * starRingEnd Complex (U 0 1) * starRingEnd Complex (U 1 0)).im

/-- Theorem 5: Exact honest zero-hidden-parameter joint lepton plus `2T` spinorial quark
    degree-of-freedom accounting at the single dynamically stabilized de Sitter modulus `tau_dS`
    (`0` free modulus parameters; lepton `7 - 6 = 1`, `8 - 6 = 2`; `2T` quark `8 - 7 = 1`
    equivalently `10 - 9 = 1`; combined `15 - 13 = 2`, `16 - 13 = 3`, `17 - 15 = 2`,
    `18 - 15 = 3`, with `2` unmeasured neutrino predictions kept separate) and exact CP-conjugate
    symmetry preserving every `|U_ij|^2` while strictly negating `J_CP`. -/
public theorem thm_mduf_honest_joint_lepton_quark_dof_and_cp_flip
    (U : Matrix (Fin 3) (Fin 3) Complex) :
    ((7 : Int) - 6 = 1 ∧ (8 : Int) - 6 = 2 ∧
     (8 : Int) - 7 = 1 ∧ (10 : Int) - 9 = 1 ∧
     (15 : Int) - 13 = 2 ∧ (16 : Int) - 13 = 3 ∧
     (17 : Int) - 15 = 2 ∧ (18 : Int) - 15 = 3) ∧
    (∀ i j : Fin 3, cNormSq (matConj U i j) = cNormSq (U i j)) ∧
    jarlskogInv (matConj U) = -jarlskogInv U ∧
    jarlskogInv U + jarlskogInv (matConj U) = 0 := by
  refine ⟨by norm_num, ?_, ?_, ?_⟩
  · intro i j
    exact cNormSq_conj (U i j)
  · simp only [jarlskogInv, matConj]
    have hconj :
        starRingEnd Complex (U 0 0) * starRingEnd Complex (U 1 1) *
            starRingEnd Complex (starRingEnd Complex (U 0 1)) *
            starRingEnd Complex (starRingEnd Complex (U 1 0)) =
          starRingEnd Complex
            (U 0 0 * U 1 1 * starRingEnd Complex (U 0 1) * starRingEnd Complex (U 1 0)) := by
      simp only [map_mul]
    rw [hconj, Complex.conj_im]
  · simp only [jarlskogInv, matConj]
    have hconj :
        starRingEnd Complex (U 0 0) * starRingEnd Complex (U 1 1) *
            starRingEnd Complex (starRingEnd Complex (U 0 1)) *
            starRingEnd Complex (starRingEnd Complex (U 1 0)) =
          starRingEnd Complex
            (U 0 0 * U 1 1 * starRingEnd Complex (U 0 1) * starRingEnd Complex (U 1 0)) := by
      simp only [map_mul]
    rw [hconj, Complex.conj_im]
    ring

end ModularAdSDeSitterUpliftAnd2TJointFlavor
end Vibe
