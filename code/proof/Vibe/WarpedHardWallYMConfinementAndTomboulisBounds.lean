module

public import Mathlib.Analysis.SpecialFunctions.Log.Basic

import Mathlib.Analysis.Complex.ExponentialBounds
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Warped Hard-Wall Yang-Mills Confinement Bridge and Tomboulis Decimation Bounds

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) the exact `{3, 3, 3, 4, 3}` hyperbolic cell-step identity `cosh(2 * log φ) = 3 / 2` and warp
    contraction `w = φ⁻¹ ^ 2 = (3 - √5) / 2` with `0 < w < 1`, `w * (3 + √5) / 2 = 1`, strict
    exponential decay `w ^ (n + 1) < w ^ n`, and unconditional collapse of bare un-terminated
    warping `β₅(β_UV, n) = β_UV * φ⁻¹ ^ (2 * n + 1)` below any positive threshold, paired with the
    linearized discrete 1D warped Sturm-Liouville quadratic form on an arbitrary finite radial
    chain `Fin (N + 1)` showing an exact massless Neumann (`κ = 0`) constant zero mode versus
    explicit positive Hardy-Poincare spectral gap lower bounds for every externally supplied Robin
    (`κ > 0`) and Dirichlet (`ψ (Fin.last N) = 0`, `N ≥ 1`) IR wall,
(2) Osterwalder-Seiler strong-coupling gap formula positivity and strict anti-monotonicity for
    `Δ_OS(c_OS, β) = -log(c_OS * β)` taking `c_OS`, `β_OS`, and `β_BE` as external rational inputs,
    verifying at the `D_4` IR-brane coupling `β_IR = 1 / 2` and `c_OS = 1634 / 1000` that
    `Δ_OS > 1 / 5` with `β_IR = 1 / 2` lying above the elementary Bakry-Emery radius `3 / 16` and
    strictly below the cited multi-link strong-coupling radius `612 / 1000`, generalized
    `k`-plaquette closed-tube character gap bounds `tubeCharacterGap k u = -k * log u` taking `u`
    as an external input (proving `> 11` for the 4-plaquette `ℤ^4` tube at `0 < u ≤ 61 / 1000`,
    `> 21` for the 6-triangle `D_4` prism tube at `0 < u ≤ 29 / 1000`, and `> 7 / 2` per single
    `D_4` triangle), and the 1D geometric series majorant `polymerSeriesPartialSum a M` for an
    assumed contraction factor `a ∈ [0, 1)`,
(3) the pure planar decimation sub-step `planarDecimationCharStep q u = u ^ q` (`q ≥ 2`, e.g.,
    planar area factor `q = b^2 = 4`) and its iterated contraction to zero on `[0, 1)` **without**
    transverse bond-moving `B_ζ` (which moves character ratios upward toward `1` and distinguishes
    Abelian `U(1)` and 5D from 4D non-Abelian `SU(N)`), the stylized affine effective weak-coupling
    map `mkWeakCouplingStep ζ b Δ β = (ζ / b^2) * β - Δ` with exogenous shift `Δ > 0` separating
    4D (`ζ = 4, b = 2`) unconditional descent from the 5D (`ζ = 8, b = 2`) unstable fixed point
    `β_* = Δ` with escape to `+∞` for `β > Δ`, the Tomboulis `p`-interpolation transverse
    bond-moving exponent dichotomy (`ζ(1) / 4 = 1` versus `ζ(p) / 4 < 1` for `p > 1`), and
    unbounded super-linear divergence of `tomboulisRelativeObstruction (spread β) A c β` under the
    explicit hypotheses `δ * β ≤ spread β` and exponential string-tension ansatz `A * exp(-c * β)`.

Does not prove: Coupling of an interacting 5D-to-4D lattice Yang-Mills measure on `{3, 3, 3, 4, 3}` or dynamical derivation of the IR Robin/Dirichlet boundary stiffness `κ` from that measure, nor:
- Derivation of `c_OS`, `β_OS = 612 / 1000`, `β_BE = 3 / 16`, or single-plaquette character ratios
  `u` from 4D Haar integration or cluster expansions, nor bridging `osterwalderSeilerGap` or
  `tubeCharacterGap` to a 4D transfer-matrix spectrum inside this file.
- Lattice-animal entropy counting or Kotecky-Preiss convergence criteria behind
  `polymerSeriesPartialSum`.
- Full non-Abelian Peter-Weyl decimation on `L^1(G)` or transverse bond-moving `B_ζ` action on
  character ratios (`planarDecimationCharStep` models only `D_q`, and `mkWeakCouplingStep` is a
  stylized affine map with exogenous `Δ > 0`).
- Derivation of the linear spread lower bound `δ * β ≤ spread β` or exponential string-tension
  scaling `A * exp(-c * β)` from the 4D Yang-Mills partition function.
- Numerical two-loop radial ODE integration, Gauss-Legendre Peter-Weyl quadrature, finite-difference
  glueball mass ratios against quenched lattice QCD, non-perturbative construction of 4D continuum
  Yang-Mills QFT on flat `ℝ^4`, or simultaneous `p → 1+` and `β → ∞` control of the Tomboulis
  bond-moving remainder.

Headline theorems:
1. `Vibe.WarpedHardWallYMConfinementAndTomboulisBounds.thm_warped_hardwall_sturm_liouville_gap_vs_neumann_zero_mode`
2. `Vibe.WarpedHardWallYMConfinementAndTomboulisBounds.thm_osterwalder_seiler_ir_brane_gap_and_tube_confinement_bounds`
3. `Vibe.WarpedHardWallYMConfinementAndTomboulisBounds.thm_tomboulis_rp_block_spin_character_bounds_and_clay_remainder_obstruction`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace WarpedHardWallYMConfinementAndTomboulisBounds

open scoped BigOperators

/-! ## Section 1: Hyperbolic Warp Factor, Bare-Warping Collapse, and Discrete Sturm-Liouville Gap -/

/-- Exact golden ratio `φ = (1 + √5) / 2` governing the `{3, 3, 3, 4, 3}` radial hyperbolic cell
    step `d_cell = arccosh(3 / 2) = 2 ln φ`. -/
def goldenRatio : ℝ :=
  (1 + Real.sqrt 5) / 2

/-- Exact per-shell hyperbolic warp contraction factor `w = φ⁻¹ ^ 2` along the `{3, 3, 3, 4, 3}`
    radial ladder. -/
def warpFactor : ℝ :=
  goldenRatio⁻¹ ^ 2

/-- Bare un-terminated warped 5D coupling `β₅(β_UV, n) = β_UV * φ⁻¹ ^ (2 * n + 1)`. -/
def bareWarpedBeta (βUV : ℝ) (n : ℕ) : ℝ :=
  βUV * goldenRatio⁻¹ ^ (2 * n + 1)

/-- General discrete warped Sturm-Liouville radial quadratic form on a finite chain `Fin (N + 1)`
    with bond weights `p : Fin N → ℝ` and IR boundary stiffness `κ : ℝ`. -/
def radialQuadraticForm {N : ℕ} (p : Fin N → ℝ) (κ : ℝ) (ψ : Fin (N + 1) → ℝ) : ℝ :=
  (∑ k : Fin N, p k * (ψ k.succ - ψ k.castSucc) ^ 2) + κ * (ψ (Fin.last N)) ^ 2

/-- Positive-weight radial norm `M(r, ψ) = ∑ j, r j * (ψ j) ^ 2` on `Fin (N + 1)`. -/
def radialWeightedNorm {N : ℕ} (r : Fin (N + 1) → ℝ) (ψ : Fin (N + 1) → ℝ) : ℝ :=
  ∑ j : Fin (N + 1), r j * (ψ j) ^ 2

/-- Effective discrete radial resistance from shell `j` to the IR wall `Fin.last N` under bond
    weights `p` and IR wall stiffness `κ`. -/
def radialResistance {N : ℕ} (p : Fin N → ℝ) (κ : ℝ) (j : Fin (N + 1)) : ℝ :=
  κ⁻¹ + ∑ k ∈ Finset.univ.filter (fun k : Fin N => j.val ≤ k.val), (p k)⁻¹

/-- Discrete Hardy-Green trace `∑ j, r j * R(p, κ, j)` giving the inverse spectral gap lower bound
    on any finite radial chain `Fin (N + 1)`. -/
def radialHardyTrace {N : ℕ} (p : Fin N → ℝ) (r : Fin (N + 1) → ℝ) (κ : ℝ) : ℝ :=
  ∑ j : Fin (N + 1), r j * radialResistance p κ j

/-- Explicit analytical discrete Poincare-Hardy spectral gap lower bound
    `λ_min(p, r, κ) = (radialHardyTrace p r κ)⁻¹` for a Robin IR wall `κ > 0`. -/
def radialSpectralGapLowerBound {N : ℕ} (p : Fin N → ℝ) (r : Fin (N + 1) → ℝ) (κ : ℝ) : ℝ :=
  (radialHardyTrace p r κ)⁻¹

/-- Pure Dirichlet (`ψ (Fin.last N) = 0`) discrete Hardy trace on `Fin (N + 1)`. -/
def radialDirichletTrace {N : ℕ} (p : Fin N → ℝ) (r : Fin (N + 1) → ℝ) : ℝ :=
  ∑ j : Fin (N + 1),
    r j * ∑ k ∈ Finset.univ.filter (fun k : Fin N => j.val ≤ k.val), (p k)⁻¹

/-- Explicit analytical spectral gap lower bound for a pure Dirichlet IR wall on `Fin (N + 1)`. -/
def radialDirichletGapLowerBound {N : ℕ} (p : Fin N → ℝ) (r : Fin (N + 1) → ℝ) : ℝ :=
  (radialDirichletTrace p r)⁻¹

private lemma sqrt5_bounds : (2 : ℝ) < Real.sqrt 5 ∧ Real.sqrt 5 < 3 := by
  constructor
  · have h4 : (2 : ℝ) ^ 2 < 5 := by norm_num
    have hsq : Real.sqrt ((2 : ℝ) ^ 2) < Real.sqrt 5 :=
      Real.sqrt_lt_sqrt (by positivity) h4
    simpa [Real.sqrt_sq (by norm_num : (0 : ℝ) ≤ 2)] using hsq
  · have h9 : (5 : ℝ) < 3 ^ 2 := by norm_num
    have hsq : Real.sqrt 5 < Real.sqrt ((3 : ℝ) ^ 2) :=
      Real.sqrt_lt_sqrt (by norm_num) h9
    simpa [Real.sqrt_sq (by norm_num : (0 : ℝ) ≤ 3)] using hsq

private lemma goldenRatio_pos : 0 < goldenRatio := by
  unfold goldenRatio
  have h5 : (2 : ℝ) < Real.sqrt 5 := sqrt5_bounds.1
  linarith

private lemma goldenRatio_inv_eq : goldenRatio⁻¹ = (Real.sqrt 5 - 1) / 2 := by
  have hmul : goldenRatio * ((Real.sqrt 5 - 1) / 2) = 1 := by
    unfold goldenRatio
    have hsq : Real.sqrt 5 ^ 2 = 5 := Real.sq_sqrt (by norm_num)
    nlinarith [hsq]
  exact inv_eq_of_mul_eq_one_right hmul

private lemma warpFactor_properties :
    Real.cosh (2 * Real.log goldenRatio) = 3 / 2 ∧
    warpFactor = (3 - Real.sqrt 5) / 2 ∧
    0 < warpFactor ∧ warpFactor < 1 ∧
    warpFactor * ((3 + Real.sqrt 5) / 2) = 1 ∧
    (∀ n : ℕ, 0 < warpFactor ^ n ∧ warpFactor ^ (n + 1) < warpFactor ^ n) := by
  have hsq : Real.sqrt 5 ^ 2 = 5 := Real.sq_sqrt (by norm_num)
  have h5 := sqrt5_bounds
  have hw_eq : warpFactor = (3 - Real.sqrt 5) / 2 := by
    unfold warpFactor
    rw [goldenRatio_inv_eq]
    nlinarith [hsq]
  have hcosh : Real.cosh (2 * Real.log goldenRatio) = 3 / 2 := by
    rw [Real.cosh_eq]
    have hpos : 0 < goldenRatio := goldenRatio_pos
    have hexp1 : Real.exp (2 * Real.log goldenRatio) = goldenRatio ^ 2 := by
      rw [show (2 : ℝ) * Real.log goldenRatio = (2 : ℕ) * Real.log goldenRatio by norm_num,
        Real.exp_nat_mul, Real.exp_log hpos]
    have hexp2 : Real.exp (-(2 * Real.log goldenRatio)) = goldenRatio⁻¹ ^ 2 := by
      rw [Real.exp_neg, hexp1, inv_pow]
    have hphi2 : goldenRatio ^ 2 = (3 + Real.sqrt 5) / 2 := by
      unfold goldenRatio
      nlinarith [hsq]
    have hinv2 : goldenRatio⁻¹ ^ 2 = (3 - Real.sqrt 5) / 2 := hw_eq
    rw [hexp1, hexp2, hphi2, hinv2]
    ring
  have hw_pos : 0 < warpFactor := by
    rw [hw_eq]
    linarith [h5.2]
  have hw_lt_one : warpFactor < 1 := by
    rw [hw_eq]
    linarith [h5.1]
  have hw_mul : warpFactor * ((3 + Real.sqrt 5) / 2) = 1 := by
    rw [hw_eq]
    nlinarith [hsq]
  refine ⟨hcosh, hw_eq, hw_pos, hw_lt_one, hw_mul, ?_⟩
  intro n
  have hpow_pos : 0 < warpFactor ^ n := pow_pos hw_pos n
  refine ⟨hpow_pos, ?_⟩
  rw [pow_succ]
  nlinarith

private lemma bareWarpedBeta_collapse :
    ∀ βUV : ℝ, 0 < βUV → ∀ ε : ℝ, 0 < ε →
      ∃ N : ℕ, ∀ n : ℕ, N ≤ n → bareWarpedBeta βUV n < ε := by
  intro βUV hβ ε hε
  have hphi_inv_pos : 0 < goldenRatio⁻¹ := inv_pos.mpr goldenRatio_pos
  have hc_pos : 0 < βUV * goldenRatio⁻¹ := mul_pos hβ hphi_inv_pos
  have hw_pos : 0 < warpFactor := warpFactor_properties.2.2.1
  have hw_lt_one : warpFactor < 1 := warpFactor_properties.2.2.2.1
  have hδ : 0 < ε / (βUV * goldenRatio⁻¹) := div_pos hε hc_pos
  obtain ⟨N, hN⟩ := exists_pow_lt_of_lt_one hδ hw_lt_one
  refine ⟨N, ?_⟩
  intro n hn
  have hrew : bareWarpedBeta βUV n = (βUV * goldenRatio⁻¹) * warpFactor ^ n := by
    unfold bareWarpedBeta warpFactor
    rw [pow_succ, pow_mul]
    ring
  rw [hrew]
  have hmono : warpFactor ^ n ≤ warpFactor ^ N :=
    pow_le_pow_of_le_one (le_of_lt hw_pos) (le_of_lt hw_lt_one) hn
  have hlt : warpFactor ^ n < ε / (βUV * goldenRatio⁻¹) := lt_of_le_of_lt hmono hN
  calc
    βUV * goldenRatio⁻¹ * warpFactor ^ n
      < βUV * goldenRatio⁻¹ * (ε / (βUV * goldenRatio⁻¹)) :=
        mul_lt_mul_of_pos_left hlt hc_pos
    _ = ε := mul_div_cancel₀ ε (ne_of_gt hc_pos)

private lemma weighted_cauchy_schwarz {α : Type*} (S : Finset α) (a b : α → ℝ)
    (ha : ∀ i ∈ S, 0 < a i) :
    (∑ i ∈ S, b i) ^ 2 ≤ (∑ i ∈ S, (a i)⁻¹) * (∑ i ∈ S, a i * (b i) ^ 2) := by
  let w : α → ℝ := fun i => (a i)⁻¹
  let y : α → ℝ := fun i => a i * b i
  have hwy : ∀ i ∈ S, w i * y i = b i := by
    intro i hi
    have hne : a i ≠ 0 := ne_of_gt (ha i hi)
    dsimp [w, y]
    field_simp [hne]
  have hwy2 : ∀ i ∈ S, w i * (y i) ^ 2 = a i * (b i) ^ 2 := by
    intro i hi
    have hne : a i ≠ 0 := ne_of_gt (ha i hi)
    dsimp [w, y]
    field_simp [hne]
  have hnonneg : 0 ≤ ∑ i ∈ S, ∑ l ∈ S, w i * w l * (y i - y l) ^ 2 := by
    refine Finset.sum_nonneg ?_
    intro i hi
    refine Finset.sum_nonneg ?_
    intro l hl
    have hwi : 0 ≤ w i := le_of_lt (inv_pos.mpr (ha i hi))
    have hwl : 0 ≤ w l := le_of_lt (inv_pos.mpr (ha l hl))
    positivity
  have hexpand :
      (∑ i ∈ S, ∑ l ∈ S, w i * w l * (y i - y l) ^ 2) =
        2 * ((∑ i ∈ S, w i) * (∑ i ∈ S, w i * (y i) ^ 2) - (∑ i ∈ S, w i * y i) ^ 2) := by
    have hterm :
        ∀ i l : α,
          w i * w l * (y i - y l) ^ 2 =
            ((w i * (y i) ^ 2) * w l + w i * (w l * (y l) ^ 2)) -
              2 * ((w i * y i) * (w l * y l)) := by
      intro i l
      ring
    simp_rw [hterm, Finset.sum_sub_distrib, Finset.sum_add_distrib,
      ← Finset.mul_sum, ← Finset.sum_mul]
    ring
  have hineq : (∑ i ∈ S, w i * y i) ^ 2 ≤ (∑ i ∈ S, w i) * (∑ i ∈ S, w i * (y i) ^ 2) := by
    linarith [hnonneg, hexpand]
  have hs1 : (∑ i ∈ S, w i * y i) = ∑ i ∈ S, b i := Finset.sum_congr rfl hwy
  have hs2 : (∑ i ∈ S, w i * (y i) ^ 2) = ∑ i ∈ S, a i * (b i) ^ 2 :=
    Finset.sum_congr rfl hwy2
  rw [hs1, hs2] at hineq
  exact hineq

private lemma two_term_weighted_cs (A B x y : ℝ) (hA : 0 < A) (hB : 0 < B) :
    (x - y) ^ 2 ≤ (A + B) * (x ^ 2 / A + y ^ 2 / B) := by
  have hdiff :
      (A + B) * (x ^ 2 / A + y ^ 2 / B) - (x - y) ^ 2 = (B * x + A * y) ^ 2 / (A * B) := by
    have hAne : A ≠ 0 := ne_of_gt hA
    have hBne : B ≠ 0 := ne_of_gt hB
    field_simp [hAne, hBne]
    ring
  have hpos : 0 ≤ (B * x + A * y) ^ 2 / (A * B) := by positivity
  linarith

private lemma sum_ico_telescoping (f : ℕ → ℝ) :
    ∀ (a b : ℕ), a ≤ b → ∑ k ∈ Finset.Ico a b, (f (k + 1) - f k) = f b - f a := by
  intro a b hab
  induction b with
  | zero =>
    have ha : a = 0 := Nat.eq_zero_of_le_zero hab
    subst ha
    simp
  | succ b ih =>
    rcases Nat.eq_or_lt_of_le hab with rfl | hlt
    · simp
    · have hle : a ≤ b := Nat.le_of_lt_succ hlt
      rw [Finset.sum_Ico_succ_top hle, ih hle]
      ring

private lemma radial_telescoping {N : ℕ} (ψ : Fin (N + 1) → ℝ) (j : Fin (N + 1)) :
    ψ (Fin.last N) - ψ j =
      ∑ k ∈ Finset.univ.filter (fun k : Fin N => j.val ≤ k.val),
        (ψ k.succ - ψ k.castSucc) := by
  let f : ℕ → ℝ := fun m => if h : m < N + 1 then ψ ⟨m, h⟩ else 0
  have hbij :
      (∑ k ∈ Finset.univ.filter (fun k : Fin N => j.val ≤ k.val),
        (ψ k.succ - ψ k.castSucc)) =
        ∑ m ∈ Finset.Ico j.val N, (f (m + 1) - f m) := by
    refine Finset.sum_bij (fun k _ => k.val) ?_ ?_ ?_ ?_
    · intro k hk
      simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hk
      exact Finset.mem_Ico.mpr ⟨hk, k.isLt⟩
    · intro k1 _ k2 _ h
      exact Fin.ext h
    · intro m hm
      rw [Finset.mem_Ico] at hm
      refine ⟨⟨m, hm.2⟩, ?_, rfl⟩
      simp [hm.1]
    · intro k _
      have h1 : k.val + 1 < N + 1 := Nat.succ_lt_succ k.isLt
      have h0 : k.val < N + 1 := Nat.lt_trans k.isLt (Nat.lt_succ_self N)
      simp only [f, dite_eq_left h1, dite_eq_left h0]
      rfl
  rw [hbij, sum_ico_telescoping f j.val N (Nat.le_of_lt_succ j.isLt)]
  have hN : N < N + 1 := Nat.lt_succ_self N
  have hj : j.val < N + 1 := j.isLt
  simp only [f, dite_eq_left hN, dite_eq_left hj]
  rfl

private lemma radial_pointwise_robin_bound {N : ℕ} (p : Fin N → ℝ) (κ : ℝ)
    (hp : ∀ k : Fin N, 0 < p k) (hκ : 0 < κ) (ψ : Fin (N + 1) → ℝ) (j : Fin (N + 1)) :
    (ψ j) ^ 2 ≤ radialResistance p κ j * radialQuadraticForm p κ ψ := by
  let S : Finset (Fin N) := Finset.univ.filter (fun k : Fin N => j.val ≤ k.val)
  let d : Fin N → ℝ := fun k => ψ k.succ - ψ k.castSucc
  have htele : ψ j = ψ (Fin.last N) - ∑ k ∈ S, d k := by
    have ht := radial_telescoping ψ j
    dsimp [S, d]
    linarith
  have hsum_nonneg : 0 ≤ ∑ k : Fin N, p k * (d k) ^ 2 := by
    refine Finset.sum_nonneg ?_
    intro k _
    have hpk : 0 ≤ p k := le_of_lt (hp k)
    positivity
  have hS_le : (∑ k ∈ S, p k * (d k) ^ 2) ≤ ∑ k : Fin N, p k * (d k) ^ 2 := by
    refine Finset.sum_le_univ_sum_of_nonneg ?_
    intro k
    have hpk : 0 ≤ p k := le_of_lt (hp k)
    positivity
  by_cases hS : S.Nonempty
  · let A : ℝ := κ⁻¹
    let B : ℝ := ∑ k ∈ S, (p k)⁻¹
    have hA : 0 < A := inv_pos.mpr hκ
    have hB : 0 < B := by
      refine Finset.sum_pos ?_ hS
      intro k _
      exact inv_pos.mpr (hp k)
    have hcsS : (∑ k ∈ S, d k) ^ 2 ≤ B * ∑ k ∈ S, p k * (d k) ^ 2 :=
      weighted_cauchy_schwarz S p d (fun k _ => hp k)
    have hdivB : (∑ k ∈ S, d k) ^ 2 / B ≤ ∑ k ∈ S, p k * (d k) ^ 2 :=
      (div_le_iff₀ hB).mpr (by linarith)
    have hdivA : (ψ (Fin.last N)) ^ 2 / A = κ * (ψ (Fin.last N)) ^ 2 := by
      dsimp [A]
      rw [div_inv_eq_mul, mul_comm]
    have h2 := two_term_weighted_cs A B (ψ (Fin.last N)) (∑ k ∈ S, d k) hA hB
    rw [htele]
    have hAB_pos : 0 ≤ A + B := le_of_lt (add_pos hA hB)
    have hR : radialResistance p κ j = A + B := rfl
    have hQ : radialQuadraticForm p κ ψ =
        (∑ k : Fin N, p k * (d k) ^ 2) + κ * (ψ (Fin.last N)) ^ 2 := rfl
    rw [hR, hQ]
    calc
      (ψ (Fin.last N) - ∑ k ∈ S, d k) ^ 2
        ≤ (A + B) * ((ψ (Fin.last N)) ^ 2 / A + (∑ k ∈ S, d k) ^ 2 / B) := h2
      _ ≤ (A + B) * ((∑ k : Fin N, p k * (d k) ^ 2) + κ * (ψ (Fin.last N)) ^ 2) := by
          refine mul_le_mul_of_nonneg_left ?_ hAB_pos
          linarith [hdivA, hdivB, hS_le]
  · rw [Finset.not_nonempty_iff_eq_empty] at hS
    have hsum0 : ∑ k ∈ S, d k = 0 := by simp [hS]
    have hB0 : ∑ k ∈ S, (p k)⁻¹ = 0 := by simp [hS]
    have hψ : ψ j = ψ (Fin.last N) := by linarith
    have hR : radialResistance p κ j = κ⁻¹ := by
      unfold radialResistance
      change κ⁻¹ + ∑ k ∈ S, (p k)⁻¹ = κ⁻¹
      rw [hB0, add_zero]
    rw [hψ, hR]
    have hκinv : 0 < κ⁻¹ := inv_pos.mpr hκ
    have hQ : radialQuadraticForm p κ ψ =
        (∑ k : Fin N, p k * (d k) ^ 2) + κ * (ψ (Fin.last N)) ^ 2 := rfl
    rw [hQ]
    have hmul : κ⁻¹ * (κ * (ψ (Fin.last N)) ^ 2) = (ψ (Fin.last N)) ^ 2 := by
      have hκne : κ ≠ 0 := ne_of_gt hκ
      field_simp [hκne]
    nlinarith [hsum_nonneg, hκinv, hmul]

private lemma radial_neumann_zero_mode (N : ℕ) (p : Fin N → ℝ) (r : Fin (N + 1) → ℝ)
    (hr : ∀ j : Fin (N + 1), 0 < r j) :
    radialQuadraticForm p 0 (fun _ => 1) = 0 ∧
    0 < radialWeightedNorm r (fun _ => 1) := by
  constructor
  · unfold radialQuadraticForm
    simp
  · unfold radialWeightedNorm
    refine Finset.sum_pos ?_ Finset.univ_nonempty
    intro j _
    simpa using hr j

private lemma radial_robin_spectral_gap (N : ℕ) (p : Fin N → ℝ) (r : Fin (N + 1) → ℝ) (κ : ℝ)
    (hp : ∀ k : Fin N, 0 < p k) (hr : ∀ j : Fin (N + 1), 0 < r j) (hκ : 0 < κ) :
    0 < radialSpectralGapLowerBound p r κ ∧
    (∀ ψ : Fin (N + 1) → ℝ,
      radialSpectralGapLowerBound p r κ * radialWeightedNorm r ψ ≤
        radialQuadraticForm p κ ψ) ∧
    (∀ ψ : Fin (N + 1) → ℝ, radialQuadraticForm p κ ψ = 0 ↔ ψ = 0) := by
  have hT_pos : 0 < radialHardyTrace p r κ := by
    unfold radialHardyTrace
    refine Finset.sum_pos ?_ Finset.univ_nonempty
    intro j _
    have hRj : 0 < radialResistance p κ j := by
      unfold radialResistance
      have h1 : 0 < κ⁻¹ := inv_pos.mpr hκ
      have h2 :
          0 ≤ ∑ k ∈ Finset.univ.filter (fun k : Fin N => j.val ≤ k.val), (p k)⁻¹ := by
        refine Finset.sum_nonneg ?_
        intro k _
        exact le_of_lt (inv_pos.mpr (hp k))
      linarith
    exact mul_pos (hr j) hRj
  have hlam_pos : 0 < radialSpectralGapLowerBound p r κ := inv_pos.mpr hT_pos
  have hbound :
      ∀ ψ : Fin (N + 1) → ℝ,
        radialSpectralGapLowerBound p r κ * radialWeightedNorm r ψ ≤
          radialQuadraticForm p κ ψ := by
    intro ψ
    have hM_le : radialWeightedNorm r ψ ≤ radialHardyTrace p r κ * radialQuadraticForm p κ ψ := by
      unfold radialWeightedNorm radialHardyTrace
      rw [Finset.sum_mul]
      refine Finset.sum_le_sum ?_
      intro j _
      rw [mul_assoc]
      exact mul_le_mul_of_nonneg_left
        (radial_pointwise_robin_bound p κ hp hκ ψ j) (le_of_lt (hr j))
    unfold radialSpectralGapLowerBound
    have hTne : radialHardyTrace p r κ ≠ 0 := ne_of_gt hT_pos
    calc
      (radialHardyTrace p r κ)⁻¹ * radialWeightedNorm r ψ
        ≤ (radialHardyTrace p r κ)⁻¹ *
            (radialHardyTrace p r κ * radialQuadraticForm p κ ψ) :=
          mul_le_mul_of_nonneg_left hM_le (le_of_lt hlam_pos)
      _ = radialQuadraticForm p κ ψ := by
          field_simp [hTne]
  refine ⟨hlam_pos, hbound, ?_⟩
  intro ψ
  constructor
  · intro hQ0
    have hM_nonneg : 0 ≤ radialWeightedNorm r ψ := by
      unfold radialWeightedNorm
      refine Finset.sum_nonneg ?_
      intro j _
      have hrj : 0 ≤ r j := le_of_lt (hr j)
      positivity
    have hle : radialSpectralGapLowerBound p r κ * radialWeightedNorm r ψ ≤ 0 := by
      simpa [hQ0] using hbound ψ
    have hM0 : radialWeightedNorm r ψ = 0 := by nlinarith
    have hall : ∀ j ∈ (Finset.univ : Finset (Fin (N + 1))), r j * (ψ j) ^ 2 = 0 :=
      (Finset.sum_eq_zero_iff_of_nonneg (fun j _ => by
        have hrj : 0 ≤ r j := le_of_lt (hr j)
        positivity)).mp hM0
    funext j
    have hj := hall j (Finset.mem_univ j)
    have hsq : (ψ j) ^ 2 = 0 := (mul_eq_zero.mp hj).resolve_left (ne_of_gt (hr j))
    exact sq_eq_zero_iff.mp hsq
  · intro hψ0
    subst hψ0
    unfold radialQuadraticForm
    simp

private lemma radial_dirichlet_spectral_gap (N : ℕ) (p : Fin N → ℝ) (r : Fin (N + 1) → ℝ)
    (hN : 0 < N) (hp : ∀ k : Fin N, 0 < p k) (hr : ∀ j : Fin (N + 1), 0 < r j) :
    0 < radialDirichletGapLowerBound p r ∧
    (∀ ψ : Fin (N + 1) → ℝ, ψ (Fin.last N) = 0 →
      radialDirichletGapLowerBound p r * radialWeightedNorm r ψ ≤
        radialQuadraticForm p 0 ψ) ∧
    (∀ ψ : Fin (N + 1) → ℝ, ψ (Fin.last N) = 0 →
      (radialQuadraticForm p 0 ψ = 0 ↔ ψ = 0)) := by
  have hT_pos : 0 < radialDirichletTrace p r := by
    unfold radialDirichletTrace
    let j0 : Fin (N + 1) := ⟨0, Nat.succ_pos N⟩
    let k0 : Fin N := ⟨0, hN⟩
    have hterm_nonneg : ∀ j ∈ (Finset.univ : Finset (Fin (N + 1))),
        0 ≤ r j * ∑ k ∈ Finset.univ.filter (fun k : Fin N => j.val ≤ k.val), (p k)⁻¹ := by
      intro j _
      refine mul_nonneg (le_of_lt (hr j)) ?_
      refine Finset.sum_nonneg ?_
      intro k _
      exact le_of_lt (inv_pos.mpr (hp k))
    have hk0_mem : k0 ∈ Finset.univ.filter (fun k : Fin N => j0.val ≤ k.val) := by
      simp [j0, k0]
    have hinner_pos :
        0 < ∑ k ∈ Finset.univ.filter (fun k : Fin N => j0.val ≤ k.val), (p k)⁻¹ := by
      refine Finset.sum_pos ?_ ⟨k0, hk0_mem⟩
      intro k _
      exact inv_pos.mpr (hp k)
    have hj0_pos :
        0 < r j0 * ∑ k ∈ Finset.univ.filter (fun k : Fin N => j0.val ≤ k.val), (p k)⁻¹ :=
      mul_pos (hr j0) hinner_pos
    exact lt_of_lt_of_le hj0_pos
      (Finset.single_le_sum hterm_nonneg (Finset.mem_univ j0))
  have hlam_pos : 0 < radialDirichletGapLowerBound p r := inv_pos.mpr hT_pos
  have hbound :
      ∀ ψ : Fin (N + 1) → ℝ, ψ (Fin.last N) = 0 →
        radialDirichletGapLowerBound p r * radialWeightedNorm r ψ ≤
          radialQuadraticForm p 0 ψ := by
    intro ψ hlast
    have hpt : ∀ j : Fin (N + 1),
        (ψ j) ^ 2 ≤
          (∑ k ∈ Finset.univ.filter (fun k : Fin N => j.val ≤ k.val), (p k)⁻¹) *
            radialQuadraticForm p 0 ψ := by
      intro j
      let S : Finset (Fin N) := Finset.univ.filter (fun k : Fin N => j.val ≤ k.val)
      let d : Fin N → ℝ := fun k => ψ k.succ - ψ k.castSucc
      have htele : ψ j = -(∑ k ∈ S, d k) := by
        have ht := radial_telescoping ψ j
        dsimp [S, d]
        linarith
      have hcs : (∑ k ∈ S, d k) ^ 2 ≤ (∑ k ∈ S, (p k)⁻¹) * ∑ k ∈ S, p k * (d k) ^ 2 :=
        weighted_cauchy_schwarz S p d (fun k _ => hp k)
      have hS_le : (∑ k ∈ S, p k * (d k) ^ 2) ≤ radialQuadraticForm p 0 ψ := by
        unfold radialQuadraticForm
        simp only [zero_mul, add_zero]
        refine Finset.sum_le_univ_sum_of_nonneg ?_
        intro k
        have hpk : 0 ≤ p k := le_of_lt (hp k)
        positivity
      have hB_nonneg : 0 ≤ ∑ k ∈ S, (p k)⁻¹ := by
        refine Finset.sum_nonneg ?_
        intro k _
        exact le_of_lt (inv_pos.mpr (hp k))
      calc
        (ψ j) ^ 2 = (∑ k ∈ S, d k) ^ 2 := by rw [htele, neg_sq]
        _ ≤ (∑ k ∈ S, (p k)⁻¹) * ∑ k ∈ S, p k * (d k) ^ 2 := hcs
        _ ≤ (∑ k ∈ S, (p k)⁻¹) * radialQuadraticForm p 0 ψ :=
            mul_le_mul_of_nonneg_left hS_le hB_nonneg
    have hM_le :
        radialWeightedNorm r ψ ≤ radialDirichletTrace p r * radialQuadraticForm p 0 ψ := by
      unfold radialWeightedNorm radialDirichletTrace
      rw [Finset.sum_mul]
      refine Finset.sum_le_sum ?_
      intro j _
      rw [mul_assoc]
      exact mul_le_mul_of_nonneg_left (hpt j) (le_of_lt (hr j))
    unfold radialDirichletGapLowerBound
    have hTne : radialDirichletTrace p r ≠ 0 := ne_of_gt hT_pos
    calc
      (radialDirichletTrace p r)⁻¹ * radialWeightedNorm r ψ
        ≤ (radialDirichletTrace p r)⁻¹ *
            (radialDirichletTrace p r * radialQuadraticForm p 0 ψ) :=
          mul_le_mul_of_nonneg_left hM_le (le_of_lt hlam_pos)
      _ = radialQuadraticForm p 0 ψ := by field_simp [hTne]
  refine ⟨hlam_pos, hbound, ?_⟩
  intro ψ hlast
  constructor
  · intro hQ0
    have hM_nonneg : 0 ≤ radialWeightedNorm r ψ := by
      unfold radialWeightedNorm
      refine Finset.sum_nonneg ?_
      intro j _
      have hrj : 0 ≤ r j := le_of_lt (hr j)
      positivity
    have hle : radialDirichletGapLowerBound p r * radialWeightedNorm r ψ ≤ 0 := by
      simpa [hQ0] using hbound ψ hlast
    have hM0 : radialWeightedNorm r ψ = 0 := by nlinarith
    have hall : ∀ j ∈ (Finset.univ : Finset (Fin (N + 1))), r j * (ψ j) ^ 2 = 0 :=
      (Finset.sum_eq_zero_iff_of_nonneg (fun j _ => by
        have hrj : 0 ≤ r j := le_of_lt (hr j)
        positivity)).mp hM0
    funext j
    have hj := hall j (Finset.mem_univ j)
    have hsq : (ψ j) ^ 2 = 0 := (mul_eq_zero.mp hj).resolve_left (ne_of_gt (hr j))
    exact sq_eq_zero_iff.mp hsq
  · intro hψ0
    subst hψ0
    unfold radialQuadraticForm
    simp

/-- **Headline Theorem 1 (Warped Hard-Wall Sturm-Liouville Gap vs Neumann Zero Mode):**
    Establishes the exact `{3, 3, 3, 4, 3}` cell-step identity `cosh(2 * log φ) = 3 / 2` and warp
    factor `w = (3 - √5) / 2 ∈ (0, 1)`, exponential collapse of bare un-terminated warping
    `β_UV * φ⁻¹ ^ (2 * n + 1)` into Haar disorder, the exact massless Neumann (`κ = 0`) constant
    zero mode on every finite radial chain `Fin (N + 1)`, and explicit strictly positive
    Hardy-Poincare spectral gap lower bounds for the linearized discrete 1D Sturm-Liouville
    operator eliminating the zero mode for every externally supplied Robin (`κ > 0`) and Dirichlet
    (`ψ (Fin.last N) = 0`, `N ≥ 1`) IR wall. -/
theorem thm_warped_hardwall_sturm_liouville_gap_vs_neumann_zero_mode :
    (Real.cosh (2 * Real.log goldenRatio) = 3 / 2 ∧
      warpFactor = (3 - Real.sqrt 5) / 2 ∧
      0 < warpFactor ∧ warpFactor < 1 ∧
      warpFactor * ((3 + Real.sqrt 5) / 2) = 1 ∧
      (∀ n : ℕ, 0 < warpFactor ^ n ∧ warpFactor ^ (n + 1) < warpFactor ^ n)) ∧
    (∀ βUV : ℝ, 0 < βUV → ∀ ε : ℝ, 0 < ε →
      ∃ N : ℕ, ∀ n : ℕ, N ≤ n → bareWarpedBeta βUV n < ε) ∧
    (∀ (N : ℕ) (p : Fin N → ℝ) (r : Fin (N + 1) → ℝ),
      (∀ j : Fin (N + 1), 0 < r j) →
      radialQuadraticForm p 0 (fun _ => 1) = 0 ∧
      0 < radialWeightedNorm r (fun _ => 1)) ∧
    (∀ (N : ℕ) (p : Fin N → ℝ) (r : Fin (N + 1) → ℝ) (κ : ℝ),
      (∀ k : Fin N, 0 < p k) →
      (∀ j : Fin (N + 1), 0 < r j) →
      0 < κ →
      0 < radialSpectralGapLowerBound p r κ ∧
      (∀ ψ : Fin (N + 1) → ℝ,
        radialSpectralGapLowerBound p r κ * radialWeightedNorm r ψ ≤
          radialQuadraticForm p κ ψ) ∧
      (∀ ψ : Fin (N + 1) → ℝ, radialQuadraticForm p κ ψ = 0 ↔ ψ = 0)) ∧
    (∀ (N : ℕ) (p : Fin N → ℝ) (r : Fin (N + 1) → ℝ),
      0 < N →
      (∀ k : Fin N, 0 < p k) →
      (∀ j : Fin (N + 1), 0 < r j) →
      0 < radialDirichletGapLowerBound p r ∧
      (∀ ψ : Fin (N + 1) → ℝ, ψ (Fin.last N) = 0 →
        radialDirichletGapLowerBound p r * radialWeightedNorm r ψ ≤
          radialQuadraticForm p 0 ψ) ∧
      (∀ ψ : Fin (N + 1) → ℝ, ψ (Fin.last N) = 0 →
        (radialQuadraticForm p 0 ψ = 0 ↔ ψ = 0))) :=
  ⟨warpFactor_properties,
   bareWarpedBeta_collapse,
   radial_neumann_zero_mode,
   radial_robin_spectral_gap,
   radial_dirichlet_spectral_gap⟩

/-! ## Section 2: Osterwalder-Seiler IR Brane Gap, Closed-Tube Bounds, and Polymer Contraction -/

/-- Osterwalder-Seiler strong-coupling gap formula `Δ_OS(c_OS, β) = -log(c_OS * β)` taking
    `c_OS` and `β` as external inputs (not derived from Haar integration in this file). -/
def osterwalderSeilerGap (cOS β : ℝ) : ℝ :=
  -Real.log (cOS * β)

/-- Leading `k`-plaquette closed-tube strong-coupling character gap formula
    `Δ_tube(k, u) = -k * log u` taking `u` as an external input (`k = 4` for a minimal `ℤ^4`
    square-plaquette tube, `k = 6` for a minimal `D_4` triangular-prism tube, `k = 1` per single
    plaquette). -/
def tubeCharacterGap (k : ℕ) (u : ℝ) : ℝ :=
  -(k : ℝ) * Real.log u

/-- Finite-volume 1D geometric series majorant `∑ k ∈ range M, a ^ k` for an assumed contraction
    factor `a ∈ [0, 1)` (without lattice-animal entropy counting or Kotecky-Preiss criteria). -/
def polymerSeriesPartialSum (a : ℝ) (M : ℕ) : ℝ :=
  ∑ k ∈ Finset.range M, a ^ k

private lemma exp_one_fifth_lt : Real.exp (1 / 5) < 1000 / 817 := by
  have hb := Real.exp_bound (x := (1 : ℝ) / 5) (n := 3)
    (by norm_num) (by norm_num)
  rw [Finset.sum_range_succ, Finset.sum_range_succ, Finset.sum_range_succ,
    Finset.sum_range_zero] at hb
  have habs := (abs_le.mp hb).2
  norm_num [Nat.factorial] at habs
  linarith

private lemma exp_one_half_lt : Real.exp (1 / 2) < 33 / 20 := by
  have hb := Real.exp_bound (x := (1 : ℝ) / 2) (n := 4)
    (by norm_num) (by norm_num)
  rw [Finset.sum_range_succ, Finset.sum_range_succ, Finset.sum_range_succ,
    Finset.sum_range_succ, Finset.sum_range_zero] at hb
  have habs := (abs_le.mp hb).2
  norm_num [Nat.factorial] at habs
  linarith

private lemma exp_eleven_sixteenths_lt : Real.exp (11 / 16) < 2 := by
  have hb := Real.exp_bound (x := (11 : ℝ) / 16) (n := 5)
    (by norm_num) (by norm_num)
  rw [Finset.sum_range_succ, Finset.sum_range_succ, Finset.sum_range_succ,
    Finset.sum_range_succ, Finset.sum_range_succ, Finset.sum_range_zero] at hb
  have habs := (abs_le.mp hb).2
  norm_num [Nat.factorial] at habs
  linarith

private lemma exp_eleven_quarters_lt : Real.exp (11 / 4) < 1000 / 61 := by
  have hpow : Real.exp (11 / 4) = Real.exp (11 / 16) ^ 4 := by
    rw [← Real.exp_nat_mul]
    norm_num
  rw [hpow]
  have h1 : Real.exp (11 / 16) ^ 4 < (2 : ℝ) ^ 4 :=
    pow_lt_pow_left₀ exp_eleven_sixteenths_lt (le_of_lt (Real.exp_pos _)) (by norm_num)
  have h2 : (2 : ℝ) ^ 4 < 1000 / 61 := by norm_num
  exact lt_trans h1 h2

private lemma exp_seven_halves_lt : Real.exp (7 / 2) < 1000 / 29 := by
  have hpow : Real.exp (7 / 2) = Real.exp (1 / 2) ^ 7 := by
    rw [← Real.exp_nat_mul]
    norm_num
  rw [hpow]
  have h1 : Real.exp (1 / 2) ^ 7 < (33 / 20 : ℝ) ^ 7 :=
    pow_lt_pow_left₀ exp_one_half_lt (le_of_lt (Real.exp_pos _)) (by norm_num)
  have h2 : (33 / 20 : ℝ) ^ 7 < 1000 / 29 := by norm_num
  exact lt_trans h1 h2

private lemma os_gap_pos :
    ∀ cOS β : ℝ, 0 < cOS * β → cOS * β < 1 → 0 < osterwalderSeilerGap cOS β := by
  intro cOS β hpos hlt
  unfold osterwalderSeilerGap
  have hlog : Real.log (cOS * β) < 0 := Real.log_neg hpos hlt
  linarith

private lemma os_gap_antitone :
    ∀ cOS β1 β2 : ℝ, 0 < cOS → 0 < β1 → β1 < β2 →
      osterwalderSeilerGap cOS β2 < osterwalderSeilerGap cOS β1 := by
  intro cOS β1 β2 hc hβ1 hlt
  unfold osterwalderSeilerGap
  have h1 : 0 < cOS * β1 := mul_pos hc hβ1
  have h2 : cOS * β1 < cOS * β2 := mul_lt_mul_of_pos_left hlt hc
  have hlog : Real.log (cOS * β1) < Real.log (cOS * β2) := Real.log_lt_log h1 h2
  linarith

private lemma os_certified_ir_brane_point :
    ((1634 : ℝ) / 1000) * (1 / 2) = 817 / 1000 ∧
    ((817 : ℝ) / 1000) < 1 ∧
    (1 : ℝ) / 5 < osterwalderSeilerGap (1634 / 1000) (1 / 2) ∧
    (9 : ℝ) / 48 = 3 / 16 ∧
    (3 : ℝ) / 16 < 1 / 2 ∧
    (1 : ℝ) / 2 < 612 / 1000 := by
  refine ⟨by norm_num, by norm_num, ?_, by norm_num, by norm_num, by norm_num⟩
  unfold osterwalderSeilerGap
  have hprod : ((1634 : ℝ) / 1000) * (1 / 2) = 817 / 1000 := by norm_num
  rw [hprod]
  have hexp : (817 : ℝ) / 1000 < Real.exp (-(1 / 5 : ℝ)) := by
    rw [Real.exp_neg]
    have hlt : Real.exp (1 / 5) < 1000 / 817 := exp_one_fifth_lt
    have hpos : 0 < Real.exp (1 / 5) := Real.exp_pos _
    have hinv : (1000 / 817 : ℝ)⁻¹ < (Real.exp (1 / 5))⁻¹ :=
      inv_strictAnti₀ hpos hlt
    have hnum : (1000 / 817 : ℝ)⁻¹ = 817 / 1000 := by norm_num
    linarith
  have hlog : Real.log (817 / 1000) < -(1 / 5 : ℝ) := by
    have := Real.log_lt_log (by norm_num : (0 : ℝ) < 817 / 1000) hexp
    rwa [Real.log_exp] at this
  linarith

private lemma tube_gap_pos :
    ∀ (k : ℕ) (u : ℝ), 0 < k → 0 < u → u < 1 → 0 < tubeCharacterGap k u := by
  intro k u hk hu hlt
  unfold tubeCharacterGap
  have hkpos : (0 : ℝ) < (k : ℝ) := Nat.cast_pos.mpr hk
  have hlog : Real.log u < 0 := Real.log_neg hu hlt
  nlinarith

private lemma tube_gap_antitone :
    ∀ (k : ℕ) (u1 u2 : ℝ), 0 < k → 0 < u1 → u1 < u2 →
      tubeCharacterGap k u2 < tubeCharacterGap k u1 := by
  intro k u1 u2 hk h1 hlt
  unfold tubeCharacterGap
  have hkpos : (0 : ℝ) < (k : ℝ) := Nat.cast_pos.mpr hk
  have hlog : Real.log u1 < Real.log u2 := Real.log_lt_log h1 hlt
  nlinarith

private lemma tube_gap_z4_matched_gt_eleven :
    ∀ u : ℝ, 0 < u → u ≤ 61 / 1000 → 11 < tubeCharacterGap 4 u := by
  intro u hu hle
  have h61 : 11 < tubeCharacterGap 4 (61 / 1000) := by
    unfold tubeCharacterGap
    have hexp : (61 : ℝ) / 1000 < Real.exp (-(11 / 4 : ℝ)) := by
      rw [Real.exp_neg]
      have hlt : Real.exp (11 / 4) < 1000 / 61 := exp_eleven_quarters_lt
      have hpos : 0 < Real.exp (11 / 4) := Real.exp_pos _
      have hinv : (1000 / 61 : ℝ)⁻¹ < (Real.exp (11 / 4))⁻¹ :=
        inv_strictAnti₀ hpos hlt
      have hnum : (1000 / 61 : ℝ)⁻¹ = 61 / 1000 := by norm_num
      linarith
    have hlog : Real.log (61 / 1000) < -(11 / 4 : ℝ) := by
      have := Real.log_lt_log (by norm_num : (0 : ℝ) < 61 / 1000) hexp
      rwa [Real.log_exp] at this
    push_cast
    linarith
  rcases eq_or_lt_of_le hle with rfl | hlt
  · exact h61
  · exact lt_trans h61 (tube_gap_antitone 4 u (61 / 1000) (by norm_num) hu hlt)

private lemma tube_gap_d4_prism_gt_twenty_one :
    ∀ u : ℝ, 0 < u → u ≤ 29 / 1000 →
      (7 : ℝ) / 2 < tubeCharacterGap 1 u ∧ 21 < tubeCharacterGap 6 u := by
  intro u hu hle
  have hlog29 : Real.log (29 / 1000) < -(7 / 2 : ℝ) := by
    have hexp : (29 : ℝ) / 1000 < Real.exp (-(7 / 2 : ℝ)) := by
      rw [Real.exp_neg]
      have hlt : Real.exp (7 / 2) < 1000 / 29 := exp_seven_halves_lt
      have hpos : 0 < Real.exp (7 / 2) := Real.exp_pos _
      have hinv : (1000 / 29 : ℝ)⁻¹ < (Real.exp (7 / 2))⁻¹ :=
        inv_strictAnti₀ hpos hlt
      have hnum : (1000 / 29 : ℝ)⁻¹ = 29 / 1000 := by norm_num
      linarith
    have := Real.log_lt_log (by norm_num : (0 : ℝ) < 29 / 1000) hexp
    rwa [Real.log_exp] at this
  have hlogu : Real.log u < -(7 / 2 : ℝ) := by
    rcases eq_or_lt_of_le hle with rfl | hlt
    · exact hlog29
    · exact lt_trans (Real.log_lt_log hu hlt) hlog29
  unfold tubeCharacterGap
  push_cast
  constructor <;> linarith

private lemma polymer_partial_sum_bounds :
    (∀ (a : ℝ) (M : ℕ), 0 ≤ a → a < 1 →
      polymerSeriesPartialSum a M = (1 - a ^ M) / (1 - a) ∧
      0 ≤ polymerSeriesPartialSum a M ∧
      polymerSeriesPartialSum a M ≤ 1 / (1 - a)) ∧
    (∀ (a : ℝ) (M : ℕ), 0 < a → a < 1 →
      polymerSeriesPartialSum a M < 1 / (1 - a)) ∧
    (∀ a : ℝ, 0 ≤ a → a < 1 → ∀ ε : ℝ, 0 < ε →
      ∃ M0 : ℕ, ∀ M : ℕ, M0 ≤ M →
        1 / (1 - a) - polymerSeriesPartialSum a M < ε) := by
  have hformula : ∀ (a : ℝ) (M : ℕ), a < 1 →
      polymerSeriesPartialSum a M = (1 - a ^ M) / (1 - a) := by
    intro a M ha1
    unfold polymerSeriesPartialSum
    have hne : a ≠ 1 := ne_of_lt ha1
    rw [geom_sum_eq hne]
    have h1 : a - 1 = -(1 - a) := by ring
    have h2 : a ^ M - 1 = -(1 - a ^ M) := by ring
    rw [h1, h2, neg_div_neg_eq]
  refine ⟨?_, ?_, ?_⟩
  · intro a M ha0 ha1
    have hf := hformula a M ha1
    refine ⟨hf, ?_, ?_⟩
    · unfold polymerSeriesPartialSum
      refine Finset.sum_nonneg ?_
      intro k _
      exact pow_nonneg ha0 k
    · rw [hf]
      have hden : 0 < 1 - a := by linarith
      have hpow : 0 ≤ a ^ M := pow_nonneg ha0 M
      exact div_le_div_of_nonneg_right (by linarith) (le_of_lt hden)
  · intro a M ha0 ha1
    rw [hformula a M ha1]
    have hden : 0 < 1 - a := by linarith
    have hpow : 0 < a ^ M := pow_pos ha0 M
    exact div_lt_div_of_pos_right (by linarith) hden
  · intro a ha0 ha1 ε hε
    have hden : 0 < 1 - a := by linarith
    have hδ : 0 < ε * (1 - a) := mul_pos hε hden
    obtain ⟨M0, hM0⟩ := exists_pow_lt_of_lt_one hδ ha1
    refine ⟨M0, ?_⟩
    intro M hM
    rw [hformula a M ha1]
    have hsub : 1 / (1 - a) - (1 - a ^ M) / (1 - a) = a ^ M / (1 - a) := by
      have hne : 1 - a ≠ 0 := ne_of_gt hden
      field_simp [hne]
      ring
    rw [hsub, div_lt_iff₀ hden]
    have hmono : a ^ M ≤ a ^ M0 := pow_le_pow_of_le_one ha0 (le_of_lt ha1) hM
    exact lt_of_le_of_lt hmono hM0

/-- **Headline Theorem 2 (Osterwalder-Seiler IR Brane Gap and Tube Confinement Bounds):**
    Proves strict positivity and anti-monotonicity of the Osterwalder-Seiler strong-coupling gap
    formula `Δ_OS(c_OS, β) = -log(c_OS * β)` for external rational inputs `c_OS, β`, verifies at
    the `D_4` IR-brane point `β_IR = 1 / 2`, `c_OS = 1634 / 1000` that `Δ_OS > 1 / 5` with
    `β_IR = 1 / 2` lying above the elementary Bakry-Emery radius `3 / 16` (`9 / 48`) and strictly
    below the cited multi-link strong-coupling radius `612 / 1000`, proves positivity,
    anti-monotonicity, and geometry-separated closed-tube bounds for `tubeCharacterGap k u = -k * log u`
    (`> 11` for the 4-plaquette `ℤ^4` tube at `0 < u ≤ 61 / 1000`, `> 21` for the 6-triangle `D_4`
    prism tube and `> 7 / 2` per single `D_4` triangle at `0 < u ≤ 29 / 1000`), and establishes
    the 1D geometric series majorant bounds and convergence for `polymerSeriesPartialSum a M` on
    `0 ≤ a < 1` (without deriving Haar cluster bounds, lattice-animal entropy, or a 4D
    transfer-matrix spectrum inside this file). -/
theorem thm_osterwalder_seiler_ir_brane_gap_and_tube_confinement_bounds :
    (∀ cOS β : ℝ, 0 < cOS * β → cOS * β < 1 → 0 < osterwalderSeilerGap cOS β) ∧
    (∀ cOS β1 β2 : ℝ, 0 < cOS → 0 < β1 → β1 < β2 →
      osterwalderSeilerGap cOS β2 < osterwalderSeilerGap cOS β1) ∧
    (((1634 : ℝ) / 1000) * (1 / 2) = 817 / 1000 ∧
      ((817 : ℝ) / 1000) < 1 ∧
      (1 : ℝ) / 5 < osterwalderSeilerGap (1634 / 1000) (1 / 2) ∧
      (9 : ℝ) / 48 = 3 / 16 ∧
      (3 : ℝ) / 16 < 1 / 2 ∧
      (1 : ℝ) / 2 < 612 / 1000) ∧
    (∀ (k : ℕ) (u : ℝ), 0 < k → 0 < u → u < 1 → 0 < tubeCharacterGap k u) ∧
    (∀ (k : ℕ) (u1 u2 : ℝ), 0 < k → 0 < u1 → u1 < u2 →
      tubeCharacterGap k u2 < tubeCharacterGap k u1) ∧
    (∀ u : ℝ, 0 < u → u ≤ 61 / 1000 → 11 < tubeCharacterGap 4 u) ∧
    (∀ u : ℝ, 0 < u → u ≤ 29 / 1000 →
      (7 : ℝ) / 2 < tubeCharacterGap 1 u ∧ 21 < tubeCharacterGap 6 u) ∧
    (∀ (a : ℝ) (M : ℕ), 0 ≤ a → a < 1 →
      polymerSeriesPartialSum a M = (1 - a ^ M) / (1 - a) ∧
      0 ≤ polymerSeriesPartialSum a M ∧
      polymerSeriesPartialSum a M ≤ 1 / (1 - a)) ∧
    (∀ (a : ℝ) (M : ℕ), 0 < a → a < 1 →
      polymerSeriesPartialSum a M < 1 / (1 - a)) ∧
    (∀ a : ℝ, 0 ≤ a → a < 1 → ∀ ε : ℝ, 0 < ε →
      ∃ M0 : ℕ, ∀ M : ℕ, M0 ≤ M →
        1 / (1 - a) - polymerSeriesPartialSum a M < ε) :=
  ⟨os_gap_pos,
   os_gap_antitone,
   os_certified_ir_brane_point,
   tube_gap_pos,
   tube_gap_antitone,
   tube_gap_z4_matched_gt_eleven,
   tube_gap_d4_prism_gt_twenty_one,
   polymer_partial_sum_bounds.1,
   polymer_partial_sum_bounds.2.1,
   polymer_partial_sum_bounds.2.2⟩

/-! ## Section 3: Pure Planar Decimation Sub-Step, Stylized MK Map, and Clay Remainder Obstruction -/

/-- Pure planar decimation sub-step `D_q : u ↦ u ^ q` (planar area factor `q = b^2`, e.g.,
    `q = 4` for scale `b = 2`), formalizing planar plaquette convolution alone **without**
    transverse bond-moving `B_ζ` (which moves character ratios upward toward `1` and separates
    Abelian `U(1)` and 5D from 4D non-Abelian `SU(N)`). -/
def planarDecimationCharStep (q : ℕ) (u : ℝ) : ℝ :=
  u ^ q

/-- `n`-step iterated pure planar decimation sub-step `u ↦ u ^ (q ^ n)` without transverse
    bond-moving `B_ζ`. -/
def planarDecimationCharIter (q n : ℕ) (u : ℝ) : ℝ :=
  u ^ (q ^ n)

/-- Stylized single-step weak-coupling affine Migdal-Kadanoff map
    `β ↦ (ζ / b^2) * β - Δ` with transverse bond-moving exponent `ζ`, scale `b`, and exogenous
    shift `Δ > 0` (not full non-Abelian Peter-Weyl decimation on `L^1(G)`). -/
def mkWeakCouplingStep (ζ b : ℕ) (Δ β : ℝ) : ℝ :=
  ((ζ : ℝ) / ((b : ℝ) ^ 2)) * β - Δ

/-- `k`-step iterated stylized affine Migdal-Kadanoff map. -/
def mkWeakCouplingIter (ζ b : ℕ) (Δ : ℝ) (k : ℕ) (β : ℝ) : ℝ :=
  (mkWeakCouplingStep ζ b Δ)^[k] β

/-- Tomboulis `p`-interpolation transverse bond-moving exponent `ζ(p) = 1 + 3 / p` in 4D (`b = 2`). -/
def tomboulisInterpExponent (p : ℝ) : ℝ :=
  1 + 3 / p

/-- Exponential string-tension ansatz `σ(β) = A * exp(-c * β)` (supplied as an explicit input
    rather than derived from the 4D partition function in this file). -/
def asymptoticFreedomStringTension (A c β : ℝ) : ℝ :=
  A * Real.exp (-c * β)

/-- Relative remainder obstruction ratio `spread / σ(β)` in the weak-coupling continuum limit. -/
def tomboulisRelativeObstruction (spread A c β : ℝ) : ℝ :=
  spread / asymptoticFreedomStringTension A c β

private lemma planar_decimation_char_contraction :
    ∀ (q : ℕ) (u : ℝ), 2 ≤ q → 0 ≤ u → u < 1 →
      0 ≤ planarDecimationCharStep q u ∧ planarDecimationCharStep q u ≤ u ∧
      (0 < u → planarDecimationCharStep q u < u) ∧
      (∀ n : ℕ, planarDecimationCharIter q (n + 1) u =
        planarDecimationCharStep q (planarDecimationCharIter q n u)) ∧
      (∀ ε : ℝ, 0 < ε → ∃ n : ℕ, ∀ m : ℕ, n ≤ m → planarDecimationCharIter q m u < ε) := by
  intro q u hq hu0 hu1
  have hq1 : 1 ≤ q := le_trans (by norm_num) hq
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · exact pow_nonneg hu0 q
  · calc
      planarDecimationCharStep q u = u ^ q := rfl
      _ ≤ u ^ 1 := pow_le_pow_of_le_one hu0 (le_of_lt hu1) hq1
      _ = u := pow_one u
  · intro hupos
    unfold planarDecimationCharStep
    have hlt : u ^ q < u ^ 1 := pow_lt_pow_right_of_lt_one₀ hupos hu1 (by omega)
    simpa [pow_one] using hlt
  · intro n
    unfold planarDecimationCharIter planarDecimationCharStep
    rw [pow_succ, pow_mul]
  · intro ε hε
    obtain ⟨N, hN⟩ := exists_pow_lt_of_lt_one hε hu1
    refine ⟨N, ?_⟩
    intro m hm
    have h2 : N ≤ 2 ^ N := le_of_lt (Nat.lt_two_pow_self (n := N))
    have h2q : 2 ^ N ≤ q ^ N := Nat.pow_le_pow_left hq N
    have hqm : q ^ N ≤ q ^ m := Nat.pow_le_pow_right (by omega) hm
    have hle : N ≤ q ^ m := le_trans h2 (le_trans h2q hqm)
    unfold planarDecimationCharIter
    have hmono : u ^ (q ^ m) ≤ u ^ N := pow_le_pow_of_le_one hu0 (le_of_lt hu1) hle
    exact lt_of_le_of_lt hmono hN

private lemma mk_4d_unconditional_confinement :
    ∀ Δ : ℝ, 0 < Δ →
      (∀ β : ℝ, mkWeakCouplingStep 4 2 Δ β = β - Δ ∧ mkWeakCouplingStep 4 2 Δ β < β) ∧
      (∀ (k : ℕ) (β : ℝ), mkWeakCouplingIter 4 2 Δ k β = β - (k : ℝ) * Δ) ∧
      (∀ β β0 : ℝ, ∃ k : ℕ, ∀ m : ℕ, k ≤ m → mkWeakCouplingIter 4 2 Δ m β ≤ β0) := by
  intro Δ hΔ
  have hstep : ∀ β : ℝ, mkWeakCouplingStep 4 2 Δ β = β - Δ := by
    intro β
    unfold mkWeakCouplingStep
    norm_num
  have hiter : ∀ (k : ℕ) (β : ℝ), mkWeakCouplingIter 4 2 Δ k β = β - (k : ℝ) * Δ := by
    intro k β
    induction k with
    | zero =>
      unfold mkWeakCouplingIter
      simp
    | succ k ih =>
      unfold mkWeakCouplingIter at ih ⊢
      rw [Function.iterate_succ_apply', ih, hstep]
      push_cast
      ring
  refine ⟨?_, hiter, ?_⟩
  · intro β
    rw [hstep]
    exact ⟨rfl, by linarith⟩
  · intro β β0
    obtain ⟨k, hk⟩ := exists_nat_gt ((β - β0) / Δ)
    refine ⟨k, ?_⟩
    intro m hm
    rw [hiter]
    have hkm : (k : ℝ) ≤ (m : ℝ) := Nat.cast_le.mpr hm
    have hgt : (β - β0) / Δ < (m : ℝ) := lt_of_lt_of_le hk hkm
    have hmul : β - β0 < (m : ℝ) * Δ := (div_lt_iff₀ hΔ).mp hgt
    linarith

private lemma mk_5d_uv_fixed_point_dichotomy :
    ∀ Δ : ℝ, 0 < Δ →
      (∀ β : ℝ, mkWeakCouplingStep 8 2 Δ β = 2 * β - Δ) ∧
      (0 < Δ ∧ ∀ β : ℝ, mkWeakCouplingStep 8 2 Δ β = β ↔ β = Δ) ∧
      (∀ (k : ℕ) (β : ℝ), mkWeakCouplingIter 8 2 Δ k β = Δ + (2 : ℝ) ^ k * (β - Δ)) ∧
      (∀ β : ℝ, β < Δ →
        (∀ k : ℕ, mkWeakCouplingIter 8 2 Δ (k + 1) β < mkWeakCouplingIter 8 2 Δ k β) ∧
        (∀ β0 : ℝ, ∃ k : ℕ, ∀ m : ℕ, k ≤ m → mkWeakCouplingIter 8 2 Δ m β ≤ β0)) ∧
      (∀ β : ℝ, Δ < β →
        (∀ k : ℕ, mkWeakCouplingIter 8 2 Δ k β < mkWeakCouplingIter 8 2 Δ (k + 1) β) ∧
        (∀ M : ℝ, ∃ k : ℕ, ∀ m : ℕ, k ≤ m → M < mkWeakCouplingIter 8 2 Δ m β)) := by
  intro Δ hΔ
  have hstep : ∀ β : ℝ, mkWeakCouplingStep 8 2 Δ β = 2 * β - Δ := by
    intro β
    unfold mkWeakCouplingStep
    norm_num
  have hfix : 0 < Δ ∧ ∀ β : ℝ, mkWeakCouplingStep 8 2 Δ β = β ↔ β = Δ := by
    refine ⟨hΔ, ?_⟩
    intro β
    rw [hstep]
    constructor <;> intro h <;> linarith
  have hiter : ∀ (k : ℕ) (β : ℝ), mkWeakCouplingIter 8 2 Δ k β = Δ + (2 : ℝ) ^ k * (β - Δ) := by
    intro k β
    induction k with
    | zero =>
      unfold mkWeakCouplingIter
      simp
    | succ k ih =>
      unfold mkWeakCouplingIter at ih ⊢
      rw [Function.iterate_succ_apply', ih, hstep, pow_succ]
      ring
  refine ⟨hstep, hfix, hiter, ?_, ?_⟩
  · intro β hβ
    refine ⟨?_, ?_⟩
    · intro k
      rw [hiter, hiter, pow_succ]
      have h2k : (0 : ℝ) < (2 : ℝ) ^ k := by positivity
      nlinarith
    · intro β0
      have hgap : 0 < Δ - β := by linarith
      obtain ⟨k, hk⟩ := exists_nat_gt ((Δ - β0) / (Δ - β))
      refine ⟨k, ?_⟩
      intro m hm
      rw [hiter]
      have hkm : (k : ℝ) ≤ (m : ℝ) := Nat.cast_le.mpr hm
      have hm2 : (m : ℝ) < (2 : ℝ) ^ m := by
        exact_mod_cast (Nat.lt_two_pow_self (n := m))
      have hgt : (Δ - β0) / (Δ - β) < (2 : ℝ) ^ m := lt_trans (lt_of_lt_of_le hk hkm) hm2
      have hmul : Δ - β0 < (2 : ℝ) ^ m * (Δ - β) := (div_lt_iff₀ hgap).mp hgt
      linarith
  · intro β hβ
    refine ⟨?_, ?_⟩
    · intro k
      rw [hiter, hiter, pow_succ]
      have h2k : (0 : ℝ) < (2 : ℝ) ^ k := by positivity
      nlinarith
    · intro M
      have hgap : 0 < β - Δ := by linarith
      obtain ⟨k, hk⟩ := exists_nat_gt ((M - Δ) / (β - Δ))
      refine ⟨k, ?_⟩
      intro m hm
      rw [hiter]
      have hkm : (k : ℝ) ≤ (m : ℝ) := Nat.cast_le.mpr hm
      have hm2 : (m : ℝ) < (2 : ℝ) ^ m := by
        exact_mod_cast (Nat.lt_two_pow_self (n := m))
      have hgt : (M - Δ) / (β - Δ) < (2 : ℝ) ^ m := lt_trans (lt_of_lt_of_le hk hkm) hm2
      have hmul : M - Δ < (2 : ℝ) ^ m * (β - Δ) := (div_lt_iff₀ hgap).mp hgt
      linarith

private lemma tomboulis_interp_exponent_dichotomy :
    tomboulisInterpExponent 1 / 4 = 1 ∧
    ∀ p : ℝ, 1 < p → 0 < tomboulisInterpExponent p / 4 ∧ tomboulisInterpExponent p / 4 < 1 := by
  constructor
  · unfold tomboulisInterpExponent
    norm_num
  · intro p hp
    unfold tomboulisInterpExponent
    have hp0 : 0 < p := by linarith
    have hdiv_pos : 0 < 3 / p := div_pos (by norm_num) hp0
    have hdiv_lt : 3 / p < 3 := by
      rw [div_lt_iff₀ hp0]
      linarith
    constructor <;> linarith

private lemma tomboulis_clay_remainder_obstruction :
    ∀ (δ A c : ℝ), 0 < δ → 0 < A → 0 < c →
      (∀ β : ℝ,
        tomboulisRelativeObstruction (δ * β) A c β = (δ / A) * β * Real.exp (c * β)) ∧
      (∀ M : ℝ, ∃ β0 : ℝ, 0 < β0 ∧ ∀ β : ℝ, β0 ≤ β →
        M < tomboulisRelativeObstruction (δ * β) A c β) ∧
      (∀ (spread : ℝ → ℝ) (βMin : ℝ),
        (∀ β : ℝ, βMin ≤ β → δ * β ≤ spread β) →
        ∀ M : ℝ, ∃ β0 : ℝ, 0 < β0 ∧ βMin ≤ β0 ∧ ∀ β : ℝ, β0 ≤ β →
          M < tomboulisRelativeObstruction (spread β) A c β) ∧
      (∀ (spread : ℝ → ℝ) (βMin : ℝ),
        (∀ β : ℝ, βMin ≤ β → δ * β ≤ spread β) →
        ∀ B : ℝ, ∃ β0 : ℝ, 0 < β0 ∧ βMin ≤ β0 ∧ ∀ β : ℝ, β0 ≤ β →
          B * β < tomboulisRelativeObstruction (spread β) A c β) := by
  intro δ A c hδ hA hc
  have hid : ∀ β : ℝ,
      tomboulisRelativeObstruction (δ * β) A c β = (δ / A) * β * Real.exp (c * β) := by
    intro β
    unfold tomboulisRelativeObstruction asymptoticFreedomStringTension
    have hAne : A ≠ 0 := ne_of_gt hA
    have hexp : Real.exp (-c * β) = (Real.exp (c * β))⁻¹ := by
      rw [show -c * β = -(c * β) by ring, Real.exp_neg]
    have hExpNe : Real.exp (c * β) ≠ 0 := ne_of_gt (Real.exp_pos _)
    rw [hexp]
    field_simp [hAne, hExpNe]
  have hlower : ∀ β : ℝ, 0 < β →
      (δ / A) * β * (1 + c * β) ≤ tomboulisRelativeObstruction (δ * β) A c β := by
    intro β hβ
    rw [hid]
    have hfac : 0 ≤ (δ / A) * β := le_of_lt (mul_pos (div_pos hδ hA) hβ)
    have hexp : 1 + c * β ≤ Real.exp (c * β) := by
      linarith [Real.add_one_le_exp (c * β)]
    exact mul_le_mul_of_nonneg_left hexp hfac
  have hunbounded : ∀ M : ℝ, ∃ β0 : ℝ, 0 < β0 ∧ ∀ β : ℝ, β0 ≤ β →
      M < tomboulisRelativeObstruction (δ * β) A c β := by
    intro M
    let β0 : ℝ := max 1 ((M * A) / δ + 1)
    have hβ0_pos : 0 < β0 := lt_of_lt_of_le (by norm_num) (le_max_left _ _)
    refine ⟨β0, hβ0_pos, ?_⟩
    intro β hβ
    have hβ_pos : 0 < β := lt_of_lt_of_le hβ0_pos hβ
    have hβ_gt : (M * A) / δ < β := by
      have h1 : (M * A) / δ + 1 ≤ β0 := le_max_right _ _
      linarith
    have hM_lt : M < (δ / A) * β := by
      have h1 : M * A < β * δ := (div_lt_iff₀ hδ).mp hβ_gt
      have h2 : M < (β * δ) / A := (lt_div_iff₀ hA).mpr h1
      have h3 : (β * δ) / A = (δ / A) * β := by ring
      linarith
    have hlin_le : (δ / A) * β ≤ (δ / A) * β * (1 + c * β) := by
      have hfac : 0 < (δ / A) * β := mul_pos (div_pos hδ hA) hβ_pos
      have hcβ : 0 < c * β := mul_pos hc hβ_pos
      nlinarith
    exact lt_of_lt_of_le (lt_of_lt_of_le hM_lt hlin_le) (hlower β hβ_pos)
  have hsuperlin_base : ∀ B : ℝ, ∃ β0 : ℝ, 0 < β0 ∧ ∀ β : ℝ, β0 ≤ β →
      B * β < tomboulisRelativeObstruction (δ * β) A c β := by
    intro B
    let β0 : ℝ := max 1 ((B * A) / (δ * c) + 1)
    have hβ0_pos : 0 < β0 := lt_of_lt_of_le (by norm_num) (le_max_left _ _)
    refine ⟨β0, hβ0_pos, ?_⟩
    intro β hβ
    have hβ_pos : 0 < β := lt_of_lt_of_le hβ0_pos hβ
    have hδc : 0 < δ * c := mul_pos hδ hc
    have hβ_gt : (B * A) / (δ * c) < β := by
      have h1 : (B * A) / (δ * c) + 1 ≤ β0 := le_max_right _ _
      linarith
    have hB_lt : B < (δ / A) * (c * β) := by
      have h1 : B * A < β * (δ * c) := (div_lt_iff₀ hδc).mp hβ_gt
      have h2 : B < (β * (δ * c)) / A := (lt_div_iff₀ hA).mpr h1
      have h3 : (β * (δ * c)) / A = (δ / A) * (c * β) := by ring
      linarith
    have hBβ : B * β < (δ / A) * β * (1 + c * β) := by
      have h1 : B * β < (δ / A) * (c * β) * β := mul_lt_mul_of_pos_right hB_lt hβ_pos
      have hfac : 0 < (δ / A) * β := mul_pos (div_pos hδ hA) hβ_pos
      nlinarith
    exact lt_of_lt_of_le hBβ (hlower β hβ_pos)
  refine ⟨hid, hunbounded, ?_, ?_⟩
  · intro spread βMin hspread M
    obtain ⟨β1, hβ1_pos, hβ1⟩ := hunbounded M
    let β0 : ℝ := max β1 βMin
    have hβ0_pos : 0 < β0 := lt_of_lt_of_le hβ1_pos (le_max_left _ _)
    have hβ0_min : βMin ≤ β0 := le_max_right _ _
    refine ⟨β0, hβ0_pos, hβ0_min, ?_⟩
    intro β hβ
    have h1 : M < tomboulisRelativeObstruction (δ * β) A c β :=
      hβ1 β (le_trans (le_max_left _ _) hβ)
    have h2 : δ * β ≤ spread β := hspread β (le_trans hβ0_min hβ)
    have hden : 0 < asymptoticFreedomStringTension A c β :=
      mul_pos hA (Real.exp_pos _)
    have h3 :
        tomboulisRelativeObstruction (δ * β) A c β ≤
          tomboulisRelativeObstruction (spread β) A c β :=
      div_le_div_of_nonneg_right h2 (le_of_lt hden)
    exact lt_of_lt_of_le h1 h3
  · intro spread βMin hspread B
    obtain ⟨β1, hβ1_pos, hβ1⟩ := hsuperlin_base B
    let β0 : ℝ := max β1 βMin
    have hβ0_pos : 0 < β0 := lt_of_lt_of_le hβ1_pos (le_max_left _ _)
    have hβ0_min : βMin ≤ β0 := le_max_right _ _
    refine ⟨β0, hβ0_pos, hβ0_min, ?_⟩
    intro β hβ
    have h1 : B * β < tomboulisRelativeObstruction (δ * β) A c β :=
      hβ1 β (le_trans (le_max_left _ _) hβ)
    have h2 : δ * β ≤ spread β := hspread β (le_trans hβ0_min hβ)
    have hden : 0 < asymptoticFreedomStringTension A c β :=
      mul_pos hA (Real.exp_pos _)
    have h3 :
        tomboulisRelativeObstruction (δ * β) A c β ≤
          tomboulisRelativeObstruction (spread β) A c β :=
      div_le_div_of_nonneg_right h2 (le_of_lt hden)
    exact lt_of_lt_of_le h1 h3

/-- **Headline Theorem 3 (Tomboulis RP Block-Spin Character Bounds and Clay Remainder Obstruction):**
    Proves strict contraction of the pure planar decimation sub-step
    `planarDecimationCharStep q u = u ^ q` (`q ≥ 2`, e.g., planar area `q = b^2 = 4`) and its
    iterated convergence to zero on `[0, 1)` **without** transverse bond-moving `B_ζ` (which moves
    character ratios upward toward `1` and separates Abelian `U(1)` and 5D from 4D non-Abelian
    `SU(N)`), establishes the 4D (`ζ = 4, b = 2`) versus 5D (`ζ = 8, b = 2`) dichotomy of the
    stylized affine effective map `mkWeakCouplingStep` with exogenous shift `Δ > 0`, proves the
    Tomboulis `p`-interpolation transverse exponent dichotomy (`ζ(1) / 4 = 1` versus `ζ(p) / 4 < 1`
    for `p > 1`), and proves unbounded super-linear divergence of
    `tomboulisRelativeObstruction (spread β) A c β` for every `spread` satisfying the explicit
    hypothesis `δ * β ≤ spread β` against the explicit exponential string-tension ansatz
    `A * exp(-c * β)` (without deriving `spread` or `A * exp(-c * β)` from the 4D partition
    function inside this file). -/
theorem thm_tomboulis_rp_block_spin_character_bounds_and_clay_remainder_obstruction :
    (∀ (q : ℕ) (u : ℝ), 2 ≤ q → 0 ≤ u → u < 1 →
      0 ≤ planarDecimationCharStep q u ∧ planarDecimationCharStep q u ≤ u ∧
      (0 < u → planarDecimationCharStep q u < u) ∧
      (∀ n : ℕ, planarDecimationCharIter q (n + 1) u =
        planarDecimationCharStep q (planarDecimationCharIter q n u)) ∧
      (∀ ε : ℝ, 0 < ε → ∃ n : ℕ, ∀ m : ℕ, n ≤ m → planarDecimationCharIter q m u < ε)) ∧
    (∀ Δ : ℝ, 0 < Δ →
      (∀ β : ℝ, mkWeakCouplingStep 4 2 Δ β = β - Δ ∧ mkWeakCouplingStep 4 2 Δ β < β) ∧
      (∀ (k : ℕ) (β : ℝ), mkWeakCouplingIter 4 2 Δ k β = β - (k : ℝ) * Δ) ∧
      (∀ β β0 : ℝ, ∃ k : ℕ, ∀ m : ℕ, k ≤ m → mkWeakCouplingIter 4 2 Δ m β ≤ β0)) ∧
    (∀ Δ : ℝ, 0 < Δ →
      (∀ β : ℝ, mkWeakCouplingStep 8 2 Δ β = 2 * β - Δ) ∧
      (0 < Δ ∧ ∀ β : ℝ, mkWeakCouplingStep 8 2 Δ β = β ↔ β = Δ) ∧
      (∀ (k : ℕ) (β : ℝ), mkWeakCouplingIter 8 2 Δ k β = Δ + (2 : ℝ) ^ k * (β - Δ)) ∧
      (∀ β : ℝ, β < Δ →
        (∀ k : ℕ, mkWeakCouplingIter 8 2 Δ (k + 1) β < mkWeakCouplingIter 8 2 Δ k β) ∧
        (∀ β0 : ℝ, ∃ k : ℕ, ∀ m : ℕ, k ≤ m → mkWeakCouplingIter 8 2 Δ m β ≤ β0)) ∧
      (∀ β : ℝ, Δ < β →
        (∀ k : ℕ, mkWeakCouplingIter 8 2 Δ k β < mkWeakCouplingIter 8 2 Δ (k + 1) β) ∧
        (∀ M : ℝ, ∃ k : ℕ, ∀ m : ℕ, k ≤ m → M < mkWeakCouplingIter 8 2 Δ m β))) ∧
    (tomboulisInterpExponent 1 / 4 = 1 ∧
      ∀ p : ℝ, 1 < p → 0 < tomboulisInterpExponent p / 4 ∧ tomboulisInterpExponent p / 4 < 1) ∧
    (∀ (δ A c : ℝ), 0 < δ → 0 < A → 0 < c →
      (∀ β : ℝ,
        tomboulisRelativeObstruction (δ * β) A c β = (δ / A) * β * Real.exp (c * β)) ∧
      (∀ M : ℝ, ∃ β0 : ℝ, 0 < β0 ∧ ∀ β : ℝ, β0 ≤ β →
        M < tomboulisRelativeObstruction (δ * β) A c β) ∧
      (∀ (spread : ℝ → ℝ) (βMin : ℝ),
        (∀ β : ℝ, βMin ≤ β → δ * β ≤ spread β) →
        ∀ M : ℝ, ∃ β0 : ℝ, 0 < β0 ∧ βMin ≤ β0 ∧ ∀ β : ℝ, β0 ≤ β →
          M < tomboulisRelativeObstruction (spread β) A c β) ∧
      (∀ (spread : ℝ → ℝ) (βMin : ℝ),
        (∀ β : ℝ, βMin ≤ β → δ * β ≤ spread β) →
        ∀ B : ℝ, ∃ β0 : ℝ, 0 < β0 ∧ βMin ≤ β0 ∧ ∀ β : ℝ, β0 ≤ β →
          B * β < tomboulisRelativeObstruction (spread β) A c β)) :=
  ⟨planar_decimation_char_contraction,
   mk_4d_unconditional_confinement,
   mk_5d_uv_fixed_point_dichotomy,
   tomboulis_interp_exponent_dichotomy,
   tomboulis_clay_remainder_obstruction⟩

end WarpedHardWallYMConfinementAndTomboulisBounds
end Vibe

end

end
