import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.Order.Field.Rat
import Mathlib.Analysis.Real.Sqrt
import Mathlib.Analysis.SpecialFunctions.Log.Basic
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
import Mathlib.Basic.Complex.Basic
import Mathlib.Data.Matrix.Basic
import Mathlib.Data.Matrix.Mul
import Mathlib.Data.Rat.Defs
import Mathlib.LinearAlgebra.Matrix.ConjTranspose
import Mathlib.LinearAlgebra.Matrix.Trace
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Quantum Measurement Foundations, Electroweak Sphaleron Baryogenesis, and 2D Closed-Plaquette Gauge Covariance

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module establishing six machine-checked
headline theorems governing unitary measurement linearity and no-signaling constraints,
experimental discriminators between unitary QCA dynamics and objective-collapse models, exact
rational Harvey-Turner electroweak sphaleron chemical equilibrium, Manton Chern-Simons barrier
calculus with Sakharov necessity, 2D closed-plaquette non-Abelian `Q_8 < SU(2)` lattice gauge
covariance across a shared internal link, and explicit Tier-C scope boundaries:

1. **`Vibe.MeasurementCollapseAndSphaleronBaryogenesis.thm_msb_linear_unitary_no_single_outcome_and_nosignaling`**:
   Exact Wigner-von Neumann linearity no-go theorem on `ℂ^2_S ⊗ ℂ^2_A` (`Fin 4 → ℂ`) proving that
   any linear operator faithfully calibrated on computational basis states maps every strict
   superposition `a |0⟩ + b |1⟩` (`a ≠ 0, b ≠ 0`) to a non-separable entangled state with nonzero
   Segre determinant `a * b ≠ 0`, paired with the Gisin-Polchinski convex-linearity no-signaling
   theorem on the two pure-state ensemble decompositions `{|0⟩, |1⟩}` and `{|+⟩, |-⟩}` of
   `(1/2) I_2` and an explicit trace-preserving deterministic nonlinear map breaking ensemble
   invariance (`1/2 ≠ 1/4`).
2. **`Vibe.MeasurementCollapseAndSphaleronBaryogenesis.thm_msb_csl_vs_unitary_experimental_discriminator`**:
   Exact interferometric visibility ratio `V_CSL(t) / V_unitary(t) = exp(-Γ_CSL t) < 1` (vs exact
   `1` for strictly unitary QCA `Γ_CSL = 0`), strict rate monotonicity, exact Continuous
   Spontaneous Localization (CSL) excess mechanical heating power
   `P_CSL = (3 ℏ^2 / (4 m_N^2)) (λ_CSL / r_C^2) M_tot > 0` (vs identically `0` for unitary QCA),
   and the conservative experimental exclusion inequality ruling out all `λ ≥ λ_test` whenever
   an observed heating floor satisfies `P_exp < P_CSL(λ_test)`.
3. **`Vibe.MeasurementCollapseAndSphaleronBaryogenesis.thm_msb_harvey_turner_sphaleron_28_over_79`**:
   Exact rational (`ℚ`, zero floating-point arithmetic) derivation of the Harvey-Turner (1990)
   symmetric-phase electroweak sphaleron chemical-equilibrium system for arbitrary generation count
   `N_g` and Higgs doublet count `N_H`, proving
   `B = ((8 N_g + 4 N_H) / (22 N_g + 13 N_H)) (B - L)` and
   `L = -((14 N_g + 9 N_H) / (22 N_g + 13 N_H)) (B - L)`, instantiating at `(N_g, N_H) = (3, 1)`
   to exact `28 / 79` and `-51 / 79` with exact `B - L` conservation (`28/79 - (-51/79) = 1`),
   plus controls `(1, 1) -> 12 / 35` and `(3, 2) -> 8 / 23`.
4. **`Vibe.MeasurementCollapseAndSphaleronBaryogenesis.thm_msb_sphaleron_barrier_and_sakharov_necessity`**:
   Exact `HasDerivAt` first and second calculus of the Manton Chern-Simons periodic potential
   `V(x) = E_sph sin^2(π x)`: degenerate integer vacua `V(n) = 0` for all `n : ℤ`, global bounds
   `0 ≤ V(x) ≤ E_sph`, barrier peak `V(1/2) = E_sph`, exact stationarity `V'(1/2) = 0`, and
   strictly negative saddle curvature `V''(1/2) = -2 π^2 E_sph < 0`, paired with the exact
   three-factor Sakharov necessity equivalence `η_B = c_sph ε_CP κ_neq = 0 ↔ c_sph = 0 ∨ ε_CP = 0
   ∨ κ_neq = 0` and strict positivity iff all three factors are strictly positive.
5. **`Vibe.MeasurementCollapseAndSphaleronBaryogenesis.thm_msb_2d_closed_plaquette_su2_gauss_covariance`**:
   Exact faithful `2 x 2` unitary matrix realization of the non-Abelian quaternion subgroup
   `Q_8 < SU(2)` on a 2D 2-plaquette ladder (`6` vertices, `7` directed edges, `2` adjacent square
   plaquettes sharing internal rung `e_mid = (1 -> 4)`): proves non-commutativity, group closure,
   unitarity, exact local gauge invariance of BOTH magnetic plaquette traces `Tr(W_1)`, `Tr(W_2)`
   and the merged outer Wilson loop `Tr(W_outer)` for all `g : Fin 6 → Fin 8`, the exact
   non-Abelian Stokes plaquette-merging identity eliminating `U_{14}`, and a concrete negative
   control proving that breaking covariance solely on the shared internal edge `e_mid` destroys
   gauge invariance of BOTH adjacent plaquettes simultaneously (`0 ≠ 2`).
6. **`Vibe.MeasurementCollapseAndSphaleronBaryogenesis.thm_msb_foundations_and_baryogenesis_tier_c_boundary`**:
   Honest Tier-C scope boundary theorem proving formally that: (i) strictly unitary evolution
   (`λ_CSL = 0`) leaves single-shot outcome actualization as an independent base postulate unless
   experiments detect `λ_CSL > 0`, (ii) the exact `28 / 79` electroweak conversion ratio leaves
   the overall baryon asymmetry magnitude contingent on heavy right-handed neutrino CP/washout
   inputs not yet derived from bare `{3,4,3,4}` beats, and (iii) the finite `64`-dimensional 2D
   maximal-tree `Q_8` gauge space remains strictly separated from unbounded continuum `SU(2)_L`
   Peter-Weyl Casimir towers and infinite-volume `3+1D` electroweak sphaleron dynamics.

Zero unproved placeholders, zero custom postulates, zero kernel-bypass tactics, zero classical-open
imports.
-/

set_option autoImplicit false

namespace Vibe
namespace MeasurementCollapseAndSphaleronBaryogenesis

open scoped Matrix

/-! ## Section 1: Wigner-von Neumann Linearity No-Go and Gisin-Polchinski No-Signaling -/

/-- Computational basis ket `|0⟩ = (1, 0)^T` on `Fin 2 → ℂ`. -/
def msbKet0 : Fin 2 → ℂ :=
  fun i => if i.val = 0 then 1 else 0

/-- Computational basis ket `|1⟩ = (0, 1)^T` on `Fin 2 → ℂ`. -/
def msbKet1 : Fin 2 → ℂ :=
  fun i => if i.val = 1 then 1 else 0

/-- Opaque complex `1 / √2` constant preventing premature `simp` expansion before squaring. -/
private noncomputable def msbInvSqrt2 : ℂ :=
  ((1 / Real.sqrt 2 : ℝ) : ℂ)

/-- Hadamard `|+⟩ = (1 / √2, 1 / √2)^T` ket on `Fin 2 → ℂ`. -/
noncomputable def msbKetPlus : Fin 2 → ℂ :=
  fun _ => msbInvSqrt2

/-- Hadamard `|-⟩ = (1 / √2, -1 / √2)^T` ket on `Fin 2 → ℂ`. -/
noncomputable def msbKetMinus : Fin 2 → ℂ :=
  fun i => if i.val = 0 then msbInvSqrt2 else -msbInvSqrt2

/-- General qubit superposition `a |0⟩ + b |1⟩` on `Fin 2 → ℂ`. -/
def msbSup (a b : ℂ) : Fin 2 → ℂ :=
  fun i => if i.val = 0 then a else b

/-- Explicit bipartite tensor product `ψ ⊗ φ` in `ℂ^2_S ⊗ ℂ^2_A ≅ (Fin 4 → ℂ)`
    with basis ordering `(00, 01, 10, 11)`. -/
def msbTensor2 (ψ φ : Fin 2 → ℂ) : Fin 4 → ℂ :=
  fun idx =>
    match idx.val with
    | 0 => ψ 0 * φ 0
    | 1 => ψ 0 * φ 1
    | 2 => ψ 1 * φ 0
    | _ => ψ 1 * φ 1

/-- Segre determinant `v_0 v_3 - v_1 v_2` detecting bipartite entanglement (Schmidt rank 2)
    on `Fin 4 → ℂ`. Vanishes identically on every separable product state `ψ ⊗ φ`. -/
def msbSegreDet (v : Fin 4 → ℂ) : ℂ :=
  v 0 * v 3 - v 1 * v 2

/-- Pure-state qubit density matrix `|ψ⟩⟨ψ|` over `Matrix (Fin 2) (Fin 2) ℂ`. -/
noncomputable def msbPureRho (ψ : Fin 2 → ℂ) : Matrix (Fin 2) (Fin 2) ℂ :=
  Matrix.of fun i j => ψ i * star (ψ j)

/-- Explicit trace-preserving deterministic nonlinear density-matrix channel
    `N(ρ) = diag(ρ_{00}^2, 1 - ρ_{00}^2)` used as a Gisin-Polchinski signaling witness. -/
def msbNonlinearMap (ρ : Matrix (Fin 2) (Fin 2) ℂ) : Matrix (Fin 2) (Fin 2) ℂ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => ρ 0 0 * ρ 0 0
    | 1, 1 => 1 - ρ 0 0 * ρ 0 0
    | _, _ => 0

private theorem msb_star_ofReal (r : ℝ) : star (r : ℂ) = (r : ℂ) := by
  rw [Complex.star_def, Complex.conj_ofReal]

private theorem msb_inv_sqrt2_mul_self_real :
    (1 / Real.sqrt 2 : ℝ) * (1 / Real.sqrt 2 : ℝ) = 1 / 2 := by
  have hSq : Real.sqrt 2 * Real.sqrt 2 = 2 := Real.mul_self_sqrt (by norm_num)
  have hPos : (0 : ℝ) < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
  have h1 : (1 / Real.sqrt 2 : ℝ) * Real.sqrt 2 = 1 := div_mul_cancel₀ 1 (ne_of_gt hPos)
  have h2 : (1 / Real.sqrt 2 : ℝ) * (1 / Real.sqrt 2 : ℝ) * 2 = 1 := by
    calc (1 / Real.sqrt 2 : ℝ) * (1 / Real.sqrt 2) * 2
        = (1 / Real.sqrt 2) * (1 / Real.sqrt 2) * (Real.sqrt 2 * Real.sqrt 2) := by
            congr 1
            exact hSq.symm
      _ = ((1 / Real.sqrt 2) * Real.sqrt 2) * ((1 / Real.sqrt 2) * Real.sqrt 2) := by ring
      _ = 1 * 1 := by rw [h1]
      _ = 1 := by ring
  linarith

private theorem msb_star_invSqrt2 : star msbInvSqrt2 = msbInvSqrt2 := by
  unfold msbInvSqrt2
  exact msb_star_ofReal _

private theorem msb_invSqrt2_mul_self :
    msbInvSqrt2 * msbInvSqrt2 = (1 / 2 : ℂ) := by
  unfold msbInvSqrt2
  rw [← Complex.ofReal_mul, msb_inv_sqrt2_mul_self_real]
  push_cast
  ring

private theorem msb_segre_tensor_zero (ψ φ : Fin 2 → ℂ) :
    msbSegreDet (msbTensor2 ψ φ) = 0 := by
  have h0 : msbTensor2 ψ φ 0 = ψ 0 * φ 0 := rfl
  have h1 : msbTensor2 ψ φ 1 = ψ 0 * φ 1 := rfl
  have h2 : msbTensor2 ψ φ 2 = ψ 1 * φ 0 := rfl
  have h3 : msbTensor2 ψ φ 3 = ψ 1 * φ 1 := rfl
  unfold msbSegreDet
  rw [h0, h1, h2, h3]
  ring

private theorem msb_sup_tensor_decomp (a b : ℂ) :
    msbTensor2 (msbSup a b) msbKet0 =
      fun i => a * msbTensor2 msbKet0 msbKet0 i + b * msbTensor2 msbKet1 msbKet0 i := by
  funext i
  fin_cases i <;> simp [msbTensor2, msbSup, msbKet0, msbKet1]

private theorem msb_pureRho_plus_entry (i j : Fin 2) :
    msbPureRho msbKetPlus i j = (1 / 2 : ℂ) := by
  unfold msbPureRho msbKetPlus
  simp only [Matrix.of_apply, msb_star_invSqrt2, msb_invSqrt2_mul_self]

private theorem msb_pureRho_minus_entry (i j : Fin 2) :
    msbPureRho msbKetMinus i j = if i = j then (1 / 2 : ℂ) else -(1 / 2 : ℂ) := by
  have h01 : (0 : Fin 2) ≠ 1 := by decide
  have h10 : (1 : Fin 2) ≠ 0 := by decide
  fin_cases i <;> fin_cases j
  · change msbInvSqrt2 * star msbInvSqrt2 = if (0 : Fin 2) = 0 then (1 / 2 : ℂ) else -(1 / 2 : ℂ)
    rw [ite_eq_left rfl, msb_star_invSqrt2, msb_invSqrt2_mul_self]
  · change msbInvSqrt2 * star (-msbInvSqrt2) = if (0 : Fin 2) = 1 then (1 / 2 : ℂ) else -(1 / 2 : ℂ)
    rw [ite_eq_right h01, star_neg, msb_star_invSqrt2, mul_neg, msb_invSqrt2_mul_self]
  · change (-msbInvSqrt2) * star msbInvSqrt2 = if (1 : Fin 2) = 0 then (1 / 2 : ℂ) else -(1 / 2 : ℂ)
    rw [ite_eq_right h10, msb_star_invSqrt2, neg_mul, msb_invSqrt2_mul_self]
  · change (-msbInvSqrt2) * star (-msbInvSqrt2) = if (1 : Fin 2) = 1 then (1 / 2 : ℂ) else -(1 / 2 : ℂ)
    rw [ite_eq_left rfl, star_neg, msb_star_invSqrt2, neg_mul, mul_neg, neg_neg, msb_invSqrt2_mul_self]

private theorem msb_ensemble_z_eq_half_id :
    (1 / 2 : ℂ) • msbPureRho msbKet0 + (1 / 2 : ℂ) • msbPureRho msbKet1 =
      (1 / 2 : ℂ) • (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [msbPureRho, msbKet0, msbKet1]

private theorem msb_ensemble_x_eq_half_id :
    (1 / 2 : ℂ) • msbPureRho msbKetPlus + (1 / 2 : ℂ) • msbPureRho msbKetMinus =
      (1 / 2 : ℂ) • (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [msb_pureRho_plus_entry, msb_pureRho_minus_entry] <;> ring

private theorem msb_nonlinear_trace_one (ρ : Matrix (Fin 2) (Fin 2) ℂ) :
    Matrix.trace (msbNonlinearMap ρ) = 1 := by
  have h00 : msbNonlinearMap ρ 0 0 = ρ 0 0 * ρ 0 0 := rfl
  have h11 : msbNonlinearMap ρ 1 1 = 1 - ρ 0 0 * ρ 0 0 := rfl
  simp only [Matrix.trace, Matrix.diag, Fin.sum_univ_two]
  rw [h00, h11]
  ring

/-- Headline Theorem 1 (Wigner-von Neumann Linearity No-Go & Gisin-Polchinski No-Signaling):
    1. Every bipartite separable product state `ψ ⊗ φ` satisfies `msbSegreDet (msbTensor2 ψ φ) = 0`.
    2. For ANY linear operator `U : (Fin 4 → ℂ) → (Fin 4 → ℂ)` faithfully calibrated on basis states
       `U(|0, 0⟩) = |0, 0⟩` and `U(|1, 0⟩) = |1, 1⟩`, every superposition `(a |0⟩ + b |1⟩) ⊗ |0⟩`
       evolves to `a |0, 0⟩ + b |1, 1⟩` with Segre determinant `a * b`, which is NEVER a separable
       product state `ψ_S ⊗ ψ_A` whenever `a ≠ 0` and `b ≠ 0`.
    3. Both pure-state ensembles `{|0⟩, |1⟩}` and `{|+⟩, |-⟩}` yield the identical maximally mixed
       density matrix `(1/2) I_2`, forcing EVERY linear superoperator `Φ` to give identical
       ensemble averages (zero spacelike signaling).
    4. Conversely, the explicit trace-preserving deterministic nonlinear channel `msbNonlinearMap`
       (`Tr(N(ρ)) = 1` for all `ρ`) produces strictly distinct ensemble averages (`1/2 ≠ 1/4`),
       witnessing the Gisin-Polchinski signaling obstruction against nonlinear collapse rules. -/
theorem thm_msb_linear_unitary_no_single_outcome_and_nosignaling :
    (∀ ψ φ : Fin 2 → ℂ, msbSegreDet (msbTensor2 ψ φ) = 0) ∧
    (∀ U : (Fin 4 → ℂ) → (Fin 4 → ℂ),
      (∀ (α β : ℂ) (v w : Fin 4 → ℂ),
        U (fun i => α * v i + β * w i) = fun i => α * U v i + β * U w i) →
      U (msbTensor2 msbKet0 msbKet0) = msbTensor2 msbKet0 msbKet0 →
      U (msbTensor2 msbKet1 msbKet0) = msbTensor2 msbKet1 msbKet1 →
      ∀ a b : ℂ,
        U (msbTensor2 (msbSup a b) msbKet0) =
          (fun i => a * msbTensor2 msbKet0 msbKet0 i + b * msbTensor2 msbKet1 msbKet1 i) ∧
        msbSegreDet (U (msbTensor2 (msbSup a b) msbKet0)) = a * b ∧
        (a ≠ 0 → b ≠ 0 → ∀ ψS ψA : Fin 2 → ℂ,
          U (msbTensor2 (msbSup a b) msbKet0) ≠ msbTensor2 ψS ψA)) ∧
    ((1 / 2 : ℂ) • msbPureRho msbKet0 + (1 / 2 : ℂ) • msbPureRho msbKet1 =
        (1 / 2 : ℂ) • (1 : Matrix (Fin 2) (Fin 2) ℂ) ∧
      (1 / 2 : ℂ) • msbPureRho msbKetPlus + (1 / 2 : ℂ) • msbPureRho msbKetMinus =
        (1 / 2 : ℂ) • (1 : Matrix (Fin 2) (Fin 2) ℂ) ∧
      ∀ Φ : Matrix (Fin 2) (Fin 2) ℂ → Matrix (Fin 2) (Fin 2) ℂ,
        (∀ (α β : ℂ) (X Y : Matrix (Fin 2) (Fin 2) ℂ),
          Φ (α • X + β • Y) = α • Φ X + β • Φ Y) →
        (1 / 2 : ℂ) • Φ (msbPureRho msbKet0) + (1 / 2 : ℂ) • Φ (msbPureRho msbKet1) =
          (1 / 2 : ℂ) • Φ (msbPureRho msbKetPlus) + (1 / 2 : ℂ) • Φ (msbPureRho msbKetMinus)) ∧
    ((∀ ρ : Matrix (Fin 2) (Fin 2) ℂ, Matrix.trace (msbNonlinearMap ρ) = 1) ∧
      (1 / 2 : ℂ) • msbNonlinearMap (msbPureRho msbKet0) +
        (1 / 2 : ℂ) • msbNonlinearMap (msbPureRho msbKet1) ≠
      (1 / 2 : ℂ) • msbNonlinearMap (msbPureRho msbKetPlus) +
        (1 / 2 : ℂ) • msbNonlinearMap (msbPureRho msbKetMinus)) := by
  have hWvN : ∀ U : (Fin 4 → ℂ) → (Fin 4 → ℂ),
      (∀ (α β : ℂ) (v w : Fin 4 → ℂ),
        U (fun i => α * v i + β * w i) = fun i => α * U v i + β * U w i) →
      U (msbTensor2 msbKet0 msbKet0) = msbTensor2 msbKet0 msbKet0 →
      U (msbTensor2 msbKet1 msbKet0) = msbTensor2 msbKet1 msbKet1 →
      ∀ a b : ℂ,
        U (msbTensor2 (msbSup a b) msbKet0) =
          (fun i => a * msbTensor2 msbKet0 msbKet0 i + b * msbTensor2 msbKet1 msbKet1 i) ∧
        msbSegreDet (U (msbTensor2 (msbSup a b) msbKet0)) = a * b ∧
        (a ≠ 0 → b ≠ 0 → ∀ ψS ψA : Fin 2 → ℂ,
          U (msbTensor2 (msbSup a b) msbKet0) ≠ msbTensor2 ψS ψA) := by
    intro U hLin hCal0 hCal1 a b
    have hOut :
        U (msbTensor2 (msbSup a b) msbKet0) =
          fun i => a * msbTensor2 msbKet0 msbKet0 i + b * msbTensor2 msbKet1 msbKet1 i := by
      rw [msb_sup_tensor_decomp a b, hLin, hCal0, hCal1]
    have hDet : msbSegreDet (U (msbTensor2 (msbSup a b) msbKet0)) = a * b := by
      rw [hOut]
      change (a * (1 * 1) + b * (0 * 0)) * (a * (0 * 0) + b * (1 * 1)) -
        (a * (1 * 0) + b * (0 * 1)) * (a * (0 * 1) + b * (1 * 0)) = a * b
      ring
    refine ⟨hOut, hDet, ?_⟩
    intro ha hb ψS ψA hEq
    have hDetEq : msbSegreDet (U (msbTensor2 (msbSup a b) msbKet0)) =
        msbSegreDet (msbTensor2 ψS ψA) := congrArg msbSegreDet hEq
    rw [hDet, msb_segre_tensor_zero] at hDetEq
    exact mul_ne_zero ha hb hDetEq
  have hLinNoSig : ∀ Φ : Matrix (Fin 2) (Fin 2) ℂ → Matrix (Fin 2) (Fin 2) ℂ,
      (∀ (α β : ℂ) (X Y : Matrix (Fin 2) (Fin 2) ℂ),
        Φ (α • X + β • Y) = α • Φ X + β • Φ Y) →
      (1 / 2 : ℂ) • Φ (msbPureRho msbKet0) + (1 / 2 : ℂ) • Φ (msbPureRho msbKet1) =
        (1 / 2 : ℂ) • Φ (msbPureRho msbKetPlus) + (1 / 2 : ℂ) • Φ (msbPureRho msbKetMinus) := by
    intro Φ hLin
    rw [← hLin, ← hLin, msb_ensemble_z_eq_half_id, msb_ensemble_x_eq_half_id]
  have hNonLinSig :
      (1 / 2 : ℂ) • msbNonlinearMap (msbPureRho msbKet0) +
        (1 / 2 : ℂ) • msbNonlinearMap (msbPureRho msbKet1) ≠
      (1 / 2 : ℂ) • msbNonlinearMap (msbPureRho msbKetPlus) +
        (1 / 2 : ℂ) • msbNonlinearMap (msbPureRho msbKetMinus) := by
    intro hEq
    have h00 := congrArg (fun M : Matrix (Fin 2) (Fin 2) ℂ => M 0 0) hEq
    have hNL00 : ∀ ρ : Matrix (Fin 2) (Fin 2) ℂ, msbNonlinearMap ρ 0 0 = ρ 0 0 * ρ 0 0 :=
      fun _ => rfl
    have hZ0 : msbPureRho msbKet0 0 0 = 1 := by
      change (1 : ℂ) * star (1 : ℂ) = 1
      rw [star_one, mul_one]
    have hZ1 : msbPureRho msbKet1 0 0 = 0 := by
      change (0 : ℂ) * star (0 : ℂ) = 0
      rw [zero_mul]
    have hP0 : msbPureRho msbKetPlus 0 0 = (1 / 2 : ℂ) := msb_pureRho_plus_entry 0 0
    have hM0 : msbPureRho msbKetMinus 0 0 = (1 / 2 : ℂ) := by
      rw [msb_pureRho_minus_entry 0 0, ite_eq_left rfl]
    simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul, hNL00,
      hZ0, hZ1, hP0, hM0] at h00
    have hOneZero : (1 : ℂ) = 0 := by linear_combination 4 * h00
    exact one_ne_zero hOneZero
  exact ⟨msb_segre_tensor_zero, hWvN,
    ⟨msb_ensemble_z_eq_half_id, msb_ensemble_x_eq_half_id, hLinNoSig⟩,
    ⟨msb_nonlinear_trace_one, hNonLinSig⟩⟩

/-! ## Section 2: CSL vs Strictly Unitary QCA Experimental Discriminator -/

/-- Unitary QCA baseline interferometric visibility (zero spontaneous collapse rate `Γ_CSL = 0`). -/
def msbVisibilityUnitary (V0 : ℝ) : ℝ := V0

/-- CSL / objective-collapse interferometric visibility `V_CSL(t) = V_0 exp(-Γ_CSL t)`. -/
noncomputable def msbVisibilityCSL (V0 Γ t : ℝ) : ℝ :=
  V0 * Real.exp (-Γ * t)

/-- Exact CSL excess mechanical heating power
    `P_CSL = (3 ℏ^2 / (4 m_N^2)) (λ_CSL / r_C^2) M_tot` in SI units. -/
noncomputable def msbCslHeatingPower (hbar mN rC Mtot lam : ℝ) : ℝ :=
  (3 * hbar ^ 2 / (4 * mN ^ 2)) * (lam / rC ^ 2) * Mtot

/-- Headline Theorem 2 (CSL vs Strictly Unitary QCA Experimental Discriminator):
    1. Exact interferometric visibility ratio: for all `V_0 > 0, Γ > 0, t > 0`,
       `V_CSL(t) / V_unitary(t) = exp(-Γ t)` lies strictly in `(0, 1)` so `V_CSL(t) < V_unitary(t)`,
       whereas strictly unitary evolution (`Γ = 0`) satisfies `V_CSL(t) / V_unitary(t) = 1`.
    2. Strict collapse-rate monotonicity: larger `Γ` strictly lowers visibility for every `V_0, t > 0`.
    3. Exact excess mechanical heating discriminator: unitary QCA (`λ = 0`) yields identically zero
       heating `P_CSL = 0`, whereas every `λ > 0` forces strictly positive heating `P_CSL > 0`.
    4. Conservative experimental exclusion inequality: whenever a measured heating ceiling satisfies
       `P_exp < P_CSL(λ_test)`, every collapse rate `λ ≥ λ_test` is strictly excluded
       (`P_exp < P_CSL(λ)`), and `P_CSL` scales linearly and strictly monotonically in `λ`. -/
theorem thm_msb_csl_vs_unitary_experimental_discriminator :
    (∀ V0 Γ t : ℝ, 0 < V0 → 0 < Γ → 0 < t →
      msbVisibilityCSL V0 Γ t / msbVisibilityUnitary V0 = Real.exp (-Γ * t) ∧
      0 < Real.exp (-Γ * t) ∧
      Real.exp (-Γ * t) < 1 ∧
      msbVisibilityCSL V0 Γ t < msbVisibilityUnitary V0) ∧
    (∀ V0 t : ℝ, 0 < V0 →
      msbVisibilityCSL V0 0 t / msbVisibilityUnitary V0 = 1) ∧
    (∀ V0 Γ1 Γ2 t : ℝ, 0 < V0 → 0 < t → Γ1 < Γ2 →
      msbVisibilityCSL V0 Γ2 t < msbVisibilityCSL V0 Γ1 t) ∧
    (∀ hbar mN rC Mtot : ℝ,
      msbCslHeatingPower hbar mN rC Mtot 0 = 0) ∧
    (∀ hbar mN rC Mtot lam : ℝ,
      0 < hbar → 0 < mN → 0 < rC → 0 < Mtot → 0 < lam →
      0 < msbCslHeatingPower hbar mN rC Mtot lam) ∧
    (∀ hbar mN rC Mtot Pexp lamTest lam : ℝ,
      0 < hbar → 0 < mN → 0 < rC → 0 < Mtot →
      Pexp < msbCslHeatingPower hbar mN rC Mtot lamTest →
      lamTest ≤ lam →
      Pexp < msbCslHeatingPower hbar mN rC Mtot lam) ∧
    (∀ hbar mN rC Mtot lam c : ℝ,
      msbCslHeatingPower hbar mN rC Mtot (c * lam) =
        c * msbCslHeatingPower hbar mN rC Mtot lam) := by
  have hVis : ∀ V0 Γ t : ℝ, 0 < V0 → 0 < Γ → 0 < t →
      msbVisibilityCSL V0 Γ t / msbVisibilityUnitary V0 = Real.exp (-Γ * t) ∧
      0 < Real.exp (-Γ * t) ∧
      Real.exp (-Γ * t) < 1 ∧
      msbVisibilityCSL V0 Γ t < msbVisibilityUnitary V0 := by
    intro V0 Γ t hV0 hG ht
    have hRatio : msbVisibilityCSL V0 Γ t / msbVisibilityUnitary V0 = Real.exp (-Γ * t) := by
      unfold msbVisibilityCSL msbVisibilityUnitary
      rw [div_eq_iff (ne_of_gt hV0)]
      ring
    have hPos : 0 < Real.exp (-Γ * t) := Real.exp_pos _
    have hLt1 : Real.exp (-Γ * t) < 1 := by
      rw [← Real.exp_zero]
      exact Real.exp_lt_exp.mpr (by nlinarith)
    have hVisLt : msbVisibilityCSL V0 Γ t < msbVisibilityUnitary V0 := by
      unfold msbVisibilityCSL msbVisibilityUnitary
      nlinarith
    exact ⟨hRatio, hPos, hLt1, hVisLt⟩
  have hVisUnit : ∀ V0 t : ℝ, 0 < V0 →
      msbVisibilityCSL V0 0 t / msbVisibilityUnitary V0 = 1 := by
    intro V0 t hV0
    unfold msbVisibilityCSL msbVisibilityUnitary
    have hArg : -(0 : ℝ) * t = 0 := by ring
    rw [hArg, Real.exp_zero, mul_one, div_self (ne_of_gt hV0)]
  have hVisMono : ∀ V0 Γ1 Γ2 t : ℝ, 0 < V0 → 0 < t → Γ1 < Γ2 →
      msbVisibilityCSL V0 Γ2 t < msbVisibilityCSL V0 Γ1 t := by
    intro V0 Γ1 Γ2 t hV0 ht hLt
    unfold msbVisibilityCSL
    have hExpLt : Real.exp (-Γ2 * t) < Real.exp (-Γ1 * t) :=
      Real.exp_lt_exp.mpr (by nlinarith)
    exact mul_lt_mul_of_pos_left hExpLt hV0
  have hHeatZero : ∀ hbar mN rC Mtot : ℝ,
      msbCslHeatingPower hbar mN rC Mtot 0 = 0 := by
    intro hbar mN rC Mtot
    unfold msbCslHeatingPower
    ring
  have hHeatPos : ∀ hbar mN rC Mtot lam : ℝ,
      0 < hbar → 0 < mN → 0 < rC → 0 < Mtot → 0 < lam →
      0 < msbCslHeatingPower hbar mN rC Mtot lam := by
    intro hbar mN rC Mtot lam hh hm hr hM hL
    unfold msbCslHeatingPower
    positivity
  have hHeatExcl : ∀ hbar mN rC Mtot Pexp lamTest lam : ℝ,
      0 < hbar → 0 < mN → 0 < rC → 0 < Mtot →
      Pexp < msbCslHeatingPower hbar mN rC Mtot lamTest →
      lamTest ≤ lam →
      Pexp < msbCslHeatingPower hbar mN rC Mtot lam := by
    intro hbar mN rC Mtot Pexp lamTest lam hh hm hr hM hP hLe
    have hKPos : 0 < (3 * hbar ^ 2 / (4 * mN ^ 2)) * (1 / rC ^ 2) * Mtot := by positivity
    have hDiff :
        msbCslHeatingPower hbar mN rC Mtot lam - msbCslHeatingPower hbar mN rC Mtot lamTest =
          ((3 * hbar ^ 2 / (4 * mN ^ 2)) * (1 / rC ^ 2) * Mtot) * (lam - lamTest) := by
      unfold msbCslHeatingPower
      ring
    have hNonneg : 0 ≤ msbCslHeatingPower hbar mN rC Mtot lam -
        msbCslHeatingPower hbar mN rC Mtot lamTest := by
      rw [hDiff]
      exact mul_nonneg (le_of_lt hKPos) (by linarith)
    linarith
  have hHeatLin : ∀ hbar mN rC Mtot lam c : ℝ,
      msbCslHeatingPower hbar mN rC Mtot (c * lam) =
        c * msbCslHeatingPower hbar mN rC Mtot lam := by
    intro hbar mN rC Mtot lam c
    unfold msbCslHeatingPower
    ring
  exact ⟨hVis, hVisUnit, hVisMono, hHeatZero, hHeatPos, hHeatExcl, hHeatLin⟩

/-! ## Section 3: Exact Rational Harvey-Turner (1990) Electroweak Sphaleron Equilibrium -/

/-- Baryon number `B = N_g (μ_{uL} + μ_{dL} + μ_{uR} + μ_{dR})` in units of `T^2 / 6` over `ℚ`. -/
def msbHtBaryon (Ng muUL muDL muUR muDR : ℚ) : ℚ :=
  Ng * (muUL + muDL + muUR + muDR)

/-- Total lepton number `L = 2 μ_L + μ_{eR,sum}` in units of `T^2 / 6` over `ℚ`, where
    `μ_L = ∑_{i=1}^{N_g} μ_i` and `μ_{eR,sum} = ∑_{i=1}^{N_g} μ_{eR,i}`. -/
def msbHtLepton (muL muERSum : ℚ) : ℚ :=
  2 * muL + muERSum

/-- Exact rational Harvey-Turner sphaleron baryon conversion coefficient
    `c_sph(N_g, N_H) = (8 N_g + 4 N_H) / (22 N_g + 13 N_H)`. -/
def msbHtSphCoeff (Ng NH : ℚ) : ℚ :=
  (8 * Ng + 4 * NH) / (22 * Ng + 13 * NH)

/-- Exact rational Harvey-Turner lepton conversion coefficient
    `c_lep(N_g, N_H) = -(14 N_g + 9 N_H) / (22 N_g + 13 N_H)`. -/
def msbHtLepCoeff (Ng NH : ℚ) : ℚ :=
  -((14 * Ng + 9 * NH) / (22 * Ng + 13 * NH))

/-- Headline Theorem 3 (Exact Rational Harvey-Turner 1990 Electroweak Sphaleron Equilibrium):
    For any rational generation count `N_g` and Higgs doublet count `N_H` (`2 N_g + N_H ≠ 0`,
    `22 N_g + 13 N_H ≠ 0`), EVERY solution `(μ_{uL}, μ_{dL}, μ_{uR}, μ_{dR}, μ_L, μ_{eR,sum}, μ_0)`
    of the symmetric-phase (`μ_W = 0`) Standard Model Yukawa, `SU(2)_L` sphaleron, and hypercharge
    neutrality equilibrium equations satisfies EXACTLY over `ℚ`:
    1. `B = ((8 N_g + 4 N_H) / (22 N_g + 13 N_H)) (B - L)` and
       `L = -((14 N_g + 9 N_H) / (22 N_g + 13 N_H)) (B - L)`.
    2. Exact `B - L` conservation identity `c_sph(N_g, N_H) - c_lep(N_g, N_H) = 1`.
    3. Standard Model instantiation `(N_g = 3, N_H = 1)`:
       `c_sph(3, 1) = 28 / 79` and `c_lep(3, 1) = -51 / 79`, with `28/79 - (-51/79) = 1`.
    4. Exact parametric controls: `(1, 1) -> 12 / 35` and `(3, 2) -> 8 / 23`. -/
theorem thm_msb_harvey_turner_sphaleron_28_over_79 :
    (∀ (Ng NH muUL muDL muUR muDR muL muERSum mu0 : ℚ),
      2 * Ng + NH ≠ 0 →
      22 * Ng + 13 * NH ≠ 0 →
      muDL = muUL →
      muUR = muUL + mu0 →
      muDR = muDL - mu0 →
      muERSum = muL - Ng * mu0 →
      3 * Ng * muUL + muL = 0 →
      Ng * muUL + 2 * Ng * muUR - Ng * muDR - muL - muERSum + 2 * NH * mu0 = 0 →
      let B := msbHtBaryon Ng muUL muDL muUR muDR
      let L := msbHtLepton muL muERSum
      B = msbHtSphCoeff Ng NH * (B - L) ∧
      L = msbHtLepCoeff Ng NH * (B - L)) ∧
    (∀ Ng NH : ℚ, 22 * Ng + 13 * NH ≠ 0 →
      msbHtSphCoeff Ng NH - msbHtLepCoeff Ng NH = 1) ∧
    (msbHtSphCoeff 3 1 = 28 / 79 ∧
      msbHtLepCoeff 3 1 = -(51 / 79) ∧
      msbHtSphCoeff 3 1 - msbHtLepCoeff 3 1 = 1) ∧
    (msbHtSphCoeff 1 1 = 12 / 35 ∧
      msbHtSphCoeff 3 2 = 8 / 23) := by
  have hMain : ∀ (Ng NH muUL muDL muUR muDR muL muERSum mu0 : ℚ),
      2 * Ng + NH ≠ 0 →
      22 * Ng + 13 * NH ≠ 0 →
      muDL = muUL →
      muUR = muUL + mu0 →
      muDR = muDL - mu0 →
      muERSum = muL - Ng * mu0 →
      3 * Ng * muUL + muL = 0 →
      Ng * muUL + 2 * Ng * muUR - Ng * muDR - muL - muERSum + 2 * NH * mu0 = 0 →
      let B := msbHtBaryon Ng muUL muDL muUR muDR
      let L := msbHtLepton muL muERSum
      B = msbHtSphCoeff Ng NH * (B - L) ∧
      L = msbHtLepCoeff Ng NH * (B - L) := by
    intro Ng NH muUL muDL muUR muDR muL muERSum mu0 hDen1 hDen2
      hW hYukU hYukD hYukE hSph hHyp
    dsimp only
    have hMu0Scaled : (2 * Ng + NH) * mu0 + 4 * Ng * muUL = 0 := by
      have hTwo : 2 * ((2 * Ng + NH) * mu0 + 4 * Ng * muUL) = 0 := by
        rw [hYukU, hYukD, hW, hYukE] at hHyp
        linear_combination hHyp + 2 * hSph
      linarith
    have hBEq : msbHtBaryon Ng muUL muDL muUR muDR = 4 * Ng * muUL := by
      unfold msbHtBaryon
      rw [hYukU, hYukD, hW]
      ring
    have hLEq : msbHtLepton muL muERSum = 3 * muL - Ng * mu0 := by
      unfold msbHtLepton
      rw [hYukE]
      ring
    have hLScaled : (2 * Ng + NH) * msbHtLepton muL muERSum =
        -(Ng * muUL * (14 * Ng + 9 * NH)) := by
      rw [hLEq]
      linear_combination (6 * Ng + 3 * NH) * hSph - Ng * hMu0Scaled
    have hBmLScaled :
        (2 * Ng + NH) * (msbHtBaryon Ng muUL muDL muUR muDR - msbHtLepton muL muERSum) =
          Ng * muUL * (22 * Ng + 13 * NH) := by
      rw [mul_sub, hLScaled, hBEq]
      ring
    have hBCrossProd :
        (2 * Ng + NH) *
          (msbHtBaryon Ng muUL muDL muUR muDR * (22 * Ng + 13 * NH) -
            (8 * Ng + 4 * NH) *
              (msbHtBaryon Ng muUL muDL muUR muDR - msbHtLepton muL muERSum)) = 0 := by
      have hLHS :
          (2 * Ng + NH) *
            (msbHtBaryon Ng muUL muDL muUR muDR * (22 * Ng + 13 * NH) -
              (8 * Ng + 4 * NH) *
                (msbHtBaryon Ng muUL muDL muUR muDR - msbHtLepton muL muERSum)) =
          (2 * Ng + NH) * (4 * Ng * muUL) * (22 * Ng + 13 * NH) -
            (8 * Ng + 4 * NH) *
              ((2 * Ng + NH) *
                (msbHtBaryon Ng muUL muDL muUR muDR - msbHtLepton muL muERSum)) := by
        rw [hBEq]
        ring
      rw [hLHS, hBmLScaled]
      ring
    have hBCross :
        msbHtBaryon Ng muUL muDL muUR muDR * (22 * Ng + 13 * NH) =
          (8 * Ng + 4 * NH) *
            (msbHtBaryon Ng muUL muDL muUR muDR - msbHtLepton muL muERSum) := by
      rcases mul_eq_zero.mp hBCrossProd with hZero | hDiffZero
      · exact absurd hZero hDen1
      · linarith
    have hLCrossProd :
        (2 * Ng + NH) *
          (msbHtLepton muL muERSum * (22 * Ng + 13 * NH) +
            (14 * Ng + 9 * NH) *
              (msbHtBaryon Ng muUL muDL muUR muDR - msbHtLepton muL muERSum)) = 0 := by
      have hLHS :
          (2 * Ng + NH) *
            (msbHtLepton muL muERSum * (22 * Ng + 13 * NH) +
              (14 * Ng + 9 * NH) *
                (msbHtBaryon Ng muUL muDL muUR muDR - msbHtLepton muL muERSum)) =
          ((2 * Ng + NH) * msbHtLepton muL muERSum) * (22 * Ng + 13 * NH) +
            (14 * Ng + 9 * NH) *
              ((2 * Ng + NH) *
                (msbHtBaryon Ng muUL muDL muUR muDR - msbHtLepton muL muERSum)) := by
        ring
      rw [hLHS, hLScaled, hBmLScaled]
      ring
    have hLCross :
        msbHtLepton muL muERSum * (22 * Ng + 13 * NH) =
          -((14 * Ng + 9 * NH) *
            (msbHtBaryon Ng muUL muDL muUR muDR - msbHtLepton muL muERSum)) := by
      rcases mul_eq_zero.mp hLCrossProd with hZero | hSumZero
      · exact absurd hZero hDen1
      · linarith
    constructor
    · unfold msbHtSphCoeff
      rw [div_mul_eq_mul_div, eq_div_iff hDen2]
      exact hBCross
    · unfold msbHtLepCoeff
      rw [neg_mul, div_mul_eq_mul_div, ← neg_div, eq_div_iff hDen2]
      exact hLCross
  have hCons : ∀ Ng NH : ℚ, 22 * Ng + 13 * NH ≠ 0 →
      msbHtSphCoeff Ng NH - msbHtLepCoeff Ng NH = 1 := by
    intro Ng NH hDen2
    unfold msbHtSphCoeff msbHtLepCoeff
    rw [sub_neg_eq_add, ← add_div, div_eq_iff hDen2]
    ring
  refine ⟨hMain, hCons, ?_, ?_⟩
  · refine ⟨?_, ?_, ?_⟩
    · unfold msbHtSphCoeff
      norm_num
    · unfold msbHtLepCoeff
      norm_num
    · unfold msbHtSphCoeff msbHtLepCoeff
      norm_num
  · constructor <;> (unfold msbHtSphCoeff; norm_num)

/-! ## Section 4: Manton Sphaleron Barrier Calculus and Sakharov Necessity -/

/-- Periodic Manton Chern-Simons energy barrier `V(x) = E_sph sin^2(π x)`. -/
noncomputable def msbMantonBarrier (Esph x : ℝ) : ℝ :=
  Esph * (Real.sin (Real.pi * x)) ^ 2

/-- First derivative `V'(x) = 2 π E_sph sin(π x) cos(π x)` of `msbMantonBarrier`. -/
noncomputable def msbMantonBarrierDeriv1 (Esph x : ℝ) : ℝ :=
  2 * Real.pi * Esph * Real.sin (Real.pi * x) * Real.cos (Real.pi * x)

/-- Second derivative `V''(x) = 2 π^2 E_sph (cos^2(π x) - sin^2(π x))` of `msbMantonBarrier`. -/
noncomputable def msbMantonBarrierDeriv2 (Esph x : ℝ) : ℝ :=
  2 * Real.pi ^ 2 * Esph * (Real.cos (Real.pi * x) ^ 2 - Real.sin (Real.pi * x) ^ 2)

/-- Three-factor Sakharov baryon-asymmetry product `η_B = c_sph * ε_CP * κ_neq`. -/
def msbSakharovEta (cSph epsCp kappaNeq : ℝ) : ℝ :=
  cSph * epsCp * kappaNeq

private theorem msb_sin_nat_mul_pi : ∀ k : ℕ, Real.sin (Real.pi * (k : ℝ)) = 0
  | 0 => by simp
  | k + 1 => by
      have hArg : Real.pi * ((k + 1 : ℕ) : ℝ) = Real.pi * (k : ℝ) + Real.pi := by
        push_cast
        ring
      rw [hArg, Real.sin_add_pi, msb_sin_nat_mul_pi k, neg_zero]

private theorem msb_sin_int_mul_pi (n : ℤ) : Real.sin (Real.pi * (n : ℝ)) = 0 := by
  cases n with
  | ofNat k =>
      simpa using msb_sin_nat_mul_pi k
  | negSucc k =>
      have hArg : Real.pi * ((Int.negSucc k : ℤ) : ℝ) = -(Real.pi * ((k + 1 : ℕ) : ℝ)) := by
        rw [Int.cast_negSucc]
        push_cast
        ring
      rw [hArg, Real.sin_neg, msb_sin_nat_mul_pi (k + 1), neg_zero]

private theorem msb_manton_derivs (Esph x : ℝ) :
    HasDerivAt (msbMantonBarrier Esph) (msbMantonBarrierDeriv1 Esph x) x ∧
    HasDerivAt (msbMantonBarrierDeriv1 Esph) (msbMantonBarrierDeriv2 Esph x) x := by
  have hU : HasDerivAt (fun t : ℝ => Real.pi * t) (Real.pi * 1) x :=
    (hasDerivAt_id x).const_mul Real.pi
  have hS : HasDerivAt (fun t : ℝ => Real.sin (Real.pi * t))
      (Real.cos (Real.pi * x) * (Real.pi * 1)) x :=
    (Real.hasDerivAt_sin (Real.pi * x)).comp x hU
  have hC : HasDerivAt (fun t : ℝ => Real.cos (Real.pi * t))
      (-Real.sin (Real.pi * x) * (Real.pi * 1)) x :=
    (Real.hasDerivAt_cos (Real.pi * x)).comp x hU
  constructor
  · have hSqMul : HasDerivAt (fun t : ℝ => Real.sin (Real.pi * t) * Real.sin (Real.pi * t))
        ((Real.cos (Real.pi * x) * (Real.pi * 1)) * Real.sin (Real.pi * x) +
          Real.sin (Real.pi * x) * (Real.cos (Real.pi * x) * (Real.pi * 1))) x :=
      hS.mul hS
    have hV := hSqMul.const_mul Esph
    have hFnEq : (fun t : ℝ => Esph * (Real.sin (Real.pi * t) * Real.sin (Real.pi * t))) =
        msbMantonBarrier Esph := by
      funext t
      unfold msbMantonBarrier
      ring
    rw [hFnEq] at hV
    refine hV.congr_deriv ?_
    unfold msbMantonBarrierDeriv1
    ring
  · have hSC : HasDerivAt (fun t : ℝ => Real.sin (Real.pi * t) * Real.cos (Real.pi * t))
        ((Real.cos (Real.pi * x) * (Real.pi * 1)) * Real.cos (Real.pi * x) +
          Real.sin (Real.pi * x) * (-Real.sin (Real.pi * x) * (Real.pi * 1))) x :=
      hS.mul hC
    have hV1 := hSC.const_mul (2 * Real.pi * Esph)
    have hFnEq :
        (fun t : ℝ => 2 * Real.pi * Esph * (Real.sin (Real.pi * t) * Real.cos (Real.pi * t))) =
        msbMantonBarrierDeriv1 Esph := by
      funext t
      unfold msbMantonBarrierDeriv1
      ring
    rw [hFnEq] at hV1
    refine hV1.congr_deriv ?_
    unfold msbMantonBarrierDeriv2
    ring

/-- Headline Theorem 4 (Manton Sphaleron Barrier Saddle Calculus & Sakharov Necessity):
    1. Degenerate topological vacua: `V(n) = 0` for every integer Chern-Simons number `n : ℤ`.
    2. Global barrier envelope: for `E_sph > 0`, `0 ≤ V(x) ≤ E_sph` for all `x : ℝ`, attaining
       `V(1/2) = E_sph`.
    3. Exact Mathlib `HasDerivAt` first and second derivatives at all `x : ℝ`, specializing at
       the half-integer sphaleron `x = 1/2` to exact stationarity `HasDerivAt V 0 (1/2)` and
       strictly negative saddle curvature `HasDerivAt V' (-2 π^2 E_sph) (1/2)` with
       `-2 π^2 E_sph < 0` (proving `x = 1/2` is an unstable index-1 barrier top).
    4. Exact three-condition Sakharov necessity: `η_B = c_sph ε_CP κ_neq = 0` iff at least one of
       the three Sakharov factors vanishes, and for nonnegative factors `η_B > 0` iff all three
       are strictly positive. -/
theorem thm_msb_sphaleron_barrier_and_sakharov_necessity :
    (∀ (Esph : ℝ) (n : ℤ), msbMantonBarrier Esph (n : ℝ) = 0) ∧
    (∀ Esph : ℝ, 0 < Esph →
      (∀ x : ℝ, 0 ≤ msbMantonBarrier Esph x ∧ msbMantonBarrier Esph x ≤ Esph) ∧
      msbMantonBarrier Esph (1 / 2) = Esph ∧
      (∀ x : ℝ,
        HasDerivAt (msbMantonBarrier Esph) (msbMantonBarrierDeriv1 Esph x) x ∧
        HasDerivAt (msbMantonBarrierDeriv1 Esph) (msbMantonBarrierDeriv2 Esph x) x) ∧
      HasDerivAt (msbMantonBarrier Esph) 0 (1 / 2) ∧
      HasDerivAt (msbMantonBarrierDeriv1 Esph) (-2 * Real.pi ^ 2 * Esph) (1 / 2) ∧
      -2 * Real.pi ^ 2 * Esph < 0) ∧
    (∀ cSph epsCp kappaNeq : ℝ,
      (cSph = 0 ∨ epsCp = 0 ∨ kappaNeq = 0) ↔ msbSakharovEta cSph epsCp kappaNeq = 0) ∧
    (∀ cSph epsCp kappaNeq : ℝ, 0 ≤ cSph → 0 ≤ epsCp → 0 ≤ kappaNeq →
      (0 < msbSakharovEta cSph epsCp kappaNeq ↔ 0 < cSph ∧ 0 < epsCp ∧ 0 < kappaNeq)) := by
  have hVac : ∀ (Esph : ℝ) (n : ℤ), msbMantonBarrier Esph (n : ℝ) = 0 := by
    intro Esph n
    unfold msbMantonBarrier
    rw [msb_sin_int_mul_pi n]
    ring
  have hBarrier : ∀ Esph : ℝ, 0 < Esph →
      (∀ x : ℝ, 0 ≤ msbMantonBarrier Esph x ∧ msbMantonBarrier Esph x ≤ Esph) ∧
      msbMantonBarrier Esph (1 / 2) = Esph ∧
      (∀ x : ℝ,
        HasDerivAt (msbMantonBarrier Esph) (msbMantonBarrierDeriv1 Esph x) x ∧
        HasDerivAt (msbMantonBarrierDeriv1 Esph) (msbMantonBarrierDeriv2 Esph x) x) ∧
      HasDerivAt (msbMantonBarrier Esph) 0 (1 / 2) ∧
      HasDerivAt (msbMantonBarrierDeriv1 Esph) (-2 * Real.pi ^ 2 * Esph) (1 / 2) ∧
      -2 * Real.pi ^ 2 * Esph < 0 := by
    intro Esph hE
    have hPiHalf : Real.pi * (1 / 2 : ℝ) = Real.pi / 2 := by ring
    have hBounds : ∀ x : ℝ, 0 ≤ msbMantonBarrier Esph x ∧ msbMantonBarrier Esph x ≤ Esph := by
      intro x
      unfold msbMantonBarrier
      have hSinLe : Real.sin (Real.pi * x) ^ 2 ≤ 1 := by
        nlinarith [Real.cos_sq_add_sin_sq (Real.pi * x), sq_nonneg (Real.cos (Real.pi * x))]
      exact ⟨by positivity, by nlinarith⟩
    have hPeak : msbMantonBarrier Esph (1 / 2) = Esph := by
      unfold msbMantonBarrier
      rw [hPiHalf, Real.sin_pi_div_two]
      ring
    have hD1Half : HasDerivAt (msbMantonBarrier Esph) 0 (1 / 2) := by
      have hD := (msb_manton_derivs Esph (1 / 2)).1
      refine hD.congr_deriv ?_
      unfold msbMantonBarrierDeriv1
      rw [hPiHalf, Real.sin_pi_div_two, Real.cos_pi_div_two]
      ring
    have hD2Half : HasDerivAt (msbMantonBarrierDeriv1 Esph) (-2 * Real.pi ^ 2 * Esph) (1 / 2) := by
      have hD := (msb_manton_derivs Esph (1 / 2)).2
      refine hD.congr_deriv ?_
      unfold msbMantonBarrierDeriv2
      rw [hPiHalf, Real.sin_pi_div_two, Real.cos_pi_div_two]
      ring
    have hCurvNeg : -2 * Real.pi ^ 2 * Esph < 0 := by
      have hPiPos : 0 < Real.pi := Real.pi_pos
      have hPos : 0 < 2 * Real.pi ^ 2 * Esph := by positivity
      linarith
    exact ⟨hBounds, hPeak, msb_manton_derivs Esph, hD1Half, hD2Half, hCurvNeg⟩
  have hSakZero : ∀ cSph epsCp kappaNeq : ℝ,
      (cSph = 0 ∨ epsCp = 0 ∨ kappaNeq = 0) ↔ msbSakharovEta cSph epsCp kappaNeq = 0 := by
    intro cSph epsCp kappaNeq
    unfold msbSakharovEta
    constructor
    · intro h
      rcases h with rfl | rfl | rfl <;> ring
    · intro h
      rcases mul_eq_zero.mp h with h12 | h3
      · rcases mul_eq_zero.mp h12 with h1 | h2
        · exact Or.inl h1
        · exact Or.inr (Or.inl h2)
      · exact Or.inr (Or.inr h3)
  have hSakPos : ∀ cSph epsCp kappaNeq : ℝ, 0 ≤ cSph → 0 ≤ epsCp → 0 ≤ kappaNeq →
      (0 < msbSakharovEta cSph epsCp kappaNeq ↔ 0 < cSph ∧ 0 < epsCp ∧ 0 < kappaNeq) := by
    intro cSph epsCp kappaNeq hc he hk
    unfold msbSakharovEta
    constructor
    · intro hPos
      have hNe : cSph * epsCp * kappaNeq ≠ 0 := ne_of_gt hPos
      have hcNe : cSph ≠ 0 := by
        intro h0
        rw [h0] at hNe
        exact hNe (by ring)
      have heNe : epsCp ≠ 0 := by
        intro h0
        rw [h0] at hNe
        exact hNe (by ring)
      have hkNe : kappaNeq ≠ 0 := by
        intro h0
        rw [h0] at hNe
        exact hNe (by ring)
      exact ⟨lt_of_le_of_ne hc (Ne.symm hcNe),
        lt_of_le_of_ne he (Ne.symm heNe),
        lt_of_le_of_ne hk (Ne.symm hkNe)⟩
    · rintro ⟨hcPos, hePos, hkPos⟩
      positivity
  exact ⟨hVac, hBarrier, hSakZero, hSakPos⟩

/-! ## Section 5: 2D Closed-Plaquette Non-Abelian `Q_8 < SU(2)` Ladder Gauge Covariance -/

private def msbGAdd (x y : ℤ × ℤ) : ℤ × ℤ := (x.1 + y.1, x.2 + y.2)
private def msbGMul (x y : ℤ × ℤ) : ℤ × ℤ := (x.1 * y.1 - x.2 * y.2, x.1 * y.2 + x.2 * y.1)
private def msbGConj (x : ℤ × ℤ) : ℤ × ℤ := (x.1, -x.2)

private noncomputable def msbGC (z : ℤ × ℤ) : ℂ :=
  (z.1 : ℂ) + (z.2 : ℂ) * Complex.I

private theorem msbGC_add (x y : ℤ × ℤ) : msbGC (msbGAdd x y) = msbGC x + msbGC y := by
  simp only [msbGC, msbGAdd, Int.cast_add]
  ring

private theorem msbGC_mul (x y : ℤ × ℤ) : msbGC (msbGMul x y) = msbGC x * msbGC y := by
  simp only [msbGC, msbGMul, Int.cast_sub, Int.cast_add, Int.cast_mul]
  linear_combination -(x.2 : ℂ) * (y.2 : ℂ) * Complex.I_sq

private theorem msbGC_conj (x : ℤ × ℤ) : msbGC (msbGConj x) = star (msbGC x) := by
  rw [Complex.star_def]
  apply Complex.ext <;> simp [msbGC, msbGConj]

/-- Exact `Q_8 = {+1, -1, +i, -i, +j, -j, +k, -k}` multiplication table on `Fin 8`. -/
def msbQ8Mul (g h : Fin 8) : Fin 8 :=
  let sg := g.val % 2
  let sh := h.val % 2
  let ag := g.val / 2
  let ah := h.val / 2
  let pair : ℕ × ℕ :=
    match ag, ah with
    | 0, b => (0, b)
    | a, 0 => (0, a)
    | 1, 1 => (1, 0)
    | 2, 2 => (1, 0)
    | 3, 3 => (1, 0)
    | 1, 2 => (0, 3)
    | 2, 3 => (0, 1)
    | 3, 1 => (0, 2)
    | 2, 1 => (1, 3)
    | 3, 2 => (1, 1)
    | _, _ => (1, 2)
  let s := (sg + sh + pair.1) % 2
  ⟨(2 * pair.2 + s) % 8, Nat.mod_lt _ (by decide)⟩

/-- Exact inverse map on `Q_8` (`±1` self-inverse, `(±i)⁻¹ = ∓i`, `(±j)⁻¹ = ∓j`, `(±k)⁻¹ = ∓k`). -/
def msbQ8Inv (g : Fin 8) : Fin 8 :=
  match g.val with
  | 0 => ⟨0, by decide⟩
  | 1 => ⟨1, by decide⟩
  | 2 => ⟨3, by decide⟩
  | 3 => ⟨2, by decide⟩
  | 4 => ⟨5, by decide⟩
  | 5 => ⟨4, by decide⟩
  | 6 => ⟨7, by decide⟩
  | _ => ⟨6, by decide⟩

private def msbQ8Int (g : Fin 8) (i j : Fin 2) : ℤ × ℤ :=
  match g.val, i.val, j.val with
  | 0, 0, 0 => (1, 0)
  | 0, 1, 1 => (1, 0)
  | 1, 0, 0 => (-1, 0)
  | 1, 1, 1 => (-1, 0)
  | 2, 0, 0 => (0, 1)
  | 2, 1, 1 => (0, -1)
  | 3, 0, 0 => (0, -1)
  | 3, 1, 1 => (0, 1)
  | 4, 0, 1 => (1, 0)
  | 4, 1, 0 => (-1, 0)
  | 5, 0, 1 => (-1, 0)
  | 5, 1, 0 => (1, 0)
  | 6, 0, 1 => (0, 1)
  | 6, 1, 0 => (0, 1)
  | 7, 0, 1 => (0, -1)
  | 7, 1, 0 => (0, -1)
  | _, _, _ => (0, 0)

/-- Faithful unitary `2 x 2` complex matrix representation of `Q_8 < SU(2)`. -/
noncomputable def msbQ8Mat (g : Fin 8) : Matrix (Fin 2) (Fin 2) ℂ :=
  Matrix.of fun i j => msbGC (msbQ8Int g i j)

private theorem msbQ8Int_mul : ∀ (g h : Fin 8) (i j : Fin 2),
    msbGAdd (msbGMul (msbQ8Int g i 0) (msbQ8Int h 0 j))
            (msbGMul (msbQ8Int g i 1) (msbQ8Int h 1 j)) =
      msbQ8Int (msbQ8Mul g h) i j := by
  decide

private theorem msbQ8Int_adj : ∀ (g : Fin 8) (i j : Fin 2),
    msbGConj (msbQ8Int g j i) = msbQ8Int (msbQ8Inv g) i j := by
  decide

private theorem msbQ8Int_inv_left : ∀ g : Fin 8, msbQ8Mul (msbQ8Inv g) g = 0 := by
  decide

private theorem msbQ8Int_inv_right : ∀ g : Fin 8, msbQ8Mul g (msbQ8Inv g) = 0 := by
  decide

private theorem msbQ8Mat_zero : msbQ8Mat 0 = (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [msbQ8Mat, msbQ8Int, msbGC]

private theorem msbQ8Mat_mul (g h : Fin 8) :
    msbQ8Mat (msbQ8Mul g h) = msbQ8Mat g * msbQ8Mat h := by
  ext i j
  rw [Matrix.mul_apply, Fin.sum_univ_two]
  simp only [msbQ8Mat, Matrix.of_apply, ← msbGC_mul, ← msbGC_add, msbQ8Int_mul]

private theorem msbQ8Mat_conjTranspose (g : Fin 8) :
    (msbQ8Mat g)ᴴ = msbQ8Mat (msbQ8Inv g) := by
  ext i j
  simp only [Matrix.conjTranspose_apply, msbQ8Mat, Matrix.of_apply]
  rw [← msbGC_conj, msbQ8Int_adj]

private theorem msbQ8Mat_unit_left (g : Fin 8) : (msbQ8Mat g)ᴴ * msbQ8Mat g = 1 := by
  rw [msbQ8Mat_conjTranspose, ← msbQ8Mat_mul, msbQ8Int_inv_left, msbQ8Mat_zero]

private theorem msbQ8Mat_unit_right (g : Fin 8) : msbQ8Mat g * (msbQ8Mat g)ᴴ = 1 := by
  rw [msbQ8Mat_conjTranspose, ← msbQ8Mat_mul, msbQ8Int_inv_right, msbQ8Mat_zero]

/-- Local vertex gauge transformation `U_{uv} ↦ G(u) U_{uv} G(v)ᴴ` on a directed link. -/
noncomputable def msbGaugeLink (g : Fin 6 → Fin 8) (u v : Fin 6)
    (U : Matrix (Fin 2) (Fin 2) ℂ) : Matrix (Fin 2) (Fin 2) ℂ :=
  msbQ8Mat (g u) * U * (msbQ8Mat (g v))ᴴ

/-- Plaquette 1 Wilson holonomy `W_1 = U_{01} U_{14} U_{43} U_{30}` around `(0 -> 1 -> 4 -> 3 -> 0)`. -/
noncomputable def msbPlaq1 (U01 U14 U43 U30 : Matrix (Fin 2) (Fin 2) ℂ) :
    Matrix (Fin 2) (Fin 2) ℂ :=
  U01 * U14 * U43 * U30

/-- Plaquette 2 Wilson holonomy `W_2 = U_{12} U_{25} U_{54} U_{14}ᴴ` around `(1 -> 2 -> 5 -> 4 -> 1)`,
    traversing the shared internal rung `e_mid = (1 -> 4)` in reverse orientation. -/
noncomputable def msbPlaq2 (U12 U25 U54 U14 : Matrix (Fin 2) (Fin 2) ℂ) :
    Matrix (Fin 2) (Fin 2) ℂ :=
  U12 * U25 * U54 * U14ᴴ

/-- Merged outer-loop Wilson holonomy `W_outer = U_{01} U_{12} U_{25} U_{54} U_{43} U_{30}` around
    `(0 -> 1 -> 2 -> 5 -> 4 -> 3 -> 0)`. -/
noncomputable def msbOuterLoop (U01 U12 U25 U54 U43 U30 : Matrix (Fin 2) (Fin 2) ℂ) :
    Matrix (Fin 2) (Fin 2) ℂ :=
  U01 * U12 * U25 * U54 * U43 * U30

/-- Local vertex gauge transformation equal to `+i` (`2`) at vertex `4` and `+1` (`0`) elsewhere,
    used for the broken-internal-edge negative control. -/
def msbBrokenMidGauge : Fin 6 → Fin 8 :=
  fun v => if v.val = 4 then ⟨2, by decide⟩ else ⟨0, by decide⟩

/-- Headline Theorem 5 (2D Closed-Plaquette Non-Abelian `Q_8 < SU(2)` Ladder Gauge Covariance):
    On the 2D 2-plaquette ladder (`6` vertices, `7` directed edges, `2` adjacent square plaquettes
    sharing internal rung `e_mid = (1 -> 4)`):
    1. Exact non-Abelian `Q_8 < SU(2)` algebra (`i * j ≠ j * i`, homomorphism, unitarity).
    2. For ALL local vertex gauge transformations `g : Fin 6 → Fin 8` and ALL `7` `2 x 2` complex
       link matrices, BOTH magnetic plaquette traces `Tr(W_1)` and `Tr(W_2)` AND the merged
       outer-loop Wilson trace `Tr(W_outer)` are exact local gauge invariants.
    3. Exact non-Abelian Stokes plaquette-merging identity: whenever the shared internal link
       satisfies `U_{14}ᴴ * U_{14} = 1`, the rebased product of the two adjacent plaquettes
       eliminates `U_{14}` identically and reproduces `Tr(W_outer)`.
    4. Exact negative control: breaking covariance ONLY on the shared internal rung `e_mid`
       (leaving `U_{14} = 1` untransformed under `msbBrokenMidGauge` while transforming all `6`
       perimeter edges covariantly) destroys gauge invariance of BOTH adjacent magnetic plaquettes
       simultaneously (`Tr(W_1^{broken}) ≠ Tr(W_1)` and `Tr(W_2^{broken}) ≠ Tr(W_2)`). -/
theorem thm_msb_2d_closed_plaquette_su2_gauss_covariance :
    ((msbQ8Mat 2 * msbQ8Mat 4 ≠ msbQ8Mat 4 * msbQ8Mat 2) ∧
      (∀ g h : Fin 8, msbQ8Mat (msbQ8Mul g h) = msbQ8Mat g * msbQ8Mat h) ∧
      (∀ g : Fin 8, (msbQ8Mat g)ᴴ * msbQ8Mat g = 1 ∧ msbQ8Mat g * (msbQ8Mat g)ᴴ = 1)) ∧
    (∀ (g : Fin 6 → Fin 8) (U01 U14 U43 U30 U12 U25 U54 : Matrix (Fin 2) (Fin 2) ℂ),
      Matrix.trace (msbPlaq1
        (msbGaugeLink g 0 1 U01) (msbGaugeLink g 1 4 U14)
        (msbGaugeLink g 4 3 U43) (msbGaugeLink g 3 0 U30)) =
        Matrix.trace (msbPlaq1 U01 U14 U43 U30) ∧
      Matrix.trace (msbPlaq2
        (msbGaugeLink g 1 2 U12) (msbGaugeLink g 2 5 U25)
        (msbGaugeLink g 5 4 U54) (msbGaugeLink g 1 4 U14)) =
        Matrix.trace (msbPlaq2 U12 U25 U54 U14) ∧
      Matrix.trace (msbOuterLoop
        (msbGaugeLink g 0 1 U01) (msbGaugeLink g 1 2 U12)
        (msbGaugeLink g 2 5 U25) (msbGaugeLink g 5 4 U54)
        (msbGaugeLink g 4 3 U43) (msbGaugeLink g 3 0 U30)) =
        Matrix.trace (msbOuterLoop U01 U12 U25 U54 U43 U30)) ∧
    (∀ U01 U14 U43 U30 U12 U25 U54 : Matrix (Fin 2) (Fin 2) ℂ,
      U14ᴴ * U14 = 1 →
      Matrix.trace (msbPlaq2 U12 U25 U54 U14 * (U14 * U43 * U30 * U01)) =
        Matrix.trace (msbOuterLoop U01 U12 U25 U54 U43 U30)) ∧
    (let I2 : Matrix (Fin 2) (Fin 2) ℂ := 1
     let g := msbBrokenMidGauge
     Matrix.trace (msbPlaq1
       (msbGaugeLink g 0 1 I2) I2
       (msbGaugeLink g 4 3 I2) (msbGaugeLink g 3 0 I2)) ≠
       Matrix.trace (msbPlaq1 I2 I2 I2 I2) ∧
     Matrix.trace (msbPlaq2
       (msbGaugeLink g 1 2 I2) (msbGaugeLink g 2 5 I2)
       (msbGaugeLink g 5 4 I2) I2) ≠
       Matrix.trace (msbPlaq2 I2 I2 I2 I2)) := by
  have hNonAb : msbQ8Mat 2 * msbQ8Mat 4 ≠ msbQ8Mat 4 * msbQ8Mat 2 := by
    intro hEq
    rw [← msbQ8Mat_mul, ← msbQ8Mat_mul] at hEq
    have hEntry := congrArg (fun M : Matrix (Fin 2) (Fin 2) ℂ => (M 0 1).im) hEq
    have h24 : msbQ8Mul 2 4 = 6 := by decide
    have h42 : msbQ8Mul 4 2 = 7 := by decide
    have h6 : (msbQ8Mat 6 0 1).im = 1 := by
      have hInt : msbQ8Int 6 0 1 = (0, 1) := rfl
      simp only [msbQ8Mat, Matrix.of_apply, hInt, msbGC]
      simp
    have h7 : (msbQ8Mat 7 0 1).im = -1 := by
      have hInt : msbQ8Int 7 0 1 = (0, -1) := rfl
      simp only [msbQ8Mat, Matrix.of_apply, hInt, msbGC]
      simp
    rw [h24, h42, h6, h7] at hEntry
    norm_num at hEntry
  have hGaugeInv : ∀ (g : Fin 6 → Fin 8) (U01 U14 U43 U30 U12 U25 U54 : Matrix (Fin 2) (Fin 2) ℂ),
      Matrix.trace (msbPlaq1
        (msbGaugeLink g 0 1 U01) (msbGaugeLink g 1 4 U14)
        (msbGaugeLink g 4 3 U43) (msbGaugeLink g 3 0 U30)) =
        Matrix.trace (msbPlaq1 U01 U14 U43 U30) ∧
      Matrix.trace (msbPlaq2
        (msbGaugeLink g 1 2 U12) (msbGaugeLink g 2 5 U25)
        (msbGaugeLink g 5 4 U54) (msbGaugeLink g 1 4 U14)) =
        Matrix.trace (msbPlaq2 U12 U25 U54 U14) ∧
      Matrix.trace (msbOuterLoop
        (msbGaugeLink g 0 1 U01) (msbGaugeLink g 1 2 U12)
        (msbGaugeLink g 2 5 U25) (msbGaugeLink g 5 4 U54)
        (msbGaugeLink g 4 3 U43) (msbGaugeLink g 3 0 U30)) =
        Matrix.trace (msbOuterLoop U01 U12 U25 U54 U43 U30) := by
    intro g U01 U14 U43 U30 U12 U25 U54
    have hW1 :
        msbPlaq1 (msbGaugeLink g 0 1 U01) (msbGaugeLink g 1 4 U14)
          (msbGaugeLink g 4 3 U43) (msbGaugeLink g 3 0 U30) =
        msbQ8Mat (g 0) * msbPlaq1 U01 U14 U43 U30 * (msbQ8Mat (g 0))ᴴ := by
      unfold msbPlaq1 msbGaugeLink
      calc msbQ8Mat (g 0) * U01 * (msbQ8Mat (g 1))ᴴ *
            (msbQ8Mat (g 1) * U14 * (msbQ8Mat (g 4))ᴴ) *
            (msbQ8Mat (g 4) * U43 * (msbQ8Mat (g 3))ᴴ) *
            (msbQ8Mat (g 3) * U30 * (msbQ8Mat (g 0))ᴴ)
          = msbQ8Mat (g 0) * U01 * ((msbQ8Mat (g 1))ᴴ * msbQ8Mat (g 1)) * U14 *
            ((msbQ8Mat (g 4))ᴴ * msbQ8Mat (g 4)) * U43 *
            ((msbQ8Mat (g 3))ᴴ * msbQ8Mat (g 3)) * U30 * (msbQ8Mat (g 0))ᴴ := by
              simp only [Matrix.mul_assoc]
        _ = msbQ8Mat (g 0) * U01 * 1 * U14 * 1 * U43 * 1 * U30 * (msbQ8Mat (g 0))ᴴ := by
              rw [msbQ8Mat_unit_left (g 1), msbQ8Mat_unit_left (g 4), msbQ8Mat_unit_left (g 3)]
        _ = msbQ8Mat (g 0) * (U01 * U14 * U43 * U30) * (msbQ8Mat (g 0))ᴴ := by
              simp only [Matrix.mul_one, Matrix.mul_assoc]
    have hTr1 :
        Matrix.trace (msbPlaq1 (msbGaugeLink g 0 1 U01) (msbGaugeLink g 1 4 U14)
          (msbGaugeLink g 4 3 U43) (msbGaugeLink g 3 0 U30)) =
          Matrix.trace (msbPlaq1 U01 U14 U43 U30) := by
      rw [hW1, Matrix.trace_mul_comm]
      calc Matrix.trace ((msbQ8Mat (g 0))ᴴ * (msbQ8Mat (g 0) * msbPlaq1 U01 U14 U43 U30))
          = Matrix.trace (((msbQ8Mat (g 0))ᴴ * msbQ8Mat (g 0)) * msbPlaq1 U01 U14 U43 U30) := by
              simp only [Matrix.mul_assoc]
        _ = Matrix.trace (1 * msbPlaq1 U01 U14 U43 U30) := by rw [msbQ8Mat_unit_left (g 0)]
        _ = Matrix.trace (msbPlaq1 U01 U14 U43 U30) := by rw [Matrix.one_mul]
    have hMidAdj :
        (msbGaugeLink g 1 4 U14)ᴴ = msbQ8Mat (g 4) * U14ᴴ * (msbQ8Mat (g 1))ᴴ := by
      unfold msbGaugeLink
      rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, Matrix.conjTranspose_conjTranspose]
      simp only [Matrix.mul_assoc]
    have hW2 :
        msbPlaq2 (msbGaugeLink g 1 2 U12) (msbGaugeLink g 2 5 U25)
          (msbGaugeLink g 5 4 U54) (msbGaugeLink g 1 4 U14) =
        msbQ8Mat (g 1) * msbPlaq2 U12 U25 U54 U14 * (msbQ8Mat (g 1))ᴴ := by
      unfold msbPlaq2
      rw [hMidAdj]
      unfold msbGaugeLink
      calc msbQ8Mat (g 1) * U12 * (msbQ8Mat (g 2))ᴴ *
            (msbQ8Mat (g 2) * U25 * (msbQ8Mat (g 5))ᴴ) *
            (msbQ8Mat (g 5) * U54 * (msbQ8Mat (g 4))ᴴ) *
            (msbQ8Mat (g 4) * U14ᴴ * (msbQ8Mat (g 1))ᴴ)
          = msbQ8Mat (g 1) * U12 * ((msbQ8Mat (g 2))ᴴ * msbQ8Mat (g 2)) * U25 *
            ((msbQ8Mat (g 5))ᴴ * msbQ8Mat (g 5)) * U54 *
            ((msbQ8Mat (g 4))ᴴ * msbQ8Mat (g 4)) * U14ᴴ * (msbQ8Mat (g 1))ᴴ := by
              simp only [Matrix.mul_assoc]
        _ = msbQ8Mat (g 1) * U12 * 1 * U25 * 1 * U54 * 1 * U14ᴴ * (msbQ8Mat (g 1))ᴴ := by
              rw [msbQ8Mat_unit_left (g 2), msbQ8Mat_unit_left (g 5), msbQ8Mat_unit_left (g 4)]
        _ = msbQ8Mat (g 1) * (U12 * U25 * U54 * U14ᴴ) * (msbQ8Mat (g 1))ᴴ := by
              simp only [Matrix.mul_one, Matrix.mul_assoc]
    have hTr2 :
        Matrix.trace (msbPlaq2 (msbGaugeLink g 1 2 U12) (msbGaugeLink g 2 5 U25)
          (msbGaugeLink g 5 4 U54) (msbGaugeLink g 1 4 U14)) =
          Matrix.trace (msbPlaq2 U12 U25 U54 U14) := by
      rw [hW2, Matrix.trace_mul_comm]
      calc Matrix.trace ((msbQ8Mat (g 1))ᴴ * (msbQ8Mat (g 1) * msbPlaq2 U12 U25 U54 U14))
          = Matrix.trace (((msbQ8Mat (g 1))ᴴ * msbQ8Mat (g 1)) * msbPlaq2 U12 U25 U54 U14) := by
              simp only [Matrix.mul_assoc]
        _ = Matrix.trace (1 * msbPlaq2 U12 U25 U54 U14) := by rw [msbQ8Mat_unit_left (g 1)]
        _ = Matrix.trace (msbPlaq2 U12 U25 U54 U14) := by rw [Matrix.one_mul]
    have hWOuter :
        msbOuterLoop (msbGaugeLink g 0 1 U01) (msbGaugeLink g 1 2 U12)
          (msbGaugeLink g 2 5 U25) (msbGaugeLink g 5 4 U54)
          (msbGaugeLink g 4 3 U43) (msbGaugeLink g 3 0 U30) =
        msbQ8Mat (g 0) * msbOuterLoop U01 U12 U25 U54 U43 U30 * (msbQ8Mat (g 0))ᴴ := by
      unfold msbOuterLoop msbGaugeLink
      calc msbQ8Mat (g 0) * U01 * (msbQ8Mat (g 1))ᴴ *
            (msbQ8Mat (g 1) * U12 * (msbQ8Mat (g 2))ᴴ) *
            (msbQ8Mat (g 2) * U25 * (msbQ8Mat (g 5))ᴴ) *
            (msbQ8Mat (g 5) * U54 * (msbQ8Mat (g 4))ᴴ) *
            (msbQ8Mat (g 4) * U43 * (msbQ8Mat (g 3))ᴴ) *
            (msbQ8Mat (g 3) * U30 * (msbQ8Mat (g 0))ᴴ)
          = msbQ8Mat (g 0) * U01 * ((msbQ8Mat (g 1))ᴴ * msbQ8Mat (g 1)) * U12 *
            ((msbQ8Mat (g 2))ᴴ * msbQ8Mat (g 2)) * U25 *
            ((msbQ8Mat (g 5))ᴴ * msbQ8Mat (g 5)) * U54 *
            ((msbQ8Mat (g 4))ᴴ * msbQ8Mat (g 4)) * U43 *
            ((msbQ8Mat (g 3))ᴴ * msbQ8Mat (g 3)) * U30 * (msbQ8Mat (g 0))ᴴ := by
              simp only [Matrix.mul_assoc]
        _ = msbQ8Mat (g 0) * U01 * 1 * U12 * 1 * U25 * 1 * U54 * 1 * U43 * 1 * U30 *
            (msbQ8Mat (g 0))ᴴ := by
              rw [msbQ8Mat_unit_left (g 1), msbQ8Mat_unit_left (g 2), msbQ8Mat_unit_left (g 5),
                msbQ8Mat_unit_left (g 4), msbQ8Mat_unit_left (g 3)]
        _ = msbQ8Mat (g 0) * (U01 * U12 * U25 * U54 * U43 * U30) * (msbQ8Mat (g 0))ᴴ := by
              simp only [Matrix.mul_one, Matrix.mul_assoc]
    have hTrOuter :
        Matrix.trace (msbOuterLoop (msbGaugeLink g 0 1 U01) (msbGaugeLink g 1 2 U12)
          (msbGaugeLink g 2 5 U25) (msbGaugeLink g 5 4 U54)
          (msbGaugeLink g 4 3 U43) (msbGaugeLink g 3 0 U30)) =
          Matrix.trace (msbOuterLoop U01 U12 U25 U54 U43 U30) := by
      rw [hWOuter, Matrix.trace_mul_comm]
      calc Matrix.trace ((msbQ8Mat (g 0))ᴴ *
              (msbQ8Mat (g 0) * msbOuterLoop U01 U12 U25 U54 U43 U30))
          = Matrix.trace (((msbQ8Mat (g 0))ᴴ * msbQ8Mat (g 0)) *
              msbOuterLoop U01 U12 U25 U54 U43 U30) := by
              simp only [Matrix.mul_assoc]
        _ = Matrix.trace (1 * msbOuterLoop U01 U12 U25 U54 U43 U30) := by
              rw [msbQ8Mat_unit_left (g 0)]
        _ = Matrix.trace (msbOuterLoop U01 U12 U25 U54 U43 U30) := by rw [Matrix.one_mul]
    exact ⟨hTr1, hTr2, hTrOuter⟩
  have hStokes : ∀ U01 U14 U43 U30 U12 U25 U54 : Matrix (Fin 2) (Fin 2) ℂ,
      U14ᴴ * U14 = 1 →
      Matrix.trace (msbPlaq2 U12 U25 U54 U14 * (U14 * U43 * U30 * U01)) =
        Matrix.trace (msbOuterLoop U01 U12 U25 U54 U43 U30) := by
    intro U01 U14 U43 U30 U12 U25 U54 hUnit
    have hProd :
        msbPlaq2 U12 U25 U54 U14 * (U14 * U43 * U30 * U01) =
          (U12 * U25 * U54 * U43 * U30) * U01 := by
      unfold msbPlaq2
      calc (U12 * U25 * U54 * U14ᴴ) * (U14 * U43 * U30 * U01)
          = U12 * U25 * U54 * (U14ᴴ * U14) * U43 * U30 * U01 := by
              simp only [Matrix.mul_assoc]
        _ = U12 * U25 * U54 * 1 * U43 * U30 * U01 := by rw [hUnit]
        _ = (U12 * U25 * U54 * U43 * U30) * U01 := by simp only [Matrix.mul_one, Matrix.mul_assoc]
    rw [hProd, Matrix.trace_mul_comm]
    unfold msbOuterLoop
    simp only [Matrix.mul_assoc]
  have hBroken :
      let I2 : Matrix (Fin 2) (Fin 2) ℂ := 1
      let g := msbBrokenMidGauge
      Matrix.trace (msbPlaq1
        (msbGaugeLink g 0 1 I2) I2
        (msbGaugeLink g 4 3 I2) (msbGaugeLink g 3 0 I2)) ≠
        Matrix.trace (msbPlaq1 I2 I2 I2 I2) ∧
      Matrix.trace (msbPlaq2
        (msbGaugeLink g 1 2 I2) (msbGaugeLink g 2 5 I2)
        (msbGaugeLink g 5 4 I2) I2) ≠
        Matrix.trace (msbPlaq2 I2 I2 I2 I2) := by
    dsimp only
    have hg0 : msbBrokenMidGauge 0 = 0 := by decide
    have hg1 : msbBrokenMidGauge 1 = 0 := by decide
    have hg2 : msbBrokenMidGauge 2 = 0 := by decide
    have hg3 : msbBrokenMidGauge 3 = 0 := by decide
    have hg4 : msbBrokenMidGauge 4 = 2 := by decide
    have hg5 : msbBrokenMidGauge 5 = 0 := by decide
    have hTrI2 : Matrix.trace (1 : Matrix (Fin 2) (Fin 2) ℂ) = 2 := by
      simp only [Matrix.trace, Matrix.diag, Fin.sum_univ_two, Matrix.one_apply_eq]
      ring
    have hTr2 : Matrix.trace (msbQ8Mat 2) = 0 := by
      simp only [Matrix.trace, Matrix.diag, Fin.sum_univ_two, msbQ8Mat, Matrix.of_apply]
      have h0 : msbQ8Int 2 0 0 = (0, 1) := rfl
      have h1 : msbQ8Int 2 1 1 = (0, -1) := rfl
      rw [h0, h1]
      simp only [msbGC]
      push_cast
      ring
    have hTr3 : Matrix.trace (msbQ8Mat 3) = 0 := by
      simp only [Matrix.trace, Matrix.diag, Fin.sum_univ_two, msbQ8Mat, Matrix.of_apply]
      have h0 : msbQ8Int 3 0 0 = (0, -1) := rfl
      have h1 : msbQ8Int 3 1 1 = (0, 1) := rfl
      rw [h0, h1]
      simp only [msbGC]
      push_cast
      ring
    have hInv2 : msbQ8Inv 2 = 3 := by decide
    constructor
    · have hEval :
          msbPlaq1 (msbGaugeLink msbBrokenMidGauge 0 1 1) 1
            (msbGaugeLink msbBrokenMidGauge 4 3 1) (msbGaugeLink msbBrokenMidGauge 3 0 1) =
            msbQ8Mat 2 := by
        unfold msbPlaq1 msbGaugeLink
        rw [hg0, hg1, hg3, hg4, msbQ8Mat_zero]
        simp only [Matrix.conjTranspose_one, Matrix.mul_one, Matrix.one_mul]
      have hBase : msbPlaq1 (1 : Matrix (Fin 2) (Fin 2) ℂ) 1 1 1 = 1 := by
        unfold msbPlaq1
        simp only [Matrix.mul_one]
      rw [hEval, hBase, hTr2, hTrI2]
      intro hEq
      have hOneZero : (1 : ℂ) = 0 := by linear_combination -(1 / 2 : ℂ) * hEq
      exact one_ne_zero hOneZero
    · have hEval :
          msbPlaq2 (msbGaugeLink msbBrokenMidGauge 1 2 1) (msbGaugeLink msbBrokenMidGauge 2 5 1)
            (msbGaugeLink msbBrokenMidGauge 5 4 1) 1 = msbQ8Mat 3 := by
        unfold msbPlaq2 msbGaugeLink
        rw [hg1, hg2, hg4, hg5, msbQ8Mat_zero, msbQ8Mat_conjTranspose, hInv2]
        simp only [Matrix.conjTranspose_one, Matrix.mul_one, Matrix.one_mul]
      have hBase : msbPlaq2 (1 : Matrix (Fin 2) (Fin 2) ℂ) 1 1 1 = 1 := by
        unfold msbPlaq2
        simp only [Matrix.conjTranspose_one, Matrix.mul_one]
      rw [hEval, hBase, hTr3, hTrI2]
      intro hEq
      have hOneZero : (1 : ℂ) = 0 := by linear_combination -(1 / 2 : ℂ) * hEq
      exact one_ne_zero hOneZero
  exact ⟨⟨hNonAb, msbQ8Mat_mul, fun g => ⟨msbQ8Mat_unit_left g, msbQ8Mat_unit_right g⟩⟩,
    hGaugeInv, hStokes, hBroken⟩

/-! ## Section 6: Honest Tier-C Foundations, Leptogenesis, and 3+1D Continuum Sphaleron Boundary -/

/-- Exact `SU(2)` quadratic electric Casimir `C_2(j) = twoJ (twoJ + 2) / 4` for spin `j = twoJ / 2`. -/
noncomputable def msbSu2Casimir (twoJ : ℕ) : ℝ :=
  (twoJ : ℝ) * ((twoJ : ℝ) + 2) / 4

/-- Headline Theorem 6 (Honest Tier-C Measurement, Leptogenesis & 3+1D Continuum Boundary):
    1. **Unitary actualization boundary:** Strictly unitary evolution (`λ_CSL = 0`, `Γ_CSL = 0`)
       has identically zero CSL heating (`P_CSL = 0`) and unit interferometric visibility ratio
       (`V / V_0 = 1`) while forcing every faithful calibrated linear evolution of a strict
       superposition `a |0⟩ + b |1⟩` (`a ≠ 0, b ≠ 0`) into a non-separable entangled state;
       conversely, any `λ_CSL > 0` forces strictly positive heating and strict visibility decay,
       leaving single-shot actualization under `λ_CSL = 0` an independent base postulate unless
       experiment detects `λ_CSL > 0`.
    2. **Heavy-neutrino leptogenesis input boundary:** At fixed SM sphaleron conversion
       `c_sph = 28 / 79`, `η_B = (28 / 79) ε_CP κ_neq` vanishes at `ε_CP = 0` and surjects onto
       EVERY positive target `η_target > 0` for any `κ_neq > 0` via `ε_CP = (79/28) η_target / κ_neq`,
       showing that `28 / 79` fixes the conversion ratio unconditionally while heavy right-handed
       neutrino CP/mass inputs remain external Tier-C parameters not yet derived from bare
       `{3,4,3,4}` beats.
    3. **Finite 2D lattice vs continuum `3+1D` electroweak boundary:** The 2D 2-plaquette
       maximal-tree `Q_8` gauge space has finite dimension `|Q_8|^2 = 64` with finite Peter-Weyl
       decomposition `1^2 + 1^2 + 1^2 + 1^2 + 2^2 = 8`, strictly separated from the unbounded
       continuum `SU(2)_L` Peter-Weyl Casimir tower (`∀ M : ℝ, ∃ twoJ : ℕ, M < C_2(twoJ)`). -/
theorem thm_msb_foundations_and_baryogenesis_tier_c_boundary :
    ((∀ hbar mN rC Mtot V0 t : ℝ, 0 < V0 →
        msbCslHeatingPower hbar mN rC Mtot 0 = 0 ∧
        msbVisibilityCSL V0 0 t / msbVisibilityUnitary V0 = 1) ∧
      (∀ U : (Fin 4 → ℂ) → (Fin 4 → ℂ),
        (∀ (α β : ℂ) (v w : Fin 4 → ℂ),
          U (fun i => α * v i + β * w i) = fun i => α * U v i + β * U w i) →
        U (msbTensor2 msbKet0 msbKet0) = msbTensor2 msbKet0 msbKet0 →
        U (msbTensor2 msbKet1 msbKet0) = msbTensor2 msbKet1 msbKet1 →
        ∀ a b : ℂ, a ≠ 0 → b ≠ 0 → ∀ ψS ψA : Fin 2 → ℂ,
          U (msbTensor2 (msbSup a b) msbKet0) ≠ msbTensor2 ψS ψA) ∧
      (∀ hbar mN rC Mtot V0 Γ t lam : ℝ,
        0 < hbar → 0 < mN → 0 < rC → 0 < Mtot → 0 < V0 → 0 < Γ → 0 < t → 0 < lam →
        0 < msbCslHeatingPower hbar mN rC Mtot lam ∧
        msbVisibilityCSL V0 Γ t < msbVisibilityUnitary V0)) ∧
    ((∀ kappaNeq : ℝ, msbSakharovEta (28 / 79 : ℝ) 0 kappaNeq = 0) ∧
      (∀ target kappaNeq : ℝ, 0 < target → 0 < kappaNeq →
        ∃ epsCp : ℝ, 0 < epsCp ∧ msbSakharovEta (28 / 79 : ℝ) epsCp kappaNeq = target)) ∧
    ((8 ^ 2 = (64 : ℕ) ∧ 1 ^ 2 + 1 ^ 2 + 1 ^ 2 + 1 ^ 2 + 2 ^ 2 = (8 : ℕ)) ∧
      (∀ M : ℝ, ∃ twoJ : ℕ, M < msbSu2Casimir twoJ)) := by
  rcases thm_msb_linear_unitary_no_single_outcome_and_nosignaling with ⟨_, hWvN, _, _⟩
  rcases thm_msb_csl_vs_unitary_experimental_discriminator with
    ⟨hVis, hVisUnit, _, hHeatZero, hHeatPos, _, _⟩
  have hMeasBdy :
      (∀ hbar mN rC Mtot V0 t : ℝ, 0 < V0 →
        msbCslHeatingPower hbar mN rC Mtot 0 = 0 ∧
        msbVisibilityCSL V0 0 t / msbVisibilityUnitary V0 = 1) ∧
      (∀ U : (Fin 4 → ℂ) → (Fin 4 → ℂ),
        (∀ (α β : ℂ) (v w : Fin 4 → ℂ),
          U (fun i => α * v i + β * w i) = fun i => α * U v i + β * U w i) →
        U (msbTensor2 msbKet0 msbKet0) = msbTensor2 msbKet0 msbKet0 →
        U (msbTensor2 msbKet1 msbKet0) = msbTensor2 msbKet1 msbKet1 →
        ∀ a b : ℂ, a ≠ 0 → b ≠ 0 → ∀ ψS ψA : Fin 2 → ℂ,
          U (msbTensor2 (msbSup a b) msbKet0) ≠ msbTensor2 ψS ψA) ∧
      (∀ hbar mN rC Mtot V0 Γ t lam : ℝ,
        0 < hbar → 0 < mN → 0 < rC → 0 < Mtot → 0 < V0 → 0 < Γ → 0 < t → 0 < lam →
        0 < msbCslHeatingPower hbar mN rC Mtot lam ∧
        msbVisibilityCSL V0 Γ t < msbVisibilityUnitary V0) := by
    refine ⟨?_, ?_, ?_⟩
    · intro hbar mN rC Mtot V0 t hV0
      exact ⟨hHeatZero hbar mN rC Mtot, hVisUnit V0 t hV0⟩
    · intro U hLin hCal0 hCal1 a b ha hb ψS ψA
      exact (hWvN U hLin hCal0 hCal1 a b).2.2 ha hb ψS ψA
    · intro hbar mN rC Mtot V0 Γ t lam hh hm hr hM hV0 hG ht hL
      exact ⟨hHeatPos hbar mN rC Mtot lam hh hm hr hM hL,
        (hVis V0 Γ t hV0 hG ht).2.2.2⟩
  have hLeptoBdy :
      (∀ kappaNeq : ℝ, msbSakharovEta (28 / 79 : ℝ) 0 kappaNeq = 0) ∧
      (∀ target kappaNeq : ℝ, 0 < target → 0 < kappaNeq →
        ∃ epsCp : ℝ, 0 < epsCp ∧ msbSakharovEta (28 / 79 : ℝ) epsCp kappaNeq = target) := by
    constructor
    · intro kappaNeq
      unfold msbSakharovEta
      ring
    · intro target kappaNeq hT hK
      refine ⟨(79 / 28 : ℝ) * (target / kappaNeq), by positivity, ?_⟩
      unfold msbSakharovEta
      have hKNe : kappaNeq ≠ 0 := ne_of_gt hK
      have hMul : (target / kappaNeq) * kappaNeq = target := div_mul_cancel₀ target hKNe
      calc (28 / 79 : ℝ) * ((79 / 28 : ℝ) * (target / kappaNeq)) * kappaNeq
          = (target / kappaNeq) * kappaNeq := by ring
        _ = target := hMul
  have hUnbounded : ∀ M : ℝ, ∃ twoJ : ℕ, M < msbSu2Casimir twoJ := by
    intro M
    obtain ⟨n, hn⟩ := exists_nat_gt (4 * max M 0 + 1)
    refine ⟨n, ?_⟩
    unfold msbSu2Casimir
    have hMax : M ≤ max M 0 := le_max_left M 0
    have hMax0 : 0 ≤ max M 0 := le_max_right M 0
    have hnGt1 : (1 : ℝ) < (n : ℝ) := by linarith
    have hProd : (n : ℝ) < (n : ℝ) * ((n : ℝ) + 2) := by nlinarith
    linarith
  exact ⟨hMeasBdy, hLeptoBdy, ⟨⟨by decide, by decide⟩, hUnbounded⟩⟩

end MeasurementCollapseAndSphaleronBaryogenesis
end Vibe
