import Vibe.Algebra
import Vibe.Rule
import Vibe.Quantum
import Vibe.Fock.Ring
import Vibe.Base.RealAnalysis
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.BigOperators.Group.Finset.Basic
import Mathlib.Analysis.Calculus.MeanValue
import Mathlib.Analysis.SpecialFunctions.ExpDeriv
import Mathlib.Analysis.SpecialFunctions.Log.Basic
import Mathlib.Analysis.SpecialFunctions.Log.Deriv
import Mathlib.Analysis.SpecialFunctions.Sqrt
import Mathlib.Data.Fintype.BigOperators
import Mathlib.Data.Fintype.Pi
import Mathlib.Data.Rat.Defs
import Mathlib.Logic.Equiv.Defs
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Algebra.Order.Field.Rat
import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Comp
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Born Measure Uniqueness (`q = 2`) & Minimal One-Axiom Floor on `{3,4,3,4}`

Scope: Fine-graining selection of the q = 2 exponent, envariance monotonicity uniqueness of Born weights, bare-U coin Chernoff concentration, and the zero-axiom impossibility floor.
Does not prove: Physical wave-function collapse dynamics or empirical selection of quantum probabilities without the stated operational bridge axiom.

Pure Lean `4.35.0` formal verification (`0 sorry`, `0 axiom`, `0 native_decide`, `0 unsafe`,
`0 implemented_by`, `0 open Classical`, `0` bare `import Mathlib`) establishing four machine-checked
headline theorems resolving what is and is not derivable about the Born measure `|ψ|^2` on Vibe
Theory's discrete unitary `{3,4,3,4}` cyclotomic Fock space (`ℤ[ζ_9][1/6]` and `ℝ^n`):

1. **`thm_bmu_fine_graining_forces_q_eq_two`**:
   Proves that the `m`-way orthogonal splitter `splitState m a b` is an exact `L^2`-norm-preserving
   isometry (`∑ |split|^2 = a^2 + b^2`) for every `m ≥ 1`, derives the exact closed-form `L^q`
   orthogonal fine-graining defect
     `w_q^{after} - w_q^{before} = a^q b^q (m^{1 - q/2} - 1) / ((m^{1 - q/2} a^q + b^q)(a^q + b^q))`,
   proves that fine-graining invariance holds for `q > 0` (`m ≥ 2`) if and only if `q = 2` (even at
   the single coin state `(1/2, √3/2)`), establishes explicit rational failure defects for `q = 1`
   (`6/35`), `q = 3` (`-1728/14105`), `q = 4` (`-62208/372385`), and `q = 0` branch-counting
   (`(m - 1) / (2 (m + 1))`), and links directly to `Vibe.Quantum.splitterUtot_6` (`E-QTM-0204`).

2. **`thm_bmu_envariance_monotonicity_uniquely_born`**:
   Proves `S_M`-envariance permutation uniqueness (`w_i = 1 / M`), constructive rational
   fine-graining partitions (`counts j / M`), direct bridges to `Vibe.Quantum` (`24/24` `S_4`
   permutations on `envPsi4` and `36/36` `ℤ_6 × ℤ_6` symmetries on `envPsi2`), and the Archimedean
   rational-density plus monotonicity squeeze forcing ANY additive, `S_n`-envariant, monotone branch
   function `μ : ℝ → ℝ` on `[0, 1]` to satisfy `μ x = x` identically for all real `x ∈ [0, 1]`
   (and across all cyclotomic `ℤ[ζ_9][1/6]` Fock norms).

3. **`thm_bmu_vibe_coin_split_and_chernoff_concentration`**:
   Connects directly to Vibe's exact `D` (`3/4, 1/4`) and `C` (`1/4, 3/4`) coins in `NinthLoc6`
   (`Vibe.Fock.Ring`) and `Eis` (`Vibe.Rule` / `Vibe.Quantum`), proves exact `N`-trial product
   normalization, expectation `N p`, empirical-frequency variance `p(1 - p)/N`, finite-`N` Chebyshev
   concentration (`< 1 / (4 N ε^2)` for `p ∈ {1/4, 3/4}`), full exponential Chernoff-Hoeffding
   concentration `≤ 2 exp(-2 N ε^2)` (proved from first principles via Hoeffding's lemma and mean-value
   calculus), and exact `L^q` (`q ≠ 2`) deformed frequency drift `p_q ≠ p` (`p_4 = 1/10`,
   `p_1 = 1/(1 + √3)`, `p_0 = 1/2` at `p = 1/4`) proving non-Born norms concentrate exponentially on
   the wrong frequency.

4. **`thm_bmu_zero_axiom_impossibility_and_bridge_floor`**:
   Constructs the group of signed pointer-basis permutation unitaries `SignedPermUnitary n`, proves
   two-sided orthogonality `M^T M = M M^T = I` and `L^2`-norm preservation, proves that BOTH branch
   counting `μ_count` (`q = 0`) AND non-Born `L^4` / `L^1` rules satisfy normalization,
   nonnegativity, zero-amplitude vanishing, pointer-permutation equivariance, and `±1` / `ℤ_6` phase
   invariance for EVERY `n ≥ 1`, while separating strictly from `|ψ|^2` on `(1/2, √3/2)` (`1/2 ≠ 1/4`,
   `1/10 ≠ 1/4`, `1/(1 + √3) ≠ 1/4`). This proves formally that zero-axiom derivation from unitarity
   alone is impossible and isolates orthogonal fine-graining additivity as the exact minimal 1-axiom
   floor.
-/

set_option autoImplicit false

namespace Vibe
namespace BornMeasureUniqueness3434


/-! ## Section 1: Real `L^q` Power Functional & Orthogonal Fine-Graining Uniqueness (`q = 2`) -/

/-- Exact positive real exponentiation `x^q := exp(q * log x)` for `x > 0`. -/
noncomputable def rpowPos (x q : ℝ) : ℝ :=
  Real.exp (q * Real.log x)

/-- Power-law magnitude `|a|^q` returning `0` at `a = 0` and `exp(q * log |a|)` for `a ≠ 0`. -/
noncomputable def absPowQ (a q : ℝ) : ℝ :=
  if a = 0 then 0 else Real.exp (q * Real.log |a|)

/-- Normalized `L^q` branch weight `|ψ_i|^q / ∑_j |ψ_j|^q` on `Fin n → ℝ`. -/
noncomputable def lQWeight {n : ℕ} (q : ℝ) (ψ : Fin n → ℝ) (i : Fin n) : ℝ :=
  absPowQ (ψ i) q / ∑ j : Fin n, absPowQ (ψ j) q

/-- Equal-support branch counting (`q = 0`): `1 / |supp ψ|` on nonzero entries and `0` on zeros. -/
noncomputable def branchCountWeight {n : ℕ} (ψ : Fin n → ℝ) (i : Fin n) : ℝ :=
  if ψ i = 0 then 0
  else 1 / ((Finset.univ.filter (fun j : Fin n => ψ j ≠ 0)).card : ℝ)

/-- Isometric `m`-way orthogonal refinement splitting branch `a` into `m` equal copies `a / √m`
    while keeping orthogonal branch `b` fixed. -/
noncomputable def splitState (m : ℕ) (a b : ℝ) : Fin (m + 1) → ℝ :=
  fun k => if k.val < m then a / Real.sqrt (m : ℝ) else b

/-- Coarse `L^q` weight of branch `a` in `(a, b)`. -/
noncomputable def coarseWeightQ (q a b : ℝ) : ℝ :=
  lQWeight q ![a, b] ⟨0, by decide⟩

/-- Sum of `L^q` weights across the `m` fine-grained orthogonal sub-branches of `a`. -/
noncomputable def splitSubspaceWeightQ (q : ℝ) (m : ℕ) (a b : ℝ) : ℝ :=
  ∑ k : Fin (m + 1), if k.val < m then lQWeight q (splitState m a b) k else 0

/-- Sum of branch-counting weights (`q = 0`) across the `m` fine-grained sub-branches of `a`. -/
noncomputable def splitSubspaceWeightCount (m : ℕ) (a b : ℝ) : ℝ :=
  ∑ k : Fin (m + 1), if k.val < m then branchCountWeight (splitState m a b) k else 0

private theorem rpowPos_pos (x q : ℝ) : 0 < rpowPos x q :=
  Real.exp_pos (q * Real.log x)

private theorem absPowQ_nonneg (a q : ℝ) : 0 ≤ absPowQ a q := by
  unfold absPowQ
  split
  · exact le_refl 0
  · exact le_of_lt (Real.exp_pos _)

private theorem absPowQ_pos_of_ne {a : ℝ} (ha : a ≠ 0) (q : ℝ) : 0 < absPowQ a q := by
  unfold absPowQ
  rw [ite_eq_right ha]
  exact Real.exp_pos _

private theorem absPowQ_of_pos {a : ℝ} (ha : 0 < a) (q : ℝ) : absPowQ a q = rpowPos a q := by
  unfold absPowQ rpowPos
  rw [ite_eq_right (ne_of_gt ha), abs_of_pos ha]

private theorem absPowQ_neg_eq (a q : ℝ) : absPowQ (-a) q = absPowQ a q := by
  unfold absPowQ
  by_cases ha : a = 0
  · subst ha; simp
  · have hna : -a ≠ 0 := neg_ne_zero.mpr ha
    rw [ite_eq_right hna, ite_eq_right ha, abs_neg]

private theorem absPowQ_nat (a : ℝ) : ∀ n : ℕ, 1 ≤ n → absPowQ a (n : ℝ) = |a| ^ n := by
  intro n hn
  by_cases ha : a = 0
  · subst ha
    unfold absPowQ
    simp only [↓reduceIte, abs_zero]
    have hnz : n ≠ 0 := by omega
    rw [zero_pow hnz]
  · unfold absPowQ
    rw [ite_eq_right ha]
    have habs : 0 < |a| := abs_pos.mpr ha
    rw [← Vibe.Base.RealAnalysis.log_pow |a| habs n, Real.exp_log (pow_pos habs n)]

private theorem rpowPos_add (x p q : ℝ) : rpowPos x (p + q) = rpowPos x p * rpowPos x q := by
  unfold rpowPos
  rw [add_mul, Real.exp_add]

private theorem rpowPos_zero (x : ℝ) : rpowPos x 0 = 1 := by
  unfold rpowPos
  simp

private theorem rpowPos_one {x : ℝ} (hx : 0 < x) : rpowPos x 1 = x := by
  unfold rpowPos
  rw [one_mul, Real.exp_log hx]

private theorem rpowPos_mul {x y : ℝ} (hx : 0 < x) (hy : 0 < y) (q : ℝ) :
    rpowPos (x * y) q = rpowPos x q * rpowPos y q := by
  unfold rpowPos
  rw [Real.log_mul (ne_of_gt hx) (ne_of_gt hy), mul_add, Real.exp_add]

private theorem rpowPos_div {x y : ℝ} (hx : 0 < x) (hy : 0 < y) (q : ℝ) :
    rpowPos (x / y) q = rpowPos x q / rpowPos y q := by
  unfold rpowPos
  rw [Real.log_div (ne_of_gt hx) (ne_of_gt hy), mul_sub, Real.exp_sub]

private theorem rpowPos_sqrt {x : ℝ} (hx : 0 < x) (q : ℝ) :
    rpowPos (Real.sqrt x) q = rpowPos x (q / 2) := by
  have hs : 0 < Real.sqrt x := Vibe.Base.RealAnalysis.sqrt_pos_of_pos hx
  have hLogSq : (2 : ℝ) * Real.log (Real.sqrt x) = Real.log x := by
    have hSq : (Real.sqrt x) ^ 2 = x := Real.sq_sqrt (le_of_lt hx)
    have hL := Vibe.Base.RealAnalysis.log_pow (Real.sqrt x) hs 2
    push_cast at hL
    rw [hSq] at hL
    exact hL.symm
  unfold rpowPos
  congr 1
  rw [← hLogSq]
  ring

private theorem rpowPos_eq_one_iff {x : ℝ} (hx1 : 1 < x) (r : ℝ) :
    rpowPos x r = 1 ↔ r = 0 := by
  have hLogPos : 0 < Real.log x := Real.log_pos hx1
  constructor
  · intro h
    unfold rpowPos at h
    have hExp : Real.exp (r * Real.log x) = Real.exp 0 := by rw [h, Real.exp_zero]
    have hArg : r * Real.log x = 0 := Real.exp_injective hExp
    rcases mul_eq_zero.mp hArg with hr | hlog
    · exact hr
    · linarith
  · intro hr
    subst hr
    exact rpowPos_zero x

private theorem sum_splitState_lt {m : ℕ} (f : Fin (m + 1) → ℝ) :
    (∑ k : Fin (m + 1), if k.val < m then f k else 0) =
      (∑ k : Fin m, f (Fin.castSucc k)) := by
  rw [Fin.sum_univ_castSucc]
  have hLast : ¬ ((Fin.last m).val < m) := by simp
  simp only [Fin.val_castSucc, hLast, ↓reduceIte, add_zero]
  refine Finset.sum_congr rfl fun k _ => ?_
  simp [k.isLt]

private theorem sum_splitState_all {m : ℕ} (f : Fin (m + 1) → ℝ) :
    (∑ k : Fin (m + 1), f k) = (∑ k : Fin m, f (Fin.castSucc k)) + f (Fin.last m) :=
  Fin.sum_univ_castSucc f

/-- Exact `L^2` norm preservation of the `m`-way orthogonal splitter `splitState m a b`. -/
private theorem splitState_norm_sq {m : ℕ} (hm : 1 ≤ m) (a b : ℝ) :
    (∑ k : Fin (m + 1), (splitState m a b k) ^ 2) = a ^ 2 + b ^ 2 := by
  have hmPos : (0 : ℝ) < (m : ℝ) := by exact_mod_cast Nat.lt_of_lt_of_le Nat.zero_lt_one hm
  have hmNe : (m : ℝ) ≠ 0 := ne_of_gt hmPos
  have hSq : (Real.sqrt (m : ℝ)) ^ 2 = (m : ℝ) := Real.sq_sqrt (le_of_lt hmPos)
  rw [sum_splitState_all]
  have hCast : ∀ k : Fin m, (splitState m a b (Fin.castSucc k)) ^ 2 = a ^ 2 / (m : ℝ) := by
    intro k
    unfold splitState
    simp only [Fin.val_castSucc, k.isLt, ↓reduceIte]
    rw [div_pow, hSq]
  have hLast : (splitState m a b (Fin.last m)) ^ 2 = b ^ 2 := by
    unfold splitState
    simp
  rw [Finset.sum_congr rfl (fun k _ => hCast k), Finset.sum_const, Finset.card_fin,
      nsmul_eq_mul, hLast]
  field_simp [hmNe]

/-- Closed-form `m`-way `L^q` fine-graining defect on `a > 0, b > 0`. -/
private theorem splitSubspaceWeightQ_eq {q : ℝ} {m : ℕ} (hm : 1 ≤ m)
    {a b : ℝ} (ha : 0 < a) (_hb : 0 < b) :
    splitSubspaceWeightQ q m a b =
      (rpowPos (m : ℝ) (1 - q / 2) * absPowQ a q) /
      (rpowPos (m : ℝ) (1 - q / 2) * absPowQ a q + absPowQ b q) := by
  have hmPos : (0 : ℝ) < (m : ℝ) := by exact_mod_cast Nat.lt_of_lt_of_le Nat.zero_lt_one hm
  have hsPos : 0 < Real.sqrt (m : ℝ) := Vibe.Base.RealAnalysis.sqrt_pos_of_pos hmPos
  have hTerm : absPowQ (a / Real.sqrt (m : ℝ)) q = rpowPos (m : ℝ) (-(q / 2)) * absPowQ a q := by
    rw [absPowQ_of_pos (div_pos ha hsPos), absPowQ_of_pos ha, rpowPos_div ha hsPos,
        rpowPos_sqrt hmPos]
    have hNeg : rpowPos (m : ℝ) (-(q / 2)) = 1 / rpowPos (m : ℝ) (q / 2) := by
      have h0 : rpowPos (m : ℝ) (-(q / 2) + q / 2) = 1 := by
        rw [neg_add_cancel]; exact rpowPos_zero _
      rw [rpowPos_add] at h0
      have hp := ne_of_gt (rpowPos_pos (m : ℝ) (q / 2))
      field_simp [hp]
      linarith
    rw [hNeg]
    ring
  have hMulM : (m : ℝ) * absPowQ (a / Real.sqrt (m : ℝ)) q =
      rpowPos (m : ℝ) (1 - q / 2) * absPowQ a q := by
    have hm1 : (m : ℝ) = rpowPos (m : ℝ) 1 := (rpowPos_one hmPos).symm
    have hExp : (1 : ℝ) + -(q / 2) = 1 - q / 2 := by ring
    calc (m : ℝ) * absPowQ (a / Real.sqrt (m : ℝ)) q
        = (rpowPos (m : ℝ) 1 * rpowPos (m : ℝ) (-(q / 2))) * absPowQ a q := by
          rw [hTerm, ← hm1]; ring
      _ = rpowPos (m : ℝ) (1 - q / 2) * absPowQ a q := by
          rw [← rpowPos_add, hExp]
  have hDenom : (∑ j : Fin (m + 1), absPowQ (splitState m a b j) q) =
      rpowPos (m : ℝ) (1 - q / 2) * absPowQ a q + absPowQ b q := by
    rw [sum_splitState_all]
    have hCast : ∀ k : Fin m, absPowQ (splitState m a b (Fin.castSucc k)) q =
        absPowQ (a / Real.sqrt (m : ℝ)) q := by
      intro k
      unfold splitState
      simp [k.isLt]
    have hLast : absPowQ (splitState m a b (Fin.last m)) q = absPowQ b q := by
      unfold splitState
      simp
    rw [Finset.sum_congr rfl (fun k _ => hCast k), Finset.sum_const, Finset.card_fin,
        nsmul_eq_mul, hMulM, hLast]
  have hNum : (∑ k : Fin m, lQWeight q (splitState m a b) (Fin.castSucc k)) =
      (rpowPos (m : ℝ) (1 - q / 2) * absPowQ a q) /
      (rpowPos (m : ℝ) (1 - q / 2) * absPowQ a q + absPowQ b q) := by
    have hEach : ∀ k : Fin m, lQWeight q (splitState m a b) (Fin.castSucc k) =
        absPowQ (a / Real.sqrt (m : ℝ)) q /
        (rpowPos (m : ℝ) (1 - q / 2) * absPowQ a q + absPowQ b q) := by
      intro k
      unfold lQWeight splitState
      simp only [Fin.val_castSucc, k.isLt, ↓reduceIte]
      have hSub : ∑ j : Fin (m + 1), absPowQ (if j.val < m then a / Real.sqrt (m : ℝ) else b) q =
          rpowPos (m : ℝ) (1 - q / 2) * absPowQ a q + absPowQ b q := hDenom
      rw [hSub]
    rw [Finset.sum_congr rfl (fun k _ => hEach k), Finset.sum_const, Finset.card_fin,
        nsmul_eq_mul, ← mul_div_assoc, hMulM]
  unfold splitSubspaceWeightQ
  rw [sum_splitState_lt]
  exact hNum

private theorem coarseWeightQ_eq (q a b : ℝ) :
    coarseWeightQ q a b = absPowQ a q / (absPowQ a q + absPowQ b q) := by
  unfold coarseWeightQ lQWeight
  rw [Fin.sum_univ_two]
  simp

private theorem fine_graining_defect_identity {q : ℝ} {m : ℕ} (hm : 1 ≤ m)
    {a b : ℝ} (ha : 0 < a) (hb : 0 < b) :
    splitSubspaceWeightQ q m a b - coarseWeightQ q a b =
      (absPowQ a q * absPowQ b q * (rpowPos (m : ℝ) (1 - q / 2) - 1)) /
      ((rpowPos (m : ℝ) (1 - q / 2) * absPowQ a q + absPowQ b q) * (absPowQ a q + absPowQ b q)) := by
  rw [splitSubspaceWeightQ_eq hm ha hb, coarseWeightQ_eq]
  set r : ℝ := rpowPos (m : ℝ) (1 - q / 2)
  set A : ℝ := absPowQ a q
  set B : ℝ := absPowQ b q
  have haPos : 0 < A := absPowQ_pos_of_ne (ne_of_gt ha) q
  have hbPos : 0 < B := absPowQ_pos_of_ne (ne_of_gt hb) q
  have hmPos : 0 < r := rpowPos_pos _ _
  have hD1 : r * A + B ≠ 0 := by positivity
  have hD2 : A + B ≠ 0 := by positivity
  change (r * A) / (r * A + B) - A / (A + B) = (A * B * (r - 1)) / ((r * A + B) * (A + B))
  field_simp [hD1, hD2]
  ring

private theorem lQWeight_nonneg_and_sum {n : ℕ} (q : ℝ) (ψ : Fin n → ℝ)
    (hNz : ∃ i : Fin n, ψ i ≠ 0) :
    (∀ i : Fin n, 0 ≤ lQWeight q ψ i) ∧ (∑ i : Fin n, lQWeight q ψ i = 1) := by
  obtain ⟨i0, hi0⟩ := hNz
  have hPosTerm : 0 < absPowQ (ψ i0) q := absPowQ_pos_of_ne hi0 q
  have hSumPos : 0 < ∑ j : Fin n, absPowQ (ψ j) q := by
    have hLe : absPowQ (ψ i0) q ≤ ∑ j : Fin n, absPowQ (ψ j) q :=
      Finset.single_le_sum (fun j _ => absPowQ_nonneg (ψ j) q) (Finset.mem_univ i0)
    linarith
  have hSumNe : (∑ j : Fin n, absPowQ (ψ j) q) ≠ 0 := ne_of_gt hSumPos
  constructor
  · intro i
    unfold lQWeight
    exact div_nonneg (absPowQ_nonneg (ψ i) q) (le_of_lt hSumPos)
  · unfold lQWeight
    simp_rw [div_eq_mul_inv]
    rw [← Finset.sum_mul, mul_inv_cancel₀ hSumNe]

private theorem branchCountWeight_split_defect {m : ℕ} (hm : 2 ≤ m)
    {a b : ℝ} (ha : a ≠ 0) (hb : b ≠ 0) :
    branchCountWeight ![a, b] ⟨0, by decide⟩ = 1 / 2 ∧
    splitSubspaceWeightCount m a b = (m : ℝ) / ((m : ℝ) + 1) ∧
    splitSubspaceWeightCount m a b - branchCountWeight ![a, b] ⟨0, by decide⟩ =
      ((m : ℝ) - 1) / (2 * ((m : ℝ) + 1)) := by
  have hm1 : 1 ≤ m := by omega
  have hmPos : (0 : ℝ) < (m : ℝ) := by exact_mod_cast Nat.lt_of_lt_of_le Nat.zero_lt_one hm1
  have hsPos : 0 < Real.sqrt (m : ℝ) := Vibe.Base.RealAnalysis.sqrt_pos_of_pos hmPos
  have hDivNe : a / Real.sqrt (m : ℝ) ≠ 0 := div_ne_zero ha (ne_of_gt hsPos)
  have hAllNz2 : Finset.univ.filter (fun j : Fin 2 => (![a, b] : Fin 2 → ℝ) j ≠ 0) = Finset.univ := by
    ext j
    fin_cases j <;> simp [ha, hb]
  have hCoarse : branchCountWeight ![a, b] ⟨0, by decide⟩ = 1 / 2 := by
    unfold branchCountWeight
    rw [hAllNz2]
    simp [ha]
  have hAllNzM : Finset.univ.filter (fun j : Fin (m + 1) => splitState m a b j ≠ 0) = Finset.univ := by
    ext j
    simp only [Finset.mem_filter, Finset.mem_univ, true_and, iff_true]
    unfold splitState
    by_cases hj : j.val < m
    · rw [ite_eq_left hj]; exact hDivNe
    · rw [ite_eq_right hj]; exact hb
  have hSplit : splitSubspaceWeightCount m a b = (m : ℝ) / ((m : ℝ) + 1) := by
    unfold splitSubspaceWeightCount
    rw [sum_splitState_lt]
    have hEach : ∀ k : Fin m, branchCountWeight (splitState m a b) (Fin.castSucc k) =
        1 / ((m : ℝ) + 1) := by
      intro k
      unfold branchCountWeight
      rw [hAllNzM, Finset.card_fin]
      have hKNe : splitState m a b (Fin.castSucc k) ≠ 0 := by
        unfold splitState
        simp [k.isLt, hDivNe]
      rw [ite_eq_right hKNe]
      push_cast
      rfl
    rw [Finset.sum_congr rfl (fun k _ => hEach k), Finset.sum_const, Finset.card_fin, nsmul_eq_mul]
    ring
  have hDenNe : (m : ℝ) + 1 ≠ 0 := by linarith
  refine ⟨hCoarse, hSplit, ?_⟩
  rw [hSplit, hCoarse]
  field_simp [hDenNe]
  ring

/-- **Headline Theorem 1 (Orthogonal Fine-Graining Uniqueness Forces `q = 2`):**
    1. For every `m ≥ 1`, `splitState m a b` is an exact `L^2` isometry (`∑ |split|^2 = a^2 + b^2`),
       and `lQWeight q` is normalized and nonnegative on every nonzero vector with `absPowQ a n = |a|^n`.
    2. For all `q : ℝ`, `m ≥ 1`, `a > 0`, `b > 0`, the fine-graining defect equals
       `a^q b^q (m^{1 - q/2} - 1) / ((m^{1 - q/2} a^q + b^q)(a^q + b^q))`.
    3. For any `q > 0` (`m ≥ 2`), orthogonal `m`-way fine-graining invariance holds across
       normalized states (and even at the single coin state `(1/2, √3/2)`) if and only if `q = 2`.
    4. Quantitative counterexamples at `m = 4`, `(3/5, 4/5)`: exact `0` defect at `q = 2` vs
       `+6/35` at `q = 1`, `-1728/14105` at `q = 3`, `-62208/372385` at `q = 4`, and
       `(m - 1)/(2(m + 1)) > 0` for `q = 0` branch counting, linked directly to `Vibe.Quantum`'s
       `splitterUtot_6` (`E-QTM-0204`). -/
theorem thm_bmu_fine_graining_forces_q_eq_two :
    (∀ (m : ℕ), 1 ≤ m → ∀ a b : ℝ, ∑ k : Fin (m + 1), (splitState m a b k) ^ 2 = a ^ 2 + b ^ 2) ∧
    (∀ (n : ℕ) (q : ℝ) (ψ : Fin n → ℝ), (∃ i : Fin n, ψ i ≠ 0) →
      (∀ i : Fin n, 0 ≤ lQWeight q ψ i) ∧ (∑ i : Fin n, lQWeight q ψ i = 1)) ∧
    (∀ (a : ℝ) (k : ℕ), 1 ≤ k → absPowQ a (k : ℝ) = |a| ^ k) ∧
    (∀ (q : ℝ) (m : ℕ), 1 ≤ m → ∀ a b : ℝ, 0 < a → 0 < b →
      splitSubspaceWeightQ q m a b - coarseWeightQ q a b =
        (absPowQ a q * absPowQ b q * (rpowPos (m : ℝ) (1 - q / 2) - 1)) /
        ((rpowPos (m : ℝ) (1 - q / 2) * absPowQ a q + absPowQ b q) * (absPowQ a q + absPowQ b q))) ∧
    (∀ q : ℝ, 0 < q →
      ((∀ m : ℕ, 2 ≤ m → ∀ a b : ℝ, 0 < a → 0 < b → a ^ 2 + b ^ 2 = 1 →
        splitSubspaceWeightQ q m a b = coarseWeightQ q a b) ↔ q = 2)) ∧
    (∀ (q : ℝ) (m : ℕ), 0 < q → 2 ≤ m →
      (splitSubspaceWeightQ q m (1 / 2) (Real.sqrt 3 / 2) = coarseWeightQ q (1 / 2) (Real.sqrt 3 / 2) ↔
        q = 2)) ∧
    ((splitSubspaceWeightQ 2 4 (3 / 5) (4 / 5) = 9 / 25 ∧
      coarseWeightQ 2 (3 / 5) (4 / 5) = 9 / 25 ∧
      splitSubspaceWeightQ 2 4 (3 / 5) (4 / 5) - coarseWeightQ 2 (3 / 5) (4 / 5) = 0) ∧
     (coarseWeightQ 1 (3 / 5) (4 / 5) = 3 / 7 ∧
      splitSubspaceWeightQ 1 4 (3 / 5) (4 / 5) = 3 / 5 ∧
      splitSubspaceWeightQ 1 4 (3 / 5) (4 / 5) - coarseWeightQ 1 (3 / 5) (4 / 5) = 6 / 35) ∧
     (coarseWeightQ 3 (3 / 5) (4 / 5) = 27 / 91 ∧
      splitSubspaceWeightQ 3 4 (3 / 5) (4 / 5) = 27 / 155 ∧
      splitSubspaceWeightQ 3 4 (3 / 5) (4 / 5) - coarseWeightQ 3 (3 / 5) (4 / 5) = -(1728 / 14105)) ∧
     (coarseWeightQ 4 (3 / 5) (4 / 5) = 81 / 337 ∧
      splitSubspaceWeightQ 4 4 (3 / 5) (4 / 5) = 81 / 1105 ∧
      splitSubspaceWeightQ 4 4 (3 / 5) (4 / 5) - coarseWeightQ 4 (3 / 5) (4 / 5) = -(62208 / 372385))) ∧
    (∀ (m : ℕ), 2 ≤ m → ∀ a b : ℝ, a ≠ 0 → b ≠ 0 →
      branchCountWeight ![a, b] ⟨0, by decide⟩ = 1 / 2 ∧
      splitSubspaceWeightCount m a b = (m : ℝ) / ((m : ℝ) + 1) ∧
      0 < splitSubspaceWeightCount m a b - branchCountWeight ![a, b] ⟨0, by decide⟩) ∧
    (port0NormSq6 splitterOutHalf = 2 ∧ port1NormSq6 splitterOutHalf = 2) := by
  refine ⟨fun _ hm => splitState_norm_sq hm, ?_, absPowQ_nat, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro n q ψ hNz
    exact lQWeight_nonneg_and_sum q ψ hNz
  · intro q m hm a b ha hb
    exact fine_graining_defect_identity hm ha hb
  · intro q _
    constructor
    · intro hAll
      have hHalf : (1 / 2 : ℝ) > 0 := by norm_num
      have hS3 : 0 < Real.sqrt 3 / 2 := by
        have := Vibe.Base.RealAnalysis.sqrt_pos_of_pos (by norm_num : (0 : ℝ) < 3)
        linarith
      have hNorm : (1 / 2 : ℝ) ^ 2 + (Real.sqrt 3 / 2) ^ 2 = 1 := by
        have hsq : (Real.sqrt 3) ^ 2 = 3 := Real.sq_sqrt (by norm_num)
        nlinarith
      have hEq := hAll 2 (by decide) (1 / 2) (Real.sqrt 3 / 2) hHalf hS3 hNorm
      have hDef := fine_graining_defect_identity (q := q) (by decide : 1 ≤ 2) hHalf hS3
      rw [hEq, sub_self] at hDef
      have haPos : 0 < absPowQ (1 / 2 : ℝ) q := absPowQ_pos_of_ne (by norm_num) q
      have hbPos : 0 < absPowQ (Real.sqrt 3 / 2) q := absPowQ_pos_of_ne (ne_of_gt hS3) q
      have hmPos : 0 < rpowPos (2 : ℝ) (1 - q / 2) := rpowPos_pos _ _
      have hDenPos : 0 < (rpowPos (2 : ℝ) (1 - q / 2) * absPowQ (1 / 2 : ℝ) q +
          absPowQ (Real.sqrt 3 / 2) q) * (absPowQ (1 / 2 : ℝ) q + absPowQ (Real.sqrt 3 / 2) q) := by
        positivity
      have hNumZero : absPowQ (1 / 2 : ℝ) q * absPowQ (Real.sqrt 3 / 2) q *
          (rpowPos (2 : ℝ) (1 - q / 2) - 1) = 0 := by
        have hEq0 := hDef.symm
        rw [div_eq_zero_iff] at hEq0
        rcases hEq0 with hZ | hD
        · exact hZ
        · linarith
      have hAbNe : absPowQ (1 / 2 : ℝ) q * absPowQ (Real.sqrt 3 / 2) q ≠ 0 := by positivity
      have hRpow1 : rpowPos (2 : ℝ) (1 - q / 2) = 1 := by
        rcases mul_eq_zero.mp hNumZero with hAb | hSub
        · exact absurd hAb hAbNe
        · linarith
      have hExp0 : 1 - q / 2 = 0 := (rpowPos_eq_one_iff (by norm_num : (1 : ℝ) < 2) _).mp hRpow1
      linarith
    · intro hq m hm a b ha hb _
      subst hq
      have hDef := fine_graining_defect_identity (q := 2) (Nat.le_trans (by decide : 1 ≤ 2) hm) ha hb
      have hZero : (1 - (2 : ℝ) / 2) = 0 := by norm_num
      rw [hZero, rpowPos_zero] at hDef
      simp only [sub_self, mul_zero, zero_div] at hDef
      linarith
  · intro q m _ hm
    have hHalf : (0 : ℝ) < 1 / 2 := by norm_num
    have hS3 : 0 < Real.sqrt 3 / 2 := by
      have := Vibe.Base.RealAnalysis.sqrt_pos_of_pos (by norm_num : (0 : ℝ) < 3)
      linarith
    constructor
    · intro hEq
      have hDef := fine_graining_defect_identity (q := q) (Nat.le_trans (by decide : 1 ≤ 2) hm) hHalf hS3
      rw [hEq, sub_self] at hDef
      have haPos : 0 < absPowQ (1 / 2 : ℝ) q := absPowQ_pos_of_ne (by norm_num) q
      have hbPos : 0 < absPowQ (Real.sqrt 3 / 2) q := absPowQ_pos_of_ne (ne_of_gt hS3) q
      have hmPos : 0 < rpowPos (m : ℝ) (1 - q / 2) := rpowPos_pos _ _
      have hDenPos : 0 < (rpowPos (m : ℝ) (1 - q / 2) * absPowQ (1 / 2 : ℝ) q +
          absPowQ (Real.sqrt 3 / 2) q) * (absPowQ (1 / 2 : ℝ) q + absPowQ (Real.sqrt 3 / 2) q) := by
        positivity
      have hNumZero : absPowQ (1 / 2 : ℝ) q * absPowQ (Real.sqrt 3 / 2) q *
          (rpowPos (m : ℝ) (1 - q / 2) - 1) = 0 := by
        have hEq0 := hDef.symm
        rw [div_eq_zero_iff] at hEq0
        rcases hEq0 with hZ | hD
        · exact hZ
        · linarith
      have hAbNe : absPowQ (1 / 2 : ℝ) q * absPowQ (Real.sqrt 3 / 2) q ≠ 0 := by positivity
      have hRpow1 : rpowPos (m : ℝ) (1 - q / 2) = 1 := by
        rcases mul_eq_zero.mp hNumZero with hAb | hSub
        · exact absurd hAb hAbNe
        · linarith
      have hmGt1 : (1 : ℝ) < (m : ℝ) := by exact_mod_cast (by omega : 1 < m)
      have hExp0 : 1 - q / 2 = 0 := (rpowPos_eq_one_iff hmGt1 _).mp hRpow1
      linarith
    · intro hq
      subst hq
      have hDef := fine_graining_defect_identity (q := 2) (Nat.le_trans (by decide : 1 ≤ 2) hm) hHalf hS3
      have hZero : (1 - (2 : ℝ) / 2) = 0 := by norm_num
      rw [hZero, rpowPos_zero] at hDef
      simp only [sub_self, mul_zero, zero_div] at hDef
      linarith
  · have hPosA : (0 : ℝ) < 3 / 5 := by norm_num
    have hPosB : (0 : ℝ) < 4 / 5 := by norm_num
    have hM1 : rpowPos ((4 : ℕ) : ℝ) (1 - (1 : ℝ) / 2) = 2 := by
      have h2 : (1 - (1 : ℝ) / 2) = (1 : ℝ) / 2 := by norm_num
      rw [h2, ← rpowPos_sqrt (by norm_num : (0 : ℝ) < ((4 : ℕ) : ℝ)) 1]
      have hSq : Real.sqrt ((4 : ℕ) : ℝ) = 2 := by
        have : ((4 : ℕ) : ℝ) = 2 ^ 2 := by norm_num
        rw [this, Real.sqrt_sq (by norm_num)]
      rw [hSq, rpowPos_one (by norm_num)]
    have hM2 : rpowPos ((4 : ℕ) : ℝ) (1 - (2 : ℝ) / 2) = 1 := by
      rw [show (1 - (2 : ℝ) / 2) = 0 by norm_num, rpowPos_zero]
    have hM3 : rpowPos ((4 : ℕ) : ℝ) (1 - (3 : ℝ) / 2) = 1 / 2 := by
      have h3 : (1 - (3 : ℝ) / 2) = -(1 : ℝ) / 2 := by norm_num
      have hAdd : (-(1 : ℝ) / 2) + ((1 : ℝ) / 2) = 0 := by norm_num
      have h0 : rpowPos ((4 : ℕ) : ℝ) (-(1 : ℝ) / 2 + 1 / 2) = 1 := by
        rw [hAdd]; exact rpowPos_zero _
      rw [rpowPos_add] at h0
      have hHalf : rpowPos ((4 : ℕ) : ℝ) (1 / 2) = 2 := by
        rw [show (1 / 2 : ℝ) = 1 - (1 : ℝ) / 2 by norm_num]
        exact hM1
      rw [hHalf] at h0
      rw [h3]
      linarith
    have hM4 : rpowPos ((4 : ℕ) : ℝ) (1 - (4 : ℝ) / 2) = 1 / 4 := by
      have h4e : (1 - (4 : ℝ) / 2) = -1 := by norm_num
      have h0 : rpowPos ((4 : ℕ) : ℝ) (-1 + 1) = 1 := by
        rw [neg_add_cancel]; exact rpowPos_zero _
      rw [rpowPos_add, rpowPos_one (by norm_num : (0 : ℝ) < ((4 : ℕ) : ℝ))] at h0
      push_cast at h0
      rw [h4e]
      linarith
    have hA1 : absPowQ (3 / 5 : ℝ) 1 = 3 / 5 := by
      simpa using (absPowQ_nat (3 / 5) 1 (by decide)).trans (by norm_num)
    have hB1 : absPowQ (4 / 5 : ℝ) 1 = 4 / 5 := by
      simpa using (absPowQ_nat (4 / 5) 1 (by decide)).trans (by norm_num)
    have hA2 : absPowQ (3 / 5 : ℝ) 2 = 9 / 25 := by
      simpa using (absPowQ_nat (3 / 5) 2 (by decide)).trans (by norm_num)
    have hB2 : absPowQ (4 / 5 : ℝ) 2 = 16 / 25 := by
      simpa using (absPowQ_nat (4 / 5) 2 (by decide)).trans (by norm_num)
    have hA3 : absPowQ (3 / 5 : ℝ) 3 = 27 / 125 := by
      simpa using (absPowQ_nat (3 / 5) 3 (by decide)).trans (by norm_num)
    have hB3 : absPowQ (4 / 5 : ℝ) 3 = 64 / 125 := by
      simpa using (absPowQ_nat (4 / 5) 3 (by decide)).trans (by norm_num)
    have hA4 : absPowQ (3 / 5 : ℝ) 4 = 81 / 625 := by
      simpa using (absPowQ_nat (3 / 5) 4 (by decide)).trans (by norm_num)
    have hB4 : absPowQ (4 / 5 : ℝ) 4 = 256 / 625 := by
      simpa using (absPowQ_nat (4 / 5) 4 (by decide)).trans (by norm_num)
    refine ⟨?_, ?_, ?_, ?_⟩
    · have hs := splitSubspaceWeightQ_eq (q := 2) (m := 4) (by decide) hPosA hPosB
      have hc := coarseWeightQ_eq 2 (3 / 5) (4 / 5)
      rw [hM2, hA2, hB2] at hs
      rw [hA2, hB2] at hc
      norm_num at hs hc
      exact ⟨hs, hc, by linarith⟩
    · have hs := splitSubspaceWeightQ_eq (q := 1) (m := 4) (by decide) hPosA hPosB
      have hc := coarseWeightQ_eq 1 (3 / 5) (4 / 5)
      rw [hM1, hA1, hB1] at hs
      rw [hA1, hB1] at hc
      norm_num at hs hc
      exact ⟨hc, hs, by linarith⟩
    · have hs := splitSubspaceWeightQ_eq (q := 3) (m := 4) (by decide) hPosA hPosB
      have hc := coarseWeightQ_eq 3 (3 / 5) (4 / 5)
      rw [hM3, hA3, hB3] at hs
      rw [hA3, hB3] at hc
      norm_num at hs hc
      exact ⟨hc, hs, by linarith⟩
    · have hs := splitSubspaceWeightQ_eq (q := 4) (m := 4) (by decide) hPosA hPosB
      have hc := coarseWeightQ_eq 4 (3 / 5) (4 / 5)
      rw [hM4, hA4, hB4] at hs
      rw [hA4, hB4] at hc
      norm_num at hs hc
      exact ⟨hc, hs, by linarith⟩
  · intro m hm a b ha hb
    obtain ⟨hC, hS, hD⟩ := branchCountWeight_split_defect hm ha hb
    have hmGt1 : (1 : ℝ) < (m : ℝ) := by exact_mod_cast (by omega : 1 < m)
    have hDiffPos : 0 < ((m : ℝ) - 1) / (2 * ((m : ℝ) + 1)) := by positivity
    rw [hD]
    exact ⟨hC, hS, hDiffPos⟩
  · exact ⟨thm_qtm_0204_splitter_balanced_ports.2.2.2.1,
           thm_qtm_0204_splitter_balanced_ports.2.2.2.2⟩


/-! ## Section 2: Envariance, Rational Partitions, Monotonicity Lift & `ℤ[ζ_9][1/6]` Density -/

private def swapFinReal {M : ℕ} (a b : Fin M) : Equiv.Perm (Fin M) where
  toFun x := if x = a then b else if x = b then a else x
  invFun x := if x = a then b else if x = b then a else x
  left_inv x := by
    by_cases h1 : x = a
    · rw [h1]; by_cases h2 : b = a <;> simp [h2]
    · by_cases h2 : x = b
      · rw [h2]; simp
      · simp [h1, h2]
  right_inv x := by
    by_cases h1 : x = a
    · rw [h1]; by_cases h2 : b = a <;> simp [h2]
    · by_cases h2 : x = b
      · rw [h2]; simp
      · simp [h1, h2]

private theorem envariance_unique_uniform_real (M : ℕ) (hM : 1 ≤ M)
    (w : Fin M → ℝ) (hSum : ∑ i : Fin M, w i = 1)
    (hPerm : ∀ σ : Equiv.Perm (Fin M), ∀ i : Fin M, w (σ i) = w i) :
    ∀ i : Fin M, w i = 1 / (M : ℝ) := by
  have hMpos : (0 : ℝ) < (M : ℝ) := by exact_mod_cast Nat.lt_of_lt_of_le Nat.zero_lt_one hM
  have hMne : (M : ℝ) ≠ 0 := ne_of_gt hMpos
  intro i
  have hConst : ∀ j : Fin M, w j = w i := by
    intro j
    have h := hPerm (swapFinReal i j) i
    simpa [swapFinReal] using h
  have hSumEq : ∑ j : Fin M, w j = (M : ℝ) * w i := by
    calc ∑ j : Fin M, w j
        = ∑ _j : Fin M, w i := Finset.sum_congr rfl (fun j _ => hConst j)
      _ = (Finset.univ : Finset (Fin M)).card • w i := Finset.sum_const (w i)
      _ = (M : ℝ) * w i := by simp [nsmul_eq_mul]
  rw [hSumEq] at hSum
  field_simp [hMne]
  linarith

private theorem exists_partition_real :
    ∀ (K M : ℕ) (counts : Fin K → ℕ),
      (∑ j : Fin K, counts j = M) →
      ∃ assign : Fin M → Fin K,
        ∀ j : Fin K, (Finset.univ.filter (fun b : Fin M => assign b = j)).card = counts j := by
  intro K
  induction K with
  | zero =>
    intro M counts hSum
    simp only [Finset.univ_eq_empty, Finset.sum_empty] at hSum
    subst hSum
    exact ⟨fun b => Fin.elim0 b, fun j => Fin.elim0 j⟩
  | succ K ih =>
    intro M counts hSum
    rw [Fin.sum_univ_castSucc] at hSum
    subst hSum
    set M' : ℕ := ∑ j : Fin K, counts j.castSucc
    set cLast : ℕ := counts (Fin.last K)
    obtain ⟨assign', hCard'⟩ := ih M' (fun j => counts j.castSucc) rfl
    let assign : Fin (M' + cLast) → Fin (K + 1) :=
      fun b => if h : b.val < M' then (assign' ⟨b.val, h⟩).castSucc else Fin.last K
    refine ⟨assign, fun j => ?_⟩
    refine Fin.lastCases ?_ ?_ j
    · have hCardEq :
          (Finset.univ.filter (fun b : Fin (M' + cLast) => assign b = Fin.last K)).card =
          (Finset.univ : Finset (Fin cLast)).card := by
        symm
        refine Finset.card_bij
          (fun (r : Fin cLast) _ => (⟨M' + r.val, by omega⟩ : Fin (M' + cLast)))
          ?_ ?_ ?_
        · intro r _
          simp only [Finset.mem_filter, Finset.mem_univ, true_and, assign]
          have hNotLt : ¬ (M' + r.val < M') := by omega
          simp [hNotLt]
        · intro r1 _ r2 _ hEq
          ext
          have hVal := congrArg Fin.val hEq
          dsimp at hVal
          omega
        · intro b hb
          simp only [Finset.mem_filter, Finset.mem_univ, true_and, assign] at hb
          have hNotLt : ¬ (b.val < M') := by
            intro hLt
            rw [dite_eq_left hLt] at hb
            exact Fin.castSucc_ne_last (assign' ⟨b.val, hLt⟩) hb
          refine ⟨⟨b.val - M', by omega⟩, Finset.mem_univ _, ?_⟩
          ext; dsimp; omega
      simpa [cLast] using hCardEq
    · intro i
      have hCardEq :
          (Finset.univ.filter (fun b : Fin (M' + cLast) => assign b = i.castSucc)).card =
          (Finset.univ.filter (fun b : Fin M' => assign' b = i)).card := by
        symm
        refine Finset.card_bij
          (fun (b : Fin M') _ => (⟨b.val, by omega⟩ : Fin (M' + cLast)))
          ?_ ?_ ?_
        · intro b hb
          simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hb ⊢
          simp only [assign, b.isLt, ↓reduceDIte, Fin.eta, hb]
        · intro b1 _ b2 _ hEq
          ext; exact congrArg (fun x : Fin (M' + cLast) => x.val) hEq
        · intro b hb
          simp only [Finset.mem_filter, Finset.mem_univ, true_and, assign] at hb
          have hLt : b.val < M' := by
            by_contra hNotLt
            rw [dite_eq_right hNotLt] at hb
            exact Fin.castSucc_ne_last i hb.symm
          rw [dite_eq_left hLt] at hb
          have hEqI : assign' ⟨b.val, hLt⟩ = i := Fin.castSucc_injective K hb
          refine ⟨⟨b.val, hLt⟩, ?_, by ext; rfl⟩
          simp [hEqI]
      rw [hCardEq, hCard' i]

private theorem coarse_weight_real {K M : ℕ} (hM : 1 ≤ M)
    (counts : Fin K → ℕ) (assign : Fin M → Fin K)
    (hCard : ∀ j : Fin K, (Finset.univ.filter (fun b : Fin M => assign b = j)).card = counts j)
    (w : Fin M → ℝ) (hSum : ∑ b : Fin M, w b = 1)
    (hPerm : ∀ σ : Equiv.Perm (Fin M), ∀ b : Fin M, w (σ b) = w b) :
    ∀ j : Fin K,
      ∑ b ∈ Finset.univ.filter (fun b : Fin M => assign b = j), w b = (counts j : ℝ) / (M : ℝ) := by
  have hUnif := envariance_unique_uniform_real M hM w hSum hPerm
  intro j
  calc ∑ b ∈ Finset.univ.filter (fun b : Fin M => assign b = j), w b
      = ∑ _b ∈ Finset.univ.filter (fun b : Fin M => assign b = j), ((1 : ℝ) / (M : ℝ)) :=
        Finset.sum_congr rfl (fun b _ => hUnif b)
    _ = ((Finset.univ.filter (fun b : Fin M => assign b = j)).card : ℝ) * ((1 : ℝ) / (M : ℝ)) := by
        rw [Finset.sum_const, nsmul_eq_mul]
    _ = (counts j : ℝ) / (M : ℝ) := by rw [hCard j]; ring

private theorem nat_bracket_real (N : ℕ) :
    ∀ y : ℝ, 0 ≤ y → y ≤ (N : ℝ) →
      ∃ m : ℕ, m ≤ N ∧ (m : ℝ) ≤ y ∧ y ≤ ((m + 1 : ℕ) : ℝ) := by
  induction N with
  | zero =>
    intro y hy0 hyN
    rw [Nat.cast_zero] at hyN
    have hyEq : y = 0 := le_antisymm hyN hy0
    refine ⟨0, le_refl 0, ?_, ?_⟩
    · simp [hyEq]
    · simp [hyEq]
  | succ k ih =>
    intro y hy0 hyN
    rw [Nat.cast_succ] at hyN
    rcases le_or_gt y (k : ℝ) with hSmall | hBig
    · obtain ⟨m, hmLe, hmLo, hmHi⟩ := ih y hy0 hSmall
      exact ⟨m, Nat.le_succ_of_le hmLe, hmLo, hmHi⟩
    · exact ⟨k, Nat.le_succ k, le_of_lt hBig, by rw [Nat.cast_succ]; exact hyN⟩

private theorem unit_interval_monotone_of_rat_id (μ : ℝ → ℝ)
    (hRat : ∀ m n : ℕ, 1 ≤ n → m ≤ n → μ ((m : ℝ) / (n : ℝ)) = (m : ℝ) / (n : ℝ))
    (hMono : ∀ x y : ℝ, 0 ≤ x → x ≤ y → y ≤ 1 → μ x ≤ μ y) :
    ∀ x : ℝ, 0 ≤ x → x ≤ 1 → μ x = x := by
  intro x hx0 hx1
  by_contra hNe
  have hDiffPos : 0 < |μ x - x| := abs_pos.mpr (sub_ne_zero.mpr hNe)
  obtain ⟨N, hNPos, hInvLt⟩ := Vibe.Base.RealAnalysis.archimedean_inv_lt |μ x - x| hDiffPos
  have hNRPos : (0 : ℝ) < (N : ℝ) := Nat.cast_pos.mpr hNPos
  have hNx0 : 0 ≤ (N : ℝ) * x := mul_nonneg (le_of_lt hNRPos) hx0
  have hNxN : (N : ℝ) * x ≤ (N : ℝ) := by nlinarith
  obtain ⟨m, hmLe, hmLo, hmHi⟩ := nat_bracket_real N ((N : ℝ) * x) hNx0 hNxN
  let m' : ℕ := min N (m + 1)
  have hm'Le : m' ≤ N := min_le_left N (m + 1)
  have hLoDiv : (m : ℝ) / (N : ℝ) ≤ x := by
    rw [div_le_iff₀ hNRPos]
    linarith
  have hHiDiv : x ≤ (m' : ℝ) / (N : ℝ) := by
    rw [le_div_iff₀ hNRPos]
    by_cases hCase : m + 1 ≤ N
    · have hm'Eq : m' = m + 1 := min_eq_right hCase
      rw [hm'Eq]
      linarith
    · have hmEqN : m = N := by omega
      have hm'Eq : m' = N := min_eq_left (by omega)
      rw [hm'Eq]
      nlinarith
  have hLo0 : 0 ≤ (m : ℝ) / (N : ℝ) := div_nonneg (Nat.cast_nonneg m) (le_of_lt hNRPos)
  have hHi1 : (m' : ℝ) / (N : ℝ) ≤ 1 := by
    rw [div_le_one hNRPos]
    exact_mod_cast hm'Le
  have hMuLo : (m : ℝ) / (N : ℝ) ≤ μ x := by
    rw [← hRat m N hNPos hmLe]
    exact hMono ((m : ℝ) / (N : ℝ)) x hLo0 hLoDiv hx1
  have hMuHi : μ x ≤ (m' : ℝ) / (N : ℝ) := by
    rw [← hRat m' N hNPos hm'Le]
    exact hMono x ((m' : ℝ) / (N : ℝ)) hx0 hHiDiv hHi1
  have hGapLe : (m' : ℝ) / (N : ℝ) - (m : ℝ) / (N : ℝ) ≤ 1 / (N : ℝ) := by
    have hm'Nat : m' ≤ m + 1 := min_le_right N (m + 1)
    have hm'Real : (m' : ℝ) ≤ (m : ℝ) + 1 := by exact_mod_cast hm'Nat
    rw [div_sub_div_same, div_le_div_iff_of_pos_right hNRPos]
    linarith
  have hAbsLe : |μ x - x| ≤ 1 / (N : ℝ) := by
    rw [abs_le]
    constructor <;> linarith
  linarith

/-- **Headline Theorem 2 (Envariance + Rational Partition + Monotonicity Uniquely Forces Born `|ψ|^2`):**
    1. `S_M`-envariance permutation uniqueness forces `w i = 1 / M` on all `M ≥ 1` equal-norm branches.
    2. Every rational weight distribution `counts j / M` admits a constructive fine-graining partition
       uniquely forcing coarse-grained weights `counts j / M`.
    3. Direct cyclotomic bridges to `Vibe.Quantum`: all `24/24` `S_4` bipartite swap-and-phase
       unitaries leave `envPsi4` invariant (`1/4` per active branch) and all `36/36` `ℤ_6 × ℤ_6` phase
       pairs leave `envPsi2` invariant.
    4. Any function `μ : ℝ → ℝ` on squared amplitudes `[0, 1]` satisfying rational fine-graining
       `μ(m / n) = m / n` and monotonicity (`x ≤ y → μ x ≤ μ y`) satisfies `μ x = x` identically
       for ALL real `x ∈ [0, 1]` (and for all cyclotomic `k / 6^e` Fock weights in `ℤ[ζ_9][1/6]`). -/
theorem thm_bmu_envariance_monotonicity_uniquely_born :
    (∀ (M : ℕ), 1 ≤ M → ∀ w : Fin M → ℝ,
      (∑ i : Fin M, w i = 1) →
      (∀ σ : Equiv.Perm (Fin M), ∀ i : Fin M, w (σ i) = w i) →
      ∀ i : Fin M, w i = 1 / (M : ℝ)) ∧
    (∀ (K M : ℕ) (counts : Fin K → ℕ),
      1 ≤ M → (∑ j : Fin K, counts j = M) →
      ∃ assign : Fin M → Fin K,
        (∀ j : Fin K, (Finset.univ.filter (fun b : Fin M => assign b = j)).card = counts j) ∧
        (∀ w : Fin M → ℝ, (∑ b : Fin M, w b = 1) →
          (∀ σ : Equiv.Perm (Fin M), ∀ b : Fin M, w (σ b) = w b) →
          ∀ j : Fin K,
            ∑ b ∈ Finset.univ.filter (fun b : Fin M => assign b = j), w b = (counts j : ℝ) / (M : ℝ))) ∧
    (s4Perms.length = 24 ∧ s4Perms.Nodup ∧
      (∀ p ∈ s4Perms, ∀ s e : Fin 6,
        bipartiteApply6 (envSwapUS (liftS4To6 p)) (envSwapUE (liftS4To6 p)) envPsi4 s e = envPsi4 s e) ∧
      (∀ p0 p1 : Fin 6, ∀ s e : Fin 2,
        bipartiteApply2 (envPhaseMat2 p0 p1) (envPhaseMat2 (phaseInv6 p0) (phaseInv6 p1))
          envPsi2 s e = envPsi2 s e)) ∧
    (∀ μ : ℝ → ℝ,
      (∀ m n : ℕ, 1 ≤ n → m ≤ n → μ ((m : ℝ) / (n : ℝ)) = (m : ℝ) / (n : ℝ)) →
      (∀ x y : ℝ, 0 ≤ x → x ≤ y → y ≤ 1 → μ x ≤ μ y) →
      ∀ x : ℝ, 0 ≤ x → x ≤ 1 → μ x = x) ∧
    (∀ (K : ℕ) (ψ : Fin K → ℝ) (μ : ℝ → ℝ),
      (∑ j : Fin K, (ψ j) ^ 2 = 1) →
      (∀ m n : ℕ, 1 ≤ n → m ≤ n → μ ((m : ℝ) / (n : ℝ)) = (m : ℝ) / (n : ℝ)) →
      (∀ x y : ℝ, 0 ≤ x → x ≤ y → y ≤ 1 → μ x ≤ μ y) →
      ∀ j : Fin K, μ ((ψ j) ^ 2) = (ψ j) ^ 2) ∧
    (∀ (k e : ℕ) (μ : ℝ → ℝ),
      (k : Int) ≤ pow6 e →
      (∀ m n : ℕ, 1 ≤ n → m ≤ n → μ ((m : ℝ) / (n : ℝ)) = (m : ℝ) / (n : ℝ)) →
      (∀ x y : ℝ, 0 ≤ x → x ≤ y → y ≤ 1 → μ x ≤ μ y) →
      μ ((k : ℝ) / ((pow6 e : Int) : ℝ)) = (k : ℝ) / ((pow6 e : Int) : ℝ)) := by
  refine ⟨envariance_unique_uniform_real, ?_, ?_, unit_interval_monotone_of_rat_id, ?_, ?_⟩
  · intro K M counts hM hSum
    obtain ⟨assign, hCard⟩ := exists_partition_real K M counts hSum
    exact ⟨assign, hCard, fun w hW hP => coarse_weight_real hM counts assign hCard w hW hP⟩
  · refine ⟨thm_qtm_0205_s4_all_24_permutations.1, thm_qtm_0205_s4_all_24_permutations.2.1,
      fun p hp => (thm_qtm_0205_s4_all_24_permutations.2.2 p hp).2.2,
      fun p0 p1 => (thm_qtm_0205_psi2_schmidt_and_z6x6_envariance.2.2 p0 p1).2.2⟩
  · intro K ψ μ hNorm hRat hMono j
    have h0 : 0 ≤ (ψ j) ^ 2 := sq_nonneg (ψ j)
    have h1 : (ψ j) ^ 2 ≤ 1 := by
      have hLe : (ψ j) ^ 2 ≤ ∑ i : Fin K, (ψ i) ^ 2 :=
        Finset.single_le_sum (fun i _ => sq_nonneg (ψ i)) (Finset.mem_univ j)
      linarith
    exact unit_interval_monotone_of_rat_id μ hRat hMono ((ψ j) ^ 2) h0 h1
  · intro k e μ hLe hRat hMono
    have hPowPos : ∀ n : ℕ, (1 : Int) ≤ pow6 n := by
      intro n
      induction n with
      | zero => simp [pow6]
      | succ m ih =>
        unfold pow6
        omega
    have h1 : (1 : Int) ≤ pow6 e := hPowPos e
    have hNat : ((pow6 e).toNat : Int) = pow6 e := by omega
    have hmLe : k ≤ (pow6 e).toNat := by omega
    have hnGe : 1 ≤ (pow6 e).toNat := by omega
    have hEq := hRat k (pow6 e).toNat hnGe hmLe
    have hCast : (((pow6 e).toNat : ℕ) : ℝ) = ((pow6 e : Int) : ℝ) := by
      exact_mod_cast hNat
    simpa [hCast] using hEq


/-! ## Section 3: Vibe `D` & `C` Coins, Binomial Variance, Chernoff-Hoeffding & `L^q` Frequency Drift -/

/-- Exact `N`-trial product Born weight on binary outcome strings `x : Fin N → Bool`. -/
def bornWeightN (p : ℝ) (N : ℕ) (x : Fin N → Bool) : ℝ :=
  ∏ t : Fin N, if x t then p else 1 - p

/-- Empirical hit count of `true` outcomes across `N` independent trials. -/
def hitsN {N : ℕ} (x : Fin N → Bool) : ℕ :=
  (Finset.univ.filter (fun t : Fin N => x t = true)).card

/-- Single-trial `L^q`-deformed probability `p_q = p^{q/2} / (p^{q/2} + (1 - p)^{q/2})` for `0 < p < 1`. -/
noncomputable def deformedProb (q p : ℝ) : ℝ :=
  rpowPos p (q / 2) / (rpowPos p (q / 2) + rpowPos (1 - p) (q / 2))

/-- Exact `N`-trial normalized `L^q` product weight on `(√p |1⟩ + √(1-p) |0⟩)^{⊗ N}`. -/
noncomputable def lQProductWeight (q p : ℝ) (N : ℕ) (x : Fin N → Bool) : ℝ :=
  (∏ t : Fin N, if x t then rpowPos p (q / 2) else rpowPos (1 - p) (q / 2)) /
  ∑ y : Fin N → Bool, (∏ t : Fin N, if y t then rpowPos p (q / 2) else rpowPos (1 - p) (q / 2))

private def finBoolSuccEquiv (N : ℕ) : Bool × (Fin N → Bool) ≃ (Fin (N + 1) → Bool) where
  toFun := fun ⟨b, y⟩ => Fin.cons b y
  invFun := fun x => (x 0, fun i => x i.succ)
  left_inv := fun ⟨b, y⟩ => by
    ext
    · rfl
    · simp [Fin.cons]
  right_inv := fun x => by
    funext i
    refine Fin.cases ?_ ?_ i
    · rfl
    · intro j; rfl

private theorem sum_finBool_succ {N : ℕ} (f : (Fin (N + 1) → Bool) → ℝ) :
    ∑ x : Fin (N + 1) → Bool, f x =
      (∑ y : Fin N → Bool, f (Fin.cons true y)) +
      (∑ y : Fin N → Bool, f (Fin.cons false y)) := by
  rw [← Equiv.sum_comp (finBoolSuccEquiv N) f, Fintype.sum_prod_type]
  simp [finBoolSuccEquiv]

private theorem bornWeightN_cons_true (p : ℝ) {N : ℕ} (y : Fin N → Bool) :
    bornWeightN p (N + 1) (Fin.cons true y) = p * bornWeightN p N y := by
  unfold bornWeightN
  rw [Fin.prod_univ_succ]
  simp only [Fin.cons_zero, Fin.cons_succ, ↓reduceIte]

private theorem bornWeightN_cons_false (p : ℝ) {N : ℕ} (y : Fin N → Bool) :
    bornWeightN p (N + 1) (Fin.cons false y) = (1 - p) * bornWeightN p N y := by
  unfold bornWeightN
  rw [Fin.prod_univ_succ]
  simp only [Fin.cons_zero, Fin.cons_succ, Bool.false_eq_true, ↓reduceIte]

private theorem hitsN_eq_sum {N : ℕ} (x : Fin N → Bool) :
    hitsN x = ∑ t : Fin N, if x t = true then 1 else 0 := by
  unfold hitsN
  rw [Finset.card_filter]

private theorem hitsN_cons_true {N : ℕ} (y : Fin N → Bool) :
    hitsN (Fin.cons true y) = hitsN y + 1 := by
  rw [hitsN_eq_sum, Fin.sum_univ_succ, hitsN_eq_sum]
  simp only [Fin.cons_zero, Fin.cons_succ, ↓reduceIte]
  exact Nat.add_comm 1 _

private theorem hitsN_cons_false {N : ℕ} (y : Fin N → Bool) :
    hitsN (Fin.cons false y) = hitsN y := by
  rw [hitsN_eq_sum, Fin.sum_univ_succ, hitsN_eq_sum]
  simp only [Fin.cons_zero, Fin.cons_succ, Bool.false_eq_true, ↓reduceIte, Nat.zero_add]

private theorem bornWeightN_nonneg (p : ℝ) (hp0 : 0 ≤ p) (hp1 : p ≤ 1) (N : ℕ)
    (x : Fin N → Bool) : 0 ≤ bornWeightN p N x := by
  induction N with
  | zero => unfold bornWeightN; simp
  | succ N ih =>
    unfold bornWeightN
    rw [Fin.prod_univ_succ]
    have hHead : 0 ≤ (if x 0 = true then p else 1 - p) := by
      cases x 0 <;> simp <;> linarith
    exact mul_nonneg hHead (ih (fun i => x i.succ))

private theorem sum_bornWeightN (p : ℝ) (N : ℕ) :
    ∑ x : Fin N → Bool, bornWeightN p N x = 1 := by
  induction N with
  | zero =>
    have hUniq : (Finset.univ : Finset (Fin 0 → Bool)) = {fun i => Fin.elim0 i} := by
      ext x; simp only [Finset.mem_univ, Finset.mem_singleton, true_iff]
      funext i; exact Fin.elim0 i
    rw [hUniq, Finset.sum_singleton]
    simp [bornWeightN]
  | succ N ih =>
    rw [sum_finBool_succ]
    simp_rw [bornWeightN_cons_true, bornWeightN_cons_false, ← Finset.mul_sum, ih]
    ring

private theorem sum_bornWeightN_hits (p : ℝ) (N : ℕ) :
    ∑ x : Fin N → Bool, bornWeightN p N x * (hitsN x : ℝ) = (N : ℝ) * p := by
  induction N with
  | zero =>
    have hUniq : (Finset.univ : Finset (Fin 0 → Bool)) = {fun i => Fin.elim0 i} := by
      ext x; simp only [Finset.mem_univ, Finset.mem_singleton, true_iff]
      funext i; exact Fin.elim0 i
    rw [hUniq, Finset.sum_singleton]
    simp [hitsN]
  | succ N ih =>
    rw [sum_finBool_succ]
    have hT : ∑ y : Fin N → Bool,
        bornWeightN p (N + 1) (Fin.cons true y) * (hitsN (Fin.cons true y) : ℝ) =
        p * ((N : ℝ) * p + 1) := by
      have hStep : ∀ y : Fin N → Bool,
          bornWeightN p (N + 1) (Fin.cons true y) * (hitsN (Fin.cons true y) : ℝ) =
          p * (bornWeightN p N y * (hitsN y : ℝ)) + p * bornWeightN p N y := by
        intro y
        rw [bornWeightN_cons_true, hitsN_cons_true, Nat.cast_add, Nat.cast_one]
        ring
      simp_rw [hStep, Finset.sum_add_distrib, ← Finset.mul_sum, ih, sum_bornWeightN]
      ring
    have hF : ∑ y : Fin N → Bool,
        bornWeightN p (N + 1) (Fin.cons false y) * (hitsN (Fin.cons false y) : ℝ) =
        (1 - p) * ((N : ℝ) * p) := by
      have hStep : ∀ y : Fin N → Bool,
          bornWeightN p (N + 1) (Fin.cons false y) * (hitsN (Fin.cons false y) : ℝ) =
          (1 - p) * (bornWeightN p N y * (hitsN y : ℝ)) := by
        intro y
        rw [bornWeightN_cons_false, hitsN_cons_false]
        ring
      simp_rw [hStep, ← Finset.mul_sum, ih]
    rw [hT, hF, Nat.cast_add, Nat.cast_one]
    ring

private theorem sum_bornWeightN_var (p : ℝ) (N : ℕ) :
    ∑ x : Fin N → Bool, bornWeightN p N x * ((hitsN x : ℝ) - (N : ℝ) * p) ^ 2 =
      (N : ℝ) * p * (1 - p) := by
  induction N with
  | zero =>
    have hUniq : (Finset.univ : Finset (Fin 0 → Bool)) = {fun i => Fin.elim0 i} := by
      ext x; simp only [Finset.mem_univ, Finset.mem_singleton, true_iff]
      funext i; exact Fin.elim0 i
    rw [hUniq, Finset.sum_singleton]
    simp [hitsN]
  | succ N ih =>
    rw [sum_finBool_succ, ← Finset.sum_add_distrib]
    have hCombine : ∀ y : Fin N → Bool,
        bornWeightN p (N + 1) (Fin.cons true y) *
          ((hitsN (Fin.cons true y) : ℝ) - ((N + 1 : ℕ) : ℝ) * p) ^ 2 +
        bornWeightN p (N + 1) (Fin.cons false y) *
          ((hitsN (Fin.cons false y) : ℝ) - ((N + 1 : ℕ) : ℝ) * p) ^ 2 =
        bornWeightN p N y * ((hitsN y : ℝ) - (N : ℝ) * p) ^ 2 +
        (p * (1 - p)) * bornWeightN p N y := by
      intro y
      rw [bornWeightN_cons_true, bornWeightN_cons_false, hitsN_cons_true, hitsN_cons_false,
          Nat.cast_add, Nat.cast_one, Nat.cast_add, Nat.cast_one]
      ring
    simp_rw [hCombine, Finset.sum_add_distrib, ← Finset.mul_sum, ih, sum_bornWeightN,
      Nat.cast_add, Nat.cast_one]
    ring

private theorem sum_bornWeightN_freq_var (p : ℝ) {N : ℕ} (hN : 1 ≤ N) :
    ∑ x : Fin N → Bool, bornWeightN p N x * ((hitsN x : ℝ) / (N : ℝ) - p) ^ 2 =
      p * (1 - p) / (N : ℝ) := by
  have hNpos : (0 : ℝ) < (N : ℝ) := by exact_mod_cast Nat.lt_of_lt_of_le Nat.zero_lt_one hN
  have hNne : (N : ℝ) ≠ 0 := ne_of_gt hNpos
  have hVar := sum_bornWeightN_var p N
  have hScale : ∀ x : Fin N → Bool,
      bornWeightN p N x * ((hitsN x : ℝ) / (N : ℝ) - p) ^ 2 =
      (1 / (N : ℝ) ^ 2) * (bornWeightN p N x * ((hitsN x : ℝ) - (N : ℝ) * p) ^ 2) := by
    intro x
    field_simp [hNne]
  simp_rw [hScale, ← Finset.mul_sum, hVar]
  field_simp [hNne]

private theorem chebyshev_concentration_real (p : ℝ) (hp0 : 0 ≤ p) (hp1 : p ≤ 1)
    {N : ℕ} (hN : 1 ≤ N) {ε : ℝ} (hε : 0 < ε) :
    (∑ x ∈ Finset.univ.filter (fun x : Fin N → Bool => ε ≤ |(hitsN x : ℝ) / (N : ℝ) - p|),
        bornWeightN p N x) ≤ p * (1 - p) / ((N : ℝ) * ε ^ 2) := by
  have hNpos : (0 : ℝ) < (N : ℝ) := by exact_mod_cast Nat.lt_of_lt_of_le Nat.zero_lt_one hN
  have hNepsPos : 0 < (N : ℝ) * ε ^ 2 := by positivity
  set S := Finset.univ.filter (fun x : Fin N → Bool => ε ≤ |(hitsN x : ℝ) / (N : ℝ) - p|)
  have hTermLe : ∀ x ∈ S,
      bornWeightN p N x * ε ^ 2 ≤
      bornWeightN p N x * ((hitsN x : ℝ) / (N : ℝ) - p) ^ 2 := by
    intro x hx
    have hAbs : ε ≤ |(hitsN x : ℝ) / (N : ℝ) - p| := (Finset.mem_filter.mp hx).2
    have hSq : ε ^ 2 ≤ ((hitsN x : ℝ) / (N : ℝ) - p) ^ 2 := by
      have h1 : ε ^ 2 ≤ (|(hitsN x : ℝ) / (N : ℝ) - p|) ^ 2 := by
        nlinarith [abs_nonneg ((hitsN x : ℝ) / (N : ℝ) - p)]
      rwa [sq_abs] at h1
    exact mul_le_mul_of_nonneg_left hSq (bornWeightN_nonneg p hp0 hp1 N x)
  have hSumLe :
      (∑ x ∈ S, bornWeightN p N x) * ε ^ 2 ≤ p * (1 - p) / (N : ℝ) := by
    calc (∑ x ∈ S, bornWeightN p N x) * ε ^ 2
        = ∑ x ∈ S, bornWeightN p N x * ε ^ 2 := Finset.sum_mul _ _ _
      _ ≤ ∑ x ∈ S, bornWeightN p N x * ((hitsN x : ℝ) / (N : ℝ) - p) ^ 2 :=
          Finset.sum_le_sum hTermLe
      _ ≤ ∑ x : Fin N → Bool, bornWeightN p N x * ((hitsN x : ℝ) / (N : ℝ) - p) ^ 2 :=
          Finset.sum_le_univ_sum_of_nonneg (fun x =>
            mul_nonneg (bornWeightN_nonneg p hp0 hp1 N x) (sq_nonneg _))
      _ = p * (1 - p) / (N : ℝ) := sum_bornWeightN_freq_var p hN
  rw [le_div_iff₀ hNepsPos]
  have hMul := (le_div_iff₀ hNpos).mp hSumLe
  nlinarith

/-- Hoeffding's Bernoulli inequality:
    `(1 - p) * exp(-t * p) + p * exp(t * (1 - p)) ≤ exp(t^2 / 8)` for all `p ∈ [0, 1]` and `t : ℝ`. -/
private theorem hoeffding_bernoulli_lemma (p : ℝ) (hp0 : 0 ≤ p) (hp1 : p ≤ 1) (t : ℝ) :
    (1 - p) * Real.exp (-t * p) + p * Real.exp (t * (1 - p)) ≤ Real.exp (t ^ 2 / 8) := by
  let denom : ℝ → ℝ := fun u => (1 - p) + p * Real.exp u
  have hDenomPos : ∀ u : ℝ, 0 < denom u := by
    intro u
    have hexp : 0 < Real.exp u := Real.exp_pos u
    dsimp [denom]
    rcases eq_or_lt_of_le hp1 with rfl | hpLt
    · linarith
    · have hpExp : 0 ≤ p * Real.exp u := mul_nonneg hp0 (le_of_lt hexp)
      linarith
  let phi : ℝ → ℝ := fun u => u ^ 2 / 8 + p * u - Real.log (denom u)
  let phi1 : ℝ → ℝ := fun u => u / 4 + p - (p * Real.exp u) / denom u
  let phi2 : ℝ → ℝ := fun u =>
    1 / 4 - ((p * Real.exp u) / denom u) * (1 - (p * Real.exp u) / denom u)
  have hDPhi : ∀ u : ℝ, HasDerivAt phi (phi1 u) u := by
    intro u
    have hDenNe : denom u ≠ 0 := ne_of_gt (hDenomPos u)
    have hDenD : HasDerivAt denom (p * Real.exp u) u := by
      have h1 : HasDerivAt (fun v : ℝ => (1 - p) + p * Real.exp v) (0 + p * Real.exp u) u :=
        (hasDerivAt_const u (1 - p)).add ((hasDerivAt_const u p).mul (Real.hasDerivAt_exp u) |>.congr_deriv (by ring))
      exact h1.congr_deriv (by ring)
    have hLogD : HasDerivAt (fun v => Real.log (denom v)) ((denom u)⁻¹ * (p * Real.exp u)) u :=
      (Real.hasDerivAt_log hDenNe).comp u hDenD
    have hQuad : HasDerivAt (fun v : ℝ => v ^ 2 / 8 + p * v) (u / 4 + p) u := by
      have hp2 : HasDerivAt (fun v : ℝ => v ^ 2 / 8) ((2 * u) / 8) u := by
        simpa using ((hasDerivAt_pow 2 u).div_const 8).congr_deriv (by ring)
      have hp1 : HasDerivAt (fun v : ℝ => p * v) p u := by
        simpa using ((hasDerivAt_id u).const_mul p).congr_deriv (by ring)
      exact (hp2.add hp1).congr_deriv (by ring)
    have hSub := hQuad.sub hLogD
    refine hSub.congr_deriv ?_
    dsimp [phi1]
    rw [div_eq_mul_inv]
    ring
  have hDPhi1 : ∀ u : ℝ, HasDerivAt phi1 (phi2 u) u := by
    intro u
    have hDenNe : denom u ≠ 0 := ne_of_gt (hDenomPos u)
    have hNumD : HasDerivAt (fun v : ℝ => p * Real.exp v) (p * Real.exp u) u := by
      simpa using ((Real.hasDerivAt_exp u).const_mul p)
    have hDenD : HasDerivAt denom (p * Real.exp u) u := by
      have h1 : HasDerivAt (fun v : ℝ => (1 - p) + p * Real.exp v) (0 + p * Real.exp u) u :=
        (hasDerivAt_const u (1 - p)).add hNumD
      exact h1.congr_deriv (by ring)
    have hQuotD : HasDerivAt (fun v => (p * Real.exp v) / denom v)
        (((p * Real.exp u) * denom u - (p * Real.exp u) * (p * Real.exp u)) / (denom u) ^ 2) u :=
      hNumD.div hDenD hDenNe
    have hLinD : HasDerivAt (fun v : ℝ => v / 4 + p) (1 / 4) u :=
      ((hasDerivAt_id u).div_const 4).add_const p |>.congr_deriv (by ring)
    have hSub := hLinD.sub hQuotD
    refine hSub.congr_deriv ?_
    set D : ℝ := denom u
    set E : ℝ := p * Real.exp u
    have hDNe : D ≠ 0 := hDenNe
    change 1 / 4 - (E * D - E * E) / D ^ 2 = 1 / 4 - (E / D) * (1 - E / D)
    field_simp [hDNe]
  have hPhi2Nonneg : ∀ u : ℝ, 0 ≤ phi2 u := by
    intro u
    set r : ℝ := (p * Real.exp u) / denom u
    have hSq : 0 ≤ (r - 1 / 2) ^ 2 := sq_nonneg (r - 1 / 2)
    dsimp [phi2]
    change 0 ≤ 1 / 4 - r * (1 - r)
    nlinarith
  have hPhi10 : phi1 0 = 0 := by
    dsimp [phi1, denom]
    simp only [Real.exp_zero, mul_one]
    have h1 : (1 - p) + p = 1 := by ring
    rw [h1, div_one]
    ring
  have hPhi0 : phi 0 = 0 := by
    dsimp [phi, denom]
    simp only [ne_eq, OfNat.ofNat_ne_zero, not_false_eq_true, zero_pow, zero_div, mul_zero,
      Real.exp_zero, mul_one, add_zero]
    have h1 : (1 - p) + p = 1 := by ring
    rw [h1, Real.log_one, sub_zero]
  have hPhiNonnegPos : ∀ u : ℝ, 0 ≤ u → 0 ≤ phi u := by
    have h1 : ∀ u : ℝ, 0 ≤ u → 0 ≤ phi1 u :=
      Vibe.Base.RealAnalysis.nonneg_of_hasDerivAt_nonneg_global phi1 phi2 hPhi10 hDPhi1
        (fun u _ => hPhi2Nonneg u)
    exact Vibe.Base.RealAnalysis.nonneg_of_hasDerivAt_nonneg_global phi phi1 hPhi0 hDPhi h1
  have hPhiNonnegNeg : ∀ u : ℝ, u ≤ 0 → 0 ≤ phi u := by
    intro u hu
    let g : ℝ → ℝ := fun v => phi (-v)
    let g1 : ℝ → ℝ := fun v => -phi1 (-v)
    let g2 : ℝ → ℝ := fun v => phi2 (-v)
    have hDg : ∀ v : ℝ, HasDerivAt g (g1 v) v := by
      intro v
      have h := (hDPhi (-v)).comp v (hasDerivAt_neg v)
      refine h.congr_deriv ?_
      dsimp [g1]; ring
    have hDg1 : ∀ v : ℝ, HasDerivAt g1 (g2 v) v := by
      intro v
      have h := ((hDPhi1 (-v)).comp v (hasDerivAt_neg v)).neg
      refine h.congr_deriv ?_
      dsimp [g2]; ring
    have hg10 : g1 0 = 0 := by dsimp [g1]; rw [neg_zero, hPhi10, neg_zero]
    have hg0 : g 0 = 0 := by dsimp [g]; rw [neg_zero, hPhi0]
    have hg1Nonneg : ∀ v : ℝ, 0 ≤ v → 0 ≤ g1 v :=
      Vibe.Base.RealAnalysis.nonneg_of_hasDerivAt_nonneg_global g1 g2 hg10 hDg1
        (fun v _ => hPhi2Nonneg (-v))
    have hgNonneg : ∀ v : ℝ, 0 ≤ v → 0 ≤ g v :=
      Vibe.Base.RealAnalysis.nonneg_of_hasDerivAt_nonneg_global g g1 hg0 hDg hg1Nonneg
    have hRes := hgNonneg (-u) (by linarith)
    dsimp [g] at hRes
    rwa [neg_neg] at hRes
  have hPhiAll : 0 ≤ phi t := by
    rcases le_total 0 t with ht | ht
    · exact hPhiNonnegPos t ht
    · exact hPhiNonnegNeg t ht
  have hLogLe : Real.log (denom t) ≤ t ^ 2 / 8 + p * t := by
    dsimp [phi] at hPhiAll
    linarith
  have hDenomLe : denom t ≤ Real.exp (t ^ 2 / 8 + p * t) := by
    calc denom t = Real.exp (Real.log (denom t)) := (Real.exp_log (hDenomPos t)).symm
      _ ≤ Real.exp (t ^ 2 / 8 + p * t) := Vibe.Base.RealAnalysis.exp_le_exp hLogLe
  have hEqLHS : (1 - p) * Real.exp (-t * p) + p * Real.exp (t * (1 - p)) =
      denom t * Real.exp (-t * p) := by
    dsimp [denom]
    have hMul : Real.exp t * Real.exp (-t * p) = Real.exp (t * (1 - p)) := by
      rw [← Real.exp_add]
      congr 1
      ring
    calc (1 - p) * Real.exp (-t * p) + p * Real.exp (t * (1 - p))
        = (1 - p) * Real.exp (-t * p) + p * (Real.exp t * Real.exp (-t * p)) := by rw [hMul]
      _ = ((1 - p) + p * Real.exp t) * Real.exp (-t * p) := by ring
  have hEqRHS : Real.exp (t ^ 2 / 8 + p * t) * Real.exp (-t * p) = Real.exp (t ^ 2 / 8) := by
    rw [← Real.exp_add]
    congr 1
    ring
  rw [hEqLHS, ← hEqRHS]
  exact mul_le_mul_of_nonneg_right hDenomLe (le_of_lt (Real.exp_pos _))

private theorem sum_bornWeightN_mgf (p t : ℝ) (N : ℕ) :
    ∑ x : Fin N → Bool, bornWeightN p N x * Real.exp (t * ((hitsN x : ℝ) - (N : ℝ) * p)) =
      ((1 - p) * Real.exp (-t * p) + p * Real.exp (t * (1 - p))) ^ N := by
  induction N with
  | zero =>
    have hUniq : (Finset.univ : Finset (Fin 0 → Bool)) = {fun i => Fin.elim0 i} := by
      ext x; simp only [Finset.mem_univ, Finset.mem_singleton, true_iff]
      funext i; exact Fin.elim0 i
    rw [hUniq, Finset.sum_singleton]
    simp [bornWeightN, hitsN]
  | succ N ih =>
    rw [sum_finBool_succ]
    have hT : ∑ y : Fin N → Bool,
        bornWeightN p (N + 1) (Fin.cons true y) *
          Real.exp (t * ((hitsN (Fin.cons true y) : ℝ) - ((N + 1 : ℕ) : ℝ) * p)) =
        (p * Real.exp (t * (1 - p))) *
          ∑ y : Fin N → Bool, bornWeightN p N y * Real.exp (t * ((hitsN y : ℝ) - (N : ℝ) * p)) := by
      have hStep : ∀ y : Fin N → Bool,
          bornWeightN p (N + 1) (Fin.cons true y) *
            Real.exp (t * ((hitsN (Fin.cons true y) : ℝ) - ((N + 1 : ℕ) : ℝ) * p)) =
          (p * Real.exp (t * (1 - p))) *
            (bornWeightN p N y * Real.exp (t * ((hitsN y : ℝ) - (N : ℝ) * p))) := by
        intro y
        rw [bornWeightN_cons_true, hitsN_cons_true, Nat.cast_add, Nat.cast_one, Nat.cast_add, Nat.cast_one]
        have hExp : t * ((hitsN y : ℝ) + 1 - ((N : ℝ) + 1) * p) =
            t * (1 - p) + t * ((hitsN y : ℝ) - (N : ℝ) * p) := by ring
        rw [hExp, Real.exp_add]
        ring
      simp_rw [hStep, ← Finset.mul_sum]
    have hF : ∑ y : Fin N → Bool,
        bornWeightN p (N + 1) (Fin.cons false y) *
          Real.exp (t * ((hitsN (Fin.cons false y) : ℝ) - ((N + 1 : ℕ) : ℝ) * p)) =
        ((1 - p) * Real.exp (-t * p)) *
          ∑ y : Fin N → Bool, bornWeightN p N y * Real.exp (t * ((hitsN y : ℝ) - (N : ℝ) * p)) := by
      have hStep : ∀ y : Fin N → Bool,
          bornWeightN p (N + 1) (Fin.cons false y) *
            Real.exp (t * ((hitsN (Fin.cons false y) : ℝ) - ((N + 1 : ℕ) : ℝ) * p)) =
          ((1 - p) * Real.exp (-t * p)) *
            (bornWeightN p N y * Real.exp (t * ((hitsN y : ℝ) - (N : ℝ) * p))) := by
        intro y
        rw [bornWeightN_cons_false, hitsN_cons_false, Nat.cast_add, Nat.cast_one]
        have hExp : t * ((hitsN y : ℝ) - ((N : ℝ) + 1) * p) =
            (-t * p) + t * ((hitsN y : ℝ) - (N : ℝ) * p) := by ring
        rw [hExp, Real.exp_add]
        ring
      simp_rw [hStep, ← Finset.mul_sum]
    rw [hT, hF, ih, pow_succ']
    ring

private theorem chernoff_upper_tail (p : ℝ) (hp0 : 0 ≤ p) (hp1 : p ≤ 1)
    {N : ℕ} (hN : 1 ≤ N) {ε : ℝ} (hε : 0 < ε) :
    (∑ x ∈ Finset.univ.filter (fun x : Fin N → Bool => ε ≤ (hitsN x : ℝ) / (N : ℝ) - p),
        bornWeightN p N x) ≤ Real.exp (-2 * (N : ℝ) * ε ^ 2) := by
  have hNpos : (0 : ℝ) < (N : ℝ) := by exact_mod_cast Nat.lt_of_lt_of_le Nat.zero_lt_one hN
  set t : ℝ := 4 * ε
  have htPos : 0 < t := by dsimp [t]; linarith
  set S := Finset.univ.filter (fun x : Fin N → Bool => ε ≤ (hitsN x : ℝ) / (N : ℝ) - p)
  have hTermLe : ∀ x ∈ S,
      bornWeightN p N x * Real.exp (t * ((N : ℝ) * ε)) ≤
      bornWeightN p N x * Real.exp (t * ((hitsN x : ℝ) - (N : ℝ) * p)) := by
    intro x hx
    have hDiff : ε ≤ (hitsN x : ℝ) / (N : ℝ) - p := (Finset.mem_filter.mp hx).2
    have hMul : (N : ℝ) * ε ≤ (hitsN x : ℝ) - (N : ℝ) * p := by
      have h1 := (le_div_iff₀ hNpos).mp (by linarith : ε + p ≤ (hitsN x : ℝ) / (N : ℝ))
      nlinarith
    have hExpLe : Real.exp (t * ((N : ℝ) * ε)) ≤ Real.exp (t * ((hitsN x : ℝ) - (N : ℝ) * p)) :=
      Vibe.Base.RealAnalysis.exp_le_exp (mul_le_mul_of_nonneg_left hMul (le_of_lt htPos))
    exact mul_le_mul_of_nonneg_left hExpLe (bornWeightN_nonneg p hp0 hp1 N x)
  have hHoeffBaseNonneg : 0 ≤ (1 - p) * Real.exp (-t * p) + p * Real.exp (t * (1 - p)) := by
    have h1 := Real.exp_pos (-t * p)
    have h2 := Real.exp_pos (t * (1 - p))
    nlinarith
  have hHoeff := pow_le_pow_left₀ hHoeffBaseNonneg (hoeffding_bernoulli_lemma p hp0 hp1 t) N
  rw [Vibe.Base.RealAnalysis.exp_pow] at hHoeff
  have hSumLe :
      (∑ x ∈ S, bornWeightN p N x) * Real.exp (t * ((N : ℝ) * ε)) ≤
      Real.exp ((N : ℝ) * (t ^ 2 / 8)) := by
    calc (∑ x ∈ S, bornWeightN p N x) * Real.exp (t * ((N : ℝ) * ε))
        = ∑ x ∈ S, bornWeightN p N x * Real.exp (t * ((N : ℝ) * ε)) := Finset.sum_mul _ _ _
      _ ≤ ∑ x ∈ S, bornWeightN p N x * Real.exp (t * ((hitsN x : ℝ) - (N : ℝ) * p)) :=
          Finset.sum_le_sum hTermLe
      _ ≤ ∑ x : Fin N → Bool, bornWeightN p N x * Real.exp (t * ((hitsN x : ℝ) - (N : ℝ) * p)) :=
          Finset.sum_le_univ_sum_of_nonneg (fun x =>
            mul_nonneg (bornWeightN_nonneg p hp0 hp1 N x) (le_of_lt (Real.exp_pos _)))
      _ = ((1 - p) * Real.exp (-t * p) + p * Real.exp (t * (1 - p))) ^ N :=
          sum_bornWeightN_mgf p t N
      _ ≤ Real.exp ((N : ℝ) * (t ^ 2 / 8)) := hHoeff
  have hExpPos : 0 < Real.exp (t * ((N : ℝ) * ε)) := Real.exp_pos _
  have hDiv := (le_div_iff₀ hExpPos).mpr hSumLe
  have hRatio : Real.exp ((N : ℝ) * (t ^ 2 / 8)) / Real.exp (t * ((N : ℝ) * ε)) =
      Real.exp (-2 * (N : ℝ) * ε ^ 2) := by
    rw [← Real.exp_sub]
    congr 1
    dsimp [t]
    ring
  rwa [hRatio] at hDiv

private theorem chernoff_lower_tail (p : ℝ) (hp0 : 0 ≤ p) (hp1 : p ≤ 1)
    {N : ℕ} (hN : 1 ≤ N) {ε : ℝ} (hε : 0 < ε) :
    (∑ x ∈ Finset.univ.filter (fun x : Fin N → Bool => ε ≤ p - (hitsN x : ℝ) / (N : ℝ)),
        bornWeightN p N x) ≤ Real.exp (-2 * (N : ℝ) * ε ^ 2) := by
  have hNpos : (0 : ℝ) < (N : ℝ) := by exact_mod_cast Nat.lt_of_lt_of_le Nat.zero_lt_one hN
  set t : ℝ := -4 * ε
  have htNeg : t < 0 := by dsimp [t]; linarith
  set S := Finset.univ.filter (fun x : Fin N → Bool => ε ≤ p - (hitsN x : ℝ) / (N : ℝ))
  have hTermLe : ∀ x ∈ S,
      bornWeightN p N x * Real.exp ((-t) * ((N : ℝ) * ε)) ≤
      bornWeightN p N x * Real.exp (t * ((hitsN x : ℝ) - (N : ℝ) * p)) := by
    intro x hx
    have hDiff : ε ≤ p - (hitsN x : ℝ) / (N : ℝ) := (Finset.mem_filter.mp hx).2
    have hMul : (N : ℝ) * ε ≤ (N : ℝ) * p - (hitsN x : ℝ) := by
      have h1 := (div_le_iff₀ hNpos).mp (by linarith : (hitsN x : ℝ) / (N : ℝ) ≤ p - ε)
      nlinarith
    have hArg : (-t) * ((N : ℝ) * ε) ≤ t * ((hitsN x : ℝ) - (N : ℝ) * p) := by
      have hEq : t * ((hitsN x : ℝ) - (N : ℝ) * p) = (-t) * ((N : ℝ) * p - (hitsN x : ℝ)) := by ring
      rw [hEq]
      exact mul_le_mul_of_nonneg_left hMul (by linarith)
    exact mul_le_mul_of_nonneg_left (Vibe.Base.RealAnalysis.exp_le_exp hArg)
      (bornWeightN_nonneg p hp0 hp1 N x)
  have hHoeffBaseNonneg : 0 ≤ (1 - p) * Real.exp (-t * p) + p * Real.exp (t * (1 - p)) := by
    have h1 := Real.exp_pos (-t * p)
    have h2 := Real.exp_pos (t * (1 - p))
    nlinarith
  have hHoeff := pow_le_pow_left₀ hHoeffBaseNonneg (hoeffding_bernoulli_lemma p hp0 hp1 t) N
  rw [Vibe.Base.RealAnalysis.exp_pow] at hHoeff
  have hSumLe :
      (∑ x ∈ S, bornWeightN p N x) * Real.exp ((-t) * ((N : ℝ) * ε)) ≤
      Real.exp ((N : ℝ) * (t ^ 2 / 8)) := by
    calc (∑ x ∈ S, bornWeightN p N x) * Real.exp ((-t) * ((N : ℝ) * ε))
        = ∑ x ∈ S, bornWeightN p N x * Real.exp ((-t) * ((N : ℝ) * ε)) := Finset.sum_mul _ _ _
      _ ≤ ∑ x ∈ S, bornWeightN p N x * Real.exp (t * ((hitsN x : ℝ) - (N : ℝ) * p)) :=
          Finset.sum_le_sum hTermLe
      _ ≤ ∑ x : Fin N → Bool, bornWeightN p N x * Real.exp (t * ((hitsN x : ℝ) - (N : ℝ) * p)) :=
          Finset.sum_le_univ_sum_of_nonneg (fun x =>
            mul_nonneg (bornWeightN_nonneg p hp0 hp1 N x) (le_of_lt (Real.exp_pos _)))
      _ = ((1 - p) * Real.exp (-t * p) + p * Real.exp (t * (1 - p))) ^ N :=
          sum_bornWeightN_mgf p t N
      _ ≤ Real.exp ((N : ℝ) * (t ^ 2 / 8)) := hHoeff
  have hExpPos : 0 < Real.exp ((-t) * ((N : ℝ) * ε)) := Real.exp_pos _
  have hDiv := (le_div_iff₀ hExpPos).mpr hSumLe
  have hRatio : Real.exp ((N : ℝ) * (t ^ 2 / 8)) / Real.exp ((-t) * ((N : ℝ) * ε)) =
      Real.exp (-2 * (N : ℝ) * ε ^ 2) := by
    rw [← Real.exp_sub]
    congr 1
    dsimp [t]
    ring
  rwa [hRatio] at hDiv

private theorem chernoff_two_sided_tail (p : ℝ) (hp0 : 0 ≤ p) (hp1 : p ≤ 1)
    {N : ℕ} (hN : 1 ≤ N) {ε : ℝ} (hε : 0 < ε) :
    (∑ x ∈ Finset.univ.filter (fun x : Fin N → Bool => ε ≤ |(hitsN x : ℝ) / (N : ℝ) - p|),
        bornWeightN p N x) ≤ 2 * Real.exp (-2 * (N : ℝ) * ε ^ 2) := by
  set S := Finset.univ.filter (fun x : Fin N → Bool => ε ≤ |(hitsN x : ℝ) / (N : ℝ) - p|)
  set SUp := Finset.univ.filter (fun x : Fin N → Bool => ε ≤ (hitsN x : ℝ) / (N : ℝ) - p)
  set SLo := Finset.univ.filter (fun x : Fin N → Bool => ε ≤ p - (hitsN x : ℝ) / (N : ℝ))
  have hSub : S ⊆ SUp ∪ SLo := by
    intro x hx
    have hAbs : ε ≤ |(hitsN x : ℝ) / (N : ℝ) - p| := (Finset.mem_filter.mp hx).2
    rw [Finset.mem_union, Finset.mem_filter, Finset.mem_filter]
    rcases le_or_gt 0 ((hitsN x : ℝ) / (N : ℝ) - p) with hPos | hNeg
    · left
      rw [abs_of_nonneg hPos] at hAbs
      exact ⟨Finset.mem_univ _, hAbs⟩
    · right
      rw [abs_of_neg hNeg, neg_sub] at hAbs
      exact ⟨Finset.mem_univ _, hAbs⟩
  have hLeUnion : ∑ x ∈ S, bornWeightN p N x ≤ ∑ x ∈ SUp ∪ SLo, bornWeightN p N x :=
    Finset.sum_le_sum_of_subset_of_nonneg hSub (fun x _ _ => bornWeightN_nonneg p hp0 hp1 N x)
  have hUnionLe : ∑ x ∈ SUp ∪ SLo, bornWeightN p N x ≤
      (∑ x ∈ SUp, bornWeightN p N x) + (∑ x ∈ SLo, bornWeightN p N x) := by
    have hPt : ∀ x ∈ SUp ∪ SLo, bornWeightN p N x ≤
        (if x ∈ SUp then bornWeightN p N x else 0) +
        (if x ∈ SLo then bornWeightN p N x else 0) := by
      intro x hx
      have hNN := bornWeightN_nonneg p hp0 hp1 N x
      rcases Finset.mem_union.mp hx with h1 | h2
      · by_cases h2' : x ∈ SLo <;> simp [h1, h2', hNN]
      · by_cases h1' : x ∈ SUp <;> simp [h1', h2, hNN]
    calc ∑ x ∈ SUp ∪ SLo, bornWeightN p N x
        ≤ ∑ x ∈ SUp ∪ SLo, ((if x ∈ SUp then bornWeightN p N x else 0) +
            (if x ∈ SLo then bornWeightN p N x else 0)) := Finset.sum_le_sum hPt
      _ = (∑ x ∈ SUp ∪ SLo, if x ∈ SUp then bornWeightN p N x else 0) +
          (∑ x ∈ SUp ∪ SLo, if x ∈ SLo then bornWeightN p N x else 0) := Finset.sum_add_distrib
      _ = (∑ x ∈ (SUp ∪ SLo) ∩ SUp, bornWeightN p N x) +
          (∑ x ∈ (SUp ∪ SLo) ∩ SLo, bornWeightN p N x) := by
            rw [Finset.sum_ite_mem, Finset.sum_ite_mem]
      _ = (∑ x ∈ SUp, bornWeightN p N x) + (∑ x ∈ SLo, bornWeightN p N x) := by
            rw [Finset.inter_eq_right.mpr Finset.subset_union_left,
                Finset.inter_eq_right.mpr Finset.subset_union_right]
  have hUp := chernoff_upper_tail p hp0 hp1 hN hε
  have hLo := chernoff_lower_tail p hp0 hp1 hN hε
  linarith

private theorem lQProductWeight_eq_bornWeightN (q p : ℝ) (N : ℕ) :
    ∀ x : Fin N → Bool, lQProductWeight q p N x = bornWeightN (deformedProb q p) N x := by
  let a : ℝ := rpowPos p (q / 2)
  let b : ℝ := rpowPos (1 - p) (q / 2)
  have haPos : 0 < a := rpowPos_pos p (q / 2)
  have hbPos : 0 < b := rpowPos_pos (1 - p) (q / 2)
  have hSumPos : 0 < a + b := by linarith
  have hSumNe : a + b ≠ 0 := ne_of_gt hSumPos
  have hSumProd : ∀ M : ℕ,
      (∑ y : Fin M → Bool, ∏ t : Fin M, if y t = true then a else b) = (a + b) ^ M := by
    intro M
    induction M with
    | zero =>
      have hUniq : (Finset.univ : Finset (Fin 0 → Bool)) = {fun i => Fin.elim0 i} := by
        ext y; simp only [Finset.mem_univ, Finset.mem_singleton, true_iff]
        funext i; exact Fin.elim0 i
      rw [hUniq, Finset.sum_singleton]
      simp
    | succ M ih =>
      rw [sum_finBool_succ]
      have hT : ∑ y : Fin M → Bool,
          (∏ t : Fin (M + 1), if (Fin.cons true y : Fin (M + 1) → Bool) t = true then a else b) =
          a * (a + b) ^ M := by
        have hStep : ∀ y : Fin M → Bool,
            (∏ t : Fin (M + 1), if (Fin.cons true y : Fin (M + 1) → Bool) t = true then a else b) =
            a * (∏ t : Fin M, if y t = true then a else b) := by
          intro y
          rw [Fin.prod_univ_succ]
          simp only [Fin.cons_zero, Fin.cons_succ, ↓reduceIte]
        simp_rw [hStep, ← Finset.mul_sum, ih]
      have hF : ∑ y : Fin M → Bool,
          (∏ t : Fin (M + 1), if (Fin.cons false y : Fin (M + 1) → Bool) t = true then a else b) =
          b * (a + b) ^ M := by
        have hStep : ∀ y : Fin M → Bool,
            (∏ t : Fin (M + 1), if (Fin.cons false y : Fin (M + 1) → Bool) t = true then a else b) =
            b * (∏ t : Fin M, if y t = true then a else b) := by
          intro y
          rw [Fin.prod_univ_succ]
          simp only [Fin.cons_zero, Fin.cons_succ, Bool.false_eq_true, ↓reduceIte]
        simp_rw [hStep, ← Finset.mul_sum, ih]
      rw [hT, hF, pow_succ']
      ring
  intro x
  unfold lQProductWeight bornWeightN deformedProb
  change (∏ t : Fin N, if x t = true then a else b) /
      (∑ y : Fin N → Bool, ∏ t : Fin N, if y t = true then a else b) =
    ∏ t : Fin N, if x t = true then a / (a + b) else 1 - a / (a + b)
  rw [hSumProd N]
  have hOneSub : 1 - a / (a + b) = b / (a + b) := by
    field_simp [hSumNe]
    ring
  have hFactor : ∀ t : Fin N,
      (if x t = true then a / (a + b) else 1 - a / (a + b)) =
      (if x t = true then a else b) / (a + b) := by
    intro t
    cases x t <;> simp [hOneSub]
  simp_rw [hFactor, Finset.prod_div_distrib, Finset.prod_const, Finset.card_fin]

private theorem deformedProb_eq_iff (q p : ℝ) (hp0 : 0 < p) (hp1 : p < 1) (hpHalf : p ≠ 1 / 2) :
    deformedProb q p = p ↔ q = 2 := by
  have h1mpPos : 0 < 1 - p := by linarith
  have haPos : 0 < rpowPos p (q / 2) := rpowPos_pos _ _
  have hbPos : 0 < rpowPos (1 - p) (q / 2) := rpowPos_pos _ _
  have hDenNe : rpowPos p (q / 2) + rpowPos (1 - p) (q / 2) ≠ 0 := by positivity
  have hRatioNe : p / (1 - p) ≠ 1 := by
    intro h
    have hEq := (div_eq_one_iff_eq (ne_of_gt h1mpPos)).mp h
    apply hpHalf
    linarith
  have hRpowId : ∀ r : ℝ, rpowPos (p / (1 - p)) r = 1 ↔ r = 0 := by
    intro r
    have hLogNe : Real.log (p / (1 - p)) ≠ 0 := by
      intro hLog
      have hExp := congrArg Real.exp hLog
      rw [Real.exp_log (div_pos hp0 h1mpPos), Real.exp_zero] at hExp
      exact hRatioNe hExp
    constructor
    · intro hr
      unfold rpowPos at hr
      have hArg : r * Real.log (p / (1 - p)) = 0 := by
        apply Real.exp_injective
        rw [hr, Real.exp_zero]
      rcases mul_eq_zero.mp hArg with h0 | hL
      · exact h0
      · exact absurd hL hLogNe
    · intro hr
      subst hr
      exact rpowPos_zero _
  constructor
  · intro hDef
    unfold deformedProb at hDef
    have hCross : rpowPos p (q / 2) = p * (rpowPos p (q / 2) + rpowPos (1 - p) (q / 2)) :=
      (div_eq_iff hDenNe).mp hDef
    have hBalanced : (1 - p) * rpowPos p (q / 2) = p * rpowPos (1 - p) (q / 2) := by linarith
    have hDivEq : rpowPos p (q / 2) / rpowPos (1 - p) (q / 2) = p / (1 - p) := by
      field_simp [ne_of_gt h1mpPos, ne_of_gt hbPos]
      linarith
    rw [← rpowPos_div hp0 h1mpPos] at hDivEq
    have hOne : rpowPos (p / (1 - p)) (q / 2 - 1) = 1 := by
      have hSub : q / 2 - 1 = q / 2 + (-1) := by ring
      rw [hSub, rpowPos_add, hDivEq]
      have hInv : rpowPos (p / (1 - p)) (-1) = (1 - p) / p := by
        have h0 : rpowPos (p / (1 - p)) (-1 + 1) = 1 := by
          rw [neg_add_cancel]; exact rpowPos_zero _
        rw [rpowPos_add, rpowPos_one (div_pos hp0 h1mpPos)] at h0
        field_simp [ne_of_gt hp0, ne_of_gt h1mpPos]
        have h1 : rpowPos (p / (1 - p)) (-1) * p = 1 - p := by
          field_simp [ne_of_gt h1mpPos] at h0
          linarith
        linarith
      rw [hInv]
      field_simp [ne_of_gt hp0, ne_of_gt h1mpPos]
    have hZero := (hRpowId (q / 2 - 1)).mp hOne
    linarith
  · intro hq
    subst hq
    unfold deformedProb
    have h2 : (2 : ℝ) / 2 = 1 := by norm_num
    rw [h2, rpowPos_one hp0, rpowPos_one h1mpPos]
    ring_nf

/-- **Headline Theorem 3 (Vibe `D` & `C` Coins, Binomial Variance & Chernoff-Hoeffding vs `L^q` Drift):**
    1. Directly proves in `NinthLoc6` (`Vibe.Fock.Ring`) and `Eis` (`Vibe.Rule`) that Vibe's half coin `D`
       carries `(3/4, 1/4)` weights (`27/36, 9/36`) and full coin `C = D^2` carries `(1/4, 3/4)` weights.
    2. For ANY `p ∈ [0, 1]` and `N : ℕ`, proves exact normalization `1`, first moment `N p`, variance
       `N p (1 - p)`, frequency variance `p (1 - p) / N`, finite-`N` Chebyshev tail bound
       `≤ p(1 - p) / (N ε^2)` (strictly `< 1 / (4 N ε^2)` at `p = 1/4` and `p = 3/4`), and full
       exponential Chernoff-Hoeffding bound `≤ 2 exp(-2 N ε^2)`.
    3. For ANY `q : ℝ`, proves the `N`-trial `L^q` product measure equals `bornWeightN (deformedProb q p) N`,
       with `deformedProb q p = p ↔ q = 2` for `p ∈ (0, 1) \ {1/2}`. At Vibe's `C` coin `p = 1/4`,
       proves exact frequency drift (`p_4 = 1/10`, `p_1 = 1/(1 + √3) > 7/20`, `p_0 = 1/2`), forcing
       non-Born norms to assign exponentially vanishing weight `≤ 2 exp(-2 N / 400)` to the Born band
       `|hitsN x / N - 1/4| ≤ 1/20`. -/
theorem thm_bmu_vibe_coin_split_and_chernoff_concentration :
    (NinthLoc6.mul (NinthLoc6.conj NinthLoc6.coinDiag) NinthLoc6.coinDiag =
        NinthLoc6.mk (Ninth.ofInt 27) 2 ∧
      NinthLoc6.mul (NinthLoc6.conj NinthLoc6.coinOff) NinthLoc6.coinOff =
        NinthLoc6.mk (Ninth.ofInt 9) 2 ∧
      NinthLoc6.mul (NinthLoc6.conj NinthLoc6.fullCoinDiag) NinthLoc6.fullCoinDiag =
        NinthLoc6.mk (Ninth.ofInt 9) 2 ∧
      NinthLoc6.mul (NinthLoc6.conj NinthLoc6.fullCoinOff) NinthLoc6.fullCoinOff =
        NinthLoc6.mk (Ninth.ofInt 27) 2 ∧
      Eis.normSq halfCoin2.m00 = 3 ∧ Eis.normSq halfCoin2.m01 = 1 ∧
      Eis.normSq coin2.m00 = 1 ∧ Eis.normSq coin2.m01 = 3) ∧
    (∀ (p : ℝ), 0 ≤ p → p ≤ 1 → ∀ (N : ℕ),
      (∑ x : Fin N → Bool, bornWeightN p N x = 1) ∧
      (∑ x : Fin N → Bool, bornWeightN p N x * (hitsN x : ℝ) = (N : ℝ) * p) ∧
      (∑ x : Fin N → Bool, bornWeightN p N x * ((hitsN x : ℝ) - (N : ℝ) * p) ^ 2 =
        (N : ℝ) * p * (1 - p)) ∧
      (∀ (_hN : 1 ≤ N) (ε : ℝ), 0 < ε →
        (∑ x : Fin N → Bool, bornWeightN p N x * ((hitsN x : ℝ) / (N : ℝ) - p) ^ 2 =
          p * (1 - p) / (N : ℝ)) ∧
        (∑ x ∈ Finset.univ.filter (fun x : Fin N → Bool => ε ≤ |(hitsN x : ℝ) / (N : ℝ) - p|),
            bornWeightN p N x ≤ p * (1 - p) / ((N : ℝ) * ε ^ 2)) ∧
        (∑ x ∈ Finset.univ.filter (fun x : Fin N → Bool => ε ≤ |(hitsN x : ℝ) / (N : ℝ) - p|),
            bornWeightN p N x ≤ 2 * Real.exp (-2 * (N : ℝ) * ε ^ 2)))) ∧
    (∀ (N : ℕ), 1 ≤ N → ∀ ε : ℝ, 0 < ε →
      (∑ x ∈ Finset.univ.filter (fun x : Fin N → Bool => ε ≤ |(hitsN x : ℝ) / (N : ℝ) - 1 / 4|),
          bornWeightN (1 / 4) N x < 1 / (4 * (N : ℝ) * ε ^ 2)) ∧
      (∑ x ∈ Finset.univ.filter (fun x : Fin N → Bool => ε ≤ |(hitsN x : ℝ) / (N : ℝ) - 3 / 4|),
          bornWeightN (3 / 4) N x < 1 / (4 * (N : ℝ) * ε ^ 2))) ∧
    (∀ (q p : ℝ) (N : ℕ) (x : Fin N → Bool),
      lQProductWeight q p N x = bornWeightN (deformedProb q p) N x) ∧
    (∀ (q p : ℝ), 0 < p → p < 1 → p ≠ 1 / 2 → (deformedProb q p = p ↔ q = 2)) ∧
    ((deformedProb 4 (1 / 4) = 1 / 10 ∧
      deformedProb 1 (1 / 4) = 1 / (1 + Real.sqrt 3) ∧
      (7 / 20 : ℝ) < deformedProb 1 (1 / 4) ∧
      deformedProb 0 (1 / 4) = 1 / 2) ∧
     (∀ (N : ℕ), 1 ≤ N →
      (∑ x ∈ Finset.univ.filter (fun x : Fin N → Bool => |(hitsN x : ℝ) / (N : ℝ) - 1 / 4| ≤ 1 / 20),
          lQProductWeight 4 (1 / 4) N x ≤ 2 * Real.exp (-2 * (N : ℝ) * (1 / 10 : ℝ) ^ 2)) ∧
      (∑ x ∈ Finset.univ.filter (fun x : Fin N → Bool => |(hitsN x : ℝ) / (N : ℝ) - 1 / 4| ≤ 1 / 20),
          lQProductWeight 1 (1 / 4) N x ≤ 2 * Real.exp (-2 * (N : ℝ) * (1 / 20 : ℝ) ^ 2)))) := by
  refine ⟨?_, ?_, ?_, lQProductWeight_eq_bornWeightN, deformedProb_eq_iff, ?_⟩
  · exact ⟨Quot.sound (by decide), Quot.sound (by decide), Quot.sound (by decide),
      Quot.sound (by decide), by decide, by decide, by decide, by decide⟩
  · intro p hp0 hp1 N
    refine ⟨sum_bornWeightN p N, sum_bornWeightN_hits p N, sum_bornWeightN_var p N,
      fun hN ε hε => ⟨sum_bornWeightN_freq_var p hN,
        chebyshev_concentration_real p hp0 hp1 hN hε,
        chernoff_two_sided_tail p hp0 hp1 hN hε⟩⟩
  · intro N hN ε hε
    have hNpos : (0 : ℝ) < (N : ℝ) := by exact_mod_cast Nat.lt_of_lt_of_le Nat.zero_lt_one hN
    have hDenPos : 0 < (N : ℝ) * ε ^ 2 := by positivity
    have hC1 := chebyshev_concentration_real (1 / 4) (by norm_num) (by norm_num) hN hε
    have hC2 := chebyshev_concentration_real (3 / 4) (by norm_num) (by norm_num) hN hε
    have hLt1 : (1 / 4 : ℝ) * (1 - 1 / 4) / ((N : ℝ) * ε ^ 2) < 1 / (4 * (N : ℝ) * ε ^ 2) := by
      have hNum : (1 / 4 : ℝ) * (1 - 1 / 4) < 1 / 4 := by norm_num
      have hEq : (1 / 4 : ℝ) / ((N : ℝ) * ε ^ 2) = 1 / (4 * (N : ℝ) * ε ^ 2) := by
        field_simp [ne_of_gt hDenPos]
      rw [← hEq]
      exact div_lt_div_of_pos_right hNum hDenPos
    have hLt2 : (3 / 4 : ℝ) * (1 - 3 / 4) / ((N : ℝ) * ε ^ 2) < 1 / (4 * (N : ℝ) * ε ^ 2) := by
      have hNum : (3 / 4 : ℝ) * (1 - 3 / 4) < 1 / 4 := by norm_num
      have hEq : (1 / 4 : ℝ) / ((N : ℝ) * ε ^ 2) = 1 / (4 * (N : ℝ) * ε ^ 2) := by
        field_simp [ne_of_gt hDenPos]
      rw [← hEq]
      exact div_lt_div_of_pos_right hNum hDenPos
    exact ⟨lt_of_le_of_lt hC1 hLt1, lt_of_le_of_lt hC2 hLt2⟩
  · have hP14 : (0 : ℝ) < 1 / 4 := by norm_num
    have hP34 : (0 : ℝ) < 3 / 4 := by norm_num
    have hR4a : rpowPos (1 / 4 : ℝ) (4 / 2) = 1 / 16 := by
      have h2 : (4 : ℝ) / 2 = (2 : ℕ) := by norm_num
      rw [h2, ← absPowQ_of_pos hP14, absPowQ_nat (1 / 4) 2 (by decide), abs_of_pos hP14]
      norm_num
    have hR4b : rpowPos (1 - (1 / 4 : ℝ)) (4 / 2) = 9 / 16 := by
      have hSub : 1 - (1 / 4 : ℝ) = 3 / 4 := by norm_num
      have h2 : (4 : ℝ) / 2 = (2 : ℕ) := by norm_num
      rw [hSub, h2, ← absPowQ_of_pos hP34, absPowQ_nat (3 / 4) 2 (by decide), abs_of_pos hP34]
      norm_num
    have hP4 : deformedProb 4 (1 / 4) = 1 / 10 := by
      unfold deformedProb
      rw [hR4a, hR4b]
      norm_num
    have hR1a : rpowPos (1 / 4 : ℝ) (1 / 2) = 1 / 2 := by
      rw [← rpowPos_sqrt hP14 1, rpowPos_one (Vibe.Base.RealAnalysis.sqrt_pos_of_pos hP14)]
      have : (1 / 4 : ℝ) = (1 / 2) ^ 2 := by norm_num
      rw [this, Real.sqrt_sq (by norm_num)]
    have hR1b : rpowPos (1 - (1 / 4 : ℝ)) (1 / 2) = Real.sqrt 3 / 2 := by
      have hSub : 1 - (1 / 4 : ℝ) = 3 / 4 := by norm_num
      rw [hSub, ← rpowPos_sqrt hP34 1, rpowPos_one (Vibe.Base.RealAnalysis.sqrt_pos_of_pos hP34)]
      have hSq34 : Real.sqrt (3 / 4 : ℝ) = Real.sqrt 3 / 2 := by
        have hEq : (3 / 4 : ℝ) = 3 * (1 / 2) ^ 2 := by norm_num
        rw [hEq, Real.sqrt_mul (by norm_num), Real.sqrt_sq (by norm_num)]
        ring
      exact hSq34
    have hP1 : deformedProb 1 (1 / 4) = 1 / (1 + Real.sqrt 3) := by
      unfold deformedProb
      rw [hR1a, hR1b]
      have hS3Pos : 0 < 1 + Real.sqrt 3 := by
        have := Vibe.Base.RealAnalysis.sqrt_pos_of_pos (by norm_num : (0 : ℝ) < 3)
        linarith
      field_simp [ne_of_gt hS3Pos]
    have hS3Lt : Real.sqrt 3 < 7 / 4 := by
      exact Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)
    have hP1Gt : (7 / 20 : ℝ) < deformedProb 1 (1 / 4) := by
      rw [hP1]
      have hS3Pos : 0 < 1 + Real.sqrt 3 := by
        have := Vibe.Base.RealAnalysis.sqrt_pos_of_pos (by norm_num : (0 : ℝ) < 3)
        linarith
      rw [lt_div_iff₀ hS3Pos]
      linarith
    have hP0 : deformedProb 0 (1 / 4) = 1 / 2 := by
      unfold deformedProb
      rw [show (0 : ℝ) / 2 = 0 by norm_num, rpowPos_zero, rpowPos_zero]
      norm_num
    refine ⟨⟨hP4, hP1, hP1Gt, hP0⟩, ?_⟩
    intro N hN
    refine ⟨?_, ?_⟩
    · have hTail := chernoff_two_sided_tail (1 / 10) (by norm_num) (by norm_num) hN (by norm_num : (0 : ℝ) < 1 / 10)
      have hSub :
          Finset.univ.filter (fun x : Fin N → Bool => |(hitsN x : ℝ) / (N : ℝ) - 1 / 4| ≤ 1 / 20) ⊆
          Finset.univ.filter (fun x : Fin N → Bool => 1 / 10 ≤ |(hitsN x : ℝ) / (N : ℝ) - 1 / 10|) := by
        intro x hx
        have hIn : |(hitsN x : ℝ) / (N : ℝ) - 1 / 4| ≤ 1 / 20 := (Finset.mem_filter.mp hx).2
        rw [abs_le] at hIn
        rw [Finset.mem_filter]
        refine ⟨Finset.mem_univ _, ?_⟩
        exact le_abs.mpr (Or.inl (by linarith))
      calc ∑ x ∈ Finset.univ.filter (fun x : Fin N → Bool => |(hitsN x : ℝ) / (N : ℝ) - 1 / 4| ≤ 1 / 20),
              lQProductWeight 4 (1 / 4) N x
          = ∑ x ∈ Finset.univ.filter (fun x : Fin N → Bool => |(hitsN x : ℝ) / (N : ℝ) - 1 / 4| ≤ 1 / 20),
              bornWeightN (1 / 10) N x := by
            refine Finset.sum_congr rfl fun x _ => ?_
            rw [lQProductWeight_eq_bornWeightN, hP4]
        _ ≤ ∑ x ∈ Finset.univ.filter (fun x : Fin N → Bool => 1 / 10 ≤ |(hitsN x : ℝ) / (N : ℝ) - 1 / 10|),
              bornWeightN (1 / 10) N x :=
            Finset.sum_le_sum_of_subset_of_nonneg hSub (fun x _ _ =>
              bornWeightN_nonneg (1 / 10) (by norm_num) (by norm_num) N x)
        _ ≤ 2 * Real.exp (-2 * (N : ℝ) * (1 / 10 : ℝ) ^ 2) := hTail
    · set p1 := deformedProb 1 (1 / 4)
      have hp1Lo : (7 / 20 : ℝ) < p1 := hP1Gt
      have hp1Hi : p1 < 1 := by
        rw [show p1 = 1 / (1 + Real.sqrt 3) from hP1]
        have hS3Pos : 0 < Real.sqrt 3 := Vibe.Base.RealAnalysis.sqrt_pos_of_pos (by norm_num : (0 : ℝ) < 3)
        rw [div_lt_one (by linarith)]
        linarith
      have hTail := chernoff_two_sided_tail p1 (by linarith) (by linarith) hN (by norm_num : (0 : ℝ) < 1 / 20)
      have hSub :
          Finset.univ.filter (fun x : Fin N → Bool => |(hitsN x : ℝ) / (N : ℝ) - 1 / 4| ≤ 1 / 20) ⊆
          Finset.univ.filter (fun x : Fin N → Bool => 1 / 20 ≤ |(hitsN x : ℝ) / (N : ℝ) - p1|) := by
        intro x hx
        have hIn : |(hitsN x : ℝ) / (N : ℝ) - 1 / 4| ≤ 1 / 20 := (Finset.mem_filter.mp hx).2
        rw [abs_le] at hIn
        rw [Finset.mem_filter]
        refine ⟨Finset.mem_univ _, ?_⟩
        exact le_abs.mpr (Or.inr (by linarith))
      calc ∑ x ∈ Finset.univ.filter (fun x : Fin N → Bool => |(hitsN x : ℝ) / (N : ℝ) - 1 / 4| ≤ 1 / 20),
              lQProductWeight 1 (1 / 4) N x
          = ∑ x ∈ Finset.univ.filter (fun x : Fin N → Bool => |(hitsN x : ℝ) / (N : ℝ) - 1 / 4| ≤ 1 / 20),
              bornWeightN p1 N x := by
            refine Finset.sum_congr rfl fun x _ => ?_
            rw [lQProductWeight_eq_bornWeightN]
        _ ≤ ∑ x ∈ Finset.univ.filter (fun x : Fin N → Bool => 1 / 20 ≤ |(hitsN x : ℝ) / (N : ℝ) - p1|),
              bornWeightN p1 N x :=
            Finset.sum_le_sum_of_subset_of_nonneg hSub (fun x _ _ =>
              bornWeightN_nonneg p1 (by linarith) (by linarith) N x)
        _ ≤ 2 * Real.exp (-2 * (N : ℝ) * (1 / 20 : ℝ) ^ 2) := hTail


/-! ## Section 4: Zero-Axiom Impossibility & Explicit Countermodels under Unitary Pointer Symmetry -/

/-- A signed pointer-basis permutation unitary `U_{σ, s} e_j = s(j) e_{σ(j)}` with `s(j) ∈ {±1}`. -/
structure SignedPermUnitary (n : ℕ) where
  perm : Equiv.Perm (Fin n)
  sign : Fin n → ℝ
  sign_pm : ∀ j : Fin n, sign j = 1 ∨ sign j = -1

/-- Matrix entries of `SignedPermUnitary`. -/
def signedPermMat {n : ℕ} (u : SignedPermUnitary n) (i j : Fin n) : ℝ :=
  if i = u.perm j then u.sign j else 0

/-- Linear unitary state action `(U_{σ, s} ψ)_i = ∑_j U_{ij} ψ_j`. -/
def applySignedPerm {n : ℕ} (u : SignedPermUnitary n) (ψ : Fin n → ℝ) (i : Fin n) : ℝ :=
  ∑ j : Fin n, signedPermMat u i j * ψ j

/-- Minimal axioms invariant under unitarity + pointer-basis permutations + phase signs alone,
    WITHOUT any orthogonal fine-graining additivity or envariance axiom. -/
def IsUnitaryBasisWeightRule (n : ℕ) (W : (Fin n → ℝ) → Fin n → ℝ) : Prop :=
  (∀ ψ : Fin n → ℝ, (∑ j : Fin n, (ψ j) ^ 2 = 1) →
    (∀ i : Fin n, 0 ≤ W ψ i) ∧
    (∑ i : Fin n, W ψ i = 1) ∧
    (∀ i : Fin n, ψ i = 0 → W ψ i = 0) ∧
    (∀ u : SignedPermUnitary n, ∀ i : Fin n, W (applySignedPerm u ψ) (u.perm i) = W ψ i))

private theorem sign_sq_one {s : ℝ} (hs : s = 1 ∨ s = -1) : s * s = 1 := by
  rcases hs with rfl | rfl <;> norm_num

private theorem sign_ne_zero {s : ℝ} (hs : s = 1 ∨ s = -1) : s ≠ 0 := by
  rcases hs with rfl | rfl <;> norm_num

private theorem signedPermMat_unitary {n : ℕ} (u : SignedPermUnitary n) :
    (∀ i j : Fin n, (∑ k : Fin n, signedPermMat u k i * signedPermMat u k j) = if i = j then 1 else 0) ∧
    (∀ i j : Fin n, (∑ k : Fin n, signedPermMat u i k * signedPermMat u j k) = if i = j then 1 else 0) := by
  constructor
  · intro i j
    unfold signedPermMat
    have hTerm : ∀ k : Fin n,
        (if k = u.perm i then u.sign i else 0) * (if k = u.perm j then u.sign j else 0) =
        if k = u.perm i then (if u.perm i = u.perm j then u.sign i * u.sign j else 0) else 0 := by
      intro k
      by_cases h1 : k = u.perm i <;> by_cases h2 : k = u.perm j
      · subst h1; simp [h2]
      · subst h1; simp [h2]
      · simp [h1]
      · simp [h1]
    simp_rw [hTerm, Finset.sum_ite_eq', Finset.mem_univ]
    simp only [↓reduceIte]
    by_cases hij : i = j
    · subst hij
      simp [sign_sq_one (u.sign_pm i)]
    · have hp : u.perm i ≠ u.perm j := fun h => hij (u.perm.injective h)
      simp [hij, hp]
  · intro i j
    unfold signedPermMat
    have hTerm : ∀ k : Fin n,
        (if i = u.perm k then u.sign k else 0) * (if j = u.perm k then u.sign k else 0) =
        if k = u.perm.symm i then (if i = j then u.sign k * u.sign k else 0) else 0 := by
      intro k
      have hIff : i = u.perm k ↔ k = u.perm.symm i :=
        ⟨fun h => by rw [h, Equiv.symm_apply_apply], fun h => by rw [h, Equiv.apply_symm_apply]⟩
      by_cases hk : k = u.perm.symm i
      · have hi : i = u.perm k := hIff.mpr hk
        by_cases hij : i = j
        · have hj : j = u.perm k := hij ▸ hi
          rw [ite_eq_left hk, ite_eq_left hi, ite_eq_left hj, ite_eq_left hij]
        · have hnj : j ≠ u.perm k := fun h => hij (hi.trans h.symm)
          rw [ite_eq_left hk, ite_eq_left hi, ite_eq_right hnj, ite_eq_right hij, mul_zero]
      · have hni : i ≠ u.perm k := fun h => hk (hIff.mp h)
        rw [ite_eq_right hk, ite_eq_right hni, zero_mul]
    simp_rw [hTerm, Finset.sum_ite_eq', Finset.mem_univ]
    simp only [↓reduceIte]
    by_cases hij : i = j
    · subst hij
      simp [sign_sq_one (u.sign_pm (u.perm.symm i))]
    · simp [hij]

private theorem applySignedPerm_at {n : ℕ} (u : SignedPermUnitary n) (ψ : Fin n → ℝ) (i : Fin n) :
    applySignedPerm u ψ (u.perm i) = u.sign i * ψ i := by
  unfold applySignedPerm signedPermMat
  have hTerm : ∀ j : Fin n,
      (if u.perm i = u.perm j then u.sign j else 0) * ψ j =
      if j = i then u.sign i * ψ i else 0 := by
    intro j
    by_cases hij : j = i
    · subst hij; simp
    · have hp : u.perm i ≠ u.perm j := fun h => hij (u.perm.injective h).symm
      simp [hij, hp]
  simp_rw [hTerm, Finset.sum_ite_eq', Finset.mem_univ]
  simp only [↓reduceIte]

private theorem applySignedPerm_norm_sq {n : ℕ} (u : SignedPermUnitary n) (ψ : Fin n → ℝ) :
    (∑ i : Fin n, (applySignedPerm u ψ i) ^ 2) = ∑ j : Fin n, (ψ j) ^ 2 := by
  rw [← Equiv.sum_comp u.perm (fun i => (applySignedPerm u ψ i) ^ 2)]
  refine Finset.sum_congr rfl fun j _ => ?_
  rw [applySignedPerm_at, mul_pow]
  have hSq : (u.sign j) ^ 2 = 1 := by
    rcases u.sign_pm j with h | h <;> rw [h] <;> norm_num
  rw [hSq, one_mul]

private theorem lQWeight_is_unitary_basis_rule {n : ℕ} (q : ℝ) :
    IsUnitaryBasisWeightRule n (lQWeight q) := by
  intro ψ hNorm
  have hNz : ∃ i : Fin n, ψ i ≠ 0 := by
    by_contra hAllZero
    push Not at hAllZero
    have hZeroSum : ∑ j : Fin n, (ψ j) ^ 2 = 0 := by
      refine Finset.sum_eq_zero fun j _ => ?_
      rw [hAllZero j]; ring
    linarith
  obtain ⟨hNN, hSum1⟩ := lQWeight_nonneg_and_sum q ψ hNz
  refine ⟨hNN, hSum1, ?_, ?_⟩
  · intro i hi
    unfold lQWeight absPowQ
    simp [hi]
  · intro u i
    unfold lQWeight
    have hPermAbs : ∀ j : Fin n, absPowQ (applySignedPerm u ψ (u.perm j)) q = absPowQ (ψ j) q := by
      intro j
      rw [applySignedPerm_at]
      rcases u.sign_pm j with hs | hs
      · rw [hs, one_mul]
      · rw [hs, neg_one_mul, absPowQ_neg_eq]
    have hDen : (∑ k : Fin n, absPowQ (applySignedPerm u ψ k) q) = ∑ j : Fin n, absPowQ (ψ j) q := by
      rw [← Equiv.sum_comp u.perm (fun k => absPowQ (applySignedPerm u ψ k) q)]
      exact Finset.sum_congr rfl fun j _ => hPermAbs j
    rw [hPermAbs i, hDen]

private theorem branchCountWeight_is_unitary_basis_rule {n : ℕ} :
    IsUnitaryBasisWeightRule n branchCountWeight := by
  intro ψ hNorm
  have hNz : ∃ i : Fin n, ψ i ≠ 0 := by
    by_contra hAllZero
    push Not at hAllZero
    have hZeroSum : ∑ j : Fin n, (ψ j) ^ 2 = 0 := by
      refine Finset.sum_eq_zero fun j _ => ?_
      rw [hAllZero j]; ring
    linarith
  set supp := Finset.univ.filter (fun j : Fin n => ψ j ≠ 0)
  have hSuppPos : 0 < supp.card := by
    obtain ⟨i0, hi0⟩ := hNz
    exact Finset.card_pos.mpr ⟨i0, Finset.mem_filter.mpr ⟨Finset.mem_univ _, hi0⟩⟩
  have hCardPos : (0 : ℝ) < (supp.card : ℝ) := Nat.cast_pos.mpr hSuppPos
  have hCardNe : (supp.card : ℝ) ≠ 0 := ne_of_gt hCardPos
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro i
    unfold branchCountWeight
    split
    · exact le_refl 0
    · positivity
  · have hPt : ∀ i : Fin n, branchCountWeight ψ i =
        if i ∈ supp then (1 : ℝ) / (supp.card : ℝ) else 0 := by
      intro i
      unfold branchCountWeight
      by_cases hi : ψ i = 0
      · have hNot : i ∉ supp := by simp [supp, hi]
        rw [ite_eq_left hi, ite_eq_right hNot]
      · have hIn : i ∈ supp := by simp [supp, hi]
        rw [ite_eq_right hi, ite_eq_left hIn]
    have hEqSum : ∑ i : Fin n, branchCountWeight ψ i = ∑ _i ∈ supp, (1 : ℝ) / (supp.card : ℝ) := by
      simp_rw [hPt, Finset.sum_ite_mem, Finset.univ_inter]
    rw [hEqSum, Finset.sum_const, nsmul_eq_mul]
    field_simp [hCardNe]
  · intro i hi
    unfold branchCountWeight
    rw [ite_eq_left hi]
  · intro u i
    unfold branchCountWeight
    have hSuppPerm :
        (Finset.univ.filter (fun k : Fin n => applySignedPerm u ψ k ≠ 0)).card = supp.card := by
      refine Finset.card_bij (fun k _ => u.perm.symm k) ?_ ?_ ?_
      · intro k hk
        simp only [Finset.mem_filter, Finset.mem_univ, true_and, supp] at hk ⊢
        have hEq : applySignedPerm u ψ k = u.sign (u.perm.symm k) * ψ (u.perm.symm k) := by
          have h := applySignedPerm_at u ψ (u.perm.symm k)
          rwa [Equiv.apply_symm_apply] at h
        rw [hEq] at hk
        exact fun hZ => hk (by rw [hZ, mul_zero])
      · intro k1 _ k2 _ hEq
        exact u.perm.symm.injective hEq
      · intro j hj
        simp only [Finset.mem_filter, Finset.mem_univ, true_and, supp] at hj ⊢
        refine ⟨u.perm j, ?_, Equiv.symm_apply_apply u.perm j⟩
        rw [applySignedPerm_at]
        exact mul_ne_zero (sign_ne_zero (u.sign_pm j)) hj
    have hNeIff : applySignedPerm u ψ (u.perm i) = 0 ↔ ψ i = 0 := by
      rw [applySignedPerm_at]
      have hS := sign_ne_zero (u.sign_pm i)
      exact ⟨fun h => (mul_eq_zero.mp h).resolve_left hS, fun h => by rw [h, mul_zero]⟩
    by_cases hi : ψ i = 0
    · rw [ite_eq_left (hNeIff.mpr hi), ite_eq_left hi]
    · have hNot : applySignedPerm u ψ (u.perm i) ≠ 0 := fun h => hi (hNeIff.mp h)
      rw [ite_eq_right hNot, ite_eq_right hi, hSuppPerm]

/-- **Headline Theorem 4 (Zero-Axiom Impossibility & Minimal One-Axiom Bridge Floor):**
    1. Every signed pointer-basis permutation `SignedPermUnitary n` is genuinely two-sided orthogonal
       (`M^T M = I`, `M M^T = I`) and preserves `∑ |ψ_i|^2`.
    2. Branch counting `branchCountWeight` (`q = 0`), `lQWeight 1` (`L^1`), `lQWeight 4` (`L^4`), and
       Born `lQWeight 2` (`L^2`) ALL satisfy `IsUnitaryBasisWeightRule n` for every `n ≥ 1`
       (nonnegativity, normalization to `1`, zero-amplitude vanishing, and exact equivariance under ALL
       signed pointer-basis permutations and `±1` phase signs).
    3. On the normalized `{3,4,3,4}` coin state `ψ = (1/2, √3/2)` (`|ψ_0|^2 = 1/4, |ψ_1|^2 = 3/4`):
       - `lQWeight 2 ψ 0 = 1/4`,
       - `branchCountWeight ψ 0 = 1/2 ≠ 1/4`,
       - `lQWeight 4 ψ 0 = 1/10 ≠ 1/4`,
       - `lQWeight 1 ψ 0 = 1/(1 + √3) > 1/3 > 1/4`.
    4. Formal No-Free-Lunch Impossibility: `¬ (∀ n ≥ 2, ∀ W, IsUnitaryBasisWeightRule n W → W = lQWeight 2)`,
       proving machine-checked that unitarity + pointer-basis symmetry alone CANNOT select `|ψ|^2`.
       Adjoining ONE orthogonal-fine-graining / `S_M`-envariance additivity axiom (Theorems 1 and 2)
       collapses `branchCountWeight` and all `L^q` (`q ≠ 2`) and uniquely selects `|ψ|^2`. -/
theorem thm_bmu_zero_axiom_impossibility_and_bridge_floor :
    (∀ (n : ℕ) (u : SignedPermUnitary n),
      (∀ i j : Fin n, (∑ k : Fin n, signedPermMat u k i * signedPermMat u k j) = if i = j then 1 else 0) ∧
      (∀ i j : Fin n, (∑ k : Fin n, signedPermMat u i k * signedPermMat u j k) = if i = j then 1 else 0) ∧
      (∀ ψ : Fin n → ℝ, ∑ i : Fin n, (applySignedPerm u ψ i) ^ 2 = ∑ j : Fin n, (ψ j) ^ 2)) ∧
    (∀ n : ℕ,
      IsUnitaryBasisWeightRule n (lQWeight 2) ∧
      IsUnitaryBasisWeightRule n branchCountWeight ∧
      IsUnitaryBasisWeightRule n (lQWeight 4) ∧
      IsUnitaryBasisWeightRule n (lQWeight 1)) ∧
    (let ψCoin : Fin 2 → ℝ := ![1 / 2, Real.sqrt 3 / 2]
     (∑ j : Fin 2, (ψCoin j) ^ 2 = 1) ∧
     lQWeight 2 ψCoin ⟨0, by decide⟩ = 1 / 4 ∧
     branchCountWeight ψCoin ⟨0, by decide⟩ = 1 / 2 ∧
     lQWeight 4 ψCoin ⟨0, by decide⟩ = 1 / 10 ∧
     lQWeight 1 ψCoin ⟨0, by decide⟩ = 1 / (1 + Real.sqrt 3) ∧
     branchCountWeight ψCoin ⟨0, by decide⟩ ≠ lQWeight 2 ψCoin ⟨0, by decide⟩ ∧
     lQWeight 4 ψCoin ⟨0, by decide⟩ ≠ lQWeight 2 ψCoin ⟨0, by decide⟩ ∧
     lQWeight 1 ψCoin ⟨0, by decide⟩ ≠ lQWeight 2 ψCoin ⟨0, by decide⟩) ∧
    (¬ ∀ (n : ℕ), 2 ≤ n → ∀ W : (Fin n → ℝ) → Fin n → ℝ,
      IsUnitaryBasisWeightRule n W → W = lQWeight 2) ∧
    (∀ k : Fin 6, ∀ z : Eis, Eis.normSq (Eis.mul (zeta6Pow6 k) z) = Eis.normSq z) := by
  have hCoinNorm : (1 / 2 : ℝ) ^ 2 + (Real.sqrt 3 / 2) ^ 2 = 1 := by
    have hSq : (Real.sqrt 3) ^ 2 = 3 := Real.sq_sqrt (by norm_num)
    nlinarith
  have hS3Pos : 0 < Real.sqrt 3 := Vibe.Base.RealAnalysis.sqrt_pos_of_pos (by norm_num : (0 : ℝ) < 3)
  have hCoinW2 : lQWeight 2 ![1 / 2, Real.sqrt 3 / 2] ⟨0, by decide⟩ = 1 / 4 := by
    unfold lQWeight
    rw [Fin.sum_univ_two]
    change absPowQ (1 / 2 : ℝ) 2 / (absPowQ (1 / 2 : ℝ) 2 + absPowQ (Real.sqrt 3 / 2) 2) = 1 / 4
    have hA : absPowQ (1 / 2 : ℝ) 2 = 1 / 4 := by
      have h1 := absPowQ_nat (1 / 2 : ℝ) 2 (by decide)
      push_cast at h1
      rw [h1, abs_of_pos (by norm_num : (0 : ℝ) < 1 / 2)]
      norm_num
    have hB : absPowQ (Real.sqrt 3 / 2) 2 = 3 / 4 := by
      have hSq : (Real.sqrt 3) ^ 2 = 3 := Real.sq_sqrt (by norm_num)
      have h1 := absPowQ_nat (Real.sqrt 3 / 2) 2 (by decide)
      push_cast at h1
      rw [abs_of_pos (by linarith)] at h1
      rw [h1]
      nlinarith
    rw [hA, hB]
    norm_num
  have hCoinCount : branchCountWeight ![1 / 2, Real.sqrt 3 / 2] ⟨0, by decide⟩ = 1 / 2 := by
    exact (branchCountWeight_split_defect (m := 2) (by decide) (by norm_num) (by linarith)).1
  have hCoinW4 : lQWeight 4 ![1 / 2, Real.sqrt 3 / 2] ⟨0, by decide⟩ = 1 / 10 := by
    unfold lQWeight
    rw [Fin.sum_univ_two]
    change absPowQ (1 / 2 : ℝ) 4 / (absPowQ (1 / 2 : ℝ) 4 + absPowQ (Real.sqrt 3 / 2) 4) = 1 / 10
    have hA : absPowQ (1 / 2 : ℝ) 4 = 1 / 16 := by
      have h1 := absPowQ_nat (1 / 2 : ℝ) 4 (by decide)
      push_cast at h1
      rw [h1, abs_of_pos (by norm_num : (0 : ℝ) < 1 / 2)]
      norm_num
    have hB : absPowQ (Real.sqrt 3 / 2) 4 = 9 / 16 := by
      have hSq : (Real.sqrt 3) ^ 2 = 3 := Real.sq_sqrt (by norm_num)
      have h1 := absPowQ_nat (Real.sqrt 3 / 2) 4 (by decide)
      push_cast at h1
      rw [abs_of_pos (by linarith)] at h1
      rw [h1]
      have hSq2 : (Real.sqrt 3 / 2) ^ 2 = 3 / 4 := by nlinarith
      calc (Real.sqrt 3 / 2) ^ 4 = ((Real.sqrt 3 / 2) ^ 2) ^ 2 := by ring
        _ = (3 / 4) ^ 2 := by rw [hSq2]
        _ = 9 / 16 := by norm_num
    rw [hA, hB]
    norm_num
  have hCoinW1 : lQWeight 1 ![1 / 2, Real.sqrt 3 / 2] ⟨0, by decide⟩ = 1 / (1 + Real.sqrt 3) := by
    unfold lQWeight
    rw [Fin.sum_univ_two]
    change absPowQ (1 / 2 : ℝ) 1 / (absPowQ (1 / 2 : ℝ) 1 + absPowQ (Real.sqrt 3 / 2) 1) =
      1 / (1 + Real.sqrt 3)
    have hA : absPowQ (1 / 2 : ℝ) 1 = 1 / 2 := by
      have h1 := absPowQ_nat (1 / 2 : ℝ) 1 (by decide)
      push_cast at h1
      rw [h1, abs_of_pos (by norm_num : (0 : ℝ) < 1 / 2)]
      norm_num
    have hB : absPowQ (Real.sqrt 3 / 2) 1 = Real.sqrt 3 / 2 := by
      have h1 := absPowQ_nat (Real.sqrt 3 / 2) 1 (by decide)
      push_cast at h1
      rw [abs_of_pos (by linarith)] at h1
      simpa using h1
    rw [hA, hB]
    have hPos : 0 < 1 + Real.sqrt 3 := by linarith
    field_simp [ne_of_gt hPos]
  have hW1Ne : (1 / (1 + Real.sqrt 3) : ℝ) ≠ 1 / 4 := by
    intro hEq
    have hPos : 0 < 1 + Real.sqrt 3 := by linarith
    have hS3 : Real.sqrt 3 = 3 := by
      have hM : 4 = 1 + Real.sqrt 3 := by
        have := (div_eq_iff (ne_of_gt hPos)).mp hEq
        linarith
      linarith
    have hSq : (Real.sqrt 3) ^ 2 = 3 := Real.sq_sqrt (by norm_num)
    nlinarith
  refine ⟨fun n u => ⟨(signedPermMat_unitary u).1, (signedPermMat_unitary u).2, applySignedPerm_norm_sq u⟩,
    fun n => ⟨lQWeight_is_unitary_basis_rule 2, branchCountWeight_is_unitary_basis_rule,
      lQWeight_is_unitary_basis_rule 4, lQWeight_is_unitary_basis_rule 1⟩, ?_, ?_, ?_⟩
  · dsimp only
    rw [Fin.sum_univ_two]
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_fin_one]
    exact ⟨hCoinNorm, hCoinW2, hCoinCount, hCoinW4, hCoinW1,
      by rw [hCoinCount, hCoinW2]; norm_num,
      by rw [hCoinW4, hCoinW2]; norm_num,
      by rw [hCoinW1, hCoinW2]; exact hW1Ne⟩
  · intro hAll
    have hEq := hAll 2 (by decide) branchCountWeight branchCountWeight_is_unitary_basis_rule
    have hApp := congrFun (congrFun hEq ![1 / 2, Real.sqrt 3 / 2]) ⟨0, by decide⟩
    rw [hCoinCount, hCoinW2] at hApp
    norm_num at hApp
  · intro k z
    rcases z with ⟨a, b⟩
    match k with
    | ⟨0, _⟩ | ⟨1, _⟩ | ⟨2, _⟩ | ⟨3, _⟩ | ⟨4, _⟩ | ⟨5, _⟩ =>
      dsimp [zeta6Pow6, Eis.pow, Eis.zeta6, Eis.one, Eis.mul, Eis.normSq]
      ring

end BornMeasureUniqueness3434
end Vibe
