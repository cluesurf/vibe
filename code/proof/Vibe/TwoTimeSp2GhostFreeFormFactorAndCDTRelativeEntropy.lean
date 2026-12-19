module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Pow.Real
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Mathlib.MeasureTheory.Integral.IntegralEqImproper
public import Mathlib.MeasureTheory.Integral.IntervalIntegral.Basic

import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Comp
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.SpecialFunctions.Log.Deriv
import Mathlib.Analysis.SpecialFunctions.Pow.Deriv
import Mathlib.LinearAlgebra.Matrix.Adjugate
import Mathlib.LinearAlgebra.Matrix.Block
import Mathlib.LinearAlgebra.Matrix.NonsingularInverse
import Mathlib.LinearAlgebra.Vandermonde
import Mathlib.MeasureTheory.Integral.IntervalIntegral.FundThmCalculus
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Two-Time `Sp(2, ℝ)` Ghost Elimination, Ghost-Free Entire-Function Gravity, and Reflection-Positive CDT Relative Entropy

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) exact Bars `Sp(2, ℝ)` first-class constraint algebra, `SO(G)` gauge invariance and Lie closure,
gauge-fixed Dirac-bracket elimination of `U` (with explicit `(1, 1)` inertia witnesses and inverse
`C * (-C₀) = 1`) on `L_{4, 2}` and `L_{5, 2}`, plus the F-theory elliptic-fiber split
`II_{10, 2} = E₁₀ ⊕ U₂` with `SL(2, ℤ)`-covariant positive-definite torus metric `M(τ)`,
(2) exact Stelle `C²` spin-2 ghost residue `-1` and Yukawa cancellation vs pure Starobinsky `R²`
(scalaron `+1 / 2` projector, `+1 / 3` Yukawa, and 1-loop Weyl coefficients `292 / (1920 π²)` and
`694 / (1920 π²)`) vs entire-function `D₄` heat-kernel and Tomboulis form factors (zero nonzero
complex zeros, `s = 0` residue `+1`, `M⁴ / 8` 1-loop bubble, two-sided real decay vs Stokes-wedge
blowup) and unitary norm-1 conservation (`D_{3, 1}` 6-port coin),
(3) unconditional reflection positivity of both Bochner and AGJL CDT transfer matrices vs wrong-sign
Euclidean GHP indefiniteness, commuting / diagonal Klein (Kullback-Leibler) relative-entropy
positivity, modular first-law curve derivative and eigenbasis trace consistency of the Duhamel first
variation, eigenbasis Kubo-Mori-Bogoliubov Quantum Fisher positivity and `∫_0^1` trace integral, and
unit-weight `D₃` `O(h²)` Hollands-Wald canonical gravitational energy positivity.

Does not prove: Nonlinear interacting curved `Sp(2, ℝ)` two-time gravity with dynamical metric
`g_{AB}(X)`, Tomboulis Stokes-wedge contour prescriptions or micro-acausal smearing bounds, full
3+1D `L = 10` lattice shift-coin propagation or 3D Newtonian `erf` Fourier quadrature, full
inhomogeneous non-minisuperspace 4D CDT continuum UV fixed-point existence, live `64 × 64` CDT
`cos³` instanton fits, non-commuting matrix Klein/Umegaki positivity `Tr(ρ (log ρ - log σ)) ≥ 0`
(`relEntropy p q` is the commuting/diagonal KL divergence), matrix-exponential Duhamel derivatives
`(d/dε)(exp(-(K₀ + ε δK)) / Z(ε))|_0` and non-commuting von Neumann entropy differentiation, the
second-derivative identification `(d²/dε²) S(ρ(ε) || σ)|_0 = g_KMB(p, δK̃)`, or the holographic
Hollands-Wald / LLRV dictionary `δ²⟨K₀⟩ - δ²S_EE = ℰ(h, h)` (all verified in the companion
deterministic TypeScript lab where numerical).

Headline theorems:
1. `Vibe.TwoTimeSp2GhostFreeFormFactorAndCDTRelativeEntropy.thm_tsgc_sp2_ghost_elimination_dirac_brackets_and_elliptic_fiber_u2`
2. `Vibe.TwoTimeSp2GhostFreeFormFactorAndCDTRelativeEntropy.thm_tsgc_stelle_ghost_starobinsky_entire_formfactor_and_unitary_qca`
3. `Vibe.TwoTimeSp2GhostFreeFormFactorAndCDTRelativeEntropy.thm_tsgc_cdt_bochner_positivity_kmb_relative_entropy_and_hollands_wald`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace TwoTimeSp2GhostFreeFormFactorAndCDTRelativeEntropy

open scoped BigOperators Matrix ComplexConjugate Topology

/-! ## Section 1: Bars `Sp(2, ℝ)` First-Class Algebra, Dirac Reduction, and F-Theory `II_{10, 2} = E₁₀ ⊕ U₂` -/

/-- Exact partial derivative `∂f / ∂X_A` along coordinate `A` on `2 n`-dimensional phase space. -/
def partialX {n : ℕ} (f : (Fin n → ℝ) → (Fin n → ℝ) → ℝ) (X P : Fin n → ℝ) (A : Fin n) : ℝ :=
  deriv (fun t => f (Function.update X A t) P) (X A)

/-- Exact partial derivative `∂f / ∂P_A` along momentum coordinate `A`. -/
def partialP {n : ℕ} (f : (Fin n → ℝ) → (Fin n → ℝ) → ℝ) (X P : Fin n → ℝ) (A : Fin n) : ℝ :=
  deriv (fun t => f X (Function.update P A t)) (P A)

/-- Canonical phase-space Poisson bracket
    `{f, g} = ∑_A ((∂f / ∂X_A)(∂g / ∂P_A) - (∂f / ∂P_A)(∂g / ∂X_A))`. -/
def poissonBracket {n : ℕ} (f g : (Fin n → ℝ) → (Fin n → ℝ) → ℝ) (X P : Fin n → ℝ) : ℝ :=
  ∑ A : Fin n, (partialX f X P A * partialP g X P A - partialP f X P A * partialX g X P A)

/-- First Bars `Sp(2, ℝ)` generator `Q₁ = (1 / 2) Xᵀ G X`. -/
def sp2Q1 {n : ℕ} (G : Matrix (Fin n) (Fin n) ℝ) (X _P : Fin n → ℝ) : ℝ :=
  (1 / 2 : ℝ) * ∑ i : Fin n, ∑ j : Fin n, X i * G i j * X j

/-- Second Bars `Sp(2, ℝ)` generator `Q₂ = (1 / 2) Pᵀ G⁻¹ P`. -/
def sp2Q2 {n : ℕ} (GInv : Matrix (Fin n) (Fin n) ℝ) (_X P : Fin n → ℝ) : ℝ :=
  (1 / 2 : ℝ) * ∑ i : Fin n, ∑ j : Fin n, P i * GInv i j * P j

/-- Third Bars `Sp(2, ℝ)` generator `Q₃ = Xᵀ P = 2 T₁₂`. -/
def sp2Q3 {n : ℕ} (X P : Fin n → ℝ) : ℝ :=
  ∑ A : Fin n, X A * P A

/-- `SO(G)` phase-space angular-momentum generator `L_{AB} = (G X)_A P_B - (G X)_B P_A`. -/
def soGenerator {n : ℕ} (G : Matrix (Fin n) (Fin n) ℝ) (A B : Fin n) (X P : Fin n → ℝ) : ℝ :=
  (G.mulVec X) A * P B - (G.mulVec X) B * P A

/-- Phase-space position coordinate function `X^A`. -/
def coordX {n : ℕ} (A : Fin n) (X _P : Fin n → ℝ) : ℝ :=
  X A

/-- Phase-space momentum coordinate function `P_A`. -/
def coordP {n : ℕ} (A : Fin n) (_X P : Fin n → ℝ) : ℝ :=
  P A

/-- Reduced-coordinate embedding `μ : Fin m ↦ μ : Fin (m + 2)`. -/
def redIdx {m : ℕ} (μ : Fin m) : Fin (m + 2) :=
  ⟨μ.val, by omega⟩

/-- Hyperbolic-plane null coordinate index `u = m` inside `Fin (m + 2)`. -/
def uIdx (m : ℕ) : Fin (m + 2) :=
  ⟨m, by omega⟩

/-- Hyperbolic-plane null coordinate index `w = m + 1` inside `Fin (m + 2)`. -/
def wIdx (m : ℕ) : Fin (m + 2) :=
  ⟨m + 1, by omega⟩

/-- Orthogonal direct sum `G_red ⊕ U` on `Fin (m + 2)` where `U = [[0, 1], [1, 0]]` occupies
    indices `(m, m + 1)`. -/
def blockDirectSumU {m : ℕ} (Gred : Matrix (Fin m) (Fin m) ℝ) :
    Matrix (Fin (m + 2)) (Fin (m + 2)) ℝ :=
  Matrix.of fun i j =>
    if hi : i.val < m then
      if hj : j.val < m then Gred ⟨i.val, hi⟩ ⟨j.val, hj⟩ else 0
    else if j.val < m then 0
    else if (i.val = m ∧ j.val = m + 1) ∨ (i.val = m + 1 ∧ j.val = m) then 1
    else 0

/-- First Bars lightcone gauge-fixing condition `χ₁ = X^w - 1`. -/
def gaugeChi1 {m : ℕ} (X _P : Fin (m + 2) → ℝ) : ℝ :=
  X (wIdx m) - 1

/-- Second Bars lightcone gauge-fixing condition `χ₂ = P_u`. -/
def gaugeChi2 {m : ℕ} (_X P : Fin (m + 2) → ℝ) : ℝ :=
  P (uIdx m)

/-- The four second-class Bars constraints `Φ = (Q₁, Q₃, χ₁, χ₂)` on `G_red ⊕ U`. -/
def secondClassConstraint {m : ℕ} (Gred : Matrix (Fin m) (Fin m) ℝ) (α : Fin 4) :
    (Fin (m + 2) → ℝ) → (Fin (m + 2) → ℝ) → ℝ :=
  match α with
  | 0 => sp2Q1 (blockDirectSumU Gred)
  | 1 => sp2Q3
  | 2 => gaugeChi1
  | 3 => gaugeChi2

/-- The `4 × 4` second-class constraint Poisson-bracket matrix `C_{αβ} = {Φ_α, Φ_β}`. -/
def constraintMatrixC {m : ℕ} (Gred : Matrix (Fin m) (Fin m) ℝ) (X P : Fin (m + 2) → ℝ) :
    Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun α β =>
    poissonBracket (secondClassConstraint Gred α) (secondClassConstraint Gred β) X P

/-- Canonical skew-symmetric `4 × 4` constraint matrix `C₀` on the gauge-fixed surface. -/
def canonicalConstraintMatrixC0 : Matrix (Fin 4) (Fin 4) ℝ :=
  !![0, 0, 0, 1;
     0, 0, -1, 0;
     0, 1, 0, 0;
     -1, 0, 0, 0]

/-- Exact Dirac bracket `{f, g}_D = {f, g} - ∑_{α, β} {f, Φ_α} (C₀⁻¹)_{αβ} {Φ_β, g}` on the
    Bars gauge-fixed surface where `C₀⁻¹ = -C₀`. -/
def diracBracket {m : ℕ} (Gred : Matrix (Fin m) (Fin m) ℝ)
    (f g : (Fin (m + 2) → ℝ) → (Fin (m + 2) → ℝ) → ℝ) (X P : Fin (m + 2) → ℝ) : ℝ :=
  poissonBracket f g X P -
    ∑ α : Fin 4, ∑ β : Fin 4,
      poissonBracket f (secondClassConstraint Gred α) X P *
        (-canonicalConstraintMatrixC0) α β *
        poissonBracket (secondClassConstraint Gred β) g X P

/-- Reduced metric `G_{3, 1} = diag(-1, 1, 1, 1)` on Minkowski `D_{3, 1}`. -/
def gramD31 : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.diagonal ![-1, 1, 1, 1]

/-- Reduced metric `G_{4, 1} = diag(-1, 1, 1, 1, 2)` on `D_{3, 1} ⊕ ℤ v_+` (`Q(v_+) = +2`). -/
def gramD41 : Matrix (Fin 5) (Fin 5) ℝ :=
  Matrix.diagonal ![-1, 1, 1, 1, 2]

/-- Inverse reduced metric `G_{4, 1}⁻¹ = diag(-1, 1, 1, 1, 1 / 2)`. -/
def gramD41Inv : Matrix (Fin 5) (Fin 5) ℝ :=
  Matrix.diagonal ![-1, 1, 1, 1, (1 / 2 : ℝ)]

/-- Ambient `L_{4, 2} = D_{3, 1} ⊕ U` metric (`signature (4, 2)`). -/
def gramL42 : Matrix (Fin 6) (Fin 6) ℝ :=
  blockDirectSumU gramD31

/-- Ambient `L_{5, 2} = L_{4, 2} ⊕ ℤ v_+` metric (`signature (5, 2)`, `Q(v_+) = +2`). -/
def gramL52 : Matrix (Fin 7) (Fin 7) ℝ :=
  blockDirectSumU gramD41

/-- Inverse ambient metric `G_{5, 2}⁻¹` on `L_{5, 2}`. -/
def gramL52Inv : Matrix (Fin 7) (Fin 7) ℝ :=
  blockDirectSumU gramD41Inv

/-- Exact `E₈` Cartan Gram matrix over `ℤ`. -/
def gramE8 : Matrix (Fin 8) (Fin 8) ℤ :=
  !![2, -1, 0, 0, 0, 0, 0, 0;
     -1, 2, -1, 0, 0, 0, 0, 0;
     0, -1, 2, -1, 0, 0, 0, 0;
     0, 0, -1, 2, -1, 0, 0, 0;
     0, 0, 0, -1, 2, -1, 0, -1;
     0, 0, 0, 0, -1, 2, -1, 0;
     0, 0, 0, 0, 0, -1, 2, 0;
     0, 0, 0, 0, -1, 0, 0, 2]

/-- Exact `E₁₀ = E₈ ⊕ U₁` Gram matrix (`signature (9, 1)`, `det = -1`) over `ℤ`. -/
def gramE10 : Matrix (Fin 10) (Fin 10) ℤ :=
  Matrix.of fun i j =>
    if hi : i.val < 8 then
      if hj : j.val < 8 then gramE8 ⟨i.val, hi⟩ ⟨j.val, hj⟩ else 0
    else if j.val < 8 then 0
    else if (i.val = 8 ∧ j.val = 9) ∨ (i.val = 9 ∧ j.val = 8) then 1
    else 0

/-- Indefinite symmetric hyperbolic-plane Gram matrix `G_{U₂} = [[0, 1], [1, 0]]`. -/
def gramU2 : Matrix (Fin 2) (Fin 2) ℤ :=
  !![0, 1; 1, 0]

/-- Antisymmetric symplectic intersection form `Ω_{U₂} = [[0, 1], [-1, 0]]` on `H¹(T², ℤ)`. -/
def omegaU2 : Matrix (Fin 2) (Fin 2) ℤ :=
  !![0, 1; -1, 0]

/-- Exact F-theory `II_{10, 2} = E₁₀ ⊕ U₂` Gram matrix (`signature (10, 2)`, even, `det = +1`). -/
def gramII102 : Matrix (Fin 12) (Fin 12) ℤ :=
  Matrix.of fun i j =>
    if hi : i.val < 10 then
      if hj : j.val < 10 then gramE10 ⟨i.val, hi⟩ ⟨j.val, hj⟩ else 0
    else if j.val < 10 then 0
    else if (i.val = 10 ∧ j.val = 11) ∨ (i.val = 11 ∧ j.val = 10) then 1
    else 0

/-- Modular `SL(2, ℤ)` generator `S = [[0, -1], [1, 0]]`. -/
def sl2zS : Matrix (Fin 2) (Fin 2) ℤ :=
  !![0, -1; 1, 0]

/-- Modular `SL(2, ℤ)` generator `T = [[1, 1], [0, 1]]`. -/
def sl2zT : Matrix (Fin 2) (Fin 2) ℤ :=
  !![1, 1; 0, 1]

/-- Lift of a `2 × 2` elliptic-fiber `SL(2, ℤ)` matrix onto `II_{10, 2} = E₁₀ ⊕ U₂` fixing `E₁₀`. -/
def liftU2To12 (B : Matrix (Fin 2) (Fin 2) ℤ) : Matrix (Fin 12) (Fin 12) ℤ :=
  Matrix.of fun i j =>
    if hi : i.val < 10 then
      if i = j then 1 else 0
    else if hj : j.val < 10 then 0
    else B ⟨i.val - 10, by omega⟩ ⟨j.val - 10, by omega⟩

/-- Strictly positive-definite `2 × 2` complex-structure torus metric
    `M(τ) = (1 / Im τ) [[|τ|², Re τ], [Re τ, 1]]` for `τ` in the upper half-plane. -/
def torusMetricM (τ : ℂ) : Matrix (Fin 2) (Fin 2) ℝ :=
  !![Complex.normSq τ / τ.im, τ.re / τ.im;
     τ.re / τ.im, 1 / τ.im]

/-- Fractional linear `SL(2, ℤ)` Möbius action `γ · τ = (a τ + b) / (c τ + d)`. -/
def mobiusAct (a b c d : ℤ) (τ : ℂ) : ℂ :=
  ((a : ℂ) * τ + (b : ℂ)) / ((c : ℂ) * τ + (d : ℂ))

/-! ### Private Proofs for Section 1 -/

private theorem hasDerivAt_update_coord {n : ℕ} (v : Fin n → ℝ) (A i : Fin n) :
    HasDerivAt (fun t => Function.update v A t i) (if i = A then (1 : ℝ) else 0) (v A) := by
  by_cases h : i = A
  · subst h
    simpa using hasDerivAt_id' (v i)
  · simp only [Function.update_of_ne h]
    simpa [h] using hasDerivAt_const (v A) (v i)

private theorem partialX_sp2Q1 {n : ℕ} (G : Matrix (Fin n) (Fin n) ℝ) (hSym : G.transpose = G)
    (X P : Fin n → ℝ) (A : Fin n) :
    partialX (sp2Q1 G) X P A = (G.mulVec X) A := by
  unfold partialX sp2Q1
  have hterm : ∀ i j : Fin n,
      HasDerivAt (fun t => Function.update X A t i * G i j * Function.update X A t j)
        ((if i = A then (1 : ℝ) else 0) * G i j * X j +
          X i * G i j * (if j = A then (1 : ℝ) else 0)) (X A) := by
    intro i j
    have hi := (hasDerivAt_update_coord X A i).mul_const (G i j)
    have hj := hasDerivAt_update_coord X A j
    have hmul := hi.fun_mul hj
    simpa [Function.update_eq_self] using hmul
  have hsum : HasDerivAt
      (fun t => (1 / 2 : ℝ) *
        ∑ i : Fin n, ∑ j : Fin n, Function.update X A t i * G i j * Function.update X A t j)
      ((1 / 2 : ℝ) * ∑ i : Fin n, ∑ j : Fin n,
        ((if i = A then (1 : ℝ) else 0) * G i j * X j +
          X i * G i j * (if j = A then (1 : ℝ) else 0))) (X A) :=
    (HasDerivAt.fun_sum fun i _ => HasDerivAt.fun_sum fun j _ => hterm i j).const_mul (1 / 2 : ℝ)
  rw [hsum.deriv]
  have h1 : (∑ i : Fin n, ∑ j : Fin n, (if i = A then (1 : ℝ) else 0) * G i j * X j) =
      ∑ j : Fin n, G A j * X j := by
    rw [Finset.sum_eq_single A]
    · simp
    · intro i _ hi
      simp [hi]
    · intro hAbs; exact absurd (Finset.mem_univ A) hAbs
  have h2 : (∑ i : Fin n, ∑ j : Fin n, X i * G i j * (if j = A then (1 : ℝ) else 0)) =
      ∑ i : Fin n, G A i * X i := by
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [Finset.sum_eq_single A]
    · have hG : G i A = G A i := by
        have := congrFun (congrFun hSym A) i
        simpa [Matrix.transpose_apply] using this
      simp [hG, mul_comm]
    · intro j _ hj
      simp [hj]
    · intro hAbs; exact absurd (Finset.mem_univ A) hAbs
  have hsplit :
      (∑ i : Fin n, ∑ j : Fin n,
        ((if i = A then (1 : ℝ) else 0) * G i j * X j +
          X i * G i j * (if j = A then (1 : ℝ) else 0))) =
      (∑ i : Fin n, ∑ j : Fin n, (if i = A then (1 : ℝ) else 0) * G i j * X j) +
      (∑ i : Fin n, ∑ j : Fin n, X i * G i j * (if j = A then (1 : ℝ) else 0)) := by
    simp only [Finset.sum_add_distrib]
  rw [hsplit, h1, h2]
  simp only [Matrix.mulVec, dotProduct]
  ring

private theorem partialP_sp2Q1 {n : ℕ} (G : Matrix (Fin n) (Fin n) ℝ)
    (X P : Fin n → ℝ) (A : Fin n) :
    partialP (sp2Q1 G) X P A = 0 := by
  unfold partialP sp2Q1
  exact (hasDerivAt_const (P A) _).deriv

private theorem partialX_sp2Q2 {n : ℕ} (GInv : Matrix (Fin n) (Fin n) ℝ)
    (X P : Fin n → ℝ) (A : Fin n) :
    partialX (sp2Q2 GInv) X P A = 0 := by
  unfold partialX sp2Q2
  exact (hasDerivAt_const (X A) _).deriv

private theorem partialP_sp2Q2 {n : ℕ} (GInv : Matrix (Fin n) (Fin n) ℝ)
    (hSym : GInv.transpose = GInv) (X P : Fin n → ℝ) (A : Fin n) :
    partialP (sp2Q2 GInv) X P A = (GInv.mulVec P) A := by
  have h := partialX_sp2Q1 GInv hSym P X A
  simpa [partialX, partialP, sp2Q1, sp2Q2] using h

private theorem partialX_sp2Q3 {n : ℕ} (X P : Fin n → ℝ) (A : Fin n) :
    partialX sp2Q3 X P A = P A := by
  unfold partialX sp2Q3
  have hsum : HasDerivAt (fun t => ∑ i : Fin n, Function.update X A t i * P i)
      (∑ i : Fin n, (if i = A then (1 : ℝ) else 0) * P i) (X A) :=
    HasDerivAt.fun_sum fun i _ => (hasDerivAt_update_coord X A i).mul_const (P i)
  rw [hsum.deriv]
  simp

private theorem partialP_sp2Q3 {n : ℕ} (X P : Fin n → ℝ) (A : Fin n) :
    partialP sp2Q3 X P A = X A := by
  unfold partialP sp2Q3
  have hsum : HasDerivAt (fun t => ∑ i : Fin n, X i * Function.update P A t i)
      (∑ i : Fin n, X i * (if i = A then (1 : ℝ) else 0)) (P A) :=
    HasDerivAt.fun_sum fun i _ => (hasDerivAt_update_coord P A i).const_mul (X i)
  rw [hsum.deriv]
  simp

private theorem partialX_soGenerator {n : ℕ} (G : Matrix (Fin n) (Fin n) ℝ) (A B : Fin n)
    (X P : Fin n → ℝ) (C : Fin n) :
    partialX (soGenerator G A B) X P C = G A C * P B - G B C * P A := by
  unfold partialX soGenerator
  have hRow : ∀ r : Fin n, HasDerivAt (fun t => (G.mulVec (Function.update X C t)) r) (G r C) (X C) := by
    intro r
    have hsum : HasDerivAt (fun t => ∑ k : Fin n, G r k * Function.update X C t k)
        (∑ k : Fin n, G r k * (if k = C then (1 : ℝ) else 0)) (X C) :=
      HasDerivAt.fun_sum fun k _ => (hasDerivAt_update_coord X C k).const_mul (G r k)
    simpa [Matrix.mulVec, dotProduct] using hsum
  have hd := ((hRow A).mul_const (P B)).sub ((hRow B).mul_const (P A))
  exact hd.deriv

private theorem partialP_soGenerator {n : ℕ} (G : Matrix (Fin n) (Fin n) ℝ) (A B : Fin n)
    (X P : Fin n → ℝ) (C : Fin n) :
    partialP (soGenerator G A B) X P C =
      (G.mulVec X) A * (if B = C then (1 : ℝ) else 0) -
        (G.mulVec X) B * (if A = C then (1 : ℝ) else 0) := by
  unfold partialP soGenerator
  have hA := (hasDerivAt_update_coord P C B).const_mul ((G.mulVec X) A)
  have hB := (hasDerivAt_update_coord P C A).const_mul ((G.mulVec X) B)
  exact (hA.sub hB).deriv

private theorem partialX_coordX {n : ℕ} (A C : Fin n) (X P : Fin n → ℝ) :
    partialX (coordX A) X P C = if A = C then 1 else 0 :=
  (hasDerivAt_update_coord X C A).deriv

private theorem partialP_coordX {n : ℕ} (A C : Fin n) (X P : Fin n → ℝ) :
    partialP (coordX A) X P C = 0 :=
  (hasDerivAt_const (P C) (X A)).deriv

private theorem partialX_coordP {n : ℕ} (A C : Fin n) (X P : Fin n → ℝ) :
    partialX (coordP A) X P C = 0 :=
  (hasDerivAt_const (X C) (P A)).deriv

private theorem partialP_coordP {n : ℕ} (A C : Fin n) (X P : Fin n → ℝ) :
    partialP (coordP A) X P C = if A = C then 1 else 0 :=
  (hasDerivAt_update_coord P C A).deriv

private theorem partialX_gaugeChi1 {m : ℕ} (X P : Fin (m + 2) → ℝ) (C : Fin (m + 2)) :
    partialX (@gaugeChi1 m) X P C = if wIdx m = C then 1 else 0 := by
  unfold partialX gaugeChi1
  exact ((hasDerivAt_update_coord X C (wIdx m)).sub_const (1 : ℝ)).deriv

private theorem partialP_gaugeChi1 {m : ℕ} (X P : Fin (m + 2) → ℝ) (C : Fin (m + 2)) :
    partialP (@gaugeChi1 m) X P C = 0 := by
  unfold partialP gaugeChi1
  exact (hasDerivAt_const (P C) _).deriv

private theorem partialX_gaugeChi2 {m : ℕ} (X P : Fin (m + 2) → ℝ) (C : Fin (m + 2)) :
    partialX (@gaugeChi2 m) X P C = 0 := by
  unfold partialX gaugeChi2
  exact (hasDerivAt_const (X C) _).deriv

private theorem partialP_gaugeChi2 {m : ℕ} (X P : Fin (m + 2) → ℝ) (C : Fin (m + 2)) :
    partialP (@gaugeChi2 m) X P C = if uIdx m = C then 1 else 0 := by
  unfold partialP gaugeChi2
  exact (hasDerivAt_update_coord P C (uIdx m)).deriv

private theorem inv_sym_of_sym_mul_eq_one {n : ℕ} (G GInv : Matrix (Fin n) (Fin n) ℝ)
    (hSym : G.transpose = G) (hMul : G * GInv = 1) :
    GInv * G = 1 ∧ GInv.transpose = GInv := by
  have hDetNe : G.det ≠ 0 := by
    intro h0
    have h1 := congrArg Matrix.det hMul
    rw [Matrix.det_mul, h0, zero_mul, Matrix.det_one] at h1
    norm_num at h1
  have hEqInv : G⁻¹ = GInv := Matrix.inv_eq_right_inv hMul
  have hRight : GInv * G = 1 := by
    rw [← hEqInv]
    exact Matrix.nonsing_inv_mul G (isUnit_iff_ne_zero.mpr hDetNe)
  have hT : GInv.transpose * G = 1 := by
    have h1 := congrArg Matrix.transpose hMul
    rw [Matrix.transpose_mul, Matrix.transpose_one, hSym] at h1
    exact h1
  have hSymInv : GInv.transpose = GInv := by
    calc
      GInv.transpose = GInv.transpose * 1 := (Matrix.mul_one _).symm
      _ = GInv.transpose * (G * GInv) := by rw [hMul]
      _ = (GInv.transpose * G) * GInv := (Matrix.mul_assoc _ _ _).symm
      _ = 1 * GInv := by rw [hT]
      _ = GInv := Matrix.one_mul _
  exact ⟨hRight, hSymInv⟩

private theorem poisson_antisymm {n : ℕ} (f g : (Fin n → ℝ) → (Fin n → ℝ) → ℝ)
    (X P : Fin n → ℝ) :
    poissonBracket f g X P = -poissonBracket g f X P := by
  unfold poissonBracket
  rw [← Finset.sum_neg_distrib]
  refine Finset.sum_congr rfl fun A _ => by ring

private theorem sp2_algebra_and_so_closure {n : ℕ} (G GInv : Matrix (Fin n) (Fin n) ℝ)
    (hSym : G.transpose = G) (hMul : G * GInv = 1) (X P : Fin n → ℝ) :
    poissonBracket (sp2Q1 G) (sp2Q2 GInv) X P = sp2Q3 X P ∧
    poissonBracket sp2Q3 (sp2Q1 G) X P = -2 * sp2Q1 G X P ∧
    poissonBracket sp2Q3 (sp2Q2 GInv) X P = 2 * sp2Q2 GInv X P ∧
    (∀ A B : Fin n,
      poissonBracket (soGenerator G A B) (sp2Q1 G) X P = 0 ∧
      poissonBracket (soGenerator G A B) (sp2Q2 GInv) X P = 0 ∧
      poissonBracket (soGenerator G A B) sp2Q3 X P = 0) ∧
    (∀ A B C D : Fin n,
      poissonBracket (soGenerator G A B) (soGenerator G C D) X P =
        G A C * soGenerator G B D X P + G B D * soGenerator G A C X P -
          G A D * soGenerator G B C X P - G B C * soGenerator G A D X P) := by
  obtain ⟨hMulR, hSymInv⟩ := inv_sym_of_sym_mul_eq_one G GInv hSym hMul
  have hQ12 : poissonBracket (sp2Q1 G) (sp2Q2 GInv) X P = sp2Q3 X P := by
    unfold poissonBracket sp2Q3
    simp_rw [partialX_sp2Q1 G hSym, partialP_sp2Q1, partialX_sp2Q2, partialP_sp2Q2 GInv hSymInv,
      zero_mul, sub_zero]
    have hSymEntry : ∀ i j : Fin n, G i j = G j i := by
      intro i j
      have := congrFun (congrFun hSym j) i
      simpa [Matrix.transpose_apply] using this
    calc
      ∑ k : Fin n, (G.mulVec X) k * (GInv.mulVec P) k
          = ∑ k : Fin n, ∑ i : Fin n, ∑ j : Fin n, X i * (G i k * GInv k j) * P j := by
            refine Finset.sum_congr rfl fun k _ => ?_
            rw [Matrix.mulVec, dotProduct, Matrix.mulVec, dotProduct, Finset.sum_mul]
            refine Finset.sum_congr rfl fun i _ => ?_
            rw [Finset.mul_sum]
            refine Finset.sum_congr rfl fun j _ => ?_
            rw [hSymEntry k i]
            ring
      _ = ∑ i : Fin n, ∑ j : Fin n, X i * ((G * GInv) i j) * P j := by
            rw [Finset.sum_comm]
            refine Finset.sum_congr rfl fun i _ => ?_
            rw [Finset.sum_comm]
            refine Finset.sum_congr rfl fun j _ => ?_
            rw [Matrix.mul_apply, Finset.mul_sum, Finset.sum_mul]
      _ = ∑ i : Fin n, X i * P i := by
            refine Finset.sum_congr rfl fun i _ => ?_
            rw [hMul]
            simp [Matrix.one_apply]
  have hQ31 : poissonBracket sp2Q3 (sp2Q1 G) X P = -2 * sp2Q1 G X P := by
    unfold poissonBracket
    simp_rw [partialX_sp2Q3, partialP_sp2Q3, partialX_sp2Q1 G hSym, partialP_sp2Q1, mul_zero,
      zero_sub]
    unfold sp2Q1
    rw [Finset.sum_neg_distrib]
    have hEq : (∑ i : Fin n, X i * (G.mulVec X) i) =
        ∑ i : Fin n, ∑ j : Fin n, X i * G i j * X j := by
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Matrix.mulVec, dotProduct, Finset.mul_sum]
      refine Finset.sum_congr rfl fun j _ => by ring
    rw [hEq]
    ring
  have hQ32 : poissonBracket sp2Q3 (sp2Q2 GInv) X P = 2 * sp2Q2 GInv X P := by
    unfold poissonBracket
    simp_rw [partialX_sp2Q3, partialP_sp2Q3, partialX_sp2Q2, partialP_sp2Q2 GInv hSymInv, mul_zero,
      sub_zero]
    unfold sp2Q2
    have hEq : (∑ i : Fin n, P i * (GInv.mulVec P) i) =
        ∑ i : Fin n, ∑ j : Fin n, P i * GInv i j * P j := by
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Matrix.mulVec, dotProduct, Finset.mul_sum]
      refine Finset.sum_congr rfl fun j _ => by ring
    rw [hEq]
    ring
  have hSOQ : ∀ A B : Fin n,
      poissonBracket (soGenerator G A B) (sp2Q1 G) X P = 0 ∧
      poissonBracket (soGenerator G A B) (sp2Q2 GInv) X P = 0 ∧
      poissonBracket (soGenerator G A B) sp2Q3 X P = 0 := by
    intro A B
    refine ⟨?_, ?_, ?_⟩
    · unfold poissonBracket
      simp_rw [partialP_sp2Q1, partialX_sp2Q1 G hSym, partialP_soGenerator, mul_zero, zero_sub]
      simp only [sub_mul, mul_ite, mul_one, mul_zero, ite_mul, zero_mul, Finset.sum_neg_distrib,
        Finset.sum_sub_distrib, Finset.sum_ite_eq, Finset.mem_univ, ite_true]
      ring
    · unfold poissonBracket
      simp_rw [partialX_sp2Q2, partialP_sp2Q2 GInv hSymInv, partialX_soGenerator, mul_zero, sub_zero]
      have hMulVec : ∀ r : Fin n, (∑ C : Fin n, G r C * (GInv.mulVec P) C) = P r := by
        intro r
        have h1 : (G.mulVec (GInv.mulVec P)) r = P r := by
          rw [Matrix.mulVec_mulVec, hMul, Matrix.one_mulVec]
        simpa [Matrix.mulVec, dotProduct] using h1
      calc
        ∑ C : Fin n, (G A C * P B - G B C * P A) * (GInv.mulVec P) C
            = (∑ C : Fin n, G A C * (GInv.mulVec P) C) * P B -
              (∑ C : Fin n, G B C * (GInv.mulVec P) C) * P A := by
                simp only [Finset.sum_mul, ← Finset.sum_sub_distrib]
                refine Finset.sum_congr rfl fun C _ => by ring
        _ = P A * P B - P B * P A := by rw [hMulVec A, hMulVec B]
        _ = 0 := by ring
    · unfold poissonBracket
      simp_rw [partialX_soGenerator, partialP_soGenerator, partialX_sp2Q3, partialP_sp2Q3]
      have hGsym : ∀ r C : Fin n, G r C = G C r := by
        intro r C
        have := congrFun (congrFun hSym C) r
        simpa [Matrix.transpose_apply] using this
      have hSum1 : (∑ C : Fin n, (G A C * P B - G B C * P A) * X C) =
          (G.mulVec X) A * P B - (G.mulVec X) B * P A := by
        simp only [Matrix.mulVec, dotProduct, Finset.sum_mul, ← Finset.sum_sub_distrib]
        refine Finset.sum_congr rfl fun C _ => by ring
      have hSum2 : (∑ C : Fin n,
          ((G.mulVec X) A * (if B = C then (1 : ℝ) else 0) -
            (G.mulVec X) B * (if A = C then (1 : ℝ) else 0)) * P C) =
          (G.mulVec X) A * P B - (G.mulVec X) B * P A := by
        simp only [sub_mul, mul_ite, mul_one, mul_zero, ite_mul, zero_mul,
          Finset.sum_sub_distrib, Finset.sum_ite_eq, Finset.mem_univ, ite_true]
      rw [Finset.sum_sub_distrib, hSum1, hSum2, sub_self]
  have hSOLie : ∀ A B C D : Fin n,
      poissonBracket (soGenerator G A B) (soGenerator G C D) X P =
        G A C * soGenerator G B D X P + G B D * soGenerator G A C X P -
          G A D * soGenerator G B C X P - G B C * soGenerator G A D X P := by
    intro A B C D
    unfold poissonBracket
    simp_rw [partialX_soGenerator, partialP_soGenerator]
    have hSymEntry : ∀ i j : Fin n, G i j = G j i := by
      intro i j
      have := congrFun (congrFun hSym j) i
      simpa [Matrix.transpose_apply] using this
    rw [Finset.sum_sub_distrib]
    have hLeft :
        (∑ k : Fin n, (G A k * P B - G B k * P A) *
          ((G.mulVec X) C * (if D = k then (1 : ℝ) else 0) -
            (G.mulVec X) D * (if C = k then (1 : ℝ) else 0))) =
        (G A D * P B - G B D * P A) * (G.mulVec X) C -
          (G A C * P B - G B C * P A) * (G.mulVec X) D := by
      simp only [mul_sub, mul_ite, mul_one, mul_zero, Finset.sum_sub_distrib,
        Finset.sum_ite_eq, Finset.mem_univ, ite_true]
    have hRight :
        (∑ k : Fin n,
          ((G.mulVec X) A * (if B = k then (1 : ℝ) else 0) -
            (G.mulVec X) B * (if A = k then (1 : ℝ) else 0)) *
          (G C k * P D - G D k * P C)) =
        (G.mulVec X) A * (G C B * P D - G D B * P C) -
          (G.mulVec X) B * (G C A * P D - G D A * P C) := by
      simp only [sub_mul, mul_ite, mul_one, mul_zero, ite_mul, zero_mul,
        Finset.sum_sub_distrib, Finset.sum_ite_eq, Finset.mem_univ, ite_true]
    rw [hLeft, hRight]
    unfold soGenerator
    rw [hSymEntry C B, hSymEntry D B, hSymEntry C A, hSymEntry D A]
    ring
  exact ⟨hQ12, hQ31, hQ32, hSOQ, hSOLie⟩

private theorem sum_fin_add_two {m : ℕ} {α : Type*} [AddCommMonoid α] (f : Fin (m + 2) → α) :
    (∑ k : Fin (m + 2), f k) = (∑ μ : Fin m, f (redIdx μ)) + f (uIdx m) + f (wIdx m) := by
  rw [Fin.sum_univ_castSucc, Fin.sum_univ_castSucc]
  rfl

private theorem blockDirectSumU_sym {m : ℕ} (Gred : Matrix (Fin m) (Fin m) ℝ)
    (hSym : Gred.transpose = Gred) :
    (blockDirectSumU Gred).transpose = blockDirectSumU Gred := by
  ext i j
  simp only [Matrix.transpose_apply, blockDirectSumU, Matrix.of_apply]
  by_cases hi : i.val < m <;> by_cases hj : j.val < m
  · simp only [hi, hj, ↓reduceDIte]
    have := congrFun (congrFun hSym ⟨i.val, hi⟩) ⟨j.val, hj⟩
    simpa [Matrix.transpose_apply] using this
  · simp [hi, hj]
  · simp [hi, hj]
  · simp only [hi, hj, ↓reduceDIte, ↓reduceIte]
    by_cases h1 : (j.val = m ∧ i.val = m + 1) ∨ (j.val = m + 1 ∧ i.val = m)
    · have h2 : (i.val = m ∧ j.val = m + 1) ∨ (i.val = m + 1 ∧ j.val = m) := by tauto
      simp [h1, h2]
    · have h2 : ¬ ((i.val = m ∧ j.val = m + 1) ∨ (i.val = m + 1 ∧ j.val = m)) := by tauto
      simp [h1, h2]

private theorem blockDirectSumU_mul_inv {m : ℕ} (Gred GredInv : Matrix (Fin m) (Fin m) ℝ)
    (hMul : Gred * GredInv = 1) :
    blockDirectSumU Gred * blockDirectSumU GredInv = 1 := by
  ext i j
  rw [Matrix.mul_apply, sum_fin_add_two]
  by_cases hi : i.val < m <;> by_cases hj : j.val < m
  · have hMain :
        (∑ μ : Fin m, blockDirectSumU Gred i (redIdx μ) * blockDirectSumU GredInv (redIdx μ) j) =
        (Gred * GredInv) ⟨i.val, hi⟩ ⟨j.val, hj⟩ := by
      rw [Matrix.mul_apply]
      refine Finset.sum_congr rfl fun μ _ => ?_
      simp [blockDirectSumU, redIdx, hi, hj, μ.isLt]
    have hu : blockDirectSumU Gred i (uIdx m) = 0 := by simp [blockDirectSumU, uIdx, hi]
    have hw : blockDirectSumU Gred i (wIdx m) = 0 := by simp [blockDirectSumU, wIdx, hi]
    rw [hMain, hu, hw, zero_mul, zero_mul, add_zero, add_zero, hMul]
    by_cases hij : i = j
    · subst hij; simp
    · have hij' : (⟨i.val, hi⟩ : Fin m) ≠ ⟨j.val, hj⟩ := by
        intro hEq; apply hij; exact Fin.ext (congrArg (fun x : Fin m => x.val) hEq)
      simp [hij, hij']
  · have hSum :
        (∑ μ : Fin m, blockDirectSumU Gred i (redIdx μ) * blockDirectSumU GredInv (redIdx μ) j) = 0 := by
      refine Finset.sum_eq_zero fun μ _ => ?_
      simp [blockDirectSumU, redIdx, hj, μ.isLt]
    have hu : blockDirectSumU Gred i (uIdx m) = 0 := by simp [blockDirectSumU, uIdx, hi]
    have hw : blockDirectSumU Gred i (wIdx m) = 0 := by simp [blockDirectSumU, wIdx, hi]
    have hij : i ≠ j := fun h => hj (h ▸ hi)
    simp [hSum, hu, hw, hij]
  · have hSum :
        (∑ μ : Fin m, blockDirectSumU Gred i (redIdx μ) * blockDirectSumU GredInv (redIdx μ) j) = 0 := by
      refine Finset.sum_eq_zero fun μ _ => ?_
      simp [blockDirectSumU, redIdx, hi, μ.isLt]
    have hu : blockDirectSumU GredInv (uIdx m) j = 0 := by simp [blockDirectSumU, uIdx, hj]
    have hw : blockDirectSumU GredInv (wIdx m) j = 0 := by simp [blockDirectSumU, wIdx, hj]
    have hij : i ≠ j := fun h => hi (h.symm ▸ hj)
    simp [hSum, hu, hw, hij]
  · have hSum :
        (∑ μ : Fin m, blockDirectSumU Gred i (redIdx μ) * blockDirectSumU GredInv (redIdx μ) j) = 0 := by
      refine Finset.sum_eq_zero fun μ _ => ?_
      simp [blockDirectSumU, redIdx, hi, μ.isLt]
    rw [hSum, zero_add]
    have hi_cases : i.val = m ∨ i.val = m + 1 := by omega
    have hj_cases : j.val = m ∨ j.val = m + 1 := by omega
    rcases hi_cases with him | him <;> rcases hj_cases with hjm | hjm
    · have hij : i = j := Fin.ext (by omega)
      subst hij
      simp [blockDirectSumU, uIdx, wIdx, him]
    · have hij : i ≠ j := fun h => by have := congrArg Fin.val h; omega
      simp [blockDirectSumU, uIdx, wIdx, him, hjm, hij]
    · have hij : i ≠ j := fun h => by have := congrArg Fin.val h; omega
      simp [blockDirectSumU, uIdx, wIdx, him, hjm, hij]
    · have hij : i = j := Fin.ext (by omega)
      subst hij
      simp [blockDirectSumU, uIdx, wIdx, him]

private theorem blockDirectSumU_mulVec_u {m : ℕ} (Gred : Matrix (Fin m) (Fin m) ℝ)
    (X : Fin (m + 2) → ℝ) :
    ((blockDirectSumU Gred).mulVec X) (uIdx m) = X (wIdx m) := by
  rw [Matrix.mulVec, dotProduct, sum_fin_add_two]
  have hRed : (∑ μ : Fin m, blockDirectSumU Gred (uIdx m) (redIdx μ) * X (redIdx μ)) = 0 := by
    refine Finset.sum_eq_zero fun μ _ => ?_
    simp [blockDirectSumU, uIdx, redIdx, μ.isLt]
  rw [hRed, zero_add]
  simp [blockDirectSumU, uIdx, wIdx]

private theorem blockDirectSumU_mulVec_w {m : ℕ} (Gred : Matrix (Fin m) (Fin m) ℝ)
    (X : Fin (m + 2) → ℝ) :
    ((blockDirectSumU Gred).mulVec X) (wIdx m) = X (uIdx m) := by
  rw [Matrix.mulVec, dotProduct, sum_fin_add_two]
  have hRed : (∑ μ : Fin m, blockDirectSumU Gred (wIdx m) (redIdx μ) * X (redIdx μ)) = 0 := by
    refine Finset.sum_eq_zero fun μ _ => ?_
    simp [blockDirectSumU, wIdx, redIdx, μ.isLt]
  rw [hRed, zero_add]
  simp [blockDirectSumU, uIdx, wIdx]

private theorem blockDirectSumU_mulVec_red {m : ℕ} (Gred : Matrix (Fin m) (Fin m) ℝ)
    (X : Fin (m + 2) → ℝ) (μ : Fin m) :
    ((blockDirectSumU Gred).mulVec X) (redIdx μ) = (Gred.mulVec (fun ν => X (redIdx ν))) μ := by
  rw [Matrix.mulVec, dotProduct, sum_fin_add_two]
  have hu : blockDirectSumU Gred (redIdx μ) (uIdx m) = 0 := by
    simp [blockDirectSumU, redIdx, uIdx, μ.isLt]
  have hw : blockDirectSumU Gred (redIdx μ) (wIdx m) = 0 := by
    simp [blockDirectSumU, redIdx, wIdx, μ.isLt]
  rw [hu, hw, zero_mul, zero_mul, add_zero, add_zero]
  rw [Matrix.mulVec, dotProduct]
  refine Finset.sum_congr rfl fun ν _ => ?_
  simp [blockDirectSumU, redIdx, μ.isLt, ν.isLt]

private theorem sp2_quad_split_blockU {m : ℕ} (Gred : Matrix (Fin m) (Fin m) ℝ)
    (X P : Fin (m + 2) → ℝ) :
    sp2Q1 (blockDirectSumU Gred) X P =
      (1 / 2 : ℝ) * (∑ μ : Fin m, ∑ ν : Fin m, X (redIdx μ) * Gred μ ν * X (redIdx ν)) +
        X (uIdx m) * X (wIdx m) ∧
    sp2Q3 X P =
      (∑ μ : Fin m, X (redIdx μ) * P (redIdx μ)) +
        X (uIdx m) * P (uIdx m) + X (wIdx m) * P (wIdx m) := by
  refine ⟨?_, ?_⟩
  · unfold sp2Q1
    rw [sum_fin_add_two]
    have hRed :
        (∑ μ : Fin m, ∑ j : Fin (m + 2),
          X (redIdx μ) * blockDirectSumU Gred (redIdx μ) j * X j) =
        ∑ μ : Fin m, ∑ ν : Fin m, X (redIdx μ) * Gred μ ν * X (redIdx ν) := by
      refine Finset.sum_congr rfl fun μ _ => ?_
      rw [sum_fin_add_two]
      have hu : blockDirectSumU Gred (redIdx μ) (uIdx m) = 0 := by
        simp [blockDirectSumU, redIdx, uIdx, μ.isLt]
      have hw : blockDirectSumU Gred (redIdx μ) (wIdx m) = 0 := by
        simp [blockDirectSumU, redIdx, wIdx, μ.isLt]
      simp only [hu, hw, mul_zero, zero_mul, add_zero]
      refine Finset.sum_congr rfl fun ν _ => ?_
      simp [blockDirectSumU, redIdx, μ.isLt, ν.isLt]
    have hU :
        (∑ j : Fin (m + 2), X (uIdx m) * blockDirectSumU Gred (uIdx m) j * X j) =
        X (uIdx m) * X (wIdx m) := by
      rw [sum_fin_add_two]
      have h0 : (∑ ν : Fin m, X (uIdx m) * blockDirectSumU Gred (uIdx m) (redIdx ν) * X (redIdx ν)) = 0 := by
        refine Finset.sum_eq_zero fun ν _ => ?_
        simp [blockDirectSumU, uIdx, redIdx, ν.isLt]
      rw [h0, zero_add]
      simp [blockDirectSumU, uIdx, wIdx]
    have hW :
        (∑ j : Fin (m + 2), X (wIdx m) * blockDirectSumU Gred (wIdx m) j * X j) =
        X (wIdx m) * X (uIdx m) := by
      rw [sum_fin_add_two]
      have h0 : (∑ ν : Fin m, X (wIdx m) * blockDirectSumU Gred (wIdx m) (redIdx ν) * X (redIdx ν)) = 0 := by
        refine Finset.sum_eq_zero fun ν _ => ?_
        simp [blockDirectSumU, wIdx, redIdx, ν.isLt]
      rw [h0, zero_add]
      simp [blockDirectSumU, uIdx, wIdx]
    rw [hRed, hU, hW]
    ring
  · unfold sp2Q3
    exact sum_fin_add_two (fun k => X k * P k)

private theorem canonicalConstraintMatrixC0_props :
    canonicalConstraintMatrixC0 * (-canonicalConstraintMatrixC0) = 1 ∧
    canonicalConstraintMatrixC0.det = 1 := by
  have hMul : canonicalConstraintMatrixC0 * (-canonicalConstraintMatrixC0) = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [canonicalConstraintMatrixC0, Matrix.mul_apply, Fin.sum_univ_four]
  have hDet : canonicalConstraintMatrixC0.det = 1 := by
    rw [Matrix.det_succ_row_zero]
    simp only [canonicalConstraintMatrixC0, Matrix.det_fin_three, Fin.sum_univ_four,
      Matrix.submatrix_apply, Fin.succAbove]
    norm_num
  exact ⟨hMul, hDet⟩

private theorem bars_gauge_fixed_dirac_reduction {m : ℕ}
    (Gred GredInv : Matrix (Fin m) (Fin m) ℝ)
    (hSym : Gred.transpose = Gred) (hMul : Gred * GredInv = 1)
    (X P : Fin (m + 2) → ℝ) :
    -- (a) Exact equivalence of the Bars gauge-fixing surface with the Borel/Cayley coordinate
    ((sp2Q1 (blockDirectSumU Gred) X P = 0 ∧ sp2Q3 X P = 0 ∧
      X (wIdx m) = 1 ∧ P (uIdx m) = 0) ↔
      (X (wIdx m) = 1 ∧ P (uIdx m) = 0 ∧
        X (uIdx m) = -(1 / 2 : ℝ) * (∑ μ : Fin m, ∑ ν : Fin m, X (redIdx μ) * Gred μ ν * X (redIdx ν)) ∧
        P (wIdx m) = -(∑ μ : Fin m, X (redIdx μ) * P (redIdx μ)))) ∧
    -- (b) On the gauge-fixed surface, C = C₀ (det C = 1), Q₂ reduces to G_red⁻¹ and stays first-class,
    --     Dirac brackets are canonical on Fin m, constraints vanish under {·, ·}_D, and SO(G) closes!
    (sp2Q1 (blockDirectSumU Gred) X P = 0 →
      sp2Q3 X P = 0 →
      X (wIdx m) = 1 →
      P (uIdx m) = 0 →
      constraintMatrixC Gred X P = canonicalConstraintMatrixC0 ∧
      constraintMatrixC Gred X P * (-canonicalConstraintMatrixC0) = 1 ∧
      (constraintMatrixC Gred X P).det = 1 ∧
      sp2Q2 (blockDirectSumU GredInv) X P =
        sp2Q2 GredInv (fun μ => X (redIdx μ)) (fun μ => P (redIdx μ)) ∧
      (sp2Q2 (blockDirectSumU GredInv) X P = 0 →
        ∀ α : Fin 4, poissonBracket (sp2Q2 (blockDirectSumU GredInv))
          (secondClassConstraint Gred α) X P = 0) ∧
      (∀ μ ν : Fin m,
        diracBracket Gred (coordX (redIdx μ)) (coordP (redIdx ν)) X P = (if μ = ν then 1 else 0) ∧
        diracBracket Gred (coordX (redIdx μ)) (coordX (redIdx ν)) X P = 0 ∧
        diracBracket Gred (coordP (redIdx μ)) (coordP (redIdx ν)) X P = 0) ∧
      (∀ (α : Fin 4) (f : (Fin (m + 2) → ℝ) → (Fin (m + 2) → ℝ) → ℝ),
        diracBracket Gred (secondClassConstraint Gred α) f X P = 0) ∧
      (∀ A B C D : Fin (m + 2),
        diracBracket Gred (soGenerator (blockDirectSumU Gred) A B)
          (soGenerator (blockDirectSumU Gred) C D) X P =
        poissonBracket (soGenerator (blockDirectSumU Gred) A B)
          (soGenerator (blockDirectSumU Gred) C D) X P)) := by
  have hSymU : (blockDirectSumU Gred).transpose = blockDirectSumU Gred :=
    blockDirectSumU_sym Gred hSym
  have hMulU : blockDirectSumU Gred * blockDirectSumU GredInv = 1 :=
    blockDirectSumU_mul_inv Gred GredInv hMul
  obtain ⟨_, hSymInvU⟩ := inv_sym_of_sym_mul_eq_one _ _ hSymU hMulU
  have hSplit := sp2_quad_split_blockU Gred X P
  have hAlg := sp2_algebra_and_so_closure (blockDirectSumU Gred) (blockDirectSumU GredInv)
    hSymU hMulU X P
  refine ⟨?_, ?_⟩
  · constructor
    · rintro ⟨hQ1, hQ3, hXw, hPu⟩
      refine ⟨hXw, hPu, ?_, ?_⟩
      · rw [hSplit.1, hXw, mul_one] at hQ1
        linarith
      · rw [hSplit.2, hXw, hPu, mul_zero, add_zero, one_mul] at hQ3
        linarith
    · rintro ⟨hXw, hPu, hXu, hPw⟩
      refine ⟨?_, ?_, hXw, hPu⟩
      · rw [hSplit.1, hXw, hXu]
        ring
      · rw [hSplit.2, hXw, hPu, hPw]
        ring
  · intro hQ1 hQ3 hXw hPu
    have hCeq : constraintMatrixC Gred X P = canonicalConstraintMatrixC0 := by
      ext α β
      simp only [constraintMatrixC, Matrix.of_apply]
      have h01 : poissonBracket (sp2Q1 (blockDirectSumU Gred)) sp2Q3 X P = 0 := by
        rw [poisson_antisymm, hAlg.2.1, hQ1]; ring
      have h02 : poissonBracket (sp2Q1 (blockDirectSumU Gred)) gaugeChi1 X P = 0 := by
        unfold poissonBracket
        simp [partialP_sp2Q1, partialP_gaugeChi1]
      have h03 : poissonBracket (sp2Q1 (blockDirectSumU Gred)) gaugeChi2 X P = 1 := by
        unfold poissonBracket
        simp [partialX_sp2Q1 _ hSymU, partialP_sp2Q1, partialX_gaugeChi2, partialP_gaugeChi2,
          blockDirectSumU_mulVec_u, hXw]
      have h12 : poissonBracket sp2Q3 gaugeChi1 X P = -1 := by
        unfold poissonBracket
        simp [partialP_sp2Q3, partialX_gaugeChi1, partialP_gaugeChi1, hXw]
      have h13 : poissonBracket sp2Q3 gaugeChi2 X P = 0 := by
        unfold poissonBracket
        simp [partialX_sp2Q3, partialX_gaugeChi2, partialP_gaugeChi2, hPu]
      have h23 : poissonBracket (@gaugeChi1 m) gaugeChi2 X P = 0 := by
        unfold poissonBracket
        simp only [partialX_gaugeChi1, partialP_gaugeChi1, partialX_gaugeChi2, partialP_gaugeChi2,
          zero_mul, sub_zero]
        refine Finset.sum_eq_zero fun k _ => ?_
        by_cases h1 : wIdx m = k
        · have h2 : uIdx m ≠ k := by
            intro hEq
            have : (uIdx m).val = (wIdx m).val := by rw [hEq, h1]
            simp [uIdx, wIdx] at this
          simp [h1, h2]
        · simp [h1]
      have hDiag0 : ∀ f : (Fin (m + 2) → ℝ) → (Fin (m + 2) → ℝ) → ℝ,
          poissonBracket f f X P = 0 := by
        intro f; unfold poissonBracket; refine Finset.sum_eq_zero fun _ _ => by ring
      fin_cases α <;> fin_cases β <;>
        simp [secondClassConstraint, canonicalConstraintMatrixC0]
      · exact hDiag0 _
      · exact h01
      · exact h02
      · exact h03
      · rw [poisson_antisymm, h01]; ring
      · exact hDiag0 _
      · exact h12
      · exact h13
      · rw [poisson_antisymm, h02]; ring
      · rw [poisson_antisymm, h12]; ring
      · exact hDiag0 _
      · exact h23
      · rw [poisson_antisymm, h03]
      · rw [poisson_antisymm, h13]; ring
      · rw [poisson_antisymm, h23]; ring
      · exact hDiag0 _
    have hCinv : constraintMatrixC Gred X P * (-canonicalConstraintMatrixC0) = 1 := by
      rw [hCeq]
      exact canonicalConstraintMatrixC0_props.1
    have hDet : (constraintMatrixC Gred X P).det = 1 := by
      rw [hCeq]
      exact canonicalConstraintMatrixC0_props.2
    have hQ2Red : sp2Q2 (blockDirectSumU GredInv) X P =
        sp2Q2 GredInv (fun μ => X (redIdx μ)) (fun μ => P (redIdx μ)) := by
      have hS := (sp2_quad_split_blockU GredInv P X).1
      simpa [sp2Q1, sp2Q2, hPu] using hS
    have hQ2FC : sp2Q2 (blockDirectSumU GredInv) X P = 0 →
        ∀ α : Fin 4, poissonBracket (sp2Q2 (blockDirectSumU GredInv))
          (secondClassConstraint Gred α) X P = 0 := by
      intro hQ2 α
      fin_cases α
      · change poissonBracket (sp2Q2 (blockDirectSumU GredInv))
          (sp2Q1 (blockDirectSumU Gred)) X P = 0
        rw [poisson_antisymm, hAlg.1, hQ3]; ring
      · change poissonBracket (sp2Q2 (blockDirectSumU GredInv)) sp2Q3 X P = 0
        rw [poisson_antisymm, hAlg.2.2.1, hQ2]; ring
      · change poissonBracket (sp2Q2 (blockDirectSumU GredInv)) gaugeChi1 X P = 0
        unfold poissonBracket
        simp [partialX_sp2Q2, partialP_sp2Q2 _ hSymInvU, partialX_gaugeChi1, partialP_gaugeChi1,
          blockDirectSumU_mulVec_w, hPu]
      · change poissonBracket (sp2Q2 (blockDirectSumU GredInv)) gaugeChi2 X P = 0
        unfold poissonBracket
        simp [partialX_sp2Q2, partialX_gaugeChi2]
    have hDiracCanon : ∀ μ ν : Fin m,
        diracBracket Gred (coordX (redIdx μ)) (coordP (redIdx ν)) X P = (if μ = ν then 1 else 0) ∧
        diracBracket Gred (coordX (redIdx μ)) (coordX (redIdx ν)) X P = 0 ∧
        diracBracket Gred (coordP (redIdx μ)) (coordP (redIdx ν)) X P = 0 := by
      intro μ ν
      have hNeU : ∀ r : Fin m, redIdx r ≠ uIdx m := by
        intro r hEq
        have := congrArg Fin.val hEq
        simp [redIdx, uIdx] at this
        omega
      have hNeW : ∀ r : Fin m, redIdx r ≠ wIdx m := by
        intro r hEq
        have := congrArg Fin.val hEq
        simp [redIdx, wIdx] at this
        omega
      have hX2 : ∀ r : Fin m, poissonBracket (coordX (redIdx r)) gaugeChi1 X P = 0 := by
        intro r; unfold poissonBracket; simp [partialP_coordX, partialP_gaugeChi1]
      have hX3 : ∀ r : Fin m, poissonBracket (coordX (redIdx r)) gaugeChi2 X P = 0 := by
        intro r; unfold poissonBracket
        simp only [partialX_coordX, partialP_coordX, partialX_gaugeChi2, partialP_gaugeChi2,
          zero_mul, sub_zero]
        refine Finset.sum_eq_zero fun k _ => ?_
        by_cases h1 : redIdx r = k
        · have h2 : uIdx m ≠ k := by rw [← h1]; exact (hNeU r).symm
          simp [h1, h2]
        · simp [h1]
      have hP2 : ∀ r : Fin m, poissonBracket (coordP (redIdx r)) gaugeChi1 X P = 0 := by
        intro r; unfold poissonBracket
        simp only [partialX_coordP, partialP_coordP, partialX_gaugeChi1, partialP_gaugeChi1,
          zero_mul, zero_sub]
        refine Finset.sum_eq_zero fun k _ => ?_
        by_cases h1 : redIdx r = k
        · have h2 : wIdx m ≠ k := by rw [← h1]; exact (hNeW r).symm
          simp [h1, h2]
        · simp [h1]
      have hP3 : ∀ r : Fin m, poissonBracket (coordP (redIdx r)) gaugeChi2 X P = 0 := by
        intro r; unfold poissonBracket; simp [partialX_coordP, partialX_gaugeChi2]
      have hZeroCorr : ∀ f g : (Fin (m + 2) → ℝ) → (Fin (m + 2) → ℝ) → ℝ,
          poissonBracket f gaugeChi1 X P = 0 → poissonBracket f gaugeChi2 X P = 0 →
          poissonBracket g gaugeChi1 X P = 0 → poissonBracket g gaugeChi2 X P = 0 →
          diracBracket Gred f g X P = poissonBracket f g X P := by
        intro f g hf2 hf3 hg2 hg3
        unfold diracBracket
        have hSum :
            (∑ α : Fin 4, ∑ β : Fin 4,
              poissonBracket f (secondClassConstraint Gred α) X P *
                (-canonicalConstraintMatrixC0) α β *
                poissonBracket (secondClassConstraint Gred β) g X P) = 0 := by
          have hg2' : poissonBracket gaugeChi1 g X P = 0 := by rw [poisson_antisymm, hg2]; ring
          have hg3' : poissonBracket gaugeChi2 g X P = 0 := by rw [poisson_antisymm, hg3]; ring
          simp [Fin.sum_univ_four, secondClassConstraint, canonicalConstraintMatrixC0,
            hf2, hf3, hg2', hg3']
        rw [hSum, sub_zero]
      refine ⟨?_, ?_, ?_⟩
      · rw [hZeroCorr _ _ (hX2 μ) (hX3 μ) (hP2 ν) (hP3 ν)]
        unfold poissonBracket
        simp only [partialX_coordX, partialP_coordX, partialX_coordP, partialP_coordP,
          zero_mul, sub_zero]
        by_cases hEq : μ = ν
        · subst hEq
          rw [Finset.sum_eq_single (redIdx μ)]
          · simp
          · intro k _ hk; simp [Ne.symm hk]
          · intro hAbs; exact absurd (Finset.mem_univ _) hAbs
        · simp only [hEq, ↓reduceIte]
          refine Finset.sum_eq_zero fun k _ => ?_
          by_cases h1 : redIdx μ = k
          · have h2 : redIdx ν ≠ k := by
              rw [← h1]
              intro hE
              apply hEq
              exact Fin.ext (congrArg Fin.val hE).symm
            simp [h1, h2]
          · simp [h1]
      · rw [hZeroCorr _ _ (hX2 μ) (hX3 μ) (hX2 ν) (hX3 ν)]
        unfold poissonBracket; simp [partialP_coordX]
      · rw [hZeroCorr _ _ (hP2 μ) (hP3 μ) (hP2 ν) (hP3 ν)]
        unfold poissonBracket; simp [partialX_coordP]
    have hDiracPhi : ∀ (α : Fin 4) (f : (Fin (m + 2) → ℝ) → (Fin (m + 2) → ℝ) → ℝ),
        diracBracket Gred (secondClassConstraint Gred α) f X P = 0 := by
      intro α f
      unfold diracBracket
      have hRow : ∀ γ : Fin 4,
          (∑ β : Fin 4,
            poissonBracket (secondClassConstraint Gred α) (secondClassConstraint Gred β) X P *
              (-canonicalConstraintMatrixC0) β γ) =
          (if α = γ then (1 : ℝ) else 0) := by
        intro γ
        have hEntry :
            (∑ β : Fin 4,
              constraintMatrixC Gred X P α β * (-canonicalConstraintMatrixC0) β γ) =
            (constraintMatrixC Gred X P * (-canonicalConstraintMatrixC0)) α γ :=
          Matrix.mul_apply.symm
        change (∑ β : Fin 4,
            constraintMatrixC Gred X P α β * (-canonicalConstraintMatrixC0) β γ) = _
        rw [hEntry, hCeq, canonicalConstraintMatrixC0_props.1, Matrix.one_apply]
      have hSwap :
          (∑ β : Fin 4, ∑ γ : Fin 4,
            poissonBracket (secondClassConstraint Gred α) (secondClassConstraint Gred β) X P *
              (-canonicalConstraintMatrixC0) β γ *
              poissonBracket (secondClassConstraint Gred γ) f X P) =
          poissonBracket (secondClassConstraint Gred α) f X P := by
        rw [Finset.sum_comm]
        calc
          ∑ γ : Fin 4, ∑ β : Fin 4,
              poissonBracket (secondClassConstraint Gred α) (secondClassConstraint Gred β) X P *
                (-canonicalConstraintMatrixC0) β γ *
                poissonBracket (secondClassConstraint Gred γ) f X P
              = ∑ γ : Fin 4,
                  (∑ β : Fin 4,
                    poissonBracket (secondClassConstraint Gred α) (secondClassConstraint Gred β) X P *
                      (-canonicalConstraintMatrixC0) β γ) *
                  poissonBracket (secondClassConstraint Gred γ) f X P := by
                    refine Finset.sum_congr rfl fun γ _ => (Finset.sum_mul _ _ _).symm
          _ = ∑ γ : Fin 4, (if α = γ then (1 : ℝ) else 0) *
                poissonBracket (secondClassConstraint Gred γ) f X P := by
                  refine Finset.sum_congr rfl fun γ _ => by rw [hRow γ]
          _ = poissonBracket (secondClassConstraint Gred α) f X P := by
                  simp
      rw [hSwap, sub_self]
    have hDiracSO : ∀ A B C D : Fin (m + 2),
        diracBracket Gred (soGenerator (blockDirectSumU Gred) A B)
          (soGenerator (blockDirectSumU Gred) C D) X P =
        poissonBracket (soGenerator (blockDirectSumU Gred) A B)
          (soGenerator (blockDirectSumU Gred) C D) X P := by
      intro A B C D
      unfold diracBracket
      have hL1 := (hAlg.2.2.2.1 A B).1
      have hL3 := (hAlg.2.2.2.1 A B).2.2
      have hR1 : poissonBracket (sp2Q1 (blockDirectSumU Gred))
          (soGenerator (blockDirectSumU Gred) C D) X P = 0 := by
        rw [poisson_antisymm, (hAlg.2.2.2.1 C D).1]; ring
      have hR3 : poissonBracket sp2Q3 (soGenerator (blockDirectSumU Gred) C D) X P = 0 := by
        rw [poisson_antisymm, (hAlg.2.2.2.1 C D).2.2]; ring
      have hSum :
          (∑ α : Fin 4, ∑ β : Fin 4,
            poissonBracket (soGenerator (blockDirectSumU Gred) A B)
              (secondClassConstraint Gred α) X P *
              (-canonicalConstraintMatrixC0) α β *
              poissonBracket (secondClassConstraint Gred β)
                (soGenerator (blockDirectSumU Gred) C D) X P) = 0 := by
        simp [Fin.sum_univ_four, secondClassConstraint, canonicalConstraintMatrixC0,
          hL1, hL3, hR1, hR3]
      rw [hSum, sub_zero]
    exact ⟨hCeq, hCinv, hDet, hQ2Red, hQ2FC, hDiracCanon, hDiracPhi, hDiracSO⟩

private theorem l42_and_l52_reduced_mass_shell :
    (gramD31.transpose = gramD31 ∧ gramD31 * gramD31 = 1 ∧
      ∀ p : Fin 4 → ℝ,
        sp2Q2 gramD31 0 p = 0 ↔ p 0 ^ 2 = p 1 ^ 2 + p 2 ^ 2 + p 3 ^ 2) ∧
    (gramD41.transpose = gramD41 ∧ gramD41 * gramD41Inv = 1 ∧
      ∀ p : Fin 5 → ℝ,
        sp2Q2 gramD41Inv 0 p = 0 ↔
          p 0 ^ 2 = p 1 ^ 2 + p 2 ^ 2 + p 3 ^ 2 + (1 / 2 : ℝ) * p 4 ^ 2) := by
  have hD31Sym : gramD31.transpose = gramD31 := by
    ext i j; fin_cases i <;> fin_cases j <;> simp [gramD31]
  have hD31Mul : gramD31 * gramD31 = 1 := by
    ext i j; fin_cases i <;> fin_cases j <;> simp [gramD31, Matrix.mul_apply, Fin.sum_univ_four]
  have hD31Mass : ∀ p : Fin 4 → ℝ,
      sp2Q2 gramD31 0 p = 0 ↔ p 0 ^ 2 = p 1 ^ 2 + p 2 ^ 2 + p 3 ^ 2 := by
    intro p
    unfold sp2Q2
    simp only [gramD31, Fin.sum_univ_four, Matrix.diagonal_apply, Fin.isValue]
    norm_num
    constructor <;> intro h <;> linarith
  have hD41Sym : gramD41.transpose = gramD41 := by
    ext i j; fin_cases i <;> fin_cases j <;> simp [gramD41]
  have hD41Mul : gramD41 * gramD41Inv = 1 := by
    ext i j; fin_cases i <;> fin_cases j <;>
      simp [gramD41, gramD41Inv, Matrix.mul_apply, Fin.sum_univ_five]
  have hD41Mass : ∀ p : Fin 5 → ℝ,
      sp2Q2 gramD41Inv 0 p = 0 ↔
        p 0 ^ 2 = p 1 ^ 2 + p 2 ^ 2 + p 3 ^ 2 + (1 / 2 : ℝ) * p 4 ^ 2 := by
    intro p
    unfold sp2Q2
    simp only [gramD41Inv, Fin.sum_univ_five, Matrix.diagonal_apply, Fin.isValue]
    norm_num
    constructor <;> intro h <;> linarith
  exact ⟨⟨hD31Sym, hD31Mul, hD31Mass⟩, ⟨hD41Sym, hD41Mul, hD41Mass⟩⟩

/-- Exact `E₈` simple-root matrix `R` over `ℚ` whose rows satisfy `R * Rᵀ = gramE8` and `det R = ±1`. -/
private def e8SimpleRootMat : Matrix (Fin 8) (Fin 8) ℚ :=
  !![1, -1, 0, 0, 0, 0, 0, 0;
     0, 1, -1, 0, 0, 0, 0, 0;
     0, 0, 1, -1, 0, 0, 0, 0;
     0, 0, 0, 1, -1, 0, 0, 0;
     0, 0, 0, 0, 1, -1, 0, 0;
     0, 0, 0, 0, 0, 1, -1, 0;
     -(1 / 2), -(1 / 2), -(1 / 2), -(1 / 2), -(1 / 2), -(1 / 2), 1 / 2, -(1 / 2);
     0, 0, 0, 0, 0, 1, 1, 0]

/-- Explicit `8 × 8` rational inverse `R⁻¹` of `e8SimpleRootMat` proving `det R ≠ 0` and
    `vᵀ gramE8 v > 0` for all `v ≠ 0`. -/
private def e8SimpleRootInv : Matrix (Fin 8) (Fin 8) ℚ :=
  !![1, 1, 1, 1, 1, 1 / 2, 0, 1 / 2;
     0, 1, 1, 1, 1, 1 / 2, 0, 1 / 2;
     0, 0, 1, 1, 1, 1 / 2, 0, 1 / 2;
     0, 0, 0, 1, 1, 1 / 2, 0, 1 / 2;
     0, 0, 0, 0, 1, 1 / 2, 0, 1 / 2;
     0, 0, 0, 0, 0, 1 / 2, 0, 1 / 2;
     0, 0, 0, 0, 0, -(1 / 2), 0, 1 / 2;
     -1, -2, -3, -4, -5, -(7 / 2), -2, -(5 / 2)]

/-- Unit-lower-triangular row-elimination matrix `L` reducing row-swapped `e8SimpleRootMat` to
    upper-triangular `e8UpperMat` with diagonal `(1, 1, 1, 1, 1, 1, 2, -1/2)` (`det = -1`). -/
private def e8ElimMat : Matrix (Fin 8) (Fin 8) ℚ :=
  !![1, 0, 0, 0, 0, 0, 0, 0;
     0, 1, 0, 0, 0, 0, 0, 0;
     0, 0, 1, 0, 0, 0, 0, 0;
     0, 0, 0, 1, 0, 0, 0, 0;
     0, 0, 0, 0, 1, 0, 0, 0;
     0, 0, 0, 0, 0, 1, 0, 0;
     0, 0, 0, 0, 0, -1, 1, 0;
     1 / 2, 1, 3 / 2, 2, 5 / 2, 7 / 4, 5 / 4, 1]

/-- Permutation matrix swapping rows `6` and `7` of `e8SimpleRootMat`. -/
private def e8Swap67 : Matrix (Fin 8) (Fin 8) ℚ :=
  Matrix.of fun i j =>
    if (i.val = 6 ∧ j.val = 7) ∨ (i.val = 7 ∧ j.val = 6) ∨ (i.val < 6 ∧ i = j) then 1 else 0

/-- Row-swapped `E₈` simple-root matrix `e8Swap67 * e8SimpleRootMat`. -/
private def e8SwappedMat : Matrix (Fin 8) (Fin 8) ℚ :=
  !![1, -1, 0, 0, 0, 0, 0, 0;
     0, 1, -1, 0, 0, 0, 0, 0;
     0, 0, 1, -1, 0, 0, 0, 0;
     0, 0, 0, 1, -1, 0, 0, 0;
     0, 0, 0, 0, 1, -1, 0, 0;
     0, 0, 0, 0, 0, 1, -1, 0;
     0, 0, 0, 0, 0, 1, 1, 0;
     -(1 / 2), -(1 / 2), -(1 / 2), -(1 / 2), -(1 / 2), -(1 / 2), 1 / 2, -(1 / 2)]

/-- Upper-triangular reduced form `e8ElimMat * e8SwappedMat` (`det = -1`). -/
private def e8UpperMat : Matrix (Fin 8) (Fin 8) ℚ :=
  !![1, -1, 0, 0, 0, 0, 0, 0;
     0, 1, -1, 0, 0, 0, 0, 0;
     0, 0, 1, -1, 0, 0, 0, 0;
     0, 0, 0, 1, -1, 0, 0, 0;
     0, 0, 0, 0, 1, -1, 0, 0;
     0, 0, 0, 0, 0, 1, -1, 0;
     0, 0, 0, 0, 0, 0, 2, 0;
     0, 0, 0, 0, 0, 0, 0, -(1 / 2)]

private theorem e8_simple_root_factor :
    e8SimpleRootMat * e8SimpleRootMat.transpose = gramE8.map (Int.cast : ℤ → ℚ) := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [e8SimpleRootMat, gramE8, Matrix.mul_apply, Fin.sum_univ_eight] <;> norm_num

private theorem e8_simple_root_inv : e8SimpleRootMat * e8SimpleRootInv = 1 := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [e8SimpleRootMat, e8SimpleRootInv, Matrix.mul_apply, Fin.sum_univ_eight] <;> norm_num

private theorem e8_swap_mul : e8Swap67 * e8SimpleRootMat = e8SwappedMat := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [e8Swap67, e8SimpleRootMat, e8SwappedMat, Matrix.mul_apply, Fin.sum_univ_eight]

private theorem e8_elim_mul : e8ElimMat * e8SwappedMat = e8UpperMat := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [e8ElimMat, e8SwappedMat, e8UpperMat, Matrix.mul_apply, Fin.sum_univ_eight] <;> norm_num

private theorem e8_swap_sq : e8Swap67 * e8Swap67 = 1 := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [e8Swap67, Matrix.mul_apply, Fin.sum_univ_eight]

private theorem gramE8_det_and_posdef :
    gramE8.det = 1 ∧
    (∀ v : Fin 8 → ℝ, v ≠ 0 →
      0 < ∑ i : Fin 8, ∑ j : Fin 8, v i * (gramE8 i j : ℝ) * v j) := by
  have hFactor := e8_simple_root_factor
  have hInv := e8_simple_root_inv
  have hSwapMul := e8_swap_mul
  have hElimMul := e8_elim_mul
  have hSwapSq := e8_swap_sq
  have hElimLow : e8ElimMat.BlockTriangular OrderDual.toDual := by
    intro i j hij
    have hlt : i.val < j.val := hij
    fin_cases i <;> fin_cases j <;> first | (exfalso; dsimp at hlt; omega) | rfl
  have hDetElim : e8ElimMat.det = 1 := by
    rw [Matrix.det_of_isLowerTriangular e8ElimMat hElimLow]
    simp [e8ElimMat, Fin.prod_univ_eight]
  have hUUpper : e8UpperMat.BlockTriangular id := by
    intro i j hij
    have hlt : j.val < i.val := hij
    fin_cases i <;> fin_cases j <;> first | (exfalso; dsimp at hlt; omega) | rfl
  have hDetU : e8UpperMat.det = -1 := by
    rw [Matrix.det_of_isUpperTriangular hUUpper]
    simp [e8UpperMat, Fin.prod_univ_eight]
  have hSwapDetSq : e8Swap67.det ^ 2 = 1 := by
    calc
      e8Swap67.det ^ 2 = (e8Swap67 * e8Swap67).det := by rw [Matrix.det_mul, sq]
      _ = 1 := by rw [hSwapSq, Matrix.det_one]
  have hDetRSq : e8SimpleRootMat.det ^ 2 = 1 := by
    have hEqU : e8ElimMat * (e8Swap67 * e8SimpleRootMat) = e8UpperMat := by
      rw [hSwapMul, hElimMul]
    have h1 : (e8UpperMat.det) ^ 2 = (e8ElimMat.det * (e8Swap67.det * e8SimpleRootMat.det)) ^ 2 := by
      rw [← hEqU, Matrix.det_mul, Matrix.det_mul]
    rw [hDetU, hDetElim] at h1
    have h2 : (1 : ℚ) = e8Swap67.det ^ 2 * e8SimpleRootMat.det ^ 2 := by
      linear_combination h1
    rw [hSwapDetSq, one_mul] at h2
    exact h2.symm
  have hDetE8Q : (gramE8.map (Int.cast : ℤ → ℚ)).det = 1 := by
    rw [← hFactor, Matrix.det_mul, Matrix.det_transpose, ← sq, hDetRSq]
  have hDetE8 : gramE8.det = 1 := by
    have hMap := (Int.castRingHom ℚ).map_det gramE8
    have hCast : (gramE8.det : ℚ) = 1 := by
      change (gramE8.det : ℚ) = (gramE8.map (Int.cast : ℤ → ℚ)).det at hMap
      rw [hMap, hDetE8Q]
    exact_mod_cast hCast
  have hPos : ∀ v : Fin 8 → ℝ, v ≠ 0 →
      0 < ∑ i : Fin 8, ∑ j : Fin 8, v i * (gramE8 i j : ℝ) * v j := by
    intro v hv
    let R : Matrix (Fin 8) (Fin 8) ℝ := e8SimpleRootMat.map (Rat.cast : ℚ → ℝ)
    let RInv : Matrix (Fin 8) (Fin 8) ℝ := e8SimpleRootInv.map (Rat.cast : ℚ → ℝ)
    have hRRt : R * R.transpose = gramE8.map (Int.cast : ℤ → ℝ) := by
      have hMap := congrArg (Matrix.map · (Rat.cast : ℚ → ℝ)) hFactor
      ext i j
      have hij := congrFun (congrFun hMap i) j
      simpa [R, Matrix.mul_apply, Matrix.map_apply, Rat.cast_sum, Rat.cast_mul] using hij
    have hRRInv : R * RInv = 1 := by
      have hMap := congrArg (Matrix.map · (Rat.cast : ℚ → ℝ)) hInv
      ext i j
      have hij := congrFun (congrFun hMap i) j
      simpa [R, RInv, Matrix.mul_apply, Matrix.map_apply, Rat.cast_sum, Rat.cast_mul,
        Matrix.one_apply, apply_ite (Rat.cast : ℚ → ℝ)] using hij
    have hQuad :
        (∑ k : Fin 8, (R.transpose.mulVec v k) ^ 2) =
        ∑ i : Fin 8, ∑ j : Fin 8, v i * (gramE8 i j : ℝ) * v j := by
      have hRHS : (∑ k : Fin 8, (R.transpose.mulVec v k) ^ 2) =
          ∑ k : Fin 8, ∑ i : Fin 8, ∑ j : Fin 8, v i * (R i k * R j k) * v j := by
        refine Finset.sum_congr rfl fun k _ => ?_
        rw [sq, Matrix.mulVec, dotProduct, Finset.sum_mul]
        refine Finset.sum_congr rfl fun i _ => ?_
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun j _ => ?_
        simp only [Matrix.transpose_apply]
        ring
      calc
        ∑ k : Fin 8, (R.transpose.mulVec v k) ^ 2
            = ∑ k : Fin 8, ∑ i : Fin 8, ∑ j : Fin 8, v i * (R i k * R j k) * v j := hRHS
        _ = ∑ i : Fin 8, ∑ k : Fin 8, ∑ j : Fin 8, v i * (R i k * R j k) * v j := Finset.sum_comm
        _ = ∑ i : Fin 8, ∑ j : Fin 8, ∑ k : Fin 8, v i * (R i k * R j k) * v j :=
              Finset.sum_congr rfl fun _ _ => Finset.sum_comm
        _ = ∑ i : Fin 8, ∑ j : Fin 8, v i * (gramE8 i j : ℝ) * v j := by
              refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
              have hEntry : (gramE8 i j : ℝ) = ∑ k : Fin 8, R i k * R j k := by
                have hij := congrFun (congrFun hRRt i) j
                simpa [Matrix.mul_apply, Matrix.transpose_apply] using hij.symm
              rw [hEntry, Finset.mul_sum, Finset.sum_mul]
    rw [← hQuad]
    have hRtNe : R.transpose.mulVec v ≠ 0 := by
      intro h0
      apply hv
      have hTInv : RInv.transpose * R.transpose = 1 := by
        have h1 := congrArg Matrix.transpose hRRInv
        simpa [Matrix.transpose_mul] using h1
      calc
        v = (RInv.transpose * R.transpose).mulVec v := by rw [hTInv, Matrix.one_mulVec]
        _ = RInv.transpose.mulVec (R.transpose.mulVec v) := (Matrix.mulVec_mulVec _ _ _).symm
        _ = 0 := by rw [h0, Matrix.mulVec_zero]
    have hEx : ∃ k : Fin 8, R.transpose.mulVec v k ≠ 0 := by
      by_contra hAll
      push Not at hAll
      exact hRtNe (funext hAll)
    rcases hEx with ⟨k₀, hk₀⟩
    have hPosK : 0 < (R.transpose.mulVec v k₀) ^ 2 := sq_pos_of_ne_zero hk₀
    have hLe : (R.transpose.mulVec v k₀) ^ 2 ≤ ∑ k : Fin 8, (R.transpose.mulVec v k) ^ 2 :=
      Finset.single_le_sum (fun _ _ => sq_nonneg _) (Finset.mem_univ k₀)
    linarith
  exact ⟨hDetE8, hPos⟩

private theorem gram_block_det_u {m : ℕ} (A : Matrix (Fin m) (Fin m) ℤ) :
    (Matrix.of fun i j : Fin (m + 2) =>
      if hi : i.val < m then
        if hj : j.val < m then A ⟨i.val, hi⟩ ⟨j.val, hj⟩ else 0
      else if j.val < m then 0
      else if (i.val = m ∧ j.val = m + 1) ∨ (i.val = m + 1 ∧ j.val = m) then 1
      else 0).det = -A.det := by
  let e : Fin m ⊕ Fin 2 ≃ Fin (m + 2) := finSumFinEquiv
  let M : Matrix (Fin (m + 2)) (Fin (m + 2)) ℤ :=
    Matrix.of fun i j =>
      if hi : i.val < m then
        if hj : j.val < m then A ⟨i.val, hi⟩ ⟨j.val, hj⟩ else 0
      else if j.val < m then 0
      else if (i.val = m ∧ j.val = m + 1) ∨ (i.val = m + 1 ∧ j.val = m) then 1
      else 0
  have hSub : M.submatrix e e = Matrix.fromBlocks A 0 0 gramU2 := by
    ext x y
    cases x with
    | inl i =>
      cases y with
      | inl j =>
        simp [M, e, finSumFinEquiv_apply_left, i.isLt, j.isLt]
      | inr j =>
        have hj : ¬ (m + j.val < m) := by omega
        simp [M, e, finSumFinEquiv_apply_left, finSumFinEquiv_apply_right, i.isLt, hj]
    | inr i =>
      cases y with
      | inl j =>
        have hi : ¬ (m + i.val < m) := by omega
        simp [M, e, finSumFinEquiv_apply_left, finSumFinEquiv_apply_right, hi, j.isLt]
      | inr j =>
        have hi : ¬ (m + i.val < m) := by omega
        have hj : ¬ (m + j.val < m) := by omega
        fin_cases i <;> fin_cases j <;>
          simp [M, e, gramU2, finSumFinEquiv_apply_right, hi, hj]
  have hDetEq : M.det = (M.submatrix e e).det := by
    rw [← Matrix.det_reindex_self e.symm M, Matrix.reindex_apply]
    rfl
  have hDetU2 : gramU2.det = -1 := by
    simp [gramU2, Matrix.det_fin_two]
  rw [hDetEq, hSub, Matrix.det_fromBlocks_zero₁₂, hDetU2, mul_neg_one]

private theorem ftheory_elliptic_fiber_ii102_and_torus_metric :
    gramE8.det = 1 ∧
    gramE10.det = -1 ∧
    gramU2.det = -1 ∧
    ((∑ i : Fin 2, ∑ j : Fin 2,
        (![1, 1] : Fin 2 → ℝ) i * (gramU2 i j : ℝ) * (![1, 1] : Fin 2 → ℝ) j) = 2 ∧
      0 < (∑ i : Fin 2, ∑ j : Fin 2,
        (![1, 1] : Fin 2 → ℝ) i * (gramU2 i j : ℝ) * (![1, 1] : Fin 2 → ℝ) j) ∧
      (∑ i : Fin 2, ∑ j : Fin 2,
        (![1, -1] : Fin 2 → ℝ) i * (gramU2 i j : ℝ) * (![1, -1] : Fin 2 → ℝ) j) = -2 ∧
      (∑ i : Fin 2, ∑ j : Fin 2,
        (![1, -1] : Fin 2 → ℝ) i * (gramU2 i j : ℝ) * (![1, -1] : Fin 2 → ℝ) j) < 0) ∧
    gramII102.det = 1 ∧
    (∀ i : Fin 12, Even (gramII102 i i)) ∧
    (∀ v : Fin 8 → ℝ, v ≠ 0 →
      0 < ∑ i : Fin 8, ∑ j : Fin 8, v i * (gramE8 i j : ℝ) * v j) ∧
    sl2zS.det = 1 ∧
    sl2zT.det = 1 ∧
    sl2zS * sl2zS = -(1 : Matrix (Fin 2) (Fin 2) ℤ) ∧
    (sl2zS * sl2zT) ^ 3 = -(1 : Matrix (Fin 2) (Fin 2) ℤ) ∧
    liftU2To12 sl2zS ^ 4 = 1 ∧
    (liftU2To12 sl2zS * liftU2To12 sl2zT) ^ 6 = 1 ∧
    (∀ i : Fin 12, i.val < 10 →
      (liftU2To12 sl2zS).mulVec (Pi.single i (1 : ℤ)) = Pi.single i (1 : ℤ) ∧
      (liftU2To12 sl2zT).mulVec (Pi.single i (1 : ℤ)) = Pi.single i (1 : ℤ)) ∧
    sl2zS.transpose * omegaU2 * sl2zS = omegaU2 ∧
    sl2zT.transpose * omegaU2 * sl2zT = omegaU2 ∧
    sl2zS.transpose * gramU2 * sl2zS = -gramU2 ∧
    sl2zS.transpose * gramU2 * sl2zS ≠ gramU2 ∧
    sl2zT.transpose * gramU2 * sl2zT ≠ gramU2 ∧
    (∀ τ : ℂ, 0 < τ.im →
      (torusMetricM τ).transpose = torusMetricM τ ∧
      (torusMetricM τ).det = 1 ∧
      0 < (torusMetricM τ).trace ∧
      (∀ v : Fin 2 → ℝ, v ≠ 0 →
        0 < ∑ i : Fin 2, ∑ j : Fin 2, v i * torusMetricM τ i j * v j) ∧
      (∀ a b c d : ℤ, a * d - b * c = 1 →
        0 < (mobiusAct a b c d τ).im ∧
        let γ : Matrix (Fin 2) (Fin 2) ℝ := !![(a : ℝ), (b : ℝ); (c : ℝ), (d : ℝ)]
        torusMetricM (mobiusAct a b c d τ) = γ * torusMetricM τ * γ.transpose) ∧
      torusMetricM (-(1 / τ)) =
        (sl2zS.map (Int.cast : ℤ → ℝ)) * torusMetricM τ *
          (sl2zS.map (Int.cast : ℤ → ℝ)).transpose ∧
      torusMetricM (-(1 / τ)) =
        (sl2zS.map (Int.cast : ℤ → ℝ)).transpose * torusMetricM τ *
          (sl2zS.map (Int.cast : ℤ → ℝ)) ∧
      torusMetricM (τ + 1) =
        (sl2zT.map (Int.cast : ℤ → ℝ)) * torusMetricM τ *
          (sl2zT.map (Int.cast : ℤ → ℝ)).transpose) := by
  have hE8 := gramE8_det_and_posdef
  have hE10Det : gramE10.det = -1 := by
    have h := gram_block_det_u gramE8
    simpa [gramE10, hE8.1] using h
  have hU2Det : gramU2.det = -1 := by simp [gramU2, Matrix.det_fin_two]
  have hU2Inertia :
      (∑ i : Fin 2, ∑ j : Fin 2,
        (![1, 1] : Fin 2 → ℝ) i * (gramU2 i j : ℝ) * (![1, 1] : Fin 2 → ℝ) j) = 2 ∧
      0 < (∑ i : Fin 2, ∑ j : Fin 2,
        (![1, 1] : Fin 2 → ℝ) i * (gramU2 i j : ℝ) * (![1, 1] : Fin 2 → ℝ) j) ∧
      (∑ i : Fin 2, ∑ j : Fin 2,
        (![1, -1] : Fin 2 → ℝ) i * (gramU2 i j : ℝ) * (![1, -1] : Fin 2 → ℝ) j) = -2 ∧
      (∑ i : Fin 2, ∑ j : Fin 2,
        (![1, -1] : Fin 2 → ℝ) i * (gramU2 i j : ℝ) * (![1, -1] : Fin 2 → ℝ) j) < 0 := by
    have hPos : (∑ i : Fin 2, ∑ j : Fin 2,
        (![1, 1] : Fin 2 → ℝ) i * (gramU2 i j : ℝ) * (![1, 1] : Fin 2 → ℝ) j) = 2 := by
      simp [gramU2, Fin.sum_univ_two]
      norm_num
    have hNeg : (∑ i : Fin 2, ∑ j : Fin 2,
        (![1, -1] : Fin 2 → ℝ) i * (gramU2 i j : ℝ) * (![1, -1] : Fin 2 → ℝ) j) = -2 := by
      simp [gramU2, Fin.sum_univ_two]
      norm_num
    exact ⟨hPos, by linarith, hNeg, by linarith⟩
  have hII102Det : gramII102.det = 1 := by
    have h := gram_block_det_u gramE10
    simpa [gramII102, hE10Det] using h
  have hEven : ∀ i : Fin 12, Even (gramII102 i i) := by
    intro i
    fin_cases i <;> simp [gramII102, gramE10, gramE8]
  have hSDet : sl2zS.det = 1 := by simp [sl2zS, Matrix.det_fin_two]
  have hTDet : sl2zT.det = 1 := by simp [sl2zT, Matrix.det_fin_two]
  have hS2 : sl2zS * sl2zS = -(1 : Matrix (Fin 2) (Fin 2) ℤ) := by
    ext i j; fin_cases i <;> fin_cases j <;> simp [sl2zS, Matrix.mul_apply, Fin.sum_univ_two]
  have hST3 : (sl2zS * sl2zT) ^ 3 = -(1 : Matrix (Fin 2) (Fin 2) ℤ) := by
    rw [pow_succ, pow_succ, pow_one]
    ext i j; fin_cases i <;> fin_cases j <;>
      simp [sl2zS, sl2zT, Matrix.mul_apply, Fin.sum_univ_two]
  have hLiftMul : ∀ A B : Matrix (Fin 2) (Fin 2) ℤ,
      liftU2To12 A * liftU2To12 B = liftU2To12 (A * B) := by
    intro A B
    ext i j
    rw [Matrix.mul_apply, sum_fin_add_two (m := 10)]
    by_cases hi : i.val < 10 <;> by_cases hj : j.val < 10
    · have hu : liftU2To12 A i (uIdx 10) = 0 := by
        have hne : i ≠ uIdx 10 := fun h => by have := congrArg Fin.val h; simp [uIdx] at this; omega
        simp [liftU2To12, hi, hne]
      have hw : liftU2To12 A i (wIdx 10) = 0 := by
        have hne : i ≠ wIdx 10 := fun h => by have := congrArg Fin.val h; simp [wIdx] at this; omega
        simp [liftU2To12, hi, hne]
      rw [hu, hw, zero_mul, zero_mul, add_zero, add_zero]
      rw [Finset.sum_eq_single (⟨i.val, hi⟩ : Fin 10)]
      · have hEq : redIdx (⟨i.val, hi⟩ : Fin 10) = i := Fin.ext rfl
        simp [liftU2To12, hi, hEq]
      · intro μ _ hμ
        have hne : i ≠ redIdx μ := fun h => hμ (Fin.ext (congrArg Fin.val h).symm)
        simp [liftU2To12, hi, hne]
      · intro hAbs; exact absurd (Finset.mem_univ _) hAbs
    · have hSum : (∑ μ : Fin 10, liftU2To12 A i (redIdx μ) * liftU2To12 B (redIdx μ) j) = 0 := by
        refine Finset.sum_eq_zero fun μ _ => ?_
        have hlt : (redIdx μ).val < 10 := μ.isLt
        have hne : redIdx μ ≠ j := fun h => hj (h ▸ hlt)
        have hB0 : liftU2To12 B (redIdx μ) j = 0 := by
          simp [liftU2To12, hlt, hne]
        rw [hB0, mul_zero]
      have hu : liftU2To12 A i (uIdx 10) = 0 := by
        have hne : i ≠ uIdx 10 := fun h => by have := congrArg Fin.val h; simp [uIdx] at this; omega
        simp [liftU2To12, hi, hne]
      have hw : liftU2To12 A i (wIdx 10) = 0 := by
        have hne : i ≠ wIdx 10 := fun h => by have := congrArg Fin.val h; simp [wIdx] at this; omega
        simp [liftU2To12, hi, hne]
      have hne : i ≠ j := fun h => hj (h ▸ hi)
      rw [hSum, hu, hw, zero_mul, zero_mul, add_zero, add_zero]
      simp [liftU2To12, hi, hne]
    · have hSum : (∑ μ : Fin 10, liftU2To12 A i (redIdx μ) * liftU2To12 B (redIdx μ) j) = 0 := by
        refine Finset.sum_eq_zero fun μ _ => ?_
        simp [liftU2To12, redIdx, hi, μ.isLt]
      have hu : liftU2To12 B (uIdx 10) j = 0 := by simp [liftU2To12, uIdx, hj]
      have hw : liftU2To12 B (wIdx 10) j = 0 := by simp [liftU2To12, wIdx, hj]
      rw [hSum, hu, hw, mul_zero, mul_zero, add_zero, add_zero]
      simp [liftU2To12, hi, hj]
    · have hSum : (∑ μ : Fin 10, liftU2To12 A i (redIdx μ) * liftU2To12 B (redIdx μ) j) = 0 := by
        refine Finset.sum_eq_zero fun μ _ => ?_
        simp [liftU2To12, redIdx, hi, μ.isLt]
      rw [hSum, zero_add]
      simp [liftU2To12, Matrix.mul_apply, Fin.sum_univ_two, uIdx, wIdx, hi, hj]
  have hLiftOne : liftU2To12 (1 : Matrix (Fin 2) (Fin 2) ℤ) = 1 := by
    ext i j
    by_cases hi : i.val < 10 <;> by_cases hj : j.val < 10
    · simp [liftU2To12, hi, Matrix.one_apply]
    · have hne : i ≠ j := fun h => hj (h ▸ hi)
      simp [liftU2To12, hi, hne, Matrix.one_apply]
    · have hne : i ≠ j := fun h => hi (h.symm ▸ hj)
      simp [liftU2To12, hi, hj, hne, Matrix.one_apply]
    · simp only [liftU2To12, Matrix.of_apply, Matrix.one_apply, hi, hj, ↓reduceDIte]
      have hIff : (⟨i.val - 10, by omega⟩ : Fin 2) = ⟨j.val - 10, by omega⟩ ↔ i = j := by
        constructor
        · intro hEq; apply Fin.ext; have := congrArg Fin.val hEq; dsimp at this; omega
        · intro hEq; subst hEq; rfl
      simp [hIff]
  have hS4 : liftU2To12 sl2zS ^ 4 = 1 := by
    have hS4_2 : sl2zS * sl2zS * (sl2zS * sl2zS) = 1 := by
      rw [hS2]; simp
    calc
      liftU2To12 sl2zS ^ 4
          = (liftU2To12 sl2zS * liftU2To12 sl2zS) * (liftU2To12 sl2zS * liftU2To12 sl2zS) := by
              rw [show (4 : ℕ) = 2 + 2 from rfl, pow_add, sq]
      _ = liftU2To12 (sl2zS * sl2zS * (sl2zS * sl2zS)) := by
              rw [hLiftMul sl2zS sl2zS, hLiftMul]
      _ = 1 := by rw [hS4_2, hLiftOne]
  have hST6 : (liftU2To12 sl2zS * liftU2To12 sl2zT) ^ 6 = 1 := by
    have hST6_2 : (sl2zS * sl2zT) ^ 3 * (sl2zS * sl2zT) ^ 3 = 1 := by
      rw [hST3]; simp
    have hLiftPow3 : liftU2To12 (sl2zS * sl2zT) ^ 3 = liftU2To12 ((sl2zS * sl2zT) ^ 3) := by
      rw [pow_succ, pow_succ, pow_one, pow_succ, pow_succ, pow_one, hLiftMul, hLiftMul]
    calc
      (liftU2To12 sl2zS * liftU2To12 sl2zT) ^ 6
          = (liftU2To12 (sl2zS * sl2zT)) ^ 3 * (liftU2To12 (sl2zS * sl2zT)) ^ 3 := by
              rw [hLiftMul, show (6 : ℕ) = 3 + 3 from rfl, pow_add]
      _ = liftU2To12 ((sl2zS * sl2zT) ^ 3 * (sl2zS * sl2zT) ^ 3) := by
              rw [hLiftPow3, hLiftMul]
      _ = 1 := by rw [hST6_2, hLiftOne]
  have hFixE10 : ∀ i : Fin 12, i.val < 10 →
      (liftU2To12 sl2zS).mulVec (Pi.single i (1 : ℤ)) = Pi.single i (1 : ℤ) ∧
      (liftU2To12 sl2zT).mulVec (Pi.single i (1 : ℤ)) = Pi.single i (1 : ℤ) := by
    intro i hi
    constructor <;> ext j <;> (
      simp only [Matrix.mulVec, dotProduct, Pi.single_apply, mul_ite, mul_one, mul_zero,
        Finset.sum_ite_eq', Finset.mem_univ, ↓reduceIte]
      by_cases hj : j.val < 10
      · simp [liftU2To12, hj, eq_comm]
      · have hne : j ≠ i := fun h => hj (h ▸ hi)
        simp [liftU2To12, hj, hi, hne])
  have hSOmega : sl2zS.transpose * omegaU2 * sl2zS = omegaU2 := by
    ext i j; fin_cases i <;> fin_cases j <;>
      simp [sl2zS, omegaU2, Matrix.mul_apply, Fin.sum_univ_two]
  have hTOmega : sl2zT.transpose * omegaU2 * sl2zT = omegaU2 := by
    ext i j; fin_cases i <;> fin_cases j <;>
      simp [sl2zT, omegaU2, Matrix.mul_apply, Fin.sum_univ_two]
  have hSG : sl2zS.transpose * gramU2 * sl2zS = -gramU2 := by
    ext i j; fin_cases i <;> fin_cases j <;>
      simp [sl2zS, gramU2, Matrix.mul_apply, Fin.sum_univ_two]
  have hSGNe : sl2zS.transpose * gramU2 * sl2zS ≠ gramU2 := by
    intro hEq
    rw [hSG] at hEq
    have h01 := congrFun (congrFun hEq 0) 1
    simp [gramU2] at h01
  have hTGNe : sl2zT.transpose * gramU2 * sl2zT ≠ gramU2 := by
    intro hEq
    have h11 := congrFun (congrFun hEq 1) 1
    simp [sl2zT, gramU2, Matrix.mul_apply, Fin.sum_univ_two] at h11
  have hTorus : ∀ τ : ℂ, 0 < τ.im →
      (torusMetricM τ).transpose = torusMetricM τ ∧
      (torusMetricM τ).det = 1 ∧
      0 < (torusMetricM τ).trace ∧
      (∀ v : Fin 2 → ℝ, v ≠ 0 →
        0 < ∑ i : Fin 2, ∑ j : Fin 2, v i * torusMetricM τ i j * v j) ∧
      (∀ a b c d : ℤ, a * d - b * c = 1 →
        0 < (mobiusAct a b c d τ).im ∧
        let γ : Matrix (Fin 2) (Fin 2) ℝ := !![(a : ℝ), (b : ℝ); (c : ℝ), (d : ℝ)]
        torusMetricM (mobiusAct a b c d τ) = γ * torusMetricM τ * γ.transpose) ∧
      torusMetricM (-(1 / τ)) =
        (sl2zS.map (Int.cast : ℤ → ℝ)) * torusMetricM τ *
          (sl2zS.map (Int.cast : ℤ → ℝ)).transpose ∧
      torusMetricM (-(1 / τ)) =
        (sl2zS.map (Int.cast : ℤ → ℝ)).transpose * torusMetricM τ *
          (sl2zS.map (Int.cast : ℤ → ℝ)) ∧
      torusMetricM (τ + 1) =
        (sl2zT.map (Int.cast : ℤ → ℝ)) * torusMetricM τ *
          (sl2zT.map (Int.cast : ℤ → ℝ)).transpose := by
    intro τ hIm
    have hMSym : (torusMetricM τ).transpose = torusMetricM τ := by
      ext i j; fin_cases i <;> fin_cases j <;> simp [torusMetricM]
    have hMDet : (torusMetricM τ).det = 1 := by
      simp only [torusMetricM, Matrix.det_fin_two, Matrix.of_apply, Matrix.cons_val',
        Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_fin_one, Complex.normSq_apply]
      field_simp [hIm.ne']
      ring
    have hMTr : 0 < (torusMetricM τ).trace := by
      simp only [torusMetricM, Matrix.trace, Matrix.diag, Fin.sum_univ_two, Matrix.of_apply,
        Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_fin_one]
      have hSq : 0 ≤ Complex.normSq τ := Complex.normSq_nonneg τ
      positivity
    have hMPos : ∀ v : Fin 2 → ℝ, v ≠ 0 →
        0 < ∑ i : Fin 2, ∑ j : Fin 2, v i * torusMetricM τ i j * v j := by
      intro v hv
      have hId :
          (∑ i : Fin 2, ∑ j : Fin 2, v i * torusMetricM τ i j * v j) =
          ((τ.re * v 0 + v 1) ^ 2 + (τ.im * v 0) ^ 2) / τ.im := by
        simp only [Fin.sum_univ_two, torusMetricM, Matrix.of_apply, Matrix.cons_val',
          Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_fin_one, Complex.normSq_apply]
        field_simp [hIm.ne']
        ring
      rw [hId]
      refine div_pos ?_ hIm
      by_contra hLe
      push Not at hLe
      have hSq1 : (τ.re * v 0 + v 1) ^ 2 = 0 := by linarith [sq_nonneg (τ.re * v 0 + v 1), sq_nonneg (τ.im * v 0)]
      have hSq2 : (τ.im * v 0) ^ 2 = 0 := by linarith [sq_nonneg (τ.re * v 0 + v 1), sq_nonneg (τ.im * v 0)]
      have hV0 : v 0 = 0 := by
        have hmul : τ.im * v 0 = 0 := sq_eq_zero_iff.mp hSq2
        exact (mul_eq_zero.mp hmul).resolve_left hIm.ne'
      have hV1 : v 1 = 0 := by
        have hlin : τ.re * v 0 + v 1 = 0 := sq_eq_zero_iff.mp hSq1
        rw [hV0, mul_zero, zero_add] at hlin
        exact hlin
      apply hv
      ext i
      fin_cases i
      · exact hV0
      · exact hV1
    have hMob : ∀ a b c d : ℤ, a * d - b * c = 1 →
        0 < (mobiusAct a b c d τ).im ∧
        let γ : Matrix (Fin 2) (Fin 2) ℝ := !![(a : ℝ), (b : ℝ); (c : ℝ), (d : ℝ)]
        torusMetricM (mobiusAct a b c d τ) = γ * torusMetricM τ * γ.transpose := by
      intro a b c d hDet
      have hDetR : (a : ℝ) * (d : ℝ) - (b : ℝ) * (c : ℝ) = 1 := by exact_mod_cast hDet
      set zDen : ℂ := (c : ℂ) * τ + (d : ℂ)
      set zNum : ℂ := (a : ℂ) * τ + (b : ℂ)
      have hDenNe : zDen ≠ 0 := by
        intro h0
        have hIm0 : zDen.im = 0 := congrArg Complex.im h0
        have hRe0 : zDen.re = 0 := congrArg Complex.re h0
        simp only [zDen, Complex.add_im, Complex.mul_im, Complex.intCast_re, Complex.intCast_im,
          zero_mul, add_zero, Complex.add_re, Complex.mul_re, sub_zero] at hIm0 hRe0
        have hc0 : (c : ℝ) = 0 := (mul_eq_zero.mp hIm0).resolve_right hIm.ne'
        rw [hc0, zero_mul, zero_add] at hRe0
        rw [hc0, hRe0] at hDetR
        norm_num at hDetR
      have hDenNormPos : 0 < Complex.normSq zDen := Complex.normSq_pos.mpr hDenNe
      have hImAct : (mobiusAct a b c d τ).im = τ.im / Complex.normSq zDen := by
        unfold mobiusAct
        change (zNum / zDen).im = τ.im / Complex.normSq zDen
        rw [Complex.div_im, ← sub_div]
        have hNumRe : zNum.re = (a : ℝ) * τ.re + (b : ℝ) := by simp [zNum]
        have hNumIm : zNum.im = (a : ℝ) * τ.im := by simp [zNum]
        have hDenRe : zDen.re = (c : ℝ) * τ.re + (d : ℝ) := by simp [zDen]
        have hDenIm : zDen.im = (c : ℝ) * τ.im := by simp [zDen]
        rw [hNumRe, hNumIm, hDenRe, hDenIm]
        have hTop : (a : ℝ) * τ.im * ((c : ℝ) * τ.re + (d : ℝ)) -
            ((a : ℝ) * τ.re + (b : ℝ)) * ((c : ℝ) * τ.im) = τ.im := by
          linear_combination τ.im * hDetR
        rw [hTop]
      have hImActPos : 0 < (mobiusAct a b c d τ).im := by
        rw [hImAct]
        exact div_pos hIm hDenNormPos
      refine ⟨hImActPos, ?_⟩
      ext i j
      have hNumRe : zNum.re = (a : ℝ) * τ.re + (b : ℝ) := by simp [zNum]
      have hNumIm : zNum.im = (a : ℝ) * τ.im := by simp [zNum]
      have hDenRe : zDen.re = (c : ℝ) * τ.re + (d : ℝ) := by simp [zDen]
      have hDenIm : zDen.im = (c : ℝ) * τ.im := by simp [zDen]
      have hNormAct : Complex.normSq (mobiusAct a b c d τ) =
          Complex.normSq zNum / Complex.normSq zDen := by
        unfold mobiusAct
        exact map_div₀ Complex.normSq zNum zDen
      have hReAct : (mobiusAct a b c d τ).re =
          (zNum.re * zDen.re + zNum.im * zDen.im) / Complex.normSq zDen := by
        unfold mobiusAct
        rw [Complex.div_re, ← add_div]
      fin_cases i <;> fin_cases j <;>
        simp [torusMetricM, Matrix.mul_apply, Fin.sum_univ_two, hImAct, hNormAct, hReAct] <;>
        field_simp [hIm.ne', hDenNormPos.ne'] <;>
        simp only [Complex.normSq_apply, hNumRe, hNumIm, hDenRe, hDenIm] <;>
        ring
    have hSCov1 : torusMetricM (-(1 / τ)) =
        (sl2zS.map (Int.cast : ℤ → ℝ)) * torusMetricM τ *
          (sl2zS.map (Int.cast : ℤ → ℝ)).transpose := by
      have hS := (hMob 0 (-1) 1 0 (by norm_num)).2
      have hEqTau : mobiusAct 0 (-1) 1 0 τ = -(1 / τ) := by
        unfold mobiusAct; simp [neg_div]
      have hSEq : (sl2zS.map (Int.cast : ℤ → ℝ)) =
          !![((0 : ℤ) : ℝ), (((-1 : ℤ) : ℝ)); ((1 : ℤ) : ℝ), ((0 : ℤ) : ℝ)] := by
        ext i j; fin_cases i <;> fin_cases j <;> simp [sl2zS]
      rw [← hEqTau, hSEq]
      exact hS
    have hSCov2 : torusMetricM (-(1 / τ)) =
        (sl2zS.map (Int.cast : ℤ → ℝ)).transpose * torusMetricM τ *
          (sl2zS.map (Int.cast : ℤ → ℝ)) := by
      rw [hSCov1]
      have hST : (sl2zS.map (Int.cast : ℤ → ℝ)).transpose = -(sl2zS.map (Int.cast : ℤ → ℝ)) := by
        ext i j; fin_cases i <;> fin_cases j <;> simp [sl2zS]
      rw [hST]
      simp
    have hTCov : torusMetricM (τ + 1) =
        (sl2zT.map (Int.cast : ℤ → ℝ)) * torusMetricM τ *
          (sl2zT.map (Int.cast : ℤ → ℝ)).transpose := by
      have hT := (hMob 1 1 0 1 (by norm_num)).2
      have hEqTau : mobiusAct 1 1 0 1 τ = τ + 1 := by
        unfold mobiusAct; simp
      have hTEq : (sl2zT.map (Int.cast : ℤ → ℝ)) =
          !![((1 : ℤ) : ℝ), ((1 : ℤ) : ℝ); ((0 : ℤ) : ℝ), ((1 : ℤ) : ℝ)] := by
        ext i j; fin_cases i <;> fin_cases j <;> simp [sl2zT]
      rw [← hEqTau, hTEq]
      exact hT
    exact ⟨hMSym, hMDet, hMTr, hMPos, hMob, hSCov1, hSCov2, hTCov⟩
  exact ⟨hE8.1, hE10Det, hU2Det, hU2Inertia, hII102Det, hEven, hE8.2, hSDet, hTDet, hS2, hST3, hS4, hST6,
    hFixE10, hSOmega, hTOmega, hSG, hSGNe, hTGNe, hTorus⟩

/--
Scope: Proves exact Bars `Sp(2, ℝ)` first-class constraint closure (`{Q₁, Q₂} = Q₃`,
`{Q₃, Q₁} = -2 Q₁`, `{Q₃, Q₂} = 2 Q₂`), exact `SO(G)` gauge invariance (`{L_{AB}, Q_a} = 0`) and
Lie algebra closure using real coordinate derivatives (`deriv`) for arbitrary symmetric invertible
bilinear forms `G`. Also proves exact Bars lightcone gauge-fixed reduction (`Q₁ = Q₃ = 0, X^w = 1,
P_u = 0`) on any direct sum `G_red ⊕ U` recovering the Borel/Cayley coordinate `X^u = -(1/2) xᵀ G_red x`,
invertible `4 × 4` constraint matrix `C * (-C₀) = 1` with `det(C) = 1`, exact canonical Dirac brackets on the reduced
phase space, constraint vanishing under Dirac brackets, exact Dirac `SO(G)` closure, first-class
mass shell `{Q₂, Φ_α} = 0`, and strictly nonnegative reduced kinetic norms on `L_{4, 2}` and
`L_{5, 2} = L_{4, 2} ⊕ ℤ v_+`, plus the exact F-theory elliptic-fiber split `II_{10, 2} = E₁₀ ⊕ U₂`
with positive-definite `E₈` (`det = 1`), explicit `(1, 1)` inertia witnesses `(1, 1) ↦ +2 > 0` and
`(1, -1) ↦ -2 < 0` on `U`, `SL(2, ℤ)` fixing `E₁₀` pointwise while preserving
symplectic `Ω_{U₂}` and breaking indefinite `G_{U₂}`, and exact `SL(2, ℤ)` covariance and strict
positive definiteness of the torus complex-structure metric `M(τ)`.

Does not prove: Nonlinear interacting curved `Sp(2, ℝ)` two-time gravity with dynamical metric
`g_{AB}(X)` or dynamical selection of a single gauge slice.
-/
theorem thm_tsgc_sp2_ghost_elimination_dirac_brackets_and_elliptic_fiber_u2 :
    -- (1) General n-dimensional Bars Sp(2, ℝ) closure, SO(G) gauge invariance, and Lie algebra
    (∀ (n : ℕ) (G GInv : Matrix (Fin n) (Fin n) ℝ), G.transpose = G → G * GInv = 1 →
      ∀ X P : Fin n → ℝ,
        poissonBracket (sp2Q1 G) (sp2Q2 GInv) X P = sp2Q3 X P ∧
        poissonBracket sp2Q3 (sp2Q1 G) X P = -2 * sp2Q1 G X P ∧
        poissonBracket sp2Q3 (sp2Q2 GInv) X P = 2 * sp2Q2 GInv X P ∧
        (∀ A B : Fin n,
          poissonBracket (soGenerator G A B) (sp2Q1 G) X P = 0 ∧
          poissonBracket (soGenerator G A B) (sp2Q2 GInv) X P = 0 ∧
          poissonBracket (soGenerator G A B) sp2Q3 X P = 0) ∧
        (∀ A B C D : Fin n,
          poissonBracket (soGenerator G A B) (soGenerator G C D) X P =
            G A C * soGenerator G B D X P + G B D * soGenerator G A C X P -
              G A D * soGenerator G B C X P - G B C * soGenerator G A D X P)) ∧
    -- (2) General Bars gauge-fixed Dirac reduction on G_red ⊕ U plus concrete L_{4, 2} & L_{5, 2} mass shells
    ((∀ (m : ℕ) (Gred GredInv : Matrix (Fin m) (Fin m) ℝ),
        Gred.transpose = Gred → Gred * GredInv = 1 →
        ∀ X P : Fin (m + 2) → ℝ,
          ((sp2Q1 (blockDirectSumU Gred) X P = 0 ∧ sp2Q3 X P = 0 ∧
            X (wIdx m) = 1 ∧ P (uIdx m) = 0) ↔
            (X (wIdx m) = 1 ∧ P (uIdx m) = 0 ∧
              X (uIdx m) = -(1 / 2 : ℝ) *
                (∑ μ : Fin m, ∑ ν : Fin m, X (redIdx μ) * Gred μ ν * X (redIdx ν)) ∧
              P (wIdx m) = -(∑ μ : Fin m, X (redIdx μ) * P (redIdx μ)))) ∧
          (sp2Q1 (blockDirectSumU Gred) X P = 0 →
            sp2Q3 X P = 0 →
            X (wIdx m) = 1 →
            P (uIdx m) = 0 →
            constraintMatrixC Gred X P = canonicalConstraintMatrixC0 ∧
            constraintMatrixC Gred X P * (-canonicalConstraintMatrixC0) = 1 ∧
            (constraintMatrixC Gred X P).det = 1 ∧
            sp2Q2 (blockDirectSumU GredInv) X P =
              sp2Q2 GredInv (fun μ => X (redIdx μ)) (fun μ => P (redIdx μ)) ∧
            (sp2Q2 (blockDirectSumU GredInv) X P = 0 →
              ∀ α : Fin 4, poissonBracket (sp2Q2 (blockDirectSumU GredInv))
                (secondClassConstraint Gred α) X P = 0) ∧
            (∀ μ ν : Fin m,
              diracBracket Gred (coordX (redIdx μ)) (coordP (redIdx ν)) X P =
                (if μ = ν then 1 else 0) ∧
              diracBracket Gred (coordX (redIdx μ)) (coordX (redIdx ν)) X P = 0 ∧
              diracBracket Gred (coordP (redIdx μ)) (coordP (redIdx ν)) X P = 0) ∧
            (∀ (α : Fin 4) (f : (Fin (m + 2) → ℝ) → (Fin (m + 2) → ℝ) → ℝ),
              diracBracket Gred (secondClassConstraint Gred α) f X P = 0) ∧
            (∀ A B C D : Fin (m + 2),
              diracBracket Gred (soGenerator (blockDirectSumU Gred) A B)
                (soGenerator (blockDirectSumU Gred) C D) X P =
              poissonBracket (soGenerator (blockDirectSumU Gred) A B)
                (soGenerator (blockDirectSumU Gred) C D) X P))) ∧
      (gramL42.transpose = gramL42 ∧ gramL42 * gramL42 = 1 ∧
        ∀ p : Fin 4 → ℝ,
          sp2Q2 gramD31 0 p = 0 ↔ p 0 ^ 2 = p 1 ^ 2 + p 2 ^ 2 + p 3 ^ 2) ∧
      (gramL52.transpose = gramL52 ∧ gramL52 * gramL52Inv = 1 ∧
        ∀ p : Fin 5 → ℝ,
          sp2Q2 gramD41Inv 0 p = 0 ↔
            p 0 ^ 2 = p 1 ^ 2 + p 2 ^ 2 + p 3 ^ 2 + (1 / 2 : ℝ) * p 4 ^ 2)) ∧
    -- (3) F-theory elliptic-fiber split II_{10, 2} = E₁₀ ⊕ U₂ and SL(2, ℤ) torus metric M(τ)
    (gramE8.det = 1 ∧
      gramE10.det = -1 ∧
      gramU2.det = -1 ∧
      ((∑ i : Fin 2, ∑ j : Fin 2,
          (![1, 1] : Fin 2 → ℝ) i * (gramU2 i j : ℝ) * (![1, 1] : Fin 2 → ℝ) j) = 2 ∧
        0 < (∑ i : Fin 2, ∑ j : Fin 2,
          (![1, 1] : Fin 2 → ℝ) i * (gramU2 i j : ℝ) * (![1, 1] : Fin 2 → ℝ) j) ∧
        (∑ i : Fin 2, ∑ j : Fin 2,
          (![1, -1] : Fin 2 → ℝ) i * (gramU2 i j : ℝ) * (![1, -1] : Fin 2 → ℝ) j) = -2 ∧
        (∑ i : Fin 2, ∑ j : Fin 2,
          (![1, -1] : Fin 2 → ℝ) i * (gramU2 i j : ℝ) * (![1, -1] : Fin 2 → ℝ) j) < 0) ∧
      gramII102.det = 1 ∧
      (∀ i : Fin 12, Even (gramII102 i i)) ∧
      (∀ v : Fin 8 → ℝ, v ≠ 0 →
        0 < ∑ i : Fin 8, ∑ j : Fin 8, v i * (gramE8 i j : ℝ) * v j) ∧
      sl2zS.det = 1 ∧
      sl2zT.det = 1 ∧
      sl2zS * sl2zS = -(1 : Matrix (Fin 2) (Fin 2) ℤ) ∧
      (sl2zS * sl2zT) ^ 3 = -(1 : Matrix (Fin 2) (Fin 2) ℤ) ∧
      liftU2To12 sl2zS ^ 4 = 1 ∧
      (liftU2To12 sl2zS * liftU2To12 sl2zT) ^ 6 = 1 ∧
      (∀ i : Fin 12, i.val < 10 →
        (liftU2To12 sl2zS).mulVec (Pi.single i (1 : ℤ)) = Pi.single i (1 : ℤ) ∧
        (liftU2To12 sl2zT).mulVec (Pi.single i (1 : ℤ)) = Pi.single i (1 : ℤ)) ∧
      sl2zS.transpose * omegaU2 * sl2zS = omegaU2 ∧
      sl2zT.transpose * omegaU2 * sl2zT = omegaU2 ∧
      sl2zS.transpose * gramU2 * sl2zS = -gramU2 ∧
      sl2zS.transpose * gramU2 * sl2zS ≠ gramU2 ∧
      sl2zT.transpose * gramU2 * sl2zT ≠ gramU2 ∧
      (∀ τ : ℂ, 0 < τ.im →
        (torusMetricM τ).transpose = torusMetricM τ ∧
        (torusMetricM τ).det = 1 ∧
        0 < (torusMetricM τ).trace ∧
        (∀ v : Fin 2 → ℝ, v ≠ 0 →
          0 < ∑ i : Fin 2, ∑ j : Fin 2, v i * torusMetricM τ i j * v j) ∧
        (∀ a b c d : ℤ, a * d - b * c = 1 →
          0 < (mobiusAct a b c d τ).im ∧
          let γ : Matrix (Fin 2) (Fin 2) ℝ := !![(a : ℝ), (b : ℝ); (c : ℝ), (d : ℝ)]
          torusMetricM (mobiusAct a b c d τ) = γ * torusMetricM τ * γ.transpose) ∧
        torusMetricM (-(1 / τ)) =
          (sl2zS.map (Int.cast : ℤ → ℝ)) * torusMetricM τ *
            (sl2zS.map (Int.cast : ℤ → ℝ)).transpose ∧
        torusMetricM (-(1 / τ)) =
          (sl2zS.map (Int.cast : ℤ → ℝ)).transpose * torusMetricM τ *
            (sl2zS.map (Int.cast : ℤ → ℝ)) ∧
        torusMetricM (τ + 1) =
          (sl2zT.map (Int.cast : ℤ → ℝ)) * torusMetricM τ *
            (sl2zT.map (Int.cast : ℤ → ℝ)).transpose)) := by
  have hMass := l42_and_l52_reduced_mass_shell
  refine ⟨fun n G GInv hSym hMul X P => sp2_algebra_and_so_closure G GInv hSym hMul X P,
    ⟨fun m Gred GredInv hSym hMul X P => bars_gauge_fixed_dirac_reduction Gred GredInv hSym hMul X P,
      ⟨blockDirectSumU_sym gramD31 hMass.1.1, blockDirectSumU_mul_inv gramD31 gramD31 hMass.1.2.1,
        hMass.1.2.2⟩,
      ⟨blockDirectSumU_sym gramD41 hMass.2.1, blockDirectSumU_mul_inv gramD41 gramD41Inv hMass.2.2.1,
        hMass.2.2.2⟩⟩,
    ftheory_elliptic_fiber_ii102_and_torus_metric⟩

/-! ## Section 2: Stelle Spin-2 Ghost, Starobinsky `R + α R²`, Entire-Function IDG, and Discrete Unitary QCA -/

/-- Stelle `R + α R² + β C²` spin-2 propagator denominator `D₂(s) = s (1 - β s)`. -/
def stelleD2 (β : ℝ) (s : ℂ) : ℂ :=
  s * (1 - (β : ℂ) * s)

/-- Pure Starobinsky `R + α R²` (`β = 0`) spin-2 propagator denominator `D₂(s) = s`. -/
def starobinskyD2 (s : ℂ) : ℂ :=
  s

/-- Starobinsky and Stelle spin-0 scalaron propagator denominator `D₀(s) = s (1 - 6 α s)`. -/
def starobinskyD0 (α : ℝ) (s : ℂ) : ℂ :=
  s * (1 - (6 * α : ℂ) * s)

/-- Exact 1-loop matter-induced Weyl-squared (`C²`) beta coefficient
    `c_W(N_S, N_D, N_V) = (N_S + 6 N_D + 12 N_V) / (1920 π²)`. -/
def oneLoopWeylCoeff (nS nD nV : ℕ) : ℝ :=
  ((nS + 6 * nD + 12 * nV : ℕ) : ℝ) / (1920 * Real.pi ^ 2)

/-- Entire-function `D₄` heat-kernel spin-2 denominator `D₂(s) = s exp(-s / M²)`. -/
def heatKernelD2 (M : ℝ) (s : ℂ) : ℂ :=
  s * Complex.exp (-s / ((M ^ 2 : ℝ) : ℂ))

/-- Tomboulis quartic entire-function spin-2 denominator `D₂(s) = s exp(+s² / M⁴)`. -/
def tomboulisD2 (M : ℝ) (s : ℂ) : ℂ :=
  s * Complex.exp (s ^ 2 / ((M ^ 4 : ℝ) : ℂ))

/-- Exact antiderivative `F_{HK}(k) = -(M⁴ / 8)(1 + 2 k² / M²) exp(-2 k² / M²)` of the
    1-loop heat-kernel graviton bubble integrand `k³ exp(-2 k² / M²)`. -/
def heatKernelBubbleAntideriv (M k : ℝ) : ℝ :=
  -(M ^ 4 / 8) * (1 + 2 * k ^ 2 / M ^ 2) * Real.exp (-2 * k ^ 2 / M ^ 2)

/-- Exact antiderivative `F_T(k) = -(M⁴ / 8) exp(-2 k⁴ / M⁴)` of the 1-loop Tomboulis quartic
    graviton bubble integrand `k³ exp(-2 k⁴ / M⁴)`. -/
def tomboulisBubbleAntideriv (M k : ℝ) : ℝ :=
  -(M ^ 4 / 8) * Real.exp (-2 * k ^ 4 / M ^ 4)

/-- Exact `6 × 6` `O_h`-isotropic unitary scattering coin on the 6 null rays of `D_{3, 1}`:
    `C(θ) = cos θ I₆ + i sin θ ((1 / 3) J₆ - I₆)`. -/
def d31Coin6 (θ : ℝ) : Matrix (Fin 6) (Fin 6) ℂ :=
  Matrix.of fun i j =>
    (if i = j then (Real.cos θ : ℂ) else 0) +
      Complex.I * ((Real.sin θ : ℂ) * ((1 / 3 : ℂ) - if i = j then 1 else 0))

/-! ### Private Proofs for Section 2 -/

private theorem stelle_partial_fraction_and_residues (β : ℝ) (hβ : 0 < β) :
    let mGhostSq : ℂ := ((1 / β : ℝ) : ℂ)
    (∀ s : ℂ, stelleD2 β s = 0 ↔ s = 0 ∨ s = mGhostSq) ∧
    (∀ s : ℂ, s ≠ 0 → s ≠ mGhostSq →
      1 / stelleD2 β s = 1 / s - 1 / (s - mGhostSq)) ∧
    Filter.Tendsto (fun s : ℂ => s / stelleD2 β s) (nhdsWithin 0 {0}ᶜ) (nhds (1 : ℂ)) ∧
    Filter.Tendsto (fun s : ℂ => (s - mGhostSq) / stelleD2 β s)
      (nhdsWithin mGhostSq {mGhostSq}ᶜ) (nhds (-1 : ℂ)) ∧
    ((1 : ℚ) + (-1 * (2 / 3) / (1 / 2)) + ((1 / 2) * (1 / 3) / (1 / 2)) = 0) := by
  intro mGhostSq
  have hβC : (β : ℂ) ≠ 0 := Complex.ofReal_ne_zero.mpr hβ.ne'
  have hmNe0 : mGhostSq ≠ 0 := by
    simp [mGhostSq, hβ.ne']
  have hZeros : ∀ s : ℂ, stelleD2 β s = 0 ↔ s = 0 ∨ s = mGhostSq := by
    intro s
    unfold stelleD2
    rw [mul_eq_zero, sub_eq_zero]
    constructor
    · rintro (rfl | h)
      · exact Or.inl rfl
      · right
        have hs : s = ((1 / β : ℝ) : ℂ) := by
          push_cast
          field_simp [hβC]
          linear_combination -h
        exact hs
    · rintro (rfl | rfl)
      · exact Or.inl rfl
      · right
        simp [mGhostSq]
        field_simp [hβC]
  have hPF : ∀ s : ℂ, s ≠ 0 → s ≠ mGhostSq →
      1 / stelleD2 β s = 1 / s - 1 / (s - mGhostSq) := by
    intro s hs0 hsm
    have hsm0 : s - mGhostSq ≠ 0 := sub_ne_zero.mpr hsm
    have hFact : 1 - (β : ℂ) * s = -((β : ℂ) * (s - mGhostSq)) := by
      simp only [mGhostSq, Complex.ofReal_div, Complex.ofReal_one]
      field_simp [hβC]
      ring
    have hD2 : stelleD2 β s = -((β : ℂ) * s * (s - mGhostSq)) := by
      unfold stelleD2
      rw [hFact]
      ring
    have hRHS : 1 / s - 1 / (s - mGhostSq) = -mGhostSq / (s * (s - mGhostSq)) := by
      rw [div_sub_div _ _ hs0 hsm0]
      ring
    rw [hD2, hRHS]
    have hmEq : mGhostSq = 1 / (β : ℂ) := by simp [mGhostSq]
    rw [hmEq]
    field_simp [hs0, hsm0, hβC]
  have hRes0 : Filter.Tendsto (fun s : ℂ => s / stelleD2 β s) (nhdsWithin 0 {0}ᶜ) (nhds (1 : ℂ)) := by
    have hEq : (fun s : ℂ => s / stelleD2 β s) =ᶠ[nhdsWithin 0 {0}ᶜ]
        (fun s : ℂ => (1 - (β : ℂ) * s)⁻¹) := by
      filter_upwards [self_mem_nhdsWithin] with s hs
      have hs0 : s ≠ 0 := hs
      unfold stelleD2
      field_simp [hs0]
    have hCont : ContinuousAt (fun s : ℂ => (1 - (β : ℂ) * s)⁻¹) 0 := by
      refine ContinuousAt.inv₀ ?_ (by simp)
      exact continuousAt_const.sub (continuousAt_const.mul continuousAt_id)
    have hLim : Filter.Tendsto (fun s : ℂ => (1 - (β : ℂ) * s)⁻¹) (nhdsWithin 0 {0}ᶜ) (nhds (1 : ℂ)) := by
      simpa using hCont.tendsto.mono_left nhdsWithin_le_nhds
    exact hLim.congr' hEq.symm
  have hResG : Filter.Tendsto (fun s : ℂ => (s - mGhostSq) / stelleD2 β s)
      (nhdsWithin mGhostSq {mGhostSq}ᶜ) (nhds (-1 : ℂ)) := by
    have hEq : (fun s : ℂ => (s - mGhostSq) / stelleD2 β s) =ᶠ[nhdsWithin mGhostSq {mGhostSq}ᶜ]
        (fun s : ℂ => -((β : ℂ) * s)⁻¹) := by
      filter_upwards [self_mem_nhdsWithin] with s hs
      have hsm : s - mGhostSq ≠ 0 := sub_ne_zero.mpr hs
      have hFact : 1 - (β : ℂ) * s = -((β : ℂ) * (s - mGhostSq)) := by
        simp only [mGhostSq, Complex.ofReal_div, Complex.ofReal_one]
        field_simp [hβC]
        ring
      unfold stelleD2
      rw [hFact]
      have hProd : s * -((β : ℂ) * (s - mGhostSq)) = (s - mGhostSq) * (-((β : ℂ) * s)) := by ring
      rw [hProd, div_mul_eq_div_div, div_self hsm, one_div, inv_neg]
    have hCont : ContinuousAt (fun s : ℂ => -((β : ℂ) * s)⁻¹) mGhostSq := by
      refine ContinuousAt.neg (ContinuousAt.inv₀ (continuousAt_const.mul continuousAt_id) ?_)
      exact mul_ne_zero hβC hmNe0
    have hVal : -((β : ℂ) * mGhostSq)⁻¹ = (-1 : ℂ) := by
      simp only [mGhostSq, Complex.ofReal_div, Complex.ofReal_one]
      field_simp [hβC]
    have hLim : Filter.Tendsto (fun s : ℂ => -((β : ℂ) * s)⁻¹)
        (nhdsWithin mGhostSq {mGhostSq}ᶜ) (nhds (-1 : ℂ)) := by
      rw [← hVal]
      exact hCont.tendsto.mono_left nhdsWithin_le_nhds
    exact hLim.congr' hEq.symm
  refine ⟨hZeros, hPF, hRes0, hResG, by norm_num⟩

private theorem starobinsky_and_one_loop_weyl :
    (∀ s : ℂ, starobinskyD2 s = 0 ↔ s = 0) ∧
    Filter.Tendsto (fun s : ℂ => s / starobinskyD2 s) (nhdsWithin 0 {0}ᶜ) (nhds (1 : ℂ)) ∧
    (∀ α : ℝ, 0 < α →
      let mScSq : ℂ := ((1 / (6 * α) : ℝ) : ℂ)
      (∀ s : ℂ, s ≠ 0 → s ≠ mScSq →
        (-(1 / 2 : ℂ)) / starobinskyD0 α s = (-(1 / 2 : ℂ)) / s + (1 / 2 : ℂ) / (s - mScSq)) ∧
      Filter.Tendsto (fun s : ℂ => (s - mScSq) * ((-(1 / 2 : ℂ)) / starobinskyD0 α s))
        (nhdsWithin mScSq {mScSq}ᶜ) (nhds (1 / 2 : ℂ))) ∧
    ((1 / 2 : ℚ) * (1 / 3) / (1 / 2) = 1 / 3) ∧
    oneLoopWeylCoeff 4 24 12 = 292 / (1920 * Real.pi ^ 2) ∧
    0 < oneLoopWeylCoeff 4 24 12 ∧
    oneLoopWeylCoeff 10 24 45 = 694 / (1920 * Real.pi ^ 2) := by
  have hS2Z : ∀ s : ℂ, starobinskyD2 s = 0 ↔ s = 0 := fun _ => Iff.rfl
  have hS2Res : Filter.Tendsto (fun s : ℂ => s / starobinskyD2 s)
      (nhdsWithin 0 {0}ᶜ) (nhds (1 : ℂ)) := by
    have hEq : (fun s : ℂ => s / starobinskyD2 s) =ᶠ[nhdsWithin 0 {0}ᶜ] (fun _ => (1 : ℂ)) := by
      filter_upwards [self_mem_nhdsWithin] with s hs
      exact div_self hs
    exact tendsto_const_nhds.congr' hEq.symm
  have hSc : ∀ α : ℝ, 0 < α →
      let mScSq : ℂ := ((1 / (6 * α) : ℝ) : ℂ)
      (∀ s : ℂ, s ≠ 0 → s ≠ mScSq →
        (-(1 / 2 : ℂ)) / starobinskyD0 α s = (-(1 / 2 : ℂ)) / s + (1 / 2 : ℂ) / (s - mScSq)) ∧
      Filter.Tendsto (fun s : ℂ => (s - mScSq) * ((-(1 / 2 : ℂ)) / starobinskyD0 α s))
        (nhdsWithin mScSq {mScSq}ᶜ) (nhds (1 / 2 : ℂ)) := by
    intro α hα
    have h6 : 0 < 6 * α := by linarith
    have hSt := stelle_partial_fraction_and_residues (6 * α) h6
    have hD0Eq : ∀ s : ℂ, starobinskyD0 α s = stelleD2 (6 * α) s := by
      intro s; unfold starobinskyD0 stelleD2; push_cast; ring
    refine ⟨?_, ?_⟩
    · intro s hs0 hsm
      rw [hD0Eq s]
      have hpf := hSt.2.1 s hs0 hsm
      calc
        (-(1 / 2 : ℂ)) / stelleD2 (6 * α) s = (-(1 / 2 : ℂ)) * (1 / stelleD2 (6 * α) s) := by ring
        _ = (-(1 / 2 : ℂ)) * (1 / s - 1 / (s - ((1 / (6 * α) : ℝ) : ℂ))) := by rw [hpf]
        _ = (-(1 / 2 : ℂ)) / s + (1 / 2 : ℂ) / (s - ((1 / (6 * α) : ℝ) : ℂ)) := by ring
    · have hLim := hSt.2.2.2.1.const_mul (-(1 / 2 : ℂ))
      have hVal : (-(1 / 2 : ℂ)) * (-1 : ℂ) = (1 / 2 : ℂ) := by ring
      rw [hVal] at hLim
      refine hLim.congr fun s => ?_
      rw [hD0Eq s]
      ring
  have hSM : oneLoopWeylCoeff 4 24 12 = 292 / (1920 * Real.pi ^ 2) := by
    unfold oneLoopWeylCoeff; norm_num
  have hSMPos : 0 < oneLoopWeylCoeff 4 24 12 := by
    rw [hSM]
    have hPi : 0 < Real.pi := Real.pi_pos
    positivity
  have hSpin10 : oneLoopWeylCoeff 10 24 45 = 694 / (1920 * Real.pi ^ 2) := by
    unfold oneLoopWeylCoeff; norm_num
  exact ⟨hS2Z, hS2Res, hSc, by norm_num, hSM, hSMPos, hSpin10⟩

private theorem entire_formfactor_ghost_free_bubble_and_stokes (M : ℝ) (hM : 0 < M) :
    (∀ s : ℂ, heatKernelD2 M s = 0 ↔ s = 0) ∧
    (∀ s : ℂ, tomboulisD2 M s = 0 ↔ s = 0) ∧
    Filter.Tendsto (fun s : ℂ => s / heatKernelD2 M s) (nhdsWithin 0 {0}ᶜ) (nhds (1 : ℂ)) ∧
    Filter.Tendsto (fun s : ℂ => s / tomboulisD2 M s) (nhdsWithin 0 {0}ᶜ) (nhds (1 : ℂ)) ∧
    (∀ k : ℝ, HasDerivAt (heatKernelBubbleAntideriv M) (k ^ 3 * Real.exp (-2 * k ^ 2 / M ^ 2)) k) ∧
    heatKernelBubbleAntideriv M 0 = -(M ^ 4 / 8) ∧
    Filter.Tendsto (heatKernelBubbleAntideriv M) Filter.atTop (nhds 0) ∧
    (∫ k in Set.Ioi (0 : ℝ), k ^ 3 * Real.exp (-2 * k ^ 2 / M ^ 2)) = M ^ 4 / 8 ∧
    (∀ k : ℝ, HasDerivAt (tomboulisBubbleAntideriv M) (k ^ 3 * Real.exp (-2 * k ^ 4 / M ^ 4)) k) ∧
    tomboulisBubbleAntideriv M 0 = -(M ^ 4 / 8) ∧
    Filter.Tendsto (tomboulisBubbleAntideriv M) Filter.atTop (nhds 0) ∧
    (∫ k in Set.Ioi (0 : ℝ), k ^ 3 * Real.exp (-2 * k ^ 4 / M ^ 4)) = M ^ 4 / 8 ∧
    (∀ E : ℝ, E ≠ 0 →
      ‖1 / tomboulisD2 M (E : ℂ)‖ = (1 / |E|) * Real.exp (-(E ^ 2 / M ^ 4)) ∧
      ‖1 / tomboulisD2 M (Complex.I * (E : ℂ))‖ = (1 / |E|) * Real.exp (E ^ 2 / M ^ 4)) ∧
    Filter.Tendsto (fun E : ℝ => ‖1 / tomboulisD2 M (Complex.I * (E : ℂ))‖)
      Filter.atTop Filter.atTop ∧
    (∀ E : ℝ, 0 < E →
      ‖1 / heatKernelD2 M (-E : ℂ)‖ = (1 / E) * Real.exp (-(E / M ^ 2)) ∧
      ‖1 / heatKernelD2 M (E : ℂ)‖ = (1 / E) * Real.exp (E / M ^ 2)) := by
  have hM2Pos : 0 < M ^ 2 := sq_pos_of_pos hM
  have hM4Pos : 0 < M ^ 4 := pow_pos hM 4
  have hHKZero : ∀ s : ℂ, heatKernelD2 M s = 0 ↔ s = 0 := by
    intro s
    unfold heatKernelD2
    simp [Complex.exp_ne_zero]
  have hTZero : ∀ s : ℂ, tomboulisD2 M s = 0 ↔ s = 0 := by
    intro s
    unfold tomboulisD2
    simp [Complex.exp_ne_zero]
  have hHKRes : Filter.Tendsto (fun s : ℂ => s / heatKernelD2 M s)
      (nhdsWithin 0 {0}ᶜ) (nhds (1 : ℂ)) := by
    have hEq : (fun s : ℂ => s / heatKernelD2 M s) =ᶠ[nhdsWithin 0 {0}ᶜ]
        (fun s : ℂ => Complex.exp (s / ((M ^ 2 : ℝ) : ℂ))) := by
      filter_upwards [self_mem_nhdsWithin] with s hs
      have hs0 : s ≠ 0 := hs
      unfold heatKernelD2
      rw [div_mul_eq_div_div, div_self hs0, one_div, ← Complex.exp_neg, neg_div, neg_neg]
    have hCont : ContinuousAt (fun s : ℂ => Complex.exp (s / ((M ^ 2 : ℝ) : ℂ))) 0 :=
      (continuousAt_id.div_const _).cexp
    have hLim : Filter.Tendsto (fun s : ℂ => Complex.exp (s / ((M ^ 2 : ℝ) : ℂ)))
        (nhdsWithin 0 {0}ᶜ) (nhds (1 : ℂ)) := by
      simpa using hCont.tendsto.mono_left nhdsWithin_le_nhds
    exact hLim.congr' hEq.symm
  have hTRes : Filter.Tendsto (fun s : ℂ => s / tomboulisD2 M s)
      (nhdsWithin 0 {0}ᶜ) (nhds (1 : ℂ)) := by
    have hEq : (fun s : ℂ => s / tomboulisD2 M s) =ᶠ[nhdsWithin 0 {0}ᶜ]
        (fun s : ℂ => Complex.exp (-(s ^ 2 / ((M ^ 4 : ℝ) : ℂ)))) := by
      filter_upwards [self_mem_nhdsWithin] with s hs
      have hs0 : s ≠ 0 := hs
      unfold tomboulisD2
      rw [div_mul_eq_div_div, div_self hs0, one_div, ← Complex.exp_neg]
    have hCont : ContinuousAt (fun s : ℂ => Complex.exp (-(s ^ 2 / ((M ^ 4 : ℝ) : ℂ)))) 0 :=
      (((continuousAt_id.pow 2).div_const _).neg).cexp
    have hLim : Filter.Tendsto (fun s : ℂ => Complex.exp (-(s ^ 2 / ((M ^ 4 : ℝ) : ℂ))))
        (nhdsWithin 0 {0}ᶜ) (nhds (1 : ℂ)) := by
      simpa using hCont.tendsto.mono_left nhdsWithin_le_nhds
    exact hLim.congr' hEq.symm
  have hHKDeriv : ∀ k : ℝ,
      HasDerivAt (heatKernelBubbleAntideriv M) (k ^ 3 * Real.exp (-2 * k ^ 2 / M ^ 2)) k := by
    intro k
    unfold heatKernelBubbleAntideriv
    have hInner : HasDerivAt (fun t : ℝ => -2 * t ^ 2 / M ^ 2) (-4 * k / M ^ 2) k := by
      have h1 := ((hasDerivAt_pow 2 k).const_mul (-2 : ℝ)).div_const (M ^ 2)
      convert h1 using 1
      ring
    have hExp : HasDerivAt (fun t : ℝ => Real.exp (-2 * t ^ 2 / M ^ 2))
        (Real.exp (-2 * k ^ 2 / M ^ 2) * (-4 * k / M ^ 2)) k :=
      hInner.exp
    have hPref : HasDerivAt (fun t : ℝ => -(M ^ 4 / 8) * (1 + 2 * t ^ 2 / M ^ 2))
        (-(M ^ 4 / 8) * (4 * k / M ^ 2)) k := by
      have h1 := ((hasDerivAt_pow 2 k).const_mul (2 : ℝ)).div_const (M ^ 2)
      have h2 := (h1.const_add (1 : ℝ)).const_mul (-(M ^ 4 / 8))
      convert h2 using 1
      ring
    have hProd := hPref.mul hExp
    convert hProd using 1
    field_simp [hM.ne']
    ring
  have hHK0 : heatKernelBubbleAntideriv M 0 = -(M ^ 4 / 8) := by
    unfold heatKernelBubbleAntideriv; simp
  have hHKTendsto : Filter.Tendsto (heatKernelBubbleAntideriv M) Filter.atTop (nhds 0) := by
    have hArg : Filter.Tendsto (fun k : ℝ => 2 * k ^ 2 / M ^ 2) Filter.atTop Filter.atTop := by
      have hsq : Filter.Tendsto (fun k : ℝ => k ^ 2) Filter.atTop Filter.atTop :=
        Filter.tendsto_pow_atTop (by norm_num : 2 ≠ 0)
      have hmul : Filter.Tendsto (fun k : ℝ => (2 / M ^ 2) * k ^ 2) Filter.atTop Filter.atTop :=
        Filter.Tendsto.const_mul_atTop (by positivity) hsq
      exact hmul.congr fun k => by ring
    have h0 : Filter.Tendsto (fun u : ℝ => Real.exp (-u)) Filter.atTop (nhds 0) :=
      Real.tendsto_exp_neg_atTop_nhds_zero
    have h1 : Filter.Tendsto (fun u : ℝ => u * Real.exp (-u)) Filter.atTop (nhds 0) := by
      simpa using Real.tendsto_pow_mul_exp_neg_atTop_nhds_zero 1
    have hComb : Filter.Tendsto (fun u : ℝ => -(M ^ 4 / 8) * (1 + u) * Real.exp (-u))
        Filter.atTop (nhds 0) := by
      have hAdd : Filter.Tendsto (fun u : ℝ => Real.exp (-u) + u * Real.exp (-u))
          Filter.atTop (nhds 0) := by
        simpa using h0.add h1
      have hMul := hAdd.const_mul (-(M ^ 4 / 8))
      simpa [mul_zero] using hMul.congr fun u => by ring
    exact (hComb.comp hArg).congr fun k => by
      dsimp only [Function.comp_apply, heatKernelBubbleAntideriv]
      have hExpArg : -(2 * k ^ 2 / M ^ 2) = -2 * k ^ 2 / M ^ 2 := by ring
      rw [hExpArg]
  have hHKInt : (∫ k in Set.Ioi (0 : ℝ), k ^ 3 * Real.exp (-2 * k ^ 2 / M ^ 2)) = M ^ 4 / 8 := by
    have h := MeasureTheory.integral_Ioi_of_hasDerivAt_of_nonneg'
      (fun k _ => hHKDeriv k)
      (fun k hk => by
        have hkPos : 0 < k := hk
        positivity)
      hHKTendsto
    rw [h, hHK0]
    ring
  have hTDeriv : ∀ k : ℝ,
      HasDerivAt (tomboulisBubbleAntideriv M) (k ^ 3 * Real.exp (-2 * k ^ 4 / M ^ 4)) k := by
    intro k
    unfold tomboulisBubbleAntideriv
    have hInner : HasDerivAt (fun t : ℝ => -2 * t ^ 4 / M ^ 4) (-8 * k ^ 3 / M ^ 4) k := by
      have h1 := ((hasDerivAt_pow 4 k).const_mul (-2 : ℝ)).div_const (M ^ 4)
      convert h1 using 1
      ring
    have hProd := hInner.exp.const_mul (-(M ^ 4 / 8))
    convert hProd using 1
    field_simp [hM.ne']
  have hT0 : tomboulisBubbleAntideriv M 0 = -(M ^ 4 / 8) := by
    unfold tomboulisBubbleAntideriv; simp
  have hTTendsto : Filter.Tendsto (tomboulisBubbleAntideriv M) Filter.atTop (nhds 0) := by
    have hArg : Filter.Tendsto (fun k : ℝ => 2 * k ^ 4 / M ^ 4) Filter.atTop Filter.atTop := by
      have hp4 : Filter.Tendsto (fun k : ℝ => k ^ 4) Filter.atTop Filter.atTop :=
        Filter.tendsto_pow_atTop (by norm_num : 4 ≠ 0)
      have hmul : Filter.Tendsto (fun k : ℝ => (2 / M ^ 4) * k ^ 4) Filter.atTop Filter.atTop :=
        Filter.Tendsto.const_mul_atTop (by positivity) hp4
      exact hmul.congr fun k => by ring
    have hLim := (Real.tendsto_exp_neg_atTop_nhds_zero.comp hArg).const_mul (-(M ^ 4 / 8))
    simpa [mul_zero] using hLim.congr fun k => by
      unfold tomboulisBubbleAntideriv
      simp [neg_div]
  have hTInt : (∫ k in Set.Ioi (0 : ℝ), k ^ 3 * Real.exp (-2 * k ^ 4 / M ^ 4)) = M ^ 4 / 8 := by
    have h := MeasureTheory.integral_Ioi_of_hasDerivAt_of_nonneg'
      (fun k _ => hTDeriv k)
      (fun k hk => by
        have hkPos : 0 < k := hk
        positivity)
      hTTendsto
    rw [h, hT0]
    ring
  have hTNorm : ∀ E : ℝ, E ≠ 0 →
      ‖1 / tomboulisD2 M (E : ℂ)‖ = (1 / |E|) * Real.exp (-(E ^ 2 / M ^ 4)) ∧
      ‖1 / tomboulisD2 M (Complex.I * (E : ℂ))‖ = (1 / |E|) * Real.exp (E ^ 2 / M ^ 4) := by
    intro E _hE
    refine ⟨?_, ?_⟩
    · unfold tomboulisD2
      have hExpArg : ((E : ℂ) ^ 2 / ((M ^ 4 : ℝ) : ℂ)) = (((E ^ 2 / M ^ 4 : ℝ) : ℂ)) := by
        push_cast; rfl
      rw [one_div, norm_inv, norm_mul, Complex.norm_real, Real.norm_eq_abs, hExpArg,
        Complex.norm_exp_ofReal, mul_inv, ← Real.exp_neg, one_div]
    · unfold tomboulisD2
      have hISq : (Complex.I * (E : ℂ)) ^ 2 = -((E ^ 2 : ℝ) : ℂ) := by
        rw [mul_pow, Complex.I_sq]; push_cast; ring
      have hExpArg : ((Complex.I * (E : ℂ)) ^ 2 / ((M ^ 4 : ℝ) : ℂ)) =
          (((-(E ^ 2 / M ^ 4) : ℝ) : ℂ)) := by
        rw [hISq]; push_cast; rw [neg_div]
      rw [one_div, norm_inv, norm_mul, norm_mul, Complex.norm_I, one_mul, Complex.norm_real,
        Real.norm_eq_abs, hExpArg, Complex.norm_exp_ofReal, mul_inv, ← Real.exp_neg, neg_neg,
        one_div]
  have hStokesDiv : Filter.Tendsto (fun E : ℝ => ‖1 / tomboulisD2 M (Complex.I * (E : ℂ))‖)
      Filter.atTop Filter.atTop := by
    have hBound : ∀ᶠ E : ℝ in Filter.atTop, E / M ^ 4 ≤ ‖1 / tomboulisD2 M (Complex.I * (E : ℂ))‖ := by
      filter_upwards [Filter.eventually_gt_atTop (0 : ℝ)] with E hE
      rw [(hTNorm E hE.ne').2, abs_of_pos hE]
      have hExpGe : 1 + E ^ 2 / M ^ 4 ≤ Real.exp (E ^ 2 / M ^ 4) := by
        linarith [Real.add_one_le_exp (E ^ 2 / M ^ 4)]
      have h1 : E / M ^ 4 ≤ (1 / E) * (1 + E ^ 2 / M ^ 4) := by
        have hInv : 0 < 1 / E := by positivity
        field_simp [hE.ne', hM4Pos.ne']
        nlinarith [hM4Pos]
      exact h1.trans (mul_le_mul_of_nonneg_left hExpGe (by positivity))
    have hLin : Filter.Tendsto (fun E : ℝ => E / M ^ 4) Filter.atTop Filter.atTop := by
      have h1 : Filter.Tendsto (fun E : ℝ => (1 / M ^ 4) * E) Filter.atTop Filter.atTop :=
        Filter.Tendsto.const_mul_atTop (by positivity) Filter.tendsto_id
      exact h1.congr fun E => by ring
    exact Filter.tendsto_atTop_mono' Filter.atTop hBound hLin
  have hHKNorm : ∀ E : ℝ, 0 < E →
      ‖1 / heatKernelD2 M (-E : ℂ)‖ = (1 / E) * Real.exp (-(E / M ^ 2)) ∧
      ‖1 / heatKernelD2 M (E : ℂ)‖ = (1 / E) * Real.exp (E / M ^ 2) := by
    intro E hE
    refine ⟨?_, ?_⟩
    · unfold heatKernelD2
      have hArg : -(-(E : ℂ)) / ((M ^ 2 : ℝ) : ℂ) = (((E / M ^ 2 : ℝ) : ℂ)) := by
        rw [neg_neg]; push_cast; rfl
      rw [one_div, norm_inv, norm_mul, norm_neg, Complex.norm_real, Real.norm_of_nonneg hE.le,
        hArg, Complex.norm_exp_ofReal, mul_inv, ← Real.exp_neg, one_div]
    · unfold heatKernelD2
      have hArg : -(E : ℂ) / ((M ^ 2 : ℝ) : ℂ) = (((-(E / M ^ 2) : ℝ) : ℂ)) := by
        push_cast; rw [neg_div]
      rw [one_div, norm_inv, norm_mul, Complex.norm_real, Real.norm_of_nonneg hE.le,
        hArg, Complex.norm_exp_ofReal, mul_inv, ← Real.exp_neg, neg_neg, one_div]
  exact ⟨hHKZero, hTZero, hHKRes, hTRes, hHKDeriv, hHK0, hHKTendsto, hHKInt,
    hTDeriv, hT0, hTTendsto, hTInt, hTNorm, hStokesDiv, hHKNorm⟩

private theorem unitary_norm_conservation_cauchy_schwarz_and_d31_coin :
    (∀ (n : ℕ) (U : Matrix (Fin n) (Fin n) ℂ), U.conjTranspose * U = 1 →
      (∀ ψ : Fin n → ℂ,
        (∑ i : Fin n, Complex.normSq ((U.mulVec ψ) i)) = ∑ i : Fin n, Complex.normSq (ψ i)) ∧
      (∀ ψ : Fin n → ℂ,
        (∑ i : Fin n, ‖(U.mulVec ψ) i‖ ^ 2) = ∑ i : Fin n, ‖ψ i‖ ^ 2) ∧
      (∀ φ ψ : Fin n → ℂ,
        Complex.normSq (∑ i : Fin n, star (φ i) * (U.mulVec ψ) i) ≤
          (∑ i : Fin n, Complex.normSq (φ i)) * (∑ i : Fin n, Complex.normSq (ψ i)))) ∧
    (∀ θ : ℝ, (d31Coin6 θ).conjTranspose * d31Coin6 θ = 1) := by
  have hUnit : ∀ (n : ℕ) (U : Matrix (Fin n) (Fin n) ℂ), U.conjTranspose * U = 1 →
      (∀ ψ : Fin n → ℂ,
        (∑ i : Fin n, Complex.normSq ((U.mulVec ψ) i)) = ∑ i : Fin n, Complex.normSq (ψ i)) ∧
      (∀ ψ : Fin n → ℂ,
        (∑ i : Fin n, ‖(U.mulVec ψ) i‖ ^ 2) = ∑ i : Fin n, ‖ψ i‖ ^ 2) ∧
      (∀ φ ψ : Fin n → ℂ,
        Complex.normSq (∑ i : Fin n, star (φ i) * (U.mulVec ψ) i) ≤
          (∑ i : Fin n, Complex.normSq (φ i)) * (∑ i : Fin n, Complex.normSq (ψ i))) := by
    intro n U hU
    have hNormSq : ∀ ψ : Fin n → ℂ,
        (∑ i : Fin n, Complex.normSq ((U.mulVec ψ) i)) = ∑ i : Fin n, Complex.normSq (ψ i) := by
      intro ψ
      have hC : (∑ i : Fin n, star ((U.mulVec ψ) i) * (U.mulVec ψ) i) =
          ∑ i : Fin n, star (ψ i) * ψ i := by
        calc
          ∑ i : Fin n, star ((U.mulVec ψ) i) * (U.mulVec ψ) i
              = ∑ i : Fin n, ∑ a : Fin n, ∑ b : Fin n,
                  star (ψ a) * (U.conjTranspose a i * U i b) * ψ b := by
                refine Finset.sum_congr rfl fun i _ => ?_
                rw [Matrix.mulVec, dotProduct, star_sum, Finset.sum_mul]
                refine Finset.sum_congr rfl fun a _ => ?_
                rw [Finset.mul_sum]
                refine Finset.sum_congr rfl fun b _ => ?_
                simp only [star_mul, Matrix.conjTranspose_apply]
                ring
          _ = ∑ a : Fin n, ∑ b : Fin n, star (ψ a) * ((U.conjTranspose * U) a b) * ψ b := by
                rw [Finset.sum_comm]
                refine Finset.sum_congr rfl fun a _ => ?_
                rw [Finset.sum_comm]
                refine Finset.sum_congr rfl fun b _ => ?_
                rw [Matrix.mul_apply, Finset.mul_sum, Finset.sum_mul]
          _ = ∑ a : Fin n, star (ψ a) * ψ a := by
                refine Finset.sum_congr rfl fun a _ => ?_
                rw [hU]
                simp [Matrix.one_apply]
      have hRe := congrArg Complex.re hC
      have hDiagRe : ∀ z : ℂ, (star z * z).re = Complex.normSq z := fun z => by
        have h1 : star z * z = (Complex.normSq z : ℂ) := by
          rw [mul_comm]; simpa [Complex.star_def] using Complex.mul_conj z
        rw [h1, Complex.ofReal_re]
      simp only [Complex.re_sum, hDiagRe] at hRe
      exact hRe
    have hNormPow : ∀ ψ : Fin n → ℂ,
        (∑ i : Fin n, ‖(U.mulVec ψ) i‖ ^ 2) = ∑ i : Fin n, ‖ψ i‖ ^ 2 := by
      intro ψ
      have h := hNormSq ψ
      simpa [Complex.normSq_eq_norm_sq] using h
    have hCS : ∀ φ ψ : Fin n → ℂ,
        Complex.normSq (∑ i : Fin n, star (φ i) * (U.mulVec ψ) i) ≤
          (∑ i : Fin n, Complex.normSq (φ i)) * (∑ i : Fin n, Complex.normSq (ψ i)) := by
      intro φ ψ
      set v : Fin n → ℂ := U.mulVec ψ
      have hEq : (∑ i : Fin n, Complex.normSq (φ i)) * (∑ j : Fin n, Complex.normSq (v j)) -
          Complex.normSq (∑ i : Fin n, star (φ i) * v i) =
          (1 / 2 : ℝ) * ∑ i : Fin n, ∑ j : Fin n,
            Complex.normSq (φ i * v j - φ j * v i) := by
        have hDiag : ∀ z : ℂ, (Complex.normSq z : ℂ) = z * star z := fun z => by
          simpa [Complex.star_def] using (Complex.mul_conj z).symm
        apply Complex.ofReal_injective
        simp only [Complex.ofReal_sub, Complex.ofReal_mul, Complex.ofReal_sum, Complex.ofReal_div,
          Complex.ofReal_one, Complex.ofReal_ofNat, hDiag]
        have hLHS2 :
            (∑ i : Fin n, star (φ i) * v i) * star (∑ j : Fin n, star (φ j) * v j) =
            ∑ i : Fin n, ∑ j : Fin n, star (φ i) * v i * (φ j * star (v j)) := by
          rw [star_sum, Finset.sum_mul]
          refine Finset.sum_congr rfl fun i _ => ?_
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl fun j _ => ?_
          rw [star_mul, star_star, mul_comm (star (v j))]
        have hLHS1 :
            (∑ i : Fin n, φ i * star (φ i)) * (∑ j : Fin n, v j * star (v j)) =
            ∑ i : Fin n, ∑ j : Fin n, φ i * star (φ i) * (v j * star (v j)) := by
          rw [Finset.sum_mul]
          refine Finset.sum_congr rfl fun i _ => Finset.mul_sum _ _ _
        have hRHSExpand :
            (∑ i : Fin n, ∑ j : Fin n,
              (φ i * v j - φ j * v i) * star (φ i * v j - φ j * v i)) =
            (∑ i : Fin n, ∑ j : Fin n, φ i * star (φ i) * (v j * star (v j))) +
            (∑ i : Fin n, ∑ j : Fin n, φ j * star (φ j) * (v i * star (v i))) -
            (∑ i : Fin n, ∑ j : Fin n, star (φ i) * v i * (φ j * star (v j))) -
            (∑ i : Fin n, ∑ j : Fin n, star (φ j) * v j * (φ i * star (v i))) := by
          simp only [← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
          refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
          rw [star_sub, star_mul, star_mul]
          ring
        have hSwapA :
            (∑ i : Fin n, ∑ j : Fin n, φ j * star (φ j) * (v i * star (v i))) =
            ∑ i : Fin n, ∑ j : Fin n, φ i * star (φ i) * (v j * star (v j)) :=
          Finset.sum_comm
        have hSwapB :
            (∑ i : Fin n, ∑ j : Fin n, star (φ j) * v j * (φ i * star (v i))) =
            ∑ i : Fin n, ∑ j : Fin n, star (φ i) * v i * (φ j * star (v j)) :=
          Finset.sum_comm
        rw [hLHS1, hLHS2, hRHSExpand, hSwapA, hSwapB]
        ring
      have hNonneg : 0 ≤ (1 / 2 : ℝ) * ∑ i : Fin n, ∑ j : Fin n,
          Complex.normSq (φ i * v j - φ j * v i) :=
        mul_nonneg (by positivity) (Finset.sum_nonneg fun _ _ => Finset.sum_nonneg fun _ _ =>
          Complex.normSq_nonneg _)
      have hBound : Complex.normSq (∑ i : Fin n, star (φ i) * v i) ≤
          (∑ i : Fin n, Complex.normSq (φ i)) * (∑ j : Fin n, Complex.normSq (v j)) := by
        linarith
      simpa [v, hNormSq ψ] using hBound
    exact ⟨hNormSq, hNormPow, hCS⟩
  have hCoin : ∀ θ : ℝ, (d31Coin6 θ).conjTranspose * d31Coin6 θ = 1 := by
    intro θ
    let J6 : Matrix (Fin 6) (Fin 6) ℂ := Matrix.of fun _ _ => 1
    let G6 : Matrix (Fin 6) (Fin 6) ℂ := (1 / 3 : ℂ) • J6 - 1
    have hJ6Sq : J6 * J6 = (6 : ℂ) • J6 := by
      ext i j
      simp [J6, Matrix.mul_apply]
    have hG6Sq : G6 * G6 = 1 := by
      have h1 : G6 * G6 = (1 / 9 : ℂ) • (J6 * J6) - (2 / 3 : ℂ) • J6 + 1 := by
        ext i j
        simp only [G6, Matrix.sub_mul, Matrix.mul_sub, Matrix.one_mul, Matrix.mul_one,
          Matrix.smul_mul, Matrix.mul_smul, Matrix.add_apply, Matrix.sub_apply,
          Matrix.smul_apply, smul_eq_mul]
        ring
      rw [h1, hJ6Sq]
      ext i j
      simp only [J6, Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, Matrix.of_apply,
        smul_eq_mul]
      ring
    have hG6Herm : G6.conjTranspose = G6 := by
      ext i j
      by_cases hij : i = j
      · subst hij; simp [G6, J6]
      · have hji : j ≠ i := Ne.symm hij
        simp [G6, J6, hij, hji]
    have hCoinEq : d31Coin6 θ = (Real.cos θ : ℂ) • (1 : Matrix (Fin 6) (Fin 6) ℂ) +
        (Complex.I * (Real.sin θ : ℂ)) • G6 := by
      ext i j
      by_cases hij : i = j
      · subst hij; simp [d31Coin6, G6, J6]; ring
      · simp [d31Coin6, G6, J6, hij]; ring
    have hCoinDagger : (d31Coin6 θ).conjTranspose =
        (Real.cos θ : ℂ) • (1 : Matrix (Fin 6) (Fin 6) ℂ) -
        (Complex.I * (Real.sin θ : ℂ)) • G6 := by
      rw [hCoinEq, Matrix.conjTranspose_add, Matrix.conjTranspose_smul, Matrix.conjTranspose_smul,
        Matrix.conjTranspose_one, hG6Herm]
      have hStarCos : star (Real.cos θ : ℂ) = (Real.cos θ : ℂ) :=
        Complex.conj_ofReal (Real.cos θ)
      have hStarISin : star (Complex.I * (Real.sin θ : ℂ)) = -(Complex.I * (Real.sin θ : ℂ)) := by
        change (starRingEnd ℂ) (Complex.I * (Real.sin θ : ℂ)) = -(Complex.I * (Real.sin θ : ℂ))
        rw [map_mul, Complex.conj_I, Complex.conj_ofReal]
        ring
      rw [hStarCos, hStarISin, neg_smul, sub_eq_add_neg]
    have hCSq : (Real.cos θ : ℂ) ^ 2 + (Real.sin θ : ℂ) ^ 2 = 1 := by
      exact_mod_cast Real.cos_sq_add_sin_sq θ
    rw [hCoinDagger, hCoinEq]
    calc
      ((Real.cos θ : ℂ) • (1 : Matrix (Fin 6) (Fin 6) ℂ) - (Complex.I * (Real.sin θ : ℂ)) • G6) *
          ((Real.cos θ : ℂ) • 1 + (Complex.I * (Real.sin θ : ℂ)) • G6)
          = ((Real.cos θ : ℂ) ^ 2) • (1 : Matrix (Fin 6) (Fin 6) ℂ) -
            ((Complex.I * (Real.sin θ : ℂ)) ^ 2) • (G6 * G6) := by
              simp only [Matrix.sub_mul, Matrix.mul_add, Matrix.smul_mul, Matrix.mul_smul,
                Matrix.one_mul, Matrix.mul_one]
              ext i j
              simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
              ring
      _ = (((Real.cos θ : ℂ) ^ 2 + (Real.sin θ : ℂ) ^ 2)) • (1 : Matrix (Fin 6) (Fin 6) ℂ) := by
              rw [hG6Sq]
              ext i j
              simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
              have hI2 : Complex.I ^ 2 = -1 := Complex.I_sq
              linear_combination -(Real.sin θ : ℂ) ^ 2 * (1 : Matrix (Fin 6) (Fin 6) ℂ) i j * hI2
      _ = 1 := by rw [hCSq, one_smul]
  exact ⟨hUnit, hCoin⟩

/--
Scope: Formalizes the exact propagator-spectrum separation between four gravity regimes:
(1) Stelle `R + α R² + β C²` partial-fraction decomposition `1 / (s (1 - β s)) = 1 / s - 1 / (s - 1 / β)`
with exact residue `+1` at `s = 0` and exact ghost residue `-1` at `s = 1 / β` plus static Yukawa
cancellation `1 - 4 / 3 + 1 / 3 = 0`,
(2) pure Starobinsky `R + α R²` with zero spin-2 ghosts, healthy positive-residue scalaron (`+1 / 2`
projector, `+1 / 3` Yukawa), and exact 1-loop matter Weyl-squared coefficients `292 / (1920 π²)`
(SM + `3 ν_R`) and `694 / (1920 π²)` (`Spin(10)`),
(3) entire-function `D₄` heat-kernel (`s exp(-s / M²)`) and Tomboulis quartic (`s exp(s² / M⁴)`)
denominators with zero nonzero complex zeros anywhere in `ℂ`, exact `s = 0` residue `+1`, exact
UV-finite 1-loop graviton bubble `∫_0^∞ k³ exp(-2 k² / M²) dk = ∫_0^∞ k³ exp(-2 k⁴ / M⁴) dk = M⁴ / 8`,
and exact two-sided real-axis decay vs imaginary-axis Stokes-wedge divergence,
(4) exact `ℓ²` norm conservation and Cauchy-Schwarz amplitude bounds for arbitrary finite unitary
operators `Uᴴ U = 1`, instantiated on the `6 × 6` `O_h`-isotropic `D_{3, 1}` unitary scattering coin.

Does not prove: Nonlinear loop renormalizability of nonlocal IDG, Anselmi/Tomboulis Stokes-wedge
contour prescriptions, micro-acausal temporal smearing tail percentages, full 3+1D `L = 10` lattice
shift-coin propagation (`c = 1` lightcone bound and `D_{3, 1}` parity preservation), or numerical
3D Newtonian `erf` Fourier integration (verified in the companion deterministic TypeScript lab).
-/
theorem thm_tsgc_stelle_ghost_starobinsky_entire_formfactor_and_unitary_qca :
    -- (1) Stelle R + α R² + β C² exact partial-fraction ghost residue -1 and Yukawa cancellation
    (∀ β : ℝ, 0 < β →
      let mGhostSq : ℂ := ((1 / β : ℝ) : ℂ)
      (∀ s : ℂ, stelleD2 β s = 0 ↔ s = 0 ∨ s = mGhostSq) ∧
      (∀ s : ℂ, s ≠ 0 → s ≠ mGhostSq →
        1 / stelleD2 β s = 1 / s - 1 / (s - mGhostSq)) ∧
      Filter.Tendsto (fun s : ℂ => s / stelleD2 β s) (nhdsWithin 0 {0}ᶜ) (nhds (1 : ℂ)) ∧
      Filter.Tendsto (fun s : ℂ => (s - mGhostSq) / stelleD2 β s)
        (nhdsWithin mGhostSq {mGhostSq}ᶜ) (nhds (-1 : ℂ)) ∧
      ((1 : ℚ) + (-1 * (2 / 3) / (1 / 2)) + ((1 / 2) * (1 / 3) / (1 / 2)) = 0)) ∧
    -- (2) Pure Starobinsky R + α R² ghost-free spin-2, positive scalaron (+1/2 proj, +1/3 Yukawa), and 1-loop C² coefficients
    ((∀ s : ℂ, starobinskyD2 s = 0 ↔ s = 0) ∧
      Filter.Tendsto (fun s : ℂ => s / starobinskyD2 s) (nhdsWithin 0 {0}ᶜ) (nhds (1 : ℂ)) ∧
      (∀ α : ℝ, 0 < α →
        let mScSq : ℂ := ((1 / (6 * α) : ℝ) : ℂ)
        (∀ s : ℂ, s ≠ 0 → s ≠ mScSq →
          (-(1 / 2 : ℂ)) / starobinskyD0 α s = (-(1 / 2 : ℂ)) / s + (1 / 2 : ℂ) / (s - mScSq)) ∧
        Filter.Tendsto (fun s : ℂ => (s - mScSq) * ((-(1 / 2 : ℂ)) / starobinskyD0 α s))
          (nhdsWithin mScSq {mScSq}ᶜ) (nhds (1 / 2 : ℂ))) ∧
      ((1 / 2 : ℚ) * (1 / 3) / (1 / 2) = 1 / 3) ∧
      oneLoopWeylCoeff 4 24 12 = 292 / (1920 * Real.pi ^ 2) ∧
      0 < oneLoopWeylCoeff 4 24 12 ∧
      oneLoopWeylCoeff 10 24 45 = 694 / (1920 * Real.pi ^ 2)) ∧
    -- (3) Entire-function D₄ heat-kernel & Tomboulis quartic: 0 ghosts in ℂ, UV-finite M⁴ / 8 bubble, Stokes contrast
    (∀ M : ℝ, 0 < M →
      (∀ s : ℂ, heatKernelD2 M s = 0 ↔ s = 0) ∧
      (∀ s : ℂ, tomboulisD2 M s = 0 ↔ s = 0) ∧
      Filter.Tendsto (fun s : ℂ => s / heatKernelD2 M s) (nhdsWithin 0 {0}ᶜ) (nhds (1 : ℂ)) ∧
      Filter.Tendsto (fun s : ℂ => s / tomboulisD2 M s) (nhdsWithin 0 {0}ᶜ) (nhds (1 : ℂ)) ∧
      (∀ k : ℝ, HasDerivAt (heatKernelBubbleAntideriv M) (k ^ 3 * Real.exp (-2 * k ^ 2 / M ^ 2)) k) ∧
      heatKernelBubbleAntideriv M 0 = -(M ^ 4 / 8) ∧
      Filter.Tendsto (heatKernelBubbleAntideriv M) Filter.atTop (nhds 0) ∧
      (∫ k in Set.Ioi (0 : ℝ), k ^ 3 * Real.exp (-2 * k ^ 2 / M ^ 2)) = M ^ 4 / 8 ∧
      (∀ k : ℝ, HasDerivAt (tomboulisBubbleAntideriv M) (k ^ 3 * Real.exp (-2 * k ^ 4 / M ^ 4)) k) ∧
      tomboulisBubbleAntideriv M 0 = -(M ^ 4 / 8) ∧
      Filter.Tendsto (tomboulisBubbleAntideriv M) Filter.atTop (nhds 0) ∧
      (∫ k in Set.Ioi (0 : ℝ), k ^ 3 * Real.exp (-2 * k ^ 4 / M ^ 4)) = M ^ 4 / 8 ∧
      (∀ E : ℝ, E ≠ 0 →
        ‖1 / tomboulisD2 M (E : ℂ)‖ = (1 / |E|) * Real.exp (-(E ^ 2 / M ^ 4)) ∧
        ‖1 / tomboulisD2 M (Complex.I * (E : ℂ))‖ = (1 / |E|) * Real.exp (E ^ 2 / M ^ 4)) ∧
      Filter.Tendsto (fun E : ℝ => ‖1 / tomboulisD2 M (Complex.I * (E : ℂ))‖)
        Filter.atTop Filter.atTop ∧
      (∀ E : ℝ, 0 < E →
        ‖1 / heatKernelD2 M (-E : ℂ)‖ = (1 / E) * Real.exp (-(E / M ^ 2)) ∧
        ‖1 / heatKernelD2 M (E : ℂ)‖ = (1 / E) * Real.exp (E / M ^ 2))) ∧
    -- (4) Arbitrary finite unitary operator norm-1 conservation + D_{3, 1} 6-port unitary coin
    ((∀ (n : ℕ) (U : Matrix (Fin n) (Fin n) ℂ), U.conjTranspose * U = 1 →
        (∀ ψ : Fin n → ℂ,
          (∑ i : Fin n, Complex.normSq ((U.mulVec ψ) i)) = ∑ i : Fin n, Complex.normSq (ψ i)) ∧
        (∀ ψ : Fin n → ℂ,
          (∑ i : Fin n, ‖(U.mulVec ψ) i‖ ^ 2) = ∑ i : Fin n, ‖ψ i‖ ^ 2) ∧
        (∀ φ ψ : Fin n → ℂ,
          Complex.normSq (∑ i : Fin n, star (φ i) * (U.mulVec ψ) i) ≤
            (∑ i : Fin n, Complex.normSq (φ i)) * (∑ i : Fin n, Complex.normSq (ψ i)))) ∧
      (∀ θ : ℝ, (d31Coin6 θ).conjTranspose * d31Coin6 θ = 1)) :=
  ⟨stelle_partial_fraction_and_residues, starobinsky_and_one_loop_weyl,
    entire_formfactor_ghost_free_bubble_and_stokes,
    unitary_norm_conservation_cauchy_schwarz_and_d31_coin⟩

/-! ## Section 3: Reflection-Positive CDT Transfer Matrices, KMB Relative Entropy, and `D₃` Hollands-Wald Energy -/

/-- Bochner Gaussian-`√V` CDT transfer matrix `T_{Bochner}(i, j) = w_i w_j exp(-γ (√v_i - √v_j)²)`. -/
def cdtBochnerKernel {n : ℕ} (v w : Fin n → ℝ) (γ : ℝ) (i j : Fin n) : ℝ :=
  w i * w j * Real.exp (-γ * (Real.sqrt (v i) - Real.sqrt (v j)) ^ 2)

/-- AGJL Cauchy-Laplace CDT transfer matrix `T_{AGJL}(i, j) = w_i w_j exp(-γ (v_i - v_j)² / (v_i + v_j))`. -/
def cdtAgjlKernel {n : ℕ} (v w : Fin n → ℝ) (γ : ℝ) (i j : Fin n) : ℝ :=
  w i * w j * Real.exp (-γ * (v i - v j) ^ 2 / (v i + v j))

/-- Wrong-sign Euclidean GHP `2 × 2` control matrix `[[1, e^γ], [e^γ, 1]]`. -/
def wrongSignGhp2 (γ : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  !![1, Real.exp γ; Real.exp γ, 1]

/-- Commuting / diagonal Klein (Kullback-Leibler) relative entropy `S(p || q) = ∑_i p_i ln(p_i / q_i)`. -/
def relEntropy {n : ℕ} (p q : Fin n → ℝ) : ℝ :=
  ∑ i : Fin n, p i * Real.log (p i / q i)

/-- Discrete Shannon / von Neumann entropy `S_EE(p) = -∑_i p_i ln(p_i)`. -/
def shannonEntropy {n : ℕ} (p : Fin n → ℝ) : ℝ :=
  -(∑ i : Fin n, p i * Real.log (p i))

/-- Modular Hamiltonian expectation `⟨K₀⟩_p = ∑_i p_i (-ln q_i)` for reference state `q`. -/
def modularExp {n : ℕ} (q p : Fin n → ℝ) : ℝ :=
  ∑ i : Fin n, p i * (-Real.log (q i))

/-- Logarithmic mean `L(x, y) = (x - y) / (ln x - ln y)` (`L(x, x) = x`) governing the
    Kubo-Mori-Bogoliubov Quantum Fisher metric. -/
def logMean (x y : ℝ) : ℝ :=
  if x = y then x else (x - y) / (Real.log x - Real.log y)

/-- Non-commuting second-order Kubo-Mori-Bogoliubov Quantum Fisher metric
    `g_{KMB}(p, A) = ∑_{a, b} L(p_a, p_b) |A_{ab}|²`. -/
def kmbFisherMetric {n : ℕ} (p : Fin n → ℝ) (A : Matrix (Fin n) (Fin n) ℂ) : ℝ :=
  ∑ a : Fin n, ∑ b : Fin n, logMean (p a) (p b) * Complex.normSq (A a b)

/-- Eigenbasis Duhamel first-variation matrix `δρ_{ab} = -L(p_a, p_b) δK̃_{ab}` in the eigenbasis of `σ`. -/
def duhamelFirstVariation {n : ℕ} (p : Fin n → ℝ) (dK : Matrix (Fin n) (Fin n) ℂ) :
    Matrix (Fin n) (Fin n) ℂ :=
  Matrix.of fun a b => -((logMean (p a) (p b) : ℝ) : ℂ) * dK a b

/-- Discrete `O(h²)` Hollands-Wald canonical gravitational energy on a finite `D₃` spatial grid with
    unit site weight `V_x = 1` (the companion TypeScript convergence audit multiplies by uniform
    `voxelVolume = 1 / siteCountD3` to match the continuum `[0, 1]³` integral). -/
def hollandsWaldCanonicalEnergy {N : ℕ} (gNewton : ℝ)
    (hDot : Fin N → Fin 3 → Fin 3 → ℝ) (hGrad : Fin N → Fin 3 → Fin 3 → Fin 3 → ℝ) : ℝ :=
  (1 / (32 * Real.pi * gNewton)) *
    ∑ x : Fin N,
      ((∑ i : Fin 3, ∑ j : Fin 3, (hDot x i j) ^ 2) +
        (∑ k : Fin 3, ∑ i : Fin 3, ∑ j : Fin 3, (hGrad x k i j) ^ 2))

/-- Continuum-normalized `12`-neighbor `D₃` discrete spatial Laplacian
    `Δ_{D₃} f(x) = (1 / (4 a²)) ∑_{d=0}^{11} (f(nbr(x, d)) - f(x))`. -/
def d3DiscreteLaplacian {N : ℕ} (a : ℝ) (nbr : Fin N → Fin 12 → Fin N) (f : Fin N → ℝ)
    (x : Fin N) : ℝ :=
  (1 / (4 * a ^ 2)) * ∑ d : Fin 12, (f (nbr x d) - f x)

/-! ### Private Proofs for Section 3 -/

private theorem vandermonde_zero_of_injective {n : ℕ} (u a : Fin n → ℝ) (hInj : Function.Injective u)
    (hZero : ∀ k : Fin n, (∑ i : Fin n, a i * u i ^ k.val) = 0) :
    a = 0 := by
  let V : Matrix (Fin n) (Fin n) ℝ := (Matrix.vandermonde u).transpose
  have hDetNe : V.det ≠ 0 := by
    rw [Matrix.det_transpose, Matrix.det_vandermonde]
    refine Finset.prod_ne_zero_iff.mpr fun i _ => Finset.prod_ne_zero_iff.mpr fun j hj => ?_
    have hlt : i < j := Finset.mem_Ioi.mp hj
    exact sub_ne_zero.mpr fun hEq => hlt.ne (hInj hEq).symm
  have hMulZero : V.mulVec a = 0 := by
    ext k
    simp only [V, Matrix.mulVec, dotProduct, Matrix.transpose_apply, Matrix.vandermonde_apply,
      Pi.zero_apply]
    simpa [mul_comm] using hZero k
  have hSmul : V.det • a = 0 := by
    calc
      V.det • a = (V.adjugate * V).mulVec a := by
        rw [Matrix.adjugate_mul, Matrix.smul_mulVec, Matrix.one_mulVec]
      _ = V.adjugate.mulVec (V.mulVec a) := (Matrix.mulVec_mulVec _ _ _).symm
      _ = 0 := by rw [hMulZero, Matrix.mulVec_zero]
  exact (smul_eq_zero.mp hSmul).resolve_left hDetNe

private theorem cdt_bochner_positive_definite {n : ℕ} (v w : Fin n → ℝ) (γ : ℝ)
    (hγ : 0 < γ) (hv : ∀ i, 0 < v i) (hw : ∀ i, 0 < w i) :
    (∀ c : Fin n → ℝ, 0 ≤ ∑ i : Fin n, ∑ j : Fin n, c i * c j * cdtBochnerKernel v w γ i j) ∧
    (Function.Injective v → ∀ c : Fin n → ℝ, c ≠ 0 →
      0 < ∑ i : Fin n, ∑ j : Fin n, c i * c j * cdtBochnerKernel v w γ i j) := by
  let u : Fin n → ℝ := fun i => Real.sqrt (v i)
  have hHasSum : ∀ c : Fin n → ℝ,
      let a : Fin n → ℝ := fun i => c i * w i * Real.exp (-γ * u i ^ 2)
      HasSum (fun k : ℕ => ((2 * γ) ^ k / (k.factorial : ℝ)) * (∑ i : Fin n, a i * u i ^ k) ^ 2)
        (∑ i : Fin n, ∑ j : Fin n, c i * c j * cdtBochnerKernel v w γ i j) := by
    intro c a
    have hPair : ∀ i j : Fin n,
        HasSum (fun k : ℕ => a i * a j * ((2 * γ * u i * u j) ^ k / (k.factorial : ℝ)))
          (c i * c j * cdtBochnerKernel v w γ i j) := by
      intro i j
      have hExp : HasSum (fun k : ℕ => (2 * γ * u i * u j) ^ k / (k.factorial : ℝ))
          (Real.exp (2 * γ * u i * u j)) := by
        rw [Real.exp_eq_exp_ℝ]
        exact NormedSpace.expSeries_div_hasSum_exp (2 * γ * u i * u j)
      have hMul := hExp.mul_left (a i * a j)
      have hEq : a i * a j * Real.exp (2 * γ * u i * u j) =
          c i * c j * cdtBochnerKernel v w γ i j := by
        unfold cdtBochnerKernel
        simp only [a, u]
        have hExpProd :
            Real.exp (-γ * Real.sqrt (v i) ^ 2) * Real.exp (-γ * Real.sqrt (v j) ^ 2) *
              Real.exp (2 * γ * Real.sqrt (v i) * Real.sqrt (v j)) =
            Real.exp (-γ * (Real.sqrt (v i) - Real.sqrt (v j)) ^ 2) := by
          rw [← Real.exp_add, ← Real.exp_add]
          congr 1
          ring
        calc
          c i * w i * Real.exp (-γ * Real.sqrt (v i) ^ 2) *
              (c j * w j * Real.exp (-γ * Real.sqrt (v j) ^ 2)) *
              Real.exp (2 * γ * Real.sqrt (v i) * Real.sqrt (v j))
              = c i * c j * (w i * w j *
                  (Real.exp (-γ * Real.sqrt (v i) ^ 2) * Real.exp (-γ * Real.sqrt (v j) ^ 2) *
                    Real.exp (2 * γ * Real.sqrt (v i) * Real.sqrt (v j)))) := by ring
          _ = c i * c j * (w i * w j * Real.exp (-γ * (Real.sqrt (v i) - Real.sqrt (v j)) ^ 2)) := by
                rw [hExpProd]
      rwa [hEq] at hMul
    have hDouble : HasSum
        (fun k : ℕ => ∑ i : Fin n, ∑ j : Fin n,
          a i * a j * ((2 * γ * u i * u j) ^ k / (k.factorial : ℝ)))
        (∑ i : Fin n, ∑ j : Fin n, c i * c j * cdtBochnerKernel v w γ i j) :=
      hasSum_sum fun i _ => hasSum_sum fun j _ => hPair i j
    refine hDouble.congr_fun fun k => ?_
    have hTerm :
        (∑ i : Fin n, ∑ j : Fin n, a i * a j * ((2 * γ * u i * u j) ^ k / (k.factorial : ℝ))) =
        ((2 * γ) ^ k / (k.factorial : ℝ)) * (∑ i : Fin n, a i * u i ^ k) ^ 2 := by
      rw [sq, Finset.sum_mul, Finset.mul_sum]
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Finset.mul_sum, Finset.mul_sum]
      refine Finset.sum_congr rfl fun j _ => ?_
      rw [mul_pow, mul_pow]
      ring
    exact hTerm.symm
  have hNonneg : ∀ c : Fin n → ℝ,
      0 ≤ ∑ i : Fin n, ∑ j : Fin n, c i * c j * cdtBochnerKernel v w γ i j := by
    intro c
    exact (hHasSum c).nonneg fun k => by positivity
  refine ⟨hNonneg, ?_⟩
  intro hInj c hc
  by_contra hNotPos
  have hEqZero : (∑ i : Fin n, ∑ j : Fin n, c i * c j * cdtBochnerKernel v w γ i j) = 0 :=
    le_antisymm (not_lt.mp hNotPos) (hNonneg c)
  let a : Fin n → ℝ := fun i => c i * w i * Real.exp (-γ * u i ^ 2)
  have hS := hHasSum c
  rw [hEqZero] at hS
  have hEachZero : ∀ k : ℕ,
      ((2 * γ) ^ k / (k.factorial : ℝ)) * (∑ i : Fin n, a i * u i ^ k) ^ 2 = 0 := by
    intro k
    have hLe : ((2 * γ) ^ k / (k.factorial : ℝ)) * (∑ i : Fin n, a i * u i ^ k) ^ 2 ≤ 0 := by
      have hMem : ((2 * γ) ^ k / (k.factorial : ℝ)) * (∑ i : Fin n, a i * u i ^ k) ^ 2 ≤
          ∑' m : ℕ, ((2 * γ) ^ m / (m.factorial : ℝ)) * (∑ i : Fin n, a i * u i ^ m) ^ 2 :=
        hS.summable.le_tsum k (fun m _ => by positivity)
      rwa [hS.tsum_eq] at hMem
    exact le_antisymm hLe (by positivity)
  have hSumZero : ∀ k : Fin n, (∑ i : Fin n, a i * u i ^ k.val) = 0 := by
    intro k
    have hK := hEachZero k.val
    have hFacPos : 0 < (2 * γ) ^ k.val / (k.val.factorial : ℝ) := by positivity
    have hSq0 : (∑ i : Fin n, a i * u i ^ k.val) ^ 2 = 0 :=
      (mul_eq_zero.mp hK).resolve_left hFacPos.ne'
    exact sq_eq_zero_iff.mp hSq0
  have hUInj : Function.Injective u := by
    intro i j hEq
    have hSq := congrArg (fun x => x ^ 2) hEq
    simp only [u, Real.sq_sqrt (hv i).le, Real.sq_sqrt (hv j).le] at hSq
    exact hInj hSq
  have hAZero : a = 0 := vandermonde_zero_of_injective u a hUInj hSumZero
  apply hc
  ext i
  have hAi : c i * w i * Real.exp (-γ * u i ^ 2) = 0 := congrFun hAZero i
  have hFacPos : 0 < w i * Real.exp (-γ * u i ^ 2) := mul_pos (hw i) (Real.exp_pos _)
  have hMul0 : c i * (w i * Real.exp (-γ * u i ^ 2)) = 0 := by linarith
  exact (mul_eq_zero.mp hMul0).resolve_right hFacPos.ne'

/-- Explicit antiderivative `G_m(a, t)` of `t^m e^{-a t}` satisfying `G_m(a, 0) = -m! / a^{m+1}`
    and `G_m(a, t) → 0` as `t → +∞` for every `a > 0`. -/
private def gammaExpAntideriv : ℕ → ℝ → ℝ → ℝ
  | 0, a, t => -Real.exp (-a * t) / a
  | m + 1, a, t =>
      -(t ^ (m + 1) * Real.exp (-a * t)) / a +
        (((m + 1 : ℕ) : ℝ) / a) * gammaExpAntideriv m a t

private theorem gammaExpAntideriv_props (m : ℕ) (a : ℝ) (ha : 0 < a) :
    (∀ t : ℝ, HasDerivAt (gammaExpAntideriv m a) (t ^ m * Real.exp (-a * t)) t) ∧
    gammaExpAntideriv m a 0 = -((m.factorial : ℝ) / a ^ (m + 1)) ∧
    Filter.Tendsto (gammaExpAntideriv m a) Filter.atTop (nhds 0) := by
  induction m with
  | zero =>
    have hDef0 : gammaExpAntideriv 0 a = fun t => -Real.exp (-a * t) / a := funext fun _ => rfl
    refine ⟨?_, ?_, ?_⟩
    · intro t
      rw [hDef0]
      have h1 : HasDerivAt (fun x : ℝ => -a * x) (-a) t := by
        simpa using (hasDerivAt_id t).const_mul (-a)
      have h2 := (h1.exp.neg).div_const a
      convert h2 using 1
      field_simp [ha.ne']
    · simp [gammaExpAntideriv, neg_div]
    · rw [hDef0]
      have hArg : Filter.Tendsto (fun t : ℝ => a * t) Filter.atTop Filter.atTop :=
        Filter.Tendsto.const_mul_atTop ha Filter.tendsto_id
      have hExp : Filter.Tendsto (fun t : ℝ => Real.exp (-a * t)) Filter.atTop (nhds 0) :=
        (Real.tendsto_exp_neg_atTop_nhds_zero.comp hArg).congr fun t => by simp [neg_mul]
      simpa using (hExp.neg).div_const a
  | succ m ih =>
    have hDefS : gammaExpAntideriv (m + 1) a = fun t =>
        -(t ^ (m + 1) * Real.exp (-a * t)) / a +
          (((m + 1 : ℕ) : ℝ) / a) * gammaExpAntideriv m a t := funext fun _ => rfl
    refine ⟨?_, ?_, ?_⟩
    · intro t
      rw [hDefS]
      have hPow : HasDerivAt (fun x : ℝ => x ^ (m + 1)) (((m + 1 : ℕ) : ℝ) * t ^ m) t := by
        simpa using hasDerivAt_pow (m + 1) t
      have hExp : HasDerivAt (fun x : ℝ => Real.exp (-a * x)) (Real.exp (-a * t) * (-a)) t := by
        have h1 : HasDerivAt (fun x : ℝ => -a * x) (-a) t := by
          simpa using (hasDerivAt_id t).const_mul (-a)
        exact h1.exp
      have hLeft := ((hPow.mul hExp).neg).div_const a
      have hRight := (ih.1 t).const_mul (((m + 1 : ℕ) : ℝ) / a)
      have hSum := hLeft.add hRight
      convert hSum using 1
      field_simp [ha.ne']
      ring
    · dsimp [gammaExpAntideriv]
      rw [ih.2.1, zero_pow (Nat.succ_ne_zero m), zero_mul, neg_zero, zero_div, zero_add]
      rw [Nat.factorial_succ, pow_succ]
      push_cast
      field_simp [ha.ne']
      ring
    · rw [hDefS]
      have hArg : Filter.Tendsto (fun t : ℝ => a * t) Filter.atTop Filter.atTop :=
        Filter.Tendsto.const_mul_atTop ha Filter.tendsto_id
      have h1 : Filter.Tendsto (fun u : ℝ => u ^ (m + 1) * Real.exp (-u)) Filter.atTop (nhds 0) :=
        Real.tendsto_pow_mul_exp_neg_atTop_nhds_zero (m + 1)
      have h2 : Filter.Tendsto (fun t : ℝ => (a * t) ^ (m + 1) * Real.exp (-a * t))
          Filter.atTop (nhds 0) :=
        (h1.comp hArg).congr fun t => by simp [neg_mul]
      have hLeft : Filter.Tendsto (fun t : ℝ => -(t ^ (m + 1) * Real.exp (-a * t)) / a)
          Filter.atTop (nhds 0) := by
        have hScaled := h2.const_mul (-(1 / a ^ (m + 2)))
        simpa [mul_zero] using hScaled.congr fun t => by
          rw [mul_pow, pow_succ]
          field_simp [ha.ne']
      have hRight : Filter.Tendsto
          (fun t : ℝ => (((m + 1 : ℕ) : ℝ) / a) * gammaExpAntideriv m a t)
          Filter.atTop (nhds 0) := by
        simpa [mul_zero] using ih.2.2.const_mul (((m + 1 : ℕ) : ℝ) / a)
      simpa [add_zero] using hLeft.add hRight

private theorem cauchy_power_psd {n : ℕ} (v d : Fin n → ℝ) (hv : ∀ i, 0 < v i) (k : ℕ) :
    0 ≤ ∑ i : Fin n, ∑ j : Fin n, d i * d j / (v i + v j) ^ k := by
  cases k with
  | zero =>
    have hEq : (∑ i : Fin n, ∑ j : Fin n, d i * d j / (v i + v j) ^ 0) = (∑ i : Fin n, d i) ^ 2 := by
      rw [sq, Finset.sum_mul]
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun j _ => by simp
    rw [hEq]
    exact sq_nonneg _
  | succ m =>
    have hInt : ∀ R : ℝ, 0 ≤ R →
        (∑ i : Fin n, ∑ j : Fin n,
          d i * d j * (gammaExpAntideriv m (v i + v j) R - gammaExpAntideriv m (v i + v j) 0)) =
        ∫ t in (0 : ℝ)..R, t ^ m * (∑ i : Fin n, d i * Real.exp (-v i * t)) ^ 2 := by
      intro R _hR
      have hAntideriv : ∀ t : ℝ,
          HasDerivAt (fun x : ℝ => ∑ i : Fin n, ∑ j : Fin n,
            d i * d j * gammaExpAntideriv m (v i + v j) x)
          (t ^ m * (∑ i : Fin n, d i * Real.exp (-v i * t)) ^ 2) t := by
        intro t
        have hSum := HasDerivAt.fun_sum fun i (_ : i ∈ Finset.univ) =>
          HasDerivAt.fun_sum fun j (_ : j ∈ Finset.univ) =>
            ((gammaExpAntideriv_props m (v i + v j) (add_pos (hv i) (hv j))).1 t).const_mul
              (d i * d j)
        convert hSum using 1
        rw [sq, Finset.sum_mul, Finset.mul_sum]
        refine Finset.sum_congr rfl fun i _ => ?_
        rw [Finset.mul_sum, Finset.mul_sum]
        refine Finset.sum_congr rfl fun j _ => ?_
        have hExp : Real.exp (-v i * t) * Real.exp (-v j * t) = Real.exp (-(v i + v j) * t) := by
          rw [← Real.exp_add]; congr 1; ring
        calc
          t ^ m * (d i * Real.exp (-v i * t) * (d j * Real.exp (-v j * t)))
              = d i * d j * (t ^ m * (Real.exp (-v i * t) * Real.exp (-v j * t))) := by ring
          _ = d i * d j * (t ^ m * Real.exp (-(v i + v j) * t)) := by rw [hExp]
      have hCont : Continuous (fun t : ℝ => t ^ m * (∑ i : Fin n, d i * Real.exp (-v i * t)) ^ 2) :=
        (continuous_pow m).mul
          ((continuous_finsetSum _ fun i _ =>
            continuous_const.mul (Real.continuous_exp.comp (continuous_const.mul continuous_id))).pow 2)
      have hFTC := intervalIntegral.integral_eq_sub_of_hasDerivAt (fun t _ => hAntideriv t)
        (hCont.intervalIntegrable 0 R)
      rw [hFTC]
      simp only [← Finset.sum_sub_distrib, ← mul_sub]
    have hNonnegR : ∀ R : ℝ, 0 ≤ R →
        0 ≤ ∑ i : Fin n, ∑ j : Fin n,
          d i * d j * (gammaExpAntideriv m (v i + v j) R - gammaExpAntideriv m (v i + v j) 0) := by
      intro R hR
      rw [hInt R hR]
      refine intervalIntegral.integral_nonneg hR fun t ht => ?_
      have ht0 : 0 ≤ t := ht.1
      positivity
    have hTendsto : Filter.Tendsto
        (fun R : ℝ => ∑ i : Fin n, ∑ j : Fin n,
          d i * d j * (gammaExpAntideriv m (v i + v j) R - gammaExpAntideriv m (v i + v j) 0))
        Filter.atTop
        (nhds ((m.factorial : ℝ) * ∑ i : Fin n, ∑ j : Fin n, d i * d j / (v i + v j) ^ (m + 1))) := by
      have hSumLim : Filter.Tendsto
          (fun R : ℝ => ∑ i : Fin n, ∑ j : Fin n,
            d i * d j * (gammaExpAntideriv m (v i + v j) R - gammaExpAntideriv m (v i + v j) 0))
          Filter.atTop
          (nhds (∑ i : Fin n, ∑ j : Fin n,
            d i * d j * (0 - gammaExpAntideriv m (v i + v j) 0))) :=
        tendsto_finsetSum _ fun i _ => tendsto_finsetSum _ fun j _ =>
          (((gammaExpAntideriv_props m (v i + v j) (add_pos (hv i) (hv j))).2.2).sub_const _).const_mul _
      have hTarget :
          (∑ i : Fin n, ∑ j : Fin n, d i * d j * (0 - gammaExpAntideriv m (v i + v j) 0)) =
          (m.factorial : ℝ) * ∑ i : Fin n, ∑ j : Fin n, d i * d j / (v i + v j) ^ (m + 1) := by
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun i _ => ?_
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun j _ => ?_
        rw [(gammaExpAntideriv_props m (v i + v j) (add_pos (hv i) (hv j))).2.1]
        ring
      rwa [hTarget] at hSumLim
    have hLimNonneg : 0 ≤ (m.factorial : ℝ) *
        ∑ i : Fin n, ∑ j : Fin n, d i * d j / (v i + v j) ^ (m + 1) :=
      ge_of_tendsto hTendsto (Filter.eventually_atTop.mpr ⟨0, hNonnegR⟩)
    have hFacPos : (0 : ℝ) < (m.factorial : ℝ) := by positivity
    exact nonneg_of_mul_nonneg_right hLimNonneg hFacPos

private theorem cdt_agjl_positive_definite {n : ℕ} (v w : Fin n → ℝ) (γ : ℝ)
    (hγ : 0 < γ) (hv : ∀ i, 0 < v i) (hw : ∀ i, 0 < w i) :
    (∀ c : Fin n → ℝ, 0 ≤ ∑ i : Fin n, ∑ j : Fin n, c i * c j * cdtAgjlKernel v w γ i j) ∧
    (Function.Injective v → ∀ c : Fin n → ℝ, c ≠ 0 →
      0 < ∑ i : Fin n, ∑ j : Fin n, c i * c j * cdtAgjlKernel v w γ i j) := by
  have hHasSum : ∀ c : Fin n → ℝ,
      let b : Fin n → ℝ := fun i => c i * w i * Real.exp (-γ * v i)
      HasSum (fun k : ℕ => ((4 * γ) ^ k / (k.factorial : ℝ)) *
          ∑ i : Fin n, ∑ j : Fin n, (b i * v i ^ k) * (b j * v j ^ k) / (v i + v j) ^ k)
        (∑ i : Fin n, ∑ j : Fin n, c i * c j * cdtAgjlKernel v w γ i j) := by
    intro c b
    have hPair : ∀ i j : Fin n,
        HasSum (fun k : ℕ => b i * b j * ((4 * γ * v i * v j / (v i + v j)) ^ k / (k.factorial : ℝ)))
          (c i * c j * cdtAgjlKernel v w γ i j) := by
      intro i j
      have hExp : HasSum (fun k : ℕ => (4 * γ * v i * v j / (v i + v j)) ^ k / (k.factorial : ℝ))
          (Real.exp (4 * γ * v i * v j / (v i + v j))) := by
        rw [Real.exp_eq_exp_ℝ]
        exact NormedSpace.expSeries_div_hasSum_exp (4 * γ * v i * v j / (v i + v j))
      have hMul := hExp.mul_left (b i * b j)
      have hEq : b i * b j * Real.exp (4 * γ * v i * v j / (v i + v j)) =
          c i * c j * cdtAgjlKernel v w γ i j := by
        unfold cdtAgjlKernel
        simp only [b]
        have hSumPos : v i + v j ≠ 0 := (add_pos (hv i) (hv j)).ne'
        have hExpProd :
            Real.exp (-γ * v i) * Real.exp (-γ * v j) * Real.exp (4 * γ * v i * v j / (v i + v j)) =
            Real.exp (-γ * (v i - v j) ^ 2 / (v i + v j)) := by
          rw [← Real.exp_add, ← Real.exp_add]
          congr 1
          field_simp [hSumPos]
          ring
        calc
          c i * w i * Real.exp (-γ * v i) * (c j * w j * Real.exp (-γ * v j)) *
              Real.exp (4 * γ * v i * v j / (v i + v j))
              = c i * c j * (w i * w j *
                  (Real.exp (-γ * v i) * Real.exp (-γ * v j) *
                    Real.exp (4 * γ * v i * v j / (v i + v j)))) := by ring
          _ = c i * c j * (w i * w j * Real.exp (-γ * (v i - v j) ^ 2 / (v i + v j))) := by
                rw [hExpProd]
      rwa [hEq] at hMul
    have hDouble : HasSum
        (fun k : ℕ => ∑ i : Fin n, ∑ j : Fin n,
          b i * b j * ((4 * γ * v i * v j / (v i + v j)) ^ k / (k.factorial : ℝ)))
        (∑ i : Fin n, ∑ j : Fin n, c i * c j * cdtAgjlKernel v w γ i j) :=
      hasSum_sum fun i _ => hasSum_sum fun j _ => hPair i j
    refine hDouble.congr_fun fun k => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun j _ => ?_
    rw [div_pow, mul_pow, mul_pow]
    ring
  have hTermNonneg : ∀ (c : Fin n → ℝ) (k : ℕ),
      let b : Fin n → ℝ := fun i => c i * w i * Real.exp (-γ * v i)
      0 ≤ ((4 * γ) ^ k / (k.factorial : ℝ)) *
        ∑ i : Fin n, ∑ j : Fin n, (b i * v i ^ k) * (b j * v j ^ k) / (v i + v j) ^ k := by
    intro c k b
    exact mul_nonneg (by positivity) (cauchy_power_psd v (fun i => b i * v i ^ k) hv k)
  have hNonneg : ∀ c : Fin n → ℝ,
      0 ≤ ∑ i : Fin n, ∑ j : Fin n, c i * c j * cdtAgjlKernel v w γ i j := by
    intro c
    exact (hHasSum c).nonneg (hTermNonneg c)
  refine ⟨hNonneg, ?_⟩
  intro hInj c hc
  by_contra hNotPos
  have hEqZero : (∑ i : Fin n, ∑ j : Fin n, c i * c j * cdtAgjlKernel v w γ i j) = 0 :=
    le_antisymm (not_lt.mp hNotPos) (hNonneg c)
  let b : Fin n → ℝ := fun i => c i * w i * Real.exp (-γ * v i)
  let d : Fin n → ℝ := fun i => b i * v i
  have hS := hHasSum c
  rw [hEqZero] at hS
  have hK1Le : ((4 * γ) ^ 1 / ((1 : ℕ).factorial : ℝ)) *
      (∑ i : Fin n, ∑ j : Fin n, (b i * v i ^ 1) * (b j * v j ^ 1) / (v i + v j) ^ 1) ≤ 0 := by
    have hMem := hS.summable.le_tsum 1 (fun m _ => hTermNonneg c m)
    rwa [hS.tsum_eq] at hMem
  have hCauchy1Zero : (∑ i : Fin n, ∑ j : Fin n, d i * d j / (v i + v j)) = 0 := by
    have hLe0 : (∑ i : Fin n, ∑ j : Fin n, d i * d j / (v i + v j)) ≤ 0 := by
      have hPos : (0 : ℝ) < (4 * γ) ^ 1 / ((1 : ℕ).factorial : ℝ) := by positivity
      have hMul : ((4 * γ) ^ 1 / ((1 : ℕ).factorial : ℝ)) *
          (∑ i : Fin n, ∑ j : Fin n, d i * d j / (v i + v j)) ≤ 0 := by
        simpa [d] using hK1Le
      nlinarith
    have hGe0 : 0 ≤ ∑ i : Fin n, ∑ j : Fin n, d i * d j / (v i + v j) := by
      simpa using cauchy_power_psd v d hv 1
    exact le_antisymm hLe0 hGe0
  -- Exact non-negativity of ∫_0^1 (∑ d_i e^{-t v_i})² dt ≤ ∫_0^∞ = ∑ d_i d_j / (v_i + v_j) = 0
  have hInt1Le : (∫ t in (0 : ℝ)..1, (∑ i : Fin n, d i * Real.exp (-v i * t)) ^ 2) ≤ 0 := by
    have hAntideriv : ∀ t : ℝ,
        HasDerivAt (fun x : ℝ => ∑ i : Fin n, ∑ j : Fin n,
          d i * d j * gammaExpAntideriv 0 (v i + v j) x)
        ((∑ i : Fin n, d i * Real.exp (-v i * t)) ^ 2) t := by
      intro t
      have hSum := HasDerivAt.fun_sum fun i (_ : i ∈ Finset.univ) =>
        HasDerivAt.fun_sum fun j (_ : j ∈ Finset.univ) =>
          ((gammaExpAntideriv_props 0 (v i + v j) (add_pos (hv i) (hv j))).1 t).const_mul (d i * d j)
      convert hSum using 1
      rw [sq, Finset.sum_mul]
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun j _ => ?_
      have hExp : Real.exp (-v i * t) * Real.exp (-v j * t) = Real.exp (-(v i + v j) * t) := by
        rw [← Real.exp_add]; congr 1; ring
      simp only [pow_zero, one_mul]
      calc
        d i * Real.exp (-v i * t) * (d j * Real.exp (-v j * t))
            = d i * d j * (Real.exp (-v i * t) * Real.exp (-v j * t)) := by ring
        _ = d i * d j * Real.exp (-(v i + v j) * t) := by rw [hExp]
    have hCont : Continuous (fun t : ℝ => (∑ i : Fin n, d i * Real.exp (-v i * t)) ^ 2) :=
      (continuous_finsetSum _ fun i _ =>
        continuous_const.mul (Real.continuous_exp.comp (continuous_const.mul continuous_id))).pow 2
    have hFTC := intervalIntegral.integral_eq_sub_of_hasDerivAt (fun t _ => hAntideriv t)
      (hCont.intervalIntegrable 0 1)
    rw [hFTC]
    -- At t = 1, the remaining tail from 1 to ∞ is ≥ 0, so F(1) - F(0) ≤ 0 - F(0) = ∑ d_i d_j / (v_i + v_j) = 0
    have hTailNonneg : 0 ≤ ∑ i : Fin n, ∑ j : Fin n,
        (d i * Real.exp (-v i)) * (d j * Real.exp (-v j)) / (v i + v j) := by
      simpa using cauchy_power_psd v (fun i => d i * Real.exp (-v i)) hv 1
    have hDiffEq :
        (∑ i : Fin n, ∑ j : Fin n, d i * d j * gammaExpAntideriv 0 (v i + v j) 1) -
        (∑ i : Fin n, ∑ j : Fin n, d i * d j * gammaExpAntideriv 0 (v i + v j) 0) =
        (∑ i : Fin n, ∑ j : Fin n, d i * d j / (v i + v j)) -
        (∑ i : Fin n, ∑ j : Fin n,
          (d i * Real.exp (-v i)) * (d j * Real.exp (-v j)) / (v i + v j)) := by
      simp only [gammaExpAntideriv, mul_one, mul_zero, Real.exp_zero, ← Finset.sum_sub_distrib]
      refine Finset.sum_congr rfl fun i _ => ?_
      refine Finset.sum_congr rfl fun j _ => ?_
      have hExp : Real.exp (-v i) * Real.exp (-v j) = Real.exp (-(v i + v j)) := by
        rw [← Real.exp_add]; congr 1; ring
      calc
        d i * d j * (-Real.exp (-(v i + v j)) / (v i + v j)) - d i * d j * (-1 / (v i + v j))
            = d i * d j / (v i + v j) - d i * d j * Real.exp (-(v i + v j)) / (v i + v j) := by ring
        _ = d i * d j / (v i + v j) -
            d i * Real.exp (-v i) * (d j * Real.exp (-v j)) / (v i + v j) := by
              rw [← hExp]; ring
    rw [hDiffEq, hCauchy1Zero]
    linarith
  have hInt1Eq0 : (∫ t in (0 : ℝ)..1, (∑ i : Fin n, d i * Real.exp (-v i * t)) ^ 2) = 0 :=
    le_antisymm hInt1Le (intervalIntegral.integral_nonneg (by norm_num) fun _ _ => sq_nonneg _)
  have hContF : Continuous (fun t : ℝ => (∑ i : Fin n, d i * Real.exp (-v i * t)) ^ 2) :=
    (continuous_finsetSum _ fun i _ =>
      continuous_const.mul (Real.continuous_exp.comp (continuous_const.mul continuous_id))).pow 2
  have hFZeroOn : ∀ t ∈ Set.Icc (0 : ℝ) 1, (∑ i : Fin n, d i * Real.exp (-v i * t)) = 0 := by
    intro t ht
    have hSq := (intervalIntegral.integral_eq_zero_iff_of_nonneg_ae
      (Filter.Eventually.of_forall fun _ => sq_nonneg _)
      (hContF.intervalIntegrable 0 1)).mp hInt1Eq0
    -- Extract pointwise vanishing from continuous nonnegative function with zero integral on [0, 1]
    have hAllZero : ∀ x ∈ Set.Icc (0 : ℝ) 1, (∑ i : Fin n, d i * Real.exp (-v i * x)) ^ 2 = 0 := by
      intro x hx
      have hx0 : 0 ≤ x := hx.1
      have hx1 : x ≤ 1 := hx.2
      by_contra hNe
      have hPos : 0 < (∑ i : Fin n, d i * Real.exp (-v i * x)) ^ 2 :=
        lt_of_le_of_ne (sq_nonneg _) (Ne.symm hNe)
      have hOpen : IsOpen {y : ℝ | 0 < (∑ i : Fin n, d i * Real.exp (-v i * y)) ^ 2} :=
        isOpen_lt continuous_const hContF
      obtain ⟨δ, hδPos, hBall⟩ := Metric.isOpen_iff.mp hOpen x hPos
      have hδ : 0 < δ := hδPos
      -- Pick a nonempty open subinterval inside [0, 1] ∩ ball(x, δ)
      let lo := max (0 : ℝ) (x - δ / 2)
      let hi := min (1 : ℝ) (x + δ / 2)
      have hLoLtHi : lo < hi := by
        simp only [lo, hi, max_lt_iff, lt_min_iff]
        refine ⟨⟨by norm_num, by linarith⟩, ⟨by linarith, by linarith⟩⟩
      have hSub : Set.Ioo lo hi ⊆ Set.Ioc (0 : ℝ) 1 ∪ Set.Ioc 1 0 := fun y hy =>
        Or.inl ⟨lt_of_le_of_lt (le_max_left _ _) hy.1, le_trans hy.2.le (min_le_left _ _)⟩
      have hPosOn : ∀ y ∈ Set.Ioo lo hi, 0 < (∑ i : Fin n, d i * Real.exp (-v i * y)) ^ 2 := by
        intro y hy
        apply hBall
        rw [Metric.mem_ball, Real.dist_eq, abs_lt]
        have h1 : x - δ / 2 < y := lt_of_le_of_lt (le_max_right _ _) hy.1
        have h2 : y < x + δ / 2 := lt_of_lt_of_le hy.2 (min_le_right _ _)
        constructor <;> linarith
      have hZeroIoo : ∀ᵐ y ∂(MeasureTheory.volume.restrict (Set.Ioo lo hi)),
          (∑ i : Fin n, d i * Real.exp (-v i * y)) ^ 2 = 0 :=
        MeasureTheory.ae_restrict_of_ae_restrict_of_subset hSub hSq
      have hMeasPos : 0 < MeasureTheory.volume (Set.Ioo lo hi) := by
        rw [Real.volume_Ioo]
        exact ENNReal.ofReal_pos.mpr (sub_pos.mpr hLoLtHi)
      have hNonempty : ∃ y ∈ Set.Ioo lo hi, (∑ i : Fin n, d i * Real.exp (-v i * y)) ^ 2 = 0 := by
        by_contra hAll
        push Not at hAll
        have hAE := hZeroIoo
        rw [MeasureTheory.ae_restrict_iff' measurableSet_Ioo] at hAE
        have hSubZero : Set.Ioo lo hi ⊆ {y | ¬ (y ∈ Set.Ioo lo hi →
            (∑ i : Fin n, d i * Real.exp (-v i * y)) ^ 2 = 0)} := by
          intro y hy hImp
          exact hAll y hy (hImp hy)
        have hZeroVol : MeasureTheory.volume (Set.Ioo lo hi) = 0 :=
          MeasureTheory.measure_mono_null hSubZero hAE
        exact hMeasPos.ne' hZeroVol
      rcases hNonempty with ⟨y, hyIoo, hy0⟩
      exact (hPosOn y hyIoo).ne' hy0
    exact sq_eq_zero_iff.mp (hAllZero t ht)
  -- Evaluate at t = k / n ∈ [0, 1] for k : Fin n to obtain a Vandermonde system in e^{-v_i / n}!
  rcases Nat.eq_zero_or_pos n with rfl | hnPos
  · exact hc (Subsingleton.elim _ _)
  have hnRealPos : (0 : ℝ) < (n : ℝ) := Nat.cast_pos.mpr hnPos
  let x : Fin n → ℝ := fun i => Real.exp (-v i / (n : ℝ))
  have hXInj : Function.Injective x := by
    intro i j hEq
    have hExp := Real.exp_injective hEq
    have hNeg : -v i = -v j := by
      have := congrArg (fun z => z * (n : ℝ)) hExp
      simpa [div_mul_cancel₀ _ hnRealPos.ne'] using this
    exact hInj (neg_inj.mp hNeg)
  have hVZero : ∀ k : Fin n, (∑ i : Fin n, d i * x i ^ k.val) = 0 := by
    intro k
    have htMem : ((k.val : ℝ) / (n : ℝ)) ∈ Set.Icc (0 : ℝ) 1 := by
      constructor
      · positivity
      · rw [div_le_one hnRealPos]
        exact_mod_cast k.isLt.le
    have h0 := hFZeroOn ((k.val : ℝ) / (n : ℝ)) htMem
    convert h0 using 1
    refine Finset.sum_congr rfl fun i _ => ?_
    congr 1
    simp only [x, ← Real.exp_nat_mul]
    congr 1
    ring
  have hDZero : d = 0 := vandermonde_zero_of_injective x d hXInj hVZero
  apply hc
  ext i
  have hDi : c i * w i * Real.exp (-γ * v i) * v i = 0 := congrFun hDZero i
  have hFacPos : 0 < w i * Real.exp (-γ * v i) * v i :=
    mul_pos (mul_pos (hw i) (Real.exp_pos _)) (hv i)
  have hMul0 : c i * (w i * Real.exp (-γ * v i) * v i) = 0 := by linarith
  exact (mul_eq_zero.mp hMul0).resolve_right hFacPos.ne'

private theorem wrong_sign_ghp_indefinite (γ : ℝ) (hγ : 0 < γ) :
    (wrongSignGhp2 γ).det = 1 - Real.exp (2 * γ) ∧
    (wrongSignGhp2 γ).det < 0 ∧
    (let c : Fin 2 → ℝ := ![1, -1]
     (∑ i : Fin 2, ∑ j : Fin 2, c i * c j * wrongSignGhp2 γ i j) = 2 * (1 - Real.exp γ) ∧
     (∑ i : Fin 2, ∑ j : Fin 2, c i * c j * wrongSignGhp2 γ i j) < 0) := by
  have hDet : (wrongSignGhp2 γ).det = 1 - Real.exp (2 * γ) := by
    simp only [wrongSignGhp2, Matrix.det_fin_two, Matrix.of_apply, Matrix.cons_val',
      Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_fin_one]
    have hExp2 : Real.exp γ * Real.exp γ = Real.exp (2 * γ) := by
      rw [← Real.exp_add]; congr 1; ring
    linarith
  have hDetNeg : (wrongSignGhp2 γ).det < 0 := by
    rw [hDet]
    have hGt1 : 1 < Real.exp (2 * γ) := Real.one_lt_exp_iff.mpr (by linarith)
    linarith
  have hQuad :
      (∑ i : Fin 2, ∑ j : Fin 2, (![1, -1] : Fin 2 → ℝ) i * (![1, -1] : Fin 2 → ℝ) j *
        wrongSignGhp2 γ i j) = 2 * (1 - Real.exp γ) := by
    simp only [Fin.sum_univ_two, wrongSignGhp2, Matrix.of_apply, Matrix.cons_val',
      Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_fin_one]
    ring
  have hQuadNeg :
      (∑ i : Fin 2, ∑ j : Fin 2, (![1, -1] : Fin 2 → ℝ) i * (![1, -1] : Fin 2 → ℝ) j *
        wrongSignGhp2 γ i j) < 0 := by
    rw [hQuad]
    have hGt1 : 1 < Real.exp γ := Real.one_lt_exp_iff.mpr hγ
    linarith
  exact ⟨hDet, hDetNeg, hQuad, hQuadNeg⟩

private theorem klein_relative_entropy_and_modular_first_law {n : ℕ}
    (p q : Fin n → ℝ) (hp : ∀ i, 0 < p i) (hq : ∀ i, 0 < q i)
    (hSumP : ∑ i : Fin n, p i = 1) (hSumQ : ∑ i : Fin n, q i = 1) :
    relEntropy p q = (modularExp q p - modularExp q q) - (shannonEntropy p - shannonEntropy q) ∧
    0 ≤ relEntropy p q ∧
    (relEntropy p q = 0 ↔ ∀ i : Fin n, p i = q i) := by
  have hMod :
      relEntropy p q = (modularExp q p - modularExp q q) - (shannonEntropy p - shannonEntropy q) := by
    unfold relEntropy modularExp shannonEntropy
    have hDiv : (∑ i : Fin n, p i * Real.log (p i / q i)) =
        (∑ i : Fin n, p i * Real.log (p i)) - ∑ i : Fin n, p i * Real.log (q i) := by
      rw [← Finset.sum_sub_distrib]
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Real.log_div (hp i).ne' (hq i).ne']
      ring
    have hModP : (∑ i : Fin n, p i * -Real.log (q i)) = -(∑ i : Fin n, p i * Real.log (q i)) := by
      rw [← Finset.sum_neg_distrib]
      refine Finset.sum_congr rfl fun i _ => by ring
    have hModQ : (∑ i : Fin n, q i * -Real.log (q i)) = -(∑ i : Fin n, q i * Real.log (q i)) := by
      rw [← Finset.sum_neg_distrib]
      refine Finset.sum_congr rfl fun i _ => by ring
    rw [hDiv, hModP, hModQ]
    ring
  have hTermGe : ∀ i : Fin n, p i - q i ≤ p i * Real.log (p i / q i) := by
    intro i
    have hRatioPos : 0 < q i / p i := div_pos (hq i) (hp i)
    have hLogLe : Real.log (q i / p i) ≤ q i / p i - 1 := Real.log_le_sub_one_of_pos hRatioPos
    have hLogInv : Real.log (p i / q i) = -Real.log (q i / p i) := by
      rw [Real.log_div (hp i).ne' (hq i).ne', Real.log_div (hq i).ne' (hp i).ne']
      ring
    rw [hLogInv]
    have hMul := mul_le_mul_of_nonneg_left hLogLe (hp i).le
    have hSimp : p i * (q i / p i - 1) = q i - p i := by
      field_simp [(hp i).ne']
    rw [hSimp] at hMul
    linarith
  have hNonneg : 0 ≤ relEntropy p q := by
    unfold relEntropy
    have hSumGe : (∑ i : Fin n, (p i - q i)) ≤ ∑ i : Fin n, p i * Real.log (p i / q i) :=
      Finset.sum_le_sum fun i _ => hTermGe i
    rw [Finset.sum_sub_distrib, hSumP, hSumQ, sub_self] at hSumGe
    exact hSumGe
  have hEqIff : relEntropy p q = 0 ↔ ∀ i : Fin n, p i = q i := by
    constructor
    · intro hZero i
      by_contra hNe
      have hRatioPos : 0 < q i / p i := div_pos (hq i) (hp i)
      have hRatioNe : q i / p i ≠ 1 := by
        intro h1
        apply hNe
        have := (div_eq_one_iff_eq (hp i).ne').mp h1
        exact this.symm
      have hStrictLog : Real.log (q i / p i) < q i / p i - 1 :=
        Real.log_lt_sub_one_of_pos hRatioPos hRatioNe
      have hStrictTerm : p i - q i < p i * Real.log (p i / q i) := by
        have hLogInv : Real.log (p i / q i) = -Real.log (q i / p i) := by
          rw [Real.log_div (hp i).ne' (hq i).ne', Real.log_div (hq i).ne' (hp i).ne']
          ring
        rw [hLogInv]
        have hMul := mul_lt_mul_of_pos_left hStrictLog (hp i)
        have hSimp : p i * (q i / p i - 1) = q i - p i := by field_simp [(hp i).ne']
        rw [hSimp] at hMul
        linarith
      have hStrictSum : (∑ j : Fin n, (p j - q j)) < ∑ j : Fin n, p j * Real.log (p j / q j) :=
        Finset.sum_lt_sum (fun j _ => hTermGe j) ⟨i, Finset.mem_univ i, hStrictTerm⟩
      rw [Finset.sum_sub_distrib, hSumP, hSumQ, sub_self] at hStrictSum
      unfold relEntropy at hZero
      linarith
    · intro hAll
      unfold relEntropy
      refine Finset.sum_eq_zero fun i _ => ?_
      rw [hAll i, div_self (hq i).ne', Real.log_one, mul_zero]
  exact ⟨hMod, hNonneg, hEqIff⟩

private theorem modular_first_law_curve_and_duhamel {n : ℕ}
    (q : Fin n → ℝ) (hq : ∀ i, 0 < q i) :
    (∀ (p : ℝ → Fin n → ℝ) (dp : Fin n → ℝ),
      p 0 = q → (∀ ε : ℝ, ∑ i : Fin n, p ε i = 1) →
      (∀ i : Fin n, HasDerivAt (fun ε => p ε i) (dp i) 0) →
      HasDerivAt (fun ε => shannonEntropy (p ε) - modularExp q (p ε)) 0 0) ∧
    (∀ (dK : Matrix (Fin n) (Fin n) ℂ) (logZ : ℝ),
      Matrix.trace (Matrix.diagonal (fun a => (q a : ℂ)) * dK) = 0 →
      let dr := duhamelFirstVariation q dK
      Matrix.trace dr = 0 ∧
      Matrix.trace (dr * Matrix.diagonal (fun a => ((-Real.log (q a) + logZ : ℝ) : ℂ))) =
        -Matrix.trace (dr * Matrix.diagonal (fun a => ((Real.log (q a) : ℝ) : ℂ)))) := by
  refine ⟨?_, ?_⟩
  · intro p dp hp0 hSum1 hDerivP
    have hSumDp0 : (∑ i : Fin n, dp i) = 0 := by
      have h1 : HasDerivAt (fun ε => ∑ i : Fin n, p ε i) (∑ i : Fin n, dp i) 0 :=
        HasDerivAt.fun_sum fun i _ => hDerivP i
      have h2 : HasDerivAt (fun ε => ∑ i : Fin n, p ε i) 0 0 := by
        simpa [hSum1] using hasDerivAt_const (0 : ℝ) (1 : ℝ)
      exact h1.unique h2
    have hDerivS : HasDerivAt (fun ε => shannonEntropy (p ε))
        (-(∑ i : Fin n, (dp i * Real.log (q i) + dp i))) 0 := by
      unfold shannonEntropy
      have hTerm : ∀ i : Fin n,
          HasDerivAt (fun ε => p ε i * Real.log (p ε i)) (dp i * Real.log (q i) + dp i) 0 := by
        intro i
        have hpi0 : p 0 i = q i := congrFun hp0 i
        have hLog : HasDerivAt (fun ε => Real.log (p ε i)) ((q i)⁻¹ * dp i) 0 := by
          have hL := (Real.hasDerivAt_log (by rw [hpi0]; exact (hq i).ne')).comp 0 (hDerivP i)
          simpa [Function.comp_def, hpi0] using hL
        have hProd := (hDerivP i).mul hLog
        rw [hpi0] at hProd
        convert hProd using 1
        field_simp [(hq i).ne']
      exact (HasDerivAt.fun_sum fun i _ => hTerm i).neg
    have hDerivK : HasDerivAt (fun ε => modularExp q (p ε))
        (∑ i : Fin n, dp i * (-Real.log (q i))) 0 := by
      unfold modularExp
      exact HasDerivAt.fun_sum fun i _ => (hDerivP i).mul_const (-Real.log (q i))
    have hSub := hDerivS.sub hDerivK
    convert hSub using 1
    rw [Finset.sum_add_distrib, hSumDp0, add_zero]
    have hNeg : (∑ i : Fin n, dp i * -Real.log (q i)) = -(∑ i : Fin n, dp i * Real.log (q i)) := by
      rw [← Finset.sum_neg_distrib]
      refine Finset.sum_congr rfl fun i _ => by ring
    rw [hNeg]
    ring
  · intro dK logZ hCent dr
    have hCentSum : (∑ a : Fin n, (q a : ℂ) * dK a a) = 0 := by
      simpa [Matrix.trace, Matrix.diag, Matrix.mul_apply, Matrix.diagonal_apply] using hCent
    have hDiag : ∀ a : Fin n, dr a a = -((q a : ℂ) * dK a a) := by
      intro a
      simp [dr, duhamelFirstVariation, logMean]
    have hTr0 : Matrix.trace dr = 0 := by
      simp only [Matrix.trace, Matrix.diag, hDiag, Finset.sum_neg_distrib, hCentSum, neg_zero]
    have hMulDiag : ∀ f : Fin n → ℂ,
        Matrix.trace (dr * Matrix.diagonal f) = ∑ a : Fin n, dr a a * f a := by
      intro f
      simp only [Matrix.trace, Matrix.diag, Matrix.mul_apply, Matrix.diagonal_apply,
        mul_ite, mul_zero, Finset.sum_ite_eq', Finset.mem_univ, ite_true]
    refine ⟨hTr0, ?_⟩
    rw [hMulDiag, hMulDiag]
    have hSumTr0 : (∑ a : Fin n, dr a a) = 0 := hTr0
    calc
      ∑ a : Fin n, dr a a * (((-Real.log (q a) + logZ : ℝ) : ℂ))
          = -(∑ a : Fin n, dr a a * ((Real.log (q a) : ℝ) : ℂ)) +
              (∑ a : Fin n, dr a a) * (logZ : ℂ) := by
            rw [Finset.sum_mul, ← Finset.sum_neg_distrib, ← Finset.sum_add_distrib]
            refine Finset.sum_congr rfl fun a _ => ?_
            push_cast
            ring
      _ = -(∑ a : Fin n, dr a a * ((Real.log (q a) : ℝ) : ℂ)) := by
            rw [hSumTr0, zero_mul, add_zero]

private theorem logMean_pos_symm_and_integral (x y : ℝ) (hx : 0 < x) (hy : 0 < y) :
    0 < logMean x y ∧
    logMean x y = logMean y x ∧
    (∫ s in (0 : ℝ)..1, x ^ (1 - s) * y ^ s) = logMean x y := by
  have hPos : 0 < logMean x y := by
    unfold logMean
    by_cases hEq : x = y
    · simp [hEq, hy]
    · simp only [hEq, ↓reduceIte]
      rcases lt_or_gt_of_ne hEq with hlt | hgt
      · have hLogLt : Real.log x < Real.log y := Real.log_lt_log hx hlt
        exact div_pos_of_neg_of_neg (sub_neg.mpr hlt) (sub_neg.mpr hLogLt)
      · have hLogGt : Real.log y < Real.log x := Real.log_lt_log hy hgt
        exact div_pos (sub_pos.mpr hgt) (sub_pos.mpr hLogGt)
  have hSymm : logMean x y = logMean y x := by
    unfold logMean
    by_cases hEq : x = y
    · subst hEq; simp
    · have hEq' : y ≠ x := Ne.symm hEq
      simp only [hEq, hEq', ↓reduceIte]
      have hLogNe : Real.log x - Real.log y ≠ 0 := by
        intro h0
        apply hEq
        exact Real.log_injOn_pos hx hy (sub_eq_zero.mp h0)
      have hLogNe' : Real.log y - Real.log x ≠ 0 := by
        intro h0; apply hLogNe; linarith
      field_simp [hLogNe, hLogNe']
      ring
  have hInt : (∫ s in (0 : ℝ)..1, x ^ (1 - s) * y ^ s) = logMean x y := by
    by_cases hEq : x = y
    · subst hEq
      have hConst : ∀ s : ℝ, x ^ (1 - s) * x ^ s = x := by
        intro s
        rw [← Real.rpow_add hx]
        norm_num
      simp_rw [hConst]
      simp [logMean]
    · set α : ℝ := Real.log y - Real.log x
      have hαNe : α ≠ 0 := by
        intro h0
        apply hEq
        exact (Real.log_injOn_pos hy hx (sub_eq_zero.mp h0)).symm
      have hRewrite : ∀ s : ℝ, x ^ (1 - s) * y ^ s = x * Real.exp (s * α) := by
        intro s
        rw [Real.rpow_def_of_pos hx, Real.rpow_def_of_pos hy, ← Real.exp_add]
        have hX : x = Real.exp (Real.log x) := (Real.exp_log hx).symm
        conv_rhs => rw [hX, ← Real.exp_add]
        congr 1
        simp only [α]
        ring
      simp_rw [hRewrite]
      have hAntideriv : ∀ s : ℝ,
          HasDerivAt (fun t : ℝ => x * Real.exp (t * α) / α) (x * Real.exp (s * α)) s := by
        intro s
        have h1 : HasDerivAt (fun t : ℝ => t * α) α s := by
          simpa using (hasDerivAt_id s).mul_const α
        have h2 := (h1.exp.const_mul x).div_const α
        convert h2 using 1
        field_simp [hαNe]
      have hCont : Continuous (fun s : ℝ => x * Real.exp (s * α)) :=
        continuous_const.mul (Real.continuous_exp.comp (continuous_id.mul continuous_const))
      rw [intervalIntegral.integral_eq_sub_of_hasDerivAt (fun s _ => hAntideriv s)
        (hCont.intervalIntegrable 0 1)]
      have hExp1 : Real.exp (1 * α) = y / x := by
        rw [one_mul]
        simp only [α, Real.exp_sub, Real.exp_log hx, Real.exp_log hy]
      rw [hExp1, zero_mul, Real.exp_zero, mul_one]
      unfold logMean
      simp only [hEq, ↓reduceIte]
      have hNegα : Real.log x - Real.log y = -α := by simp [α]
      rw [hNegα]
      field_simp [hx.ne', hαNe]
      ring
  exact ⟨hPos, hSymm, hInt⟩

private theorem kmb_quantum_fisher_positivity_and_trace_integral {n : ℕ}
    (p : Fin n → ℝ) (hp : ∀ a, 0 < p a) (A : Matrix (Fin n) (Fin n) ℂ) (hHerm : A.conjTranspose = A) :
    0 ≤ kmbFisherMetric p A ∧
    (kmbFisherMetric p A = 0 ↔ A = 0) ∧
    (∫ s in (0 : ℝ)..1,
      (Matrix.trace
        (Matrix.diagonal (fun a => ((p a ^ (1 - s) : ℝ) : ℂ)) * A *
          Matrix.diagonal (fun b => ((p b ^ s : ℝ) : ℂ)) * A)).re) =
      kmbFisherMetric p A := by
  have hNonneg : 0 ≤ kmbFisherMetric p A := by
    unfold kmbFisherMetric
    refine Finset.sum_nonneg fun a _ => Finset.sum_nonneg fun b _ => ?_
    exact mul_nonneg (logMean_pos_symm_and_integral (p a) (p b) (hp a) (hp b)).1.le
      (Complex.normSq_nonneg _)
  have hZeroIff : kmbFisherMetric p A = 0 ↔ A = 0 := by
    constructor
    · intro h0
      unfold kmbFisherMetric at h0
      have hRow0 : ∀ a ∈ (Finset.univ : Finset (Fin n)),
          (∑ b : Fin n, logMean (p a) (p b) * Complex.normSq (A a b)) = 0 :=
        (Finset.sum_eq_zero_iff_of_nonneg fun a _ => Finset.sum_nonneg fun b _ =>
          mul_nonneg (logMean_pos_symm_and_integral (p a) (p b) (hp a) (hp b)).1.le
            (Complex.normSq_nonneg _)).mp h0
      ext a b
      have hEntry0 : logMean (p a) (p b) * Complex.normSq (A a b) = 0 :=
        (Finset.sum_eq_zero_iff_of_nonneg fun c _ =>
          mul_nonneg (logMean_pos_symm_and_integral (p a) (p c) (hp a) (hp c)).1.le
            (Complex.normSq_nonneg _)).mp (hRow0 a (Finset.mem_univ a)) b (Finset.mem_univ b)
      have hLPos : 0 < logMean (p a) (p b) :=
        (logMean_pos_symm_and_integral (p a) (p b) (hp a) (hp b)).1
      have hNS0 : Complex.normSq (A a b) = 0 :=
        (mul_eq_zero.mp hEntry0).resolve_left hLPos.ne'
      exact Complex.normSq_eq_zero.mp hNS0
    · intro hA
      subst hA
      unfold kmbFisherMetric
      simp
  have hTraceEq : ∀ s : ℝ,
      (Matrix.trace
        (Matrix.diagonal (fun a => ((p a ^ (1 - s) : ℝ) : ℂ)) * A *
          Matrix.diagonal (fun b => ((p b ^ s : ℝ) : ℂ)) * A)).re =
      ∑ a : Fin n, ∑ b : Fin n, p a ^ (1 - s) * p b ^ s * Complex.normSq (A a b) := by
    intro s
    have hHermEntry : ∀ a b : Fin n, A b a = star (A a b) := by
      intro a b
      have := congrFun (congrFun hHerm b) a
      simpa [Matrix.conjTranspose_apply] using this.symm
    have hDiag : ∀ a : Fin n,
        (Matrix.diagonal (fun a => ((p a ^ (1 - s) : ℝ) : ℂ)) * A *
          Matrix.diagonal (fun b => ((p b ^ s : ℝ) : ℂ)) * A) a a =
        ∑ b : Fin n, (((p a ^ (1 - s) * p b ^ s * Complex.normSq (A a b) : ℝ) : ℂ)) := by
      intro a
      simp only [Matrix.mul_apply, Matrix.diagonal_apply, mul_ite, mul_zero, ite_mul, zero_mul,
        Finset.sum_ite_eq, Finset.sum_ite_eq', Finset.mem_univ, ite_true]
      refine Finset.sum_congr rfl fun b _ => ?_
      rw [hHermEntry a b]
      have hMulConj : A a b * star (A a b) = (Complex.normSq (A a b) : ℂ) := by
        simpa [Complex.star_def] using Complex.mul_conj (A a b)
      push_cast
      calc
        ((p a ^ (1 - s) : ℝ) : ℂ) * A a b * ((p b ^ s : ℝ) : ℂ) * star (A a b)
            = ((p a ^ (1 - s) : ℝ) : ℂ) * ((p b ^ s : ℝ) : ℂ) * (A a b * star (A a b)) := by ring
        _ = ((p a ^ (1 - s) : ℝ) : ℂ) * ((p b ^ s : ℝ) : ℂ) * (Complex.normSq (A a b) : ℂ) := by
              rw [hMulConj]
    simp only [Matrix.trace, Matrix.diag, hDiag, Complex.re_sum, Complex.ofReal_re]
  have hInt :
      (∫ s in (0 : ℝ)..1,
        (Matrix.trace
          (Matrix.diagonal (fun a => ((p a ^ (1 - s) : ℝ) : ℂ)) * A *
            Matrix.diagonal (fun b => ((p b ^ s : ℝ) : ℂ)) * A)).re) =
      kmbFisherMetric p A := by
    simp_rw [hTraceEq]
    have hTermCont : ∀ a b : Fin n,
        Continuous (fun s : ℝ => p a ^ (1 - s) * p b ^ s * Complex.normSq (A a b)) := by
      intro a b
      have h1 : Continuous (fun s : ℝ => p a ^ (1 - s)) :=
        (continuous_const.rpow (continuous_const.sub continuous_id)
          (fun _ => Or.inl (hp a).ne'))
      have h2 : Continuous (fun s : ℝ => p b ^ s) :=
        (continuous_const.rpow continuous_id (fun _ => Or.inl (hp b).ne'))
      exact (h1.mul h2).mul continuous_const
    have hTermInt : ∀ a b : Fin n,
        IntervalIntegrable (fun s : ℝ => p a ^ (1 - s) * p b ^ s * Complex.normSq (A a b))
          MeasureTheory.volume 0 1 := fun a b => (hTermCont a b).intervalIntegrable 0 1
    have hOuterInt : ∀ a : Fin n,
        IntervalIntegrable
          (fun s : ℝ => ∑ b : Fin n, p a ^ (1 - s) * p b ^ s * Complex.normSq (A a b))
          MeasureTheory.volume 0 1 := fun a =>
      (continuous_finsetSum Finset.univ fun b _ => hTermCont a b).intervalIntegrable 0 1
    rw [intervalIntegral.integral_finsetSum (s := Finset.univ)
      (f := fun a s => ∑ b : Fin n, p a ^ (1 - s) * p b ^ s * Complex.normSq (A a b))
      (fun a _ => hOuterInt a)]
    unfold kmbFisherMetric
    refine Finset.sum_congr rfl fun a _ => ?_
    rw [intervalIntegral.integral_finsetSum (s := Finset.univ)
      (f := fun b s => p a ^ (1 - s) * p b ^ s * Complex.normSq (A a b))
      (fun b _ => hTermInt a b)]
    refine Finset.sum_congr rfl fun b _ => ?_
    rw [intervalIntegral.integral_mul_const,
      (logMean_pos_symm_and_integral (p a) (p b) (hp a) (hp b)).2.2]
  exact ⟨hNonneg, hZeroIff, hInt⟩

private theorem hollands_wald_energy_and_d3_laplacian :
    (∀ (N : ℕ) (gNewton : ℝ) (hDot : Fin N → Fin 3 → Fin 3 → ℝ)
      (hGrad : Fin N → Fin 3 → Fin 3 → Fin 3 → ℝ), 0 < gNewton →
      0 ≤ hollandsWaldCanonicalEnergy gNewton hDot hGrad ∧
      (hollandsWaldCanonicalEnergy gNewton hDot hGrad = 0 ↔
        (∀ x i j, hDot x i j = 0) ∧ (∀ x k i j, hGrad x k i j = 0))) ∧
    (∀ (N : ℕ) (a : ℝ) (nbr : Fin N → Fin 12 → Fin N) (opp : Fin 12 → Fin 12) (f : Fin N → ℝ),
      0 < a → (∀ d, opp (opp d) = d) → (∀ x d, nbr (nbr x d) (opp d) = x) →
      -(∑ x : Fin N, f x * d3DiscreteLaplacian a nbr f x) =
        (1 / (8 * a ^ 2)) * ∑ x : Fin N, ∑ d : Fin 12, (f (nbr x d) - f x) ^ 2 ∧
      0 ≤ -(∑ x : Fin N, f x * d3DiscreteLaplacian a nbr f x)) := by
  refine ⟨?_, ?_⟩
  · intro N gNewton hDot hGrad hG
    have hPrefPos : 0 < 1 / (32 * Real.pi * gNewton) := by
      have hPi : 0 < Real.pi := Real.pi_pos
      positivity
    have hSiteNonneg : ∀ x : Fin N,
        0 ≤ (∑ i : Fin 3, ∑ j : Fin 3, (hDot x i j) ^ 2) +
          (∑ k : Fin 3, ∑ i : Fin 3, ∑ j : Fin 3, (hGrad x k i j) ^ 2) := fun x =>
      add_nonneg
        (Finset.sum_nonneg fun _ _ => Finset.sum_nonneg fun _ _ => sq_nonneg _)
        (Finset.sum_nonneg fun _ _ => Finset.sum_nonneg fun _ _ =>
          Finset.sum_nonneg fun _ _ => sq_nonneg _)
    have hNonneg : 0 ≤ hollandsWaldCanonicalEnergy gNewton hDot hGrad :=
      mul_nonneg hPrefPos.le (Finset.sum_nonneg fun x _ => hSiteNonneg x)
    refine ⟨hNonneg, ?_⟩
    constructor
    · intro hZero
      unfold hollandsWaldCanonicalEnergy at hZero
      have hSum0 : (∑ x : Fin N,
          ((∑ i : Fin 3, ∑ j : Fin 3, (hDot x i j) ^ 2) +
            (∑ k : Fin 3, ∑ i : Fin 3, ∑ j : Fin 3, (hGrad x k i j) ^ 2))) = 0 :=
        (mul_eq_zero.mp hZero).resolve_left hPrefPos.ne'
      have hEachSite := (Finset.sum_eq_zero_iff_of_nonneg fun x _ => hSiteNonneg x).mp hSum0
      constructor
      · intro x i j
        have hx := hEachSite x (Finset.mem_univ x)
        have hDotSum0 : (∑ i' : Fin 3, ∑ j' : Fin 3, (hDot x i' j') ^ 2) = 0 := by
          have h1 : 0 ≤ ∑ i' : Fin 3, ∑ j' : Fin 3, (hDot x i' j') ^ 2 :=
            Finset.sum_nonneg fun _ _ => Finset.sum_nonneg fun _ _ => sq_nonneg _
          have h2 : 0 ≤ ∑ k' : Fin 3, ∑ i' : Fin 3, ∑ j' : Fin 3, (hGrad x k' i' j') ^ 2 :=
            Finset.sum_nonneg fun _ _ => Finset.sum_nonneg fun _ _ =>
              Finset.sum_nonneg fun _ _ => sq_nonneg _
          linarith
        have hi0 := (Finset.sum_eq_zero_iff_of_nonneg fun _ _ =>
          Finset.sum_nonneg fun _ _ => sq_nonneg _).mp hDotSum0 i (Finset.mem_univ i)
        have hj0 := (Finset.sum_eq_zero_iff_of_nonneg fun _ _ => sq_nonneg _).mp hi0 j (Finset.mem_univ j)
        exact sq_eq_zero_iff.mp hj0
      · intro x k i j
        have hx := hEachSite x (Finset.mem_univ x)
        have hGradSum0 : (∑ k' : Fin 3, ∑ i' : Fin 3, ∑ j' : Fin 3, (hGrad x k' i' j') ^ 2) = 0 := by
          have h1 : 0 ≤ ∑ i' : Fin 3, ∑ j' : Fin 3, (hDot x i' j') ^ 2 :=
            Finset.sum_nonneg fun _ _ => Finset.sum_nonneg fun _ _ => sq_nonneg _
          have h2 : 0 ≤ ∑ k' : Fin 3, ∑ i' : Fin 3, ∑ j' : Fin 3, (hGrad x k' i' j') ^ 2 :=
            Finset.sum_nonneg fun _ _ => Finset.sum_nonneg fun _ _ =>
              Finset.sum_nonneg fun _ _ => sq_nonneg _
          linarith
        have hk0 := (Finset.sum_eq_zero_iff_of_nonneg fun _ _ =>
          Finset.sum_nonneg fun _ _ => Finset.sum_nonneg fun _ _ => sq_nonneg _).mp
            hGradSum0 k (Finset.mem_univ k)
        have hi0 := (Finset.sum_eq_zero_iff_of_nonneg fun _ _ =>
          Finset.sum_nonneg fun _ _ => sq_nonneg _).mp hk0 i (Finset.mem_univ i)
        have hj0 := (Finset.sum_eq_zero_iff_of_nonneg fun _ _ => sq_nonneg _).mp hi0 j (Finset.mem_univ j)
        exact sq_eq_zero_iff.mp hj0
    · rintro ⟨hD0, hG0⟩
      unfold hollandsWaldCanonicalEnergy
      simp [hD0, hG0]
  · intro N a nbr opp f ha hOpp hInv
    have hBij : ∀ d : Fin 12, Function.Bijective (fun x : Fin N => nbr x d) := by
      intro d
      refine ⟨?_, ?_⟩
      · intro x y hEq
        have h := congrArg (fun z => nbr z (opp d)) hEq
        simpa [hInv] using h
      · intro y
        refine ⟨nbr y (opp d), ?_⟩
        have h := hInv y (opp d)
        rwa [hOpp d] at h
    have hSumSqShift : ∀ d : Fin 12, (∑ x : Fin N, f (nbr x d) ^ 2) = ∑ x : Fin N, f x ^ 2 := by
      intro d
      exact Fintype.sum_bijective (fun x => nbr x d) (hBij d) _ _ (fun _ => rfl)
    have hDiffSq :
        (∑ x : Fin N, ∑ d : Fin 12, (f (nbr x d) - f x) ^ 2) =
        -2 * ∑ x : Fin N, ∑ d : Fin 12, f x * (f (nbr x d) - f x) := by
      rw [Finset.sum_comm]
      have hRHS :
          (-2 * ∑ x : Fin N, ∑ d : Fin 12, f x * (f (nbr x d) - f x)) =
          ∑ d : Fin 12, ∑ x : Fin N, (-2 * f x * f (nbr x d) + 2 * f x ^ 2) := by
        rw [Finset.sum_comm, Finset.mul_sum]
        refine Finset.sum_congr rfl fun d _ => ?_
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun x _ => by ring
      rw [hRHS]
      refine Finset.sum_congr rfl fun d _ => ?_
      have hExpand :
          (∑ x : Fin N, (f (nbr x d) - f x) ^ 2) =
          (∑ x : Fin N, f (nbr x d) ^ 2) + (∑ x : Fin N, (-2 * f x * f (nbr x d) + f x ^ 2)) := by
        rw [← Finset.sum_add_distrib]
        refine Finset.sum_congr rfl fun x _ => by ring
      rw [hExpand, hSumSqShift d, ← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun x _ => by ring
    have hIBP :
        -(∑ x : Fin N, f x * d3DiscreteLaplacian a nbr f x) =
        (1 / (8 * a ^ 2)) * ∑ x : Fin N, ∑ d : Fin 12, (f (nbr x d) - f x) ^ 2 := by
      rw [hDiffSq]
      unfold d3DiscreteLaplacian
      have hPull :
          (∑ x : Fin N, f x * ((1 / (4 * a ^ 2)) * ∑ d : Fin 12, (f (nbr x d) - f x))) =
          (1 / (4 * a ^ 2)) * ∑ x : Fin N, ∑ d : Fin 12, f x * (f (nbr x d) - f x) := by
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun x _ => ?_
        have hComm : f x * ((1 / (4 * a ^ 2)) * ∑ d : Fin 12, (f (nbr x d) - f x)) =
            (1 / (4 * a ^ 2)) * (f x * ∑ d : Fin 12, (f (nbr x d) - f x)) := by ring
        rw [hComm, Finset.mul_sum]
      rw [hPull]
      ring
    refine ⟨hIBP, ?_⟩
    rw [hIBP]
    exact mul_nonneg (by positivity)
      (Finset.sum_nonneg fun _ _ => Finset.sum_nonneg fun _ _ => sq_nonneg _)

/--
Scope: Formalizes three measure-free quantum-gravity positivity structures:
(1) exact unconditional Osterwalder-Schrader reflection positivity (both positive semi-definiteness
and strict positive definiteness for injective positive volume grids via power-series expansion,
inductive Laplace-Gamma integration, and Vandermonde non-singularity) of BOTH the Bochner
Gaussian-`√V` CDT transfer matrix `T_{Bochner}` and the AGJL Cauchy-Laplace CDT transfer matrix
`T_{AGJL}`, contrasted with explicit negative determinant and negative quadratic-form witness for
the wrong-sign Euclidean GHP `2 × 2` kernel,
(2) exact commuting / diagonal Klein (Kullback-Leibler) relative-entropy positivity
`S(p || q) = Δ⟨K₀⟩ - ΔS_EE ≥ 0` with strict equality iff `p = q`, exact first-order modular first
law for smooth normalized probability curves together with eigenbasis `Matrix.trace` consistency of
the Duhamel first variation (`Tr(δρ) = 0` and `Tr(δρ K₀) = -Tr(δρ log σ)`), and exact eigenbasis
second-order Kubo-Mori-Bogoliubov Quantum Fisher positivity (`g_{KMB}(p, A) ≥ 0`, `= 0 ↔ A = 0`)
matching the exact `s ∈ [0, 1]` trace integral `∫_0^1 Tr(σ^{1-s} A σ^s A) ds`,
(3) exact unit-site-weight (`V_x = 1`, vs `voxelVolume = 1 / siteCountD3` in the companion
TypeScript continuum convergence audit) `O(h²)` Hollands-Wald canonical gravitational energy
positivity (`ℰ(h, h) ≥ 0`, vanishing iff `h_dot = 0` and `∇h = 0`) together with exact symmetric
`12`-neighbor `D₃` discrete-Laplacian summation by parts.

Does not prove:
1. Non-commuting matrix Klein/Umegaki relative-entropy positivity `Tr(ρ (log ρ - log σ)) ≥ 0` or
   the bipartite Data Processing Inequality (`relEntropy p q` is the commuting/diagonal KL divergence,
   while full non-commuting `8 × 8` and bipartite `16 × 16` Umegaki audits live in the TypeScript lab).
2. Matrix-exponential Duhamel differentiation `(d/dε)(exp(-(K₀ + ε δK)) / Z(ε))|_0` or
   non-commuting von Neumann entropy differentiation (verified numerically in the TypeScript lab, while Lean proves
   eigenbasis trace consistency of `duhamelFirstVariation`).
3. The second-derivative identification `(d²/dε²) S(ρ(ε) || σ)|_0 = g_KMB(p, δK̃)` (verified by four
   independent methods in the TypeScript lab, while Lean proves eigenbasis KMB positivity and its
   `∫_0^1` trace integral).
4. The holographic/gravitational Hollands-Wald / LLRV dictionary `δ²⟨K₀⟩ - δ²S_EE = ℰ(h, h)` (Lean
   proves sum-of-squares positivity of `hollandsWaldCanonicalEnergy` and `D₃` Laplacian summation by
   parts).
5. Full inhomogeneous non-minisuperspace 4D CDT continuum UV fixed-point existence or live `64 × 64`
   CDT `cos³` instanton fits (verified in the companion deterministic TypeScript lab).
-/
theorem thm_tsgc_cdt_bochner_positivity_kmb_relative_entropy_and_hollands_wald :
    -- (1) Exact unconditional reflection positivity & strict PD of T_Bochner and T_AGJL vs wrong-sign GHP
    ((∀ (n : ℕ) (v w : Fin n → ℝ) (γ : ℝ), 0 < γ → (∀ i, 0 < v i) → (∀ i, 0 < w i) →
        (∀ c : Fin n → ℝ, 0 ≤ ∑ i : Fin n, ∑ j : Fin n, c i * c j * cdtBochnerKernel v w γ i j) ∧
        (Function.Injective v → ∀ c : Fin n → ℝ, c ≠ 0 →
          0 < ∑ i : Fin n, ∑ j : Fin n, c i * c j * cdtBochnerKernel v w γ i j) ∧
        (∀ c : Fin n → ℝ, 0 ≤ ∑ i : Fin n, ∑ j : Fin n, c i * c j * cdtAgjlKernel v w γ i j) ∧
        (Function.Injective v → ∀ c : Fin n → ℝ, c ≠ 0 →
          0 < ∑ i : Fin n, ∑ j : Fin n, c i * c j * cdtAgjlKernel v w γ i j)) ∧
      (∀ γ : ℝ, 0 < γ →
        (wrongSignGhp2 γ).det = 1 - Real.exp (2 * γ) ∧
        (wrongSignGhp2 γ).det < 0 ∧
        (let c : Fin 2 → ℝ := ![1, -1]
         (∑ i : Fin 2, ∑ j : Fin 2, c i * c j * wrongSignGhp2 γ i j) = 2 * (1 - Real.exp γ) ∧
         (∑ i : Fin 2, ∑ j : Fin 2, c i * c j * wrongSignGhp2 γ i j) < 0))) ∧
    -- (2) Commuting/diagonal Klein (KL) inequality, modular first law & Duhamel trace consistency, and KMB Fisher positivity
    ((∀ (n : ℕ) (p q : Fin n → ℝ), (∀ i, 0 < p i) → (∀ i, 0 < q i) →
        (∑ i : Fin n, p i = 1) → (∑ i : Fin n, q i = 1) →
        relEntropy p q = (modularExp q p - modularExp q q) - (shannonEntropy p - shannonEntropy q) ∧
        0 ≤ relEntropy p q ∧
        (relEntropy p q = 0 ↔ ∀ i : Fin n, p i = q i)) ∧
      (∀ (n : ℕ) (q : Fin n → ℝ), (∀ i, 0 < q i) →
        (∀ (p : ℝ → Fin n → ℝ) (dp : Fin n → ℝ),
          p 0 = q → (∀ ε : ℝ, ∑ i : Fin n, p ε i = 1) →
          (∀ i : Fin n, HasDerivAt (fun ε => p ε i) (dp i) 0) →
          HasDerivAt (fun ε => shannonEntropy (p ε) - modularExp q (p ε)) 0 0) ∧
        (∀ (dK : Matrix (Fin n) (Fin n) ℂ) (logZ : ℝ),
          Matrix.trace (Matrix.diagonal (fun a => (q a : ℂ)) * dK) = 0 →
          let dr := duhamelFirstVariation q dK
          Matrix.trace dr = 0 ∧
          Matrix.trace (dr * Matrix.diagonal (fun a => ((-Real.log (q a) + logZ : ℝ) : ℂ))) =
            -Matrix.trace (dr * Matrix.diagonal (fun a => ((Real.log (q a) : ℝ) : ℂ))))) ∧
      (∀ x y : ℝ, 0 < x → 0 < y →
        0 < logMean x y ∧
        logMean x y = logMean y x ∧
        (∫ s in (0 : ℝ)..1, x ^ (1 - s) * y ^ s) = logMean x y) ∧
      (∀ (n : ℕ) (p : Fin n → ℝ), (∀ a, 0 < p a) →
        ∀ A : Matrix (Fin n) (Fin n) ℂ, A.conjTranspose = A →
          0 ≤ kmbFisherMetric p A ∧
          (kmbFisherMetric p A = 0 ↔ A = 0) ∧
          (∫ s in (0 : ℝ)..1,
            (Matrix.trace
              (Matrix.diagonal (fun a => ((p a ^ (1 - s) : ℝ) : ℂ)) * A *
                Matrix.diagonal (fun b => ((p b ^ s : ℝ) : ℂ)) * A)).re) =
            kmbFisherMetric p A)) ∧
    -- (3) Discrete D₃ O(h²) Hollands-Wald canonical gravitational energy positivity & summation by parts
    ((∀ (N : ℕ) (gNewton : ℝ) (hDot : Fin N → Fin 3 → Fin 3 → ℝ)
        (hGrad : Fin N → Fin 3 → Fin 3 → Fin 3 → ℝ), 0 < gNewton →
        0 ≤ hollandsWaldCanonicalEnergy gNewton hDot hGrad ∧
        (hollandsWaldCanonicalEnergy gNewton hDot hGrad = 0 ↔
          (∀ x i j, hDot x i j = 0) ∧ (∀ x k i j, hGrad x k i j = 0))) ∧
      (∀ (N : ℕ) (a : ℝ) (nbr : Fin N → Fin 12 → Fin N) (opp : Fin 12 → Fin 12) (f : Fin N → ℝ),
        0 < a → (∀ d, opp (opp d) = d) → (∀ x d, nbr (nbr x d) (opp d) = x) →
        -(∑ x : Fin N, f x * d3DiscreteLaplacian a nbr f x) =
          (1 / (8 * a ^ 2)) * ∑ x : Fin N, ∑ d : Fin 12, (f (nbr x d) - f x) ^ 2 ∧
        0 ≤ -(∑ x : Fin N, f x * d3DiscreteLaplacian a nbr f x))) :=
  ⟨⟨fun _ v w γ hγ hv hw =>
      let hB := cdt_bochner_positive_definite v w γ hγ hv hw
      let hA := cdt_agjl_positive_definite v w γ hγ hv hw
      ⟨hB.1, hB.2, hA.1, hA.2⟩,
    wrong_sign_ghp_indefinite⟩,
    ⟨fun _ p q hp hq hsp hsq => klein_relative_entropy_and_modular_first_law p q hp hq hsp hsq,
      fun _ q hq => modular_first_law_curve_and_duhamel q hq,
      logMean_pos_symm_and_integral,
      fun _ p hp A hH => kmb_quantum_fisher_positivity_and_trace_integral p hp A hH⟩,
    hollands_wald_energy_and_d3_laplacian⟩

end TwoTimeSp2GhostFreeFormFactorAndCDTRelativeEntropy
end Vibe

end
end
