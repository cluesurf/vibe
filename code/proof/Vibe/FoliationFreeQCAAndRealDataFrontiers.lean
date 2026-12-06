module

public import Vibe.Algebra
public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Basic.Real.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Foliation-Free Covariant QCA, Kept-Self Value Persistence, and Real-Data Frontiers

Scope: Exact algebraic identities for W(F_4) 4-axis and 3-frame triality cancellation of dimension-4 and dimension-6 kinetic anisotropies, exact 2-flavor tau-decohered leptogenesis M-matrix coercivity and inductive Sakharov zero-CP vanishing, exact C-odd cycle-mean separation between decaying bare flashes and actively kept trajectories paired with Eisenstein zeta_6 phase conjugacy, and exact far-field opposing-dipole cancellation vs near-field bipolar sEEG retention and sample-size scaling.
Does not prove: Dynamical derivation of an asynchronous foliation-free QCA update rule from bare U without modifying the base substrate, autonomous self-assembly of error-corrected skins from bare U alone, empirical CMB/direct-detection/intracranial experimental outcomes, or non-perturbative multi-loop renormalization beyond the verified algebraic and numerical scope.

Lean `4.35.0` + Mathlib `v4.35.0` formalization of four substantive public headline theorems paired with
`test/verify/foliation-free-qca-and-real-data-frontiers.ts`:

1. `Vibe.FoliationFreeQCAAndRealDataFrontiers.thm_ffrd_wf4_axis_and_triality_cancellation`:
   Proves that fixed-clock `O_h x Z_t` slicing retains dimension-4 kinetic splitting `zPerp - zPar`,
   that uniform 4-axis foliation-free averaging cancels dimension-4 splitting identically while
   leaking `(w ν - w μ) * (zPerp - zPar)` under biased causal-diamond weights, and that the 3-frame
   `W(F_4) / W(B_4)` triality average collapses quartic `I_4` anisotropy identically to
   `(3 / 2) * |k|^4` for every `k : Fin 4 -> R` while preserving Euclidean norms.
2. `Vibe.FoliationFreeQCAAndRealDataFrontiers.thm_ffrd_two_flavor_boltzmann_matrix_and_sakharov`:
   Proves exact invertibility, entrywise inverse positivity, and strict quadratic coercivity
   `>= (1 / 2) (x^2 + y^2)` of the 2-flavor `tau`-decohered leptogenesis washout matrix `C = -A`,
   together with inductive Sakharov `epsilon = 0 -> N = 0` vanishing across arbitrary discrete steps
   via `Vibe.iter` and purely flavored non-vanishing when `epsilon_tau + epsilon_perp = 0`.
3. `Vibe.FoliationFreeQCAAndRealDataFrontiers.thm_ffrd_kept_self_c_odd_cycle_mean_persistence`:
   Pairs exact Eisenstein `C`-odd phase conjugacy (`Eis.zeta6`) with exact cycle-mean sign reversal
   under charge conjugation, a universal `O(1 / T)` ceiling `(4 / (3 T)) * V0` on `>= 4x`-per-beat
   transient bare flashes, and a uniform `cMin * V0` lower bound on actively kept trajectories
   yielding `> 10x` separation for `T >= 20`.
4. `Vibe.FoliationFreeQCAAndRealDataFrontiers.thm_ffrd_bipolar_seeg_vs_opposing_sulcus_cancellation`:
   Proves the exact `<= 2 d / R` far-field cancellation bound for opposing sulcal dipoles, exact
   `> 3 / 4` near-field bipolar intracranial retention whenever `r1 < d`, and exact quadratic
   `(alpha * rho)^2` scalp-to-sEEG sample-size scaling.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace FoliationFreeQCAAndRealDataFrontiers

open Matrix

/-! ## Section 1: W(F_4) 4-Axis Foliation Averaging and 3-Frame Triality Quartic Collapse -/

/-- Single-axis fixed-clock `O_h x Z_t` kinetic slope along coordinate `μ` when sliced on `axis`. -/
def ffrdAxisKinetic (zPar zPerp : ℝ) (axis μ : Fin 4) : ℝ :=
  if μ = axis then zPar else zPerp

/-- Weighted average of single-axis kinetic slopes across all four coordinate slicing axes. -/
def ffrdWeightedKinetic (w : Fin 4 → ℝ) (zPar zPerp : ℝ) (μ : Fin 4) : ℝ :=
  ∑ α : Fin 4, w α * ffrdAxisKinetic zPar zPerp α μ

/-- Euclidean squared norm `∑_μ k_μ^2` on `R^4`. -/
def ffrdNormSq (k : Fin 4 → ℝ) : ℝ :=
  ∑ μ : Fin 4, k μ ^ 2

/-- Hypercubic quartic invariant `I_4(k) = ∑_μ k_μ^4` on `R^4`. -/
def ffrdI4 (k : Fin 4 → ℝ) : ℝ :=
  ∑ μ : Fin 4, k μ ^ 4

/-- First non-trivial `W(F_4) / W(B_4)` Hurwitz triality frame (even sign parity). -/
noncomputable def ffrdTrialityPos (k : Fin 4 → ℝ) : Fin 4 → ℝ :=
  ![(k 0 + k 1 + k 2 + k 3) / 2,
    (k 0 - k 1 + k 2 - k 3) / 2,
    (k 0 + k 1 - k 2 - k 3) / 2,
    (k 0 - k 1 - k 2 + k 3) / 2]

/-- Second non-trivial `W(F_4) / W(B_4)` Hurwitz triality frame (odd sign parity). -/
noncomputable def ffrdTrialityNeg (k : Fin 4 → ℝ) : Fin 4 → ℝ :=
  ![(k 0 + k 1 + k 2 - k 3) / 2,
    (k 0 - k 1 + k 2 + k 3) / 2,
    (k 0 + k 1 - k 2 + k 3) / 2,
    (k 0 - k 1 - k 2 - k 3) / 2]

private theorem ffrd_weightedKinetic_eval (w : Fin 4 → ℝ) (zPar zPerp : ℝ)
    (hSum : ∑ α : Fin 4, w α = 1) (μ : Fin 4) :
    ffrdWeightedKinetic w zPar zPerp μ = w μ * zPar + (1 - w μ) * zPerp := by
  unfold ffrdWeightedKinetic ffrdAxisKinetic
  rw [Fin.sum_univ_four] at hSum ⊢
  fin_cases μ
  · simp only [Fin.zero_eta, Fin.isValue, ↓reduceIte, Fin.reduceEq]
    have hRest : w 1 + w 2 + w 3 = 1 - w 0 := by linarith
    calc
      w 0 * zPar + w 1 * zPerp + w 2 * zPerp + w 3 * zPerp
          = w 0 * zPar + (w 1 + w 2 + w 3) * zPerp := by ring
      _ = w 0 * zPar + (1 - w 0) * zPerp := by rw [hRest]
  · simp only [Fin.mk_one, Fin.isValue, ↓reduceIte, Fin.reduceEq]
    have hRest : w 0 + w 2 + w 3 = 1 - w 1 := by linarith
    calc
      w 0 * zPerp + w 1 * zPar + w 2 * zPerp + w 3 * zPerp
          = w 1 * zPar + (w 0 + w 2 + w 3) * zPerp := by ring
      _ = w 1 * zPar + (1 - w 1) * zPerp := by rw [hRest]
  · simp only [Fin.reduceFinMk, Fin.isValue, ↓reduceIte, Fin.reduceEq]
    have hRest : w 0 + w 1 + w 3 = 1 - w 2 := by linarith
    calc
      w 0 * zPerp + w 1 * zPerp + w 2 * zPar + w 3 * zPerp
          = w 2 * zPar + (w 0 + w 1 + w 3) * zPerp := by ring
      _ = w 2 * zPar + (1 - w 2) * zPerp := by rw [hRest]
  · simp only [Fin.reduceFinMk, Fin.isValue, ↓reduceIte, Fin.reduceEq]
    have hRest : w 0 + w 1 + w 2 = 1 - w 3 := by linarith
    calc
      w 0 * zPerp + w 1 * zPerp + w 2 * zPerp + w 3 * zPar
          = w 3 * zPar + (w 0 + w 1 + w 2) * zPerp := by ring
      _ = w 3 * zPar + (1 - w 3) * zPerp := by rw [hRest]

/-- Headline Theorem 1 (`W(F_4)` 4-Axis Foliation Averaging and 3-Frame Triality Collapse):
    1. Fixed-clock `O_h x Z_t` slicing (`w = (1, 0, 0, 0)`) splits spatial vs temporal kinetic slopes
       by `zPerp - zPar` (nonzero whenever `zPar ≠ zPerp`).
    2. Uniform 4-axis foliation-free averaging (`w_α = 1 / 4`) eliminates dimension-4 splitting
       identically (`(zPar + 3 zPerp) / 4` along every axis), while any normalized biased weight
       vector `w` leaks exact linear splitting `(w ν - w μ) * (zPerp - zPar)`.
    3. Single-frame `I_4` splits equal-norm vectors `(2, 0, 0, 0)` and `(1, 1, 1, 1)` (`16 ≠ 4`),
       whereas both Hurwitz triality frames preserve `|k|^2` exactly and their 3-frame `W(F_4)`
       orbit sum collapses `I_4` identically to `(3 / 2) * |k|^4` for every `k : Fin 4 → ℝ`. -/
theorem thm_ffrd_wf4_axis_and_triality_cancellation :
    (∀ zPar zPerp : ℝ,
      let wOh : Fin 4 → ℝ := ![1, 0, 0, 0]
      ffrdWeightedKinetic wOh zPar zPerp 1 - ffrdWeightedKinetic wOh zPar zPerp 0 =
        zPerp - zPar) ∧
    (∀ zPar zPerp : ℝ, ∀ μ ν : Fin 4,
      let wUnif : Fin 4 → ℝ := fun _ => (1 / 4 : ℝ)
      ffrdWeightedKinetic wUnif zPar zPerp μ = (zPar + 3 * zPerp) / 4 ∧
      ffrdWeightedKinetic wUnif zPar zPerp μ - ffrdWeightedKinetic wUnif zPar zPerp ν = 0) ∧
    (∀ (w : Fin 4 → ℝ) (zPar zPerp : ℝ),
      (∑ α : Fin 4, w α = 1) →
      ∀ μ ν : Fin 4,
        ffrdWeightedKinetic w zPar zPerp μ - ffrdWeightedKinetic w zPar zPerp ν =
          (w ν - w μ) * (zPerp - zPar)) ∧
    (∀ k : Fin 4 → ℝ,
      ffrdNormSq (ffrdTrialityPos k) = ffrdNormSq k ∧
      ffrdNormSq (ffrdTrialityNeg k) = ffrdNormSq k ∧
      ffrdI4 k + ffrdI4 (ffrdTrialityPos k) + ffrdI4 (ffrdTrialityNeg k) =
        (3 / 2 : ℝ) * (ffrdNormSq k) ^ 2) ∧
    (let kAx : Fin 4 → ℝ := ![2, 0, 0, 0]
     let kDiag : Fin 4 → ℝ := ![1, 1, 1, 1]
     ffrdNormSq kAx = ffrdNormSq kDiag ∧
     ffrdI4 kAx = 16 ∧
     ffrdI4 kDiag = 4 ∧
     ffrdI4 kAx ≠ ffrdI4 kDiag) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro zPar zPerp wOh
    have hSum : ∑ α : Fin 4, wOh α = 1 := by
      rw [Fin.sum_univ_four]
      simp [wOh]
    rw [ffrd_weightedKinetic_eval wOh zPar zPerp hSum 1,
      ffrd_weightedKinetic_eval wOh zPar zPerp hSum 0]
    simp [wOh]
  · intro zPar zPerp μ ν wUnif
    have hSum : ∑ α : Fin 4, wUnif α = 1 := by
      rw [Fin.sum_univ_four]
      norm_num [wUnif]
    rw [ffrd_weightedKinetic_eval wUnif zPar zPerp hSum μ,
      ffrd_weightedKinetic_eval wUnif zPar zPerp hSum ν]
    simp only [wUnif]
    constructor
    · ring
    · ring
  · intro w zPar zPerp hSum μ ν
    rw [ffrd_weightedKinetic_eval w zPar zPerp hSum μ,
      ffrd_weightedKinetic_eval w zPar zPerp hSum ν]
    ring
  · intro k
    refine ⟨?_, ?_, ?_⟩
    · simp [ffrdNormSq, ffrdTrialityPos, Fin.sum_univ_four]
      ring
    · simp [ffrdNormSq, ffrdTrialityNeg, Fin.sum_univ_four]
      ring
    · simp [ffrdI4, ffrdNormSq, ffrdTrialityPos, ffrdTrialityNeg, Fin.sum_univ_four]
      ring
  · intro kAx kDiag
    have hN1 : ffrdNormSq kAx = 4 := by
      simp [ffrdNormSq, kAx, Fin.sum_univ_four]
      norm_num
    have hN2 : ffrdNormSq kDiag = 4 := by
      simp [ffrdNormSq, kDiag, Fin.sum_univ_four]
      norm_num
    have hI1 : ffrdI4 kAx = 16 := by
      simp [ffrdI4, kAx, Fin.sum_univ_four]
      norm_num
    have hI2 : ffrdI4 kDiag = 4 := by
      simp [ffrdI4, kDiag, Fin.sum_univ_four]
      norm_num
    refine ⟨by rw [hN1, hN2], hI1, hI2, ?_⟩
    rw [hI1, hI2]
    norm_num

/-! ## Section 2: Two-Flavor Tau-Decohered Leptogenesis M-Matrix and Sakharov Vanishing -/

/-- Exact 2-flavor `tau`-decohered washout coupling matrix `C = -A` (`10^9 < T < 10^12 GeV`). -/
noncomputable def ffrdWashoutC : Matrix (Fin 2) (Fin 2) ℝ :=
  ![![417 / 589, -120 / 589], ![-30 / 589, 390 / 589]]

/-- Exact inverse `C^{-1}` of the 2-flavor washout coupling matrix `C = -A`. -/
noncomputable def ffrdWashoutCInv : Matrix (Fin 2) (Fin 2) ℝ :=
  ![![13 / 9, 4 / 9], ![1 / 9, 139 / 90]]

/-- Single discrete relaxation step `y_{n+1} = M y_n + s` for a 2-flavor asymmetry vector. -/
def ffrdTwoFlavorStep (M : Matrix (Fin 2) (Fin 2) ℝ) (s : Fin 2 → ℝ)
    (y : Fin 2 → ℝ) : Fin 2 → ℝ :=
  fun i => (M *ᵥ y) i + s i

private theorem ffrd_sakharov_iter_zero (M : Matrix (Fin 2) (Fin 2) ℝ) (n : ℕ) :
    Vibe.iter (ffrdTwoFlavorStep M (fun _ => 0)) n (fun _ => 0) = (fun _ => 0) := by
  induction n with
  | zero => rfl
  | succ k ih =>
    simp only [Vibe.iter, ih]
    funext i
    simp [ffrdTwoFlavorStep, Matrix.mulVec, dotProduct]

/-- Headline Theorem 2 (Two-Flavor Leptogenesis M-Matrix Coercivity and Sakharov Zero-CP):
    1. The 2-flavor `tau`-decohered washout matrix `C = -A` has exact determinant `270 / 589 > 0`,
       trace `807 / 589 > 0`, exact two-sided inverse `C * C^{-1} = I` and `C^{-1} * C = I`, and
       strictly positive entries across all four slots of `C^{-1}`.
    2. For every 2-flavor asymmetry vector `(x, y) ∈ ℝ²`, the washout quadratic form is strictly
       coercive: `x (C_00 x + C_01 y) + y (C_10 x + C_11 y) ≥ (1 / 2) (x² + y²)`.
    3. For every linear discrete update matrix `M` and every step count `n : ℕ`, zero CP source
       (`ε_τ = ε_⊥ = 0`) leaves `(N_{Δ_τ}, N_{Δ_⊥}) = (0, 0)` identically via `Vibe.iter`,
       whereas opposite-sign CP asymmetries (`ε_τ + ε_⊥ = 0`, `ε_τ ≠ 0`) generate strictly nonzero
       baryon asymmetry whenever flavor washout efficiencies differ (`κ_τ ≠ κ_⊥`). -/
theorem thm_ffrd_two_flavor_boltzmann_matrix_and_sakharov :
    (ffrdWashoutC * ffrdWashoutCInv = 1 ∧
      ffrdWashoutCInv * ffrdWashoutC = 1 ∧
      ffrdWashoutC 0 0 * ffrdWashoutC 1 1 - ffrdWashoutC 0 1 * ffrdWashoutC 1 0 = 270 / 589 ∧
      ffrdWashoutC 0 0 + ffrdWashoutC 1 1 = 807 / 589 ∧
      ∀ i j : Fin 2, 0 < ffrdWashoutCInv i j) ∧
    (∀ x y : ℝ,
      (1 / 2 : ℝ) * (x ^ 2 + y ^ 2) ≤
        x * (ffrdWashoutC 0 0 * x + ffrdWashoutC 0 1 * y) +
        y * (ffrdWashoutC 1 0 * x + ffrdWashoutC 1 1 * y)) ∧
    (∀ (M : Matrix (Fin 2) (Fin 2) ℝ) (n : ℕ),
      Vibe.iter (ffrdTwoFlavorStep M (fun _ => 0)) n (fun _ => 0) = (fun _ => 0)) ∧
    (∀ eps kappaTau kappaPerp : ℝ,
      eps ≠ 0 → kappaTau ≠ kappaPerp →
      eps * kappaTau + (-eps) * kappaPerp ≠ 0) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · refine ⟨?_, ?_, ?_, ?_, ?_⟩
    · ext i j
      rw [Matrix.mul_apply, Fin.sum_univ_two]
      fin_cases i
      · fin_cases j
        · simp [ffrdWashoutC, ffrdWashoutCInv]
          norm_num
        · simp [ffrdWashoutC, ffrdWashoutCInv]
          norm_num
      · fin_cases j
        · simp [ffrdWashoutC, ffrdWashoutCInv]
          norm_num
        · simp [ffrdWashoutC, ffrdWashoutCInv]
          norm_num
    · ext i j
      rw [Matrix.mul_apply, Fin.sum_univ_two]
      fin_cases i
      · fin_cases j
        · simp [ffrdWashoutC, ffrdWashoutCInv]
          norm_num
        · simp [ffrdWashoutC, ffrdWashoutCInv]
          norm_num
      · fin_cases j
        · simp [ffrdWashoutC, ffrdWashoutCInv]
          norm_num
        · simp [ffrdWashoutC, ffrdWashoutCInv]
          norm_num
    · simp [ffrdWashoutC]
      norm_num
    · simp [ffrdWashoutC]
      norm_num
    · intro i j
      fin_cases i
      · fin_cases j
        · simp [ffrdWashoutCInv]
        · simp [ffrdWashoutCInv]
      · fin_cases j
        · simp [ffrdWashoutCInv]
        · simp [ffrdWashoutCInv]
  · intro x y
    simp only [ffrdWashoutC, Matrix.cons_val_zero, Matrix.cons_val_one]
    have hSq1 : 0 ≤ (245 * x - 150 * y) ^ 2 := sq_nonneg _
    have hSq2 : 0 ≤ y ^ 2 := sq_nonneg _
    nlinarith
  · intro M n
    exact ffrd_sakharov_iter_zero M n
  · intro eps kappaTau kappaPerp hEps hK hZero
    have hProd : eps * (kappaTau - kappaPerp) = 0 := by linarith
    rcases mul_eq_zero.mp hProd with hE | hDiff
    · exact hEps hE
    · exact hK (sub_eq_zero.mp hDiff)

/-! ## Section 3: Kept-Self Multi-Beat C-Odd Value-Arrow Cycle-Mean Persistence -/

/-- `T`-beat cycle mean `(1 / T) ∑_{t : Fin T} V t` of a real-valued beat observable. -/
noncomputable def ffrdCycleMean (T : ℕ) (V : Fin T → ℝ) : ℝ :=
  (∑ t : Fin T, V t) / (T : ℝ)

private theorem ffrd_geom_sum_id (r : ℝ) (n : ℕ) :
    (1 - r) * (∑ k ∈ Finset.range n, r ^ k) = 1 - r ^ n := by
  induction n with
  | zero =>
    simp
  | succ m ih =>
    rw [Finset.sum_range_succ, mul_add, ih]
    ring

private theorem ffrd_geom_sum_le_four_thirds (r : ℝ) (hr0 : 0 ≤ r) (hr4 : r ≤ 1 / 4) (n : ℕ) :
    ∑ k ∈ Finset.range n, r ^ k ≤ 4 / 3 := by
  have hId := ffrd_geom_sum_id r n
  have hPow : 0 ≤ r ^ n := pow_nonneg hr0 n
  have hOneSub : 3 / 4 ≤ 1 - r := by linarith
  have hProdLe : (1 - r) * (∑ k ∈ Finset.range n, r ^ k) ≤ 1 := by linarith
  have hSumNonneg : 0 ≤ ∑ k ∈ Finset.range n, r ^ k :=
    Finset.sum_nonneg (fun k _ => pow_nonneg hr0 k)
  nlinarith

/-- Headline Theorem 3 (Kept-Self `C`-Odd Value-Arrow Cycle-Mean Persistence):
    1. In `Vibe.Algebra.Eis`, the sixth-root `ODD` phase `ζ_6` is unitary
       (`conj ζ_6 * ζ_6 = 1`) and strictly `C`-odd (`conj ζ_6 ≠ ζ_6`).
    2. Negating every beat observable negates the `T`-beat cycle mean identically.
    3. Any actively kept trajectory satisfying `V t ≥ cMin * V0` on every beat maintains cycle mean
       `≥ cMin * V0` uniformly for all `T ≥ 1`.
    4. Conversely, any decaying bare-`U` transient flash with per-beat retention `r ∈ [0, 1/4]`
       obeys the universal `O(1 / T)` ceiling `ffrdCycleMean T (fun t => V0 * r ^ t.val) ≤ (4 / (3 T)) * V0`,
       so for every `T ≥ 20` and `V0 > 0` a `70%`-kept self beats the bare transient ceiling by
       strictly more than `10×`. -/
theorem thm_ffrd_kept_self_c_odd_cycle_mean_persistence :
    (Eis.mul (Eis.conj Eis.zeta6) Eis.zeta6 = Eis.one ∧
      Eis.conj Eis.zeta6 ≠ Eis.zeta6) ∧
    (∀ (T : ℕ) (V : Fin T → ℝ),
      ffrdCycleMean T (fun t => -V t) = -ffrdCycleMean T V) ∧
    (∀ (T : ℕ), 1 ≤ T → ∀ (cMin V0 : ℝ) (V : Fin T → ℝ),
      (∀ t : Fin T, cMin * V0 ≤ V t) →
      cMin * V0 ≤ ffrdCycleMean T V) ∧
    (∀ (T : ℕ), 1 ≤ T → ∀ (V0 r : ℝ),
      0 < V0 → 0 ≤ r → r ≤ 1 / 4 →
      ffrdCycleMean T (fun t => V0 * r ^ t.val) ≤ (4 / (3 * (T : ℝ))) * V0) ∧
    (∀ (T : ℕ) (V0 : ℝ),
      20 ≤ T → 0 < V0 →
      10 * ((4 / (3 * (T : ℝ))) * V0) < (7 / 10 : ℝ) * V0) := by
  refine ⟨⟨by decide, by decide⟩, ?_, ?_, ?_, ?_⟩
  · intro T V
    unfold ffrdCycleMean
    rw [Finset.sum_neg_distrib, neg_div]
  · intro T hT cMin V0 V hGe
    unfold ffrdCycleMean
    have hTPos : (0 : ℝ) < (T : ℝ) := by exact_mod_cast (Nat.lt_of_lt_of_le Nat.zero_lt_one hT)
    have hSumGe : ∑ _t : Fin T, cMin * V0 ≤ ∑ t : Fin T, V t :=
      Finset.sum_le_sum (fun t _ => hGe t)
    have hConst : (∑ _t : Fin T, cMin * V0) = (T : ℝ) * (cMin * V0) := by
      simp [Finset.sum_const, Finset.card_univ, Fintype.card_fin]
    rw [hConst] at hSumGe
    rw [le_div_iff₀ hTPos]
    linarith
  · intro T hT V0 r hV0 hr0 hr4
    unfold ffrdCycleMean
    have hTPos : (0 : ℝ) < (T : ℝ) := by exact_mod_cast (Nat.lt_of_lt_of_le Nat.zero_lt_one hT)
    have hSumEq : (∑ t : Fin T, V0 * r ^ t.val) = V0 * ∑ k ∈ Finset.range T, r ^ k := by
      rw [← Finset.mul_sum, Fin.sum_univ_eq_sum_range (fun k => r ^ k) T]
    rw [hSumEq]
    have hGeom : ∑ k ∈ Finset.range T, r ^ k ≤ 4 / 3 :=
      ffrd_geom_sum_le_four_thirds r hr0 hr4 T
    have hNum : V0 * ∑ k ∈ Finset.range T, r ^ k ≤ V0 * (4 / 3) :=
      mul_le_mul_of_nonneg_left hGeom (le_of_lt hV0)
    have hDiv : (V0 * ∑ k ∈ Finset.range T, r ^ k) / (T : ℝ) ≤ (V0 * (4 / 3)) / (T : ℝ) :=
      div_le_div_of_nonneg_right hNum (le_of_lt hTPos)
    have hRewrite : (V0 * (4 / 3)) / (T : ℝ) = (4 / (3 * (T : ℝ))) * V0 := by
      field_simp [ne_of_gt hTPos]
    linarith
  · intro T V0 hT20 hV0
    have hTReal : (20 : ℝ) ≤ (T : ℝ) := by exact_mod_cast hT20
    have hTPos : (0 : ℝ) < (T : ℝ) := by linarith
    have hFrac : 10 * (4 / (3 * (T : ℝ))) < 7 / 10 := by
      rw [show (10 : ℝ) * (4 / (3 * (T : ℝ))) = 40 / (3 * (T : ℝ)) by ring]
      rw [div_lt_iff₀ (by positivity)]
      linarith
    have hMul := mul_lt_mul_of_pos_right hFrac hV0
    linarith

/-! ## Section 4: Opposing-Sulcus Far-Field Cancellation vs Bipolar Intracranial sEEG Retention -/

/-- Headline Theorem 4 (Opposing-Sulcus Cancellation, Bipolar sEEG Retention, and Sample-Size Ratio):
    1. For opposing sulcal dipoles separated by `d > 0` observed at far-field scalp distance `R > 0`,
       the relative residual equals `d (2 R + d) / (R + d)^2` and satisfies the strict `O(d / R)`
       cancellation bound `≤ 2 d / R`.
    2. For a near-field intracranial contact at distance `r1 > 0` from wall 1 with `r1 < d`, the
       opposing-wall contribution is strictly suppressed below `1 / 4`, guaranteeing `> 75%` signal
       retention `1 - (r1 / (r1 + d))^2 > 3 / 4`.
    3. Comparing attenuated scalp effect `d0 / alpha` (`alpha > 1`) against retained intracranial
       effect `rho * d0` (`rho > 0`), the required statistical sample size scales quadratically as
       `N_scalp / N_seeg = (alpha * rho)^2 > rho^2`. -/
theorem thm_ffrd_bipolar_seeg_vs_opposing_sulcus_cancellation :
    (∀ R d : ℝ, 0 < R → 0 < d →
      (1 / R ^ 2 - 1 / (R + d) ^ 2) / (1 / R ^ 2) = (d * (2 * R + d)) / (R + d) ^ 2 ∧
      (d * (2 * R + d)) / (R + d) ^ 2 ≤ (2 * d) / R) ∧
    (∀ r1 d : ℝ, 0 < r1 → r1 < d →
      3 / 4 < 1 - (r1 / (r1 + d)) ^ 2) ∧
    (∀ d0 alpha rho : ℝ, 0 < d0 → 1 < alpha → 0 < rho →
      (1 / (d0 / alpha) ^ 2) / (1 / (rho * d0) ^ 2) = (alpha * rho) ^ 2 ∧
      rho ^ 2 < (alpha * rho) ^ 2) := by
  refine ⟨?_, ?_, ?_⟩
  · intro R d hR hd
    have hRNe : R ≠ 0 := ne_of_gt hR
    have hRdPos : 0 < R + d := by linarith
    have hRdNe : R + d ≠ 0 := ne_of_gt hRdPos
    constructor
    · field_simp [hRNe, hRdNe]
      ring
    · rw [div_le_div_iff₀ (pow_pos hRdPos 2) hR]
      have hDiff : (2 * d) * (R + d) ^ 2 - d * (2 * R + d) * R = 3 * d ^ 2 * R + 2 * d ^ 3 := by
        ring
      have hPos : 0 ≤ 3 * d ^ 2 * R + 2 * d ^ 3 := by positivity
      linarith
  · intro r1 d hr1 hLt
    have hdPos : 0 < d := by linarith
    have hSumPos : 0 < r1 + d := by linarith
    have hTwo : 2 * r1 < r1 + d := by linarith
    have hSq : (2 * r1) ^ 2 < (r1 + d) ^ 2 := by nlinarith
    have hFrac : (r1 / (r1 + d)) ^ 2 < 1 / 4 := by
      rw [div_pow, div_lt_iff₀ (pow_pos hSumPos 2)]
      linarith
    linarith
  · intro d0 alpha rho hd0 hAlpha hRho
    have hd0Ne : d0 ≠ 0 := ne_of_gt hd0
    have hAlphaPos : 0 < alpha := by linarith
    have hAlphaNe : alpha ≠ 0 := ne_of_gt hAlphaPos
    have hRhoNe : rho ≠ 0 := ne_of_gt hRho
    constructor
    · field_simp [hd0Ne, hAlphaNe, hRhoNe]
    · have hSqGt : 1 < alpha ^ 2 := by nlinarith
      have hRhoSqPos : 0 < rho ^ 2 := sq_pos_of_pos hRho
      nlinarith

end FoliationFreeQCAAndRealDataFrontiers
end Vibe

end
