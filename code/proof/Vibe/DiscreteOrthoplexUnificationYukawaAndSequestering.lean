module

public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Nat.Choose.Basic
public import Mathlib.LinearAlgebra.LinearIndependent.Defs
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Mathlib.Logic.Relation

import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Comp
import Mathlib.Analysis.Calculus.Deriv.Inv
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.Calculus.Deriv.Slope
import Mathlib.Analysis.Real.Pi.Bounds
import Mathlib.Analysis.SpecialFunctions.Log.Deriv
import Mathlib.Data.Nat.Choose.Sum
import Mathlib.LinearAlgebra.LinearIndependent.Basic
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Discrete Orthoplex Gauge Unification, Warped Zero-Mode Spectra, and Vacuum-Energy Sequestering

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing `∂β_d` face counts / Euler characteristic (`(10, 40, 80, 80, 32)`, `242`, `2`), the `10 x 10` `∂β_5` vertex Hodge-Laplacian `L_0` eigenbasis, abstract graded Dirac-Kahler identities, warped overlap positivity, exact rational 1-loop SM and split-multiplet gauge unification ratios and quartic proton-lifetime scaling, exact `HasDerivAt` discrete global Kaloper-Padilla vacuum-energy sequestering with connected cell-graph constancy, and exact Lucas-number `φ^16 + φ^(-16) = 2207` seesaw step rigidity.

Does not prove: Two-loop coupled Machacek-Vaughn RK4 trajectories, fixing `O(1)` UV gauge/Yukawa prefactors or finer bulk-flux moduli (`-4.37 sigma`, `chi^2 / dof = 2813.1`), explicit `B_1..B_4` / `242 x 242` `D_orth` / `L_1..L_4` spectra (constructed in TypeScript), Regge edge variations, the discrete local two-4-form cochain action (`Delta_Lambda_flux`), or dynamical dark-energy selection.

Detailed scope:
(1) exact combinatorial face counts `f_k(d) = 2^(k+1) * C(d, k+1)` for the `d`-orthoplex boundary
    `partial beta_d`, specializing at `d = 5` to `(10, 40, 80, 80, 32)`, total chain dimension
    `242` (from the general closed form `sum f_k(d) + 1 = 3^d`), and Euler characteristic `2`
    (from the general alternating identity `sum (-1)^k f_k(d) = 1 - (-1)^d`), the explicit
    `10 x 10` vertex Hodge-Laplacian `L_0` on `partial beta_5` (defined directly by its `D - A`
    adjacency formula, proving symmetry, complete orthogonal eigenbasis spanning `R^10` with
    eigenvalues `0` (x1), `8` (x5), `10` (x4), spectral completeness excluding all other
    eigenvalues, and `tr(L_0) = 80 = 1*0 + 5*8 + 4*10`), general finite-dimensional graded
    Dirac-Kahler operator `D = d + d^T` identities for an abstract nilpotent operator `d` with
    `d^2 = 0` (`D^T = D`, `D^2 = d d^T + d^T d`, `Gamma D + D Gamma = 0`, `Gamma D^2 = D^2 Gamma`,
    spectral plus/minus pairing, quadratic-form non-negativity, and harmonic-kernel equivalence),
    and strict positivity plus continuous `c -> 1/2` limit `1 / kL` of the warped zero-mode squared
    overlap ratio `(1 - 2c) / (1 - exp(-(1 - 2c) kL))`,
(2) exact rational one-loop Standard Model and split-multiplet gauge beta coefficients
    `(b_1, b_2, b_3)` computed directly from Standard Model and split Kaluza-Klein multiplet
    quantum numbers (with `k_1 = 5/3`), proving the exact unification ratios
    `B = (b_2 - b_3) / (b_1 - b_2)` for Minimal SM (`115/218`), `SU(5)` split adjoint plus
    electroweak-doublet scalar (`5/7`), `SU(5)` split adjoint fermion-only (`23/34`), `SU(5)` light
    color-triplet control (`1/2`), and `SO(5)` `MCHM_5` custodial top partners (`9/22`), the exact
    one-loop scale-independent RG invariant and triple-crossing equivalence
    `a_3(t_12) = a_1(t_12) <-> (a_2 - a_3)/(a_1 - a_2) = (b_2 - b_3)/(b_1 - b_2)`, dimension-6
    proton lifetime `C * M^4 / alpha^2` monotonicity and quartic scaling (`r >= 10` raises `tau_p`
    by `r^4 >= 10^4`), and strict separation of all nine untuned discrete geometric boundary
    candidates (`4 pi, 32, 12 pi, 24 phi, 4 pi^2, 40, 45, 32 sqrt(2), 16 pi^2`) from the unified
    interval `(35.0, 35.6)`,
(3) exact discrete Kaloper-Padilla global action variational stationarity (`HasDerivAt` with
    respect to `Lambda_bare` and `lam > 0`) on an arbitrary finite nonempty positive-volume
    discrete cell complex with fixed `(V_sigma, T_sigma)`, proving that every stationary point
    satisfies `Lambda_eff = Lambda_bare + lam^4 (rho_0 + Delta_rho) = (1 / (4 V_tot)) sum V_sigma
    T_sigma` with exact global cancellation `Lambda_eff(Delta_rho_2) - Lambda_eff(Delta_rho_1) = 0`,
    exact zero radiative derivative `HasDerivAt Lambda_eff_stationary 0 Delta_rho`, non-vacuous
    existence of a single `Delta_rho`-independent `(S_matter, sigma_glob)` stationary branch
    (`lam_stat _ = 1`, `sigma_glob u = (V_tot * mu^4) * u`) that directly inhabits the universal
    stationarity and derivative conjunct for all `Delta_rho : R`, linear unsequestered contrast,
    connected cell-graph constancy (`Lambda_cell u = Lambda_cell v` across adjacent cells implies
    a single global constant `Lambda_glob` factoring out of the volume sum, not a full reduction of
    local two-4-form sequestering to the global action, which retains an additional radiatively
    stable flux-ratio constant `Delta_Lambda_flux`), and exact golden-ratio Lucas-number
    anti-numerology step rigidity (`phi^2 = phi + 1`, `w = (3 - sqrt 5)/2`,
    `phi^16 + phi^(-16) = 2207`, `2206 < w^(-8) < 2207`) proving every single integer depth step
    `L -> L - 1` multiplies `(M w^(2 L))^4` by strictly more than `2206`.

Detailed exclusions:
- Two-loop coupled Machacek-Vaughn Runge-Kutta numerical trajectories, or fixing the `O(1)`
  ultraviolet gauge coupling normalization (`alpha_GUT^(-1)`) and `O(1)` Yukawa prefactors or
  finer bulk-flux moduli (needed to close the `-4.37 sigma` unification residual and the
  `chi^2 / dof = 2813.1` flavor floor), which remain open.
- Explicit simplicial boundary matrices `B_1..B_4`, the `242 x 242` Dirac operator `D_orth` on
  `partial beta_5`, or numerical Householder-QL diagonalization of higher `40 x 40` through
  `242 x 242` chain Laplacians `L_1..L_4` (constructed in the TypeScript lab rather than Lean,
  where `L_0` is defined directly by its `10 x 10` adjacency formula `D - A` and the Dirac-Kahler
  identities are proved for an abstract `d` with `d^2 = 0`).
- Eighteen-observable PDG/NuFIT flavor chi-squared fits or complex Takagi singular-value
  factorizations.
- Regge edge-length metric variations (`delta S / delta l_e = 0`), dynamical backreaction of
  `(V_sigma, T_sigma)`, the discrete 3-form/4-form cochain action, local `lam_cell` dynamics, or
  the additional radiatively stable flux-ratio constant `Delta_Lambda_flux` of local two-4-form
  sequestering.
- Dynamical determination of the bare residual dark-energy density from cosmological history
  selection or non-perturbative 4D quantum gravity.

Headline theorems:
1. `Vibe.DiscreteOrthoplexUnificationYukawaAndSequestering.thm_orthoplex_boundary_chain_complex_euler_and_hodge_spectrum`
2. `Vibe.DiscreteOrthoplexUnificationYukawaAndSequestering.thm_one_loop_split_multiplet_unification_ratio_and_proton_lifetime_scaling`
3. `Vibe.DiscreteOrthoplexUnificationYukawaAndSequestering.thm_discrete_kaloper_padilla_vacuum_sequestering_and_seesaw_step_rigidity`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace DiscreteOrthoplexUnificationYukawaAndSequestering

open scoped BigOperators Matrix

/-! ## Section 1: Orthoplex Boundary Chain Complex, Vertex Laplacian `L_0`, and Dirac-Kahler Algebra -/

/-- Exact number of `k`-dimensional simplices `f_k(d) = 2^(k+1) * C(d, k+1)` on the boundary
    `partial beta_d` of the regular `d`-orthoplex (cross-polytope). -/
def orthoplexFaceCount (d k : ℕ) : ℕ :=
  2 ^ (k + 1) * Nat.choose d (k + 1)

/-- Antipodal involution `i -> (i + 5) mod 10` on the ten vertices `{+e_0, ..., +e_4, -e_0, ..., -e_4}`
    of the regular 5-orthoplex boundary `partial beta_5`. -/
def orthoplexAntipode (i : Fin 10) : Fin 10 :=
  ⟨(i.val + 5) % 10, Nat.mod_lt _ (by decide)⟩

/-- Explicit `10 x 10` combinatorial vertex Hodge-Laplacian `L_0` on the regular 5-orthoplex
    boundary `partial beta_5`: diagonal entries equal vertex degree `8`, antipodal pairs
    (`|i - j| = 5`) equal `0`, and adjacent non-antipodal pairs equal `-1`. -/
def orthoplexVertexLaplacian : Matrix (Fin 10) (Fin 10) ℝ :=
  Matrix.of fun i j =>
    if i = j then 8
    else if i.val + 5 = j.val ∨ j.val + 5 = i.val then 0
    else -1

/-- Explicit complete orthogonal eigenbasis of `orthoplexVertexLaplacian` spanning `R^10`:
    index `0` is the constant vector (eigenvalue `0`), indices `1..5` are the five antipodal-odd
    pair differences `e_a - e_{a+5}` (eigenvalue `8`), and indices `6..9` are four pairwise
    orthogonal antipodal-even traceless Helmert vectors (eigenvalue `10`). -/
def orthoplexVertexEigenbasis (k : Fin 10) (i : Fin 10) : ℝ :=
  if k.val = 0 then
    1
  else if k.val ≤ 5 then
    let axis := k.val - 1
    if i.val = axis then 1
    else if i.val = axis + 5 then -1
    else 0
  else
    let m := k.val - 5
    let axis := i.val % 5
    if axis < m then 1
    else if axis = m then -(m : ℝ)
    else 0

/-- Exact eigenvalues corresponding to `orthoplexVertexEigenbasis`: `0` (x1), `8` (x5), `10` (x4). -/
def orthoplexVertexEigenvalue (k : Fin 10) : ℝ :=
  if k.val = 0 then 0
  else if k.val ≤ 5 then 8
  else 10

/-- General finite-dimensional signed Dirac-Kahler operator `D = d + d^T` built from a boundary
    matrix `d` on a finite chain space indexed by `ι`. -/
def diracKahlerOperator {ι : Type*} [Fintype ι] [DecidableEq ι] (d : Matrix ι ι ℝ) :
    Matrix ι ι ℝ :=
  d + dᵀ

/-- Total combinatorial Hodge-Laplacian `L = d d^T + d^T d` associated with a boundary matrix `d`. -/
def totalHodgeLaplacian {ι : Type*} [Fintype ι] [DecidableEq ι] (d : Matrix ι ι ℝ) :
    Matrix ι ι ℝ :=
  d * dᵀ + dᵀ * d

/-- Warped zero-mode squared overlap ratio `(1 - 2c) / (1 - exp(-(1 - 2c) kL))` with its continuous
    limit `1 / kL` at the flat-profile point `c = 1/2`. -/
def warpedZeroModeOverlapSq (c kL : ℝ) : ℝ :=
  if c = 1 / 2 then 1 / kL
  else (1 - 2 * c) / (1 - Real.exp (-(1 - 2 * c) * kL))

private lemma orthoplex_total_chain_dim (d : ℕ) :
    (∑ k ∈ Finset.range d, orthoplexFaceCount d k) + 1 = 3 ^ d := by
  have hBinom : (2 + 1 : ℕ) ^ d = ∑ m ∈ Finset.range (d + 1), 2 ^ m * 1 ^ (d - m) * Nat.choose d m :=
    add_pow 2 1 d
  rw [show (2 + 1 : ℕ) = 3 by norm_num] at hBinom
  rw [Finset.sum_range_succ'] at hBinom
  simp only [one_pow, mul_one, pow_zero, Nat.choose_zero_right] at hBinom
  simpa only [orthoplexFaceCount] using hBinom.symm

private lemma orthoplex_euler_alternating_sum (d : ℕ) :
    ∑ k ∈ Finset.range d, (-1 : ℤ) ^ k * (orthoplexFaceCount d k : ℤ) = 1 - (-1 : ℤ) ^ d := by
  have hBinom :
      ((-2 : ℤ) + 1) ^ d =
        ∑ m ∈ Finset.range (d + 1), (-2 : ℤ) ^ m * (1 : ℤ) ^ (d - m) * (Nat.choose d m : ℤ) :=
    add_pow (-2 : ℤ) 1 d
  rw [show (-2 + 1 : ℤ) = -1 by norm_num] at hBinom
  rw [Finset.sum_range_succ'] at hBinom
  simp only [one_pow, mul_one, pow_zero, Nat.choose_zero_right, Nat.cast_one] at hBinom
  have hTerm :
      ∀ k ∈ Finset.range d,
        (-2 : ℤ) ^ (k + 1) * (Nat.choose d (k + 1) : ℤ) =
          -((-1 : ℤ) ^ k * (orthoplexFaceCount d k : ℤ)) := by
    intro k _
    unfold orthoplexFaceCount
    push_cast
    rw [show (-2 : ℤ) = (-1 : ℤ) * 2 by norm_num, mul_pow, pow_succ]
    ring
  rw [Finset.sum_congr rfl hTerm, Finset.sum_neg_distrib] at hBinom
  linarith

private lemma orthoplex_d5_counts :
    orthoplexFaceCount 5 0 = 10 ∧
    orthoplexFaceCount 5 1 = 40 ∧
    orthoplexFaceCount 5 2 = 80 ∧
    orthoplexFaceCount 5 3 = 80 ∧
    orthoplexFaceCount 5 4 = 32 ∧
    (∑ k ∈ Finset.range 5, orthoplexFaceCount 5 k) = 242 ∧
    (10 - 40 + 80 - 80 + 32 : ℤ) = 2 := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, by norm_num⟩
  · decide
  · decide
  · decide
  · decide
  · decide
  · have h5 := orthoplex_total_chain_dim 5
    omega

private lemma orthoplexAntipode_involutive (i : Fin 10) :
    orthoplexAntipode (orthoplexAntipode i) = i := by
  fin_cases i <;> decide

private lemma orthoplexAntipode_ne_self (i : Fin 10) :
    orthoplexAntipode i ≠ i := by
  fin_cases i <;> decide

private lemma orthoplexAntipode_iff (i j : Fin 10) :
    (i.val + 5 = j.val ∨ j.val + 5 = i.val) ↔ j = orthoplexAntipode i := by
  fin_cases i <;> fin_cases j <;> decide

private lemma orthoplexVertexLaplacian_symm :
    orthoplexVertexLaplacianᵀ = orthoplexVertexLaplacian := by
  ext i j
  simp only [Matrix.transpose_apply, orthoplexVertexLaplacian, Matrix.of_apply]
  by_cases hEq : j = i
  · subst hEq
    simp only [↓reduceIte]
  · have hNe : i ≠ j := Ne.symm hEq
    simp only [hEq, hNe, ↓reduceIte]
    have hOr : (j.val + 5 = i.val ∨ i.val + 5 = j.val) ↔ (i.val + 5 = j.val ∨ j.val + 5 = i.val) :=
      Or.comm
    by_cases hAnti : i.val + 5 = j.val ∨ j.val + 5 = i.val
    · simp only [hAnti, hOr.mpr hAnti, ↓reduceIte]
    · simp only [hAnti, mt hOr.mp hAnti, ↓reduceIte]

private lemma orthoplexVertexLaplacian_entry_decomp (i j : Fin 10) :
    orthoplexVertexLaplacian i j =
      (if j = i then (9 : ℝ) else 0) + (if j = orthoplexAntipode i then (1 : ℝ) else 0) - 1 := by
  simp only [orthoplexVertexLaplacian, Matrix.of_apply, orthoplexAntipode_iff]
  by_cases h1 : i = j
  · subst h1
    have hAntiNe : i ≠ orthoplexAntipode i := (orthoplexAntipode_ne_self i).symm
    simp only [↓reduceIte, hAntiNe]
    norm_num
  · have h1' : j ≠ i := Ne.symm h1
    by_cases h2 : j = orthoplexAntipode i
    · subst h2
      have hAntiNe : orthoplexAntipode i ≠ i := orthoplexAntipode_ne_self i
      have hAntiNe' : i ≠ orthoplexAntipode i := hAntiNe.symm
      simp only [hAntiNe, hAntiNe', ↓reduceIte]
      norm_num
    · simp only [h1, h1', h2, ↓reduceIte]
      norm_num

private lemma orthoplexVertexLaplacian_mulVec (v : Fin 10 → ℝ) (i : Fin 10) :
    (orthoplexVertexLaplacian *ᵥ v) i =
      9 * v i + v (orthoplexAntipode i) - ∑ j : Fin 10, v j := by
  rw [Matrix.mulVec, dotProduct]
  have hRw :
      ∀ j : Fin 10,
        orthoplexVertexLaplacian i j * v j =
          (if j = i then 9 * v j else 0) +
          (if j = orthoplexAntipode i then v j else 0) - v j := by
    intro j
    rw [orthoplexVertexLaplacian_entry_decomp i j]
    split_ifs <;> ring
  simp_rw [hRw]
  rw [Finset.sum_sub_distrib, Finset.sum_add_distrib]
  simp only [Finset.sum_ite_eq', Finset.mem_univ, ↓reduceIte]

private lemma fin10_sum (f : Fin 10 → ℝ) :
    ∑ i : Fin 10, f i =
      f 0 + f 1 + f 2 + f 3 + f 4 + f 5 + f 6 + f 7 + f 8 + f 9 := by
  simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, add_zero]
  change f 0 + (f 1 + (f 2 + (f 3 + (f 4 + (f 5 + (f 6 + (f 7 + (f 8 + f 9)))))))) = _
  ring

private lemma orthoplexVertexEigenbasis_eigen (k : Fin 10) :
    orthoplexVertexLaplacian *ᵥ orthoplexVertexEigenbasis k =
      orthoplexVertexEigenvalue k • orthoplexVertexEigenbasis k := by
  ext i
  rw [orthoplexVertexLaplacian_mulVec, Pi.smul_apply, smul_eq_mul, fin10_sum]
  fin_cases k <;> fin_cases i <;>
    norm_num [orthoplexVertexEigenbasis, orthoplexVertexEigenvalue, orthoplexAntipode]

private lemma orthoplexVertexEigenbasis_normSq (k : Fin 10) :
    0 < dotProduct (orthoplexVertexEigenbasis k) (orthoplexVertexEigenbasis k) := by
  rw [dotProduct, fin10_sum]
  fin_cases k <;> norm_num [orthoplexVertexEigenbasis]

private lemma orthoplexVertexEigenbasis_orthogonal (k l : Fin 10) (hNe : k ≠ l) :
    dotProduct (orthoplexVertexEigenbasis k) (orthoplexVertexEigenbasis l) = 0 := by
  rw [dotProduct, fin10_sum]
  fin_cases k <;> fin_cases l <;> first | exact (hNe rfl).elim | norm_num [orthoplexVertexEigenbasis]

private lemma orthoplexVertexEigenbasis_linearIndependent :
    LinearIndependent ℝ orthoplexVertexEigenbasis := by
  rw [linearIndependent_iff']
  intro s g hSum k hk
  have hDot :
      dotProduct (orthoplexVertexEigenbasis k) (∑ j ∈ s, g j • orthoplexVertexEigenbasis j) = 0 := by
    rw [hSum, dotProduct_zero]
  rw [dotProduct_sum] at hDot
  have hTerms :
      ∀ j ∈ s,
        dotProduct (orthoplexVertexEigenbasis k) (g j • orthoplexVertexEigenbasis j) =
          if j = k then g k * dotProduct (orthoplexVertexEigenbasis k) (orthoplexVertexEigenbasis k)
          else 0 := by
    intro j _
    rw [dotProduct_smul, smul_eq_mul]
    by_cases hEq : j = k
    · subst hEq
      simp only [↓reduceIte]
    · simp only [hEq, ↓reduceIte, orthoplexVertexEigenbasis_orthogonal k j (Ne.symm hEq), mul_zero]
  rw [Finset.sum_congr rfl hTerms, Finset.sum_ite_eq' s k] at hDot
  simp only [hk, ↓reduceIte] at hDot
  have hPos := orthoplexVertexEigenbasis_normSq k
  exact (mul_eq_zero.mp hDot).resolve_right hPos.ne'

private lemma orthoplexVertexEigenbasis_expansion (x : Fin 10 → ℝ) :
    x = ∑ k : Fin 10,
      (dotProduct x (orthoplexVertexEigenbasis k) /
        dotProduct (orthoplexVertexEigenbasis k) (orthoplexVertexEigenbasis k)) •
        orthoplexVertexEigenbasis k := by
  ext i
  rw [Finset.sum_apply, fin10_sum]
  simp only [Pi.smul_apply, smul_eq_mul, dotProduct, fin10_sum]
  fin_cases i <;> norm_num [orthoplexVertexEigenbasis] <;> ring

private lemma orthoplexVertexLaplacian_complete_spectrum (v : Fin 10 → ℝ) (μ : ℝ)
    (hv : v ≠ 0) (hEig : orthoplexVertexLaplacian *ᵥ v = μ • v) :
    μ = 0 ∨ μ = 8 ∨ μ = 10 := by
  have hExist : ∃ k : Fin 10, dotProduct v (orthoplexVertexEigenbasis k) ≠ 0 := by
    by_contra hAll
    push Not at hAll
    apply hv
    rw [orthoplexVertexEigenbasis_expansion v]
    apply Finset.sum_eq_zero
    intro k _
    rw [hAll k, zero_div, zero_smul]
  rcases hExist with ⟨k, hk⟩
  have h1 :
      dotProduct (orthoplexVertexLaplacian *ᵥ v) (orthoplexVertexEigenbasis k) =
        μ * dotProduct v (orthoplexVertexEigenbasis k) := by
    rw [hEig, smul_dotProduct, smul_eq_mul]
  have h2 :
      dotProduct (orthoplexVertexLaplacian *ᵥ v) (orthoplexVertexEigenbasis k) =
        orthoplexVertexEigenvalue k * dotProduct v (orthoplexVertexEigenbasis k) := by
    rw [dotProduct_comm, Matrix.dotProduct_mulVec, ← Matrix.mulVec_transpose,
      orthoplexVertexLaplacian_symm, orthoplexVertexEigenbasis_eigen k, smul_dotProduct,
      smul_eq_mul, dotProduct_comm]
  have hEq : μ = orthoplexVertexEigenvalue k := mul_right_cancel₀ hk (h1.symm.trans h2)
  rw [hEq]
  fin_cases k <;> norm_num [orthoplexVertexEigenvalue]

private lemma orthoplexVertexLaplacian_trace_eq :
    Matrix.trace orthoplexVertexLaplacian = 80 ∧
    (∑ k : Fin 10, orthoplexVertexEigenvalue k) = 80 ∧
    ((1 : ℝ) * 0 + 5 * 8 + 4 * 10 = 80) := by
  refine ⟨?_, ?_, by norm_num⟩
  · rw [Matrix.trace, fin10_sum]
    norm_num [Matrix.diag, orthoplexVertexLaplacian]
  · rw [fin10_sum]
    norm_num [orthoplexVertexEigenvalue]

private lemma diracKahler_algebra {ι : Type*} [Fintype ι] [DecidableEq ι]
    (d Γ : Matrix ι ι ℝ)
    (hd : d * d = 0)
    (hΓsq : Γ * Γ = 1)
    (hΓsymm : Γᵀ = Γ)
    (hΓanti : Γ * d + d * Γ = 0) :
    (diracKahlerOperator d)ᵀ = diracKahlerOperator d ∧
    diracKahlerOperator d * diracKahlerOperator d = totalHodgeLaplacian d ∧
    Γ * diracKahlerOperator d + diracKahlerOperator d * Γ = 0 ∧
    Γ * totalHodgeLaplacian d = totalHodgeLaplacian d * Γ ∧
    (∀ v : ι → ℝ,
      dotProduct v ((diracKahlerOperator d * diracKahlerOperator d) *ᵥ v) =
        dotProduct (diracKahlerOperator d *ᵥ v) (diracKahlerOperator d *ᵥ v) ∧
      0 ≤ dotProduct v ((diracKahlerOperator d * diracKahlerOperator d) *ᵥ v) ∧
      (totalHodgeLaplacian d *ᵥ v = 0 ↔ d *ᵥ v = 0 ∧ dᵀ *ᵥ v = 0)) ∧
    (∀ (v : ι → ℝ) (μ : ℝ),
      diracKahlerOperator d *ᵥ v = μ • v →
      diracKahlerOperator d *ᵥ (Γ *ᵥ v) = (-μ) • (Γ *ᵥ v) ∧ (v ≠ 0 → Γ *ᵥ v ≠ 0)) := by
  have hSymm : (diracKahlerOperator d)ᵀ = diracKahlerOperator d := by
    unfold diracKahlerOperator
    rw [Matrix.transpose_add, Matrix.transpose_transpose, add_comm]
  have hdTsq : dᵀ * dᵀ = 0 := by
    rw [← Matrix.transpose_mul, hd, Matrix.transpose_zero]
  have hSq : diracKahlerOperator d * diracKahlerOperator d = totalHodgeLaplacian d := by
    unfold diracKahlerOperator totalHodgeLaplacian
    rw [Matrix.add_mul, Matrix.mul_add, Matrix.mul_add, hd, hdTsq, zero_add, add_zero]
  have hΓantiT : Γ * dᵀ + dᵀ * Γ = 0 := by
    have hT := congrArg Matrix.transpose hΓanti
    rw [Matrix.transpose_add, Matrix.transpose_mul, Matrix.transpose_mul, hΓsymm,
      Matrix.transpose_zero, add_comm] at hT
    exact hT
  have hAnti : Γ * diracKahlerOperator d + diracKahlerOperator d * Γ = 0 := by
    unfold diracKahlerOperator
    rw [Matrix.mul_add, Matrix.add_mul]
    calc
      Γ * d + Γ * dᵀ + (d * Γ + dᵀ * Γ) = (Γ * d + d * Γ) + (Γ * dᵀ + dᵀ * Γ) := by
        abel
      _ = 0 + 0 := by rw [hΓanti, hΓantiT]
      _ = 0 := add_zero 0
  have hΓD : Γ * diracKahlerOperator d = -(diracKahlerOperator d * Γ) :=
    eq_neg_of_add_eq_zero_left hAnti
  have hComm : Γ * totalHodgeLaplacian d = totalHodgeLaplacian d * Γ := by
    rw [← hSq, ← Matrix.mul_assoc, hΓD, Matrix.neg_mul, Matrix.mul_assoc, hΓD,
      Matrix.mul_neg, neg_neg, Matrix.mul_assoc]
  have hQuad : ∀ v : ι → ℝ,
      dotProduct v ((diracKahlerOperator d * diracKahlerOperator d) *ᵥ v) =
        dotProduct (diracKahlerOperator d *ᵥ v) (diracKahlerOperator d *ᵥ v) ∧
      0 ≤ dotProduct v ((diracKahlerOperator d * diracKahlerOperator d) *ᵥ v) ∧
      (totalHodgeLaplacian d *ᵥ v = 0 ↔ d *ᵥ v = 0 ∧ dᵀ *ᵥ v = 0) := by
    intro v
    have hDotEq :
        dotProduct v ((diracKahlerOperator d * diracKahlerOperator d) *ᵥ v) =
          dotProduct (diracKahlerOperator d *ᵥ v) (diracKahlerOperator d *ᵥ v) := by
      rw [← Matrix.mulVec_mulVec, Matrix.dotProduct_mulVec, ← Matrix.mulVec_transpose, hSymm,
        dotProduct_comm]
    have hNonneg : 0 ≤ dotProduct v ((diracKahlerOperator d * diracKahlerOperator d) *ᵥ v) := by
      rw [hDotEq, dotProduct]
      exact Finset.sum_nonneg fun i _ => mul_self_nonneg _
    have hHarmonic : totalHodgeLaplacian d *ᵥ v = 0 ↔ d *ᵥ v = 0 ∧ dᵀ *ᵥ v = 0 := by
      constructor
      · intro hZero
        have hSumZero :
            dotProduct (dᵀ *ᵥ v) (dᵀ *ᵥ v) + dotProduct (d *ᵥ v) (d *ᵥ v) = 0 := by
          have hAdj : ∀ M : Matrix ι ι ℝ,
              dotProduct v ((M * Mᵀ) *ᵥ v) = dotProduct (Mᵀ *ᵥ v) (Mᵀ *ᵥ v) := fun M => by
            rw [← Matrix.mulVec_mulVec, Matrix.dotProduct_mulVec, ← Matrix.mulVec_transpose]
          have hAdjT : dotProduct v ((dᵀ * d) *ᵥ v) = dotProduct (d *ᵥ v) (d *ᵥ v) := by
            simpa only [Matrix.transpose_transpose] using hAdj dᵀ
          have h1 :
              dotProduct v (totalHodgeLaplacian d *ᵥ v) =
                dotProduct (dᵀ *ᵥ v) (dᵀ *ᵥ v) + dotProduct (d *ᵥ v) (d *ᵥ v) := by
            unfold totalHodgeLaplacian
            rw [Matrix.add_mulVec, dotProduct_add, hAdj d, hAdjT]
          rw [hZero, dotProduct_zero] at h1
          exact h1.symm
        have hN1 : 0 ≤ dotProduct (dᵀ *ᵥ v) (dᵀ *ᵥ v) :=
          Finset.sum_nonneg fun i _ => mul_self_nonneg _
        have hN2 : 0 ≤ dotProduct (d *ᵥ v) (d *ᵥ v) :=
          Finset.sum_nonneg fun i _ => mul_self_nonneg _
        have hZ1 : dotProduct (dᵀ *ᵥ v) (dᵀ *ᵥ v) = 0 := by linarith
        have hZ2 : dotProduct (d *ᵥ v) (d *ᵥ v) = 0 := by linarith
        have hVecZero : ∀ u : ι → ℝ, dotProduct u u = 0 → u = 0 := by
          intro u hu
          ext i
          have hTerm :=
            (Finset.sum_eq_zero_iff_of_nonneg (fun j (_ : j ∈ Finset.univ) => mul_self_nonneg (u j))).mp
              hu i (Finset.mem_univ i)
          exact mul_self_eq_zero.mp hTerm
        exact ⟨hVecZero _ hZ2, hVecZero _ hZ1⟩
      · rintro ⟨hdv, hdTv⟩
        unfold totalHodgeLaplacian
        rw [Matrix.add_mulVec, ← Matrix.mulVec_mulVec, ← Matrix.mulVec_mulVec, hdv, hdTv,
          Matrix.mulVec_zero, Matrix.mulVec_zero, add_zero]
    exact ⟨hDotEq, hNonneg, hHarmonic⟩
  have hPair : ∀ (v : ι → ℝ) (μ : ℝ),
      diracKahlerOperator d *ᵥ v = μ • v →
      diracKahlerOperator d *ᵥ (Γ *ᵥ v) = (-μ) • (Γ *ᵥ v) ∧ (v ≠ 0 → Γ *ᵥ v ≠ 0) := by
    intro v μ hEig
    have hDΓ : diracKahlerOperator d * Γ = -(Γ * diracKahlerOperator d) :=
      eq_neg_of_add_eq_zero_right hAnti
    refine ⟨?_, ?_⟩
    · rw [Matrix.mulVec_mulVec, hDΓ, Matrix.neg_mulVec, ← Matrix.mulVec_mulVec, hEig,
        Matrix.mulVec_smul, neg_smul]
    · intro hv hΓv
      apply hv
      have hBack : Γ *ᵥ (Γ *ᵥ v) = v := by
        rw [Matrix.mulVec_mulVec, hΓsq, Matrix.one_mulVec]
      rw [hΓv, Matrix.mulVec_zero] at hBack
      exact hBack.symm
  exact ⟨hSymm, hSq, hAnti, hComm, hQuad, hPair⟩

private lemma warpedZeroModeOverlapSq_pos_and_limit (kL : ℝ) (hkL : 0 < kL) :
    (∀ c : ℝ, 0 < warpedZeroModeOverlapSq c kL) ∧
    warpedZeroModeOverlapSq (1 / 2) kL = 1 / kL ∧
    Filter.Tendsto (fun c : ℝ => (1 - 2 * c) / (1 - Real.exp (-(1 - 2 * c) * kL)))
      (nhdsWithin (1 / 2) {(1 / 2)}ᶜ) (nhds (1 / kL)) := by
  have hPos : ∀ c : ℝ, 0 < warpedZeroModeOverlapSq c kL := by
    intro c
    unfold warpedZeroModeOverlapSq
    by_cases hc : c = 1 / 2
    · simp only [hc, ↓reduceIte]
      exact div_pos one_pos hkL
    · simp only [hc, ↓reduceIte]
      have hNe : 1 - 2 * c ≠ 0 := by intro h; apply hc; linarith
      rcases lt_or_gt_of_ne hNe with hNeg | hPosNum
      · have hExpArgPos : 0 < -(1 - 2 * c) * kL := mul_pos (neg_pos.mpr hNeg) hkL
        have hExpGtOne : 1 < Real.exp (-(1 - 2 * c) * kL) := Real.one_lt_exp_iff.mpr hExpArgPos
        exact div_pos_of_neg_of_neg hNeg (sub_neg.mpr hExpGtOne)
      · have hExpArgNeg : -(1 - 2 * c) * kL < 0 :=
          mul_neg_of_neg_of_pos (neg_neg_of_pos hPosNum) hkL
        have hExpLtOne : Real.exp (-(1 - 2 * c) * kL) < 1 := Real.exp_lt_one_iff.mpr hExpArgNeg
        exact div_pos hPosNum (sub_pos.mpr hExpLtOne)
  have hAtHalf : warpedZeroModeOverlapSq (1 / 2) kL = 1 / kL := by
    unfold warpedZeroModeOverlapSq
    simp only [↓reduceIte]
  have hLim :
      Filter.Tendsto (fun c : ℝ => (1 - 2 * c) / (1 - Real.exp (-(1 - 2 * c) * kL)))
        (nhdsWithin (1 / 2) {(1 / 2)}ᶜ) (nhds (1 / kL)) := by
    let g : ℝ → ℝ := fun c => 1 - Real.exp (-(1 - 2 * c) * kL)
    have hg0 : g (1 / 2) = 0 := by
      dsimp only [g]
      norm_num
    have hInner : HasDerivAt (fun c : ℝ => -(1 - 2 * c) * kL) (2 * kL) (1 / 2) := by
      have hFunEq : (fun c : ℝ => -(1 - 2 * c) * kL) = (fun c : ℝ => (2 * c - 1) * kL) := by
        funext c
        ring
      rw [hFunEq]
      simpa only [mul_one] using
        (((hasDerivAt_id' (1 / 2 : ℝ)).const_mul (2 : ℝ)).sub_const (1 : ℝ)).mul_const kL
    have hExp : HasDerivAt (fun c : ℝ => Real.exp (-(1 - 2 * c) * kL)) (2 * kL) (1 / 2) := by
      have hComp := (Real.hasDerivAt_exp (-(1 - 2 * (1 / 2 : ℝ)) * kL)).comp (1 / 2) hInner
      have hZero : -(1 - 2 * (1 / 2 : ℝ)) * kL = 0 := by ring
      rw [hZero, Real.exp_zero, one_mul] at hComp
      exact hComp
    have hgDeriv : HasDerivAt g (-(2 * kL)) (1 / 2) :=
      hExp.const_sub (1 : ℝ)
    have hSlope :
        Filter.Tendsto (slope g (1 / 2)) (nhdsWithin (1 / 2) {(1 / 2)}ᶜ) (nhds (-(2 * kL))) :=
      hasDerivAt_iff_tendsto_slope.mp hgDeriv
    have hDenNe : -(2 * kL) ≠ 0 := by linarith
    have hDiv :
        Filter.Tendsto (fun c : ℝ => (-2 : ℝ) / slope g (1 / 2) c)
          (nhdsWithin (1 / 2) {(1 / 2)}ᶜ) (nhds ((-2 : ℝ) / -(2 * kL))) :=
      tendsto_const_nhds.div hSlope hDenNe
    have hValEq : (-2 : ℝ) / -(2 * kL) = 1 / kL := by
      field_simp [hkL.ne']
    rw [hValEq] at hDiv
    refine hDiv.congr' ?_
    filter_upwards [self_mem_nhdsWithin] with c _
    rw [slope_def_field, hg0, sub_zero]
    dsimp only [g]
    have hNum : 1 - 2 * c = -2 * (c - 1 / 2) := by ring
    rw [hNum, div_div_eq_mul_div, mul_comm (-2 : ℝ) (c - 1 / 2)]
  exact ⟨hPos, hAtHalf, hLim⟩

/-- **Headline Theorem 1:** Exact combinatorial face counts `f_k(d) = 2^(k+1) * C(d, k+1)` of the
    `d`-orthoplex boundary `partial beta_d` (total chain dimension `3^d - 1`, general Euler sum
    `1 - (-1)^d`, and `d = 5` face vector `(10, 40, 80, 80, 32)` with dimension `242` and Euler
    characteristic `2`), explicit `10 x 10` vertex Hodge-Laplacian `L_0` symmetry, complete
    orthogonal eigenbasis spanning `R^10` with eigenvalues `0` (x1), `8` (x5), `10` (x4),
    spectral completeness, and trace `80`, general finite-dimensional graded Dirac-Kahler operator
    identities (`D^T = D`, `D^2 = d d^T + d^T d`, `Gamma D + D Gamma = 0`, `Gamma D^2 = D^2 Gamma`,
    non-negative quadratic form, harmonic-kernel characterization, and chiral eigenvalue pairing),
    and strict positivity with continuous `c -> 1/2` limit `1 / kL` of the warped zero-mode squared
    overlap ratio. -/
theorem thm_orthoplex_boundary_chain_complex_euler_and_hodge_spectrum :
    (orthoplexFaceCount 5 0 = 10 ∧
      orthoplexFaceCount 5 1 = 40 ∧
      orthoplexFaceCount 5 2 = 80 ∧
      orthoplexFaceCount 5 3 = 80 ∧
      orthoplexFaceCount 5 4 = 32 ∧
      (∑ k ∈ Finset.range 5, orthoplexFaceCount 5 k) = 242 ∧
      (10 - 40 + 80 - 80 + 32 : ℤ) = 2) ∧
    (∀ d : ℕ, (∑ k ∈ Finset.range d, orthoplexFaceCount d k) + 1 = 3 ^ d) ∧
    (∀ d : ℕ,
      ∑ k ∈ Finset.range d, (-1 : ℤ) ^ k * (orthoplexFaceCount d k : ℤ) = 1 - (-1 : ℤ) ^ d) ∧
    (orthoplexVertexLaplacianᵀ = orthoplexVertexLaplacian ∧
      (∀ k : Fin 10,
        orthoplexVertexLaplacian *ᵥ orthoplexVertexEigenbasis k =
          orthoplexVertexEigenvalue k • orthoplexVertexEigenbasis k) ∧
      (∀ k : Fin 10, 0 < dotProduct (orthoplexVertexEigenbasis k) (orthoplexVertexEigenbasis k)) ∧
      (∀ k l : Fin 10, k ≠ l →
        dotProduct (orthoplexVertexEigenbasis k) (orthoplexVertexEigenbasis l) = 0) ∧
      LinearIndependent ℝ orthoplexVertexEigenbasis ∧
      (∀ x : Fin 10 → ℝ,
        x = ∑ k : Fin 10,
          (dotProduct x (orthoplexVertexEigenbasis k) /
            dotProduct (orthoplexVertexEigenbasis k) (orthoplexVertexEigenbasis k)) •
            orthoplexVertexEigenbasis k) ∧
      (∀ (v : Fin 10 → ℝ) (μ : ℝ),
        v ≠ 0 → orthoplexVertexLaplacian *ᵥ v = μ • v → μ = 0 ∨ μ = 8 ∨ μ = 10) ∧
      Matrix.trace orthoplexVertexLaplacian = 80 ∧
      (∑ k : Fin 10, orthoplexVertexEigenvalue k) = 80 ∧
      ((1 : ℝ) * 0 + 5 * 8 + 4 * 10 = 80)) ∧
    (∀ {ι : Type} [Fintype ι] [DecidableEq ι] (d Γ : Matrix ι ι ℝ),
      d * d = 0 → Γ * Γ = 1 → Γᵀ = Γ → Γ * d + d * Γ = 0 →
      (diracKahlerOperator d)ᵀ = diracKahlerOperator d ∧
      diracKahlerOperator d * diracKahlerOperator d = totalHodgeLaplacian d ∧
      Γ * diracKahlerOperator d + diracKahlerOperator d * Γ = 0 ∧
      Γ * totalHodgeLaplacian d = totalHodgeLaplacian d * Γ ∧
      (∀ v : ι → ℝ,
        dotProduct v ((diracKahlerOperator d * diracKahlerOperator d) *ᵥ v) =
          dotProduct (diracKahlerOperator d *ᵥ v) (diracKahlerOperator d *ᵥ v) ∧
        0 ≤ dotProduct v ((diracKahlerOperator d * diracKahlerOperator d) *ᵥ v) ∧
        (totalHodgeLaplacian d *ᵥ v = 0 ↔ d *ᵥ v = 0 ∧ dᵀ *ᵥ v = 0)) ∧
      (∀ (v : ι → ℝ) (μ : ℝ),
        diracKahlerOperator d *ᵥ v = μ • v →
        diracKahlerOperator d *ᵥ (Γ *ᵥ v) = (-μ) • (Γ *ᵥ v) ∧ (v ≠ 0 → Γ *ᵥ v ≠ 0))) ∧
    (∀ kL : ℝ, 0 < kL →
      (∀ c : ℝ, 0 < warpedZeroModeOverlapSq c kL) ∧
      warpedZeroModeOverlapSq (1 / 2) kL = 1 / kL ∧
      Filter.Tendsto (fun c : ℝ => (1 - 2 * c) / (1 - Real.exp (-(1 - 2 * c) * kL)))
        (nhdsWithin (1 / 2) {(1 / 2)}ᶜ) (nhds (1 / kL))) := by
  refine ⟨orthoplex_d5_counts, orthoplex_total_chain_dim, orthoplex_euler_alternating_sum,
    ⟨orthoplexVertexLaplacian_symm, orthoplexVertexEigenbasis_eigen,
      orthoplexVertexEigenbasis_normSq, orthoplexVertexEigenbasis_orthogonal,
      orthoplexVertexEigenbasis_linearIndependent, orthoplexVertexEigenbasis_expansion,
      orthoplexVertexLaplacian_complete_spectrum, orthoplexVertexLaplacian_trace_eq.1,
      orthoplexVertexLaplacian_trace_eq.2.1, orthoplexVertexLaplacian_trace_eq.2.2⟩,
    fun d Γ hd hΓsq hΓsymm hΓanti => diracKahler_algebra d Γ hd hΓsq hΓsymm hΓanti,
    warpedZeroModeOverlapSq_pos_and_limit⟩

/-! ## Section 2: One-Loop Split-Multiplet Unification Ratios and Proton Lifetime Scaling -/

/-- Rational specification of a Standard Model gauge multiplet under `U(1)_Y x SU(2)_L x SU(3)_C`
    with `SU(5)` hypercharge normalization `k_1 = 5/3`. -/
structure GaugeMultipletSpec where
  multiplicity : ℚ
  isScalar : Bool
  dimSU2 : ℚ
  dimSU3 : ℚ
  dynkinU1 : ℚ
  dynkinSU2 : ℚ
  dynkinSU3 : ℚ

/-- `SU(5)`-normalized hypercharge Dynkin index `(3/5) Y^2` (corresponding to `k_1 = 5/3`). -/
def normalizedHyperchargeIndex (Y : ℚ) : ℚ :=
  (3 / 5 : ℚ) * Y ^ 2

/-- Constructor for a Standard Model gauge multiplet with explicit multiplicity (Weyl fermion = 1,
    Dirac fermion = 2, complex scalar = 1), color/weak dimensions and Dynkin indices, and
    hypercharge `Y`. -/
def mkGaugeMultiplet (mult : ℚ) (isScalar : Bool) (dimC dimW dynC dynW Y : ℚ) :
    GaugeMultipletSpec :=
  { multiplicity := mult
    isScalar := isScalar
    dimSU2 := dimW
    dimSU3 := dimC
    dynkinU1 := normalizedHyperchargeIndex Y
    dynkinSU2 := dynW
    dynkinSU3 := dynC }

/-- Exact rational one-loop Standard Model and split-multiplet gauge beta-coefficient shift
    `(Delta b_1, Delta b_2, Delta b_3)` contributed by a single gauge multiplet. -/
def multipletOneLoopShift (m : GaugeMultipletSpec) : ℚ × ℚ × ℚ :=
  let spinFactor : ℚ := if m.isScalar then 1 / 3 else 2 / 3
  (spinFactor * (m.multiplicity * m.dimSU2 * m.dimSU3) * m.dynkinU1,
   spinFactor * (m.multiplicity * m.dimSU3) * m.dynkinSU2,
   spinFactor * (m.multiplicity * m.dimSU2) * m.dynkinSU3)

/-- Six-flavor, single-Higgs-doublet Standard Model matter and scalar multiplets. -/
def standardModelSixFlavorMultiplets : List GaugeMultipletSpec :=
  [ mkGaugeMultiplet 3 false 3 2 (1 / 2) (1 / 2) (1 / 6)
  , mkGaugeMultiplet 3 false 3 1 (1 / 2) 0 (-2 / 3)
  , mkGaugeMultiplet 3 false 3 1 (1 / 2) 0 (1 / 3)
  , mkGaugeMultiplet 3 false 1 2 0 (1 / 2) (-1 / 2)
  , mkGaugeMultiplet 3 false 1 1 0 0 1
  , mkGaugeMultiplet 1 true 1 2 0 (1 / 2) (1 / 2) ]

/-- Extra Kaluza-Klein multiplets for `SU5_SPLIT_ADJOINT_EW_DOUBLET_SCALAR`:
    Weyl `(1, 3, 0) + (8, 1, 0)` plus Dirac `(1, 2, 1/2)` plus complex scalar `(1, 2, 1/2)`. -/
def su5SplitAdjointEwDoubletScalarExtra : List GaugeMultipletSpec :=
  [ mkGaugeMultiplet 1 false 1 3 0 2 0
  , mkGaugeMultiplet 1 false 8 1 3 0 0
  , mkGaugeMultiplet 2 false 1 2 0 (1 / 2) (1 / 2)
  , mkGaugeMultiplet 1 true 1 2 0 (1 / 2) (1 / 2) ]

/-- Extra Kaluza-Klein multiplets for `SU5_SPLIT_ADJOINT_FERMION_ONLY`:
    Weyl `(1, 3, 0) + (8, 1, 0)` plus Dirac `(1, 2, 1/2)`. -/
def su5SplitAdjointFermionOnlyExtra : List GaugeMultipletSpec :=
  [ mkGaugeMultiplet 1 false 1 3 0 2 0
  , mkGaugeMultiplet 1 false 8 1 3 0 0
  , mkGaugeMultiplet 2 false 1 2 0 (1 / 2) (1 / 2) ]

/-- Extra Kaluza-Klein multiplets for `SO5_MCHM5_TOP_PARTNERS` negative control:
    Dirac `(3, 2, 1/6) + (3, 2, 7/6) + (3, 1, 2/3)`. -/
def so5Mchm5TopPartnersExtra : List GaugeMultipletSpec :=
  [ mkGaugeMultiplet 2 false 3 2 (1 / 2) (1 / 2) (1 / 6)
  , mkGaugeMultiplet 2 false 3 2 (1 / 2) (1 / 2) (7 / 6)
  , mkGaugeMultiplet 2 false 3 1 (1 / 2) 0 (2 / 3) ]

/-- Extra Kaluza-Klein multiplet for `SU5_SPLIT_COLOR_TRIPLET_CONTROL` negative control:
    one complex scalar color triplet `(3, 1, -1/3)`. -/
def su5SplitColorTripletControlExtra : List GaugeMultipletSpec :=
  [ mkGaugeMultiplet 1 true 3 1 (1 / 2) 0 (-1 / 3) ]

/-- Exact rational one-loop Standard Model and split-multiplet gauge beta triple `(b_1, b_2, b_3)`
    obtained by adding the gauge self-interaction baseline `(0, -22/3, -11)` to all six-flavor
    Standard Model and extra Kaluza-Klein multiplets. -/
def oneLoopBetaTriple (extra : List GaugeMultipletSpec) : ℚ × ℚ × ℚ :=
  let all := standardModelSixFlavorMultiplets ++ extra
  let shifts := all.map multipletOneLoopShift
  ( (shifts.map fun s => s.1).sum
  , (-22 / 3 : ℚ) + (shifts.map fun s => s.2.1).sum
  , (-11 : ℚ) + (shifts.map fun s => s.2.2).sum )

/-- Exact one-loop gauge-unification slope ratio `B = (b_2 - b_3) / (b_1 - b_2)`. -/
def unificationRatioB (b : ℚ × ℚ × ℚ) : ℚ :=
  (b.2.1 - b.2.2) / (b.1 - b.2.1)

/-- Analytic one-loop inverse gauge coupling `alpha_i^{-1}(t) = a_i - (b_i / (2 pi)) * t` as a
    function of the logarithmic energy scale `t = ln(mu / mu_0)`. -/
def oneLoopInverseAlpha (a0 b t : ℝ) : ℝ :=
  a0 - b / (2 * Real.pi) * t

/-- Pairwise `(1, 2)` crossing scale `t_12 = 2 pi (a_1 - a_2) / (b_1 - b_2)`. -/
def oneLoopCrossingScale12 (a1 a2 b1 b2 : ℝ) : ℝ :=
  2 * Real.pi * (a1 - a2) / (b1 - b2)

/-- Dimension-6 gauge-mediated proton lifetime scaling law `tau_p(C, M, alpha) = C * M^4 / alpha^2`. -/
def protonLifetimeScaling (C M alpha : ℝ) : ℝ :=
  C * M ^ 4 / alpha ^ 2

/-- Golden ratio `phi = (1 + sqrt 5) / 2`. -/
def goldenRatio : ℝ :=
  (1 + Real.sqrt 5) / 2

private lemma one_loop_beta_values_and_ratios :
    oneLoopBetaTriple [] = (41 / 10, -19 / 6, -7) ∧
    unificationRatioB (oneLoopBetaTriple []) = 115 / 218 ∧
    oneLoopBetaTriple su5SplitAdjointEwDoubletScalarExtra = (23 / 5, -1, -5) ∧
    unificationRatioB (oneLoopBetaTriple su5SplitAdjointEwDoubletScalarExtra) = 5 / 7 ∧
    oneLoopBetaTriple su5SplitAdjointFermionOnlyExtra = (9 / 2, -7 / 6, -5) ∧
    unificationRatioB (oneLoopBetaTriple su5SplitAdjointFermionOnlyExtra) = 23 / 34 ∧
    oneLoopBetaTriple so5Mchm5TopPartnersExtra = (71 / 6, 5 / 6, -11 / 3) ∧
    unificationRatioB (oneLoopBetaTriple so5Mchm5TopPartnersExtra) = 9 / 22 ∧
    oneLoopBetaTriple su5SplitColorTripletControlExtra = (25 / 6, -19 / 6, -41 / 6) ∧
    unificationRatioB (oneLoopBetaTriple su5SplitColorTripletControlExtra) = 1 / 2 ∧
    ((9 / 22 : ℚ) < 1 / 2 ∧ (1 / 2 : ℚ) < 115 / 218 ∧ (115 / 218 : ℚ) < 23 / 34 ∧
      (23 / 34 : ℚ) < 5 / 7) := by
  have hSM : oneLoopBetaTriple [] = (41 / 10, -19 / 6, -7) := by
    norm_num [oneLoopBetaTriple, standardModelSixFlavorMultiplets, multipletOneLoopShift,
      mkGaugeMultiplet, normalizedHyperchargeIndex]
  have hSU5S : oneLoopBetaTriple su5SplitAdjointEwDoubletScalarExtra = (23 / 5, -1, -5) := by
    norm_num [oneLoopBetaTriple, standardModelSixFlavorMultiplets,
      su5SplitAdjointEwDoubletScalarExtra, multipletOneLoopShift, mkGaugeMultiplet,
      normalizedHyperchargeIndex]
  have hSU5F : oneLoopBetaTriple su5SplitAdjointFermionOnlyExtra = (9 / 2, -7 / 6, -5) := by
    norm_num [oneLoopBetaTriple, standardModelSixFlavorMultiplets,
      su5SplitAdjointFermionOnlyExtra, multipletOneLoopShift, mkGaugeMultiplet,
      normalizedHyperchargeIndex]
  have hSO5 : oneLoopBetaTriple so5Mchm5TopPartnersExtra = (71 / 6, 5 / 6, -11 / 3) := by
    norm_num [oneLoopBetaTriple, standardModelSixFlavorMultiplets,
      so5Mchm5TopPartnersExtra, multipletOneLoopShift, mkGaugeMultiplet,
      normalizedHyperchargeIndex]
  have hTrip : oneLoopBetaTriple su5SplitColorTripletControlExtra = (25 / 6, -19 / 6, -41 / 6) := by
    norm_num [oneLoopBetaTriple, standardModelSixFlavorMultiplets,
      su5SplitColorTripletControlExtra, multipletOneLoopShift, mkGaugeMultiplet,
      normalizedHyperchargeIndex]
  refine ⟨hSM, ?_, hSU5S, ?_, hSU5F, ?_, hSO5, ?_, hTrip, ?_, by norm_num⟩
  · rw [hSM]; norm_num [unificationRatioB]
  · rw [hSU5S]; norm_num [unificationRatioB]
  · rw [hSU5F]; norm_num [unificationRatioB]
  · rw [hSO5]; norm_num [unificationRatioB]
  · rw [hTrip]; norm_num [unificationRatioB]

private lemma one_loop_analytic_unification_iff (a1 a2 a3 b1 b2 b3 : ℝ)
    (hb : b1 ≠ b2) :
    (∀ t : ℝ,
      (b2 - b3) * (oneLoopInverseAlpha a1 b1 t - oneLoopInverseAlpha a2 b2 t) -
        (b1 - b2) * (oneLoopInverseAlpha a2 b2 t - oneLoopInverseAlpha a3 b3 t) =
      (b2 - b3) * (a1 - a2) - (b1 - b2) * (a2 - a3)) ∧
    oneLoopInverseAlpha a1 b1 (oneLoopCrossingScale12 a1 a2 b1 b2) =
      oneLoopInverseAlpha a2 b2 (oneLoopCrossingScale12 a1 a2 b1 b2) ∧
    (∀ t : ℝ,
      oneLoopInverseAlpha a1 b1 t = oneLoopInverseAlpha a2 b2 t ↔
        t = oneLoopCrossingScale12 a1 a2 b1 b2) ∧
    (a1 ≠ a2 →
      (oneLoopInverseAlpha a3 b3 (oneLoopCrossingScale12 a1 a2 b1 b2) =
          oneLoopInverseAlpha a1 b1 (oneLoopCrossingScale12 a1 a2 b1 b2) ↔
        (a2 - a3) / (a1 - a2) = (b2 - b3) / (b1 - b2))) := by
  have hPiNe : Real.pi ≠ 0 := Real.pi_ne_zero
  have hbSub : b1 - b2 ≠ 0 := sub_ne_zero.mpr hb
  have hInv : ∀ t : ℝ,
      (b2 - b3) * (oneLoopInverseAlpha a1 b1 t - oneLoopInverseAlpha a2 b2 t) -
        (b1 - b2) * (oneLoopInverseAlpha a2 b2 t - oneLoopInverseAlpha a3 b3 t) =
      (b2 - b3) * (a1 - a2) - (b1 - b2) * (a2 - a3) := by
    intro t
    unfold oneLoopInverseAlpha
    field_simp [hPiNe]
    ring
  have hCrossIff : ∀ t : ℝ,
      oneLoopInverseAlpha a1 b1 t = oneLoopInverseAlpha a2 b2 t ↔
        t = oneLoopCrossingScale12 a1 a2 b1 b2 := by
    intro t
    unfold oneLoopInverseAlpha oneLoopCrossingScale12
    constructor
    · intro hEq
      have hMul : (b1 - b2) * t = 2 * Real.pi * (a1 - a2) := by
        have hSub : a1 - a2 = (b1 - b2) / (2 * Real.pi) * t := by
          have hAlg :
              a1 - a2 - (b1 - b2) / (2 * Real.pi) * t =
                (a1 - b1 / (2 * Real.pi) * t) - (a2 - b2 / (2 * Real.pi) * t) := by ring
          linarith
        field_simp [hPiNe] at hSub
        linarith
      exact (eq_div_iff hbSub).mpr (by linarith)
    · intro ht
      rw [ht]
      field_simp [hPiNe, hbSub]
      ring
  have hCross :
      oneLoopInverseAlpha a1 b1 (oneLoopCrossingScale12 a1 a2 b1 b2) =
        oneLoopInverseAlpha a2 b2 (oneLoopCrossingScale12 a1 a2 b1 b2) :=
    (hCrossIff _).mpr rfl
  have hTriple : a1 ≠ a2 →
      (oneLoopInverseAlpha a3 b3 (oneLoopCrossingScale12 a1 a2 b1 b2) =
          oneLoopInverseAlpha a1 b1 (oneLoopCrossingScale12 a1 a2 b1 b2) ↔
        (a2 - a3) / (a1 - a2) = (b2 - b3) / (b1 - b2)) := by
    intro ha
    have haSub : a1 - a2 ≠ 0 := sub_ne_zero.mpr ha
    have hDiff :
        oneLoopInverseAlpha a3 b3 (oneLoopCrossingScale12 a1 a2 b1 b2) -
          oneLoopInverseAlpha a1 b1 (oneLoopCrossingScale12 a1 a2 b1 b2) =
          ((b2 - b3) * (a1 - a2) - (b1 - b2) * (a2 - a3)) / (b1 - b2) := by
      unfold oneLoopInverseAlpha oneLoopCrossingScale12
      field_simp [hPiNe, hbSub]
      ring
    constructor
    · intro hEq
      have hZero :
          ((b2 - b3) * (a1 - a2) - (b1 - b2) * (a2 - a3)) / (b1 - b2) = 0 := by
        rw [← hDiff, hEq, sub_self]
      have hNumZero : (b2 - b3) * (a1 - a2) - (b1 - b2) * (a2 - a3) = 0 :=
        (div_eq_zero_iff.mp hZero).resolve_right hbSub
      rw [div_eq_div_iff haSub hbSub]
      linarith
    · intro hRat
      rw [div_eq_div_iff haSub hbSub] at hRat
      have hNumZero : (b2 - b3) * (a1 - a2) - (b1 - b2) * (a2 - a3) = 0 := by linarith
      have hSubZero :
          oneLoopInverseAlpha a3 b3 (oneLoopCrossingScale12 a1 a2 b1 b2) -
            oneLoopInverseAlpha a1 b1 (oneLoopCrossingScale12 a1 a2 b1 b2) = 0 := by
        rw [hDiff, hNumZero, zero_div]
      linarith
  exact ⟨hInv, hCross, hCrossIff, hTriple⟩

private lemma proton_lifetime_monotonicity_and_quartic_scaling :
    (∀ C M1 M2 alpha : ℝ, 0 < C → 0 < alpha → 0 < M1 → M1 < M2 →
      protonLifetimeScaling C M1 alpha < protonLifetimeScaling C M2 alpha) ∧
    (∀ C M alpha1 alpha2 : ℝ, 0 < C → 0 < M → 0 < alpha1 → alpha1 < alpha2 →
      protonLifetimeScaling C M alpha2 < protonLifetimeScaling C M alpha1) ∧
    (∀ C M alpha r : ℝ,
      protonLifetimeScaling C (r * M) alpha = r ^ 4 * protonLifetimeScaling C M alpha) ∧
    (∀ C M alpha r : ℝ, 0 < C → 0 < M → 0 < alpha → 10 ≤ r →
      (10 : ℝ) ^ 4 * protonLifetimeScaling C M alpha ≤ protonLifetimeScaling C (r * M) alpha) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro C M1 M2 alpha hC hAlpha hM1 hLt
    unfold protonLifetimeScaling
    have hPow : M1 ^ 4 < M2 ^ 4 := by
      have hSq : M1 ^ 2 < M2 ^ 2 := by nlinarith
      nlinarith [sq_nonneg M1, sq_nonneg M2]
    exact div_lt_div_of_pos_right (mul_lt_mul_of_pos_left hPow hC) (sq_pos_of_pos hAlpha)
  · intro C M alpha1 alpha2 hC hM hA1 hLt
    unfold protonLifetimeScaling
    have hNum : 0 < C * M ^ 4 := by positivity
    have hSq1 : 0 < alpha1 ^ 2 := sq_pos_of_pos hA1
    have hSqLt : alpha1 ^ 2 < alpha2 ^ 2 := by nlinarith
    exact div_lt_div_of_pos_left hNum hSq1 hSqLt
  · intro C M alpha r
    unfold protonLifetimeScaling
    ring
  · intro C M alpha r hC hM hAlpha hr
    have hBase : 0 < protonLifetimeScaling C M alpha := by
      unfold protonLifetimeScaling
      positivity
    have hEq :
        protonLifetimeScaling C (r * M) alpha = r ^ 4 * protonLifetimeScaling C M alpha := by
      unfold protonLifetimeScaling
      ring
    rw [hEq]
    have hR4 : (10 : ℝ) ^ 4 ≤ r ^ 4 := by
      have hSq : (10 : ℝ) ^ 2 ≤ r ^ 2 := by nlinarith
      nlinarith
    exact mul_le_mul_of_nonneg_right hR4 hBase.le

private lemma untuned_geometric_uv_candidates_outside_unified_window :
    4 * Real.pi < (35 : ℝ) ∧
    (32 : ℝ) < 35 ∧
    (35.6 : ℝ) < 37.69 ∧
    (37.69 : ℝ) < 12 * Real.pi ∧
    (35.6 : ℝ) < 24 * goldenRatio ∧
    (35.6 : ℝ) < 4 * Real.pi ^ 2 ∧
    (35.6 : ℝ) < 40 ∧
    (35.6 : ℝ) < 45 ∧
    (35.6 : ℝ) < 32 * Real.sqrt 2 ∧
    (35.6 : ℝ) < 16 * Real.pi ^ 2 ∧
    (∀ x : ℝ, 35 < x → x < 35.6 →
      2 < |4 * Real.pi - x| ∧
      2 < |(32 : ℝ) - x| ∧
      2 < |12 * Real.pi - x| ∧
      2 < |24 * goldenRatio - x| ∧
      2 < |4 * Real.pi ^ 2 - x| ∧
      2 < |(40 : ℝ) - x| ∧
      2 < |(45 : ℝ) - x| ∧
      2 < |32 * Real.sqrt 2 - x| ∧
      2 < |16 * Real.pi ^ 2 - x|) := by
  have hPiLo : (3.1415 : ℝ) < Real.pi := Real.pi_gt_d4
  have hPiHi : Real.pi < 3.15 := Real.pi_lt_d2
  have hSqrt5Lo : (2.236 : ℝ) < Real.sqrt 5 := by
    have hSq := Real.sq_sqrt (show (0 : ℝ) ≤ 5 by norm_num)
    nlinarith [Real.sqrt_nonneg 5]
  have hSqrt2Lo : (1.414 : ℝ) < Real.sqrt 2 := by
    have hSq := Real.sq_sqrt (show (0 : ℝ) ≤ 2 by norm_num)
    nlinarith [Real.sqrt_nonneg 2]
  have hPhiLo : (1.618 : ℝ) < goldenRatio := by
    unfold goldenRatio
    linarith
  have h4Pi : 4 * Real.pi < 12.6 := by linarith
  have h12Pi : (37.69 : ℝ) < 12 * Real.pi := by linarith
  have h24Phi : (38.8 : ℝ) < 24 * goldenRatio := by linarith
  have h4PiSq : (39.4 : ℝ) < 4 * Real.pi ^ 2 := by nlinarith
  have h32Sqrt2 : (45.2 : ℝ) < 32 * Real.sqrt 2 := by linarith
  have h16PiSq : (157 : ℝ) < 16 * Real.pi ^ 2 := by nlinarith
  refine ⟨by linarith, by norm_num, by norm_num, h12Pi, by linarith, by linarith, by norm_num,
    by norm_num, by linarith, by linarith, ?_⟩
  intro x hxLo hxHi
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · rw [abs_of_neg (by linarith)]; linarith
  · rw [abs_of_neg (by linarith)]; linarith
  · rw [abs_of_pos (by linarith)]; linarith
  · rw [abs_of_pos (by linarith)]; linarith
  · rw [abs_of_pos (by linarith)]; linarith
  · rw [abs_of_pos (by linarith)]; linarith
  · rw [abs_of_pos (by linarith)]; linarith
  · rw [abs_of_pos (by linarith)]; linarith
  · rw [abs_of_pos (by linarith)]; linarith

/-- **Headline Theorem 2:** Exact rational one-loop Standard Model and split-multiplet gauge beta
    coefficients `(b_1, b_2, b_3)` and unification slope ratios `B = (b_2 - b_3) / (b_1 - b_2)`
    derived directly from multiplet quantum numbers for Minimal SM (`115/218`), `SU(5)` split
    adjoint plus electroweak-doublet scalar (`5/7`), `SU(5)` split adjoint fermion-only (`23/34`),
    `SO(5)` `MCHM_5` custodial top partners (`9/22`), and `SU(5)` light color-triplet control
    (`1/2`), exact one-loop scale-invariant RG relation and triple-crossing equivalence at `t_12`,
    dimension-6 proton lifetime `C * M^4 / alpha^2` monotonicity and quartic sensitivity
    (`r >= 10` raises `tau_p` by at least `10^4`), and strict separation (gap `> 2`) of all nine
    untuned discrete geometric boundary candidates from the unified window `(35.0, 35.6)`. -/
theorem thm_one_loop_split_multiplet_unification_ratio_and_proton_lifetime_scaling :
    (oneLoopBetaTriple [] = (41 / 10, -19 / 6, -7) ∧
      unificationRatioB (oneLoopBetaTriple []) = 115 / 218 ∧
      oneLoopBetaTriple su5SplitAdjointEwDoubletScalarExtra = (23 / 5, -1, -5) ∧
      unificationRatioB (oneLoopBetaTriple su5SplitAdjointEwDoubletScalarExtra) = 5 / 7 ∧
      oneLoopBetaTriple su5SplitAdjointFermionOnlyExtra = (9 / 2, -7 / 6, -5) ∧
      unificationRatioB (oneLoopBetaTriple su5SplitAdjointFermionOnlyExtra) = 23 / 34 ∧
      oneLoopBetaTriple so5Mchm5TopPartnersExtra = (71 / 6, 5 / 6, -11 / 3) ∧
      unificationRatioB (oneLoopBetaTriple so5Mchm5TopPartnersExtra) = 9 / 22 ∧
      oneLoopBetaTriple su5SplitColorTripletControlExtra = (25 / 6, -19 / 6, -41 / 6) ∧
      unificationRatioB (oneLoopBetaTriple su5SplitColorTripletControlExtra) = 1 / 2 ∧
      ((9 / 22 : ℚ) < 1 / 2 ∧ (1 / 2 : ℚ) < 115 / 218 ∧ (115 / 218 : ℚ) < 23 / 34 ∧
        (23 / 34 : ℚ) < 5 / 7)) ∧
    (∀ a1 a2 a3 b1 b2 b3 : ℝ, b1 ≠ b2 →
      (∀ t : ℝ,
        (b2 - b3) * (oneLoopInverseAlpha a1 b1 t - oneLoopInverseAlpha a2 b2 t) -
          (b1 - b2) * (oneLoopInverseAlpha a2 b2 t - oneLoopInverseAlpha a3 b3 t) =
        (b2 - b3) * (a1 - a2) - (b1 - b2) * (a2 - a3)) ∧
      oneLoopInverseAlpha a1 b1 (oneLoopCrossingScale12 a1 a2 b1 b2) =
        oneLoopInverseAlpha a2 b2 (oneLoopCrossingScale12 a1 a2 b1 b2) ∧
      (∀ t : ℝ,
        oneLoopInverseAlpha a1 b1 t = oneLoopInverseAlpha a2 b2 t ↔
          t = oneLoopCrossingScale12 a1 a2 b1 b2) ∧
      (a1 ≠ a2 →
        (oneLoopInverseAlpha a3 b3 (oneLoopCrossingScale12 a1 a2 b1 b2) =
            oneLoopInverseAlpha a1 b1 (oneLoopCrossingScale12 a1 a2 b1 b2) ↔
          (a2 - a3) / (a1 - a2) = (b2 - b3) / (b1 - b2)))) ∧
    (∀ C M1 M2 alpha : ℝ, 0 < C → 0 < alpha → 0 < M1 → M1 < M2 →
      protonLifetimeScaling C M1 alpha < protonLifetimeScaling C M2 alpha) ∧
    (∀ C M alpha1 alpha2 : ℝ, 0 < C → 0 < M → 0 < alpha1 → alpha1 < alpha2 →
      protonLifetimeScaling C M alpha2 < protonLifetimeScaling C M alpha1) ∧
    (∀ C M alpha r : ℝ,
      protonLifetimeScaling C (r * M) alpha = r ^ 4 * protonLifetimeScaling C M alpha) ∧
    (∀ C M alpha r : ℝ, 0 < C → 0 < M → 0 < alpha → 10 ≤ r →
      (10 : ℝ) ^ 4 * protonLifetimeScaling C M alpha ≤ protonLifetimeScaling C (r * M) alpha) ∧
    (4 * Real.pi < (35 : ℝ) ∧
      (32 : ℝ) < 35 ∧
      (35.6 : ℝ) < 37.69 ∧
      (37.69 : ℝ) < 12 * Real.pi ∧
      (35.6 : ℝ) < 24 * goldenRatio ∧
      (35.6 : ℝ) < 4 * Real.pi ^ 2 ∧
      (35.6 : ℝ) < 40 ∧
      (35.6 : ℝ) < 45 ∧
      (35.6 : ℝ) < 32 * Real.sqrt 2 ∧
      (35.6 : ℝ) < 16 * Real.pi ^ 2 ∧
      (∀ x : ℝ, 35 < x → x < 35.6 →
        2 < |4 * Real.pi - x| ∧
        2 < |(32 : ℝ) - x| ∧
        2 < |12 * Real.pi - x| ∧
        2 < |24 * goldenRatio - x| ∧
        2 < |4 * Real.pi ^ 2 - x| ∧
        2 < |(40 : ℝ) - x| ∧
        2 < |(45 : ℝ) - x| ∧
        2 < |32 * Real.sqrt 2 - x| ∧
        2 < |16 * Real.pi ^ 2 - x|)) := by
  exact ⟨one_loop_beta_values_and_ratios,
    one_loop_analytic_unification_iff,
    proton_lifetime_monotonicity_and_quartic_scaling.1,
    proton_lifetime_monotonicity_and_quartic_scaling.2.1,
    proton_lifetime_monotonicity_and_quartic_scaling.2.2.1,
    proton_lifetime_monotonicity_and_quartic_scaling.2.2.2,
    untuned_geometric_uv_candidates_outside_unified_window⟩

/-! ## Section 3: Discrete Kaloper-Padilla Vacuum Sequestering and Golden-Ratio Seesaw Step Rigidity -/

/-- Discrete Kaloper-Padilla global action on a finite nonempty discrete cell complex `S` with
    fixed positive cell 4-volumes `V`, gravitational action `S_grav`, Weyl-rescaled matter action
    `S_matter(lam)`, global auxiliary potential `sigma_glob(Lambda_bare / (lam^4 mu^4))`, bare
    cosmological constant `Lambda_bare`, scaling parameter `lam`, baseline vacuum energy `rho0`,
    and radiative shift `Delta_rho`. -/
def discreteKaloperPadillaAction {S : Type*} [Fintype S]
    (V : S → ℝ) (S_grav : ℝ) (S_matter : ℝ → ℝ) (σ_glob : ℝ → ℝ)
    (μ ρ0 Δρ Λ_bare lam : ℝ) : ℝ :=
  S_grav - Λ_bare * (∑ σ : S, V σ) - lam ^ 4 * (ρ0 + Δρ) * (∑ σ : S, V σ) +
    S_matter lam + σ_glob (Λ_bare / (lam ^ 4 * μ ^ 4))

/-- Effective gravitational cosmological constant `Lambda_eff = Lambda_bare + lam^4 * (rho0 + Delta_rho)`. -/
def effectiveCosmologicalConstant (Λ_bare lam ρ0 Δρ : ℝ) : ℝ :=
  Λ_bare + lam ^ 4 * (ρ0 + Δρ)

/-- History-averaged quarter matter stress-energy trace `(1 / (4 V_tot)) * sum_sigma V_sigma T_sigma`. -/
def quarterHistoryMatterTrace {S : Type*} [Fintype S] (V T : S → ℝ) : ℝ :=
  (1 / (4 * ∑ σ : S, V σ)) * ∑ σ : S, V σ * T σ

/-- Graph connectivity on a discrete cell complex: every pair of cells is linked by a finite
    chain of adjacency steps. -/
def CellGraphConnected {V : Type*} (adj : V → V → Prop) : Prop :=
  ∀ u v : V, Relation.ReflTransGen adj u v

/-- Golden-ratio hyperbolic warp step `w = phi^(-2)`. -/
def goldenWarpStep : ℝ :=
  goldenRatio⁻¹ ^ 2

/-- Discrete seesaw vacuum-energy density law `(M * w^(2 L))^4` at integer depth `L`. -/
def discreteSeesawVacuumDensity (M : ℝ) (L : ℕ) : ℝ :=
  (M * goldenWarpStep ^ (2 * L)) ^ 4

private lemma discrete_kaloper_padilla_derivatives {S : Type*} [Fintype S]
    (V T : S → ℝ) (S_grav : ℝ) (S_matter σ_glob : ℝ → ℝ)
    (μ ρ0 Δρ Λ_bare lam σ' : ℝ)
    (hLam : 0 < lam) (hMu : 0 < μ)
    (hMat : HasDerivAt S_matter ((1 / lam) * ∑ σ : S, V σ * T σ) lam)
    (hGlob : HasDerivAt σ_glob σ' (Λ_bare / (lam ^ 4 * μ ^ 4))) :
    HasDerivAt
      (fun L => discreteKaloperPadillaAction V S_grav S_matter σ_glob μ ρ0 Δρ L lam)
      (-(∑ σ : S, V σ) + σ' / (lam ^ 4 * μ ^ 4)) Λ_bare ∧
    HasDerivAt
      (fun l => discreteKaloperPadillaAction V S_grav S_matter σ_glob μ ρ0 Δρ Λ_bare l)
      (-4 * lam ^ 3 * (ρ0 + Δρ) * (∑ σ : S, V σ) +
        (1 / lam) * (∑ σ : S, V σ * T σ) +
        σ' * (-4 * Λ_bare / (lam ^ 5 * μ ^ 4))) lam := by
  have hDenNe : lam ^ 4 * μ ^ 4 ≠ 0 := by positivity
  refine ⟨?_, ?_⟩
  · have hLin : HasDerivAt (fun L : ℝ => S_grav - L * (∑ σ : S, V σ)) (-(∑ σ : S, V σ)) Λ_bare := by
      simpa only [one_mul] using ((hasDerivAt_id' Λ_bare).mul_const (∑ σ : S, V σ)).const_sub S_grav
    have hSub :
        HasDerivAt
          (fun L : ℝ => S_grav - L * (∑ σ : S, V σ) - lam ^ 4 * (ρ0 + Δρ) * (∑ σ : S, V σ) +
            S_matter lam)
          (-(∑ σ : S, V σ)) Λ_bare :=
      (hLin.sub_const (lam ^ 4 * (ρ0 + Δρ) * (∑ σ : S, V σ))).add_const (S_matter lam)
    have hArg :
        HasDerivAt (fun L : ℝ => L / (lam ^ 4 * μ ^ 4)) (1 / (lam ^ 4 * μ ^ 4)) Λ_bare :=
      (hasDerivAt_id' Λ_bare).div_const (lam ^ 4 * μ ^ 4)
    have hComp :
        HasDerivAt (fun L : ℝ => σ_glob (L / (lam ^ 4 * μ ^ 4)))
          (σ' * (1 / (lam ^ 4 * μ ^ 4))) Λ_bare :=
      hGlob.comp Λ_bare hArg
    have hTotal :
        HasDerivAt
          (fun L => discreteKaloperPadillaAction V S_grav S_matter σ_glob μ ρ0 Δρ L lam)
          (-(∑ σ : S, V σ) + σ' * (1 / (lam ^ 4 * μ ^ 4))) Λ_bare :=
      hSub.fun_add hComp
    have hEqDeriv :
        -(∑ σ : S, V σ) + σ' * (1 / (lam ^ 4 * μ ^ 4)) =
          -(∑ σ : S, V σ) + σ' / (lam ^ 4 * μ ^ 4) := by ring
    rw [hEqDeriv] at hTotal
    exact hTotal
  · have hPow4 : HasDerivAt (fun l : ℝ => l ^ 4) (4 * lam ^ 3) lam := by
      simpa using hasDerivAt_pow 4 lam
    have hVac :
        HasDerivAt (fun l : ℝ => l ^ 4 * (ρ0 + Δρ) * (∑ σ : S, V σ))
          (4 * lam ^ 3 * (ρ0 + Δρ) * (∑ σ : S, V σ)) lam :=
      (hPow4.mul_const (ρ0 + Δρ)).mul_const (∑ σ : S, V σ)
    have hPre :
        HasDerivAt
          (fun l : ℝ => S_grav - Λ_bare * (∑ σ : S, V σ) - l ^ 4 * (ρ0 + Δρ) * (∑ σ : S, V σ))
          (-(4 * lam ^ 3 * (ρ0 + Δρ) * (∑ σ : S, V σ))) lam :=
      hVac.const_sub (S_grav - Λ_bare * (∑ σ : S, V σ))
    have hDen :
        HasDerivAt (fun l : ℝ => l ^ 4 * μ ^ 4) (4 * lam ^ 3 * μ ^ 4) lam :=
      hPow4.mul_const (μ ^ 4)
    have hArg :
        HasDerivAt (fun l : ℝ => Λ_bare / (l ^ 4 * μ ^ 4))
          (-4 * Λ_bare / (lam ^ 5 * μ ^ 4)) lam := by
      have hDiv := (hasDerivAt_const lam Λ_bare).div hDen hDenNe
      have hSimp :
          (0 * (lam ^ 4 * μ ^ 4) - Λ_bare * (4 * lam ^ 3 * μ ^ 4)) / (lam ^ 4 * μ ^ 4) ^ 2 =
            -4 * Λ_bare / (lam ^ 5 * μ ^ 4) := by
        field_simp [hLam.ne', hMu.ne']
        ring
      rw [hSimp] at hDiv
      exact hDiv
    have hComp :
        HasDerivAt (fun l : ℝ => σ_glob (Λ_bare / (l ^ 4 * μ ^ 4)))
          (σ' * (-4 * Λ_bare / (lam ^ 5 * μ ^ 4))) lam :=
      hGlob.comp lam hArg
    have hTotal :
        HasDerivAt
          (fun l => discreteKaloperPadillaAction V S_grav S_matter σ_glob μ ρ0 Δρ Λ_bare l)
          (-(4 * lam ^ 3 * (ρ0 + Δρ) * (∑ σ : S, V σ)) +
            (1 / lam) * (∑ σ : S, V σ * T σ) +
            σ' * (-4 * Λ_bare / (lam ^ 5 * μ ^ 4))) lam :=
      (hPre.fun_add hMat).fun_add hComp
    have hEqDeriv :
        -(4 * lam ^ 3 * (ρ0 + Δρ) * (∑ σ : S, V σ)) +
          (1 / lam) * (∑ σ : S, V σ * T σ) +
          σ' * (-4 * Λ_bare / (lam ^ 5 * μ ^ 4)) =
        -4 * lam ^ 3 * (ρ0 + Δρ) * (∑ σ : S, V σ) +
          (1 / lam) * (∑ σ : S, V σ * T σ) +
          σ' * (-4 * Λ_bare / (lam ^ 5 * μ ^ 4)) := by ring
    rw [hEqDeriv] at hTotal
    exact hTotal

private lemma discrete_kaloper_padilla_stationarity_sequestering {S : Type*} [Fintype S] [Nonempty S]
    (V T : S → ℝ) (hV : ∀ σ : S, 0 < V σ) (S_grav : ℝ) (S_matter σ_glob : ℝ → ℝ)
    (μ ρ0 Δρ Λ_bare lam σ' : ℝ)
    (hLam : 0 < lam) (hMu : 0 < μ)
    (hMat : HasDerivAt S_matter ((1 / lam) * ∑ σ : S, V σ * T σ) lam)
    (hGlob : HasDerivAt σ_glob σ' (Λ_bare / (lam ^ 4 * μ ^ 4)))
    (hStatL : HasDerivAt
      (fun L => discreteKaloperPadillaAction V S_grav S_matter σ_glob μ ρ0 Δρ L lam) 0 Λ_bare)
    (hStatLam : HasDerivAt
      (fun l => discreteKaloperPadillaAction V S_grav S_matter σ_glob μ ρ0 Δρ Λ_bare l) 0 lam) :
    effectiveCosmologicalConstant Λ_bare lam ρ0 Δρ = quarterHistoryMatterTrace V T := by
  have hVtotPos : 0 < ∑ σ : S, V σ :=
    Finset.sum_pos (fun σ _ => hV σ) Finset.univ_nonempty
  have hDerivs :=
    discrete_kaloper_padilla_derivatives V T S_grav S_matter σ_glob μ ρ0 Δρ Λ_bare lam σ'
      hLam hMu hMat hGlob
  have hEq1 : -(∑ σ : S, V σ) + σ' / (lam ^ 4 * μ ^ 4) = 0 := hDerivs.1.unique hStatL
  have hEq2 :
      -4 * lam ^ 3 * (ρ0 + Δρ) * (∑ σ : S, V σ) +
        (1 / lam) * (∑ σ : S, V σ * T σ) +
        σ' * (-4 * Λ_bare / (lam ^ 5 * μ ^ 4)) = 0 := hDerivs.2.unique hStatLam
  have hDenNe : lam ^ 4 * μ ^ 4 ≠ 0 := by positivity
  have hSigmaPrime : σ' = (∑ σ : S, V σ) * (lam ^ 4 * μ ^ 4) := by
    have hDiv : σ' / (lam ^ 4 * μ ^ 4) = ∑ σ : S, V σ := by linarith
    exact (div_eq_iff hDenNe).mp hDiv
  rw [hSigmaPrime] at hEq2
  have hReduced :
      4 * (∑ σ : S, V σ) * (Λ_bare + lam ^ 4 * (ρ0 + Δρ)) = ∑ σ : S, V σ * T σ := by
    field_simp [hLam.ne', hMu.ne'] at hEq2
    linarith
  unfold effectiveCosmologicalConstant quarterHistoryMatterTrace
  have h4VNe : 4 * (∑ σ : S, V σ) ≠ 0 := by positivity
  field_simp [h4VNe]
  linarith

private lemma discrete_kaloper_padilla_cancellation_and_witness {S : Type*} [Fintype S] [Nonempty S]
    (V T : S → ℝ) (hV : ∀ σ : S, 0 < V σ) (S_grav : ℝ) (μ ρ0 : ℝ) (hMu : 0 < μ) :
    (∀ (S_matter1 σ_glob1 S_matter2 σ_glob2 : ℝ → ℝ)
      (Δρ1 Λ1 lam1 σ'1 Δρ2 Λ2 lam2 σ'2 : ℝ),
      0 < lam1 → 0 < lam2 →
      HasDerivAt S_matter1 ((1 / lam1) * ∑ σ : S, V σ * T σ) lam1 →
      HasDerivAt σ_glob1 σ'1 (Λ1 / (lam1 ^ 4 * μ ^ 4)) →
      HasDerivAt
        (fun L => discreteKaloperPadillaAction V S_grav S_matter1 σ_glob1 μ ρ0 Δρ1 L lam1) 0 Λ1 →
      HasDerivAt
        (fun l => discreteKaloperPadillaAction V S_grav S_matter1 σ_glob1 μ ρ0 Δρ1 Λ1 l) 0 lam1 →
      HasDerivAt S_matter2 ((1 / lam2) * ∑ σ : S, V σ * T σ) lam2 →
      HasDerivAt σ_glob2 σ'2 (Λ2 / (lam2 ^ 4 * μ ^ 4)) →
      HasDerivAt
        (fun L => discreteKaloperPadillaAction V S_grav S_matter2 σ_glob2 μ ρ0 Δρ2 L lam2) 0 Λ2 →
      HasDerivAt
        (fun l => discreteKaloperPadillaAction V S_grav S_matter2 σ_glob2 μ ρ0 Δρ2 Λ2 l) 0 lam2 →
      effectiveCosmologicalConstant Λ2 lam2 ρ0 Δρ2 -
        effectiveCosmologicalConstant Λ1 lam1 ρ0 Δρ1 = 0) ∧
    (∀ (S_matter σ_glob : ℝ → ℝ) (Λ_stat lam_stat σ'_stat : ℝ → ℝ),
      (∀ Δρ : ℝ, 0 < lam_stat Δρ) →
      (∀ Δρ : ℝ,
        HasDerivAt S_matter ((1 / lam_stat Δρ) * ∑ σ : S, V σ * T σ) (lam_stat Δρ)) →
      (∀ Δρ : ℝ,
        HasDerivAt σ_glob (σ'_stat Δρ) (Λ_stat Δρ / (lam_stat Δρ ^ 4 * μ ^ 4))) →
      (∀ Δρ : ℝ,
        HasDerivAt
          (fun L => discreteKaloperPadillaAction V S_grav S_matter σ_glob μ ρ0 Δρ L (lam_stat Δρ))
          0 (Λ_stat Δρ)) →
      (∀ Δρ : ℝ,
        HasDerivAt
          (fun l => discreteKaloperPadillaAction V S_grav S_matter σ_glob μ ρ0 Δρ (Λ_stat Δρ) l)
          0 (lam_stat Δρ)) →
      ∀ Δρ : ℝ,
        HasDerivAt (fun x => effectiveCosmologicalConstant (Λ_stat x) (lam_stat x) ρ0 x) 0 Δρ) ∧
    (∃ (S_matter σ_glob : ℝ → ℝ) (Λ_stat lam_stat σ'_stat : ℝ → ℝ),
      (∀ Δρ : ℝ, 0 < lam_stat Δρ) ∧
      (∀ Δρ : ℝ,
        HasDerivAt S_matter ((1 / lam_stat Δρ) * ∑ σ : S, V σ * T σ) (lam_stat Δρ)) ∧
      (∀ Δρ : ℝ,
        HasDerivAt σ_glob (σ'_stat Δρ) (Λ_stat Δρ / (lam_stat Δρ ^ 4 * μ ^ 4))) ∧
      (∀ Δρ : ℝ,
        HasDerivAt
          (fun L => discreteKaloperPadillaAction V S_grav S_matter σ_glob μ ρ0 Δρ L (lam_stat Δρ))
          0 (Λ_stat Δρ)) ∧
      (∀ Δρ : ℝ,
        HasDerivAt
          (fun l => discreteKaloperPadillaAction V S_grav S_matter σ_glob μ ρ0 Δρ (Λ_stat Δρ) l)
          0 (lam_stat Δρ)) ∧
      (∀ Δρ : ℝ,
        effectiveCosmologicalConstant (Λ_stat Δρ) (lam_stat Δρ) ρ0 Δρ =
          quarterHistoryMatterTrace V T) ∧
      (∀ Δρ : ℝ,
        HasDerivAt (fun x => effectiveCosmologicalConstant (Λ_stat x) (lam_stat x) ρ0 x) 0 Δρ)) ∧
    (∀ (Λ_bare lam Δρ : ℝ),
      HasDerivAt (fun x => effectiveCosmologicalConstant Λ_bare lam ρ0 x) (lam ^ 4) Δρ) := by
  have hUniv :
      ∀ (S_matter σ_glob : ℝ → ℝ) (Λ_stat lam_stat σ'_stat : ℝ → ℝ),
        (∀ Δρ : ℝ, 0 < lam_stat Δρ) →
        (∀ Δρ : ℝ,
          HasDerivAt S_matter ((1 / lam_stat Δρ) * ∑ σ : S, V σ * T σ) (lam_stat Δρ)) →
        (∀ Δρ : ℝ,
          HasDerivAt σ_glob (σ'_stat Δρ) (Λ_stat Δρ / (lam_stat Δρ ^ 4 * μ ^ 4))) →
        (∀ Δρ : ℝ,
          HasDerivAt
            (fun L => discreteKaloperPadillaAction V S_grav S_matter σ_glob μ ρ0 Δρ L (lam_stat Δρ))
            0 (Λ_stat Δρ)) →
        (∀ Δρ : ℝ,
          HasDerivAt
            (fun l => discreteKaloperPadillaAction V S_grav S_matter σ_glob μ ρ0 Δρ (Λ_stat Δρ) l)
            0 (lam_stat Δρ)) →
        ∀ Δρ : ℝ,
          HasDerivAt (fun x => effectiveCosmologicalConstant (Λ_stat x) (lam_stat x) ρ0 x) 0 Δρ := by
    intro Sm sg Λ_stat lam_stat σ'_stat hLam hM hG hSL hSl Δρ
    have hConstFun :
        (fun x => effectiveCosmologicalConstant (Λ_stat x) (lam_stat x) ρ0 x) =
          fun _ => quarterHistoryMatterTrace V T := by
      funext x
      exact discrete_kaloper_padilla_stationarity_sequestering V T hV S_grav Sm sg
        μ ρ0 x (Λ_stat x) (lam_stat x) (σ'_stat x) (hLam x) hMu (hM x) (hG x) (hSL x) (hSl x)
    rw [hConstFun]
    exact hasDerivAt_const Δρ (quarterHistoryMatterTrace V T)
  refine ⟨?_, hUniv, ?_, ?_⟩
  · intro Sm1 sg1 Sm2 sg2 Δρ1 Λ1 lam1 σ'1 Δρ2 Λ2 lam2 σ'2 hL1 hL2
      hM1 hG1 hSL1 hSl1 hM2 hG2 hSL2 hSl2
    have h1 := discrete_kaloper_padilla_stationarity_sequestering V T hV S_grav Sm1 sg1
      μ ρ0 Δρ1 Λ1 lam1 σ'1 hL1 hMu hM1 hG1 hSL1 hSl1
    have h2 := discrete_kaloper_padilla_stationarity_sequestering V T hV S_grav Sm2 sg2
      μ ρ0 Δρ2 Λ2 lam2 σ'2 hL2 hMu hM2 hG2 hSL2 hSl2
    rw [h1, h2, sub_self]
  · have hVtotPos : 0 < ∑ σ : S, V σ :=
      Finset.sum_pos (fun σ _ => hV σ) Finset.univ_nonempty
    let S_matter : ℝ → ℝ := fun l => (∑ σ : S, V σ * T σ) * Real.log l
    let σ'0 : ℝ := (∑ σ : S, V σ) * μ ^ 4
    let σ_glob : ℝ → ℝ := fun u => σ'0 * u
    let lam_stat : ℝ → ℝ := fun _ => 1
    let σ'_stat : ℝ → ℝ := fun _ => σ'0
    let Λ_stat : ℝ → ℝ := fun Δρ => quarterHistoryMatterTrace V T - (ρ0 + Δρ)
    have hLamPos : ∀ Δρ : ℝ, 0 < lam_stat Δρ := fun _ => by dsimp only [lam_stat]; norm_num
    have hMat :
        ∀ Δρ : ℝ,
          HasDerivAt S_matter ((1 / lam_stat Δρ) * ∑ σ : S, V σ * T σ) (lam_stat Δρ) := by
      intro Δρ
      dsimp only [lam_stat]
      have hLog : HasDerivAt Real.log (1 : ℝ)⁻¹ 1 := Real.hasDerivAt_log one_ne_zero
      have hMul := hLog.const_mul (∑ σ : S, V σ * T σ)
      have hEq : (∑ σ : S, V σ * T σ) * (1 : ℝ)⁻¹ = (1 / (1 : ℝ)) * ∑ σ : S, V σ * T σ := by ring
      rw [hEq] at hMul
      exact hMul
    have hGlob :
        ∀ Δρ : ℝ,
          HasDerivAt σ_glob (σ'_stat Δρ) (Λ_stat Δρ / (lam_stat Δρ ^ 4 * μ ^ 4)) := by
      intro Δρ
      simpa only [σ_glob, σ'_stat, mul_one] using
        (hasDerivAt_id' (Λ_stat Δρ / (lam_stat Δρ ^ 4 * μ ^ 4))).const_mul σ'0
    have hStatL :
        ∀ Δρ : ℝ,
          HasDerivAt
            (fun L => discreteKaloperPadillaAction V S_grav S_matter σ_glob μ ρ0 Δρ L (lam_stat Δρ))
            0 (Λ_stat Δρ) := by
      intro Δρ
      have hDerivs :=
        discrete_kaloper_padilla_derivatives V T S_grav S_matter σ_glob μ ρ0 Δρ
          (Λ_stat Δρ) (lam_stat Δρ) (σ'_stat Δρ) (hLamPos Δρ) hMu (hMat Δρ) (hGlob Δρ)
      have hZero1 : -(∑ σ : S, V σ) + σ'_stat Δρ / (lam_stat Δρ ^ 4 * μ ^ 4) = 0 := by
        dsimp only [σ'_stat, σ'0, lam_stat]
        have hMu4Ne : μ ^ 4 ≠ 0 := by positivity
        field_simp [hMu4Ne]
        ring
      rw [hZero1] at hDerivs
      exact hDerivs.1
    have hStatLam :
        ∀ Δρ : ℝ,
          HasDerivAt
            (fun l => discreteKaloperPadillaAction V S_grav S_matter σ_glob μ ρ0 Δρ (Λ_stat Δρ) l)
            0 (lam_stat Δρ) := by
      intro Δρ
      have hDerivs :=
        discrete_kaloper_padilla_derivatives V T S_grav S_matter σ_glob μ ρ0 Δρ
          (Λ_stat Δρ) (lam_stat Δρ) (σ'_stat Δρ) (hLamPos Δρ) hMu (hMat Δρ) (hGlob Δρ)
      have hZero2 :
          -4 * lam_stat Δρ ^ 3 * (ρ0 + Δρ) * (∑ σ : S, V σ) +
            (1 / lam_stat Δρ) * (∑ σ : S, V σ * T σ) +
            σ'_stat Δρ * (-4 * Λ_stat Δρ / (lam_stat Δρ ^ 5 * μ ^ 4)) = 0 := by
        dsimp only [σ'_stat, σ'0, lam_stat, Λ_stat, quarterHistoryMatterTrace]
        field_simp [hMu.ne', hVtotPos.ne']
        ring
      rw [hZero2] at hDerivs
      exact hDerivs.2
    have hEffEq :
        ∀ Δρ : ℝ,
          effectiveCosmologicalConstant (Λ_stat Δρ) (lam_stat Δρ) ρ0 Δρ =
            quarterHistoryMatterTrace V T := by
      intro Δρ
      unfold effectiveCosmologicalConstant
      dsimp only [Λ_stat, lam_stat]
      ring
    have hEffDeriv :
        ∀ Δρ : ℝ,
          HasDerivAt (fun x => effectiveCosmologicalConstant (Λ_stat x) (lam_stat x) ρ0 x) 0 Δρ :=
      hUniv S_matter σ_glob Λ_stat lam_stat σ'_stat hLamPos hMat hGlob hStatL hStatLam
    exact ⟨S_matter, σ_glob, Λ_stat, lam_stat, σ'_stat,
      hLamPos, hMat, hGlob, hStatL, hStatLam, hEffEq, hEffDeriv⟩
  · intro Λ_bare lam Δρ
    unfold effectiveCosmologicalConstant
    have h1 : HasDerivAt (fun x : ℝ => ρ0 + x) 1 Δρ :=
      (hasDerivAt_id' Δρ).const_add ρ0
    have h2 : HasDerivAt (fun x : ℝ => Λ_bare + lam ^ 4 * (ρ0 + x)) (lam ^ 4) Δρ := by
      simpa only [mul_one] using (h1.const_mul (lam ^ 4)).const_add Λ_bare
    exact h2

/-- Connected cell-graph constancy: if `Lambda_cell u = Lambda_cell v` across every adjacent pair
    of a connected finite nonempty cell graph, then `Lambda_cell` takes a single global constant
    value `Lambda_glob` factoring out of the volume sum `sum_sigma Lambda_cell sigma * vol sigma`.
    This proves connected cell-graph constancy only, not the full reduction of local two-4-form
    sequestering to the global action (which retains an additional radiatively stable flux-ratio
    constant `Delta_Lambda_flux`, and whose discrete 3-form/4-form cochain action and local
    `lam_cell` dynamics are not formalized here). -/
private lemma local_two_four_form_connected_graph_reduction {V : Type*} [Fintype V] [Nonempty V]
    (adj : V → V → Prop) (hConn : CellGraphConnected adj)
    (Λ_cell vol : V → ℝ) (hEdge : ∀ u v : V, adj u v → Λ_cell u = Λ_cell v) :
    (∀ u v : V, Λ_cell u = Λ_cell v) ∧
    (∃ Λ_glob : ℝ,
      (∀ σ : V, Λ_cell σ = Λ_glob) ∧
      (∑ σ : V, Λ_cell σ * vol σ) = Λ_glob * (∑ σ : V, vol σ)) := by
  have hConst : ∀ u v : V, Λ_cell u = Λ_cell v := by
    intro u v
    induction hConn u v with
    | refl => rfl
    | tail _ hAdj ih => exact ih.trans (hEdge _ _ hAdj)
  obtain ⟨v0⟩ := ‹Nonempty V›
  refine ⟨hConst, Λ_cell v0, fun σ => hConst σ v0, ?_⟩
  rw [Finset.mul_sum]
  exact Finset.sum_congr rfl fun σ _ => by rw [hConst σ v0]

private lemma golden_ratio_lucas16_and_seesaw_step_rigidity :
    goldenRatio ^ 2 = goldenRatio + 1 ∧
    goldenWarpStep = (3 - Real.sqrt 5) / 2 ∧
    goldenWarpStep * ((3 + Real.sqrt 5) / 2) = 1 ∧
    goldenRatio ^ 16 + goldenRatio⁻¹ ^ 16 = 2207 ∧
    2206 < goldenWarpStep⁻¹ ^ 8 ∧
    goldenWarpStep⁻¹ ^ 8 < 2207 ∧
    (∀ (M : ℝ) (L : ℕ), 0 < M → 1 ≤ L →
      discreteSeesawVacuumDensity M (L - 1) =
        goldenWarpStep⁻¹ ^ 8 * discreteSeesawVacuumDensity M L ∧
      discreteSeesawVacuumDensity M (L - 1) / discreteSeesawVacuumDensity M L =
        goldenWarpStep⁻¹ ^ 8 ∧
      2206 * discreteSeesawVacuumDensity M L < discreteSeesawVacuumDensity M (L - 1) ∧
      discreteSeesawVacuumDensity M (L - 1) < 2207 * discreteSeesawVacuumDensity M L) := by
  have hSq5 : Real.sqrt 5 ^ 2 = 5 := Real.sq_sqrt (by norm_num)
  have hSqrt5Gt1 : (1 : ℝ) < Real.sqrt 5 := by
    nlinarith [Real.sqrt_nonneg 5]
  have hPhiGt1 : (1 : ℝ) < goldenRatio := by
    unfold goldenRatio
    linarith
  have hPhiPos : 0 < goldenRatio := by linarith
  have hPhiNe : goldenRatio ≠ 0 := hPhiPos.ne'
  have hPhiSq : goldenRatio ^ 2 = goldenRatio + 1 := by
    unfold goldenRatio
    nlinarith [hSq5]
  have hPhiInv : goldenRatio⁻¹ = (Real.sqrt 5 - 1) / 2 := by
    apply inv_eq_of_mul_eq_one_right
    unfold goldenRatio
    nlinarith [hSq5]
  have hW : goldenWarpStep = (3 - Real.sqrt 5) / 2 := by
    unfold goldenWarpStep
    rw [hPhiInv]
    nlinarith [hSq5]
  have hWProd : goldenWarpStep * ((3 + Real.sqrt 5) / 2) = 1 := by
    rw [hW]
    nlinarith [hSq5]
  have hProd : goldenRatio * goldenRatio⁻¹ = 1 := mul_inv_cancel₀ hPhiNe
  have hL2 : goldenRatio ^ 2 + goldenRatio⁻¹ ^ 2 = 3 := by
    rw [hPhiSq, ← goldenWarpStep, hW]
    unfold goldenRatio
    linarith
  have hL4 : goldenRatio ^ 4 + goldenRatio⁻¹ ^ 4 = 7 := by
    have h1 : (goldenRatio ^ 2 + goldenRatio⁻¹ ^ 2) ^ 2 =
        goldenRatio ^ 4 + goldenRatio⁻¹ ^ 4 + 2 * (goldenRatio * goldenRatio⁻¹) ^ 2 := by ring
    rw [hL2, hProd] at h1
    linarith
  have hL8 : goldenRatio ^ 8 + goldenRatio⁻¹ ^ 8 = 47 := by
    have h1 : (goldenRatio ^ 4 + goldenRatio⁻¹ ^ 4) ^ 2 =
        goldenRatio ^ 8 + goldenRatio⁻¹ ^ 8 + 2 * (goldenRatio * goldenRatio⁻¹) ^ 4 := by ring
    rw [hL4, hProd] at h1
    linarith
  have hL16 : goldenRatio ^ 16 + goldenRatio⁻¹ ^ 16 = 2207 := by
    have h1 : (goldenRatio ^ 8 + goldenRatio⁻¹ ^ 8) ^ 2 =
        goldenRatio ^ 16 + goldenRatio⁻¹ ^ 16 + 2 * (goldenRatio * goldenRatio⁻¹) ^ 8 := by ring
    rw [hL8, hProd] at h1
    linarith
  have hWInv : goldenWarpStep⁻¹ = goldenRatio ^ 2 := by
    unfold goldenWarpStep
    rw [inv_pow, inv_inv]
  have hWInv8 : goldenWarpStep⁻¹ ^ 8 = goldenRatio ^ 16 := by
    rw [hWInv, ← pow_mul]
  have hInvPos : 0 < goldenRatio⁻¹ := inv_pos.mpr hPhiPos
  have hInvLt1 : goldenRatio⁻¹ < 1 := inv_lt_one_of_one_lt₀ hPhiGt1
  have hInv16Pos : 0 < goldenRatio⁻¹ ^ 16 := pow_pos hInvPos 16
  have hInv16Lt1 : goldenRatio⁻¹ ^ 16 < 1 := pow_lt_one₀ hInvPos.le hInvLt1 (by decide)
  have hGt2206 : (2206 : ℝ) < goldenWarpStep⁻¹ ^ 8 := by
    rw [hWInv8]
    linarith
  have hLt2207 : goldenWarpStep⁻¹ ^ 8 < 2207 := by
    rw [hWInv8]
    linarith
  have hWPos : 0 < goldenWarpStep := pow_pos hInvPos 2
  have hStep : ∀ (M : ℝ) (L : ℕ), 0 < M → 1 ≤ L →
      discreteSeesawVacuumDensity M (L - 1) =
        goldenWarpStep⁻¹ ^ 8 * discreteSeesawVacuumDensity M L ∧
      discreteSeesawVacuumDensity M (L - 1) / discreteSeesawVacuumDensity M L =
        goldenWarpStep⁻¹ ^ 8 ∧
      2206 * discreteSeesawVacuumDensity M L < discreteSeesawVacuumDensity M (L - 1) ∧
      discreteSeesawVacuumDensity M (L - 1) < 2207 * discreteSeesawVacuumDensity M L := by
    intro M L hM hL
    have hDensPos : 0 < discreteSeesawVacuumDensity M L := by
      unfold discreteSeesawVacuumDensity
      positivity
    have hExp : 2 * L = 2 * (L - 1) + 2 := by omega
    have hStepEq :
        discreteSeesawVacuumDensity M (L - 1) =
          goldenWarpStep⁻¹ ^ 8 * discreteSeesawVacuumDensity M L := by
      unfold discreteSeesawVacuumDensity
      rw [hExp, pow_add, mul_pow, mul_pow, mul_pow]
      have hCancel : goldenWarpStep⁻¹ ^ 8 * (goldenWarpStep ^ 2) ^ 4 = 1 := by
        rw [← pow_mul, show 2 * 4 = 8 by norm_num, inv_pow, inv_mul_cancel₀ (pow_ne_zero 8 hWPos.ne')]
      calc
        M ^ 4 * (goldenWarpStep ^ (2 * (L - 1))) ^ 4 =
            (goldenWarpStep⁻¹ ^ 8 * (goldenWarpStep ^ 2) ^ 4) *
              (M ^ 4 * (goldenWarpStep ^ (2 * (L - 1))) ^ 4) := by rw [hCancel, one_mul]
        _ = goldenWarpStep⁻¹ ^ 8 * (M ^ 4 * ((goldenWarpStep ^ (2 * (L - 1))) ^ 4 *
              (goldenWarpStep ^ 2) ^ 4)) := by ring
    have hRatio :
        discreteSeesawVacuumDensity M (L - 1) / discreteSeesawVacuumDensity M L =
          goldenWarpStep⁻¹ ^ 8 := by
      rw [hStepEq, mul_div_cancel_right₀ _ hDensPos.ne']
    refine ⟨hStepEq, hRatio, ?_, ?_⟩
    · rw [hStepEq]
      exact mul_lt_mul_of_pos_right hGt2206 hDensPos
    · rw [hStepEq]
      exact mul_lt_mul_of_pos_right hLt2207 hDensPos
  exact ⟨hPhiSq, hW, hWProd, hL16, hGt2206, hLt2207, hStep⟩

/-- **Headline Theorem 3:** Exact discrete Kaloper-Padilla global action variational stationarity
    (`HasDerivAt` with respect to `Lambda_bare` and `lam > 0`) on an arbitrary finite nonempty
    positive-volume discrete cell complex with fixed `(V_sigma, T_sigma)`: every stationary point
    satisfies `Lambda_bare + lam^4 * (rho_0 + Delta_rho) = (1 / (4 V_tot)) * sum V_sigma T_sigma`,
    proving exact global radiative cancellation
    `Lambda_eff(Delta_rho_2) - Lambda_eff(Delta_rho_1) = 0`, exact zero radiative derivative
    `HasDerivAt Lambda_eff_stationary 0 Delta_rho`, non-vacuous existence of a single
    `Delta_rho`-independent `(S_matter, sigma_glob)` stationary branch (`lam_stat _ = 1`,
    `sigma_glob u = (V_tot * mu^4) * u`) that directly inhabits the universal stationarity and
    derivative conjunct for all `Delta_rho : R`, linear unsequestered GR shift
    `HasDerivAt ... (lam^4) Delta_rho`, connected cell-graph constancy (`Lambda_cell u =
    Lambda_cell v` across adjacent cells implies a single global constant `Lambda_glob` factoring
    out of the volume sum, rather than a full reduction of local two-4-form sequestering to the
    global action which retains an additional radiatively stable flux-ratio constant
    `Delta_Lambda_flux`), and exact golden-ratio Lucas-number anti-numerology rigidity
    (`phi^2 = phi + 1`, `w = (3 - sqrt 5)/2`, `phi^16 + phi^(-16) = 2207`,
    `2206 < w^(-8) < 2207`) proving every single integer depth step `L -> L - 1` multiplies
    `(M w^(2 L))^4` by strictly more than `2206`. -/
theorem thm_discrete_kaloper_padilla_vacuum_sequestering_and_seesaw_step_rigidity :
    (∀ {S : Type} [Fintype S] [Nonempty S]
      (V T : S → ℝ), (∀ σ : S, 0 < V σ) →
      ∀ (S_grav : ℝ) (S_matter σ_glob : ℝ → ℝ) (μ ρ0 Δρ Λ_bare lam σ' : ℝ),
        0 < lam → 0 < μ →
        HasDerivAt S_matter ((1 / lam) * ∑ σ : S, V σ * T σ) lam →
        HasDerivAt σ_glob σ' (Λ_bare / (lam ^ 4 * μ ^ 4)) →
        HasDerivAt
          (fun L => discreteKaloperPadillaAction V S_grav S_matter σ_glob μ ρ0 Δρ L lam)
          (-(∑ σ : S, V σ) + σ' / (lam ^ 4 * μ ^ 4)) Λ_bare ∧
        HasDerivAt
          (fun l => discreteKaloperPadillaAction V S_grav S_matter σ_glob μ ρ0 Δρ Λ_bare l)
          (-4 * lam ^ 3 * (ρ0 + Δρ) * (∑ σ : S, V σ) +
            (1 / lam) * (∑ σ : S, V σ * T σ) +
            σ' * (-4 * Λ_bare / (lam ^ 5 * μ ^ 4))) lam ∧
        (HasDerivAt
            (fun L => discreteKaloperPadillaAction V S_grav S_matter σ_glob μ ρ0 Δρ L lam)
            0 Λ_bare →
          HasDerivAt
            (fun l => discreteKaloperPadillaAction V S_grav S_matter σ_glob μ ρ0 Δρ Λ_bare l)
            0 lam →
          effectiveCosmologicalConstant Λ_bare lam ρ0 Δρ = quarterHistoryMatterTrace V T)) ∧
    (∀ {S : Type} [Fintype S] [Nonempty S]
      (V T : S → ℝ), (∀ σ : S, 0 < V σ) →
      ∀ (S_grav μ ρ0 : ℝ), 0 < μ →
        (∀ (S_matter1 σ_glob1 S_matter2 σ_glob2 : ℝ → ℝ)
          (Δρ1 Λ1 lam1 σ'1 Δρ2 Λ2 lam2 σ'2 : ℝ),
          0 < lam1 → 0 < lam2 →
          HasDerivAt S_matter1 ((1 / lam1) * ∑ σ : S, V σ * T σ) lam1 →
          HasDerivAt σ_glob1 σ'1 (Λ1 / (lam1 ^ 4 * μ ^ 4)) →
          HasDerivAt
            (fun L => discreteKaloperPadillaAction V S_grav S_matter1 σ_glob1 μ ρ0 Δρ1 L lam1)
            0 Λ1 →
          HasDerivAt
            (fun l => discreteKaloperPadillaAction V S_grav S_matter1 σ_glob1 μ ρ0 Δρ1 Λ1 l)
            0 lam1 →
          HasDerivAt S_matter2 ((1 / lam2) * ∑ σ : S, V σ * T σ) lam2 →
          HasDerivAt σ_glob2 σ'2 (Λ2 / (lam2 ^ 4 * μ ^ 4)) →
          HasDerivAt
            (fun L => discreteKaloperPadillaAction V S_grav S_matter2 σ_glob2 μ ρ0 Δρ2 L lam2)
            0 Λ2 →
          HasDerivAt
            (fun l => discreteKaloperPadillaAction V S_grav S_matter2 σ_glob2 μ ρ0 Δρ2 Λ2 l)
            0 lam2 →
          effectiveCosmologicalConstant Λ2 lam2 ρ0 Δρ2 -
            effectiveCosmologicalConstant Λ1 lam1 ρ0 Δρ1 = 0) ∧
        (∀ (S_matter σ_glob : ℝ → ℝ) (Λ_stat lam_stat σ'_stat : ℝ → ℝ),
          (∀ Δρ : ℝ, 0 < lam_stat Δρ) →
          (∀ Δρ : ℝ,
            HasDerivAt S_matter ((1 / lam_stat Δρ) * ∑ σ : S, V σ * T σ) (lam_stat Δρ)) →
          (∀ Δρ : ℝ,
            HasDerivAt σ_glob (σ'_stat Δρ) (Λ_stat Δρ / (lam_stat Δρ ^ 4 * μ ^ 4))) →
          (∀ Δρ : ℝ,
            HasDerivAt
              (fun L => discreteKaloperPadillaAction V S_grav S_matter σ_glob μ ρ0 Δρ L (lam_stat Δρ))
              0 (Λ_stat Δρ)) →
          (∀ Δρ : ℝ,
            HasDerivAt
              (fun l => discreteKaloperPadillaAction V S_grav S_matter σ_glob μ ρ0 Δρ (Λ_stat Δρ) l)
              0 (lam_stat Δρ)) →
          ∀ Δρ : ℝ,
            HasDerivAt (fun x => effectiveCosmologicalConstant (Λ_stat x) (lam_stat x) ρ0 x) 0 Δρ) ∧
        (∃ (S_matter σ_glob : ℝ → ℝ) (Λ_stat lam_stat σ'_stat : ℝ → ℝ),
          (∀ Δρ : ℝ, 0 < lam_stat Δρ) ∧
          (∀ Δρ : ℝ,
            HasDerivAt S_matter ((1 / lam_stat Δρ) * ∑ σ : S, V σ * T σ) (lam_stat Δρ)) ∧
          (∀ Δρ : ℝ,
            HasDerivAt σ_glob (σ'_stat Δρ) (Λ_stat Δρ / (lam_stat Δρ ^ 4 * μ ^ 4))) ∧
          (∀ Δρ : ℝ,
            HasDerivAt
              (fun L => discreteKaloperPadillaAction V S_grav S_matter σ_glob μ ρ0 Δρ L (lam_stat Δρ))
              0 (Λ_stat Δρ)) ∧
          (∀ Δρ : ℝ,
            HasDerivAt
              (fun l => discreteKaloperPadillaAction V S_grav S_matter σ_glob μ ρ0 Δρ (Λ_stat Δρ) l)
              0 (lam_stat Δρ)) ∧
          (∀ Δρ : ℝ,
            effectiveCosmologicalConstant (Λ_stat Δρ) (lam_stat Δρ) ρ0 Δρ =
              quarterHistoryMatterTrace V T) ∧
          (∀ Δρ : ℝ,
            HasDerivAt (fun x => effectiveCosmologicalConstant (Λ_stat x) (lam_stat x) ρ0 x) 0 Δρ)) ∧
        (∀ (Λ_bare lam Δρ : ℝ),
          HasDerivAt (fun x => effectiveCosmologicalConstant Λ_bare lam ρ0 x) (lam ^ 4) Δρ)) ∧
    (∀ {V : Type} [Fintype V] [Nonempty V]
      (adj : V → V → Prop), CellGraphConnected adj →
      ∀ (Λ_cell vol : V → ℝ), (∀ u v : V, adj u v → Λ_cell u = Λ_cell v) →
        (∀ u v : V, Λ_cell u = Λ_cell v) ∧
        (∃ Λ_glob : ℝ,
          (∀ σ : V, Λ_cell σ = Λ_glob) ∧
          (∑ σ : V, Λ_cell σ * vol σ) = Λ_glob * (∑ σ : V, vol σ))) ∧
    (goldenRatio ^ 2 = goldenRatio + 1 ∧
      goldenWarpStep = (3 - Real.sqrt 5) / 2 ∧
      goldenWarpStep * ((3 + Real.sqrt 5) / 2) = 1 ∧
      goldenRatio ^ 16 + goldenRatio⁻¹ ^ 16 = 2207 ∧
      2206 < goldenWarpStep⁻¹ ^ 8 ∧
      goldenWarpStep⁻¹ ^ 8 < 2207 ∧
      (∀ (M : ℝ) (L : ℕ), 0 < M → 1 ≤ L →
        discreteSeesawVacuumDensity M (L - 1) =
          goldenWarpStep⁻¹ ^ 8 * discreteSeesawVacuumDensity M L ∧
        discreteSeesawVacuumDensity M (L - 1) / discreteSeesawVacuumDensity M L =
          goldenWarpStep⁻¹ ^ 8 ∧
        2206 * discreteSeesawVacuumDensity M L < discreteSeesawVacuumDensity M (L - 1) ∧
        discreteSeesawVacuumDensity M (L - 1) < 2207 * discreteSeesawVacuumDensity M L)) := by
  refine ⟨?_, ?_, ?_, golden_ratio_lucas16_and_seesaw_step_rigidity⟩
  · intro S _ _ V T hV S_grav S_matter σ_glob μ ρ0 Δρ Λ_bare lam σ' hLam hMu hMat hGlob
    have hD :=
      discrete_kaloper_padilla_derivatives V T S_grav S_matter σ_glob μ ρ0 Δρ Λ_bare lam σ'
        hLam hMu hMat hGlob
    exact ⟨hD.1, hD.2,
      fun hSL hSl =>
        discrete_kaloper_padilla_stationarity_sequestering V T hV S_grav S_matter σ_glob
          μ ρ0 Δρ Λ_bare lam σ' hLam hMu hMat hGlob hSL hSl⟩
  · intro S _ _ V T hV S_grav μ ρ0 hMu
    exact discrete_kaloper_padilla_cancellation_and_witness V T hV S_grav μ ρ0 hMu
  · intro V _ _ adj hConn Λ_cell vol hEdge
    exact local_two_four_form_connected_graph_reduction adj hConn Λ_cell vol hEdge

end DiscreteOrthoplexUnificationYukawaAndSequestering
end Vibe

end

end
