module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Calculus.MeanValue
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Matrix.Basic
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.BreakthroughAlgebra
public import Vibe.Frontier10DynSMGAndQCD
public import Vibe.Frontier10ModularFlavorHiggs

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Phase 11 Track 11E (`WP-2`, `WP-5`, `WP-6`, `F-4`): Dynamical Baryogenesis, Modular `A₄` Neutrinos, `D₄` QCD Finite-Volume Scaling & Chiral Gauge-SMG

Lean `4.35.0` + Mathlib `v4.35.0` formalization extending `Vibe.BreakthroughAlgebra`,
`Vibe.Frontier10ModularFlavorHiggs`, and `Vibe.Frontier10DynSMGAndQCD` with six machine-checked
headline theorems underpinning the Phase 11 Track 11E pure-Rust deterministic multi-core engine
(`code/compute/frontiers/baryo-neutrino-smg-p11-rust/`) and standalone fail-closed TypeScript
verifier (`test/verify/frontier11-baryogenesis-neutrino-smg.ts`).

## Honest Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below; zero unproved placeholders, zero custom
  postulates, zero kernel-bypass tactics, zero classical-open pollution):**
  1. `Vibe.Frontier11.thm_f11_bn_sakharov_boltzmann_quench_positivity`:
     Exact 1-step recurrence and `k`-step closed-form solution
     `Y_k = (eps_CP * d_neq / w) * (1 - (1 - w)^k)` for the linear Boltzmann washout-source equation
     `Y_{t+1} = (1 - w) Y_t + eps_CP * d_neq` (`0 < w < 1`, `Y_0 = 0`): proves exact Sakharov triple
     necessity (vanishing under `eps_CP = 0`, `d_neq = 0`, or baryon-violation switch `b_viol = 0`),
     strict positivity `Y_t > 0` for all `t ≥ 1`, explicit washout ceiling `Y_t < eps_CP * d_neq / w`,
     strict monotone approach `Y_t < Y_{t+1}`, and exact fixed-point equilibrium.
  2. `Vibe.Frontier11.thm_f11_bn_local_domain_asymmetry_with_global_q0`:
     Proves unconditionally that on a partitioned bipartite domain `D_+ ⊔ D_-`, arbitrary-dimension
     global-`Q`-conserving unitary evolution preserves `Q(D_+) + Q(D_-) = 0` at every step `t`, AND
     constructs explicit global-`Q`-conserving unitary domain-wall rotations and wall-swap operators
     on `Fin 4` demonstrating strict compatibility between global neutrality `Q(D_+) + Q(D_-) = 0`
     and arbitrary nonzero local domain asymmetry `Q(D_+) = +Δ > 0`, `Q(D_-) = -Δ < 0`.
  3. `Vibe.Frontier11.thm_f11_bn_modular_a4_seesaw_neutrino_ordering`:
     Proves exact arbitrary-dimension Type-I seesaw complex symmetry
     `(M_ν)ᵀ = M_ν` for `M_ν = -M_Dᵀ M_R⁻¹ M_D` (including `M_Rᵀ = M_R → (M_R⁻¹)ᵀ = M_R⁻¹`), exact
     inverse-scale law `M_ν(c M_R) = c⁻¹ M_ν(M_R)`, exact Eisenstein `τ = ω` modular `A₄` bridge,
     exact Normal Ordering vs Inverted Ordering mass-squared splitting identities and mass-sum lower
     bounds (`∑ m_i(NO) ≥ √Δm²_sol + √Δm²_atm`), strict separation `∑ m_ν(NO) < ∑ m_ν(IO)` for all
     `m_0 ≥ 0` when `2 Δm²_sol < Δm²_atm`, and exact NuFIT/PDG 2026 + DESI DR2 rational brackets
     (`0.058 < ∑ m_ν(NO, 0) < 0.060 < 0.072 < 0.098 < ∑ m_ν(IO, m_0)`).
  4. `Vibe.Frontier11.thm_f11_bn_neutrinoless_double_beta_mbb_bounds`:
     Proves exact complex triangle-inequality upper and lower bounds on the effective Majorana mass
     `|m_{ββ}| = |c₁₂² c₁₃² m₁ + s₁₂² c₁₃² m₂ e^{iα} + s₁₃² m₃ e^{iβ}|`, exact phase attainment at
     `(α, β) = (0, 0)`, strictly positive degenerate inverted-ordering floor
     `|m_{ββ}^{IO}| ≥ c₁₃² (c₁₂² - s₁₂²) m_min > 0` for `c₁₂² > s₁₂²`, universal non-degenerate
     NuFIT/PDG 2026 IO floor `|m_{ββ}^{IO}| > 0.017 eV` for EVERY `m₃ ≥ 0` (`> 0.018 eV` at `m₃ = 0`),
     contrasted with exact Normal Ordering Majorana cancellation `|m_{ββ}| = 0` at `(α, β) = (π, 0)`.
  5. `Vibe.Frontier11.thm_f11_bn_d4_qcd_finite_volume_and_smg_gap`:
     Proves strict volume-decay monotonicity `L₁ < L₂ → B(L₂) < B(L₁)`, exponential ratio
     suppression `B(L₂) / B(L₁) < exp(-m_π (L₂ - L₁))`, and asymptotic vanishing `B(L) → 0` for the
     Lüscher finite-volume pion mass shift envelope `B(L) = C exp(-m_π L) / (m_π L)^{3/2}`, paired
     with exact `Spin(7)` Cayley-4-form mirror-fermion gap stability
     `Δ_mirror(g) = Δ₀ - c_g g² > 0 ↔ g² < Δ₀ / c_g` anchored to the machine-checked `Δ₀ = 14`
     zero-condensate spectrum of `Vibe.BreakthroughAlgebra`.
  6. `Vibe.Frontier11.thm_f11_bn_tier_c_flavor_higgs_and_smg_boundary`:
     Formal honest Tier-C boundary separating dynamical Boltzmann baryogenesis and modular `A₄`
     neutrino phenomenology from deriving the absolute Yukawa scale `v_EW` (`3 × 3` scale invariance),
     Higgs electroweak naturalness (`HasDerivAt` Barbieri-Giudice bound `Δ_BG ≥ 1 / (2 ξ)`),
     `L ≥ 48` physical-pion continuum QCD (proving `L ≤ 10` still obeys `m_π L_phys < 9 / 10 < 4`),
     global `ΔB ≠ 0` sphaleron conversion from bare `U`, and a sign-problem-free continuum 4D chiral
     gauge-SMG proof.

- **Tier B (Deterministic Multi-Core Rust Engine & Independent TS Verification):**
  - Live GL-IRK4 nonequilibrium Boltzmann leptogenesis (`z ∈ [0.1, 100]`), all 3 Sakharov negative
    controls, global-`Q = 0` 2-domain unitary separation witness, modular `Γ₃ = A₄` (`τ = ω` and
    near-`ω` scan) Type-I seesaw NO/IO fits + `m_{ββ}` LEGEND-1000 / nEXO bands, `D₄` finite-volume
    pion/Cornell scaling (`L = 4, 6, 8` smoke; `4, 6, 8, 10` full), and deterministic quenched
    `SU(2)_L` `Spin(7)` mirror-gap `β`-scan live in `code/compute/frontiers/baryo-neutrino-smg-p11-rust/`
    and are independently audited in `test/verify/frontier11-baryogenesis-neutrino-smg.ts`.

- **Tier C (Explicitly Open Frontiers: Zero Overclaims):**
  - Deriving `v_EW`, Higgs naturalness, `L ≥ 48` physical-pion `N_f = 2 + 1 + 1` continuum QCD,
    bare-`U` global `ΔB ≠ 0` sphaleron conversion, and sign-problem-free continuum 4D chiral
    gauge-SMG directly from bare `U` remain open research frontiers.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Frontier11

open Matrix

/-! ## Section 0: Elementary Power, Complex Phase, Modulus & Matrix Helpers -/

private theorem f11_pow_lt_one {r : ℝ} (hr0 : 0 < r) (hr1 : r < 1) :
    ∀ k : ℕ, 0 < k → r ^ k < 1 := by
  intro k hk
  induction k with
  | zero => exact absurd hk (Nat.lt_irrefl 0)
  | succ m ih =>
    cases m with
    | zero => simpa using hr1
    | succ s =>
      have hSub : r ^ (s + 1) < 1 := ih (Nat.succ_pos s)
      rw [pow_succ]
      nlinarith

private theorem f11_transpose_neg {n : ℕ} (A : Matrix (Fin n) (Fin n) ℂ) :
    (-A)ᵀ = -(Aᵀ) := by
  ext i j
  simp [Matrix.transpose_apply, Matrix.neg_apply]

/-- Unit-modulus complex phase `e^{i θ} = Complex.exp (θ * I)`. -/
noncomputable def f11PhaseC (θ : ℝ) : ℂ :=
  Complex.exp ((θ : ℂ) * Complex.I)

/-- Euclidean modulus `|z| = √(normSq z)` on `ℂ`. -/
noncomputable def f11CAbs (z : ℂ) : ℝ :=
  Real.sqrt (Complex.normSq z)

private theorem f11PhaseC_eq (θ : ℝ) :
    f11PhaseC θ = (Real.cos θ : ℂ) + (Real.sin θ : ℂ) * Complex.I := by
  unfold f11PhaseC
  rw [Complex.exp_mul_I, ← Complex.ofReal_cos, ← Complex.ofReal_sin]

private theorem f11PhaseC_re (θ : ℝ) : (f11PhaseC θ).re = Real.cos θ := by
  rw [f11PhaseC_eq]
  simp only [Complex.add_re, Complex.mul_re, Complex.ofReal_re, Complex.ofReal_im,
    Complex.I_re, Complex.I_im]
  ring

private theorem f11PhaseC_im (θ : ℝ) : (f11PhaseC θ).im = Real.sin θ := by
  rw [f11PhaseC_eq]
  simp only [Complex.add_im, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im,
    Complex.I_re, Complex.I_im]
  ring

private theorem f11PhaseC_zero : f11PhaseC 0 = 1 := by
  unfold f11PhaseC
  simp

private theorem f11PhaseC_pi : f11PhaseC Real.pi = -1 := by
  unfold f11PhaseC
  exact Complex.exp_pi_mul_I

private theorem f11CAbs_nonneg (z : ℂ) : 0 ≤ f11CAbs z :=
  Real.sqrt_nonneg (Complex.normSq z)

private theorem f11CAbs_sq (z : ℂ) : f11CAbs z ^ 2 = Complex.normSq z :=
  Real.sq_sqrt (Complex.normSq_nonneg z)

private theorem f11CAbs_zero : f11CAbs 0 = 0 := by
  unfold f11CAbs
  simp [Complex.normSq_apply]

private theorem f11CAbs_ofReal {r : ℝ} (hr : 0 ≤ r) : f11CAbs (r : ℂ) = r := by
  unfold f11CAbs
  have hSq : Complex.normSq (r : ℂ) = r ^ 2 := by
    rw [Complex.normSq_apply]
    simp only [Complex.ofReal_re, Complex.ofReal_im]
    ring
  rw [hSq, Real.sqrt_sq hr]

private theorem f11CAbs_scale_phase {r : ℝ} (hr : 0 ≤ r) (φ : ℝ) :
    f11CAbs ((r : ℂ) * f11PhaseC φ) = r := by
  unfold f11CAbs
  have hSq : Complex.normSq ((r : ℂ) * f11PhaseC φ) = r ^ 2 := by
    rw [Complex.normSq_apply]
    simp only [Complex.mul_re, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im,
      f11PhaseC_re, f11PhaseC_im]
    have hCS := Real.cos_sq_add_sin_sq φ
    linear_combination r ^ 2 * hCS
  rw [hSq, Real.sqrt_sq hr]

private theorem f11CAbs_add_le (z w : ℂ) :
    f11CAbs (z + w) ≤ f11CAbs z + f11CAbs w := by
  have hExp : Complex.normSq (z + w) =
      Complex.normSq z + Complex.normSq w + 2 * (z.re * w.re + z.im * w.im) := by
    simp only [Complex.normSq_apply, Complex.add_re, Complex.add_im]
    ring
  have hCS : (z.re * w.re + z.im * w.im) ^ 2 ≤ Complex.normSq z * Complex.normSq w := by
    simp only [Complex.normSq_apply]
    nlinarith [sq_nonneg (z.re * w.im - z.im * w.re)]
  have hProdSq : (f11CAbs z * f11CAbs w) ^ 2 = Complex.normSq z * Complex.normSq w := by
    rw [mul_pow, f11CAbs_sq, f11CAbs_sq]
  have hDotLe : z.re * w.re + z.im * w.im ≤ f11CAbs z * f11CAbs w := by
    have hProdNonneg : 0 ≤ f11CAbs z * f11CAbs w :=
      mul_nonneg (f11CAbs_nonneg z) (f11CAbs_nonneg w)
    by_contra hNot
    have hGt : f11CAbs z * f11CAbs w < z.re * w.re + z.im * w.im := not_le.mp hNot
    nlinarith
  have hSqLe : f11CAbs (z + w) ^ 2 ≤ (f11CAbs z + f11CAbs w) ^ 2 := by
    rw [f11CAbs_sq, hExp]
    have hz := f11CAbs_sq z
    have hw := f11CAbs_sq w
    nlinarith
  have hSumNonneg : 0 ≤ f11CAbs z + f11CAbs w :=
    add_nonneg (f11CAbs_nonneg z) (f11CAbs_nonneg w)
  have hResNonneg : 0 ≤ f11CAbs (z + w) := f11CAbs_nonneg (z + w)
  by_contra hNot
  have hGt : f11CAbs z + f11CAbs w < f11CAbs (z + w) := not_le.mp hNot
  nlinarith

private theorem f11CAbs_sub_le_add (z w : ℂ) :
    f11CAbs z - f11CAbs w ≤ f11CAbs (z + w) := by
  have hExp : Complex.normSq (z + w) =
      Complex.normSq z + Complex.normSq w + 2 * (z.re * w.re + z.im * w.im) := by
    simp only [Complex.normSq_apply, Complex.add_re, Complex.add_im]
    ring
  have hCS : (z.re * w.re + z.im * w.im) ^ 2 ≤ Complex.normSq z * Complex.normSq w := by
    simp only [Complex.normSq_apply]
    nlinarith [sq_nonneg (z.re * w.im - z.im * w.re)]
  have hProdSq : (f11CAbs z * f11CAbs w) ^ 2 = Complex.normSq z * Complex.normSq w := by
    rw [mul_pow, f11CAbs_sq, f11CAbs_sq]
  have hDotGe : -(f11CAbs z * f11CAbs w) ≤ z.re * w.re + z.im * w.im := by
    have hProdNonneg : 0 ≤ f11CAbs z * f11CAbs w :=
      mul_nonneg (f11CAbs_nonneg z) (f11CAbs_nonneg w)
    by_contra hNot
    have hLt : z.re * w.re + z.im * w.im < -(f11CAbs z * f11CAbs w) := not_le.mp hNot
    nlinarith
  have hSqGe : (f11CAbs z - f11CAbs w) ^ 2 ≤ f11CAbs (z + w) ^ 2 := by
    rw [f11CAbs_sq, hExp]
    have hz := f11CAbs_sq z
    have hw := f11CAbs_sq w
    nlinarith
  have hResNonneg : 0 ≤ f11CAbs (z + w) := f11CAbs_nonneg (z + w)
  by_contra hNot
  have hGt : f11CAbs (z + w) < f11CAbs z - f11CAbs w := not_le.mp hNot
  nlinarith

private theorem f11_lt_sqrt_of_sq_lt {a b : ℝ} (hb : 0 ≤ b) (h : a ^ 2 < b) :
    a < Real.sqrt b := by
  by_contra hNot
  have hLe : Real.sqrt b ≤ a := not_lt.mp hNot
  have h0 : 0 ≤ Real.sqrt b := Real.sqrt_nonneg b
  have hSq : (Real.sqrt b) ^ 2 = b := Real.sq_sqrt hb
  nlinarith

private theorem f11_sqrt_lt_of_lt_sq {a b : ℝ} (ha : 0 ≤ a) (hb : 0 ≤ b) (h : a < b ^ 2) :
    Real.sqrt a < b := by
  by_contra hNot
  have hLe : b ≤ Real.sqrt a := not_lt.mp hNot
  have hSq : (Real.sqrt a) ^ 2 = a := Real.sq_sqrt ha
  nlinarith


/-! ## Section 1 (Headline 1): Linear Boltzmann Washout-Source Equation & Sakharov Triple Necessity -/

/-- Exact discrete linear Boltzmann washout-source sequence solving
    `Y_0 = 0`, `Y_{t+1} = (1 - w) Y_t + eps_CP * d_neq`. -/
def f11BoltzmannSeq (w epsCP dNeq : ℝ) : ℕ → ℝ
  | 0 => 0
  | t + 1 => (1 - w) * f11BoltzmannSeq w epsCP dNeq t + epsCP * dNeq

/-- Three-factor Sakharov Boltzmann sequence with explicit baryon-violation switch `bViol`:
    `Y_{t+1} = (1 - w) Y_t + (bViol * eps_CP) * d_neq`. -/
def f11BoltzmannSeq3 (w bViol epsCP dNeq : ℝ) (t : ℕ) : ℝ :=
  f11BoltzmannSeq w (bViol * epsCP) dNeq t

private theorem f11_boltzmann_closed_form (w epsCP dNeq : ℝ) (hw : w ≠ 0) :
    ∀ k : ℕ, f11BoltzmannSeq w epsCP dNeq k = (epsCP * dNeq / w) * (1 - (1 - w) ^ k) := by
  intro k
  induction k with
  | zero =>
    simp only [f11BoltzmannSeq, pow_zero, sub_self, mul_zero]
  | succ m ih =>
    simp only [f11BoltzmannSeq]
    rw [ih, pow_succ]
    field_simp [hw]
    ring

/-- Headline 1 (`WP-5`: Exact 1-Step & `k`-Step Linear Boltzmann Quench Positivity and Sakharov Triple Necessity):
    For the linear Boltzmann washout-source recurrence `Y_{t+1} = (1 - w) Y_t + eps_CP * d_neq` (`Y_0 = 0`):
    1. **Exact 1-Step Recurrence & `k`-Step Closed Form:** For all `w ≠ 0` and every `k : ℕ`,
       `Y_k = (eps_CP * d_neq / w) * (1 - (1 - w)^k)`, with exact washout fixed point
       `(1 - w) * (eps_CP * d_neq / w) + eps_CP * d_neq = eps_CP * d_neq / w`.
    2. **Exact Sakharov Triple Necessity:** If `eps_CP = 0` OR `d_neq = 0`, then `Y_t = 0` for
       every `t : ℕ`; and in the 3-factor baryon-violation form `f11BoltzmannSeq3 w bViol epsCP dNeq`,
       if ANY ONE of `bViol = 0`, `eps_CP = 0`, or `d_neq = 0` holds, then `Y_t = 0` for all `t : ℕ`.
    3. **Strict Positivity, Washout Ceiling & Strict Monotonicity:** Whenever `0 < w < 1`,
       `0 < eps_CP`, and `0 < d_neq`, every beat `t ≥ 1` has `0 < Y_t < eps_CP * d_neq / w`,
       every `t : ℕ` satisfies `Y_t ≤ eps_CP * d_neq / w`, and `Y_t < Y_{t+1}` strictly. -/
theorem thm_f11_bn_sakharov_boltzmann_quench_positivity :
    (∀ (w epsCP dNeq : ℝ) (t : ℕ),
      f11BoltzmannSeq w epsCP dNeq 0 = 0 ∧
      f11BoltzmannSeq w epsCP dNeq (t + 1) =
        (1 - w) * f11BoltzmannSeq w epsCP dNeq t + epsCP * dNeq) ∧
    (∀ (w epsCP dNeq : ℝ), w ≠ 0 →
      (∀ k : ℕ, f11BoltzmannSeq w epsCP dNeq k = (epsCP * dNeq / w) * (1 - (1 - w) ^ k)) ∧
      (1 - w) * (epsCP * dNeq / w) + epsCP * dNeq = epsCP * dNeq / w) ∧
    (∀ (w epsCP dNeq : ℝ), (epsCP = 0 ∨ dNeq = 0) →
      ∀ t : ℕ, f11BoltzmannSeq w epsCP dNeq t = 0) ∧
    (∀ (w bViol epsCP dNeq : ℝ), (bViol = 0 ∨ epsCP = 0 ∨ dNeq = 0) →
      ∀ t : ℕ, f11BoltzmannSeq3 w bViol epsCP dNeq t = 0) ∧
    (∀ (w epsCP dNeq : ℝ), 0 < w → w < 1 → 0 < epsCP → 0 < dNeq →
      (∀ t : ℕ, 0 < t → 0 < f11BoltzmannSeq w epsCP dNeq t) ∧
      (∀ t : ℕ, f11BoltzmannSeq w epsCP dNeq t < epsCP * dNeq / w ∧
        f11BoltzmannSeq w epsCP dNeq t ≤ epsCP * dNeq / w) ∧
      (∀ t : ℕ, f11BoltzmannSeq w epsCP dNeq t < f11BoltzmannSeq w epsCP dNeq (t + 1))) := by
  have hZero2 : ∀ (w epsCP dNeq : ℝ), (epsCP = 0 ∨ dNeq = 0) →
      ∀ t : ℕ, f11BoltzmannSeq w epsCP dNeq t = 0 := by
    intro w epsCP dNeq hOr t
    induction t with
    | zero => simp [f11BoltzmannSeq]
    | succ m ih =>
      simp only [f11BoltzmannSeq, ih]
      rcases hOr with rfl | rfl <;> ring
  refine ⟨?_, ?_, hZero2, ?_, ?_⟩
  · intro w epsCP dNeq t
    exact ⟨rfl, rfl⟩
  · intro w epsCP dNeq hw
    refine ⟨f11_boltzmann_closed_form w epsCP dNeq hw, ?_⟩
    field_simp [hw]
    ring
  · intro w bViol epsCP dNeq hOr t
    unfold f11BoltzmannSeq3
    rcases hOr with rfl | hRest
    · exact hZero2 w (0 * epsCP) dNeq (Or.inl (by ring)) t
    · rcases hRest with rfl | rfl
      · exact hZero2 w (bViol * 0) dNeq (Or.inl (by ring)) t
      · exact hZero2 w (bViol * epsCP) 0 (Or.inr rfl) t
  · intro w epsCP dNeq hw0 hw1 hEps hNeq
    have hwNe : w ≠ 0 := ne_of_gt hw0
    have h1mw0 : 0 < 1 - w := by linarith
    have h1mw1 : 1 - w < 1 := by linarith
    have hCeilPos : 0 < epsCP * dNeq / w := div_pos (mul_pos hEps hNeq) hw0
    refine ⟨?_, ?_, ?_⟩
    · intro t ht
      rw [f11_boltzmann_closed_form w epsCP dNeq hwNe t]
      have hPowLt : (1 - w) ^ t < 1 := f11_pow_lt_one h1mw0 h1mw1 t ht
      exact mul_pos hCeilPos (by linarith)
    · intro t
      rw [f11_boltzmann_closed_form w epsCP dNeq hwNe t]
      have hPowPos : 0 < (1 - w) ^ t := pow_pos h1mw0 t
      have hLt : (epsCP * dNeq / w) * (1 - (1 - w) ^ t) < epsCP * dNeq / w := by nlinarith
      exact ⟨hLt, le_of_lt hLt⟩
    · intro t
      have hDiff : f11BoltzmannSeq w epsCP dNeq (t + 1) - f11BoltzmannSeq w epsCP dNeq t =
          epsCP * dNeq * (1 - w) ^ t := by
        rw [f11_boltzmann_closed_form w epsCP dNeq hwNe (t + 1),
            f11_boltzmann_closed_form w epsCP dNeq hwNe t, pow_succ]
        field_simp [hwNe]
        ring
      have hStepPos : 0 < epsCP * dNeq * (1 - w) ^ t :=
        mul_pos (mul_pos hEps hNeq) (pow_pos h1mw0 t)
      linarith


/-! ## Section 2 (Headline 2): Local Domain Baryon Asymmetry Compatible with Global `Q = 0` -/

/-- Local charge operator `Q(D_+)` on the 4-state bipartite domain Hilbert space
    `{|+⟩_+ |-⟩_-, |-⟩_+ |+⟩_-, |+⟩_+ |+⟩_-, |-⟩_+ |-⟩_-}`. -/
def f11DomQPlus : Matrix (Fin 4) (Fin 4) ℂ :=
  Matrix.diagonal ![(1 : ℂ), -1, 1, -1]

/-- Local charge operator `Q(D_-)` on the 4-state bipartite domain Hilbert space. -/
def f11DomQMinus : Matrix (Fin 4) (Fin 4) ℂ :=
  Matrix.diagonal ![(-1 : ℂ), 1, 1, -1]

/-- Initially symmetric, locally and globally neutral density matrix
    `ρ₀ = (1/2) (|0⟩ + |1⟩)(⟨0| + ⟨1|)` in the `Q_tot = 0` sector. -/
noncomputable def f11DomRho0 : Matrix (Fin 4) (Fin 4) ℂ :=
  !![(1 : ℂ) / 2, (1 : ℂ) / 2, 0, 0;
     (1 : ℂ) / 2, (1 : ℂ) / 2, 0, 0;
     0,           0,           0, 0;
     0,           0,           0, 0]

/-- Global-`Q`-conserving unitary domain-wall rotation `U(a, b)` mixing `|+⟩_+ |-⟩_-` and
    `|-⟩_+ |+⟩_-` across the domain wall (`a² + b² = 1`). -/
def f11DomWallU (a b : ℝ) : Matrix (Fin 4) (Fin 4) ℂ :=
  !![(a : ℂ),  (b : ℂ), 0, 0;
     -(b : ℂ), (a : ℂ), 0, 0;
     0,        0,       1, 0;
     0,        0,       0, 1]

/-- Exact involutive global-`Q`-conserving domain-wall swap operator exchanging
    `|+⟩_+ |-⟩_- ↔ |-⟩_+ |+⟩_-` across the wall `D_+ ⊔ D_-`. -/
def f11DomWallSwap : Matrix (Fin 4) (Fin 4) ℂ :=
  !![(0 : ℂ), 1, 0, 0;
     1,       0, 0, 0;
     0,       0, 1, 0;
     0,       0, 0, 1]

private theorem f11DomQtot_eq :
    f11DomQPlus + f11DomQMinus = Matrix.diagonal ![(0 : ℂ), 0, 2, -2] := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [f11DomQPlus, f11DomQMinus, Matrix.add_apply] <;> norm_num

private theorem f11DomWallU_conjTranspose (a b : ℝ) :
    (f11DomWallU a b)ᴴ = (f11DomWallU a b)ᵀ := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [f11DomWallU, Matrix.conjTranspose_apply, Matrix.transpose_apply, Complex.conj_ofReal]

private theorem f11DomWallU_unitary (a b : ℝ) (hNorm : a ^ 2 + b ^ 2 = 1) :
    (f11DomWallU a b)ᴴ * f11DomWallU a b = 1 ∧
    f11DomWallU a b * (f11DomWallU a b)ᴴ = 1 := by
  have hC : (a : ℂ) ^ 2 + (b : ℂ) ^ 2 = 1 := by
    exact_mod_cast hNorm
  rw [f11DomWallU_conjTranspose]
  refine ⟨?_, ?_⟩
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [f11DomWallU, Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_four] <;>
      first | linear_combination hC | ring
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [f11DomWallU, Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_four] <;>
      first | linear_combination hC | ring

private theorem f11DomWallU_comm_Qtot (a b : ℝ) :
    f11DomWallU a b * (f11DomQPlus + f11DomQMinus) =
      (f11DomQPlus + f11DomQMinus) * f11DomWallU a b := by
  rw [f11DomQtot_eq]
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [f11DomWallU, Matrix.mul_apply, Matrix.diagonal_apply]

private theorem f11DomWallU_traces (a b : ℝ) :
    Matrix.trace (f11DomWallU a b * f11DomRho0 * (f11DomWallU a b)ᴴ * f11DomQPlus) =
      ((2 * a * b : ℝ) : ℂ) ∧
    Matrix.trace (f11DomWallU a b * f11DomRho0 * (f11DomWallU a b)ᴴ * f11DomQMinus) =
      -((2 * a * b : ℝ) : ℂ) := by
  rw [f11DomWallU_conjTranspose]
  have hURho : f11DomWallU a b * f11DomRho0 =
      !![((a : ℂ) + (b : ℂ)) / 2, ((a : ℂ) + (b : ℂ)) / 2, 0, 0;
         ((a : ℂ) - (b : ℂ)) / 2, ((a : ℂ) - (b : ℂ)) / 2, 0, 0;
         0,                       0,                       0, 0;
         0,                       0,                       0, 0] := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [f11DomWallU, f11DomRho0, Matrix.mul_apply, Fin.sum_univ_four] <;> ring
  have hURhoUT : f11DomWallU a b * f11DomRho0 * (f11DomWallU a b)ᵀ =
      !![((a : ℂ) + (b : ℂ)) ^ 2 / 2, ((a : ℂ) ^ 2 - (b : ℂ) ^ 2) / 2, 0, 0;
         ((a : ℂ) ^ 2 - (b : ℂ) ^ 2) / 2, ((a : ℂ) - (b : ℂ)) ^ 2 / 2, 0, 0;
         0,                               0,                           0, 0;
         0,                               0,                           0, 0] := by
    rw [hURho]
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [f11DomWallU, Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_four] <;> ring
  rw [hURhoUT]
  refine ⟨?_, ?_⟩
  · simp [Matrix.trace, Matrix.diag, Matrix.mul_apply, f11DomQPlus, Matrix.diagonal_apply,
      Fin.sum_univ_four, Complex.ofReal_mul, Complex.ofReal_ofNat]
    ring
  · simp [Matrix.trace, Matrix.diag, Matrix.mul_apply, f11DomQMinus, Matrix.diagonal_apply,
      Fin.sum_univ_four, Complex.ofReal_mul, Complex.ofReal_ofNat]
    ring

/-- Headline 2 (`WP-5`: Local Bipartite Domain Asymmetry Compatible with Exact Global `Q = 0`):
    1. **Arbitrary-Dimension Global Neutrality:** For ANY dimension `n`, local domain charges
       `Q_+, Q_-`, global-`Q`-conserving unitary `U` (`U† U = 1`, `[U, Q_+ + Q_-] = 0`), and
       globally neutral initial state `Tr(ρ₀ (Q_+ + Q_-)) = 0`, EVERY evolution step `t : ℕ`
       preserves `Tr(ρ_t Q_+) + Tr(ρ_t Q_-) = 0` (`Tr(ρ_t Q_-) = -Tr(ρ_t Q_+)`).
    2. **Exact Constructive Global-`Q = 0` Unitary Domain Separation (`∀ Δ > 0`):** Starting from
       the locally and globally neutral symmetric state `f11DomRho0` (`Tr(ρ₀ Q_+) = Tr(ρ₀ Q_-) = 0`),
       for EVERY `Δ > 0` there exist global-`Q`-conserving unitaries `U` (`Uᴴ U = U Uᴴ = 1`,
       `[U, Q_+ + Q_-] = 0`) yielding `Tr(U ρ₀ Uᴴ Q_+) = +Δ > 0`, `Tr(U ρ₀ Uᴴ Q_-) = -Δ < 0`,
       and `Q(D_+) + Q(D_-) = 0` (both via scaled charge for arbitrary `Δ > 0` and via continuous
       unit-charge rotation `U(a, b)` for every `0 < Δ ≤ 1`).
    3. **Exact Involutive Wall-Swap Witness:** `f11DomWallSwap` is Hermitian, involutive unitary
       (`S² = 1`), commutes with `Q_tot = Q_+ + Q_-`, and exchanges `Q(D_+) ↔ Q(D_-)` on every
       unitary domain-wall state `U(a, b) ρ₀ U(a, b)ᴴ`. -/
theorem thm_f11_bn_local_domain_asymmetry_with_global_q0 :
    (∀ (n t : ℕ) (U Udag rho0 Qplus Qminus : Matrix (Fin n) (Fin n) ℂ),
      Udag * U = 1 →
      U * (Qplus + Qminus) = (Qplus + Qminus) * U →
      Matrix.trace (rho0 * (Qplus + Qminus)) = 0 →
      Matrix.trace (U ^ t * rho0 * Udag ^ t * Qplus) +
        Matrix.trace (U ^ t * rho0 * Udag ^ t * Qminus) = 0 ∧
      Matrix.trace (U ^ t * rho0 * Udag ^ t * Qminus) =
        -Matrix.trace (U ^ t * rho0 * Udag ^ t * Qplus)) ∧
    (Matrix.trace (f11DomRho0 * f11DomQPlus) = 0 ∧
      Matrix.trace (f11DomRho0 * f11DomQMinus) = 0 ∧
      Matrix.trace (f11DomRho0 * (f11DomQPlus + f11DomQMinus)) = 0) ∧
    (∀ Delta : ℝ, 0 < Delta →
      let Qp : Matrix (Fin 4) (Fin 4) ℂ := (Delta : ℂ) • f11DomQPlus
      let Qm : Matrix (Fin 4) (Fin 4) ℂ := (Delta : ℂ) • f11DomQMinus
      let U : Matrix (Fin 4) (Fin 4) ℂ := f11DomWallU (1 / Real.sqrt 2) (1 / Real.sqrt 2)
      Uᴴ * U = 1 ∧
      U * Uᴴ = 1 ∧
      U * (Qp + Qm) = (Qp + Qm) * U ∧
      Matrix.trace (U * f11DomRho0 * Uᴴ * Qp) = (Delta : ℂ) ∧
      Matrix.trace (U * f11DomRho0 * Uᴴ * Qm) = -(Delta : ℂ) ∧
      Matrix.trace (U * f11DomRho0 * Uᴴ * Qp) + Matrix.trace (U * f11DomRho0 * Uᴴ * Qm) = 0) ∧
    (∀ Delta : ℝ, 0 < Delta → Delta ≤ 1 →
      ∃ a b : ℝ,
        a ^ 2 + b ^ 2 = 1 ∧
        (f11DomWallU a b)ᴴ * f11DomWallU a b = 1 ∧
        f11DomWallU a b * (f11DomQPlus + f11DomQMinus) =
          (f11DomQPlus + f11DomQMinus) * f11DomWallU a b ∧
        Matrix.trace (f11DomWallU a b * f11DomRho0 * (f11DomWallU a b)ᴴ * f11DomQPlus) =
          (Delta : ℂ) ∧
        Matrix.trace (f11DomWallU a b * f11DomRho0 * (f11DomWallU a b)ᴴ * f11DomQMinus) =
          -(Delta : ℂ)) ∧
    (f11DomWallSwapᴴ = f11DomWallSwap ∧
      f11DomWallSwap * f11DomWallSwap = 1 ∧
      f11DomWallSwap * (f11DomQPlus + f11DomQMinus) =
        (f11DomQPlus + f11DomQMinus) * f11DomWallSwap ∧
      ∀ a b : ℝ,
        Matrix.trace
          ((f11DomWallSwap * f11DomWallU a b) * f11DomRho0 *
            (f11DomWallSwap * f11DomWallU a b)ᴴ * f11DomQPlus) =
          -((2 * a * b : ℝ) : ℂ)) := by
  have hArb : ∀ (n t : ℕ) (U Udag rho0 Qplus Qminus : Matrix (Fin n) (Fin n) ℂ),
      Udag * U = 1 →
      U * (Qplus + Qminus) = (Qplus + Qminus) * U →
      Matrix.trace (rho0 * (Qplus + Qminus)) = 0 →
      Matrix.trace (U ^ t * rho0 * Udag ^ t * Qplus) +
        Matrix.trace (U ^ t * rho0 * Udag ^ t * Qminus) = 0 ∧
      Matrix.trace (U ^ t * rho0 * Udag ^ t * Qminus) =
        -Matrix.trace (U ^ t * rho0 * Udag ^ t * Qplus) := by
    intro n t U Udag rho0 Qplus Qminus hUnit hComm hNeutral
    have hTot : Matrix.trace (U ^ t * rho0 * Udag ^ t * (Qplus + Qminus)) = 0 :=
      Vibe.Frontier10.thm_f10_mf_tier_c_honest_boundary.2.2.2 n t U Udag rho0
        (Qplus + Qminus) hUnit hComm hNeutral
    have hSum : Matrix.trace (U ^ t * rho0 * Udag ^ t * Qplus) +
        Matrix.trace (U ^ t * rho0 * Udag ^ t * Qminus) = 0 := by
      rw [← Matrix.trace_add, ← Matrix.mul_add]
      exact hTot
    exact ⟨hSum, by linear_combination hSum⟩
  have hInitNeutral :
      Matrix.trace (f11DomRho0 * f11DomQPlus) = 0 ∧
      Matrix.trace (f11DomRho0 * f11DomQMinus) = 0 ∧
      Matrix.trace (f11DomRho0 * (f11DomQPlus + f11DomQMinus)) = 0 := by
    have hU10 : f11DomWallU 1 0 = 1 := by
      ext i j
      fin_cases i <;> fin_cases j <;> simp [f11DomWallU]
    have hTr10 := f11DomWallU_traces 1 0
    rw [f11DomWallU_conjTranspose, hU10, Matrix.transpose_one, Matrix.one_mul,
      Matrix.mul_one] at hTr10
    have hTrP0 : Matrix.trace (f11DomRho0 * f11DomQPlus) = 0 := by
      simpa using hTr10.1
    have hTrM0 : Matrix.trace (f11DomRho0 * f11DomQMinus) = 0 := by
      simpa using hTr10.2
    refine ⟨hTrP0, hTrM0, ?_⟩
    rw [Matrix.mul_add, Matrix.trace_add, hTrP0, hTrM0, add_zero]
  have hScaled : ∀ Delta : ℝ, 0 < Delta →
      let Qp : Matrix (Fin 4) (Fin 4) ℂ := (Delta : ℂ) • f11DomQPlus
      let Qm : Matrix (Fin 4) (Fin 4) ℂ := (Delta : ℂ) • f11DomQMinus
      let U : Matrix (Fin 4) (Fin 4) ℂ := f11DomWallU (1 / Real.sqrt 2) (1 / Real.sqrt 2)
      Uᴴ * U = 1 ∧
      U * Uᴴ = 1 ∧
      U * (Qp + Qm) = (Qp + Qm) * U ∧
      Matrix.trace (U * f11DomRho0 * Uᴴ * Qp) = (Delta : ℂ) ∧
      Matrix.trace (U * f11DomRho0 * Uᴴ * Qm) = -(Delta : ℂ) ∧
      Matrix.trace (U * f11DomRho0 * Uᴴ * Qp) + Matrix.trace (U * f11DomRho0 * Uᴴ * Qm) = 0 := by
    intro Delta _hDelta Qp Qm U
    have hSqrt2Sq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    have hNorm : (1 / Real.sqrt 2) ^ 2 + (1 / Real.sqrt 2) ^ 2 = 1 := by
      rw [div_pow, one_pow, hSqrt2Sq]
      norm_num
    have hProd : 2 * (1 / Real.sqrt 2) * (1 / Real.sqrt 2) = 1 := by
      calc 2 * (1 / Real.sqrt 2) * (1 / Real.sqrt 2)
          = 2 / Real.sqrt 2 ^ 2 := by ring
        _ = 2 / 2 := by rw [hSqrt2Sq]
        _ = 1 := by norm_num
    have hUnit := f11DomWallU_unitary (1 / Real.sqrt 2) (1 / Real.sqrt 2) hNorm
    have hTr := f11DomWallU_traces (1 / Real.sqrt 2) (1 / Real.sqrt 2)
    have hCommScaled : U * (Qp + Qm) = (Qp + Qm) * U := by
      dsimp only [Qp, Qm, U]
      rw [← smul_add, Matrix.mul_smul, Matrix.smul_mul, f11DomWallU_comm_Qtot]
    have hTrP : Matrix.trace (U * f11DomRho0 * Uᴴ * Qp) = (Delta : ℂ) := by
      dsimp only [Qp, U]
      rw [Matrix.mul_smul, Matrix.trace_smul, hTr.1, hProd]
      simp
    have hTrM : Matrix.trace (U * f11DomRho0 * Uᴴ * Qm) = -(Delta : ℂ) := by
      dsimp only [Qm, U]
      rw [Matrix.mul_smul, Matrix.trace_smul, hTr.2, hProd]
      simp
    exact ⟨hUnit.1, hUnit.2, hCommScaled, hTrP, hTrM, by rw [hTrP, hTrM]; ring⟩
  have hCont : ∀ Delta : ℝ, 0 < Delta → Delta ≤ 1 →
      ∃ a b : ℝ,
        a ^ 2 + b ^ 2 = 1 ∧
        (f11DomWallU a b)ᴴ * f11DomWallU a b = 1 ∧
        f11DomWallU a b * (f11DomQPlus + f11DomQMinus) =
          (f11DomQPlus + f11DomQMinus) * f11DomWallU a b ∧
        Matrix.trace (f11DomWallU a b * f11DomRho0 * (f11DomWallU a b)ᴴ * f11DomQPlus) =
          (Delta : ℂ) ∧
        Matrix.trace (f11DomWallU a b * f11DomRho0 * (f11DomWallU a b)ᴴ * f11DomQMinus) =
          -(Delta : ℂ) := by
    intro Delta hD0 hD1
    have h1SubNonneg : 0 ≤ 1 - Delta ^ 2 := by nlinarith
    let u : ℝ := Real.sqrt (1 - Delta ^ 2)
    have huNonneg : 0 ≤ u := Real.sqrt_nonneg _
    have huSq : u ^ 2 = 1 - Delta ^ 2 := Real.sq_sqrt h1SubNonneg
    have huLe1 : u ≤ 1 := by
      by_contra hNot
      have hGt : 1 < u := not_le.mp hNot
      nlinarith
    have hPlusNonneg : 0 ≤ (1 + u) / 2 := by linarith
    have hMinusNonneg : 0 ≤ (1 - u) / 2 := by linarith
    let a : ℝ := Real.sqrt ((1 + u) / 2)
    let b : ℝ := Real.sqrt ((1 - u) / 2)
    have haNonneg : 0 ≤ a := Real.sqrt_nonneg _
    have hbNonneg : 0 ≤ b := Real.sqrt_nonneg _
    have haSq : a ^ 2 = (1 + u) / 2 := Real.sq_sqrt hPlusNonneg
    have hbSq : b ^ 2 = (1 - u) / 2 := Real.sq_sqrt hMinusNonneg
    have hNorm : a ^ 2 + b ^ 2 = 1 := by linarith
    have h2abSq : (2 * a * b) ^ 2 = Delta ^ 2 := by
      have hExpand : (2 * a * b) ^ 2 = 4 * a ^ 2 * b ^ 2 := by ring
      rw [hExpand, haSq, hbSq]
      linear_combination -huSq
    have h2ab : 2 * a * b = Delta := by
      have hProdNonneg : 0 ≤ 2 * a * b := by positivity
      have hFac : (2 * a * b - Delta) * (2 * a * b + Delta) = 0 := by linear_combination h2abSq
      rcases mul_eq_zero.mp hFac with hSub | hAdd
      · linarith
      · linarith
    have hUnit := f11DomWallU_unitary a b hNorm
    have hTr := f11DomWallU_traces a b
    refine ⟨a, b, hNorm, hUnit.1, f11DomWallU_comm_Qtot a b, ?_, ?_⟩
    · rw [hTr.1, h2ab]
    · rw [hTr.2, h2ab]
  have hSwap : f11DomWallSwapᴴ = f11DomWallSwap ∧
      f11DomWallSwap * f11DomWallSwap = 1 ∧
      f11DomWallSwap * (f11DomQPlus + f11DomQMinus) =
        (f11DomQPlus + f11DomQMinus) * f11DomWallSwap ∧
      ∀ a b : ℝ,
        Matrix.trace
          ((f11DomWallSwap * f11DomWallU a b) * f11DomRho0 *
            (f11DomWallSwap * f11DomWallU a b)ᴴ * f11DomQPlus) =
          -((2 * a * b : ℝ) : ℂ) := by
    have hSwapH : f11DomWallSwapᴴ = f11DomWallSwap := by
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [f11DomWallSwap, Matrix.conjTranspose_apply]
    have hSwap2 : f11DomWallSwap * f11DomWallSwap = 1 := by
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [f11DomWallSwap, Matrix.mul_apply, Fin.sum_univ_four]
    have hSwapComm : f11DomWallSwap * (f11DomQPlus + f11DomQMinus) =
        (f11DomQPlus + f11DomQMinus) * f11DomWallSwap := by
      rw [f11DomQtot_eq]
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [f11DomWallSwap, Matrix.mul_apply, Matrix.diagonal_apply]
    have hSwapQ : f11DomWallSwap * f11DomQPlus * f11DomWallSwap = f11DomQMinus := by
      have hLeft : f11DomWallSwap * f11DomQPlus =
          !![(0 : ℂ), -1, 0, 0;
             1,       0,  0, 0;
             0,       0,  1, 0;
             0,       0,  0, -1] := by
        ext i j
        fin_cases i <;> fin_cases j <;>
          simp [f11DomWallSwap, f11DomQPlus, Matrix.mul_apply, Matrix.diagonal_apply]
      rw [hLeft]
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [f11DomWallSwap, f11DomQMinus, Matrix.mul_apply, Fin.sum_univ_four]
    refine ⟨hSwapH, hSwap2, hSwapComm, ?_⟩
    intro a b
    have hDag : (f11DomWallSwap * f11DomWallU a b)ᴴ = (f11DomWallU a b)ᴴ * f11DomWallSwap := by
      rw [Matrix.conjTranspose_mul, hSwapH]
    rw [hDag]
    calc Matrix.trace
            ((f11DomWallSwap * f11DomWallU a b) * f11DomRho0 *
              ((f11DomWallU a b)ᴴ * f11DomWallSwap) * f11DomQPlus)
        = Matrix.trace
            (f11DomWallSwap * ((f11DomWallU a b * f11DomRho0 * (f11DomWallU a b)ᴴ) *
              (f11DomWallSwap * f11DomQPlus))) := by simp only [Matrix.mul_assoc]
      _ = Matrix.trace
            (((f11DomWallU a b * f11DomRho0 * (f11DomWallU a b)ᴴ) *
              (f11DomWallSwap * f11DomQPlus)) * f11DomWallSwap) :=
            Matrix.trace_mul_comm _ _
      _ = Matrix.trace
            (f11DomWallU a b * f11DomRho0 * (f11DomWallU a b)ᴴ *
              (f11DomWallSwap * f11DomQPlus * f11DomWallSwap)) := by
            simp only [Matrix.mul_assoc]
      _ = Matrix.trace (f11DomWallU a b * f11DomRho0 * (f11DomWallU a b)ᴴ * f11DomQMinus) := by
            rw [hSwapQ]
      _ = -((2 * a * b : ℝ) : ℂ) := (f11DomWallU_traces a b).2
  exact ⟨hArb, hInitNeutral, hScaled, hCont, hSwap⟩


/-! ## Section 3 (Headline 3): Type-I Seesaw Symmetry, Scaling & Modular `A₄` NO vs IO Neutrino Ordering -/

/-- Exact Type-I seesaw light neutrino Majorana mass matrix `M_ν = -M_Dᵀ M_R⁻¹ M_D`. -/
def f11TypeISeesaw {n : ℕ} (MD MRinv : Matrix (Fin n) (Fin n) ℂ) : Matrix (Fin n) (Fin n) ℂ :=
  -(MDᵀ * MRinv * MD)

/-- Normal-ordering neutrino masses `m₂ = √(m₀² + Δm²_sol)`, `m₃ = √(m₀² + Δm²_atm)` and sum `∑ m_ν(NO)`. -/
noncomputable def f11NeutrinoM2NO (m0 dmSol : ℝ) : ℝ :=
  Real.sqrt (m0 ^ 2 + dmSol)

noncomputable def f11NeutrinoM3NO (m0 dmAtm : ℝ) : ℝ :=
  Real.sqrt (m0 ^ 2 + dmAtm)

noncomputable def f11NeutrinoSumNO (m0 dmSol dmAtm : ℝ) : ℝ :=
  m0 + f11NeutrinoM2NO m0 dmSol + f11NeutrinoM3NO m0 dmAtm

/-- Inverted-ordering neutrino masses `m₁ = √(m₀² + Δm²_atm - Δm²_sol)`, `m₂ = √(m₀² + Δm²_atm)`
    and sum `∑ m_ν(IO)` (`m₃ = m₀`). -/
noncomputable def f11NeutrinoM1IO (m0 dmSol dmAtm : ℝ) : ℝ :=
  Real.sqrt (m0 ^ 2 + (dmAtm - dmSol))

noncomputable def f11NeutrinoM2IO (m0 dmAtm : ℝ) : ℝ :=
  Real.sqrt (m0 ^ 2 + dmAtm)

noncomputable def f11NeutrinoSumIO (m0 dmSol dmAtm : ℝ) : ℝ :=
  m0 + f11NeutrinoM1IO m0 dmSol dmAtm + f11NeutrinoM2IO m0 dmAtm

/-- Headline 3 (`F-4`: Exact Type-I Seesaw Symmetry, Inverse Scaling & Modular `A₄` NO vs IO Neutrino Ordering):
    1. **Exact Type-I Seesaw Symmetry & Scaling:** For ANY `n : ℕ` and complex `M_D, M_R, M_R⁻¹`,
       if `M_Rᵀ = M_R` and `M_R M_R⁻¹ = 1`, then `(M_R⁻¹)ᵀ = M_R⁻¹` and `M_ν = -M_Dᵀ M_R⁻¹ M_D`
       is strictly complex symmetric (`M_νᵀ = M_ν`); and for every nonzero `c : ℂ`,
       `(c • M_R) (c⁻¹ • M_R⁻¹) = 1` and `M_ν(c M_R) = c⁻¹ • M_ν(M_R)`.
    2. **Eisenstein `τ = ω` Modular `A₄` Bridge:** Links directly to Vibe's certified `Γ₃ ≅ A₄`
       triplet at `τ = ω` (`(-1)/(ω + 1) = ω`, `Y₂² + 2 Y₁ Y₃ = 0`).
    3. **Exact NO & IO Mass-Squared Splittings, Lower Bounds & Strict Sum Separation:**
       For every `m₀ ≥ 0` and `0 < Δm²_sol`, `2 Δm²_sol < Δm²_atm`:
       - NO satisfies `m₂² - m₀² = Δm²_sol > 0`, `m₃² - m₀² = Δm²_atm > 0`, and
         `√Δm²_sol + √Δm²_atm ≤ ∑ m_ν(NO)`.
       - IO satisfies `m₂² - m₁² = Δm²_sol > 0`, `m₂² - m₀² = Δm²_atm > 0`, and
         `√(Δm²_atm - Δm²_sol) + √Δm²_atm ≤ ∑ m_ν(IO)`.
       - Strict separation holds for EVERY `m₀ ≥ 0`: `∑ m_ν(NO) < ∑ m_ν(IO)`.
    4. **NuFIT / PDG 2026 & DESI DR2 Cosmological Brackets (`∑ m_ν < 0.072 eV`):**
       At `(Δm²_sol = 7.49 × 10⁻⁵, Δm²_atm = 2.513 × 10⁻³ eV²)`, proves
       `0.058 < ∑ m_ν(NO, 0) < 0.060 < 0.072` (NO safe) while EVERY `m₀ ≥ 0` in IO satisfies
       `0.098 < ∑ m_ν(IO, m₀)` (strictly above DESI DR2 `0.072 eV`). -/
theorem thm_f11_bn_modular_a4_seesaw_neutrino_ordering :
    (∀ (n : ℕ) (MD MR MRinv : Matrix (Fin n) (Fin n) ℂ),
      MRᵀ = MR →
      MR * MRinv = 1 →
      MRinvᵀ = MRinv ∧
      (f11TypeISeesaw MD MRinv)ᵀ = f11TypeISeesaw MD MRinv ∧
      ∀ c : ℂ, c ≠ 0 →
        (c • MR) * (c⁻¹ • MRinv) = 1 ∧
        f11TypeISeesaw MD (c⁻¹ • MRinv) = c⁻¹ • f11TypeISeesaw MD MRinv) ∧
    ((-1 : ℂ) / (mlOmegaC + 1) = mlOmegaC ∧
      (Vibe.Frontier10.f10YOmegaVec 1) ^ 2 +
        2 * Vibe.Frontier10.f10YOmegaVec 0 * Vibe.Frontier10.f10YOmegaVec 2 = 0) ∧
    (∀ (m0 dmSol dmAtm : ℝ), 0 ≤ m0 → 0 < dmSol → 2 * dmSol < dmAtm →
      (f11NeutrinoM2NO m0 dmSol ^ 2 - m0 ^ 2 = dmSol ∧
        f11NeutrinoM3NO m0 dmAtm ^ 2 - m0 ^ 2 = dmAtm ∧
        Real.sqrt dmSol + Real.sqrt dmAtm ≤ f11NeutrinoSumNO m0 dmSol dmAtm) ∧
      (f11NeutrinoM2IO m0 dmAtm ^ 2 - f11NeutrinoM1IO m0 dmSol dmAtm ^ 2 = dmSol ∧
        f11NeutrinoM2IO m0 dmAtm ^ 2 - m0 ^ 2 = dmAtm ∧
        Real.sqrt (dmAtm - dmSol) + Real.sqrt dmAtm ≤ f11NeutrinoSumIO m0 dmSol dmAtm) ∧
      f11NeutrinoSumNO m0 dmSol dmAtm < f11NeutrinoSumIO m0 dmSol dmAtm) ∧
    ((58 / 1000 : ℝ) < f11NeutrinoSumNO 0 (749 / 10000000) (2513 / 1000000) ∧
      f11NeutrinoSumNO 0 (749 / 10000000) (2513 / 1000000) < (60 / 1000 : ℝ) ∧
      (60 / 1000 : ℝ) < (72 / 1000 : ℝ) ∧
      ∀ m0 : ℝ, 0 ≤ m0 →
        (98 / 1000 : ℝ) < f11NeutrinoSumIO m0 (749 / 10000000) (2513 / 1000000)) := by
  have hSeesaw : ∀ (n : ℕ) (MD MR MRinv : Matrix (Fin n) (Fin n) ℂ),
      MRᵀ = MR →
      MR * MRinv = 1 →
      MRinvᵀ = MRinv ∧
      (f11TypeISeesaw MD MRinv)ᵀ = f11TypeISeesaw MD MRinv ∧
      ∀ c : ℂ, c ≠ 0 →
        (c • MR) * (c⁻¹ • MRinv) = 1 ∧
        f11TypeISeesaw MD (c⁻¹ • MRinv) = c⁻¹ • f11TypeISeesaw MD MRinv := by
    intro n MD MR MRinv hMRsym hR
    have hInvSym : MRinvᵀ = MRinv := by
      calc MRinvᵀ = MRinvᵀ * 1 := (Matrix.mul_one _).symm
        _ = MRinvᵀ * (MR * MRinv) := by rw [hR]
        _ = (MRinvᵀ * MRᵀ) * MRinv := by rw [hMRsym, Matrix.mul_assoc]
        _ = (MR * MRinv)ᵀ * MRinv := by rw [← Matrix.transpose_mul]
        _ = (1 : Matrix (Fin n) (Fin n) ℂ)ᵀ * MRinv := by rw [hR]
        _ = MRinv := by rw [Matrix.transpose_one, Matrix.one_mul]
    have hMnuSym : (f11TypeISeesaw MD MRinv)ᵀ = f11TypeISeesaw MD MRinv := by
      unfold f11TypeISeesaw
      rw [f11_transpose_neg, Matrix.transpose_mul, Matrix.transpose_mul,
          Matrix.transpose_transpose, hInvSym, ← Matrix.mul_assoc]
    refine ⟨hInvSym, hMnuSym, ?_⟩
    intro c hc
    refine ⟨?_, ?_⟩
    · rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul, mul_inv_cancel₀ hc, one_smul, hR]
    · unfold f11TypeISeesaw
      rw [Matrix.mul_smul, Matrix.smul_mul, ← smul_neg]
  have hMod := Vibe.Frontier10.thm_f10_mf_eisenstein_modular_fixed_point
  have hModBridge : (-1 : ℂ) / (mlOmegaC + 1) = mlOmegaC ∧
      (Vibe.Frontier10.f10YOmegaVec 1) ^ 2 +
        2 * Vibe.Frontier10.f10YOmegaVec 0 * Vibe.Frontier10.f10YOmegaVec 2 = 0 :=
    ⟨hMod.2.1.2.2.2.2.1, hMod.2.2.2.2.2.2.2.1⟩
  have hOrder : ∀ (m0 dmSol dmAtm : ℝ), 0 ≤ m0 → 0 < dmSol → 2 * dmSol < dmAtm →
      (f11NeutrinoM2NO m0 dmSol ^ 2 - m0 ^ 2 = dmSol ∧
        f11NeutrinoM3NO m0 dmAtm ^ 2 - m0 ^ 2 = dmAtm ∧
        Real.sqrt dmSol + Real.sqrt dmAtm ≤ f11NeutrinoSumNO m0 dmSol dmAtm) ∧
      (f11NeutrinoM2IO m0 dmAtm ^ 2 - f11NeutrinoM1IO m0 dmSol dmAtm ^ 2 = dmSol ∧
        f11NeutrinoM2IO m0 dmAtm ^ 2 - m0 ^ 2 = dmAtm ∧
        Real.sqrt (dmAtm - dmSol) + Real.sqrt dmAtm ≤ f11NeutrinoSumIO m0 dmSol dmAtm) ∧
      f11NeutrinoSumNO m0 dmSol dmAtm < f11NeutrinoSumIO m0 dmSol dmAtm := by
    intro m0 dmSol dmAtm hm0 hSol hAtm
    have hm2Sq : f11NeutrinoM2NO m0 dmSol ^ 2 = m0 ^ 2 + dmSol :=
      Real.sq_sqrt (by nlinarith [sq_nonneg m0])
    have hm3Sq : f11NeutrinoM3NO m0 dmAtm ^ 2 = m0 ^ 2 + dmAtm :=
      Real.sq_sqrt (by nlinarith [sq_nonneg m0])
    have hm1IOSq : f11NeutrinoM1IO m0 dmSol dmAtm ^ 2 = m0 ^ 2 + (dmAtm - dmSol) :=
      Real.sq_sqrt (by nlinarith [sq_nonneg m0])
    have hm2IOSq : f11NeutrinoM2IO m0 dmAtm ^ 2 = m0 ^ 2 + dmAtm :=
      Real.sq_sqrt (by nlinarith [sq_nonneg m0])
    have hLeSol : Real.sqrt dmSol ≤ f11NeutrinoM2NO m0 dmSol :=
      Real.sqrt_le_sqrt (by nlinarith [sq_nonneg m0])
    have hLeAtm : Real.sqrt dmAtm ≤ f11NeutrinoM3NO m0 dmAtm :=
      Real.sqrt_le_sqrt (by nlinarith [sq_nonneg m0])
    have hLeIO1 : Real.sqrt (dmAtm - dmSol) ≤ f11NeutrinoM1IO m0 dmSol dmAtm :=
      Real.sqrt_le_sqrt (by nlinarith [sq_nonneg m0])
    have hLtSep : f11NeutrinoM2NO m0 dmSol < f11NeutrinoM1IO m0 dmSol dmAtm :=
      Real.sqrt_lt_sqrt (by nlinarith [sq_nonneg m0]) (by linarith)
    refine ⟨⟨by linarith, by linarith, ?_⟩, ⟨by linarith, by linarith, ?_⟩, ?_⟩
    · unfold f11NeutrinoSumNO; linarith
    · unfold f11NeutrinoSumIO f11NeutrinoM2IO; unfold f11NeutrinoM3NO at hLeAtm; linarith
    · unfold f11NeutrinoSumNO f11NeutrinoSumIO f11NeutrinoM2IO f11NeutrinoM3NO
      linarith
  have hSolLo : (86 / 10000 : ℝ) < Real.sqrt (749 / 10000000) :=
    f11_lt_sqrt_of_sq_lt (by norm_num) (by norm_num)
  have hSolHi : Real.sqrt (749 / 10000000) < (87 / 10000 : ℝ) :=
    f11_sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)
  have hAtmLo : (501 / 10000 : ℝ) < Real.sqrt (2513 / 1000000) :=
    f11_lt_sqrt_of_sq_lt (by norm_num) (by norm_num)
  have hAtmHi : Real.sqrt (2513 / 1000000) < (502 / 10000 : ℝ) :=
    f11_sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)
  have hDiffLo : (493 / 10000 : ℝ) < Real.sqrt ((2513 / 1000000 : ℝ) - 749 / 10000000) :=
    f11_lt_sqrt_of_sq_lt (by norm_num) (by norm_num)
  have hBrackets :
      (58 / 1000 : ℝ) < f11NeutrinoSumNO 0 (749 / 10000000) (2513 / 1000000) ∧
      f11NeutrinoSumNO 0 (749 / 10000000) (2513 / 1000000) < (60 / 1000 : ℝ) ∧
      (60 / 1000 : ℝ) < (72 / 1000 : ℝ) ∧
      ∀ m0 : ℝ, 0 ≤ m0 →
        (98 / 1000 : ℝ) < f11NeutrinoSumIO m0 (749 / 10000000) (2513 / 1000000) := by
    refine ⟨?_, ?_, by norm_num, ?_⟩
    · unfold f11NeutrinoSumNO f11NeutrinoM2NO f11NeutrinoM3NO
      have h0 : (0 : ℝ) ^ 2 + (749 / 10000000 : ℝ) = 749 / 10000000 := by ring
      have h1 : (0 : ℝ) ^ 2 + (2513 / 1000000 : ℝ) = 2513 / 1000000 := by ring
      rw [h0, h1]
      linarith
    · unfold f11NeutrinoSumNO f11NeutrinoM2NO f11NeutrinoM3NO
      have h0 : (0 : ℝ) ^ 2 + (749 / 10000000 : ℝ) = 749 / 10000000 := by ring
      have h1 : (0 : ℝ) ^ 2 + (2513 / 1000000 : ℝ) = 2513 / 1000000 := by ring
      rw [h0, h1]
      linarith
    · intro m0 hm0
      have hIOGe := (hOrder m0 (749 / 10000000) (2513 / 1000000) hm0 (by norm_num) (by norm_num)).2.1.2.2
      linarith
  exact ⟨hSeesaw, hModBridge, hOrder, hBrackets⟩


/-! ## Section 4 (Headline 4): Effective Majorana Mass `|m_{ββ}|` Triangle Bounds & IO Floor -/

/-- Exact complex effective Majorana neutrinoless double-beta decay amplitude
    `m_{ββ} = c₁₂² c₁₃² m₁ + s₁₂² c₁₃² m₂ e^{iα} + s₁₃² m₃ e^{iβ}`. -/
noncomputable def f11MbbComplex (c12Sq s12Sq c13Sq s13Sq m1 m2 m3 alpha beta : ℝ) : ℂ :=
  ((c12Sq * c13Sq * m1 : ℝ) : ℂ) +
    ((s12Sq * c13Sq * m2 : ℝ) : ℂ) * f11PhaseC alpha +
    ((s13Sq * m3 : ℝ) : ℂ) * f11PhaseC beta

/-- Headline 4 (`F-4`: Neutrinoless Double-Beta Decay `|m_{ββ}|` Triangle Bounds & Inverted-Ordering Floor):
    1. **Exact Triangle Upper & Lower Bounds:** For all nonnegative mixing weights and neutrino
       masses `(c₁₂², s₁₂², c₁₃², s₁₃², m₁, m₂, m₃ ≥ 0)` and arbitrary Majorana phases `α, β : ℝ`,
       proves the sharp upper bound `|m_{ββ}| ≤ c₁₂² c₁₃² m₁ + s₁₂² c₁₃² m₂ + s₁₃² m₃` (attained
       at `α = β = 0`) and all three reverse-triangle lower bounds.
    2. **Strictly Positive Inverted-Ordering Floor:** When `c₁₂² > s₁₂² ≥ 0`, `c₁₃² > 0`, and
       `m_min > 0` (`m₃ = 0, m₁ = m₂ = m_min`), proves
       `0 < c₁₃² (c₁₂² - s₁₂²) m_min ≤ |m_{ββ}^{IO}|` for EVERY `α, β : ℝ`.
    3. **Non-Degenerate NuFIT / PDG 2026 IO Discovery Floor:** At `(s₁₂² = 0.307, c₁₂² = 0.693,
       s₁₃² = 0.02215, c₁₃² = 0.97785, Δm²_sol = 7.49 × 10⁻⁵, Δm²_atm = 2.513 × 10⁻³ eV²)`, proves
       `0.017 eV < |m_{ββ}^{IO}|` for EVERY `m₃ ≥ 0` and EVERY `(α, β)` (and `0.018 eV < |m_{ββ}^{IO}|`
       at `m₃ = 0`), strictly inside LEGEND-1000 / nEXO discovery reach.
    4. **Normal-Ordering Cancellation Contrast:** Whenever `c₁₂² c₁₃² m₁ + s₁₃² m₃ = s₁₂² c₁₃² m₂`,
       choosing `(α, β) = (π, 0)` gives exact destructive interference `|m_{ββ}| = 0`. -/
theorem thm_f11_bn_neutrinoless_double_beta_mbb_bounds :
    (∀ (c12Sq s12Sq c13Sq s13Sq m1 m2 m3 alpha beta : ℝ),
      0 ≤ c12Sq → 0 ≤ s12Sq → 0 ≤ c13Sq → 0 ≤ s13Sq →
      0 ≤ m1 → 0 ≤ m2 → 0 ≤ m3 →
      let a1 := c12Sq * c13Sq * m1
      let a2 := s12Sq * c13Sq * m2
      let a3 := s13Sq * m3
      f11CAbs (f11MbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 alpha beta) ≤ a1 + a2 + a3 ∧
      a1 - a2 - a3 ≤ f11CAbs (f11MbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 alpha beta) ∧
      a2 - a1 - a3 ≤ f11CAbs (f11MbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 alpha beta) ∧
      a3 - a1 - a2 ≤ f11CAbs (f11MbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 alpha beta) ∧
      f11CAbs (f11MbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 0 0) = a1 + a2 + a3) ∧
    (∀ (c12Sq s12Sq c13Sq s13Sq mMin alpha beta : ℝ),
      0 ≤ s12Sq → s12Sq < c12Sq → 0 < c13Sq → 0 ≤ s13Sq → 0 < mMin →
      0 < c13Sq * (c12Sq - s12Sq) * mMin ∧
      c13Sq * (c12Sq - s12Sq) * mMin ≤
        f11CAbs (f11MbbComplex c12Sq s12Sq c13Sq s13Sq mMin mMin 0 alpha beta)) ∧
    (∀ (m3 alpha beta : ℝ), 0 ≤ m3 →
      let m1 := f11NeutrinoM1IO m3 (749 / 10000000) (2513 / 1000000)
      let m2 := f11NeutrinoM2IO m3 (2513 / 1000000)
      (17 / 1000 : ℝ) <
        f11CAbs (f11MbbComplex (693 / 1000) (307 / 1000) (97785 / 100000) (2215 / 100000)
          m1 m2 m3 alpha beta) ∧
      (m3 = 0 →
        (18 / 1000 : ℝ) <
          f11CAbs (f11MbbComplex (693 / 1000) (307 / 1000) (97785 / 100000) (2215 / 100000)
            m1 m2 m3 alpha beta))) ∧
    (∀ (c12Sq s12Sq c13Sq s13Sq m1 m2 m3 : ℝ),
      c12Sq * c13Sq * m1 + s13Sq * m3 = s12Sq * c13Sq * m2 →
      f11MbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 Real.pi 0 = 0 ∧
      f11CAbs (f11MbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 Real.pi 0) = 0) := by
  have hTri : ∀ (c12Sq s12Sq c13Sq s13Sq m1 m2 m3 alpha beta : ℝ),
      0 ≤ c12Sq → 0 ≤ s12Sq → 0 ≤ c13Sq → 0 ≤ s13Sq →
      0 ≤ m1 → 0 ≤ m2 → 0 ≤ m3 →
      let a1 := c12Sq * c13Sq * m1
      let a2 := s12Sq * c13Sq * m2
      let a3 := s13Sq * m3
      f11CAbs (f11MbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 alpha beta) ≤ a1 + a2 + a3 ∧
      a1 - a2 - a3 ≤ f11CAbs (f11MbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 alpha beta) ∧
      a2 - a1 - a3 ≤ f11CAbs (f11MbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 alpha beta) ∧
      a3 - a1 - a2 ≤ f11CAbs (f11MbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 alpha beta) ∧
      f11CAbs (f11MbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 0 0) = a1 + a2 + a3 := by
    intro c12Sq s12Sq c13Sq s13Sq m1 m2 m3 alpha beta hc12 hs12 hc13 hs13 hm1 hm2 hm3 a1 a2 a3
    have ha1 : 0 ≤ a1 := mul_nonneg (mul_nonneg hc12 hc13) hm1
    have ha2 : 0 ≤ a2 := mul_nonneg (mul_nonneg hs12 hc13) hm2
    have ha3 : 0 ≤ a3 := mul_nonneg hs13 hm3
    let z1 : ℂ := (a1 : ℂ)
    let z2 : ℂ := (a2 : ℂ) * f11PhaseC alpha
    let z3 : ℂ := (a3 : ℂ) * f11PhaseC beta
    have hz1 : f11CAbs z1 = a1 := f11CAbs_ofReal ha1
    have hz2 : f11CAbs z2 = a2 := f11CAbs_scale_phase ha2 alpha
    have hz3 : f11CAbs z3 = a3 := f11CAbs_scale_phase ha3 beta
    have hMbbEq : f11MbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 alpha beta = z1 + z2 + z3 := rfl
    have hUb : f11CAbs (z1 + z2 + z3) ≤ a1 + a2 + a3 := by
      have h1 := f11CAbs_add_le (z1 + z2) z3
      have h2 := f11CAbs_add_le z1 z2
      linarith [hz1, hz2, hz3]
    have hLb1 : a1 - a2 - a3 ≤ f11CAbs (z1 + z2 + z3) := by
      have hEq : z1 + z2 + z3 = z1 + (z2 + z3) := by ring
      rw [hEq]
      have hRev := f11CAbs_sub_le_add z1 (z2 + z3)
      have hSum := f11CAbs_add_le z2 z3
      linarith [hz1, hz2, hz3]
    have hLb2 : a2 - a1 - a3 ≤ f11CAbs (z1 + z2 + z3) := by
      have hEq : z1 + z2 + z3 = z2 + (z1 + z3) := by ring
      rw [hEq]
      have hRev := f11CAbs_sub_le_add z2 (z1 + z3)
      have hSum := f11CAbs_add_le z1 z3
      linarith [hz1, hz2, hz3]
    have hLb3 : a3 - a1 - a2 ≤ f11CAbs (z1 + z2 + z3) := by
      have hEq : z1 + z2 + z3 = z3 + (z1 + z2) := by ring
      rw [hEq]
      have hRev := f11CAbs_sub_le_add z3 (z1 + z2)
      have hSum := f11CAbs_add_le z1 z2
      linarith [hz1, hz2, hz3]
    have hAttain : f11CAbs (f11MbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 0 0) = a1 + a2 + a3 := by
      unfold f11MbbComplex
      rw [f11PhaseC_zero, mul_one, mul_one]
      have hCast : ((a1 : ℂ) + (a2 : ℂ) + (a3 : ℂ)) = ((a1 + a2 + a3 : ℝ) : ℂ) := by
        rw [Complex.ofReal_add, Complex.ofReal_add]
      change f11CAbs ((a1 : ℂ) + (a2 : ℂ) + (a3 : ℂ)) = a1 + a2 + a3
      rw [hCast]
      exact f11CAbs_ofReal (by linarith)
    rw [hMbbEq]
    exact ⟨hUb, hLb1, hLb2, hLb3, hAttain⟩
  have hDegIO : ∀ (c12Sq s12Sq c13Sq s13Sq mMin alpha beta : ℝ),
      0 ≤ s12Sq → s12Sq < c12Sq → 0 < c13Sq → 0 ≤ s13Sq → 0 < mMin →
      0 < c13Sq * (c12Sq - s12Sq) * mMin ∧
      c13Sq * (c12Sq - s12Sq) * mMin ≤
        f11CAbs (f11MbbComplex c12Sq s12Sq c13Sq s13Sq mMin mMin 0 alpha beta) := by
    intro c12Sq s12Sq c13Sq s13Sq mMin alpha beta hs12 hDiff hc13 hs13 hmMin
    have hPos : 0 < c13Sq * (c12Sq - s12Sq) * mMin :=
      mul_pos (mul_pos hc13 (by linarith)) hmMin
    have hLb := (hTri c12Sq s12Sq c13Sq s13Sq mMin mMin 0 alpha beta
      (by linarith) hs12 (le_of_lt hc13) hs13 (le_of_lt hmMin) (le_of_lt hmMin) (le_refl 0)).2.1
    refine ⟨hPos, ?_⟩
    linarith
  have hNonDegIO : ∀ (m3 alpha beta : ℝ), 0 ≤ m3 →
      let m1 := f11NeutrinoM1IO m3 (749 / 10000000) (2513 / 1000000)
      let m2 := f11NeutrinoM2IO m3 (2513 / 1000000)
      (17 / 1000 : ℝ) <
        f11CAbs (f11MbbComplex (693 / 1000) (307 / 1000) (97785 / 100000) (2215 / 100000)
          m1 m2 m3 alpha beta) ∧
      (m3 = 0 →
        (18 / 1000 : ℝ) <
          f11CAbs (f11MbbComplex (693 / 1000) (307 / 1000) (97785 / 100000) (2215 / 100000)
            m1 m2 m3 alpha beta)) := by
    intro m3 alpha beta hm3 m1 m2
    have hm1Nonneg : 0 ≤ m1 := Real.sqrt_nonneg _
    have hm2Nonneg : 0 ≤ m2 := Real.sqrt_nonneg _
    have hm1Sq : m1 ^ 2 = m3 ^ 2 + ((2513 / 1000000 : ℝ) - 749 / 10000000) :=
      Real.sq_sqrt (by nlinarith [sq_nonneg m3])
    have hm2Sq : m2 ^ 2 = m3 ^ 2 + (2513 / 1000000 : ℝ) :=
      Real.sq_sqrt (by nlinarith [sq_nonneg m3])
    have hm1Lo : (493 / 10000 : ℝ) < m1 :=
      f11_lt_sqrt_of_sq_lt (by nlinarith [sq_nonneg m3]) (by nlinarith [sq_nonneg m3])
    have hm2GeM1 : m1 ≤ m2 := Real.sqrt_le_sqrt (by linarith)
    have hm3LeM1 : m3 ≤ m1 := by
      have hSqLe : m3 ^ 2 ≤ m1 ^ 2 := by linarith
      by_contra hNot
      have hGt : m1 < m3 := not_le.mp hNot
      nlinarith
    have hDiffLe : m2 - m1 < (76 / 100000 : ℝ) := by
      have hProd : (m2 - m1) * (m2 + m1) = (749 / 10000000 : ℝ) := by
        linear_combination hm2Sq - hm1Sq
      have hSumLo : (986 / 10000 : ℝ) < m2 + m1 := by linarith
      by_contra hNot
      have hGe : (76 / 100000 : ℝ) ≤ m2 - m1 := not_lt.mp hNot
      nlinarith
    have hLb := (hTri (693 / 1000) (307 / 1000) (97785 / 100000) (2215 / 100000)
      m1 m2 m3 alpha beta (by norm_num) (by norm_num) (by norm_num) (by norm_num)
      hm1Nonneg hm2Nonneg hm3).2.1
    refine ⟨?_, ?_⟩
    · nlinarith
    · intro hm3Zero
      subst hm3Zero
      nlinarith
  have hCancelNO : ∀ (c12Sq s12Sq c13Sq s13Sq m1 m2 m3 : ℝ),
      c12Sq * c13Sq * m1 + s13Sq * m3 = s12Sq * c13Sq * m2 →
      f11MbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 Real.pi 0 = 0 ∧
      f11CAbs (f11MbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 Real.pi 0) = 0 := by
    intro c12Sq s12Sq c13Sq s13Sq m1 m2 m3 hEq
    have hZero : f11MbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 Real.pi 0 = 0 := by
      unfold f11MbbComplex
      rw [f11PhaseC_pi, f11PhaseC_zero]
      have hC : ((c12Sq * c13Sq * m1 : ℝ) : ℂ) + ((s13Sq * m3 : ℝ) : ℂ) =
          ((s12Sq * c13Sq * m2 : ℝ) : ℂ) := by
        exact_mod_cast hEq
      linear_combination hC
    exact ⟨hZero, by rw [hZero, f11CAbs_zero]⟩
  exact ⟨hTri, hDegIO, hNonDegIO, hCancelNO⟩


/-! ## Section 5 (Headline 5): `D₄` QCD Lüscher Finite-Volume Pion Shift & `Spin(7)` SMG Gap Stability -/

/-- Exact Lüscher finite-volume pion mass shift envelope
    `C exp(-m_π L) / (m_π L)^{3/2}` written via `(m_π L) √(m_π L)`. -/
noncomputable def f11LuscherShiftBound (C mPi L : ℝ) : ℝ :=
  C * Real.exp (-(mPi * L)) / ((mPi * L) * Real.sqrt (mPi * L))

/-- Perturbative `Spin(7)` mirror-fermion gap `Δ_mirror(g) = Δ₀ - c_g g²`. -/
def f11SmgGap (delta0 cg g : ℝ) : ℝ :=
  delta0 - cg * g ^ 2

/-- Headline 5 (`WP-2` & `WP-6`: `D₄` QCD Finite-Volume Lüscher Monotonicity & `Spin(7)` SMG Gap Stability):
    1. **Exact Lüscher Finite-Volume Pion Shift Envelope:** For all `C > 0`, `m_π > 0`, `0 < L₁ < L₂`:
       - Exact `(m_π L)^{3/2}` square identity `((m_π L) √(m_π L))² = (m_π L)³`,
       - Strict positivity and strict decay `B(L₂) < B(L₁)` (so any `|Δm_π| ≤ B(L₂)` obeys `|Δm_π| < B(L₁)`),
       - Strict exponential ratio bound `B(L₂) / B(L₁) < exp(-m_π (L₂ - L₁))`,
       - Asymptotic vanishing `∀ ε > 0, ∃ L₀ > 0, ∀ L ≥ L₀, B(L) < ε`.
    2. **Exact `Spin(7)` Mirror-Fermion Gap Stability (`Δ₀ = 14`):**
       - Bridges directly to `Vibe.BreakthroughAlgebra` (`H_SMG |Ω_SMG⟩ = -14 |Ω_SMG⟩`,
         `xᵀ (H_SMG + 14 I) x ≥ 0`, and `28 / 28` vanishing Majorana bilinear condensates & traces),
       - Proves `Δ_mirror(g) = Δ₀ - c_g g² > 0 ↔ g² < Δ₀ / c_g` (`0 < c_g`),
       - Proves strict coupling monotonicity `|g₁| < |g₂| → Δ_mirror(g₂) < Δ_mirror(g₁)`,
       - Specializes at `Δ₀ = 14`: `0 < f11SmgGap 14 c_g g ↔ g² < 14 / c_g` and
         `g² ≤ 7 / c_g → 7 ≤ f11SmgGap 14 c_g g`. -/
theorem thm_f11_bn_d4_qcd_finite_volume_and_smg_gap :
    (∀ (C mPi L1 L2 : ℝ), 0 < C → 0 < mPi → 0 < L1 → L1 < L2 →
      ((mPi * L1) * Real.sqrt (mPi * L1)) ^ 2 = (mPi * L1) ^ 3 ∧
      0 < f11LuscherShiftBound C mPi L2 ∧
      f11LuscherShiftBound C mPi L2 < f11LuscherShiftBound C mPi L1 ∧
      f11LuscherShiftBound C mPi L2 / f11LuscherShiftBound C mPi L1 <
        Real.exp (-(mPi * (L2 - L1))) ∧
      (∀ dMpi : ℝ, |dMpi| ≤ f11LuscherShiftBound C mPi L2 →
        |dMpi| < f11LuscherShiftBound C mPi L1)) ∧
    (∀ (C mPi eps : ℝ), 0 < C → 0 < mPi → 0 < eps →
      ∃ L0 : ℝ, 0 < L0 ∧ ∀ L : ℝ, L0 ≤ L → f11LuscherShiftBound C mPi L < eps) ∧
    (∀ (delta0 cg g : ℝ), 0 < cg →
      (0 < f11SmgGap delta0 cg g ↔ g ^ 2 < delta0 / cg)) ∧
    (∀ (delta0 cg g1 g2 : ℝ), 0 < cg → |g1| < |g2| →
      f11SmgGap delta0 cg g2 < f11SmgGap delta0 cg g1) ∧
    (∀ (cg g : ℝ), 0 < cg →
      (0 < f11SmgGap 14 cg g ↔ g ^ 2 < 14 / cg) ∧
      (g ^ 2 ≤ 7 / cg → (7 : ℝ) ≤ f11SmgGap 14 cg g)) ∧
    ((∀ r : Fin 16, sumFin (fun c => smgHam r c * smgGroundState c) = -14 * smgGroundState r) ∧
      (∀ x : Fin 16 → Int, 0 ≤ quadFormFin smgHamShift14 x) ∧
      (∀ a b : Fin 8, a.val < b.val →
        smgBilinearTrace a b = 0 ∧ smgBilinearCondensate a b = 0)) := by
  have hLuscherMono : ∀ (C mPi L1 L2 : ℝ), 0 < C → 0 < mPi → 0 < L1 → L1 < L2 →
      ((mPi * L1) * Real.sqrt (mPi * L1)) ^ 2 = (mPi * L1) ^ 3 ∧
      0 < f11LuscherShiftBound C mPi L2 ∧
      f11LuscherShiftBound C mPi L2 < f11LuscherShiftBound C mPi L1 ∧
      f11LuscherShiftBound C mPi L2 / f11LuscherShiftBound C mPi L1 <
        Real.exp (-(mPi * (L2 - L1))) ∧
      (∀ dMpi : ℝ, |dMpi| ≤ f11LuscherShiftBound C mPi L2 →
        |dMpi| < f11LuscherShiftBound C mPi L1) := by
    intro C mPi L1 L2 hC hmPi hL1 h12
    have hL2 : 0 < L2 := lt_trans hL1 h12
    have hx1 : 0 < mPi * L1 := mul_pos hmPi hL1
    have hx2 : 0 < mPi * L2 := mul_pos hmPi hL2
    have hx12 : mPi * L1 < mPi * L2 := mul_lt_mul_of_pos_left h12 hmPi
    have hs1 : 0 < Real.sqrt (mPi * L1) := Real.sqrt_pos.mpr hx1
    have hs2 : 0 < Real.sqrt (mPi * L2) := Real.sqrt_pos.mpr hx2
    have hs12 : Real.sqrt (mPi * L1) < Real.sqrt (mPi * L2) := Real.sqrt_lt_sqrt (le_of_lt hx1) hx12
    have hDen1 : 0 < (mPi * L1) * Real.sqrt (mPi * L1) := mul_pos hx1 hs1
    have hDen2 : 0 < (mPi * L2) * Real.sqrt (mPi * L2) := mul_pos hx2 hs2
    have hDenLt : (mPi * L1) * Real.sqrt (mPi * L1) < (mPi * L2) * Real.sqrt (mPi * L2) := by
      nlinarith
    have hExpLt : Real.exp (-(mPi * L2)) < Real.exp (-(mPi * L1)) :=
      Real.exp_lt_exp.mpr (by linarith)
    have hSq32 : ((mPi * L1) * Real.sqrt (mPi * L1)) ^ 2 = (mPi * L1) ^ 3 := by
      rw [mul_pow, Real.sq_sqrt (le_of_lt hx1)]
      ring
    have hPos2 : 0 < f11LuscherShiftBound C mPi L2 :=
      div_pos (mul_pos hC (Real.exp_pos _)) hDen2
    have hLt : f11LuscherShiftBound C mPi L2 < f11LuscherShiftBound C mPi L1 := by
      unfold f11LuscherShiftBound
      rw [div_lt_div_iff₀ hDen2 hDen1]
      have hNumLt : C * Real.exp (-(mPi * L2)) < C * Real.exp (-(mPi * L1)) :=
        mul_lt_mul_of_pos_left hExpLt hC
      have hNum2Pos : 0 < C * Real.exp (-(mPi * L2)) := mul_pos hC (Real.exp_pos _)
      nlinarith
    have hRatio : f11LuscherShiftBound C mPi L2 / f11LuscherShiftBound C mPi L1 <
        Real.exp (-(mPi * (L2 - L1))) := by
      unfold f11LuscherShiftBound
      have hCNe : C ≠ 0 := ne_of_gt hC
      have hE1Ne : Real.exp (-(mPi * L1)) ≠ 0 := ne_of_gt (Real.exp_pos _)
      have hD1Ne : (mPi * L1) * Real.sqrt (mPi * L1) ≠ 0 := ne_of_gt hDen1
      have hD2Ne : (mPi * L2) * Real.sqrt (mPi * L2) ≠ 0 := ne_of_gt hDen2
      have hRew : (C * Real.exp (-(mPi * L2)) / ((mPi * L2) * Real.sqrt (mPi * L2))) /
          (C * Real.exp (-(mPi * L1)) / ((mPi * L1) * Real.sqrt (mPi * L1))) =
          (Real.exp (-(mPi * L2)) / Real.exp (-(mPi * L1))) *
            (((mPi * L1) * Real.sqrt (mPi * L1)) / ((mPi * L2) * Real.sqrt (mPi * L2))) := by
        field_simp [hCNe, hE1Ne, hD1Ne, hD2Ne]
      have hExpDiff : Real.exp (-(mPi * L2)) / Real.exp (-(mPi * L1)) =
          Real.exp (-(mPi * (L2 - L1))) := by
        rw [← Real.exp_sub]
        congr 1
        ring
      have hFracLt1 : ((mPi * L1) * Real.sqrt (mPi * L1)) /
          ((mPi * L2) * Real.sqrt (mPi * L2)) < 1 := (div_lt_one hDen2).mpr hDenLt
      have hExpPos : 0 < Real.exp (-(mPi * (L2 - L1))) := Real.exp_pos _
      rw [hRew, hExpDiff]
      nlinarith
    refine ⟨hSq32, hPos2, hLt, hRatio, ?_⟩
    intro dMpi hLe
    exact lt_of_le_of_lt hLe hLt
  have hLuscherVanish : ∀ (C mPi eps : ℝ), 0 < C → 0 < mPi → 0 < eps →
      ∃ L0 : ℝ, 0 < L0 ∧ ∀ L : ℝ, L0 ≤ L → f11LuscherShiftBound C mPi L < eps := by
    intro C mPi eps hC hmPi hEps
    let xCut : ℝ := max 1 (Real.log (C / eps) + 1)
    have hxCutGe1 : 1 ≤ xCut := le_max_left _ _
    have hxCutPos : 0 < xCut := by linarith
    refine ⟨xCut / mPi, div_pos hxCutPos hmPi, ?_⟩
    intro L hL
    have hmPiLGe : xCut ≤ mPi * L := by
      have hMul := mul_le_mul_of_nonneg_left hL (le_of_lt hmPi)
      have hCancel : mPi * (xCut / mPi) = xCut := mul_div_cancel₀ xCut (ne_of_gt hmPi)
      linarith
    have hmPiLGe1 : 1 ≤ mPi * L := le_trans hxCutGe1 hmPiLGe
    have hSqrtGe1 : 1 ≤ Real.sqrt (mPi * L) := by
      have h1 : Real.sqrt 1 = 1 := Real.sqrt_one
      rw [← h1]
      exact Real.sqrt_le_sqrt hmPiLGe1
    have hDenGe1 : 1 ≤ (mPi * L) * Real.sqrt (mPi * L) := by nlinarith
    have hDenPos : 0 < (mPi * L) * Real.sqrt (mPi * L) := by linarith
    have hBoundLe : f11LuscherShiftBound C mPi L ≤ C * Real.exp (-(mPi * L)) := by
      unfold f11LuscherShiftBound
      rw [div_le_iff₀ hDenPos]
      have hNumPos : 0 < C * Real.exp (-(mPi * L)) := mul_pos hC (Real.exp_pos _)
      nlinarith
    have hLogLt : Real.log (C / eps) < mPi * L := by
      have hRight : Real.log (C / eps) + 1 ≤ xCut := le_max_right _ _
      linarith
    have hNegLt : -(mPi * L) < Real.log (eps / C) := by
      have hLog1 : Real.log (C / eps) = Real.log C - Real.log eps :=
        Real.log_div (ne_of_gt hC) (ne_of_gt hEps)
      have hLog2 : Real.log (eps / C) = Real.log eps - Real.log C :=
        Real.log_div (ne_of_gt hEps) (ne_of_gt hC)
      linarith
    have hExpLt : Real.exp (-(mPi * L)) < eps / C := by
      calc Real.exp (-(mPi * L)) < Real.exp (Real.log (eps / C)) := Real.exp_lt_exp.mpr hNegLt
        _ = eps / C := Real.exp_log (div_pos hEps hC)
    have hProdLt : C * Real.exp (-(mPi * L)) < eps := by
      have hMul := mul_lt_mul_of_pos_left hExpLt hC
      have hCancel : C * (eps / C) = eps := mul_div_cancel₀ eps (ne_of_gt hC)
      linarith
    exact lt_of_le_of_lt hBoundLe hProdLt
  have hSmgIff : ∀ (delta0 cg g : ℝ), 0 < cg →
      (0 < f11SmgGap delta0 cg g ↔ g ^ 2 < delta0 / cg) := by
    intro delta0 cg g hCg
    unfold f11SmgGap
    rw [lt_div_iff₀ hCg]
    constructor <;> intro h <;> linarith
  have hSmgMono : ∀ (delta0 cg g1 g2 : ℝ), 0 < cg → |g1| < |g2| →
      f11SmgGap delta0 cg g2 < f11SmgGap delta0 cg g1 := by
    intro delta0 cg g1 g2 hCg hAbs
    have hSqLt : g1 ^ 2 < g2 ^ 2 := by
      have h1 : g1 ^ 2 = |g1| ^ 2 := (sq_abs g1).symm
      have h2 : g2 ^ 2 = |g2| ^ 2 := (sq_abs g2).symm
      have ha1 : 0 ≤ |g1| := abs_nonneg g1
      nlinarith
    unfold f11SmgGap
    nlinarith
  have hSmg14 : ∀ (cg g : ℝ), 0 < cg →
      (0 < f11SmgGap 14 cg g ↔ g ^ 2 < 14 / cg) ∧
      (g ^ 2 ≤ 7 / cg → (7 : ℝ) ≤ f11SmgGap 14 cg g) := by
    intro cg g hCg
    refine ⟨hSmgIff 14 cg g hCg, ?_⟩
    intro hLe
    rw [le_div_iff₀ hCg] at hLe
    unfold f11SmgGap
    linarith
  have hBtBridge :
      (∀ r : Fin 16, sumFin (fun c => smgHam r c * smgGroundState c) = -14 * smgGroundState r) ∧
      (∀ x : Fin 16 → Int, 0 ≤ quadFormFin smgHamShift14 x) ∧
      (∀ a b : Fin 8, a.val < b.val →
        smgBilinearTrace a b = 0 ∧ smgBilinearCondensate a b = 0) :=
    ⟨thm_bt4a_smg_ground_state_and_frustration_free.2.2.1,
     fun x => (thm_bt4a_smg_sos_positivity_and_unique_ground_state x).2.1,
     thm_bt4a_smg_zero_bilinear_contamination_and_condensate⟩
  exact ⟨hLuscherMono, hLuscherVanish, hSmgIff, hSmgMono, hSmg14, hBtBridge⟩


/-! ## Section 6 (Headline 6): Honest Tier-C Flavor, Higgs, Continuum QCD & Chiral Gauge-SMG Boundary -/

/-- Headline 6 (`Phase 11 Track 11E` Honest Tier-C Epistemic Boundary):
    Cleanly separates certified Tier A / Tier B results (dynamical Boltzmann baryogenesis,
    modular `A₄` neutrino phenomenology, `L ≤ 10` `D₄` scaling, and perturbative `Spin(7)` SMG
    gap stability) from four genuine Tier-C open obstructions:
    1. **Absolute Yukawa / Electroweak Scale `v_EW` Underdetermination:** Any `3 × 3` Yukawa
       rescaling `M ↦ c • M` (`c > 0, c ≠ 1`) preserves every dimensionless mass ratio and
       diagonalizing mixing matrix `U` identically while shifting every physical mass `c² λ_i ≠ λ_i`.
    2. **Higgs Electroweak Naturalness (`HasDerivAt` Barbieri-Giudice Tuning):** In the pNGB
       Coleman-Weinberg potential `ξ(α) = (α_+ - α_-) / (2 β)`, `Δ_BG(α_+) ≥ 1 / (2 ξ)` whenever
       `α_+ ≥ β`, forcing `Δ_BG(α_+) > 10` whenever `ξ < 1 / 20`.
    3. **Continuum Physical-Pion QCD Volume Obstruction (`L ≤ 10` vs `L ≥ 48`):** At physical pion
       mass `m_π = 138 MeV` and `a ≤ 0.12 fm`, meeting `m_π L_phys ≥ 4` requires `48 ≤ L`, while
       EVERY lattice up to `L ≤ 10` still obeys `m_π L_phys < 9 / 10 < 4`.
    4. **Global `ΔB ≠ 0` Sphaleron & Continuum Chiral Gauge-SMG Boundary:** Charge-conserving
       unitary dynamics keeps `Tr(ρ_t Q) = 0` for all `t`, separating local domain separation from
       bare-`U` global `ΔB ≠ 0` conversion, while `Spin(7)` mirror-gap stability is certified on
       `g² < 14 / c_g` (`Δ₀ = 14`), leaving a sign-problem-free 4D continuum chiral gauge-SMG proof
       honestly Tier C open. -/
theorem thm_f11_bn_tier_c_flavor_higgs_and_smg_boundary :
    (∀ (M U : Matrix (Fin 3) (Fin 3) ℂ) (lam : Fin 3 → ℝ) (c : ℝ),
      0 < c →
      Uᴴ * (Mᴴ * M) * U = Matrix.diagonal (fun i => (lam i : ℂ)) →
      let Mc : Matrix (Fin 3) (Fin 3) ℂ := (c : ℂ) • M
      Mc.det = (c : ℂ) ^ 3 * M.det ∧
      Mcᴴ * Mc = ((c ^ 2 : ℝ) : ℂ) • (Mᴴ * M) ∧
      Uᴴ * (Mcᴴ * Mc) * U = Matrix.diagonal (fun i => ((c ^ 2 * lam i : ℝ) : ℂ)) ∧
      (∀ i j : Fin 3, lam j ≠ 0 → (c ^ 2 * lam i) / (c ^ 2 * lam j) = lam i / lam j) ∧
      (∀ i : Fin 3, lam i ≠ 0 → c ≠ 1 → c ^ 2 * lam i ≠ lam i)) ∧
    (∀ (alphaPlus alphaMinus beta : ℝ),
      0 < beta → 0 < alphaPlus - alphaMinus → alphaPlus - alphaMinus < 2 * beta →
      let alpha := alphaPlus - alphaMinus
      let xi := alpha / (2 * beta)
      0 < xi ∧ xi < 1 ∧
      HasDerivAt (fun aPlus : ℝ => (aPlus - alphaMinus) / (2 * beta)) (1 / (2 * beta)) alphaPlus ∧
      (beta ≤ alphaPlus →
        1 / (2 * xi) ≤ |(alphaPlus / xi) * (1 / (2 * beta))| ∧
        (xi < 1 / 20 → (10 : ℝ) < |(alphaPlus / xi) * (1 / (2 * beta))|))) ∧
    ((∀ (aFm : ℝ) (L : ℕ), aFm ≤ 12 / 100 →
        4 ≤ Vibe.Frontier10.f10SqMpiL 138 aFm L → 48 ≤ L) ∧
      (∀ (aFm : ℝ) (L : ℕ), 0 < aFm → aFm ≤ 12 / 100 → L ≤ 10 →
        0 ≤ Vibe.Frontier10.f10SqMpiL 138 aFm L ∧
        Vibe.Frontier10.f10SqMpiL 138 aFm L < 9 / 10)) ∧
    ((∀ (n t : ℕ) (U Udag rho0 Q : Matrix (Fin n) (Fin n) ℂ),
        Udag * U = 1 →
        U * Q = Q * U →
        Matrix.trace (rho0 * Q) = 0 →
        Matrix.trace (U ^ t * rho0 * Udag ^ t * Q) = 0) ∧
      (∀ (cg g : ℝ), 0 < cg →
        (0 < f11SmgGap 14 cg g ↔ g ^ 2 < 14 / cg))) := by
  have hMF := Vibe.Frontier10.thm_f10_mf_tier_c_honest_boundary
  have hSQ := Vibe.Frontier10.thm_f10_sq_tier_c_continuum_qcd_and_ab_initio_nuclei_boundary
  have hBg : ∀ (alphaPlus alphaMinus beta : ℝ),
      0 < beta → 0 < alphaPlus - alphaMinus → alphaPlus - alphaMinus < 2 * beta →
      let alpha := alphaPlus - alphaMinus
      let xi := alpha / (2 * beta)
      0 < xi ∧ xi < 1 ∧
      HasDerivAt (fun aPlus : ℝ => (aPlus - alphaMinus) / (2 * beta)) (1 / (2 * beta)) alphaPlus ∧
      (beta ≤ alphaPlus →
        1 / (2 * xi) ≤ |(alphaPlus / xi) * (1 / (2 * beta))| ∧
        (xi < 1 / 20 → (10 : ℝ) < |(alphaPlus / xi) * (1 / (2 * beta))|)) := by
    intro alphaPlus alphaMinus beta hB hP hLt
    have h := hMF.2.2.1 alphaPlus alphaMinus beta hB hP hLt
    exact ⟨h.1, h.2.1, h.2.2.2.2.1, h.2.2.2.2.2.2⟩
  have hL10 : ∀ (aFm : ℝ) (L : ℕ), 0 < aFm → aFm ≤ 12 / 100 → L ≤ 10 →
      0 ≤ Vibe.Frontier10.f10SqMpiL 138 aFm L ∧
      Vibe.Frontier10.f10SqMpiL 138 aFm L < 9 / 10 := by
    intro aFm L haPos haHi hL10
    unfold Vibe.Frontier10.f10SqMpiL
    have hL10R : (L : ℝ) ≤ 10 := by exact_mod_cast hL10
    have hLNonneg : (0 : ℝ) ≤ (L : ℝ) := Nat.cast_nonneg L
    have hCoeffNonneg : (0 : ℝ) ≤ (138 * aFm / (19732698 / 100000 : ℝ)) :=
      div_nonneg (by linarith) (by norm_num)
    have hCoeffLe :
        (138 * aFm / (19732698 / 100000 : ℝ)) ≤
          (138 * (12 / 100 : ℝ) / (19732698 / 100000 : ℝ)) := by
      linarith
    have hMulLe :
        (138 * aFm / (19732698 / 100000 : ℝ)) * (L : ℝ) ≤
          (138 * (12 / 100 : ℝ) / (19732698 / 100000 : ℝ)) * (L : ℝ) :=
      mul_le_mul_of_nonneg_right hCoeffLe hLNonneg
    exact ⟨mul_nonneg hCoeffNonneg hLNonneg, by linarith⟩
  have hSmgWin : ∀ (cg g : ℝ), 0 < cg → (0 < f11SmgGap 14 cg g ↔ g ^ 2 < 14 / cg) :=
    fun cg g hCg => (thm_f11_bn_d4_qcd_finite_volume_and_smg_gap.2.2.2.2.1 cg g hCg).1
  exact ⟨hMF.2.1, hBg, ⟨hSQ.1, hL10⟩, ⟨hMF.2.2.2, hSmgWin⟩⟩

end Frontier11
end Vibe

end
