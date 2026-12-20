module

public import Mathlib.Analysis.SpecialFunctions.Complex.Circle
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic

/-!
# Integer Lorentz Boost Rigidity, Discrete Strict-Lightcone Scattering, and 4D Causal Net Structure

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) exact `4 x 4` integer Minkowski metric `eta4Z = diag(-1, 1, 1, 1)` and unimodular orthochronous
    integer Lorentz boost `lambda1Z` (`det = 1`, `lambda1Z 0 0 = 3`, exact integer inverse
    `eta4Z * lambda1Z^T * eta4Z`, exact `D_{3,1}` checkerboard parity preservation), exact rank-2
    symmetric tensor rigidity (any `W(B_3)`- and `lambda1R`-invariant `4 x 4` real matrix is a
    scalar multiple of `eta4R`, forcing `T 0 0 + T 1 1 = 0`, contrasted with a `W(B_3)`-only
    speed-splitting witness), exact rank-4 homogeneous quartic tensor rigidity (collapsing the
    4-parameter `W(B_3)` space to `A * (-x_0^2 + x_1^2 + x_2^2 + x_3^2)^2`), and the exact
    infinite-order / finite-stencil no-go dichotomy (`(lambda1Z - 1) (lambda1Z^2 - 6 lambda1Z + 1) = 0`,
    exact seed-orbit recurrence `a_{n+2} = 6 a_{n+1} - a_n` with `a_{m+1} >= 4 * 5^m`, constant
    Minkowski interval `s^2 = 2`, unbounded Euclidean norm, and impossibility of any finite
    `lambda1Z`-closed subset containing the nearest-neighbor seed vector),
(2) exact finite-speed causal-cone microcausality on an abstract discrete metric space `(V, dist)`
    (deriving `t`-step ball expansion from 1-step locality by induction, disjoint supports beyond
    `r_A + r_B + v * t`, and exact zero commutator `[step^[t] A, B] = 0` with zero tail outside the
    lightcone), exact closed-form partial-wave parameterization `S(delta) = exp(2 i delta)` and
    partial-wave optical theorem `Im f(delta) = ||f(delta)||^2` (plus nontriviality
    `S(pi / 2) = -1 != 1` with `||S(pi / 2) - 1|| = 2` and `rho`-scaled T-matrix form), and
    algebraic relativistic dispersion and Lorentz-contraction inequalities
    `sqrt((2 m - E_b)^2 + P^2) < sqrt((2 m)^2 + P^2)` and `0 < sqrt(1 - v^2) < 1` for
    `0 < |v| < 1`,
(3) 4D Buchholz-Lechner-Summers antisymmetric warping form `blsWarpMatrix kappa` and continuous
    `SO^+(1, 1)` wedge boost `wedgeBoost01 chi` (skew-symmetry, Lorentz metric invariance, exact
    preservation `(wedgeBoost01 chi)^T * blsWarpMatrix kappa * wedgeBoost01 chi = blsWarpMatrix kappa`,
    raised wedge-operator covariance `blsWarpOperator kappa = eta4R * blsWarpMatrix kappa` and
    forward-lightcone admissibility into the right Rindler wedge, exact unitarity, reciprocity,
    continuous boost invariance, and physical mass-shell nontriviality `S_bls = -1 != 1` for all
    `kappa != 0`), paired with the finite-diamond Type I Shannon-entropy upper bound
    `0 <= H(p) <= log d` (saturated by the uniform distribution) versus the discrete single-scale
    Type `III_lambda` log-ratio lattice gap `|k Delta - Delta / 2| >= Delta / 2 > 0` and dense
    log-ratio coverage under collapsing modular gaps `Delta_n -> 0^+`.

Does not prove: The `35 -> 4` `W(B_3)` reduction of arbitrary `Sym^4` tensors or rank-6 tensor
rigidity (both verified in exact BigInt arithmetic in the TypeScript lab, while Lean proves the
`4 -> 1` collapse of the `W(B_3)`-invariant quartic family), Haag-Ruelle wave-operator construction
(asymptotic `t -> ±∞` limits, cluster states, and the Margolus QCA S-matrix) or dynamical
bound-state derivation of relativistic dispersion and Lorentz contraction (computed in the
TypeScript lab and not formalized in Lean), numerical Blankenbecler-Sugar / Bethe-Salpeter
bound-state quadrature or `O(a^4)` lattice anisotropy fitting, concrete 8-site `256`-dimensional
`D_4` QCA diagonalization or `95 x 95` finite-ring Luescher eigenvalue extraction, interacting
`phi^4` or XXZ/Thirring many-body modular spectra, von Neumann factor type classification in
infinite dimensions, or nontriviality of the 4D continuum interacting double-cone intersection
`A(O) = cap_{W supset O} A(W)` without a UV cutoff.

Headline theorems:
1. `Vibe.IntegerBoostRigidityAndInteracting4DCausalNet.thm_integer_lorentz_boost_so31_z_d31_invariance_and_rank2_rank4_tensor_rigidity`
2. `Vibe.IntegerBoostRigidityAndInteracting4DCausalNet.thm_discrete_strict_lightcone_partial_wave_unitarity_and_optical_theorem`
3. `Vibe.IntegerBoostRigidityAndInteracting4DCausalNet.thm_rieffel_warped_bls_wedge_scattering_and_araki_woods_type_dichotomy`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace IntegerBoostRigidityAndInteracting4DCausalNet

open scoped BigOperators Matrix

/-! ## Section 1: Exact `SO⁺(3, 1; ℤ)` Boost, `D_{3, 1}` Parity, Tensor Rigidity, and Stencil No-Go -/

/-- Exact `4 x 4` integer Minkowski metric `diag(-1, 1, 1, 1)`. -/
def eta4Z : Matrix (Fin 4) (Fin 4) ℤ :=
  Matrix.diagonal ![-1, 1, 1, 1]

/-- Exact `4 x 4` real Minkowski metric `diag(-1, 1, 1, 1)`. -/
def eta4R : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.diagonal ![-1, 1, 1, 1]

/-- Exact unimodular orthochronous integer Lorentz boost in `SO⁺(3, 1; ℤ)` acting in the
    `(x_0, x_1, x_2)` subspace with `cosh(phi) = 3`. -/
def lambda1Z : Matrix (Fin 4) (Fin 4) ℤ :=
  !![3, 2, 2, 0;
     2, 2, 1, 0;
     2, 1, 2, 0;
     0, 0, 0, 1]

/-- Real cast of the integer Lorentz boost `lambda1Z`. -/
def lambda1R : Matrix (Fin 4) (Fin 4) ℝ :=
  !![3, 2, 2, 0;
     2, 2, 1, 0;
     2, 1, 2, 0;
     0, 0, 0, 1]

/-- Exact integer Minkowski inverse `eta4Z * lambda1Z^T * eta4Z` of `lambda1Z`. -/
def lambda1InvZ : Matrix (Fin 4) (Fin 4) ℤ :=
  eta4Z * lambda1Zᵀ * eta4Z

/-- Spatial coordinate sign-flip generator `x_1 -> -x_1` in `W(B_3)`. -/
def spatialFlip1 : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.diagonal ![1, -1, 1, 1]

/-- Spatial coordinate sign-flip generator `x_2 -> -x_2` in `W(B_3)`. -/
def spatialFlip2 : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.diagonal ![1, 1, -1, 1]

/-- Spatial coordinate sign-flip generator `x_3 -> -x_3` in `W(B_3)`. -/
def spatialFlip3 : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.diagonal ![1, 1, 1, -1]

/-- Spatial coordinate swap generator `x_1 <-> x_2` in `W(B_3)`. -/
def spatialSwap12 : Matrix (Fin 4) (Fin 4) ℝ :=
  !![1, 0, 0, 0;
     0, 0, 1, 0;
     0, 1, 0, 0;
     0, 0, 0, 1]

/-- Spatial coordinate swap generator `x_2 <-> x_3` in `W(B_3)`. -/
def spatialSwap23 : Matrix (Fin 4) (Fin 4) ℝ :=
  !![1, 0, 0, 0;
     0, 1, 0, 0;
     0, 0, 0, 1;
     0, 0, 1, 0]

/-- Invariance of a `4 x 4` real bilinear form `T` under all five generators of the spatial
    octahedral group `W(B_3)` (three spatial reflections and two adjacent spatial swaps). -/
def IsOctahedralInvariantMatrix (T : Matrix (Fin 4) (Fin 4) ℝ) : Prop :=
  spatialFlip1ᵀ * T * spatialFlip1 = T ∧
  spatialFlip2ᵀ * T * spatialFlip2 = T ∧
  spatialFlip3ᵀ * T * spatialFlip3 = T ∧
  spatialSwap12ᵀ * T * spatialSwap12 = T ∧
  spatialSwap23ᵀ * T * spatialSwap23 = T

/-- General 4-parameter `W(B_3)`-invariant homogeneous quartic polynomial on `ℝ^4`. -/
def octahedralQuarticForm (A B C D : ℝ) (x : Fin 4 → ℝ) : ℝ :=
  A * (x 0) ^ 4 +
  B * (x 0) ^ 2 * ((x 1) ^ 2 + (x 2) ^ 2 + (x 3) ^ 2) +
  C * ((x 1) ^ 4 + (x 2) ^ 4 + (x 3) ^ 4) +
  D * ((x 1) ^ 2 * (x 2) ^ 2 + (x 2) ^ 2 * (x 3) ^ 2 + (x 3) ^ 2 * (x 1) ^ 2)

/-- Integer Minkowski squared interval `-v_0^2 + v_1^2 + v_2^2 + v_3^2`. -/
def minkowskiSqZ (v : Fin 4 → ℤ) : ℤ :=
  -(v 0) ^ 2 + (v 1) ^ 2 + (v 2) ^ 2 + (v 3) ^ 2

/-- Integer Euclidean squared norm `v_0^2 + v_1^2 + v_2^2 + v_3^2`. -/
def euclidSqZ (v : Fin 4 → ℤ) : ℤ :=
  (v 0) ^ 2 + (v 1) ^ 2 + (v 2) ^ 2 + (v 3) ^ 2

/-- Nearest-neighbor spacelike `D_{3, 1}` seed vector `w_0 = (0, 1, 1, 0)` orthogonal to the
    fixed subspace of `lambda1Z`. -/
def boostSeedVectorZ : Fin 4 → ℤ :=
  ![0, 1, 1, 0]

private lemma lambda1Z_preserves_eta4Z :
    lambda1Zᵀ * eta4Z * lambda1Z = eta4Z := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [Matrix.mul_apply, Fin.sum_univ_four, lambda1Z, eta4Z]

private lemma lambda1Z_det :
    lambda1Z.det = 1 := by
  rw [Matrix.det_succ_row_zero, Fin.sum_univ_four]
  simp only [Matrix.det_fin_three, Matrix.submatrix_apply, lambda1Z,
    Fin.succ_zero_eq_one, Fin.succ_one_eq_two, Fin.succAbove, Fin.castSucc, Fin.lt_def,
    Fin.val_zero, Fin.val_one, Fin.val_two]
  norm_num [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
    Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons]

private lemma lambda1Z_inv_identities :
    lambda1Z * lambda1InvZ = 1 ∧ lambda1InvZ * lambda1Z = 1 := by
  constructor
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, Fin.sum_univ_four, lambda1Z, lambda1InvZ, eta4Z]
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, Fin.sum_univ_four, lambda1Z, lambda1InvZ, eta4Z]

private lemma lambda1Z_preserves_d31_parity (v : Fin 4 → ℤ) :
    Even (v 0 + v 1 + v 2 + v 3) ↔
      Even ((lambda1Z *ᵥ v) 0 + (lambda1Z *ᵥ v) 1 + (lambda1Z *ᵥ v) 2 + (lambda1Z *ᵥ v) 3) := by
  have hSum :
      (lambda1Z *ᵥ v) 0 + (lambda1Z *ᵥ v) 1 + (lambda1Z *ᵥ v) 2 + (lambda1Z *ᵥ v) 3 =
        (v 0 + v 1 + v 2 + v 3) + 2 * (3 * v 0 + 2 * v 1 + 2 * v 2) := by
    simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_four, lambda1Z, Matrix.of_apply,
      Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
      Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons]
    ring
  rw [hSum]
  constructor
  · rintro ⟨r, hr⟩
    exact ⟨r + (3 * v 0 + 2 * v 1 + 2 * v 2), by linarith⟩
  · rintro ⟨r, hr⟩
    exact ⟨r - (3 * v 0 + 2 * v 1 + 2 * v 2), by linarith⟩

private lemma eta4R_octahedral_and_boost_invariant :
    IsOctahedralInvariantMatrix eta4R ∧ lambda1Rᵀ * eta4R * lambda1R = eta4R := by
  refine ⟨⟨?_, ?_, ?_, ?_, ?_⟩, ?_⟩ <;>
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, Fin.sum_univ_four, eta4R, lambda1R,
        spatialFlip1, spatialFlip2, spatialFlip3, spatialSwap12, spatialSwap23]
    <;> norm_num

private lemma rank2_octahedral_boost_rigidity
    (T : Matrix (Fin 4) (Fin 4) ℝ)
    (hOct : IsOctahedralInvariantMatrix T)
    (hBoost : lambda1Rᵀ * T * lambda1R = T) :
    (∃ c : ℝ, T = c • eta4R) ∧ T 0 0 + T 1 1 = 0 := by
  rcases hOct with ⟨hF1, hF2, hF3, hS12, hS23⟩
  have h01 : T 0 1 = 0 := by
    have h := congr_fun (congr_fun hF1 0) 1
    simp [Matrix.mul_apply, Fin.sum_univ_four, spatialFlip1] at h
    linarith
  have h10 : T 1 0 = 0 := by
    have h := congr_fun (congr_fun hF1 1) 0
    simp [Matrix.mul_apply, Fin.sum_univ_four, spatialFlip1] at h
    linarith
  have h12 : T 1 2 = 0 := by
    have h := congr_fun (congr_fun hF1 1) 2
    simp [Matrix.mul_apply, Fin.sum_univ_four, spatialFlip1] at h
    linarith
  have h21 : T 2 1 = 0 := by
    have h := congr_fun (congr_fun hF1 2) 1
    simp [Matrix.mul_apply, Fin.sum_univ_four, spatialFlip1] at h
    linarith
  have h13 : T 1 3 = 0 := by
    have h := congr_fun (congr_fun hF1 1) 3
    simp [Matrix.mul_apply, Fin.sum_univ_four, spatialFlip1] at h
    linarith
  have h31 : T 3 1 = 0 := by
    have h := congr_fun (congr_fun hF1 3) 1
    simp [Matrix.mul_apply, Fin.sum_univ_four, spatialFlip1] at h
    linarith
  have h02 : T 0 2 = 0 := by
    have h := congr_fun (congr_fun hF2 0) 2
    simp [Matrix.mul_apply, Fin.sum_univ_four, spatialFlip2] at h
    linarith
  have h20 : T 2 0 = 0 := by
    have h := congr_fun (congr_fun hF2 2) 0
    simp [Matrix.mul_apply, Fin.sum_univ_four, spatialFlip2] at h
    linarith
  have h23 : T 2 3 = 0 := by
    have h := congr_fun (congr_fun hF2 2) 3
    simp [Matrix.mul_apply, Fin.sum_univ_four, spatialFlip2] at h
    linarith
  have h32 : T 3 2 = 0 := by
    have h := congr_fun (congr_fun hF2 3) 2
    simp [Matrix.mul_apply, Fin.sum_univ_four, spatialFlip2] at h
    linarith
  have h03 : T 0 3 = 0 := by
    have h := congr_fun (congr_fun hF3 0) 3
    simp [Matrix.mul_apply, Fin.sum_univ_four, spatialFlip3] at h
    linarith
  have h30 : T 3 0 = 0 := by
    have h := congr_fun (congr_fun hF3 3) 0
    simp [Matrix.mul_apply, Fin.sum_univ_four, spatialFlip3] at h
    linarith
  have h22 : T 2 2 = T 1 1 := by
    have h := congr_fun (congr_fun hS12 1) 1
    simp [Matrix.mul_apply, Fin.sum_univ_four, spatialSwap12] at h
    exact h
  have h33 : T 3 3 = T 1 1 := by
    have h := congr_fun (congr_fun hS23 2) 2
    simp [Matrix.mul_apply, Fin.sum_univ_four, spatialSwap23] at h
    linarith
  have h00 : T 0 0 + T 1 1 = 0 := by
    have h := congr_fun (congr_fun hBoost 0) 0
    simp [Matrix.mul_apply, Fin.sum_univ_four, lambda1R] at h
    linarith
  refine ⟨⟨T 1 1, ?_⟩, h00⟩
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [eta4R, h01, h10, h12, h21, h13, h31, h02, h20, h23, h32, h03, h30, h22, h33]
  linarith

private lemma octahedral_only_allows_speed_splitting :
    ∃ T : Matrix (Fin 4) (Fin 4) ℝ,
      Tᵀ = T ∧ IsOctahedralInvariantMatrix T ∧ T 0 0 + T 1 1 ≠ 0 := by
  refine ⟨Matrix.diagonal ![1, 0, 0, 0], ?_, ⟨?_, ?_, ?_, ?_, ?_⟩, ?_⟩
  · ext i j
    fin_cases i <;> fin_cases j <;> simp
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, Fin.sum_univ_four, spatialFlip1]
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, Fin.sum_univ_four, spatialFlip2]
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, Fin.sum_univ_four, spatialFlip3]
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, Fin.sum_univ_four, spatialSwap12]
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, Fin.sum_univ_four, spatialSwap23]
  · norm_num

private lemma rank4_octahedral_boost_rigidity
    (A B C D : ℝ)
    (hInv : ∀ x : Fin 4 → ℝ,
      octahedralQuarticForm A B C D (lambda1R *ᵥ x) = octahedralQuarticForm A B C D x) :
    B = -2 * A ∧ C = A ∧ D = 2 * A ∧
      ∀ x : Fin 4 → ℝ,
        octahedralQuarticForm A B C D x =
          A * (-(x 0) ^ 2 + (x 1) ^ 2 + (x 2) ^ 2 + (x 3) ^ 2) ^ 2 := by
  have h1 := hInv ![1, 0, 0, 0]
  have h2 := hInv ![0, 1, 0, 0]
  have h3 := hInv ![0, 1, 0, 1]
  simp only [octahedralQuarticForm, Matrix.mulVec, dotProduct, Fin.sum_univ_four, lambda1R,
    Matrix.of_apply, Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one,
    Matrix.cons_val_two, Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons] at h1 h2 h3
  have hB : B = -2 * A := by linarith
  have hC : C = A := by linarith
  have hD : D = 2 * A := by linarith
  refine ⟨hB, hC, hD, ?_⟩
  intro x
  rw [octahedralQuarticForm, hB, hC, hD]
  ring

private lemma lambda1R_preserves_minkowski_quartic (A : ℝ) (x : Fin 4 → ℝ) :
    octahedralQuarticForm A (-2 * A) A (2 * A) (lambda1R *ᵥ x) =
      octahedralQuarticForm A (-2 * A) A (2 * A) x := by
  simp only [octahedralQuarticForm, Matrix.mulVec, dotProduct, Fin.sum_univ_four, lambda1R,
    Matrix.of_apply, Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one,
    Matrix.cons_val_two, Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons]
  ring

private lemma lambda1Z_minpoly_annihilation :
    (lambda1Z - 1) * (lambda1Z ^ 2 - (6 : ℤ) • lambda1Z + 1) = 0 := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [sq, Matrix.mul_apply, Matrix.one_apply, Fin.sum_univ_four, lambda1Z]

private lemma lambda1Z_quad_annihilates_seed :
    (lambda1Z ^ 2 - (6 : ℤ) • lambda1Z + 1) *ᵥ boostSeedVectorZ = 0 := by
  ext i
  fin_cases i <;>
    simp [sq, Matrix.mulVec, dotProduct, Matrix.one_apply,
      Fin.sum_univ_four, lambda1Z, boostSeedVectorZ]

private lemma lambda1Z_pow_seed_recurrence (n : ℕ) :
    (lambda1Z ^ (n + 2) *ᵥ boostSeedVectorZ) 0 =
      6 * (lambda1Z ^ (n + 1) *ᵥ boostSeedVectorZ) 0 -
        (lambda1Z ^ n *ᵥ boostSeedVectorZ) 0 := by
  have hMat :
      lambda1Z ^ (n + 2) - (6 : ℤ) • lambda1Z ^ (n + 1) + lambda1Z ^ n =
        lambda1Z ^ n * (lambda1Z ^ 2 - (6 : ℤ) • lambda1Z + 1) := by
    rw [mul_add, mul_sub, Matrix.mul_smul, mul_one, ← pow_add, ← pow_succ]
  have hVec :
      (lambda1Z ^ (n + 2) - (6 : ℤ) • lambda1Z ^ (n + 1) + lambda1Z ^ n) *ᵥ boostSeedVectorZ = 0 := by
    rw [hMat, ← Matrix.mulVec_mulVec, lambda1Z_quad_annihilates_seed, Matrix.mulVec_zero]
  have h0 := congr_fun hVec 0
  simp only [Matrix.add_mulVec, Matrix.sub_mulVec, Matrix.smul_mulVec, Pi.add_apply,
    Pi.sub_apply, Pi.smul_apply, smul_eq_mul, Pi.zero_apply] at h0
  linarith

private lemma lambda1Z_seed_zero_eval :
    (lambda1Z ^ 0 *ᵥ boostSeedVectorZ) 0 = 0 ∧
      (lambda1Z ^ 1 *ᵥ boostSeedVectorZ) 0 = 4 := by
  constructor
  · simp [boostSeedVectorZ]
  · simp [Matrix.mulVec, dotProduct, Fin.sum_univ_four, lambda1Z, boostSeedVectorZ]

private lemma lambda1Z_seed_step_ratio (n : ℕ) :
    0 ≤ (lambda1Z ^ n *ᵥ boostSeedVectorZ) 0 ∧
      5 * (lambda1Z ^ n *ᵥ boostSeedVectorZ) 0 ≤ (lambda1Z ^ (n + 1) *ᵥ boostSeedVectorZ) 0 := by
  induction n with
  | zero =>
    rcases lambda1Z_seed_zero_eval with ⟨h0, h1⟩
    rw [Nat.zero_add, h0, h1]
    norm_num
  | succ k ih =>
    have hRec := lambda1Z_pow_seed_recurrence k
    constructor
    · linarith
    · linarith

private lemma lambda1Z_seed_exp_lower_bound (m : ℕ) :
    4 * (5 : ℤ) ^ m ≤ (lambda1Z ^ (m + 1) *ᵥ boostSeedVectorZ) 0 := by
  induction m with
  | zero =>
    have h1 := lambda1Z_seed_zero_eval.2
    linarith
  | succ k ih =>
    have hStep := (lambda1Z_seed_step_ratio (k + 1)).2
    have hPow : (5 : ℤ) ^ (k + 1) = 5 * (5 : ℤ) ^ k := by ring
    linarith

private lemma lambda1Z_preserves_minkowskiSqZ (v : Fin 4 → ℤ) :
    minkowskiSqZ (lambda1Z *ᵥ v) = minkowskiSqZ v := by
  simp only [minkowskiSqZ, Matrix.mulVec, dotProduct, Fin.sum_univ_four, lambda1Z,
    Matrix.of_apply, Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one,
    Matrix.cons_val_two, Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons]
  ring

private lemma lambda1Z_pow_preserves_minkowskiSqZ (n : ℕ) (v : Fin 4 → ℤ) :
    minkowskiSqZ (lambda1Z ^ n *ᵥ v) = minkowskiSqZ v := by
  induction n with
  | zero => simp
  | succ k ih =>
    rw [pow_succ', ← Matrix.mulVec_mulVec, lambda1Z_preserves_minkowskiSqZ, ih]

private lemma int_five_pow_ge_succ (m : ℕ) :
    (m : ℤ) + 1 ≤ (5 : ℤ) ^ m := by
  induction m with
  | zero => norm_num
  | succ k ih =>
    have hPow : (5 : ℤ) ^ (k + 1) = 5 * (5 : ℤ) ^ k := by ring
    push_cast
    linarith

private lemma lambda1Z_seed_unbounded_and_no_finite_closure :
    (∀ n : ℕ, minkowskiSqZ (lambda1Z ^ n *ᵥ boostSeedVectorZ) = 2) ∧
    (∀ R : ℤ, ∃ n : ℕ, R < euclidSqZ (lambda1Z ^ n *ᵥ boostSeedVectorZ)) ∧
    (∀ S : Finset (Fin 4 → ℤ),
      boostSeedVectorZ ∈ S → (∀ v ∈ S, lambda1Z *ᵥ v ∈ S) → False) := by
  refine ⟨?_, ?_, ?_⟩
  · intro n
    rw [lambda1Z_pow_preserves_minkowskiSqZ]
    simp [minkowskiSqZ, boostSeedVectorZ]
  · intro R
    let m : ℕ := Int.toNat (max R 0)
    refine ⟨m + 1, ?_⟩
    have hmR : R ≤ (m : ℤ) := by
      have hmax : R ≤ max R 0 := le_max_left R 0
      have hnn : 0 ≤ max R 0 := le_max_right R 0
      have hto : ((Int.toNat (max R 0) : ℕ) : ℤ) = max R 0 := Int.toNat_of_nonneg hnn
      linarith
    have hExp := lambda1Z_seed_exp_lower_bound m
    have hFive := int_five_pow_ge_succ m
    have ha : (m : ℤ) + 1 ≤ (lambda1Z ^ (m + 1) *ᵥ boostSeedVectorZ) 0 := by linarith
    have hSq :
        (lambda1Z ^ (m + 1) *ᵥ boostSeedVectorZ) 0 ≤
          ((lambda1Z ^ (m + 1) *ᵥ boostSeedVectorZ) 0) ^ 2 := by
      nlinarith
    have hEuc :
        ((lambda1Z ^ (m + 1) *ᵥ boostSeedVectorZ) 0) ^ 2 ≤
          euclidSqZ (lambda1Z ^ (m + 1) *ᵥ boostSeedVectorZ) := by
      unfold euclidSqZ
      nlinarith [sq_nonneg ((lambda1Z ^ (m + 1) *ᵥ boostSeedVectorZ) 1),
        sq_nonneg ((lambda1Z ^ (m + 1) *ᵥ boostSeedVectorZ) 2),
        sq_nonneg ((lambda1Z ^ (m + 1) *ᵥ boostSeedVectorZ) 3)]
    linarith
  · intro S hMem hClosed
    have hOrb : ∀ n : ℕ, lambda1Z ^ n *ᵥ boostSeedVectorZ ∈ S := by
      intro n
      induction n with
      | zero =>
        simpa using hMem
      | succ k ih =>
        rw [pow_succ', ← Matrix.mulVec_mulVec]
        exact hClosed _ ih
    let M : ℕ := S.sup (fun v => Int.toNat (v 0))
    have hIn : lambda1Z ^ (M + 1) *ᵥ boostSeedVectorZ ∈ S := hOrb (M + 1)
    have hLe : Int.toNat ((lambda1Z ^ (M + 1) *ᵥ boostSeedVectorZ) 0) ≤ M :=
      Finset.le_sup (f := fun v : Fin 4 → ℤ => Int.toNat (v 0)) hIn
    have hExp := lambda1Z_seed_exp_lower_bound M
    have hFive := int_five_pow_ge_succ M
    have hPos : (M : ℤ) + 1 ≤ (lambda1Z ^ (M + 1) *ᵥ boostSeedVectorZ) 0 := by linarith
    have hNat : ((Int.toNat ((lambda1Z ^ (M + 1) *ᵥ boostSeedVectorZ) 0) : ℕ) : ℤ) =
        (lambda1Z ^ (M + 1) *ᵥ boostSeedVectorZ) 0 :=
      Int.toNat_of_nonneg (by linarith)
    have hLeZ : ((Int.toNat ((lambda1Z ^ (M + 1) *ᵥ boostSeedVectorZ) 0) : ℕ) : ℤ) ≤ (M : ℤ) :=
      Int.ofNat_le.mpr hLe
    linarith

/-- **Headline Theorem 1 (`SO⁺(3, 1; ℤ)` Boost Rigidity, `D_{3, 1}` Parity, and Stencil No-Go):**
    Over `ℤ`, `lambda1Z` preserves `eta4Z`, has `det = 1`, `lambda1Z 0 0 = 3`, exact integer
    inverse `lambda1InvZ`, and exact `D_{3, 1}` checkerboard parity. Adjoining `lambda1R` to
    spatial octahedral symmetry `W(B_3)` uniquely locks every `4 x 4` real matrix to a scalar
    multiple of `eta4R` (enforcing `T 0 0 + T 1 1 = 0`, contrasted with a `W(B_3)`-only splitting
    witness) and collapses every 4-parameter `W(B_3)`-invariant quartic polynomial to
    `A * (-x_0^2 + x_1^2 + x_2^2 + x_3^2)^2`. Simultaneously, `lambda1Z` satisfies
    `(lambda1Z - 1)(lambda1Z^2 - 6 lambda1Z + 1) = 0` and maps the nearest-neighbor `D_{3, 1}`
    seed vector `(0, 1, 1, 0)` along an infinite constant-interval (`s^2 = 2`) hyperboloid orbit
    with `a_{n+2} = 6 a_{n+1} - a_n` and `a_{m+1} >= 4 * 5^m`, proving that no bounded Euclidean
    ball and no finite subset containing `(0, 1, 1, 0)` can remain closed under `lambda1Z`. -/
theorem thm_integer_lorentz_boost_so31_z_d31_invariance_and_rank2_rank4_tensor_rigidity :
    (lambda1Zᵀ * eta4Z * lambda1Z = eta4Z ∧
      lambda1Z.det = 1 ∧
      lambda1Z 0 0 = 3 ∧
      lambda1Z * lambda1InvZ = 1 ∧
      lambda1InvZ * lambda1Z = 1) ∧
    (∀ v : Fin 4 → ℤ,
      Even (v 0 + v 1 + v 2 + v 3) ↔
        Even ((lambda1Z *ᵥ v) 0 + (lambda1Z *ᵥ v) 1 + (lambda1Z *ᵥ v) 2 + (lambda1Z *ᵥ v) 3)) ∧
    ((IsOctahedralInvariantMatrix eta4R ∧ lambda1Rᵀ * eta4R * lambda1R = eta4R) ∧
      (∀ T : Matrix (Fin 4) (Fin 4) ℝ,
        IsOctahedralInvariantMatrix T → lambda1Rᵀ * T * lambda1R = T →
          (∃ c : ℝ, T = c • eta4R) ∧ T 0 0 + T 1 1 = 0) ∧
      (∃ T : Matrix (Fin 4) (Fin 4) ℝ,
        Tᵀ = T ∧ IsOctahedralInvariantMatrix T ∧ T 0 0 + T 1 1 ≠ 0)) ∧
    ((∀ A B C D : ℝ,
        (∀ x : Fin 4 → ℝ,
          octahedralQuarticForm A B C D (lambda1R *ᵥ x) = octahedralQuarticForm A B C D x) →
        B = -2 * A ∧ C = A ∧ D = 2 * A ∧
          ∀ x : Fin 4 → ℝ,
            octahedralQuarticForm A B C D x =
              A * (-(x 0) ^ 2 + (x 1) ^ 2 + (x 2) ^ 2 + (x 3) ^ 2) ^ 2) ∧
      (∀ A : ℝ, ∀ x : Fin 4 → ℝ,
        octahedralQuarticForm A (-2 * A) A (2 * A) (lambda1R *ᵥ x) =
          octahedralQuarticForm A (-2 * A) A (2 * A) x)) ∧
    ((lambda1Z - 1) * (lambda1Z ^ 2 - (6 : ℤ) • lambda1Z + 1) = 0 ∧
      (lambda1Z ^ 2 - (6 : ℤ) • lambda1Z + 1) *ᵥ boostSeedVectorZ = 0 ∧
      (∀ n : ℕ,
        (lambda1Z ^ (n + 2) *ᵥ boostSeedVectorZ) 0 =
          6 * (lambda1Z ^ (n + 1) *ᵥ boostSeedVectorZ) 0 -
            (lambda1Z ^ n *ᵥ boostSeedVectorZ) 0) ∧
      (∀ m : ℕ, 4 * (5 : ℤ) ^ m ≤ (lambda1Z ^ (m + 1) *ᵥ boostSeedVectorZ) 0) ∧
      (∀ n : ℕ, minkowskiSqZ (lambda1Z ^ n *ᵥ boostSeedVectorZ) = 2) ∧
      (∀ R : ℤ, ∃ n : ℕ, R < euclidSqZ (lambda1Z ^ n *ᵥ boostSeedVectorZ)) ∧
      (∀ S : Finset (Fin 4 → ℤ),
        boostSeedVectorZ ∈ S → (∀ v ∈ S, lambda1Z *ᵥ v ∈ S) → False)) := by
  refine ⟨⟨lambda1Z_preserves_eta4Z, lambda1Z_det, rfl,
    lambda1Z_inv_identities.1, lambda1Z_inv_identities.2⟩,
    lambda1Z_preserves_d31_parity,
    ⟨eta4R_octahedral_and_boost_invariant,
      fun T hOct hBoost => rank2_octahedral_boost_rigidity T hOct hBoost,
      octahedral_only_allows_speed_splitting⟩,
    ⟨fun A B C D hInv => rank4_octahedral_boost_rigidity A B C D hInv,
      lambda1R_preserves_minkowski_quartic⟩,
    ⟨lambda1Z_minpoly_annihilation,
      lambda1Z_quad_annihilates_seed,
      lambda1Z_pow_seed_recurrence,
      lambda1Z_seed_exp_lower_bound,
      lambda1Z_seed_unbounded_and_no_finite_closure.1,
      lambda1Z_seed_unbounded_and_no_finite_closure.2.1,
      lambda1Z_seed_unbounded_and_no_finite_closure.2.2⟩⟩

/-! ## Section 2: Discrete Strict-Lightcone Microcausality, Unitary S-Matrix, and Binding Inertia -/

/-- Closed ball `{z | dist x z <= r}` around site `x` under a discrete distance `dist`. -/
def discreteBall {V : Type*} (dist : V → V → ℕ) (x : V) (r : ℕ) : Set V :=
  {z : V | dist x z ≤ r}

/-- Unitary elastic two-body S-matrix phase factor `S(delta) = exp(2 i delta)`. -/
def scatteringPhaseS (δ : ℝ) : ℂ :=
  Complex.exp (2 * Complex.I * (δ : ℂ))

/-- Elastic partial-wave scattering amplitude `f(delta) = (S(delta) - 1) / (2 i)`. -/
def partialWaveAmplitude (δ : ℝ) : ℂ :=
  (scatteringPhaseS δ - 1) / (2 * Complex.I)

private lemma discreteBall_disjoint_of_separation
    {V : Type*} (dist : V → V → ℕ)
    (hSymm : ∀ a b : V, dist a b = dist b a)
    (hTri : ∀ a b c : V, dist a c ≤ dist a b + dist b c)
    (x y : V) (rA rB v t : ℕ)
    (suppA suppB : Set V)
    (hA : suppA ⊆ discreteBall dist x (rA + v * t))
    (hB : suppB ⊆ discreteBall dist y rB)
    (hSep : rA + rB + v * t < dist x y) :
    Disjoint suppA suppB := by
  rw [Set.disjoint_left]
  intro z hzA hzB
  have hxz : dist x z ≤ rA + v * t := hA hzA
  have hyz : dist y z ≤ rB := hB hzB
  have hzy : dist z y ≤ rB := by
    rw [hSymm z y]
    exact hyz
  have hxy : dist x y ≤ dist x z + dist z y := hTri x z y
  omega

private lemma iter_step_ball_growth
    {V R : Type*} (dist : V → V → ℕ) (supp : R → Set V) (step : R → R) (v : ℕ)
    (hStep : ∀ (A : R) (x : V) (r : ℕ),
      supp A ⊆ discreteBall dist x r → supp (step A) ⊆ discreteBall dist x (r + v))
    (t : ℕ) (A : R) (x : V) (r : ℕ)
    (hA : supp A ⊆ discreteBall dist x r) :
    supp (step^[t] A) ⊆ discreteBall dist x (r + v * t) := by
  induction t with
  | zero =>
    simpa using hA
  | succ k ih =>
    rw [Function.iterate_succ_apply']
    have hNext := hStep (step^[k] A) x (r + v * k) ih
    have hRad : r + v * k + v = r + v * (k + 1) := by
      rw [Nat.mul_succ, Nat.add_assoc]
    simpa [hRad] using hNext

private lemma strict_lightcone_commutator_vanishes
    {V R : Type*} [Ring R]
    (dist : V → V → ℕ)
    (hSymm : ∀ a b : V, dist a b = dist b a)
    (hTri : ∀ a b c : V, dist a c ≤ dist a b + dist b c)
    (supp : R → Set V)
    (hLocal : ∀ A B : R, Disjoint (supp A) (supp B) → A * B - B * A = 0)
    (step : R → R) (v : ℕ)
    (hStep : ∀ (A : R) (x : V) (r : ℕ),
      supp A ⊆ discreteBall dist x r → supp (step A) ⊆ discreteBall dist x (r + v))
    (t : ℕ) (x y : V) (rA rB : ℕ) (A B : R)
    (hA : supp A ⊆ discreteBall dist x rA)
    (hB : supp B ⊆ discreteBall dist y rB)
    (hSep : rA + rB + v * t < dist x y) :
    Disjoint (supp (step^[t] A)) (supp B) ∧
      step^[t] A * B - B * step^[t] A = 0 := by
  have hAt : supp (step^[t] A) ⊆ discreteBall dist x (rA + v * t) :=
    iter_step_ball_growth dist supp step v hStep t A x rA hA
  have hDisj : Disjoint (supp (step^[t] A)) (supp B) :=
    discreteBall_disjoint_of_separation dist hSymm hTri x y rA rB v t
      (supp (step^[t] A)) (supp B) hAt hB hSep
  exact ⟨hDisj, hLocal _ _ hDisj⟩

private lemma scatteringPhaseS_unitary (δ : ℝ) :
    ‖scatteringPhaseS δ‖ = 1 := by
  unfold scatteringPhaseS
  have hArg : (2 : ℂ) * Complex.I * (δ : ℂ) = ((2 * δ : ℝ) : ℂ) * Complex.I := by
    push_cast
    ring
  rw [hArg]
  exact Complex.norm_exp_ofReal_mul_I (2 * δ)

private lemma partialWaveAmplitude_decomp (δ : ℝ) :
    partialWaveAmplitude δ =
      ((Real.sin (2 * δ) / 2 : ℝ) : ℂ) + (((1 - Real.cos (2 * δ)) / 2 : ℝ) : ℂ) * Complex.I := by
  unfold partialWaveAmplitude scatteringPhaseS
  have hArg : (2 : ℂ) * Complex.I * (δ : ℂ) = ((2 * δ : ℝ) : ℂ) * Complex.I := by
    push_cast
    ring
  rw [hArg, Complex.exp_mul_I]
  have hDen : (2 : ℂ) * Complex.I ≠ 0 := by
    exact mul_ne_zero two_ne_zero Complex.I_ne_zero
  rw [div_eq_iff hDen]
  rw [← Complex.ofReal_cos, ← Complex.ofReal_sin]
  push_cast
  ring_nf
  rw [Complex.I_sq]
  ring

private lemma partialWaveAmplitude_optical_theorem (δ : ℝ) :
    (partialWaveAmplitude δ).im = ‖partialWaveAmplitude δ‖ ^ 2 := by
  rw [partialWaveAmplitude_decomp]
  have hIm :
      (((Real.sin (2 * δ) / 2 : ℝ) : ℂ) +
        (((1 - Real.cos (2 * δ)) / 2 : ℝ) : ℂ) * Complex.I).im =
        (1 - Real.cos (2 * δ)) / 2 := by
    simp only [Complex.add_im, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im,
      Complex.I_re, Complex.I_im]
    ring
  have hRe :
      (((Real.sin (2 * δ) / 2 : ℝ) : ℂ) +
        (((1 - Real.cos (2 * δ)) / 2 : ℝ) : ℂ) * Complex.I).re =
        Real.sin (2 * δ) / 2 := by
    simp only [Complex.add_re, Complex.mul_re, Complex.ofReal_re, Complex.ofReal_im,
      Complex.I_re, Complex.I_im]
    ring
  have hNormSq :
      ‖((Real.sin (2 * δ) / 2 : ℝ) : ℂ) +
        (((1 - Real.cos (2 * δ)) / 2 : ℝ) : ℂ) * Complex.I‖ ^ 2 =
        (Real.sin (2 * δ) / 2) ^ 2 + ((1 - Real.cos (2 * δ)) / 2) ^ 2 := by
    rw [Complex.sq_norm, Complex.normSq_apply, hRe, hIm]
    ring
  rw [hIm, hNormSq]
  nlinarith [Real.sin_sq_add_cos_sq (2 * δ)]

private lemma scaled_t_matrix_optical_theorem (δ ρ : ℝ) (hρ : 0 < ρ) :
    (-(partialWaveAmplitude δ) / (ρ : ℂ)).im =
      -ρ * ‖-(partialWaveAmplitude δ) / (ρ : ℂ)‖ ^ 2 := by
  have hIm : (-(partialWaveAmplitude δ) / (ρ : ℂ)).im = -(partialWaveAmplitude δ).im / ρ := by
    rw [div_eq_mul_inv, ← Complex.ofReal_inv, Complex.mul_im, Complex.ofReal_re,
      Complex.ofReal_im, Complex.neg_im]
    ring
  have hNorm : ‖-(partialWaveAmplitude δ) / (ρ : ℂ)‖ = ‖partialWaveAmplitude δ‖ / ρ := by
    rw [norm_div, norm_neg, Complex.norm_real, Real.norm_of_nonneg hρ.le]
  rw [hIm, hNorm, partialWaveAmplitude_optical_theorem]
  have hρne : ρ ≠ 0 := hρ.ne'
  field_simp [hρne]

private lemma scatteringPhaseS_nontriviality :
    scatteringPhaseS 0 = 1 ∧
    scatteringPhaseS (Real.pi / 2) = -1 ∧
    scatteringPhaseS (Real.pi / 2) ≠ 1 ∧
    ‖scatteringPhaseS (Real.pi / 2) - 1‖ = 2 := by
  have hZero : scatteringPhaseS 0 = 1 := by
    simp [scatteringPhaseS]
  have hPi : scatteringPhaseS (Real.pi / 2) = -1 := by
    unfold scatteringPhaseS
    have hArg : (2 : ℂ) * Complex.I * ((Real.pi / 2 : ℝ) : ℂ) = (Real.pi : ℂ) * Complex.I := by
      push_cast
      ring
    rw [hArg, Complex.exp_pi_mul_I]
  refine ⟨hZero, hPi, ?_, ?_⟩
  · rw [hPi]
    norm_num
  · rw [hPi]
    have hSub : (-1 : ℂ) - 1 = (-2 : ℂ) := by ring
    rw [hSub, norm_neg]
    norm_num

private lemma relativistic_binding_inertia_and_contraction :
    (∀ m E_b P : ℝ, 0 < m → 0 < E_b → E_b < 2 * m →
      Real.sqrt ((2 * m - E_b) ^ 2 + P ^ 2) < Real.sqrt ((2 * m) ^ 2 + P ^ 2)) ∧
    (∀ v : ℝ, 0 < |v| → |v| < 1 →
      0 < Real.sqrt (1 - v ^ 2) ∧ Real.sqrt (1 - v ^ 2) < 1) := by
  constructor
  · intro m E_b P hm hEb hLt
    have hSq : (2 * m - E_b) ^ 2 + P ^ 2 < (2 * m) ^ 2 + P ^ 2 := by nlinarith
    exact Real.sqrt_lt_sqrt (by positivity) hSq
  · intro v hPos hLt
    have hSqPos : 0 < v ^ 2 := by
      have hAbs : |v| ^ 2 = v ^ 2 := sq_abs v
      nlinarith
    have hSqLt : v ^ 2 < 1 := by
      have hAbs : |v| ^ 2 = v ^ 2 := sq_abs v
      nlinarith
    constructor
    · exact Real.sqrt_pos.mpr (by linarith)
    · calc
        Real.sqrt (1 - v ^ 2) < Real.sqrt 1 := Real.sqrt_lt_sqrt (by linarith) (by linarith)
        _ = 1 := Real.sqrt_one

/-- **Headline Theorem 2 (Discrete Strict-Lightcone Microcausality, Partial-Wave Unitarity, Optical
    Theorem, and Algebraic Relativistic Kinematics):**
    On any discrete metric space `(V, dist)` with symmetric triangle-inequality distance and any
    local operator algebra with 1-step propagation radius `v`, `t`-step evolution maintains exact
    support disjointness and exact zero commutator `[step^[t] A, B] = 0` for all spacelike pairs
    `dist x y > r_A + r_B + v * t` (zero tail outside the lightcone). The closed-form partial-wave
    parameterization `S(delta) = exp(2 i delta)` is exactly unitary (`||S(delta)|| = 1`), satisfies
    the exact partial-wave optical theorem `Im f(delta) = ||f(delta)||^2` (and
    `Im T = -rho ||T||^2` for any density `rho > 0`), reduces to `1` at `delta = 0`, and achieves
    `S(pi / 2) = -1 != 1` with `||S(pi / 2) - 1|| = 2`. Algebraically, for positive binding energy
    `0 < E_b < 2 m`, the relativistic dispersion inequality
    `sqrt((2 m - E_b)^2 + P^2) < sqrt((2 m)^2 + P^2)` holds at every momentum `P`, and the
    Lorentz-contraction inequality `0 < sqrt(1 - v^2) < 1` holds for every subluminal speed
    `0 < |v| < 1`. -/
theorem thm_discrete_strict_lightcone_partial_wave_unitarity_and_optical_theorem :
    (∀ {V R : Type*} [Ring R] (dist : V → V → ℕ),
      (∀ a b : V, dist a b = dist b a) →
      (∀ a b c : V, dist a c ≤ dist a b + dist b c) →
      ∀ (supp : R → Set V),
      (∀ A B : R, Disjoint (supp A) (supp B) → A * B - B * A = 0) →
      ∀ (step : R → R) (v : ℕ),
      (∀ (A : R) (x : V) (r : ℕ),
        supp A ⊆ discreteBall dist x r → supp (step A) ⊆ discreteBall dist x (r + v)) →
      ∀ (t : ℕ) (x y : V) (rA rB : ℕ) (A B : R),
      supp A ⊆ discreteBall dist x rA →
      supp B ⊆ discreteBall dist y rB →
      rA + rB + v * t < dist x y →
      Disjoint (supp (step^[t] A)) (supp B) ∧ step^[t] A * B - B * step^[t] A = 0) ∧
    (∀ δ : ℝ, ‖scatteringPhaseS δ‖ = 1) ∧
    (∀ δ : ℝ, (partialWaveAmplitude δ).im = ‖partialWaveAmplitude δ‖ ^ 2) ∧
    (∀ δ ρ : ℝ, 0 < ρ →
      (-(partialWaveAmplitude δ) / (ρ : ℂ)).im =
        -ρ * ‖-(partialWaveAmplitude δ) / (ρ : ℂ)‖ ^ 2) ∧
    (scatteringPhaseS 0 = 1 ∧
      scatteringPhaseS (Real.pi / 2) = -1 ∧
      scatteringPhaseS (Real.pi / 2) ≠ 1 ∧
      ‖scatteringPhaseS (Real.pi / 2) - 1‖ = 2) ∧
    (∀ m E_b P : ℝ, 0 < m → 0 < E_b → E_b < 2 * m →
      Real.sqrt ((2 * m - E_b) ^ 2 + P ^ 2) < Real.sqrt ((2 * m) ^ 2 + P ^ 2)) ∧
    (∀ v : ℝ, 0 < |v| → |v| < 1 →
      0 < Real.sqrt (1 - v ^ 2) ∧ Real.sqrt (1 - v ^ 2) < 1) := by
  refine ⟨?_, scatteringPhaseS_unitary, partialWaveAmplitude_optical_theorem,
    scaled_t_matrix_optical_theorem, scatteringPhaseS_nontriviality,
    relativistic_binding_inertia_and_contraction.1,
    relativistic_binding_inertia_and_contraction.2⟩
  intro V R _ dist hSymm hTri supp hLocal step v hStep t x y rA rB A B hA hB hSep
  exact strict_lightcone_commutator_vanishes dist hSymm hTri supp hLocal step v hStep
    t x y rA rB A B hA hB hSep

/-! ## Section 3: Rieffel-Warped BLS Wedge Scattering and Type I / Type `III_λ` / Type `III_1` Dichotomy -/

/-- Lowered `4 x 4` antisymmetric Buchholz-Lechner-Summers wedge-warping matrix
    `Q_{mu nu} = (eta4R * Q)_{mu nu}` in the mostly-plus metric `eta4R = diag(-1, 1, 1, 1)`. -/
def blsWarpMatrix (κ : ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  !![0, -κ, 0, 0;
     κ,  0, 0, 0;
     0,  0, 0, 0;
     0,  0, 0, 0]

/-- Raised `4 x 4` Buchholz-Lechner-Summers wedge-admissible operator `eta4R * blsWarpMatrix kappa`
    mapping the closed forward lightcone into the closed right Rindler wedge `x_1 >= |x_0|`. -/
def blsWarpOperator (κ : ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  eta4R * blsWarpMatrix κ

/-- Continuous `SO⁺(1, 1)` Lorentz boost along the `(x_0, x_1)` wedge plane with rapidity `chi`. -/
def wedgeBoost01 (χ : ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  !![Real.cosh χ, Real.sinh χ, 0, 0;
     Real.sinh χ, Real.cosh χ, 0, 0;
     0,           0,           1, 0;
     0,           0,           0, 1]

/-- Rieffel-warped two-body scattering phase
    `S_bls(kappa; p_1, p_2) = exp(i * (p_1 . (blsWarpOperator kappa *ᵥ p_2)))`,
    where `p_1 . (Q p_2) = p_1^T (eta4R * Q) p_2 = dotProduct p1 (blsWarpMatrix kappa *ᵥ p2)`
    in the mostly-plus metric `eta4R = diag(-1, 1, 1, 1)`. -/
def blsScatteringPhase (κ : ℝ) (p1 p2 : Fin 4 → ℝ) : ℂ :=
  Complex.exp (Complex.I * ((dotProduct p1 (blsWarpMatrix κ *ᵥ p2) : ℝ) : ℂ))

/-- Finite-dimensional Shannon / von Neumann entropy `-sum_i p_i log p_i` (with `0 log 0 = 0`). -/
def shannonEntropy {d : ℕ} (p : Fin d → ℝ) : ℝ :=
  -(∑ i : Fin d, if p i = 0 then 0 else p i * Real.log (p i))

private lemma blsWarpMatrix_skew (κ : ℝ) :
    (blsWarpMatrix κ)ᵀ = -blsWarpMatrix κ := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [blsWarpMatrix]

private lemma wedgeBoost01_preserves_eta4R (χ : ℝ) :
    (wedgeBoost01 χ)ᵀ * eta4R * wedgeBoost01 χ = eta4R := by
  have hHyp : Real.cosh χ ^ 2 - Real.sinh χ ^ 2 = 1 := Real.cosh_sq_sub_sinh_sq χ
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [Matrix.mul_apply, Fin.sum_univ_four, wedgeBoost01, eta4R] <;>
    nlinarith

private lemma blsWarpOperator_eq (κ : ℝ) :
    blsWarpOperator κ =
      !![0, κ, 0, 0;
         κ, 0, 0, 0;
         0, 0, 0, 0;
         0, 0, 0, 0] := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [blsWarpOperator, blsWarpMatrix, eta4R, Matrix.mul_apply, Fin.sum_univ_four]

private lemma wedgeBoost01_preserves_blsWarpMatrix (χ κ : ℝ) :
    (wedgeBoost01 χ)ᵀ * blsWarpMatrix κ * wedgeBoost01 χ = blsWarpMatrix κ := by
  have hHyp : Real.cosh χ ^ 2 - Real.sinh χ ^ 2 = 1 := Real.cosh_sq_sub_sinh_sq χ
  have hScaled : κ * (Real.cosh χ ^ 2 - Real.sinh χ ^ 2) = κ := by rw [hHyp, mul_one]
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [Matrix.mul_apply, Fin.sum_univ_four, wedgeBoost01, blsWarpMatrix]
  · ring
  · linarith [show -(Real.cosh χ * κ * Real.cosh χ) + Real.sinh χ * κ * Real.sinh χ =
      -(κ * (Real.cosh χ ^ 2 - Real.sinh χ ^ 2)) by ring]
  · linarith [show -(Real.sinh χ * κ * Real.sinh χ) + Real.cosh χ * κ * Real.cosh χ =
      κ * (Real.cosh χ ^ 2 - Real.sinh χ ^ 2) by ring]
  · ring

private lemma wedgeBoost01_operator_covariance_and_admissibility :
    (∀ χ κ : ℝ, wedgeBoost01 χ * blsWarpOperator κ * wedgeBoost01 (-χ) = blsWarpOperator κ) ∧
    (∀ κ : ℝ, 0 ≤ κ → ∀ p : Fin 4 → ℝ, |p 1| ≤ p 0 →
      |(blsWarpOperator κ *ᵥ p) 0| ≤ (blsWarpOperator κ *ᵥ p) 1) := by
  constructor
  · intro χ κ
    have hHyp : Real.cosh χ ^ 2 - Real.sinh χ ^ 2 = 1 := Real.cosh_sq_sub_sinh_sq χ
    have hScaled : κ * (Real.cosh χ ^ 2 - Real.sinh χ ^ 2) = κ := by rw [hHyp, mul_one]
    rw [blsWarpOperator_eq]
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, Fin.sum_univ_four, wedgeBoost01, Real.cosh_neg, Real.sinh_neg]
    · ring
    · linarith [show -(Real.sinh χ * κ * Real.sinh χ) + Real.cosh χ * κ * Real.cosh χ =
        κ * (Real.cosh χ ^ 2 - Real.sinh χ ^ 2) by ring]
    · linarith [show Real.cosh χ * κ * Real.cosh χ - Real.sinh χ * κ * Real.sinh χ =
        κ * (Real.cosh χ ^ 2 - Real.sinh χ ^ 2) by ring]
    · ring
  · intro κ hκ p hp
    rw [blsWarpOperator_eq]
    have h0 :
        (!![0, κ, 0, 0; κ, 0, 0, 0; 0, 0, 0, 0; 0, 0, 0, 0] *ᵥ p) 0 = κ * p 1 := by
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_four]
    have h1 :
        (!![0, κ, 0, 0; κ, 0, 0, 0; 0, 0, 0, 0; 0, 0, 0, 0] *ᵥ p) 1 = κ * p 0 := by
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_four]
    rw [h0, h1, abs_mul, abs_of_nonneg hκ]
    exact mul_le_mul_of_nonneg_left hp hκ

private lemma blsScatteringPhase_unitary (κ : ℝ) (p1 p2 : Fin 4 → ℝ) :
    ‖blsScatteringPhase κ p1 p2‖ = 1 := by
  unfold blsScatteringPhase
  rw [mul_comm Complex.I]
  exact Complex.norm_exp_ofReal_mul_I _

private lemma blsScatteringPhase_reciprocity (κ : ℝ) (p1 p2 : Fin 4 → ℝ) :
    blsScatteringPhase κ p2 p1 = star (blsScatteringPhase κ p1 p2) := by
  have hAnti :
      dotProduct p2 (blsWarpMatrix κ *ᵥ p1) = -dotProduct p1 (blsWarpMatrix κ *ᵥ p2) := by
    simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_four, blsWarpMatrix, Matrix.of_apply,
      Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
      Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons]
    ring
  unfold blsScatteringPhase
  rw [hAnti, Complex.star_def, ← Complex.exp_conj]
  congr 1
  simp [Complex.conj_I, Complex.conj_ofReal]

private lemma blsScatteringPhase_boost_invariant (χ κ : ℝ) (p1 p2 : Fin 4 → ℝ) :
    blsScatteringPhase κ (wedgeBoost01 χ *ᵥ p1) (wedgeBoost01 χ *ᵥ p2) =
      blsScatteringPhase κ p1 p2 := by
  unfold blsScatteringPhase
  congr 2
  have hDot :
      dotProduct (wedgeBoost01 χ *ᵥ p1) (blsWarpMatrix κ *ᵥ (wedgeBoost01 χ *ᵥ p2)) =
        dotProduct p1 (((wedgeBoost01 χ)ᵀ * blsWarpMatrix κ * wedgeBoost01 χ) *ᵥ p2) := by
    calc
      dotProduct (wedgeBoost01 χ *ᵥ p1) (blsWarpMatrix κ *ᵥ (wedgeBoost01 χ *ᵥ p2))
          = dotProduct (p1 ᵥ* (wedgeBoost01 χ)ᵀ) (blsWarpMatrix κ *ᵥ (wedgeBoost01 χ *ᵥ p2)) := by
            rw [Matrix.vecMul_transpose]
      _ = dotProduct p1 ((wedgeBoost01 χ)ᵀ *ᵥ (blsWarpMatrix κ *ᵥ (wedgeBoost01 χ *ᵥ p2))) := by
            rw [← Matrix.dotProduct_mulVec]
      _ = dotProduct p1 (((wedgeBoost01 χ)ᵀ * blsWarpMatrix κ * wedgeBoost01 χ) *ᵥ p2) := by
            rw [Matrix.mulVec_mulVec, Matrix.mulVec_mulVec, Matrix.mul_assoc]
  rw [hDot, wedgeBoost01_preserves_blsWarpMatrix]

private lemma blsScatteringPhase_mass_shell_nontriviality (κ : ℝ) (hκ : κ ≠ 0) :
    ∃ p1 p2 : Fin 4 → ℝ,
      0 < p1 0 ∧ 0 < p2 0 ∧
      -(p1 0) ^ 2 + (p1 1) ^ 2 + (p1 2) ^ 2 + (p1 3) ^ 2 = -1 ∧
      -(p2 0) ^ 2 + (p2 1) ^ 2 + (p2 2) ^ 2 + (p2 3) ^ 2 = -1 ∧
      blsScatteringPhase κ p1 p2 = -1 ∧
      blsScatteringPhase κ p1 p2 ≠ 1 := by
  let p1 : Fin 4 → ℝ := ![1, 0, 0, 0]
  let p2 : Fin 4 → ℝ := ![Real.sqrt (1 + (Real.pi / κ) ^ 2), -Real.pi / κ, 0, 0]
  have hDot : dotProduct p1 (blsWarpMatrix κ *ᵥ p2) = Real.pi := by
    simp only [p1, p2, Matrix.mulVec, dotProduct, Fin.sum_univ_four, blsWarpMatrix,
      Matrix.of_apply, Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one,
      Matrix.cons_val_two, Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons]
    field_simp [hκ]
    ring
  refine ⟨p1, p2, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · simp [p1]
  · simp only [p2, Matrix.cons_val_zero]
    positivity
  · simp [p1]
  · simp only [p2, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
      Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons]
    have hSq : Real.sqrt (1 + (Real.pi / κ) ^ 2) ^ 2 = 1 + (Real.pi / κ) ^ 2 :=
      Real.sq_sqrt (by positivity)
    have hNegSq : (-Real.pi / κ) ^ 2 = (Real.pi / κ) ^ 2 := by ring
    linarith
  · unfold blsScatteringPhase
    rw [hDot, mul_comm Complex.I, Complex.exp_pi_mul_I]
  · unfold blsScatteringPhase
    rw [hDot, mul_comm Complex.I, Complex.exp_pi_mul_I]
    norm_num

private lemma shannonEntropy_typeI_bounds
    (d : ℕ) (hd : 1 ≤ d) (p : Fin d → ℝ)
    (hp : ∀ i : Fin d, 0 ≤ p i)
    (hSum : ∑ i : Fin d, p i = 1) :
    0 ≤ shannonEntropy p ∧ shannonEntropy p ≤ Real.log (d : ℝ) := by
  have hdPos : (0 : ℝ) < (d : ℝ) := by exact_mod_cast (Nat.lt_of_lt_of_le Nat.zero_lt_one hd)
  constructor
  · unfold shannonEntropy
    have hTerms : ∀ i : Fin d, (if p i = 0 then 0 else p i * Real.log (p i)) ≤ 0 := by
      intro i
      by_cases h0 : p i = 0
      · simp [h0]
      · simp only [h0, ite_false]
        have hPiPos : 0 < p i := lt_of_le_of_ne (hp i) (Ne.symm h0)
        have hPiLeOne : p i ≤ 1 := by
          have hSingle : p i ≤ ∑ j : Fin d, p j :=
            Finset.single_le_sum (fun j _ => hp j) (Finset.mem_univ i)
          linarith
        have hLogNonpos : Real.log (p i) ≤ 0 := Real.log_nonpos hPiPos.le hPiLeOne
        exact mul_nonpos_of_nonneg_of_nonpos hPiPos.le hLogNonpos
    have hSumNonpos : (∑ i : Fin d, if p i = 0 then 0 else p i * Real.log (p i)) ≤ 0 :=
      Finset.sum_nonpos (fun i _ => hTerms i)
    linarith
  · unfold shannonEntropy
    have hPoint : ∀ i : Fin d,
        -(if p i = 0 then 0 else p i * Real.log (p i)) ≤
          p i * Real.log (d : ℝ) + (1 / (d : ℝ) - p i) := by
      intro i
      by_cases h0 : p i = 0
      · simp only [h0, ite_true, neg_zero, zero_mul, sub_zero, zero_add]
        positivity
      · simp only [h0, ite_false]
        have hPiPos : 0 < p i := lt_of_le_of_ne (hp i) (Ne.symm h0)
        have hDenPos : 0 < (d : ℝ) * p i := mul_pos hdPos hPiPos
        have hLogIneq : Real.log (1 / ((d : ℝ) * p i)) ≤ 1 / ((d : ℝ) * p i) - 1 :=
          Real.log_le_sub_one_of_pos (one_div_pos.mpr hDenPos)
        have hLogExpand :
            Real.log (1 / ((d : ℝ) * p i)) = -Real.log (d : ℝ) - Real.log (p i) := by
          rw [one_div, Real.log_inv, Real.log_mul hdPos.ne' hPiPos.ne']
          ring
        rw [hLogExpand] at hLogIneq
        have hMul := mul_le_mul_of_nonneg_left hLogIneq hPiPos.le
        have hSimplify : p i * (1 / ((d : ℝ) * p i) - 1) = 1 / (d : ℝ) - p i := by
          field_simp [hdPos.ne', hPiPos.ne']
        rw [hSimplify] at hMul
        linarith
    have hSumLe :
        ∑ i : Fin d, -(if p i = 0 then 0 else p i * Real.log (p i)) ≤
          ∑ i : Fin d, (p i * Real.log (d : ℝ) + (1 / (d : ℝ) - p i)) :=
      Finset.sum_le_sum (fun i _ => hPoint i)
    have hLhs :
        (∑ i : Fin d, -(if p i = 0 then 0 else p i * Real.log (p i))) =
          -(∑ i : Fin d, if p i = 0 then 0 else p i * Real.log (p i)) := by
      rw [Finset.sum_neg_distrib]
    have hRhs :
        (∑ i : Fin d, (p i * Real.log (d : ℝ) + (1 / (d : ℝ) - p i))) = Real.log (d : ℝ) := by
      rw [Finset.sum_add_distrib, Finset.sum_sub_distrib, ← Finset.sum_mul, hSum, one_mul,
        Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
      field_simp [hdPos.ne']
      ring
    linarith

private lemma shannonEntropy_uniform_saturation (d : ℕ) (hd : 1 ≤ d) :
    shannonEntropy (fun _ : Fin d => (1 : ℝ) / (d : ℝ)) = Real.log (d : ℝ) := by
  have hdPos : (0 : ℝ) < (d : ℝ) := by exact_mod_cast (Nat.lt_of_lt_of_le Nat.zero_lt_one hd)
  have hInv : (d : ℝ)⁻¹ ≠ 0 := inv_ne_zero hdPos.ne'
  unfold shannonEntropy
  simp only [one_div]
  simp only [hInv, ite_false, Real.log_inv, Finset.sum_const, Finset.card_univ,
    Fintype.card_fin, nsmul_eq_mul]
  field_simp [hdPos.ne']

private lemma typeIII_lambda_gap_and_typeIII1_density :
    (∀ lam : ℝ, 0 < lam → lam < 1 →
      0 < -Real.log lam ∧
        ∀ k : ℤ, (-Real.log lam) / 2 ≤ |(k : ℝ) * (-Real.log lam) - (-Real.log lam) / 2|) ∧
    (∀ Δ : ℕ → ℝ, (∀ ε : ℝ, 0 < ε → ∃ n : ℕ, 0 < Δ n ∧ Δ n ≤ 2 * ε) →
      ∀ x ε : ℝ, 0 < ε → ∃ n : ℕ, ∃ k : ℤ, |(k : ℝ) * Δ n - x| ≤ ε) := by
  constructor
  · intro lam hPos hLt
    have hDeltaPos : 0 < -Real.log lam := by
      have hLogNeg : Real.log lam < 0 := Real.log_neg hPos hLt
      linarith
    refine ⟨hDeltaPos, ?_⟩
    intro k
    have hFactor :
        (k : ℝ) * (-Real.log lam) - (-Real.log lam) / 2 =
          ((k : ℝ) - 1 / 2) * (-Real.log lam) := by ring
    rw [hFactor, abs_mul, abs_of_pos hDeltaPos]
    have hHalf : (1 : ℝ) / 2 ≤ |(k : ℝ) - 1 / 2| := by
      by_cases hk : k ≤ 0
      · have hkR : (k : ℝ) ≤ 0 := by exact_mod_cast hk
        rw [abs_of_nonpos (by linarith)]
        linarith
      · have hk1 : 1 ≤ k := by omega
        have hkR : (1 : ℝ) ≤ (k : ℝ) := by exact_mod_cast hk1
        rw [abs_of_nonneg (by linarith)]
        linarith
    nlinarith
  · intro Δ hVanish x ε hε
    rcases hVanish ε hε with ⟨n, hΔPos, hΔLe⟩
    let k : ℤ := Int.floor (x / Δ n + 1 / 2)
    refine ⟨n, k, ?_⟩
    have hLo : (k : ℝ) ≤ x / Δ n + 1 / 2 := Int.floor_le (x / Δ n + 1 / 2)
    have hHi : x / Δ n + 1 / 2 < (k : ℝ) + 1 := Int.lt_floor_add_one (x / Δ n + 1 / 2)
    have hDiff : |(k : ℝ) - x / Δ n| ≤ 1 / 2 := by
      rw [abs_le]
      constructor <;> linarith
    have hScaled : |(k : ℝ) * Δ n - x| = |(k : ℝ) - x / Δ n| * Δ n := by
      have hEq : (k : ℝ) * Δ n - x = ((k : ℝ) - x / Δ n) * Δ n := by
        field_simp [hΔPos.ne']
      rw [hEq, abs_mul, abs_of_pos hΔPos]
    rw [hScaled]
    nlinarith

/-- **Headline Theorem 3 (Rieffel-Warped 4D BLS Wedge Scattering and Finite-Diamond Type I vs
    Type `III_lambda` / Type `III_1` Ratio-Set Dichotomy):**
    The lowered 4D Buchholz-Lechner-Summers warping matrix `blsWarpMatrix kappa` is skew-symmetric
    and strictly preserved by every continuous `SO⁺(1, 1)` wedge boost `wedgeBoost01 chi`, while
    the raised operator `blsWarpOperator kappa = eta4R * blsWarpMatrix kappa` is wedge-boost
    covariant and maps the forward lightcone into the right Rindler wedge for `kappa >= 0`. The
    resulting Rieffel-warped scattering phase `S_bls` is
    unitary, reciprocal (`S(p_2, p_1) = star S(p_1, p_2)`), continuously boost-invariant, and
    nontrivial (`S_bls = -1 != 1` on physical mass-shell future momenta) for all `kappa != 0`.
    In contrast to finite-dimensional Type I diamonds where Shannon entropy is bounded above by
    `log d` (and saturated by the uniform distribution), a discrete single-scale Type `III_lambda`
    log-ratio lattice (`lambda in (0, 1)`) stays bounded away from its half-step by
    `(-log lambda) / 2 > 0` and is never dense in `ℝ`, whereas a collapsing modular-gap family
    (`Delta_n -> 0^+`) approximates every real log-ratio to arbitrary precision `epsilon > 0`. -/
theorem thm_rieffel_warped_bls_wedge_scattering_and_araki_woods_type_dichotomy :
    (∀ κ : ℝ, (blsWarpMatrix κ)ᵀ = -blsWarpMatrix κ) ∧
    (∀ χ : ℝ, (wedgeBoost01 χ)ᵀ * eta4R * wedgeBoost01 χ = eta4R) ∧
    (∀ χ κ : ℝ, (wedgeBoost01 χ)ᵀ * blsWarpMatrix κ * wedgeBoost01 χ = blsWarpMatrix κ) ∧
    (∀ χ κ : ℝ, wedgeBoost01 χ * blsWarpOperator κ * wedgeBoost01 (-χ) = blsWarpOperator κ) ∧
    (∀ κ : ℝ, 0 ≤ κ → ∀ p : Fin 4 → ℝ, |p 1| ≤ p 0 →
      |(blsWarpOperator κ *ᵥ p) 0| ≤ (blsWarpOperator κ *ᵥ p) 1) ∧
    (∀ κ : ℝ, ∀ p1 p2 : Fin 4 → ℝ, ‖blsScatteringPhase κ p1 p2‖ = 1) ∧
    (∀ κ : ℝ, ∀ p1 p2 : Fin 4 → ℝ,
      blsScatteringPhase κ p2 p1 = star (blsScatteringPhase κ p1 p2)) ∧
    (∀ χ κ : ℝ, ∀ p1 p2 : Fin 4 → ℝ,
      blsScatteringPhase κ (wedgeBoost01 χ *ᵥ p1) (wedgeBoost01 χ *ᵥ p2) =
        blsScatteringPhase κ p1 p2) ∧
    (∀ κ : ℝ, κ ≠ 0 →
      ∃ p1 p2 : Fin 4 → ℝ,
        0 < p1 0 ∧ 0 < p2 0 ∧
        -(p1 0) ^ 2 + (p1 1) ^ 2 + (p1 2) ^ 2 + (p1 3) ^ 2 = -1 ∧
        -(p2 0) ^ 2 + (p2 1) ^ 2 + (p2 2) ^ 2 + (p2 3) ^ 2 = -1 ∧
        blsScatteringPhase κ p1 p2 = -1 ∧
        blsScatteringPhase κ p1 p2 ≠ 1) ∧
    ((∀ (d : ℕ), 1 ≤ d → ∀ (p : Fin d → ℝ),
        (∀ i : Fin d, 0 ≤ p i) → (∑ i : Fin d, p i = 1) →
        0 ≤ shannonEntropy p ∧ shannonEntropy p ≤ Real.log (d : ℝ)) ∧
      (∀ (d : ℕ), 1 ≤ d →
        shannonEntropy (fun _ : Fin d => (1 : ℝ) / (d : ℝ)) = Real.log (d : ℝ))) ∧
    ((∀ lam : ℝ, 0 < lam → lam < 1 →
        0 < -Real.log lam ∧
          ∀ k : ℤ, (-Real.log lam) / 2 ≤ |(k : ℝ) * (-Real.log lam) - (-Real.log lam) / 2|) ∧
      (∀ Δ : ℕ → ℝ, (∀ ε : ℝ, 0 < ε → ∃ n : ℕ, 0 < Δ n ∧ Δ n ≤ 2 * ε) →
        ∀ x ε : ℝ, 0 < ε → ∃ n : ℕ, ∃ k : ℤ, |(k : ℝ) * Δ n - x| ≤ ε)) :=
  ⟨blsWarpMatrix_skew,
    wedgeBoost01_preserves_eta4R,
    wedgeBoost01_preserves_blsWarpMatrix,
    wedgeBoost01_operator_covariance_and_admissibility.1,
    wedgeBoost01_operator_covariance_and_admissibility.2,
    blsScatteringPhase_unitary,
    blsScatteringPhase_reciprocity,
    blsScatteringPhase_boost_invariant,
    blsScatteringPhase_mass_shell_nontriviality,
    ⟨shannonEntropy_typeI_bounds, shannonEntropy_uniform_saturation⟩,
    typeIII_lambda_gap_and_typeIII1_density⟩

end IntegerBoostRigidityAndInteracting4DCausalNet
end Vibe

end
