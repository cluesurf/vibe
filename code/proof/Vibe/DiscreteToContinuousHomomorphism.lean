module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Calculus.Deriv.Add
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Calculus.Deriv.Comp
public import Mathlib.Analysis.Calculus.Deriv.Mul
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Vibe.Base.D4Roots
public import Vibe.Base.RealAnalysis

import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Exact Continuous Representations and Discrete-to-Continuous Homomorphisms on `D_4`

Scope: Exact D_4 Kempf-Shannon 2x bandlimited sampling, continuous PDE representations, D4Q24 isotropic Navier-Stokes stress tensors, palindromic BCH cochain towers, and Nyquist bandwidth-doubling no-gos.
Does not prove: Global smooth existence for continuum 3D/4D Navier-Stokes equations or exact non-bandlimited continuum dynamics on a fixed lattice.

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module proving five unconditional headline
theorems characterizing the exact algebraic and analytic homomorphisms between the discrete 4D
`D_4` / `{3, 4, 3, 4}` lattice dynamics and continuous field equations:

1. **`thm_dch_d4_kempf_shannon_2x_sampling`**:
   Exact `D_4` generator matrix (`det = 2`, covolume `2`), dual lattice `D_4^*` (`det = 1/2`,
   minimal dual squared norm `1`, Voronoi Brillouin zone inscribed ball radius `1/2`), exact `2x`
   packing density ratio (`π^2 / 16` vs `ℤ^4`'s `π^2 / 32`) and `2x` lower sampling density for
   4D ball-bandlimited modes (`8 K^4` vs `16 K^4`), exact finite-bandlimited / trigonometric-polynomial
   Parseval isomorphism on the `D_4` dual Voronoi Brillouin zone (`R ∘ S = id` at every continuous
   `x ∈ ℝ^4` and `‖R s‖_2 = √(det B_{D_4}) ‖s‖_2 = √2 ‖s‖_2`, with a concrete non-vacuous `D_4`
   Nyquist witness and noting that the full `L^2(ℝ^4)` Paley-Wiener closure is the standard
   density extension of this finite-mode Parseval isometry), and `W(F_4)` `O(k^2)` rotational
   aliasing suppression through `O(k^4)` vs `ℤ^4` failure.
2. **`thm_dch_exact_continuous_pde_representations`**:
   (a) Exact Bloch-mode continuous-time Hamiltonian equivalence: on every finite superposition of
   Bloch modes `(k_j, ω_j)`, `t ↦ ∑_j c_j e^{i (k_j · x - t ω_j)}` satisfies the exact ODE
   `i ∂_t ψ = ∑_j ω_j c_j e^{i (k_j · x - t ω_j)}` at every `t ∈ ℝ` and reproduces the discrete
   unitary step `U^n` identically at every integer `t = n ∈ ℤ` (without claiming an unformalized
   continuous spatial `-i∇` Sobolev PDE operator in Lean).
   (b) Exact 1D bare-`U` functional wave dispersion `2 cos(E - π/3) = cos(p)` derived directly from
   the `2 × 2` unitary walk trace and determinant, together with its exact `O(p^4)` band-edge
   continuum expansion (`O(p^6)` residual).
   (c) Exact `W(F_4)`-reduced `3 × 3` unitary Bloch walk `U_3(M, φ_9, s)` grounded in the
   `Vibe.Base.D4.root24` shift moments (`|k|^2 / 4`, `|k|^4 / 8`), exact determinant equivalence
   `det(e^{i E} I_3 - U_3(M, φ_9, s)) = 0 ↔ dchSecular3 E M φ_9 (cos(s / √2)) = 0`, exact
   derivative-based perturbation derivation (`↔`) of `c_2 = (1/8) cot M` and `c_4(M, φ_9)` directly
   from `dchSecular3`, closed-form kurtosis `ρ_local(M, φ_9)`, and exact finite-`M` magic phase
   `φ_9*(M)` achieving `ρ_local(M, φ_9*) = 1` (`E(a k)^2 / a^2 = m^2 + c(a m)^2 |k|^2 + O(a^4 |k|^6)`).
3. **`thm_dch_d4q24_isotropic_navier_stokes`**:
   Exact rational 0th through 4th-order `D4Q24` root-moment tensors on `Vibe.Base.D4.root24`
   (vs `ℤ^4` `D4Q8` 4th-order failure), exact 4D equilibrium stress tensors highlighting that
   rest-free `D4Q24` (`c_s^2 = 1/2`) carries the exact `O(Ma^2)` isotropic pressure distortion
   `(1 - (1/2) ∑_α u_α^2)` whereas `D4Q25` (rest weight `1/3`, `c_s^2 = 1/3`) achieves exact
   distortion-free 4D Euler closure, and exact `root24` 4th-moment Chapman-Enskog tensor
   contraction identity yielding the traceless `SO(4)`-isotropic 4D viscous stress algebraic form
   `σ_{μν} = ν (G_{μν} + G_{νμ} - (1/2) δ_{μν} G_{αα})` with zero bulk viscosity (full space-time
   kinetic BGK Boltzmann evolution is verified numerically in `test/verify/`).
4. **`thm_dch_palindromic_bch_and_cochain_tower`**:
   Universal group palindromic time-reversal identity `U(-t) = U(t)⁻¹` for
   `U(t) = A(t/2) B(t) A(t/2)`, genuine noncommutative matrix-algebra palindromic BCH theorem over
   `Matrix (Fin n) (Fin n) ℝ` proving exact `O(t^2)` cancellation of `(t^2 / 2) [A, B]`, exact
   `O(t^3)` Yoshida/Strang commutator `-(t^3 / 24) ([A, [A, B]] + 2 [B, [A, B]])`, noncommutative
   matrix-valued odd-order generator vanishing (`H_{2m+1} = 0` for all odd indices), contrast with
   asymmetric Lie-Trotter retaining `(t^2 / 2) [A, B]` plus an explicit `2 × 2` noncommuting
   witness `[A_w, B_w] ≠ 0`, exact 4D `D_4` discrete de Rham cochain identity `d_1 d_0 = 0` across
   all 32 oriented triangles, exact 16-coset partition of unity of `q_0^{sym}`, and exact
   multiscale cochain intertwining `Q^{(k)} d_0 = (1 / 2^k) d_0^{(2^k)} Q_0^{(k)}` across all
   scales `2^k D_4`.
5. **`thm_dch_nyquist_bandwidth_doubling_nogo`**:
   Formal Nyquist bandwidth-doubling obstruction proving that two strictly bandlimited waves
   (`k_1 = k_2 = (3/4) K < K`) multiply to `k_1 + k_2 = (3/2) K > K`, which folds identically onto
   `-(1/2) K` at every Nyquist sample site `n π / K` while differing by a minus sign at the midpoint
   `π / (2 K)`, blocking any exact finite-`a` continuum isomorphism for local polynomial
   nonlinearities.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace DiscreteToContinuousHomomorphism

open Matrix
open Vibe.Base.D4
open Vibe.Base.RealAnalysis

/-! ## Section 1: `D_4` Lattice, Dual Lattice `D_4^*`, `2×` Sampling Density & Parseval Unitarity -/

/-- Exact integer row basis matrix `B_{D4}` of the 4D `D_4` lattice (`det = 2`). -/
def dchD4Basis : Matrix (Fin 4) (Fin 4) ℤ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 1  | 0, 1 => -1
    | 1, 0 => 1  | 1, 1 => 1
    | 2, 1 => 1  | 2, 2 => -1
    | 3, 2 => 1  | 3, 3 => -1
    | _, _ => 0

/-- Exact rational row basis matrix `B_{D4}^*` of the dual lattice `D_4^*` (`B_{D4} (B_{D4}^*)ᵀ = I_4`,
    `det = 1/2`). -/
def dchD4DualBasis : Matrix (Fin 4) (Fin 4) ℚ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 1 / 2  | 0, 1 => -1 / 2 | 0, 2 => -1 / 2 | 0, 3 => -1 / 2
    | 1, 0 => 1 / 2  | 1, 1 => 1 / 2  | 1, 2 => 1 / 2  | 1, 3 => 1 / 2
    | 2, 2 => -1     | 2, 3 => -1
    | 3, 3 => -1
    | _, _ => 0

/-- Membership predicate for the `D_4` lattice: integer vectors with even coordinate sum. -/
def IsD4Lattice (x : Fin 4 → ℤ) : Prop :=
  2 ∣ (∑ μ : Fin 4, x μ)

/-- Membership predicate for the dual lattice `D_4^* = ℤ^4 ∪ (ℤ^4 + (1/2, 1/2, 1/2, 1/2))`. -/
def IsD4Dual (y : Fin 4 → ℚ) : Prop :=
  (∀ μ : Fin 4, ∃ n : ℤ, y μ = (n : ℚ)) ∨
  (∀ μ : Fin 4, ∃ n : ℤ, y μ = (n : ℚ) + 1 / 2)

/-- Volume of the Euclidean 4-ball of radius `r`: `(π^2 / 2) r^4`. -/
noncomputable def dchVol4Ball (r : ℝ) : ℝ :=
  (Real.pi ^ 2 / 2) * r ^ 4

/-- Lattice sphere-packing density `vol(B_4(r)) / covol`. -/
noncomputable def dchPackingDensity (r covol : ℝ) : ℝ :=
  dchVol4Ball r / covol

/-- Bandlimited 4D sample density required to enclose `B_4(0, K)` inside a Voronoi Brillouin zone
    of inscribed radius `rBZ`: `(K / rBZ)^4 / covol`. -/
noncomputable def dchSampleDensity (K rBZ covol : ℝ) : ℝ :=
  (K / rBZ) ^ 4 / covol

private theorem dch_det4_formula {R : Type*} [CommRing R] (A : Matrix (Fin 4) (Fin 4) R) :
    A.det =
      A 0 0 * (A 1 1 * (A 2 2 * A 3 3 - A 2 3 * A 3 2) -
               A 1 2 * (A 2 1 * A 3 3 - A 2 3 * A 3 1) +
               A 1 3 * (A 2 1 * A 3 2 - A 2 2 * A 3 1)) -
      A 0 1 * (A 1 0 * (A 2 2 * A 3 3 - A 2 3 * A 3 2) -
               A 1 2 * (A 2 0 * A 3 3 - A 2 3 * A 3 0) +
               A 1 3 * (A 2 0 * A 3 2 - A 2 2 * A 3 0)) +
      A 0 2 * (A 1 0 * (A 2 1 * A 3 3 - A 2 3 * A 3 1) -
               A 1 1 * (A 2 0 * A 3 3 - A 2 3 * A 3 0) +
               A 1 3 * (A 2 0 * A 3 1 - A 2 1 * A 3 0)) -
      A 0 3 * (A 1 0 * (A 2 1 * A 3 2 - A 2 2 * A 3 1) -
               A 1 1 * (A 2 0 * A 3 2 - A 2 2 * A 3 0) +
               A 1 2 * (A 2 0 * A 3 1 - A 2 1 * A 3 0)) := by
  rw [Matrix.det_succ_row_zero, Fin.sum_univ_four]
  simp only [Matrix.det_fin_three, Matrix.submatrix_apply, Fin.isValue]
  have s00 : Fin.succAbove (0 : Fin 4) 0 = 1 := by decide
  have s01 : Fin.succAbove (0 : Fin 4) 1 = 2 := by decide
  have s02 : Fin.succAbove (0 : Fin 4) 2 = 3 := by decide
  have s10 : Fin.succAbove (1 : Fin 4) 0 = 0 := by decide
  have s11 : Fin.succAbove (1 : Fin 4) 1 = 2 := by decide
  have s12 : Fin.succAbove (1 : Fin 4) 2 = 3 := by decide
  have s20 : Fin.succAbove (2 : Fin 4) 0 = 0 := by decide
  have s21 : Fin.succAbove (2 : Fin 4) 1 = 1 := by decide
  have s22 : Fin.succAbove (2 : Fin 4) 2 = 3 := by decide
  have s30 : Fin.succAbove (3 : Fin 4) 0 = 0 := by decide
  have s31 : Fin.succAbove (3 : Fin 4) 1 = 1 := by decide
  have s32 : Fin.succAbove (3 : Fin 4) 2 = 2 := by decide
  simp only [s00, s01, s02, s10, s11, s12, s20, s21, s22, s30, s31, s32,
    show (Fin.succ (0 : Fin 3) : Fin 4) = 1 from rfl,
    show (Fin.succ (1 : Fin 3) : Fin 4) = 2 from rfl,
    show (Fin.succ (2 : Fin 3) : Fin 4) = 3 from rfl,
    show (0 : Fin 4).val = 0 from rfl, show (1 : Fin 4).val = 1 from rfl,
    show (2 : Fin 4).val = 2 from rfl, show (3 : Fin 4).val = 3 from rfl]
  ring

private theorem dchD4Basis_det : dchD4Basis.det = 2 := by
  rw [dch_det4_formula]
  decide

private theorem dchD4DualBasis_det : dchD4DualBasis.det = 1 / 2 := by
  rw [dch_det4_formula]
  norm_num [dchD4DualBasis]

private theorem dchD4Basis_dual_orth :
    dchD4Basis.map (Int.cast : ℤ → ℚ) * dchD4DualBasisᵀ = 1 := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [Matrix.mul_apply, Fin.sum_univ_four, dchD4Basis, dchD4DualBasis] <;> norm_num

private theorem dchD4Basis_generates_d4 (x : Fin 4 → ℤ) :
    IsD4Lattice x ↔ ∃ c : Fin 4 → ℤ, dchD4Basisᵀ.mulVec c = x := by
  constructor
  · rintro ⟨m, hm⟩
    rw [Fin.sum_univ_four] at hm
    let c : Fin 4 → ℤ := fun i =>
      match i.val with
      | 0 => x 0 - m
      | 1 => m
      | 2 => -(x 2 + x 3)
      | _ => -x 3
    refine ⟨c, ?_⟩
    funext μ
    fin_cases μ
    all_goals
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_four, dchD4Basis, c]
      try linarith
  · rintro ⟨c, hc⟩
    unfold IsD4Lattice
    rw [← hc, Fin.sum_univ_four]
    simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_four, Matrix.transpose_apply, dchD4Basis,
      Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two,
      show (3 : Fin 4).val = 3 from rfl]
    exact ⟨c 1, by ring⟩

private theorem dch_int_sq_le_one (a : ℤ) (h : a ^ 2 ≤ 1) : a = -1 ∨ a = 0 ∨ a = 1 := by
  have hLo : -1 ≤ a := by nlinarith
  have hHi : a ≤ 1 := by nlinarith
  omega

private theorem dchD4_min_norm_sq (x : Fin 4 → ℤ) (hx : IsD4Lattice x) (hne : x ≠ 0) :
    (2 : ℤ) ≤ ∑ μ : Fin 4, x μ ^ 2 := by
  obtain ⟨m, hm⟩ := hx
  rw [Fin.sum_univ_four] at hm ⊢
  by_contra hlt
  push Not at hlt
  have h0 : x 0 ^ 2 ≤ 1 := by nlinarith [sq_nonneg (x 1), sq_nonneg (x 2), sq_nonneg (x 3)]
  have h1 : x 1 ^ 2 ≤ 1 := by nlinarith [sq_nonneg (x 0), sq_nonneg (x 2), sq_nonneg (x 3)]
  have h2 : x 2 ^ 2 ≤ 1 := by nlinarith [sq_nonneg (x 0), sq_nonneg (x 1), sq_nonneg (x 3)]
  have h3 : x 3 ^ 2 ≤ 1 := by nlinarith [sq_nonneg (x 0), sq_nonneg (x 1), sq_nonneg (x 2)]
  have hb0 := dch_int_sq_le_one (x 0) h0
  have hb1 := dch_int_sq_le_one (x 1) h1
  have hb2 := dch_int_sq_le_one (x 2) h2
  have hb3 := dch_int_sq_le_one (x 3) h3
  rcases hb0 with h0' | h0' | h0' <;>
  rcases hb1 with h1' | h1' | h1' <;>
  rcases hb2 with h2' | h2' | h2' <;>
  rcases hb3 with h3' | h3' | h3'
  all_goals
    simp only [h0', h1', h2', h3'] at hm hlt
    try omega
  apply hne
  funext μ
  fin_cases μ <;> simp [h0', h1', h2', h3']

private theorem dchD4Dual_of_basis (c : Fin 4 → ℤ) :
    IsD4Dual (dchD4DualBasisᵀ.mulVec (fun i => (c i : ℚ))) := by
  by_cases hEven : 2 ∣ (c 0 + c 1)
  · left
    obtain ⟨k, hk⟩ := hEven
    have hSub : c 1 - c 0 = 2 * (k - c 0) := by omega
    intro μ
    fin_cases μ
    · refine ⟨k, ?_⟩
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_four, dchD4DualBasis]
      have hk' : (c 0 : ℚ) + (c 1 : ℚ) = 2 * (k : ℚ) := by exact_mod_cast hk
      linarith
    · refine ⟨k - c 0, ?_⟩
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_four, dchD4DualBasis]
      have hs' : (c 1 : ℚ) - (c 0 : ℚ) = 2 * ((k : ℚ) - (c 0 : ℚ)) := by exact_mod_cast hSub
      linarith
    · refine ⟨k - c 0 - c 2, ?_⟩
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_four, dchD4DualBasis]
      have hs' : (c 1 : ℚ) - (c 0 : ℚ) = 2 * ((k : ℚ) - (c 0 : ℚ)) := by exact_mod_cast hSub
      linarith
    · refine ⟨k - c 0 - c 2 - c 3, ?_⟩
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_four, dchD4DualBasis]
      have hs' : (c 1 : ℚ) - (c 0 : ℚ) = 2 * ((k : ℚ) - (c 0 : ℚ)) := by exact_mod_cast hSub
      linarith
  · right
    have hOdd : ∃ k : ℤ, c 0 + c 1 = 2 * k + 1 := ⟨(c 0 + c 1 - 1) / 2, by omega⟩
    obtain ⟨k, hk⟩ := hOdd
    have hSub : c 1 - c 0 = 2 * (k - c 0) + 1 := by omega
    intro μ
    fin_cases μ
    · refine ⟨k, ?_⟩
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_four, dchD4DualBasis]
      have hk' : (c 0 : ℚ) + (c 1 : ℚ) = 2 * (k : ℚ) + 1 := by exact_mod_cast hk
      linarith
    · refine ⟨k - c 0, ?_⟩
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_four, dchD4DualBasis]
      have hs' : (c 1 : ℚ) - (c 0 : ℚ) = 2 * ((k : ℚ) - (c 0 : ℚ)) + 1 := by exact_mod_cast hSub
      linarith
    · refine ⟨k - c 0 - c 2, ?_⟩
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_four, dchD4DualBasis]
      have hs' : (c 1 : ℚ) - (c 0 : ℚ) = 2 * ((k : ℚ) - (c 0 : ℚ)) + 1 := by exact_mod_cast hSub
      linarith
    · refine ⟨k - c 0 - c 2 - c 3, ?_⟩
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_four, dchD4DualBasis]
      have hs' : (c 1 : ℚ) - (c 0 : ℚ) = 2 * ((k : ℚ) - (c 0 : ℚ)) + 1 := by exact_mod_cast hSub
      linarith

private theorem int_half_sq_ge_quarter (n : ℤ) : (1 / 4 : ℚ) ≤ ((n : ℚ) + 1 / 2) ^ 2 := by
  have hInt : (1 : ℤ) ≤ (2 * n + 1) ^ 2 := by
    have hne : 2 * n + 1 ≠ 0 := by omega
    have hpos : 0 < (2 * n + 1) ^ 2 := sq_pos_of_ne_zero hne
    omega
  have hq : (1 : ℚ) ≤ (2 * (n : ℚ) + 1) ^ 2 := by exact_mod_cast hInt
  nlinarith

private theorem dchD4Dual_min_norm_sq (y : Fin 4 → ℚ) (hy : IsD4Dual y) (hne : y ≠ 0) :
    (1 : ℚ) ≤ ∑ μ : Fin 4, y μ ^ 2 := by
  rcases hy with hInt | hHalf
  · have hEx : ∃ μ : Fin 4, y μ ≠ 0 := by
      by_contra hAll
      push Not at hAll
      exact hne (funext hAll)
    obtain ⟨μ0, hμ0⟩ := hEx
    obtain ⟨n, hn⟩ := hInt μ0
    have hnNe : n ≠ 0 := by
      intro h0
      rw [h0, Int.cast_zero] at hn
      exact hμ0 hn
    have hnSq : (1 : ℚ) ≤ y μ0 ^ 2 := by
      rw [hn]
      have h1 : (1 : ℤ) ≤ n ^ 2 := by
        have hpos : 0 < n ^ 2 := sq_pos_of_ne_zero hnNe
        omega
      exact_mod_cast h1
    have hSumGe : y μ0 ^ 2 ≤ ∑ μ : Fin 4, y μ ^ 2 :=
      Finset.single_le_sum (fun μ _ => sq_nonneg (y μ)) (Finset.mem_univ μ0)
    linarith
  · rw [Fin.sum_univ_four]
    obtain ⟨n0, h0⟩ := hHalf 0
    obtain ⟨n1, h1⟩ := hHalf 1
    obtain ⟨n2, h2⟩ := hHalf 2
    obtain ⟨n3, h3⟩ := hHalf 3
    rw [h0, h1, h2, h3]
    have q0 := int_half_sq_ge_quarter n0
    have q1 := int_half_sq_ge_quarter n1
    have q2 := int_half_sq_ge_quarter n2
    have q3 := int_half_sq_ge_quarter n3
    linarith

/-- Finite-bandlimited 4D trigonometric polynomial
    `f(x) = ∑_m c_m exp(i k_m · x)` evaluated at any continuous point `x : Fin 4 → ℝ`. -/
noncomputable def dchTrigPoly {M : ℕ} (k : Fin M → Fin 4 → ℝ) (c : Fin M → ℂ)
    (x : Fin 4 → ℝ) : ℂ :=
  ∑ m : Fin M, c m * phaseC (∑ μ : Fin 4, k m μ * x μ)

/-- Normalized discrete Fourier evaluation matrix `F_{j,m} = (1 / √M) exp(i k_m · x_j)` linking
    a finite `D_4` sample grid `x` to dual Voronoi Brillouin-zone modes `k`. -/
noncomputable def dchFourierMatrix {M : ℕ} (k x : Fin M → Fin 4 → ℝ) : Matrix (Fin M) (Fin M) ℂ :=
  Matrix.of fun j m => ((1 / Real.sqrt (M : ℝ) : ℝ) : ℂ) * phaseC (∑ μ : Fin 4, k m μ * x j μ)

/-- Concrete Nyquist sampling map on a periodic `M`-site `D_4` torus (covolume `det(B_{D_4}) = 2`)
    with unitary Fourier matrix `F`: `S(c)_j = (1 / √(det B_{D_4})) (F c)_j`. -/
noncomputable def dchNyquistSample {M : ℕ} (F : Matrix (Fin M) (Fin M) ℂ)
    (c : Fin M → ℂ) : Fin M → ℂ :=
  fun j => ((1 / Real.sqrt (dchD4Basis.det : ℝ) : ℝ) : ℂ) * F.mulVec c j

/-- Concrete Nyquist reconstruction map on a periodic `M`-site `D_4` torus (covolume `det(B_{D_4}) = 2`):
    `R(s)_m = √(det B_{D_4}) (Fᴴ s)_m`. -/
noncomputable def dchNyquistReconstruct {M : ℕ} (F : Matrix (Fin M) (Fin M) ℂ)
    (s : Fin M → ℂ) : Fin M → ℂ :=
  fun m => ((Real.sqrt (dchD4Basis.det : ℝ) : ℝ) : ℂ) * F.conjTranspose.mulVec s m

private theorem dch_fourier_sample_eq_trigPoly {M : ℕ} (k x : Fin M → Fin 4 → ℝ)
    (c : Fin M → ℂ) (j : Fin M) :
    dchNyquistSample (dchFourierMatrix k x) c j =
      ((1 / Real.sqrt (dchD4Basis.det : ℝ) : ℝ) : ℂ) *
      (((1 / Real.sqrt (M : ℝ) : ℝ) : ℂ) * dchTrigPoly k c (x j)) := by
  unfold dchNyquistSample dchFourierMatrix dchTrigPoly
  congr 1
  simp only [Matrix.mulVec, dotProduct, Matrix.of_apply, Finset.mul_sum]
  refine Finset.sum_congr rfl fun m _ => by ring

/-- Concrete non-vacuous `M = 2` `D_4` dual-torus Nyquist grid sites `x_0 = 0`, `x_1 = (1,1,0,0) ∈ D_4`. -/
def dchWitnessSites2 (j : Fin 2) (μ : Fin 4) : ℤ :=
  if j.val = 1 ∧ (μ.val = 0 ∨ μ.val = 1) then 1 else 0

/-- Concrete `M = 2` dual Voronoi Brillouin-zone wavevectors `k_0 = 0`, `k_1 = (π,0,0,0)`. -/
noncomputable def dchWitnessModes2 (m : Fin 2) (μ : Fin 4) : ℝ :=
  if m.val = 1 ∧ μ.val = 0 then Real.pi else 0

private theorem dch_witness_fourier2_unitary :
    let F := dchFourierMatrix dchWitnessModes2 (fun j μ => (dchWitnessSites2 j μ : ℝ))
    (∀ j : Fin 2, IsD4Lattice (dchWitnessSites2 j)) ∧
    F.conjTranspose * F = 1 ∧ F * F.conjTranspose = 1 := by
  dsimp only
  have hD4 : ∀ j : Fin 2, IsD4Lattice (dchWitnessSites2 j) := by
    intro j
    fin_cases j
    · exact ⟨0, by decide⟩
    · exact ⟨1, by decide⟩
  have hPi : phaseC Real.pi = -1 := by
    rw [phaseC_eq, Real.cos_pi, Real.sin_pi]
    simp
  have hInvSq : ((Real.sqrt 2 : ℝ) : ℂ)⁻¹ * ((Real.sqrt 2 : ℝ) : ℂ)⁻¹ +
      ((Real.sqrt 2 : ℝ) : ℂ)⁻¹ * ((Real.sqrt 2 : ℝ) : ℂ)⁻¹ = 1 := by
    have h1 : ((Real.sqrt 2 : ℝ) : ℂ)⁻¹ ^ 2 * 2 = 1 := by
      rw [inv_pow, ← Complex.ofReal_pow, Real.sq_sqrt (by norm_num)]
      norm_num
    linear_combination h1
  have hF00 : dchFourierMatrix dchWitnessModes2 (fun j μ => (dchWitnessSites2 j μ : ℝ)) 0 0 =
      ((1 / Real.sqrt 2 : ℝ) : ℂ) := by
    simp [dchFourierMatrix, dchWitnessModes2, dchWitnessSites2, Fin.sum_univ_four, phaseC_zero]
  have hF01 : dchFourierMatrix dchWitnessModes2 (fun j μ => (dchWitnessSites2 j μ : ℝ)) 0 1 =
      ((1 / Real.sqrt 2 : ℝ) : ℂ) := by
    simp [dchFourierMatrix, dchWitnessModes2, dchWitnessSites2, Fin.sum_univ_four, phaseC_zero]
  have hF10 : dchFourierMatrix dchWitnessModes2 (fun j μ => (dchWitnessSites2 j μ : ℝ)) 1 0 =
      ((1 / Real.sqrt 2 : ℝ) : ℂ) := by
    simp [dchFourierMatrix, dchWitnessModes2, dchWitnessSites2, Fin.sum_univ_four, phaseC_zero]
  have hF11 : dchFourierMatrix dchWitnessModes2 (fun j μ => (dchWitnessSites2 j μ : ℝ)) 1 1 =
      -((1 / Real.sqrt 2 : ℝ) : ℂ) := by
    simp [dchFourierMatrix, dchWitnessModes2, dchWitnessSites2, Fin.sum_univ_four, hPi]
  refine ⟨hD4, ?_, ?_⟩
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, Fin.sum_univ_two, Matrix.conjTranspose_apply,
        hF00, hF01, hF10, hF11]
    · exact hInvSq
    · exact hInvSq
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, Fin.sum_univ_two, Matrix.conjTranspose_apply,
        hF00, hF01, hF10, hF11]
    · exact hInvSq
    · exact hInvSq

private theorem dch_nyquist_left_inverse {M : ℕ} (F : Matrix (Fin M) (Fin M) ℂ)
    (hU : F.conjTranspose * F = 1) (c : Fin M → ℂ) :
    dchNyquistReconstruct F (dchNyquistSample F c) = c := by
  funext m
  unfold dchNyquistReconstruct dchNyquistSample
  rw [dchD4Basis_det]
  have hMul : F.conjTranspose.mulVec (fun j => ((1 / Real.sqrt ((2 : ℤ) : ℝ) : ℝ) : ℂ) * F.mulVec c j) m =
      ((1 / Real.sqrt ((2 : ℤ) : ℝ) : ℝ) : ℂ) * (F.conjTranspose * F).mulVec c m := by
    have hSmul : (fun j => ((1 / Real.sqrt ((2 : ℤ) : ℝ) : ℝ) : ℂ) * F.mulVec c j) =
        ((1 / Real.sqrt ((2 : ℤ) : ℝ) : ℝ) : ℂ) • F.mulVec c := rfl
    rw [hSmul, Matrix.mulVec_smul, Matrix.mulVec_mulVec]
    rfl
  rw [hMul, hU, Matrix.one_mulVec]
  norm_cast
  have hs2 : Real.sqrt 2 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num))
  have hProd : ((Real.sqrt 2 : ℝ) : ℂ) * ((1 / Real.sqrt 2 : ℝ) : ℂ) = 1 := by
    rw [← Complex.ofReal_mul]
    have hr : Real.sqrt 2 * (1 / Real.sqrt 2) = 1 := by field_simp [hs2]
    rw [hr, Complex.ofReal_one]
  calc ((Real.sqrt 2 : ℝ) : ℂ) * (((1 / Real.sqrt 2 : ℝ) : ℂ) * c m)
      = (((Real.sqrt 2 : ℝ) : ℂ) * ((1 / Real.sqrt 2 : ℝ) : ℂ)) * c m := by ring
    _ = 1 * c m := by rw [hProd]
    _ = c m := one_mul _

private theorem dch_parseval_sq {M : ℕ} (F : Matrix (Fin M) (Fin M) ℂ)
    (hU : F * F.conjTranspose = 1) (s : Fin M → ℂ) :
    (∑ m : Fin M, (dchNyquistReconstruct F s m * starRingEnd ℂ (dchNyquistReconstruct F s m)).re) =
      (dchD4Basis.det : ℝ) * (∑ j : Fin M, (s j * starRingEnd ℂ (s j)).re) := by
  have hComplex :
      (∑ m : Fin M, dchNyquistReconstruct F s m * starRingEnd ℂ (dchNyquistReconstruct F s m)) =
        (2 : ℂ) * (∑ j : Fin M, s j * starRingEnd ℂ (s j)) := by
    have hUnit :
        (∑ m : Fin M, F.conjTranspose.mulVec s m * starRingEnd ℂ (F.conjTranspose.mulVec s m)) =
          ∑ j : Fin M, s j * starRingEnd ℂ (s j) := by
      have hStep :
          (∑ m : Fin M, F.conjTranspose.mulVec s m * starRingEnd ℂ (F.conjTranspose.mulVec s m)) =
            ∑ i : Fin M, ∑ j : Fin M, (F * F.conjTranspose) i j * (s j * starRingEnd ℂ (s i)) := by
        have hLHS :
            (∑ m : Fin M, F.conjTranspose.mulVec s m * starRingEnd ℂ (F.conjTranspose.mulVec s m)) =
            ∑ i : Fin M, ∑ j : Fin M,
              (∑ m : Fin M, F i m * starRingEnd ℂ (F j m)) * (s j * starRingEnd ℂ (s i)) := by
          have hExp : ∀ m : Fin M,
              F.conjTranspose.mulVec s m * starRingEnd ℂ (F.conjTranspose.mulVec s m) =
              ∑ i : Fin M, ∑ j : Fin M,
                (F i m * starRingEnd ℂ (F j m)) * (s j * starRingEnd ℂ (s i)) := by
            intro m
            simp only [Matrix.mulVec, dotProduct, map_sum, map_mul, Matrix.conjTranspose_apply,
              Complex.star_def, RingHomCompTriple.comp_apply, RingHom.id_apply]
            rw [Finset.mul_sum]
            refine Finset.sum_congr rfl fun i _ => ?_
            rw [Finset.sum_mul]
            refine Finset.sum_congr rfl fun j _ => by ring
          simp_rw [hExp]
          rw [Finset.sum_comm]
          refine Finset.sum_congr rfl fun i _ => ?_
          rw [Finset.sum_comm]
          refine Finset.sum_congr rfl fun j _ => ?_
          rw [Finset.sum_mul]
        rw [hLHS]
        refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
        simp [Matrix.mul_apply, Matrix.conjTranspose_apply]
      rw [hStep, hU]
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Finset.sum_eq_single i]
      · simp
      · intro j _ hji
        simp [Ne.symm hji]
      · intro h
        exact absurd (Finset.mem_univ i) h
    have hScale :
        (∑ m : Fin M, dchNyquistReconstruct F s m * starRingEnd ℂ (dchNyquistReconstruct F s m)) =
          (2 : ℂ) *
            (∑ m : Fin M, F.conjTranspose.mulVec s m * starRingEnd ℂ (F.conjTranspose.mulVec s m)) := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun m _ => ?_
      unfold dchNyquistReconstruct
      rw [dchD4Basis_det, map_mul, Complex.conj_ofReal]
      have h2 : ((Real.sqrt ((2 : ℤ) : ℝ) : ℝ) : ℂ) * ((Real.sqrt ((2 : ℤ) : ℝ) : ℝ) : ℂ) = (2 : ℂ) := by
        rw [← Complex.ofReal_mul]
        norm_cast
        rw [Real.mul_self_sqrt (by norm_num)]
      calc ((Real.sqrt ((2 : ℤ) : ℝ) : ℝ) : ℂ) * F.conjTranspose.mulVec s m *
            (((Real.sqrt ((2 : ℤ) : ℝ) : ℝ) : ℂ) * starRingEnd ℂ (F.conjTranspose.mulVec s m))
          = (((Real.sqrt ((2 : ℤ) : ℝ) : ℝ) : ℂ) * ((Real.sqrt ((2 : ℤ) : ℝ) : ℝ) : ℂ)) *
              (F.conjTranspose.mulVec s m * starRingEnd ℂ (F.conjTranspose.mulVec s m)) := by ring
        _ = (2 : ℂ) * (F.conjTranspose.mulVec s m * starRingEnd ℂ (F.conjTranspose.mulVec s m)) := by
              rw [h2]
    rw [hScale, hUnit]
  have hRe := congrArg Complex.re hComplex
  rw [dchD4Basis_det]
  simpa only [Complex.re_sum, Complex.mul_re, Complex.re_ofNat, Complex.im_ofNat, zero_mul,
    sub_zero, Int.cast_ofNat] using hRe

/-- Headline Theorem 1 (`D_4` Optimal 4D Kempf-Shannon Finite-Bandlimited Sampling Isomorphism):
    Certifies the exact `D_4` lattice (`det = 2`, covolume `2`, minimal squared norm `2`) and dual
    lattice `D_4^*` (`det = 1/2`, minimal dual squared norm `1`, Voronoi Brillouin zone inscribed
    radius `1/2`), proves the exact `2×` sphere-packing density ratio (`π^2/16` vs `π^2/32`) and
    exact `2×` lower 4D ball-bandlimited sampling density (`8 K^4` vs `16 K^4`) over `ℤ^4`,
    establishes the exact finite-bandlimited / trigonometric-polynomial Nyquist-Parseval
    isomorphism on the `D_4` dual Voronoi Brillouin zone (exact continuous-point recovery
    `dchTrigPoly k (R (S c)) x = dchTrigPoly k c x` for all `x ∈ ℝ^4`, covolume Parseval scaling
    `‖R s‖_2 = √(det B_{D_4}) ‖s‖_2 = √2 ‖s‖_2`, plus a concrete non-vacuous `D_4` Nyquist witness;
    the full `L^2(ℝ^4)` Paley-Wiener space is the standard density closure of this exact
    finite-mode Parseval isometry), and proves `W(F_4)` `SO(4)` isotropy through `O(k^4)` vs `ℤ^4`
    4th-order rotational aliasing. -/
theorem thm_dch_d4_kempf_shannon_2x_sampling :
    (dchD4Basis.det = 2 ∧
     dchD4DualBasis.det = 1 / 2 ∧
     dchD4Basis.map (Int.cast : ℤ → ℚ) * dchD4DualBasisᵀ = 1 ∧
     (∀ x : Fin 4 → ℤ, IsD4Lattice x ↔ ∃ c : Fin 4 → ℤ, dchD4Basisᵀ.mulVec c = x)) ∧
    ((∀ x : Fin 4 → ℤ, IsD4Lattice x → x ≠ 0 → (2 : ℤ) ≤ ∑ μ : Fin 4, x μ ^ 2) ∧
     (∀ r : Fin 24, (∑ μ : Fin 4, root24 r μ ^ 2) = 2) ∧
     (∀ c : Fin 4 → ℤ, IsD4Dual (dchD4DualBasisᵀ.mulVec (fun i => (c i : ℚ)))) ∧
     (∀ y : Fin 4 → ℚ, IsD4Dual y → y ≠ 0 → (1 : ℚ) ≤ ∑ μ : Fin 4, y μ ^ 2)) ∧
    (dchPackingDensity (Real.sqrt 2 / 2) 2 = Real.pi ^ 2 / 16 ∧
     dchPackingDensity (1 / 2) 1 = Real.pi ^ 2 / 32 ∧
     dchPackingDensity (Real.sqrt 2 / 2) 2 = 2 * dchPackingDensity (1 / 2) 1 ∧
     (∀ K : ℝ, dchSampleDensity K (1 / 2) 2 = 8 * K ^ 4 ∧
       dchSampleDensity K (1 / 2) 1 = 16 * K ^ 4 ∧
       dchSampleDensity K (1 / 2) 1 = 2 * dchSampleDensity K (1 / 2) 2)) ∧
    ((∀ (M : ℕ) (k xGrid : Fin M → Fin 4 → ℝ),
        let F := dchFourierMatrix k xGrid
        F.conjTranspose * F = 1 → F * F.conjTranspose = 1 →
        (∀ (c : Fin M → ℂ) (j : Fin M),
          dchNyquistSample F c j =
            ((1 / Real.sqrt (dchD4Basis.det : ℝ) : ℝ) : ℂ) *
            (((1 / Real.sqrt (M : ℝ) : ℝ) : ℂ) * dchTrigPoly k c (xGrid j))) ∧
        (∀ (c : Fin M → ℂ) (xCont : Fin 4 → ℝ),
          dchTrigPoly k (dchNyquistReconstruct F (dchNyquistSample F c)) xCont =
            dchTrigPoly k c xCont) ∧
        (∀ s : Fin M → ℂ,
          Real.sqrt (∑ m : Fin M,
            (dchNyquistReconstruct F s m * starRingEnd ℂ (dchNyquistReconstruct F s m)).re) =
          Real.sqrt (dchD4Basis.det : ℝ) *
            Real.sqrt (∑ j : Fin M, (s j * starRingEnd ℂ (s j)).re))) ∧
     ((∀ j : Fin 2, IsD4Lattice (dchWitnessSites2 j)) ∧
      (let F2 := dchFourierMatrix dchWitnessModes2 (fun j μ => (dchWitnessSites2 j μ : ℝ))
       F2.conjTranspose * F2 = 1 ∧ F2 * F2.conjTranspose = 1))) ∧
    ((∀ k : Fin 4 → ℝ,
        (∑ r : Fin 24, (∑ μ : Fin 4, (root24 r μ : ℝ) * k μ) ^ 2) = 12 * ∑ μ : Fin 4, k μ ^ 2 ∧
        (∑ r : Fin 24, (∑ μ : Fin 4, (root24 r μ : ℝ) * k μ) ^ 4) = 12 * (∑ μ : Fin 4, k μ ^ 2) ^ 2) ∧
     (let kAx : Fin 4 → ℝ := fun μ => if μ = 0 then 1 else 0
      let kDg : Fin 4 → ℝ := fun _ => 1 / 2
      (∑ μ : Fin 4, kAx μ ^ 2) = 1 ∧ (∑ μ : Fin 4, kDg μ ^ 2) = 1 ∧
      (∑ i : Fin 8, (∑ μ : Fin 4, (z4Neighbor i μ : ℝ) * kAx μ) ^ 4) = 2 ∧
      (∑ i : Fin 8, (∑ μ : Fin 4, (z4Neighbor i μ : ℝ) * kDg μ) ^ 4) = 1 / 2)) := by
  refine ⟨⟨dchD4Basis_det, dchD4DualBasis_det, dchD4Basis_dual_orth, dchD4Basis_generates_d4⟩,
    ⟨dchD4_min_norm_sq, root24_normSq, dchD4Dual_of_basis, dchD4Dual_min_norm_sq⟩,
    ?_, ?_, ?_⟩
  · refine ⟨?_, ?_, ?_, ?_⟩
    · unfold dchPackingDensity dchVol4Ball
      have hsq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
      have h4 : (Real.sqrt 2 / 2) ^ 4 = 1 / 4 := by
        calc (Real.sqrt 2 / 2) ^ 4 = (Real.sqrt 2 ^ 2) ^ 2 / 16 := by ring
          _ = 2 ^ 2 / 16 := by rw [hsq]
          _ = 1 / 4 := by norm_num
      rw [h4]; ring
    · unfold dchPackingDensity dchVol4Ball; ring
    · unfold dchPackingDensity dchVol4Ball
      have hsq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
      have h4 : (Real.sqrt 2 / 2) ^ 4 = 1 / 4 := by
        calc (Real.sqrt 2 / 2) ^ 4 = (Real.sqrt 2 ^ 2) ^ 2 / 16 := by ring
          _ = 2 ^ 2 / 16 := by rw [hsq]
          _ = 1 / 4 := by norm_num
      rw [h4]; ring
    · intro K
      unfold dchSampleDensity
      refine ⟨by ring, by ring, by ring⟩
  · refine ⟨?_, dch_witness_fourier2_unitary⟩
    intro M k xGrid
    dsimp only
    intro hU1 hU2
    refine ⟨fun c j => dch_fourier_sample_eq_trigPoly k xGrid c j,
      fun c xCont => by rw [dch_nyquist_left_inverse (dchFourierMatrix k xGrid) hU1 c],
      fun s => ?_⟩
    rw [dch_parseval_sq (dchFourierMatrix k xGrid) hU2 s]
    have hDetNonneg : (0 : ℝ) ≤ (dchD4Basis.det : ℝ) := by
      rw [dchD4Basis_det]; norm_num
    rw [Real.sqrt_mul hDetNonneg]
  · refine ⟨fun k => ⟨root24_sum_dot_sq k, root24_sum_dot_pow4 k⟩, ?_⟩
    dsimp only
    refine ⟨by simp, by simp; norm_num, ?_, ?_⟩
    · simp [Fin.sum_univ_eight, z4Neighbor]; norm_num
    · simp [Fin.sum_univ_eight, Fin.sum_univ_four, z4Neighbor]; norm_num


/-! ## Section 2: Bloch-Mode Continuous-Time Equivalence, 1D Bare-`U` Equation & `W(F_4)` `3 × 3` Walk -/

/-- Continuous-time Bloch-mode Fourier superposition
    `ψ(x, t) = ∑_j c_j exp(i (k_j · x - t ω_j))` on `ℝ^4 × ℝ`. -/
noncomputable def dchContField {N : ℕ} (c : Fin N → ℂ) (k : Fin N → Fin 4 → ℝ) (ω : Fin N → ℝ)
    (x : Fin 4 → ℝ) (t : ℝ) : ℂ :=
  ∑ j : Fin N, c j * Complex.exp (Complex.I * (((∑ μ : Fin 4, k j μ * x μ) - t * ω j : ℝ) : ℂ))

/-- Bloch-mode effective Hamiltonian action `∑_j ω_j c_j exp(i (k_j · x - t ω_j))`
    on each mode of `dchContField`. -/
noncomputable def dchEffHamiltonianAction {N : ℕ} (c : Fin N → ℂ) (k : Fin N → Fin 4 → ℝ)
    (ω : Fin N → ℝ) (x : Fin 4 → ℝ) (t : ℝ) : ℂ :=
  ∑ j : Fin N, (ω j : ℂ) *
    (c j * Complex.exp (Complex.I * (((∑ μ : Fin 4, k j μ * x μ) - t * ω j : ℝ) : ℂ)))

/-- Discrete unitary Fourier symbol step `U ψ(x, n) = ∑_j e^{-i ω_j} c_j e^{i(k_j · x - n ω_j)}`. -/
noncomputable def dchDiscreteStep {N : ℕ} (c : Fin N → ℂ) (k : Fin N → Fin 4 → ℝ) (ω : Fin N → ℝ)
    (x : Fin 4 → ℝ) (n : ℤ) : ℂ :=
  ∑ j : Fin N, Complex.exp (-Complex.I * (ω j : ℂ)) *
    (c j * Complex.exp (Complex.I * (((∑ μ : Fin 4, k j μ * x μ) - (n : ℝ) * ω j : ℝ) : ℂ)))

private theorem dch_hasDerivAt_mode (c : ℂ) (a ω t : ℝ) :
    HasDerivAt
      (fun τ : ℝ => c * Complex.exp (Complex.I * ((a - τ * ω : ℝ) : ℂ)))
      (-Complex.I * ((ω : ℂ) * (c * Complex.exp (Complex.I * ((a - t * ω : ℝ) : ℂ))))) t := by
  have hOfReal : HasDerivAt (fun τ : ℝ => (τ : ℂ)) (1 : ℂ) t := by
    simpa using (hasDerivAt_id t).ofReal_comp
  have hLin : HasDerivAt
      (fun τ : ℝ => Complex.I * ((a : ℂ) - (τ : ℂ) * (ω : ℂ)))
      (-Complex.I * (ω : ℂ)) t := by
    have h1 : HasDerivAt (fun τ : ℝ => (τ : ℂ) * (ω : ℂ)) ((1 : ℂ) * (ω : ℂ)) t :=
      hOfReal.mul_const (ω : ℂ)
    have h2 : HasDerivAt (fun τ : ℝ => (a : ℂ) - (τ : ℂ) * (ω : ℂ)) (-(1 * (ω : ℂ))) t :=
      h1.const_sub (a : ℂ)
    have h3 := h2.const_mul Complex.I
    refine h3.congr_deriv ?_
    ring
  have hExp : HasDerivAt
      (fun τ : ℝ => Complex.exp (Complex.I * ((a : ℂ) - (τ : ℂ) * (ω : ℂ))))
      (Complex.exp (Complex.I * ((a : ℂ) - (t : ℂ) * (ω : ℂ))) * (-Complex.I * (ω : ℂ))) t :=
    HasDerivAt.cexp hLin
  have hScaled := hExp.const_mul c
  have hEqFun : (fun τ : ℝ => c * Complex.exp (Complex.I * ((a : ℂ) - (τ : ℂ) * (ω : ℂ)))) =
      (fun τ : ℝ => c * Complex.exp (Complex.I * ((a - τ * ω : ℝ) : ℂ))) := by
    funext τ
    push_cast
    rfl
  rw [hEqFun] at hScaled
  refine hScaled.congr_deriv ?_
  push_cast
  ring

private theorem dch_contField_pde {N : ℕ} (c : Fin N → ℂ) (k : Fin N → Fin 4 → ℝ) (ω : Fin N → ℝ)
    (x : Fin 4 → ℝ) (t : ℝ) :
    HasDerivAt (fun τ : ℝ => dchContField c k ω x τ)
      (-Complex.I * dchEffHamiltonianAction c k ω x t) t ∧
    Complex.I * deriv (fun τ : ℝ => dchContField c k ω x τ) t =
      dchEffHamiltonianAction c k ω x t := by
  have hSum : HasDerivAt (fun τ : ℝ => dchContField c k ω x τ)
      (∑ j : Fin N, -Complex.I * ((ω j : ℂ) *
        (c j * Complex.exp (Complex.I * (((∑ μ : Fin 4, k j μ * x μ) - t * ω j : ℝ) : ℂ))))) t := by
    unfold dchContField
    exact HasDerivAt.fun_sum fun j _ => dch_hasDerivAt_mode (c j) (∑ μ : Fin 4, k j μ * x μ) (ω j) t
  have hDeriv : HasDerivAt (fun τ : ℝ => dchContField c k ω x τ)
      (-Complex.I * dchEffHamiltonianAction c k ω x t) t := by
    refine hSum.congr_deriv ?_
    unfold dchEffHamiltonianAction
    rw [Finset.mul_sum]
  refine ⟨hDeriv, ?_⟩
  rw [hDeriv.deriv]
  calc Complex.I * (-Complex.I * dchEffHamiltonianAction c k ω x t)
      = -(Complex.I * Complex.I) * dchEffHamiltonianAction c k ω x t := by ring
    _ = -(-1) * dchEffHamiltonianAction c k ω x t := by rw [Complex.I_mul_I]
    _ = dchEffHamiltonianAction c k ω x t := by ring

private theorem dch_contField_discrete_exact {N : ℕ} (c : Fin N → ℂ) (k : Fin N → Fin 4 → ℝ)
    (ω : Fin N → ℝ) (x : Fin 4 → ℝ) (n : ℤ) :
    dchContField c k ω x ((n + 1 : ℤ) : ℝ) = dchDiscreteStep c k ω x n := by
  unfold dchContField dchDiscreteStep
  refine Finset.sum_congr rfl fun j _ => ?_
  have hArg :
      Complex.I * (((∑ μ : Fin 4, k j μ * x μ) - ((n + 1 : ℤ) : ℝ) * ω j : ℝ) : ℂ) =
      (-Complex.I * (ω j : ℂ)) +
      (Complex.I * (((∑ μ : Fin 4, k j μ * x μ) - (n : ℝ) * ω j : ℝ) : ℂ)) := by
    push_cast
    ring
  rw [hArg, Complex.exp_add]
  ring

/-- Bare 1D walk phase `ω = e^{i 2π/3}`. -/
noncomputable def dchOmega3 : ℂ := phaseC (2 * Real.pi / 3)

/-- Bare 1D walk keep amplitude `c_keep = (1 + ω) / 2`. -/
noncomputable def dchKeep1D : ℂ := (1 + dchOmega3) / 2

/-- Bare 1D walk cross amplitude `c_cross = (1 - ω) / 2`. -/
noncomputable def dchCross1D : ℂ := (1 - dchOmega3) / 2

/-- Exact `2 × 2` bare 1D unitary walk Bloch matrix `U_1D(p) = diag(e^{ip}, e^{-ip}) C_bare`. -/
noncomputable def dchWalk1D (p : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => phaseC p * dchKeep1D
    | 0, 1 => phaseC p * dchCross1D
    | 1, 0 => phaseC (-p) * dchCross1D
    | _, _ => phaseC (-p) * dchKeep1D

private theorem dch_one_add_omega3 : (1 : ℂ) + dchOmega3 = phaseC (Real.pi / 3) := by
  unfold dchOmega3
  rw [phaseC_eq, phaseC_eq]
  have hCos2 : Real.cos (2 * Real.pi / 3) = -(1 / 2) := by
    have hEq : 2 * Real.pi / 3 = Real.pi - Real.pi / 3 := by ring
    rw [hEq, Real.cos_pi_sub, Real.cos_pi_div_three]
  have hSin2 : Real.sin (2 * Real.pi / 3) = Real.sqrt 3 / 2 := by
    have hEq : 2 * Real.pi / 3 = Real.pi - Real.pi / 3 := by ring
    rw [hEq, Real.sin_pi_sub, Real.sin_pi_div_three]
  rw [hCos2, hSin2, Real.cos_pi_div_three, Real.sin_pi_div_three]
  push_cast
  ring

private theorem dch_walk1D_trace_det (p : ℝ) :
    (dchWalk1D p 0 0 + dchWalk1D p 1 1) = phaseC (Real.pi / 3) * (Real.cos p : ℂ) ∧
    (dchWalk1D p).det = phaseC (2 * Real.pi / 3) := by
  constructor
  · simp only [dchWalk1D, Matrix.of_apply, Fin.val_zero, Fin.val_one]
    have hCos : phaseC p + phaseC (-p) = (2 : ℂ) * (Real.cos p : ℂ) := by
      rw [phaseC_eq, phaseC_eq, Real.cos_neg, Real.sin_neg]
      push_cast
      ring
    calc phaseC p * dchKeep1D + phaseC (-p) * dchKeep1D
        = (phaseC p + phaseC (-p)) * ((1 + dchOmega3) / 2) := by unfold dchKeep1D; ring
      _ = ((2 : ℂ) * (Real.cos p : ℂ)) * (phaseC (Real.pi / 3) / 2) := by
            rw [hCos, dch_one_add_omega3]
      _ = phaseC (Real.pi / 3) * (Real.cos p : ℂ) := by ring
  · rw [Matrix.det_fin_two]
    simp only [dchWalk1D, Matrix.of_apply, Fin.val_zero, Fin.val_one]
    have h1 : phaseC p * phaseC (-p) = 1 := phaseC_mul_neg p
    have h2 : dchKeep1D * dchKeep1D - dchCross1D * dchCross1D = dchOmega3 := by
      unfold dchKeep1D dchCross1D
      ring
    calc phaseC p * dchKeep1D * (phaseC (-p) * dchKeep1D) -
          phaseC p * dchCross1D * (phaseC (-p) * dchCross1D)
        = (phaseC p * phaseC (-p)) * (dchKeep1D * dchKeep1D - dchCross1D * dchCross1D) := by ring
      _ = 1 * dchOmega3 := by rw [h1, h2]
      _ = phaseC (2 * Real.pi / 3) := by rw [one_mul]; rfl

private theorem dch_bare1D_dispersion_iff (E p : ℝ) :
    phaseC (2 * E) - phaseC (Real.pi / 3) * (Real.cos p : ℂ) * phaseC E +
      phaseC (2 * Real.pi / 3) = 0 ↔
    2 * Real.cos (E - Real.pi / 3) = Real.cos p := by
  have hNe : phaseC (E + Real.pi / 3) ≠ 0 := by
    intro h0
    have h1 := phaseC_mul_neg (E + Real.pi / 3)
    rw [h0, zero_mul] at h1
    exact zero_ne_one h1
  have hFactor :
      phaseC (2 * E) - phaseC (Real.pi / 3) * (Real.cos p : ℂ) * phaseC E +
        phaseC (2 * Real.pi / 3) =
      (((2 * Real.cos (E - Real.pi / 3) - Real.cos p : ℝ) : ℂ)) * phaseC (E + Real.pi / 3) := by
    have hCos : phaseC (E - Real.pi / 3) + phaseC (-(E - Real.pi / 3)) =
        ((2 * Real.cos (E - Real.pi / 3) : ℝ) : ℂ) := by
      rw [phaseC_eq, phaseC_eq, Real.cos_neg, Real.sin_neg]
      push_cast
      ring
    have hA : phaseC (E - Real.pi / 3) * phaseC (E + Real.pi / 3) = phaseC (2 * E) := by
      rw [phaseC_mul]
      congr 1
      ring
    have hB : phaseC (-(E - Real.pi / 3)) * phaseC (E + Real.pi / 3) = phaseC (2 * Real.pi / 3) := by
      rw [phaseC_mul]
      congr 1
      ring
    have hC : phaseC (Real.pi / 3) * phaseC E = phaseC (E + Real.pi / 3) := by
      rw [phaseC_mul]
      congr 1
      ring
    calc phaseC (2 * E) - phaseC (Real.pi / 3) * (Real.cos p : ℂ) * phaseC E +
          phaseC (2 * Real.pi / 3)
        = (phaseC (E - Real.pi / 3) + phaseC (-(E - Real.pi / 3))) * phaseC (E + Real.pi / 3) -
          (Real.cos p : ℂ) * (phaseC (Real.pi / 3) * phaseC E) := by
            rw [add_mul, hA, hB]; ring
      _ = ((2 * Real.cos (E - Real.pi / 3) : ℝ) : ℂ) * phaseC (E + Real.pi / 3) -
          (Real.cos p : ℂ) * phaseC (E + Real.pi / 3) := by rw [hCos, hC]
      _ = (((2 * Real.cos (E - Real.pi / 3) - Real.cos p : ℝ) : ℂ)) *
          phaseC (E + Real.pi / 3) := by push_cast; ring
  rw [hFactor, mul_eq_zero]
  constructor
  · intro h
    rcases h with h0 | h0
    · have hr : 2 * Real.cos (E - Real.pi / 3) - Real.cos p = 0 := Complex.ofReal_eq_zero.mp h0
      linarith
    · exact absurd h0 hNe
  · intro h
    left
    have hr : 2 * Real.cos (E - Real.pi / 3) - Real.cos p = 0 := by linarith
    rw [hr, Complex.ofReal_zero]

/-- Exact `W(F_4)`-reduced `3 × 3` shift unitary `S_3(s) = exp(i s T)` on `V_1 ⊕ V_4 ⊕ V_9`,
    where `T = [[0, 1/2, 0], [1/2, 0, 1/2], [0, 1/2, 0]]` has exact eigenvalues `{0, ±1/√2}`
    matching the 24-port `D_4` root shift moments through `O(|k|^4)`. -/
noncomputable def dchShift3x3 (s : ℝ) : Matrix (Fin 3) (Fin 3) ℂ :=
  let q : ℂ := (Real.cos (s / Real.sqrt 2) : ℂ)
  let ip : ℂ := Complex.I * ((Real.sin (s / Real.sqrt 2) / Real.sqrt 2 : ℝ) : ℂ)
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => (1 + q) / 2 | 0, 1 => ip | 0, 2 => (q - 1) / 2
    | 1, 0 => ip          | 1, 1 => q  | 1, 2 => ip
    | 2, 0 => (q - 1) / 2 | 2, 1 => ip | 2, 2 => (1 + q) / 2
    | _, _ => 0

/-- Exact `W(F_4)`-reduced `3 × 3` coin `C_3(M, φ_9) = diag(e^{i M}, e^{-i M}, e^{i φ_9})`. -/
noncomputable def dchCoin3x3 (M φ9 : ℝ) : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => phaseC M
    | 1, 1 => phaseC (-M)
    | 2, 2 => phaseC φ9
    | _, _ => 0

/-- Exact `W(F_4)`-reduced `3 × 3` unitary Bloch walk `U_3(M, φ_9, s) = S_3(s) C_3(M, φ_9)`. -/
noncomputable def dchWalk3x3 (M φ9 s : ℝ) : Matrix (Fin 3) (Fin 3) ℂ :=
  dchShift3x3 s * dchCoin3x3 M φ9

/-- Exact real secular function of `det(e^{i E} I_3 - U_3(M, φ_9, s)) = 0` at `q = cos(s / √2)`. -/
noncomputable def dchSecular3 (E M φ9 q : ℝ) : ℝ :=
  Real.sin ((3 * E - φ9) / 2) -
  ((1 + q) / 2) * (Real.sin ((E + 2 * M - φ9) / 2) + Real.sin ((E + φ9) / 2)) -
  q * Real.sin ((E - 2 * M - φ9) / 2)

/-- Momentum-perturbation coefficient `g(E) = dchSecular3 E M φ9 1 - dchSecular3 E M φ9 0`
    so `dchSecular3 E M φ9 (1 - ε) = dchSecular3 E M φ9 1 + ε * dchSecularPert3 E M φ9`. -/
noncomputable def dchSecularPert3 (E M φ9 : ℝ) : ℝ :=
  (1 / 2) * Real.sin ((E + 2 * M - φ9) / 2) +
  (1 / 2) * Real.sin ((E + φ9) / 2) +
  Real.sin ((E - 2 * M - φ9) / 2)

/-- Exact quadratic dispersion coefficient `c_2(M) = (1/8) cot M` derived from `dchSecular3`. -/
noncomputable def dchC2 (M : ℝ) : ℝ :=
  (1 / 8) * (Real.cos M / Real.sin M)

/-- Exact squared effective propagation speed `c(M)^2 = (1/4) (M / tan M) = 2 M c_2(M)`. -/
noncomputable def dchSpeedSq (M : ℝ) : ℝ :=
  (1 / 4) * (M * Real.cos M / Real.sin M)

/-- Exact quartic dispersion coefficient `c_4(M, φ_9)` derived from `dchSecular3`. -/
noncomputable def dchC4 (M φ9 : ℝ) : ℝ :=
  -(1 / 192) * (Real.cos M / Real.sin M) +
  (1 / 128) * (Real.cos M / Real.sin M) ^ 2 *
    (Real.cos ((M - φ9) / 2) / Real.sin ((M - φ9) / 2) +
     Real.sin M / Real.cos M - Real.cos M / Real.sin M)

/-- Exact closed-form relativistic kurtosis
    `ρ_local(M, φ_9) = M cot M - (1/3) M tan M - M cot((M - φ_9)/2)`. -/
noncomputable def dchRhoLocal (M φ9 : ℝ) : ℝ :=
  M * (Real.cos M / Real.sin M) -
  (1 / 3) * M * (Real.sin M / Real.cos M) -
  M * (Real.cos ((M - φ9) / 2) / Real.sin ((M - φ9) / 2))

private theorem dch_root24_unit_shift_moments (k : Fin 4 → ℝ) :
    (1 / 24 : ℝ) * (∑ r : Fin 24, (∑ μ : Fin 4, ((root24 r μ : ℝ) / Real.sqrt 2) * k μ) ^ 2) =
      (1 / 4) * (∑ μ : Fin 4, k μ ^ 2) ∧
    (1 / 24 : ℝ) * (∑ r : Fin 24, (∑ μ : Fin 4, ((root24 r μ : ℝ) / Real.sqrt 2) * k μ) ^ 4) =
      (1 / 8) * (∑ μ : Fin 4, k μ ^ 2) ^ 2 := by
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hFactor : ∀ r : Fin 24,
      (∑ μ : Fin 4, ((root24 r μ : ℝ) / Real.sqrt 2) * k μ) =
        (∑ μ : Fin 4, (root24 r μ : ℝ) * k μ) * (Real.sqrt 2)⁻¹ := by
    intro r
    rw [Finset.sum_mul]
    refine Finset.sum_congr rfl fun μ _ => by rw [div_eq_mul_inv]; ring
  constructor
  · have hInv2 : (Real.sqrt 2)⁻¹ ^ 2 = (1 / 2 : ℝ) := by
      rw [inv_pow, hSq2]; norm_num
    simp_rw [hFactor, mul_pow, hInv2, ← Finset.sum_mul, root24_sum_dot_sq]
    ring
  · have hInv4 : (Real.sqrt 2)⁻¹ ^ 4 = (1 / 4 : ℝ) := by
      calc (Real.sqrt 2)⁻¹ ^ 4 = ((Real.sqrt 2)⁻¹ ^ 2) ^ 2 := by ring
        _ = (2⁻¹ : ℝ) ^ 2 := by rw [inv_pow, hSq2]
        _ = 1 / 4 := by norm_num
    simp_rw [hFactor, mul_pow, hInv4, ← Finset.sum_mul, root24_sum_dot_pow4]
    ring

private theorem dch_shift3x3_unitary (s : ℝ) :
    dchShift3x3 s * (dchShift3x3 s).conjTranspose = 1 := by
  have hP2 :
      ((Real.sin (s / Real.sqrt 2) / Real.sqrt 2 : ℝ) : ℂ) ^ 2 =
        (1 - (Real.cos (s / Real.sqrt 2) : ℂ) ^ 2) / 2 := by
    have h2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    have hTrig : Real.sin (s / Real.sqrt 2) ^ 2 = 1 - Real.cos (s / Real.sqrt 2) ^ 2 := by
      linarith [Real.cos_sq_add_sin_sq (s / Real.sqrt 2)]
    have hr : (Real.sin (s / Real.sqrt 2) / Real.sqrt 2) ^ 2 =
        (1 - Real.cos (s / Real.sqrt 2) ^ 2) / 2 := by
      rw [div_pow, h2, hTrig]
    rw [← Complex.ofReal_pow, hr]
    simp only [Complex.ofReal_div, Complex.ofReal_sub, Complex.ofReal_one, Complex.ofReal_pow,
      Complex.ofReal_ofNat]
  have hT : (Complex.I * ((Real.sin (s / Real.sqrt 2) / Real.sqrt 2 : ℝ) : ℂ)) *
      (-(Complex.I * ((Real.sin (s / Real.sqrt 2) / Real.sqrt 2 : ℝ) : ℂ))) =
      (1 - (Real.cos (s / Real.sqrt 2) : ℂ) ^ 2) / 2 := by
    calc (Complex.I * ((Real.sin (s / Real.sqrt 2) / Real.sqrt 2 : ℝ) : ℂ)) *
          (-(Complex.I * ((Real.sin (s / Real.sqrt 2) / Real.sqrt 2 : ℝ) : ℂ)))
        = -(Complex.I ^ 2) * ((Real.sin (s / Real.sqrt 2) / Real.sqrt 2 : ℝ) : ℂ) ^ 2 := by ring
      _ = -(-1) * ((1 - (Real.cos (s / Real.sqrt 2) : ℂ) ^ 2) / 2) := by
            rw [Complex.I_sq, hP2]
      _ = (1 - (Real.cos (s / Real.sqrt 2) : ℂ) ^ 2) / 2 := by ring
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp only [Matrix.mul_apply, Fin.sum_univ_three, Matrix.conjTranspose_apply, Complex.star_def,
      dchShift3x3, Matrix.of_apply, Matrix.one_apply, Fin.val_zero, Fin.val_one, Fin.val_two,
      Fin.isValue, ↓reduceIte, map_div₀, map_add, map_sub, map_mul, map_one, map_ofNat,
      Complex.conj_ofReal, Complex.conj_I,
      show (⟨0, by decide⟩ : Fin 3) ≠ ⟨1, by decide⟩ by decide,
      show (⟨0, by decide⟩ : Fin 3) ≠ ⟨2, by decide⟩ by decide,
      show (⟨1, by decide⟩ : Fin 3) ≠ ⟨0, by decide⟩ by decide,
      show (⟨1, by decide⟩ : Fin 3) ≠ ⟨2, by decide⟩ by decide,
      show (⟨2, by decide⟩ : Fin 3) ≠ ⟨0, by decide⟩ by decide,
      show (⟨2, by decide⟩ : Fin 3) ≠ ⟨1, by decide⟩ by decide]
  · linear_combination hT
  · ring
  · linear_combination hT
  · ring
  · linear_combination 2 * hT
  · ring
  · linear_combination hT
  · ring
  · linear_combination hT

private theorem dch_coin3x3_unitary (M φ9 : ℝ) :
    dchCoin3x3 M φ9 * (dchCoin3x3 M φ9).conjTranspose = 1 := by
  have hNeg : phaseC (-M) * phaseC M = 1 := by rw [mul_comm]; exact phaseC_mul_neg M
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [Matrix.mul_apply, Fin.sum_univ_three, Matrix.conjTranspose_apply,
      dchCoin3x3, phaseC_conj, phaseC_mul_neg, hNeg]

private theorem dch_walk3x3_unitary (M φ9 s : ℝ) :
    dchWalk3x3 M φ9 s * (dchWalk3x3 M φ9 s).conjTranspose = 1 := by
  unfold dchWalk3x3
  rw [Matrix.conjTranspose_mul]
  calc dchShift3x3 s * dchCoin3x3 M φ9 * ((dchCoin3x3 M φ9)ᴴ * (dchShift3x3 s)ᴴ)
      = dchShift3x3 s * ((dchCoin3x3 M φ9 * (dchCoin3x3 M φ9)ᴴ) * (dchShift3x3 s)ᴴ) := by
          simp only [Matrix.mul_assoc]
    _ = dchShift3x3 s * (1 * (dchShift3x3 s)ᴴ) := by rw [dch_coin3x3_unitary]
    _ = dchShift3x3 s * (dchShift3x3 s)ᴴ := by rw [one_mul]
    _ = 1 := dch_shift3x3_unitary s

private theorem dch_walk3x3_det_secular (E M φ9 s : ℝ) :
    (phaseC E • (1 : Matrix (Fin 3) (Fin 3) ℂ) - dchWalk3x3 M φ9 s).det =
      (2 * Complex.I) * phaseC ((3 * E + φ9) / 2) *
        (dchSecular3 E M φ9 (Real.cos (s / Real.sqrt 2)) : ℂ) := by
  set θ : ℝ := s / Real.sqrt 2
  set q : ℂ := (Real.cos θ : ℂ)
  set p : ℂ := ((Real.sin θ / Real.sqrt 2 : ℝ) : ℂ)
  have hP2 : p ^ 2 = (1 - q ^ 2) / 2 := by
    have h2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    have hTrig : Real.sin θ ^ 2 = 1 - Real.cos θ ^ 2 := by
      linarith [Real.cos_sq_add_sin_sq θ]
    have hr : (Real.sin θ / Real.sqrt 2) ^ 2 = (1 - Real.cos θ ^ 2) / 2 := by
      rw [div_pow, h2, hTrig]
    calc p ^ 2 = (((Real.sin θ / Real.sqrt 2) ^ 2 : ℝ) : ℂ) := by rw [Complex.ofReal_pow]
      _ = (((1 - Real.cos θ ^ 2) / 2 : ℝ) : ℂ) := by rw [hr]
      _ = (1 - q ^ 2) / 2 := by
            simp only [q, Complex.ofReal_div, Complex.ofReal_sub, Complex.ofReal_one,
              Complex.ofReal_pow, Complex.ofReal_ofNat]
  have hIP2 : (Complex.I * p) ^ 2 = -(1 - q ^ 2) / 2 := by
    rw [mul_pow, Complex.I_sq, hP2]
    ring
  have hDetPoly :
      (phaseC E • (1 : Matrix (Fin 3) (Fin 3) ℂ) - dchWalk3x3 M φ9 s).det =
        phaseC E ^ 3 -
          (((1 + q) / 2) * (phaseC M + phaseC φ9) + q * phaseC (-M)) * phaseC E ^ 2 +
          (((1 + q) / 2) * (phaseC (-M) * phaseC φ9 + 1) + q * (phaseC M * phaseC φ9)) * phaseC E -
          phaseC φ9 := by
    rw [Matrix.det_fin_three]
    simp only [Matrix.sub_apply, Matrix.smul_apply, Matrix.one_apply, dchWalk3x3, Matrix.mul_apply,
      Fin.sum_univ_three, dchShift3x3, dchCoin3x3, Matrix.of_apply, smul_eq_mul,
      Fin.val_zero, Fin.val_one, Fin.val_two, Fin.isValue, Fin.reduceEq, ↓reduceIte,
      mul_zero, add_zero, zero_add, mul_one]
    have hMM : phaseC M * phaseC (-M) = 1 := phaseC_mul_neg M
    have hIP : (Complex.I * p) * (Complex.I * p) = -(1 - q ^ 2) / 2 := by
      rw [← sq]; exact hIP2
    -- Eliminate (I*p)^2 and phaseC M * phaseC (-M) directly via ring normal forms
    linear_combination
      (-(phaseC E * phaseC M * phaseC (-M) + phaseC E * phaseC (-M) * phaseC φ9 -
         2 * phaseC M * phaseC (-M) * phaseC φ9)) * hIP +
      (phaseC E * ((1 + q) / 2) - phaseC φ9) * hMM
  have hSinDiff : ∀ α : ℝ,
      phaseC α - phaseC (-α) = (2 * Complex.I) * (Real.sin α : ℂ) := by
    intro α
    rw [phaseC_eq, phaseC_eq, Real.cos_neg, Real.sin_neg]
    push_cast
    ring
  have hP0 : phaseC E ^ 3 = phaseC ((3 * E - φ9) / 2) * phaseC ((3 * E + φ9) / 2) := by
    rw [phaseC_pow, phaseC_mul]
    congr 1; push_cast; ring
  have hP1 : phaseC φ9 = phaseC (-((3 * E - φ9) / 2)) * phaseC ((3 * E + φ9) / 2) := by
    rw [phaseC_mul]
    congr 1; ring
  have hP2a : phaseC M * phaseC E ^ 2 =
      phaseC ((E + 2 * M - φ9) / 2) * phaseC ((3 * E + φ9) / 2) := by
    rw [phaseC_pow, phaseC_mul, phaseC_mul]
    congr 1; push_cast; ring
  have hP2b : phaseC (-M) * phaseC φ9 * phaseC E =
      phaseC (-((E + 2 * M - φ9) / 2)) * phaseC ((3 * E + φ9) / 2) := by
    rw [phaseC_mul, phaseC_mul, phaseC_mul]
    congr 1; ring
  have hP3a : phaseC φ9 * phaseC E ^ 2 =
      phaseC ((E + φ9) / 2) * phaseC ((3 * E + φ9) / 2) := by
    rw [phaseC_pow, phaseC_mul, phaseC_mul]
    congr 1; push_cast; ring
  have hP3b : phaseC E = phaseC (-((E + φ9) / 2)) * phaseC ((3 * E + φ9) / 2) := by
    rw [phaseC_mul]
    congr 1; ring
  have hP4a : phaseC (-M) * phaseC E ^ 2 =
      phaseC ((E - 2 * M - φ9) / 2) * phaseC ((3 * E + φ9) / 2) := by
    rw [phaseC_pow, phaseC_mul, phaseC_mul]
    congr 1; push_cast; ring
  have hP4b : phaseC M * phaseC φ9 * phaseC E =
      phaseC (-((E - 2 * M - φ9) / 2)) * phaseC ((3 * E + φ9) / 2) := by
    rw [phaseC_mul, phaseC_mul, phaseC_mul]
    congr 1; ring
  rw [hDetPoly]
  calc phaseC E ^ 3 -
        (((1 + q) / 2) * (phaseC M + phaseC φ9) + q * phaseC (-M)) * phaseC E ^ 2 +
        (((1 + q) / 2) * (phaseC (-M) * phaseC φ9 + 1) + q * (phaseC M * phaseC φ9)) * phaseC E -
        phaseC φ9
      = (phaseC E ^ 3 - phaseC φ9) -
        ((1 + q) / 2) * ((phaseC M * phaseC E ^ 2 - phaseC (-M) * phaseC φ9 * phaseC E) +
                         (phaseC φ9 * phaseC E ^ 2 - phaseC E)) -
        q * (phaseC (-M) * phaseC E ^ 2 - phaseC M * phaseC φ9 * phaseC E) := by ring
    _ = ((phaseC ((3 * E - φ9) / 2) - phaseC (-((3 * E - φ9) / 2))) -
         ((1 + q) / 2) *
           ((phaseC ((E + 2 * M - φ9) / 2) - phaseC (-((E + 2 * M - φ9) / 2))) +
            (phaseC ((E + φ9) / 2) - phaseC (-((E + φ9) / 2)))) -
         q * (phaseC ((E - 2 * M - φ9) / 2) - phaseC (-((E - 2 * M - φ9) / 2)))) *
        phaseC ((3 * E + φ9) / 2) := by
          rw [hP2a, hP2b, hP3a, hP4a, hP4b, hP0, hP1, hP3b]; ring
    _ = (2 * Complex.I) * phaseC ((3 * E + φ9) / 2) *
        (dchSecular3 E M φ9 (Real.cos (s / Real.sqrt 2)) : ℂ) := by
          rw [hSinDiff, hSinDiff, hSinDiff, hSinDiff]
          simp only [dchSecular3, Complex.ofReal_sub, Complex.ofReal_mul, Complex.ofReal_div,
            Complex.ofReal_add, Complex.ofReal_one, Complex.ofReal_ofNat]
          ring

private theorem dch_char3_factorization (E M φ9 : ℝ) :
    dchSecular3 E M φ9 1 =
    -4 * Real.sin ((E - M) / 2) * Real.sin ((E + M) / 2) * Real.sin ((E - φ9) / 2) := by
  unfold dchSecular3
  have h1 : Real.sin ((E + 2 * M - φ9) / 2) + Real.sin ((E - 2 * M - φ9) / 2) =
      2 * Real.sin ((E - φ9) / 2) * Real.cos M := by
    have hA : (E + 2 * M - φ9) / 2 = (E - φ9) / 2 + M := by ring
    have hB : (E - 2 * M - φ9) / 2 = (E - φ9) / 2 - M := by ring
    rw [hA, hB, Real.sin_add, Real.sin_sub]
    ring
  have h2 : Real.sin ((3 * E - φ9) / 2) - Real.sin ((E + φ9) / 2) =
      2 * Real.cos E * Real.sin ((E - φ9) / 2) := by
    have hA : (3 * E - φ9) / 2 = E + (E - φ9) / 2 := by ring
    have hB : (E + φ9) / 2 = E - (E - φ9) / 2 := by ring
    rw [hA, hB, Real.sin_add, Real.sin_sub]
    ring
  have h3 : Real.cos E - Real.cos M = -2 * Real.sin ((E - M) / 2) * Real.sin ((E + M) / 2) := by
    have hA : E = (E + M) / 2 + (E - M) / 2 := by ring
    have hB : M = (E + M) / 2 - (E - M) / 2 := by ring
    have hCE : Real.cos E = Real.cos ((E + M) / 2) * Real.cos ((E - M) / 2) -
        Real.sin ((E + M) / 2) * Real.sin ((E - M) / 2) := by
      conv_lhs => rw [hA]
      exact Real.cos_add _ _
    have hCM : Real.cos M = Real.cos ((E + M) / 2) * Real.cos ((E - M) / 2) +
        Real.sin ((E + M) / 2) * Real.sin ((E - M) / 2) := by
      conv_lhs => rw [hB]
      exact Real.cos_sub _ _
    rw [hCE, hCM]
    ring
  calc Real.sin ((3 * E - φ9) / 2) -
        ((1 + 1) / 2) * (Real.sin ((E + 2 * M - φ9) / 2) + Real.sin ((E + φ9) / 2)) -
        1 * Real.sin ((E - 2 * M - φ9) / 2)
      = (Real.sin ((3 * E - φ9) / 2) - Real.sin ((E + φ9) / 2)) -
        (Real.sin ((E + 2 * M - φ9) / 2) + Real.sin ((E - 2 * M - φ9) / 2)) := by ring
    _ = 2 * Real.cos E * Real.sin ((E - φ9) / 2) -
        2 * Real.sin ((E - φ9) / 2) * Real.cos M := by rw [h1, h2]
    _ = 2 * (Real.cos E - Real.cos M) * Real.sin ((E - φ9) / 2) := by ring
    _ = -4 * Real.sin ((E - M) / 2) * Real.sin ((E + M) / 2) * Real.sin ((E - φ9) / 2) := by
          rw [h3]; ring

private theorem dch_secular3_split (E M φ9 ε : ℝ) :
    dchSecular3 E M φ9 (1 - ε) = dchSecular3 E M φ9 1 + ε * dchSecularPert3 E M φ9 := by
  unfold dchSecular3 dchSecularPert3
  ring

private theorem dch_hasDerivAt_sin_aff (a b E : ℝ) :
    HasDerivAt (fun x => Real.sin (a * x + b)) (Real.cos (a * E + b) * a) E := by
  have hLin : HasDerivAt (fun x => a * x + b) a E := by
    simpa using ((hasDerivAt_id E).const_mul a).add_const b
  exact Real.hasDerivAt_sin (a * E + b) |>.comp E hLin

private theorem dch_hasDerivAt_cos_aff (a b E : ℝ) :
    HasDerivAt (fun x => Real.cos (a * x + b)) (-(Real.sin (a * E + b) * a)) E := by
  have hLin : HasDerivAt (fun x => a * x + b) a E := by
    simpa using ((hasDerivAt_id E).const_mul a).add_const b
  have h := Real.hasDerivAt_cos (a * E + b) |>.comp E hLin
  refine h.congr_deriv ?_
  ring

private theorem dch_secular3_derivs_at_M (M φ9 : ℝ) :
    let α := (M - φ9) / 2
    let f0' := -2 * Real.sin M * Real.sin α
    let f0'' := -2 * (Real.cos M * Real.sin α + Real.sin M * Real.cos α)
    let gM := Real.cos M * Real.sin α
    let g'M := Real.cos M * Real.cos α + (1 / 2) * Real.sin M * Real.sin α
    dchSecular3 M M φ9 1 = 0 ∧
    HasDerivAt (fun E => dchSecular3 E M φ9 1) f0' M ∧
    HasDerivAt (fun E => deriv (fun x => dchSecular3 x M φ9 1) E) f0'' M ∧
    dchSecularPert3 M M φ9 = gM ∧
    HasDerivAt (fun E => dchSecularPert3 E M φ9) g'M M := by
  dsimp only
  have hF0Eq : (fun E => dchSecular3 E M φ9 1) =
      (fun E => Real.sin ((3 / 2) * E + (-φ9 / 2)) -
        Real.sin ((1 / 2) * E + ((2 * M - φ9) / 2)) -
        Real.sin ((1 / 2) * E + (φ9 / 2)) -
        Real.sin ((1 / 2) * E + ((-2 * M - φ9) / 2))) := by
    funext E
    unfold dchSecular3
    rw [show (3 * E - φ9) / 2 = (3 / 2) * E + (-φ9 / 2) by ring,
      show (E + 2 * M - φ9) / 2 = (1 / 2) * E + ((2 * M - φ9) / 2) by ring,
      show (E + φ9) / 2 = (1 / 2) * E + (φ9 / 2) by ring,
      show (E - 2 * M - φ9) / 2 = (1 / 2) * E + ((-2 * M - φ9) / 2) by ring]
    ring
  have hF0DerivAll : ∀ E : ℝ,
      HasDerivAt (fun x => dchSecular3 x M φ9 1)
        ((3 / 2) * Real.cos ((3 / 2) * E + (-φ9 / 2)) -
         (1 / 2) * Real.cos ((1 / 2) * E + ((2 * M - φ9) / 2)) -
         (1 / 2) * Real.cos ((1 / 2) * E + (φ9 / 2)) -
         (1 / 2) * Real.cos ((1 / 2) * E + ((-2 * M - φ9) / 2))) E := by
    intro E
    rw [hF0Eq]
    have h1 := dch_hasDerivAt_sin_aff (3 / 2) (-φ9 / 2) E
    have h2 := dch_hasDerivAt_sin_aff (1 / 2) ((2 * M - φ9) / 2) E
    have h3 := dch_hasDerivAt_sin_aff (1 / 2) (φ9 / 2) E
    have h4 := dch_hasDerivAt_sin_aff (1 / 2) ((-2 * M - φ9) / 2) E
    exact (((h1.sub h2).sub h3).sub h4).congr_deriv (by ring)
  have hDerivFun : (fun E => deriv (fun x => dchSecular3 x M φ9 1) E) =
      (fun E => (3 / 2) * Real.cos ((3 / 2) * E + (-φ9 / 2)) -
         (1 / 2) * Real.cos ((1 / 2) * E + ((2 * M - φ9) / 2)) -
         (1 / 2) * Real.cos ((1 / 2) * E + (φ9 / 2)) -
         (1 / 2) * Real.cos ((1 / 2) * E + ((-2 * M - φ9) / 2))) := by
    funext E
    exact (hF0DerivAll E).deriv
  have hF0Second :
      HasDerivAt (fun E => deriv (fun x => dchSecular3 x M φ9 1) E)
        (-(9 / 4) * Real.sin ((3 / 2) * M + (-φ9 / 2)) +
          (1 / 4) * Real.sin ((1 / 2) * M + ((2 * M - φ9) / 2)) +
          (1 / 4) * Real.sin ((1 / 2) * M + (φ9 / 2)) +
          (1 / 4) * Real.sin ((1 / 2) * M + ((-2 * M - φ9) / 2))) M := by
    rw [hDerivFun]
    have h1 := (dch_hasDerivAt_cos_aff (3 / 2) (-φ9 / 2) M).const_mul (3 / 2)
    have h2 := (dch_hasDerivAt_cos_aff (1 / 2) ((2 * M - φ9) / 2) M).const_mul (1 / 2)
    have h3 := (dch_hasDerivAt_cos_aff (1 / 2) (φ9 / 2) M).const_mul (1 / 2)
    have h4 := (dch_hasDerivAt_cos_aff (1 / 2) ((-2 * M - φ9) / 2) M).const_mul (1 / 2)
    exact (((h1.sub h2).sub h3).sub h4).congr_deriv (by ring)
  have hGEq : (fun E => dchSecularPert3 E M φ9) =
      (fun E => (1 / 2) * Real.sin ((1 / 2) * E + ((2 * M - φ9) / 2)) +
        (1 / 2) * Real.sin ((1 / 2) * E + (φ9 / 2)) +
        Real.sin ((1 / 2) * E + ((-2 * M - φ9) / 2))) := by
    funext E
    unfold dchSecularPert3
    congr 1
    · congr 1 <;> (congr 1; congr 1; ring)
    · congr 1; ring
  have hGDeriv :
      HasDerivAt (fun E => dchSecularPert3 E M φ9)
        ((1 / 4) * Real.cos ((1 / 2) * M + ((2 * M - φ9) / 2)) +
         (1 / 4) * Real.cos ((1 / 2) * M + (φ9 / 2)) +
         (1 / 2) * Real.cos ((1 / 2) * M + ((-2 * M - φ9) / 2))) M := by
    rw [hGEq]
    have h1 := (dch_hasDerivAt_sin_aff (1 / 2) ((2 * M - φ9) / 2) M).const_mul (1 / 2)
    have h2 := (dch_hasDerivAt_sin_aff (1 / 2) (φ9 / 2) M).const_mul (1 / 2)
    have h3 := dch_hasDerivAt_sin_aff (1 / 2) ((-2 * M - φ9) / 2) M
    exact ((h1.add h2).add h3).congr_deriv (by ring)
  set α : ℝ := (M - φ9) / 2
  have hA1 : (3 / 2) * M + (-φ9 / 2) = M + α := by simp only [α]; ring
  have hA2 : (1 / 2) * M + ((2 * M - φ9) / 2) = M + α := by simp only [α]; ring
  have hA3 : (1 / 2) * M + (φ9 / 2) = M - α := by simp only [α]; ring
  have hA4 : (1 / 2) * M + ((-2 * M - φ9) / 2) = -(M - α) := by simp only [α]; ring
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · rw [dch_char3_factorization]
    simp
  · refine (hF0DerivAll M).congr_deriv ?_
    rw [hA1, hA2, hA3, hA4, Real.cos_neg, Real.cos_add, Real.cos_sub]
    ring
  · refine hF0Second.congr_deriv ?_
    rw [hA1, hA2, hA3, hA4, Real.sin_neg, Real.sin_add, Real.sin_sub]
    ring
  · unfold dchSecularPert3
    have hB1 : (M + 2 * M - φ9) / 2 = M + α := by simp only [α]; ring
    have hB2 : (M + φ9) / 2 = M - α := by simp only [α]; ring
    have hB3 : (M - 2 * M - φ9) / 2 = -(M - α) := by simp only [α]; ring
    rw [hB1, hB2, hB3, Real.sin_neg, Real.sin_add, Real.sin_sub]
    ring
  · refine hGDeriv.congr_deriv ?_
    rw [hA2, hA3, hA4, Real.cos_neg, Real.cos_add, Real.cos_sub]
    ring

/-- Headline Theorem 2 (Bloch-Mode Continuous-Time Equivalence, 1D Bare-`U` Wave Equation &
    `W(F_4)` `3 × 3` Secular Derivation of `C_local(M, φ_9)`):
    (1) Exact Bloch-mode continuous-time Hamiltonian equivalence: on every finite superposition of
    Bloch modes `(k_j, ω_j)`, `t ↦ ∑_j c_j e^{i(k_j · x - t ω_j)}` obeys the exact ODE
    `i ∂_t ψ = ∑_j ω_j c_j e^{i(k_j · x - t ω_j)}` for all `t ∈ ℝ` and matches discrete unitary
    stepping identically at every integer `t = n ∈ ℤ` (note: Lean certifies the exact Bloch-mode
    ODE equivalence rather than an unformalized continuous spatial `-i∇` Sobolev PDE operator).
    (2) Exact 1D bare-`U` functional wave equation `2 cos(E - π/3) = cos(p)` derived from
    `Tr(U_1D(p))` and `det(U_1D(p))`, plus exact `O(p^4)` band-edge continuum cancellation.
    (3) Exact `W(F_4)`-reduced `3 × 3` unitary Bloch walk `dchWalk3x3 M φ_9 s` grounded in the
    `Vibe.Base.D4.root24` shift moments (`|k|^2/4`, `|k|^4/8`), exact determinant equivalence
    `det(e^{i E} I_3 - U_3(M, φ_9, s)) = 0 ↔ dchSecular3 E M φ_9 (cos(s/√2)) = 0`, exact
    derivative-derived perturbation balance (`↔`) uniquely fixing `c_2 = (1/8) cot M` and
    `c_4(M, φ_9)` from `dchSecular3`, closed-form kurtosis `ρ_local(M, φ_9)`, and exact zero
    `O(|k|^4)` Klein-Gordon defect at the finite-`M` magic phase `φ_9*(M)`. -/
theorem thm_dch_exact_continuous_pde_representations :
    (∀ (N : ℕ) (c : Fin N → ℂ) (k : Fin N → Fin 4 → ℝ) (ω : Fin N → ℝ) (x : Fin 4 → ℝ),
      (∀ t : ℝ,
        HasDerivAt (fun τ => dchContField c k ω x τ)
          (-Complex.I * dchEffHamiltonianAction c k ω x t) t ∧
        Complex.I * deriv (fun τ => dchContField c k ω x τ) t =
          dchEffHamiltonianAction c k ω x t) ∧
      (∀ n : ℤ, dchContField c k ω x ((n + 1 : ℤ) : ℝ) = dchDiscreteStep c k ω x n)) ∧
    ((∀ p : ℝ,
        (dchWalk1D p 0 0 + dchWalk1D p 1 1) = phaseC (Real.pi / 3) * (Real.cos p : ℂ) ∧
        (dchWalk1D p).det = phaseC (2 * Real.pi / 3)) ∧
     (∀ E p : ℝ,
        phaseC (2 * E) - phaseC (Real.pi / 3) * (Real.cos p : ℂ) * phaseC E +
          phaseC (2 * Real.pi / 3) = 0 ↔
        2 * Real.cos (E - Real.pi / 3) = Real.cos p) ∧
     (∀ p : ℝ,
        let δ : ℝ := p ^ 2 / (2 * Real.sqrt 3) - p ^ 4 / (12 * Real.sqrt 3)
        (1 - Real.sqrt 3 * δ - (1 / 2) * δ ^ 2) - (1 - p ^ 2 / 2 + p ^ 4 / 24) =
          p ^ 6 / 72 - p ^ 8 / 864)) ∧
    ((∀ k : Fin 4 → ℝ,
        (1 / 24 : ℝ) * (∑ r : Fin 24, (∑ μ : Fin 4, ((root24 r μ : ℝ) / Real.sqrt 2) * k μ) ^ 2) =
          (1 / 4) * (∑ μ : Fin 4, k μ ^ 2) ∧
        (1 / 24 : ℝ) * (∑ r : Fin 24, (∑ μ : Fin 4, ((root24 r μ : ℝ) / Real.sqrt 2) * k μ) ^ 4) =
          (1 / 8) * (∑ μ : Fin 4, k μ ^ 2) ^ 2) ∧
     (∀ M φ9 s : ℝ, dchWalk3x3 M φ9 s * (dchWalk3x3 M φ9 s).conjTranspose = 1) ∧
     (∀ E M φ9 s : ℝ,
        (phaseC E • (1 : Matrix (Fin 3) (Fin 3) ℂ) - dchWalk3x3 M φ9 s).det = 0 ↔
        dchSecular3 E M φ9 (Real.cos (s / Real.sqrt 2)) = 0) ∧
     (∀ M φ9 : ℝ, Real.sin M ≠ 0 → Real.cos M ≠ 0 → Real.sin ((M - φ9) / 2) ≠ 0 →
        let f0' := deriv (fun x => dchSecular3 x M φ9 1) M
        let f0'' := deriv (fun E => deriv (fun x => dchSecular3 x M φ9 1) E) M
        let gM := dchSecularPert3 M M φ9
        let g'M := deriv (fun E => dchSecularPert3 E M φ9) M
        (∀ c2 : ℝ, f0' * c2 + (1 / 4) * gM = 0 ↔ c2 = dchC2 M) ∧
        (∀ c4 : ℝ,
          f0' * c4 + (1 / 2) * f0'' * (dchC2 M) ^ 2 + (1 / 4) * g'M * dchC2 M - (1 / 96) * gM = 0 ↔
          c4 = dchC4 M φ9) ∧
        -2 * M * dchC4 M φ9 / (dchC2 M) ^ 2 = dchRhoLocal M φ9 ∧
        (∀ s : ℝ,
          (M + dchC2 M * s ^ 2 + dchC4 M φ9 * s ^ 4) ^ 2 =
            M ^ 2 + dchSpeedSq M * s ^ 2 +
            (dchC2 M) ^ 2 * (1 - dchRhoLocal M φ9) * s ^ 4 +
            2 * dchC2 M * dchC4 M φ9 * s ^ 6 + (dchC4 M φ9) ^ 2 * s ^ 8)) ∧
     (∀ M φ9 : ℝ, M ≠ 0 → Real.sin M ≠ 0 → Real.cos M ≠ 0 → Real.sin ((M - φ9) / 2) ≠ 0 →
        Real.cos ((M - φ9) / 2) / Real.sin ((M - φ9) / 2) =
          Real.cos M / Real.sin M - (1 / 3) * (Real.sin M / Real.cos M) - 1 / M →
        dchRhoLocal M φ9 = 1 ∧
        (∀ a m kNorm : ℝ, a ≠ 0 → M = a * m →
          (M + dchC2 M * (a * kNorm) ^ 2 + dchC4 M φ9 * (a * kNorm) ^ 4) ^ 2 / a ^ 2 =
            m ^ 2 + dchSpeedSq M * kNorm ^ 2 +
            (2 * dchC2 M * dchC4 M φ9 * a ^ 4) * kNorm ^ 6 +
            ((dchC4 M φ9) ^ 2 * a ^ 6) * kNorm ^ 8))) := by
  refine ⟨fun N c k ω x => ⟨fun t => dch_contField_pde c k ω x t,
      fun n => dch_contField_discrete_exact c k ω x n⟩,
    ⟨dch_walk1D_trace_det, dch_bare1D_dispersion_iff, ?_⟩,
    ⟨dch_root24_unit_shift_moments, dch_walk3x3_unitary, ?_, ?_, ?_⟩⟩
  · intro p
    dsimp only
    have h3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
    have h3ne : Real.sqrt 3 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num))
    have hLin : Real.sqrt 3 * (p ^ 2 / (2 * Real.sqrt 3) - p ^ 4 / (12 * Real.sqrt 3)) =
        p ^ 2 / 2 - p ^ 4 / 12 := by
      field_simp [h3ne]
    have hQuad : (p ^ 2 / (2 * Real.sqrt 3) - p ^ 4 / (12 * Real.sqrt 3)) ^ 2 =
        (p ^ 2 / 2 - p ^ 4 / 12) ^ 2 / 3 := by
      have hFac : p ^ 2 / (2 * Real.sqrt 3) - p ^ 4 / (12 * Real.sqrt 3) =
          (p ^ 2 / 2 - p ^ 4 / 12) / Real.sqrt 3 := by ring
      rw [hFac, div_pow, h3]
    rw [hLin, hQuad]
    ring
  · intro E M φ9 s
    rw [dch_walk3x3_det_secular]
    have h2I : (2 : ℂ) * Complex.I ≠ 0 := mul_ne_zero (by norm_num) Complex.I_ne_zero
    have hPh : phaseC ((3 * E + φ9) / 2) ≠ 0 := by
      intro h0
      have h1 := phaseC_mul_neg ((3 * E + φ9) / 2)
      rw [h0, zero_mul] at h1
      exact zero_ne_one h1
    have hPre : (2 * Complex.I) * phaseC ((3 * E + φ9) / 2) ≠ 0 := mul_ne_zero h2I hPh
    rw [mul_eq_zero]
    constructor
    · intro h
      rcases h with h0 | h0
      · exact absurd h0 hPre
      · exact Complex.ofReal_eq_zero.mp h0
    · intro h
      right
      rw [h, Complex.ofReal_zero]
  · intro M φ9 hs hc hsp
    dsimp only
    obtain ⟨_, hD1, hD2, hGM, hDG⟩ := dch_secular3_derivs_at_M M φ9
    have hf0' : deriv (fun x => dchSecular3 x M φ9 1) M =
        -2 * Real.sin M * Real.sin ((M - φ9) / 2) := hD1.deriv
    have hf0'' : deriv (fun E => deriv (fun x => dchSecular3 x M φ9 1) E) M =
        -2 * (Real.cos M * Real.sin ((M - φ9) / 2) + Real.sin M * Real.cos ((M - φ9) / 2)) :=
      hD2.deriv
    have hg'M : deriv (fun E => dchSecularPert3 E M φ9) M =
        Real.cos M * Real.cos ((M - φ9) / 2) + (1 / 2) * Real.sin M * Real.sin ((M - φ9) / 2) :=
      hDG.deriv
    have hDenF0' : -2 * Real.sin M * Real.sin ((M - φ9) / 2) ≠ 0 :=
      mul_ne_zero (mul_ne_zero (by norm_num) hs) hsp
    have hC2Iff : ∀ c2 : ℝ,
        deriv (fun x => dchSecular3 x M φ9 1) M * c2 + (1 / 4) * dchSecularPert3 M M φ9 = 0 ↔
        c2 = dchC2 M := by
      intro c2
      rw [hf0', hGM]
      unfold dchC2
      constructor
      · intro hEq
        have hEq2 : (-2 * Real.sin M * Real.sin ((M - φ9) / 2)) *
            (c2 - (1 / 8) * (Real.cos M / Real.sin M)) = 0 := by
          field_simp [hs] at hEq ⊢
          linarith
        rcases mul_eq_zero.mp hEq2 with h0 | h0
        · exact absurd h0 hDenF0'
        · linarith
      · intro hc2
        rw [hc2]
        field_simp [hs]
        ring
    have hC4Iff : ∀ c4 : ℝ,
        deriv (fun x => dchSecular3 x M φ9 1) M * c4 +
          (1 / 2) * deriv (fun E => deriv (fun x => dchSecular3 x M φ9 1) E) M * (dchC2 M) ^ 2 +
          (1 / 4) * deriv (fun E => dchSecularPert3 E M φ9) M * dchC2 M -
          (1 / 96) * dchSecularPert3 M M φ9 = 0 ↔
        c4 = dchC4 M φ9 := by
      intro c4
      rw [hf0', hf0'', hg'M, hGM]
      unfold dchC2 dchC4
      constructor
      · intro hEq
        have hEq2 :
            (-2 * Real.sin M * Real.sin ((M - φ9) / 2)) *
              (c4 - (-(1 / 192) * (Real.cos M / Real.sin M) +
                (1 / 128) * (Real.cos M / Real.sin M) ^ 2 *
                  (Real.cos ((M - φ9) / 2) / Real.sin ((M - φ9) / 2) +
                   Real.sin M / Real.cos M - Real.cos M / Real.sin M))) = 0 := by
          have hDiff :
              (-2 * Real.sin M * Real.sin ((M - φ9) / 2)) *
                (-(1 / 192) * (Real.cos M / Real.sin M) +
                 (1 / 128) * (Real.cos M / Real.sin M) ^ 2 *
                   (Real.cos ((M - φ9) / 2) / Real.sin ((M - φ9) / 2) +
                    Real.sin M / Real.cos M - Real.cos M / Real.sin M)) +
              (1 / 2) * (-2 * (Real.cos M * Real.sin ((M - φ9) / 2) +
                               Real.sin M * Real.cos ((M - φ9) / 2))) *
                ((1 / 8) * (Real.cos M / Real.sin M)) ^ 2 +
              (1 / 4) * (Real.cos M * Real.cos ((M - φ9) / 2) +
                         (1 / 2) * Real.sin M * Real.sin ((M - φ9) / 2)) *
                ((1 / 8) * (Real.cos M / Real.sin M)) -
              (1 / 96) * (Real.cos M * Real.sin ((M - φ9) / 2)) = 0 := by
            field_simp [hs, hc, hsp]
            ring
          linarith
        rcases mul_eq_zero.mp hEq2 with h0 | h0
        · exact absurd h0 hDenF0'
        · linarith
      · intro hc4
        rw [hc4]
        field_simp [hs, hc, hsp]
        ring
    have hRho : -2 * M * dchC4 M φ9 / (dchC2 M) ^ 2 = dchRhoLocal M φ9 := by
      unfold dchC4 dchC2 dchRhoLocal
      field_simp [hs, hc, hsp]
      ring
    refine ⟨hC2Iff, hC4Iff, hRho, fun s => ?_⟩
    have hc2ne : dchC2 M ≠ 0 := by
      unfold dchC2
      exact mul_ne_zero (by norm_num) (div_ne_zero hc hs)
    have h2Mc4 : 2 * M * dchC4 M φ9 = -dchRhoLocal M φ9 * (dchC2 M) ^ 2 := by
      have hEq := congrArg (fun x => x * (dchC2 M) ^ 2) hRho
      have hSqNe : (dchC2 M) ^ 2 ≠ 0 := pow_ne_zero 2 hc2ne
      field_simp [hSqNe] at hEq
      linarith
    have hSp : 2 * M * dchC2 M = dchSpeedSq M := by
      unfold dchC2 dchSpeedSq
      ring
    calc (M + dchC2 M * s ^ 2 + dchC4 M φ9 * s ^ 4) ^ 2
        = M ^ 2 + (2 * M * dchC2 M) * s ^ 2 +
          ((dchC2 M) ^ 2 + 2 * M * dchC4 M φ9) * s ^ 4 +
          2 * dchC2 M * dchC4 M φ9 * s ^ 6 + (dchC4 M φ9) ^ 2 * s ^ 8 := by ring
      _ = M ^ 2 + dchSpeedSq M * s ^ 2 +
          (dchC2 M) ^ 2 * (1 - dchRhoLocal M φ9) * s ^ 4 +
          2 * dchC2 M * dchC4 M φ9 * s ^ 6 + (dchC4 M φ9) ^ 2 * s ^ 8 := by
            rw [hSp, h2Mc4]; ring
  · intro M φ9 hM hs hc hsp hMagic
    have hRho1 : dchRhoLocal M φ9 = 1 := by
      unfold dchRhoLocal
      rw [hMagic]
      field_simp [hM, hs, hc]
      ring
    refine ⟨hRho1, fun a m kNorm ha hMam => ?_⟩
    have hRho : -2 * M * dchC4 M φ9 / (dchC2 M) ^ 2 = dchRhoLocal M φ9 := by
      unfold dchC4 dchC2 dchRhoLocal
      field_simp [hs, hc, hsp]
      ring
    have hc2ne : dchC2 M ≠ 0 := by
      unfold dchC2
      exact mul_ne_zero (by norm_num) (div_ne_zero hc hs)
    have h2Mc4 : 2 * M * dchC4 M φ9 = -(dchC2 M) ^ 2 := by
      rw [hRho1] at hRho
      have hSqNe : (dchC2 M) ^ 2 ≠ 0 := pow_ne_zero 2 hc2ne
      have hEq := congrArg (fun x => x * (dchC2 M) ^ 2) hRho
      field_simp [hSqNe] at hEq
      linarith
    have hSp : 2 * M * dchC2 M = dchSpeedSq M := by
      unfold dchC2 dchSpeedSq
      ring
    have hNum :
        (M + dchC2 M * (a * kNorm) ^ 2 + dchC4 M φ9 * (a * kNorm) ^ 4) ^ 2 =
          M ^ 2 + dchSpeedSq M * (a * kNorm) ^ 2 +
          2 * dchC2 M * dchC4 M φ9 * (a * kNorm) ^ 6 +
          (dchC4 M φ9) ^ 2 * (a * kNorm) ^ 8 := by
      calc (M + dchC2 M * (a * kNorm) ^ 2 + dchC4 M φ9 * (a * kNorm) ^ 4) ^ 2
          = M ^ 2 + (2 * M * dchC2 M) * (a * kNorm) ^ 2 +
            ((dchC2 M) ^ 2 + 2 * M * dchC4 M φ9) * (a * kNorm) ^ 4 +
            2 * dchC2 M * dchC4 M φ9 * (a * kNorm) ^ 6 +
            (dchC4 M φ9) ^ 2 * (a * kNorm) ^ 8 := by ring
        _ = M ^ 2 + dchSpeedSq M * (a * kNorm) ^ 2 +
            2 * dchC2 M * dchC4 M φ9 * (a * kNorm) ^ 6 +
            (dchC4 M φ9) ^ 2 * (a * kNorm) ^ 8 := by rw [hSp, h2Mc4]; ring
    rw [hNum, hMam]
    field_simp [ha]


/-! ## Section 3: Exact 4D `D4Q24` / `D4Q25` Root-Moment & Chapman-Enskog Tensor Contractions -/

/-- Exact `D4Q24` equilibrium distribution on the 24 `D_4` root velocities (`w_a = 1/24`,
    `c_s^2 = 1/2`). Without a rest particle, its 2nd moment carries the exact `O(Ma^2)` isotropic
    pressure distortion `(1 - (1/2) ∑_α u_α^2)` proved below. -/
noncomputable def dchFeq24 (ρ : ℝ) (u : Fin 4 → ℝ) (r : Fin 24) : ℝ :=
  let ru := ∑ α : Fin 4, (root24 r α : ℝ) * u α
  let u2 := ∑ α : Fin 4, u α ^ 2
  (ρ / 24) * (1 + 2 * ru + 3 * ru ^ 2 - (3 / 2) * u2)

/-- Exact `D4Q25` rest-velocity equilibrium weight (`w_0 = 1/3`, `c_s^2 = 1/3`, zero pressure shift). -/
noncomputable def dchFeq25Rest (ρ : ℝ) (u : Fin 4 → ℝ) : ℝ :=
  (ρ / 3) * (1 - (3 / 2) * (∑ α : Fin 4, u α ^ 2))

/-- Exact `D4Q25` root-velocity equilibrium distribution (`w_a = 1/36`, `c_s^2 = 1/3`), achieving
    distortion-free 4D Euler stress closure `(1/3) ρ δ_{μν} + ρ u_μ u_ν`. -/
noncomputable def dchFeq25Root (ρ : ℝ) (u : Fin 4 → ℝ) (r : Fin 24) : ℝ :=
  let ru := ∑ α : Fin 4, (root24 r α : ℝ) * u α
  let u2 := ∑ α : Fin 4, u α ^ 2
  (ρ / 36) * (1 + 3 * ru + (9 / 2) * ru ^ 2 - (3 / 2) * u2)

/-- Exact `root24` 4th-moment Chapman-Enskog tensor contraction operator acting on an arbitrary
    velocity-gradient / momentum-gradient matrix `G α β`. -/
noncomputable def dchNonEqStress24 (G : Fin 4 → Fin 4 → ℝ) (μ ν : Fin 4) : ℝ :=
  -(1 / 2) * deltaR μ ν * (∑ α : Fin 4, G α α) +
  (1 / 12) * ∑ r : Fin 24,
    (root24 r μ : ℝ) * (root24 r ν : ℝ) *
      (∑ α : Fin 4, ∑ β : Fin 4, (root24 r α : ℝ) * (root24 r β : ℝ) * G α β)

/-- Exact continuum 4D traceless `SO(4)`-isotropic viscous stress algebraic form
    `σ_{μν} = ν (G_{μν} + G_{νμ} - (1/2) δ_{μν} G_{αα})`. -/
noncomputable def dchNavierStokesStress4D (νVisc : ℝ) (G : Fin 4 → Fin 4 → ℝ) (μ ν : Fin 4) : ℝ :=
  νVisc * (G μ ν + G ν μ - (1 / 2) * deltaR μ ν * (∑ α : Fin 4, G α α))

private theorem dch_sum_deltaR_mul (f : Fin 4 → ℝ) (i : Fin 4) :
    (∑ j : Fin 4, deltaR i j * f j) = f i := by
  rw [Finset.sum_eq_single i]
  · simp [deltaR]
  · intro j _ hji
    simp [deltaR, Ne.symm hji]
  · intro h
    exact absurd (Finset.mem_univ i) h

private theorem dch_root24_sum_lin {R : Type*} [CommRing R] (u : Fin 4 → R) :
    (∑ r : Fin 24, ∑ α : Fin 4, (root24 r α : R) * u α) = 0 := by
  rw [Finset.sum_comm]
  refine Finset.sum_eq_zero fun α _ => ?_
  rw [← Finset.sum_mul]
  have h1 : (∑ r : Fin 24, (root24 r α : R)) = 0 := by
    have hz := congrArg (Int.cast : ℤ → R) (root24_moment1 α)
    simpa only [Int.cast_sum, Int.cast_zero] using hz
  rw [h1, zero_mul]

private theorem dch_root24_sum_vec_lin (μ : Fin 4) (u : Fin 4 → ℝ) :
    (∑ r : Fin 24, (root24 r μ : ℝ) * (∑ α : Fin 4, (root24 r α : ℝ) * u α)) = 12 * u μ := by
  simp_rw [Finset.mul_sum]
  rw [Finset.sum_comm]
  have hCast : ∀ α : Fin 4,
      (∑ r : Fin 24, (root24 r μ : ℝ) * ((root24 r α : ℝ) * u α)) =
        (12 * deltaR μ α) * u α := by
    intro α
    have hMul : (∑ r : Fin 24, (root24 r μ : ℝ) * ((root24 r α : ℝ) * u α)) =
        (∑ r : Fin 24, (root24 r μ : ℝ) * (root24 r α : ℝ)) * u α := by
      rw [Finset.sum_mul]
      refine Finset.sum_congr rfl fun r _ => by ring
    rw [hMul]
    have hz := congrArg (Int.cast : ℤ → ℝ) (root24_moment2 μ α)
    simp only [Int.cast_sum, Int.cast_mul, Int.cast_ofNat, deltaZ_cast] at hz
    rw [hz]
  simp_rw [hCast]
  calc (∑ α : Fin 4, (12 * deltaR μ α) * u α)
      = 12 * ∑ α : Fin 4, deltaR μ α * u α := by
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl fun α _ => by ring
    _ = 12 * u μ := by rw [dch_sum_deltaR_mul]

private theorem dch_root24_sum_vec_sq (μ : Fin 4) (u : Fin 4 → ℝ) :
    (∑ r : Fin 24, (root24 r μ : ℝ) * (∑ α : Fin 4, (root24 r α : ℝ) * u α) ^ 2) = 0 := by
  have hExp : ∀ r : Fin 24,
      (root24 r μ : ℝ) * (∑ α : Fin 4, (root24 r α : ℝ) * u α) ^ 2 =
        ∑ α : Fin 4, ∑ β : Fin 4,
          ((root24 r μ : ℝ) * (root24 r α : ℝ) * (root24 r β : ℝ)) * (u α * u β) := by
    intro r
    rw [sq, Finset.sum_mul, Finset.mul_sum]
    refine Finset.sum_congr rfl fun α _ => ?_
    rw [Finset.mul_sum, Finset.mul_sum]
    refine Finset.sum_congr rfl fun β _ => by ring
  simp_rw [hExp]
  rw [Finset.sum_comm]
  refine Finset.sum_eq_zero fun α _ => ?_
  rw [Finset.sum_comm]
  refine Finset.sum_eq_zero fun β _ => ?_
  rw [← Finset.sum_mul]
  have hz := congrArg (Int.cast : ℤ → ℝ) (root24_moment3 μ α β)
  simp only [Int.cast_sum, Int.cast_mul, Int.cast_zero] at hz
  rw [hz, zero_mul]

private theorem dch_root24_sum_mat_contract (μ ν : Fin 4) (G : Fin 4 → Fin 4 → ℝ) :
    (∑ r : Fin 24, (root24 r μ : ℝ) * (root24 r ν : ℝ) *
      (∑ α : Fin 4, ∑ β : Fin 4, (root24 r α : ℝ) * (root24 r β : ℝ) * G α β)) =
    4 * (deltaR μ ν * (∑ α : Fin 4, G α α) + G μ ν + G ν μ) := by
  have hExp : ∀ r : Fin 24,
      (root24 r μ : ℝ) * (root24 r ν : ℝ) *
        (∑ α : Fin 4, ∑ β : Fin 4, (root24 r α : ℝ) * (root24 r β : ℝ) * G α β) =
      ∑ α : Fin 4, ∑ β : Fin 4,
        ((root24 r μ : ℝ) * (root24 r ν : ℝ) * (root24 r α : ℝ) * (root24 r β : ℝ)) * G α β := by
    intro r
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun α _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun β _ => by ring
  simp_rw [hExp]
  rw [Finset.sum_comm]
  have hSwap :
      (∑ α : Fin 4, ∑ r : Fin 24, ∑ β : Fin 4,
        ((root24 r μ : ℝ) * (root24 r ν : ℝ) * (root24 r α : ℝ) * (root24 r β : ℝ)) * G α β) =
      ∑ α : Fin 4, ∑ β : Fin 4,
        (∑ r : Fin 24, (root24 r μ : ℝ) * (root24 r ν : ℝ) * (root24 r α : ℝ) * (root24 r β : ℝ)) *
          G α β := by
    refine Finset.sum_congr rfl fun α _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun β _ => by rw [Finset.sum_mul]
  rw [hSwap]
  have hCast : ∀ α β : Fin 4,
      (∑ r : Fin 24, (root24 r μ : ℝ) * (root24 r ν : ℝ) * (root24 r α : ℝ) * (root24 r β : ℝ)) =
        4 * (deltaR μ ν * deltaR α β + deltaR μ α * deltaR ν β + deltaR μ β * deltaR ν α) := by
    intro α β
    have hz := congrArg (Int.cast : ℤ → ℝ) (root24_moment4 μ ν α β)
    simp only [Int.cast_sum, Int.cast_mul, Int.cast_add, Int.cast_ofNat, deltaZ_cast] at hz
    exact hz
  simp_rw [hCast]
  have hSplit :
      (∑ α : Fin 4, ∑ β : Fin 4,
        (4 * (deltaR μ ν * deltaR α β + deltaR μ α * deltaR ν β + deltaR μ β * deltaR ν α)) *
          G α β) =
      4 * ((∑ α : Fin 4, ∑ β : Fin 4, (deltaR μ ν * deltaR α β) * G α β) +
           (∑ α : Fin 4, ∑ β : Fin 4, (deltaR μ α * deltaR ν β) * G α β) +
           (∑ α : Fin 4, ∑ β : Fin 4, (deltaR μ β * deltaR ν α) * G α β)) := by
    have hIn : ∀ α β : Fin 4,
        (4 * (deltaR μ ν * deltaR α β + deltaR μ α * deltaR ν β + deltaR μ β * deltaR ν α)) *
          G α β =
        4 * ((deltaR μ ν * deltaR α β) * G α β + (deltaR μ α * deltaR ν β) * G α β +
             (deltaR μ β * deltaR ν α) * G α β) := by
      intro α β; ring
    simp_rw [hIn, ← Finset.mul_sum, Finset.sum_add_distrib]
  have hT1 : (∑ α : Fin 4, ∑ β : Fin 4, (deltaR μ ν * deltaR α β) * G α β) =
      deltaR μ ν * ∑ α : Fin 4, G α α := by
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun α _ => ?_
    calc (∑ β : Fin 4, (deltaR μ ν * deltaR α β) * G α β)
        = deltaR μ ν * ∑ β : Fin 4, deltaR α β * G α β := by
            rw [Finset.mul_sum]
            refine Finset.sum_congr rfl fun β _ => by ring
      _ = deltaR μ ν * G α α := by rw [dch_sum_deltaR_mul]
  have hT2 : (∑ α : Fin 4, ∑ β : Fin 4, (deltaR μ α * deltaR ν β) * G α β) = G μ ν := by
    have hInner : ∀ α : Fin 4,
        (∑ β : Fin 4, (deltaR μ α * deltaR ν β) * G α β) = deltaR μ α * G α ν := by
      intro α
      calc (∑ β : Fin 4, (deltaR μ α * deltaR ν β) * G α β)
          = deltaR μ α * ∑ β : Fin 4, deltaR ν β * G α β := by
              rw [Finset.mul_sum]
              refine Finset.sum_congr rfl fun β _ => by ring
        _ = deltaR μ α * G α ν := by rw [dch_sum_deltaR_mul]
    simp_rw [hInner]
    exact dch_sum_deltaR_mul (fun α => G α ν) μ
  have hT3 : (∑ α : Fin 4, ∑ β : Fin 4, (deltaR μ β * deltaR ν α) * G α β) = G ν μ := by
    have hInner : ∀ α : Fin 4,
        (∑ β : Fin 4, (deltaR μ β * deltaR ν α) * G α β) = deltaR ν α * G α μ := by
      intro α
      calc (∑ β : Fin 4, (deltaR μ β * deltaR ν α) * G α β)
          = deltaR ν α * ∑ β : Fin 4, deltaR μ β * G α β := by
              rw [Finset.mul_sum]
              refine Finset.sum_congr rfl fun β _ => by ring
        _ = deltaR ν α * G α μ := by rw [dch_sum_deltaR_mul]
    simp_rw [hInner]
    exact dch_sum_deltaR_mul (fun α => G α μ) ν
  rw [hSplit, hT1, hT2, hT3]

private theorem dch_sum_linear_comb (w a b : Fin 24 → ℝ) (s c1 c2 c3 : ℝ) :
    (∑ r : Fin 24, w r * (s * (1 + c1 * a r + c2 * b r - c3))) =
    s * ((∑ r : Fin 24, w r) + c1 * (∑ r : Fin 24, w r * a r) +
         c2 * (∑ r : Fin 24, w r * b r) - c3 * (∑ r : Fin 24, w r)) := by
  have hStep : ∀ r : Fin 24,
      w r * (s * (1 + c1 * a r + c2 * b r - c3)) =
      s * (w r + c1 * (w r * a r) + c2 * (w r * b r) - c3 * w r) := fun r => by ring
  simp_rw [hStep]
  rw [← Finset.mul_sum, Finset.sum_sub_distrib, Finset.sum_add_distrib, Finset.sum_add_distrib,
    ← Finset.mul_sum, ← Finset.mul_sum, ← Finset.mul_sum]

/-- Headline Theorem 3 (Exact 4D `D4Q24` / `D4Q25` Moment Tensors & Chapman-Enskog Contractions):
    Proves all exact rational 0th through 4th-order `D4Q24` root-moment tensors (and `ℤ^4` `D4Q8`
    4th-order anisotropy failure), proves exact 4D equilibrium moments showing that rest-free
    `D4Q24` (`c_s^2 = 1/2`) carries the exact `O(Ma^2)` isotropic pressure distortion
    `(1 - (1/2) ∑_α u_α^2)` whereas `D4Q25` (rest weight `1/3`, `c_s^2 = 1/3`) achieves exact
    distortion-free 4D Euler stress closure `(1/3) ρ δ_{μν} + ρ u_μ u_ν`, and proves the exact
    `root24` 4th-moment Chapman-Enskog tensor contraction identity yielding the traceless
    `SO(4)`-isotropic 4D viscous stress algebraic form
    `σ_{μν} = ν (G_{μν} + G_{νμ} - (1/2) δ_{μν} G_{αα})` with zero bulk viscosity (full
    space-time kinetic BGK Boltzmann evolution is verified numerically in `test/verify/`). -/
theorem thm_dch_d4q24_isotropic_navier_stokes :
    ((∑ _r : Fin 24, (1 : ℚ)) = 24 ∧
     (∀ μ : Fin 4, (∑ r : Fin 24, (root24 r μ : ℚ)) = 0) ∧
     (∀ μ ν : Fin 4, (∑ r : Fin 24, (root24 r μ : ℚ) * (root24 r ν : ℚ)) = 12 * (deltaZ μ ν : ℚ)) ∧
     (∀ μ ν ρ : Fin 4,
        (∑ r : Fin 24, (root24 r μ : ℚ) * (root24 r ν : ℚ) * (root24 r ρ : ℚ)) = 0) ∧
     (∀ μ ν ρ σ : Fin 4,
        (∑ r : Fin 24,
          (root24 r μ : ℚ) * (root24 r ν : ℚ) * (root24 r ρ : ℚ) * (root24 r σ : ℚ)) =
        4 * ((deltaZ μ ν : ℚ) * (deltaZ ρ σ : ℚ) +
             (deltaZ μ ρ : ℚ) * (deltaZ ν σ : ℚ) +
             (deltaZ μ σ : ℚ) * (deltaZ ν ρ : ℚ))) ∧
     ((∑ i : Fin 8, (z4Neighbor i 0 : ℚ) ^ 4) = 2 ∧
      3 * (∑ i : Fin 8, (z4Neighbor i 0 : ℚ) ^ 2 * (z4Neighbor i 1 : ℚ) ^ 2) = 0)) ∧
    (∀ (ρ : ℝ) (u : Fin 4 → ℝ),
      (∑ r : Fin 24, dchFeq24 ρ u r) = ρ ∧
      (∀ μ : Fin 4, (∑ r : Fin 24, (root24 r μ : ℝ) * dchFeq24 ρ u r) = ρ * u μ) ∧
      (∀ μ ν : Fin 4,
        (∑ r : Fin 24, (root24 r μ : ℝ) * (root24 r ν : ℝ) * dchFeq24 ρ u r) =
          (1 / 2) * ρ * (1 - (1 / 2) * (∑ α : Fin 4, u α ^ 2)) * deltaR μ ν + ρ * u μ * u ν) ∧
      (dchFeq25Rest ρ u + ∑ r : Fin 24, dchFeq25Root ρ u r = ρ) ∧
      (∀ μ ν : Fin 4,
        (∑ r : Fin 24, (root24 r μ : ℝ) * (root24 r ν : ℝ) * dchFeq25Root ρ u r) =
          (1 / 3) * ρ * deltaR μ ν + ρ * u μ * u ν)) ∧
    (∀ (τ : ℝ) (G : Fin 4 → Fin 4 → ℝ),
      let νVisc : ℝ := (τ - 1 / 2) / 3
      (∀ μ ν : Fin 4, (τ - 1 / 2) * dchNonEqStress24 G μ ν = dchNavierStokesStress4D νVisc G μ ν) ∧
      (∑ μ : Fin 4, dchNavierStokesStress4D νVisc G μ μ) = 0) := by
  refine ⟨⟨by norm_num, ?_, ?_, ?_, ?_, ?_⟩, ?_, ?_⟩
  · intro μ
    have hz := congrArg (Int.cast : ℤ → ℚ) (root24_moment1 μ)
    simpa only [Int.cast_sum, Int.cast_zero] using hz
  · intro μ ν
    have hz := congrArg (Int.cast : ℤ → ℚ) (root24_moment2 μ ν)
    simpa only [Int.cast_sum, Int.cast_mul, Int.cast_ofNat] using hz
  · intro μ ν ρ
    have hz := congrArg (Int.cast : ℤ → ℚ) (root24_moment3 μ ν ρ)
    simpa only [Int.cast_sum, Int.cast_mul, Int.cast_zero] using hz
  · intro μ ν ρ σ
    have hz := congrArg (Int.cast : ℤ → ℚ) (root24_moment4 μ ν ρ σ)
    simpa only [Int.cast_sum, Int.cast_mul, Int.cast_add, Int.cast_ofNat] using hz
  · constructor
    · simp [Fin.sum_univ_eight, z4Neighbor]; norm_num
    · simp [Fin.sum_univ_eight, z4Neighbor]
  · intro ρ u
    have hM0 : (∑ _r : Fin 24, (1 : ℝ)) = 24 := by norm_num
    have hM1 : (∑ r : Fin 24, ∑ α : Fin 4, (root24 r α : ℝ) * u α) = 0 := dch_root24_sum_lin u
    have hM2 : (∑ r : Fin 24, (∑ α : Fin 4, (root24 r α : ℝ) * u α) ^ 2) =
        12 * ∑ α : Fin 4, u α ^ 2 := root24_sum_dot_sq u
    have hD2 : ∀ μ ν : Fin 4,
        (∑ r : Fin 24, (root24 r μ : ℝ) * (root24 r ν : ℝ)) = 12 * deltaR μ ν := by
      intro μ ν
      have hz := congrArg (Int.cast : ℤ → ℝ) (root24_moment2 μ ν)
      simpa only [Int.cast_sum, Int.cast_mul, Int.cast_ofNat, deltaZ_cast] using hz
    have hD3 : ∀ μ ν : Fin 4,
        (∑ r : Fin 24, (root24 r μ : ℝ) * (root24 r ν : ℝ) *
          (∑ α : Fin 4, (root24 r α : ℝ) * u α)) = 0 := by
      intro μ ν
      simp_rw [Finset.mul_sum]
      rw [Finset.sum_comm]
      refine Finset.sum_eq_zero fun α _ => ?_
      have hFac :
          (∑ r : Fin 24, (root24 r μ : ℝ) * (root24 r ν : ℝ) * ((root24 r α : ℝ) * u α)) =
            (∑ r : Fin 24, (root24 r μ : ℝ) * (root24 r ν : ℝ) * (root24 r α : ℝ)) * u α := by
        rw [Finset.sum_mul]
        refine Finset.sum_congr rfl fun r _ => by ring
      rw [hFac]
      have hz := congrArg (Int.cast : ℤ → ℝ) (root24_moment3 μ ν α)
      simp only [Int.cast_sum, Int.cast_mul, Int.cast_zero] at hz
      rw [hz, zero_mul]
    have hD4 : ∀ μ ν : Fin 4,
        (∑ r : Fin 24, (root24 r μ : ℝ) * (root24 r ν : ℝ) *
          (∑ α : Fin 4, (root24 r α : ℝ) * u α) ^ 2) =
        4 * (deltaR μ ν * (∑ α : Fin 4, u α ^ 2) + 2 * (u μ * u ν)) := by
      intro μ ν
      have hSq : ∀ r : Fin 24,
          (∑ α : Fin 4, (root24 r α : ℝ) * u α) ^ 2 =
            ∑ α : Fin 4, ∑ β : Fin 4, (root24 r α : ℝ) * (root24 r β : ℝ) * (u α * u β) := by
        intro r
        rw [sq, Finset.sum_mul]
        refine Finset.sum_congr rfl fun α _ => ?_
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun β _ => by ring
      simp_rw [hSq]
      rw [dch_root24_sum_mat_contract μ ν (fun α β => u α * u β)]
      have hSqDiag : (∑ α : Fin 4, u α * u α) = ∑ α : Fin 4, u α ^ 2 :=
        Finset.sum_congr rfl fun α _ => (sq (u α)).symm
      rw [hSqDiag]
      ring
    refine ⟨?_, ?_, ?_, ?_, ?_⟩
    · unfold dchFeq24
      dsimp only
      rw [← Finset.mul_sum]
      simp only [Finset.sum_sub_distrib, Finset.sum_add_distrib, ← Finset.mul_sum,
        Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul, hM1, hM2]
      push_cast
      ring
    · intro μ
      unfold dchFeq24
      dsimp only
      rw [dch_sum_linear_comb
        (fun r => (root24 r μ : ℝ))
        (fun r => ∑ α : Fin 4, (root24 r α : ℝ) * u α)
        (fun r => (∑ α : Fin 4, (root24 r α : ℝ) * u α) ^ 2)
        (ρ / 24) 2 3 ((3 / 2) * ∑ α : Fin 4, u α ^ 2)]
      have h1 : (∑ r : Fin 24, (root24 r μ : ℝ)) = 0 := by
        have hz := congrArg (Int.cast : ℤ → ℝ) (root24_moment1 μ)
        simpa only [Int.cast_sum, Int.cast_zero] using hz
      rw [h1, dch_root24_sum_vec_lin μ u, dch_root24_sum_vec_sq μ u]
      ring
    · intro μ ν
      unfold dchFeq24
      dsimp only
      rw [dch_sum_linear_comb
        (fun r => (root24 r μ : ℝ) * (root24 r ν : ℝ))
        (fun r => ∑ α : Fin 4, (root24 r α : ℝ) * u α)
        (fun r => (∑ α : Fin 4, (root24 r α : ℝ) * u α) ^ 2)
        (ρ / 24) 2 3 ((3 / 2) * ∑ α : Fin 4, u α ^ 2)]
      rw [hD2 μ ν, hD3 μ ν, hD4 μ ν]
      ring
    · unfold dchFeq25Rest dchFeq25Root
      dsimp only
      rw [← Finset.mul_sum]
      simp only [Finset.sum_sub_distrib, Finset.sum_add_distrib, ← Finset.mul_sum,
        Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul, hM1, hM2]
      push_cast
      ring
    · intro μ ν
      unfold dchFeq25Root
      dsimp only
      rw [dch_sum_linear_comb
        (fun r => (root24 r μ : ℝ) * (root24 r ν : ℝ))
        (fun r => ∑ α : Fin 4, (root24 r α : ℝ) * u α)
        (fun r => (∑ α : Fin 4, (root24 r α : ℝ) * u α) ^ 2)
        (ρ / 36) 3 (9 / 2) ((3 / 2) * ∑ α : Fin 4, u α ^ 2)]
      rw [hD2 μ ν, hD3 μ ν, hD4 μ ν]
      ring
  · intro τ G
    dsimp only
    refine ⟨fun μ ν => ?_, ?_⟩
    · unfold dchNonEqStress24 dchNavierStokesStress4D
      rw [dch_root24_sum_mat_contract μ ν G]
      ring
    · unfold dchNavierStokesStress4D
      simp only [Fin.sum_univ_four, deltaR, ↓reduceIte]
      ring


/-! ## Section 4: Palindromic BCH Odd-Order Cancellation & Multiscale `D_4` Cochain Tower -/

/-- Exact 32 oriented equilateral triangles `(a, b, c, s)` of 4D `D_4` satisfying
    `posRoot a · posRoot b = 1` and `posRoot b - posRoot a = s * posRoot c`. -/
def dchTri32 : Fin 32 → Fin 12 × Fin 12 × Fin 12 × ℤ
  | ⟨0, _⟩  => (⟨0, by decide⟩, ⟨2, by decide⟩, ⟨7, by decide⟩, -1)
  | ⟨1, _⟩  => (⟨0, by decide⟩, ⟨3, by decide⟩, ⟨6, by decide⟩, -1)
  | ⟨2, _⟩  => (⟨0, by decide⟩, ⟨4, by decide⟩, ⟨9, by decide⟩, -1)
  | ⟨3, _⟩  => (⟨0, by decide⟩, ⟨5, by decide⟩, ⟨8, by decide⟩, -1)
  | ⟨4, _⟩  => (⟨0, by decide⟩, ⟨6, by decide⟩, ⟨3, by decide⟩, -1)
  | ⟨5, _⟩  => (⟨0, by decide⟩, ⟨7, by decide⟩, ⟨2, by decide⟩, -1)
  | ⟨6, _⟩  => (⟨0, by decide⟩, ⟨8, by decide⟩, ⟨5, by decide⟩, -1)
  | ⟨7, _⟩  => (⟨0, by decide⟩, ⟨9, by decide⟩, ⟨4, by decide⟩, -1)
  | ⟨8, _⟩  => (⟨1, by decide⟩, ⟨2, by decide⟩, ⟨6, by decide⟩, 1)
  | ⟨9, _⟩  => (⟨1, by decide⟩, ⟨3, by decide⟩, ⟨7, by decide⟩, 1)
  | ⟨10, _⟩ => (⟨1, by decide⟩, ⟨4, by decide⟩, ⟨8, by decide⟩, 1)
  | ⟨11, _⟩ => (⟨1, by decide⟩, ⟨5, by decide⟩, ⟨9, by decide⟩, 1)
  | ⟨12, _⟩ => (⟨2, by decide⟩, ⟨4, by decide⟩, ⟨11, by decide⟩, -1)
  | ⟨13, _⟩ => (⟨2, by decide⟩, ⟨5, by decide⟩, ⟨10, by decide⟩, -1)
  | ⟨14, _⟩ => (⟨2, by decide⟩, ⟨6, by decide⟩, ⟨1, by decide⟩, -1)
  | ⟨15, _⟩ => (⟨2, by decide⟩, ⟨10, by decide⟩, ⟨5, by decide⟩, -1)
  | ⟨16, _⟩ => (⟨2, by decide⟩, ⟨11, by decide⟩, ⟨4, by decide⟩, -1)
  | ⟨17, _⟩ => (⟨3, by decide⟩, ⟨4, by decide⟩, ⟨10, by decide⟩, 1)
  | ⟨18, _⟩ => (⟨3, by decide⟩, ⟨5, by decide⟩, ⟨11, by decide⟩, 1)
  | ⟨19, _⟩ => (⟨3, by decide⟩, ⟨7, by decide⟩, ⟨1, by decide⟩, -1)
  | ⟨20, _⟩ => (⟨4, by decide⟩, ⟨8, by decide⟩, ⟨1, by decide⟩, -1)
  | ⟨21, _⟩ => (⟨4, by decide⟩, ⟨10, by decide⟩, ⟨3, by decide⟩, -1)
  | ⟨22, _⟩ => (⟨5, by decide⟩, ⟨9, by decide⟩, ⟨1, by decide⟩, -1)
  | ⟨23, _⟩ => (⟨5, by decide⟩, ⟨11, by decide⟩, ⟨3, by decide⟩, -1)
  | ⟨24, _⟩ => (⟨6, by decide⟩, ⟨8, by decide⟩, ⟨11, by decide⟩, -1)
  | ⟨25, _⟩ => (⟨6, by decide⟩, ⟨9, by decide⟩, ⟨10, by decide⟩, -1)
  | ⟨26, _⟩ => (⟨6, by decide⟩, ⟨10, by decide⟩, ⟨9, by decide⟩, -1)
  | ⟨27, _⟩ => (⟨6, by decide⟩, ⟨11, by decide⟩, ⟨8, by decide⟩, -1)
  | ⟨28, _⟩ => (⟨7, by decide⟩, ⟨8, by decide⟩, ⟨10, by decide⟩, 1)
  | ⟨29, _⟩ => (⟨7, by decide⟩, ⟨9, by decide⟩, ⟨11, by decide⟩, 1)
  | ⟨30, _⟩ => (⟨8, by decide⟩, ⟨10, by decide⟩, ⟨7, by decide⟩, -1)
  | ⟨31, _⟩ => (⟨9, by decide⟩, ⟨11, by decide⟩, ⟨7, by decide⟩, -1)
  | ⟨n + 32, h⟩ => absurd h (by omega)

/-- All 24 shell-2 lattice vectors `v ∈ D_4` with `‖v‖^2 = 4` (8 axial `±2 e_μ` + 16 half-body
    `(±1, ±1, ±1, ±1)`). -/
def dchShell2 (i : Fin 24) (μ : Fin 4) : ℤ :=
  if i.val < 8 then
    if i.val / 2 = μ.val then (if i.val % 2 = 0 then 2 else -2) else 0
  else
    let m := i.val - 8
    if (m / (2 ^ μ.val)) % 2 = 1 then 1 else -1

/-- Real Euclidean dot product `p · v` for momentum `p : Fin 4 → ℝ` and integer lattice vector `v`. -/
noncomputable def dchDotInt (p : Fin 4 → ℝ) (v : Fin 4 → ℤ) : ℝ :=
  ∑ μ : Fin 4, p μ * (v μ : ℝ)

/-- Discrete exterior derivative `d_0(p)` on 0-forms (12 positive `D_4` links): `e^{i p · r_a} - 1`. -/
noncomputable def dchD0 (p : Fin 4 → ℝ) (a : Fin 12) : ℂ :=
  phaseC (dchDotInt p (posRoot a)) - 1

/-- Discrete exterior derivative `d_1(p)` applied to a 1-form `A : Fin 12 → ℂ` on triangle `t`. -/
noncomputable def dchD1Apply (p : Fin 4 → ℝ) (A : Fin 12 → ℂ) (t : Fin 32) : ℂ :=
  let (a, b, c, s) := dchTri32 t
  if s = 1 then
    A a - A b + phaseC (dchDotInt p (posRoot a)) * A c
  else
    A a - A b - phaseC (dchDotInt p (posRoot b)) * A c

/-- Exact `W(F_4)`-symmetric 24-cell Voronoi `L = 2` scalar block-averaging kernel `q_0^{sym}(p)`. -/
noncomputable def dchQ0Sym (p : Fin 4 → ℝ) : ℝ :=
  (1 + (1 / 2) * (∑ r : Fin 24, Real.cos (dchDotInt p (root24 r))) +
       (1 / 8) * (∑ v : Fin 24, Real.cos (dchDotInt p (dchShell2 v)))) / 16

/-- Exact `W(F_4)`-symmetric `L = 2` 1-form block-averaging symbol `Q^{sym}_a(p)`. -/
noncomputable def dchQ1Sym (p : Fin 4 → ℝ) (a : Fin 12) : ℂ :=
  (dchQ0Sym p : ℂ) * ((1 + phaseC (dchDotInt p (posRoot a))) / 2)

/-- The 16 half-dual coset momentum shifts `π_s` (`s : Fin 16`) in `BZ(D_4) / BZ(2 D_4)`,
    given in exact `π`-multiples of the dual basis `dchD4DualBasis`. -/
noncomputable def dchCosetShift (s : Fin 16) (μ : Fin 4) : ℝ :=
  let b0 : ℝ := if (s.val % 2) = 1 then Real.pi else 0
  let b1 : ℝ := if ((s.val / 2) % 2) = 1 then Real.pi else 0
  let b2 : ℝ := if ((s.val / 4) % 2) = 1 then Real.pi else 0
  let b3 : ℝ := if ((s.val / 8) % 2) = 1 then Real.pi else 0
  let p0 := (b0 + b1) / 2
  let p1 := (b0 - b1) / 2
  let p2 := p1 - b2
  let p3 := p2 - b3
  match μ.val with
  | 0 => p0
  | 1 => p1
  | 2 => p2
  | _ => p3

/-- Exact integer parity vector `2 * (π_s / π)` for kernel-decidable coset partition-of-unity check. -/
def dchCosetHalfInt (s : Fin 16) (μ : Fin 4) : ℤ :=
  let b0 : ℤ := if (s.val % 2) = 1 then 1 else 0
  let b1 : ℤ := if ((s.val / 2) % 2) = 1 then 1 else 0
  let b2 : ℤ := if ((s.val / 4) % 2) = 1 then 1 else 0
  let b3 : ℤ := if ((s.val / 8) % 2) = 1 then 1 else 0
  match μ.val with
  | 0 => b0 + b1
  | 1 => b0 - b1
  | 2 => b0 - b1 - 2 * b2
  | _ => b0 - b1 - 2 * b2 - 2 * b3

private theorem dch_tri32_valid :
    ∀ t : Fin 32,
      let (a, b, c, s) := dchTri32 t
      (∑ μ : Fin 4, posRoot a μ * posRoot b μ) = 1 ∧
      (s = 1 ∨ s = -1) ∧
      (∀ μ : Fin 4, posRoot b μ - posRoot a μ = s * posRoot c μ) := by
  decide

private theorem dch_d1_d0_zero (p : Fin 4 → ℝ) (t : Fin 32) :
    dchD1Apply p (dchD0 p) t = 0 := by
  have hv := dch_tri32_valid t
  unfold dchD1Apply dchD0
  rcases hTri : dchTri32 t with ⟨a, b, c, s⟩
  rw [hTri] at hv
  rcases hv with ⟨_, hs, hrel⟩
  dsimp only
  rcases hs with rfl | rfl
  · simp only [↓reduceIte]
    have hDot : dchDotInt p (posRoot a) + dchDotInt p (posRoot c) = dchDotInt p (posRoot b) := by
      unfold dchDotInt
      rw [← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun μ _ => ?_
      have hμ := hrel μ
      have hCast : (posRoot b μ : ℝ) = (posRoot a μ : ℝ) + (posRoot c μ : ℝ) := by
        exact_mod_cast (by linarith : posRoot b μ = posRoot a μ + posRoot c μ)
      rw [hCast]
      ring
    calc (phaseC (dchDotInt p (posRoot a)) - 1) - (phaseC (dchDotInt p (posRoot b)) - 1) +
          phaseC (dchDotInt p (posRoot a)) * (phaseC (dchDotInt p (posRoot c)) - 1)
        = (phaseC (dchDotInt p (posRoot a)) * phaseC (dchDotInt p (posRoot c))) -
          phaseC (dchDotInt p (posRoot b)) := by ring
      _ = phaseC (dchDotInt p (posRoot a) + dchDotInt p (posRoot c)) -
          phaseC (dchDotInt p (posRoot b)) := by rw [phaseC_mul]
      _ = 0 := by rw [hDot, sub_self]
  · simp only [show (-1 : ℤ) ≠ 1 by decide, ↓reduceIte]
    have hDot : dchDotInt p (posRoot b) + dchDotInt p (posRoot c) = dchDotInt p (posRoot a) := by
      unfold dchDotInt
      rw [← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun μ _ => ?_
      have hμ := hrel μ
      have hCast : (posRoot a μ : ℝ) = (posRoot b μ : ℝ) + (posRoot c μ : ℝ) := by
        exact_mod_cast (by linarith : posRoot a μ = posRoot b μ + posRoot c μ)
      rw [hCast]
      ring
    calc (phaseC (dchDotInt p (posRoot a)) - 1) - (phaseC (dchDotInt p (posRoot b)) - 1) -
          phaseC (dchDotInt p (posRoot b)) * (phaseC (dchDotInt p (posRoot c)) - 1)
        = phaseC (dchDotInt p (posRoot a)) -
          (phaseC (dchDotInt p (posRoot b)) * phaseC (dchDotInt p (posRoot c))) := by ring
      _ = phaseC (dchDotInt p (posRoot a)) -
          phaseC (dchDotInt p (posRoot b) + dchDotInt p (posRoot c)) := by rw [phaseC_mul]
      _ = 0 := by rw [hDot, sub_self]

private theorem dch_cos_half_int_pi (k : ℤ) (hk : 2 ∣ k) :
    Real.cos ((k : ℝ) * (Real.pi / 2)) = if (k / 2) % 2 = 0 then 1 else -1 := by
  obtain ⟨m, rfl⟩ := hk
  have hArg : ((2 * m : ℤ) : ℝ) * (Real.pi / 2) = (m : ℝ) * Real.pi := by push_cast; ring
  rw [hArg, Real.cos_int_mul_pi]
  have hDiv : (2 * m) / 2 = m := by omega
  rw [hDiv]
  by_cases hm : m % 2 = 0
  · simp only [hm, ↓reduceIte]
    obtain ⟨q, rfl⟩ : ∃ q : ℤ, m = 2 * q := ⟨m / 2, by omega⟩
    rw [zpow_mul]
    norm_num
  · simp only [hm, ↓reduceIte]
    obtain ⟨q, rfl⟩ : ∃ q : ℤ, m = 2 * q + 1 := ⟨m / 2, by omega⟩
    rw [zpow_add₀ (by norm_num : (-1 : ℝ) ≠ 0), zpow_mul]
    norm_num

private theorem dch_coset_dot_eq (s : Fin 16) (v : Fin 4 → ℤ) :
    dchDotInt (dchCosetShift s) v =
      ((∑ μ : Fin 4, dchCosetHalfInt s μ * v μ : ℤ) : ℝ) * (Real.pi / 2) := by
  unfold dchDotInt dchCosetShift dchCosetHalfInt
  simp only [Fin.sum_univ_four, Fin.val_zero, Fin.val_one, Fin.val_two,
    show (3 : Fin 4).val = 3 from rfl]
  split_ifs <;> push_cast <;> ring

private theorem dch_q0sym_cosets (s : Fin 16) :
    dchQ0Sym (dchCosetShift s) = if s = 0 then 1 else 0 := by
  have hEvenR : ∀ r : Fin 24, 2 ∣ (∑ μ : Fin 4, dchCosetHalfInt s μ * root24 r μ) := by
    revert s; decide
  have hEvenS : ∀ v : Fin 24, 2 ∣ (∑ μ : Fin 4, dchCosetHalfInt s μ * dchShell2 v μ) := by
    revert s; decide
  have hSumInt :
      (8 + 4 * (∑ r : Fin 24,
            if ((∑ μ : Fin 4, dchCosetHalfInt s μ * root24 r μ) / 2) % 2 = 0 then (1 : ℤ) else -1) +
           (∑ v : Fin 24,
            if ((∑ μ : Fin 4, dchCosetHalfInt s μ * dchShell2 v μ) / 2) % 2 = 0 then (1 : ℤ) else -1)) =
      if s = 0 then 128 else 0 := by
    revert s; decide
  unfold dchQ0Sym
  have hR : (∑ r : Fin 24, Real.cos (dchDotInt (dchCosetShift s) (root24 r))) =
      ((∑ r : Fin 24,
        if ((∑ μ : Fin 4, dchCosetHalfInt s μ * root24 r μ) / 2) % 2 = 0 then (1 : ℤ) else -1 : ℤ) : ℝ) := by
    rw [Int.cast_sum]
    refine Finset.sum_congr rfl fun r _ => ?_
    rw [dch_coset_dot_eq, dch_cos_half_int_pi _ (hEvenR r)]
    split_ifs <;> simp
  have hS : (∑ v : Fin 24, Real.cos (dchDotInt (dchCosetShift s) (dchShell2 v))) =
      ((∑ v : Fin 24,
        if ((∑ μ : Fin 4, dchCosetHalfInt s μ * dchShell2 v μ) / 2) % 2 = 0 then (1 : ℤ) else -1 : ℤ) : ℝ) := by
    rw [Int.cast_sum]
    refine Finset.sum_congr rfl fun v _ => ?_
    rw [dch_coset_dot_eq, dch_cos_half_int_pi _ (hEvenS v)]
    split_ifs <;> simp
  rw [hR, hS]
  have hCast := congrArg (Int.cast : ℤ → ℝ) hSumInt
  simp only [Int.cast_add, Int.cast_mul, Int.cast_ofNat] at hCast
  by_cases hs : s = 0
  · simp only [hs, ↓reduceIte, Int.cast_ofNat] at hCast ⊢
    linarith
  · simp only [hs, ↓reduceIte, Int.cast_zero] at hCast ⊢
    linarith

private theorem dch_cochain_intertwine_step (p : Fin 4 → ℝ) (a : Fin 12) :
    dchQ1Sym p a * dchD0 p a =
      (1 / 2 : ℂ) * dchD0 (fun μ => 2 * p μ) a * (dchQ0Sym p : ℂ) := by
  unfold dchQ1Sym dchD0
  have h2 : dchDotInt (fun μ => 2 * p μ) (posRoot a) =
      dchDotInt p (posRoot a) + dchDotInt p (posRoot a) := by
    unfold dchDotInt
    rw [← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun μ _ => by ring
  rw [h2, ← phaseC_mul]
  ring

private theorem dch_cochain_intertwine_tower (k : ℕ) (p : Fin 4 → ℝ) (a : Fin 12) :
    (∏ j : Fin k, dchQ1Sym (fun μ => (2 : ℝ) ^ j.val * p μ) a) * dchD0 p a =
      ((1 / 2 : ℂ) ^ k) * dchD0 (fun μ => (2 : ℝ) ^ k * p μ) a *
      (∏ j : Fin k, (dchQ0Sym (fun μ => (2 : ℝ) ^ j.val * p μ) : ℂ)) := by
  induction k with
  | zero =>
    simp
  | succ m ih =>
    rw [Fin.prod_univ_castSucc, Fin.prod_univ_castSucc]
    simp only [Fin.val_castSucc, Fin.val_last]
    have hMul :
        ((∏ x : Fin m, dchQ1Sym (fun μ => (2 : ℝ) ^ x.val * p μ) a) *
          dchQ1Sym (fun μ => (2 : ℝ) ^ m * p μ) a) * dchD0 p a =
        dchQ1Sym (fun μ => (2 : ℝ) ^ m * p μ) a *
          ((∏ x : Fin m, dchQ1Sym (fun μ => (2 : ℝ) ^ x.val * p μ) a) * dchD0 p a) := by
      ring
    rw [hMul, ih]
    have hStep := dch_cochain_intertwine_step (fun μ => (2 : ℝ) ^ m * p μ) a
    have hPowEq : (fun μ => 2 * ((2 : ℝ) ^ m * p μ)) = (fun μ => (2 : ℝ) ^ (m + 1) * p μ) := by
      funext μ
      rw [pow_succ]
      ring
    rw [hPowEq] at hStep
    calc dchQ1Sym (fun μ => (2 : ℝ) ^ m * p μ) a *
          ((1 / 2 : ℂ) ^ m * dchD0 (fun μ => (2 : ℝ) ^ m * p μ) a *
            ∏ x : Fin m, (dchQ0Sym (fun μ => (2 : ℝ) ^ x.val * p μ) : ℂ))
        = (1 / 2 : ℂ) ^ m *
          (dchQ1Sym (fun μ => (2 : ℝ) ^ m * p μ) a * dchD0 (fun μ => (2 : ℝ) ^ m * p μ) a) *
          ∏ x : Fin m, (dchQ0Sym (fun μ => (2 : ℝ) ^ x.val * p μ) : ℂ) := by ring
      _ = (1 / 2 : ℂ) ^ m *
          ((1 / 2 : ℂ) * dchD0 (fun μ => (2 : ℝ) ^ (m + 1) * p μ) a *
            (dchQ0Sym (fun μ => (2 : ℝ) ^ m * p μ) : ℂ)) *
          ∏ x : Fin m, (dchQ0Sym (fun μ => (2 : ℝ) ^ x.val * p μ) : ℂ) := by rw [hStep]
      _ = (1 / 2 : ℂ) ^ (m + 1) * dchD0 (fun μ => (2 : ℝ) ^ (m + 1) * p μ) a *
          ((∏ x : Fin m, (dchQ0Sym (fun μ => (2 : ℝ) ^ x.val * p μ) : ℂ)) *
            (dchQ0Sym (fun μ => (2 : ℝ) ^ m * p μ) : ℂ)) := by rw [pow_succ]; ring

/-- Matrix commutator `[A, B] = A B - B A` in the noncommutative algebra `Matrix (Fin n) (Fin n) ℝ`. -/
def dchMatComm {n : ℕ} (A B : Matrix (Fin n) (Fin n) ℝ) : Matrix (Fin n) (Fin n) ℝ :=
  A * B - B * A

/-- Truncated degree-2 matrix exponential `I + t A + (t^2 / 2) A^2`. -/
noncomputable def dchMatExp2 {n : ℕ} (A : Matrix (Fin n) (Fin n) ℝ) (t : ℝ) :
    Matrix (Fin n) (Fin n) ℝ :=
  1 + t • A + (t ^ 2 / 2) • (A * A)

/-- Truncated degree-3 matrix exponential `I + t A + (t^2 / 2) A^2 + (t^3 / 6) A^3`. -/
noncomputable def dchMatExp3 {n : ℕ} (A : Matrix (Fin n) (Fin n) ℝ) (t : ℝ) :
    Matrix (Fin n) (Fin n) ℝ :=
  1 + t • A + (t ^ 2 / 2) • (A * A) + (t ^ 3 / 6) • (A * A * A)

/-- Coefficient of `t^2` in the noncommutative palindromic Strang product
    `dchMatExp3 A (t / 2) * dchMatExp3 B t * dchMatExp3 A (t / 2)`. -/
noncomputable def dchStrangCoeff2 {n : ℕ} (A B : Matrix (Fin n) (Fin n) ℝ) :
    Matrix (Fin n) (Fin n) ℝ :=
  (1 / 8 : ℝ) • (A * A) + (1 / 2 : ℝ) • (A * B) + (1 / 2 : ℝ) • (B * A) +
  (1 / 2 : ℝ) • (B * B) + (1 / 4 : ℝ) • (A * A) + (1 / 8 : ℝ) • (A * A)

/-- Coefficient of `t^3` in the noncommutative palindromic Strang product
    `dchMatExp3 A (t / 2) * dchMatExp3 B t * dchMatExp3 A (t / 2)`. -/
noncomputable def dchStrangCoeff3 {n : ℕ} (A B : Matrix (Fin n) (Fin n) ℝ) :
    Matrix (Fin n) (Fin n) ℝ :=
  (1 / 48 : ℝ) • (A * A * A) + (1 / 16 : ℝ) • (A * A * A) + (1 / 16 : ℝ) • (A * A * A) +
  (1 / 48 : ℝ) • (A * A * A) + (1 / 6 : ℝ) • (B * B * B) +
  (1 / 8 : ℝ) • (A * A * B) + (1 / 4 : ℝ) • (A * B * A) + (1 / 8 : ℝ) • (B * A * A) +
  (1 / 4 : ℝ) • (A * B * B) + (1 / 4 : ℝ) • (B * B * A)

/-- Higher-order (`O(t^3)`) tail of `dchMatExp2 A (t/2) * dchMatExp2 B t * dchMatExp2 A (t/2)`
    so `S_2(t) = 1 + t (A+B) + (t^2/2) (A+B)^2 + dchStrang2Tail A B t`. -/
noncomputable def dchStrang2Tail {n : ℕ} (A B : Matrix (Fin n) (Fin n) ℝ) (t : ℝ) :
    Matrix (Fin n) (Fin n) ℝ :=
  (t ^ 3 / 8) • (A * A * B + (2 : ℝ) • (A * B * A) + B * A * A +
    (2 : ℝ) • (A * B * B) + (2 : ℝ) • (B * B * A) + A * A * A) +
  (t ^ 4 / 16) • (A * A * B * A + A * B * A * A + A * A * B * B +
    (2 : ℝ) • (A * B * B * A) + B * B * A * A + (1 / 4 : ℝ) • (A * A * A * A)) +
  (t ^ 5 / 32) • (A * A * B * B * A + (1 / 2 : ℝ) • (A * A * B * A * A) + A * B * B * A * A) +
  (t ^ 6 / 128) • (A * A * B * B * A * A)

/-- Explicit `2 × 2` noncommuting real matrix witness `A_w = [[0, 1], [0, 0]]`. -/
def dchWitnessMatA : Matrix (Fin 2) (Fin 2) ℝ :=
  Matrix.of fun i j => if i.val = 0 ∧ j.val = 1 then 1 else 0

/-- Explicit `2 × 2` noncommuting real matrix witness `B_w = [[0, 0], [1, 0]]`. -/
def dchWitnessMatB : Matrix (Fin 2) (Fin 2) ℝ :=
  Matrix.of fun i j => if i.val = 1 ∧ j.val = 0 then 1 else 0

private theorem dch_strang2_exact_expansion {n : ℕ} (A B : Matrix (Fin n) (Fin n) ℝ) (t : ℝ) :
    dchMatExp2 A (t / 2) * dchMatExp2 B t * dchMatExp2 A (t / 2) =
      1 + t • (A + B) + (t ^ 2 / 2) • ((A + B) * (A + B)) + dchStrang2Tail A B t := by
  ext i j
  simp only [dchMatExp2, dchStrang2Tail, Matrix.mul_add, Matrix.add_mul, Matrix.mul_smul,
    Matrix.smul_mul, Matrix.one_mul, Matrix.mul_one, Matrix.add_apply, Matrix.smul_apply,
    smul_eq_mul, Matrix.mul_assoc]
  ring

private theorem dch_strang3_exact_order3 {n : ℕ} (A B : Matrix (Fin n) (Fin n) ℝ) :
    ∃ R4 : ℝ → Matrix (Fin n) (Fin n) ℝ,
      ∀ t : ℝ,
        dchMatExp3 A (t / 2) * dchMatExp3 B t * dchMatExp3 A (t / 2) =
          1 + t • (A + B) + (t ^ 2 / 2) • ((A + B) * (A + B)) +
          t ^ 3 • dchStrangCoeff3 A B + t ^ 4 • R4 t := by
  let A2 := A * A
  let A3 := A * A * A
  let B2 := B * B
  let B3 := B * B * B
  let R4 : ℝ → Matrix (Fin n) (Fin n) ℝ := fun t =>
    (1 / 16 : ℝ) • (A2 * B * A + A * B * A2 + A2 * B2 + (2 : ℝ) • (A * B2 * A) + B2 * A2 +
      (1 / 4 : ℝ) • (A2 * A2)) +
    (1 / 48 : ℝ) • (A3 * B + B * A3 + (1 / 2 : ℝ) • (A3 * A + A * A3) +
      (4 : ℝ) • (A * B3 + B3 * A)) +
    t • ((1 / 32 : ℝ) • (A2 * B2 * A + (1 / 2 : ℝ) • (A2 * B * A2) + A * B2 * A2) +
      (1 / 96 : ℝ) • (A3 * B2 + B2 * A3 + A3 * B * A + A * B * A3 +
        (1 / 4 : ℝ) • (A3 * A2 + A2 * A3) + (2 : ℝ) • (A2 * B3 + B3 * A2) +
        (4 : ℝ) • (A * B3 * A))) +
    t ^ 2 • ((1 / 128 : ℝ) • (A2 * B2 * A2) +
      (1 / 96 : ℝ) • ((1 / 2 : ℝ) • (A3 * B2 * A + A * B2 * A3) +
        (1 / 4 : ℝ) • (A3 * B * A2 + A2 * B * A3) + (1 / 24 : ℝ) • (A3 * A3) +
        (A2 * B3 * A + A * B3 * A2) + (1 / 3 : ℝ) • (A3 * B3 + B3 * A3))) +
    t ^ 3 • ((1 / 768 : ℝ) • (A3 * B2 * A2 + A2 * B2 * A3) + (1 / 384 : ℝ) • (A2 * B3 * A2) +
      (1 / 2304 : ℝ) • (A3 * B * A3) + (1 / 576 : ℝ) • (A3 * B3 * A + A * B3 * A3)) +
    t ^ 4 • ((1 / 4608 : ℝ) • (A3 * B2 * A3) + (1 / 2304 : ℝ) • (A3 * B3 * A2 + A2 * B3 * A3)) +
    t ^ 5 • ((1 / 13824 : ℝ) • (A3 * B3 * A3))
  refine ⟨R4, fun t => ?_⟩
  ext i j
  simp only [dchMatExp3, dchStrangCoeff3, R4, A2, A3, B2, B3, Matrix.mul_add, Matrix.add_mul,
    Matrix.mul_smul, Matrix.smul_mul, Matrix.one_mul, Matrix.mul_one, Matrix.add_apply,
    Matrix.smul_apply, smul_eq_mul, Matrix.mul_assoc]
  ring

private theorem dch_strang3_commutator_coeff {n : ℕ} (A B : Matrix (Fin n) (Fin n) ℝ) :
    dchStrangCoeff2 A B = (1 / 2 : ℝ) • ((A + B) * (A + B)) ∧
    dchStrangCoeff3 A B - (1 / 6 : ℝ) • ((A + B) * (A + B) * (A + B)) =
      -(1 / 24 : ℝ) • (dchMatComm A (dchMatComm A B) + (2 : ℝ) • dchMatComm B (dchMatComm A B)) := by
  constructor
  · ext i j
    simp only [dchStrangCoeff2, Matrix.mul_add, Matrix.add_mul, Matrix.add_apply,
      Matrix.smul_apply, smul_eq_mul]
    ring
  · ext i j
    simp only [dchStrangCoeff3, dchMatComm, Matrix.mul_add, Matrix.add_mul, Matrix.mul_sub,
      Matrix.sub_mul, Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul,
      Matrix.mul_assoc]
    ring

private theorem dch_trotter2_exact_expansion {n : ℕ} (A B : Matrix (Fin n) (Fin n) ℝ) (t : ℝ) :
    dchMatExp2 A t * dchMatExp2 B t =
      1 + t • (A + B) + (t ^ 2 / 2) • ((A + B) * (A + B) + dchMatComm A B) +
      (t ^ 3 / 2) • (A * A * B + A * B * B) + (t ^ 4 / 4) • (A * A * B * B) := by
  ext i j
  simp only [dchMatExp2, dchMatComm, Matrix.mul_add, Matrix.add_mul,
    Matrix.mul_smul, Matrix.smul_mul, Matrix.one_mul, Matrix.mul_one,
    Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, Matrix.mul_assoc]
  ring

private theorem dch_witness_noncomm :
    dchMatComm dchWitnessMatA dchWitnessMatB ≠ 0 ∧
    (1 / 2 : ℝ) • dchMatComm dchWitnessMatA dchWitnessMatB ≠ 0 := by
  have h00 : dchMatComm dchWitnessMatA dchWitnessMatB 0 0 = 1 := by
    simp [dchMatComm, dchWitnessMatA, dchWitnessMatB, Matrix.mul_apply, Fin.sum_univ_two]
  have hNe : dchMatComm dchWitnessMatA dchWitnessMatB ≠ 0 := by
    intro h0
    have h := congrFun (congrFun h0 0) 0
    rw [h00] at h
    norm_num at h
  refine ⟨hNe, ?_⟩
  intro h0
  have h := congrFun (congrFun h0 0) 0
  simp only [Matrix.smul_apply, smul_eq_mul, Matrix.zero_apply, h00] at h
  norm_num at h

private theorem dch_real_sum_zero_of_all_t :
    ∀ (N : ℕ) (c : Fin (N + 1) → ℝ),
      (∀ t : ℝ, (∑ k : Fin (N + 1), c k * t ^ k.val) = 0) →
      ∀ k : Fin (N + 1), c k = 0
  | 0, c, hAll, k => by
    have hk : k = 0 := Fin.eq_zero k
    subst hk
    simpa using hAll 0
  | N + 1, c, hAll, k => by
    have h0 : c 0 = 0 := by
      have hz := hAll 0
      rw [Fin.sum_univ_succ] at hz
      have hRest : (∑ i : Fin (N + 1), c i.succ * (0 : ℝ) ^ i.succ.val) = 0 :=
        Finset.sum_eq_zero fun i _ => by simp [Fin.val_succ]
      simpa [hRest] using hz
    have hDerivZero : ∀ t : ℝ,
        (∑ i : Fin (N + 1), ((i.val + 1 : ℝ) * c i.succ) * t ^ i.val) = 0 := by
      intro t
      have hHas : HasDerivAt (fun x : ℝ => ∑ j : Fin (N + 2), c j * x ^ j.val)
          (∑ i : Fin (N + 1), ((i.val + 1 : ℝ) * c i.succ) * t ^ i.val) t := by
        have hSplit : (fun x : ℝ => ∑ j : Fin (N + 2), c j * x ^ j.val) =
            (fun x : ℝ => c 0 + ∑ i : Fin (N + 1), c i.succ * x ^ (i.val + 1)) := by
          funext x
          rw [Fin.sum_univ_succ]
          simp [Fin.val_succ]
        rw [hSplit]
        have hSum : HasDerivAt (fun x : ℝ => ∑ i : Fin (N + 1), c i.succ * x ^ (i.val + 1))
            (∑ i : Fin (N + 1), c i.succ * (((i.val + 1 : ℕ) : ℝ) * t ^ i.val)) t :=
          HasDerivAt.fun_sum fun i _ => by
            have hp := (hasDerivAt_pow (i.val + 1) t).const_mul (c i.succ)
            simpa using hp
        have hAdd := (hasDerivAt_const t (c 0)).add hSum
        refine hAdd.congr_deriv ?_
        rw [zero_add]
        refine Finset.sum_congr rfl fun i _ => by push_cast; ring
      have hConst : (fun x : ℝ => ∑ j : Fin (N + 2), c j * x ^ j.val) = fun _ => (0 : ℝ) :=
        funext hAll
      have hD0 : deriv (fun x : ℝ => ∑ j : Fin (N + 2), c j * x ^ j.val) t = 0 := by
        rw [hConst, deriv_const]
      rw [← hHas.deriv, hD0]
    have hIH := dch_real_sum_zero_of_all_t N (fun i => (i.val + 1 : ℝ) * c i.succ) hDerivZero
    refine Fin.cases h0 (fun i => ?_) k
    have hi := hIH i
    have hPos : (i.val + 1 : ℝ) ≠ 0 := by positivity
    exact (mul_eq_zero.mp hi).resolve_left hPos

private theorem dch_real_sum_even_odd_zero {N : ℕ} (c : Fin (N + 1) → ℝ)
    (hEven : ∀ t : ℝ, (∑ k : Fin (N + 1), c k * (-t) ^ k.val) =
      ∑ k : Fin (N + 1), c k * t ^ k.val) :
    ∀ k : Fin (N + 1), k.val % 2 = 1 → c k = 0 := by
  have hDiff : ∀ t : ℝ,
      (∑ k : Fin (N + 1), (c k * ((-1 : ℝ) ^ k.val - 1)) * t ^ k.val) = 0 := by
    intro t
    have hSub : (∑ k : Fin (N + 1), c k * (-t) ^ k.val) -
        (∑ k : Fin (N + 1), c k * t ^ k.val) = 0 := sub_eq_zero.mpr (hEven t)
    rw [← Finset.sum_sub_distrib] at hSub
    rw [← hSub]
    refine Finset.sum_congr rfl fun k _ => ?_
    have hNeg : (-t) ^ k.val = (-1 : ℝ) ^ k.val * t ^ k.val := by
      rw [neg_eq_neg_one_mul, mul_pow]
    rw [hNeg]
    ring
  intro k hOdd
  have hk0 := dch_real_sum_zero_of_all_t N (fun j => c j * ((-1 : ℝ) ^ j.val - 1)) hDiff k
  have hPow : (-1 : ℝ) ^ k.val = -1 := by
    obtain ⟨m, hm⟩ : ∃ m : ℕ, k.val = 2 * m + 1 := ⟨k.val / 2, by omega⟩
    rw [hm, pow_succ, pow_mul]
    norm_num
  rw [hPow] at hk0
  linarith

private theorem dch_matrix_even_generator_odd_zero {n N : ℕ}
    (H : Fin (N + 1) → Matrix (Fin n) (Fin n) ℝ)
    (hEven : ∀ t : ℝ, (∑ k : Fin (N + 1), (-t) ^ k.val • H k) =
      ∑ k : Fin (N + 1), t ^ k.val • H k) :
    ∀ k : Fin (N + 1), k.val % 2 = 1 → H k = 0 := by
  intro k hOdd
  ext i j
  have hEntry : ∀ t : ℝ,
      (∑ m : Fin (N + 1), (H m i j) * (-t) ^ m.val) =
      ∑ m : Fin (N + 1), (H m i j) * t ^ m.val := by
    intro t
    have hAt := congrFun (congrFun (hEven t) i) j
    simp only [Matrix.sum_apply, Matrix.smul_apply, smul_eq_mul] at hAt
    simpa only [mul_comm] using hAt
  exact dch_real_sum_even_odd_zero (fun m => H m i j) hEntry k hOdd

/-- Headline Theorem 4 (Noncommutative Matrix Palindromic BCH & Multiscale Cochain Tower):
    (1) Universal group palindromic time-reversal theorem: `U(t) = A(t/2) B(t) A(t/2)` obeys
    `U(-t) = U(t)⁻¹` identically for any reversible curves `A, B : ℝ → G`.
    (2) Genuine noncommutative matrix-algebra palindromic BCH theorem over `Matrix (Fin n) (Fin n) ℝ`
    for arbitrary `n` and noncommuting matrices `A, B`:
    (a) Degree-2 palindromic Strang expansion `S_2(t) = exp_2((t/2) A) exp_2(t B) exp_2((t/2) A)`
    matches `I + t(A+B) + (t^2/2)(A+B)^2` through `O(t^2)` with exact cancellation of
    `(t^2/2)[A, B]`, and the degree-3 Strang `t^3` BCH commutator equals
    `-(1/24)([A, [A, B]] + 2 [B, [A, B]])`.
    (b) Asymmetric Lie-Trotter `T_2(t) = exp_2(t A) exp_2(t B)` retains `(t^2/2)[A, B]`, witnessed
    explicitly as nonzero on `2 × 2` matrices `A_w = [[0,1],[0,0]], B_w = [[0,0],[1,0]]`.
    (c) For ANY noncommuting matrix-valued effective generator expansion
    `H_eff(t) = ∑_k t^k H_k` obeying time-reversal symmetry `H_eff(-t) = H_eff(t)` (forced by
    `U(-t) = U(t)⁻¹`), every odd matrix coefficient `H_{2m+1} = 0` vanishes identically.
    (3) Exact 4D `D_4` discrete de Rham cochain identity `d_1 d_0 = 0` across all 32 triangles,
    exact 16-coset partition of unity of `q_0^{sym}`, and exact `L = 2^k` multiscale cochain
    intertwining `Q^{(k)} d_0 = (1 / 2^k) d_0^{(2^k)} Q_0^{(k)}` across all scales `k : ℕ`. -/
theorem thm_dch_palindromic_bch_and_cochain_tower :
    (∀ (G : Type*) [Group G] (A B : ℝ → G),
      (∀ t : ℝ, A (-t) = (A t)⁻¹) → (∀ t : ℝ, B (-t) = (B t)⁻¹) →
      ∀ t : ℝ, (A (-t / 2) * B (-t) * A (-t / 2)) = (A (t / 2) * B t * A (t / 2))⁻¹) ∧
    ((∀ (n : ℕ) (A B : Matrix (Fin n) (Fin n) ℝ) (t : ℝ),
        dchMatExp2 A (t / 2) * dchMatExp2 B t * dchMatExp2 A (t / 2) =
          1 + t • (A + B) + (t ^ 2 / 2) • ((A + B) * (A + B)) + dchStrang2Tail A B t) ∧
     (∀ (n : ℕ) (A B : Matrix (Fin n) (Fin n) ℝ),
        (∃ R4 : ℝ → Matrix (Fin n) (Fin n) ℝ,
          ∀ t : ℝ,
            dchMatExp3 A (t / 2) * dchMatExp3 B t * dchMatExp3 A (t / 2) =
              1 + t • (A + B) + (t ^ 2 / 2) • ((A + B) * (A + B)) +
              t ^ 3 • dchStrangCoeff3 A B + t ^ 4 • R4 t) ∧
        dchStrangCoeff2 A B = (1 / 2 : ℝ) • ((A + B) * (A + B)) ∧
        dchStrangCoeff3 A B - (1 / 6 : ℝ) • ((A + B) * (A + B) * (A + B)) =
          -(1 / 24 : ℝ) •
            (dchMatComm A (dchMatComm A B) + (2 : ℝ) • dchMatComm B (dchMatComm A B))) ∧
     (∀ (n : ℕ) (A B : Matrix (Fin n) (Fin n) ℝ) (t : ℝ),
        dchMatExp2 A t * dchMatExp2 B t =
          1 + t • (A + B) + (t ^ 2 / 2) • ((A + B) * (A + B) + dchMatComm A B) +
          (t ^ 3 / 2) • (A * A * B + A * B * B) + (t ^ 4 / 4) • (A * A * B * B)) ∧
     (dchMatComm dchWitnessMatA dchWitnessMatB ≠ 0 ∧
      (1 / 2 : ℝ) • dchMatComm dchWitnessMatA dchWitnessMatB ≠ 0) ∧
     (∀ (n N : ℕ) (H : Fin (N + 1) → Matrix (Fin n) (Fin n) ℝ),
        (∀ t : ℝ, (∑ k : Fin (N + 1), (-t) ^ k.val • H k) =
          ∑ k : Fin (N + 1), t ^ k.val • H k) →
        ∀ k : Fin (N + 1), k.val % 2 = 1 → H k = 0)) ∧
    ((∀ (p : Fin 4 → ℝ) (t : Fin 32), dchD1Apply p (dchD0 p) t = 0) ∧
     (∀ s : Fin 16, dchQ0Sym (dchCosetShift s) = if s = 0 then 1 else 0) ∧
     (∀ (p : Fin 4 → ℝ) (a : Fin 12),
        dchQ1Sym p a * dchD0 p a = (1 / 2 : ℂ) * dchD0 (fun μ => 2 * p μ) a * (dchQ0Sym p : ℂ)) ∧
     (∀ (k : ℕ) (p : Fin 4 → ℝ) (a : Fin 12),
        (∏ j : Fin k, dchQ1Sym (fun μ => (2 : ℝ) ^ j.val * p μ) a) * dchD0 p a =
          ((1 / 2 : ℂ) ^ k) * dchD0 (fun μ => (2 : ℝ) ^ k * p μ) a *
          (∏ j : Fin k, (dchQ0Sym (fun μ => (2 : ℝ) ^ j.val * p μ) : ℂ)))) := by
  refine ⟨?_,
    ⟨fun _ A B t => dch_strang2_exact_expansion A B t,
     fun _ A B => ⟨dch_strang3_exact_order3 A B, dch_strang3_commutator_coeff A B⟩,
     fun _ A B t => dch_trotter2_exact_expansion A B t,
     dch_witness_noncomm,
     fun _ _ H hEven => dch_matrix_even_generator_odd_zero H hEven⟩,
    ⟨dch_d1_d0_zero, dch_q0sym_cosets, dch_cochain_intertwine_step,
     dch_cochain_intertwine_tower⟩⟩
  · intro G _ A B hA hB t
    have hHalf : -t / 2 = -(t / 2) := by ring
    rw [hHalf, hA (t / 2), hB t]
    simp [mul_assoc]


/-! ## Section 5: Formal Nyquist Bandwidth-Doubling Obstruction for Local Nonlinearities -/

private theorem dch_phaseC_two_pi_int (n : ℤ) : phaseC ((n : ℝ) * (2 * Real.pi)) = 1 := by
  rw [phaseC_eq]
  have hArg : (n : ℝ) * (2 * Real.pi) = ((2 * n : ℤ) : ℝ) * Real.pi := by push_cast; ring
  rw [hArg, Real.cos_int_mul_pi, Real.sin_int_mul_pi]
  have hPow : (-1 : ℝ) ^ (2 * n) = 1 := by
    rw [zpow_mul]
    norm_num
  rw [hPow]
  simp

/-- Headline Theorem 5 (Formal Nyquist Bandwidth-Doubling Obstruction):
    For any finite Nyquist cutoff `K > 0`, the bandlimited modes `k_1 = k_2 = (3/4) K` lie strictly
    inside `[-K, K]`, yet their pointwise product has frequency `k_1 + k_2 = (3/2) K > K`, folds
    identically onto the aliased frequency `-(1/2) K` at every discrete Nyquist lattice site
    `x_n = n π / K`, and differs by an exact minus sign at the midpoint `x = π / (2 K)`.
    Consequently, no faithful bandlimited reconstruction operator `R` can intertwine pointwise
    squaring (or any local polynomial nonlinearity) with discrete lattice squaring at fixed `a > 0`. -/
theorem thm_dch_nyquist_bandwidth_doubling_nogo (K : ℝ) (hK : 0 < K) :
    let k1 : ℝ := (3 / 4) * K
    let k2 : ℝ := (3 / 4) * K
    let kSum : ℝ := (3 / 2) * K
    let kAlias : ℝ := -(1 / 2) * K
    (|k1| < K ∧ |k2| < K) ∧
    (k1 + k2 = kSum ∧ K < kSum ∧ |kAlias| < K) ∧
    (∀ x : ℝ, phaseC (k1 * x) * phaseC (k2 * x) = phaseC (kSum * x)) ∧
    (∀ n : ℤ, phaseC (kSum * ((n : ℝ) * (Real.pi / K))) =
      phaseC (kAlias * ((n : ℝ) * (Real.pi / K)))) ∧
    (let xMid : ℝ := Real.pi / (2 * K)
     phaseC (kSum * xMid) = -phaseC (kAlias * xMid) ∧
     phaseC (kSum * xMid) ≠ phaseC (kAlias * xMid)) ∧
    (∀ R : (ℤ → ℂ) → (ℝ → ℂ),
      R (fun n : ℤ => phaseC (kAlias * ((n : ℝ) * (Real.pi / K)))) =
        (fun x : ℝ => phaseC (kAlias * x)) →
      R (fun n : ℤ => (phaseC (k1 * ((n : ℝ) * (Real.pi / K)))) ^ 2) ≠
        (fun x : ℝ => (phaseC (k1 * x)) ^ 2)) := by
  dsimp only
  have hKne : K ≠ 0 := ne_of_gt hK
  have hAbs1 : |(3 / 4 : ℝ) * K| < K := by
    rw [abs_of_pos (by linarith)]
    linarith
  have hAbsAlias : |-(1 / 2 : ℝ) * K| < K := by
    rw [abs_of_neg (by linarith)]
    linarith
  have hProd : ∀ x : ℝ, phaseC (((3 / 4) * K) * x) * phaseC (((3 / 4) * K) * x) =
      phaseC (((3 / 2) * K) * x) := by
    intro x
    rw [phaseC_mul]
    congr 1
    ring
  have hAlias : ∀ n : ℤ,
      phaseC (((3 / 2) * K) * ((n : ℝ) * (Real.pi / K))) =
        phaseC ((-(1 / 2) * K) * ((n : ℝ) * (Real.pi / K))) := by
    intro n
    have hDiff :
        ((3 / 2) * K) * ((n : ℝ) * (Real.pi / K)) =
        ((-(1 / 2) * K) * ((n : ℝ) * (Real.pi / K))) + (n : ℝ) * (2 * Real.pi) := by
      field_simp [hKne]
      ring
    rw [hDiff, ← phaseC_mul, dch_phaseC_two_pi_int n, mul_one]
  have hMidNeg :
      phaseC (((3 / 2) * K) * (Real.pi / (2 * K))) =
        -phaseC ((-(1 / 2) * K) * (Real.pi / (2 * K))) := by
    have hShift :
        ((3 / 2) * K) * (Real.pi / (2 * K)) =
        ((-(1 / 2) * K) * (Real.pi / (2 * K))) + Real.pi := by
      field_simp [hKne]
      ring
    have hPi : phaseC Real.pi = -1 := by
      rw [phaseC_eq, Real.cos_pi, Real.sin_pi]
      simp
    rw [hShift, ← phaseC_mul, hPi]
    ring
  have hMidNe :
      phaseC (((3 / 2) * K) * (Real.pi / (2 * K))) ≠
        phaseC ((-(1 / 2) * K) * (Real.pi / (2 * K))) := by
    intro hEq
    rw [hMidNeg] at hEq
    have hZero : phaseC ((-(1 / 2) * K) * (Real.pi / (2 * K))) = 0 := by
      have h2 : (2 : ℂ) * phaseC ((-(1 / 2) * K) * (Real.pi / (2 * K))) = 0 := by
        linear_combination -hEq
      exact (mul_eq_zero.mp h2).resolve_left (by norm_num)
    have h1 := phaseC_mul_neg ((-(1 / 2) * K) * (Real.pi / (2 * K)))
    rw [hZero, zero_mul] at h1
    exact zero_ne_one h1
  refine ⟨⟨hAbs1, hAbs1⟩, ⟨by ring, by linarith, hAbsAlias⟩, hProd, hAlias,
    ⟨hMidNeg, hMidNe⟩, ?_⟩
  intro R hFaith hEq
  have hSampleSq :
      (fun n : ℤ => (phaseC (((3 / 4) * K) * ((n : ℝ) * (Real.pi / K)))) ^ 2) =
      (fun n : ℤ => phaseC ((-(1 / 2) * K) * ((n : ℝ) * (Real.pi / K)))) := by
    funext n
    rw [sq, hProd, hAlias]
  rw [hSampleSq, hFaith] at hEq
  have hAtMid := congrFun hEq (Real.pi / (2 * K))
  rw [sq, hProd] at hAtMid
  exact hMidNe hAtMid.symm

end DiscreteToContinuousHomomorphism
end Vibe
