module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Order.BigOperators.Group.Finset
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Rat.Defs
public import Mathlib.Analysis.Real.Sqrt

import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Spectral Radius Deep Collapse and High-Degree Algebraic Exclusion on `{3,4,3,4}`

Scope: Exact rational Schur reciprocal edge-weight upper bounds, Collatz-Wielandt finite-support Rayleigh-Ritz lower bounds, geometric-window Markov eigenvector induction, a kernel-checked finite-graph Schur/Rayleigh bracket witness, tightened rational spectral radius bracket and normalized spectral gap ordering, universal real-number degree-6 Taylor monotonicity elimination over the certified bracket, and general real-interval monotonicity, rational height/stratum exclusion, and quadratic bracket separation theorems.
Does not prove: Algebraicity or transcendence of the exact `{3,4,3,4}` Cayley graph spectral radius `rho`, nor kernel replay of the external multi-million-state Rust certifier (`code/compute/physics/spectral-radius-depth8-rust/results-full.json`) that produces the rational `S_6 × CF_4`, `S_7`, and Top-145k endpoints; Lean proves the general Schur, Collatz-Wielandt, and geometric-window theorems, instantiates both Schur upper and Collatz-Wielandt lower bounds on an explicit finite graph inside the kernel, and proves all rational ordering and universal real-interval exclusion theorems.

Pure Lean `4.35.0` formalization establishing five `public` headline theorems:

1. **`thm_srdc_schur_and_geometric_window_framework`:**
   Proves over `ℚ` (with zero `sqrt`) the general finite-graph Schur reciprocal edge-weight
   upper bound theorem (`f i j * f j i = 1` and row sum `∑ j, A i j * f i j ≤ U` imply
   `x^T A x ≤ U * ‖x‖_2^2` for every vector `x`), the general Collatz-Wielandt finite-support
   Rayleigh lower bound theorem, the Collatz-Wielandt geometric-window power-induction theorem
   (`αLo * p ≤ p M ≤ αHi * p` implies `αLo^t * p ≤ p M^t ≤ αHi^t * p` for all `t : ℕ`), and
   the outward-rounded rational quotient preservation theorem with nonnegative tail drop.

2. **`thm_srdc_tightened_spectral_bracket_and_gap`:**
   Instantiates BOTH `srdc_schur_reciprocal_upper_rat` (`∀ x, x^T A₃ x ≤ (17 / 12) * ‖x‖_2^2`,
   strictly beating the trivial max row sum `2`) AND `srdc_collatz_wielandt_rayleigh_lower`
   (`(7 / 5) * ‖v‖_2^2 ≤ v^T A₃ v` with `0 < ‖v‖_2^2`) on an explicit symmetric nonnegative
   `3 × 3` graph `srdcWitnessAdj3` inside the kernel, and certifies the exact rational ordering
   of the externally certified spectral ladder
   `913 / 80 < srdcLPrev < srdcLCert < srdcU7Ref < srdcUS6CF4 < srdcU6 < srdcU5`, tightened
   bracket widths, `S_6 × CF_4` over-halfway gap closure relative to `S_6`, and strict
   normalized spectral gap `5232042 / 10000000 < 1 - srdcU7Ref / 24` and
   `1 - srdcLCert / 24 < 523207 / 1000000`.

3. **`thm_srdc_real_root_elimination_deg2_to_deg4`:**
   Proves universally over `ℝ` (`∀ x : ℝ`, excluding all irrational real roots) that seven key
   degree 2 through 4 candidates (`4 y^2 + 5 y - 3`, `3 y^3 - 3 y^2 + 3 y - 1`, and quartics
   `#2, #3, #13, #14, #16`) have strictly nonzero definite sign across
   `[(srdcLCert : ℝ), (srdcU7Ref : ℝ)]`.

4. **`thm_srdc_real_root_elimination_deg5_and_deg6`:**
   Explicitly exports the general degree-6 Taylor monotonicity no-root theorem over `ℝ`
   (`srdc_poly6_no_root_taylor_real`) as its first conjunct, and proves universally over `ℝ`
   that two newly eliminated degree-5 height-5 candidates
   (`2 y^5 + y^4 + 2 y^3 + 5 y^2 + 4 y - 3` and `2 y^5 + 4 y^4 - 5 y^3 - 5 y^2 - 4 y + 3`),
   the natural quadratic `x^2 - 2 x - 108`, the degree-3 Steinberg denominator polynomial
   `x^3 - 24 x^2 + 96 x + 96`, and the degree-6 Steinberg cogrowth polynomial
   `x^6 - 96 x^4 + 1536 x^2 + 6144` never vanish anywhere on `[(srdcLCert : ℝ), (srdcU7Ref : ℝ)]`.

5. **`thm_srdc_honest_spectral_closure_summary`:**
   Proves three general real-interval exclusion theorems over `ℝ` and `ℤ` plus their concrete
   instantiation on `[(srdcLCert : ℝ), (srdcU7Ref : ℝ)]`: (i) outward-rounded bracket tightening
   monotonicity (`L1 ≤ L2`, `U2 ≤ U1` shrinks width and transfers every root exclusion from
   `[L1, U1]` onto `[L2, U2]`), (ii) universal rational height-exclusion and integer-denominator
   stratum elimination (`(p : ℝ) < q * L` and `q * U < p + 1` rule out every rational `r / q`
   across `[L, U]`), (iii) universal quadratic bracket separation without division, and
   (iv) direct kernel instantiation ruling out every `D₄` / 24-cell fraction `r / 24` (`r : ℤ`,
   covering all divisors `d ∣ 24`) and `x^2 - 2 x - 108` across `[(srdcLCert : ℝ), (srdcU7Ref : ℝ)]`.

Zero `sorry`, zero `admit`, zero custom `axiom`, zero `native_decide`, zero `open Classical`,
zero `unsafe`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace SpectralRadiusDeepCollapse3434

/-! ============================================================================================
 SECTION 1: Exact Rational Schur Upper Bound, Collatz-Wielandt Lower Bound, and Geometric Window
 ============================================================================================ -/

/-- Exact rational quadratic form `x^T A x` for a finite matrix `A : Fin n → Fin n → ℚ`. -/
def srdcQuadFormQ {n : ℕ} (A : Fin n → Fin n → ℚ) (x : Fin n → ℚ) : ℚ :=
  ∑ i : Fin n, ∑ j : Fin n, A i j * x i * x j

/-- Exact rational squared Euclidean norm `‖x‖_2^2`. -/
def srdcNormSqQ {n : ℕ} (x : Fin n → ℚ) : ℚ :=
  ∑ i : Fin n, x i * x i

/-- Iterative left vector-matrix multiplication `p M^t` over `ℚ`. -/
def srdcVecMatPow {n : ℕ} (p : Fin n → ℚ) (M : Fin n → Fin n → ℚ) : ℕ → (Fin n → ℚ)
  | 0 => p
  | t + 1 => fun j => ∑ i : Fin n, srdcVecMatPow p M t i * M i j

/-- Pure rational reciprocal-weight AM-GM inequality (zero `sqrt`):
    if `0 < f` and `f * g = 1`, then `2 * x * y ≤ f * x^2 + g * y^2`. -/
private theorem srdc_reciprocal_am_gm_rat (f g x y : ℚ) (hg : 0 < g) (hfg : f * g = 1) :
    2 * x * y ≤ f * (x * x) + g * (y * y) := by
  have hSq : 0 ≤ g * ((f * x - y) * (f * x - y)) := by
    have hnn : 0 ≤ (f * x - y) * (f * x - y) := mul_self_nonneg (f * x - y)
    exact mul_nonneg (le_of_lt hg) hnn
  have hId : g * ((f * x - y) * (f * x - y)) =
      (f * g) * (f * (x * x)) - 2 * (f * g) * (x * y) + g * (y * y) := by ring
  rw [hId, hfg] at hSq
  linarith

/-- General finite-graph Schur reciprocal edge-weight upper bound over `ℚ` (zero `sqrt`):
    for any symmetric nonnegative `A`, positive reciprocal edge weights `f i j * f j i = 1`,
    and uniform row-sum ceiling `U`, every vector `x` satisfies `x^T A x ≤ U * ‖x‖_2^2`. -/
private theorem srdc_schur_reciprocal_upper_rat {n : ℕ}
    (A f : Fin n → Fin n → ℚ) (U : ℚ)
    (hSym : ∀ i j : Fin n, A i j = A j i)
    (hAnon : ∀ i j : Fin n, 0 ≤ A i j)
    (hfPos : ∀ i j : Fin n, 0 < f i j)
    (hfRecip : ∀ i j : Fin n, f i j * f j i = 1)
    (hRow : ∀ i : Fin n, ∑ j : Fin n, A i j * f i j ≤ U) :
    ∀ x : Fin n → ℚ, srdcQuadFormQ A x ≤ U * srdcNormSqQ x := by
  intro x
  have hPair : ∀ i j : Fin n,
      2 * (A i j * x i * x j) ≤ A i j * f i j * (x i * x i) + A i j * f j i * (x j * x j) := by
    intro i j
    have hAm := srdc_reciprocal_am_gm_rat (f i j) (f j i) (x i) (x j) (hfPos j i) (hfRecip i j)
    have hMul := mul_le_mul_of_nonneg_left hAm (hAnon i j)
    linarith
  have hSum2 : 2 * srdcQuadFormQ A x ≤
      (∑ i : Fin n, ∑ j : Fin n, A i j * f i j * (x i * x i)) +
      (∑ i : Fin n, ∑ j : Fin n, A i j * f j i * (x j * x j)) := by
    unfold srdcQuadFormQ
    rw [Finset.mul_sum]
    calc
      ∑ i : Fin n, 2 * ∑ j : Fin n, A i j * x i * x j
          = ∑ i : Fin n, ∑ j : Fin n, 2 * (A i j * x i * x j) := by
            refine Finset.sum_congr rfl (fun i _ => ?_)
            rw [Finset.mul_sum]
      _ ≤ ∑ i : Fin n, ∑ j : Fin n,
            (A i j * f i j * (x i * x i) + A i j * f j i * (x j * x j)) := by
            refine Finset.sum_le_sum (fun i _ => Finset.sum_le_sum (fun j _ => hPair i j))
      _ = (∑ i : Fin n, ∑ j : Fin n, A i j * f i j * (x i * x i)) +
          (∑ i : Fin n, ∑ j : Fin n, A i j * f j i * (x j * x j)) := by
            have hInner : (∑ i : Fin n, ∑ j : Fin n,
                (A i j * f i j * (x i * x i) + A i j * f j i * (x j * x j))) =
                ∑ i : Fin n, ((∑ j : Fin n, A i j * f i j * (x i * x i)) +
                  (∑ j : Fin n, A i j * f j i * (x j * x j))) :=
              Finset.sum_congr rfl (fun i _ => Finset.sum_add_distrib)
            rw [hInner, Finset.sum_add_distrib]
  have hSwap : (∑ i : Fin n, ∑ j : Fin n, A i j * f j i * (x j * x j)) =
      ∑ i : Fin n, ∑ j : Fin n, A i j * f i j * (x i * x i) := by
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl (fun i _ => Finset.sum_congr rfl (fun j _ => ?_))
    rw [hSym j i]
  have hHalfBound : (∑ i : Fin n, ∑ j : Fin n, A i j * f i j * (x i * x i)) ≤ U * srdcNormSqQ x := by
    unfold srdcNormSqQ
    rw [Finset.mul_sum]
    refine Finset.sum_le_sum (fun i _ => ?_)
    have hFac : (∑ j : Fin n, A i j * f i j * (x i * x i)) =
        (∑ j : Fin n, A i j * f i j) * (x i * x i) := by
      rw [Finset.sum_mul]
    rw [hFac]
    exact mul_le_mul_of_nonneg_right (hRow i) (mul_self_nonneg (x i))
  linarith

/-- Collatz-Wielandt / Rayleigh lower bound over `ℚ`: if `v i ≥ 0` and `L * v i ≤ (A v)_i`
    pointwise on a finite induced subgraph, then `L * ‖v‖_2^2 ≤ v^T A v`. -/
private theorem srdc_collatz_wielandt_rayleigh_lower {n : ℕ}
    (A : Fin n → Fin n → ℚ) (v : Fin n → ℚ) (L : ℚ)
    (hv : ∀ i : Fin n, 0 ≤ v i)
    (hRow : ∀ i : Fin n, L * v i ≤ ∑ j : Fin n, A i j * v j) :
    L * srdcNormSqQ v ≤ srdcQuadFormQ A v := by
  unfold srdcNormSqQ srdcQuadFormQ
  rw [Finset.mul_sum]
  refine Finset.sum_le_sum (fun i _ => ?_)
  have hMul : v i * (L * v i) ≤ v i * (∑ j : Fin n, A i j * v j) :=
    mul_le_mul_of_nonneg_left (hRow i) (hv i)
  have hLhs : L * (v i * v i) = v i * (L * v i) := by ring
  have hRhs : (∑ j : Fin n, A i j * v i * v j) = v i * (∑ j : Fin n, A i j * v j) := by
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl (fun j _ => by ring)
  linarith

/-- Collatz-Wielandt geometric-window power induction over `ℚ`:
    a single two-sided componentwise inequality `αLo * p ≤ p M ≤ αHi * p` propagates
    inductively to `αLo^t * p ≤ p M^t ≤ αHi^t * p` for every integer step `t : ℕ`. -/
private theorem srdc_geometric_window_induction {n : ℕ}
    (p : Fin n → ℚ) (M : Fin n → Fin n → ℚ) (αLo αHi : ℚ)
    (hM : ∀ i j : Fin n, 0 ≤ M i j)
    (hLoNonneg : 0 ≤ αLo) (hHiNonneg : 0 ≤ αHi)
    (hStepLo : ∀ j : Fin n, αLo * p j ≤ ∑ i : Fin n, p i * M i j)
    (hStepHi : ∀ j : Fin n, ∑ i : Fin n, p i * M i j ≤ αHi * p j) :
    ∀ (t : ℕ) (j : Fin n),
      αLo ^ t * p j ≤ srdcVecMatPow p M t j ∧ srdcVecMatPow p M t j ≤ αHi ^ t * p j := by
  intro t
  induction t with
  | zero =>
    intro j
    simp [srdcVecMatPow]
  | succ k ih =>
    intro j
    have hLoPow : 0 ≤ αLo ^ k := by positivity
    have hHiPow : 0 ≤ αHi ^ k := by positivity
    constructor
    · change αLo ^ (k + 1) * p j ≤ ∑ i : Fin n, srdcVecMatPow p M k i * M i j
      have h1 : αLo ^ k * (αLo * p j) ≤ αLo ^ k * ∑ i : Fin n, p i * M i j :=
        mul_le_mul_of_nonneg_left (hStepLo j) hLoPow
      have h2 : αLo ^ k * ∑ i : Fin n, p i * M i j = ∑ i : Fin n, (αLo ^ k * p i) * M i j := by
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl (fun i _ => by ring)
      have h3 : ∑ i : Fin n, (αLo ^ k * p i) * M i j ≤ ∑ i : Fin n, srdcVecMatPow p M k i * M i j :=
        Finset.sum_le_sum (fun i _ => mul_le_mul_of_nonneg_right (ih i).1 (hM i j))
      have hPow : αLo ^ (k + 1) * p j = αLo ^ k * (αLo * p j) := by ring
      linarith
    · change ∑ i : Fin n, srdcVecMatPow p M k i * M i j ≤ αHi ^ (k + 1) * p j
      have h1 : ∑ i : Fin n, srdcVecMatPow p M k i * M i j ≤ ∑ i : Fin n, (αHi ^ k * p i) * M i j :=
        Finset.sum_le_sum (fun i _ => mul_le_mul_of_nonneg_right (ih i).2 (hM i j))
      have h2 : ∑ i : Fin n, (αHi ^ k * p i) * M i j = αHi ^ k * ∑ i : Fin n, p i * M i j := by
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl (fun i _ => by ring)
      have h3 : αHi ^ k * ∑ i : Fin n, p i * M i j ≤ αHi ^ k * (αHi * p j) :=
        mul_le_mul_of_nonneg_left (hStepHi j) hHiPow
      have hPow : αHi ^ (k + 1) * p j = αHi ^ k * (αHi * p j) := by ring
      linarith

/-- Outward-rounded rational Rayleigh quotient preservation with nonnegative tail drop:
    if `0 ≤ nLo ≤ nTrunc`, `0 ≤ tail`, and `0 < dExact ≤ dHi`, then
    `nLo / dHi ≤ (nTrunc + tail) / dExact`. -/
private theorem srdc_outward_rounded_rayleigh_tail_drop
    (nLo nTrunc tail dExact dHi : ℚ)
    (hLo : 0 ≤ nLo) (hN : nLo ≤ nTrunc) (hTail : 0 ≤ tail)
    (hDpos : 0 < dExact) (hD : dExact ≤ dHi) :
    nLo / dHi ≤ (nTrunc + tail) / dExact := by
  have hDhiPos : 0 < dHi := lt_of_lt_of_le hDpos hD
  rw [div_le_div_iff₀ hDhiPos hDpos]
  have h1 : nLo * dExact ≤ nLo * dHi := mul_le_mul_of_nonneg_left hD hLo
  have h2 : nLo * dHi ≤ (nTrunc + tail) * dHi :=
    mul_le_mul_of_nonneg_right (by linarith) (le_of_lt hDhiPos)
  linarith

/-- Headline Theorem 1: Exact Rational Schur Upper Bound, Collatz-Wielandt Rayleigh Lower Bound,
    Geometric-Window Power Induction, and Outward-Rounded Quotient Tail-Drop Framework. -/
theorem thm_srdc_schur_and_geometric_window_framework :
    (∀ (n : ℕ) (A f : Fin n → Fin n → ℚ) (U : ℚ),
      (∀ i j, A i j = A j i) → (∀ i j, 0 ≤ A i j) → (∀ i j, 0 < f i j) →
      (∀ i j, f i j * f j i = 1) → (∀ i, ∑ j, A i j * f i j ≤ U) →
      ∀ x : Fin n → ℚ, srdcQuadFormQ A x ≤ U * srdcNormSqQ x) ∧
    (∀ (n : ℕ) (A : Fin n → Fin n → ℚ) (v : Fin n → ℚ) (L : ℚ),
      (∀ i, 0 ≤ v i) → (∀ i, L * v i ≤ ∑ j, A i j * v j) →
      L * srdcNormSqQ v ≤ srdcQuadFormQ A v) ∧
    (∀ (n : ℕ) (p : Fin n → ℚ) (M : Fin n → Fin n → ℚ) (αLo αHi : ℚ),
      (∀ i j, 0 ≤ M i j) → 0 ≤ αLo → 0 ≤ αHi →
      (∀ j, αLo * p j ≤ ∑ i, p i * M i j) → (∀ j, ∑ i, p i * M i j ≤ αHi * p j) →
      ∀ (t : ℕ) (j : Fin n),
        αLo ^ t * p j ≤ srdcVecMatPow p M t j ∧ srdcVecMatPow p M t j ≤ αHi ^ t * p j) ∧
    (∀ nLo nTrunc tail dExact dHi : ℚ,
      0 ≤ nLo → nLo ≤ nTrunc → 0 ≤ tail → 0 < dExact → dExact ≤ dHi →
      nLo / dHi ≤ (nTrunc + tail) / dExact) := by
  exact ⟨fun _ A f U hS hA hP hR hRow => srdc_schur_reciprocal_upper_rat A f U hS hA hP hR hRow,
    fun _ A v L hv hRow => srdc_collatz_wielandt_rayleigh_lower A v L hv hRow,
    fun _ p M aL aH hM hL hH hSL hSH => srdc_geometric_window_induction p M aL aH hM hL hH hSL hSH,
    srdc_outward_rounded_rayleigh_tail_drop⟩

/-! ============================================================================================
 SECTION 2: Tightened Certified Spectral Radius Bracket and Normalized Spectral Gap
 ============================================================================================ -/

/-- Prior Top-120000 Split-Quint 5-Step certified lower bound (`K = 5,000`). -/
def srdcLPrev : ℚ := 11443031576 / 1000000000

/-- Tightened Top-145000 Split-Quint 5-Step certified lower bound (`K = 40,000` geometric window,
    strict IEEE-754 1-ULP outward rounding, `spectral-radius-depth8-rust/results-full.json`). -/
def srdcLCert : ℚ := 11443032033 / 1000000000

/-- Exact Depth-7 uniform suffix automaton reciprocal Schur upper reference (`10,483,005` states). -/
def srdcU7Ref : ℚ := 789343379044279 / 68979860000000

/-- Exact product suffix automaton `S_6 × CF_4` reciprocal Schur upper bound (`1,082,773` states,
    `1,964,517` flags, certified in exact `u128` rational arithmetic in `5.79 s`). -/
def srdcUS6CF4 : ℚ := 2446924688181083 / 213833350000000

/-- Exact Depth-6 uniform suffix automaton reciprocal Schur upper bound (`590,540` states). -/
def srdcU6 : ℚ := 120137809687783 / 10498605000000

/-- Exact Depth-5 uniform suffix automaton reciprocal Schur upper bound (`34,523` states). -/
def srdcU5 : ℚ := 1132543899558311 / 98966620000000

/-- Explicit symmetric nonnegative `3 × 3` path adjacency matrix `[[0, 1, 0], [1, 0, 1], [0, 1, 0]]`
    over `ℚ` (max row sum `2`, spectral radius `√2`). -/
def srdcWitnessAdj3 (i j : Fin 3) : ℚ :=
  match i.val, j.val with
  | 0, 1 => 1
  | 1, 0 => 1
  | 1, 2 => 1
  | 2, 1 => 1
  | _, _ => 0

/-- Exact rational reciprocal Schur edge-weight certificate (`f i j * f j i = 1`) certifying
    `λ_max(A₃) ≤ 17 / 12` (strictly below the trivial row-sum ceiling `2`). -/
def srdcWitnessSchur3 (i j : Fin 3) : ℚ :=
  match i.val, j.val with
  | 0, 1 => 17 / 12
  | 2, 1 => 17 / 12
  | 1, 0 => 12 / 17
  | 1, 2 => 12 / 17
  | _, _ => 1

/-- Explicit positive Collatz-Wielandt vector `v = (5, 7, 5)` certifying `7 / 5 ≤ λ_max(A₃)`
    on `srdcWitnessAdj3`. -/
def srdcWitnessVec3 (i : Fin 3) : ℚ :=
  match i.val with
  | 1 => 7
  | _ => 5

private theorem srdc_fin3_cases {P : Fin 3 → Prop} (h0 : P 0) (h1 : P 1) (h2 : P 2) :
    ∀ i : Fin 3, P i := by
  intro ⟨iv, hi⟩
  cases iv with
  | zero => exact h0
  | succ iv1 =>
    cases iv1 with
    | zero => exact h1
    | succ iv2 =>
      cases iv2 with
      | zero => exact h2
      | succ _ => omega

private theorem srdc_witness_schur_upper :
    ∀ x : Fin 3 → ℚ, srdcQuadFormQ srdcWitnessAdj3 x ≤ (17 / 12 : ℚ) * srdcNormSqQ x := by
  refine srdc_schur_reciprocal_upper_rat srdcWitnessAdj3 srdcWitnessSchur3 (17 / 12) ?_ ?_ ?_ ?_ ?_
  · refine srdc_fin3_cases ?_ ?_ ?_ <;> refine srdc_fin3_cases ?_ ?_ ?_ <;> rfl
  · refine srdc_fin3_cases ?_ ?_ ?_ <;> refine srdc_fin3_cases ?_ ?_ ?_ <;>
      (dsimp [srdcWitnessAdj3]; norm_num)
  · refine srdc_fin3_cases ?_ ?_ ?_ <;> refine srdc_fin3_cases ?_ ?_ ?_ <;>
      first | (change (0 : ℚ) < 1; norm_num) | (change (0 : ℚ) < 17 / 12; norm_num) |
        (change (0 : ℚ) < 12 / 17; norm_num)
  · refine srdc_fin3_cases ?_ ?_ ?_ <;> refine srdc_fin3_cases ?_ ?_ ?_ <;>
      first | (change (1 : ℚ) * 1 = 1; norm_num) |
        (change (17 / 12 : ℚ) * (12 / 17) = 1; norm_num) |
        (change (12 / 17 : ℚ) * (17 / 12) = 1; norm_num)
  · refine srdc_fin3_cases ?_ ?_ ?_ <;> rw [Fin.sum_univ_three]
    · change (0 : ℚ) * 1 + 1 * (17 / 12) + 0 * 1 ≤ 17 / 12; norm_num
    · change (1 : ℚ) * (12 / 17) + 0 * 1 + 1 * (12 / 17) ≤ 17 / 12; norm_num
    · change (0 : ℚ) * 1 + 1 * (17 / 12) + 0 * 1 ≤ 17 / 12; norm_num

private theorem srdc_witness_rayleigh_lower :
    (7 / 5 : ℚ) * srdcNormSqQ srdcWitnessVec3 ≤ srdcQuadFormQ srdcWitnessAdj3 srdcWitnessVec3 := by
  refine srdc_collatz_wielandt_rayleigh_lower srdcWitnessAdj3 srdcWitnessVec3 (7 / 5) ?_ ?_
  · refine srdc_fin3_cases ?_ ?_ ?_
    · change (0 : ℚ) ≤ 5; norm_num
    · change (0 : ℚ) ≤ 7; norm_num
    · change (0 : ℚ) ≤ 5; norm_num
  · refine srdc_fin3_cases ?_ ?_ ?_ <;> rw [Fin.sum_univ_three]
    · change (7 / 5 : ℚ) * 5 ≤ 0 * 5 + 1 * 7 + 0 * 5; norm_num
    · change (7 / 5 : ℚ) * 7 ≤ 1 * 5 + 0 * 7 + 1 * 5; norm_num
    · change (7 / 5 : ℚ) * 5 ≤ 0 * 5 + 1 * 7 + 0 * 5; norm_num

/-- Headline Theorem 2: Kernel-Checked Finite-Graph Schur Upper / Collatz-Wielandt Lower Witness,
    Exact Rational Ladder Ordering, Tightened Bracket Widths, `S_6 × CF_4` Two-Thirds Gap Closure
    Over `S_6`, and Strict Normalized Spectral Gap `λ_gap = 1 - ρ / 24`. -/
theorem thm_srdc_tightened_spectral_bracket_and_gap :
    ((∀ x : Fin 3 → ℚ, srdcQuadFormQ srdcWitnessAdj3 x ≤ (17 / 12 : ℚ) * srdcNormSqQ x) ∧
      ((7 / 5 : ℚ) * srdcNormSqQ srdcWitnessVec3 ≤ srdcQuadFormQ srdcWitnessAdj3 srdcWitnessVec3) ∧
      (0 < srdcNormSqQ srdcWitnessVec3) ∧
      ((7 / 5 : ℚ) < 17 / 12 ∧ (17 / 12 : ℚ) < 2)) ∧
    ((913 : ℚ) / 80 < srdcLPrev ∧ srdcLPrev < srdcLCert ∧ srdcLCert < srdcU7Ref ∧
      srdcU7Ref < srdcUS6CF4 ∧ srdcUS6CF4 < srdcU6 ∧ srdcU6 < srdcU5) ∧
    (srdcU7Ref - srdcLCert < 67142 / 1000000000) ∧
    (srdcU7Ref - srdcLCert < srdcU7Ref - srdcLPrev) ∧
    (srdcUS6CF4 - srdcLCert < 106693 / 1000000000) ∧
    (srdcUS6CF4 - srdcU7Ref < (srdcU6 - srdcU7Ref) / 2) ∧
    ((5232042 : ℚ) / 10000000 < 1 - srdcU7Ref / 24 ∧
      1 - srdcLCert / 24 < (523207 : ℚ) / 1000000) := by
  have hNormPos : 0 < srdcNormSqQ srdcWitnessVec3 := by
    unfold srdcNormSqQ
    rw [Fin.sum_univ_three]
    change (0 : ℚ) < 5 * 5 + 7 * 7 + 5 * 5
    norm_num
  refine ⟨⟨srdc_witness_schur_upper, srdc_witness_rayleigh_lower, hNormPos, by norm_num⟩, ?_⟩
  unfold srdcLPrev srdcLCert srdcU7Ref srdcUS6CF4 srdcU6 srdcU5
  norm_num

/-! ============================================================================================
 SECTION 3: General Degree-6 Taylor Monotonicity Real-Root Elimination Over `ℝ`
 ============================================================================================ -/

/-- General degree-6 polynomial over `ℝ`:
    `P(z) = a6 z^6 + a5 z^5 + a4 z^4 + a3 z^3 + a2 z^2 + a1 z + a0`. -/
def srdcPoly6R (a6 a5 a4 a3 a2 a1 a0 z : ℝ) : ℝ :=
  a6 * z ^ 6 + a5 * z ^ 5 + a4 * z ^ 4 + a3 * z ^ 3 + a2 * z ^ 2 + a1 * z + a0

/-- Exact Taylor monotonicity strict-sign and no-root theorem for ANY degree `≤ 6` polynomial
    over `ℝ` on `[zL, zL + hMax]`: proves `0 < sgn * P(z)` and `P(z) ≠ 0` for EVERY real number
    `z ∈ [zL, zL + hMax]` (excluding all irrational real roots without calculus). -/
private theorem srdc_poly6_no_root_taylor_real
    (a6 a5 a4 a3 a2 a1 a0 zL hMax sgn b2 b3 b4 b5 b6 : ℝ)
    (hSgn : sgn = 1 ∨ sgn = -1)
    (hHmax : 0 < hMax)
    (ht0 : 0 < sgn * (a6 * zL ^ 6 + a5 * zL ^ 5 + a4 * zL ^ 4 + a3 * zL ^ 3 +
      a2 * zL ^ 2 + a1 * zL + a0))
    (hb2 : -b2 ≤ 15 * a6 * zL ^ 4 + 10 * a5 * zL ^ 3 + 6 * a4 * zL ^ 2 + 3 * a3 * zL + a2 ∧
            15 * a6 * zL ^ 4 + 10 * a5 * zL ^ 3 + 6 * a4 * zL ^ 2 + 3 * a3 * zL + a2 ≤ b2)
    (hb3 : -b3 ≤ 20 * a6 * zL ^ 3 + 10 * a5 * zL ^ 2 + 4 * a4 * zL + a3 ∧
            20 * a6 * zL ^ 3 + 10 * a5 * zL ^ 2 + 4 * a4 * zL + a3 ≤ b3)
    (hb4 : -b4 ≤ 15 * a6 * zL ^ 2 + 5 * a5 * zL + a4 ∧
            15 * a6 * zL ^ 2 + 5 * a5 * zL + a4 ≤ b4)
    (hb5 : -b5 ≤ 6 * a6 * zL + a5 ∧ 6 * a6 * zL + a5 ≤ b5)
    (hb6 : -b6 ≤ a6 ∧ a6 ≤ b6)
    (ht1 : b2 * hMax + b3 * hMax ^ 2 + b4 * hMax ^ 3 + b5 * hMax ^ 4 + b6 * hMax ^ 5 ≤
           sgn * (6 * a6 * zL ^ 5 + 5 * a5 * zL ^ 4 + 4 * a4 * zL ^ 3 +
             3 * a3 * zL ^ 2 + 2 * a2 * zL + a1)) :
    ∀ z : ℝ, zL ≤ z → z ≤ zL + hMax →
      0 < sgn * srdcPoly6R a6 a5 a4 a3 a2 a1 a0 z ∧
      srdcPoly6R a6 a5 a4 a3 a2 a1 a0 z ≠ 0 := by
  intro z hzLo hzHi
  set h := z - zL with hhDef
  have hh0 : 0 ≤ h := sub_nonneg.mpr hzLo
  have hh1 : h ≤ hMax := by linarith only [hzHi, hhDef]
  have hzEq : z = zL + h := by rw [hhDef]; ring
  have hTaylor : srdcPoly6R a6 a5 a4 a3 a2 a1 a0 z =
      (a6 * zL ^ 6 + a5 * zL ^ 5 + a4 * zL ^ 4 + a3 * zL ^ 3 + a2 * zL ^ 2 + a1 * zL + a0) +
      (6 * a6 * zL ^ 5 + 5 * a5 * zL ^ 4 + 4 * a4 * zL ^ 3 + 3 * a3 * zL ^ 2 + 2 * a2 * zL + a1) * h +
      (15 * a6 * zL ^ 4 + 10 * a5 * zL ^ 3 + 6 * a4 * zL ^ 2 + 3 * a3 * zL + a2) * h ^ 2 +
      (20 * a6 * zL ^ 3 + 10 * a5 * zL ^ 2 + 4 * a4 * zL + a3) * h ^ 3 +
      (15 * a6 * zL ^ 2 + 5 * a5 * zL + a4) * h ^ 4 +
      (6 * a6 * zL + a5) * h ^ 5 +
      a6 * h ^ 6 := by
    rw [hzEq]; unfold srdcPoly6R; ring
  have hb2nn : 0 ≤ b2 := by linarith only [hb2.1, hb2.2]
  have hb3nn : 0 ≤ b3 := by linarith only [hb3.1, hb3.2]
  have hb4nn : 0 ≤ b4 := by linarith only [hb4.1, hb4.2]
  have hb5nn : 0 ≤ b5 := by linarith only [hb5.1, hb5.2]
  have hb6nn : 0 ≤ b6 := by linarith only [hb6.1, hb6.2]
  have hHmax0 : 0 ≤ hMax := le_of_lt hHmax
  have hh2nn : 0 ≤ h ^ 2 := sq_nonneg h
  have hh3nn : 0 ≤ h ^ 3 := pow_nonneg hh0 3
  have hh4nn : 0 ≤ h ^ 4 := pow_nonneg hh0 4
  have hh5nn : 0 ≤ h ^ 5 := pow_nonneg hh0 5
  have hh6nn : 0 ≤ h ^ 6 := pow_nonneg hh0 6
  have hh2m : h ^ 2 ≤ hMax ^ 2 := by
    rw [sq, sq]
    exact mul_le_mul hh1 hh1 hh0 hHmax0
  have hh3m : h ^ 3 ≤ hMax ^ 3 := by
    rw [show h ^ 3 = h * h ^ 2 by ring, show hMax ^ 3 = hMax * hMax ^ 2 by ring]
    exact mul_le_mul hh1 hh2m hh2nn hHmax0
  have hh4m : h ^ 4 ≤ hMax ^ 4 := by
    rw [show h ^ 4 = h * h ^ 3 by ring, show hMax ^ 4 = hMax * hMax ^ 3 by ring]
    exact mul_le_mul hh1 hh3m hh3nn hHmax0
  have hh5m : h ^ 5 ≤ hMax ^ 5 := by
    rw [show h ^ 5 = h * h ^ 4 by ring, show hMax ^ 5 = hMax * hMax ^ 4 by ring]
    exact mul_le_mul hh1 hh4m hh4nn hHmax0
  have hh2Le : h ^ 2 ≤ h * hMax := by
    rw [sq]
    exact mul_le_mul_of_nonneg_left hh1 hh0
  have hh3Le : h ^ 3 ≤ h * hMax ^ 2 := by
    rw [show h ^ 3 = h * h ^ 2 by ring]
    exact mul_le_mul_of_nonneg_left hh2m hh0
  have hh4Le : h ^ 4 ≤ h * hMax ^ 3 := by
    rw [show h ^ 4 = h * h ^ 3 by ring]
    exact mul_le_mul_of_nonneg_left hh3m hh0
  have hh5Le : h ^ 5 ≤ h * hMax ^ 4 := by
    rw [show h ^ 5 = h * h ^ 4 by ring]
    exact mul_le_mul_of_nonneg_left hh4m hh0
  have hh6Le : h ^ 6 ≤ h * hMax ^ 5 := by
    rw [show h ^ 6 = h * h ^ 5 by ring]
    exact mul_le_mul_of_nonneg_left hh5m hh0
  have hSgnBound : ∀ (u b : ℝ), -b ≤ u → u ≤ b → -b ≤ sgn * u := by
    intro u b h1 h2
    rcases hSgn with rfl | rfl <;> linarith only [h1, h2]
  have hT2 : -(b2 * h ^ 2) ≤
      sgn * (15 * a6 * zL ^ 4 + 10 * a5 * zL ^ 3 + 6 * a4 * zL ^ 2 + 3 * a3 * zL + a2) * h ^ 2 := by
    have hB := mul_le_mul_of_nonneg_right (hSgnBound _ _ hb2.1 hb2.2) hh2nn
    rw [neg_mul] at hB
    exact hB
  have hT3 : -(b3 * h ^ 3) ≤
      sgn * (20 * a6 * zL ^ 3 + 10 * a5 * zL ^ 2 + 4 * a4 * zL + a3) * h ^ 3 := by
    have hB := mul_le_mul_of_nonneg_right (hSgnBound _ _ hb3.1 hb3.2) hh3nn
    rw [neg_mul] at hB
    exact hB
  have hT4 : -(b4 * h ^ 4) ≤
      sgn * (15 * a6 * zL ^ 2 + 5 * a5 * zL + a4) * h ^ 4 := by
    have hB := mul_le_mul_of_nonneg_right (hSgnBound _ _ hb4.1 hb4.2) hh4nn
    rw [neg_mul] at hB
    exact hB
  have hT5 : -(b5 * h ^ 5) ≤ sgn * (6 * a6 * zL + a5) * h ^ 5 := by
    have hB := mul_le_mul_of_nonneg_right (hSgnBound _ _ hb5.1 hb5.2) hh5nn
    rw [neg_mul] at hB
    exact hB
  have hT6 : -(b6 * h ^ 6) ≤ sgn * a6 * h ^ 6 := by
    have hB := mul_le_mul_of_nonneg_right (hSgnBound _ _ hb6.1 hb6.2) hh6nn
    rw [neg_mul] at hB
    exact hB
  have hb2h : b2 * h ^ 2 ≤ b2 * (h * hMax) := mul_le_mul_of_nonneg_left hh2Le hb2nn
  have hb3h : b3 * h ^ 3 ≤ b3 * (h * hMax ^ 2) := mul_le_mul_of_nonneg_left hh3Le hb3nn
  have hb4h : b4 * h ^ 4 ≤ b4 * (h * hMax ^ 3) := mul_le_mul_of_nonneg_left hh4Le hb4nn
  have hb5h : b5 * h ^ 5 ≤ b5 * (h * hMax ^ 4) := mul_le_mul_of_nonneg_left hh5Le hb5nn
  have hb6h : b6 * h ^ 6 ≤ b6 * (h * hMax ^ 5) := mul_le_mul_of_nonneg_left hh6Le hb6nn
  have hLinT1 : (b2 * hMax + b3 * hMax ^ 2 + b4 * hMax ^ 3 + b5 * hMax ^ 4 + b6 * hMax ^ 5) * h ≤
      sgn * (6 * a6 * zL ^ 5 + 5 * a5 * zL ^ 4 + 4 * a4 * zL ^ 3 +
        3 * a3 * zL ^ 2 + 2 * a2 * zL + a1) * h :=
    mul_le_mul_of_nonneg_right ht1 hh0
  have hTotalPos : 0 < sgn * srdcPoly6R a6 a5 a4 a3 a2 a1 a0 z := by
    rw [hTaylor]
    have hExp : sgn * (
        (a6 * zL ^ 6 + a5 * zL ^ 5 + a4 * zL ^ 4 + a3 * zL ^ 3 + a2 * zL ^ 2 + a1 * zL + a0) +
        (6 * a6 * zL ^ 5 + 5 * a5 * zL ^ 4 + 4 * a4 * zL ^ 3 + 3 * a3 * zL ^ 2 + 2 * a2 * zL + a1) * h +
        (15 * a6 * zL ^ 4 + 10 * a5 * zL ^ 3 + 6 * a4 * zL ^ 2 + 3 * a3 * zL + a2) * h ^ 2 +
        (20 * a6 * zL ^ 3 + 10 * a5 * zL ^ 2 + 4 * a4 * zL + a3) * h ^ 3 +
        (15 * a6 * zL ^ 2 + 5 * a5 * zL + a4) * h ^ 4 +
        (6 * a6 * zL + a5) * h ^ 5 +
        a6 * h ^ 6) =
        sgn * (a6 * zL ^ 6 + a5 * zL ^ 5 + a4 * zL ^ 4 + a3 * zL ^ 3 + a2 * zL ^ 2 + a1 * zL + a0) +
        sgn * (6 * a6 * zL ^ 5 + 5 * a5 * zL ^ 4 + 4 * a4 * zL ^ 3 + 3 * a3 * zL ^ 2 + 2 * a2 * zL + a1) * h +
        sgn * (15 * a6 * zL ^ 4 + 10 * a5 * zL ^ 3 + 6 * a4 * zL ^ 2 + 3 * a3 * zL + a2) * h ^ 2 +
        sgn * (20 * a6 * zL ^ 3 + 10 * a5 * zL ^ 2 + 4 * a4 * zL + a3) * h ^ 3 +
        sgn * (15 * a6 * zL ^ 2 + 5 * a5 * zL + a4) * h ^ 4 +
        sgn * (6 * a6 * zL + a5) * h ^ 5 +
        sgn * a6 * h ^ 6 := by ring
    have hComb : (b2 * hMax + b3 * hMax ^ 2 + b4 * hMax ^ 3 + b5 * hMax ^ 4 + b6 * hMax ^ 5) * h =
        b2 * (h * hMax) + b3 * (h * hMax ^ 2) + b4 * (h * hMax ^ 3) +
        b5 * (h * hMax ^ 4) + b6 * (h * hMax ^ 5) := by ring
    rw [hExp]
    linarith only [ht0, hLinT1, hT2, hT3, hT4, hT5, hT6, hb2h, hb3h, hb4h, hb5h, hb6h, hComb]
  refine ⟨hTotalPos, fun hZero => ?_⟩
  rw [hZero, mul_zero] at hTotalPos
  exact lt_irrefl 0 hTotalPos

/-- Helper instantiating `srdc_poly6_no_root_taylor_real` on shifted coordinate `y = x - 11` over
    the certified bracket `[(srdcLCert : ℝ), (srdcU7Ref : ℝ)]` with `hMax = 1 / 10000`. -/
private theorem srdc_elim_shifted_on_bracket_real
    (a6 a5 a4 a3 a2 a1 a0 sgn b2 b3 b4 b5 b6 : ℝ)
    (hSgn : sgn = 1 ∨ sgn = -1)
    (ht0 : 0 < sgn * (a6 * ((srdcLCert : ℝ) - 11) ^ 6 + a5 * ((srdcLCert : ℝ) - 11) ^ 5 +
      a4 * ((srdcLCert : ℝ) - 11) ^ 4 + a3 * ((srdcLCert : ℝ) - 11) ^ 3 +
      a2 * ((srdcLCert : ℝ) - 11) ^ 2 + a1 * ((srdcLCert : ℝ) - 11) + a0))
    (hb2 : -b2 ≤ 15 * a6 * ((srdcLCert : ℝ) - 11) ^ 4 + 10 * a5 * ((srdcLCert : ℝ) - 11) ^ 3 +
            6 * a4 * ((srdcLCert : ℝ) - 11) ^ 2 + 3 * a3 * ((srdcLCert : ℝ) - 11) + a2 ∧
            15 * a6 * ((srdcLCert : ℝ) - 11) ^ 4 + 10 * a5 * ((srdcLCert : ℝ) - 11) ^ 3 +
            6 * a4 * ((srdcLCert : ℝ) - 11) ^ 2 + 3 * a3 * ((srdcLCert : ℝ) - 11) + a2 ≤ b2)
    (hb3 : -b3 ≤ 20 * a6 * ((srdcLCert : ℝ) - 11) ^ 3 + 10 * a5 * ((srdcLCert : ℝ) - 11) ^ 2 +
            4 * a4 * ((srdcLCert : ℝ) - 11) + a3 ∧
            20 * a6 * ((srdcLCert : ℝ) - 11) ^ 3 + 10 * a5 * ((srdcLCert : ℝ) - 11) ^ 2 +
            4 * a4 * ((srdcLCert : ℝ) - 11) + a3 ≤ b3)
    (hb4 : -b4 ≤ 15 * a6 * ((srdcLCert : ℝ) - 11) ^ 2 + 5 * a5 * ((srdcLCert : ℝ) - 11) + a4 ∧
            15 * a6 * ((srdcLCert : ℝ) - 11) ^ 2 + 5 * a5 * ((srdcLCert : ℝ) - 11) + a4 ≤ b4)
    (hb5 : -b5 ≤ 6 * a6 * ((srdcLCert : ℝ) - 11) + a5 ∧
            6 * a6 * ((srdcLCert : ℝ) - 11) + a5 ≤ b5)
    (hb6 : -b6 ≤ a6 ∧ a6 ≤ b6)
    (ht1 : b2 * (1 / 10000) + b3 * (1 / 10000) ^ 2 + b4 * (1 / 10000) ^ 3 +
           b5 * (1 / 10000) ^ 4 + b6 * (1 / 10000) ^ 5 ≤
           sgn * (6 * a6 * ((srdcLCert : ℝ) - 11) ^ 5 + 5 * a5 * ((srdcLCert : ℝ) - 11) ^ 4 +
             4 * a4 * ((srdcLCert : ℝ) - 11) ^ 3 + 3 * a3 * ((srdcLCert : ℝ) - 11) ^ 2 +
             2 * a2 * ((srdcLCert : ℝ) - 11) + a1)) :
    ∀ x : ℝ, (srdcLCert : ℝ) ≤ x → x ≤ (srdcU7Ref : ℝ) →
      0 < sgn * srdcPoly6R a6 a5 a4 a3 a2 a1 a0 (x - 11) ∧
      srdcPoly6R a6 a5 a4 a3 a2 a1 a0 (x - 11) ≠ 0 := by
  intro x hLo hHi
  have hSpan : (srdcU7Ref : ℝ) ≤ (srdcLCert : ℝ) + 1 / 10000 := by
    unfold srdcU7Ref srdcLCert
    push_cast
    norm_num
  exact srdc_poly6_no_root_taylor_real a6 a5 a4 a3 a2 a1 a0 ((srdcLCert : ℝ) - 11) (1 / 10000)
    sgn b2 b3 b4 b5 b6 hSgn (by norm_num) ht0 hb2 hb3 hb4 hb5 hb6 ht1
    (x - 11) (by linarith) (by linarith)

/-- Helper instantiating `srdc_poly6_no_root_taylor_real` directly in unshifted `x` over
    `[(srdcLCert : ℝ), (srdcU7Ref : ℝ)]` with `hMax = 1 / 10000`. -/
private theorem srdc_elim_unshifted_on_bracket_real
    (a6 a5 a4 a3 a2 a1 a0 sgn b2 b3 b4 b5 b6 : ℝ)
    (hSgn : sgn = 1 ∨ sgn = -1)
    (ht0 : 0 < sgn * (a6 * (srdcLCert : ℝ) ^ 6 + a5 * (srdcLCert : ℝ) ^ 5 +
      a4 * (srdcLCert : ℝ) ^ 4 + a3 * (srdcLCert : ℝ) ^ 3 +
      a2 * (srdcLCert : ℝ) ^ 2 + a1 * (srdcLCert : ℝ) + a0))
    (hb2 : -b2 ≤ 15 * a6 * (srdcLCert : ℝ) ^ 4 + 10 * a5 * (srdcLCert : ℝ) ^ 3 +
            6 * a4 * (srdcLCert : ℝ) ^ 2 + 3 * a3 * (srdcLCert : ℝ) + a2 ∧
            15 * a6 * (srdcLCert : ℝ) ^ 4 + 10 * a5 * (srdcLCert : ℝ) ^ 3 +
            6 * a4 * (srdcLCert : ℝ) ^ 2 + 3 * a3 * (srdcLCert : ℝ) + a2 ≤ b2)
    (hb3 : -b3 ≤ 20 * a6 * (srdcLCert : ℝ) ^ 3 + 10 * a5 * (srdcLCert : ℝ) ^ 2 +
            4 * a4 * (srdcLCert : ℝ) + a3 ∧
            20 * a6 * (srdcLCert : ℝ) ^ 3 + 10 * a5 * (srdcLCert : ℝ) ^ 2 +
            4 * a4 * (srdcLCert : ℝ) + a3 ≤ b3)
    (hb4 : -b4 ≤ 15 * a6 * (srdcLCert : ℝ) ^ 2 + 5 * a5 * (srdcLCert : ℝ) + a4 ∧
            15 * a6 * (srdcLCert : ℝ) ^ 2 + 5 * a5 * (srdcLCert : ℝ) + a4 ≤ b4)
    (hb5 : -b5 ≤ 6 * a6 * (srdcLCert : ℝ) + a5 ∧ 6 * a6 * (srdcLCert : ℝ) + a5 ≤ b5)
    (hb6 : -b6 ≤ a6 ∧ a6 ≤ b6)
    (ht1 : b2 * (1 / 10000) + b3 * (1 / 10000) ^ 2 + b4 * (1 / 10000) ^ 3 +
           b5 * (1 / 10000) ^ 4 + b6 * (1 / 10000) ^ 5 ≤
           sgn * (6 * a6 * (srdcLCert : ℝ) ^ 5 + 5 * a5 * (srdcLCert : ℝ) ^ 4 +
             4 * a4 * (srdcLCert : ℝ) ^ 3 + 3 * a3 * (srdcLCert : ℝ) ^ 2 +
             2 * a2 * (srdcLCert : ℝ) + a1)) :
    ∀ x : ℝ, (srdcLCert : ℝ) ≤ x → x ≤ (srdcU7Ref : ℝ) →
      0 < sgn * srdcPoly6R a6 a5 a4 a3 a2 a1 a0 x ∧
      srdcPoly6R a6 a5 a4 a3 a2 a1 a0 x ≠ 0 := by
  intro x hLo hHi
  have hSpan : (srdcU7Ref : ℝ) ≤ (srdcLCert : ℝ) + 1 / 10000 := by
    unfold srdcU7Ref srdcLCert
    push_cast
    norm_num
  exact srdc_poly6_no_root_taylor_real a6 a5 a4 a3 a2 a1 a0 (srdcLCert : ℝ) (1 / 10000)
    sgn b2 b3 b4 b5 b6 hSgn (by norm_num) ht0 hb2 hb3 hb4 hb5 hb6 ht1
    x hLo (by linarith)

/-- Headline Theorem 3: Universal Real-Root Elimination Over `[(srdcLCert : ℝ), (srdcU7Ref : ℝ)]`
    for Seven Key Degree 2 through 4 Candidates (`#4` quadratic, `#1` cubic, and `#2, #3, #13,
    #14, #16` quartics). -/
theorem thm_srdc_real_root_elimination_deg2_to_deg4 :
    (∀ x : ℝ, (srdcLCert : ℝ) ≤ x → x ≤ (srdcU7Ref : ℝ) →
      0 < srdcPoly6R 0 0 0 0 4 5 (-3) (x - 11) ∧
      srdcPoly6R 0 0 0 0 4 5 (-3) (x - 11) ≠ 0) ∧
    (∀ x : ℝ, (srdcLCert : ℝ) ≤ x → x ≤ (srdcU7Ref : ℝ) →
      0 < srdcPoly6R 0 0 0 3 (-3) 3 (-1) (x - 11) ∧
      srdcPoly6R 0 0 0 3 (-3) 3 (-1) (x - 11) ≠ 0) ∧
    (∀ x : ℝ, (srdcLCert : ℝ) ≤ x → x ≤ (srdcU7Ref : ℝ) →
      srdcPoly6R 0 0 2 1 (-2) (-4) 2 (x - 11) < 0 ∧
      srdcPoly6R 0 0 2 1 (-2) (-4) 2 (x - 11) ≠ 0) ∧
    (∀ x : ℝ, (srdcLCert : ℝ) ≤ x → x ≤ (srdcU7Ref : ℝ) →
      0 < srdcPoly6R 0 0 2 4 (-1) 4 (-2) (x - 11) ∧
      srdcPoly6R 0 0 2 4 (-1) 4 (-2) (x - 11) ≠ 0) ∧
    (∀ x : ℝ, (srdcLCert : ℝ) ≤ x → x ≤ (srdcU7Ref : ℝ) →
      srdcPoly6R 0 0 5 (-2) 1 (-5) 2 (x - 11) < 0 ∧
      srdcPoly6R 0 0 5 (-2) 1 (-5) 2 (x - 11) ≠ 0) ∧
    (∀ x : ℝ, (srdcLCert : ℝ) ≤ x → x ≤ (srdcU7Ref : ℝ) →
      0 < srdcPoly6R 0 0 5 (-2) 5 0 (-1) (x - 11) ∧
      srdcPoly6R 0 0 5 (-2) 5 0 (-1) (x - 11) ≠ 0) ∧
    (∀ x : ℝ, (srdcLCert : ℝ) ≤ x → x ≤ (srdcU7Ref : ℝ) →
      0 < srdcPoly6R 0 0 5 1 2 3 (-2) (x - 11) ∧
      srdcPoly6R 0 0 5 1 2 3 (-2) (x - 11) ≠ 0) := by
  have hQ4 : ∀ x : ℝ, (srdcLCert : ℝ) ≤ x → x ≤ (srdcU7Ref : ℝ) →
      0 < (1 : ℝ) * srdcPoly6R 0 0 0 0 4 5 (-3) (x - 11) ∧
      srdcPoly6R 0 0 0 0 4 5 (-3) (x - 11) ≠ 0 :=
    srdc_elim_shifted_on_bracket_real 0 0 0 0 4 5 (-3) 1 5 1 1 1 1 (Or.inl rfl)
      (by unfold srdcLCert; push_cast; norm_num)
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by norm_num, by norm_num⟩ (by unfold srdcLCert; push_cast; norm_num)
  have hC1 : ∀ x : ℝ, (srdcLCert : ℝ) ≤ x → x ≤ (srdcU7Ref : ℝ) →
      0 < (1 : ℝ) * srdcPoly6R 0 0 0 3 (-3) 3 (-1) (x - 11) ∧
      srdcPoly6R 0 0 0 3 (-3) 3 (-1) (x - 11) ≠ 0 :=
    srdc_elim_shifted_on_bracket_real 0 0 0 3 (-3) 3 (-1) 1 2 4 1 1 1 (Or.inl rfl)
      (by unfold srdcLCert; push_cast; norm_num)
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by norm_num, by norm_num⟩ (by unfold srdcLCert; push_cast; norm_num)
  have hC2 : ∀ x : ℝ, (srdcLCert : ℝ) ≤ x → x ≤ (srdcU7Ref : ℝ) →
      0 < (-1 : ℝ) * srdcPoly6R 0 0 2 1 (-2) (-4) 2 (x - 11) ∧
      srdcPoly6R 0 0 2 1 (-2) (-4) 2 (x - 11) ≠ 0 :=
    srdc_elim_shifted_on_bracket_real 0 0 2 1 (-2) (-4) 2 (-1) 3 6 3 1 1 (Or.inr rfl)
      (by unfold srdcLCert; push_cast; norm_num)
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by norm_num, by norm_num⟩ (by unfold srdcLCert; push_cast; norm_num)
  have hC3 : ∀ x : ℝ, (srdcLCert : ℝ) ≤ x → x ≤ (srdcU7Ref : ℝ) →
      0 < (1 : ℝ) * srdcPoly6R 0 0 2 4 (-1) 4 (-2) (x - 11) ∧
      srdcPoly6R 0 0 2 4 (-1) 4 (-2) (x - 11) ≠ 0 :=
    srdc_elim_shifted_on_bracket_real 0 0 2 4 (-1) 4 (-2) 1 8 9 3 1 1 (Or.inl rfl)
      (by unfold srdcLCert; push_cast; norm_num)
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by norm_num, by norm_num⟩ (by unfold srdcLCert; push_cast; norm_num)
  have hC13 : ∀ x : ℝ, (srdcLCert : ℝ) ≤ x → x ≤ (srdcU7Ref : ℝ) →
      0 < (-1 : ℝ) * srdcPoly6R 0 0 5 (-2) 1 (-5) 2 (x - 11) ∧
      srdcPoly6R 0 0 5 (-2) 1 (-5) 2 (x - 11) ≠ 0 :=
    srdc_elim_shifted_on_bracket_real 0 0 5 (-2) 1 (-5) 2 (-1) 6 8 6 1 1 (Or.inr rfl)
      (by unfold srdcLCert; push_cast; norm_num)
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by norm_num, by norm_num⟩ (by unfold srdcLCert; push_cast; norm_num)
  have hC14 : ∀ x : ℝ, (srdcLCert : ℝ) ≤ x → x ≤ (srdcU7Ref : ℝ) →
      0 < (1 : ℝ) * srdcPoly6R 0 0 5 (-2) 5 0 (-1) (x - 11) ∧
      srdcPoly6R 0 0 5 (-2) 5 0 (-1) (x - 11) ≠ 0 :=
    srdc_elim_shifted_on_bracket_real 0 0 5 (-2) 5 0 (-1) 1 10 8 6 1 1 (Or.inl rfl)
      (by unfold srdcLCert; push_cast; norm_num)
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by norm_num, by norm_num⟩ (by unfold srdcLCert; push_cast; norm_num)
  have hC16 : ∀ x : ℝ, (srdcLCert : ℝ) ≤ x → x ≤ (srdcU7Ref : ℝ) →
      0 < (1 : ℝ) * srdcPoly6R 0 0 5 1 2 3 (-2) (x - 11) ∧
      srdcPoly6R 0 0 5 1 2 3 (-2) (x - 11) ≠ 0 :=
    srdc_elim_shifted_on_bracket_real 0 0 5 1 2 3 (-2) 1 11 11 6 1 1 (Or.inl rfl)
      (by unfold srdcLCert; push_cast; norm_num)
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by norm_num, by norm_num⟩ (by unfold srdcLCert; push_cast; norm_num)
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro x hLo hHi; have h := hQ4 x hLo hHi; exact ⟨by linarith, h.2⟩
  · intro x hLo hHi; have h := hC1 x hLo hHi; exact ⟨by linarith, h.2⟩
  · intro x hLo hHi; have h := hC2 x hLo hHi; exact ⟨by linarith, h.2⟩
  · intro x hLo hHi; have h := hC3 x hLo hHi; exact ⟨by linarith, h.2⟩
  · intro x hLo hHi; have h := hC13 x hLo hHi; exact ⟨by linarith, h.2⟩
  · intro x hLo hHi; have h := hC14 x hLo hHi; exact ⟨by linarith, h.2⟩
  · intro x hLo hHi; have h := hC16 x hLo hHi; exact ⟨by linarith, h.2⟩

/-- Headline Theorem 4: Exports the General Degree-6 Taylor Monotonicity No-Root Theorem Over `ℝ`
    (`srdc_poly6_no_root_taylor_real`) and Proves Universal Real-Root Elimination Over
    `[(srdcLCert : ℝ), (srdcU7Ref : ℝ)]` for Degree-5 Height-5 Candidates and Natural Degree-2/3/6
    Steinberg and Cogrowth Families. -/
theorem thm_srdc_real_root_elimination_deg5_and_deg6 :
    (∀ (a6 a5 a4 a3 a2 a1 a0 zL hMax sgn b2 b3 b4 b5 b6 : ℝ),
      (sgn = 1 ∨ sgn = -1) →
      0 < hMax →
      0 < sgn * (a6 * zL ^ 6 + a5 * zL ^ 5 + a4 * zL ^ 4 + a3 * zL ^ 3 +
        a2 * zL ^ 2 + a1 * zL + a0) →
      (-b2 ≤ 15 * a6 * zL ^ 4 + 10 * a5 * zL ^ 3 + 6 * a4 * zL ^ 2 + 3 * a3 * zL + a2 ∧
        15 * a6 * zL ^ 4 + 10 * a5 * zL ^ 3 + 6 * a4 * zL ^ 2 + 3 * a3 * zL + a2 ≤ b2) →
      (-b3 ≤ 20 * a6 * zL ^ 3 + 10 * a5 * zL ^ 2 + 4 * a4 * zL + a3 ∧
        20 * a6 * zL ^ 3 + 10 * a5 * zL ^ 2 + 4 * a4 * zL + a3 ≤ b3) →
      (-b4 ≤ 15 * a6 * zL ^ 2 + 5 * a5 * zL + a4 ∧
        15 * a6 * zL ^ 2 + 5 * a5 * zL + a4 ≤ b4) →
      (-b5 ≤ 6 * a6 * zL + a5 ∧ 6 * a6 * zL + a5 ≤ b5) →
      (-b6 ≤ a6 ∧ a6 ≤ b6) →
      b2 * hMax + b3 * hMax ^ 2 + b4 * hMax ^ 3 + b5 * hMax ^ 4 + b6 * hMax ^ 5 ≤
        sgn * (6 * a6 * zL ^ 5 + 5 * a5 * zL ^ 4 + 4 * a4 * zL ^ 3 +
          3 * a3 * zL ^ 2 + 2 * a2 * zL + a1) →
      ∀ z : ℝ, zL ≤ z → z ≤ zL + hMax →
        0 < sgn * srdcPoly6R a6 a5 a4 a3 a2 a1 a0 z ∧
        srdcPoly6R a6 a5 a4 a3 a2 a1 a0 z ≠ 0) ∧
    (∀ x : ℝ, (srdcLCert : ℝ) ≤ x → x ≤ (srdcU7Ref : ℝ) →
      0 < srdcPoly6R 0 2 1 2 5 4 (-3) (x - 11) ∧
      srdcPoly6R 0 2 1 2 5 4 (-3) (x - 11) ≠ 0) ∧
    (∀ x : ℝ, (srdcLCert : ℝ) ≤ x → x ≤ (srdcU7Ref : ℝ) →
      srdcPoly6R 0 2 4 (-5) (-5) (-4) 3 (x - 11) < 0 ∧
      srdcPoly6R 0 2 4 (-5) (-5) (-4) 3 (x - 11) ≠ 0) ∧
    (∀ x : ℝ, (srdcLCert : ℝ) ≤ x → x ≤ (srdcU7Ref : ℝ) →
      0 < srdcPoly6R 0 0 0 0 1 (-2) (-108) x ∧
      srdcPoly6R 0 0 0 0 1 (-2) (-108) x ≠ 0) ∧
    (∀ x : ℝ, (srdcLCert : ℝ) ≤ x → x ≤ (srdcU7Ref : ℝ) →
      srdcPoly6R 0 0 0 1 (-24) 96 96 x < 0 ∧
      srdcPoly6R 0 0 0 1 (-24) 96 96 x ≠ 0) ∧
    (∀ x : ℝ, (srdcLCert : ℝ) ≤ x → x ≤ (srdcU7Ref : ℝ) →
      0 < srdcPoly6R 1 0 (-96) 0 1536 0 6144 x ∧
      srdcPoly6R 1 0 (-96) 0 1536 0 6144 x ≠ 0) := by
  have hD5A : ∀ x : ℝ, (srdcLCert : ℝ) ≤ x → x ≤ (srdcU7Ref : ℝ) →
      0 < (1 : ℝ) * srdcPoly6R 0 2 1 2 5 4 (-3) (x - 11) ∧
      srdcPoly6R 0 2 1 2 5 4 (-3) (x - 11) ≠ 0 :=
    srdc_elim_shifted_on_bracket_real 0 2 1 2 5 4 (-3) 1 12 9 7 3 1 (Or.inl rfl)
      (by unfold srdcLCert; push_cast; norm_num)
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by norm_num, by norm_num⟩ (by unfold srdcLCert; push_cast; norm_num)
  have hD5B : ∀ x : ℝ, (srdcLCert : ℝ) ≤ x → x ≤ (srdcU7Ref : ℝ) →
      0 < (-1 : ℝ) * srdcPoly6R 0 2 4 (-5) (-5) (-4) 3 (x - 11) ∧
      srdcPoly6R 0 2 4 (-5) (-5) (-4) 3 (x - 11) ≠ 0 :=
    srdc_elim_shifted_on_bracket_real 0 2 4 (-5) (-5) (-4) 3 (-1) 7 8 10 3 1 (Or.inr rfl)
      (by unfold srdcLCert; push_cast; norm_num)
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by norm_num, by norm_num⟩ (by unfold srdcLCert; push_cast; norm_num)
  have hNat2 : ∀ x : ℝ, (srdcLCert : ℝ) ≤ x → x ≤ (srdcU7Ref : ℝ) →
      0 < (1 : ℝ) * srdcPoly6R 0 0 0 0 1 (-2) (-108) x ∧
      srdcPoly6R 0 0 0 0 1 (-2) (-108) x ≠ 0 :=
    srdc_elim_unshifted_on_bracket_real 0 0 0 0 1 (-2) (-108) 1 2 1 1 1 1 (Or.inl rfl)
      (by unfold srdcLCert; push_cast; norm_num)
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by norm_num, by norm_num⟩ (by unfold srdcLCert; push_cast; norm_num)
  have hSt3 : ∀ x : ℝ, (srdcLCert : ℝ) ≤ x → x ≤ (srdcU7Ref : ℝ) →
      0 < (-1 : ℝ) * srdcPoly6R 0 0 0 1 (-24) 96 96 x ∧
      srdcPoly6R 0 0 0 1 (-24) 96 96 x ≠ 0 :=
    srdc_elim_unshifted_on_bracket_real 0 0 0 1 (-24) 96 96 (-1) 12 2 1 1 1 (Or.inr rfl)
      (by unfold srdcLCert; push_cast; norm_num)
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by norm_num, by norm_num⟩ (by unfold srdcLCert; push_cast; norm_num)
  have hSt6 : ∀ x : ℝ, (srdcLCert : ℝ) ≤ x → x ≤ (srdcU7Ref : ℝ) →
      0 < (1 : ℝ) * srdcPoly6R 1 0 (-96) 0 1536 0 6144 x ∧
      srdcPoly6R 1 0 (-96) 0 1536 0 6144 x ≠ 0 :=
    srdc_elim_unshifted_on_bracket_real 1 0 (-96) 0 1536 0 6144 1 200000 30000 2000 80 2 (Or.inl rfl)
      (by unfold srdcLCert; push_cast; norm_num)
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by unfold srdcLCert; push_cast; norm_num, by unfold srdcLCert; push_cast; norm_num⟩
      ⟨by norm_num, by norm_num⟩ (by unfold srdcLCert; push_cast; norm_num)
  refine ⟨srdc_poly6_no_root_taylor_real, ?_, ?_, ?_, ?_, ?_⟩
  · intro x hLo hHi; have h := hD5A x hLo hHi; exact ⟨by linarith, h.2⟩
  · intro x hLo hHi; have h := hD5B x hLo hHi; exact ⟨by linarith, h.2⟩
  · intro x hLo hHi; have h := hNat2 x hLo hHi; exact ⟨by linarith, h.2⟩
  · intro x hLo hHi; have h := hSt3 x hLo hHi; exact ⟨by linarith, h.2⟩
  · intro x hLo hHi; have h := hSt6 x hLo hHi; exact ⟨by linarith, h.2⟩

/-! ============================================================================================
 SECTION 4: Real-Interval Bracket Monotonicity, Rational Height Exclusion, and Quadratic Closure
 ============================================================================================ -/

/-- Headline Theorem 5: General Real-Interval Exclusion and Bracket Tightening Criteria Over `ℝ`
    and `ℤ`:
    1. Outward-rounded bracket monotonicity and root-exclusion inheritance: tightening
       `L1 ≤ L2` and `U2 ≤ U1` contracts width (`U2 - L2 ≤ U1 - L1`, strictly when either endpoint
       tightens) and preserves every root exclusion `P(z) ≠ 0` from `[L1, U1]` onto `[L2, U2]`.
    2. Universal rational height-exclusion and integer-denominator stratum criterion: for any
       real bracket `[L, U]` and integers `p, q : ℤ` with `0 < q`, any root `ρ = p / q ∈ [L, U]`
       must satisfy `q * L ≤ p ≤ q * U`; whenever `p / q < L` or `U < p / q`, no `ρ ∈ [L, U]`
       satisfies `q * ρ = p`; and whenever `p < q * L` and `q * U < p + 1`, NO rational `r / q`
       (`r : ℤ`) with denominator `q` lies anywhere in `[L, U]`.
    3. Universal quadratic bracket separation without division: if `a * Q(L) > 0`, `a * Q(U) > 0`,
       and the vertex lies outside `[L, U]` (`0 ≤ a * (2 a L + b)` or `a * (2 a U + b) ≤ 0`), then
       `0 < a * Q(ρ)` and `Q(ρ) ≠ 0` for every `ρ ∈ [L, U]`.
    4. Direct instantiation on `[(srdcLCert : ℝ), (srdcU7Ref : ℝ)]`: rules out EVERY rational
       `r / 24` (`r : ℤ`, hence every `r / d` with `d ∣ 24`, including integers, halves, thirds,
       quarters, sixths, eighths, twelfths, and 24-cell fractions) and `x^2 - 2 x - 108`. -/
theorem thm_srdc_honest_spectral_closure_summary :
    (∀ (P : ℝ → ℝ) (L1 L2 U2 U1 : ℝ),
      L1 ≤ L2 → U2 ≤ U1 →
      U2 - L2 ≤ U1 - L1 ∧
      ((L1 < L2 ∨ U2 < U1) → U2 - L2 < U1 - L1) ∧
      ((∀ z : ℝ, L1 ≤ z → z ≤ U1 → P z ≠ 0) →
        ∀ ρ : ℝ, L2 ≤ ρ → ρ ≤ U2 → P ρ ≠ 0)) ∧
    (∀ (L U : ℝ) (p q : ℤ), 0 < q →
      ((∀ ρ : ℝ, L ≤ ρ → ρ ≤ U → (q : ℝ) * ρ = (p : ℝ) →
          (q : ℝ) * L ≤ (p : ℝ) ∧ (p : ℝ) ≤ (q : ℝ) * U) ∧
       (((p : ℝ) / (q : ℝ) < L ∨ U < (p : ℝ) / (q : ℝ)) →
          ∀ ρ : ℝ, L ≤ ρ → ρ ≤ U → (q : ℝ) * ρ ≠ (p : ℝ)) ∧
       ((p : ℝ) < (q : ℝ) * L → (q : ℝ) * U < ((p + 1 : ℤ) : ℝ) →
          ∀ (r : ℤ) (ρ : ℝ), L ≤ ρ → ρ ≤ U → (q : ℝ) * ρ ≠ (r : ℝ)))) ∧
    (∀ (a b c L U : ℝ),
      0 < a * (a * L ^ 2 + b * L + c) →
      0 < a * (a * U ^ 2 + b * U + c) →
      (0 ≤ a * (2 * a * L + b) ∨ a * (2 * a * U + b) ≤ 0) →
      ∀ ρ : ℝ, L ≤ ρ → ρ ≤ U →
        0 < a * (a * ρ ^ 2 + b * ρ + c) ∧ a * ρ ^ 2 + b * ρ + c ≠ 0) ∧
    ((∀ (r : ℤ) (ρ : ℝ), (srdcLCert : ℝ) ≤ ρ → ρ ≤ (srdcU7Ref : ℝ) → (24 : ℝ) * ρ ≠ (r : ℝ)) ∧
      (∀ ρ : ℝ, (srdcLCert : ℝ) ≤ ρ → ρ ≤ (srdcU7Ref : ℝ) →
        0 < ρ ^ 2 - 2 * ρ - 108 ∧ ρ ^ 2 - 2 * ρ - 108 ≠ 0)) := by
  have hMono : ∀ (P : ℝ → ℝ) (L1 L2 U2 U1 : ℝ),
      L1 ≤ L2 → U2 ≤ U1 →
      U2 - L2 ≤ U1 - L1 ∧
      ((L1 < L2 ∨ U2 < U1) → U2 - L2 < U1 - L1) ∧
      ((∀ z : ℝ, L1 ≤ z → z ≤ U1 → P z ≠ 0) →
        ∀ ρ : ℝ, L2 ≤ ρ → ρ ≤ U2 → P ρ ≠ 0) := by
    intro P L1 L2 U2 U1 hL hU
    refine ⟨by linarith, ?_, ?_⟩
    · intro hStrict
      rcases hStrict with hLt | hUt <;> linarith
    · intro hNoRoot ρ hρL hρU
      exact hNoRoot ρ (le_trans hL hρL) (le_trans hρU hU)
  have hRat : ∀ (L U : ℝ) (p q : ℤ), 0 < q →
      ((∀ ρ : ℝ, L ≤ ρ → ρ ≤ U → (q : ℝ) * ρ = (p : ℝ) →
          (q : ℝ) * L ≤ (p : ℝ) ∧ (p : ℝ) ≤ (q : ℝ) * U) ∧
       (((p : ℝ) / (q : ℝ) < L ∨ U < (p : ℝ) / (q : ℝ)) →
          ∀ ρ : ℝ, L ≤ ρ → ρ ≤ U → (q : ℝ) * ρ ≠ (p : ℝ)) ∧
       ((p : ℝ) < (q : ℝ) * L → (q : ℝ) * U < ((p + 1 : ℤ) : ℝ) →
          ∀ (r : ℤ) (ρ : ℝ), L ≤ ρ → ρ ≤ U → (q : ℝ) * ρ ≠ (r : ℝ))) := by
    intro L U p q hq
    have hqR : (0 : ℝ) < (q : ℝ) := Int.cast_pos.mpr hq
    refine ⟨?_, ?_, ?_⟩
    · intro ρ hρL hρU hEq
      have h1 : (q : ℝ) * L ≤ (q : ℝ) * ρ := mul_le_mul_of_nonneg_left hρL (le_of_lt hqR)
      have h2 : (q : ℝ) * ρ ≤ (q : ℝ) * U := mul_le_mul_of_nonneg_left hρU (le_of_lt hqR)
      exact ⟨by linarith, by linarith⟩
    · intro hOut ρ hρL hρU hEq
      have h1 : (q : ℝ) * L ≤ (q : ℝ) * ρ := mul_le_mul_of_nonneg_left hρL (le_of_lt hqR)
      have h2 : (q : ℝ) * ρ ≤ (q : ℝ) * U := mul_le_mul_of_nonneg_left hρU (le_of_lt hqR)
      rcases hOut with hLt | hGt
      · have hMul : (p : ℝ) / (q : ℝ) * (q : ℝ) < L * (q : ℝ) :=
          mul_lt_mul_of_pos_right hLt hqR
        rw [div_mul_cancel₀ _ (ne_of_gt hqR), mul_comm L (q : ℝ)] at hMul
        linarith
      · have hMul : U * (q : ℝ) < (p : ℝ) / (q : ℝ) * (q : ℝ) :=
          mul_lt_mul_of_pos_right hGt hqR
        rw [div_mul_cancel₀ _ (ne_of_gt hqR), mul_comm U (q : ℝ)] at hMul
        linarith
    · intro hLo hHi r ρ hρL hρU hEq
      have h1 : (q : ℝ) * L ≤ (q : ℝ) * ρ := mul_le_mul_of_nonneg_left hρL (le_of_lt hqR)
      have h2 : (q : ℝ) * ρ ≤ (q : ℝ) * U := mul_le_mul_of_nonneg_left hρU (le_of_lt hqR)
      rcases le_or_gt r p with hLe | hGt
      · have hLeR : (r : ℝ) ≤ (p : ℝ) := Int.cast_le.mpr hLe
        linarith
      · have hGe : p + 1 ≤ r := by omega
        have hGeR : ((p + 1 : ℤ) : ℝ) ≤ (r : ℝ) := Int.cast_le.mpr hGe
        linarith
  have hQuad : ∀ (a b c L U : ℝ),
      0 < a * (a * L ^ 2 + b * L + c) →
      0 < a * (a * U ^ 2 + b * U + c) →
      (0 ≤ a * (2 * a * L + b) ∨ a * (2 * a * U + b) ≤ 0) →
      ∀ ρ : ℝ, L ≤ ρ → ρ ≤ U →
        0 < a * (a * ρ ^ 2 + b * ρ + c) ∧ a * ρ ^ 2 + b * ρ + c ≠ 0 := by
    intro a b c L U hL hU hVertex ρ hρL hρU
    have hPos : 0 < a * (a * ρ ^ 2 + b * ρ + c) := by
      rcases hVertex with hM | hM
      · have hId : a * (a * ρ ^ 2 + b * ρ + c) =
            a * (a * L ^ 2 + b * L + c) + a * (2 * a * L + b) * (ρ - L) +
            (a * (ρ - L)) ^ 2 := by ring
        have hTerm1 : 0 ≤ a * (2 * a * L + b) * (ρ - L) := mul_nonneg hM (by linarith)
        have hTerm2 : 0 ≤ (a * (ρ - L)) ^ 2 := sq_nonneg (a * (ρ - L))
        linarith
      · have hId : a * (a * ρ ^ 2 + b * ρ + c) =
            a * (a * U ^ 2 + b * U + c) + (-(a * (2 * a * U + b))) * (U - ρ) +
            (a * (U - ρ)) ^ 2 := by ring
        have hTerm1 : 0 ≤ (-(a * (2 * a * U + b))) * (U - ρ) :=
          mul_nonneg (by linarith) (by linarith)
        have hTerm2 : 0 ≤ (a * (U - ρ)) ^ 2 := sq_nonneg (a * (U - ρ))
        linarith
    refine ⟨hPos, fun hZero => ?_⟩
    rw [hZero, mul_zero] at hPos
    exact lt_irrefl 0 hPos
  refine ⟨hMono, hRat, hQuad, ?_, ?_⟩
  · intro r ρ hLo hHi
    have hStratum := (hRat (srdcLCert : ℝ) (srdcU7Ref : ℝ) 274 24 (by decide)).2.2
      (by unfold srdcLCert; push_cast; norm_num)
      (by unfold srdcU7Ref; push_cast; norm_num) r ρ hLo hHi
    simpa using hStratum
  · intro ρ hLo hHi
    have hNat := hQuad 1 (-2) (-108) (srdcLCert : ℝ) (srdcU7Ref : ℝ)
      (by unfold srdcLCert; push_cast; norm_num)
      (by unfold srdcU7Ref; push_cast; norm_num)
      (Or.inl (by unfold srdcLCert; push_cast; norm_num)) ρ hLo hHi
    refine ⟨by linarith [hNat.1], fun hZ => hNat.2 (by linarith)⟩

end SpectralRadiusDeepCollapse3434
end Vibe
