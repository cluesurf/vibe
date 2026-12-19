module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Complex.Circle
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.GroupTheory.Perm.Basic
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Mathlib.NumberTheory.Real.GoldenRatio

import Mathlib.Analysis.SpecialFunctions.ExpDeriv
import Mathlib.LinearAlgebra.Matrix.NonsingularInverse
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Lorentzian `AdS₅` Parent `O(4, 2; ℤ)` on `D_{3, 1} ⊕ U`, Penrose Twistor `SU(2, 2)` Lift, and Strictly Causal `c = 1` Unitary Weyl Walks

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) the exact `6 × 6` Lorentzian `AdS₅` parent lattice `L_{4, 2} = D_{3, 1} ⊕ U` (`det G_{4, 2} = 1`,
signature `(4, 2)`, `det P_{4, 2} = -2`, basis `det B_{4, 2} = 2`, `det(Bᵀ G B) = 4`, even diagonal,
exact `L_{4, 2}` basis span), complete `6 + 12 + 6 = 24` Minkowski slicing of minimal `D₄` vectors
into `6` future null rays (`c = 1` regular 3D octahedron), `12` spacelike `D₃` links, and `6` past
null rays, universal parity integrality `2 ∣ η(v, v) ↔ 2 ∣ ∑ v_i` with odd-parity witness
`(1, 0, 0, 0)`, symbolic integer Eichler-Siegel horosphere `T_v` (`det = 1`, exact nilpotency,
abelian group law, Lorentzian Poincaré semidirect law `(Λ ⊕ I₂) T_v (Λ⁻¹ ⊕ I₂) = T_{Λ v}`,
inversions `J, J_+`, special conformal `K_v`, all preserving `L_{4, 2}`), and pure-integer
hyperbolic scaling `H_v = T_v K_{-v}` (`Tr = 11`, minimal polynomial `(H - 1)(H² - 7 H + 1) = 0`,
root `φ⁴ = (7 + 3 √5) / 2`),
(2) pure coordinate-axis integer boost no-go, explicit infinite-order orthochronous `SO⁺(3, 1; ℤ)`
boosts `Λ_{xy}, Λ_{yz}, Λ_{zx}` (`γ = 3`) and `Λ_{111}` (`γ = 7`) preserving `D_{3, 1}` with
Gaussian-integer `SL(2, ℤ[i])` spinor lift `A_{111}`, full-rank `6 × 6` Lie-algebra basis and Gram
matrix over `ℚ` (`det = 4096 ≠ 0`, linear independence and full span of `𝔰𝔬(3, 1)`) and non-abelian
`SO⁺(3, 1; ℤ)` commutator `Tr = 1 ≠ 4`, and symbolic Penrose twistor `SU(2, 2) → SO⁺(4, 2)`
exterior-square lifts on `∧² ℂ⁴` (injectivity, Pfaffian, Hermitian reality, lifts of all
`T_v, K_v, D_λ, Λ_{111}, J_+` and `2`-to-`1` cover `g_{J_+}² = -I₄`),
(3) unconditional `2 × 2` 1-step 6-ray octahedral unitary walk no-go, exact `6 × 6` 1-step
octahedral Weyl walk `U_{Weyl, 6} = C_{Weyl, R} S₆` unitarity and symbolic closed-form determinant
`det(I₆ - U_{Weyl, 6}) = (64 / 9) (s₁² c₂² c₃² + c₁² s₂² c₃² + c₁² c₂² s₃²)` (`s_j = sin(p_j / 2)`,
`c_j = cos(p_j / 2)`) characterizing the isolated origin cone and `3` axial nodal lines, split-step
`W = S_z S_y S_x` parity breaking vs symmetrized `W_sym` parity invariance, and the dual-signature
boundary (infinite non-compact `AdS₅` point stabilizer of `c_AdS = (0, 0, 0, 0, 1, -1)` in `L_{4, 2}`
and exact `2:1` 4th-moment cubic anisotropy cancellation `+2` vs `-4`).

Does not prove: Compact finite-volume 5-orthoplex cell tilings of `5D` `AdS₅` inside `O(4, 2; ℤ)`
(obstructed by the proved non-compact stabilizer and `(4, 1)` complement of `c_AdS`), global
Lie-group surjectivity `SU(2, 2) → SO⁺(4, 2)` or algebraic-group Zariski closure beyond the proved
rank-6 Lie-algebra span, Euclidean `D₄` `O(p⁶)` 5-design isotropy for 1-step strictly causal 6-ray
walks (which have proved `+2` cubic 4th-moment anisotropy), elimination of Nielsen-Ninomiya fermion
doubling or the `3` axial nodal lines of `U_{Weyl, 6}`, diagonal pure-integer radial dilatations
`D_λ` (requiring algebraic units), position-space curved `U(1)` and `SU(3)` lattice gauge
simulations (verified in the companion lab), or continuum interacting QFT and dynamical gravity.

Headline theorems:
1. `Vibe.LorentzianAdS5O42D31HorosphereAndTwistorCausalWalk.thm_ladt_lorentzian_d31_u_eichler_siegel_poincare_and_golden_hyperbolic_scaling`
2. `Vibe.LorentzianAdS5O42D31HorosphereAndTwistorCausalWalk.thm_ladt_integer_lorentz_boosts_zariski_rank6_and_su22_twistor_lift`
3. `Vibe.LorentzianAdS5O42D31HorosphereAndTwistorCausalWalk.thm_ladt_causal_six_ray_weyl_walk_and_noncompact_ads5_stabilizer_nogo`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace LorentzianAdS5O42D31HorosphereAndTwistorCausalWalk

open scoped BigOperators Matrix ComplexConjugate

/-! ## Section 0: Shared Matrix, Lattice, Twistor, and Causal Walk Definitions -/

/-- Exact `4 × 4` Minkowski metric `η = diag(-1, 1, 1, 1)` over `ℤ`. -/
def eta4 : Matrix (Fin 4) (Fin 4) ℤ :=
  Matrix.diagonal ![-1, 1, 1, 1]

/-- Exact `4 × 4` Minkowski metric over `ℚ`. -/
def eta4Q : Matrix (Fin 4) (Fin 4) ℚ :=
  Matrix.diagonal ![-1, 1, 1, 1]

/-- Exact `6 × 6` ambient Gram matrix `G_{4, 2} = diag(-1, 1, 1, 1) ⊕ U` of signature `(4, 2)`. -/
def gram42 : Matrix (Fin 6) (Fin 6) ℤ :=
  !![-1, 0, 0, 0, 0, 0;
     0, 1, 0, 0, 0, 0;
     0, 0, 1, 0, 0, 0;
     0, 0, 0, 1, 0, 0;
     0, 0, 0, 0, 0, 1;
     0, 0, 0, 0, 1, 0]

/-- Exact `6 × 6` diagonalizing congruence `P_{4, 2} = I₄ ⊕ [[1, 1], [1, -1]]` over `ℤ`. -/
def congP42 : Matrix (Fin 6) (Fin 6) ℤ :=
  !![1, 0, 0, 0, 0, 0;
     0, 1, 0, 0, 0, 0;
     0, 0, 1, 0, 0, 0;
     0, 0, 0, 1, 0, 0;
     0, 0, 0, 0, 1, 1;
     0, 0, 0, 0, 1, -1]

/-- Explicit `ℤ`-basis matrix `B_{4, 2}` for the even lattice `L_{4, 2} = D_{3, 1} ⊕ U ⊂ ℤ⁶`. -/
def latticeBasis42 : Matrix (Fin 6) (Fin 6) ℤ :=
  !![1, 0, 0, 0, 0, 0;
     -1, 1, 0, 0, 0, 0;
     0, -1, 1, 1, 0, 0;
     0, 0, -1, 1, 0, 0;
     0, 0, 0, 0, 1, 0;
     0, 0, 0, 0, 0, 1]

/-- Exact twice-inverse `2 B_{4, 2}⁻¹` verifying `(2 B_{4, 2}⁻¹) B_{4, 2} = 2 I₆`. -/
def twiceInvBasis42 : Matrix (Fin 6) (Fin 6) ℤ :=
  !![2, 0, 0, 0, 0, 0;
     2, 2, 0, 0, 0, 0;
     1, 1, 1, -1, 0, 0;
     1, 1, 1, 1, 0, 0;
     0, 0, 0, 0, 2, 0;
     0, 0, 0, 0, 0, 2]

/-- Lattice Gram matrix `G_basis = B_{4, 2}ᵀ G_{4, 2} B_{4, 2}` of `L_{4, 2} = D_{3, 1} ⊕ U`. -/
def latticeGram42 : Matrix (Fin 6) (Fin 6) ℤ :=
  latticeBasis42ᵀ * gram42 * latticeBasis42

/-- Null boundary cusp `u_∞ = (0, 0, 0, 0, 1, 0) ∈ L_{4, 2}`. -/
def cuspUInf : Fin 6 → ℤ :=
  ![0, 0, 0, 0, 1, 0]

/-- Opposite null boundary cusp `u₀ = (0, 0, 0, 0, 0, 1) ∈ L_{4, 2}`. -/
def cuspUZero : Fin 6 → ℤ :=
  ![0, 0, 0, 0, 0, 1]

/-- Parity membership predicate `v ∈ D_{3, 1}` (`2 ∣ v₀ + v₁ + v₂ + v₃`). -/
def isD31 (v : Fin 4 → ℤ) : Prop :=
  (2 : ℤ) ∣ (v 0 + v 1 + v 2 + v 3)

/-- Parity membership predicate `w ∈ L_{4, 2} = D_{3, 1} ⊕ U`. -/
def isL42 (w : Fin 6 → ℤ) : Prop :=
  (2 : ℤ) ∣ (w 0 + w 1 + w 2 + w 3)

/-- Exact Minkowski quadratic form `η(v, v) = -v₀² + v₁² + v₂² + v₃²` over `ℤ`. -/
def minkowskiQuad (v : Fin 4 → ℤ) : ℤ :=
  -(v 0) ^ 2 + (v 1) ^ 2 + (v 2) ^ 2 + (v 3) ^ 2

/-- Exact Minkowski bilinear pairing `η(u, v) = -u₀ v₀ + u₁ v₁ + u₂ v₂ + u₃ v₃` over `ℤ`. -/
def minkowskiPair (u v : Fin 4 → ℤ) : ℤ :=
  -(u 0 * v 0) + u 1 * v 1 + u 2 * v 2 + u 3 * v 3

/-- Exact Euclidean squared norm `v₀² + v₁² + v₂² + v₃²` on `ℤ⁴`. -/
def euclidSq4 (v : Fin 4 → ℤ) : ℤ :=
  (v 0) ^ 2 + (v 1) ^ 2 + (v 2) ^ 2 + (v 3) ^ 2

/-- Exact ambient signature `(4, 2)` quadratic form `Q(w) = -w₀² + w₁² + w₂² + w₃² + 2 w₄ w₅`. -/
def quad42 (w : Fin 6 → ℤ) : ℤ :=
  -(w 0) ^ 2 + (w 1) ^ 2 + (w 2) ^ 2 + (w 3) ^ 2 + 2 * w 4 * w 5

/-- Complete explicit enumeration of all `24` minimal `D₄` vectors `(±1, ±1, 0, 0)` ordered as
    `6` future null rays (`0..5`), `12` spacelike `D₃` links (`6..17`), and `6` past null rays
    (`18..23`). -/
def minimalD4Vecs (i : Fin 24) : Fin 4 → ℤ :=
  match i.val with
  | 0 => ![1, 1, 0, 0]
  | 1 => ![1, -1, 0, 0]
  | 2 => ![1, 0, 1, 0]
  | 3 => ![1, 0, -1, 0]
  | 4 => ![1, 0, 0, 1]
  | 5 => ![1, 0, 0, -1]
  | 6 => ![0, 1, 1, 0]
  | 7 => ![0, 1, -1, 0]
  | 8 => ![0, -1, 1, 0]
  | 9 => ![0, -1, -1, 0]
  | 10 => ![0, 1, 0, 1]
  | 11 => ![0, 1, 0, -1]
  | 12 => ![0, -1, 0, 1]
  | 13 => ![0, -1, 0, -1]
  | 14 => ![0, 0, 1, 1]
  | 15 => ![0, 0, 1, -1]
  | 16 => ![0, 0, -1, 1]
  | 17 => ![0, 0, -1, -1]
  | 18 => ![-1, 1, 0, 0]
  | 19 => ![-1, -1, 0, 0]
  | 20 => ![-1, 0, 1, 0]
  | 21 => ![-1, 0, -1, 0]
  | 22 => ![-1, 0, 0, 1]
  | _ => ![-1, 0, 0, -1]

/-- Exact spatial squared distance `(a₁ - b₁)² + (a₂ - b₂)² + (a₃ - b₃)²` between two 4-vectors. -/
def spatialDistSq (a b : Fin 4 → ℤ) : ℤ :=
  (a 1 - b 1) ^ 2 + (a 2 - b 2) ^ 2 + (a 3 - b 3) ^ 2

/-- Symbolic integer Eichler-Siegel horospherical translation `T_v ∈ GL(6, ℤ)` fixing `u_∞`. -/
def eichlerSiegel (v : Fin 4 → ℤ) : Matrix (Fin 6) (Fin 6) ℤ :=
  !![1, 0, 0, 0, 0, v 0;
     0, 1, 0, 0, 0, v 1;
     0, 0, 1, 0, 0, v 2;
     0, 0, 0, 1, 0, v 3;
     v 0, -v 1, -v 2, -v 3, 1, -(minkowskiQuad v / 2);
     0, 0, 0, 0, 0, 1]

/-- Block embedding `Λ ⊕ I₂` of a `4 × 4` integer matrix into `6 × 6`. -/
def embed46 (Λ : Matrix (Fin 4) (Fin 4) ℤ) : Matrix (Fin 6) (Fin 6) ℤ :=
  !![Λ 0 0, Λ 0 1, Λ 0 2, Λ 0 3, 0, 0;
     Λ 1 0, Λ 1 1, Λ 1 2, Λ 1 3, 0, 0;
     Λ 2 0, Λ 2 1, Λ 2 2, Λ 2 3, 0, 0;
     Λ 3 0, Λ 3 1, Λ 3 2, Λ 3 3, 0, 0;
     0, 0, 0, 0, 1, 0;
     0, 0, 0, 0, 0, 1]

/-- Exact Lorentz inverse `Λ⁻¹ = η Λᵀ η` for `Λ ∈ O(3, 1; ℤ)`. -/
def lorentzInv4 (Λ : Matrix (Fin 4) (Fin 4) ℤ) : Matrix (Fin 4) (Fin 4) ℤ :=
  eta4 * Λᵀ * eta4

/-- Improper conformal inversion `J = I₄ ⊕ [[0, 1], [1, 0]] ∈ O(L_{4, 2})` swapping `u_∞ ↔ u₀`. -/
def conformalJ : Matrix (Fin 6) (Fin 6) ℤ :=
  !![1, 0, 0, 0, 0, 0;
     0, 1, 0, 0, 0, 0;
     0, 0, 1, 0, 0, 0;
     0, 0, 0, 1, 0, 0;
     0, 0, 0, 0, 0, 1;
     0, 0, 0, 0, 1, 0]

/-- Proper conformal inversion `J_+ = diag(-1, 1, 1, 1) ⊕ [[0, 1], [1, 0]] ∈ SO⁺(L_{4, 2})`. -/
def properConformalJPlus : Matrix (Fin 6) (Fin 6) ℤ :=
  !![-1, 0, 0, 0, 0, 0;
     0, 1, 0, 0, 0, 0;
     0, 0, 1, 0, 0, 0;
     0, 0, 0, 1, 0, 0;
     0, 0, 0, 0, 0, 1;
     0, 0, 0, 0, 1, 0]

/-- Exact special conformal integer matrix `K_v = J T_v J ∈ SO⁺(L_{4, 2})`. -/
def specialConformal (v : Fin 4 → ℤ) : Matrix (Fin 6) (Fin 6) ℤ :=
  conformalJ * eichlerSiegel v * conformalJ

/-- Spacelike `D₃` root vector `v = (0, 1, 1, 0) ∈ D_{3, 1}` with `η(v, v) = 2`. -/
def rootD3 : Fin 4 → ℤ :=
  ![0, 1, 1, 0]

/-- Pure-integer hyperbolic scaling element `H_v = T_v K_{-v} ∈ SO⁺(L_{4, 2})` at `v = (0, 1, 1, 0)`. -/
def hyperbolicH : Matrix (Fin 6) (Fin 6) ℤ :=
  eichlerSiegel rootD3 * specialConformal (-rootD3)

/-- Pure-integer orthochronous Lorentz boost `Λ_{xy}` (`γ = 3`) along `[1, 1, 0] / √2`. -/
def boostXY : Matrix (Fin 4) (Fin 4) ℤ :=
  !![3, 2, 2, 0;
     2, 2, 1, 0;
     2, 1, 2, 0;
     0, 0, 0, 1]

/-- Pure-integer orthochronous Lorentz boost `Λ_{yz}` (`γ = 3`) along `[0, 1, 1] / √2`. -/
def boostYZ : Matrix (Fin 4) (Fin 4) ℤ :=
  !![3, 0, 2, 2;
     0, 1, 0, 0;
     2, 0, 2, 1;
     2, 0, 1, 2]

/-- Pure-integer orthochronous Lorentz boost `Λ_{zx}` (`γ = 3`) along `[1, 0, 1] / √2`. -/
def boostZX : Matrix (Fin 4) (Fin 4) ℤ :=
  !![3, 2, 0, 2;
     2, 2, 0, 1;
     0, 0, 1, 0;
     2, 1, 0, 2]

/-- Pure-integer orthochronous Lorentz boost `Λ_{111}` (`γ = 7`) along `[1, 1, 1] / √3`. -/
def boost111 : Matrix (Fin 4) (Fin 4) ℤ :=
  !![7, 4, 4, 4;
     4, 3, 2, 2;
     4, 2, 3, 2;
     4, 2, 2, 3]

/-- Discrete non-abelian commutator `Λ_{xy} Λ_{yz} Λ_{xy}⁻¹ Λ_{yz}⁻¹ ∈ SO⁺(3, 1; ℤ)`. -/
def boostCommXY : Matrix (Fin 4) (Fin 4) ℤ :=
  boostXY * boostYZ * lorentzInv4 boostXY * lorentzInv4 boostYZ

/-- Infinitesimal boost generator `K_{xy} = √2 K̂_{xy} ∈ 𝔰𝔬(3, 1)` over `ℚ` (integer-scaled by `√2`
    relative to the unit-norm boost `K̂_{xy}` along `[1, 1, 0] / √2`) satisfying
    `Λ_{xy} = I₄ + 2 K_{xy} + K_{xy}²`. -/
def lieBoostXY : Matrix (Fin 4) (Fin 4) ℚ :=
  !![0, 1, 1, 0;
     1, 0, 0, 0;
     1, 0, 0, 0;
     0, 0, 0, 0]

/-- Infinitesimal boost generator `K_{yz} = √2 K̂_{yz} ∈ 𝔰𝔬(3, 1)` over `ℚ` (integer-scaled by `√2`
    relative to the unit-norm boost `K̂_{yz}` along `[0, 1, 1] / √2`) satisfying
    `Λ_{yz} = I₄ + 2 K_{yz} + K_{yz}²`. -/
def lieBoostYZ : Matrix (Fin 4) (Fin 4) ℚ :=
  !![0, 0, 1, 1;
     0, 0, 0, 0;
     1, 0, 0, 0;
     1, 0, 0, 0]

/-- Infinitesimal boost generator `K_{zx} = √2 K̂_{zx} ∈ 𝔰𝔬(3, 1)` over `ℚ` (integer-scaled by `√2`
    relative to the unit-norm boost `K̂_{zx}` along `[1, 0, 1] / √2`) satisfying
    `Λ_{zx} = I₄ + 2 K_{zx} + K_{zx}²`. -/
def lieBoostZX : Matrix (Fin 4) (Fin 4) ℚ :=
  !![0, 1, 0, 1;
     1, 0, 0, 0;
     0, 0, 0, 0;
     1, 0, 0, 0]

/-- Six-element `ℚ`-basis `{K_{xy}, K_{yz}, K_{zx}, [K_{xy}, K_{yz}], [K_{yz}, K_{zx}],
    [K_{zx}, K_{xy}]}` of `𝔰𝔬(3, 1)`. Since `K_{ab} = √2 K̂_{ab}`, each commutator carries factor
    `2` (`[K_{ab}, K_{bc}] = 2 [K̂_{ab}, K̂_{bc}]`) relative to the unit-normalized basis `K̂_{ab}`. -/
def lieBasis6 : Fin 6 → Matrix (Fin 4) (Fin 4) ℚ
  | 0 => lieBoostXY
  | 1 => lieBoostYZ
  | 2 => lieBoostZX
  | 3 => lieBoostXY * lieBoostYZ - lieBoostYZ * lieBoostXY
  | 4 => lieBoostYZ * lieBoostZX - lieBoostZX * lieBoostYZ
  | 5 => lieBoostZX * lieBoostXY - lieBoostXY * lieBoostZX

/-- Exact `6 × 6` Frobenius Lie-algebra Gram matrix `G_{ij} = Tr(X_iᵀ X_j)` over `ℚ`. Because
    `K_{ab} = √2 K̂_{ab}` and `[K_{ab}, K_{bc}] = 2 [K̂_{ab}, K̂_{bc}]`, the boost and rotation
    `3 × 3` Gram blocks scale by `2` and `4` respectively, giving
    `det(lieGram6) = 2³ · 4³ · 8 = 4096` versus the unit-normalized Gram determinant `8`
    (eigenvalues `[0.5, 1, 1, 2, 2, 4]`). -/
def lieGram6 : Matrix (Fin 6) (Fin 6) ℚ :=
  Matrix.of fun i j => Matrix.trace ((lieBasis6 i)ᵀ * lieBasis6 j)

/-- Exact Pauli Hermitian spinor map `X(x) = x₀ I + x₁ σ₁ + x₂ σ₂ + x₃ σ₃` on `ℝ⁴`. -/
def pauliX (x : Fin 4 → ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![((x 0 + x 3 : ℝ) : ℂ), (x 1 : ℂ) - Complex.I * (x 2 : ℂ);
     (x 1 : ℂ) + Complex.I * (x 2 : ℂ), ((x 0 - x 3 : ℝ) : ℂ)]

/-- Pure Gaussian-integer spinor lift `A_{111} = [[3, 1 - i], [1 + i, 1]] ∈ SL(2, ℤ[i])` of `Λ_{111}`. -/
def spinorA111 : Matrix (Fin 2) (Fin 2) ℂ :=
  !![(3 : ℂ), 1 - Complex.I;
     1 + Complex.I, 1]

/-- Twistor Hermitian form `Φ = [[0, I₂], [I₂, 0]]` defining `SU(2, 2)`. -/
def twistorPhi : Matrix (Fin 4) (Fin 4) ℂ :=
  !![0, 0, 1, 0;
     0, 0, 0, 1;
     1, 0, 0, 0;
     0, 1, 0, 0]

/-- Exact Penrose twistor bivector embedding `W(x, a, b) ∈ ∧² ℂ⁴` of `w = (x₀, x₁, x₂, x₃, a, b) ∈ ℝ^{4, 2}`. -/
def twistorW (w : Fin 6 → ℝ) : Matrix (Fin 4) (Fin 4) ℂ :=
  let sA : ℂ := ((Real.sqrt 2 * w 4 : ℝ) : ℂ)
  let sB : ℂ := ((-Real.sqrt 2 * w 5 : ℝ) : ℂ)
  let b00 : ℂ := -(w 2 : ℂ) - Complex.I * (w 1 : ℂ)
  let b01 : ℂ := Complex.I * ((w 0 + w 3 : ℝ) : ℂ)
  let b10 : ℂ := -Complex.I * ((w 0 - w 3 : ℝ) : ℂ)
  let b11 : ℂ := -(w 2 : ℂ) + Complex.I * (w 1 : ℂ)
  !![0, sA, b00, b01;
     -sA, 0, b10, b11;
     -b00, -b10, 0, sB;
     -b01, -b11, -sB, 0]

/-- Exact Hodge dual `W*` of a `4 × 4` skew-symmetric twistor bivector. -/
def twistorHodgeDual (W : Matrix (Fin 4) (Fin 4) ℂ) : Matrix (Fin 4) (Fin 4) ℂ :=
  !![0, W 2 3, -W 1 3, W 1 2;
     -W 2 3, 0, W 0 3, -W 0 2;
     W 1 3, -W 0 3, 0, W 0 1;
     -W 1 2, W 0 2, -W 0 1, 0]

/-- Exact Pfaffian `Pf(W) = W₀₁ W₂₃ - W₀₂ W₁₃ + W₀₃ W₁₂` of a `4 × 4` skew-symmetric matrix. -/
def twistorPfaffian (W : Matrix (Fin 4) (Fin 4) ℂ) : ℂ :=
  W 0 1 * W 2 3 - W 0 2 * W 1 3 + W 0 3 * W 1 2

/-- Real Eichler-Siegel translation `T_v` acting on `ℝ^{4, 2}` for arbitrary `v : Fin 4 → ℝ`. -/
def eichlerSiegelReal (v : Fin 4 → ℝ) : Matrix (Fin 6) (Fin 6) ℝ :=
  let etaVV : ℝ := -(v 0) ^ 2 + (v 1) ^ 2 + (v 2) ^ 2 + (v 3) ^ 2
  !![1, 0, 0, 0, 0, v 0;
     0, 1, 0, 0, 0, v 1;
     0, 0, 1, 0, 0, v 2;
     0, 0, 0, 1, 0, v 3;
     v 0, -v 1, -v 2, -v 3, 1, -(etaVV / 2);
     0, 0, 0, 0, 0, 1]

/-- Real special conformal matrix `K_v = J T_v J` acting on `ℝ^{4, 2}` for arbitrary `v : Fin 4 → ℝ`. -/
def specialConformalReal (v : Fin 4 → ℝ) : Matrix (Fin 6) (Fin 6) ℝ :=
  (conformalJ.map (Int.cast : ℤ → ℝ)) * eichlerSiegelReal v * (conformalJ.map (Int.cast : ℤ → ℝ))

/-- Real radial dilatation `D_λ = I₄ ⊕ diag(λ, λ⁻¹)` on `ℝ^{4, 2}`. -/
def dilatationReal (lam : ℝ) : Matrix (Fin 6) (Fin 6) ℝ :=
  Matrix.diagonal ![1, 1, 1, 1, lam, lam⁻¹]

/-- Exact `SU(2, 2)` lift `g_{T_v} = [[I₂, -(i / √2) X(v)], [0, I₂]]` of translation `T_v`. -/
def twistorTrans (v : Fin 4 → ℝ) : Matrix (Fin 4) (Fin 4) ℂ :=
  let s : ℂ := -Complex.I / (Real.sqrt 2 : ℂ)
  let X := pauliX v
  !![1, 0, s * X 0 0, s * X 0 1;
     0, 1, s * X 1 0, s * X 1 1;
     0, 0, 1, 0;
     0, 0, 0, 1]

/-- Exact `SU(2, 2)` lift `g_{K_v} = [[I₂, 0], [-(i / √2) X(P_T v), I₂]]` of special conformal `K_v`. -/
def twistorSpecConf (v : Fin 4 → ℝ) : Matrix (Fin 4) (Fin 4) ℂ :=
  let s : ℂ := -Complex.I / (Real.sqrt 2 : ℂ)
  let X := pauliX ![-v 0, v 1, v 2, v 3]
  !![1, 0, 0, 0;
     0, 1, 0, 0;
     s * X 0 0, s * X 0 1, 1, 0;
     s * X 1 0, s * X 1 1, 0, 1]

/-- Exact `SU(2, 2)` lift `g_{D_λ} = diag(√λ, √λ, (√λ)⁻¹, (√λ)⁻¹)` of radial dilatation `D_λ`. -/
def twistorDilatation (lam : ℝ) : Matrix (Fin 4) (Fin 4) ℂ :=
  let s : ℂ := (Real.sqrt lam : ℂ)
  Matrix.diagonal ![s, s, s⁻¹, s⁻¹]

/-- Exact `SU(2, 2)` lift `diag(A, (Aᴴ)⁻¹)` of any `A ∈ SL(2, ℂ)` using explicit `2 × 2` adjugate. -/
def twistorLorentzLift (A : Matrix (Fin 2) (Fin 2) ℂ) : Matrix (Fin 4) (Fin 4) ℂ :=
  let B := Aᴴ
  !![A 0 0, A 0 1, 0, 0;
     A 1 0, A 1 1, 0, 0;
     0, 0, B 1 1, -B 0 1;
     0, 0, -B 1 0, B 0 0]

/-- Exact `SU(2, 2)` lift `g_{J_+} = (-i) Φ` of proper conformal inversion `J_+` with `g_{J_+}² = -I₄`. -/
def twistorProperJPlus : Matrix (Fin 4) (Fin 4) ℂ :=
  (-Complex.I) • twistorPhi

/-- General 1-step 6-ray octahedral walk operator on `ℂ²` hopping along `(±1, 0, 0), (0, ±1, 0), (0, 0, ±1)`. -/
def octahedralWalk2
    (Ap1 Am1 Ap2 Am2 Ap3 Am3 : Matrix (Fin 2) (Fin 2) ℂ) (p₁ p₂ p₃ : ℝ) :
    Matrix (Fin 2) (Fin 2) ℂ :=
  Complex.exp (-Complex.I * (p₁ : ℂ)) • Ap1 + Complex.exp (Complex.I * (p₁ : ℂ)) • Am1 +
    Complex.exp (-Complex.I * (p₂ : ℂ)) • Ap2 + Complex.exp (Complex.I * (p₂ : ℂ)) • Am2 +
    Complex.exp (-Complex.I * (p₃ : ℂ)) • Ap3 + Complex.exp (Complex.I * (p₃ : ℂ)) • Am3

/-- Positive-helicity `6 × 2` isometry `V_+` on the `6` future null rays of `D_{3, 1}`. -/
def weylIsometryPlus : Matrix (Fin 6) (Fin 2) ℂ :=
  let a : ℂ := (1 : ℂ) / ((Real.sqrt 2 : ℂ) * (Real.sqrt 3 : ℂ))
  let b : ℂ := (1 : ℂ) / (Real.sqrt 3 : ℂ)
  !![a, a;
     a, -a;
     a, -Complex.I * a;
     a, Complex.I * a;
     b, 0;
     0, b]

/-- Hermitian unitary `6 × 6` reflection coin `C_{Weyl, R} = 2 V_+ V_+ᴴ - I₆`. -/
def coinWeylR : Matrix (Fin 6) (Fin 6) ℂ :=
  (2 : ℂ) • (weylIsometryPlus * weylIsometryPlusᴴ) - 1

/-- Diagonal `6 × 6` future null-ray shift operator `S₆(p₁, p₂, p₃)` on the regular 3D octahedron. -/
def shiftOcta6 (p₁ p₂ p₃ : ℝ) : Matrix (Fin 6) (Fin 6) ℂ :=
  Matrix.diagonal
    ![Complex.exp (-Complex.I * (p₁ : ℂ)), Complex.exp (Complex.I * (p₁ : ℂ)),
      Complex.exp (-Complex.I * (p₂ : ℂ)), Complex.exp (Complex.I * (p₂ : ℂ)),
      Complex.exp (-Complex.I * (p₃ : ℂ)), Complex.exp (Complex.I * (p₃ : ℂ))]

/-- True 1-step strictly causal `6`-ray octahedral Weyl walk `U_{Weyl, 6}(p) = C_{Weyl, R} S₆(p)`. -/
def weylWalk6 (p₁ p₂ p₃ : ℝ) : Matrix (Fin 6) (Fin 6) ℂ :=
  coinWeylR * shiftOcta6 p₁ p₂ p₃

/-- Axis-`1` Pauli shift factor `S_x(p) = exp(-i p σ₁)`. -/
def pauliShift1 (p : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![(Real.cos p : ℂ), -Complex.I * (Real.sin p : ℂ);
     -Complex.I * (Real.sin p : ℂ), (Real.cos p : ℂ)]

/-- Axis-`2` Pauli shift factor `S_y(p) = exp(-i p σ₂)`. -/
def pauliShift2 (p : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![(Real.cos p : ℂ), -(Real.sin p : ℂ);
     (Real.sin p : ℂ), (Real.cos p : ℂ)]

/-- Axis-`3` Pauli shift factor `S_z(p) = exp(-i p σ₃)`. -/
def pauliShift3 (p : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![(Real.cos p : ℂ) - Complex.I * (Real.sin p : ℂ), 0;
     0, (Real.cos p : ℂ) + Complex.I * (Real.sin p : ℂ)]

/-- Split-step Weyl walk `W(p₁, p₂, p₃) = S_z(p₃) S_y(p₂) S_x(p₁)`. -/
def splitStepWeyl (p₁ p₂ p₃ : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  pauliShift3 p₃ * pauliShift2 p₂ * pauliShift1 p₁

/-- Parity-symmetrized 6-substep Weyl walk `W_sym(p) = S_x S_y S_z² S_y S_x`. -/
def symWeyl (p₁ p₂ p₃ : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  pauliShift1 p₁ * pauliShift2 p₂ * pauliShift3 p₃ * pauliShift3 p₃ * pauliShift2 p₂ * pauliShift1 p₁

/-- Bulk `AdS₅` point `c_AdS = (0, 0, 0, 0, 1, -1) ∈ L_{4, 2}` with `Q(c_AdS) = -2`. -/
def cAds : Fin 6 → ℤ :=
  ![0, 0, 0, 0, 1, -1]

/-- Explicit `5`-vector basis of the orthogonal complement `c_AdS^⊥` inside `ℤ⁶`. -/
def cAdsPerpBasis : Fin 5 → (Fin 6 → ℤ)
  | 0 => ![1, 0, 0, 0, 0, 0]
  | 1 => ![0, 1, 0, 0, 0, 0]
  | 2 => ![0, 0, 1, 0, 0, 0]
  | 3 => ![0, 0, 0, 1, 0, 0]
  | 4 => ![0, 0, 0, 0, 1, 1]

/-- Exact 4th-moment cubic anisotropy `x₁⁴ + x₂⁴ + x₃⁴ - 3 (x₁² x₂² + x₂² x₃² + x₃² x₁²)`. -/
def cubicAnisotropy4 (v : Fin 4 → ℤ) : ℤ :=
  (v 1 ^ 4 + v 2 ^ 4 + v 3 ^ 4) - 3 * (v 1 ^ 2 * v 2 ^ 2 + v 2 ^ 2 * v 3 ^ 2 + v 3 ^ 2 * v 1 ^ 2)

/-! ## Section 1: General Determinant Helpers and Section 1 Proof Lemmas -/

private theorem perm_exists_lt_of_ne_one {n : ℕ} {σ : Equiv.Perm (Fin n)} (hσ : σ ≠ 1) :
    ∃ k : Fin n, σ k < k := by
  by_contra hNo
  push Not at hNo
  have hGe : ∀ k : Fin n, k ≤ σ k := hNo
  have hEq : ∀ k : Fin n, σ k = k := by
    intro k
    by_contra hne
    have hGt : k < σ k := lt_of_le_of_ne (hGe k) (Ne.symm hne)
    have hSumStrict : ∑ i : Fin n, i.val < ∑ i : Fin n, (σ i).val :=
      Finset.sum_lt_sum (fun i _ => hGe i) ⟨k, Finset.mem_univ k, hGt⟩
    have hSumEq : ∑ i : Fin n, (σ i).val = ∑ i : Fin n, i.val :=
      Equiv.sum_comp σ (fun i : Fin n => i.val)
    omega
  exact hσ (Equiv.ext hEq)

private theorem det_upperTriangular_eq_prod_diag {n : ℕ} {R : Type*} [CommRing R]
    (M : Matrix (Fin n) (Fin n) R) (hU : ∀ i j : Fin n, j < i → M i j = 0) :
    M.det = ∏ i : Fin n, M i i := by
  rw [Matrix.det_apply]
  rw [Finset.sum_eq_single (1 : Equiv.Perm (Fin n))]
  · simp
  · intro σ _ hσ
    have hInvNe : σ⁻¹ ≠ 1 := fun h => hσ (inv_eq_one.mp h)
    rcases perm_exists_lt_of_ne_one hInvNe with ⟨k, hk⟩
    have hZero : ∏ j : Fin n, M (σ j) j = 0 := by
      have hTerm : M (σ (σ⁻¹ k)) (σ⁻¹ k) = 0 := by
        have hInvApp : σ (σ⁻¹ k) = k := σ.apply_symm_apply k
        rw [hInvApp]
        exact hU k (σ⁻¹ k) hk
      exact Finset.prod_eq_zero (Finset.mem_univ (σ⁻¹ k)) hTerm
    simp [hZero]
  · intro hMem
    exact absurd (Finset.mem_univ _) hMem

private theorem det_lowerTriangular_eq_prod_diag {n : ℕ} {R : Type*} [CommRing R]
    (M : Matrix (Fin n) (Fin n) R) (hL : ∀ i j : Fin n, i < j → M i j = 0) :
    M.det = ∏ i : Fin n, M i i := by
  rw [← Matrix.det_transpose]
  rw [det_upperTriangular_eq_prod_diag Mᵀ]
  · simp [Matrix.transpose_apply]
  · intro i j hji
    exact hL j i hji

private theorem det_fin4_eq {R : Type*} [CommRing R] (M : Matrix (Fin 4) (Fin 4) R) :
    M.det =
      M 0 0 * (M 1 1 * (M 2 2 * M 3 3 - M 2 3 * M 3 2) -
               M 1 2 * (M 2 1 * M 3 3 - M 2 3 * M 3 1) +
               M 1 3 * (M 2 1 * M 3 2 - M 2 2 * M 3 1)) -
      M 0 1 * (M 1 0 * (M 2 2 * M 3 3 - M 2 3 * M 3 2) -
               M 1 2 * (M 2 0 * M 3 3 - M 2 3 * M 3 0) +
               M 1 3 * (M 2 0 * M 3 2 - M 2 2 * M 3 0)) +
      M 0 2 * (M 1 0 * (M 2 1 * M 3 3 - M 2 3 * M 3 1) -
               M 1 1 * (M 2 0 * M 3 3 - M 2 3 * M 3 0) +
               M 1 3 * (M 2 0 * M 3 1 - M 2 1 * M 3 0)) -
      M 0 3 * (M 1 0 * (M 2 1 * M 3 2 - M 2 2 * M 3 1) -
               M 1 1 * (M 2 0 * M 3 2 - M 2 2 * M 3 0) +
               M 1 2 * (M 2 0 * M 3 1 - M 2 1 * M 3 0)) := by
  have hs0 : (Fin.succ (0 : Fin 3) : Fin 4) = 1 := rfl
  have hs1 : (Fin.succ (1 : Fin 3) : Fin 4) = 2 := rfl
  have hs2 : (Fin.succ (2 : Fin 3) : Fin 4) = 3 := rfl
  have ha00 : Fin.succAbove (0 : Fin 4) 0 = 1 := rfl
  have ha01 : Fin.succAbove (0 : Fin 4) 1 = 2 := rfl
  have ha02 : Fin.succAbove (0 : Fin 4) 2 = 3 := rfl
  have ha10 : Fin.succAbove (1 : Fin 4) 0 = 0 := rfl
  have ha11 : Fin.succAbove (1 : Fin 4) 1 = 2 := rfl
  have ha12 : Fin.succAbove (1 : Fin 4) 2 = 3 := rfl
  have ha20 : Fin.succAbove (2 : Fin 4) 0 = 0 := rfl
  have ha21 : Fin.succAbove (2 : Fin 4) 1 = 1 := rfl
  have ha22 : Fin.succAbove (2 : Fin 4) 2 = 3 := rfl
  have ha30 : Fin.succAbove (3 : Fin 4) 0 = 0 := rfl
  have ha31 : Fin.succAbove (3 : Fin 4) 1 = 1 := rfl
  have ha32 : Fin.succAbove (3 : Fin 4) 2 = 2 := rfl
  have hv3 : ((3 : Fin 4) : ℕ) = 3 := rfl
  rw [Matrix.det_succ_row_zero]
  simp only [Fin.sum_univ_four, Matrix.det_fin_three, Matrix.submatrix_apply, hs0, hs1, hs2,
    ha00, ha01, ha02, ha10, ha11, ha12, ha20, ha21, ha22, ha30, ha31, ha32, Fin.val_zero,
    Fin.val_one, Fin.val_two, hv3]
  ring

private theorem mat_mul_eq_one_comm {n R : Type*} [Fintype n] [DecidableEq n] [CommRing R]
    {A B : Matrix n n R} (h : A * B = 1) : B * A = 1 := by
  have hDet : A.det * B.det = 1 := by
    rw [← Matrix.det_mul, h, Matrix.det_one]
  have hAdj : A.adjugate = A.det • B := by
    calc
      A.adjugate = A.adjugate * (A * B) := by rw [h, Matrix.mul_one]
      _ = (A.adjugate * A) * B := (Matrix.mul_assoc _ _ _).symm
      _ = (A.det • (1 : Matrix n n R)) * B := by rw [Matrix.adjugate_mul]
      _ = A.det • B := by rw [Matrix.smul_mul, Matrix.one_mul]
  calc
    B * A = (1 : R) • (B * A) := (one_smul R _).symm
    _ = (B.det * A.det) • (B * A) := by rw [mul_comm B.det A.det, hDet]
    _ = B.det • ((A.det • B) * A) := by simp only [Matrix.smul_mul, smul_smul]
    _ = B.det • (A.adjugate * A) := by rw [← hAdj]
    _ = B.det • (A.det • (1 : Matrix n n R)) := by rw [Matrix.adjugate_mul]
    _ = (B.det * A.det) • (1 : Matrix n n R) := by simp only [smul_smul]
    _ = 1 := by rw [mul_comm B.det A.det, hDet, one_smul]

private theorem congP42_det_and_signature :
    congP42.det = -2 ∧
    congP42ᵀ * gram42 * congP42 = Matrix.diagonal ![-1, 1, 1, 1, 2, -2] ∧
    gram42.det = 1 ∧
    gram42ᵀ = gram42 := by
  let eMat : Matrix (Fin 6) (Fin 6) ℤ :=
    !![1, 0, 0, 0, 0, 0;
       0, 1, 0, 0, 0, 0;
       0, 0, 1, 0, 0, 0;
       0, 0, 0, 1, 0, 0;
       0, 0, 0, 0, 1, 0;
       0, 0, 0, 0, -1, 1]
  have hDetE : eMat.det = 1 := by
    rw [det_lowerTriangular_eq_prod_diag]
    · rw [Fin.prod_univ_six]; decide
    · intro i j hij; fin_cases i <;> fin_cases j <;> first | exact absurd hij (by decide) | decide
  have hDetEP : (eMat * congP42).det = -2 := by
    rw [det_upperTriangular_eq_prod_diag]
    · rw [Fin.prod_univ_six]; decide
    · intro i j hji; fin_cases i <;> fin_cases j <;> first | exact absurd hji (by decide) | decide
  have hDetP : congP42.det = -2 := by
    have hMul := Matrix.det_mul eMat congP42
    rw [hDetEP, hDetE, one_mul] at hMul
    exact hMul.symm
  have hCong : congP42ᵀ * gram42 * congP42 = Matrix.diagonal ![-1, 1, 1, 1, 2, -2] := by
    ext i j; fin_cases i <;> fin_cases j <;> decide
  have hDetG : gram42.det = 1 := by
    have hD := congrArg Matrix.det hCong
    rw [Matrix.det_mul, Matrix.det_mul, Matrix.det_transpose, hDetP, Matrix.det_diagonal,
      Fin.prod_univ_six] at hD
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val] at hD
    linarith
  have hSym : gram42ᵀ = gram42 := by
    ext i j; fin_cases i <;> fin_cases j <;> rfl
  exact ⟨hDetP, hCong, hDetG, hSym⟩

private theorem latticeBasis42_invariants :
    latticeBasis42.det = 2 ∧
    latticeGram42.det = 4 ∧
    (∀ i : Fin 6, (2 : ℤ) ∣ latticeGram42 i i) ∧
    twiceInvBasis42 * latticeBasis42 = (2 : ℤ) • 1 ∧
    (∀ w : Fin 6 → ℤ, isL42 w ↔ ∃ c : Fin 6 → ℤ, latticeBasis42.mulVec c = w) := by
  let lMat : Matrix (Fin 6) (Fin 6) ℤ :=
    !![1, 0, 0, 0, 0, 0;
       1, 1, 0, 0, 0, 0;
       1, 1, 1, 0, 0, 0;
       1, 1, 1, 1, 0, 0;
       0, 0, 0, 0, 1, 0;
       0, 0, 0, 0, 0, 1]
  have hDetL : lMat.det = 1 := by
    rw [det_lowerTriangular_eq_prod_diag]
    · rw [Fin.prod_univ_six]; decide
    · intro i j hij; fin_cases i <;> fin_cases j <;> first | exact absurd hij (by decide) | decide
  have hDetLB : (lMat * latticeBasis42).det = 2 := by
    rw [det_upperTriangular_eq_prod_diag]
    · rw [Fin.prod_univ_six]; decide
    · intro i j hji; fin_cases i <;> fin_cases j <;> first | exact absurd hji (by decide) | decide
  have hDetB : latticeBasis42.det = 2 := by
    have hMul := Matrix.det_mul lMat latticeBasis42
    rw [hDetLB, hDetL, one_mul] at hMul
    exact hMul.symm
  have hDetLG : latticeGram42.det = 4 := by
    unfold latticeGram42
    rw [Matrix.det_mul, Matrix.det_mul, Matrix.det_transpose, hDetB, congP42_det_and_signature.2.2.1]
    norm_num
  have hEvenDiag : ∀ i : Fin 6, (2 : ℤ) ∣ latticeGram42 i i := by
    intro i
    fin_cases i
    · exact ⟨0, by decide⟩
    · exact ⟨1, by decide⟩
    · exact ⟨1, by decide⟩
    · exact ⟨1, by decide⟩
    · exact ⟨0, by decide⟩
    · exact ⟨0, by decide⟩
  have hTwice : twiceInvBasis42 * latticeBasis42 = (2 : ℤ) • 1 := by
    ext i j; fin_cases i <;> fin_cases j <;> decide
  have hTwiceRight : latticeBasis42 * twiceInvBasis42 = (2 : ℤ) • 1 := by
    ext i j; fin_cases i <;> fin_cases j <;> decide
  have hSpan : ∀ w : Fin 6 → ℤ, isL42 w ↔ ∃ c : Fin 6 → ℤ, latticeBasis42.mulVec c = w := by
    intro w
    constructor
    · intro hw
      rcases hw with ⟨k, hk⟩
      let c : Fin 6 → ℤ := ![w 0, w 0 + w 1, k - w 3, k, w 4, w 5]
      have h2c : twiceInvBasis42.mulVec w = (2 : ℤ) • c := by
        ext i
        fin_cases i <;>
          simp [twiceInvBasis42, c, Matrix.mulVec, dotProduct, Fin.sum_univ_six] <;>
          linarith
      refine ⟨c, ?_⟩
      have hMul : (2 : ℤ) • (latticeBasis42.mulVec c) = (2 : ℤ) • w := by
        calc
          (2 : ℤ) • (latticeBasis42.mulVec c)
              = latticeBasis42.mulVec ((2 : ℤ) • c) := (Matrix.mulVec_smul _ _ _).symm
          _ = latticeBasis42.mulVec (twiceInvBasis42.mulVec w) := by rw [← h2c]
          _ = (latticeBasis42 * twiceInvBasis42).mulVec w := Matrix.mulVec_mulVec w _ _
          _ = ((2 : ℤ) • (1 : Matrix (Fin 6) (Fin 6) ℤ)).mulVec w := by rw [hTwiceRight]
          _ = (2 : ℤ) • w := by
                ext i
                fin_cases i <;> simp [Matrix.mulVec, dotProduct, Fin.sum_univ_six]
      ext i
      have hi := congrFun hMul i
      simp only [Pi.smul_apply, smul_eq_mul] at hi
      omega
    · rintro ⟨c, rfl⟩
      unfold isL42
      refine ⟨c 3, ?_⟩
      simp [latticeBasis42, Matrix.mulVec, dotProduct, Fin.sum_univ_six]
      ring
  exact ⟨hDetB, hDetLG, hEvenDiag, hTwice, hSpan⟩

private theorem int_sq_le_two_cases (x : ℤ) (hx : x ^ 2 ≤ 2) : x = -1 ∨ x = 0 ∨ x = 1 := by
  have h1 : -1 ≤ x := by nlinarith
  have h2 : x ≤ 1 := by nlinarith
  omega

private theorem minimalD4Vecs_complete_and_partition :
    Function.Injective minimalD4Vecs ∧
    (∀ i : Fin 24, euclidSq4 (minimalD4Vecs i) = 2) ∧
    (∀ v : Fin 4 → ℤ, euclidSq4 v = 2 → ∃ i : Fin 24, minimalD4Vecs i = v) ∧
    (Finset.univ.filter fun i : Fin 24 =>
      minimalD4Vecs i 0 = 1 ∧ minkowskiQuad (minimalD4Vecs i) = 0).card = 6 ∧
    (Finset.univ.filter fun i : Fin 24 =>
      minimalD4Vecs i 0 = 0 ∧ minkowskiQuad (minimalD4Vecs i) = 2).card = 12 ∧
    (Finset.univ.filter fun i : Fin 24 =>
      minimalD4Vecs i 0 = -1 ∧ minkowskiQuad (minimalD4Vecs i) = 0).card = 6 ∧
    (∀ i : Fin 24, minimalD4Vecs i 0 = 1 →
      minimalD4Vecs i 1 ^ 2 + minimalD4Vecs i 2 ^ 2 + minimalD4Vecs i 3 ^ 2 =
        minimalD4Vecs i 0 ^ 2) ∧
    (∀ i : Fin 6,
      minimalD4Vecs ⟨i.val, by omega⟩ 0 = 1 ∧
        minkowskiQuad (minimalD4Vecs ⟨i.val, by omega⟩) = 0) ∧
    (Finset.univ.filter fun p : Fin 6 × Fin 6 =>
      p.1 < p.2 ∧ spatialDistSq (minimalD4Vecs ⟨p.1.val, by omega⟩)
        (minimalD4Vecs ⟨p.2.val, by omega⟩) = 2).card = 12 ∧
    (Finset.univ.filter fun p : Fin 6 × Fin 6 =>
      p.1 < p.2 ∧ spatialDistSq (minimalD4Vecs ⟨p.1.val, by omega⟩)
        (minimalD4Vecs ⟨p.2.val, by omega⟩) = 4).card = 3 := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · have hDec : ∀ i j : Fin 24, (∀ k : Fin 4, minimalD4Vecs i k = minimalD4Vecs j k) → i = j := by
      decide
    intro i j hij
    exact hDec i j (congrFun hij)
  · intro i; fin_cases i <;> decide
  · intro v hv
    unfold euclidSq4 at hv
    have hvEq : v = ![v 0, v 1, v 2, v 3] := by
      ext k; fin_cases k <;> rfl
    have h0 : v 0 ^ 2 ≤ 2 := by nlinarith [sq_nonneg (v 1), sq_nonneg (v 2), sq_nonneg (v 3)]
    have h1 : v 1 ^ 2 ≤ 2 := by nlinarith [sq_nonneg (v 0), sq_nonneg (v 2), sq_nonneg (v 3)]
    have h2 : v 2 ^ 2 ≤ 2 := by nlinarith [sq_nonneg (v 0), sq_nonneg (v 1), sq_nonneg (v 3)]
    have h3 : v 3 ^ 2 ≤ 2 := by nlinarith [sq_nonneg (v 0), sq_nonneg (v 1), sq_nonneg (v 2)]
    rcases int_sq_le_two_cases (v 0) h0 with hv0 | hv0 | hv0 <;>
      rcases int_sq_le_two_cases (v 1) h1 with hv1 | hv1 | hv1 <;>
      rcases int_sq_le_two_cases (v 2) h2 with hv2 | hv2 | hv2 <;>
      rcases int_sq_le_two_cases (v 3) h3 with hv3 | hv3 | hv3
    all_goals
      simp only [hv0, hv1, hv2, hv3] at hv
      first
      | (norm_num at hv; done)
      | (rw [hvEq, hv0, hv1, hv2, hv3]; decide)
  · decide
  · decide
  · decide
  · intro i hi; fin_cases i <;> simp_all [minimalD4Vecs]
  · intro i; fin_cases i <;> decide
  · decide
  · decide

private theorem parity_integrality_iff (v : Fin 4 → ℤ) :
    (2 : ℤ) ∣ minkowskiQuad v ↔ isD31 v := by
  unfold minkowskiQuad isD31
  have hDiff : ∀ x : ℤ, (2 : ℤ) ∣ (x ^ 2 - x) := by
    intro x
    rcases Int.even_or_odd x with ⟨k, rfl⟩ | ⟨k, rfl⟩
    · exact ⟨2 * k ^ 2 - k, by ring⟩
    · exact ⟨2 * k ^ 2 + k, by ring⟩
  have hSum :
      (2 : ℤ) ∣ (-(v 0 ^ 2 - v 0) - 2 * v 0 + (v 1 ^ 2 - v 1) + (v 2 ^ 2 - v 2) + (v 3 ^ 2 - v 3)) := by
    rcases hDiff (v 0) with ⟨a0, ha0⟩
    rcases hDiff (v 1) with ⟨a1, ha1⟩
    rcases hDiff (v 2) with ⟨a2, ha2⟩
    rcases hDiff (v 3) with ⟨a3, ha3⟩
    exact ⟨-a0 - v 0 + a1 + a2 + a3, by linarith⟩
  have hId :
      (-(v 0) ^ 2 + (v 1) ^ 2 + (v 2) ^ 2 + (v 3) ^ 2) - (v 0 + v 1 + v 2 + v 3) =
        -(v 0 ^ 2 - v 0) - 2 * v 0 + (v 1 ^ 2 - v 1) + (v 2 ^ 2 - v 2) + (v 3 ^ 2 - v 3) := by
    ring
  rw [← hId] at hSum
  constructor
  · intro hQ
    rcases hQ with ⟨q, hq⟩
    rcases hSum with ⟨d, hd⟩
    exact ⟨q - d, by linarith⟩
  · intro hS
    rcases hS with ⟨s, hs⟩
    rcases hSum with ⟨d, hd⟩
    exact ⟨s + d, by linarith⟩

private theorem odd_parity_counterexample :
    minkowskiQuad ![1, 0, 0, 0] = -1 ∧
    ¬ ((2 : ℤ) ∣ minkowskiQuad ![1, 0, 0, 0]) ∧
    ¬ isD31 ![1, 0, 0, 0] := by
  refine ⟨by decide, ?_, ?_⟩
  · intro ⟨k, hk⟩
    have hv : minkowskiQuad ![1, 0, 0, 0] = -1 := by decide
    omega
  · intro ⟨k, hk⟩
    simp at hk
    omega

private theorem eichlerSiegel_two_mul_half (v : Fin 4 → ℤ) (hv : isD31 v) :
    2 * (minkowskiQuad v / 2) = minkowskiQuad v := by
  have hDiv : (2 : ℤ) ∣ minkowskiQuad v := (parity_integrality_iff v).mpr hv
  exact Int.mul_ediv_cancel' hDiv

private theorem eichlerSiegel_det (v : Fin 4 → ℤ) : (eichlerSiegel v).det = 1 := by
  let lMat : Matrix (Fin 6) (Fin 6) ℤ :=
    !![1, 0, 0, 0, 0, 0;
       0, 1, 0, 0, 0, 0;
       0, 0, 1, 0, 0, 0;
       0, 0, 0, 1, 0, 0;
       -v 0, v 1, v 2, v 3, 1, 0;
       0, 0, 0, 0, 0, 1]
  have hDetL : lMat.det = 1 := by
    rw [det_lowerTriangular_eq_prod_diag]
    · rw [Fin.prod_univ_six]; simp [lMat]
    · intro i j hij; fin_cases i <;> fin_cases j <;> first | exact absurd hij (by decide) | simp [lMat]
  have hDetLT : (lMat * eichlerSiegel v).det = 1 := by
    rw [det_upperTriangular_eq_prod_diag]
    · rw [Fin.prod_univ_six]
      simp [lMat, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six]
    · intro i j hji
      fin_cases i <;> fin_cases j <;>
        first
        | exact absurd hji (by decide)
        | simp [lMat, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six]
  have hMul := Matrix.det_mul lMat (eichlerSiegel v)
  rw [hDetLT, hDetL, one_mul] at hMul
  exact hMul.symm

private theorem eichlerSiegel_gram_and_cusp (v : Fin 4 → ℤ) (hv : isD31 v) :
    (eichlerSiegel v)ᵀ * gram42 * eichlerSiegel v = gram42 ∧
    (eichlerSiegel v).mulVec cuspUInf = cuspUInf ∧
    (∀ w : Fin 6 → ℤ, isL42 w → isL42 ((eichlerSiegel v).mulVec w)) := by
  have hHalf := eichlerSiegel_two_mul_half v hv
  refine ⟨?_, ?_, ?_⟩
  · have hHalfExp : 2 * (minkowskiQuad v / 2) = -(v 0) ^ 2 + (v 1) ^ 2 + (v 2) ^ 2 + (v 3) ^ 2 :=
      hHalf
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [eichlerSiegel, gram42, Matrix.mul_apply, Fin.sum_univ_six]
    linear_combination -hHalfExp
  · ext i
    fin_cases i <;>
      simp [eichlerSiegel, cuspUInf, Matrix.mulVec, dotProduct, Fin.sum_univ_six]
  · intro w hw
    rcases hv with ⟨kv, hkv⟩
    rcases hw with ⟨kw, hkw⟩
    unfold isL42
    have hSum :
        (eichlerSiegel v).mulVec w 0 + (eichlerSiegel v).mulVec w 1 +
          (eichlerSiegel v).mulVec w 2 + (eichlerSiegel v).mulVec w 3 =
          (w 0 + w 1 + w 2 + w 3) + w 5 * (v 0 + v 1 + v 2 + v 3) := by
      simp [eichlerSiegel, Matrix.mulVec, dotProduct, Fin.sum_univ_six]
      ring
    rw [hSum, hkw, hkv]
    exact ⟨kw + w 5 * kv, by ring⟩

private theorem eichlerSiegel_mul (v w : Fin 4 → ℤ) (hv : isD31 v) (hw : isD31 w) :
    eichlerSiegel v * eichlerSiegel w = eichlerSiegel (v + w) := by
  have hvh := eichlerSiegel_two_mul_half v hv
  have hwh := eichlerSiegel_two_mul_half w hw
  have hvw : isD31 (v + w) := by
    rcases hv with ⟨kv, hkv⟩
    rcases hw with ⟨kw, hkw⟩
    exact ⟨kv + kw, by simp only [Pi.add_apply]; linarith⟩
  have hvwh := eichlerSiegel_two_mul_half (v + w) hvw
  have hSumHalf :
      minkowskiQuad (v + w) / 2 =
        minkowskiQuad v / 2 + minkowskiQuad w / 2 + minkowskiPair v w := by
    have hExp : minkowskiQuad (v + w) = minkowskiQuad v + minkowskiQuad w + 2 * minkowskiPair v w := by
      unfold minkowskiQuad minkowskiPair
      simp only [Pi.add_apply]
      ring
    omega
  have hSumHalfExp :
      minkowskiQuad (v + w) / 2 =
        minkowskiQuad v / 2 + minkowskiQuad w / 2 +
          (-(v 0 * w 0) + v 1 * w 1 + v 2 * w 2 + v 3 * w 3) := hSumHalf
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six] <;>
    first | (ring; done) | linear_combination hSumHalfExp

private theorem eichlerSiegel_unipotent :
    (∀ v : Fin 4 → ℤ, (eichlerSiegel v - 1) ^ 2 = 0 ↔ minkowskiQuad v = 0) ∧
    (∀ v : Fin 4 → ℤ, v ≠ 0 → eichlerSiegel v - 1 ≠ 0) ∧
    (∀ v : Fin 4 → ℤ, isD31 v → (eichlerSiegel v - 1) ^ 3 = 0) ∧
    (eichlerSiegel rootD3 - 1) ^ 2 ≠ 0 := by
  have hSq : ∀ v : Fin 4 → ℤ, ∀ i j : Fin 6,
      (((eichlerSiegel v - 1 : Matrix (Fin 6) (Fin 6) ℤ) ^ 2)) i j =
        if i = 4 ∧ j = 5 then -minkowskiQuad v else 0 := by
    intro v i j
    rw [sq]
    fin_cases i <;> fin_cases j <;>
      simp [eichlerSiegel, minkowskiQuad, Matrix.mul_apply, Fin.sum_univ_six]
    ring
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro v
    constructor
    · intro hZero
      have h45 := congrArg (fun M : Matrix (Fin 6) (Fin 6) ℤ => M 4 5) hZero
      rw [hSq v 4 5] at h45
      simp at h45
      exact h45
    · intro hq
      ext i j
      rw [hSq v i j, hq]
      simp
  · intro v hv hZero
    apply hv
    ext k
    have hk := congrArg (fun M : Matrix (Fin 6) (Fin 6) ℤ => M ⟨k.val, by omega⟩ 5) hZero
    fin_cases k <;> simp [eichlerSiegel] at hk <;> exact hk
  · intro v _
    ext i j
    rw [pow_succ]
    simp only [Matrix.mul_apply, Matrix.zero_apply, Fin.sum_univ_six, hSq]
    fin_cases i <;> fin_cases j <;>
      simp [eichlerSiegel, Matrix.sub_apply]
  · intro hZero
    have h45 := congrArg (fun M : Matrix (Fin 6) (Fin 6) ℤ => M 4 5) hZero
    rw [hSq rootD3 4 5] at h45
    simp [rootD3, minkowskiQuad] at h45

private theorem lorentz_poincare_semidirect (Λ : Matrix (Fin 4) (Fin 4) ℤ)
    (hΛ : Λᵀ * eta4 * Λ = eta4) (v : Fin 4 → ℤ) (_hv : isD31 v) :
    embed46 Λ * eichlerSiegel v * embed46 (lorentzInv4 Λ) = eichlerSiegel (Λ.mulVec v) := by
  have hEtaSq : eta4 * eta4 = 1 := by
    ext i j; fin_cases i <;> fin_cases j <;> decide
  have hLeftInv : lorentzInv4 Λ * Λ = 1 := by
    unfold lorentzInv4
    calc
      eta4 * Λᵀ * eta4 * Λ = eta4 * (Λᵀ * eta4 * Λ) := by simp only [Matrix.mul_assoc]
      _ = eta4 * eta4 := by rw [hΛ]
      _ = 1 := hEtaSq
  have hRightInv : Λ * lorentzInv4 Λ = 1 :=
    mat_mul_eq_one_comm hLeftInv
  have hQuadPres : minkowskiQuad (Λ.mulVec v) = minkowskiQuad v := by
    have hDot : ∀ u : Fin 4 → ℤ, minkowskiQuad u = u ⬝ᵥ (eta4.mulVec u) := by
      intro u
      unfold minkowskiQuad eta4
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_four]
      ring
    rw [hDot (Λ.mulVec v), hDot v]
    have hAssoc : (Λ.mulVec v) ⬝ᵥ (eta4.mulVec (Λ.mulVec v)) = v ⬝ᵥ ((Λᵀ * eta4 * Λ).mulVec v) := by
      calc
        (Λ.mulVec v) ⬝ᵥ (eta4.mulVec (Λ.mulVec v))
            = (eta4.mulVec (Λ.mulVec v)) ⬝ᵥ (Λ.mulVec v) := dotProduct_comm _ _
        _ = ((eta4.mulVec (Λ.mulVec v)) ᵥ* Λ) ⬝ᵥ v := Matrix.dotProduct_mulVec _ _ _
        _ = (Λᵀ.mulVec (eta4.mulVec (Λ.mulVec v))) ⬝ᵥ v := by rw [← Matrix.mulVec_transpose]
        _ = v ⬝ᵥ (Λᵀ.mulVec (eta4.mulVec (Λ.mulVec v))) := dotProduct_comm _ _
        _ = v ⬝ᵥ ((Λᵀ * eta4 * Λ).mulVec v) := by
              rw [Matrix.mulVec_mulVec, Matrix.mulVec_mulVec, Matrix.mul_assoc]
    rw [hAssoc, hΛ]
  have hRI : ∀ a b : Fin 4,
      Λ a 0 * lorentzInv4 Λ 0 b + Λ a 1 * lorentzInv4 Λ 1 b +
        Λ a 2 * lorentzInv4 Λ 2 b + Λ a 3 * lorentzInv4 Λ 3 b = if a = b then 1 else 0 := by
    intro a b
    have h := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℤ => M a b) hRightInv
    simpa [Matrix.mul_apply, Fin.sum_univ_four, Matrix.one_apply, add_assoc] using h
  have hInvEntry : ∀ j k : Fin 4,
      lorentzInv4 Λ j k = (if j = 0 then -1 else 1) * Λ k j * (if k = 0 then -1 else 1) := by
    intro j k
    unfold lorentzInv4 eta4
    fin_cases j <;> fin_cases k <;>
      simp [Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_four]
  have hRow4 : ∀ k : Fin 4,
      v 0 * lorentzInv4 Λ 0 k - v 1 * lorentzInv4 Λ 1 k -
        v 2 * lorentzInv4 Λ 2 k - v 3 * lorentzInv4 Λ 3 k =
      if k = 0 then Λ.mulVec v 0 else -Λ.mulVec v k := by
    intro k
    fin_cases k <;>
      (simp only [hInvEntry, Matrix.mulVec, dotProduct, Fin.sum_univ_four]; norm_num; ring)
  let mLeft : Matrix (Fin 6) (Fin 6) ℤ :=
    !![Λ 0 0, Λ 0 1, Λ 0 2, Λ 0 3, 0, Λ.mulVec v 0;
       Λ 1 0, Λ 1 1, Λ 1 2, Λ 1 3, 0, Λ.mulVec v 1;
       Λ 2 0, Λ 2 1, Λ 2 2, Λ 2 3, 0, Λ.mulVec v 2;
       Λ 3 0, Λ 3 1, Λ 3 2, Λ 3 3, 0, Λ.mulVec v 3;
       v 0, -v 1, -v 2, -v 3, 1, -(minkowskiQuad v / 2);
       0, 0, 0, 0, 0, 1]
  have hStep1 : embed46 Λ * eichlerSiegel v = mLeft := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [embed46, eichlerSiegel, mLeft, Matrix.mul_apply, Fin.sum_univ_six, Matrix.mulVec,
        dotProduct, Fin.sum_univ_four]
  rw [hStep1]
  ext i j
  fin_cases i <;> fin_cases j
  · have h := hRI 0 0; simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six] at h ⊢; linarith
  · have h := hRI 0 1; simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six] at h ⊢; linarith
  · have h := hRI 0 2; simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six] at h ⊢; linarith
  · have h := hRI 0 3; simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six] at h ⊢; linarith
  · simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six]
  · simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six]
  · have h := hRI 1 0; simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six] at h ⊢; linarith
  · have h := hRI 1 1; simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six] at h ⊢; linarith
  · have h := hRI 1 2; simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six] at h ⊢; linarith
  · have h := hRI 1 3; simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six] at h ⊢; linarith
  · simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six]
  · simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six]
  · have h := hRI 2 0; simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six] at h ⊢; linarith
  · have h := hRI 2 1; simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six] at h ⊢; linarith
  · have h := hRI 2 2; simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six] at h ⊢; linarith
  · have h := hRI 2 3; simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six] at h ⊢; linarith
  · simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six]
  · simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six]
  · have h := hRI 3 0; simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six] at h ⊢; linarith
  · have h := hRI 3 1; simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six] at h ⊢; linarith
  · have h := hRI 3 2; simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six] at h ⊢; linarith
  · have h := hRI 3 3; simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six] at h ⊢; linarith
  · simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six]
  · simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six]
  · have h := hRow4 0; simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six] at h ⊢; linarith
  · have h := hRow4 1; simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six] at h ⊢; linarith
  · have h := hRow4 2; simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six] at h ⊢; linarith
  · have h := hRow4 3; simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six] at h ⊢; linarith
  · simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six]
  · simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six, hQuadPres]
  · simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six]
  · simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six]
  · simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six]
  · simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six]
  · simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six]
  · simp [mLeft, embed46, eichlerSiegel, Matrix.mul_apply, Fin.sum_univ_six]

private theorem conformal_inversions_and_special_conformal :
    conformalJᵀ * gram42 * conformalJ = gram42 ∧
    conformalJ.det = -1 ∧
    conformalJ ^ 2 = 1 ∧
    conformalJ.mulVec cuspUInf = cuspUZero ∧
    conformalJ.mulVec cuspUZero = cuspUInf ∧
    (∀ w : Fin 6 → ℤ, isL42 w → isL42 (conformalJ.mulVec w)) ∧
    properConformalJPlusᵀ * gram42 * properConformalJPlus = gram42 ∧
    properConformalJPlus.det = 1 ∧
    properConformalJPlus ^ 2 = 1 ∧
    properConformalJPlus.mulVec cuspUInf = cuspUZero ∧
    properConformalJPlus.mulVec cuspUZero = cuspUInf ∧
    (∀ w : Fin 6 → ℤ, isL42 w → isL42 (properConformalJPlus.mulVec w)) ∧
    (∀ v : Fin 4 → ℤ, isD31 v →
      (specialConformal v)ᵀ * gram42 * specialConformal v = gram42 ∧
      (specialConformal v).det = 1 ∧
      (specialConformal v).mulVec cuspUZero = cuspUZero ∧
      (∀ w : Fin 6 → ℤ, isL42 w → isL42 ((specialConformal v).mulVec w))) ∧
    (∀ v w : Fin 4 → ℤ, isD31 v → isD31 w →
      specialConformal v * specialConformal w = specialConformal (v + w)) := by
  have hJG : conformalJᵀ * gram42 * conformalJ = gram42 := by
    ext i j; fin_cases i <;> fin_cases j <;> decide
  have hJSq : conformalJ ^ 2 = 1 := by
    rw [sq]; ext i j; fin_cases i <;> fin_cases j <;> decide
  have hJDet : conformalJ.det = -1 := by
    have hJP : conformalJ = gram42 * Matrix.diagonal ![-1, 1, 1, 1, 1, 1] := by
      ext i j; fin_cases i <;> fin_cases j <;> decide
    rw [hJP, Matrix.det_mul, congP42_det_and_signature.2.2.1, Matrix.det_diagonal, Fin.prod_univ_six]
    decide
  have hJInf : conformalJ.mulVec cuspUInf = cuspUZero := by
    ext i; fin_cases i <;> decide
  have hJZero : conformalJ.mulVec cuspUZero = cuspUInf := by
    ext i; fin_cases i <;> decide
  have hJL42 : ∀ w : Fin 6 → ℤ, isL42 w → isL42 (conformalJ.mulVec w) := by
    intro w ⟨k, hk⟩
    unfold isL42
    refine ⟨k, ?_⟩
    have hSum :
        conformalJ.mulVec w 0 + conformalJ.mulVec w 1 +
          conformalJ.mulVec w 2 + conformalJ.mulVec w 3 =
          w 0 + w 1 + w 2 + w 3 := by
      simp [conformalJ, Matrix.mulVec, dotProduct, Fin.sum_univ_six]
    rw [hSum, hk]
  have hJpG : properConformalJPlusᵀ * gram42 * properConformalJPlus = gram42 := by
    ext i j; fin_cases i <;> fin_cases j <;> decide
  have hJpSq : properConformalJPlus ^ 2 = 1 := by
    rw [sq]; ext i j; fin_cases i <;> fin_cases j <;> decide
  have hJpDet : properConformalJPlus.det = 1 := by
    have hEq : properConformalJPlus = gram42 := by
      ext i j; fin_cases i <;> fin_cases j <;> decide
    rw [hEq]
    exact congP42_det_and_signature.2.2.1
  have hJpInf : properConformalJPlus.mulVec cuspUInf = cuspUZero := by
    ext i; fin_cases i <;> decide
  have hJpZero : properConformalJPlus.mulVec cuspUZero = cuspUInf := by
    ext i; fin_cases i <;> decide
  have hJpL42 : ∀ w : Fin 6 → ℤ, isL42 w → isL42 (properConformalJPlus.mulVec w) := by
    intro w ⟨k, hk⟩
    unfold isL42
    refine ⟨k - w 0, ?_⟩
    have hSum :
        properConformalJPlus.mulVec w 0 + properConformalJPlus.mulVec w 1 +
          properConformalJPlus.mulVec w 2 + properConformalJPlus.mulVec w 3 =
          -w 0 + w 1 + w 2 + w 3 := by
      simp [properConformalJPlus, Matrix.mulVec, dotProduct, Fin.sum_univ_six]
    linarith
  refine ⟨hJG, hJDet, hJSq, hJInf, hJZero, hJL42, hJpG, hJpDet, hJpSq, hJpInf, hJpZero, hJpL42, ?_, ?_⟩
  · intro v hv
    have hTG := (eichlerSiegel_gram_and_cusp v hv).1
    have hTC := (eichlerSiegel_gram_and_cusp v hv).2.1
    have hTL := (eichlerSiegel_gram_and_cusp v hv).2.2
    refine ⟨?_, ?_, ?_, ?_⟩
    · unfold specialConformal
      calc
        (conformalJ * eichlerSiegel v * conformalJ)ᵀ * gram42 *
            (conformalJ * eichlerSiegel v * conformalJ)
            = conformalJᵀ * (eichlerSiegel v)ᵀ * (conformalJᵀ * gram42 * conformalJ) *
                eichlerSiegel v * conformalJ := by
                simp only [Matrix.transpose_mul, Matrix.mul_assoc]
        _ = conformalJᵀ * ((eichlerSiegel v)ᵀ * gram42 * eichlerSiegel v) * conformalJ := by
              rw [hJG]; simp only [Matrix.mul_assoc]
        _ = conformalJᵀ * gram42 * conformalJ := by rw [hTG]
        _ = gram42 := hJG
    · unfold specialConformal
      rw [Matrix.det_mul, Matrix.det_mul, hJDet, eichlerSiegel_det]
      norm_num
    · unfold specialConformal
      rw [Matrix.mul_assoc, ← Matrix.mulVec_mulVec, ← Matrix.mulVec_mulVec, hJZero, hTC, hJInf]
    · intro w hw
      unfold specialConformal
      rw [Matrix.mul_assoc, ← Matrix.mulVec_mulVec, ← Matrix.mulVec_mulVec]
      exact hJL42 _ (hTL _ (hJL42 w hw))
  · intro v w hv hw
    unfold specialConformal
    have hJ2 : conformalJ * conformalJ = 1 := by rwa [sq] at hJSq
    calc
      conformalJ * eichlerSiegel v * conformalJ * (conformalJ * eichlerSiegel w * conformalJ)
          = conformalJ * eichlerSiegel v * (conformalJ * conformalJ) * eichlerSiegel w * conformalJ := by
              simp only [Matrix.mul_assoc]
      _ = conformalJ * (eichlerSiegel v * eichlerSiegel w) * conformalJ := by
            rw [hJ2, Matrix.mul_one]; simp only [Matrix.mul_assoc]
      _ = conformalJ * eichlerSiegel (v + w) * conformalJ := by
            rw [eichlerSiegel_mul v w hv hw]

private theorem hyperbolicH_invariants_and_golden_phi4 :
    hyperbolicHᵀ * gram42 * hyperbolicH = gram42 ∧
    hyperbolicH.det = 1 ∧
    (∀ w : Fin 6 → ℤ, isL42 w → isL42 (hyperbolicH.mulVec w)) ∧
    Matrix.trace hyperbolicH = 11 ∧
    (hyperbolicH - 1) * (hyperbolicH ^ 2 - (7 : ℤ) • hyperbolicH + 1) = 0 ∧
    hyperbolicH - 1 ≠ 0 ∧
    hyperbolicH ^ 2 - (7 : ℤ) • hyperbolicH + 1 ≠ 0 ∧
    Real.goldenRatio ^ 4 = (7 + 3 * Real.sqrt 5) / 2 ∧
    (Real.goldenRatio ^ 4) ^ 2 - 7 * Real.goldenRatio ^ 4 + 1 = 0 := by
  have hRoot : isD31 rootD3 := ⟨1, by decide⟩
  have hNegRoot : isD31 (-rootD3) := ⟨-1, by decide⟩
  have hTG := (eichlerSiegel_gram_and_cusp rootD3 hRoot).1
  have hTL := (eichlerSiegel_gram_and_cusp rootD3 hRoot).2.2
  rcases conformal_inversions_and_special_conformal with
    ⟨_, _, _, _, _, _, _, _, _, _, _, _, hKProps, _⟩
  rcases hKProps (-rootD3) hNegRoot with ⟨hKG, hKDet, _, hKL42⟩
  have hHG : hyperbolicHᵀ * gram42 * hyperbolicH = gram42 := by
    unfold hyperbolicH
    calc
      (eichlerSiegel rootD3 * specialConformal (-rootD3))ᵀ * gram42 *
          (eichlerSiegel rootD3 * specialConformal (-rootD3))
          = (specialConformal (-rootD3))ᵀ * ((eichlerSiegel rootD3)ᵀ * gram42 * eichlerSiegel rootD3) *
              specialConformal (-rootD3) := by
              simp only [Matrix.transpose_mul, Matrix.mul_assoc]
      _ = (specialConformal (-rootD3))ᵀ * gram42 * specialConformal (-rootD3) := by rw [hTG]
      _ = gram42 := hKG
  have hHDet : hyperbolicH.det = 1 := by
    unfold hyperbolicH
    rw [Matrix.det_mul, eichlerSiegel_det, hKDet, mul_one]
  have hHL42 : ∀ w : Fin 6 → ℤ, isL42 w → isL42 (hyperbolicH.mulVec w) := by
    intro w hw
    unfold hyperbolicH
    rw [← Matrix.mulVec_mulVec]
    exact hTL _ (hKL42 w hw)
  have hHTr : Matrix.trace hyperbolicH = 11 := by decide
  have hMinPoly : (hyperbolicH - 1) * (hyperbolicH ^ 2 - (7 : ℤ) • hyperbolicH + 1) = 0 := by
    rw [sq]; ext i j; fin_cases i <;> fin_cases j <;> decide
  have hNe1 : hyperbolicH - 1 ≠ 0 := by
    intro h
    have h44 := congrArg (fun M : Matrix (Fin 6) (Fin 6) ℤ => M 4 4) h
    revert h44; decide
  have hNe2 : hyperbolicH ^ 2 - (7 : ℤ) • hyperbolicH + 1 ≠ 0 := by
    intro h
    have h00 := congrArg (fun M : Matrix (Fin 6) (Fin 6) ℤ => M 0 0) h
    rw [sq] at h00
    revert h00; decide
  have hSq5 : Real.sqrt 5 ^ 2 = 5 := Real.sq_sqrt (by norm_num)
  have hPhi4 : Real.goldenRatio ^ 4 = (7 + 3 * Real.sqrt 5) / 2 := by
    unfold Real.goldenRatio
    have hExp : ((1 + Real.sqrt 5) / 2) ^ 4 =
        (1 + 4 * Real.sqrt 5 + 6 * Real.sqrt 5 ^ 2 + 4 * Real.sqrt 5 ^ 2 * Real.sqrt 5 +
          (Real.sqrt 5 ^ 2) ^ 2) / 16 := by ring
    rw [hExp, hSq5]
    ring
  have hPhi4Quad : (Real.goldenRatio ^ 4) ^ 2 - 7 * Real.goldenRatio ^ 4 + 1 = 0 := by
    rw [hPhi4]
    have hExp : ((7 + 3 * Real.sqrt 5) / 2) ^ 2 - 7 * ((7 + 3 * Real.sqrt 5) / 2) + 1 =
        (9 * Real.sqrt 5 ^ 2 - 45) / 4 := by ring
    rw [hExp, hSq5]
    norm_num
  exact ⟨hHG, hHDet, hHL42, hHTr, hMinPoly, hNe1, hNe2, hPhi4, hPhi4Quad⟩

/-! ## Section 2: Integer Lorentz Boosts, Zariski Rank-6 Lie Algebra, and Penrose Twistor `SU(2, 2)` Lift -/

private theorem pure_axis_integer_boost_nogo (a b : ℤ) (h : a ^ 2 - b ^ 2 = 1) :
    (a = 1 ∨ a = -1) ∧ b = 0 := by
  have hFac : (a - b) * (a + b) = 1 := by linarith
  rcases Int.mul_eq_one_iff_eq_one_or_neg_one.mp hFac with ⟨h1, h2⟩ | ⟨h1, h2⟩
  · exact ⟨Or.inl (by omega), by omega⟩
  · exact ⟨Or.inr (by omega), by omega⟩

private theorem odd_col_sums_preserve_d31 (Λ : Matrix (Fin 4) (Fin 4) ℤ)
    (hCols : ∀ j : Fin 4, ¬ ((2 : ℤ) ∣ (Λ 0 j + Λ 1 j + Λ 2 j + Λ 3 j))) :
    ∀ v : Fin 4 → ℤ, isD31 v → isD31 (Λ.mulVec v) := by
  intro v hv
  have hOdd : ∀ j : Fin 4, ∃ m : ℤ, Λ 0 j + Λ 1 j + Λ 2 j + Λ 3 j = 2 * m + 1 := by
    intro j
    rcases Int.even_or_odd (Λ 0 j + Λ 1 j + Λ 2 j + Λ 3 j) with ⟨m, hm⟩ | ⟨m, hm⟩
    · exfalso; exact hCols j ⟨m, by omega⟩
    · exact ⟨m, hm⟩
  rcases hOdd 0 with ⟨m0, hm0⟩
  rcases hOdd 1 with ⟨m1, hm1⟩
  rcases hOdd 2 with ⟨m2, hm2⟩
  rcases hOdd 3 with ⟨m3, hm3⟩
  rcases hv with ⟨k, hk⟩
  unfold isD31
  have hSum :
      Λ.mulVec v 0 + Λ.mulVec v 1 + Λ.mulVec v 2 + Λ.mulVec v 3 =
        (Λ 0 0 + Λ 1 0 + Λ 2 0 + Λ 3 0) * v 0 +
        (Λ 0 1 + Λ 1 1 + Λ 2 1 + Λ 3 1) * v 1 +
        (Λ 0 2 + Λ 1 2 + Λ 2 2 + Λ 3 2) * v 2 +
        (Λ 0 3 + Λ 1 3 + Λ 2 3 + Λ 3 3) * v 3 := by
    simp [Matrix.mulVec, dotProduct, Fin.sum_univ_four]
    ring
  rw [hSum, hm0, hm1, hm2, hm3]
  exact ⟨m0 * v 0 + m1 * v 1 + m2 * v 2 + m3 * v 3 + k, by linarith⟩

private theorem nonneg_boost_strictMono_and_injective (Λ : Matrix (Fin 4) (Fin 4) ℤ)
    (hNonneg : ∀ i j : Fin 4, 0 ≤ Λ i j) (hDiag : 2 ≤ Λ 0 0) :
    StrictMono (fun n : ℕ => (Λ ^ n) 0 0) ∧ Function.Injective (fun n : ℕ => Λ ^ n) := by
  have hInv : ∀ n : ℕ, (∀ i j : Fin 4, 0 ≤ (Λ ^ n) i j) ∧ 1 ≤ (Λ ^ n) 0 0 := by
    intro n
    induction n with
    | zero =>
      refine ⟨fun i j => ?_, by simp⟩
      simp only [pow_zero, Matrix.one_apply]
      split_ifs <;> norm_num
    | succ k ih =>
      refine ⟨fun i j => ?_, ?_⟩
      · rw [pow_succ', Matrix.mul_apply]
        exact Finset.sum_nonneg fun m _ => mul_nonneg (hNonneg i m) (ih.1 m j)
      · rw [pow_succ', Matrix.mul_apply, Fin.sum_univ_four]
        have h1 : 0 ≤ Λ 0 1 * (Λ ^ k) 1 0 := mul_nonneg (hNonneg 0 1) (ih.1 1 0)
        have h2 : 0 ≤ Λ 0 2 * (Λ ^ k) 2 0 := mul_nonneg (hNonneg 0 2) (ih.1 2 0)
        have h3 : 0 ≤ Λ 0 3 * (Λ ^ k) 3 0 := mul_nonneg (hNonneg 0 3) (ih.1 3 0)
        nlinarith [hDiag, ih.2]
  have hStrict : StrictMono (fun n : ℕ => (Λ ^ n) 0 0) := by
    apply strictMono_nat_of_lt_succ
    intro n
    rw [pow_succ', Matrix.mul_apply, Fin.sum_univ_four]
    have h1 : 0 ≤ Λ 0 1 * (Λ ^ n) 1 0 := mul_nonneg (hNonneg 0 1) ((hInv n).1 1 0)
    have h2 : 0 ≤ Λ 0 2 * (Λ ^ n) 2 0 := mul_nonneg (hNonneg 0 2) ((hInv n).1 2 0)
    have h3 : 0 ≤ Λ 0 3 * (Λ ^ n) 3 0 := mul_nonneg (hNonneg 0 3) ((hInv n).1 3 0)
    nlinarith [hDiag, (hInv n).2]
  have hInj : Function.Injective (fun n : ℕ => Λ ^ n) := by
    intro m n hEq
    exact hStrict.injective (congrArg (fun M : Matrix (Fin 4) (Fin 4) ℤ => M 0 0) hEq)
  exact ⟨hStrict, hInj⟩

private theorem integer_boosts_invariants :
    (boostXYᵀ * eta4 * boostXY = eta4 ∧ boostXY.det = 1 ∧ boostXY 0 0 = 3 ∧ 0 < boostXY 0 0 ∧
      StrictMono (fun n : ℕ => (boostXY ^ n) 0 0) ∧
      Function.Injective (fun n : ℕ => boostXY ^ n) ∧
      ∀ v : Fin 4 → ℤ, isD31 v → isD31 (boostXY.mulVec v)) ∧
    (boostYZᵀ * eta4 * boostYZ = eta4 ∧ boostYZ.det = 1 ∧ boostYZ 0 0 = 3 ∧ 0 < boostYZ 0 0 ∧
      StrictMono (fun n : ℕ => (boostYZ ^ n) 0 0) ∧
      Function.Injective (fun n : ℕ => boostYZ ^ n) ∧
      ∀ v : Fin 4 → ℤ, isD31 v → isD31 (boostYZ.mulVec v)) ∧
    (boostZXᵀ * eta4 * boostZX = eta4 ∧ boostZX.det = 1 ∧ boostZX 0 0 = 3 ∧ 0 < boostZX 0 0 ∧
      StrictMono (fun n : ℕ => (boostZX ^ n) 0 0) ∧
      Function.Injective (fun n : ℕ => boostZX ^ n) ∧
      ∀ v : Fin 4 → ℤ, isD31 v → isD31 (boostZX.mulVec v)) ∧
    (boost111ᵀ * eta4 * boost111 = eta4 ∧ boost111.det = 1 ∧ boost111 0 0 = 7 ∧ 0 < boost111 0 0 ∧
      StrictMono (fun n : ℕ => (boost111 ^ n) 0 0) ∧
      Function.Injective (fun n : ℕ => boost111 ^ n) ∧
      ∀ v : Fin 4 → ℤ, isD31 v → isD31 (boost111.mulVec v)) := by
  have hInfXY := nonneg_boost_strictMono_and_injective boostXY
    (fun i j => by fin_cases i <;> fin_cases j <;> decide) (by decide)
  have hInfYZ := nonneg_boost_strictMono_and_injective boostYZ
    (fun i j => by fin_cases i <;> fin_cases j <;> decide) (by decide)
  have hInfZX := nonneg_boost_strictMono_and_injective boostZX
    (fun i j => by fin_cases i <;> fin_cases j <;> decide) (by decide)
  have hInf111 := nonneg_boost_strictMono_and_injective boost111
    (fun i j => by fin_cases i <;> fin_cases j <;> decide) (by decide)
  refine ⟨⟨?_, ?_, by decide, by decide, hInfXY.1, hInfXY.2, ?_⟩,
    ⟨?_, ?_, by decide, by decide, hInfYZ.1, hInfYZ.2, ?_⟩,
    ⟨?_, ?_, by decide, by decide, hInfZX.1, hInfZX.2, ?_⟩,
    ⟨?_, ?_, by decide, by decide, hInf111.1, hInf111.2, ?_⟩⟩
  · ext i j; fin_cases i <;> fin_cases j <;> decide
  · rw [det_fin4_eq]; decide
  · exact odd_col_sums_preserve_d31 boostXY (fun j => by fin_cases j <;> decide)
  · ext i j; fin_cases i <;> fin_cases j <;> decide
  · rw [det_fin4_eq]; decide
  · exact odd_col_sums_preserve_d31 boostYZ (fun j => by fin_cases j <;> decide)
  · ext i j; fin_cases i <;> fin_cases j <;> decide
  · rw [det_fin4_eq]; decide
  · exact odd_col_sums_preserve_d31 boostZX (fun j => by fin_cases j <;> decide)
  · ext i j; fin_cases i <;> fin_cases j <;> decide
  · rw [det_fin4_eq]; decide
  · exact odd_col_sums_preserve_d31 boost111 (fun j => by fin_cases j <;> decide)

private theorem spinorA111_lift_boost111 :
    spinorA111.det = 1 ∧
    ∀ v : Fin 4 → ℝ,
      spinorA111 * pauliX v * spinorA111ᴴ =
        pauliX ((boost111.map (Int.cast : ℤ → ℝ)).mulVec v) := by
  refine ⟨?_, ?_⟩
  · rw [Matrix.det_fin_two]
    simp [spinorA111]
    apply Complex.ext
    · simp; norm_num
    · simp
  · intro v
    ext i j
    fin_cases i <;> fin_cases j <;>
      (simp [spinorA111, pauliX, boost111, Matrix.mul_apply, Matrix.conjTranspose_apply,
        Matrix.mulVec, dotProduct, Fin.sum_univ_two, Fin.sum_univ_four];
       apply Complex.ext <;> simp <;> ring)

private def lieBasis6Z : Fin 6 → Matrix (Fin 4) (Fin 4) ℤ
  | 0 => !![0, 1, 1, 0; 1, 0, 0, 0; 1, 0, 0, 0; 0, 0, 0, 0]
  | 1 => !![0, 0, 1, 1; 0, 0, 0, 0; 1, 0, 0, 0; 1, 0, 0, 0]
  | 2 => !![0, 1, 0, 1; 1, 0, 0, 0; 0, 0, 0, 0; 1, 0, 0, 0]
  | 3 => !![0, 0, 0, 0; 0, 0, 1, 1; 0, -1, 0, 1; 0, -1, -1, 0]
  | 4 => !![0, 0, 0, 0; 0, 0, -1, -1; 0, 1, 0, 1; 0, 1, -1, 0]
  | 5 => !![0, 0, 0, 0; 0, 0, 1, -1; 0, -1, 0, -1; 0, 1, 1, 0]

private theorem lieBasis6_eq_map_Z (k : Fin 6) :
    lieBasis6 k = (lieBasis6Z k).map (Int.cast : ℤ → ℚ) := by
  fin_cases k
  · ext i j; fin_cases i <;> fin_cases j <;> simp [lieBasis6, lieBasis6Z, lieBoostXY]
  · ext i j; fin_cases i <;> fin_cases j <;> simp [lieBasis6, lieBasis6Z, lieBoostYZ]
  · ext i j; fin_cases i <;> fin_cases j <;> simp [lieBasis6, lieBasis6Z, lieBoostZX]
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [lieBasis6, lieBasis6Z, lieBoostXY, lieBoostYZ]
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [lieBasis6, lieBasis6Z, lieBoostYZ, lieBoostZX]
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [lieBasis6, lieBasis6Z, lieBoostZX, lieBoostXY]

private theorem lie_algebra_rank6_and_discrete_commutator :
    (∀ k : Fin 6, (lieBasis6 k)ᵀ * eta4Q + eta4Q * lieBasis6 k = 0) ∧
    (boostXY.map (Int.cast : ℤ → ℚ) = 1 + (2 : ℚ) • lieBoostXY + lieBoostXY ^ 2) ∧
    (boostYZ.map (Int.cast : ℤ → ℚ) = 1 + (2 : ℚ) • lieBoostYZ + lieBoostYZ ^ 2) ∧
    (boostZX.map (Int.cast : ℤ → ℚ) = 1 + (2 : ℚ) • lieBoostZX + lieBoostZX ^ 2) ∧
    lieGram6.det = 4096 ∧
    lieGram6.det ≠ 0 ∧
    (∀ c : Fin 6 → ℚ, (∑ i : Fin 6, c i • lieBasis6 i) = 0 → ∀ i : Fin 6, c i = 0) ∧
    (∀ X : Matrix (Fin 4) (Fin 4) ℚ, Xᵀ * eta4Q + eta4Q * X = 0 →
      ∃ c : Fin 6 → ℚ, X = ∑ i : Fin 6, c i • lieBasis6 i) ∧
    Matrix.trace boostCommXY = 1 ∧
    boostCommXY ≠ 1 ∧
    boostCommXYᵀ * eta4 * boostCommXY = eta4 ∧
    boostCommXY.det = 1 ∧
    0 < boostCommXY 0 0 ∧
    (∀ v : Fin 4 → ℤ, isD31 v → isD31 (boostCommXY.mulVec v)) := by
  have hEtaQ : eta4Q = eta4.map (Int.cast : ℤ → ℚ) := by
    ext i j; fin_cases i <;> fin_cases j <;> simp [eta4Q, eta4]
  have hInSoZ : ∀ k : Fin 6, (lieBasis6Z k)ᵀ * eta4 + eta4 * lieBasis6Z k = 0 := by
    intro k; fin_cases k <;> (ext i j; fin_cases i <;> fin_cases j <;> decide)
  have hInSo : ∀ k : Fin 6, (lieBasis6 k)ᵀ * eta4Q + eta4Q * lieBasis6 k = 0 := by
    intro k
    rw [lieBasis6_eq_map_Z k, hEtaQ]
    ext i j
    have hZ := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℤ => (M i j : ℚ)) (hInSoZ k)
    simpa only [Matrix.add_apply, Matrix.mul_apply, Matrix.transpose_apply, Matrix.map_apply,
      Matrix.zero_apply, Int.cast_add, Int.cast_sum, Int.cast_mul, Int.cast_zero] using hZ
  have hExpZ0 : boostXY = 1 + (2 : ℤ) • lieBasis6Z 0 + lieBasis6Z 0 * lieBasis6Z 0 := by
    ext i j; fin_cases i <;> fin_cases j <;> decide
  have hExpZ1 : boostYZ = 1 + (2 : ℤ) • lieBasis6Z 1 + lieBasis6Z 1 * lieBasis6Z 1 := by
    ext i j; fin_cases i <;> fin_cases j <;> decide
  have hExpZ2 : boostZX = 1 + (2 : ℤ) • lieBasis6Z 2 + lieBasis6Z 2 * lieBasis6Z 2 := by
    ext i j; fin_cases i <;> fin_cases j <;> decide
  have hExpXY : boostXY.map (Int.cast : ℤ → ℚ) = 1 + (2 : ℚ) • lieBoostXY + lieBoostXY ^ 2 := by
    have h0 : lieBoostXY = (lieBasis6Z 0).map (Int.cast : ℤ → ℚ) := lieBasis6_eq_map_Z 0
    rw [sq, h0]
    ext i j
    have hZ := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℤ => (M i j : ℚ)) hExpZ0
    simpa only [Matrix.add_apply, Matrix.smul_apply, Matrix.mul_apply, Matrix.map_apply,
      Matrix.one_apply, smul_eq_mul, Int.cast_add, Int.cast_mul, Int.cast_sum, Int.cast_ite,
      Int.cast_one, Int.cast_zero, Int.cast_ofNat] using hZ
  have hExpYZ : boostYZ.map (Int.cast : ℤ → ℚ) = 1 + (2 : ℚ) • lieBoostYZ + lieBoostYZ ^ 2 := by
    have h1 : lieBoostYZ = (lieBasis6Z 1).map (Int.cast : ℤ → ℚ) := lieBasis6_eq_map_Z 1
    rw [sq, h1]
    ext i j
    have hZ := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℤ => (M i j : ℚ)) hExpZ1
    simpa only [Matrix.add_apply, Matrix.smul_apply, Matrix.mul_apply, Matrix.map_apply,
      Matrix.one_apply, smul_eq_mul, Int.cast_add, Int.cast_mul, Int.cast_sum, Int.cast_ite,
      Int.cast_one, Int.cast_zero, Int.cast_ofNat] using hZ
  have hExpZX : boostZX.map (Int.cast : ℤ → ℚ) = 1 + (2 : ℚ) • lieBoostZX + lieBoostZX ^ 2 := by
    have h2 : lieBoostZX = (lieBasis6Z 2).map (Int.cast : ℤ → ℚ) := lieBasis6_eq_map_Z 2
    rw [sq, h2]
    ext i j
    have hZ := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℤ => (M i j : ℚ)) hExpZ2
    simpa only [Matrix.add_apply, Matrix.smul_apply, Matrix.mul_apply, Matrix.map_apply,
      Matrix.one_apply, smul_eq_mul, Int.cast_add, Int.cast_mul, Int.cast_sum, Int.cast_ite,
      Int.cast_one, Int.cast_zero, Int.cast_ofNat] using hZ
  let gramValZ : Matrix (Fin 6) (Fin 6) ℤ :=
    !![4, 2, 2, 0, 0, 0;
       2, 4, 2, 0, 0, 0;
       2, 2, 4, 0, 0, 0;
       0, 0, 0, 6, -2, -2;
       0, 0, 0, -2, 6, -2;
       0, 0, 0, -2, -2, 6]
  have hGramZ :
      (Matrix.of fun i j : Fin 6 => Matrix.trace ((lieBasis6Z i)ᵀ * lieBasis6Z j)) = gramValZ := by
    ext i j; fin_cases i <;> fin_cases j <;> decide
  have hGramMap : lieGram6 = gramValZ.map (Int.cast : ℤ → ℚ) := by
    ext i j
    have hZ := congrArg (fun M : Matrix (Fin 6) (Fin 6) ℤ => (M i j : ℚ)) hGramZ
    simp only [Matrix.of_apply, Matrix.trace, Matrix.diag, Matrix.mul_apply, Matrix.transpose_apply,
      Int.cast_sum, Int.cast_mul] at hZ
    unfold lieGram6
    simp only [Matrix.of_apply, Matrix.trace, Matrix.diag, Matrix.mul_apply, Matrix.transpose_apply,
      lieBasis6_eq_map_Z, Matrix.map_apply]
    exact hZ
  let lRedZ : Matrix (Fin 6) (Fin 6) ℤ :=
    !![1, 0, 0, 0, 0, 0;
       -1, 2, 0, 0, 0, 0;
       -1, -1, 3, 0, 0, 0;
       0, 0, 0, 1, 0, 0;
       0, 0, 0, 1, 3, 0;
       0, 0, 0, 1, 1, 2]
  have hDetLRedZ : lRedZ.det = 36 := by
    rw [det_lowerTriangular_eq_prod_diag]
    · rw [Fin.prod_univ_six]; decide
    · intro i j hij; fin_cases i <;> fin_cases j <;> first | exact absurd hij (by decide) | decide
  have hDetLUZ : (lRedZ * gramValZ).det = 147456 := by
    rw [det_upperTriangular_eq_prod_diag]
    · rw [Fin.prod_univ_six]; decide
    · intro i j hji; fin_cases i <;> fin_cases j <;> first | exact absurd hji (by decide) | decide
  have hDetGZ : gramValZ.det = 4096 := by
    have hMul := Matrix.det_mul lRedZ gramValZ
    rw [hDetLUZ, hDetLRedZ] at hMul
    omega
  have hDetG : lieGram6.det = 4096 := by
    rw [hGramMap]
    have hMapDet : (gramValZ.map (Int.castRingHom ℚ)).det = (Int.castRingHom ℚ) gramValZ.det :=
      (RingHom.map_det (Int.castRingHom ℚ) gramValZ).symm
    change (gramValZ.map (Int.castRingHom ℚ)).det = 4096
    rw [hMapDet, hDetGZ]
    norm_num
  let gInvZ : Matrix (Fin 6) (Fin 6) ℤ :=
    !![3, -1, -1, 0, 0, 0;
       -1, 3, -1, 0, 0, 0;
       -1, -1, 3, 0, 0, 0;
       0, 0, 0, 2, 1, 1;
       0, 0, 0, 1, 2, 1;
       0, 0, 0, 1, 1, 2]
  have hGInvZ : gInvZ * gramValZ = (8 : ℤ) • (1 : Matrix (Fin 6) (Fin 6) ℤ) := by
    ext i j; fin_cases i <;> fin_cases j <;> decide
  have hGInvMul : gInvZ.map (Int.cast : ℤ → ℚ) * lieGram6 = (8 : ℚ) • 1 := by
    rw [hGramMap]
    ext i j
    have hZ := congrArg (fun M : Matrix (Fin 6) (Fin 6) ℤ => (M i j : ℚ)) hGInvZ
    simpa only [Matrix.mul_apply, Matrix.map_apply, Matrix.smul_apply, Matrix.one_apply,
      smul_eq_mul, Int.cast_sum, Int.cast_mul, Int.cast_ite, Int.cast_one, Int.cast_zero,
      Int.cast_ofNat] using hZ
  have hLinInd : ∀ c : Fin 6 → ℚ, (∑ i : Fin 6, c i • lieBasis6 i) = 0 → ∀ i : Fin 6, c i = 0 := by
    intro c hc
    have hMulVecZero : lieGram6.mulVec c = 0 := by
      ext j
      simp only [Matrix.mulVec, dotProduct, Pi.zero_apply, lieGram6, Matrix.of_apply]
      have hTr : Matrix.trace ((lieBasis6 j)ᵀ * ∑ i : Fin 6, c i • lieBasis6 i) = 0 := by
        rw [hc, Matrix.mul_zero, Matrix.trace_zero]
      rw [Matrix.mul_sum] at hTr
      simp only [Matrix.trace, Matrix.diag, Matrix.sum_apply, Matrix.mul_smul,
        Matrix.smul_apply, smul_eq_mul] at hTr ⊢
      rw [Finset.sum_comm] at hTr
      simpa only [mul_comm, Finset.mul_sum] using hTr
    have h8C : (8 : ℚ) • c = 0 := by
      calc
        (8 : ℚ) • c = ((8 : ℚ) • (1 : Matrix (Fin 6) (Fin 6) ℚ)).mulVec c := by
            conv_lhs => rw [← Matrix.one_mulVec c]
            ext i
            simp only [Pi.smul_apply, Matrix.mulVec, dotProduct, Matrix.smul_apply, smul_eq_mul,
              Finset.mul_sum, mul_assoc]
        _ = (gInvZ.map (Int.cast : ℤ → ℚ) * lieGram6).mulVec c := by rw [hGInvMul]
        _ = (gInvZ.map (Int.cast : ℤ → ℚ)).mulVec (lieGram6.mulVec c) :=
            (Matrix.mulVec_mulVec c _ lieGram6).symm
        _ = (gInvZ.map (Int.cast : ℤ → ℚ)).mulVec 0 := by rw [hMulVecZero]
        _ = 0 := Matrix.mulVec_zero _
    intro i
    have hi := congrFun h8C i
    simp only [Pi.smul_apply, Pi.zero_apply, smul_eq_mul] at hi
    exact (mul_eq_zero.mp hi).resolve_left (by norm_num)
  have hSpanSo : ∀ X : Matrix (Fin 4) (Fin 4) ℚ, Xᵀ * eta4Q + eta4Q * X = 0 →
      ∃ c : Fin 6 → ℚ, X = ∑ i : Fin 6, c i • lieBasis6 i := by
    intro X hX
    have hE : ∀ i j : Fin 4, (Xᵀ * eta4Q + eta4Q * X) i j = 0 := fun i j =>
      congrArg (fun M : Matrix (Fin 4) (Fin 4) ℚ => M i j) hX
    have h00 := hE 0 0
    have h11 := hE 1 1
    have h22 := hE 2 2
    have h33 := hE 3 3
    have h01 := hE 0 1
    have h02 := hE 0 2
    have h03 := hE 0 3
    have h12 := hE 1 2
    have h13 := hE 1 3
    have h23 := hE 2 3
    simp [eta4Q, Matrix.mul_apply, Matrix.transpose_apply, Fin.sum_univ_four] at h00 h11 h22 h33 h01 h02 h03 h12 h13 h23
    let c : Fin 6 → ℚ :=
      ![(X 0 1 + X 0 2 - X 0 3) / 2,
        (-X 0 1 + X 0 2 + X 0 3) / 2,
        (X 0 1 - X 0 2 + X 0 3) / 2,
        (X 1 2 + X 2 3) / 2,
        (X 2 3 - X 1 3) / 2,
        (X 1 2 - X 1 3) / 2]
    refine ⟨c, ?_⟩
    ext i j
    simp only [Matrix.sum_apply, Matrix.smul_apply, smul_eq_mul, Fin.sum_univ_six,
      lieBasis6_eq_map_Z, Matrix.map_apply]
    fin_cases i <;> fin_cases j <;>
      simp [c, lieBasis6Z] <;>
      linarith
  have hCommTr : Matrix.trace boostCommXY = 1 := by decide
  have hCommNe : boostCommXY ≠ 1 := by
    intro h
    have hT := congrArg Matrix.trace h
    rw [hCommTr] at hT
    have hTr1 : Matrix.trace (1 : Matrix (Fin 4) (Fin 4) ℤ) = 4 := by decide
    omega
  have hCommEta : boostCommXYᵀ * eta4 * boostCommXY = eta4 := by
    ext i j; fin_cases i <;> fin_cases j <;> decide
  have hCommDet : boostCommXY.det = 1 := by
    rw [det_fin4_eq]; decide
  have hCommOrth : 0 < boostCommXY 0 0 := by decide
  have hCommD31 : ∀ v : Fin 4 → ℤ, isD31 v → isD31 (boostCommXY.mulVec v) :=
    odd_col_sums_preserve_d31 boostCommXY (fun j => by fin_cases j <;> decide)
  exact ⟨hInSo, hExpXY, hExpYZ, hExpZX, hDetG, by norm_num [hDetG], hLinInd, hSpanSo,
    hCommTr, hCommNe, hCommEta, hCommDet, hCommOrth, hCommD31⟩

private theorem twistorW_skew_pfaffian_and_reality (w : Fin 6 → ℝ) :
    (twistorW w)ᵀ = -twistorW w ∧
    -twistorPfaffian (twistorW w) =
      (((-(w 0) ^ 2 + (w 1) ^ 2 + (w 2) ^ 2 + (w 3) ^ 2 + 2 * w 4 * w 5) : ℝ) : ℂ) ∧
    twistorPhi * (twistorHodgeDual (twistorW w)).map star * twistorPhi = twistorW w := by
  have hSq2 : (Real.sqrt 2 : ℂ) ^ 2 = 2 := by
    exact_mod_cast Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 2)
  refine ⟨?_, ?_, ?_⟩
  · ext i j
    fin_cases i <;> fin_cases j <;> simp [twistorW, sub_eq_add_neg]
  · unfold twistorPfaffian twistorW
    simp only [Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    push_cast
    have hExp :
        -(((Real.sqrt 2 : ℂ) * (w 4 : ℂ)) * (-(Real.sqrt 2 : ℂ) * (w 5 : ℂ)) -
          (-(w 2 : ℂ) - Complex.I * (w 1 : ℂ)) * (-(w 2 : ℂ) + Complex.I * (w 1 : ℂ)) +
          (Complex.I * ((w 0 : ℂ) + (w 3 : ℂ))) * (-Complex.I * ((w 0 : ℂ) - (w 3 : ℂ)))) =
        (Real.sqrt 2 : ℂ) ^ 2 * (w 4 : ℂ) * (w 5 : ℂ) +
          (w 2 : ℂ) ^ 2 - Complex.I ^ 2 * (w 1 : ℂ) ^ 2 +
          Complex.I ^ 2 * ((w 0 : ℂ) ^ 2 - (w 3 : ℂ) ^ 2) := by ring
    rw [hExp, hSq2, Complex.I_sq]
    ring
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [twistorPhi, twistorHodgeDual, twistorW, Matrix.mul_apply, Matrix.vecMul,
        dotProduct, Fin.sum_univ_four]
    apply Complex.ext <;> simp

private theorem twistorW_injective : Function.Injective twistorW := by
  intro u v hEq
  have h01 := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℂ => (M 0 1).re) hEq
  have h23 := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℂ => (M 2 3).re) hEq
  have h02re := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℂ => (M 0 2).re) hEq
  have h02im := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℂ => (M 0 2).im) hEq
  have h03im := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℂ => (M 0 3).im) hEq
  have h12im := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℂ => (M 1 2).im) hEq
  simp [twistorW] at h01 h23 h02re h02im h03im h12im
  ext i
  fin_cases i
  · change u 0 = v 0; linarith
  · change u 1 = v 1; exact h02im
  · change u 2 = v 2; exact h02re
  · change u 3 = v 3; linarith
  · change u 4 = v 4; exact h01
  · change u 5 = v 5; exact h23

private theorem twistorTrans_lift (v : Fin 4 → ℝ) :
    (twistorTrans v)ᴴ * twistorPhi * twistorTrans v = twistorPhi ∧
    (twistorTrans v).det = 1 ∧
    ∀ w : Fin 6 → ℝ,
      twistorTrans v * twistorW w * (twistorTrans v)ᵀ =
        twistorW ((eichlerSiegelReal v).mulVec w) := by
  have hSqrt2Ne : (Real.sqrt 2 : ℝ) ≠ 0 := by positivity
  have hSqrt2CNe : (Real.sqrt 2 : ℂ) ≠ 0 := by exact_mod_cast hSqrt2Ne
  have hSq2Mul : Real.sqrt 2 * Real.sqrt 2 = 2 := Real.mul_self_sqrt (by norm_num)
  refine ⟨?_, ?_, ?_⟩
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [twistorTrans, twistorPhi, pauliX, Matrix.mul_apply, Matrix.conjTranspose_apply,
        Fin.sum_univ_four] <;>
      (apply Complex.ext <;> simp [div_eq_mul_inv])
  · rw [det_upperTriangular_eq_prod_diag]
    · rw [Fin.prod_univ_four]; simp [twistorTrans]
    · intro i j hji; fin_cases i <;> fin_cases j <;> first | exact absurd hji (by decide) | simp [twistorTrans]
  · intro w
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [twistorTrans, twistorW, pauliX, eichlerSiegelReal, Matrix.mul_apply,
        Matrix.transpose_apply, Matrix.mulVec, dotProduct, Fin.sum_univ_four, Fin.sum_univ_six] <;>
      (field_simp [hSqrt2CNe]; apply Complex.ext <;> simp [sq, hSq2Mul] <;> ring)

private theorem twistorSpecConf_lift (v : Fin 4 → ℝ) :
    (twistorSpecConf v)ᴴ * twistorPhi * twistorSpecConf v = twistorPhi ∧
    (twistorSpecConf v).det = 1 ∧
    ∀ w : Fin 6 → ℝ,
      twistorSpecConf v * twistorW w * (twistorSpecConf v)ᵀ =
        twistorW ((specialConformalReal v).mulVec w) := by
  have hSqrt2Ne : (Real.sqrt 2 : ℝ) ≠ 0 := by positivity
  have hSqrt2CNe : (Real.sqrt 2 : ℂ) ≠ 0 := by exact_mod_cast hSqrt2Ne
  have hSq2Mul : Real.sqrt 2 * Real.sqrt 2 = 2 := Real.mul_self_sqrt (by norm_num)
  refine ⟨?_, ?_, ?_⟩
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [twistorSpecConf, twistorPhi, pauliX, Matrix.mul_apply, Matrix.conjTranspose_apply,
        Fin.sum_univ_four] <;>
      (apply Complex.ext <;> simp [div_eq_mul_inv])
  · rw [det_lowerTriangular_eq_prod_diag]
    · rw [Fin.prod_univ_four]; simp [twistorSpecConf]
    · intro i j hij; fin_cases i <;> fin_cases j <;> first | exact absurd hij (by decide) | simp [twistorSpecConf]
  · intro w
    let etaVV : ℝ := -(v 0) ^ 2 + (v 1) ^ 2 + (v 2) ^ 2 + (v 3) ^ 2
    let wK : Fin 6 → ℝ :=
      ![w 0 + v 0 * w 4, w 1 + v 1 * w 4, w 2 + v 2 * w 4, w 3 + v 3 * w 4, w 4,
        w 5 + v 0 * w 0 - v 1 * w 1 - v 2 * w 2 - v 3 * w 3 - (etaVV / 2) * w 4]
    have hKVec : (specialConformalReal v).mulVec w = wK := by
      let jE : Matrix (Fin 6) (Fin 6) ℝ :=
        !![1, 0, 0, 0, 0, v 0;
           0, 1, 0, 0, 0, v 1;
           0, 0, 1, 0, 0, v 2;
           0, 0, 0, 1, 0, v 3;
           0, 0, 0, 0, 0, 1;
           v 0, -v 1, -v 2, -v 3, 1, -(etaVV / 2)]
      have hJE : conformalJ.map (Int.cast : ℤ → ℝ) * eichlerSiegelReal v = jE := by
        ext i j; fin_cases i <;> fin_cases j <;>
          simp [conformalJ, eichlerSiegelReal, jE, etaVV, Matrix.mul_apply, Fin.sum_univ_six]
      unfold specialConformalReal
      rw [hJE]
      ext i; fin_cases i <;>
        simp [jE, conformalJ, wK, Matrix.mulVec, Matrix.mul_apply, dotProduct, Fin.sum_univ_six]
      ring
    rw [hKVec]
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [twistorSpecConf, twistorW, pauliX, wK, etaVV, Matrix.mul_apply,
        Matrix.transpose_apply, Fin.sum_univ_four] <;>
      (field_simp [hSqrt2CNe]; apply Complex.ext <;> simp [sq, hSq2Mul] <;> ring)

private theorem twistorDilatation_lift (lam : ℝ) (hlam : 0 < lam) :
    (twistorDilatation lam)ᴴ * twistorPhi * twistorDilatation lam = twistorPhi ∧
    (twistorDilatation lam).det = 1 ∧
    ∀ w : Fin 6 → ℝ,
      twistorDilatation lam * twistorW w * (twistorDilatation lam)ᵀ =
        twistorW ((dilatationReal lam).mulVec w) := by
  have hSpos : 0 < Real.sqrt lam := Real.sqrt_pos.mpr hlam
  have hSne : (Real.sqrt lam : ℂ) ≠ 0 := by exact_mod_cast hSpos.ne'
  have hSqL : (Real.sqrt lam : ℂ) ^ 2 = (lam : ℂ) := by
    exact_mod_cast Real.sq_sqrt hlam.le
  have hLamNe : (lam : ℂ) ≠ 0 := by exact_mod_cast hlam.ne'
  refine ⟨?_, ?_, ?_⟩
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [twistorDilatation, twistorPhi, Matrix.mul_apply, Fin.sum_univ_four,
        mul_inv_cancel₀ hSne, inv_mul_cancel₀ hSne]
  · unfold twistorDilatation
    rw [Matrix.det_diagonal, Fin.prod_univ_four]
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    field_simp [hSne]
  · intro w
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [twistorDilatation, twistorW, dilatationReal, Matrix.mul_apply,
        Matrix.diagonal_apply, Matrix.mulVec, dotProduct] <;>
      field_simp [hSne, hLamNe] <;>
      ((try rw [← hSqL]); ring)

private theorem twistorBoost111_lift :
    (twistorLorentzLift spinorA111)ᴴ * twistorPhi * twistorLorentzLift spinorA111 = twistorPhi ∧
    (twistorLorentzLift spinorA111).det = 1 ∧
    ∀ w : Fin 6 → ℝ,
      twistorLorentzLift spinorA111 * twistorW w * (twistorLorentzLift spinorA111)ᵀ =
        twistorW (((embed46 boost111).map (Int.cast : ℤ → ℝ)).mulVec w) := by
  refine ⟨?_, ?_, ?_⟩
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [twistorLorentzLift, spinorA111, twistorPhi, Matrix.mul_apply,
        Matrix.conjTranspose_apply, Fin.sum_univ_four, Complex.ext_iff] <;>
      norm_num
  · rw [det_fin4_eq]
    simp [twistorLorentzLift, spinorA111, Matrix.conjTranspose_apply]
    apply Complex.ext
    · simp; norm_num
    · simp
  · intro w
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [twistorLorentzLift, spinorA111, twistorW, embed46, boost111, Matrix.mul_apply,
        Matrix.transpose_apply, Matrix.conjTranspose_apply, Matrix.mulVec,
        dotProduct, Fin.sum_univ_four, Fin.sum_univ_six] <;>
      (apply Complex.ext <;> simp <;> ring)

private theorem twistorProperJPlus_lift_and_double_cover :
    twistorProperJPlusᴴ * twistorPhi * twistorProperJPlus = twistorPhi ∧
    twistorProperJPlus.det = 1 ∧
    twistorProperJPlus ^ 2 = -(1 : Matrix (Fin 4) (Fin 4) ℂ) ∧
    properConformalJPlus ^ 2 = 1 ∧
    ∀ w : Fin 6 → ℝ,
      twistorProperJPlus * twistorW w * twistorProperJPlusᵀ =
        twistorW ((properConformalJPlus.map (Int.cast : ℤ → ℝ)).mulVec w) := by
  rcases conformal_inversions_and_special_conformal with
    ⟨_, _, _, _, _, _, _, _, hJpSq, _, _, _, _, _⟩
  refine ⟨?_, ?_, ?_, hJpSq, ?_⟩
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [twistorProperJPlus, twistorPhi, Matrix.mul_apply, Matrix.conjTranspose_apply,
        Fin.sum_univ_four]
  · rw [det_fin4_eq]
    simp [twistorProperJPlus, twistorPhi]
  · rw [sq]
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [twistorProperJPlus, twistorPhi, Matrix.mul_apply, Fin.sum_univ_four]
  · intro w
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [twistorProperJPlus, twistorPhi, twistorW, properConformalJPlus, Matrix.mul_apply,
        Matrix.transpose_apply, Matrix.mulVec, dotProduct, Fin.sum_univ_four, Fin.sum_univ_six] <;>
      (apply Complex.ext <;> simp [sub_eq_add_neg, add_comm])

/-! ## Section 3: Unconditional 2-Component Octahedral Walk No-Go, Exact `6 × 6` Weyl Determinant, Split-Step Parity, and Non-Compact `AdS₅` Stabilizer Boundary -/

private def ip2 (x y : Fin 2 → ℂ) : ℂ :=
  star (x 0) * y 0 + star (x 1) * y 1

private def det2 (x y : Fin 2 → ℂ) : ℂ :=
  x 0 * y 1 - x 1 * y 0

private def outer2 (u v : Fin 2 → ℂ) : Matrix (Fin 2) (Fin 2) ℂ :=
  Matrix.of fun i j => u i * star (v j)

private theorem ip2_self_ne_zero {x : Fin 2 → ℂ} (hx : x ≠ 0) : ip2 x x ≠ 0 := by
  intro hZero
  have hRe := congrArg Complex.re hZero
  unfold ip2 at hRe
  simp only [Complex.zero_re, Complex.add_re, Complex.mul_re, Complex.star_def, Complex.conj_re,
    Complex.conj_im] at hRe
  have h00 : (x 0).re = 0 ∧ (x 0).im = 0 := by
    constructor <;> nlinarith [sq_nonneg (x 0).re, sq_nonneg (x 0).im,
      sq_nonneg (x 1).re, sq_nonneg (x 1).im]
  have h11 : (x 1).re = 0 ∧ (x 1).im = 0 := by
    constructor <;> nlinarith [sq_nonneg (x 0).re, sq_nonneg (x 0).im,
      sq_nonneg (x 1).re, sq_nonneg (x 1).im]
  apply hx
  ext i
  fin_cases i
  · exact Complex.ext h00.1 h00.2
  · exact Complex.ext h11.1 h11.2

private theorem ip2_symm_zero {x y : Fin 2 → ℂ} (h : ip2 x y = 0) : ip2 y x = 0 := by
  have hStar := congrArg star h
  unfold ip2 at hStar ⊢
  simpa [mul_comm] using hStar

private theorem det2_symm_zero {x y : Fin 2 → ℂ} (h : det2 x y = 0) : det2 y x = 0 := by
  unfold det2 at h ⊢
  linear_combination -h

private theorem det2_of_ip2_zero {x y z : Fin 2 → ℂ} (hx : x ≠ 0)
    (hxy : ip2 x y = 0) (hxz : ip2 x z = 0) : det2 y z = 0 := by
  have h0 : star (x 0) * det2 y z = 0 := by
    unfold ip2 at hxy hxz
    unfold det2
    linear_combination z 1 * hxy - y 1 * hxz
  have h1 : star (x 1) * det2 y z = 0 := by
    unfold ip2 at hxy hxz
    unfold det2
    linear_combination -z 0 * hxy + y 0 * hxz
  have hxOr : star (x 0) ≠ 0 ∨ star (x 1) ≠ 0 := by
    by_contra hBoth
    push Not at hBoth
    apply hx
    ext i
    fin_cases i
    · exact star_eq_zero.mp hBoth.1
    · exact star_eq_zero.mp hBoth.2
  rcases hxOr with hne | hne
  · exact (mul_eq_zero.mp h0).resolve_left hne
  · exact (mul_eq_zero.mp h1).resolve_left hne

private theorem ip2_of_det2_and_ip2 {x y z : Fin 2 → ℂ} (hy : y ≠ 0)
    (hxy : det2 x y = 0) (hyz : ip2 y z = 0) : ip2 x z = 0 := by
  have hStar : star (x 0) * star (y 1) - star (x 1) * star (y 0) = 0 := by
    have hs := congrArg star hxy
    unfold det2 at hs
    simpa [mul_comm] using hs
  have h0 : star (y 0) * ip2 x z = 0 := by
    unfold ip2 at hyz ⊢
    linear_combination star (x 0) * hyz - z 1 * hStar
  have h1 : star (y 1) * ip2 x z = 0 := by
    unfold ip2 at hyz ⊢
    linear_combination star (x 1) * hyz + z 0 * hStar
  have hyOr : star (y 0) ≠ 0 ∨ star (y 1) ≠ 0 := by
    by_contra hBoth
    push Not at hBoth
    apply hy
    ext i
    fin_cases i
    · exact star_eq_zero.mp hBoth.1
    · exact star_eq_zero.mp hBoth.2
  rcases hyOr with hne | hne
  · exact (mul_eq_zero.mp h0).resolve_left hne
  · exact (mul_eq_zero.mp h1).resolve_left hne

private theorem det2_trans {x y z : Fin 2 → ℂ} (hy : y ≠ 0)
    (hxy : det2 x y = 0) (hyz : det2 y z = 0) : det2 x z = 0 := by
  have h0 : y 0 * det2 x z = 0 := by
    unfold det2 at hxy hyz ⊢
    linear_combination z 0 * hxy + x 0 * hyz
  have h1 : y 1 * det2 x z = 0 := by
    unfold det2 at hxy hyz ⊢
    linear_combination z 1 * hxy + x 1 * hyz
  have hyOr : y 0 ≠ 0 ∨ y 1 ≠ 0 := by
    by_contra hBoth
    push Not at hBoth
    apply hy
    ext i; fin_cases i <;> [exact hBoth.1; exact hBoth.2]
  rcases hyOr with hne | hne
  · exact (mul_eq_zero.mp h0).resolve_left hne
  · exact (mul_eq_zero.mp h1).resolve_left hne

private theorem not_ip2_and_det2_zero {x y : Fin 2 → ℂ} (hx : x ≠ 0) (hy : y ≠ 0)
    (hIp : ip2 x y = 0) (hDet : det2 x y = 0) : False := by
  have hN := ip2_self_ne_zero hx
  have hy0 : y 0 * ip2 x x = 0 := by
    unfold ip2 at hIp ⊢
    unfold det2 at hDet
    linear_combination x 0 * hIp - star (x 1) * hDet
  have hy1 : y 1 * ip2 x x = 0 := by
    unfold ip2 at hIp ⊢
    unfold det2 at hDet
    linear_combination x 1 * hIp + star (x 0) * hDet
  have h0 : y 0 = 0 := (mul_eq_zero.mp hy0).resolve_right hN
  have h1 : y 1 = 0 := (mul_eq_zero.mp hy1).resolve_right hN
  apply hy
  ext i; fin_cases i <;> [exact h0; exact h1]

private theorem outer2_lin_indep {c₁ c₂ : ℂ} {a b c d : Fin 2 → ℂ}
    (hb : b ≠ 0) (hd : d ≠ 0) (hDet : det2 a c ≠ 0)
    (hEq : c₁ • outer2 a b + c₂ • outer2 c d = 0) : c₁ = 0 ∧ c₂ = 0 := by
  have hEntry : ∀ i j : Fin 2, c₁ * a i * star (b j) + c₂ * c i * star (d j) = 0 := by
    intro i j
    have h := congrArg (fun M : Matrix (Fin 2) (Fin 2) ℂ => M i j) hEq
    simpa [outer2, mul_assoc] using h
  have hc1 : ∀ j : Fin 2, c₁ * star (b j) = 0 := by
    intro j
    have hElim : c₁ * star (b j) * det2 a c = 0 := by
      unfold det2
      linear_combination c 1 * hEntry 0 j - c 0 * hEntry 1 j
    exact (mul_eq_zero.mp hElim).resolve_right hDet
  have hc2 : ∀ j : Fin 2, c₂ * star (d j) = 0 := by
    intro j
    have hElim : c₂ * star (d j) * det2 a c = 0 := by
      unfold det2
      linear_combination a 0 * hEntry 1 j - a 1 * hEntry 0 j
    exact (mul_eq_zero.mp hElim).resolve_right hDet
  constructor
  · have hbOr : star (b 0) ≠ 0 ∨ star (b 1) ≠ 0 := by
      by_contra hBoth; push Not at hBoth; apply hb
      ext j; fin_cases j <;> [exact star_eq_zero.mp hBoth.1; exact star_eq_zero.mp hBoth.2]
    rcases hbOr with hne | hne
    · exact (mul_eq_zero.mp (hc1 0)).resolve_right hne
    · exact (mul_eq_zero.mp (hc1 1)).resolve_right hne
  · have hdOr : star (d 0) ≠ 0 ∨ star (d 1) ≠ 0 := by
      by_contra hBoth; push Not at hBoth; apply hd
      ext j; fin_cases j <;> [exact star_eq_zero.mp hBoth.1; exact star_eq_zero.mp hBoth.2]
    rcases hdOr with hne | hne
    · exact (mul_eq_zero.mp (hc2 0)).resolve_right hne
    · exact (mul_eq_zero.mp (hc2 1)).resolve_right hne

private theorem rank1_factor_of_det_zero (A : Matrix (Fin 2) (Fin 2) ℂ) (hNe : A ≠ 0)
    (hDet : A.det = 0) : ∃ u v : Fin 2 → ℂ, u ≠ 0 ∧ v ≠ 0 ∧ A = outer2 u v := by
  have hEx : ∃ i₀ j₀ : Fin 2, A i₀ j₀ ≠ 0 := by
    by_contra hAll; push Not at hAll
    exact hNe (by ext i j; exact hAll i j)
  rcases hEx with ⟨i₀, j₀, hnz⟩
  let u : Fin 2 → ℂ := fun i => A i j₀
  let v : Fin 2 → ℂ := fun j => star (A i₀ j / A i₀ j₀)
  refine ⟨u, v, ?_, ?_, ?_⟩
  · intro hu
    exact hnz (congrFun hu i₀)
  · intro hv
    have hvj : star (A i₀ j₀ / A i₀ j₀) = 0 := congrFun hv j₀
    rw [div_self hnz, star_one] at hvj
    exact one_ne_zero hvj
  · rw [Matrix.det_fin_two] at hDet
    have hf0 : (⟨0, by decide⟩ : Fin 2) = 0 := rfl
    have hf1 : (⟨1, by decide⟩ : Fin 2) = 1 := rfl
    ext i j
    simp only [outer2, Matrix.of_apply, u, v, star_star]
    field_simp [hnz]
    fin_cases i₀ <;> fin_cases j₀ <;> fin_cases i <;> fin_cases j <;>
      simp only [hf0, hf1] <;>
      first | (ring; done) | linear_combination hDet | linear_combination -hDet

private theorem outer2_mul_conjTranspose_left (u1 v1 u2 v2 : Fin 2 → ℂ) :
    (outer2 u1 v1)ᴴ * outer2 u2 v2 = ip2 u1 u2 • outer2 v1 v2 := by
  ext i j
  simp [outer2, ip2, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_two]
  ring

private theorem outer2_mul_conjTranspose_right (u1 v1 u2 v2 : Fin 2 → ℂ) :
    outer2 u1 v1 * (outer2 u2 v2)ᴴ = ip2 v1 v2 • outer2 u1 u2 := by
  ext i j
  simp [outer2, ip2, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_two]
  ring

private theorem outer2_ne_zero {u v : Fin 2 → ℂ} (hu : u ≠ 0) (hv : v ≠ 0) :
    outer2 u v ≠ 0 := by
  intro hZero
  have huEx : ∃ i, u i ≠ 0 := by
    by_contra h; push Not at h; exact hu (funext h)
  have hvEx : ∃ j, v j ≠ 0 := by
    by_contra h; push Not at h; exact hv (funext h)
  rcases huEx with ⟨i, hui⟩
  rcases hvEx with ⟨j, hvj⟩
  have h := congrArg (fun M : Matrix (Fin 2) (Fin 2) ℂ => M i j) hZero
  simp only [outer2, Matrix.of_apply, Matrix.zero_apply] at h
  rcases mul_eq_zero.mp h with h1 | h2
  · exact hui h1
  · exact hvj (star_eq_zero.mp h2)

private theorem det_zero_of_mul_eq_zero_fin2 {A B : Matrix (Fin 2) (Fin 2) ℂ}
    (hB : B ≠ 0) (hAB : A * B = 0) : A.det = 0 := by
  by_contra hDet
  let Ainv : Matrix (Fin 2) (Fin 2) ℂ :=
    (A.det)⁻¹ • !![A 1 1, -A 0 1; -A 1 0, A 0 0]
  have hInvMul : Ainv * A = 1 := by
    rw [Matrix.det_fin_two] at hDet
    ext i j
    fin_cases i <;> fin_cases j <;>
      (simp [Ainv, Matrix.mul_apply, Fin.sum_univ_two, Matrix.det_fin_two];
       field_simp [hDet]; ring)
  have hBZero : B = 0 := by
    calc
      B = 1 * B := (Matrix.one_mul B).symm
      _ = (Ainv * A) * B := by rw [hInvMul]
      _ = Ainv * (A * B) := Matrix.mul_assoc _ _ _
      _ = 0 := by rw [hAB, Matrix.mul_zero]
  exact hB hBZero

private theorem cross_pair_dichotomy
    {up um vp vm up' um' vp' vm' : Fin 2 → ℂ}
    (hup : up ≠ 0) (hum : um ≠ 0) (hvp : vp ≠ 0) (hvm : vm ≠ 0)
    (hup' : up' ≠ 0) (hum' : um' ≠ 0) (hvp' : vp' ≠ 0) (hvm' : vm' ≠ 0)
    (huOrth : ip2 up um = 0) (_hvOrth : ip2 vp vm = 0)
    (hu'Orth : ip2 up' um' = 0) (hv'Orth : ip2 vp' vm' = 0)
    (hE1 : ip2 up um' • outer2 vp vm' + ip2 up' um • outer2 vp' vm = 0)
    (hE2 : ip2 up up' • outer2 vp vp' + ip2 um' um • outer2 vm' vm = 0)
    (hF1 : ip2 vm vp' • outer2 um up' + ip2 vm' vp • outer2 um' up = 0) :
    (det2 up up' = 0 ∧ ip2 vp vp' = 0) ∨ (ip2 up up' = 0 ∧ det2 vp vp' = 0) := by
  by_cases hCase : det2 vp vm' = 0
  · left
    have hVpp : ip2 vp vp' = 0 := ip2_of_det2_and_ip2 hvm' hCase (ip2_symm_zero hv'Orth)
    have hDetVpp : det2 vp vp' ≠ 0 := fun hD => not_ip2_and_det2_zero hvp hvp' hVpp hD
    have hUpm' : ip2 up um' = 0 := (outer2_lin_indep hvm' hvm hDetVpp hE1).1
    have hDetUpp : det2 up up' = 0 :=
      det2_of_ip2_zero hum' (ip2_symm_zero hUpm') (ip2_symm_zero hu'Orth)
    exact ⟨hDetUpp, hVpp⟩
  · right
    have hUpp : ip2 up up' = 0 := (outer2_lin_indep hvp' hvm hCase hE2).1
    have hDetUmUp' : det2 um up' = 0 :=
      det2_of_ip2_zero hup huOrth hUpp
    have hIpUmUm' : ip2 um um' = 0 := ip2_of_det2_and_ip2 hup' hDetUmUp' hu'Orth
    have hDetUmUm' : det2 um um' ≠ 0 := fun hD => not_ip2_and_det2_zero hum hum' hIpUmUm' hD
    have hVm'p : ip2 vm' vp = 0 := (outer2_lin_indep hup' hup hDetUmUm' hF1).2
    have hDetVpp : det2 vp vp' = 0 :=
      det2_of_ip2_zero hvm' hVm'p (ip2_symm_zero hv'Orth)
    exact ⟨hUpp, hDetVpp⟩

private theorem extract_fourier_orthogonality
    (A B C D E F : Matrix (Fin 2) (Fin 2) ℂ)
    (hUnit : ∀ p₁ p₂ p₃ : ℝ,
      (octahedralWalk2 A B C D E F p₁ p₂ p₃)ᴴ * octahedralWalk2 A B C D E F p₁ p₂ p₃ = 1) :
    (Aᴴ * B = 0 ∧ Cᴴ * D = 0 ∧ Eᴴ * F = 0) ∧
    (Aᴴ * D + Cᴴ * B = 0 ∧ Aᴴ * C + Dᴴ * B = 0) ∧
    (Cᴴ * F + Eᴴ * D = 0 ∧ Cᴴ * E + Fᴴ * D = 0) ∧
    (Aᴴ * F + Eᴴ * B = 0 ∧ Aᴴ * E + Fᴴ * B = 0) := by
  have hExp0 : Complex.exp (Complex.I * ((0 : ℝ) : ℂ)) = 1 := by simp
  have hExpN0 : Complex.exp (-Complex.I * ((0 : ℝ) : ℂ)) = 1 := by simp
  have hExpPi : Complex.exp (Complex.I * (Real.pi : ℂ)) = -1 := by
    rw [mul_comm]; exact Complex.exp_pi_mul_I
  have hExpNPi : Complex.exp (-Complex.I * (Real.pi : ℂ)) = -1 := by
    have h1 : -Complex.I * (Real.pi : ℂ) = -(Real.pi * Complex.I) := by ring
    rw [h1, Complex.exp_neg, Complex.exp_pi_mul_I]; norm_num
  have hExpHalf : Complex.exp (Complex.I * ((Real.pi / 2 : ℝ) : ℂ)) = Complex.I := by
    have h1 : Complex.I * ((Real.pi / 2 : ℝ) : ℂ) = (Real.pi / 2 : ℂ) * Complex.I := by push_cast; ring
    rw [h1, Complex.exp_mul_I]
    simp
  have hExpNHalf : Complex.exp (-Complex.I * ((Real.pi / 2 : ℝ) : ℂ)) = -Complex.I := by
    have h1 : -Complex.I * ((Real.pi / 2 : ℝ) : ℂ) = -(Complex.I * ((Real.pi / 2 : ℝ) : ℂ)) := by ring
    rw [h1, Complex.exp_neg, hExpHalf]
    simp
  let ζ : ℂ := Complex.exp (Complex.I * ((Real.pi / 4 : ℝ) : ℂ))
  have hExpNQuarter : Complex.exp (-Complex.I * ((Real.pi / 4 : ℝ) : ℂ)) = star ζ := by
    dsimp only [ζ]
    rw [Complex.star_def, ← Complex.exp_conj]
    congr 1
    rw [map_mul, Complex.conj_I, Complex.conj_ofReal]
  have hζSq : ζ ^ 2 = Complex.I := by
    rw [sq]; dsimp only [ζ]; rw [← Complex.exp_add]
    have hArg : Complex.I * ((Real.pi / 4 : ℝ) : ℂ) + Complex.I * ((Real.pi / 4 : ℝ) : ℂ) =
        Complex.I * ((Real.pi / 2 : ℝ) : ℂ) := by push_cast; ring
    rw [hArg, hExpHalf]
  have hζStarSq : star ζ ^ 2 = -Complex.I := by
    rw [sq, ← hExpNQuarter, ← Complex.exp_add]
    have hArg : -Complex.I * ((Real.pi / 4 : ℝ) : ℂ) + -Complex.I * ((Real.pi / 4 : ℝ) : ℂ) =
        -Complex.I * ((Real.pi / 2 : ℝ) : ℂ) := by push_cast; ring
    rw [hArg, hExpNHalf]
  have hζMulStar : ζ * star ζ = 1 := by
    rw [← hExpNQuarter]; dsimp only [ζ]; rw [← Complex.exp_add]; simp
  have hOpp1 : ∀ (X1 Y1 X2 Y2 X3 Y3 : Matrix (Fin 2) (Fin 2) ℂ),
      (∀ p₁ p₂ p₃ : ℝ,
        (octahedralWalk2 X1 Y1 X2 Y2 X3 Y3 p₁ p₂ p₃)ᴴ *
          octahedralWalk2 X1 Y1 X2 Y2 X3 Y3 p₁ p₂ p₃ = 1) →
      X1ᴴ * Y1 = 0 ∧ Y1ᴴ * X1 = 0 := by
    intro X1 Y1 X2 Y2 X3 Y3 hU
    let M : ℝ → Matrix (Fin 2) (Fin 2) ℂ := fun p₁ =>
      Complex.exp (-Complex.I * (p₁ : ℂ)) • X1 + Complex.exp (Complex.I * (p₁ : ℂ)) • Y1
    let S2 : Matrix (Fin 2) (Fin 2) ℂ := X2 + Y2
    let S3 : Matrix (Fin 2) (Fin 2) ℂ := X3 + Y3
    have hFour : ∀ p₁ : ℝ,
        (M p₁ + S2 + S3)ᴴ * (M p₁ + S2 + S3) +
        (M p₁ - S2 + S3)ᴴ * (M p₁ - S2 + S3) +
        (M p₁ + S2 - S3)ᴴ * (M p₁ + S2 - S3) +
        (M p₁ - S2 - S3)ᴴ * (M p₁ - S2 - S3) = (4 : ℂ) • 1 := by
      intro p₁
      have h00 : octahedralWalk2 X1 Y1 X2 Y2 X3 Y3 p₁ 0 0 = M p₁ + S2 + S3 := by
        simp only [octahedralWalk2, M, S2, S3, hExp0, hExpN0, one_smul]; abel
      have hp0 : octahedralWalk2 X1 Y1 X2 Y2 X3 Y3 p₁ Real.pi 0 = M p₁ - S2 + S3 := by
        simp only [octahedralWalk2, M, S2, S3, hExp0, hExpN0, hExpPi, hExpNPi, one_smul, neg_smul]; abel
      have h0p : octahedralWalk2 X1 Y1 X2 Y2 X3 Y3 p₁ 0 Real.pi = M p₁ + S2 - S3 := by
        simp only [octahedralWalk2, M, S2, S3, hExp0, hExpN0, hExpPi, hExpNPi, one_smul, neg_smul]; abel
      have hpp : octahedralWalk2 X1 Y1 X2 Y2 X3 Y3 p₁ Real.pi Real.pi = M p₁ - S2 - S3 := by
        simp only [octahedralWalk2, M, S2, S3, hExpPi, hExpNPi, one_smul, neg_smul]; abel
      rw [← h00, ← hp0, ← h0p, ← hpp, hU, hU, hU, hU]
      ext i j; simp; ring
    have hQuadSum : ∀ p₁ : ℝ,
        (4 : ℂ) • ((M p₁)ᴴ * M p₁ + S2ᴴ * S2 + S3ᴴ * S3) = (4 : ℂ) • 1 := by
      intro p₁
      rw [← hFour p₁]
      ext i j
      simp only [Matrix.conjTranspose_add, Matrix.conjTranspose_sub, Matrix.add_mul, Matrix.mul_add,
        Matrix.sub_mul, Matrix.mul_sub, Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply,
        smul_eq_mul]
      ring
    have hMConst : ∀ p₁ : ℝ, (M 0)ᴴ * M 0 = (M p₁)ᴴ * M p₁ := by
      intro p₁
      have h0 := hQuadSum 0
      have hp := hQuadSum p₁
      have hEq : (4 : ℂ) • ((M 0)ᴴ * M 0 + S2ᴴ * S2 + S3ᴴ * S3) =
          (4 : ℂ) • ((M p₁)ᴴ * M p₁ + S2ᴴ * S2 + S3ᴴ * S3) := h0.trans hp.symm
      ext i j
      have h := congrArg (fun N : Matrix (Fin 2) (Fin 2) ℂ => N i j) hEq
      simp only [Matrix.smul_apply, Matrix.add_apply, smul_eq_mul] at h
      have hSub : (4 : ℂ) * (((M 0)ᴴ * M 0) i j - ((M p₁)ᴴ * M p₁) i j) = 0 := by
        linear_combination h
      exact sub_eq_zero.mp ((mul_eq_zero.mp hSub).resolve_left (by norm_num))
    have hM0 : M 0 = X1 + Y1 := by simp only [M, hExp0, hExpN0, one_smul]
    have hMH : M (Real.pi / 2) = (-Complex.I) • X1 + Complex.I • Y1 := by
      simp only [M, hExpHalf, hExpNHalf]
    have hMQ : M (Real.pi / 4) = (star ζ) • X1 + ζ • Y1 := by
      simp only [M, hExpNQuarter]; rfl
    have hSum : X1ᴴ * Y1 + Y1ᴴ * X1 = 0 := by
      have hDiff : (M 0)ᴴ * M 0 - (M (Real.pi / 2))ᴴ * M (Real.pi / 2) = 0 :=
        sub_eq_zero.mpr (hMConst (Real.pi / 2))
      rw [hM0, hMH] at hDiff
      ext i j
      have h := congrArg (fun N : Matrix (Fin 2) (Fin 2) ℂ => N i j) hDiff
      simp only [Matrix.conjTranspose_add, Matrix.conjTranspose_smul, star_neg, Complex.star_def,
        Complex.conj_I, neg_neg, Matrix.add_mul, Matrix.mul_add, Matrix.smul_mul, Matrix.mul_smul,
        Matrix.sub_apply, Matrix.add_apply, Matrix.smul_apply, Matrix.zero_apply,
        smul_eq_mul] at h
      ring_nf at h
      rw [Complex.I_sq] at h
      have h2 : (2 : ℂ) * ((X1ᴴ * Y1) i j + (Y1ᴴ * X1) i j) = 0 := by linear_combination h
      exact (mul_eq_zero.mp h2).resolve_left (by norm_num)
    have hQ2 : (1 - Complex.I) • (X1ᴴ * Y1) + (1 + Complex.I) • (Y1ᴴ * X1) = 0 := by
      have hDiff : (M 0)ᴴ * M 0 - (M (Real.pi / 4))ᴴ * M (Real.pi / 4) = 0 :=
        sub_eq_zero.mpr (hMConst (Real.pi / 4))
      rw [hM0, hMQ] at hDiff
      ext i j
      have h := congrArg (fun N : Matrix (Fin 2) (Fin 2) ℂ => N i j) hDiff
      simp only [Matrix.conjTranspose_add, Matrix.conjTranspose_smul, star_star,
        Matrix.add_mul, Matrix.mul_add, Matrix.smul_mul, Matrix.mul_smul,
        Matrix.sub_apply, Matrix.add_apply, Matrix.smul_apply, Matrix.zero_apply,
        smul_eq_mul] at h
      ring_nf at h
      have hζStarMul : star ζ * ζ = 1 := by rw [mul_comm]; exact hζMulStar
      simp only [hζSq, hζStarSq, mul_assoc, hζStarMul] at h
      simp only [Matrix.add_apply, Matrix.smul_apply, Matrix.zero_apply, smul_eq_mul]
      linear_combination h
    have hYX : Y1ᴴ * X1 = -(X1ᴴ * Y1) := eq_neg_of_add_eq_zero_right hSum
    rw [hYX] at hQ2
    have hXY : X1ᴴ * Y1 = 0 := by
      ext i j
      have h := congrArg (fun N : Matrix (Fin 2) (Fin 2) ℂ => N i j) hQ2
      simp only [Matrix.add_apply, Matrix.smul_apply, Matrix.neg_apply, Matrix.zero_apply,
        smul_eq_mul] at h
      have hSimp : (-2 * Complex.I) * (X1ᴴ * Y1) i j = 0 := by linear_combination h
      have hNe : (-2 * Complex.I : ℂ) ≠ 0 := by
        intro hz; have hi := congrArg Complex.im hz; simp at hi
      exact (mul_eq_zero.mp hSimp).resolve_left hNe
    exact ⟨hXY, by rw [hYX, hXY, neg_zero]⟩
  have hCross12 : ∀ (X1 Y1 X2 Y2 X3 Y3 : Matrix (Fin 2) (Fin 2) ℂ),
      (∀ p₁ p₂ p₃ : ℝ,
        (octahedralWalk2 X1 Y1 X2 Y2 X3 Y3 p₁ p₂ p₃)ᴴ *
          octahedralWalk2 X1 Y1 X2 Y2 X3 Y3 p₁ p₂ p₃ = 1) →
      X1ᴴ * Y2 + X2ᴴ * Y1 = 0 ∧ X1ᴴ * X2 + Y2ᴴ * Y1 = 0 := by
    intro X1 Y1 X2 Y2 X3 Y3 hU
    let U1 : ℝ → Matrix (Fin 2) (Fin 2) ℂ := fun p₁ =>
      Complex.exp (-Complex.I * (p₁ : ℂ)) • X1 + Complex.exp (Complex.I * (p₁ : ℂ)) • Y1
    let U2 : ℝ → Matrix (Fin 2) (Fin 2) ℂ := fun p₂ =>
      Complex.exp (-Complex.I * (p₂ : ℂ)) • X2 + Complex.exp (Complex.I * (p₂ : ℂ)) • Y2
    let C3 : Matrix (Fin 2) (Fin 2) ℂ := X3 + Y3
    have hExpAddPi : ∀ t : ℝ, Complex.exp (Complex.I * ((t + Real.pi : ℝ) : ℂ)) =
        -Complex.exp (Complex.I * (t : ℂ)) := by
      intro t
      have h1 : Complex.I * ((t + Real.pi : ℝ) : ℂ) =
          Complex.I * (t : ℂ) + Complex.I * (Real.pi : ℂ) := by push_cast; ring
      rw [h1, Complex.exp_add, hExpPi]; ring
    have hExpNAddPi : ∀ t : ℝ, Complex.exp (-Complex.I * ((t + Real.pi : ℝ) : ℂ)) =
        -Complex.exp (-Complex.I * (t : ℂ)) := by
      intro t
      have h1 : -Complex.I * ((t + Real.pi : ℝ) : ℂ) =
          -Complex.I * (t : ℂ) + -Complex.I * (Real.pi : ℂ) := by push_cast; ring
      rw [h1, Complex.exp_add, hExpNPi]; ring
    have hCrossZero : ∀ p₁ p₂ : ℝ, (U1 p₁)ᴴ * U2 p₂ + (U2 p₂)ᴴ * U1 p₁ = 0 := by
      intro p₁ p₂
      have hw1 : octahedralWalk2 X1 Y1 X2 Y2 X3 Y3 p₁ p₂ 0 = U1 p₁ + U2 p₂ + C3 := by
        simp only [octahedralWalk2, U1, U2, C3, hExp0, hExpN0, one_smul]; abel
      have hw2 : octahedralWalk2 X1 Y1 X2 Y2 X3 Y3 p₁ p₂ Real.pi = U1 p₁ + U2 p₂ - C3 := by
        simp only [octahedralWalk2, U1, U2, C3, hExpPi, hExpNPi, neg_smul, one_smul]; abel
      have hw3 : octahedralWalk2 X1 Y1 X2 Y2 X3 Y3 (p₁ + Real.pi) p₂ 0 = -U1 p₁ + U2 p₂ + C3 := by
        simp only [octahedralWalk2, U1, U2, C3, hExp0, hExpN0, hExpAddPi, hExpNAddPi, one_smul, neg_smul]; abel
      have hw4 : octahedralWalk2 X1 Y1 X2 Y2 X3 Y3 (p₁ + Real.pi) p₂ Real.pi = -U1 p₁ + U2 p₂ - C3 := by
        simp only [octahedralWalk2, U1, U2, C3, hExpPi, hExpNPi, hExpAddPi, hExpNAddPi, one_smul, neg_smul]; abel
      have hSum4 :
          (U1 p₁ + U2 p₂ + C3)ᴴ * (U1 p₁ + U2 p₂ + C3) +
          (U1 p₁ + U2 p₂ - C3)ᴴ * (U1 p₁ + U2 p₂ - C3) -
          (-U1 p₁ + U2 p₂ + C3)ᴴ * (-U1 p₁ + U2 p₂ + C3) -
          (-U1 p₁ + U2 p₂ - C3)ᴴ * (-U1 p₁ + U2 p₂ - C3) = 0 := by
        rw [← hw1, ← hw2, ← hw3, ← hw4, hU, hU, hU, hU]; abel
      ext i j
      have h := congrArg (fun N : Matrix (Fin 2) (Fin 2) ℂ => N i j) hSum4
      simp only [Matrix.conjTranspose_add, Matrix.conjTranspose_sub, Matrix.conjTranspose_neg,
        Matrix.add_mul, Matrix.mul_add, Matrix.sub_mul, Matrix.mul_sub, Matrix.neg_mul,
        Matrix.mul_neg, Matrix.add_apply, Matrix.sub_apply, Matrix.neg_apply, Matrix.zero_apply] at h
      have h4 : (4 : ℂ) * (((U1 p₁)ᴴ * U2 p₂) i j + ((U2 p₂)ᴴ * U1 p₁) i j) = 0 := by
        linear_combination h
      exact (mul_eq_zero.mp h4).resolve_left (by norm_num)
    have hU1_0 : U1 0 = X1 + Y1 := by simp only [U1, hExp0, hExpN0, one_smul]
    have hU2_0 : U2 0 = X2 + Y2 := by simp only [U2, hExp0, hExpN0, one_smul]
    have hU1_H : U1 (Real.pi / 2) = (-Complex.I) • X1 + Complex.I • Y1 := by
      simp only [U1, hExpHalf, hExpNHalf]
    have hU2_H : U2 (Real.pi / 2) = (-Complex.I) • X2 + Complex.I • Y2 := by
      simp only [U2, hExpHalf, hExpNHalf]
    let P := X1ᴴ * Y2 + X2ᴴ * Y1
    let Q := Y1ᴴ * X2 + Y2ᴴ * X1
    let R := X1ᴴ * X2 + Y2ᴴ * Y1
    let S := Y1ᴴ * Y2 + X2ᴴ * X1
    have h00 : P + Q + R + S = 0 := by
      have h := hCrossZero 0 0; rw [hU1_0, hU2_0] at h
      ext i j; have he := congrArg (fun N : Matrix (Fin 2) (Fin 2) ℂ => N i j) h
      simp only [Matrix.conjTranspose_add, Matrix.add_mul, Matrix.mul_add, Matrix.add_apply,
        Matrix.zero_apply] at he
      simp only [P, Q, R, S, Matrix.add_apply, Matrix.zero_apply]
      linear_combination he
    have hH0 : Complex.I • (P - Q + R - S) = 0 := by
      have h := hCrossZero (Real.pi / 2) 0; rw [hU1_H, hU2_0] at h
      ext i j; have he := congrArg (fun N : Matrix (Fin 2) (Fin 2) ℂ => N i j) h
      simp only [Matrix.conjTranspose_add, Matrix.conjTranspose_smul, star_neg, Complex.star_def,
        Complex.conj_I, neg_neg, Matrix.add_mul, Matrix.mul_add, Matrix.smul_mul, Matrix.mul_smul,
        Matrix.add_apply, Matrix.smul_apply, Matrix.zero_apply, smul_eq_mul] at he
      simp only [P, Q, R, S, Matrix.smul_apply, Matrix.add_apply, Matrix.sub_apply,
        Matrix.zero_apply, smul_eq_mul]
      linear_combination he
    have h0H : Complex.I • (P - Q - R + S) = 0 := by
      have h := hCrossZero 0 (Real.pi / 2); rw [hU1_0, hU2_H] at h
      ext i j; have he := congrArg (fun N : Matrix (Fin 2) (Fin 2) ℂ => N i j) h
      simp only [Matrix.conjTranspose_add, Matrix.conjTranspose_smul, star_neg, Complex.star_def,
        Complex.conj_I, neg_neg, Matrix.add_mul, Matrix.mul_add, Matrix.smul_mul, Matrix.mul_smul,
        Matrix.add_apply, Matrix.smul_apply, Matrix.zero_apply, smul_eq_mul] at he
      simp only [P, Q, R, S, Matrix.smul_apply, Matrix.add_apply, Matrix.sub_apply,
        Matrix.zero_apply, smul_eq_mul]
      linear_combination he
    have hHH : -P - Q + R + S = 0 := by
      have h := hCrossZero (Real.pi / 2) (Real.pi / 2); rw [hU1_H, hU2_H] at h
      ext i j; have he := congrArg (fun N : Matrix (Fin 2) (Fin 2) ℂ => N i j) h
      simp only [Matrix.conjTranspose_add, Matrix.conjTranspose_smul, star_neg, Complex.star_def,
        Complex.conj_I, neg_neg, Matrix.add_mul, Matrix.mul_add, Matrix.smul_mul, Matrix.mul_smul,
        Matrix.add_apply, Matrix.smul_apply, Matrix.zero_apply, smul_eq_mul] at he
      ring_nf at he
      rw [Complex.I_sq] at he
      simp only [P, Q, R, S, Matrix.add_apply, Matrix.sub_apply, Matrix.neg_apply, Matrix.zero_apply]
      linear_combination he
    have hiNe : (Complex.I : ℂ) ≠ 0 := Complex.I_ne_zero
    constructor
    · ext i j
      have f1 := congrArg (fun N : Matrix (Fin 2) (Fin 2) ℂ => N i j) h00
      have e2 := congrArg (fun N : Matrix (Fin 2) (Fin 2) ℂ => N i j) hH0
      have e3 := congrArg (fun N : Matrix (Fin 2) (Fin 2) ℂ => N i j) h0H
      have f4 := congrArg (fun N : Matrix (Fin 2) (Fin 2) ℂ => N i j) hHH
      simp only [Matrix.smul_apply, Matrix.add_apply, Matrix.sub_apply, Matrix.neg_apply,
        Matrix.zero_apply, smul_eq_mul] at f1 e2 e3 f4
      have f2 : P i j - Q i j + R i j - S i j = 0 := (mul_eq_zero.mp e2).resolve_left hiNe
      have f3 : P i j - Q i j - R i j + S i j = 0 := (mul_eq_zero.mp e3).resolve_left hiNe
      have h4P : (4 : ℂ) * P i j = 0 := by linear_combination f1 + f2 + f3 - f4
      exact (mul_eq_zero.mp h4P).resolve_left (by norm_num)
    · ext i j
      have f1 := congrArg (fun N : Matrix (Fin 2) (Fin 2) ℂ => N i j) h00
      have e2 := congrArg (fun N : Matrix (Fin 2) (Fin 2) ℂ => N i j) hH0
      have e3 := congrArg (fun N : Matrix (Fin 2) (Fin 2) ℂ => N i j) h0H
      have f4 := congrArg (fun N : Matrix (Fin 2) (Fin 2) ℂ => N i j) hHH
      simp only [Matrix.smul_apply, Matrix.add_apply, Matrix.sub_apply, Matrix.neg_apply,
        Matrix.zero_apply, smul_eq_mul] at f1 e2 e3 f4
      have f2 : P i j - Q i j + R i j - S i j = 0 := (mul_eq_zero.mp e2).resolve_left hiNe
      have f3 : P i j - Q i j - R i j + S i j = 0 := (mul_eq_zero.mp e3).resolve_left hiNe
      have h4R : (4 : ℂ) * R i j = 0 := by linear_combination f1 + f2 - f3 + f4
      exact (mul_eq_zero.mp h4R).resolve_left (by norm_num)
  have hPerm231 : ∀ p₁ p₂ p₃ : ℝ,
      (octahedralWalk2 C D E F A B p₁ p₂ p₃)ᴴ * octahedralWalk2 C D E F A B p₁ p₂ p₃ = 1 := by
    intro p₁ p₂ p₃
    have hEqWalk : octahedralWalk2 C D E F A B p₁ p₂ p₃ = octahedralWalk2 A B C D E F p₃ p₁ p₂ := by
      unfold octahedralWalk2; abel
    rw [hEqWalk]; exact hUnit p₃ p₁ p₂
  have hPerm132 : ∀ p₁ p₂ p₃ : ℝ,
      (octahedralWalk2 A B E F C D p₁ p₂ p₃)ᴴ * octahedralWalk2 A B E F C D p₁ p₂ p₃ = 1 := by
    intro p₁ p₂ p₃
    have hEqWalk : octahedralWalk2 A B E F C D p₁ p₂ p₃ = octahedralWalk2 A B C D E F p₁ p₃ p₂ := by
      unfold octahedralWalk2; abel
    rw [hEqWalk]; exact hUnit p₁ p₃ p₂
  have hPerm312 : ∀ p₁ p₂ p₃ : ℝ,
      (octahedralWalk2 E F A B C D p₁ p₂ p₃)ᴴ * octahedralWalk2 E F A B C D p₁ p₂ p₃ = 1 := by
    intro p₁ p₂ p₃
    have hEqWalk : octahedralWalk2 E F A B C D p₁ p₂ p₃ = octahedralWalk2 A B C D E F p₂ p₃ p₁ := by
      unfold octahedralWalk2; abel
    rw [hEqWalk]; exact hUnit p₂ p₃ p₁
  exact ⟨⟨(hOpp1 A B C D E F hUnit).1, (hOpp1 C D E F A B hPerm231).1,
      (hOpp1 E F A B C D hPerm312).1⟩,
    hCross12 A B C D E F hUnit,
    hCross12 C D E F A B hPerm231,
    hCross12 A B E F C D hPerm132⟩

private theorem two_comp_one_step_octahedral_nogo
    (Ap1 Am1 Ap2 Am2 Ap3 Am3 : Matrix (Fin 2) (Fin 2) ℂ)
    (hAp1 : Ap1 ≠ 0) (hAm1 : Am1 ≠ 0) (hAp2 : Ap2 ≠ 0) (hAm2 : Am2 ≠ 0)
    (hAp3 : Ap3 ≠ 0) (hAm3 : Am3 ≠ 0)
    (hUnit : ∀ p₁ p₂ p₃ : ℝ,
      (octahedralWalk2 Ap1 Am1 Ap2 Am2 Ap3 Am3 p₁ p₂ p₃)ᴴ *
        octahedralWalk2 Ap1 Am1 Ap2 Am2 Ap3 Am3 p₁ p₂ p₃ = 1) : False := by
  rcases extract_fourier_orthogonality Ap1 Am1 Ap2 Am2 Ap3 Am3 hUnit with
    ⟨⟨hOpp1, hOpp2, hOpp3⟩, ⟨hE1_12, hE2_12⟩, ⟨hE1_23, hE2_23⟩, ⟨hE1_13, hE2_13⟩⟩
  have hUnitAdj : ∀ p₁ p₂ p₃ : ℝ,
      (octahedralWalk2 Am1ᴴ Ap1ᴴ Am2ᴴ Ap2ᴴ Am3ᴴ Ap3ᴴ p₁ p₂ p₃)ᴴ *
        octahedralWalk2 Am1ᴴ Ap1ᴴ Am2ᴴ Ap2ᴴ Am3ᴴ Ap3ᴴ p₁ p₂ p₃ = 1 := by
    intro p₁ p₂ p₃
    have hRight : octahedralWalk2 Ap1 Am1 Ap2 Am2 Ap3 Am3 p₁ p₂ p₃ *
        (octahedralWalk2 Ap1 Am1 Ap2 Am2 Ap3 Am3 p₁ p₂ p₃)ᴴ = 1 :=
      mat_mul_eq_one_comm (hUnit p₁ p₂ p₃)
    have hAdjEq : octahedralWalk2 Am1ᴴ Ap1ᴴ Am2ᴴ Ap2ᴴ Am3ᴴ Ap3ᴴ p₁ p₂ p₃ =
        (octahedralWalk2 Ap1 Am1 Ap2 Am2 Ap3 Am3 p₁ p₂ p₃)ᴴ := by
      have hConj : ∀ t : ℝ, star (Complex.exp (Complex.I * (t : ℂ))) = Complex.exp (-Complex.I * (t : ℂ)) := by
        intro t; rw [Complex.star_def, ← Complex.exp_conj]; congr 1; simp
      have hConjN : ∀ t : ℝ, star (Complex.exp (-Complex.I * (t : ℂ))) = Complex.exp (Complex.I * (t : ℂ)) := by
        intro t; rw [Complex.star_def, ← Complex.exp_conj]; congr 1; simp
      unfold octahedralWalk2
      simp only [Matrix.conjTranspose_add, Matrix.conjTranspose_smul, hConj, hConjN]
      abel
    rw [hAdjEq, Matrix.conjTranspose_conjTranspose]
    exact hRight
  rcases extract_fourier_orthogonality Am1ᴴ Ap1ᴴ Am2ᴴ Ap2ᴴ Am3ᴴ Ap3ᴴ hUnitAdj with
    ⟨⟨hROpp1, hROpp2, hROpp3⟩, ⟨hF1_12, _⟩, ⟨hF1_23, _⟩, ⟨hF1_13, _⟩⟩
  have hDetAp1 : Ap1.det = 0 := by
    have hd := det_zero_of_mul_eq_zero_fin2 hAm1 hOpp1
    rw [Matrix.det_conjTranspose] at hd
    exact star_eq_zero.mp hd
  have hDetAm1 : Am1.det = 0 := by
    have hAp1H : Ap1ᴴ ≠ 0 := fun h => hAp1 (by rw [← Matrix.conjTranspose_conjTranspose Ap1, h, Matrix.conjTranspose_zero])
    have hd := det_zero_of_mul_eq_zero_fin2 hAp1H hROpp1
    rw [Matrix.conjTranspose_conjTranspose] at hd
    exact hd
  have hDetAp2 : Ap2.det = 0 := by
    have hd := det_zero_of_mul_eq_zero_fin2 hAm2 hOpp2
    rw [Matrix.det_conjTranspose] at hd
    exact star_eq_zero.mp hd
  have hDetAm2 : Am2.det = 0 := by
    have hAp2H : Ap2ᴴ ≠ 0 := fun h => hAp2 (by rw [← Matrix.conjTranspose_conjTranspose Ap2, h, Matrix.conjTranspose_zero])
    have hd := det_zero_of_mul_eq_zero_fin2 hAp2H hROpp2
    rw [Matrix.conjTranspose_conjTranspose] at hd
    exact hd
  have hDetAp3 : Ap3.det = 0 := by
    have hd := det_zero_of_mul_eq_zero_fin2 hAm3 hOpp3
    rw [Matrix.det_conjTranspose] at hd
    exact star_eq_zero.mp hd
  have hDetAm3 : Am3.det = 0 := by
    have hAp3H : Ap3ᴴ ≠ 0 := fun h => hAp3 (by rw [← Matrix.conjTranspose_conjTranspose Ap3, h, Matrix.conjTranspose_zero])
    have hd := det_zero_of_mul_eq_zero_fin2 hAp3H hROpp3
    rw [Matrix.conjTranspose_conjTranspose] at hd
    exact hd
  rcases rank1_factor_of_det_zero Ap1 hAp1 hDetAp1 with ⟨up1, vp1, hup1, hvp1, rfl⟩
  rcases rank1_factor_of_det_zero Am1 hAm1 hDetAm1 with ⟨um1, vm1, hum1, hvm1, rfl⟩
  rcases rank1_factor_of_det_zero Ap2 hAp2 hDetAp2 with ⟨up2, vp2, hup2, hvp2, rfl⟩
  rcases rank1_factor_of_det_zero Am2 hAm2 hDetAm2 with ⟨um2, vm2, hum2, hvm2, rfl⟩
  rcases rank1_factor_of_det_zero Ap3 hAp3 hDetAp3 with ⟨up3, vp3, hup3, hvp3, rfl⟩
  rcases rank1_factor_of_det_zero Am3 hAm3 hDetAm3 with ⟨um3, vm3, hum3, hvm3, rfl⟩
  have hScalarZero : ∀ {c : ℂ} {u v : Fin 2 → ℂ}, u ≠ 0 → v ≠ 0 → c • outer2 u v = 0 → c = 0 := by
    intro c u v hu hv hc
    by_contra hne
    have hO := outer2_ne_zero hu hv
    apply hO
    ext i j
    have h := congrArg (fun M : Matrix (Fin 2) (Fin 2) ℂ => M i j) hc
    simp only [Matrix.smul_apply, Matrix.zero_apply, smul_eq_mul] at h
    exact (mul_eq_zero.mp h).resolve_left hne
  have hu1 : ip2 up1 um1 = 0 := hScalarZero hvp1 hvm1 (by rwa [outer2_mul_conjTranspose_left] at hOpp1)
  have hu2 : ip2 up2 um2 = 0 := hScalarZero hvp2 hvm2 (by rwa [outer2_mul_conjTranspose_left] at hOpp2)
  have hu3 : ip2 up3 um3 = 0 := hScalarZero hvp3 hvm3 (by rwa [outer2_mul_conjTranspose_left] at hOpp3)
  rw [Matrix.conjTranspose_conjTranspose] at hROpp1 hROpp2 hROpp3
  have hv1 : ip2 vp1 vm1 = 0 := ip2_symm_zero (hScalarZero hum1 hup1 (by rwa [outer2_mul_conjTranspose_right] at hROpp1))
  have hv2 : ip2 vp2 vm2 = 0 := ip2_symm_zero (hScalarZero hum2 hup2 (by rwa [outer2_mul_conjTranspose_right] at hROpp2))
  have hv3 : ip2 vp3 vm3 = 0 := ip2_symm_zero (hScalarZero hum3 hup3 (by rwa [outer2_mul_conjTranspose_right] at hROpp3))
  rw [outer2_mul_conjTranspose_left, outer2_mul_conjTranspose_left] at hE1_12 hE2_12 hE1_23 hE2_23 hE1_13 hE2_13
  rw [Matrix.conjTranspose_conjTranspose, Matrix.conjTranspose_conjTranspose,
    outer2_mul_conjTranspose_right, outer2_mul_conjTranspose_right] at hF1_12 hF1_23 hF1_13
  have hD12 := cross_pair_dichotomy hup1 hum1 hvp1 hvm1 hup2 hum2 hvp2 hvm2 hu1 hv1 hu2 hv2
    hE1_12 hE2_12 hF1_12
  have hD23 := cross_pair_dichotomy hup2 hum2 hvp2 hvm2 hup3 hum3 hvp3 hvm3 hu2 hv2 hu3 hv3
    hE1_23 hE2_23 hF1_23
  have hD13 := cross_pair_dichotomy hup1 hum1 hvp1 hvm1 hup3 hum3 hvp3 hvm3 hu1 hv1 hu3 hv3
    hE1_13 hE2_13 hF1_13
  rcases hD12 with ⟨hu12, hv12⟩ | ⟨hu12, hv12⟩ <;>
    rcases hD23 with ⟨hu23, hv23⟩ | ⟨hu23, hv23⟩ <;>
    rcases hD13 with ⟨hu13, hv13⟩ | ⟨hu13, hv13⟩
  · exact not_ip2_and_det2_zero hvp1 hvp3 hv13 (det2_of_ip2_zero hvp2 (ip2_symm_zero hv12) hv23)
  · exact not_ip2_and_det2_zero hup1 hup3 hu13 (det2_trans hup2 hu12 hu23)
  · exact not_ip2_and_det2_zero hup1 hup3 (ip2_of_det2_and_ip2 hup2 hu12 hu23) hu13
  · exact not_ip2_and_det2_zero hvp1 hvp3 (ip2_symm_zero (ip2_of_det2_and_ip2 hvp2 (det2_symm_zero hv23) (ip2_symm_zero hv12))) hv13
  · exact not_ip2_and_det2_zero hup1 hup3 (ip2_symm_zero (ip2_of_det2_and_ip2 hup2 (det2_symm_zero hu23) (ip2_symm_zero hu12))) hu13
  · exact not_ip2_and_det2_zero hvp1 hvp3 (ip2_of_det2_and_ip2 hvp2 hv12 hv23) hv13
  · exact not_ip2_and_det2_zero hvp1 hvp3 hv13 (det2_trans hvp2 hv12 hv23)
  · exact not_ip2_and_det2_zero hup1 hup3 hu13 (det2_of_ip2_zero hup2 (ip2_symm_zero hu12) hu23)

private theorem coinWeylR_and_weylWalk6_unitary :
    weylIsometryPlusᴴ * weylIsometryPlus = 1 ∧
    coinWeylRᴴ = coinWeylR ∧
    coinWeylR ^ 2 = 1 ∧
    ∀ p₁ p₂ p₃ : ℝ, (weylWalk6 p₁ p₂ p₃)ᴴ * weylWalk6 p₁ p₂ p₃ = 1 := by
  have hSq2 : (Real.sqrt 2 : ℂ) ^ 2 = 2 := by
    exact_mod_cast Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 2)
  have hSq3 : (Real.sqrt 3 : ℂ) ^ 2 = 3 := by
    exact_mod_cast Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 3)
  have h2Ne : (Real.sqrt 2 : ℂ) ≠ 0 := by exact_mod_cast (Real.sqrt_pos.mpr (by norm_num : (0 : ℝ) < 2)).ne'
  have h3Ne : (Real.sqrt 3 : ℂ) ≠ 0 := by exact_mod_cast (Real.sqrt_pos.mpr (by norm_num : (0 : ℝ) < 3)).ne'
  have hIso : weylIsometryPlusᴴ * weylIsometryPlus = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [weylIsometryPlus, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_six] <;>
      (field_simp [h2Ne, h3Ne]; rw [hSq2, hSq3]; norm_num)
  have hHerm : coinWeylRᴴ = coinWeylR := by
    unfold coinWeylR
    simp [Matrix.conjTranspose_sub, Matrix.conjTranspose_smul, Matrix.conjTranspose_mul]
  have hSq : coinWeylR ^ 2 = 1 := by
    unfold coinWeylR
    rw [sq]
    have hP2 : (weylIsometryPlus * weylIsometryPlusᴴ) * (weylIsometryPlus * weylIsometryPlusᴴ) =
        weylIsometryPlus * weylIsometryPlusᴴ := by
      calc
        weylIsometryPlus * weylIsometryPlusᴴ * (weylIsometryPlus * weylIsometryPlusᴴ)
            = weylIsometryPlus * (weylIsometryPlusᴴ * weylIsometryPlus) * weylIsometryPlusᴴ := by
                simp only [Matrix.mul_assoc]
        _ = weylIsometryPlus * weylIsometryPlusᴴ := by rw [hIso, Matrix.mul_one]
    ext i j
    have h := congrArg (fun M : Matrix (Fin 6) (Fin 6) ℂ => M i j) hP2
    simp only [Matrix.sub_mul, Matrix.mul_sub, Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul,
      Matrix.mul_one, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
    rw [h]
    ring
  have hUnit : ∀ p₁ p₂ p₃ : ℝ, (weylWalk6 p₁ p₂ p₃)ᴴ * weylWalk6 p₁ p₂ p₃ = 1 := by
    intro p₁ p₂ p₃
    have hSUnit : (shiftOcta6 p₁ p₂ p₃)ᴴ * shiftOcta6 p₁ p₂ p₃ = 1 := by
      have hConj : ∀ t : ℝ, (starRingEnd ℂ) (Complex.exp (Complex.I * (t : ℂ))) = Complex.exp (-(Complex.I * (t : ℂ))) := by
        intro t; rw [← Complex.exp_conj]; congr 1; simp
      have hConjN : ∀ t : ℝ, (starRingEnd ℂ) (Complex.exp (-(Complex.I * (t : ℂ)))) = Complex.exp (Complex.I * (t : ℂ)) := by
        intro t; rw [← Complex.exp_conj]; congr 1; simp
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [shiftOcta6, Matrix.mul_apply, Fin.sum_univ_six, hConj, hConjN, ← Complex.exp_add]
    unfold weylWalk6
    calc
      (coinWeylR * shiftOcta6 p₁ p₂ p₃)ᴴ * (coinWeylR * shiftOcta6 p₁ p₂ p₃)
          = (shiftOcta6 p₁ p₂ p₃)ᴴ * (coinWeylRᴴ * coinWeylR) * shiftOcta6 p₁ p₂ p₃ := by
              simp only [Matrix.conjTranspose_mul, Matrix.mul_assoc]
      _ = (shiftOcta6 p₁ p₂ p₃)ᴴ * shiftOcta6 p₁ p₂ p₃ := by
            rw [hHerm, ← sq, hSq, Matrix.mul_one]
      _ = 1 := hSUnit
  exact ⟨hIso, hHerm, hSq, hUnit⟩

private def blockDiag222 (A B C : Matrix (Fin 2) (Fin 2) ℂ) : Matrix (Fin 6) (Fin 6) ℂ :=
  !![A 0 0, A 0 1, 0, 0, 0, 0;
     A 1 0, A 1 1, 0, 0, 0, 0;
     0, 0, B 0 0, B 0 1, 0, 0;
     0, 0, B 1 0, B 1 1, 0, 0;
     0, 0, 0, 0, C 0 0, C 0 1;
     0, 0, 0, 0, C 1 0, C 1 1]

private theorem det_blockDiag222 (A B C : Matrix (Fin 2) (Fin 2) ℂ) :
    (blockDiag222 A B C).det = A.det * B.det * C.det := by
  let M := blockDiag222 A B C
  change M.det = A.det * B.det * C.det
  have hSub0 : (M.submatrix Fin.succ (Fin.succAbove 0)).det = A 1 1 * B.det * C.det := by
    rw [Matrix.det_succ_row_zero]
    rw [Fin.sum_univ_five]
    have h00 : M (Fin.succ 0) (Fin.succAbove 0 0) = A 1 1 := rfl
    have h01 : M (Fin.succ 0) (Fin.succAbove 0 1) = 0 := rfl
    have h02 : M (Fin.succ 0) (Fin.succAbove 0 2) = 0 := rfl
    have h03 : M (Fin.succ 0) (Fin.succAbove 0 3) = 0 := rfl
    have h04 : M (Fin.succ 0) (Fin.succAbove 0 4) = 0 := rfl
    simp only [Matrix.submatrix_apply, h00, h01, h02, h03, h04, Fin.val_zero, pow_zero, one_mul,
      mul_zero]
    rw [det_fin4_eq]
    have hb00 : M (Fin.succ (Fin.succ 0)) (Fin.succAbove 0 (Fin.succAbove 0 0)) = B 0 0 := rfl
    have hb01 : M (Fin.succ (Fin.succ 0)) (Fin.succAbove 0 (Fin.succAbove 0 1)) = B 0 1 := rfl
    have hb02 : M (Fin.succ (Fin.succ 0)) (Fin.succAbove 0 (Fin.succAbove 0 2)) = 0 := rfl
    have hb03 : M (Fin.succ (Fin.succ 0)) (Fin.succAbove 0 (Fin.succAbove 0 3)) = 0 := rfl
    have hb10 : M (Fin.succ (Fin.succ 1)) (Fin.succAbove 0 (Fin.succAbove 0 0)) = B 1 0 := rfl
    have hb11 : M (Fin.succ (Fin.succ 1)) (Fin.succAbove 0 (Fin.succAbove 0 1)) = B 1 1 := rfl
    have hb12 : M (Fin.succ (Fin.succ 1)) (Fin.succAbove 0 (Fin.succAbove 0 2)) = 0 := rfl
    have hb13 : M (Fin.succ (Fin.succ 1)) (Fin.succAbove 0 (Fin.succAbove 0 3)) = 0 := rfl
    have hc00 : M (Fin.succ (Fin.succ 2)) (Fin.succAbove 0 (Fin.succAbove 0 0)) = 0 := rfl
    have hc01 : M (Fin.succ (Fin.succ 2)) (Fin.succAbove 0 (Fin.succAbove 0 1)) = 0 := rfl
    have hc02 : M (Fin.succ (Fin.succ 2)) (Fin.succAbove 0 (Fin.succAbove 0 2)) = C 0 0 := rfl
    have hc03 : M (Fin.succ (Fin.succ 2)) (Fin.succAbove 0 (Fin.succAbove 0 3)) = C 0 1 := rfl
    have hc10 : M (Fin.succ (Fin.succ 3)) (Fin.succAbove 0 (Fin.succAbove 0 0)) = 0 := rfl
    have hc11 : M (Fin.succ (Fin.succ 3)) (Fin.succAbove 0 (Fin.succAbove 0 1)) = 0 := rfl
    have hc12 : M (Fin.succ (Fin.succ 3)) (Fin.succAbove 0 (Fin.succAbove 0 2)) = C 1 0 := rfl
    have hc13 : M (Fin.succ (Fin.succ 3)) (Fin.succAbove 0 (Fin.succAbove 0 3)) = C 1 1 := rfl
    simp only [Matrix.submatrix_apply, hb00, hb01, hb02, hb03, hb10, hb11, hb12, hb13,
      hc00, hc01, hc02, hc03, hc10, hc11, hc12, hc13, Matrix.det_fin_two]
    ring
  have hSub1 : (M.submatrix Fin.succ (Fin.succAbove 1)).det = A 1 0 * B.det * C.det := by
    rw [Matrix.det_succ_row_zero]
    rw [Fin.sum_univ_five]
    have h00 : M (Fin.succ 0) (Fin.succAbove 1 0) = A 1 0 := rfl
    have h01 : M (Fin.succ 0) (Fin.succAbove 1 1) = 0 := rfl
    have h02 : M (Fin.succ 0) (Fin.succAbove 1 2) = 0 := rfl
    have h03 : M (Fin.succ 0) (Fin.succAbove 1 3) = 0 := rfl
    have h04 : M (Fin.succ 0) (Fin.succAbove 1 4) = 0 := rfl
    simp only [Matrix.submatrix_apply, h00, h01, h02, h03, h04, Fin.val_zero, pow_zero, one_mul,
      mul_zero]
    rw [det_fin4_eq]
    have hb00 : M (Fin.succ (Fin.succ 0)) (Fin.succAbove 1 (Fin.succAbove 0 0)) = B 0 0 := rfl
    have hb01 : M (Fin.succ (Fin.succ 0)) (Fin.succAbove 1 (Fin.succAbove 0 1)) = B 0 1 := rfl
    have hb02 : M (Fin.succ (Fin.succ 0)) (Fin.succAbove 1 (Fin.succAbove 0 2)) = 0 := rfl
    have hb03 : M (Fin.succ (Fin.succ 0)) (Fin.succAbove 1 (Fin.succAbove 0 3)) = 0 := rfl
    have hb10 : M (Fin.succ (Fin.succ 1)) (Fin.succAbove 1 (Fin.succAbove 0 0)) = B 1 0 := rfl
    have hb11 : M (Fin.succ (Fin.succ 1)) (Fin.succAbove 1 (Fin.succAbove 0 1)) = B 1 1 := rfl
    have hb12 : M (Fin.succ (Fin.succ 1)) (Fin.succAbove 1 (Fin.succAbove 0 2)) = 0 := rfl
    have hb13 : M (Fin.succ (Fin.succ 1)) (Fin.succAbove 1 (Fin.succAbove 0 3)) = 0 := rfl
    have hc00 : M (Fin.succ (Fin.succ 2)) (Fin.succAbove 1 (Fin.succAbove 0 0)) = 0 := rfl
    have hc01 : M (Fin.succ (Fin.succ 2)) (Fin.succAbove 1 (Fin.succAbove 0 1)) = 0 := rfl
    have hc02 : M (Fin.succ (Fin.succ 2)) (Fin.succAbove 1 (Fin.succAbove 0 2)) = C 0 0 := rfl
    have hc03 : M (Fin.succ (Fin.succ 2)) (Fin.succAbove 1 (Fin.succAbove 0 3)) = C 0 1 := rfl
    have hc10 : M (Fin.succ (Fin.succ 3)) (Fin.succAbove 1 (Fin.succAbove 0 0)) = 0 := rfl
    have hc11 : M (Fin.succ (Fin.succ 3)) (Fin.succAbove 1 (Fin.succAbove 0 1)) = 0 := rfl
    have hc12 : M (Fin.succ (Fin.succ 3)) (Fin.succAbove 1 (Fin.succAbove 0 2)) = C 1 0 := rfl
    have hc13 : M (Fin.succ (Fin.succ 3)) (Fin.succAbove 1 (Fin.succAbove 0 3)) = C 1 1 := rfl
    simp only [Matrix.submatrix_apply, hb00, hb01, hb02, hb03, hb10, hb11, hb12, hb13,
      hc00, hc01, hc02, hc03, hc10, hc11, hc12, hc13, Matrix.det_fin_two]
    ring
  rw [Matrix.det_succ_row_zero, Fin.sum_univ_six]
  have hm00 : M 0 0 = A 0 0 := rfl
  have hm01 : M 0 1 = A 0 1 := rfl
  have hm02 : M 0 2 = 0 := rfl
  have hm03 : M 0 3 = 0 := rfl
  have hm04 : M 0 4 = 0 := rfl
  have hm05 : M 0 5 = 0 := rfl
  simp only [hm00, hm01, hm02, hm03, hm04, hm05, Fin.val_zero, Fin.val_one, pow_zero, pow_one,
    one_mul, mul_zero, hSub0, hSub1, Matrix.det_fin_two]
  ring

private def weylRotR : Matrix (Fin 6) (Fin 6) ℂ :=
  let invS2 : ℂ := (1 : ℂ) / (Real.sqrt 2 : ℂ)
  !![invS2, invS2, 0, 0, 0, 0;
     invS2, -invS2, 0, 0, 0, 0;
     0, 0, invS2, invS2, 0, 0;
     0, 0, Complex.I * invS2, -Complex.I * invS2, 0, 0;
     0, 0, 0, 0, 1, 0;
     0, 0, 0, 0, 0, 1]

private def weylCRot : Matrix (Fin 6) (Fin 6) ℂ :=
  !![-(1 : ℂ) / 3, 0, (2 : ℂ) / 3, 0, (2 : ℂ) / 3, 0;
     0, -(1 : ℂ) / 3, 0, (2 : ℂ) / 3, 0, (2 : ℂ) / 3;
     (2 : ℂ) / 3, 0, -(1 : ℂ) / 3, 0, (2 : ℂ) / 3, 0;
     0, (2 : ℂ) / 3, 0, -(1 : ℂ) / 3, 0, (2 : ℂ) / 3;
     (2 : ℂ) / 3, 0, (2 : ℂ) / 3, 0, -(1 : ℂ) / 3, 0;
     0, (2 : ℂ) / 3, 0, (2 : ℂ) / 3, 0, -(1 : ℂ) / 3]

private def weylSRot (p₁ p₂ p₃ : ℝ) : Matrix (Fin 6) (Fin 6) ℂ :=
  let s1 : ℂ := (Real.sin (p₁ / 2) : ℂ)
  let c1 : ℂ := (Real.cos (p₁ / 2) : ℂ)
  let s2 : ℂ := (Real.sin (p₂ / 2) : ℂ)
  let c2 : ℂ := (Real.cos (p₂ / 2) : ℂ)
  let s3 : ℂ := (Real.sin (p₃ / 2) : ℂ)
  let c3 : ℂ := (Real.cos (p₃ / 2) : ℂ)
  !![c1 ^ 2 - s1 ^ 2, -2 * Complex.I * s1 * c1, 0, 0, 0, 0;
     -2 * Complex.I * s1 * c1, c1 ^ 2 - s1 ^ 2, 0, 0, 0, 0;
     0, 0, c2 ^ 2 - s2 ^ 2, -2 * s2 * c2, 0, 0;
     0, 0, 2 * s2 * c2, c2 ^ 2 - s2 ^ 2, 0, 0;
     0, 0, 0, 0, (c3 - Complex.I * s3) ^ 2, 0;
     0, 0, 0, 0, 0, (c3 + Complex.I * s3) ^ 2]

private def weylNMat (p₁ p₂ p₃ : ℝ) : Matrix (Fin 6) (Fin 6) ℂ :=
  let s1 : ℂ := (Real.sin (p₁ / 2) : ℂ)
  let c1 : ℂ := (Real.cos (p₁ / 2) : ℂ)
  let s2 : ℂ := (Real.sin (p₂ / 2) : ℂ)
  let c2 : ℂ := (Real.cos (p₂ / 2) : ℂ)
  let s3 : ℂ := (Real.sin (p₃ / 2) : ℂ)
  let c3 : ℂ := (Real.cos (p₃ / 2) : ℂ)
  let a : ℂ := (2 : ℂ) * Complex.I / 3
  let b : ℂ := (2 : ℂ) / 3
  !![0, a * s1, 0, b * s2, a * s3, 0;
     a * s1, 0, -b * s2, 0, 0, -a * s3;
     -2 * c1, 0, 2 * c2, 0, 0, 0;
     0, -2 * c1, 0, 2 * c2, 0, 0;
     -2 * c1, 0, 0, 0, 2 * c3, 0;
     0, -2 * c1, 0, 0, 0, 2 * c3]

private theorem weylRotR_unitary_and_coin :
    weylRotR * weylRotRᴴ = 1 ∧
    weylRotR * coinWeylR * weylRotRᴴ = weylCRot := by
  have h2Ne : (Real.sqrt 2 : ℂ) ≠ 0 := by exact_mod_cast (Real.sqrt_pos.mpr (by norm_num : (0 : ℝ) < 2)).ne'
  have h3Ne : (Real.sqrt 3 : ℂ) ≠ 0 := by exact_mod_cast (Real.sqrt_pos.mpr (by norm_num : (0 : ℝ) < 3)).ne'
  have hSq2 : (Real.sqrt 2 : ℂ) ^ 2 = 2 := by exact_mod_cast Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 2)
  have hSq3 : (Real.sqrt 3 : ℂ) ^ 2 = 3 := by exact_mod_cast Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 3)
  have hRotUnit : weylRotR * weylRotRᴴ = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [weylRotR, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_six] <;>
      (field_simp [h2Ne]; rw [hSq2]; norm_num)
  let rvTarget : Matrix (Fin 6) (Fin 2) ℂ :=
    let t : ℂ := (1 : ℂ) / (Real.sqrt 3 : ℂ)
    !![t, 0; 0, t; t, 0; 0, t; t, 0; 0, t]
  have hRV : weylRotR * weylIsometryPlus = rvTarget := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [weylRotR, weylIsometryPlus, rvTarget, Matrix.mul_apply, Fin.sum_univ_six] <;>
      (field_simp [h2Ne, h3Ne]; rw [hSq2]; (try rw [Complex.I_sq]); ring)
  have hVR : weylIsometryPlusᴴ * weylRotRᴴ = (weylRotR * weylIsometryPlus)ᴴ :=
    (Matrix.conjTranspose_mul weylRotR weylIsometryPlus).symm
  have hCoinRot : weylRotR * coinWeylR * weylRotRᴴ = weylCRot := by
    unfold coinWeylR
    calc
      weylRotR * ((2 : ℂ) • (weylIsometryPlus * weylIsometryPlusᴴ) - 1) * weylRotRᴴ
          = (2 : ℂ) • ((weylRotR * weylIsometryPlus) * (weylIsometryPlusᴴ * weylRotRᴴ)) -
              weylRotR * weylRotRᴴ := by
              simp only [Matrix.mul_sub, Matrix.sub_mul, Matrix.mul_smul, Matrix.smul_mul,
                Matrix.mul_one, Matrix.mul_assoc]
      _ = (2 : ℂ) • ((weylRotR * weylIsometryPlus) * (weylRotR * weylIsometryPlus)ᴴ) - 1 := by
            rw [hVR, hRotUnit]
      _ = weylCRot := by
            rw [hRV]
            ext i j
            fin_cases i <;> fin_cases j <;>
              simp [rvTarget, weylCRot, Matrix.vecMul, dotProduct, Fin.sum_univ_two] <;>
              field_simp [h3Ne] <;>
              (try rw [hSq3]) <;>
              ring
  exact ⟨hRotUnit, hCoinRot⟩

private theorem weylRotR_shift (p₁ p₂ p₃ : ℝ) :
    weylRotR * shiftOcta6 p₁ p₂ p₃ * weylRotRᴴ = weylSRot p₁ p₂ p₃ := by
  have h2Ne : (Real.sqrt 2 : ℂ) ≠ 0 := by exact_mod_cast (Real.sqrt_pos.mpr (by norm_num : (0 : ℝ) < 2)).ne'
  have hSq2 : (Real.sqrt 2 : ℂ) ^ 2 = 2 := by exact_mod_cast Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 2)
  have hExpP : ∀ q : ℝ, Complex.exp (Complex.I * (q : ℂ)) =
      ((Real.cos (q / 2) : ℂ) + Complex.I * (Real.sin (q / 2) : ℂ)) ^ 2 := by
    intro q
    have hq : Complex.I * (q : ℂ) = ((q / 2 : ℝ) : ℂ) * Complex.I + ((q / 2 : ℝ) : ℂ) * Complex.I := by
      push_cast; ring
    rw [hq, Complex.exp_add, ← sq, Complex.exp_mul_I]
    simp [Complex.ofReal_cos, Complex.ofReal_sin, mul_comm]
  have hExpN : ∀ q : ℝ, Complex.exp (-Complex.I * (q : ℂ)) =
      ((Real.cos (q / 2) : ℂ) - Complex.I * (Real.sin (q / 2) : ℂ)) ^ 2 := by
    intro q
    have hq : -Complex.I * (q : ℂ) =
        ((-(q / 2) : ℝ) : ℂ) * Complex.I + ((-(q / 2) : ℝ) : ℂ) * Complex.I := by
      push_cast; ring
    rw [hq, Complex.exp_add, ← sq, Complex.exp_mul_I]
    simp [Complex.ofReal_cos, Complex.ofReal_sin, sub_eq_add_neg, mul_comm]
  let s1 : ℂ := (Real.sin (p₁ / 2) : ℂ)
  let c1 : ℂ := (Real.cos (p₁ / 2) : ℂ)
  let s2 : ℂ := (Real.sin (p₂ / 2) : ℂ)
  let c2 : ℂ := (Real.cos (p₂ / 2) : ℂ)
  let s3 : ℂ := (Real.sin (p₃ / 2) : ℂ)
  let c3 : ℂ := (Real.cos (p₃ / 2) : ℂ)
  let invS2 : ℂ := (1 : ℂ) / (Real.sqrt 2 : ℂ)
  let em1 : ℂ := (c1 - Complex.I * s1) ^ 2
  let ep1 : ℂ := (c1 + Complex.I * s1) ^ 2
  let em2 : ℂ := (c2 - Complex.I * s2) ^ 2
  let ep2 : ℂ := (c2 + Complex.I * s2) ^ 2
  let em3 : ℂ := (c3 - Complex.I * s3) ^ 2
  let ep3 : ℂ := (c3 + Complex.I * s3) ^ 2
  let rs : Matrix (Fin 6) (Fin 6) ℂ :=
    !![invS2 * em1, invS2 * ep1, 0, 0, 0, 0;
       invS2 * em1, -invS2 * ep1, 0, 0, 0, 0;
       0, 0, invS2 * em2, invS2 * ep2, 0, 0;
       0, 0, Complex.I * invS2 * em2, -Complex.I * invS2 * ep2, 0, 0;
       0, 0, 0, 0, em3, 0;
       0, 0, 0, 0, 0, ep3]
  have hShiftDiag : shiftOcta6 p₁ p₂ p₃ =
      Matrix.diagonal ![em1, ep1, em2, ep2, em3, ep3] := by
    unfold shiftOcta6
    simp only [hExpP, hExpN]
    rfl
  have hRS : weylRotR * shiftOcta6 p₁ p₂ p₃ = rs := by
    rw [hShiftDiag]
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [weylRotR, rs, invS2, Matrix.mul_apply, Fin.sum_univ_six]
  rw [hRS]
  have hI2 := Complex.I_sq
  have hI4 : (Complex.I : ℂ) ^ 4 = 1 := by
    calc
      (Complex.I : ℂ) ^ 4 = (Complex.I ^ 2) ^ 2 := by ring
      _ = 1 := by rw [hI2]; norm_num
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [rs, weylRotR, weylSRot, invS2, em1, ep1, em2, ep2, em3, ep3, c1, s1, c2, s2, c3, s3,
      Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_six] <;>
    (try field_simp [h2Ne]) <;>
    (try rw [hSq2]) <;>
    ring_nf <;>
    simp only [hI2, hI4] <;>
    ring

private def weylL1 : Matrix (Fin 6) (Fin 6) ℂ :=
  !![1, 0, 0, 0, 0, 0;
     0, 1, 0, 0, 0, 0;
     -1, 0, 1, 0, 0, 0;
     0, -1, 0, 1, 0, 0;
     -1, 0, 0, 0, 1, 0;
     0, -1, 0, 0, 0, 1]

private def weylL2 : Matrix (Fin 6) (Fin 6) ℂ :=
  !![1, 0, (1 : ℂ) / 3, 0, (1 : ℂ) / 3, 0;
     0, 1, 0, (1 : ℂ) / 3, 0, (1 : ℂ) / 3;
     0, 0, 1, 0, 0, 0;
     0, 0, 0, 1, 0, 0;
     0, 0, 0, 0, 1, 0;
     0, 0, 0, 0, 0, 1]

private def weylMidMat (p₁ p₂ p₃ : ℝ) : Matrix (Fin 6) (Fin 6) ℂ :=
  let s1 : ℂ := (Real.sin (p₁ / 2) : ℂ)
  let c1 : ℂ := (Real.cos (p₁ / 2) : ℂ)
  let s2 : ℂ := (Real.sin (p₂ / 2) : ℂ)
  let c2 : ℂ := (Real.cos (p₂ / 2) : ℂ)
  let s3 : ℂ := (Real.sin (p₃ / 2) : ℂ)
  let c3 : ℂ := (Real.cos (p₃ / 2) : ℂ)
  let b10 : ℂ := c1 ^ 2 - s1 ^ 2
  let b11 : ℂ := -2 * Complex.I * s1 * c1
  let b20 : ℂ := c2 ^ 2 - s2 ^ 2
  let b21 : ℂ := -2 * s2 * c2
  let b30 : ℂ := (c3 - Complex.I * s3) ^ 2
  let b31 : ℂ := (c3 + Complex.I * s3) ^ 2
  !![(1 - b10) / 3, -b11 / 3, (1 - b20) / 3, -b21 / 3, (1 - b30) / 3, 0;
     -b11 / 3, (1 - b10) / 3, b21 / 3, (1 - b20) / 3, 0, (1 - b31) / 3;
     -(1 + b10), -b11, 1 + b20, b21, 0, 0;
     -b11, -(1 + b10), -b21, 1 + b20, 0, 0;
     -(1 + b10), -b11, 0, 0, 1 + b30, 0;
     -b11, -(1 + b10), 0, 0, 0, 1 + b31]

private def weylEInv (p₁ p₂ p₃ : ℝ) : Matrix (Fin 6) (Fin 6) ℂ :=
  let s1 : ℂ := (Real.sin (p₁ / 2) : ℂ)
  let c1 : ℂ := (Real.cos (p₁ / 2) : ℂ)
  let s2 : ℂ := (Real.sin (p₂ / 2) : ℂ)
  let c2 : ℂ := (Real.cos (p₂ / 2) : ℂ)
  let s3 : ℂ := (Real.sin (p₃ / 2) : ℂ)
  let c3 : ℂ := (Real.cos (p₃ / 2) : ℂ)
  blockDiag222
    !![c1, Complex.I * s1; Complex.I * s1, c1]
    !![c2, s2; -s2, c2]
    !![c3 + Complex.I * s3, 0; 0, c3 - Complex.I * s3]

private def weylL21 : Matrix (Fin 6) (Fin 6) ℂ :=
  !![(1 : ℂ) / 3, 0, (1 : ℂ) / 3, 0, (1 : ℂ) / 3, 0;
     0, (1 : ℂ) / 3, 0, (1 : ℂ) / 3, 0, (1 : ℂ) / 3;
     -1, 0, 1, 0, 0, 0;
     0, -1, 0, 1, 0, 0;
     -1, 0, 0, 0, 1, 0;
     0, -1, 0, 0, 0, 1]

private def weylL21C : Matrix (Fin 6) (Fin 6) ℂ :=
  !![(1 : ℂ) / 3, 0, (1 : ℂ) / 3, 0, (1 : ℂ) / 3, 0;
     0, (1 : ℂ) / 3, 0, (1 : ℂ) / 3, 0, (1 : ℂ) / 3;
     1, 0, -1, 0, 0, 0;
     0, 1, 0, -1, 0, 0;
     1, 0, 0, 0, -1, 0;
     0, 1, 0, 0, 0, -1]

private theorem weylL2_mul_L1 : weylL2 * weylL1 = weylL21 := by
  ext i j; fin_cases i <;> fin_cases j <;>
    simp [weylL2, weylL1, weylL21, Matrix.mul_apply, Fin.sum_univ_six] <;> norm_num

private theorem weylL21_mul_CRot : weylL21 * weylCRot = weylL21C := by
  ext i j; fin_cases i <;> fin_cases j <;>
    simp [weylL21, weylCRot, weylL21C, Matrix.mul_apply, Fin.sum_univ_six] <;> norm_num

private theorem weylWalk6_l2_l1_step (p₁ p₂ p₃ : ℝ) :
    weylL2 * weylL1 * (1 - weylCRot * weylSRot p₁ p₂ p₃) = weylMidMat p₁ p₂ p₃ := by
  calc
    weylL2 * weylL1 * (1 - weylCRot * weylSRot p₁ p₂ p₃)
        = weylL21 * (1 - weylCRot * weylSRot p₁ p₂ p₃) := by rw [weylL2_mul_L1]
    _ = weylL21 - (weylL21 * weylCRot) * weylSRot p₁ p₂ p₃ := by
          rw [Matrix.mul_sub, Matrix.mul_one, Matrix.mul_assoc]
    _ = weylL21 - weylL21C * weylSRot p₁ p₂ p₃ := by rw [weylL21_mul_CRot]
    _ = weylMidMat p₁ p₂ p₃ := by
          ext i j; fin_cases i <;> fin_cases j <;>
            simp [-Complex.ofReal_sin, -Complex.ofReal_cos, weylL21, weylL21C, weylSRot,
              weylMidMat, Matrix.sub_apply] <;> ring

private theorem weylWalk6_eInv_step (p₁ p₂ p₃ : ℝ) :
    weylMidMat p₁ p₂ p₃ * weylEInv p₁ p₂ p₃ = weylNMat p₁ p₂ p₃ := by
  let s1 : ℂ := (Real.sin (p₁ / 2) : ℂ)
  let c1 : ℂ := (Real.cos (p₁ / 2) : ℂ)
  let s2 : ℂ := (Real.sin (p₂ / 2) : ℂ)
  let c2 : ℂ := (Real.cos (p₂ / 2) : ℂ)
  let s3 : ℂ := (Real.sin (p₃ / 2) : ℂ)
  let c3 : ℂ := (Real.cos (p₃ / 2) : ℂ)
  have hsc1 : c1 ^ 2 + s1 ^ 2 = 1 := by
    dsimp only [c1, s1]; exact_mod_cast Real.cos_sq_add_sin_sq (p₁ / 2)
  have hsc2 : c2 ^ 2 + s2 ^ 2 = 1 := by
    dsimp only [c2, s2]; exact_mod_cast Real.cos_sq_add_sin_sq (p₂ / 2)
  have hsc3 : c3 ^ 2 + s3 ^ 2 = 1 := by
    dsimp only [c3, s3]; exact_mod_cast Real.cos_sq_add_sin_sq (p₃ / 2)
  let b10 : ℂ := c1 ^ 2 - s1 ^ 2
  let b11 : ℂ := -2 * Complex.I * s1 * c1
  let b20 : ℂ := c2 ^ 2 - s2 ^ 2
  let b21 : ℂ := -2 * s2 * c2
  let b30 : ℂ := (c3 - Complex.I * s3) ^ 2
  let b31 : ℂ := (c3 + Complex.I * s3) ^ 2
  have hI2 := Complex.I_sq
  have hE1a : (1 - b10) * c1 - b11 * (Complex.I * s1) = 0 := by
    dsimp only [b10, b11]
    have : (1 - (c1 ^ 2 - s1 ^ 2)) * c1 - (-2 * Complex.I * s1 * c1) * (Complex.I * s1) =
        c1 * (1 - c1 ^ 2 + s1 ^ 2 + 2 * Complex.I ^ 2 * s1 ^ 2) := by ring
    rw [this, hI2]; linear_combination -c1 * hsc1
  have hE1b : (1 - b10) * (Complex.I * s1) - b11 * c1 = 2 * Complex.I * s1 := by
    dsimp only [b10, b11]; linear_combination Complex.I * s1 * hsc1
  have hE1c : -(1 + b10) * c1 - b11 * (Complex.I * s1) = -2 * c1 := by
    dsimp only [b10, b11]
    have : -(1 + (c1 ^ 2 - s1 ^ 2)) * c1 - (-2 * Complex.I * s1 * c1) * (Complex.I * s1) =
        -c1 * (1 + c1 ^ 2 - s1 ^ 2 - 2 * Complex.I ^ 2 * s1 ^ 2) := by ring
    rw [this, hI2]; linear_combination -c1 * hsc1
  have hE1d : -(1 + b10) * (Complex.I * s1) - b11 * c1 = 0 := by
    dsimp only [b10, b11]; linear_combination Complex.I * s1 * hsc1
  have hE2a : (1 - b20) * c2 + b21 * s2 = 0 := by
    dsimp only [b20, b21]; linear_combination -c2 * hsc2
  have hE2b : (1 - b20) * s2 - b21 * c2 = 2 * s2 := by
    dsimp only [b20, b21]; linear_combination s2 * hsc2
  have hE2c : (1 + b20) * c2 - b21 * s2 = 2 * c2 := by
    dsimp only [b20, b21]; linear_combination c2 * hsc2
  have hE2d : (1 + b20) * s2 + b21 * c2 = 0 := by
    dsimp only [b20, b21]; linear_combination -s2 * hsc2
  have hE3a : (1 - b30) * (c3 + Complex.I * s3) = 2 * Complex.I * s3 := by
    dsimp only [b30]
    have : (1 - (c3 - Complex.I * s3) ^ 2) * (c3 + Complex.I * s3) =
        c3 + Complex.I * s3 - (c3 - Complex.I * s3) * (c3 ^ 2 - Complex.I ^ 2 * s3 ^ 2) := by ring
    rw [this, hI2]; linear_combination -(c3 - Complex.I * s3) * hsc3
  have hE3b : (1 - b31) * (c3 - Complex.I * s3) = -2 * Complex.I * s3 := by
    dsimp only [b31]
    have : (1 - (c3 + Complex.I * s3) ^ 2) * (c3 - Complex.I * s3) =
        c3 - Complex.I * s3 - (c3 + Complex.I * s3) * (c3 ^ 2 - Complex.I ^ 2 * s3 ^ 2) := by ring
    rw [this, hI2]; linear_combination -(c3 + Complex.I * s3) * hsc3
  have hE3c : (1 + b30) * (c3 + Complex.I * s3) = 2 * c3 := by
    dsimp only [b30]
    have : (1 + (c3 - Complex.I * s3) ^ 2) * (c3 + Complex.I * s3) =
        c3 + Complex.I * s3 + (c3 - Complex.I * s3) * (c3 ^ 2 - Complex.I ^ 2 * s3 ^ 2) := by ring
    rw [this, hI2]; linear_combination (c3 - Complex.I * s3) * hsc3
  have hE3d : (1 + b31) * (c3 - Complex.I * s3) = 2 * c3 := by
    dsimp only [b31]
    have : (1 + (c3 + Complex.I * s3) ^ 2) * (c3 - Complex.I * s3) =
        c3 - Complex.I * s3 + (c3 + Complex.I * s3) * (c3 ^ 2 - Complex.I ^ 2 * s3 ^ 2) := by ring
    rw [this, hI2]; linear_combination (c3 + Complex.I * s3) * hsc3
  dsimp only [s1, c1, s2, c2, s3, c3, b10, b11, b20, b21, b30, b31] at hE1a hE1b hE1c hE1d hE2a hE2b
  dsimp only [s1, c1, s2, c2, s3, c3, b10, b11, b20, b21, b30, b31] at hE2c hE2d hE3a hE3b hE3c hE3d
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [-Complex.ofReal_sin, -Complex.ofReal_cos, weylMidMat, weylEInv, blockDiag222, weylNMat,
      Matrix.mul_apply, Fin.sum_univ_six] <;>
    first
    | (ring; done)
    | linear_combination (1 / 3 : ℂ) * hE1a
    | linear_combination (1 / 3 : ℂ) * hE1b
    | linear_combination hE1c
    | linear_combination hE1d
    | linear_combination (1 / 3 : ℂ) * hE2a
    | linear_combination (1 / 3 : ℂ) * hE2b
    | linear_combination -(1 / 3 : ℂ) * hE2b
    | linear_combination hE2c
    | linear_combination hE2d
    | linear_combination -hE2d
    | linear_combination (1 / 3 : ℂ) * hE3a
    | linear_combination (1 / 3 : ℂ) * hE3b
    | linear_combination hE3c
    | linear_combination hE3d

private theorem weylWalk6_det_eq_nMat_det (p₁ p₂ p₃ : ℝ) :
    Matrix.det (1 - weylWalk6 p₁ p₂ p₃) = (weylNMat p₁ p₂ p₃).det := by
  rcases weylRotR_unitary_and_coin with ⟨hRotUnit, hCoinRot⟩
  have hRotUnitL : weylRotRᴴ * weylRotR = 1 := mat_mul_eq_one_comm hRotUnit
  have hShiftRot := weylRotR_shift p₁ p₂ p₃
  let s1 : ℂ := (Real.sin (p₁ / 2) : ℂ)
  let c1 : ℂ := (Real.cos (p₁ / 2) : ℂ)
  let s2 : ℂ := (Real.sin (p₂ / 2) : ℂ)
  let c2 : ℂ := (Real.cos (p₂ / 2) : ℂ)
  let s3 : ℂ := (Real.sin (p₃ / 2) : ℂ)
  let c3 : ℂ := (Real.cos (p₃ / 2) : ℂ)
  have hsc1 : c1 ^ 2 + s1 ^ 2 = 1 := by
    dsimp only [c1, s1]; exact_mod_cast Real.cos_sq_add_sin_sq (p₁ / 2)
  have hsc2 : c2 ^ 2 + s2 ^ 2 = 1 := by
    dsimp only [c2, s2]; exact_mod_cast Real.cos_sq_add_sin_sq (p₂ / 2)
  have hsc3 : c3 ^ 2 + s3 ^ 2 = 1 := by
    dsimp only [c3, s3]; exact_mod_cast Real.cos_sq_add_sin_sq (p₃ / 2)
  have hDetL1 : weylL1.det = 1 := by
    rw [det_lowerTriangular_eq_prod_diag]
    · rw [Fin.prod_univ_six]; simp [weylL1]
    · intro i j hij; fin_cases i <;> fin_cases j <;> first | exact absurd hij (by decide) | simp [weylL1]
  have hDetL2 : weylL2.det = 1 := by
    rw [det_upperTriangular_eq_prod_diag]
    · rw [Fin.prod_univ_six]; simp [weylL2]
    · intro i j hji; fin_cases i <;> fin_cases j <;> first | exact absurd hji (by decide) | simp [weylL2]
  have hDetEInv : (weylEInv p₁ p₂ p₃).det = 1 := by
    unfold weylEInv
    rw [det_blockDiag222]
    simp only [Matrix.det_fin_two, Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one]
    have h1 : c1 * c1 - Complex.I * s1 * (Complex.I * s1) = 1 := by
      have : c1 * c1 - Complex.I * s1 * (Complex.I * s1) = c1 ^ 2 - Complex.I ^ 2 * s1 ^ 2 := by ring
      rw [this, Complex.I_sq]; linear_combination hsc1
    have h2 : c2 * c2 - s2 * -s2 = 1 := by linear_combination hsc2
    have h3 : (c3 + Complex.I * s3) * (c3 - Complex.I * s3) - 0 * 0 = 1 := by
      have : (c3 + Complex.I * s3) * (c3 - Complex.I * s3) - 0 * 0 = c3 ^ 2 - Complex.I ^ 2 * s3 ^ 2 := by ring
      rw [this, Complex.I_sq]; linear_combination hsc3
    change (c1 * c1 - Complex.I * s1 * (Complex.I * s1)) * (c2 * c2 - s2 * -s2) *
      ((c3 + Complex.I * s3) * (c3 - Complex.I * s3) - 0 * 0) = 1
    rw [h1, h2, h3]; norm_num
  have hRotConj : weylRotR * (1 - weylWalk6 p₁ p₂ p₃) * weylRotRᴴ =
      1 - (weylRotR * coinWeylR * weylRotRᴴ) * (weylRotR * shiftOcta6 p₁ p₂ p₃ * weylRotRᴴ) := by
    unfold weylWalk6
    calc
      weylRotR * (1 - coinWeylR * shiftOcta6 p₁ p₂ p₃) * weylRotRᴴ
          = weylRotR * weylRotRᴴ - weylRotR * coinWeylR * (1 : Matrix (Fin 6) (Fin 6) ℂ) *
              shiftOcta6 p₁ p₂ p₃ * weylRotRᴴ := by
              simp only [Matrix.mul_sub, Matrix.sub_mul, Matrix.mul_one, Matrix.mul_assoc]
      _ = 1 - (weylRotR * coinWeylR * weylRotRᴴ) * (weylRotR * shiftOcta6 p₁ p₂ p₃ * weylRotRᴴ) := by
            rw [hRotUnit, ← hRotUnitL]; simp only [Matrix.mul_assoc]
  have hRedEq : weylL2 * weylL1 * (weylRotR * (1 - weylWalk6 p₁ p₂ p₃) * weylRotRᴴ) * weylEInv p₁ p₂ p₃ =
      weylNMat p₁ p₂ p₃ := by
    rw [hRotConj, hCoinRot, hShiftRot, weylWalk6_l2_l1_step, weylWalk6_eInv_step]
  have hD := congrArg Matrix.det hRedEq
  rw [Matrix.det_mul, Matrix.det_mul, Matrix.det_mul, Matrix.det_mul, Matrix.det_mul,
    hDetL2, hDetL1, hDetEInv] at hD
  have hDetRot : weylRotR.det * weylRotRᴴ.det = 1 := by
    rw [← Matrix.det_mul, hRotUnit, Matrix.det_one]
  calc
    Matrix.det (1 - weylWalk6 p₁ p₂ p₃)
        = (weylRotR.det * weylRotRᴴ.det) * Matrix.det (1 - weylWalk6 p₁ p₂ p₃) := by
            rw [hDetRot, one_mul]
    _ = 1 * 1 * (weylRotR.det * Matrix.det (1 - weylWalk6 p₁ p₂ p₃) * weylRotRᴴ.det) * 1 := by ring
    _ = (weylNMat p₁ p₂ p₃).det := hD

private theorem weylWalk6_exact_det (p₁ p₂ p₃ : ℝ) :
    Matrix.det (1 - weylWalk6 p₁ p₂ p₃) =
      ((((64 : ℝ) / 9) *
        (Real.sin (p₁ / 2) ^ 2 * Real.cos (p₂ / 2) ^ 2 * Real.cos (p₃ / 2) ^ 2 +
         Real.cos (p₁ / 2) ^ 2 * Real.sin (p₂ / 2) ^ 2 * Real.cos (p₃ / 2) ^ 2 +
         Real.cos (p₁ / 2) ^ 2 * Real.cos (p₂ / 2) ^ 2 * Real.sin (p₃ / 2) ^ 2) : ℝ) : ℂ) := by
  let s1 : ℂ := (Real.sin (p₁ / 2) : ℂ)
  let c1 : ℂ := (Real.cos (p₁ / 2) : ℂ)
  let s2 : ℂ := (Real.sin (p₂ / 2) : ℂ)
  let c2 : ℂ := (Real.cos (p₂ / 2) : ℂ)
  let s3 : ℂ := (Real.sin (p₃ / 2) : ℂ)
  let c3 : ℂ := (Real.cos (p₃ / 2) : ℂ)
  let a : ℂ := (2 : ℂ) * Complex.I / 3
  let b : ℂ := (2 : ℂ) / 3
  let nMat : Matrix (Fin 6) (Fin 6) ℂ := weylNMat p₁ p₂ p₃
  have hDetSame : Matrix.det (1 - weylWalk6 p₁ p₂ p₃) = nMat.det :=
    weylWalk6_det_eq_nMat_det p₁ p₂ p₃
  have hDetN : nMat.det =
      ((64 : ℂ) / 9) * (s1 ^ 2 * c2 ^ 2 * c3 ^ 2 + c1 ^ 2 * s2 ^ 2 * c3 ^ 2 + c1 ^ 2 * c2 ^ 2 * s3 ^ 2) := by
    have hSub15 : (nMat.submatrix (Fin.succAbove 1) (Fin.succAbove 5)).det =
        16 * a * s3 * c1 ^ 2 * c2 ^ 2 := by
      let M1 := nMat.submatrix (Fin.succAbove 1) (Fin.succAbove 5)
      change M1.det = 16 * a * s3 * c1 ^ 2 * c2 ^ 2
      rw [Matrix.det_succ_row M1 4, Fin.sum_univ_five]
      have hr0 : M1 4 0 = 0 := rfl
      have hr1 : M1 4 1 = -2 * c1 := rfl
      have hr2 : M1 4 2 = 0 := rfl
      have hr3 : M1 4 3 = 0 := rfl
      have hr4 : M1 4 4 = 0 := rfl
      have hv4 : ((4 : Fin 5) : ℕ) = 4 := rfl
      simp only [hr0, hr1, hr2, hr3, hr4, hv4, Fin.val_one, zero_mul, mul_zero, add_zero, zero_add]
      rw [det_fin4_eq]
      have e00 : M1 (Fin.succAbove 4 0) (Fin.succAbove 1 0) = 0 := rfl
      have e01 : M1 (Fin.succAbove 4 0) (Fin.succAbove 1 1) = 0 := rfl
      have e02 : M1 (Fin.succAbove 4 0) (Fin.succAbove 1 2) = b * s2 := rfl
      have e03 : M1 (Fin.succAbove 4 0) (Fin.succAbove 1 3) = a * s3 := rfl
      have e10 : M1 (Fin.succAbove 4 1) (Fin.succAbove 1 0) = -2 * c1 := rfl
      have e11 : M1 (Fin.succAbove 4 1) (Fin.succAbove 1 1) = 2 * c2 := rfl
      have e12 : M1 (Fin.succAbove 4 1) (Fin.succAbove 1 2) = 0 := rfl
      have e13 : M1 (Fin.succAbove 4 1) (Fin.succAbove 1 3) = 0 := rfl
      have e20 : M1 (Fin.succAbove 4 2) (Fin.succAbove 1 0) = 0 := rfl
      have e21 : M1 (Fin.succAbove 4 2) (Fin.succAbove 1 1) = 0 := rfl
      have e22 : M1 (Fin.succAbove 4 2) (Fin.succAbove 1 2) = 2 * c2 := rfl
      have e23 : M1 (Fin.succAbove 4 2) (Fin.succAbove 1 3) = 0 := rfl
      have e30 : M1 (Fin.succAbove 4 3) (Fin.succAbove 1 0) = -2 * c1 := rfl
      have e31 : M1 (Fin.succAbove 4 3) (Fin.succAbove 1 1) = 0 := rfl
      have e32 : M1 (Fin.succAbove 4 3) (Fin.succAbove 1 2) = 0 := rfl
      have e33 : M1 (Fin.succAbove 4 3) (Fin.succAbove 1 3) = 2 * c3 := rfl
      simp only [Matrix.submatrix_apply, e00, e01, e02, e03, e10, e11, e12, e13,
        e20, e21, e22, e23, e30, e31, e32, e33]
      ring
    have hSub55 : (nMat.submatrix (Fin.succAbove 5) (Fin.succAbove 5)).det =
        (32 / 9 : ℂ) * c3 * (s1 ^ 2 * c2 ^ 2 + c1 ^ 2 * s2 ^ 2) := by
      let M5 := nMat.submatrix (Fin.succAbove 5) (Fin.succAbove 5)
      change M5.det = (32 / 9 : ℂ) * c3 * (s1 ^ 2 * c2 ^ 2 + c1 ^ 2 * s2 ^ 2)
      rw [Matrix.det_succ_column M5 4, Fin.sum_univ_five]
      have hc0 : M5 0 4 = a * s3 := rfl
      have hc1 : M5 1 4 = 0 := rfl
      have hc2 : M5 2 4 = 0 := rfl
      have hc3 : M5 3 4 = 0 := rfl
      have hc4 : M5 4 4 = 2 * c3 := rfl
      have hv4 : ((4 : Fin 5) : ℕ) = 4 := rfl
      simp only [hc0, hc1, hc2, hc3, hc4, hv4, Fin.val_zero, zero_mul, mul_zero, add_zero, zero_add]
      have hM0 : (M5.submatrix (Fin.succAbove 0) (Fin.succAbove 4)).det = 0 := by
        rw [det_fin4_eq]
        have f00 : M5 (Fin.succAbove 0 0) (Fin.succAbove 4 0) = a * s1 := rfl
        have f01 : M5 (Fin.succAbove 0 0) (Fin.succAbove 4 1) = 0 := rfl
        have f02 : M5 (Fin.succAbove 0 0) (Fin.succAbove 4 2) = -b * s2 := rfl
        have f03 : M5 (Fin.succAbove 0 0) (Fin.succAbove 4 3) = 0 := rfl
        have f10 : M5 (Fin.succAbove 0 1) (Fin.succAbove 4 0) = -2 * c1 := rfl
        have f11 : M5 (Fin.succAbove 0 1) (Fin.succAbove 4 1) = 0 := rfl
        have f12 : M5 (Fin.succAbove 0 1) (Fin.succAbove 4 2) = 2 * c2 := rfl
        have f13 : M5 (Fin.succAbove 0 1) (Fin.succAbove 4 3) = 0 := rfl
        have f20 : M5 (Fin.succAbove 0 2) (Fin.succAbove 4 0) = 0 := rfl
        have f21 : M5 (Fin.succAbove 0 2) (Fin.succAbove 4 1) = -2 * c1 := rfl
        have f22 : M5 (Fin.succAbove 0 2) (Fin.succAbove 4 2) = 0 := rfl
        have f23 : M5 (Fin.succAbove 0 2) (Fin.succAbove 4 3) = 2 * c2 := rfl
        have f30 : M5 (Fin.succAbove 0 3) (Fin.succAbove 4 0) = -2 * c1 := rfl
        have f31 : M5 (Fin.succAbove 0 3) (Fin.succAbove 4 1) = 0 := rfl
        have f32 : M5 (Fin.succAbove 0 3) (Fin.succAbove 4 2) = 0 := rfl
        have f33 : M5 (Fin.succAbove 0 3) (Fin.succAbove 4 3) = 0 := rfl
        simp only [Matrix.submatrix_apply, f00, f01, f02, f03, f10, f11, f12, f13,
          f20, f21, f22, f23, f30, f31, f32, f33]
        ring
      have hM4 : (M5.submatrix (Fin.succAbove 4) (Fin.succAbove 4)).det =
          (16 / 9 : ℂ) * (s1 ^ 2 * c2 ^ 2 + c1 ^ 2 * s2 ^ 2) := by
        rw [det_fin4_eq]
        have g00 : M5 (Fin.succAbove 4 0) (Fin.succAbove 4 0) = 0 := rfl
        have g01 : M5 (Fin.succAbove 4 0) (Fin.succAbove 4 1) = a * s1 := rfl
        have g02 : M5 (Fin.succAbove 4 0) (Fin.succAbove 4 2) = 0 := rfl
        have g03 : M5 (Fin.succAbove 4 0) (Fin.succAbove 4 3) = b * s2 := rfl
        have g10 : M5 (Fin.succAbove 4 1) (Fin.succAbove 4 0) = a * s1 := rfl
        have g11 : M5 (Fin.succAbove 4 1) (Fin.succAbove 4 1) = 0 := rfl
        have g12 : M5 (Fin.succAbove 4 1) (Fin.succAbove 4 2) = -b * s2 := rfl
        have g13 : M5 (Fin.succAbove 4 1) (Fin.succAbove 4 3) = 0 := rfl
        have g20 : M5 (Fin.succAbove 4 2) (Fin.succAbove 4 0) = -2 * c1 := rfl
        have g21 : M5 (Fin.succAbove 4 2) (Fin.succAbove 4 1) = 0 := rfl
        have g22 : M5 (Fin.succAbove 4 2) (Fin.succAbove 4 2) = 2 * c2 := rfl
        have g23 : M5 (Fin.succAbove 4 2) (Fin.succAbove 4 3) = 0 := rfl
        have g30 : M5 (Fin.succAbove 4 3) (Fin.succAbove 4 0) = 0 := rfl
        have g31 : M5 (Fin.succAbove 4 3) (Fin.succAbove 4 1) = -2 * c1 := rfl
        have g32 : M5 (Fin.succAbove 4 3) (Fin.succAbove 4 2) = 0 := rfl
        have g33 : M5 (Fin.succAbove 4 3) (Fin.succAbove 4 3) = 2 * c2 := rfl
        simp only [Matrix.submatrix_apply, g00, g01, g02, g03, g10, g11, g12, g13,
          g20, g21, g22, g23, g30, g31, g32, g33, a, b]
        have hI2 := Complex.I_sq
        ring_nf
        rw [hI2]
        ring
      rw [hM0, hM4]
      ring
    rw [Matrix.det_succ_column nMat 5, Fin.sum_univ_six]
    have hnc0 : nMat 0 5 = 0 := rfl
    have hnc1 : nMat 1 5 = -a * s3 := rfl
    have hnc2 : nMat 2 5 = 0 := rfl
    have hnc3 : nMat 3 5 = 0 := rfl
    have hnc4 : nMat 4 5 = 0 := rfl
    have hnc5 : nMat 5 5 = 2 * c3 := rfl
    have hv5 : ((5 : Fin 6) : ℕ) = 5 := rfl
    simp only [hnc0, hnc1, hnc2, hnc3, hnc4, hnc5, hv5, Fin.val_one, zero_mul, mul_zero,
      add_zero, zero_add, hSub15, hSub55]
    simp only [a]
    have hI2 := Complex.I_sq
    ring_nf
    rw [hI2]
    ring
  rw [hDetSame, hDetN]
  push_cast
  simp [s1, c1, s2, c2, s3, c3]

private theorem weylWalk6_zero_set_characterization (p₁ p₂ p₃ : ℝ) :
    (Matrix.det (1 - weylWalk6 p₁ p₂ p₃) = 0 ↔
      (Real.sin (p₁ / 2) = 0 ∧ Real.sin (p₂ / 2) = 0 ∧ Real.sin (p₃ / 2) = 0) ∨
      (Real.cos (p₁ / 2) = 0 ∧ Real.cos (p₂ / 2) = 0) ∨
      (Real.cos (p₂ / 2) = 0 ∧ Real.cos (p₃ / 2) = 0) ∨
      (Real.cos (p₃ / 2) = 0 ∧ Real.cos (p₁ / 2) = 0)) ∧
    (Matrix.det (1 - weylWalk6 p₁ p₂ p₃) ≠ 0 → 0 < (Matrix.det (1 - weylWalk6 p₁ p₂ p₃)).re) := by
  set s1 := Real.sin (p₁ / 2)
  set c1 := Real.cos (p₁ / 2)
  set s2 := Real.sin (p₂ / 2)
  set c2 := Real.cos (p₂ / 2)
  set s3 := Real.sin (p₃ / 2)
  set c3 := Real.cos (p₃ / 2)
  set q : ℝ := s1 ^ 2 * c2 ^ 2 * c3 ^ 2 + c1 ^ 2 * s2 ^ 2 * c3 ^ 2 + c1 ^ 2 * c2 ^ 2 * s3 ^ 2
  have hDet : Matrix.det (1 - weylWalk6 p₁ p₂ p₃) = (((64 : ℝ) / 9 * q : ℝ) : ℂ) :=
    weylWalk6_exact_det p₁ p₂ p₃
  have hqNonneg : 0 ≤ q := by positivity
  have hsc1 : c1 ^ 2 + s1 ^ 2 = 1 := Real.cos_sq_add_sin_sq (p₁ / 2)
  have hsc2 : c2 ^ 2 + s2 ^ 2 = 1 := Real.cos_sq_add_sin_sq (p₂ / 2)
  have hsc3 : c3 ^ 2 + s3 ^ 2 = 1 := Real.cos_sq_add_sin_sq (p₃ / 2)
  constructor
  · rw [hDet, Complex.ofReal_eq_zero]
    constructor
    · intro hZero
      have hq : q = 0 := by linarith
      have ht1 : s1 ^ 2 * c2 ^ 2 * c3 ^ 2 = 0 := by
        nlinarith [sq_nonneg (s1 * c2 * c3), sq_nonneg (c1 * s2 * c3), sq_nonneg (c1 * c2 * s3)]
      have ht2 : c1 ^ 2 * s2 ^ 2 * c3 ^ 2 = 0 := by
        nlinarith [sq_nonneg (s1 * c2 * c3), sq_nonneg (c1 * s2 * c3), sq_nonneg (c1 * c2 * s3)]
      have ht3 : c1 ^ 2 * c2 ^ 2 * s3 ^ 2 = 0 := by
        nlinarith [sq_nonneg (s1 * c2 * c3), sq_nonneg (c1 * s2 * c3), sq_nonneg (c1 * c2 * s3)]
      by_cases hc1 : c1 = 0
      · by_cases hc2 : c2 = 0
        · exact Or.inr (Or.inl ⟨hc1, hc2⟩)
        · by_cases hc3 : c3 = 0
          · exact Or.inr (Or.inr (Or.inr ⟨hc3, hc1⟩))
          · have hs1 : s1 ^ 2 = 1 := by nlinarith
            have hPos : 0 < s1 ^ 2 * c2 ^ 2 * c3 ^ 2 := by
              rw [hs1, one_mul]; positivity
            linarith
      · by_cases hc2 : c2 = 0
        · by_cases hc3 : c3 = 0
          · exact Or.inr (Or.inr (Or.inl ⟨hc2, hc3⟩))
          · have hs2 : s2 ^ 2 = 1 := by nlinarith
            have hPos : 0 < c1 ^ 2 * s2 ^ 2 * c3 ^ 2 := by
              rw [hs2]; positivity
            linarith
        · by_cases hc3 : c3 = 0
          · have hs3 : s3 ^ 2 = 1 := by nlinarith
            have hPos : 0 < c1 ^ 2 * c2 ^ 2 * s3 ^ 2 := by
              rw [hs3]; positivity
            linarith
          · left
            have hs1 : s1 = 0 := by
              have hPos : 0 < c2 ^ 2 * c3 ^ 2 := by positivity
              have hs1Sq : s1 ^ 2 = 0 := by nlinarith
              exact sq_eq_zero_iff.mp hs1Sq
            have hs2 : s2 = 0 := by
              have hPos : 0 < c1 ^ 2 * c3 ^ 2 := by positivity
              have hs2Sq : s2 ^ 2 = 0 := by nlinarith
              exact sq_eq_zero_iff.mp hs2Sq
            have hs3 : s3 = 0 := by
              have hPos : 0 < c1 ^ 2 * c2 ^ 2 := by positivity
              have hs3Sq : s3 ^ 2 = 0 := by nlinarith
              exact sq_eq_zero_iff.mp hs3Sq
            exact ⟨hs1, hs2, hs3⟩
    · rintro (⟨h1, h2, h3⟩ | ⟨h1, h2⟩ | ⟨h2, h3⟩ | ⟨h3, h1⟩)
      · simp [q, h1, h2, h3]
      · simp [q, h1, h2]
      · simp [q, h2, h3]
      · simp [q, h3, h1]
  · intro hNe
    rw [hDet] at hNe ⊢
    rw [Complex.ofReal_re]
    have hqNe : q ≠ 0 := by
      intro hq0
      apply hNe
      simp [hq0]
    have hqPos : 0 < q := lt_of_le_of_ne hqNonneg (Ne.symm hqNe)
    positivity

private theorem splitStep_and_symWeyl_props :
    (∀ p₁ p₂ p₃ : ℝ, (splitStepWeyl p₁ p₂ p₃)ᴴ * splitStepWeyl p₁ p₂ p₃ = 1) ∧
    (∀ p₁ p₂ p₃ : ℝ,
      Matrix.trace (splitStepWeyl p₁ p₂ p₃) =
        2 * ((Real.cos p₁ * Real.cos p₂ * Real.cos p₃ +
          Real.sin p₁ * Real.sin p₂ * Real.sin p₃ : ℝ) : ℂ)) ∧
    Matrix.trace (splitStepWeyl (Real.pi / 2) (Real.pi / 2) (Real.pi / 2)) ≠
      Matrix.trace (splitStepWeyl (-(Real.pi / 2)) (-(Real.pi / 2)) (-(Real.pi / 2))) ∧
    (∀ p₁ p₂ p₃ : ℝ, (symWeyl p₁ p₂ p₃)ᴴ * symWeyl p₁ p₂ p₃ = 1) ∧
    (∀ p₁ p₂ p₃ : ℝ,
      Matrix.trace (symWeyl p₁ p₂ p₃) =
        2 * ((Real.cos (2 * p₁) * Real.cos (2 * p₂) * Real.cos (2 * p₃) : ℝ) : ℂ)) ∧
    (∀ p₁ p₂ p₃ : ℝ,
      Matrix.trace (symWeyl (-p₁) (-p₂) (-p₃)) = Matrix.trace (symWeyl p₁ p₂ p₃)) := by
  have hU1 : ∀ p : ℝ, (pauliShift1 p)ᴴ * pauliShift1 p = 1 := by
    intro p; ext i j; fin_cases i <;> fin_cases j <;>
      simp [-Complex.ofReal_cos, -Complex.ofReal_sin, pauliShift1, Matrix.mul_apply,
        Matrix.conjTranspose_apply, Fin.sum_univ_two] <;>
      (apply Complex.ext <;> simp [-Complex.ofReal_cos, -Complex.ofReal_sin];
       first | (ring; done) | linarith [Real.cos_sq_add_sin_sq p])
  have hU2 : ∀ p : ℝ, (pauliShift2 p)ᴴ * pauliShift2 p = 1 := by
    intro p; ext i j; fin_cases i <;> fin_cases j <;>
      simp [-Complex.ofReal_cos, -Complex.ofReal_sin, pauliShift2, Matrix.mul_apply,
        Matrix.conjTranspose_apply, Fin.sum_univ_two] <;>
      (apply Complex.ext <;> simp [-Complex.ofReal_cos, -Complex.ofReal_sin];
       first | (ring; done) | linarith [Real.cos_sq_add_sin_sq p])
  have hU3 : ∀ p : ℝ, (pauliShift3 p)ᴴ * pauliShift3 p = 1 := by
    intro p; ext i j; fin_cases i <;> fin_cases j <;>
      simp [-Complex.ofReal_cos, -Complex.ofReal_sin, pauliShift3, Matrix.mul_apply,
        Matrix.conjTranspose_apply, Fin.sum_univ_two] <;>
      (apply Complex.ext <;> simp [-Complex.ofReal_cos, -Complex.ofReal_sin] <;>
       first | (ring; done) | linarith [Real.cos_sq_add_sin_sq p])
  have hMulU : ∀ {A B : Matrix (Fin 2) (Fin 2) ℂ}, Aᴴ * A = 1 → Bᴴ * B = 1 → (A * B)ᴴ * (A * B) = 1 := by
    intro A B hA hB
    calc
      (A * B)ᴴ * (A * B) = Bᴴ * (Aᴴ * A) * B := by simp only [Matrix.conjTranspose_mul, Matrix.mul_assoc]
      _ = 1 := by rw [hA, Matrix.mul_one, hB]
  have hTrSplit : ∀ p₁ p₂ p₃ : ℝ,
      Matrix.trace (splitStepWeyl p₁ p₂ p₃) =
        2 * ((Real.cos p₁ * Real.cos p₂ * Real.cos p₃ +
          Real.sin p₁ * Real.sin p₂ * Real.sin p₃ : ℝ) : ℂ) := by
    intro p₁ p₂ p₃
    simp [-Complex.ofReal_cos, -Complex.ofReal_sin, splitStepWeyl, pauliShift1, pauliShift2,
      pauliShift3, Matrix.trace, Matrix.diag, Matrix.mul_apply, Fin.sum_univ_two]
    apply Complex.ext <;> simp [-Complex.ofReal_cos, -Complex.ofReal_sin]
    ring
  have hTrSym : ∀ p₁ p₂ p₃ : ℝ,
      Matrix.trace (symWeyl p₁ p₂ p₃) =
        2 * ((Real.cos (2 * p₁) * Real.cos (2 * p₂) * Real.cos (2 * p₃) : ℝ) : ℂ) := by
    intro p₁ p₂ p₃
    have hSz2 : pauliShift3 p₃ * pauliShift3 p₃ = pauliShift3 (2 * p₃) := by
      ext i j; fin_cases i <;> fin_cases j <;>
        simp [-Complex.ofReal_cos, -Complex.ofReal_sin, pauliShift3, Matrix.mul_apply,
          Fin.sum_univ_two, Real.cos_two_mul, Real.sin_two_mul] <;>
        (apply Complex.ext <;> simp [-Complex.ofReal_cos, -Complex.ofReal_sin, sq] <;>
         nlinarith [Real.cos_sq_add_sin_sq p₃])
    let mid : Matrix (Fin 2) (Fin 2) ℂ :=
      !![(Real.cos (2 * p₂) * Real.cos (2 * p₃) : ℂ) - Complex.I * (Real.sin (2 * p₃) : ℂ),
         -((Real.sin (2 * p₂) * Real.cos (2 * p₃) : ℝ) : ℂ);
         ((Real.sin (2 * p₂) * Real.cos (2 * p₃) : ℝ) : ℂ),
         (Real.cos (2 * p₂) * Real.cos (2 * p₃) : ℂ) + Complex.I * (Real.sin (2 * p₃) : ℂ)]
    have hMid : pauliShift2 p₂ * pauliShift3 (2 * p₃) * pauliShift2 p₂ = mid := by
      ext i j; fin_cases i <;> fin_cases j <;>
        simp [-Complex.ofReal_cos, -Complex.ofReal_sin, pauliShift2, pauliShift3, mid,
          Matrix.mul_apply, Fin.sum_univ_two, Real.cos_two_mul p₂, Real.sin_two_mul p₂] <;>
        (apply Complex.ext <;> simp [-Complex.ofReal_cos, -Complex.ofReal_sin, sq] <;>
           first
           | (ring; done)
           | linear_combination -Real.cos (2 * p₃) * Real.cos_sq_add_sin_sq p₂
           | linear_combination -Real.sin (2 * p₃) * Real.cos_sq_add_sin_sq p₂
           | linear_combination Real.sin (2 * p₃) * Real.cos_sq_add_sin_sq p₂)
    have hSymEq : symWeyl p₁ p₂ p₃ = pauliShift1 p₁ * mid * pauliShift1 p₁ := by
      unfold symWeyl
      calc
        pauliShift1 p₁ * pauliShift2 p₂ * pauliShift3 p₃ * pauliShift3 p₃ *
            pauliShift2 p₂ * pauliShift1 p₁
            = pauliShift1 p₁ * (pauliShift2 p₂ * (pauliShift3 p₃ * pauliShift3 p₃) *
                pauliShift2 p₂) * pauliShift1 p₁ := by simp only [Matrix.mul_assoc]
        _ = pauliShift1 p₁ * mid * pauliShift1 p₁ := by rw [hSz2, hMid]
    rw [hSymEq]
    simp [-Complex.ofReal_cos, -Complex.ofReal_sin, pauliShift1, mid, Matrix.trace, Matrix.diag,
      Matrix.mul_apply, Fin.sum_univ_two, Real.cos_two_mul p₁]
    apply Complex.ext
    · simp [-Complex.ofReal_cos, -Complex.ofReal_sin, sq]
      linear_combination -2 * Real.cos (2 * p₂) * Real.cos (2 * p₃) * Real.cos_sq_add_sin_sq p₁
    · simp [-Complex.ofReal_cos, -Complex.ofReal_sin, sq]
      ring
  refine ⟨?_, hTrSplit, ?_, ?_, hTrSym, ?_⟩
  · intro p₁ p₂ p₃
    exact hMulU (hMulU (hU3 p₃) (hU2 p₂)) (hU1 p₁)
  · rw [hTrSplit, hTrSplit]
    simp only [Real.cos_neg, Real.sin_neg, Real.cos_pi_div_two, Real.sin_pi_div_two]
    norm_num
  · intro p₁ p₂ p₃
    exact hMulU (hMulU (hMulU (hMulU (hMulU (hU1 p₁) (hU2 p₂)) (hU3 p₃)) (hU3 p₃)) (hU2 p₂)) (hU1 p₁)
  · intro p₁ p₂ p₃
    rw [hTrSym, hTrSym]
    simp [mul_neg, Real.cos_neg]

private theorem noncompact_ads5_stabilizer_and_anisotropy :
    isL42 cAds ∧
    quad42 cAds = -2 ∧
    (∀ i : Fin 5, cAdsPerpBasis i ⬝ᵥ (gram42.mulVec cAds) = 0) ∧
    (Matrix.of fun i j : Fin 5 => cAdsPerpBasis i ⬝ᵥ (gram42.mulVec (cAdsPerpBasis j))) =
      Matrix.diagonal ![-1, 1, 1, 1, 2] ∧
    (∀ n : ℕ, ((embed46 boostXY) ^ n).mulVec cAds = cAds) ∧
    (∀ n : ℕ, ((embed46 boostXY) ^ n)ᵀ * gram42 * (embed46 boostXY) ^ n = gram42) ∧
    (∀ n : ℕ, ((embed46 boostXY) ^ n).det = 1) ∧
    (∀ n : ℕ, ∀ w : Fin 6 → ℤ, isL42 w → isL42 (((embed46 boostXY) ^ n).mulVec w)) ∧
    StrictMono (fun n : ℕ => ((embed46 boostXY) ^ n) 0 0) ∧
    Function.Injective (fun n : ℕ => (embed46 boostXY) ^ n) ∧
    (∀ n : ℕ, ((embed46 boostXY) ^ (n + 2)) 0 0 =
      6 * ((embed46 boostXY) ^ (n + 1)) 0 0 - ((embed46 boostXY) ^ n) 0 0) ∧
    ((∑ i ∈ Finset.univ.filter (fun i : Fin 24 => minimalD4Vecs i 0 = 1),
      (cubicAnisotropy4 (minimalD4Vecs i) : ℚ)) / 3 = 2) ∧
    ((∑ i ∈ Finset.univ.filter (fun i : Fin 24 => minimalD4Vecs i 0 = 0),
      (cubicAnisotropy4 (minimalD4Vecs i) : ℚ)) / 3 = -4) ∧
    (∑ i : Fin 24, cubicAnisotropy4 (minimalD4Vecs i)) = 0 := by
  have hCAdsL42 : isL42 cAds := ⟨0, by decide⟩
  have hQ : quad42 cAds = -2 := by decide
  have hOrth : ∀ i : Fin 5, cAdsPerpBasis i ⬝ᵥ (gram42.mulVec cAds) = 0 := by
    intro i; fin_cases i <;> decide
  have hPerpGram :
      (Matrix.of fun i j : Fin 5 => cAdsPerpBasis i ⬝ᵥ (gram42.mulVec (cAdsPerpBasis j))) =
        Matrix.diagonal ![-1, 1, 1, 1, 2] := by
    ext i j; fin_cases i <;> fin_cases j <;> decide
  have hFix1 : (embed46 boostXY).mulVec cAds = cAds := by
    ext i; fin_cases i <;> decide
  have hFixN : ∀ n : ℕ, ((embed46 boostXY) ^ n).mulVec cAds = cAds := by
    intro n
    induction n with
    | zero => simp
    | succ k ih =>
      rw [pow_succ', ← Matrix.mulVec_mulVec, ih, hFix1]
  have hGram1 : (embed46 boostXY)ᵀ * gram42 * embed46 boostXY = gram42 := by
    ext i j; fin_cases i <;> fin_cases j <;> decide
  have hGramN : ∀ n : ℕ, ((embed46 boostXY) ^ n)ᵀ * gram42 * (embed46 boostXY) ^ n = gram42 := by
    intro n
    induction n with
    | zero => simp
    | succ k ih =>
      rw [pow_succ, Matrix.transpose_mul]
      calc
        (embed46 boostXY)ᵀ * ((embed46 boostXY) ^ k)ᵀ * gram42 *
            ((embed46 boostXY) ^ k * embed46 boostXY)
            = (embed46 boostXY)ᵀ * (((embed46 boostXY) ^ k)ᵀ * gram42 * (embed46 boostXY) ^ k) *
                embed46 boostXY := by simp only [Matrix.mul_assoc]
        _ = (embed46 boostXY)ᵀ * gram42 * embed46 boostXY := by rw [ih]
        _ = gram42 := hGram1
  have hDetEmb1 : (embed46 boostXY).det = 1 := by
    let lB : Matrix (Fin 6) (Fin 6) ℤ :=
      !![1, 0, 0, 0, 0, 0;
         -2, 3, 0, 0, 0, 0;
         -2, 1, 2, 0, 0, 0;
         0, 0, 0, 1, 0, 0;
         0, 0, 0, 0, 1, 0;
         0, 0, 0, 0, 0, 1]
    have hDetLB : lB.det = 6 := by
      rw [det_lowerTriangular_eq_prod_diag]
      · rw [Fin.prod_univ_six]; decide
      · intro i j hij; fin_cases i <;> fin_cases j <;> first | exact absurd hij (by decide) | decide
    have hDetU : (lB * embed46 boostXY).det = 6 := by
      rw [det_upperTriangular_eq_prod_diag]
      · rw [Fin.prod_univ_six]; decide
      · intro i j hji; fin_cases i <;> fin_cases j <;> first | exact absurd hji (by decide) | decide
    have hMul := Matrix.det_mul lB (embed46 boostXY)
    rw [hDetU, hDetLB] at hMul
    omega
  have hDetEmbN : ∀ n : ℕ, ((embed46 boostXY) ^ n).det = 1 := by
    intro n
    rw [Matrix.det_pow, hDetEmb1, one_pow]
  have hL42Emb1 : ∀ w : Fin 6 → ℤ, isL42 w → isL42 ((embed46 boostXY).mulVec w) := by
    intro w ⟨k, hk⟩
    unfold isL42
    refine ⟨k + 3 * w 0 + 2 * w 1 + 2 * w 2, ?_⟩
    have hSum :
        (embed46 boostXY).mulVec w 0 + (embed46 boostXY).mulVec w 1 +
          (embed46 boostXY).mulVec w 2 + (embed46 boostXY).mulVec w 3 =
          7 * w 0 + 5 * w 1 + 5 * w 2 + w 3 := by
      simp [embed46, boostXY, Matrix.mulVec, dotProduct, Fin.sum_univ_six]
      ring
    linarith
  have hL42EmbN : ∀ n : ℕ, ∀ w : Fin 6 → ℤ, isL42 w → isL42 (((embed46 boostXY) ^ n).mulVec w) := by
    intro n
    induction n with
    | zero =>
      intro w hw
      simpa using hw
    | succ k ih =>
      intro w hw
      rw [pow_succ', ← Matrix.mulVec_mulVec]
      exact hL42Emb1 _ (ih w hw)
  have hCol0 : ∀ n : ℕ,
      1 ≤ ((embed46 boostXY) ^ n) 0 0 ∧
      0 ≤ ((embed46 boostXY) ^ n) 1 0 ∧
      ((embed46 boostXY) ^ n) 2 0 = ((embed46 boostXY) ^ n) 1 0 ∧
      ((embed46 boostXY) ^ n) 3 0 = 0 ∧
      ((embed46 boostXY) ^ n) 4 0 = 0 ∧
      ((embed46 boostXY) ^ n) 5 0 = 0 := by
    intro n
    induction n with
    | zero =>
      refine ⟨by decide, by decide, by decide, by decide, by decide, by decide⟩
    | succ k ih =>
      rcases ih with ⟨ha, hb, h21, h3, h4, h5⟩
      have hStep : ∀ r : Fin 6, ((embed46 boostXY) ^ (k + 1)) r 0 =
          ∑ m : Fin 6, embed46 boostXY r m * ((embed46 boostXY) ^ k) m 0 := by
        intro r
        rw [pow_succ', Matrix.mul_apply]
      have h0 : ((embed46 boostXY) ^ (k + 1)) 0 0 =
          3 * ((embed46 boostXY) ^ k) 0 0 + 4 * ((embed46 boostXY) ^ k) 1 0 := by
        rw [hStep 0, Fin.sum_univ_six, h21, h3, h4, h5]
        simp [embed46, boostXY]
        ring
      have h1 : ((embed46 boostXY) ^ (k + 1)) 1 0 =
          2 * ((embed46 boostXY) ^ k) 0 0 + 3 * ((embed46 boostXY) ^ k) 1 0 := by
        rw [hStep 1, Fin.sum_univ_six, h21, h3, h4, h5]
        simp [embed46, boostXY]
        ring
      have h2 : ((embed46 boostXY) ^ (k + 1)) 2 0 =
          2 * ((embed46 boostXY) ^ k) 0 0 + 3 * ((embed46 boostXY) ^ k) 1 0 := by
        rw [hStep 2, Fin.sum_univ_six, h21, h3, h4, h5]
        simp [embed46, boostXY]
        ring
      have h3' : ((embed46 boostXY) ^ (k + 1)) 3 0 = 0 := by
        rw [hStep 3, Fin.sum_univ_six, h21, h3, h4, h5]
        simp [embed46, boostXY]
      have h4' : ((embed46 boostXY) ^ (k + 1)) 4 0 = 0 := by
        rw [hStep 4, Fin.sum_univ_six, h21, h3, h4, h5]
        simp [embed46, boostXY]
      have h5' : ((embed46 boostXY) ^ (k + 1)) 5 0 = 0 := by
        rw [hStep 5, Fin.sum_univ_six, h21, h3, h4, h5]
        simp [embed46, boostXY]
      exact ⟨by linarith, by linarith, by linarith, h3', h4', h5'⟩
  have hStrict : StrictMono (fun n : ℕ => ((embed46 boostXY) ^ n) 0 0) := by
    apply strictMono_nat_of_lt_succ
    intro n
    rcases hCol0 n with ⟨ha, hb, h21, h3, h4, h5⟩
    have hNext : ((embed46 boostXY) ^ (n + 1)) 0 0 =
        3 * ((embed46 boostXY) ^ n) 0 0 + 4 * ((embed46 boostXY) ^ n) 1 0 := by
      rw [pow_succ', Matrix.mul_apply, Fin.sum_univ_six, h21, h3, h4, h5]
      simp [embed46, boostXY]
      ring
    linarith
  have hInj : Function.Injective (fun n : ℕ => (embed46 boostXY) ^ n) := by
    intro m n hEq
    exact hStrict.injective (congrArg (fun M : Matrix (Fin 6) (Fin 6) ℤ => M 0 0) hEq)
  have hPellRec : ∀ n : ℕ, ((embed46 boostXY) ^ (n + 2)) 0 0 =
      6 * ((embed46 boostXY) ^ (n + 1)) 0 0 - ((embed46 boostXY) ^ n) 0 0 := by
    intro n
    rcases hCol0 n with ⟨_, _, h21, h3, h4, h5⟩
    rcases hCol0 (n + 1) with ⟨_, _, h21', h3', h4', h5'⟩
    have ha1 : ((embed46 boostXY) ^ (n + 1)) 0 0 =
        3 * ((embed46 boostXY) ^ n) 0 0 + 4 * ((embed46 boostXY) ^ n) 1 0 := by
      rw [pow_succ', Matrix.mul_apply, Fin.sum_univ_six, h21, h3, h4, h5]
      simp [embed46, boostXY]; ring
    have hb1 : ((embed46 boostXY) ^ (n + 1)) 1 0 =
        2 * ((embed46 boostXY) ^ n) 0 0 + 3 * ((embed46 boostXY) ^ n) 1 0 := by
      rw [pow_succ', Matrix.mul_apply, Fin.sum_univ_six, h21, h3, h4, h5]
      simp [embed46, boostXY]; ring
    have ha2 : ((embed46 boostXY) ^ (n + 2)) 0 0 =
        3 * ((embed46 boostXY) ^ (n + 1)) 0 0 + 4 * ((embed46 boostXY) ^ (n + 1)) 1 0 := by
      rw [pow_succ', Matrix.mul_apply, Fin.sum_univ_six, h21', h3', h4', h5']
      simp [embed46, boostXY]; ring
    linarith
  have hAnisoFutZ :
      (∑ i ∈ Finset.univ.filter (fun i : Fin 24 => minimalD4Vecs i 0 = 1),
        cubicAnisotropy4 (minimalD4Vecs i)) = 6 := by
    decide
  have hAnisoFut :
      (∑ i ∈ Finset.univ.filter (fun i : Fin 24 => minimalD4Vecs i 0 = 1),
        (cubicAnisotropy4 (minimalD4Vecs i) : ℚ)) / 3 = 2 := by
    rw [← Int.cast_sum, hAnisoFutZ]
    norm_num
  have hAnisoD3Z :
      (∑ i ∈ Finset.univ.filter (fun i : Fin 24 => minimalD4Vecs i 0 = 0),
        cubicAnisotropy4 (minimalD4Vecs i)) = -12 := by
    decide
  have hAnisoD3 :
      (∑ i ∈ Finset.univ.filter (fun i : Fin 24 => minimalD4Vecs i 0 = 0),
        (cubicAnisotropy4 (minimalD4Vecs i) : ℚ)) / 3 = -4 := by
    rw [← Int.cast_sum, hAnisoD3Z]
    norm_num
  have hAnisoTotal : (∑ i : Fin 24, cubicAnisotropy4 (minimalD4Vecs i)) = 0 := by
    decide
  exact ⟨hCAdsL42, hQ, hOrth, hPerpGram, hFixN, hGramN, hDetEmbN, hL42EmbN, hStrict, hInj,
    hPellRec, hAnisoFut, hAnisoD3, hAnisoTotal⟩

/-! ## Section 4: Three Public Headline Theorems -/

/-- Headline Theorem 1: Exact `6 × 6` Lorentzian `AdS₅` parent lattice `L_{4, 2} = D_{3, 1} ⊕ U`
    (`det G_{4, 2} = 1`, signature `(4, 2)`, `det P_{4, 2} = -2`, lattice basis `det B_{4, 2} = 2`,
    `det(Bᵀ G B) = 4`, even diagonal, exact `L_{4, 2}` basis span), complete `6 + 12 + 6 = 24`
    Minkowski slicing of minimal `D₄` vectors into `6` future null rays (`c = 1` regular 3D
    octahedron), `12` spacelike `D₃` links, and `6` past null rays, universal parity-integrality
    equivalence `2 ∣ η(v, v) ↔ 2 ∣ ∑ v_i` with odd witness `(1, 0, 0, 0)`, symbolic integer
    Eichler-Siegel horosphere `T_v` (Gram preservation, `det = 1`, cusp invariance, lattice
    invariance, abelian group law, exact nilpotency biconditional, discrete Lorentzian Poincaré
    semidirect law `(Λ ⊕ I₂) T_v (Λ⁻¹ ⊕ I₂) = T_{Λ v}`, inversions `J, J_+`, special conformal
    `K_v`, all preserving `L_{4, 2}`), and pure-integer hyperbolic scaling `H_v = T_v K_{-v}`
    (`Tr = 11`, minimal polynomial `(H - 1)(H² - 7 H + 1) = 0`, exact real root
    `φ⁴ = (7 + 3 √5) / 2`). -/
theorem thm_ladt_lorentzian_d31_u_eichler_siegel_poincare_and_golden_hyperbolic_scaling :
    (gram42.det = 1 ∧
      congP42.det = -2 ∧
      congP42ᵀ * gram42 * congP42 = Matrix.diagonal ![-1, 1, 1, 1, 2, -2] ∧
      latticeBasis42.det = 2 ∧
      latticeGram42.det = 4 ∧
      (∀ i : Fin 6, (2 : ℤ) ∣ latticeGram42 i i) ∧
      twiceInvBasis42 * latticeBasis42 = (2 : ℤ) • 1 ∧
      (∀ w : Fin 6 → ℤ, isL42 w ↔ ∃ c : Fin 6 → ℤ, latticeBasis42.mulVec c = w)) ∧
    (Function.Injective minimalD4Vecs ∧
      (∀ i : Fin 24, euclidSq4 (minimalD4Vecs i) = 2) ∧
      (∀ v : Fin 4 → ℤ, euclidSq4 v = 2 → ∃ i : Fin 24, minimalD4Vecs i = v) ∧
      (Finset.univ.filter fun i : Fin 24 =>
        minimalD4Vecs i 0 = 1 ∧ minkowskiQuad (minimalD4Vecs i) = 0).card = 6 ∧
      (Finset.univ.filter fun i : Fin 24 =>
        minimalD4Vecs i 0 = 0 ∧ minkowskiQuad (minimalD4Vecs i) = 2).card = 12 ∧
      (Finset.univ.filter fun i : Fin 24 =>
        minimalD4Vecs i 0 = -1 ∧ minkowskiQuad (minimalD4Vecs i) = 0).card = 6 ∧
      (∀ i : Fin 24, minimalD4Vecs i 0 = 1 →
        minimalD4Vecs i 1 ^ 2 + minimalD4Vecs i 2 ^ 2 + minimalD4Vecs i 3 ^ 2 =
          minimalD4Vecs i 0 ^ 2) ∧
      (∀ i : Fin 6,
        minimalD4Vecs ⟨i.val, by omega⟩ 0 = 1 ∧
          minkowskiQuad (minimalD4Vecs ⟨i.val, by omega⟩) = 0) ∧
      (Finset.univ.filter fun p : Fin 6 × Fin 6 =>
        p.1 < p.2 ∧ spatialDistSq (minimalD4Vecs ⟨p.1.val, by omega⟩)
          (minimalD4Vecs ⟨p.2.val, by omega⟩) = 2).card = 12 ∧
      (Finset.univ.filter fun p : Fin 6 × Fin 6 =>
        p.1 < p.2 ∧ spatialDistSq (minimalD4Vecs ⟨p.1.val, by omega⟩)
          (minimalD4Vecs ⟨p.2.val, by omega⟩) = 4).card = 3) ∧
    ((∀ v : Fin 4 → ℤ, (2 : ℤ) ∣ minkowskiQuad v ↔ isD31 v) ∧
      minkowskiQuad ![1, 0, 0, 0] = -1 ∧
      ¬ ((2 : ℤ) ∣ minkowskiQuad ![1, 0, 0, 0]) ∧
      ¬ isD31 ![1, 0, 0, 0]) ∧
    ((∀ v : Fin 4 → ℤ, isD31 v →
        (eichlerSiegel v)ᵀ * gram42 * eichlerSiegel v = gram42 ∧
        (eichlerSiegel v).det = 1 ∧
        (eichlerSiegel v).mulVec cuspUInf = cuspUInf ∧
        (∀ w : Fin 6 → ℤ, isL42 w → isL42 ((eichlerSiegel v).mulVec w))) ∧
      (∀ v w : Fin 4 → ℤ, isD31 v → isD31 w →
        eichlerSiegel v * eichlerSiegel w = eichlerSiegel (v + w)) ∧
      (∀ v : Fin 4 → ℤ, (eichlerSiegel v - 1) ^ 2 = 0 ↔ minkowskiQuad v = 0) ∧
      (∀ v : Fin 4 → ℤ, v ≠ 0 → eichlerSiegel v - 1 ≠ 0) ∧
      (∀ v : Fin 4 → ℤ, isD31 v → (eichlerSiegel v - 1) ^ 3 = 0) ∧
      (eichlerSiegel rootD3 - 1) ^ 2 ≠ 0 ∧
      (∀ (Λ : Matrix (Fin 4) (Fin 4) ℤ), Λᵀ * eta4 * Λ = eta4 → ∀ v : Fin 4 → ℤ, isD31 v →
        embed46 Λ * eichlerSiegel v * embed46 (lorentzInv4 Λ) = eichlerSiegel (Λ.mulVec v)) ∧
      (conformalJᵀ * gram42 * conformalJ = gram42 ∧ conformalJ.det = -1 ∧ conformalJ ^ 2 = 1 ∧
        conformalJ.mulVec cuspUInf = cuspUZero ∧ conformalJ.mulVec cuspUZero = cuspUInf ∧
        (∀ w : Fin 6 → ℤ, isL42 w → isL42 (conformalJ.mulVec w))) ∧
      (properConformalJPlusᵀ * gram42 * properConformalJPlus = gram42 ∧
        properConformalJPlus.det = 1 ∧ properConformalJPlus ^ 2 = 1 ∧
        properConformalJPlus.mulVec cuspUInf = cuspUZero ∧
        properConformalJPlus.mulVec cuspUZero = cuspUInf ∧
        (∀ w : Fin 6 → ℤ, isL42 w → isL42 (properConformalJPlus.mulVec w))) ∧
      (∀ v : Fin 4 → ℤ, isD31 v →
        (specialConformal v)ᵀ * gram42 * specialConformal v = gram42 ∧
        (specialConformal v).det = 1 ∧
        (specialConformal v).mulVec cuspUZero = cuspUZero ∧
        (∀ w : Fin 6 → ℤ, isL42 w → isL42 ((specialConformal v).mulVec w))) ∧
      (∀ v w : Fin 4 → ℤ, isD31 v → isD31 w →
        specialConformal v * specialConformal w = specialConformal (v + w))) ∧
    (hyperbolicHᵀ * gram42 * hyperbolicH = gram42 ∧
      hyperbolicH.det = 1 ∧
      (∀ w : Fin 6 → ℤ, isL42 w → isL42 (hyperbolicH.mulVec w)) ∧
      Matrix.trace hyperbolicH = 11 ∧
      (hyperbolicH - 1) * (hyperbolicH ^ 2 - (7 : ℤ) • hyperbolicH + 1) = 0 ∧
      hyperbolicH - 1 ≠ 0 ∧
      hyperbolicH ^ 2 - (7 : ℤ) • hyperbolicH + 1 ≠ 0 ∧
      Real.goldenRatio ^ 4 = (7 + 3 * Real.sqrt 5) / 2 ∧
      (Real.goldenRatio ^ 4) ^ 2 - 7 * Real.goldenRatio ^ 4 + 1 = 0) := by
  rcases congP42_det_and_signature with ⟨hDetP, hCong, hDetG, _⟩
  rcases latticeBasis42_invariants with ⟨hDetB, hDetLG, hEvenDiag, hTwice, hSpanL42⟩
  rcases minimalD4Vecs_complete_and_partition with
    ⟨hInj, hSq2, hComp, hFut, hSp, hPast, hSpeed1, hFut6, hE12, hA3⟩
  rcases odd_parity_counterexample with ⟨hOddQ, hOddND, hOddD31⟩
  rcases eichlerSiegel_unipotent with ⟨hNilp2Iff, hNilp1Ne, hNilp3, hNilpWit⟩
  rcases conformal_inversions_and_special_conformal with
    ⟨hJG, hJDet, hJSq, hJInf, hJZero, hJL42, hJpG, hJpDet, hJpSq, hJpInf, hJpZero, hJpL42, hKProps, hKMul⟩
  exact ⟨⟨hDetG, hDetP, hCong, hDetB, hDetLG, hEvenDiag, hTwice, hSpanL42⟩,
    ⟨hInj, hSq2, hComp, hFut, hSp, hPast, hSpeed1, hFut6, hE12, hA3⟩,
    ⟨parity_integrality_iff, hOddQ, hOddND, hOddD31⟩,
    ⟨fun v hv =>
        let hGC := eichlerSiegel_gram_and_cusp v hv
        ⟨hGC.1, eichlerSiegel_det v, hGC.2.1, hGC.2.2⟩,
      eichlerSiegel_mul, hNilp2Iff, hNilp1Ne, hNilp3, hNilpWit, lorentz_poincare_semidirect,
      ⟨hJG, hJDet, hJSq, hJInf, hJZero, hJL42⟩,
      ⟨hJpG, hJpDet, hJpSq, hJpInf, hJpZero, hJpL42⟩, hKProps, hKMul⟩,
    hyperbolicH_invariants_and_golden_phi4⟩

/-- Headline Theorem 2: Pure coordinate-axis integer boost no-go, explicit infinite-order
    orthochronous `SO⁺(3, 1; ℤ)` boosts `Λ_{xy}, Λ_{yz}, Λ_{zx}` (`γ = 3`) and `Λ_{111}` (`γ = 7`)
    preserving `D_{3, 1}` with Gaussian-integer `SL(2, ℤ[i])` spinor lift `A_{111}`, exact full-rank
    `6 × 6` Lie-algebra basis and Gram matrix over `ℚ` (integer-scaled by `K_{ab} = √2 K̂_{ab}`,
    `[K_{ab}, K_{bc}] = 2 [K̂_{ab}, K̂_{bc}]`, so `det(lieGram6) = 2³ · 4³ · 8 = 4096 ≠ 0` versus
    unit-normalized Gram determinant `8` with eigenvalues `[0.5, 1, 1, 2, 2, 4]`, linear
    independence and explicit spanning of all of `𝔰𝔬(3, 1)`) and nontrivial `SO⁺(3, 1; ℤ)` discrete
    commutator (`Tr = 1 ≠ 4`), and symbolic Penrose twistor `SU(2, 2) → SO⁺(4, 2)` exterior-square
    lifts on `∧² ℂ⁴` (injectivity of `twistorW`, exact Pfaffian, Hermitian reality, lifts of all
    `T_v, K_v, D_λ, Λ_{111}, J_+` with `2`-to-`1` double cover `g_{J_+}² = -I₄`). -/
theorem thm_ladt_integer_lorentz_boosts_zariski_rank6_and_su22_twistor_lift :
    (∀ a b : ℤ, a ^ 2 - b ^ 2 = 1 → (a = 1 ∨ a = -1) ∧ b = 0) ∧
    ((boostXYᵀ * eta4 * boostXY = eta4 ∧ boostXY.det = 1 ∧ boostXY 0 0 = 3 ∧ 0 < boostXY 0 0 ∧
        StrictMono (fun n : ℕ => (boostXY ^ n) 0 0) ∧
        Function.Injective (fun n : ℕ => boostXY ^ n) ∧
        ∀ v : Fin 4 → ℤ, isD31 v → isD31 (boostXY.mulVec v)) ∧
      (boostYZᵀ * eta4 * boostYZ = eta4 ∧ boostYZ.det = 1 ∧ boostYZ 0 0 = 3 ∧ 0 < boostYZ 0 0 ∧
        StrictMono (fun n : ℕ => (boostYZ ^ n) 0 0) ∧
        Function.Injective (fun n : ℕ => boostYZ ^ n) ∧
        ∀ v : Fin 4 → ℤ, isD31 v → isD31 (boostYZ.mulVec v)) ∧
      (boostZXᵀ * eta4 * boostZX = eta4 ∧ boostZX.det = 1 ∧ boostZX 0 0 = 3 ∧ 0 < boostZX 0 0 ∧
        StrictMono (fun n : ℕ => (boostZX ^ n) 0 0) ∧
        Function.Injective (fun n : ℕ => boostZX ^ n) ∧
        ∀ v : Fin 4 → ℤ, isD31 v → isD31 (boostZX.mulVec v)) ∧
      (boost111ᵀ * eta4 * boost111 = eta4 ∧ boost111.det = 1 ∧ boost111 0 0 = 7 ∧
        0 < boost111 0 0 ∧
        StrictMono (fun n : ℕ => (boost111 ^ n) 0 0) ∧
        Function.Injective (fun n : ℕ => boost111 ^ n) ∧
        ∀ v : Fin 4 → ℤ, isD31 v → isD31 (boost111.mulVec v)) ∧
      spinorA111.det = 1 ∧
      (∀ v : Fin 4 → ℝ,
        spinorA111 * pauliX v * spinorA111ᴴ =
          pauliX ((boost111.map (Int.cast : ℤ → ℝ)).mulVec v))) ∧
    ((∀ k : Fin 6, (lieBasis6 k)ᵀ * eta4Q + eta4Q * lieBasis6 k = 0) ∧
      boostXY.map (Int.cast : ℤ → ℚ) = 1 + (2 : ℚ) • lieBoostXY + lieBoostXY ^ 2 ∧
      boostYZ.map (Int.cast : ℤ → ℚ) = 1 + (2 : ℚ) • lieBoostYZ + lieBoostYZ ^ 2 ∧
      boostZX.map (Int.cast : ℤ → ℚ) = 1 + (2 : ℚ) • lieBoostZX + lieBoostZX ^ 2 ∧
      lieGram6.det = 4096 ∧
      lieGram6.det ≠ 0 ∧
      (∀ c : Fin 6 → ℚ, (∑ i : Fin 6, c i • lieBasis6 i) = 0 → ∀ i : Fin 6, c i = 0) ∧
      (∀ X : Matrix (Fin 4) (Fin 4) ℚ, Xᵀ * eta4Q + eta4Q * X = 0 →
        ∃ c : Fin 6 → ℚ, X = ∑ i : Fin 6, c i • lieBasis6 i) ∧
      Matrix.trace boostCommXY = 1 ∧
      boostCommXY ≠ 1 ∧
      boostCommXYᵀ * eta4 * boostCommXY = eta4 ∧
      boostCommXY.det = 1 ∧
      0 < boostCommXY 0 0 ∧
      (∀ v : Fin 4 → ℤ, isD31 v → isD31 (boostCommXY.mulVec v))) ∧
    (Function.Injective twistorW ∧
      (∀ w : Fin 6 → ℝ,
        (twistorW w)ᵀ = -twistorW w ∧
        -twistorPfaffian (twistorW w) =
          (((-(w 0) ^ 2 + (w 1) ^ 2 + (w 2) ^ 2 + (w 3) ^ 2 + 2 * w 4 * w 5) : ℝ) : ℂ) ∧
        twistorPhi * (twistorHodgeDual (twistorW w)).map star * twistorPhi = twistorW w) ∧
      (∀ v : Fin 4 → ℝ,
        (twistorTrans v)ᴴ * twistorPhi * twistorTrans v = twistorPhi ∧
        (twistorTrans v).det = 1 ∧
        ∀ w : Fin 6 → ℝ,
          twistorTrans v * twistorW w * (twistorTrans v)ᵀ =
            twistorW ((eichlerSiegelReal v).mulVec w)) ∧
      (∀ v : Fin 4 → ℝ,
        (twistorSpecConf v)ᴴ * twistorPhi * twistorSpecConf v = twistorPhi ∧
        (twistorSpecConf v).det = 1 ∧
        ∀ w : Fin 6 → ℝ,
          twistorSpecConf v * twistorW w * (twistorSpecConf v)ᵀ =
            twistorW ((specialConformalReal v).mulVec w)) ∧
      (∀ lam : ℝ, 0 < lam →
        (twistorDilatation lam)ᴴ * twistorPhi * twistorDilatation lam = twistorPhi ∧
        (twistorDilatation lam).det = 1 ∧
        ∀ w : Fin 6 → ℝ,
          twistorDilatation lam * twistorW w * (twistorDilatation lam)ᵀ =
            twistorW ((dilatationReal lam).mulVec w)) ∧
      ((twistorLorentzLift spinorA111)ᴴ * twistorPhi * twistorLorentzLift spinorA111 = twistorPhi ∧
        (twistorLorentzLift spinorA111).det = 1 ∧
        ∀ w : Fin 6 → ℝ,
          twistorLorentzLift spinorA111 * twistorW w * (twistorLorentzLift spinorA111)ᵀ =
            twistorW (((embed46 boost111).map (Int.cast : ℤ → ℝ)).mulVec w)) ∧
      (twistorProperJPlusᴴ * twistorPhi * twistorProperJPlus = twistorPhi ∧
        twistorProperJPlus.det = 1 ∧
        twistorProperJPlus ^ 2 = -(1 : Matrix (Fin 4) (Fin 4) ℂ) ∧
        properConformalJPlus ^ 2 = 1 ∧
        ∀ w : Fin 6 → ℝ,
          twistorProperJPlus * twistorW w * twistorProperJPlusᵀ =
            twistorW ((properConformalJPlus.map (Int.cast : ℤ → ℝ)).mulVec w))) := by
  rcases integer_boosts_invariants with ⟨hXY, hYZ, hZX, h111⟩
  rcases spinorA111_lift_boost111 with ⟨hADet, hALift⟩
  exact ⟨pure_axis_integer_boost_nogo,
    ⟨hXY, hYZ, hZX, h111, hADet, hALift⟩,
    lie_algebra_rank6_and_discrete_commutator,
    ⟨twistorW_injective, twistorW_skew_pfaffian_and_reality, twistorTrans_lift, twistorSpecConf_lift,
      twistorDilatation_lift, twistorBoost111_lift, twistorProperJPlus_lift_and_double_cover⟩⟩

/-- Headline Theorem 3: Unconditional algebraic no-go ruling out any `2 × 2` 1-step 6-ray
    octahedral unitary walk, exact `6 × 6` 1-step octahedral Weyl walk `U_{Weyl, 6} = C_{Weyl, R} S₆`
    unitarity and symbolic closed-form determinant
    `det(I₆ - U_{Weyl, 6}) = (64 / 9) (s₁² c₂² c₃² + c₁² s₂² c₃² + c₁² c₂² s₃²)` with
    `(s_j = sin(p_j / 2), c_j = cos(p_j / 2))` characterizing the isolated origin cone and `3` axial
    nodal lines, split-step `W = S_z S_y S_x` parity breaking vs symmetrized `W_sym` exact parity
    invariance, and the dual-signature boundary (infinite non-compact `AdS₅` point stabilizer of
    `c_AdS = (0, 0, 0, 0, 1, -1) ∈ L_{4, 2}` with `(4, 1)` orthogonal complement, `det = 1`,
    `L_{4, 2}` lattice preservation, and Pell recurrence, plus exact `2:1` 4th-moment cubic
    anisotropy cancellation `+2` vs `-4`). -/
theorem thm_ladt_causal_six_ray_weyl_walk_and_noncompact_ads5_stabilizer_nogo :
    (∀ (Ap1 Am1 Ap2 Am2 Ap3 Am3 : Matrix (Fin 2) (Fin 2) ℂ),
      Ap1 ≠ 0 → Am1 ≠ 0 → Ap2 ≠ 0 → Am2 ≠ 0 → Ap3 ≠ 0 → Am3 ≠ 0 →
      (∀ p₁ p₂ p₃ : ℝ,
        (octahedralWalk2 Ap1 Am1 Ap2 Am2 Ap3 Am3 p₁ p₂ p₃)ᴴ *
          octahedralWalk2 Ap1 Am1 Ap2 Am2 Ap3 Am3 p₁ p₂ p₃ = 1) → False) ∧
    (coinWeylRᴴ = coinWeylR ∧
      coinWeylR ^ 2 = 1 ∧
      (∀ p₁ p₂ p₃ : ℝ, (weylWalk6 p₁ p₂ p₃)ᴴ * weylWalk6 p₁ p₂ p₃ = 1) ∧
      (∀ p₁ p₂ p₃ : ℝ,
        Matrix.det (1 - weylWalk6 p₁ p₂ p₃) =
          ((((64 : ℝ) / 9) *
            (Real.sin (p₁ / 2) ^ 2 * Real.cos (p₂ / 2) ^ 2 * Real.cos (p₃ / 2) ^ 2 +
             Real.cos (p₁ / 2) ^ 2 * Real.sin (p₂ / 2) ^ 2 * Real.cos (p₃ / 2) ^ 2 +
             Real.cos (p₁ / 2) ^ 2 * Real.cos (p₂ / 2) ^ 2 * Real.sin (p₃ / 2) ^ 2) : ℝ) : ℂ)) ∧
      (∀ p₁ p₂ p₃ : ℝ,
        (Matrix.det (1 - weylWalk6 p₁ p₂ p₃) = 0 ↔
          (Real.sin (p₁ / 2) = 0 ∧ Real.sin (p₂ / 2) = 0 ∧ Real.sin (p₃ / 2) = 0) ∨
          (Real.cos (p₁ / 2) = 0 ∧ Real.cos (p₂ / 2) = 0) ∨
          (Real.cos (p₂ / 2) = 0 ∧ Real.cos (p₃ / 2) = 0) ∨
          (Real.cos (p₃ / 2) = 0 ∧ Real.cos (p₁ / 2) = 0)) ∧
        (Matrix.det (1 - weylWalk6 p₁ p₂ p₃) ≠ 0 → 0 < (Matrix.det (1 - weylWalk6 p₁ p₂ p₃)).re))) ∧
    ((∀ p₁ p₂ p₃ : ℝ, (splitStepWeyl p₁ p₂ p₃)ᴴ * splitStepWeyl p₁ p₂ p₃ = 1) ∧
      (∀ p₁ p₂ p₃ : ℝ,
        Matrix.trace (splitStepWeyl p₁ p₂ p₃) =
          2 * ((Real.cos p₁ * Real.cos p₂ * Real.cos p₃ +
            Real.sin p₁ * Real.sin p₂ * Real.sin p₃ : ℝ) : ℂ)) ∧
      Matrix.trace (splitStepWeyl (Real.pi / 2) (Real.pi / 2) (Real.pi / 2)) ≠
        Matrix.trace (splitStepWeyl (-(Real.pi / 2)) (-(Real.pi / 2)) (-(Real.pi / 2))) ∧
      (∀ p₁ p₂ p₃ : ℝ, (symWeyl p₁ p₂ p₃)ᴴ * symWeyl p₁ p₂ p₃ = 1) ∧
      (∀ p₁ p₂ p₃ : ℝ,
        Matrix.trace (symWeyl p₁ p₂ p₃) =
          2 * ((Real.cos (2 * p₁) * Real.cos (2 * p₂) * Real.cos (2 * p₃) : ℝ) : ℂ)) ∧
      (∀ p₁ p₂ p₃ : ℝ,
        Matrix.trace (symWeyl (-p₁) (-p₂) (-p₃)) = Matrix.trace (symWeyl p₁ p₂ p₃))) ∧
    (isL42 cAds ∧
      quad42 cAds = -2 ∧
      (∀ i : Fin 5, cAdsPerpBasis i ⬝ᵥ (gram42.mulVec cAds) = 0) ∧
      (Matrix.of fun i j : Fin 5 => cAdsPerpBasis i ⬝ᵥ (gram42.mulVec (cAdsPerpBasis j))) =
        Matrix.diagonal ![-1, 1, 1, 1, 2] ∧
      (∀ n : ℕ, ((embed46 boostXY) ^ n).mulVec cAds = cAds) ∧
      (∀ n : ℕ, ((embed46 boostXY) ^ n)ᵀ * gram42 * (embed46 boostXY) ^ n = gram42) ∧
      (∀ n : ℕ, ((embed46 boostXY) ^ n).det = 1) ∧
      (∀ n : ℕ, ∀ w : Fin 6 → ℤ, isL42 w → isL42 (((embed46 boostXY) ^ n).mulVec w)) ∧
      StrictMono (fun n : ℕ => ((embed46 boostXY) ^ n) 0 0) ∧
      Function.Injective (fun n : ℕ => (embed46 boostXY) ^ n) ∧
      (∀ n : ℕ, ((embed46 boostXY) ^ (n + 2)) 0 0 =
        6 * ((embed46 boostXY) ^ (n + 1)) 0 0 - ((embed46 boostXY) ^ n) 0 0) ∧
      ((∑ i ∈ Finset.univ.filter (fun i : Fin 24 => minimalD4Vecs i 0 = 1),
        (cubicAnisotropy4 (minimalD4Vecs i) : ℚ)) / 3 = 2) ∧
      ((∑ i ∈ Finset.univ.filter (fun i : Fin 24 => minimalD4Vecs i 0 = 0),
        (cubicAnisotropy4 (minimalD4Vecs i) : ℚ)) / 3 = -4) ∧
      (∑ i : Fin 24, cubicAnisotropy4 (minimalD4Vecs i)) = 0) := by
  rcases coinWeylR_and_weylWalk6_unitary with ⟨_, hHerm, hSq, hUnit6⟩
  exact ⟨two_comp_one_step_octahedral_nogo,
    ⟨hHerm, hSq, hUnit6, weylWalk6_exact_det, weylWalk6_zero_set_characterization⟩,
    splitStep_and_symWeyl_props,
    noncompact_ads5_stabilizer_and_anisotropy⟩

end LorentzianAdS5O42D31HorosphereAndTwistorCausalWalk
end Vibe

end
