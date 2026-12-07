module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Basic.Complex.BigOperators
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Vibe.Base.LinearAlgebra
public import Vibe.Base.RealAnalysis

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Relativistic Scattering, Unitarity, Crossing, IR Cancellation, and EFT Positivity Bounds

Scope: Exact algebraic optical theorem and forward imaginary-part positivity from finite-dimensional S-matrix unitarity S† S = 1 with S = 1 + i T, exact elastic and inelastic partial-wave Argand unitarity circle |a - i/2| <= 1/2, exact tree-level O(s / v^2) cancellation in W_L W_L -> W_L W_L via s- and t-channel Higgs exchange with elastic and coupled-channel Lee-Quigg-Thacker UV ceilings, discrete LSZ pole-residue amputation and tree-level on-shell invariance (vs off-shell shift) under nonlinear field redefinitions phi -> phi + c phi^2, all-orders Dyson perturbative unitarity from Hermitian Hamiltonians, S_3 crossing symmetry and twice-subtracted forward dispersion EFT positivity bound c_2 > 0 ruling out superluminal c_2 <= 0 completions, exact Bloch-Nordsieck infrared log cancellation between 1-loop virtual vertex and real soft-photon bremsstrahlung, and Weinberg soft-photon charge conservation plus soft-graviton Equivalence Principle from gauge invariance.
Does not prove: Non-perturbative continuum 3+1D S-matrix existence in interacting relativistic quantum field theory, all-loop non-Abelian infrared resummation beyond the Abelian 1-loop Bloch-Nordsieck and Sudakov log structure, numerical 4D D_4* Brillouin-torus quadrature, or derivation of the electroweak scale v and Higgs mass m_H from bare discrete beats.

Lean `4.35.0` + Mathlib `v4.35.0` formalization bridging `Vibe.Base.LinearAlgebra` and
`Vibe.Base.RealAnalysis` with four machine-checked headline theorems paired with
`test/verify/relativistic-scattering-and-positivity.ts`:

1. `Vibe.RelativisticScatteringAndPositivity.thm_rsp_optical_theorem_and_partial_wave_unitarity`:
   Proves the exact algebraic optical theorem `2 * (T i i).im = ∑ k, Complex.normSq (T k i)` and
   `(T i i).im ≥ 0` from `S† S = 1` with `S = 1 + i T`, exact elastic (`= 1/4`) and inelastic
   (`≤ 1/4`) Argand unitarity circles `|a - i/2|² ≤ 1/4` with `|Re a| ≤ 1/2` and `0 ≤ Im a ≤ 1`,
   exact cancellation of `O(s/v²)` growth in `W_L W_L → W_L W_L` by `s`- and `t`-channel Higgs
   exchange, Higgsless `I = 0` singlet breach at `s_c = 8 π v²`, and Higgs-restored UV ceilings
   `m_H² / (8 π v²) < 1/2 ↔ m_H² < 4 π v²` (elastic) and `3 m_H² / (16 π v²) < 1/2 ↔ m_H² < (8 π / 3) v²`
   (coupled neutral channel).
2. `Vibe.RelativisticScatteringAndPositivity.thm_rsp_lsz_amputation_and_field_redefinition_invariance`:
   Proves exact pole-residue amputation `(p² - m²) G₂(p) = Z + (p² - m²) R(p)` and connected
   4-point LSZ amputation `G₄ / ∏ G₂ = M₄`, all-orders Dyson perturbative unitarity
   `∑_{k=0}^m (U_k)† U_{m-k} = δ_{m,0} I` for every Hermitian matrix `H` and every `m : ℕ`, and exact
   tree-level on-shell invariance of `M₄` under nonlinear local field redefinition `φ ↦ φ + c φ²`
   contrasted against strictly nonzero off-shell shifts.
3. `Vibe.RelativisticScatteringAndPositivity.thm_rsp_crossing_symmetry_and_eft_positivity_bound`:
   Proves full `S₃` crossing symmetry of `M(s, t, u) = λ + c₂ (s² + t² + u²) + c₃ s t u` and
   forward Mandelstam evenness around `s = 2 m²` (`M(s, 0, -s) = λ + 2 c₂ s²`), the
   twice-subtracted forward dispersion EFT positivity bound for `a₂ = 2 c₂ = (2/π) ∑ w_k ρ_k / (s_k')³ > 0`
   (ruling out superluminal `a₂ ≤ 0` / `c₂ ≤ 0` EFTs), and the exact tree-level massive scalar UV
   completion match `a₂^{tree} = 2 c₂^{tree} = 2 g² / M⁶ > 0`.
4. `Vibe.RelativisticScatteringAndPositivity.thm_rsp_bloch_nordsieck_ir_cancellation_and_weinberg_soft_theorem`:
   Proves exact cancellation of `ln(λ_IR)` between 1-loop virtual QED vertex correction and real
   soft-photon bremsstrahlung (strict cutoff independence contrasted against cutoff dependence of
   the virtual piece alone), Weinberg's soft-photon gauge invariance iff electric charge conservation
   `∑_n η_n Q_n = 0`, and Weinberg's soft-graviton gauge invariance iff `∑_n η_n κ_n p_n^ν = 0`
   (deriving universal gravitational coupling / Equivalence Principle from gauge invariance).
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace RelativisticScatteringAndPositivity

open scoped Matrix

/-! ## Section 1: Optical Theorem, Argand Unitarity Circle, and `W_L W_L` Higgs Unitarization -/

/-- Scattering matrix `S = 1 + i T` constructed from the transition matrix `T`. -/
noncomputable def rspSMatrix {n : ℕ} (T : Matrix (Fin n) (Fin n) ℂ) : Matrix (Fin n) (Fin n) ℂ :=
  1 + Complex.I • T

/-- Higgsless `I = 0` singlet `J = 0` partial-wave `W_L W_L` amplitude `a₀^{noH}(s) = s / (16 π v²)`. -/
noncomputable def rspWlWlNoHiggsI0 (s v : ℝ) : ℝ :=
  s / (16 * Real.pi * v ^ 2)

/-- Elastic Higgs-restored `J = 0` `W_L⁺ W_L⁻ → W_L⁺ W_L⁻` UV ceiling `|a₀^{el}(∞)| = m_H² / (8 π v²)`. -/
noncomputable def rspWlWlHiggsUV (mH v : ℝ) : ℝ :=
  mH ^ 2 / (8 * Real.pi * v ^ 2)

/-- Coupled-channel `{W_L⁺ W_L⁻, Z_L Z_L / √2, h h / √2}` `J = 0` UV ceiling `3 m_H² / (16 π v²)`. -/
noncomputable def rspWlWlCoupledUV (mH v : ℝ) : ℝ :=
  3 * mH ^ 2 / (16 * Real.pi * v ^ 2)

/-- Tree-level Higgsless elastic `W_L⁺ W_L⁻ → W_L⁺ W_L⁻` high-energy amplitude `(s + t) / v²`. -/
noncomputable def rspWlWlTreeNoHiggs (s t v : ℝ) : ℝ :=
  (s + t) / v ^ 2

/-- Combined `s`- and `t`-channel Higgs exchange amplitude `-(s²/(s - m_H²) + t²/(t - m_H²)) / v²`. -/
noncomputable def rspWlWlTreeHiggsExchange (s t mH v : ℝ) : ℝ :=
  -(s ^ 2 / (s - mH ^ 2) + t ^ 2 / (t - mH ^ 2)) / v ^ 2

/-- Full Higgs-unitarized tree-level elastic `W_L⁺ W_L⁻ → W_L⁺ W_L⁻` amplitude
    `-(m_H² / v²) (s / (s - m_H²) + t / (t - m_H²))`. -/
noncomputable def rspWlWlTreeFull (s t mH v : ℝ) : ℝ :=
  -(mH ^ 2 / v ^ 2) * (s / (s - mH ^ 2) + t / (t - mH ^ 2))

private theorem star_mul_self_eq_normSq (z : ℂ) :
    star z * z = (Complex.normSq z : ℂ) := by
  apply Complex.ext
  · simp only [Complex.mul_re, Complex.star_def, Complex.conj_re, Complex.conj_im,
      Complex.ofReal_re, Complex.normSq_apply]
    ring
  · simp only [Complex.mul_im, Complex.star_def, Complex.conj_re, Complex.conj_im,
      Complex.ofReal_im]
    ring

private theorem optical_theorem_of_unitary {n : ℕ} (T : Matrix (Fin n) (Fin n) ℂ)
    (hU : (rspSMatrix T)ᴴ * rspSMatrix T = 1) (i : Fin n) :
    2 * (T i i).im = ∑ k : Fin n, Complex.normSq (T k i) ∧ 0 ≤ (T i i).im := by
  have hAdj : (rspSMatrix T)ᴴ = (1 : Matrix (Fin n) (Fin n) ℂ) + (-Complex.I) • Tᴴ := by
    unfold rspSMatrix
    rw [Matrix.conjTranspose_add, Matrix.conjTranspose_one, Matrix.conjTranspose_smul,
      Complex.star_def, Complex.conj_I]
  have hNegI : (-Complex.I) * Complex.I = (1 : ℂ) := by
    rw [neg_mul, Complex.I_mul_I, neg_neg]
  have hExp : (rspSMatrix T)ᴴ * rspSMatrix T =
      (1 : Matrix (Fin n) (Fin n) ℂ) + Complex.I • T + (-Complex.I) • Tᴴ + Tᴴ * T := by
    have hTerm4 : ((-Complex.I) • Tᴴ) * (Complex.I • T) = Tᴴ * T := by
      rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul, hNegI, one_smul]
    rw [hAdj]
    unfold rspSMatrix
    rw [add_mul, mul_add, mul_add, Matrix.one_mul, Matrix.one_mul, Matrix.mul_one, hTerm4,
      ← add_assoc]
  have hEq : (1 : Matrix (Fin n) (Fin n) ℂ) + Complex.I • T + (-Complex.I) • Tᴴ + Tᴴ * T = 1 :=
    hExp.symm.trans hU
  have hEntry := congrFun (congrFun hEq i) i
  have hQuad : (Tᴴ * T) i i = ((∑ k : Fin n, Complex.normSq (T k i) : ℝ) : ℂ) := by
    rw [Matrix.mul_apply, Complex.ofReal_sum]
    refine Finset.sum_congr rfl fun k _ => ?_
    rw [Matrix.conjTranspose_apply, star_mul_self_eq_normSq]
  simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul, Matrix.conjTranspose_apply] at hEntry
  rw [hQuad] at hEntry
  have hRe := congrArg Complex.re hEntry
  simp only [Complex.add_re, Complex.mul_re, Complex.neg_re, Complex.neg_im, Complex.I_re,
    Complex.I_im, Complex.star_def, Complex.conj_re, Complex.conj_im, Complex.ofReal_re] at hRe
  have hOpt : 2 * (T i i).im = ∑ k : Fin n, Complex.normSq (T k i) := by linarith
  have hSumNonneg : 0 ≤ ∑ k : Fin n, Complex.normSq (T k i) :=
    Finset.sum_nonneg fun k _ => Complex.normSq_nonneg (T k i)
  exact ⟨hOpt, by linarith⟩

private theorem partial_wave_normSq_identity (a : ℂ) :
    Complex.normSq (1 + (2 : ℂ) * Complex.I * a) =
      1 + 4 * (Complex.normSq a - a.im) := by
  simp only [Complex.normSq_apply, Complex.add_re, Complex.add_im, Complex.mul_re,
    Complex.mul_im, Complex.one_re, Complex.one_im, Complex.I_re, Complex.I_im,
    Complex.re_ofNat, Complex.im_ofNat]
  ring

private theorem argand_circle_identity (a : ℂ) :
    Complex.normSq (a - ((1 / 2 : ℝ) : ℂ) * Complex.I) =
      (Complex.normSq a - a.im) + 1 / 4 := by
  simp only [Complex.normSq_apply, Complex.sub_re, Complex.sub_im, Complex.mul_re,
    Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im, Complex.I_re, Complex.I_im]
  ring

/-- Headline Theorem 1 (Optical Theorem, Argand Partial-Wave Unitarity, and `W_L W_L` Unitarization):
    1. For every finite-dimensional unitary scattering matrix `S = 1 + i T` (`S† S = 1`), proves
       the exact optical theorem `2 Im T_{ii} = ∑_k |T_{ki}|²` and `Im T_{ii} ≥ 0`.
    2. For every complex partial-wave amplitude `a : ℂ`, proves `|1 + 2 i a|² = 1 ↔ Im a = |a|²`,
       exact elastic Argand circle `|a - i/2|² = 1/4`, and inelastic unitarity disk
       `|1 + 2 i a|² ≤ 1 → |a - i/2|² ≤ 1/4 ∧ |Re a| ≤ 1/2 ∧ 0 ≤ Im a ≤ 1`.
    3. Proves exact `O(s/v²)` cancellation in `W_L⁺ W_L⁻ → W_L⁺ W_L⁻` upon adding `s`- and
       `t`-channel Higgs exchange, Higgsless `I = 0` singlet crossing of `1/2` at `s_c = 8 π v²`,
       and Higgs-restored UV ceilings `m_H² / (8 π v²) < 1/2 ↔ m_H² < 4 π v²` (elastic) and
       `3 m_H² / (16 π v²) < 1/2 ↔ m_H² < (8 π / 3) v²` (coupled neutral channel). -/
theorem thm_rsp_optical_theorem_and_partial_wave_unitarity :
    (∀ {n : ℕ} (T : Matrix (Fin n) (Fin n) ℂ),
      (rspSMatrix T)ᴴ * rspSMatrix T = 1 →
      ∀ i : Fin n, 2 * (T i i).im = ∑ k : Fin n, Complex.normSq (T k i) ∧ 0 ≤ (T i i).im) ∧
    (∀ a : ℂ,
      (Complex.normSq (1 + (2 : ℂ) * Complex.I * a) = 1 ↔ a.im = Complex.normSq a) ∧
      (a.im = Complex.normSq a →
        Complex.normSq (a - ((1 / 2 : ℝ) : ℂ) * Complex.I) = 1 / 4 ∧
        |a.re| ≤ 1 / 2 ∧ 0 ≤ a.im ∧ a.im ≤ 1) ∧
      (Complex.normSq (1 + (2 : ℂ) * Complex.I * a) ≤ 1 →
        Complex.normSq (a - ((1 / 2 : ℝ) : ℂ) * Complex.I) ≤ 1 / 4 ∧
        |a.re| ≤ 1 / 2 ∧ 0 ≤ a.im ∧ a.im ≤ 1)) ∧
    ((∀ s t mH v : ℝ, v ≠ 0 → s ≠ mH ^ 2 → t ≠ mH ^ 2 →
        rspWlWlTreeNoHiggs s t v + rspWlWlTreeHiggsExchange s t mH v =
          rspWlWlTreeFull s t mH v) ∧
      (∀ v : ℝ, 0 < v →
        rspWlWlNoHiggsI0 (8 * Real.pi * v ^ 2) v = 1 / 2 ∧
        ∀ s : ℝ, 8 * Real.pi * v ^ 2 < s → 1 / 2 < rspWlWlNoHiggsI0 s v) ∧
      (∀ mH v : ℝ, 0 < v →
        (rspWlWlHiggsUV mH v < 1 / 2 ↔ mH ^ 2 < 4 * Real.pi * v ^ 2) ∧
        (rspWlWlCoupledUV mH v < 1 / 2 ↔ mH ^ 2 < 8 * Real.pi * v ^ 2 / 3))) := by
  refine ⟨?_, ?_, ?_⟩
  · intro n T hU i
    exact optical_theorem_of_unitary T hU i
  · intro a
    have hPW := partial_wave_normSq_identity a
    have hArg := argand_circle_identity a
    have hBounds : Complex.normSq a - a.im ≤ 0 →
        Complex.normSq (a - ((1 / 2 : ℝ) : ℂ) * Complex.I) ≤ 1 / 4 ∧
        |a.re| ≤ 1 / 2 ∧ 0 ≤ a.im ∧ a.im ≤ 1 := by
      intro hLe
      have hSq : a.re ^ 2 + a.im ^ 2 ≤ a.im := by
        have hN : Complex.normSq a = a.re * a.re + a.im * a.im := Complex.normSq_apply a
        nlinarith
      refine ⟨by linarith, ?_, ?_, ?_⟩
      · have hReSq : a.re ^ 2 ≤ 1 / 4 := by nlinarith [sq_nonneg (a.im - 1 / 2)]
        exact abs_le.mpr ⟨by nlinarith, by nlinarith⟩
      · nlinarith [sq_nonneg a.re, sq_nonneg a.im]
      · nlinarith [sq_nonneg a.re, sq_nonneg (a.im - 1 / 2)]
    refine ⟨?_, ?_, ?_⟩
    · constructor <;> intro h <;> linarith
    · intro hEl
      have hSub : Complex.normSq a - a.im ≤ 0 := by linarith
      obtain ⟨_, hRe, hIm0, hIm1⟩ := hBounds hSub
      exact ⟨by linarith, hRe, hIm0, hIm1⟩
    · intro hInel
      exact hBounds (by linarith)
  · refine ⟨?_, ?_, ?_⟩
    · intro s t mH v hv hs ht
      unfold rspWlWlTreeNoHiggs rspWlWlTreeHiggsExchange rspWlWlTreeFull
      have hS : s - mH ^ 2 ≠ 0 := sub_ne_zero.mpr hs
      have hT : t - mH ^ 2 ≠ 0 := sub_ne_zero.mpr ht
      field_simp [hv, hS, hT]
      ring
    · intro v hv
      have hPi : 0 < Real.pi := Real.pi_pos
      have hDen : 0 < 16 * Real.pi * v ^ 2 := by positivity
      constructor
      · unfold rspWlWlNoHiggsI0
        have hPiNe : Real.pi ≠ 0 := ne_of_gt hPi
        have hvNe : v ≠ 0 := ne_of_gt hv
        field_simp [hPiNe, hvNe]
        ring
      · intro s hs
        unfold rspWlWlNoHiggsI0
        rw [lt_div_iff₀ hDen]
        linarith
    · intro mH v hv
      have hPi : 0 < Real.pi := Real.pi_pos
      have hDen1 : 0 < 8 * Real.pi * v ^ 2 := by positivity
      have hDen2 : 0 < 16 * Real.pi * v ^ 2 := by positivity
      constructor
      · unfold rspWlWlHiggsUV
        rw [div_lt_iff₀ hDen1]
        constructor <;> intro h <;> linarith
      · unfold rspWlWlCoupledUV
        rw [div_lt_iff₀ hDen2]
        constructor <;> intro h <;> linarith

/-! ## Section 2: LSZ Amputation, Dyson Perturbative Unitarity, and Field Redefinition Invariance -/

/-- Interacting 2-point propagator `G₂(p) = Z / (p² - m²) + R(p)` with pole residue `Z`
    and analytic remainder `R(p)`. -/
noncomputable def rspProp2 (Z mSq R pSq : ℝ) : ℝ :=
  Z / (pSq - mSq) + R

/-- Connected 4-point Green's function `G₄(p₁..p₄) = (∏ᵢ G₂(pᵢ)) · M₄`. -/
noncomputable def rspGreen4 (g2 : Fin 4 → ℝ) (M4 : ℝ) : ℝ :=
  (∏ i : Fin 4, g2 i) * M4

/-- Order-`k` term of the Dyson time-evolution series `U_k = (1 / k!) (-i H)^k`. -/
noncomputable def rspDysonTerm {d : ℕ} (H : Matrix (Fin d) (Fin d) ℂ) (k : ℕ) :
    Matrix (Fin d) (Fin d) ℂ :=
  (1 / (Nat.factorial k : ℂ)) • ((-Complex.I) • H) ^ k

/-- Tree-level 4-point amplitude shift induced by the nonlinear local field redefinition
    `φ ↦ φ + c φ²`, combining the quartic contact shift and the `s, t, u`-channel cubic-vertex
    exchanges with off-shell external inverse propagators `e₁..e₄ = pᵢ² - m²` and internal
    propagator denominators `E_s, E_t, E_u`. -/
noncomputable def rspFieldRedefShift (c e1 e2 e3 e4 Es Et Eu : ℝ) : ℝ :=
  4 * c ^ 2 * (Es + Et + Eu) -
    4 * c ^ 2 *
      ((e1 + e2 + Es) * (e3 + e4 + Es) / Es +
       (e1 + e3 + Et) * (e2 + e4 + Et) / Et +
       (e1 + e4 + Eu) * (e2 + e3 + Eu) / Eu)

private theorem rsp_factorial_pos (n : ℕ) : 0 < Nat.factorial n := by
  induction n with
  | zero => simp [Nat.factorial]
  | succ k ih =>
    rw [Nat.factorial_succ]
    exact Nat.mul_pos (Nat.succ_pos k) ih

private theorem rsp_factorial_cast_ne_zero (n : ℕ) : (Nat.factorial n : ℂ) ≠ 0 :=
  Nat.cast_ne_zero.mpr (Nat.ne_of_gt (rsp_factorial_pos n))

private theorem matrix_conjTranspose_pow {d : ℕ} (A : Matrix (Fin d) (Fin d) ℂ) (k : ℕ) :
    (A ^ k)ᴴ = (Aᴴ) ^ k := by
  induction k with
  | zero => simp [Matrix.conjTranspose_one]
  | succ n ih =>
    calc (A ^ (n + 1))ᴴ = (A ^ n * A)ᴴ := by rw [pow_succ]
      _ = Aᴴ * (A ^ n)ᴴ := Matrix.conjTranspose_mul (A ^ n) A
      _ = Aᴴ * (Aᴴ) ^ n := by rw [ih]
      _ = (Aᴴ) ^ (n + 1) := by rw [pow_succ']

private theorem matrix_neg_pow {d : ℕ} (A : Matrix (Fin d) (Fin d) ℂ) (k : ℕ) :
    (-A) ^ k = ((-1 : ℂ) ^ k) • A ^ k := by
  induction k with
  | zero => simp
  | succ n ih =>
    rw [pow_succ, pow_succ, ih, Matrix.smul_mul, mul_neg, smul_neg, ← neg_smul, pow_succ]
    congr 1
    ring

private noncomputable def rspAltFact (m k : ℕ) : ℂ :=
  ((-1 : ℂ) ^ k) / ((Nat.factorial k : ℂ) * (Nat.factorial (m - k) : ℂ))

private theorem rsp_altFact_sum_zero (m : ℕ) :
    ∑ k ∈ Finset.range (m + 2), rspAltFact (m + 1) k = 0 := by
  have hMul : ((m + 1 : ℕ) : ℂ) * ∑ k ∈ Finset.range (m + 2), rspAltFact (m + 1) k = 0 := by
    rw [Finset.mul_sum]
    have hSplit :
        ∑ k ∈ Finset.range (m + 2), ((m + 1 : ℕ) : ℂ) * rspAltFact (m + 1) k =
        (∑ k ∈ Finset.range (m + 2), (k : ℂ) * rspAltFact (m + 1) k) +
        (∑ k ∈ Finset.range (m + 2), ((m + 1 - k : ℕ) : ℂ) * rspAltFact (m + 1) k) := by
      rw [← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun k hk => ?_
      have hkLe : k ≤ m + 1 := Nat.lt_succ_iff.mp (Finset.mem_range.mp hk)
      have hNat : k + (m + 1 - k) = m + 1 := Nat.add_sub_of_le hkLe
      have hC : ((m + 1 : ℕ) : ℂ) = (k : ℂ) + ((m + 1 - k : ℕ) : ℂ) := by
        exact_mod_cast hNat.symm
      rw [hC]
      ring
    have hLeft :
        ∑ k ∈ Finset.range (m + 2), (k : ℂ) * rspAltFact (m + 1) k =
        -(∑ k ∈ Finset.range (m + 1), rspAltFact m k) := by
      rw [Finset.sum_range_succ']
      simp only [Nat.cast_zero, zero_mul, add_zero, ← Finset.sum_neg_distrib]
      refine Finset.sum_congr rfl fun k _ => ?_
      unfold rspAltFact
      have hSub : m + 1 - (k + 1) = m - k := Nat.succ_sub_succ_eq_sub m k
      have hFk : (Nat.factorial k : ℂ) ≠ 0 := rsp_factorial_cast_ne_zero k
      have hFmk : (Nat.factorial (m - k) : ℂ) ≠ 0 := rsp_factorial_cast_ne_zero (m - k)
      have hK1 : ((k + 1 : ℕ) : ℂ) ≠ 0 := Nat.cast_ne_zero.mpr (Nat.succ_ne_zero k)
      rw [hSub, Nat.factorial_succ, Nat.cast_mul, pow_succ]
      field_simp [hFk, hFmk, hK1]
    have hRight :
        ∑ k ∈ Finset.range (m + 2), ((m + 1 - k : ℕ) : ℂ) * rspAltFact (m + 1) k =
        ∑ k ∈ Finset.range (m + 1), rspAltFact m k := by
      rw [Finset.sum_range_succ]
      simp only [Nat.sub_self, Nat.cast_zero, zero_mul, add_zero]
      refine Finset.sum_congr rfl fun k hk => ?_
      have hkLe : k ≤ m := Nat.lt_succ_iff.mp (Finset.mem_range.mp hk)
      unfold rspAltFact
      have hSub : m + 1 - k = (m - k) + 1 := Nat.succ_sub hkLe
      have hFk : (Nat.factorial k : ℂ) ≠ 0 := rsp_factorial_cast_ne_zero k
      have hFmk : (Nat.factorial (m - k) : ℂ) ≠ 0 := rsp_factorial_cast_ne_zero (m - k)
      have hM1 : (((m - k) + 1 : ℕ) : ℂ) ≠ 0 := Nat.cast_ne_zero.mpr (Nat.succ_ne_zero (m - k))
      rw [hSub, Nat.factorial_succ, Nat.cast_mul]
      field_simp [hFk, hFmk, hM1]
    rw [hSplit, hLeft, hRight, neg_add_cancel]
  have hNe : ((m + 1 : ℕ) : ℂ) ≠ 0 := Nat.cast_ne_zero.mpr (Nat.succ_ne_zero m)
  exact (mul_eq_zero.mp hMul).resolve_left hNe

private theorem dyson_order_unitarity {d : ℕ} (H : Matrix (Fin d) (Fin d) ℂ)
    (hH : Hᴴ = H) (m : ℕ) (hm : 0 < m) :
    ∑ k ∈ Finset.range (m + 1), (rspDysonTerm H k)ᴴ * rspDysonTerm H (m - k) = 0 := by
  obtain ⟨r, rfl⟩ := Nat.exists_eq_succ_of_ne_zero (Nat.ne_of_gt hm)
  let A : Matrix (Fin d) (Fin d) ℂ := (-Complex.I) • H
  have hAAdj : Aᴴ = -A := by
    change ((-Complex.I) • H)ᴴ = -((-Complex.I) • H)
    rw [Matrix.conjTranspose_smul, hH, star_neg, Complex.star_def, Complex.conj_I, neg_neg,
      ← neg_smul, neg_neg]
  have hTerm : ∀ k ∈ Finset.range (r + 2),
      (rspDysonTerm H k)ᴴ * rspDysonTerm H (r + 1 - k) =
        rspAltFact (r + 1) k • A ^ (r + 1) := by
    intro k hk
    have hkLe : k ≤ r + 1 := Nat.lt_succ_iff.mp (Finset.mem_range.mp hk)
    unfold rspDysonTerm rspAltFact
    change ((1 / (Nat.factorial k : ℂ)) • A ^ k)ᴴ *
        ((1 / (Nat.factorial (r + 1 - k) : ℂ)) • A ^ (r + 1 - k)) = _
    have hStarFact : star (1 / (Nat.factorial k : ℂ)) = 1 / (Nat.factorial k : ℂ) := by
      have hReal : (1 / (Nat.factorial k : ℂ)) = (((1 / (Nat.factorial k : ℝ)) : ℝ) : ℂ) := by
        simp only [Complex.ofReal_div, Complex.ofReal_one, Complex.ofReal_natCast]
      rw [hReal, Complex.star_def, Complex.conj_ofReal]
    rw [Matrix.conjTranspose_smul, hStarFact, matrix_conjTranspose_pow, hAAdj, matrix_neg_pow,
      smul_smul, Matrix.smul_mul, Matrix.mul_smul, smul_smul, ← pow_add,
      Nat.add_sub_cancel' hkLe]
    congr 1
    have hFk : (Nat.factorial k : ℂ) ≠ 0 := rsp_factorial_cast_ne_zero k
    have hFmk : (Nat.factorial (r + 1 - k) : ℂ) ≠ 0 := rsp_factorial_cast_ne_zero (r + 1 - k)
    field_simp [hFk, hFmk]
  rw [Finset.sum_congr rfl hTerm, ← Finset.sum_smul, rsp_altFact_sum_zero r, zero_smul]

/-- Headline Theorem 2 (LSZ Amputation, All-Orders Dyson Unitarity, and Field Redefinition Invariance):
    1. Proves exact pole-residue amputation `(p² - m²) G₂(p) = Z + (p² - m²) R(p)`, exact connected
       4-point amputation `G₄ / ∏ G₂ = M₄`, and exact on-shell residue recovery `Z⁴ M₄ / Z⁴ = M₄`.
    2. Proves all-orders Dyson perturbative unitarity `(U₀)† U₀ = 1` and
       `∑_{k=0}^m (U_k)† U_{m-k} = 0` for every Hermitian matrix `H` and every order `m ≥ 1`.
    3. Proves that the nonlinear local field redefinition `φ ↦ φ + c φ²` leaves tree-level on-shell
       `M₄` strictly invariant (`rspFieldRedefShift c 0 0 0 0 E_s E_t E_u = 0`) while strictly
       shifting off-shell amplitudes (`rspFieldRedefShift c δ δ δ δ E E E < 0` for `c ≠ 0, δ, E > 0`). -/
theorem thm_rsp_lsz_amputation_and_field_redefinition_invariance :
    ((∀ Z mSq R pSq : ℝ, pSq ≠ mSq →
        (pSq - mSq) * rspProp2 Z mSq R pSq = Z + (pSq - mSq) * R) ∧
      (∀ (g2 : Fin 4 → ℝ) (M4 : ℝ), (∀ i : Fin 4, g2 i ≠ 0) →
        rspGreen4 g2 M4 / (∏ i : Fin 4, g2 i) = M4) ∧
      (∀ (Z mSq M4 : ℝ) (R pSq : Fin 4 → ℝ), (∀ i : Fin 4, pSq i ≠ mSq) →
        (∏ i : Fin 4, (pSq i - mSq)) *
          rspGreen4 (fun i => rspProp2 Z mSq (R i) (pSq i)) M4 =
        (∏ i : Fin 4, (Z + (pSq i - mSq) * R i)) * M4) ∧
      (∀ Z M4 : ℝ, Z ≠ 0 → ((∏ _i : Fin 4, Z) * M4) / Z ^ 4 = M4)) ∧
    (∀ {d : ℕ} (H : Matrix (Fin d) (Fin d) ℂ), Hᴴ = H →
      (rspDysonTerm H 0)ᴴ * rspDysonTerm H 0 = 1 ∧
      ∀ m : ℕ, 0 < m →
        ∑ k ∈ Finset.range (m + 1), (rspDysonTerm H k)ᴴ * rspDysonTerm H (m - k) = 0) ∧
    ((∀ c Es Et Eu : ℝ, Es ≠ 0 → Et ≠ 0 → Eu ≠ 0 →
        rspFieldRedefShift c 0 0 0 0 Es Et Eu = 0) ∧
      (∀ c δ E : ℝ, c ≠ 0 → 0 < δ → 0 < E →
        rspFieldRedefShift c δ δ δ δ E E E < 0)) := by
  refine ⟨⟨?_, ?_, ?_, ?_⟩, ?_, ⟨?_, ?_⟩⟩
  · intro Z mSq R pSq hNe
    unfold rspProp2
    have hSub : pSq - mSq ≠ 0 := sub_ne_zero.mpr hNe
    field_simp [hSub]
  · intro g2 M4 hg
    unfold rspGreen4
    have hProd : (∏ i : Fin 4, g2 i) ≠ 0 := by
      rw [Fin.prod_univ_four]
      exact mul_ne_zero (mul_ne_zero (mul_ne_zero (hg 0) (hg 1)) (hg 2)) (hg 3)
    exact mul_div_cancel_left₀ M4 hProd
  · intro Z mSq M4 R pSq hNe
    unfold rspGreen4
    rw [← mul_assoc, ← Finset.prod_mul_distrib]
    congr 1
    refine Finset.prod_congr rfl fun i _ => ?_
    unfold rspProp2
    have hSub : pSq i - mSq ≠ 0 := sub_ne_zero.mpr (hNe i)
    field_simp [hSub]
  · intro Z M4 hZ
    rw [Finset.prod_const, Finset.card_univ, Fintype.card_fin]
    exact mul_div_cancel_left₀ M4 (pow_ne_zero 4 hZ)
  · intro d H hH
    refine ⟨?_, fun m hm => dyson_order_unitarity H hH m hm⟩
    unfold rspDysonTerm
    simp [Nat.factorial, Matrix.conjTranspose_one]
  · intro c Es Et Eu hEs hEt hEu
    unfold rspFieldRedefShift
    field_simp [hEs, hEt, hEu]
    ring
  · intro c δ E hc hδ hE
    unfold rspFieldRedefShift
    have hENe : E ≠ 0 := ne_of_gt hE
    have hId :
        4 * c ^ 2 * (E + E + E) -
          4 * c ^ 2 *
            ((δ + δ + E) * (δ + δ + E) / E +
             (δ + δ + E) * (δ + δ + E) / E +
             (δ + δ + E) * (δ + δ + E) / E) =
        -(48 * c ^ 2 * δ * (E + δ) / E) := by
      field_simp [hENe]
      ring
    rw [hId]
    have hcSq : 0 < c ^ 2 := sq_pos_of_ne_zero hc
    have hPos : 0 < 48 * c ^ 2 * δ * (E + δ) / E := by positivity
    linarith

/-! ## Section 3: Crossing Symmetry and Twice-Subtracted Forward Dispersion EFT Positivity -/

/-- Crossing-symmetric 2 → 2 scalar EFT amplitude `M(s, t, u) = λ + c₂ (s² + t² + u²) + c₃ s t u`. -/
def rspScalarAmp (lam c2 c3 s t u : ℝ) : ℝ :=
  lam + c2 * (s ^ 2 + t ^ 2 + u ^ 2) + c3 * (s * t * u)

/-- Twice-subtracted forward dispersion sum rule for the forward `s²` Taylor coefficient
    `a₂ = 2 c₂ = (2 / π) ∑ w_k ρ_k / (s_k')³`, matching `rspScalarAmp` (`M(s, 0, -s) = λ + 2 c₂ s²`). -/
noncomputable def rspDispersionA2 {n : ℕ} (w rho sPrime : Fin n → ℝ) : ℝ :=
  (2 / Real.pi) * ∑ k : Fin n, w k * rho k / (sPrime k) ^ 3

/-- Forward (`t = 0`) tree-level UV completion amplitude for massive scalar exchange of mass `M`
    and cubic coupling `g`: `M_tree(s, 0) = g² / (M² - s) + g² / (M² + s)`. -/
noncomputable def rspTreeUVForward (g M s : ℝ) : ℝ :=
  g ^ 2 / (M ^ 2 - s) + g ^ 2 / (M ^ 2 + s)

/-- Headline Theorem 3 (`S₃` Crossing Symmetry and Adams-Arkani-Hamed-Dubovsky-Nicolis-Rattazzi
    EFT Positivity Bound):
    1. Proves full `S₃` crossing symmetry (`s ↔ u`, `s ↔ t`, `t ↔ u`) of `rspScalarAmp`, plus exact
       Mandelstam forward (`t = 0`, `u = 4 m² - s`) specialization (`M(s, 0, -s) = λ + 2 c₂ s²`) and
       crossing evenness around `s = 2 m²`.
    2. Proves the twice-subtracted forward dispersion positivity bound `rspDispersionA2 w rho sPrime > 0`
       (`a₂ = 2 c₂`) for every non-negative spectral density with positive support above `s_th > 0`,
       establishes the exact UV spectral ceiling `(2 / (π s_th³)) ∑ w_k ρ_k`, and proves that no
       superluminal or vanishing EFT coefficient `a₂ ≤ 0` (`c₂ ≤ 0`) can match a causal unitary UV
       dispersion integral.
    3. Proves the exact tree-level massive scalar UV completion identity matching
       `a₂ = 2 c₂ = 2 g² / M⁶ > 0` (`c₂ = g² / M⁶ > 0`). -/
theorem thm_rsp_crossing_symmetry_and_eft_positivity_bound :
    (∀ lam c2 c3 s t u m : ℝ,
      rspScalarAmp lam c2 c3 u t s = rspScalarAmp lam c2 c3 s t u ∧
      rspScalarAmp lam c2 c3 t s u = rspScalarAmp lam c2 c3 s t u ∧
      rspScalarAmp lam c2 c3 s u t = rspScalarAmp lam c2 c3 s t u ∧
      rspScalarAmp lam c2 c3 s 0 (4 * m ^ 2 - s) =
        lam + 2 * c2 * (s - 2 * m ^ 2) ^ 2 + 8 * c2 * m ^ 4 ∧
      rspScalarAmp lam c2 c3 (4 * m ^ 2 - s) 0 s =
        rspScalarAmp lam c2 c3 s 0 (4 * m ^ 2 - s)) ∧
    (∀ {n : ℕ} (sTh : ℝ) (w rho sPrime : Fin n → ℝ),
      0 < sTh →
      (∀ k : Fin n, 0 ≤ w k) →
      (∀ k : Fin n, 0 ≤ rho k) →
      (∀ k : Fin n, sTh ≤ sPrime k) →
      (∃ k0 : Fin n, 0 < w k0 * rho k0) →
      0 < rspDispersionA2 w rho sPrime ∧
      rspDispersionA2 w rho sPrime ≤
        (2 / (Real.pi * sTh ^ 3)) * ∑ k : Fin n, w k * rho k ∧
      ∀ a2 : ℝ, a2 ≤ 0 → a2 ≠ rspDispersionA2 w rho sPrime) ∧
    (∀ g M s : ℝ, 0 < M → g ≠ 0 → s ^ 2 < M ^ 4 →
      rspTreeUVForward g M s =
        2 * g ^ 2 / M ^ 2 + (2 * g ^ 2 / M ^ 6) * s ^ 2 +
        (2 * g ^ 2 / M ^ 6) * s ^ 4 / (M ^ 4 - s ^ 2) ∧
      0 < g ^ 2 / M ^ 6) := by
  refine ⟨?_, ?_, ?_⟩
  · intro lam c2 c3 s t u m
    unfold rspScalarAmp
    refine ⟨by ring, by ring, by ring, by ring, by ring⟩
  · intro n sTh w rho sPrime hTh hw hrho hsTh ⟨k0, hk0⟩
    have hPi : 0 < Real.pi := Real.pi_pos
    have hTermNonneg : ∀ k : Fin n, 0 ≤ w k * rho k / (sPrime k) ^ 3 := by
      intro k
      have hsPos : 0 < sPrime k := lt_of_lt_of_le hTh (hsTh k)
      have hNum : 0 ≤ w k * rho k := mul_nonneg (hw k) (hrho k)
      exact div_nonneg hNum (le_of_lt (pow_pos hsPos 3))
    have hs0Pos : 0 < sPrime k0 := lt_of_lt_of_le hTh (hsTh k0)
    have hTerm0Pos : 0 < w k0 * rho k0 / (sPrime k0) ^ 3 :=
      div_pos hk0 (pow_pos hs0Pos 3)
    have hSumPos : 0 < ∑ k : Fin n, w k * rho k / (sPrime k) ^ 3 :=
      lt_of_lt_of_le hTerm0Pos
        (Finset.single_le_sum (fun k _ => hTermNonneg k) (Finset.mem_univ k0))
    have hA2Pos : 0 < rspDispersionA2 w rho sPrime := by
      unfold rspDispersionA2
      exact mul_pos (div_pos (by norm_num) hPi) hSumPos
    have hSumLe :
        ∑ k : Fin n, w k * rho k / (sPrime k) ^ 3 ≤
        ∑ k : Fin n, w k * rho k / sTh ^ 3 := by
      refine Finset.sum_le_sum fun k _ => ?_
      have hNum : 0 ≤ w k * rho k := mul_nonneg (hw k) (hrho k)
      have hPowLe : sTh ^ 3 ≤ (sPrime k) ^ 3 :=
        pow_le_pow_left₀ (le_of_lt hTh) (hsTh k) 3
      exact div_le_div_of_nonneg_left hNum (pow_pos hTh 3) hPowLe
    have hUb :
        rspDispersionA2 w rho sPrime ≤
        (2 / (Real.pi * sTh ^ 3)) * ∑ k : Fin n, w k * rho k := by
      unfold rspDispersionA2
      have hEq :
          (2 / Real.pi) * ∑ k : Fin n, w k * rho k / sTh ^ 3 =
          (2 / (Real.pi * sTh ^ 3)) * ∑ k : Fin n, w k * rho k := by
        have hSumDiv : (∑ k : Fin n, w k * rho k / sTh ^ 3) =
            (∑ k : Fin n, w k * rho k) / sTh ^ 3 := by
          simp_rw [div_eq_mul_inv, ← Finset.sum_mul]
        rw [hSumDiv]
        have hPiNe : Real.pi ≠ 0 := ne_of_gt hPi
        have hThNe : sTh ≠ 0 := ne_of_gt hTh
        field_simp [hPiNe, hThNe]
      calc (2 / Real.pi) * ∑ k : Fin n, w k * rho k / (sPrime k) ^ 3
          ≤ (2 / Real.pi) * ∑ k : Fin n, w k * rho k / sTh ^ 3 :=
            mul_le_mul_of_nonneg_left hSumLe (le_of_lt (div_pos (by norm_num) hPi))
        _ = (2 / (Real.pi * sTh ^ 3)) * ∑ k : Fin n, w k * rho k := hEq
    exact ⟨hA2Pos, hUb, fun a2 ha2 hEq => by linarith⟩
  · intro g M s hM hg hs
    have hMNe : M ≠ 0 := ne_of_gt hM
    have hProd : (M ^ 2 - s) * (M ^ 2 + s) = M ^ 4 - s ^ 2 := by ring
    have hDiffNe : M ^ 4 - s ^ 2 ≠ 0 := ne_of_gt (sub_pos.mpr hs)
    have hMinusNe : M ^ 2 - s ≠ 0 := by
      intro h0
      apply hDiffNe
      rw [← hProd, h0, zero_mul]
    have hPlusNe : M ^ 2 + s ≠ 0 := by
      intro h0
      apply hDiffNe
      rw [← hProd, h0, mul_zero]
    constructor
    · unfold rspTreeUVForward
      field_simp [hMNe, hMinusNe, hPlusNe, hDiffNe]
      ring
    · have hgSq : 0 < g ^ 2 := sq_pos_of_ne_zero hg
      positivity

/-! ## Section 4: Bloch-Nordsieck IR Cancellation and Weinberg Soft Photon / Graviton Theorems -/

/-- 1-loop virtual QED vertex IR-regulated correction
    `δ_virt(λ_IR) = -(α / π) B ln(Q² / λ_IR²) + C_virt`. -/
noncomputable def rspDeltaVirt (alpha B QSq lambdaIR CVirt : ℝ) : ℝ :=
  -(alpha / Real.pi) * B * Real.log (QSq / lambdaIR ^ 2) + CVirt

/-- Real soft-photon bremsstrahlung IR-regulated correction
    `δ_soft(λ_IR, ΔE) = +(α / π) B ln(4 ΔE² / λ_IR²) + C_soft`. -/
noncomputable def rspDeltaSoft (alpha B deltaE lambdaIR CSoft : ℝ) : ℝ :=
  (alpha / Real.pi) * B * Real.log (4 * deltaE ^ 2 / lambdaIR ^ 2) + CSoft

/-- Minkowski mostly-minus metric signature `η_{00} = +1`, `η_{ii} = -1`. -/
def rspMinkSign (μ : Fin 4) : ℝ :=
  if μ = 0 then 1 else -1

/-- 3+1D Minkowski inner product `p · k = p₀ k₀ - p₁ k₁ - p₂ k₂ - p₃ k₃`. -/
def rspMinkDot (p k : Fin 4 → ℝ) : ℝ :=
  ∑ μ : Fin 4, rspMinkSign μ * p μ * k μ

/-- Weinberg soft-photon factorization sum `∑_n η_n Q_n (p_n · ε) / (p_n · k)`. -/
noncomputable def rspSoftPhoton {n : ℕ} (eta Q : Fin n → ℝ) (p : Fin n → Fin 4 → ℝ)
    (k eps : Fin 4 → ℝ) : ℝ :=
  ∑ i : Fin n, eta i * Q i * rspMinkDot (p i) eps / rspMinkDot (p i) k

/-- Weinberg soft-graviton factorization sum `∑_n η_n κ_n (p_n^μ p_n^ν ε_{μν}) / (p_n · k)`. -/
noncomputable def rspSoftGraviton {n : ℕ} (eta kappa : Fin n → ℝ) (p : Fin n → Fin 4 → ℝ)
    (k : Fin 4 → ℝ) (eps : Fin 4 → Fin 4 → ℝ) : ℝ :=
  ∑ i : Fin n,
    eta i * kappa i *
      (∑ μ : Fin 4, ∑ ν : Fin 4, rspMinkSign μ * rspMinkSign ν * p i μ * p i ν * eps μ ν) /
      rspMinkDot (p i) k

private theorem minkSign_0 : rspMinkSign 0 = 1 := by simp [rspMinkSign]
private theorem minkSign_1 : rspMinkSign 1 = -1 := by simp [rspMinkSign]
private theorem minkSign_2 : rspMinkSign 2 = -1 := by simp [rspMinkSign]
private theorem minkSign_3 : rspMinkSign 3 = -1 := by simp [rspMinkSign]

private theorem minkDot_add_smul (p eps k : Fin 4 → ℝ) (α : ℝ) :
    rspMinkDot p (fun μ => eps μ + α * k μ) = rspMinkDot p eps + α * rspMinkDot p k := by
  unfold rspMinkDot
  simp only [Fin.sum_univ_four, minkSign_0, minkSign_1, minkSign_2, minkSign_3]
  ring

private theorem graviton_gauge_contraction (p k xi : Fin 4 → ℝ) :
    (∑ μ : Fin 4, ∑ ν : Fin 4,
      rspMinkSign μ * rspMinkSign ν * p μ * p ν * (k μ * xi ν + xi μ * k ν)) =
    2 * rspMinkDot p k * rspMinkDot p xi := by
  unfold rspMinkDot
  simp only [Fin.sum_univ_four, minkSign_0, minkSign_1, minkSign_2, minkSign_3]
  ring

private theorem minkDot_linear_sum {n : ℕ} (c : Fin n → ℝ) (p : Fin n → Fin 4 → ℝ)
    (xi : Fin 4 → ℝ) :
    (∑ i : Fin n, c i * rspMinkDot (p i) xi) =
    rspMinkDot (fun ν => ∑ i : Fin n, c i * p i ν) xi := by
  unfold rspMinkDot
  simp_rw [Finset.mul_sum, Finset.sum_mul]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun ν _ => ?_
  refine Finset.sum_congr rfl fun i _ => ?_
  ring

private theorem minkDot_basis (V : Fin 4 → ℝ) (ν : Fin 4) :
    rspMinkDot V (fun μ => if μ = ν then 1 else 0) = rspMinkSign ν * V ν := by
  unfold rspMinkDot
  fin_cases ν <;>
    simp [minkSign_0, minkSign_1, minkSign_2, minkSign_3]

private theorem minkSign_ne_zero (ν : Fin 4) : rspMinkSign ν ≠ 0 := by
  fin_cases ν <;> simp [minkSign_0, minkSign_1, minkSign_2, minkSign_3]

/-- Headline Theorem 4 (Bloch-Nordsieck IR Cancellation and Weinberg Soft Photon / Graviton Theorems):
    1. Proves exact cancellation of `ln(λ_IR)` between 1-loop virtual QED vertex and real
       soft-photon bremsstrahlung (`δ_virt + δ_soft = (α/π) B ln(4 ΔE² / Q²) + C_virt + C_soft`),
       strict cutoff independence for all `λ₁, λ₂ > 0`, and strict cutoff dependence of the
       uncancelled virtual term alone whenever `α, B > 0` and `λ₁ < λ₂`.
    2. Proves Weinberg's soft-photon gauge shift `ε ↦ ε + α k` shifts the soft factor by
       `α ∑_n η_n Q_n`, so gauge invariance holds if and only if electric charge is conserved
       (`∑_n η_n Q_n = 0`).
    3. Proves Weinberg's soft-graviton gauge shift `ε_{μν} = k_μ ξ_ν + ξ_μ k_ν` evaluates to
       `2 (∑_n η_n κ_n p_n) · ξ`, vanishes for all `ξ` if and only if `∑_n η_n κ_n p_n^ν = 0`,
       holds identically under universal coupling `κ_n = κ₀` plus 4-momentum conservation, and
       strictly fails under non-universal coupling `κ₀ + Δκ` (`Δκ ≠ 0`) on any active leg. -/
theorem thm_rsp_bloch_nordsieck_ir_cancellation_and_weinberg_soft_theorem :
    ((∀ alpha B QSq deltaE lam CVirt CSoft : ℝ, 0 < QSq → 0 < deltaE → 0 < lam →
        rspDeltaVirt alpha B QSq lam CVirt + rspDeltaSoft alpha B deltaE lam CSoft =
          (alpha / Real.pi) * B * Real.log (4 * deltaE ^ 2 / QSq) + (CVirt + CSoft)) ∧
      (∀ alpha B QSq deltaE lam1 lam2 CVirt CSoft : ℝ,
        0 < QSq → 0 < deltaE → 0 < lam1 → 0 < lam2 →
        rspDeltaVirt alpha B QSq lam1 CVirt + rspDeltaSoft alpha B deltaE lam1 CSoft =
          rspDeltaVirt alpha B QSq lam2 CVirt + rspDeltaSoft alpha B deltaE lam2 CSoft) ∧
      (∀ alpha B QSq lam1 lam2 CVirt : ℝ,
        0 < alpha → 0 < B → 0 < QSq → 0 < lam1 → lam1 < lam2 →
        rspDeltaVirt alpha B QSq lam1 CVirt < rspDeltaVirt alpha B QSq lam2 CVirt)) ∧
    (∀ {n : ℕ} (eta Q : Fin n → ℝ) (p : Fin n → Fin 4 → ℝ) (k : Fin 4 → ℝ),
      (∀ i : Fin n, rspMinkDot (p i) k ≠ 0) →
      rspSoftPhoton eta Q p k k = ∑ i : Fin n, eta i * Q i ∧
      (∀ (eps : Fin 4 → ℝ) (α : ℝ),
        rspSoftPhoton eta Q p k (fun μ => eps μ + α * k μ) =
          rspSoftPhoton eta Q p k eps + α * ∑ i : Fin n, eta i * Q i) ∧
      (rspSoftPhoton eta Q p k k = 0 ↔ ∑ i : Fin n, eta i * Q i = 0)) ∧
    (∀ {n : ℕ} (eta kappa : Fin n → ℝ) (p : Fin n → Fin 4 → ℝ) (k : Fin 4 → ℝ),
      (∀ i : Fin n, rspMinkDot (p i) k ≠ 0) →
      (∀ xi : Fin 4 → ℝ,
        rspSoftGraviton eta kappa p k (fun μ ν => k μ * xi ν + xi μ * k ν) =
          2 * rspMinkDot (fun ν => ∑ i : Fin n, eta i * kappa i * p i ν) xi) ∧
      ((∀ xi : Fin 4 → ℝ,
          rspSoftGraviton eta kappa p k (fun μ ν => k μ * xi ν + xi μ * k ν) = 0) ↔
        (∀ ν : Fin 4, ∑ i : Fin n, eta i * kappa i * p i ν = 0)) ∧
      (∀ κ0 : ℝ, (∀ i : Fin n, kappa i = κ0) →
        (∀ ν : Fin 4, ∑ i : Fin n, eta i * p i ν = 0) →
        ∀ xi : Fin 4 → ℝ,
          rspSoftGraviton eta kappa p k (fun μ ν => k μ * xi ν + xi μ * k ν) = 0) ∧
      (∀ (κ0 Δκ : ℝ) (i0 : Fin n),
        kappa i0 = κ0 + Δκ →
        (∀ i : Fin n, i ≠ i0 → kappa i = κ0) →
        (∀ ν : Fin 4, ∑ i : Fin n, eta i * p i ν = 0) →
        Δκ ≠ 0 → eta i0 ≠ 0 → (∃ ν : Fin 4, p i0 ν ≠ 0) →
        ∃ xi : Fin 4 → ℝ,
          rspSoftGraviton eta kappa p k (fun μ ν => k μ * xi ν + xi μ * k ν) ≠ 0)) := by
  have hCancel : ∀ alpha B QSq deltaE lam CVirt CSoft : ℝ,
      0 < QSq → 0 < deltaE → 0 < lam →
      rspDeltaVirt alpha B QSq lam CVirt + rspDeltaSoft alpha B deltaE lam CSoft =
        (alpha / Real.pi) * B * Real.log (4 * deltaE ^ 2 / QSq) + (CVirt + CSoft) := by
    intro alpha B QSq deltaE lam CVirt CSoft hQ hDE hLam
    unfold rspDeltaVirt rspDeltaSoft
    have hQNe : QSq ≠ 0 := ne_of_gt hQ
    have hLamSqNe : lam ^ 2 ≠ 0 := ne_of_gt (pow_pos hLam 2)
    have hDENe : 4 * deltaE ^ 2 ≠ 0 := ne_of_gt (by positivity)
    rw [Real.log_div hQNe hLamSqNe, Real.log_div hDENe hLamSqNe, Real.log_div hDENe hQNe]
    ring
  refine ⟨⟨hCancel, ?_, ?_⟩, ?_, ?_⟩
  · intro alpha B QSq deltaE lam1 lam2 CVirt CSoft hQ hDE hL1 hL2
    rw [hCancel alpha B QSq deltaE lam1 CVirt CSoft hQ hDE hL1,
      hCancel alpha B QSq deltaE lam2 CVirt CSoft hQ hDE hL2]
  · intro alpha B QSq lam1 lam2 CVirt hA hB hQ hL1 hL12
    unfold rspDeltaVirt
    have hL2 : 0 < lam2 := lt_trans hL1 hL12
    have hSqLt : lam1 ^ 2 < lam2 ^ 2 := by nlinarith
    have hDivLt : QSq / lam2 ^ 2 < QSq / lam1 ^ 2 :=
      div_lt_div_of_pos_left hQ (pow_pos hL1 2) hSqLt
    have hLogLt : Real.log (QSq / lam2 ^ 2) < Real.log (QSq / lam1 ^ 2) :=
      Real.log_lt_log (div_pos hQ (pow_pos hL2 2)) hDivLt
    have hPi : 0 < Real.pi := Real.pi_pos
    have hCoef : 0 < (alpha / Real.pi) * B := mul_pos (div_pos hA hPi) hB
    nlinarith
  · intro n eta Q p k hPK
    have hGaugeK : rspSoftPhoton eta Q p k k = ∑ i : Fin n, eta i * Q i := by
      unfold rspSoftPhoton
      refine Finset.sum_congr rfl fun i _ => ?_
      exact mul_div_cancel_right₀ (eta i * Q i) (hPK i)
    refine ⟨hGaugeK, ?_, ?_⟩
    · intro eps α
      unfold rspSoftPhoton
      have hTerm : ∀ i : Fin n,
          eta i * Q i * rspMinkDot (p i) (fun μ => eps μ + α * k μ) / rspMinkDot (p i) k =
          eta i * Q i * rspMinkDot (p i) eps / rspMinkDot (p i) k + α * (eta i * Q i) := by
        intro i
        rw [minkDot_add_smul]
        have hNe := hPK i
        field_simp [hNe]
      rw [Finset.sum_congr rfl fun i _ => hTerm i, Finset.sum_add_distrib, ← Finset.mul_sum]
    · rw [hGaugeK]
  · intro n eta kappa p k hPK
    have hGravGauge : ∀ xi : Fin 4 → ℝ,
        rspSoftGraviton eta kappa p k (fun μ ν => k μ * xi ν + xi μ * k ν) =
          2 * rspMinkDot (fun ν => ∑ i : Fin n, eta i * kappa i * p i ν) xi := by
      intro xi
      unfold rspSoftGraviton
      have hTerm : ∀ i : Fin n,
          eta i * kappa i *
            (∑ μ : Fin 4, ∑ ν : Fin 4,
              rspMinkSign μ * rspMinkSign ν * p i μ * p i ν * (k μ * xi ν + xi μ * k ν)) /
            rspMinkDot (p i) k =
          2 * ((eta i * kappa i) * rspMinkDot (p i) xi) := by
        intro i
        rw [graviton_gauge_contraction]
        have hNe := hPK i
        field_simp [hNe]
      rw [Finset.sum_congr rfl fun i _ => hTerm i, ← Finset.mul_sum,
        minkDot_linear_sum (fun i => eta i * kappa i) p xi]
    refine ⟨hGravGauge, ?_, ?_, ?_⟩
    · constructor
      · intro hAll ν
        have hTest := hAll (fun μ => if μ = ν then 1 else 0)
        rw [hGravGauge, minkDot_basis] at hTest
        have hSign := minkSign_ne_zero ν
        have hProd : (2 * rspMinkSign ν) * (∑ i : Fin n, eta i * kappa i * p i ν) = 0 := by
          linarith
        exact (mul_eq_zero.mp hProd).resolve_left (mul_ne_zero (by norm_num) hSign)
      · intro hZero xi
        rw [hGravGauge]
        have hFun : (fun ν : Fin 4 => ∑ i : Fin n, eta i * kappa i * p i ν) = fun _ => 0 :=
          funext hZero
        rw [hFun]
        unfold rspMinkDot
        simp
    · intro κ0 hUniv hMom xi
      rw [hGravGauge]
      have hSumZero : ∀ ν : Fin 4, ∑ i : Fin n, eta i * kappa i * p i ν = 0 := by
        intro ν
        have hRw : ∀ i : Fin n, eta i * kappa i * p i ν = κ0 * (eta i * p i ν) := by
          intro i
          rw [hUniv i]
          ring
        rw [Finset.sum_congr rfl fun i _ => hRw i, ← Finset.mul_sum, hMom ν, mul_zero]
      have hFun : (fun ν : Fin 4 => ∑ i : Fin n, eta i * kappa i * p i ν) = fun _ => 0 :=
        funext hSumZero
      rw [hFun]
      unfold rspMinkDot
      simp
    · intro κ0 Δκ i0 hK0 hKRest hMom hΔ hEta0 ⟨ν, hPν⟩
      refine ⟨fun μ => if μ = ν then 1 else 0, ?_⟩
      rw [hGravGauge, minkDot_basis]
      have hSplit :
          (∑ i : Fin n, eta i * kappa i * p i ν) =
          κ0 * (∑ i : Fin n, eta i * p i ν) + Δκ * eta i0 * p i0 ν := by
        have hTerm : ∀ i : Fin n,
            eta i * kappa i * p i ν =
            κ0 * (eta i * p i ν) + if i = i0 then Δκ * eta i0 * p i0 ν else 0 := by
          intro i
          by_cases hi : i = i0
          · subst hi
            rw [hK0]
            simp only [↓reduceIte]
            ring
          · rw [hKRest i hi]
            simp only [hi, ↓reduceIte, add_zero]
            ring
        rw [Finset.sum_congr rfl fun i _ => hTerm i, Finset.sum_add_distrib, ← Finset.mul_sum,
          Finset.sum_ite_eq' Finset.univ i0]
        simp only [Finset.mem_univ, ↓reduceIte]
      rw [hSplit, hMom ν, mul_zero, zero_add]
      exact mul_ne_zero (by norm_num)
        (mul_ne_zero (minkSign_ne_zero ν)
          (mul_ne_zero (mul_ne_zero hΔ hEta0) hPν))

end RelativisticScatteringAndPositivity
end Vibe
