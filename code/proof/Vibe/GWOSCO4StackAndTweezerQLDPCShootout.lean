module

public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Fintype.Sum
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.ZMod.Basic

import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# GWOSC O1-O4 Coherent Stack and Optical-Tweezer qLDPC Shootout Bounds

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) General bivariate-bicycle CSS orthogonality `H_X H_Z^T = A B + B A = 0` over `ZMod 2` for ALL
    `m : Nat` and ALL commuting `m x m` binary matrices `A, B` (with exact iff characterization
    `H_X H_Z^T = 0 <-> A B = B A`, symmetric `H_Z H_X^T = 0`, stabilizer-in-kernel closure, CSS
    dimension/rate bookkeeping specializing to IBM's `[[144, 12, 12]]` gross code `2*72-(66+66)=12`,
    and a concrete `2 x 2` non-commuting binary counterexample violating CSS orthogonality),
(2) Purely algebraic optical-tweezer shuttle-error optimization for the smooth large-`phi`
    array-averaged minimum-jerk envelope `shuttleError C_h T_2 T_s = C_h / T_s^6 + T_s / T_2` via
    septic polynomial positivity `(u - 1)^2 (u^5 + 2 u^4 + 3 u^3 + 4 u^2 + 5 u + 6) = u^7 - 7 u + 6 >= 0`
    (exact global minimum `T_star^7 = 6 C_h T_2`, exact `6 : 1` idle-to-heating partition, exact
    rushed-shuttle `T_s = (2/5) T_star` heating spike `(15625/64) > 244x` and total-error jump
    `(78893/2240) > 35x`, and the active logical-clock vs passive idle-memory `R`-cancellation
    dichotomy under fixed-distance linear-in-`R` cycle error `p_cycle = R * p_round`),
(3) Equal-sensitivity `N`-event GWOSC coherent echo-stacking monotonicity `A_1 / sqrt N` (including
    `N = 26` vs `N = 4` vs `N = 1`), exact Cauchy-Schwarz optimality for weighted Stouffer pooling,
    fail-closed Phipson-Smyth empirical `p`-value bounds `1 / (1 + M) <= (1 + k) / (1 + M) <= 1`,
    and quartic `O((E / E_QG)^4)` vs linear `O(E / E_QG)` dispersion suppression with concrete
    sub-Planckian scale separation witnesses (`26 / 10^18 < 1` and `E_QG,4 / M_Pl < 10^{-35}`).

Does not prove: Astrophysical detection of horizon echoes in LIGO/Virgo O1-O4 strain, Bayesian
merger-ringdown parameter estimation on post-ISCO IMBH events, direct LIGO sensitivity to `O(1)`
Planck-scale quartic dispersion, physical superiority of 4D single-shot ternary qLDPC over IBM
`[[144, 12, 12]]` in passive idle memory below 1,000 atoms, `Matrix.rank` verification of
`rank(H_X) = rank(H_Z) = 66` for the specific IBM gross-code polynomials (verified computationally
in TypeScript via exact `GF(2)` Gaussian elimination), constant mid-circuit readout floors or
finite-inhomogeneity magic-time troughs omitted from the smooth `C_h / T_s^6 + T_s / T_2` envelope,
non-linear-in-`R` passive memory scaling beyond fixed-distance `p_cycle = R * p_round`, or full 3D
anharmonic tweezer heating and BP-OSD decoding beyond the algebraic models formalized here.

Headline theorems:
1. `Vibe.GWOSCO4StackAndTweezerQLDPCShootout.thm_bivariate_bicycle_css_orthogonality_and_rate_bound`
2. `Vibe.GWOSCO4StackAndTweezerQLDPCShootout.thm_tweezer_minimum_jerk_heating_optimum_and_wallclock_crossover`
3. `Vibe.GWOSCO4StackAndTweezerQLDPCShootout.thm_gwosc_coherent_stack_variance_reduction_and_quartic_suppression`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

namespace Vibe
namespace GWOSCO4StackAndTweezerQLDPCShootout

open scoped BigOperators Matrix

/-! ## Section 1: General Bivariate-Bicycle CSS Orthogonality and Rate Bookkeeping -/

/-- Bivariate-bicycle X-type parity-check block matrix `H_X = [A | B]` over `ZMod 2`. -/
def bbHX {m : ℕ} (A B : Matrix (Fin m) (Fin m) (ZMod 2)) :
    Matrix (Fin m) (Fin m ⊕ Fin m) (ZMod 2) :=
  Matrix.of fun i j =>
    match j with
    | Sum.inl k => A i k
    | Sum.inr k => B i k

/-- Bivariate-bicycle Z-type parity-check block matrix `H_Z = [Bᵀ | Aᵀ]` over `ZMod 2`. -/
def bbHZ {m : ℕ} (A B : Matrix (Fin m) (Fin m) (ZMod 2)) :
    Matrix (Fin m) (Fin m ⊕ Fin m) (ZMod 2) :=
  Matrix.of fun i j =>
    match j with
    | Sum.inl k => Bᵀ i k
    | Sum.inr k => Aᵀ i k

/-- Exact CSS logical qubit dimension `k = n - (rX + rZ)` for an `n`-qubit CSS code with
    X-check rank `rX` and Z-check rank `rZ`. -/
def cssLogicalDim (n rX rZ : ℕ) : ℕ :=
  n - (rX + rZ)

/-- Physical-to-logical encoding rate `k / n = (n - (rX + rZ)) / n` of a CSS code. -/
noncomputable def cssEncodingRate (n rX rZ : ℕ) : ℝ :=
  (cssLogicalDim n rX rZ : ℝ) / (n : ℝ)

/-- Concrete `2 × 2` upper-triangular shear matrix over `ZMod 2` for the non-commuting CSS
    negative control. -/
def nonCommutingWitnessA : Matrix (Fin 2) (Fin 2) (ZMod 2) :=
  Matrix.of fun i j => if i = 1 ∧ j = 0 then 0 else 1

/-- Concrete `2 × 2` lower-triangular shear matrix over `ZMod 2` for the non-commuting CSS
    negative control. -/
def nonCommutingWitnessB : Matrix (Fin 2) (Fin 2) (ZMod 2) :=
  Matrix.of fun i j => if i = 0 ∧ j = 1 then 0 else 1

private lemma zmod2_add_self (x : ZMod 2) : x + x = 0 := by
  fin_cases x <;> decide

private lemma zmod2_add_eq_zero_iff (x y : ZMod 2) : x + y = 0 ↔ x = y := by
  constructor
  · intro h
    have hSum : x + (y + y) = 0 + y := by
      rw [← add_assoc, h]
    rw [zmod2_add_self y, add_zero, zero_add] at hSum
    exact hSum
  · intro h
    rw [h, zmod2_add_self]

private lemma bbHX_mul_bbHZ_transpose {m : ℕ} (A B : Matrix (Fin m) (Fin m) (ZMod 2)) :
    bbHX A B * (bbHZ A B)ᵀ = A * B + B * A := by
  ext i j
  simp only [Matrix.mul_apply, Matrix.transpose_apply, Matrix.add_apply, Fintype.sum_sum_type,
    bbHX, bbHZ, Matrix.of_apply]

private lemma bbHZ_mul_bbHX_transpose {m : ℕ} (A B : Matrix (Fin m) (Fin m) (ZMod 2)) :
    bbHZ A B * (bbHX A B)ᵀ = Bᵀ * Aᵀ + Aᵀ * Bᵀ := by
  ext i j
  simp only [Matrix.mul_apply, Matrix.transpose_apply, Matrix.add_apply, Fintype.sum_sum_type,
    bbHX, bbHZ, Matrix.of_apply]

private lemma bb_css_orthogonal_iff {m : ℕ} (A B : Matrix (Fin m) (Fin m) (ZMod 2)) :
    bbHX A B * (bbHZ A B)ᵀ = 0 ↔ A * B = B * A := by
  rw [bbHX_mul_bbHZ_transpose]
  constructor
  · intro h
    ext i j
    have hij : (A * B + B * A) i j = (0 : Matrix (Fin m) (Fin m) (ZMod 2)) i j :=
      congrFun (congrFun h i) j
    simp only [Matrix.add_apply, Matrix.zero_apply] at hij
    exact (zmod2_add_eq_zero_iff ((A * B) i j) ((B * A) i j)).mp hij
  · intro h
    ext i j
    simp only [Matrix.add_apply, Matrix.zero_apply, h, zmod2_add_self]

private lemma bb_css_dual_orthogonal {m : ℕ} (A B : Matrix (Fin m) (Fin m) (ZMod 2))
    (hComm : A * B = B * A) :
    bbHZ A B * (bbHX A B)ᵀ = 0 := by
  rw [bbHZ_mul_bbHX_transpose]
  have hTrans : Bᵀ * Aᵀ = Aᵀ * Bᵀ := by
    rw [← Matrix.transpose_mul, ← Matrix.transpose_mul, hComm]
  ext i j
  simp only [Matrix.add_apply, Matrix.zero_apply, hTrans, zmod2_add_self]

private lemma bb_css_stabilizer_in_kernel {m : ℕ} (A B : Matrix (Fin m) (Fin m) (ZMod 2))
    (hComm : A * B = B * A) (v : Fin m → ZMod 2) :
    (bbHX A B).mulVec ((bbHZ A B)ᵀ.mulVec v) = 0 ∧
    (bbHZ A B).mulVec ((bbHX A B)ᵀ.mulVec v) = 0 := by
  have hXZ : bbHX A B * (bbHZ A B)ᵀ = 0 := (bb_css_orthogonal_iff A B).mpr hComm
  have hZX : bbHZ A B * (bbHX A B)ᵀ = 0 := bb_css_dual_orthogonal A B hComm
  constructor
  · rw [Matrix.mulVec_mulVec, hXZ, Matrix.zero_mulVec]
  · rw [Matrix.mulVec_mulVec, hZX, Matrix.zero_mulVec]

private lemma css_dim_and_rate_bookkeeping :
    (∀ n rX rZ : ℕ, rX + rZ ≤ n →
      cssLogicalDim n rX rZ + (rX + rZ) = n ∧ cssLogicalDim n rX rZ ≤ n) ∧
    (∀ m r : ℕ, r ≤ m →
      cssLogicalDim (2 * m) r r = 2 * (m - r)) ∧
    (∀ n rX rZ : ℕ, 0 < n → rX + rZ ≤ n →
      0 ≤ cssEncodingRate n rX rZ ∧
      cssEncodingRate n rX rZ ≤ 1 ∧
      cssEncodingRate n rX rZ = 1 - ((rX + rZ : ℕ) : ℝ) / (n : ℝ)) ∧
    (Fintype.card (Fin 72 ⊕ Fin 72) = 144 ∧
      cssLogicalDim (2 * 72) 66 66 = 12 ∧
      cssEncodingRate (2 * 72) 66 66 = 1 / 12) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro n rX rZ hle
    unfold cssLogicalDim
    exact ⟨Nat.sub_add_cancel hle, Nat.sub_le n (rX + rZ)⟩
  · intro m r hle
    unfold cssLogicalDim
    omega
  · intro n rX rZ hn hle
    unfold cssEncodingRate cssLogicalDim
    have hnPos : (0 : ℝ) < (n : ℝ) := Nat.cast_pos.mpr hn
    have hnNe : (n : ℝ) ≠ 0 := ne_of_gt hnPos
    have hCastSub : ((n - (rX + rZ) : ℕ) : ℝ) = (n : ℝ) - ((rX + rZ : ℕ) : ℝ) :=
      Nat.cast_sub hle
    refine ⟨by positivity, ?_, ?_⟩
    · rw [div_le_one hnPos, hCastSub]
      have hNonneg : (0 : ℝ) ≤ ((rX + rZ : ℕ) : ℝ) := by positivity
      linarith
    · rw [hCastSub, sub_div, div_self hnNe]
  · refine ⟨?_, ?_, ?_⟩
    · simp only [Fintype.card_sum, Fintype.card_fin]
    · unfold cssLogicalDim
      decide
    · unfold cssEncodingRate cssLogicalDim
      norm_num

private lemma bb_noncommuting_negative_control :
    nonCommutingWitnessA * nonCommutingWitnessB ≠ nonCommutingWitnessB * nonCommutingWitnessA ∧
    bbHX nonCommutingWitnessA nonCommutingWitnessB *
      (bbHZ nonCommutingWitnessA nonCommutingWitnessB)ᵀ ≠ 0 := by
  have hNe :
      nonCommutingWitnessA * nonCommutingWitnessB ≠
        nonCommutingWitnessB * nonCommutingWitnessA := by
    intro hEq
    have h00 :
        (nonCommutingWitnessA * nonCommutingWitnessB) 0 0 =
          (nonCommutingWitnessB * nonCommutingWitnessA) 0 0 :=
      congrFun (congrFun hEq 0) 0
    simp only [nonCommutingWitnessA, nonCommutingWitnessB, Matrix.mul_apply,
      Fin.sum_univ_two, Matrix.of_apply] at h00
    exact absurd h00 (by decide)
  have hOrthNe :
      bbHX nonCommutingWitnessA nonCommutingWitnessB *
        (bbHZ nonCommutingWitnessA nonCommutingWitnessB)ᵀ ≠ 0 := by
    intro hZero
    exact hNe ((bb_css_orthogonal_iff nonCommutingWitnessA nonCommutingWitnessB).mp hZero)
  exact ⟨hNe, hOrthNe⟩

/-- **Headline Theorem 1 (`thm_bivariate_bicycle_css_orthogonality_and_rate_bound`):**
    Scope: Proves for every `m : ℕ` and every pair of `m × m` binary matrices `A, B` over `ZMod 2`:
    1. Exact block-product formula `bbHX A B * (bbHZ A B)ᵀ = A * B + B * A`, exact equivalence
       `bbHX A B * (bbHZ A B)ᵀ = 0 ↔ A * B = B * A`, symmetric `bbHZ A B * (bbHX A B)ᵀ = 0`, and
       stabilizer-in-kernel closure for all commuting `A, B` (covering IBM's `[[144, 12, 12]]` gross
       code at `m = 72` and every bivariate bicycle code uniformly).
    2. Exact CSS dimension conservation `cssLogicalDim n rX rZ + (rX + rZ) = n`, evenness
       `cssLogicalDim (2 * m) r r = 2 * (m - r)` for symmetric bicycle ranks, encoding-rate identity
       `cssEncodingRate n rX rZ = 1 - (rX + rZ) / n ∈ [0, 1]`, and the concrete gross-code witness
       `2 * 72 - (66 + 66) = 12` with rate `1 / 12`.
    3. Paired non-commuting `2 × 2` negative control over `ZMod 2` exhibiting `A₀ * B₀ ≠ B₀ * A₀`
       and `bbHX A₀ B₀ * (bbHZ A₀ B₀)ᵀ ≠ 0`.
    Does not prove: `Matrix.rank` verification of `rank(H_X) = rank(H_Z) = 66` for the specific
    IBM gross-code polynomials (verified computationally in TypeScript via exact `GF(2)` Gaussian
    elimination), minimum code distance `d = 12`, or circuit-level decoding thresholds of specific
    bivariate bicycle polynomial choices. -/
theorem thm_bivariate_bicycle_css_orthogonality_and_rate_bound :
    (∀ (m : ℕ) (A B : Matrix (Fin m) (Fin m) (ZMod 2)),
      bbHX A B * (bbHZ A B)ᵀ = A * B + B * A ∧
      (bbHX A B * (bbHZ A B)ᵀ = 0 ↔ A * B = B * A) ∧
      (A * B = B * A →
        bbHX A B * (bbHZ A B)ᵀ = 0 ∧
        bbHZ A B * (bbHX A B)ᵀ = 0 ∧
        ∀ v : Fin m → ZMod 2,
          (bbHX A B).mulVec ((bbHZ A B)ᵀ.mulVec v) = 0 ∧
          (bbHZ A B).mulVec ((bbHX A B)ᵀ.mulVec v) = 0)) ∧
    ((∀ n rX rZ : ℕ, rX + rZ ≤ n →
        cssLogicalDim n rX rZ + (rX + rZ) = n ∧ cssLogicalDim n rX rZ ≤ n) ∧
      (∀ m r : ℕ, r ≤ m →
        cssLogicalDim (2 * m) r r = 2 * (m - r)) ∧
      (∀ n rX rZ : ℕ, 0 < n → rX + rZ ≤ n →
        0 ≤ cssEncodingRate n rX rZ ∧
        cssEncodingRate n rX rZ ≤ 1 ∧
        cssEncodingRate n rX rZ = 1 - ((rX + rZ : ℕ) : ℝ) / (n : ℝ)) ∧
      (Fintype.card (Fin 72 ⊕ Fin 72) = 144 ∧
        cssLogicalDim (2 * 72) 66 66 = 12 ∧
        cssEncodingRate (2 * 72) 66 66 = 1 / 12)) ∧
    (∃ A₀ B₀ : Matrix (Fin 2) (Fin 2) (ZMod 2),
      A₀ * B₀ ≠ B₀ * A₀ ∧ bbHX A₀ B₀ * (bbHZ A₀ B₀)ᵀ ≠ 0) := by
  refine ⟨?_, css_dim_and_rate_bookkeeping, ?_⟩
  · intro m A B
    refine ⟨bbHX_mul_bbHZ_transpose A B, bb_css_orthogonal_iff A B, ?_⟩
    intro hComm
    exact ⟨(bb_css_orthogonal_iff A B).mpr hComm,
      bb_css_dual_orthogonal A B hComm,
      bb_css_stabilizer_in_kernel A B hComm⟩
  · exact ⟨nonCommutingWitnessA, nonCommutingWitnessB, bb_noncommuting_negative_control⟩

/-! ## Section 2: Optical-Tweezer Minimum-Jerk Heating Optimum and Wall-Clock Crossover -/

/-- Smooth large-`phi` array-averaged optical-tweezer shuttle error envelope combining sextic
    minimum-jerk phonon heating `C_h / T_s^6` and linear idle dephasing `T_s / T_2`. -/
noncomputable def shuttleError (C_h T_2 T_s : ℝ) : ℝ :=
  C_h / T_s ^ 6 + T_s / T_2

/-- Active logical clock rate `f_clk = 1 / (R * T_r)` for `R` repeated measurement rounds of
    per-round wall duration `T_r`. -/
noncomputable def logicalClockRate (R T_r : ℝ) : ℝ :=
  1 / (R * T_r)

/-- Passive idle quantum memory lifetime per physical atom under `R` repeated rounds assuming
    fixed-distance linear-in-`R` cycle error `p_cycle = R * p_round`:
    `(R * T_r) / (n * (R * p_round))`. -/
noncomputable def passiveMemoryPerAtom (R n T_r p_round : ℝ) : ℝ :=
  (R * T_r) / (n * (R * p_round))

private lemma septic_amgm_polynomial_identity (u : ℝ) :
    (u - 1) ^ 2 * (u ^ 5 + 2 * u ^ 4 + 3 * u ^ 3 + 4 * u ^ 2 + 5 * u + 6) =
      u ^ 7 - 7 * u + 6 := by
  ring

private lemma septic_amgm_nonneg (u : ℝ) (hu : 0 < u) :
    0 ≤ u ^ 7 - 7 * u + 6 ∧ (u ^ 7 - 7 * u + 6 = 0 ↔ u = 1) := by
  rw [← septic_amgm_polynomial_identity]
  have hQuinticPos : 0 < u ^ 5 + 2 * u ^ 4 + 3 * u ^ 3 + 4 * u ^ 2 + 5 * u + 6 := by positivity
  refine ⟨by positivity, ?_⟩
  constructor
  · intro hZero
    have hSqZero : (u - 1) ^ 2 = 0 :=
      (mul_eq_zero.mp hZero).resolve_right (ne_of_gt hQuinticPos)
    have hSubZero : u - 1 = 0 := sq_eq_zero_iff.mp hSqZero
    linarith
  · intro hEq
    subst hEq
    ring

private lemma shuttle_error_global_minimum (C_h T_2 T_star : ℝ)
    (_hCh : 0 < C_h) (hT2 : 0 < T_2) (hTs : 0 < T_star)
    (hOpt : T_star ^ 7 = 6 * C_h * T_2) :
    T_star / T_2 = 6 * (C_h / T_star ^ 6) ∧
    shuttleError C_h T_2 T_star = (7 / 6 : ℝ) * (T_star / T_2) ∧
    (∀ T_s : ℝ, 0 < T_s →
      shuttleError C_h T_2 T_star ≤ shuttleError C_h T_2 T_s ∧
      (shuttleError C_h T_2 T_star = shuttleError C_h T_2 T_s ↔ T_s = T_star)) := by
  have hT2Ne : T_2 ≠ 0 := ne_of_gt hT2
  have hTstarNe : T_star ≠ 0 := ne_of_gt hTs
  have hChEq : C_h = T_star ^ 7 / (6 * T_2) := by
    field_simp [hT2Ne]
    linarith
  have hPart : T_star / T_2 = 6 * (C_h / T_star ^ 6) := by
    rw [hChEq]
    field_simp [hT2Ne, hTstarNe]
  have hOptVal : shuttleError C_h T_2 T_star = (7 / 6 : ℝ) * (T_star / T_2) := by
    unfold shuttleError
    linarith
  refine ⟨hPart, hOptVal, ?_⟩
  intro T_s hT_s
  have hTsNe : T_s ≠ 0 := ne_of_gt hT_s
  set u : ℝ := T_star / T_s
  have huPos : 0 < u := div_pos hTs hT_s
  have hDiff :
      shuttleError C_h T_2 T_s - shuttleError C_h T_2 T_star =
        (T_s / (6 * T_2)) * (u ^ 7 - 7 * u + 6) := by
    rw [hOptVal]
    unfold shuttleError
    rw [hChEq]
    dsimp [u]
    field_simp [hT2Ne, hTsNe]
    ring
  have hPoly := septic_amgm_nonneg u huPos
  have hScalePos : 0 < T_s / (6 * T_2) := by positivity
  constructor
  · have hDiffNonneg : 0 ≤ shuttleError C_h T_2 T_s - shuttleError C_h T_2 T_star := by
      rw [hDiff]
      exact mul_nonneg (le_of_lt hScalePos) hPoly.1
    linarith
  · constructor
    · intro hEq
      have hDiffZero : shuttleError C_h T_2 T_s - shuttleError C_h T_2 T_star = 0 := by linarith
      rw [hDiff] at hDiffZero
      have hPolyZero : u ^ 7 - 7 * u + 6 = 0 :=
        (mul_eq_zero.mp hDiffZero).resolve_left (ne_of_gt hScalePos)
      have hu1 : T_star / T_s = 1 := hPoly.2.mp hPolyZero
      have hEqTs : T_star = T_s := (div_eq_one_iff_eq hTsNe).mp hu1
      exact hEqTs.symm
    · intro hEq
      rw [hEq]

private lemma rushed_shuttle_heating_amplification (C_h T_2 T_star : ℝ)
    (hCh : 0 < C_h) (hT2 : 0 < T_2) (hTs : 0 < T_star)
    (hOpt : T_star ^ 7 = 6 * C_h * T_2) :
    C_h / ((2 / 5 : ℝ) * T_star) ^ 6 = (15625 / 64 : ℝ) * (C_h / T_star ^ 6) ∧
    244 * (C_h / T_star ^ 6) < C_h / ((2 / 5 : ℝ) * T_star) ^ 6 ∧
    shuttleError C_h T_2 ((2 / 5 : ℝ) * T_star) =
      (78893 / 2240 : ℝ) * shuttleError C_h T_2 T_star ∧
    35 * shuttleError C_h T_2 T_star < shuttleError C_h T_2 ((2 / 5 : ℝ) * T_star) := by
  have hTstarNe : T_star ≠ 0 := ne_of_gt hTs
  have hHeatEq :
      C_h / ((2 / 5 : ℝ) * T_star) ^ 6 = (15625 / 64 : ℝ) * (C_h / T_star ^ 6) := by
    field_simp [hTstarNe]
    ring
  have hBaseHeatPos : 0 < C_h / T_star ^ 6 := by positivity
  have hHeatGt : 244 * (C_h / T_star ^ 6) < C_h / ((2 / 5 : ℝ) * T_star) ^ 6 := by
    rw [hHeatEq]
    nlinarith
  have hMin := shuttle_error_global_minimum C_h T_2 T_star hCh hT2 hTs hOpt
  have hPart := hMin.1
  have hOptVal := hMin.2.1
  have hTotalEq :
      shuttleError C_h T_2 ((2 / 5 : ℝ) * T_star) =
        (78893 / 2240 : ℝ) * shuttleError C_h T_2 T_star := by
    rw [hOptVal]
    unfold shuttleError
    rw [hHeatEq]
    have hChTerm : C_h / T_star ^ 6 = (1 / 6 : ℝ) * (T_star / T_2) := by linarith
    rw [hChTerm]
    ring
  have hOptPos : 0 < shuttleError C_h T_2 T_star := by
    rw [hOptVal]
    positivity
  have hTotalGt :
      35 * shuttleError C_h T_2 T_star < shuttleError C_h T_2 ((2 / 5 : ℝ) * T_star) := by
    rw [hTotalEq]
    nlinarith
  exact ⟨hHeatEq, hHeatGt, hTotalEq, hTotalGt⟩

private lemma clock_rate_vs_passive_memory_dichotomy :
    (∀ R n T_r p_round : ℝ, 0 < R → 0 < n → 0 < T_r → 0 < p_round →
      passiveMemoryPerAtom R n T_r p_round = T_r / (n * p_round) ∧
      passiveMemoryPerAtom R n T_r p_round = passiveMemoryPerAtom 1 n T_r p_round) ∧
    (∀ R T_r : ℝ, 1 < R → 0 < T_r →
      logicalClockRate 1 T_r = R * logicalClockRate R T_r ∧
      logicalClockRate R T_r < logicalClockRate 1 T_r) ∧
    (∀ R n T_r p_round : ℝ, 0 < R → 0 < n → 0 < T_r → 0 < p_round →
      logicalClockRate 1 T_r * passiveMemoryPerAtom 1 n T_r p_round =
        R * (logicalClockRate R T_r * passiveMemoryPerAtom R n T_r p_round)) := by
  refine ⟨?_, ?_, ?_⟩
  · intro R n T_r p_round hR hn _hTr hp
    unfold passiveMemoryPerAtom
    have hRNe : R ≠ 0 := ne_of_gt hR
    have hnNe : n ≠ 0 := ne_of_gt hn
    have hpNe : p_round ≠ 0 := ne_of_gt hp
    constructor
    · field_simp [hRNe, hnNe, hpNe]
    · field_simp [hRNe, hnNe, hpNe]
  · intro R T_r hR hTr
    unfold logicalClockRate
    have hRPos : 0 < R := by linarith
    have hRNe : R ≠ 0 := ne_of_gt hRPos
    have hTrNe : T_r ≠ 0 := ne_of_gt hTr
    have hClockEq : 1 / (1 * T_r) = R * (1 / (R * T_r)) := by
      field_simp [hRNe, hTrNe]
    have hClkRPos : 0 < 1 / (R * T_r) := by positivity
    refine ⟨hClockEq, ?_⟩
    rw [hClockEq]
    nlinarith
  · intro R n T_r p_round hR hn hTr hp
    unfold logicalClockRate passiveMemoryPerAtom
    have hRNe : R ≠ 0 := ne_of_gt hR
    have hnNe : n ≠ 0 := ne_of_gt hn
    have hTrNe : T_r ≠ 0 := ne_of_gt hTr
    have hpNe : p_round ≠ 0 := ne_of_gt hp
    field_simp [hRNe, hnNe, hTrNe, hpNe]

/-- **Headline Theorem 2 (`thm_tweezer_minimum_jerk_heating_optimum_and_wallclock_crossover`):**
    Scope: Proves purely algebraically (via
    `(u - 1)^2 (u^5 + 2 u^4 + 3 u^3 + 4 u^2 + 5 u + 6) = u^7 - 7 u + 6 ≥ 0` for `u > 0`, zero
    calculus axioms):
    1. Global optimality of `T_star^7 = 6 * C_h * T_2` for the smooth large-`phi` array-averaged
       minimum-jerk envelope `shuttleError C_h T_2 T_s = C_h / T_s^6 + T_s / T_2`, with unique
       minimizer `T_s = T_star`, exact `6 : 1` idle-to-heating error partition
       `T_star / T_2 = 6 * (C_h / T_star^6)`, and exact optimum `(7 / 6) * (T_star / T_2)`.
    2. Quantitative rushed-shuttle adiabatic falsification at `T_s = (2 / 5) * T_star`: exact
       heating amplification `(15625 / 64) > 244×` and exact total shuttle-error amplification
       `(78893 / 2240) > 35×`.
    3. Exact active-clock vs passive-memory dichotomy under fixed-distance linear-in-`R` scaling
       `p_cycle = R * p_round`: `R` cancels identically from
       `passiveMemoryPerAtom R n T_r p_round = T_r / (n * p_round)`, whereas single-shot `R = 1`
       boosts both `logicalClockRate` and `logicalClockRate * passiveMemoryPerAtom` (logical cycles
       per physical atom) by exact factor `R > 1`.
    Does not prove: Constant readout floors or finite-inhomogeneity magic-time troughs omitted from
    the smooth envelope, non-linear-in-`R` passive memory scaling, anharmonic 3D trap loss,
    atom-reload latency, or decoder-specific sub-threshold prefactors beyond the minimum-jerk
    scaling law. -/
theorem thm_tweezer_minimum_jerk_heating_optimum_and_wallclock_crossover :
    (∀ u : ℝ, 0 < u →
      (u - 1) ^ 2 * (u ^ 5 + 2 * u ^ 4 + 3 * u ^ 3 + 4 * u ^ 2 + 5 * u + 6) =
        u ^ 7 - 7 * u + 6 ∧
      0 ≤ u ^ 7 - 7 * u + 6 ∧
      (u ^ 7 - 7 * u + 6 = 0 ↔ u = 1)) ∧
    (∀ C_h T_2 T_star : ℝ,
      0 < C_h → 0 < T_2 → 0 < T_star → T_star ^ 7 = 6 * C_h * T_2 →
      T_star / T_2 = 6 * (C_h / T_star ^ 6) ∧
      shuttleError C_h T_2 T_star = (7 / 6 : ℝ) * (T_star / T_2) ∧
      (∀ T_s : ℝ, 0 < T_s →
        shuttleError C_h T_2 T_star ≤ shuttleError C_h T_2 T_s ∧
        (shuttleError C_h T_2 T_star = shuttleError C_h T_2 T_s ↔ T_s = T_star))) ∧
    (∀ C_h T_2 T_star : ℝ,
      0 < C_h → 0 < T_2 → 0 < T_star → T_star ^ 7 = 6 * C_h * T_2 →
      C_h / ((2 / 5 : ℝ) * T_star) ^ 6 = (15625 / 64 : ℝ) * (C_h / T_star ^ 6) ∧
      244 * (C_h / T_star ^ 6) < C_h / ((2 / 5 : ℝ) * T_star) ^ 6 ∧
      shuttleError C_h T_2 ((2 / 5 : ℝ) * T_star) =
        (78893 / 2240 : ℝ) * shuttleError C_h T_2 T_star ∧
      35 * shuttleError C_h T_2 T_star < shuttleError C_h T_2 ((2 / 5 : ℝ) * T_star)) ∧
    ((∀ R n T_r p_round : ℝ, 0 < R → 0 < n → 0 < T_r → 0 < p_round →
        passiveMemoryPerAtom R n T_r p_round = T_r / (n * p_round) ∧
        passiveMemoryPerAtom R n T_r p_round = passiveMemoryPerAtom 1 n T_r p_round) ∧
      (∀ R T_r : ℝ, 1 < R → 0 < T_r →
        logicalClockRate 1 T_r = R * logicalClockRate R T_r ∧
        logicalClockRate R T_r < logicalClockRate 1 T_r) ∧
      (∀ R n T_r p_round : ℝ, 0 < R → 0 < n → 0 < T_r → 0 < p_round →
        logicalClockRate 1 T_r * passiveMemoryPerAtom 1 n T_r p_round =
          R * (logicalClockRate R T_r * passiveMemoryPerAtom R n T_r p_round))) := by
  refine ⟨?_, ?_, ?_, clock_rate_vs_passive_memory_dichotomy⟩
  · intro u hu
    have hNonneg := septic_amgm_nonneg u hu
    exact ⟨septic_amgm_polynomial_identity u, hNonneg.1, hNonneg.2⟩
  · intro C_h T_2 T_star hCh hT2 hTs hOpt
    exact shuttle_error_global_minimum C_h T_2 T_star hCh hT2 hTs hOpt
  · intro C_h T_2 T_star hCh hT2 hTs hOpt
    exact rushed_shuttle_heating_amplification C_h T_2 T_star hCh hT2 hTs hOpt

/-! ## Section 3: GWOSC Coherent Stack Variance Reduction and Quartic Dispersion Suppression -/

/-- Equal-sensitivity `N`-event coherent echo upper-limit scaling `A_1 / √N`. -/
noncomputable def stackedUpperLimit (A1 : ℝ) (N : ℕ) : ℝ :=
  A1 / Real.sqrt (N : ℝ)

/-- Fail-closed Phipson-Smyth empirical permutation / time-slide `p`-value `(1 + k) / (1 + M)`. -/
noncomputable def phipsonSmythP (k M : ℕ) : ℝ :=
  ((1 + k : ℕ) : ℝ) / ((1 + M : ℕ) : ℝ)

private lemma stacked_upper_limit_monotone :
    (∀ (A1 : ℝ) (N1 N2 : ℕ), 0 < A1 → 1 ≤ N1 → N1 < N2 →
      0 < stackedUpperLimit A1 N2 ∧ stackedUpperLimit A1 N2 < stackedUpperLimit A1 N1) ∧
    (∀ A1 : ℝ, 0 < A1 →
      stackedUpperLimit A1 26 < stackedUpperLimit A1 4 ∧
      stackedUpperLimit A1 4 < A1 ∧
      stackedUpperLimit A1 4 = A1 / 2) := by
  have hMono :
      ∀ (A1 : ℝ) (N1 N2 : ℕ), 0 < A1 → 1 ≤ N1 → N1 < N2 →
        0 < stackedUpperLimit A1 N2 ∧ stackedUpperLimit A1 N2 < stackedUpperLimit A1 N1 := by
    intro A1 N1 N2 hA1 hN1 hLt
    have hN1Pos : (0 : ℝ) < (N1 : ℝ) := Nat.cast_pos.mpr (Nat.lt_of_lt_of_le Nat.zero_lt_one hN1)
    have hN1LtN2 : (N1 : ℝ) < (N2 : ℝ) := Nat.cast_lt.mpr hLt
    have hN2Pos : (0 : ℝ) < (N2 : ℝ) := lt_trans hN1Pos hN1LtN2
    have hSqrt1Pos : 0 < Real.sqrt (N1 : ℝ) := Real.sqrt_pos.mpr hN1Pos
    have hSqrt2Pos : 0 < Real.sqrt (N2 : ℝ) := Real.sqrt_pos.mpr hN2Pos
    have hSqrtLt : Real.sqrt (N1 : ℝ) < Real.sqrt (N2 : ℝ) :=
      Real.sqrt_lt_sqrt (le_of_lt hN1Pos) hN1LtN2
    unfold stackedUpperLimit
    refine ⟨div_pos hA1 hSqrt2Pos, ?_⟩
    exact div_lt_div_of_pos_left hA1 hSqrt1Pos hSqrtLt
  refine ⟨hMono, ?_⟩
  intro A1 hA1
  have h26lt4 : stackedUpperLimit A1 26 < stackedUpperLimit A1 4 :=
    (hMono A1 4 26 hA1 (by decide) (by decide)).2
  have hSqrt4 : Real.sqrt ((4 : ℕ) : ℝ) = 2 := by
    have hFour : ((4 : ℕ) : ℝ) = (2 : ℝ) ^ 2 := by norm_num
    rw [hFour, Real.sqrt_sq (by norm_num : (0 : ℝ) ≤ 2)]
  have h4eq : stackedUpperLimit A1 4 = A1 / 2 := by
    unfold stackedUpperLimit
    rw [hSqrt4]
  refine ⟨h26lt4, ?_, h4eq⟩
  rw [h4eq]
  linarith

private lemma stouffer_cauchy_schwarz_fin (N : ℕ) (w z : Fin N → ℝ) :
    (∑ i : Fin N, w i * z i) ^ 2 ≤ (∑ i : Fin N, (w i) ^ 2) * (∑ i : Fin N, (z i) ^ 2) ∧
    (∀ c : ℝ,
      (∑ i : Fin N, (c * z i) * z i) ^ 2 =
        (∑ i : Fin N, (c * z i) ^ 2) * (∑ i : Fin N, (z i) ^ 2)) := by
  constructor
  · have hNonneg : 0 ≤ ∑ i : Fin N, ∑ j : Fin N, (w i * z j - w j * z i) ^ 2 := by
      refine Finset.sum_nonneg fun i _ => Finset.sum_nonneg fun j _ => ?_
      positivity
    have hExpand :
        (∑ i : Fin N, ∑ j : Fin N, (w i * z j - w j * z i) ^ 2) =
          2 * ((∑ i : Fin N, (w i) ^ 2) * (∑ j : Fin N, (z j) ^ 2) -
            (∑ i : Fin N, w i * z i) ^ 2) := by
      have hTerm :
          ∀ i j : Fin N,
            (w i * z j - w j * z i) ^ 2 =
              ((w i) ^ 2 * (z j) ^ 2 + (z i) ^ 2 * (w j) ^ 2) -
                2 * ((w i * z i) * (w j * z j)) := by
        intro i j
        ring
      simp_rw [hTerm, Finset.sum_sub_distrib, Finset.sum_add_distrib,
        ← Finset.mul_sum, ← Finset.sum_mul]
      ring
    linarith
  · intro c
    have hL : (∑ i : Fin N, (c * z i) * z i) = c * ∑ i : Fin N, (z i) ^ 2 := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun i _ => ?_
      ring
    have hR : (∑ i : Fin N, (c * z i) ^ 2) = c ^ 2 * ∑ i : Fin N, (z i) ^ 2 := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun i _ => ?_
      ring
    rw [hL, hR]
    ring

private lemma phipson_smyth_bounds :
    (∀ k M : ℕ, k ≤ M →
      0 < 1 / ((1 + M : ℕ) : ℝ) ∧
      1 / ((1 + M : ℕ) : ℝ) ≤ phipsonSmythP k M ∧
      phipsonSmythP k M ≤ 1) ∧
    (phipsonSmythP 0 500 = (1 : ℝ) / 501 ∧ 0 < phipsonSmythP 0 500) := by
  refine ⟨?_, ?_⟩
  · intro k M hkM
    unfold phipsonSmythP
    have hDenPos : (0 : ℝ) < ((1 + M : ℕ) : ℝ) :=
      Nat.cast_pos.mpr (Nat.add_pos_left Nat.zero_lt_one M)
    have hNumGe1 : (1 : ℝ) ≤ ((1 + k : ℕ) : ℝ) := by
      have hNat : 1 ≤ 1 + k := Nat.le_add_right 1 k
      exact_mod_cast hNat
    have hNumLeDen : ((1 + k : ℕ) : ℝ) ≤ ((1 + M : ℕ) : ℝ) := by
      have hNat : 1 + k ≤ 1 + M := Nat.add_le_add_left hkM 1
      exact_mod_cast hNat
    refine ⟨div_pos one_pos hDenPos, ?_, ?_⟩
    · exact div_le_div_of_nonneg_right hNumGe1 (le_of_lt hDenPos)
    · exact (div_le_one hDenPos).mpr hNumLeDen
  · unfold phipsonSmythP
    constructor <;> norm_num

private lemma quartic_vs_linear_dispersion_suppression :
    (∀ E E_QG : ℝ, 0 < E → E < E_QG →
      (E / E_QG) ^ 4 < E / E_QG ∧
      (E / E_QG) ^ 4 = (E / E_QG) ^ 3 * (E / E_QG)) ∧
    ((26 : ℝ) / (10 : ℝ) ^ 18 < 1 ∧
      ((256 : ℝ) / (10 : ℝ) ^ 19) / ((122 : ℝ) * (10 : ℝ) ^ 17) < (1 : ℝ) / (10 : ℝ) ^ 35) := by
  refine ⟨?_, by norm_num, by norm_num⟩
  intro E E_QG hE hLt
  have hEQGPos : 0 < E_QG := lt_trans hE hLt
  have hRatioPos : 0 < E / E_QG := div_pos hE hEQGPos
  have hRatioLt1 : E / E_QG < 1 := (div_lt_one hEQGPos).mpr hLt
  have hCubeLt1 : (E / E_QG) ^ 3 < 1 := by
    have hSqLt1 : (E / E_QG) ^ 2 < 1 := by nlinarith
    have hCubeEq : (E / E_QG) ^ 3 = (E / E_QG) ^ 2 * (E / E_QG) := by ring
    rw [hCubeEq]
    nlinarith
  have hFact : (E / E_QG) ^ 4 = (E / E_QG) ^ 3 * (E / E_QG) := by ring
  refine ⟨?_, hFact⟩
  rw [hFact]
  nlinarith

/-- **Headline Theorem 3 (`thm_gwosc_coherent_stack_variance_reduction_and_quartic_suppression`):**
    Scope: Proves constructively:
    1. Strict monotone sensitivity gain of equal-sensitivity `N`-event coherent echo stacking
       `stackedUpperLimit A1 N = A1 / √N` for all `A1 > 0` and `1 ≤ N1 < N2`, specializing to
       `stackedUpperLimit A1 26 < stackedUpperLimit A1 4 = A1 / 2 < A1`, paired with exact
       Cauchy-Schwarz optimality `(∑ w_i z_i)^2 ≤ (∑ w_i^2) (∑ z_i^2)` on `Fin N` (attained by
       matched weighting `w_i = c * z_i`).
    2. Exact fail-closed Phipson-Smyth bounds `0 < 1 / (1 + M) ≤ phipsonSmythP k M ≤ 1` for all
       `k ≤ M` (preventing spurious `p = 0` claims from finite time-slides), including the 500-slide
       floor `phipsonSmythP 0 500 = 1 / 501 > 0`.
    3. Exact quartic vs linear dispersion suppression `(E / E_QG)^4 < E / E_QG` and
       `(E / E_QG)^4 = (E / E_QG)^3 * (E / E_QG)` for all `0 < E < E_QG`, paired with concrete
       separation witnesses `26 / 10^18 < 1` and `E_QG,4 / M_Pl < 10^{-35}` (`E_QG,4 = 2.56e-17 GeV`
       vs `M_Pl = 1.22e19 GeV`).
    Does not prove: Empirical detection of black-hole horizon echoes or non-Gaussian glitch
    statistics in public LIGO/Virgo O1-O4 strain. -/
theorem thm_gwosc_coherent_stack_variance_reduction_and_quartic_suppression :
    ((∀ (A1 : ℝ) (N1 N2 : ℕ), 0 < A1 → 1 ≤ N1 → N1 < N2 →
        0 < stackedUpperLimit A1 N2 ∧ stackedUpperLimit A1 N2 < stackedUpperLimit A1 N1) ∧
      (∀ A1 : ℝ, 0 < A1 →
        stackedUpperLimit A1 26 < stackedUpperLimit A1 4 ∧
        stackedUpperLimit A1 4 < A1 ∧
        stackedUpperLimit A1 4 = A1 / 2)) ∧
    (∀ (N : ℕ) (w z : Fin N → ℝ),
      (∑ i : Fin N, w i * z i) ^ 2 ≤ (∑ i : Fin N, (w i) ^ 2) * (∑ i : Fin N, (z i) ^ 2) ∧
      (∀ c : ℝ,
        (∑ i : Fin N, (c * z i) * z i) ^ 2 =
          (∑ i : Fin N, (c * z i) ^ 2) * (∑ i : Fin N, (z i) ^ 2))) ∧
    ((∀ k M : ℕ, k ≤ M →
        0 < 1 / ((1 + M : ℕ) : ℝ) ∧
        1 / ((1 + M : ℕ) : ℝ) ≤ phipsonSmythP k M ∧
        phipsonSmythP k M ≤ 1) ∧
      (phipsonSmythP 0 500 = (1 : ℝ) / 501 ∧ 0 < phipsonSmythP 0 500)) ∧
    ((∀ E E_QG : ℝ, 0 < E → E < E_QG →
        (E / E_QG) ^ 4 < E / E_QG ∧
        (E / E_QG) ^ 4 = (E / E_QG) ^ 3 * (E / E_QG)) ∧
      ((26 : ℝ) / (10 : ℝ) ^ 18 < 1 ∧
        ((256 : ℝ) / (10 : ℝ) ^ 19) / ((122 : ℝ) * (10 : ℝ) ^ 17) < (1 : ℝ) / (10 : ℝ) ^ 35)) :=
  ⟨stacked_upper_limit_monotone,
   stouffer_cauchy_schwarz_fin,
   phipson_smyth_bounds,
   quartic_vs_linear_dispersion_suppression⟩

end GWOSCO4StackAndTweezerQLDPCShootout
end Vibe

end
