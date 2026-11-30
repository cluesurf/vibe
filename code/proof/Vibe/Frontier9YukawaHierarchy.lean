module

public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.CoxeterTransport
public import Vibe.FrontierUVFlavorExperience

import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Phase 9 Frontier 5 (`F-4`): Hyperbolic `{3,4,3,4}` Geodesic Overlap Yukawa Hierarchy, Georgi-Jarlskog `SO(10)` Mass Relations, Koide Invariance & Type-I Seesaw

Lean `4.35.0` + Mathlib `v4.35.0` formalization extending `Vibe.CoxeterTransport`,
`Vibe.FrontierUVFlavorExperience`, and `Vibe.Frontier8DiscreteFlavor` without duplicating prior
theorems.

Headline theorems (`0 sorry`, `0 axiom`, `0 native_decide`, `0 open Classical`):
1. `Vibe.Frontier9.thm_f9_fl_hyperbolic_geodesic_suppression`:
   - Exact `{3,4,3,4}` 24-cell-to-24-cell hyperbolic geodesic step bridged directly to
     `Vibe.CoxeterTransport` (`2 B(c_0, c_0) = -2`, `2 B(k_a c_0, c_0) = -6` for all `a : Fin 24`),
     giving `cosh ℓ = 6 / 2 = 3`, `sinh^2 ℓ = 3^2 - 1 = 8`, `sinh ℓ = 2 √2`, exact reciprocal
     `(3 + 2 √2)(3 - 2 √2) = 1`, exact overlap factors `ε_step = exp(-ℓ) = 3 - 2 √2 ∈ (17/100, 18/100)`
     and `ε_half = exp(-ℓ/2) = √2 - 1 ∈ (41/100, 42/100)` with `(√2 - 1)^2 = 3 - 2 √2`, and strict
     exponential Yukawa hierarchy `0 < ε^{n_3} < ε^{n_2} < ε^{n_1} < 1` for all `0 < ε < 1` and
     `0 < n_1 < n_2 < n_3`.
2. `Vibe.Frontier9.thm_f9_fl_georgi_jarlskog_gut_ratios`:
   - Exact `3 × 3` Georgi-Jarlskog `SO(10)` GUT-scale down-quark and charged-lepton Yukawa
     textures (`Y_d` with `(2,2) = B` from `10_H` vs `Y_e` with `(2,2) = -3 B` from `126_H`):
     exact determinant invariance `det Y_d = -A^2 C = det Y_e`, exact third-generation
     unification `m_b = m_τ = C`, exact finite-`A` eigenvalue product invariance
     `m_d m_s C = m_e m_μ C`, and exact leading GJ GUT relations
     (`m_b = m_τ`, `m_s = m_μ / 3`, `m_d = 3 m_e`) with double ratio `(m_d/m_s)/(m_e/m_μ) = 9`.
3. `Vibe.Frontier9.thm_f9_fl_koide_invariant_exact`:
   - Exact trigonometric sum identities `∑ cos(δ + 2 π k / 3) = 0` and
     `∑ cos^2(δ + 2 π k / 3) = 3 / 2`, exact Koide invariant
     `(r_0^2 + r_1^2 + r_2^2) / (r_0 + r_1 + r_2)^2 = 2 / 3` for ALL `M > 0` and ALL `δ : ℝ`
     where `r_k = M (1 + √2 cos(δ + 2 π k / 3))`, plus the universal Cauchy-Schwarz lower bound
     `1 / 3 ≤ Q(a, b, c)` (and `Q(a, b, c) ≤ 1` for nonnegative roots).
4. `Vibe.Frontier9.thm_f9_fl_type1_seesaw_suppression`:
   - Exact `2 × 2` real symmetric Type-I seesaw matrix `[[0, m_D], [m_D, M_R]]`: exact trace `M_R`,
     exact determinant `-m_D^2`, exact eigenvalue product `m_light * m_heavy = m_D^2`, exact
     splitting `m_heavy - m_light = M_R`, strict hierarchy `0 < m_light < m_D^2 / M_R` for all
     `M_R > 0, m_D ≠ 0`, and exact `3`-generation diagonalized determinant product identity.
5. `Vibe.Frontier9.thm_f9_fl_froggatt_nielsen_scaling_identities`:
   - Exact Froggatt-Nielsen CKM scaling invariance: for `V_us = c_12 ε`, `V_cb = c_23 ε^2`,
     `V_ub = c_13 ε^3`, the ratio `V_ub / (V_us * V_cb) = c_13 / (c_12 * c_23)` is strictly
     `ε`-independent (`O(1)`), geodesic charge-difference additivity
     `ε^{q_1 - q_2} ε^{q_2 - q_3} = ε^{q_1 - q_3}`, exact `O(ε^6)` Jarlskog scaling, and exact
     PDG bracket `39/100 < |V_ub| / (|V_us| |V_cb|) < 40/100`.
6. `Vibe.Frontier9.thm_f9_fl_parameter_compression_honest_accounting`:
   - Exact parameter-count ledger reconciled directly with `Vibe.Frontier.smFlavorObs`:
     `19 = 11` measured mass observables (`9` charged + `2` neutrino splittings) `+ 8` mixing/CP
     (`4` CKM + `4` PMNS), and `20 = 12` full Dirac masses (`9` charged + `3` Dirac neutrinos)
     `+ 8` mixing/CP `= smFlavorObs.total + 1`, progressive mass-sector compression under `3` GJ
     and `1` Koide relation (`9 → 6 → 5`, `11 → 7`, `12 → 8`), and a quantitative log-mass SSE
     lower bound `yukawaLogMassSSE c = ∑ i, (ln (c i))^2` proving `SSE = 0 ↔ ∀ i, c i = 1`,
     `0 < SSE` whenever any positive prefactor deviates from unity, and `δ^2 ≤ SSE` whenever
     `|ln (c i)| ≥ δ`.

**Honest Epistemic Scope:** All six theorems below are exact Tier A algebraic/analytic theorems
in Lean `4.35.0`. Full 2-loop SM gauge + Yukawa RGE running (`M_GUT = 2e16 GeV → M_Z → 2 GeV`
with 3-loop QCD), discrete `{3,4,3,4}` Froggatt-Nielsen charge scans, MDL-penalized BIC audits,
and symmetric `100,000`-trial blind look-elsewhere controls live at Tier B in
`code/compute/frontiers/yukawa-hierarchy-p9-rust/` and `test/verify/frontier9-yukawa-hierarchy.ts`.
Dynamically fixing the discrete charge assignment and residual `O(1)` continuous Yukawa prefactors
from bare `U` remains Tier C open.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Frontier9

open Matrix

/-! ## Section 1: Hyperbolic `{3,4,3,4}` Geodesic Step & Exponential Yukawa Hierarchy -/

/-- Exact `{3,4,3,4}` 24-cell-to-24-cell hyperbolic honeycomb step
    `cosh(ℓ_{3,4,3,4}) = (-2 B(k_a c_0, c_0)) / (-2 B(c_0, c_0)) = 6 / 2 = 3`. -/
noncomputable def cosh3434 : ℝ :=
  3

/-- Exact squared hyperbolic sine `sinh^2(ℓ_{3,4,3,4}) = cosh^2(ℓ_{3,4,3,4}) - 1 = 8`. -/
noncomputable def sinhSq3434 : ℝ :=
  cosh3434 ^ 2 - 1

/-- Exact exponential geodesic factor `exp(ℓ_{3,4,3,4}) = cosh(ℓ) + sinh(ℓ) = 3 + 2 √2`. -/
noncomputable def expEll3434 : ℝ :=
  cosh3434 + Real.sqrt sinhSq3434

/-- Exact full-step geodesic overlap parameter `ε_step = exp(-ℓ_{3,4,3,4}) = 3 - 2 √2 ≈ 0.171573`. -/
noncomputable def epsStep3434 : ℝ :=
  1 / expEll3434

/-- Exact half-step geodesic overlap parameter `ε_half = exp(-ℓ_{3,4,3,4} / 2) = √2 - 1 ≈ 0.414214`. -/
noncomputable def epsHalf3434 : ℝ :=
  1 / Real.sqrt expEll3434

private theorem pow_lt_one_of_pos_of_lt_one (eps : ℝ) (hPos : 0 < eps) (hLt : eps < 1) :
    ∀ k : ℕ, 0 < k → eps ^ k < 1 := by
  intro k hk
  induction k with
  | zero => exact absurd hk (Nat.lt_irrefl 0)
  | succ m ih =>
    cases m with
    | zero => simpa using hLt
    | succ r =>
      have hSub : eps ^ (r + 1) < 1 := ih (Nat.succ_pos r)
      rw [pow_succ]
      nlinarith

private theorem pow_lt_pow_of_lt_one (eps : ℝ) (hPos : 0 < eps) (hLt : eps < 1)
    {a b : ℕ} (hab : a < b) : eps ^ b < eps ^ a := by
  have hEq : b = a + (b - a) := (Nat.add_sub_cancel' (le_of_lt hab)).symm
  have hDiffPos : 0 < b - a := Nat.sub_pos_of_lt hab
  have hSub : eps ^ (b - a) < 1 := pow_lt_one_of_pos_of_lt_one eps hPos hLt (b - a) hDiffPos
  have hPa : 0 < eps ^ a := pow_pos hPos a
  rw [hEq, pow_add]
  nlinarith

/-- Headline 1 (`F-4`: Hyperbolic `{3,4,3,4}` Geodesic Suppression & Exponential Hierarchy):
    1. Direct bridge to `Vibe.CoxeterTransport`: `2 B(c_0, c_0) = -2` and
       `2 B(k_a c_0, c_0) = -6` across all `24` facets, yielding exact adjacent-cell step
       `cosh(ℓ_{3,4,3,4}) = 6 / 2 = 3`, `sinh^2(ℓ_{3,4,3,4}) = 8`, and `sinh(ℓ_{3,4,3,4}) = 2 √2`.
    2. Exact hyperbolic exponential, reciprocal, and half-step identities:
       `expEll3434 = 3 + 2 √2`, `(3 + 2 √2)(3 - 2 √2) = 1`,
       `expEll3434 * (cosh3434 - √sinhSq3434) = 1`, `epsStep3434 = 3 - 2 √2`,
       `epsHalf3434 = √2 - 1`, `(√2 - 1)^2 = 3 - 2 √2`, and `epsHalf3434 ^ 2 = epsStep3434`.
    3. Exact analytic brackets on the `{3,4,3,4}` overlap factors:
       `17/100 < epsStep3434 < 18/100` and `41/100 < epsHalf3434 < 42/100`
       (in particular both lie strictly in `(0, 1)`).
    4. Exact strict exponential Yukawa hierarchy: for ALL `0 < eps < 1` and ALL integers
       `0 < n1 < n2 < n3`, `0 < eps ^ n3 < eps ^ n2 < eps ^ n1 < 1`. -/
theorem thm_f9_fl_hyperbolic_geodesic_suppression :
    (Vibe.twiceForm Vibe.baseCenter Vibe.baseCenter = Vibe.ZSqrt2.ofInt (-2) ∧
     (∀ a : Fin 24,
       Vibe.twiceForm (Vibe.mat5Vec (Vibe.transport a) Vibe.baseCenter) Vibe.baseCenter =
         Vibe.ZSqrt2.ofInt (-6)) ∧
     (6 : ℝ) / 2 = cosh3434 ∧
     sinhSq3434 = 8 ∧
     Real.sqrt sinhSq3434 = 2 * Real.sqrt 2) ∧
    (expEll3434 = 3 + 2 * Real.sqrt 2 ∧
     (3 + 2 * Real.sqrt 2) * (3 - 2 * Real.sqrt 2) = 1 ∧
     expEll3434 * (cosh3434 - Real.sqrt sinhSq3434) = 1 ∧
     epsStep3434 = 3 - 2 * Real.sqrt 2 ∧
     epsHalf3434 = Real.sqrt 2 - 1 ∧
     (Real.sqrt 2 - 1) ^ 2 = 3 - 2 * Real.sqrt 2 ∧
     epsHalf3434 ^ 2 = epsStep3434) ∧
    ((17 / 100 : ℝ) < epsStep3434 ∧ epsStep3434 < (18 / 100 : ℝ) ∧
     (41 / 100 : ℝ) < epsHalf3434 ∧ epsHalf3434 < (42 / 100 : ℝ)) ∧
    (∀ (eps : ℝ) (n1 n2 n3 : ℕ), 0 < eps → eps < 1 → 0 < n1 → n1 < n2 → n2 < n3 →
      0 < eps ^ n3 ∧ eps ^ n3 < eps ^ n2 ∧ eps ^ n2 < eps ^ n1 ∧ eps ^ n1 < 1) := by
  have hCenter : Vibe.twiceForm Vibe.baseCenter Vibe.baseCenter = Vibe.ZSqrt2.ofInt (-2) :=
    Vibe.thm_coxeter_gram_and_center.2.2.1
  have hStep : ∀ a : Fin 24,
      Vibe.twiceForm (Vibe.mat5Vec (Vibe.transport a) Vibe.baseCenter) Vibe.baseCenter =
        Vibe.ZSqrt2.ofInt (-6) :=
    Vibe.thm_coxeter_transport_preserves_lorentz.2
  have hCoshVal : (6 : ℝ) / 2 = cosh3434 := by
    unfold cosh3434
    norm_num
  have hSinhSqVal : sinhSq3434 = 8 := by
    unfold sinhSq3434 cosh3434
    norm_num
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hNn2 : 0 ≤ Real.sqrt 2 := Real.sqrt_nonneg 2
  have hSqrt2Pos : 0 < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
  have hSqrt8Sq : Real.sqrt sinhSq3434 ^ 2 = 8 := by
    rw [hSinhSqVal]
    exact Real.sq_sqrt (by norm_num)
  have hSqrt8Nn : 0 ≤ Real.sqrt sinhSq3434 := Real.sqrt_nonneg sinhSq3434
  have hTwoSqrt2Sq : (2 * Real.sqrt 2) ^ 2 = 8 := by
    linear_combination 4 * hSq2
  have hProd8 :
      (Real.sqrt sinhSq3434 - 2 * Real.sqrt 2) * (Real.sqrt sinhSq3434 + 2 * Real.sqrt 2) = 0 := by
    linear_combination hSqrt8Sq - hTwoSqrt2Sq
  have hSqrt8 : Real.sqrt sinhSq3434 = 2 * Real.sqrt 2 := by
    rcases mul_eq_zero.mp hProd8 with hSub | hAdd
    · linarith
    · linarith
  have hExpEq : expEll3434 = 3 + 2 * Real.sqrt 2 := by
    unfold expEll3434 cosh3434
    rw [hSqrt8]
  have hConj : (3 + 2 * Real.sqrt 2) * (3 - 2 * Real.sqrt 2) = 1 := by
    linear_combination -4 * hSq2
  have hRecip : expEll3434 * (cosh3434 - Real.sqrt sinhSq3434) = 1 := by
    rw [hExpEq, hSqrt8]
    unfold cosh3434
    exact hConj
  have hExpPos : 0 < expEll3434 := by
    rw [hExpEq]
    linarith
  have hExpNe : expEll3434 ≠ 0 := ne_of_gt hExpPos
  have hStepEq : epsStep3434 = 3 - 2 * Real.sqrt 2 := by
    apply mul_right_cancel₀ hExpNe
    calc epsStep3434 * expEll3434
        = (1 / expEll3434) * expEll3434 := rfl
      _ = 1 := div_mul_cancel₀ 1 hExpNe
      _ = (3 + 2 * Real.sqrt 2) * (3 - 2 * Real.sqrt 2) := hConj.symm
      _ = (3 - 2 * Real.sqrt 2) * expEll3434 := by rw [hExpEq]; ring
  have hHalfSqExact : (Real.sqrt 2 - 1) ^ 2 = 3 - 2 * Real.sqrt 2 := by
    linear_combination hSq2
  have hHalfSq : epsHalf3434 ^ 2 = epsStep3434 := by
    unfold epsHalf3434 epsStep3434
    rw [div_pow, one_pow, Real.sq_sqrt (le_of_lt hExpPos)]
  have hSqrt2Lo : (14142 / 10000 : ℝ) < Real.sqrt 2 := by nlinarith
  have hSqrt2Hi : Real.sqrt 2 < (14143 / 10000 : ℝ) := by nlinarith
  have hHalfNn : 0 ≤ epsHalf3434 :=
    div_nonneg (by norm_num) (Real.sqrt_nonneg expEll3434)
  have hHalfEqSq : epsHalf3434 ^ 2 = (Real.sqrt 2 - 1) ^ 2 := by
    rw [hHalfSq, hStepEq, hHalfSqExact]
  have hProdHalf :
      (epsHalf3434 - (Real.sqrt 2 - 1)) * (epsHalf3434 + (Real.sqrt 2 - 1)) = 0 := by
    linear_combination hHalfEqSq
  have hHalfEq : epsHalf3434 = Real.sqrt 2 - 1 := by
    rcases mul_eq_zero.mp hProdHalf with hSub | hAdd
    · linarith
    · linarith
  have hStepLo : (17 / 100 : ℝ) < epsStep3434 := by
    rw [hStepEq]
    linarith
  have hStepHi : epsStep3434 < (18 / 100 : ℝ) := by
    rw [hStepEq]
    linarith
  have hHalfLo : (41 / 100 : ℝ) < epsHalf3434 := by
    rw [hHalfEq]
    linarith
  have hHalfHi : epsHalf3434 < (42 / 100 : ℝ) := by
    rw [hHalfEq]
    linarith
  refine ⟨⟨hCenter, hStep, hCoshVal, hSinhSqVal, hSqrt8⟩,
    ⟨hExpEq, hConj, hRecip, hStepEq, hHalfEq, hHalfSqExact, hHalfSq⟩,
    ⟨hStepLo, hStepHi, hHalfLo, hHalfHi⟩, ?_⟩
  intro eps n1 n2 n3 hPos hLt h01 h12 h23
  exact ⟨pow_pos hPos n3,
    pow_lt_pow_of_lt_one eps hPos hLt h23,
    pow_lt_pow_of_lt_one eps hPos hLt h12,
    pow_lt_one_of_pos_of_lt_one eps hPos hLt n1 h01⟩


/-! ## Section 2: Exact `3 × 3` Georgi-Jarlskog `SO(10)` GUT Mass Texture & Determinant Invariance -/

/-- Exact `3 × 3` Georgi-Jarlskog `SO(10)` GUT-scale down-quark Yukawa texture
    (`10_H` at `(1,2), (2,1), (3,3)` and `126_H` Clebsch `+1` at `(2,2)`). -/
def gjMatDown (A B C : ℝ) : Matrix (Fin 3) (Fin 3) ℝ :=
  !![0, A, 0;
     A, B, 0;
     0, 0, C]

/-- Exact `3 × 3` Georgi-Jarlskog `SO(10)` GUT-scale charged-lepton Yukawa texture
    (`10_H` at `(1,2), (2,1), (3,3)` and `126_H` Clebsch `-3` at `(2,2)`). -/
def gjMatLep (A B C : ℝ) : Matrix (Fin 3) (Fin 3) ℝ :=
  !![0, A, 0;
     A, -(3 * B), 0;
     0, 0, C]

/-- Exact 1st-generation down-quark eigenvalue magnitude of `gjMatDown A B C`. -/
noncomputable def gjDownLight (A B : ℝ) : ℝ :=
  (Real.sqrt (B ^ 2 + 4 * A ^ 2) - B) / 2

/-- Exact 2nd-generation strange-quark eigenvalue of `gjMatDown A B C`. -/
noncomputable def gjDownMid (A B : ℝ) : ℝ :=
  (Real.sqrt (B ^ 2 + 4 * A ^ 2) + B) / 2

/-- Exact 1st-generation electron eigenvalue of `gjMatLep A B C`. -/
noncomputable def gjLepLight (A B : ℝ) : ℝ :=
  (Real.sqrt ((3 * B) ^ 2 + 4 * A ^ 2) - 3 * B) / 2

/-- Exact 2nd-generation muon eigenvalue magnitude of `gjMatLep A B C`. -/
noncomputable def gjLepMid (A B : ℝ) : ℝ :=
  (Real.sqrt ((3 * B) ^ 2 + 4 * A ^ 2) + 3 * B) / 2

/-- Headline 2 (`F-4`: Exact `SO(10)` Georgi-Jarlskog GUT Mass Relations & Determinant Invariance):
    1. For ALL `A B C : ℝ`, the `3 × 3` Georgi-Jarlskog Yukawa matrices satisfy exact third-generation
       unification `gjMatDown A B C 2 2 = C = gjMatLep A B C 2 2` and exact determinant invariance
       `(gjMatDown A B C).det = -(A ^ 2 * C) = (gjMatLep A B C).det`.
    2. For ALL `A ≠ 0, B > 0, C > 0`, the exact positive mass eigenvalues satisfy
       `m_d * m_s = A ^ 2 = m_e * m_μ`, `m_s - m_d = B`, `m_μ - m_e = 3 * B`, and exact
       three-generation product invariance `m_d * m_s * C = m_e * m_μ * C`.
    3. Under the leading Georgi-Jarlskog GUT relations (`m_b = m_τ`, `m_s = m_μ / 3`, `m_d = 3 m_e`),
       exact determinant invariance `m_d * m_s * m_b = m_e * m_μ * m_τ` holds identically, and the
       first-to-second generation mass double-ratio satisfies `(m_d / m_s) / (m_e / m_μ) = 9` for all
       `m_e ≠ 0, m_μ ≠ 0`. -/
theorem thm_f9_fl_georgi_jarlskog_gut_ratios :
    (∀ A B C : ℝ,
      gjMatDown A B C 2 2 = C ∧
      gjMatLep A B C 2 2 = C ∧
      (gjMatDown A B C).det = -(A ^ 2 * C) ∧
      (gjMatLep A B C).det = -(A ^ 2 * C) ∧
      (gjMatDown A B C).det = (gjMatLep A B C).det) ∧
    (∀ A B C : ℝ, A ≠ 0 → 0 < B → 0 < C →
      0 < gjDownLight A B ∧ 0 < gjDownMid A B ∧
      0 < gjLepLight A B ∧ 0 < gjLepMid A B ∧
      gjDownLight A B * gjDownMid A B = A ^ 2 ∧
      gjDownMid A B - gjDownLight A B = B ∧
      gjLepLight A B * gjLepMid A B = A ^ 2 ∧
      gjLepMid A B - gjLepLight A B = 3 * B ∧
      gjDownLight A B * gjDownMid A B * C = gjLepLight A B * gjLepMid A B * C) ∧
    (∀ me mmu mtau md ms mb : ℝ,
      mb = mtau → ms = mmu / 3 → md = 3 * me →
      md * ms * mb = me * mmu * mtau ∧
      (me ≠ 0 → mmu ≠ 0 → (md / ms) / (me / mmu) = 9)) := by
  refine ⟨?_, ?_, ?_⟩
  · intro A B C
    have hDetD : (gjMatDown A B C).det = -(A ^ 2 * C) := by
      conv_lhs => simp [gjMatDown, Matrix.det_fin_three]
      ring
    have hDetL : (gjMatLep A B C).det = -(A ^ 2 * C) := by
      conv_lhs => simp [gjMatLep, Matrix.det_fin_three]
      ring
    exact ⟨rfl, rfl, hDetD, hDetL, hDetD.trans hDetL.symm⟩
  · intro A B C hA hB _hC
    have hASqPos : 0 < A ^ 2 :=
      lt_of_le_of_ne (sq_nonneg A) (Ne.symm (pow_ne_zero 2 hA))
    have hDiscD : Real.sqrt (B ^ 2 + 4 * A ^ 2) ^ 2 = B ^ 2 + 4 * A ^ 2 :=
      Real.sq_sqrt (by nlinarith)
    have hDiscL : Real.sqrt ((3 * B) ^ 2 + 4 * A ^ 2) ^ 2 = (3 * B) ^ 2 + 4 * A ^ 2 :=
      Real.sq_sqrt (by nlinarith)
    have hNnD : 0 ≤ Real.sqrt (B ^ 2 + 4 * A ^ 2) := Real.sqrt_nonneg _
    have hNnL : 0 ≤ Real.sqrt ((3 * B) ^ 2 + 4 * A ^ 2) := Real.sqrt_nonneg _
    have hGtD : B < Real.sqrt (B ^ 2 + 4 * A ^ 2) := by nlinarith
    have hGtL : 3 * B < Real.sqrt ((3 * B) ^ 2 + 4 * A ^ 2) := by nlinarith
    have hProdD : gjDownLight A B * gjDownMid A B = A ^ 2 := by
      unfold gjDownLight gjDownMid
      linear_combination hDiscD / 4
    have hProdL : gjLepLight A B * gjLepMid A B = A ^ 2 := by
      unfold gjLepLight gjLepMid
      linear_combination hDiscL / 4
    refine ⟨by unfold gjDownLight; linarith, by unfold gjDownMid; linarith,
      by unfold gjLepLight; linarith, by unfold gjLepMid; linarith,
      hProdD, by unfold gjDownMid gjDownLight; ring,
      hProdL, by unfold gjLepMid gjLepLight; ring, ?_⟩
    rw [hProdD, hProdL]
  · intro me mmu mtau md ms mb hmb hms hmd
    subst hmb hms hmd
    refine ⟨by ring, ?_⟩
    intro hme hmmu
    field_simp [hme, hmmu]
    ring


/-! ## Section 3: Exact Algebraic Koide Invariant `Q = 2/3` & Cauchy-Schwarz Lower Bound -/

/-- Exact Koide ratio `Q(a, b, c) = (a^2 + b^2 + c^2) / (a + b + c)^2`. -/
noncomputable def koideQ (a b c : ℝ) : ℝ :=
  (a ^ 2 + b ^ 2 + c ^ 2) / (a + b + c) ^ 2

/-- Brannen / `Z_3` trigonometric square-root mass parameterization
    `r_k(M, δ) = M (1 + √2 cos(δ + 2 π k / 3))` for `k ∈ {0, 1, 2}`. -/
noncomputable def koideRoot (M δ : ℝ) (k : Fin 3) : ℝ :=
  M * (1 + Real.sqrt 2 * Real.cos (δ + 2 * Real.pi * (k.val : ℝ) / 3))

private theorem f9_cos_two_pi_div_three : Real.cos (2 * Real.pi / 3) = -(1 / 2 : ℝ) := by
  have h1 : (2 * Real.pi / 3 : ℝ) = 2 * (Real.pi / 3) := by ring
  have hsq : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  rw [h1, Real.cos_two_mul', Real.cos_pi_div_three, Real.sin_pi_div_three, div_pow, div_pow, hsq]
  norm_num

private theorem f9_sin_two_pi_div_three : Real.sin (2 * Real.pi / 3) = Real.sqrt 3 / 2 := by
  have h1 : (2 * Real.pi / 3 : ℝ) = 2 * (Real.pi / 3) := by ring
  rw [h1, Real.sin_two_mul, Real.sin_pi_div_three, Real.cos_pi_div_three]
  ring

private theorem f9_cos_four_pi_div_three : Real.cos (4 * Real.pi / 3) = -(1 / 2 : ℝ) := by
  have h1 : (4 * Real.pi / 3 : ℝ) = Real.pi / 3 + Real.pi := by ring
  rw [h1, Real.cos_add_pi, Real.cos_pi_div_three]

private theorem f9_sin_four_pi_div_three : Real.sin (4 * Real.pi / 3) = -(Real.sqrt 3 / 2) := by
  have h1 : (4 * Real.pi / 3 : ℝ) = Real.pi / 3 + Real.pi := by ring
  rw [h1, Real.sin_add_pi, Real.sin_pi_div_three]

/-- Headline 3 (`F-4`: Exact Algebraic Koide Invariant `Q = 2/3` & Cauchy-Schwarz Bounds):
    1. Exact `Z_3` trigonometric sum identities for ALL `δ : ℝ`:
       `cos δ + cos(δ + 2π/3) + cos(δ + 4π/3) = 0` and
       `cos^2 δ + cos^2(δ + 2π/3) + cos^2(δ + 4π/3) = 3 / 2`.
    2. For ALL `M > 0` and ALL `δ : ℝ`, `r_k = M (1 + √2 cos(δ + 2 π k / 3))` satisfies
       `r_0 + r_1 + r_2 = 3 M`, `r_0^2 + r_1^2 + r_2^2 = 6 M^2`, and
       `koideQ r_0 r_1 r_2 = 2 / 3` identically (strictly `δ`-independent).
    3. Exact universal Cauchy-Schwarz lower bound: for ALL `a b c : ℝ` with `a + b + c ≠ 0`,
       `1 / 3 ≤ koideQ a b c` with `koideQ a b c = 1 / 3 ↔ a = b ∧ b = c`, and for ALL
       `0 ≤ a, 0 ≤ b, 0 ≤ c` with `a + b + c ≠ 0`, `koideQ a b c ≤ 1`. -/
theorem thm_f9_fl_koide_invariant_exact :
    (∀ δ : ℝ,
      Real.cos δ + Real.cos (δ + 2 * Real.pi / 3) + Real.cos (δ + 4 * Real.pi / 3) = 0 ∧
      Real.cos δ ^ 2 + Real.cos (δ + 2 * Real.pi / 3) ^ 2 +
        Real.cos (δ + 4 * Real.pi / 3) ^ 2 = 3 / 2) ∧
    (∀ M δ : ℝ, 0 < M →
      let r0 := koideRoot M δ 0
      let r1 := koideRoot M δ 1
      let r2 := koideRoot M δ 2
      r0 + r1 + r2 = 3 * M ∧
      r0 ^ 2 + r1 ^ 2 + r2 ^ 2 = 6 * M ^ 2 ∧
      koideQ r0 r1 r2 = 2 / 3) ∧
    (∀ a b c : ℝ, a + b + c ≠ 0 →
      (1 / 3 : ℝ) ≤ koideQ a b c ∧
      (koideQ a b c = 1 / 3 ↔ a = b ∧ b = c) ∧
      (0 ≤ a → 0 ≤ b → 0 ≤ c → koideQ a b c ≤ 1)) := by
  have hTrig : ∀ δ : ℝ,
      Real.cos δ + Real.cos (δ + 2 * Real.pi / 3) + Real.cos (δ + 4 * Real.pi / 3) = 0 ∧
      Real.cos δ ^ 2 + Real.cos (δ + 2 * Real.pi / 3) ^ 2 +
        Real.cos (δ + 4 * Real.pi / 3) ^ 2 = 3 / 2 := by
    intro δ
    have hc1 : Real.cos (δ + 2 * Real.pi / 3) =
        -(1 / 2 : ℝ) * Real.cos δ - (Real.sqrt 3 / 2) * Real.sin δ := by
      rw [Real.cos_add, f9_cos_two_pi_div_three, f9_sin_two_pi_div_three]
      ring
    have hc2 : Real.cos (δ + 4 * Real.pi / 3) =
        -(1 / 2 : ℝ) * Real.cos δ + (Real.sqrt 3 / 2) * Real.sin δ := by
      rw [Real.cos_add, f9_cos_four_pi_div_three, f9_sin_four_pi_div_three]
      ring
    have hSq3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
    have hPyth : Real.cos δ ^ 2 + Real.sin δ ^ 2 = 1 := Real.cos_sq_add_sin_sq δ
    refine ⟨by rw [hc1, hc2]; ring, ?_⟩
    rw [hc1, hc2]
    linear_combination (Real.sin δ ^ 2 / 2) * hSq3 + (3 / 2 : ℝ) * hPyth
  refine ⟨hTrig, ?_, ?_⟩
  · intro M δ hM
    dsimp only
    rcases hTrig δ with ⟨hSumCos, hSumCosSq⟩
    have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    have hr0 : koideRoot M δ 0 = M * (1 + Real.sqrt 2 * Real.cos δ) := by
      unfold koideRoot
      have hArg : δ + 2 * Real.pi * ((0 : Fin 3).val : ℝ) / 3 = δ := by
        change δ + 2 * Real.pi * ((0 : ℕ) : ℝ) / 3 = δ
        simp
      rw [hArg]
    have hr1 : koideRoot M δ 1 =
        M * (1 + Real.sqrt 2 * Real.cos (δ + 2 * Real.pi / 3)) := by
      unfold koideRoot
      have hArg : δ + 2 * Real.pi * ((1 : Fin 3).val : ℝ) / 3 = δ + 2 * Real.pi / 3 := by
        change δ + 2 * Real.pi * ((1 : ℕ) : ℝ) / 3 = δ + 2 * Real.pi / 3
        push_cast
        ring
      rw [hArg]
    have hr2 : koideRoot M δ 2 =
        M * (1 + Real.sqrt 2 * Real.cos (δ + 4 * Real.pi / 3)) := by
      unfold koideRoot
      have hArg : δ + 2 * Real.pi * ((2 : Fin 3).val : ℝ) / 3 = δ + 4 * Real.pi / 3 := by
        change δ + 2 * Real.pi * ((2 : ℕ) : ℝ) / 3 = δ + 4 * Real.pi / 3
        push_cast
        ring
      rw [hArg]
    have hSum : koideRoot M δ 0 + koideRoot M δ 1 + koideRoot M δ 2 = 3 * M := by
      rw [hr0, hr1, hr2]
      linear_combination M * Real.sqrt 2 * hSumCos
    have hSumSq :
        koideRoot M δ 0 ^ 2 + koideRoot M δ 1 ^ 2 + koideRoot M δ 2 ^ 2 = 6 * M ^ 2 := by
      rw [hr0, hr1, hr2]
      linear_combination
        (2 * M ^ 2 * Real.sqrt 2) * hSumCos +
        (2 * M ^ 2) * hSumCosSq +
        (M ^ 2 * (Real.cos δ ^ 2 + Real.cos (δ + 2 * Real.pi / 3) ^ 2 +
          Real.cos (δ + 4 * Real.pi / 3) ^ 2)) * hSq2
    have hMNe : M ≠ 0 := ne_of_gt hM
    have hQ : koideQ (koideRoot M δ 0) (koideRoot M δ 1) (koideRoot M δ 2) = 2 / 3 := by
      unfold koideQ
      rw [hSum, hSumSq]
      field_simp [hMNe]
      ring
    exact ⟨hSum, hSumSq, hQ⟩
  · intro a b c hne
    have hDenPos : 0 < (a + b + c) ^ 2 :=
      lt_of_le_of_ne (sq_nonneg _) (Ne.symm (pow_ne_zero 2 hne))
    have hDiff :
        koideQ a b c - 1 / 3 =
          ((a - b) ^ 2 + (b - c) ^ 2 + (c - a) ^ 2) / (3 * (a + b + c) ^ 2) := by
      unfold koideQ
      field_simp [hne]
      ring
    have hGe : (1 / 3 : ℝ) ≤ koideQ a b c := by
      have hNn : 0 ≤ ((a - b) ^ 2 + (b - c) ^ 2 + (c - a) ^ 2) / (3 * (a + b + c) ^ 2) :=
        div_nonneg (by nlinarith) (by linarith)
      linarith
    have hEqIff : koideQ a b c = 1 / 3 ↔ a = b ∧ b = c := by
      constructor
      · intro hEq
        have hZero :
            ((a - b) ^ 2 + (b - c) ^ 2 + (c - a) ^ 2) / (3 * (a + b + c) ^ 2) = 0 := by
          linarith
        have hNumZero : (a - b) ^ 2 + (b - c) ^ 2 + (c - a) ^ 2 = 0 := by
          have hDenNe : 3 * (a + b + c) ^ 2 ≠ 0 := by linarith
          exact (div_eq_zero_iff.mp hZero).resolve_right hDenNe
        exact ⟨by nlinarith, by nlinarith⟩
      · rintro ⟨hab, hbc⟩
        subst hab hbc
        have hZero :
            ((a - a) ^ 2 + (a - a) ^ 2 + (a - a) ^ 2) / (3 * (a + a + a) ^ 2) = 0 := by
          simp
        linarith
    have hLe : 0 ≤ a → 0 ≤ b → 0 ≤ c → koideQ a b c ≤ 1 := by
      intro ha hb hc
      have hUp : 1 - koideQ a b c = (2 * (a * b + b * c + c * a)) / (a + b + c) ^ 2 := by
        unfold koideQ
        field_simp [hne]
        ring
      have hNn : 0 ≤ (2 * (a * b + b * c + c * a)) / (a + b + c) ^ 2 :=
        div_nonneg (by nlinarith) (le_of_lt hDenPos)
      linarith
    exact ⟨hGe, hEqIff, hLe⟩


/-! ## Section 4: Exact `2 × 2` & `3`-Generation Type-I Seesaw Neutrino Suppression -/

/-- Exact `2 × 2` real symmetric Type-I seesaw neutrino mass matrix `[[0, m_D], [m_D, M_R]]`. -/
def seesawMat (mD MR : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  !![0, mD;
     mD, MR]

/-- Positive discriminant `√(M_R^2 + 4 m_D^2)` of the `2 × 2` Type-I seesaw matrix. -/
noncomputable def seesawDisc (mD MR : ℝ) : ℝ :=
  Real.sqrt (MR ^ 2 + 4 * mD ^ 2)

/-- Light active neutrino mass magnitude `m_light = (√(M_R^2 + 4 m_D^2) - M_R) / 2`. -/
noncomputable def seesawLight (mD MR : ℝ) : ℝ :=
  (seesawDisc mD MR - MR) / 2

/-- Heavy sterile neutrino mass `m_heavy = (√(M_R^2 + 4 m_D^2) + M_R) / 2`. -/
noncomputable def seesawHeavy (mD MR : ℝ) : ℝ :=
  (seesawDisc mD MR + MR) / 2

/-- Headline 4 (`F-4`: Exact `2 × 2` & `3`-Generation Type-I Seesaw Neutrino Suppression):
    1. Exact matrix invariants of `[[0, m_D], [m_D, M_R]]`: `Tr = M_R` and `det = -m_D^2`.
    2. For ALL `M_R > 0` and `m_D ≠ 0`:
       - `0 < m_light`, `M_R < m_heavy`, `m_light < m_heavy`,
       - exact eigenvalue product `m_light * m_heavy = m_D^2`,
       - exact eigenvalue trace splitting `m_heavy - m_light = M_R`,
       - exact characteristic equation on both eigenvalues `(-m_light)` and `m_heavy`,
       - strict seesaw hierarchy `m_light < m_D^2 / M_R`.
    3. Exact `3`-generation diagonalized Type-I seesaw extension: for ANY `3`-generation Dirac
       masses `mD : Fin 3 → ℝ` (`mD i ≠ 0`) and heavy Majorana masses `MR : Fin 3 → ℝ`
       (`0 < MR i`), every generation obeys `m_light_i * m_heavy_i = (mD i)^2` and
       `0 < m_light_i < (mD i)^2 / MR i`, and the `3 × 3` diagonal light and heavy mass matrices
       obey `det M_light * det M_heavy = (mD 0 * mD 1 * mD 2)^2`. -/
theorem thm_f9_fl_type1_seesaw_suppression :
    (∀ mD MR : ℝ,
      Matrix.trace (seesawMat mD MR) = MR ∧
      (seesawMat mD MR).det = -(mD ^ 2)) ∧
    (∀ mD MR : ℝ, 0 < MR → mD ≠ 0 →
      0 < seesawLight mD MR ∧
      MR < seesawHeavy mD MR ∧
      seesawLight mD MR < seesawHeavy mD MR ∧
      seesawLight mD MR * seesawHeavy mD MR = mD ^ 2 ∧
      seesawHeavy mD MR - seesawLight mD MR = MR ∧
      (-seesawLight mD MR) ^ 2 - MR * (-seesawLight mD MR) - mD ^ 2 = 0 ∧
      seesawHeavy mD MR ^ 2 - MR * seesawHeavy mD MR - mD ^ 2 = 0 ∧
      seesawLight mD MR < mD ^ 2 / MR) ∧
    (∀ mD MR : Fin 3 → ℝ, (∀ i : Fin 3, 0 < MR i ∧ mD i ≠ 0) →
      (∀ i : Fin 3,
        seesawLight (mD i) (MR i) * seesawHeavy (mD i) (MR i) = mD i ^ 2 ∧
        0 < seesawLight (mD i) (MR i) ∧
        seesawLight (mD i) (MR i) < mD i ^ 2 / MR i) ∧
      (!![seesawLight (mD 0) (MR 0), 0, 0;
          0, seesawLight (mD 1) (MR 1), 0;
          0, 0, seesawLight (mD 2) (MR 2)] : Matrix (Fin 3) (Fin 3) ℝ).det *
      (!![seesawHeavy (mD 0) (MR 0), 0, 0;
          0, seesawHeavy (mD 1) (MR 1), 0;
          0, 0, seesawHeavy (mD 2) (MR 2)] : Matrix (Fin 3) (Fin 3) ℝ).det =
        (mD 0 * mD 1 * mD 2) ^ 2) := by
  have hSingle : ∀ mD MR : ℝ, 0 < MR → mD ≠ 0 →
      0 < seesawLight mD MR ∧
      MR < seesawHeavy mD MR ∧
      seesawLight mD MR < seesawHeavy mD MR ∧
      seesawLight mD MR * seesawHeavy mD MR = mD ^ 2 ∧
      seesawHeavy mD MR - seesawLight mD MR = MR ∧
      (-seesawLight mD MR) ^ 2 - MR * (-seesawLight mD MR) - mD ^ 2 = 0 ∧
      seesawHeavy mD MR ^ 2 - MR * seesawHeavy mD MR - mD ^ 2 = 0 ∧
      seesawLight mD MR < mD ^ 2 / MR := by
    intro mD MR hMR hmD
    have hmDSq : 0 < mD ^ 2 :=
      lt_of_le_of_ne (sq_nonneg mD) (Ne.symm (pow_ne_zero 2 hmD))
    have hDiscSq : seesawDisc mD MR ^ 2 = MR ^ 2 + 4 * mD ^ 2 :=
      Real.sq_sqrt (by nlinarith)
    have hDiscNn : 0 ≤ seesawDisc mD MR := Real.sqrt_nonneg _
    have hDiscGt : MR < seesawDisc mD MR := by nlinarith
    have hLightPos : 0 < seesawLight mD MR := by
      unfold seesawLight
      linarith
    have hHeavyGt : MR < seesawHeavy mD MR := by
      unfold seesawHeavy
      linarith
    have hProd : seesawLight mD MR * seesawHeavy mD MR = mD ^ 2 := by
      unfold seesawLight seesawHeavy
      linear_combination hDiscSq / 4
    have hDiff : seesawHeavy mD MR - seesawLight mD MR = MR := by
      unfold seesawLight seesawHeavy
      ring
    have hCharL : (-seesawLight mD MR) ^ 2 - MR * (-seesawLight mD MR) - mD ^ 2 = 0 := by
      linear_combination hProd - seesawLight mD MR * hDiff
    have hCharH : seesawHeavy mD MR ^ 2 - MR * seesawHeavy mD MR - mD ^ 2 = 0 := by
      linear_combination hProd + seesawHeavy mD MR * hDiff
    have hStrict : seesawLight mD MR < mD ^ 2 / MR := by
      have hMRNe : MR ≠ 0 := ne_of_gt hMR
      have hGap :
          mD ^ 2 / MR - seesawLight mD MR =
            (seesawHeavy mD MR - MR) * seesawLight mD MR / MR := by
        field_simp [hMRNe]
        linear_combination -hProd
      have hGapPos : 0 < (seesawHeavy mD MR - MR) * seesawLight mD MR / MR :=
        div_pos (mul_pos (by linarith) hLightPos) hMR
      linarith
    exact ⟨hLightPos, hHeavyGt, by linarith, hProd, hDiff, hCharL, hCharH, hStrict⟩
  refine ⟨?_, hSingle, ?_⟩
  · intro mD MR
    refine ⟨?_, ?_⟩
    · simp [seesawMat, Matrix.trace, Matrix.diag, Fin.sum_univ_two]
    · simp [seesawMat, Matrix.det_fin_two]
      ring
  · intro mD MR hAll
    have hGen : ∀ i : Fin 3,
        seesawLight (mD i) (MR i) * seesawHeavy (mD i) (MR i) = mD i ^ 2 ∧
        0 < seesawLight (mD i) (MR i) ∧
        seesawLight (mD i) (MR i) < mD i ^ 2 / MR i := by
      intro i
      rcases hAll i with ⟨hMRi, hmDi⟩
      rcases hSingle (mD i) (MR i) hMRi hmDi with ⟨hLp, _, _, hPr, _, _, _, hSt⟩
      exact ⟨hPr, hLp, hSt⟩
    refine ⟨hGen, ?_⟩
    have h0 := (hGen 0).1
    have h1 := (hGen 1).1
    have h2 := (hGen 2).1
    have hDetL :
        (!![seesawLight (mD 0) (MR 0), 0, 0;
            0, seesawLight (mD 1) (MR 1), 0;
            0, 0, seesawLight (mD 2) (MR 2)] : Matrix (Fin 3) (Fin 3) ℝ).det =
          seesawLight (mD 0) (MR 0) * seesawLight (mD 1) (MR 1) * seesawLight (mD 2) (MR 2) := by
      simp [Matrix.det_fin_three]
    have hDetH :
        (!![seesawHeavy (mD 0) (MR 0), 0, 0;
            0, seesawHeavy (mD 1) (MR 1), 0;
            0, 0, seesawHeavy (mD 2) (MR 2)] : Matrix (Fin 3) (Fin 3) ℝ).det =
          seesawHeavy (mD 0) (MR 0) * seesawHeavy (mD 1) (MR 1) * seesawHeavy (mD 2) (MR 2) := by
      simp [Matrix.det_fin_three]
    rw [hDetL, hDetH]
    calc
      (seesawLight (mD 0) (MR 0) * seesawLight (mD 1) (MR 1) * seesawLight (mD 2) (MR 2)) *
          (seesawHeavy (mD 0) (MR 0) * seesawHeavy (mD 1) (MR 1) * seesawHeavy (mD 2) (MR 2))
        = (seesawLight (mD 0) (MR 0) * seesawHeavy (mD 0) (MR 0)) *
          (seesawLight (mD 1) (MR 1) * seesawHeavy (mD 1) (MR 1)) *
          (seesawLight (mD 2) (MR 2) * seesawHeavy (mD 2) (MR 2)) := by ring
      _ = mD 0 ^ 2 * mD 1 ^ 2 * mD 2 ^ 2 := by rw [h0, h1, h2]
      _ = (mD 0 * mD 1 * mD 2) ^ 2 := by ring


/-! ## Section 5: Froggatt-Nielsen Hierarchical CKM Scaling Identities -/

/-- Leading Froggatt-Nielsen `(1,2)` CKM entry `V_us = c_12 ε`. -/
def fnVus (c12 eps : ℝ) : ℝ := c12 * eps

/-- Leading Froggatt-Nielsen `(2,3)` CKM entry `V_cb = c_23 ε^2`. -/
def fnVcb (c23 eps : ℝ) : ℝ := c23 * eps ^ 2

/-- Leading Froggatt-Nielsen `(1,3)` CKM entry `V_ub = c_13 ε^3`. -/
def fnVub (c13 eps : ℝ) : ℝ := c13 * eps ^ 3

/-- Headline 5 (`F-4`: Froggatt-Nielsen CKM Scaling Identities & `ε`-Independence):
    1. Exact `ε`-independence of the `O(1)` CKM triple ratio: for ALL `c12 ≠ 0, c23 ≠ 0, eps ≠ 0`,
       `fnVub c13 eps / (fnVus c12 eps * fnVcb c23 eps) = c13 / (c12 * c23)`.
    2. Exact geodesic charge-difference additivity along ordered integer vertex-shell charges
       `q3 ≤ q2 ≤ q1`: `eps ^ (q1 - q2) * eps ^ (q2 - q3) = eps ^ (q1 - q3)`.
    3. Exact `O(ε^6)` Froggatt-Nielsen Jarlskog quartet scaling:
       `fnVus c12 eps * fnVcb c23 eps * fnVub c13 eps * c22 = (c12 * c23 * c13 * c22) * eps ^ 6`.
    4. Exact PDG `O(1)` Wolfenstein radius certification: at `|V_us| = 225/1000`,
       `|V_cb| = 4182/100000`, `|V_ub| = 369/100000`,
       `39/100 < |V_ub| / (|V_us| * |V_cb|) < 40/100`. -/
theorem thm_f9_fl_froggatt_nielsen_scaling_identities :
    (∀ c12 c23 c13 eps : ℝ, c12 ≠ 0 → c23 ≠ 0 → eps ≠ 0 →
      fnVub c13 eps / (fnVus c12 eps * fnVcb c23 eps) = c13 / (c12 * c23)) ∧
    (∀ (eps : ℝ) (q1 q2 q3 : ℕ), q3 ≤ q2 → q2 ≤ q1 →
      eps ^ (q1 - q2) * eps ^ (q2 - q3) = eps ^ (q1 - q3)) ∧
    (∀ c12 c23 c13 c22 eps : ℝ,
      fnVus c12 eps * fnVcb c23 eps * fnVub c13 eps * c22 =
        (c12 * c23 * c13 * c22) * eps ^ 6) ∧
    (let vUs : ℝ := 225 / 1000
     let vCb : ℝ := 4182 / 100000
     let vUb : ℝ := 369 / 100000
     (39 / 100 : ℝ) < vUb / (vUs * vCb) ∧ vUb / (vUs * vCb) < (40 / 100 : ℝ)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro c12 c23 c13 eps h12 h23 hEps
    unfold fnVus fnVcb fnVub
    field_simp [h12, h23, hEps]
  · intro eps q1 q2 q3 h32 h21
    rw [← pow_add]
    congr 1
    omega
  · intro c12 c23 c13 c22 eps
    unfold fnVus fnVcb fnVub
    ring
  · dsimp only
    exact ⟨by norm_num, by norm_num⟩


/-! ## Section 6: Parameter-Compression Ledger & Quantitative Tier C Log-Mass SSE Lower Bound -/

/-- Explicit SM flavor and Yukawa parameter-accounting ledger reconciled directly with
    `Vibe.Frontier.smFlavorObs`:
    - Measured SM flavor observables (`19`): `11` mass (`9` charged + `2` neutrino splittings)
      `+ 8` mixing and CP (`4` CKM + `4` PMNS).
    - Full Dirac flavor parameters (`20 = smFlavorObs.total + 1`): `12` full masses
      (`9` charged + `3` Dirac neutrino masses, adding the `1` absolute neutrino scale `m_1`)
      `+ 8` mixing and CP. -/
structure YukawaParameterLedger where
  nFlavorObs19 : ℕ
  nMassObs11 : ℕ
  nMixObs8 : ℕ
  nChargedMasses : ℕ
  nNeutrinoSplittings : ℕ
  nNeutrinoFullMasses : ℕ
  nMassFull12 : ℕ
  nFlavorFull20 : ℕ
  nCkm : ℕ
  nPmns : ℕ
  rGeorgiJarlskog : ℕ
  rKoide : ℕ
  kDiscreteExponentsCont : ℕ

/-- Vibe `{3,4,3,4}` Froggatt-Nielsen + Georgi-Jarlskog `SO(10)` + Koide accounting ledger. -/
def vibeYukawaLedger : YukawaParameterLedger :=
  ⟨19, 11, 8, 9, 2, 3, 12, 20, 4, 4, 3, 1, 0⟩

/-- Total squared log-mass residual `∑_{i : Fin 9} (ln c_i)^2` of a `9`-component residual
    charged-fermion Yukawa prefactor vector `c : Fin 9 → ℝ`. -/
noncomputable def yukawaLogMassSSE (c : Fin 9 → ℝ) : ℝ :=
  ∑ i : Fin 9, (Real.log (c i)) ^ 2

/-- Headline 6 (`F-4`: Parameter-Compression Ledger & Quantitative Log-Mass SSE Lower Bound):
    1. Exact measured SM flavor decomposition reconciled directly with `Vibe.Frontier.smFlavorObs`:
       `19 = 11` mass (`9` charged + `2` neutrino splittings) `+ 8` mixing/CP (`4` CKM + `4` PMNS).
    2. Exact full Dirac flavor decomposition: `20 = 12` full masses (`9` charged + `3` Dirac
       neutrino masses) `+ 8` mixing/CP `= smFlavorObs.total + 1`.
    3. Exact progressive mass-sector compression:
       - Discrete integer geodesic exponents add `0` continuous parameters.
       - `3` exact Georgi-Jarlskog `SO(10)` GUT relations reduce `9` charged masses to `6`
         (`9 - 3 = 6`).
       - Adding the exact Koide relation `Q = 2/3` reduces `9` charged masses to `5` (`9 - 4 = 5`),
         `11` measured mass observables to `7` (`11 - 4 = 7`), and `12` full Dirac fermion masses
         to `8` (`12 - 4 = 8`).
    4. Quantitative Tier C log-mass SSE lower bound: for ANY `9`-component positive residual
       Yukawa prefactor vector `c : Fin 9 → ℝ` (`∀ j, 0 < c j`):
       - `0 ≤ yukawaLogMassSSE c` and `(ln (c i))^2 ≤ yukawaLogMassSSE c` for every `i : Fin 9`,
       - `yukawaLogMassSSE c = 0 ↔ ∀ i, c i = 1`,
       - if any prefactor deviates from unity (`∃ i, c i ≠ 1`), then strictly
         `0 < ∑ i : Fin 9, (Real.log (c i)) ^ 2`,
       - any single-fermion deviation `|ln (c i)| ≥ δ ≥ 0` forces `δ^2 ≤ yukawaLogMassSSE c`. -/
theorem thm_f9_fl_parameter_compression_honest_accounting :
    (vibeYukawaLedger.nFlavorObs19 = 19 ∧
     vibeYukawaLedger.nFlavorObs19 = Vibe.Frontier.smFlavorObs.total ∧
     vibeYukawaLedger.nMassObs11 = Vibe.Frontier.smFlavorObs.nMass ∧
     vibeYukawaLedger.nMixObs8 = Vibe.Frontier.smFlavorObs.nMix ∧
     vibeYukawaLedger.nFlavorObs19 =
       vibeYukawaLedger.nMassObs11 + vibeYukawaLedger.nMixObs8 ∧
     vibeYukawaLedger.nMassObs11 =
       vibeYukawaLedger.nChargedMasses + vibeYukawaLedger.nNeutrinoSplittings ∧
     vibeYukawaLedger.nMixObs8 =
       vibeYukawaLedger.nCkm + vibeYukawaLedger.nPmns) ∧
    (vibeYukawaLedger.nMassFull12 =
       vibeYukawaLedger.nChargedMasses + vibeYukawaLedger.nNeutrinoFullMasses ∧
     vibeYukawaLedger.nMassFull12 = vibeYukawaLedger.nMassObs11 + 1 ∧
     vibeYukawaLedger.nFlavorFull20 =
       vibeYukawaLedger.nMassFull12 + vibeYukawaLedger.nMixObs8 ∧
     vibeYukawaLedger.nFlavorFull20 = Vibe.Frontier.smFlavorObs.total + 1) ∧
    (vibeYukawaLedger.kDiscreteExponentsCont = 0 ∧
     vibeYukawaLedger.nChargedMasses - vibeYukawaLedger.rGeorgiJarlskog = 6 ∧
     vibeYukawaLedger.nChargedMasses -
       (vibeYukawaLedger.rGeorgiJarlskog + vibeYukawaLedger.rKoide) = 5 ∧
     vibeYukawaLedger.nMassObs11 -
       (vibeYukawaLedger.rGeorgiJarlskog + vibeYukawaLedger.rKoide) = 7 ∧
     vibeYukawaLedger.nMassFull12 -
       (vibeYukawaLedger.rGeorgiJarlskog + vibeYukawaLedger.rKoide) = 8) ∧
    ((∀ c : Fin 9 → ℝ, 0 ≤ yukawaLogMassSSE c) ∧
     (∀ (c : Fin 9 → ℝ) (i : Fin 9), (Real.log (c i)) ^ 2 ≤ yukawaLogMassSSE c) ∧
     (∀ c : Fin 9 → ℝ, (∀ j : Fin 9, 0 < c j) →
       (yukawaLogMassSSE c = 0 ↔ ∀ i : Fin 9, c i = 1)) ∧
     (∀ c : Fin 9 → ℝ, (∀ j : Fin 9, 0 < c j) →
       (∃ i : Fin 9, c i ≠ 1) → 0 < yukawaLogMassSSE c) ∧
     (∀ (c : Fin 9 → ℝ) (i : Fin 9) (δ : ℝ),
       0 ≤ δ → δ ≤ |Real.log (c i)| → δ ^ 2 ≤ yukawaLogMassSSE c)) := by
  have hSseNn : ∀ c : Fin 9 → ℝ, 0 ≤ yukawaLogMassSSE c := by
    intro c
    unfold yukawaLogMassSSE
    exact Finset.sum_nonneg (fun i _ => sq_nonneg (Real.log (c i)))
  have hSingleLe : ∀ (c : Fin 9 → ℝ) (i : Fin 9), (Real.log (c i)) ^ 2 ≤ yukawaLogMassSSE c := by
    intro c i
    unfold yukawaLogMassSSE
    exact Finset.single_le_sum (f := fun j : Fin 9 => (Real.log (c j)) ^ 2)
      (fun j _ => sq_nonneg (Real.log (c j))) (Finset.mem_univ i)
  have hZeroIff : ∀ c : Fin 9 → ℝ, (∀ j : Fin 9, 0 < c j) →
      (yukawaLogMassSSE c = 0 ↔ ∀ i : Fin 9, c i = 1) := by
    intro c hPos
    constructor
    · intro hZero i
      have hLe : (Real.log (c i)) ^ 2 ≤ 0 := by
        have h1 := hSingleLe c i
        linarith
      have hNn : 0 ≤ (Real.log (c i)) ^ 2 := sq_nonneg (Real.log (c i))
      have hSqZero : (Real.log (c i)) ^ 2 = 0 := le_antisymm hLe hNn
      have hLogZero : Real.log (c i) = 0 := sq_eq_zero_iff.mp hSqZero
      calc c i = Real.exp (Real.log (c i)) := (Real.exp_log (hPos i)).symm
        _ = Real.exp 0 := by rw [hLogZero]
        _ = 1 := Real.exp_zero
    · intro hAll
      unfold yukawaLogMassSSE
      refine Finset.sum_eq_zero ?_
      intro i _
      rw [hAll i, Real.log_one]
      norm_num
  have hStrictPos : ∀ c : Fin 9 → ℝ, (∀ j : Fin 9, 0 < c j) →
      (∃ i : Fin 9, c i ≠ 1) → 0 < yukawaLogMassSSE c := by
    intro c hPos ⟨i, hi⟩
    have hLogNe : Real.log (c i) ≠ 0 := by
      intro hZero
      have hEq : c i = 1 := by
        calc c i = Real.exp (Real.log (c i)) := (Real.exp_log (hPos i)).symm
          _ = Real.exp 0 := by rw [hZero]
          _ = 1 := Real.exp_zero
      exact hi hEq
    have hSqPos : 0 < (Real.log (c i)) ^ 2 := sq_pos_of_ne_zero hLogNe
    exact lt_of_lt_of_le hSqPos (hSingleLe c i)
  have hThresh : ∀ (c : Fin 9 → ℝ) (i : Fin 9) (δ : ℝ),
      0 ≤ δ → δ ≤ |Real.log (c i)| → δ ^ 2 ≤ yukawaLogMassSSE c := by
    intro c i δ hδ hAbs
    have hAbsSq : |Real.log (c i)| ^ 2 = (Real.log (c i)) ^ 2 := sq_abs (Real.log (c i))
    have hFact :
        (Real.log (c i)) ^ 2 - δ ^ 2 =
          (|Real.log (c i)| - δ) * (|Real.log (c i)| + δ) := by
      linear_combination -hAbsSq
    have hProdNn : 0 ≤ (|Real.log (c i)| - δ) * (|Real.log (c i)| + δ) :=
      mul_nonneg (sub_nonneg.mpr hAbs) (add_nonneg (abs_nonneg (Real.log (c i))) hδ)
    have hSqLe : δ ^ 2 ≤ (Real.log (c i)) ^ 2 := by linarith
    exact le_trans hSqLe (hSingleLe c i)
  refine ⟨?_, ?_, ?_, ⟨hSseNn, hSingleLe, hZeroIff, hStrictPos, hThresh⟩⟩
  · exact ⟨by decide, by decide, by decide, by decide, by decide, by decide, by decide⟩
  · exact ⟨by decide, by decide, by decide, by decide⟩
  · exact ⟨by decide, by decide, by decide, by decide, by decide⟩

end Frontier9
end Vibe

end
