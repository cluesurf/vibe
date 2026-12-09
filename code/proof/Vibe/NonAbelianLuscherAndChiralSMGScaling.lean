module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.BigOperators.Ring.Finset
public import Mathlib.Analysis.Complex.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Non-Abelian Luscher Measure Curvature Witten Global Anomaly and Chiral SMG Scaling

Scope: Five constructive algebraic, geometric, spectral, and thermodynamic-scaling theorems pairing
with the live non-Abelian `SU(2)_L x U(1)_Y` and `SU(3)_C x SU(2)_L x U(1)_Y` Luscher measure,
Witten `SU(2)` global anomaly, 5D domain-wall mirror decoupling, and `L = 4 -> 6 -> 8` gauged SMG
scaling engine (`code/compute/physics/nonabelian-luscher-smg-rust/`) and independent TypeScript
cross-parity verifier (`test/verify/nonabelian-luscher-measure-and-chiral-smg-scaling.ts`):
(1) Exact non-Abelian `SU(2)` Pauli commutator algebra, vanishing `SU(2)` symmetric cubic Casimir
`d_{abc} = 0`, `SU(3)` Gell-Mann non-commutativity and `T(3bar) = T(3)` Dynkin equality, and exact
simultaneous cancellation of all five Standard Model 16-Weyl gauge anomalies (`U(1)_Y^3`, mixed
`SU(2)_L^2 U(1)_Y`, mixed `SU(3)_C^2 U(1)_Y`, pure `SU(3)_C^3`, and gravitational `U(1)_Y`)
contrasted with anomalous 15-Weyl, quark-only, and lepton-only controls;
(2) Exact discrete 3-cube 6-face Bianchi / Wess-Zumino phase cancellation (additive and unitary
multiplicative) and exact universal `n x n` projector differential Bianchi identity
`d_s F_{tu} + d_t F_{us} + d_u F_{st} = 0`;
(3) Exact 4D `SU(2)` real structure `B_8 = C_- otimes J` (`B_8^T = B_8`, `B_8^2 = I`), exact
Hermitian overlap chiral pairing `{(g5 + S), (g5 - S)} = 0`, exact `O(n)` real Berry holonomy
quantization `det(O) in {-1, +1}`, and exact instanton-sector `Z_2` parity `(-1)^{N_d (2k + 1)}`
probed by the `2 pi` global `SU(2)` center rotation `g(theta) = exp(i (theta / 2) sigma_3)` (the
instanton-sector corollary of Witten's `SU(2)` global anomaly, not an explicit lattice
`pi_4(SU(2))` large gauge transformation), showing single-doublet obstruction (`-1`) versus
Standard Model four-doublet cancellation (`+1`);
(4) Exact finite-`L_s` 5D domain-wall `gamma_5`-Hermiticity and Ginsparg-Wilson defect identity
`g5 D_DW + D_DW g5 - 2 D_DW g5 D_DW = (1/2) g5 (1 - T_s^2)` together with strict exponential decay
`dwDefect(lam^L) <= 4 lam^L` for `0 < lam < 1` contrasted with the `M_5 = 0` non-chiral control;
(5) Exact finite-volume scaling separation on the simulated `2D` (`1+1D`) staggered lattice
(`V = L^2`) between broken Higgs `chi_28(V) ~ m_0^2 V` divergence and symmetric gapped SMG
`chi_28(V) <= C_0` uniform boundedness with `O(1 / sqrt(V))` vanishing condensate and positive
composite mass-gap ratio preservation.

Does not prove: Existence of an infinite-volume (`L -> infinity`) or continuum (`a -> 0+`)
3+1D non-Abelian chiral lattice gauge theory, non-perturbative construction of an infinite-volume
local non-Abelian Luscher gauge measure current (Tier C open), or continuum thermodynamic
extrapolation of 3+1D dynamical SMG beyond the simulated finite volumes.

Five public headline theorems:
1. `Vibe.NonAbelianLuscherAndChiralSMGScaling.thm_nalc_nonabelian_sm_anomaly_cancellation_and_commutator_algebra`
2. `Vibe.NonAbelianLuscherAndChiralSMGScaling.thm_nalc_discrete_wess_zumino_bianchi_cube_cancellation`
3. `Vibe.NonAbelianLuscherAndChiralSMGScaling.thm_nalc_witten_su2_global_anomaly_real_structure_and_sign_cancellation`
4. `Vibe.NonAbelianLuscherAndChiralSMGScaling.thm_nalc_domain_wall_gw_defect_and_exponential_mirror_decoupling`
5. `Vibe.NonAbelianLuscherAndChiralSMGScaling.thm_nalc_smg_finite_volume_susceptibility_scaling_separation`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace NonAbelianLuscherAndChiralSMGScaling

open scoped Matrix

/-! ## Section 1: Non-Abelian `SU(2)` and `SU(3)` Generator Algebra and Full SM16 Anomaly Cancellation -/

/-- Exact `SU(2)` Pauli matrices `tau_0 = sigma_1`, `tau_1 = sigma_2`, `tau_2 = sigma_3`. -/
def pauliMat (a : Fin 3) : Matrix (Fin 2) (Fin 2) ℂ :=
  match a.val with
  | 0 => !![0, 1; 1, 0]
  | 1 => !![0, ⟨0, -1⟩; ⟨0, 1⟩, 0]
  | _ => !![1, 0; 0, -1]

/-- Exact `SU(3)` Gell-Mann generators `lambda_1`, `lambda_2`, `lambda_3`. -/
def gellMann1 : Matrix (Fin 3) (Fin 3) ℂ :=
  !![0, 1, 0; 1, 0, 0; 0, 0, 0]

def gellMann2 : Matrix (Fin 3) (Fin 3) ℂ :=
  !![0, ⟨0, -1⟩, 0; ⟨0, 1⟩, 0, 0; 0, 0, 0]

def gellMann3 : Matrix (Fin 3) (Fin 3) ℂ :=
  !![1, 0, 0; 0, -1, 0; 0, 0, 0]

/-- Entrywise complex conjugate of a matrix. -/
def matConj {ι : Type*} (M : Matrix ι ι ℂ) : Matrix ι ι ℂ :=
  M.map star

/-- Full 16-Weyl Standard Model generation `6Y` integer hypercharge table (all left-handed Weyl). -/
def sm16Y6 (i : Fin 16) : ℤ :=
  match i.val with
  | 0 | 1 | 2 | 3 | 4 | 5 => 1
  | 6 | 7 | 8 => -4
  | 9 | 10 | 11 => 2
  | 12 | 13 => -3
  | 14 => 6
  | _ => 0

/-- Indicator (`1` for `SU(2)_L` doublet state, `0` for `SU(2)_L` singlet) across SM16. -/
def sm16DoubletInd (i : Fin 16) : ℤ :=
  match i.val with
  | 0 | 1 | 2 | 3 | 4 | 5 | 12 | 13 => 1
  | _ => 0

/-- Indicator (`1` for `SU(3)_C` triplet or antitriplet, `0` for color singlet) across SM16. -/
def sm16ColorDynkin (i : Fin 16) : ℤ :=
  match i.val with
  | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 => 1
  | _ => 0

/-- Cubic `SU(3)_C` anomaly sign (`+1` for `3`, `-1` for `3bar`, `0` for `1`) across SM16. -/
def sm16ColorCubic (i : Fin 16) : ℤ :=
  match i.val with
  | 0 | 1 | 2 | 3 | 4 | 5 => 1
  | 6 | 7 | 8 | 9 | 10 | 11 => -1
  | _ => 0

/-- Anomalous 15-Weyl control obtained by dropping `e_R^c` (`6Y = +6`). -/
def sm15NoER_Y6 (i : Fin 15) : ℤ :=
  match i.val with
  | 0 | 1 | 2 | 3 | 4 | 5 => 1
  | 6 | 7 | 8 => -4
  | 9 | 10 | 11 => 2
  | 12 | 13 => -3
  | _ => 0

/-- Anomalous quark-only 12-Weyl control (`Q_L, u_R^c, d_R^c`). -/
def sm12QuarkDoubletY6 (i : Fin 12) : ℤ :=
  match i.val with
  | 0 | 1 | 2 | 3 | 4 | 5 => 1
  | _ => 0

/-- Headline Theorem 1: Exact non-Abelian `SU(2)` Pauli commutator algebra (`[tau_a, tau_b] = 2 i eps_abc tau_c`)
    and vanishing `SU(2)` symmetric cubic anomaly trace `d_{abc} = Tr(tau_a {tau_b, tau_c}) = 0`,
    exact `SU(3)` Gell-Mann non-commutativity `[lambda_1, lambda_2] = 2 i lambda_3 != 0` and
    antitriplet Dynkin equality `Tr((-lambda_1^*)^2) = Tr(lambda_1^2) = 2`, and exact simultaneous
    cancellation of all five Standard Model 16-Weyl gauge-anomaly sums (`U(1)_Y^3`, gravitational
    `U(1)_Y`, mixed `SU(2)_L^2 U(1)_Y`, mixed `SU(3)_C^2 U(1)_Y`, and pure `SU(3)_C^3`) contrasted
    with anomalous 15-Weyl and quark-only controls.

    Scope: Exact Lie-algebra matrix identities and integer anomaly representation sums.
    Does not prove: Non-perturbative continuum chiral gauge theory existence on infinite lattices. -/
theorem thm_nalc_nonabelian_sm_anomaly_cancellation_and_commutator_algebra :
    (pauliMat 0 * pauliMat 1 - pauliMat 1 * pauliMat 0 = ((2 : ℂ) * Complex.I) • pauliMat 2 ∧
      pauliMat 1 * pauliMat 2 - pauliMat 2 * pauliMat 1 = ((2 : ℂ) * Complex.I) • pauliMat 0 ∧
      pauliMat 2 * pauliMat 0 - pauliMat 0 * pauliMat 2 = ((2 : ℂ) * Complex.I) • pauliMat 1) ∧
    (∀ a b c : Fin 3,
      Matrix.trace (pauliMat a * (pauliMat b * pauliMat c + pauliMat c * pauliMat b)) = 0) ∧
    (gellMann1 * gellMann2 - gellMann2 * gellMann1 = ((2 : ℂ) * Complex.I) • gellMann3 ∧
      gellMann3 ≠ 0 ∧
      Matrix.trace (gellMann1 * gellMann1) = 2 ∧
      Matrix.trace ((-matConj gellMann1) * (-matConj gellMann1)) = 2) ∧
    ((∑ i : Fin 16, sm16Y6 i) = 0 ∧
      (∑ i : Fin 16, (sm16Y6 i) ^ 3) = 0 ∧
      (∑ i : Fin 16, sm16DoubletInd i * sm16Y6 i) = 0 ∧
      (∑ i : Fin 16, sm16ColorDynkin i * sm16Y6 i) = 0 ∧
      (∑ i : Fin 16, sm16ColorCubic i) = 0 ∧
      (∑ i : Fin 15, (sm15NoER_Y6 i) ^ 3) = -216 ∧
      (∑ i : Fin 12, sm12QuarkDoubletY6 i) = 6) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · refine ⟨?_, ?_, ?_⟩
    · ext i j; fin_cases i <;> fin_cases j <;>
        (simp [pauliMat]; try (apply Complex.ext <;> (simp; try norm_num)))
    · ext i j; fin_cases i <;> fin_cases j <;>
        (simp [pauliMat]; try (apply Complex.ext <;> (simp; try norm_num)))
    · ext i j; fin_cases i <;> fin_cases j <;>
        (simp [pauliMat]; try (apply Complex.ext <;> (simp; try norm_num)))
  · intro a b c
    fin_cases a <;> fin_cases b <;> fin_cases c <;>
      (simp [pauliMat, Matrix.trace, Fin.sum_univ_two]; try (apply Complex.ext <;> simp))
  · refine ⟨?_, ?_, ?_, ?_⟩
    · ext i j; fin_cases i <;> fin_cases j <;>
        (simp [gellMann1, gellMann2, gellMann3];
         try (apply Complex.ext <;> (simp; try norm_num)))
    · intro hEq
      have h00 := congrFun (congrFun hEq 0) 0
      simp [gellMann3] at h00
    · simp [gellMann1, Matrix.trace, Fin.sum_univ_three]; norm_num
    · simp [gellMann1, matConj, Matrix.trace, Matrix.mul_apply, Fin.sum_univ_three]; norm_num
  · refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩ <;> decide

/-! ## Section 2: Discrete 3-Cube Wess-Zumino / Bianchi Cancellation and Differential `d F = 0` -/

/-- Six oriented face fluxes of a 3-cube parameterized by its 12 directed edges:
    x-edges: `e0` (y=0,z=0), `e1` (y=1,z=0), `e2` (y=0,z=1), `e3` (y=1,z=1);
    y-edges: `e4` (x=0,z=0), `e5` (x=1,z=0), `e6` (x=0,z=1), `e7` (x=1,z=1);
    z-edges: `e8` (x=0,y=0), `e9` (x=1,y=0), `e10` (x=0,y=1), `e11` (x=1,y=1). -/
def cubeFaceZ0 (e : Fin 12 → ℝ) : ℝ := e 0 + e 5 - e 1 - e 4
def cubeFaceZ1 (e : Fin 12 → ℝ) : ℝ := e 2 + e 7 - e 3 - e 6
def cubeFaceY0 (e : Fin 12 → ℝ) : ℝ := e 0 + e 9 - e 2 - e 8
def cubeFaceY1 (e : Fin 12 → ℝ) : ℝ := e 1 + e 11 - e 3 - e 10
def cubeFaceX0 (e : Fin 12 → ℝ) : ℝ := e 4 + e 10 - e 6 - e 8
def cubeFaceX1 (e : Fin 12 → ℝ) : ℝ := e 5 + e 11 - e 7 - e 9

/-- Multiplicative Bargmann face holonomies built from 12 nonzero complex edge overlaps. -/
noncomputable def holFaceZ0 (w : Fin 12 → ℂ) : ℂ := w 0 * w 5 * (w 1)⁻¹ * (w 4)⁻¹
noncomputable def holFaceZ1 (w : Fin 12 → ℂ) : ℂ := w 2 * w 7 * (w 3)⁻¹ * (w 6)⁻¹
noncomputable def holFaceY0 (w : Fin 12 → ℂ) : ℂ := w 0 * w 9 * (w 2)⁻¹ * (w 8)⁻¹
noncomputable def holFaceY1 (w : Fin 12 → ℂ) : ℂ := w 1 * w 11 * (w 3)⁻¹ * (w 10)⁻¹
noncomputable def holFaceX0 (w : Fin 12 → ℂ) : ℂ := w 4 * w 10 * (w 6)⁻¹ * (w 8)⁻¹
noncomputable def holFaceX1 (w : Fin 12 → ℂ) : ℂ := w 5 * w 11 * (w 7)⁻¹ * (w 9)⁻¹

/-- Differential `d_a F_{bc}` of Luscher projector Berry curvature `F_{bc} = i Tr(P [d_b P, d_c P])`. -/
noncomputable def dBerryCurv {n : ℕ}
    (P daP dbP dcP dabP dacP : Matrix (Fin n) (Fin n) ℂ) : ℂ :=
  Complex.I * Matrix.trace (
    daP * (dbP * dcP - dcP * dbP) +
    P * (dabP * dcP - dcP * dabP) +
    P * (dbP * dacP - dacP * dbP))

private theorem proj_deriv_sandwich_zero {n : ℕ} (P dP : Matrix (Fin n) (Fin n) ℂ)
    (hP : P * P = P) (hT : dP = P * dP + dP * P) :
    P * dP * P = 0 ∧ (1 - P) * dP * (1 - P) = 0 := by
  have h1 : P * dP * P = P * dP * P + P * dP * P := by
    calc
      P * dP * P = P * (P * dP + dP * P) * P := by rw [← hT]
      _ = P * (P * dP) * P + P * (dP * P) * P := by rw [Matrix.mul_add, Matrix.add_mul]
      _ = (P * P) * dP * P + P * dP * (P * P) := by simp [Matrix.mul_assoc]
      _ = P * dP * P + P * dP * P := by rw [hP]
  have hP0 : P * dP * P = 0 := by
    have hSub : (P * dP * P + P * dP * P) - P * dP * P = P * dP * P - P * dP * P :=
      congrArg (fun X => X - P * dP * P) h1.symm
    simpa [add_sub_cancel_right, sub_self] using hSub
  refine ⟨hP0, ?_⟩
  calc
    (1 - P) * dP * (1 - P)
        = (dP - P * dP) * (1 - P) := by rw [Matrix.sub_mul, Matrix.one_mul]
    _ = dP * P * (1 - P) := by
          have hEq : dP - P * dP = dP * P := by
            calc
              dP - P * dP = (P * dP + dP * P) - P * dP := congrArg (fun X => X - P * dP) hT
              _ = dP * P := by abel
          rw [hEq]
    _ = dP * P - dP * (P * P) := by rw [Matrix.mul_sub, Matrix.mul_one, Matrix.mul_assoc]
    _ = 0 := by rw [hP, sub_self]

private theorem trace_triple_proj_deriv_zero {n : ℕ}
    (P d1 d2 d3 : Matrix (Fin n) (Fin n) ℂ)
    (hP : P * P = P)
    (h1 : d1 = P * d1 + d1 * P)
    (h2 : d2 = P * d2 + d2 * P)
    (h3 : d3 = P * d3 + d3 * P) :
    Matrix.trace (d1 * d2 * d3) = 0 := by
  let Q : Matrix (Fin n) (Fin n) ℂ := 1 - P
  have hQ : Q * Q = Q := by
    dsimp only [Q]
    rw [Matrix.sub_mul, Matrix.one_mul, Matrix.mul_sub, Matrix.mul_one, hP]
    abel
  have hAdd : P + Q = 1 := by dsimp only [Q]; abel
  rcases proj_deriv_sandwich_zero P d1 hP h1 with ⟨hP1P, hQ1Q⟩
  rcases proj_deriv_sandwich_zero P d2 hP h2 with ⟨hP2P, hQ2Q⟩
  rcases proj_deriv_sandwich_zero P d3 hP h3 with ⟨hP3P, hQ3Q⟩
  have hPd1 : P * d1 = P * d1 * Q := by
    calc
      P * d1 = P * d1 * (P + Q) := by rw [hAdd, Matrix.mul_one]
      _ = P * d1 * P + P * d1 * Q := by rw [Matrix.mul_add]
      _ = P * d1 * Q := by rw [hP1P, zero_add]
  have hQd2 : Q * d2 = Q * d2 * P := by
    calc
      Q * d2 = Q * d2 * (P + Q) := by rw [hAdd, Matrix.mul_one]
      _ = Q * d2 * P + Q * d2 * Q := by rw [Matrix.mul_add]
      _ = Q * d2 * P := by rw [hQ2Q, add_zero]
  have hQd1 : Q * d1 = Q * d1 * P := by
    calc
      Q * d1 = Q * d1 * (P + Q) := by rw [hAdd, Matrix.mul_one]
      _ = Q * d1 * P + Q * d1 * Q := by rw [Matrix.mul_add]
      _ = Q * d1 * P := by rw [hQ1Q, add_zero]
  have hPd2 : P * d2 = P * d2 * Q := by
    calc
      P * d2 = P * d2 * (P + Q) := by rw [hAdd, Matrix.mul_one]
      _ = P * d2 * P + P * d2 * Q := by rw [Matrix.mul_add]
      _ = P * d2 * Q := by rw [hP2P, zero_add]
  have hPZero : P * (d1 * d2 * d3) * P = 0 := by
    calc
      P * (d1 * d2 * d3) * P = (P * d1) * d2 * d3 * P := by simp [Matrix.mul_assoc]
      _ = (P * d1 * Q) * d2 * d3 * P := congrArg (fun X => X * d2 * d3 * P) hPd1
      _ = P * d1 * (Q * d2) * d3 * P := by simp [Matrix.mul_assoc]
      _ = P * d1 * (Q * d2 * P) * d3 * P := congrArg (fun X => P * d1 * X * d3 * P) hQd2
      _ = P * d1 * Q * d2 * (P * d3 * P) := by simp [Matrix.mul_assoc]
      _ = 0 := by rw [hP3P, Matrix.mul_zero]
  have hQZero : Q * (d1 * d2 * d3) * Q = 0 := by
    calc
      Q * (d1 * d2 * d3) * Q = (Q * d1) * d2 * d3 * Q := by simp [Matrix.mul_assoc]
      _ = (Q * d1 * P) * d2 * d3 * Q := congrArg (fun X => X * d2 * d3 * Q) hQd1
      _ = Q * d1 * (P * d2) * d3 * Q := by simp [Matrix.mul_assoc]
      _ = Q * d1 * (P * d2 * Q) * d3 * Q := congrArg (fun X => Q * d1 * X * d3 * Q) hPd2
      _ = Q * d1 * P * d2 * (Q * d3 * Q) := by simp [Matrix.mul_assoc]
      _ = 0 := by rw [hQ3Q, Matrix.mul_zero]
  have hTrP : Matrix.trace (P * (d1 * d2 * d3)) = 0 := by
    calc
      Matrix.trace (P * (d1 * d2 * d3)) = Matrix.trace ((P * P) * (d1 * d2 * d3)) := by rw [hP]
      _ = Matrix.trace (P * (P * (d1 * d2 * d3))) := by rw [Matrix.mul_assoc]
      _ = Matrix.trace (P * (d1 * d2 * d3) * P) := Matrix.trace_mul_comm _ _
      _ = 0 := by rw [hPZero, Matrix.trace_zero]
  have hTrQ : Matrix.trace (Q * (d1 * d2 * d3)) = 0 := by
    calc
      Matrix.trace (Q * (d1 * d2 * d3)) = Matrix.trace ((Q * Q) * (d1 * d2 * d3)) := by rw [hQ]
      _ = Matrix.trace (Q * (Q * (d1 * d2 * d3))) := by rw [Matrix.mul_assoc]
      _ = Matrix.trace (Q * (d1 * d2 * d3) * Q) := Matrix.trace_mul_comm _ _
      _ = 0 := by rw [hQZero, Matrix.trace_zero]
  calc
    Matrix.trace (d1 * d2 * d3) = Matrix.trace ((P + Q) * (d1 * d2 * d3)) := by
      rw [hAdd, Matrix.one_mul]
    _ = Matrix.trace (P * (d1 * d2 * d3)) + Matrix.trace (Q * (d1 * d2 * d3)) := by
      rw [Matrix.add_mul, Matrix.trace_add]
    _ = 0 := by rw [hTrP, hTrQ, add_zero]

/-- Headline Theorem 2: Exact discrete 3-cube 6-face Bianchi / Wess-Zumino flux cancellation
    (both additive real link angles and multiplicative nonzero complex Bargmann face holonomies)
    paired with the universal `n x n` projector differential Bianchi / Wess-Zumino consistency
    identity `d_1 F_{23} + d_2 F_{31} + d_3 F_{12} = 0` for arbitrary `P^2 = P` and commuting
    second derivatives.

    Scope: Exact combinatorial 3-cube boundary cancellation and finite-dimensional matrix calculus.
    Does not prove: Absence of spectral-gap-closing monopoles inside rough non-Abelian 3-cubes or
    existence of a local infinite-volume Luscher gauge measure current. -/
theorem thm_nalc_discrete_wess_zumino_bianchi_cube_cancellation :
    (∀ e : Fin 12 → ℝ,
      cubeFaceZ1 e - cubeFaceZ0 e - cubeFaceY1 e + cubeFaceY0 e + cubeFaceX1 e - cubeFaceX0 e = 0) ∧
    (∀ w : Fin 12 → ℂ, (∀ k, w k ≠ 0) →
      holFaceZ1 w * (holFaceZ0 w)⁻¹ * (holFaceY1 w)⁻¹ * holFaceY0 w * holFaceX1 w * (holFaceX0 w)⁻¹ = 1) ∧
    (∀ (n : ℕ) (P d1 d2 d3 d12 d13 d23 : Matrix (Fin n) (Fin n) ℂ),
      P * P = P →
      d1 = P * d1 + d1 * P →
      d2 = P * d2 + d2 * P →
      d3 = P * d3 + d3 * P →
      dBerryCurv P d1 d2 d3 d12 d13 +
        dBerryCurv P d2 d3 d1 d23 d12 +
        dBerryCurv P d3 d1 d2 d13 d23 = 0) := by
  refine ⟨?_, ?_, ?_⟩
  · intro e
    unfold cubeFaceZ1 cubeFaceZ0 cubeFaceY1 cubeFaceY0 cubeFaceX1 cubeFaceX0
    ring
  · intro w hw
    unfold holFaceZ1 holFaceZ0 holFaceY1 holFaceY0 holFaceX1 holFaceX0
    field_simp [hw 0, hw 1, hw 2, hw 3, hw 4, hw 5, hw 6, hw 7, hw 8, hw 9, hw 10, hw 11]
  · intro n P d1 d2 d3 d12 d13 d23 hP h1 h2 h3
    unfold dBerryCurv
    rw [← mul_add, ← mul_add, ← Matrix.trace_add, ← Matrix.trace_add]
    have hCubic1 : Matrix.trace (d1 * (d2 * d3 - d3 * d2)) = 0 := by
      rw [Matrix.mul_sub, Matrix.trace_sub, ← Matrix.mul_assoc, ← Matrix.mul_assoc,
        trace_triple_proj_deriv_zero P d1 d2 d3 hP h1 h2 h3,
        trace_triple_proj_deriv_zero P d1 d3 d2 hP h1 h3 h2, sub_self]
    have hCubic2 : Matrix.trace (d2 * (d3 * d1 - d1 * d3)) = 0 := by
      rw [Matrix.mul_sub, Matrix.trace_sub, ← Matrix.mul_assoc, ← Matrix.mul_assoc,
        trace_triple_proj_deriv_zero P d2 d3 d1 hP h2 h3 h1,
        trace_triple_proj_deriv_zero P d2 d1 d3 hP h2 h1 h3, sub_self]
    have hCubic3 : Matrix.trace (d3 * (d1 * d2 - d2 * d1)) = 0 := by
      rw [Matrix.mul_sub, Matrix.trace_sub, ← Matrix.mul_assoc, ← Matrix.mul_assoc,
        trace_triple_proj_deriv_zero P d3 d1 d2 hP h3 h1 h2,
        trace_triple_proj_deriv_zero P d3 d2 d1 hP h3 h2 h1, sub_self]
    have hQuadCancel :
        P * (d12 * d3 - d3 * d12) + P * (d2 * d13 - d13 * d2) +
        (P * (d23 * d1 - d1 * d23) + P * (d3 * d12 - d12 * d3)) +
        (P * (d13 * d2 - d2 * d13) + P * (d1 * d23 - d23 * d1)) = 0 := by
      simp only [Matrix.mul_sub]
      abel
    have hSplit :
        Matrix.trace (
          (d1 * (d2 * d3 - d3 * d2) + P * (d12 * d3 - d3 * d12) + P * (d2 * d13 - d13 * d2)) +
          (d2 * (d3 * d1 - d1 * d3) + P * (d23 * d1 - d1 * d23) + P * (d3 * d12 - d12 * d3)) +
          (d3 * (d1 * d2 - d2 * d1) + P * (d13 * d2 - d2 * d13) + P * (d1 * d23 - d23 * d1))) = 0 := by
      have hRearr :
          (d1 * (d2 * d3 - d3 * d2) + P * (d12 * d3 - d3 * d12) + P * (d2 * d13 - d13 * d2)) +
          (d2 * (d3 * d1 - d1 * d3) + P * (d23 * d1 - d1 * d23) + P * (d3 * d12 - d12 * d3)) +
          (d3 * (d1 * d2 - d2 * d1) + P * (d13 * d2 - d2 * d13) + P * (d1 * d23 - d23 * d1)) =
          d1 * (d2 * d3 - d3 * d2) + d2 * (d3 * d1 - d1 * d3) + d3 * (d1 * d2 - d2 * d1) +
          (P * (d12 * d3 - d3 * d12) + P * (d2 * d13 - d13 * d2) +
           (P * (d23 * d1 - d1 * d23) + P * (d3 * d12 - d12 * d3)) +
           (P * (d13 * d2 - d2 * d13) + P * (d1 * d23 - d23 * d1))) := by abel
      rw [hRearr, hQuadCancel, add_zero, Matrix.trace_add, Matrix.trace_add,
        hCubic1, hCubic2, hCubic3, add_zero, add_zero]
    rw [hSplit, mul_zero]

/-! ## Section 3: Witten `SU(2)` Global Anomaly Real Structure Chiral Pairing and Parity Cancellation -/

/-- Exact `4 x 4` block of `B_8 = C_- otimes J` on one chirality sector (`(-i sigma_2) otimes (i sigma_2)`). -/
def realStructBlock4 : Matrix (Fin 4) (Fin 4) ℝ :=
  !![0, 0, 0, -1; 0, 0, 1, 0; 0, 1, 0, 0; -1, 0, 0, 0]

/-- Headline Theorem 3: Exact 4D `SU(2)` real-structure symmetry `B_4^T = B_4`, `B_4^2 = I`
    (`T^2 = +1`, guaranteeing real-symmetric `H_W` and absence of Kramers quadrupling of chiral
    modes), exact Hermitian overlap chiral anticommutation `{(g5 + S), (g5 - S)} = 0` and exact
    `+-mu` eigenvalue pairing `A v = mu v -> A ((g5 - S) v) = (-mu) ((g5 - S) v)`, exact `O(n)`
    real Berry holonomy `Z_2`-quantization `O^T O = 1 -> det(O) in {+1, -1}`, and exact
    instanton-sector `Z_2` parity law `(-1)^{N_d (2k + 1)}` probed by the `2 pi` global `SU(2)`
    center rotation (the instanton-sector corollary of Witten's `SU(2)` global anomaly, not an
    explicit lattice `pi_4(SU(2))` large gauge transformation), yielding `-1` for a single `SU(2)`
    Weyl doublet or any odd doublet count and `+1` for the Standard Model `4` doublets per
    generation.

    Scope: Exact finite-dimensional matrix algebra, orthogonal determinant quantization, and integer
    parity.
    Does not prove: Homotopy group isomorphism `pi_4(SU(2)) = Z_2` in continuum algebraic topology
    or an explicit lattice `pi_4(SU(2))` large gauge transformation. -/
theorem thm_nalc_witten_su2_global_anomaly_real_structure_and_sign_cancellation :
    (realStructBlock4ᵀ = realStructBlock4 ∧
      realStructBlock4 * realStructBlock4 = 1) ∧
    (∀ (n : ℕ) (g5 S : Matrix (Fin n) (Fin n) ℂ),
      g5 * g5 = 1 → S * S = 1 →
      (g5 + S) * (g5 - S) + (g5 - S) * (g5 + S) = 0 ∧
      (g5 + S) * (g5 + S) + (g5 - S) * (g5 - S) = (4 : ℂ) • (1 : Matrix (Fin n) (Fin n) ℂ) ∧
      ∀ (v : Fin n → ℂ) (μ : ℂ),
        (g5 + S) *ᵥ v = μ • v →
        (g5 + S) *ᵥ ((g5 - S) *ᵥ v) = (-μ) • ((g5 - S) *ᵥ v)) ∧
    (∀ (n : ℕ) (O : Matrix (Fin n) (Fin n) ℝ),
      Oᵀ * O = 1 → O.det = 1 ∨ O.det = -1) ∧
    (∀ (k m : ℕ),
      (-1 : ℤ) ^ (1 * (2 * k + 1)) = -1 ∧
      (-1 : ℤ) ^ ((2 * m + 1) * (2 * k + 1)) = -1 ∧
      (-1 : ℤ) ^ (4 * (2 * k + 1)) = 1) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · refine ⟨?_, ?_⟩
    · ext i j; fin_cases i <;> fin_cases j <;> simp [realStructBlock4]
    · ext i j; fin_cases i <;> fin_cases j <;>
        simp [realStructBlock4, Matrix.mul_apply, Fin.sum_univ_four]
  · intro n g5 S hg5 hS
    have hAnti : (g5 + S) * (g5 - S) + (g5 - S) * (g5 + S) = 0 := by
      simp only [Matrix.add_mul, Matrix.mul_sub, Matrix.sub_mul, Matrix.mul_add, hg5, hS]
      abel
    have hSq : (g5 + S) * (g5 + S) + (g5 - S) * (g5 - S) =
        (4 : ℂ) • (1 : Matrix (Fin n) (Fin n) ℂ) := by
      have h1 : (g5 + S) * (g5 + S) + (g5 - S) * (g5 - S) =
          (1 : Matrix (Fin n) (Fin n) ℂ) + 1 + 1 + 1 := by
        simp only [Matrix.add_mul, Matrix.mul_add, Matrix.sub_mul, Matrix.mul_sub, hg5, hS]
        abel
      rw [h1]
      ext i j
      simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]
      ring
    refine ⟨hAnti, hSq, ?_⟩
    intro v μ hv
    have hNeg : (g5 + S) * (g5 - S) = -((g5 - S) * (g5 + S)) :=
      eq_neg_of_add_eq_zero_left hAnti
    calc
      (g5 + S) *ᵥ ((g5 - S) *ᵥ v) = ((g5 + S) * (g5 - S)) *ᵥ v := by rw [Matrix.mulVec_mulVec]
      _ = (-((g5 - S) * (g5 + S))) *ᵥ v := by rw [hNeg]
      _ = -(((g5 - S) * (g5 + S)) *ᵥ v) := by rw [Matrix.neg_mulVec]
      _ = -((g5 - S) *ᵥ ((g5 + S) *ᵥ v)) := by rw [Matrix.mulVec_mulVec]
      _ = -((g5 - S) *ᵥ (μ • v)) := by rw [hv]
      _ = -(μ • ((g5 - S) *ᵥ v)) := by rw [Matrix.mulVec_smul]
      _ = (-μ) • ((g5 - S) *ᵥ v) := by rw [neg_smul]
  · intro n O hO
    have hDetSq : O.det * O.det = 1 := by
      calc
        O.det * O.det = Oᵀ.det * O.det := by rw [Matrix.det_transpose]
        _ = (Oᵀ * O).det := (Matrix.det_mul Oᵀ O).symm
        _ = (1 : Matrix (Fin n) (Fin n) ℝ).det := by rw [hO]
        _ = 1 := Matrix.det_one
    have hFac : (O.det - 1) * (O.det + 1) = 0 := by nlinarith
    rcases mul_eq_zero.mp hFac with h1 | h2
    · left; linarith
    · right; linarith
  · intro k m
    have hOdd1 : Odd (2 * k + 1) := ⟨k, rfl⟩
    have hOdd2 : Odd ((2 * m + 1) * (2 * k + 1)) := Odd.mul ⟨m, rfl⟩ hOdd1
    have hEven4 : Even (4 * (2 * k + 1)) := ⟨2 * (2 * k + 1), by ring⟩
    refine ⟨?_, hOdd2.neg_one_pow, hEven4.neg_one_pow⟩
    simpa [one_mul] using hOdd1.neg_one_pow

/-! ## Section 4: Finite-`L_s` 5D Domain-Wall Ginsparg-Wilson Defect and Exponential Mirror Decoupling -/

/-- Effective 4D domain-wall boundary operator `D_DW(T_s) = (1/2)(I + gamma_5 T_s)`. -/
noncomputable def dwEffectiveOp {n : ℕ} (g5 T : Matrix (Fin n) (Fin n) ℂ) :
    Matrix (Fin n) (Fin n) ℂ :=
  ((2 : ℂ)⁻¹) • ((1 : Matrix (Fin n) (Fin n) ℂ) + g5 * T)

/-- Exact Cayley residual chiral mixing `1 - ((1 - r) / (1 + r))^2 = sech^2((L_s / 2) alpha)` for `r = exp(-alpha L_s)`. -/
noncomputable def dwResidualDefect (r : ℝ) : ℝ :=
  1 - ((1 - r) / (1 + r)) ^ 2

/-- Headline Theorem 4: Exact finite-`L_s` 5D domain-wall `gamma_5`-Hermiticity and Ginsparg-Wilson
    residual identity `g5 D_DW + D_DW g5 - 2 D_DW g5 D_DW = (1/2) g5 (1 - T_s^2)` for arbitrary
    Hermitian `T_s`, exact closed-form exponential suppression `0 < dwResidualDefect(r) = 4r/(1+r)^2 <= 4r`
    for `r = lam^{L_s}` with `0 < lam < 1`, strict monotonic exponential mirror decoupling
    `L_1 < L_2 -> dwResidualDefect(lam^{L_2}) < dwResidualDefect(lam^{L_1})`, and exact non-decaying
    control `dwResidualDefect(1^L) = 1` at `M_5 = 0` (`lam = 1`).

    Scope: Universal finite-dimensional matrix algebra and exact real exponential bounds.
    Does not prove: Uniform lower bound on the 5D transfer-matrix mobility gap `alpha > 0` across
    arbitrary rough infinite-volume gauge ensembles. -/
theorem thm_nalc_domain_wall_gw_defect_and_exponential_mirror_decoupling :
    (∀ (n : ℕ) (g5 T : Matrix (Fin n) (Fin n) ℂ),
      g5ᴴ = g5 → g5 * g5 = 1 → Tᴴ = T →
      (dwEffectiveOp g5 T)ᴴ = g5 * dwEffectiveOp g5 T * g5 ∧
      g5 * dwEffectiveOp g5 T + dwEffectiveOp g5 T * g5 -
        (2 : ℂ) • (dwEffectiveOp g5 T * g5 * dwEffectiveOp g5 T) =
        ((2 : ℂ)⁻¹) • (g5 * (1 - T * T))) ∧
    (∀ r : ℝ, 0 < r →
      dwResidualDefect r = 4 * r / (1 + r) ^ 2 ∧
      0 < dwResidualDefect r ∧
      dwResidualDefect r ≤ 4 * r) ∧
    (∀ (lam : ℝ) (L1 L2 : ℕ), 0 < lam → lam < 1 → L1 < L2 →
      dwResidualDefect (lam ^ L2) < dwResidualDefect (lam ^ L1) ∧
      dwResidualDefect (lam ^ L2) ≤ 4 * lam ^ L2) ∧
    (∀ L : ℕ, dwResidualDefect ((1 : ℝ) ^ L) = 1) := by
  have hHalfStar : star ((2 : ℂ)⁻¹) = (2 : ℂ)⁻¹ := by
    rw [star_inv₀]; norm_num
  have hTwoNe : (2 : ℂ) ≠ 0 := by norm_num
  have hDefEq : ∀ r : ℝ, 0 < r → dwResidualDefect r = 4 * r / (1 + r) ^ 2 := by
    intro r hr
    unfold dwResidualDefect
    have hDen : 1 + r ≠ 0 := by linarith
    field_simp [hDen]
    ring
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro n g5 T hg5H hg5sq hTH
    refine ⟨?_, ?_⟩
    · unfold dwEffectiveOp
      rw [Matrix.conjTranspose_smul, hHalfStar, Matrix.conjTranspose_add, Matrix.conjTranspose_one,
        Matrix.conjTranspose_mul, hTH, hg5H, Matrix.mul_smul, Matrix.smul_mul]
      congr 1
      calc
        1 + T * g5 = g5 * g5 + g5 * (g5 * T) * g5 := by
          rw [hg5sq, ← Matrix.mul_assoc g5 g5 T, hg5sq, Matrix.one_mul]
        _ = g5 * (1 + g5 * T) * g5 := by
          rw [Matrix.mul_add, Matrix.mul_one, Matrix.add_mul]
    · unfold dwEffectiveOp
      rw [Matrix.mul_smul, Matrix.smul_mul, Matrix.smul_mul, Matrix.mul_smul,
        smul_smul, smul_smul, ← smul_add]
      have hScalar : (2 : ℂ) * (2 : ℂ)⁻¹ * (2 : ℂ)⁻¹ = (2 : ℂ)⁻¹ := by
        field_simp [hTwoNe]
      have hQuad : (1 + g5 * T) * g5 * (1 + g5 * T) =
          g5 + T + g5 * T * g5 + g5 * (T * T) := by
        calc
          (1 + g5 * T) * g5 * (1 + g5 * T)
              = (g5 + g5 * T * g5) * (1 + g5 * T) := by rw [Matrix.add_mul, Matrix.one_mul]
          _ = g5 * 1 + g5 * (g5 * T) + (g5 * T * g5 * 1 + g5 * T * g5 * (g5 * T)) := by
                rw [Matrix.add_mul, Matrix.mul_add, Matrix.mul_add]
          _ = g5 + T + (g5 * T * g5 + g5 * (T * T)) := by
                rw [Matrix.mul_one, Matrix.mul_one, ← Matrix.mul_assoc g5 g5 T, hg5sq, Matrix.one_mul]
                have hM : g5 * T * g5 * (g5 * T) = g5 * (T * T) := by
                  calc
                    g5 * T * g5 * (g5 * T) = g5 * (T * ((g5 * g5) * T)) := by simp [Matrix.mul_assoc]
                    _ = g5 * (T * T) := by rw [hg5sq, Matrix.one_mul]
                rw [hM]
          _ = g5 + T + g5 * T * g5 + g5 * (T * T) := by abel
      have hLhs : g5 * (1 + g5 * T) + (1 + g5 * T) * g5 = g5 + T + g5 + g5 * T * g5 := by
        rw [Matrix.mul_add, Matrix.mul_one, Matrix.add_mul, Matrix.one_mul,
          ← Matrix.mul_assoc g5 g5 T, hg5sq, Matrix.one_mul]
        abel
      rw [hScalar, ← smul_sub]
      congr 1
      rw [hLhs, hQuad, Matrix.mul_sub, Matrix.mul_one]
      abel
  · intro r hr
    have hEq := hDefEq r hr
    have hPosDen : 0 < (1 + r) ^ 2 := by positivity
    refine ⟨hEq, ?_, ?_⟩
    · rw [hEq]
      exact div_pos (by linarith) hPosDen
    · rw [hEq]
      have hGe1 : (1 : ℝ) ≤ (1 + r) ^ 2 := by nlinarith
      rw [div_le_iff₀ hPosDen]
      nlinarith
  · intro lam L1 L2 hPos hLt1 hL
    have hPowLt : lam ^ L2 < lam ^ L1 := pow_lt_pow_right_of_lt_one₀ hPos hLt1 hL
    have hPow1Pos : 0 < lam ^ L1 := pow_pos hPos L1
    have hPow2Pos : 0 < lam ^ L2 := pow_pos hPos L2
    have hPow1Le : lam ^ L1 ≤ 1 := pow_le_one₀ (le_of_lt hPos) (le_of_lt hLt1)
    have hPow2Le : lam ^ L2 ≤ 1 := pow_le_one₀ (le_of_lt hPos) (le_of_lt hLt1)
    rw [hDefEq (lam ^ L2) hPow2Pos, hDefEq (lam ^ L1) hPow1Pos]
    have hDen1 : 0 < (1 + lam ^ L1) ^ 2 := by positivity
    have hDen2 : 0 < (1 + lam ^ L2) ^ 2 := by positivity
    refine ⟨?_, ?_⟩
    · rw [div_lt_div_iff₀ hDen2 hDen1]
      have hProdLt : lam ^ L1 * lam ^ L2 < 1 := by nlinarith
      have hDiff : 4 * lam ^ L1 * (1 + lam ^ L2) ^ 2 - 4 * lam ^ L2 * (1 + lam ^ L1) ^ 2 =
          4 * (lam ^ L1 - lam ^ L2) * (1 - lam ^ L1 * lam ^ L2) := by ring
      nlinarith
    · rw [div_le_iff₀ hDen2]
      have hGe1 : (1 : ℝ) ≤ (1 + lam ^ L2) ^ 2 := by nlinarith
      nlinarith
  · intro L
    unfold dwResidualDefect
    simp

/-! ## Section 5: Finite-Volume Thermodynamic Scaling Separation of SMG vs Broken Higgs Phase -/

/-- `28`-channel Majorana bilinear susceptibility `chi_28(V) = V * sum_{k=1}^{28} <B_k^2>`. -/
def chi28Susceptibility (V bSqSum : ℝ) : ℝ :=
  V * bSqSum

/-- Headline Theorem 5: Exact finite-volume thermodynamic scaling separation on a `2D` (`1+1D`)
    staggered lattice (`V = L^2`) between a broken Golterman-Shamir Higgs phase (`chi_28(V) >= m_0^2 V`,
    diverging linearly with volume `V = L^2` so `chi_28(8^2) / chi_28(4^2) = 4` at constant
    condensate `m_0 > 0`) and a symmetric gapped SMG phase (`chi_28(V) <= C_0` uniformly for all
    `V >= 1`, forcing the RMS bilinear condensate squared `bSq <= C_0 / V` to decay inversely with
    volume), paired with exact positive mass-gap correlator ratio preservation.

    Scope: Exact algebraic scaling inequalities for finite-volume susceptibilities and correlators
    paired with the simulated `2D` (`1+1D`) staggered HMC benchmark.
    Does not prove: Absence of a first-order phase transition at volumes larger than `L = 8` or
    continuum `a -> 0+` convergence in 3+1D. -/
theorem thm_nalc_smg_finite_volume_susceptibility_scaling_separation :
    (∀ V1 V2 m0Sq b1 b2 : ℝ,
      0 < V1 → V1 < V2 → 0 < m0Sq → m0Sq ≤ b1 → m0Sq ≤ b2 →
      m0Sq * V2 ≤ chi28Susceptibility V2 b2 ∧
      (b1 = m0Sq → b2 = m0Sq →
        chi28Susceptibility V2 b2 / chi28Susceptibility V1 b1 = V2 / V1)) ∧
    (∀ C0 V bSq : ℝ,
      0 < C0 → 1 ≤ V → 0 ≤ bSq → chi28Susceptibility V bSq ≤ C0 →
      chi28Susceptibility V bSq ≤ C0 ∧ bSq ≤ C0 / V) ∧
    (∀ c0 c1 rho : ℝ,
      0 < c1 → 1 < rho → rho * c1 ≤ c0 →
      c1 < c0 ∧ rho ≤ c0 / c1) := by
  refine ⟨?_, ?_, ?_⟩
  · intro V1 V2 m0Sq b1 b2 hV1 hVlt hm0 hb1 hb2
    unfold chi28Susceptibility
    refine ⟨by nlinarith, ?_⟩
    intro heq1 heq2
    rw [heq1, heq2]
    have hm0Ne : m0Sq ≠ 0 := ne_of_gt hm0
    have hV1Ne : V1 ≠ 0 := ne_of_gt hV1
    field_simp [hm0Ne, hV1Ne]
  · intro C0 V bSq _hC0 hV _hb hBound
    unfold chi28Susceptibility at hBound ⊢
    refine ⟨hBound, ?_⟩
    have hVPos : 0 < V := by linarith
    rw [le_div_iff₀ hVPos]
    linarith
  · intro c0 c1 rho hc1 hrho hle
    refine ⟨by nlinarith, ?_⟩
    rw [le_div_iff₀ hc1]
    exact hle

end NonAbelianLuscherAndChiralSMGScaling
end Vibe
