module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Vibe.Algebra
public import Vibe.HolographicCode
public import Work.CyclotomicQutritExactSynthesis

import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Cyclotomic Qutrit Exact Synthesis and Ternary Golay Distillation Bridge

Scope: Five constructive headline theorems bridging `Work.CyclotomicQutritExactSynthesis`
directly onto Vibe Theory's exact cyclotomic ring `Vibe.Ninth` (`ℤ[ζ_9]`), Eisenstein norm
`Vibe.Eis.normSq` (`Vibe.Algebra`), and `W(F_4)`-covariant `[[24, 1, 8]]_3` ternary holographic
bulk-encoding stabilizer code (`Vibe.HolographicCode`):

1. `thm_vibe_cqe_sde_valuation_and_t3_lower_bound`: Exact ring-and-star isomorphism between
   `Vibe.Ninth` and `Work.CyclotomicQutritExactSynthesis.Zeta9Int`, exact `sde_6` valuation
   subadditivity on `3 × 3` complex matrices over `Vibe.Ninth[1/6]`, and the tight `T_3`-count
   lower bound `sdeMin ≤ blocks.length + 1`.
2. `thm_vibe_cqe_norm_equation_obstruction`: Exact equality `Vibe.Eis.normSq x = eisensteinNorm x.a x.b`
   and modular solvability obstruction for `N(u) + N(v) + N(w) = 6^k` (`mod 3`, `mod 4`, and
   positivity over `Vibe.Eis`).
3. `thm_vibe_cqe_exact_probability_one_qutrit_amplification`: Exact probability-1 (`1/1`)
   `ω`-phase-matched qutrit amplification (bridged to `Vibe.Ninth.omega`) and 4-state Grover
   amplification versus strictly positive approximate phase leakage `1 - cos^2(ε) > 0`.
4. `thm_vibe_cqe_golay_11_1_5_magic_distillation_bridge`: Exact `[[11, 1, 5]]_3` ternary Golay
   magic-state distillation cubic suppression (`≤ 1360 p^3`), strict contraction below threshold
   (`p ∈ (0, 1/10]`), runaway failure above threshold (`p ∈ [15/100, 1/2]`), and fixed-point
   threshold `p_th ∈ (1/10, 15/100)` paired with Vibe's `W(F_4)`-covariant `[[24, 1, 8]]_3`
   ternary holographic bulk logical qutrit.
5. `thm_vibe_cqe_master_certificate_and_scope_boundary`: Unified master certificate paired with
   an explicit candid mathematical scope boundary.

Does not prove: A general multi-qutrit (`n ≥ 2`) optimal exact-synthesis completeness algorithm
over `U(3^n; ℤ[ζ_9][1/6])`, circuit-level fault-tolerant magic-state distillation thresholds
under correlated gate noise beyond the single-qutrit `[[11, 1, 5]]_3` code-capacity polynomial,
or the exhaustive `d ≥ 8` distance lower bound for `[[24, 1, 8]]_3` inside Lean.
-/

set_option autoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace CyclotomicQutritExactSynthesisBridge

open scoped Matrix
open Work.CyclotomicQutritExactSynthesis

/-! ## Section 1: Exact `Vibe.Ninth ≃ Zeta9Int` Ring Isomorphism and `sde_6` Valuation Bridge -/

/-- Canonical ring-and-star bijection from `Vibe.Ninth` to `Work.CyclotomicQutritExactSynthesis.Zeta9Int`. -/
def ninthToZeta9Int (x : Vibe.Ninth) : Zeta9Int :=
  ⟨x.c0, x.c1, x.c2, x.c3, x.c4, x.c5⟩

/-- Inverse bijection from `Work.CyclotomicQutritExactSynthesis.Zeta9Int` to `Vibe.Ninth`. -/
def zeta9IntToNinth (x : Zeta9Int) : Vibe.Ninth :=
  ⟨x.c0, x.c1, x.c2, x.c3, x.c4, x.c5⟩

/-- Complex embedding of `Vibe.Ninth` at any root `z : ℂ` of `Φ_9(z) = z^6 + z^3 + 1 = 0`. -/
def ninthEval (z : ℂ) (x : Vibe.Ninth) : ℂ :=
  Zeta9Int.eval z (ninthToZeta9Int x)

/-- Vibe-native `sde_6` bound predicate: `6^k U ∈ M_3(Vibe.Ninth)` evaluated at `z`. -/
def VibeHasSdeBound (z : ℂ) (k : ℕ) (U : Matrix (Fin 3) (Fin 3) ℂ) : Prop :=
  ∃ M : Matrix (Fin 3) (Fin 3) Vibe.Ninth,
    ∀ i j : Fin 3, (6 : ℂ) ^ k * U i j = ninthEval z (M i j)

private lemma ninthToZeta9Int_pow (x : Vibe.Ninth) :
    ∀ n : ℕ, ninthToZeta9Int (Vibe.Ninth.pow x n) = Zeta9Int.pow (ninthToZeta9Int x) n
  | 0 => rfl
  | n + 1 => by
      change ninthToZeta9Int (Vibe.Ninth.mul (Vibe.Ninth.pow x n) x) =
        Zeta9Int.mul (Zeta9Int.pow (ninthToZeta9Int x) n) (ninthToZeta9Int x)
      rw [← ninthToZeta9Int_pow x n]
      rfl

private lemma vibeHasSdeBound_iff_hasSdeBound (z : ℂ) (k : ℕ)
    (U : Matrix (Fin 3) (Fin 3) ℂ) :
    VibeHasSdeBound z k U ↔ HasSdeBound z k U := by
  constructor
  · rintro ⟨M, hM⟩
    exact ⟨fun i j => ninthToZeta9Int (M i j), hM⟩
  · rintro ⟨M, hM⟩
    refine ⟨fun i j => zeta9IntToNinth (M i j), ?_⟩
    intro i j
    simpa [ninthEval, ninthToZeta9Int, zeta9IntToNinth] using hM i j

/-- **Headline Theorem 1 (`sde_6` valuation subadditivity and `T_3`-count lower bound on `Vibe.Ninth`).**
Bridges `Work.CyclotomicQutritExactSynthesis.thm_work_cqe_sde_valuation_and_t3_count_lower_bound`
directly onto Vibe Theory's `Vibe.Ninth` (`ℤ[ζ_9]`) ring (`Vibe.Algebra`):
1. Exact ring-and-star bijection `Vibe.Ninth ≃ Zeta9Int` preserving `0, 1, ζ_9, ω, +, -, *, conj`,
   together with `ζ_9^9 = 1`, `ζ_18^18 = 1`, and `|ζ_18 - 1|^2 ≠ 0` inside `Vibe.Ninth`.
2. Exact equivalence `VibeHasSdeBound z k U ↔ HasSdeBound z k U` and subadditivity
   `VibeHasSdeBound z k₁ U → VibeHasSdeBound z k₂ V → VibeHasSdeBound z (k₁ + k₂) (U * V)`.
3. Tight `T_3`-count lower bound: for any `C0` and `blocks` with `VibeHasSdeBound z 1`, if
   `sdeMin` is the minimal denominator exponent of `C0 * blocks.prod`, then
   `sdeMin ≤ blocks.length + 1`. -/
theorem thm_vibe_cqe_sde_valuation_and_t3_lower_bound (z : ℂ)
    (hz : z ^ 6 + z ^ 3 + 1 = 0) :
    ((∀ x : Vibe.Ninth, zeta9IntToNinth (ninthToZeta9Int x) = x) ∧
     (∀ x : Zeta9Int, ninthToZeta9Int (zeta9IntToNinth x) = x) ∧
     (∀ x y : Vibe.Ninth,
       ninthToZeta9Int (Vibe.Ninth.add x y) = Zeta9Int.add (ninthToZeta9Int x) (ninthToZeta9Int y) ∧
       ninthToZeta9Int (Vibe.Ninth.sub x y) = Zeta9Int.sub (ninthToZeta9Int x) (ninthToZeta9Int y) ∧
       ninthToZeta9Int (Vibe.Ninth.mul x y) = Zeta9Int.mul (ninthToZeta9Int x) (ninthToZeta9Int y) ∧
       ninthToZeta9Int (Vibe.Ninth.conj x) = Zeta9Int.conj (ninthToZeta9Int x)) ∧
     Vibe.Ninth.pow Vibe.Ninth.zeta9 9 = Vibe.Ninth.one ∧
     Vibe.Ninth.pow Vibe.Ninth.zeta18 18 = Vibe.Ninth.one ∧
     Vibe.Ninth.gapSqZeta18 ≠ Vibe.Ninth.zero) ∧
    (∀ k₁ k₂ U V, VibeHasSdeBound z k₁ U → VibeHasSdeBound z k₂ V →
      VibeHasSdeBound z (k₁ + k₂) (U * V)) ∧
    (∀ (C0 : Matrix (Fin 3) (Fin 3) ℂ) (blocks : List (Matrix (Fin 3) (Fin 3) ℂ)) (sdeMin : ℕ),
      VibeHasSdeBound z 1 C0 →
      (∀ B ∈ blocks, VibeHasSdeBound z 1 B) →
      (∀ k < sdeMin, ¬ VibeHasSdeBound z k (C0 * blocks.prod)) →
      sdeMin ≤ blocks.length + 1) := by
  have hWork := thm_work_cqe_sde_valuation_and_t3_count_lower_bound z hz
  refine ⟨⟨fun _ => rfl, fun _ => rfl, fun _ _ => ⟨rfl, rfl, rfl, rfl⟩,
    ?_, Vibe.Ninth.zeta18_pow18_eq_one, Vibe.Ninth.gapSqZeta18_ne_zero⟩, ?_, ?_⟩
  · have h9 : ninthToZeta9Int (Vibe.Ninth.pow Vibe.Ninth.zeta9 9) = ninthToZeta9Int Vibe.Ninth.one := by
      rw [ninthToZeta9Int_pow]
      exact hWork.1.1
    calc Vibe.Ninth.pow Vibe.Ninth.zeta9 9
        = zeta9IntToNinth (ninthToZeta9Int (Vibe.Ninth.pow Vibe.Ninth.zeta9 9)) := rfl
      _ = zeta9IntToNinth (ninthToZeta9Int Vibe.Ninth.one) := by rw [h9]
      _ = Vibe.Ninth.one := rfl
  · intro k₁ k₂ U V hU hV
    exact (vibeHasSdeBound_iff_hasSdeBound z (k₁ + k₂) (U * V)).mpr
      (hWork.2.1 k₁ k₂ U V
        ((vibeHasSdeBound_iff_hasSdeBound z k₁ U).mp hU)
        ((vibeHasSdeBound_iff_hasSdeBound z k₂ V).mp hV))
  · intro C0 blocks sdeMin hC0 hBlocks hMin
    exact hWork.2.2 C0 blocks sdeMin
      ((vibeHasSdeBound_iff_hasSdeBound z 1 C0).mp hC0)
      (fun B hB => (vibeHasSdeBound_iff_hasSdeBound z 1 B).mp (hBlocks B hB))
      (fun k hk hBound => hMin k hk ((vibeHasSdeBound_iff_hasSdeBound z k (C0 * blocks.prod)).mpr hBound))

/-! ## Section 2: Norm-Equation Solvability Obstruction `N(u) + N(v) + N(w) = 6^k` on `Vibe.Eis` -/

private lemma eis_normSq_eq_eisensteinNorm (x : Vibe.Eis) :
    x.normSq = eisensteinNorm x.a x.b := by
  unfold Vibe.Eis.normSq eisensteinNorm
  ring

/-- **Headline Theorem 2 (`N(u) + N(v) + N(w) = 6^k` modular solvability obstruction on `Vibe.Eis`).**
Bridges `Vibe.Eis.normSq` (`Vibe.Algebra`) to `Work.CyclotomicQutritExactSynthesis.eisensteinNorm`:
1. Every Eisenstein integer `x : Vibe.Eis` satisfies `x.normSq = eisensteinNorm x.a x.b`,
   `0 ≤ x.normSq`, `x.normSq % 3 ≠ 2`, and `x.normSq % 4 ≠ 2`.
2. At any fixed exponent `k`, if `(u, v : Vibe.Eis)` satisfies `((6 : ℤ)^k - u.normSq - v.normSq) % 3 = 2`,
   or `% 4 = 2`, or `(6 : ℤ)^k < u.normSq + v.normSq`, then no `w : Vibe.Eis` completes the unit-column
   norm equation `u.normSq + v.normSq + w.normSq = 6^k`. -/
theorem thm_vibe_cqe_norm_equation_obstruction :
    (∀ x : Vibe.Eis,
      x.normSq = eisensteinNorm x.a x.b ∧
      0 ≤ x.normSq ∧ x.normSq % 3 ≠ 2 ∧ x.normSq % 4 ≠ 2) ∧
    (∀ (k : ℕ) (u v : Vibe.Eis),
      (((6 : ℤ) ^ k - u.normSq - v.normSq) % 3 = 2 ∨
       ((6 : ℤ) ^ k - u.normSq - v.normSq) % 4 = 2 ∨
       (6 : ℤ) ^ k < u.normSq + v.normSq) →
      ¬ ∃ w : Vibe.Eis, u.normSq + v.normSq + w.normSq = (6 : ℤ) ^ k) := by
  have hWork := thm_work_cqe_norm_equation_solvability_obstruction
  refine ⟨?_, ?_⟩
  · intro x
    have hEq := eis_normSq_eq_eisensteinNorm x
    have hN := hWork.1 x.a x.b
    exact ⟨hEq, hEq ▸ hN.1, hEq ▸ hN.2.1, hEq ▸ hN.2.2⟩
  · intro k u v hObs ⟨w, hw⟩
    rw [eis_normSq_eq_eisensteinNorm u, eis_normSq_eq_eisensteinNorm v] at hObs
    rw [eis_normSq_eq_eisensteinNorm u, eis_normSq_eq_eisensteinNorm v,
      eis_normSq_eq_eisensteinNorm w] at hw
    exact hWork.2 k u.a u.b v.a v.b hObs ⟨w.a, w.b, hw⟩

/-! ## Section 3: Exact Probability-1 Qutrit Amplification vs Approximate Phase Leakage -/

private lemma ninthEval_omega_cyclotomic (z : ℂ) (hz : z ^ 6 + z ^ 3 + 1 = 0) :
    1 + ninthEval z Vibe.Ninth.omega + (ninthEval z Vibe.Ninth.omega) ^ 2 = 0 := by
  have hEq : ninthEval z Vibe.Ninth.omega = z ^ 3 := by
    simp [ninthEval, ninthToZeta9Int, Zeta9Int.eval, Vibe.Ninth.omega]
  rw [hEq]
  linear_combination hz

/-- **Headline Theorem 3 (Exact probability-1 qutrit amplification vs approximate phase leakage).**
Bridges `Work.CyclotomicQutritExactSynthesis.thm_work_cqe_exact_probability_one_qutrit_amplification`
with `Vibe.Ninth.omega`:
1. At any root `z : ℂ` of `z^6 + z^3 + 1 = 0`, the embedded cube root `ω = ninthEval z Vibe.Ninth.omega`
   satisfies `1 + ω + ω^2 = 0`, and whenever `conj ω = ω^2` (unit-circle root of unity), 1-step
   `ω`-phase-matched qutrit amplification on `Fin 3` achieves exact probability `1` on the marked
   target `t` and exact amplitude `0` on every unmarked state `j ≠ t`.
2. For `N = 4` states, 1-step Grover reflection achieves exact probability `1` on `t` and `0` on `j ≠ t`.
3. Every nonzero phase approximation error `0 < |ε| < π / 2` incurs strictly positive leakage
   `0 < 1 - cos^2(ε)`. -/
theorem thm_vibe_cqe_exact_probability_one_qutrit_amplification :
    (∀ (z : ℂ), z ^ 6 + z ^ 3 + 1 = 0 →
      1 + ninthEval z Vibe.Ninth.omega + (ninthEval z Vibe.Ninth.omega) ^ 2 = 0 ∧
      (starRingEnd ℂ (ninthEval z Vibe.Ninth.omega) = (ninthEval z Vibe.Ninth.omega) ^ 2 →
        ∀ (t : Fin 3),
          qutritPhaseMatchedAmp (ninthEval z Vibe.Ninth.omega) t t *
            starRingEnd ℂ (qutritPhaseMatchedAmp (ninthEval z Vibe.Ninth.omega) t t) = 1 ∧
          (∀ j : Fin 3, j ≠ t → qutritPhaseMatchedAmp (ninthEval z Vibe.Ninth.omega) t j = 0))) ∧
    (∀ t : Fin 4,
      (grover4StepAmp t t) ^ 2 = 1 ∧ (∀ j : Fin 4, j ≠ t → grover4StepAmp t j = 0)) ∧
    (∀ ε : ℝ, 0 < |ε| → |ε| < Real.pi / 2 → 0 < 1 - Real.cos ε ^ 2) := by
  have hWork := thm_work_cqe_exact_probability_one_qutrit_amplification
  refine ⟨?_, hWork.2.1, hWork.2.2⟩
  intro z hz
  have hω := ninthEval_omega_cyclotomic z hz
  exact ⟨hω, fun hconj t => hWork.1 (ninthEval z Vibe.Ninth.omega) hω hconj t⟩

/-! ## Section 4: `[[11, 1, 5]]_3` Ternary Golay Distillation Bridged to `[[24, 1, 8]]_3` Holographic Code -/

/-- **Headline Theorem 4 (`[[11, 1, 5]]_3` ternary Golay magic-state distillation & `[[24, 1, 8]]_3` bridge).**
Unifies `Work.CyclotomicQutritExactSynthesis.thm_work_cqe_golay_11_1_5_magic_distillation_threshold`
with Vibe Theory's `W(F_4)`-covariant `[[24, 1, 8]]_3` ternary bulk-encoding holographic code
(`Vibe.HolographicCode`):
1. `golay1115ActivePoly 0 = 0`, cubic suppression `∀ p ∈ [0, 1], golay1115ActivePoly p ≤ 1360 * p^3`,
   strict contraction `∀ p ∈ (0, 1/10], golay1115ActivePoly p < p`, runaway failure
   `∀ p ∈ [15/100, 1/2], p < golay1115ActivePoly p`, and exact threshold
   `∃ p_th ∈ (1/10, 15/100), golay1115ActivePoly p_th = p_th`.
2. Alongside Vibe's ternary holographic code `hcBulk23` (`[[24, 1, 8]]_3`): all-word `W(F_4)`
   covariance and explicit weight-8 bulk logical qutrit pair `(hcXLWt8, hcZLWt8)` satisfying
   `⟨X_L^(8), Z_L^(8)⟩_ω = 1` and `X_L^(8), Z_L^(8) ∉ rowSpan hcBulk23`. -/
theorem thm_vibe_cqe_golay_11_1_5_magic_distillation_bridge :
    (golay1115ActivePoly 0 = 0 ∧
     (∀ p : ℝ, 0 ≤ p → p ≤ 1 → golay1115ActivePoly p ≤ 1360 * p ^ 3) ∧
     (∀ p : ℝ, 0 < p → p ≤ 1 / 10 → golay1115ActivePoly p < p) ∧
     (∀ p : ℝ, 15 / 100 ≤ p → p ≤ 1 / 2 → p < golay1115ActivePoly p) ∧
     (∃ p_th : ℝ, 1 / 10 < p_th ∧ p_th < 15 / 100 ∧ golay1115ActivePoly p_th = p_th)) ∧
    ((∀ w : List (Fin 4), ∀ v : Vibe.HcVec48,
        Vibe.hcInSpan Vibe.hcBulk23 v → Vibe.hcInSpan Vibe.hcBulk23 (Vibe.hcActWord w v)) ∧
     Vibe.hcSymp48 Vibe.hcXLWt8 Vibe.hcZLWt8 = 1 ∧
     Vibe.hcPauliWeight Vibe.hcXLWt8 = 8 ∧
     Vibe.hcPauliWeight Vibe.hcZLWt8 = 8 ∧
     ¬ Vibe.hcInSpan Vibe.hcBulk23 Vibe.hcXLWt8 ∧
     ¬ Vibe.hcInSpan Vibe.hcBulk23 Vibe.hcZLWt8) := by
  have hGolay := thm_work_cqe_golay_11_1_5_magic_distillation_threshold
  have hCov := Vibe.thm_hc_code_24_1_8_wf4_covariant
  have hLog := Vibe.thm_hc_code_24_1_8_triality_bulk_logical
  exact ⟨hGolay, ⟨hCov.2, hLog.2.2.1, hLog.2.2.2.1, hLog.2.2.2.2.1,
    hLog.2.2.2.2.2.2.2.2.2.1, hLog.2.2.2.2.2.2.2.2.2.2⟩⟩

/-! ## Section 5: Master Certificate and Explicit Scope Boundary -/

/-- **Headline Theorem 5 (Master certificate and candid scope boundary).**
Packages:
1. Exact `sde_6` valuation subadditivity and tight `T_3`-count lower bound on `Vibe.Ninth[1/6]`.
2. Exact `N(u) + N(v) + N(w) = 6^k` modular solvability obstruction over `Vibe.Eis`.
3. Exact probability-1 `ω`-phase-matched qutrit amplification on `Vibe.Ninth.omega` versus
   strictly positive approximate phase leakage `1 - cos^2(ε) > 0`.
4. Exact `[[11, 1, 5]]_3` ternary Golay cubic-suppression distillation threshold paired with Vibe's
   `W(F_4)`-covariant `[[24, 1, 8]]_3` ternary holographic bulk logical qutrit.

Does not prove:
- A general multi-qutrit (`n ≥ 2`) optimal exact-synthesis completeness algorithm over
  `U(3^n; ℤ[ζ_9][1/6])` or normal-form enumeration of arbitrary-depth qutrit Clifford+`T_3` circuits.
- Circuit-level fault-tolerant magic-state distillation thresholds under correlated gate noise
  beyond the exact single-qutrit phenomenological `[[11, 1, 5]]_3` code-capacity polynomial.
- The exhaustive quantum distance lower bound `d ≥ 8` for `[[24, 1, 8]]_3` inside Lean. -/
theorem thm_vibe_cqe_master_certificate_and_scope_boundary (z : ℂ)
    (hz : z ^ 6 + z ^ 3 + 1 = 0) :
    (∀ (C0 : Matrix (Fin 3) (Fin 3) ℂ) (blocks : List (Matrix (Fin 3) (Fin 3) ℂ)) (sdeMin : ℕ),
      VibeHasSdeBound z 1 C0 →
      (∀ B ∈ blocks, VibeHasSdeBound z 1 B) →
      (∀ k < sdeMin, ¬ VibeHasSdeBound z k (C0 * blocks.prod)) →
      sdeMin ≤ blocks.length + 1) ∧
    (∀ (k : ℕ) (u v : Vibe.Eis),
      (((6 : ℤ) ^ k - u.normSq - v.normSq) % 3 = 2 ∨
       ((6 : ℤ) ^ k - u.normSq - v.normSq) % 4 = 2 ∨
       (6 : ℤ) ^ k < u.normSq + v.normSq) →
      ¬ ∃ w : Vibe.Eis, u.normSq + v.normSq + w.normSq = (6 : ℤ) ^ k) ∧
    ((starRingEnd ℂ (ninthEval z Vibe.Ninth.omega) = (ninthEval z Vibe.Ninth.omega) ^ 2 →
      ∀ (t : Fin 3),
        qutritPhaseMatchedAmp (ninthEval z Vibe.Ninth.omega) t t *
          starRingEnd ℂ (qutritPhaseMatchedAmp (ninthEval z Vibe.Ninth.omega) t t) = 1 ∧
        (∀ j : Fin 3, j ≠ t → qutritPhaseMatchedAmp (ninthEval z Vibe.Ninth.omega) t j = 0)) ∧
     (∀ ε : ℝ, 0 < |ε| → |ε| < Real.pi / 2 → 0 < 1 - Real.cos ε ^ 2)) ∧
    ((∃ p_th : ℝ, 1 / 10 < p_th ∧ p_th < 15 / 100 ∧ golay1115ActivePoly p_th = p_th) ∧
     Vibe.hcSymp48 Vibe.hcXLWt8 Vibe.hcZLWt8 = 1 ∧
     Vibe.hcPauliWeight Vibe.hcXLWt8 = 8 ∧
     Vibe.hcPauliWeight Vibe.hcZLWt8 = 8) :=
  ⟨(thm_vibe_cqe_sde_valuation_and_t3_lower_bound z hz).2.2,
   thm_vibe_cqe_norm_equation_obstruction.2,
   ⟨(thm_vibe_cqe_exact_probability_one_qutrit_amplification.1 z hz).2,
    thm_vibe_cqe_exact_probability_one_qutrit_amplification.2.2⟩,
   ⟨thm_vibe_cqe_golay_11_1_5_magic_distillation_bridge.1.2.2.2.2,
    thm_vibe_cqe_golay_11_1_5_magic_distillation_bridge.2.2.1,
    thm_vibe_cqe_golay_11_1_5_magic_distillation_bridge.2.2.2.1,
    thm_vibe_cqe_golay_11_1_5_magic_distillation_bridge.2.2.2.2.1⟩⟩

end CyclotomicQutritExactSynthesisBridge
end Vibe
