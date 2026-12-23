module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.SpecialFunctions.Pow.Real
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.MeasureTheory.Integral.IntervalIntegral.Basic

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Comp
import Mathlib.Analysis.Calculus.Deriv.Inv
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Data.Matrix.Mul
import Mathlib.LinearAlgebra.Matrix.Block
import Mathlib.MeasureTheory.Integral.IntervalIntegral.FundThmCalculus
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: 4D Causal Dynamical Triangulation Topology, Ergodic Detailed Balance, Minisuperspace Volume Profile, and Cumulant Scaling Dichotomy

Scope: Four custom-axiom-free Lean `4.35.0` public headline theorems formalizing exact
algebraic, geometric, Markov, analytic, and statistical scaling foundations for 4D foliated
Lorentzian Causal Dynamical Triangulations (`S^3 x S^1` topology, `chi = 0`) seeded by
24-cell (`D_4`) and 16-cell spatial triangulations.

Does not prove: Ergodicity or irreducibility of the five Pachner moves on the full space of
isomorphism classes of 4D causal triangulations, Monte Carlo equilibration or autocorrelation
times, an infinite-volume continuum UV fixed point of 4D quantum gravity, spectral-dimension
renormalization-group flow `d_s -> 2` in the UV or `d_s -> 4` in the IR, or existence of a
massless spin-2 graviton S-matrix.

Summary of the four public headline theorems:
1. Exact 6-equation 4D causal simplicial closure (`2 N_3^{SL} = N_{41}`,
   `2 N_3^{TL} = 4 N_{41} + 5 N_{32}`, `N_2^{SL} = N_{41}`,
   `N_2^{TL} = 2 N_0 + N_{41} + 2 N_{32}`, `2 N_1^{SL} = 2 N_0 + N_{41}`,
   `2 N_1^{TL} = 4 N_0 + N_{32}`), automatic `chi_4 = 0` Euler vanishing (contrasted with
   `chi(S^4) = 2`), exact collapse of the 4D Euclidean simplicial gravitational action to the
   three-coupling CDT action `-(kappa_0 + 6 Delta) N_0 + kappa_4 (N_{41} + N_{32}) + Delta N_{41}`,
   and exact `6 x 6` bordered distance-matrix determinants certifying
   `V_{41}^2(alpha) = (8 alpha - 3) / 9216`, `V_{32}^2(alpha) = (12 alpha - 7) / 9216`,
   and the joint positivity threshold `alpha > 7 / 12`.
2. Exact simplex-count delta vectors for all five 4D CDT ergodic move pairs
   `(2,8)`, `(4,6)`, `(2,4)`, `(3,3)`, `(4,4)` and their inverses, unconditional preservation of
   all six simplicial closure relations and `chi_4 = 0`, exact invariance of `N_{41} - 6 N_0`
   under `(2,8)`, `(2,4)`, `(3,3)`, `(4,4)` vs `+2` shift under `(4,6)`, exact lattice generation
   of all even-parity `(N_0, N_{41}, N_{32})` triples, plus finite-state asymmetric
   Metropolis-Hastings nonnegativity, row-stochasticity, exact flux identity, detailed balance,
   stationarity, and a concrete asymmetric 2-state witness.
3. Exact Euler-Lagrange stationarity of the `S^4` minisuperspace volume profile
   `v(t) = (3 V_4 / (4 s_0)) cos^3(t / s_0)` on `(-pi s_0 / 2, pi s_0 / 2)` for the CDT effective
   action, exact definite integrals `int_{-pi/2}^{pi/2} cos^3 u du = 4 / 3` and
   `int_{-pi s_0 / 2}^{pi s_0 / 2} v(t) dt = V_4`, and exact `T`-slice causal prism gluing of the
   triangulated 24-cell `S^3` boundary `(24, 120, 192, 96)` and 16-cell control `(8, 24, 32, 16)`.
4. Exact bimodal two-peak fourth-order cumulant minimum
   `B_4(p*) = 2 / 3 - (1 / 3) ((mu_1^2 - mu_2^2) / (2 mu_1 mu_2))^2 < 2 / 3` at
   `p* = mu_2^2 / (mu_1^2 + mu_2^2)`, global optimality over `p in [0, 1]`, maximum variance
   `(1 / 4) (mu_2 - mu_1)^2` and linear-in-volume susceptibility (`alpha = 1`), unimodal Gaussian
   moment closure `0 <= 2 / 3 - B_4 <= (4 / 3) (sigma^2 / mu^2)` (with finite-variance dip
   `B_4 < 2 / 3`), constructive non-vacuity witnesses, and explicit scope boundaries.

Headline theorems:
1. `Vibe.FourDCausalTriangulationPhaseDiagram.thm_cdt4d_simplicial_closure_action_reduction_and_volume_threshold`
2. `Vibe.FourDCausalTriangulationPhaseDiagram.thm_cdt4d_ergodic_moves_and_detailed_balance_stationarity`
3. `Vibe.FourDCausalTriangulationPhaseDiagram.thm_cdt4d_s4_minisuperspace_profile_and_24cell_seed`
4. `Vibe.FourDCausalTriangulationPhaseDiagram.thm_cdt4d_fourth_order_cumulant_scaling_dichotomy_and_scope_boundary`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

namespace Vibe
namespace FourDCausalTriangulationPhaseDiagram

set_option linter.unusedVariables true
set_option linter.unusedTactic true

/-! ## Section 1: 4D Foliated Simplicial Topology, Action Reduction, and Volume Determinants -/

/-- Simplex-count vector `(N_0, N_1^{SL}, N_1^{TL}, N_2^{SL}, N_2^{TL}, N_3^{SL}, N_3^{TL}, N_{41}, N_{32})`
    for a foliated 4D causal simplicial triangulation. -/
structure SimplicialCounts4D where
  n0 : ℝ
  n1SL : ℝ
  n1TL : ℝ
  n2SL : ℝ
  n2TL : ℝ
  n3SL : ℝ
  n3TL : ℝ
  n41 : ℝ
  n32 : ℝ

/-- Linear shift `c + s * d` of a 4D simplicial count vector by a scaled move delta `d`. -/
def shiftCounts4D (c d : SimplicialCounts4D) (s : ℝ) : SimplicialCounts4D where
  n0 := c.n0 + s * d.n0
  n1SL := c.n1SL + s * d.n1SL
  n1TL := c.n1TL + s * d.n1TL
  n2SL := c.n2SL + s * d.n2SL
  n2TL := c.n2TL + s * d.n2TL
  n3SL := c.n3SL + s * d.n3SL
  n3TL := c.n3TL + s * d.n3TL
  n41 := c.n41 + s * d.n41
  n32 := c.n32 + s * d.n32

/-- Alternating 4D Euler characteristic `N_0 - N_1 + N_2 - N_3 + N_4`. -/
def alternatingFaceSum4D (c : SimplicialCounts4D) : ℝ :=
  c.n0 - (c.n1SL + c.n1TL) + (c.n2SL + c.n2TL) - (c.n3SL + c.n3TL) + (c.n41 + c.n32)

/-- The six exact Dehn-Sommerville closure relations for a closed foliated (`chi = 0`)
    4D causal simplicial triangulation. -/
def satisfiesSimplicialClosure4D (c : SimplicialCounts4D) : Prop :=
  2 * c.n3SL = c.n41 ∧
  2 * c.n3TL = 4 * c.n41 + 5 * c.n32 ∧
  c.n2SL = c.n41 ∧
  c.n2TL = 2 * c.n0 + c.n41 + 2 * c.n32 ∧
  2 * c.n1SL = 2 * c.n0 + c.n41 ∧
  2 * c.n1TL = 4 * c.n0 + c.n32

/-- Euclidean 4D simplicial gravitational action expressed in terms of spacelike and timelike
    hinge areas (`aSL`, `aTL`), per-simplex dihedral-angle sums (`d41SL`, `d32SL`, `d41TL`, `d32TL`),
    cosmological parameter `lam`, and 4-simplex volumes (`v41`, `v32`). -/
noncomputable def simplicialGravitationalAction
    (aSL aTL d41SL d32SL d41TL d32TL lam v41 v32 : ℝ) (c : SimplicialCounts4D) : ℝ :=
  -(aSL * (2 * Real.pi * c.n2SL - (d41SL * c.n41 + d32SL * c.n32))
    + aTL * (2 * Real.pi * c.n2TL - (d41TL * c.n41 + d32TL * c.n32))
    - lam * (v41 * c.n41 + v32 * c.n32))

/-- Effective 4D CDT three-coupling Euclidean action
    `-(kappa_0 + 6 Delta) N_0 + kappa_4 (N_{41} + N_{32}) + Delta N_{41}`. -/
def cdtThreeCouplingAction (kappa0 kappa4 delta : ℝ) (c : SimplicialCounts4D) : ℝ :=
  -(kappa0 + 6 * delta) * c.n0 + kappa4 * (c.n41 + c.n32) + delta * c.n41

/-- Closed-form cosmological coupling `kappa_4` induced by the simplicial gravitational action. -/
noncomputable def inducedKappa4 (aSL aTL d32SL d32TL lam v32 : ℝ) : ℝ :=
  aSL * d32SL - aTL * (4 * Real.pi - d32TL) + lam * v32

/-- Closed-form asymmetry coupling `Delta` induced by the simplicial gravitational action. -/
noncomputable def inducedDelta (aSL aTL d41SL d32SL d41TL d32TL lam v41 v32 : ℝ) : ℝ :=
  -(aSL * (2 * Real.pi - d41SL + d32SL))
    + aTL * (2 * Real.pi + d41TL - d32TL)
    + lam * (v41 - v32)

/-- Closed-form bare inverse gravitational coupling `kappa_0` induced by the simplicial action. -/
noncomputable def inducedKappa0 (aSL aTL d41SL d32SL d41TL d32TL lam v41 v32 : ℝ) : ℝ :=
  4 * Real.pi * aTL - 6 * inducedDelta aSL aTL d41SL d32SL d41TL d32TL lam v41 v32

/-- Exact `6 x 6` bordered distance-squared matrix of a Euclidean `(4, 1)` 4-simplex with unit
    spacelike edge squared lengths (`1`) and timelike edge squared lengths `alpha`. -/
def volumeMatrix41 (alpha : ℝ) : Matrix (Fin 6) (Fin 6) ℝ :=
  Matrix.of fun i j =>
    if i = 0 ∧ j = 0 then 0
    else if i = 0 ∨ j = 0 then 1
    else if i = j then 0
    else if i = 5 ∨ j = 5 then alpha
    else 1

/-- Exact `6 x 6` bordered distance-squared matrix of a Euclidean `(3, 2)` 4-simplex with unit
    spacelike edge squared lengths (`1`) and timelike edge squared lengths `alpha`. -/
def volumeMatrix32 (alpha : ℝ) : Matrix (Fin 6) (Fin 6) ℝ :=
  Matrix.of fun i j =>
    if i = 0 ∧ j = 0 then 0
    else if i = 0 ∨ j = 0 then 1
    else if i = j then 0
    else if (i.val ≤ 3 ∧ 4 ≤ j.val) ∨ (4 ≤ i.val ∧ j.val ≤ 3) then alpha
    else 1

/-- Squared 4-volume `V_{41}^2(alpha) = -det(M_{41}(alpha)) / (2^4 * (4!)^2)` of a `(4, 1)` simplex. -/
noncomputable def simplexVolume41Sq (alpha : ℝ) : ℝ :=
  -(volumeMatrix41 alpha).det / 9216

/-- Squared 4-volume `V_{32}^2(alpha) = -det(M_{32}(alpha)) / (2^4 * (4!)^2)` of a `(3, 2)` simplex. -/
noncomputable def simplexVolume32Sq (alpha : ℝ) : ℝ :=
  -(volumeMatrix32 alpha).det / 9216

/-- Boundary triangulation of the 5-simplex (`S^4`, `chi = 2`), serving as a non-zero Euler witness. -/
def fourSphereBoundaryCounts : SimplicialCounts4D where
  n0 := 6
  n1SL := 15
  n1TL := 0
  n2SL := 20
  n2TL := 0
  n3SL := 15
  n3TL := 0
  n41 := 6
  n32 := 0

private def leftElim41 : Matrix (Fin 6) (Fin 6) ℝ :=
  Matrix.of fun i j =>
    if i = j then 1
    else if (i = 2 ∨ i = 3 ∨ i = 4) ∧ j = 1 then -1
    else 0

private def rightElim41 : Matrix (Fin 6) (Fin 6) ℝ :=
  Matrix.of fun i j =>
    if i = j then 1
    else if (i = 2 ∨ i = 3 ∨ i = 4) ∧ j = 1 then 1
    else 0

private def reindex41Equiv : Fin 6 ≃ Fin 3 ⊕ Fin 3 where
  toFun
    | ⟨0, _⟩ => Sum.inl 0
    | ⟨1, _⟩ => Sum.inl 1
    | ⟨2, _⟩ => Sum.inr 0
    | ⟨3, _⟩ => Sum.inr 1
    | ⟨4, _⟩ => Sum.inr 2
    | ⟨5, _⟩ => Sum.inl 2
  invFun
    | Sum.inl ⟨0, _⟩ => 0
    | Sum.inl ⟨1, _⟩ => 1
    | Sum.inl ⟨2, _⟩ => 5
    | Sum.inr ⟨0, _⟩ => 2
    | Sum.inr ⟨1, _⟩ => 3
    | Sum.inr ⟨2, _⟩ => 4
  left_inv i := by fin_cases i <;> rfl
  right_inv x := by rcases x with i | i <;> fin_cases i <;> rfl

private def leftElim32 : Matrix (Fin 6) (Fin 6) ℝ :=
  Matrix.of fun i j =>
    if i = j then 1
    else if ((i = 2 ∨ i = 3) ∧ j = 1) ∨ (i = 5 ∧ j = 4) then -1
    else 0

private def rightElim32 : Matrix (Fin 6) (Fin 6) ℝ :=
  Matrix.of fun i j =>
    if i = j then 1
    else if ((i = 2 ∨ i = 3) ∧ j = 1) ∨ (i = 5 ∧ j = 4) then 1
    else 0

private def reindex32Equiv : Fin 6 ≃ Fin 3 ⊕ Fin 3 where
  toFun
    | ⟨0, _⟩ => Sum.inl 0
    | ⟨1, _⟩ => Sum.inl 1
    | ⟨2, _⟩ => Sum.inr 0
    | ⟨3, _⟩ => Sum.inr 1
    | ⟨4, _⟩ => Sum.inl 2
    | ⟨5, _⟩ => Sum.inr 2
  invFun
    | Sum.inl ⟨0, _⟩ => 0
    | Sum.inl ⟨1, _⟩ => 1
    | Sum.inl ⟨2, _⟩ => 4
    | Sum.inr ⟨0, _⟩ => 2
    | Sum.inr ⟨1, _⟩ => 3
    | Sum.inr ⟨2, _⟩ => 5
  left_inv i := by fin_cases i <;> rfl
  right_inv x := by rcases x with i | i <;> fin_cases i <;> rfl

-- [helper]
private theorem det_leftElim41 : leftElim41.det = 1 := by
  have htri : leftElim41.IsLowerTriangular := by
    intro i j hij
    have hlt : i < j := OrderDual.toDual_lt_toDual.mp hij
    fin_cases i <;> fin_cases j <;> simp [leftElim41] at hlt ⊢
  rw [Matrix.det_of_isLowerTriangular leftElim41 htri]
  simp [leftElim41]

-- [helper]
private theorem det_rightElim41 : rightElim41.det = 1 := by
  have htri : rightElim41.IsLowerTriangular := by
    intro i j hij
    have hlt : i < j := OrderDual.toDual_lt_toDual.mp hij
    fin_cases i <;> fin_cases j <;> simp [rightElim41] at hlt ⊢
  rw [Matrix.det_of_isLowerTriangular rightElim41 htri]
  simp [rightElim41]

-- [helper]
private theorem det_leftElim32 : leftElim32.det = 1 := by
  have htri : leftElim32.IsLowerTriangular := by
    intro i j hij
    have hlt : i < j := OrderDual.toDual_lt_toDual.mp hij
    fin_cases i <;> fin_cases j <;> simp [leftElim32] at hlt ⊢
  rw [Matrix.det_of_isLowerTriangular leftElim32 htri]
  simp [leftElim32]

-- [helper]
private theorem det_rightElim32 : rightElim32.det = 1 := by
  have htri : rightElim32.IsLowerTriangular := by
    intro i j hij
    have hlt : i < j := OrderDual.toDual_lt_toDual.mp hij
    fin_cases i <;> fin_cases j <;> simp [rightElim32] at hlt ⊢
  rw [Matrix.det_of_isLowerTriangular rightElim32 htri]
  simp [rightElim32]

-- [helper]
private theorem det_volumeMatrix41 (alpha : ℝ) :
    (volumeMatrix41 alpha).det = -(8 * alpha - 3) := by
  let P : Matrix (Fin 6) (Fin 6) ℝ := leftElim41 * volumeMatrix41 alpha * rightElim41
  have hPdet : P.det = (volumeMatrix41 alpha).det := by
    dsimp only [P]
    rw [Matrix.det_mul, Matrix.det_mul, det_leftElim41, det_rightElim41]
    ring
  let B : Matrix (Fin 3) (Fin 3) ℝ := ![![0, 4, 1], ![1, 3, alpha], ![1, 4 * alpha, 0]]
  let C : Matrix (Fin 3) (Fin 3) ℝ := ![![1, 1, 1], ![1, 1, 1], ![alpha, alpha, alpha]]
  have hblock : Matrix.reindex reindex41Equiv reindex41Equiv P =
      Matrix.fromBlocks B C 0 (-1) := by
    ext a b
    rcases a with a | a <;> rcases b with b | b <;>
      fin_cases a <;> fin_cases b <;>
      simp [P, B, C, reindex41Equiv, Matrix.mul_apply, Fin.sum_univ_six,
        Matrix.fromBlocks, leftElim41, rightElim41, volumeMatrix41] <;>
      ring
  have hQdet : (Matrix.reindex reindex41Equiv reindex41Equiv P).det = P.det :=
    Matrix.det_reindex_self reindex41Equiv P
  rw [← hPdet, ← hQdet, hblock, Matrix.det_fromBlocks_zero₂₁]
  have hBdet : B.det = 8 * alpha - 3 := by
    rw [Matrix.det_fin_three]
    simp [B]
    ring
  have hDdet : (-1 : Matrix (Fin 3) (Fin 3) ℝ).det = -1 := by
    rw [Matrix.det_fin_three]
    norm_num
  rw [hBdet, hDdet]
  ring

-- [helper]
private theorem det_volumeMatrix32 (alpha : ℝ) :
    (volumeMatrix32 alpha).det = -(12 * alpha - 7) := by
  let P : Matrix (Fin 6) (Fin 6) ℝ := leftElim32 * volumeMatrix32 alpha * rightElim32
  have hPdet : P.det = (volumeMatrix32 alpha).det := by
    dsimp only [P]
    rw [Matrix.det_mul, Matrix.det_mul, det_leftElim32, det_rightElim32]
    ring
  let B : Matrix (Fin 3) (Fin 3) ℝ := ![![0, 3, 2], ![1, 2, 2 * alpha], ![1, 3 * alpha, 1]]
  let C : Matrix (Fin 3) (Fin 3) ℝ := ![![1, 1, 1], ![1, 1, alpha], ![alpha, alpha, 1]]
  have hblock : Matrix.reindex reindex32Equiv reindex32Equiv P =
      Matrix.fromBlocks B C 0 (-1) := by
    ext a b
    rcases a with a | a <;> rcases b with b | b <;>
      fin_cases a <;> fin_cases b <;>
      simp [P, B, C, reindex32Equiv, Matrix.mul_apply, Fin.sum_univ_six,
        Matrix.fromBlocks, leftElim32, rightElim32, volumeMatrix32] <;>
      ring
  have hQdet : (Matrix.reindex reindex32Equiv reindex32Equiv P).det = P.det :=
    Matrix.det_reindex_self reindex32Equiv P
  rw [← hPdet, ← hQdet, hblock, Matrix.det_fromBlocks_zero₂₁]
  have hBdet : B.det = 12 * alpha - 7 := by
    rw [Matrix.det_fin_three]
    simp [B]
    ring
  have hDdet : (-1 : Matrix (Fin 3) (Fin 3) ℝ).det = -1 := by
    rw [Matrix.det_fin_three]
    norm_num
  rw [hBdet, hDdet]
  ring

/-- **Theorem 1 (4D Dehn-Sommerville Closure, Gravitational Action Reduction, and Wick Threshold):**
    1. Every count vector satisfying the six 4D foliated simplicial closure relations has exact
       Euler characteristic `chi_4 = 0`, whereas the 4-sphere boundary `∂Δ^5` has `chi_4 = 2`.
    2. On any closed foliated triangulation, the 9-count Euclidean simplicial gravitational action
       collapses algebraically to the 3-coupling CDT action
       `-(kappa_0 + 6 Delta) N_0 + kappa_4 (N_{41} + N_{32}) + Delta N_{41}` with explicit
       closed-form couplings `(inducedKappa0, inducedKappa4, inducedDelta)`.
    3. The exact `6 x 6` bordered distance-matrix determinants evaluate identically to
       `det(M_{41}(alpha)) = -(8 alpha - 3)` and `det(M_{32}(alpha)) = -(12 alpha - 7)`, yielding
       `V_{41}^2(alpha) = (8 alpha - 3) / 9216`, `V_{32}^2(alpha) = (12 alpha - 7) / 9216`, and
       joint strict positivity `0 < V_{41}^2(alpha) ∧ 0 < V_{32}^2(alpha) ↔ 7 / 12 < alpha`. -/
theorem thm_cdt4d_simplicial_closure_action_reduction_and_volume_threshold :
    (∀ c : SimplicialCounts4D, satisfiesSimplicialClosure4D c → alternatingFaceSum4D c = 0) ∧
    alternatingFaceSum4D fourSphereBoundaryCounts = 2 ∧
    (∀ (aSL aTL d41SL d32SL d41TL d32TL lam v41 v32 : ℝ) (c : SimplicialCounts4D),
      satisfiesSimplicialClosure4D c →
      simplicialGravitationalAction aSL aTL d41SL d32SL d41TL d32TL lam v41 v32 c =
        cdtThreeCouplingAction
          (inducedKappa0 aSL aTL d41SL d32SL d41TL d32TL lam v41 v32)
          (inducedKappa4 aSL aTL d32SL d32TL lam v32)
          (inducedDelta aSL aTL d41SL d32SL d41TL d32TL lam v41 v32) c) ∧
    (∀ alpha : ℝ,
      (volumeMatrix41 alpha).det = -(8 * alpha - 3) ∧
      (volumeMatrix32 alpha).det = -(12 * alpha - 7) ∧
      simplexVolume41Sq alpha = (8 * alpha - 3) / 9216 ∧
      simplexVolume32Sq alpha = (12 * alpha - 7) / 9216 ∧
      (0 < simplexVolume41Sq alpha ∧ 0 < simplexVolume32Sq alpha ↔ 7 / 12 < alpha)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro c hc
    rcases hc with ⟨h3SL, h3TL, h2SL, h2TL, h1SL, h1TL⟩
    unfold alternatingFaceSum4D
    linarith
  · unfold alternatingFaceSum4D fourSphereBoundaryCounts
    norm_num
  · intro aSL aTL d41SL d32SL d41TL d32TL lam v41 v32 c hc
    rcases hc with ⟨_, _, h2SL, h2TL, _, _⟩
    unfold simplicialGravitationalAction cdtThreeCouplingAction
      inducedKappa0 inducedKappa4 inducedDelta
    rw [h2SL, h2TL]
    ring
  · intro alpha
    have hd41 := det_volumeMatrix41 alpha
    have hd32 := det_volumeMatrix32 alpha
    have hv41 : simplexVolume41Sq alpha = (8 * alpha - 3) / 9216 := by
      unfold simplexVolume41Sq
      rw [hd41]
      ring
    have hv32 : simplexVolume32Sq alpha = (12 * alpha - 7) / 9216 := by
      unfold simplexVolume32Sq
      rw [hd32]
      ring
    refine ⟨hd41, hd32, hv41, hv32, ?_⟩
    rw [hv41, hv32]
    constructor
    · intro h
      linarith
    · intro h
      constructor <;> linarith

/-! ## Section 2: Ergodic 4D CDT Move Pairs and Finite-State Asymmetric Detailed Balance -/

/-- The five 4D CDT local ergodic move pairs `(2,8)`, `(4,6)`, `(2,4)`, `(3,3)`, and `(4,4)`. -/
inductive ErgodicMove4D where
  | move28
  | move46
  | move24
  | move33
  | move44

/-- Exact simplex-count delta vector for each of the five 4D CDT ergodic move pairs. -/
def moveDelta4D : ErgodicMove4D → SimplicialCounts4D
  | .move28 => ⟨1, 4, 2, 6, 8, 3, 12, 6, 0⟩
  | .move46 => ⟨0, 1, 0, 2, 2, 1, 4, 2, 0⟩
  | .move24 => ⟨0, 0, 1, 0, 4, 0, 5, 0, 2⟩
  | .move33 => ⟨0, 0, 0, 0, 0, 0, 0, 0, 0⟩
  | .move44 => ⟨0, 0, 0, 0, 0, 0, 0, 0, 0⟩

/-- Linear topological combination `N_{41} - 6 N_0` invariant under `(2,8)`, `(2,4)`, `(3,3)`,
    and `(4,4)` and shifted exclusively by `(4,6)`. -/
def fourOneVertexExcess (c : SimplicialCounts4D) : ℝ :=
  c.n41 - 6 * c.n0

/-- Asymmetric Metropolis-Hastings acceptance probability
    `min(1, (w_j q_{j i}) / (w_i q_{i j}))` when `q_{i j} != 0`, and `0` otherwise. -/
noncomputable def asymmetricAcceptance {n : ℕ}
    (w : Fin n → ℝ) (q : Fin n → Fin n → ℝ) (i j : Fin n) : ℝ :=
  if q i j = 0 then 0 else min 1 ((w j * q j i) / (w i * q i j))

/-- Finite-state asymmetric Metropolis-Hastings Markov transition matrix `P_{i j}`. -/
noncomputable def asymmetricTransition {n : ℕ}
    (w : Fin n → ℝ) (q : Fin n → Fin n → ℝ) (i j : Fin n) : ℝ :=
  if i = j then
    1 - ∑ k ∈ Finset.univ.erase i, q i k * asymmetricAcceptance w q i k
  else
    q i j * asymmetricAcceptance w q i j

-- [helper]
private theorem asymmetricAcceptance_bounds {n : ℕ}
    (w : Fin n → ℝ) (q : Fin n → Fin n → ℝ)
    (hw : ∀ i, 0 < w i) (hq0 : ∀ i j, 0 ≤ q i j) (i j : Fin n) :
    0 ≤ asymmetricAcceptance w q i j ∧ asymmetricAcceptance w q i j ≤ 1 := by
  unfold asymmetricAcceptance
  split_ifs with hq
  · exact ⟨le_rfl, by norm_num⟩
  · constructor
    · refine le_min (by norm_num) ?_
      exact div_nonneg (mul_nonneg (le_of_lt (hw j)) (hq0 j i))
        (mul_nonneg (le_of_lt (hw i)) (hq0 i j))
    · exact min_le_left _ _

-- [helper]
private theorem asymmetricTransition_offdiag_flux {n : ℕ}
    (w : Fin n → ℝ) (q : Fin n → Fin n → ℝ)
    (hw : ∀ i, 0 < w i) (hq0 : ∀ i j, 0 ≤ q i j)
    (hsupp : ∀ i j, q i j = 0 ↔ q j i = 0) {i j : Fin n} (hij : i ≠ j) :
    w i * asymmetricTransition w q i j = min (w i * q i j) (w j * q j i) := by
  unfold asymmetricTransition asymmetricAcceptance
  simp only [hij, ↓reduceIte]
  by_cases hq : q i j = 0
  · have hq' : q j i = 0 := (hsupp i j).mp hq
    simp [hq, hq']
  · simp only [hq, ↓reduceIte]
    have hq_pos : 0 < q i j := lt_of_le_of_ne (hq0 i j) (Ne.symm hq)
    have hwiq_pos : 0 < w i * q i j := mul_pos (hw i) hq_pos
    have hmul : w i * (q i j * min 1 ((w j * q j i) / (w i * q i j))) =
        (w i * q i j) * min 1 ((w j * q j i) / (w i * q i j)) := by ring
    rw [hmul, mul_min_of_nonneg _ _ (le_of_lt hwiq_pos), mul_one,
      mul_div_cancel₀ _ (ne_of_gt hwiq_pos)]

-- [helper]
private theorem asymmetricTransition_row_sum {n : ℕ}
    (w : Fin n → ℝ) (q : Fin n → Fin n → ℝ) (i : Fin n) :
    ∑ j : Fin n, asymmetricTransition w q i j = 1 := by
  rw [← Finset.add_sum_erase Finset.univ (fun j => asymmetricTransition w q i j) (Finset.mem_univ i)]
  have hdiag : asymmetricTransition w q i i =
      1 - ∑ k ∈ Finset.univ.erase i, q i k * asymmetricAcceptance w q i k := by
    unfold asymmetricTransition
    simp
  have hoff : ∑ j ∈ Finset.univ.erase i, asymmetricTransition w q i j =
      ∑ k ∈ Finset.univ.erase i, q i k * asymmetricAcceptance w q i k := by
    refine Finset.sum_congr rfl ?_
    intro j hj
    have hij : i ≠ j := Ne.symm (Finset.ne_of_mem_erase hj)
    unfold asymmetricTransition
    simp only [hij, ↓reduceIte]
  rw [hdiag, hoff]
  ring

/-- **Theorem 2 (4D CDT Ergodic Moves and Finite-State Asymmetric Detailed Balance):**
    1. Every move `(2,8), (4,6), (2,4), (3,3), (4,4)` and every real multiple `s` (including both
       forward `s = 1` and inverse `s = -1`) preserves all six simplicial closure relations and
       `chi_4 = 0`.
    2. Moves `(2,8), (2,4), (3,3), (4,4)` leave `N_{41} - 6 N_0` strictly invariant, whereas
       `(4,6)` shifts `N_{41} - 6 N_0` by `+2 s`, and `(2,8), (4,6), (2,4)` generate every
       even-parity `(N_0, 2 a, 2 b)` triple exactly.
    3. For every positive Boltzmann weight `w` and row-stochastic symmetric-support proposal `q`,
       `asymmetricTransition w q` is entrywise nonnegative, row-stochastic, satisfies the exact
       off-diagonal flux identity `w_i P_{i j} = min(w_i q_{i j}, w_j q_{j i})`, exact detailed
       balance `w_i P_{i j} = w_j P_{j i}`, and exact stationarity `sum_i w_i P_{i j} = w_j`,
       witnessed concretely on an asymmetric 2-state chain. -/
theorem thm_cdt4d_ergodic_moves_and_detailed_balance_stationarity :
    (∀ (c : SimplicialCounts4D) (m : ErgodicMove4D) (s : ℝ),
      satisfiesSimplicialClosure4D c →
      satisfiesSimplicialClosure4D (shiftCounts4D c (moveDelta4D m) s) ∧
      alternatingFaceSum4D (shiftCounts4D c (moveDelta4D m) s) = 0) ∧
    (∀ (c : SimplicialCounts4D) (s : ℝ),
      fourOneVertexExcess (shiftCounts4D c (moveDelta4D .move28) s) = fourOneVertexExcess c ∧
      fourOneVertexExcess (shiftCounts4D c (moveDelta4D .move24) s) = fourOneVertexExcess c ∧
      fourOneVertexExcess (shiftCounts4D c (moveDelta4D .move33) s) = fourOneVertexExcess c ∧
      fourOneVertexExcess (shiftCounts4D c (moveDelta4D .move44) s) = fourOneVertexExcess c ∧
      fourOneVertexExcess (shiftCounts4D c (moveDelta4D .move46) s) =
        fourOneVertexExcess c + 2 * s) ∧
    (∀ (n0 a b : ℤ),
      let c0 : SimplicialCounts4D := ⟨0, 0, 0, 0, 0, 0, 0, 0, 0⟩
      let c1 := shiftCounts4D c0 (moveDelta4D .move28) (n0 : ℝ)
      let c2 := shiftCounts4D c1 (moveDelta4D .move46) ((a - 3 * n0 : ℤ) : ℝ)
      let c3 := shiftCounts4D c2 (moveDelta4D .move24) (b : ℝ)
      c3.n0 = (n0 : ℝ) ∧ c3.n41 = (2 * a : ℝ) ∧ c3.n32 = (2 * b : ℝ) ∧
        satisfiesSimplicialClosure4D c3) ∧
    (∀ {n : ℕ} (w : Fin n → ℝ) (q : Fin n → Fin n → ℝ),
      (∀ i, 0 < w i) → (∀ i j, 0 ≤ q i j) →
      (∀ i j, q i j = 0 ↔ q j i = 0) →
      (∀ i, ∑ j : Fin n, q i j = 1) →
      (∀ i j, 0 ≤ asymmetricTransition w q i j) ∧
      (∀ i, ∑ j : Fin n, asymmetricTransition w q i j = 1) ∧
      (∀ i j, i ≠ j → w i * asymmetricTransition w q i j = min (w i * q i j) (w j * q j i)) ∧
      (∀ i j, w i * asymmetricTransition w q i j = w j * asymmetricTransition w q j i) ∧
      (∀ j, ∑ i : Fin n, w i * asymmetricTransition w q i j = w j)) ∧
    (let w2 : Fin 2 → ℝ := ![1, 3]
     let q2 : Fin 2 → Fin 2 → ℝ := ![![1 / 2, 1 / 2], ![1 / 3, 2 / 3]]
     asymmetricAcceptance w2 q2 0 1 = 1 ∧
     asymmetricAcceptance w2 q2 1 0 = 1 / 2 ∧
     asymmetricTransition w2 q2 0 1 = 1 / 2 ∧
     asymmetricTransition w2 q2 1 0 = 1 / 6) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro c m s hc
    rcases hc with ⟨h3SL, h3TL, h2SL, h2TL, h1SL, h1TL⟩
    unfold satisfiesSimplicialClosure4D alternatingFaceSum4D shiftCounts4D moveDelta4D
    cases m <;>
    · dsimp only
      refine ⟨⟨by linarith, by linarith, by linarith, by linarith, by linarith, by linarith⟩,
        by linarith⟩
  · intro c s
    refine ⟨?_, ?_, ?_, ?_, ?_⟩ <;>
    · unfold fourOneVertexExcess shiftCounts4D moveDelta4D
      dsimp only
      ring
  · intro n0 a b
    dsimp only
    unfold shiftCounts4D moveDelta4D satisfiesSimplicialClosure4D
    dsimp only
    push_cast
    refine ⟨by ring, by ring, by ring, ⟨by ring, by ring, by ring, by ring, by ring, by ring⟩⟩
  · intro n w q hw hq0 hsupp hrow
    have hflux : ∀ i j, i ≠ j →
        w i * asymmetricTransition w q i j = min (w i * q i j) (w j * q j i) :=
      fun i j hij => asymmetricTransition_offdiag_flux w q hw hq0 hsupp hij
    have hdb : ∀ i j, w i * asymmetricTransition w q i j = w j * asymmetricTransition w q j i := by
      intro i j
      by_cases hij : i = j
      · subst hij; rfl
      · rw [hflux i j hij, hflux j i (Ne.symm hij), min_comm]
    refine ⟨?_, fun i => asymmetricTransition_row_sum w q i, hflux, hdb, ?_⟩
    · intro i j
      unfold asymmetricTransition
      split_ifs with hij
      · have hle_q : ∑ k ∈ Finset.univ.erase i, q i k * asymmetricAcceptance w q i k ≤
            ∑ k ∈ Finset.univ.erase i, q i k := by
          refine Finset.sum_le_sum ?_
          intro k _
          have hb := asymmetricAcceptance_bounds w q hw hq0 i k
          nlinarith [hq0 i k, hb.2]
        have hsub : ∑ k ∈ Finset.univ.erase i, q i k ≤ ∑ k : Fin n, q i k :=
          Finset.sum_le_univ_sum_of_nonneg (fun k => hq0 i k)
        linarith [hrow i]
      · exact mul_nonneg (hq0 i j) (asymmetricAcceptance_bounds w q hw hq0 i j).1
    · intro j
      calc
        ∑ i : Fin n, w i * asymmetricTransition w q i j
            = ∑ i : Fin n, w j * asymmetricTransition w q j i :=
          Finset.sum_congr rfl (fun i _ => hdb i j)
        _ = w j * ∑ i : Fin n, asymmetricTransition w q j i := by
          rw [← Finset.mul_sum]
        _ = w j := by
          rw [asymmetricTransition_row_sum w q j, mul_one]
  · dsimp only
    refine ⟨?_, ?_, ?_, ?_⟩
    · unfold asymmetricAcceptance
      norm_num
    · unfold asymmetricAcceptance
      norm_num
    · unfold asymmetricTransition asymmetricAcceptance
      norm_num
    · unfold asymmetricTransition asymmetricAcceptance
      norm_num

/-! ## Section 3: Minisuperspace `S^4` Volume Profile, Exact Integral, and 24-Cell Seed -/

/-- Peak spatial 3-volume amplitude `A = (3 V_4) / (4 s_0)` of the `S^4` minisuperspace profile. -/
noncomputable def sphere4Amplitude (v4 s0 : ℝ) : ℝ :=
  (3 * v4) / (4 * s0)

/-- `S^4` minisuperspace spatial-volume profile `v(t) = A cos^3(t / s_0)`. -/
noncomputable def sphere4VolumeProfile (v4 s0 t : ℝ) : ℝ :=
  sphere4Amplitude v4 s0 * (Real.cos (t / s0)) ^ 3

/-- Analytical time derivative `v'(t) = -(3 A / s_0) cos^2(t / s_0) sin(t / s_0)`. -/
noncomputable def sphere4VolumeDeriv (v4 s0 t : ℝ) : ℝ :=
  -(3 * sphere4Amplitude v4 s0 / s0) * (Real.cos (t / s0)) ^ 2 * Real.sin (t / s0)

/-- Canonical momentum `p(t) = v'(t) / (2 c_1 v(t))` of the CDT effective minisuperspace action. -/
noncomputable def minisuperspaceMomentum (c1 v4 s0 t : ℝ) : ℝ :=
  sphere4VolumeDeriv v4 s0 t / (2 * c1 * sphere4VolumeProfile v4 s0 t)

/-- Euler-Lagrange right-hand side `∂L / ∂v = -(v')^2 / (4 c_1 v^2) + (c_2 / 3) v^(-2/3) - lam`. -/
noncomputable def minisuperspaceForce (c1 c2 lam v vp : ℝ) : ℝ :=
  -(vp ^ 2) / (4 * c1 * v ^ 2) + (c2 / 3) * v ^ (-(2 / 3 : ℝ)) - lam

/-- 3D spatial slice triangulation counts `(V, E, F, T)`. -/
structure SpatialSliceCounts3D where
  v : ℝ
  e : ℝ
  f : ℝ
  t : ℝ

/-- 3D spatial Euler characteristic `V - E + F - T`. -/
def spatialAlternatingSum3D (s : SpatialSliceCounts3D) : ℝ :=
  s.v - s.e + s.f - s.t

/-- Closed 3-manifold `S^3` simplicial closure relations `F = 2 T` and `E = V + T`. -/
def isClosedSpatialS3Counts (s : SpatialSliceCounts3D) : Prop :=
  s.f = 2 * s.t ∧ s.e = s.v + s.t

/-- Triangulated 24-cell `S^3` boundary (`24` vertices, `96 + 24 = 120` edges,
    `96 + 96 = 192` triangles, `24 * 4 = 96` tetrahedra). -/
def seed24Cell3D : SpatialSliceCounts3D where
  v := 24
  e := 120
  f := 192
  t := 96

/-- Simplicial 16-cell `S^3` boundary control (`8` vertices, `24` edges, `32` triangles, `16` tetrahedra). -/
def seed16Cell3D : SpatialSliceCounts3D where
  v := 8
  e := 24
  f := 32
  t := 16

/-- Boundary of a single tetrahedron (`S^2`, `T = 0`, `chi = 2`), serving as a non-zero 3D Euler witness. -/
def twoSphereBoundary3D : SpatialSliceCounts3D where
  v := 4
  e := 6
  f := 4
  t := 0

/-- Periodic `tSlices`-slab staircase causal prism lift of a spatial triangulation `(V, E, F, T)`
    into a 4D causal triangulation (`2 T` of `(4,1)/(1,4)` and `2 T` of `(3,2)/(2,3)` per slab),
    using all four spatial face counts `(s.v, s.e, s.f, s.t)`. -/
def causalPrismLift4D (s : SpatialSliceCounts3D) (tSlices : ℝ) : SimplicialCounts4D where
  n0 := s.v * tSlices
  n1SL := s.e * tSlices
  n1TL := (s.v + s.e) * tSlices
  n2SL := s.f * tSlices
  n2TL := (2 * s.e + 2 * s.f) * tSlices
  n3SL := s.t * tSlices
  n3TL := (3 * s.f + 3 * s.t) * tSlices
  n41 := 2 * s.t * tSlices
  n32 := 2 * s.t * tSlices

-- [helper]
private theorem hasDerivAt_sphere4VolumeProfile (v4 s0 t : ℝ) :
    HasDerivAt (sphere4VolumeProfile v4 s0) (sphere4VolumeDeriv v4 s0 t) t := by
  unfold sphere4VolumeProfile sphere4VolumeDeriv
  have hdiv : HasDerivAt (fun x : ℝ => x / s0) (1 / s0) t :=
    (hasDerivAt_id t).div_const s0
  have hcos : HasDerivAt (fun x : ℝ => Real.cos (x / s0)) (-Real.sin (t / s0) * (1 / s0)) t :=
    hdiv.cos
  have hpow : HasDerivAt (fun x : ℝ => (Real.cos (x / s0)) ^ 3)
      (3 * (Real.cos (t / s0)) ^ 2 * (-Real.sin (t / s0) * (1 / s0))) t := by
    have h := hcos.fun_pow 3
    convert h using 1
  have hmul := hpow.const_mul (sphere4Amplitude v4 s0)
  convert hmul using 1
  ring

-- [helper]
private theorem hasDerivAt_minisuperspaceMomentum_closed
    (c1 v4 s0 t : ℝ) (hv4 : 0 < v4) (hs0 : 0 < s0) (hc1 : 0 < c1)
    (hcos : 0 < Real.cos (t / s0)) :
    HasDerivAt (minisuperspaceMomentum c1 v4 s0)
      (-(3 / (2 * c1 * s0 ^ 2)) / (Real.cos (t / s0)) ^ 2) t := by
  have hA : 0 < sphere4Amplitude v4 s0 := by
    unfold sphere4Amplitude
    positivity
  have hne_s0 : s0 ≠ 0 := ne_of_gt hs0
  have hne_c1 : c1 ≠ 0 := ne_of_gt hc1
  have hne_A : sphere4Amplitude v4 s0 ≠ 0 := ne_of_gt hA
  have hne_cos : Real.cos (t / s0) ≠ 0 := ne_of_gt hcos
  have hopen : IsOpen {x : ℝ | 0 < Real.cos (x / s0)} :=
    isOpen_lt continuous_const (Real.continuous_cos.comp (continuous_id.div_const s0))
  have hev : ∀ᶠ x in nhds t,
      minisuperspaceMomentum c1 v4 s0 x =
        -(3 / (2 * c1 * s0)) * (Real.sin (x / s0) / Real.cos (x / s0)) := by
    filter_upwards [hopen.mem_nhds hcos] with x hx
    have hx_ne : Real.cos (x / s0) ≠ 0 := ne_of_gt hx
    unfold minisuperspaceMomentum sphere4VolumeDeriv sphere4VolumeProfile
    field_simp [hne_s0, hne_c1, hne_A, hx_ne]
  have hdiv_arg : HasDerivAt (fun x : ℝ => x / s0) (1 / s0) t :=
    (hasDerivAt_id t).div_const s0
  have hsin : HasDerivAt (fun x : ℝ => Real.sin (x / s0)) (Real.cos (t / s0) * (1 / s0)) t :=
    hdiv_arg.sin
  have hcos_d : HasDerivAt (fun x : ℝ => Real.cos (x / s0)) (-Real.sin (t / s0) * (1 / s0)) t :=
    hdiv_arg.cos
  have htan : HasDerivAt (fun x : ℝ => Real.sin (x / s0) / Real.cos (x / s0))
      (1 / (s0 * (Real.cos (t / s0)) ^ 2)) t := by
    have hq := hsin.div hcos_d hne_cos
    convert hq using 1
    have hpyth := Real.sin_sq_add_cos_sq (t / s0)
    field_simp [hne_s0, hne_cos]
    nlinarith
  have hscaled : HasDerivAt
      (fun x : ℝ => -(3 / (2 * c1 * s0)) * (Real.sin (x / s0) / Real.cos (x / s0)))
      (-(3 / (2 * c1 * s0 ^ 2)) / (Real.cos (t / s0)) ^ 2) t := by
    have h := htan.const_mul (-(3 / (2 * c1 * s0)))
    convert h using 1
    field_simp [hne_c1, hne_s0, hne_cos]
  exact hscaled.congr_of_eventuallyEq hev

-- [helper]
private theorem minisuperspaceForce_eq_on_s4
    (c1 c2 lam v4 s0 t : ℝ) (hv4 : 0 < v4) (hs0 : 0 < s0) (hc1 : 0 < c1)
    (hcos : 0 < Real.cos (t / s0))
    (hc2 : c2 = (9 / (4 * c1 * s0 ^ 2)) * (sphere4Amplitude v4 s0) ^ (2 / 3 : ℝ))
    (hlam : lam = 9 / (4 * c1 * s0 ^ 2)) :
    minisuperspaceForce c1 c2 lam (sphere4VolumeProfile v4 s0 t) (sphere4VolumeDeriv v4 s0 t) =
      -(3 / (2 * c1 * s0 ^ 2)) / (Real.cos (t / s0)) ^ 2 := by
  set A : ℝ := sphere4Amplitude v4 s0
  set c : ℝ := Real.cos (t / s0)
  set s : ℝ := Real.sin (t / s0)
  have hA : 0 < A := by
    unfold A sphere4Amplitude
    positivity
  have hne_A : A ≠ 0 := ne_of_gt hA
  have hne_c : c ≠ 0 := ne_of_gt hcos
  have hne_c1 : c1 ≠ 0 := ne_of_gt hc1
  have hne_s0 : s0 ≠ 0 := ne_of_gt hs0
  have hc3_pos : 0 < c ^ 3 := pow_pos hcos 3
  have hrpow : (A * c ^ 3) ^ (-(2 / 3 : ℝ)) = A ^ (-(2 / 3 : ℝ)) / c ^ 2 := by
    rw [Real.mul_rpow (le_of_lt hA) (le_of_lt hc3_pos)]
    have hc_pow : (c ^ (3 : ℕ)) ^ (-(2 / 3 : ℝ)) = (c ^ 2)⁻¹ := by
      rw [← Real.rpow_natCast c 3, ← Real.rpow_mul (le_of_lt hcos)]
      have hexp : ((3 : ℕ) : ℝ) * -(2 / 3 : ℝ) = -(2 : ℝ) := by norm_num
      rw [hexp, Real.rpow_neg (le_of_lt hcos), Real.rpow_two]
    rw [hc_pow]
    ring
  have hA_cancel : A ^ (2 / 3 : ℝ) * A ^ (-(2 / 3 : ℝ)) = 1 := by
    rw [← Real.rpow_add hA]
    norm_num
  have hpyth : s ^ 2 + c ^ 2 = 1 := Real.sin_sq_add_cos_sq (t / s0)
  unfold minisuperspaceForce
  change -((-(3 * A / s0) * c ^ 2 * s) ^ 2) / (4 * c1 * (A * c ^ 3) ^ 2) +
      (c2 / 3) * (A * c ^ 3) ^ (-(2 / 3 : ℝ)) - lam =
    -(3 / (2 * c1 * s0 ^ 2)) / c ^ 2
  rw [hrpow, hc2, hlam]
  have hterm2 : ((9 / (4 * c1 * s0 ^ 2)) * A ^ (2 / 3 : ℝ) / 3) * (A ^ (-(2 / 3 : ℝ)) / c ^ 2) =
      (3 / (4 * c1 * s0 ^ 2)) / c ^ 2 := by
    have hre : ((9 / (4 * c1 * s0 ^ 2)) * A ^ (2 / 3 : ℝ) / 3) * (A ^ (-(2 / 3 : ℝ)) / c ^ 2) =
        ((9 / (4 * c1 * s0 ^ 2)) / 3 / c ^ 2) * (A ^ (2 / 3 : ℝ) * A ^ (-(2 / 3 : ℝ))) := by
      ring
    rw [hre, hA_cancel]
    ring
  rw [hterm2]
  field_simp [hne_A, hne_c, hne_c1, hne_s0]
  nlinarith

-- [helper]
private theorem integral_cos_cube_half_pi :
    ∫ u in (-Real.pi / 2)..(Real.pi / 2), (Real.cos u) ^ 3 = 4 / 3 := by
  have hderiv : ∀ x ∈ Set.uIcc (-Real.pi / 2) (Real.pi / 2),
      HasDerivAt (fun u : ℝ => Real.sin u - (Real.sin u) ^ 3 / 3) ((Real.cos x) ^ 3) x := by
    intro x _
    have hs := Real.hasDerivAt_sin x
    have hs3 : HasDerivAt (fun u : ℝ => (Real.sin u) ^ 3 / 3)
        ((Real.sin x) ^ 2 * Real.cos x) x := by
      have h := (hs.fun_pow 3).div_const 3
      convert h using 1
      ring
    have hsub := hs.sub hs3
    convert hsub using 1
    have hcos2 : (Real.cos x) ^ 2 = 1 - (Real.sin x) ^ 2 := by
      linarith [Real.sin_sq_add_cos_sq x]
    calc
      (Real.cos x) ^ 3 = Real.cos x * (Real.cos x) ^ 2 := by ring
      _ = Real.cos x * (1 - (Real.sin x) ^ 2) := by rw [hcos2]
      _ = Real.cos x - (Real.sin x) ^ 2 * Real.cos x := by ring
  have hint : IntervalIntegrable (fun u : ℝ => (Real.cos u) ^ 3) MeasureTheory.volume
      (-Real.pi / 2) (Real.pi / 2) :=
    (Real.continuous_cos.pow 3).intervalIntegrable _ _
  rw [intervalIntegral.integral_eq_sub_of_hasDerivAt hderiv hint]
  have hneg : -Real.pi / 2 = -(Real.pi / 2) := by ring
  rw [hneg, Real.sin_neg, Real.sin_pi_div_two]
  norm_num

-- [helper]
private theorem integral_sphere4VolumeProfile (v4 s0 : ℝ) (hs0 : 0 < s0) :
    ∫ t in (-(Real.pi * s0 / 2))..(Real.pi * s0 / 2), sphere4VolumeProfile v4 s0 t = v4 := by
  have hne_s0 : s0 ≠ 0 := ne_of_gt hs0
  have hderiv : ∀ x ∈ Set.uIcc (-(Real.pi * s0 / 2)) (Real.pi * s0 / 2),
      HasDerivAt
        (fun t : ℝ => sphere4Amplitude v4 s0 * s0 *
          (Real.sin (t / s0) - (Real.sin (t / s0)) ^ 3 / 3))
        (sphere4VolumeProfile v4 s0 x) x := by
    intro x _
    have hdiv : HasDerivAt (fun t : ℝ => t / s0) (1 / s0) x :=
      (hasDerivAt_id x).div_const s0
    have hs : HasDerivAt (fun t : ℝ => Real.sin (t / s0)) (Real.cos (x / s0) * (1 / s0)) x :=
      hdiv.sin
    have hs3 : HasDerivAt (fun t : ℝ => (Real.sin (t / s0)) ^ 3 / 3)
        ((Real.sin (x / s0)) ^ 2 * Real.cos (x / s0) * (1 / s0)) x := by
      have h := (hs.fun_pow 3).div_const 3
      convert h using 1
      ring
    have hmul := (hs.sub hs3).const_mul (sphere4Amplitude v4 s0 * s0)
    convert hmul using 1
    unfold sphere4VolumeProfile
    have hcos2 : (Real.cos (x / s0)) ^ 2 = 1 - (Real.sin (x / s0)) ^ 2 := by
      linarith [Real.sin_sq_add_cos_sq (x / s0)]
    have hcube : (Real.cos (x / s0)) ^ 3 =
        Real.cos (x / s0) * (1 - (Real.sin (x / s0)) ^ 2) := by
      calc
        (Real.cos (x / s0)) ^ 3 = Real.cos (x / s0) * (Real.cos (x / s0)) ^ 2 := by ring
        _ = Real.cos (x / s0) * (1 - (Real.sin (x / s0)) ^ 2) := by rw [hcos2]
    rw [hcube]
    field_simp [hne_s0]
  have hint : IntervalIntegrable (sphere4VolumeProfile v4 s0) MeasureTheory.volume
      (-(Real.pi * s0 / 2)) (Real.pi * s0 / 2) :=
    (continuous_const.mul ((Real.continuous_cos.comp (continuous_id.div_const s0)).pow 3)).intervalIntegrable _ _
  rw [intervalIntegral.integral_eq_sub_of_hasDerivAt hderiv hint]
  have harg_pos : Real.pi * s0 / 2 / s0 = Real.pi / 2 := by field_simp [hne_s0]
  have harg_neg : -(Real.pi * s0 / 2) / s0 = -(Real.pi / 2) := by field_simp [hne_s0]
  rw [harg_pos, harg_neg, Real.sin_neg, Real.sin_pi_div_two]
  unfold sphere4Amplitude
  field_simp [hne_s0]
  ring

/-- **Theorem 3 (`S^4` Minisuperspace Volume Profile and 24-Cell / 16-Cell Causal Prism Seeds):**
    1. On `(-pi s_0 / 2, pi s_0 / 2)`, `v(t) = (3 V_4 / (4 s_0)) cos^3(t / s_0)` has exact
       derivative `v'(t)` and satisfies the exact CDT minisuperspace Euler-Lagrange equation
       `d/dt (v' / (2 c_1 v)) = -(v')^2 / (4 c_1 v^2) + (c_2 / 3) v^(-2/3) - lam` whenever
       `c_2 = (9 / (4 c_1 s_0^2)) A^(2/3)` and `lam = 9 / (4 c_1 s_0^2)`.
    2. Exact normalization integrals:
       `int_{-pi/2}^{pi/2} cos^3 u du = 4 / 3` and
       `int_{-pi s_0 / 2}^{pi s_0 / 2} v(t) dt = V_4`.
    3. Every closed `S^3` spatial triangulation (`F = 2 T, E = V + T`) has `chi_3 = 0` (contrasted
       with `chi(S^2) = 2`) and lifts across any `tSlices` slabs into a 4D causal triangulation
       satisfying all six simplicial closure relations and `chi_4 = 0`, whereas the non-closed
       `S^2` boundary `(4, 6, 4, 0)` fails 4D closure after lifting for every `tSlices != 0`. Both
       the triangulated 24-cell boundary `(24, 120, 192, 96)` (`N_0 = 24 T, N_{41} = N_{32} = 192 T`)
       and the 16-cell control `(8, 24, 32, 16)` (`N_0 = 8 T, N_{41} = N_{32} = 32 T`) are
       certified seeds. -/
theorem thm_cdt4d_s4_minisuperspace_profile_and_24cell_seed :
    (∀ (c1 c2 lam v4 s0 t : ℝ),
      0 < v4 → 0 < s0 → 0 < c1 →
      -(Real.pi * s0 / 2) < t → t < Real.pi * s0 / 2 →
      c2 = (9 / (4 * c1 * s0 ^ 2)) * (sphere4Amplitude v4 s0) ^ (2 / 3 : ℝ) →
      lam = 9 / (4 * c1 * s0 ^ 2) →
      HasDerivAt (sphere4VolumeProfile v4 s0) (sphere4VolumeDeriv v4 s0 t) t ∧
      HasDerivAt (minisuperspaceMomentum c1 v4 s0)
        (minisuperspaceForce c1 c2 lam (sphere4VolumeProfile v4 s0 t)
          (sphere4VolumeDeriv v4 s0 t)) t) ∧
    (∫ u in (-Real.pi / 2)..(Real.pi / 2), (Real.cos u) ^ 3 = 4 / 3) ∧
    (∀ v4 s0 : ℝ, 0 < s0 →
      ∫ t in (-(Real.pi * s0 / 2))..(Real.pi * s0 / 2), sphere4VolumeProfile v4 s0 t = v4) ∧
    (∀ s : SpatialSliceCounts3D, isClosedSpatialS3Counts s → spatialAlternatingSum3D s = 0) ∧
    spatialAlternatingSum3D twoSphereBoundary3D = 2 ∧
    (∀ (s : SpatialSliceCounts3D) (tSlices : ℝ),
      isClosedSpatialS3Counts s →
      satisfiesSimplicialClosure4D (causalPrismLift4D s tSlices) ∧
      alternatingFaceSum4D (causalPrismLift4D s tSlices) = 0) ∧
    (∀ tSlices : ℝ, tSlices ≠ 0 →
      ¬ satisfiesSimplicialClosure4D (causalPrismLift4D twoSphereBoundary3D tSlices)) ∧
    (isClosedSpatialS3Counts seed24Cell3D ∧ isClosedSpatialS3Counts seed16Cell3D ∧
      ∀ tSlices : ℝ,
        (causalPrismLift4D seed24Cell3D tSlices).n0 = 24 * tSlices ∧
        (causalPrismLift4D seed24Cell3D tSlices).n41 = 192 * tSlices ∧
        (causalPrismLift4D seed24Cell3D tSlices).n32 = 192 * tSlices ∧
        (causalPrismLift4D seed16Cell3D tSlices).n0 = 8 * tSlices ∧
        (causalPrismLift4D seed16Cell3D tSlices).n41 = 32 * tSlices ∧
        (causalPrismLift4D seed16Cell3D tSlices).n32 = 32 * tSlices) := by
  refine ⟨?_, integral_cos_cube_half_pi, fun v4 s0 hs0 => integral_sphere4VolumeProfile v4 s0 hs0,
    ?_, ?_, ?_, ?_, ?_⟩
  · intro c1 c2 lam v4 s0 t hv4 hs0 hc1 ht_lo ht_hi hc2 hlam
    have harg_lo : -(Real.pi / 2) < t / s0 := by
      rw [lt_div_iff₀ hs0]
      linarith
    have harg_hi : t / s0 < Real.pi / 2 := by
      rw [div_lt_iff₀ hs0]
      linarith
    have hcos : 0 < Real.cos (t / s0) := Real.cos_pos_of_mem_Ioo ⟨harg_lo, harg_hi⟩
    refine ⟨hasDerivAt_sphere4VolumeProfile v4 s0 t, ?_⟩
    rw [minisuperspaceForce_eq_on_s4 c1 c2 lam v4 s0 t hv4 hs0 hc1 hcos hc2 hlam]
    exact hasDerivAt_minisuperspaceMomentum_closed c1 v4 s0 t hv4 hs0 hc1 hcos
  · intro s hs
    rcases hs with ⟨hf, he⟩
    unfold spatialAlternatingSum3D
    linarith
  · unfold spatialAlternatingSum3D twoSphereBoundary3D
    norm_num
  · intro s tSlices hs
    rcases hs with ⟨hf, he⟩
    unfold satisfiesSimplicialClosure4D alternatingFaceSum4D causalPrismLift4D
    dsimp only
    rw [hf, he]
    refine ⟨⟨by ring, by ring, by ring, by ring, by ring, by ring⟩, by ring⟩
  · intro tSlices ht hclose
    rcases hclose with ⟨_, _, h2SL, _, _, _⟩
    unfold causalPrismLift4D twoSphereBoundary3D at h2SL
    dsimp only at h2SL
    exact ht (by linarith)
  · refine ⟨?_, ?_, ?_⟩
    · unfold isClosedSpatialS3Counts seed24Cell3D; norm_num
    · unfold isClosedSpatialS3Counts seed16Cell3D; norm_num
    · intro tSlices
      unfold causalPrismLift4D seed24Cell3D seed16Cell3D
      dsimp only
      refine ⟨by ring, by ring, by ring, by ring, by ring, by ring⟩

/-! ## Section 4: Fourth-Order Cumulant Scaling Dichotomy, Non-Vacuity, and Scope Boundary -/

/-- Second moment `m_2(p) = p mu_1^2 + (1 - p) mu_2^2` of a two-peak bimodal distribution. -/
def bimodalSecondMoment (mu1 mu2 p : ℝ) : ℝ :=
  p * mu1 ^ 2 + (1 - p) * mu2 ^ 2

/-- Fourth moment `m_4(p) = p mu_1^4 + (1 - p) mu_2^4` of a two-peak bimodal distribution. -/
def bimodalFourthMoment (mu1 mu2 p : ℝ) : ℝ :=
  p * mu1 ^ 4 + (1 - p) * mu2 ^ 4

/-- Fourth-order cumulant `B_4 = 1 - m_4 / (3 m_2^2)` for positive second moment `m_2`. -/
noncomputable def fourthOrderCumulant (m2 m4 : ℝ) : ℝ :=
  1 - m4 / (3 * m2 ^ 2)

/-- Two-peak bimodal fourth-order cumulant `B_4(p)`. -/
noncomputable def bimodalCumulant (mu1 mu2 p : ℝ) : ℝ :=
  fourthOrderCumulant (bimodalSecondMoment mu1 mu2 p) (bimodalFourthMoment mu1 mu2 p)

/-- Optimal bimodal mixing weight `p* = mu_2^2 / (mu_1^2 + mu_2^2)` minimizing `B_4(p)`. -/
noncomputable def bimodalDipWeight (mu1 mu2 : ℝ) : ℝ :=
  mu2 ^ 2 / (mu1 ^ 2 + mu2 ^ 2)

/-- Exact variance `m_2(p) - m_1(p)^2` of the two-peak bimodal distribution. -/
def bimodalVariance (mu1 mu2 p : ℝ) : ℝ :=
  (p * mu1 ^ 2 + (1 - p) * mu2 ^ 2) - (p * mu1 + (1 - p) * mu2) ^ 2

/-- Finite-volume susceptibility `chi(V, p) = V * Var(p)` for a two-peak order parameter. -/
def bimodalSusceptibility (vol mu1 mu2 p : ℝ) : ℝ :=
  vol * bimodalVariance mu1 mu2 p

/-- Unimodal Gaussian second moment `m_2 = mu^2 + sigma^2`. -/
def unimodalSecondMoment (mu sigma : ℝ) : ℝ :=
  mu ^ 2 + sigma ^ 2

/-- Unimodal Gaussian fourth moment `m_4 = mu^4 + 6 mu^2 sigma^2 + 3 sigma^4`. -/
def unimodalFourthMoment (mu sigma : ℝ) : ℝ :=
  mu ^ 4 + 6 * mu ^ 2 * sigma ^ 2 + 3 * sigma ^ 4

/-- Unimodal Gaussian fourth-order cumulant `B_4^{Gauss}(mu, sigma)`. -/
noncomputable def unimodalCumulant (mu sigma : ℝ) : ℝ :=
  fourthOrderCumulant (unimodalSecondMoment mu sigma) (unimodalFourthMoment mu sigma)

-- [helper]
private theorem bimodalCumulant_at_dipWeight (mu1 mu2 : ℝ) (h1 : 0 < mu1) (h2 : mu1 < mu2) :
    0 < bimodalDipWeight mu1 mu2 ∧ bimodalDipWeight mu1 mu2 < 1 ∧
    bimodalCumulant mu1 mu2 (bimodalDipWeight mu1 mu2) =
      2 / 3 - (1 / 3 : ℝ) * ((mu1 ^ 2 - mu2 ^ 2) / (2 * mu1 * mu2)) ^ 2 ∧
    bimodalCumulant mu1 mu2 (bimodalDipWeight mu1 mu2) < 2 / 3 := by
  have h2_pos : 0 < mu2 := lt_trans h1 h2
  have hden_pos : 0 < mu1 ^ 2 + mu2 ^ 2 := by positivity
  have hp_pos : 0 < bimodalDipWeight mu1 mu2 := div_pos (sq_pos_of_pos h2_pos) hden_pos
  have hp_lt_one : bimodalDipWeight mu1 mu2 < 1 := by
    unfold bimodalDipWeight
    rw [div_lt_one hden_pos]
    nlinarith [sq_pos_of_pos h1]
  have hformula : bimodalCumulant mu1 mu2 (bimodalDipWeight mu1 mu2) =
      2 / 3 - (1 / 3 : ℝ) * ((mu1 ^ 2 - mu2 ^ 2) / (2 * mu1 * mu2)) ^ 2 := by
    unfold bimodalCumulant fourthOrderCumulant bimodalSecondMoment bimodalFourthMoment bimodalDipWeight
    have hne1 : mu1 ≠ 0 := ne_of_gt h1
    have hne2 : mu2 ≠ 0 := ne_of_gt h2_pos
    have hne_sum : mu1 ^ 2 + mu2 ^ 2 ≠ 0 := ne_of_gt hden_pos
    field_simp [hne1, hne2, hne_sum]
    ring
  have hdiff_ne : (mu1 ^ 2 - mu2 ^ 2) / (2 * mu1 * mu2) ≠ 0 := by
    have hnum_ne : mu1 ^ 2 - mu2 ^ 2 ≠ 0 := by nlinarith
    have hden_ne : 2 * mu1 * mu2 ≠ 0 := by positivity
    exact div_ne_zero hnum_ne hden_ne
  have hsq_pos : 0 < ((mu1 ^ 2 - mu2 ^ 2) / (2 * mu1 * mu2)) ^ 2 := sq_pos_of_ne_zero hdiff_ne
  exact ⟨hp_pos, hp_lt_one, hformula, by linarith⟩

-- [helper]
private theorem bimodalCumulant_dip_le (mu1 mu2 p : ℝ) (h1 : 0 < mu1) (h2 : mu1 < mu2)
    (hp1 : p ≤ 1) :
    bimodalCumulant mu1 mu2 (bimodalDipWeight mu1 mu2) ≤ bimodalCumulant mu1 mu2 p := by
  have h2_pos : 0 < mu2 := lt_trans h1 h2
  have hm2_pos : 0 < bimodalSecondMoment mu1 mu2 p := by
    unfold bimodalSecondMoment
    have h1m : 0 ≤ 1 - p := by linarith
    have hdiff : 0 ≤ mu2 ^ 2 - mu1 ^ 2 := by nlinarith
    have hprod : 0 ≤ (1 - p) * (mu2 ^ 2 - mu1 ^ 2) := mul_nonneg h1m hdiff
    nlinarith [sq_pos_of_pos h1]
  have hdip := (bimodalCumulant_at_dipWeight mu1 mu2 h1 h2).2.2.1
  rw [hdip]
  unfold bimodalCumulant fourthOrderCumulant
  have hfactor :
      (mu1 ^ 2 + mu2 ^ 2) ^ 2 * (bimodalSecondMoment mu1 mu2 p) ^ 2 -
        4 * mu1 ^ 2 * mu2 ^ 2 * bimodalFourthMoment mu1 mu2 p =
      (mu1 ^ 2 - mu2 ^ 2) ^ 2 * (p * (mu1 ^ 2 + mu2 ^ 2) - mu2 ^ 2) ^ 2 := by
    unfold bimodalSecondMoment bimodalFourthMoment
    ring
  have hnn : 0 ≤ (mu1 ^ 2 + mu2 ^ 2) ^ 2 * (bimodalSecondMoment mu1 mu2 p) ^ 2 -
      4 * mu1 ^ 2 * mu2 ^ 2 * bimodalFourthMoment mu1 mu2 p := by
    rw [hfactor]
    positivity
  have hden_pos : 0 < 3 * (bimodalSecondMoment mu1 mu2 p) ^ 2 * (4 * mu1 ^ 2 * mu2 ^ 2) := by
    positivity
  have hdiff_eq :
      (1 - bimodalFourthMoment mu1 mu2 p / (3 * (bimodalSecondMoment mu1 mu2 p) ^ 2)) -
        (2 / 3 - (1 / 3 : ℝ) * ((mu1 ^ 2 - mu2 ^ 2) / (2 * mu1 * mu2)) ^ 2) =
      ((mu1 ^ 2 + mu2 ^ 2) ^ 2 * (bimodalSecondMoment mu1 mu2 p) ^ 2 -
        4 * mu1 ^ 2 * mu2 ^ 2 * bimodalFourthMoment mu1 mu2 p) /
        (3 * (bimodalSecondMoment mu1 mu2 p) ^ 2 * (4 * mu1 ^ 2 * mu2 ^ 2)) := by
    have hne_m2 : bimodalSecondMoment mu1 mu2 p ≠ 0 := ne_of_gt hm2_pos
    have hne1 : mu1 ≠ 0 := ne_of_gt h1
    have hne2 : mu2 ≠ 0 := ne_of_gt h2_pos
    field_simp [hne_m2, hne1, hne2]
    ring
  have hge : 0 ≤ (1 - bimodalFourthMoment mu1 mu2 p / (3 * (bimodalSecondMoment mu1 mu2 p) ^ 2)) -
      (2 / 3 - (1 / 3 : ℝ) * ((mu1 ^ 2 - mu2 ^ 2) / (2 * mu1 * mu2)) ^ 2) := by
    rw [hdiff_eq]
    exact div_nonneg hnn (le_of_lt hden_pos)
  linarith

-- [helper]
private theorem unimodalCumulant_exact_and_bound (mu sigma : ℝ) (hmu : 0 < mu) :
    unimodalCumulant mu sigma =
      2 / 3 - (2 * sigma ^ 2 * (2 * mu ^ 2 + sigma ^ 2)) / (3 * (mu ^ 2 + sigma ^ 2) ^ 2) ∧
    |unimodalCumulant mu sigma - 2 / 3| ≤ (4 / 3 : ℝ) * (sigma ^ 2 / mu ^ 2) := by
  have hden_pos : 0 < mu ^ 2 + sigma ^ 2 := by positivity
  have hne_den : mu ^ 2 + sigma ^ 2 ≠ 0 := ne_of_gt hden_pos
  have hexact : unimodalCumulant mu sigma =
      2 / 3 - (2 * sigma ^ 2 * (2 * mu ^ 2 + sigma ^ 2)) / (3 * (mu ^ 2 + sigma ^ 2) ^ 2) := by
    unfold unimodalCumulant fourthOrderCumulant unimodalSecondMoment unimodalFourthMoment
    field_simp [hne_den]
    ring
  refine ⟨hexact, ?_⟩
  rw [hexact]
  have hsub :
      2 / 3 - (2 * sigma ^ 2 * (2 * mu ^ 2 + sigma ^ 2)) / (3 * (mu ^ 2 + sigma ^ 2) ^ 2) - 2 / 3 =
      -((2 * sigma ^ 2 * (2 * mu ^ 2 + sigma ^ 2)) / (3 * (mu ^ 2 + sigma ^ 2) ^ 2)) := by
    ring
  rw [hsub, abs_neg]
  have hfrac_nn : 0 ≤ (2 * sigma ^ 2 * (2 * mu ^ 2 + sigma ^ 2)) / (3 * (mu ^ 2 + sigma ^ 2) ^ 2) := by
    positivity
  rw [abs_of_nonneg hfrac_nn]
  have hmu2_pos : 0 < mu ^ 2 := sq_pos_of_pos hmu
  have h3den_pos : 0 < 3 * (mu ^ 2 + sigma ^ 2) ^ 2 := by positivity
  rw [div_le_iff₀ h3den_pos]
  have htarget : (4 / 3 : ℝ) * (sigma ^ 2 / mu ^ 2) * (3 * (mu ^ 2 + sigma ^ 2) ^ 2) =
      (4 * sigma ^ 2 * (mu ^ 2 + sigma ^ 2) ^ 2) / mu ^ 2 := by
    field_simp [ne_of_gt hmu2_pos]
  rw [htarget, le_div_iff₀ hmu2_pos]
  nlinarith [sq_nonneg sigma, sq_nonneg mu, sq_nonneg (sigma ^ 2), sq_nonneg (mu ^ 2)]

/-- **Theorem 4 (Fourth-Order Cumulant Scaling Dichotomy, Constructive Non-Vacuity, and Scope Boundary):**
    1. For any bimodal two-peak order-parameter distribution (`0 < mu_1 < mu_2`), `B_4(p)` attains
       its global minimum on `[0, 1]` at `p* = mu_2^2 / (mu_1^2 + mu_2^2) in (0, 1)` with exact value
       `B_4(p*) = 2 / 3 - (1 / 3) ((mu_1^2 - mu_2^2) / (2 mu_1 mu_2))^2 < 2 / 3` independent of
       volume, while the susceptibility `V * Var(p)` attains its maximum `V * (1 / 4) (mu_2 - mu_1)^2`
       at `p = 1 / 2` (linear `alpha = 1` scaling).
    2. By contrast, any unimodal Gaussian moment closure satisfies
       `B_4 = 2 / 3 - 2 sigma^2 (2 mu^2 + sigma^2) / (3 (mu^2 + sigma^2)^2)` and
       `|B_4 - 2 / 3| <= (4 / 3) (sigma^2 / mu^2)`, converging to `2 / 3` whenever `sigma -> 0`
       (`O(1 / V)` for central-limit scaling).
    3. Constructive non-vacuity and scope-boundary witnesses:
       - Wick threshold separation: `alpha = 1` gives `V_{41}^2 = V_{32}^2 = 5 / 9216 > 0`, whereas
         `alpha = 1 / 2` gives `V_{41}^2 = 1 / 9216 > 0` and `V_{32}^2 = -1 / 9216 < 0`;
       - Simplicial closure separation: `¬ satisfiesSimplicialClosure4D fourSphereBoundaryCounts` and
         `¬ isClosedSpatialS3Counts twoSphereBoundary3D`;
       - Concrete bimodal dip `B_4(1, 2, 4 / 5) = 23 / 48 < 2 / 3`, `Var(1, 2, 1 / 2) = 1 / 4`,
         and finite-variance unimodal dip `unimodalCumulant 1 (1 / 2) = 32 / 75 < 2 / 3`
         (demonstrating that a single finite-volume observation `B_4 < 2 / 3` requires multi-volume
         scaling and does not by itself establish an infinite-volume continuum UV fixed point or
         massless spin-2 graviton S-matrix). -/
theorem thm_cdt4d_fourth_order_cumulant_scaling_dichotomy_and_scope_boundary :
    (∀ mu1 mu2 : ℝ, 0 < mu1 → mu1 < mu2 →
      0 < bimodalDipWeight mu1 mu2 ∧ bimodalDipWeight mu1 mu2 < 1 ∧
      bimodalCumulant mu1 mu2 (bimodalDipWeight mu1 mu2) =
        2 / 3 - (1 / 3 : ℝ) * ((mu1 ^ 2 - mu2 ^ 2) / (2 * mu1 * mu2)) ^ 2 ∧
      bimodalCumulant mu1 mu2 (bimodalDipWeight mu1 mu2) < 2 / 3 ∧
      ∀ p : ℝ, 0 ≤ p → p ≤ 1 →
        bimodalCumulant mu1 mu2 (bimodalDipWeight mu1 mu2) ≤ bimodalCumulant mu1 mu2 p) ∧
    (∀ vol mu1 mu2 : ℝ, 0 < vol → mu1 < mu2 →
      bimodalVariance mu1 mu2 (1 / 2) = (1 / 4 : ℝ) * (mu2 - mu1) ^ 2 ∧
      0 < bimodalVariance mu1 mu2 (1 / 2) ∧
      bimodalSusceptibility vol mu1 mu2 (1 / 2) = vol * ((1 / 4 : ℝ) * (mu2 - mu1) ^ 2) ∧
      ∀ p : ℝ, bimodalSusceptibility vol mu1 mu2 p ≤ bimodalSusceptibility vol mu1 mu2 (1 / 2)) ∧
    (∀ mu sigma : ℝ, 0 < mu →
      unimodalCumulant mu sigma =
        2 / 3 - (2 * sigma ^ 2 * (2 * mu ^ 2 + sigma ^ 2)) / (3 * (mu ^ 2 + sigma ^ 2) ^ 2) ∧
      |unimodalCumulant mu sigma - 2 / 3| ≤ (4 / 3 : ℝ) * (sigma ^ 2 / mu ^ 2)) ∧
    ((simplexVolume41Sq 1 = 5 / 9216 ∧ simplexVolume32Sq 1 = 5 / 9216 ∧
        0 < simplexVolume41Sq 1 ∧ 0 < simplexVolume32Sq 1) ∧
      (simplexVolume41Sq (1 / 2) = 1 / 9216 ∧ simplexVolume32Sq (1 / 2) = -(1 / 9216) ∧
        0 < simplexVolume41Sq (1 / 2) ∧ simplexVolume32Sq (1 / 2) < 0) ∧
      ¬ satisfiesSimplicialClosure4D fourSphereBoundaryCounts ∧
      ¬ isClosedSpatialS3Counts twoSphereBoundary3D ∧
      bimodalDipWeight 1 2 = 4 / 5 ∧
      bimodalCumulant 1 2 (4 / 5) = 23 / 48 ∧
      bimodalCumulant 1 2 (4 / 5) < 2 / 3 ∧
      bimodalVariance 1 2 (1 / 2) = 1 / 4 ∧
      unimodalCumulant 1 0 = 2 / 3 ∧
      unimodalCumulant 1 (1 / 2) = 32 / 75 ∧
      unimodalCumulant 1 (1 / 2) < 2 / 3) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro mu1 mu2 h1 h2
    have hdip := bimodalCumulant_at_dipWeight mu1 mu2 h1 h2
    exact ⟨hdip.1, hdip.2.1, hdip.2.2.1, hdip.2.2.2,
      fun p _hp0 hp1 => bimodalCumulant_dip_le mu1 mu2 p h1 h2 hp1⟩
  · intro vol mu1 mu2 hvol h2
    have hvar : bimodalVariance mu1 mu2 (1 / 2) = (1 / 4 : ℝ) * (mu2 - mu1) ^ 2 := by
      unfold bimodalVariance; ring
    have hvar_pos : 0 < bimodalVariance mu1 mu2 (1 / 2) := by
      rw [hvar]
      have hdiff : 0 < mu2 - mu1 := by linarith
      positivity
    refine ⟨hvar, hvar_pos, ?_, ?_⟩
    · unfold bimodalSusceptibility; rw [hvar]
    · intro p
      unfold bimodalSusceptibility bimodalVariance
      have hdiff : (1 / 4 : ℝ) * (mu2 - mu1) ^ 2 -
          ((p * mu1 ^ 2 + (1 - p) * mu2 ^ 2) - (p * mu1 + (1 - p) * mu2) ^ 2) =
          (p - 1 / 2) ^ 2 * (mu2 - mu1) ^ 2 := by ring
      have hnn : 0 ≤ (p - 1 / 2) ^ 2 * (mu2 - mu1) ^ 2 := by positivity
      nlinarith
  · intro mu sigma hmu
    exact unimodalCumulant_exact_and_bound mu sigma hmu
  · have h1_41 : simplexVolume41Sq 1 = 5 / 9216 := by
      unfold simplexVolume41Sq; rw [det_volumeMatrix41 1]; norm_num
    have h1_32 : simplexVolume32Sq 1 = 5 / 9216 := by
      unfold simplexVolume32Sq; rw [det_volumeMatrix32 1]; norm_num
    have hh_41 : simplexVolume41Sq (1 / 2) = 1 / 9216 := by
      unfold simplexVolume41Sq; rw [det_volumeMatrix41 (1 / 2)]; norm_num
    have hh_32 : simplexVolume32Sq (1 / 2) = -(1 / 9216) := by
      unfold simplexVolume32Sq; rw [det_volumeMatrix32 (1 / 2)]; norm_num
    refine ⟨⟨h1_41, h1_32, by linarith, by linarith⟩,
      ⟨hh_41, hh_32, by linarith, by linarith⟩,
      ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
    · intro h
      have hchi := thm_cdt4d_simplicial_closure_action_reduction_and_volume_threshold.1
        fourSphereBoundaryCounts h
      have htwo := thm_cdt4d_simplicial_closure_action_reduction_and_volume_threshold.2.1
      linarith
    · intro h
      rcases h with ⟨hf, _⟩
      unfold twoSphereBoundary3D at hf
      norm_num at hf
    · unfold bimodalDipWeight; norm_num
    · unfold bimodalCumulant fourthOrderCumulant bimodalSecondMoment bimodalFourthMoment; norm_num
    · unfold bimodalCumulant fourthOrderCumulant bimodalSecondMoment bimodalFourthMoment; norm_num
    · unfold bimodalVariance; norm_num
    · unfold unimodalCumulant fourthOrderCumulant unimodalSecondMoment unimodalFourthMoment; norm_num
    · unfold unimodalCumulant fourthOrderCumulant unimodalSecondMoment unimodalFourthMoment; norm_num
    · unfold unimodalCumulant fourthOrderCumulant unimodalSecondMoment unimodalFourthMoment; norm_num

end FourDCausalTriangulationPhaseDiagram
end Vibe
