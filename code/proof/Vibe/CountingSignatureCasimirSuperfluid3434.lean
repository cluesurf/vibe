module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
public import Mathlib.Data.Fintype.BigOperators
public import Vibe.Base.D4Roots

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Analysis.Calculus.Deriv.Inv
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.Calculus.MeanValue
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: QEC Counting Signature, Native `{4,3,4}` Casimir Scaling, Lattice Superfluidity, and Horosphere Graphene `η/s` Reduction

Lean `4.35.0` + Mathlib `v4.35.0` formalization providing four unconditional machine-checked
headline theorems accompanying the pure-Rust deterministic engine
(`code/compute/physics/counting-signature-casimir-superfluid-rust/`) and fail-closed verification
suite (`test/verify/counting-signature-casimir-superfluid.ts`).

1. **`Vibe.CountingSignatureCasimirSuperfluid3434.thm_cscs_qec_counting_signature_separability`**:
   Exact ternary quantum Hamming capacity bound for `[[24, 1, 8]]₃` (`t = 3`, `1,054,145 < 3²³`),
   exact sub-threshold logical error rate separation between `d = 8` (`d_eff = 4`) and planar
   surface codes `d = 3` (`d_eff = 2`) and `d = 5` (`d_eff = 3`), and exact `2 × 2`
   difference-in-differences separability separating an excitation-number counting floor
   `R(N, α) = ε_noise(p, d) + δ₀ φ(N)` (strictly rising in `N`, flat in amplitude structure `α`,
   and amplified in SNR by higher-distance QEC) from standard Born-rule QEC (`Δ_num = Δ_amp = 0`).

2. **`Vibe.CountingSignatureCasimirSuperfluid3434.thm_cscs_d4_casimir_attractive_scaling`**:
   Exact finite-cutoff mode-partition identity `∑_{m < 2 L} f(m) = E_P(L) + E_AP(L)` and
   even-symmetry Dirichlet half-sum decomposition for arbitrary slab thickness `L` and dispersion
   `f`, unconditional negativity of the exponentially UV-regulated 1D Casimir vacuum remainder
   `E_1D(L, ε) < 0` for all `L > 0, ε > 0`, and exact continuum IR 3D Casimir `HasDerivAt`
   identities for Dirichlet scalar (`-π² / (1440 L³)`), 2-polarization electromagnetic
   (`-π² / (720 L³)`), attractive forces `-π² / (480 L⁴)` and `-π² / (240 L⁴)`, and antiperiodic
   repulsive `+7/8` sign-flip `E_AP^(3D)(L) = E_P^(3D)(2 L) - E_P^(3D)(L) = -(7/8) E_P^(3D)(L) > 0`
   (the discrete `{4,3,4}` lattice mode-sum convergence to these continuum IR coefficients, including
   separate TE Dirichlet and TM Neumann mode sums, is verified numerically in Rust).

3. **`Vibe.CountingSignatureCasimirSuperfluid3434.thm_cscs_superfluid_goldstone_stiffness_bound`**:
   Exact Bogoliubov-Goldstone phonon dispersion `ω_B(q) = √(J q² (J q² + 2 g n₀))` with gapless
   zero mode `ω_B(0) = 0`, sonic speed `c_s = √(2 J g n₀) > 0`, strict Landau critical velocity
   lower bound `c_s < ω_B(q) / |q|` with `O(q³)` stiffening `ω_B(q) ≤ c_s |q| + J q²` for all
   `q ≠ 0`, exact ideal-gas negative control (`g = 0 → inf_{q ≠ 0} ω_B(q)/|q| = 0`), exact
   `HasDerivAt` 3D `{4,3,4}` phase-twist energy `E_3D(φ) = 2 J n₀ L³ (1 - cos(φ / L))` giving
   superfluid stiffness `ρ_s = E_3D''(0) / L = 2 J n₀ > 0` (matching the Rust 3D GP convention
   `ΔE_3D(φ) = (1 / 2) ρ_s L φ²`) with quartic bracket
   `(1/2)(2 J n₀) L φ² - (J n₀ / (12 L)) φ⁴ ≤ E_3D(φ) ≤ (1/2)(2 J n₀) L φ²`, discrete `{4,3,4}`
   kinetic band bounds `0 ≤ ε_lat(k) ≤ 12 J`, and exact integer topological stability of quantized
   `2π n` vortex circulation under continuous deformations smaller than `2π`.

4. **`Vibe.CountingSignatureCasimirSuperfluid3434.thm_cscs_horosphere_graphene_viscosity_reduction`**:
   Exact 4D `D4Q25` → 3D `{4,3,4}` horosphere `D3Q19` → 2D graphene sheet `D2Q9` dimensional
   reduction directly from `Vibe.Base.D4.root24`, including explicit finite fiber-sum proofs
   certifying that summing `D4Q25` weights over the `c₃` fiber collapses onto the exact `19`
   `D3Q19` velocities with weights `(1/3, 6 × 1/18, 12 × 1/36)` (and `0` on all `8` corners) and
   summing over `(c₂, c₃)` collapses onto the exact `9` `D2Q9` velocities with weights
   `(4/9, 4 × 1/9, 4 × 1/36)`, exact `O(3)` and `O(2)` rank-2 and rank-4 tensor isotropy and
   quartic contraction `∑ w_q (c_q · k)⁴ = (1/3) |k|⁴` (cancelling `O(k⁴ a²)` anisotropy),
   explicit broken-symmetry `ℤ²` (`D2Q5`) rank-4 failure witness (`∑ w_q c_{q,0}² c_{q,1}² = 0 ≠ 1/9`),
   algebraic comparison of the Tier-C classical Chapman-Enskog scaling correspondence
   `ν_lat / c_s = (√3 / 3)(τ - 1/2)` against the holographic KSS reference value `1 / (4π)`
   (identifying `τ_KSS = 1/2 + √3 / (4π)` without claiming a quantum KSS derivation), and exact
   Poiseuille normalized curvature relation `κ(R) = 3 (1 - 1 / R)`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace CountingSignatureCasimirSuperfluid3434

/-! ## Section 0: Shared Calculus & Finite-Sum Helpers -/

private theorem cscs_nonneg_of_hasDerivAt_nonneg (g g' : ℝ → ℝ) (hg0 : g 0 = 0)
    (hD : ∀ t : ℝ, HasDerivAt g (g' t) t) (hPos : ∀ t : ℝ, 0 ≤ t → 0 ≤ g' t) :
    ∀ x : ℝ, 0 ≤ x → 0 ≤ g x := by
  intro x hx
  exact image_le_of_deriv_right_le_deriv_boundary
    (f := fun _ : ℝ => (0 : ℝ)) (f' := fun _ : ℝ => (0 : ℝ))
    (B := g) (B' := g') (a := 0) (b := x)
    (fun t _ => (hasDerivAt_const t (0 : ℝ)).continuousAt.continuousWithinAt)
    (fun t _ => (hasDerivAt_const t (0 : ℝ)).hasDerivWithinAt)
    (by rw [hg0])
    (fun t _ => (hD t).continuousAt.continuousWithinAt)
    (fun t _ => (hD t).hasDerivWithinAt)
    (fun t ht => hPos t ht.1)
    ⟨hx, le_rfl⟩

private theorem cscs_exp_neg_deriv (t : ℝ) :
    HasDerivAt (fun s : ℝ => Real.exp (-s)) (-Real.exp (-t)) t := by
  have h1 : HasDerivAt (fun s : ℝ => -s) (-1 : ℝ) t := (hasDerivAt_id t).neg
  have h2 := (Real.hasDerivAt_exp (-t)).comp t h1
  simpa only [Function.comp_def, mul_neg_one] using h2

private theorem cscs_sinh_cubic_bound (u : ℝ) (hu : 0 ≤ u) :
    2 * u + u ^ 3 / 3 ≤ Real.exp u - Real.exp (-u) := by
  have h0 : ∀ t : ℝ, 0 ≤ Real.exp t + Real.exp (-t) - 2 := by
    intro t
    have hPos : 0 < Real.exp t := Real.exp_pos t
    have hInv : Real.exp (-t) = (Real.exp t)⁻¹ := Real.exp_neg t
    have hMul : (Real.exp t + Real.exp (-t) - 2) * Real.exp t = (Real.exp t - 1) ^ 2 := by
      rw [hInv]
      have hCancel : (Real.exp t)⁻¹ * Real.exp t = 1 := inv_mul_cancel₀ (ne_of_gt hPos)
      calc
        (Real.exp t + (Real.exp t)⁻¹ - 2) * Real.exp t
            = Real.exp t * Real.exp t + (Real.exp t)⁻¹ * Real.exp t - 2 * Real.exp t := by ring
        _ = Real.exp t * Real.exp t + 1 - 2 * Real.exp t := by rw [hCancel]
        _ = (Real.exp t - 1) ^ 2 := by ring
    have hSq : 0 ≤ (Real.exp t - 1) ^ 2 := sq_nonneg _
    nlinarith
  have h1 : ∀ t : ℝ, 0 ≤ t → 0 ≤ Real.exp t - Real.exp (-t) - 2 * t := by
    refine cscs_nonneg_of_hasDerivAt_nonneg
      (fun t => Real.exp t - Real.exp (-t) - 2 * t)
      (fun t => Real.exp t + Real.exp (-t) - 2)
      (by simp) ?_ (fun t _ => h0 t)
    intro t
    have hA := (Real.hasDerivAt_exp t).sub (cscs_exp_neg_deriv t)
    have hB : HasDerivAt (fun s : ℝ => 2 * s) (2 * 1) t := (hasDerivAt_id t).const_mul 2
    refine (hA.sub hB).congr_deriv ?_
    ring
  have h2 : ∀ t : ℝ, 0 ≤ t → 0 ≤ Real.exp t + Real.exp (-t) - 2 - t ^ 2 := by
    refine cscs_nonneg_of_hasDerivAt_nonneg
      (fun t => Real.exp t + Real.exp (-t) - 2 - t ^ 2)
      (fun t => Real.exp t - Real.exp (-t) - 2 * t)
      (by norm_num) ?_ h1
    intro t
    have hA := ((Real.hasDerivAt_exp t).add (cscs_exp_neg_deriv t)).sub (hasDerivAt_const t (2 : ℝ))
    have hB : HasDerivAt (fun s : ℝ => s ^ 2) ((2 : ℕ) * t ^ (2 - 1)) t := hasDerivAt_pow 2 t
    refine (hA.sub hB).congr_deriv ?_
    have hSub : (2 : ℕ) - 1 = 1 := rfl
    rw [hSub]
    push_cast
    ring
  have h3 : ∀ t : ℝ, 0 ≤ t → 0 ≤ Real.exp t - Real.exp (-t) - 2 * t - t ^ 3 / 3 := by
    refine cscs_nonneg_of_hasDerivAt_nonneg
      (fun t => Real.exp t - Real.exp (-t) - 2 * t - t ^ 3 / 3)
      (fun t => Real.exp t + Real.exp (-t) - 2 - t ^ 2)
      (by simp) ?_ h2
    intro t
    have hA := ((Real.hasDerivAt_exp t).sub (cscs_exp_neg_deriv t)).sub
      ((hasDerivAt_id t).const_mul 2)
    have hPow : HasDerivAt (fun s : ℝ => s ^ 3) ((3 : ℕ) * t ^ (3 - 1)) t := hasDerivAt_pow 3 t
    have hDiv : HasDerivAt (fun s : ℝ => s ^ 3 / 3) (((3 : ℕ) * t ^ (3 - 1)) / 3) t :=
      hPow.div_const 3
    refine (hA.sub hDiv).congr_deriv ?_
    have hSub : (3 : ℕ) - 1 = 2 := rfl
    rw [hSub]
    push_cast
    ring
  linarith [h3 u hu]

private theorem cscs_one_sub_cos_bounds (x : ℝ) :
    0 ≤ x ^ 2 / 2 - (1 - Real.cos x) ∧
    x ^ 2 / 2 - (1 - Real.cos x) ≤ x ^ 4 / 24 := by
  have hCosLe1 : ∀ t : ℝ, Real.cos t ≤ 1 := fun t => by
    have h := Real.sin_sq_add_cos_sq t
    nlinarith [sq_nonneg (Real.sin t)]
  have hg1 : ∀ t : ℝ, 0 ≤ t → 0 ≤ t - Real.sin t :=
    cscs_nonneg_of_hasDerivAt_nonneg
      (fun t => t - Real.sin t) (fun t => 1 - Real.cos t) (by simp)
      (fun t => (hasDerivAt_id t).sub (Real.hasDerivAt_sin t))
      (fun t _ => by linarith [hCosLe1 t])
  have hg2 : ∀ t : ℝ, 0 ≤ t → 0 ≤ t ^ 2 / 2 - (1 - Real.cos t) := by
    refine cscs_nonneg_of_hasDerivAt_nonneg
      (fun t => t ^ 2 / 2 - (1 - Real.cos t)) (fun t => t - Real.sin t) (by simp) ?_ hg1
    intro t
    have h1 : HasDerivAt (fun s : ℝ => s ^ 2 / 2) (((2 : ℕ) * t ^ (2 - 1)) / 2) t :=
      (hasDerivAt_pow 2 t).div_const 2
    have h2 : HasDerivAt (fun s : ℝ => 1 - Real.cos s) (0 - -Real.sin t) t :=
      (hasDerivAt_const t (1 : ℝ)).sub (Real.hasDerivAt_cos t)
    refine (h1.sub h2).congr_deriv ?_
    have hSub : (2 : ℕ) - 1 = 1 := rfl
    rw [hSub]
    push_cast
    ring
  have hg3 : ∀ t : ℝ, 0 ≤ t → 0 ≤ t ^ 3 / 6 - (t - Real.sin t) := by
    refine cscs_nonneg_of_hasDerivAt_nonneg
      (fun t => t ^ 3 / 6 - (t - Real.sin t)) (fun t => t ^ 2 / 2 - (1 - Real.cos t)) (by simp) ?_ hg2
    intro t
    have h1 : HasDerivAt (fun s : ℝ => s ^ 3 / 6) (((3 : ℕ) * t ^ (3 - 1)) / 6) t :=
      (hasDerivAt_pow 3 t).div_const 6
    have h2 : HasDerivAt (fun s : ℝ => s - Real.sin s) (1 - Real.cos t) t :=
      (hasDerivAt_id t).sub (Real.hasDerivAt_sin t)
    refine (h1.sub h2).congr_deriv ?_
    have hSub : (3 : ℕ) - 1 = 2 := rfl
    rw [hSub]
    push_cast
    ring
  have hg4 : ∀ t : ℝ, 0 ≤ t → 0 ≤ t ^ 4 / 24 - (t ^ 2 / 2 - (1 - Real.cos t)) := by
    refine cscs_nonneg_of_hasDerivAt_nonneg
      (fun t => t ^ 4 / 24 - (t ^ 2 / 2 - (1 - Real.cos t)))
      (fun t => t ^ 3 / 6 - (t - Real.sin t)) (by simp) ?_ hg3
    intro t
    have h1 : HasDerivAt (fun s : ℝ => s ^ 4 / 24) (((4 : ℕ) * t ^ (4 - 1)) / 24) t :=
      (hasDerivAt_pow 4 t).div_const 24
    have h2 : HasDerivAt (fun s : ℝ => s ^ 2 / 2 - (1 - Real.cos s))
        (((2 : ℕ) * t ^ (2 - 1)) / 2 - (0 - -Real.sin t)) t :=
      ((hasDerivAt_pow 2 t).div_const 2).sub ((hasDerivAt_const t (1 : ℝ)).sub (Real.hasDerivAt_cos t))
    refine (h1.sub h2).congr_deriv ?_
    have hSub4 : (4 : ℕ) - 1 = 3 := rfl
    have hSub2 : (2 : ℕ) - 1 = 1 := rfl
    rw [hSub4, hSub2]
    push_cast
    ring
  by_cases hx : 0 ≤ x
  · exact ⟨hg2 x hx, by linarith [hg4 x hx]⟩
  · have hNeg : 0 ≤ -x := by linarith
    have hLow := hg2 (-x) hNeg
    have hUp := hg4 (-x) hNeg
    rw [Real.cos_neg] at hLow hUp
    have hSq : (-x) ^ 2 = x ^ 2 := by ring
    have hPow4 : (-x) ^ 4 = x ^ 4 := by ring
    rw [hSq] at hLow hUp
    rw [hPow4] at hUp
    exact ⟨hLow, by linarith⟩


/-! ## Section 1: Open-Access QEC Counting-Signature Separability & `[[24, 1, 8]]₃` Scaling -/

/-- Leading sub-threshold logical error rate `P_L(A, d_eff, p) = A p^{d_eff}`. -/
def cscsLeadError (A : ℝ) (dEff : ℕ) (p : ℝ) : ℝ :=
  A * p ^ dEff

/-- Residual logical error rate under a counting-substrate floor `δ₀ φ(N)` at noise level `ε_noise`,
    strictly independent of amplitude structure `α` at fixed excitation number `N`. -/
def cscsCountingResidual (epsNoise delta0 : ℝ) (phi : ℕ → ℝ) (N : ℕ) (_amp : ℝ) : ℝ :=
  epsNoise + delta0 * phi N

/-- Standard Born-rule QEC residual error rate `ε_noise`, flat in both excitation number `N` and
    amplitude structure `α`. -/
def cscsQmResidual (epsNoise : ℝ) (_N : ℕ) (_amp : ℝ) : ℝ :=
  epsNoise

/-- Exact ternary quantum Hamming ball volume `∑_{j = 0}^3 C(24, j) 8^j` for `[[24, 1, 8]]₃`. -/
def cscsHc24HammingBall : ℕ :=
  1 + 24 * 8 + 276 * 64 + 2024 * 512

private theorem cscs_hc24_hamming_cert :
    cscsHc24HammingBall = 1054145 ∧
    cscsHc24HammingBall < 3 ^ 23 ∧
    2 * 3 + 1 < 8 := by
  decide

/-- Headline Theorem 1 (QEC Sub-Threshold Scaling Separation & Counting-Signature Separability):
    1. Exact ternary quantum Hamming bound for `[[24, 1, 8]]₃` (`t = 3`, `1,054,145 < 3²³`).
    2. Exact sub-threshold logical error rate separation between `d = 8` (`d_eff = 4`) and planar
       surface codes `d = 3` (`d_eff = 2`) and `d = 5` (`d_eff = 3`):
       `P_L(A₈, 4, p) / P_L(A₃, 2, p) = (A₈ / A₃) p²`,
       `P_L(A₈, 4, p) / P_L(A₅, 3, p) = (A₈ / A₅) p`,
       with strict domination `P_L(A₈, 4, p) < P_L(A₅, 3, p)` for `0 < p < A₅ / A₈` and
       `P_L(A₈, 4, p) < P_L(A₃, 2, p)` for `0 < p` with `p² < A₃ / A₈`.
    3. Exact `2 × 2` counting-signature difference-in-differences separability:
       - At fixed excitation number `N`, both models have zero amplitude contrast (`Δ_amp = 0`).
       - Across distinct excitation numbers `N₁, N₂`, the noise floor `ε_noise` cancels identically:
         `Δ_num = δ₀ (φ(N₂) - φ(N₁))` for the counting substrate versus `0` for standard QM.
       - Whenever `φ(N₁) < φ(N₂)`, `Δ_num > 0 ↔ δ₀ > 0`.
       - Higher-distance QEC (`0 < ε_hi < ε_lo`) strictly amplifies the counting-signature
         signal-to-noise ratio `Δ_num / ε_lo < Δ_num / ε_hi`. -/
theorem thm_cscs_qec_counting_signature_separability :
    (cscsHc24HammingBall = 1054145 ∧ cscsHc24HammingBall < 3 ^ 23 ∧ 2 * 3 + 1 < 8) ∧
    (∀ A8 A5 A3 p : ℝ, 0 < A8 → 0 < A5 → 0 < A3 → 0 < p →
      cscsLeadError A8 4 p / cscsLeadError A3 2 p = (A8 / A3) * p ^ 2 ∧
      cscsLeadError A8 4 p / cscsLeadError A5 3 p = (A8 / A5) * p ∧
      (p < A5 / A8 → cscsLeadError A8 4 p < cscsLeadError A5 3 p) ∧
      (p ^ 2 < A3 / A8 → cscsLeadError A8 4 p < cscsLeadError A3 2 p)) ∧
    (∀ (epsNoise delta0 a1 a2 : ℝ) (phi : ℕ → ℝ) (N1 N2 : ℕ),
      cscsCountingResidual epsNoise delta0 phi N1 a2 -
        cscsCountingResidual epsNoise delta0 phi N1 a1 = 0 ∧
      cscsQmResidual epsNoise N1 a2 - cscsQmResidual epsNoise N1 a1 = 0 ∧
      cscsCountingResidual epsNoise delta0 phi N2 a1 -
        cscsCountingResidual epsNoise delta0 phi N1 a1 = delta0 * (phi N2 - phi N1) ∧
      cscsQmResidual epsNoise N2 a1 - cscsQmResidual epsNoise N1 a1 = 0 ∧
      (phi N1 < phi N2 →
        (0 < cscsCountingResidual epsNoise delta0 phi N2 a1 -
          cscsCountingResidual epsNoise delta0 phi N1 a1 ↔ 0 < delta0))) ∧
    (∀ (epsHi epsLo delta0 : ℝ) (phi : ℕ → ℝ) (N1 N2 : ℕ),
      0 < epsHi → epsHi < epsLo → 0 < delta0 → phi N1 < phi N2 →
      (delta0 * (phi N2 - phi N1)) / epsLo < (delta0 * (phi N2 - phi N1)) / epsHi) := by
  refine ⟨cscs_hc24_hamming_cert, ?_, ?_, ?_⟩
  · intro A8 A5 A3 p hA8 _hA5 _hA3 hp
    have hp2Pos : 0 < p ^ 2 := sq_pos_of_pos hp
    have hp3Pos : 0 < p ^ 3 := pow_pos hp 3
    have hp2Ne : p ^ 2 ≠ 0 := ne_of_gt hp2Pos
    have hp3Ne : p ^ 3 ≠ 0 := ne_of_gt hp3Pos
    refine ⟨?_, ?_, ?_, ?_⟩
    · unfold cscsLeadError
      rw [show A8 * p ^ 4 = (A8 * p ^ 2) * p ^ 2 by ring]
      rw [mul_div_mul_right _ _ hp2Ne]
      ring
    · unfold cscsLeadError
      rw [show A8 * p ^ 4 = (A8 * p) * p ^ 3 by ring]
      rw [mul_div_mul_right _ _ hp3Ne]
      ring
    · intro hpLt
      unfold cscsLeadError
      have hMul : p * A8 < A5 := (lt_div_iff₀ hA8).mp hpLt
      have hStep : (A8 * p) * p ^ 3 < A5 * p ^ 3 := mul_lt_mul_of_pos_right (by linarith) hp3Pos
      linarith [show A8 * p ^ 4 = (A8 * p) * p ^ 3 by ring]
    · intro hp2Lt
      unfold cscsLeadError
      have hMul : p ^ 2 * A8 < A3 := (lt_div_iff₀ hA8).mp hp2Lt
      have hStep : (A8 * p ^ 2) * p ^ 2 < A3 * p ^ 2 := mul_lt_mul_of_pos_right (by linarith) hp2Pos
      linarith [show A8 * p ^ 4 = (A8 * p ^ 2) * p ^ 2 by ring]
  · intro epsNoise delta0 a1 a2 phi N1 N2
    unfold cscsCountingResidual cscsQmResidual
    refine ⟨by ring, by ring, by ring, by ring, ?_⟩
    intro hPhi
    have hDiffPos : 0 < phi N2 - phi N1 := by linarith
    have hEq : epsNoise + delta0 * phi N2 - (epsNoise + delta0 * phi N1) = delta0 * (phi N2 - phi N1) := by
      ring
    rw [hEq]
    constructor
    · intro hPos
      nlinarith
    · intro hDel
      exact mul_pos hDel hDiffPos
  · intro epsHi epsLo delta0 phi N1 N2 hHi hLt hDel hPhi
    have hSigPos : 0 < delta0 * (phi N2 - phi N1) := mul_pos hDel (by linarith)
    exact div_lt_div_of_pos_left hSigPos hHi hLt


/-! ## Section 2: Native `{4,3,4}` Casimir Mode-Partition, UV-Regulated Negativity & `1 / L³` Scaling -/

/-- Even-mode (periodic on length `L`) finite sum `∑_{n < L} f(2 n)`. -/
def cscsPeriodicSum (f : ℕ → ℝ) (L : ℕ) : ℝ :=
  ∑ n ∈ Finset.range L, f (2 * n)

/-- Odd-mode (antiperiodic on length `L`) finite sum `∑_{n < L} f(2 n + 1)`. -/
def cscsAntiPeriodicSum (f : ℕ → ℝ) (L : ℕ) : ℝ :=
  ∑ n ∈ Finset.range L, f (2 * n + 1)

/-- UV-subtracted exponentially regulated 1D Dirichlet Casimir vacuum energy
    `E_1D(L, ε) = (π / (2 L)) (exp(x) / (exp(x) - 1)² - 1 / x²)` at `x = ε π / L`. -/
noncomputable def cscsCasimir1DReg (L eps : ℝ) : ℝ :=
  let x := eps * Real.pi / L
  (Real.pi / (2 * L)) * (Real.exp x / (Real.exp x - 1) ^ 2 - 1 / x ^ 2)

/-- 3D `{4,3,4}` continuum IR periodic scalar Casimir energy per unit transverse area
    `E_P^(3D)(L) = -π² / (90 L³)`. -/
noncomputable def cscsCasimir3DPeriodic (L : ℝ) : ℝ :=
  -(Real.pi ^ 2 / (90 * L ^ 3))

/-- 3D `{4,3,4}` continuum IR antiperiodic scalar Casimir energy `E_P(2 L) - E_P(L)`. -/
noncomputable def cscsCasimir3DAntiPeriodic (L : ℝ) : ℝ :=
  cscsCasimir3DPeriodic (2 * L) - cscsCasimir3DPeriodic L

/-- 3D `{4,3,4}` continuum IR Dirichlet scalar Casimir energy `-π² / (1440 L³)`. -/
noncomputable def cscsCasimir3DDirichletScalar (L : ℝ) : ℝ :=
  -(Real.pi ^ 2 / (1440 * L ^ 3))

/-- 3D `{4,3,4}` continuum IR 2-polarization electromagnetic Casimir energy `-π² / (720 L³)`. -/
noncomputable def cscsCasimir3DDirichletEM (L : ℝ) : ℝ :=
  2 * cscsCasimir3DDirichletScalar L

private theorem cscs_mode_partition_even_odd (f : ℕ → ℝ) :
    ∀ L : ℕ, ∑ m ∈ Finset.range (2 * L), f m = cscsPeriodicSum f L + cscsAntiPeriodicSum f L
  | 0 => by
      unfold cscsPeriodicSum cscsAntiPeriodicSum
      simp
  | L + 1 => by
      have ih := cscs_mode_partition_even_odd f L
      unfold cscsPeriodicSum cscsAntiPeriodicSum at ih ⊢
      rw [show 2 * (L + 1) = (2 * L + 1) + 1 by omega]
      rw [Finset.sum_range_succ, Finset.sum_range_succ, ih,
        Finset.sum_range_succ, Finset.sum_range_succ]
      ring

private theorem cscs_sum_range_reverse (g : ℕ → ℝ) :
    ∀ m : ℕ, ∑ i ∈ Finset.range m, g (m - 1 - i) = ∑ i ∈ Finset.range m, g i
  | 0 => by simp
  | m + 1 => by
      have ih := cscs_sum_range_reverse g m
      rw [Finset.sum_range_succ' (fun i => g (m + 1 - 1 - i)) m, Finset.sum_range_succ]
      have hCongr :
          (∑ i ∈ Finset.range m, g (m + 1 - 1 - (i + 1))) = ∑ i ∈ Finset.range m, g (m - 1 - i) :=
        Finset.sum_congr rfl fun i _ => congrArg g (by omega)
      have hTop : g (m + 1 - 1 - 0) = g m := congrArg g (by omega)
      rw [hCongr, hTop, ih]

private theorem cscs_dirichlet_half_sum (f : ℕ → ℝ) (k : ℕ)
    (hEven : ∀ n : ℕ, n < k → f (2 * (k + 1) - (n + 1)) = f (n + 1)) :
    ∑ m ∈ Finset.range (2 * (k + 1)), f m =
      f 0 + f (k + 1) + 2 * ∑ n ∈ Finset.range k, f (n + 1) := by
  rw [show 2 * (k + 1) = (k + 1) + (k + 1) by omega, Finset.sum_range_add]
  rw [Finset.sum_range_succ' f k, Finset.sum_range_succ' (fun j => f (k + 1 + j)) k]
  have hMirror :
      ∑ n ∈ Finset.range k, f (k + 1 + (n + 1)) = ∑ n ∈ Finset.range k, f (n + 1) := by
    have hEq :
        ∑ n ∈ Finset.range k, f (k + 1 + (n + 1)) =
          ∑ n ∈ Finset.range k, f ((k - 1 - n) + 1) := by
      refine Finset.sum_congr rfl fun n hn => ?_
      have hnLt : n < k := Finset.mem_range.mp hn
      have hRevLt : k - 1 - n < k := by omega
      have hIdx : k + 1 + (n + 1) = 2 * (k + 1) - ((k - 1 - n) + 1) := by omega
      rw [hIdx, hEven (k - 1 - n) hRevLt]
    rw [hEq]
    exact cscs_sum_range_reverse (fun i => f (i + 1)) k
  rw [hMirror, Nat.add_zero]
  ring

private theorem cscs_casimir_1d_reg_neg (L eps : ℝ) (hL : 0 < L) (hEps : 0 < eps) :
    cscsCasimir1DReg L eps < 0 := by
  unfold cscsCasimir1DReg
  set x : ℝ := eps * Real.pi / L
  have hxPos : 0 < x := div_pos (mul_pos hEps Real.pi_pos) hL
  have huPos : 0 < x / 2 := by linarith
  have hSinh := cscs_sinh_cubic_bound (x / 2) (le_of_lt huPos)
  have hDiffStrict : x < Real.exp (x / 2) - Real.exp (-(x / 2)) := by
    have hCubPos : 0 < (x / 2) ^ 3 / 3 := by positivity
    linarith
  have hExpHalfPos : 0 < Real.exp (x / 2) := Real.exp_pos (x / 2)
  have hExpPos : 0 < Real.exp x := Real.exp_pos x
  have hExpSq : Real.exp (x / 2) * Real.exp (x / 2) = Real.exp x := by
    rw [← Real.exp_add]
    congr 1
    ring
  have hExpProd : Real.exp (x / 2) * Real.exp (-(x / 2)) = 1 := by
    rw [← Real.exp_add]
    simp
  have hScale : (Real.exp (x / 2) - Real.exp (-(x / 2))) * Real.exp (x / 2) = Real.exp x - 1 := by
    calc
      (Real.exp (x / 2) - Real.exp (-(x / 2))) * Real.exp (x / 2)
          = Real.exp (x / 2) * Real.exp (x / 2) - Real.exp (x / 2) * Real.exp (-(x / 2)) := by ring
      _ = Real.exp x - 1 := by rw [hExpSq, hExpProd]
  have hGt : x * Real.exp (x / 2) < Real.exp x - 1 := by
    have h := mul_lt_mul_of_pos_right hDiffStrict hExpHalfPos
    rwa [hScale] at h
  have hXExpPos : 0 < x * Real.exp (x / 2) := mul_pos hxPos hExpHalfPos
  have hExpSubPos : 0 < Real.exp x - 1 := by linarith
  have hSqLt : (x * Real.exp (x / 2)) ^ 2 < (Real.exp x - 1) ^ 2 := by nlinarith
  have hLhsEq : (x * Real.exp (x / 2)) ^ 2 = x ^ 2 * Real.exp x := by
    calc
      (x * Real.exp (x / 2)) ^ 2 = x ^ 2 * (Real.exp (x / 2) * Real.exp (x / 2)) := by ring
      _ = x ^ 2 * Real.exp x := by rw [hExpSq]
  rw [hLhsEq] at hSqLt
  have hx2Pos : 0 < x ^ 2 := sq_pos_of_pos hxPos
  have hDenPos : 0 < (Real.exp x - 1) ^ 2 := sq_pos_of_pos hExpSubPos
  have hFracLt : Real.exp x / (Real.exp x - 1) ^ 2 < 1 / x ^ 2 := by
    rw [div_lt_div_iff₀ hDenPos hx2Pos]
    linarith
  have hPrefPos : 0 < Real.pi / (2 * L) := div_pos Real.pi_pos (by linarith)
  have hDiffNeg : Real.exp x / (Real.exp x - 1) ^ 2 - 1 / x ^ 2 < 0 := by linarith
  nlinarith

private theorem cscs_inv_cube_deriv (L : ℝ) (hL : L ≠ 0) :
    HasDerivAt (fun t : ℝ => (t ^ 3)⁻¹) (-(3 / L ^ 4)) L := by
  have hPow : HasDerivAt (fun t : ℝ => t ^ 3) ((3 : ℕ) * L ^ (3 - 1)) L := hasDerivAt_pow 3 L
  have hInv := hPow.inv (pow_ne_zero 3 hL)
  refine hInv.congr_deriv ?_
  have hL2 : L ^ 2 ≠ 0 := pow_ne_zero 2 hL
  have hNat : ((3 : ℕ) : ℝ) = 3 := by norm_num
  have hSub : (3 : ℕ) - 1 = 2 := rfl
  rw [hNat, hSub]
  calc
    -(3 * L ^ 2) / (L ^ 3) ^ 2
        = (-(3 : ℝ) * L ^ 2) / (L ^ 4 * L ^ 2) := by ring
    _ = -(3 : ℝ) / L ^ 4 := mul_div_mul_right (-(3 : ℝ)) (L ^ 4) hL2
    _ = -(3 / L ^ 4) := by ring

/-- Headline Theorem 2 (Casimir Mode-Partition, UV-Regulated 1D Negativity & Continuum IR `1/L³` Scaling):
    1. Exact discrete finite-cutoff mode partition `∑_{m < 2 L} f(m) = E_P(L) + E_AP(L)` for every
       `L : ℕ` and arbitrary dispersion `f : ℕ → ℝ`, together with the exact even-symmetry
       Dirichlet decomposition `∑_{m < 2(k+1)} f(m) = f(0) + f(k+1) + 2 ∑_{n < k} f(n+1)`.
    2. Unconditional negativity of the smooth exponentially UV-regulated 1D Dirichlet Casimir
       remainder `E_1D(L, ε) < 0` for ALL `L > 0, ε > 0`.
    3. Exact continuum IR 3D Casimir `HasDerivAt` identities for Dirichlet scalar
       (`-π² / (1440 L³) < 0`) and 2-polarization EM (`-π² / (720 L³) < 0`) vacuum energies,
       attractive forces `F_D(L) = -∂E_D/∂L = -π² / (480 L⁴) < 0` and
       `F_EM(L) = -π² / (240 L⁴) < 0`, exact Dirichlet-to-periodic factor
       `E_D(L) = (1 / 2) E_P(2 L)`, and exact antiperiodic repulsive `+7/8` sign-flip
       `E_AP(L) = -(7 / 8) E_P(L) = 7 π² / (720 L³) > 0` (the discrete `{4,3,4}` lattice
       mode-sum convergence to these continuum IR coefficients, including independent TE Dirichlet
       and TM Neumann sums, is verified numerically in Rust). -/
theorem thm_cscs_d4_casimir_attractive_scaling :
    (∀ (f : ℕ → ℝ) (L : ℕ),
      ∑ m ∈ Finset.range (2 * L), f m = cscsPeriodicSum f L + cscsAntiPeriodicSum f L) ∧
    (∀ (f : ℕ → ℝ) (k : ℕ),
      (∀ n : ℕ, n < k → f (2 * (k + 1) - (n + 1)) = f (n + 1)) →
      ∑ m ∈ Finset.range (2 * (k + 1)), f m =
        f 0 + f (k + 1) + 2 * ∑ n ∈ Finset.range k, f (n + 1)) ∧
    (∀ L eps : ℝ, 0 < L → 0 < eps → cscsCasimir1DReg L eps < 0) ∧
    (∀ L : ℝ, 0 < L →
      cscsCasimir3DDirichletScalar L < 0 ∧
      cscsCasimir3DDirichletEM L < 0 ∧
      cscsCasimir3DDirichletScalar L = (1 / 2 : ℝ) * cscsCasimir3DPeriodic (2 * L) ∧
      cscsCasimir3DAntiPeriodic L = -(7 / 8 : ℝ) * cscsCasimir3DPeriodic L ∧
      cscsCasimir3DAntiPeriodic L = 7 * Real.pi ^ 2 / (720 * L ^ 3) ∧
      0 < cscsCasimir3DAntiPeriodic L ∧
      HasDerivAt cscsCasimir3DDirichletScalar (Real.pi ^ 2 / (480 * L ^ 4)) L ∧
      HasDerivAt cscsCasimir3DDirichletEM (Real.pi ^ 2 / (240 * L ^ 4)) L ∧
      -(Real.pi ^ 2 / (480 * L ^ 4)) < 0 ∧
      -(Real.pi ^ 2 / (240 * L ^ 4)) < 0) := by
  refine ⟨cscs_mode_partition_even_odd, cscs_dirichlet_half_sum, cscs_casimir_1d_reg_neg, ?_⟩
  intro L hL
  have hPiPos : 0 < Real.pi := Real.pi_pos
  have hPi2Pos : 0 < Real.pi ^ 2 := sq_pos_of_pos hPiPos
  have hLNe : L ≠ 0 := ne_of_gt hL
  have hInvD := cscs_inv_cube_deriv L hLNe
  have hScalarD : HasDerivAt cscsCasimir3DDirichletScalar (Real.pi ^ 2 / (480 * L ^ 4)) L := by
    have hFn : (fun t : ℝ => (-(Real.pi ^ 2 / 1440)) * (t ^ 3)⁻¹) = cscsCasimir3DDirichletScalar := by
      funext t
      unfold cscsCasimir3DDirichletScalar
      rw [div_eq_mul_inv, div_eq_mul_inv, mul_inv]
      ring
    have hMul := hInvD.const_mul (-(Real.pi ^ 2 / 1440))
    rw [hFn] at hMul
    refine hMul.congr_deriv ?_
    ring
  have hEmD : HasDerivAt cscsCasimir3DDirichletEM (Real.pi ^ 2 / (240 * L ^ 4)) L := by
    have hFn : (fun t : ℝ => 2 * cscsCasimir3DDirichletScalar t) = cscsCasimir3DDirichletEM := by
      funext t
      rfl
    have hMul := hScalarD.const_mul 2
    rw [hFn] at hMul
    refine hMul.congr_deriv ?_
    ring
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, hScalarD, hEmD, ?_, ?_⟩
  · unfold cscsCasimir3DDirichletScalar
    have hPos : 0 < Real.pi ^ 2 / (1440 * L ^ 3) := div_pos hPi2Pos (by positivity)
    linarith
  · unfold cscsCasimir3DDirichletEM cscsCasimir3DDirichletScalar
    have hPos : 0 < Real.pi ^ 2 / (1440 * L ^ 3) := div_pos hPi2Pos (by positivity)
    linarith
  · unfold cscsCasimir3DDirichletScalar cscsCasimir3DPeriodic
    ring
  · unfold cscsCasimir3DAntiPeriodic cscsCasimir3DPeriodic
    ring
  · unfold cscsCasimir3DAntiPeriodic cscsCasimir3DPeriodic
    ring
  · rw [show cscsCasimir3DAntiPeriodic L = 7 * Real.pi ^ 2 / (720 * L ^ 3) by
      unfold cscsCasimir3DAntiPeriodic cscsCasimir3DPeriodic; ring]
    exact div_pos (by positivity) (by positivity)
  · have hPos : 0 < Real.pi ^ 2 / (480 * L ^ 4) := div_pos hPi2Pos (by positivity)
    linarith
  · have hPos : 0 < Real.pi ^ 2 / (240 * L ^ 4) := div_pos hPi2Pos (by positivity)
    linarith


/-! ## Section 3: Lattice Superfluidity, Goldstone Stiffness & Landau Critical Velocity on `{4,3,4}` -/

/-- Continuum-envelope Bogoliubov-Goldstone phonon dispersion `ω_B(q) = √(J q² (J q² + 2 g n₀))`. -/
noncomputable def cscsBogoliubovOmega (J g n0 q : ℝ) : ℝ :=
  Real.sqrt ((J * q ^ 2) * (J * q ^ 2 + 2 * g * n0))

/-- Bogoliubov speed of sound `c_s = √(2 J g n₀)`. -/
noncomputable def cscsSoundSpeed (J g n0 : ℝ) : ℝ :=
  Real.sqrt (2 * J * g * n0)

/-- Discrete 3D `{4,3,4}` lattice kinetic energy `ε_lat(k) = 2 J (3 - cos k₀ - cos k₁ - cos k₂)`. -/
noncomputable def cscsLatticeKinetic3D (J : ℝ) (k : Fin 3 → ℝ) : ℝ :=
  2 * J * (3 - Real.cos (k 0) - Real.cos (k 1) - Real.cos (k 2))

/-- Total 3D `{4,3,4}` Gross-Pitaevskii phase-twist energy on an `L × L × L` torus of density `n₀`:
    `E_3D(J, n₀, L, φ) = 2 J n₀ L³ (1 - cos(φ / L)) = ∑_{x,y,z} J n₀ |e^{i φ / L} - 1|²`.
    Expanding at small `φ` gives `ΔE_3D(φ) = (1 / 2) ρ_s L φ² + O(φ⁴ / L)` with `ρ_s = 2 J n₀`,
    matching the 3D Rust phase-twist convention identically. -/
noncomputable def cscsPhaseTwistEnergy3D (J n0 L phi : ℝ) : ℝ :=
  2 * J * n0 * L ^ 3 * (1 - Real.cos (phi / L))

/-- First derivative of 3D phase-twist energy `E_3D'(φ) = 2 J n₀ L² sin(φ / L)`. -/
noncomputable def cscsPhaseTwistDeriv1 (J n0 L phi : ℝ) : ℝ :=
  2 * J * n0 * L ^ 2 * Real.sin (phi / L)

/-- Second derivative of 3D phase-twist energy `E_3D''(φ) = 2 J n₀ L cos(φ / L)`. -/
noncomputable def cscsPhaseTwistDeriv2 (J n0 L phi : ℝ) : ℝ :=
  2 * J * n0 * L * Real.cos (phi / L)

/-- Headline Theorem 3 (Superfluid Goldstone Dispersion, Stiffness `ρ_s = 2 J n₀ > 0`, Landau Velocity & Vortices):
    1. Bogoliubov-Goldstone dispersion (`J > 0, g > 0, n₀ > 0`):
       gapless zero mode `ω_B(0) = 0`, exact sonic speed `c_s = √(2 J g n₀) > 0`,
       exact `ω_B(q)² = c_s² q² + J² q⁴`, strict Landau critical velocity lower bound
       `c_s < ω_B(q) / |q|` and linear-plus-cubic upper bound `ω_B(q) ≤ c_s |q| + J q²` for all
       `q ≠ 0`.
    2. Ideal non-interacting Bose gas negative control (`g = 0`): `ω_B(J, 0, n₀, q) = J q²`, so
       for every `v > 0` there exists `q > 0` with `ω_B(J, 0, n₀, q) / q < v` (Landau velocity
       collapses to zero when `g = 0`).
    3. 3D `{4,3,4}` phase-twist superfluid stiffness (`J > 0, n₀ > 0, L > 0`): exact `HasDerivAt`
       first and second derivatives of `E_3D(φ) = 2 J n₀ L³ (1 - cos(φ / L))`, giving `E_3D(0) = 0`,
       `E_3D'(0) = 0`, positive superfluid stiffness `ρ_s = E_3D''(0) / L = 2 J n₀ > 0`, and global
       quartic bracket `(1 / 2) (2 J n₀) L φ² - (J n₀ / (12 L)) φ⁴ ≤ E_3D(φ) ≤ (1 / 2) (2 J n₀) L φ²`
       for ALL `φ : ℝ`.
    4. Exact `{4,3,4}` 3D lattice kinetic band bounds `0 ≤ ε_lat(k) ≤ 12 J` (`ε_lat(0) = 0`), and
       exact integer topological protection of quantized `2π n` vortex circulation under any
       continuous deformation changing total circulation by strictly less than `2π`. -/
theorem thm_cscs_superfluid_goldstone_stiffness_bound :
    (∀ J g n0 : ℝ, 0 < J → 0 < g → 0 < n0 →
      cscsBogoliubovOmega J g n0 0 = 0 ∧
      0 < cscsSoundSpeed J g n0 ∧
      cscsSoundSpeed J g n0 ^ 2 = 2 * J * g * n0 ∧
      (∀ q : ℝ, cscsBogoliubovOmega J g n0 q ^ 2 =
        cscsSoundSpeed J g n0 ^ 2 * q ^ 2 + J ^ 2 * q ^ 4) ∧
      (∀ q : ℝ, q ≠ 0 →
        cscsSoundSpeed J g n0 < cscsBogoliubovOmega J g n0 q / |q| ∧
        cscsBogoliubovOmega J g n0 q ≤ cscsSoundSpeed J g n0 * |q| + J * q ^ 2)) ∧
    (∀ J n0 : ℝ, 0 < J →
      (∀ q : ℝ, cscsBogoliubovOmega J 0 n0 q = J * q ^ 2) ∧
      (∀ v : ℝ, 0 < v → ∃ q : ℝ, 0 < q ∧ cscsBogoliubovOmega J 0 n0 q / q < v)) ∧
    (∀ J n0 L : ℝ, 0 < J → 0 < n0 → 0 < L →
      (∀ phi : ℝ,
        HasDerivAt (cscsPhaseTwistEnergy3D J n0 L) (cscsPhaseTwistDeriv1 J n0 L phi) phi ∧
        HasDerivAt (cscsPhaseTwistDeriv1 J n0 L) (cscsPhaseTwistDeriv2 J n0 L phi) phi) ∧
      cscsPhaseTwistEnergy3D J n0 L 0 = 0 ∧
      cscsPhaseTwistDeriv1 J n0 L 0 = 0 ∧
      cscsPhaseTwistDeriv2 J n0 L 0 / L = 2 * J * n0 ∧
      0 < cscsPhaseTwistDeriv2 J n0 L 0 / L ∧
      (∀ phi : ℝ,
        (1 / 2 : ℝ) * (2 * J * n0) * L * phi ^ 2 - (J * n0 / (12 * L)) * phi ^ 4 ≤
          cscsPhaseTwistEnergy3D J n0 L phi ∧
        cscsPhaseTwistEnergy3D J n0 L phi ≤ (1 / 2 : ℝ) * (2 * J * n0) * L * phi ^ 2)) ∧
    (∀ (J : ℝ) (k : Fin 3 → ℝ), 0 ≤ J →
      cscsLatticeKinetic3D J (fun _ => 0) = 0 ∧
      0 ≤ cscsLatticeKinetic3D J k ∧
      cscsLatticeKinetic3D J k ≤ 12 * J) ∧
    (∀ (n1 n2 : ℤ), |(2 * Real.pi * (n2 : ℝ)) - (2 * Real.pi * (n1 : ℝ))| < 2 * Real.pi →
      n1 = n2) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro J g n0 hJ hg hn0
    have hCsSqPos : 0 < 2 * J * g * n0 := by positivity
    have hCsPos : 0 < cscsSoundSpeed J g n0 := Real.sqrt_pos.mpr hCsSqPos
    have hCsSq : cscsSoundSpeed J g n0 ^ 2 = 2 * J * g * n0 := Real.sq_sqrt (le_of_lt hCsSqPos)
    have hOmSq : ∀ q : ℝ, cscsBogoliubovOmega J g n0 q ^ 2 =
        cscsSoundSpeed J g n0 ^ 2 * q ^ 2 + J ^ 2 * q ^ 4 := by
      intro q
      unfold cscsBogoliubovOmega
      have hArgNN : 0 ≤ (J * q ^ 2) * (J * q ^ 2 + 2 * g * n0) := by positivity
      rw [Real.sq_sqrt hArgNN, hCsSq]
      ring
    refine ⟨?_, hCsPos, hCsSq, hOmSq, ?_⟩
    · unfold cscsBogoliubovOmega
      simp
    · intro q hqNe
      have hAbsPos : 0 < |q| := abs_pos.mpr hqNe
      have hq2Pos : 0 < q ^ 2 := by
        have h := sq_pos_of_pos hAbsPos
        rwa [sq_abs] at h
      have hq4Pos : 0 < q ^ 4 := by
        rw [show q ^ 4 = (q ^ 2) ^ 2 by ring]
        exact sq_pos_of_pos hq2Pos
      have hOmPos : 0 < cscsBogoliubovOmega J g n0 q := by
        unfold cscsBogoliubovOmega
        exact Real.sqrt_pos.mpr (mul_pos (mul_pos hJ hq2Pos) (by positivity))
      have hLow : cscsSoundSpeed J g n0 < cscsBogoliubovOmega J g n0 q / |q| := by
        rw [lt_div_iff₀ hAbsPos]
        have hSq : (cscsSoundSpeed J g n0 * |q|) ^ 2 < cscsBogoliubovOmega J g n0 q ^ 2 := by
          rw [hOmSq q, mul_pow, sq_abs]
          have hJ2q4 : 0 < J ^ 2 * q ^ 4 := mul_pos (sq_pos_of_pos hJ) hq4Pos
          linarith
        nlinarith [mul_pos hCsPos hAbsPos, hOmPos]
      have hUp : cscsBogoliubovOmega J g n0 q ≤ cscsSoundSpeed J g n0 * |q| + J * q ^ 2 := by
        have hRhsNN : 0 ≤ cscsSoundSpeed J g n0 * |q| + J * q ^ 2 := by positivity
        have hSqLe : cscsBogoliubovOmega J g n0 q ^ 2 ≤
            (cscsSoundSpeed J g n0 * |q| + J * q ^ 2) ^ 2 := by
          rw [hOmSq q]
          have hCross : 0 ≤ 2 * (cscsSoundSpeed J g n0 * |q|) * (J * q ^ 2) := by positivity
          have hAbsSq : |q| ^ 2 = q ^ 2 := sq_abs q
          have hExp : (cscsSoundSpeed J g n0 * |q| + J * q ^ 2) ^ 2 =
              cscsSoundSpeed J g n0 ^ 2 * |q| ^ 2 +
                2 * (cscsSoundSpeed J g n0 * |q|) * (J * q ^ 2) + J ^ 2 * q ^ 4 := by ring
          rw [hExp, hAbsSq]
          linarith
        nlinarith [hOmPos, hRhsNN]
      exact ⟨hLow, hUp⟩
  · intro J n0 hJ
    have hIdeal : ∀ q : ℝ, cscsBogoliubovOmega J 0 n0 q = J * q ^ 2 := by
      intro q
      unfold cscsBogoliubovOmega
      have hArg : (J * q ^ 2) * (J * q ^ 2 + 2 * 0 * n0) = (J * q ^ 2) ^ 2 := by ring
      rw [hArg, Real.sqrt_sq (by positivity)]
    refine ⟨hIdeal, ?_⟩
    intro v hv
    refine ⟨v / (2 * J), div_pos hv (by linarith), ?_⟩
    rw [hIdeal]
    have hqPos : 0 < v / (2 * J) := div_pos hv (by linarith)
    have hqNe : v / (2 * J) ≠ 0 := ne_of_gt hqPos
    rw [show J * (v / (2 * J)) ^ 2 = (J * (v / (2 * J))) * (v / (2 * J)) by ring]
    rw [mul_div_cancel_right₀ _ hqNe]
    have hCancel : J * (v / (2 * J)) = v / 2 := by
      have hJNe : J ≠ 0 := ne_of_gt hJ
      calc
        J * (v / (2 * J)) = (v / 2) * (J / J) := by ring
        _ = (v / 2) * 1 := by rw [div_self hJNe]
        _ = v / 2 := mul_one _
    rw [hCancel]
    linarith
  · intro J n0 L hJ hn0 hL
    have hLNe : L ≠ 0 := ne_of_gt hL
    have hDerivs : ∀ phi : ℝ,
        HasDerivAt (cscsPhaseTwistEnergy3D J n0 L) (cscsPhaseTwistDeriv1 J n0 L phi) phi ∧
        HasDerivAt (cscsPhaseTwistDeriv1 J n0 L) (cscsPhaseTwistDeriv2 J n0 L phi) phi := by
      intro phi
      have hArg : HasDerivAt (fun s : ℝ => s / L) (1 / L) phi := (hasDerivAt_id phi).div_const L
      constructor
      · have hCos : HasDerivAt (fun s : ℝ => Real.cos (s / L)) (-Real.sin (phi / L) * (1 / L)) phi := by
          simpa only [Function.comp_def] using (Real.hasDerivAt_cos (phi / L)).comp phi hArg
        have hSub : HasDerivAt (fun s : ℝ => 1 - Real.cos (s / L))
            (0 - -Real.sin (phi / L) * (1 / L)) phi := (hasDerivAt_const phi (1 : ℝ)).sub hCos
        have hMul := hSub.const_mul (2 * J * n0 * L ^ 3)
        have hFn : (fun s : ℝ => 2 * J * n0 * L ^ 3 * (1 - Real.cos (s / L))) =
            cscsPhaseTwistEnergy3D J n0 L := rfl
        rw [hFn] at hMul
        refine hMul.congr_deriv ?_
        unfold cscsPhaseTwistDeriv1
        calc
          2 * J * n0 * L ^ 3 * (0 - -Real.sin (phi / L) * (1 / L))
              = 2 * J * n0 * L ^ 2 * Real.sin (phi / L) * (L / L) := by ring
          _ = 2 * J * n0 * L ^ 2 * Real.sin (phi / L) * 1 := by rw [div_self hLNe]
          _ = 2 * J * n0 * L ^ 2 * Real.sin (phi / L) := mul_one _
      · have hSin : HasDerivAt (fun s : ℝ => Real.sin (s / L)) (Real.cos (phi / L) * (1 / L)) phi := by
          simpa only [Function.comp_def] using (Real.hasDerivAt_sin (phi / L)).comp phi hArg
        have hMul := hSin.const_mul (2 * J * n0 * L ^ 2)
        have hFn : (fun s : ℝ => 2 * J * n0 * L ^ 2 * Real.sin (s / L)) =
            cscsPhaseTwistDeriv1 J n0 L := rfl
        rw [hFn] at hMul
        refine hMul.congr_deriv ?_
        unfold cscsPhaseTwistDeriv2
        calc
          2 * J * n0 * L ^ 2 * (Real.cos (phi / L) * (1 / L))
              = 2 * J * n0 * L * Real.cos (phi / L) * (L / L) := by ring
          _ = 2 * J * n0 * L * Real.cos (phi / L) * 1 := by rw [div_self hLNe]
          _ = 2 * J * n0 * L * Real.cos (phi / L) := mul_one _
    refine ⟨hDerivs, ?_, ?_, ?_, ?_, ?_⟩
    · unfold cscsPhaseTwistEnergy3D
      simp
    · unfold cscsPhaseTwistDeriv1
      simp
    · unfold cscsPhaseTwistDeriv2
      simp only [zero_div, Real.cos_zero, mul_one]
      exact mul_div_cancel_right₀ (2 * J * n0) hLNe
    · unfold cscsPhaseTwistDeriv2
      simp only [zero_div, Real.cos_zero, mul_one]
      rw [mul_div_cancel_right₀ (2 * J * n0) hLNe]
      positivity
    · intro phi
      obtain ⟨hLow, hUp⟩ := cscs_one_sub_cos_bounds (phi / L)
      have hPrefPos : 0 < 2 * J * n0 * L ^ 3 := by positivity
      have hMulLow := mul_le_mul_of_nonneg_left hLow (le_of_lt hPrefPos)
      have hMulUp := mul_le_mul_of_nonneg_left hUp (le_of_lt hPrefPos)
      have hL2Ne : L ^ 2 ≠ 0 := pow_ne_zero 2 hLNe
      have hL3Ne : L ^ 3 ≠ 0 := pow_ne_zero 3 hLNe
      have hT1 : 2 * J * n0 * L ^ 3 * ((phi / L) ^ 2 / 2) =
          (1 / 2 : ℝ) * (2 * J * n0) * L * phi ^ 2 := by
        calc
          2 * J * n0 * L ^ 3 * ((phi / L) ^ 2 / 2)
              = ((1 / 2 : ℝ) * (2 * J * n0) * L * phi ^ 2) * (L ^ 2 / L ^ 2) := by ring
          _ = ((1 / 2 : ℝ) * (2 * J * n0) * L * phi ^ 2) * 1 := by rw [div_self hL2Ne]
          _ = (1 / 2 : ℝ) * (2 * J * n0) * L * phi ^ 2 := mul_one _
      have hT2 : 2 * J * n0 * L ^ 3 * ((phi / L) ^ 4 / 24) = (J * n0 / (12 * L)) * phi ^ 4 := by
        calc
          2 * J * n0 * L ^ 3 * ((phi / L) ^ 4 / 24)
              = ((J * n0 / (12 * L)) * phi ^ 4) * (L ^ 3 / L ^ 3) := by ring
          _ = ((J * n0 / (12 * L)) * phi ^ 4) * 1 := by rw [div_self hL3Ne]
          _ = (J * n0 / (12 * L)) * phi ^ 4 := mul_one _
      unfold cscsPhaseTwistEnergy3D
      constructor
      · linarith [hMulUp, hT1, hT2]
      · linarith [hMulLow, hT1]
  · intro J k hJ
    have hCosBd : ∀ t : ℝ, -1 ≤ Real.cos t ∧ Real.cos t ≤ 1 := fun t => by
      have h := Real.sin_sq_add_cos_sq t
      have hSq : Real.cos t ^ 2 ≤ 1 := by nlinarith [sq_nonneg (Real.sin t)]
      exact ⟨by nlinarith, by nlinarith⟩
    have hc0 := hCosBd (k 0)
    have hc1 := hCosBd (k 1)
    have hc2 := hCosBd (k 2)
    unfold cscsLatticeKinetic3D
    refine ⟨by simp only [Real.cos_zero]; ring, ?_, ?_⟩
    · nlinarith
    · nlinarith
  · intro n1 n2 hLt
    have hTwoPiPos : 0 < 2 * Real.pi := by linarith [Real.pi_pos]
    have hFactor : (2 * Real.pi * (n2 : ℝ)) - (2 * Real.pi * (n1 : ℝ)) =
        (2 * Real.pi) * ((n2 - n1 : ℤ) : ℝ) := by
      push_cast
      ring
    rw [hFactor, abs_mul, abs_of_pos hTwoPiPos] at hLt
    have hAbsLt1 : |((n2 - n1 : ℤ) : ℝ)| < 1 := by nlinarith
    have hIntBounds : (-1 : ℝ) < ((n2 - n1 : ℤ) : ℝ) ∧ ((n2 - n1 : ℤ) : ℝ) < 1 :=
      abs_lt.mp hAbsLt1
    have hLowZ : (-1 : ℤ) < n2 - n1 := by exact_mod_cast hIntBounds.1
    have hUpZ : n2 - n1 < (1 : ℤ) := by exact_mod_cast hIntBounds.2
    omega


/-! ## Section 4: 4D `D4Q25` → 3D `{4,3,4}` `D3Q19` → 2D Graphene `D2Q9` Reduction & KSS `η/s` Bound -/

/-- Exact integer numerator `36 * w_q` for `D4Q25` (`12` on rest velocity, `1` on each `D₄` root). -/
def cscsD4Q25W36 (q : Fin 25) : ℕ :=
  if q.val = 0 then 12 else 1

/-- Exact integer `D4Q25` velocity coordinates (`0` for `q = 0`, `Vibe.Base.D4.root24` for `q ≥ 1`). -/
def cscsD4Q25CInt (q : Fin 25) (μ : Fin 4) : ℤ :=
  match q with
  | ⟨0, _⟩ => 0
  | ⟨k + 1, hk⟩ => Vibe.Base.D4.root24 ⟨k, Nat.lt_of_succ_lt_succ hk⟩ μ

/-- Exact `D4Q25` equilibrium weights: `w_0 = 1/3` and `w_a = 1/36` on the 24 `D₄` roots. -/
noncomputable def cscsD4Q25W (q : Fin 25) : ℝ :=
  if q.val = 0 then (1 / 3 : ℝ) else (1 / 36 : ℝ)

/-- Exact `D4Q25` velocity vectors: `c_0 = 0`, `c_{a+1} = Vibe.Base.D4.root24 a`. -/
def cscsD4Q25C (q : Fin 25) (μ : Fin 4) : ℝ :=
  match q with
  | ⟨0, _⟩ => 0
  | ⟨k + 1, hk⟩ => (Vibe.Base.D4.root24 ⟨k, Nat.lt_of_succ_lt_succ hk⟩ μ : ℝ)

/-- Exact fiber-sum weight numerator `36 * w_{D3Q19}(v_x, v_y, v_z)` obtained by summing `D4Q25`
    over the fourth bulk coordinate `c₃` onto the 3D `{4,3,4}` horosphere. -/
def cscsFiber3DW36 (vx vy vz : ℤ) : ℕ :=
  ∑ q : Fin 25,
    if cscsD4Q25CInt q 0 = vx ∧ cscsD4Q25CInt q 1 = vy ∧ cscsD4Q25CInt q 2 = vz then
      cscsD4Q25W36 q
    else 0

/-- Exact fiber-sum weight numerator `36 * w_{D2Q9}(v_x, v_y)` obtained by summing `D4Q25` over
    `(c₂, c₃)` onto the 2D graphene sheet. -/
def cscsFiber2DW36 (vx vy : ℤ) : ℕ :=
  ∑ q : Fin 25,
    if cscsD4Q25CInt q 0 = vx ∧ cscsD4Q25CInt q 1 = vy then cscsD4Q25W36 q else 0

/-- Real-valued fiber-sum weight in `D3Q19` projected from `D4Q25` along `c₃`. -/
noncomputable def cscsFiber3DW (vx vy vz : ℤ) : ℝ :=
  ∑ q : Fin 25,
    if cscsD4Q25CInt q 0 = vx ∧ cscsD4Q25CInt q 1 = vy ∧ cscsD4Q25CInt q 2 = vz then
      cscsD4Q25W q
    else 0

/-- Real-valued fiber-sum weight in `D2Q9` projected from `D4Q25` along `(c₂, c₃)`. -/
noncomputable def cscsFiber2DW (vx vy : ℤ) : ℝ :=
  ∑ q : Fin 25,
    if cscsD4Q25CInt q 0 = vx ∧ cscsD4Q25CInt q 1 = vy then cscsD4Q25W q else 0

/-- Coordinate table `{-1, 0, 1}` indexed by `Fin 3` for decidable fiber-collapse verification. -/
def cscsTritInt (t : Fin 3) : ℤ :=
  match t.val with
  | 0 => -1
  | 1 => 0
  | _ => 1

/-- 3D `{4,3,4}` horosphere projection of `D4Q25` along `x₃` (yielding `D3Q19` with weights
    `1/3`, `6 × (1/18)`, `12 × (1/36)`). -/
def cscsHoro3DC (q : Fin 25) (i : Fin 3) : ℝ :=
  cscsD4Q25C q ⟨i.val, by omega⟩

/-- 2D graphene-sheet projection of `D4Q25` along `(x₂, x₃)` (yielding `D2Q9` with weights
    `4/9`, `4 × (1/9)`, `4 × (1/36)`). -/
def cscsGraphene2DC (q : Fin 25) (a : Fin 2) : ℝ :=
  cscsD4Q25C q ⟨a.val, by omega⟩

/-- Broken-symmetry 2D `ℤ²` (`D2Q5`) control weights `w_0 = 1/3, w_axial = 1/6`. -/
noncomputable def cscsD2Q5W (q : Fin 5) : ℝ :=
  if q.val = 0 then (1 / 3 : ℝ) else (1 / 6 : ℝ)

/-- Broken-symmetry 2D `ℤ²` (`D2Q5`) control velocities `(0,0), (±1,0), (0,±1)`. -/
def cscsD2Q5C (q : Fin 5) (a : Fin 2) : ℝ :=
  match q.val, a.val with
  | 1, 0 => 1
  | 2, 0 => -1
  | 3, 1 => 1
  | 4, 1 => -1
  | _, _ => 0

/-- Real Kronecker delta on `Fin d`. -/
def cscsDelta {d : ℕ} (i j : Fin d) : ℝ :=
  if i = j then 1 else 0

/-- Tier-C classical Chapman-Enskog scaling correspondence `(ν_lat / c_s) = (√3 / 3)(τ - 1 / 2)`
    for `c_s = 1 / √3`, compared algebraically against the holographic KSS reference value `1/(4π)`
    (classical relaxation scaling only, not a quantum derivation of the KSS bound). -/
noncomputable def cscsGrapheneEtaOverS (tau : ℝ) : ℝ :=
  (Real.sqrt 3 / 3) * (tau - 1 / 2)

/-- Kovtun-Son-Starinets holographic reference value `1 / (4 π)`. -/
noncomputable def cscsKssBound : ℝ :=
  1 / (4 * Real.pi)

/-- Classical BGK relaxation parameter `τ_KSS = 1 / 2 + √3 / (4 π)` at which the Chapman-Enskog
    correspondence `ν_lat / c_s` equals the KSS reference value `1 / (4 π)`. -/
noncomputable def cscsTauKss : ℝ :=
  1 / 2 + Real.sqrt 3 / (4 * Real.pi)

/-- Normalized Poiseuille channel curvature `κ(R) = 3 (1 - 1 / R)` from center-to-mean ratio `R`. -/
noncomputable def cscsPoiseuilleKappa (R : ℝ) : ℝ :=
  3 * (1 - 1 / R)

private theorem cscs_d4q25_moments :
    (∑ q : Fin 25, cscsD4Q25W q) = 1 ∧
    (∀ μ ν : Fin 4,
      (∑ q : Fin 25, cscsD4Q25W q * cscsD4Q25C q μ * cscsD4Q25C q ν) =
        (1 / 3 : ℝ) * cscsDelta μ ν) ∧
    (∀ μ ν ρ σ : Fin 4,
      (∑ q : Fin 25,
        cscsD4Q25W q * cscsD4Q25C q μ * cscsD4Q25C q ν * cscsD4Q25C q ρ * cscsD4Q25C q σ) =
        (1 / 9 : ℝ) *
          (cscsDelta μ ν * cscsDelta ρ σ +
           cscsDelta μ ρ * cscsDelta ν σ +
           cscsDelta μ σ * cscsDelta ν ρ)) := by
  have hDeltaEq : ∀ μ ν : Fin 4, (Vibe.Base.D4.deltaZ μ ν : ℝ) = cscsDelta μ ν := by
    intro μ ν
    unfold Vibe.Base.D4.deltaZ cscsDelta
    by_cases h : μ = ν
    · simp only [h, ↓reduceIte, Int.cast_one]
    · simp only [h, ↓reduceIte, Int.cast_zero]
  have hW0 : cscsD4Q25W 0 = (1 / 3 : ℝ) := by
    unfold cscsD4Q25W
    simp only [Fin.val_zero, ↓reduceIte]
  have hWSucc : ∀ a : Fin 24, cscsD4Q25W a.succ = (1 / 36 : ℝ) := by
    intro a
    unfold cscsD4Q25W
    have hNe : a.succ.val ≠ 0 := Nat.succ_ne_zero a.val
    simp only [hNe, ↓reduceIte]
  have hC0 : ∀ μ : Fin 4, cscsD4Q25C 0 μ = 0 := fun _ => rfl
  have hCSucc : ∀ (a : Fin 24) (μ : Fin 4), cscsD4Q25C a.succ μ = (Vibe.Base.D4.root24 a μ : ℝ) :=
    fun _ _ => rfl
  refine ⟨?_, ?_, ?_⟩
  · rw [Fin.sum_univ_succ, hW0]
    simp_rw [hWSucc]
    rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
    norm_num
  · intro μ ν
    rw [Fin.sum_univ_succ, hC0 μ, mul_zero, zero_mul, zero_add]
    have hEq :
        (∑ a : Fin 24, cscsD4Q25W a.succ * cscsD4Q25C a.succ μ * cscsD4Q25C a.succ ν) =
          (1 / 36 : ℝ) * ∑ a : Fin 24, (Vibe.Base.D4.root24 a μ : ℝ) * (Vibe.Base.D4.root24 a ν : ℝ) := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun a _ => ?_
      rw [hWSucc a, hCSucc a μ, hCSucc a ν]
      ring
    have hCast := congrArg (fun z : ℤ => (z : ℝ)) (Vibe.Base.D4.root24_moment2 μ ν)
    simp only [Int.cast_sum, Int.cast_mul, Int.cast_ofNat, hDeltaEq] at hCast
    rw [hEq, hCast]
    ring
  · intro μ ν ρ σ
    rw [Fin.sum_univ_succ, hC0 μ, mul_zero, zero_mul, zero_mul, zero_mul, zero_add]
    have hEq :
        (∑ a : Fin 24,
          cscsD4Q25W a.succ * cscsD4Q25C a.succ μ * cscsD4Q25C a.succ ν *
            cscsD4Q25C a.succ ρ * cscsD4Q25C a.succ σ) =
        (1 / 36 : ℝ) *
          ∑ a : Fin 24,
            (Vibe.Base.D4.root24 a μ : ℝ) * (Vibe.Base.D4.root24 a ν : ℝ) *
              (Vibe.Base.D4.root24 a ρ : ℝ) * (Vibe.Base.D4.root24 a σ : ℝ) := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun a _ => ?_
      rw [hWSucc a, hCSucc a μ, hCSucc a ν, hCSucc a ρ, hCSucc a σ]
      ring
    have hCast := congrArg (fun z : ℤ => (z : ℝ)) (Vibe.Base.D4.root24_moment4 μ ν ρ σ)
    simp only [Int.cast_sum, Int.cast_mul, Int.cast_add, Int.cast_ofNat, hDeltaEq] at hCast
    rw [hEq, hCast]
    ring

private theorem cscs_delta_embed3 (i j : Fin 3) :
    cscsDelta (⟨i.val, by omega⟩ : Fin 4) ⟨j.val, by omega⟩ = cscsDelta i j := by
  unfold cscsDelta
  by_cases h : i = j
  · subst h; simp only [↓reduceIte]
  · have hNe : (⟨i.val, by omega⟩ : Fin 4) ≠ ⟨j.val, by omega⟩ := by
      intro hEq
      apply h
      exact Fin.ext (by simpa using congrArg Fin.val hEq)
    simp only [h, hNe, ↓reduceIte]

private theorem cscs_delta_embed2 (a b : Fin 2) :
    cscsDelta (⟨a.val, by omega⟩ : Fin 4) ⟨b.val, by omega⟩ = cscsDelta a b := by
  unfold cscsDelta
  by_cases h : a = b
  · subst h; simp only [↓reduceIte]
  · have hNe : (⟨a.val, by omega⟩ : Fin 4) ≠ ⟨b.val, by omega⟩ := by
      intro hEq
      apply h
      exact Fin.ext (by simpa using congrArg Fin.val hEq)
    simp only [h, hNe, ↓reduceIte]

private theorem cscs_d4q25_w_eq_w36 (q : Fin 25) :
    cscsD4Q25W q = (cscsD4Q25W36 q : ℝ) / 36 := by
  unfold cscsD4Q25W cscsD4Q25W36
  by_cases h : q.val = 0
  · simp only [h, ↓reduceIte]
    norm_num
  · simp only [h, ↓reduceIte]
    norm_num

private theorem cscs_fiber3d_eq_w36 (vx vy vz : ℤ) :
    cscsFiber3DW vx vy vz = (cscsFiber3DW36 vx vy vz : ℝ) / 36 := by
  unfold cscsFiber3DW cscsFiber3DW36
  rw [Nat.cast_sum, div_eq_mul_inv, Finset.sum_mul]
  refine Finset.sum_congr rfl fun q _ => ?_
  by_cases h : cscsD4Q25CInt q 0 = vx ∧ cscsD4Q25CInt q 1 = vy ∧ cscsD4Q25CInt q 2 = vz
  · rw [ite_eq_left h, ite_eq_left h, cscs_d4q25_w_eq_w36, div_eq_mul_inv]
  · rw [ite_eq_right h, ite_eq_right h, Nat.cast_zero, zero_mul]

private theorem cscs_fiber2d_eq_w36 (vx vy : ℤ) :
    cscsFiber2DW vx vy = (cscsFiber2DW36 vx vy : ℝ) / 36 := by
  unfold cscsFiber2DW cscsFiber2DW36
  rw [Nat.cast_sum, div_eq_mul_inv, Finset.sum_mul]
  refine Finset.sum_congr rfl fun q _ => ?_
  by_cases h : cscsD4Q25CInt q 0 = vx ∧ cscsD4Q25CInt q 1 = vy
  · rw [ite_eq_left h, ite_eq_left h, cscs_d4q25_w_eq_w36, div_eq_mul_inv]
  · rw [ite_eq_right h, ite_eq_right h, Nat.cast_zero, zero_mul]

private theorem cscs_fiber_collapse_cert :
    (∀ tx ty tz : Fin 3,
      let vx := cscsTritInt tx
      let vy := cscsTritInt ty
      let vz := cscsTritInt tz
      let n2 := vx * vx + vy * vy + vz * vz
      cscsFiber3DW36 vx vy vz =
        if n2 = 0 then 12 else if n2 = 1 then 2 else if n2 = 2 then 1 else 0) ∧
    (∑ tx : Fin 3, ∑ ty : Fin 3, ∑ tz : Fin 3,
      if 0 < cscsFiber3DW36 (cscsTritInt tx) (cscsTritInt ty) (cscsTritInt tz) then 1 else 0) = 19 ∧
    (∀ tx ty : Fin 3,
      let vx := cscsTritInt tx
      let vy := cscsTritInt ty
      let n2 := vx * vx + vy * vy
      cscsFiber2DW36 vx vy =
        if n2 = 0 then 16 else if n2 = 1 then 4 else 1) ∧
    (∑ tx : Fin 3, ∑ ty : Fin 3,
      if 0 < cscsFiber2DW36 (cscsTritInt tx) (cscsTritInt ty) then 1 else 0) = 9 := by
  decide

/-- Headline Theorem 4 (3D `{4,3,4}` Horosphere & 2D Graphene Viscosity Reduction from `D4Q25` + Tier-C KSS Correspondence):
    1. Exact finite fiber-sum collapses of `D4Q25`:
       - Summing `D4Q25` weights along `c₃` yields the exact `19`-velocity `D3Q19` stencil on
         `{-1, 0, 1}³` with weights `1/3` (rest), `1/18` (`6` axial), `1/36` (`12` diagonal),
         and `0` (`8` cube corners).
       - Summing `D4Q25` weights along `(c₂, c₃)` yields the exact `9`-velocity `D2Q9` stencil on
         `{-1, 0, 1}²` with weights `4/9` (rest), `1/9` (`4` axial), and `1/36` (`4` diagonal).
    2. Exact 3D `{4,3,4}` horosphere (`D3Q19`) projection of `D4Q25`:
       `∑ w_q = 1`, exact `O(3)` rank-2 moment `(1/3) δ_{ij}`, exact `O(3)` rank-4 isotropic tensor
       `(1/9)(δ_{ij} δ_{kl} + δ_{ik} δ_{jl} + δ_{il} δ_{jk})`, and exact quartic wavevector
       contraction `∑ w_q (c_q · k)⁴ = (1/3) (k₀² + k₁² + k₂²)²` (cancelling `O(k⁴ a²)` anisotropy).
    3. Exact 2D graphene sheet (`D2Q9`) projection of `D4Q25`:
       exact `O(2)` rank-2 moment `(1/3) δ_{ab}`, exact `O(2)` rank-4 isotropic tensor, and exact
       quartic wavevector contraction `∑ w_q (c_q · k)⁴ = (1/3) (k₀² + k₁²)²`, directly contrasted
       against the broken-symmetry `ℤ²` (`D2Q5`) control where `∑ w_q c_{q,0}² c_{q,1}² = 0 ≠ 1/9`.
    4. Exact algebraic threshold for the Tier-C classical Chapman-Enskog scaling correspondence
       `ν_lat / c_s = (√3 / 3)(τ - 1 / 2)` compared to the KSS reference value `1 / (4 π)`:
       `cscsGrapheneEtaOverS τ ≥ cscsKssBound ↔ cscsTauKss ≤ τ` (`τ_KSS = 1 / 2 + √3 / (4 π)`),
       together with the exact Poiseuille normalized curvature law `κ(R) = 3 (1 - 1 / R)`. -/
theorem thm_cscs_horosphere_graphene_viscosity_reduction :
    ((∀ tx ty tz : Fin 3,
        let vx := cscsTritInt tx
        let vy := cscsTritInt ty
        let vz := cscsTritInt tz
        let n2 := vx * vx + vy * vy + vz * vz
        cscsFiber3DW vx vy vz =
          if n2 = 0 then (1 / 3 : ℝ)
          else if n2 = 1 then (1 / 18 : ℝ)
          else if n2 = 2 then (1 / 36 : ℝ)
          else 0) ∧
      (∑ tx : Fin 3, ∑ ty : Fin 3, ∑ tz : Fin 3,
        if 0 < cscsFiber3DW36 (cscsTritInt tx) (cscsTritInt ty) (cscsTritInt tz) then 1 else 0) = 19 ∧
      (∀ tx ty : Fin 3,
        let vx := cscsTritInt tx
        let vy := cscsTritInt ty
        let n2 := vx * vx + vy * vy
        cscsFiber2DW vx vy =
          if n2 = 0 then (4 / 9 : ℝ)
          else if n2 = 1 then (1 / 9 : ℝ)
          else (1 / 36 : ℝ)) ∧
      (∑ tx : Fin 3, ∑ ty : Fin 3,
        if 0 < cscsFiber2DW36 (cscsTritInt tx) (cscsTritInt ty) then 1 else 0) = 9) ∧
    ((∑ q : Fin 25, cscsD4Q25W q) = 1 ∧
      (∀ i j : Fin 3,
        (∑ q : Fin 25, cscsD4Q25W q * cscsHoro3DC q i * cscsHoro3DC q j) =
          (1 / 3 : ℝ) * cscsDelta i j) ∧
      (∀ i j k l : Fin 3,
        (∑ q : Fin 25,
          cscsD4Q25W q * cscsHoro3DC q i * cscsHoro3DC q j *
            cscsHoro3DC q k * cscsHoro3DC q l) =
          (1 / 9 : ℝ) *
            (cscsDelta i j * cscsDelta k l +
             cscsDelta i k * cscsDelta j l +
             cscsDelta i l * cscsDelta j k)) ∧
      (∀ k : Fin 3 → ℝ,
        (∑ q : Fin 25, cscsD4Q25W q * (∑ i : Fin 3, cscsHoro3DC q i * k i) ^ 4) =
          (1 / 3 : ℝ) * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2) ^ 2)) ∧
    ((∀ a b : Fin 2,
        (∑ q : Fin 25, cscsD4Q25W q * cscsGraphene2DC q a * cscsGraphene2DC q b) =
          (1 / 3 : ℝ) * cscsDelta a b) ∧
      (∀ a b c d : Fin 2,
        (∑ q : Fin 25,
          cscsD4Q25W q * cscsGraphene2DC q a * cscsGraphene2DC q b *
            cscsGraphene2DC q c * cscsGraphene2DC q d) =
          (1 / 9 : ℝ) *
            (cscsDelta a b * cscsDelta c d +
             cscsDelta a c * cscsDelta b d +
             cscsDelta a d * cscsDelta b c)) ∧
      (∀ k : Fin 2 → ℝ,
        (∑ q : Fin 25, cscsD4Q25W q * (∑ a : Fin 2, cscsGraphene2DC q a * k a) ^ 4) =
          (1 / 3 : ℝ) * (k 0 ^ 2 + k 1 ^ 2) ^ 2) ∧
      ((∑ q : Fin 5, cscsD2Q5W q * cscsD2Q5C q 0 ^ 2 * cscsD2Q5C q 1 ^ 2) = 0 ∧
        (∑ q : Fin 5, cscsD2Q5W q * cscsD2Q5C q 0 ^ 2 * cscsD2Q5C q 1 ^ 2) ≠ (1 / 9 : ℝ))) ∧
    (0 < cscsKssBound ∧
      (1 / 2 : ℝ) < cscsTauKss ∧
      cscsGrapheneEtaOverS cscsTauKss = cscsKssBound ∧
      (∀ tau : ℝ, cscsKssBound ≤ cscsGrapheneEtaOverS tau ↔ cscsTauKss ≤ tau) ∧
      (∀ tau : ℝ, tau < cscsTauKss → cscsGrapheneEtaOverS tau < cscsKssBound)) ∧
    (cscsPoiseuilleKappa (3 / 2 : ℝ) = 1 ∧
      (∀ R : ℝ, 0 < R → (1 < cscsPoiseuilleKappa R ↔ (3 / 2 : ℝ) < R)) ∧
      (∀ R : ℝ, 0 < R → (cscsPoiseuilleKappa R < 1 ↔ R < (3 / 2 : ℝ)))) := by
  obtain ⟨hW1, hM2, hM4⟩ := cscs_d4q25_moments
  have h3R2 : ∀ i j : Fin 3,
      (∑ q : Fin 25, cscsD4Q25W q * cscsHoro3DC q i * cscsHoro3DC q j) =
        (1 / 3 : ℝ) * cscsDelta i j := by
    intro i j
    unfold cscsHoro3DC
    rw [hM2 ⟨i.val, by omega⟩ ⟨j.val, by omega⟩, cscs_delta_embed3 i j]
  have h3R4 : ∀ i j k l : Fin 3,
      (∑ q : Fin 25,
        cscsD4Q25W q * cscsHoro3DC q i * cscsHoro3DC q j *
          cscsHoro3DC q k * cscsHoro3DC q l) =
      (1 / 9 : ℝ) *
        (cscsDelta i j * cscsDelta k l +
         cscsDelta i k * cscsDelta j l +
         cscsDelta i l * cscsDelta j k) := by
    intro i j k l
    unfold cscsHoro3DC
    rw [hM4 ⟨i.val, by omega⟩ ⟨j.val, by omega⟩ ⟨k.val, by omega⟩ ⟨l.val, by omega⟩,
      cscs_delta_embed3 i j, cscs_delta_embed3 k l, cscs_delta_embed3 i k,
      cscs_delta_embed3 j l, cscs_delta_embed3 i l, cscs_delta_embed3 j k]
  have h2R2 : ∀ a b : Fin 2,
      (∑ q : Fin 25, cscsD4Q25W q * cscsGraphene2DC q a * cscsGraphene2DC q b) =
        (1 / 3 : ℝ) * cscsDelta a b := by
    intro a b
    unfold cscsGraphene2DC
    rw [hM2 ⟨a.val, by omega⟩ ⟨b.val, by omega⟩, cscs_delta_embed2 a b]
  have h2R4 : ∀ a b c d : Fin 2,
      (∑ q : Fin 25,
        cscsD4Q25W q * cscsGraphene2DC q a * cscsGraphene2DC q b *
          cscsGraphene2DC q c * cscsGraphene2DC q d) =
      (1 / 9 : ℝ) *
        (cscsDelta a b * cscsDelta c d +
         cscsDelta a c * cscsDelta b d +
         cscsDelta a d * cscsDelta b c) := by
    intro a b c d
    unfold cscsGraphene2DC
    rw [hM4 ⟨a.val, by omega⟩ ⟨b.val, by omega⟩ ⟨c.val, by omega⟩ ⟨d.val, by omega⟩,
      cscs_delta_embed2 a b, cscs_delta_embed2 c d, cscs_delta_embed2 a c,
      cscs_delta_embed2 b d, cscs_delta_embed2 a d, cscs_delta_embed2 b c]
  have hQuartic4 : ∀ k4 : Fin 4 → ℝ,
      (∑ q : Fin 25, cscsD4Q25W q * (∑ μ : Fin 4, cscsD4Q25C q μ * k4 μ) ^ 4) =
        (1 / 3 : ℝ) * (∑ μ : Fin 4, k4 μ ^ 2) ^ 2 := by
    intro k4
    rw [Fin.sum_univ_succ]
    have hZeroTerm : cscsD4Q25W 0 * (∑ μ : Fin 4, cscsD4Q25C 0 μ * k4 μ) ^ 4 = 0 := by
      have hZ : (∑ μ : Fin 4, cscsD4Q25C 0 μ * k4 μ) = 0 := by
        refine Finset.sum_eq_zero fun μ _ => ?_
        change (0 : ℝ) * k4 μ = 0
        ring
      rw [hZ]
      norm_num
    rw [hZeroTerm, zero_add]
    have hWSucc : ∀ a : Fin 24, cscsD4Q25W a.succ = (1 / 36 : ℝ) := by
      intro a
      unfold cscsD4Q25W
      have hNe : a.succ.val ≠ 0 := Nat.succ_ne_zero a.val
      simp only [hNe, ↓reduceIte]
    have hPull :
        (∑ a : Fin 24, cscsD4Q25W a.succ * (∑ μ : Fin 4, cscsD4Q25C a.succ μ * k4 μ) ^ 4) =
          (1 / 36 : ℝ) * ∑ a : Fin 24, (∑ μ : Fin 4, (Vibe.Base.D4.root24 a μ : ℝ) * k4 μ) ^ 4 := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun a _ => ?_
      rw [hWSucc a]
      rfl
    rw [hPull, Vibe.Base.D4.root24_sum_dot_pow4 k4]
    ring
  have hD2Q5Zero : (∑ q : Fin 5, cscsD2Q5W q * cscsD2Q5C q 0 ^ 2 * cscsD2Q5C q 1 ^ 2) = 0 := by
    refine Finset.sum_eq_zero fun q _ => ?_
    rcases q with ⟨v, hv⟩
    match v, hv with
    | 0, _ | 1, _ | 2, _ | 3, _ | 4, _ => simp [cscsD2Q5C]
  have hSqrt3Pos : 0 < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
  have hSqrt3Sq : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hSqrt3Mul : Real.sqrt 3 * Real.sqrt 3 = 3 := by
    rw [← sq]
    exact hSqrt3Sq
  have hKssEq : cscsGrapheneEtaOverS cscsTauKss = cscsKssBound := by
    unfold cscsGrapheneEtaOverS cscsTauKss cscsKssBound
    have hSub : (1 / 2 : ℝ) + Real.sqrt 3 / (4 * Real.pi) - 1 / 2 = Real.sqrt 3 / (4 * Real.pi) := by
      ring
    rw [hSub]
    calc
      Real.sqrt 3 / 3 * (Real.sqrt 3 / (4 * Real.pi))
          = (Real.sqrt 3 * Real.sqrt 3) / (3 * (4 * Real.pi)) := by ring
      _ = 3 / (3 * (4 * Real.pi)) := by rw [hSqrt3Mul]
      _ = 1 / (4 * Real.pi) := by ring
  have hFiber3D : ∀ tx ty tz : Fin 3,
      let vx := cscsTritInt tx
      let vy := cscsTritInt ty
      let vz := cscsTritInt tz
      let n2 := vx * vx + vy * vy + vz * vz
      cscsFiber3DW vx vy vz =
        if n2 = 0 then (1 / 3 : ℝ)
        else if n2 = 1 then (1 / 18 : ℝ)
        else if n2 = 2 then (1 / 36 : ℝ)
        else 0 := by
    intro tx ty tz
    dsimp only
    rw [cscs_fiber3d_eq_w36, cscs_fiber_collapse_cert.1 tx ty tz]
    set n2 := cscsTritInt tx * cscsTritInt tx + cscsTritInt ty * cscsTritInt ty +
      cscsTritInt tz * cscsTritInt tz
    by_cases h0 : n2 = 0
    · simp only [h0, ↓reduceIte]; norm_num
    · by_cases h1 : n2 = 1
      · simp only [h1, ↓reduceIte]; norm_num
      · by_cases h2 : n2 = 2
        · simp only [h2, ↓reduceIte]; norm_num
        · simp only [h0, h1, h2, ↓reduceIte]; norm_num
  have hFiber2D : ∀ tx ty : Fin 3,
      let vx := cscsTritInt tx
      let vy := cscsTritInt ty
      let n2 := vx * vx + vy * vy
      cscsFiber2DW vx vy =
        if n2 = 0 then (4 / 9 : ℝ)
        else if n2 = 1 then (1 / 9 : ℝ)
        else (1 / 36 : ℝ) := by
    intro tx ty
    dsimp only
    rw [cscs_fiber2d_eq_w36, cscs_fiber_collapse_cert.2.2.1 tx ty]
    set n2 := cscsTritInt tx * cscsTritInt tx + cscsTritInt ty * cscsTritInt ty
    by_cases h0 : n2 = 0
    · simp only [h0, ↓reduceIte]; norm_num
    · by_cases h1 : n2 = 1
      · simp only [h1, ↓reduceIte]; norm_num
      · simp only [h0, h1, ↓reduceIte]; norm_num
  refine ⟨⟨hFiber3D, cscs_fiber_collapse_cert.2.1, hFiber2D, cscs_fiber_collapse_cert.2.2.2⟩,
    ⟨hW1, h3R2, h3R4, ?_⟩, ⟨h2R2, h2R4, ?_, hD2Q5Zero, ?_⟩, ⟨?_, ?_, hKssEq, ?_, ?_⟩,
    ⟨?_, ?_, ?_⟩⟩
  · intro k
    let k4 : Fin 4 → ℝ := fun μ =>
      match μ.val with
      | 0 => k 0
      | 1 => k 1
      | 2 => k 2
      | _ => 0
    have hk0 : k4 0 = k 0 := rfl
    have hk1 : k4 1 = k 1 := rfl
    have hk2 : k4 2 = k 2 := rfl
    have hk3 : k4 3 = 0 := rfl
    have hDot : ∀ q : Fin 25,
        (∑ i : Fin 3, cscsHoro3DC q i * k i) = ∑ μ : Fin 4, cscsD4Q25C q μ * k4 μ := by
      intro q
      rw [Fin.sum_univ_three, Fin.sum_univ_four]
      have h0 : cscsHoro3DC q 0 = cscsD4Q25C q 0 := rfl
      have h1 : cscsHoro3DC q 1 = cscsD4Q25C q 1 := rfl
      have h2 : cscsHoro3DC q 2 = cscsD4Q25C q 2 := rfl
      rw [h0, h1, h2, hk0, hk1, hk2, hk3]
      ring
    have hNorm : (∑ μ : Fin 4, k4 μ ^ 2) = k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2 := by
      rw [Fin.sum_univ_four, hk0, hk1, hk2, hk3]
      ring
    simp_rw [hDot]
    rw [hQuartic4 k4, hNorm]
  · intro k
    let k4 : Fin 4 → ℝ := fun μ =>
      match μ.val with
      | 0 => k 0
      | 1 => k 1
      | _ => 0
    have hk0 : k4 0 = k 0 := rfl
    have hk1 : k4 1 = k 1 := rfl
    have hk2 : k4 2 = 0 := rfl
    have hk3 : k4 3 = 0 := rfl
    have hDot : ∀ q : Fin 25,
        (∑ a : Fin 2, cscsGraphene2DC q a * k a) = ∑ μ : Fin 4, cscsD4Q25C q μ * k4 μ := by
      intro q
      rw [Fin.sum_univ_two, Fin.sum_univ_four]
      have h0 : cscsGraphene2DC q 0 = cscsD4Q25C q 0 := rfl
      have h1 : cscsGraphene2DC q 1 = cscsD4Q25C q 1 := rfl
      rw [h0, h1, hk0, hk1, hk2, hk3]
      ring
    have hNorm : (∑ μ : Fin 4, k4 μ ^ 2) = k 0 ^ 2 + k 1 ^ 2 := by
      rw [Fin.sum_univ_four, hk0, hk1, hk2, hk3]
      ring
    simp_rw [hDot]
    rw [hQuartic4 k4, hNorm]
  · rw [hD2Q5Zero]
    norm_num
  · unfold cscsKssBound
    exact div_pos one_pos (by linarith [Real.pi_pos])
  · unfold cscsTauKss
    have hPos : 0 < Real.sqrt 3 / (4 * Real.pi) := div_pos hSqrt3Pos (by linarith [Real.pi_pos])
    linarith
  · intro tau
    rw [← hKssEq]
    unfold cscsGrapheneEtaOverS
    have hPref : 0 < Real.sqrt 3 / 3 := div_pos hSqrt3Pos (by norm_num)
    constructor
    · intro hLe
      nlinarith
    · intro hTau
      nlinarith
  · intro tau hLt
    rw [← hKssEq]
    unfold cscsGrapheneEtaOverS
    have hPref : 0 < Real.sqrt 3 / 3 := div_pos hSqrt3Pos (by norm_num)
    nlinarith
  · unfold cscsPoiseuilleKappa
    norm_num
  · intro R hR
    unfold cscsPoiseuilleKappa
    have hInv : 1 / R < 2 / 3 ↔ (3 / 2 : ℝ) < R := by
      rw [div_lt_div_iff₀ hR (by norm_num)]
      constructor <;> intro h <;> linarith
    constructor
    · intro hK
      exact hInv.mp (by linarith)
    · intro hGt
      have h := hInv.mpr hGt
      linarith
  · intro R hR
    unfold cscsPoiseuilleKappa
    have hInv : (2 / 3 : ℝ) < 1 / R ↔ R < (3 / 2 : ℝ) := by
      rw [div_lt_div_iff₀ (by norm_num) hR]
      constructor <;> intro h <;> linarith
    constructor
    · intro hK
      exact hInv.mp (by linarith)
    · intro hLt
      have h := hInv.mpr hLt
      linarith

end CountingSignatureCasimirSuperfluid3434
end Vibe

end
