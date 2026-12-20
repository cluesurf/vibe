module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.GroupTheory.Perm.Basic
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Algebra.Star.BigOperators
import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Comp
import Mathlib.Analysis.Calculus.Deriv.Inv
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.Calculus.MeanValue
import Mathlib.Analysis.SpecialFunctions.ExpDeriv
import Mathlib.Analysis.SpecialFunctions.Log.Deriv
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Curved `D_4` Horizon Entanglement Area Law, Modular Flow, and Hyperbolic `{3, 4, 3, 4}` Petz Recovery

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) Pauli-Villars UV cancellation and cutoff-independent weights (`3 log 3 - 4 log 2 > 0`,
    `1 - 4 sqrt 2 + 3 sqrt 3 > 0`), independent 4D Seeley-DeWitt `a_1` trace vs `HasDerivAt` conical
    replica entropy matching (`R_BH = 1` scalar/Dirac; Maxwell `R_bulk = -1/2`, Kabat
    `c_contact = -6 / 12`), and `W(F_4)` Hadamard symmetry `H_4` with `D_4` dispersion invariance
    and quadratic/quartic/odd-moment isotropy,
(2) Gaussian fermionic/bosonic modular first laws (`HasDerivAt`), Fermi-Dirac and Bose-Einstein
    inversions, and non-commutative unitary-overlap matrix Klein relative entropy with Frobenius Pinsker
    bound `2 ||C_rho - C_sigma||_F^2 <= S(rho || sigma)` and uniqueness `= 0 <-> C_rho = C_sigma`,
(3) bipartite trace-moment equality, zero-padding invariance of Schmidt-spectrum Shannon entropy,
    Page tent vs Hawking growth, algebraic Hayden-Preskill bounds, full-rank Kraus Petz CPTP positivity
    and fixed-point preservation, first-principles `D_4` root unit-dot census, Steinberg growth
    `18^n <= s_n`, and 4-orbit equitable quotient `(1, 24, 96, 360)` ratio `sqrt(589 / 529)`.

Does not prove: Continuum 4D curved-manifold heat-kernel asymptotics yielding the Seeley-DeWitt `a_1`
trace and conical `g_s(beta)` profiles (taken as the continuum starting point); bare lattice
Brillouin-zone quadrature (`alpha_EE`, `I_Lambda`) or finite-patch curved diagonalizations; numerical
Bisognano-Wichmann non-locality weights or operator-valued Frechet differentiation
`d/dt Tr(s(C_A(t)))` for non-commuting matrix curves; matrix SVD linking `psi` to `p`; density-matrix
proofs of subadditivity, Araki-Lieb, or decoupling fidelity; rank-deficient Petz recovery (which
requires support restriction or Moore-Penrose completion) or arbitrary-state recovery beyond the
fixed-point identity `R_sigma(E(sigma)) = sigma`; explicit 8-qubit/6-qutrit/14-qubit scrambling
tables; the Coxeter-group derivation of the Steinberg `{3, 4, 3, 4}` recurrence or the `481 x 481`
graph intertwining identity `A_{481} P = P Q_4`; or non-perturbative dynamical horizon backreaction.

Headline theorems:
1. `Vibe.CurvedD4HorizonEntanglementAreaAndModularFlow.thm_pauli_villars_sakharov_kabat_universality_and_d4_hadamard_horizon_symmetry`
2. `Vibe.CurvedD4HorizonEntanglementAreaAndModularFlow.thm_gaussian_fermion_modular_first_law_and_klein_relative_entropy_positivity`
3. `Vibe.CurvedD4HorizonEntanglementAreaAndModularFlow.thm_unitary_page_schmidt_symmetry_petz_cp_tp_and_3434_equitable_bath_partition`
-/

@[expose] public section

noncomputable section

namespace Vibe
namespace CurvedD4HorizonEntanglementAreaAndModularFlow

set_option autoImplicit false
set_option relaxedAutoImplicit false

open scoped BigOperators Matrix ComplexConjugate

/-! ## Section 1: Pauli-Villars Cancellation, Sakharov-Kabat Universality, and `D_4` Hadamard Symmetry -/

/-- Second-order Pauli-Villars regulator weights `c = [1, -2, 1]`. -/
def pauliVillarsWeight (slot : Fin 3) : ℝ :=
  match slot.val with
  | 0 => 1
  | 1 => -2
  | _ => 1

/-- Second-order Pauli-Villars squared-mass ratios `m_r^2 / m_0^2 = [1, 2, 3]`. -/
def pauliVillarsMassSqRatio (slot : Fin 3) : ℝ :=
  match slot.val with
  | 0 => 1
  | 1 => 2
  | _ => 3

/-- Squared mass `m_r^2 = ratio_r * m_0^2` of Pauli-Villars slot `r`. -/
def pauliVillarsMassSq (m0 : ℝ) (slot : Fin 3) : ℝ :=
  pauliVillarsMassSqRatio slot * m0 ^ 2

/-- Universal 3+1D Pauli-Villars logarithmic weight `3 log 3 - 4 log 2`. -/
def pauliVillarsLogWeight3D : ℝ :=
  3 * Real.log 3 - 4 * Real.log 2

/-- Universal 4+1D Pauli-Villars cubic weight `1 - 4 sqrt 2 + 3 sqrt 3`. -/
def pauliVillarsCubicWeight4D : ℝ :=
  1 - 4 * Real.sqrt 2 + 3 * Real.sqrt 3

/-- Continuum Sakharov 1-loop induced `1 / (4 G_{N, ind})` coefficient `c_G * I_reg`. -/
def sakharovInverseFourG (coeffG regulatorFactor : ℝ) : ℝ :=
  coeffG * regulatorFactor

/-- Continuum 1-loop entanglement area-law coefficient `c_EE * I_reg`. -/
def entanglementAreaCoefficient (coeffEE regulatorFactor : ℝ) : ℝ :=
  coeffEE * regulatorFactor

/-- Bekenstein-Hawking universality ratio `R_BH = (4 G_{N, ind}) * alpha_EE`. -/
def bekensteinHawkingRatio (areaCoeff invFourG : ℝ) : ℝ :=
  areaCoeff / invFourG

/-- 4D Seeley-DeWitt `a_1` induced-gravity coefficient `(statSign / 2) * (rank * (1 / 6) + traceEndoOverR)`
    for a Laplace-type operator `-nabla^2 - E` of bundle rank `rank`, statistics sign `statSign`
    (`+1` bosonic, `-1` fermionic), and scalar curvature trace `tr(E) / R = traceEndoOverR`. -/
def seeleyDeWittA1Coeff (statSign rank traceEndoOverR : ℝ) : ℝ :=
  (statSign / 2) * (rank * (1 / 6) + traceEndoOverR)

/-- 4D Seeley-DeWitt `a_1` induced-gravity coefficient for a minimally coupled real scalar
    (`statSign = +1`, `rank = 1`, `tr(E) / R = 0`). -/
def scalarSeeleyDeWittCoeff : ℝ :=
  seeleyDeWittA1Coeff 1 1 0

/-- 4D Seeley-DeWitt `a_1` induced-gravity coefficient for a 4-component Dirac fermion
    (`statSign = -1`, `rank = 4`, `E = -R / 4` so `tr(E) / R = -4 * (1 / 4)`). -/
def diracSeeleyDeWittCoeff : ℝ :=
  seeleyDeWittA1Coeff (-1) 4 (-(4 * (1 / 4)))

/-- 4D Seeley-DeWitt `a_1` induced-gravity coefficient for Feynman-gauge spin-1 Maxwell
    (4 vector components with `tr(E) / R = -1` minus 2 real scalar Faddeev-Popov ghosts). -/
def maxwellSeeleyDeWittCoeff : ℝ :=
  seeleyDeWittA1Coeff 1 4 (-1) - seeleyDeWittA1Coeff 1 2 0

/-- Conical free-energy profile `g_0(beta) = (1 / 24) * ((2 pi / beta) - beta / (2 pi))` on `C_beta`
    for a minimally coupled real scalar. -/
def conicalFreeEnergyScalar (beta : ℝ) : ℝ :=
  (1 / 24) * ((2 * Real.pi / beta) - beta / (2 * Real.pi))

/-- Conical free-energy profile `g_{1/2}(beta) = (1 / 12) * ((2 pi / beta) - beta / (2 pi))` on `C_beta`
    for a 4-component Dirac fermion. -/
def conicalFreeEnergyDirac (beta : ℝ) : ℝ :=
  (1 / 12) * ((2 * Real.pi / beta) - beta / (2 * Real.pi))

/-- Physical bulk polarization conical free-energy profile
    `g_1^(bulk)(beta) = (1 / 12) * ((2 pi / beta) - beta / (2 pi))` for spin-1 Maxwell. -/
def conicalFreeEnergyMaxwellBulk (beta : ℝ) : ℝ :=
  (1 / 12) * ((2 * Real.pi / beta) - beta / (2 * Real.pi))

/-- Kabat horizon contact conical free-energy profile
    `g_1^(contact)(beta) = -(1 / 2) * (1 - beta / (2 pi))` for spin-1 Maxwell. -/
def conicalFreeEnergyMaxwellContact (beta : ℝ) : ℝ :=
  -(1 / 2) * (1 - beta / (2 * Real.pi))

/-- Total spin-1 Maxwell conical free-energy profile `g_1^(bulk)(beta) + g_1^(contact)(beta)`. -/
def conicalFreeEnergyMaxwellTotal (beta : ℝ) : ℝ :=
  conicalFreeEnergyMaxwellBulk beta + conicalFreeEnergyMaxwellContact beta

/-- Replica-trick horizon entanglement entropy functional
    `(g(beta) - beta * g'(beta))|_{beta = 2 pi}` evaluated via Mathlib `deriv`. -/
def conicalReplicaEntropy (g : ℝ → ℝ) : ℝ :=
  g (2 * Real.pi) - (2 * Real.pi) * deriv g (2 * Real.pi)

/-- Euclidean inner product on `ℝ^4`. -/
def dotProductFour (u v : Fin 4 → ℝ) : ℝ :=
  u 0 * v 0 + u 1 * v 1 + u 2 * v 2 + u 3 * v 3

/-- Integer Euclidean inner product on `ℤ^4`. -/
def dotProductFourInt (u v : Fin 4 → ℤ) : ℤ :=
  u 0 * v 0 + u 1 * v 1 + u 2 * v 2 + u 3 * v 3

/-- Explicit integer coordinates of the 24 `D_4` root vectors (permutations of `(+-1, +-1, 0, 0)`). -/
def d4RootInt (index : Fin 24) : Fin 4 → ℤ :=
  match index.val with
  | 0 => ![1, 1, 0, 0]
  | 1 => ![1, -1, 0, 0]
  | 2 => ![-1, 1, 0, 0]
  | 3 => ![-1, -1, 0, 0]
  | 4 => ![1, 0, 1, 0]
  | 5 => ![1, 0, -1, 0]
  | 6 => ![-1, 0, 1, 0]
  | 7 => ![-1, 0, -1, 0]
  | 8 => ![1, 0, 0, 1]
  | 9 => ![1, 0, 0, -1]
  | 10 => ![-1, 0, 0, 1]
  | 11 => ![-1, 0, 0, -1]
  | 12 => ![0, 1, 1, 0]
  | 13 => ![0, 1, -1, 0]
  | 14 => ![0, -1, 1, 0]
  | 15 => ![0, -1, -1, 0]
  | 16 => ![0, 1, 0, 1]
  | 17 => ![0, 1, 0, -1]
  | 18 => ![0, -1, 0, 1]
  | 19 => ![0, -1, 0, -1]
  | 20 => ![0, 0, 1, 1]
  | 21 => ![0, 0, 1, -1]
  | 22 => ![0, 0, -1, 1]
  | _ => ![0, 0, -1, -1]

/-- Real coordinates of the 24 `D_4` root vectors. -/
def d4Root (index : Fin 24) : Fin 4 → ℝ :=
  fun axis => (d4RootInt index axis : ℝ)

/-- Explicit 8 nearest-neighbor unit vectors of the hypercubic lattice `ℤ^4`. -/
def z4Neighbor (index : Fin 8) : Fin 4 → ℝ :=
  match index.val with
  | 0 => ![1, 0, 0, 0]
  | 1 => ![-1, 0, 0, 0]
  | 2 => ![0, 1, 0, 0]
  | 3 => ![0, -1, 0, 0]
  | 4 => ![0, 0, 1, 0]
  | 5 => ![0, 0, -1, 0]
  | 6 => ![0, 0, 0, 1]
  | _ => ![0, 0, 0, -1]

/-- Unit-covolume `D_4` lattice scale `s = 2^(-1/4)` satisfying `2 * s^4 = 1`. -/
def d4UnitCovolumeScale : ℝ :=
  Real.sqrt (Real.sqrt (1 / 2))

/-- Explicit `4 x 4` primitive row-basis matrix of the scaled `D_4` lattice (`det = 2 * s^4`;
    each row of the unscaled integer matrix sums to an even integer). -/
def d4BasisMatrix (scale : ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  !![scale, -scale, 0, 0;
     scale, scale, 0, 0;
     0, scale, scale, 0;
     0, 0, scale, scale]

/-- Doubled integer entries `2 * H_4` of the `W(F_4)` Hadamard reflection (`+-1`). -/
def hadamard4TwiceInt (i j : Fin 4) : ℤ :=
  match i.val, j.val with
  | 0, _ => 1
  | _, 0 => 1
  | 1, 1 => 1
  | 2, 2 => 1
  | 3, 3 => 1
  | _, _ => -1

/-- Explicit `4 x 4` orthogonal `W(F_4)` Hadamard reflection mapping `[1, 0, 0, 0]` to
    `[1/2, 1/2, 1/2, 1/2]` and permuting the 24 `D_4` roots bijectively. -/
def hadamard4 : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j => (hadamard4TwiceInt i j : ℝ) / 2

/-- Explicit involution on `Fin 24` induced by `hadamard4` acting on `d4Root`. -/
def hadamardRootIndex (index : Fin 24) : Fin 24 :=
  match index.val with
  | 0 => ⟨0, by omega⟩
  | 1 => ⟨20, by omega⟩
  | 2 => ⟨23, by omega⟩
  | 3 => ⟨3, by omega⟩
  | 4 => ⟨4, by omega⟩
  | 5 => ⟨16, by omega⟩
  | 6 => ⟨19, by omega⟩
  | 7 => ⟨7, by omega⟩
  | 8 => ⟨8, by omega⟩
  | 9 => ⟨12, by omega⟩
  | 10 => ⟨15, by omega⟩
  | 11 => ⟨11, by omega⟩
  | 12 => ⟨9, by omega⟩
  | 13 => ⟨13, by omega⟩
  | 14 => ⟨14, by omega⟩
  | 15 => ⟨10, by omega⟩
  | 16 => ⟨5, by omega⟩
  | 17 => ⟨17, by omega⟩
  | 18 => ⟨18, by omega⟩
  | 19 => ⟨6, by omega⟩
  | 20 => ⟨1, by omega⟩
  | 21 => ⟨21, by omega⟩
  | 22 => ⟨22, by omega⟩
  | _ => ⟨2, by omega⟩

/-- The `W(F_4)` Hadamard bijection on the 24 `D_4` roots as an `Equiv.Perm (Fin 24)`. -/
def hadamardRootPerm : Equiv.Perm (Fin 24) :=
  ⟨hadamardRootIndex, hadamardRootIndex,
    by intro i; fin_cases i <;> rfl,
    by intro i; fin_cases i <;> rfl⟩

/-- Continuum-normalized `D_4` discrete scalar Laplacian symbol
    `omega_{D_4}^2(k) = (1 / (6 s^2)) * sum_{r in D_4} (1 - cos(k . (s r)))`. -/
def d4ScalarDispersion (scale : ℝ) (k : Fin 4 → ℝ) : ℝ :=
  (1 / (6 * scale ^ 2)) * ∑ i : Fin 24, (1 - Real.cos (dotProductFour k (scale • d4Root i)))

/-- Continuum-normalized `D_4` discrete Dirac vector symbol
    `P_{D_4}(k)_a = (1 / (12 s^2)) * sum_{r in D_4} (s r_a) * sin(k . (s r))`. -/
def d4DiracVectorSymbol (scale : ℝ) (k : Fin 4 → ℝ) : Fin 4 → ℝ :=
  fun axis =>
    (1 / (12 * scale ^ 2)) *
      ∑ i : Fin 24, (scale * d4Root i axis) * Real.sin (dotProductFour k (scale • d4Root i))

/-- Exact chiral twisted-mass Wilson-Dirac squared energy
    `E_{D_4}^2(k, m) = |P_{D_4}(k)|^2 + ((1 / 2) omega_{D_4}^2(k))^2 + m^2`. -/
def d4DiracEnergySq (scale mass : ℝ) (k : Fin 4 → ℝ) : ℝ :=
  dotProductFour (d4DiracVectorSymbol scale k) (d4DiracVectorSymbol scale k) +
    ((1 / 2) * d4ScalarDispersion scale k) ^ 2 + mass ^ 2

/-- Explicit antipodal involution on `Fin 24` mapping each `D_4` root `r` to `-r`. -/
def d4AntipodalIndex (index : Fin 24) : Fin 24 :=
  ⟨4 * (index.val / 4) + (3 - index.val % 4), by omega⟩

/-- The antipodal bijection `r |-> -r` on the 24 `D_4` roots as an `Equiv.Perm (Fin 24)`. -/
def d4AntipodalPerm : Equiv.Perm (Fin 24) :=
  ⟨d4AntipodalIndex, d4AntipodalIndex,
    by intro i; fin_cases i <;> rfl,
    by intro i; fin_cases i <;> rfl⟩

/-- Quadratic directional moment `sum_{r in D_4} (v . (s r))^2` on `D_4`. -/
def d4QuadraticMoment (scale : ℝ) (v : Fin 4 → ℝ) : ℝ :=
  ∑ i : Fin 24, (dotProductFour v (scale • d4Root i)) ^ 2

/-- Quartic directional moment `sum_{r in D_4} (v . (s r))^4` on `D_4`. -/
def d4QuarticMoment (scale : ℝ) (v : Fin 4 → ℝ) : ℝ :=
  ∑ i : Fin 24, (dotProductFour v (scale • d4Root i)) ^ 4

/-- Quartic directional moment `sum_{e in Z^4} (v . e)^4` on `ℤ^4`. -/
def z4QuarticMoment (v : Fin 4 → ℝ) : ℝ :=
  ∑ i : Fin 8, (dotProductFour v (z4Neighbor i)) ^ 4

private theorem pv_cancellations_and_positivity :
    (∑ r : Fin 3, pauliVillarsWeight r = 0) ∧
    (∀ m0 : ℝ, ∑ r : Fin 3, pauliVillarsWeight r * pauliVillarsMassSq m0 r = 0) ∧
    (∀ m0 cutoff : ℝ, 0 < m0 → 0 < cutoff →
      (∑ r : Fin 3, pauliVillarsWeight r * pauliVillarsMassSq m0 r *
          Real.log (pauliVillarsMassSq m0 r / cutoff ^ 2)) =
        m0 ^ 2 * pauliVillarsLogWeight3D) ∧
    0 < pauliVillarsLogWeight3D ∧
    (∀ m0 : ℝ,
      (∑ r : Fin 3, pauliVillarsWeight r * (Real.sqrt (pauliVillarsMassSqRatio r) * m0) ^ 3) =
        m0 ^ 3 * pauliVillarsCubicWeight4D) ∧
    0 < pauliVillarsCubicWeight4D := by
  have hSumC : (∑ r : Fin 3, pauliVillarsWeight r) = 0 := by
    simp only [Fin.sum_univ_three, pauliVillarsWeight, Fin.val_zero, Fin.val_one, Fin.val_two]
    norm_num
  have hSumMass : ∀ m0 : ℝ, ∑ r : Fin 3, pauliVillarsWeight r * pauliVillarsMassSq m0 r = 0 := by
    intro m0
    simp only [Fin.sum_univ_three, pauliVillarsWeight, pauliVillarsMassSq, pauliVillarsMassSqRatio,
      Fin.val_zero, Fin.val_one, Fin.val_two]
    ring
  have hLogIndep : ∀ m0 cutoff : ℝ, 0 < m0 → 0 < cutoff →
      (∑ r : Fin 3, pauliVillarsWeight r * pauliVillarsMassSq m0 r *
          Real.log (pauliVillarsMassSq m0 r / cutoff ^ 2)) =
        m0 ^ 2 * pauliVillarsLogWeight3D := by
    intro m0 cutoff hm0 hcut
    have hm2 : (0 : ℝ) < m0 ^ 2 := sq_pos_of_pos hm0
    have hc2 : (0 : ℝ) < cutoff ^ 2 := sq_pos_of_pos hcut
    have hRatPos : (0 : ℝ) < m0 ^ 2 / cutoff ^ 2 := div_pos hm2 hc2
    have hLog2 : Real.log (2 * m0 ^ 2 / cutoff ^ 2) =
        Real.log 2 + Real.log (m0 ^ 2 / cutoff ^ 2) := by
      have hMul : 2 * m0 ^ 2 / cutoff ^ 2 = 2 * (m0 ^ 2 / cutoff ^ 2) := by ring
      rw [hMul, Real.log_mul (by norm_num) hRatPos.ne']
    have hLog3 : Real.log (3 * m0 ^ 2 / cutoff ^ 2) =
        Real.log 3 + Real.log (m0 ^ 2 / cutoff ^ 2) := by
      have hMul : 3 * m0 ^ 2 / cutoff ^ 2 = 3 * (m0 ^ 2 / cutoff ^ 2) := by ring
      rw [hMul, Real.log_mul (by norm_num) hRatPos.ne']
    simp only [Fin.sum_univ_three, pauliVillarsWeight, pauliVillarsMassSq, pauliVillarsMassSqRatio,
      pauliVillarsLogWeight3D, Fin.val_zero, Fin.val_one, Fin.val_two, one_mul]
    rw [hLog2, hLog3]
    ring
  have hLogPos : 0 < pauliVillarsLogWeight3D := by
    unfold pauliVillarsLogWeight3D
    have h3 : 3 * Real.log 3 = Real.log 27 := by
      have hPow : Real.log ((3 : ℝ) ^ (3 : ℕ)) = (3 : ℕ) * Real.log 3 := Real.log_pow 3 3
      norm_num at hPow
      linarith
    have h4 : 4 * Real.log 2 = Real.log 16 := by
      have hPow : Real.log ((2 : ℝ) ^ (4 : ℕ)) = (4 : ℕ) * Real.log 2 := Real.log_pow 2 4
      norm_num at hPow
      linarith
    rw [h3, h4]
    have hLt : Real.log 16 < Real.log 27 := Real.log_lt_log (by norm_num) (by norm_num)
    linarith
  have hCubic : ∀ m0 : ℝ,
      (∑ r : Fin 3, pauliVillarsWeight r * (Real.sqrt (pauliVillarsMassSqRatio r) * m0) ^ 3) =
        m0 ^ 3 * pauliVillarsCubicWeight4D := by
    intro m0
    simp only [Fin.sum_univ_three, pauliVillarsWeight, pauliVillarsMassSqRatio,
      pauliVillarsCubicWeight4D, Fin.val_zero, Fin.val_one, Fin.val_two, Real.sqrt_one]
    have h2 : (Real.sqrt 2) ^ 3 = 2 * Real.sqrt 2 := by
      calc
        (Real.sqrt 2) ^ 3 = (Real.sqrt 2) ^ 2 * Real.sqrt 2 := by ring
        _ = 2 * Real.sqrt 2 := by rw [Real.sq_sqrt (by norm_num)]
    have h3 : (Real.sqrt 3) ^ 3 = 3 * Real.sqrt 3 := by
      calc
        (Real.sqrt 3) ^ 3 = (Real.sqrt 3) ^ 2 * Real.sqrt 3 := by ring
        _ = 3 * Real.sqrt 3 := by rw [Real.sq_sqrt (by norm_num)]
    calc
      1 * (1 * m0) ^ 3 + -2 * (Real.sqrt 2 * m0) ^ 3 + 1 * (Real.sqrt 3 * m0) ^ 3
          = m0 ^ 3 * (1 - 2 * (Real.sqrt 2) ^ 3 + (Real.sqrt 3) ^ 3) := by ring
      _ = m0 ^ 3 * (1 - 2 * (2 * Real.sqrt 2) + 3 * Real.sqrt 3) := by rw [h2, h3]
      _ = m0 ^ 3 * (1 - 4 * Real.sqrt 2 + 3 * Real.sqrt 3) := by ring
  have hCubicPos : 0 < pauliVillarsCubicWeight4D := by
    unfold pauliVillarsCubicWeight4D
    have hSqrt3 : (0 : ℝ) ≤ Real.sqrt 3 := Real.sqrt_nonneg 3
    have hSqrt2 : (0 : ℝ) ≤ Real.sqrt 2 := Real.sqrt_nonneg 2
    have hSq3 : (Real.sqrt 3) ^ 2 = 3 := Real.sq_sqrt (by norm_num)
    have hSq2 : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    have hSqrt3Gt : (2 : ℝ) / 3 < Real.sqrt 3 := by nlinarith
    have hLhsGt : (4 * Real.sqrt 2) ^ 2 < (1 + 3 * Real.sqrt 3) ^ 2 := by nlinarith
    nlinarith
  exact ⟨hSumC, hSumMass, hLogIndep, hLogPos, hCubic, hCubicPos⟩

private lemma hasDerivAt_conicalCore :
    HasDerivAt (fun beta : ℝ => (2 * Real.pi / beta) - beta / (2 * Real.pi))
      (-(1 / Real.pi)) (2 * Real.pi) := by
  have hTwoPiNe : (2 * Real.pi : ℝ) ≠ 0 := mul_ne_zero (by norm_num) Real.pi_ne_zero
  have hInv : HasDerivAt (fun beta : ℝ => 2 * Real.pi / beta)
      ((0 * (2 * Real.pi) - 2 * Real.pi * 1) / (2 * Real.pi) ^ 2) (2 * Real.pi) :=
    (hasDerivAt_const (2 * Real.pi) (2 * Real.pi)).div (hasDerivAt_id' (2 * Real.pi)) hTwoPiNe
  have hLin : HasDerivAt (fun beta : ℝ => beta / (2 * Real.pi))
      (1 / (2 * Real.pi)) (2 * Real.pi) :=
    (hasDerivAt_id' (2 * Real.pi)).div_const (2 * Real.pi)
  have hComb := hInv.fun_sub hLin
  have hEq :
      (0 * (2 * Real.pi) - 2 * Real.pi * 1) / (2 * Real.pi) ^ 2 - 1 / (2 * Real.pi) =
      -(1 / Real.pi) := by
    field_simp [Real.pi_ne_zero]
    ring
  rw [hEq] at hComb
  exact hComb

private lemma hasDerivAt_conicalFreeEnergyScalar :
    HasDerivAt conicalFreeEnergyScalar (-(1 / (24 * Real.pi))) (2 * Real.pi) := by
  have h := hasDerivAt_conicalCore.const_mul (1 / 24 : ℝ)
  have hEq : (1 / 24 : ℝ) * -(1 / Real.pi) = -(1 / (24 * Real.pi)) := by ring
  rw [hEq] at h
  exact h

private lemma hasDerivAt_conicalFreeEnergyDirac :
    HasDerivAt conicalFreeEnergyDirac (-(1 / (12 * Real.pi))) (2 * Real.pi) := by
  have h := hasDerivAt_conicalCore.const_mul (1 / 12 : ℝ)
  have hEq : (1 / 12 : ℝ) * -(1 / Real.pi) = -(1 / (12 * Real.pi)) := by ring
  rw [hEq] at h
  exact h

private lemma hasDerivAt_conicalFreeEnergyMaxwellBulk :
    HasDerivAt conicalFreeEnergyMaxwellBulk (-(1 / (12 * Real.pi))) (2 * Real.pi) := by
  have h := hasDerivAt_conicalCore.const_mul (1 / 12 : ℝ)
  have hEq : (1 / 12 : ℝ) * -(1 / Real.pi) = -(1 / (12 * Real.pi)) := by ring
  rw [hEq] at h
  exact h

private lemma hasDerivAt_conicalFreeEnergyMaxwellContact :
    HasDerivAt conicalFreeEnergyMaxwellContact (1 / (4 * Real.pi)) (2 * Real.pi) := by
  have hLin : HasDerivAt (fun beta : ℝ => beta / (2 * Real.pi))
      (1 / (2 * Real.pi)) (2 * Real.pi) :=
    (hasDerivAt_id' (2 * Real.pi)).div_const (2 * Real.pi)
  have hOneSub := (hasDerivAt_const (2 * Real.pi) (1 : ℝ)).fun_sub hLin
  have h := hOneSub.const_mul (-(1 / 2 : ℝ))
  have hEq : -(1 / 2 : ℝ) * (0 - 1 / (2 * Real.pi)) = 1 / (4 * Real.pi) := by ring
  rw [hEq] at h
  exact h

private lemma hasDerivAt_conicalFreeEnergyMaxwellTotal :
    HasDerivAt conicalFreeEnergyMaxwellTotal (1 / (6 * Real.pi)) (2 * Real.pi) := by
  have h := hasDerivAt_conicalFreeEnergyMaxwellBulk.fun_add hasDerivAt_conicalFreeEnergyMaxwellContact
  have hEq : -(1 / (12 * Real.pi)) + 1 / (4 * Real.pi) = 1 / (6 * Real.pi) := by
    field_simp [Real.pi_ne_zero]
    ring
  rw [hEq] at h
  exact h

private theorem seeley_dewitt_and_conical_replica_values :
    scalarSeeleyDeWittCoeff = 1 / 12 ∧
    diracSeeleyDeWittCoeff = 2 / 12 ∧
    maxwellSeeleyDeWittCoeff = -(4 / 12) ∧
    HasDerivAt conicalFreeEnergyScalar (-(1 / (24 * Real.pi))) (2 * Real.pi) ∧
    conicalReplicaEntropy conicalFreeEnergyScalar = 1 / 12 ∧
    HasDerivAt conicalFreeEnergyDirac (-(1 / (12 * Real.pi))) (2 * Real.pi) ∧
    conicalReplicaEntropy conicalFreeEnergyDirac = 2 / 12 ∧
    HasDerivAt conicalFreeEnergyMaxwellBulk (-(1 / (12 * Real.pi))) (2 * Real.pi) ∧
    conicalReplicaEntropy conicalFreeEnergyMaxwellBulk = 2 / 12 ∧
    HasDerivAt conicalFreeEnergyMaxwellContact (1 / (4 * Real.pi)) (2 * Real.pi) ∧
    conicalReplicaEntropy conicalFreeEnergyMaxwellContact = -(6 / 12) ∧
    HasDerivAt conicalFreeEnergyMaxwellTotal (1 / (6 * Real.pi)) (2 * Real.pi) ∧
    conicalReplicaEntropy conicalFreeEnergyMaxwellTotal = -(4 / 12) := by
  have hTwoPiNe : (2 * Real.pi : ℝ) ≠ 0 := mul_ne_zero (by norm_num) Real.pi_ne_zero
  have hSdScalar : scalarSeeleyDeWittCoeff = 1 / 12 := by
    unfold scalarSeeleyDeWittCoeff seeleyDeWittA1Coeff
    norm_num
  have hSdDirac : diracSeeleyDeWittCoeff = 2 / 12 := by
    unfold diracSeeleyDeWittCoeff seeleyDeWittA1Coeff
    norm_num
  have hSdMaxwell : maxwellSeeleyDeWittCoeff = -(4 / 12) := by
    unfold maxwellSeeleyDeWittCoeff seeleyDeWittA1Coeff
    norm_num
  have hRepScalar : conicalReplicaEntropy conicalFreeEnergyScalar = 1 / 12 := by
    unfold conicalReplicaEntropy
    rw [hasDerivAt_conicalFreeEnergyScalar.deriv]
    unfold conicalFreeEnergyScalar
    field_simp [Real.pi_ne_zero, hTwoPiNe]
    ring
  have hRepDirac : conicalReplicaEntropy conicalFreeEnergyDirac = 2 / 12 := by
    unfold conicalReplicaEntropy
    rw [hasDerivAt_conicalFreeEnergyDirac.deriv]
    unfold conicalFreeEnergyDirac
    field_simp [Real.pi_ne_zero, hTwoPiNe]
    ring
  have hRepMaxBulk : conicalReplicaEntropy conicalFreeEnergyMaxwellBulk = 2 / 12 := by
    unfold conicalReplicaEntropy
    rw [hasDerivAt_conicalFreeEnergyMaxwellBulk.deriv]
    unfold conicalFreeEnergyMaxwellBulk
    field_simp [Real.pi_ne_zero, hTwoPiNe]
    ring
  have hRepMaxContact : conicalReplicaEntropy conicalFreeEnergyMaxwellContact = -(6 / 12) := by
    unfold conicalReplicaEntropy
    rw [hasDerivAt_conicalFreeEnergyMaxwellContact.deriv]
    unfold conicalFreeEnergyMaxwellContact
    field_simp [Real.pi_ne_zero, hTwoPiNe]
    ring
  have hRepMaxTotal : conicalReplicaEntropy conicalFreeEnergyMaxwellTotal = -(4 / 12) := by
    unfold conicalReplicaEntropy
    rw [hasDerivAt_conicalFreeEnergyMaxwellTotal.deriv]
    unfold conicalFreeEnergyMaxwellTotal conicalFreeEnergyMaxwellBulk conicalFreeEnergyMaxwellContact
    field_simp [Real.pi_ne_zero, hTwoPiNe]
    ring
  exact ⟨hSdScalar, hSdDirac, hSdMaxwell,
    hasDerivAt_conicalFreeEnergyScalar, hRepScalar,
    hasDerivAt_conicalFreeEnergyDirac, hRepDirac,
    hasDerivAt_conicalFreeEnergyMaxwellBulk, hRepMaxBulk,
    hasDerivAt_conicalFreeEnergyMaxwellContact, hRepMaxContact,
    hasDerivAt_conicalFreeEnergyMaxwellTotal, hRepMaxTotal⟩

private theorem sakharov_kabat_universality (regulatorFactor : ℝ) (hReg : regulatorFactor ≠ 0) :
    bekensteinHawkingRatio
        (entanglementAreaCoefficient (conicalReplicaEntropy conicalFreeEnergyScalar) regulatorFactor)
        (sakharovInverseFourG scalarSeeleyDeWittCoeff regulatorFactor) = 1 ∧
    bekensteinHawkingRatio
        (entanglementAreaCoefficient (conicalReplicaEntropy conicalFreeEnergyDirac) regulatorFactor)
        (sakharovInverseFourG diracSeeleyDeWittCoeff regulatorFactor) = 1 ∧
    (∀ nScalar nDirac : ℝ, nScalar + 2 * nDirac ≠ 0 →
      bekensteinHawkingRatio
        (entanglementAreaCoefficient
          (conicalReplicaEntropy (fun beta =>
            nScalar * conicalFreeEnergyScalar beta + nDirac * conicalFreeEnergyDirac beta))
          regulatorFactor)
        (sakharovInverseFourG
          (nScalar * scalarSeeleyDeWittCoeff + nDirac * diracSeeleyDeWittCoeff)
          regulatorFactor) = 1) ∧
    bekensteinHawkingRatio
        (entanglementAreaCoefficient
          (conicalReplicaEntropy conicalFreeEnergyMaxwellBulk) regulatorFactor)
        (sakharovInverseFourG maxwellSeeleyDeWittCoeff regulatorFactor) = -(1 / 2) ∧
    bekensteinHawkingRatio
        (entanglementAreaCoefficient
          (conicalReplicaEntropy conicalFreeEnergyMaxwellBulk) regulatorFactor)
        (sakharovInverseFourG maxwellSeeleyDeWittCoeff regulatorFactor) ≠ 1 ∧
    bekensteinHawkingRatio
        (entanglementAreaCoefficient
          (conicalReplicaEntropy conicalFreeEnergyMaxwellTotal) regulatorFactor)
        (sakharovInverseFourG maxwellSeeleyDeWittCoeff regulatorFactor) = 1 := by
  obtain ⟨hSdS, hSdD, hSdM, _, hRepS, _, hRepD, _, hRepMB, _, _, _, hRepMT⟩ :=
    seeley_dewitt_and_conical_replica_values
  have hTwoPiNe : (2 * Real.pi : ℝ) ≠ 0 := mul_ne_zero (by norm_num) Real.pi_ne_zero
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · unfold bekensteinHawkingRatio entanglementAreaCoefficient sakharovInverseFourG
    rw [hRepS, hSdS]
    field_simp [hReg]
  · unfold bekensteinHawkingRatio entanglementAreaCoefficient sakharovInverseFourG
    rw [hRepD, hSdD]
    field_simp [hReg]
  · intro nScalar nDirac hNe
    have hDerivMix :
        HasDerivAt
          (fun beta => nScalar * conicalFreeEnergyScalar beta + nDirac * conicalFreeEnergyDirac beta)
          (nScalar * -(1 / (24 * Real.pi)) + nDirac * -(1 / (12 * Real.pi))) (2 * Real.pi) :=
      (hasDerivAt_conicalFreeEnergyScalar.const_mul nScalar).fun_add
        (hasDerivAt_conicalFreeEnergyDirac.const_mul nDirac)
    have hRepMix :
        conicalReplicaEntropy
          (fun beta => nScalar * conicalFreeEnergyScalar beta + nDirac * conicalFreeEnergyDirac beta) =
        (nScalar + 2 * nDirac) / 12 := by
      unfold conicalReplicaEntropy
      rw [hDerivMix.deriv]
      unfold conicalFreeEnergyScalar conicalFreeEnergyDirac
      field_simp [Real.pi_ne_zero, hTwoPiNe]
      ring
    have hSdMix :
        nScalar * scalarSeeleyDeWittCoeff + nDirac * diracSeeleyDeWittCoeff =
        (nScalar + 2 * nDirac) / 12 := by
      rw [hSdS, hSdD]
      ring
    unfold bekensteinHawkingRatio entanglementAreaCoefficient sakharovInverseFourG
    rw [hRepMix, hSdMix]
    field_simp [hReg, hNe]
  · unfold bekensteinHawkingRatio entanglementAreaCoefficient sakharovInverseFourG
    rw [hRepMB, hSdM]
    field_simp [hReg]
    norm_num
  · unfold bekensteinHawkingRatio entanglementAreaCoefficient sakharovInverseFourG
    rw [hRepMB, hSdM]
    have hVal : ((2 : ℝ) / 12 * regulatorFactor) / (-(4 / 12) * regulatorFactor) = -(1 / 2) := by
      field_simp [hReg]
      norm_num
    rw [hVal]
    norm_num
  · unfold bekensteinHawkingRatio entanglementAreaCoefficient sakharovInverseFourG
    rw [hRepMT, hSdM]
    field_simp [hReg]

private lemma hadamard4_transpose : hadamard4ᵀ = hadamard4 := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp only [Matrix.transpose_apply, hadamard4, hadamard4TwiceInt, Matrix.of_apply]

private lemma hadamard4_sq : hadamard4 * hadamard4 = 1 := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp only [Matrix.mul_apply, Fin.sum_univ_four, hadamard4, hadamard4TwiceInt,
      Matrix.one_apply, Matrix.of_apply] <;>
    norm_num

private lemma hadamard4_orth : hadamard4ᵀ * hadamard4 = 1 := by
  rw [hadamard4_transpose, hadamard4_sq]

private lemma hadamard4_det : hadamard4.det = -1 := by
  rw [Matrix.det_succ_row_zero, Fin.sum_univ_four]
  simp only [Matrix.det_fin_three, Matrix.submatrix_apply, hadamard4, hadamard4TwiceInt,
    Matrix.of_apply, Fin.succ_zero_eq_one, Fin.succ_one_eq_two, Fin.succAbove, Fin.castSucc,
    Fin.lt_def, Fin.val_zero, Fin.val_one, Fin.val_two]
  norm_num

private lemma hadamard4_maps_axis_to_diagonal :
    hadamard4.mulVec ![1, 0, 0, 0] = ![1 / 2, 1 / 2, 1 / 2, 1 / 2] := by
  ext i
  fin_cases i <;>
    simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_four, hadamard4, hadamard4TwiceInt,
      Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
      Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons] <;>
    norm_num

private lemma dotProductFour_hadamard4_left (u v : Fin 4 → ℝ) :
    dotProductFour (hadamard4.mulVec u) v = dotProductFour u (hadamard4.mulVec v) := by
  have hVal3 : ((3 : Fin 4) : ℕ) = 3 := rfl
  simp only [dotProductFour, Matrix.mulVec, dotProduct, Fin.sum_univ_four, hadamard4,
    hadamard4TwiceInt, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two, hVal3,
    Int.cast_one, Int.cast_neg]
  ring

private lemma dotProductFour_hadamard4_both (u v : Fin 4 → ℝ) :
    dotProductFour (hadamard4.mulVec u) (hadamard4.mulVec v) = dotProductFour u v := by
  have hVal3 : ((3 : Fin 4) : ℕ) = 3 := rfl
  simp only [dotProductFour, Matrix.mulVec, dotProduct, Fin.sum_univ_four, hadamard4,
    hadamard4TwiceInt, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two, hVal3,
    Int.cast_one, Int.cast_neg]
  ring

private lemma hadamard4_mulVec_d4Root (i : Fin 24) :
    hadamard4.mulVec (d4Root i) = d4Root (hadamardRootPerm i) := by
  have hInt : ∀ (k : Fin 24) (axis : Fin 4),
      (∑ j : Fin 4, hadamard4TwiceInt axis j * d4RootInt k j) =
        2 * d4RootInt (hadamardRootIndex k) axis := by
    decide
  ext axis
  have hCast : ((∑ j : Fin 4, hadamard4TwiceInt axis j * d4RootInt i j : ℤ) : ℝ) =
      ((2 * d4RootInt (hadamardRootIndex i) axis : ℤ) : ℝ) := by
    exact_mod_cast hInt i axis
  simp only [Int.cast_sum, Int.cast_mul, Int.cast_ofNat] at hCast
  change (∑ j : Fin 4, ((hadamard4TwiceInt axis j : ℝ) / 2) * (d4RootInt i j : ℝ)) =
    (d4RootInt (hadamardRootIndex i) axis : ℝ)
  have hDiv : (∑ j : Fin 4, ((hadamard4TwiceInt axis j : ℝ) / 2) * (d4RootInt i j : ℝ)) =
      (∑ j : Fin 4, (hadamard4TwiceInt axis j : ℝ) * (d4RootInt i j : ℝ)) * (2 : ℝ)⁻¹ := by
    rw [Finset.sum_mul]
    refine Finset.sum_congr rfl fun j _ => by ring
  rw [hDiv, hCast]
  ring

private lemma dotProductFour_smul_right (k v : Fin 4 → ℝ) (s : ℝ) :
    dotProductFour k (s • v) = s * dotProductFour k v := by
  simp only [dotProductFour, Pi.smul_apply, smul_eq_mul]
  ring

private lemma d4ScalarDispersion_hadamard4 (scale : ℝ) (k : Fin 4 → ℝ) :
    d4ScalarDispersion scale (hadamard4.mulVec k) = d4ScalarDispersion scale k := by
  unfold d4ScalarDispersion
  congr 1
  have hStep : ∀ i : Fin 24,
      (1 - Real.cos (dotProductFour (hadamard4.mulVec k) (scale • d4Root i))) =
      (1 - Real.cos (dotProductFour k (scale • d4Root (hadamardRootPerm i)))) := by
    intro i
    rw [dotProductFour_smul_right, dotProductFour_hadamard4_left, hadamard4_mulVec_d4Root,
      ← dotProductFour_smul_right]
  simp_rw [hStep]
  exact Equiv.sum_comp hadamardRootPerm
    (fun j => 1 - Real.cos (dotProductFour k (scale • d4Root j)))

private lemma d4DiracVectorSymbol_hadamard4 (scale : ℝ) (k : Fin 4 → ℝ) :
    d4DiracVectorSymbol scale (hadamard4.mulVec k) =
      hadamard4.mulVec (d4DiracVectorSymbol scale k) := by
  ext axis
  unfold d4DiracVectorSymbol
  have hStep : ∀ i : Fin 24,
      (scale * d4Root i axis) * Real.sin (dotProductFour (hadamard4.mulVec k) (scale • d4Root i)) =
      (scale * (hadamard4.mulVec (d4Root (hadamardRootPerm i))) axis) *
        Real.sin (dotProductFour k (scale • d4Root (hadamardRootPerm i))) := by
    intro i
    have hBack : hadamard4.mulVec (d4Root (hadamardRootPerm i)) = d4Root i := by
      rw [hadamard4_mulVec_d4Root]
      have hInv : hadamardRootPerm (hadamardRootPerm i) = i := hadamardRootPerm.left_inv i
      rw [hInv]
    rw [hBack, dotProductFour_smul_right, dotProductFour_hadamard4_left, hadamard4_mulVec_d4Root,
      ← dotProductFour_smul_right]
  simp_rw [hStep]
  rw [Equiv.sum_comp hadamardRootPerm
    (fun j => (scale * (hadamard4.mulVec (d4Root j)) axis) *
      Real.sin (dotProductFour k (scale • d4Root j)))]
  simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_four, Finset.mul_sum, ← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun j _ => ?_
  ring

private lemma d4DiracEnergySq_hadamard4 (scale mass : ℝ) (k : Fin 4 → ℝ) :
    d4DiracEnergySq scale mass (hadamard4.mulVec k) = d4DiracEnergySq scale mass k := by
  unfold d4DiracEnergySq
  rw [d4DiracVectorSymbol_hadamard4, dotProductFour_hadamard4_both, d4ScalarDispersion_hadamard4]

private lemma d4UnitCovolume_basis_det :
    0 < d4UnitCovolumeScale ∧
    d4UnitCovolumeScale ^ 4 = 1 / 2 ∧
    (∀ scale : ℝ, (d4BasisMatrix scale).det = 2 * scale ^ 4) ∧
    (d4BasisMatrix d4UnitCovolumeScale).det = 1 ∧
    (∀ i : Fin 4, ∃ m : ℤ, ∑ j : Fin 4, d4BasisMatrix 1 i j = 2 * (m : ℝ)) := by
  have hSqrtHalfPos : (0 : ℝ) < Real.sqrt (1 / 2) := Real.sqrt_pos.mpr (by norm_num)
  have hScalePos : 0 < d4UnitCovolumeScale := Real.sqrt_pos.mpr hSqrtHalfPos
  have hScalePow : d4UnitCovolumeScale ^ 4 = 1 / 2 := by
    unfold d4UnitCovolumeScale
    calc
      (Real.sqrt (Real.sqrt (1 / 2))) ^ 4
          = ((Real.sqrt (Real.sqrt (1 / 2))) ^ 2) ^ 2 := by ring
      _ = (Real.sqrt (1 / 2)) ^ 2 := by rw [Real.sq_sqrt hSqrtHalfPos.le]
      _ = 1 / 2 := Real.sq_sqrt (by norm_num)
  have hDet : ∀ scale : ℝ, (d4BasisMatrix scale).det = 2 * scale ^ 4 := by
    intro scale
    rw [Matrix.det_succ_row_zero, Fin.sum_univ_four]
    simp only [Matrix.det_fin_three, Matrix.submatrix_apply, d4BasisMatrix, Matrix.of_apply,
      Fin.succ_zero_eq_one, Fin.succ_one_eq_two, Fin.succAbove, Fin.castSucc, Fin.lt_def,
      Fin.val_zero, Fin.val_one, Fin.val_two]
    norm_num [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
      Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons]
    ring
  have hRowEven : ∀ i : Fin 4, ∃ m : ℤ, ∑ j : Fin 4, d4BasisMatrix 1 i j = 2 * (m : ℝ) := by
    intro i
    fin_cases i
    · refine ⟨0, ?_⟩
      simp only [Fin.sum_univ_four, d4BasisMatrix, Matrix.of_apply, Int.cast_zero]
      norm_num
    · refine ⟨1, ?_⟩
      simp only [Fin.sum_univ_four, d4BasisMatrix, Matrix.of_apply, Int.cast_one]
      norm_num
    · refine ⟨1, ?_⟩
      simp only [Fin.sum_univ_four, d4BasisMatrix, Matrix.of_apply, Int.cast_one]
      norm_num
    · refine ⟨1, ?_⟩
      simp only [Fin.sum_univ_four, d4BasisMatrix, Matrix.of_apply, Int.cast_one]
      norm_num
  refine ⟨hScalePos, hScalePow, hDet, ?_, hRowEven⟩
  rw [hDet, hScalePow]
  norm_num

private lemma fin24_sum_expand (f : Fin 24 → ℝ) :
    (∑ i : Fin 24, f i) =
      f ⟨0, by decide⟩ + f ⟨1, by decide⟩ + f ⟨2, by decide⟩ + f ⟨3, by decide⟩ +
      f ⟨4, by decide⟩ + f ⟨5, by decide⟩ + f ⟨6, by decide⟩ + f ⟨7, by decide⟩ +
      f ⟨8, by decide⟩ + f ⟨9, by decide⟩ + f ⟨10, by decide⟩ + f ⟨11, by decide⟩ +
      f ⟨12, by decide⟩ + f ⟨13, by decide⟩ + f ⟨14, by decide⟩ + f ⟨15, by decide⟩ +
      f ⟨16, by decide⟩ + f ⟨17, by decide⟩ + f ⟨18, by decide⟩ + f ⟨19, by decide⟩ +
      f ⟨20, by decide⟩ + f ⟨21, by decide⟩ + f ⟨22, by decide⟩ + f ⟨23, by decide⟩ := by
  have hList : List.finRange 24 =
      [⟨0, by decide⟩, ⟨1, by decide⟩, ⟨2, by decide⟩, ⟨3, by decide⟩,
       ⟨4, by decide⟩, ⟨5, by decide⟩, ⟨6, by decide⟩, ⟨7, by decide⟩,
       ⟨8, by decide⟩, ⟨9, by decide⟩, ⟨10, by decide⟩, ⟨11, by decide⟩,
       ⟨12, by decide⟩, ⟨13, by decide⟩, ⟨14, by decide⟩, ⟨15, by decide⟩,
       ⟨16, by decide⟩, ⟨17, by decide⟩, ⟨18, by decide⟩, ⟨19, by decide⟩,
       ⟨20, by decide⟩, ⟨21, by decide⟩, ⟨22, by decide⟩, ⟨23, by decide⟩] := by
    decide
  rw [Fin.sum_univ_def, hList]
  simp only [List.map_cons, List.map_nil, List.sum_cons, List.sum_nil, add_zero]
  ring

private lemma d4Root_antipodal (i : Fin 24) :
    d4Root (d4AntipodalPerm i) = -d4Root i := by
  have hInt : ∀ (k : Fin 24) (axis : Fin 4),
      d4RootInt (d4AntipodalIndex k) axis = -d4RootInt k axis := by
    decide
  ext axis
  change (d4RootInt (d4AntipodalIndex i) axis : ℝ) = -(d4RootInt i axis : ℝ)
  exact_mod_cast hInt i axis

private lemma d4_moment_isotropy_and_z4_anisotropy :
    (∀ scale : ℝ, ∀ v : Fin 4 → ℝ,
      d4QuadraticMoment scale v = 12 * scale ^ 2 * dotProductFour v v) ∧
    (∀ scale : ℝ, ∀ v : Fin 4 → ℝ,
      d4QuarticMoment scale v = 12 * scale ^ 4 * (dotProductFour v v) ^ 2) ∧
    (∀ (scale : ℝ) (v : Fin 4 → ℝ) (k : ℕ),
      ∑ i : Fin 24, (dotProductFour v (scale • d4Root i)) ^ (2 * k + 1) = 0) ∧
    z4QuarticMoment ![1, 0, 0, 0] = 2 ∧
    z4QuarticMoment ![1 / 2, 1 / 2, 1 / 2, 1 / 2] = 1 / 2 ∧
    z4QuarticMoment ![1, 0, 0, 0] ≠ z4QuarticMoment ![1 / 2, 1 / 2, 1 / 2, 1 / 2] := by
  have hD4Quad : ∀ scale : ℝ, ∀ v : Fin 4 → ℝ,
      d4QuadraticMoment scale v = 12 * scale ^ 2 * dotProductFour v v := by
    intro scale v
    unfold d4QuadraticMoment
    rw [fin24_sum_expand]
    simp only [d4Root, d4RootInt, dotProductFour, Pi.smul_apply, smul_eq_mul,
      Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two, Matrix.cons_val_three,
      Matrix.head_cons, Matrix.tail_cons, Int.cast_zero, Int.cast_one, Int.cast_neg]
    ring
  have hD4Quart : ∀ scale : ℝ, ∀ v : Fin 4 → ℝ,
      d4QuarticMoment scale v = 12 * scale ^ 4 * (dotProductFour v v) ^ 2 := by
    intro scale v
    unfold d4QuarticMoment
    rw [fin24_sum_expand]
    simp only [d4Root, d4RootInt, dotProductFour, Pi.smul_apply, smul_eq_mul,
      Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two, Matrix.cons_val_three,
      Matrix.head_cons, Matrix.tail_cons, Int.cast_zero, Int.cast_one, Int.cast_neg]
    ring
  have hD4Odd : ∀ (scale : ℝ) (v : Fin 4 → ℝ) (k : ℕ),
      ∑ i : Fin 24, (dotProductFour v (scale • d4Root i)) ^ (2 * k + 1) = 0 := by
    intro scale v k
    have hNegTerm : ∀ i : Fin 24,
        (dotProductFour v (scale • d4Root (d4AntipodalPerm i))) ^ (2 * k + 1) =
        -((dotProductFour v (scale • d4Root i)) ^ (2 * k + 1)) := by
      intro i
      have hDot : dotProductFour v (scale • d4Root (d4AntipodalPerm i)) =
          -dotProductFour v (scale • d4Root i) := by
        rw [d4Root_antipodal]
        simp only [dotProductFour, Pi.smul_apply, Pi.neg_apply, smul_eq_mul]
        ring
      rw [hDot, Odd.neg_pow ⟨k, rfl⟩]
    have hReindex :
        (∑ i : Fin 24, (dotProductFour v (scale • d4Root (d4AntipodalPerm i))) ^ (2 * k + 1)) =
        ∑ i : Fin 24, (dotProductFour v (scale • d4Root i)) ^ (2 * k + 1) :=
      Equiv.sum_comp d4AntipodalPerm
        (fun j => (dotProductFour v (scale • d4Root j)) ^ (2 * k + 1))
    simp_rw [hNegTerm, Finset.sum_neg_distrib] at hReindex
    linarith
  have hZ4Axis : z4QuarticMoment ![1, 0, 0, 0] = 2 := by
    unfold z4QuarticMoment
    simp only [Fin.sum_univ_eight, z4Neighbor, dotProductFour, Matrix.cons_val_zero,
      Matrix.cons_val_one, Matrix.cons_val_two, Matrix.cons_val_three, Matrix.head_cons,
      Matrix.tail_cons]
    norm_num
  have hZ4Diag : z4QuarticMoment ![1 / 2, 1 / 2, 1 / 2, 1 / 2] = 1 / 2 := by
    unfold z4QuarticMoment
    simp only [Fin.sum_univ_eight, z4Neighbor, dotProductFour, Matrix.cons_val_zero,
      Matrix.cons_val_one, Matrix.cons_val_two, Matrix.cons_val_three, Matrix.head_cons,
      Matrix.tail_cons]
    norm_num
  refine ⟨hD4Quad, hD4Quart, hD4Odd, hZ4Axis, hZ4Diag, ?_⟩
  rw [hZ4Axis, hZ4Diag]
  norm_num

/-- **Headline Theorem 1:** Exact second-order Pauli-Villars UV finiteness cancellation and
    cutoff-independent logarithmic (`3 log 3 - 4 log 2 > 0`) and cubic (`1 - 4 sqrt 2 + 3 sqrt 3 > 0`)
    weights; independent 4D Seeley-DeWitt `a_1` induced-gravity trace (`c_G = 1/12, 2/12, -4/12`)
    versus `HasDerivAt` conical replica differentiation `(g(beta) - beta g'(beta))|_{beta = 2 pi}`
    establishing regulator-independent universality (`R_BH = 1`) for real scalars, Dirac fermions,
    and mixtures versus the Kabat spin-1 Maxwell contact obstruction (`R_bulk = -1/2`,
    `c_contact = -6 / 12` restoring `R_BH = 1`); unit-covolume `D_4` row-basis determinant `1` and
    even row sums; exact `4 x 4` orthogonal `W(F_4)` Hadamard symmetry `H_4` permuting the 24 `D_4`
    roots with scalar and chiral twisted-mass Dirac dispersion invariance across `[1, 0, 0, 0]` and
    `[1/2, 1/2, 1/2, 1/2]` cuts; and exact `D_4` quadratic, quartic, and odd-degree moment isotropy
    (spherical 5-design) versus `Z^4` anisotropy. -/
theorem thm_pauli_villars_sakharov_kabat_universality_and_d4_hadamard_horizon_symmetry :
    (∑ r : Fin 3, pauliVillarsWeight r = 0) ∧
    (∀ m0 : ℝ, ∑ r : Fin 3, pauliVillarsWeight r * pauliVillarsMassSq m0 r = 0) ∧
    (∀ m0 cutoff : ℝ, 0 < m0 → 0 < cutoff →
      (∑ r : Fin 3, pauliVillarsWeight r * pauliVillarsMassSq m0 r *
          Real.log (pauliVillarsMassSq m0 r / cutoff ^ 2)) =
        m0 ^ 2 * pauliVillarsLogWeight3D) ∧
    0 < pauliVillarsLogWeight3D ∧
    (∀ m0 : ℝ,
      (∑ r : Fin 3, pauliVillarsWeight r * (Real.sqrt (pauliVillarsMassSqRatio r) * m0) ^ 3) =
        m0 ^ 3 * pauliVillarsCubicWeight4D) ∧
    0 < pauliVillarsCubicWeight4D ∧
    (scalarSeeleyDeWittCoeff = 1 / 12 ∧
      diracSeeleyDeWittCoeff = 2 / 12 ∧
      maxwellSeeleyDeWittCoeff = -(4 / 12) ∧
      HasDerivAt conicalFreeEnergyScalar (-(1 / (24 * Real.pi))) (2 * Real.pi) ∧
      conicalReplicaEntropy conicalFreeEnergyScalar = 1 / 12 ∧
      HasDerivAt conicalFreeEnergyDirac (-(1 / (12 * Real.pi))) (2 * Real.pi) ∧
      conicalReplicaEntropy conicalFreeEnergyDirac = 2 / 12 ∧
      HasDerivAt conicalFreeEnergyMaxwellBulk (-(1 / (12 * Real.pi))) (2 * Real.pi) ∧
      conicalReplicaEntropy conicalFreeEnergyMaxwellBulk = 2 / 12 ∧
      HasDerivAt conicalFreeEnergyMaxwellContact (1 / (4 * Real.pi)) (2 * Real.pi) ∧
      conicalReplicaEntropy conicalFreeEnergyMaxwellContact = -(6 / 12) ∧
      HasDerivAt conicalFreeEnergyMaxwellTotal (1 / (6 * Real.pi)) (2 * Real.pi) ∧
      conicalReplicaEntropy conicalFreeEnergyMaxwellTotal = -(4 / 12)) ∧
    (∀ regulatorFactor : ℝ, regulatorFactor ≠ 0 →
      bekensteinHawkingRatio
        (entanglementAreaCoefficient (conicalReplicaEntropy conicalFreeEnergyScalar) regulatorFactor)
        (sakharovInverseFourG scalarSeeleyDeWittCoeff regulatorFactor) = 1 ∧
      bekensteinHawkingRatio
        (entanglementAreaCoefficient (conicalReplicaEntropy conicalFreeEnergyDirac) regulatorFactor)
        (sakharovInverseFourG diracSeeleyDeWittCoeff regulatorFactor) = 1 ∧
      (∀ nScalar nDirac : ℝ, nScalar + 2 * nDirac ≠ 0 →
        bekensteinHawkingRatio
          (entanglementAreaCoefficient
            (conicalReplicaEntropy (fun beta =>
              nScalar * conicalFreeEnergyScalar beta + nDirac * conicalFreeEnergyDirac beta))
            regulatorFactor)
          (sakharovInverseFourG
            (nScalar * scalarSeeleyDeWittCoeff + nDirac * diracSeeleyDeWittCoeff)
            regulatorFactor) = 1) ∧
      bekensteinHawkingRatio
        (entanglementAreaCoefficient
          (conicalReplicaEntropy conicalFreeEnergyMaxwellBulk) regulatorFactor)
        (sakharovInverseFourG maxwellSeeleyDeWittCoeff regulatorFactor) = -(1 / 2) ∧
      bekensteinHawkingRatio
        (entanglementAreaCoefficient
          (conicalReplicaEntropy conicalFreeEnergyMaxwellBulk) regulatorFactor)
        (sakharovInverseFourG maxwellSeeleyDeWittCoeff regulatorFactor) ≠ 1 ∧
      bekensteinHawkingRatio
        (entanglementAreaCoefficient
          (conicalReplicaEntropy conicalFreeEnergyMaxwellTotal) regulatorFactor)
        (sakharovInverseFourG maxwellSeeleyDeWittCoeff regulatorFactor) = 1) ∧
    (hadamard4ᵀ * hadamard4 = 1 ∧ hadamard4 * hadamard4 = 1 ∧ hadamard4.det = -1 ∧
      hadamard4.mulVec ![1, 0, 0, 0] = ![1 / 2, 1 / 2, 1 / 2, 1 / 2] ∧
      (∀ i : Fin 24, hadamard4.mulVec (d4Root i) = d4Root (hadamardRootPerm i))) ∧
    (∀ scale mass : ℝ, ∀ k : Fin 4 → ℝ,
      d4ScalarDispersion scale (hadamard4.mulVec k) = d4ScalarDispersion scale k ∧
      d4DiracEnergySq scale mass (hadamard4.mulVec k) = d4DiracEnergySq scale mass k) ∧
    (0 < d4UnitCovolumeScale ∧ d4UnitCovolumeScale ^ 4 = 1 / 2 ∧
      (d4BasisMatrix d4UnitCovolumeScale).det = 1 ∧
      (∀ i : Fin 4, ∃ m : ℤ, ∑ j : Fin 4, d4BasisMatrix 1 i j = 2 * (m : ℝ))) ∧
    ((∀ scale : ℝ, ∀ v : Fin 4 → ℝ,
        d4QuadraticMoment scale v = 12 * scale ^ 2 * dotProductFour v v) ∧
      (∀ scale : ℝ, ∀ v : Fin 4 → ℝ,
        d4QuarticMoment scale v = 12 * scale ^ 4 * (dotProductFour v v) ^ 2) ∧
      (∀ (scale : ℝ) (v : Fin 4 → ℝ) (k : ℕ),
        ∑ i : Fin 24, (dotProductFour v (scale • d4Root i)) ^ (2 * k + 1) = 0) ∧
      z4QuarticMoment ![1, 0, 0, 0] = 2 ∧
      z4QuarticMoment ![1 / 2, 1 / 2, 1 / 2, 1 / 2] = 1 / 2 ∧
      z4QuarticMoment ![1, 0, 0, 0] ≠ z4QuarticMoment ![1 / 2, 1 / 2, 1 / 2, 1 / 2]) := by
  obtain ⟨hC, hM, hLog, hLogPos, hCub, hCubPos⟩ := pv_cancellations_and_positivity
  obtain ⟨hScalePos, hScalePow, _, hBasisDet, hRowEven⟩ := d4UnitCovolume_basis_det
  refine ⟨hC, hM, hLog, hLogPos, hCub, hCubPos,
    seeley_dewitt_and_conical_replica_values,
    fun reg hReg => sakharov_kabat_universality reg hReg,
    ⟨hadamard4_orth, hadamard4_sq, hadamard4_det, hadamard4_maps_axis_to_diagonal,
      hadamard4_mulVec_d4Root⟩,
    fun scale mass k => ⟨d4ScalarDispersion_hadamard4 scale k, d4DiracEnergySq_hadamard4 scale mass k⟩,
    ⟨hScalePos, hScalePow, hBasisDet, hRowEven⟩,
    d4_moment_isotropy_and_z4_anisotropy⟩

/-! ## Section 2: Gaussian Fermionic and Bosonic Modular First Law and Klein Relative Entropy Positivity -/

/-- Exact Peschel binary von Neumann entropy `s(x) = -x log x - (1 - x) log(1 - x)` for one
    fermionic correlation eigenvalue `x in (0, 1)`. -/
def fermionModeEntropy (x : ℝ) : ℝ :=
  -(x * Real.log x) - (1 - x) * Real.log (1 - x)

/-- Exact fermionic modular eigenvalue `h(x) = log((1 - x) / x)` satisfying `x = 1 / (exp(h) + 1)`. -/
def fermionModularEigenvalue (x : ℝ) : ℝ :=
  Real.log ((1 - x) / x)

/-- Total entanglement entropy `S_EE(lam) = sum_k s(lam_k)` of an `n`-mode Gaussian fermionic state. -/
def fermionTotalEntropy {n : ℕ} (lam : Fin n → ℝ) : ℝ :=
  ∑ k : Fin n, fermionModeEntropy (lam k)

/-- Modular Hamiltonian expectation `<K_A(mu)>_lam = sum_k h(mu_k) * lam_k` for a Gaussian fermionic
    state with correlation spectrum `lam` and reference modular spectrum `mu`. -/
def fermionModularExpectation {n : ℕ} (lam mu : Fin n → ℝ) : ℝ :=
  ∑ k : Fin n, fermionModularEigenvalue (mu k) * lam k

/-- Exact binary Klein / Kullback-Leibler relative entropy
    `D_KL(p || q) = p log(p / q) + (1 - p) log((1 - p) / (1 - q))`. -/
def binaryRelativeEntropy (p q : ℝ) : ℝ :=
  p * Real.log (p / q) + (1 - p) * Real.log ((1 - p) / (1 - q))

/-- Total multi-mode Gaussian fermionic relative entropy `D_KL(p || q) = sum_k D_KL(p_k || q_k)`. -/
def fermionRelativeEntropy {n : ℕ} (p q : Fin n → ℝ) : ℝ :=
  ∑ k : Fin n, binaryRelativeEntropy (p k) (q k)

/-- Exact bosonic symplectic mode entropy
    `s_B(nu) = (nu + 1/2) log(nu + 1/2) - (nu - 1/2) log(nu - 1/2)` for `nu > 1/2`. -/
def bosonModeEntropy (nu : ℝ) : ℝ :=
  (nu + 1 / 2) * Real.log (nu + 1 / 2) - (nu - 1 / 2) * Real.log (nu - 1 / 2)

/-- Exact bosonic modular frequency `h_B(nu) = log((nu + 1/2) / (nu - 1/2))` for `nu > 1/2`. -/
def bosonModularFrequency (nu : ℝ) : ℝ :=
  Real.log ((nu + 1 / 2) / (nu - 1 / 2))

/-- Exact bosonic relative entropy `D_B(nu || nu0) = h_B(nu0) (nu - nu0) - (s_B(nu) - s_B(nu0))`. -/
def bosonRelativeEntropy (nu nu0 : ℝ) : ℝ :=
  bosonModularFrequency nu0 * (nu - nu0) - (bosonModeEntropy nu - bosonModeEntropy nu0)

/-- Unitary-rotated Gaussian fermionic correlation matrix `C_rho = U diag(p) U^H`. -/
def unitaryCorrelationMatrix {n : ℕ} (U : Matrix (Fin n) (Fin n) ℂ) (p : Fin n → ℝ) :
    Matrix (Fin n) (Fin n) ℂ :=
  U * Matrix.diagonal (fun i => (p i : ℂ)) * Uᴴ

/-- Diagonal reference Gaussian fermionic correlation matrix `C_sigma = diag(q)`. -/
def diagonalCorrelationMatrix {n : ℕ} (q : Fin n → ℝ) : Matrix (Fin n) (Fin n) ℂ :=
  Matrix.diagonal (fun j => (q j : ℂ))

/-- Diagonal reference Gaussian fermionic modular Hamiltonian `H_sigma = diag(h(q))`. -/
def diagonalModularMatrix {n : ℕ} (q : Fin n → ℝ) : Matrix (Fin n) (Fin n) ℂ :=
  Matrix.diagonal (fun j => (fermionModularEigenvalue (q j) : ℂ))

private lemma fermion_fermi_dirac_inversion (x : ℝ) (hx0 : 0 < x) (hx1 : x < 1) :
    1 / (Real.exp (fermionModularEigenvalue x) + 1) = x := by
  unfold fermionModularEigenvalue
  have hPos : 0 < (1 - x) / x := div_pos (sub_pos.mpr hx1) hx0
  rw [Real.exp_log hPos]
  field_simp [hx0.ne']
  ring

private lemma hasDerivAt_fermionModeEntropy (x : ℝ) (hx0 : 0 < x) (hx1 : x < 1) :
    HasDerivAt fermionModeEntropy (fermionModularEigenvalue x) x := by
  have h1m : 0 < 1 - x := sub_pos.mpr hx1
  have hId : HasDerivAt (fun t : ℝ => t) 1 x := hasDerivAt_id x
  have hLogX : HasDerivAt (fun t : ℝ => Real.log t) x⁻¹ x := Real.hasDerivAt_log hx0.ne'
  have hTerm1 : HasDerivAt (fun t : ℝ => t * Real.log t) (1 * Real.log x + x * x⁻¹) x :=
    hId.mul hLogX
  have hOneSub : HasDerivAt (fun t : ℝ => 1 - t) (-1) x := by
    simpa only [zero_sub] using (hasDerivAt_const x (1 : ℝ)).fun_sub hId
  have hLogOneSub : HasDerivAt (fun t : ℝ => Real.log (1 - t)) ((1 - x)⁻¹ * (-1)) x :=
    (Real.hasDerivAt_log h1m.ne').comp x hOneSub
  have hTerm2 : HasDerivAt (fun t : ℝ => (1 - t) * Real.log (1 - t))
      ((-1) * Real.log (1 - x) + (1 - x) * ((1 - x)⁻¹ * (-1))) x :=
    hOneSub.mul hLogOneSub
  have hComb : HasDerivAt (fun t : ℝ => -(t * Real.log t) - (1 - t) * Real.log (1 - t))
      (-(1 * Real.log x + x * x⁻¹) - ((-1) * Real.log (1 - x) + (1 - x) * ((1 - x)⁻¹ * (-1)))) x :=
    hTerm1.neg.fun_sub hTerm2
  have hDerivEq :
      -(1 * Real.log x + x * x⁻¹) - ((-1) * Real.log (1 - x) + (1 - x) * ((1 - x)⁻¹ * (-1))) =
      fermionModularEigenvalue x := by
    unfold fermionModularEigenvalue
    rw [Real.log_div h1m.ne' hx0.ne', mul_inv_cancel₀ hx0.ne']
    have hCancel : (1 - x) * ((1 - x)⁻¹ * (-1)) = -1 := by
      field_simp [h1m.ne']
    rw [hCancel]
    ring
  rw [hDerivEq] at hComb
  exact hComb

private lemma hasDerivAt_fermionModularEigenvalue (x : ℝ) (hx0 : 0 < x) (hx1 : x < 1) :
    HasDerivAt fermionModularEigenvalue (-(1 / (x * (1 - x)))) x := by
  have h1m : 0 < 1 - x := sub_pos.mpr hx1
  have hId : HasDerivAt (fun t : ℝ => t) 1 x := hasDerivAt_id' x
  have hOneSub : HasDerivAt (fun t : ℝ => 1 - t) (-1) x := by
    simpa only [zero_sub] using (hasDerivAt_const x (1 : ℝ)).fun_sub hId
  have hQuot : HasDerivAt (fun t : ℝ => (1 - t) / t) (((-1) * x - (1 - x) * 1) / x ^ 2) x :=
    hOneSub.div hId hx0.ne'
  have hRatNe : (1 - x) / x ≠ 0 := (div_pos h1m hx0).ne'
  have hLog : HasDerivAt (fun t : ℝ => Real.log ((1 - t) / t))
      (((((-1) * x - (1 - x) * 1) / x ^ 2)) / ((1 - x) / x)) x :=
    hQuot.log hRatNe
  have hDerivEq :
      (((-1) * x - (1 - x) * 1) / x ^ 2) / ((1 - x) / x) = -(1 / (x * (1 - x))) := by
    field_simp [hx0.ne', h1m.ne']
    ring
  rw [hDerivEq] at hLog
  exact hLog

private lemma fermion_first_law_curve {n : ℕ} (lam : ℝ → Fin n → ℝ) (vel : Fin n → ℝ) (t0 : ℝ)
    (hRange : ∀ k : Fin n, 0 < lam t0 k ∧ lam t0 k < 1)
    (hDeriv : ∀ k : Fin n, HasDerivAt (fun t => lam t k) (vel k) t0) :
    HasDerivAt (fun t => fermionTotalEntropy (lam t))
      (∑ k : Fin n, fermionModularEigenvalue (lam t0 k) * vel k) t0 := by
  have hEach : ∀ k ∈ (Finset.univ : Finset (Fin n)),
      HasDerivAt (fun t => fermionModeEntropy (lam t k))
        (fermionModularEigenvalue (lam t0 k) * vel k) t0 := by
    intro k _
    exact (hasDerivAt_fermionModeEntropy (lam t0 k) (hRange k).1 (hRange k).2).comp t0 (hDeriv k)
  simpa only [fermionTotalEntropy] using HasDerivAt.fun_sum hEach

private lemma binaryRelativeEntropy_eq_thermo (p q : ℝ)
    (hp0 : 0 < p) (hp1 : p < 1) (hq0 : 0 < q) (hq1 : q < 1) :
    binaryRelativeEntropy p q =
      fermionModularEigenvalue q * (p - q) - (fermionModeEntropy p - fermionModeEntropy q) := by
  have hp1m : (1 - p) ≠ 0 := (sub_pos.mpr hp1).ne'
  have hq1m : (1 - q) ≠ 0 := (sub_pos.mpr hq1).ne'
  unfold binaryRelativeEntropy fermionModularEigenvalue fermionModeEntropy
  rw [Real.log_div hp0.ne' hq0.ne', Real.log_div hp1m hq1m, Real.log_div hq1m hq0.ne']
  ring

private lemma hasDerivAt_binaryRelativeEntropy_left (p q : ℝ)
    (hp0 : 0 < p) (hp1 : p < 1) (hq0 : 0 < q) (hq1 : q < 1) :
    HasDerivAt (fun x => binaryRelativeEntropy x q)
      (fermionModularEigenvalue q - fermionModularEigenvalue p) p := by
  have hEq : (fun x => binaryRelativeEntropy x q) =ᶠ[nhds p]
      (fun x => fermionModularEigenvalue q * (x - q) -
        (fermionModeEntropy x - fermionModeEntropy q)) := by
    have hOpen : IsOpen (Set.Ioo (0 : ℝ) 1) := isOpen_Ioo
    have hMem : Set.Ioo (0 : ℝ) 1 ∈ nhds p := hOpen.mem_nhds ⟨hp0, hp1⟩
    filter_upwards [hMem] with x hx
    exact binaryRelativeEntropy_eq_thermo x q hx.1 hx.2 hq0 hq1
  have hLin : HasDerivAt (fun x : ℝ => fermionModularEigenvalue q * (x - q))
      (fermionModularEigenvalue q) p := by
    have hSub : HasDerivAt (fun x : ℝ => x - q) 1 p := by
      simpa only [sub_zero] using (hasDerivAt_id' p).fun_sub (hasDerivAt_const p q)
    simpa only [mul_one] using hSub.const_mul (fermionModularEigenvalue q)
  have hEnt : HasDerivAt (fun x : ℝ => fermionModeEntropy x - fermionModeEntropy q)
      (fermionModularEigenvalue p) p := by
    simpa only [sub_zero] using
      (hasDerivAt_fermionModeEntropy p hp0 hp1).fun_sub (hasDerivAt_const p (fermionModeEntropy q))
  exact (hLin.fun_sub hEnt).congr_of_eventuallyEq hEq

private lemma hasDerivAt_pinskerGap (p q : ℝ) (hp0 : 0 < p) (hp1 : p < 1)
    (hq0 : 0 < q) (hq1 : q < 1) :
    HasDerivAt (fun y => binaryRelativeEntropy p y - 2 * (p - y) ^ 2)
      ((q - p) * (1 - 2 * q) ^ 2 / (q * (1 - q))) q := by
  have hq1m : 0 < 1 - q := sub_pos.mpr hq1
  have hEq : (fun y => binaryRelativeEntropy p y - 2 * (p - y) ^ 2) =ᶠ[nhds q]
      (fun y => (p * Real.log p - p * Real.log y) +
        ((1 - p) * Real.log (1 - p) - (1 - p) * Real.log (1 - y)) - 2 * (p - y) ^ 2) := by
    have hMem : Set.Ioo (0 : ℝ) 1 ∈ nhds q := isOpen_Ioo.mem_nhds ⟨hq0, hq1⟩
    filter_upwards [hMem] with y hy
    unfold binaryRelativeEntropy
    have hp1m : (1 - p) ≠ 0 := (sub_pos.mpr hp1).ne'
    have hy1m : (1 - y) ≠ 0 := (sub_pos.mpr hy.2).ne'
    rw [Real.log_div hp0.ne' hy.1.ne', Real.log_div hp1m hy1m]
    ring
  have hLogY : HasDerivAt (fun y : ℝ => p * Real.log p - p * Real.log y) (-(p * q⁻¹)) q := by
    simpa only [zero_sub] using (hasDerivAt_const q (p * Real.log p)).fun_sub
      ((Real.hasDerivAt_log hq0.ne').const_mul p)
  have hOneSub : HasDerivAt (fun y : ℝ => 1 - y) (-1) q := by
    simpa only [zero_sub] using (hasDerivAt_const q (1 : ℝ)).fun_sub (hasDerivAt_id' q)
  have hLog1Y : HasDerivAt
      (fun y : ℝ => (1 - p) * Real.log (1 - p) - (1 - p) * Real.log (1 - y))
      (-((1 - p) * ((1 - q)⁻¹ * (-1)))) q := by
    have hLog : HasDerivAt (fun y : ℝ => Real.log (1 - y)) ((1 - q)⁻¹ * (-1)) q :=
      HasDerivAt.comp q (Real.hasDerivAt_log hq1m.ne') hOneSub
    simpa only [zero_sub] using
      (hasDerivAt_const q ((1 - p) * Real.log (1 - p))).fun_sub (hLog.const_mul (1 - p))
  have hSubP : HasDerivAt (fun y : ℝ => p - y) (-1) q := by
    simpa only [zero_sub] using (hasDerivAt_const q p).fun_sub (hasDerivAt_id' q)
  have hQuad : HasDerivAt (fun y : ℝ => 2 * (p - y) ^ 2) (2 * (2 * (p - q) ^ 1 * (-1))) q := by
    have hSq : HasDerivAt (fun y : ℝ => (p - y) ^ 2) (2 * (p - q) ^ 1 * (-1)) q := by
      simpa only [Nat.cast_ofNat] using hSubP.fun_pow 2
    exact hSq.const_mul 2
  have hFull := (hLogY.fun_add hLog1Y).fun_sub hQuad
  have hDerivEq :
      (-(p * q⁻¹) + -((1 - p) * ((1 - q)⁻¹ * (-1)))) - 2 * (2 * (p - q) ^ 1 * (-1)) =
      (q - p) * (1 - 2 * q) ^ 2 / (q * (1 - q)) := by
    field_simp [hq0.ne', hq1m.ne']
    ring
  rw [hDerivEq] at hFull
  exact hFull.congr_of_eventuallyEq hEq

private lemma binaryRelativeEntropy_pinsker_and_positivity (p q : ℝ)
    (hp0 : 0 < p) (hp1 : p < 1) (hq0 : 0 < q) (hq1 : q < 1) :
    2 * (p - q) ^ 2 ≤ binaryRelativeEntropy p q ∧
    0 ≤ binaryRelativeEntropy p q ∧
    (binaryRelativeEntropy p q = 0 ↔ p = q) := by
  let gap : ℝ → ℝ := fun y => binaryRelativeEntropy p y - 2 * (p - y) ^ 2
  have hGapSelf : gap p = 0 := by
    simp only [gap, binaryRelativeEntropy, div_self hp0.ne', div_self (sub_pos.mpr hp1).ne',
      Real.log_one, mul_zero, sub_self, sq, add_zero]
  have hPinsker : 2 * (p - q) ^ 2 ≤ binaryRelativeEntropy p q := by
    rcases le_total p q with hpq | hqp
    · have hMono : MonotoneOn gap (Set.Icc p q) := by
        refine monotoneOn_of_deriv_nonneg (convex_Icc p q) ?_ ?_ ?_
        · intro y hy
          have hy0 : 0 < y := lt_of_lt_of_le hp0 hy.1
          have hy1 : y < 1 := lt_of_le_of_lt hy.2 hq1
          exact (hasDerivAt_pinskerGap p y hp0 hp1 hy0 hy1).continuousAt.continuousWithinAt
        · intro y hy
          rw [interior_Icc] at hy
          have hy0 : 0 < y := lt_trans hp0 hy.1
          have hy1 : y < 1 := lt_trans hy.2 hq1
          exact (hasDerivAt_pinskerGap p y hp0 hp1 hy0 hy1).differentiableAt.differentiableWithinAt
        · intro y hy
          rw [interior_Icc] at hy
          have hy0 : 0 < y := lt_trans hp0 hy.1
          have hy1 : y < 1 := lt_trans hy.2 hq1
          rw [(hasDerivAt_pinskerGap p y hp0 hp1 hy0 hy1).deriv]
          have hSub : 0 ≤ y - p := sub_nonneg.mpr hy.1.le
          have hDen : 0 < y * (1 - y) := mul_pos hy0 (sub_pos.mpr hy1)
          exact div_nonneg (mul_nonneg hSub (sq_nonneg _)) hDen.le
      have hLe : gap p ≤ gap q := hMono ⟨le_rfl, hpq⟩ ⟨hpq, le_rfl⟩ hpq
      rw [hGapSelf] at hLe
      linarith
    · have hAnti : AntitoneOn gap (Set.Icc q p) := by
        refine antitoneOn_of_deriv_nonpos (convex_Icc q p) ?_ ?_ ?_
        · intro y hy
          have hy0 : 0 < y := lt_of_lt_of_le hq0 hy.1
          have hy1 : y < 1 := lt_of_le_of_lt hy.2 hp1
          exact (hasDerivAt_pinskerGap p y hp0 hp1 hy0 hy1).continuousAt.continuousWithinAt
        · intro y hy
          rw [interior_Icc] at hy
          have hy0 : 0 < y := lt_trans hq0 hy.1
          have hy1 : y < 1 := lt_trans hy.2 hp1
          exact (hasDerivAt_pinskerGap p y hp0 hp1 hy0 hy1).differentiableAt.differentiableWithinAt
        · intro y hy
          rw [interior_Icc] at hy
          have hy0 : 0 < y := lt_trans hq0 hy.1
          have hy1 : y < 1 := lt_trans hy.2 hp1
          rw [(hasDerivAt_pinskerGap p y hp0 hp1 hy0 hy1).deriv]
          have hSub : y - p ≤ 0 := sub_nonpos.mpr hy.2.le
          have hDen : 0 < y * (1 - y) := mul_pos hy0 (sub_pos.mpr hy1)
          exact div_nonpos_of_nonpos_of_nonneg (mul_nonpos_of_nonpos_of_nonneg hSub (sq_nonneg _))
            hDen.le
      have hLe : gap p ≤ gap q := hAnti ⟨le_rfl, hqp⟩ ⟨hqp, le_rfl⟩ hqp
      rw [hGapSelf] at hLe
      linarith
  have hNonneg : 0 ≤ binaryRelativeEntropy p q := by
    have hSq : 0 ≤ 2 * (p - q) ^ 2 := by positivity
    linarith
  have hIff : binaryRelativeEntropy p q = 0 ↔ p = q := by
    constructor
    · intro hZero
      have hSqLe : (p - q) ^ 2 ≤ 0 := by linarith
      have hSqEq : (p - q) ^ 2 = 0 := le_antisymm hSqLe (sq_nonneg _)
      exact sub_eq_zero.mp (sq_eq_zero_iff.mp hSqEq)
    · rintro rfl
      simp only [binaryRelativeEntropy, div_self hp0.ne', div_self (sub_pos.mpr hp1).ne',
        Real.log_one, mul_zero, add_zero]
  exact ⟨hPinsker, hNonneg, hIff⟩

private lemma hasDerivAt_bosonModeEntropy (nu : ℝ) (hnu : 1 / 2 < nu) :
    HasDerivAt bosonModeEntropy (bosonModularFrequency nu) nu := by
  have hPlus : 0 < nu + 1 / 2 := by linarith
  have hMinus : 0 < nu - 1 / 2 := by linarith
  have hAdd : HasDerivAt (fun x : ℝ => x + 1 / 2) 1 nu := by
    simpa only [add_zero] using (hasDerivAt_id' nu).fun_add (hasDerivAt_const nu (1 / 2 : ℝ))
  have hSub : HasDerivAt (fun x : ℝ => x - 1 / 2) 1 nu := by
    simpa only [sub_zero] using (hasDerivAt_id' nu).fun_sub (hasDerivAt_const nu (1 / 2 : ℝ))
  have hLogPlus : HasDerivAt (fun x : ℝ => Real.log (x + 1 / 2)) ((nu + 1 / 2)⁻¹ * 1) nu :=
    HasDerivAt.comp nu (Real.hasDerivAt_log hPlus.ne') hAdd
  have hLogMinus : HasDerivAt (fun x : ℝ => Real.log (x - 1 / 2)) ((nu - 1 / 2)⁻¹ * 1) nu :=
    HasDerivAt.comp nu (Real.hasDerivAt_log hMinus.ne') hSub
  have hT1 := hAdd.mul hLogPlus
  have hT2 := hSub.mul hLogMinus
  have hComb := hT1.fun_sub hT2
  have hDerivEq :
      (1 * Real.log (nu + 1 / 2) + (nu + 1 / 2) * ((nu + 1 / 2)⁻¹ * 1)) -
      (1 * Real.log (nu - 1 / 2) + (nu - 1 / 2) * ((nu - 1 / 2)⁻¹ * 1)) =
      bosonModularFrequency nu := by
    unfold bosonModularFrequency
    rw [Real.log_div hPlus.ne' hMinus.ne', mul_one, mul_one,
      mul_inv_cancel₀ hPlus.ne', mul_inv_cancel₀ hMinus.ne']
    ring
  rw [hDerivEq] at hComb
  exact hComb

private lemma hasDerivAt_bosonModularFrequency (nu : ℝ) (hnu : 1 / 2 < nu) :
    HasDerivAt bosonModularFrequency (-(1 / ((nu + 1 / 2) * (nu - 1 / 2)))) nu := by
  have hPlus : 0 < nu + 1 / 2 := by linarith
  have hMinus : 0 < nu - 1 / 2 := by linarith
  have hAdd : HasDerivAt (fun x : ℝ => x + 1 / 2) 1 nu := by
    simpa only [add_zero] using (hasDerivAt_id' nu).fun_add (hasDerivAt_const nu (1 / 2 : ℝ))
  have hSub : HasDerivAt (fun x : ℝ => x - 1 / 2) 1 nu := by
    simpa only [sub_zero] using (hasDerivAt_id' nu).fun_sub (hasDerivAt_const nu (1 / 2 : ℝ))
  have hQuot : HasDerivAt (fun x : ℝ => (x + 1 / 2) / (x - 1 / 2))
      ((1 * (nu - 1 / 2) - (nu + 1 / 2) * 1) / (nu - 1 / 2) ^ 2) nu :=
    hAdd.div hSub hMinus.ne'
  have hRatNe : (nu + 1 / 2) / (nu - 1 / 2) ≠ 0 := (div_pos hPlus hMinus).ne'
  have hLog : HasDerivAt (fun x : ℝ => Real.log ((x + 1 / 2) / (x - 1 / 2)))
      (((1 * (nu - 1 / 2) - (nu + 1 / 2) * 1) / (nu - 1 / 2) ^ 2) /
        ((nu + 1 / 2) / (nu - 1 / 2))) nu :=
    hQuot.log hRatNe
  have hDerivEq :
      ((1 * (nu - 1 / 2) - (nu + 1 / 2) * 1) / (nu - 1 / 2) ^ 2) /
        ((nu + 1 / 2) / (nu - 1 / 2)) =
      -(1 / ((nu + 1 / 2) * (nu - 1 / 2))) := by
    field_simp [hPlus.ne', hMinus.ne']
    ring
  rw [hDerivEq] at hLog
  exact hLog

private lemma bosonModularFrequency_strictAnti (a b : ℝ) (ha : 1 / 2 < a) (hab : a < b) :
    bosonModularFrequency b < bosonModularFrequency a := by
  unfold bosonModularFrequency
  have hb : 1 / 2 < b := lt_trans ha hab
  have haM : 0 < a - 1 / 2 := by linarith
  have hbM : 0 < b - 1 / 2 := by linarith
  have hbP : 0 < b + 1 / 2 := by linarith
  refine Real.log_lt_log (div_pos hbP hbM) ?_
  rw [div_lt_div_iff₀ hbM haM]
  nlinarith

private lemma bosonRelativeEntropy_nonneg_and_eq_iff (nu nu0 : ℝ)
    (hnu : 1 / 2 < nu) (hnu0 : 1 / 2 < nu0) :
    0 ≤ bosonRelativeEntropy nu nu0 ∧ (bosonRelativeEntropy nu nu0 = 0 ↔ nu = nu0) := by
  have hDerivF : ∀ x : ℝ, 1 / 2 < x →
      HasDerivAt (fun y => bosonRelativeEntropy y nu0)
        (bosonModularFrequency nu0 - bosonModularFrequency x) x := by
    intro x hx
    have hLin : HasDerivAt (fun y : ℝ => bosonModularFrequency nu0 * (y - nu0))
        (bosonModularFrequency nu0) x := by
      have hSub : HasDerivAt (fun y : ℝ => y - nu0) 1 x := by
        simpa only [sub_zero] using (hasDerivAt_id' x).fun_sub (hasDerivAt_const x nu0)
      simpa only [mul_one] using hSub.const_mul (bosonModularFrequency nu0)
    have hEnt : HasDerivAt (fun y : ℝ => bosonModeEntropy y - bosonModeEntropy nu0)
        (bosonModularFrequency x) x := by
      simpa only [sub_zero] using
        (hasDerivAt_bosonModeEntropy x hx).fun_sub (hasDerivAt_const x (bosonModeEntropy nu0))
    exact hLin.fun_sub hEnt
  have hZeroSelf : bosonRelativeEntropy nu0 nu0 = 0 := by
    unfold bosonRelativeEntropy
    ring
  have hStrictPos : ∀ hNe : nu ≠ nu0, 0 < bosonRelativeEntropy nu nu0 := by
    intro hNe
    rcases lt_or_gt_of_ne hNe with hLt | hGt
    · have hAnti : StrictAntiOn (fun y => bosonRelativeEntropy y nu0) (Set.Icc nu nu0) := by
        refine strictAntiOn_of_deriv_neg (convex_Icc nu nu0) ?_ ?_
        · intro x hx
          exact (hDerivF x (lt_of_lt_of_le hnu hx.1)).continuousAt.continuousWithinAt
        · intro x hx
          rw [interior_Icc] at hx
          rw [(hDerivF x (lt_trans hnu hx.1)).deriv]
          have hFreq := bosonModularFrequency_strictAnti x nu0 (lt_trans hnu hx.1) hx.2
          linarith
      have hRes := hAnti ⟨le_rfl, hLt.le⟩ ⟨hLt.le, le_rfl⟩ hLt
      dsimp only at hRes
      rwa [hZeroSelf] at hRes
    · have hMono : StrictMonoOn (fun y => bosonRelativeEntropy y nu0) (Set.Icc nu0 nu) := by
        refine strictMonoOn_of_deriv_pos (convex_Icc nu0 nu) ?_ ?_
        · intro x hx
          exact (hDerivF x (lt_of_lt_of_le hnu0 hx.1)).continuousAt.continuousWithinAt
        · intro x hx
          rw [interior_Icc] at hx
          rw [(hDerivF x (lt_trans hnu0 hx.1)).deriv]
          have hFreq := bosonModularFrequency_strictAnti nu0 x hnu0 hx.1
          linarith
      have hRes := hMono ⟨le_rfl, hGt.le⟩ ⟨hGt.le, le_rfl⟩ hGt
      dsimp only at hRes
      rwa [hZeroSelf] at hRes
  refine ⟨?_, ?_⟩
  · by_cases hEq : nu = nu0
    · rw [hEq, hZeroSelf]
    · exact (hStrictPos hEq).le
  · constructor
    · intro hZero
      by_contra hNe
      exact (hStrictPos hNe).ne' hZero
    · intro hEq
      rw [hEq, hZeroSelf]

private lemma boson_bose_einstein_inversion (nu : ℝ) (hnu : 1 / 2 < nu) :
    1 / (Real.exp (bosonModularFrequency nu) - 1) + 1 / 2 = nu := by
  unfold bosonModularFrequency
  have hPlus : 0 < nu + 1 / 2 := by linarith
  have hMinus : 0 < nu - 1 / 2 := by linarith
  have hNum : nu + 1 / 2 - (nu - 1 / 2) = 1 := by ring
  rw [Real.exp_log (div_pos hPlus hMinus), div_sub_one hMinus.ne', hNum, one_div_one_div]
  ring

private lemma complex_mul_star_re (z : ℂ) : (z * star z).re = Complex.normSq z := by
  change (z * starRingEnd ℂ z).re = Complex.normSq z
  rw [Complex.mul_re, Complex.conj_re, Complex.conj_im, Complex.normSq_apply]
  ring

private lemma complex_star_mul_re (z : ℂ) : (star z * z).re = Complex.normSq z := by
  change (starRingEnd ℂ z * z).re = Complex.normSq z
  rw [Complex.mul_re, Complex.conj_re, Complex.conj_im, Complex.normSq_apply]
  ring

private lemma complex_normSq_mul_ofReal (z : ℂ) (r : ℝ) :
    Complex.normSq (z * (r : ℂ)) = Complex.normSq z * r ^ 2 := by
  rw [Complex.normSq_apply, Complex.normSq_apply, Complex.mul_re, Complex.mul_im,
    Complex.ofReal_re, Complex.ofReal_im]
  ring

private lemma complex_mul_ofReal_mul_star_re (z : ℂ) (r : ℝ) :
    (z * (r : ℂ) * star z).re = Complex.normSq z * r := by
  change (z * (r : ℂ) * starRingEnd ℂ z).re = Complex.normSq z * r
  rw [Complex.mul_re, Complex.mul_re, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im,
    Complex.conj_re, Complex.conj_im, Complex.normSq_apply]
  ring

private lemma matrix_mul_conjTranspose_trace_re {n : ℕ} (M : Matrix (Fin n) (Fin n) ℂ) :
    ((M * Mᴴ).trace).re = ∑ a : Fin n, ∑ b : Fin n, Complex.normSq (M a b) := by
  simp only [Matrix.trace, Matrix.diag, Matrix.mul_apply, Matrix.conjTranspose_apply, Complex.re_sum]
  refine Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun b _ => ?_
  exact complex_mul_star_re (M a b)

private lemma unitary_overlap_doubly_stochastic {n : ℕ} (U : Matrix (Fin n) (Fin n) ℂ)
    (hULeft : Uᴴ * U = 1) (hURight : U * Uᴴ = 1) :
    (∀ i : Fin n, ∑ j : Fin n, Complex.normSq (U j i) = 1) ∧
    (∀ j : Fin n, ∑ i : Fin n, Complex.normSq (U j i) = 1) := by
  refine ⟨?_, ?_⟩
  · intro i
    have hEntry := congrArg (fun M : Matrix (Fin n) (Fin n) ℂ => (M i i).re) hULeft
    simp only [Matrix.mul_apply, Matrix.conjTranspose_apply, Matrix.one_apply_eq, Complex.one_re,
      Complex.re_sum] at hEntry
    calc
      (∑ j : Fin n, Complex.normSq (U j i))
          = ∑ j : Fin n, (star (U j i) * U j i).re := by
              refine Finset.sum_congr rfl fun j _ => (complex_star_mul_re (U j i)).symm
      _ = 1 := hEntry
  · intro j
    have hEntry := congrArg (fun M : Matrix (Fin n) (Fin n) ℂ => (M j j).re) hURight
    simp only [Matrix.mul_apply, Matrix.conjTranspose_apply, Matrix.one_apply_eq, Complex.one_re,
      Complex.re_sum] at hEntry
    calc
      (∑ i : Fin n, Complex.normSq (U j i))
          = ∑ i : Fin n, (U j i * star (U j i)).re := by
              refine Finset.sum_congr rfl fun i _ => (complex_mul_star_re (U j i)).symm
      _ = 1 := hEntry

private lemma matrix_fermion_klein_relative_entropy_pinsker_and_uniqueness {n : ℕ}
    (U : Matrix (Fin n) (Fin n) ℂ) (p q : Fin n → ℝ)
    (hULeft : Uᴴ * U = 1) (hURight : U * Uᴴ = 1)
    (hp : ∀ i : Fin n, 0 < p i ∧ p i < 1)
    (hq : ∀ j : Fin n, 0 < q j ∧ q j < 1) :
    (∀ i : Fin n, ∑ j : Fin n, Complex.normSq (U j i) = 1) ∧
    (∀ j : Fin n, ∑ i : Fin n, Complex.normSq (U j i) = 1) ∧
    (Matrix.trace (diagonalModularMatrix q *
        (unitaryCorrelationMatrix U p - diagonalCorrelationMatrix q))).re -
      (fermionTotalEntropy p - fermionTotalEntropy q) =
      ∑ i : Fin n, ∑ j : Fin n, Complex.normSq (U j i) * binaryRelativeEntropy (p i) (q j) ∧
    2 * (∑ i : Fin n, ∑ j : Fin n, Complex.normSq (U j i) * (p i - q j) ^ 2) ≤
      (Matrix.trace (diagonalModularMatrix q *
          (unitaryCorrelationMatrix U p - diagonalCorrelationMatrix q))).re -
        (fermionTotalEntropy p - fermionTotalEntropy q) ∧
    (∑ i : Fin n, ∑ j : Fin n, Complex.normSq (U j i) * (p i - q j) ^ 2) =
      ∑ a : Fin n, ∑ b : Fin n,
        Complex.normSq ((unitaryCorrelationMatrix U p - diagonalCorrelationMatrix q) a b) ∧
    0 ≤ (Matrix.trace (diagonalModularMatrix q *
        (unitaryCorrelationMatrix U p - diagonalCorrelationMatrix q))).re -
      (fermionTotalEntropy p - fermionTotalEntropy q) ∧
    (((Matrix.trace (diagonalModularMatrix q *
        (unitaryCorrelationMatrix U p - diagonalCorrelationMatrix q))).re -
      (fermionTotalEntropy p - fermionTotalEntropy q) = 0) ↔
      unitaryCorrelationMatrix U p = diagonalCorrelationMatrix q) := by
  obtain ⟨hColSum, hRowSum⟩ := unitary_overlap_doubly_stochastic U hULeft hURight
  have hDiagRho : ∀ j : Fin n,
      (unitaryCorrelationMatrix U p j j).re = ∑ i : Fin n, Complex.normSq (U j i) * p i := by
    intro j
    unfold unitaryCorrelationMatrix
    rw [Matrix.mul_apply]
    simp only [Matrix.mul_diagonal, Matrix.conjTranspose_apply, Complex.re_sum]
    refine Finset.sum_congr rfl fun i _ => complex_mul_ofReal_mul_star_re (U j i) (p i)
  have hTrace :
      (Matrix.trace (diagonalModularMatrix q *
        (unitaryCorrelationMatrix U p - diagonalCorrelationMatrix q))).re =
      ∑ i : Fin n, ∑ j : Fin n,
        Complex.normSq (U j i) * (fermionModularEigenvalue (q j) * (p i - q j)) := by
    have hDiagStep :
        (Matrix.trace (diagonalModularMatrix q *
          (unitaryCorrelationMatrix U p - diagonalCorrelationMatrix q))).re =
        ∑ j : Fin n, fermionModularEigenvalue (q j) *
          ((∑ i : Fin n, Complex.normSq (U j i) * p i) - q j) := by
      simp only [Matrix.trace, Matrix.diag, diagonalModularMatrix, Matrix.diagonal_mul,
        Matrix.sub_apply, diagonalCorrelationMatrix, Matrix.diagonal_apply_eq, Complex.re_sum]
      refine Finset.sum_congr rfl fun j _ => ?_
      rw [Complex.mul_re, Complex.ofReal_re, Complex.ofReal_im, zero_mul, sub_zero,
        Complex.sub_re, Complex.ofReal_re, hDiagRho j]
    rw [hDiagStep]
    have hRowRewrite :
        (∑ j : Fin n, fermionModularEigenvalue (q j) *
          ((∑ i : Fin n, Complex.normSq (U j i) * p i) - q j)) =
        ∑ j : Fin n, ∑ i : Fin n,
          Complex.normSq (U j i) * (fermionModularEigenvalue (q j) * (p i - q j)) := by
      refine Finset.sum_congr rfl fun j _ => ?_
      have hSub : (∑ i : Fin n, Complex.normSq (U j i) * p i) - q j =
          ∑ i : Fin n, Complex.normSq (U j i) * (p i - q j) := by
        have hQ : q j = ∑ i : Fin n, Complex.normSq (U j i) * q j := by
          rw [← Finset.sum_mul, hRowSum j, one_mul]
        calc
          (∑ i : Fin n, Complex.normSq (U j i) * p i) - q j
              = (∑ i : Fin n, Complex.normSq (U j i) * p i) -
                  ∑ i : Fin n, Complex.normSq (U j i) * q j := by rw [← hQ]
          _ = ∑ i : Fin n, Complex.normSq (U j i) * (p i - q j) := by
                rw [← Finset.sum_sub_distrib]
                refine Finset.sum_congr rfl fun i _ => by ring
      rw [hSub, Finset.mul_sum]
      refine Finset.sum_congr rfl fun i _ => by ring
    rw [hRowRewrite, Finset.sum_comm]
  have hEntP : fermionTotalEntropy p =
      ∑ i : Fin n, ∑ j : Fin n, Complex.normSq (U j i) * fermionModeEntropy (p i) := by
    unfold fermionTotalEntropy
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [← Finset.sum_mul, hColSum i, one_mul]
  have hEntQ : fermionTotalEntropy q =
      ∑ i : Fin n, ∑ j : Fin n, Complex.normSq (U j i) * fermionModeEntropy (q j) := by
    unfold fermionTotalEntropy
    have hQ : (∑ j : Fin n, fermionModeEntropy (q j)) =
        ∑ j : Fin n, ∑ i : Fin n, Complex.normSq (U j i) * fermionModeEntropy (q j) := by
      refine Finset.sum_congr rfl fun j _ => ?_
      rw [← Finset.sum_mul, hRowSum j, one_mul]
    rw [hQ, Finset.sum_comm]
  have hExact :
      (Matrix.trace (diagonalModularMatrix q *
        (unitaryCorrelationMatrix U p - diagonalCorrelationMatrix q))).re -
      (fermionTotalEntropy p - fermionTotalEntropy q) =
      ∑ i : Fin n, ∑ j : Fin n, Complex.normSq (U j i) * binaryRelativeEntropy (p i) (q j) := by
    rw [hTrace, hEntP, hEntQ]
    simp_rw [← Finset.sum_sub_distrib]
    refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
    rw [binaryRelativeEntropy_eq_thermo (p i) (q j) (hp i).1 (hp i).2 (hq j).1 (hq j).2]
    ring
  have hPinsker :
      2 * (∑ i : Fin n, ∑ j : Fin n, Complex.normSq (U j i) * (p i - q j) ^ 2) ≤
      (Matrix.trace (diagonalModularMatrix q *
        (unitaryCorrelationMatrix U p - diagonalCorrelationMatrix q))).re -
      (fermionTotalEntropy p - fermionTotalEntropy q) := by
    rw [hExact, Finset.mul_sum]
    refine Finset.sum_le_sum fun i _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_le_sum fun j _ => ?_
    have hPt := (binaryRelativeEntropy_pinsker_and_positivity (p i) (q j)
      (hp i).1 (hp i).2 (hq j).1 (hq j).2).1
    have hNorm : 0 ≤ Complex.normSq (U j i) := Complex.normSq_nonneg (U j i)
    nlinarith
  have hFrob :
      (∑ i : Fin n, ∑ j : Fin n, Complex.normSq (U j i) * (p i - q j) ^ 2) =
      ∑ a : Fin n, ∑ b : Fin n,
        Complex.normSq ((unitaryCorrelationMatrix U p - diagonalCorrelationMatrix q) a b) := by
    set Dp : Matrix (Fin n) (Fin n) ℂ := Matrix.diagonal (fun i => (p i : ℂ))
    set Dq : Matrix (Fin n) (Fin n) ℂ := Matrix.diagonal (fun j => (q j : ℂ))
    set M : Matrix (Fin n) (Fin n) ℂ := unitaryCorrelationMatrix U p - diagonalCorrelationMatrix q
    set A : Matrix (Fin n) (Fin n) ℂ := U * Dp - Dq * U
    have hMFactor : M = A * Uᴴ := by
      change U * Dp * Uᴴ - Dq = (U * Dp - Dq * U) * Uᴴ
      rw [Matrix.sub_mul, Matrix.mul_assoc Dq U Uᴴ, hURight, Matrix.mul_one]
    have hMMH : M * Mᴴ = A * Aᴴ := by
      rw [hMFactor, Matrix.conjTranspose_mul, Matrix.conjTranspose_conjTranspose]
      calc
        A * Uᴴ * (U * Aᴴ) = A * (Uᴴ * U) * Aᴴ := by simp only [Matrix.mul_assoc]
        _ = A * 1 * Aᴴ := by rw [hULeft]
        _ = A * Aᴴ := by rw [Matrix.mul_one]
    have hTraceEq :
        ∑ a : Fin n, ∑ b : Fin n, Complex.normSq (M a b) =
        ∑ j : Fin n, ∑ i : Fin n, Complex.normSq (A j i) := by
      rw [← matrix_mul_conjTranspose_trace_re M, hMMH, matrix_mul_conjTranspose_trace_re A]
    have hEntry : ∀ j i : Fin n, Complex.normSq (A j i) = Complex.normSq (U j i) * (p i - q j) ^ 2 := by
      intro j i
      have hAji : A j i = U j i * ((p i - q j : ℝ) : ℂ) := by
        simp only [A, Dp, Dq, Matrix.sub_apply, Matrix.mul_diagonal, Matrix.diagonal_mul,
          Complex.ofReal_sub]
        ring
      rw [hAji, complex_normSq_mul_ofReal]
    rw [hTraceEq]
    conv_rhs => rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => (hEntry j i).symm
  have hNonneg :
      0 ≤ (Matrix.trace (diagonalModularMatrix q *
        (unitaryCorrelationMatrix U p - diagonalCorrelationMatrix q))).re -
      (fermionTotalEntropy p - fermionTotalEntropy q) := by
    have hSqNonneg : 0 ≤ ∑ i : Fin n, ∑ j : Fin n, Complex.normSq (U j i) * (p i - q j) ^ 2 :=
      Finset.sum_nonneg fun i _ => Finset.sum_nonneg fun j _ =>
        mul_nonneg (Complex.normSq_nonneg (U j i)) (sq_nonneg _)
    linarith
  have hUniq :
      ((Matrix.trace (diagonalModularMatrix q *
        (unitaryCorrelationMatrix U p - diagonalCorrelationMatrix q))).re -
      (fermionTotalEntropy p - fermionTotalEntropy q) = 0) ↔
      unitaryCorrelationMatrix U p = diagonalCorrelationMatrix q := by
    constructor
    · intro hZero
      have hFrobNonneg : 0 ≤ ∑ a : Fin n, ∑ b : Fin n,
          Complex.normSq ((unitaryCorrelationMatrix U p - diagonalCorrelationMatrix q) a b) :=
        Finset.sum_nonneg fun a _ => Finset.sum_nonneg fun b _ => Complex.normSq_nonneg _
      have hFrobZero : ∑ a : Fin n, ∑ b : Fin n,
          Complex.normSq ((unitaryCorrelationMatrix U p - diagonalCorrelationMatrix q) a b) = 0 := by
        linarith
      have hOuter := (Finset.sum_eq_zero_iff_of_nonneg (fun a _ =>
        Finset.sum_nonneg fun b _ => Complex.normSq_nonneg _)).mp hFrobZero
      ext a b
      have hInner := (Finset.sum_eq_zero_iff_of_nonneg (fun b _ =>
        Complex.normSq_nonneg _)).mp (hOuter a (Finset.mem_univ a))
      have hEntryZero :
          (unitaryCorrelationMatrix U p - diagonalCorrelationMatrix q) a b = 0 :=
        Complex.normSq_eq_zero.mp (hInner b (Finset.mem_univ b))
      exact sub_eq_zero.mp hEntryZero
    · intro hEq
      have hSumSqZero :
          ∑ i : Fin n, ∑ j : Fin n, Complex.normSq (U j i) * (p i - q j) ^ 2 = 0 := by
        rw [hFrob, hEq, sub_self]
        refine Finset.sum_eq_zero fun a _ => Finset.sum_eq_zero fun b _ => ?_
        simp only [Matrix.zero_apply, Complex.normSq_zero]
      have hOuter := (Finset.sum_eq_zero_iff_of_nonneg (fun i _ =>
        Finset.sum_nonneg fun j _ =>
          mul_nonneg (Complex.normSq_nonneg (U j i)) (sq_nonneg _))).mp hSumSqZero
      rw [hExact]
      refine Finset.sum_eq_zero fun i _ => Finset.sum_eq_zero fun j _ => ?_
      have hInner := (Finset.sum_eq_zero_iff_of_nonneg (fun j _ =>
        mul_nonneg (Complex.normSq_nonneg (U j i)) (sq_nonneg _))).mp
        (hOuter i (Finset.mem_univ i))
      have hProdZero := hInner j (Finset.mem_univ j)
      rcases mul_eq_zero.mp hProdZero with hNormZero | hDiffSqZero
      · rw [hNormZero, zero_mul]
      · have hPQ : p i = q j := sub_eq_zero.mp (sq_eq_zero_iff.mp hDiffSqZero)
        have hKLZero : binaryRelativeEntropy (p i) (q j) = 0 :=
          ((binaryRelativeEntropy_pinsker_and_positivity (p i) (q j)
            (hp i).1 (hp i).2 (hq j).1 (hq j).2).2.2).mpr hPQ
        rw [hKLZero, mul_zero]
  exact ⟨hColSum, hRowSum, hExact, hPinsker, hFrob, hNonneg, hUniq⟩

/-- **Headline Theorem 2:** Exact finite-dimensional Gaussian fermionic and bosonic modular
    first laws via Mathlib `HasDerivAt`, Fermi-Dirac and Bose-Einstein inversions, strict
    second-derivative concavity of mode entropy, diagonal and non-commutative unitary-overlap
    matrix Klein relative entropy (`S(rho || sigma) = Re Tr(H_sigma (C_rho - C_sigma)) - (S_EE(p) - S_EE(q))`)
    with doubly-stochastic overlap weights `|U_{ji}|^2`, exact Frobenius-norm Pinsker lower bound
    `2 ||C_rho - C_sigma||_F^2 <= S(rho || sigma)` and uniqueness `S(rho || sigma) = 0 <-> C_rho = C_sigma`,
    plus exact bosonic symplectic modular derivative and relative entropy positivity on `(1/2, infty)`. -/
theorem thm_gaussian_fermion_modular_first_law_and_klein_relative_entropy_positivity :
    (∀ x : ℝ, 0 < x → x < 1 →
      1 / (Real.exp (fermionModularEigenvalue x) + 1) = x ∧
      HasDerivAt fermionModeEntropy (fermionModularEigenvalue x) x ∧
      HasDerivAt fermionModularEigenvalue (-(1 / (x * (1 - x)))) x ∧
      -(1 / (x * (1 - x))) < 0) ∧
    (∀ (n : ℕ) (lam : ℝ → Fin n → ℝ) (vel : Fin n → ℝ) (t0 : ℝ),
      (∀ k : Fin n, 0 < lam t0 k ∧ lam t0 k < 1) →
      (∀ k : Fin n, HasDerivAt (fun t => lam t k) (vel k) t0) →
      HasDerivAt (fun t => fermionTotalEntropy (lam t))
        (∑ k : Fin n, fermionModularEigenvalue (lam t0 k) * vel k) t0) ∧
    (∀ p q : ℝ, 0 < p → p < 1 → 0 < q → q < 1 →
      binaryRelativeEntropy p q =
        fermionModularEigenvalue q * (p - q) - (fermionModeEntropy p - fermionModeEntropy q) ∧
      HasDerivAt (fun x => binaryRelativeEntropy x q)
        (fermionModularEigenvalue q - fermionModularEigenvalue p) p ∧
      2 * (p - q) ^ 2 ≤ binaryRelativeEntropy p q ∧
      0 ≤ binaryRelativeEntropy p q ∧
      (binaryRelativeEntropy p q = 0 ↔ p = q)) ∧
    (∀ (n : ℕ) (p q : Fin n → ℝ),
      (∀ k : Fin n, 0 < p k ∧ p k < 1) →
      (∀ k : Fin n, 0 < q k ∧ q k < 1) →
      fermionRelativeEntropy p q =
        (fermionModularExpectation p q - fermionModularExpectation q q) -
          (fermionTotalEntropy p - fermionTotalEntropy q) ∧
      (∑ k : Fin n, 2 * (p k - q k) ^ 2) ≤ fermionRelativeEntropy p q ∧
      0 ≤ fermionRelativeEntropy p q ∧
      (fermionRelativeEntropy p q = 0 ↔ p = q)) ∧
    (∀ (n : ℕ) (U : Matrix (Fin n) (Fin n) ℂ) (p q : Fin n → ℝ),
      Uᴴ * U = 1 → U * Uᴴ = 1 →
      (∀ i : Fin n, 0 < p i ∧ p i < 1) →
      (∀ j : Fin n, 0 < q j ∧ q j < 1) →
      (∀ i : Fin n, ∑ j : Fin n, Complex.normSq (U j i) = 1) ∧
      (∀ j : Fin n, ∑ i : Fin n, Complex.normSq (U j i) = 1) ∧
      (Matrix.trace (diagonalModularMatrix q *
          (unitaryCorrelationMatrix U p - diagonalCorrelationMatrix q))).re -
        (fermionTotalEntropy p - fermionTotalEntropy q) =
        ∑ i : Fin n, ∑ j : Fin n, Complex.normSq (U j i) * binaryRelativeEntropy (p i) (q j) ∧
      2 * (∑ i : Fin n, ∑ j : Fin n, Complex.normSq (U j i) * (p i - q j) ^ 2) ≤
        (Matrix.trace (diagonalModularMatrix q *
            (unitaryCorrelationMatrix U p - diagonalCorrelationMatrix q))).re -
          (fermionTotalEntropy p - fermionTotalEntropy q) ∧
      (∑ i : Fin n, ∑ j : Fin n, Complex.normSq (U j i) * (p i - q j) ^ 2) =
        ∑ a : Fin n, ∑ b : Fin n,
          Complex.normSq ((unitaryCorrelationMatrix U p - diagonalCorrelationMatrix q) a b) ∧
      0 ≤ (Matrix.trace (diagonalModularMatrix q *
          (unitaryCorrelationMatrix U p - diagonalCorrelationMatrix q))).re -
        (fermionTotalEntropy p - fermionTotalEntropy q) ∧
      (((Matrix.trace (diagonalModularMatrix q *
          (unitaryCorrelationMatrix U p - diagonalCorrelationMatrix q))).re -
        (fermionTotalEntropy p - fermionTotalEntropy q) = 0) ↔
        unitaryCorrelationMatrix U p = diagonalCorrelationMatrix q)) ∧
    (∀ nu : ℝ, 1 / 2 < nu →
      1 / (Real.exp (bosonModularFrequency nu) - 1) + 1 / 2 = nu ∧
      HasDerivAt bosonModeEntropy (bosonModularFrequency nu) nu ∧
      HasDerivAt bosonModularFrequency (-(1 / ((nu + 1 / 2) * (nu - 1 / 2)))) nu ∧
      -(1 / ((nu + 1 / 2) * (nu - 1 / 2))) < 0) ∧
    (∀ nu nu0 : ℝ, 1 / 2 < nu → 1 / 2 < nu0 →
      0 ≤ bosonRelativeEntropy nu nu0 ∧ (bosonRelativeEntropy nu nu0 = 0 ↔ nu = nu0)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro x hx0 hx1
    have hNeg : -(1 / (x * (1 - x))) < 0 := by
      have hDen : 0 < x * (1 - x) := mul_pos hx0 (sub_pos.mpr hx1)
      linarith [one_div_pos.mpr hDen]
    exact ⟨fermion_fermi_dirac_inversion x hx0 hx1,
      hasDerivAt_fermionModeEntropy x hx0 hx1,
      hasDerivAt_fermionModularEigenvalue x hx0 hx1, hNeg⟩
  · intro n lam vel t0 hRange hDeriv
    exact fermion_first_law_curve lam vel t0 hRange hDeriv
  · intro p q hp0 hp1 hq0 hq1
    obtain ⟨hPinsker, hNonneg, hIff⟩ :=
      binaryRelativeEntropy_pinsker_and_positivity p q hp0 hp1 hq0 hq1
    exact ⟨binaryRelativeEntropy_eq_thermo p q hp0 hp1 hq0 hq1,
      hasDerivAt_binaryRelativeEntropy_left p q hp0 hp1 hq0 hq1,
      hPinsker, hNonneg, hIff⟩
  · intro n p q hp hq
    have hThermo : fermionRelativeEntropy p q =
        (fermionModularExpectation p q - fermionModularExpectation q q) -
          (fermionTotalEntropy p - fermionTotalEntropy q) := by
      unfold fermionRelativeEntropy fermionModularExpectation fermionTotalEntropy
      have hCon : (∑ k : Fin n, binaryRelativeEntropy (p k) (q k)) =
          ∑ k : Fin n, (fermionModularEigenvalue (q k) * (p k - q k) -
            (fermionModeEntropy (p k) - fermionModeEntropy (q k))) := by
        refine Finset.sum_congr rfl fun k _ =>
          binaryRelativeEntropy_eq_thermo (p k) (q k) (hp k).1 (hp k).2 (hq k).1 (hq k).2
      rw [hCon, Finset.sum_sub_distrib, Finset.sum_sub_distrib]
      have hModDiff :
          (∑ k : Fin n, fermionModularEigenvalue (q k) * (p k - q k)) =
          (∑ k : Fin n, fermionModularEigenvalue (q k) * p k) -
          (∑ k : Fin n, fermionModularEigenvalue (q k) * q k) := by
        rw [← Finset.sum_sub_distrib]
        refine Finset.sum_congr rfl fun k _ => by ring
      rw [hModDiff]
    have hPinskerSum : (∑ k : Fin n, 2 * (p k - q k) ^ 2) ≤ fermionRelativeEntropy p q := by
      unfold fermionRelativeEntropy
      exact Finset.sum_le_sum fun k _ =>
        (binaryRelativeEntropy_pinsker_and_positivity (p k) (q k)
          (hp k).1 (hp k).2 (hq k).1 (hq k).2).1
    have hTermNonneg : ∀ k : Fin n, 0 ≤ binaryRelativeEntropy (p k) (q k) := fun k =>
      (binaryRelativeEntropy_pinsker_and_positivity (p k) (q k)
        (hp k).1 (hp k).2 (hq k).1 (hq k).2).2.1
    have hSumNonneg : 0 ≤ fermionRelativeEntropy p q :=
      Finset.sum_nonneg fun k _ => hTermNonneg k
    have hIff : fermionRelativeEntropy p q = 0 ↔ p = q := by
      constructor
      · intro hZero
        have hEach := (Finset.sum_eq_zero_iff_of_nonneg (fun k _ => hTermNonneg k)).mp hZero
        ext k
        exact ((binaryRelativeEntropy_pinsker_and_positivity (p k) (q k)
          (hp k).1 (hp k).2 (hq k).1 (hq k).2).2.2).mp (hEach k (Finset.mem_univ k))
      · rintro rfl
        unfold fermionRelativeEntropy
        exact Finset.sum_eq_zero fun k _ =>
          ((binaryRelativeEntropy_pinsker_and_positivity (p k) (p k)
            (hp k).1 (hp k).2 (hp k).1 (hp k).2).2.2).mpr rfl
    exact ⟨hThermo, hPinskerSum, hSumNonneg, hIff⟩
  · intro n U p q hULeft hURight hp hq
    exact matrix_fermion_klein_relative_entropy_pinsker_and_uniqueness U p q hULeft hURight hp hq
  · intro nu hnu
    have hNeg : -(1 / ((nu + 1 / 2) * (nu - 1 / 2))) < 0 := by
      have hDen : 0 < (nu + 1 / 2) * (nu - 1 / 2) := mul_pos (by linarith) (by linarith)
      linarith [one_div_pos.mpr hDen]
    exact ⟨boson_bose_einstein_inversion nu hnu, hasDerivAt_bosonModeEntropy nu hnu,
      hasDerivAt_bosonModularFrequency nu hnu, hNeg⟩
  · intro nu nu0 hnu hnu0
    exact bosonRelativeEntropy_nonneg_and_eq_iff nu nu0 hnu hnu0

/-! ## Section 3: Unitary Page/Schmidt Symmetry, General Petz CPTP Recovery, and `{3, 4, 3, 4}` Bath -/

/-- Discrete Shannon / von Neumann entropy `S(p) = - sum_i p_i log p_i` (with `0 log 0 = 0`). -/
def shannonEntropy {m : ℕ} (p : Fin m → ℝ) : ℝ :=
  ∑ i : Fin m, -(p i * Real.log (p i))

/-- Embed a Schmidt probability vector `p : Fin r -> R` into `Fin d` (`r <= d`) by zero padding. -/
def padSchmidt {r : ℕ} (d : ℕ) (p : Fin r → ℝ) : Fin d → ℝ :=
  fun i => if h : i.val < r then p ⟨i.val, h⟩ else 0

/-- Idealized unitary Page-curve tent `min(t, N - t) * log d`. -/
def pageTentEntropy (totalSteps emittedSteps : ℕ) (localDim : ℝ) : ℝ :=
  ((min emittedSteps (totalSteps - emittedSteps) : ℕ) : ℝ) * Real.log localDim

/-- Monotonic non-unitary Hawking thermal entropy growth `t * log d`. -/
def hawkingLinearEntropy (emittedSteps : ℕ) (localDim : ℝ) : ℝ :=
  (emittedSteps : ℝ) * Real.log localDim

/-- Quantum mutual information `I(M : R) = S(M) + S(R) - S(MR)`. -/
def quantumMutualInfo (sM sR sMR : ℝ) : ℝ :=
  sM + sR - sMR

/-- General finite-dimensional Petz recovery Kraus operator `K_k = sigma^(1/2) E_k^H tau^(-1/2)`. -/
def petzKraus {dIn dOut m : ℕ}
    (sigmaHalf : Matrix (Fin dIn) (Fin dIn) ℂ)
    (channelKraus : Fin m → Matrix (Fin dOut) (Fin dIn) ℂ)
    (tauInvHalf : Matrix (Fin dOut) (Fin dOut) ℂ)
    (k : Fin m) : Matrix (Fin dIn) (Fin dOut) ℂ :=
  sigmaHalf * (channelKraus k)ᴴ * tauInvHalf

/-- General finite-dimensional Petz recovery channel `R_sigma(Y) = sum_k K_k Y K_k^H`. -/
def petzRecoveryChannel {dIn dOut m : ℕ}
    (sigmaHalf : Matrix (Fin dIn) (Fin dIn) ℂ)
    (channelKraus : Fin m → Matrix (Fin dOut) (Fin dIn) ℂ)
    (tauInvHalf : Matrix (Fin dOut) (Fin dOut) ℂ)
    (Y : Matrix (Fin dOut) (Fin dOut) ℂ) : Matrix (Fin dIn) (Fin dIn) ℂ :=
  ∑ k : Fin m, petzKraus sigmaHalf channelKraus tauInvHalf k * Y *
    (petzKraus sigmaHalf channelKraus tauInvHalf k)ᴴ

/-- Exact `{3, 4, 3, 4}` Steinberg shell-size sequence `s_0 = 1, s_1 = 24, s_2 = 456, s_3 = 8376`,
    `s_{n+4} = 21 s_{n+3} - 51 s_{n+2} + 23 s_{n+1}` over `ℤ`. -/
def steinbergShell : ℕ → ℤ
  | 0 => 1
  | 1 => 24
  | 2 => 456
  | 3 => 8376
  | n + 4 => 21 * steinbergShell (n + 3) - 51 * steinbergShell (n + 2) + 23 * steinbergShell (n + 1)

/-- Exact `{3, 4, 3, 4}` bipartite shell-to-shell edge counts `e_0 = 24, e_{n+1} = 24 s_{n+1} - e_n`. -/
def steinbergEdge : ℕ → ℤ
  | 0 => 24
  | n + 1 => 24 * steinbergShell (n + 1) - steinbergEdge n

/-- Explicit 4-orbit sizes `(1, 24, 96, 360)` of the `481`-vertex `{3, 4, 3, 4}` shell-2 ball. -/
def bathOrbitSize (orbit : Fin 4) : ℝ :=
  match orbit.val with
  | 0 => 1
  | 1 => 24
  | 2 => 96
  | _ => 360

/-- Diagonal orbit-size matrix `D_orb = diag(1, 24, 96, 360)`. -/
def bathOrbitDiag : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.diagonal bathOrbitSize

/-- Square-root orbit-size matrix `D_orb^(1/2)`. -/
def bathOrbitSqrtDiag : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.diagonal (fun i => Real.sqrt (bathOrbitSize i))

/-- Inverse square-root orbit-size matrix `D_orb^(-1/2)`. -/
def bathOrbitInvSqrtDiag : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.diagonal (fun i => (Real.sqrt (bathOrbitSize i))⁻¹)

/-- Exact `4 x 4` equitable quotient matrix `Q_4` of the `481`-vertex `{3, 4, 3, 4}` shell-2 ball
    over the 4 orbits `(S_0, S_1, S_{2, shared}, S_{2, leaf})`. -/
def bathQuotientQ4 : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 1 => 24
    | 1, 0 => 1
    | 1, 2 => 8
    | 1, 3 => 15
    | 2, 1 => 2
    | 3, 1 => 1
    | _, _ => 0

/-- Exact symmetrized equitable coupling matrix `S_4 = D_orb^(1/2) Q_4 D_orb^(-1/2)`. -/
def bathSymmetrizedS4 : Matrix (Fin 4) (Fin 4) ℝ :=
  bathOrbitSqrtDiag * bathQuotientQ4 * bathOrbitInvSqrtDiag

/-- Uniform-shell lumped coupling `552 / sqrt(24 * 456)` between shells 1 and 2. -/
def uniformShell12Coupling : ℝ :=
  (552 : ℝ) / Real.sqrt (24 * 456)

/-- Exact 4-cycle loop enhancement ratio `sqrt(S_4(1, 2)^2 + S_4(1, 3)^2) / (552 / sqrt(24 * 456))`. -/
def fourCycleEnhancementRatio : ℝ :=
  Real.sqrt ((bathSymmetrizedS4 1 2) ^ 2 + (bathSymmetrizedS4 1 3) ^ 2) / uniformShell12Coupling

private lemma bipartite_reduced_density_pow_trace {dA dB : ℕ}
    (psi : Matrix (Fin dA) (Fin dB) ℂ) :
    ∀ k : ℕ, 1 ≤ k → ((psi * psiᴴ) ^ k).trace = ((psiᴴ * psi) ^ k).trace := by
  have hAux : ∀ n : ℕ, (psi * psiᴴ) ^ (n + 1) = psi * ((psiᴴ * psi) ^ n * psiᴴ) := by
    intro n
    induction n with
    | zero =>
      simp only [zero_add, pow_zero, pow_one, Matrix.one_mul]
    | succ m ih =>
      calc
        (psi * psiᴴ) ^ (m + 2) = (psi * psiᴴ) ^ (m + 1) * (psi * psiᴴ) := pow_succ _ (m + 1)
        _ = (psi * ((psiᴴ * psi) ^ m * psiᴴ)) * (psi * psiᴴ) := by rw [ih]
        _ = psi * (((psiᴴ * psi) ^ m * (psiᴴ * psi)) * psiᴴ) := by
              simp only [Matrix.mul_assoc]
        _ = psi * ((psiᴴ * psi) ^ (m + 1) * psiᴴ) := by rw [← pow_succ]
  intro k hk
  rcases Nat.exists_eq_add_of_le' hk with ⟨n, rfl⟩
  rw [hAux n, Matrix.trace_mul_comm]
  have hAssoc : ((psiᴴ * psi) ^ n * psiᴴ) * psi = (psiᴴ * psi) ^ (n + 1) := by
    rw [Matrix.mul_assoc, ← pow_succ]
  rw [hAssoc]

private lemma shannonEntropy_padSchmidt {r d : ℕ} (h : r ≤ d) (p : Fin r → ℝ) :
    shannonEntropy (padSchmidt d p) = shannonEntropy p := by
  unfold shannonEntropy padSchmidt
  have hLhs : (∑ i : Fin d, -((if hi : i.val < r then p ⟨i.val, hi⟩ else 0) *
      Real.log (if hi : i.val < r then p ⟨i.val, hi⟩ else 0))) =
      ∑ i : Fin d, if hi : i.val < r then -(p ⟨i.val, hi⟩ * Real.log (p ⟨i.val, hi⟩)) else 0 := by
    refine Finset.sum_congr rfl fun i _ => ?_
    split_ifs
    · rfl
    · simp only [zero_mul, neg_zero]
  have hFilter : (∑ i : Fin d,
      if hi : i.val < r then -(p ⟨i.val, hi⟩ * Real.log (p ⟨i.val, hi⟩)) else 0) =
      ∑ i ∈ Finset.univ.filter (fun i : Fin d => i.val < r),
        if hi : i.val < r then -(p ⟨i.val, hi⟩ * Real.log (p ⟨i.val, hi⟩)) else 0 := by
    symm
    refine Finset.sum_subset (Finset.filter_subset _ _) fun i _ hi => ?_
    simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hi
    simp only [hi, dite_false]
  rw [hLhs, hFilter]
  symm
  refine Finset.sum_nbij (fun j : Fin r => (⟨j.val, lt_of_lt_of_le j.isLt h⟩ : Fin d)) ?_ ?_ ?_ ?_
  · intro j _
    simp only [Finset.mem_filter, Finset.mem_univ, true_and, j.isLt]
  · intro j1 _ j2 _ hEq
    dsimp only at hEq
    exact Fin.ext (congrArg (Fin.val : Fin d → ℕ) hEq)
  · intro i hi
    simp only [Finset.mem_coe, Finset.mem_filter, Finset.mem_univ, true_and] at hi
    exact ⟨⟨i.val, hi⟩, Finset.mem_coe.mpr (Finset.mem_univ _), Fin.ext rfl⟩
  · intro j _
    dsimp only
    simp only [j.isLt, dite_true, Fin.eta]

private lemma shannonEntropy_bounds {r : ℕ} (hr : 1 ≤ r) (p : Fin r → ℝ)
    (hp : ∀ i : Fin r, 0 ≤ p i) (hSum : ∑ i : Fin r, p i = 1) :
    0 ≤ shannonEntropy p ∧ shannonEntropy p ≤ Real.log r := by
  have hrPos : (0 : ℝ) < (r : ℝ) := Nat.cast_pos.mpr hr
  have hLeOne : ∀ i : Fin r, p i ≤ 1 := by
    intro i
    have hSingle : p i ≤ ∑ j : Fin r, p j :=
      Finset.single_le_sum (fun j _ => hp j) (Finset.mem_univ i)
    linarith
  have hNonneg : 0 ≤ shannonEntropy p := by
    unfold shannonEntropy
    refine Finset.sum_nonneg fun i _ => ?_
    rcases eq_or_lt_of_le (hp i) with h0 | hPos
    · rw [← h0, zero_mul, neg_zero]
    · have hLogNonpos : Real.log (p i) ≤ 0 := Real.log_nonpos (hp i) (hLeOne i)
      nlinarith
  have hTermLe : ∀ i : Fin r,
      -(p i * Real.log (p i)) - p i * Real.log (r : ℝ) ≤ (1 : ℝ) / (r : ℝ) - p i := by
    intro i
    rcases eq_or_lt_of_le (hp i) with h0 | hPos
    · rw [← h0]
      simp only [zero_mul, neg_zero, sub_zero]
      positivity
    · have hArgPos : 0 < 1 / ((r : ℝ) * p i) := div_pos one_pos (mul_pos hrPos hPos)
      have hLogLe := Real.log_le_sub_one_of_pos hArgPos
      have hLogEq : Real.log (1 / ((r : ℝ) * p i)) = -Real.log (p i) - Real.log (r : ℝ) := by
        rw [one_div, Real.log_inv, Real.log_mul hrPos.ne' hPos.ne']
        ring
      rw [hLogEq] at hLogLe
      have hMul := mul_le_mul_of_nonneg_left hLogLe hPos.le
      have hRhs : p i * (1 / ((r : ℝ) * p i) - 1) = (1 : ℝ) / (r : ℝ) - p i := by
        field_simp [hrPos.ne', hPos.ne']
      rw [hRhs] at hMul
      linarith
  have hUpper : shannonEntropy p ≤ Real.log (r : ℝ) := by
    have hSumLe := Finset.sum_le_sum fun i (_ : i ∈ Finset.univ) => hTermLe i
    rw [Finset.sum_sub_distrib, Finset.sum_sub_distrib] at hSumLe
    have hL1 : (∑ i : Fin r, p i * Real.log (r : ℝ)) = Real.log (r : ℝ) := by
      rw [← Finset.sum_mul, hSum, one_mul]
    have hR1 : (∑ _i : Fin r, (1 : ℝ) / (r : ℝ)) = 1 := by
      simp only [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
      field_simp [hrPos.ne']
    rw [hL1, hR1, hSum] at hSumLe
    unfold shannonEntropy
    linarith
  exact ⟨hNonneg, hUpper⟩

private lemma petz_cptp_and_fixed_point {dIn dOut m : ℕ}
    (sigma sigmaHalf : Matrix (Fin dIn) (Fin dIn) ℂ)
    (channelKraus : Fin m → Matrix (Fin dOut) (Fin dIn) ℂ)
    (tauInvHalf : Matrix (Fin dOut) (Fin dOut) ℂ)
    (hChannelTP : ∑ k : Fin m, (channelKraus k)ᴴ * channelKraus k = 1)
    (hSigmaHalfHerm : sigmaHalfᴴ = sigmaHalf)
    (hSigmaHalfSq : sigmaHalf * sigmaHalf = sigma)
    (hTauInvHerm : tauInvHalfᴴ = tauInvHalf)
    (hTauNorm : tauInvHalf * (∑ k : Fin m, channelKraus k * sigma * (channelKraus k)ᴴ) *
      tauInvHalf = 1) :
    (∑ k : Fin m, (petzKraus sigmaHalf channelKraus tauInvHalf k)ᴴ *
        petzKraus sigmaHalf channelKraus tauInvHalf k = 1) ∧
    (∀ (A : Matrix (Fin dOut) (Fin dOut) ℂ) (v : Fin dIn → ℂ),
      0 ≤ (star v ⬝ᵥ
        (petzRecoveryChannel sigmaHalf channelKraus tauInvHalf (Aᴴ * A)).mulVec v).re) ∧
    (∀ Y : Matrix (Fin dOut) (Fin dOut) ℂ,
      (petzRecoveryChannel sigmaHalf channelKraus tauInvHalf Y).trace = Y.trace) ∧
    petzRecoveryChannel sigmaHalf channelKraus tauInvHalf
        (∑ k : Fin m, channelKraus k * sigma * (channelKraus k)ᴴ) = sigma := by
  have hKrausAdj : ∀ k : Fin m,
      (petzKraus sigmaHalf channelKraus tauInvHalf k)ᴴ =
      tauInvHalf * channelKraus k * sigmaHalf := by
    intro k
    unfold petzKraus
    rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, Matrix.conjTranspose_conjTranspose,
      hTauInvHerm, hSigmaHalfHerm, Matrix.mul_assoc]
  have hComplete :
      (∑ k : Fin m, (petzKraus sigmaHalf channelKraus tauInvHalf k)ᴴ *
        petzKraus sigmaHalf channelKraus tauInvHalf k) = 1 := by
    have hTerm : ∀ k : Fin m,
        (petzKraus sigmaHalf channelKraus tauInvHalf k)ᴴ *
          petzKraus sigmaHalf channelKraus tauInvHalf k =
        tauInvHalf * (channelKraus k * sigma * (channelKraus k)ᴴ) * tauInvHalf := by
      intro k
      rw [hKrausAdj k]
      unfold petzKraus
      calc
        (tauInvHalf * channelKraus k * sigmaHalf) * (sigmaHalf * (channelKraus k)ᴴ * tauInvHalf)
            = tauInvHalf * (channelKraus k * (sigmaHalf * sigmaHalf) * (channelKraus k)ᴴ) *
                tauInvHalf := by simp only [Matrix.mul_assoc]
        _ = tauInvHalf * (channelKraus k * sigma * (channelKraus k)ᴴ) * tauInvHalf := by
              rw [hSigmaHalfSq]
    simp_rw [hTerm]
    rw [← Matrix.sum_mul, ← Matrix.mul_sum]
    exact hTauNorm
  have hPos : ∀ (A : Matrix (Fin dOut) (Fin dOut) ℂ) (v : Fin dIn → ℂ),
      0 ≤ (star v ⬝ᵥ
        (petzRecoveryChannel sigmaHalf channelKraus tauInvHalf (Aᴴ * A)).mulVec v).re := by
    intro A v
    have hQuadTerm : ∀ (B : Matrix (Fin dOut) (Fin dIn) ℂ),
        (star v ⬝ᵥ (Bᴴ * B).mulVec v).re = ∑ a : Fin dOut, Complex.normSq (B.mulVec v a) := by
      intro B
      set w : Fin dOut → ℂ := B.mulVec v
      have hDot : star v ⬝ᵥ (Bᴴ * B).mulVec v = ∑ a : Fin dOut, star (w a) * w a := by
        rw [← Matrix.mulVec_mulVec]
        change ∑ i : Fin dIn, star (v i) * ∑ a : Fin dOut, star (B a i) * w a =
          ∑ a : Fin dOut, star (w a) * w a
        have hDist :
            (∑ i : Fin dIn, star (v i) * ∑ a : Fin dOut, star (B a i) * w a) =
            ∑ i : Fin dIn, ∑ a : Fin dOut, star (B a i * v i) * w a := by
          refine Finset.sum_congr rfl fun i _ => ?_
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl fun a _ => ?_
          rw [star_mul, mul_assoc]
        rw [hDist, Finset.sum_comm]
        refine Finset.sum_congr rfl fun a _ => ?_
        rw [← Finset.sum_mul, ← star_sum]
        rfl
      rw [hDot, Complex.re_sum]
      refine Finset.sum_congr rfl fun a _ => complex_star_mul_re (w a)
    have hSumExpand :
        star v ⬝ᵥ (petzRecoveryChannel sigmaHalf channelKraus tauInvHalf (Aᴴ * A)).mulVec v =
        ∑ k : Fin m,
          star v ⬝ᵥ
            (((A * (petzKraus sigmaHalf channelKraus tauInvHalf k)ᴴ)ᴴ *
              (A * (petzKraus sigmaHalf channelKraus tauInvHalf k)ᴴ)).mulVec v) := by
      unfold petzRecoveryChannel
      have hFactor : ∀ k : Fin m,
          petzKraus sigmaHalf channelKraus tauInvHalf k * (Aᴴ * A) *
            (petzKraus sigmaHalf channelKraus tauInvHalf k)ᴴ =
          (A * (petzKraus sigmaHalf channelKraus tauInvHalf k)ᴴ)ᴴ *
            (A * (petzKraus sigmaHalf channelKraus tauInvHalf k)ᴴ) := by
        intro k
        rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_conjTranspose]
        simp only [Matrix.mul_assoc]
      simp_rw [hFactor]
      simp only [dotProduct, Matrix.mulVec, Matrix.sum_apply, Finset.sum_mul, Finset.mul_sum]
      have hSwapInner :
          (∑ i : Fin dIn, ∑ j : Fin dIn, ∑ k : Fin m,
            star v i *
              (((A * (petzKraus sigmaHalf channelKraus tauInvHalf k)ᴴ)ᴴ *
                (A * (petzKraus sigmaHalf channelKraus tauInvHalf k)ᴴ)) i j * v j)) =
          ∑ i : Fin dIn, ∑ k : Fin m, ∑ j : Fin dIn,
            star v i *
              (((A * (petzKraus sigmaHalf channelKraus tauInvHalf k)ᴴ)ᴴ *
                (A * (petzKraus sigmaHalf channelKraus tauInvHalf k)ᴴ)) i j * v j) :=
        Finset.sum_congr rfl fun _ _ => Finset.sum_comm
      rw [hSwapInner, Finset.sum_comm]
    rw [hSumExpand, Complex.re_sum]
    refine Finset.sum_nonneg fun k _ => ?_
    rw [hQuadTerm (A * (petzKraus sigmaHalf channelKraus tauInvHalf k)ᴴ)]
    exact Finset.sum_nonneg fun a _ => Complex.normSq_nonneg _
  have hTrace : ∀ Y : Matrix (Fin dOut) (Fin dOut) ℂ,
      (petzRecoveryChannel sigmaHalf channelKraus tauInvHalf Y).trace = Y.trace := by
    intro Y
    unfold petzRecoveryChannel
    rw [Matrix.trace_sum]
    have hCycle : ∀ k : Fin m,
        (petzKraus sigmaHalf channelKraus tauInvHalf k * Y *
          (petzKraus sigmaHalf channelKraus tauInvHalf k)ᴴ).trace =
        (((petzKraus sigmaHalf channelKraus tauInvHalf k)ᴴ *
          petzKraus sigmaHalf channelKraus tauInvHalf k) * Y).trace := by
      intro k
      rw [Matrix.trace_mul_comm, ← Matrix.mul_assoc]
    simp_rw [hCycle]
    rw [← Matrix.trace_sum, ← Matrix.sum_mul, hComplete, Matrix.one_mul]
  have hFixed : petzRecoveryChannel sigmaHalf channelKraus tauInvHalf
      (∑ k : Fin m, channelKraus k * sigma * (channelKraus k)ᴴ) = sigma := by
    unfold petzRecoveryChannel
    set tau : Matrix (Fin dOut) (Fin dOut) ℂ :=
      ∑ k : Fin m, channelKraus k * sigma * (channelKraus k)ᴴ
    have hTerm : ∀ k : Fin m,
        petzKraus sigmaHalf channelKraus tauInvHalf k * tau *
          (petzKraus sigmaHalf channelKraus tauInvHalf k)ᴴ =
        sigmaHalf * ((channelKraus k)ᴴ * channelKraus k) * sigmaHalf := by
      intro k
      rw [hKrausAdj k]
      unfold petzKraus
      calc
        sigmaHalf * (channelKraus k)ᴴ * tauInvHalf * tau * (tauInvHalf * channelKraus k * sigmaHalf)
            = sigmaHalf * (channelKraus k)ᴴ * (tauInvHalf * tau * tauInvHalf) *
                channelKraus k * sigmaHalf := by simp only [Matrix.mul_assoc]
        _ = sigmaHalf * (channelKraus k)ᴴ * (1 : Matrix (Fin dOut) (Fin dOut) ℂ) *
              channelKraus k * sigmaHalf := by rw [hTauNorm]
        _ = sigmaHalf * ((channelKraus k)ᴴ * channelKraus k) * sigmaHalf := by
              simp only [Matrix.mul_one, Matrix.mul_assoc]
    simp_rw [hTerm]
    rw [← Matrix.sum_mul, ← Matrix.mul_sum, hChannelTP, Matrix.mul_one, hSigmaHalfSq]
  exact ⟨hComplete, hPos, hTrace, hFixed⟩

private lemma d4_root_unit_dot_census :
    (∀ u : Fin 24,
      (Finset.univ.filter fun v : Fin 24 => dotProductFourInt (d4RootInt u) (d4RootInt v) = 1).card = 8) ∧
    (∑ u : Fin 24,
      (Finset.univ.filter fun v : Fin 24 => dotProductFourInt (d4RootInt u) (d4RootInt v) = 1).card) = 192 := by
  have hEach : ∀ u : Fin 24,
      (Finset.univ.filter fun v : Fin 24 =>
        dotProductFourInt (d4RootInt u) (d4RootInt v) = 1).card = 8 := by
    decide
  refine ⟨hEach, ?_⟩
  simp_rw [hEach]
  norm_num

private lemma steinberg_exact_values_and_exp_growth :
    (steinbergShell 0 = 1 ∧ steinbergShell 1 = 24 ∧ steinbergShell 2 = 456 ∧
      steinbergShell 3 = 8376 ∧ steinbergShell 4 = 153192 ∧
      steinbergShell 5 = 2800344 ∧ steinbergShell 6 = 51187080) ∧
    (steinbergEdge 0 = 24 ∧ steinbergEdge 1 = 552 ∧ steinbergEdge 2 = 10392 ∧
      steinbergEdge 3 = 190632 ∧ steinbergEdge 4 = 3485976 ∧ steinbergEdge 5 = 63722280) ∧
    (∀ n : ℕ, 0 ≤ steinbergShell n ∧ 18 * steinbergShell n ≤ steinbergShell (n + 1)) ∧
    (∀ n : ℕ, (18 : ℤ) ^ n ≤ steinbergShell n) := by
  have hVals : steinbergShell 0 = 1 ∧ steinbergShell 1 = 24 ∧ steinbergShell 2 = 456 ∧
      steinbergShell 3 = 8376 ∧ steinbergShell 4 = 153192 ∧
      steinbergShell 5 = 2800344 ∧ steinbergShell 6 = 51187080 := by
    refine ⟨rfl, rfl, rfl, rfl, ?_, ?_, ?_⟩ <;> simp only [steinbergShell] <;> norm_num
  have hEdges : steinbergEdge 0 = 24 ∧ steinbergEdge 1 = 552 ∧ steinbergEdge 2 = 10392 ∧
      steinbergEdge 3 = 190632 ∧ steinbergEdge 4 = 3485976 ∧ steinbergEdge 5 = 63722280 := by
    refine ⟨rfl, ?_, ?_, ?_, ?_, ?_⟩ <;> simp only [steinbergEdge, steinbergShell] <;> norm_num
  have hInd : ∀ n : ℕ,
      (0 ≤ steinbergShell n ∧ 18 * steinbergShell n ≤ steinbergShell (n + 1)) ∧
      (0 ≤ steinbergShell (n + 1) ∧ 18 * steinbergShell (n + 1) ≤ steinbergShell (n + 2)) ∧
      (0 ≤ steinbergShell (n + 2) ∧ 18 * steinbergShell (n + 2) ≤ steinbergShell (n + 3)) := by
    intro n
    induction n with
    | zero =>
      simp only [steinbergShell]
      omega
    | succ k ih =>
      obtain ⟨⟨h0, _⟩, ⟨h1, h12⟩, ⟨h2, h23⟩⟩ := ih
      have h3 : 0 ≤ steinbergShell (k + 3) := by linarith
      have hRec : steinbergShell (k + 4) =
          21 * steinbergShell (k + 3) - 51 * steinbergShell (k + 2) +
            23 * steinbergShell (k + 1) := rfl
      have h34 : 18 * steinbergShell (k + 3) ≤ steinbergShell (k + 4) := by linarith
      exact ⟨⟨h1, h12⟩, ⟨h2, h23⟩, ⟨h3, h34⟩⟩
  have hStep : ∀ n : ℕ, 0 ≤ steinbergShell n ∧ 18 * steinbergShell n ≤ steinbergShell (n + 1) :=
    fun n => (hInd n).1
  have hPow : ∀ n : ℕ, (18 : ℤ) ^ n ≤ steinbergShell n := by
    intro n
    induction n with
    | zero =>
      simp only [pow_zero, steinbergShell, le_rfl]
    | succ k ih =>
      have hS := (hStep k).2
      rw [pow_succ']
      linarith
  exact ⟨hVals, hEdges, hStep, hPow⟩

private lemma bath_equitable_quotient_and_four_cycle_ratio :
    (∑ j : Fin 4, bathQuotientQ4 0 j = 24) ∧
    (∑ j : Fin 4, bathQuotientQ4 1 j = 24) ∧
    bathOrbitDiag * bathQuotientQ4 = bathQuotientQ4ᵀ * bathOrbitDiag ∧
    bathSymmetrizedS4ᵀ = bathSymmetrizedS4 ∧
    bathSymmetrizedS4 0 1 = Real.sqrt 24 ∧
    bathSymmetrizedS4 1 2 = 4 ∧
    bathSymmetrizedS4 1 3 = Real.sqrt 15 ∧
    (bathSymmetrizedS4 1 2) ^ 2 + (bathSymmetrizedS4 1 3) ^ 2 = 31 ∧
    fourCycleEnhancementRatio ^ 2 = 589 / 529 ∧
    1 < fourCycleEnhancementRatio ∧
    (105518 : ℝ) / 100000 < fourCycleEnhancementRatio ∧
    fourCycleEnhancementRatio < (105519 : ℝ) / 100000 := by
  have hRow0 : (∑ j : Fin 4, bathQuotientQ4 0 j) = 24 := by
    simp only [Fin.sum_univ_four, bathQuotientQ4, Matrix.of_apply, Fin.val_zero, Fin.val_one,
      Fin.val_two]
    norm_num
  have hRow1 : (∑ j : Fin 4, bathQuotientQ4 1 j) = 24 := by
    simp only [Fin.sum_univ_four, bathQuotientQ4, Matrix.of_apply, Fin.val_zero, Fin.val_one,
      Fin.val_two]
    norm_num
  have hBal : bathOrbitDiag * bathQuotientQ4 = bathQuotientQ4ᵀ * bathOrbitDiag := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp only [Matrix.mul_apply, Matrix.transpose_apply, Matrix.diagonal_apply, Fin.sum_univ_four,
        bathOrbitDiag, bathOrbitSize, bathQuotientQ4, Matrix.of_apply] <;>
      norm_num
  have hSApply : ∀ i j : Fin 4,
      bathSymmetrizedS4 i j =
        Real.sqrt (bathOrbitSize i) * bathQuotientQ4 i j * (Real.sqrt (bathOrbitSize j))⁻¹ := by
    intro i j
    simp only [bathSymmetrizedS4, bathOrbitSqrtDiag, bathOrbitInvSqrtDiag, Matrix.mul_diagonal,
      Matrix.diagonal_mul]
  have hS01 : bathSymmetrizedS4 0 1 = Real.sqrt 24 := by
    have hPos24 : (0 : ℝ) < Real.sqrt 24 := Real.sqrt_pos.mpr (by norm_num)
    have hSq24 : (Real.sqrt 24) ^ 2 = 24 := Real.sq_sqrt (by norm_num)
    rw [hSApply]
    have h0 : bathOrbitSize 0 = 1 := rfl
    have h1 : bathOrbitSize 1 = 24 := rfl
    have hq : bathQuotientQ4 0 1 = 24 := rfl
    rw [h0, h1, hq, Real.sqrt_one]
    field_simp [hPos24.ne']
    nlinarith only [hSq24]
  have hSqrt96 : Real.sqrt 96 = 2 * Real.sqrt 24 := by
    have h96 : (96 : ℝ) = 4 * 24 := by norm_num
    rw [h96, Real.sqrt_mul (by norm_num)]
    have h4 : Real.sqrt 4 = 2 := by
      have : (4 : ℝ) = 2 ^ 2 := by norm_num
      rw [this, Real.sqrt_sq (by norm_num)]
    rw [h4]
  have hSqrt360 : Real.sqrt 360 = Real.sqrt 15 * Real.sqrt 24 := by
    have h360 : (360 : ℝ) = 15 * 24 := by norm_num
    rw [h360, Real.sqrt_mul (by norm_num)]
  have hS12 : bathSymmetrizedS4 1 2 = 4 := by
    have hPos24 : (0 : ℝ) < Real.sqrt 24 := Real.sqrt_pos.mpr (by norm_num)
    rw [hSApply]
    have h1 : bathOrbitSize 1 = 24 := rfl
    have h2 : bathOrbitSize 2 = 96 := rfl
    have hq : bathQuotientQ4 1 2 = 8 := rfl
    rw [h1, h2, hq, hSqrt96]
    field_simp [hPos24.ne']
    norm_num
  have hS13 : bathSymmetrizedS4 1 3 = Real.sqrt 15 := by
    have hPos24 : (0 : ℝ) < Real.sqrt 24 := Real.sqrt_pos.mpr (by norm_num)
    have hPos15 : (0 : ℝ) < Real.sqrt 15 := Real.sqrt_pos.mpr (by norm_num)
    have hSq15 : (Real.sqrt 15) ^ 2 = 15 := Real.sq_sqrt (by norm_num)
    rw [hSApply]
    have h1 : bathOrbitSize 1 = 24 := rfl
    have h3 : bathOrbitSize 3 = 360 := rfl
    have hq : bathQuotientQ4 1 3 = 15 := rfl
    rw [h1, h3, hq, hSqrt360]
    field_simp [hPos24.ne', hPos15.ne']
    nlinarith only [hSq15]
  have hOrbitPos : ∀ i : Fin 4, 0 < bathOrbitSize i := by
    intro i
    fin_cases i <;> simp only [bathOrbitSize] <;> norm_num
  have hDiagRight : bathOrbitDiag * bathOrbitInvSqrtDiag = bathOrbitSqrtDiag := by
    unfold bathOrbitDiag bathOrbitInvSqrtDiag bathOrbitSqrtDiag
    rw [Matrix.diagonal_mul_diagonal]
    congr 1
    funext i
    have hPos := hOrbitPos i
    have hSqrtPos : 0 < Real.sqrt (bathOrbitSize i) := Real.sqrt_pos.mpr hPos
    have hSq : (Real.sqrt (bathOrbitSize i)) ^ 2 = bathOrbitSize i := Real.sq_sqrt hPos.le
    field_simp [hSqrtPos.ne']
    exact hSq.symm
  have hDiagLeft : bathOrbitInvSqrtDiag * bathOrbitDiag = bathOrbitSqrtDiag := by
    unfold bathOrbitDiag bathOrbitInvSqrtDiag bathOrbitSqrtDiag
    rw [Matrix.diagonal_mul_diagonal]
    congr 1
    funext i
    have hPos := hOrbitPos i
    have hSqrtPos : 0 < Real.sqrt (bathOrbitSize i) := Real.sqrt_pos.mpr hPos
    have hSq : (Real.sqrt (bathOrbitSize i)) ^ 2 = bathOrbitSize i := Real.sq_sqrt hPos.le
    field_simp [hSqrtPos.ne']
    exact hSq.symm
  have hSym : bathSymmetrizedS4ᵀ = bathSymmetrizedS4 := by
    unfold bathSymmetrizedS4
    calc
      (bathOrbitSqrtDiag * bathQuotientQ4 * bathOrbitInvSqrtDiag)ᵀ
          = bathOrbitInvSqrtDiagᵀ * (bathOrbitSqrtDiag * bathQuotientQ4)ᵀ :=
              Matrix.transpose_mul _ _
      _ = bathOrbitInvSqrtDiagᵀ * (bathQuotientQ4ᵀ * bathOrbitSqrtDiagᵀ) := by
              rw [Matrix.transpose_mul]
      _ = bathOrbitInvSqrtDiag * (bathQuotientQ4ᵀ * bathOrbitSqrtDiag) := by
              simp only [bathOrbitSqrtDiag, bathOrbitInvSqrtDiag, Matrix.diagonal_transpose]
      _ = bathOrbitInvSqrtDiag * (bathQuotientQ4ᵀ * (bathOrbitDiag * bathOrbitInvSqrtDiag)) := by
              rw [← hDiagRight]
      _ = bathOrbitInvSqrtDiag * (bathQuotientQ4ᵀ * bathOrbitDiag) * bathOrbitInvSqrtDiag := by
              simp only [Matrix.mul_assoc]
      _ = bathOrbitInvSqrtDiag * (bathOrbitDiag * bathQuotientQ4) * bathOrbitInvSqrtDiag := by
              rw [← hBal]
      _ = (bathOrbitInvSqrtDiag * bathOrbitDiag) * bathQuotientQ4 * bathOrbitInvSqrtDiag := by
              simp only [Matrix.mul_assoc]
      _ = bathOrbitSqrtDiag * bathQuotientQ4 * bathOrbitInvSqrtDiag := by rw [hDiagLeft]
  have hSumSq31 : (bathSymmetrizedS4 1 2) ^ 2 + (bathSymmetrizedS4 1 3) ^ 2 = 31 := by
    rw [hS12, hS13, Real.sq_sqrt (by norm_num)]
    norm_num
  have hRatioPos : 0 < fourCycleEnhancementRatio := by
    unfold fourCycleEnhancementRatio uniformShell12Coupling
    rw [hSumSq31]
    positivity
  have hRatioSq : fourCycleEnhancementRatio ^ 2 = 589 / 529 := by
    unfold fourCycleEnhancementRatio uniformShell12Coupling
    rw [hSumSq31, div_pow, div_pow, Real.sq_sqrt (by norm_num), Real.sq_sqrt (by norm_num)]
    norm_num
  have hSqGt1 : (1 : ℝ) ^ 2 < fourCycleEnhancementRatio ^ 2 := by rw [hRatioSq]; norm_num
  have hGt1 : 1 < fourCycleEnhancementRatio := by nlinarith only [hRatioPos, hSqGt1]
  have hSqLo : ((105518 : ℝ) / 100000) ^ 2 < fourCycleEnhancementRatio ^ 2 := by
    rw [hRatioSq]
    norm_num
  have hLo : (105518 : ℝ) / 100000 < fourCycleEnhancementRatio := by
    nlinarith only [hRatioPos, hSqLo]
  have hSqHi : fourCycleEnhancementRatio ^ 2 < ((105519 : ℝ) / 100000) ^ 2 := by
    rw [hRatioSq]
    norm_num
  have hHi : fourCycleEnhancementRatio < (105519 : ℝ) / 100000 := by
    nlinarith only [hRatioPos, hSqHi]
  exact ⟨hRow0, hRow1, hBal, hSym, hS01, hS12, hS13, hSumSq31, hRatioSq, hGt1, hLo, hHi⟩

/-- **Headline Theorem 3:** Bipartite trace-moment equality
    `Tr((psi psi^H)^k) = Tr((psi^H psi)^k)` and zero-padding invariance of Schmidt-spectrum Shannon
    entropy with capacity bound `0 <= S <= log(min d_A d_B)`; Page tent symmetry and strict
    separation from monotonic Hawking growth; algebraic Hayden-Preskill mutual-information ceiling
    `0 <= I(M : R) <= 2 log d_M` derived from scalar subadditivity, Araki-Lieb, and capacity
    hypotheses; full-rank Kraus Petz recovery CPTP completeness (`sum K_k^H K_k = I`), explicit
    positivity witness `0 <= Re(v^H R_sigma(A^H A) v)`, exact trace preservation, and fixed-point
    preservation `R_sigma(E(sigma)) = sigma` under the strictly full-rank hypothesis
    `tauInvHalf * E(sigma) * tauInvHalf = I` on `C^{dOut}` (rank-deficient outputs past the Page
    time require restriction to `supp(tau)` or Moore-Penrose completion, and `R_sigma(E(sigma)) = sigma`
    does not imply arbitrary-state recovery); first-principles `D_4` root unit-dot census (`8`
    neighbors per root, `192` directed pairs); `{3, 4, 3, 4}` Steinberg shell/edge recurrence
    (`18^n <= s_n`); and 4-orbit equitable quotient `(1, 24, 96, 360)` detailed balance and exact
    4-cycle enhancement ratio `sqrt(589 / 529) in (1.05518, 1.05519)`. -/
theorem thm_unitary_page_schmidt_symmetry_petz_cp_tp_and_3434_equitable_bath_partition :
    (∀ (dA dB : ℕ) (psi : Matrix (Fin dA) (Fin dB) ℂ) (k : ℕ), 1 ≤ k →
      ((psi * psiᴴ) ^ k).trace = ((psiᴴ * psi) ^ k).trace) ∧
    (∀ (r dA dB : ℕ) (p : Fin r → ℝ), 1 ≤ r → r ≤ dA → r ≤ dB →
      (∀ i : Fin r, 0 ≤ p i) → (∑ i : Fin r, p i = 1) →
      shannonEntropy (padSchmidt dA p) = shannonEntropy (padSchmidt dB p) ∧
      0 ≤ shannonEntropy (padSchmidt dA p) ∧
      shannonEntropy (padSchmidt dA p) ≤ Real.log (min dA dB : ℕ)) ∧
    (∀ (N : ℕ) (d : ℝ), 1 < d →
      pageTentEntropy N 0 d = 0 ∧
      pageTentEntropy N N d = 0 ∧
      (∀ t : ℕ, t ≤ N → pageTentEntropy N (N - t) d = pageTentEntropy N t d) ∧
      (∀ t : ℕ, pageTentEntropy N t d ≤ pageTentEntropy N (N / 2) d) ∧
      (∀ t : ℕ, N < 2 * t → pageTentEntropy N t d < hawkingLinearEntropy t d)) ∧
    (∀ sM sR sMR dM : ℝ,
      sMR ≤ sM + sR → sR - sM ≤ sMR → sM ≤ Real.log dM →
      0 ≤ quantumMutualInfo sM sR sMR ∧
      quantumMutualInfo sM sR sMR ≤ 2 * Real.log dM ∧
      (sM = Real.log dM →
        (quantumMutualInfo sM sR sMR = 2 * Real.log dM ↔ sR - sMR = Real.log dM))) ∧
    (∀ (dIn dOut m : ℕ)
        (sigma sigmaHalf : Matrix (Fin dIn) (Fin dIn) ℂ)
        (channelKraus : Fin m → Matrix (Fin dOut) (Fin dIn) ℂ)
        (tauInvHalf : Matrix (Fin dOut) (Fin dOut) ℂ),
      (∑ k : Fin m, (channelKraus k)ᴴ * channelKraus k = 1) →
      sigmaHalfᴴ = sigmaHalf →
      sigmaHalf * sigmaHalf = sigma →
      tauInvHalfᴴ = tauInvHalf →
      tauInvHalf * (∑ k : Fin m, channelKraus k * sigma * (channelKraus k)ᴴ) * tauInvHalf = 1 →
      (∑ k : Fin m, (petzKraus sigmaHalf channelKraus tauInvHalf k)ᴴ *
          petzKraus sigmaHalf channelKraus tauInvHalf k = 1) ∧
      (∀ (A : Matrix (Fin dOut) (Fin dOut) ℂ) (v : Fin dIn → ℂ),
        0 ≤ (star v ⬝ᵥ
          (petzRecoveryChannel sigmaHalf channelKraus tauInvHalf (Aᴴ * A)).mulVec v).re) ∧
      (∀ Y : Matrix (Fin dOut) (Fin dOut) ℂ,
        (petzRecoveryChannel sigmaHalf channelKraus tauInvHalf Y).trace = Y.trace) ∧
      petzRecoveryChannel sigmaHalf channelKraus tauInvHalf
          (∑ k : Fin m, channelKraus k * sigma * (channelKraus k)ᴴ) = sigma) ∧
    ((∀ u : Fin 24,
        (Finset.univ.filter fun v : Fin 24 =>
          dotProductFourInt (d4RootInt u) (d4RootInt v) = 1).card = 8) ∧
      (∑ u : Fin 24,
        (Finset.univ.filter fun v : Fin 24 =>
          dotProductFourInt (d4RootInt u) (d4RootInt v) = 1).card) = 192 ∧
      (steinbergShell 0 = 1 ∧ steinbergShell 1 = 24 ∧ steinbergShell 2 = 456 ∧
        steinbergShell 3 = 8376 ∧ steinbergShell 4 = 153192 ∧
        steinbergShell 5 = 2800344 ∧ steinbergShell 6 = 51187080) ∧
      (steinbergEdge 0 = 24 ∧ steinbergEdge 1 = 552 ∧ steinbergEdge 2 = 10392 ∧
        steinbergEdge 3 = 190632 ∧ steinbergEdge 4 = 3485976 ∧ steinbergEdge 5 = 63722280) ∧
      (∀ n : ℕ, 18 * steinbergShell n ≤ steinbergShell (n + 1)) ∧
      (∀ n : ℕ, (18 : ℤ) ^ n ≤ steinbergShell n) ∧
      (∑ i : Fin 4, bathOrbitSize i = 481) ∧
      (∑ j : Fin 4, bathQuotientQ4 0 j = 24) ∧
      (∑ j : Fin 4, bathQuotientQ4 1 j = 24) ∧
      bathOrbitDiag * bathQuotientQ4 = bathQuotientQ4ᵀ * bathOrbitDiag ∧
      bathSymmetrizedS4ᵀ = bathSymmetrizedS4 ∧
      bathSymmetrizedS4 0 1 = Real.sqrt 24 ∧
      bathSymmetrizedS4 1 2 = 4 ∧
      bathSymmetrizedS4 1 3 = Real.sqrt 15 ∧
      (bathSymmetrizedS4 1 2) ^ 2 + (bathSymmetrizedS4 1 3) ^ 2 = 31 ∧
      fourCycleEnhancementRatio ^ 2 = 589 / 529 ∧
      1 < fourCycleEnhancementRatio ∧
      (105518 : ℝ) / 100000 < fourCycleEnhancementRatio ∧
      fourCycleEnhancementRatio < (105519 : ℝ) / 100000) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro dA dB psi k hk
    exact bipartite_reduced_density_pow_trace psi k hk
  · intro r dA dB p hr hdA hdB hp hSum
    obtain ⟨hNonneg, hLeR⟩ := shannonEntropy_bounds hr p hp hSum
    have hEqA := shannonEntropy_padSchmidt hdA p
    have hEqB := shannonEntropy_padSchmidt hdB p
    have hRLeMin : r ≤ min dA dB := le_min hdA hdB
    have hLogMono : Real.log (r : ℝ) ≤ Real.log ((min dA dB : ℕ) : ℝ) :=
      Real.log_le_log (Nat.cast_pos.mpr hr) (Nat.cast_le.mpr hRLeMin)
    refine ⟨by rw [hEqA, hEqB], by rw [hEqA]; exact hNonneg, ?_⟩
    rw [hEqA]
    exact le_trans hLeR hLogMono
  · intro N d hd
    have hLogPos : 0 < Real.log d := Real.log_pos hd
    refine ⟨?_, ?_, ?_, ?_, ?_⟩
    · simp only [pageTentEntropy, Nat.zero_min, Nat.cast_zero, zero_mul]
    · simp only [pageTentEntropy, Nat.sub_self, Nat.min_zero, Nat.cast_zero, zero_mul]
    · intro t ht
      unfold pageTentEntropy
      have hMin : min (N - t) (N - (N - t)) = min t (N - t) := by
        rw [Nat.sub_sub_self ht, min_comm]
      rw [hMin]
    · intro t
      unfold pageTentEntropy
      have hPeak : min (N / 2) (N - N / 2) = N / 2 := by omega
      have hMinLe : min t (N - t) ≤ N / 2 := by omega
      rw [hPeak]
      exact mul_le_mul_of_nonneg_right (Nat.cast_le.mpr hMinLe) hLogPos.le
    · intro t hPast
      unfold pageTentEntropy hawkingLinearEntropy
      have hStrict : min t (N - t) < t := by omega
      exact mul_lt_mul_of_pos_right (Nat.cast_lt.mpr hStrict) hLogPos
  · intro sM sR sMR dM hSub hAL hCap
    unfold quantumMutualInfo
    refine ⟨by linarith, by linarith, ?_⟩
    intro hEqM
    rw [hEqM]
    constructor <;> intro h <;> linarith
  · intro dIn dOut m sigma sigmaHalf channelKraus tauInvHalf hTP hSH hSS hTH hTN
    exact petz_cptp_and_fixed_point sigma sigmaHalf channelKraus tauInvHalf hTP hSH hSS hTH hTN
  · obtain ⟨hCensusEach, hCensusSum⟩ := d4_root_unit_dot_census
    obtain ⟨hShellVals, hEdgeVals, hStep, hPow⟩ := steinberg_exact_values_and_exp_growth
    obtain ⟨hRow0, hRow1, hBal, hSym, hS01, hS12, hS13, hSq31, hRatSq, hGt1, hLo, hHi⟩ :=
      bath_equitable_quotient_and_four_cycle_ratio
    have hOrbitSum : (∑ i : Fin 4, bathOrbitSize i) = 481 := by
      simp only [Fin.sum_univ_four, bathOrbitSize, Fin.val_zero, Fin.val_one, Fin.val_two]
      norm_num
    exact ⟨hCensusEach, hCensusSum, hShellVals, hEdgeVals, fun n => (hStep n).2, hPow,
      hOrbitSum, hRow0, hRow1, hBal, hSym, hS01, hS12, hS13, hSq31, hRatSq, hGt1, hLo, hHi⟩

end CurvedD4HorizonEntanglementAreaAndModularFlow
end Vibe

end

end
