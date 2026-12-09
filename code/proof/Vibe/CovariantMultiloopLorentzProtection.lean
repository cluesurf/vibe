module

public import Vibe.Algebra
public import Vibe.AsynchronousCovariantQCABounds
public import Vibe.LocalNegativeCorrelationLorentz
public import Vibe.UnitaryLocalLorentzBalancing
public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Basic.Real.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.GroupTheory.Perm.Basic
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace

import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Covariant Multi-Loop Lorentz Protection on D4 and {3,4,3,4}

Scope: Formalizes exact algebraic closures and sharp obstructions for the remaining Lorentz-protection
walls of B-41 left open by `Vibe.UnitaryLocalLorentzBalancing`:
(1) exact equal-rate protection (`eps = 0`) via the non-abelian Hurwitz group `A_4 ≅ 2T / {+-1}`
regular-representation Ward identity (`L_g (x) V_g` for all `g in A_4`), forcing exact
isospectrality `Tr(U_f^k) = Tr(U_0^k)`, Frobenius invariance, equal induced frame weights
`w_f = w_0`, and zero traceless quadrupole on the matching `A_4` Hurwitz axes to all orders in
any `A_4`-equivariant perturbation, explicitly separated from cyclic `C_12` orbits (`1/12` floor);
(2) exact unconditional bijection `Fin 144 ≃ Fin 12 × Fin 12` for the purely local `12 / 144`
single-bond unitary odometer across ALL `1,728` arbitrary asynchronous offsets `(f_0, g_0)`,
annihilating cross-dock 2-vertex phase-lock with zero spatial disorder;
(3) exact unconditional bijection `Fin 1728 ≃ Fin 12 × Fin 12 × Fin 12` for the purely local
`12 / 144 / 1728` 3-bank unitary odometer across ALL `2,985,984` arbitrary asynchronous offsets
`(f_0, g_0, h_0)` together with exact uniform `12`-fold pairwise marginals on `(A, B)`, `(A, C)`,
and `(B, C)`;
(4) exact all-order Schur-Hurwitz rank-2 quadrupole annihilation over `R` for EVERY symmetric
`4 x 4` tensor `T` (at 1-loop, 2-loop, n-loop, or non-perturbative) averaged over the 12 Hurwitz
`W(F_4)^+` matrices `L(u_f)` (`2T / {+-1}`), plus exact `2T`-invariant tensor isotropy and exact
rank-4 quartic isotropy;
(5) exact `Fin 24` 0D single-dock port-symmetry and external tensor-orbit analysis separating the
unmodified `|V_1>` vacuum period-1 obstruction (`iter U t v1 = v1`) from `C_12` and `B_8` twists,
together with constructive proofs of two multi-dock obstructions showing why an internal `A_4`
register `H_frame = C^12` is structurally required: multi-dock ballistic cyclotron trapping
(`sum B_8^t = 0` and `sum C_12^t = 0` closing every ballistic `D_4` root ray with zero net drift)
and `B_8` off-diagonal symmetric tensor failure (`Frob^2 = 1/2` on `e_0 e_1^T + e_1 e_0^T` vs `0`
under `A_4`).
Does not prove: Non-perturbative all-order continuum renormalization-group convergence in 4D QFT,
spontaneous dynamical nucleation of `B_8`, `C_12`, or `2T / {+-1}` frame cycling out of unmodified
bare `U` acting on `|V_1>` alone, multi-dock lattice Crab dispersion cancellation by 0-extra-bit
port twists `B_8` or `C_12` (explicitly obstructed here by ballistic cyclotron trapping and
off-diagonal failure), or global chromatic register compression below `12^k` on a `k`-colored
lattice beyond local 2-bank bonds and 3-bank triangles (nor same-bank pairs at graph distance >= 2).

Lean `4.35.0` + Mathlib `v4.35.0` formalization of five substantive public headline theorems paired
with `code/physics/covariant-multiloop-lorentz-protection.ts`,
`code/compute/physics/covariant-multiloop-lorentz-rust/`, and
`test/verify/covariant-multiloop-lorentz-protection.ts`:

1. `Vibe.CovariantMultiloopLorentzProtection.thm_cmlp_discrete_conjugacy_forces_equal_step_weights_and_ward_zero`
2. `Vibe.CovariantMultiloopLorentzProtection.thm_cmlp_local_12_144_odometer_bijection_all_async_offsets`
3. `Vibe.CovariantMultiloopLorentzProtection.thm_cmlp_three_bank_1728_odometer_bijection`
4. `Vibe.CovariantMultiloopLorentzProtection.thm_cmlp_all_order_wf4_orbit_annihilates_rank2_quadrupole`
5. `Vibe.CovariantMultiloopLorentzProtection.thm_cmlp_f4_coxeter_order12_zero_extra_bits_vs_v1_obstruction`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace CovariantMultiloopLorentzProtection

open Matrix
open Vibe.AsynchronousCovariantQCABounds
open Vibe.LocalNegativeCorrelationLorentz
open Vibe.UnitaryLocalLorentzBalancing

/-! ## Section 1: Discrete W(F4) Conjugacy, Isospectrality & A4 Regular-Representation Ward Identity -/

/-- Exact `F_4` Coxeter matrix `C_12 = s_1 s_2 s_3 s_4 in W(F_4)^+` (`det = +1`, order `12`,
    `C_12^6 = -I_4`). -/
noncomputable def cmlpCoxeterMat12 : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of
    ![![1 / 2, 1 / 2, 1 / 2, 1 / 2],
      ![-(1 / 2), 1 / 2, 1 / 2, -(1 / 2)],
      ![1 / 2, 1 / 2, -(1 / 2), -(1 / 2)],
      ![1 / 2, -(1 / 2), 1 / 2, -(1 / 2)]]

/-- Doubled integer matrix `2 * C_12` for exact decidable `Fin 24` root-action verification. -/
def cmlpCoxeterMat12Int2 : Matrix (Fin 4) (Fin 4) ℤ :=
  Matrix.of
    ![![1, 1, 1, 1],
      ![-1, 1, 1, -1],
      ![1, 1, -1, -1],
      ![1, -1, 1, -1]]

/-- Exact `B_4 subset W(F_4)^+` signed cyclic shift `B_8(x0, x1, x2, x3) = (-x3, x0, x1, x2)`
    (`det = +1`, order `8`, `B_8^4 = -I_4`). -/
noncomputable def cmlpB8Mat : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of
    ![![0, 0, 0, -1],
      ![1, 0, 0, 0],
      ![0, 1, 0, 0],
      ![0, 0, 1, 0]]

/-- Integer version of `B_8` for exact decidable `Fin 24` root-action verification. -/
def cmlpB8MatInt : Matrix (Fin 4) (Fin 4) ℤ :=
  Matrix.of
    ![![0, 0, 0, -1],
      ![1, 0, 0, 0],
      ![0, 1, 0, 0],
      ![0, 0, 1, 0]]

private theorem cmlp_pow_conj {n : ℕ} (W Winv U : Matrix (Fin n) (Fin n) ℝ)
    (hL : Winv * W = 1) (hR : W * Winv = 1) (k : ℕ) :
    (W * U * Winv) ^ k = W * U ^ k * Winv := by
  induction k with
  | zero =>
    simp [hR]
  | succ k ih =>
    rw [pow_succ, ih, pow_succ]
    calc
      W * U ^ k * Winv * (W * U * Winv)
          = W * U ^ k * (Winv * W) * U * Winv := by simp only [Matrix.mul_assoc]
      _ = W * U ^ k * 1 * U * Winv := by rw [hL]
      _ = W * (U ^ k * U) * Winv := by simp only [Matrix.mul_one, Matrix.mul_assoc]

private theorem cmlp_trace_conj_pow {n : ℕ} (W Winv U : Matrix (Fin n) (Fin n) ℝ)
    (hL : Winv * W = 1) (hR : W * Winv = 1) (k : ℕ) :
    Matrix.trace ((W * U * Winv) ^ k) = Matrix.trace (U ^ k) := by
  rw [cmlp_pow_conj W Winv U hL hR k, Matrix.trace_mul_cycle, hL, Matrix.one_mul]

private theorem cmlp_frobSq4_eq_trace_trans_mul (M : Matrix (Fin 4) (Fin 4) ℝ) :
    acqbFrobSq4 M = Matrix.trace (Mᵀ * M) := by
  unfold acqbFrobSq4
  rw [Matrix.trace]
  simp only [Matrix.diag, Matrix.mul_apply, Matrix.transpose_apply]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
  ring

private theorem cmlp_frobSq4_orth_conj (R H : Matrix (Fin 4) (Fin 4) ℝ)
    (hL : Rᵀ * R = 1) :
    acqbFrobSq4 (R * H * Rᵀ) = acqbFrobSq4 H := by
  rw [cmlp_frobSq4_eq_trace_trans_mul, cmlp_frobSq4_eq_trace_trans_mul]
  have hTrans : (R * H * Rᵀ)ᵀ = R * Hᵀ * Rᵀ := by
    simp [Matrix.transpose_mul, Matrix.mul_assoc]
  rw [hTrans]
  have hProd : (R * Hᵀ * Rᵀ) * (R * H * Rᵀ) = R * (Hᵀ * H) * Rᵀ := by
    calc
      (R * Hᵀ * Rᵀ) * (R * H * Rᵀ)
          = R * Hᵀ * (Rᵀ * R) * H * Rᵀ := by simp only [Matrix.mul_assoc]
      _ = R * Hᵀ * 1 * H * Rᵀ := by rw [hL]
      _ = R * (Hᵀ * H) * Rᵀ := by simp only [Matrix.mul_one, Matrix.mul_assoc]
  rw [hProd, Matrix.trace_mul_cycle, hL, Matrix.one_mul]

private theorem cmlp_orth_pow {n : ℕ} (G : Matrix (Fin n) (Fin n) ℝ)
    (hL : Gᵀ * G = 1) (hR : G * Gᵀ = 1) (k : ℕ) :
    (G ^ k)ᵀ * G ^ k = 1 ∧ G ^ k * (G ^ k)ᵀ = 1 := by
  induction k with
  | zero => simp
  | succ k ih =>
    constructor
    · rw [pow_succ, Matrix.transpose_mul]
      calc
        Gᵀ * (G ^ k)ᵀ * (G ^ k * G)
            = Gᵀ * ((G ^ k)ᵀ * G ^ k) * G := by simp only [Matrix.mul_assoc]
        _ = Gᵀ * 1 * G := by rw [ih.1]
        _ = 1 := by simpa only [Matrix.mul_one] using hL
    · rw [pow_succ', Matrix.transpose_mul]
      calc
        G * G ^ k * ((G ^ k)ᵀ * Gᵀ)
            = G * (G ^ k * (G ^ k)ᵀ) * Gᵀ := by simp only [Matrix.mul_assoc]
        _ = G * 1 * Gᵀ := by rw [ih.2]
        _ = 1 := by simpa only [Matrix.mul_one] using hR

private theorem cmlp_const_traceless_zero (w0 : ℝ) :
    acqbTracelessTensor (fun _ => w0) = 0 ∧ acqbFrobSq4 (acqbTracelessTensor (fun _ => w0)) = 0 := by
  have hZero : acqbTracelessTensor (fun _ => w0) = 0 := by
    unfold acqbTracelessTensor
    rw [← Finset.smul_sum, thm_lncl_urn_depletion_zero_sum_and_inv_t_bound.1.1, smul_zero]
  refine ⟨hZero, ?_⟩
  rw [hZero]
  unfold acqbFrobSq4
  simp

/-- Left quaternion multiplication matrix `L(u) in W(F_4)^+` for `u = (a, b, c, d)`. -/
def cmlpLeftQuatMat (a b c d : ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of
    ![![a, -b, -c, -d],
      ![b, a, -d, c],
      ![c, d, a, -b],
      ![d, -c, b, a]]

/-- Exact doubled integer vector `2 * u_f` for decidable Hurwitz contractions and `A_4` multiplication. -/
def cmlpFrameVecInt2 (f : Fin 12) : Fin 4 → ℤ :=
  match f.val with
  | 0 => ![2, 0, 0, 0]
  | 1 => ![0, 2, 0, 0]
  | 2 => ![0, 0, 2, 0]
  | 3 => ![0, 0, 0, 2]
  | 4 => ![1, 1, 1, 1]
  | 5 => ![1, -1, 1, -1]
  | 6 => ![1, 1, -1, -1]
  | 7 => ![1, -1, -1, 1]
  | 8 => ![1, 1, 1, -1]
  | 9 => ![1, -1, 1, 1]
  | 10 => ![1, 1, -1, 1]
  | _ => ![1, -1, -1, -1]

/-- Exact doubled integer Hurwitz matrix `2 * L(u_f)` for instant decidable contractions. -/
def cmlpHurwitzInt2 (f : Fin 12) : Matrix (Fin 4) (Fin 4) ℤ :=
  let a := cmlpFrameVecInt2 f 0
  let b := cmlpFrameVecInt2 f 1
  let c := cmlpFrameVecInt2 f 2
  let d := cmlpFrameVecInt2 f 3
  Matrix.of
    ![![a, -b, -c, -d],
      ![b, a, -d, c],
      ![c, d, a, -b],
      ![d, -c, b, a]]

/-- The 12 Hurwitz `W(F_4)^+` frame matrices `R_f = L(u_f)` representing `2T / {+-1} ≅ A_4`. -/
noncomputable def cmlpHurwitzMat (f : Fin 12) : Matrix (Fin 4) (Fin 4) ℝ :=
  cmlpLeftQuatMat (acqbFrameVec f 0) (acqbFrameVec f 1) (acqbFrameVec f 2) (acqbFrameVec f 3)

/-- 12-frame `W(F_4)^+` Hurwitz orbit average `(1 / 12) • ∑_{f : Fin 12} R_f * T * R_f^T`. -/
noncomputable def cmlpHurwitzOrbitAvg (T : Matrix (Fin 4) (Fin 4) ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  (1 / 12 : ℝ) • ∑ f : Fin 12, cmlpHurwitzMat f * T * (cmlpHurwitzMat f)ᵀ

/-- Doubled integer quaternion product `2 * (u_g * u_f)` on the 12 Hurwitz coset representatives. -/
def cmlpQuatMulInt2 (g f : Fin 12) (i : Fin 4) : ℤ :=
  (∑ j : Fin 4, cmlpHurwitzInt2 g i j * cmlpFrameVecInt2 f j) / 2

/-- Canonical sign `+-1` normalizing the first nonzero coordinate of a Hurwitz unit to be positive. -/
def cmlpVecCanonicalSign (v : Fin 4 → ℤ) : ℤ :=
  if v 0 > 0 then 1
  else if v 0 < 0 then -1
  else if v 1 > 0 then 1
  else if v 1 < 0 then -1
  else if v 2 > 0 then 1
  else if v 2 < 0 then -1
  else if v 3 > 0 then 1
  else -1

/-- Lookup index in `Fin 12` for a sign-normalized doubled Hurwitz unit vector `2 * u_h`. -/
def cmlpLookupFrameInt2 (v : Fin 4 → ℤ) : Fin 12 :=
  if v 0 = 2 then ⟨0, by decide⟩
  else if v 1 = 2 then ⟨1, by decide⟩
  else if v 2 = 2 then ⟨2, by decide⟩
  else if v 3 = 2 then ⟨3, by decide⟩
  else if v 1 = 1 ∧ v 2 = 1 ∧ v 3 = 1 then ⟨4, by decide⟩
  else if v 1 = -1 ∧ v 2 = 1 ∧ v 3 = -1 then ⟨5, by decide⟩
  else if v 1 = 1 ∧ v 2 = -1 ∧ v 3 = -1 then ⟨6, by decide⟩
  else if v 1 = -1 ∧ v 2 = -1 ∧ v 3 = 1 then ⟨7, by decide⟩
  else if v 1 = 1 ∧ v 2 = 1 ∧ v 3 = -1 then ⟨8, by decide⟩
  else if v 1 = -1 ∧ v 2 = 1 ∧ v 3 = 1 then ⟨9, by decide⟩
  else if v 1 = 1 ∧ v 2 = -1 ∧ v 3 = 1 then ⟨10, by decide⟩
  else ⟨11, by decide⟩

/-- Exact non-abelian `A_4 ≅ 2T / {+-1}` group multiplication on the 12 Hurwitz frames. -/
def cmlpA4Mul (g f : Fin 12) : Fin 12 :=
  let v := cmlpQuatMulInt2 g f
  let s := cmlpVecCanonicalSign v
  cmlpLookupFrameInt2 (fun i => s * v i)

/-- Exact binary-tetrahedral `2T` sign cocycle `s(g, f) in {+1, -1}` satisfying
    `L(u_g) * L(u_f) = s(g, f) • L(u_{g * f})`. -/
def cmlpA4Sign (g f : Fin 12) : ℤ :=
  cmlpVecCanonicalSign (cmlpQuatMulInt2 g f)

private theorem cmlp_mat_conj_entry (R T : Matrix (Fin 4) (Fin 4) ℝ) (i j : Fin 4) :
    (R * T * Rᵀ) i j = ∑ p : Fin 4, ∑ q : Fin 4, R i p * T p q * R j q := by
  rw [Matrix.mul_apply]
  simp_rw [Matrix.mul_apply, Matrix.transpose_apply, Finset.sum_mul]
  rw [Finset.sum_comm]

private theorem cmlp_frameVec_eq_half_int2 (f : Fin 12) (i : Fin 4) :
    acqbFrameVec f i = (cmlpFrameVecInt2 f i : ℝ) / 2 := by
  fin_cases f <;> fin_cases i <;> simp [acqbFrameVec, cmlpFrameVecInt2]

private theorem cmlp_hurwitzMat_eq_half_int2 (f : Fin 12) (i j : Fin 4) :
    cmlpHurwitzMat f i j = (cmlpHurwitzInt2 f i j : ℝ) / 2 := by
  fin_cases i <;> fin_cases j <;>
    simp only [cmlpHurwitzMat, cmlpLeftQuatMat, cmlpHurwitzInt2, Matrix.of_apply,
      cmlp_frameVec_eq_half_int2] <;>
    push_cast <;> ring

private theorem cmlp_a4_group_axioms :
    (∀ g f h : Fin 12, cmlpA4Mul (cmlpA4Mul g f) h = cmlpA4Mul g (cmlpA4Mul f h)) ∧
    (∀ f : Fin 12, cmlpA4Mul 0 f = f ∧ cmlpA4Mul f 0 = f) ∧
    (∀ g : Fin 12, ∃ ginv : Fin 12, cmlpA4Mul ginv g = 0 ∧ cmlpA4Mul g ginv = 0) ∧
    (∃ g h : Fin 12, cmlpA4Mul g h ≠ cmlpA4Mul h g) ∧
    (∀ g : Fin 12, cmlpA4Mul g (cmlpA4Mul g g) = 0 ∨ cmlpA4Mul g g = 0) ∧
    (∀ g f : Fin 12, cmlpA4Sign g f = 1 ∨ cmlpA4Sign g f = -1) := by
  decide

private theorem cmlp_hurwitzInt2_mul_exact :
    ∀ (g f : Fin 12) (i j : Fin 4),
      (∑ k : Fin 4, cmlpHurwitzInt2 g i k * cmlpHurwitzInt2 f k j) =
        2 * cmlpA4Sign g f * cmlpHurwitzInt2 (cmlpA4Mul g f) i j := by
  decide

private theorem cmlp_hurwitzMat_mul (g f : Fin 12) :
    cmlpHurwitzMat g * cmlpHurwitzMat f =
      (cmlpA4Sign g f : ℝ) • cmlpHurwitzMat (cmlpA4Mul g f) ∧
    (cmlpA4Sign g f : ℝ) ^ 2 = 1 := by
  constructor
  · ext i j
    rw [Matrix.mul_apply, Matrix.smul_apply, smul_eq_mul]
    simp_rw [cmlp_hurwitzMat_eq_half_int2]
    have hZ :
        ((∑ k : Fin 4, cmlpHurwitzInt2 g i k * cmlpHurwitzInt2 f k j : ℤ) : ℝ) =
          ((2 * cmlpA4Sign g f * cmlpHurwitzInt2 (cmlpA4Mul g f) i j : ℤ) : ℝ) := by
      exact_mod_cast (cmlp_hurwitzInt2_mul_exact g f i j)
    have hLhs :
        (∑ k : Fin 4, ((cmlpHurwitzInt2 g i k : ℝ) / 2) * ((cmlpHurwitzInt2 f k j : ℝ) / 2)) =
          ((∑ k : Fin 4, cmlpHurwitzInt2 g i k * cmlpHurwitzInt2 f k j : ℤ) : ℝ) * (1 / 4 : ℝ) := by
      push_cast
      rw [Finset.sum_mul]
      refine Finset.sum_congr rfl fun k _ => ?_
      ring
    rw [hLhs, hZ]
    push_cast
    ring
  · rcases cmlp_a4_group_axioms.2.2.2.2.2 g f with h1 | h2
    · rw [h1]; norm_num
    · rw [h2]; norm_num

private noncomputable def cmlpCoxP2 : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of
    ![![1 / 2, 1 / 2, 1 / 2, -(1 / 2)],
      ![-(1 / 2), 1 / 2, -(1 / 2), -(1 / 2)],
      ![-(1 / 2), 1 / 2, 1 / 2, 1 / 2],
      ![1 / 2, 1 / 2, -(1 / 2), 1 / 2]]

private noncomputable def cmlpCoxP3 : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of
    ![![0, 1, 0, 0],
      ![-(1), 0, 0, 0],
      ![0, 0, 0, -(1)],
      ![0, 0, 1, 0]]

private noncomputable def cmlpCoxP4 : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of
    ![![-(1 / 2), 1 / 2, 1 / 2, -(1 / 2)],
      ![-(1 / 2), -(1 / 2), -(1 / 2), -(1 / 2)],
      ![-(1 / 2), 1 / 2, -(1 / 2), 1 / 2],
      ![1 / 2, 1 / 2, -(1 / 2), -(1 / 2)]]

private noncomputable def cmlpCoxP5 : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of
    ![![-(1 / 2), 1 / 2, -(1 / 2), -(1 / 2)],
      ![-(1 / 2), -(1 / 2), -(1 / 2), 1 / 2],
      ![-(1 / 2), -(1 / 2), 1 / 2, -(1 / 2)],
      ![-(1 / 2), 1 / 2, 1 / 2, 1 / 2]]

private theorem cmlp_coxeter_p2 : cmlpCoxeterMat12 ^ 2 = cmlpCoxP2 := by
  rw [pow_two]
  ext i j
  rw [Matrix.mul_apply, Fin.sum_univ_four]
  fin_cases i <;> fin_cases j <;> simp [cmlpCoxeterMat12, cmlpCoxP2] <;> norm_num

private theorem cmlp_coxeter_p3 : cmlpCoxeterMat12 ^ 3 = cmlpCoxP3 := by
  rw [pow_succ, cmlp_coxeter_p2]
  ext i j
  rw [Matrix.mul_apply, Fin.sum_univ_four]
  fin_cases i <;> fin_cases j <;> simp [cmlpCoxeterMat12, cmlpCoxP2, cmlpCoxP3] <;> norm_num

private theorem cmlp_coxeter_p4 : cmlpCoxeterMat12 ^ 4 = cmlpCoxP4 := by
  rw [pow_succ, cmlp_coxeter_p3]
  ext i j
  rw [Matrix.mul_apply, Fin.sum_univ_four]
  fin_cases i <;> fin_cases j <;> simp [cmlpCoxeterMat12, cmlpCoxP3, cmlpCoxP4]

private theorem cmlp_coxeter_p5 : cmlpCoxeterMat12 ^ 5 = cmlpCoxP5 := by
  rw [pow_succ, cmlp_coxeter_p4]
  ext i j
  rw [Matrix.mul_apply, Fin.sum_univ_four]
  fin_cases i <;> fin_cases j <;> simp [cmlpCoxeterMat12, cmlpCoxP4, cmlpCoxP5] <;> norm_num

private theorem cmlp_coxeterMat12_props :
    cmlpCoxeterMat12ᵀ * cmlpCoxeterMat12 = 1 ∧
    cmlpCoxeterMat12 * cmlpCoxeterMat12ᵀ = 1 ∧
    cmlpCoxeterMat12 ^ 6 = -1 ∧
    cmlpCoxeterMat12 ^ 12 = 1 := by
  have hL : cmlpCoxeterMat12ᵀ * cmlpCoxeterMat12 = 1 := by
    ext i j
    rw [Matrix.mul_apply, Matrix.one_apply, Fin.sum_univ_four]
    simp only [Matrix.transpose_apply]
    fin_cases i <;> fin_cases j <;> simp [cmlpCoxeterMat12] <;> norm_num
  have hR : cmlpCoxeterMat12 * cmlpCoxeterMat12ᵀ = 1 := by
    ext i j
    rw [Matrix.mul_apply, Matrix.one_apply, Fin.sum_univ_four]
    simp only [Matrix.transpose_apply]
    fin_cases i <;> fin_cases j <;> simp [cmlpCoxeterMat12] <;> norm_num
  have hSix : cmlpCoxeterMat12 ^ 6 = -1 := by
    have hEq6 : cmlpCoxeterMat12 ^ 6 = cmlpCoxeterMat12 ^ 3 * cmlpCoxeterMat12 ^ 3 := by
      rw [← pow_add]
    rw [hEq6, cmlp_coxeter_p3]
    ext i j
    rw [Matrix.mul_apply, Matrix.neg_apply, Matrix.one_apply, Fin.sum_univ_four]
    fin_cases i <;> fin_cases j <;> simp [cmlpCoxP3]
  have hTwelve : cmlpCoxeterMat12 ^ 12 = 1 := by
    have hEq12 : cmlpCoxeterMat12 ^ 12 = cmlpCoxeterMat12 ^ 6 * cmlpCoxeterMat12 ^ 6 := by
      rw [← pow_add]
    rw [hEq12, hSix]
    simp
  exact ⟨hL, hR, hSix, hTwelve⟩

private theorem cmlp_sum_fin12_half {α : Type*} [AddCommMonoid α] (F : ℕ → α)
    (hPer : ∀ n : ℕ, F (6 + n) = F n) :
    (∑ t : Fin 12, F t.val) =
      (F 0 + F 1 + F 2 + F 3 + F 4 + F 5) + (F 0 + F 1 + F 2 + F 3 + F 4 + F 5) := by
  simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, add_zero, Fin.val_zero, Fin.val_succ]
  have h6 : F 6 = F 0 := hPer 0
  have h7 : F 7 = F 1 := hPer 1
  have h8 : F 8 = F 2 := hPer 2
  have h9 : F 9 = F 3 := hPer 3
  have h10 : F 10 = F 4 := hPer 4
  have h11 : F 11 = F 5 := hPer 5
  change F 0 + (F 1 + (F 2 + (F 3 + (F 4 + (F 5 + (F 6 + (F 7 + (F 8 + (F 9 + (F 10 + F 11)))))))))) = _
  rw [h6, h7, h8, h9, h10, h11]
  ac_rfl

private theorem cmlp_coxeter12_rank2_one_twelfth :
    acqbFrobSq4
        ((1 / 12 : ℝ) •
          ∑ t : Fin 12,
            cmlpCoxeterMat12 ^ t.val * acqbFrameTraceless 0 * (cmlpCoxeterMat12 ^ t.val)ᵀ) =
      1 / 12 := by
  have h6 : cmlpCoxeterMat12 ^ 6 = -1 := cmlp_coxeterMat12_props.2.2.1
  have hNegPow : ∀ n : ℕ, cmlpCoxeterMat12 ^ (6 + n) = -(cmlpCoxeterMat12 ^ n) := by
    intro n
    rw [pow_add, h6, neg_mul, one_mul]
  have hConjNeg : ∀ M : Matrix (Fin 4) (Fin 4) ℝ,
      (-M) * acqbFrameTraceless 0 * (-M)ᵀ = M * acqbFrameTraceless 0 * Mᵀ := by
    intro M
    simp [Matrix.transpose_neg, neg_mul, mul_neg]
  have hCol0 : ∀ (M : Matrix (Fin 4) (Fin 4) ℝ) (i j : Fin 4),
      (M * acqbFrameTraceless 0 * Mᵀ) i j =
        M i 0 * M j 0 - (1 / 4 : ℝ) * (M * Mᵀ) i j := by
    intro M i j
    rw [cmlp_mat_conj_entry, Matrix.mul_apply]
    simp only [acqbFrameTraceless, acqbFrameOuter, acqbFrameVec, Matrix.sub_apply,
      Matrix.smul_apply, Matrix.of_apply, Matrix.one_apply, Matrix.transpose_apply,
      smul_eq_mul, Fin.sum_univ_four]
    simp
    ring
  have hOrthPow : ∀ k : ℕ, cmlpCoxeterMat12 ^ k * (cmlpCoxeterMat12 ^ k)ᵀ = 1 :=
    fun k => (cmlp_orth_pow cmlpCoxeterMat12 cmlp_coxeterMat12_props.1
      cmlp_coxeterMat12_props.2.1 k).2
  let target : Matrix (Fin 4) (Fin 4) ℝ :=
    Matrix.of
      ![![1 / 12, 0, 1 / 12, 1 / 12],
        ![0, 1 / 12, 1 / 12, -(1 / 12)],
        ![1 / 12, 1 / 12, -(1 / 12), 0],
        ![1 / 12, -(1 / 12), 0, -(1 / 12)]]
  have hAvgEq :
      ((1 / 12 : ℝ) •
        ∑ t : Fin 12,
          cmlpCoxeterMat12 ^ t.val * acqbFrameTraceless 0 * (cmlpCoxeterMat12 ^ t.val)ᵀ) =
      target := by
    have hSumSplit := cmlp_sum_fin12_half
      (fun n => cmlpCoxeterMat12 ^ n * acqbFrameTraceless 0 * (cmlpCoxeterMat12 ^ n)ᵀ)
      (fun n => by rw [hNegPow, hConjNeg])
    rw [hSumSplit]
    ext i j
    rw [Matrix.smul_apply, smul_eq_mul]
    simp only [Matrix.add_apply, hCol0]
    simp only [hOrthPow]
    simp only [Matrix.one_apply, pow_zero, pow_one,
      cmlp_coxeter_p2, cmlp_coxeter_p3, cmlp_coxeter_p4, cmlp_coxeter_p5]
    fin_cases i <;> fin_cases j <;>
      simp [target, cmlpCoxeterMat12, cmlpCoxP2, cmlpCoxP3, cmlpCoxP4, cmlpCoxP5] <;> norm_num
  rw [hAvgEq]
  unfold acqbFrobSq4
  simp [target, Fin.sum_univ_four]
  norm_num

/-- Headline Theorem 1 (Non-Abelian `A_4 ≅ 2T / {+-1}` Regular-Representation Ward Identity &
    Explicit Separation from Cyclic `C_12` Orbits):
    1. Exact isospectrality: for ANY invertible conjugator `(W, Winv)` and ANY matrix `U`, every
       conjugated power satisfies `(W U Winv)^k = W U^k Winv` and `Tr((W U Winv)^k) = Tr(U^k)`.
    2. Exact non-abelian `A_4 ≅ 2T / {+-1}` group structure on the 12 Hurwitz frames: `cmlpA4Mul`
       is associative with identity `0`, exact inverses, strict transitivity (`cmlpA4Mul f 0 = f`),
       strict non-abelianity (`∃ g h, g * h ≠ h * g`), maximum element order `3` (proving
       `A_4 ≇ Z_12`), and exact projective Hurwitz homomorphism
       `L(u_g) * L(u_f) = s(g, f) • L(u_{g * f})` with `s(g, f)^2 = 1`.
    3. Honest non-abelian `A_4` regular-representation Ward identity: for ANY orthogonal family
       `V : Fin 12 -> Matrix (Fin 4) (Fin 4) R`, ANY frame family `H` and perturbation `δH`
       equivariant under the left-regular `A_4` action `L_g (x) V_g`
       (`H (cmlpA4Mul g f) = V g * H f * (V g)^T` and `δH (cmlpA4Mul g f) = V g * δH f * (V g)^T`),
       and ANY orthogonally invariant scalar weight functional `w`, EVERY frame operator
       `H f + δH f` has identical trace moments and Frobenius norm to `H 0 + δH 0`, forces
       strictly equal weights `w (H f + δH f) = w (H 0 + δH 0)` (`eps = 0`), and annihilates the
       matching `A_4` Hurwitz traceless quadrupole (`acqbTracelessTensor = 0` and `acqbFrobSq4 = 0`)
       to all orders, with zero conflation between non-abelian `A_4` and cyclic `Z_12`.
    4. Explicit separation from cyclic `C_12`: while `cmlpCoxeterMat12` is orthogonal of order `12`
       (`C_12^6 = -1`, `C_12^12 = 1`), its true cyclic orbit `C_12^t e_0` leaves strictly nonzero
       traceless quadrupole Frobenius squared `1 / 12` (matching Theorem 5 with zero contradiction). -/
theorem thm_cmlp_discrete_conjugacy_forces_equal_step_weights_and_ward_zero :
    (∀ {n : ℕ} (W Winv U : Matrix (Fin n) (Fin n) ℝ) (k : ℕ),
      Winv * W = 1 → W * Winv = 1 →
      (W * U * Winv) ^ k = W * U ^ k * Winv ∧
      Matrix.trace ((W * U * Winv) ^ k) = Matrix.trace (U ^ k)) ∧
    ((∀ g f h : Fin 12, cmlpA4Mul (cmlpA4Mul g f) h = cmlpA4Mul g (cmlpA4Mul f h)) ∧
      (∀ f : Fin 12, cmlpA4Mul 0 f = f ∧ cmlpA4Mul f 0 = f) ∧
      (∀ g : Fin 12, ∃ ginv : Fin 12, cmlpA4Mul ginv g = 0 ∧ cmlpA4Mul g ginv = 0) ∧
      (∃ g h : Fin 12, cmlpA4Mul g h ≠ cmlpA4Mul h g) ∧
      (∀ g : Fin 12, cmlpA4Mul g (cmlpA4Mul g g) = 0 ∨ cmlpA4Mul g g = 0) ∧
      (∀ g f : Fin 12,
        cmlpHurwitzMat g * cmlpHurwitzMat f =
          (cmlpA4Sign g f : ℝ) • cmlpHurwitzMat (cmlpA4Mul g f) ∧
        (cmlpA4Sign g f : ℝ) ^ 2 = 1)) ∧
    (∀ (V : Fin 12 → Matrix (Fin 4) (Fin 4) ℝ)
      (H δH : Fin 12 → Matrix (Fin 4) (Fin 4) ℝ)
      (w : Matrix (Fin 4) (Fin 4) ℝ → ℝ),
      (∀ g : Fin 12, (V g)ᵀ * V g = 1 ∧ V g * (V g)ᵀ = 1) →
      (∀ g f : Fin 12, H (cmlpA4Mul g f) = V g * H f * (V g)ᵀ) →
      (∀ g f : Fin 12, δH (cmlpA4Mul g f) = V g * δH f * (V g)ᵀ) →
      (∀ (R M : Matrix (Fin 4) (Fin 4) ℝ), Rᵀ * R = 1 → R * Rᵀ = 1 → w (R * M * Rᵀ) = w M) →
      (∀ f : Fin 12, ∀ k : ℕ,
        Matrix.trace ((H f + δH f) ^ k) = Matrix.trace ((H 0 + δH 0) ^ k) ∧
        acqbFrobSq4 (H f + δH f) = acqbFrobSq4 (H 0 + δH 0) ∧
        w (H f + δH f) = w (H 0 + δH 0)) ∧
      acqbTracelessTensor (fun f => w (H f + δH f)) = 0 ∧
      acqbFrobSq4 (acqbTracelessTensor (fun f => w (H f + δH f))) = 0) ∧
    (cmlpCoxeterMat12ᵀ * cmlpCoxeterMat12 = 1 ∧
      cmlpCoxeterMat12 * cmlpCoxeterMat12ᵀ = 1 ∧
      cmlpCoxeterMat12 ^ 6 = -1 ∧
      cmlpCoxeterMat12 ^ 12 = 1 ∧
      acqbFrobSq4
          ((1 / 12 : ℝ) •
            ∑ t : Fin 12,
              cmlpCoxeterMat12 ^ t.val * acqbFrameTraceless 0 * (cmlpCoxeterMat12 ^ t.val)ᵀ) =
        1 / 12) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro n W Winv U k hL hR
    exact ⟨cmlp_pow_conj W Winv U hL hR k, cmlp_trace_conj_pow W Winv U hL hR k⟩
  · exact ⟨cmlp_a4_group_axioms.1,
      cmlp_a4_group_axioms.2.1,
      cmlp_a4_group_axioms.2.2.1,
      cmlp_a4_group_axioms.2.2.2.1,
      cmlp_a4_group_axioms.2.2.2.2.1,
      cmlp_hurwitzMat_mul⟩
  · intro V H δH w hV hH hD hW
    have hPoint : ∀ f : Fin 12, ∀ k : ℕ,
        Matrix.trace ((H f + δH f) ^ k) = Matrix.trace ((H 0 + δH 0) ^ k) ∧
        acqbFrobSq4 (H f + δH f) = acqbFrobSq4 (H 0 + δH 0) ∧
        w (H f + δH f) = w (H 0 + δH 0) := by
      intro f k
      have hMul0 : cmlpA4Mul f 0 = f := (cmlp_a4_group_axioms.2.1 f).2
      have hH0 : H f = V f * H 0 * (V f)ᵀ := by simpa [hMul0] using hH f 0
      have hD0 : δH f = V f * δH 0 * (V f)ᵀ := by simpa [hMul0] using hD f 0
      have hFf : H f + δH f = V f * (H 0 + δH 0) * (V f)ᵀ := by
        rw [hH0, hD0, mul_add, add_mul]
      have hVf := hV f
      refine ⟨?_, ?_, ?_⟩
      · rw [hFf]
        exact cmlp_trace_conj_pow (V f) (V f)ᵀ (H 0 + δH 0) hVf.1 hVf.2 k
      · rw [hFf]
        exact cmlp_frobSq4_orth_conj (V f) (H 0 + δH 0) hVf.1
      · rw [hFf]
        exact hW (V f) (H 0 + δH 0) hVf.1 hVf.2
    have hConst : (fun f : Fin 12 => w (H f + δH f)) = (fun _ => w (H 0 + δH 0)) := by
      funext f
      exact (hPoint f 0).2.2
    refine ⟨hPoint, ?_, ?_⟩
    · rw [hConst]
      exact (cmlp_const_traceless_zero _).1
    · rw [hConst]
      exact (cmlp_const_traceless_zero _).2
  · exact ⟨cmlp_coxeterMat12_props.1,
      cmlp_coxeterMat12_props.2.1,
      cmlp_coxeterMat12_props.2.2.1,
      cmlp_coxeterMat12_props.2.2.2,
      cmlp_coxeter12_rank2_one_twelfth⟩

/-! ## Section 2: Purely Local 12 / 144 Single-Bond Unitary Odometer Bijection -/

/-- Bank A local 12-state unitary cyclic orientation `f_x(t) = (f0 + t) mod 12`. -/
def cmlpBankA (f0 : Fin 12) (t : ℕ) : Fin 12 :=
  ⟨(f0.val + t) % 12, Nat.mod_lt _ (by decide)⟩

/-- Bank B local 144-state unitary odometer orientation `f_y(t) = (g + g/12) mod 12` where
    `g = (g0 + t) mod 144`. -/
def cmlpBankB (g0 : Fin 144) (t : ℕ) : Fin 12 :=
  let g := (g0.val + t) % 144
  ⟨(g + g / 12) % 12, Nat.mod_lt _ (by decide)⟩

/-- Explicit bijection `Fin 144 ≃ Fin 12 × Fin 12` for arbitrary asynchronous offsets `(f0, g0)`. -/
def cmlpOdometer2Equiv (f0 : Fin 12) (g0 : Fin 144) : Fin 144 ≃ Fin 12 × Fin 12 where
  toFun t := (cmlpBankA f0 t.val, cmlpBankB g0 t.val)
  invFun p :=
    let r := (p.1.val + 12 - f0.val + g0.val % 12) % 12
    let q := (p.2.val + 12 - r) % 12
    let u := 12 * q + r
    ⟨(u + 144 - g0.val) % 144, Nat.mod_lt _ (by decide)⟩
  left_inv t := by
    apply Fin.ext
    dsimp only [cmlpBankA, cmlpBankB]
    have ht : t.val < 144 := t.isLt
    have hf : f0.val < 12 := f0.isLt
    have hg : g0.val < 144 := g0.isLt
    omega
  right_inv p := by
    rcases p with ⟨a, b⟩
    apply Prod.ext <;> apply Fin.ext
    · dsimp only [cmlpBankA]
      have ha : a.val < 12 := a.isLt
      have hb : b.val < 12 := b.isLt
      have hf : f0.val < 12 := f0.isLt
      have hg : g0.val < 144 := g0.isLt
      omega
    · dsimp only [cmlpBankB]
      have ha : a.val < 12 := a.isLt
      have hb : b.val < 12 := b.isLt
      have hf : f0.val < 12 := f0.isLt
      have hg : g0.val < 144 := g0.isLt
      omega

/-- Headline Theorem 2 (Single-Bond Local `12 / 144` Unitary Odometer Bijection Across All
    `1,728` Asynchronous Offsets):
    For EVERY arbitrary asynchronous initial pair `(f0 : Fin 12, g0 : Fin 144)` with zero
    inter-dock communication and zero global clock:
    1. `t : Fin 144 |-> (cmlpBankA f0 t, cmlpBankB g0 t)` is a strict bijection onto
       `Fin 12 × Fin 12`.
    2. Every single pair `(a, b) : Fin 12 × Fin 12` is visited EXACTLY ONCE in every 144-beat
       super-epoch.
    3. For ANY `144`-pair cross-dock 1-loop tensor family `C : Fin 12 -> Fin 12 -> Matrix (Fin 4) (Fin 4) R`,
       the single-bond 144-beat odometer sum equals the exact uniform `144`-pair sum
       `∑ a, ∑ b, C a b`, annihilating cross-site phase-lock on ONE isolated bond with zero spatial
       disorder. -/
theorem thm_cmlp_local_12_144_odometer_bijection_all_async_offsets :
    (∀ (f0 : Fin 12) (g0 : Fin 144),
      Function.Bijective (fun t : Fin 144 => (cmlpBankA f0 t.val, cmlpBankB g0 t.val))) ∧
    (∀ (f0 : Fin 12) (g0 : Fin 144) (a b : Fin 12),
      (∑ t : Fin 144,
        if cmlpBankA f0 t.val = a ∧ cmlpBankB g0 t.val = b then (1 : ℕ) else 0) = 1) ∧
    (∀ (f0 : Fin 12) (g0 : Fin 144) (C : Fin 12 → Fin 12 → Matrix (Fin 4) (Fin 4) ℝ),
      (∑ t : Fin 144, C (cmlpBankA f0 t.val) (cmlpBankB g0 t.val)) =
        ∑ a : Fin 12, ∑ b : Fin 12, C a b) := by
  refine ⟨fun f0 g0 => (cmlpOdometer2Equiv f0 g0).bijective, ?_, ?_⟩
  · intro f0 g0 a b
    let t0 : Fin 144 := (cmlpOdometer2Equiv f0 g0).symm (a, b)
    rw [Finset.sum_eq_single t0]
    · have hHit : cmlpOdometer2Equiv f0 g0 t0 = (a, b) :=
        (cmlpOdometer2Equiv f0 g0).apply_symm_apply (a, b)
      have hA : cmlpBankA f0 t0.val = a := congrArg Prod.fst hHit
      have hB : cmlpBankB g0 t0.val = b := congrArg Prod.snd hHit
      simp [hA, hB]
    · intro t _ hne
      have hNePair : ¬ (cmlpBankA f0 t.val = a ∧ cmlpBankB g0 t.val = b) := by
        intro ⟨hA, hB⟩
        apply hne
        have hEq : cmlpOdometer2Equiv f0 g0 t = (a, b) := Prod.ext hA hB
        calc
          t = (cmlpOdometer2Equiv f0 g0).symm (cmlpOdometer2Equiv f0 g0 t) :=
            ((cmlpOdometer2Equiv f0 g0).symm_apply_apply t).symm
          _ = t0 := by rw [hEq]
      simp [hNePair]
    · intro hAbs
      exact absurd (Finset.mem_univ t0) hAbs
  · intro f0 g0 C
    have hComp :
        (∑ t : Fin 144, C (cmlpBankA f0 t.val) (cmlpBankB g0 t.val)) =
          ∑ p : Fin 12 × Fin 12, C p.1 p.2 := by
      change (∑ t : Fin 144, (fun p : Fin 12 × Fin 12 => C p.1 p.2) (cmlpOdometer2Equiv f0 g0 t)) =
        ∑ p : Fin 12 × Fin 12, C p.1 p.2
      exact Equiv.sum_comp (cmlpOdometer2Equiv f0 g0) (fun p => C p.1 p.2)
    rw [hComp, Fintype.sum_prod_type]

/-! ## Section 3: Purely Local 12 / 144 / 1,728 Three-Bank Unitary Odometer Bijection -/

/-- Bank C local 1,728-state unitary odometer orientation `f_z(t) = (h + h/12 + h/144) mod 12`
    where `h = (h0 + t) mod 1728`. -/
def cmlpBankC (h0 : Fin 1728) (t : ℕ) : Fin 12 :=
  let h := (h0.val + t) % 1728
  ⟨(h + h / 12 + h / 144) % 12, Nat.mod_lt _ (by decide)⟩

private theorem cmlp_bankA_mod144 (f0 : Fin 12) (t : ℕ) :
    cmlpBankA f0 t = cmlpBankA f0 (t % 144) := by
  apply Fin.ext
  change (f0.val + t) % 12 = (f0.val + t % 144) % 12
  omega

private theorem cmlp_bankB_mod144 (g0 : Fin 144) (t : ℕ) :
    cmlpBankB g0 t = cmlpBankB g0 (t % 144) := by
  apply Fin.ext
  dsimp only [cmlpBankB]
  have hMod : (g0.val + t) % 144 = (g0.val + t % 144) % 144 := by omega
  rw [hMod]

private theorem cmlp_bankC_shift144 (h0 : Fin 1728) (s m : ℕ) :
    (cmlpBankC h0 (144 * m + s)).val =
      (((h0.val + s) % 1728 + ((h0.val + s) % 1728) / 12 +
        ((h0.val + s) % 1728) / 144) % 12 + m) % 12 := by
  dsimp only [cmlpBankC]
  omega

/-- Explicit bijection `Fin 1728 ≃ Fin 12 × Fin 12 × Fin 12` for ALL arbitrary asynchronous
    initial offsets `(f0, g0, h0)`. -/
def cmlpOdometer3Equiv (f0 : Fin 12) (g0 : Fin 144) (h0 : Fin 1728) :
    Fin 1728 ≃ Fin 12 × Fin 12 × Fin 12 where
  toFun t := (cmlpBankA f0 t.val, cmlpBankB g0 t.val, cmlpBankC h0 t.val)
  invFun p :=
    let s := (cmlpOdometer2Equiv f0 g0).symm (p.1, p.2.1)
    let base := (h0.val + s.val) % 1728
    let c0 := (base + base / 12 + base / 144) % 12
    let m := (p.2.2.val + 12 - c0) % 12
    ⟨144 * m + s.val, by
      have hs : s.val < 144 := s.isLt
      have hm : m < 12 := Nat.mod_lt _ (by decide)
      omega⟩
  left_inv t := by
    apply Fin.ext
    let sT : Fin 144 := ⟨t.val % 144, Nat.mod_lt _ (by decide)⟩
    have hPairEq :
        (cmlpBankA f0 t.val, cmlpBankB g0 t.val) = cmlpOdometer2Equiv f0 g0 sT := by
      apply Prod.ext
      · exact cmlp_bankA_mod144 f0 t.val
      · exact cmlp_bankB_mod144 g0 t.val
    have hSymEq :
        (cmlpOdometer2Equiv f0 g0).symm (cmlpBankA f0 t.val, cmlpBankB g0 t.val) = sT := by
      rw [hPairEq]
      exact (cmlpOdometer2Equiv f0 g0).symm_apply_apply sT
    dsimp only
    rw [hSymEq]
    have hDecomp : t.val = 144 * (t.val / 144) + sT.val := by
      change t.val = 144 * (t.val / 144) + t.val % 144
      omega
    have hC := cmlp_bankC_shift144 h0 sT.val (t.val / 144)
    rw [← hDecomp] at hC
    rw [hC]
    have ht : t.val < 1728 := t.isLt
    change 144 *
        ((((((h0.val + t.val % 144) % 1728 + ((h0.val + t.val % 144) % 1728) / 12 +
            ((h0.val + t.val % 144) % 1728) / 144) % 12 + t.val / 144) % 12 + 12 -
          ((h0.val + t.val % 144) % 1728 + ((h0.val + t.val % 144) % 1728) / 12 +
            ((h0.val + t.val % 144) % 1728) / 144) % 12) % 12)) + t.val % 144 = t.val
    omega
  right_inv p := by
    rcases p with ⟨a, b, c⟩
    let s := (cmlpOdometer2Equiv f0 g0).symm (a, b)
    let base := (h0.val + s.val) % 1728
    let c0 := (base + base / 12 + base / 144) % 12
    let m := (c.val + 12 - c0) % 12
    have hHit : cmlpOdometer2Equiv f0 g0 s = (a, b) :=
      (cmlpOdometer2Equiv f0 g0).apply_symm_apply (a, b)
    have hModS : (144 * m + s.val) % 144 = s.val := by
      have hs : s.val < 144 := s.isLt
      omega
    apply Prod.ext
    · change cmlpBankA f0 (144 * m + s.val) = a
      rw [cmlp_bankA_mod144, hModS]
      exact congrArg Prod.fst hHit
    · apply Prod.ext
      · change cmlpBankB g0 (144 * m + s.val) = b
        rw [cmlp_bankB_mod144, hModS]
        exact congrArg Prod.snd hHit
      · apply Fin.ext
        change (cmlpBankC h0 (144 * m + s.val)).val = c.val
        rw [cmlp_bankC_shift144 h0 s.val m]
        have hc : c.val < 12 := c.isLt
        dsimp only [m, c0, base]
        omega

/-- Headline Theorem 3 (Three-Bank `12 / 144 / 1,728` Unitary Odometer Bijection & Pairwise
    Marginals):
    For EVERY arbitrary asynchronous initial triple `(f0 : Fin 12, g0 : Fin 144, h0 : Fin 1728)`:
    1. `t : Fin 1728 |-> (A t, B t, C t)` is a strict bijection onto `Fin 12 × Fin 12 × Fin 12`.
    2. Every single triple `(a, b, c)` is visited EXACTLY ONCE in every 1,728-beat super-epoch.
    3. For ANY 3-vertex 2-loop tensor family `T : Fin 12 -> Fin 12 -> Fin 12 -> Matrix (Fin 4) (Fin 4) R`,
       the 1,728-beat single-triangle odometer sum equals `∑ a, ∑ b, ∑ c, T a b c`.
    4. Every pairwise marginal `(A, B)`, `(A, C)`, and `(B, C)` visits every pair in
       `Fin 12 × Fin 12` with exact uniform multiplicity `12`. -/
theorem thm_cmlp_three_bank_1728_odometer_bijection :
    (∀ (f0 : Fin 12) (g0 : Fin 144) (h0 : Fin 1728),
      Function.Bijective
        (fun t : Fin 1728 => (cmlpBankA f0 t.val, cmlpBankB g0 t.val, cmlpBankC h0 t.val))) ∧
    (∀ (f0 : Fin 12) (g0 : Fin 144) (h0 : Fin 1728) (a b c : Fin 12),
      (∑ t : Fin 1728,
        if cmlpBankA f0 t.val = a ∧ cmlpBankB g0 t.val = b ∧ cmlpBankC h0 t.val = c
        then (1 : ℕ) else 0) = 1) ∧
    (∀ (f0 : Fin 12) (g0 : Fin 144) (h0 : Fin 1728)
      (T : Fin 12 → Fin 12 → Fin 12 → Matrix (Fin 4) (Fin 4) ℝ),
      (∑ t : Fin 1728, T (cmlpBankA f0 t.val) (cmlpBankB g0 t.val) (cmlpBankC h0 t.val)) =
        ∑ a : Fin 12, ∑ b : Fin 12, ∑ c : Fin 12, T a b c) ∧
    (∀ (f0 : Fin 12) (g0 : Fin 144) (h0 : Fin 1728) (x y : Fin 12),
      (∑ t : Fin 1728, if cmlpBankA f0 t.val = x ∧ cmlpBankB g0 t.val = y then (1 : ℕ) else 0) = 12 ∧
      (∑ t : Fin 1728, if cmlpBankA f0 t.val = x ∧ cmlpBankC h0 t.val = y then (1 : ℕ) else 0) = 12 ∧
      (∑ t : Fin 1728, if cmlpBankB g0 t.val = x ∧ cmlpBankC h0 t.val = y then (1 : ℕ) else 0) = 12) := by
  refine ⟨fun f0 g0 h0 => (cmlpOdometer3Equiv f0 g0 h0).bijective, ?_, ?_, ?_⟩
  · intro f0 g0 h0 a b c
    let t0 : Fin 1728 := (cmlpOdometer3Equiv f0 g0 h0).symm (a, b, c)
    rw [Finset.sum_eq_single t0]
    · have hHit : cmlpOdometer3Equiv f0 g0 h0 t0 = (a, b, c) :=
        (cmlpOdometer3Equiv f0 g0 h0).apply_symm_apply (a, b, c)
      have hA : cmlpBankA f0 t0.val = a := congrArg Prod.fst hHit
      have hBC := congrArg Prod.snd hHit
      have hB : cmlpBankB g0 t0.val = b := congrArg Prod.fst hBC
      have hC : cmlpBankC h0 t0.val = c := congrArg Prod.snd hBC
      simp [hA, hB, hC]
    · intro t _ hne
      have hNe : ¬ (cmlpBankA f0 t.val = a ∧ cmlpBankB g0 t.val = b ∧ cmlpBankC h0 t.val = c) := by
        intro ⟨hA, hB, hC⟩
        apply hne
        have hEq : cmlpOdometer3Equiv f0 g0 h0 t = (a, b, c) := Prod.ext hA (Prod.ext hB hC)
        calc
          t = (cmlpOdometer3Equiv f0 g0 h0).symm (cmlpOdometer3Equiv f0 g0 h0 t) :=
            ((cmlpOdometer3Equiv f0 g0 h0).symm_apply_apply t).symm
          _ = t0 := by rw [hEq]
      simp [hNe]
    · intro hAbs
      exact absurd (Finset.mem_univ t0) hAbs
  · intro f0 g0 h0 T
    have hComp :
        (∑ t : Fin 1728, T (cmlpBankA f0 t.val) (cmlpBankB g0 t.val) (cmlpBankC h0 t.val)) =
          ∑ p : Fin 12 × Fin 12 × Fin 12, T p.1 p.2.1 p.2.2 := by
      change (∑ t : Fin 1728,
        (fun p : Fin 12 × Fin 12 × Fin 12 => T p.1 p.2.1 p.2.2) (cmlpOdometer3Equiv f0 g0 h0 t)) =
        ∑ p : Fin 12 × Fin 12 × Fin 12, T p.1 p.2.1 p.2.2
      exact Equiv.sum_comp (cmlpOdometer3Equiv f0 g0 h0) (fun p => T p.1 p.2.1 p.2.2)
    rw [hComp, Fintype.sum_prod_type]
    refine Finset.sum_congr rfl fun a _ => ?_
    rw [Fintype.sum_prod_type]
  · intro f0 g0 h0 x y
    refine ⟨?_, ?_, ?_⟩
    · have hComp := Equiv.sum_comp (cmlpOdometer3Equiv f0 g0 h0)
        (fun p : Fin 12 × Fin 12 × Fin 12 => if p.1 = x ∧ p.2.1 = y then (1 : ℕ) else 0)
      change (∑ t : Fin 1728,
        (fun p : Fin 12 × Fin 12 × Fin 12 => if p.1 = x ∧ p.2.1 = y then (1 : ℕ) else 0)
          (cmlpOdometer3Equiv f0 g0 h0 t)) = 12
      rw [hComp, Fintype.sum_prod_type]
      simp_rw [Fintype.sum_prod_type]
      rw [Finset.sum_eq_single x]
      · rw [Finset.sum_eq_single y]
        · simp
        · intro b _ hb; simp [hb]
        · intro hAbs; exact absurd (Finset.mem_univ y) hAbs
      · intro a _ ha; simp [ha]
      · intro hAbs; exact absurd (Finset.mem_univ x) hAbs
    · have hComp := Equiv.sum_comp (cmlpOdometer3Equiv f0 g0 h0)
        (fun p : Fin 12 × Fin 12 × Fin 12 => if p.1 = x ∧ p.2.2 = y then (1 : ℕ) else 0)
      change (∑ t : Fin 1728,
        (fun p : Fin 12 × Fin 12 × Fin 12 => if p.1 = x ∧ p.2.2 = y then (1 : ℕ) else 0)
          (cmlpOdometer3Equiv f0 g0 h0 t)) = 12
      rw [hComp, Fintype.sum_prod_type]
      simp_rw [Fintype.sum_prod_type]
      rw [Finset.sum_eq_single x]
      · simp_rw [true_and]
        have hInner : (∑ c : Fin 12, if c = y then (1 : ℕ) else 0) = 1 := by
          rw [Finset.sum_eq_single y]
          · simp
          · intro c _ hc; simp [hc]
          · intro hAbs; exact absurd (Finset.mem_univ y) hAbs
        simp_rw [hInner]
        rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin]
        rfl
      · intro a _ ha; simp [ha]
      · intro hAbs; exact absurd (Finset.mem_univ x) hAbs
    · have hComp := Equiv.sum_comp (cmlpOdometer3Equiv f0 g0 h0)
        (fun p : Fin 12 × Fin 12 × Fin 12 => if p.2.1 = x ∧ p.2.2 = y then (1 : ℕ) else 0)
      change (∑ t : Fin 1728,
        (fun p : Fin 12 × Fin 12 × Fin 12 => if p.2.1 = x ∧ p.2.2 = y then (1 : ℕ) else 0)
          (cmlpOdometer3Equiv f0 g0 h0 t)) = 12
      rw [hComp, Fintype.sum_prod_type]
      simp_rw [Fintype.sum_prod_type]
      have hInner :
          (∑ b : Fin 12, ∑ c : Fin 12, if b = x ∧ c = y then (1 : ℕ) else 0) = 1 := by
        rw [Finset.sum_eq_single x]
        · rw [Finset.sum_eq_single y]
          · simp
          · intro c _ hc; simp [hc]
          · intro hAbs; exact absurd (Finset.mem_univ y) hAbs
        · intro b _ hb; simp [hb]
        · intro hAbs; exact absurd (Finset.mem_univ x) hAbs
      simp_rw [hInner]
      rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin]
      rfl

/-! ## Section 4: All-Order Schur-Hurwitz W(F4)+ Orbit Projection on Arbitrary Symmetric 4x4 Tensors -/

private theorem cmlp_leftQuatMat_orth_det (a b c d : ℝ)
    (hNorm : a ^ 2 + b ^ 2 + c ^ 2 + d ^ 2 = 1) :
    (cmlpLeftQuatMat a b c d)ᵀ * cmlpLeftQuatMat a b c d = 1 ∧
    cmlpLeftQuatMat a b c d * (cmlpLeftQuatMat a b c d)ᵀ = 1 ∧
    (cmlpLeftQuatMat a b c d).det = 1 := by
  refine ⟨?_, ?_, ?_⟩
  · ext i j
    rw [Matrix.mul_apply, Matrix.one_apply, Fin.sum_univ_four]
    simp only [Matrix.transpose_apply]
    fin_cases i <;> fin_cases j <;> simp [cmlpLeftQuatMat] <;> nlinarith
  · ext i j
    rw [Matrix.mul_apply, Matrix.one_apply, Fin.sum_univ_four]
    simp only [Matrix.transpose_apply]
    fin_cases i <;> fin_cases j <;> simp [cmlpLeftQuatMat] <;> nlinarith
  · rw [Matrix.det_succ_row_zero, Fin.sum_univ_four]
    simp [Matrix.det_fin_three, Matrix.submatrix_apply, cmlpLeftQuatMat,
      Fin.succAbove, Fin.lt_def]
    trans (a ^ 2 + b ^ 2 + c ^ 2 + d ^ 2) ^ 2
    · ring
    · rw [hNorm]; norm_num

private theorem cmlp_frameVec_unit_norm (f : Fin 12) :
    acqbFrameVec f 0 ^ 2 + acqbFrameVec f 1 ^ 2 + acqbFrameVec f 2 ^ 2 + acqbFrameVec f 3 ^ 2 =
      1 := by
  fin_cases f <;> simp [acqbFrameVec] <;> norm_num

private theorem cmlp_hurwitzMat_orth_det_col0 (f : Fin 12) :
    (cmlpHurwitzMat f)ᵀ * cmlpHurwitzMat f = 1 ∧
    cmlpHurwitzMat f * (cmlpHurwitzMat f)ᵀ = 1 ∧
    (cmlpHurwitzMat f).det = 1 ∧
    ∀ i : Fin 4, cmlpHurwitzMat f i 0 = acqbFrameVec f i := by
  have hO := cmlp_leftQuatMat_orth_det _ _ _ _ (cmlp_frameVec_unit_norm f)
  refine ⟨hO.1, hO.2.1, hO.2.2, ?_⟩
  intro i
  fin_cases i <;> simp [cmlpHurwitzMat, cmlpLeftQuatMat]

private theorem cmlp_hurwitzInt2_sym_sum_prod :
    ∀ (p q i j : Fin 4),
      (∑ f : Fin 12,
        (cmlpHurwitzInt2 f i p * cmlpHurwitzInt2 f j q +
         cmlpHurwitzInt2 f i q * cmlpHurwitzInt2 f j p)) =
        if i = j ∧ p = q then (24 : ℤ) else 0 := by
  decide

private theorem cmlp_hurwitz_sym_sum_prod (p q i j : Fin 4) :
    (∑ f : Fin 12,
      (cmlpHurwitzMat f i p * cmlpHurwitzMat f j q +
       cmlpHurwitzMat f i q * cmlpHurwitzMat f j p)) =
      if i = j ∧ p = q then (6 : ℝ) else 0 := by
  have hInt :
      ((∑ f : Fin 12,
          (cmlpHurwitzInt2 f i p * cmlpHurwitzInt2 f j q +
           cmlpHurwitzInt2 f i q * cmlpHurwitzInt2 f j p) : ℤ) : ℝ) =
        if i = j ∧ p = q then (24 : ℝ) else 0 := by
    have hZ := cmlp_hurwitzInt2_sym_sum_prod p q i j
    split_ifs with h
    · have hIte : (if i = j ∧ p = q then (24 : ℤ) else 0) = 24 := by simp [h]
      rw [hIte] at hZ
      exact_mod_cast hZ
    · have hIte : (if i = j ∧ p = q then (24 : ℤ) else 0) = 0 := by simp [h]
      rw [hIte] at hZ
      exact_mod_cast hZ
  have hEq :
      (∑ f : Fin 12,
        (cmlpHurwitzMat f i p * cmlpHurwitzMat f j q +
         cmlpHurwitzMat f i q * cmlpHurwitzMat f j p)) =
      ((∑ f : Fin 12,
          (cmlpHurwitzInt2 f i p * cmlpHurwitzInt2 f j q +
           cmlpHurwitzInt2 f i q * cmlpHurwitzInt2 f j p) : ℤ) : ℝ) * (1 / 4 : ℝ) := by
    push_cast
    rw [Finset.sum_mul]
    refine Finset.sum_congr rfl fun f _ => ?_
    simp only [cmlp_hurwitzMat_eq_half_int2]
    ring
  rw [hEq, hInt]
  split_ifs <;> norm_num

private theorem cmlp_hurwitzOrbitAvg_sym_exact (T : Matrix (Fin 4) (Fin 4) ℝ) (hSym : Tᵀ = T) :
    cmlpHurwitzOrbitAvg T = (Matrix.trace T / 4) • (1 : Matrix (Fin 4) (Fin 4) ℝ) := by
  have hT : ∀ p q : Fin 4, T q p = T p q := fun p q => by
    simpa [Matrix.transpose_apply] using congrFun (congrFun hSym p) q
  ext i j
  rw [cmlpHurwitzOrbitAvg, Matrix.smul_apply, Matrix.sum_apply, Matrix.smul_apply,
    Matrix.one_apply, smul_eq_mul, smul_eq_mul]
  simp_rw [cmlp_mat_conj_entry]
  have hSymRewrite :
      (∑ f : Fin 12, ∑ p : Fin 4, ∑ q : Fin 4,
          cmlpHurwitzMat f i p * T p q * cmlpHurwitzMat f j q) =
        (1 / 2 : ℝ) * ∑ p : Fin 4, ∑ q : Fin 4,
          T p q *
            (∑ f : Fin 12,
              (cmlpHurwitzMat f i p * cmlpHurwitzMat f j q +
               cmlpHurwitzMat f i q * cmlpHurwitzMat f j p)) := by
    have hSwap :
        (∑ f : Fin 12, ∑ p : Fin 4, ∑ q : Fin 4,
            cmlpHurwitzMat f i p * T p q * cmlpHurwitzMat f j q) =
          ∑ f : Fin 12, ∑ p : Fin 4, ∑ q : Fin 4,
            cmlpHurwitzMat f i q * T p q * cmlpHurwitzMat f j p := by
      refine Finset.sum_congr rfl fun f _ => ?_
      rw [Finset.sum_comm]
      refine Finset.sum_congr rfl fun p _ => Finset.sum_congr rfl fun q _ => ?_
      rw [hT q p]
    have hDouble :
        2 * (∑ f : Fin 12, ∑ p : Fin 4, ∑ q : Fin 4,
            cmlpHurwitzMat f i p * T p q * cmlpHurwitzMat f j q) =
          ∑ p : Fin 4, ∑ q : Fin 4,
            T p q *
              (∑ f : Fin 12,
                (cmlpHurwitzMat f i p * cmlpHurwitzMat f j q +
                 cmlpHurwitzMat f i q * cmlpHurwitzMat f j p)) := by
      calc
        2 * (∑ f : Fin 12, ∑ p : Fin 4, ∑ q : Fin 4,
            cmlpHurwitzMat f i p * T p q * cmlpHurwitzMat f j q)
            = (∑ f : Fin 12, ∑ p : Fin 4, ∑ q : Fin 4,
                cmlpHurwitzMat f i p * T p q * cmlpHurwitzMat f j q) +
              (∑ f : Fin 12, ∑ p : Fin 4, ∑ q : Fin 4,
                cmlpHurwitzMat f i q * T p q * cmlpHurwitzMat f j p) := by
              rw [two_mul]
              congr 1
        _ = ∑ f : Fin 12, ∑ p : Fin 4, ∑ q : Fin 4,
              T p q * (cmlpHurwitzMat f i p * cmlpHurwitzMat f j q +
                cmlpHurwitzMat f i q * cmlpHurwitzMat f j p) := by
              rw [← Finset.sum_add_distrib]
              refine Finset.sum_congr rfl fun f _ => ?_
              rw [← Finset.sum_add_distrib]
              refine Finset.sum_congr rfl fun p _ => ?_
              rw [← Finset.sum_add_distrib]
              refine Finset.sum_congr rfl fun q _ => ?_
              ring
        _ = ∑ p : Fin 4, ∑ f : Fin 12, ∑ q : Fin 4,
              T p q * (cmlpHurwitzMat f i p * cmlpHurwitzMat f j q +
                cmlpHurwitzMat f i q * cmlpHurwitzMat f j p) := Finset.sum_comm
        _ = ∑ p : Fin 4, ∑ q : Fin 4, ∑ f : Fin 12,
              T p q * (cmlpHurwitzMat f i p * cmlpHurwitzMat f j q +
                cmlpHurwitzMat f i q * cmlpHurwitzMat f j p) := by
              refine Finset.sum_congr rfl fun p _ => Finset.sum_comm
        _ = ∑ p : Fin 4, ∑ q : Fin 4,
              T p q *
                (∑ f : Fin 12,
                  (cmlpHurwitzMat f i p * cmlpHurwitzMat f j q +
                   cmlpHurwitzMat f i q * cmlpHurwitzMat f j p)) := by
              refine Finset.sum_congr rfl fun p _ => Finset.sum_congr rfl fun q _ => ?_
              rw [Finset.mul_sum]
    linarith
  rw [hSymRewrite]
  simp_rw [cmlp_hurwitz_sym_sum_prod]
  by_cases hij : i = j
  · subst hij
    simp only [true_and, ↓reduceIte, mul_one]
    have hInner : ∀ p : Fin 4, (∑ q : Fin 4, T p q * if p = q then (6 : ℝ) else 0) = T p p * 6 := by
      intro p
      rw [Finset.sum_eq_single p]
      · simp
      · intro q _ hqp; simp [Ne.symm hqp]
      · intro hAbs; exact absurd (Finset.mem_univ p) hAbs
    simp_rw [hInner, ← Finset.sum_mul]
    rw [Matrix.trace]
    simp only [Matrix.diag]
    ring
  · simp only [hij, false_and, ↓reduceIte, mul_zero, Finset.sum_const_zero]

private theorem cmlp_hurwitz_i4_tri (f : Fin 12) (k : Fin 4 → ℝ) :
    acqbI4 (cmlpHurwitzMat f *ᵥ k) =
      if f.val < 4 then acqbI4 k
      else if f.val < 8 then acqbI4 (acqbHNeg k)
      else acqbI4 (acqbHPos k) := by
  by_cases h0 : f = 0
  · subst h0
    simp [acqbI4, Matrix.mulVec, dotProduct, cmlpHurwitzMat, cmlpLeftQuatMat,
      acqbFrameVec, Fin.sum_univ_four]
  · fin_cases f
    · exact absurd rfl h0
    all_goals
      simp only [acqbI4, acqbHPos, acqbHNeg, Matrix.mulVec, dotProduct, cmlpHurwitzMat,
        cmlpLeftQuatMat, acqbFrameVec, Fin.sum_univ_four, Matrix.of_apply]
      simp
      ring

private theorem cmlp_hurwitz_quartic_iso (k : Fin 4 → ℝ) :
    (∑ f : Fin 12, acqbI4 (cmlpHurwitzMat f *ᵥ k)) = 6 * (acqbNormSq4 k) ^ 2 := by
  simp_rw [cmlp_hurwitz_i4_tri]
  have hSum :
      (∑ f : Fin 12,
        if f.val < 4 then acqbI4 k
        else if f.val < 8 then acqbI4 (acqbHNeg k)
        else acqbI4 (acqbHPos k)) =
      4 * (acqbI4 k + acqbI4 (acqbHPos k) + acqbI4 (acqbHNeg k)) := by
    simp [Fin.sum_univ_succ]
    ring
  rw [hSum, thm_acqb_balanced_permutation_epoch_zero_imbalance.2.2.2 k]
  ring

/-- Headline Theorem 4 (All-Order `W(F_4)^+` Hurwitz Orbit Rank-2 Quadrupole Annihilation):
    1. All 12 Hurwitz matrices `R_f = cmlpHurwitzMat f` (`2T / {+-1} subset W(F_4)^+`) are proper
       orthogonal (`R_f^T R_f = R_f R_f^T = 1`, `det R_f = 1`) and satisfy `R_f e_0 = u_f`.
    2. All-order rank-2 annihilation: for EVERY symmetric `4 x 4` tensor `T` (`T^T = T`, at 1-loop,
       2-loop, n-loop, or non-perturbative), `(1 / 12) • ∑_f R_f T R_f^T = (Tr(T) / 4) I_4`
       identically, with zero traceless quadrupole and zero Frobenius norm squared.
    3. Multi-vertex all-order corollary: ANY symmetric `4 x 4` tensor `S` (such as a `144`-pair or
       `1,728`-triple odometer sum of covariant multi-loop tensors) that is invariant under the 12
       Hurwitz rotations (`∀ f, R_f S R_f^T = S`) equals `(Tr(S) / 4) I_4` identically.
    4. Exact rank-4 quartic isotropy across the 12 Hurwitz frames:
       `∑_{f : Fin 12} I_4(R_f k) = 6 |k|^4` for every `k : Fin 4 -> R`. -/
theorem thm_cmlp_all_order_wf4_orbit_annihilates_rank2_quadrupole :
    (∀ f : Fin 12,
      (cmlpHurwitzMat f)ᵀ * cmlpHurwitzMat f = 1 ∧
      cmlpHurwitzMat f * (cmlpHurwitzMat f)ᵀ = 1 ∧
      (cmlpHurwitzMat f).det = 1 ∧
      ∀ i : Fin 4, cmlpHurwitzMat f i 0 = acqbFrameVec f i) ∧
    (∀ T : Matrix (Fin 4) (Fin 4) ℝ, Tᵀ = T →
      cmlpHurwitzOrbitAvg T = (Matrix.trace T / 4) • (1 : Matrix (Fin 4) (Fin 4) ℝ) ∧
      cmlpHurwitzOrbitAvg T - (Matrix.trace T / 4) • (1 : Matrix (Fin 4) (Fin 4) ℝ) = 0 ∧
      acqbFrobSq4 (cmlpHurwitzOrbitAvg T - (Matrix.trace T / 4) • (1 : Matrix (Fin 4) (Fin 4) ℝ)) =
        0) ∧
    (∀ S : Matrix (Fin 4) (Fin 4) ℝ, Sᵀ = S →
      (∀ f : Fin 12, cmlpHurwitzMat f * S * (cmlpHurwitzMat f)ᵀ = S) →
      S = (Matrix.trace S / 4) • (1 : Matrix (Fin 4) (Fin 4) ℝ)) ∧
    (∀ k : Fin 4 → ℝ,
      (∑ f : Fin 12, acqbI4 (cmlpHurwitzMat f *ᵥ k)) = 6 * (acqbNormSq4 k) ^ 2) := by
  refine ⟨cmlp_hurwitzMat_orth_det_col0, ?_, ?_, cmlp_hurwitz_quartic_iso⟩
  · intro T hSym
    have hAvg := cmlp_hurwitzOrbitAvg_sym_exact T hSym
    have hZero :
        cmlpHurwitzOrbitAvg T - (Matrix.trace T / 4) • (1 : Matrix (Fin 4) (Fin 4) ℝ) = 0 := by
      rw [hAvg, sub_self]
    refine ⟨hAvg, hZero, ?_⟩
    rw [hZero]
    unfold acqbFrobSq4
    simp
  · intro S hSym hInv
    have hEqAvg : cmlpHurwitzOrbitAvg S = S := by
      unfold cmlpHurwitzOrbitAvg
      simp_rw [hInv]
      rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, ← Nat.cast_smul_eq_nsmul ℝ]
      ext i j
      rw [Matrix.smul_apply, Matrix.smul_apply, smul_eq_mul, smul_eq_mul]
      ring
    calc
      S = cmlpHurwitzOrbitAvg S := hEqAvg.symm
      _ = (Matrix.trace S / 4) • (1 : Matrix (Fin 4) (Fin 4) ℝ) :=
        cmlp_hurwitzOrbitAvg_sym_exact S hSym

/-! ## Section 5: Bare-Rule Origin: Exact `|V_1>` Vacuum Obstruction vs Zero-Extra-Bit W(F4)+ Twists -/

/-- The 24 exact `D_4` root vectors `±e_i ± e_j` (`i < j`) matching `code/rule/bare-beat.ts`. -/
def cmlpD4Root (s : Fin 24) : Fin 4 → ℤ :=
  match s.val with
  | 0 => ![1, 1, 0, 0]
  | 1 => ![1, -1, 0, 0]
  | 2 => ![-1, 1, 0, 0]
  | 3 => ![-1, -1, 0, 0]
  | 4 => ![1, 0, 1, 0]
  | 5 => ![1, 0, -1, 0]
  | 6 => ![-1, 0, 1, 0]
  | 7 => ![-1, 0, -1, 0]
  | 8 => ![1, 0, 0, 1]
  | 9 => ![1, 0, 0, -1]
  | 10 => ![-1, 0, 0, 1]
  | 11 => ![-1, 0, 0, -1]
  | 12 => ![0, 1, 1, 0]
  | 13 => ![0, 1, -1, 0]
  | 14 => ![0, -1, 1, 0]
  | 15 => ![0, -1, -1, 0]
  | 16 => ![0, 1, 0, 1]
  | 17 => ![0, 1, 0, -1]
  | 18 => ![0, -1, 0, 1]
  | 19 => ![0, -1, 0, -1]
  | 20 => ![0, 0, 1, 1]
  | 21 => ![0, 0, 1, -1]
  | 22 => ![0, 0, -1, 1]
  | _ => ![0, 0, -1, -1]

/-- Exact integer inner product between two `D_4` roots. -/
def cmlpD4Dot (a b : Fin 24) : ℤ :=
  ∑ i : Fin 4, cmlpD4Root a i * cmlpD4Root b i

/-- Exact antipodal slot involution `opp(r) = -r` on `Fin 24` (`s |-> s XOR 3`). -/
def cmlpOppSlot (s : Fin 24) : Fin 24 :=
  ⟨4 * (s.val / 4) + (3 - s.val % 4), by omega⟩

/-- Exact `Fin 24` port action of the `F_4` Coxeter element `C_12` on the 24 `D_4` roots. -/
def cmlpCoxeter12Fun (s : Fin 24) : Fin 24 :=
  match s.val with
  | 0 => ⟨4, by decide⟩
  | 1 => ⟨18, by decide⟩
  | 2 => ⟨17, by decide⟩
  | 3 => ⟨7, by decide⟩
  | 4 => ⟨8, by decide⟩
  | 5 => ⟨14, by decide⟩
  | 6 => ⟨13, by decide⟩
  | 7 => ⟨11, by decide⟩
  | 8 => ⟨1, by decide⟩
  | 9 => ⟨20, by decide⟩
  | 10 => ⟨23, by decide⟩
  | 11 => ⟨2, by decide⟩
  | 12 => ⟨0, by decide⟩
  | 13 => ⟨21, by decide⟩
  | 14 => ⟨22, by decide⟩
  | 15 => ⟨3, by decide⟩
  | 16 => ⟨9, by decide⟩
  | 17 => ⟨12, by decide⟩
  | 18 => ⟨15, by decide⟩
  | 19 => ⟨10, by decide⟩
  | 20 => ⟨5, by decide⟩
  | 21 => ⟨16, by decide⟩
  | 22 => ⟨19, by decide⟩
  | _ => ⟨6, by decide⟩

/-- Exact inverse of `cmlpCoxeter12Fun` on `Fin 24`. -/
def cmlpCoxeter12InvFun (s : Fin 24) : Fin 24 :=
  match s.val with
  | 0 => ⟨12, by decide⟩
  | 1 => ⟨8, by decide⟩
  | 2 => ⟨11, by decide⟩
  | 3 => ⟨15, by decide⟩
  | 4 => ⟨0, by decide⟩
  | 5 => ⟨20, by decide⟩
  | 6 => ⟨23, by decide⟩
  | 7 => ⟨3, by decide⟩
  | 8 => ⟨4, by decide⟩
  | 9 => ⟨16, by decide⟩
  | 10 => ⟨19, by decide⟩
  | 11 => ⟨7, by decide⟩
  | 12 => ⟨17, by decide⟩
  | 13 => ⟨6, by decide⟩
  | 14 => ⟨5, by decide⟩
  | 15 => ⟨18, by decide⟩
  | 16 => ⟨21, by decide⟩
  | 17 => ⟨2, by decide⟩
  | 18 => ⟨1, by decide⟩
  | 19 => ⟨22, by decide⟩
  | 20 => ⟨9, by decide⟩
  | 21 => ⟨13, by decide⟩
  | 22 => ⟨14, by decide⟩
  | _ => ⟨10, by decide⟩

/-- `F_4` Coxeter port permutation `C_12 : Equiv.Perm (Fin 24)`. -/
def cmlpCoxeterPerm12 : Equiv.Perm (Fin 24) where
  toFun := cmlpCoxeter12Fun
  invFun := cmlpCoxeter12InvFun
  left_inv := by decide
  right_inv := by decide

/-- Exact `Fin 24` port action of the order-8 `B_8 in W(F_4)^+` signed cyclic shift
    `(x0, x1, x2, x3) |-> (-x3, x0, x1, x2)` on the 24 `D_4` roots. -/
def cmlpB8Fun (s : Fin 24) : Fin 24 :=
  match s.val with
  | 0 => ⟨12, by decide⟩
  | 1 => ⟨13, by decide⟩
  | 2 => ⟨14, by decide⟩
  | 3 => ⟨15, by decide⟩
  | 4 => ⟨16, by decide⟩
  | 5 => ⟨17, by decide⟩
  | 6 => ⟨18, by decide⟩
  | 7 => ⟨19, by decide⟩
  | 8 => ⟨2, by decide⟩
  | 9 => ⟨0, by decide⟩
  | 10 => ⟨3, by decide⟩
  | 11 => ⟨1, by decide⟩
  | 12 => ⟨20, by decide⟩
  | 13 => ⟨21, by decide⟩
  | 14 => ⟨22, by decide⟩
  | 15 => ⟨23, by decide⟩
  | 16 => ⟨6, by decide⟩
  | 17 => ⟨4, by decide⟩
  | 18 => ⟨7, by decide⟩
  | 19 => ⟨5, by decide⟩
  | 20 => ⟨10, by decide⟩
  | 21 => ⟨8, by decide⟩
  | 22 => ⟨11, by decide⟩
  | _ => ⟨9, by decide⟩

/-- Exact inverse of `cmlpB8Fun` on `Fin 24`. -/
def cmlpB8InvFun (s : Fin 24) : Fin 24 :=
  match s.val with
  | 0 => ⟨9, by decide⟩
  | 1 => ⟨11, by decide⟩
  | 2 => ⟨8, by decide⟩
  | 3 => ⟨10, by decide⟩
  | 4 => ⟨17, by decide⟩
  | 5 => ⟨19, by decide⟩
  | 6 => ⟨16, by decide⟩
  | 7 => ⟨18, by decide⟩
  | 8 => ⟨21, by decide⟩
  | 9 => ⟨23, by decide⟩
  | 10 => ⟨20, by decide⟩
  | 11 => ⟨22, by decide⟩
  | 12 => ⟨0, by decide⟩
  | 13 => ⟨1, by decide⟩
  | 14 => ⟨2, by decide⟩
  | 15 => ⟨3, by decide⟩
  | 16 => ⟨4, by decide⟩
  | 17 => ⟨5, by decide⟩
  | 18 => ⟨6, by decide⟩
  | 19 => ⟨7, by decide⟩
  | 20 => ⟨12, by decide⟩
  | 21 => ⟨13, by decide⟩
  | 22 => ⟨14, by decide⟩
  | _ => ⟨15, by decide⟩

/-- Order-8 `W(F_4)^+` port permutation `B_8 : Equiv.Perm (Fin 24)`. -/
def cmlpB8Perm : Equiv.Perm (Fin 24) where
  toFun := cmlpB8Fun
  invFun := cmlpB8InvFun
  left_inv := by decide
  right_inv := by decide

private theorem cmlp_coxeterPerm12_combinatorial :
    (∀ a b : Fin 24, cmlpD4Dot (cmlpCoxeterPerm12 a) (cmlpCoxeterPerm12 b) = cmlpD4Dot a b) ∧
    (∀ s : Fin 24, cmlpCoxeterPerm12 (cmlpOppSlot s) = cmlpOppSlot (cmlpCoxeterPerm12 s)) ∧
    (∀ s : Fin 24, (cmlpCoxeterPerm12 : Fin 24 → Fin 24)^[12] s = s) ∧
    (∀ s : Fin 24, (cmlpCoxeterPerm12 : Fin 24 → Fin 24)^[6] s = cmlpOppSlot s) ∧
    (∀ k : Fin 12, 0 < k.val → ∃ s : Fin 24, (cmlpCoxeterPerm12 : Fin 24 → Fin 24)^[k.val] s ≠ s) := by
  decide

private theorem cmlp_b8Perm_combinatorial :
    (∀ a b : Fin 24, cmlpD4Dot (cmlpB8Perm a) (cmlpB8Perm b) = cmlpD4Dot a b) ∧
    (∀ s : Fin 24, cmlpB8Perm (cmlpOppSlot s) = cmlpOppSlot (cmlpB8Perm s)) ∧
    (∀ s : Fin 24, (cmlpB8Perm : Fin 24 → Fin 24)^[8] s = s) ∧
    (∀ s : Fin 24, (cmlpB8Perm : Fin 24 → Fin 24)^[4] s = cmlpOppSlot s) ∧
    (∀ k : Fin 8, 0 < k.val → ∃ s : Fin 24, (cmlpB8Perm : Fin 24 → Fin 24)^[k.val] s ≠ s) := by
  decide

private theorem cmlp_coxeter_perm_matches_int2 :
    ∀ (s : Fin 24) (i : Fin 4),
      2 * cmlpD4Root (cmlpCoxeterPerm12 s) i =
        ∑ j : Fin 4, cmlpCoxeterMat12Int2 i j * cmlpD4Root s j := by
  decide

private theorem cmlp_coxeter_mat_eq_half_int2 (i j : Fin 4) :
    cmlpCoxeterMat12 i j = (cmlpCoxeterMat12Int2 i j : ℝ) * (1 / 2 : ℝ) := by
  fin_cases i <;> fin_cases j <;> simp [cmlpCoxeterMat12, cmlpCoxeterMat12Int2]

private theorem cmlp_coxeter_perm_matches_mat (s : Fin 24) (i : Fin 4) :
    (cmlpD4Root (cmlpCoxeterPerm12 s) i : ℝ) =
      (cmlpCoxeterMat12 *ᵥ fun j => (cmlpD4Root s j : ℝ)) i := by
  have hInt : (2 * (cmlpD4Root (cmlpCoxeterPerm12 s) i : ℝ)) =
      ∑ j : Fin 4, (cmlpCoxeterMat12Int2 i j : ℝ) * (cmlpD4Root s j : ℝ) := by
    have hZ := cmlp_coxeter_perm_matches_int2 s i
    exact_mod_cast hZ
  rw [Matrix.mulVec, dotProduct]
  have hRhs :
      (∑ j : Fin 4, cmlpCoxeterMat12 i j * (cmlpD4Root s j : ℝ)) =
        (∑ j : Fin 4, (cmlpCoxeterMat12Int2 i j : ℝ) * (cmlpD4Root s j : ℝ)) * (1 / 2 : ℝ) := by
    rw [Finset.sum_mul]
    refine Finset.sum_congr rfl fun j _ => ?_
    rw [cmlp_coxeter_mat_eq_half_int2 i j]
    ring
  rw [hRhs, ← hInt]
  ring

private theorem cmlp_b8_perm_matches_int :
    ∀ (s : Fin 24) (i : Fin 4),
      cmlpD4Root (cmlpB8Perm s) i =
        ∑ j : Fin 4, cmlpB8MatInt i j * cmlpD4Root s j := by
  decide

private theorem cmlp_b8_mat_eq_int (i j : Fin 4) :
    cmlpB8Mat i j = (cmlpB8MatInt i j : ℝ) := by
  fin_cases i <;> fin_cases j <;> simp [cmlpB8Mat, cmlpB8MatInt]

private theorem cmlp_b8_perm_matches_mat (s : Fin 24) (i : Fin 4) :
    (cmlpD4Root (cmlpB8Perm s) i : ℝ) =
      (cmlpB8Mat *ᵥ fun j => (cmlpD4Root s j : ℝ)) i := by
  have hInt : (cmlpD4Root (cmlpB8Perm s) i : ℝ) =
      ∑ j : Fin 4, (cmlpB8MatInt i j : ℝ) * (cmlpD4Root s j : ℝ) := by
    have hZ := cmlp_b8_perm_matches_int s i
    exact_mod_cast hZ
  rw [Matrix.mulVec, dotProduct]
  simp_rw [cmlp_b8_mat_eq_int]
  exact hInt

private theorem cmlp_cox_i4_each (k : Fin 4 → ℝ) :
    acqbI4 (cmlpCoxeterMat12 *ᵥ k) = acqbI4 (acqbHPos k) ∧
    acqbI4 (cmlpCoxP2 *ᵥ k) = acqbI4 (acqbHNeg k) ∧
    acqbI4 (cmlpCoxP3 *ᵥ k) = acqbI4 k ∧
    acqbI4 (cmlpCoxP4 *ᵥ k) = acqbI4 (acqbHPos k) ∧
    acqbI4 (cmlpCoxP5 *ᵥ k) = acqbI4 (acqbHNeg k) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩ <;>
    (simp only [acqbI4, acqbHPos, acqbHNeg, Matrix.mulVec, dotProduct, cmlpCoxeterMat12,
      cmlpCoxP2, cmlpCoxP3, cmlpCoxP4, cmlpCoxP5, Matrix.of_apply, Fin.sum_univ_four];
     simp; ring)

private theorem cmlp_coxeter12_quartic_and_rank2 :
    (∀ k : Fin 4 → ℝ,
      (1 / 12 : ℝ) * (∑ t : Fin 12, acqbI4 ((cmlpCoxeterMat12 ^ t.val) *ᵥ k)) =
        (1 / 2 : ℝ) * (acqbNormSq4 k) ^ 2) ∧
    acqbFrobSq4
        ((1 / 12 : ℝ) •
          ∑ t : Fin 12,
            cmlpCoxeterMat12 ^ t.val * acqbFrameTraceless 0 * (cmlpCoxeterMat12 ^ t.val)ᵀ) =
      1 / 12 := by
  have h6 : cmlpCoxeterMat12 ^ 6 = -1 := cmlp_coxeterMat12_props.2.2.1
  have hNegPow : ∀ n : ℕ, cmlpCoxeterMat12 ^ (6 + n) = -(cmlpCoxeterMat12 ^ n) := by
    intro n
    rw [pow_add, h6, neg_mul, one_mul]
  refine ⟨?_, cmlp_coxeter12_rank2_one_twelfth⟩
  intro k
  have hI4Neg : ∀ M : Matrix (Fin 4) (Fin 4) ℝ, acqbI4 ((-M) *ᵥ k) = acqbI4 (M *ᵥ k) := by
    intro M
    unfold acqbI4
    refine Finset.sum_congr rfl fun mu _ => ?_
    rw [Matrix.neg_mulVec, Pi.neg_apply]
    ring
  have hSplit := cmlp_sum_fin12_half
    (fun n => acqbI4 ((cmlpCoxeterMat12 ^ n) *ᵥ k))
    (fun n => by rw [hNegPow, hI4Neg])
  have hEach := cmlp_cox_i4_each k
  rw [hSplit, pow_zero, pow_one, Matrix.one_mulVec, cmlp_coxeter_p2, cmlp_coxeter_p3,
    cmlp_coxeter_p4, cmlp_coxeter_p5, hEach.1, hEach.2.1, hEach.2.2.1, hEach.2.2.2.1,
    hEach.2.2.2.2]
  have hTri := thm_acqb_balanced_permutation_epoch_zero_imbalance.2.2.2 k
  linarith

private noncomputable def cmlpB8P2 : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of ![![0, 0, -1, 0], ![0, 0, 0, -1], ![1, 0, 0, 0], ![0, 1, 0, 0]]

private noncomputable def cmlpB8P3 : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of ![![0, -1, 0, 0], ![0, 0, -1, 0], ![0, 0, 0, -1], ![1, 0, 0, 0]]

private theorem cmlp_b8_p2 : cmlpB8Mat ^ 2 = cmlpB8P2 := by
  rw [pow_two]
  ext i j
  rw [Matrix.mul_apply, Fin.sum_univ_four]
  fin_cases i <;> fin_cases j <;> simp [cmlpB8Mat, cmlpB8P2]

private theorem cmlp_b8_p3 : cmlpB8Mat ^ 3 = cmlpB8P3 := by
  rw [pow_succ, cmlp_b8_p2]
  ext i j
  rw [Matrix.mul_apply, Fin.sum_univ_four]
  fin_cases i <;> fin_cases j <;> simp [cmlpB8Mat, cmlpB8P2, cmlpB8P3]

private theorem cmlp_b8_mat_and_rank2_zero :
    cmlpB8Mat.det = 1 ∧
    cmlpB8Mat ^ 4 = -1 ∧
    cmlpB8Mat ^ 8 = 1 ∧
    (∀ c0 csp : ℝ,
      (1 / 8 : ℝ) •
        (∑ t : Fin 8,
          cmlpB8Mat ^ t.val * Matrix.diagonal ![c0, csp, csp, csp] * (cmlpB8Mat ^ t.val)ᵀ) =
        ((c0 + 3 * csp) / 4) • (1 : Matrix (Fin 4) (Fin 4) ℝ)) := by
  have hDet : cmlpB8Mat.det = 1 := by
    rw [Matrix.det_succ_row_zero, Fin.sum_univ_four]
    simp [Matrix.det_fin_three, Matrix.submatrix_apply, cmlpB8Mat, Fin.succAbove, Fin.lt_def]
    norm_num
  have hP4 : cmlpB8Mat ^ 4 = -1 := by
    have hEq4 : cmlpB8Mat ^ 4 = cmlpB8Mat ^ 2 * cmlpB8Mat ^ 2 := by rw [← pow_add]
    rw [hEq4, cmlp_b8_p2]
    ext i j
    rw [Matrix.mul_apply, Matrix.neg_apply, Matrix.one_apply, Fin.sum_univ_four]
    fin_cases i <;> fin_cases j <;> simp [cmlpB8P2]
  have hP8 : cmlpB8Mat ^ 8 = 1 := by
    have hEq8 : cmlpB8Mat ^ 8 = cmlpB8Mat ^ 4 * cmlpB8Mat ^ 4 := by rw [← pow_add]
    rw [hEq8, hP4]
    simp
  refine ⟨hDet, hP4, hP8, ?_⟩
  intro c0 csp
  let D : Matrix (Fin 4) (Fin 4) ℝ := Matrix.diagonal ![c0, csp, csp, csp]
  have hNegPow : ∀ n : ℕ, cmlpB8Mat ^ (4 + n) = -(cmlpB8Mat ^ n) := by
    intro n
    rw [pow_add, hP4, neg_mul, one_mul]
  have hConjNeg : ∀ M : Matrix (Fin 4) (Fin 4) ℝ, (-M) * D * (-M)ᵀ = M * D * Mᵀ := by
    intro M
    simp [Matrix.transpose_neg, neg_mul, mul_neg]
  have hSumSplit :
      (∑ t : Fin 8, cmlpB8Mat ^ t.val * D * (cmlpB8Mat ^ t.val)ᵀ) =
      (2 : ℝ) •
        (cmlpB8Mat ^ 0 * D * (cmlpB8Mat ^ 0)ᵀ +
         cmlpB8Mat ^ 1 * D * (cmlpB8Mat ^ 1)ᵀ +
         cmlpB8Mat ^ 2 * D * (cmlpB8Mat ^ 2)ᵀ +
         cmlpB8Mat ^ 3 * D * (cmlpB8Mat ^ 3)ᵀ) := by
    simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, add_zero, Fin.val_zero, Fin.val_succ]
    change cmlpB8Mat ^ 0 * D * (cmlpB8Mat ^ 0)ᵀ +
      (cmlpB8Mat ^ 1 * D * (cmlpB8Mat ^ 1)ᵀ +
      (cmlpB8Mat ^ 2 * D * (cmlpB8Mat ^ 2)ᵀ +
      (cmlpB8Mat ^ 3 * D * (cmlpB8Mat ^ 3)ᵀ +
      (cmlpB8Mat ^ (4 + 0) * D * (cmlpB8Mat ^ (4 + 0))ᵀ +
      (cmlpB8Mat ^ (4 + 1) * D * (cmlpB8Mat ^ (4 + 1))ᵀ +
      (cmlpB8Mat ^ (4 + 2) * D * (cmlpB8Mat ^ (4 + 2))ᵀ +
      cmlpB8Mat ^ (4 + 3) * D * (cmlpB8Mat ^ (4 + 3))ᵀ)))))) = _
    simp_rw [hNegPow, hConjNeg]
    ext i j
    simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]
    ring
  change (1 / 8 : ℝ) • (∑ t : Fin 8, cmlpB8Mat ^ t.val * D * (cmlpB8Mat ^ t.val)ᵀ) = _
  rw [hSumSplit, smul_smul, pow_zero, pow_one, cmlp_b8_p2, cmlp_b8_p3]
  ext i j
  rw [Matrix.smul_apply, Matrix.smul_apply, Matrix.one_apply, smul_eq_mul, smul_eq_mul]
  simp only [Matrix.add_apply, cmlp_mat_conj_entry, Fin.sum_univ_four]
  fin_cases i <;> fin_cases j <;>
    simp [D, cmlpB8Mat, cmlpB8P2, cmlpB8P3, Matrix.diagonal, Matrix.one_apply] <;> ring

/-- Off-diagonal symmetric rank-2 test tensor `T_{01} = e_0 e_1^T + e_1 e_0^T` exposing the
    off-diagonal failure of `B_8` (`Frob^2 = 1/2`) versus full `A_4` annihilation (`0`). -/
def cmlpOffDiagT01 : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of
    ![![0, 1, 0, 0],
      ![1, 0, 0, 0],
      ![0, 0, 0, 0],
      ![0, 0, 0, 0]]

private theorem cmlp_sum_mulVec {m : ℕ} (M : Fin m → Matrix (Fin 4) (Fin 4) ℝ) (v : Fin 4 → ℝ) :
    (∑ t : Fin m, (M t) *ᵥ v) = (∑ t : Fin m, M t) *ᵥ v := by
  ext i
  rw [Finset.sum_apply, Matrix.mulVec, dotProduct]
  simp_rw [Matrix.mulVec, dotProduct, Matrix.sum_apply, Finset.sum_mul]
  exact Finset.sum_comm

private theorem cmlp_cyclotron_trapping_obstruction :
    (∑ t : Fin 8, cmlpB8Mat ^ t.val) = 0 ∧
    (∑ t : Fin 12, cmlpCoxeterMat12 ^ t.val) = 0 ∧
    (∀ v : Fin 4 → ℝ,
      (∑ t : Fin 8, (cmlpB8Mat ^ t.val) *ᵥ v) = 0 ∧
      (∑ t : Fin 12, (cmlpCoxeterMat12 ^ t.val) *ᵥ v) = 0) ∧
    (∀ s : Fin 24, ∀ i : Fin 4,
      (∑ t : Fin 8, cmlpD4Root ((cmlpB8Perm : Fin 24 → Fin 24)^[t.val] s) i) = 0 ∧
      (∑ t : Fin 12, cmlpD4Root ((cmlpCoxeterPerm12 : Fin 24 → Fin 24)^[t.val] s) i) = 0) := by
  have hB8Sum : (∑ t : Fin 8, cmlpB8Mat ^ t.val) = 0 := by
    have hP4 : cmlpB8Mat ^ 4 = -1 := cmlp_b8_mat_and_rank2_zero.2.1
    have hNeg : ∀ n : ℕ, cmlpB8Mat ^ (4 + n) = -(cmlpB8Mat ^ n) := by
      intro n
      rw [pow_add, hP4, neg_mul, one_mul]
    simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, add_zero, Fin.val_zero, Fin.val_succ]
    change cmlpB8Mat ^ 0 + (cmlpB8Mat ^ 1 + (cmlpB8Mat ^ 2 + (cmlpB8Mat ^ 3 +
      (cmlpB8Mat ^ (4 + 0) + (cmlpB8Mat ^ (4 + 1) + (cmlpB8Mat ^ (4 + 2) +
      cmlpB8Mat ^ (4 + 3))))))) = 0
    simp_rw [hNeg]
    ext i j
    simp only [Matrix.add_apply, Matrix.neg_apply, Matrix.zero_apply]
    ring
  have hC12Sum : (∑ t : Fin 12, cmlpCoxeterMat12 ^ t.val) = 0 := by
    have hP6 : cmlpCoxeterMat12 ^ 6 = -1 := cmlp_coxeterMat12_props.2.2.1
    have hNeg : ∀ n : ℕ, cmlpCoxeterMat12 ^ (6 + n) = -(cmlpCoxeterMat12 ^ n) := by
      intro n
      rw [pow_add, hP6, neg_mul, one_mul]
    simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, add_zero, Fin.val_zero, Fin.val_succ]
    change cmlpCoxeterMat12 ^ 0 + (cmlpCoxeterMat12 ^ 1 + (cmlpCoxeterMat12 ^ 2 +
      (cmlpCoxeterMat12 ^ 3 + (cmlpCoxeterMat12 ^ 4 + (cmlpCoxeterMat12 ^ 5 +
      (cmlpCoxeterMat12 ^ (6 + 0) + (cmlpCoxeterMat12 ^ (6 + 1) + (cmlpCoxeterMat12 ^ (6 + 2) +
      (cmlpCoxeterMat12 ^ (6 + 3) + (cmlpCoxeterMat12 ^ (6 + 4) +
      cmlpCoxeterMat12 ^ (6 + 5))))))))))) = 0
    simp_rw [hNeg]
    ext i j
    simp only [Matrix.add_apply, Matrix.neg_apply, Matrix.zero_apply]
    ring
  have hRoots :
      ∀ s : Fin 24, ∀ i : Fin 4,
        (∑ t : Fin 8, cmlpD4Root ((cmlpB8Perm : Fin 24 → Fin 24)^[t.val] s) i) = 0 ∧
        (∑ t : Fin 12, cmlpD4Root ((cmlpCoxeterPerm12 : Fin 24 → Fin 24)^[t.val] s) i) = 0 := by
    decide
  refine ⟨hB8Sum, hC12Sum, ?_, hRoots⟩
  intro v
  constructor
  · rw [cmlp_sum_mulVec, hB8Sum, Matrix.zero_mulVec]
  · rw [cmlp_sum_mulVec, hC12Sum, Matrix.zero_mulVec]

private theorem cmlp_b8_offdiag_obstruction_vs_a4 :
    cmlpOffDiagT01ᵀ = cmlpOffDiagT01 ∧
    acqbFrobSq4
        ((1 / 8 : ℝ) •
          ∑ t : Fin 8, cmlpB8Mat ^ t.val * cmlpOffDiagT01 * (cmlpB8Mat ^ t.val)ᵀ) =
      1 / 2 ∧
    cmlpHurwitzOrbitAvg cmlpOffDiagT01 = 0 ∧
    acqbFrobSq4 (cmlpHurwitzOrbitAvg cmlpOffDiagT01) = 0 := by
  have hSym : cmlpOffDiagT01ᵀ = cmlpOffDiagT01 := by
    ext i j
    fin_cases i <;> fin_cases j <;> simp [cmlpOffDiagT01]
  have hP4 : cmlpB8Mat ^ 4 = -1 := cmlp_b8_mat_and_rank2_zero.2.1
  have hNegPow : ∀ n : ℕ, cmlpB8Mat ^ (4 + n) = -(cmlpB8Mat ^ n) := by
    intro n
    rw [pow_add, hP4, neg_mul, one_mul]
  have hConjNeg : ∀ M : Matrix (Fin 4) (Fin 4) ℝ,
      (-M) * cmlpOffDiagT01 * (-M)ᵀ = M * cmlpOffDiagT01 * Mᵀ := by
    intro M
    simp [Matrix.transpose_neg, neg_mul, mul_neg]
  let target : Matrix (Fin 4) (Fin 4) ℝ :=
    Matrix.of
      ![![0, 1 / 4, 0, -(1 / 4)],
        ![1 / 4, 0, 1 / 4, 0],
        ![0, 1 / 4, 0, 1 / 4],
        ![-(1 / 4), 0, 1 / 4, 0]]
  have hB8Avg :
      ((1 / 8 : ℝ) •
        ∑ t : Fin 8, cmlpB8Mat ^ t.val * cmlpOffDiagT01 * (cmlpB8Mat ^ t.val)ᵀ) = target := by
    have hSumSplit :
        (∑ t : Fin 8, cmlpB8Mat ^ t.val * cmlpOffDiagT01 * (cmlpB8Mat ^ t.val)ᵀ) =
        (2 : ℝ) •
          (cmlpB8Mat ^ 0 * cmlpOffDiagT01 * (cmlpB8Mat ^ 0)ᵀ +
           cmlpB8Mat ^ 1 * cmlpOffDiagT01 * (cmlpB8Mat ^ 1)ᵀ +
           cmlpB8Mat ^ 2 * cmlpOffDiagT01 * (cmlpB8Mat ^ 2)ᵀ +
           cmlpB8Mat ^ 3 * cmlpOffDiagT01 * (cmlpB8Mat ^ 3)ᵀ) := by
      simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, add_zero, Fin.val_zero, Fin.val_succ]
      change cmlpB8Mat ^ 0 * cmlpOffDiagT01 * (cmlpB8Mat ^ 0)ᵀ +
        (cmlpB8Mat ^ 1 * cmlpOffDiagT01 * (cmlpB8Mat ^ 1)ᵀ +
        (cmlpB8Mat ^ 2 * cmlpOffDiagT01 * (cmlpB8Mat ^ 2)ᵀ +
        (cmlpB8Mat ^ 3 * cmlpOffDiagT01 * (cmlpB8Mat ^ 3)ᵀ +
        (cmlpB8Mat ^ (4 + 0) * cmlpOffDiagT01 * (cmlpB8Mat ^ (4 + 0))ᵀ +
        (cmlpB8Mat ^ (4 + 1) * cmlpOffDiagT01 * (cmlpB8Mat ^ (4 + 1))ᵀ +
        (cmlpB8Mat ^ (4 + 2) * cmlpOffDiagT01 * (cmlpB8Mat ^ (4 + 2))ᵀ +
        cmlpB8Mat ^ (4 + 3) * cmlpOffDiagT01 * (cmlpB8Mat ^ (4 + 3))ᵀ)))))) = _
      simp_rw [hNegPow, hConjNeg]
      ext i j
      simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]
      ring
    rw [hSumSplit, smul_smul, pow_zero, pow_one, cmlp_b8_p2, cmlp_b8_p3]
    ext i j
    rw [Matrix.smul_apply, smul_eq_mul]
    simp only [Matrix.add_apply, cmlp_mat_conj_entry, Fin.sum_univ_four]
    fin_cases i <;> fin_cases j <;>
      simp [target, cmlpOffDiagT01, cmlpB8Mat, cmlpB8P2, cmlpB8P3, Matrix.one_apply] <;> norm_num
  have hB8Frob :
      acqbFrobSq4
          ((1 / 8 : ℝ) •
            ∑ t : Fin 8, cmlpB8Mat ^ t.val * cmlpOffDiagT01 * (cmlpB8Mat ^ t.val)ᵀ) =
        1 / 2 := by
    rw [hB8Avg]
    unfold acqbFrobSq4
    simp [target, Fin.sum_univ_four]
    norm_num
  have hTr0 : Matrix.trace cmlpOffDiagT01 = 0 := by
    rw [Matrix.trace, Fin.sum_univ_four]
    simp [cmlpOffDiagT01]
  have hA4Zero : cmlpHurwitzOrbitAvg cmlpOffDiagT01 = 0 := by
    rw [cmlp_hurwitzOrbitAvg_sym_exact cmlpOffDiagT01 hSym, hTr0]
    simp
  have hA4Frob : acqbFrobSq4 (cmlpHurwitzOrbitAvg cmlpOffDiagT01) = 0 := by
    rw [hA4Zero]
    unfold acqbFrobSq4
    simp
  exact ⟨hSym, hB8Frob, hA4Zero, hA4Frob⟩

private theorem cmlp_v1_fixed_all_t {α : Type} (U : α → α) (v1 : α) (hFix : U v1 = v1) :
    ∀ t : ℕ, Vibe.iter U t v1 = v1 := by
  intro t
  induction t with
  | zero => rfl
  | succ t ih => simp [Vibe.iter, ih, hFix]

/-- Headline Theorem 5 (0D Single-Dock Port-Symmetry Audit, Bare `|V_1>` Vacuum Obstruction, and
    Multi-Dock Cyclotron Trapping & Off-Diagonal Obstructions for `B_8` and `C_12`):
    1. Exact 0D port-symmetry and external tensor-orbit audit of `F_4` Coxeter `C_12` on `Fin 24`:
       preserves `D_4` inner products and antipodal pairing, matches `cmlpCoxeterMat12`, has exact
       order `12` on the 24 roots (`C_12^6 = opp`, order-6 cycles on the 12 antipodal lines),
       annihilates the rank-4 quartic invariant `I_4(k)` identically (`avg I_4 = (1/2)|k|^4`), and
       leaves strictly nonzero rank-2 `e_0 e_0^T` quadrupole `1 / 12` (`9x` cut from `3 / 4`).
    2. Exact 0D port-symmetry and external static diagonal-tensor orbit audit of `B_8 in W(F_4)^+`:
       `det = +1`, preserves `D_4` inner products and antipodal pairing, matches `cmlpB8Mat`, has
       exact order `8` on `Fin 24` (`B_8^4 = opp`), and its external 8-beat orbit average on any
       diagonal tensor `diag(c0, csp, csp, csp)` equals `((c0 + 3 csp) / 4) I_4`.
    3. Multi-dock ballistic cyclotron trapping obstruction: `∑_{t=0}^7 B_8^t = 0` and
       `∑_{t=0}^11 C_12^t = 0`, forcing `∑_{t=0}^7 B_8^t v = 0` and `∑_{t=0}^11 C_12^t v = 0` for
       EVERY vector `v : Fin 4 -> R` and exact zero net displacement over one period for ALL `24`
       `D_4` root ports (`cmlpB8Perm` and `cmlpCoxeterPerm12`). Composing bare spatial shift ports
       with `B_8` or `C_12` bends every ballistic ray into a closed period-8 or period-12 cyclotron
       loop with zero drift, obstructing multi-dock lattice dispersion cancellation at 0 extra bits.
    4. Off-diagonal symmetric tensor obstruction of `B_8` vs `A_4`: on `T_{01} = e_0 e_1^T + e_1 e_0^T`,
       the `B_8` orbit average leaves strictly nonzero Frobenius squared `1 / 2`, whereas the
       `12`-state `A_4` Hurwitz average annihilates `T_{01}` (and every symmetric `4 x 4` tensor)
       identically while acting on an internal register that leaves spatial momentum intact.
    5. 0D single-dock twist reversibility and bare `|V_1>` vacuum period-1 obstruction
       (`Vibe.iter U t v1 = v1` for all `t : Nat`). -/
theorem thm_cmlp_f4_coxeter_order12_zero_extra_bits_vs_v1_obstruction :
    ((∀ a b : Fin 24, cmlpD4Dot (cmlpCoxeterPerm12 a) (cmlpCoxeterPerm12 b) = cmlpD4Dot a b) ∧
      (∀ s : Fin 24, cmlpCoxeterPerm12 (cmlpOppSlot s) = cmlpOppSlot (cmlpCoxeterPerm12 s)) ∧
      (∀ s : Fin 24, (cmlpCoxeterPerm12 : Fin 24 → Fin 24)^[12] s = s) ∧
      (∀ s : Fin 24, (cmlpCoxeterPerm12 : Fin 24 → Fin 24)^[6] s = cmlpOppSlot s) ∧
      (∀ k : Fin 12, 0 < k.val → ∃ s : Fin 24, (cmlpCoxeterPerm12 : Fin 24 → Fin 24)^[k.val] s ≠ s) ∧
      (∀ s : Fin 24, ∀ i : Fin 4,
        (cmlpD4Root (cmlpCoxeterPerm12 s) i : ℝ) =
          (cmlpCoxeterMat12 *ᵥ fun j => (cmlpD4Root s j : ℝ)) i) ∧
      (∀ k : Fin 4 → ℝ,
        (1 / 12 : ℝ) * (∑ t : Fin 12, acqbI4 ((cmlpCoxeterMat12 ^ t.val) *ᵥ k)) =
          (1 / 2 : ℝ) * (acqbNormSq4 k) ^ 2) ∧
      acqbFrobSq4
          ((1 / 12 : ℝ) •
            ∑ t : Fin 12,
              cmlpCoxeterMat12 ^ t.val * acqbFrameTraceless 0 * (cmlpCoxeterMat12 ^ t.val)ᵀ) =
        1 / 12) ∧
    ((∀ a b : Fin 24, cmlpD4Dot (cmlpB8Perm a) (cmlpB8Perm b) = cmlpD4Dot a b) ∧
      (∀ s : Fin 24, cmlpB8Perm (cmlpOppSlot s) = cmlpOppSlot (cmlpB8Perm s)) ∧
      (∀ s : Fin 24, (cmlpB8Perm : Fin 24 → Fin 24)^[8] s = s) ∧
      (∀ s : Fin 24, (cmlpB8Perm : Fin 24 → Fin 24)^[4] s = cmlpOppSlot s) ∧
      (∀ k : Fin 8, 0 < k.val → ∃ s : Fin 24, (cmlpB8Perm : Fin 24 → Fin 24)^[k.val] s ≠ s) ∧
      (∀ s : Fin 24, ∀ i : Fin 4,
        (cmlpD4Root (cmlpB8Perm s) i : ℝ) = (cmlpB8Mat *ᵥ fun j => (cmlpD4Root s j : ℝ)) i) ∧
      cmlpB8Mat.det = 1 ∧
      (∀ c0 csp : ℝ,
        (1 / 8 : ℝ) •
          (∑ t : Fin 8,
            cmlpB8Mat ^ t.val * Matrix.diagonal ![c0, csp, csp, csp] * (cmlpB8Mat ^ t.val)ᵀ) =
          ((c0 + 3 * csp) / 4) • (1 : Matrix (Fin 4) (Fin 4) ℝ))) ∧
    ((∑ t : Fin 8, cmlpB8Mat ^ t.val) = 0 ∧
      (∑ t : Fin 12, cmlpCoxeterMat12 ^ t.val) = 0 ∧
      (∀ v : Fin 4 → ℝ,
        (∑ t : Fin 8, (cmlpB8Mat ^ t.val) *ᵥ v) = 0 ∧
        (∑ t : Fin 12, (cmlpCoxeterMat12 ^ t.val) *ᵥ v) = 0) ∧
      (∀ s : Fin 24, ∀ i : Fin 4,
        (∑ t : Fin 8, cmlpD4Root ((cmlpB8Perm : Fin 24 → Fin 24)^[t.val] s) i) = 0 ∧
        (∑ t : Fin 12, cmlpD4Root ((cmlpCoxeterPerm12 : Fin 24 → Fin 24)^[t.val] s) i) = 0)) ∧
    (cmlpOffDiagT01ᵀ = cmlpOffDiagT01 ∧
      acqbFrobSq4
          ((1 / 8 : ℝ) •
            ∑ t : Fin 8, cmlpB8Mat ^ t.val * cmlpOffDiagT01 * (cmlpB8Mat ^ t.val)ᵀ) =
        1 / 2 ∧
      cmlpHurwitzOrbitAvg cmlpOffDiagT01 = 0 ∧
      acqbFrobSq4 (cmlpHurwitzOrbitAvg cmlpOffDiagT01) = 0) ∧
    (∀ {α : Type} (U Uinv P Pinv : α → α) (v1 : α),
      (∀ x, Uinv (U x) = x) → (∀ x, U (Uinv x) = x) →
      (∀ x, Pinv (P x) = x) → (∀ x, P (Pinv x) = x) →
      U v1 = v1 → P v1 = v1 →
      (∀ x, (Uinv ∘ Pinv) ((P ∘ U) x) = x) ∧
      (∀ x, (P ∘ U) ((Uinv ∘ Pinv) x) = x) ∧
      (∀ t : ℕ, Vibe.iter (P ∘ U) t v1 = v1)) ∧
    (∀ {α : Type} (U : α → α) (v1 : α),
      U v1 = v1 → ∀ t : ℕ, Vibe.iter U t v1 = v1) := by
  refine ⟨?_, ?_, cmlp_cyclotron_trapping_obstruction, cmlp_b8_offdiag_obstruction_vs_a4, ?_,
    cmlp_v1_fixed_all_t⟩
  · exact ⟨cmlp_coxeterPerm12_combinatorial.1,
      cmlp_coxeterPerm12_combinatorial.2.1,
      cmlp_coxeterPerm12_combinatorial.2.2.1,
      cmlp_coxeterPerm12_combinatorial.2.2.2.1,
      cmlp_coxeterPerm12_combinatorial.2.2.2.2,
      cmlp_coxeter_perm_matches_mat,
      cmlp_coxeter12_quartic_and_rank2.1,
      cmlp_coxeter12_quartic_and_rank2.2⟩
  · exact ⟨cmlp_b8Perm_combinatorial.1,
      cmlp_b8Perm_combinatorial.2.1,
      cmlp_b8Perm_combinatorial.2.2.1,
      cmlp_b8Perm_combinatorial.2.2.2.1,
      cmlp_b8Perm_combinatorial.2.2.2.2,
      cmlp_b8_perm_matches_mat,
      cmlp_b8_mat_and_rank2_zero.1,
      cmlp_b8_mat_and_rank2_zero.2.2.2⟩
  · intro α U Uinv P Pinv v1 hUL hUR hPL hPR hUv1 hPv1
    refine ⟨?_, ?_, ?_⟩
    · intro x; simp [Function.comp_apply, hPL, hUL]
    · intro x; simp [Function.comp_apply, hUR, hPR]
    · exact cmlp_v1_fixed_all_t (P ∘ U) v1 (by simp [Function.comp_apply, hUv1, hPv1])

end CovariantMultiloopLorentzProtection
end Vibe

end
