module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.BigOperators.Ring.Finset
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Complex.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Trace

import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: 4D `D_4` Chiral Gauge Measure Current, Local Cohomology, `W(F_4)` Isotropy, Nonzero Sectors, and Non-Abelian Obstructions

Scope: Four custom-axiom-free Lean `4.35.0` public headline theorems establishing the exact
finite-dimensional algebraic, differential-homotopy, lattice-isotropy, spectral-bandwidth,
topological-sector, and non-Abelian obstruction identities for 4D `D_4` vs `Z^4` chiral lattice
gauge theory.

Does not prove: Existence or non-existence of an infinite-volume (`L -> infinity`) or continuum
(`a -> 0+`) local non-Abelian chiral lattice gauge measure across all rough gauge orbits, an
analytic admissibility bound guaranteeing spectral gap positivity of the 4D `D_4` overlap kernel
on arbitrary rough Monte Carlo ensembles, or non-perturbative locality decay constants of the
homotopy current in infinite volume.

Summary of the four public headline theorems:
(1) Projector tangent identities (`P dP P = 0`, `(1 - P) dP (1 - P) = 0`), exact gauge-curvature
    commutator identity `projectorCurvatureForm P (gaugeTangent alpha P) dP = Tr(alpha dP)`, exact
    projector curvature 2-form antisymmetry and closedness (algebraic Bianchi identity `d Omega = 0`
    on arbitrary projector tangents), exact radial homotopy exterior derivative
    `d_u j_2 - d_v j_1 = u^p v^q` for all monomial degrees `(p, q)` via `HasDerivAt`, and exact
    anomaly cancellation for 2D `3-4-5-0` (`3^2 + 4^2 - 5^2 - 0^2 = 0`) and 4D `SM 16_L`
    (`U(1)_Y`, `U(1)_Y^3`, mixed `SU(2)_L^2 U(1)_Y`, and mixed `SU(3)_C^2 U(1)_Y`) contrasted with
    anomalous `3-4-4-0`, `SM 15_L` (without `e_R^c`), `14`-Weyl (without `L_L`), and `13`-Weyl
    (without `u_R^c`) controls;
(2) Exact `24`-vector `D_4` nearest-neighbor lattice stencil (`+-e_mu +- e_nu`, `mu < nu`) vs
    `8`-vector `Z^4` stencil (`+-e_mu`), exact rank-2 isotropy (`12 delta_{mu nu}` vs
    `2 delta_{mu nu}`), exact `W(F_4)` spherical 5-design rank-4 isotropy
    `4 (delta_{mu nu} delta_{rho sigma} + delta_{mu rho} delta_{nu sigma} + delta_{mu sigma} delta_{nu rho})`
    with `O(4)` quartic polynomial contraction `12 (sum v_mu^2)^2` and exact `12 : 4 = 3 : 1`
    ratio contrasted with `Z^4` anisotropy (`2 : 0`), exact Brillouin-zone bandwidth bounds and
    attainment (`0 <= W_{D_4}(p) <= 8/3`, `0 <= W_{Z^4}(p) <= 8`, ratio `3`, doubler value `2` at
    `(pi, 0, 0, 0)` with nontrivial `{0, pi}^4` corner floor `>= 2`, upper-band span `2/3` vs `6`,
    ratio `9`), and exact on-site diagonal shift ratio
    `(2 r_W - m_0) / (4 r_W - m_0) = 1 / 3` at `(r_W, m_0) = (1, 1)` (the on-site diagonal shift
    ratio of `H = gamma_5 (D - m_0)`, not an off-diagonal hopping-norm ratio);
(3) Exact chiral projector algebra (`P_L^2 = P_L`, `P_R^2 = P_R`, `P_L P_R = 0`, `P_L + P_R = 1`)
    and nonzero topological-sector rank asymmetry `Tr(P_L) - Tr(P_R) = Tr(gamma_hat_5) = 2 Q`,
    exact `SU(2)` pseudoreality (`sigma_2 sigma_a^T sigma_2 = -sigma_a`) and vanishing pure
    `SU(2)` symmetric cubic anomaly trace `Tr({sigma_a, sigma_b} sigma_c) = 0` contrasted with
    nonzero mixed `SU(2)_L^2 U(1)_Y` trace `4 Y delta_{ab}` and broken pseudoreality at `Y != 0`,
    exact differentiable gauge-variation cancellation
    `d_s(-Tr(alpha P(s))) + Omega(delta_alpha, dP) = 0` along any differentiable projector curve
    `P(s)` (with `P dP + dP P = dP` derived from `P(s)^2 = P(s)`) contrasted with a differentiable
    anomaly curve `A(s)` yielding exact drift
    `d_s(-Tr(alpha P(s)) + A(s)) + Omega(delta_alpha, dP) = dA`, and exact non-Abelian gauge-orbit
    curvature `projectorCurvatureForm P (gaugeTangent alpha P) (gaugeTangent beta P) = i Tr([alpha, beta] P)`
    (vanishing for commuting generators and equaling `-2 != 0` on `SU(2)` generators);
(4) Constructive `n = 2` non-vacuity witnesses (`P = diag(1, 0)`, Hermitian `alpha = sigma_1`,
    `beta = sigma_2`, off-diagonal tangents `dP_1 = sigma_1, dP_2 = sigma_2`) with
    `projectorCurvatureForm P dP_1 dP_2 = -2 != 0` and `Tr(alpha dP_1) = 2 != 0`,
    nonzero-sector `Q = +1` witness (`Tr(P_L) = 3, Tr(P_R) = 1`), explicit `D_4` vs `Z^4` rank-4
    ratio witnesses, and a constructive non-Abelian and `U(1)_Y` separation theorem tied directly
    to `projectorCurvatureForm`, `gaugeTangent`, `su2Gen`, and `symCubicTrace`, proving that
    satisfying all finite-volume projector and Abelian/pseudoreal algebraic identities neither
    eliminates non-Abelian gauge-orbit curvature (`-2 != 0`) nor prevents `U(1)_Y` pseudoreality
    breaking and nonzero mixed cubic trace (`4 y != 0`).

Four public headline theorems:
1. `Vibe.ChiralD4GaugeMeasureCohomology.thm_cd4gm_projector_curvature_gauge_identity_and_anomaly_cancellation`
2. `Vibe.ChiralD4GaugeMeasureCohomology.thm_cd4gm_wf4_isotropy_bandwidth_and_onsite_diagonal_shift`
3. `Vibe.ChiralD4GaugeMeasureCohomology.thm_cd4gm_nonzero_sector_rank_shift_and_nonabelian_obstruction`
4. `Vibe.ChiralD4GaugeMeasureCohomology.thm_cd4gm_constructive_nonvacuity_and_scope_boundary`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false
set_option linter.unusedVariables true
set_option linter.unusedTactic true

@[expose] public section

namespace Vibe
namespace ChiralD4GaugeMeasureCohomology

open scoped Matrix

/-! ## Section 1: Projector Tangent Algebra, Curvature 2-Form, Homotopy Exterior Derivative, and Anomaly Sums -/

/-- Exact projector curvature 2-form `Omega(P; X, Y) = i Tr(P (X Y - Y X))`. -/
noncomputable def projectorCurvatureForm {n : ℕ} (P X Y : Matrix (Fin n) (Fin n) ℂ) : ℂ :=
  Complex.I * Matrix.trace (P * (X * Y - Y * X))

/-- Infinitesimal gauge tangent `delta_alpha P = i (alpha P - P alpha)` on the projector manifold. -/
noncomputable def gaugeTangent {n : ℕ} (α P : Matrix (Fin n) (Fin n) ℂ) :
    Matrix (Fin n) (Fin n) ℂ :=
  Complex.I • (α * P - P * α)

/-- First component `j_1^{hom}(u, v) = - u^p v^(q + 1) / (p + q + 2)` of the radial homotopy
    1-form contracting the monomial 2-form `u^p v^q du ^ dv` on `R^2`. -/
noncomputable def homotopyCurrent1 (p q : ℕ) (u v : ℝ) : ℝ :=
  -(u ^ p * v ^ (q + 1)) / ((p + q + 2 : ℕ) : ℝ)

/-- Second component `j_2^{hom}(u, v) = u^(p + 1) v^q / (p + q + 2)` of the radial homotopy
    1-form contracting the monomial 2-form `u^p v^q du ^ dv` on `R^2`. -/
noncomputable def homotopyCurrent2 (p q : ℕ) (u v : ℝ) : ℝ :=
  (u ^ (p + 1) * v ^ q) / ((p + q + 2 : ℕ) : ℝ)

/-- Anomaly-free 2D chiral `U(1)` charge tuple `(3, 4, 5, 0)`. -/
def charge2D (i : Fin 4) : ℤ :=
  match i.val with
  | 0 => 3
  | 1 => 4
  | 2 => 5
  | _ => 0

/-- Anomalous 2D chiral `U(1)` control charge tuple `(3, 4, 4, 0)`. -/
def charge2DAnomalous (i : Fin 4) : ℤ :=
  match i.val with
  | 0 => 3
  | 1 => 4
  | 2 => 4
  | _ => 0

/-- Chirality sign tuple `(+1, +1, -1, -1)` for the 2D `3-4-5-0` chiral model. -/
def chiralitySign2D (i : Fin 4) : ℤ :=
  match i.val with
  | 0 | 1 => 1
  | _ => -1

/-- Exact integer `6 Y` hypercharge table for one 16-Weyl Standard Model generation (`Q_L`: 6 at +1,
    `u_R^c`: 3 at -4, `d_R^c`: 3 at +2, `L_L`: 2 at -3, `e_R^c`: 1 at +6, `nu_R^c`: 1 at 0). -/
def sm16Hypercharge (i : Fin 16) : ℤ :=
  match i.val with
  | 0 | 1 | 2 | 3 | 4 | 5 => 1
  | 6 | 7 | 8 => -4
  | 9 | 10 | 11 => 2
  | 12 | 13 => -3
  | 14 => 6
  | _ => 0

/-- `SU(2)_L` doublet indicator (`1` on `Q_L` and `L_L`, `0` on singlets) across SM `16_L`. -/
def sm16DoubletWeight (i : Fin 16) : ℤ :=
  match i.val with
  | 0 | 1 | 2 | 3 | 4 | 5 | 12 | 13 => 1
  | _ => 0

/-- `SU(3)_C` color-triplet/antitriplet indicator (`1` on `Q_L, u_R^c, d_R^c`, `0` on leptons) across SM `16_L`. -/
def sm16ColorWeight (i : Fin 16) : ℤ :=
  match i.val with
  | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 => 1
  | _ => 0

private theorem projector_tangent_sandwiches {n : ℕ} (P dP : Matrix (Fin n) (Fin n) ℂ)
    (hP : P * P = P) (hdP : P * dP + dP * P = dP) :
    P * dP * P = 0 ∧ (1 - P) * dP * (1 - P) = 0 := by
  have hLeft : P * dP * P = 0 := by
    have hMul := congrArg (fun M => P * M) hdP
    rw [Matrix.mul_add, ← Matrix.mul_assoc P P dP, hP, ← Matrix.mul_assoc P dP P] at hMul
    have hSub := congrArg (fun M => M - P * dP) hMul
    simpa only [add_sub_cancel_left, sub_self] using hSub
  have hComp : (1 - P) * dP * (1 - P) = 0 := by
    have hExp : (1 - P) * dP * (1 - P) = dP - (P * dP + dP * P) + P * dP * P := by
      rw [Matrix.sub_mul, Matrix.one_mul, Matrix.mul_sub, Matrix.mul_one, Matrix.sub_mul]
      abel
    rw [hExp, hdP, sub_self, zero_add, hLeft]
  exact ⟨hLeft, hComp⟩

private theorem projector_gauge_curvature_identity {n : ℕ} (P dP α : Matrix (Fin n) (Fin n) ℂ)
    (hP : P * P = P) (hdP : P * dP + dP * P = dP) :
    projectorCurvatureForm P (gaugeTangent α P) dP = Matrix.trace (α * dP) := by
  have hPdPP : P * dP * P = 0 := (projector_tangent_sandwiches P dP hP hdP).1
  unfold projectorCurvatureForm gaugeTangent
  rw [Matrix.smul_mul, Matrix.mul_smul, ← smul_sub, Matrix.mul_smul, Matrix.trace_smul,
    smul_eq_mul, ← mul_assoc, Complex.I_mul_I, neg_one_mul]
  have hT1 : Matrix.trace (P * ((α * P - P * α) * dP)) = -Matrix.trace (α * (dP * P)) := by
    rw [Matrix.sub_mul, Matrix.mul_sub, Matrix.trace_sub]
    have hA : Matrix.trace (P * (α * P * dP)) = 0 := by
      calc
        Matrix.trace (P * (α * P * dP))
            = Matrix.trace ((α * P * dP) * P) := Matrix.trace_mul_comm _ _
        _ = Matrix.trace (α * (P * dP * P)) := by
              simp only [Matrix.mul_assoc]
        _ = Matrix.trace (α * 0) := by rw [hPdPP]
        _ = 0 := by rw [Matrix.mul_zero, Matrix.trace_zero]
    have hB : Matrix.trace (P * (P * α * dP)) = Matrix.trace (α * (dP * P)) := by
      calc
        Matrix.trace (P * (P * α * dP))
            = Matrix.trace ((P * P) * (α * dP)) := by simp only [Matrix.mul_assoc]
        _ = Matrix.trace (P * (α * dP)) := by rw [hP]
        _ = Matrix.trace ((α * dP) * P) := Matrix.trace_mul_comm _ _
        _ = Matrix.trace (α * (dP * P)) := by simp only [Matrix.mul_assoc]
    rw [hA, hB, zero_sub]
  have hT2 : Matrix.trace (P * (dP * (α * P - P * α))) = Matrix.trace (α * (P * dP)) := by
    rw [Matrix.mul_sub, Matrix.mul_sub, Matrix.trace_sub]
    have hA : Matrix.trace (P * (dP * (α * P))) = Matrix.trace (α * (P * dP)) := by
      calc
        Matrix.trace (P * (dP * (α * P)))
            = Matrix.trace ((P * dP * α) * P) := by simp only [Matrix.mul_assoc]
        _ = Matrix.trace (P * (P * dP * α)) := Matrix.trace_mul_comm _ _
        _ = Matrix.trace ((P * P) * (dP * α)) := by simp only [Matrix.mul_assoc]
        _ = Matrix.trace ((P * dP) * α) := by rw [hP, Matrix.mul_assoc]
        _ = Matrix.trace (α * (P * dP)) := Matrix.trace_mul_comm _ _
    have hB : Matrix.trace (P * (dP * (P * α))) = 0 := by
      calc
        Matrix.trace (P * (dP * (P * α)))
            = Matrix.trace ((P * dP * P) * α) := by simp only [Matrix.mul_assoc]
        _ = Matrix.trace (0 * α) := by rw [hPdPP]
        _ = 0 := by rw [Matrix.zero_mul, Matrix.trace_zero]
    rw [hA, hB, sub_zero]
  rw [Matrix.mul_sub, Matrix.trace_sub, hT1, hT2]
  have hSum : -(-Matrix.trace (α * (dP * P)) - Matrix.trace (α * (P * dP))) =
      Matrix.trace (α * (P * dP + dP * P)) := by
    rw [Matrix.mul_add, Matrix.trace_add]
    ring
  rw [hSum, hdP]

private theorem projector_triple_tangent_trace_zero {n : ℕ}
    (P X Y Z : Matrix (Fin n) (Fin n) ℂ)
    (hP : P * P = P)
    (hX : P * X + X * P = X)
    (hY : P * Y + Y * P = Y)
    (hZ : P * Z + Z * P = Z) :
    Matrix.trace (X * Y * Z) = 0 := by
  let Q : Matrix (Fin n) (Fin n) ℂ := 1 - P
  have hPQ : P * Q = 0 := by
    dsimp only [Q]
    rw [Matrix.mul_sub, Matrix.mul_one, hP, sub_self]
  have hQP : Q * P = 0 := by
    dsimp only [Q]
    rw [Matrix.sub_mul, Matrix.one_mul, hP, sub_self]
  have hOff : ∀ A : Matrix (Fin n) (Fin n) ℂ, P * A + A * P = A →
      A = P * A * Q + Q * A * P := by
    intro A hA
    have hPAP : P * A * P = 0 := (projector_tangent_sandwiches P A hP hA).1
    dsimp only [Q]
    rw [Matrix.mul_sub, Matrix.mul_one, Matrix.sub_mul, Matrix.one_mul,
      Matrix.sub_mul, hPAP, sub_zero, sub_zero, hA]
  have hX' := hOff X hX
  have hY' := hOff Y hY
  have hZ' := hOff Z hZ
  have hProd : X * Y * Z =
      P * X * Q * (Q * Y * P) * (P * Z * Q) + Q * X * P * (P * Y * Q) * (Q * Z * P) := by
    have hXY : X * Y = P * X * Q * (Q * Y * P) + Q * X * P * (P * Y * Q) := by
      conv_lhs => rw [hX', hY']
      rw [Matrix.add_mul, Matrix.mul_add, Matrix.mul_add]
      have hZero1 : P * X * Q * (P * Y * Q) = 0 := by
        calc
          P * X * Q * (P * Y * Q) = (P * X) * (Q * P) * (Y * Q) := by
            simp only [Matrix.mul_assoc]
          _ = 0 := by rw [hQP, Matrix.mul_zero, Matrix.zero_mul]
      have hZero2 : Q * X * P * (Q * Y * P) = 0 := by
        calc
          Q * X * P * (Q * Y * P) = (Q * X) * (P * Q) * (Y * P) := by
            simp only [Matrix.mul_assoc]
          _ = 0 := by rw [hPQ, Matrix.mul_zero, Matrix.zero_mul]
      rw [hZero1, hZero2, zero_add, add_zero]
    conv_lhs => rw [hXY, hZ']
    rw [Matrix.add_mul, Matrix.mul_add, Matrix.mul_add]
    have hZero3 : P * X * Q * (Q * Y * P) * (Q * Z * P) = 0 := by
      calc
        P * X * Q * (Q * Y * P) * (Q * Z * P)
            = (P * X * Q * Q * Y) * (P * Q) * (Z * P) := by simp only [Matrix.mul_assoc]
        _ = 0 := by rw [hPQ, Matrix.mul_zero, Matrix.zero_mul]
    have hZero4 : Q * X * P * (P * Y * Q) * (P * Z * Q) = 0 := by
      calc
        Q * X * P * (P * Y * Q) * (P * Z * Q)
            = (Q * X * P * P * Y) * (Q * P) * (Z * Q) := by simp only [Matrix.mul_assoc]
        _ = 0 := by rw [hQP, Matrix.mul_zero, Matrix.zero_mul]
    rw [hZero3, hZero4, add_zero, zero_add]
  rw [hProd, Matrix.trace_add]
  have hTr1 : Matrix.trace (P * X * Q * (Q * Y * P) * (P * Z * Q)) = 0 := by
    calc
      Matrix.trace (P * X * Q * (Q * Y * P) * (P * Z * Q))
          = Matrix.trace ((P * X * Q * (Q * Y * P) * (P * Z)) * Q) := by
            simp only [Matrix.mul_assoc]
      _ = Matrix.trace (Q * (P * X * Q * (Q * Y * P) * (P * Z))) := Matrix.trace_mul_comm _ _
      _ = Matrix.trace ((Q * P) * (X * Q * (Q * Y * P) * (P * Z))) := by
            simp only [Matrix.mul_assoc]
      _ = 0 := by rw [hQP, Matrix.zero_mul, Matrix.trace_zero]
  have hTr2 : Matrix.trace (Q * X * P * (P * Y * Q) * (Q * Z * P)) = 0 := by
    calc
      Matrix.trace (Q * X * P * (P * Y * Q) * (Q * Z * P))
          = Matrix.trace ((Q * X * P * (P * Y * Q) * (Q * Z)) * P) := by
            simp only [Matrix.mul_assoc]
      _ = Matrix.trace (P * (Q * X * P * (P * Y * Q) * (Q * Z))) := Matrix.trace_mul_comm _ _
      _ = Matrix.trace ((P * Q) * (X * P * (P * Y * Q) * (Q * Z))) := by
            simp only [Matrix.mul_assoc]
      _ = 0 := by rw [hPQ, Matrix.zero_mul, Matrix.trace_zero]
  rw [hTr1, hTr2, add_zero]

private theorem homotopy_exterior_derivative (p q : ℕ) (u v : ℝ) :
    HasDerivAt (fun s => homotopyCurrent2 p q s v)
      (((p + 1 : ℕ) : ℝ) * u ^ p * v ^ q / ((p + q + 2 : ℕ) : ℝ)) u ∧
    HasDerivAt (fun s => homotopyCurrent1 p q u s)
      (-(((q + 1 : ℕ) : ℝ) * u ^ p * v ^ q / ((p + q + 2 : ℕ) : ℝ))) v ∧
    deriv (fun s => homotopyCurrent2 p q s v) u -
      deriv (fun s => homotopyCurrent1 p q u s) v = u ^ p * v ^ q := by
  have hdPos : (0 : ℝ) < ((p + q + 2 : ℕ) : ℝ) := by positivity
  have hdNe : ((p + q + 2 : ℕ) : ℝ) ≠ 0 := ne_of_gt hdPos
  have hD2 : HasDerivAt (fun s => homotopyCurrent2 p q s v)
      (((p + 1 : ℕ) : ℝ) * u ^ p * v ^ q / ((p + q + 2 : ℕ) : ℝ)) u := by
    unfold homotopyCurrent2
    have hPow : HasDerivAt (fun s : ℝ => s ^ (p + 1)) (((p + 1 : ℕ) : ℝ) * u ^ p) u := by
      simpa [Nat.add_sub_cancel] using hasDerivAt_pow (p + 1) u
    exact (hPow.mul_const (v ^ q)).div_const ((p + q + 2 : ℕ) : ℝ)
  have hD1 : HasDerivAt (fun s => homotopyCurrent1 p q u s)
      (-(((q + 1 : ℕ) : ℝ) * u ^ p * v ^ q / ((p + q + 2 : ℕ) : ℝ))) v := by
    unfold homotopyCurrent1
    have hPow : HasDerivAt (fun s : ℝ => s ^ (q + 1)) (((q + 1 : ℕ) : ℝ) * v ^ q) v := by
      simpa [Nat.add_sub_cancel] using hasDerivAt_pow (q + 1) v
    have hMul : HasDerivAt (fun s : ℝ => -(u ^ p * s ^ (q + 1)) / ((p + q + 2 : ℕ) : ℝ))
        (-(u ^ p * (((q + 1 : ℕ) : ℝ) * v ^ q)) / ((p + q + 2 : ℕ) : ℝ)) v :=
      ((hPow.const_mul (u ^ p)).neg).div_const ((p + q + 2 : ℕ) : ℝ)
    convert hMul using 1
    ring
  refine ⟨hD2, hD1, ?_⟩
  rw [hD2.deriv, hD1.deriv]
  have hCast : (((p + q + 2 : ℕ) : ℝ)) = ((p + 1 : ℕ) : ℝ) + ((q + 1 : ℕ) : ℝ) := by
    push_cast
    ring
  field_simp [hdNe]
  rw [hCast]
  ring

/-- **Headline Theorem 1 (Projector Curvature Gauge Identity, Homotopy Exterior Derivative, and Anomaly Cancellation):**
    1. For any finite-dimensional projector `P` (`P^2 = P`), tangent `dP` (`P dP + dP P = dP`), and
       gauge generator `alpha`: `P dP P = 0`, `(1 - P) dP (1 - P) = 0`, and
       `projectorCurvatureForm P (gaugeTangent alpha P) dP = Tr(alpha dP)`.
    2. `projectorCurvatureForm` is strictly antisymmetric
       (`projectorCurvatureForm P X Y = -projectorCurvatureForm P Y X`), vanishes on identical
       arguments, and satisfies the exact algebraic Bianchi closedness identity `d Omega = 0` for
       arbitrary projector tangents `(P_t, P_u, P_v)` and symmetric mixed partials `(P_tu, P_tv, P_uv)`.
    3. For every monomial degree `(p, q)` and `(u, v) in R^2`, the radial homotopy 1-form
       `(homotopyCurrent1, homotopyCurrent2)` satisfies `d_u j_2 - d_v j_1 = u^p v^q` via `HasDerivAt`.
    4. Exact anomaly cancellation for 2D `3-4-5-0` (`sum s q^2 = 0`, `sum q^2 = 50`) vs anomalous
       `3-4-4-0` (`= 9 != 0`) and 4D `SM 16_L` (`U(1)_Y`, `U(1)_Y^3`, `SU(2)_L^2 U(1)_Y`,
       `SU(3)_C^2 U(1)_Y`) contrasted with nonzero anomalous `SM 15_L` (without `e_R^c`), `14`-Weyl
       (without `L_L`), and `13`-Weyl (without `u_R^c`) controls. -/
theorem thm_cd4gm_projector_curvature_gauge_identity_and_anomaly_cancellation :
    (∀ (n : ℕ) (P dP α : Matrix (Fin n) (Fin n) ℂ),
      P * P = P → P * dP + dP * P = dP →
      P * dP * P = 0 ∧
      (1 - P) * dP * (1 - P) = 0 ∧
      projectorCurvatureForm P (gaugeTangent α P) dP = Matrix.trace (α * dP)) ∧
    (∀ (n : ℕ) (P X Y : Matrix (Fin n) (Fin n) ℂ),
      projectorCurvatureForm P X Y = -(projectorCurvatureForm P Y X) ∧
      projectorCurvatureForm P X X = 0) ∧
    (∀ (n : ℕ) (P Pt Pu Pv Ptu Ptv Puv : Matrix (Fin n) (Fin n) ℂ),
      P * P = P →
      P * Pt + Pt * P = Pt → P * Pu + Pu * P = Pu → P * Pv + Pv * P = Pv →
      (projectorCurvatureForm Pt Pu Pv + projectorCurvatureForm Pu Pv Pt +
       projectorCurvatureForm Pv Pt Pu) +
      (projectorCurvatureForm P Ptu Pv + projectorCurvatureForm P Pu Ptv +
       projectorCurvatureForm P Puv Pt + projectorCurvatureForm P Pv Ptu +
       projectorCurvatureForm P Ptv Pu + projectorCurvatureForm P Pt Puv) = 0) ∧
    (∀ (p q : ℕ) (u v : ℝ),
      HasDerivAt (fun s => homotopyCurrent2 p q s v)
        (((p + 1 : ℕ) : ℝ) * u ^ p * v ^ q / ((p + q + 2 : ℕ) : ℝ)) u ∧
      HasDerivAt (fun s => homotopyCurrent1 p q u s)
        (-(((q + 1 : ℕ) : ℝ) * u ^ p * v ^ q / ((p + q + 2 : ℕ) : ℝ))) v ∧
      deriv (fun s => homotopyCurrent2 p q s v) u -
        deriv (fun s => homotopyCurrent1 p q u s) v = u ^ p * v ^ q) ∧
    ((∑ i : Fin 4, chiralitySign2D i * (charge2D i) ^ 2) = 0 ∧
     (∑ i : Fin 4, (charge2D i) ^ 2) = 50 ∧
     (∑ i : Fin 4, chiralitySign2D i * (charge2DAnomalous i) ^ 2) = 9 ∧
     (∑ i : Fin 16, sm16Hypercharge i) = 0 ∧
     (∑ i : Fin 16, (sm16Hypercharge i) ^ 3) = 0 ∧
     (∑ i : Fin 16, sm16DoubletWeight i * sm16Hypercharge i) = 0 ∧
     (∑ i : Fin 16, sm16DoubletWeight i) = 8 ∧
     (∑ i : Fin 16, sm16ColorWeight i * sm16Hypercharge i) = 0 ∧
     (∑ i : Fin 16, sm16ColorWeight i) = 12 ∧
     (∑ i : Fin 16, if i.val = 14 then 0 else sm16Hypercharge i) = -6 ∧
     (∑ i : Fin 16, if i.val = 14 then 0 else (sm16Hypercharge i) ^ 3) = -216 ∧
     (∑ i : Fin 16, if i.val = 12 ∨ i.val = 13 then 0 else sm16Hypercharge i) = 6 ∧
     (∑ i : Fin 16, if i.val = 12 ∨ i.val = 13 then 0 else (sm16Hypercharge i) ^ 3) = 54 ∧
     (∑ i : Fin 16, if i.val = 12 ∨ i.val = 13 then 0 else sm16DoubletWeight i * sm16Hypercharge i) = 6 ∧
     (∑ i : Fin 16, if i.val = 6 ∨ i.val = 7 ∨ i.val = 8 then 0 else sm16ColorWeight i * sm16Hypercharge i) = 12) := by
  refine ⟨?_, ?_, ?_, homotopy_exterior_derivative, ?_⟩
  · intro n P dP α hP hdP
    have hSand := projector_tangent_sandwiches P dP hP hdP
    exact ⟨hSand.1, hSand.2, projector_gauge_curvature_identity P dP α hP hdP⟩
  · intro n P X Y
    constructor
    · unfold projectorCurvatureForm
      have hNeg : Y * X - X * Y = -(X * Y - Y * X) := by abel
      rw [hNeg, Matrix.mul_neg, Matrix.trace_neg, mul_neg, neg_neg]
    · unfold projectorCurvatureForm
      rw [sub_self, Matrix.mul_zero, Matrix.trace_zero, mul_zero]
  · intro n P Pt Pu Pv Ptu Ptv Puv hP hPt hPu hPv
    have hFirst :
        projectorCurvatureForm Pt Pu Pv + projectorCurvatureForm Pu Pv Pt +
        projectorCurvatureForm Pv Pt Pu = 0 := by
      have h1 : Matrix.trace (Pt * Pu * Pv) = 0 :=
        projector_triple_tangent_trace_zero P Pt Pu Pv hP hPt hPu hPv
      have h2 : Matrix.trace (Pt * Pv * Pu) = 0 :=
        projector_triple_tangent_trace_zero P Pt Pv Pu hP hPt hPv hPu
      have h3 : Matrix.trace (Pu * Pv * Pt) = 0 :=
        projector_triple_tangent_trace_zero P Pu Pv Pt hP hPu hPv hPt
      have h4 : Matrix.trace (Pu * Pt * Pv) = 0 :=
        projector_triple_tangent_trace_zero P Pu Pt Pv hP hPu hPt hPv
      have h5 : Matrix.trace (Pv * Pt * Pu) = 0 :=
        projector_triple_tangent_trace_zero P Pv Pt Pu hP hPv hPt hPu
      have h6 : Matrix.trace (Pv * Pu * Pt) = 0 :=
        projector_triple_tangent_trace_zero P Pv Pu Pt hP hPv hPu hPt
      have hB : ∀ A B C : Matrix (Fin n) (Fin n) ℂ,
          Matrix.trace (A * B * C) = 0 → Matrix.trace (A * C * B) = 0 →
          projectorCurvatureForm A B C = 0 := by
        intro A B C hABC hACB
        unfold projectorCurvatureForm
        rw [Matrix.mul_sub, Matrix.trace_sub, ← Matrix.mul_assoc, ← Matrix.mul_assoc,
          hABC, hACB, sub_self, mul_zero]
      rw [hB Pt Pu Pv h1 h2, hB Pu Pv Pt h3 h4, hB Pv Pt Pu h5 h6, add_zero, add_zero]
    have hAnti : ∀ A B : Matrix (Fin n) (Fin n) ℂ,
        projectorCurvatureForm P A B + projectorCurvatureForm P B A = 0 := by
      intro A B
      unfold projectorCurvatureForm
      have hNeg : B * A - A * B = -(A * B - B * A) := by abel
      rw [hNeg, Matrix.mul_neg, Matrix.trace_neg, mul_neg, add_neg_cancel]
    have hSecond :
        projectorCurvatureForm P Ptu Pv + projectorCurvatureForm P Pu Ptv +
        projectorCurvatureForm P Puv Pt + projectorCurvatureForm P Pv Ptu +
        projectorCurvatureForm P Ptv Pu + projectorCurvatureForm P Pt Puv = 0 := by
      calc
        projectorCurvatureForm P Ptu Pv + projectorCurvatureForm P Pu Ptv +
            projectorCurvatureForm P Puv Pt + projectorCurvatureForm P Pv Ptu +
            projectorCurvatureForm P Ptv Pu + projectorCurvatureForm P Pt Puv
            = (projectorCurvatureForm P Ptu Pv + projectorCurvatureForm P Pv Ptu) +
              (projectorCurvatureForm P Pu Ptv + projectorCurvatureForm P Ptv Pu) +
              (projectorCurvatureForm P Puv Pt + projectorCurvatureForm P Pt Puv) := by ring
        _ = 0 + 0 + 0 := by rw [hAnti Ptu Pv, hAnti Pu Ptv, hAnti Puv Pt]
        _ = 0 := by ring
    rw [hFirst, hSecond, add_zero]
  · refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩ <;> decide

/-! ## Section 2: `W(F_4)` Rank-4 Isotropy, Bandwidth Compression, and On-Site Diagonal Shift -/

private def axisDeltaZ (μ ν : Fin 4) : ℤ :=
  if μ = ν then 1 else 0

/-- Real coordinate-axis indicator `delta_{mu nu}` on `Fin 4`. -/
def axisDeltaR (μ ν : Fin 4) : ℝ :=
  if μ = ν then 1 else 0

/-- Exact integer coordinates of the `24` nearest-neighbor lattice vectors `+-e_mu +- e_nu` of 4D `D_4`. -/
def d4VecInt (i : Fin 24) (μ : Fin 4) : ℤ :=
  match i.val, μ.val with
  | 0, 0 => 1  | 0, 1 => 1
  | 1, 0 => 1  | 1, 1 => -1
  | 2, 0 => -1 | 2, 1 => 1
  | 3, 0 => -1 | 3, 1 => -1
  | 4, 0 => 1  | 4, 2 => 1
  | 5, 0 => 1  | 5, 2 => -1
  | 6, 0 => -1 | 6, 2 => 1
  | 7, 0 => -1 | 7, 2 => -1
  | 8, 0 => 1  | 8, 3 => 1
  | 9, 0 => 1  | 9, 3 => -1
  | 10, 0 => -1 | 10, 3 => 1
  | 11, 0 => -1 | 11, 3 => -1
  | 12, 1 => 1  | 12, 2 => 1
  | 13, 1 => 1  | 13, 2 => -1
  | 14, 1 => -1 | 14, 2 => 1
  | 15, 1 => -1 | 15, 2 => -1
  | 16, 1 => 1  | 16, 3 => 1
  | 17, 1 => 1  | 17, 3 => -1
  | 18, 1 => -1 | 18, 3 => 1
  | 19, 1 => -1 | 19, 3 => -1
  | 20, 2 => 1  | 20, 3 => 1
  | 21, 2 => 1  | 21, 3 => -1
  | 22, 2 => -1 | 22, 3 => 1
  | 23, 2 => -1 | 23, 3 => -1
  | _, _ => 0

/-- Exact `24` nearest-neighbor lattice vectors `+-e_mu +- e_nu` (`mu < nu`) of 4D `D_4`. -/
def d4Vec (i : Fin 24) (μ : Fin 4) : ℝ :=
  (d4VecInt i μ : ℝ)

/-- Exact integer coordinates of the `8` nearest-neighbor axial lattice vectors `+-e_mu` of 4D `Z^4`. -/
def z4VecInt (i : Fin 8) (μ : Fin 4) : ℤ :=
  if i.val / 2 = μ.val then (if i.val % 2 = 0 then 1 else -1) else 0

/-- Exact `8` nearest-neighbor axial lattice vectors `+-e_mu` of 4D `Z^4`. -/
def z4Vec (i : Fin 8) (μ : Fin 4) : ℝ :=
  (z4VecInt i μ : ℝ)

/-- Continuum-normalized `D_4` doubler-lifting dispersion term
    `W_{D_4}(p) = (1/12) sum_{i=1}^{24} (1 - cos(d_i . p))` (`W_{D_4}(p) = (1/2) p^2 + O(p^4)`). -/
noncomputable def d4BandwidthTerm (p : Fin 4 → ℝ) : ℝ :=
  (1 / 12 : ℝ) * ∑ i : Fin 24, (1 - Real.cos (∑ μ : Fin 4, d4Vec i μ * p μ))

/-- Continuum-normalized `Z^4` doubler-lifting dispersion term
    `W_{Z^4}(p) = (1/2) sum_{i=1}^{8} (1 - cos(z_i . p))` (`W_{Z^4}(p) = (1/2) p^2 + O(p^4)`). -/
noncomputable def z4BandwidthTerm (p : Fin 4 → ℝ) : ℝ :=
  (1 / 2 : ℝ) * ∑ i : Fin 8, (1 - Real.cos (∑ μ : Fin 4, z4Vec i μ * p μ))

/-- On-site diagonal shift `W_0 r_W - m_0` of the kernel `H = gamma_5 (D - m_0)` at on-site
    weight `W_0`, lifting parameter `r_W`, and negative mass `m_0` (strictly the on-site diagonal
    shift, not an off-diagonal hopping-norm ratio). -/
def onSiteDiagonalShift (w0 r m : ℝ) : ℝ :=
  w0 * r - m

private theorem axisDeltaZ_cast (μ ν : Fin 4) : (axisDeltaZ μ ν : ℝ) = axisDeltaR μ ν := by
  unfold axisDeltaZ axisDeltaR
  by_cases h : μ = ν
  · simp only [h, ↓reduceIte, Int.cast_one]
  · simp only [h, ↓reduceIte, Int.cast_zero]

private theorem d4VecInt_moment2 :
    ∀ μ ν : Fin 4, (∑ i : Fin 24, d4VecInt i μ * d4VecInt i ν) = 12 * axisDeltaZ μ ν := by
  decide

private theorem z4VecInt_moment2 :
    ∀ μ ν : Fin 4, (∑ i : Fin 8, z4VecInt i μ * z4VecInt i ν) = 2 * axisDeltaZ μ ν := by
  decide

private theorem d4VecInt_moment4 :
    ∀ μ ν ρ σ : Fin 4,
      (∑ i : Fin 24, d4VecInt i μ * d4VecInt i ν * d4VecInt i ρ * d4VecInt i σ) =
        4 * (axisDeltaZ μ ν * axisDeltaZ ρ σ +
             axisDeltaZ μ ρ * axisDeltaZ ν σ +
             axisDeltaZ μ σ * axisDeltaZ ν ρ) := by
  intro μ
  fin_cases μ <;> decide

private theorem z4VecInt_anisotropy :
    (∑ i : Fin 8, z4VecInt i 0 ^ 4) = 2 ∧
    (∑ i : Fin 8, z4VecInt i 0 ^ 2 * z4VecInt i 1 ^ 2) = 0 := by
  decide

private theorem d4Vec_moment2 (μ ν : Fin 4) :
    (∑ i : Fin 24, d4Vec i μ * d4Vec i ν) = 12 * axisDeltaR μ ν := by
  unfold d4Vec
  rw [← axisDeltaZ_cast]
  exact_mod_cast d4VecInt_moment2 μ ν

private theorem z4Vec_moment2 (μ ν : Fin 4) :
    (∑ i : Fin 8, z4Vec i μ * z4Vec i ν) = 2 * axisDeltaR μ ν := by
  unfold z4Vec
  rw [← axisDeltaZ_cast]
  exact_mod_cast z4VecInt_moment2 μ ν

private theorem d4Vec_moment4 (μ ν ρ σ : Fin 4) :
    (∑ i : Fin 24, d4Vec i μ * d4Vec i ν * d4Vec i ρ * d4Vec i σ) =
      4 * (axisDeltaR μ ν * axisDeltaR ρ σ +
           axisDeltaR μ ρ * axisDeltaR ν σ +
           axisDeltaR μ σ * axisDeltaR ν ρ) := by
  unfold d4Vec
  rw [← axisDeltaZ_cast μ ν, ← axisDeltaZ_cast ρ σ, ← axisDeltaZ_cast μ ρ,
    ← axisDeltaZ_cast ν σ, ← axisDeltaZ_cast μ σ, ← axisDeltaZ_cast ν ρ]
  exact_mod_cast d4VecInt_moment4 μ ν ρ σ

private theorem d4Vec_quartic_isotropic (v : Fin 4 → ℝ) :
    (∑ i : Fin 24, (∑ μ : Fin 4, d4Vec i μ * v μ) ^ 4) =
      12 * (∑ μ : Fin 4, v μ ^ 2) ^ 2 := by
  have hQuad : ∀ i : Fin 24,
      (∑ μ : Fin 4, d4Vec i μ * v μ) ^ 4 =
        ∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
          (d4Vec i μ * d4Vec i ν * d4Vec i ρ * d4Vec i σ) * (v μ * v ν * v ρ * v σ) := by
    intro i
    simp only [Fin.sum_univ_four]
    ring
  have hSwap :
      (∑ i : Fin 24,
        ∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
          (d4Vec i μ * d4Vec i ν * d4Vec i ρ * d4Vec i σ) * (v μ * v ν * v ρ * v σ)) =
      ∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
        (∑ i : Fin 24, d4Vec i μ * d4Vec i ν * d4Vec i ρ * d4Vec i σ) *
          (v μ * v ν * v ρ * v σ) := by
    simp_rw [Finset.sum_mul]
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun μ _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun ν _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun ρ _ => ?_
    rw [Finset.sum_comm]
  simp_rw [hQuad]
  rw [hSwap]
  simp_rw [d4Vec_moment4]
  simp only [Fin.sum_univ_four, axisDeltaR]
  norm_num
  ring

private theorem cos_pair_block (a b : ℝ) :
    (1 - Real.cos (a + b)) + (1 - Real.cos (a - b)) +
    (1 - Real.cos (-a + b)) + (1 - Real.cos (-a - b)) =
      4 - 4 * Real.cos a * Real.cos b := by
  have h1 : Real.cos (-a + b) = Real.cos (a - b) := by
    have hEq : -a + b = -(a - b) := by ring
    rw [hEq, Real.cos_neg]
  have h2 : Real.cos (-a - b) = Real.cos (a + b) := by
    have hEq : -a - b = -(a + b) := by ring
    rw [hEq, Real.cos_neg]
  rw [h1, h2, Real.cos_add, Real.cos_sub]
  ring

private theorem sum_fin24 (g : Fin 24 → ℝ) :
    (∑ i : Fin 24, g i) =
      (g 0 + g 1 + g 2 + g 3) + (g 4 + g 5 + g 6 + g 7) +
      (g 8 + g 9 + g 10 + g 11) + (g 12 + g 13 + g 14 + g 15) +
      (g 16 + g 17 + g 18 + g 19) + (g 20 + g 21 + g 22 + g 23) := by
  have hList : (Finset.univ : Finset (Fin 24)).val =
      Multiset.ofList [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
                       12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23] := by
    decide
  rw [Finset.sum, hList]
  simp only [Multiset.map_coe, Multiset.sum_coe, List.map_cons, List.map_nil,
    List.sum_cons, List.sum_nil]
  ring

private theorem d4_cos_block (p : Fin 4 → ℝ) (i0 i1 i2 i3 : Fin 24) (a b : ℝ)
    (h0 : (∑ μ : Fin 4, d4Vec i0 μ * p μ) = a + b)
    (h1 : (∑ μ : Fin 4, d4Vec i1 μ * p μ) = a - b)
    (h2 : (∑ μ : Fin 4, d4Vec i2 μ * p μ) = -a + b)
    (h3 : (∑ μ : Fin 4, d4Vec i3 μ * p μ) = -a - b) :
    (1 - Real.cos (∑ μ : Fin 4, d4Vec i0 μ * p μ)) +
    (1 - Real.cos (∑ μ : Fin 4, d4Vec i1 μ * p μ)) +
    (1 - Real.cos (∑ μ : Fin 4, d4Vec i2 μ * p μ)) +
    (1 - Real.cos (∑ μ : Fin 4, d4Vec i3 μ * p μ)) =
      4 - 4 * Real.cos a * Real.cos b := by
  rw [h0, h1, h2, h3]
  exact cos_pair_block a b

private theorem d4_dot_eq (k : Fin 24) (c0 c1 c2 c3 : ℤ)
    (h0 : d4VecInt k 0 = c0) (h1 : d4VecInt k 1 = c1)
    (h2 : d4VecInt k 2 = c2) (h3 : d4VecInt k 3 = c3) (p : Fin 4 → ℝ) :
    (∑ μ : Fin 4, d4Vec k μ * p μ) =
      (c0 : ℝ) * p 0 + (c1 : ℝ) * p 1 + (c2 : ℝ) * p 2 + (c3 : ℝ) * p 3 := by
  simp only [Fin.sum_univ_four, d4Vec, h0, h1, h2, h3]

private theorem d4BandwidthTerm_closed_form (p : Fin 4 → ℝ) :
    d4BandwidthTerm p =
      (1 / 3 : ℝ) * (6 -
        (Real.cos (p 0) * Real.cos (p 1) + Real.cos (p 0) * Real.cos (p 2) +
         Real.cos (p 0) * Real.cos (p 3) + Real.cos (p 1) * Real.cos (p 2) +
         Real.cos (p 1) * Real.cos (p 3) + Real.cos (p 2) * Real.cos (p 3))) := by
  unfold d4BandwidthTerm
  rw [sum_fin24]
  have hB01 := d4_cos_block p 0 1 2 3 (p 0) (p 1)
    (by rw [d4_dot_eq 0 1 1 0 0 rfl rfl rfl rfl]; norm_num)
    (by rw [d4_dot_eq 1 1 (-1) 0 0 rfl rfl rfl rfl]; norm_num; ring)
    (by rw [d4_dot_eq 2 (-1) 1 0 0 rfl rfl rfl rfl]; norm_num)
    (by rw [d4_dot_eq 3 (-1) (-1) 0 0 rfl rfl rfl rfl]; norm_num; ring)
  have hB02 := d4_cos_block p 4 5 6 7 (p 0) (p 2)
    (by rw [d4_dot_eq 4 1 0 1 0 rfl rfl rfl rfl]; norm_num)
    (by rw [d4_dot_eq 5 1 0 (-1) 0 rfl rfl rfl rfl]; norm_num; ring)
    (by rw [d4_dot_eq 6 (-1) 0 1 0 rfl rfl rfl rfl]; norm_num)
    (by rw [d4_dot_eq 7 (-1) 0 (-1) 0 rfl rfl rfl rfl]; norm_num; ring)
  have hB03 := d4_cos_block p 8 9 10 11 (p 0) (p 3)
    (by rw [d4_dot_eq 8 1 0 0 1 rfl rfl rfl rfl]; norm_num)
    (by rw [d4_dot_eq 9 1 0 0 (-1) rfl rfl rfl rfl]; norm_num; ring)
    (by rw [d4_dot_eq 10 (-1) 0 0 1 rfl rfl rfl rfl]; norm_num)
    (by rw [d4_dot_eq 11 (-1) 0 0 (-1) rfl rfl rfl rfl]; norm_num; ring)
  have hB12 := d4_cos_block p 12 13 14 15 (p 1) (p 2)
    (by rw [d4_dot_eq 12 0 1 1 0 rfl rfl rfl rfl]; norm_num)
    (by rw [d4_dot_eq 13 0 1 (-1) 0 rfl rfl rfl rfl]; norm_num; ring)
    (by rw [d4_dot_eq 14 0 (-1) 1 0 rfl rfl rfl rfl]; norm_num)
    (by rw [d4_dot_eq 15 0 (-1) (-1) 0 rfl rfl rfl rfl]; norm_num; ring)
  have hB13 := d4_cos_block p 16 17 18 19 (p 1) (p 3)
    (by rw [d4_dot_eq 16 0 1 0 1 rfl rfl rfl rfl]; norm_num)
    (by rw [d4_dot_eq 17 0 1 0 (-1) rfl rfl rfl rfl]; norm_num; ring)
    (by rw [d4_dot_eq 18 0 (-1) 0 1 rfl rfl rfl rfl]; norm_num)
    (by rw [d4_dot_eq 19 0 (-1) 0 (-1) rfl rfl rfl rfl]; norm_num; ring)
  have hB23 := d4_cos_block p 20 21 22 23 (p 2) (p 3)
    (by rw [d4_dot_eq 20 0 0 1 1 rfl rfl rfl rfl]; norm_num)
    (by rw [d4_dot_eq 21 0 0 1 (-1) rfl rfl rfl rfl]; norm_num; ring)
    (by rw [d4_dot_eq 22 0 0 (-1) 1 rfl rfl rfl rfl]; norm_num)
    (by rw [d4_dot_eq 23 0 0 (-1) (-1) rfl rfl rfl rfl]; norm_num; ring)
  rw [hB01, hB02, hB03, hB12, hB13, hB23]
  ring

private theorem z4BandwidthTerm_closed_form (p : Fin 4 → ℝ) :
    z4BandwidthTerm p =
      4 - (Real.cos (p 0) + Real.cos (p 1) + Real.cos (p 2) + Real.cos (p 3)) := by
  unfold z4BandwidthTerm
  simp only [Fin.sum_univ_eight, Fin.sum_univ_four, z4Vec, z4VecInt]
  norm_num [Real.cos_neg]
  ring

/-- **Headline Theorem 2 (`W(F_4)` Rank-4 Isotropy, Bandwidth Compression, and On-Site Diagonal Shift):**
    1. Exact rank-2 isotropy: `sum d4Vec i mu * d4Vec i nu = 12 delta_{mu nu}` on `D_4` vs
       `2 delta_{mu nu}` on `Z^4`.
    2. Exact `W(F_4)` spherical 5-design rank-4 isotropy on `D_4`:
       `sum d4Vec i mu * d4Vec i nu * d4Vec i rho * d4Vec i sigma = 4 (delta_{mu nu} delta_{rho sigma} + delta_{mu rho} delta_{nu sigma} + delta_{mu sigma} delta_{nu rho})`,
       exact `O(4)` quartic polynomial contraction `sum (d_i . v)^4 = 12 (sum v_mu^2)^2`, and
       exact `12 : 4 = 3 : 1` isotropic ratio contrasted with `Z^4` (`2 : 0`, violating `3 : 1`).
    3. Exact Brillouin-zone bandwidth bounds and attainment: `0 <= W_{D_4}(p) <= 8/3` (attained at
       `(0, 0, pi, pi)`, doubler value `2` at `(pi, 0, 0, 0)` with nontrivial `{0, pi}^4` corner
       floor `>= 2`), `0 <= W_{Z^4}(p) <= 8` (attained at `(pi, pi, pi, pi)`, doubler value `2` at
       `(pi, 0, 0, 0)` with nonzero `{0, pi}^4` corner floor `>= 2`), bandwidth compression ratio
       `8 / (8/3) = 3`, and upper-band compression above the doubler value `2`:
       `(8 - 2) / (8/3 - 2) = 9`.
    4. Exact on-site Brillouin-zone center values `W_{D_4}(pi/2, ...) = 2`, `W_{Z^4}(pi/2, ...) = 4`,
       and exact on-site diagonal shift ratio `(2 r_W - m_0) / (4 r_W - m_0) = 1 / 3` at
       `(r_W, m_0) = (1, 1)` (the on-site diagonal shift ratio, not an off-diagonal hopping-norm
       ratio). -/
theorem thm_cd4gm_wf4_isotropy_bandwidth_and_onsite_diagonal_shift :
    (∀ μ ν : Fin 4, (∑ i : Fin 24, d4Vec i μ * d4Vec i ν) = 12 * axisDeltaR μ ν) ∧
    (∀ μ ν : Fin 4, (∑ i : Fin 8, z4Vec i μ * z4Vec i ν) = 2 * axisDeltaR μ ν) ∧
    (∀ μ ν ρ σ : Fin 4,
      (∑ i : Fin 24, d4Vec i μ * d4Vec i ν * d4Vec i ρ * d4Vec i σ) =
        4 * (axisDeltaR μ ν * axisDeltaR ρ σ +
             axisDeltaR μ ρ * axisDeltaR ν σ +
             axisDeltaR μ σ * axisDeltaR ν ρ)) ∧
    (∀ v : Fin 4 → ℝ,
      (∑ i : Fin 24, (∑ μ : Fin 4, d4Vec i μ * v μ) ^ 4) =
        12 * (∑ μ : Fin 4, v μ ^ 2) ^ 2) ∧
    ((∑ i : Fin 24, d4Vec i 0 ^ 4) = 12 ∧
     (∑ i : Fin 24, d4Vec i 0 ^ 2 * d4Vec i 1 ^ 2) = 4 ∧
     (∑ i : Fin 24, d4Vec i 0 ^ 4) = 3 * (∑ i : Fin 24, d4Vec i 0 ^ 2 * d4Vec i 1 ^ 2) ∧
     (∑ i : Fin 8, z4Vec i 0 ^ 4) = 2 ∧
     (∑ i : Fin 8, z4Vec i 0 ^ 2 * z4Vec i 1 ^ 2) = 0 ∧
     (∑ i : Fin 8, z4Vec i 0 ^ 4) ≠ 3 * (∑ i : Fin 8, z4Vec i 0 ^ 2 * z4Vec i 1 ^ 2)) ∧
    ((∀ p : Fin 4 → ℝ, 0 ≤ d4BandwidthTerm p ∧ d4BandwidthTerm p ≤ (8 / 3 : ℝ)) ∧
     d4BandwidthTerm ![0, 0, Real.pi, Real.pi] = (8 / 3 : ℝ) ∧
     d4BandwidthTerm ![Real.pi, 0, 0, 0] = 2 ∧
     (∀ b : Fin 4 → Bool, (∃ μ ν : Fin 4, b μ ≠ b ν) →
       2 ≤ d4BandwidthTerm (fun μ => if b μ then Real.pi else 0)) ∧
     (∀ p : Fin 4 → ℝ, 0 ≤ z4BandwidthTerm p ∧ z4BandwidthTerm p ≤ 8) ∧
     z4BandwidthTerm ![Real.pi, Real.pi, Real.pi, Real.pi] = 8 ∧
     z4BandwidthTerm ![Real.pi, 0, 0, 0] = 2 ∧
     (∀ b : Fin 4 → Bool, (∃ μ : Fin 4, b μ = true) →
       2 ≤ z4BandwidthTerm (fun μ => if b μ then Real.pi else 0)) ∧
     (8 : ℝ) / (8 / 3 : ℝ) = 3 ∧
     ((8 / 3 : ℝ) - 2 = (2 / 3 : ℝ) ∧ (8 : ℝ) - 2 = 6 ∧ (6 : ℝ) / (2 / 3 : ℝ) = 9)) ∧
    (d4BandwidthTerm ![Real.pi / 2, Real.pi / 2, Real.pi / 2, Real.pi / 2] = 2 ∧
     z4BandwidthTerm ![Real.pi / 2, Real.pi / 2, Real.pi / 2, Real.pi / 2] = 4 ∧
     onSiteDiagonalShift 2 1 1 = 1 ∧
     onSiteDiagonalShift 4 1 1 = 3 ∧
     onSiteDiagonalShift 2 1 1 / onSiteDiagonalShift 4 1 1 = (1 / 3 : ℝ)) := by
  refine ⟨d4Vec_moment2, z4Vec_moment2, d4Vec_moment4, d4Vec_quartic_isotropic, ?_, ?_, ?_⟩
  · have hD4_0000 : (∑ i : Fin 24, d4Vec i 0 ^ 4) = 12 := by
      have h := d4Vec_moment4 0 0 0 0
      have hPow : ∀ i : Fin 24, d4Vec i 0 ^ 4 = d4Vec i 0 * d4Vec i 0 * d4Vec i 0 * d4Vec i 0 :=
        fun i => by ring
      simp_rw [hPow]
      rw [h]
      unfold axisDeltaR
      norm_num
    have hD4_0011 : (∑ i : Fin 24, d4Vec i 0 ^ 2 * d4Vec i 1 ^ 2) = 4 := by
      have h := d4Vec_moment4 0 0 1 1
      have hPow : ∀ i : Fin 24,
          d4Vec i 0 ^ 2 * d4Vec i 1 ^ 2 = d4Vec i 0 * d4Vec i 0 * d4Vec i 1 * d4Vec i 1 :=
        fun i => by ring
      simp_rw [hPow]
      rw [h]
      unfold axisDeltaR
      norm_num
    have hZ4_0000 : (∑ i : Fin 8, z4Vec i 0 ^ 4) = 2 := by
      unfold z4Vec
      exact_mod_cast z4VecInt_anisotropy.1
    have hZ4_0011 : (∑ i : Fin 8, z4Vec i 0 ^ 2 * z4Vec i 1 ^ 2) = 0 := by
      unfold z4Vec
      exact_mod_cast z4VecInt_anisotropy.2
    refine ⟨hD4_0000, hD4_0011, ?_, hZ4_0000, hZ4_0011, ?_⟩
    · rw [hD4_0000, hD4_0011]; norm_num
    · rw [hZ4_0000, hZ4_0011]; norm_num
  · refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, by norm_num, by norm_num, by norm_num, by norm_num⟩
    · intro p
      constructor
      · unfold d4BandwidthTerm
        apply mul_nonneg (by norm_num)
        refine Finset.sum_nonneg fun i _ => ?_
        linarith [Real.cos_le_one (∑ μ : Fin 4, d4Vec i μ * p μ)]
      · rw [d4BandwidthTerm_closed_form]
        set c0 := Real.cos (p 0)
        set c1 := Real.cos (p 1)
        set c2 := Real.cos (p 2)
        set c3 := Real.cos (p 3)
        have h0 : c0 ^ 2 ≤ 1 := Real.cos_sq_le_one (p 0)
        have h1 : c1 ^ 2 ≤ 1 := Real.cos_sq_le_one (p 1)
        have h2 : c2 ^ 2 ≤ 1 := Real.cos_sq_le_one (p 2)
        have h3 : c3 ^ 2 ≤ 1 := Real.cos_sq_le_one (p 3)
        have hSq : 0 ≤ (c0 + c1 + c2 + c3) ^ 2 := sq_nonneg _
        nlinarith
    · rw [d4BandwidthTerm_closed_form]
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val,
        Real.cos_zero, Real.cos_pi]
      norm_num
    · rw [d4BandwidthTerm_closed_form]
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val,
        Real.cos_zero, Real.cos_pi]
      norm_num
    · intro b hb
      rw [d4BandwidthTerm_closed_form]
      have hNotConst : ¬ (b 0 = b 1 ∧ b 1 = b 2 ∧ b 2 = b 3) := by
        rintro ⟨h01, h12, h23⟩
        rcases hb with ⟨μ, ν, hne⟩
        fin_cases μ <;> fin_cases ν <;> simp_all
      cases h0 : b 0 <;> cases h1 : b 1 <;> cases h2 : b 2 <;> cases h3 : b 3
      all_goals
        simp only [h0, h1, h2, h3, Bool.false_eq_true, ↓reduceIte, Real.cos_zero,
          Real.cos_pi] at hNotConst ⊢
        first | exact False.elim (hNotConst ⟨trivial, trivial, trivial⟩) | norm_num
    · intro p
      rw [z4BandwidthTerm_closed_form]
      constructor <;>
        linarith [Real.cos_le_one (p 0), Real.cos_le_one (p 1), Real.cos_le_one (p 2),
          Real.cos_le_one (p 3), Real.neg_one_le_cos (p 0), Real.neg_one_le_cos (p 1),
          Real.neg_one_le_cos (p 2), Real.neg_one_le_cos (p 3)]
    · rw [z4BandwidthTerm_closed_form]
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val, Real.cos_pi]
      norm_num
    · rw [z4BandwidthTerm_closed_form]
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val,
        Real.cos_zero, Real.cos_pi]
      norm_num
    · intro b hb
      rw [z4BandwidthTerm_closed_form]
      have hNotAllFalse : ¬ (b 0 = false ∧ b 1 = false ∧ b 2 = false ∧ b 3 = false) := by
        rintro ⟨h0, h1, h2, h3⟩
        rcases hb with ⟨μ, htrue⟩
        fin_cases μ <;> simp_all
      cases h0 : b 0 <;> cases h1 : b 1 <;> cases h2 : b 2 <;> cases h3 : b 3
      all_goals
        simp only [h0, h1, h2, h3, Bool.false_eq_true, ↓reduceIte, Real.cos_zero,
          Real.cos_pi] at hNotAllFalse ⊢
        first | exact False.elim (hNotAllFalse ⟨trivial, trivial, trivial, trivial⟩) | norm_num
  · refine ⟨?_, ?_, ?_, ?_, ?_⟩
    · rw [d4BandwidthTerm_closed_form]
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val, Real.cos_pi_div_two]
      norm_num
    · rw [z4BandwidthTerm_closed_form]
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val, Real.cos_pi_div_two]
      norm_num
    · unfold onSiteDiagonalShift; norm_num
    · unfold onSiteDiagonalShift; norm_num
    · unfold onSiteDiagonalShift; norm_num

/-! ## Section 3: Nonzero-Sector Rank Shift, `SU(2)` Pseudoreality, and Non-Abelian Obstructions -/

/-- Left-handed chiral projector `P_L = (1/2) (1 + gamma_hat_5)` for an involution `gamma_hat_5`. -/
noncomputable def chiralProjL {n : ℕ} (gh5 : Matrix (Fin n) (Fin n) ℂ) :
    Matrix (Fin n) (Fin n) ℂ :=
  ((2 : ℂ)⁻¹) • ((1 : Matrix (Fin n) (Fin n) ℂ) + gh5)

/-- Right-handed chiral projector `P_R = (1/2) (1 - gamma_hat_5)` for an involution `gamma_hat_5`. -/
noncomputable def chiralProjR {n : ℕ} (gh5 : Matrix (Fin n) (Fin n) ℂ) :
    Matrix (Fin n) (Fin n) ℂ :=
  ((2 : ℂ)⁻¹) • ((1 : Matrix (Fin n) (Fin n) ℂ) - gh5)

/-- Standard traceless Hermitian `2 x 2` `SU(2)` generators `(sigma_1, sigma_2, sigma_3)`. -/
def su2Gen (a : Fin 3) : Matrix (Fin 2) (Fin 2) ℂ :=
  match a.val with
  | 0 => !![0, 1; 1, 0]
  | 1 => !![0, -Complex.I; Complex.I, 0]
  | _ => !![1, 0; 0, -1]

/-- Symmetric cubic anomaly trace `d(A, B, C) = Tr((A B + B A) C)` for finite-dimensional generators. -/
def symCubicTrace {n : ℕ} (A B C : Matrix (Fin n) (Fin n) ℂ) : ℂ :=
  Matrix.trace ((A * B + B * A) * C)

private theorem trace_mul_curve_hasDerivAt {n : ℕ}
    (α : Matrix (Fin n) (Fin n) ℂ)
    (P : ℝ → Matrix (Fin n) (Fin n) ℂ)
    (dP : Matrix (Fin n) (Fin n) ℂ)
    (s0 : ℝ)
    (hP : ∀ i j : Fin n, HasDerivAt (fun s => P s i j) (dP i j) s0) :
    HasDerivAt (fun s => -Matrix.trace (α * P s)) (-Matrix.trace (α * dP)) s0 := by
  have hFunEq : (fun s => -Matrix.trace (α * P s)) =
      (fun s => -(∑ i : Fin n, ∑ j : Fin n, α i j * P s j i)) := by
    funext s
    simp only [Matrix.trace, Matrix.diag_apply, Matrix.mul_apply]
  have hValEq : -Matrix.trace (α * dP) = -(∑ i : Fin n, ∑ j : Fin n, α i j * dP j i) := by
    simp only [Matrix.trace, Matrix.diag_apply, Matrix.mul_apply]
  rw [hFunEq, hValEq]
  refine HasDerivAt.neg ?_
  refine HasDerivAt.fun_sum fun i _ => ?_
  refine HasDerivAt.fun_sum fun j _ => ?_
  exact (hP j i).const_mul (α i j)

private theorem projector_curve_tangent_from_idempotent {n : ℕ}
    (P : ℝ → Matrix (Fin n) (Fin n) ℂ)
    (dP : Matrix (Fin n) (Fin n) ℂ)
    (s0 : ℝ)
    (hP_idem : ∀ s : ℝ, P s * P s = P s)
    (hDeriv : ∀ i j : Fin n, HasDerivAt (fun s => P s i j) (dP i j) s0) :
    P s0 * dP + dP * P s0 = dP := by
  ext i j
  have hFunEq : (fun s => ∑ k : Fin n, P s i k * P s k j) = (fun s => P s i j) := by
    funext s
    have hEntry := congrFun (congrFun (hP_idem s) i) j
    simpa only [Matrix.mul_apply] using hEntry
  have hProdDeriv :
      HasDerivAt (fun s => ∑ k : Fin n, P s i k * P s k j)
        (∑ k : Fin n, (dP i k * P s0 k j + P s0 i k * dP k j)) s0 := by
    refine HasDerivAt.fun_sum fun k _ => ?_
    exact (hDeriv i k).mul (hDeriv k j)
  rw [hFunEq] at hProdDeriv
  have hEq := hProdDeriv.unique (hDeriv i j)
  simp only [Matrix.add_apply, Matrix.mul_apply]
  rw [Finset.sum_add_distrib, add_comm] at hEq
  exact hEq

private theorem gaugeTangent_is_projector_tangent {n : ℕ} (P β : Matrix (Fin n) (Fin n) ℂ)
    (hP : P * P = P) :
    P * gaugeTangent β P + gaugeTangent β P * P = gaugeTangent β P := by
  unfold gaugeTangent
  rw [Matrix.mul_smul, Matrix.smul_mul, ← smul_add]
  congr 1
  rw [Matrix.mul_sub, Matrix.sub_mul, ← Matrix.mul_assoc P P β, hP, Matrix.mul_assoc β P P, hP,
    ← Matrix.mul_assoc P β P]
  abel

private theorem projectorCurvatureForm_gauge_orbit_cocycle {n : ℕ} (P α β : Matrix (Fin n) (Fin n) ℂ)
    (hP : P * P = P) :
    projectorCurvatureForm P (gaugeTangent α P) (gaugeTangent β P) =
      Complex.I * Matrix.trace ((α * β - β * α) * P) := by
  have hdP := gaugeTangent_is_projector_tangent P β hP
  rw [projector_gauge_curvature_identity P (gaugeTangent β P) α hP hdP]
  unfold gaugeTangent
  rw [Matrix.mul_smul, Matrix.trace_smul, smul_eq_mul]
  congr 1
  rw [Matrix.mul_sub, Matrix.trace_sub, Matrix.sub_mul, Matrix.trace_sub]
  have hCyc : Matrix.trace (α * (P * β)) = Matrix.trace (β * α * P) := by
    calc
      Matrix.trace (α * (P * β)) = Matrix.trace ((α * P) * β) := by rw [Matrix.mul_assoc]
      _ = Matrix.trace (β * (α * P)) := Matrix.trace_mul_comm _ _
      _ = Matrix.trace (β * α * P) := by rw [Matrix.mul_assoc]
  rw [← Matrix.mul_assoc α β P, hCyc]

/-- **Headline Theorem 3 (Nonzero-Sector Rank Shift, `SU(2)` Pseudoreality vs Hypercharge Breaking,
    and Non-Abelian Obstruction):**
    1. For any involution `gh5` (`gh5^2 = 1`), `chiralProjL gh5` and `chiralProjR gh5` are
       orthogonal complementary projectors with `Tr(P_L) - Tr(P_R) = Tr(gh5)`; in sector
       `Tr(gh5) = 2 Q`, the chiral ranks shift asymmetrically to `n/2 + Q` and `n/2 - Q`.
    2. Pure `SU(2)` generators satisfy `su2Gen a ^ 2 = 1`, exact `SU(2)` pseudoreality
       `sigma_2 sigma_a^T sigma_2 = -sigma_a`, and vanishing symmetric cubic anomaly trace
       `symCubicTrace (su2Gen a) (su2Gen b) (su2Gen c) = 0` for all `a, b, c : Fin 3`, whereas
       adding nonzero hypercharge `y I` breaks pseudoreality (`sigma_2 (y I)^T sigma_2 = +(y I) != -(y I)`)
       and yields nonzero mixed `SU(2)_L^2 U(1)_Y` trace `4 y delta_{ab}`.
    3. Along any differentiable 1-parameter projector curve `P(s)` satisfying `∀ s, P s * P s = P s`
       and `HasDerivAt` at `s0`, the tangent identity `P s0 * dP + dP * P s0 = dP` follows by
       differentiating `P(s)^2 = P(s)`, the Abelian current `j_alpha(s) = -Tr(alpha P(s))` satisfies
       `d_s j_alpha(s0) + projectorCurvatureForm (P s0) (gaugeTangent alpha (P s0)) dP = 0`, and
       adding any differentiable anomaly curve `A : R -> C` with `HasDerivAt A dA s0` produces
       `HasDerivAt (fun s => -Tr(alpha P(s)) + A s) (-Tr(alpha dP) + dA) s0` and exact drift
       `deriv (fun s => -Tr(alpha P(s)) + A s) s0 + projectorCurvatureForm (P s0) (gaugeTangent alpha (P s0)) dP = dA`.
    4. Exact non-Abelian gauge-orbit curvature
       `projectorCurvatureForm P (gaugeTangent alpha P) (gaugeTangent beta P) = i Tr([alpha, beta] P)`
       vanishes identically whenever `[alpha, beta] = 0` (Abelian orbits) and is strictly nonzero
       (`-2 != 0`) on `SU(2)` generators `sigma_1, sigma_2` with chiral projector `diag(1, 0)`. -/
theorem thm_cd4gm_nonzero_sector_rank_shift_and_nonabelian_obstruction :
    (∀ (n : ℕ) (gh5 : Matrix (Fin n) (Fin n) ℂ),
      gh5 * gh5 = 1 →
      chiralProjL gh5 * chiralProjL gh5 = chiralProjL gh5 ∧
      chiralProjR gh5 * chiralProjR gh5 = chiralProjR gh5 ∧
      chiralProjL gh5 * chiralProjR gh5 = 0 ∧
      chiralProjL gh5 + chiralProjR gh5 = 1 ∧
      Matrix.trace (chiralProjL gh5) - Matrix.trace (chiralProjR gh5) = Matrix.trace gh5 ∧
      (∀ Q : ℂ, Matrix.trace gh5 = 2 * Q →
        Matrix.trace (chiralProjL gh5) - Matrix.trace (chiralProjR gh5) = 2 * Q ∧
        Matrix.trace (chiralProjL gh5) = (n : ℂ) / 2 + Q ∧
        Matrix.trace (chiralProjR gh5) = (n : ℂ) / 2 - Q)) ∧
    ((∀ a : Fin 3, su2Gen a * su2Gen a = 1 ∧ su2Gen 1 * (su2Gen a)ᵀ * su2Gen 1 = -(su2Gen a)) ∧
     (∀ a b c : Fin 3, symCubicTrace (su2Gen a) (su2Gen b) (su2Gen c) = 0) ∧
     (∀ (y : ℂ) (a b : Fin 3),
       symCubicTrace (su2Gen a) (su2Gen b) (y • (1 : Matrix (Fin 2) (Fin 2) ℂ)) =
         (if a = b then 4 * y else 0)) ∧
     (∀ y : ℂ, y ≠ 0 →
       su2Gen 1 * (y • (1 : Matrix (Fin 2) (Fin 2) ℂ))ᵀ * su2Gen 1 =
         y • (1 : Matrix (Fin 2) (Fin 2) ℂ) ∧
       su2Gen 1 * (y • (1 : Matrix (Fin 2) (Fin 2) ℂ))ᵀ * su2Gen 1 ≠
         -(y • (1 : Matrix (Fin 2) (Fin 2) ℂ)) ∧
       symCubicTrace (su2Gen 0) (su2Gen 0) (y • (1 : Matrix (Fin 2) (Fin 2) ℂ)) ≠ 0)) ∧
    (∀ (n : ℕ) (α : Matrix (Fin n) (Fin n) ℂ) (P : ℝ → Matrix (Fin n) (Fin n) ℂ)
      (dP : Matrix (Fin n) (Fin n) ℂ) (A : ℝ → ℂ) (dA : ℂ) (s0 : ℝ),
      (∀ s : ℝ, P s * P s = P s) →
      (∀ i j : Fin n, HasDerivAt (fun s => P s i j) (dP i j) s0) →
      HasDerivAt A dA s0 →
      P s0 * dP + dP * P s0 = dP ∧
      HasDerivAt (fun s => -Matrix.trace (α * P s)) (-Matrix.trace (α * dP)) s0 ∧
      deriv (fun s => -Matrix.trace (α * P s)) s0 +
        projectorCurvatureForm (P s0) (gaugeTangent α (P s0)) dP = 0 ∧
      HasDerivAt (fun s => -Matrix.trace (α * P s) + A s) (-Matrix.trace (α * dP) + dA) s0 ∧
      deriv (fun s => -Matrix.trace (α * P s) + A s) s0 +
        projectorCurvatureForm (P s0) (gaugeTangent α (P s0)) dP = dA) ∧
    ((∀ (n : ℕ) (P α β : Matrix (Fin n) (Fin n) ℂ),
      P * P = P →
      projectorCurvatureForm P (gaugeTangent α P) (gaugeTangent β P) =
        Complex.I * Matrix.trace ((α * β - β * α) * P) ∧
      (α * β = β * α → projectorCurvatureForm P (gaugeTangent α P) (gaugeTangent β P) = 0)) ∧
     projectorCurvatureForm (!![(1 : ℂ), 0; 0, 0])
       (gaugeTangent (su2Gen 0) !![(1 : ℂ), 0; 0, 0])
       (gaugeTangent (su2Gen 1) !![(1 : ℂ), 0; 0, 0]) = -2) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro n gh5 hSq
    have hHalf : ((2 : ℂ)⁻¹) * ((2 : ℂ)⁻¹) = (4 : ℂ)⁻¹ := by norm_num
    have hTwoMul : (2 : ℂ)⁻¹ * (2 : ℂ) = 1 := by norm_num
    have hL2 : chiralProjL gh5 * chiralProjL gh5 = chiralProjL gh5 := by
      unfold chiralProjL
      rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul, hHalf]
      have hProd : (1 + gh5) * (1 + gh5) = (2 : ℂ) • (1 + gh5) := by
        simp only [Matrix.add_mul, Matrix.mul_add, Matrix.one_mul, Matrix.mul_one, hSq]
        ext i j
        simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]
        ring
      rw [hProd, smul_smul]
      congr 1
      norm_num
    have hR2 : chiralProjR gh5 * chiralProjR gh5 = chiralProjR gh5 := by
      unfold chiralProjR
      rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul, hHalf]
      have hProd : (1 - gh5) * (1 - gh5) = (2 : ℂ) • (1 - gh5) := by
        simp only [Matrix.sub_mul, Matrix.mul_sub, Matrix.one_mul, Matrix.mul_one, hSq]
        ext i j
        simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
        ring
      rw [hProd, smul_smul]
      congr 1
      norm_num
    have hLR : chiralProjL gh5 * chiralProjR gh5 = 0 := by
      unfold chiralProjL chiralProjR
      rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul]
      have hProd : (1 + gh5) * (1 - gh5) = 0 := by
        simp only [Matrix.add_mul, Matrix.mul_sub, Matrix.one_mul, Matrix.mul_one, hSq]
        abel
      rw [hProd, smul_zero]
    have hSum : chiralProjL gh5 + chiralProjR gh5 = 1 := by
      unfold chiralProjL chiralProjR
      rw [← smul_add]
      have hAdd : ((1 : Matrix (Fin n) (Fin n) ℂ) + gh5) + (1 - gh5) =
          (2 : ℂ) • (1 : Matrix (Fin n) (Fin n) ℂ) := by
        ext i j
        simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
        ring
      rw [hAdd, smul_smul, hTwoMul, one_smul]
    have hTrDiff : Matrix.trace (chiralProjL gh5) - Matrix.trace (chiralProjR gh5) =
        Matrix.trace gh5 := by
      unfold chiralProjL chiralProjR
      rw [Matrix.trace_smul, Matrix.trace_smul, smul_eq_mul, smul_eq_mul,
        Matrix.trace_add, Matrix.trace_sub]
      ring
    refine ⟨hL2, hR2, hLR, hSum, hTrDiff, ?_⟩
    intro Q hTr
    have hTrSum : Matrix.trace (chiralProjL gh5) + Matrix.trace (chiralProjR gh5) = (n : ℂ) := by
      rw [← Matrix.trace_add, hSum, Matrix.trace_one, Fintype.card_fin]
    have hDiffQ : Matrix.trace (chiralProjL gh5) - Matrix.trace (chiralProjR gh5) = 2 * Q := by
      rw [hTrDiff, hTr]
    refine ⟨hDiffQ, ?_, ?_⟩
    · have h2L : 2 * Matrix.trace (chiralProjL gh5) = (n : ℂ) + 2 * Q := by
        linear_combination hTrSum + hDiffQ
      calc
        Matrix.trace (chiralProjL gh5) = (2 * Matrix.trace (chiralProjL gh5)) / 2 := by ring
        _ = ((n : ℂ) + 2 * Q) / 2 := by rw [h2L]
        _ = (n : ℂ) / 2 + Q := by ring
    · have h2R : 2 * Matrix.trace (chiralProjR gh5) = (n : ℂ) - 2 * Q := by
        linear_combination hTrSum - hDiffQ
      calc
        Matrix.trace (chiralProjR gh5) = (2 * Matrix.trace (chiralProjR gh5)) / 2 := by ring
        _ = ((n : ℂ) - 2 * Q) / 2 := by rw [h2R]
        _ = (n : ℂ) / 2 - Q := by ring
  · refine ⟨?_, ?_, ?_, ?_⟩
    · intro a
      have hT0 : (su2Gen 0)ᵀ = su2Gen 0 := by
        ext i j; fin_cases i <;> fin_cases j <;> simp [su2Gen]
      have hT1 : (su2Gen 1)ᵀ = -(su2Gen 1) := by
        ext i j; fin_cases i <;> fin_cases j <;> simp [su2Gen]
      have hT2 : (su2Gen 2)ᵀ = su2Gen 2 := by
        ext i j; fin_cases i <;> fin_cases j <;> simp [su2Gen]
      match a with
      | ⟨0, _⟩ =>
        constructor
        · ext i j; fin_cases i <;> fin_cases j <;>
            simp [su2Gen, Matrix.mul_apply, Fin.sum_univ_two]
        · change su2Gen 1 * (su2Gen 0)ᵀ * su2Gen 1 = -(su2Gen 0)
          rw [hT0]
          ext i j; fin_cases i <;> fin_cases j <;>
            simp [su2Gen, Matrix.mul_apply, Fin.sum_univ_two, Complex.I_mul_I]
      | ⟨1, _⟩ =>
        constructor
        · ext i j; fin_cases i <;> fin_cases j <;>
            simp [su2Gen, Matrix.mul_apply, Fin.sum_univ_two, Complex.I_mul_I]
        · change su2Gen 1 * (su2Gen 1)ᵀ * su2Gen 1 = -(su2Gen 1)
          rw [hT1]
          ext i j; fin_cases i <;> fin_cases j <;>
            simp [su2Gen, Matrix.mul_apply, Fin.sum_univ_two, Complex.I_mul_I]
      | ⟨2, _⟩ =>
        constructor
        · ext i j; fin_cases i <;> fin_cases j <;>
            simp [su2Gen, Matrix.mul_apply, Fin.sum_univ_two]
        · change su2Gen 1 * (su2Gen 2)ᵀ * su2Gen 1 = -(su2Gen 2)
          rw [hT2]
          ext i j; fin_cases i <;> fin_cases j <;>
            simp [su2Gen, Matrix.mul_apply, Fin.sum_univ_two, Complex.I_mul_I]
    · intro a b c
      fin_cases a <;> fin_cases b <;> fin_cases c <;>
        simp [symCubicTrace, su2Gen, Matrix.trace, Fin.sum_univ_two, Complex.I_mul_I]
    · intro y a b
      fin_cases a <;> fin_cases b <;>
        · simp [symCubicTrace, su2Gen, Matrix.trace, Fin.sum_univ_two, Complex.I_mul_I]
          try ring
    · intro y hy
      have hEq : su2Gen 1 * (y • (1 : Matrix (Fin 2) (Fin 2) ℂ))ᵀ * su2Gen 1 =
          y • (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
        ext i j
        fin_cases i <;> fin_cases j <;>
          simp [su2Gen, Matrix.mul_apply, Fin.sum_univ_two] <;>
          rw [mul_assoc, Complex.I_mul_I] <;> ring
      refine ⟨hEq, ?_, ?_⟩
      · rw [hEq]
        intro hNeg
        have h00 := congrArg (fun M : Matrix (Fin 2) (Fin 2) ℂ => M 0 0) hNeg
        simp only [Matrix.smul_apply, Matrix.one_apply_eq, smul_eq_mul, mul_one,
          Matrix.neg_apply] at h00
        have h2y : (2 : ℂ) * y = 0 := by linear_combination h00
        exact hy ((mul_eq_zero.mp h2y).resolve_left (by norm_num))
      · have hMix : symCubicTrace (su2Gen 0) (su2Gen 0) (y • (1 : Matrix (Fin 2) (Fin 2) ℂ)) =
            4 * y := by
          simp [symCubicTrace, su2Gen, Matrix.trace, Fin.sum_univ_two]
          ring
        rw [hMix]
        exact mul_ne_zero (by norm_num) hy
  · intro n α P dP A dA s0 hP_idem hDeriv hA
    have hP0 : P s0 * P s0 = P s0 := hP_idem s0
    have hdP0 : P s0 * dP + dP * P s0 = dP :=
      projector_curve_tangent_from_idempotent P dP s0 hP_idem hDeriv
    have hD := trace_mul_curve_hasDerivAt α P dP s0 hDeriv
    have hDA : HasDerivAt (fun s => -Matrix.trace (α * P s) + A s)
        (-Matrix.trace (α * dP) + dA) s0 := hD.add hA
    have hCurv := projector_gauge_curvature_identity (P s0) dP α hP0 hdP0
    refine ⟨hdP0, hD, ?_, hDA, ?_⟩
    · rw [hD.deriv, hCurv, neg_add_cancel]
    · rw [hDA.deriv, hCurv]
      ring
  · constructor
    · intro n P α β hP
      have hCoc := projectorCurvatureForm_gauge_orbit_cocycle P α β hP
      refine ⟨hCoc, ?_⟩
      intro hComm
      rw [hCoc, hComm, sub_self, Matrix.zero_mul, Matrix.trace_zero, mul_zero]
    · have hPsq : (!![(1 : ℂ), 0; 0, 0] : Matrix (Fin 2) (Fin 2) ℂ) * !![1, 0; 0, 0] =
          !![1, 0; 0, 0] := by
        ext i j
        fin_cases i <;> fin_cases j <;> simp [Matrix.mul_apply, Fin.sum_univ_two]
      rw [projectorCurvatureForm_gauge_orbit_cocycle !![(1 : ℂ), 0; 0, 0] (su2Gen 0) (su2Gen 1) hPsq]
      simp [su2Gen, Matrix.trace, Fin.sum_univ_two]
      rw [mul_add, Complex.I_mul_I]
      norm_num

/-! ## Section 4: Constructive Non-Vacuity Witnesses and Non-Abelian / Hypercharge Separation -/

/-- Explicit `2 x 2` Hermitian projector witness `diag(1, 0)`. -/
def witnessProj : Matrix (Fin 2) (Fin 2) ℂ :=
  !![1, 0; 0, 0]

/-- Explicit `2 x 2` Hermitian gauge generator witness `sigma_1`. -/
def witnessGen : Matrix (Fin 2) (Fin 2) ℂ :=
  !![0, 1; 1, 0]

/-- First off-diagonal Hermitian projector tangent witness `dP_1 = sigma_1`. -/
def witnessTangent1 : Matrix (Fin 2) (Fin 2) ℂ :=
  !![0, 1; 1, 0]

/-- Second off-diagonal Hermitian projector tangent witness `dP_2 = sigma_2`. -/
def witnessTangent2 : Matrix (Fin 2) (Fin 2) ℂ :=
  !![0, -Complex.I; Complex.I, 0]

/-- Explicit `4 x 4` diagonal chiral involution witness realizing topological sector `Q = +1`
    (`Tr(gamma_hat_5) = 2`, `Tr(P_L) = 3`, `Tr(P_R) = 1`). -/
def witnessChiralOp : Matrix (Fin 4) (Fin 4) ℂ :=
  !![1, 0, 0, 0; 0, 1, 0, 0; 0, 0, 1, 0; 0, 0, 0, -1]

/-- **Headline Theorem 4 (Constructive Non-Vacuity Witnesses and Non-Abelian / Hypercharge Separation):**
    1. Explicit `n = 2` non-vacuity witness (`P = diag(1, 0)`, Hermitian `alpha = sigma_1`,
       Hermitian off-diagonal tangents `dP_1 = sigma_1`, `dP_2 = sigma_2`) satisfying `P^2 = P`,
       `P dP_k + dP_k P = dP_k`, `projectorCurvatureForm P dP_1 dP_2 = -2 != 0`,
       `Tr(alpha dP_1) = 2 != 0`, and
       `projectorCurvatureForm P (gaugeTangent alpha P) dP_1 = 2 != 0`.
    2. Explicit `Q = +1` chiral involution witness (`witnessChiralOp^2 = 1`, `Tr = 2`,
       `Tr(P_L) = 3`, `Tr(P_R) = 1`).
    3. Explicit `D_4` vs `Z^4` rank-4 isotropy ratio witnesses (`12 / 4 = 3` vs `2` and `0`).
    4. Constructive non-Abelian and `U(1)_Y` separation on the concrete `n = 2` projector system
       (`P = diag(1, 0)`, `alpha = sigma_1`, `beta = sigma_2`, `dP_1 = sigma_1`, `dP_2 = sigma_2`,
       `y != 0`): all finite-volume projector, gauge-curvature, and pure-`SU(2)` pseudoreality /
       cubic-anomaly identities hold simultaneously while non-Abelian gauge-orbit curvature equals
       `-2 != 0` and any `U(1)_Y` hypercharge `y != 0` breaks `SU(2)` pseudoreality and produces
       nonzero mixed cubic trace `4 y != 0`, proving that Abelian/pseudoreal algebraic closure
       alone neither eliminates non-Abelian orbit curvature nor prevents mixed hypercharge breaking. -/
theorem thm_cd4gm_constructive_nonvacuity_and_scope_boundary :
    (witnessProjᴴ = witnessProj ∧ witnessProj * witnessProj = witnessProj ∧
     witnessGenᴴ = witnessGen ∧ witnessTangent1ᴴ = witnessTangent1 ∧
     witnessTangent2ᴴ = witnessTangent2 ∧
     witnessProj * witnessTangent1 + witnessTangent1 * witnessProj = witnessTangent1 ∧
     witnessProj * witnessTangent2 + witnessTangent2 * witnessProj = witnessTangent2 ∧
     projectorCurvatureForm witnessProj witnessTangent1 witnessTangent2 = -2 ∧
     projectorCurvatureForm witnessProj witnessTangent1 witnessTangent2 ≠ 0 ∧
     Matrix.trace (witnessGen * witnessTangent1) = 2 ∧
     Matrix.trace (witnessGen * witnessTangent1) ≠ 0 ∧
     projectorCurvatureForm witnessProj (gaugeTangent witnessGen witnessProj) witnessTangent1 = 2) ∧
    (witnessChiralOp * witnessChiralOp = 1 ∧
     Matrix.trace witnessChiralOp = 2 ∧
     Matrix.trace (chiralProjL witnessChiralOp) = 3 ∧
     Matrix.trace (chiralProjR witnessChiralOp) = 1) ∧
    ((∑ i : Fin 24, d4Vec i 0 ^ 4) / (∑ i : Fin 24, d4Vec i 0 ^ 2 * d4Vec i 1 ^ 2) = 3 ∧
     (∑ i : Fin 8, z4Vec i 0 ^ 4) = 2 ∧
     (∑ i : Fin 8, z4Vec i 0 ^ 2 * z4Vec i 1 ^ 2) = 0) ∧
    ((witnessProj * witnessProj = witnessProj ∧
      witnessProj * witnessTangent1 + witnessTangent1 * witnessProj = witnessTangent1 ∧
      witnessProj * witnessTangent2 + witnessTangent2 * witnessProj = witnessTangent2 ∧
      projectorCurvatureForm witnessProj (gaugeTangent (su2Gen 0) witnessProj) witnessTangent1 =
        Matrix.trace (su2Gen 0 * witnessTangent1) ∧
      projectorCurvatureForm witnessProj
        (gaugeTangent (su2Gen 0) witnessProj)
        (gaugeTangent (su2Gen 0) witnessProj) = 0 ∧
      projectorCurvatureForm witnessProj
        (gaugeTangent (su2Gen 0) witnessProj)
        (gaugeTangent (su2Gen 1) witnessProj) = -2 ∧
      projectorCurvatureForm witnessProj
        (gaugeTangent (su2Gen 0) witnessProj)
        (gaugeTangent (su2Gen 1) witnessProj) ≠ 0 ∧
      (∀ a : Fin 3, su2Gen 1 * (su2Gen a)ᵀ * su2Gen 1 = -(su2Gen a)) ∧
      (∀ a b c : Fin 3, symCubicTrace (su2Gen a) (su2Gen b) (su2Gen c) = 0) ∧
      (∀ y : ℂ, y ≠ 0 →
        su2Gen 1 * (y • (1 : Matrix (Fin 2) (Fin 2) ℂ))ᵀ * su2Gen 1 ≠
          -(y • (1 : Matrix (Fin 2) (Fin 2) ℂ)) ∧
        symCubicTrace (su2Gen 0) (su2Gen 0) (y • (1 : Matrix (Fin 2) (Fin 2) ℂ)) = 4 * y ∧
        symCubicTrace (su2Gen 0) (su2Gen 0) (y • (1 : Matrix (Fin 2) (Fin 2) ℂ)) ≠ 0)) ∧
     ¬ (∀ (P α β dP : Matrix (Fin 2) (Fin 2) ℂ),
       P * P = P →
       P * dP + dP * P = dP →
       projectorCurvatureForm P (gaugeTangent α P) dP = Matrix.trace (α * dP) →
       projectorCurvatureForm P (gaugeTangent α P) (gaugeTangent β P) = 0) ∧
     ¬ (∀ (Y : Matrix (Fin 2) (Fin 2) ℂ),
       (∀ a : Fin 3, su2Gen 1 * (su2Gen a)ᵀ * su2Gen 1 = -(su2Gen a)) →
       (∀ a b c : Fin 3, symCubicTrace (su2Gen a) (su2Gen b) (su2Gen c) = 0) →
       (su2Gen 1 * Yᵀ * su2Gen 1 = -Y ∧ symCubicTrace (su2Gen 0) (su2Gen 0) Y = 0))) := by
  have hPsq : witnessProj * witnessProj = witnessProj := by
    ext i j; fin_cases i <;> fin_cases j <;> simp [witnessProj, Matrix.mul_apply, Fin.sum_univ_two]
  have hT1 : witnessProj * witnessTangent1 + witnessTangent1 * witnessProj = witnessTangent1 := by
    ext i j; fin_cases i <;> fin_cases j <;> simp [witnessProj, witnessTangent1]
  have hT2 : witnessProj * witnessTangent2 + witnessTangent2 * witnessProj = witnessTangent2 := by
    ext i j; fin_cases i <;> fin_cases j <;> simp [witnessProj, witnessTangent2]
  refine ⟨?_, ?_, ?_, ?_⟩
  · have hCurv12 : projectorCurvatureForm witnessProj witnessTangent1 witnessTangent2 = -2 := by
      simp [projectorCurvatureForm, witnessProj, witnessTangent1, witnessTangent2, Matrix.trace,
        Fin.sum_univ_two]
      rw [mul_add, Complex.I_mul_I]
      norm_num
    have hTrGen : Matrix.trace (witnessGen * witnessTangent1) = 2 := by
      simp [witnessGen, witnessTangent1, Matrix.trace, Fin.sum_univ_two]
      norm_num
    refine ⟨?_, hPsq, ?_, ?_, ?_, hT1, hT2, hCurv12, ?_, hTrGen, ?_, ?_⟩
    · ext i j; fin_cases i <;> fin_cases j <;> simp [witnessProj, Matrix.conjTranspose_apply]
    · ext i j; fin_cases i <;> fin_cases j <;> simp [witnessGen, Matrix.conjTranspose_apply]
    · ext i j; fin_cases i <;> fin_cases j <;> simp [witnessTangent1, Matrix.conjTranspose_apply]
    · ext i j; fin_cases i <;> fin_cases j <;> simp [witnessTangent2, Matrix.conjTranspose_apply]
    · rw [hCurv12]; norm_num
    · rw [hTrGen]; norm_num
    · rw [projector_gauge_curvature_identity witnessProj witnessTangent1 witnessGen hPsq hT1, hTrGen]
  · have hSq : witnessChiralOp * witnessChiralOp = 1 := by
      ext i j; fin_cases i <;> fin_cases j <;>
        simp [witnessChiralOp, Matrix.mul_apply, Fin.sum_univ_four]
    have hTr : Matrix.trace witnessChiralOp = 2 := by
      simp [witnessChiralOp, Matrix.trace, Fin.sum_univ_four]
      norm_num
    have hL : Matrix.trace (chiralProjL witnessChiralOp) = 3 := by
      simp [chiralProjL, witnessChiralOp, Matrix.trace, Fin.sum_univ_four]
      norm_num
    have hR : Matrix.trace (chiralProjR witnessChiralOp) = 1 := by
      simp [chiralProjR, witnessChiralOp, Matrix.trace, Fin.sum_univ_four]
      norm_num
    exact ⟨hSq, hTr, hL, hR⟩
  · have hD4_0000 : (∑ i : Fin 24, d4Vec i 0 ^ 4) = 12 := by
      have h := d4Vec_moment4 0 0 0 0
      have hPow : ∀ i : Fin 24, d4Vec i 0 ^ 4 = d4Vec i 0 * d4Vec i 0 * d4Vec i 0 * d4Vec i 0 :=
        fun i => by ring
      simp_rw [hPow]
      rw [h]
      unfold axisDeltaR
      norm_num
    have hD4_0011 : (∑ i : Fin 24, d4Vec i 0 ^ 2 * d4Vec i 1 ^ 2) = 4 := by
      have h := d4Vec_moment4 0 0 1 1
      have hPow : ∀ i : Fin 24,
          d4Vec i 0 ^ 2 * d4Vec i 1 ^ 2 = d4Vec i 0 * d4Vec i 0 * d4Vec i 1 * d4Vec i 1 :=
        fun i => by ring
      simp_rw [hPow]
      rw [h]
      unfold axisDeltaR
      norm_num
    have hZ4_0000 : (∑ i : Fin 8, z4Vec i 0 ^ 4) = 2 := by
      unfold z4Vec
      exact_mod_cast z4VecInt_anisotropy.1
    have hZ4_0011 : (∑ i : Fin 8, z4Vec i 0 ^ 2 * z4Vec i 1 ^ 2) = 0 := by
      unfold z4Vec
      exact_mod_cast z4VecInt_anisotropy.2
    refine ⟨?_, hZ4_0000, hZ4_0011⟩
    rw [hD4_0000, hD4_0011]
    norm_num
  · have hGaugeId :
        projectorCurvatureForm witnessProj (gaugeTangent (su2Gen 0) witnessProj) witnessTangent1 =
          Matrix.trace (su2Gen 0 * witnessTangent1) :=
      projector_gauge_curvature_identity witnessProj witnessTangent1 (su2Gen 0) hPsq hT1
    have hAbelianZero :
        projectorCurvatureForm witnessProj
          (gaugeTangent (su2Gen 0) witnessProj)
          (gaugeTangent (su2Gen 0) witnessProj) = 0 := by
      unfold projectorCurvatureForm
      rw [sub_self, Matrix.mul_zero, Matrix.trace_zero, mul_zero]
    have hOrbitCurv :
        projectorCurvatureForm witnessProj
          (gaugeTangent (su2Gen 0) witnessProj)
          (gaugeTangent (su2Gen 1) witnessProj) = -2 := by
      rw [projectorCurvatureForm_gauge_orbit_cocycle witnessProj (su2Gen 0) (su2Gen 1) hPsq]
      simp [witnessProj, su2Gen, Matrix.trace, Fin.sum_univ_two]
      rw [mul_add, Complex.I_mul_I]
      norm_num
    have hOrbitNe :
        projectorCurvatureForm witnessProj
          (gaugeTangent (su2Gen 0) witnessProj)
          (gaugeTangent (su2Gen 1) witnessProj) ≠ 0 := by
      rw [hOrbitCurv]
      norm_num
    have hSu2Pseudo : ∀ a : Fin 3, su2Gen 1 * (su2Gen a)ᵀ * su2Gen 1 = -(su2Gen a) :=
      fun a => (thm_cd4gm_nonzero_sector_rank_shift_and_nonabelian_obstruction.2.1.1 a).2
    have hSu2Cubic : ∀ a b c : Fin 3, symCubicTrace (su2Gen a) (su2Gen b) (su2Gen c) = 0 :=
      thm_cd4gm_nonzero_sector_rank_shift_and_nonabelian_obstruction.2.1.2.1
    have hHyper : ∀ y : ℂ, y ≠ 0 →
        su2Gen 1 * (y • (1 : Matrix (Fin 2) (Fin 2) ℂ))ᵀ * su2Gen 1 ≠
          -(y • (1 : Matrix (Fin 2) (Fin 2) ℂ)) ∧
        symCubicTrace (su2Gen 0) (su2Gen 0) (y • (1 : Matrix (Fin 2) (Fin 2) ℂ)) = 4 * y ∧
        symCubicTrace (su2Gen 0) (su2Gen 0) (y • (1 : Matrix (Fin 2) (Fin 2) ℂ)) ≠ 0 := by
      intro y hy
      have hBreak := thm_cd4gm_nonzero_sector_rank_shift_and_nonabelian_obstruction.2.1.2.2.2 y hy
      have hMix := thm_cd4gm_nonzero_sector_rank_shift_and_nonabelian_obstruction.2.1.2.2.1 y 0 0
      simp only [↓reduceIte] at hMix
      exact ⟨hBreak.2.1, hMix, hBreak.2.2⟩
    refine ⟨⟨hPsq, hT1, hT2, hGaugeId, hAbelianZero, hOrbitCurv, hOrbitNe,
      hSu2Pseudo, hSu2Cubic, hHyper⟩, ?_, ?_⟩
    · intro hAll
      have hZero := hAll witnessProj (su2Gen 0) (su2Gen 1) witnessTangent1 hPsq hT1 hGaugeId
      exact hOrbitNe hZero
    · intro hAll
      have hOne := hAll ((1 : ℂ) • (1 : Matrix (Fin 2) (Fin 2) ℂ)) hSu2Pseudo hSu2Cubic
      exact (hHyper 1 one_ne_zero).2.2 hOne.2

end ChiralD4GaugeMeasureCohomology
end Vibe
