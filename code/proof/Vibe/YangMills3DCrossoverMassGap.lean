module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Complex.ExponentialBounds
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Pow.Real
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: 3D and 4D Yang-Mills Crossover Mass-Gap Contraction, Lott-O'Neill Quotient Curvature, Paramagnetic Obstruction, and Hyperbolic `H^3` Geodesic Convexity

Scope: Unconditional sharp 1D purity squaring `p(2L) <= psiSharp(p(L))` (`p < log 2`),
exact 3D (`C_3(n_0) <= 1/18`) and 4D (`C_4(n_0) <= 1/60`) single-slab double-exponential
contraction, algebraic core of Lott-O'Neill quotient Bakry-Emery positivity
(`Ric_B + Hess(-k log h) = Ric_P + k (h'/h)^2`, Gram-square boost positivity and unit-weight
separation, `su(2)` bracket norm) and exact ambient 4-link commutator derivative
(`f'(0) = 0, f''(0) = -4 sin(theta) < 0`), global strict geodesic convexity of the hyperbolic
distance potential on `H^3 = SL(2,C)/SU(2)` (`f''(t) = f(t) >= 1`) vs compact `S^3` cosine
concavity (`g'(pi) = 0, g''(pi) = -1`) and bare kinetic scale `m_0 = g^2 C_A / (2 pi)`, plus
explicit non-vacuity and constant-defect exclusion witnesses (`Theorems 1..4`).

Does not prove: A deterministic zero-Monte-Carlo upper bound `C_3(n_0; beta) <= 1/18` or
`C_4(n_0; beta) <= 1/60` strictly above the 3D/4D Dobrushin ceilings, the full Riemannian
submersion Lott-O'Neill theorem on `A/G` (derived classically from O'Neill 1966 / Lott 2003
and dual-method verified numerically), the multi-plaquette horizontal Nielsen-Olesen Landau mode
on periodic tori (audited numerically in Rust), a non-perturbative continuum `a -> 0` limit of
3D or 4D `SU(2)` Yang-Mills, or the Clay Millennium 4D mass gap.

Lean `4.35.0` + Mathlib `v4.35.0` module (`Vibe.YangMills3DCrossoverMassGap`):
1. `thm_ym3d_sharp_single_slab_contraction`
2. `thm_ym3d_lott_oneill_quotient_curvature_and_paramagnetic_obstruction`
3. `thm_ym3d_karabali_nair_h3_geodesic_convexity_and_bare_gap`
4. `thm_ym3d_honest_crossover_scope_boundary`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace YangMills3DCrossoverMassGap

/-! ## Section 1: Sharp 1D Purity Squaring & 3D/4D Single-Slab Contraction -/

/-- Sum of excited-to-ground transfer eigenvalue ratios `S = sum_j r_j`. -/
def spectralSum {m : ℕ} (r : Fin m → ℝ) : ℝ :=
  ∑ j : Fin m, r j

/-- Sum of squared excited-to-ground transfer eigenvalue ratios `S_2 = sum_j r_j^2`. -/
def spectralSqSum {m : ℕ} (r : Fin m → ℝ) : ℝ :=
  ∑ j : Fin m, (r j) ^ 2

/-- 1D transfer-matrix purity defect `p = 2 log(1 + S) - log(1 + S_2)`. -/
noncomputable def spectralPurity {m : ℕ} (r : Fin m → ℝ) : ℝ :=
  2 * Real.log (1 + spectralSum r) - Real.log (1 + spectralSqSum r)

/-- Sharp 1D excited-weight upper bound `S_max(p) = E / (1 + sqrt(1 - E^2))` with `E = exp(p) - 1`. -/
noncomputable def sharpSpectralSumBound (p : ℝ) : ℝ :=
  (Real.exp p - 1) / (1 + Real.sqrt (1 - (Real.exp p - 1) ^ 2))

/-- Sharp 1D purity-doubling contraction envelope `psiSharp(p) = 2 log(1 + S_max(p)^2)`. -/
noncomputable def psiSharp (p : ℝ) : ℝ :=
  2 * Real.log (1 + (sharpSpectralSumBound p) ^ 2)

/-- 3D axis purities for a periodic partition function `Z(L1, L2, L3) > 0`. -/
noncomputable def axisPurity3D_1 (Z : ℕ → ℕ → ℕ → ℝ) (L1 L2 L3 : ℕ) : ℝ :=
  2 * Real.log (Z L1 L2 L3) - Real.log (Z (2 * L1) L2 L3)

noncomputable def axisPurity3D_2 (Z : ℕ → ℕ → ℕ → ℝ) (L1 L2 L3 : ℕ) : ℝ :=
  2 * Real.log (Z L1 L2 L3) - Real.log (Z L1 (2 * L2) L3)

noncomputable def axisPurity3D_3 (Z : ℕ → ℕ → ℕ → ℝ) (L1 L2 L3 : ℕ) : ℝ :=
  2 * Real.log (Z L1 L2 L3) - Real.log (Z L1 L2 (2 * L3))

/-- 3D single-slab purity defect `C_3(n) = 2 log Z(2n, 2n, n) - log Z(2n, 2n, 2n)`. -/
noncomputable def singleSlabDefect3D (Z : ℕ → ℕ → ℕ → ℝ) (n : ℕ) : ℝ :=
  axisPurity3D_3 Z (2 * n) (2 * n) n

/-- 4D axis purities for a periodic partition function `Z(L1, L2, L3, L4) > 0`. -/
noncomputable def axisPurity4D_1 (Z : ℕ → ℕ → ℕ → ℕ → ℝ) (L1 L2 L3 L4 : ℕ) : ℝ :=
  2 * Real.log (Z L1 L2 L3 L4) - Real.log (Z (2 * L1) L2 L3 L4)

noncomputable def axisPurity4D_2 (Z : ℕ → ℕ → ℕ → ℕ → ℝ) (L1 L2 L3 L4 : ℕ) : ℝ :=
  2 * Real.log (Z L1 L2 L3 L4) - Real.log (Z L1 (2 * L2) L3 L4)

noncomputable def axisPurity4D_3 (Z : ℕ → ℕ → ℕ → ℕ → ℝ) (L1 L2 L3 L4 : ℕ) : ℝ :=
  2 * Real.log (Z L1 L2 L3 L4) - Real.log (Z L1 L2 (2 * L3) L4)

noncomputable def axisPurity4D_4 (Z : ℕ → ℕ → ℕ → ℕ → ℝ) (L1 L2 L3 L4 : ℕ) : ℝ :=
  2 * Real.log (Z L1 L2 L3 L4) - Real.log (Z L1 L2 L3 (2 * L4))

/-- 4D single-slab purity defect `C_4(n) = 2 log Z(2n, 2n, 2n, n) - log Z(2n, 2n, 2n, 2n)`. -/
noncomputable def singleSlabDefect4D (Z : ℕ → ℕ → ℕ → ℕ → ℝ) (n : ℕ) : ℝ :=
  axisPurity4D_4 Z (2 * n) (2 * n) (2 * n) n

-- [helper]
private theorem spectralSqSum_le_sq_spectralSum {m : ℕ} (r : Fin m → ℝ)
    (hr0 : ∀ j : Fin m, 0 ≤ r j) :
    spectralSqSum r ≤ (spectralSum r) ^ 2 := by
  unfold spectralSqSum spectralSum
  have hle : ∀ j : Fin m, (r j) ^ 2 ≤ r j * (∑ i : Fin m, r i) := by
    intro j
    have hmem : r j ≤ ∑ i : Fin m, r i :=
      Finset.single_le_sum (fun i _ => hr0 i) (Finset.mem_univ j)
    rw [sq]
    exact mul_le_mul_of_nonneg_left hmem (hr0 j)
  calc
    ∑ j : Fin m, (r j) ^ 2 ≤ ∑ j : Fin m, r j * (∑ i : Fin m, r i) :=
      Finset.sum_le_sum (fun j _ => hle j)
    _ = (∑ j : Fin m, r j) * (∑ i : Fin m, r i) := by rw [← Finset.sum_mul]
    _ = (∑ j : Fin m, r j) ^ 2 := by rw [sq]

-- [helper]
private theorem spectralSqSum_le_spectralSum {m : ℕ} (r : Fin m → ℝ)
    (hr0 : ∀ j : Fin m, 0 ≤ r j) (hr1 : ∀ j : Fin m, r j ≤ 1) :
    spectralSqSum r ≤ spectralSum r := by
  unfold spectralSqSum spectralSum
  refine Finset.sum_le_sum (fun j _ => ?_)
  have h0 := hr0 j
  have h1 := hr1 j
  nlinarith

-- [helper]
private theorem log_one_add_le_self {u : ℝ} (hu : 0 ≤ u) :
    Real.log (1 + u) ≤ u := by
  have h := Real.log_le_sub_one_of_pos (by linarith : 0 < 1 + u)
  linarith

-- [helper]
private theorem spectralSum_le_sharpSpectralSumBound {m : ℕ} (r : Fin m → ℝ)
    (hr0 : ∀ j : Fin m, 0 ≤ r j) (hr1 : ∀ j : Fin m, r j ≤ 1)
    (hlt : spectralPurity r < Real.log 2) :
    spectralSum r ≤ sharpSpectralSumBound (spectralPurity r) := by
  set x : ℝ := spectralSum r
  set y : ℝ := spectralSqSum r
  set p : ℝ := spectralPurity r
  set E : ℝ := Real.exp p - 1
  have hx_nn : 0 ≤ x := Finset.sum_nonneg (fun j _ => hr0 j)
  have hy_nn : 0 ≤ y := Finset.sum_nonneg (fun j _ => sq_nonneg (r j))
  have hy_le_x : y ≤ x := spectralSqSum_le_spectralSum r hr0 hr1
  have hy_le_x2 : y ≤ x ^ 2 := spectralSqSum_le_sq_spectralSum r hr0
  have hp_ge_log1x : Real.log (1 + x) ≤ p := by
    unfold p spectralPurity
    have hlog_le : Real.log (1 + y) ≤ Real.log (1 + x) :=
      Real.log_le_log (by linarith) (by linarith)
    linarith
  have hp_nn : 0 ≤ p := le_trans (Real.log_nonneg (by linarith)) hp_ge_log1x
  have hx_lt_one : x < 1 := by
    have hlog_lt : Real.log (1 + x) < Real.log 2 := lt_of_le_of_lt hp_ge_log1x hlt
    have h1x_lt_2 : 1 + x < 2 := by
      by_contra hge
      push Not at hge
      have := Real.log_le_log (by norm_num : (0 : ℝ) < 2) hge
      linarith
    linarith
  have hE_nn : 0 ≤ E := by
    have : (1 : ℝ) ≤ Real.exp p := Real.one_le_exp hp_nn
    linarith
  have hE_lt_one : E < 1 := by
    have hexp_lt : Real.exp p < Real.exp (Real.log 2) := Real.exp_lt_exp.mpr hlt
    rw [Real.exp_log (by norm_num : (0 : ℝ) < 2)] at hexp_lt
    linarith
  have h1mE2_pos : 0 < 1 - E ^ 2 := by nlinarith
  have h1x_pos : 0 < 1 + x := by linarith
  have h1x2_pos : 0 < 1 + x ^ 2 := by positivity
  have hp_ge_quot : Real.log ((1 + x) ^ 2 / (1 + x ^ 2)) ≤ p := by
    have hlog_y : Real.log (1 + y) ≤ Real.log (1 + x ^ 2) :=
      Real.log_le_log (by linarith) (by linarith)
    have h2log : 2 * Real.log (1 + x) = Real.log ((1 + x) ^ 2) := by
      rw [Real.log_pow]; ring
    have hdiv : Real.log ((1 + x) ^ 2 / (1 + x ^ 2)) =
        Real.log ((1 + x) ^ 2) - Real.log (1 + x ^ 2) :=
      Real.log_div (ne_of_gt (sq_pos_of_pos h1x_pos)) (ne_of_gt h1x2_pos)
    unfold p spectralPurity
    linarith
  have hexp_ge : (1 + x) ^ 2 / (1 + x ^ 2) ≤ Real.exp p := by
    have hq_pos : 0 < (1 + x) ^ 2 / (1 + x ^ 2) :=
      div_pos (sq_pos_of_pos h1x_pos) h1x2_pos
    have h1 := Real.exp_le_exp.mpr hp_ge_quot
    rw [Real.exp_log hq_pos] at h1
    exact h1
  have h2x_le : 2 * x ≤ E * (1 + x ^ 2) := by
    have hmul : (1 + x) ^ 2 ≤ Real.exp p * (1 + x ^ 2) :=
      (div_le_iff₀ h1x2_pos).mp hexp_ge
    nlinarith
  have hquad : 1 - E ^ 2 ≤ (1 - E * x) ^ 2 := by nlinarith
  have h1mEx_pos : 0 < 1 - E * x := by nlinarith
  have hsqrt_le : Real.sqrt (1 - E ^ 2) ≤ 1 - E * x := by
    have h1 := Real.sqrt_le_sqrt hquad
    rw [Real.sqrt_sq (le_of_lt h1mEx_pos)] at h1
    exact h1
  have hEx_le : E * x ≤ 1 - Real.sqrt (1 - E ^ 2) := by linarith
  have hden_pos : 0 < 1 + Real.sqrt (1 - E ^ 2) := by positivity
  unfold sharpSpectralSumBound
  change x ≤ E / (1 + Real.sqrt (1 - E ^ 2))
  rw [le_div_iff₀ hden_pos]
  by_cases hE0 : E = 0
  · have hx0 : x = 0 := by nlinarith
    rw [hx0, hE0]; ring_nf; linarith
  · have hE_pos : 0 < E := lt_of_le_of_ne hE_nn (Ne.symm hE0)
    have hprod : E * (x * (1 + Real.sqrt (1 - E ^ 2))) ≤ E * E := by
      have hsq : Real.sqrt (1 - E ^ 2) ^ 2 = 1 - E ^ 2 :=
        Real.sq_sqrt (le_of_lt h1mE2_pos)
      nlinarith
    exact le_of_mul_le_mul_left hprod hE_pos

-- [helper]
private theorem spectralPurity_sq_le_psiSharp {m : ℕ} (r : Fin m → ℝ)
    (hr0 : ∀ j : Fin m, 0 ≤ r j) (hr1 : ∀ j : Fin m, r j ≤ 1)
    (hlt : spectralPurity r < Real.log 2) :
    spectralPurity (fun j => (r j) ^ 2) ≤ psiSharp (spectralPurity r) := by
  set x : ℝ := spectralSum r
  set y : ℝ := spectralSqSum r
  set z : ℝ := spectralSqSum (fun j => (r j) ^ 2)
  have hx_nn : 0 ≤ x := Finset.sum_nonneg (fun j _ => hr0 j)
  have hy_nn : 0 ≤ y := Finset.sum_nonneg (fun j _ => sq_nonneg (r j))
  have hz_nn : 0 ≤ z := Finset.sum_nonneg (fun j _ => sq_nonneg ((r j) ^ 2))
  have hy_le_x2 : y ≤ x ^ 2 := spectralSqSum_le_sq_spectralSum r hr0
  have hx_le : x ≤ sharpSpectralSumBound (spectralPurity r) :=
    spectralSum_le_sharpSpectralSumBound r hr0 hr1 hlt
  have hlogz_nn : 0 ≤ Real.log (1 + z) := Real.log_nonneg (by linarith)
  have hp2_le : spectralPurity (fun j => (r j) ^ 2) ≤ 2 * Real.log (1 + y) := by
    unfold spectralPurity
    change 2 * Real.log (1 + y) - Real.log (1 + z) ≤ 2 * Real.log (1 + y)
    linarith
  have hy_le_bound : y ≤ (sharpSpectralSumBound (spectralPurity r)) ^ 2 := by
    nlinarith
  have hlog_le : Real.log (1 + y) ≤ Real.log (1 + (sharpSpectralSumBound (spectralPurity r)) ^ 2) :=
    Real.log_le_log (by linarith) (by linarith)
  unfold psiSharp
  linarith

-- [helper]
private theorem exp_le_inv_pow4 {p : ℝ} (_hp0 : 0 ≤ p) (hp1 : p < 4) :
    Real.exp p ≤ 1 / (1 - p / 4) ^ 4 := by
  have h1 : 1 - p / 4 ≤ Real.exp (-(p / 4)) := by
    have h := Real.add_one_le_exp (-(p / 4))
    linarith
  have hpos : 0 < 1 - p / 4 := by linarith
  have hexp_pos : 0 < Real.exp (p / 4) := Real.exp_pos (p / 4)
  rw [Real.exp_neg] at h1
  have hmul : (1 - p / 4) * Real.exp (p / 4) ≤ 1 := by
    have h2 := mul_le_mul_of_nonneg_right h1 (le_of_lt hexp_pos)
    rw [inv_mul_cancel₀ (ne_of_gt hexp_pos)] at h2
    exact h2
  have hq : Real.exp (p / 4) ≤ 1 / (1 - p / 4) := (le_div_iff₀ hpos).mpr (by linarith)
  have hpow : (Real.exp (p / 4)) ^ 4 ≤ (1 / (1 - p / 4)) ^ 4 :=
    pow_le_pow_left₀ (le_of_lt hexp_pos) hq 4
  have hexp4 : (Real.exp (p / 4)) ^ 4 = Real.exp p := by
    rw [← Real.exp_nat_mul]
    congr 1
    ring
  rw [hexp4, one_div_pow] at hpow
  exact hpow

-- [helper]
private theorem psiSharp_le_seven_ninths_sq {p : ℝ} (hp0 : 0 ≤ p) (hp1 : p ≤ 1 / 4) :
    psiSharp p ≤ (7 / 9 : ℝ) * p ^ 2 := by
  have hexp : Real.exp p ≤ 1 / (1 - p / 4) ^ 4 := exp_le_inv_pow4 hp0 (by linarith)
  set E : ℝ := Real.exp p - 1
  have hE_nn : 0 ≤ E := by
    have := Real.one_le_exp hp0
    linarith
  have h1mp4 : 0 < 1 - p / 4 := by linarith
  have hden4_pos : 0 < (1 - p / 4) ^ 4 := pow_pos h1mp4 4
  have hE_le_lin : E ≤ (6 / 5 : ℝ) * p := by
    have hpoly : 1 ≤ (1 + (6 / 5 : ℝ) * p) * (1 - p / 4) ^ 4 := by
      have hfactor : (1 + (6 / 5 : ℝ) * p) * (1 - p / 4) ^ 4 - 1 =
          p * ((1 / 5 : ℝ) - (33 / 40 : ℝ) * p + (31 / 80 : ℝ) * p ^ 2
            - (91 / 1280 : ℝ) * p ^ 3 + (3 / 640 : ℝ) * p ^ 4) := by ring
      have hpart1 : 0 ≤ (1 / 5 : ℝ) - (33 / 40 : ℝ) * p + (11 / 32 : ℝ) * p ^ 2 := by
        have hq : 0 ≤ (1 / 4 - p) * (4 / 5 - (11 / 32 : ℝ) * p) := by nlinarith
        nlinarith
      have hpart2 : 0 ≤ (7 / 160 : ℝ) * p ^ 2 - (91 / 1280 : ℝ) * p ^ 3 := by
        have : 0 ≤ p ^ 2 * ((7 / 160 : ℝ) - (91 / 1280 : ℝ) * p) := by nlinarith
        nlinarith
      have hp4_nn : 0 ≤ p ^ 4 := by positivity
      have hinner : 0 ≤ (1 / 5 : ℝ) - (33 / 40 : ℝ) * p + (31 / 80 : ℝ) * p ^ 2
          - (91 / 1280 : ℝ) * p ^ 3 + (3 / 640 : ℝ) * p ^ 4 := by linarith
      nlinarith
    have hdiv : 1 / (1 - p / 4) ^ 4 ≤ 1 + (6 / 5 : ℝ) * p :=
      (div_le_iff₀ hden4_pos).mpr hpoly
    linarith
  have hE_le_310 : E ≤ 3 / 10 := by linarith
  have hsqrt_ge : (19 / 20 : ℝ) ≤ Real.sqrt (1 - E ^ 2) := by
    have hsq : (19 / 20 : ℝ) ^ 2 ≤ 1 - E ^ 2 := by nlinarith
    have h1 := Real.sqrt_le_sqrt hsq
    rw [Real.sqrt_sq (by norm_num : (0 : ℝ) ≤ 19 / 20)] at h1
    exact h1
  have hden_ge : (39 / 20 : ℝ) ≤ 1 + Real.sqrt (1 - E ^ 2) := by linarith
  have hS_le : sharpSpectralSumBound p ≤ (24 / 39 : ℝ) * p := by
    unfold sharpSpectralSumBound
    change E / (1 + Real.sqrt (1 - E ^ 2)) ≤ (24 / 39 : ℝ) * p
    rw [div_le_iff₀ (by linarith)]
    nlinarith
  have hS_nn : 0 ≤ sharpSpectralSumBound p := by
    unfold sharpSpectralSumBound
    exact div_nonneg hE_nn (by positivity)
  unfold psiSharp
  have hlog := log_one_add_le_self (sq_nonneg (sharpSpectralSumBound p))
  nlinarith

-- [helper]
private theorem psiSharp_le_seven_tenths_sq {p : ℝ} (hp0 : 0 ≤ p) (hp1 : p ≤ 1 / 5) :
    psiSharp p ≤ (7 / 10 : ℝ) * p ^ 2 := by
  have hexp : Real.exp p ≤ 1 / (1 - p / 4) ^ 4 := exp_le_inv_pow4 hp0 (by linarith)
  set E : ℝ := Real.exp p - 1
  have hE_nn : 0 ≤ E := by
    have := Real.one_le_exp hp0
    linarith
  have h1mp4 : 0 < 1 - p / 4 := by linarith
  have hden4_pos : 0 < (1 - p / 4) ^ 4 := pow_pos h1mp4 4
  have hE_le_lin : E ≤ (23 / 20 : ℝ) * p := by
    have hpoly : 1 ≤ (1 + (23 / 20 : ℝ) * p) * (1 - p / 4) ^ 4 := by
      have hfactor : (1 + (23 / 20 : ℝ) * p) * (1 - p / 4) ^ 4 - 1 =
          p * ((3 / 20 : ℝ) - (31 / 40 : ℝ) * p + (59 / 160 : ℝ) * p ^ 2
            - (87 / 1280 : ℝ) * p ^ 3 + (23 / 5120 : ℝ) * p ^ 4) := by ring
      have hpart1 : 0 ≤ (3 / 20 : ℝ) - (31 / 40 : ℝ) * p + (5 / 16 : ℝ) * p ^ 2 := by
        have hq : 0 ≤ (1 / 5 - p) * (3 / 4 - (5 / 16 : ℝ) * p) := by nlinarith
        nlinarith
      have hpart2 : 0 ≤ (9 / 160 : ℝ) * p ^ 2 - (87 / 1280 : ℝ) * p ^ 3 := by
        have : 0 ≤ p ^ 2 * ((9 / 160 : ℝ) - (87 / 1280 : ℝ) * p) := by nlinarith
        nlinarith
      have hp4_nn : 0 ≤ p ^ 4 := by positivity
      have hinner : 0 ≤ (3 / 20 : ℝ) - (31 / 40 : ℝ) * p + (59 / 160 : ℝ) * p ^ 2
          - (87 / 1280 : ℝ) * p ^ 3 + (23 / 5120 : ℝ) * p ^ 4 := by linarith
      nlinarith
    have hdiv : 1 / (1 - p / 4) ^ 4 ≤ 1 + (23 / 20 : ℝ) * p :=
      (div_le_iff₀ hden4_pos).mpr hpoly
    linarith
  have hE_le_23100 : E ≤ 23 / 100 := by linarith
  have hsqrt_ge : (97 / 100 : ℝ) ≤ Real.sqrt (1 - E ^ 2) := by
    have hsq : (97 / 100 : ℝ) ^ 2 ≤ 1 - E ^ 2 := by nlinarith
    have h1 := Real.sqrt_le_sqrt hsq
    rw [Real.sqrt_sq (by norm_num : (0 : ℝ) ≤ 97 / 100)] at h1
    exact h1
  have hden_ge : (197 / 100 : ℝ) ≤ 1 + Real.sqrt (1 - E ^ 2) := by linarith
  have hS_le : sharpSpectralSumBound p ≤ (115 / 197 : ℝ) * p := by
    unfold sharpSpectralSumBound
    change E / (1 + Real.sqrt (1 - E ^ 2)) ≤ (115 / 197 : ℝ) * p
    rw [div_le_iff₀ (by linarith)]
    nlinarith
  have hS_nn : 0 ≤ sharpSpectralSumBound p := by
    unfold sharpSpectralSumBound
    exact div_nonneg hE_nn (by positivity)
  unfold psiSharp
  have hlog := log_one_add_le_self (sq_nonneg (sharpSpectralSumBound p))
  nlinarith

-- [helper]
private theorem singleSlabDefect3D_step
    (Z : ℕ → ℕ → ℕ → ℝ)
    (hnonneg : ∀ a b c : ℕ,
      0 ≤ axisPurity3D_1 Z a b c ∧ 0 ≤ axisPurity3D_2 Z a b c ∧ 0 ≤ axisPurity3D_3 Z a b c)
    (hiso : ∀ a b c : ℕ, Z a b c = Z b a c ∧ Z a b c = Z a c b)
    (hsharp : ∀ a b c : ℕ,
      (axisPurity3D_1 Z a b c ≤ 1 / 4 →
        axisPurity3D_1 Z (2 * a) b c ≤ (7 / 9 : ℝ) * (axisPurity3D_1 Z a b c) ^ 2) ∧
      (axisPurity3D_2 Z a b c ≤ 1 / 4 →
        axisPurity3D_2 Z a (2 * b) c ≤ (7 / 9 : ℝ) * (axisPurity3D_2 Z a b c) ^ 2) ∧
      (axisPurity3D_3 Z a b c ≤ 1 / 4 →
        axisPurity3D_3 Z a b (2 * c) ≤ (7 / 9 : ℝ) * (axisPurity3D_3 Z a b c) ^ 2))
    (n : ℕ) (hsmall : singleSlabDefect3D Z n ≤ 1 / 18) :
    singleSlabDefect3D Z (2 * n) ≤ (63 / 4 : ℝ) * (singleSlabDefect3D Z n) ^ 2 ∧
    singleSlabDefect3D Z (2 * n) ≤ (7 / 8 : ℝ) * singleSlabDefect3D Z n := by
  set u : ℝ := singleSlabDefect3D Z n
  have hu_nn : 0 ≤ u := (hnonneg (2 * n) (2 * n) n).2.2
  -- By cubic isotropy, all three single-slab purities equal u
  have hp1_eq : axisPurity3D_1 Z n (2 * n) (2 * n) = u := by
    unfold u singleSlabDefect3D axisPurity3D_1 axisPurity3D_3
    have h1 : Z n (2 * n) (2 * n) = Z (2 * n) (2 * n) n := by
      have a := (hiso n (2 * n) (2 * n)).1
      have b := (hiso (2 * n) n (2 * n)).2
      linarith
    rw [h1]
  have hp2_eq : axisPurity3D_2 Z (2 * n) n (2 * n) = u := by
    unfold u singleSlabDefect3D axisPurity3D_2 axisPurity3D_3
    have h1 : Z (2 * n) n (2 * n) = Z (2 * n) (2 * n) n := (hiso (2 * n) n (2 * n)).2
    rw [h1]
  -- Step 1: x1 = p1(2n, 2n, 2n) <= (7/9) u^2 <= (1/20) u
  have hx1_le : axisPurity3D_1 Z (2 * n) (2 * n) (2 * n) ≤ (1 / 20 : ℝ) * u := by
    have h1 := (hsharp n (2 * n) (2 * n)).1 (by rw [hp1_eq]; linarith)
    rw [hp1_eq] at h1
    nlinarith
  -- Step 2: y1 = p2(4n, n, 2n) <= 2 u + x1 <= (41/20) u => x2 <= (1/5) u
  have hrect_12 : axisPurity3D_2 Z (4 * n) n (2 * n) ≤
      2 * axisPurity3D_2 Z (2 * n) n (2 * n) + axisPurity3D_1 Z (2 * n) (2 * n) (2 * n) := by
    have hnn := (hnonneg (2 * n) n (2 * n)).1
    have hid : axisPurity3D_2 Z (4 * n) n (2 * n) + 2 * axisPurity3D_1 Z (2 * n) n (2 * n) =
        2 * axisPurity3D_2 Z (2 * n) n (2 * n) + axisPurity3D_1 Z (2 * n) (2 * n) (2 * n) := by
      unfold axisPurity3D_1 axisPurity3D_2
      have h4 : 2 * (2 * n) = 4 * n := by omega
      rw [h4]; ring
    linarith
  have hy1_nn : 0 ≤ axisPurity3D_2 Z (4 * n) n (2 * n) := (hnonneg (4 * n) n (2 * n)).2.1
  have hy1_le : axisPurity3D_2 Z (4 * n) n (2 * n) ≤ (41 / 20 : ℝ) * u := by
    rw [hp2_eq] at hrect_12; linarith
  have hx2_le : axisPurity3D_2 Z (4 * n) (2 * n) (2 * n) ≤ (1 / 5 : ℝ) * u := by
    have h2 := (hsharp (4 * n) n (2 * n)).2.1 (by nlinarith)
    nlinarith
  -- Step 3: p3(4n, 2n, n) <= (41/20) u and p3(4n, 4n, n) <= (43/10) u <= (9/2) u
  have hrect_13 : axisPurity3D_3 Z (4 * n) (2 * n) n ≤
      2 * u + axisPurity3D_1 Z (2 * n) (2 * n) (2 * n) := by
    have hnn := (hnonneg (2 * n) (2 * n) n).1
    have hid : axisPurity3D_3 Z (4 * n) (2 * n) n + 2 * axisPurity3D_1 Z (2 * n) (2 * n) n =
        2 * u + axisPurity3D_1 Z (2 * n) (2 * n) (2 * n) := by
      unfold u singleSlabDefect3D axisPurity3D_1 axisPurity3D_3
      have h4 : 2 * (2 * n) = 4 * n := by omega
      rw [h4]; ring
    linarith
  have hrect_23 : axisPurity3D_3 Z (4 * n) (4 * n) n ≤
      2 * axisPurity3D_3 Z (4 * n) (2 * n) n + axisPurity3D_2 Z (4 * n) (2 * n) (2 * n) := by
    have hnn := (hnonneg (4 * n) (2 * n) n).2.1
    have hid : axisPurity3D_3 Z (4 * n) (4 * n) n + 2 * axisPurity3D_2 Z (4 * n) (2 * n) n =
        2 * axisPurity3D_3 Z (4 * n) (2 * n) n + axisPurity3D_2 Z (4 * n) (2 * n) (2 * n) := by
      unfold axisPurity3D_2 axisPurity3D_3
      have h4 : 2 * (2 * n) = 4 * n := by omega
      rw [h4]; ring
    linarith
  have hy2_nn : 0 ≤ axisPurity3D_3 Z (4 * n) (4 * n) n := (hnonneg (4 * n) (4 * n) n).2.2
  have hy2_le_lin : axisPurity3D_3 Z (4 * n) (4 * n) n ≤ (9 / 2 : ℝ) * u := by linarith
  have hy2_le_q : axisPurity3D_3 Z (4 * n) (4 * n) n ≤ 1 / 4 := by nlinarith
  have hfinal := (hsharp (4 * n) (4 * n) n).2.2 hy2_le_q
  have h2n_eq : singleSlabDefect3D Z (2 * n) = axisPurity3D_3 Z (4 * n) (4 * n) (2 * n) := by
    unfold singleSlabDefect3D
    have h4 : 2 * (2 * n) = 4 * n := by omega
    rw [h4]
  rw [h2n_eq]
  exact ⟨by nlinarith, by nlinarith⟩

-- [helper]
private theorem singleSlabDefect4D_step
    (Z : ℕ → ℕ → ℕ → ℕ → ℝ)
    (hnonneg : ∀ a b c d : ℕ,
      0 ≤ axisPurity4D_1 Z a b c d ∧ 0 ≤ axisPurity4D_2 Z a b c d ∧
      0 ≤ axisPurity4D_3 Z a b c d ∧ 0 ≤ axisPurity4D_4 Z a b c d)
    (hiso : ∀ a b c d : ℕ,
      Z a b c d = Z b a c d ∧ Z a b c d = Z a c b d ∧ Z a b c d = Z a b d c)
    (hsharp : ∀ a b c d : ℕ,
      (axisPurity4D_1 Z a b c d ≤ 1 / 5 →
        axisPurity4D_1 Z (2 * a) b c d ≤ (7 / 10 : ℝ) * (axisPurity4D_1 Z a b c d) ^ 2) ∧
      (axisPurity4D_2 Z a b c d ≤ 1 / 5 →
        axisPurity4D_2 Z a (2 * b) c d ≤ (7 / 10 : ℝ) * (axisPurity4D_2 Z a b c d) ^ 2) ∧
      (axisPurity4D_3 Z a b c d ≤ 1 / 5 →
        axisPurity4D_3 Z a b (2 * c) d ≤ (7 / 10 : ℝ) * (axisPurity4D_3 Z a b c d) ^ 2) ∧
      (axisPurity4D_4 Z a b c d ≤ 1 / 5 →
        axisPurity4D_4 Z a b c (2 * d) ≤ (7 / 10 : ℝ) * (axisPurity4D_4 Z a b c d) ^ 2))
    (n : ℕ) (hsmall : singleSlabDefect4D Z n ≤ 1 / 60) :
    singleSlabDefect4D Z (2 * n) ≤ (105 / 2 : ℝ) * (singleSlabDefect4D Z n) ^ 2 ∧
    singleSlabDefect4D Z (2 * n) ≤ (7 / 8 : ℝ) * singleSlabDefect4D Z n := by
  set u : ℝ := singleSlabDefect4D Z n
  have hu_nn : 0 ≤ u := (hnonneg (2 * n) (2 * n) (2 * n) n).2.2.2
  have hp1_eq : axisPurity4D_1 Z n (2 * n) (2 * n) (2 * n) = u := by
    unfold u singleSlabDefect4D axisPurity4D_1 axisPurity4D_4
    have h1 : Z n (2 * n) (2 * n) (2 * n) = Z (2 * n) (2 * n) (2 * n) n := by
      have a := (hiso n (2 * n) (2 * n) (2 * n)).1
      have b := (hiso (2 * n) n (2 * n) (2 * n)).2.1
      have c := (hiso (2 * n) (2 * n) n (2 * n)).2.2
      linarith
    rw [h1]
  have hp2_eq : axisPurity4D_2 Z (2 * n) n (2 * n) (2 * n) = u := by
    unfold u singleSlabDefect4D axisPurity4D_2 axisPurity4D_4
    have h1 : Z (2 * n) n (2 * n) (2 * n) = Z (2 * n) (2 * n) (2 * n) n := by
      have b := (hiso (2 * n) n (2 * n) (2 * n)).2.1
      have c := (hiso (2 * n) (2 * n) n (2 * n)).2.2
      linarith
    rw [h1]
  have hp3_eq : axisPurity4D_3 Z (2 * n) (2 * n) n (2 * n) = u := by
    unfold u singleSlabDefect4D axisPurity4D_3 axisPurity4D_4
    have c := (hiso (2 * n) (2 * n) n (2 * n)).2.2
    rw [c]
  -- Step 1: x1 = p1(2n, 2n, 2n, 2n) <= (7/10) u^2 <= (1/80) u
  have hx1_le : axisPurity4D_1 Z (2 * n) (2 * n) (2 * n) (2 * n) ≤ (1 / 80 : ℝ) * u := by
    have h1 := (hsharp n (2 * n) (2 * n) (2 * n)).1 (by rw [hp1_eq]; linarith)
    rw [hp1_eq] at h1
    nlinarith
  -- Step 2: p2(4n, n, 2n, 2n) <= (161/80) u => x2 = p2(4n, 2n, 2n, 2n) <= (1/20) u
  have hrect_12 : axisPurity4D_2 Z (4 * n) n (2 * n) (2 * n) ≤
      2 * u + axisPurity4D_1 Z (2 * n) (2 * n) (2 * n) (2 * n) := by
    have hnn := (hnonneg (2 * n) n (2 * n) (2 * n)).1
    have hid : axisPurity4D_2 Z (4 * n) n (2 * n) (2 * n) +
        2 * axisPurity4D_1 Z (2 * n) n (2 * n) (2 * n) =
        2 * axisPurity4D_2 Z (2 * n) n (2 * n) (2 * n) +
          axisPurity4D_1 Z (2 * n) (2 * n) (2 * n) (2 * n) := by
      unfold axisPurity4D_1 axisPurity4D_2
      have h4 : 2 * (2 * n) = 4 * n := by omega
      rw [h4]; ring
    rw [hp2_eq] at hid
    linarith
  have hy1_nn := (hnonneg (4 * n) n (2 * n) (2 * n)).2.1
  have hy1_le : axisPurity4D_2 Z (4 * n) n (2 * n) (2 * n) ≤ (161 / 80 : ℝ) * u := by linarith
  have hx2_le : axisPurity4D_2 Z (4 * n) (2 * n) (2 * n) (2 * n) ≤ (1 / 20 : ℝ) * u := by
    have h2 := (hsharp (4 * n) n (2 * n) (2 * n)).2.1 (by nlinarith)
    nlinarith
  -- Step 3: p3(4n, 4n, n, 2n) <= (163/40) u => x3 = p3(4n, 4n, 2n, 2n) <= (1/5) u
  have hrect_13 : axisPurity4D_3 Z (4 * n) (2 * n) n (2 * n) ≤
      2 * u + axisPurity4D_1 Z (2 * n) (2 * n) (2 * n) (2 * n) := by
    have hnn := (hnonneg (2 * n) (2 * n) n (2 * n)).1
    have hid : axisPurity4D_3 Z (4 * n) (2 * n) n (2 * n) +
        2 * axisPurity4D_1 Z (2 * n) (2 * n) n (2 * n) =
        2 * axisPurity4D_3 Z (2 * n) (2 * n) n (2 * n) +
          axisPurity4D_1 Z (2 * n) (2 * n) (2 * n) (2 * n) := by
      unfold axisPurity4D_1 axisPurity4D_3
      have h4 : 2 * (2 * n) = 4 * n := by omega
      rw [h4]; ring
    rw [hp3_eq] at hid
    linarith
  have hrect_23 : axisPurity4D_3 Z (4 * n) (4 * n) n (2 * n) ≤
      2 * axisPurity4D_3 Z (4 * n) (2 * n) n (2 * n) +
        axisPurity4D_2 Z (4 * n) (2 * n) (2 * n) (2 * n) := by
    have hnn := (hnonneg (4 * n) (2 * n) n (2 * n)).2.1
    have hid : axisPurity4D_3 Z (4 * n) (4 * n) n (2 * n) +
        2 * axisPurity4D_2 Z (4 * n) (2 * n) n (2 * n) =
        2 * axisPurity4D_3 Z (4 * n) (2 * n) n (2 * n) +
          axisPurity4D_2 Z (4 * n) (2 * n) (2 * n) (2 * n) := by
      unfold axisPurity4D_2 axisPurity4D_3
      have h4 : 2 * (2 * n) = 4 * n := by omega
      rw [h4]; ring
    linarith
  have hy2_nn := (hnonneg (4 * n) (4 * n) n (2 * n)).2.2.1
  have hy2_le : axisPurity4D_3 Z (4 * n) (4 * n) n (2 * n) ≤ (163 / 40 : ℝ) * u := by linarith
  have hx3_le : axisPurity4D_3 Z (4 * n) (4 * n) (2 * n) (2 * n) ≤ (1 / 5 : ℝ) * u := by
    have h3 := (hsharp (4 * n) (4 * n) n (2 * n)).2.2.1 (by nlinarith)
    nlinarith
  -- Step 4: p4(4n, 4n, 4n, n) <= (167/20) u => p4(4n, 4n, 4n, 2n) <= (7/8) u
  have hrect_14 : axisPurity4D_4 Z (4 * n) (2 * n) (2 * n) n ≤
      2 * u + axisPurity4D_1 Z (2 * n) (2 * n) (2 * n) (2 * n) := by
    have hnn := (hnonneg (2 * n) (2 * n) (2 * n) n).1
    have hid : axisPurity4D_4 Z (4 * n) (2 * n) (2 * n) n +
        2 * axisPurity4D_1 Z (2 * n) (2 * n) (2 * n) n =
        2 * u + axisPurity4D_1 Z (2 * n) (2 * n) (2 * n) (2 * n) := by
      unfold u singleSlabDefect4D axisPurity4D_1 axisPurity4D_4
      have h4 : 2 * (2 * n) = 4 * n := by omega
      rw [h4]; ring
    linarith
  have hrect_24 : axisPurity4D_4 Z (4 * n) (4 * n) (2 * n) n ≤
      2 * axisPurity4D_4 Z (4 * n) (2 * n) (2 * n) n +
        axisPurity4D_2 Z (4 * n) (2 * n) (2 * n) (2 * n) := by
    have hnn := (hnonneg (4 * n) (2 * n) (2 * n) n).2.1
    have hid : axisPurity4D_4 Z (4 * n) (4 * n) (2 * n) n +
        2 * axisPurity4D_2 Z (4 * n) (2 * n) (2 * n) n =
        2 * axisPurity4D_4 Z (4 * n) (2 * n) (2 * n) n +
          axisPurity4D_2 Z (4 * n) (2 * n) (2 * n) (2 * n) := by
      unfold axisPurity4D_2 axisPurity4D_4
      have h4 : 2 * (2 * n) = 4 * n := by omega
      rw [h4]; ring
    linarith
  have hrect_34 : axisPurity4D_4 Z (4 * n) (4 * n) (4 * n) n ≤
      2 * axisPurity4D_4 Z (4 * n) (4 * n) (2 * n) n +
        axisPurity4D_3 Z (4 * n) (4 * n) (2 * n) (2 * n) := by
    have hnn := (hnonneg (4 * n) (4 * n) (2 * n) n).2.2.1
    have hid : axisPurity4D_4 Z (4 * n) (4 * n) (4 * n) n +
        2 * axisPurity4D_3 Z (4 * n) (4 * n) (2 * n) n =
        2 * axisPurity4D_4 Z (4 * n) (4 * n) (2 * n) n +
          axisPurity4D_3 Z (4 * n) (4 * n) (2 * n) (2 * n) := by
      unfold axisPurity4D_3 axisPurity4D_4
      have h4 : 2 * (2 * n) = 4 * n := by omega
      rw [h4]; ring
    linarith
  have hy3_nn := (hnonneg (4 * n) (4 * n) (4 * n) n).2.2.2
  have hy3_le : axisPurity4D_4 Z (4 * n) (4 * n) (4 * n) n ≤ (167 / 20 : ℝ) * u := by linarith
  have hfinal := (hsharp (4 * n) (4 * n) (4 * n) n).2.2.2 (by nlinarith)
  have h2n_eq : singleSlabDefect4D Z (2 * n) = axisPurity4D_4 Z (4 * n) (4 * n) (4 * n) (2 * n) := by
    unfold singleSlabDefect4D
    have h4 : 2 * (2 * n) = 4 * n := by omega
    rw [h4]
  rw [h2n_eq]
  exact ⟨by nlinarith, by nlinarith⟩

/-- **Theorem 1 (Sharp Single-Slab 3D and 4D Purity-Doubling Contraction):**
    1. Unconditional sharp 1D purity squaring `p(2L) <= psiSharp(p(L))` for all positive finite
       transfer spectra with `p(L) < log 2`, with elementary bounds `psiSharp(p) <= (7/9) p^2` on
       `[0, 1/4]` and `psiSharp(p) <= (7/10) p^2` on `[0, 1/5]`.
    2. For any 3D isotropic reflection-positive partition function satisfying the rational `(7/9) p^2`
       envelope and `C_3(n_0) <= 1/18` (`227.6x` larger than the prior 4D hypercube threshold `2^{-12}`),
       both `C_3(2^k n_0) <= (7/8)^k C_3(n_0)` and `(63/4) C_3(2^k n_0) <= (7/8)^(2^k)` hold for
       every doubling scale `k`.
    3. For any 4D isotropic reflection-positive partition function satisfying the `(7/10) p^2`
       envelope and `C_4(n_0) <= 1/60` (`68.3x` larger than `2^{-12}`), both
       `C_4(2^k n_0) <= (7/8)^k C_4(n_0)` and `(105/2) C_4(2^k n_0) <= (7/8)^(2^k)` hold for
       every doubling scale `k`. -/
theorem thm_ym3d_sharp_single_slab_contraction :
    (∀ {m : ℕ} (r : Fin m → ℝ),
      (∀ j, 0 ≤ r j) → (∀ j, r j ≤ 1) → spectralPurity r < Real.log 2 →
      spectralPurity (fun j => (r j) ^ 2) ≤ psiSharp (spectralPurity r)) ∧
    (∀ p : ℝ, 0 ≤ p → p ≤ 1 / 4 → psiSharp p ≤ (7 / 9 : ℝ) * p ^ 2) ∧
    (∀ p : ℝ, 0 ≤ p → p ≤ 1 / 5 → psiSharp p ≤ (7 / 10 : ℝ) * p ^ 2) ∧
    (∀ (Z3 : ℕ → ℕ → ℕ → ℝ) (n0 : ℕ),
      (∀ a b c, 0 ≤ axisPurity3D_1 Z3 a b c ∧ 0 ≤ axisPurity3D_2 Z3 a b c ∧
        0 ≤ axisPurity3D_3 Z3 a b c) →
      (∀ a b c, Z3 a b c = Z3 b a c ∧ Z3 a b c = Z3 a c b) →
      (∀ a b c,
        (axisPurity3D_1 Z3 a b c ≤ 1 / 4 →
          axisPurity3D_1 Z3 (2 * a) b c ≤ (7 / 9 : ℝ) * (axisPurity3D_1 Z3 a b c) ^ 2) ∧
        (axisPurity3D_2 Z3 a b c ≤ 1 / 4 →
          axisPurity3D_2 Z3 a (2 * b) c ≤ (7 / 9 : ℝ) * (axisPurity3D_2 Z3 a b c) ^ 2) ∧
        (axisPurity3D_3 Z3 a b c ≤ 1 / 4 →
          axisPurity3D_3 Z3 a b (2 * c) ≤ (7 / 9 : ℝ) * (axisPurity3D_3 Z3 a b c) ^ 2)) →
      singleSlabDefect3D Z3 n0 ≤ 1 / 18 →
      ∀ k : ℕ, singleSlabDefect3D Z3 (2 ^ k * n0) ≤ (7 / 8 : ℝ) ^ k * singleSlabDefect3D Z3 n0 ∧
        (63 / 4 : ℝ) * singleSlabDefect3D Z3 (2 ^ k * n0) ≤ (7 / 8 : ℝ) ^ (2 ^ k)) ∧
    (∀ (Z4 : ℕ → ℕ → ℕ → ℕ → ℝ) (n0 : ℕ),
      (∀ a b c d, 0 ≤ axisPurity4D_1 Z4 a b c d ∧ 0 ≤ axisPurity4D_2 Z4 a b c d ∧
        0 ≤ axisPurity4D_3 Z4 a b c d ∧ 0 ≤ axisPurity4D_4 Z4 a b c d) →
      (∀ a b c d,
        Z4 a b c d = Z4 b a c d ∧ Z4 a b c d = Z4 a c b d ∧ Z4 a b c d = Z4 a b d c) →
      (∀ a b c d,
        (axisPurity4D_1 Z4 a b c d ≤ 1 / 5 →
          axisPurity4D_1 Z4 (2 * a) b c d ≤ (7 / 10 : ℝ) * (axisPurity4D_1 Z4 a b c d) ^ 2) ∧
        (axisPurity4D_2 Z4 a b c d ≤ 1 / 5 →
          axisPurity4D_2 Z4 a (2 * b) c d ≤ (7 / 10 : ℝ) * (axisPurity4D_2 Z4 a b c d) ^ 2) ∧
        (axisPurity4D_3 Z4 a b c d ≤ 1 / 5 →
          axisPurity4D_3 Z4 a b (2 * c) d ≤ (7 / 10 : ℝ) * (axisPurity4D_3 Z4 a b c d) ^ 2) ∧
        (axisPurity4D_4 Z4 a b c d ≤ 1 / 5 →
          axisPurity4D_4 Z4 a b c (2 * d) ≤ (7 / 10 : ℝ) * (axisPurity4D_4 Z4 a b c d) ^ 2)) →
      singleSlabDefect4D Z4 n0 ≤ 1 / 60 →
      ∀ k : ℕ, singleSlabDefect4D Z4 (2 ^ k * n0) ≤ (7 / 8 : ℝ) ^ k * singleSlabDefect4D Z4 n0 ∧
        (105 / 2 : ℝ) * singleSlabDefect4D Z4 (2 ^ k * n0) ≤ (7 / 8 : ℝ) ^ (2 ^ k)) := by
  refine ⟨fun r hr0 hr1 hlt => spectralPurity_sq_le_psiSharp r hr0 hr1 hlt,
    fun p hp0 hp1 => psiSharp_le_seven_ninths_sq hp0 hp1,
    fun p hp0 hp1 => psiSharp_le_seven_tenths_sq hp0 hp1, ?_, ?_⟩
  · intro Z3 n0 hnn hiso hsharp hbase k
    induction k with
    | zero =>
      simp only [pow_zero, one_mul, pow_one]
      exact ⟨le_rfl, by linarith⟩
    | succ k ih =>
      have hpow_le : (7 / 8 : ℝ) ^ k ≤ 1 := pow_le_one₀ (by norm_num) (by norm_num)
      have hu_nn : 0 ≤ singleSlabDefect3D Z3 n0 := (hnn (2 * n0) (2 * n0) n0).2.2
      have hsmall_k : singleSlabDefect3D Z3 (2 ^ k * n0) ≤ 1 / 18 := by
        have : (7 / 8 : ℝ) ^ k * singleSlabDefect3D Z3 n0 ≤ singleSlabDefect3D Z3 n0 := by nlinarith
        linarith [ih.1]
      have hstep := singleSlabDefect3D_step Z3 hnn hiso hsharp (2 ^ k * n0) hsmall_k
      have hidx : 2 ^ (k + 1) * n0 = 2 * (2 ^ k * n0) := by ring
      have huk_nn : 0 ≤ singleSlabDefect3D Z3 (2 ^ k * n0) :=
        (hnn (2 * (2 ^ k * n0)) (2 * (2 ^ k * n0)) (2 ^ k * n0)).2.2
      have hpow2 : (7 / 8 : ℝ) ^ (2 ^ (k + 1)) = ((7 / 8 : ℝ) ^ (2 ^ k)) ^ 2 := by
        rw [pow_succ, mul_two, pow_add, sq]
      rw [hidx, pow_succ, hpow2]
      exact ⟨by nlinarith [ih.1, hstep.2], by nlinarith [ih.2, hstep.1]⟩
  · intro Z4 n0 hnn hiso hsharp hbase k
    induction k with
    | zero =>
      simp only [pow_zero, one_mul, pow_one]
      exact ⟨le_rfl, by linarith⟩
    | succ k ih =>
      have hpow_le : (7 / 8 : ℝ) ^ k ≤ 1 := pow_le_one₀ (by norm_num) (by norm_num)
      have hu_nn : 0 ≤ singleSlabDefect4D Z4 n0 := (hnn (2 * n0) (2 * n0) (2 * n0) n0).2.2.2
      have hsmall_k : singleSlabDefect4D Z4 (2 ^ k * n0) ≤ 1 / 60 := by
        have : (7 / 8 : ℝ) ^ k * singleSlabDefect4D Z4 n0 ≤ singleSlabDefect4D Z4 n0 := by nlinarith
        linarith [ih.1]
      have hstep := singleSlabDefect4D_step Z4 hnn hiso hsharp (2 ^ k * n0) hsmall_k
      have hidx : 2 ^ (k + 1) * n0 = 2 * (2 ^ k * n0) := by ring
      have huk_nn : 0 ≤ singleSlabDefect4D Z4 (2 ^ k * n0) :=
        (hnn (2 * (2 ^ k * n0)) (2 * (2 ^ k * n0)) (2 * (2 ^ k * n0)) (2 ^ k * n0)).2.2.2
      have hpow2 : (7 / 8 : ℝ) ^ (2 ^ (k + 1)) = ((7 / 8 : ℝ) ^ (2 ^ k)) ^ 2 := by
        rw [pow_succ, mul_two, pow_add, sq]
      rw [hidx, pow_succ, hpow2]
      exact ⟨by nlinarith [ih.1, hstep.2], by nlinarith [ih.2, hstep.1]⟩

/-! ## Section 2: Lott-O'Neill Quotient Bakry-Emery Identity & Paramagnetic `-4 sin(theta)` Obstruction -/

/-- Exact warped-fiber Bakry-Emery cancellation: `Ric_B + Hess(-k log f) = Ric_P + k (f'/f)^2`. -/
noncomputable def lottFiberSecondDerivativeCancel (ricP k f fp fpp : ℝ) : ℝ :=
  (ricP + k * (fpp / f)) + (-k * (fpp / f - (fp / f) ^ 2))

/-- Quotient Bakry-Emery geometric boost `2 * sum_i a_i^2 + sum_a t_a^2` from O'Neill `A` and fiber `T`. -/
def lottQuotientBoost {m k : ℕ} (aNorm : Fin m → ℝ) (tNorm : Fin k → ℝ) : ℝ :=
  2 * (∑ i : Fin m, (aNorm i) ^ 2) + ∑ j : Fin k, (tNorm j) ^ 2

/-- Quaternion Lie bracket `[x.q, y.q] = 2 (x x y) . q` in `su(2)`. -/
def su2Bracket (x y : Fin 3 → ℝ) : Fin 3 → ℝ
  | ⟨0, _⟩ => 2 * (x 1 * y 2 - x 2 * y 1)
  | ⟨1, _⟩ => 2 * (x 2 * y 0 - x 0 * y 2)
  | ⟨2, _⟩ => 2 * (x 0 * y 1 - x 1 * y 0)

/-- Exact 4-link commutator Wilson energy `-q_0(exp(t q_1) exp(-t q_2) exp(-t q_1) exp(t q_2) exp(theta q_3))`
    evaluating identically to `-(1 - 2 sin^4 t) cos(theta) - 2 cos^2 t sin^2 t sin(theta)`. -/
noncomputable def commutatorPlaquetteEnergy (theta t : ℝ) : ℝ :=
  -(1 - 2 * (Real.sin t) ^ 4) * Real.cos theta
    - 2 * (Real.cos t) ^ 2 * (Real.sin t) ^ 2 * Real.sin theta

-- [helper]
private theorem commutatorPlaquetteEnergy_deriv (theta t : ℝ) :
    HasDerivAt (commutatorPlaquetteEnergy theta)
      (8 * (Real.sin t) ^ 3 * Real.cos t * Real.cos theta
        - 4 * Real.sin t * Real.cos t * ((Real.cos t) ^ 2 - (Real.sin t) ^ 2) * Real.sin theta) t := by
  unfold commutatorPlaquetteEnergy
  have hs := Real.hasDerivAt_sin t
  have hc := Real.hasDerivAt_cos t
  have h1 : HasDerivAt (fun x => -(1 - 2 * (Real.sin x) ^ 4) * Real.cos theta)
      (8 * (Real.sin t) ^ 3 * Real.cos t * Real.cos theta) t := by
    have hpow : HasDerivAt (fun x => (Real.sin x) ^ 4) (4 * (Real.sin t) ^ 3 * Real.cos t) t := by
      have h := hs.fun_pow 4
      convert h using 1
    have hlin : HasDerivAt (fun x => -(1 - 2 * (Real.sin x) ^ 4))
        (8 * (Real.sin t) ^ 3 * Real.cos t) t := by
      have h := ((hpow.const_mul 2).const_sub 1).neg
      convert h using 1
      ring
    have hmul := hlin.mul_const (Real.cos theta)
    convert hmul using 1
  have h2 : HasDerivAt (fun x => 2 * (Real.cos x) ^ 2 * (Real.sin x) ^ 2 * Real.sin theta)
      (4 * Real.sin t * Real.cos t * ((Real.cos t) ^ 2 - (Real.sin t) ^ 2) * Real.sin theta) t := by
    have hc2 : HasDerivAt (fun x => (Real.cos x) ^ 2) (2 * Real.cos t * (-Real.sin t)) t := by
      have h := hc.fun_pow 2
      convert h using 1
      ring
    have hs2 : HasDerivAt (fun x => (Real.sin x) ^ 2) (2 * Real.sin t * Real.cos t) t := by
      have h := hs.fun_pow 2
      convert h using 1
      ring
    have hprod := (hc2.const_mul 2).mul hs2
    have hmul := hprod.mul_const (Real.sin theta)
    convert hmul using 1
    ring
  exact h1.sub h2

-- [helper]
private theorem commutatorPlaquetteEnergy_second_deriv_zero (theta : ℝ) :
    HasDerivAt
      (fun t => 8 * (Real.sin t) ^ 3 * Real.cos t * Real.cos theta
        - 4 * Real.sin t * Real.cos t * ((Real.cos t) ^ 2 - (Real.sin t) ^ 2) * Real.sin theta)
      (-4 * Real.sin theta) 0 := by
  have hs := Real.hasDerivAt_sin 0
  have hc := Real.hasDerivAt_cos 0
  have hterm1 : HasDerivAt
      (fun t => 8 * (Real.sin t) ^ 3 * Real.cos t * Real.cos theta) 0 0 := by
    have hs3 : HasDerivAt (fun t => (Real.sin t) ^ 3) 0 0 := by
      have h := hs.fun_pow 3
      convert h using 1
      simp
    have hprod := (hs3.const_mul 8).mul hc
    have hmul := hprod.mul_const (Real.cos theta)
    convert hmul using 1
    simp
  have hterm2 : HasDerivAt
      (fun t => 4 * Real.sin t * Real.cos t * ((Real.cos t) ^ 2 - (Real.sin t) ^ 2) * Real.sin theta)
      (4 * Real.sin theta) 0 := by
    have hsc := (hs.const_mul 4).mul hc
    have hc2 : HasDerivAt (fun t => (Real.cos t) ^ 2) 0 0 := by
      have h := hc.fun_pow 2
      convert h using 1
      simp
    have hs2 : HasDerivAt (fun t => (Real.sin t) ^ 2) 0 0 := by
      have h := hs.fun_pow 2
      convert h using 1
      simp
    have hdiff := hc2.sub hs2
    have hprod := hsc.mul hdiff
    have hmul := hprod.mul_const (Real.sin theta)
    convert hmul using 1
    simp
  have hsub := hterm1.sub hterm2
  convert hsub using 1
  ring

/-- **Theorem 2 (Algebraic Core of Lott-O'Neill Positivity & Ambient Single-Plaquette Commutator Curvature):**
    1. Exact 1D scalar warped-fiber cancellation: `Ric_B + Hess(-k log h) = Ric_P + k (h'/h)^2 >= Ric_P`.
    2. Exact nonnegativity `lottQuotientBoost aNorm tNorm >= 0`, exact vanishing for Abelian `U(1)`
       (`aNorm = 0, tNorm = 0`), unit separation witnesses (`2` and `1`), and non-Abelian `su(2)`
       bracket witness `||[q_1, q_2]||^2 = 4 > 0`.
    3. Exact ambient 4-link single-plaquette commutator derivatives: for EVERY `theta in (0, pi)`,
       `commutatorPlaquetteEnergy theta` satisfies `f'(0) = 0` and `f''(0) = -4 sin(theta) < 0`.
       (On an isolated single plaquette the 4-link tangent is vertical; genuinely horizontal
       multi-plaquette periodic-torus Landau modes are audited numerically in the Rust lab.) -/
theorem thm_ym3d_lott_oneill_quotient_curvature_and_paramagnetic_obstruction :
    (∀ ricP k f fp fpp : ℝ, 0 ≤ k → f ≠ 0 →
      lottFiberSecondDerivativeCancel ricP k f fp fpp = ricP + k * (fp / f) ^ 2 ∧
      ricP ≤ lottFiberSecondDerivativeCancel ricP k f fp fpp) ∧
    (∀ {m k : ℕ} (aNorm : Fin m → ℝ) (tNorm : Fin k → ℝ),
      0 ≤ lottQuotientBoost aNorm tNorm) ∧
    (∀ {m k : ℕ},
      lottQuotientBoost (fun _ : Fin m => (0 : ℝ)) (fun _ : Fin k => (0 : ℝ)) = 0) ∧
    (lottQuotientBoost (![1]) (![0]) = 2 ∧ lottQuotientBoost (![0]) (![1]) = 1) ∧
    (∃ x y : Fin 3 → ℝ, ∑ i : Fin 3, (su2Bracket x y i) ^ 2 = 4) ∧
    (∀ theta : ℝ, 0 < theta → theta < Real.pi →
      HasDerivAt (commutatorPlaquetteEnergy theta) 0 0 ∧
      HasDerivAt (deriv (commutatorPlaquetteEnergy theta)) (-4 * Real.sin theta) 0 ∧
      -4 * Real.sin theta < 0) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro ricP k f fp fpp hk _hf
    unfold lottFiberSecondDerivativeCancel
    constructor
    · ring
    · have hsq : 0 ≤ k * (fp / f) ^ 2 := mul_nonneg hk (sq_nonneg (fp / f))
      linarith
  · intro m k aNorm tNorm
    unfold lottQuotientBoost
    have h1 : 0 ≤ ∑ i : Fin m, (aNorm i) ^ 2 := Finset.sum_nonneg (fun i _ => sq_nonneg (aNorm i))
    have h2 : 0 ≤ ∑ j : Fin k, (tNorm j) ^ 2 := Finset.sum_nonneg (fun j _ => sq_nonneg (tNorm j))
    linarith
  · intro m k
    unfold lottQuotientBoost
    simp
  · constructor
    · unfold lottQuotientBoost; simp
    · unfold lottQuotientBoost; simp
  · refine ⟨fun i => if i = 0 then 1 else 0, fun i => if i = 1 then 1 else 0, ?_⟩
    simp [Fin.sum_univ_three, su2Bracket]
    norm_num
  · intro theta hth0 hthpi
    have hderiv_all : ∀ t : ℝ, deriv (commutatorPlaquetteEnergy theta) t =
        8 * (Real.sin t) ^ 3 * Real.cos t * Real.cos theta
          - 4 * Real.sin t * Real.cos t * ((Real.cos t) ^ 2 - (Real.sin t) ^ 2) * Real.sin theta :=
      fun t => (commutatorPlaquetteEnergy_deriv theta t).deriv
    have h1 : HasDerivAt (commutatorPlaquetteEnergy theta) 0 0 := by
      have h := commutatorPlaquetteEnergy_deriv theta 0
      simpa using h
    have h2 : HasDerivAt (deriv (commutatorPlaquetteEnergy theta)) (-4 * Real.sin theta) 0 := by
      have hfun : deriv (commutatorPlaquetteEnergy theta) =
          fun t => 8 * (Real.sin t) ^ 3 * Real.cos t * Real.cos theta
            - 4 * Real.sin t * Real.cos t * ((Real.cos t) ^ 2 - (Real.sin t) ^ 2) * Real.sin theta :=
        funext hderiv_all
      rw [hfun]
      exact commutatorPlaquetteEnergy_second_deriv_zero theta
    have hsin_pos : 0 < Real.sin theta := Real.sin_pos_of_pos_of_lt_pi hth0 hthpi
    exact ⟨h1, h2, by linarith⟩

/-! ## Section 3: Karabali-Nair `H^3` Geodesic Distance Convexity (Omitting the Wess-Zumino 3-Form and Magnetic Potential) & Bare Kinetic Scale -/

/-- Minkowski inner product `<u, v>_M = u_0 v_0 - u_1 v_1 - u_2 v_2 - u_3 v_3` on `R^{1,3}`. -/
def minkowskiDot (u v : Fin 4 → ℝ) : ℝ :=
  u 0 * v 0 - u 1 * v 1 - u 2 * v 2 - u 3 * v 3

/-- Predicate placing `u` on the future sheet of the unit hyperboloid `H^3 = SL(2,C)/SU(2)`. -/
def onHyperboloid3 (u : Fin 4 → ℝ) : Prop :=
  minkowskiDot u u = 1 ∧ 0 < u 0

/-- Exact unit-speed geodesic `gamma(t) = cosh(t) u + sinh(t) w` on `H^3`. -/
noncomputable def h3Geodesic (u w : Fin 4 → ℝ) (t : ℝ) : Fin 4 → ℝ :=
  fun i => Real.cosh t * u i + Real.sinh t * w i

/-- Karabali-Nair bare kinetic mass gap `m_0 = g^2 C_A / (2 pi)`. -/
noncomputable def karabaliNairBareGap (gSq cAdjoint : ℝ) : ℝ :=
  gSq * cAdjoint / (2 * Real.pi)

-- [helper]
private theorem minkowskiDot_ge_one_on_h3 (u y : Fin 4 → ℝ)
    (hu : onHyperboloid3 u) (hy : onHyperboloid3 y) :
    1 ≤ minkowskiDot u y := by
  have hu_eq : u 0 ^ 2 = 1 + (u 1 ^ 2 + u 2 ^ 2 + u 3 ^ 2) := by
    have := hu.1; unfold minkowskiDot at this; linarith
  have hy_eq : y 0 ^ 2 = 1 + (y 1 ^ 2 + y 2 ^ 2 + y 3 ^ 2) := by
    have := hy.1; unfold minkowskiDot at this; linarith
  set su : ℝ := u 1 ^ 2 + u 2 ^ 2 + u 3 ^ 2
  set sy : ℝ := y 1 ^ 2 + y 2 ^ 2 + y 3 ^ 2
  set sp : ℝ := u 1 * y 1 + u 2 * y 2 + u 3 * y 3
  have hcs : sp ^ 2 ≤ su * sy := by
    have hlag : su * sy - sp ^ 2 =
        (u 1 * y 2 - u 2 * y 1) ^ 2 + (u 1 * y 3 - u 3 * y 1) ^ 2 + (u 2 * y 3 - u 3 * y 2) ^ 2 := by
      unfold su sy sp; ring
    nlinarith [sq_nonneg (u 1 * y 2 - u 2 * y 1), sq_nonneg (u 1 * y 3 - u 3 * y 1),
      sq_nonneg (u 2 * y 3 - u 3 * y 2)]
  have hprod_ge : (1 + sp) ^ 2 ≤ (u 0 * y 0) ^ 2 := by
    have h1 : (u 0 * y 0) ^ 2 = (1 + su) * (1 + sy) := by
      calc (u 0 * y 0) ^ 2 = u 0 ^ 2 * y 0 ^ 2 := by ring
        _ = (1 + su) * (1 + sy) := by rw [hu_eq, hy_eq]
    have h2 : (1 + su) * (1 + sy) - (1 + sp) ^ 2 =
        (su + sy - 2 * sp) + (su * sy - sp ^ 2) := by ring
    have h3 : 0 ≤ su + sy - 2 * sp := by
      have : su + sy - 2 * sp = (u 1 - y 1) ^ 2 + (u 2 - y 2) ^ 2 + (u 3 - y 3) ^ 2 := by
        unfold su sy sp; ring
      nlinarith [sq_nonneg (u 1 - y 1), sq_nonneg (u 2 - y 2), sq_nonneg (u 3 - y 3)]
    nlinarith
  have huy_pos : 0 < u 0 * y 0 := mul_pos hu.2 hy.2
  have hle : 1 + sp ≤ u 0 * y 0 := by nlinarith
  unfold minkowskiDot
  linarith

-- [helper]
private theorem h3Geodesic_on_h3 (u w : Fin 4 → ℝ) (hu : onHyperboloid3 u)
    (horth : minkowskiDot u w = 0) (hw : minkowskiDot w w = -1) (t : ℝ) :
    onHyperboloid3 (h3Geodesic u w t) := by
  constructor
  · have hid : minkowskiDot (h3Geodesic u w t) (h3Geodesic u w t) =
        (Real.cosh t) ^ 2 * minkowskiDot u u +
        2 * Real.cosh t * Real.sinh t * minkowskiDot u w +
        (Real.sinh t) ^ 2 * minkowskiDot w w := by
      unfold minkowskiDot h3Geodesic; ring
    rw [hid, hu.1, horth, hw]
    have hcs := Real.cosh_sq_sub_sinh_sq t
    linarith
  · have hw0_lt : |w 0| < u 0 := by
      have hu_eq : u 0 ^ 2 = 1 + (u 1 ^ 2 + u 2 ^ 2 + u 3 ^ 2) := by
        have := hu.1; unfold minkowskiDot at this; linarith
      have hw_eq : w 1 ^ 2 + w 2 ^ 2 + w 3 ^ 2 = 1 + w 0 ^ 2 := by
        unfold minkowskiDot at hw; linarith
      have horth_eq : u 0 * w 0 = u 1 * w 1 + u 2 * w 2 + u 3 * w 3 := by
        unfold minkowskiDot at horth; linarith
      set su : ℝ := u 1 ^ 2 + u 2 ^ 2 + u 3 ^ 2
      set sw : ℝ := w 1 ^ 2 + w 2 ^ 2 + w 3 ^ 2
      set sp : ℝ := u 1 * w 1 + u 2 * w 2 + u 3 * w 3
      have hcs : sp ^ 2 ≤ su * sw := by
        have hlag : su * sw - sp ^ 2 =
            (u 1 * w 2 - u 2 * w 1) ^ 2 + (u 1 * w 3 - u 3 * w 1) ^ 2 + (u 2 * w 3 - u 3 * w 2) ^ 2 := by
          unfold su sw sp; ring
        nlinarith [sq_nonneg (u 1 * w 2 - u 2 * w 1), sq_nonneg (u 1 * w 3 - u 3 * w 1),
          sq_nonneg (u 2 * w 3 - u 3 * w 2)]
      have hsq_lt : w 0 ^ 2 < u 0 ^ 2 := by
        have hcs2 : (u 0 * w 0) ^ 2 ≤ su * (1 + w 0 ^ 2) := by
          rw [horth_eq, ← hw_eq]
          exact hcs
        nlinarith
      have habs : |w 0| ^ 2 < u 0 ^ 2 := by simpa [sq_abs] using hsq_lt
      nlinarith [hu.2, abs_nonneg (w 0)]
    have hcosh_gt : |Real.sinh t| < Real.cosh t := by
      have hcs := Real.cosh_sq_sub_sinh_sq t
      have hcp : 0 < Real.cosh t := Real.cosh_pos t
      have : |Real.sinh t| ^ 2 < (Real.cosh t) ^ 2 := by
        rw [sq_abs]; linarith
      nlinarith [abs_nonneg (Real.sinh t)]
    have hprod_lt : |Real.sinh t * w 0| < Real.cosh t * u 0 := by
      rw [abs_mul]
      have h1 : |Real.sinh t| * |w 0| ≤ |Real.sinh t| * u 0 :=
        mul_le_mul_of_nonneg_left (le_of_lt hw0_lt) (abs_nonneg _)
      have h2 : |Real.sinh t| * u 0 < Real.cosh t * u 0 :=
        mul_lt_mul_of_pos_right hcosh_gt hu.2
      linarith
    have hneg := neg_abs_le (Real.sinh t * w 0)
    unfold h3Geodesic
    linarith

-- [helper]
private theorem hasDerivAt_cosh_local (t : ℝ) : HasDerivAt Real.cosh (Real.sinh t) t := by
  have hfun : Real.cosh = fun s => (Real.exp s + Real.exp (-s)) / 2 :=
    funext Real.cosh_eq
  rw [hfun, Real.sinh_eq]
  have h1 := Real.hasDerivAt_exp t
  have h2 : HasDerivAt (fun s => Real.exp (-s)) (-Real.exp (-t)) t := by
    have h := (hasDerivAt_neg t).exp
    convert h using 1
    ring
  have h3 := (h1.add h2).div_const 2
  convert h3 using 1

-- [helper]
private theorem hasDerivAt_sinh_local (t : ℝ) : HasDerivAt Real.sinh (Real.cosh t) t := by
  have hfun : Real.sinh = fun s => (Real.exp s - Real.exp (-s)) / 2 :=
    funext Real.sinh_eq
  rw [hfun, Real.cosh_eq]
  have h1 := Real.hasDerivAt_exp t
  have h2 : HasDerivAt (fun s => Real.exp (-s)) (-Real.exp (-t)) t := by
    have h := (hasDerivAt_neg t).exp
    convert h using 1
    ring
  have h3 := (h1.sub h2).div_const 2
  convert h3 using 1
  ring

/-- **Theorem 3 (Hyperbolic `H^3` Distance-Potential Convexity vs Compact `S^3` Concavity & Bare Scale):**
    1. For ANY two points `u, y in H^3` and ANY unit tangent `w` at `u`, the geodesic distance-potential
       `f(t) = cosh(d_{H^3}(gamma(t), y)) = minkowskiDot (h3Geodesic u w t) y` satisfies
       `f''(t) = f(t) >= 1 > 0` for ALL `t in R` (global strict geodesic convexity, never turning concave).
    2. By contrast, the compact `S^3` cosine potential `g(theta) = 1 - cos(theta)` satisfies
       `g'(pi) = 0` and `g''(pi) = -1 < 0`.
    3. The defined Karabali-Nair bare kinetic scale `m_0 = g^2 C_A / (2 pi)` evaluates to
       `g^2 / pi > 0` for `SU(2)` (`C_A = 2`) and `0` for Abelian `U(1)` (`C_A = 0`). -/
theorem thm_ym3d_karabali_nair_h3_geodesic_convexity_and_bare_gap :
    (∀ (u y w : Fin 4 → ℝ), onHyperboloid3 u → onHyperboloid3 y →
      minkowskiDot u w = 0 → minkowskiDot w w = -1 →
      ∀ t : ℝ,
        HasDerivAt (fun s => minkowskiDot (h3Geodesic u w s) y)
          (Real.sinh t * minkowskiDot u y + Real.cosh t * minkowskiDot w y) t ∧
        HasDerivAt (fun s => Real.sinh s * minkowskiDot u y + Real.cosh s * minkowskiDot w y)
          (minkowskiDot (h3Geodesic u w t) y) t ∧
        1 ≤ minkowskiDot (h3Geodesic u w t) y) ∧
    (HasDerivAt (fun s => 1 - Real.cos s) 0 Real.pi ∧
      HasDerivAt (deriv (fun s => 1 - Real.cos s)) (-1 : ℝ) Real.pi) ∧
    (∀ gSq : ℝ, 0 < gSq →
      karabaliNairBareGap gSq 2 = gSq / Real.pi ∧
      0 < karabaliNairBareGap gSq 2 ∧
      karabaliNairBareGap gSq 0 = 0) := by
  refine ⟨?_, ?_, ?_⟩
  · intro u y w hu hy horth hw t
    have hlin : ∀ s : ℝ, minkowskiDot (h3Geodesic u w s) y =
        Real.cosh s * minkowskiDot u y + Real.sinh s * minkowskiDot w y := by
      intro s; unfold minkowskiDot h3Geodesic; ring
    have hd1 : HasDerivAt (fun s => minkowskiDot (h3Geodesic u w s) y)
        (Real.sinh t * minkowskiDot u y + Real.cosh t * minkowskiDot w y) t := by
      have hfun : (fun s => minkowskiDot (h3Geodesic u w s) y) =
          (fun s => Real.cosh s * minkowskiDot u y + Real.sinh s * minkowskiDot w y) :=
        funext hlin
      rw [hfun]
      exact ((hasDerivAt_cosh_local t).mul_const (minkowskiDot u y)).add
        ((hasDerivAt_sinh_local t).mul_const (minkowskiDot w y))
    have hd2 : HasDerivAt (fun s => Real.sinh s * minkowskiDot u y + Real.cosh s * minkowskiDot w y)
        (minkowskiDot (h3Geodesic u w t) y) t := by
      rw [hlin t]
      exact ((hasDerivAt_sinh_local t).mul_const (minkowskiDot u y)).add
        ((hasDerivAt_cosh_local t).mul_const (minkowskiDot w y))
    have hge1 : 1 ≤ minkowskiDot (h3Geodesic u w t) y :=
      minkowskiDot_ge_one_on_h3 (h3Geodesic u w t) y (h3Geodesic_on_h3 u w hu horth hw t) hy
    exact ⟨hd1, hd2, hge1⟩
  · constructor
    · have h := (Real.hasDerivAt_cos Real.pi).const_sub 1
      simpa [Real.sin_pi] using h
    · have hderiv : deriv (fun s => 1 - Real.cos s) = Real.sin := by
        funext s
        simp
      rw [hderiv]
      simpa [Real.cos_pi] using Real.hasDerivAt_sin Real.pi
  · intro gSq hg
    unfold karabaliNairBareGap
    refine ⟨?_, ?_, ?_⟩
    · field_simp [ne_of_gt Real.pi_pos]
    · exact div_pos (by linarith) (by positivity)
    · simp

/-! ## Section 4: Non-Vacuous Scope-Boundary Witnesses & Rational Basin Exceedance -/

/-- Strictly positive inverse-square sequence `c / n^2` for `n >= 1` (`c` at `n = 0`), used as an
    explicit algebraic witness that power-law sequences stay strictly positive at every finite scale. -/
noncomputable def gaplessCriticalDefect4D (c : ℝ) (n : ℕ) : ℝ :=
  if n = 0 then c else c / ((n : ℝ) ^ 2)

/-- **Theorem 4 (Non-Vacuity Witnesses & Rational Basin Exceedance):**
    1. Concrete non-vacuity instances for Theorems 1(1) (`r = (1/10, 1/20)` satisfying `0 <= r_j <= 1`,
       `p(r) < log 2`, and `p(r^2) <= psiSharp(p(r))`) and Theorem 3(1) (`u = y = (1,0,0,0), w = (0,1,0,0)`).
    2. Exact rational basin ratios relative to the prior 4D hypercube threshold `2^{-12} = 1/4096`:
       `(1/18) / (1/4096) > 227` in 3D and `(1/60) / (1/4096) > 68` in 4D.
    3. The fixed defect value `c_0 = 1/10` exceeds both certified rational basins (`1/18` and
       `1/60`), while the inverse-square sequence `gaplessCriticalDefect4D (1/10) (n + 1)` remains
       strictly positive for every `n`. -/
theorem thm_ym3d_honest_crossover_scope_boundary :
    (∃ r : Fin 2 → ℝ,
      (∀ j, 0 ≤ r j) ∧ (∀ j, r j ≤ 1) ∧
      spectralPurity r < Real.log 2 ∧
      spectralPurity (fun j => (r j) ^ 2) ≤ psiSharp (spectralPurity r)) ∧
    ((1 / 18 : ℝ) / (1 / 4096 : ℝ) > 227 ∧ (1 / 60 : ℝ) / (1 / 4096 : ℝ) > 68) ∧
    (∃ (u y w : Fin 4 → ℝ), onHyperboloid3 u ∧ onHyperboloid3 y ∧
      minkowskiDot u w = 0 ∧ minkowskiDot w w = -1) ∧
    (∀ n : ℕ, (1 / 10 : ℝ) > (1 / 18 : ℝ) ∧ (1 / 10 : ℝ) > (1 / 60 : ℝ) ∧
      0 < gaplessCriticalDefect4D (1 / 10) (n + 1)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · let r : Fin 2 → ℝ := ![1 / 10, 1 / 20]
    have hr0 : ∀ j : Fin 2, 0 ≤ r j := by
      intro j; fin_cases j <;> norm_num [r]
    have hr1 : ∀ j : Fin 2, r j ≤ 1 := by
      intro j; fin_cases j <;> norm_num [r]
    have hsum : spectralSum r = 3 / 20 := by
      unfold spectralSum; simp [Fin.sum_univ_two, r]; norm_num
    have hsq : spectralSqSum r = 1 / 80 := by
      unfold spectralSqSum; simp [Fin.sum_univ_two, r]; norm_num
    have hlt : spectralPurity r < Real.log 2 := by
      unfold spectralPurity
      rw [hsum, hsq]
      have h1 : Real.log (1 + 3 / 20 : ℝ) ≤ 3 / 20 := log_one_add_le_self (by norm_num)
      have h2 : 0 ≤ Real.log (1 + 1 / 80 : ℝ) := Real.log_nonneg (by norm_num)
      have hlog2 : (1 / 2 : ℝ) < Real.log 2 := by
        have hexp : Real.exp 1 < 4 := by
          have := Real.exp_one_lt_d9
          linarith
        have hl := Real.log_lt_log (Real.exp_pos 1) hexp
        rw [Real.log_exp] at hl
        have h4 : Real.log (4 : ℝ) = 2 * Real.log 2 := by
          have : (4 : ℝ) = 2 ^ 2 := by norm_num
          rw [this, Real.log_pow]; push_cast; ring
        linarith
      linarith
    exact ⟨r, hr0, hr1, hlt, spectralPurity_sq_le_psiSharp r hr0 hr1 hlt⟩
  · constructor <;> norm_num
  · refine ⟨![1, 0, 0, 0], ![1, 0, 0, 0], ![0, 1, 0, 0], ?_, ?_, ?_, ?_⟩
    · exact ⟨by unfold minkowskiDot; norm_num, by norm_num⟩
    · exact ⟨by unfold minkowskiDot; norm_num, by norm_num⟩
    · unfold minkowskiDot; norm_num
    · unfold minkowskiDot; norm_num
  · intro n
    refine ⟨by norm_num, by norm_num, ?_⟩
    unfold gaplessCriticalDefect4D
    simp only [Nat.succ_ne_zero, ↓reduceIte]
    positivity

end YangMills3DCrossoverMassGap
end Vibe
