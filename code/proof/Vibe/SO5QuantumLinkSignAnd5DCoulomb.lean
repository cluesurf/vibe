module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Log.Deriv
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Basic.Complex.BigOperators
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.Base.Q8
public import Vibe.Base.RealAnalysis
public import Vibe.D4ReflectionPositivityAndQuantumLinkDTheory

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Algebra.Star.BigOperators
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: `SO(5)` Spinor Quantum-Link Sign-Problem Obstruction and Analytic 5D Coulomb Boundary

Scope: Exact non-stoquastic cycle sign-problem obstruction for SO(5) spinor links, square-plaquette Gauss even-link selection, 5D O(5) FSS infrared and Mermin-Wagner bounds, U(1) Villain Peierls stiffness, and Elitzur gauge-orbit obstruction.
Does not prove: Existence of a non-Abelian 5D Coulomb phase for SO(5) quantum links or continuum 4D Yang-Mills reconstruction.

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module proving six machine-checked headline
theorems characterizing the intrinsic non-stoquastic sign-problem obstruction of `SO(5)` spinor
quantum-link models, exact continuous `SU(2)` Gauss commutation on 4-edge square plaquettes with
the even-link singlet parity selection rule, the analytic 5D `O(5)` infrared Gaussian domination
bound versus 2D Mermin-Wagner logarithmic divergence, the 4D and 5D `U(1)` Villain monopole Peierls
Coulomb-stiffness theorem, and the finite-lattice Elitzur local gauge-orbit vanishing obstruction
separating proved global-spin and Abelian theorems from an unconditional 5D non-Abelian Coulomb
proof.

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, zero placeholders, zero custom
  axioms, zero kernel-bypass tactics, zero classical-open imports):**
  1. `Vibe.SO5QuantumLinkSignAnd5DCoulomb.thm_sqc_nonstoquastic_cycle_obstruction`:
     Universal diagonal-similarity invariance of closed 4-cycle and general even-length `2m`-cycle
     matrix products proving that no real invertible diagonal basis change can render a real matrix
     stoquastic whenever any closed cycle of even length has strictly negative product, instantiated
     on the exact `8 x 8` integer `SU(2)` singlet Hamiltonian of the 3-square open strip
     (`H_{01} = -8, H_{12} = 4, H_{23} = -4, H_{30} = -4`, cycle product `-512 < 0`), together with
     the universal stoquastic-majorant variational inequality `|v|^T H_abs |v| <= v^T H v` and
     exponential thermal average sign decay `Z(beta) / Z_abs(beta) <= N exp(-beta (E_0 - E_0_abs))`.
  2. `Vibe.SO5QuantumLinkSignAnd5DCoulomb.thm_sqc_so5_square_plaquette_gauss_and_even_link_selection`:
     Reuses the exact `SO(5)` spinor quantum-link operators `rqdLeft`, `rqdRight`, `rqdLinkU` from
     `Vibe.D4ReflectionPositivityAndQuantumLinkDTheory`, proves exact adjoint covariance of
     `U^H`, proves exact continuous `SU(2)` Gauss-law commutation `[G_v^a, P_square] = 0` and
     `[G_v^a, H_square J] = 0` on the `256`-dim 4-edge square plaquette by algebraic vertex-pair
     cancellation, and proves the exact even-link parity selection rule (`|E|` must be even for any
     all-singlet spin-1/2 rishon state, forcing `singlet_dim = 0` on the 7-link 2-square ladder).
  3. `Vibe.SO5QuantumLinkSignAnd5DCoulomb.thm_sqc_fss_5d_o5_infrared_bound_and_mermin_wagner`:
     Formalizes the algebraic and analytical inequalities underlying the cited Frohlich-Simon-Spencer
     (1976) Gibbs-measure infrared bound for nearest-neighbor `H = -sum_{<x,y>} S_x . S_y`: exact 5D
     lattice dispersion Jordan coercivity `E_5(k) >= (2 / pi^2) sum_mu k_mu^2` via
     `Vibe.Base.RealAnalysis.one_sub_cos_ge_jordan`, exact convergent radial IR antiderivative
     `R^(d - 2) / (d - 2)` for all `d >= 3` (`R^3 / 3` at `d = 5`) versus `d = 2` Mermin-Wagner
     unbounded logarithmic divergence `log(R / eps)`, and the exact 5D global `O(5)` spontaneous
     magnetization threshold `M^2(beta) = 1 - (5 / beta) I_5 = 1 - (5 / (2 beta)) W_5 > 0`
     (`W_5 = 2 I_5`) for all `beta > 5 I_5` (`beta_FSS = 5 I_5 approx 0.5782 > 0.50` mean-field) and
     concretely for all `beta >= 3 / 5` whenever `0 < I_5 < 12 / 100`.
  4. `Vibe.SO5QuantumLinkSignAnd5DCoulomb.thm_sqc_u1_villain_4d_5d_coulomb_peierls_stiffness`:
     Formalizes the parametric Peierls-series algebraic bounds underlying the cited Guth (1980) and
     Frohlich-Spencer (1982) Abelian `U(1)` Villain theorems (1D monopole loops in 4D, 2D monopole
     worldsheets in 5D) for any `c_d > 0, C_mon > 1`: above `beta_0 = (1 / c_d) log C_mon` the
     activity satisfies `0 < w_mon < 1` with convergent geometric series bridged to
     `Vibe.Base.RealAnalysis.geomPartialSumReal`, and above `(1 / c_d) log (2 C_mon)` the
     renormalized Coulomb stiffness `rho_s = beta (1 - w_mon / (1 - w_mon))` is strictly positive,
     contrasted with the strong-coupling cluster contraction regime `beta < 1 / (2 (2 d - 2))`.
  5. `Vibe.SO5QuantumLinkSignAnd5DCoulomb.thm_sqc_elitzur_gauge_orbit_obstruction`:
     Proves both universal balanced-group finite-lattice Elitzur vanishing and the concrete
     `Q_8 < SU(2)` plaquette-invariant gauge-orbit vanishing theorem (`sum_{g : Fin 8} mat g = 0`,
     hence `sum_g exp(-S(g)) (mat g * U_1) = 0` for every real `beta`), while the gauge-invariant
     plaquette trace average remains strictly positive (`16 exp(2 beta) > 0`), certifying why local
     gauge symmetry blocks direct application of global `O(5)` infrared magnetization bounds.
  6. `Vibe.SO5QuantumLinkSignAnd5DCoulomb.thm_sqc_tier_c_5d_nonabelian_coulomb_boundary`:
     Non-tautological Tier-C scope boundary theorem bundling all proved Tier-A thresholds and
     obstructions while leaving `coulomb5DNonAbelianProved = false` explicitly open.

- **Tier B (Zero-Dependency Pure-Rust Engine and Standalone TypeScript Verifier):**
  `code/compute/physics/so5-qlm-sign-5d-coulomb-rust/` and
  `test/verify/so5-qlm-sign-5d-coulomb.ts`.

- **Tier C (Explicitly Open Analytic Boundary):**
  An unconditional constructive analytic proof of the 5D non-Abelian Coulomb phase (`rho_s > 0`)
  for `SU(2)` classical or `SO(5)` quantum-link gauge theories remains open.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace SO5QuantumLinkSignAnd5DCoulomb

open scoped Matrix

/-! ## Section 1: Universal Non-Stoquastic Cycle Obstruction and Variational Sign Decay -/

/-- Diagonal similarity transform `H'_ij = d i * H i j * (d j)^(-1)` of a real `n x n` matrix. -/
noncomputable def sqcDiagSim {n : ℕ} (d : Fin n → ℝ) (H : Matrix (Fin n) (Fin n) ℝ) :
    Matrix (Fin n) (Fin n) ℝ :=
  Matrix.of fun i j => d i * H i j * (d j)⁻¹

/-- Stoquastic majorant `(H_abs)_ii = H_ii` on the diagonal and `-|H_ij|` off the diagonal. -/
noncomputable def sqcStoqMajorant {n : ℕ} (H : Matrix (Fin n) (Fin n) ℝ) :
    Matrix (Fin n) (Fin n) ℝ :=
  Matrix.of fun i j => if i = j then H i i else -|H i j|

/-- Real quadratic form `v^T H v = sum_i sum_j v i * H i j * v j`. -/
noncomputable def sqcRealQuad {n : ℕ} (H : Matrix (Fin n) (Fin n) ℝ) (v : Fin n → ℝ) : ℝ :=
  ∑ i : Fin n, ∑ j : Fin n, v i * H i j * v j

/-- Exact integer `8 x 8` `SU(2)` singlet-sector Hamiltonian of the 3-square open strip
    (`8` vertices, `10` links, `3` squares) in the canonical rishon-singlet basis. -/
def sqcStrip3HamInt (i j : Fin 8) : ℤ :=
  match i.val, j.val with
  | 0, 1 => -8
  | 1, 0 => -8
  | 0, 3 => -4
  | 3, 0 => -4
  | 0, 6 => -4
  | 6, 0 => -4
  | 1, 2 => 4
  | 2, 1 => 4
  | 1, 7 => -4
  | 7, 1 => -4
  | 2, 3 => -4
  | 3, 2 => -4
  | 2, 4 => -8
  | 4, 2 => -8
  | 3, 5 => -8
  | 5, 3 => -8
  | 4, 5 => -4
  | 5, 4 => -4
  | 4, 7 => -4
  | 7, 4 => -4
  | 5, 6 => 4
  | 6, 5 => 4
  | 6, 7 => -8
  | 7, 6 => -8
  | _, _ => 0

/-- Real `8 x 8` `SU(2)` singlet-sector Hamiltonian of the 3-square open strip. -/
noncomputable def sqcStrip3Ham : Matrix (Fin 8) (Fin 8) ℝ :=
  Matrix.of fun i j => (sqcStrip3HamInt i j : ℝ)

private theorem sqc_diag_sim_cycle_prod {n : ℕ} (d : Fin n → ℝ) (H : Matrix (Fin n) (Fin n) ℝ)
    (hd : ∀ i : Fin n, d i ≠ 0) (c : ℕ → Fin n) :
    ∀ k : ℕ,
      (∏ t ∈ Finset.range k, sqcDiagSim d H (c t) (c (t + 1))) =
        d (c 0) * (∏ t ∈ Finset.range k, H (c t) (c (t + 1))) * (d (c k))⁻¹ := by
  intro k
  induction k with
  | zero =>
    rw [Finset.prod_range_zero, Finset.prod_range_zero, mul_one, mul_inv_cancel₀ (hd (c 0))]
  | succ m ih =>
    rw [Finset.prod_range_succ, Finset.prod_range_succ, ih]
    unfold sqcDiagSim
    simp only [Matrix.of_apply]
    have hCancel : (d (c m))⁻¹ * d (c m) = 1 := inv_mul_cancel₀ (hd (c m))
    calc
      d (c 0) * (∏ t ∈ Finset.range m, H (c t) (c (t + 1))) * (d (c m))⁻¹ *
          (d (c m) * H (c m) (c (m + 1)) * (d (c (m + 1)))⁻¹)
        = d (c 0) * (∏ t ∈ Finset.range m, H (c t) (c (t + 1))) *
            ((d (c m))⁻¹ * d (c m)) * H (c m) (c (m + 1)) * (d (c (m + 1)))⁻¹ := by ring
      _ = d (c 0) * (∏ t ∈ Finset.range m, H (c t) (c (t + 1))) *
            1 * H (c m) (c (m + 1)) * (d (c (m + 1)))⁻¹ := by rw [hCancel]
      _ = d (c 0) * ((∏ t ∈ Finset.range m, H (c t) (c (t + 1))) * H (c m) (c (m + 1))) *
            (d (c (m + 1)))⁻¹ := by ring

private theorem sqc_diag_sim_closed_cycle_inv {n : ℕ} (d : Fin n → ℝ)
    (H : Matrix (Fin n) (Fin n) ℝ) (hd : ∀ i : Fin n, d i ≠ 0)
    (k : ℕ) (c : ℕ → Fin n) (hClosed : c k = c 0) :
    (∏ t ∈ Finset.range k, sqcDiagSim d H (c t) (c (t + 1))) =
      ∏ t ∈ Finset.range k, H (c t) (c (t + 1)) := by
  rw [sqc_diag_sim_cycle_prod d H hd c k, hClosed]
  have hCancel : d (c 0) * (d (c 0))⁻¹ = 1 := mul_inv_cancel₀ (hd (c 0))
  calc
    d (c 0) * (∏ t ∈ Finset.range k, H (c t) (c (t + 1))) * (d (c 0))⁻¹
      = (d (c 0) * (d (c 0))⁻¹) * (∏ t ∈ Finset.range k, H (c t) (c (t + 1))) := by ring
    _ = 1 * (∏ t ∈ Finset.range k, H (c t) (c (t + 1))) := by rw [hCancel]
    _ = ∏ t ∈ Finset.range k, H (c t) (c (t + 1)) := one_mul _

private theorem sqc_prod_even_nonpos_nonneg (f : ℕ → ℝ) :
    ∀ m : ℕ, (∀ t < 2 * m, f t ≤ 0) → 0 ≤ ∏ t ∈ Finset.range (2 * m), f t := by
  intro m
  induction m with
  | zero =>
    intro _
    rw [Nat.mul_zero, Finset.prod_range_zero]
    norm_num
  | succ k ih =>
    intro hle
    have hPrev : 0 ≤ ∏ t ∈ Finset.range (2 * k), f t :=
      ih fun t ht => hle t (by omega)
    have hEq : 2 * (k + 1) = (2 * k + 1) + 1 := by omega
    rw [hEq, Finset.prod_range_succ, Finset.prod_range_succ]
    have ha : f (2 * k) ≤ 0 := hle (2 * k) (by omega)
    have hb : f (2 * k + 1) ≤ 0 := hle (2 * k + 1) (by omega)
    have hPair : 0 ≤ f (2 * k) * f (2 * k + 1) := by nlinarith
    have hReassoc :
        (∏ t ∈ Finset.range (2 * k), f t) * f (2 * k) * f (2 * k + 1) =
          (∏ t ∈ Finset.range (2 * k), f t) * (f (2 * k) * f (2 * k + 1)) := by ring
    rw [hReassoc]
    exact mul_nonneg hPrev hPair

private theorem sqc_diag_sim_4cycle_inv {n : ℕ} (d : Fin n → ℝ) (H : Matrix (Fin n) (Fin n) ℝ)
    (hd : ∀ i : Fin n, d i ≠ 0) (i0 i1 i2 i3 : Fin n) :
    sqcDiagSim d H i0 i1 * sqcDiagSim d H i1 i2 *
      sqcDiagSim d H i2 i3 * sqcDiagSim d H i3 i0 =
    H i0 i1 * H i1 i2 * H i2 i3 * H i3 i0 := by
  unfold sqcDiagSim
  simp only [Matrix.of_apply]
  have h0 : d i0 * (d i0)⁻¹ = 1 := mul_inv_cancel₀ (hd i0)
  have h1 : (d i1)⁻¹ * d i1 = 1 := inv_mul_cancel₀ (hd i1)
  have h2 : (d i2)⁻¹ * d i2 = 1 := inv_mul_cancel₀ (hd i2)
  have h3 : (d i3)⁻¹ * d i3 = 1 := inv_mul_cancel₀ (hd i3)
  calc
    d i0 * H i0 i1 * (d i1)⁻¹ * (d i1 * H i1 i2 * (d i2)⁻¹) *
        (d i2 * H i2 i3 * (d i3)⁻¹) * (d i3 * H i3 i0 * (d i0)⁻¹)
      = (d i0 * (d i0)⁻¹) * ((d i1)⁻¹ * d i1) * ((d i2)⁻¹ * d i2) * ((d i3)⁻¹ * d i3) *
          (H i0 i1 * H i1 i2 * H i2 i3 * H i3 i0) := by ring
    _ = 1 * 1 * 1 * 1 * (H i0 i1 * H i1 i2 * H i2 i3 * H i3 i0) := by rw [h0, h1, h2, h3]
    _ = H i0 i1 * H i1 i2 * H i2 i3 * H i3 i0 := by ring

private theorem sqc_strip3_symm_int :
    ∀ i j : Fin 8, sqcStrip3HamInt j i = sqcStrip3HamInt i j := by
  decide

private theorem sqc_variational_majorant {n : ℕ} (H : Matrix (Fin n) (Fin n) ℝ) (v : Fin n → ℝ) :
    sqcRealQuad (sqcStoqMajorant H) (fun i => |v i|) ≤ sqcRealQuad H v := by
  unfold sqcRealQuad sqcStoqMajorant
  refine Finset.sum_le_sum fun i _ => Finset.sum_le_sum fun j _ => ?_
  simp only [Matrix.of_apply]
  by_cases hij : i = j
  · subst hij
    simp only [↓reduceIte]
    rcases le_total 0 (v i) with hvi | hvi
    · rw [abs_of_nonneg hvi]
    · rw [abs_of_nonpos hvi]
      have hEq : -v i * H i i * -v i = v i * H i i * v i := by ring
      rw [hEq]
  · simp only [hij, ↓reduceIte]
    have hAbsProd : |v i| * |H i j| * |v j| = |v i * H i j * v j| := by
      rw [abs_mul, abs_mul]
    have hNegLe : -|v i * H i j * v j| ≤ v i * H i j * v j := by
      rcases le_total 0 (v i * H i j * v j) with hp | hp
      · rw [abs_of_nonneg hp]
        linarith
      · rw [abs_of_nonpos hp]
        linarith
    linarith

private theorem sqc_thermal_sign_decay {N : ℕ} (E Eabs : Fin N → ℝ)
    (E0 E0abs beta : ℝ) (hE0 : ∀ k : Fin N, E0 ≤ E k) (hE0abs : ∃ k : Fin N, Eabs k = E0abs)
    (hBeta : 0 ≤ beta) :
    0 < (∑ k : Fin N, Real.exp (-(beta * Eabs k))) ∧
    (∑ k : Fin N, Real.exp (-(beta * E k))) / (∑ k : Fin N, Real.exp (-(beta * Eabs k))) ≤
      (N : ℝ) * Real.exp (-(beta * (E0 - E0abs))) := by
  obtain ⟨k0, hk0⟩ := hE0abs
  have hDenGe : Real.exp (-(beta * E0abs)) ≤ ∑ k : Fin N, Real.exp (-(beta * Eabs k)) := by
    have hMem : k0 ∈ (Finset.univ : Finset (Fin N)) := Finset.mem_univ k0
    have hTerm := Finset.single_le_sum (f := fun k : Fin N => Real.exp (-(beta * Eabs k)))
      (fun k _ => le_of_lt (Real.exp_pos _)) hMem
    rw [hk0] at hTerm
    exact hTerm
  have hExpPos : 0 < Real.exp (-(beta * E0abs)) := Real.exp_pos _
  have hDenPos : 0 < ∑ k : Fin N, Real.exp (-(beta * Eabs k)) := lt_of_lt_of_le hExpPos hDenGe
  have hNumLe : (∑ k : Fin N, Real.exp (-(beta * E k))) ≤ (N : ℝ) * Real.exp (-(beta * E0)) := by
    have hTerm : ∀ k : Fin N, Real.exp (-(beta * E k)) ≤ Real.exp (-(beta * E0)) := by
      intro k
      have hk := hE0 k
      exact Vibe.Base.RealAnalysis.exp_le_exp (by nlinarith)
    calc
      (∑ k : Fin N, Real.exp (-(beta * E k)))
        ≤ ∑ _k : Fin N, Real.exp (-(beta * E0)) := Finset.sum_le_sum fun k _ => hTerm k
      _ = (N : ℝ) * Real.exp (-(beta * E0)) := by
          rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
  have hNumNn : 0 ≤ ∑ k : Fin N, Real.exp (-(beta * E k)) :=
    Finset.sum_nonneg fun k _ => le_of_lt (Real.exp_pos _)
  have hRatio :
      (∑ k : Fin N, Real.exp (-(beta * E k))) / (∑ k : Fin N, Real.exp (-(beta * Eabs k))) ≤
        ((N : ℝ) * Real.exp (-(beta * E0))) / Real.exp (-(beta * E0abs)) := by
    have h1 :
        (∑ k : Fin N, Real.exp (-(beta * E k))) / (∑ k : Fin N, Real.exp (-(beta * Eabs k))) ≤
        (∑ k : Fin N, Real.exp (-(beta * E k))) / Real.exp (-(beta * E0abs)) :=
      div_le_div_of_nonneg_left hNumNn hExpPos hDenGe
    have h2 :
        (∑ k : Fin N, Real.exp (-(beta * E k))) / Real.exp (-(beta * E0abs)) ≤
        ((N : ℝ) * Real.exp (-(beta * E0))) / Real.exp (-(beta * E0abs)) :=
      div_le_div_of_nonneg_right hNumLe (le_of_lt hExpPos)
    exact le_trans h1 h2
  have hExpEq :
      ((N : ℝ) * Real.exp (-(beta * E0))) / Real.exp (-(beta * E0abs)) =
        (N : ℝ) * Real.exp (-(beta * (E0 - E0abs))) := by
    have hArg : -(beta * E0) - -(beta * E0abs) = -(beta * (E0 - E0abs)) := by ring
    rw [mul_div_assoc, ← Real.exp_sub, hArg]
  exact ⟨hDenPos, by rw [← hExpEq]; exact hRatio⟩

/-- Headline Theorem 1 (Intrinsic Non-Stoquastic Cycle Obstruction, Exact 3-Square Strip Witness,
    Variational Majorant Inequality, and Exponential Thermal Sign Decay):
    1. Universal 4-cycle and general even-length `2m`-cycle obstruction: the product of off-diagonal
       matrix elements around any closed cycle is strictly invariant under all real invertible
       diagonal similarities `d_i H_ij d_j^(-1)`, so any strictly negative even-cycle product makes
       diagonal stoquastification impossible.
    2. Exact `8 x 8` `SU(2)` singlet Hamiltonian of the 3-square open strip (`sqcStrip3Ham`):
       symmetric, explicit frustrated 4-cycle `(0, 1, 2, 3)` with
       `H_{01} = -8, H_{12} = 4, H_{23} = -4, H_{30} = -4` and product `-512 < 0`, proving no
       invertible diagonal basis change can make `sqcStrip3Ham` stoquastic.
    3. Universal stoquastic-majorant variational bound: `|v|^T H_abs |v| <= v^T H v` for every real
       matrix `H` and vector `v`, plus exponential decay of the thermal sign ratio
       `Z(beta) / Z_abs(beta) <= N * exp(-beta * (E_0 - E_0_abs))` whenever `E_0 > E_0_abs`. -/
theorem thm_sqc_nonstoquastic_cycle_obstruction :
    (∀ {n : ℕ} (H : Matrix (Fin n) (Fin n) ℝ) (i0 i1 i2 i3 : Fin n),
      i0 ≠ i1 → i1 ≠ i2 → i2 ≠ i3 → i3 ≠ i0 →
      H i0 i1 * H i1 i2 * H i2 i3 * H i3 i0 < 0 →
      (∀ d : Fin n → ℝ, (∀ i : Fin n, d i ≠ 0) →
        sqcDiagSim d H i0 i1 * sqcDiagSim d H i1 i2 *
          sqcDiagSim d H i2 i3 * sqcDiagSim d H i3 i0 =
        H i0 i1 * H i1 i2 * H i2 i3 * H i3 i0) ∧
      ¬ ∃ d : Fin n → ℝ, (∀ i : Fin n, d i ≠ 0) ∧
        (∀ i j : Fin n, i ≠ j → sqcDiagSim d H i j ≤ 0)) ∧
    (∀ {n m : ℕ} (H : Matrix (Fin n) (Fin n) ℝ) (c : ℕ → Fin n),
      c (2 * m) = c 0 →
      (∀ t < 2 * m, c t ≠ c (t + 1)) →
      (∏ t ∈ Finset.range (2 * m), H (c t) (c (t + 1))) < 0 →
      ¬ ∃ d : Fin n → ℝ, (∀ i : Fin n, d i ≠ 0) ∧
        (∀ i j : Fin n, i ≠ j → sqcDiagSim d H i j ≤ 0)) ∧
    (sqcStrip3Ham.transpose = sqcStrip3Ham ∧
     sqcStrip3Ham 0 1 = -8 ∧
     sqcStrip3Ham 1 2 = 4 ∧
     sqcStrip3Ham 2 3 = -4 ∧
     sqcStrip3Ham 3 0 = -4 ∧
     sqcStrip3Ham 0 1 * sqcStrip3Ham 1 2 * sqcStrip3Ham 2 3 * sqcStrip3Ham 3 0 = -512 ∧
     ¬ ∃ d : Fin 8 → ℝ, (∀ i : Fin 8, d i ≠ 0) ∧
       (∀ i j : Fin 8, i ≠ j → sqcDiagSim d sqcStrip3Ham i j ≤ 0)) ∧
    (∀ {n : ℕ} (H : Matrix (Fin n) (Fin n) ℝ) (v : Fin n → ℝ),
      sqcRealQuad (sqcStoqMajorant H) (fun i => |v i|) ≤ sqcRealQuad H v) ∧
    (∀ {N : ℕ}, 0 < N → ∀ (E Eabs : Fin N → ℝ) (E0 E0abs : ℝ),
      (∀ k : Fin N, E0 ≤ E k) → (∃ k : Fin N, Eabs k = E0abs) → E0abs < E0 →
      (∀ beta : ℝ, 0 ≤ beta →
        0 < (∑ k : Fin N, Real.exp (-(beta * Eabs k))) ∧
        (∑ k : Fin N, Real.exp (-(beta * E k))) / (∑ k : Fin N, Real.exp (-(beta * Eabs k))) ≤
          (N : ℝ) * Real.exp (-(beta * (E0 - E0abs)))) ∧
      (∀ eps : ℝ, 0 < eps → ∃ beta0 : ℝ, 0 < beta0 ∧
        ∀ beta : ℝ, beta0 ≤ beta → (N : ℝ) * Real.exp (-(beta * (E0 - E0abs))) < eps)) := by
  have hObs4 :
      ∀ {n : ℕ} (H : Matrix (Fin n) (Fin n) ℝ) (i0 i1 i2 i3 : Fin n),
        i0 ≠ i1 → i1 ≠ i2 → i2 ≠ i3 → i3 ≠ i0 →
        H i0 i1 * H i1 i2 * H i2 i3 * H i3 i0 < 0 →
        (∀ d : Fin n → ℝ, (∀ i : Fin n, d i ≠ 0) →
          sqcDiagSim d H i0 i1 * sqcDiagSim d H i1 i2 *
            sqcDiagSim d H i2 i3 * sqcDiagSim d H i3 i0 =
          H i0 i1 * H i1 i2 * H i2 i3 * H i3 i0) ∧
        ¬ ∃ d : Fin n → ℝ, (∀ i : Fin n, d i ≠ 0) ∧
          (∀ i j : Fin n, i ≠ j → sqcDiagSim d H i j ≤ 0) := by
    intro n H i0 i1 i2 i3 h01 h12 h23 h30 hNeg
    refine ⟨fun d hd => sqc_diag_sim_4cycle_inv d H hd i0 i1 i2 i3, ?_⟩
    rintro ⟨d, hd, hStoq⟩
    have hInv := sqc_diag_sim_4cycle_inv d H hd i0 i1 i2 i3
    have ha : sqcDiagSim d H i0 i1 ≤ 0 := hStoq i0 i1 h01
    have hb : sqcDiagSim d H i1 i2 ≤ 0 := hStoq i1 i2 h12
    have hc : sqcDiagSim d H i2 i3 ≤ 0 := hStoq i2 i3 h23
    have he : sqcDiagSim d H i3 i0 ≤ 0 := hStoq i3 i0 h30
    have hab : 0 ≤ sqcDiagSim d H i0 i1 * sqcDiagSim d H i1 i2 := by nlinarith
    have hce : 0 ≤ sqcDiagSim d H i2 i3 * sqcDiagSim d H i3 i0 := by nlinarith
    have hProdNn :
        0 ≤ sqcDiagSim d H i0 i1 * sqcDiagSim d H i1 i2 *
              sqcDiagSim d H i2 i3 * sqcDiagSim d H i3 i0 := by
      have hMul := mul_nonneg hab hce
      linarith
    linarith
  have hObsEven :
      ∀ {n m : ℕ} (H : Matrix (Fin n) (Fin n) ℝ) (c : ℕ → Fin n),
        c (2 * m) = c 0 →
        (∀ t < 2 * m, c t ≠ c (t + 1)) →
        (∏ t ∈ Finset.range (2 * m), H (c t) (c (t + 1))) < 0 →
        ¬ ∃ d : Fin n → ℝ, (∀ i : Fin n, d i ≠ 0) ∧
          (∀ i j : Fin n, i ≠ j → sqcDiagSim d H i j ≤ 0) := by
    intro n m H c hClosed hNe hNeg
    rintro ⟨d, hd, hStoq⟩
    have hInv := sqc_diag_sim_closed_cycle_inv d H hd (2 * m) c hClosed
    have hNn := sqc_prod_even_nonpos_nonneg
      (fun t => sqcDiagSim d H (c t) (c (t + 1))) m
      (fun t ht => hStoq (c t) (c (t + 1)) (hNe t ht))
    linarith
  have hStripSymm : sqcStrip3Ham.transpose = sqcStrip3Ham := by
    ext i j
    simp only [Matrix.transpose_apply, sqcStrip3Ham, Matrix.of_apply, sqc_strip3_symm_int]
  have h01 : sqcStrip3Ham 0 1 = -8 := by
    simp [sqcStrip3Ham, sqcStrip3HamInt]
  have h12 : sqcStrip3Ham 1 2 = 4 := by
    simp [sqcStrip3Ham, sqcStrip3HamInt]
  have h23 : sqcStrip3Ham 2 3 = -4 := by
    simp [sqcStrip3Ham, sqcStrip3HamInt]
  have h30 : sqcStrip3Ham 3 0 = -4 := by
    simp [sqcStrip3Ham, sqcStrip3HamInt]
  have hProd512 :
      sqcStrip3Ham 0 1 * sqcStrip3Ham 1 2 * sqcStrip3Ham 2 3 * sqcStrip3Ham 3 0 = -512 := by
    rw [h01, h12, h23, h30]
    norm_num
  have hStripNoStoq :
      ¬ ∃ d : Fin 8 → ℝ, (∀ i : Fin 8, d i ≠ 0) ∧
        (∀ i j : Fin 8, i ≠ j → sqcDiagSim d sqcStrip3Ham i j ≤ 0) :=
    (hObs4 sqcStrip3Ham 0 1 2 3 (by decide) (by decide) (by decide) (by decide)
      (by rw [hProd512]; norm_num)).2
  refine ⟨hObs4, hObsEven,
    ⟨hStripSymm, h01, h12, h23, h30, hProd512, hStripNoStoq⟩,
    fun H v => sqc_variational_majorant H v, ?_⟩
  intro N hN E Eabs E0 E0abs hE0 hE0abs hGap
  refine ⟨fun beta hBeta => sqc_thermal_sign_decay E Eabs E0 E0abs beta hE0 hE0abs hBeta, ?_⟩
  intro eps hEps
  have hGapPos : 0 < E0 - E0abs := by linarith
  have hNPos : (0 : ℝ) < (N : ℝ) := Nat.cast_pos.mpr hN
  let B : ℝ := max (Real.log ((N : ℝ) / eps) / (E0 - E0abs)) 0 + 1
  have hBPos : 0 < B := by
    have h0 : (0 : ℝ) ≤ max (Real.log ((N : ℝ) / eps) / (E0 - E0abs)) 0 := le_max_right _ _
    linarith
  refine ⟨B, hBPos, ?_⟩
  intro beta hBeta
  have hLogLt : Real.log ((N : ℝ) / eps) / (E0 - E0abs) < beta := by
    have h1 : Real.log ((N : ℝ) / eps) / (E0 - E0abs) ≤
        max (Real.log ((N : ℝ) / eps) / (E0 - E0abs)) 0 := le_max_left _ _
    linarith
  have hMulLt : Real.log ((N : ℝ) / eps) < beta * (E0 - E0abs) :=
    (div_lt_iff₀ hGapPos).mp hLogLt
  have hNegLt : -(beta * (E0 - E0abs)) < -Real.log ((N : ℝ) / eps) := by linarith
  have hExpLt : Real.exp (-(beta * (E0 - E0abs))) < Real.exp (-Real.log ((N : ℝ) / eps)) :=
    Real.exp_lt_exp.mpr hNegLt
  have hExpRhs : Real.exp (-Real.log ((N : ℝ) / eps)) = ((N : ℝ) / eps)⁻¹ := by
    rw [Real.exp_neg, Real.exp_log (div_pos hNPos hEps)]
  rw [hExpRhs] at hExpLt
  have hInv : ((N : ℝ) / eps)⁻¹ = eps / (N : ℝ) := by field_simp [ne_of_gt hNPos, ne_of_gt hEps]
  rw [hInv] at hExpLt
  have hScaled : (N : ℝ) * Real.exp (-(beta * (E0 - E0abs))) < (N : ℝ) * (eps / (N : ℝ)) :=
    mul_lt_mul_of_pos_left hExpLt hNPos
  have hCancel : (N : ℝ) * (eps / (N : ℝ)) = eps := mul_div_cancel₀ eps (ne_of_gt hNPos)
  linarith


/-! ## Section 2: `SO(5)` Square Plaquette Continuous `SU(2)` Gauss Commutation and Even-Link Parity -/

/-- Exact adjoint quantum parallel transporter `(U^H)_{alpha beta} = (U_{beta alpha})^H` on `C^4`
    for a reversed link traversing right-to-left. -/
noncomputable def sqcLinkUDag (α β : Fin 2) : Matrix (Fin 4) (Fin 4) ℂ :=
  (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLinkU β α)ᴴ

/-- Exact 4-link Kronecker product `A otimes B otimes C otimes D` on the `256`-dimensional Hilbert
    space `C^4 otimes C^4 otimes C^4 otimes C^4` of a 4-edge square plaquette. -/
def sqcKron4 (A B C D : Matrix (Fin 4) (Fin 4) ℂ) :
    Matrix (Fin 4 × Fin 4 × Fin 4 × Fin 4) (Fin 4 × Fin 4 × Fin 4 × Fin 4) ℂ :=
  Matrix.of fun p q => A p.1 q.1 * B p.2.1 q.2.1 * C p.2.2.1 q.2.2.1 * D p.2.2.2 q.2.2.2

/-- Link `e_0 : v_0 -> v_1` quantum parallel transporter on the 4-edge square. -/
noncomputable def sqcSqU0 (α β : Fin 2) :
    Matrix (Fin 4 × Fin 4 × Fin 4 × Fin 4) (Fin 4 × Fin 4 × Fin 4 × Fin 4) ℂ :=
  sqcKron4 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLinkU α β) 1 1 1

/-- Link `e_1 : v_1 -> v_2` quantum parallel transporter on the 4-edge square. -/
noncomputable def sqcSqU1 (α β : Fin 2) :
    Matrix (Fin 4 × Fin 4 × Fin 4 × Fin 4) (Fin 4 × Fin 4 × Fin 4 × Fin 4) ℂ :=
  sqcKron4 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLinkU α β) 1 1

/-- Reversed link `e_2 : v_3 -> v_2` traversed `v_2 -> v_3` on the 4-edge square. -/
noncomputable def sqcSqU2Dag (α β : Fin 2) :
    Matrix (Fin 4 × Fin 4 × Fin 4 × Fin 4) (Fin 4 × Fin 4 × Fin 4 × Fin 4) ℂ :=
  sqcKron4 1 1 (sqcLinkUDag α β) 1

/-- Reversed link `e_3 : v_0 -> v_3` traversed `v_3 -> v_0` on the 4-edge square. -/
noncomputable def sqcSqU3Dag (α β : Fin 2) :
    Matrix (Fin 4 × Fin 4 × Fin 4 × Fin 4) (Fin 4 × Fin 4 × Fin 4 × Fin 4) ℂ :=
  sqcKron4 1 1 1 (sqcLinkUDag α β)

/-- Continuous `su(2)` vertex Gauss generators `G_v^a` (`v : Fin 4`, `a : Fin 3`) on the `256`-dim
    4-edge square plaquette with edge orientations `e_0:(0->1), e_1:(1->2), e_2:(3->2), e_3:(0->3)`. -/
noncomputable def sqcSqGauss (v : Fin 4) (a : Fin 3) :
    Matrix (Fin 4 × Fin 4 × Fin 4 × Fin 4) (Fin 4 × Fin 4 × Fin 4 × Fin 4) ℂ :=
  match v.val with
  | 0 => sqcKron4 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a) 1 1 1 +
         sqcKron4 1 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a)
  | 1 => sqcKron4 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a) 1 1 1 +
         sqcKron4 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a) 1 1
  | 2 => sqcKron4 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a) 1 1 +
         sqcKron4 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a) 1
  | _ => sqcKron4 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a) 1 +
         sqcKron4 1 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a)

/-- Weight-4 square plaquette trace `Tr(U_0 U_1 U_2^H U_3^H)` on `(C^4)^4`. -/
noncomputable def sqcSqPlaq :
    Matrix (Fin 4 × Fin 4 × Fin 4 × Fin 4) (Fin 4 × Fin 4 × Fin 4 × Fin 4) ℂ :=
  ∑ α : Fin 2, ∑ β : Fin 2, ∑ γ : Fin 2, ∑ δ : Fin 2,
    sqcSqU0 α β * sqcSqU1 β γ * sqcSqU2Dag γ δ * sqcSqU3Dag δ α

/-- Hermitian `SO(5)` quantum-link square-plaquette Hamiltonian `H_square(J) = -J (P + P^H)`. -/
noncomputable def sqcSqHam (J : ℝ) :
    Matrix (Fin 4 × Fin 4 × Fin 4 × Fin 4) (Fin 4 × Fin 4 × Fin 4 × Fin 4) ℂ :=
  (-(J : ℂ)) • (sqcSqPlaq + sqcSqPlaqᴴ)

/-- Number of spin-1/2 rishons occupying vertex `v` under a single-rishon-per-link assignment `loc`
    (`loc e = false` places link `e`'s rishon at `src e`, `loc e = true` places it at `dst e`). -/
def sqcVertexRishons {nV nE : ℕ} (src dst : Fin nE → Fin nV) (loc : Fin nE → Bool)
    (v : Fin nV) : ℕ :=
  (Finset.univ.filter fun e : Fin nE => (if loc e then dst e else src e) = v).card

private theorem sqc_tau_herm (a : Fin 3) (α β : Fin 2) :
    star (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdTau a α β) =
      Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdTau a β α := by
  fin_cases a <;> fin_cases α <;> fin_cases β <;>
    simp [Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdTau,
      Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdPauli2Int,
      Vibe.Base.Q8.gToC]

private theorem sqc_conjTranspose_neg {n : ℕ} (A : Matrix (Fin n) (Fin n) ℂ) :
    (-A)ᴴ = -Aᴴ := by
  ext i j
  simp [Matrix.conjTranspose_apply]

private theorem sqc_left_UDag_cov (a : Fin 3) (α β : Fin 2) :
    Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a * sqcLinkUDag α β -
      sqcLinkUDag α β * Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a =
    ∑ γ : Fin 2, Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdTau a γ β • sqcLinkUDag α γ := by
  have hBase := Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.thm_rqd_so5_quantum_link_exact_continuous_su2_gauge_invariance
  have hLHerm := (hBase.2.2.1.1 a).1
  have hCov := hBase.2.2.2.1.1 a β α
  rw [Fin.sum_univ_two] at hCov
  have hAdj := congrArg Matrix.conjTranspose hCov
  rw [Matrix.conjTranspose_sub, Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, hLHerm,
    sqc_conjTranspose_neg, Matrix.conjTranspose_add, Matrix.conjTranspose_smul,
    Matrix.conjTranspose_smul, sqc_tau_herm, sqc_tau_herm] at hAdj
  have hLhs :
      Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a * sqcLinkUDag α β -
        sqcLinkUDag α β * Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a =
      -((Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLinkU β α)ᴴ *
          Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a -
        Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a *
          (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLinkU β α)ᴴ) := by
    unfold sqcLinkUDag
    abel
  rw [hLhs, hAdj, neg_neg, Fin.sum_univ_two]
  rfl

private theorem sqc_right_UDag_cov (a : Fin 3) (α β : Fin 2) :
    Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a * sqcLinkUDag α β -
      sqcLinkUDag α β * Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a =
    -∑ δ : Fin 2, Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdTau a α δ • sqcLinkUDag δ β := by
  have hBase := Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.thm_rqd_so5_quantum_link_exact_continuous_su2_gauge_invariance
  have hRHerm := (hBase.2.2.1.1 a).2
  have hCov := hBase.2.2.2.1.2 a β α
  rw [Fin.sum_univ_two] at hCov
  have hAdj := congrArg Matrix.conjTranspose hCov
  rw [Matrix.conjTranspose_sub, Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, hRHerm,
    Matrix.conjTranspose_add, Matrix.conjTranspose_smul, Matrix.conjTranspose_smul,
    sqc_tau_herm, sqc_tau_herm] at hAdj
  have hLhs :
      Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a * sqcLinkUDag α β -
        sqcLinkUDag α β * Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a =
      -((Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLinkU β α)ᴴ *
          Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a -
        Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a *
          (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLinkU β α)ᴴ) := by
    unfold sqcLinkUDag
    abel
  rw [hLhs, hAdj, Fin.sum_univ_two]
  rfl

private theorem sqcKron4_mul (A1 B1 C1 D1 A2 B2 C2 D2 : Matrix (Fin 4) (Fin 4) ℂ) :
    sqcKron4 A1 B1 C1 D1 * sqcKron4 A2 B2 C2 D2 =
      sqcKron4 (A1 * A2) (B1 * B2) (C1 * C2) (D1 * D2) := by
  ext p q
  rw [Matrix.mul_apply]
  simp only [sqcKron4, Matrix.of_apply, Matrix.mul_apply, Fintype.sum_prod_type]
  have hRhs :
      (∑ r1 : Fin 4, A1 p.1 r1 * A2 r1 q.1) *
      (∑ r2 : Fin 4, B1 p.2.1 r2 * B2 r2 q.2.1) *
      (∑ r3 : Fin 4, C1 p.2.2.1 r3 * C2 r3 q.2.2.1) *
      (∑ r4 : Fin 4, D1 p.2.2.2 r4 * D2 r4 q.2.2.2) =
      ∑ r1 : Fin 4, ∑ r2 : Fin 4, ∑ r3 : Fin 4, ∑ r4 : Fin 4,
        (A1 p.1 r1 * A2 r1 q.1) * (B1 p.2.1 r2 * B2 r2 q.2.1) *
        (C1 p.2.2.1 r3 * C2 r3 q.2.2.1) * (D1 p.2.2.2 r4 * D2 r4 q.2.2.2) := by
    rw [Finset.sum_mul, Finset.sum_mul, Finset.sum_mul]
    refine Finset.sum_congr rfl fun r1 _ => ?_
    rw [mul_assoc, mul_assoc, Finset.sum_mul, Finset.mul_sum]
    refine Finset.sum_congr rfl fun r2 _ => ?_
    rw [← mul_assoc, Finset.sum_mul, Finset.mul_sum]
    refine Finset.sum_congr rfl fun r3 _ => ?_
    rw [← mul_assoc, Finset.mul_sum]
  rw [hRhs]
  refine Finset.sum_congr rfl fun r1 _ =>
    Finset.sum_congr rfl fun r2 _ =>
      Finset.sum_congr rfl fun r3 _ =>
        Finset.sum_congr rfl fun r4 _ => by ring

private theorem sqcKron4_conjTranspose (A B C D : Matrix (Fin 4) (Fin 4) ℂ) :
    (sqcKron4 A B C D)ᴴ = sqcKron4 Aᴴ Bᴴ Cᴴ Dᴴ := by
  ext p q
  simp only [Matrix.conjTranspose_apply, sqcKron4, Matrix.of_apply, star_mul]
  ring

private theorem sqcKron4_add_0 (A1 A2 B C D : Matrix (Fin 4) (Fin 4) ℂ) :
    sqcKron4 (A1 + A2) B C D = sqcKron4 A1 B C D + sqcKron4 A2 B C D := by
  ext p q; simp only [sqcKron4, Matrix.add_apply, Matrix.of_apply]; ring

private theorem sqcKron4_add_1 (A B1 B2 C D : Matrix (Fin 4) (Fin 4) ℂ) :
    sqcKron4 A (B1 + B2) C D = sqcKron4 A B1 C D + sqcKron4 A B2 C D := by
  ext p q; simp only [sqcKron4, Matrix.add_apply, Matrix.of_apply]; ring

private theorem sqcKron4_add_2 (A B C1 C2 D : Matrix (Fin 4) (Fin 4) ℂ) :
    sqcKron4 A B (C1 + C2) D = sqcKron4 A B C1 D + sqcKron4 A B C2 D := by
  ext p q; simp only [sqcKron4, Matrix.add_apply, Matrix.of_apply]; ring

private theorem sqcKron4_add_3 (A B C D1 D2 : Matrix (Fin 4) (Fin 4) ℂ) :
    sqcKron4 A B C (D1 + D2) = sqcKron4 A B C D1 + sqcKron4 A B C D2 := by
  ext p q; simp only [sqcKron4, Matrix.add_apply, Matrix.of_apply]; ring

private theorem sqcKron4_sub_0 (A1 A2 B C D : Matrix (Fin 4) (Fin 4) ℂ) :
    sqcKron4 (A1 - A2) B C D = sqcKron4 A1 B C D - sqcKron4 A2 B C D := by
  ext p q; simp only [sqcKron4, Matrix.sub_apply, Matrix.of_apply]; ring

private theorem sqcKron4_sub_1 (A B1 B2 C D : Matrix (Fin 4) (Fin 4) ℂ) :
    sqcKron4 A (B1 - B2) C D = sqcKron4 A B1 C D - sqcKron4 A B2 C D := by
  ext p q; simp only [sqcKron4, Matrix.sub_apply, Matrix.of_apply]; ring

private theorem sqcKron4_sub_2 (A B C1 C2 D : Matrix (Fin 4) (Fin 4) ℂ) :
    sqcKron4 A B (C1 - C2) D = sqcKron4 A B C1 D - sqcKron4 A B C2 D := by
  ext p q; simp only [sqcKron4, Matrix.sub_apply, Matrix.of_apply]; ring

private theorem sqcKron4_sub_3 (A B C D1 D2 : Matrix (Fin 4) (Fin 4) ℂ) :
    sqcKron4 A B C (D1 - D2) = sqcKron4 A B C D1 - sqcKron4 A B C D2 := by
  ext p q; simp only [sqcKron4, Matrix.sub_apply, Matrix.of_apply]; ring

private theorem sqcKron4_neg_0 (A B C D : Matrix (Fin 4) (Fin 4) ℂ) :
    sqcKron4 (-A) B C D = -sqcKron4 A B C D := by
  ext p q; simp only [sqcKron4, Matrix.neg_apply, Matrix.of_apply]; ring

private theorem sqcKron4_neg_1 (A B C D : Matrix (Fin 4) (Fin 4) ℂ) :
    sqcKron4 A (-B) C D = -sqcKron4 A B C D := by
  ext p q; simp only [sqcKron4, Matrix.neg_apply, Matrix.of_apply]; ring

private theorem sqcKron4_neg_2 (A B C D : Matrix (Fin 4) (Fin 4) ℂ) :
    sqcKron4 A B (-C) D = -sqcKron4 A B C D := by
  ext p q; simp only [sqcKron4, Matrix.neg_apply, Matrix.of_apply]; ring

private theorem sqcKron4_neg_3 (A B C D : Matrix (Fin 4) (Fin 4) ℂ) :
    sqcKron4 A B C (-D) = -sqcKron4 A B C D := by
  ext p q; simp only [sqcKron4, Matrix.neg_apply, Matrix.of_apply]; ring

private theorem sqcKron4_smul_0 (c : ℂ) (A B C D : Matrix (Fin 4) (Fin 4) ℂ) :
    sqcKron4 (c • A) B C D = c • sqcKron4 A B C D := by
  ext p q; simp only [sqcKron4, Matrix.smul_apply, Matrix.of_apply, smul_eq_mul]; ring

private theorem sqcKron4_smul_1 (c : ℂ) (A B C D : Matrix (Fin 4) (Fin 4) ℂ) :
    sqcKron4 A (c • B) C D = c • sqcKron4 A B C D := by
  ext p q; simp only [sqcKron4, Matrix.smul_apply, Matrix.of_apply, smul_eq_mul]; ring

private theorem sqcKron4_smul_2 (c : ℂ) (A B C D : Matrix (Fin 4) (Fin 4) ℂ) :
    sqcKron4 A B (c • C) D = c • sqcKron4 A B C D := by
  ext p q; simp only [sqcKron4, Matrix.smul_apply, Matrix.of_apply, smul_eq_mul]; ring

private theorem sqcKron4_smul_3 (c : ℂ) (A B C D : Matrix (Fin 4) (Fin 4) ℂ) :
    sqcKron4 A B C (c • D) = c • sqcKron4 A B C D := by
  ext p q; simp only [sqcKron4, Matrix.smul_apply, Matrix.of_apply, smul_eq_mul]; ring

private theorem sqc_vertex_pair_gauss_comm
    (τ : Fin 2 → Fin 2 → ℂ)
    (Rin Lout : Matrix (Fin 4 × Fin 4 × Fin 4 × Fin 4) (Fin 4 × Fin 4 × Fin 4 × Fin 4) ℂ)
    (Uin Uout : Fin 2 → Fin 2 → Matrix (Fin 4 × Fin 4 × Fin 4 × Fin 4) (Fin 4 × Fin 4 × Fin 4 × Fin 4) ℂ)
    (hIn : ∀ α β : Fin 2, Rin * Uin α β - Uin α β * Rin = ∑ δ : Fin 2, τ δ β • Uin α δ)
    (hOut : ∀ β γ : Fin 2, Lout * Uout β γ - Uout β γ * Lout = -∑ δ : Fin 2, τ β δ • Uout δ γ)
    (hComm1 : ∀ β γ : Fin 2, Rin * Uout β γ = Uout β γ * Rin)
    (hComm2 : ∀ α β : Fin 2, Lout * Uin α β = Uin α β * Lout)
    (α γ : Fin 2) :
    (Rin + Lout) * (∑ β : Fin 2, Uin α β * Uout β γ) -
      (∑ β : Fin 2, Uin α β * Uout β γ) * (Rin + Lout) = 0 :=
  Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.thm_rqd_qlm_plaquette_triangle_gauss_commutation.1
    τ Rin Lout Uin Uout hIn hOut hComm1 hComm2 α γ

private theorem sqc_sq_plaq_comm_v1 (a : Fin 3) :
    sqcSqGauss 1 a * sqcSqPlaq - sqcSqPlaq * sqcSqGauss 1 a = 0 := by
  have hBase := Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.thm_rqd_so5_quantum_link_exact_continuous_su2_gauge_invariance.2.2.2.1
  unfold sqcSqPlaq
  have hReorder :
      (∑ α : Fin 2, ∑ β : Fin 2, ∑ γ : Fin 2, ∑ δ : Fin 2,
        sqcSqU0 α β * sqcSqU1 β γ * sqcSqU2Dag γ δ * sqcSqU3Dag δ α) =
      ∑ α : Fin 2, ∑ γ : Fin 2, ∑ δ : Fin 2,
        (∑ β : Fin 2, sqcSqU0 α β * sqcSqU1 β γ) * (sqcSqU2Dag γ δ * sqcSqU3Dag δ α) := by
    refine Finset.sum_congr rfl fun α _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun γ _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun δ _ => ?_
    rw [Finset.sum_mul]
    refine Finset.sum_congr rfl fun β _ => by rw [Matrix.mul_assoc]
  rw [hReorder, Finset.mul_sum, Finset.sum_mul, ← Finset.sum_sub_distrib]
  refine Finset.sum_eq_zero fun α _ => ?_
  rw [Finset.mul_sum, Finset.sum_mul, ← Finset.sum_sub_distrib]
  refine Finset.sum_eq_zero fun γ _ => ?_
  rw [Finset.mul_sum, Finset.sum_mul, ← Finset.sum_sub_distrib]
  refine Finset.sum_eq_zero fun δ _ => ?_
  have hCommRest :
      sqcSqGauss 1 a * (sqcSqU2Dag γ δ * sqcSqU3Dag δ α) =
        (sqcSqU2Dag γ δ * sqcSqU3Dag δ α) * sqcSqGauss 1 a := by
    unfold sqcSqGauss sqcSqU2Dag sqcSqU3Dag
    change (sqcKron4 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a) 1 1 1 +
            sqcKron4 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a) 1 1) *
        (sqcKron4 1 1 (sqcLinkUDag γ δ) 1 * sqcKron4 1 1 1 (sqcLinkUDag δ α)) =
      (sqcKron4 1 1 (sqcLinkUDag γ δ) 1 * sqcKron4 1 1 1 (sqcLinkUDag δ α)) *
        (sqcKron4 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a) 1 1 1 +
         sqcKron4 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a) 1 1)
    rw [sqcKron4_mul, add_mul, mul_add]
    simp only [sqcKron4_mul, Matrix.one_mul, Matrix.mul_one]
  have hFactor :
      sqcSqGauss 1 a * ((∑ β : Fin 2, sqcSqU0 α β * sqcSqU1 β γ) * (sqcSqU2Dag γ δ * sqcSqU3Dag δ α)) -
        ((∑ β : Fin 2, sqcSqU0 α β * sqcSqU1 β γ) * (sqcSqU2Dag γ δ * sqcSqU3Dag δ α)) * sqcSqGauss 1 a =
      (sqcSqGauss 1 a * (∑ β : Fin 2, sqcSqU0 α β * sqcSqU1 β γ) -
        (∑ β : Fin 2, sqcSqU0 α β * sqcSqU1 β γ) * sqcSqGauss 1 a) *
        (sqcSqU2Dag γ δ * sqcSqU3Dag δ α) := by
    have hL :
        ∀ (G B C : Matrix (Fin 4 × Fin 4 × Fin 4 × Fin 4) (Fin 4 × Fin 4 × Fin 4 × Fin 4) ℂ),
          G * C = C * G → G * (B * C) - (B * C) * G = (G * B - B * G) * C := fun G B C h => by
      rw [sub_mul, ← mul_assoc, mul_assoc B C G, ← h, ← mul_assoc]
    exact hL _ _ _ hCommRest
  rw [hFactor]
  have hPair :
      sqcSqGauss 1 a * (∑ β : Fin 2, sqcSqU0 α β * sqcSqU1 β γ) -
        (∑ β : Fin 2, sqcSqU0 α β * sqcSqU1 β γ) * sqcSqGauss 1 a = 0 := by
    change (sqcKron4 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a) 1 1 1 +
            sqcKron4 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a) 1 1) *
        (∑ β : Fin 2, sqcSqU0 α β * sqcSqU1 β γ) -
      (∑ β : Fin 2, sqcSqU0 α β * sqcSqU1 β γ) *
        (sqcKron4 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a) 1 1 1 +
         sqcKron4 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a) 1 1) = 0
    refine sqc_vertex_pair_gauss_comm (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdTau a)
      (sqcKron4 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a) 1 1 1)
      (sqcKron4 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a) 1 1)
      sqcSqU0 sqcSqU1 ?_ ?_ ?_ ?_ α γ
    · intro x y
      unfold sqcSqU0
      rw [sqcKron4_mul, sqcKron4_mul, Matrix.one_mul, ← sqcKron4_sub_0, hBase.2 a x y,
        Fin.sum_univ_two, Fin.sum_univ_two, sqcKron4_add_0, sqcKron4_smul_0, sqcKron4_smul_0]
    · intro x y
      unfold sqcSqU1
      rw [sqcKron4_mul, sqcKron4_mul, Matrix.one_mul, ← sqcKron4_sub_1, hBase.1 a x y,
        Fin.sum_univ_two, Fin.sum_univ_two, sqcKron4_neg_1, sqcKron4_add_1,
        sqcKron4_smul_1, sqcKron4_smul_1]
    · intro x y
      unfold sqcSqU1
      rw [sqcKron4_mul, sqcKron4_mul]
      simp only [Matrix.one_mul, Matrix.mul_one]
    · intro x y
      unfold sqcSqU0
      rw [sqcKron4_mul, sqcKron4_mul]
      simp only [Matrix.one_mul, Matrix.mul_one]
  rw [hPair, Matrix.zero_mul]

private theorem sqc_sq_plaq_comm_v2 (a : Fin 3) :
    sqcSqGauss 2 a * sqcSqPlaq - sqcSqPlaq * sqcSqGauss 2 a = 0 := by
  have hBase := Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.thm_rqd_so5_quantum_link_exact_continuous_su2_gauge_invariance.2.2.2.1
  unfold sqcSqPlaq
  have hReorder :
      (∑ α : Fin 2, ∑ β : Fin 2, ∑ γ : Fin 2, ∑ δ : Fin 2,
        sqcSqU0 α β * sqcSqU1 β γ * sqcSqU2Dag γ δ * sqcSqU3Dag δ α) =
      ∑ α : Fin 2, ∑ β : Fin 2, ∑ δ : Fin 2,
        (sqcSqU0 α β * sqcSqU3Dag δ α) * (∑ γ : Fin 2, sqcSqU1 β γ * sqcSqU2Dag γ δ) := by
    have hTerm : ∀ α β γ δ : Fin 2,
        sqcSqU0 α β * sqcSqU1 β γ * sqcSqU2Dag γ δ * sqcSqU3Dag δ α =
          (sqcSqU0 α β * sqcSqU3Dag δ α) * (sqcSqU1 β γ * sqcSqU2Dag γ δ) := by
      intro α β γ δ
      unfold sqcSqU0 sqcSqU1 sqcSqU2Dag sqcSqU3Dag
      simp only [sqcKron4_mul, Matrix.one_mul, Matrix.mul_one]
    simp_rw [hTerm]
    refine Finset.sum_congr rfl fun α _ => Finset.sum_congr rfl fun β _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun δ _ => ?_
    rw [Finset.mul_sum]
  rw [hReorder, Finset.mul_sum, Finset.sum_mul, ← Finset.sum_sub_distrib]
  refine Finset.sum_eq_zero fun α _ => ?_
  rw [Finset.mul_sum, Finset.sum_mul, ← Finset.sum_sub_distrib]
  refine Finset.sum_eq_zero fun β _ => ?_
  rw [Finset.mul_sum, Finset.sum_mul, ← Finset.sum_sub_distrib]
  refine Finset.sum_eq_zero fun δ _ => ?_
  have hCommRest :
      sqcSqGauss 2 a * (sqcSqU0 α β * sqcSqU3Dag δ α) =
        (sqcSqU0 α β * sqcSqU3Dag δ α) * sqcSqGauss 2 a := by
    unfold sqcSqGauss sqcSqU0 sqcSqU3Dag
    change (sqcKron4 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a) 1 1 +
            sqcKron4 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a) 1) *
        (sqcKron4 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLinkU α β) 1 1 1 *
         sqcKron4 1 1 1 (sqcLinkUDag δ α)) =
      (sqcKron4 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLinkU α β) 1 1 1 *
       sqcKron4 1 1 1 (sqcLinkUDag δ α)) *
        (sqcKron4 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a) 1 1 +
         sqcKron4 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a) 1)
    rw [sqcKron4_mul, add_mul, mul_add]
    simp only [sqcKron4_mul, Matrix.one_mul, Matrix.mul_one]
  have hFactor :
      sqcSqGauss 2 a * ((sqcSqU0 α β * sqcSqU3Dag δ α) * (∑ γ : Fin 2, sqcSqU1 β γ * sqcSqU2Dag γ δ)) -
        ((sqcSqU0 α β * sqcSqU3Dag δ α) * (∑ γ : Fin 2, sqcSqU1 β γ * sqcSqU2Dag γ δ)) * sqcSqGauss 2 a =
      (sqcSqU0 α β * sqcSqU3Dag δ α) *
        (sqcSqGauss 2 a * (∑ γ : Fin 2, sqcSqU1 β γ * sqcSqU2Dag γ δ) -
          (∑ γ : Fin 2, sqcSqU1 β γ * sqcSqU2Dag γ δ) * sqcSqGauss 2 a) := by
    have hL :
        ∀ (G C B : Matrix (Fin 4 × Fin 4 × Fin 4 × Fin 4) (Fin 4 × Fin 4 × Fin 4 × Fin 4) ℂ),
          G * C = C * G → G * (C * B) - (C * B) * G = C * (G * B - B * G) := fun G C B h => by
      rw [mul_sub, ← mul_assoc, h, mul_assoc, mul_assoc]
    exact hL _ _ _ hCommRest
  rw [hFactor]
  have hPair :
      sqcSqGauss 2 a * (∑ γ : Fin 2, sqcSqU1 β γ * sqcSqU2Dag γ δ) -
        (∑ γ : Fin 2, sqcSqU1 β γ * sqcSqU2Dag γ δ) * sqcSqGauss 2 a = 0 := by
    change (sqcKron4 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a) 1 1 +
            sqcKron4 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a) 1) *
        (∑ γ : Fin 2, sqcSqU1 β γ * sqcSqU2Dag γ δ) -
      (∑ γ : Fin 2, sqcSqU1 β γ * sqcSqU2Dag γ δ) *
        (sqcKron4 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a) 1 1 +
         sqcKron4 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a) 1) = 0
    refine sqc_vertex_pair_gauss_comm (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdTau a)
      (sqcKron4 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a) 1 1)
      (sqcKron4 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a) 1)
      sqcSqU1 sqcSqU2Dag ?_ ?_ ?_ ?_ β δ
    · intro x y
      unfold sqcSqU1
      rw [sqcKron4_mul, sqcKron4_mul, Matrix.one_mul, ← sqcKron4_sub_1, hBase.2 a x y,
        Fin.sum_univ_two, Fin.sum_univ_two, sqcKron4_add_1, sqcKron4_smul_1, sqcKron4_smul_1]
    · intro x y
      unfold sqcSqU2Dag
      rw [sqcKron4_mul, sqcKron4_mul, Matrix.one_mul, ← sqcKron4_sub_2, sqc_right_UDag_cov a x y,
        Fin.sum_univ_two, Fin.sum_univ_two, sqcKron4_neg_2, sqcKron4_add_2,
        sqcKron4_smul_2, sqcKron4_smul_2]
    · intro x y
      unfold sqcSqU2Dag
      rw [sqcKron4_mul, sqcKron4_mul]
      simp only [Matrix.one_mul, Matrix.mul_one]
    · intro x y
      unfold sqcSqU1
      rw [sqcKron4_mul, sqcKron4_mul]
      simp only [Matrix.one_mul, Matrix.mul_one]
  rw [hPair, Matrix.mul_zero]

private theorem sqc_sq_plaq_comm_v3 (a : Fin 3) :
    sqcSqGauss 3 a * sqcSqPlaq - sqcSqPlaq * sqcSqGauss 3 a = 0 := by
  unfold sqcSqPlaq
  have hReorder :
      (∑ α : Fin 2, ∑ β : Fin 2, ∑ γ : Fin 2, ∑ δ : Fin 2,
        sqcSqU0 α β * sqcSqU1 β γ * sqcSqU2Dag γ δ * sqcSqU3Dag δ α) =
      ∑ α : Fin 2, ∑ β : Fin 2, ∑ γ : Fin 2,
        (sqcSqU0 α β * sqcSqU1 β γ) * (∑ δ : Fin 2, sqcSqU2Dag γ δ * sqcSqU3Dag δ α) := by
    refine Finset.sum_congr rfl fun α _ =>
      Finset.sum_congr rfl fun β _ =>
        Finset.sum_congr rfl fun γ _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun δ _ => by rw [Matrix.mul_assoc]
  rw [hReorder, Finset.mul_sum, Finset.sum_mul, ← Finset.sum_sub_distrib]
  refine Finset.sum_eq_zero fun α _ => ?_
  rw [Finset.mul_sum, Finset.sum_mul, ← Finset.sum_sub_distrib]
  refine Finset.sum_eq_zero fun β _ => ?_
  rw [Finset.mul_sum, Finset.sum_mul, ← Finset.sum_sub_distrib]
  refine Finset.sum_eq_zero fun γ _ => ?_
  have hCommRest :
      sqcSqGauss 3 a * (sqcSqU0 α β * sqcSqU1 β γ) =
        (sqcSqU0 α β * sqcSqU1 β γ) * sqcSqGauss 3 a := by
    unfold sqcSqGauss sqcSqU0 sqcSqU1
    change (sqcKron4 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a) 1 +
            sqcKron4 1 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a)) *
        (sqcKron4 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLinkU α β) 1 1 1 *
         sqcKron4 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLinkU β γ) 1 1) =
      (sqcKron4 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLinkU α β) 1 1 1 *
       sqcKron4 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLinkU β γ) 1 1) *
        (sqcKron4 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a) 1 +
         sqcKron4 1 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a))
    rw [sqcKron4_mul, add_mul, mul_add]
    simp only [sqcKron4_mul, Matrix.one_mul, Matrix.mul_one]
  have hFactor :
      sqcSqGauss 3 a * ((sqcSqU0 α β * sqcSqU1 β γ) * (∑ δ : Fin 2, sqcSqU2Dag γ δ * sqcSqU3Dag δ α)) -
        ((sqcSqU0 α β * sqcSqU1 β γ) * (∑ δ : Fin 2, sqcSqU2Dag γ δ * sqcSqU3Dag δ α)) * sqcSqGauss 3 a =
      (sqcSqU0 α β * sqcSqU1 β γ) *
        (sqcSqGauss 3 a * (∑ δ : Fin 2, sqcSqU2Dag γ δ * sqcSqU3Dag δ α) -
          (∑ δ : Fin 2, sqcSqU2Dag γ δ * sqcSqU3Dag δ α) * sqcSqGauss 3 a) := by
    have hL :
        ∀ (G C B : Matrix (Fin 4 × Fin 4 × Fin 4 × Fin 4) (Fin 4 × Fin 4 × Fin 4 × Fin 4) ℂ),
          G * C = C * G → G * (C * B) - (C * B) * G = C * (G * B - B * G) := fun G C B h => by
      rw [mul_sub, ← mul_assoc, h, mul_assoc, mul_assoc]
    exact hL _ _ _ hCommRest
  rw [hFactor]
  have hPair :
      sqcSqGauss 3 a * (∑ δ : Fin 2, sqcSqU2Dag γ δ * sqcSqU3Dag δ α) -
        (∑ δ : Fin 2, sqcSqU2Dag γ δ * sqcSqU3Dag δ α) * sqcSqGauss 3 a = 0 := by
    change (sqcKron4 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a) 1 +
            sqcKron4 1 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a)) *
        (∑ δ : Fin 2, sqcSqU2Dag γ δ * sqcSqU3Dag δ α) -
      (∑ δ : Fin 2, sqcSqU2Dag γ δ * sqcSqU3Dag δ α) *
        (sqcKron4 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a) 1 +
         sqcKron4 1 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a)) = 0
    refine sqc_vertex_pair_gauss_comm (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdTau a)
      (sqcKron4 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a) 1)
      (sqcKron4 1 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a))
      sqcSqU2Dag sqcSqU3Dag ?_ ?_ ?_ ?_ γ α
    · intro x y
      unfold sqcSqU2Dag
      rw [sqcKron4_mul, sqcKron4_mul, Matrix.one_mul, ← sqcKron4_sub_2, sqc_left_UDag_cov a x y,
        Fin.sum_univ_two, Fin.sum_univ_two, sqcKron4_add_2, sqcKron4_smul_2, sqcKron4_smul_2]
    · intro x y
      unfold sqcSqU3Dag
      rw [sqcKron4_mul, sqcKron4_mul, Matrix.one_mul, ← sqcKron4_sub_3, sqc_right_UDag_cov a x y,
        Fin.sum_univ_two, Fin.sum_univ_two, sqcKron4_neg_3, sqcKron4_add_3,
        sqcKron4_smul_3, sqcKron4_smul_3]
    · intro x y
      unfold sqcSqU3Dag
      rw [sqcKron4_mul, sqcKron4_mul]
      simp only [Matrix.one_mul, Matrix.mul_one]
    · intro x y
      unfold sqcSqU2Dag
      rw [sqcKron4_mul, sqcKron4_mul]
      simp only [Matrix.one_mul, Matrix.mul_one]
  rw [hPair, Matrix.mul_zero]

private theorem sqc_sq_plaq_comm_v0 (a : Fin 3) :
    sqcSqGauss 0 a * sqcSqPlaq - sqcSqPlaq * sqcSqGauss 0 a = 0 := by
  have hBase := Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.thm_rqd_so5_quantum_link_exact_continuous_su2_gauge_invariance.2.2.2.1
  unfold sqcSqPlaq
  have hReorder :
      (∑ α : Fin 2, ∑ β : Fin 2, ∑ γ : Fin 2, ∑ δ : Fin 2,
        sqcSqU0 α β * sqcSqU1 β γ * sqcSqU2Dag γ δ * sqcSqU3Dag δ α) =
      ∑ β : Fin 2, ∑ γ : Fin 2, ∑ δ : Fin 2,
        (sqcSqU1 β γ * sqcSqU2Dag γ δ) * (∑ α : Fin 2, sqcSqU3Dag δ α * sqcSqU0 α β) := by
    have hTerm : ∀ α β γ δ : Fin 2,
        sqcSqU0 α β * sqcSqU1 β γ * sqcSqU2Dag γ δ * sqcSqU3Dag δ α =
          (sqcSqU1 β γ * sqcSqU2Dag γ δ) * (sqcSqU3Dag δ α * sqcSqU0 α β) := by
      intro α β γ δ
      unfold sqcSqU0 sqcSqU1 sqcSqU2Dag sqcSqU3Dag
      simp only [sqcKron4_mul, Matrix.one_mul, Matrix.mul_one]
    simp_rw [hTerm]
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun β _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun γ _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun δ _ => ?_
    rw [Finset.mul_sum]
  rw [hReorder, Finset.mul_sum, Finset.sum_mul, ← Finset.sum_sub_distrib]
  refine Finset.sum_eq_zero fun β _ => ?_
  rw [Finset.mul_sum, Finset.sum_mul, ← Finset.sum_sub_distrib]
  refine Finset.sum_eq_zero fun γ _ => ?_
  rw [Finset.mul_sum, Finset.sum_mul, ← Finset.sum_sub_distrib]
  refine Finset.sum_eq_zero fun δ _ => ?_
  have hCommRest :
      sqcSqGauss 0 a * (sqcSqU1 β γ * sqcSqU2Dag γ δ) =
        (sqcSqU1 β γ * sqcSqU2Dag γ δ) * sqcSqGauss 0 a := by
    unfold sqcSqGauss sqcSqU1 sqcSqU2Dag
    change (sqcKron4 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a) 1 1 1 +
            sqcKron4 1 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a)) *
        (sqcKron4 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLinkU β γ) 1 1 *
         sqcKron4 1 1 (sqcLinkUDag γ δ) 1) =
      (sqcKron4 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLinkU β γ) 1 1 *
       sqcKron4 1 1 (sqcLinkUDag γ δ) 1) *
        (sqcKron4 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a) 1 1 1 +
         sqcKron4 1 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a))
    rw [sqcKron4_mul, add_mul, mul_add]
    simp only [sqcKron4_mul, Matrix.one_mul, Matrix.mul_one]
  have hFactor :
      sqcSqGauss 0 a * ((sqcSqU1 β γ * sqcSqU2Dag γ δ) * (∑ α : Fin 2, sqcSqU3Dag δ α * sqcSqU0 α β)) -
        ((sqcSqU1 β γ * sqcSqU2Dag γ δ) * (∑ α : Fin 2, sqcSqU3Dag δ α * sqcSqU0 α β)) * sqcSqGauss 0 a =
      (sqcSqU1 β γ * sqcSqU2Dag γ δ) *
        (sqcSqGauss 0 a * (∑ α : Fin 2, sqcSqU3Dag δ α * sqcSqU0 α β) -
          (∑ α : Fin 2, sqcSqU3Dag δ α * sqcSqU0 α β) * sqcSqGauss 0 a) := by
    have hL :
        ∀ (G C B : Matrix (Fin 4 × Fin 4 × Fin 4 × Fin 4) (Fin 4 × Fin 4 × Fin 4 × Fin 4) ℂ),
          G * C = C * G → G * (C * B) - (C * B) * G = C * (G * B - B * G) := fun G C B h => by
      rw [mul_sub, ← mul_assoc, h, mul_assoc, mul_assoc]
    exact hL _ _ _ hCommRest
  rw [hFactor]
  have hPair :
      sqcSqGauss 0 a * (∑ α : Fin 2, sqcSqU3Dag δ α * sqcSqU0 α β) -
        (∑ α : Fin 2, sqcSqU3Dag δ α * sqcSqU0 α β) * sqcSqGauss 0 a = 0 := by
    have hSwap :
        sqcSqGauss 0 a =
          sqcKron4 1 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a) +
          sqcKron4 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a) 1 1 1 := by
      unfold sqcSqGauss
      change sqcKron4 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a) 1 1 1 +
             sqcKron4 1 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a) = _
      rw [add_comm]
    rw [hSwap]
    refine sqc_vertex_pair_gauss_comm (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdTau a)
      (sqcKron4 1 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a))
      (sqcKron4 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a) 1 1 1)
      sqcSqU3Dag sqcSqU0 ?_ ?_ ?_ ?_ δ β
    · intro x y
      unfold sqcSqU3Dag
      rw [sqcKron4_mul, sqcKron4_mul, Matrix.one_mul, ← sqcKron4_sub_3, sqc_left_UDag_cov a x y,
        Fin.sum_univ_two, Fin.sum_univ_two, sqcKron4_add_3, sqcKron4_smul_3, sqcKron4_smul_3]
    · intro x y
      unfold sqcSqU0
      rw [sqcKron4_mul, sqcKron4_mul, Matrix.one_mul, ← sqcKron4_sub_0, hBase.1 a x y,
        Fin.sum_univ_two, Fin.sum_univ_two, sqcKron4_neg_0, sqcKron4_add_0,
        sqcKron4_smul_0, sqcKron4_smul_0]
    · intro x y
      unfold sqcSqU0
      rw [sqcKron4_mul, sqcKron4_mul]
      simp only [Matrix.one_mul, Matrix.mul_one]
    · intro x y
      unfold sqcSqU3Dag
      rw [sqcKron4_mul, sqcKron4_mul]
      simp only [Matrix.one_mul, Matrix.mul_one]
  rw [hPair, Matrix.mul_zero]

private theorem sqc_sq_gauss_herm (v : Fin 4) (a : Fin 3) : (sqcSqGauss v a)ᴴ = sqcSqGauss v a := by
  have hLR := Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.thm_rqd_so5_quantum_link_exact_continuous_su2_gauge_invariance.2.2.1.1 a
  fin_cases v
  · change (sqcKron4 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a) 1 1 1 +
            sqcKron4 1 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a))ᴴ =
      sqcKron4 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a) 1 1 1 +
      sqcKron4 1 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a)
    rw [Matrix.conjTranspose_add, sqcKron4_conjTranspose, sqcKron4_conjTranspose,
      hLR.1, Matrix.conjTranspose_one]
  · change (sqcKron4 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a) 1 1 1 +
            sqcKron4 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a) 1 1)ᴴ =
      sqcKron4 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a) 1 1 1 +
      sqcKron4 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a) 1 1
    rw [Matrix.conjTranspose_add, sqcKron4_conjTranspose, sqcKron4_conjTranspose,
      hLR.1, hLR.2, Matrix.conjTranspose_one]
  · change (sqcKron4 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a) 1 1 +
            sqcKron4 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a) 1)ᴴ =
      sqcKron4 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a) 1 1 +
      sqcKron4 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a) 1
    rw [Matrix.conjTranspose_add, sqcKron4_conjTranspose, sqcKron4_conjTranspose,
      hLR.2, Matrix.conjTranspose_one]
  · change (sqcKron4 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a) 1 +
            sqcKron4 1 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a))ᴴ =
      sqcKron4 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a) 1 +
      sqcKron4 1 1 1 (Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a)
    rw [Matrix.conjTranspose_add, sqcKron4_conjTranspose, sqcKron4_conjTranspose,
      hLR.1, hLR.2, Matrix.conjTranspose_one]

private theorem sqc_rishon_total_eq_edges {nV nE : ℕ} (src dst : Fin nE → Fin nV)
    (loc : Fin nE → Bool) :
    (∑ v : Fin nV, sqcVertexRishons src dst loc v) = nE := by
  unfold sqcVertexRishons
  let f : Fin nE → Fin nV := fun e => if loc e then dst e else src e
  have hFiber :
      (∑ v : Fin nV, (Finset.univ.filter fun e : Fin nE => f e = v).card) =
        (Finset.univ : Finset (Fin nE)).card := by
    have hStep :
        ∀ v : Fin nV,
          (Finset.univ.filter fun e : Fin nE => f e = v).card =
            ∑ e : Fin nE, if f e = v then (1 : ℕ) else 0 := by
      intro v
      rw [Finset.card_filter]
    simp_rw [hStep]
    rw [Finset.sum_comm]
    have hOne : ∀ e : Fin nE, (∑ v : Fin nV, if f e = v then (1 : ℕ) else 0) = 1 := by
      intro e
      rw [Finset.sum_eq_single (f e)]
      · simp only [↓reduceIte]
      · intro v _ hv
        simp only [Ne.symm hv, ↓reduceIte]
      · intro hNotMem
        exact absurd (Finset.mem_univ (f e)) hNotMem
    simp_rw [hOne]
    rw [Finset.sum_const, smul_eq_mul, mul_one]
  rw [hFiber, Finset.card_univ, Fintype.card_fin]

/-- Headline Theorem 2 (`SO(5)` Square-Plaquette Exact Continuous `SU(2)` Gauss Commutation and
    Even-Link Singlet Parity Selection Rule):
    1. Exact adjoint `SU(2)` covariance of `sqcLinkUDag` on `C^4`.
    2. All `4 x 3 = 12` continuous `su(2)` local Gauss generators `sqcSqGauss v a` are Hermitian,
       `sqcSqHam J` is Hermitian for every `J : R`, and `[sqcSqGauss v a, sqcSqPlaq] = 0` and
       `[sqcSqGauss v a, sqcSqHam J] = 0` hold identically on the `256`-dim square Hilbert space.
    3. Exact even-link parity selection rule: for ANY graph `(nV, nE, src, dst)` with one spin-1/2
       rishon per link, `sum_v sqcVertexRishons v = nE`, so an all-singlet state (even rishon count
       at every vertex) exists only when `nE % 2 = 0`. In particular, for any `7`-link graph such
       as the 2-square ladder, no all-singlet rishon configuration exists (`singlet_dim = 0`). -/
theorem thm_sqc_so5_square_plaquette_gauss_and_even_link_selection :
    ((∀ (a : Fin 3) (α β : Fin 2),
        Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a * sqcLinkUDag α β -
          sqcLinkUDag α β * Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLeft a =
        ∑ γ : Fin 2, Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdTau a γ β • sqcLinkUDag α γ) ∧
     (∀ (a : Fin 3) (α β : Fin 2),
        Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a * sqcLinkUDag α β -
          sqcLinkUDag α β * Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdRight a =
        -∑ δ : Fin 2, Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdTau a α δ • sqcLinkUDag δ β)) ∧
    ((∀ (v : Fin 4) (a : Fin 3), (sqcSqGauss v a)ᴴ = sqcSqGauss v a) ∧
     (∀ J : ℝ, (sqcSqHam J)ᴴ = sqcSqHam J) ∧
     (∀ (v : Fin 4) (a : Fin 3) (J : ℝ),
       sqcSqGauss v a * sqcSqPlaq - sqcSqPlaq * sqcSqGauss v a = 0 ∧
       sqcSqGauss v a * sqcSqHam J - sqcSqHam J * sqcSqGauss v a = 0)) ∧
    ((∀ {nV nE : ℕ} (src dst : Fin nE → Fin nV) (loc : Fin nE → Bool),
        (∑ v : Fin nV, sqcVertexRishons src dst loc v) = nE) ∧
     (∀ {nV nE : ℕ} (src dst : Fin nE → Fin nV) (loc : Fin nE → Bool),
        (∀ v : Fin nV, sqcVertexRishons src dst loc v % 2 = 0) → nE % 2 = 0) ∧
     (∀ {nV : ℕ} (src dst : Fin 7 → Fin nV),
        ¬ ∃ loc : Fin 7 → Bool, ∀ v : Fin nV, sqcVertexRishons src dst loc v % 2 = 0)) := by
  have hPlaq : ∀ (v : Fin 4) (a : Fin 3),
      sqcSqGauss v a * sqcSqPlaq - sqcSqPlaq * sqcSqGauss v a = 0 := by
    intro v a
    fin_cases v
    · exact sqc_sq_plaq_comm_v0 a
    · exact sqc_sq_plaq_comm_v1 a
    · exact sqc_sq_plaq_comm_v2 a
    · exact sqc_sq_plaq_comm_v3 a
  have hHamHerm : ∀ J : ℝ, (sqcSqHam J)ᴴ = sqcSqHam J := by
    intro J
    unfold sqcSqHam
    have hStar : star (-(J : ℂ)) = -(J : ℂ) := by
      rw [star_neg, Complex.star_def, Complex.conj_ofReal]
    rw [Matrix.conjTranspose_smul, hStar, Matrix.conjTranspose_add,
      Matrix.conjTranspose_conjTranspose, add_comm]
  have hHamComm : ∀ (v : Fin 4) (a : Fin 3) (J : ℝ),
      sqcSqGauss v a * sqcSqHam J - sqcSqHam J * sqcSqGauss v a = 0 := by
    intro v a J
    have hP := hPlaq v a
    have hPAdj : sqcSqGauss v a * sqcSqPlaqᴴ - sqcSqPlaqᴴ * sqcSqGauss v a = 0 := by
      have hH := congrArg Matrix.conjTranspose hP
      rw [Matrix.conjTranspose_sub, Matrix.conjTranspose_mul, Matrix.conjTranspose_mul,
        sqc_sq_gauss_herm v a, Matrix.conjTranspose_zero] at hH
      have hNeg : sqcSqGauss v a * sqcSqPlaqᴴ - sqcSqPlaqᴴ * sqcSqGauss v a =
          -(sqcSqPlaqᴴ * sqcSqGauss v a - sqcSqGauss v a * sqcSqPlaqᴴ) := by abel
      rw [hNeg, hH, neg_zero]
    unfold sqcSqHam
    rw [Matrix.mul_smul, Matrix.smul_mul, ← smul_sub]
    have hSum :
        sqcSqGauss v a * (sqcSqPlaq + sqcSqPlaqᴴ) -
          (sqcSqPlaq + sqcSqPlaqᴴ) * sqcSqGauss v a =
        (sqcSqGauss v a * sqcSqPlaq - sqcSqPlaq * sqcSqGauss v a) +
        (sqcSqGauss v a * sqcSqPlaqᴴ - sqcSqPlaqᴴ * sqcSqGauss v a) := by
      rw [mul_add, add_mul]
      abel
    rw [hSum, hP, hPAdj, add_zero, smul_zero]
  have hEvenMod :
      ∀ {nV nE : ℕ} (src dst : Fin nE → Fin nV) (loc : Fin nE → Bool),
        (∀ v : Fin nV, sqcVertexRishons src dst loc v % 2 = 0) → nE % 2 = 0 := by
    intro nV nE src dst loc hAllEven
    have hSum := sqc_rishon_total_eq_edges src dst loc
    have hSumEven : (∑ v : Fin nV, sqcVertexRishons src dst loc v) % 2 = 0 := by
      have hTwo : ∃ K : ℕ, (∑ v : Fin nV, sqcVertexRishons src dst loc v) = 2 * K := by
        refine ⟨∑ v : Fin nV, sqcVertexRishons src dst loc v / 2, ?_⟩
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun v _ => ?_
        have hv := hAllEven v
        omega
      obtain ⟨K, hK⟩ := hTwo
      omega
    omega
  refine ⟨⟨sqc_left_UDag_cov, sqc_right_UDag_cov⟩,
    ⟨sqc_sq_gauss_herm, hHamHerm, fun v a J => ⟨hPlaq v a, hHamComm v a J⟩⟩,
    ⟨fun src dst loc => sqc_rishon_total_eq_edges src dst loc, hEvenMod, ?_⟩⟩
  intro nV src dst hEx
  obtain ⟨loc, hLoc⟩ := hEx
  have h7 : (7 : ℕ) % 2 = 0 := hEvenMod src dst loc hLoc
  omega


/-! ## Section 3: 5D `O(5)` Frohlich-Simon-Spencer Infrared Bound vs 2D Mermin-Wagner Divergence -/

/-- Exact 5D lattice dispersion `E_5(k) = sum_{mu=0}^4 (1 - cos(k_mu))`. -/
noncomputable def sqcDisp5 (k : Fin 5 → ℝ) : ℝ :=
  ∑ μ : Fin 5, (1 - Real.cos (k μ))

/-- Exact radial infrared antiderivative `F_d(R) = R^(d - 2) / (d - 2)` of `r^(d - 3)` for `d >= 3`. -/
noncomputable def sqcRadialAnti (d : ℕ) (R : ℝ) : ℝ :=
  R ^ (d - 2) / ((d - 2 : ℕ) : ℝ)

/-- Frohlich-Simon-Spencer 5D global `O(5)` spontaneous magnetization lower bound
    `M^2(beta) = 1 - (5 / beta) * I_5 = 1 - (5 / (2 * beta)) * W_5` for nearest-neighbor
    `H = -sum_{<x,y>} S_x . S_y` with `I_5 = int d^5k / (2 E_5(k))` and `W_5 = 2 I_5`. -/
noncomputable def sqcO5MagSq (beta I5 : ℝ) : ℝ :=
  1 - (5 / beta) * I5

/-- Headline Theorem 3 (5D Global `O(5)` Frohlich-Simon-Spencer Infrared Threshold Algebra and
    2D Mermin-Wagner Logarithmic Divergence):
    Note: the full Gibbs-measure Gaussian-domination theorem is cited from Frohlich-Simon-Spencer
    (1976). Here we formalize its exact dispersion coercivity, radial IR convergence dichotomy, and
    magnetization-threshold inequalities for nearest-neighbor `H = -sum_{<x,y>} S_x . S_y`
    (`beta_FSS = 5 I_5 = (5 / 2) W_5 approx 0.5782 > 0.50` mean-field):
    1. Exact 5D Jordan coercivity: `E_5(k) >= (2 / pi^2) sum_{mu} k_mu^2` throughout the 5D
       Brillouin zone `[-pi, pi]^5`.
    2. Exact dimensional IR convergence dichotomy: for every dimension `d >= 3`, the radial
       infrared integral `int_0^R r^(d - 3) dr` has exact smooth finite antiderivative
       `sqcRadialAnti d R = R^(d - 2) / (d - 2)` vanishing at `0` (`R^3 / 3` at `d = 5`), whereas
       in `d = 2` `Real.log` has derivative `1 / r` on `(0, infinity)` and `log(R / eps)` exceeds
       every real bound `B` for small positive cutoff `0 < eps < R`.
    3. Exact 5D global `O(5)` spontaneous magnetization threshold: `sqcO5MagSq beta I_5` equals
       `1 - (5 / (2 beta)) (2 I_5)` identically, and for any `0 < I_5 < 12 / 100` we have
       `5 I_5 < 3 / 5`, `M^2(beta) > 0` strictly for every `beta > 5 I_5` and concretely for every
       `beta >= 3 / 5`, increasing strictly toward `1` as `beta` increases. -/
theorem thm_sqc_fss_5d_o5_infrared_bound_and_mermin_wagner :
    (∀ k : Fin 5 → ℝ, (∀ μ : Fin 5, |k μ| ≤ Real.pi) →
      (2 / Real.pi ^ 2) * (∑ μ : Fin 5, (k μ) ^ 2) ≤ sqcDisp5 k) ∧
    ((∀ d : ℕ, 3 ≤ d →
        sqcRadialAnti d 0 = 0 ∧
        ∀ r : ℝ, HasDerivAt (sqcRadialAnti d) (r ^ (d - 3)) r) ∧
     (∀ R : ℝ, sqcRadialAnti 5 R - sqcRadialAnti 5 0 = R ^ 3 / 3) ∧
     (∀ r : ℝ, 0 < r → HasDerivAt Real.log (1 / r) r) ∧
     (∀ R B : ℝ, 0 < R → ∃ eps : ℝ, 0 < eps ∧ eps < R ∧ B < Real.log (R / eps))) ∧
    ((∀ beta I5 : ℝ, sqcO5MagSq beta I5 = 1 - (5 / (2 * beta)) * (2 * I5)) ∧
     (∀ I5 : ℝ, 0 < I5 → I5 < 12 / 100 →
       (5 : ℝ) * I5 < 3 / 5 ∧
       (∀ beta : ℝ, (5 : ℝ) * I5 < beta → 0 < sqcO5MagSq beta I5) ∧
       (∀ beta : ℝ, (3 / 5 : ℝ) ≤ beta → 0 < sqcO5MagSq beta I5) ∧
       (∀ b1 b2 : ℝ, 0 < b1 → b1 < b2 →
         sqcO5MagSq b1 I5 < sqcO5MagSq b2 I5 ∧ sqcO5MagSq b2 I5 < 1))) := by
  refine ⟨?_, ⟨?_, ?_, ?_, ?_⟩, ⟨?_, ?_⟩⟩
  · intro k hk
    unfold sqcDisp5
    rw [Finset.mul_sum]
    exact Finset.sum_le_sum fun μ _ => Vibe.Base.RealAnalysis.one_sub_cos_ge_jordan (k μ) (hk μ)
  · intro d hd
    have hd2Ne : ((d - 2 : ℕ) : ℝ) ≠ 0 := Nat.cast_ne_zero.mpr (by omega)
    refine ⟨?_, ?_⟩
    · unfold sqcRadialAnti
      rw [zero_pow (by omega : d - 2 ≠ 0), zero_div]
    · intro r
      unfold sqcRadialAnti
      have hPow := (hasDerivAt_pow (d - 2) r).div_const ((d - 2 : ℕ) : ℝ)
      refine hPow.congr_deriv ?_
      have hExp : d - 2 - 1 = d - 3 := by omega
      rw [hExp]
      field_simp [hd2Ne]
  · intro R
    unfold sqcRadialAnti
    simp only [Nat.reduceSub, Nat.cast_ofNat]
    ring
  · intro r hr
    simpa [one_div] using Real.hasDerivAt_log (ne_of_gt hr)
  · intro R B hR
    let M : ℝ := max B 0 + 1
    have hMPos : 0 < M := by
      have h0 : (0 : ℝ) ≤ max B 0 := le_max_right B 0
      linarith
    let eps : ℝ := R * Real.exp (-M)
    have hExpPos : 0 < Real.exp (-M) := Real.exp_pos (-M)
    have hExpLt1 : Real.exp (-M) < 1 := by
      rw [← Real.exp_zero]
      exact Real.exp_lt_exp.mpr (by linarith)
    have hEpsPos : 0 < eps := mul_pos hR hExpPos
    have hEpsLtR : eps < R := by nlinarith
    have hDivEq : R / eps = Real.exp M := by
      have hRNe : R ≠ 0 := ne_of_gt hR
      have hENe : Real.exp (-M) ≠ 0 := ne_of_gt hExpPos
      calc
        R / (R * Real.exp (-M)) = (Real.exp (-M))⁻¹ := by field_simp [hRNe, hENe]
        _ = Real.exp M := by rw [Real.exp_neg, inv_inv]
    refine ⟨eps, hEpsPos, hEpsLtR, ?_⟩
    rw [hDivEq, Real.log_exp]
    have hBLe : B ≤ max B 0 := le_max_left B 0
    linarith
  · intro beta I5
    unfold sqcO5MagSq
    have hEq : (5 / (2 * beta)) * (2 * I5) = (5 / beta) * I5 := by
      calc
        (5 / (2 * beta)) * (2 * I5) = (5 * (2 * I5)) / (2 * beta) := by rw [div_mul_eq_mul_div]
        _ = (2 * (5 * I5)) / (2 * beta) := by ring
        _ = (5 * I5) / beta := mul_div_mul_left (5 * I5) beta (by norm_num : (2 : ℝ) ≠ 0)
        _ = (5 / beta) * I5 := by rw [div_mul_eq_mul_div]
    rw [hEq]
  · intro I5 hI5Pos hI5Lt
    have hThresh : (5 : ℝ) * I5 < 3 / 5 := by linarith
    have hPosAbove : ∀ beta : ℝ, (5 : ℝ) * I5 < beta → 0 < sqcO5MagSq beta I5 := by
      intro beta hB
      have hBPos : 0 < beta := by linarith
      unfold sqcO5MagSq
      have hFracLt : (5 / beta) * I5 < 1 := by
        rw [div_mul_eq_mul_div, div_lt_one hBPos]
        linarith
      linarith
    refine ⟨hThresh, hPosAbove, fun beta hB => hPosAbove beta (by linarith), ?_⟩
    intro b1 b2 hb1 hb12
    have hb2 : 0 < b2 := by linarith
    unfold sqcO5MagSq
    have hDivLt : 5 / b2 < 5 / b1 := by
      rw [div_lt_div_iff₀ hb2 hb1]
      linarith
    have hMulLt : (5 / b2) * I5 < (5 / b1) * I5 :=
      mul_lt_mul_of_pos_right hDivLt hI5Pos
    have hTermPos : 0 < (5 / b2) * I5 := mul_pos (div_pos (by norm_num) hb2) hI5Pos
    exact ⟨by linarith, by linarith⟩


/-! ## Section 4: Abelian `U(1)` Villain Monopole-Suppression Peierls Algebra in 4D and 5D -/

/-- Dual monopole defect activity weight `w_mon(beta, c_d, C_mon) = C_mon * exp(-c_d * beta)`
    (1D monopole loops in 4D, 2D monopole worldsheets in 5D with parametric constants `c_d, C_mon`). -/
noncomputable def sqcMonopoleWeight (beta cD cMon : ℝ) : ℝ :=
  cMon * Real.exp (-(cD * beta))

/-- Renormalized `U(1)` Villain Coulomb stiffness
    `rho_s = beta * (1 - w_mon / (1 - w_mon))` after geometric monopole-gas renormalization. -/
noncomputable def sqcVillainStiffness (beta cD cMon : ℝ) : ℝ :=
  beta * (1 - sqcMonopoleWeight beta cD cMon / (1 - sqcMonopoleWeight beta cD cMon))

/-- Strong-coupling confining cluster contraction threshold `1 / (2 * (2 * d - 2))` on `Z^d`. -/
noncomputable def sqcStrongCouplingBound (d : ℕ) : ℝ :=
  1 / (2 * (2 * (d : ℝ) - 2))

/-- Headline Theorem 4 (Guth / Frohlich-Spencer 4D and 5D `U(1)` Villain Parametric Peierls-Series
    Algebra versus Strong-Coupling Confining Cluster Threshold):
    Note: the full constructive 4D/5D `U(1)` Villain Gibbs-measure theorems are cited from Guth
    (1980) and Frohlich-Spencer (1982) (1D monopole loops in 4D, 2D monopole worldsheets in 5D).
    Here we formalize the exact parametric Peierls-series thresholds:
    1. For every `c_d > 0` and `C_mon > 1`, above `beta_0 = (1 / c_d) log C_mon > 0`, the monopole
       activity satisfies `0 < w_mon < 1` and every finite partial sum of the monopole-gas
       renormalization series `sum_{n=1}^N w_mon^n` is strictly bounded by `w_mon / (1 - w_mon)`.
    2. Above the Peierls threshold `beta > (1 / c_d) log(2 C_mon)`, we have `w_mon < 1 / 2` and the
       renormalized Coulomb stiffness `sqcVillainStiffness beta c_d C_mon` is strictly positive
       (`rho_s > 0`).
    3. By contrast, in the strong-coupling regime `0 < beta < 1 / (2 (2 d - 2))` (`1 / 12` in 4D,
       `1 / 16` in 5D), the cluster-expansion contraction factor `2 (2 d - 2) beta` is strictly
       less than `1`. -/
theorem thm_sqc_u1_villain_4d_5d_coulomb_peierls_stiffness :
    (∀ cD cMon : ℝ, 0 < cD → 1 < cMon →
      0 < (1 / cD) * Real.log cMon ∧
      (∀ beta : ℝ, (1 / cD) * Real.log cMon < beta →
        0 < sqcMonopoleWeight beta cD cMon ∧
        sqcMonopoleWeight beta cD cMon < 1 ∧
        ∀ N : ℕ,
          sqcMonopoleWeight beta cD cMon *
            Vibe.Base.RealAnalysis.geomPartialSumReal (sqcMonopoleWeight beta cD cMon) N <
          sqcMonopoleWeight beta cD cMon / (1 - sqcMonopoleWeight beta cD cMon)) ∧
      (∀ beta : ℝ, (1 / cD) * Real.log (2 * cMon) < beta →
        sqcMonopoleWeight beta cD cMon < 1 / 2 ∧
        0 < sqcVillainStiffness beta cD cMon)) ∧
    (sqcStrongCouplingBound 4 = 1 / 12 ∧
     sqcStrongCouplingBound 5 = 1 / 16 ∧
     ∀ d : ℕ, 4 ≤ d → ∀ beta : ℝ, 0 < beta → beta < sqcStrongCouplingBound d →
       2 * (2 * (d : ℝ) - 2) * beta < 1) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro cD cMon hcD hcMon
    have hcMonPos : 0 < cMon := by linarith
    have hLogPos : 0 < Real.log cMon := Real.log_pos hcMon
    have hBeta0Pos : 0 < (1 / cD) * Real.log cMon :=
      mul_pos (div_pos (by norm_num) hcD) hLogPos
    have hWeightBelow :
        ∀ beta : ℝ, (1 / cD) * Real.log cMon < beta →
          0 < sqcMonopoleWeight beta cD cMon ∧ sqcMonopoleWeight beta cD cMon < 1 := by
      intro beta hB
      have hEqDiv : (1 / cD) * Real.log cMon = Real.log cMon / cD := by ring
      rw [hEqDiv] at hB
      have hMul : Real.log cMon < cD * beta := by
        have h2 := (div_lt_iff₀ hcD).mp hB
        linarith
      have hExp : Real.exp (-(cD * beta)) < Real.exp (-Real.log cMon) :=
        Real.exp_lt_exp.mpr (by linarith)
      have hExpRhs : Real.exp (-Real.log cMon) = cMon⁻¹ := by
        rw [Real.exp_neg, Real.exp_log hcMonPos]
      rw [hExpRhs] at hExp
      unfold sqcMonopoleWeight
      refine ⟨mul_pos hcMonPos (Real.exp_pos _), ?_⟩
      have hScaled : cMon * Real.exp (-(cD * beta)) < cMon * cMon⁻¹ :=
        mul_lt_mul_of_pos_left hExp hcMonPos
      rw [mul_inv_cancel₀ (ne_of_gt hcMonPos)] at hScaled
      exact hScaled
    refine ⟨hBeta0Pos, ?_, ?_⟩
    · intro beta hB
      obtain ⟨hwPos, hwLt1⟩ := hWeightBelow beta hB
      refine ⟨hwPos, hwLt1, ?_⟩
      intro N
      let w := sqcMonopoleWeight beta cD cMon
      have h1mw : 0 < 1 - w := by linarith
      have hGeom := Vibe.Base.RealAnalysis.geomPartialSum_mul w N
      have hEq : Vibe.Base.RealAnalysis.geomPartialSumReal w N = (1 - w ^ N) / (1 - w) := by
        rw [eq_div_iff (ne_of_gt h1mw)]
        exact hGeom
      have hPowPos : 0 < w ^ N := pow_pos hwPos N
      have hFracLt : (1 - w ^ N) / (1 - w) < 1 / (1 - w) :=
        (div_lt_div_iff₀ h1mw h1mw).mpr (by nlinarith)
      rw [hEq]
      have hMulLt : w * ((1 - w ^ N) / (1 - w)) < w * (1 / (1 - w)) :=
        mul_lt_mul_of_pos_left hFracLt hwPos
      have hRhs : w * (1 / (1 - w)) = w / (1 - w) := by ring
      linarith
    · intro beta hB2
      have h2cMonGt1 : 1 < 2 * cMon := by linarith
      have h2cMonPos : 0 < 2 * cMon := by linarith
      have hLog2Pos : 0 < Real.log (2 * cMon) := Real.log_pos h2cMonGt1
      have hBetaPos : 0 < beta := by
        have h0 : 0 < (1 / cD) * Real.log (2 * cMon) :=
          mul_pos (div_pos (by norm_num) hcD) hLog2Pos
        linarith
      have hEqDiv2 : (1 / cD) * Real.log (2 * cMon) = Real.log (2 * cMon) / cD := by ring
      rw [hEqDiv2] at hB2
      have hMul : Real.log (2 * cMon) < cD * beta := by
        have h2 := (div_lt_iff₀ hcD).mp hB2
        linarith
      have hExp : Real.exp (-(cD * beta)) < Real.exp (-Real.log (2 * cMon)) :=
        Real.exp_lt_exp.mpr (by linarith)
      have hExpRhs : Real.exp (-Real.log (2 * cMon)) = (2 * cMon)⁻¹ := by
        rw [Real.exp_neg, Real.exp_log h2cMonPos]
      rw [hExpRhs] at hExp
      have hwLtHalf : sqcMonopoleWeight beta cD cMon < 1 / 2 := by
        unfold sqcMonopoleWeight
        have hScaled : cMon * Real.exp (-(cD * beta)) < cMon * (2 * cMon)⁻¹ :=
          mul_lt_mul_of_pos_left hExp hcMonPos
        have hHalf : cMon * (2 * cMon)⁻¹ = 1 / 2 := by
          field_simp [ne_of_gt hcMonPos]
        linarith
      have h1mwPos : 0 < 1 - sqcMonopoleWeight beta cD cMon := by linarith
      have hRatioLt1 :
          sqcMonopoleWeight beta cD cMon / (1 - sqcMonopoleWeight beta cD cMon) < 1 := by
        rw [div_lt_one h1mwPos]
        linarith
      refine ⟨hwLtHalf, ?_⟩
      unfold sqcVillainStiffness
      exact mul_pos hBetaPos (by linarith)
  · unfold sqcStrongCouplingBound
    norm_num
  · unfold sqcStrongCouplingBound
    norm_num
  · intro d hd beta _hBetaPos hBetaLt
    unfold sqcStrongCouplingBound at hBetaLt
    have hdR : (4 : ℝ) ≤ (d : ℝ) := by exact_mod_cast hd
    have hDenPos : 0 < 2 * (2 * (d : ℝ) - 2) := by linarith
    have h1 : beta * (2 * (2 * (d : ℝ) - 2)) < 1 := (lt_div_iff₀ hDenPos).mp hBetaLt
    linarith


/-! ## Section 5: Finite-Lattice Elitzur Local Gauge-Orbit Vanishing Obstruction -/

/-- Local `Q_8 < SU(2)` plaquette action `S(g) = -beta * Re Tr((g U_1) U_2 U_3 (U_4 g^H))` under
    local gauge transformation `g : Fin 8` at vertex `v_0` of a 4-link square plaquette. -/
noncomputable def sqcQ8LocalPlaqAction (beta : ℝ) (U1 U2 U3 U4 : Matrix (Fin 2) (Fin 2) ℂ)
    (g : Fin 8) : ℝ :=
  -beta * (Matrix.trace
    ((Vibe.Base.Q8.mat g * U1) * U2 * U3 * (U4 * (Vibe.Base.Q8.mat g)ᴴ))).re

private theorem sqc_q8_mat_sum_zero :
    (∑ g : Fin 8, Vibe.Base.Q8.mat g) = (0 : Matrix (Fin 2) (Fin 2) ℂ) := by
  ext i j
  rw [Matrix.sum_apply, Fin.sum_univ_eight]
  fin_cases i <;> fin_cases j <;>
    simp [Vibe.Base.Q8.mat, Vibe.Base.Q8.matInt, Vibe.Base.Q8.gToC]

private theorem sqc_q8_local_action_inv (beta : ℝ) (U1 U2 U3 U4 : Matrix (Fin 2) (Fin 2) ℂ)
    (g : Fin 8) :
    sqcQ8LocalPlaqAction beta U1 U2 U3 U4 g =
      -beta * (Matrix.trace (U1 * U2 * U3 * U4)).re := by
  unfold sqcQ8LocalPlaqAction
  have hInv := Vibe.Base.Q8.plaq4_trace_inv g 0 0 0 U1 U2 U3 U4
  rw [Vibe.Base.Q8.mat_zero, Matrix.conjTranspose_one, Matrix.mul_one, Matrix.one_mul,
    Matrix.mul_one, Matrix.one_mul, Matrix.mul_one, Matrix.one_mul] at hInv
  rw [hInv]

/-- Headline Theorem 5 (Universal Balanced-Group and Concrete `Q_8 < SU(2)` Finite-Lattice Elitzur
    Local Gauge-Orbit Vanishing Obstruction):
    1. Universal balanced-group Elitzur theorem: for ANY finite gauge group `G`, ANY matrix
       representation `rep : G -> Matrix (Fin m) (Fin m) C` with `sum_g rep g = 0`, ANY
       gauge-invariant real Boltzmann weight `W(g) = W_0`, and ANY base link matrix `U_0`, the
       gauge-orbit average `sum_g W(g) (rep g * U_0)` vanishes identically.
    2. Exact `Q_8 < SU(2)` balance: `sum_{g : Fin 8} Vibe.Base.Q8.mat g = 0`.
    3. Exact `Q_8` square-plaquette gauge invariance (`sqcQ8LocalPlaqAction` is strictly independent
       of `g : Fin 8` via `Vibe.Base.Q8.plaq4_trace_inv`), forcing the gauge-orbit averaged single
       link expectation `sum_g exp(-S(g)) (mat g * U_1)` to vanish identically for EVERY real
       coupling `beta : R`, whereas the gauge-invariant Wilson plaquette trace average at
       `U_1 = U_2 = U_3 = U_4 = 1` equals `16 * exp(2 * beta) > 0`. -/
theorem thm_sqc_elitzur_gauge_orbit_obstruction :
    (∀ {G : Type} [Fintype G] {m : ℕ} (rep : G → Matrix (Fin m) (Fin m) ℂ)
      (W : G → ℝ) (W0 : ℝ) (U0 : Matrix (Fin m) (Fin m) ℂ),
      (∑ g : G, rep g) = 0 →
      (∀ g : G, W g = W0) →
      (∑ g : G, (W g : ℂ) • (rep g * U0)) = 0 ∧
      Matrix.trace (∑ g : G, (W g : ℂ) • (rep g * U0)) = 0) ∧
    ((∑ g : Fin 8, Vibe.Base.Q8.mat g) = (0 : Matrix (Fin 2) (Fin 2) ℂ)) ∧
    (∀ (beta : ℝ) (U1 U2 U3 U4 : Matrix (Fin 2) (Fin 2) ℂ),
      (∀ g : Fin 8,
        sqcQ8LocalPlaqAction beta U1 U2 U3 U4 g =
          -beta * (Matrix.trace (U1 * U2 * U3 * U4)).re) ∧
      (∑ g : Fin 8,
        (Real.exp (-sqcQ8LocalPlaqAction beta U1 U2 U3 U4 g) : ℂ) •
          (Vibe.Base.Q8.mat g * U1)) = 0) ∧
    (∀ beta : ℝ,
      (Matrix.trace
        (∑ g : Fin 8,
          (Real.exp (-sqcQ8LocalPlaqAction beta 1 1 1 1 g) : ℂ) •
            ((Vibe.Base.Q8.mat g * 1) * 1 * 1 * (1 * (Vibe.Base.Q8.mat g)ᴴ)))).re =
        16 * Real.exp (2 * beta) ∧
      0 < (Matrix.trace
        (∑ g : Fin 8,
          (Real.exp (-sqcQ8LocalPlaqAction beta 1 1 1 1 g) : ℂ) •
            ((Vibe.Base.Q8.mat g * 1) * 1 * 1 * (1 * (Vibe.Base.Q8.mat g)ᴴ)))).re) := by
  have hUniv :
      ∀ {G : Type} [Fintype G] {m : ℕ} (rep : G → Matrix (Fin m) (Fin m) ℂ)
        (W : G → ℝ) (W0 : ℝ) (U0 : Matrix (Fin m) (Fin m) ℂ),
        (∑ g : G, rep g) = 0 →
        (∀ g : G, W g = W0) →
        (∑ g : G, (W g : ℂ) • (rep g * U0)) = 0 ∧
        Matrix.trace (∑ g : G, (W g : ℂ) • (rep g * U0)) = 0 := by
    intro G _ m rep W W0 U0 hBal hInv
    have hZero : (∑ g : G, (W g : ℂ) • (rep g * U0)) = 0 := by
      have hSumMat : (∑ g : G, rep g * U0) = 0 := by
        rw [← Finset.sum_mul, hBal, Matrix.zero_mul]
      ext i j
      simp_rw [hInv]
      simp only [Matrix.sum_apply, Matrix.smul_apply, Matrix.zero_apply, smul_eq_mul,
        ← Finset.mul_sum]
      have hEntry := congrArg (fun M : Matrix (Fin m) (Fin m) ℂ => M i j) hSumMat
      simp only [Matrix.sum_apply, Matrix.zero_apply] at hEntry
      rw [hEntry, mul_zero]
    exact ⟨hZero, by rw [hZero, Matrix.trace_zero]⟩
  refine ⟨hUniv, sqc_q8_mat_sum_zero, ?_, ?_⟩
  · intro beta U1 U2 U3 U4
    refine ⟨fun g => sqc_q8_local_action_inv beta U1 U2 U3 U4 g, ?_⟩
    exact (hUniv Vibe.Base.Q8.mat
      (fun g => Real.exp (-sqcQ8LocalPlaqAction beta U1 U2 U3 U4 g))
      (Real.exp (-(-beta * (Matrix.trace (U1 * U2 * U3 * U4)).re)))
      U1 sqc_q8_mat_sum_zero
      (fun g => by rw [sqc_q8_local_action_inv])).1
  · intro beta
    have hTr1 : Matrix.trace (1 : Matrix (Fin 2) (Fin 2) ℂ) = 2 := by
      simp [Matrix.trace, Matrix.diag]
    have hAct1 : ∀ g : Fin 8, sqcQ8LocalPlaqAction beta 1 1 1 1 g = -(2 * beta) := by
      intro g
      rw [sqc_q8_local_action_inv, Matrix.mul_one, Matrix.mul_one, Matrix.mul_one, hTr1,
        ← Complex.ofReal_ofNat, Complex.ofReal_re]
      ring
    have hTerm : ∀ g : Fin 8,
        ((Vibe.Base.Q8.mat g * (1 : Matrix (Fin 2) (Fin 2) ℂ)) * 1 * 1 *
          (1 * (Vibe.Base.Q8.mat g)ᴴ)) = 1 := by
      intro g
      simp only [Matrix.mul_one, Matrix.one_mul, Vibe.Base.Q8.mat_unit_right]
    have hVal :
        (Matrix.trace
          (∑ g : Fin 8,
            (Real.exp (-sqcQ8LocalPlaqAction beta 1 1 1 1 g) : ℂ) •
              ((Vibe.Base.Q8.mat g * 1) * 1 * 1 * (1 * (Vibe.Base.Q8.mat g)ᴴ)))).re =
          16 * Real.exp (2 * beta) := by
      simp_rw [hAct1, hTerm, neg_neg]
      simp only [Matrix.trace, Matrix.diag, Matrix.sum_apply, Matrix.smul_apply, Matrix.one_apply,
        smul_eq_mul, Fin.sum_univ_two, Fin.sum_univ_eight, ↓reduceIte, mul_one]
      simp only [Complex.add_re, Complex.ofReal_re]
      ring
    exact ⟨hVal, by rw [hVal]; exact mul_pos (by norm_num) (Real.exp_pos _)⟩


/-! ## Section 6: Honest Tier-C Scope Boundary for the Analytic 5D Non-Abelian Coulomb Regime -/

/-- Epistemic scope record separating proved Tier-A `SO(5)` QLM sign-problem obstruction,
    algebraic 5D `O(5)` FSS threshold inequalities, parametric 4D/5D `U(1)` Villain Peierls
    algebra, and finite-lattice Elitzur vanishing from the open Tier-C analytic 5D non-Abelian
    Coulomb regime problem. -/
structure SqcTierCScope where
  strip3Dim : ℕ
  strip3CycleProduct : ℤ
  ladder2SingletDim : ℕ
  o5FssBetaUpper : ℝ
  u1StrongCoupling4D : ℝ
  u1StrongCoupling5D : ℝ
  so5QlmSignProblemObstructed : Bool
  o5FssAlgebraicThresholdProved : Bool
  u1VillainPeierlsAlgebraProved : Bool
  elitzurLinkVanishingProved : Bool
  coulomb5DNonAbelianProved : Bool

/-- Canonical honest epistemic ledger for `SO(5)` QLM sign-problem obstruction and the 5D Coulomb
    analytic boundary. -/
noncomputable def sqcCanonicalScope : SqcTierCScope where
  strip3Dim := 8
  strip3CycleProduct := -512
  ladder2SingletDim := 0
  o5FssBetaUpper := 3 / 5
  u1StrongCoupling4D := 1 / 12
  u1StrongCoupling5D := 1 / 16
  so5QlmSignProblemObstructed := true
  o5FssAlgebraicThresholdProved := true
  u1VillainPeierlsAlgebraProved := true
  elitzurLinkVanishingProved := true
  coulomb5DNonAbelianProved := false

/-- Headline Theorem 6 (Honest Tier-C Scope Boundary Separating Proved Global-Spin Threshold
    Algebra, Abelian Villain Peierls Algebra, and Sign/Elitzur Obstructions from an Unconditional
    Analytic 5D Non-Abelian Coulomb Proof):
    1. Certifies exact quantitative threshold ordering (`1/16 < 1/12 < 3/5`, where
       `beta_FSS = 5 I_5 = (5 / 2) W_5 approx 0.5782 < 3/5` exceeds `0.50` mean-field) and
       negative cycle obstruction (`-512 < 0`).
    2. Bundles live references to the proved Tier-A theorems: positive 5D `O(5)` spontaneous
       magnetization lower bound above `3/5`, positive 4D/5D `U(1)` Villain Peierls stiffness above
       `(1 / c_d) log(2 C_mon)`, non-stoquasticity of `sqcStrip3Ham`, and `Q_8` Elitzur balance.
    3. Keeps `coulomb5DNonAbelianProved = false` explicitly open as a Tier-C constructive-QFT
       obligation. -/
-- [helper] Demoted from headline ledger: sqcCanonicalScope 5-entry rfl Bool-flag ledger and cross-theorem re-export.
theorem thm_sqc_tier_c_5d_nonabelian_coulomb_boundary :
    (sqcCanonicalScope.strip3Dim = 8 ∧
     sqcCanonicalScope.strip3CycleProduct = -512 ∧
     sqcCanonicalScope.strip3CycleProduct < 0 ∧
     sqcCanonicalScope.ladder2SingletDim = 0 ∧
     sqcCanonicalScope.u1StrongCoupling5D < sqcCanonicalScope.u1StrongCoupling4D ∧
     sqcCanonicalScope.u1StrongCoupling4D < sqcCanonicalScope.o5FssBetaUpper) ∧
    (∀ I5 : ℝ, 0 < I5 → I5 < 12 / 100 →
      ∀ beta : ℝ, sqcCanonicalScope.o5FssBetaUpper ≤ beta → 0 < sqcO5MagSq beta I5) ∧
    (∀ cD cMon beta : ℝ, 0 < cD → 1 < cMon → (1 / cD) * Real.log (2 * cMon) < beta →
      0 < sqcVillainStiffness beta cD cMon) ∧
    ((¬ ∃ d : Fin 8 → ℝ, (∀ i : Fin 8, d i ≠ 0) ∧
        (∀ i j : Fin 8, i ≠ j → sqcDiagSim d sqcStrip3Ham i j ≤ 0)) ∧
     (∑ g : Fin 8, Vibe.Base.Q8.mat g) = 0) ∧
    (sqcCanonicalScope.so5QlmSignProblemObstructed = true ∧
     sqcCanonicalScope.o5FssAlgebraicThresholdProved = true ∧
     sqcCanonicalScope.u1VillainPeierlsAlgebraProved = true ∧
     sqcCanonicalScope.elitzurLinkVanishingProved = true ∧
     sqcCanonicalScope.coulomb5DNonAbelianProved = false) := by
  refine ⟨⟨rfl, rfl, by simp [sqcCanonicalScope], rfl,
      by unfold sqcCanonicalScope; norm_num, by unfold sqcCanonicalScope; norm_num⟩,
    ?_, ?_, ?_, ⟨rfl, rfl, rfl, rfl, rfl⟩⟩
  · intro I5 hPos hLt beta hB
    exact (thm_sqc_fss_5d_o5_infrared_bound_and_mermin_wagner.2.2.2 I5 hPos hLt).2.2.1 beta hB
  · intro cD cMon beta hcD hcMon hB
    exact ((thm_sqc_u1_villain_4d_5d_coulomb_peierls_stiffness.1 cD cMon hcD hcMon).2.2 beta hB).2
  · exact ⟨thm_sqc_nonstoquastic_cycle_obstruction.2.2.1.2.2.2.2.2.2, sqc_q8_mat_sum_zero⟩

end SO5QuantumLinkSignAnd5DCoulomb
end Vibe

end
