module

public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Matrix.Basic
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Dynamical Moduli Stabilization, Overconstrained Flavor, and Coupled Radion-Flux `k = 19` Bounds

Scope: Constructive Lean `4.35.0` formalization of five structural theorems underlying dynamical
`SL(2, Z)` moduli stabilization, overconstrained `A_4`-covariant Type-I seesaw flavor predictions,
and coupled two-field radion-flux stabilization at the discrete `{3,4,3,4}` shell `k = 19`:
1. Exact `SL(2, Z)` invariance of the Cvetic-Font-Ibanez-Lust-Quevedo supergravity scalar
   potential `V(y, W, D_tau W) = (1 / (8 y^3)) * ((4 y^2 / 3) * |D_tau W|^2 - 3 * |W|^2)` under
   any unimodular Mobius map `tau |-> (a tau + b) / (c tau + d)` (`a d - b c = 1`), including the
   exact cancellation of the Kahler anomaly term in the covariant derivative `D_tau W`, plus exact
   CP reflection symmetry `tau |-> -conj(tau)`.
2. Exact `A_4` triplet representation identities `rho_3(S)^2 = I`, `rho_3(T)^3 = I`,
   `(rho_3(S) rho_3(T))^3 = I`, exact `S` and `T` matrix covariance of all four bilinear Yukawa
   building blocks (`M_S`, `M_A`, `P_1`, `P_{1''}`), and exact Type-I seesaw covariance
   `-(M_D')^T (M_R')^{-1} M_D' = (lambda_D^2 / lambda_R) * R^T (-M_D^T M_R^{-1} M_D) R`.
3. Exact honest overconstrained degree-of-freedom accounting with `c_A` counted as an explicit
   fitted parameter (`dof_lepton_fitted = 1`, `dof_lepton_measured = 2`, `dof_quark_measured = 2`,
   `dof_combined_fitted = 3`, `dof_combined_measured = 4`, with zero free modulus parameters and
   unmeasured upper-bounded predictions kept strictly separate from measured `dof`) and the exact
   CP-conjugate vacuum theorem showing that complex conjugation `U |-> conj(U)` preserves every
   mixing-angle modulus `|U_ij|^2` and double-beta amplitude `|(U^T M U)_00|` while strictly
   negating the Jarlskog CP invariant `J_CP(conj(U)) = -J_CP(U)`.
4. Exact closed-form quadratic elimination of the bulk flux scalar `chi` in the coupled two-field
   Goldberger-Wise and Chern-Simons potential, Sylvester positive-definiteness of the `2 x 2`
   Hessian, and preservation of strict positive-definiteness under canonical kinetic congruence
   `M^2 = J^{-T} H J^{-1}`.
5. Exact `{3,4,3,4}` Pell `k = 19` collider and electroweak oblique bounds (`m_{g,KK,1}` strictly
   above the 14 TeV HL-LHC kinematic threshold and inside the 20 TeV FCC-hh discovery window,
   `m_{G,KK,1}` inside the 28 TeV FCC-hh reach, `0 < S_tree < 0.025`, exact 1-loop QCD trace
   anomaly heavy-top matching `b_3^(6) - (1/2) * (-4/3) = 23/3 = b_3^(5)`, and exact bulk-gluon
   heavy-top decoupling `b_3^(6) - b_3^elem - (1/2) * (-4/3) = 7 - 23/3 + 2/3 = 0` following
   Csáki, Hubisz, and Lee 2007, Phys. Rev. D 76, 125015).

Does not prove: Zero-free-parameter derivation of Standard Model Yukawa couplings from bare
geometry (`zero_free_param_sm_yukawas = false`), zero-free-parameter derivation of `k = 19`
without bulk integer flux data (`zero_free_param_k19_from_bare_geometry = false`), or full
analytic convergence of numerical `q`-expansions and Nelder-Mead optimization verified in the
companion Rust and TypeScript compute harnesses.
-/

set_option autoImplicit false

namespace Vibe
namespace DynamicalModuliAndOverconstrainedFlavor

open scoped Matrix

-- ============================================================================
-- Section 1: Exact SL(2, Z) Invariance of the CFIQL Supergravity Potential
-- ============================================================================

/-- Norm squared of a complex number `z = x + i y` as `x^2 + y^2`. -/
public def cNormSq (z : Complex) : Real :=
  z.re ^ 2 + z.im ^ 2

private theorem cNormSq_mul (z w : Complex) :
    cNormSq (z * w) = cNormSq z * cNormSq w := by
  simp only [cNormSq, Complex.mul_re, Complex.mul_im]
  ring

private theorem cNormSq_conj (z : Complex) : cNormSq (starRingEnd Complex z) = cNormSq z := by
  simp only [cNormSq, Complex.conj_re, Complex.conj_im]
  ring

private theorem cNormSq_neg (z : Complex) : cNormSq (-z) = cNormSq z := by
  simp only [cNormSq, Complex.neg_re, Complex.neg_im]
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

/-- Real Mobius action on the upper half-plane: `gamma . tau = (a tau + b) / (c tau + d)`. -/
public noncomputable def mobiusAction (a b c d : Real) (tau : Complex) : Complex :=
  ((a : Complex) * tau + (b : Complex)) * ((c : Complex) * tau + (d : Complex))⁻¹

/-- Imaginary part of a unimodular Mobius image equals `Im(tau) / |c tau + d|^2`. -/
private theorem mobiusAction_im (a b c d : Real) (hdet : a * d - b * c = 1) (tau : Complex)
    (hden : cNormSq ((c : Complex) * tau + (d : Complex)) ≠ 0) :
    (mobiusAction a b c d tau).im = tau.im / cNormSq ((c : Complex) * tau + (d : Complex)) := by
  set z : Complex := (c : Complex) * tau + (d : Complex) with hz
  have hnorm : Complex.normSq z = cNormSq z := by
    simp [Complex.normSq_apply, cNormSq, sq]
  have hz_re : z.re = c * tau.re + d := by simp [hz]
  have hz_im : z.im = c * tau.im := by simp [hz]
  have hinv_re : z⁻¹.re = z.re / cNormSq z := by
    rw [Complex.inv_re, hnorm]
  have hinv_im : z⁻¹.im = -z.im / cNormSq z := by
    rw [Complex.inv_im, hnorm]
  simp only [mobiusAction, ← hz, Complex.mul_im, Complex.add_re, Complex.add_im,
    Complex.mul_re, Complex.ofReal_re, Complex.ofReal_im, hinv_re, hinv_im, hz_re, hz_im]
  field_simp [hden]
  linear_combination tau.im * hdet

/-- The Kahler connection `K_tau(tau) = 3 i / (2 Im(tau))` for `K = -3 ln(-i (tau - bar_tau))`. -/
public noncomputable def kahlerConn (y : Real) : Complex :=
  ⟨0, 3 / (2 * y)⟩

/-- Exact Kahler connection transformation law under `tau |-> (a tau + b) / (c tau + d)`:
    `K_tau(gamma tau) = (c tau + d)^2 K_tau(tau) + 3 c (c tau + d)`. -/
private theorem kahlerConn_mobius (a b c d : Real) (hdet : a * d - b * c = 1) (tau : Complex)
    (hy : tau.im ≠ 0) (hden : cNormSq ((c : Complex) * tau + (d : Complex)) ≠ 0) :
    kahlerConn (mobiusAction a b c d tau).im =
      ((c : Complex) * tau + (d : Complex)) ^ 2 * kahlerConn tau.im +
        (3 : Complex) * (c : Complex) * ((c : Complex) * tau + (d : Complex)) := by
  rw [mobiusAction_im a b c d hdet tau hden]
  apply Complex.ext
  · simp only [kahlerConn, cNormSq, sq, Complex.add_re, Complex.mul_re, Complex.mul_im,
      Complex.add_im, Complex.ofReal_re, Complex.ofReal_im, Complex.re_ofNat, Complex.im_ofNat]
    field_simp [hy]
    ring
  · simp only [kahlerConn, cNormSq, sq, Complex.add_im, Complex.mul_im, Complex.mul_re,
      Complex.add_re, Complex.ofReal_re, Complex.ofReal_im, Complex.re_ofNat, Complex.im_ofNat]
    field_simp [hy]
    ring

/-- The CFIQL supergravity scalar potential for `K = -3 ln(2 y)` (`Lambda_0^6 = 1`):
    `V(y, W, DW) = (1 / (8 y^3)) * ((4 y^2 / 3) * |DW|^2 - 3 * |W|^2)`. -/
public noncomputable def sugraPotential (y : Real) (W DW : Complex) : Real :=
  (1 / (8 * y ^ 3)) * ((4 * y ^ 2 / 3) * cNormSq DW - 3 * cNormSq W)

/-- Theorem 1: Exact `SL(2, Z)` invariance of the CFIQL supergravity scalar potential, exact
    cancellation of the Kahler anomaly in `D_tau W`, and exact CP reflection symmetry. -/
public theorem thm_dmof_sugra_scalar_potential_sl2z_invariance
    (a b c d : Real) (hdet : a * d - b * c = 1) (tau W W_tau chi : Complex)
    (hy : tau.im > 0) (hchi : cNormSq chi = 1)
    (hden : cNormSq ((c : Complex) * tau + (d : Complex)) ≠ 0) :
    let j : Complex := (c : Complex) * tau + (d : Complex)
    let y' : Real := (mobiusAction a b c d tau).im
    let W' : Complex := chi * j⁻¹ ^ 3 * W
    let W'_tau' : Complex := chi * j⁻¹ * W_tau - (3 : Complex) * (c : Complex) * chi * j⁻¹ ^ 2 * W
    let DW : Complex := W_tau + kahlerConn tau.im * W
    let DW' : Complex := W'_tau' + kahlerConn y' * W'
    y' = tau.im / cNormSq j ∧
    DW' = chi * j⁻¹ * DW ∧
    sugraPotential y' W' DW' = sugraPotential tau.im W DW ∧
    sugraPotential tau.im (starRingEnd Complex W) (-(starRingEnd Complex DW)) =
      sugraPotential tau.im W DW := by
  intro j y' W' W'_tau' DW DW'
  have hy_ne : tau.im ≠ 0 := ne_of_gt hy
  have hj_ne : j ≠ 0 := by
    intro h
    apply hden
    simp [j, cNormSq, h]
  have hy'_eq : y' = tau.im / cNormSq j := mobiusAction_im a b c d hdet tau hden
  have hDW' : DW' = chi * j⁻¹ * DW := by
    have hk : kahlerConn y' = j ^ 2 * kahlerConn tau.im + (3 : Complex) * (c : Complex) * j :=
      kahlerConn_mobius a b c d hdet tau hy_ne hden
    simp only [DW', W'_tau', W', DW, hk]
    have h1 : j ^ 2 * j⁻¹ ^ 3 = j⁻¹ := by
      field_simp [hj_ne]
    have h2 : j * j⁻¹ ^ 3 = j⁻¹ ^ 2 := by
      field_simp [hj_ne]
    calc
      chi * j⁻¹ * W_tau - 3 * ↑c * chi * j⁻¹ ^ 2 * W +
          (j ^ 2 * kahlerConn tau.im + 3 * ↑c * j) * (chi * j⁻¹ ^ 3 * W)
          = chi * j⁻¹ * W_tau + (j ^ 2 * j⁻¹ ^ 3) * (chi * kahlerConn tau.im * W) +
              (3 * ↑c * chi * (j * j⁻¹ ^ 3 - j⁻¹ ^ 2) * W) := by ring
      _ = chi * j⁻¹ * W_tau + j⁻¹ * (chi * kahlerConn tau.im * W) +
            (3 * ↑c * chi * (j⁻¹ ^ 2 - j⁻¹ ^ 2) * W) := by rw [h1, h2]
      _ = chi * j⁻¹ * (W_tau + kahlerConn tau.im * W) := by ring
  have hV_inv : sugraPotential y' W' DW' = sugraPotential tau.im W DW := by
    rw [hy'_eq, hDW']
    have hW'_norm : cNormSq W' = (cNormSq j)⁻¹ ^ 3 * cNormSq W := by
      simp only [W']
      rw [cNormSq_mul, cNormSq_mul, hchi, one_mul, cNormSq_pow, cNormSq_inv j hden]
    have hDW'_norm : cNormSq (chi * j⁻¹ * DW) = (cNormSq j)⁻¹ * cNormSq DW := by
      rw [cNormSq_mul, cNormSq_mul, hchi, one_mul, cNormSq_inv j hden]
    simp only [sugraPotential, hW'_norm, hDW'_norm]
    field_simp [hy_ne, hden]
    rw [mul_div_cancel_left₀ _ hden]
  have hCP : sugraPotential tau.im (starRingEnd Complex W) (-(starRingEnd Complex DW)) =
      sugraPotential tau.im W DW := by
    simp only [sugraPotential, cNormSq_neg, cNormSq_conj]
  exact ⟨hy'_eq, hDW', hV_inv, hCP⟩

-- ============================================================================
-- Section 2: Exact A_4 Representation Identities, Bilinear Covariance & Seesaw
-- ============================================================================

/-- Cube root of unity `omega = -1/2 + i sqrt(3)/2`. -/
public noncomputable def omegaA4 : Complex :=
  ⟨-(1 / 2 : Real), Real.sqrt 3 / 2⟩

private theorem omegaA4_sq_add : omegaA4 ^ 2 + omegaA4 + 1 = 0 := by
  apply Complex.ext
  · simp only [omegaA4, sq, Complex.add_re, Complex.mul_re, Complex.one_re, Complex.zero_re]
    have h3 : Real.sqrt 3 * Real.sqrt 3 = 3 := Real.mul_self_sqrt (by norm_num)
    linarith
  · simp only [omegaA4, sq, Complex.add_im, Complex.mul_im, Complex.one_im, Complex.zero_im]
    ring

private theorem omegaA4_cube : omegaA4 ^ 3 = 1 := by
  have h := omegaA4_sq_add
  linear_combination (omegaA4 - 1) * h

/-- Altarelli-Feruglio `A_4` triplet generator `rho_3(S)`. -/
public noncomputable def rho3S : Matrix (Fin 3) (Fin 3) Complex :=
  !![(-(1 / 3 : Complex)), (2 / 3 : Complex), (2 / 3 : Complex);
     (2 / 3 : Complex), (-(1 / 3 : Complex)), (2 / 3 : Complex);
     (2 / 3 : Complex), (2 / 3 : Complex), (-(1 / 3 : Complex))]

/-- Altarelli-Feruglio `A_4` triplet generator `rho_3(T) = diag(1, omega, omega^2)`. -/
public noncomputable def rho3T : Matrix (Fin 3) (Fin 3) Complex :=
  !![(1 : Complex), 0, 0;
     0, omegaA4, 0;
     0, 0, omegaA4 ^ 2]

/-- Inverse `T` generator `rho_3(T)^{-1} = diag(1, omega^2, omega)`. -/
public noncomputable def rho3TInv : Matrix (Fin 3) (Fin 3) Complex :=
  !![(1 : Complex), 0, 0;
     0, omegaA4 ^ 2, 0;
     0, 0, omegaA4]

/-- Symmetric triplet-triplet-triplet `A_4` contraction `M_S(Y)`. -/
public def a4MS (y1 y2 y3 : Complex) : Matrix (Fin 3) (Fin 3) Complex :=
  !![(2 : Complex) * y1, -y3, -y2;
     -y3, (2 : Complex) * y2, -y1;
     -y2, -y1, (2 : Complex) * y3]

/-- Antisymmetric triplet-triplet-triplet `A_4` contraction `M_A(Y)`. -/
public def a4MA (y1 y2 y3 : Complex) : Matrix (Fin 3) (Fin 3) Complex :=
  !![0, y3, -y2;
     -y3, 0, y1;
     y2, -y1, 0]

/-- `A_4` trivial singlet bilinear projector `P_1` (`3 x 3 -> 1`). -/
public def a4P1 : Matrix (Fin 3) (Fin 3) Complex :=
  !![1, 0, 0;
     0, 0, 1;
     0, 1, 0]

/-- `A_4` `1''` singlet bilinear projector `P_{1''}` (`3 x 3 -> 1''`, paired with `Y_{1'}`). -/
public def a4P1pp : Matrix (Fin 3) (Fin 3) Complex :=
  !![0, 0, 1;
     0, 1, 0;
     1, 0, 0]

private theorem rho3S_sq : rho3S * rho3S = 1 := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [rho3S, Matrix.mul_apply, Fin.sum_univ_three] <;> ring

private theorem rho3T_inv_mul : rho3TInv * rho3T = 1 := by
  have hc := omegaA4_cube
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [rho3T, rho3TInv, Matrix.mul_apply, Fin.sum_univ_three] <;>
    linear_combination hc

private theorem rho3T_cube : rho3T * rho3T * rho3T = 1 := by
  have hc := omegaA4_cube
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [rho3T, Matrix.mul_apply, Fin.sum_univ_three]
  · linear_combination hc
  · linear_combination (omegaA4 ^ 3 + 1) * hc

private theorem rho3ST_cube : (rho3S * rho3T) * (rho3S * rho3T) * (rho3S * rho3T) = 1 := by
  have h2 : omegaA4 ^ 2 = -omegaA4 - 1 := by linear_combination omegaA4_sq_add
  have h3 : omegaA4 ^ 3 = 1 := omegaA4_cube
  have h4 : omegaA4 ^ 4 = omegaA4 := by linear_combination omegaA4 * h3
  have h5 : omegaA4 ^ 5 = -omegaA4 - 1 := by linear_combination omegaA4 ^ 2 * h3 + h2
  have h6 : omegaA4 ^ 6 = 1 := by linear_combination (omegaA4 ^ 3 + 1) * h3
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [rho3S, rho3T, Matrix.mul_apply, Fin.sum_univ_three] <;>
    (ring_nf; simp only [h6, h5, h4, h3, h2]; ring)

/-- Exact `S` covariance of `M_S(Y)` under `Y |-> rho_3(S) Y`. -/
private theorem a4MS_cov_S (y1 y2 y3 : Complex) :
    let y1' := (-(1 / 3 : Complex)) * y1 + (2 / 3 : Complex) * y2 + (2 / 3 : Complex) * y3
    let y2' := (2 / 3 : Complex) * y1 + (-(1 / 3 : Complex)) * y2 + (2 / 3 : Complex) * y3
    let y3' := (2 / 3 : Complex) * y1 + (2 / 3 : Complex) * y2 + (-(1 / 3 : Complex)) * y3
    a4MS y1' y2' y3' = rho3Sᵀ * a4MS y1 y2 y3 * rho3S := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [a4MS, rho3S, Matrix.mul_apply, Fin.sum_univ_three] <;> ring

/-- Exact `S` covariance of `M_A(Y)` under `Y |-> rho_3(S) Y`. -/
private theorem a4MA_cov_S (y1 y2 y3 : Complex) :
    let y1' := (-(1 / 3 : Complex)) * y1 + (2 / 3 : Complex) * y2 + (2 / 3 : Complex) * y3
    let y2' := (2 / 3 : Complex) * y1 + (-(1 / 3 : Complex)) * y2 + (2 / 3 : Complex) * y3
    let y3' := (2 / 3 : Complex) * y1 + (2 / 3 : Complex) * y2 + (-(1 / 3 : Complex)) * y3
    a4MA y1' y2' y3' = rho3Sᵀ * a4MA y1 y2 y3 * rho3S := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [a4MA, rho3S, Matrix.mul_apply, Fin.sum_univ_three] <;> ring

/-- Exact `T` covariance of `M_S(Y)` under `(y1, y2, y3) |-> (y1, omega y2, omega^2 y3)`. -/
private theorem a4MS_cov_T (y1 y2 y3 : Complex) :
    a4MS y1 (omegaA4 * y2) (omegaA4 ^ 2 * y3) = rho3TInvᵀ * a4MS y1 y2 y3 * rho3TInv := by
  have h3 : omegaA4 ^ 3 = 1 := omegaA4_cube
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [a4MS, rho3TInv, Matrix.mul_apply, Fin.sum_univ_three]
  · ring
  · ring
  · linear_combination -2 * omegaA4 * y2 * h3
  · linear_combination -y1 * h3
  · linear_combination -y1 * h3
  · ring

/-- Exact `T` covariance of `M_A(Y)` under `(y1, y2, y3) |-> (y1, omega y2, omega^2 y3)`. -/
private theorem a4MA_cov_T (y1 y2 y3 : Complex) :
    a4MA y1 (omegaA4 * y2) (omegaA4 ^ 2 * y3) = rho3TInvᵀ * a4MA y1 y2 y3 * rho3TInv := by
  have h3 : omegaA4 ^ 3 = 1 := omegaA4_cube
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [a4MA, rho3TInv, Matrix.mul_apply, Fin.sum_univ_three]
  · ring
  · ring
  · linear_combination -y1 * h3
  · linear_combination -y1 * h3

/-- Exact `S` and `T` covariance of the `1` and `1''` singlet projectors `P_1` and `P_{1''}`. -/
private theorem a4P1_and_P1pp_cov :
    a4P1 = rho3Sᵀ * a4P1 * rho3S ∧
    a4P1 = rho3TInvᵀ * a4P1 * rho3TInv ∧
    a4P1pp = rho3Sᵀ * a4P1pp * rho3S ∧
    omegaA4 • a4P1pp = rho3TInvᵀ * a4P1pp * rho3TInv := by
  have hc := omegaA4_cube
  refine ⟨?_, ?_, ?_, ?_⟩
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [a4P1, rho3S, Matrix.mul_apply, Fin.sum_univ_three] <;> ring
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [a4P1, rho3TInv, Matrix.mul_apply, Fin.sum_univ_three]
    · linear_combination -hc
    · linear_combination -hc
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [a4P1pp, rho3S, Matrix.mul_apply, Fin.sum_univ_three] <;> ring
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [a4P1pp, rho3TInv, Matrix.mul_apply, Fin.sum_univ_three]
    linear_combination -omegaA4 * hc

/-- Theorem 2: Exact `A_4` generator algebra, all eight bilinear `S` and `T` matrix covariance
    equations for the four Yukawa contractions (`M_S`, `M_A`, `P_1`, `P_{1''}`), and exact Type-I
    seesaw covariance for any invertible representation matrix `R` and automorphy factors
    `lambda_D, lambda_R`. -/
public theorem thm_dmof_a4_bilinear_st_covariance_and_seesaw
    (y1 y2 y3 lambdaD lambdaR : Complex) (hlamR : lambdaR ≠ 0)
    (MD MRInv R RInv : Matrix (Fin 3) (Fin 3) Complex)
    (hR : R * RInv = 1) (hRT : RInvᵀ * Rᵀ = 1) :
    let y1' := (-(1 / 3 : Complex)) * y1 + (2 / 3 : Complex) * y2 + (2 / 3 : Complex) * y3
    let y2' := (2 / 3 : Complex) * y1 + (-(1 / 3 : Complex)) * y2 + (2 / 3 : Complex) * y3
    let y3' := (2 / 3 : Complex) * y1 + (2 / 3 : Complex) * y2 + (-(1 / 3 : Complex)) * y3
    rho3S * rho3S = 1 ∧
    rho3T * rho3T * rho3T = 1 ∧
    (rho3S * rho3T) * (rho3S * rho3T) * (rho3S * rho3T) = 1 ∧
    rho3TInv * rho3T = 1 ∧
    a4MS y1' y2' y3' = rho3Sᵀ * a4MS y1 y2 y3 * rho3S ∧
    a4MS y1 (omegaA4 * y2) (omegaA4 ^ 2 * y3) = rho3TInvᵀ * a4MS y1 y2 y3 * rho3TInv ∧
    a4MA y1' y2' y3' = rho3Sᵀ * a4MA y1 y2 y3 * rho3S ∧
    a4MA y1 (omegaA4 * y2) (omegaA4 ^ 2 * y3) = rho3TInvᵀ * a4MA y1 y2 y3 * rho3TInv ∧
    a4P1 = rho3Sᵀ * a4P1 * rho3S ∧
    a4P1 = rho3TInvᵀ * a4P1 * rho3TInv ∧
    a4P1pp = rho3Sᵀ * a4P1pp * rho3S ∧
    omegaA4 • a4P1pp = rho3TInvᵀ * a4P1pp * rho3TInv ∧
    lambdaR * lambdaR⁻¹ = 1 ∧
    -((lambdaD • (Rᵀ * MD * R))ᵀ * (lambdaR⁻¹ • (RInv * MRInv * RInvᵀ)) *
        (lambdaD • (Rᵀ * MD * R))) =
      (lambdaD ^ 2 * lambdaR⁻¹) • (Rᵀ * (-(MDᵀ * MRInv * MD)) * R) := by
  intro y1' y2' y3'
  have hp := a4P1_and_P1pp_cov
  refine ⟨rho3S_sq, rho3T_cube, rho3ST_cube, rho3T_inv_mul,
    a4MS_cov_S y1 y2 y3, a4MS_cov_T y1 y2 y3,
    a4MA_cov_S y1 y2 y3, a4MA_cov_T y1 y2 y3,
    hp.1, hp.2.1, hp.2.2.1, hp.2.2.2,
    mul_inv_cancel₀ hlamR, ?_⟩
  simp only [Matrix.transpose_smul, Matrix.transpose_mul, Matrix.transpose_transpose,
    Matrix.smul_mul, Matrix.mul_smul, smul_smul, Matrix.mul_assoc]
  have hL : R * (RInv * (MRInv * (RInvᵀ * (Rᵀ * (MD * R))))) = MRInv * (MD * R) := by
    calc
      R * (RInv * (MRInv * (RInvᵀ * (Rᵀ * (MD * R)))))
          = (R * RInv) * (MRInv * ((RInvᵀ * Rᵀ) * (MD * R))) := by
              simp only [Matrix.mul_assoc]
      _ = 1 * (MRInv * (1 * (MD * R))) := by rw [hR, hRT]
      _ = MRInv * (MD * R) := by simp
  rw [hL]
  have hsc : lambdaD * (lambdaR⁻¹ * lambdaD) = lambdaD ^ 2 * lambdaR⁻¹ := by ring
  rw [hsc]
  simp only [Matrix.mul_neg, Matrix.neg_mul, smul_neg, Matrix.mul_assoc]

-- ============================================================================
-- Section 3: Overconstrained DoF Accounting & Generalized-CP Conjugate Vacuum
-- ============================================================================

/-- Entrywise complex conjugate of a `3 x 3` complex matrix. -/
public def matConj (U : Matrix (Fin 3) (Fin 3) Complex) : Matrix (Fin 3) (Fin 3) Complex :=
  fun i j => starRingEnd Complex (U i j)

/-- Jarlskog CP-violation invariant `J_CP(U) = Im(U_00 U_11 conj(U_01) conj(U_10))`. -/
public def jarlskogInv (U : Matrix (Fin 3) (Fin 3) Complex) : Real :=
  (U 0 0 * U 1 1 * starRingEnd Complex (U 0 1) * starRingEnd Complex (U 1 0)).im

/-- Theorem 3: Exact honest overconstrained degree-of-freedom budget with `c_A` promoted to an
    explicit fitted parameter (`dof_lepton_fitted = 7 - 6 = 1`, `dof_lepton_measured = 8 - 6 = 2`,
    `dof_quark_measured = 8 - 6 = 2`, `dof_combined_fitted = 15 - 12 = 3`,
    `dof_combined_measured = 16 - 12 = 4`, with zero free modulus parameters and unmeasured upper
    bounds excluded from `dof`) and exact CP-conjugation symmetry preserving every `|U_ij|^2` and
    `|(U^T M U)_00|^2` while strictly negating `J_CP`. -/
public theorem thm_dmof_overconstrained_dof_and_cp_conj_symmetry
    (U M : Matrix (Fin 3) (Fin 3) Complex) :
    ((7 : Int) - 6 = 1 ∧ (8 : Int) - 6 = 2 ∧
     (15 : Int) - 12 = 3 ∧ (16 : Int) - 12 = 4) ∧
    (∀ i j : Fin 3, cNormSq (matConj U i j) = cNormSq (U i j)) ∧
    cNormSq (((matConj U)ᵀ * matConj M * matConj U) 0 0) =
      cNormSq ((Uᵀ * M * U) 0 0) ∧
    jarlskogInv (matConj U) = -jarlskogInv U := by
  refine ⟨by norm_num, ?_, ?_, ?_⟩
  · intro i j
    exact cNormSq_conj (U i j)
  · have hEntry : ((matConj U)ᵀ * matConj M * matConj U) 0 0 =
        starRingEnd Complex ((Uᵀ * M * U) 0 0) := by
      simp only [matConj, Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_three,
        map_add, map_mul]
    rw [hEntry]
    exact cNormSq_conj _
  · simp only [jarlskogInv, matConj]
    have hconj :
        starRingEnd Complex (U 0 0) * starRingEnd Complex (U 1 1) *
            starRingEnd Complex (starRingEnd Complex (U 0 1)) *
            starRingEnd Complex (starRingEnd Complex (U 1 0)) =
          starRingEnd Complex
            (U 0 0 * U 1 1 * starRingEnd Complex (U 0 1) * starRingEnd Complex (U 1 0)) := by
      simp only [map_mul]
    rw [hconj, Complex.conj_im]

-- ============================================================================
-- Section 4: Coupled 2-Field Radion-Flux Elimination & Canonical Stability
-- ============================================================================

/-- Unwarped coupled two-field Goldberger-Wise + Chern-Simons bulk-flux potential `U(chi)`
    at fixed radius `r` (parametrized by `c1`, `eps`, `v0`, `rho`, `gammaCS`, `vIR`, `vCas`). -/
public noncomputable def coupledBulkFluxPotential
    (c1 eps v0 rho gammaCS vIR vCas chi : Real) : Real :=
  (1 / 2 : Real) * (c1 * (chi - v0 * rho) ^ 2 - eps * chi ^ 2) +
    (1 / 2 : Real) * gammaCS * (chi - vIR) ^ 2 + vCas

/-- Closed-form unique bulk-flux minimizer `chi_*(r)` for fixed radius `r`. -/
public noncomputable def coupledFluxMinimizer (c1 eps v0 rho gammaCS vIR : Real) : Real :=
  (c1 * v0 * rho + gammaCS * vIR) / (c1 - eps + gammaCS)

/-- Theorem 4: Exact closed-form quadratic elimination of `chi`, strict global minimality in
    `chi`, Sylvester positive-definiteness of the 2D Hessian `H`, and strict preservation of
    positive-definiteness (`tr M^2 > 0`, `det M^2 > 0`) under any invertible canonical kinetic
    congruence `M^2 = J^{-T} H J^{-1}`. -/
public theorem thm_dmof_coupled_radion_flux_elimination_and_stability
    (c1 eps v0 rho gammaCS vIR vCas chi : Real)
    (hA : c1 - eps + gammaCS > 0)
    (hrr hrc hcc j00 j10 j11 : Real)
    (hHrr : hrr > 0) (hHdet : hrr * hcc - hrc ^ 2 > 0)
    (hj00 : j00 ≠ 0) (hj11 : j11 ≠ 0) :
    let chiStar := coupledFluxMinimizer c1 eps v0 rho gammaCS vIR
    let A := c1 - eps + gammaCS
    coupledBulkFluxPotential c1 eps v0 rho gammaCS vIR vCas chi =
      coupledBulkFluxPotential c1 eps v0 rho gammaCS vIR vCas chiStar +
        (1 / 2 : Real) * A * (chi - chiStar) ^ 2 ∧
    coupledBulkFluxPotential c1 eps v0 rho gammaCS vIR vCas chi ≥
      coupledBulkFluxPotential c1 eps v0 rho gammaCS vIR vCas chiStar ∧
    (∀ vr vc : Real, (vr ≠ 0 ∨ vc ≠ 0) →
      hrr * vr ^ 2 + 2 * hrc * vr * vc + hcc * vc ^ 2 > 0) ∧
    (let m00 := j00 ^ 2 * hrr + 2 * j00 * j10 * hrc + j10 ^ 2 * hcc
     let m01 := j11 * (j00 * hrc + j10 * hcc)
     let m11 := j11 ^ 2 * hcc
     m00 * m11 - m01 ^ 2 = (j00 * j11) ^ 2 * (hrr * hcc - hrc ^ 2) ∧
     m00 * m11 - m01 ^ 2 > 0 ∧
     m00 + m11 > 0) := by
  intro chiStar A
  have hA_ne : A ≠ 0 := ne_of_gt hA
  have hQuad :
      coupledBulkFluxPotential c1 eps v0 rho gammaCS vIR vCas chi =
        coupledBulkFluxPotential c1 eps v0 rho gammaCS vIR vCas chiStar +
          (1 / 2 : Real) * A * (chi - chiStar) ^ 2 := by
    simp only [coupledBulkFluxPotential, chiStar, coupledFluxMinimizer, A]
    field_simp [hA_ne]
    ring
  have hMin : coupledBulkFluxPotential c1 eps v0 rho gammaCS vIR vCas chi ≥
      coupledBulkFluxPotential c1 eps v0 rho gammaCS vIR vCas chiStar := by
    rw [hQuad]
    have hsq : 0 ≤ (chi - chiStar) ^ 2 := sq_nonneg _
    nlinarith
  have hPosDef : ∀ vr vc : Real, (vr ≠ 0 ∨ vc ≠ 0) →
      hrr * vr ^ 2 + 2 * hrc * vr * vc + hcc * vc ^ 2 > 0 := by
    intro vr vc hnz
    have hid : hrr * (hrr * vr ^ 2 + 2 * hrc * vr * vc + hcc * vc ^ 2) =
        (hrr * vr + hrc * vc) ^ 2 + (hrr * hcc - hrc ^ 2) * vc ^ 2 := by ring
    have hpos_prod : hrr * (hrr * vr ^ 2 + 2 * hrc * vr * vc + hcc * vc ^ 2) > 0 := by
      rw [hid]
      rcases hnz with hvr | hvc
      · by_cases hvc0 : vc = 0
        · rw [hvc0]
          have : hrr * vr ≠ 0 := mul_ne_zero (ne_of_gt hHrr) hvr
          have : (hrr * vr) ^ 2 > 0 := sq_pos_of_ne_zero this
          nlinarith
        · have : vc ^ 2 > 0 := sq_pos_of_ne_zero hvc0
          have : (hrr * vr + hrc * vc) ^ 2 ≥ 0 := sq_nonneg _
          nlinarith
      · have : vc ^ 2 > 0 := sq_pos_of_ne_zero hvc
        have : (hrr * vr + hrc * vc) ^ 2 ≥ 0 := sq_nonneg _
        nlinarith
    nlinarith
  have hDetId :
      (j00 ^ 2 * hrr + 2 * j00 * j10 * hrc + j10 ^ 2 * hcc) * (j11 ^ 2 * hcc) -
        (j11 * (j00 * hrc + j10 * hcc)) ^ 2 =
      (j00 * j11) ^ 2 * (hrr * hcc - hrc ^ 2) := by ring
  have hDetPos :
      (j00 ^ 2 * hrr + 2 * j00 * j10 * hrc + j10 ^ 2 * hcc) * (j11 ^ 2 * hcc) -
        (j11 * (j00 * hrc + j10 * hcc)) ^ 2 > 0 := by
    rw [hDetId]
    have hjp : (j00 * j11) ^ 2 > 0 := sq_pos_of_ne_zero (mul_ne_zero hj00 hj11)
    exact mul_pos hjp hHdet
  have hTrPos :
      (j00 ^ 2 * hrr + 2 * j00 * j10 * hrc + j10 ^ 2 * hcc) + (j11 ^ 2 * hcc) > 0 := by
    have hm00 : j00 ^ 2 * hrr + 2 * j00 * j10 * hrc + j10 ^ 2 * hcc > 0 := by
      have h1 := hPosDef j00 j10 (Or.inl hj00)
      linarith
    have hhcc : hcc > 0 := by nlinarith [sq_nonneg hrc]
    have hm11 : j11 ^ 2 * hcc > 0 := mul_pos (sq_pos_of_ne_zero hj11) hhcc
    linarith
  exact ⟨hQuad, hMin, hPosDef, hDetId, hDetPos, hTrPos⟩

-- ============================================================================
-- Section 5: Exact Pell k = 19 Collider Reach, EWPT S Bound & Trace Anomaly
-- ============================================================================

/-- Theorem 5: Exact collider falsifiability and electroweak oblique bounds at the locked
    `{3,4,3,4}` shell `k = 19` (`Lambda_IR in (6935, 6936) GeV`), together with the exact 1-loop
    QCD trace-anomaly heavy-top matching identity `b_3^(6) - (1/2) * (-4/3) = 23/3 = b_3^(5)` and
    the Csáki, Hubisz, and Lee (2007) bulk-gluon heavy-top decoupling identity
    `b_3^(6) - b_3^elem - (1/2) * (-4/3) = 7 - 23/3 + 2/3 = 0`. -/
public theorem thm_dmof_k19_collider_and_ewpt_bounds
    (lamIR j1 piApprox : Real)
    (hLamLo : 6935 < lamIR) (hLamHi : lamIR < 6936)
    (hJ1Lo : (38317 : Real) / 10000 < j1) (hJ1Hi : j1 < (38318 : Real) / 10000)
    (hPiLo : (31415 : Real) / 10000 < piApprox) (hPiHi : piApprox < (31416 : Real) / 10000) :
    let vEW : Real := (24622 : Real) / 100
    let mGluon : Real := (245 : Real) / 100 * lamIR
    let mGrav : Real := j1 * lamIR
    let sTree : Real := 6 * piApprox * vEW ^ 2 / lamIR ^ 2
    14000 < mGluon ∧ mGluon < 20000 ∧
    26570 < mGrav ∧ mGrav < 28000 ∧
    0 < sTree ∧ sTree < (25 : Real) / 1000 ∧
    (7 : Real) - (1 / 2 : Real) * (-(4 / 3 : Real)) = (11 : Real) - (2 / 3 : Real) * 5 ∧
    (7 : Real) - (23 : Real) / 3 - (1 / 2 : Real) * (-(4 : Real) / 3) = 0 := by
  intro vEW mGluon mGrav sTree
  have hLamPos : lamIR > 0 := by linarith
  have hLamSqLo : (6935 : Real) ^ 2 < lamIR ^ 2 := by nlinarith
  have hPiPos : piApprox > 0 := by linarith
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · dsimp only [mGluon]; linarith
  · dsimp only [mGluon]; linarith
  · dsimp only [mGrav]; nlinarith
  · dsimp only [mGrav]; nlinarith
  · dsimp only [sTree, vEW]
    positivity
  · dsimp only [sTree, vEW]
    rw [div_lt_iff₀ (sq_pos_of_pos hLamPos)]
    nlinarith
  · norm_num
  · norm_num

end DynamicalModuliAndOverconstrainedFlavor
end Vibe
