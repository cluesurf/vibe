module

public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Analysis.Real.Pi.Bounds

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Zero-Parameter Standard Model Couplings and `J₃(𝕆)` Cyclotomic Koide RG Audit

Formal Lean 4 theorems auditing the exact 1-loop `Spin(10)` unification identity, the
pure Standard Model 1-loop triangle unification obstruction, the phase-independence of the
Brannen-Koide ratio `Q = 2/3`, and the rigorous cyclotomic phase separation gap between
`δ₀ = 2/9` and every discrete phase in `ℤ[ζ₉]` and `ℤ[ζ₁₈]`:

1. `Vibe.ZeroParameterSMCouplingsAndKoideRG.thm_vibe_zsm_exact_spin10_rg_alpha_em_formula`
2. `Vibe.ZeroParameterSMCouplingsAndKoideRG.thm_vibe_zsm_sm_exact_one_loop_triangle_obstruction`
3. `Vibe.ZeroParameterSMCouplingsAndKoideRG.thm_vibe_zsm_brannen_koide_exact_algebraic_identity`
4. `Vibe.ZeroParameterSMCouplingsAndKoideRG.thm_vibe_zsm_cyclotomic_phase_gap_obstruction`
5. `Vibe.ZeroParameterSMCouplingsAndKoideRG.thm_vibe_zsm_master_certificate_and_scope_boundary`

## Scope Boundary

Does not prove:
- A zero-parameter derivation of the UV unification coupling `α_U⁻¹` (or `1 / g_U²`) from
  `{3, 4, 3, 4}`, `D₄`, or `E₈` geometry; `α_U⁻¹` remains an irreducible UV input.
- The intermediate `Spin(10)` threshold spectrum required to close the pure Standard Model
  1-loop/2-loop unification triangle.
- A zero-parameter derivation of the charged-lepton or quark Yukawa matrices, or a mechanism
  generating `δ ≈ 2/9` radians from a discrete cyclotomic subgroup.

All proofs are elementary and verified without `sorry`, `axiom`, or `native_decide`.
-/

set_option autoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace ZeroParameterSMCouplingsAndKoideRG

/-- Standard Model 1-loop GUT-normalized `U(1)_Y` beta coefficient `b₁ = 41 / 10`. -/
def smB1 : ℝ := 41 / 10

/-- Standard Model 1-loop `SU(2)_L` beta coefficient `b₂ = -19 / 6`. -/
def smB2 : ℝ := -19 / 6

/-- Standard Model 1-loop `SU(3)_c` beta coefficient `b₃ = -7`. -/
def smB3 : ℝ := -7

/-- Rational SM 1-loop beta coefficients `(b₁, b₂, b₃) = (41/10, -19/6, -7)`. -/
def smB1Q : ℚ := 41 / 10
def smB2Q : ℚ := -19 / 6
def smB3Q : ℚ := -7

/-- Experimental `M_Z` inverse gauge couplings `(α₁⁻¹, α₂⁻¹, α₃⁻¹) = (59.01, 29.57, 8.48)`. -/
def alpha1InvMZQ : ℚ := 5901 / 100
def alpha2InvMZQ : ℚ := 2957 / 100
def alpha3InvMZQ : ℚ := 848 / 100

/-- 1-loop RG running of `αᵢ⁻¹(μ)` from UV unification value `α_U⁻¹` over `t_U = ln(M_U / μ)`. -/
def oneLoopRun (alphaUInv b tU : ℝ) : ℝ :=
  alphaUInv + b / (2 * Real.pi) * tU

/-- Brannen-Koide triplet `r_k(M, δ) = M * (1 + √2 * cos(δ + 2πk/3))` for `k ∈ {0, 1, 2}`. -/
def brannenRoot (M δ : ℝ) (k : ℕ) : ℝ :=
  M * (1 + Real.sqrt 2 * Real.cos (δ + 2 * Real.pi * (k : ℝ) / 3))

/-! ## Theorem 1: Exact 1-Loop `Spin(10)` RG Formula for `α_em⁻¹(μ)` -/

/--
**Theorem 1 (`thm_vibe_zsm_exact_spin10_rg_alpha_em_formula`).**
Under `Spin(10)` normalization (`sin²θ_W(M_U) = 3/8`), `α_em⁻¹(μ) = (5/3) α₁⁻¹(μ) + α₂⁻¹(μ)`
satisfies the exact 1-loop RG identity
`α_em⁻¹(μ) = (8/3) α_U⁻¹ + (1 / (2 π)) * ((5/3) b₁ + b₂) * t_U`
with exact Standard Model beta combination `(5/3) b₁ + b₂ = 11/3`.
-/
theorem thm_vibe_zsm_exact_spin10_rg_alpha_em_formula
    (alphaUInv tU : ℝ) :
    (5 / 3 : ℝ) * smB1 + smB2 = 11 / 3 ∧
    (5 / 3 : ℝ) * oneLoopRun alphaUInv smB1 tU + oneLoopRun alphaUInv smB2 tU =
      (8 / 3 : ℝ) * alphaUInv + (1 / (2 * Real.pi)) * ((5 / 3 : ℝ) * smB1 + smB2) * tU ∧
    (5 / 3 : ℝ) * oneLoopRun alphaUInv smB1 tU + oneLoopRun alphaUInv smB2 tU =
      (8 / 3 : ℝ) * alphaUInv + (11 / (6 * Real.pi)) * tU := by
  unfold oneLoopRun smB1 smB2
  refine ⟨by norm_num, ?_, ?_⟩
  · ring
  · ring

/-! ## Theorem 2: Exact 1-Loop Standard Model Triangle Unification Obstruction -/

/--
**Theorem 2 (`thm_vibe_zsm_sm_exact_one_loop_triangle_obstruction`).**
Using exact rational arithmetic on the Standard Model 1-loop beta coefficients
`(b₁, b₂, b₃) = (41/10, -19/6, -7)`:
1. `(b₁ - b₂) / (b₂ - b₃) = (109/15) / (23/6) = 218 / 115`.
2. The experimental `M_Z` coupling ratio
   `(α₁⁻¹ - α₂⁻¹) / (α₂⁻¹ - α₃⁻¹) = (59.01 - 29.57) / (29.57 - 8.48) = 2944 / 2109`.
3. `2944 / 2109 < 218 / 115` with exact positive threshold gap
   `218 / 115 - 2944 / 2109 = 121202 / 242535 > 499 / 1000`.
4. Consequently, no pair `(α_U⁻¹, t_U) ∈ ℝ²` simultaneously satisfies all three pure 1-loop SM
   running equations from a single unification point.
-/
theorem thm_vibe_zsm_sm_exact_one_loop_triangle_obstruction :
    (smB1Q - smB2Q = 109 / 15) ∧
    (smB2Q - smB3Q = 23 / 6) ∧
    ((smB1Q - smB2Q) / (smB2Q - smB3Q) = 218 / 115) ∧
    ((alpha1InvMZQ - alpha2InvMZQ) / (alpha2InvMZQ - alpha3InvMZQ) = 2944 / 2109) ∧
    ((2944 / 2109 : ℚ) < 218 / 115) ∧
    ((218 / 115 : ℚ) - 2944 / 2109 = 121202 / 242535) ∧
    (¬ ∃ alphaUInv tU : ℝ,
      oneLoopRun alphaUInv smB1 tU = (alpha1InvMZQ : ℝ) ∧
      oneLoopRun alphaUInv smB2 tU = (alpha2InvMZQ : ℝ) ∧
      oneLoopRun alphaUInv smB3 tU = (alpha3InvMZQ : ℝ)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · unfold smB1Q smB2Q; norm_num
  · unfold smB2Q smB3Q; norm_num
  · unfold smB1Q smB2Q smB3Q; norm_num
  · unfold alpha1InvMZQ alpha2InvMZQ alpha3InvMZQ; norm_num
  · norm_num
  · norm_num
  · rintro ⟨alphaUInv, tU, h1, h2, h3⟩
    unfold oneLoopRun smB1 alpha1InvMZQ at h1
    unfold oneLoopRun smB2 alpha2InvMZQ at h2
    unfold oneLoopRun smB3 alpha3InvMZQ at h3
    push_cast at h1 h2 h3
    have h12 : (109 / 15 : ℝ) * (tU / (2 * Real.pi)) = 2944 / 100 := by
      have hsub := congrArg₂ (· - ·) h1 h2
      have hL :
          alphaUInv + 41 / 10 / (2 * Real.pi) * tU -
            (alphaUInv + -19 / 6 / (2 * Real.pi) * tU) =
          (109 / 15 : ℝ) * (tU / (2 * Real.pi)) := by ring
      linarith
    have h23 : (23 / 6 : ℝ) * (tU / (2 * Real.pi)) = 2109 / 100 := by
      have hsub := congrArg₂ (· - ·) h2 h3
      have hL :
          alphaUInv + -19 / 6 / (2 * Real.pi) * tU -
            (alphaUInv + -7 / (2 * Real.pi) * tU) =
          (23 / 6 : ℝ) * (tU / (2 * Real.pi)) := by ring
      linarith
    linarith

/-! ## Theorem 3: Exact Phase-Independence of the Brannen-Koide Ratio `Q = 2/3` -/

private lemma cos_two_pi_div_three_val : Real.cos (2 * Real.pi / 3) = -(1 / 2 : ℝ) := by
  have h : 2 * Real.pi / 3 = Real.pi - Real.pi / 3 := by ring
  rw [h, Real.cos_pi_sub, Real.cos_pi_div_three]

private lemma sin_two_pi_div_three_val : Real.sin (2 * Real.pi / 3) = Real.sqrt 3 / 2 := by
  have h : 2 * Real.pi / 3 = Real.pi - Real.pi / 3 := by ring
  rw [h, Real.sin_pi_sub, Real.sin_pi_div_three]

private lemma cos_add_two_pi_div_three (δ : ℝ) :
    Real.cos (δ + 2 * Real.pi / 3) =
      -(1 / 2 : ℝ) * Real.cos δ - (Real.sqrt 3 / 2) * Real.sin δ := by
  rw [Real.cos_add, cos_two_pi_div_three_val, sin_two_pi_div_three_val]
  ring

private lemma cos_add_four_pi_div_three (δ : ℝ) :
    Real.cos (δ + 4 * Real.pi / 3) =
      -(1 / 2 : ℝ) * Real.cos δ + (Real.sqrt 3 / 2) * Real.sin δ := by
  have h4 : δ + 4 * Real.pi / 3 = (δ - 2 * Real.pi / 3) + 2 * Real.pi := by ring
  rw [h4, Real.cos_add_two_pi, Real.cos_sub, cos_two_pi_div_three_val, sin_two_pi_div_three_val]
  ring

/--
**Theorem 3 (`thm_vibe_zsm_brannen_koide_exact_algebraic_identity`).**
For any mass scale `M > 0` and any phase `δ : ℝ`, the Brannen-Koide triplet
`r_k = M * (1 + √2 * cos(δ + 2πk/3))` (`k = 0, 1, 2`) satisfies:
1. `r_0 + r_1 + r_2 = 3 * M`.
2. `r_0^2 + r_1^2 + r_2^2 = 6 * M^2`.
3. `(r_0^2 + r_1^2 + r_2^2) / (r_0 + r_1 + r_2)^2 = 2 / 3` identically for every `δ : ℝ`,
   proving that the Koide relation `Q = 2/3` is completely independent of the phase `δ`.
-/
theorem thm_vibe_zsm_brannen_koide_exact_algebraic_identity
    (M δ : ℝ) (hM : 0 < M) :
    brannenRoot M δ 0 + brannenRoot M δ 1 + brannenRoot M δ 2 = 3 * M ∧
    (brannenRoot M δ 0) ^ 2 + (brannenRoot M δ 1) ^ 2 + (brannenRoot M δ 2) ^ 2 = 6 * M ^ 2 ∧
    ((brannenRoot M δ 0) ^ 2 + (brannenRoot M δ 1) ^ 2 + (brannenRoot M δ 2) ^ 2) /
      (brannenRoot M δ 0 + brannenRoot M δ 1 + brannenRoot M δ 2) ^ 2 = 2 / 3 := by
  unfold brannenRoot
  have h0 : δ + 2 * Real.pi * ((0 : ℕ) : ℝ) / 3 = δ := by ring
  have h1 : δ + 2 * Real.pi * ((1 : ℕ) : ℝ) / 3 = δ + 2 * Real.pi / 3 := by push_cast; ring
  have h2 : δ + 2 * Real.pi * ((2 : ℕ) : ℝ) / 3 = δ + 4 * Real.pi / 3 := by push_cast; ring
  rw [h0, h1, h2, cos_add_two_pi_div_three, cos_add_four_pi_div_three]
  have hsum :
      M * (1 + Real.sqrt 2 * Real.cos δ) +
        M * (1 + Real.sqrt 2 * (-(1 / 2 : ℝ) * Real.cos δ - Real.sqrt 3 / 2 * Real.sin δ)) +
        M * (1 + Real.sqrt 2 * (-(1 / 2 : ℝ) * Real.cos δ + Real.sqrt 3 / 2 * Real.sin δ)) =
      3 * M := by
    ring
  have hsq2 : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hsq3 : (Real.sqrt 3) ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hsc : Real.sin δ ^ 2 + Real.cos δ ^ 2 = 1 := Real.sin_sq_add_cos_sq δ
  have hsumSq :
      (M * (1 + Real.sqrt 2 * Real.cos δ)) ^ 2 +
        (M * (1 + Real.sqrt 2 * (-(1 / 2 : ℝ) * Real.cos δ - Real.sqrt 3 / 2 * Real.sin δ))) ^ 2 +
        (M * (1 + Real.sqrt 2 * (-(1 / 2 : ℝ) * Real.cos δ + Real.sqrt 3 / 2 * Real.sin δ))) ^ 2 =
      6 * M ^ 2 := by
    have hexp :
        (M * (1 + Real.sqrt 2 * Real.cos δ)) ^ 2 +
          (M * (1 + Real.sqrt 2 * (-(1 / 2 : ℝ) * Real.cos δ - Real.sqrt 3 / 2 * Real.sin δ))) ^ 2 +
          (M * (1 + Real.sqrt 2 * (-(1 / 2 : ℝ) * Real.cos δ + Real.sqrt 3 / 2 * Real.sin δ))) ^ 2 =
        3 * M ^ 2 +
          M ^ 2 * (Real.sqrt 2) ^ 2 *
            ((3 / 2 : ℝ) * Real.cos δ ^ 2 + ((Real.sqrt 3) ^ 2 / 2) * Real.sin δ ^ 2) := by
      ring
    rw [hexp, hsq2, hsq3]
    calc
      3 * M ^ 2 + M ^ 2 * 2 * (3 / 2 * Real.cos δ ^ 2 + 3 / 2 * Real.sin δ ^ 2)
          = 3 * M ^ 2 + 3 * M ^ 2 * (Real.sin δ ^ 2 + Real.cos δ ^ 2) := by ring
      _ = 3 * M ^ 2 + 3 * M ^ 2 * 1 := by rw [hsc]
      _ = 6 * M ^ 2 := by ring
  refine ⟨hsum, hsumSq, ?_⟩
  rw [hsum, hsumSq]
  have hMne : M ≠ 0 := ne_of_gt hM
  field_simp [hMne]
  ring

/-! ## Theorem 4: Cyclotomic Phase Separation Gap Obstruction -/

/--
**Theorem 4 (`thm_vibe_zsm_cyclotomic_phase_gap_obstruction`).**
Using the verified rational bounds `3.1415 < π < 3.1416`, the phase `δ₀ = 2/9` is strictly
separated from:
1. Every `ℤ[ζ₉]` phase `k π / 9` (`k ∈ ℤ`) by strictly more than `0.126` radians.
2. Every `ℤ[ζ₁₈]` phase `k π / 18` (`k ∈ ℤ`) by strictly more than `0.047` radians.
Hence `δ₀ = 2/9` cannot equal a bare `ℤ[ζ₉]` or `ℤ[ζ₁₈]` phase without a radiative shift
exceeding `0.047` radians.
-/
theorem thm_vibe_zsm_cyclotomic_phase_gap_obstruction :
    (∀ k : ℤ, (126 / 1000 : ℝ) < |(2 / 9 : ℝ) - (k : ℝ) * Real.pi / 9|) ∧
    (∀ k : ℤ, (47 / 1000 : ℝ) < |(2 / 9 : ℝ) - (k : ℝ) * Real.pi / 18|) := by
  have hpi_gt : (3.1415 : ℝ) < Real.pi := Real.pi_gt_d4
  have hpi_lt : Real.pi < (3.1416 : ℝ) := Real.pi_lt_d4
  have hpi_pos : (0 : ℝ) < Real.pi := by linarith
  constructor
  · intro k
    by_cases hk : k ≤ 0
    · have hkR : (k : ℝ) ≤ 0 := by exact_mod_cast hk
      have hterm : (k : ℝ) * Real.pi / 9 ≤ 0 := by
        have : (k : ℝ) * Real.pi ≤ 0 := mul_nonpos_of_nonpos_of_nonneg hkR (le_of_lt hpi_pos)
        linarith
      have hdiff : (126 / 1000 : ℝ) < (2 / 9 : ℝ) - (k : ℝ) * Real.pi / 9 := by linarith
      exact lt_of_lt_of_le hdiff (le_abs_self _)
    · have hk1 : (1 : ℤ) ≤ k := by omega
      have hkR : (1 : ℝ) ≤ (k : ℝ) := by exact_mod_cast hk1
      have hterm : Real.pi / 9 ≤ (k : ℝ) * Real.pi / 9 := by
        have : Real.pi ≤ (k : ℝ) * Real.pi := by nlinarith
        linarith
      have hdiff : (126 / 1000 : ℝ) < (k : ℝ) * Real.pi / 9 - (2 / 9 : ℝ) := by linarith
      have habs : |(2 / 9 : ℝ) - (k : ℝ) * Real.pi / 9| = (k : ℝ) * Real.pi / 9 - (2 / 9 : ℝ) := by
        rw [abs_of_neg (by linarith)]
        ring
      linarith
  · intro k
    by_cases hk0 : k ≤ 0
    · have hkR : (k : ℝ) ≤ 0 := by exact_mod_cast hk0
      have hterm : (k : ℝ) * Real.pi / 18 ≤ 0 := by
        have : (k : ℝ) * Real.pi ≤ 0 := mul_nonpos_of_nonpos_of_nonneg hkR (le_of_lt hpi_pos)
        linarith
      have hdiff : (47 / 1000 : ℝ) < (2 / 9 : ℝ) - (k : ℝ) * Real.pi / 18 := by linarith
      exact lt_of_lt_of_le hdiff (le_abs_self _)
    · by_cases hk1 : k = 1
      · subst hk1
        have hdiff : (47 / 1000 : ℝ) < (2 / 9 : ℝ) - ((1 : ℤ) : ℝ) * Real.pi / 18 := by
          push_cast
          linarith
        exact lt_of_lt_of_le hdiff (le_abs_self _)
      · have hk2 : (2 : ℤ) ≤ k := by omega
        have hkR : (2 : ℝ) ≤ (k : ℝ) := by exact_mod_cast hk2
        have hterm : 2 * Real.pi / 18 ≤ (k : ℝ) * Real.pi / 18 := by
          have : 2 * Real.pi ≤ (k : ℝ) * Real.pi := by nlinarith
          linarith
        have hdiff : (47 / 1000 : ℝ) < (k : ℝ) * Real.pi / 18 - (2 / 9 : ℝ) := by linarith
        have habs :
            |(2 / 9 : ℝ) - (k : ℝ) * Real.pi / 18| = (k : ℝ) * Real.pi / 18 - (2 / 9 : ℝ) := by
          rw [abs_of_neg (by linarith)]
          ring
        linarith

/-! ## Theorem 5: Master Certificate and Honest Scope Boundary -/

/--
**Theorem 5 (`thm_vibe_zsm_master_certificate_and_scope_boundary`).**
Combines Theorems 1–4 into a single formal audit certificate for Wall 3 (`OP-18/19/20`):
1. Exact 1-loop `Spin(10)` RG relation `α_em⁻¹(μ) = (8/3) α_U⁻¹ + (11 / (6 π)) t_U`.
2. Exact pure-SM 1-loop triangle unification obstruction (`218/115 ≠ 2944/2109`, no simultaneous
   1-loop unification point `(α_U⁻¹, t_U)`).
3. Exact phase-independence of the Brannen-Koide ratio `Q = 2/3` for all `M > 0` and all `δ : ℝ`.
4. Strict cyclotomic phase separation gap (`> 0.126` rad from `ℤ[ζ₉]` and `> 0.047` rad from
   `ℤ[ζ₁₈]`).

**Does not prove:** a zero-parameter geometric derivation of `α_U⁻¹`, the intermediate `Spin(10)`
threshold spectrum, or zero-parameter fermion Yukawa matrices.
-/
theorem thm_vibe_zsm_master_certificate_and_scope_boundary
    (alphaUInv tU M δ : ℝ) (hM : 0 < M) :
    ((5 / 3 : ℝ) * oneLoopRun alphaUInv smB1 tU + oneLoopRun alphaUInv smB2 tU =
      (8 / 3 : ℝ) * alphaUInv + (11 / (6 * Real.pi)) * tU) ∧
    (¬ ∃ aU t : ℝ,
      oneLoopRun aU smB1 t = (alpha1InvMZQ : ℝ) ∧
      oneLoopRun aU smB2 t = (alpha2InvMZQ : ℝ) ∧
      oneLoopRun aU smB3 t = (alpha3InvMZQ : ℝ)) ∧
    (((brannenRoot M δ 0) ^ 2 + (brannenRoot M δ 1) ^ 2 + (brannenRoot M δ 2) ^ 2) /
      (brannenRoot M δ 0 + brannenRoot M δ 1 + brannenRoot M δ 2) ^ 2 = 2 / 3) ∧
    ((∀ k : ℤ, (126 / 1000 : ℝ) < |(2 / 9 : ℝ) - (k : ℝ) * Real.pi / 9|) ∧
      (∀ k : ℤ, (47 / 1000 : ℝ) < |(2 / 9 : ℝ) - (k : ℝ) * Real.pi / 18|)) := by
  have h1 := thm_vibe_zsm_exact_spin10_rg_alpha_em_formula alphaUInv tU
  have h2 := thm_vibe_zsm_sm_exact_one_loop_triangle_obstruction
  have h3 := thm_vibe_zsm_brannen_koide_exact_algebraic_identity M δ hM
  have h4 := thm_vibe_zsm_cyclotomic_phase_gap_obstruction
  exact ⟨h1.2.2, h2.2.2.2.2.2.2, h3.2.2, h4⟩

end ZeroParameterSMCouplingsAndKoideRG
end Vibe

end
