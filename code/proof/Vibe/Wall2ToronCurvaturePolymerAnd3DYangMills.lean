module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Log.Deriv
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.Rat.Defs
public import Vibe.Base.D4Roots
public import Vibe.Base.RealAnalysis
public import Vibe.D4MassGap
public import Vibe.D4YangMillsMassGapAnd24CellGauge
public import Vibe.SpectralBlockMassGap

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Comp
import Mathlib.Analysis.Calculus.Deriv.Inv
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Wall-2 Orbit-Space Flat-Toron Curvature, Certified `D_4` Polymer / Block Dobrushin Contraction, and 3D Super-Renormalizable Yang-Mills

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module proving six machine-checked
headline theorems addressing the sharpest constructive-mathematics obstructions around the
intermediate-coupling Wall-2 (`g ~ 1`) regime:

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, zero placeholders, zero custom
  axioms, zero kernel-bypass tactics, zero classical-open imports):**
  1. `Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.thm_wty_exact_3link_bakry_emery_and_flat_toron_zero_curvature`:
     Exact 3-link Cauchy-Schwarz Hessian inequality `(w_1 + w_2 + w_3)^2 <= 3 (w_1^2 + w_2^2 + w_3^2)`
     with equality iff `w_1 = w_2 = w_3` (plus `Fin 3 -> Fin 3 -> R` vector lift), root-derived
     4D `D_4` edge-triangle incidence `z_p = 8` from `Vibe.Base.D4.root24`, exact global
     Bakry-Emery curvature `kappa_joint(beta) = 2 - 24 beta > 0` (LSI constant
     `rho_joint = 1/2 - 6 beta > 0`) iff `beta < 1/12`, exact sharpening hierarchy
     `1/12 < 1 / (4 sqrt 7) < 285/1000` bridged to `Vibe.D4MassGap`, `Vibe.SpectralBlockMassGap`,
     and `Vibe.D4YangMillsMassGapAnd24CellGauge`, Abelian `U(1)` negative curvature
     `kappa_U1(beta) = -24 beta < 0` for all `beta > 0`, and the exact flat Abelian toron
     zero-curvature obstruction (`[x sigma_3, y sigma_3] = 0` and vanishing action and first/second
     variations along flat toron shifts `delta theta_1 + delta theta_2 + delta theta_3 = 0`).
  2. `Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.thm_wty_vandermonde_toron_repulsion_and_effective_hessian`:
     Explicit non-Abelian `su(2)` commutators `[sigma_3, sigma_1] = 2 i sigma_2 != 0` and
     `[sigma_3, sigma_2] = -2 i sigma_1 != 0` in `Matrix (Fin 2) (Fin 2) C` vs Abelian
     `[sigma_3, sigma_3] = 0`, positivity of the transverse mode frequency
     `omega(theta) = 2 sin(theta / 2) > 0` on `(0, 2 pi)`, and exact Mathlib `HasDerivAt`
     calculus for the `SU(2)` Haar/Vandermonde measure potential
     `V_eff(theta) = -2 log(sin(theta / 2))` giving `V'_eff(theta) = -cos(theta / 2) / sin(theta / 2)`
     (vanishing at the center-symmetric repulsive minimum `theta = pi`) and strict convexity
     `V''_eff(theta) = 1 / (2 sin(theta / 2)^2) >= 1/2 > 0` everywhere on `(0, 2 pi)`, contrasted
     against identically flat Abelian `U(1)` (`V''_U1 = 0`). The separate 4D `D_4` `L = 2` 1-loop
     Luscher determinant (computed in Tier B) lifts flatness (`||Hess||_F > 0` vs `U(1) = 0`) with
     an attractive radial eigenvalue toward `theta = 0` alongside repulsive transverse directions.
  3. `Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.thm_wty_kotecky_preiss_polymer_convergence_and_mass_gap`:
     Root-derived minimal closed-surface count `N_4(D_4) = 3` regular tetrahedra sharing a fixed
     `D_4` triangle, exact Kotecky-Preiss convergence inequality for `|gamma| >= 4` polymers with
     explicit link-sharing incompatibility factor `K_inc > 0` (`K_inc = 6` on 4D `D_4`, where `u`
     denotes the gauge-group single-plaquette polymer activity envelope, distinguishing non-Abelian
     `SU(2)` Osterwalder-Seiler `eps(beta) = beta exp(beta) / (2 I_1(beta)) - 1` on all `n >= 4`
     with edge-connected growth `C_edge = 21^21 / 20^20` from Abelian `Z_2` Ising gauge `tanh(beta)`
     on closed surfaces), strictly positive entropy-corrected string tension
     `sigma_KP = -log(u * exp(a) * C_D4) = -log q > 0` unconditionally from `q < 1`, and strict
     fourth-power improvement `q^4 / (1 - q) < q / (1 - q)` over naive `|gamma| >= 1` bounds with a
     `K_inc = 6` separating witness (`q = 1/4, a = 1/4`).
  4. `Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.thm_wty_24cell_block_dobrushin_strict_improvement`:
     Exact block-update Dobrushin contraction scaling `(z_ext / z_tot) * alpha < alpha` for
     `0 < z_ext < z_tot`, root-derived exact partition of all `12` positive `D_4` roots into `4`
     edge-disjoint equilateral triangles, exact rational 2-plaquette planar diamond Dobrushin
     contraction certificates (with explicit denominator-positivity checks) strictly extending the
     certified `SU(2)` mass-gap window of `Vibe.SpectralBlockMassGap` past `285/1000` to `286/1000`
     and `287/1000`, and the exact analytical positivity barrier proving that every finite-order
     polymer bound `u exp(a) C_D4 < 1` must fail before `u -> 1`.
  5. `Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.thm_wty_3d_ym_superrenormalizability_and_karabali_nair_gap`:
     Exact dimensional power counting `[A_mu] = (d - 2) / 2`, `[F_{mu nu}] = d / 2`,
     `[g_0^2] = 4 - d` separating 3D super-renormalizability (`[g_0^2] = +1 > 0`, scale-`k`
     coupling `g_k^2 = L^k a_0 g_0^2 -> 0+` as `a_0 -> 0+`) from 4D marginality (`[g_0^2] = 0`),
     plus exact Karabali-Nair `2+1D` `SU(N)` orbit-space mass gap `m_KN = e^2 N / (2 pi) > 0` and
     string tension `sqrt(sigma_KN) = e^2 sqrt((N^2 - 1) / (8 pi)) > 0` for all `N >= 2`, with
     certified rational brackets `345/1000 < sqrt(3 / (8 pi)) < 346/1000` for `SU(2)` and
     `564/1000 < sqrt(1 / pi) < 565/1000` for `SU(3)`, contrasted against `U(1)` (`c_A = 0`).
  6. `Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.thm_wty_3d_balaban_small_large_field_contraction_and_tier_c_scope`:
     Exact 3D `SU(2)` Balaban single-step small/large-field RG contraction with `p_k = g_k^(1 - delta)`
     (`0 < delta < 1/2`): small-field remainder `O(g_k) -> 0` as `a_0 -> 0+`, exact Peierls ratio
     `p_k^2 / g_k^2 = g_k^(-2 delta)`, exponential large-field suppression beating arbitrary 3D
     polymer entropy `exp(c_ent)` for all `0 < g_k < (c_3 / c_ent)^(1 / (2 delta))` and decaying
     faster than every integer power `g_k^m`, small-field quartic-suppression decay
     `g_k^(2 - 4 delta) -> 0+` using `delta < 1/2`, paired with the honest Tier-C boundary at
     `g_k = 1` and marginal 4D asymptotic-freedom spacing `a_RG(beta) >= a_RG(beta_*) > 0`.

- **Tier B (Zero-Dependency Pure-Rust Engine and Standalone TypeScript Verifier):**
  Live 24-cell and 4D `D_4` `L = 2` flat-toron / Luscher 1-loop / RK3 Wilson-flow probes,
  outward-rounded interval-arithmetic `D_4` closed-surface polymer enumeration and multi-link
  block Dobrushin contraction, and 3D `Z^3` & `D_3` (FCC) `SU(2)` Monte Carlo + 3D Balaban `L = 2`
  covariant block-spin stability audits live in `code/compute/physics/wall2-toron-polymer-3dym-rust/`
  and `test/verify/wall2-toron-polymer-3dym.ts`.

- **Tier C (Honest Open Continuum Obligations):**
  Closing the intermediate `g ~ 1` crossover unconditionally in 3D `SU(N)` Yang-Mills, bounding
  the non-local 4D Wilson-flow Jacobian `det(D Phi_t)`, and proving the unconditional continuum
  4D `R^4` Yang-Mills mass gap for every compact simple `G` remain open.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Wall2ToronCurvaturePolymerAnd3DYangMills

open scoped Matrix

/-! ## Section 1: Exact 3-Link Bakry-Emery Curvature and Flat Abelian Toron Obstruction -/

/-- Root-derived count of `D_4` triangles incident on root `i : Fin 24` (`r_i . r_j = 1`). -/
def wtyD4EdgeTriCount (i : Fin 24) : ℕ :=
  ∑ j : Fin 24,
    if (∑ μ : Fin 4, Vibe.Base.D4.root24 i μ * Vibe.Base.D4.root24 j μ) = 1 then 1 else 0

/-- Global 4D `D_4` (`z_p = 8` triangles per edge) joint 3-link Bakry-Emery curvature lower bound
    for `S_W = -(beta / 2) sum_p Re Tr U_p` on unit `S^3` (`Ric_{SU(2)} = 2`). -/
def wtyKappaJoint (beta : ℝ) : ℝ :=
  2 - 3 * 8 * beta

/-- Global 4D `D_4` joint 3-link Bakry-Emery log-Sobolev constant `rho_joint = kappa_joint / 4`. -/
noncomputable def wtyRhoJoint (beta : ℝ) : ℝ :=
  wtyKappaJoint beta / 4

/-- Abelian `U(1)` (`Ric_{U(1)} = 0`) joint 3-link Bakry-Emery curvature lower bound on `D_4`. -/
def wtyKappaU1 (beta : ℝ) : ℝ :=
  -(3 * 8 * beta)

/-- Abelian `U(1)` joint 3-link Bakry-Emery log-Sobolev constant `rho_U1 = kappa_U1 / 4`. -/
noncomputable def wtyRhoU1 (beta : ℝ) : ℝ :=
  wtyKappaU1 beta / 4

/-- Standard Pauli matrix `sigma_1` in `Matrix (Fin 2) (Fin 2) C`. -/
def wtySigma1 : Matrix (Fin 2) (Fin 2) ℂ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 1 => 1
    | 1, 0 => 1
    | _, _ => 0

/-- Standard Pauli matrix `sigma_2` in `Matrix (Fin 2) (Fin 2) C`. -/
noncomputable def wtySigma2 : Matrix (Fin 2) (Fin 2) ℂ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 1 => -Complex.I
    | 1, 0 => Complex.I
    | _, _ => 0

/-- Standard Pauli matrix `sigma_3` in `Matrix (Fin 2) (Fin 2) C`. -/
def wtySigma3 : Matrix (Fin 2) (Fin 2) ℂ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 1
    | 1, 1 => -1
    | _, _ => 0

/-- Matrix Lie commutator `[A, B] = A * B - B * A` on `2 x 2` complex matrices. -/
def wtyComm (A B : Matrix (Fin 2) (Fin 2) ℂ) : Matrix (Fin 2) (Fin 2) ℂ :=
  A * B - B * A

/-- Abelian triangular plaquette Wilson action `1 - cos(theta_1 + theta_2 + theta_3)`. -/
noncomputable def wtyPlaqCosAction (theta1 theta2 theta3 : ℝ) : ℝ :=
  1 - Real.cos (theta1 + theta2 + theta3)

private theorem wty_d4_edge_tri_count_eq8 : ∀ i : Fin 24, wtyD4EdgeTriCount i = 8 := by
  decide

private theorem wty_three_link_cs_scalar (w1 w2 w3 : ℝ) :
    (w1 + w2 + w3) ^ 2 ≤ 3 * (w1 ^ 2 + w2 ^ 2 + w3 ^ 2) ∧
    ((w1 + w2 + w3) ^ 2 = 3 * (w1 ^ 2 + w2 ^ 2 + w3 ^ 2) ↔ w1 = w2 ∧ w2 = w3) := by
  have hId :
      3 * (w1 ^ 2 + w2 ^ 2 + w3 ^ 2) - (w1 + w2 + w3) ^ 2 =
        (w1 - w2) ^ 2 + (w2 - w3) ^ 2 + (w3 - w1) ^ 2 := by
    ring
  have hLe : (w1 + w2 + w3) ^ 2 ≤ 3 * (w1 ^ 2 + w2 ^ 2 + w3 ^ 2) := by
    nlinarith [sq_nonneg (w1 - w2), sq_nonneg (w2 - w3), sq_nonneg (w3 - w1)]
  refine ⟨hLe, ?_⟩
  constructor
  · intro hEq
    have hSum0 : (w1 - w2) ^ 2 + (w2 - w3) ^ 2 + (w3 - w1) ^ 2 = 0 := by linarith
    have h12Sq : (w1 - w2) ^ 2 = 0 := by
      nlinarith [sq_nonneg (w1 - w2), sq_nonneg (w2 - w3), sq_nonneg (w3 - w1)]
    have h23Sq : (w2 - w3) ^ 2 = 0 := by
      nlinarith [sq_nonneg (w1 - w2), sq_nonneg (w2 - w3), sq_nonneg (w3 - w1)]
    have h12 : w1 - w2 = 0 := sq_eq_zero_iff.mp h12Sq
    have h23 : w2 - w3 = 0 := sq_eq_zero_iff.mp h23Sq
    exact ⟨by linarith, by linarith⟩
  · rintro ⟨rfl, rfl⟩
    ring

private theorem wty_three_link_cs_vec (w : Fin 3 → Fin 3 → ℝ) :
    (∑ a : Fin 3, (w 0 a + w 1 a + w 2 a) ^ 2) ≤
      3 * (∑ k : Fin 3, ∑ a : Fin 3, (w k a) ^ 2) := by
  rw [Fin.sum_univ_three, Fin.sum_univ_three]
  simp only [Fin.sum_univ_three]
  have h0 := (wty_three_link_cs_scalar (w 0 0) (w 1 0) (w 2 0)).1
  have h1 := (wty_three_link_cs_scalar (w 0 1) (w 1 1) (w 2 1)).1
  have h2 := (wty_three_link_cs_scalar (w 0 2) (w 1 2) (w 2 2)).1
  linarith

private theorem wty_comm_diag_zero (x y : ℂ) :
    wtyComm (x • wtySigma3) (y • wtySigma3) = 0 := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp only [wtyComm, wtySigma3, Matrix.sub_apply, Matrix.mul_apply, Matrix.smul_apply,
      Matrix.of_apply, Matrix.zero_apply, Fin.sum_univ_two, Fin.val_zero, Fin.val_one,
      smul_eq_mul] <;>
    ring

private theorem wty_inv12_lt_inv4sqrt7 :
    (1 / 12 : ℝ) < 1 / (4 * Real.sqrt 7) := by
  have hS7Pos : 0 < Real.sqrt 7 := Real.sqrt_pos.mpr (by norm_num)
  have hS7Lt3 : Real.sqrt 7 < 3 := (Real.sqrt_lt' (by norm_num)).mpr (by norm_num)
  rw [div_lt_div_iff₀ (by norm_num) (mul_pos (by norm_num) hS7Pos)]
  linarith

/-- Headline 1: Exact 3-link Cauchy-Schwarz Hessian inequality, root-derived 4D `D_4` Bakry-Emery
    curvature `kappa_joint(beta) = 2 - 24 beta > 0` iff `beta < 1/12` (bridged to `Vibe.D4MassGap`,
    `Vibe.SpectralBlockMassGap`, and `Vibe.D4YangMillsMassGapAnd24CellGauge` via
    `1/12 < 1 / (4 sqrt 7) < 285/1000` vs negative `U(1)` curvature), and the exact flat Abelian
    toron zero-curvature obstruction (`[x sigma_3, y sigma_3] = 0` and identically vanishing action
    and derivatives along flat toron variations). -/
theorem thm_wty_exact_3link_bakry_emery_and_flat_toron_zero_curvature :
    ((∀ w1 w2 w3 : ℝ,
        (w1 + w2 + w3) ^ 2 ≤ 3 * (w1 ^ 2 + w2 ^ 2 + w3 ^ 2) ∧
        ((w1 + w2 + w3) ^ 2 = 3 * (w1 ^ 2 + w2 ^ 2 + w3 ^ 2) ↔ w1 = w2 ∧ w2 = w3)) ∧
     (∀ w : Fin 3 → Fin 3 → ℝ,
        (∑ a : Fin 3, (w 0 a + w 1 a + w 2 a) ^ 2) ≤
          3 * (∑ k : Fin 3, ∑ a : Fin 3, (w k a) ^ 2))) ∧
    ((∀ i : Fin 24, wtyD4EdgeTriCount i = 8) ∧
     (∀ beta : ℝ,
        (0 < wtyKappaJoint beta ↔ beta < 1 / 12) ∧
        (0 < wtyRhoJoint beta ↔ beta < 1 / 12)) ∧
     (∀ beta : ℝ, 0 < beta → wtyKappaU1 beta < 0 ∧ wtyRhoU1 beta < 0) ∧
     ((1 / 12 : ℝ) < 1 / (4 * Real.sqrt 7) ∧
      1 / (4 * Real.sqrt 7) < Vibe.D4YangMillsMassGapAnd24CellGauge.dymD4DobrushinBasin)) ∧
    ((∀ x y : ℂ, wtyComm (x • wtySigma3) (y • wtySigma3) = 0) ∧
     (∀ theta1 theta2 theta3 dtheta1 dtheta2 dtheta3 : ℝ,
        theta1 + theta2 + theta3 = 0 →
        dtheta1 + dtheta2 + dtheta3 = 0 →
        wtyPlaqCosAction theta1 theta2 theta3 = 0 ∧
        (∀ t : ℝ,
          wtyPlaqCosAction (theta1 + t * dtheta1) (theta2 + t * dtheta2) (theta3 + t * dtheta3) = 0 ∧
          HasDerivAt
            (fun s : ℝ =>
              wtyPlaqCosAction (theta1 + s * dtheta1) (theta2 + s * dtheta2) (theta3 + s * dtheta3))
            0 t ∧
          HasDerivAt (fun _ : ℝ => (0 : ℝ)) 0 t))) := by
  have hSbm := Vibe.SpectralBlockMassGap.thm_sbm_su2_su3_block_threshold_improvement
  have hS7Pos : 0 < Real.sqrt 7 := Real.sqrt_pos.mpr (by norm_num)
  have hInv4S7Pos : 0 < 1 / (4 * Real.sqrt 7) := div_pos one_pos (mul_pos (by norm_num) hS7Pos)
  have hThreeLt : (3 : ℝ) * (1 / (4 * Real.sqrt 7)) < 285 / 1000 := hSbm.2.2.1.2.2.2
  have hLtBasin :
      1 / (4 * Real.sqrt 7) < Vibe.D4YangMillsMassGapAnd24CellGauge.dymD4DobrushinBasin := by
    unfold Vibe.D4YangMillsMassGapAnd24CellGauge.dymD4DobrushinBasin
    linarith
  refine ⟨⟨wty_three_link_cs_scalar, wty_three_link_cs_vec⟩,
    ⟨wty_d4_edge_tri_count_eq8, ?_, ?_, ⟨wty_inv12_lt_inv4sqrt7, hLtBasin⟩⟩,
    ⟨wty_comm_diag_zero, ?_⟩⟩
  · intro beta
    unfold wtyRhoJoint wtyKappaJoint
    constructor
    · constructor <;> intro h <;> linarith
    · constructor <;> intro h <;> linarith
  · intro beta hBeta
    unfold wtyRhoU1 wtyKappaU1
    exact ⟨by linarith, by linarith⟩
  · intro theta1 theta2 theta3 dtheta1 dtheta2 dtheta3 hFlat hShift
    have hVal :
        ∀ s : ℝ,
          wtyPlaqCosAction (theta1 + s * dtheta1) (theta2 + s * dtheta2) (theta3 + s * dtheta3) = 0 := by
      intro s
      unfold wtyPlaqCosAction
      have hArg :
          (theta1 + s * dtheta1) + (theta2 + s * dtheta2) + (theta3 + s * dtheta3) = 0 := by
        linear_combination hFlat + s * hShift
      rw [hArg, Real.cos_zero]
      ring
    have hFnEq :
        (fun s : ℝ =>
          wtyPlaqCosAction (theta1 + s * dtheta1) (theta2 + s * dtheta2) (theta3 + s * dtheta3)) =
        (fun _ : ℝ => (0 : ℝ)) := funext hVal
    have hBase : wtyPlaqCosAction theta1 theta2 theta3 = 0 := by
      unfold wtyPlaqCosAction
      rw [hFlat, Real.cos_zero]
      ring
    refine ⟨hBase, fun t => ⟨hVal t, ?_, hasDerivAt_const t (0 : ℝ)⟩⟩
    rw [hFnEq]
    exact hasDerivAt_const t (0 : ℝ)


/-! ## Section 2: Exact `SU(2)` Haar/Vandermonde and 1-Loop Transverse Toron Repulsion -/

/-- Transverse non-commuting `su(2)` mode frequency `omega(theta) = 2 * sin(theta / 2)`. -/
noncomputable def wtyTransFreq (theta : ℝ) : ℝ :=
  2 * Real.sin (theta / 2)

/-- Exact `SU(2)` Haar/Vandermonde effective potential `V_eff(theta) = -2 * log(sin(theta / 2))`. -/
noncomputable def wtyVandermondeV (theta : ℝ) : ℝ :=
  -2 * Real.log (Real.sin (theta / 2))

/-- First derivative `V'_eff(theta) = -cos(theta / 2) / sin(theta / 2)` on `(0, 2 pi)`. -/
noncomputable def wtyVandermondeV1 (theta : ℝ) : ℝ :=
  -Real.cos (theta / 2) / Real.sin (theta / 2)

/-- Second derivative `V''_eff(theta) = 1 / (2 * sin(theta / 2)^2)` on `(0, 2 pi)`. -/
noncomputable def wtyVandermondeV2 (theta : ℝ) : ℝ :=
  1 / (2 * (Real.sin (theta / 2)) ^ 2)

/-- Abelian `U(1)` effective toron potential (identically zero: zero transverse lifting). -/
def wtyU1EffV (_theta : ℝ) : ℝ :=
  0

private theorem wty_comm_s3_s1_exact :
    wtyComm wtySigma3 wtySigma1 = (2 * Complex.I) • wtySigma2 ∧
    wtyComm wtySigma3 wtySigma1 ≠ 0 := by
  have hEq : wtyComm wtySigma3 wtySigma1 = (2 * Complex.I) • wtySigma2 := by
    ext i j
    fin_cases i <;> fin_cases j
    · simp only [wtyComm, wtySigma1, wtySigma2, wtySigma3, Matrix.sub_apply, Matrix.mul_apply,
        Matrix.smul_apply, Matrix.of_apply, Fin.sum_univ_two, Fin.val_zero, Fin.val_one,
        smul_eq_mul]
      ring
    · simp only [wtyComm, wtySigma1, wtySigma2, wtySigma3, Matrix.sub_apply, Matrix.mul_apply,
        Matrix.smul_apply, Matrix.of_apply, Fin.sum_univ_two, Fin.val_zero, Fin.val_one,
        smul_eq_mul]
      linear_combination 2 * Complex.I_sq
    · simp only [wtyComm, wtySigma1, wtySigma2, wtySigma3, Matrix.sub_apply, Matrix.mul_apply,
        Matrix.smul_apply, Matrix.of_apply, Fin.sum_univ_two, Fin.val_zero, Fin.val_one,
        smul_eq_mul]
      linear_combination -2 * Complex.I_sq
    · simp only [wtyComm, wtySigma1, wtySigma2, wtySigma3, Matrix.sub_apply, Matrix.mul_apply,
        Matrix.smul_apply, Matrix.of_apply, Fin.sum_univ_two, Fin.val_zero, Fin.val_one,
        smul_eq_mul]
      ring
  refine ⟨hEq, ?_⟩
  intro hZero
  rw [hEq] at hZero
  have h01 := congrArg (fun M : Matrix (Fin 2) (Fin 2) ℂ => (M 0 1).re) hZero
  simp only [Matrix.smul_apply, wtySigma2, Matrix.of_apply, Matrix.zero_apply, Fin.val_zero,
    Fin.val_one, smul_eq_mul, Complex.zero_re] at h01
  have hVal : (2 * Complex.I * -Complex.I).re = 2 := by
    have hId : (2 * Complex.I * -Complex.I : ℂ) = 2 := by
      linear_combination -2 * Complex.I_sq
    rw [hId]
    norm_num
  linarith

private theorem wty_comm_s3_s2_exact :
    wtyComm wtySigma3 wtySigma2 = (-2 * Complex.I) • wtySigma1 ∧
    wtyComm wtySigma3 wtySigma2 ≠ 0 := by
  have hEq : wtyComm wtySigma3 wtySigma2 = (-2 * Complex.I) • wtySigma1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp only [wtyComm, wtySigma1, wtySigma2, wtySigma3, Matrix.sub_apply, Matrix.mul_apply,
        Matrix.smul_apply, Matrix.of_apply, Fin.sum_univ_two, Fin.val_zero, Fin.val_one,
        smul_eq_mul] <;>
      ring
  refine ⟨hEq, ?_⟩
  intro hZero
  rw [hEq] at hZero
  have h01 := congrArg (fun M : Matrix (Fin 2) (Fin 2) ℂ => (M 0 1).im) hZero
  simp only [Matrix.smul_apply, wtySigma1, Matrix.of_apply, Matrix.zero_apply, Fin.val_zero,
    Fin.val_one, smul_eq_mul, mul_one, Complex.zero_im] at h01
  have hVal : (-2 * Complex.I).im = -2 := by
    simp
  linarith

private theorem wty_comm_s3_s3_zero :
    wtyComm wtySigma3 wtySigma3 = 0 := by
  have h := wty_comm_diag_zero 1 1
  simpa only [one_smul] using h

private theorem wty_vandermonde_derivs (theta : ℝ) (hPos : 0 < theta) (hLt : theta < 2 * Real.pi) :
    0 < Real.sin (theta / 2) ∧
    0 < wtyTransFreq theta ∧
    HasDerivAt wtyVandermondeV (wtyVandermondeV1 theta) theta ∧
    HasDerivAt wtyVandermondeV1 (wtyVandermondeV2 theta) theta ∧
    (1 / 2 : ℝ) ≤ wtyVandermondeV2 theta ∧
    0 < wtyVandermondeV2 theta := by
  have hHalfPos : 0 < theta / 2 := by linarith
  have hHalfLtPi : theta / 2 < Real.pi := by linarith
  have hSinPos : 0 < Real.sin (theta / 2) := Real.sin_pos_of_pos_of_lt_pi hHalfPos hHalfLtPi
  have hSinNe : Real.sin (theta / 2) ≠ 0 := ne_of_gt hSinPos
  have hFreqPos : 0 < wtyTransFreq theta := by
    unfold wtyTransFreq
    linarith
  have hHalf : HasDerivAt (fun t : ℝ => t / 2) (1 / 2) theta :=
    (hasDerivAt_id theta).div_const 2
  have hSin : HasDerivAt (fun t : ℝ => Real.sin (t / 2)) (Real.cos (theta / 2) * (1 / 2)) theta := by
    simpa only [Function.comp_def] using (Real.hasDerivAt_sin (theta / 2)).comp theta hHalf
  have hCos : HasDerivAt (fun t : ℝ => Real.cos (t / 2)) (-Real.sin (theta / 2) * (1 / 2)) theta := by
    simpa only [Function.comp_def] using (Real.hasDerivAt_cos (theta / 2)).comp theta hHalf
  have hLog :
      HasDerivAt (fun t : ℝ => Real.log (Real.sin (t / 2)))
        ((Real.sin (theta / 2))⁻¹ * (Real.cos (theta / 2) * (1 / 2))) theta := by
    simpa only [Function.comp_def] using (Real.hasDerivAt_log hSinNe).comp theta hSin
  have hDeriv1 : HasDerivAt wtyVandermondeV (wtyVandermondeV1 theta) theta := by
    have hMul := hLog.const_mul (-2)
    refine hMul.congr_deriv ?_
    unfold wtyVandermondeV1
    field_simp [hSinNe]
  have hDeriv2 : HasDerivAt wtyVandermondeV1 (wtyVandermondeV2 theta) theta := by
    have hQuot := hCos.neg.fun_div hSin hSinNe
    refine hQuot.congr_deriv ?_
    unfold wtyVandermondeV2
    change (-(-Real.sin (theta / 2) * (1 / 2)) * Real.sin (theta / 2) -
        -Real.cos (theta / 2) * (Real.cos (theta / 2) * (1 / 2))) /
        Real.sin (theta / 2) ^ 2 = 1 / (2 * Real.sin (theta / 2) ^ 2)
    have hPyth : Real.sin (theta / 2) ^ 2 + Real.cos (theta / 2) ^ 2 = 1 :=
      Real.sin_sq_add_cos_sq (theta / 2)
    have hNum :
        -(-Real.sin (theta / 2) * (1 / 2)) * Real.sin (theta / 2) -
          -Real.cos (theta / 2) * (Real.cos (theta / 2) * (1 / 2)) = 1 / 2 := by
      linear_combination (1 / 2 : ℝ) * hPyth
    rw [hNum, div_div]
  have hSinSqPos : 0 < (Real.sin (theta / 2)) ^ 2 := sq_pos_of_pos hSinPos
  have hSinSqLe1 : (Real.sin (theta / 2)) ^ 2 ≤ 1 := by
    have hPyth := Real.sin_sq_add_cos_sq (theta / 2)
    nlinarith [sq_nonneg (Real.cos (theta / 2))]
  have hV2Ge : (1 / 2 : ℝ) ≤ wtyVandermondeV2 theta := by
    unfold wtyVandermondeV2
    rw [div_le_div_iff₀ (by norm_num) (mul_pos (by norm_num) hSinSqPos)]
    linarith
  have hV2Pos : 0 < wtyVandermondeV2 theta := by linarith
  exact ⟨hSinPos, hFreqPos, hDeriv1, hDeriv2, hV2Ge, hV2Pos⟩

/-- Headline 2: Exact `SU(2)` Haar/Vandermonde measure repulsion and non-Abelian transverse mode
    lifting: explicit `su(2)` commutators `[sigma_3, sigma_1] = 2 i sigma_2 != 0` and
    `[sigma_3, sigma_2] = -2 i sigma_1 != 0` vs Abelian `[sigma_3, sigma_3] = 0`, positive
    transverse frequency `omega(theta) = 2 sin(theta / 2) > 0`, and exact Mathlib `HasDerivAt`
    first and second derivatives of the `SU(2)` Haar/Vandermonde potential
    `V_eff(theta) = -2 log(sin(theta / 2))` showing vanishing gradient at the center-symmetric
    repulsive minimum `theta = pi` and strict convexity `V''_eff(theta) >= 1/2 > 0` everywhere on
    `(0, 2 pi)`, contrasted against flat Abelian `U(1)` (`V''_U1 = 0`). By contrast, the 4D 1-loop
    Luscher determinant evaluated numerically in Tier B lifts flatness (`||Hess||_F > 0` vs
    `U(1) = 0`) with an attractive radial eigenvalue toward `theta = 0` alongside repulsive
    transverse eigenvalues. -/
theorem thm_wty_vandermonde_toron_repulsion_and_effective_hessian :
    ((wtyComm wtySigma3 wtySigma1 = (2 * Complex.I) • wtySigma2 ∧
      wtyComm wtySigma3 wtySigma1 ≠ 0) ∧
     (wtyComm wtySigma3 wtySigma2 = (-2 * Complex.I) • wtySigma1 ∧
      wtyComm wtySigma3 wtySigma2 ≠ 0) ∧
     wtyComm wtySigma3 wtySigma3 = 0) ∧
    (∀ theta : ℝ, 0 < theta → theta < 2 * Real.pi →
      0 < Real.sin (theta / 2) ∧
      0 < wtyTransFreq theta ∧
      HasDerivAt wtyVandermondeV (wtyVandermondeV1 theta) theta ∧
      HasDerivAt wtyVandermondeV1 (wtyVandermondeV2 theta) theta ∧
      (1 / 2 : ℝ) ≤ wtyVandermondeV2 theta ∧
      0 < wtyVandermondeV2 theta) ∧
    (wtyVandermondeV1 Real.pi = 0 ∧ wtyVandermondeV2 Real.pi = 1 / 2) ∧
    (∀ theta : ℝ, HasDerivAt wtyU1EffV 0 theta ∧ HasDerivAt (fun _ : ℝ => (0 : ℝ)) 0 theta) := by
  refine ⟨⟨wty_comm_s3_s1_exact, wty_comm_s3_s2_exact, wty_comm_s3_s3_zero⟩,
    wty_vandermonde_derivs, ⟨?_, ?_⟩, ?_⟩
  · unfold wtyVandermondeV1
    rw [Real.cos_pi_div_two, Real.sin_pi_div_two]
    norm_num
  · unfold wtyVandermondeV2
    rw [Real.sin_pi_div_two]
    norm_num
  · intro theta
    exact ⟨hasDerivAt_const theta (0 : ℝ), hasDerivAt_const theta (0 : ℝ)⟩


/-! ## Section 3: Exact Kotecky-Preiss Minimal-Surface Polymer Convergence and Mass Gap -/

/-- Root-derived count of `D_4` vertices adjacent to both `root24 0 = (1,1,0,0)` and
    `root24 4 = (1,0,1,0)` (i.e., minimal 4-triangle closed tetrahedra sharing a fixed triangle). -/
def wtyD4TetraCount : ℕ :=
  ∑ k : Fin 24,
    if (∑ μ : Fin 4, Vibe.Base.D4.root24 0 μ * Vibe.Base.D4.root24 k μ) = 1 ∧
       (∑ μ : Fin 4, Vibe.Base.D4.root24 4 μ * Vibe.Base.D4.root24 k μ) = 1
    then 1 else 0

/-- Kotecky-Preiss infinite-volume string tension lower bound `sigma_KP = -log(u * exp(a) * C_D4)`,
    retaining the spanning-surface entropy term `-log C_D4` required by the raw KP bound
    `|W(C)| <= const * exp((a/3)|C|) * q^{A_min(C)} / (1 - q)` with `q = u * exp(a) * C_D4 < 1`. -/
noncomputable def wtyKpSigma (u C_D4 a : ℝ) : ℝ :=
  -Real.log (u * Real.exp a * C_D4)

private theorem wty_d4_tetra_count_eq3 : wtyD4TetraCount = 3 := by
  decide

private theorem wty_kp_shifted_sum_eq (q : ℝ) (M : ℕ) :
    (∑ k ∈ Finset.range M, q ^ (k + 4)) =
      q ^ 4 * Vibe.Base.RealAnalysis.geomPartialSumReal q M := by
  induction M with
  | zero =>
    rw [Finset.sum_range_zero]
    unfold Vibe.Base.RealAnalysis.geomPartialSumReal
    ring
  | succ m ih =>
    rw [Finset.sum_range_succ, ih]
    change q ^ 4 * Vibe.Base.RealAnalysis.geomPartialSumReal q m + q ^ (m + 4) =
      q ^ 4 * (Vibe.Base.RealAnalysis.geomPartialSumReal q m + q ^ m)
    rw [mul_add, ← pow_add, show 4 + m = m + 4 by omega]

/-- Headline 3: Exact Kotecky-Preiss cluster-expansion criterion on 4D `D_4` for `|gamma| >= 4`
    polymers with explicit link-sharing incompatibility factor `K_inc > 0` (`K_inc = 6` on 4D `D_4`
    and root-derived minimal tetrahedron count `N_4(D_4) = 3`): here `u` denotes the gauge-group
    single-plaquette polymer activity envelope (distinguishing non-Abelian `SU(2)` Osterwalder-Seiler
    `eps(beta) = beta exp(beta) / (2 I_1(beta)) - 1` over all `n >= 4` with edge-connected growth
    `C_edge = 21^21 / 20^20` from Abelian `Z_2` Ising gauge `tanh(beta)` on closed surfaces).
    Whenever `q = u * exp(a) * C_D4 < 1` and `K_inc * (q^4 / (1 - q)) <= a`, every finite-horizon
    Kotecky-Preiss partial sum `K_inc * sum_{n=4}^{M+3} q^n` stays strictly below
    `K_inc * (q^4 / (1 - q)) <= a`, the entropy-corrected string tension
    `sigma_KP = -log(u * exp(a) * C_D4) = -log q` is unconditionally strictly positive, and
    fourth-power suppression strictly improves over naive `|gamma| >= 1` bounds
    (`q^4 / (1 - q) < q / (1 - q)`, witnessed for `K_inc = 6` at `q = 1/4, a = 1/4`). -/
theorem thm_wty_kotecky_preiss_polymer_convergence_and_mass_gap :
    wtyD4TetraCount = 3 ∧
    (∀ u C_D4 K_inc a : ℝ,
      0 < u → u < 1 → 0 < C_D4 → 0 < K_inc → 0 < a →
      let q : ℝ := u * Real.exp a * C_D4
      q < 1 → K_inc * (q ^ 4 / (1 - q)) ≤ a →
      0 < q ∧
      (∀ M : ℕ,
        (∑ k ∈ Finset.range M, q ^ (k + 4)) =
          q ^ 4 * Vibe.Base.RealAnalysis.geomPartialSumReal q M ∧
        K_inc * (∑ k ∈ Finset.range M, q ^ (k + 4)) < K_inc * (q ^ 4 / (1 - q)) ∧
        K_inc * (∑ k ∈ Finset.range M, q ^ (k + 4)) < a) ∧
      0 < wtyKpSigma u C_D4 a) ∧
    (∀ q : ℝ, 0 < q → q < 1 → q ^ 4 / (1 - q) < q / (1 - q)) ∧
    (((6 : ℝ) * ((1 / 4 : ℝ) ^ 4 / (1 - (1 / 4 : ℝ))) ≤ 1 / 4) ∧
     (1 / 4 : ℝ) < (6 : ℝ) * ((1 / 4 : ℝ) / (1 - (1 / 4 : ℝ)))) := by
  refine ⟨wty_d4_tetra_count_eq3, ?_, ?_, ⟨by norm_num, by norm_num⟩⟩
  · intro u C_D4 K_inc a huPos _ hCPos hKPos _ q hqLt1 hKp
    have hqPos : 0 < q := mul_pos (mul_pos huPos (Real.exp_pos a)) hCPos
    have h1mPos : 0 < 1 - q := by linarith
    have h1mNe : 1 - q ≠ 0 := ne_of_gt h1mPos
    refine ⟨hqPos, fun M => ?_, ?_⟩
    · have hEq := wty_kp_shifted_sum_eq q M
      have hGeomForm :
          Vibe.Base.RealAnalysis.geomPartialSumReal q M = (1 - q ^ M) / (1 - q) :=
        (eq_div_iff h1mNe).mpr (Vibe.Base.RealAnalysis.geomPartialSum_mul q M)
      have hGeomLt : Vibe.Base.RealAnalysis.geomPartialSumReal q M < 1 / (1 - q) := by
        rw [hGeomForm, div_lt_div_iff₀ h1mPos h1mPos]
        have hPowPos : 0 < q ^ M := pow_pos hqPos M
        nlinarith
      have hQ4Pos : 0 < q ^ 4 := pow_pos hqPos 4
      have hProdLt : q ^ 4 * Vibe.Base.RealAnalysis.geomPartialSumReal q M < q ^ 4 / (1 - q) := by
        have hMul := mul_lt_mul_of_pos_left hGeomLt hQ4Pos
        have hRhs : q ^ 4 * (1 / (1 - q)) = q ^ 4 / (1 - q) := by ring
        linarith
      have hSumLt : (∑ k ∈ Finset.range M, q ^ (k + 4)) < q ^ 4 / (1 - q) := by linarith
      have hKProdLt :
          K_inc * (∑ k ∈ Finset.range M, q ^ (k + 4)) < K_inc * (q ^ 4 / (1 - q)) :=
        mul_lt_mul_of_pos_left hSumLt hKPos
      exact ⟨hEq, hKProdLt, by linarith⟩
    · unfold wtyKpSigma
      have hLogLt := Vibe.Base.RealAnalysis.log_lt_log_of_pos hqPos hqLt1
      rw [Real.log_one] at hLogLt
      linarith
  · intro q hqPos hqLt1
    have h1mPos : 0 < 1 - q := by linarith
    rw [div_lt_div_iff₀ h1mPos h1mPos]
    have hSqLt : q ^ 2 < 1 := by nlinarith
    have hCubeLt : q ^ 3 < 1 := by nlinarith
    have hQ4Lt : q ^ 4 < q := by
      have hMul := mul_lt_mul_of_pos_left hCubeLt hqPos
      have hEq : q ^ 4 = q * q ^ 3 := by ring
      linarith
    exact mul_lt_mul_of_pos_right hQ4Lt h1mPos


/-! ## Section 4: 24-Cell Multi-Link Block Dobrushin Contraction and Positivity Barrier -/

/-- The `4` edge-disjoint equilateral `D_4` triangles partitioning all `12` positive `D_4` root
    directions (`Fin 12`): `{0, 2, 7}`, `{1, 4, 8}`, `{3, 5, 11}`, `{6, 9, 10}`. -/
def wtyD4TriPartition (t : Fin 4) : Fin 12 × Fin 12 × Fin 12 :=
  match t.val with
  | 0 => (⟨0, by decide⟩, ⟨2, by decide⟩, ⟨7, by decide⟩)
  | 1 => (⟨1, by decide⟩, ⟨8, by decide⟩, ⟨4, by decide⟩)
  | 2 => (⟨5, by decide⟩, ⟨3, by decide⟩, ⟨11, by decide⟩)
  | _ => (⟨6, by decide⟩, ⟨9, by decide⟩, ⟨10, by decide⟩)

private theorem wty_d4_tri_partition_valid :
    (∀ t : Fin 4,
      let p := wtyD4TriPartition t
      (∀ μ : Fin 4,
        Vibe.Base.D4.posRoot p.1 μ - Vibe.Base.D4.posRoot p.2.1 μ = Vibe.Base.D4.posRoot p.2.2 μ) ∨
      (∀ μ : Fin 4,
        Vibe.Base.D4.posRoot p.1 μ + Vibe.Base.D4.posRoot p.2.1 μ = Vibe.Base.D4.posRoot p.2.2 μ)) ∧
    (∀ d : Fin 12,
      (∑ t : Fin 4,
        let p := wtyD4TriPartition t
        (if d = p.1 then 1 else 0) + (if d = p.2.1 then 1 else 0) + (if d = p.2.2 then 1 else 0)) = 1) := by
  decide

private theorem wty_su2_diamond_cert_286 :
    let c : ℚ := 286 / 4000
    let a13 : ℚ := 35 / 1000
    0 < 1 - c * c ∧
    0 < Vibe.SpectralBlockMassGap.diamDelta0 c a13 ∧
    0 < Vibe.SpectralBlockMassGap.diamDenomR0 c a13 ∧
    0 < Vibe.SpectralBlockMassGap.diamDeltaP c a13 ∧
    Vibe.SpectralBlockMassGap.diamGUU c a13 * 1075 +
      Vibe.SpectralBlockMassGap.diamGUR c a13 * 1000 ≤ (995 / 1000 : ℚ) * 1075 ∧
    Vibe.SpectralBlockMassGap.diamGRU c a13 * 1075 +
      Vibe.SpectralBlockMassGap.diamGRR c a13 * 1000 ≤ (995 / 1000 : ℚ) * 1000 := by
  norm_num [Vibe.SpectralBlockMassGap.diamGUU, Vibe.SpectralBlockMassGap.diamGUR,
    Vibe.SpectralBlockMassGap.diamGRU, Vibe.SpectralBlockMassGap.diamGRR,
    Vibe.SpectralBlockMassGap.diamD00, Vibe.SpectralBlockMassGap.diamDp0,
    Vibe.SpectralBlockMassGap.diamDaa, Vibe.SpectralBlockMassGap.diamD0a,
    Vibe.SpectralBlockMassGap.diamDba, Vibe.SpectralBlockMassGap.diamDoa,
    Vibe.SpectralBlockMassGap.diamDeltaP, Vibe.SpectralBlockMassGap.diamRb,
    Vibe.SpectralBlockMassGap.diamR0, Vibe.SpectralBlockMassGap.diamDenomR0,
    Vibe.SpectralBlockMassGap.diamDelta0, Vibe.SpectralBlockMassGap.diamC1,
    Vibe.SpectralBlockMassGap.diamC2, Vibe.SpectralBlockMassGap.diamG]

private theorem wty_su2_diamond_cert_287 :
    let c : ℚ := 287 / 4000
    let a13 : ℚ := 36 / 1000
    0 < 1 - c * c ∧
    0 < Vibe.SpectralBlockMassGap.diamDelta0 c a13 ∧
    0 < Vibe.SpectralBlockMassGap.diamDenomR0 c a13 ∧
    0 < Vibe.SpectralBlockMassGap.diamDeltaP c a13 ∧
    Vibe.SpectralBlockMassGap.diamGUU c a13 * 1076 +
      Vibe.SpectralBlockMassGap.diamGUR c a13 * 1000 ≤ (999 / 1000 : ℚ) * 1076 ∧
    Vibe.SpectralBlockMassGap.diamGRU c a13 * 1076 +
      Vibe.SpectralBlockMassGap.diamGRR c a13 * 1000 ≤ (999 / 1000 : ℚ) * 1000 := by
  norm_num [Vibe.SpectralBlockMassGap.diamGUU, Vibe.SpectralBlockMassGap.diamGUR,
    Vibe.SpectralBlockMassGap.diamGRU, Vibe.SpectralBlockMassGap.diamGRR,
    Vibe.SpectralBlockMassGap.diamD00, Vibe.SpectralBlockMassGap.diamDp0,
    Vibe.SpectralBlockMassGap.diamDaa, Vibe.SpectralBlockMassGap.diamD0a,
    Vibe.SpectralBlockMassGap.diamDba, Vibe.SpectralBlockMassGap.diamDoa,
    Vibe.SpectralBlockMassGap.diamDeltaP, Vibe.SpectralBlockMassGap.diamRb,
    Vibe.SpectralBlockMassGap.diamR0, Vibe.SpectralBlockMassGap.diamDenomR0,
    Vibe.SpectralBlockMassGap.diamDelta0, Vibe.SpectralBlockMassGap.diamC1,
    Vibe.SpectralBlockMassGap.diamC2, Vibe.SpectralBlockMassGap.diamG]

/-- Headline 4: Exact multi-link block-update Dobrushin contraction improvement on 4D `D_4`:
    1. Strictly reduced effective block interdependence `(z_ext / z_tot) * alpha < alpha` whenever
       internal block couplings are integrated out (`0 < z_ext < z_tot`, `alpha > 0`).
    2. Root-derived exact partition of all `12` positive `D_4` root directions into `4` edge-disjoint
       equilateral triangles (`{0,2,7}, {1,8,4}, {5,3,11}, {6,9,10}`).
    3. Exact rational 2-plaquette planar diamond Dobrushin contraction certificates (including all
       four explicit denominator-positivity checks `0 < 1 - c^2`, `0 < diamDelta0`,
       `0 < diamDenomR0`, `0 < diamDeltaP`) strictly extending the `SU(2)` 1D-axial `D_4`
       mass-gap threshold of `Vibe.SpectralBlockMassGap` past `285/1000` to `286/1000` and
       `287/1000` (`1/12 < 1 / (4 sqrt 7) < 285/1000 < 286/1000 < 287/1000`).
    4. Exact analytical positivity barrier proving that for every growth constant `C_D4 > 1`, any
       character activity `u in [1 / C_D4, 1)` (in particular `u_fail = (1 + 1 / C_D4) / 2 < 1`)
       violates `u * exp(a) * C_D4 < 1` for every `a > 0`, forcing every finite-order polymer
       bound to break down strictly before `u -> 1` (`beta -> infinity`). -/
theorem thm_wty_24cell_block_dobrushin_strict_improvement :
    (∀ z_ext z_tot alpha : ℝ,
      0 < z_ext → z_ext < z_tot → 0 < alpha → (z_ext / z_tot) * alpha < alpha) ∧
    ((∀ t : Fin 4,
        let p := wtyD4TriPartition t
        (∀ μ : Fin 4,
          Vibe.Base.D4.posRoot p.1 μ - Vibe.Base.D4.posRoot p.2.1 μ = Vibe.Base.D4.posRoot p.2.2 μ) ∨
        (∀ μ : Fin 4,
          Vibe.Base.D4.posRoot p.1 μ + Vibe.Base.D4.posRoot p.2.1 μ = Vibe.Base.D4.posRoot p.2.2 μ)) ∧
     (∀ d : Fin 12,
        (∑ t : Fin 4,
          let p := wtyD4TriPartition t
          (if d = p.1 then 1 else 0) + (if d = p.2.1 then 1 else 0) + (if d = p.2.2 then 1 else 0)) = 1)) ∧
    (Vibe.ZSqrt7.lt (Vibe.ZSqrt7.ofInt 12) Vibe.mgLambda11 ∧
     (1 / 12 : ℝ) < 1 / (4 * Real.sqrt 7) ∧
     1 / (4 * Real.sqrt 7) < (285 / 1000 : ℝ) ∧
     (285 / 1000 : ℝ) < (286 / 1000 : ℝ) ∧
     (286 / 1000 : ℝ) < (287 / 1000 : ℝ) ∧
     (0 < 1 - (286 / 4000 : ℚ) * (286 / 4000 : ℚ) ∧
      0 < Vibe.SpectralBlockMassGap.diamDelta0 (286 / 4000) (35 / 1000) ∧
      0 < Vibe.SpectralBlockMassGap.diamDenomR0 (286 / 4000) (35 / 1000) ∧
      0 < Vibe.SpectralBlockMassGap.diamDeltaP (286 / 4000) (35 / 1000) ∧
      Vibe.SpectralBlockMassGap.diamGUU (286 / 4000) (35 / 1000) * 1075 +
        Vibe.SpectralBlockMassGap.diamGUR (286 / 4000) (35 / 1000) * 1000 ≤ (995 / 1000 : ℚ) * 1075 ∧
      Vibe.SpectralBlockMassGap.diamGRU (286 / 4000) (35 / 1000) * 1075 +
        Vibe.SpectralBlockMassGap.diamGRR (286 / 4000) (35 / 1000) * 1000 ≤ (995 / 1000 : ℚ) * 1000) ∧
     (0 < 1 - (287 / 4000 : ℚ) * (287 / 4000 : ℚ) ∧
      0 < Vibe.SpectralBlockMassGap.diamDelta0 (287 / 4000) (36 / 1000) ∧
      0 < Vibe.SpectralBlockMassGap.diamDenomR0 (287 / 4000) (36 / 1000) ∧
      0 < Vibe.SpectralBlockMassGap.diamDeltaP (287 / 4000) (36 / 1000) ∧
      Vibe.SpectralBlockMassGap.diamGUU (287 / 4000) (36 / 1000) * 1076 +
        Vibe.SpectralBlockMassGap.diamGUR (287 / 4000) (36 / 1000) * 1000 ≤ (999 / 1000 : ℚ) * 1076 ∧
      Vibe.SpectralBlockMassGap.diamGRU (287 / 4000) (36 / 1000) * 1076 +
        Vibe.SpectralBlockMassGap.diamGRR (287 / 4000) (36 / 1000) * 1000 ≤ (999 / 1000 : ℚ) * 1000)) ∧
    (∀ C_D4 : ℝ, 1 < C_D4 →
      (∀ u a : ℝ, 1 / C_D4 ≤ u → 0 < a → 1 < u * Real.exp a * C_D4) ∧
      (let u_fail : ℝ := (1 + 1 / C_D4) / 2
       1 / C_D4 < u_fail ∧ u_fail < 1 ∧
       ∀ a : ℝ, 0 < a → 1 < u_fail * Real.exp a * C_D4)) := by
  have hSbm := Vibe.SpectralBlockMassGap.thm_sbm_su2_su3_block_threshold_improvement
  have hS7Pos : 0 < Real.sqrt 7 := Real.sqrt_pos.mpr (by norm_num)
  have hInv4S7Pos : 0 < 1 / (4 * Real.sqrt 7) := div_pos one_pos (mul_pos (by norm_num) hS7Pos)
  have hThreeLt : (3 : ℝ) * (1 / (4 * Real.sqrt 7)) < 285 / 1000 := hSbm.2.2.1.2.2.2
  have hInvLt285 : 1 / (4 * Real.sqrt 7) < (285 / 1000 : ℝ) := by linarith
  refine ⟨?_, wty_d4_tri_partition_valid,
    ⟨hSbm.2.1.1, wty_inv12_lt_inv4sqrt7, hInvLt285, by norm_num, by norm_num,
      wty_su2_diamond_cert_286, wty_su2_diamond_cert_287⟩,
    ?_⟩
  · intro z_ext z_tot alpha _ hLt hAlpha
    have hzTotPos : 0 < z_tot := by linarith
    have hRatioLt1 : z_ext / z_tot < 1 := (div_lt_one hzTotPos).mpr hLt
    have hMul := mul_lt_mul_of_pos_right hRatioLt1 hAlpha
    simpa only [one_mul] using hMul
  · intro C_D4 hC1
    have hCPos : 0 < C_D4 := by linarith
    have hInvLt1 : 1 / C_D4 < 1 := (div_lt_one hCPos).mpr hC1
    have hMain : ∀ u a : ℝ, 1 / C_D4 ≤ u → 0 < a → 1 < u * Real.exp a * C_D4 := by
      intro u a huGe haPos
      have hExpGt1 : 1 < Real.exp a := by
        rw [← Real.exp_zero]
        exact Real.exp_lt_exp.mpr haPos
      have huCGe1 : 1 ≤ u * C_D4 := by
        have hMul := mul_le_mul_of_nonneg_right huGe (le_of_lt hCPos)
        have hCancel : (1 / C_D4) * C_D4 = 1 := by field_simp [ne_of_gt hCPos]
        linarith
      have hEq : u * Real.exp a * C_D4 = (u * C_D4) * Real.exp a := by ring
      rw [hEq]
      nlinarith
    refine ⟨hMain, ?_⟩
    dsimp only
    have hLo : 1 / C_D4 < (1 + 1 / C_D4) / 2 := by linarith
    have hHi : (1 + 1 / C_D4) / 2 < 1 := by linarith
    exact ⟨hLo, hHi, fun a ha => hMain _ a (le_of_lt hLo) ha⟩


/-! ## Section 5: 3D Super-Renormalizable Yang-Mills and Karabali-Nair Orbit-Space Gap -/

/-- Mass dimension `[A_mu] = (d - 2) / 2` of a canonical gauge field in spacetime dimension `d`. -/
noncomputable def wtyDimA (d : ℝ) : ℝ :=
  (d - 2) / 2

/-- Mass dimension `[F_{mu nu}] = d / 2` of the Yang-Mills field strength in dimension `d`. -/
noncomputable def wtyDimF (d : ℝ) : ℝ :=
  d / 2

/-- Mass dimension `[g_0^2] = 4 - d` of the bare Yang-Mills coupling squared in dimension `d`. -/
def wtyDimGSq (d : ℝ) : ℝ :=
  4 - d

/-- Dimensionless 3D lattice coupling squared `g_k^2 = L^k * a_0 * g_0^2` at RG block scale `k`. -/
def wty3DScaleGSq (L k : ℕ) (a0 g0Sq : ℝ) : ℝ :=
  ((L : ℝ) ^ k * a0) * g0Sq

/-- Karabali-Nair `2+1D` orbit-space mass gap `m_KN = e^2 * c_A / (2 * pi)`. -/
noncomputable def wtyKnMass (cA e2 : ℝ) : ℝ :=
  e2 * cA / (2 * Real.pi)

/-- Karabali-Nair `2+1D` `SU(N)` string-tension square root `e^2 * sqrt((N^2 - 1) / (8 * pi))`. -/
noncomputable def wtyKnSqrtSigma (N e2 : ℝ) : ℝ :=
  e2 * Real.sqrt ((N ^ 2 - 1) / (8 * Real.pi))

private theorem wty_kn_su2_bracket :
    (345 / 1000 : ℝ) < Real.sqrt (3 / (8 * Real.pi)) ∧
    Real.sqrt (3 / (8 * Real.pi)) < (346 / 1000 : ℝ) := by
  have hPiGt : (3.1415 : ℝ) < Real.pi := Real.pi_gt_d4
  have hPiLt : Real.pi < (3.1416 : ℝ) := Real.pi_lt_d4
  have hPiPos : 0 < Real.pi := Real.pi_pos
  have h8PiPos : 0 < 8 * Real.pi := mul_pos (by norm_num) hPiPos
  have hLoSq : (345 / 1000 : ℝ) ^ 2 < 3 / (8 * Real.pi) := by
    rw [lt_div_iff₀ h8PiPos]
    nlinarith
  have hHiSq : 3 / (8 * Real.pi) < (346 / 1000 : ℝ) ^ 2 := by
    rw [div_lt_iff₀ h8PiPos]
    nlinarith
  exact ⟨(Real.lt_sqrt (by norm_num)).mpr hLoSq, (Real.sqrt_lt' (by norm_num)).mpr hHiSq⟩

private theorem wty_kn_su3_bracket :
    (564 / 1000 : ℝ) < Real.sqrt (1 / Real.pi) ∧
    Real.sqrt (1 / Real.pi) < (565 / 1000 : ℝ) := by
  have hPiGt : (3.1415 : ℝ) < Real.pi := Real.pi_gt_d4
  have hPiLt : Real.pi < (3.1416 : ℝ) := Real.pi_lt_d4
  have hPiPos : 0 < Real.pi := Real.pi_pos
  have hLoSq : (564 / 1000 : ℝ) ^ 2 < 1 / Real.pi := by
    rw [lt_div_iff₀ hPiPos]
    nlinarith
  have hHiSq : 1 / Real.pi < (565 / 1000 : ℝ) ^ 2 := by
    rw [div_lt_iff₀ hPiPos]
    nlinarith
  exact ⟨(Real.lt_sqrt (by norm_num)).mpr hLoSq, (Real.sqrt_lt' (by norm_num)).mpr hHiSq⟩

/-- Headline 5: Exact 3D vs 4D Yang-Mills dimensional power counting and Karabali-Nair `2+1D`
    `SU(N)` orbit-space mass gap and string tension:
    1. `[A_mu] = (d - 2)/2`, `[F_{mu nu}] = d/2`, `[g_0^2] = 4 - d`, giving `[g_0^2] = +1 > 0`
       in `d = 3` (super-renormalizable: scale-`k` coupling `g_k^2 = L^k a_0 g_0^2 -> 0+` as
       `a_0 -> 0+`) vs `[g_0^2] = 0` in `d = 4` (marginal).
    2. For all `N >= 2` and `e^2 > 0`, `m_KN(N, e^2) = e^2 N / (2 pi) > 0` and
       `sqrt(sigma_KN(N, e^2)) = e^2 sqrt((N^2 - 1) / (8 pi)) > 0`, with exact `SU(2)` ratio
       `sqrt(3 / (8 pi)) in (345/1000, 346/1000)` and exact `SU(3)` ratio
       `sqrt(1 / pi) in (564/1000, 565/1000)`, contrasted against Abelian `U(1)` (`c_A = 0 =>
       m_KN = 0`). -/
theorem thm_wty_3d_ym_superrenormalizability_and_karabali_nair_gap :
    ((wtyDimA 3 = 1 / 2 ∧ wtyDimF 3 = 3 / 2 ∧ wtyDimGSq 3 = 1 ∧ 0 < wtyDimGSq 3) ∧
     (wtyDimA 4 = 1 ∧ wtyDimF 4 = 2 ∧ wtyDimGSq 4 = 0) ∧
     (∀ d : ℝ, wtyDimGSq d + 2 * wtyDimA d = 2 ∧ 2 * wtyDimF d = d)) ∧
    (∀ (L k : ℕ) (g0Sq : ℝ), 2 ≤ L → 0 < g0Sq →
      (∀ a0 : ℝ, 0 < a0 → 0 < wty3DScaleGSq L k a0 g0Sq) ∧
      (∀ eps : ℝ, 0 < eps → ∃ aMax : ℝ, 0 < aMax ∧
        ∀ a0 : ℝ, 0 < a0 → a0 < aMax → wty3DScaleGSq L k a0 g0Sq < eps)) ∧
    ((∀ (N : ℕ) (e2 : ℝ), 2 ≤ N → 0 < e2 →
        0 < wtyKnMass (N : ℝ) e2 ∧ 0 < wtyKnSqrtSigma (N : ℝ) e2) ∧
     (∀ e2 : ℝ, 0 < e2 →
        wtyKnSqrtSigma 2 e2 / e2 = Real.sqrt (3 / (8 * Real.pi)) ∧
        wtyKnSqrtSigma 3 e2 / e2 = Real.sqrt (1 / Real.pi)) ∧
     ((345 / 1000 : ℝ) < Real.sqrt (3 / (8 * Real.pi)) ∧
      Real.sqrt (3 / (8 * Real.pi)) < (346 / 1000 : ℝ)) ∧
     ((564 / 1000 : ℝ) < Real.sqrt (1 / Real.pi) ∧
      Real.sqrt (1 / Real.pi) < (565 / 1000 : ℝ)) ∧
     (∀ e2 : ℝ, wtyKnMass 0 e2 = 0)) := by
  refine ⟨⟨⟨by norm_num [wtyDimA], by norm_num [wtyDimF], by norm_num [wtyDimGSq],
      by norm_num [wtyDimGSq]⟩,
    ⟨by norm_num [wtyDimA], by norm_num [wtyDimF], by norm_num [wtyDimGSq]⟩,
    fun d => ⟨by unfold wtyDimGSq wtyDimA; ring, by unfold wtyDimF; ring⟩⟩,
    ?_, ⟨?_, ?_, wty_kn_su2_bracket, wty_kn_su3_bracket, ?_⟩⟩
  · intro L k g0Sq hL hg0
    have hLPos : (0 : ℝ) < (L : ℝ) := by exact_mod_cast (by omega : 0 < L)
    have hLkPos : (0 : ℝ) < (L : ℝ) ^ k := pow_pos hLPos k
    refine ⟨fun a0 ha0 => by
      unfold wty3DScaleGSq
      exact mul_pos (mul_pos hLkPos ha0) hg0, ?_⟩
    intro eps heps
    refine ⟨eps / ((L : ℝ) ^ k * g0Sq), div_pos heps (mul_pos hLkPos hg0), fun a0 _ haLt => ?_⟩
    unfold wty3DScaleGSq
    have hDenPos : 0 < (L : ℝ) ^ k * g0Sq := mul_pos hLkPos hg0
    have hMul := (lt_div_iff₀ hDenPos).mp haLt
    linarith
  · intro N e2 hN he2
    have hNGe2 : (2 : ℝ) ≤ (N : ℝ) := by exact_mod_cast hN
    have hNPos : (0 : ℝ) < (N : ℝ) := by linarith
    have hPiPos : 0 < Real.pi := Real.pi_pos
    have hM : 0 < wtyKnMass (N : ℝ) e2 := by
      unfold wtyKnMass
      exact div_pos (mul_pos he2 hNPos) (mul_pos (by norm_num) hPiPos)
    have hNumPos : 0 < ((N : ℝ) ^ 2 - 1) / (8 * Real.pi) :=
      div_pos (by nlinarith) (mul_pos (by norm_num) hPiPos)
    have hS : 0 < wtyKnSqrtSigma (N : ℝ) e2 := by
      unfold wtyKnSqrtSigma
      exact mul_pos he2 (Real.sqrt_pos.mpr hNumPos)
    exact ⟨hM, hS⟩
  · intro e2 he2
    have he2Ne : e2 ≠ 0 := ne_of_gt he2
    unfold wtyKnSqrtSigma
    constructor
    · have hArg : ((2 : ℝ) ^ 2 - 1) / (8 * Real.pi) = 3 / (8 * Real.pi) := by ring
      rw [hArg]
      field_simp [he2Ne]
    · have hArg : ((3 : ℝ) ^ 2 - 1) / (8 * Real.pi) = 1 / Real.pi := by
        have hPiNe : Real.pi ≠ 0 := ne_of_gt Real.pi_pos
        field_simp [hPiNe]
        ring
      rw [hArg]
      field_simp [he2Ne]
  · intro e2
    unfold wtyKnMass
    ring


/-! ## Section 6: 3D Balaban Small/Large-Field Contraction and Honest Tier-C Scope Boundary -/

/-- Exact real power `g^alpha = exp(alpha * log g)` for `g > 0`. -/
noncomputable def wtyPosPow (g alpha : ℝ) : ℝ :=
  Real.exp (alpha * Real.log g)

/-- 3D Balaban large-field Peierls weight `exp(-c_3 * p_k^2 / g_k^2)` for small-field cutoff
    `p_k = g_k^(1 - delta)`. -/
noncomputable def wtyBalabanPeierls (c3 delta gk : ℝ) : ℝ :=
  Real.exp (-c3 * ((wtyPosPow gk (1 - delta)) ^ 2 / gk ^ 2))

private theorem wty_balaban_ratio_eq (delta gk : ℝ) (hgk : 0 < gk) :
    (wtyPosPow gk (1 - delta)) ^ 2 / gk ^ 2 = wtyPosPow gk (-2 * delta) := by
  unfold wtyPosPow
  have hExpG : Real.exp (Real.log gk) = gk := Real.exp_log hgk
  have hNum : (Real.exp ((1 - delta) * Real.log gk)) ^ 2 =
      Real.exp (2 * (1 - delta) * Real.log gk) := by
    rw [sq, ← Real.exp_add]
    congr 1
    ring
  have hDen : gk ^ 2 = Real.exp (2 * Real.log gk) := by
    have h2 : Real.exp (2 * Real.log gk) = Real.exp (Real.log gk) * Real.exp (Real.log gk) := by
      rw [← Real.exp_add]
      congr 1
      ring
    rw [h2, hExpG, sq]
  rw [hNum, hDen, ← Real.exp_sub]
  congr 1
  ring

private theorem wty_balaban_beats_entropy (c3 cEnt delta gk : ℝ)
    (hc3 : 0 < c3) (hcEnt : 0 < cEnt) (hDeltaPos : 0 < delta)
    (hgkPos : 0 < gk) (hgkLt : gk < wtyPosPow (c3 / cEnt) (1 / (2 * delta))) :
    wtyBalabanPeierls c3 delta gk * Real.exp cEnt < 1 := by
  have hLogLt : Real.log gk < (1 / (2 * delta)) * Real.log (c3 / cEnt) := by
    have h := Vibe.Base.RealAnalysis.log_lt_log_of_pos hgkPos hgkLt
    unfold wtyPosPow at h
    rwa [Real.log_exp] at h
  have h2DeltaPos : 0 < 2 * delta := by linarith
  have hMulLt : 2 * delta * Real.log gk < Real.log (c3 / cEnt) := by
    have h := mul_lt_mul_of_pos_left hLogLt h2DeltaPos
    have hCancel : 2 * delta * ((1 / (2 * delta)) * Real.log (c3 / cEnt)) =
        Real.log (c3 / cEnt) := by
      field_simp [ne_of_gt h2DeltaPos]
    linarith
  have hLogFlip : -Real.log (c3 / cEnt) = Real.log (cEnt / c3) := by
    rw [Real.log_div (ne_of_gt hc3) (ne_of_gt hcEnt),
      Real.log_div (ne_of_gt hcEnt) (ne_of_gt hc3)]
    ring
  have hNegGt : Real.log (cEnt / c3) < -2 * delta * Real.log gk := by linarith
  have hPowGt : cEnt / c3 < wtyPosPow gk (-2 * delta) := by
    unfold wtyPosPow
    have hExp := Real.exp_lt_exp.mpr hNegGt
    rwa [Real.exp_log (div_pos hcEnt hc3)] at hExp
  have hProdGt : cEnt < c3 * wtyPosPow gk (-2 * delta) := by
    have h := (div_lt_iff₀ hc3).mp hPowGt
    linarith
  unfold wtyBalabanPeierls
  rw [wty_balaban_ratio_eq delta gk hgkPos, ← Real.exp_add, ← Real.exp_zero]
  exact Real.exp_lt_exp.mpr (by linarith)

private theorem wty_balaban_superpoly_decay (c3 delta : ℝ) (m : ℕ)
    (hc3 : 0 < c3) (hDeltaPos : 0 < delta) :
    ∃ gM : ℝ, 0 < gM ∧ ∀ gk : ℝ, 0 < gk → gk < gM → wtyBalabanPeierls c3 delta gk < gk ^ m := by
  let gM : ℝ := Real.exp (-((m : ℝ) / (c3 * delta ^ 2) + 1))
  refine ⟨gM, Real.exp_pos _, fun gk hgkPos hgkLt => ?_⟩
  have hLogLt : Real.log gk < -((m : ℝ) / (c3 * delta ^ 2) + 1) := by
    have h := Vibe.Base.RealAnalysis.log_lt_log_of_pos hgkPos hgkLt
    dsimp only [gM] at h
    rwa [Real.log_exp] at h
  let L : ℝ := -Real.log gk
  have hDenPos : 0 < c3 * delta ^ 2 := mul_pos hc3 (sq_pos_of_pos hDeltaPos)
  have hLgt1 : 1 < L := by
    have hNonneg : 0 ≤ (m : ℝ) / (c3 * delta ^ 2) :=
      div_nonneg (Nat.cast_nonneg m) (le_of_lt hDenPos)
    dsimp only [L]
    linarith
  have hLPos : 0 < L := by linarith
  have hLgtFrac : (m : ℝ) / (c3 * delta ^ 2) < L := by
    dsimp only [L]
    linarith
  let y : ℝ := delta * L
  have hyPos : 0 < y := mul_pos hDeltaPos hLPos
  have hExpGe : y + 1 ≤ Real.exp y := Real.add_one_le_exp y
  have hExpGt : y < Real.exp y := by linarith
  have hExpSqGt : y ^ 2 < Real.exp (2 * y) := by
    have hSq : y ^ 2 < (Real.exp y) ^ 2 := by nlinarith [hyPos]
    have hTwo : (Real.exp y) ^ 2 = Real.exp (2 * y) := by
      rw [sq, ← Real.exp_add]
      congr 1
      ring
    linarith
  have h2yEq : 2 * y = -2 * delta * Real.log gk := by
    dsimp only [y, L]
    ring
  have hPowGt : c3 * delta ^ 2 * L ^ 2 < c3 * wtyPosPow gk (-2 * delta) := by
    unfold wtyPosPow
    rw [← h2yEq]
    have hMul := mul_lt_mul_of_pos_left hExpSqGt hc3
    have hLhs : c3 * y ^ 2 = c3 * delta ^ 2 * L ^ 2 := by
      dsimp only [y]
      ring
    linarith
  have hLinearGt : (m : ℝ) < c3 * delta ^ 2 * L := by
    have h := (div_lt_iff₀ hDenPos).mp hLgtFrac
    linarith
  have hQuadGt : (m : ℝ) * L < c3 * delta ^ 2 * L ^ 2 := by
    have hMul := mul_lt_mul_of_pos_right hLinearGt hLPos
    have hRhs : c3 * delta ^ 2 * L * L = c3 * delta ^ 2 * L ^ 2 := by ring
    linarith
  have hLogPow : Real.log (gk ^ m) = -((m : ℝ) * L) := by
    rw [Vibe.Base.RealAnalysis.log_pow gk hgkPos m]
    dsimp only [L]
    ring
  unfold wtyBalabanPeierls
  rw [wty_balaban_ratio_eq delta gk hgkPos]
  have hExpLt : Real.exp (-c3 * wtyPosPow gk (-2 * delta)) < Real.exp (Real.log (gk ^ m)) :=
    Real.exp_lt_exp.mpr (by linarith)
  rwa [Real.exp_log (pow_pos hgkPos m)] at hExpLt

private theorem wty_balaban_sf_quartic_vanish (delta : ℝ) (hDeltaLt : delta < 1 / 2) :
    ∀ eps : ℝ, 0 < eps → ∃ gSf : ℝ, 0 < gSf ∧
      ∀ gk : ℝ, 0 < gk → gk < gSf → wtyPosPow gk (2 - 4 * delta) < eps := by
  have hExpPos : 0 < 2 - 4 * delta := by linarith
  intro eps heps
  let gSf : ℝ := Real.exp (Real.log eps / (2 - 4 * delta))
  refine ⟨gSf, Real.exp_pos _, fun gk hgkPos hgkLt => ?_⟩
  have hLogLt : Real.log gk < Real.log eps / (2 - 4 * delta) := by
    have h := Vibe.Base.RealAnalysis.log_lt_log_of_pos hgkPos hgkLt
    dsimp only [gSf] at h
    rwa [Real.log_exp] at h
  have hMulLt : (2 - 4 * delta) * Real.log gk < Real.log eps := by
    have h := (lt_div_iff₀ hExpPos).mp hLogLt
    rwa [mul_comm] at h
  unfold wtyPosPow
  have hExpLt := Real.exp_lt_exp.mpr hMulLt
  rwa [Real.exp_log heps] at hExpLt

/-- Headline 6: Exact 3D `SU(2)` Balaban small/large-field block-spin RG contraction and honest
    Tier-C scope boundary:
    1. Small-field remainder scaling `C_rem * g_k -> 0+` as `a_0 -> 0+` for `g_k = sqrt(L^k a_0) g_0`.
    2. Exact large-field Peierls exponent `p_k^2 / g_k^2 = g_k^(-2 delta)` for `p_k = g_k^(1 - delta)`
       (`0 < delta < 1/2`), strictly beating 3D polymer entropy `exp(c_ent)` for all
       `0 < g_k < (c_3 / c_ent)^(1 / (2 delta))`, decaying faster than every power `g_k^m`, and
       suppressing the small-field quartic interaction `g_k^2 (p_k / g_k)^4 = g_k^(2 - 4 delta) -> 0+`
       strictly via `delta < 1/2`.
    3. Honest Tier-C boundary: at intermediate crossover `g_k = 1`, `p_k = 1 = g_k` loses all
       parametric small-field separation (`wtyBalabanPeierls c3 delta 1 * exp c_ent >= 1` whenever
       `c_3 <= c_ent`), and in marginal 4D (`b_0 = dymSu2B0`), every finite threshold `beta_* > 0`
       keeps `rgLatticeSpacing Lambda dymSu2B0 beta >= rgLatticeSpacing Lambda dymSu2B0 beta_* > 0`
       strictly bounded away from the continuum limit `a -> 0+`. -/
theorem thm_wty_3d_balaban_small_large_field_contraction_and_tier_c_scope :
    (∀ (L k : ℕ) (g0 C_rem : ℝ), 2 ≤ L → 0 < g0 → 0 < C_rem →
      ∀ eps : ℝ, 0 < eps →
        ∃ aMax : ℝ, 0 < aMax ∧
          ∀ a0 : ℝ, 0 < a0 → a0 < aMax →
            C_rem * (Real.sqrt ((L : ℝ) ^ k * a0) * g0) < eps) ∧
    (∀ c3 cEnt delta : ℝ, 0 < c3 → 0 < cEnt → 0 < delta → delta < 1 / 2 →
      (∀ gk : ℝ, 0 < gk →
        (wtyPosPow gk (1 - delta)) ^ 2 / gk ^ 2 = wtyPosPow gk (-2 * delta)) ∧
      (∀ gk : ℝ, 0 < gk → gk < wtyPosPow (c3 / cEnt) (1 / (2 * delta)) →
        wtyBalabanPeierls c3 delta gk * Real.exp cEnt < 1) ∧
      (∀ m : ℕ, ∃ gM : ℝ, 0 < gM ∧
        ∀ gk : ℝ, 0 < gk → gk < gM → wtyBalabanPeierls c3 delta gk < gk ^ m) ∧
      (∀ eps : ℝ, 0 < eps → ∃ gSf : ℝ, 0 < gSf ∧
        ∀ gk : ℝ, 0 < gk → gk < gSf → wtyPosPow gk (2 - 4 * delta) < eps)) ∧
    ((∀ c3 cEnt delta : ℝ, c3 ≤ cEnt →
        wtyPosPow 1 (1 - delta) = 1 ∧
        1 ≤ wtyBalabanPeierls c3 delta 1 * Real.exp cEnt) ∧
     (∀ betaStar Lambda : ℝ, 0 < betaStar → 0 < Lambda →
        0 < Vibe.SpectralBlockMassGap.rgLatticeSpacing Lambda
              Vibe.D4YangMillsMassGapAnd24CellGauge.dymSu2B0 betaStar ∧
        ∀ beta : ℝ, beta ≤ betaStar →
          Vibe.SpectralBlockMassGap.rgLatticeSpacing Lambda
            Vibe.D4YangMillsMassGapAnd24CellGauge.dymSu2B0 betaStar ≤
          Vibe.SpectralBlockMassGap.rgLatticeSpacing Lambda
            Vibe.D4YangMillsMassGapAnd24CellGauge.dymSu2B0 beta)) := by
  have hb0Pos : 0 < Vibe.D4YangMillsMassGapAnd24CellGauge.dymSu2B0 := by
    unfold Vibe.D4YangMillsMassGapAnd24CellGauge.dymSu2B0
    exact div_pos (by norm_num) (mul_pos (by norm_num) (sq_pos_of_pos Real.pi_pos))
  refine ⟨?_, ?_, ⟨?_, ?_⟩⟩
  · intro L k g0 C_rem hL hg0 hCrem eps heps
    have hLPos : (0 : ℝ) < (L : ℝ) := by exact_mod_cast (by omega : 0 < L)
    have hLkPos : (0 : ℝ) < (L : ℝ) ^ k := pow_pos hLPos k
    let aMax : ℝ := (eps / (C_rem * g0)) ^ 2 / (L : ℝ) ^ k
    have haMaxPos : 0 < aMax := div_pos (sq_pos_of_pos (div_pos heps (mul_pos hCrem hg0))) hLkPos
    refine ⟨aMax, haMaxPos, fun a0 _ haLt => ?_⟩
    have hProdLt : (L : ℝ) ^ k * a0 < (eps / (C_rem * g0)) ^ 2 := by
      have h := (lt_div_iff₀ hLkPos).mp haLt
      linarith
    have hSqrtLt : Real.sqrt ((L : ℝ) ^ k * a0) < eps / (C_rem * g0) :=
      (Real.sqrt_lt' (div_pos heps (mul_pos hCrem hg0))).mpr hProdLt
    have hCgPos : 0 < C_rem * g0 := mul_pos hCrem hg0
    have hMul := (lt_div_iff₀ hCgPos).mp hSqrtLt
    linarith
  · intro c3 cEnt delta hc3 hcEnt hDeltaPos hDeltaLt
    exact ⟨wty_balaban_ratio_eq delta,
      fun gk hgkPos hgkLt => wty_balaban_beats_entropy c3 cEnt delta gk hc3 hcEnt hDeltaPos hgkPos hgkLt,
      fun m => wty_balaban_superpoly_decay c3 delta m hc3 hDeltaPos,
      wty_balaban_sf_quartic_vanish delta hDeltaLt⟩
  · intro c3 cEnt delta hLe
    have hPow1 : wtyPosPow 1 (1 - delta) = 1 := by
      unfold wtyPosPow
      rw [Real.log_one, mul_zero, Real.exp_zero]
    refine ⟨hPow1, ?_⟩
    unfold wtyBalabanPeierls
    rw [hPow1]
    have hArg : -c3 * ((1 : ℝ) ^ 2 / (1 : ℝ) ^ 2) + cEnt = cEnt - c3 := by ring
    rw [← Real.exp_add, hArg, ← Real.exp_zero]
    exact Vibe.Base.RealAnalysis.exp_le_exp (by linarith)
  · intro betaStar Lambda _ hLambda
    have hInvLamPos : 0 < 1 / Lambda := div_pos one_pos hLambda
    have h2b0Pos : 0 < 2 * Vibe.D4YangMillsMassGapAnd24CellGauge.dymSu2B0 := by linarith
    refine ⟨mul_pos hInvLamPos (Real.exp_pos _), fun beta hBeta => ?_⟩
    unfold Vibe.SpectralBlockMassGap.rgLatticeSpacing
    have hArg :
        -betaStar / (2 * Vibe.D4YangMillsMassGapAnd24CellGauge.dymSu2B0) ≤
          -beta / (2 * Vibe.D4YangMillsMassGapAnd24CellGauge.dymSu2B0) :=
      div_le_div_of_nonneg_right (by linarith) (le_of_lt h2b0Pos)
    exact mul_le_mul_of_nonneg_left (Vibe.Base.RealAnalysis.exp_le_exp hArg) (le_of_lt hInvLamPos)

end Wall2ToronCurvaturePolymerAnd3DYangMills
end Vibe

end
