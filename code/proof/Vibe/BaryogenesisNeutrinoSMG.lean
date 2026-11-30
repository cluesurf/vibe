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
public import Vibe.DynSMGAndQCD
public import Vibe.ModularFlavorHiggs

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Dynamical Baryogenesis, Modular `A₄` Neutrinos, 3D FCC / `D₄` Finite-Volume Scaling & Perturbative `Spin(7)` SMG

Lean `4.35.0` + Mathlib `v4.35.0` formalization extending `Vibe.BreakthroughAlgebra`,
`Vibe.ModularFlavorHiggs`, and `Vibe.DynSMGAndQCD` with six machine-checked
headline theorems underpinning the pure-Rust deterministic multi-core engine
(`code/compute/physics/baryo-neutrino-smg-rust/`) and standalone fail-closed TypeScript
verifier (`test/verify/baryogenesis-neutrino-smg.ts`).

## Honest Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below; zero unproved placeholders, zero custom
  postulates, zero kernel-bypass tactics, zero classical-open pollution):**
  1. `Vibe.BaryogenesisNeutrinoSMG.thm_bns_sakharov_boltzmann_quench_positivity`:
     Exact 1-step recurrence and `k`-step closed-form solution
     `Y_k = (eps_CP * d_neq / w) * (1 - (1 - w)^k)` for the constant-rate linear washout-source
     recurrence `Y_{t+1} = (1 - w) Y_t + eps_CP * d_neq` (`0 < w < 1`, `Y_0 = 0`), its
     3-factor constant-rate form `bnsBoltzmannSeq3`, strict positivity `Y_t > 0` for all `t ≥ 1`,
     explicit washout ceiling `Y_t < eps_CP * d_neq / w`, strict monotone approach
     `Y_t < Y_{t+1}`, exact fixed-point equilibrium, AND direct operator-level invocation of
     finite-dimensional unitary quantum Sakharov negative controls (`C`-symmetry vanishing,
     stationary-state equilibrium vanishing, and global charge conservation via
     `Vibe.ModularFlavorHiggs.thm_mf_sakharov_unitary_negative_controls`).
  2. `Vibe.BaryogenesisNeutrinoSMG.thm_bns_local_domain_asymmetry_with_global_q0`:
     Proves unconditionally that on a partitioned bipartite domain `D_+ ⊔ D_-`, arbitrary-dimension
     global-`Q`-conserving unitary evolution preserves `Q(D_+) + Q(D_-) = 0` at every step `t`, AND
     constructs explicit global-`Q`-conserving unitary domain-wall rotations and wall-swap operators
     on `Fin 4` demonstrating strict compatibility between global neutrality `Q(D_+) + Q(D_-) = 0`
     and arbitrary nonzero local domain asymmetry `Q(D_+) = +Δ > 0`, `Q(D_-) = -Δ < 0`.
  3. `Vibe.BaryogenesisNeutrinoSMG.thm_bns_modular_a4_seesaw_neutrino_ordering`:
     Proves exact arbitrary-dimension Type-I seesaw complex symmetry
     `(M_ν)ᵀ = M_ν` for `M_ν = -M_Dᵀ M_R⁻¹ M_D` (including `M_Rᵀ = M_R → (M_R⁻¹)ᵀ = M_R⁻¹`), exact
     inverse-scale law `M_ν(c M_R) = c⁻¹ M_ν(M_R)`, exact Eisenstein `τ = ω` modular `A₄` bridge,
     exact Normal Ordering vs Inverted Ordering mass-squared splitting identities and mass-sum lower
     bounds (`∑ m_i(NO) ≥ √Δm²_sol + √Δm²_atm`), strict separation `∑ m_ν(NO) < ∑ m_ν(IO)` for all
     `m_0 ≥ 0` when `2 Δm²_sol < Δm²_atm`, and exact NuFIT 6.0 / PDG 2026 + DESI DR1 (`0.072 eV`)
     and DESI DR2 `ΛCDM` (`0.064 eV`, relaxing to `0.163 eV` in `w₀w_aCDM`) rational brackets
     (`0.058 < ∑ m_ν(NO, 0) < 0.060 < 0.064 < 0.072 < 0.098 < ∑ m_ν(IO, m_0)` using NuFIT 6.0 IO
     `Δm²_atm = 2.484 × 10⁻³ eV²`).
  4. `Vibe.BaryogenesisNeutrinoSMG.thm_bns_neutrinoless_double_beta_mbb_bounds`:
     Proves exact complex triangle-inequality upper and lower bounds on the effective Majorana mass
     `|m_{ββ}| = |c₁₂² c₁₃² m₁ + s₁₂² c₁₃² m₂ e^{iα} + s₁₃² m₃ e^{iβ}|`, exact phase attainment at
     `(α, β) = (0, 0)`, strictly positive degenerate inverted-ordering floor
     `|m_{ββ}^{IO}| ≥ c₁₃² (c₁₂² - s₁₂²) m_min > 0` for `c₁₂² > s₁₂²`, universal non-degenerate
     NuFIT 6.0 / PDG 2026 IO floor `|m_{ββ}^{IO}| > 0.017 eV` for EVERY `m₃ ≥ 0` (`> 0.018 eV` at
     `m₃ = 0`, using IO `Δm²_atm = 2.484 × 10⁻³ eV²`), contrasted with exact Normal Ordering
     Majorana cancellation `|m_{ββ}| = 0` at `(α, β) = (π, 0)`.
  5. `Vibe.BaryogenesisNeutrinoSMG.thm_bns_d4_qcd_finite_volume_and_smg_gap`:
     Proves strict volume-decay monotonicity `L₁ < L₂ → B(L₂) < B(L₁)`, exponential ratio
     suppression `B(L₂) / B(L₁) < exp(-m_π (L₂ - L₁))`, and asymptotic vanishing `B(L) → 0` for the
     Lüscher finite-volume pion mass shift envelope `B(L) = C exp(-m_π L) / (m_π L)^{3/2}`, paired
     with the exact perturbative `Spin(7)` parity-channel gap bound
     `Δ_mirror(g) = Δ₀ - c_g g² > 0 ↔ g² < Δ₀ / c_g` for `H_eff(g) = H_SMG - c_g g² P_odd`
     (machine-checking `[H_SMG, P_odd] = 0` directly on `Vibe.BreakthroughAlgebra.smgHam` anchored
     to `Δ₀ = 14` and `28 / 28` vanishing Majorana bilinears; explicitly a perturbative channel-shift
     model and NOT a dynamical 4D `SU(2)_L` Monte Carlo measurement).
  6. `Vibe.BaryogenesisNeutrinoSMG.thm_bns_tier_c_flavor_higgs_and_smg_boundary`:
     Formal honest Tier-C boundary separating dynamical Boltzmann baryogenesis, modular `A₄`
     neutrino phenomenology, 3D FCC free-scalar scaling, and the perturbative `Spin(7)` channel-shift
     gap bound from deriving the absolute Yukawa scale `v_EW` (`3 × 3` scale invariance), Higgs
     electroweak naturalness (`HasDerivAt` Barbieri-Giudice bound `Δ_BG ≥ 1 / (2 ξ)`), `L ≥ 48`
     physical-pion continuum QCD (proving `L ≤ 10` still obeys `m_π L_phys < 9 / 10 < 4`), global
     `ΔB ≠ 0` sphaleron conversion from bare `U`, and a sign-problem-free continuum 4D chiral
     gauge-SMG proof.

- **Tier B (Deterministic Multi-Core Rust Engine & Independent TS Verification):**
  - Live GL-IRK4 nonequilibrium Boltzmann leptogenesis (`z ∈ [0.1, 100]`, Casas-Ibarra root-finding
    existence witnesses at DESI-DR2-safe `m₁ = 0.002 eV`, `∑ m_ν ≈ 0.061 eV < 0.064 eV`), all 3
    dynamical Sakharov negative controls (including equilibrium-pinned ODE RHS, high-`K` washout
    suppression, and `a_sph = 0` sphaleron-off conversion), global-`Q = 0` 2-domain unitary
    separation witness, full fundamental-domain (`Re(τ) ∈ [-0.5, +0.5]`) modular `Γ₃ = A₄` Type-I
    seesaw NO & IO fits (with IO honestly flagged model-excluded by NuFIT + DESI) + `m_{ββ}`
    KamLAND-Zen 800 / LEGEND-1000 / nEXO bands, 3D FCC free-scalar lattice Green's-function
    finite-volume Lüscher/Cornell scaling benchmark paired with 4D `D₄` torus geometry counts
    (`L = 4, 6, 8` smoke; `4, 6, 8, 10` full), and perturbative `Spin(7)` parity-channel gap scan +
    deterministic smooth `SU(2)_L` background gauge test & exact chiral block-diagonal symmetry
    check live in `code/compute/physics/baryo-neutrino-smg-rust/` and are independently audited
    in `test/verify/baryogenesis-neutrino-smg.ts`.

- **Tier C (Explicitly Open Frontiers: Zero Overclaims):**
  - Deriving `v_EW`, Higgs naturalness, dynamical 4D `D₄` QCD Wilson loops/pion correlators and
    `L ≥ 48` physical-pion `N_f = 2 + 1 + 1` continuum QCD, bare-`U` global `ΔB ≠ 0` sphaleron
    conversion, and a sign-problem-free dynamical 4D `SU(2)_L` continuum chiral gauge-SMG proof
    directly from bare `U` remain open research frontiers.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace BaryogenesisNeutrinoSMG

open Matrix

/-! ## Section 0: Elementary Power, Complex Phase, Modulus & Matrix Helpers -/

private theorem bns_pow_lt_one {r : ℝ} (hr0 : 0 < r) (hr1 : r < 1) :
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

private theorem bns_transpose_neg {n : ℕ} (A : Matrix (Fin n) (Fin n) ℂ) :
    (-A)ᵀ = -(Aᵀ) := by
  ext i j
  simp [Matrix.transpose_apply, Matrix.neg_apply]

/-- Unit-modulus complex phase `e^{i θ} = Complex.exp (θ * I)`. -/
noncomputable def bnsPhaseC (θ : ℝ) : ℂ :=
  Complex.exp ((θ : ℂ) * Complex.I)

/-- Euclidean modulus `|z| = √(normSq z)` on `ℂ`. -/
noncomputable def bnsCAbs (z : ℂ) : ℝ :=
  Real.sqrt (Complex.normSq z)

private theorem bnsPhaseC_eq (θ : ℝ) :
    bnsPhaseC θ = (Real.cos θ : ℂ) + (Real.sin θ : ℂ) * Complex.I := by
  unfold bnsPhaseC
  rw [Complex.exp_mul_I, ← Complex.ofReal_cos, ← Complex.ofReal_sin]

private theorem bnsPhaseC_re (θ : ℝ) : (bnsPhaseC θ).re = Real.cos θ := by
  rw [bnsPhaseC_eq]
  simp only [Complex.add_re, Complex.mul_re, Complex.ofReal_re, Complex.ofReal_im,
    Complex.I_re, Complex.I_im]
  ring

private theorem bnsPhaseC_im (θ : ℝ) : (bnsPhaseC θ).im = Real.sin θ := by
  rw [bnsPhaseC_eq]
  simp only [Complex.add_im, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im,
    Complex.I_re, Complex.I_im]
  ring

private theorem bnsPhaseC_zero : bnsPhaseC 0 = 1 := by
  unfold bnsPhaseC
  simp

private theorem bnsPhaseC_pi : bnsPhaseC Real.pi = -1 := by
  unfold bnsPhaseC
  exact Complex.exp_pi_mul_I

private theorem bnsCAbs_nonneg (z : ℂ) : 0 ≤ bnsCAbs z :=
  Real.sqrt_nonneg (Complex.normSq z)

private theorem bnsCAbs_sq (z : ℂ) : bnsCAbs z ^ 2 = Complex.normSq z :=
  Real.sq_sqrt (Complex.normSq_nonneg z)

private theorem bnsCAbs_zero : bnsCAbs 0 = 0 := by
  unfold bnsCAbs
  simp [Complex.normSq_apply]

private theorem bnsCAbs_ofReal {r : ℝ} (hr : 0 ≤ r) : bnsCAbs (r : ℂ) = r := by
  unfold bnsCAbs
  have hSq : Complex.normSq (r : ℂ) = r ^ 2 := by
    rw [Complex.normSq_apply]
    simp only [Complex.ofReal_re, Complex.ofReal_im]
    ring
  rw [hSq, Real.sqrt_sq hr]

private theorem bnsCAbs_scale_phase {r : ℝ} (hr : 0 ≤ r) (φ : ℝ) :
    bnsCAbs ((r : ℂ) * bnsPhaseC φ) = r := by
  unfold bnsCAbs
  have hSq : Complex.normSq ((r : ℂ) * bnsPhaseC φ) = r ^ 2 := by
    rw [Complex.normSq_apply]
    simp only [Complex.mul_re, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im,
      bnsPhaseC_re, bnsPhaseC_im]
    have hCS := Real.cos_sq_add_sin_sq φ
    linear_combination r ^ 2 * hCS
  rw [hSq, Real.sqrt_sq hr]

private theorem bnsCAbs_add_le (z w : ℂ) :
    bnsCAbs (z + w) ≤ bnsCAbs z + bnsCAbs w := by
  have hExp : Complex.normSq (z + w) =
      Complex.normSq z + Complex.normSq w + 2 * (z.re * w.re + z.im * w.im) := by
    simp only [Complex.normSq_apply, Complex.add_re, Complex.add_im]
    ring
  have hCS : (z.re * w.re + z.im * w.im) ^ 2 ≤ Complex.normSq z * Complex.normSq w := by
    simp only [Complex.normSq_apply]
    nlinarith [sq_nonneg (z.re * w.im - z.im * w.re)]
  have hProdSq : (bnsCAbs z * bnsCAbs w) ^ 2 = Complex.normSq z * Complex.normSq w := by
    rw [mul_pow, bnsCAbs_sq, bnsCAbs_sq]
  have hDotLe : z.re * w.re + z.im * w.im ≤ bnsCAbs z * bnsCAbs w := by
    have hProdNonneg : 0 ≤ bnsCAbs z * bnsCAbs w :=
      mul_nonneg (bnsCAbs_nonneg z) (bnsCAbs_nonneg w)
    by_contra hNot
    have hGt : bnsCAbs z * bnsCAbs w < z.re * w.re + z.im * w.im := not_le.mp hNot
    nlinarith
  have hSqLe : bnsCAbs (z + w) ^ 2 ≤ (bnsCAbs z + bnsCAbs w) ^ 2 := by
    rw [bnsCAbs_sq, hExp]
    have hz := bnsCAbs_sq z
    have hw := bnsCAbs_sq w
    nlinarith
  have hSumNonneg : 0 ≤ bnsCAbs z + bnsCAbs w :=
    add_nonneg (bnsCAbs_nonneg z) (bnsCAbs_nonneg w)
  have hResNonneg : 0 ≤ bnsCAbs (z + w) := bnsCAbs_nonneg (z + w)
  by_contra hNot
  have hGt : bnsCAbs z + bnsCAbs w < bnsCAbs (z + w) := not_le.mp hNot
  nlinarith

private theorem bnsCAbs_sub_le_add (z w : ℂ) :
    bnsCAbs z - bnsCAbs w ≤ bnsCAbs (z + w) := by
  have hExp : Complex.normSq (z + w) =
      Complex.normSq z + Complex.normSq w + 2 * (z.re * w.re + z.im * w.im) := by
    simp only [Complex.normSq_apply, Complex.add_re, Complex.add_im]
    ring
  have hCS : (z.re * w.re + z.im * w.im) ^ 2 ≤ Complex.normSq z * Complex.normSq w := by
    simp only [Complex.normSq_apply]
    nlinarith [sq_nonneg (z.re * w.im - z.im * w.re)]
  have hProdSq : (bnsCAbs z * bnsCAbs w) ^ 2 = Complex.normSq z * Complex.normSq w := by
    rw [mul_pow, bnsCAbs_sq, bnsCAbs_sq]
  have hDotGe : -(bnsCAbs z * bnsCAbs w) ≤ z.re * w.re + z.im * w.im := by
    have hProdNonneg : 0 ≤ bnsCAbs z * bnsCAbs w :=
      mul_nonneg (bnsCAbs_nonneg z) (bnsCAbs_nonneg w)
    by_contra hNot
    have hLt : z.re * w.re + z.im * w.im < -(bnsCAbs z * bnsCAbs w) := not_le.mp hNot
    nlinarith
  have hSqGe : (bnsCAbs z - bnsCAbs w) ^ 2 ≤ bnsCAbs (z + w) ^ 2 := by
    rw [bnsCAbs_sq, hExp]
    have hz := bnsCAbs_sq z
    have hw := bnsCAbs_sq w
    nlinarith
  have hResNonneg : 0 ≤ bnsCAbs (z + w) := bnsCAbs_nonneg (z + w)
  by_contra hNot
  have hGt : bnsCAbs (z + w) < bnsCAbs z - bnsCAbs w := not_le.mp hNot
  nlinarith

private theorem bns_lt_sqrt_of_sq_lt {a b : ℝ} (hb : 0 ≤ b) (h : a ^ 2 < b) :
    a < Real.sqrt b := by
  by_contra hNot
  have hLe : Real.sqrt b ≤ a := not_lt.mp hNot
  have h0 : 0 ≤ Real.sqrt b := Real.sqrt_nonneg b
  have hSq : (Real.sqrt b) ^ 2 = b := Real.sq_sqrt hb
  nlinarith

private theorem bns_sqrt_lt_of_lt_sq {a b : ℝ} (ha : 0 ≤ a) (hb : 0 ≤ b) (h : a < b ^ 2) :
    Real.sqrt a < b := by
  by_contra hNot
  have hLe : b ≤ Real.sqrt a := not_lt.mp hNot
  have hSq : (Real.sqrt a) ^ 2 = a := Real.sq_sqrt ha
  nlinarith


/-! ## Section 1 (Headline 1): Constant-Rate Linear Washout Recurrence & Unitary Quantum Sakharov Controls -/

/-- Exact discrete constant-rate linear washout-source recurrence solving
    `Y_0 = 0`, `Y_{t+1} = (1 - w) Y_t + eps_CP * d_neq`. -/
def bnsBoltzmannSeq (w epsCP dNeq : ℝ) : ℕ → ℝ
  | 0 => 0
  | t + 1 => (1 - w) * bnsBoltzmannSeq w epsCP dNeq t + epsCP * dNeq

/-- Three-factor constant-rate linear washout recurrence with explicit scalar baryon-violation
    coupling `bViol`: `Y_{t+1} = (1 - w) Y_t + (bViol * eps_CP) * d_neq`.
    Paired below with the genuine operator-level unitary quantum Sakharov negative controls
    from `Vibe.ModularFlavorHiggs.thm_mf_sakharov_unitary_negative_controls`. -/
def bnsBoltzmannSeq3 (w bViol epsCP dNeq : ℝ) (t : ℕ) : ℝ :=
  bnsBoltzmannSeq w (bViol * epsCP) dNeq t

private theorem bns_boltzmann_closed_form (w epsCP dNeq : ℝ) (hw : w ≠ 0) :
    ∀ k : ℕ, bnsBoltzmannSeq w epsCP dNeq k = (epsCP * dNeq / w) * (1 - (1 - w) ^ k) := by
  intro k
  induction k with
  | zero =>
    simp only [bnsBoltzmannSeq, pow_zero, sub_self, mul_zero]
  | succ m ih =>
    simp only [bnsBoltzmannSeq]
    rw [ih, pow_succ]
    field_simp [hw]
    ring

/-- Headline 1 (Constant-Rate Linear Washout-Source Positivity & Operator-Level Unitary Quantum Sakharov Controls):
    1. **Exact 1-Step Recurrence & `k`-Step Closed Form:** For the constant-rate linear washout
       recurrence `Y_{t+1} = (1 - w) Y_t + eps_CP * d_neq` (`Y_0 = 0`), proves for all `w ≠ 0` and
       every `k : ℕ`, `Y_k = (eps_CP * d_neq / w) * (1 - (1 - w)^k)` with exact fixed point
       `(1 - w) * (eps_CP * d_neq / w) + eps_CP * d_neq = eps_CP * d_neq / w`.
    2. **Constant-Rate Recurrence Zeroing:** If `eps_CP = 0` OR `d_neq = 0`, then `Y_t = 0` for
       every `t : ℕ`; and in `bnsBoltzmannSeq3 w bViol epsCP dNeq`, if ANY ONE of `bViol = 0`,
       `eps_CP = 0`, or `d_neq = 0` holds, then `Y_t = 0` for all `t : ℕ`.
    3. **Strict Positivity, Washout Ceiling & Strict Monotonicity:** Whenever `0 < w < 1`,
       `0 < eps_CP`, and `0 < d_neq`, every beat `t ≥ 1` has `0 < Y_t < eps_CP * d_neq / w`,
       every `t : ℕ` satisfies `Y_t ≤ eps_CP * d_neq / w`, and `Y_t < Y_{t+1}` strictly.
    4. **Operator-Level Finite-Dimensional Unitary Quantum Sakharov Negative Controls:** Invokes
       `Vibe.ModularFlavorHiggs.thm_mf_sakharov_unitary_negative_controls` directly on arbitrary
       `Matrix (Fin n) (Fin n) ℂ` for every `n, t : ℕ`:
       (a) `C`-symmetry control (`C² = 1, [U, C] = 0, [U†, C] = 0, C ρ₀ C = ρ₀, C O_C C = -O_C`
           forces `Tr(U^t ρ₀ (U†)^t O_C) = 0`),
       (b) Equilibrium / stationary-state control (`U U† = 1, [U, ρ₀] = 0, Tr(ρ₀ O_C) = 0` forces
           `U^t ρ₀ (U†)^t = ρ₀` and `Tr(U^t ρ₀ (U†)^t O_C) = 0`),
       (c) Global charge conservation (`U† U = 1, [U, Q] = 0` forces
           `Tr(U^t ρ₀ (U†)^t Q) = Tr(ρ₀ Q)`). -/
theorem thm_bns_sakharov_boltzmann_quench_positivity :
    (∀ (w epsCP dNeq : ℝ) (t : ℕ),
      bnsBoltzmannSeq w epsCP dNeq 0 = 0 ∧
      bnsBoltzmannSeq w epsCP dNeq (t + 1) =
        (1 - w) * bnsBoltzmannSeq w epsCP dNeq t + epsCP * dNeq) ∧
    (∀ (w epsCP dNeq : ℝ), w ≠ 0 →
      (∀ k : ℕ, bnsBoltzmannSeq w epsCP dNeq k = (epsCP * dNeq / w) * (1 - (1 - w) ^ k)) ∧
      (1 - w) * (epsCP * dNeq / w) + epsCP * dNeq = epsCP * dNeq / w) ∧
    (∀ (w epsCP dNeq : ℝ), (epsCP = 0 ∨ dNeq = 0) →
      ∀ t : ℕ, bnsBoltzmannSeq w epsCP dNeq t = 0) ∧
    (∀ (w bViol epsCP dNeq : ℝ), (bViol = 0 ∨ epsCP = 0 ∨ dNeq = 0) →
      ∀ t : ℕ, bnsBoltzmannSeq3 w bViol epsCP dNeq t = 0) ∧
    (∀ (w epsCP dNeq : ℝ), 0 < w → w < 1 → 0 < epsCP → 0 < dNeq →
      (∀ t : ℕ, 0 < t → 0 < bnsBoltzmannSeq w epsCP dNeq t) ∧
      (∀ t : ℕ, bnsBoltzmannSeq w epsCP dNeq t < epsCP * dNeq / w ∧
        bnsBoltzmannSeq w epsCP dNeq t ≤ epsCP * dNeq / w) ∧
      (∀ t : ℕ, bnsBoltzmannSeq w epsCP dNeq t < bnsBoltzmannSeq w epsCP dNeq (t + 1))) ∧
    ((∀ (n t : ℕ) (U Udag C rho0 OC : Matrix (Fin n) (Fin n) ℂ),
        C * C = 1 →
        U * C = C * U →
        Udag * C = C * Udag →
        C * rho0 * C = rho0 →
        C * OC * C = -OC →
        Matrix.trace (U ^ t * rho0 * Udag ^ t * OC) = 0) ∧
      (∀ (n t : ℕ) (U Udag rho0 OC : Matrix (Fin n) (Fin n) ℂ),
        U * Udag = 1 →
        U * rho0 = rho0 * U →
        Matrix.trace (rho0 * OC) = 0 →
        U ^ t * rho0 * Udag ^ t = rho0 ∧
        Matrix.trace (U ^ t * rho0 * Udag ^ t * OC) = 0) ∧
      (∀ (n t : ℕ) (U Udag rho0 Q : Matrix (Fin n) (Fin n) ℂ),
        Udag * U = 1 →
        U * Q = Q * U →
        Matrix.trace (U ^ t * rho0 * Udag ^ t * Q) = Matrix.trace (rho0 * Q))) := by
  have hZero2 : ∀ (w epsCP dNeq : ℝ), (epsCP = 0 ∨ dNeq = 0) →
      ∀ t : ℕ, bnsBoltzmannSeq w epsCP dNeq t = 0 := by
    intro w epsCP dNeq hOr t
    induction t with
    | zero => simp [bnsBoltzmannSeq]
    | succ m ih =>
      simp only [bnsBoltzmannSeq, ih]
      rcases hOr with rfl | rfl <;> ring
  have hUnitarySakharov := Vibe.ModularFlavorHiggs.thm_mf_sakharov_unitary_negative_controls
  refine ⟨?_, ?_, hZero2, ?_, ?_, ⟨hUnitarySakharov.1, hUnitarySakharov.2.1, hUnitarySakharov.2.2.2⟩⟩
  · intro w epsCP dNeq t
    exact ⟨rfl, rfl⟩
  · intro w epsCP dNeq hw
    refine ⟨bns_boltzmann_closed_form w epsCP dNeq hw, ?_⟩
    field_simp [hw]
    ring
  · intro w bViol epsCP dNeq hOr t
    unfold bnsBoltzmannSeq3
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
      rw [bns_boltzmann_closed_form w epsCP dNeq hwNe t]
      have hPowLt : (1 - w) ^ t < 1 := bns_pow_lt_one h1mw0 h1mw1 t ht
      exact mul_pos hCeilPos (by linarith)
    · intro t
      rw [bns_boltzmann_closed_form w epsCP dNeq hwNe t]
      have hPowPos : 0 < (1 - w) ^ t := pow_pos h1mw0 t
      have hLt : (epsCP * dNeq / w) * (1 - (1 - w) ^ t) < epsCP * dNeq / w := by nlinarith
      exact ⟨hLt, le_of_lt hLt⟩
    · intro t
      have hDiff : bnsBoltzmannSeq w epsCP dNeq (t + 1) - bnsBoltzmannSeq w epsCP dNeq t =
          epsCP * dNeq * (1 - w) ^ t := by
        rw [bns_boltzmann_closed_form w epsCP dNeq hwNe (t + 1),
            bns_boltzmann_closed_form w epsCP dNeq hwNe t, pow_succ]
        field_simp [hwNe]
        ring
      have hStepPos : 0 < epsCP * dNeq * (1 - w) ^ t :=
        mul_pos (mul_pos hEps hNeq) (pow_pos h1mw0 t)
      linarith


/-! ## Section 2 (Headline 2): Local Domain Baryon Asymmetry Compatible with Global `Q = 0` -/

/-- Local charge operator `Q(D_+)` on the 4-state bipartite domain Hilbert space
    `{|+⟩_+ |-⟩_-, |-⟩_+ |+⟩_-, |+⟩_+ |+⟩_-, |-⟩_+ |-⟩_-}`. -/
def bnsDomQPlus : Matrix (Fin 4) (Fin 4) ℂ :=
  Matrix.diagonal ![(1 : ℂ), -1, 1, -1]

/-- Local charge operator `Q(D_-)` on the 4-state bipartite domain Hilbert space. -/
def bnsDomQMinus : Matrix (Fin 4) (Fin 4) ℂ :=
  Matrix.diagonal ![(-1 : ℂ), 1, 1, -1]

/-- Initially symmetric, locally and globally neutral density matrix
    `ρ₀ = (1/2) (|0⟩ + |1⟩)(⟨0| + ⟨1|)` in the `Q_tot = 0` sector. -/
noncomputable def bnsDomRho0 : Matrix (Fin 4) (Fin 4) ℂ :=
  !![(1 : ℂ) / 2, (1 : ℂ) / 2, 0, 0;
     (1 : ℂ) / 2, (1 : ℂ) / 2, 0, 0;
     0,           0,           0, 0;
     0,           0,           0, 0]

/-- Global-`Q`-conserving unitary domain-wall rotation `U(a, b)` mixing `|+⟩_+ |-⟩_-` and
    `|-⟩_+ |+⟩_-` across the domain wall (`a² + b² = 1`). -/
def bnsDomWallU (a b : ℝ) : Matrix (Fin 4) (Fin 4) ℂ :=
  !![(a : ℂ),  (b : ℂ), 0, 0;
     -(b : ℂ), (a : ℂ), 0, 0;
     0,        0,       1, 0;
     0,        0,       0, 1]

/-- Exact involutive global-`Q`-conserving domain-wall swap operator exchanging
    `|+⟩_+ |-⟩_- ↔ |-⟩_+ |+⟩_-` across the wall `D_+ ⊔ D_-`. -/
def bnsDomWallSwap : Matrix (Fin 4) (Fin 4) ℂ :=
  !![(0 : ℂ), 1, 0, 0;
     1,       0, 0, 0;
     0,       0, 1, 0;
     0,       0, 0, 1]

private theorem bnsDomQtot_eq :
    bnsDomQPlus + bnsDomQMinus = Matrix.diagonal ![(0 : ℂ), 0, 2, -2] := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [bnsDomQPlus, bnsDomQMinus, Matrix.add_apply] <;> norm_num

private theorem bnsDomWallU_conjTranspose (a b : ℝ) :
    (bnsDomWallU a b)ᴴ = (bnsDomWallU a b)ᵀ := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [bnsDomWallU, Matrix.conjTranspose_apply, Matrix.transpose_apply, Complex.conj_ofReal]

private theorem bnsDomWallU_unitary (a b : ℝ) (hNorm : a ^ 2 + b ^ 2 = 1) :
    (bnsDomWallU a b)ᴴ * bnsDomWallU a b = 1 ∧
    bnsDomWallU a b * (bnsDomWallU a b)ᴴ = 1 := by
  have hC : (a : ℂ) ^ 2 + (b : ℂ) ^ 2 = 1 := by
    exact_mod_cast hNorm
  rw [bnsDomWallU_conjTranspose]
  refine ⟨?_, ?_⟩
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [bnsDomWallU, Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_four] <;>
      first | linear_combination hC | ring
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [bnsDomWallU, Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_four] <;>
      first | linear_combination hC | ring

private theorem bnsDomWallU_comm_Qtot (a b : ℝ) :
    bnsDomWallU a b * (bnsDomQPlus + bnsDomQMinus) =
      (bnsDomQPlus + bnsDomQMinus) * bnsDomWallU a b := by
  rw [bnsDomQtot_eq]
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [bnsDomWallU, Matrix.mul_apply, Matrix.diagonal_apply]

private theorem bnsDomWallU_traces (a b : ℝ) :
    Matrix.trace (bnsDomWallU a b * bnsDomRho0 * (bnsDomWallU a b)ᴴ * bnsDomQPlus) =
      ((2 * a * b : ℝ) : ℂ) ∧
    Matrix.trace (bnsDomWallU a b * bnsDomRho0 * (bnsDomWallU a b)ᴴ * bnsDomQMinus) =
      -((2 * a * b : ℝ) : ℂ) := by
  rw [bnsDomWallU_conjTranspose]
  have hURho : bnsDomWallU a b * bnsDomRho0 =
      !![((a : ℂ) + (b : ℂ)) / 2, ((a : ℂ) + (b : ℂ)) / 2, 0, 0;
         ((a : ℂ) - (b : ℂ)) / 2, ((a : ℂ) - (b : ℂ)) / 2, 0, 0;
         0,                       0,                       0, 0;
         0,                       0,                       0, 0] := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [bnsDomWallU, bnsDomRho0, Matrix.mul_apply, Fin.sum_univ_four] <;> ring
  have hURhoUT : bnsDomWallU a b * bnsDomRho0 * (bnsDomWallU a b)ᵀ =
      !![((a : ℂ) + (b : ℂ)) ^ 2 / 2, ((a : ℂ) ^ 2 - (b : ℂ) ^ 2) / 2, 0, 0;
         ((a : ℂ) ^ 2 - (b : ℂ) ^ 2) / 2, ((a : ℂ) - (b : ℂ)) ^ 2 / 2, 0, 0;
         0,                               0,                           0, 0;
         0,                               0,                           0, 0] := by
    rw [hURho]
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [bnsDomWallU, Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_four] <;> ring
  rw [hURhoUT]
  refine ⟨?_, ?_⟩
  · simp [Matrix.trace, Matrix.diag, Matrix.mul_apply, bnsDomQPlus, Matrix.diagonal_apply,
      Fin.sum_univ_four, Complex.ofReal_mul, Complex.ofReal_ofNat]
    ring
  · simp [Matrix.trace, Matrix.diag, Matrix.mul_apply, bnsDomQMinus, Matrix.diagonal_apply,
      Fin.sum_univ_four, Complex.ofReal_mul, Complex.ofReal_ofNat]
    ring

/-- Headline 2 (Local Bipartite Domain Asymmetry Compatible with Exact Global `Q = 0`):
    1. **Arbitrary-Dimension Global Neutrality:** For ANY dimension `n`, local domain charges
       `Q_+, Q_-`, global-`Q`-conserving unitary `U` (`U† U = 1`, `[U, Q_+ + Q_-] = 0`), and
       globally neutral initial state `Tr(ρ₀ (Q_+ + Q_-)) = 0`, EVERY evolution step `t : ℕ`
       preserves `Tr(ρ_t Q_+) + Tr(ρ_t Q_-) = 0` (`Tr(ρ_t Q_-) = -Tr(ρ_t Q_+)`).
    2. **Exact Constructive Global-`Q = 0` Unitary Domain Separation (`∀ Δ > 0`):** Starting from
       the locally and globally neutral symmetric state `bnsDomRho0` (`Tr(ρ₀ Q_+) = Tr(ρ₀ Q_-) = 0`),
       for EVERY `Δ > 0` there exist global-`Q`-conserving unitaries `U` (`Uᴴ U = U Uᴴ = 1`,
       `[U, Q_+ + Q_-] = 0`) yielding `Tr(U ρ₀ Uᴴ Q_+) = +Δ > 0`, `Tr(U ρ₀ Uᴴ Q_-) = -Δ < 0`,
       and `Q(D_+) + Q(D_-) = 0` (both via scaled charge for arbitrary `Δ > 0` and via continuous
       unit-charge rotation `U(a, b)` for every `0 < Δ ≤ 1`).
    3. **Exact Involutive Wall-Swap Witness:** `bnsDomWallSwap` is Hermitian, involutive unitary
       (`S² = 1`), commutes with `Q_tot = Q_+ + Q_-`, and exchanges `Q(D_+) ↔ Q(D_-)` on every
       unitary domain-wall state `U(a, b) ρ₀ U(a, b)ᴴ`. -/
theorem thm_bns_local_domain_asymmetry_with_global_q0 :
    (∀ (n t : ℕ) (U Udag rho0 Qplus Qminus : Matrix (Fin n) (Fin n) ℂ),
      Udag * U = 1 →
      U * (Qplus + Qminus) = (Qplus + Qminus) * U →
      Matrix.trace (rho0 * (Qplus + Qminus)) = 0 →
      Matrix.trace (U ^ t * rho0 * Udag ^ t * Qplus) +
        Matrix.trace (U ^ t * rho0 * Udag ^ t * Qminus) = 0 ∧
      Matrix.trace (U ^ t * rho0 * Udag ^ t * Qminus) =
        -Matrix.trace (U ^ t * rho0 * Udag ^ t * Qplus)) ∧
    (Matrix.trace (bnsDomRho0 * bnsDomQPlus) = 0 ∧
      Matrix.trace (bnsDomRho0 * bnsDomQMinus) = 0 ∧
      Matrix.trace (bnsDomRho0 * (bnsDomQPlus + bnsDomQMinus)) = 0) ∧
    (∀ Delta : ℝ, 0 < Delta →
      let Qp : Matrix (Fin 4) (Fin 4) ℂ := (Delta : ℂ) • bnsDomQPlus
      let Qm : Matrix (Fin 4) (Fin 4) ℂ := (Delta : ℂ) • bnsDomQMinus
      let U : Matrix (Fin 4) (Fin 4) ℂ := bnsDomWallU (1 / Real.sqrt 2) (1 / Real.sqrt 2)
      Uᴴ * U = 1 ∧
      U * Uᴴ = 1 ∧
      U * (Qp + Qm) = (Qp + Qm) * U ∧
      Matrix.trace (U * bnsDomRho0 * Uᴴ * Qp) = (Delta : ℂ) ∧
      Matrix.trace (U * bnsDomRho0 * Uᴴ * Qm) = -(Delta : ℂ) ∧
      Matrix.trace (U * bnsDomRho0 * Uᴴ * Qp) + Matrix.trace (U * bnsDomRho0 * Uᴴ * Qm) = 0) ∧
    (∀ Delta : ℝ, 0 < Delta → Delta ≤ 1 →
      ∃ a b : ℝ,
        a ^ 2 + b ^ 2 = 1 ∧
        (bnsDomWallU a b)ᴴ * bnsDomWallU a b = 1 ∧
        bnsDomWallU a b * (bnsDomQPlus + bnsDomQMinus) =
          (bnsDomQPlus + bnsDomQMinus) * bnsDomWallU a b ∧
        Matrix.trace (bnsDomWallU a b * bnsDomRho0 * (bnsDomWallU a b)ᴴ * bnsDomQPlus) =
          (Delta : ℂ) ∧
        Matrix.trace (bnsDomWallU a b * bnsDomRho0 * (bnsDomWallU a b)ᴴ * bnsDomQMinus) =
          -(Delta : ℂ)) ∧
    (bnsDomWallSwapᴴ = bnsDomWallSwap ∧
      bnsDomWallSwap * bnsDomWallSwap = 1 ∧
      bnsDomWallSwap * (bnsDomQPlus + bnsDomQMinus) =
        (bnsDomQPlus + bnsDomQMinus) * bnsDomWallSwap ∧
      ∀ a b : ℝ,
        Matrix.trace
          ((bnsDomWallSwap * bnsDomWallU a b) * bnsDomRho0 *
            (bnsDomWallSwap * bnsDomWallU a b)ᴴ * bnsDomQPlus) =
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
      Vibe.ModularFlavorHiggs.thm_mf_tier_c_honest_boundary.2.2.2 n t U Udag rho0
        (Qplus + Qminus) hUnit hComm hNeutral
    have hSum : Matrix.trace (U ^ t * rho0 * Udag ^ t * Qplus) +
        Matrix.trace (U ^ t * rho0 * Udag ^ t * Qminus) = 0 := by
      rw [← Matrix.trace_add, ← Matrix.mul_add]
      exact hTot
    exact ⟨hSum, by linear_combination hSum⟩
  have hInitNeutral :
      Matrix.trace (bnsDomRho0 * bnsDomQPlus) = 0 ∧
      Matrix.trace (bnsDomRho0 * bnsDomQMinus) = 0 ∧
      Matrix.trace (bnsDomRho0 * (bnsDomQPlus + bnsDomQMinus)) = 0 := by
    have hU10 : bnsDomWallU 1 0 = 1 := by
      ext i j
      fin_cases i <;> fin_cases j <;> simp [bnsDomWallU]
    have hTr10 := bnsDomWallU_traces 1 0
    rw [bnsDomWallU_conjTranspose, hU10, Matrix.transpose_one, Matrix.one_mul,
      Matrix.mul_one] at hTr10
    have hTrP0 : Matrix.trace (bnsDomRho0 * bnsDomQPlus) = 0 := by
      simpa using hTr10.1
    have hTrM0 : Matrix.trace (bnsDomRho0 * bnsDomQMinus) = 0 := by
      simpa using hTr10.2
    refine ⟨hTrP0, hTrM0, ?_⟩
    rw [Matrix.mul_add, Matrix.trace_add, hTrP0, hTrM0, add_zero]
  have hScaled : ∀ Delta : ℝ, 0 < Delta →
      let Qp : Matrix (Fin 4) (Fin 4) ℂ := (Delta : ℂ) • bnsDomQPlus
      let Qm : Matrix (Fin 4) (Fin 4) ℂ := (Delta : ℂ) • bnsDomQMinus
      let U : Matrix (Fin 4) (Fin 4) ℂ := bnsDomWallU (1 / Real.sqrt 2) (1 / Real.sqrt 2)
      Uᴴ * U = 1 ∧
      U * Uᴴ = 1 ∧
      U * (Qp + Qm) = (Qp + Qm) * U ∧
      Matrix.trace (U * bnsDomRho0 * Uᴴ * Qp) = (Delta : ℂ) ∧
      Matrix.trace (U * bnsDomRho0 * Uᴴ * Qm) = -(Delta : ℂ) ∧
      Matrix.trace (U * bnsDomRho0 * Uᴴ * Qp) + Matrix.trace (U * bnsDomRho0 * Uᴴ * Qm) = 0 := by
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
    have hUnit := bnsDomWallU_unitary (1 / Real.sqrt 2) (1 / Real.sqrt 2) hNorm
    have hTr := bnsDomWallU_traces (1 / Real.sqrt 2) (1 / Real.sqrt 2)
    have hCommScaled : U * (Qp + Qm) = (Qp + Qm) * U := by
      dsimp only [Qp, Qm, U]
      rw [← smul_add, Matrix.mul_smul, Matrix.smul_mul, bnsDomWallU_comm_Qtot]
    have hTrP : Matrix.trace (U * bnsDomRho0 * Uᴴ * Qp) = (Delta : ℂ) := by
      dsimp only [Qp, U]
      rw [Matrix.mul_smul, Matrix.trace_smul, hTr.1, hProd]
      simp
    have hTrM : Matrix.trace (U * bnsDomRho0 * Uᴴ * Qm) = -(Delta : ℂ) := by
      dsimp only [Qm, U]
      rw [Matrix.mul_smul, Matrix.trace_smul, hTr.2, hProd]
      simp
    exact ⟨hUnit.1, hUnit.2, hCommScaled, hTrP, hTrM, by rw [hTrP, hTrM]; ring⟩
  have hCont : ∀ Delta : ℝ, 0 < Delta → Delta ≤ 1 →
      ∃ a b : ℝ,
        a ^ 2 + b ^ 2 = 1 ∧
        (bnsDomWallU a b)ᴴ * bnsDomWallU a b = 1 ∧
        bnsDomWallU a b * (bnsDomQPlus + bnsDomQMinus) =
          (bnsDomQPlus + bnsDomQMinus) * bnsDomWallU a b ∧
        Matrix.trace (bnsDomWallU a b * bnsDomRho0 * (bnsDomWallU a b)ᴴ * bnsDomQPlus) =
          (Delta : ℂ) ∧
        Matrix.trace (bnsDomWallU a b * bnsDomRho0 * (bnsDomWallU a b)ᴴ * bnsDomQMinus) =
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
    have hUnit := bnsDomWallU_unitary a b hNorm
    have hTr := bnsDomWallU_traces a b
    refine ⟨a, b, hNorm, hUnit.1, bnsDomWallU_comm_Qtot a b, ?_, ?_⟩
    · rw [hTr.1, h2ab]
    · rw [hTr.2, h2ab]
  have hSwap : bnsDomWallSwapᴴ = bnsDomWallSwap ∧
      bnsDomWallSwap * bnsDomWallSwap = 1 ∧
      bnsDomWallSwap * (bnsDomQPlus + bnsDomQMinus) =
        (bnsDomQPlus + bnsDomQMinus) * bnsDomWallSwap ∧
      ∀ a b : ℝ,
        Matrix.trace
          ((bnsDomWallSwap * bnsDomWallU a b) * bnsDomRho0 *
            (bnsDomWallSwap * bnsDomWallU a b)ᴴ * bnsDomQPlus) =
          -((2 * a * b : ℝ) : ℂ) := by
    have hSwapH : bnsDomWallSwapᴴ = bnsDomWallSwap := by
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [bnsDomWallSwap, Matrix.conjTranspose_apply]
    have hSwap2 : bnsDomWallSwap * bnsDomWallSwap = 1 := by
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [bnsDomWallSwap, Matrix.mul_apply, Fin.sum_univ_four]
    have hSwapComm : bnsDomWallSwap * (bnsDomQPlus + bnsDomQMinus) =
        (bnsDomQPlus + bnsDomQMinus) * bnsDomWallSwap := by
      rw [bnsDomQtot_eq]
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [bnsDomWallSwap, Matrix.mul_apply, Matrix.diagonal_apply]
    have hSwapQ : bnsDomWallSwap * bnsDomQPlus * bnsDomWallSwap = bnsDomQMinus := by
      have hLeft : bnsDomWallSwap * bnsDomQPlus =
          !![(0 : ℂ), -1, 0, 0;
             1,       0,  0, 0;
             0,       0,  1, 0;
             0,       0,  0, -1] := by
        ext i j
        fin_cases i <;> fin_cases j <;>
          simp [bnsDomWallSwap, bnsDomQPlus, Matrix.mul_apply, Matrix.diagonal_apply]
      rw [hLeft]
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [bnsDomWallSwap, bnsDomQMinus, Matrix.mul_apply, Fin.sum_univ_four]
    refine ⟨hSwapH, hSwap2, hSwapComm, ?_⟩
    intro a b
    have hDag : (bnsDomWallSwap * bnsDomWallU a b)ᴴ = (bnsDomWallU a b)ᴴ * bnsDomWallSwap := by
      rw [Matrix.conjTranspose_mul, hSwapH]
    rw [hDag]
    calc Matrix.trace
            ((bnsDomWallSwap * bnsDomWallU a b) * bnsDomRho0 *
              ((bnsDomWallU a b)ᴴ * bnsDomWallSwap) * bnsDomQPlus)
        = Matrix.trace
            (bnsDomWallSwap * ((bnsDomWallU a b * bnsDomRho0 * (bnsDomWallU a b)ᴴ) *
              (bnsDomWallSwap * bnsDomQPlus))) := by simp only [Matrix.mul_assoc]
      _ = Matrix.trace
            (((bnsDomWallU a b * bnsDomRho0 * (bnsDomWallU a b)ᴴ) *
              (bnsDomWallSwap * bnsDomQPlus)) * bnsDomWallSwap) :=
            Matrix.trace_mul_comm _ _
      _ = Matrix.trace
            (bnsDomWallU a b * bnsDomRho0 * (bnsDomWallU a b)ᴴ *
              (bnsDomWallSwap * bnsDomQPlus * bnsDomWallSwap)) := by
            simp only [Matrix.mul_assoc]
      _ = Matrix.trace (bnsDomWallU a b * bnsDomRho0 * (bnsDomWallU a b)ᴴ * bnsDomQMinus) := by
            rw [hSwapQ]
      _ = -((2 * a * b : ℝ) : ℂ) := (bnsDomWallU_traces a b).2
  exact ⟨hArb, hInitNeutral, hScaled, hCont, hSwap⟩


/-! ## Section 3 (Headline 3): Type-I Seesaw Symmetry, Scaling & Modular `A₄` NO vs IO Neutrino Ordering -/

/-- Exact Type-I seesaw light neutrino Majorana mass matrix `M_ν = -M_Dᵀ M_R⁻¹ M_D`. -/
def bnsTypeISeesaw {n : ℕ} (MD MRinv : Matrix (Fin n) (Fin n) ℂ) : Matrix (Fin n) (Fin n) ℂ :=
  -(MDᵀ * MRinv * MD)

/-- Normal-ordering neutrino masses `m₂ = √(m₀² + Δm²_sol)`, `m₃ = √(m₀² + Δm²_atm)` and sum `∑ m_ν(NO)`. -/
noncomputable def bnsNeutrinoM2NO (m0 dmSol : ℝ) : ℝ :=
  Real.sqrt (m0 ^ 2 + dmSol)

noncomputable def bnsNeutrinoM3NO (m0 dmAtm : ℝ) : ℝ :=
  Real.sqrt (m0 ^ 2 + dmAtm)

noncomputable def bnsNeutrinoSumNO (m0 dmSol dmAtm : ℝ) : ℝ :=
  m0 + bnsNeutrinoM2NO m0 dmSol + bnsNeutrinoM3NO m0 dmAtm

/-- Inverted-ordering neutrino masses `m₁ = √(m₀² + Δm²_atm - Δm²_sol)`, `m₂ = √(m₀² + Δm²_atm)`
    and sum `∑ m_ν(IO)` (`m₃ = m₀`). -/
noncomputable def bnsNeutrinoM1IO (m0 dmSol dmAtm : ℝ) : ℝ :=
  Real.sqrt (m0 ^ 2 + (dmAtm - dmSol))

noncomputable def bnsNeutrinoM2IO (m0 dmAtm : ℝ) : ℝ :=
  Real.sqrt (m0 ^ 2 + dmAtm)

noncomputable def bnsNeutrinoSumIO (m0 dmSol dmAtm : ℝ) : ℝ :=
  m0 + bnsNeutrinoM1IO m0 dmSol dmAtm + bnsNeutrinoM2IO m0 dmAtm

/-- Headline 3 (Exact Type-I Seesaw Symmetry, Inverse Scaling & Modular `A₄` NO vs IO Neutrino Ordering):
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
    4. **NuFIT 6.0 / PDG 2026 & DESI DR1 / DR2 `ΛCDM` Cosmological Brackets:**
       At `(Δm²_sol = 7.49 × 10⁻⁵, Δm²_atm(NO) = 2.513 × 10⁻³, Δm²_atm(IO) = 2.484 × 10⁻³ eV²)`,
       proves `0.058 < ∑ m_ν(NO, 0) < 0.060 < 0.064 < 0.072` (NO floor `≈ 0.0588 eV` clears BOTH
       DESI DR2 2025 `ΛCDM` `0.064 eV` and DESI DR1 2024 `0.072 eV`; `w₀w_aCDM` relaxes to
       `0.163 eV`) while EVERY `m₀ ≥ 0` in IO satisfies `0.098 < ∑ m_ν(IO, m₀)` (strictly above
       both DESI DR2 `ΛCDM` `0.064 eV` and DESI DR1 `0.072 eV`). -/
theorem thm_bns_modular_a4_seesaw_neutrino_ordering :
    (∀ (n : ℕ) (MD MR MRinv : Matrix (Fin n) (Fin n) ℂ),
      MRᵀ = MR →
      MR * MRinv = 1 →
      MRinvᵀ = MRinv ∧
      (bnsTypeISeesaw MD MRinv)ᵀ = bnsTypeISeesaw MD MRinv ∧
      ∀ c : ℂ, c ≠ 0 →
        (c • MR) * (c⁻¹ • MRinv) = 1 ∧
        bnsTypeISeesaw MD (c⁻¹ • MRinv) = c⁻¹ • bnsTypeISeesaw MD MRinv) ∧
    ((-1 : ℂ) / (mlOmegaC + 1) = mlOmegaC ∧
      (Vibe.ModularFlavorHiggs.mfYOmegaVec 1) ^ 2 +
        2 * Vibe.ModularFlavorHiggs.mfYOmegaVec 0 * Vibe.ModularFlavorHiggs.mfYOmegaVec 2 = 0) ∧
    (∀ (m0 dmSol dmAtm : ℝ), 0 ≤ m0 → 0 < dmSol → 2 * dmSol < dmAtm →
      (bnsNeutrinoM2NO m0 dmSol ^ 2 - m0 ^ 2 = dmSol ∧
        bnsNeutrinoM3NO m0 dmAtm ^ 2 - m0 ^ 2 = dmAtm ∧
        Real.sqrt dmSol + Real.sqrt dmAtm ≤ bnsNeutrinoSumNO m0 dmSol dmAtm) ∧
      (bnsNeutrinoM2IO m0 dmAtm ^ 2 - bnsNeutrinoM1IO m0 dmSol dmAtm ^ 2 = dmSol ∧
        bnsNeutrinoM2IO m0 dmAtm ^ 2 - m0 ^ 2 = dmAtm ∧
        Real.sqrt (dmAtm - dmSol) + Real.sqrt dmAtm ≤ bnsNeutrinoSumIO m0 dmSol dmAtm) ∧
      bnsNeutrinoSumNO m0 dmSol dmAtm < bnsNeutrinoSumIO m0 dmSol dmAtm) ∧
    ((58 / 1000 : ℝ) < bnsNeutrinoSumNO 0 (749 / 10000000) (2513 / 1000000) ∧
      bnsNeutrinoSumNO 0 (749 / 10000000) (2513 / 1000000) < (60 / 1000 : ℝ) ∧
      (60 / 1000 : ℝ) < (64 / 1000 : ℝ) ∧
      (64 / 1000 : ℝ) < (72 / 1000 : ℝ) ∧
      ∀ m0 : ℝ, 0 ≤ m0 →
        (98 / 1000 : ℝ) < bnsNeutrinoSumIO m0 (749 / 10000000) (2484 / 1000000)) := by
  have hSeesaw : ∀ (n : ℕ) (MD MR MRinv : Matrix (Fin n) (Fin n) ℂ),
      MRᵀ = MR →
      MR * MRinv = 1 →
      MRinvᵀ = MRinv ∧
      (bnsTypeISeesaw MD MRinv)ᵀ = bnsTypeISeesaw MD MRinv ∧
      ∀ c : ℂ, c ≠ 0 →
        (c • MR) * (c⁻¹ • MRinv) = 1 ∧
        bnsTypeISeesaw MD (c⁻¹ • MRinv) = c⁻¹ • bnsTypeISeesaw MD MRinv := by
    intro n MD MR MRinv hMRsym hR
    have hInvSym : MRinvᵀ = MRinv := by
      calc MRinvᵀ = MRinvᵀ * 1 := (Matrix.mul_one _).symm
        _ = MRinvᵀ * (MR * MRinv) := by rw [hR]
        _ = (MRinvᵀ * MRᵀ) * MRinv := by rw [hMRsym, Matrix.mul_assoc]
        _ = (MR * MRinv)ᵀ * MRinv := by rw [← Matrix.transpose_mul]
        _ = (1 : Matrix (Fin n) (Fin n) ℂ)ᵀ * MRinv := by rw [hR]
        _ = MRinv := by rw [Matrix.transpose_one, Matrix.one_mul]
    have hMnuSym : (bnsTypeISeesaw MD MRinv)ᵀ = bnsTypeISeesaw MD MRinv := by
      unfold bnsTypeISeesaw
      rw [bns_transpose_neg, Matrix.transpose_mul, Matrix.transpose_mul,
          Matrix.transpose_transpose, hInvSym, ← Matrix.mul_assoc]
    refine ⟨hInvSym, hMnuSym, ?_⟩
    intro c hc
    refine ⟨?_, ?_⟩
    · rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul, mul_inv_cancel₀ hc, one_smul, hR]
    · unfold bnsTypeISeesaw
      rw [Matrix.mul_smul, Matrix.smul_mul, ← smul_neg]
  have hMod := Vibe.ModularFlavorHiggs.thm_mf_eisenstein_modular_fixed_point
  have hModBridge : (-1 : ℂ) / (mlOmegaC + 1) = mlOmegaC ∧
      (Vibe.ModularFlavorHiggs.mfYOmegaVec 1) ^ 2 +
        2 * Vibe.ModularFlavorHiggs.mfYOmegaVec 0 * Vibe.ModularFlavorHiggs.mfYOmegaVec 2 = 0 :=
    ⟨hMod.2.1.2.2.2.2.1, hMod.2.2.2.2.2.2.2.1⟩
  have hOrder : ∀ (m0 dmSol dmAtm : ℝ), 0 ≤ m0 → 0 < dmSol → 2 * dmSol < dmAtm →
      (bnsNeutrinoM2NO m0 dmSol ^ 2 - m0 ^ 2 = dmSol ∧
        bnsNeutrinoM3NO m0 dmAtm ^ 2 - m0 ^ 2 = dmAtm ∧
        Real.sqrt dmSol + Real.sqrt dmAtm ≤ bnsNeutrinoSumNO m0 dmSol dmAtm) ∧
      (bnsNeutrinoM2IO m0 dmAtm ^ 2 - bnsNeutrinoM1IO m0 dmSol dmAtm ^ 2 = dmSol ∧
        bnsNeutrinoM2IO m0 dmAtm ^ 2 - m0 ^ 2 = dmAtm ∧
        Real.sqrt (dmAtm - dmSol) + Real.sqrt dmAtm ≤ bnsNeutrinoSumIO m0 dmSol dmAtm) ∧
      bnsNeutrinoSumNO m0 dmSol dmAtm < bnsNeutrinoSumIO m0 dmSol dmAtm := by
    intro m0 dmSol dmAtm hm0 hSol hAtm
    have hm2Sq : bnsNeutrinoM2NO m0 dmSol ^ 2 = m0 ^ 2 + dmSol :=
      Real.sq_sqrt (by nlinarith [sq_nonneg m0])
    have hm3Sq : bnsNeutrinoM3NO m0 dmAtm ^ 2 = m0 ^ 2 + dmAtm :=
      Real.sq_sqrt (by nlinarith [sq_nonneg m0])
    have hm1IOSq : bnsNeutrinoM1IO m0 dmSol dmAtm ^ 2 = m0 ^ 2 + (dmAtm - dmSol) :=
      Real.sq_sqrt (by nlinarith [sq_nonneg m0])
    have hm2IOSq : bnsNeutrinoM2IO m0 dmAtm ^ 2 = m0 ^ 2 + dmAtm :=
      Real.sq_sqrt (by nlinarith [sq_nonneg m0])
    have hLeSol : Real.sqrt dmSol ≤ bnsNeutrinoM2NO m0 dmSol :=
      Real.sqrt_le_sqrt (by nlinarith [sq_nonneg m0])
    have hLeAtm : Real.sqrt dmAtm ≤ bnsNeutrinoM3NO m0 dmAtm :=
      Real.sqrt_le_sqrt (by nlinarith [sq_nonneg m0])
    have hLeIO1 : Real.sqrt (dmAtm - dmSol) ≤ bnsNeutrinoM1IO m0 dmSol dmAtm :=
      Real.sqrt_le_sqrt (by nlinarith [sq_nonneg m0])
    have hLtSep : bnsNeutrinoM2NO m0 dmSol < bnsNeutrinoM1IO m0 dmSol dmAtm :=
      Real.sqrt_lt_sqrt (by nlinarith [sq_nonneg m0]) (by linarith)
    refine ⟨⟨by linarith, by linarith, ?_⟩, ⟨by linarith, by linarith, ?_⟩, ?_⟩
    · unfold bnsNeutrinoSumNO; linarith
    · unfold bnsNeutrinoSumIO bnsNeutrinoM2IO; unfold bnsNeutrinoM3NO at hLeAtm; linarith
    · unfold bnsNeutrinoSumNO bnsNeutrinoSumIO bnsNeutrinoM2IO bnsNeutrinoM3NO
      linarith
  have hSolLo : (86 / 10000 : ℝ) < Real.sqrt (749 / 10000000) :=
    bns_lt_sqrt_of_sq_lt (by norm_num) (by norm_num)
  have hSolHi : Real.sqrt (749 / 10000000) < (87 / 10000 : ℝ) :=
    bns_sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)
  have hAtmLo : (501 / 10000 : ℝ) < Real.sqrt (2513 / 1000000) :=
    bns_lt_sqrt_of_sq_lt (by norm_num) (by norm_num)
  have hAtmHi : Real.sqrt (2513 / 1000000) < (502 / 10000 : ℝ) :=
    bns_sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)
  have hAtmIOLo : (498 / 10000 : ℝ) < Real.sqrt (2484 / 1000000) :=
    bns_lt_sqrt_of_sq_lt (by norm_num) (by norm_num)
  have hDiffIOLo : (490 / 10000 : ℝ) < Real.sqrt ((2484 / 1000000 : ℝ) - 749 / 10000000) :=
    bns_lt_sqrt_of_sq_lt (by norm_num) (by norm_num)
  have hBrackets :
      (58 / 1000 : ℝ) < bnsNeutrinoSumNO 0 (749 / 10000000) (2513 / 1000000) ∧
      bnsNeutrinoSumNO 0 (749 / 10000000) (2513 / 1000000) < (60 / 1000 : ℝ) ∧
      (60 / 1000 : ℝ) < (64 / 1000 : ℝ) ∧
      (64 / 1000 : ℝ) < (72 / 1000 : ℝ) ∧
      ∀ m0 : ℝ, 0 ≤ m0 →
        (98 / 1000 : ℝ) < bnsNeutrinoSumIO m0 (749 / 10000000) (2484 / 1000000) := by
    refine ⟨?_, ?_, by norm_num, by norm_num, ?_⟩
    · unfold bnsNeutrinoSumNO bnsNeutrinoM2NO bnsNeutrinoM3NO
      have h0 : (0 : ℝ) ^ 2 + (749 / 10000000 : ℝ) = 749 / 10000000 := by ring
      have h1 : (0 : ℝ) ^ 2 + (2513 / 1000000 : ℝ) = 2513 / 1000000 := by ring
      rw [h0, h1]
      linarith
    · unfold bnsNeutrinoSumNO bnsNeutrinoM2NO bnsNeutrinoM3NO
      have h0 : (0 : ℝ) ^ 2 + (749 / 10000000 : ℝ) = 749 / 10000000 := by ring
      have h1 : (0 : ℝ) ^ 2 + (2513 / 1000000 : ℝ) = 2513 / 1000000 := by ring
      rw [h0, h1]
      linarith
    · intro m0 hm0
      have hIOGe := (hOrder m0 (749 / 10000000) (2484 / 1000000) hm0 (by norm_num) (by norm_num)).2.1.2.2
      linarith
  exact ⟨hSeesaw, hModBridge, hOrder, hBrackets⟩


/-! ## Section 4 (Headline 4): Effective Majorana Mass `|m_{ββ}|` Triangle Bounds & IO Floor -/

/-- Exact complex effective Majorana neutrinoless double-beta decay amplitude
    `m_{ββ} = c₁₂² c₁₃² m₁ + s₁₂² c₁₃² m₂ e^{iα} + s₁₃² m₃ e^{iβ}`. -/
noncomputable def bnsMbbComplex (c12Sq s12Sq c13Sq s13Sq m1 m2 m3 alpha beta : ℝ) : ℂ :=
  ((c12Sq * c13Sq * m1 : ℝ) : ℂ) +
    ((s12Sq * c13Sq * m2 : ℝ) : ℂ) * bnsPhaseC alpha +
    ((s13Sq * m3 : ℝ) : ℂ) * bnsPhaseC beta

/-- Headline 4 (Neutrinoless Double-Beta Decay `|m_{ββ}|` Triangle Bounds & Inverted-Ordering Floor):
    1. **Exact Triangle Upper & Lower Bounds:** For all nonnegative mixing weights and neutrino
       masses `(c₁₂², s₁₂², c₁₃², s₁₃², m₁, m₂, m₃ ≥ 0)` and arbitrary Majorana phases `α, β : ℝ`,
       proves the sharp upper bound `|m_{ββ}| ≤ c₁₂² c₁₃² m₁ + s₁₂² c₁₃² m₂ + s₁₃² m₃` (attained
       at `α = β = 0`) and all three reverse-triangle lower bounds.
    2. **Strictly Positive Inverted-Ordering Floor:** When `c₁₂² > s₁₂² ≥ 0`, `c₁₃² > 0`, and
       `m_min > 0` (`m₃ = 0, m₁ = m₂ = m_min`), proves
       `0 < c₁₃² (c₁₂² - s₁₂²) m_min ≤ |m_{ββ}^{IO}|` for EVERY `α, β : ℝ`.
    3. **Non-Degenerate NuFIT 6.0 / PDG 2026 IO Discovery Floor:** At `(s₁₂² = 0.307, c₁₂² = 0.693,
       s₁₃² = 0.02215, c₁₃² = 0.97785, Δm²_sol = 7.49 × 10⁻⁵, Δm²_atm(IO) = 2.484 × 10⁻³ eV²)`,
       proves `0.017 eV < |m_{ββ}^{IO}|` for EVERY `m₃ ≥ 0` and EVERY `(α, β)` (and
       `0.018 eV < |m_{ββ}^{IO}|` at `m₃ = 0`), strictly inside LEGEND-1000 / nEXO discovery reach.
    4. **Normal-Ordering Cancellation Contrast:** Whenever `c₁₂² c₁₃² m₁ + s₁₃² m₃ = s₁₂² c₁₃² m₂`,
       choosing `(α, β) = (π, 0)` gives exact destructive interference `|m_{ββ}| = 0`. -/
theorem thm_bns_neutrinoless_double_beta_mbb_bounds :
    (∀ (c12Sq s12Sq c13Sq s13Sq m1 m2 m3 alpha beta : ℝ),
      0 ≤ c12Sq → 0 ≤ s12Sq → 0 ≤ c13Sq → 0 ≤ s13Sq →
      0 ≤ m1 → 0 ≤ m2 → 0 ≤ m3 →
      let a1 := c12Sq * c13Sq * m1
      let a2 := s12Sq * c13Sq * m2
      let a3 := s13Sq * m3
      bnsCAbs (bnsMbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 alpha beta) ≤ a1 + a2 + a3 ∧
      a1 - a2 - a3 ≤ bnsCAbs (bnsMbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 alpha beta) ∧
      a2 - a1 - a3 ≤ bnsCAbs (bnsMbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 alpha beta) ∧
      a3 - a1 - a2 ≤ bnsCAbs (bnsMbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 alpha beta) ∧
      bnsCAbs (bnsMbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 0 0) = a1 + a2 + a3) ∧
    (∀ (c12Sq s12Sq c13Sq s13Sq mMin alpha beta : ℝ),
      0 ≤ s12Sq → s12Sq < c12Sq → 0 < c13Sq → 0 ≤ s13Sq → 0 < mMin →
      0 < c13Sq * (c12Sq - s12Sq) * mMin ∧
      c13Sq * (c12Sq - s12Sq) * mMin ≤
        bnsCAbs (bnsMbbComplex c12Sq s12Sq c13Sq s13Sq mMin mMin 0 alpha beta)) ∧
    (∀ (m3 alpha beta : ℝ), 0 ≤ m3 →
      let m1 := bnsNeutrinoM1IO m3 (749 / 10000000) (2484 / 1000000)
      let m2 := bnsNeutrinoM2IO m3 (2484 / 1000000)
      (17 / 1000 : ℝ) <
        bnsCAbs (bnsMbbComplex (693 / 1000) (307 / 1000) (97785 / 100000) (2215 / 100000)
          m1 m2 m3 alpha beta) ∧
      (m3 = 0 →
        (18 / 1000 : ℝ) <
          bnsCAbs (bnsMbbComplex (693 / 1000) (307 / 1000) (97785 / 100000) (2215 / 100000)
            m1 m2 m3 alpha beta))) ∧
    (∀ (c12Sq s12Sq c13Sq s13Sq m1 m2 m3 : ℝ),
      c12Sq * c13Sq * m1 + s13Sq * m3 = s12Sq * c13Sq * m2 →
      bnsMbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 Real.pi 0 = 0 ∧
      bnsCAbs (bnsMbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 Real.pi 0) = 0) := by
  have hTri : ∀ (c12Sq s12Sq c13Sq s13Sq m1 m2 m3 alpha beta : ℝ),
      0 ≤ c12Sq → 0 ≤ s12Sq → 0 ≤ c13Sq → 0 ≤ s13Sq →
      0 ≤ m1 → 0 ≤ m2 → 0 ≤ m3 →
      let a1 := c12Sq * c13Sq * m1
      let a2 := s12Sq * c13Sq * m2
      let a3 := s13Sq * m3
      bnsCAbs (bnsMbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 alpha beta) ≤ a1 + a2 + a3 ∧
      a1 - a2 - a3 ≤ bnsCAbs (bnsMbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 alpha beta) ∧
      a2 - a1 - a3 ≤ bnsCAbs (bnsMbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 alpha beta) ∧
      a3 - a1 - a2 ≤ bnsCAbs (bnsMbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 alpha beta) ∧
      bnsCAbs (bnsMbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 0 0) = a1 + a2 + a3 := by
    intro c12Sq s12Sq c13Sq s13Sq m1 m2 m3 alpha beta hc12 hs12 hc13 hs13 hm1 hm2 hm3 a1 a2 a3
    have ha1 : 0 ≤ a1 := mul_nonneg (mul_nonneg hc12 hc13) hm1
    have ha2 : 0 ≤ a2 := mul_nonneg (mul_nonneg hs12 hc13) hm2
    have ha3 : 0 ≤ a3 := mul_nonneg hs13 hm3
    let z1 : ℂ := (a1 : ℂ)
    let z2 : ℂ := (a2 : ℂ) * bnsPhaseC alpha
    let z3 : ℂ := (a3 : ℂ) * bnsPhaseC beta
    have hz1 : bnsCAbs z1 = a1 := bnsCAbs_ofReal ha1
    have hz2 : bnsCAbs z2 = a2 := bnsCAbs_scale_phase ha2 alpha
    have hz3 : bnsCAbs z3 = a3 := bnsCAbs_scale_phase ha3 beta
    have hMbbEq : bnsMbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 alpha beta = z1 + z2 + z3 := rfl
    have hUb : bnsCAbs (z1 + z2 + z3) ≤ a1 + a2 + a3 := by
      have h1 := bnsCAbs_add_le (z1 + z2) z3
      have h2 := bnsCAbs_add_le z1 z2
      linarith [hz1, hz2, hz3]
    have hLb1 : a1 - a2 - a3 ≤ bnsCAbs (z1 + z2 + z3) := by
      have hEq : z1 + z2 + z3 = z1 + (z2 + z3) := by ring
      rw [hEq]
      have hRev := bnsCAbs_sub_le_add z1 (z2 + z3)
      have hSum := bnsCAbs_add_le z2 z3
      linarith [hz1, hz2, hz3]
    have hLb2 : a2 - a1 - a3 ≤ bnsCAbs (z1 + z2 + z3) := by
      have hEq : z1 + z2 + z3 = z2 + (z1 + z3) := by ring
      rw [hEq]
      have hRev := bnsCAbs_sub_le_add z2 (z1 + z3)
      have hSum := bnsCAbs_add_le z1 z3
      linarith [hz1, hz2, hz3]
    have hLb3 : a3 - a1 - a2 ≤ bnsCAbs (z1 + z2 + z3) := by
      have hEq : z1 + z2 + z3 = z3 + (z1 + z2) := by ring
      rw [hEq]
      have hRev := bnsCAbs_sub_le_add z3 (z1 + z2)
      have hSum := bnsCAbs_add_le z1 z2
      linarith [hz1, hz2, hz3]
    have hAttain : bnsCAbs (bnsMbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 0 0) = a1 + a2 + a3 := by
      unfold bnsMbbComplex
      rw [bnsPhaseC_zero, mul_one, mul_one]
      have hCast : ((a1 : ℂ) + (a2 : ℂ) + (a3 : ℂ)) = ((a1 + a2 + a3 : ℝ) : ℂ) := by
        rw [Complex.ofReal_add, Complex.ofReal_add]
      change bnsCAbs ((a1 : ℂ) + (a2 : ℂ) + (a3 : ℂ)) = a1 + a2 + a3
      rw [hCast]
      exact bnsCAbs_ofReal (by linarith)
    rw [hMbbEq]
    exact ⟨hUb, hLb1, hLb2, hLb3, hAttain⟩
  have hDegIO : ∀ (c12Sq s12Sq c13Sq s13Sq mMin alpha beta : ℝ),
      0 ≤ s12Sq → s12Sq < c12Sq → 0 < c13Sq → 0 ≤ s13Sq → 0 < mMin →
      0 < c13Sq * (c12Sq - s12Sq) * mMin ∧
      c13Sq * (c12Sq - s12Sq) * mMin ≤
        bnsCAbs (bnsMbbComplex c12Sq s12Sq c13Sq s13Sq mMin mMin 0 alpha beta) := by
    intro c12Sq s12Sq c13Sq s13Sq mMin alpha beta hs12 hDiff hc13 hs13 hmMin
    have hPos : 0 < c13Sq * (c12Sq - s12Sq) * mMin :=
      mul_pos (mul_pos hc13 (by linarith)) hmMin
    have hLb := (hTri c12Sq s12Sq c13Sq s13Sq mMin mMin 0 alpha beta
      (by linarith) hs12 (le_of_lt hc13) hs13 (le_of_lt hmMin) (le_of_lt hmMin) (le_refl 0)).2.1
    refine ⟨hPos, ?_⟩
    linarith
  have hNonDegIO : ∀ (m3 alpha beta : ℝ), 0 ≤ m3 →
      let m1 := bnsNeutrinoM1IO m3 (749 / 10000000) (2484 / 1000000)
      let m2 := bnsNeutrinoM2IO m3 (2484 / 1000000)
      (17 / 1000 : ℝ) <
        bnsCAbs (bnsMbbComplex (693 / 1000) (307 / 1000) (97785 / 100000) (2215 / 100000)
          m1 m2 m3 alpha beta) ∧
      (m3 = 0 →
        (18 / 1000 : ℝ) <
          bnsCAbs (bnsMbbComplex (693 / 1000) (307 / 1000) (97785 / 100000) (2215 / 100000)
            m1 m2 m3 alpha beta)) := by
    intro m3 alpha beta hm3 m1 m2
    have hm1Nonneg : 0 ≤ m1 := Real.sqrt_nonneg _
    have hm2Nonneg : 0 ≤ m2 := Real.sqrt_nonneg _
    have hm1Sq : m1 ^ 2 = m3 ^ 2 + ((2484 / 1000000 : ℝ) - 749 / 10000000) :=
      Real.sq_sqrt (by nlinarith [sq_nonneg m3])
    have hm2Sq : m2 ^ 2 = m3 ^ 2 + (2484 / 1000000 : ℝ) :=
      Real.sq_sqrt (by nlinarith [sq_nonneg m3])
    have hm1Lo : (490 / 10000 : ℝ) < m1 :=
      bns_lt_sqrt_of_sq_lt (by nlinarith [sq_nonneg m3]) (by nlinarith [sq_nonneg m3])
    have hm2GeM1 : m1 ≤ m2 := Real.sqrt_le_sqrt (by linarith)
    have hm3LeM1 : m3 ≤ m1 := by
      have hSqLe : m3 ^ 2 ≤ m1 ^ 2 := by linarith
      by_contra hNot
      have hGt : m1 < m3 := not_le.mp hNot
      nlinarith
    have hDiffLe : m2 - m1 < (77 / 100000 : ℝ) := by
      have hProd : (m2 - m1) * (m2 + m1) = (749 / 10000000 : ℝ) := by
        linear_combination hm2Sq - hm1Sq
      have hSumLo : (980 / 10000 : ℝ) < m2 + m1 := by linarith
      by_contra hNot
      have hGe : (77 / 100000 : ℝ) ≤ m2 - m1 := not_lt.mp hNot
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
      bnsMbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 Real.pi 0 = 0 ∧
      bnsCAbs (bnsMbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 Real.pi 0) = 0 := by
    intro c12Sq s12Sq c13Sq s13Sq m1 m2 m3 hEq
    have hZero : bnsMbbComplex c12Sq s12Sq c13Sq s13Sq m1 m2 m3 Real.pi 0 = 0 := by
      unfold bnsMbbComplex
      rw [bnsPhaseC_pi, bnsPhaseC_zero]
      have hC : ((c12Sq * c13Sq * m1 : ℝ) : ℂ) + ((s13Sq * m3 : ℝ) : ℂ) =
          ((s12Sq * c13Sq * m2 : ℝ) : ℂ) := by
        exact_mod_cast hEq
      linear_combination hC
    exact ⟨hZero, by rw [hZero, bnsCAbs_zero]⟩
  exact ⟨hTri, hDegIO, hNonDegIO, hCancelNO⟩


/-! ## Section 5 (Headline 5): Finite-Volume Lüscher Envelope & Perturbative `Spin(7)` Parity-Channel SMG Gap Bound -/

/-- Exact Lüscher finite-volume pion mass shift envelope
    `C exp(-m_π L) / (m_π L)^{3/2}` written via `(m_π L) √(m_π L)`. -/
noncomputable def bnsLuscherShiftBound (C mPi L : ℝ) : ℝ :=
  C * Real.exp (-(mPi * L)) / ((mPi * L) * Real.sqrt (mPi * L))

/-- Odd fermion-parity projector `P_odd` on the 16-dimensional 4-Weyl-mode `Spin(7)` Fock space. -/
def bnsOddParityProj (r c : Fin 16) : Int :=
  if r = c ∧ pop4 r.val % 2 = 1 then 1 else 0

/-- Perturbative `Spin(7)` parity-channel gap bound `Δ_mirror(g) = Δ₀ - c_g g²` for the
    parity-commuting effective channel-shift model `H_eff(g) = H_SMG - c_g g² P_odd`
    (`[H_SMG, P_odd] = 0`); explicitly a perturbative channel-shift model and NOT a dynamical
    4D `SU(2)_L` Monte Carlo measurement. -/
def bnsSmgGap (delta0 cg g : ℝ) : ℝ :=
  delta0 - cg * g ^ 2

/-- Headline 5 (Finite-Volume Lüscher Monotonicity & Perturbative `Spin(7)` Parity-Channel SMG Gap Bound):
    1. **Exact Lüscher Finite-Volume Pion Shift Envelope:** For all `C > 0`, `m_π > 0`, `0 < L₁ < L₂`:
       - Exact `(m_π L)^{3/2}` square identity `((m_π L) √(m_π L))² = (m_π L)³`,
       - Strict positivity and strict decay `B(L₂) < B(L₁)` (so any `|Δm_π| ≤ B(L₂)` obeys `|Δm_π| < B(L₁)`),
       - Strict exponential ratio bound `B(L₂) / B(L₁) < exp(-m_π (L₂ - L₁))`,
       - Asymptotic vanishing `∀ ε > 0, ∃ L₀ > 0, ∀ L ≥ L₀, B(L) < ε`.
    2. **Exact Perturbative `Spin(7)` Parity-Channel Gap Bound (`H_eff(g) = H_SMG - c_g g² P_odd`, `Δ₀ = 14`):**
       - Bridges directly to `Vibe.BreakthroughAlgebra` (`H_SMG |Ω_SMG⟩ = -14 |Ω_SMG⟩`,
         `xᵀ (H_SMG + 14 I) x ≥ 0`, `28 / 28` vanishing Majorana bilinear condensates & traces,
         and exact odd-parity vanishing / commutation `[H_SMG, P_odd] = 0`),
       - Proves `Δ_mirror(g) = Δ₀ - c_g g² > 0 ↔ g² < Δ₀ / c_g` (`0 < c_g`),
       - Proves strict coupling monotonicity `|g₁| < |g₂| → Δ_mirror(g₂) < Δ_mirror(g₁)`,
       - Specializes at `Δ₀ = 14`: `0 < bnsSmgGap 14 c_g g ↔ g² < 14 / c_g` and
         `g² ≤ 7 / c_g → 7 ≤ bnsSmgGap 14 c_g g`.
       Note: Because `[H_SMG, P_odd] = 0`, `Δ = 14 - c_g g²` is an exact perturbative channel-shift
       model rather than a dynamical 4D `SU(2)_L` Monte Carlo measurement. -/
theorem thm_bns_d4_qcd_finite_volume_and_smg_gap :
    (∀ (C mPi L1 L2 : ℝ), 0 < C → 0 < mPi → 0 < L1 → L1 < L2 →
      ((mPi * L1) * Real.sqrt (mPi * L1)) ^ 2 = (mPi * L1) ^ 3 ∧
      0 < bnsLuscherShiftBound C mPi L2 ∧
      bnsLuscherShiftBound C mPi L2 < bnsLuscherShiftBound C mPi L1 ∧
      bnsLuscherShiftBound C mPi L2 / bnsLuscherShiftBound C mPi L1 <
        Real.exp (-(mPi * (L2 - L1))) ∧
      (∀ dMpi : ℝ, |dMpi| ≤ bnsLuscherShiftBound C mPi L2 →
        |dMpi| < bnsLuscherShiftBound C mPi L1)) ∧
    (∀ (C mPi eps : ℝ), 0 < C → 0 < mPi → 0 < eps →
      ∃ L0 : ℝ, 0 < L0 ∧ ∀ L : ℝ, L0 ≤ L → bnsLuscherShiftBound C mPi L < eps) ∧
    (∀ (delta0 cg g : ℝ), 0 < cg →
      (0 < bnsSmgGap delta0 cg g ↔ g ^ 2 < delta0 / cg)) ∧
    (∀ (delta0 cg g1 g2 : ℝ), 0 < cg → |g1| < |g2| →
      bnsSmgGap delta0 cg g2 < bnsSmgGap delta0 cg g1) ∧
    (∀ (cg g : ℝ), 0 < cg →
      (0 < bnsSmgGap 14 cg g ↔ g ^ 2 < 14 / cg) ∧
      (g ^ 2 ≤ 7 / cg → (7 : ℝ) ≤ bnsSmgGap 14 cg g)) ∧
    ((∀ r : Fin 16, sumFin (fun c => smgHam r c * smgGroundState c) = -14 * smgGroundState r) ∧
      (∀ x : Fin 16 → Int, 0 ≤ quadFormFin smgHamShift14 x) ∧
      (∀ a b : Fin 8, a.val < b.val →
        smgBilinearTrace a b = 0 ∧ smgBilinearCondensate a b = 0) ∧
      (∀ r c : Fin 16, (pop4 r.val % 2 = 1 ∨ pop4 c.val % 2 = 1) → smgHam r c = 0) ∧
      (∀ r c : Fin 16,
        smgMatMul smgHam bnsOddParityProj r c = smgMatMul bnsOddParityProj smgHam r c)) := by
  have hLuscherMono : ∀ (C mPi L1 L2 : ℝ), 0 < C → 0 < mPi → 0 < L1 → L1 < L2 →
      ((mPi * L1) * Real.sqrt (mPi * L1)) ^ 2 = (mPi * L1) ^ 3 ∧
      0 < bnsLuscherShiftBound C mPi L2 ∧
      bnsLuscherShiftBound C mPi L2 < bnsLuscherShiftBound C mPi L1 ∧
      bnsLuscherShiftBound C mPi L2 / bnsLuscherShiftBound C mPi L1 <
        Real.exp (-(mPi * (L2 - L1))) ∧
      (∀ dMpi : ℝ, |dMpi| ≤ bnsLuscherShiftBound C mPi L2 →
        |dMpi| < bnsLuscherShiftBound C mPi L1) := by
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
    have hPos2 : 0 < bnsLuscherShiftBound C mPi L2 :=
      div_pos (mul_pos hC (Real.exp_pos _)) hDen2
    have hLt : bnsLuscherShiftBound C mPi L2 < bnsLuscherShiftBound C mPi L1 := by
      unfold bnsLuscherShiftBound
      rw [div_lt_div_iff₀ hDen2 hDen1]
      have hNumLt : C * Real.exp (-(mPi * L2)) < C * Real.exp (-(mPi * L1)) :=
        mul_lt_mul_of_pos_left hExpLt hC
      have hNum2Pos : 0 < C * Real.exp (-(mPi * L2)) := mul_pos hC (Real.exp_pos _)
      nlinarith
    have hRatio : bnsLuscherShiftBound C mPi L2 / bnsLuscherShiftBound C mPi L1 <
        Real.exp (-(mPi * (L2 - L1))) := by
      unfold bnsLuscherShiftBound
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
      ∃ L0 : ℝ, 0 < L0 ∧ ∀ L : ℝ, L0 ≤ L → bnsLuscherShiftBound C mPi L < eps := by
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
    have hBoundLe : bnsLuscherShiftBound C mPi L ≤ C * Real.exp (-(mPi * L)) := by
      unfold bnsLuscherShiftBound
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
      (0 < bnsSmgGap delta0 cg g ↔ g ^ 2 < delta0 / cg) := by
    intro delta0 cg g hCg
    unfold bnsSmgGap
    rw [lt_div_iff₀ hCg]
    constructor <;> intro h <;> linarith
  have hSmgMono : ∀ (delta0 cg g1 g2 : ℝ), 0 < cg → |g1| < |g2| →
      bnsSmgGap delta0 cg g2 < bnsSmgGap delta0 cg g1 := by
    intro delta0 cg g1 g2 hCg hAbs
    have hSqLt : g1 ^ 2 < g2 ^ 2 := by
      have h1 : g1 ^ 2 = |g1| ^ 2 := (sq_abs g1).symm
      have h2 : g2 ^ 2 = |g2| ^ 2 := (sq_abs g2).symm
      have ha1 : 0 ≤ |g1| := abs_nonneg g1
      nlinarith
    unfold bnsSmgGap
    nlinarith
  have hSmg14 : ∀ (cg g : ℝ), 0 < cg →
      (0 < bnsSmgGap 14 cg g ↔ g ^ 2 < 14 / cg) ∧
      (g ^ 2 ≤ 7 / cg → (7 : ℝ) ≤ bnsSmgGap 14 cg g) := by
    intro cg g hCg
    refine ⟨hSmgIff 14 cg g hCg, ?_⟩
    intro hLe
    rw [le_div_iff₀ hCg] at hLe
    unfold bnsSmgGap
    linarith
  have hOddZero : ∀ r c : Fin 16,
      (pop4 r.val % 2 = 1 ∨ pop4 c.val % 2 = 1) → smgHam r c = 0 := by
    intro r c hOdd
    rw [thm_bt4a_cayley_14_terms_and_closed_form.2.2.1 r c]
    revert r c hOdd
    decide
  have hCommPOdd : ∀ r c : Fin 16,
      smgMatMul smgHam bnsOddParityProj r c = smgMatMul bnsOddParityProj smgHam r c := by
    have hEq : smgHam = smgHamClosed := by
      funext r c
      exact thm_bt4a_cayley_14_terms_and_closed_form.2.2.1 r c
    rw [hEq]
    decide
  have hBtBridge :
      (∀ r : Fin 16, sumFin (fun c => smgHam r c * smgGroundState c) = -14 * smgGroundState r) ∧
      (∀ x : Fin 16 → Int, 0 ≤ quadFormFin smgHamShift14 x) ∧
      (∀ a b : Fin 8, a.val < b.val →
        smgBilinearTrace a b = 0 ∧ smgBilinearCondensate a b = 0) ∧
      (∀ r c : Fin 16, (pop4 r.val % 2 = 1 ∨ pop4 c.val % 2 = 1) → smgHam r c = 0) ∧
      (∀ r c : Fin 16,
        smgMatMul smgHam bnsOddParityProj r c = smgMatMul bnsOddParityProj smgHam r c) :=
    ⟨thm_bt4a_smg_ground_state_and_frustration_free.2.2.1,
     fun x => (thm_bt4a_smg_sos_positivity_and_unique_ground_state x).2.1,
     thm_bt4a_smg_zero_bilinear_contamination_and_condensate,
     hOddZero,
     hCommPOdd⟩
  exact ⟨hLuscherMono, hLuscherVanish, hSmgIff, hSmgMono, hSmg14, hBtBridge⟩


/-! ## Section 6 (Headline 6): Honest Tier-C Flavor, Higgs, Continuum QCD & Chiral Gauge-SMG Boundary -/

/-- Headline 6 (Honest Tier-C Epistemic Boundary):
    Cleanly separates certified Tier A / Tier B results (dynamical Boltzmann baryogenesis,
    modular `A₄` neutrino phenomenology, 3D FCC free-scalar `L ≤ 10` finite-volume scaling, and
    the perturbative `Spin(7)` parity-channel gap bound `H_eff(g) = H_SMG - c_g g² P_odd`) from
    four genuine Tier-C open obstructions:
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
       bare-`U` global `ΔB ≠ 0` conversion, while the perturbative `Spin(7)` parity-channel gap
       bound holds on `g² < 14 / c_g` (`Δ₀ = 14`, `[H_SMG, P_odd] = 0`), leaving a dynamical 4D
       `SU(2)_L` Monte Carlo / sign-problem-free continuum chiral gauge-SMG proof honestly Tier C
       open. -/
theorem thm_bns_tier_c_flavor_higgs_and_smg_boundary :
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
        4 ≤ Vibe.DynSMGAndQCD.sqMpiL 138 aFm L → 48 ≤ L) ∧
      (∀ (aFm : ℝ) (L : ℕ), 0 < aFm → aFm ≤ 12 / 100 → L ≤ 10 →
        0 ≤ Vibe.DynSMGAndQCD.sqMpiL 138 aFm L ∧
        Vibe.DynSMGAndQCD.sqMpiL 138 aFm L < 9 / 10)) ∧
    ((∀ (n t : ℕ) (U Udag rho0 Q : Matrix (Fin n) (Fin n) ℂ),
        Udag * U = 1 →
        U * Q = Q * U →
        Matrix.trace (rho0 * Q) = 0 →
        Matrix.trace (U ^ t * rho0 * Udag ^ t * Q) = 0) ∧
      (∀ (cg g : ℝ), 0 < cg →
        (0 < bnsSmgGap 14 cg g ↔ g ^ 2 < 14 / cg))) := by
  have hMF := Vibe.ModularFlavorHiggs.thm_mf_tier_c_honest_boundary
  have hSQ := Vibe.DynSMGAndQCD.thm_sq_tier_c_continuum_qcd_and_ab_initio_nuclei_boundary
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
      0 ≤ Vibe.DynSMGAndQCD.sqMpiL 138 aFm L ∧
      Vibe.DynSMGAndQCD.sqMpiL 138 aFm L < 9 / 10 := by
    intro aFm L haPos haHi hL10
    unfold Vibe.DynSMGAndQCD.sqMpiL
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
  have hSmgWin : ∀ (cg g : ℝ), 0 < cg → (0 < bnsSmgGap 14 cg g ↔ g ^ 2 < 14 / cg) :=
    fun cg g hCg => (thm_bns_d4_qcd_finite_volume_and_smg_gap.2.2.2.2.1 cg g hCg).1
  exact ⟨hMF.2.1, hBg, ⟨hSQ.1, hL10⟩, ⟨hMF.2.2.2, hSmgWin⟩⟩

end BaryogenesisNeutrinoSMG
end Vibe

end
