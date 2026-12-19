module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.MvPolynomial.Eval
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Pow.Real
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Inverse
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Mul
public import Mathlib.GroupTheory.Perm.Sign
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.ToLin
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Mathlib.RingTheory.MvPolynomial.Homogeneous
public import Mathlib.Topology.Algebra.Module.FiniteDimension

import Mathlib.Algebra.MvPolynomial.Coeff
import Mathlib.Algebra.MvPolynomial.Funext
import Mathlib.Algebra.MvPolynomial.Rename
import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Comp
import Mathlib.Analysis.Calculus.Deriv.Inv
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.Calculus.Deriv.Prod
import Mathlib.Analysis.Complex.ExponentialBounds
import Mathlib.Analysis.Real.Pi.Bounds
import Mathlib.Analysis.SpecialFunctions.Log.Deriv
import Mathlib.Analysis.SpecialFunctions.Pow.Deriv
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Bounds
import Mathlib.Analysis.SpecialFunctions.Trigonometric.InverseDeriv
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Group
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NoncommRing
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Radiative Lorentz Rigidity, Finite-Cutoff Discrete Bianchi Closure, and 5D `SO(4, 2)` Chern-Simons Gravity

Scope: Three constructive, custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) exact `Inv_G(Sym^{2k}(ℝ⁴))` (`k = 1, 2, 3`) for `O_h × ℤ_t` (`2, 4, 7`, span + independence), `W(F₄)` (`1, 1, 2`),
    and the proper subgroup `Γ = ⟨O_h, Λ_{xy}, Λ_{yz}, Λ_{zx}⟩ ⊊ O⁺(3, 1; ℤ)` (`1, 1, 1` + full `O(3, 1; ℝ)`
    invariance of `Q_η^k`), plus flavor-nonsinglet (`c_e - c_μ`) and full electron-photon (`c_e - c_γ`) Chadha-Nielsen RG,
(2) finite-`a₀` nonlinear non-Abelian Bianchi `∏ U_f = 1` on `∂Δ₃` and `∂O₃`, multivariable chain-rule Regge
    zero modes (`H * J = 0`) and shift-invariant second variation, plus `S⁴` chordal edge link and flat deficit scaling,
(3) exact `4 × 4` `su(2, 2) ≅ so(4, 2)` Clifford algebra, `H` involution/signature, Lie brackets, Pfaffian trace,
    curvature split, off-shell Bianchi, diagonal Bianchi-I GB reduction, and algebraic Lovelock-`AdS₅` matching.

Does not prove: Live 1-loop 4D Brillouin-zone momentum-mesh sums, the periodic `N = 2` `480 × 480`
4D `D₄` Regge Hessian numerical eigenspectrum, the curved-background 16-cell star numerical Hessian
eigenvalue scaling `|λ_diffeo| ∝ K^{1.995} ∝ ε^{2.006}` (`O(K² a₀⁴)`), multi-threshold numerical SM
RG integration, elimination of the residual `O(a₀⁴ R²)` lift on generic inhomogeneous curved 4D
metrics with non-constant Weyl curvature (Bahr-Dittrich curved simplices restore exact zero modes on
constant-curvature `S⁴`, `dS⁴`, `AdS⁴` backgrounds), boost closure of any finite time-shell
`|v₀| ≤ N_cut` under `O⁺(3, 1; ℤ)` (finite shells break boost invariance to `O_h`), Gauss-Bonnet
total-derivative reduction for arbitrary non-diagonal 5D metrics (`diag5D_gauss_bonnet_total_derivative`
covers diagonal Bianchi-I 5D minisuperspace only), or Lean-formalized variations of the 5-form
`Q₅(A)` (`lovelock5DEom` and `lovelockAds5KineticPrefactor` are algebraic Lovelock-vacuum matchings,
while full curved torsionful `δQ₅` variations and `α_GB`, `Λ_bare` extraction are verified numerically
in the companion TypeScript laboratory). Pure 5D `SO(4, 2)` Chern-Simons gravity is kinetically
degenerate at pure `AdS₅` (`1 - 4 α_GB / L² = 0`) and requires `0 ≤ α_GB < L² / 4` or `SO(4, 1)`
reduction for a non-degenerate ghost-free spin-2 graviton.

Headline theorems:
1. `Vibe.RadiativeLorentzO31ZWF4AndDiscreteBianchiRegge.thm_rldb_o31z_wf4_radiative_lorentz_tensor_rigidity_and_chadha_nielsen_nogo`
2. `Vibe.RadiativeLorentzO31ZWF4AndDiscreteBianchiRegge.thm_rldb_finite_a0_discrete_bianchi_so4_so31_and_bahr_dittrich_zero_modes`
3. `Vibe.RadiativeLorentzO31ZWF4AndDiscreteBianchiRegge.thm_rldb_5d_so42_macdowell_mansouri_chern_simons_bianchi_and_ads5_degeneracy`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace RadiativeLorentzO31ZWF4AndDiscreteBianchiRegge

open scoped BigOperators Matrix

/-! ## Section 1: Exact `O_h × ℤ_t`, `W(F₄)`, and `O⁺(3, 1; ℤ)` Polynomial Invariants and Chadha-Nielsen IR RG -/

/-- Exact action of a `4 × 4` real linear transformation `M` on `MvPolynomial (Fin 4) ℝ` by
    `X_i ↦ ∑_j M_{i j} X_j`. -/
def actMat4 (M : Matrix (Fin 4) (Fin 4) ℝ) (P : MvPolynomial (Fin 4) ℝ) :
    MvPolynomial (Fin 4) ℝ :=
  MvPolynomial.aeval (fun i : Fin 4 => ∑ j : Fin 4, MvPolynomial.C (M i j) * MvPolynomial.X j) P

/-- Coordinate-swap `4 × 4` real permutation matrix exchanging coordinates `a` and `b`. -/
def swapMat4 (a b : Fin 4) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j => if j = Equiv.swap a b i then 1 else 0

/-- Coordinate sign-flip `4 × 4` diagonal matrix negating coordinate `k`. -/
def flipMat4 (k : Fin 4) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j => if i = j then (if i = k then -1 else 1) else 0

/-- Exact `W(F₄)` reflection across the half-integer root `r = (1/2, 1/2, 1/2, 1/2)`. -/
def wf4ReflectionMat : Matrix (Fin 4) (Fin 4) ℝ :=
  ((1 / 2 : ℝ)) • !![(1 : ℝ), -1, -1, -1; -1, 1, -1, -1; -1, -1, 1, -1; -1, -1, -1, 1]

/-- Exact `4 × 4` orthogonal Hadamard involution `H₄ ∈ W(F₄)`. -/
def wf4HadamardMat : Matrix (Fin 4) (Fin 4) ℝ :=
  ((1 / 2 : ℝ)) • !![(1 : ℝ), 1, 1, 1; 1, -1, 1, -1; 1, 1, -1, -1; 1, -1, -1, 1]

/-- 4D Minkowski metric matrix `η₄ = diag(-1, 1, 1, 1)`. -/
def eta4Mat : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.diagonal ![-1, 1, 1, 1]

/-- Pure-integer orthochronous `γ = 3` Lorentz boost `Λ_{xy} ∈ SO⁺(3, 1; ℤ)` preserving `D_{3, 1}`. -/
def boostXyMat : Matrix (Fin 4) (Fin 4) ℝ :=
  !![(3 : ℝ), 2, 2, 0; 2, 2, 1, 0; 2, 1, 2, 0; 0, 0, 0, 1]

/-- Pure-integer orthochronous `γ = 3` Lorentz boost `Λ_{yz} ∈ SO⁺(3, 1; ℤ)` preserving `D_{3, 1}`. -/
def boostYzMat : Matrix (Fin 4) (Fin 4) ℝ :=
  !![(3 : ℝ), 0, 2, 2; 0, 1, 0, 0; 2, 0, 2, 1; 2, 0, 1, 2]

/-- Pure-integer orthochronous `γ = 3` Lorentz boost `Λ_{zx} ∈ SO⁺(3, 1; ℤ)` preserving `D_{3, 1}`. -/
def boostZxMat : Matrix (Fin 4) (Fin 4) ℝ :=
  !![(3 : ℝ), 2, 0, 2; 2, 2, 0, 1; 0, 0, 1, 0; 2, 1, 0, 2]

/-- Pure-integer orthochronous `γ = 7` diagonal Lorentz boost `Λ_{111} ∈ SO⁺(3, 1; ℤ)`. -/
def boost111Mat : Matrix (Fin 4) (Fin 4) ℝ :=
  !![(7 : ℝ), 4, 4, 4; 4, 3, 2, 2; 4, 2, 3, 2; 4, 2, 2, 3]

/-- Explicit witness `M ∈ SO⁺(3, 1; ℤ)` with even `M_{00} = 2`, showing that
    `Γ = ⟨O_h, Λ_{xy}, Λ_{yz}, Λ_{zx}⟩` (every element of which has odd `M_{00}`) is a proper
    Zariski-dense integer subgroup `Γ ⊊ O⁺(3, 1; ℤ)`. -/
def o31zEvenM00Witness : Matrix (Fin 4) (Fin 4) ℝ :=
  !![(2 : ℝ), 1, 1, 1; 1, 0, 1, 1; 1, 1, 0, 1; 1, 1, 1, 0]

/-- Fixed-clock `O_h × ℤ_t` invariance predicate generated by spatial swaps and time/space sign flips. -/
def IsOhZtInvariant (P : MvPolynomial (Fin 4) ℝ) : Prop :=
  actMat4 (swapMat4 1 2) P = P ∧
  actMat4 (swapMat4 2 3) P = P ∧
  actMat4 (flipMat4 1) P = P ∧
  actMat4 (flipMat4 0) P = P

/-- Euclidean `D₄` `W(F₄)` invariance predicate generated by `W(B₄)` and the reflection `s_r`. -/
def IsWF4Invariant (P : MvPolynomial (Fin 4) ℝ) : Prop :=
  actMat4 (swapMat4 0 1) P = P ∧
  actMat4 (swapMat4 1 2) P = P ∧
  actMat4 (swapMat4 2 3) P = P ∧
  actMat4 (flipMat4 0) P = P ∧
  actMat4 wf4ReflectionMat P = P

/-- Invariance predicate for the proper Zariski-dense integer subgroup
    `Γ = ⟨O_h, Λ_{xy}, Λ_{yz}, Λ_{zx}⟩ ⊊ O⁺(3, 1; ℤ)`. Because `Γ ⊊ O⁺(3, 1; ℤ)`, proving
    `dim(Inv_Γ(Sym^{2k})) = 1` gives an even stronger upper-bound rigidity theorem for
    `O⁺(3, 1; ℤ)` (and `Q_η^k` is proved universally invariant under all of `O(3, 1; ℝ)`). -/
def IsO31ZInvariant (P : MvPolynomial (Fin 4) ℝ) : Prop :=
  actMat4 (swapMat4 1 2) P = P ∧
  actMat4 (swapMat4 2 3) P = P ∧
  actMat4 (flipMat4 1) P = P ∧
  actMat4 boostXyMat P = P ∧
  actMat4 boostYzMat P = P ∧
  actMat4 boostZxMat P = P

/-- Temporal quadratic polynomial `p₀²`. -/
def polyP0Sq : MvPolynomial (Fin 4) ℝ :=
  MvPolynomial.X 0 ^ 2

/-- Spatial Euclidean quadratic polynomial `r² = p₁² + p₂² + p₃²`. -/
def polyRSq : MvPolynomial (Fin 4) ℝ :=
  MvPolynomial.X 1 ^ 2 + MvPolynomial.X 2 ^ 2 + MvPolynomial.X 3 ^ 2

/-- Spatial quartic cubic-anisotropy polynomial `p₁⁴ + p₂⁴ + p₃⁴`. -/
def polySpace4 : MvPolynomial (Fin 4) ℝ :=
  MvPolynomial.X 1 ^ 4 + MvPolynomial.X 2 ^ 4 + MvPolynomial.X 3 ^ 4

/-- Spatial sextic cubic-anisotropy polynomial `p₁⁶ + p₂⁶ + p₃⁶`. -/
def polySpace6 : MvPolynomial (Fin 4) ℝ :=
  MvPolynomial.X 1 ^ 6 + MvPolynomial.X 2 ^ 6 + MvPolynomial.X 3 ^ 6

/-- Euclidean isotropic quadratic invariant `I₂ = p₀² + p₁² + p₂² + p₃²`. -/
def polyI2 : MvPolynomial (Fin 4) ℝ :=
  MvPolynomial.X 0 ^ 2 + MvPolynomial.X 1 ^ 2 + MvPolynomial.X 2 ^ 2 + MvPolynomial.X 3 ^ 2

/-- Degree-6 `W(F₄)` Coxeter invariant `S₆(p) = ∑_{r ∈ Φ(D₄)} (r · p)⁶` summed over all `24` `D₄` roots. -/
def polyS6D4 : MvPolynomial (Fin 4) ℝ :=
  ∑ i : Fin 4, ∑ j : Fin 4,
    if i < j then
      (MvPolynomial.X i + MvPolynomial.X j) ^ 6 +
      (MvPolynomial.X i - MvPolynomial.X j) ^ 6 +
      (-MvPolynomial.X i + MvPolynomial.X j) ^ 6 +
      (-MvPolynomial.X i - MvPolynomial.X j) ^ 6
    else 0

/-- Lorentzian Minkowski quadratic invariant `Q_η(p) = -p₀² + p₁² + p₂² + p₃²`. -/
def polyQMink : MvPolynomial (Fin 4) ℝ :=
  -MvPolynomial.X 0 ^ 2 + MvPolynomial.X 1 ^ 2 + MvPolynomial.X 2 ^ 2 + MvPolynomial.X 3 ^ 2

/-- Ambient dimension `C(2 k + 3, 3)` of `Sym^{2 k}(ℝ⁴)`. -/
def symDim4 (deg : ℕ) : ℕ :=
  Nat.choose (deg + 3) 3

/-- Canonical low-energy QED fine-structure constant `α₀ = 1 / 137.035999084`. -/
def alphaQedLow : ℝ :=
  (10 : ℝ) ^ 9 / 137035999084

/-- Full Planck mass `M_Pl = 1.2209 × 10¹⁹ GeV`. -/
def planckMassGeV : ℝ :=
  12209 * (10 : ℝ) ^ 15

/-- Electron mass `m_e = 5.1099895 × 10⁻⁴ GeV`. -/
def electronMassGeV : ℝ :=
  51099895 / (10 : ℝ) ^ 11

/-- Constant-`α` flavor-nonsinglet (`c_e - c_μ`, fixed photon) Chadha-Nielsen QED 1-loop IR RG
    damping factor `exp(-(4 α / (3 π)) t)`. -/
def chadhaNielsenConstAlphaDamping (alpha t : ℝ) : ℝ :=
  Real.exp (-(4 * alpha / (3 * Real.pi)) * t)

/-- Running 1-loop QED/SM flavor-nonsinglet (`c_e - c_μ`, fixed photon) Chadha-Nielsen IR RG
    damping factor `D_ns(b₁, α₀, t) = (1 - (2 b₁ α₀ / (3 π)) t)^{2 / b₁}` solving
    `d(ln D_ns)/dt = -(4 α(t) / (3 π))` (`b₁ = 1` in 1-flavor QED, `b₁ = 8` full SM upper envelope). -/
def chadhaNielsenRunningDamping (b1 alpha t : ℝ) : ℝ :=
  (1 - (2 * b1 * alpha / (3 * Real.pi)) * t) ^ (2 / b1)

/-- Running 1-loop QED/SM full electron-photon (`c_e - c_γ`, including photon vacuum polarization
    `-(2 α / (3 π)) ∑ N_c Q_f² (c_f - c_γ)`) Chadha-Nielsen IR RG damping factor
    `D_eg(b₁, α₀, t) = (1 - (2 b₁ α₀ / (3 π)) t)^{1 + 2 / b₁}` solving
    `d(ln D_eg)/dt = -((4 + 2 b₁) α(t) / (3 π))` (`b₁ = 1` in 1-flavor QED, `b₁ = 8` full SM
    universal fermion-photon upper envelope on `α(μ)` and the damping rate, yielding a lower bound on `D_eg`). -/
def chadhaNielsenElectronPhotonDamping (b1 alpha t : ℝ) : ℝ :=
  (1 - (2 * b1 * alpha / (3 * Real.pi)) * t) ^ (1 + 2 / b1)

/-- Dimension-8 `W(F₄)` Lorentz-violation suppression `(E / M_Pl)⁴`. -/
def wf4Dim8Suppression (energyGeV mPlGeV : ℝ) : ℝ :=
  (energyGeV / mPlGeV) ^ (4 : ℕ)

private theorem eval_actMat4 (M : Matrix (Fin 4) (Fin 4) ℝ)
    (P : MvPolynomial (Fin 4) ℝ) (p : Fin 4 → ℝ) :
    MvPolynomial.eval p (actMat4 M P) = MvPolynomial.eval (M.mulVec p) P := by
  unfold actMat4
  induction P using MvPolynomial.induction_on with
  | C r =>
    simp
  | add P Q hP hQ =>
    simp [hP, hQ]
  | mul_X P i hP =>
    simp [hP, Matrix.mulVec, dotProduct]

private theorem actMat4_mul (M N : Matrix (Fin 4) (Fin 4) ℝ)
    (P : MvPolynomial (Fin 4) ℝ) :
    actMat4 M (actMat4 N P) = actMat4 (N * M) P := by
  apply MvPolynomial.funext
  intro p
  rw [eval_actMat4, eval_actMat4, eval_actMat4, Matrix.mulVec_mulVec]

private theorem actMat4_swapMat4_eq_rename (a b : Fin 4) (P : MvPolynomial (Fin 4) ℝ) :
    actMat4 (swapMat4 a b) P = MvPolynomial.rename (Equiv.swap a b) P := by
  apply MvPolynomial.funext
  intro p
  rw [eval_actMat4, MvPolynomial.eval_rename]
  congr 2
  funext i
  simp [swapMat4, Matrix.mulVec, dotProduct]

private theorem coeff_actMat4_swapMat4 (a b : Fin 4) (P : MvPolynomial (Fin 4) ℝ)
    (d : Fin 4 →₀ ℕ) :
    (actMat4 (swapMat4 a b) P).coeff (d.equivMapDomain (Equiv.swap a b)) =
    P.coeff d := by
  rw [actMat4_swapMat4_eq_rename]
  have hMap : d.equivMapDomain (Equiv.swap a b) = Finsupp.mapDomain (Equiv.swap a b) d := by
    ext i
    simp [Finsupp.equivMapDomain_apply, Finsupp.mapDomain_equiv_apply]
  rw [hMap]
  exact MvPolynomial.coeff_rename_mapDomain (Equiv.swap a b) (Equiv.injective _) P d

private theorem coeff_actMat4_flipMat4 (k : Fin 4) (P : MvPolynomial (Fin 4) ℝ)
    (d : Fin 4 →₀ ℕ) :
    (actMat4 (flipMat4 k) P).coeff d =
    (-1 : ℝ) ^ (d k) * P.coeff d := by
  induction P using MvPolynomial.induction_on' with
  | monomial e r =>
    have hFlipMon :
        actMat4 (flipMat4 k) (MvPolynomial.monomial e r) =
        MvPolynomial.monomial e (r * (-1 : ℝ) ^ (e k)) := by
      apply MvPolynomial.funext
      intro p
      rw [eval_actMat4, MvPolynomial.eval_monomial, MvPolynomial.eval_monomial]
      have hMulVec : (flipMat4 k).mulVec p = fun i => if i = k then -p i else p i := by
        funext i
        simp only [flipMat4, Matrix.mulVec, dotProduct, Matrix.of_apply]
        rw [Finset.sum_eq_single i]
        · simp
        · intro j _ hj
          simp [hj.symm]
        · intro hi
          exact False.elim (hi (Finset.mem_univ i))
      rw [hMulVec]
      have hProd :
          (∏ i : Fin 4, (if i = k then -p i else p i) ^ (e i)) =
          (-1 : ℝ) ^ (e k) * (∏ i : Fin 4, p i ^ (e i)) := by
        have hSplit :
            (∏ i : Fin 4, (if i = k then -p i else p i) ^ (e i)) =
            (∏ i : Fin 4, (if i = k then (-1 : ℝ) ^ (e i) else 1) * p i ^ (e i)) := by
          apply Finset.prod_congr rfl
          intro i _
          split_ifs with h
          · rw [show -p i = (-1 : ℝ) * p i by ring, mul_pow]
          · simp
        rw [hSplit, Finset.prod_mul_distrib]
        congr 1
        rw [Finset.prod_eq_single k]
        · simp
        · intro j _ hj
          simp [hj]
        · intro hk
          exact False.elim (hk (Finset.mem_univ k))
      rw [Finsupp.prod_fintype _ _ (by intro _; simp),
        Finsupp.prod_fintype _ _ (by intro _; simp), hProd]
      ring
    rw [hFlipMon, MvPolynomial.coeff_monomial, MvPolynomial.coeff_monomial]
    split_ifs with h
    · subst h; ring
    · ring
  | add P Q hP hQ =>
    have hAdd : actMat4 (flipMat4 k) (P + Q) = actMat4 (flipMat4 k) P + actMat4 (flipMat4 k) Q := by
      unfold actMat4
      exact map_add _ P Q
    rw [hAdd, AddMonoidAlgebra.coeff_add, AddMonoidAlgebra.coeff_add,
      Finsupp.add_apply, Finsupp.add_apply, hP, hQ]
    ring

private theorem coeff_zero_of_flipMat4_inv {k : Fin 4} {P : MvPolynomial (Fin 4) ℝ}
    (hInv : actMat4 (flipMat4 k) P = P) {d : Fin 4 →₀ ℕ} (hOdd : Odd (d k)) :
    P.coeff d = 0 := by
  have hEq := congrArg (fun Q : MvPolynomial (Fin 4) ℝ => Q.coeff d) hInv
  rw [coeff_actMat4_flipMat4, Odd.neg_one_pow hOdd] at hEq
  linarith

private theorem flipMat4_conj_swapMat4 (a b : Fin 4) :
    swapMat4 a b * flipMat4 a * swapMat4 a b = flipMat4 b := by
  ext i j
  simp only [Matrix.mul_apply, swapMat4, flipMat4, Matrix.of_apply]
  rw [Finset.sum_eq_single (Equiv.swap a b j)]
  · rw [Finset.sum_eq_single (Equiv.swap a b i)]
    · simp only [Equiv.swap_apply_self, ↓reduceIte, mul_one, one_mul]
      by_cases hij : i = j
      · subst hij
        simp only [↓reduceIte]
        by_cases hi : i = b
        · subst hi; simp
        · have hne : Equiv.swap a b i ≠ a := by
            intro h
            have := congrArg (Equiv.swap a b) h
            simp at this
            exact hi this
          simp [hi, hne]
      · have hne : Equiv.swap a b i ≠ Equiv.swap a b j :=
          fun h => hij ((Equiv.swap a b).injective h)
        simp [hij, hne]
    · intro k _ hk; simp [hk]
    · intro h; exact False.elim (h (Finset.mem_univ _))
  · intro k _ hk
    have hne : j ≠ Equiv.swap a b k := by
      intro h
      exact hk (by rw [h, Equiv.swap_apply_self])
    simp [hne]
  · intro h; exact False.elim (h (Finset.mem_univ _))

private theorem swapMat4_conj_swapMat4 (a b c : Fin 4) (hab : a ≠ b) (hbc : b ≠ c) (hac : a ≠ c) :
    swapMat4 a b * swapMat4 b c * swapMat4 a b = swapMat4 a c := by
  ext i j
  simp only [Matrix.mul_apply, swapMat4, Matrix.of_apply]
  rw [Finset.sum_eq_single (Equiv.swap a b j)]
  · rw [Finset.sum_eq_single (Equiv.swap a b i)]
    · simp only [Equiv.swap_apply_self, ↓reduceIte, mul_one, one_mul]
      have hSwapEq :
          (Equiv.swap a b j = Equiv.swap b c (Equiv.swap a b i)) ↔
          (j = Equiv.swap a c i) := by
        have hConj : Equiv.swap a b (Equiv.swap b c (Equiv.swap a b i)) = Equiv.swap a c i := by
          simp only [Equiv.swap_apply_def]
          split_ifs <;> simp_all
        constructor
        · intro h
          have := congrArg (Equiv.swap a b) h
          simpa [hConj] using this
        · intro h
          rw [h, ← hConj, Equiv.swap_apply_self]
      simp only [hSwapEq]
    · intro k _ hk; simp [hk]
    · intro h; exact False.elim (h (Finset.mem_univ _))
  · intro k _ hk
    have hne : j ≠ Equiv.swap a b k := by
      intro h
      exact hk (by rw [h, Equiv.swap_apply_self])
    simp [hne]
  · intro h; exact False.elim (h (Finset.mem_univ _))

private theorem inv_of_conj {M N : Matrix (Fin 4) (Fin 4) ℝ} {P : MvPolynomial (Fin 4) ℝ}
    (hM : actMat4 M P = P) (hN : actMat4 N P = P) :
    actMat4 (M * N * M) P = P := by
  rw [← actMat4_mul, ← actMat4_mul, hM, hN, hM]

private theorem wf4_hadamard_double_coset_relation :
    wf4HadamardMat =
      swapMat4 1 2 * (flipMat4 1 * flipMat4 2 * flipMat4 3) *
        wf4ReflectionMat * (flipMat4 1 * flipMat4 2 * flipMat4 3) ∧
    wf4HadamardMat.det = 1 ∧
    wf4ReflectionMat.det = -1 := by
  refine ⟨?_, ?_, ?_⟩
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [wf4HadamardMat, wf4ReflectionMat, swapMat4, flipMat4, Equiv.swap_apply_def,
        Matrix.mul_apply, Fin.sum_univ_four]
  · rw [Matrix.det_succ_row_zero]
    simp [Fin.sum_univ_four, Matrix.det_fin_three, Fin.succAbove, wf4HadamardMat]
    norm_num
  · rw [Matrix.det_succ_row_zero]
    simp [Fin.sum_univ_four, Matrix.det_fin_three, Fin.succAbove, wf4ReflectionMat]
    norm_num

private theorem oh_implies_all_spatial_flips_and_swaps {P : MvPolynomial (Fin 4) ℝ}
    (h12 : actMat4 (swapMat4 1 2) P = P)
    (h23 : actMat4 (swapMat4 2 3) P = P)
    (hf1 : actMat4 (flipMat4 1) P = P) :
    actMat4 (flipMat4 2) P = P ∧
    actMat4 (flipMat4 3) P = P ∧
    actMat4 (swapMat4 1 3) P = P := by
  have hf2 : actMat4 (flipMat4 2) P = P := by
    rw [← flipMat4_conj_swapMat4 1 2]
    exact inv_of_conj h12 hf1
  have hf3 : actMat4 (flipMat4 3) P = P := by
    rw [← flipMat4_conj_swapMat4 2 3]
    exact inv_of_conj h23 hf2
  have h13 : actMat4 (swapMat4 1 3) P = P := by
    rw [← swapMat4_conj_swapMat4 1 2 3 (by decide) (by decide) (by decide)]
    exact inv_of_conj h12 h23
  exact ⟨hf2, hf3, h13⟩

private theorem coeff_swap_eq {a b : Fin 4} {P : MvPolynomial (Fin 4) ℝ}
    (hSwap : actMat4 (swapMat4 a b) P = P) (d : Fin 4 →₀ ℕ) :
    P.coeff (d.equivMapDomain (Equiv.swap a b)) = P.coeff d := by
  have h := coeff_actMat4_swapMat4 a b P d
  rw [hSwap] at h
  exact h

/-- Explicit `Finsupp (Fin 4) ℕ` builder from four natural exponents. -/
def exp4 (n0 n1 n2 n3 : ℕ) : Fin 4 →₀ ℕ :=
  Finsupp.equivFunOnFinite.symm ![n0, n1, n2, n3]

private theorem exp4_apply (n0 n1 n2 n3 : ℕ) :
    exp4 n0 n1 n2 n3 0 = n0 ∧
    exp4 n0 n1 n2 n3 1 = n1 ∧
    exp4 n0 n1 n2 n3 2 = n2 ∧
    exp4 n0 n1 n2 n3 3 = n3 := by
  simp [exp4]

private theorem eq_exp4 (d : Fin 4 →₀ ℕ) :
    d = exp4 (d 0) (d 1) (d 2) (d 3) := by
  ext i
  fin_cases i <;> simp [exp4]

private theorem equivMapDomain_swap12 (n0 n1 n2 n3 : ℕ) :
    (exp4 n0 n1 n2 n3).equivMapDomain (Equiv.swap (1 : Fin 4) 2) = exp4 n0 n2 n1 n3 := by
  ext i
  fin_cases i <;> simp [exp4, Finsupp.equivMapDomain_apply, Equiv.swap_apply_def]

private theorem equivMapDomain_swap23 (n0 n1 n2 n3 : ℕ) :
    (exp4 n0 n1 n2 n3).equivMapDomain (Equiv.swap (2 : Fin 4) 3) = exp4 n0 n1 n3 n2 := by
  ext i
  fin_cases i <;> simp [exp4, Finsupp.equivMapDomain_apply, Equiv.swap_apply_def]

private theorem equivMapDomain_swap13 (n0 n1 n2 n3 : ℕ) :
    (exp4 n0 n1 n2 n3).equivMapDomain (Equiv.swap (1 : Fin 4) 3) = exp4 n0 n3 n2 n1 := by
  ext i
  fin_cases i <;> simp [exp4, Finsupp.equivMapDomain_apply, Equiv.swap_apply_def]

private theorem equivMapDomain_swap01 (n0 n1 n2 n3 : ℕ) :
    (exp4 n0 n1 n2 n3).equivMapDomain (Equiv.swap (0 : Fin 4) 1) = exp4 n1 n0 n2 n3 := by
  ext i
  fin_cases i <;> simp [exp4, Finsupp.equivMapDomain_apply, Equiv.swap_apply_def]

private theorem coeff_zero_of_ne_hom {deg : ℕ} {P : MvPolynomial (Fin 4) ℝ}
    (hHom : P.IsHomogeneous deg) {d : Fin 4 →₀ ℕ}
    (hNe : d 0 + d 1 + d 2 + d 3 ≠ deg) :
    P.coeff d = 0 := by
  by_contra hNz
  have hDeg := hHom hNz
  have hSum : ∑ i : Fin 4, d i = d 0 + d 1 + d 2 + d 3 := by
    simp [Fin.sum_univ_four]
  rw [Finsupp.weight_apply, Finsupp.sum_fintype _ _ (by intro _; simp)] at hDeg
  simp only [Pi.one_apply, smul_eq_mul, mul_one] at hDeg
  omega

private theorem oh_even_deg_implies_all_even_exponents {k : ℕ} {P : MvPolynomial (Fin 4) ℝ}
    (hHom : P.IsHomogeneous (2 * k))
    (h12 : actMat4 (swapMat4 1 2) P = P)
    (h23 : actMat4 (swapMat4 2 3) P = P)
    (hf1 : actMat4 (flipMat4 1) P = P)
    {d : Fin 4 →₀ ℕ} (hNz : P.coeff d ≠ 0) :
    Even (d 0) ∧ Even (d 1) ∧ Even (d 2) ∧ Even (d 3) ∧
    d 0 + d 1 + d 2 + d 3 = 2 * k := by
  have ⟨hf2, hf3, _⟩ := oh_implies_all_spatial_flips_and_swaps h12 h23 hf1
  have hSum : d 0 + d 1 + d 2 + d 3 = 2 * k := by
    by_contra hNe
    exact hNz (coeff_zero_of_ne_hom hHom hNe)
  have he1 : Even (d 1) := by
    rcases Nat.even_or_odd (d 1) with he | ho
    · exact he
    · exact False.elim (hNz (coeff_zero_of_flipMat4_inv hf1 ho))
  have he2 : Even (d 2) := by
    rcases Nat.even_or_odd (d 2) with he | ho
    · exact he
    · exact False.elim (hNz (coeff_zero_of_flipMat4_inv hf2 ho))
  have he3 : Even (d 3) := by
    rcases Nat.even_or_odd (d 3) with he | ho
    · exact he
    · exact False.elim (hNz (coeff_zero_of_flipMat4_inv hf3 ho))
  have he0 : Even (d 0) := by
    rcases he1 with ⟨b, hb⟩
    rcases he2 with ⟨c, hc⟩
    rcases he3 with ⟨e, he⟩
    refine ⟨k - b - c - e, ?_⟩
    omega
  exact ⟨he0, he1, he2, he3, hSum⟩

private theorem exp4_eq_iff (n0 n1 n2 n3 m0 m1 m2 m3 : ℕ) :
    exp4 n0 n1 n2 n3 = exp4 m0 m1 m2 m3 ↔ n0 = m0 ∧ n1 = m1 ∧ n2 = m2 ∧ n3 = m3 := by
  constructor
  · intro h
    refine ⟨?_, ?_, ?_, ?_⟩
    · have := congrArg (fun f => f 0) h; simpa [exp4] using this
    · have := congrArg (fun f => f 1) h; simpa [exp4] using this
    · have := congrArg (fun f => f 2) h; simpa [exp4] using this
    · have := congrArg (fun f => f 3) h; simpa [exp4] using this
  · rintro ⟨rfl, rfl, rfl, rfl⟩; rfl

private theorem coeff_monomial_exp4 (a b c e a' b' c' e' : ℕ) (r : ℝ) :
    (MvPolynomial.monomial (exp4 a b c e) r).coeff (exp4 a' b' c' e') =
    if a = a' ∧ b = b' ∧ c = c' ∧ e = e' then r else 0 := by
  rw [MvPolynomial.coeff_monomial]
  simp only [exp4_eq_iff]

private theorem coeff_monomial_even_zero {k : ℕ} {d : Fin 4 →₀ ℕ}
    (hNotEven : ¬ (Even (d 0) ∧ Even (d 1) ∧ Even (d 2) ∧ Even (d 3) ∧
      d 0 + d 1 + d 2 + d 3 = 2 * k))
    (n0 n1 n2 n3 : ℕ) (h0 : Even n0) (h1 : Even n1) (h2 : Even n2) (h3 : Even n3)
    (hSum : n0 + n1 + n2 + n3 = 2 * k) (r : ℝ) :
    (MvPolynomial.monomial (exp4 n0 n1 n2 n3) r).coeff d = 0 := by
  rw [MvPolynomial.coeff_monomial]
  have hNe : exp4 n0 n1 n2 n3 ≠ d := by
    intro hEq
    apply hNotEven
    rw [← hEq]
    simp only [exp4_apply]
    exact ⟨h0, h1, h2, h3, hSum⟩
  simp [hNe]

private theorem swapMat4_mulVec (a b : Fin 4) (p : Fin 4 → ℝ) :
    (swapMat4 a b).mulVec p = fun i => p (Equiv.swap a b i) := by
  funext i
  simp [swapMat4, Matrix.mulVec, dotProduct]

private theorem wf4ReflectionMat_mulVec (p : Fin 4 → ℝ) :
    wf4ReflectionMat.mulVec p =
    ![(p 0 - p 1 - p 2 - p 3) / 2, (-p 0 + p 1 - p 2 - p 3) / 2,
      (-p 0 - p 1 + p 2 - p 3) / 2, (-p 0 - p 1 - p 2 + p 3) / 2] := by
  funext i
  fin_cases i <;>
    simp [wf4ReflectionMat, Matrix.mulVec, dotProduct, Fin.sum_univ_four] <;> ring

private theorem wf4HadamardMat_mulVec (p : Fin 4 → ℝ) :
    wf4HadamardMat.mulVec p =
    ![(p 0 + p 1 + p 2 + p 3) / 2, (p 0 - p 1 + p 2 - p 3) / 2,
      (p 0 + p 1 - p 2 - p 3) / 2, (p 0 - p 1 - p 2 + p 3) / 2] := by
  funext i
  fin_cases i <;>
    simp [wf4HadamardMat, Matrix.mulVec, dotProduct, Fin.sum_univ_four] <;> ring

private theorem boostXyMat_mulVec (p : Fin 4 → ℝ) :
    boostXyMat.mulVec p =
    ![3 * p 0 + 2 * p 1 + 2 * p 2, 2 * p 0 + 2 * p 1 + p 2,
      2 * p 0 + p 1 + 2 * p 2, p 3] := by
  funext i
  fin_cases i <;> simp [boostXyMat, Matrix.mulVec, dotProduct, Fin.sum_univ_four]

private theorem oh_sym2_span {P : MvPolynomial (Fin 4) ℝ}
    (hHom : P.IsHomogeneous 2)
    (h12 : actMat4 (swapMat4 1 2) P = P)
    (h23 : actMat4 (swapMat4 2 3) P = P)
    (hf1 : actMat4 (flipMat4 1) P = P) :
    ∃ c0 c1 : ℝ, P = MvPolynomial.C c0 * polyP0Sq + MvPolynomial.C c1 * polyRSq := by
  have ⟨_, _, h13⟩ := oh_implies_all_spatial_flips_and_swaps h12 h23 hf1
  set a0 := P.coeff (exp4 2 0 0 0)
  set a1 := P.coeff (exp4 0 2 0 0)
  refine ⟨a0, a1, ?_⟩
  have hRhs :
      MvPolynomial.C a0 * polyP0Sq + MvPolynomial.C a1 * polyRSq =
      MvPolynomial.monomial (exp4 2 0 0 0) a0 +
      MvPolynomial.monomial (exp4 0 2 0 0) a1 +
      MvPolynomial.monomial (exp4 0 0 2 0) a1 +
      MvPolynomial.monomial (exp4 0 0 0 2) a1 := by
    apply MvPolynomial.funext
    intro q
    simp [polyP0Sq, polyRSq, MvPolynomial.eval_monomial, Finsupp.prod_fintype,
      Fin.prod_univ_four, exp4]
    ring
  rw [hRhs]
  have h02 : P.coeff (exp4 0 0 2 0) = a1 := by
    have := coeff_swap_eq h12 (exp4 0 2 0 0); rwa [equivMapDomain_swap12] at this
  have h03 : P.coeff (exp4 0 0 0 2) = a1 := by
    have := coeff_swap_eq h13 (exp4 0 2 0 0); rwa [equivMapDomain_swap13] at this
  apply MvPolynomial.ext
  intro d
  by_cases hEven : Even (d 0) ∧ Even (d 1) ∧ Even (d 2) ∧ Even (d 3) ∧
      d 0 + d 1 + d 2 + d 3 = 2
  · rcases hEven with ⟨⟨a, ha⟩, ⟨b, hb⟩, ⟨c, hc⟩, ⟨e, he⟩, hSum⟩
    have hd : d = exp4 (2 * a) (2 * b) (2 * c) (2 * e) := by
      rw [eq_exp4 d]; congr 1 <;> omega
    rw [hd]
    have hCases :
        (a = 1 ∧ b = 0 ∧ c = 0 ∧ e = 0) ∨
        (a = 0 ∧ b = 1 ∧ c = 0 ∧ e = 0) ∨
        (a = 0 ∧ b = 0 ∧ c = 1 ∧ e = 0) ∨
        (a = 0 ∧ b = 0 ∧ c = 0 ∧ e = 1) := by omega
    rcases hCases with ⟨rfl, rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl, rfl⟩ |
      ⟨rfl, rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl, rfl⟩ <;>
    · simp only [AddMonoidAlgebra.coeff_add, Finsupp.add_apply, coeff_monomial_exp4]
      norm_num [a0, a1, h02, h03]
  · have hP0 : P.coeff d = 0 := by
      by_contra hNz
      exact hEven (oh_even_deg_implies_all_even_exponents (k := 1) hHom h12 h23 hf1 hNz)
    rw [hP0]
    simp only [AddMonoidAlgebra.coeff_add, Finsupp.add_apply]
    have z1 := coeff_monomial_even_zero (k := 1) hEven 2 0 0 0 (by decide) (by decide) (by decide) (by decide) rfl a0
    have z2 := coeff_monomial_even_zero (k := 1) hEven 0 2 0 0 (by decide) (by decide) (by decide) (by decide) rfl a1
    have z3 := coeff_monomial_even_zero (k := 1) hEven 0 0 2 0 (by decide) (by decide) (by decide) (by decide) rfl a1
    have z4 := coeff_monomial_even_zero (k := 1) hEven 0 0 0 2 (by decide) (by decide) (by decide) (by decide) rfl a1
    rw [z1, z2, z3, z4]; ring

private theorem nat4_sum_eq_two {a b c e : ℕ} (h : a + b + c + e = 2) :
    (a = 2 ∧ b = 0 ∧ c = 0 ∧ e = 0) ∨
    (a = 1 ∧ b = 1 ∧ c = 0 ∧ e = 0) ∨
    (a = 1 ∧ b = 0 ∧ c = 1 ∧ e = 0) ∨
    (a = 1 ∧ b = 0 ∧ c = 0 ∧ e = 1) ∨
    (a = 0 ∧ b = 2 ∧ c = 0 ∧ e = 0) ∨
    (a = 0 ∧ b = 0 ∧ c = 2 ∧ e = 0) ∨
    (a = 0 ∧ b = 0 ∧ c = 0 ∧ e = 2) ∨
    (a = 0 ∧ b = 1 ∧ c = 1 ∧ e = 0) ∨
    (a = 0 ∧ b = 1 ∧ c = 0 ∧ e = 1) ∨
    (a = 0 ∧ b = 0 ∧ c = 1 ∧ e = 1) := by
  obtain rfl | rfl | rfl : a = 2 ∨ a = 1 ∨ a = 0 := by omega
  · left; omega
  · obtain rfl | rfl : b = 1 ∨ b = 0 := by omega
    · right; left; omega
    · obtain rfl | rfl : c = 1 ∨ c = 0 := by omega
      · right; right; left; omega
      · right; right; right; left; omega
  · obtain rfl | rfl | rfl : b = 2 ∨ b = 1 ∨ b = 0 := by omega
    · right; right; right; right; left; omega
    · obtain rfl | rfl : c = 1 ∨ c = 0 := by omega
      · right; right; right; right; right; right; right; left; omega
      · right; right; right; right; right; right; right; right; left; omega
    · obtain rfl | rfl | rfl : c = 2 ∨ c = 1 ∨ c = 0 := by omega
      · right; right; right; right; right; left; omega
      · right; right; right; right; right; right; right; right; right; omega
      · right; right; right; right; right; right; left; omega

private theorem nat4_sum_eq_three {a b c e : ℕ} (h : a + b + c + e = 3) :
    (a = 3 ∧ b = 0 ∧ c = 0 ∧ e = 0) ∨
    (a = 2 ∧ b = 1 ∧ c = 0 ∧ e = 0) ∨
    (a = 2 ∧ b = 0 ∧ c = 1 ∧ e = 0) ∨
    (a = 2 ∧ b = 0 ∧ c = 0 ∧ e = 1) ∨
    (a = 1 ∧ b = 2 ∧ c = 0 ∧ e = 0) ∨
    (a = 1 ∧ b = 0 ∧ c = 2 ∧ e = 0) ∨
    (a = 1 ∧ b = 0 ∧ c = 0 ∧ e = 2) ∨
    (a = 1 ∧ b = 1 ∧ c = 1 ∧ e = 0) ∨
    (a = 1 ∧ b = 1 ∧ c = 0 ∧ e = 1) ∨
    (a = 1 ∧ b = 0 ∧ c = 1 ∧ e = 1) ∨
    (a = 0 ∧ b = 3 ∧ c = 0 ∧ e = 0) ∨
    (a = 0 ∧ b = 0 ∧ c = 3 ∧ e = 0) ∨
    (a = 0 ∧ b = 0 ∧ c = 0 ∧ e = 3) ∨
    (a = 0 ∧ b = 2 ∧ c = 1 ∧ e = 0) ∨
    (a = 0 ∧ b = 2 ∧ c = 0 ∧ e = 1) ∨
    (a = 0 ∧ b = 1 ∧ c = 2 ∧ e = 0) ∨
    (a = 0 ∧ b = 0 ∧ c = 2 ∧ e = 1) ∨
    (a = 0 ∧ b = 1 ∧ c = 0 ∧ e = 2) ∨
    (a = 0 ∧ b = 0 ∧ c = 1 ∧ e = 2) ∨
    (a = 0 ∧ b = 1 ∧ c = 1 ∧ e = 1) := by
  obtain rfl | rfl | rfl | rfl : a = 3 ∨ a = 2 ∨ a = 1 ∨ a = 0 := by omega
  · left; omega
  · obtain rfl | rfl : b = 1 ∨ b = 0 := by omega
    · right; left; omega
    · obtain rfl | rfl : c = 1 ∨ c = 0 := by omega
      · right; right; left; omega
      · right; right; right; left; omega
  · obtain rfl | rfl | rfl : b = 2 ∨ b = 1 ∨ b = 0 := by omega
    · right; right; right; right; left; omega
    · obtain rfl | rfl : c = 1 ∨ c = 0 := by omega
      · right; right; right; right; right; right; right; left; omega
      · right; right; right; right; right; right; right; right; left; omega
    · obtain rfl | rfl | rfl : c = 2 ∨ c = 1 ∨ c = 0 := by omega
      · right; right; right; right; right; left; omega
      · right; right; right; right; right; right; right; right; right; left; omega
      · right; right; right; right; right; right; left; omega
  · obtain rfl | rfl | rfl | rfl : b = 3 ∨ b = 2 ∨ b = 1 ∨ b = 0 := by omega
    · right; right; right; right; right; right; right; right; right; right; left; omega
    · obtain rfl | rfl : c = 1 ∨ c = 0 := by omega
      · right; right; right; right; right; right; right; right; right; right; right; right; right; left; omega
      · right; right; right; right; right; right; right; right; right; right; right; right; right; right; left; omega
    · obtain rfl | rfl | rfl : c = 2 ∨ c = 1 ∨ c = 0 := by omega
      · right; right; right; right; right; right; right; right; right; right; right; right; right; right; right; left; omega
      · right; right; right; right; right; right; right; right; right; right; right; right; right; right; right; right; right; right; right; omega
      · right; right; right; right; right; right; right; right; right; right; right; right; right; right; right; right; right; left; omega
    · obtain rfl | rfl | rfl | rfl : c = 3 ∨ c = 2 ∨ c = 1 ∨ c = 0 := by omega
      · right; right; right; right; right; right; right; right; right; right; right; left; omega
      · right; right; right; right; right; right; right; right; right; right; right; right; right; right; right; right; left; omega
      · right; right; right; right; right; right; right; right; right; right; right; right; right; right; right; right; right; right; left; omega
      · right; right; right; right; right; right; right; right; right; right; right; right; left; omega

private theorem oh_sym4_span {P : MvPolynomial (Fin 4) ℝ}
    (hHom : P.IsHomogeneous 4)
    (h12 : actMat4 (swapMat4 1 2) P = P)
    (h23 : actMat4 (swapMat4 2 3) P = P)
    (hf1 : actMat4 (flipMat4 1) P = P) :
    ∃ c0 c1 c2 c3 : ℝ,
      P = MvPolynomial.C c0 * polyP0Sq ^ 2 +
          MvPolynomial.C c1 * (polyP0Sq * polyRSq) +
          MvPolynomial.C c2 * polyRSq ^ 2 +
          MvPolynomial.C c3 * polySpace4 := by
  have ⟨_, _, h13⟩ := oh_implies_all_spatial_flips_and_swaps h12 h23 hf1
  set a0 := P.coeff (exp4 4 0 0 0)
  set a1 := P.coeff (exp4 2 2 0 0)
  set a2 := P.coeff (exp4 0 4 0 0)
  set a3 := P.coeff (exp4 0 2 2 0)
  refine ⟨a0, a1, a3 / 2, a2 - a3 / 2, ?_⟩
  have hMonForm :
      MvPolynomial.C a0 * polyP0Sq ^ 2 +
      MvPolynomial.C a1 * (polyP0Sq * polyRSq) +
      MvPolynomial.C (a3 / 2) * polyRSq ^ 2 +
      MvPolynomial.C (a2 - a3 / 2) * polySpace4 =
      MvPolynomial.monomial (exp4 4 0 0 0) a0 +
      MvPolynomial.monomial (exp4 2 2 0 0) a1 +
      MvPolynomial.monomial (exp4 2 0 2 0) a1 +
      MvPolynomial.monomial (exp4 2 0 0 2) a1 +
      MvPolynomial.monomial (exp4 0 4 0 0) a2 +
      MvPolynomial.monomial (exp4 0 0 4 0) a2 +
      MvPolynomial.monomial (exp4 0 0 0 4) a2 +
      MvPolynomial.monomial (exp4 0 2 2 0) a3 +
      MvPolynomial.monomial (exp4 0 2 0 2) a3 +
      MvPolynomial.monomial (exp4 0 0 2 2) a3 := by
    apply MvPolynomial.funext
    intro q
    simp [polyP0Sq, polyRSq, polySpace4, MvPolynomial.eval_monomial, Finsupp.prod_fintype,
      Fin.prod_univ_four, exp4]
    ring
  rw [hMonForm]
  have h2020 : P.coeff (exp4 2 0 2 0) = a1 := by
    have := coeff_swap_eq h12 (exp4 2 2 0 0); rwa [equivMapDomain_swap12] at this
  have h2002 : P.coeff (exp4 2 0 0 2) = a1 := by
    have := coeff_swap_eq h13 (exp4 2 2 0 0); rwa [equivMapDomain_swap13] at this
  have h0040 : P.coeff (exp4 0 0 4 0) = a2 := by
    have := coeff_swap_eq h12 (exp4 0 4 0 0); rwa [equivMapDomain_swap12] at this
  have h0004 : P.coeff (exp4 0 0 0 4) = a2 := by
    have := coeff_swap_eq h13 (exp4 0 4 0 0); rwa [equivMapDomain_swap13] at this
  have h0202 : P.coeff (exp4 0 2 0 2) = a3 := by
    have := coeff_swap_eq h23 (exp4 0 2 2 0); rwa [equivMapDomain_swap23] at this
  have h0022 : P.coeff (exp4 0 0 2 2) = a3 := by
    have := coeff_swap_eq h13 (exp4 0 2 2 0); rwa [equivMapDomain_swap13] at this
  apply MvPolynomial.ext
  intro d
  by_cases hEven : Even (d 0) ∧ Even (d 1) ∧ Even (d 2) ∧ Even (d 3) ∧
      d 0 + d 1 + d 2 + d 3 = 4
  · rcases hEven with ⟨⟨a, ha⟩, ⟨b, hb⟩, ⟨c, hc⟩, ⟨e, he⟩, hSum⟩
    have hd : d = exp4 (2 * a) (2 * b) (2 * c) (2 * e) := by
      rw [eq_exp4 d]; congr 1 <;> omega
    rw [hd]
    simp only [AddMonoidAlgebra.coeff_add, Finsupp.add_apply, coeff_monomial_exp4]
    have hCases := nat4_sum_eq_two (a := a) (b := b) (c := c) (e := e) (by omega)
    rcases hCases with
      ⟨rfl, rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl, rfl⟩ |
      ⟨rfl, rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl, rfl⟩ |
      ⟨rfl, rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl, rfl⟩ |
      ⟨rfl, rfl, rfl, rfl⟩ <;>
    · simp only [Nat.mul_zero, Nat.mul_one, show 2 * 2 = 4 from rfl,
        Nat.reduceEqDiff, and_self, and_false, false_and, ↓reduceIte, add_zero, zero_add]
      first | rfl | exact h2020 | exact h2002 | exact h0040 | exact h0004 | exact h0202 | exact h0022
  · have hP0 : P.coeff d = 0 := by
      by_contra hNz
      exact hEven (oh_even_deg_implies_all_even_exponents (k := 2) hHom h12 h23 hf1 hNz)
    rw [hP0]
    simp only [AddMonoidAlgebra.coeff_add, Finsupp.add_apply]
    have z0 := coeff_monomial_even_zero (k := 2) hEven 4 0 0 0 (by decide) (by decide) (by decide) (by decide) rfl a0
    have z1 := coeff_monomial_even_zero (k := 2) hEven 2 2 0 0 (by decide) (by decide) (by decide) (by decide) rfl a1
    have z2 := coeff_monomial_even_zero (k := 2) hEven 2 0 2 0 (by decide) (by decide) (by decide) (by decide) rfl a1
    have z3 := coeff_monomial_even_zero (k := 2) hEven 2 0 0 2 (by decide) (by decide) (by decide) (by decide) rfl a1
    have z4 := coeff_monomial_even_zero (k := 2) hEven 0 4 0 0 (by decide) (by decide) (by decide) (by decide) rfl a2
    have z5 := coeff_monomial_even_zero (k := 2) hEven 0 0 4 0 (by decide) (by decide) (by decide) (by decide) rfl a2
    have z6 := coeff_monomial_even_zero (k := 2) hEven 0 0 0 4 (by decide) (by decide) (by decide) (by decide) rfl a2
    have z7 := coeff_monomial_even_zero (k := 2) hEven 0 2 2 0 (by decide) (by decide) (by decide) (by decide) rfl a3
    have z8 := coeff_monomial_even_zero (k := 2) hEven 0 2 0 2 (by decide) (by decide) (by decide) (by decide) rfl a3
    have z9 := coeff_monomial_even_zero (k := 2) hEven 0 0 2 2 (by decide) (by decide) (by decide) (by decide) rfl a3
    rw [z0, z1, z2, z3, z4, z5, z6, z7, z8, z9]; ring

private theorem oh_sym6_span {P : MvPolynomial (Fin 4) ℝ}
    (hHom : P.IsHomogeneous 6)
    (h12 : actMat4 (swapMat4 1 2) P = P)
    (h23 : actMat4 (swapMat4 2 3) P = P)
    (hf1 : actMat4 (flipMat4 1) P = P) :
    ∃ c0 c1 c2 c3 c4 c5 c6 : ℝ,
      P = MvPolynomial.C c0 * polyP0Sq ^ 3 +
          MvPolynomial.C c1 * (polyP0Sq ^ 2 * polyRSq) +
          MvPolynomial.C c2 * (polyP0Sq * polyRSq ^ 2) +
          MvPolynomial.C c3 * (polyP0Sq * polySpace4) +
          MvPolynomial.C c4 * polyRSq ^ 3 +
          MvPolynomial.C c5 * (polyRSq * polySpace4) +
          MvPolynomial.C c6 * polySpace6 := by
  have ⟨_, _, h13⟩ := oh_implies_all_spatial_flips_and_swaps h12 h23 hf1
  set o0 := P.coeff (exp4 6 0 0 0)
  set o1 := P.coeff (exp4 4 2 0 0)
  set o2 := P.coeff (exp4 2 4 0 0)
  set o3 := P.coeff (exp4 2 2 2 0)
  set o4 := P.coeff (exp4 0 6 0 0)
  set o5 := P.coeff (exp4 0 4 2 0)
  set o6 := P.coeff (exp4 0 2 2 2)
  refine ⟨o0, o1, o3 / 2, o2 - o3 / 2, o6 / 6, o5 - o6 / 2, o4 - o5 + o6 / 3, ?_⟩
  have hMonForm :
      MvPolynomial.C o0 * polyP0Sq ^ 3 +
      MvPolynomial.C o1 * (polyP0Sq ^ 2 * polyRSq) +
      MvPolynomial.C (o3 / 2) * (polyP0Sq * polyRSq ^ 2) +
      MvPolynomial.C (o2 - o3 / 2) * (polyP0Sq * polySpace4) +
      MvPolynomial.C (o6 / 6) * polyRSq ^ 3 +
      MvPolynomial.C (o5 - o6 / 2) * (polyRSq * polySpace4) +
      MvPolynomial.C (o4 - o5 + o6 / 3) * polySpace6 =
      MvPolynomial.monomial (exp4 6 0 0 0) o0 +
      MvPolynomial.monomial (exp4 4 2 0 0) o1 +
      MvPolynomial.monomial (exp4 4 0 2 0) o1 +
      MvPolynomial.monomial (exp4 4 0 0 2) o1 +
      MvPolynomial.monomial (exp4 2 4 0 0) o2 +
      MvPolynomial.monomial (exp4 2 0 4 0) o2 +
      MvPolynomial.monomial (exp4 2 0 0 4) o2 +
      MvPolynomial.monomial (exp4 2 2 2 0) o3 +
      MvPolynomial.monomial (exp4 2 2 0 2) o3 +
      MvPolynomial.monomial (exp4 2 0 2 2) o3 +
      MvPolynomial.monomial (exp4 0 6 0 0) o4 +
      MvPolynomial.monomial (exp4 0 0 6 0) o4 +
      MvPolynomial.monomial (exp4 0 0 0 6) o4 +
      MvPolynomial.monomial (exp4 0 4 2 0) o5 +
      MvPolynomial.monomial (exp4 0 4 0 2) o5 +
      MvPolynomial.monomial (exp4 0 2 4 0) o5 +
      MvPolynomial.monomial (exp4 0 0 4 2) o5 +
      MvPolynomial.monomial (exp4 0 2 0 4) o5 +
      MvPolynomial.monomial (exp4 0 0 2 4) o5 +
      MvPolynomial.monomial (exp4 0 2 2 2) o6 := by
    apply MvPolynomial.funext
    intro q
    simp [polyP0Sq, polyRSq, polySpace4, polySpace6, MvPolynomial.eval_monomial,
      Finsupp.prod_fintype, Fin.prod_univ_four, exp4]
    ring
  rw [hMonForm]
  have h4020 : P.coeff (exp4 4 0 2 0) = o1 := by
    have := coeff_swap_eq h12 (exp4 4 2 0 0); rwa [equivMapDomain_swap12] at this
  have h4002 : P.coeff (exp4 4 0 0 2) = o1 := by
    have := coeff_swap_eq h13 (exp4 4 2 0 0); rwa [equivMapDomain_swap13] at this
  have h2040 : P.coeff (exp4 2 0 4 0) = o2 := by
    have := coeff_swap_eq h12 (exp4 2 4 0 0); rwa [equivMapDomain_swap12] at this
  have h2004 : P.coeff (exp4 2 0 0 4) = o2 := by
    have := coeff_swap_eq h13 (exp4 2 4 0 0); rwa [equivMapDomain_swap13] at this
  have h2202 : P.coeff (exp4 2 2 0 2) = o3 := by
    have := coeff_swap_eq h23 (exp4 2 2 2 0); rwa [equivMapDomain_swap23] at this
  have h2022 : P.coeff (exp4 2 0 2 2) = o3 := by
    have := coeff_swap_eq h13 (exp4 2 2 2 0); rwa [equivMapDomain_swap13] at this
  have h0060 : P.coeff (exp4 0 0 6 0) = o4 := by
    have := coeff_swap_eq h12 (exp4 0 6 0 0); rwa [equivMapDomain_swap12] at this
  have h0006 : P.coeff (exp4 0 0 0 6) = o4 := by
    have := coeff_swap_eq h13 (exp4 0 6 0 0); rwa [equivMapDomain_swap13] at this
  have h0402 : P.coeff (exp4 0 4 0 2) = o5 := by
    have := coeff_swap_eq h23 (exp4 0 4 2 0); rwa [equivMapDomain_swap23] at this
  have h0240 : P.coeff (exp4 0 2 4 0) = o5 := by
    have := coeff_swap_eq h12 (exp4 0 4 2 0); rwa [equivMapDomain_swap12] at this
  have h0204 : P.coeff (exp4 0 2 0 4) = o5 := by
    have := coeff_swap_eq h23 (exp4 0 2 4 0); rw [equivMapDomain_swap23] at this; linarith
  have h0024 : P.coeff (exp4 0 0 2 4) = o5 := by
    have := coeff_swap_eq h13 (exp4 0 4 2 0); rwa [equivMapDomain_swap13] at this
  have h0042' : P.coeff (exp4 0 0 4 2) = o5 := by
    have := coeff_swap_eq h23 (exp4 0 0 2 4); rw [equivMapDomain_swap23] at this; linarith
  apply MvPolynomial.ext
  intro d
  by_cases hEven : Even (d 0) ∧ Even (d 1) ∧ Even (d 2) ∧ Even (d 3) ∧
      d 0 + d 1 + d 2 + d 3 = 6
  · rcases hEven with ⟨⟨a, ha⟩, ⟨b, hb⟩, ⟨c, hc⟩, ⟨e, he⟩, hSum⟩
    have hd : d = exp4 (2 * a) (2 * b) (2 * c) (2 * e) := by
      rw [eq_exp4 d]; congr 1 <;> omega
    rw [hd]
    simp only [AddMonoidAlgebra.coeff_add, Finsupp.add_apply, coeff_monomial_exp4]
    have hCases := nat4_sum_eq_three (a := a) (b := b) (c := c) (e := e) (by omega)
    rcases hCases with
      ⟨rfl, rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl, rfl⟩ |
      ⟨rfl, rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl, rfl⟩ |
      ⟨rfl, rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl, rfl⟩ |
      ⟨rfl, rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl, rfl⟩ |
      ⟨rfl, rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl, rfl⟩ <;>
    · simp only [Nat.mul_zero, Nat.mul_one, show 2 * 2 = 4 from rfl, show 2 * 3 = 6 from rfl,
        Nat.reduceEqDiff, and_self, and_false, false_and, ↓reduceIte, add_zero, zero_add]
      first
      | rfl | exact h4020 | exact h4002 | exact h2040 | exact h2004
      | exact h2202 | exact h2022 | exact h0060 | exact h0006
      | exact h0402 | exact h0240 | exact h0204 | exact h0024 | exact h0042'
  · have hP0 : P.coeff d = 0 := by
      by_contra hNz
      exact hEven (oh_even_deg_implies_all_even_exponents (k := 3) hHom h12 h23 hf1 hNz)
    rw [hP0]
    simp only [AddMonoidAlgebra.coeff_add, Finsupp.add_apply]
    have z0 := coeff_monomial_even_zero (k := 3) hEven 6 0 0 0 (by decide) (by decide) (by decide) (by decide) rfl o0
    have z1 := coeff_monomial_even_zero (k := 3) hEven 4 2 0 0 (by decide) (by decide) (by decide) (by decide) rfl o1
    have z2 := coeff_monomial_even_zero (k := 3) hEven 4 0 2 0 (by decide) (by decide) (by decide) (by decide) rfl o1
    have z3 := coeff_monomial_even_zero (k := 3) hEven 4 0 0 2 (by decide) (by decide) (by decide) (by decide) rfl o1
    have z4 := coeff_monomial_even_zero (k := 3) hEven 2 4 0 0 (by decide) (by decide) (by decide) (by decide) rfl o2
    have z5 := coeff_monomial_even_zero (k := 3) hEven 2 0 4 0 (by decide) (by decide) (by decide) (by decide) rfl o2
    have z6 := coeff_monomial_even_zero (k := 3) hEven 2 0 0 4 (by decide) (by decide) (by decide) (by decide) rfl o2
    have z7 := coeff_monomial_even_zero (k := 3) hEven 2 2 2 0 (by decide) (by decide) (by decide) (by decide) rfl o3
    have z8 := coeff_monomial_even_zero (k := 3) hEven 2 2 0 2 (by decide) (by decide) (by decide) (by decide) rfl o3
    have z9 := coeff_monomial_even_zero (k := 3) hEven 2 0 2 2 (by decide) (by decide) (by decide) (by decide) rfl o3
    have z10 := coeff_monomial_even_zero (k := 3) hEven 0 6 0 0 (by decide) (by decide) (by decide) (by decide) rfl o4
    have z11 := coeff_monomial_even_zero (k := 3) hEven 0 0 6 0 (by decide) (by decide) (by decide) (by decide) rfl o4
    have z12 := coeff_monomial_even_zero (k := 3) hEven 0 0 0 6 (by decide) (by decide) (by decide) (by decide) rfl o4
    have z13 := coeff_monomial_even_zero (k := 3) hEven 0 4 2 0 (by decide) (by decide) (by decide) (by decide) rfl o5
    have z14 := coeff_monomial_even_zero (k := 3) hEven 0 4 0 2 (by decide) (by decide) (by decide) (by decide) rfl o5
    have z15 := coeff_monomial_even_zero (k := 3) hEven 0 2 4 0 (by decide) (by decide) (by decide) (by decide) rfl o5
    have z16 := coeff_monomial_even_zero (k := 3) hEven 0 0 4 2 (by decide) (by decide) (by decide) (by decide) rfl o5
    have z17 := coeff_monomial_even_zero (k := 3) hEven 0 2 0 4 (by decide) (by decide) (by decide) (by decide) rfl o5
    have z18 := coeff_monomial_even_zero (k := 3) hEven 0 0 2 4 (by decide) (by decide) (by decide) (by decide) rfl o5
    have z19 := coeff_monomial_even_zero (k := 3) hEven 0 2 2 2 (by decide) (by decide) (by decide) (by decide) rfl o6
    rw [z0, z1, z2, z3, z4, z5, z6, z7, z8, z9, z10, z11, z12, z13, z14, z15, z16, z17, z18, z19]
    ring

private theorem wf4_basis_invariance :
    IsWF4Invariant polyI2 ∧
    IsWF4Invariant (polyI2 ^ 2) ∧
    IsWF4Invariant (polyI2 ^ 3) ∧
    IsWF4Invariant polyS6D4 ∧
    actMat4 wf4HadamardMat polyI2 = polyI2 ∧
    actMat4 wf4HadamardMat (polyI2 ^ 2) = polyI2 ^ 2 ∧
    actMat4 wf4HadamardMat (polyI2 ^ 3) = polyI2 ^ 3 ∧
    actMat4 wf4HadamardMat polyS6D4 = polyS6D4 := by
  have hI2 : ∀ M ∈ ([swapMat4 0 1, swapMat4 1 2, swapMat4 2 3, flipMat4 0,
      wf4ReflectionMat, wf4HadamardMat] : List (Matrix (Fin 4) (Fin 4) ℝ)),
      actMat4 M polyI2 = polyI2 := by
    intro M hM
    simp only [List.mem_cons, List.not_mem_nil, or_false] at hM
    rcases hM with rfl | rfl | rfl | rfl | rfl | rfl
    · apply MvPolynomial.funext; intro p
      rw [eval_actMat4, swapMat4_mulVec]; simp [polyI2, Equiv.swap_apply_def]; ring
    · apply MvPolynomial.funext; intro p
      rw [eval_actMat4, swapMat4_mulVec]; simp [polyI2, Equiv.swap_apply_def]; ring
    · apply MvPolynomial.funext; intro p
      rw [eval_actMat4, swapMat4_mulVec]; simp [polyI2, Equiv.swap_apply_def]; ring
    · apply MvPolynomial.funext; intro p
      simp [eval_actMat4, polyI2, flipMat4, Matrix.mulVec, dotProduct]
    · apply MvPolynomial.funext; intro p
      rw [eval_actMat4, wf4ReflectionMat_mulVec]; simp [polyI2]; ring
    · apply MvPolynomial.funext; intro p
      rw [eval_actMat4, wf4HadamardMat_mulVec]; simp [polyI2]; ring
  have hPow : ∀ M, actMat4 M polyI2 = polyI2 →
      actMat4 M (polyI2 ^ 2) = polyI2 ^ 2 ∧ actMat4 M (polyI2 ^ 3) = polyI2 ^ 3 := by
    intro M h
    constructor
    · unfold actMat4 at h ⊢; rw [map_pow, h]
    · unfold actMat4 at h ⊢; rw [map_pow, h]
  have hNeg6 : ∀ u : ℝ, (-u) ^ 6 = u ^ 6 := fun u => by ring
  have hS6Roots : ∀ p : Fin 4 → ℝ,
      MvPolynomial.eval p polyS6D4 =
      2 * ((p 0 + p 1) ^ 6 + (p 0 - p 1) ^ 6 +
           (p 0 + p 2) ^ 6 + (p 0 - p 2) ^ 6 +
           (p 0 + p 3) ^ 6 + (p 0 - p 3) ^ 6 +
           (p 1 + p 2) ^ 6 + (p 1 - p 2) ^ 6 +
           (p 1 + p 3) ^ 6 + (p 1 - p 3) ^ 6 +
           (p 2 + p 3) ^ 6 + (p 2 - p 3) ^ 6) := by
    intro p
    have hPair : ∀ x y : ℝ,
        (x + y) ^ 6 + (x - y) ^ 6 + (-x + y) ^ 6 + (-x - y) ^ 6 =
        2 * ((x + y) ^ 6 + (x - y) ^ 6) := by
      intro x y
      rw [show -x + y = -(x - y) by ring, show -x - y = -(x + y) by ring, hNeg6, hNeg6]
      ring
    simp [polyS6D4, Fin.sum_univ_four]
    rw [hPair, hPair, hPair, hPair, hPair, hPair]
    linarith
  have hS6 : ∀ M ∈ ([swapMat4 0 1, swapMat4 1 2, swapMat4 2 3, flipMat4 0,
      wf4ReflectionMat, wf4HadamardMat] : List (Matrix (Fin 4) (Fin 4) ℝ)),
      actMat4 M polyS6D4 = polyS6D4 := by
    intro M hM
    simp only [List.mem_cons, List.not_mem_nil, or_false] at hM
    rcases hM with rfl | rfl | rfl | rfl | rfl | rfl
    · apply MvPolynomial.funext; intro p
      rw [eval_actMat4, swapMat4_mulVec, hS6Roots, hS6Roots]
      simp only [Equiv.swap_apply_def, Fin.isValue, Fin.reduceEq, ↓reduceIte]
      rw [show p 1 + p 0 = p 0 + p 1 by ring, show p 1 - p 0 = -(p 0 - p 1) by ring, hNeg6]
      linarith
    · apply MvPolynomial.funext; intro p
      rw [eval_actMat4, swapMat4_mulVec, hS6Roots, hS6Roots]
      simp only [Equiv.swap_apply_def, Fin.isValue, Fin.reduceEq, ↓reduceIte]
      rw [show p 2 + p 1 = p 1 + p 2 by ring, show p 2 - p 1 = -(p 1 - p 2) by ring, hNeg6]
      linarith
    · apply MvPolynomial.funext; intro p
      rw [eval_actMat4, swapMat4_mulVec, hS6Roots, hS6Roots]
      simp only [Equiv.swap_apply_def, Fin.isValue, Fin.reduceEq, ↓reduceIte]
      rw [show p 3 + p 2 = p 2 + p 3 by ring, show p 3 - p 2 = -(p 2 - p 3) by ring, hNeg6]
      linarith
    · apply MvPolynomial.funext; intro p
      rw [eval_actMat4, hS6Roots, hS6Roots]
      have hf : flipMat4 0 *ᵥ p = ![-p 0, p 1, p 2, p 3] := by
        funext i; fin_cases i <;> simp [flipMat4, Matrix.mulVec, dotProduct]
      rw [hf]
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
        Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons]
      rw [show -p 0 + p 1 = -(p 0 - p 1) by ring, show -p 0 - p 1 = -(p 0 + p 1) by ring,
          show -p 0 + p 2 = -(p 0 - p 2) by ring, show -p 0 - p 2 = -(p 0 + p 2) by ring,
          show -p 0 + p 3 = -(p 0 - p 3) by ring, show -p 0 - p 3 = -(p 0 + p 3) by ring]
      simp only [hNeg6]
      linarith
    · apply MvPolynomial.funext; intro p
      rw [eval_actMat4, wf4ReflectionMat_mulVec, hS6Roots, hS6Roots]
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
        Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons]
      rw [show (p 0 - p 1 - p 2 - p 3) / 2 + (-p 0 + p 1 - p 2 - p 3) / 2 = -(p 2 + p 3) by ring,
          show (p 0 - p 1 - p 2 - p 3) / 2 - (-p 0 + p 1 - p 2 - p 3) / 2 = p 0 - p 1 by ring,
          show (p 0 - p 1 - p 2 - p 3) / 2 + (-p 0 - p 1 + p 2 - p 3) / 2 = -(p 1 + p 3) by ring,
          show (p 0 - p 1 - p 2 - p 3) / 2 - (-p 0 - p 1 + p 2 - p 3) / 2 = p 0 - p 2 by ring,
          show (p 0 - p 1 - p 2 - p 3) / 2 + (-p 0 - p 1 - p 2 + p 3) / 2 = -(p 1 + p 2) by ring,
          show (p 0 - p 1 - p 2 - p 3) / 2 - (-p 0 - p 1 - p 2 + p 3) / 2 = p 0 - p 3 by ring,
          show (-p 0 + p 1 - p 2 - p 3) / 2 + (-p 0 - p 1 + p 2 - p 3) / 2 = -(p 0 + p 3) by ring,
          show (-p 0 + p 1 - p 2 - p 3) / 2 - (-p 0 - p 1 + p 2 - p 3) / 2 = p 1 - p 2 by ring,
          show (-p 0 + p 1 - p 2 - p 3) / 2 + (-p 0 - p 1 - p 2 + p 3) / 2 = -(p 0 + p 2) by ring,
          show (-p 0 + p 1 - p 2 - p 3) / 2 - (-p 0 - p 1 - p 2 + p 3) / 2 = p 1 - p 3 by ring,
          show (-p 0 - p 1 + p 2 - p 3) / 2 + (-p 0 - p 1 - p 2 + p 3) / 2 = -(p 0 + p 1) by ring,
          show (-p 0 - p 1 + p 2 - p 3) / 2 - (-p 0 - p 1 - p 2 + p 3) / 2 = p 2 - p 3 by ring]
      simp only [hNeg6]
      linarith
    · apply MvPolynomial.funext; intro p
      rw [eval_actMat4, wf4HadamardMat_mulVec, hS6Roots, hS6Roots]
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
        Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons]
      rw [show (p 0 + p 1 + p 2 + p 3) / 2 + (p 0 - p 1 + p 2 - p 3) / 2 = p 0 + p 2 by ring,
          show (p 0 + p 1 + p 2 + p 3) / 2 - (p 0 - p 1 + p 2 - p 3) / 2 = p 1 + p 3 by ring,
          show (p 0 + p 1 + p 2 + p 3) / 2 + (p 0 + p 1 - p 2 - p 3) / 2 = p 0 + p 1 by ring,
          show (p 0 + p 1 + p 2 + p 3) / 2 - (p 0 + p 1 - p 2 - p 3) / 2 = p 2 + p 3 by ring,
          show (p 0 + p 1 + p 2 + p 3) / 2 + (p 0 - p 1 - p 2 + p 3) / 2 = p 0 + p 3 by ring,
          show (p 0 + p 1 + p 2 + p 3) / 2 - (p 0 - p 1 - p 2 + p 3) / 2 = p 1 + p 2 by ring,
          show (p 0 - p 1 + p 2 - p 3) / 2 + (p 0 + p 1 - p 2 - p 3) / 2 = p 0 - p 3 by ring,
          show (p 0 - p 1 + p 2 - p 3) / 2 - (p 0 + p 1 - p 2 - p 3) / 2 = -(p 1 - p 2) by ring,
          show (p 0 - p 1 + p 2 - p 3) / 2 + (p 0 - p 1 - p 2 + p 3) / 2 = p 0 - p 1 by ring,
          show (p 0 - p 1 + p 2 - p 3) / 2 - (p 0 - p 1 - p 2 + p 3) / 2 = p 2 - p 3 by ring,
          show (p 0 + p 1 - p 2 - p 3) / 2 + (p 0 - p 1 - p 2 + p 3) / 2 = p 0 - p 2 by ring,
          show (p 0 + p 1 - p 2 - p 3) / 2 - (p 0 - p 1 - p 2 + p 3) / 2 = p 1 - p 3 by ring]
      simp only [hNeg6]
      linarith
  have h01 := hI2 (swapMat4 0 1) (by simp)
  have h12 := hI2 (swapMat4 1 2) (by simp)
  have h23 := hI2 (swapMat4 2 3) (by simp)
  have hf0 := hI2 (flipMat4 0) (by simp)
  have hsr := hI2 wf4ReflectionMat (by simp)
  have hh4 := hI2 wf4HadamardMat (by simp)
  refine ⟨⟨h01, h12, h23, hf0, hsr⟩,
    ⟨(hPow _ h01).1, (hPow _ h12).1, (hPow _ h23).1, (hPow _ hf0).1, (hPow _ hsr).1⟩,
    ⟨(hPow _ h01).2, (hPow _ h12).2, (hPow _ h23).2, (hPow _ hf0).2, (hPow _ hsr).2⟩,
    ⟨hS6 (swapMat4 0 1) (by simp), hS6 (swapMat4 1 2) (by simp), hS6 (swapMat4 2 3) (by simp),
     hS6 (flipMat4 0) (by simp), hS6 wf4ReflectionMat (by simp)⟩,
    hh4, (hPow _ hh4).1, (hPow _ hh4).2, hS6 wf4HadamardMat (by simp)⟩

private theorem wf4_sym2_rigidity {P : MvPolynomial (Fin 4) ℝ}
    (hHom : P.IsHomogeneous 2) (hInv : IsWF4Invariant P) :
    ∃ c : ℝ, P = MvPolynomial.C c * polyI2 := by
  have ⟨h01, h12, h23, hf0, _⟩ := hInv
  have hf1 : actMat4 (flipMat4 1) P = P := by
    rw [← flipMat4_conj_swapMat4 0 1]; exact inv_of_conj h01 hf0
  have ⟨c0, c1, hP⟩ := oh_sym2_span hHom h12 h23 hf1
  have hEq : MvPolynomial.eval ![1, 0, 0, 0] (actMat4 (swapMat4 0 1) P) =
      MvPolynomial.eval ![1, 0, 0, 0] P := by rw [h01]
  rw [eval_actMat4, swapMat4_mulVec, hP] at hEq
  simp [polyP0Sq, polyRSq, Equiv.swap_apply_def] at hEq
  refine ⟨c0, ?_⟩
  apply MvPolynomial.funext
  intro p
  rw [hP]
  simp [polyP0Sq, polyRSq, polyI2]
  linear_combination (p 1 ^ 2 + p 2 ^ 2 + p 3 ^ 2) * hEq

private theorem wf4_sym4_rigidity {P : MvPolynomial (Fin 4) ℝ}
    (hHom : P.IsHomogeneous 4) (hInv : IsWF4Invariant P) :
    ∃ c : ℝ, P = MvPolynomial.C c * polyI2 ^ 2 := by
  have ⟨h01, h12, h23, hf0, hsr⟩ := hInv
  have hf1 : actMat4 (flipMat4 1) P = P := by
    rw [← flipMat4_conj_swapMat4 0 1]; exact inv_of_conj h01 hf0
  have ⟨c0, c1, c2, c3, hP⟩ := oh_sym4_span hHom h12 h23 hf1
  have hEvalAt : ∀ M, actMat4 M P = P → ∀ q : Fin 4 → ℝ,
      MvPolynomial.eval (M.mulVec q) P = MvPolynomial.eval q P := by
    intro M hM q
    rw [← eval_actMat4, hM]
  have e1 := hEvalAt _ h01 ![1, 0, 0, 0]
  have e2 := hEvalAt _ h01 ![1, 1, 0, 0]
  have e3 := hEvalAt _ h01 ![1, 0, 1, 0]
  have e4 := hEvalAt _ hsr ![1, 0, 0, 0]
  rw [swapMat4_mulVec, hP] at e1 e2 e3
  rw [wf4ReflectionMat_mulVec, hP] at e4
  simp [polyP0Sq, polyRSq, polySpace4, Equiv.swap_apply_def] at e1 e2 e3 e4
  have hc1 : c1 = 2 * c0 := by linarith
  have hc2 : c2 = c0 := by linarith
  have hc3 : c3 = 0 := by linarith
  refine ⟨c0, ?_⟩
  apply MvPolynomial.funext
  intro p
  rw [hP, hc1, hc2, hc3]
  simp [polyP0Sq, polyRSq, polySpace4, polyI2]
  ring

private theorem wf4_sym6_exact_dim2 {P : MvPolynomial (Fin 4) ℝ}
    (hHom : P.IsHomogeneous 6) (hInv : IsWF4Invariant P) :
    ∃ u v : ℝ, P = MvPolynomial.C u * polyI2 ^ 3 + MvPolynomial.C v * polyS6D4 := by
  have ⟨h01, h12, h23, hf0, hsr⟩ := hInv
  have hf1 : actMat4 (flipMat4 1) P = P := by
    rw [← flipMat4_conj_swapMat4 0 1]; exact inv_of_conj h01 hf0
  have ⟨c0, c1, c2, c3, c4, c5, c6, hP⟩ := oh_sym6_span hHom h12 h23 hf1
  have hEvalAt : ∀ M, actMat4 M P = P → ∀ q : Fin 4 → ℝ,
      MvPolynomial.eval (M.mulVec q) P = MvPolynomial.eval q P := by
    intro M hM q
    rw [← eval_actMat4, hM]
  have e1 := hEvalAt _ h01 ![1, 0, 0, 0]
  have e2 := hEvalAt _ h01 ![1, 0, 1, 0]
  have e3 := hEvalAt _ h01 ![2, 0, 1, 0]
  have e4 := hEvalAt _ h01 ![1, 0, 1, 1]
  have e5 := hEvalAt _ h01 ![1, 1, 1, 0]
  have e6 := hEvalAt _ hsr ![1, 0, 0, 0]
  rw [swapMat4_mulVec, hP] at e1 e2 e3 e4 e5
  rw [wf4ReflectionMat_mulVec, hP] at e6
  simp [polyP0Sq, polyRSq, polySpace4, polySpace6, Equiv.swap_apply_def] at e1 e2 e3 e4 e5 e6
  refine ⟨c4, c3 / 60, ?_⟩
  have hS6Eval : ∀ p : Fin 4 → ℝ,
      MvPolynomial.eval p polyS6D4 =
      12 * (p 0 ^ 6 + p 1 ^ 6 + p 2 ^ 6 + p 3 ^ 6) +
      60 * (p 0 ^ 4 * p 1 ^ 2 + p 0 ^ 4 * p 2 ^ 2 + p 0 ^ 4 * p 3 ^ 2 +
            p 1 ^ 4 * p 0 ^ 2 + p 1 ^ 4 * p 2 ^ 2 + p 1 ^ 4 * p 3 ^ 2 +
            p 2 ^ 4 * p 0 ^ 2 + p 2 ^ 4 * p 1 ^ 2 + p 2 ^ 4 * p 3 ^ 2 +
            p 3 ^ 4 * p 0 ^ 2 + p 3 ^ 4 * p 1 ^ 2 + p 3 ^ 4 * p 2 ^ 2) := by
    intro p; simp [polyS6D4, Fin.sum_univ_four]; ring
  have hc0 : c0 = c4 + c3 / 5 := by linarith
  have hc1 : c1 = 3 * c4 + c3 := by linarith
  have hc2 : c2 = 3 * c4 := by linarith
  have hc5 : c5 = c3 := by linarith
  have hc6 : c6 = -(4 / 5 : ℝ) * c3 := by linarith
  apply MvPolynomial.funext
  intro p
  rw [hP]
  simp only [map_add, map_mul, map_pow, MvPolynomial.eval_C, hS6Eval]
  rw [hc0, hc1, hc2, hc5, hc6]
  simp [polyP0Sq, polyRSq, polySpace4, polySpace6, polyI2]
  ring

private theorem wf4_sym6_basis_lin_indep :
    ∀ u v : ℝ, MvPolynomial.C u * polyI2 ^ 3 + MvPolynomial.C v * polyS6D4 = 0 → u = 0 ∧ v = 0 := by
  intro u v h
  have hEval : ∀ p : Fin 4 → ℝ,
      u * (p 0 ^ 2 + p 1 ^ 2 + p 2 ^ 2 + p 3 ^ 2) ^ 3 +
      v * (12 * (p 0 ^ 6 + p 1 ^ 6 + p 2 ^ 6 + p 3 ^ 6) +
           60 * (p 0 ^ 4 * p 1 ^ 2 + p 0 ^ 4 * p 2 ^ 2 + p 0 ^ 4 * p 3 ^ 2 +
                 p 1 ^ 4 * p 0 ^ 2 + p 1 ^ 4 * p 2 ^ 2 + p 1 ^ 4 * p 3 ^ 2 +
                 p 2 ^ 4 * p 0 ^ 2 + p 2 ^ 4 * p 1 ^ 2 + p 2 ^ 4 * p 3 ^ 2 +
                 p 3 ^ 4 * p 0 ^ 2 + p 3 ^ 4 * p 1 ^ 2 + p 3 ^ 4 * p 2 ^ 2)) = 0 := by
    intro p
    have hp := congrArg (MvPolynomial.eval p) h
    simp only [map_add, map_mul, map_pow, map_zero, MvPolynomial.eval_C] at hp
    have hS6 : MvPolynomial.eval p polyS6D4 =
        12 * (p 0 ^ 6 + p 1 ^ 6 + p 2 ^ 6 + p 3 ^ 6) +
        60 * (p 0 ^ 4 * p 1 ^ 2 + p 0 ^ 4 * p 2 ^ 2 + p 0 ^ 4 * p 3 ^ 2 +
              p 1 ^ 4 * p 0 ^ 2 + p 1 ^ 4 * p 2 ^ 2 + p 1 ^ 4 * p 3 ^ 2 +
              p 2 ^ 4 * p 0 ^ 2 + p 2 ^ 4 * p 1 ^ 2 + p 2 ^ 4 * p 3 ^ 2 +
              p 3 ^ 4 * p 0 ^ 2 + p 3 ^ 4 * p 1 ^ 2 + p 3 ^ 4 * p 2 ^ 2) := by
      simp [polyS6D4, Fin.sum_univ_four]; ring
    rw [hS6] at hp
    simpa [polyI2] using hp
  have e1 := hEval ![1, 0, 0, 0]
  have e2 := hEval ![1, 1, 1, 0]
  norm_num at e1 e2
  constructor <;> linarith

private theorem o31_real_preserves_polyQMink (M : Matrix (Fin 4) (Fin 4) ℝ)
    (hLor : Mᵀ * eta4Mat * M = eta4Mat) :
    actMat4 M polyQMink = polyQMink ∧
    actMat4 M (polyQMink ^ 2) = polyQMink ^ 2 ∧
    actMat4 M (polyQMink ^ 3) = polyQMink ^ 3 := by
  have hQuad : ∀ p : Fin 4 → ℝ, MvPolynomial.eval p polyQMink = dotProduct p (eta4Mat.mulVec p) := by
    intro p
    simp [polyQMink, eta4Mat, dotProduct, Matrix.mulVec, Fin.sum_univ_four]
    ring
  have hQ : actMat4 M polyQMink = polyQMink := by
    apply MvPolynomial.funext
    intro p
    rw [eval_actMat4, hQuad, hQuad]
    calc
      dotProduct (M.mulVec p) (eta4Mat.mulVec (M.mulVec p))
          = dotProduct (M.mulVec p) ((eta4Mat * M).mulVec p) := by rw [Matrix.mulVec_mulVec]
      _ = dotProduct ((eta4Mat * M).mulVec p) (M.mulVec p) := dotProduct_comm _ _
      _ = dotProduct (((eta4Mat * M).mulVec p) ᵥ* M) p := Matrix.dotProduct_mulVec _ M p
      _ = dotProduct (Mᵀ.mulVec ((eta4Mat * M).mulVec p)) p := by rw [← Matrix.mulVec_transpose]
      _ = dotProduct p ((Mᵀ * eta4Mat * M).mulVec p) := by
            rw [Matrix.mulVec_mulVec, ← Matrix.mul_assoc, dotProduct_comm]
      _ = dotProduct p (eta4Mat.mulVec p) := by rw [hLor]
  refine ⟨hQ, ?_, ?_⟩
  · unfold actMat4 at hQ ⊢; rw [map_pow, hQ]
  · unfold actMat4 at hQ ⊢; rw [map_pow, hQ]

private theorem o31z_even_m00_witness_in_so31 :
    o31zEvenM00Witnessᵀ * eta4Mat * o31zEvenM00Witness = eta4Mat ∧
    o31zEvenM00Witness.det = 1 ∧
    o31zEvenM00Witness 0 0 = 2 := by
  refine ⟨?_, ?_, by simp [o31zEvenM00Witness]⟩
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [o31zEvenM00Witness, eta4Mat, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
  · rw [Matrix.det_succ_row_zero]
    simp [Fin.sum_univ_four, Matrix.det_fin_three, Fin.succAbove, o31zEvenM00Witness]
    norm_num

private theorem o31z_basis_invariance :
    IsO31ZInvariant polyQMink ∧
    IsO31ZInvariant (polyQMink ^ 2) ∧
    IsO31ZInvariant (polyQMink ^ 3) ∧
    actMat4 boost111Mat polyQMink = polyQMink ∧
    actMat4 boost111Mat (polyQMink ^ 2) = polyQMink ^ 2 ∧
    actMat4 boost111Mat (polyQMink ^ 3) = polyQMink ^ 3 := by
  have hQ : ∀ M ∈ ([swapMat4 1 2, swapMat4 2 3, flipMat4 1,
      boostXyMat, boostYzMat, boostZxMat, boost111Mat] : List (Matrix (Fin 4) (Fin 4) ℝ)),
      actMat4 M polyQMink = polyQMink := by
    intro M hM
    simp only [List.mem_cons, List.not_mem_nil, or_false] at hM
    rcases hM with rfl | rfl | rfl | rfl | rfl | rfl | rfl
    · apply MvPolynomial.funext; intro p
      rw [eval_actMat4, swapMat4_mulVec]; simp [polyQMink, Equiv.swap_apply_def]; ring
    · apply MvPolynomial.funext; intro p
      rw [eval_actMat4, swapMat4_mulVec]; simp [polyQMink, Equiv.swap_apply_def]; ring
    · apply MvPolynomial.funext; intro p
      simp [eval_actMat4, polyQMink, flipMat4, Matrix.mulVec, dotProduct]
    · apply MvPolynomial.funext; intro p
      rw [eval_actMat4, boostXyMat_mulVec]; simp [polyQMink]; ring
    · apply MvPolynomial.funext; intro p
      simp [eval_actMat4, polyQMink, boostYzMat, dotProduct, Fin.sum_univ_four]; ring
    · apply MvPolynomial.funext; intro p
      simp [eval_actMat4, polyQMink, boostZxMat, dotProduct, Fin.sum_univ_four]; ring
    · apply MvPolynomial.funext; intro p
      simp [eval_actMat4, polyQMink, boost111Mat, dotProduct, Fin.sum_univ_four]; ring
  have hPow : ∀ M, actMat4 M polyQMink = polyQMink →
      actMat4 M (polyQMink ^ 2) = polyQMink ^ 2 ∧ actMat4 M (polyQMink ^ 3) = polyQMink ^ 3 := by
    intro M h
    constructor
    · unfold actMat4 at h ⊢; rw [map_pow, h]
    · unfold actMat4 at h ⊢; rw [map_pow, h]
  have h12 := hQ (swapMat4 1 2) (by simp)
  have h23 := hQ (swapMat4 2 3) (by simp)
  have hf1 := hQ (flipMat4 1) (by simp)
  have hxy := hQ boostXyMat (by simp)
  have hyz := hQ boostYzMat (by simp)
  have hzx := hQ boostZxMat (by simp)
  have h111 := hQ boost111Mat (by simp)
  refine ⟨⟨h12, h23, hf1, hxy, hyz, hzx⟩,
    ⟨(hPow _ h12).1, (hPow _ h23).1, (hPow _ hf1).1, (hPow _ hxy).1, (hPow _ hyz).1, (hPow _ hzx).1⟩,
    ⟨(hPow _ h12).2, (hPow _ h23).2, (hPow _ hf1).2, (hPow _ hxy).2, (hPow _ hyz).2, (hPow _ hzx).2⟩,
    h111, (hPow _ h111).1, (hPow _ h111).2⟩

private theorem o31z_sym2_rigidity {P : MvPolynomial (Fin 4) ℝ}
    (hHom : P.IsHomogeneous 2) (hInv : IsO31ZInvariant P) :
    ∃ c : ℝ, P = MvPolynomial.C c * polyQMink := by
  have ⟨h12, h23, hf1, hxy, _, _⟩ := hInv
  have ⟨c0, c1, hP⟩ := oh_sym2_span hHom h12 h23 hf1
  have e1 : MvPolynomial.eval (boostXyMat.mulVec ![1, 0, 0, 0]) P =
      MvPolynomial.eval ![1, 0, 0, 0] P := by rw [← eval_actMat4, hxy]
  rw [boostXyMat_mulVec, hP] at e1
  simp [polyP0Sq, polyRSq] at e1
  refine ⟨c1, ?_⟩
  have hc0 : c0 = -c1 := by linarith
  apply MvPolynomial.funext
  intro p
  rw [hP, hc0]
  simp [polyP0Sq, polyRSq, polyQMink]
  ring

private theorem o31z_sym4_rigidity {P : MvPolynomial (Fin 4) ℝ}
    (hHom : P.IsHomogeneous 4) (hInv : IsO31ZInvariant P) :
    ∃ c : ℝ, P = MvPolynomial.C c * polyQMink ^ 2 := by
  have ⟨h12, h23, hf1, hxy, _, _⟩ := hInv
  have ⟨c0, c1, c2, c3, hP⟩ := oh_sym4_span hHom h12 h23 hf1
  have hEvalAt : ∀ q : Fin 4 → ℝ,
      MvPolynomial.eval (boostXyMat.mulVec q) P = MvPolynomial.eval q P := by
    intro q; rw [← eval_actMat4, hxy]
  have e1 := hEvalAt ![1, 0, 0, 0]
  have e2 := hEvalAt ![0, 1, 0, 0]
  have e3 := hEvalAt ![0, 1, 1, 0]
  rw [boostXyMat_mulVec, hP] at e1 e2 e3
  simp [polyP0Sq, polyRSq, polySpace4] at e1 e2 e3
  have hc1 : c1 = -2 * c0 := by linarith
  have hc2 : c2 = c0 := by linarith
  have hc3 : c3 = 0 := by linarith
  refine ⟨c0, ?_⟩
  apply MvPolynomial.funext
  intro p
  rw [hP, hc1, hc2, hc3]
  simp [polyP0Sq, polyRSq, polySpace4, polyQMink]
  ring

private theorem o31z_sym6_rigidity {P : MvPolynomial (Fin 4) ℝ}
    (hHom : P.IsHomogeneous 6) (hInv : IsO31ZInvariant P) :
    ∃ c : ℝ, P = MvPolynomial.C c * polyQMink ^ 3 := by
  have ⟨h12, h23, hf1, hxy, _, _⟩ := hInv
  have ⟨c0, c1, c2, c3, c4, c5, c6, hP⟩ := oh_sym6_span hHom h12 h23 hf1
  have hEvalAt : ∀ q : Fin 4 → ℝ,
      MvPolynomial.eval (boostXyMat.mulVec q) P = MvPolynomial.eval q P := by
    intro q; rw [← eval_actMat4, hxy]
  have e1 := hEvalAt ![1, 0, 0, 0]
  have e2 := hEvalAt ![0, 1, 0, 0]
  have e3 := hEvalAt ![0, 1, 1, 0]
  have e4 := hEvalAt ![1, 0, 0, 1]
  have e5 := hEvalAt ![0, 1, 0, 1]
  have e6 := hEvalAt ![0, 1, 1, 1]
  have e7 := hEvalAt ![1, 0, 0, 2]
  have e8 := hEvalAt ![0, 1, 0, 2]
  rw [boostXyMat_mulVec, hP] at e1 e2 e3 e4 e5 e6 e7 e8
  simp [polyP0Sq, polyRSq, polySpace4, polySpace6] at e1 e2 e3 e4 e5 e6 e7 e8
  have hc1 : c1 = -3 * c0 := by linarith
  have hc2 : c2 = 3 * c0 := by linarith
  have hc3 : c3 = 0 := by linarith
  have hc4 : c4 = -c0 := by linarith
  have hc5 : c5 = 0 := by linarith
  have hc6 : c6 = 0 := by linarith
  refine ⟨-c0, ?_⟩
  apply MvPolynomial.funext
  intro p
  rw [hP, hc1, hc2, hc3, hc4, hc5, hc6]
  simp [polyP0Sq, polyRSq, polySpace4, polySpace6, polyQMink]
  ring

private theorem oh_zt_invariants_and_independence :
    (IsOhZtInvariant polyP0Sq ∧ IsOhZtInvariant polyRSq ∧
      (∀ a b : ℝ, MvPolynomial.C a * polyP0Sq + MvPolynomial.C b * polyRSq = 0 → a = 0 ∧ b = 0)) ∧
    (IsOhZtInvariant (polyP0Sq ^ 2) ∧ IsOhZtInvariant (polyP0Sq * polyRSq) ∧
      IsOhZtInvariant (polyRSq ^ 2) ∧ IsOhZtInvariant polySpace4 ∧
      (∀ a b c d : ℝ,
        MvPolynomial.C a * polyP0Sq ^ 2 + MvPolynomial.C b * (polyP0Sq * polyRSq) +
        MvPolynomial.C c * polyRSq ^ 2 + MvPolynomial.C d * polySpace4 = 0 →
        a = 0 ∧ b = 0 ∧ c = 0 ∧ d = 0)) ∧
    (IsOhZtInvariant (polyP0Sq ^ 3) ∧ IsOhZtInvariant (polyP0Sq ^ 2 * polyRSq) ∧
      IsOhZtInvariant (polyP0Sq * polyRSq ^ 2) ∧ IsOhZtInvariant (polyP0Sq * polySpace4) ∧
      IsOhZtInvariant (polyRSq ^ 3) ∧ IsOhZtInvariant (polyRSq * polySpace4) ∧
      IsOhZtInvariant polySpace6 ∧
      (∀ c0 c1 c2 c3 c4 c5 c6 : ℝ,
        MvPolynomial.C c0 * polyP0Sq ^ 3 + MvPolynomial.C c1 * (polyP0Sq ^ 2 * polyRSq) +
        MvPolynomial.C c2 * (polyP0Sq * polyRSq ^ 2) + MvPolynomial.C c3 * (polyP0Sq * polySpace4) +
        MvPolynomial.C c4 * polyRSq ^ 3 + MvPolynomial.C c5 * (polyRSq * polySpace4) +
        MvPolynomial.C c6 * polySpace6 = 0 →
        c0 = 0 ∧ c1 = 0 ∧ c2 = 0 ∧ c3 = 0 ∧ c4 = 0 ∧ c5 = 0 ∧ c6 = 0)) := by
  have hP0 : IsOhZtInvariant polyP0Sq := by
    refine ⟨?_, ?_, ?_, ?_⟩
    · apply MvPolynomial.funext; intro p
      rw [eval_actMat4, swapMat4_mulVec]; simp [polyP0Sq, Equiv.swap_apply_def]
    · apply MvPolynomial.funext; intro p
      rw [eval_actMat4, swapMat4_mulVec]; simp [polyP0Sq, Equiv.swap_apply_def]
    · apply MvPolynomial.funext; intro p
      simp [eval_actMat4, polyP0Sq, flipMat4, Matrix.mulVec, dotProduct]
    · apply MvPolynomial.funext; intro p
      simp [eval_actMat4, polyP0Sq, flipMat4, Matrix.mulVec, dotProduct]
  have hR : IsOhZtInvariant polyRSq := by
    refine ⟨?_, ?_, ?_, ?_⟩
    · apply MvPolynomial.funext; intro p
      rw [eval_actMat4, swapMat4_mulVec]; simp [polyRSq, Equiv.swap_apply_def]; ring
    · apply MvPolynomial.funext; intro p
      rw [eval_actMat4, swapMat4_mulVec]; simp [polyRSq, Equiv.swap_apply_def]; ring
    · apply MvPolynomial.funext; intro p
      simp [eval_actMat4, polyRSq, flipMat4, Matrix.mulVec, dotProduct]
    · apply MvPolynomial.funext; intro p
      simp [eval_actMat4, polyRSq, flipMat4, Matrix.mulVec, dotProduct]
  have hS4 : IsOhZtInvariant polySpace4 := by
    refine ⟨?_, ?_, ?_, ?_⟩
    · apply MvPolynomial.funext; intro p
      rw [eval_actMat4, swapMat4_mulVec]; simp [polySpace4, Equiv.swap_apply_def]; ring
    · apply MvPolynomial.funext; intro p
      rw [eval_actMat4, swapMat4_mulVec]; simp [polySpace4, Equiv.swap_apply_def]; ring
    · apply MvPolynomial.funext; intro p
      simp [eval_actMat4, polySpace4, flipMat4, Matrix.mulVec, dotProduct]; ring
    · apply MvPolynomial.funext; intro p
      simp [eval_actMat4, polySpace4, flipMat4, Matrix.mulVec, dotProduct]
  have hS6 : IsOhZtInvariant polySpace6 := by
    refine ⟨?_, ?_, ?_, ?_⟩
    · apply MvPolynomial.funext; intro p
      rw [eval_actMat4, swapMat4_mulVec]; simp [polySpace6, Equiv.swap_apply_def]; ring
    · apply MvPolynomial.funext; intro p
      rw [eval_actMat4, swapMat4_mulVec]; simp [polySpace6, Equiv.swap_apply_def]; ring
    · apply MvPolynomial.funext; intro p
      simp [eval_actMat4, polySpace6, flipMat4, Matrix.mulVec, dotProduct]; ring
    · apply MvPolynomial.funext; intro p
      simp [eval_actMat4, polySpace6, flipMat4, Matrix.mulVec, dotProduct]
  have hMulOh : ∀ P Q, IsOhZtInvariant P → IsOhZtInvariant Q → IsOhZtInvariant (P * Q) := by
    intro P Q ⟨h1, h2, h3, h4⟩ ⟨g1, g2, g3, g4⟩
    refine ⟨?_, ?_, ?_, ?_⟩ <;>
    · unfold actMat4 at *; rw [map_mul]; simp_all
  have hSqOh : ∀ P, IsOhZtInvariant P → IsOhZtInvariant (P ^ 2) := by
    intro P hP; rw [sq]; exact hMulOh P P hP hP
  have hCuOh : ∀ P, IsOhZtInvariant P → IsOhZtInvariant (P ^ 3) := by
    intro P hP
    rw [show P ^ 3 = P ^ 2 * P by ring]
    exact hMulOh (P ^ 2) P (hSqOh P hP) hP
  have hInd2 : ∀ a b : ℝ,
      MvPolynomial.C a * polyP0Sq + MvPolynomial.C b * polyRSq = 0 → a = 0 ∧ b = 0 := by
    intro a b h
    have e1 := congrArg (MvPolynomial.eval ![1, 0, 0, 0]) h
    have e2 := congrArg (MvPolynomial.eval ![0, 1, 0, 0]) h
    simp [polyP0Sq, polyRSq] at e1 e2
    exact ⟨e1, e2⟩
  have hInd4 : ∀ a b c d : ℝ,
      MvPolynomial.C a * polyP0Sq ^ 2 + MvPolynomial.C b * (polyP0Sq * polyRSq) +
      MvPolynomial.C c * polyRSq ^ 2 + MvPolynomial.C d * polySpace4 = 0 →
      a = 0 ∧ b = 0 ∧ c = 0 ∧ d = 0 := by
    intro a b c d h
    have e1 := congrArg (MvPolynomial.eval ![1, 0, 0, 0]) h
    have e2 := congrArg (MvPolynomial.eval ![1, 1, 0, 0]) h
    have e3 := congrArg (MvPolynomial.eval ![0, 1, 0, 0]) h
    have e4 := congrArg (MvPolynomial.eval ![0, 1, 1, 0]) h
    simp [polyP0Sq, polyRSq, polySpace4] at e1 e2 e3 e4
    refine ⟨by linarith, by linarith, by linarith, by linarith⟩
  have hInd6 : ∀ c0 c1 c2 c3 c4 c5 c6 : ℝ,
      MvPolynomial.C c0 * polyP0Sq ^ 3 + MvPolynomial.C c1 * (polyP0Sq ^ 2 * polyRSq) +
      MvPolynomial.C c2 * (polyP0Sq * polyRSq ^ 2) + MvPolynomial.C c3 * (polyP0Sq * polySpace4) +
      MvPolynomial.C c4 * polyRSq ^ 3 + MvPolynomial.C c5 * (polyRSq * polySpace4) +
      MvPolynomial.C c6 * polySpace6 = 0 →
      c0 = 0 ∧ c1 = 0 ∧ c2 = 0 ∧ c3 = 0 ∧ c4 = 0 ∧ c5 = 0 ∧ c6 = 0 := by
    intro c0 c1 c2 c3 c4 c5 c6 h
    have e1 := congrArg (MvPolynomial.eval ![1, 0, 0, 0]) h
    have e2 := congrArg (MvPolynomial.eval ![0, 1, 0, 0]) h
    have e3 := congrArg (MvPolynomial.eval ![0, 1, 1, 0]) h
    have e4 := congrArg (MvPolynomial.eval ![0, 1, 1, 1]) h
    have e5 := congrArg (MvPolynomial.eval ![1, 1, 0, 0]) h
    have e6 := congrArg (MvPolynomial.eval ![2, 1, 0, 0]) h
    have e7 := congrArg (MvPolynomial.eval ![1, 1, 1, 0]) h
    simp [polyP0Sq, polyRSq, polySpace4, polySpace6] at e1 e2 e3 e4 e5 e6 e7
    refine ⟨by linarith, by linarith, by linarith, by linarith,
      by linarith, by linarith, by linarith⟩
  exact ⟨⟨hP0, hR, hInd2⟩,
    ⟨hSqOh _ hP0, hMulOh _ _ hP0 hR, hSqOh _ hR, hS4, hInd4⟩,
    ⟨hCuOh _ hP0, hMulOh _ _ (hSqOh _ hP0) hR, hMulOh _ _ hP0 (hSqOh _ hR),
     hMulOh _ _ hP0 hS4, hCuOh _ hR, hMulOh _ _ hR hS4, hS6, hInd6⟩⟩

private theorem lorentzian_finite_time_shell_boost_escape :
    ∀ nCut : ℕ, 1 ≤ nCut →
      let v : Fin 4 → ℝ := ![(nCut : ℝ), (nCut : ℝ), 0, 0];
      let v' : Fin 4 → ℝ := boostXyMat.mulVec v;
      (-(v 0) ^ 2 + v 1 ^ 2 + v 2 ^ 2 + v 3 ^ 2 = 0) ∧
      (-(v' 0) ^ 2 + v' 1 ^ 2 + v' 2 ^ 2 + v' 3 ^ 2 = 0) ∧
      v' 0 = 5 * (nCut : ℝ) ∧
      (nCut : ℝ) < v' 0 := by
  intro nCut hn
  dsimp only
  have hv0 : (boostXyMat.mulVec ![(nCut : ℝ), (nCut : ℝ), 0, 0]) 0 = 5 * (nCut : ℝ) := by
    rw [boostXyMat_mulVec]; simp; ring
  have hv1 : (boostXyMat.mulVec ![(nCut : ℝ), (nCut : ℝ), 0, 0]) 1 = 4 * (nCut : ℝ) := by
    rw [boostXyMat_mulVec]; simp; ring
  have hv2 : (boostXyMat.mulVec ![(nCut : ℝ), (nCut : ℝ), 0, 0]) 2 = 3 * (nCut : ℝ) := by
    rw [boostXyMat_mulVec]; simp; ring
  have hv3 : (boostXyMat.mulVec ![(nCut : ℝ), (nCut : ℝ), 0, 0]) 3 = 0 := by
    rw [boostXyMat_mulVec]; simp
  refine ⟨by simp, ?_, hv0, ?_⟩
  · rw [hv0, hv1, hv2, hv3]; ring
  · have hPos : (0 : ℝ) < (nCut : ℝ) := by exact_mod_cast (Nat.lt_of_lt_of_le Nat.zero_lt_one hn)
    linarith

private theorem log_mPl_over_me_bounds :
    (51 : ℝ) < Real.log (planckMassGeV / electronMassGeV) ∧
    Real.log (planckMassGeV / electronMassGeV) < 52 := by
  have hEgt : (27182818283 : ℝ) / 10 ^ 10 < Real.exp 1 := by
    have h := Real.exp_one_gt_d9
    linarith
  have hElt : Real.exp 1 < (27182818286 : ℝ) / 10 ^ 10 := by
    have h := Real.exp_one_lt_d9
    linarith
  have hRatioPos : 0 < planckMassGeV / electronMassGeV := by
    unfold planckMassGeV electronMassGeV; positivity
  have hLo : Real.exp 51 < planckMassGeV / electronMassGeV := by
    rw [show (51 : ℝ) = ((51 : ℕ) : ℝ) * 1 by norm_num, Real.exp_nat_mul]
    have hPow : Real.exp 1 ^ (51 : ℕ) < ((27183 : ℝ) / 10000) ^ (51 : ℕ) := by
      gcongr
      linarith
    have hNum : ((27183 : ℝ) / 10000) ^ (51 : ℕ) < planckMassGeV / electronMassGeV := by
      unfold planckMassGeV electronMassGeV
      norm_num
    linarith
  have hHi : planckMassGeV / electronMassGeV < Real.exp 52 := by
    rw [show (52 : ℝ) = ((52 : ℕ) : ℝ) * 1 by norm_num, Real.exp_nat_mul]
    have hPow : ((27182 : ℝ) / 10000) ^ (52 : ℕ) < Real.exp 1 ^ (52 : ℕ) := by
      gcongr
      linarith
    have hNum : planckMassGeV / electronMassGeV < ((27182 : ℝ) / 10000) ^ (52 : ℕ) := by
      unfold planckMassGeV electronMassGeV
      norm_num
    linarith
  constructor
  · rw [Real.lt_log_iff_exp_lt hRatioPos]; exact hLo
  · rw [Real.log_lt_iff_lt_exp hRatioPos]; exact hHi

private theorem chadha_nielsen_ode_and_bounds :
    (∀ alpha : ℝ, 0 < alpha →
      (∀ t : ℝ, HasDerivAt (fun s => chadhaNielsenConstAlphaDamping alpha s)
        (-(4 * alpha / (3 * Real.pi)) * chadhaNielsenConstAlphaDamping alpha t) t) ∧
      (∀ t1 t2 : ℝ, t1 < t2 →
        chadhaNielsenConstAlphaDamping alpha t2 < chadhaNielsenConstAlphaDamping alpha t1)) ∧
    (∀ b1 alpha t : ℝ, 0 < b1 → 0 < 1 - (2 * b1 * alpha / (3 * Real.pi)) * t →
      HasDerivAt (fun s => chadhaNielsenRunningDamping b1 alpha s)
        (-(4 * alpha / (3 * Real.pi)) / (1 - (2 * b1 * alpha / (3 * Real.pi)) * t) *
          chadhaNielsenRunningDamping b1 alpha t) t) ∧
    (∀ b1 alpha t : ℝ, 0 < b1 → 0 < 1 - (2 * b1 * alpha / (3 * Real.pi)) * t →
      HasDerivAt (fun s => chadhaNielsenElectronPhotonDamping b1 alpha s)
        (-((4 + 2 * b1) * alpha / (3 * Real.pi)) / (1 - (2 * b1 * alpha / (3 * Real.pi)) * t) *
          chadhaNielsenElectronPhotonDamping b1 alpha t) t) ∧
    (8 / 10 : ℝ) < chadhaNielsenConstAlphaDamping alphaQedLow
      (Real.log (planckMassGeV / electronMassGeV)) ∧
    (8 / 10 : ℝ) < chadhaNielsenRunningDamping 1 alphaQedLow
      (Real.log (planckMassGeV / electronMassGeV)) ∧
    (3 / 4 : ℝ) < chadhaNielsenRunningDamping 8 alphaQedLow
      (Real.log (planckMassGeV / electronMassGeV)) ∧
    (3 / 4 : ℝ) < chadhaNielsenElectronPhotonDamping 1 alphaQedLow
      (Real.log (planckMassGeV / electronMassGeV)) ∧
    (1 / 4 : ℝ) < chadhaNielsenElectronPhotonDamping 8 alphaQedLow
      (Real.log (planckMassGeV / electronMassGeV)) ∧
    wf4Dim8Suppression ((10 : ℝ) ^ 5) planckMassGeV < (10 : ℝ) ^ (-56 : ℤ) ∧
    wf4Dim8Suppression ((10 : ℝ) ^ 4) planckMassGeV < (10 : ℝ) ^ (-60 : ℤ) ∧
    wf4Dim8Suppression ((10 : ℝ) ^ 11) planckMassGeV < (10 : ℝ) ^ (-32 : ℤ) := by
  have hPiLo : (31415 : ℝ) / 10000 < Real.pi := by
    have := Real.pi_gt_d4; linarith
  have hPiPos : (0 : ℝ) < Real.pi := by linarith
  have hConstOde : ∀ alpha : ℝ, 0 < alpha →
      (∀ t : ℝ, HasDerivAt (fun s => chadhaNielsenConstAlphaDamping alpha s)
        (-(4 * alpha / (3 * Real.pi)) * chadhaNielsenConstAlphaDamping alpha t) t) ∧
      (∀ t1 t2 : ℝ, t1 < t2 →
        chadhaNielsenConstAlphaDamping alpha t2 < chadhaNielsenConstAlphaDamping alpha t1) := by
    intro alpha hAlpha
    constructor
    · intro t
      unfold chadhaNielsenConstAlphaDamping
      have hLin : HasDerivAt (fun s : ℝ => -(4 * alpha / (3 * Real.pi)) * s)
          (-(4 * alpha / (3 * Real.pi))) t := by
        simpa using (hasDerivAt_id t).const_mul (-(4 * alpha / (3 * Real.pi)))
      have hExp := hLin.exp
      convert hExp using 1
      ring
    · intro t1 t2 hLt
      unfold chadhaNielsenConstAlphaDamping
      apply Real.exp_lt_exp.mpr
      have hRatePos : 0 < 4 * alpha / (3 * Real.pi) := by positivity
      nlinarith
  have hRunOde : ∀ b1 alpha t : ℝ, 0 < b1 → 0 < 1 - (2 * b1 * alpha / (3 * Real.pi)) * t →
      HasDerivAt (fun s => chadhaNielsenRunningDamping b1 alpha s)
        (-(4 * alpha / (3 * Real.pi)) / (1 - (2 * b1 * alpha / (3 * Real.pi)) * t) *
          chadhaNielsenRunningDamping b1 alpha t) t := by
    intro b1 alpha t hb1 hDenPos
    unfold chadhaNielsenRunningDamping
    set u : ℝ → ℝ := fun s => 1 - (2 * b1 * alpha / (3 * Real.pi)) * s
    have hu : HasDerivAt u (-(2 * b1 * alpha / (3 * Real.pi))) t := by
      have h1 : HasDerivAt (fun s : ℝ => (2 * b1 * alpha / (3 * Real.pi)) * s)
          (2 * b1 * alpha / (3 * Real.pi)) t := by
        simpa using (hasDerivAt_id t).const_mul (2 * b1 * alpha / (3 * Real.pi))
      exact h1.const_sub 1
    have hPow := HasDerivAt.rpow_const hu (Or.inl (ne_of_gt hDenPos)) (p := 2 / b1)
    convert hPow using 1
    have hSub : u t ^ (2 / b1 - 1) = u t ^ (2 / b1) / u t := by
      rw [Real.rpow_sub hDenPos, Real.rpow_one]
    rw [hSub]
    have hb1Ne : b1 ≠ 0 := ne_of_gt hb1
    have huNe : u t ≠ 0 := ne_of_gt hDenPos
    have hPiNe : Real.pi ≠ 0 := ne_of_gt hPiPos
    dsimp only [u] at huNe ⊢
    field_simp
    ring
  have hEgOde : ∀ b1 alpha t : ℝ, 0 < b1 → 0 < 1 - (2 * b1 * alpha / (3 * Real.pi)) * t →
      HasDerivAt (fun s => chadhaNielsenElectronPhotonDamping b1 alpha s)
        (-((4 + 2 * b1) * alpha / (3 * Real.pi)) / (1 - (2 * b1 * alpha / (3 * Real.pi)) * t) *
          chadhaNielsenElectronPhotonDamping b1 alpha t) t := by
    intro b1 alpha t hb1 hDenPos
    unfold chadhaNielsenElectronPhotonDamping
    set u : ℝ → ℝ := fun s => 1 - (2 * b1 * alpha / (3 * Real.pi)) * s
    have hu : HasDerivAt u (-(2 * b1 * alpha / (3 * Real.pi))) t := by
      have h1 : HasDerivAt (fun s : ℝ => (2 * b1 * alpha / (3 * Real.pi)) * s)
          (2 * b1 * alpha / (3 * Real.pi)) t := by
        simpa using (hasDerivAt_id t).const_mul (2 * b1 * alpha / (3 * Real.pi))
      exact h1.const_sub 1
    have hPow := HasDerivAt.rpow_const hu (Or.inl (ne_of_gt hDenPos)) (p := 1 + 2 / b1)
    convert hPow using 1
    have hSub : u t ^ (1 + 2 / b1 - 1) = u t ^ (1 + 2 / b1) / u t := by
      rw [Real.rpow_sub hDenPos, Real.rpow_one]
    rw [hSub]
    have hb1Ne : b1 ≠ 0 := ne_of_gt hb1
    have huNe : u t ≠ 0 := ne_of_gt hDenPos
    have hPiNe : Real.pi ≠ 0 := ne_of_gt hPiPos
    dsimp only [u] at huNe ⊢
    field_simp
    ring
  have ⟨_, hLogHi⟩ := log_mPl_over_me_bounds
  have hLogPos : 0 < Real.log (planckMassGeV / electronMassGeV) := by
    linarith [log_mPl_over_me_bounds.1]
  -- Bound x = (2 * alphaQedLow / (3 * pi)) * log(M_Pl / m_e) < 81 / 1000
  have hXBound : (2 * alphaQedLow / (3 * Real.pi)) *
      Real.log (planckMassGeV / electronMassGeV) < (81 : ℝ) / 1000 := by
    have hA : alphaQedLow < (73 : ℝ) / 10000 := by unfold alphaQedLow; norm_num
    have hAPos : 0 < alphaQedLow := by unfold alphaQedLow; positivity
    have hCoeff : 2 * alphaQedLow / (3 * Real.pi) < (155 : ℝ) / 100000 := by
      rw [div_lt_iff₀ (by positivity : 0 < 3 * Real.pi)]
      nlinarith [hA, hPiLo]
    nlinarith [hCoeff, hLogHi, hLogPos]
  have hConstGt : (8 / 10 : ℝ) < chadhaNielsenConstAlphaDamping alphaQedLow
      (Real.log (planckMassGeV / electronMassGeV)) := by
    unfold chadhaNielsenConstAlphaDamping
    have h1 := Real.add_one_le_exp (-(4 * alphaQedLow / (3 * Real.pi)) *
      Real.log (planckMassGeV / electronMassGeV))
    have h4 : (4 * alphaQedLow / (3 * Real.pi)) * Real.log (planckMassGeV / electronMassGeV) =
        2 * ((2 * alphaQedLow / (3 * Real.pi)) * Real.log (planckMassGeV / electronMassGeV)) := by
      ring
    linarith [h1, h4, hXBound]
  have hQedRunGt : (8 / 10 : ℝ) < chadhaNielsenRunningDamping 1 alphaQedLow
      (Real.log (planckMassGeV / electronMassGeV)) := by
    unfold chadhaNielsenRunningDamping
    have hExp2 : (2 / (1 : ℝ)) = ((2 : ℕ) : ℝ) := by norm_num
    rw [hExp2, Real.rpow_natCast]
    have hBase : (919 : ℝ) / 1000 < 1 - (2 * 1 * alphaQedLow / (3 * Real.pi)) *
        Real.log (planckMassGeV / electronMassGeV) := by linarith [hXBound]
    nlinarith [hBase]
  have hBase8Lo : (352 : ℝ) / 1000 < 1 - (2 * 8 * alphaQedLow / (3 * Real.pi)) *
      Real.log (planckMassGeV / electronMassGeV) := by
    have h16 : (2 * 8 * alphaQedLow / (3 * Real.pi)) * Real.log (planckMassGeV / electronMassGeV) =
        8 * ((2 * alphaQedLow / (3 * Real.pi)) * Real.log (planckMassGeV / electronMassGeV)) := by
      ring
    linarith [h16, hXBound]
  have hBase8Pos : 0 < 1 - (2 * 8 * alphaQedLow / (3 * Real.pi)) *
      Real.log (planckMassGeV / electronMassGeV) := by linarith
  have hSmRunGt : (3 / 4 : ℝ) < chadhaNielsenRunningDamping 8 alphaQedLow
      (Real.log (planckMassGeV / electronMassGeV)) := by
    unfold chadhaNielsenRunningDamping
    have hRhsPow :
        ((1 - (2 * 8 * alphaQedLow / (3 * Real.pi)) *
          Real.log (planckMassGeV / electronMassGeV)) ^ ((2 : ℝ) / 8)) ^ (4 : ℕ) =
        1 - (2 * 8 * alphaQedLow / (3 * Real.pi)) *
          Real.log (planckMassGeV / electronMassGeV) := by
      rw [← Real.rpow_natCast, ← Real.rpow_mul (le_of_lt hBase8Pos)]
      norm_num
    have hPow4 : ((3 / 4 : ℝ)) ^ (4 : ℕ) <
        ((1 - (2 * 8 * alphaQedLow / (3 * Real.pi)) *
          Real.log (planckMassGeV / electronMassGeV)) ^ ((2 : ℝ) / 8)) ^ (4 : ℕ) := by
      rw [hRhsPow]
      norm_num
      linarith
    by_contra hLe
    push Not at hLe
    have hNonneg : 0 ≤ (1 - (2 * 8 * alphaQedLow / (3 * Real.pi)) *
        Real.log (planckMassGeV / electronMassGeV)) ^ ((2 : ℝ) / 8) :=
      Real.rpow_nonneg (le_of_lt hBase8Pos) _
    have hPowLe : ((1 - (2 * 8 * alphaQedLow / (3 * Real.pi)) *
        Real.log (planckMassGeV / electronMassGeV)) ^ ((2 : ℝ) / 8)) ^ (4 : ℕ) ≤
        ((3 / 4 : ℝ)) ^ (4 : ℕ) := by
      gcongr
    linarith
  have hQedEgGt : (3 / 4 : ℝ) < chadhaNielsenElectronPhotonDamping 1 alphaQedLow
      (Real.log (planckMassGeV / electronMassGeV)) := by
    unfold chadhaNielsenElectronPhotonDamping
    have hExp3 : (1 + 2 / (1 : ℝ)) = ((3 : ℕ) : ℝ) := by norm_num
    rw [hExp3, Real.rpow_natCast]
    have hBase : (919 : ℝ) / 1000 < 1 - (2 * 1 * alphaQedLow / (3 * Real.pi)) *
        Real.log (planckMassGeV / electronMassGeV) := by linarith [hXBound]
    have hPow3 : ((919 : ℝ) / 1000) ^ (3 : ℕ) <
        (1 - (2 * 1 * alphaQedLow / (3 * Real.pi)) *
          Real.log (planckMassGeV / electronMassGeV)) ^ (3 : ℕ) := by
      gcongr
    have hNum : (3 / 4 : ℝ) < ((919 : ℝ) / 1000) ^ (3 : ℕ) := by norm_num
    linarith
  have hSmEgGt : (1 / 4 : ℝ) < chadhaNielsenElectronPhotonDamping 8 alphaQedLow
      (Real.log (planckMassGeV / electronMassGeV)) := by
    unfold chadhaNielsenElectronPhotonDamping
    set B := 1 - (2 * 8 * alphaQedLow / (3 * Real.pi)) *
      Real.log (planckMassGeV / electronMassGeV)
    have hRhsPow : (B ^ (1 + (2 : ℝ) / 8)) ^ (4 : ℕ) = B ^ (5 : ℕ) := by
      rw [← Real.rpow_natCast, ← Real.rpow_mul (le_of_lt hBase8Pos), ← Real.rpow_natCast]
      congr 1
      norm_num
    have hPow5 : ((352 : ℝ) / 1000) ^ (5 : ℕ) < B ^ (5 : ℕ) := by
      gcongr
    have hNum : ((1 / 4 : ℝ)) ^ (4 : ℕ) < ((352 : ℝ) / 1000) ^ (5 : ℕ) := by norm_num
    have hPow4 : ((1 / 4 : ℝ)) ^ (4 : ℕ) < (B ^ (1 + (2 : ℝ) / 8)) ^ (4 : ℕ) := by
      rw [hRhsPow]; linarith
    by_contra hLe
    push Not at hLe
    have hNonneg : 0 ≤ B ^ (1 + (2 : ℝ) / 8) := Real.rpow_nonneg (le_of_lt hBase8Pos) _
    have hPowLe : (B ^ (1 + (2 : ℝ) / 8)) ^ (4 : ℕ) ≤ ((1 / 4 : ℝ)) ^ (4 : ℕ) := by
      gcongr
    linarith
  have hCrab : wf4Dim8Suppression ((10 : ℝ) ^ 5) planckMassGeV < (10 : ℝ) ^ (-56 : ℤ) := by
    unfold wf4Dim8Suppression planckMassGeV; norm_num
  have hLhc : wf4Dim8Suppression ((10 : ℝ) ^ 4) planckMassGeV < (10 : ℝ) ^ (-60 : ℤ) := by
    unfold wf4Dim8Suppression planckMassGeV; norm_num
  have hUhecr : wf4Dim8Suppression ((10 : ℝ) ^ 11) planckMassGeV < (10 : ℝ) ^ (-32 : ℤ) := by
    unfold wf4Dim8Suppression planckMassGeV; norm_num
  exact ⟨hConstOde, hRunOde, hEgOde, hConstGt, hQedRunGt, hSmRunGt, hQedEgGt, hSmEgGt,
    hCrab, hLhc, hUhecr⟩

/--
Scope: Formalizes exact symmetric tensor invariant rigidity for fixed-clock `O_h × ℤ_t`,
Euclidean `D₄` `W(F₄)`, and the proper Zariski-dense integer subgroup
`Γ = ⟨O_h, Λ_{xy}, Λ_{yz}, Λ_{zx}⟩ ⊊ O⁺(3, 1; ℤ)` across `Sym²`, `Sym⁴`, and `Sym⁶`
(`dim = 10, 35, 84`), together with universal `O(3, 1; ℝ)` invariance of `Q_η, Q_η², Q_η³`,
the finite time-shell Lorentz boost escape obstruction, and both flavor-nonsinglet (`c_e - c_μ`)
and full electron-photon (`c_e - c_γ`) Chadha-Nielsen 1-loop QED IR RG no-gos against the `10⁻¹⁵`
Crab Nebula synchrotron bound.
1. Exact ambient dimensions `symDim4 2 = 10`, `symDim4 4 = 35`, `symDim4 6 = 84`.
2. Fixed-clock `O_h × ℤ_t`: exact span AND linear-independence proofs in all three degrees:
   `Sym²` (`dim = 2`, allowing `c_t ≠ c_s`), `Sym⁴` (`dim = 4`), and `Sym⁶` (`dim = 7`, all `7`
   basis polynomials verified `IsOhZtInvariant` and linearly independent over `ℝ`).
3. Euclidean `W(F₄)` (proving `wf4HadamardMat ∈ W(B₄) · wf4ReflectionMat · W(B₄) ⊂ W(F₄)`, in the
   same `W(B₄)` double coset rather than conjugate since `det(wf4HadamardMat) = +1 ≠ -1 = det(wf4ReflectionMat)`):
   exact universal rigidity `∀ P ∈ Sym² → P = c · I₂` (`dim = 1`), `∀ P ∈ Sym⁴ → P = c · I₂²`
   (`dim = 1`, all-loop dim-4 and dim-6 radiative protection), and exact `dim = 2` span `{I₂³, S₆}`
   in `Sym⁶` with linear independence of `I₂³` and `S₆ = ∑_{r ∈ Φ(D₄)} (r · p)⁶`.
4. Proper Zariski-dense integer subgroup `Γ = ⟨O_h, Λ_{xy}, Λ_{yz}, Λ_{zx}⟩ ⊊ O⁺(3, 1; ℤ)`
   (exhibiting `o31zEvenM00Witness ∈ SO⁺(3, 1; ℤ)` with `M_{00} = 2`, whereas every element of `Γ`
   has odd `M_{00}`): exact universal upper-bound rigidity `dim = 1` in ALL three degrees `Sym²`,
   `Sym⁴`, and `Sym⁶` (`P = c · Q_η`, `c · Q_η²`, `c · Q_η³`), paired with universal `O(3, 1; ℝ)`
   invariance (`Mᵀ η₄ M = η₄ → actMat4 M (Q_η^k) = Q_η^k`, hence full `O⁺(3, 1; ℤ)` invariance and
   `Λ_{111}` invariance), plus universal finite time-shell escape under `Λ_{xy}` for every
   `N_cut ≥ 1` (`v₀' = 5 N_cut > N_cut`).
5. Chadha-Nielsen 1-loop QED/SM IR RG exact ODEs and damping lower bounds over `ln(M_Pl / m_e) ∈ (51, 52)`
   for BOTH flavor-nonsinglet splitting (`c_e - c_μ`, fixed photon, rate `4 α / (3 π)`: `> 8/10` at
   constant `α` and 1-flavor QED, `> 3/4` in the `b₁ = 8` SM upper envelope) AND full electron-photon
   splitting (`c_e - c_γ`, including photon vacuum polarization, rate `(4 + 2 b₁) α / (3 π)`: `> 3/4`
   in 1-flavor QED, `> 1/4` in the `b₁ = 8` SM universal fermion-photon upper envelope on `α(μ)` and
   the damping rate), still leaving fixed-clock `δc ≥ 9 × 10⁻⁵` above `2 × 10⁻⁵ > 10¹⁰ × 10⁻¹⁵`
   (`> 10` orders of magnitude above Crab), contrasted against `W(F₄)` dim-8 suppression `< 10⁻⁶⁰`
   (LHC), `< 10⁻⁵⁶` (Crab), `< 10⁻³²` (UHECR).

Does not prove: Live 1-loop 4D Brillouin-zone scalar-bubble QED-coupling proxy sums or
multi-threshold numerical SM RG integration (verified in the companion deterministic TypeScript
laboratory).
-/
theorem thm_rldb_o31z_wf4_radiative_lorentz_tensor_rigidity_and_chadha_nielsen_nogo :
    -- (1) Exact ambient dimensions of Sym^2, Sym^4, Sym^6 on R^4
    (symDim4 2 = 10 ∧ symDim4 4 = 35 ∧ symDim4 6 = 84) ∧
    -- (2) Fixed-clock O_h x Z_t: exact dim-2 Sym^2, dim-4 Sym^4, dim-7 Sym^6 (span + independence)
    ((∀ P : MvPolynomial (Fin 4) ℝ, P.IsHomogeneous 2 → IsOhZtInvariant P →
        ∃ c0 c1 : ℝ, P = MvPolynomial.C c0 * polyP0Sq + MvPolynomial.C c1 * polyRSq) ∧
     (∀ P : MvPolynomial (Fin 4) ℝ, P.IsHomogeneous 4 → IsOhZtInvariant P →
        ∃ c0 c1 c2 c3 : ℝ,
          P = MvPolynomial.C c0 * polyP0Sq ^ 2 + MvPolynomial.C c1 * (polyP0Sq * polyRSq) +
              MvPolynomial.C c2 * polyRSq ^ 2 + MvPolynomial.C c3 * polySpace4) ∧
     (∀ P : MvPolynomial (Fin 4) ℝ, P.IsHomogeneous 6 → IsOhZtInvariant P →
        ∃ c0 c1 c2 c3 c4 c5 c6 : ℝ,
          P = MvPolynomial.C c0 * polyP0Sq ^ 3 + MvPolynomial.C c1 * (polyP0Sq ^ 2 * polyRSq) +
              MvPolynomial.C c2 * (polyP0Sq * polyRSq ^ 2) + MvPolynomial.C c3 * (polyP0Sq * polySpace4) +
              MvPolynomial.C c4 * polyRSq ^ 3 + MvPolynomial.C c5 * (polyRSq * polySpace4) +
              MvPolynomial.C c6 * polySpace6) ∧
     IsOhZtInvariant polyP0Sq ∧ IsOhZtInvariant polyRSq ∧
     (∀ a b : ℝ, MvPolynomial.C a * polyP0Sq + MvPolynomial.C b * polyRSq = 0 → a = 0 ∧ b = 0) ∧
     IsOhZtInvariant (polyP0Sq ^ 2) ∧ IsOhZtInvariant (polyP0Sq * polyRSq) ∧
     IsOhZtInvariant (polyRSq ^ 2) ∧ IsOhZtInvariant polySpace4 ∧
     (∀ a b c d : ℝ,
       MvPolynomial.C a * polyP0Sq ^ 2 + MvPolynomial.C b * (polyP0Sq * polyRSq) +
       MvPolynomial.C c * polyRSq ^ 2 + MvPolynomial.C d * polySpace4 = 0 →
       a = 0 ∧ b = 0 ∧ c = 0 ∧ d = 0) ∧
     IsOhZtInvariant (polyP0Sq ^ 3) ∧ IsOhZtInvariant (polyP0Sq ^ 2 * polyRSq) ∧
     IsOhZtInvariant (polyP0Sq * polyRSq ^ 2) ∧ IsOhZtInvariant (polyP0Sq * polySpace4) ∧
     IsOhZtInvariant (polyRSq ^ 3) ∧ IsOhZtInvariant (polyRSq * polySpace4) ∧
     IsOhZtInvariant polySpace6 ∧
     (∀ c0 c1 c2 c3 c4 c5 c6 : ℝ,
       MvPolynomial.C c0 * polyP0Sq ^ 3 + MvPolynomial.C c1 * (polyP0Sq ^ 2 * polyRSq) +
       MvPolynomial.C c2 * (polyP0Sq * polyRSq ^ 2) + MvPolynomial.C c3 * (polyP0Sq * polySpace4) +
       MvPolynomial.C c4 * polyRSq ^ 3 + MvPolynomial.C c5 * (polyRSq * polySpace4) +
       MvPolynomial.C c6 * polySpace6 = 0 →
       c0 = 0 ∧ c1 = 0 ∧ c2 = 0 ∧ c3 = 0 ∧ c4 = 0 ∧ c5 = 0 ∧ c6 = 0)) ∧
    -- (3) Euclidean D_4 W(F_4): double-coset relation + exact dim-1 Sym^2, dim-1 Sym^4, dim-2 Sym^6
    ((wf4HadamardMat =
        swapMat4 1 2 * (flipMat4 1 * flipMat4 2 * flipMat4 3) *
          wf4ReflectionMat * (flipMat4 1 * flipMat4 2 * flipMat4 3) ∧
      wf4HadamardMat.det = 1 ∧ wf4ReflectionMat.det = -1) ∧
     IsWF4Invariant polyI2 ∧ IsWF4Invariant (polyI2 ^ 2) ∧
     IsWF4Invariant (polyI2 ^ 3) ∧ IsWF4Invariant polyS6D4 ∧
     actMat4 wf4HadamardMat polyI2 = polyI2 ∧
     actMat4 wf4HadamardMat (polyI2 ^ 2) = polyI2 ^ 2 ∧
     actMat4 wf4HadamardMat (polyI2 ^ 3) = polyI2 ^ 3 ∧
     actMat4 wf4HadamardMat polyS6D4 = polyS6D4 ∧
     (∀ P : MvPolynomial (Fin 4) ℝ, P.IsHomogeneous 2 → IsWF4Invariant P →
        ∃ c : ℝ, P = MvPolynomial.C c * polyI2) ∧
     (∀ P : MvPolynomial (Fin 4) ℝ, P.IsHomogeneous 4 → IsWF4Invariant P →
        ∃ c : ℝ, P = MvPolynomial.C c * polyI2 ^ 2) ∧
     (∀ P : MvPolynomial (Fin 4) ℝ, P.IsHomogeneous 6 → IsWF4Invariant P →
        ∃ u v : ℝ, P = MvPolynomial.C u * polyI2 ^ 3 + MvPolynomial.C v * polyS6D4) ∧
     (∀ u v : ℝ, MvPolynomial.C u * polyI2 ^ 3 + MvPolynomial.C v * polyS6D4 = 0 → u = 0 ∧ v = 0)) ∧
    -- (4) Proper subgroup Gamma = <O_h, Lambda_xy, Lambda_yz, Lambda_zx> < O^+(3, 1; Z):
    --     universal O(3, 1; R) invariance + dim-1 rigidity + even-M_00 witness + N_cut escape
    ((∀ M : Matrix (Fin 4) (Fin 4) ℝ, Mᵀ * eta4Mat * M = eta4Mat →
        actMat4 M polyQMink = polyQMink ∧
        actMat4 M (polyQMink ^ 2) = polyQMink ^ 2 ∧
        actMat4 M (polyQMink ^ 3) = polyQMink ^ 3) ∧
     (o31zEvenM00Witnessᵀ * eta4Mat * o31zEvenM00Witness = eta4Mat ∧
      o31zEvenM00Witness.det = 1 ∧ o31zEvenM00Witness 0 0 = 2) ∧
     IsO31ZInvariant polyQMink ∧ IsO31ZInvariant (polyQMink ^ 2) ∧ IsO31ZInvariant (polyQMink ^ 3) ∧
     actMat4 boost111Mat polyQMink = polyQMink ∧
     actMat4 boost111Mat (polyQMink ^ 2) = polyQMink ^ 2 ∧
     actMat4 boost111Mat (polyQMink ^ 3) = polyQMink ^ 3 ∧
     (∀ P : MvPolynomial (Fin 4) ℝ, P.IsHomogeneous 2 → IsO31ZInvariant P →
        ∃ c : ℝ, P = MvPolynomial.C c * polyQMink) ∧
     (∀ P : MvPolynomial (Fin 4) ℝ, P.IsHomogeneous 4 → IsO31ZInvariant P →
        ∃ c : ℝ, P = MvPolynomial.C c * polyQMink ^ 2) ∧
     (∀ P : MvPolynomial (Fin 4) ℝ, P.IsHomogeneous 6 → IsO31ZInvariant P →
        ∃ c : ℝ, P = MvPolynomial.C c * polyQMink ^ 3) ∧
     (∀ nCut : ℕ, 1 ≤ nCut →
        let v : Fin 4 → ℝ := ![(nCut : ℝ), (nCut : ℝ), 0, 0];
        let v' : Fin 4 → ℝ := boostXyMat.mulVec v;
        (-(v 0) ^ 2 + v 1 ^ 2 + v 2 ^ 2 + v 3 ^ 2 = 0) ∧
        (-(v' 0) ^ 2 + v' 1 ^ 2 + v' 2 ^ 2 + v' 3 ^ 2 = 0) ∧
        v' 0 = 5 * (nCut : ℝ) ∧ (nCut : ℝ) < v' 0)) ∧
    -- (5) Chadha-Nielsen 1-loop QED/SM IR RG (c_e - c_mu AND full c_e - c_gamma), Crab failure, W(F_4) dim-8
    ((51 : ℝ) < Real.log (planckMassGeV / electronMassGeV) ∧
     Real.log (planckMassGeV / electronMassGeV) < 52 ∧
     (∀ alpha : ℝ, 0 < alpha →
       (∀ t : ℝ, HasDerivAt (fun s => chadhaNielsenConstAlphaDamping alpha s)
         (-(4 * alpha / (3 * Real.pi)) * chadhaNielsenConstAlphaDamping alpha t) t) ∧
       (∀ t1 t2 : ℝ, t1 < t2 →
         chadhaNielsenConstAlphaDamping alpha t2 < chadhaNielsenConstAlphaDamping alpha t1)) ∧
     (∀ b1 alpha t : ℝ, 0 < b1 → 0 < 1 - (2 * b1 * alpha / (3 * Real.pi)) * t →
       HasDerivAt (fun s => chadhaNielsenRunningDamping b1 alpha s)
         (-(4 * alpha / (3 * Real.pi)) / (1 - (2 * b1 * alpha / (3 * Real.pi)) * t) *
           chadhaNielsenRunningDamping b1 alpha t) t) ∧
     (∀ b1 alpha t : ℝ, 0 < b1 → 0 < 1 - (2 * b1 * alpha / (3 * Real.pi)) * t →
       HasDerivAt (fun s => chadhaNielsenElectronPhotonDamping b1 alpha s)
         (-((4 + 2 * b1) * alpha / (3 * Real.pi)) / (1 - (2 * b1 * alpha / (3 * Real.pi)) * t) *
           chadhaNielsenElectronPhotonDamping b1 alpha t) t) ∧
     (8 / 10 : ℝ) < chadhaNielsenConstAlphaDamping alphaQedLow
       (Real.log (planckMassGeV / electronMassGeV)) ∧
     (8 / 10 : ℝ) < chadhaNielsenRunningDamping 1 alphaQedLow
       (Real.log (planckMassGeV / electronMassGeV)) ∧
     (3 / 4 : ℝ) < chadhaNielsenRunningDamping 8 alphaQedLow
       (Real.log (planckMassGeV / electronMassGeV)) ∧
     (3 / 4 : ℝ) < chadhaNielsenElectronPhotonDamping 1 alphaQedLow
       (Real.log (planckMassGeV / electronMassGeV)) ∧
     (1 / 4 : ℝ) < chadhaNielsenElectronPhotonDamping 8 alphaQedLow
       (Real.log (planckMassGeV / electronMassGeV)) ∧
     (∀ dcRaw : ℝ, (18 : ℝ) / 10 ^ 5 ≤ dcRaw →
       (10 : ℝ) ^ (-4 : ℤ) < dcRaw * chadhaNielsenRunningDamping 8 alphaQedLow
         (Real.log (planckMassGeV / electronMassGeV)) ∧
       (10 : ℝ) ^ (11 : ℕ) * (10 : ℝ) ^ (-15 : ℤ) <
         dcRaw * chadhaNielsenRunningDamping 8 alphaQedLow
           (Real.log (planckMassGeV / electronMassGeV))) ∧
     (∀ dcRaw : ℝ, (9 : ℝ) / 10 ^ 5 ≤ dcRaw →
       2 * (10 : ℝ) ^ (-5 : ℤ) < dcRaw * chadhaNielsenElectronPhotonDamping 8 alphaQedLow
         (Real.log (planckMassGeV / electronMassGeV)) ∧
       (10 : ℝ) ^ (10 : ℕ) * (10 : ℝ) ^ (-15 : ℤ) <
         dcRaw * chadhaNielsenElectronPhotonDamping 8 alphaQedLow
           (Real.log (planckMassGeV / electronMassGeV))) ∧
     wf4Dim8Suppression ((10 : ℝ) ^ 4) planckMassGeV < (10 : ℝ) ^ (-60 : ℤ) ∧
     wf4Dim8Suppression ((10 : ℝ) ^ 5) planckMassGeV < (10 : ℝ) ^ (-56 : ℤ) ∧
     wf4Dim8Suppression ((10 : ℝ) ^ 11) planckMassGeV < (10 : ℝ) ^ (-32 : ℤ)) := by
  have hDims : symDim4 2 = 10 ∧ symDim4 4 = 35 ∧ symDim4 6 = 84 := by
    unfold symDim4; decide
  have ⟨hOh2, hOh4, hOh6⟩ := oh_zt_invariants_and_independence
  have hWF4Inv := wf4_basis_invariance
  have hO31Inv := o31z_basis_invariance
  have ⟨hConstOde, hRunOde, hEgOde, hConstGt, hQedRunGt, hSmRunGt, hQedEgGt, hSmEgGt,
    hCrab, hLhc, hUhecr⟩ := chadha_nielsen_ode_and_bounds
  have hLog := log_mPl_over_me_bounds
  have hCrabExceedNs : ∀ dcRaw : ℝ, (18 : ℝ) / 10 ^ 5 ≤ dcRaw →
      (10 : ℝ) ^ (-4 : ℤ) < dcRaw * chadhaNielsenRunningDamping 8 alphaQedLow
        (Real.log (planckMassGeV / electronMassGeV)) ∧
      (10 : ℝ) ^ (11 : ℕ) * (10 : ℝ) ^ (-15 : ℤ) <
        dcRaw * chadhaNielsenRunningDamping 8 alphaQedLow
          (Real.log (planckMassGeV / electronMassGeV)) := by
    intro dcRaw hdc
    have hProd : (10 : ℝ) ^ (-4 : ℤ) < dcRaw * chadhaNielsenRunningDamping 8 alphaQedLow
        (Real.log (planckMassGeV / electronMassGeV)) := by
      have hBase : ((10 : ℝ) ^ (-4 : ℤ)) = 1 / 10000 := by norm_num
      rw [hBase]
      nlinarith
    refine ⟨hProd, ?_⟩
    have hEq : (10 : ℝ) ^ (11 : ℕ) * (10 : ℝ) ^ (-15 : ℤ) = (10 : ℝ) ^ (-4 : ℤ) := by norm_num
    rw [hEq]
    exact hProd
  have hCrabExceedEg : ∀ dcRaw : ℝ, (9 : ℝ) / 10 ^ 5 ≤ dcRaw →
      2 * (10 : ℝ) ^ (-5 : ℤ) < dcRaw * chadhaNielsenElectronPhotonDamping 8 alphaQedLow
        (Real.log (planckMassGeV / electronMassGeV)) ∧
      (10 : ℝ) ^ (10 : ℕ) * (10 : ℝ) ^ (-15 : ℤ) <
        dcRaw * chadhaNielsenElectronPhotonDamping 8 alphaQedLow
          (Real.log (planckMassGeV / electronMassGeV)) := by
    intro dcRaw hdc
    have hProd : 2 * (10 : ℝ) ^ (-5 : ℤ) < dcRaw * chadhaNielsenElectronPhotonDamping 8 alphaQedLow
        (Real.log (planckMassGeV / electronMassGeV)) := by
      have hBase : 2 * ((10 : ℝ) ^ (-5 : ℤ)) = 2 / 100000 := by norm_num
      rw [hBase]
      nlinarith
    refine ⟨hProd, ?_⟩
    have hCmp : (10 : ℝ) ^ (10 : ℕ) * (10 : ℝ) ^ (-15 : ℤ) < 2 * (10 : ℝ) ^ (-5 : ℤ) := by norm_num
    linarith
  refine ⟨hDims,
    ⟨fun P hH hI => oh_sym2_span hH hI.1 hI.2.1 hI.2.2.1,
     fun P hH hI => oh_sym4_span hH hI.1 hI.2.1 hI.2.2.1,
     fun P hH hI => oh_sym6_span hH hI.1 hI.2.1 hI.2.2.1,
     hOh2.1, hOh2.2.1, hOh2.2.2,
     hOh4.1, hOh4.2.1, hOh4.2.2.1, hOh4.2.2.2.1, hOh4.2.2.2.2,
     hOh6.1, hOh6.2.1, hOh6.2.2.1, hOh6.2.2.2.1, hOh6.2.2.2.2.1,
     hOh6.2.2.2.2.2.1, hOh6.2.2.2.2.2.2.1, hOh6.2.2.2.2.2.2.2⟩,
    ⟨wf4_hadamard_double_coset_relation,
     hWF4Inv.1, hWF4Inv.2.1, hWF4Inv.2.2.1, hWF4Inv.2.2.2.1,
     hWF4Inv.2.2.2.2.1, hWF4Inv.2.2.2.2.2.1, hWF4Inv.2.2.2.2.2.2.1, hWF4Inv.2.2.2.2.2.2.2,
     fun P hH hI => wf4_sym2_rigidity hH hI,
     fun P hH hI => wf4_sym4_rigidity hH hI,
     fun P hH hI => wf4_sym6_exact_dim2 hH hI,
     wf4_sym6_basis_lin_indep⟩,
    ⟨o31_real_preserves_polyQMink, o31z_even_m00_witness_in_so31,
     hO31Inv.1, hO31Inv.2.1, hO31Inv.2.2.1,
     hO31Inv.2.2.2.1, hO31Inv.2.2.2.2.1, hO31Inv.2.2.2.2.2,
     fun P hH hI => o31z_sym2_rigidity hH hI,
     fun P hH hI => o31z_sym4_rigidity hH hI,
     fun P hH hI => o31z_sym6_rigidity hH hI,
     lorentzian_finite_time_shell_boost_escape⟩,
    ⟨hLog.1, hLog.2, hConstOde, hRunOde, hEgOde, hConstGt, hQedRunGt, hSmRunGt, hQedEgGt, hSmEgGt,
     hCrabExceedNs, hCrabExceedEg, hLhc, hCrab, hUhecr⟩⟩


/-! ## Section 2: Finite-`a₀` Nonlinear Discrete Bianchi Identities, Flat/Curved Regge Zero Modes, and `S⁴` Restoration -/

/-- Exact 4-face basepoint-whiskered non-Abelian Bianchi product around the tetrahedron boundary `∂Δ₃`
    for arbitrary edge connections `g01, g02, g03, g12, g13, g23` in any group `G`. -/
def tetraBianchiProduct {G : Type*} [Group G] (g01 g02 g03 g12 g13 g23 : G) : G :=
  let u1 := g01 * g12 * g02⁻¹
  let u2 := g02 * g23 * g03⁻¹
  let u3 := g03 * g13⁻¹ * g01⁻¹
  let f4 := g13 * g23⁻¹ * g12⁻¹
  let u4 := g01 * f4 * g01⁻¹
  u1 * u2 * u3 * u4

/-- Exact 8-face basepoint-whiskered non-Abelian Bianchi product around the dual 24-cell octahedral
    3-cell boundary `∂O₃` for `12` arbitrary edge connections in any group `G`. -/
def octaBianchiProduct {G : Type*} [Group G]
    (g01 g02 g03 g04 g12 g23 g34 g41 g51 g52 g53 g54 : G) : G :=
  let u1 := g01 * g12 * g02⁻¹
  let u2 := g02 * g23 * g03⁻¹
  let u3 := g03 * g34 * g04⁻¹
  let u4 := g04 * g41 * g01⁻¹
  let w := g01 * g51⁻¹
  let v5 := g51 * g41⁻¹ * g54⁻¹
  let v6 := g54 * g34⁻¹ * g53⁻¹
  let v7 := g53 * g23⁻¹ * g52⁻¹
  let v8 := g52 * g12⁻¹ * g51⁻¹
  u1 * u2 * u3 * u4 * (w * v5 * w⁻¹) * (w * v6 * w⁻¹) * (w * v7 * w⁻¹) * (w * v8 * w⁻¹)

/-- Linear functional `v ↦ u ⬝ᵥ v` on `Fin E → ℝ` used for multivariable `HasFDerivAt` action gradients. -/
def dotLinearMap {E : ℕ} (u : Fin E → ℝ) : (Fin E → ℝ) →ₗ[ℝ] ℝ where
  toFun v := dotProduct u v
  map_add' x y := dotProduct_add u x y
  map_smul' r x := by simp [dotProduct_smul]

/-- Euclidean special orthogonal predicate `SO(4)` on `4 × 4` real matrices. -/
def IsSO4 (M : Matrix (Fin 4) (Fin 4) ℝ) : Prop :=
  Mᵀ * M = 1 ∧ M.det = 1

/-- Orthochronous proper Lorentz group predicate `SO⁺(3, 1)` on `4 × 4` real matrices. -/
def IsSO31Plus (M : Matrix (Fin 4) (Fin 4) ℝ) : Prop :=
  Mᵀ * eta4Mat * M = eta4Mat ∧ M.det = 1 ∧ 0 < M 0 0

/-- Explicit inverse of an `SO(4)` matrix: `M⁻¹ = Mᵀ`. -/
def so4Inv (M : Matrix (Fin 4) (Fin 4) ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  Mᵀ

/-- Explicit inverse of an `SO⁺(3, 1)` matrix: `M⁻¹ = η₄ Mᵀ η₄`. -/
def so31Inv (M : Matrix (Fin 4) (Fin 4) ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  eta4Mat * Mᵀ * eta4Mat

/-- Concrete non-commuting rational `SO(4)` rotation in the `(0, 1)` plane (`cos = 3/5, sin = 4/5`). -/
def rot01SO4 : Matrix (Fin 4) (Fin 4) ℝ :=
  !![(3 / 5 : ℝ), -(4 / 5), 0, 0; (4 / 5), (3 / 5), 0, 0; 0, 0, 1, 0; 0, 0, 0, 1]

/-- Concrete non-commuting rational `SO(4)` rotation in the `(1, 2)` plane (`cos = 3/5, sin = 4/5`). -/
def rot12SO4 : Matrix (Fin 4) (Fin 4) ℝ :=
  !![(1 : ℝ), 0, 0, 0; 0, (3 / 5), -(4 / 5), 0; 0, (4 / 5), (3 / 5), 0; 0, 0, 0, 1]

/-- Exact `5 × 5` Gram matrix `G_{ij} = v_i · v_j` of the `S⁴(R₀)` 16-cell star 4-simplex at polar
    angle `φ = a₀ / R₀` (`c = cos φ`), where `G_{00} = G_{ii} = 1`, `G_{0i} = c`, `G_{ij} = c²` (`1 ≤ i ≠ j`). -/
def s4StarGramMat (c : ℝ) : Matrix (Fin 5) (Fin 5) ℝ :=
  Matrix.of fun i j =>
    if i = j then 1
    else if i = 0 ∨ j = 0 then c
    else c ^ 2

/-- Exact analytical inverse `H = G⁻¹` of the `S⁴(R₀)` 16-cell star Gram matrix (`s² = 1 - c² > 0`),
    with vanishing interior off-diagonal entries `H_{ij} = 0` for all `1 ≤ i ≠ j ≤ 4`. -/
def s4StarGramInvMat (c s : ℝ) : Matrix (Fin 5) (Fin 5) ℝ :=
  Matrix.of fun i j =>
    if i = 0 ∧ j = 0 then 1 + 4 * c ^ 2 / s ^ 2
    else if i = 0 ∨ j = 0 then -c / s ^ 2
    else if i = j then 1 / s ^ 2
    else 0

/-- Exact `4 × 4` flat-simplex edge-vector Gram matrix `M = a₀² ((1 - δ) I₄ + δ J₄)` on the
    curved `S⁴(K)` 16-cell star with `δ = 1 - ℓ_bdry² / (2 a₀²)`. -/
def flatStarGramMat (a0 delta : ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j => a0 ^ 2 * (if i = j then 1 else delta)

/-- Exact Sherman-Morrison inverse `M⁻¹` of `flatStarGramMat a0 delta`. -/
def flatStarGramInvMat (a0 delta : ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j =>
    (1 / (a0 ^ 2 * (1 - delta))) * ((if i = j then (1 : ℝ) else 0) - delta / (1 + 3 * delta))

/-- Exact flat-simplex interior dihedral cosine `cos θ^{flat} = δ / (1 + 2 δ)` on the `S⁴(K)` 16-cell star. -/
def flatStarCosDihedral (delta : ℝ) : ℝ :=
  delta / (1 + 2 * delta)

/-- Exact flat-simplex interior deficit angle `ε^{flat}_t = 2 π - 4 arccos(δ / (1 + 2 δ))`. -/
def flatStarDeficitAngle (delta : ℝ) : ℝ :=
  2 * Real.pi - 4 * Real.arccos (flatStarCosDihedral delta)

private theorem tetraBianchiProduct_eq_one {G : Type*} [Group G]
    (g01 g02 g03 g12 g13 g23 : G) :
    tetraBianchiProduct g01 g02 g03 g12 g13 g23 = 1 := by
  unfold tetraBianchiProduct
  group

private theorem octaBianchiProduct_eq_one {G : Type*} [Group G]
    (g01 g02 g03 g04 g12 g23 g34 g41 g51 g52 g53 g54 : G) :
    octaBianchiProduct g01 g02 g03 g04 g12 g23 g34 g41 g51 g52 g53 g54 = 1 := by
  unfold octaBianchiProduct
  group

private theorem eta4Mat_sq : eta4Mat * eta4Mat = 1 := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [eta4Mat, Matrix.mul_apply, Fin.sum_univ_four]

private theorem so4_mul_inv_both {M : Matrix (Fin 4) (Fin 4) ℝ} (h : IsSO4 M) :
    so4Inv M * M = 1 ∧ M * so4Inv M = 1 := by
  have hLeft : Mᵀ * M = 1 := h.1
  have hRight : M * Mᵀ = 1 := mul_eq_one_comm.mp hLeft
  exact ⟨hLeft, hRight⟩

private theorem so31_mul_inv_both {M : Matrix (Fin 4) (Fin 4) ℝ} (h : IsSO31Plus M) :
    so31Inv M * M = 1 ∧ M * so31Inv M = 1 := by
  have hLeft : so31Inv M * M = 1 := by
    unfold so31Inv
    calc
      eta4Mat * Mᵀ * eta4Mat * M = eta4Mat * (Mᵀ * eta4Mat * M) := by simp [Matrix.mul_assoc]
      _ = eta4Mat * eta4Mat := by rw [h.1]
      _ = 1 := eta4Mat_sq
  exact ⟨hLeft, mul_eq_one_comm.mp hLeft⟩

/-- Matrix-level tetrahedron Bianchi product using explicit left/right inverses. -/
def mat4TetraBianchi (g01 g02 g03 g12 g13 g23 i01 i02 i03 i12 i13 i23 :
    Matrix (Fin 4) (Fin 4) ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  (g01 * g12 * i02) * (g02 * g23 * i03) * (g03 * i13 * i01) *
    (g01 * (g13 * i23 * i12) * i01)

/-- Matrix-level dual 24-cell octahedron Bianchi product using explicit left/right inverses. -/
def mat4OctaBianchi (g01 g02 g03 g04 g12 g23 g34 g41 g51 g52 g53 g54
    i01 i02 i03 i04 i12 i23 i34 i41 i51 i52 i53 i54 :
    Matrix (Fin 4) (Fin 4) ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  let w := g01 * i51
  let wInv := g51 * i01
  (g01 * g12 * i02) * (g02 * g23 * i03) * (g03 * g34 * i04) * (g04 * g41 * i01) *
    (w * (g51 * i41 * i54) * wInv) *
    (w * (g54 * i34 * i53) * wInv) *
    (w * (g53 * i23 * i52) * wInv) *
    (w * (g52 * i12 * i51) * wInv)

private theorem mat4TetraBianchi_eq_one
    (g01 g02 g03 g12 g13 g23 i01 i02 i03 i12 i13 i23 : Matrix (Fin 4) (Fin 4) ℝ)
    (h01 : g01 * i01 = 1) (h01' : i01 * g01 = 1)
    (h02 : i02 * g02 = 1) (h03 : i03 * g03 = 1)
    (h12 : g12 * i12 = 1) (h13 : i13 * g13 = 1) (h23 : g23 * i23 = 1) :
    mat4TetraBianchi g01 g02 g03 g12 g13 g23 i01 i02 i03 i12 i13 i23 = 1 := by
  unfold mat4TetraBianchi
  have step1 : (g01 * g12 * i02) * (g02 * g23 * i03) = g01 * g12 * g23 * i03 := by
    calc
      (g01 * g12 * i02) * (g02 * g23 * i03)
          = g01 * g12 * (i02 * g02) * g23 * i03 := by simp [Matrix.mul_assoc]
      _ = g01 * g12 * g23 * i03 := by rw [h02]; simp [Matrix.mul_assoc]
  have step2 : (g01 * g12 * g23 * i03) * (g03 * i13 * i01) = g01 * g12 * g23 * i13 * i01 := by
    calc
      (g01 * g12 * g23 * i03) * (g03 * i13 * i01)
          = g01 * g12 * g23 * (i03 * g03) * i13 * i01 := by simp [Matrix.mul_assoc]
      _ = g01 * g12 * g23 * i13 * i01 := by rw [h03]; simp [Matrix.mul_assoc]
  rw [step1, step2]
  calc
    (g01 * g12 * g23 * i13 * i01) * (g01 * (g13 * i23 * i12) * i01)
        = g01 * g12 * g23 * i13 * (i01 * g01) * g13 * i23 * i12 * i01 := by simp [Matrix.mul_assoc]
    _ = g01 * g12 * g23 * (i13 * g13) * i23 * i12 * i01 := by rw [h01']; simp [Matrix.mul_assoc]
    _ = g01 * g12 * (g23 * i23) * i12 * i01 := by rw [h13]; simp [Matrix.mul_assoc]
    _ = g01 * (g12 * i12) * i01 := by rw [h23]; simp [Matrix.mul_assoc]
    _ = g01 * i01 := by rw [h12]; simp
    _ = 1 := h01

private theorem mat4OctaBianchi_eq_one
    (g01 g02 g03 g04 g12 g23 g34 g41 g51 g52 g53 g54
     i01 i02 i03 i04 i12 i23 i34 i41 i51 i52 i53 i54 : Matrix (Fin 4) (Fin 4) ℝ)
    (h01 : g01 * i01 = 1) (h01' : i01 * g01 = 1)
    (h02 : i02 * g02 = 1) (h03 : i03 * g03 = 1) (h04 : i04 * g04 = 1)
    (h12 : g12 * i12 = 1) (h23 : g23 * i23 = 1) (h34 : g34 * i34 = 1) (h41 : g41 * i41 = 1)
    (h51 : g51 * i51 = 1) (h51' : i51 * g51 = 1)
    (h52 : i52 * g52 = 1) (h53 : i53 * g53 = 1) (h54 : i54 * g54 = 1) :
    mat4OctaBianchi g01 g02 g03 g04 g12 g23 g34 g41 g51 g52 g53 g54
      i01 i02 i03 i04 i12 i23 i34 i41 i51 i52 i53 i54 = 1 := by
  unfold mat4OctaBianchi
  set w := g01 * i51
  set wInv := g51 * i01
  have hwInvW : wInv * w = 1 := by
    calc
      (g51 * i01) * (g01 * i51) = g51 * (i01 * g01) * i51 := by simp [Matrix.mul_assoc]
      _ = g51 * i51 := by rw [h01']; simp
      _ = 1 := h51
  have hNorth :
      (g01 * g12 * i02) * (g02 * g23 * i03) * (g03 * g34 * i04) * (g04 * g41 * i01) =
      g01 * g12 * g23 * g34 * g41 * i01 := by
    calc
      (g01 * g12 * i02) * (g02 * g23 * i03) * (g03 * g34 * i04) * (g04 * g41 * i01)
          = g01 * g12 * (i02 * g02) * g23 * (i03 * g03) * g34 * (i04 * g04) * g41 * i01 := by
            simp [Matrix.mul_assoc]
      _ = g01 * g12 * g23 * g34 * g41 * i01 := by rw [h02, h03, h04]; simp [Matrix.mul_assoc]
  have hSouth :
      (w * (g51 * i41 * i54) * wInv) * (w * (g54 * i34 * i53) * wInv) *
      (w * (g53 * i23 * i52) * wInv) * (w * (g52 * i12 * i51) * wInv) =
      g01 * i41 * i34 * i23 * i12 * i01 := by
    have hJoin :
        (w * (g51 * i41 * i54) * wInv) * (w * (g54 * i34 * i53) * wInv) *
        (w * (g53 * i23 * i52) * wInv) * (w * (g52 * i12 * i51) * wInv) =
        w * (g51 * i41 * (i54 * g54) * i34 * (i53 * g53) * i23 * (i52 * g52) * i12 * i51) * wInv := by
      calc
        (w * (g51 * i41 * i54) * wInv) * (w * (g54 * i34 * i53) * wInv) *
        (w * (g53 * i23 * i52) * wInv) * (w * (g52 * i12 * i51) * wInv)
            = w * (g51 * i41 * i54) * (wInv * w) * (g54 * i34 * i53) * (wInv * w) *
              (g53 * i23 * i52) * (wInv * w) * (g52 * i12 * i51) * wInv := by
              simp [Matrix.mul_assoc]
        _ = w * (g51 * i41 * (i54 * g54) * i34 * (i53 * g53) * i23 * (i52 * g52) * i12 * i51) * wInv := by
              rw [hwInvW]; simp [Matrix.mul_assoc]
    rw [hJoin, h54, h53, h52]
    calc
      (g01 * i51) * (g51 * i41 * 1 * i34 * 1 * i23 * 1 * i12 * i51) * (g51 * i01)
          = g01 * (i51 * g51) * i41 * i34 * i23 * i12 * (i51 * g51) * i01 := by
            simp [Matrix.mul_assoc]
      _ = g01 * i41 * i34 * i23 * i12 * i01 := by rw [h51']; simp [Matrix.mul_assoc]
  calc
    (g01 * g12 * i02) * (g02 * g23 * i03) * (g03 * g34 * i04) * (g04 * g41 * i01) *
        (w * (g51 * i41 * i54) * wInv) * (w * (g54 * i34 * i53) * wInv) *
        (w * (g53 * i23 * i52) * wInv) * (w * (g52 * i12 * i51) * wInv)
        = ((g01 * g12 * i02) * (g02 * g23 * i03) * (g03 * g34 * i04) * (g04 * g41 * i01)) *
          ((w * (g51 * i41 * i54) * wInv) * (w * (g54 * i34 * i53) * wInv) *
           (w * (g53 * i23 * i52) * wInv) * (w * (g52 * i12 * i51) * wInv)) := by
          simp [Matrix.mul_assoc]
    _ = (g01 * g12 * g23 * g34 * g41 * i01) * (g01 * i41 * i34 * i23 * i12 * i01) := by
          rw [hNorth, hSouth]
    _ = g01 * g12 * g23 * g34 * g41 * (i01 * g01) * i41 * i34 * i23 * i12 * i01 := by
          simp [Matrix.mul_assoc]
    _ = g01 * g12 * g23 * g34 * (g41 * i41) * i34 * i23 * i12 * i01 := by
          rw [h01']; simp [Matrix.mul_assoc]
    _ = g01 * g12 * g23 * (g34 * i34) * i23 * i12 * i01 := by
          rw [h41]; simp [Matrix.mul_assoc]
    _ = g01 * g12 * (g23 * i23) * i12 * i01 := by
          rw [h34]; simp [Matrix.mul_assoc]
    _ = g01 * (g12 * i12) * i01 := by
          rw [h23]; simp [Matrix.mul_assoc]
    _ = g01 * i01 := by rw [h12]; simp
    _ = 1 := h01

private theorem noncommuting_so4_and_so31_witnesses :
    IsSO4 rot01SO4 ∧ IsSO4 rot12SO4 ∧
    rot01SO4 * rot12SO4 ≠ rot12SO4 * rot01SO4 ∧
    IsSO31Plus boostXyMat ∧ IsSO31Plus boostYzMat ∧
    boostXyMat * boostYzMat ≠ boostYzMat * boostXyMat := by
  have hDetRot01 : rot01SO4.det = 1 := by
    rw [Matrix.det_succ_row_zero]
    simp [Fin.sum_univ_four, Matrix.det_fin_three, Fin.succAbove, rot01SO4]; norm_num
  have hDetRot12 : rot12SO4.det = 1 := by
    rw [Matrix.det_succ_row_zero]
    simp [Fin.sum_univ_four, Matrix.det_fin_three, Fin.succAbove, rot12SO4]; norm_num
  have hSO4_1 : IsSO4 rot01SO4 := by
    refine ⟨?_, hDetRot01⟩
    ext i j; fin_cases i <;> fin_cases j <;>
      simp [rot01SO4, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
  have hSO4_2 : IsSO4 rot12SO4 := by
    refine ⟨?_, hDetRot12⟩
    ext i j; fin_cases i <;> fin_cases j <;>
      simp [rot12SO4, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
  have hNC_SO4 : rot01SO4 * rot12SO4 ≠ rot12SO4 * rot01SO4 := by
    intro h
    have h02 := congrFun (congrFun h 0) 2
    simp [rot01SO4, rot12SO4, Matrix.mul_apply, Fin.sum_univ_four] at h02
  have hDetXy : boostXyMat.det = 1 := by
    rw [Matrix.det_succ_row_zero]
    simp [Fin.sum_univ_four, Matrix.det_fin_three, Fin.succAbove, boostXyMat]; norm_num
  have hDetYz : boostYzMat.det = 1 := by
    rw [Matrix.det_succ_row_zero]
    simp [Fin.sum_univ_four, Matrix.det_fin_three, Fin.succAbove, boostYzMat]; norm_num
  have hSO31_1 : IsSO31Plus boostXyMat := by
    refine ⟨?_, hDetXy, by simp [boostXyMat]⟩
    ext i j; fin_cases i <;> fin_cases j <;>
      simp [boostXyMat, eta4Mat, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
  have hSO31_2 : IsSO31Plus boostYzMat := by
    refine ⟨?_, hDetYz, by simp [boostYzMat]⟩
    ext i j; fin_cases i <;> fin_cases j <;>
      simp [boostYzMat, eta4Mat, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
  have hNC_SO31 : boostXyMat * boostYzMat ≠ boostYzMat * boostXyMat := by
    intro h
    have h10 := congrFun (congrFun h 1) 0
    simp [boostXyMat, boostYzMat, Matrix.mul_apply, Fin.sum_univ_four] at h10
  exact ⟨hSO4_1, hSO4_2, hNC_SO4, hSO31_1, hSO31_2, hNC_SO31⟩

/-- Exact finite-`a₀` Regge zero-mode and linearized Bianchi identity via the multivariable chain rule
    `HasFDerivAt.comp_hasDerivAt`: given `g : (Fin E → ℝ) → (Fin E → ℝ)` with Fréchet derivative
    `H` at `ℓ₀`, if for every vertex shift `ξ : Fin D → ℝ` there is a differentiable orbit `γ` with
    `γ 0 = ℓ₀`, velocity `γ'(0) = J *ᵥ ξ`, and `∀ t, g (γ t) = 0`, then `H * J = 0` and
    `Jᵀ *ᵥ (H *ᵥ δℓ) = 0` for every perturbation `δℓ` (zero Stückelberg mass at finite `a₀`). -/
private theorem regge_zero_modes_and_linearized_bianchi
    {E D : ℕ}
    (g : (Fin E → ℝ) → (Fin E → ℝ))
    (ℓ₀ : Fin E → ℝ)
    (H : Matrix (Fin E) (Fin E) ℝ)
    (J : Matrix (Fin E) (Fin D) ℝ)
    (hSymm : Hᵀ = H)
    (hDg : HasFDerivAt g (Matrix.toLin' H).toContinuousLinearMap ℓ₀)
    (hOrbit : ∀ (ξ : Fin D → ℝ), ∃ γ : ℝ → (Fin E → ℝ),
      γ 0 = ℓ₀ ∧
      HasDerivAt γ (J.mulVec ξ) 0 ∧
      (∀ t : ℝ, g (γ t) = 0)) :
    H * J = 0 ∧ (∀ δℓ : Fin E → ℝ, Jᵀ.mulVec (H.mulVec δℓ) = 0) := by
  have hMulVecZero : ∀ ξ : Fin D → ℝ, H.mulVec (J.mulVec ξ) = 0 := by
    intro ξ
    rcases hOrbit ξ with ⟨γ, hγ0, hγDeriv, hZero⟩
    have hDg0 : HasFDerivAt g (Matrix.toLin' H).toContinuousLinearMap (γ 0) := by
      rwa [hγ0]
    have hComp : HasDerivAt (g ∘ γ) (H.mulVec (J.mulVec ξ)) 0 := by
      simpa [LinearMap.coe_toContinuousLinearMap', Matrix.toLin'_apply] using
        hDg0.comp_hasDerivAt 0 hγDeriv
    have hConst : (g ∘ γ) = fun _ : ℝ => (0 : Fin E → ℝ) := by
      funext t; exact hZero t
    have hD0 : HasDerivAt (g ∘ γ) (0 : Fin E → ℝ) 0 := by
      rw [hConst]; exact hasDerivAt_const 0 (0 : Fin E → ℝ)
    exact hComp.unique hD0
  have hHJ : H * J = 0 := by
    ext e d
    have hVec := congrFun (hMulVecZero (Pi.single d (1 : ℝ))) e
    rw [Matrix.mulVec_mulVec] at hVec
    simpa [Matrix.mulVec_single, mul_one] using hVec
  have hBianchi : ∀ δℓ : Fin E → ℝ, Jᵀ.mulVec (H.mulVec δℓ) = 0 := by
    intro δℓ
    rw [Matrix.mulVec_mulVec]
    have hJTH : Jᵀ * H = 0 := by
      calc
        Jᵀ * H = Jᵀ * Hᵀ := by rw [hSymm]
        _ = (H * J)ᵀ := (Matrix.transpose_mul H J).symm
        _ = (0 : Matrix (Fin E) (Fin D) ℝ)ᵀ := by rw [hHJ]
        _ = 0 := Matrix.transpose_zero
    rw [hJTH, Matrix.zero_mulVec]
  exact ⟨hHJ, hBianchi⟩

/-- Exact shift-invariant second-variation theorem via the multivariable chain rule
    `HasFDerivAt.comp_hasDerivAt`: starting from an explicit action `S : (Fin E → ℝ) → ℝ` with
    gradient `g`, Hessian `H` at `γ 0`, stationary point `g (γ 0) = 0`, and shift invariance
    `∀ t, S (γ t) = S (γ 0)`, derives BOTH first-order orthogonality
    `∀ t, ∑ e, g (γ t) e * γ' t e = 0` (from `S ∘ γ`) AND the second-variation null condition
    `(γ' 0) ⬝ᵥ (H.mulVec (γ' 0)) = 0` (from `g ∘ γ` and differentiating `g(γ(t)) ⬝ᵥ γ'(t) = 0`). -/
private theorem shift_invariant_action_second_variation_zero
    {E : ℕ}
    (S : (Fin E → ℝ) → ℝ)
    (g : (Fin E → ℝ) → (Fin E → ℝ))
    (H : Matrix (Fin E) (Fin E) ℝ)
    (γ γ' : ℝ → (Fin E → ℝ))
    (a : Fin E → ℝ)
    (hS : ∀ ℓ : Fin E → ℝ, HasFDerivAt S (dotLinearMap (g ℓ)).toContinuousLinearMap ℓ)
    (hDg : HasFDerivAt g (Matrix.toLin' H).toContinuousLinearMap (γ 0))
    (hγ : ∀ t : ℝ, HasDerivAt γ (γ' t) t)
    (hγ' : HasDerivAt γ' a 0)
    (hStat : g (γ 0) = 0)
    (hShift : ∀ t : ℝ, S (γ t) = S (γ 0)) :
    (∀ t : ℝ, ∑ e : Fin E, g (γ t) e * γ' t e = 0) ∧
    dotProduct (γ' 0) (H.mulVec (γ' 0)) = 0 := by
  have hFirstZero : ∀ t : ℝ, ∑ e : Fin E, g (γ t) e * γ' t e = 0 := by
    intro t
    have hCompS : HasDerivAt (S ∘ γ) (∑ e : Fin E, g (γ t) e * γ' t e) t := by
      simpa [LinearMap.coe_toContinuousLinearMap', dotLinearMap, dotProduct] using
        (hS (γ t)).comp_hasDerivAt t (hγ t)
    have hConstS : (S ∘ γ) = fun _ : ℝ => S (γ 0) := by
      funext s; exact hShift s
    have hD0S : HasDerivAt (S ∘ γ) 0 t := by
      rw [hConstS]; exact hasDerivAt_const t (S (γ 0))
    exact hCompS.unique hD0S
  have hCompG : HasDerivAt (g ∘ γ) (H.mulVec (γ' 0)) 0 := by
    simpa [LinearMap.coe_toContinuousLinearMap', Matrix.toLin'_apply] using
      hDg.comp_hasDerivAt 0 (hγ 0)
  have hCompGCoord : ∀ e : Fin E, HasDerivAt (fun t => g (γ t) e) ((H.mulVec (γ' 0)) e) 0 :=
    hasDerivAt_pi.mp hCompG
  have hγ'Coord : ∀ e : Fin E, HasDerivAt (fun t => γ' t e) (a e) 0 :=
    hasDerivAt_pi.mp hγ'
  have hSumDeriv : HasDerivAt (fun t => ∑ e : Fin E, g (γ t) e * γ' t e)
      (∑ e : Fin E, ((H.mulVec (γ' 0)) e * γ' 0 e + g (γ 0) e * a e)) 0 := by
    apply HasDerivAt.fun_sum
    intro e _
    exact (hCompGCoord e).mul (hγ'Coord e)
  have hZeroDeriv : HasDerivAt (fun t => ∑ e : Fin E, g (γ t) e * γ' t e) 0 0 := by
    have hFun : (fun t => ∑ e : Fin E, g (γ t) e * γ' t e) = fun _ => (0 : ℝ) := by
      funext t; exact hFirstZero t
    rw [hFun]; exact hasDerivAt_const 0 0
  have hEq := hSumDeriv.unique hZeroDeriv
  have hDot : dotProduct (γ' 0) (H.mulVec (γ' 0)) = 0 := by
    have hSimp :
        (∑ e : Fin E, ((H.mulVec (γ' 0)) e * γ' 0 e + g (γ 0) e * a e)) =
        dotProduct (γ' 0) (H.mulVec (γ' 0)) := by
      unfold dotProduct
      apply Finset.sum_congr rfl
      intro e _
      rw [congrFun hStat e, Pi.zero_apply]
      ring
    rw [← hSimp]
    exact hEq
  exact ⟨hFirstZero, hDot⟩

private theorem s4_star_gram_inverse_and_exact_zero_deficit (c s : ℝ)
    (hcs : c ^ 2 + s ^ 2 = 1) (hs : s ≠ 0) :
    s4StarGramMat c * s4StarGramInvMat c s = 1 ∧
    (∀ i : Fin 5, i ≠ 0 → 0 < s4StarGramInvMat c s i i) ∧
    (∀ i j : Fin 5, i ≠ 0 → j ≠ 0 → i ≠ j → s4StarGramInvMat c s i j = 0) ∧
    (2 * Real.pi - 4 * Real.arccos 0 = 0) := by
  have hs2 : s ^ 2 ≠ 0 := pow_ne_zero 2 hs
  have hs2Pos : 0 < s ^ 2 := sq_pos_of_ne_zero hs
  have hs2Eq : s ^ 2 = 1 - c ^ 2 := by linarith
  have hMulClean : s4StarGramMat c * s4StarGramInvMat c s = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
    · simp only [s4StarGramMat, s4StarGramInvMat, Matrix.mul_apply, Fin.sum_univ_five,
        Matrix.of_apply, Matrix.one_apply, Fin.isValue]
      norm_num
      field_simp [hs2]
      rw [hs2Eq]
      ring
  have hDiagPos : ∀ i : Fin 5, i ≠ 0 → 0 < s4StarGramInvMat c s i i := by
    intro i hi
    simp only [s4StarGramInvMat, Matrix.of_apply, hi, and_self, or_self, ↓reduceIte]
    positivity
  have hOff : ∀ i j : Fin 5, i ≠ 0 → j ≠ 0 → i ≠ j → s4StarGramInvMat c s i j = 0 := by
    intro i j hi hj hij
    simp [s4StarGramInvMat, hi, hj, hij]
  have hDef : 2 * Real.pi - 4 * Real.arccos 0 = 0 := by
    rw [Real.arccos_zero]; ring
  exact ⟨hMulClean, hDiagPos, hOff, hDef⟩

private theorem flat_star_gram_inverse_and_positive_deficit (a0 delta : ℝ)
    (ha0 : a0 ≠ 0) (hPos : 0 < delta) (hLt1 : delta < 1) :
    flatStarGramMat a0 delta * flatStarGramInvMat a0 delta = 1 ∧
    (∀ i : Fin 4, 0 < flatStarGramInvMat a0 delta i i) ∧
    (∀ i j : Fin 4, i ≠ j →
      -(flatStarGramInvMat a0 delta i j) /
        Real.sqrt (flatStarGramInvMat a0 delta i i * flatStarGramInvMat a0 delta j j) =
      flatStarCosDihedral delta) ∧
    0 < flatStarCosDihedral delta ∧
    flatStarCosDihedral delta < 1 ∧
    flatStarDeficitAngle delta = 4 * Real.arcsin (flatStarCosDihedral delta) ∧
    0 < flatStarDeficitAngle delta := by
  have ha02 : a0 ^ 2 ≠ 0 := pow_ne_zero 2 ha0
  have ha02Pos : 0 < a0 ^ 2 := sq_pos_of_ne_zero ha0
  have h1mdPos : 0 < 1 - delta := by linarith
  have h1p2dPos : 0 < 1 + 2 * delta := by linarith
  have h1p3dPos : 0 < 1 + 3 * delta := by linarith
  have h1md : 1 - delta ≠ 0 := ne_of_gt h1mdPos
  have h1p2d : 1 + 2 * delta ≠ 0 := ne_of_gt h1p2dPos
  have h1p3d : 1 + 3 * delta ≠ 0 := ne_of_gt h1p3dPos
  have hMul : flatStarGramMat a0 delta * flatStarGramInvMat a0 delta = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
    · simp only [flatStarGramMat, flatStarGramInvMat, Matrix.mul_apply, Fin.sum_univ_four,
        Matrix.of_apply, Matrix.one_apply, Fin.isValue]
      norm_num
      field_simp [ha02, h1md, h1p3d]
      ring
  have hDiagFormula : ∀ i : Fin 4,
      flatStarGramInvMat a0 delta i i =
      (1 + 2 * delta) / (a0 ^ 2 * (1 - delta) * (1 + 3 * delta)) := by
    intro i
    simp only [flatStarGramInvMat, Matrix.of_apply, ↓reduceIte]
    field_simp [ha02, h1md, h1p3d]
    ring
  have hDiagPos : ∀ i : Fin 4, 0 < flatStarGramInvMat a0 delta i i := by
    intro i
    rw [hDiagFormula i]
    positivity
  have hDihedral : ∀ i j : Fin 4, i ≠ j →
      -(flatStarGramInvMat a0 delta i j) /
        Real.sqrt (flatStarGramInvMat a0 delta i i * flatStarGramInvMat a0 delta j j) =
      flatStarCosDihedral delta := by
    intro i j hij
    have hEqDiag : flatStarGramInvMat a0 delta j j = flatStarGramInvMat a0 delta i i := by
      rw [hDiagFormula i, hDiagFormula j]
    rw [hEqDiag, ← sq, Real.sqrt_sq (le_of_lt (hDiagPos i)), hDiagFormula i]
    simp only [flatStarGramInvMat, Matrix.of_apply, hij, ↓reduceIte, flatStarCosDihedral]
    field_simp [ha02, h1md, h1p2d, h1p3d]
    ring
  have hCosPos : 0 < flatStarCosDihedral delta := by
    unfold flatStarCosDihedral; positivity
  have hCosLt1 : flatStarCosDihedral delta < 1 := by
    unfold flatStarCosDihedral
    rw [div_lt_one h1p2dPos]
    linarith
  have hArcsin : flatStarDeficitAngle delta = 4 * Real.arcsin (flatStarCosDihedral delta) := by
    unfold flatStarDeficitAngle
    rw [Real.arccos_eq_pi_div_two_sub_arcsin]
    ring
  have hDefPos : 0 < flatStarDeficitAngle delta := by
    rw [hArcsin]
    have hAs : 0 < Real.arcsin (flatStarCosDihedral delta) := by
      rw [Real.arcsin_pos]
      exact hCosPos
    linarith
  exact ⟨hMul, hDiagPos, hDihedral, hCosPos, hCosLt1, hArcsin, hDefPos⟩

private theorem s4_chordal_edge_link_and_flat_deficit_scaling :
    -- (a) Exact S^4(R_0) 16-cell star spherical vertices and chordal edge-length derivation of delta
    (∀ R0 phi : ℝ, 0 < R0 → 0 < phi → phi < Real.pi / 2 →
      let north : Fin 5 → ℝ := ![0, 0, 0, 0, R0]
      let v1 : Fin 5 → ℝ := ![R0 * Real.sin phi, 0, 0, 0, R0 * Real.cos phi]
      let v2 : Fin 5 → ℝ := ![0, R0 * Real.sin phi, 0, 0, R0 * Real.cos phi]
      let aRadSq := ∑ i : Fin 5, (v1 i - north i) ^ 2
      let bBdrySq := ∑ i : Fin 5, (v1 i - v2 i) ^ 2
      let deltaChord := 1 - bBdrySq / (2 * aRadSq)
      (∑ i : Fin 5, north i ^ 2 = R0 ^ 2) ∧
      (∑ i : Fin 5, v1 i ^ 2 = R0 ^ 2) ∧
      (∑ i : Fin 5, north i * v1 i = R0 ^ 2 * Real.cos phi) ∧
      (∑ i : Fin 5, v1 i * v2 i = R0 ^ 2 * Real.cos phi ^ 2) ∧
      aRadSq = 2 * R0 ^ 2 * (1 - Real.cos phi) ∧
      0 < aRadSq ∧
      bBdrySq = aRadSq * (1 + Real.cos phi) ∧
      (∑ i : Fin 5, (v1 i - north i) * (v2 i - north i) = aRadSq * deltaChord) ∧
      deltaChord = (1 - Real.cos phi) / 2 ∧
      deltaChord = Real.sin (phi / 2) ^ 2 ∧
      0 < deltaChord ∧ deltaChord < 1 / 2 ∧ deltaChord ≤ phi ^ 2 / 4) ∧
    -- (b) Exact non-vacuous analytic scaling of flatStarDeficitAngle and its square (O(K^2 a_0^4))
    (flatStarDeficitAngle 0 = 0 ∧
     HasDerivAt flatStarDeficitAngle 4 0 ∧
     HasDerivAt (fun delta => flatStarDeficitAngle delta ^ 2) 0 0 ∧
     (∀ delta : ℝ, 0 < delta → delta < 1 →
       4 * (delta / (1 + 2 * delta)) ≤ flatStarDeficitAngle delta ∧
       flatStarDeficitAngle delta ≤ 8 * delta ∧
       16 * (delta / (1 + 2 * delta)) ^ 2 ≤ flatStarDeficitAngle delta ^ 2 ∧
       flatStarDeficitAngle delta ^ 2 ≤ 64 * delta ^ 2) ∧
     (∀ R0 a0 : ℝ, 0 < R0 → 0 < a0 → a0 / R0 < Real.pi / 2 →
       flatStarDeficitAngle ((1 - Real.cos (a0 / R0)) / 2) ^ 2 ≤ 4 * (a0 / R0) ^ 4)) := by
  have hS4Chord : ∀ R0 phi : ℝ, 0 < R0 → 0 < phi → phi < Real.pi / 2 →
      let north : Fin 5 → ℝ := ![0, 0, 0, 0, R0]
      let v1 : Fin 5 → ℝ := ![R0 * Real.sin phi, 0, 0, 0, R0 * Real.cos phi]
      let v2 : Fin 5 → ℝ := ![0, R0 * Real.sin phi, 0, 0, R0 * Real.cos phi]
      let aRadSq := ∑ i : Fin 5, (v1 i - north i) ^ 2
      let bBdrySq := ∑ i : Fin 5, (v1 i - v2 i) ^ 2
      let deltaChord := 1 - bBdrySq / (2 * aRadSq)
      (∑ i : Fin 5, north i ^ 2 = R0 ^ 2) ∧
      (∑ i : Fin 5, v1 i ^ 2 = R0 ^ 2) ∧
      (∑ i : Fin 5, north i * v1 i = R0 ^ 2 * Real.cos phi) ∧
      (∑ i : Fin 5, v1 i * v2 i = R0 ^ 2 * Real.cos phi ^ 2) ∧
      aRadSq = 2 * R0 ^ 2 * (1 - Real.cos phi) ∧
      0 < aRadSq ∧
      bBdrySq = aRadSq * (1 + Real.cos phi) ∧
      (∑ i : Fin 5, (v1 i - north i) * (v2 i - north i) = aRadSq * deltaChord) ∧
      deltaChord = (1 - Real.cos phi) / 2 ∧
      deltaChord = Real.sin (phi / 2) ^ 2 ∧
      0 < deltaChord ∧ deltaChord < 1 / 2 ∧ deltaChord ≤ phi ^ 2 / 4 := by
    intro R0 phi hR0 hPhiPos hPhiLt
    dsimp only
    have hsc := Real.sin_sq_add_cos_sq phi
    have hCosPos : 0 < Real.cos phi :=
      Real.cos_pos_of_mem_Ioo ⟨by linarith [Real.pi_pos], hPhiLt⟩
    have hCosLt1 : Real.cos phi < 1 := by
      have hAnti := Real.strictAntiOn_cos (Set.left_mem_Icc.mpr Real.pi_pos.le)
        ⟨le_of_lt hPhiPos, by linarith [Real.pi_pos]⟩ hPhiPos
      simpa using hAnti
    have hRad :
        (∑ i : Fin 5, ((![R0 * Real.sin phi, 0, 0, 0, R0 * Real.cos phi] : Fin 5 → ℝ) i -
          (![0, 0, 0, 0, R0] : Fin 5 → ℝ) i) ^ 2) =
        2 * R0 ^ 2 * (1 - Real.cos phi) := by
      simp only [Fin.sum_univ_five, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
      nlinarith [hsc]
    have hRadPos :
        0 < ∑ i : Fin 5, ((![R0 * Real.sin phi, 0, 0, 0, R0 * Real.cos phi] : Fin 5 → ℝ) i -
          (![0, 0, 0, 0, R0] : Fin 5 → ℝ) i) ^ 2 := by
      rw [hRad]
      have h1mc : 0 < 1 - Real.cos phi := by linarith
      positivity
    have hBdry :
        (∑ i : Fin 5, ((![R0 * Real.sin phi, 0, 0, 0, R0 * Real.cos phi] : Fin 5 → ℝ) i -
          (![0, R0 * Real.sin phi, 0, 0, R0 * Real.cos phi] : Fin 5 → ℝ) i) ^ 2) =
        (∑ i : Fin 5, ((![R0 * Real.sin phi, 0, 0, 0, R0 * Real.cos phi] : Fin 5 → ℝ) i -
          (![0, 0, 0, 0, R0] : Fin 5 → ℝ) i) ^ 2) * (1 + Real.cos phi) := by
      rw [hRad]
      simp only [Fin.sum_univ_five, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
      nlinarith [hsc]
    have hRadNe :
        (∑ i : Fin 5, ((![R0 * Real.sin phi, 0, 0, 0, R0 * Real.cos phi] : Fin 5 → ℝ) i -
          (![0, 0, 0, 0, R0] : Fin 5 → ℝ) i) ^ 2) ≠ 0 := ne_of_gt hRadPos
    have hDeltaEq :
        1 - (∑ i : Fin 5, ((![R0 * Real.sin phi, 0, 0, 0, R0 * Real.cos phi] : Fin 5 → ℝ) i -
            (![0, R0 * Real.sin phi, 0, 0, R0 * Real.cos phi] : Fin 5 → ℝ) i) ^ 2) /
          (2 * ∑ i : Fin 5, ((![R0 * Real.sin phi, 0, 0, 0, R0 * Real.cos phi] : Fin 5 → ℝ) i -
            (![0, 0, 0, 0, R0] : Fin 5 → ℝ) i) ^ 2) =
        (1 - Real.cos phi) / 2 := by
      rw [hBdry]
      field_simp [hRadNe]
      ring
    have hGramOff :
        (∑ i : Fin 5, ((![R0 * Real.sin phi, 0, 0, 0, R0 * Real.cos phi] : Fin 5 → ℝ) i -
            (![0, 0, 0, 0, R0] : Fin 5 → ℝ) i) *
          ((![0, R0 * Real.sin phi, 0, 0, R0 * Real.cos phi] : Fin 5 → ℝ) i -
            (![0, 0, 0, 0, R0] : Fin 5 → ℝ) i)) =
        (∑ i : Fin 5, ((![R0 * Real.sin phi, 0, 0, 0, R0 * Real.cos phi] : Fin 5 → ℝ) i -
            (![0, 0, 0, 0, R0] : Fin 5 → ℝ) i) ^ 2) * ((1 - Real.cos phi) / 2) := by
      rw [hRad]
      simp only [Fin.sum_univ_five, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
      ring
    have hHalfSin : (1 - Real.cos phi) / 2 = Real.sin (phi / 2) ^ 2 := by
      have h2 := Real.cos_two_mul (phi / 2)
      have hsc2 := Real.sin_sq_add_cos_sq (phi / 2)
      rw [show 2 * (phi / 2) = phi by ring] at h2
      linarith
    have hSinBound : Real.sin (phi / 2) ^ 2 ≤ phi ^ 2 / 4 := by
      have hSinNonneg : 0 ≤ Real.sin (phi / 2) :=
        Real.sin_nonneg_of_nonneg_of_le_pi (by linarith) (by linarith [Real.pi_pos])
      have hSinLe : Real.sin (phi / 2) ≤ phi / 2 := Real.sin_le (by linarith)
      nlinarith
    refine ⟨by simp [Fin.sum_univ_five], ?_, by simp [Fin.sum_univ_five]; ring,
      by simp [Fin.sum_univ_five]; ring, hRad, hRadPos, hBdry, ?_, hDeltaEq, ?_, ?_, ?_, ?_⟩
    · simp only [Fin.sum_univ_five, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
      nlinarith [hsc]
    · rw [hDeltaEq]; exact hGramOff
    · rw [hDeltaEq, hHalfSin]
    · rw [hDeltaEq]; linarith
    · rw [hDeltaEq]; linarith
    · rw [hDeltaEq, hHalfSin]; exact hSinBound
  have hDef0 : flatStarDeficitAngle 0 = 0 := by
    unfold flatStarDeficitAngle flatStarCosDihedral
    simp [Real.arccos_zero]
    ring
  have hDerivDef : HasDerivAt flatStarDeficitAngle 4 0 := by
    have hFun : flatStarDeficitAngle = fun delta => 4 * Real.arcsin (flatStarCosDihedral delta) := by
      funext delta
      unfold flatStarDeficitAngle
      rw [Real.arccos_eq_pi_div_two_sub_arcsin]
      ring
    rw [hFun]
    have hDen : HasDerivAt (fun delta : ℝ => 1 + 2 * delta) 2 0 := by
      have h1 : HasDerivAt (fun delta : ℝ => 2 * delta) 2 0 := by
        simpa using (hasDerivAt_id (0 : ℝ)).const_mul 2
      simpa using h1.const_add 1
    have hCos : HasDerivAt flatStarCosDihedral 1 0 := by
      unfold flatStarCosDihedral
      have hq := (hasDerivAt_id (0 : ℝ)).div hDen (by norm_num)
      have hFunQ : (fun delta : ℝ => delta / (1 + 2 * delta)) =
          (id / fun delta : ℝ => 1 + 2 * delta) := by
        funext delta; rfl
      rw [hFunQ]
      simpa using hq
    have hAs : HasDerivAt Real.arcsin 1 (flatStarCosDihedral 0) := by
      have h0 : flatStarCosDihedral 0 = 0 := by unfold flatStarCosDihedral; norm_num
      rw [h0]
      have h := Real.hasDerivAt_arcsin (x := (0 : ℝ)) (by norm_num) (by norm_num)
      convert h using 1
      norm_num
    have hComp := (hAs.comp 0 hCos).const_mul (4 : ℝ)
    simpa [Function.comp] using hComp
  have hDerivDefSq : HasDerivAt (fun delta => flatStarDeficitAngle delta ^ 2) 0 0 := by
    have hSq : HasDerivAt (fun delta => flatStarDeficitAngle delta * flatStarDeficitAngle delta)
        (4 * flatStarDeficitAngle 0 + flatStarDeficitAngle 0 * 4) 0 :=
      hDerivDef.mul hDerivDef
    have hFunSq : (fun delta => flatStarDeficitAngle delta ^ 2) =
        fun delta => flatStarDeficitAngle delta * flatStarDeficitAngle delta := by
      funext delta; rw [sq]
    rw [hFunSq]
    rw [hDef0] at hSq
    simpa using hSq
  have hDefBounds : ∀ delta : ℝ, 0 < delta → delta < 1 →
      4 * (delta / (1 + 2 * delta)) ≤ flatStarDeficitAngle delta ∧
      flatStarDeficitAngle delta ≤ 8 * delta ∧
      16 * (delta / (1 + 2 * delta)) ^ 2 ≤ flatStarDeficitAngle delta ^ 2 ∧
      flatStarDeficitAngle delta ^ 2 ≤ 64 * delta ^ 2 := by
    intro delta hPos hLt1
    have h1p2d : 0 < 1 + 2 * delta := by linarith
    have huPos : 0 < flatStarCosDihedral delta := by unfold flatStarCosDihedral; positivity
    have huLt1 : flatStarCosDihedral delta < 1 := by
      unfold flatStarCosDihedral; rw [div_lt_one h1p2d]; linarith
    have huLeD : flatStarCosDihedral delta ≤ delta := by
      unfold flatStarCosDihedral
      rw [div_le_iff₀ h1p2d]
      nlinarith
    have hArcsinEq : flatStarDeficitAngle delta = 4 * Real.arcsin (flatStarCosDihedral delta) := by
      unfold flatStarDeficitAngle
      rw [Real.arccos_eq_pi_div_two_sub_arcsin]
      ring
    set x := Real.arcsin (flatStarCosDihedral delta)
    have hxNonneg : 0 ≤ x := Real.arcsin_nonneg.mpr (le_of_lt huPos)
    have hxLePi2 : x ≤ Real.pi / 2 := Real.arcsin_le_pi_div_two _
    have hSinX : Real.sin x = flatStarCosDihedral delta :=
      Real.sin_arcsin (by linarith) (le_of_lt huLt1)
    have hLo : 4 * (delta / (1 + 2 * delta)) ≤ flatStarDeficitAngle delta := by
      rw [hArcsinEq]
      have hLe : flatStarCosDihedral delta ≤ x := by
        rw [← hSinX]; exact Real.sin_le hxNonneg
      unfold flatStarCosDihedral at hLe
      linarith
    have hHi : flatStarDeficitAngle delta ≤ 8 * delta := by
      rw [hArcsinEq]
      have hMulSin := Real.mul_le_sin hxNonneg hxLePi2
      rw [hSinX] at hMulSin
      have hPiPos : 0 < Real.pi := Real.pi_pos
      have hPiLt4 : Real.pi < 4 := Real.pi_lt_four
      have hxLe : x ≤ (Real.pi / 2) * flatStarCosDihedral delta := by
        have h1 : 2 * x ≤ Real.pi * flatStarCosDihedral delta := by
          have := mul_le_mul_of_nonneg_left hMulSin (le_of_lt hPiPos)
          have hCancel : Real.pi * (2 / Real.pi * x) = 2 * x := by field_simp [ne_of_gt hPiPos]
          linarith
        linarith
      have hxLe2d : x ≤ 2 * delta := by nlinarith
      linarith
    have hLoPos : 0 ≤ 4 * (delta / (1 + 2 * delta)) := by positivity
    have hDefNonneg : 0 ≤ flatStarDeficitAngle delta := by linarith
    refine ⟨hLo, hHi, ?_, ?_⟩
    · nlinarith
    · nlinarith
  have hS4DefSq : ∀ R0 a0 : ℝ, 0 < R0 → 0 < a0 → a0 / R0 < Real.pi / 2 →
      flatStarDeficitAngle ((1 - Real.cos (a0 / R0)) / 2) ^ 2 ≤ 4 * (a0 / R0) ^ 4 := by
    intro R0 a0 hR0 ha0 hPhiLt
    have hPhiPos : 0 < a0 / R0 := div_pos ha0 hR0
    have hC := hS4Chord R0 (a0 / R0) hR0 hPhiPos hPhiLt
    have hDeltaEq : 1 - (∑ i : Fin 5, ((![R0 * Real.sin (a0 / R0), 0, 0, 0, R0 * Real.cos (a0 / R0)] : Fin 5 → ℝ) i -
          (![0, R0 * Real.sin (a0 / R0), 0, 0, R0 * Real.cos (a0 / R0)] : Fin 5 → ℝ) i) ^ 2) /
        (2 * ∑ i : Fin 5, ((![R0 * Real.sin (a0 / R0), 0, 0, 0, R0 * Real.cos (a0 / R0)] : Fin 5 → ℝ) i -
          (![0, 0, 0, 0, R0] : Fin 5 → ℝ) i) ^ 2) = (1 - Real.cos (a0 / R0)) / 2 :=
      hC.2.2.2.2.2.2.2.2.1
    have hDeltaPos : 0 < (1 - Real.cos (a0 / R0)) / 2 := by
      rw [← hDeltaEq]; exact hC.2.2.2.2.2.2.2.2.2.2.1
    have hDeltaLtHalf : (1 - Real.cos (a0 / R0)) / 2 < 1 / 2 := by
      rw [← hDeltaEq]; exact hC.2.2.2.2.2.2.2.2.2.2.2.1
    have hDeltaLe : (1 - Real.cos (a0 / R0)) / 2 ≤ (a0 / R0) ^ 2 / 4 := by
      rw [← hDeltaEq]; exact hC.2.2.2.2.2.2.2.2.2.2.2.2
    have hSq64 := (hDefBounds ((1 - Real.cos (a0 / R0)) / 2) hDeltaPos (by linarith)).2.2.2
    have hSqBound : ((1 - Real.cos (a0 / R0)) / 2) ^ 2 ≤ ((a0 / R0) ^ 2 / 4) ^ 2 := by
      nlinarith
    linarith
  exact ⟨hS4Chord, ⟨hDef0, hDerivDef, hDerivDefSq, hDefBounds, hS4DefSq⟩⟩

/--
Scope: Formalizes finite-`a₀` nonlinear non-Abelian discrete Bianchi identities, multivariable
chain-rule Regge diffeomorphism zero modes, exact `S⁴` vs flat 16-cell star dihedral geometry,
and direct `S⁴` chordal edge-length derivation of the flat-simplex `O(K a₀²)` deficit angle
(and `O(K² a₀⁴)` squared deficit scaling):
1. Exact unconditional finite-`a₀` nonlinear curved non-Abelian discrete Bianchi identities
   `tetraBianchiProduct = 1` (`4` faces of `∂Δ₃`) and `octaBianchiProduct = 1` (`8` faces of the
   dual 24-cell `∂O₃`) for ANY group `G`, instantiated for ALL `SO(4)` and ALL `SO⁺(3, 1)` matrix
   connections, with explicit non-commuting `O(1)` curvature witnesses in both `SO(4)` and `SO⁺(3, 1)`.
2. Genuine multivariable chain-rule (`HasFDerivAt.comp_hasDerivAt`) finite-`a₀` Regge zero-mode
   and linearized Bianchi theorem: given `HasFDerivAt g (Matrix.toLin' H).toContinuousLinearMap ℓ₀`
   and vertex-displacement orbits `γ` with `γ 0 = ℓ₀`, `HasDerivAt γ (J.mulVec ξ) 0`, and
   `∀ t, g (γ t) = 0`, proves `H * J = 0` and `∀ δℓ, Jᵀ *ᵥ (H *ᵥ δℓ) = 0`, and from an explicit
   shift-invariant action `∀ t, S (γ t) = S (γ 0)` with `HasFDerivAt S (dotLinearMap (g ℓ))`, derives
   BOTH `∀ t, ∑ e, g (γ t) e * γ' t e = 0` AND `(γ' 0) ⬝ᵥ (H.mulVec (γ' 0)) = 0`.
3. Exact closed-form `S⁴(R₀)` 16-cell star theorem: the `5 × 5` spherical Gram matrix `G_{ij} =
   cos(ℓ_{ij} / R₀)` has exact inverse `H = G⁻¹` with positive interior diagonals `H_{ii} > 0`
   (`i ≠ 0`) and vanishing interior off-diagonal entries `H_{ij} = 0` (`1 ≤ i ≠ j ≤ 4`), yielding
   exact spherical dihedral angles `θ^{S⁴} = π / 2` and `ε^{S⁴}_t = 2 π - 4 θ^{S⁴} = 0` identically
   for ALL finite curvature `K > 0`. Conversely, for flat simplices on `S⁴(R₀)` chordal edges
   (`a_rad² = 2 R₀² (1 - cos φ)`, `b_bdry² = a_rad² (1 + cos φ)`, `δ_chord = 1 - b_bdry² / (2 a_rad²) =
   (1 - cos φ) / 2 = sin²(φ / 2) ∈ (0, 1/2)`), proves `M * M⁻¹ = 1`, `M⁻¹_{ii} > 0`, the exact
   dihedral-cosine identity `-M⁻¹_{ij} / √(M⁻¹_{ii} M⁻¹_{jj}) = δ / (1 + 2 δ)`, exact
   `flatStarDeficitAngle 0 = 0`, `HasDerivAt flatStarDeficitAngle 4 0`,
   `HasDerivAt (fun δ => flatStarDeficitAngle δ ^ 2) 0 0`, and the explicit `S⁴` chordal bound
   `flatStarDeficitAngle δ_chord ^ 2 ≤ 4 (a₀ / R₀)⁴` (`O(K² a₀⁴)`).

Does not prove: The periodic `N = 2` `480 × 480` 4D `D₄` Regge Hessian numerical eigenspectrum,
the full curved-background 16-cell star numerical Hessian eigenvalue scaling
`|λ_diffeo| ∝ K^{1.995} ∝ ε^{2.006}` (`O(K² a₀⁴)`), or elimination of the residual `O(a₀⁴ R²)` lift
on generic inhomogeneous curved 4D metrics with non-constant Weyl curvature (all verified
numerically in the companion deterministic TypeScript laboratory rather than formalized in Lean).
-/
theorem thm_rldb_finite_a0_discrete_bianchi_so4_so31_and_bahr_dittrich_zero_modes :
    -- (1) Exact unconditional nonlinear non-Abelian Bianchi on dDelta_3 (4 faces) and dO_3 (8 faces)
    ((∀ (G : Type) [Group G] (g01 g02 g03 g12 g13 g23 : G),
        tetraBianchiProduct g01 g02 g03 g12 g13 g23 = 1) ∧
     (∀ (G : Type) [Group G] (g01 g02 g03 g04 g12 g23 g34 g41 g51 g52 g53 g54 : G),
        octaBianchiProduct g01 g02 g03 g04 g12 g23 g34 g41 g51 g52 g53 g54 = 1) ∧
     (∀ g01 g02 g03 g12 g13 g23 : Matrix (Fin 4) (Fin 4) ℝ,
        IsSO4 g01 → IsSO4 g02 → IsSO4 g03 → IsSO4 g12 → IsSO4 g13 → IsSO4 g23 →
        mat4TetraBianchi g01 g02 g03 g12 g13 g23
          (so4Inv g01) (so4Inv g02) (so4Inv g03) (so4Inv g12) (so4Inv g13) (so4Inv g23) = 1) ∧
     (∀ g01 g02 g03 g12 g13 g23 : Matrix (Fin 4) (Fin 4) ℝ,
        IsSO31Plus g01 → IsSO31Plus g02 → IsSO31Plus g03 →
        IsSO31Plus g12 → IsSO31Plus g13 → IsSO31Plus g23 →
        mat4TetraBianchi g01 g02 g03 g12 g13 g23
          (so31Inv g01) (so31Inv g02) (so31Inv g03) (so31Inv g12) (so31Inv g13) (so31Inv g23) = 1) ∧
     (∀ g01 g02 g03 g04 g12 g23 g34 g41 g51 g52 g53 g54 : Matrix (Fin 4) (Fin 4) ℝ,
        IsSO4 g01 → IsSO4 g02 → IsSO4 g03 → IsSO4 g04 →
        IsSO4 g12 → IsSO4 g23 → IsSO4 g34 → IsSO4 g41 →
        IsSO4 g51 → IsSO4 g52 → IsSO4 g53 → IsSO4 g54 →
        mat4OctaBianchi g01 g02 g03 g04 g12 g23 g34 g41 g51 g52 g53 g54
          (so4Inv g01) (so4Inv g02) (so4Inv g03) (so4Inv g04)
          (so4Inv g12) (so4Inv g23) (so4Inv g34) (so4Inv g41)
          (so4Inv g51) (so4Inv g52) (so4Inv g53) (so4Inv g54) = 1) ∧
     (∀ g01 g02 g03 g04 g12 g23 g34 g41 g51 g52 g53 g54 : Matrix (Fin 4) (Fin 4) ℝ,
        IsSO31Plus g01 → IsSO31Plus g02 → IsSO31Plus g03 → IsSO31Plus g04 →
        IsSO31Plus g12 → IsSO31Plus g23 → IsSO31Plus g34 → IsSO31Plus g41 →
        IsSO31Plus g51 → IsSO31Plus g52 → IsSO31Plus g53 → IsSO31Plus g54 →
        mat4OctaBianchi g01 g02 g03 g04 g12 g23 g34 g41 g51 g52 g53 g54
          (so31Inv g01) (so31Inv g02) (so31Inv g03) (so31Inv g04)
          (so31Inv g12) (so31Inv g23) (so31Inv g34) (so31Inv g41)
          (so31Inv g51) (so31Inv g52) (so31Inv g53) (so31Inv g54) = 1) ∧
     (IsSO4 rot01SO4 ∧ IsSO4 rot12SO4 ∧ rot01SO4 * rot12SO4 ≠ rot12SO4 * rot01SO4 ∧
      IsSO31Plus boostXyMat ∧ IsSO31Plus boostYzMat ∧
      boostXyMat * boostYzMat ≠ boostYzMat * boostXyMat)) ∧
    -- (2) Genuine multivariable chain-rule Regge zero modes (H * J = 0), linearized Bianchi,
    --     and shift-invariant action second variation (gamma'(0) . (H gamma'(0)) = 0)
    ((∀ {E D : ℕ} (g : (Fin E → ℝ) → (Fin E → ℝ)) (ℓ₀ : Fin E → ℝ)
        (H : Matrix (Fin E) (Fin E) ℝ) (J : Matrix (Fin E) (Fin D) ℝ),
        Hᵀ = H →
        HasFDerivAt g (Matrix.toLin' H).toContinuousLinearMap ℓ₀ →
        (∀ ξ : Fin D → ℝ, ∃ γ : ℝ → (Fin E → ℝ),
          γ 0 = ℓ₀ ∧ HasDerivAt γ (J.mulVec ξ) 0 ∧ (∀ t : ℝ, g (γ t) = 0)) →
        H * J = 0 ∧ (∀ δℓ : Fin E → ℝ, Jᵀ.mulVec (H.mulVec δℓ) = 0)) ∧
     (∀ {E : ℕ} (S : (Fin E → ℝ) → ℝ) (g : (Fin E → ℝ) → (Fin E → ℝ))
        (H : Matrix (Fin E) (Fin E) ℝ) (γ γ' : ℝ → (Fin E → ℝ)) (a : Fin E → ℝ),
        (∀ ℓ : Fin E → ℝ, HasFDerivAt S (dotLinearMap (g ℓ)).toContinuousLinearMap ℓ) →
        HasFDerivAt g (Matrix.toLin' H).toContinuousLinearMap (γ 0) →
        (∀ t : ℝ, HasDerivAt γ (γ' t) t) →
        HasDerivAt γ' a 0 →
        g (γ 0) = 0 →
        (∀ t : ℝ, S (γ t) = S (γ 0)) →
        (∀ t : ℝ, ∑ e : Fin E, g (γ t) e * γ' t e = 0) ∧
        dotProduct (γ' 0) (H.mulVec (γ' 0)) = 0)) ∧
    -- (3) Exact S^4(R_0) curved-simplex zero deficit, direct flat dihedral identity, S^4 chordal link,
    --     and non-vacuous analytic scaling of flatStarDeficitAngle (O(K a_0^2)) and its square (O(K^2 a_0^4))
    ((∀ c s : ℝ, c ^ 2 + s ^ 2 = 1 → s ≠ 0 →
        s4StarGramMat c * s4StarGramInvMat c s = 1 ∧
        (∀ i : Fin 5, i ≠ 0 → 0 < s4StarGramInvMat c s i i) ∧
        (∀ i j : Fin 5, i ≠ 0 → j ≠ 0 → i ≠ j → s4StarGramInvMat c s i j = 0) ∧
        2 * Real.pi - 4 * Real.arccos 0 = 0) ∧
     (∀ a0 delta : ℝ, a0 ≠ 0 → 0 < delta → delta < 1 →
        flatStarGramMat a0 delta * flatStarGramInvMat a0 delta = 1 ∧
        (∀ i : Fin 4, 0 < flatStarGramInvMat a0 delta i i) ∧
        (∀ i j : Fin 4, i ≠ j →
          -(flatStarGramInvMat a0 delta i j) /
            Real.sqrt (flatStarGramInvMat a0 delta i i * flatStarGramInvMat a0 delta j j) =
          flatStarCosDihedral delta) ∧
        0 < flatStarCosDihedral delta ∧ flatStarCosDihedral delta < 1 ∧
        flatStarDeficitAngle delta = 4 * Real.arcsin (flatStarCosDihedral delta) ∧
        0 < flatStarDeficitAngle delta) ∧
     (∀ R0 phi : ℝ, 0 < R0 → 0 < phi → phi < Real.pi / 2 →
        let north : Fin 5 → ℝ := ![0, 0, 0, 0, R0]
        let v1 : Fin 5 → ℝ := ![R0 * Real.sin phi, 0, 0, 0, R0 * Real.cos phi]
        let v2 : Fin 5 → ℝ := ![0, R0 * Real.sin phi, 0, 0, R0 * Real.cos phi]
        let aRadSq := ∑ i : Fin 5, (v1 i - north i) ^ 2
        let bBdrySq := ∑ i : Fin 5, (v1 i - v2 i) ^ 2
        let deltaChord := 1 - bBdrySq / (2 * aRadSq)
        (∑ i : Fin 5, north i ^ 2 = R0 ^ 2) ∧
        (∑ i : Fin 5, v1 i ^ 2 = R0 ^ 2) ∧
        (∑ i : Fin 5, north i * v1 i = R0 ^ 2 * Real.cos phi) ∧
        (∑ i : Fin 5, v1 i * v2 i = R0 ^ 2 * Real.cos phi ^ 2) ∧
        aRadSq = 2 * R0 ^ 2 * (1 - Real.cos phi) ∧
        0 < aRadSq ∧
        bBdrySq = aRadSq * (1 + Real.cos phi) ∧
        (∑ i : Fin 5, (v1 i - north i) * (v2 i - north i) = aRadSq * deltaChord) ∧
        deltaChord = (1 - Real.cos phi) / 2 ∧
        deltaChord = Real.sin (phi / 2) ^ 2 ∧
        0 < deltaChord ∧ deltaChord < 1 / 2 ∧ deltaChord ≤ phi ^ 2 / 4) ∧
     (flatStarDeficitAngle 0 = 0 ∧
      HasDerivAt flatStarDeficitAngle 4 0 ∧
      HasDerivAt (fun delta => flatStarDeficitAngle delta ^ 2) 0 0 ∧
      (∀ delta : ℝ, 0 < delta → delta < 1 →
        4 * (delta / (1 + 2 * delta)) ≤ flatStarDeficitAngle delta ∧
        flatStarDeficitAngle delta ≤ 8 * delta ∧
        16 * (delta / (1 + 2 * delta)) ^ 2 ≤ flatStarDeficitAngle delta ^ 2 ∧
        flatStarDeficitAngle delta ^ 2 ≤ 64 * delta ^ 2) ∧
      (∀ R0 a0 : ℝ, 0 < R0 → 0 < a0 → a0 / R0 < Real.pi / 2 →
        flatStarDeficitAngle ((1 - Real.cos (a0 / R0)) / 2) ^ 2 ≤ 4 * (a0 / R0) ^ 4))) := by
  have hSO4Tetra :
      ∀ g01 g02 g03 g12 g13 g23 : Matrix (Fin 4) (Fin 4) ℝ,
        IsSO4 g01 → IsSO4 g02 → IsSO4 g03 → IsSO4 g12 → IsSO4 g13 → IsSO4 g23 →
        mat4TetraBianchi g01 g02 g03 g12 g13 g23
          (so4Inv g01) (so4Inv g02) (so4Inv g03) (so4Inv g12) (so4Inv g13) (so4Inv g23) = 1 := by
    intro g01 g02 g03 g12 g13 g23 h01 h02 h03 h12 h13 h23
    exact mat4TetraBianchi_eq_one g01 g02 g03 g12 g13 g23 _ _ _ _ _ _
      (so4_mul_inv_both h01).2 (so4_mul_inv_both h01).1
      (so4_mul_inv_both h02).1 (so4_mul_inv_both h03).1
      (so4_mul_inv_both h12).2 (so4_mul_inv_both h13).1 (so4_mul_inv_both h23).2
  have hSO31Tetra :
      ∀ g01 g02 g03 g12 g13 g23 : Matrix (Fin 4) (Fin 4) ℝ,
        IsSO31Plus g01 → IsSO31Plus g02 → IsSO31Plus g03 →
        IsSO31Plus g12 → IsSO31Plus g13 → IsSO31Plus g23 →
        mat4TetraBianchi g01 g02 g03 g12 g13 g23
          (so31Inv g01) (so31Inv g02) (so31Inv g03) (so31Inv g12) (so31Inv g13) (so31Inv g23) = 1 := by
    intro g01 g02 g03 g12 g13 g23 h01 h02 h03 h12 h13 h23
    exact mat4TetraBianchi_eq_one g01 g02 g03 g12 g13 g23 _ _ _ _ _ _
      (so31_mul_inv_both h01).2 (so31_mul_inv_both h01).1
      (so31_mul_inv_both h02).1 (so31_mul_inv_both h03).1
      (so31_mul_inv_both h12).2 (so31_mul_inv_both h13).1 (so31_mul_inv_both h23).2
  have hSO4Octa :
      ∀ g01 g02 g03 g04 g12 g23 g34 g41 g51 g52 g53 g54 : Matrix (Fin 4) (Fin 4) ℝ,
        IsSO4 g01 → IsSO4 g02 → IsSO4 g03 → IsSO4 g04 →
        IsSO4 g12 → IsSO4 g23 → IsSO4 g34 → IsSO4 g41 →
        IsSO4 g51 → IsSO4 g52 → IsSO4 g53 → IsSO4 g54 →
        mat4OctaBianchi g01 g02 g03 g04 g12 g23 g34 g41 g51 g52 g53 g54
          (so4Inv g01) (so4Inv g02) (so4Inv g03) (so4Inv g04)
          (so4Inv g12) (so4Inv g23) (so4Inv g34) (so4Inv g41)
          (so4Inv g51) (so4Inv g52) (so4Inv g53) (so4Inv g54) = 1 := by
    intro g01 g02 g03 g04 g12 g23 g34 g41 g51 g52 g53 g54
      h01 h02 h03 h04 h12 h23 h34 h41 h51 h52 h53 h54
    exact mat4OctaBianchi_eq_one g01 g02 g03 g04 g12 g23 g34 g41 g51 g52 g53 g54
      _ _ _ _ _ _ _ _ _ _ _ _
      (so4_mul_inv_both h01).2 (so4_mul_inv_both h01).1
      (so4_mul_inv_both h02).1 (so4_mul_inv_both h03).1 (so4_mul_inv_both h04).1
      (so4_mul_inv_both h12).2 (so4_mul_inv_both h23).2 (so4_mul_inv_both h34).2 (so4_mul_inv_both h41).2
      (so4_mul_inv_both h51).2 (so4_mul_inv_both h51).1
      (so4_mul_inv_both h52).1 (so4_mul_inv_both h53).1 (so4_mul_inv_both h54).1
  have hSO31Octa :
      ∀ g01 g02 g03 g04 g12 g23 g34 g41 g51 g52 g53 g54 : Matrix (Fin 4) (Fin 4) ℝ,
        IsSO31Plus g01 → IsSO31Plus g02 → IsSO31Plus g03 → IsSO31Plus g04 →
        IsSO31Plus g12 → IsSO31Plus g23 → IsSO31Plus g34 → IsSO31Plus g41 →
        IsSO31Plus g51 → IsSO31Plus g52 → IsSO31Plus g53 → IsSO31Plus g54 →
        mat4OctaBianchi g01 g02 g03 g04 g12 g23 g34 g41 g51 g52 g53 g54
          (so31Inv g01) (so31Inv g02) (so31Inv g03) (so31Inv g04)
          (so31Inv g12) (so31Inv g23) (so31Inv g34) (so31Inv g41)
          (so31Inv g51) (so31Inv g52) (so31Inv g53) (so31Inv g54) = 1 := by
    intro g01 g02 g03 g04 g12 g23 g34 g41 g51 g52 g53 g54
      h01 h02 h03 h04 h12 h23 h34 h41 h51 h52 h53 h54
    exact mat4OctaBianchi_eq_one g01 g02 g03 g04 g12 g23 g34 g41 g51 g52 g53 g54
      _ _ _ _ _ _ _ _ _ _ _ _
      (so31_mul_inv_both h01).2 (so31_mul_inv_both h01).1
      (so31_mul_inv_both h02).1 (so31_mul_inv_both h03).1 (so31_mul_inv_both h04).1
      (so31_mul_inv_both h12).2 (so31_mul_inv_both h23).2 (so31_mul_inv_both h34).2 (so31_mul_inv_both h41).2
      (so31_mul_inv_both h51).2 (so31_mul_inv_both h51).1
      (so31_mul_inv_both h52).1 (so31_mul_inv_both h53).1 (so31_mul_inv_both h54).1
  have hS4Link := s4_chordal_edge_link_and_flat_deficit_scaling
  exact ⟨⟨fun G _ => tetraBianchiProduct_eq_one,
          fun G _ => octaBianchiProduct_eq_one,
          hSO4Tetra, hSO31Tetra, hSO4Octa, hSO31Octa,
          noncommuting_so4_and_so31_witnesses⟩,
         ⟨fun g ℓ₀ H J hS hDg hO => regge_zero_modes_and_linearized_bianchi g ℓ₀ H J hS hDg hO,
          fun S g H γ γ' a hS hDg hγ hγ' hSt hSh =>
            shift_invariant_action_second_variation_zero S g H γ γ' a hS hDg hγ hγ' hSt hSh⟩,
         ⟨s4_star_gram_inverse_and_exact_zero_deficit,
          flat_star_gram_inverse_and_positive_deficit,
          hS4Link.1, hS4Link.2⟩⟩


/-! ## Section 3: 5D `SO(4, 2)` `su(2, 2)` Clifford Algebra, Off-Shell Bianchi, Lovelock-CS Matching, and `AdS₅` Kinetic Degeneracy -/

/-- 5D Minkowski metric diagonal `η₅ = (-1, +1, +1, +1, +1)`. -/
def eta5 (a : Fin 5) : ℝ :=
  if a = 0 then -1 else 1

/-- 6D `AdS₅` conformal metric diagonal `η₆ = (-1, +1, +1, +1, +1, -1)`. -/
def eta6 (a : Fin 6) : ℝ :=
  if a = 0 ∨ a = 5 then -1 else 1

/-- Explicit `4 × 4` chiral 5D gamma matrices `Γ₀..Γ₄` satisfying `{Γ_A, Γ_B} = 2 η₅(A) δ_{AB} I₄`. -/
def gamma5D (a : Fin 5) : Matrix (Fin 4) (Fin 4) ℂ :=
  match a with
  | 0 => !![0, 0, Complex.I, 0; 0, 0, 0, Complex.I; Complex.I, 0, 0, 0; 0, Complex.I, 0, 0]
  | 1 => !![0, 0, 0, Complex.I; 0, 0, Complex.I, 0; 0, -Complex.I, 0, 0; -Complex.I, 0, 0, 0]
  | 2 => !![0, 0, 0, 1; 0, 0, -1, 0; 0, -1, 0, 0; 1, 0, 0, 0]
  | 3 => !![0, 0, Complex.I, 0; 0, 0, 0, -Complex.I; -Complex.I, 0, 0, 0; 0, Complex.I, 0, 0]
  | 4 => !![1, 0, 0, 0; 0, 1, 0, 0; 0, 0, -1, 0; 0, 0, 0, -1]

/-- Signature-`(2, 2)` Hermitian metric form `H = i Γ₀` for `su(2, 2) ≅ so(4, 2)`. -/
def su22HermitianH : Matrix (Fin 4) (Fin 4) ℂ :=
  !![0, 0, -1, 0; 0, 0, 0, -1; -1, 0, 0, 0; 0, -1, 0, 0]

/-- 5D Lorentz generator `J_{AB} = (1 / 4) [Γ_A, Γ_B]` in `su(2, 2)`. -/
def so42J (a b : Fin 5) : Matrix (Fin 4) (Fin 4) ℂ :=
  ((1 / 4 : ℂ)) • (gamma5D a * gamma5D b - gamma5D b * gamma5D a)

/-- Dimensionless `AdS₅` translation generator `P_A = J_{A 5} = (1 / 2) Γ_A` in `su(2, 2)`. -/
def so42P (a : Fin 5) : Matrix (Fin 4) (Fin 4) ℂ :=
  ((1 / 2 : ℂ)) • gamma5D a

/-- Length-rescaled `AdS₅` translation generator `P_A^{(L)} = (1 / L) P_A` satisfying
    `[P_A^{(L)}, P_B^{(L)}] = (1 / L²) J_{AB}`. -/
def so42PRescaled (L : ℝ) (a : Fin 5) : Matrix (Fin 4) (Fin 4) ℂ :=
  (((1 / L : ℝ) : ℂ)) • so42P a

/-- Unified antisymmetric `so(4, 2)` generator table `J_{MN}` for `M, N ∈ Fin 6`. -/
def so42Gen6 (m n : Fin 6) : Matrix (Fin 4) (Fin 4) ℂ :=
  if hm : m.val < 5 then
    if hn : n.val < 5 then so42J ⟨m.val, hm⟩ ⟨n.val, hn⟩
    else so42P ⟨m.val, hm⟩
  else
    if hn : n.val < 5 then -so42P ⟨n.val, hn⟩
    else 0

/-- 5-index Levi-Civita symbol `ε_{a b c d e} ∈ {-1, 0, +1}` on `Fin 5`. -/
def leviCivita5 (a b c d e : Fin 5) : ℝ :=
  if h : Function.Bijective (![a, b, c, d, e] : Fin 5 → Fin 5) then
    ((Equiv.Perm.sign (Equiv.ofBijective (![a, b, c, d, e] : Fin 5 → Fin 5) h) : ℤ) : ℝ)
  else 0

/-- 5D `SO(4, 2)` MacDowell-Mansouri / Chern-Simons gauge connection
    `A_μ = (1 / 2) ∑_{A, B} ω_μ^{AB} J_{AB} + (1 / L) ∑_A e_μ^A P_A`. -/
def so42Connection (L : ℝ) (omega : Fin 5 → Fin 5 → Fin 5 → ℝ) (e : Fin 5 → Fin 5 → ℝ)
    (μ : Fin 5) : Matrix (Fin 4) (Fin 4) ℂ :=
  ((1 / 2 : ℂ)) • (∑ a : Fin 5, ∑ b : Fin 5, (omega μ a b : ℂ) • so42J a b) +
  ∑ a : Fin 5, ((e μ a : ℂ)) • so42PRescaled L a

/-- Component 5D Riemann curvature `R_{μν}^{AB}` of the spin connection `ω`. -/
def riemannComp5D (omega : Fin 5 → Fin 5 → Fin 5 → ℝ)
    (dOmega : Fin 5 → Fin 5 → Fin 5 → Fin 5 → ℝ) (μ ν a b : Fin 5) : ℝ :=
  dOmega μ ν a b - dOmega ν μ a b +
  ∑ c : Fin 5, eta5 c * (omega μ a c * omega ν c b - omega ν a c * omega μ c b)

/-- Component 5D torsion `T_{μν}^A` of `(ω, e)`. -/
def torsionComp5D (omega : Fin 5 → Fin 5 → Fin 5 → ℝ) (e : Fin 5 → Fin 5 → ℝ)
    (dE : Fin 5 → Fin 5 → Fin 5 → ℝ) (μ ν a : Fin 5) : ℝ :=
  dE μ ν a - dE ν μ a +
  ∑ c : Fin 5, eta5 c * (omega μ a c * e ν c - omega ν a c * e μ c)

/-- Non-Abelian `SO(4, 2)` field-strength matrix `F_{μν} = ∂_μ A_ν - ∂_ν A_μ + [A_μ, A_ν]`. -/
def ymCurvature {R : Type*} [Ring R] (A : Fin 5 → R) (dA : Fin 5 → Fin 5 → R) (μ ν : Fin 5) : R :=
  dA μ ν - dA ν μ + (A μ * A ν - A ν * A μ)

/-- Partial derivative `∂_lam F_{μν}` computed from the connection 2-jet `(A, ∂A, ∂²A)`. -/
def ymDerivCurvature {R : Type*} [Ring R] (A : Fin 5 → R) (dA : Fin 5 → Fin 5 → R)
    (d2A : Fin 5 → Fin 5 → Fin 5 → R) (lam μ ν : Fin 5) : R :=
  (d2A lam μ ν - d2A lam ν μ) +
  (dA lam μ * A ν - A ν * dA lam μ) +
  (A μ * dA lam ν - dA lam ν * A μ)

/-- Gauge-covariant derivative `D_lam F_{μν} = ∂_lam F_{μν} + [A_lam, F_{μν}]`. -/
def ymCovDerivCurvature {R : Type*} [Ring R] (A : Fin 5 → R) (dA : Fin 5 → Fin 5 → R)
    (d2A : Fin 5 → Fin 5 → Fin 5 → R) (lam μ ν : Fin 5) : R :=
  ymDerivCurvature A dA d2A lam μ ν +
    (A lam * ymCurvature A dA μ ν - ymCurvature A dA μ ν * A lam)

/-- 5D Lovelock Einstein-Gauss-Bonnet-`Λ` constant-curvature vacuum equation polynomial
    `EOM(α_GB, Λ_bare, κ) = 12 α_GB κ² + 6 κ - Λ_bare`. -/
def lovelock5DEom (alphaGb lambdaBare kappa : ℝ) : ℝ :=
  12 * alphaGb * kappa ^ 2 + 6 * kappa - lambdaBare

/-- Exact bare cosmological constant locking `AdS₅` of radius `L` (`κ = -1 / L²`) as a Lovelock vacuum:
    `Λ_bare(α_GB, L) = -6 / L² + 12 α_GB / L⁴`. -/
def lovelockAds5BareLambda (alphaGb L : ℝ) : ℝ :=
  -(6 / L ^ 2) + 12 * alphaGb / L ^ 4

/-- Exact linearized graviton kinetic prefactor around `AdS₅` in 5D Lovelock gravity:
    `c_kin(α_GB, L) = 1 - 4 α_GB / L²`. -/
def lovelockAds5KineticPrefactor (alphaGb L : ℝ) : ℝ :=
  1 - 4 * alphaGb / L ^ 2

/-- Gauss-Bonnet scalar `G = Riem² - 4 Ric² + R²` for a 5D diagonal metric
    `g = diag(-1, a₁(t)², a₂(t)², a₃(t)², a₄(t)²)`, with `H_i = a_i' / a_i`, `K_i = a_i'' / a_i`. -/
def diag5DGaussBonnet (h1 h2 h3 h4 k1 k2 k3 k4 : ℝ) : ℝ :=
  let rScal := 2 * (k1 + k2 + k3 + k4) +
    2 * (h1 * h2 + h1 * h3 + h1 * h4 + h2 * h3 + h2 * h4 + h3 * h4)
  let ricSq :=
    (k1 + k2 + k3 + k4) ^ 2 +
    (k1 + h1 * (h2 + h3 + h4)) ^ 2 +
    (k2 + h2 * (h1 + h3 + h4)) ^ 2 +
    (k3 + h3 * (h1 + h2 + h4)) ^ 2 +
    (k4 + h4 * (h1 + h2 + h3)) ^ 2
  let riemSq :=
    4 * (k1 ^ 2 + k2 ^ 2 + k3 ^ 2 + k4 ^ 2) +
    4 * ((h1 * h2) ^ 2 + (h1 * h3) ^ 2 + (h1 * h4) ^ 2 +
         (h2 * h3) ^ 2 + (h2 * h4) ^ 2 + (h3 * h4) ^ 2)
  riemSq - 4 * ricSq + rScal ^ 2

private theorem gamma5D_clifford_0 (b : Fin 5) :
    gamma5D 0 * gamma5D b + gamma5D b * gamma5D 0 =
    (if (0 : Fin 5) = b then ((2 * eta5 0 : ℝ) : ℂ) else 0) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
  fin_cases b
  · ext i j; fin_cases i <;> fin_cases j <;> simp [gamma5D, eta5] <;> norm_num
  · ext i j; fin_cases i <;> fin_cases j <;> simp [gamma5D]
  · ext i j; fin_cases i <;> fin_cases j <;> simp [gamma5D]
  · ext i j; fin_cases i <;> fin_cases j <;> simp [gamma5D]
  · ext i j; fin_cases i <;> fin_cases j <;> simp [gamma5D]

private theorem gamma5D_clifford_1 (b : Fin 5) (hb : (1 : Fin 5) ≤ b) :
    gamma5D 1 * gamma5D b + gamma5D b * gamma5D 1 =
    (if (1 : Fin 5) = b then ((2 * eta5 1 : ℝ) : ℂ) else 0) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
  fin_cases b
  · exact absurd hb (by decide)
  · ext i j; fin_cases i <;> fin_cases j <;> simp [gamma5D, eta5] <;> norm_num
  · ext i j; fin_cases i <;> fin_cases j <;> simp [gamma5D]
  · ext i j; fin_cases i <;> fin_cases j <;> simp [gamma5D]
  · ext i j; fin_cases i <;> fin_cases j <;> simp [gamma5D]

private theorem gamma5D_clifford_2 (b : Fin 5) (hb : (2 : Fin 5) ≤ b) :
    gamma5D 2 * gamma5D b + gamma5D b * gamma5D 2 =
    (if (2 : Fin 5) = b then ((2 * eta5 2 : ℝ) : ℂ) else 0) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
  fin_cases b
  · exact absurd hb (by decide)
  · exact absurd hb (by decide)
  · ext i j; fin_cases i <;> fin_cases j <;> simp [gamma5D, eta5] <;> norm_num
  · ext i j; fin_cases i <;> fin_cases j <;> simp [gamma5D]
  · ext i j; fin_cases i <;> fin_cases j <;> simp [gamma5D]

private theorem gamma5D_clifford_3 (b : Fin 5) (hb : (3 : Fin 5) ≤ b) :
    gamma5D 3 * gamma5D b + gamma5D b * gamma5D 3 =
    (if (3 : Fin 5) = b then ((2 * eta5 3 : ℝ) : ℂ) else 0) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
  fin_cases b
  · exact absurd hb (by decide)
  · exact absurd hb (by decide)
  · exact absurd hb (by decide)
  · ext i j; fin_cases i <;> fin_cases j <;> simp [gamma5D, eta5] <;> norm_num
  · ext i j; fin_cases i <;> fin_cases j <;> simp [gamma5D]

private theorem gamma5D_clifford_4 :
    gamma5D 4 * gamma5D 4 + gamma5D 4 * gamma5D 4 =
    ((2 * eta5 4 : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
  ext i j; fin_cases i <;> fin_cases j <;> simp [gamma5D, eta5] <;> norm_num

private theorem gamma5D_clifford (a b : Fin 5) :
    gamma5D a * gamma5D b + gamma5D b * gamma5D a =
    (if a = b then ((2 * eta5 a : ℝ) : ℂ) else 0) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
  have hRow : ∀ x y : Fin 5, x ≤ y →
      gamma5D x * gamma5D y + gamma5D y * gamma5D x =
      (if x = y then ((2 * eta5 x : ℝ) : ℂ) else 0) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
    intro x y hxy
    fin_cases x
    · exact gamma5D_clifford_0 y
    · exact gamma5D_clifford_1 y hxy
    · exact gamma5D_clifford_2 y hxy
    · exact gamma5D_clifford_3 y hxy
    · have hy : y = 4 := by
        dsimp at hxy
        exact Fin.ext (by omega)
      subst hy
      simpa using gamma5D_clifford_4
  rcases le_total a b with hab | hba
  · exact hRow a b hab
  · have h := hRow b a hba
    rw [add_comm] at h
    rw [h]
    by_cases hEq : a = b
    · subst hEq; simp
    · simp [hEq, Ne.symm hEq]

private theorem gamma5D_sq (a : Fin 5) :
    gamma5D a * gamma5D a = ((eta5 a : ℝ) : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
  have h := gamma5D_clifford a a
  simp only [↓reduceIte] at h
  ext i j
  have hij := congrFun (congrFun h i) j
  simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul, Complex.ofReal_mul,
    Complex.ofReal_ofNat] at hij ⊢
  linear_combination hij / 2

private theorem gamma5D_anticomm {a b : Fin 5} (hab : a ≠ b) :
    gamma5D a * gamma5D b = -(gamma5D b * gamma5D a) := by
  have h := gamma5D_clifford a b
  simp only [hab, ↓reduceIte, zero_smul] at h
  exact eq_neg_of_add_eq_zero_left h

private theorem su22HermitianH_properties :
    su22HermitianHᴴ = su22HermitianH ∧
    su22HermitianH * su22HermitianH = 1 ∧
    Matrix.trace su22HermitianH = 0 := by
  refine ⟨?_, ?_, ?_⟩
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [su22HermitianH, Matrix.conjTranspose_apply]
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [su22HermitianH, Matrix.mul_apply, Fin.sum_univ_four]
  · simp [su22HermitianH, Matrix.trace, Matrix.diag, Fin.sum_univ_four]

private theorem gamma5D_hermitian_and_trace (a : Fin 5) :
    (gamma5D a)ᴴ * su22HermitianH + su22HermitianH * gamma5D a = 0 ∧
    Matrix.trace (gamma5D a) = 0 := by
  constructor
  · fin_cases a <;>
    · ext i j
      fin_cases i <;> fin_cases j <;>
        simp [gamma5D, su22HermitianH, Matrix.conjTranspose_apply, Matrix.mul_apply,
          Fin.sum_univ_four]
  · fin_cases a <;>
      simp [gamma5D, Matrix.trace, Matrix.diag, Fin.sum_univ_four]

private theorem so42_hermitian_and_traceless (m n : Fin 6) :
    (so42Gen6 m n)ᴴ * su22HermitianH + su22HermitianH * so42Gen6 m n = 0 ∧
    Matrix.trace (so42Gen6 m n) = 0 := by
  have hJ : ∀ a b : Fin 5,
      (so42J a b)ᴴ * su22HermitianH + su22HermitianH * so42J a b = 0 ∧
      Matrix.trace (so42J a b) = 0 := by
    intro a b
    have ha := (gamma5D_hermitian_and_trace a).1
    have hb := (gamma5D_hermitian_and_trace b).1
    have ha' : (gamma5D a)ᴴ * su22HermitianH = -(su22HermitianH * gamma5D a) :=
      eq_neg_of_add_eq_zero_left ha
    have hb' : (gamma5D b)ᴴ * su22HermitianH = -(su22HermitianH * gamma5D b) :=
      eq_neg_of_add_eq_zero_left hb
    have hProd : ∀ u v : Fin 5,
        (gamma5D u * gamma5D v)ᴴ * su22HermitianH =
        su22HermitianH * (gamma5D v * gamma5D u) := by
      intro u v
      have hu' : (gamma5D u)ᴴ * su22HermitianH = -(su22HermitianH * gamma5D u) :=
        eq_neg_of_add_eq_zero_left (gamma5D_hermitian_and_trace u).1
      have hv' : (gamma5D v)ᴴ * su22HermitianH = -(su22HermitianH * gamma5D v) :=
        eq_neg_of_add_eq_zero_left (gamma5D_hermitian_and_trace v).1
      calc
        (gamma5D u * gamma5D v)ᴴ * su22HermitianH
            = (gamma5D v)ᴴ * ((gamma5D u)ᴴ * su22HermitianH) := by
              rw [Matrix.conjTranspose_mul, Matrix.mul_assoc]
        _ = -((gamma5D v)ᴴ * su22HermitianH) * gamma5D u := by
              rw [hu']; simp [Matrix.mul_assoc]
        _ = su22HermitianH * (gamma5D v * gamma5D u) := by
              rw [hv']; simp [Matrix.mul_assoc]
    constructor
    · unfold so42J
      have hScalar : star ((1 / 4 : ℂ)) = (1 / 4 : ℂ) := by norm_num
      rw [Matrix.conjTranspose_smul, hScalar, Matrix.conjTranspose_sub,
        Matrix.smul_mul, Matrix.mul_smul, Matrix.sub_mul, hProd a b, hProd b a,
        Matrix.mul_sub]
      rw [← smul_add]
      have hZero :
          (su22HermitianH * (gamma5D b * gamma5D a) - su22HermitianH * (gamma5D a * gamma5D b)) +
          (su22HermitianH * (gamma5D a * gamma5D b) - su22HermitianH * (gamma5D b * gamma5D a)) = 0 := by
        abel
      rw [hZero, smul_zero]
    · unfold so42J
      rw [Matrix.trace_smul, Matrix.trace_sub, Matrix.trace_mul_comm (gamma5D a) (gamma5D b),
        sub_self, smul_zero]
  have hP : ∀ a : Fin 5,
      (so42P a)ᴴ * su22HermitianH + su22HermitianH * so42P a = 0 ∧
      Matrix.trace (so42P a) = 0 := by
    intro a
    have ha := gamma5D_hermitian_and_trace a
    constructor
    · unfold so42P
      have hScalar : star ((1 / 2 : ℂ)) = (1 / 2 : ℂ) := by norm_num
      rw [Matrix.conjTranspose_smul, hScalar, Matrix.smul_mul, Matrix.mul_smul,
        ← smul_add, ha.1, smul_zero]
    · unfold so42P
      rw [Matrix.trace_smul, ha.2, smul_zero]
  unfold so42Gen6
  split_ifs with hm hn hn2
  · exact hJ ⟨m.val, hm⟩ ⟨n.val, hn⟩
  · exact hP ⟨m.val, hm⟩
  · have hp := hP ⟨n.val, hn2⟩
    refine ⟨?_, ?_⟩
    · rw [Matrix.conjTranspose_neg, Matrix.neg_mul, Matrix.mul_neg, ← neg_add, hp.1, neg_zero]
    · rw [Matrix.trace_neg, hp.2, neg_zero]
  · simp

private theorem so42J_antisymm (a b : Fin 5) : so42J b a = -so42J a b := by
  unfold so42J
  rw [← smul_neg, neg_sub]

private theorem so42J_comm_P (a b c : Fin 5) :
    so42J a b * so42P c - so42P c * so42J a b =
    (if b = c then ((eta5 b : ℝ) : ℂ) else 0) • so42P a -
    (if a = c then ((eta5 a : ℝ) : ℂ) else 0) • so42P b := by
  have hbc : gamma5D b * gamma5D c + gamma5D c * gamma5D b =
      (if b = c then ((2 * eta5 b : ℝ) : ℂ) else 0) • 1 := gamma5D_clifford b c
  have hac : gamma5D a * gamma5D c + gamma5D c * gamma5D a =
      (if a = c then ((2 * eta5 a : ℝ) : ℂ) else 0) • 1 := gamma5D_clifford a c
  have hComm :
      (gamma5D a * gamma5D b - gamma5D b * gamma5D a) * gamma5D c -
      gamma5D c * (gamma5D a * gamma5D b - gamma5D b * gamma5D a) =
      2 • ((if b = c then ((2 * eta5 b : ℝ) : ℂ) else 0) • gamma5D a -
           (if a = c then ((2 * eta5 a : ℝ) : ℂ) else 0) • gamma5D b) := by
    have h1 : gamma5D a * (gamma5D b * gamma5D c + gamma5D c * gamma5D b) -
        (gamma5D a * gamma5D c + gamma5D c * gamma5D a) * gamma5D b =
        gamma5D a * gamma5D b * gamma5D c - gamma5D c * gamma5D a * gamma5D b := by
      noncomm_ring
    have h2 : (gamma5D b * gamma5D c + gamma5D c * gamma5D b) * gamma5D a -
        gamma5D b * (gamma5D a * gamma5D c + gamma5D c * gamma5D a) =
        gamma5D c * gamma5D b * gamma5D a - gamma5D b * gamma5D a * gamma5D c := by
      noncomm_ring
    have hSum :
        (gamma5D a * gamma5D b - gamma5D b * gamma5D a) * gamma5D c -
        gamma5D c * (gamma5D a * gamma5D b - gamma5D b * gamma5D a) =
        (gamma5D a * gamma5D b * gamma5D c - gamma5D c * gamma5D a * gamma5D b) +
        (gamma5D c * gamma5D b * gamma5D a - gamma5D b * gamma5D a * gamma5D c) := by
      noncomm_ring
    rw [hSum, ← h1, ← h2, hbc, hac]
    simp only [Matrix.mul_smul, Matrix.smul_mul, Matrix.mul_one, Matrix.one_mul, two_smul]
  unfold so42J so42P
  have hFactor :
      ((1 / 4 : ℂ) • (gamma5D a * gamma5D b - gamma5D b * gamma5D a)) * ((1 / 2 : ℂ) • gamma5D c) -
      ((1 / 2 : ℂ) • gamma5D c) * ((1 / 4 : ℂ) • (gamma5D a * gamma5D b - gamma5D b * gamma5D a)) =
      ((1 / 8 : ℂ)) • ((gamma5D a * gamma5D b - gamma5D b * gamma5D a) * gamma5D c -
        gamma5D c * (gamma5D a * gamma5D b - gamma5D b * gamma5D a)) := by
    simp only [Matrix.smul_mul, Matrix.mul_smul, smul_smul]
    have h18 : (1 / 4 : ℂ) * (1 / 2 : ℂ) = (1 / 8 : ℂ) := by norm_num
    have h28 : (1 / 2 : ℂ) * (1 / 4 : ℂ) = (1 / 8 : ℂ) := by norm_num
    rw [h18, h28, ← smul_sub]
  rw [hFactor, hComm]
  simp only [smul_sub, two_smul, smul_add, smul_smul]
  split_ifs
  · ext i j; simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul,
      Complex.ofReal_mul, Complex.ofReal_ofNat]; ring
  · ext i j; simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul,
      Complex.ofReal_mul, Complex.ofReal_ofNat]; ring
  · ext i j; simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul,
      Complex.ofReal_mul, Complex.ofReal_ofNat]; ring
  · simp

private theorem so42P_comm_P (a b : Fin 5) :
    so42P a * so42P b - so42P b * so42P a = so42J a b := by
  unfold so42P so42J
  simp only [Matrix.smul_mul, Matrix.mul_smul, smul_smul, ← smul_sub]
  norm_num

private theorem so42PRescaled_comm_PRescaled (L : ℝ) (a b : Fin 5) :
    so42PRescaled L a * so42PRescaled L b - so42PRescaled L b * so42PRescaled L a =
    (((1 / L ^ 2 : ℝ) : ℂ)) • so42J a b := by
  unfold so42PRescaled
  rw [Matrix.smul_mul, Matrix.mul_smul, Matrix.smul_mul, Matrix.mul_smul, smul_smul, smul_smul,
    ← smul_sub, so42P_comm_P]
  congr 1
  push_cast
  ring

private theorem so42J_comm_J (a b c d : Fin 5) :
    so42J a b * so42J c d - so42J c d * so42J a b =
    (if b = c then ((eta5 b : ℝ) : ℂ) else 0) • so42J a d -
    (if a = c then ((eta5 a : ℝ) : ℂ) else 0) • so42J b d -
    (if b = d then ((eta5 b : ℝ) : ℂ) else 0) • so42J a c +
    (if a = d then ((eta5 a : ℝ) : ℂ) else 0) • so42J b c := by
  -- Use Jacobi identity on J_{cd} = [P_c, P_d]:
  -- [J_{ab}, [P_c, P_d]] = [[J_{ab}, P_c], P_d] + [P_c, [J_{ab}, P_d]]!
  have hJacobi :
      so42J a b * (so42P c * so42P d - so42P d * so42P c) -
      (so42P c * so42P d - so42P d * so42P c) * so42J a b =
      ((so42J a b * so42P c - so42P c * so42J a b) * so42P d -
        so42P d * (so42J a b * so42P c - so42P c * so42J a b)) +
      (so42P c * (so42J a b * so42P d - so42P d * so42J a b) -
        (so42J a b * so42P d - so42P d * so42J a b) * so42P c) := by
    noncomm_ring
  rw [← so42P_comm_P c d, hJacobi, so42J_comm_P a b c, so42J_comm_P a b d]
  simp only [Matrix.sub_mul, Matrix.mul_sub, Matrix.smul_mul, Matrix.mul_smul]
  have h1 : ∀ (k : ℂ) (x y : Fin 5),
      k • (so42P x * so42P y) - k • (so42P y * so42P x) = k • so42J x y := by
    intro k x y
    rw [← smul_sub, so42P_comm_P]
  have h2 : ∀ (k : ℂ) (x y : Fin 5),
      k • (so42P y * so42P x) - k • (so42P x * so42P y) = -(k • so42J x y) := by
    intro k x y
    rw [← smul_neg, ← smul_sub, so42P_comm_P, so42J_antisymm]
  have hRearrange :
      ((if b = c then ((eta5 b : ℝ) : ℂ) else 0) • (so42P a * so42P d) -
       (if a = c then ((eta5 a : ℝ) : ℂ) else 0) • (so42P b * so42P d) -
       ((if b = c then ((eta5 b : ℝ) : ℂ) else 0) • (so42P d * so42P a) -
        (if a = c then ((eta5 a : ℝ) : ℂ) else 0) • (so42P d * so42P b))) +
      ((if b = d then ((eta5 b : ℝ) : ℂ) else 0) • (so42P c * so42P a) -
       (if a = d then ((eta5 a : ℝ) : ℂ) else 0) • (so42P c * so42P b) -
       ((if b = d then ((eta5 b : ℝ) : ℂ) else 0) • (so42P a * so42P c) -
        (if a = d then ((eta5 a : ℝ) : ℂ) else 0) • (so42P b * so42P c))) =
      ((if b = c then ((eta5 b : ℝ) : ℂ) else 0) • (so42P a * so42P d) -
       (if b = c then ((eta5 b : ℝ) : ℂ) else 0) • (so42P d * so42P a)) -
      ((if a = c then ((eta5 a : ℝ) : ℂ) else 0) • (so42P b * so42P d) -
       (if a = c then ((eta5 a : ℝ) : ℂ) else 0) • (so42P d * so42P b)) +
      ((if b = d then ((eta5 b : ℝ) : ℂ) else 0) • (so42P c * so42P a) -
       (if b = d then ((eta5 b : ℝ) : ℂ) else 0) • (so42P a * so42P c)) -
      ((if a = d then ((eta5 a : ℝ) : ℂ) else 0) • (so42P c * so42P b) -
       (if a = d then ((eta5 a : ℝ) : ℂ) else 0) • (so42P b * so42P c)) := by
    abel
  rw [hRearrange, h1, h1, h2, h2]
  abel

private theorem gamma5D_prod_id :
    gamma5D 0 * gamma5D 1 * gamma5D 2 * gamma5D 3 * gamma5D 4 =
    Complex.I • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [gamma5D, Matrix.mul_apply, Fin.sum_univ_four]

private theorem gamma5D_prod_perm (σ : Equiv.Perm (Fin 5)) :
    gamma5D (σ 0) * gamma5D (σ 1) * gamma5D (σ 2) * gamma5D (σ 3) * gamma5D (σ 4) =
    ((Equiv.Perm.sign σ : ℤ) : ℂ) • (Complex.I • (1 : Matrix (Fin 4) (Fin 4) ℂ)) := by
  let P5 : Equiv.Perm (Fin 5) → Matrix (Fin 4) (Fin 4) ℂ :=
    fun τ => gamma5D (τ 0) * gamma5D (τ 1) * gamma5D (τ 2) * gamma5D (τ 3) * gamma5D (τ 4)
  have hAdj01 : ∀ τ : Equiv.Perm (Fin 5), P5 (τ * Equiv.swap 0 1) = -P5 τ := by
    intro τ
    have h10 := gamma5D_anticomm (fun h => (by decide : (1 : Fin 5) ≠ 0) (τ.injective h))
    dsimp only [P5]
    simp only [Equiv.Perm.coe_mul, Function.comp_apply, Equiv.swap_apply_def, Fin.isValue]
    norm_num
    rw [h10]
    simp only [Matrix.neg_mul]
  have hAdj12 : ∀ τ : Equiv.Perm (Fin 5), P5 (τ * Equiv.swap 1 2) = -P5 τ := by
    intro τ
    have h21 := gamma5D_anticomm (fun h => (by decide : (2 : Fin 5) ≠ 1) (τ.injective h))
    dsimp only [P5]
    simp only [Equiv.Perm.coe_mul, Function.comp_apply, Equiv.swap_apply_def, Fin.isValue]
    norm_num
    rw [Matrix.mul_assoc (gamma5D (τ 0)) (gamma5D (τ 2)) (gamma5D (τ 1)), h21]
    simp only [Matrix.mul_neg, Matrix.neg_mul, Matrix.mul_assoc]
  have hAdj23 : ∀ τ : Equiv.Perm (Fin 5), P5 (τ * Equiv.swap 2 3) = -P5 τ := by
    intro τ
    have h32 := gamma5D_anticomm (fun h => (by decide : (3 : Fin 5) ≠ 2) (τ.injective h))
    dsimp only [P5]
    simp only [Equiv.Perm.coe_mul, Function.comp_apply, Equiv.swap_apply_def, Fin.isValue]
    norm_num
    rw [Matrix.mul_assoc (gamma5D (τ 0) * gamma5D (τ 1)) (gamma5D (τ 3)) (gamma5D (τ 2)), h32]
    simp only [Matrix.mul_neg, Matrix.neg_mul, Matrix.mul_assoc]
  have hAdj34 : ∀ τ : Equiv.Perm (Fin 5), P5 (τ * Equiv.swap 3 4) = -P5 τ := by
    intro τ
    have h43 := gamma5D_anticomm (fun h => (by decide : (4 : Fin 5) ≠ 3) (τ.injective h))
    dsimp only [P5]
    simp only [Equiv.Perm.coe_mul, Function.comp_apply, Equiv.swap_apply_def, Fin.isValue]
    norm_num
    rw [Matrix.mul_assoc (gamma5D (τ 0) * gamma5D (τ 1) * gamma5D (τ 2)) (gamma5D (τ 4)) (gamma5D (τ 3)), h43]
    simp only [Matrix.mul_neg, Matrix.mul_assoc]
  have hConjNeg : ∀ (s t : Equiv.Perm (Fin 5)),
      (∀ τ, P5 (τ * s) = -P5 τ) → (∀ τ, P5 (τ * t) = -P5 τ) →
      ∀ τ, P5 (τ * (s * t * s)) = -P5 τ := by
    intro s t hs ht τ
    rw [show τ * (s * t * s) = ((τ * s) * t) * s by group]
    rw [hs, ht, hs, neg_neg]
  have hSwap02 : ∀ τ, P5 (τ * Equiv.swap 0 2) = -P5 τ := by
    have hEq : Equiv.swap (0 : Fin 5) 2 = Equiv.swap 0 1 * Equiv.swap 1 2 * Equiv.swap 0 1 := by
      ext i; fin_cases i <;> decide
    rw [hEq]; exact hConjNeg _ _ hAdj01 hAdj12
  have hSwap13 : ∀ τ, P5 (τ * Equiv.swap 1 3) = -P5 τ := by
    have hEq : Equiv.swap (1 : Fin 5) 3 = Equiv.swap 1 2 * Equiv.swap 2 3 * Equiv.swap 1 2 := by
      ext i; fin_cases i <;> decide
    rw [hEq]; exact hConjNeg _ _ hAdj12 hAdj23
  have hSwap24 : ∀ τ, P5 (τ * Equiv.swap 2 4) = -P5 τ := by
    have hEq : Equiv.swap (2 : Fin 5) 4 = Equiv.swap 2 3 * Equiv.swap 3 4 * Equiv.swap 2 3 := by
      ext i; fin_cases i <;> decide
    rw [hEq]; exact hConjNeg _ _ hAdj23 hAdj34
  have hSwap03 : ∀ τ, P5 (τ * Equiv.swap 0 3) = -P5 τ := by
    have hEq : Equiv.swap (0 : Fin 5) 3 = Equiv.swap 0 1 * Equiv.swap 1 3 * Equiv.swap 0 1 := by
      ext i; fin_cases i <;> decide
    rw [hEq]; exact hConjNeg _ _ hAdj01 hSwap13
  have hSwap14 : ∀ τ, P5 (τ * Equiv.swap 1 4) = -P5 τ := by
    have hEq : Equiv.swap (1 : Fin 5) 4 = Equiv.swap 1 2 * Equiv.swap 2 4 * Equiv.swap 1 2 := by
      ext i; fin_cases i <;> decide
    rw [hEq]; exact hConjNeg _ _ hAdj12 hSwap24
  have hSwap04 : ∀ τ, P5 (τ * Equiv.swap 0 4) = -P5 τ := by
    have hEq : Equiv.swap (0 : Fin 5) 4 = Equiv.swap 0 1 * Equiv.swap 1 4 * Equiv.swap 0 1 := by
      ext i; fin_cases i <;> decide
    rw [hEq]; exact hConjNeg _ _ hAdj01 hSwap14
  have hSwapAny : ∀ (τ : Equiv.Perm (Fin 5)) (a b : Fin 5), a ≠ b →
      P5 (τ * Equiv.swap a b) = -P5 τ := by
    intro τ a b hab
    fin_cases a <;> fin_cases b <;> try contradiction
    · exact hAdj01 τ
    · exact hSwap02 τ
    · exact hSwap03 τ
    · exact hSwap04 τ
    · rw [Equiv.swap_comm]; exact hAdj01 τ
    · exact hAdj12 τ
    · exact hSwap13 τ
    · exact hSwap14 τ
    · rw [Equiv.swap_comm]; exact hSwap02 τ
    · rw [Equiv.swap_comm]; exact hAdj12 τ
    · exact hAdj23 τ
    · exact hSwap24 τ
    · rw [Equiv.swap_comm]; exact hSwap03 τ
    · rw [Equiv.swap_comm]; exact hSwap13 τ
    · rw [Equiv.swap_comm]; exact hAdj23 τ
    · exact hAdj34 τ
    · rw [Equiv.swap_comm]; exact hSwap04 τ
    · rw [Equiv.swap_comm]; exact hSwap14 τ
    · rw [Equiv.swap_comm]; exact hSwap24 τ
    · rw [Equiv.swap_comm]; exact hAdj34 τ
  change P5 σ = _
  induction σ using Equiv.Perm.swap_induction_on' with
  | one =>
    simpa [P5] using gamma5D_prod_id
  | mul_swap τ a b hab ih =>
    rw [hSwapAny τ a b hab, ih, map_mul, Equiv.Perm.sign_swap hab]
    simp

private theorem gamma5D_trace_three_zero (u v w : Fin 5) :
    Matrix.trace (gamma5D u * gamma5D v * gamma5D w) = 0 := by
  -- Pick an index z in Fin 5 distinct from u, v, w
  have hEx : ∃ z : Fin 5, z ≠ u ∧ z ≠ v ∧ z ≠ w := by
    fin_cases u <;> fin_cases v <;> fin_cases w <;> decide
  rcases hEx with ⟨z, hzu, hzv, hzw⟩
  have hAntiU := gamma5D_anticomm hzu
  have hAntiV := gamma5D_anticomm hzv
  have hAntiW := gamma5D_anticomm hzw
  have hSq := gamma5D_sq z
  have hEtaNe : ((eta5 z : ℝ) : ℂ) ≠ 0 := by
    fin_cases z <;> simp [eta5]
  have hStep :
      gamma5D z * (gamma5D u * gamma5D v * gamma5D w) * gamma5D z =
      -(((eta5 z : ℝ) : ℂ) • (gamma5D u * gamma5D v * gamma5D w)) := by
    calc
      gamma5D z * (gamma5D u * gamma5D v * gamma5D w) * gamma5D z
          = (gamma5D z * gamma5D u) * gamma5D v * gamma5D w * gamma5D z := by
            simp [Matrix.mul_assoc]
      _ = -(gamma5D u * (gamma5D z * gamma5D v) * gamma5D w * gamma5D z) := by
            rw [hAntiU]; simp [Matrix.mul_assoc]
      _ = gamma5D u * gamma5D v * (gamma5D z * gamma5D w) * gamma5D z := by
            rw [hAntiV]; simp [Matrix.mul_assoc]
      _ = -(gamma5D u * gamma5D v * gamma5D w * (gamma5D z * gamma5D z)) := by
            rw [hAntiW]; simp [Matrix.mul_assoc]
      _ = -(((eta5 z : ℝ) : ℂ) • (gamma5D u * gamma5D v * gamma5D w)) := by
            rw [hSq]; simp
  have hTr1 :
      Matrix.trace (gamma5D z * (gamma5D u * gamma5D v * gamma5D w) * gamma5D z) =
      ((eta5 z : ℝ) : ℂ) * Matrix.trace (gamma5D u * gamma5D v * gamma5D w) := by
    rw [Matrix.trace_mul_comm (gamma5D z * (gamma5D u * gamma5D v * gamma5D w)) (gamma5D z),
      ← Matrix.mul_assoc, hSq, Matrix.smul_mul, Matrix.one_mul, Matrix.trace_smul, smul_eq_mul]
  have hTr2 :
      Matrix.trace (gamma5D z * (gamma5D u * gamma5D v * gamma5D w) * gamma5D z) =
      -(((eta5 z : ℝ) : ℂ) * Matrix.trace (gamma5D u * gamma5D v * gamma5D w)) := by
    rw [hStep, Matrix.trace_neg, Matrix.trace_smul, smul_eq_mul]
  have hEq : ((eta5 z : ℝ) : ℂ) * Matrix.trace (gamma5D u * gamma5D v * gamma5D w) = 0 := by
    have h2 : (2 : ℂ) * (((eta5 z : ℝ) : ℂ) * Matrix.trace (gamma5D u * gamma5D v * gamma5D w)) = 0 := by
      linear_combination hTr1.symm.trans hTr2
    exact (mul_eq_zero.mp h2).resolve_left (by norm_num)
  exact (mul_eq_zero.mp hEq).resolve_left hEtaNe

private theorem gamma5D_trace_pfaffian (a b c d e : Fin 5) :
    Matrix.trace (gamma5D a * gamma5D b * gamma5D c * gamma5D d * gamma5D e) =
    4 * Complex.I * (leviCivita5 a b c d e : ℂ) := by
  unfold leviCivita5
  split_ifs with hBij
  · have hProd := gamma5D_prod_perm (Equiv.ofBijective (![a, b, c, d, e] : Fin 5 → Fin 5) hBij)
    have hTr := congrArg Matrix.trace hProd
    simp only [Equiv.ofBijective_apply, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val,
      Matrix.trace_smul, Matrix.trace_one, Fintype.card_fin, smul_eq_mul,
      Complex.ofReal_intCast] at hTr ⊢
    rw [hTr]
    ring
  · -- Non-bijective map Fin 5 -> Fin 5 has at least two equal indices
    have hNotInj : ¬ Function.Injective (![a, b, c, d, e] : Fin 5 → Fin 5) := by
      intro hInj
      exact hBij ⟨hInj, Finite.injective_iff_surjective.mp hInj⟩
    have hDup :
        a = b ∨ a = c ∨ a = d ∨ a = e ∨ b = c ∨ b = d ∨ b = e ∨ c = d ∨ c = e ∨ d = e := by
      by_contra hAll
      push Not at hAll
      apply hNotInj
      intro i j hij
      fin_cases i <;> fin_cases j <;> simp_all
    simp only [Complex.ofReal_zero, mul_zero]
    have hAdjEq : ∀ x u v w : Fin 5,
        Matrix.trace (gamma5D x * gamma5D x * gamma5D u * gamma5D v * gamma5D w) = 0 := by
      intro x u v w
      rw [gamma5D_sq x]
      simp only [Matrix.smul_mul, Matrix.one_mul, Matrix.trace_smul, smul_eq_mul]
      rw [gamma5D_trace_three_zero u v w, mul_zero]
    have hPair : ∀ x y z u v : Fin 5, x = y →
        Matrix.trace (gamma5D x * gamma5D y * gamma5D z * gamma5D u * gamma5D v) = 0 := by
      intro x y z u v hxy; subst hxy; exact hAdjEq x z u v
    have hCyc : ∀ x y z u v : Fin 5,
        Matrix.trace (gamma5D x * gamma5D y * gamma5D z * gamma5D u * gamma5D v) =
        Matrix.trace (gamma5D y * gamma5D z * gamma5D u * gamma5D v * gamma5D x) := by
      intro x y z u v
      rw [show gamma5D x * gamma5D y * gamma5D z * gamma5D u * gamma5D v =
          gamma5D x * (gamma5D y * gamma5D z * gamma5D u * gamma5D v) by simp [Matrix.mul_assoc]]
      rw [Matrix.trace_mul_comm]
    have hSkip1 : ∀ x y z u v : Fin 5, x = z →
        Matrix.trace (gamma5D x * gamma5D y * gamma5D z * gamma5D u * gamma5D v) = 0 := by
      intro x y z u v hxz; subst hxz
      by_cases hxy : x = y
      · exact hPair x y x u v hxy
      · rw [gamma5D_anticomm hxy]
        simp only [Matrix.neg_mul, Matrix.trace_neg]
        have : Matrix.trace (gamma5D y * gamma5D x * gamma5D x * gamma5D u * gamma5D v) = 0 := by
          rw [hCyc]; exact hPair x x u v y rfl
        rw [this, neg_zero]
    rcases hDup with h | h | h | h | h | h | h | h | h | h
    · exact hPair a b c d e h
    · exact hSkip1 a b c d e h
    · rw [hCyc, hCyc, hCyc]; exact hSkip1 d e a b c h.symm
    · rw [hCyc, hCyc, hCyc, hCyc]; exact hPair e a b c d h.symm
    · rw [hCyc]; exact hPair b c d e a h
    · rw [hCyc]; exact hSkip1 b c d e a h
    · rw [hCyc, hCyc, hCyc, hCyc]; exact hSkip1 e a b c d h.symm
    · rw [hCyc, hCyc]; exact hPair c d e a b h
    · rw [hCyc, hCyc]; exact hSkip1 c d e a b h
    · rw [hCyc, hCyc, hCyc]; exact hPair d e a b c h

private theorem trace_P_J_J_eq_pfaffian (a b c d e : Fin 5) :
    Matrix.trace (so42P e * so42J a b * so42J c d) =
    (Complex.I / 2) * (leviCivita5 a b c d e : ℂ) := by
  have hJProd : ∀ u v : Fin 5, so42J u v =
      if u = v then 0 else ((1 / 2 : ℂ)) • (gamma5D u * gamma5D v) := by
    intro u v
    unfold so42J
    split_ifs with h
    · subst h; simp
    · rw [gamma5D_anticomm (Ne.symm h)]
      ext i j
      simp only [Matrix.smul_apply, Matrix.sub_apply, Matrix.neg_apply, smul_eq_mul]
      ring
  have hCycEps : leviCivita5 e a b c d = leviCivita5 a b c d e := by
    have h1 := gamma5D_trace_pfaffian e a b c d
    have h2 := gamma5D_trace_pfaffian a b c d e
    have hEq :
        Matrix.trace (gamma5D e * gamma5D a * gamma5D b * gamma5D c * gamma5D d) =
        Matrix.trace (gamma5D a * gamma5D b * gamma5D c * gamma5D d * gamma5D e) := by
      rw [show gamma5D e * gamma5D a * gamma5D b * gamma5D c * gamma5D d =
          gamma5D e * (gamma5D a * gamma5D b * gamma5D c * gamma5D d) by simp [Matrix.mul_assoc]]
      rw [Matrix.trace_mul_comm]
    rw [h1, h2] at hEq
    have h4I : (4 * Complex.I : ℂ) ≠ 0 := by simp [Complex.I_ne_zero]
    have hC := mul_left_cancel₀ h4I hEq
    exact Complex.ofReal_injective hC
  have hEpsEq01 : ∀ x c' d' e' : Fin 5, leviCivita5 x x c' d' e' = 0 := by
    intro x c' d' e'
    unfold leviCivita5
    split_ifs with hBij
    · have h01 : (![x, x, c', d', e'] : Fin 5 → Fin 5) 0 = (![x, x, c', d', e'] : Fin 5 → Fin 5) 1 := rfl
      exact absurd (hBij.1 h01) (by decide)
    · rfl
  have hEpsEq23 : ∀ a' b' x e' : Fin 5, leviCivita5 a' b' x x e' = 0 := by
    intro a' b' x e'
    unfold leviCivita5
    split_ifs with hBij
    · have h23 : (![a', b', x, x, e'] : Fin 5 → Fin 5) 2 = (![a', b', x, x, e'] : Fin 5 → Fin 5) 3 := rfl
      exact absurd (hBij.1 h23) (by decide)
    · rfl
  rw [hJProd a b, hJProd c d]
  by_cases hab : a = b
  · subst hab; simp [hEpsEq01]
  · by_cases hcd : c = d
    · subst hcd; simp [hab, hEpsEq23]
    · simp only [hab, hcd, ↓reduceIte]
      unfold so42P
      rw [Matrix.smul_mul, Matrix.mul_smul, Matrix.smul_mul, Matrix.mul_smul, Matrix.smul_mul,
        smul_smul, smul_smul, Matrix.trace_smul, smul_eq_mul]
      rw [show gamma5D e * (gamma5D a * gamma5D b) * (gamma5D c * gamma5D d) =
          gamma5D e * gamma5D a * gamma5D b * gamma5D c * gamma5D d by simp [Matrix.mul_assoc]]
      rw [gamma5D_trace_pfaffian, hCycEps]
      ring

private theorem mat4_sum_mul_sum_11 (f g : Fin 5 → ℂ)
    (A B : Fin 5 → Matrix (Fin 4) (Fin 4) ℂ) :
    (∑ a : Fin 5, f a • A a) * (∑ b : Fin 5, g b • B b) =
    ∑ a : Fin 5, ∑ b : Fin 5, (f a * g b) • (A a * B b) := by
  rw [Finset.sum_mul]
  refine Finset.sum_congr rfl fun a _ => ?_
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun b _ => ?_
  rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul]

private theorem mat4_sum_mul_sum_11_rev (g f : Fin 5 → ℂ)
    (B A : Fin 5 → Matrix (Fin 4) (Fin 4) ℂ) :
    (∑ b : Fin 5, g b • B b) * (∑ a : Fin 5, f a • A a) =
    ∑ a : Fin 5, ∑ b : Fin 5, (f a * g b) • (B b * A a) := by
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun a _ => ?_
  rw [Finset.sum_mul]
  refine Finset.sum_congr rfl fun b _ => ?_
  rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul, mul_comm (g b) (f a)]

private theorem mat4_sum_mul_sum_22 (f g : Fin 5 → Fin 5 → ℂ)
    (A B : Fin 5 → Fin 5 → Matrix (Fin 4) (Fin 4) ℂ) :
    (∑ a : Fin 5, ∑ b : Fin 5, f a b • A a b) * (∑ c : Fin 5, ∑ d : Fin 5, g c d • B c d) =
    ∑ a : Fin 5, ∑ b : Fin 5, ∑ c : Fin 5, ∑ d : Fin 5, (f a b * g c d) • (A a b * B c d) := by
  rw [Finset.sum_mul]
  refine Finset.sum_congr rfl fun a _ => ?_
  rw [Finset.sum_mul]
  refine Finset.sum_congr rfl fun b _ => ?_
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun c _ => ?_
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun d _ => ?_
  rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul]

private theorem mat4_sum_mul_sum_22_rev (g f : Fin 5 → Fin 5 → ℂ)
    (B A : Fin 5 → Fin 5 → Matrix (Fin 4) (Fin 4) ℂ) :
    (∑ c : Fin 5, ∑ d : Fin 5, g c d • B c d) * (∑ a : Fin 5, ∑ b : Fin 5, f a b • A a b) =
    ∑ a : Fin 5, ∑ b : Fin 5, ∑ c : Fin 5, ∑ d : Fin 5, (f a b * g c d) • (B c d * A a b) := by
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun a _ => ?_
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun b _ => ?_
  rw [Finset.sum_mul]
  refine Finset.sum_congr rfl fun c _ => ?_
  rw [Finset.sum_mul]
  refine Finset.sum_congr rfl fun d _ => ?_
  rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul, mul_comm (g c d) (f a b)]

private theorem mat4_sum_mul_sum_21 (f : Fin 5 → Fin 5 → ℂ) (g : Fin 5 → ℂ)
    (A : Fin 5 → Fin 5 → Matrix (Fin 4) (Fin 4) ℂ) (B : Fin 5 → Matrix (Fin 4) (Fin 4) ℂ) :
    (∑ a : Fin 5, ∑ b : Fin 5, f a b • A a b) * (∑ c : Fin 5, g c • B c) =
    ∑ a : Fin 5, ∑ b : Fin 5, ∑ c : Fin 5, (f a b * g c) • (A a b * B c) := by
  rw [Finset.sum_mul]
  refine Finset.sum_congr rfl fun a _ => ?_
  rw [Finset.sum_mul]
  refine Finset.sum_congr rfl fun b _ => ?_
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun c _ => ?_
  rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul]

private theorem mat4_sum_mul_sum_12 (g : Fin 5 → ℂ) (f : Fin 5 → Fin 5 → ℂ)
    (B : Fin 5 → Matrix (Fin 4) (Fin 4) ℂ) (A : Fin 5 → Fin 5 → Matrix (Fin 4) (Fin 4) ℂ) :
    (∑ c : Fin 5, g c • B c) * (∑ a : Fin 5, ∑ b : Fin 5, f a b • A a b) =
    ∑ a : Fin 5, ∑ b : Fin 5, ∑ c : Fin 5, (f a b * g c) • (B c * A a b) := by
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun a _ => ?_
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun b _ => ?_
  rw [Finset.sum_mul]
  refine Finset.sum_congr rfl fun c _ => ?_
  rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul, mul_comm (g c) (f a b)]

private theorem so42_comm_om_om
    (omega : Fin 5 → Fin 5 → Fin 5 → ℝ)
    (hOmegaAnti : ∀ μ a b : Fin 5, omega μ b a = -omega μ a b)
    (μ ν : Fin 5) :
    let Om : Fin 5 → Matrix (Fin 4) (Fin 4) ℂ :=
      fun ρ => ((1 / 2 : ℂ)) • (∑ a : Fin 5, ∑ b : Fin 5, (omega ρ a b : ℂ) • so42J a b)
    Om μ * Om ν - Om ν * Om μ =
    ((1 / 2 : ℂ)) •
      (∑ a : Fin 5, ∑ b : Fin 5,
        ((∑ c : Fin 5, eta5 c * (omega μ a c * omega ν c b - omega ν a c * omega μ c b) : ℝ) : ℂ) •
          so42J a b) := by
  intro Om
  have hProd1 :
      (∑ a : Fin 5, ∑ b : Fin 5, (omega μ a b : ℂ) • so42J a b) *
      (∑ c : Fin 5, ∑ d : Fin 5, (omega ν c d : ℂ) • so42J c d) =
      ∑ a : Fin 5, ∑ b : Fin 5, ∑ c : Fin 5, ∑ d : Fin 5,
        ((omega μ a b * omega ν c d : ℝ) : ℂ) • (so42J a b * so42J c d) := by
    rw [mat4_sum_mul_sum_22]
    simp only [Complex.ofReal_mul]
  have hProd2 :
      (∑ c : Fin 5, ∑ d : Fin 5, (omega ν c d : ℂ) • so42J c d) *
      (∑ a : Fin 5, ∑ b : Fin 5, (omega μ a b : ℂ) • so42J a b) =
      ∑ a : Fin 5, ∑ b : Fin 5, ∑ c : Fin 5, ∑ d : Fin 5,
        ((omega μ a b * omega ν c d : ℝ) : ℂ) • (so42J c d * so42J a b) := by
    rw [mat4_sum_mul_sum_22_rev]
    simp only [Complex.ofReal_mul]
  have hRaw :
      (∑ a : Fin 5, ∑ b : Fin 5, (omega μ a b : ℂ) • so42J a b) *
      (∑ c : Fin 5, ∑ d : Fin 5, (omega ν c d : ℂ) • so42J c d) -
      (∑ c : Fin 5, ∑ d : Fin 5, (omega ν c d : ℂ) • so42J c d) *
      (∑ a : Fin 5, ∑ b : Fin 5, (omega μ a b : ℂ) • so42J a b) =
      ∑ a : Fin 5, ∑ b : Fin 5, ∑ c : Fin 5, ∑ d : Fin 5,
        ((omega μ a b * omega ν c d : ℝ) : ℂ) • (so42J a b * so42J c d - so42J c d * so42J a b) := by
    rw [hProd1, hProd2]
    simp only [← Finset.sum_sub_distrib, ← smul_sub]
  have hCollapse :
      (∑ a : Fin 5, ∑ b : Fin 5, ∑ c : Fin 5, ∑ d : Fin 5,
        ((omega μ a b * omega ν c d : ℝ) : ℂ) •
          (so42J a b * so42J c d - so42J c d * so42J a b)) =
      (4 : ℂ) • (∑ a : Fin 5, ∑ b : Fin 5,
        ((∑ c : Fin 5, eta5 c * omega μ a c * omega ν c b : ℝ) : ℂ) • so42J a b) := by
    have hTerm : ∀ a b c d : Fin 5,
        ((omega μ a b * omega ν c d : ℝ) : ℂ) • (so42J a b * so42J c d - so42J c d * so42J a b) =
        (if b = c then ((eta5 b * omega μ a b * omega ν c d : ℝ) : ℂ) • so42J a d else 0) -
        (if a = c then ((eta5 a * omega μ a b * omega ν c d : ℝ) : ℂ) • so42J b d else 0) -
        (if b = d then ((eta5 b * omega μ a b * omega ν c d : ℝ) : ℂ) • so42J a c else 0) +
        (if a = d then ((eta5 a * omega μ a b * omega ν c d : ℝ) : ℂ) • so42J b c else 0) := by
      intro a b c d
      rw [so42J_comm_J]
      have hSc : ∀ (p : Prop) [Decidable p] (r : ℝ) (M : Matrix (Fin 4) (Fin 4) ℂ),
          ((omega μ a b * omega ν c d : ℝ) : ℂ) • ((if p then (r : ℂ) else 0) • M) =
          if p then ((r * omega μ a b * omega ν c d : ℝ) : ℂ) • M else 0 := by
        intro p _ r M
        by_cases hp : p
        · simp only [hp, ↓reduceIte, smul_smul]; congr 1; push_cast; ring
        · simp [hp]
      rw [smul_add, smul_sub, smul_sub, hSc, hSc, hSc, hSc]
    simp_rw [hTerm]
    simp only [Finset.sum_add_distrib, Finset.sum_sub_distrib]
    set S : Matrix (Fin 4) (Fin 4) ℂ :=
      ∑ a : Fin 5, ∑ b : Fin 5,
        ((∑ c : Fin 5, eta5 c * omega μ a c * omega ν c b : ℝ) : ℂ) • so42J a b
    have hT1 :
        (∑ a : Fin 5, ∑ b : Fin 5, ∑ c : Fin 5, ∑ d : Fin 5,
          if b = c then ((eta5 b * omega μ a b * omega ν c d : ℝ) : ℂ) • so42J a d else 0) = S := by
      have hCd :
          (∑ a : Fin 5, ∑ b : Fin 5, ∑ c : Fin 5, ∑ d : Fin 5,
            if b = c then ((eta5 b * omega μ a b * omega ν c d : ℝ) : ℂ) • so42J a d else 0) =
          ∑ a : Fin 5, ∑ b : Fin 5, ∑ d : Fin 5, ∑ c : Fin 5,
            if b = c then ((eta5 b * omega μ a b * omega ν c d : ℝ) : ℂ) • so42J a d else 0 :=
        Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun b _ => Finset.sum_comm
      rw [hCd]
      simp only [Finset.sum_ite_eq, Finset.mem_univ, ↓reduceIte]
      have hSwap :
          (∑ a : Fin 5, ∑ b : Fin 5, ∑ d : Fin 5,
            ((eta5 b * omega μ a b * omega ν b d : ℝ) : ℂ) • so42J a d) =
          ∑ a : Fin 5, ∑ d : Fin 5, ∑ b : Fin 5,
            ((eta5 b * omega μ a b * omega ν b d : ℝ) : ℂ) • so42J a d := by
        congr 1; funext a; exact Finset.sum_comm
      rw [hSwap]
      simp only [S, Complex.ofReal_sum, Finset.sum_smul]
    have hT2 :
        (∑ a : Fin 5, ∑ b : Fin 5, ∑ c : Fin 5, ∑ d : Fin 5,
          if a = c then ((eta5 a * omega μ a b * omega ν c d : ℝ) : ℂ) • so42J b d else 0) = -S := by
      have hCd :
          (∑ a : Fin 5, ∑ b : Fin 5, ∑ c : Fin 5, ∑ d : Fin 5,
            if a = c then ((eta5 a * omega μ a b * omega ν c d : ℝ) : ℂ) • so42J b d else 0) =
          ∑ a : Fin 5, ∑ b : Fin 5, ∑ d : Fin 5, ∑ c : Fin 5,
            if a = c then ((eta5 a * omega μ a b * omega ν c d : ℝ) : ℂ) • so42J b d else 0 :=
        Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun b _ => Finset.sum_comm
      rw [hCd]
      simp only [Finset.sum_ite_eq, Finset.mem_univ, ↓reduceIte]
      calc
        (∑ a : Fin 5, ∑ b : Fin 5, ∑ d : Fin 5,
          ((eta5 a * omega μ a b * omega ν a d : ℝ) : ℂ) • so42J b d)
            = ∑ b : Fin 5, ∑ a : Fin 5, ∑ d : Fin 5,
              ((eta5 a * omega μ a b * omega ν a d : ℝ) : ℂ) • so42J b d := Finset.sum_comm
        _ = ∑ b : Fin 5, ∑ d : Fin 5, ∑ a : Fin 5,
              ((eta5 a * omega μ a b * omega ν a d : ℝ) : ℂ) • so42J b d := by
              congr 1; funext b; exact Finset.sum_comm
        _ = -(∑ b : Fin 5, ∑ d : Fin 5, ∑ a : Fin 5,
              ((eta5 a * omega μ b a * omega ν a d : ℝ) : ℂ) • so42J b d) := by
              simp only [← Finset.sum_neg_distrib, ← neg_smul]
              congr 1; funext b; congr 1; funext d; congr 1; funext a
              rw [hOmegaAnti μ b a]; simp [Complex.ofReal_mul]
        _ = -S := by simp only [S, Complex.ofReal_sum, Finset.sum_smul]
    have hT3 :
        (∑ a : Fin 5, ∑ b : Fin 5, ∑ c : Fin 5, ∑ d : Fin 5,
          if b = d then ((eta5 b * omega μ a b * omega ν c d : ℝ) : ℂ) • so42J a c else 0) = -S := by
      simp only [Finset.sum_ite_eq, Finset.mem_univ, ↓reduceIte]
      calc
        (∑ a : Fin 5, ∑ b : Fin 5, ∑ c : Fin 5,
          ((eta5 b * omega μ a b * omega ν c b : ℝ) : ℂ) • so42J a c)
            = ∑ a : Fin 5, ∑ c : Fin 5, ∑ b : Fin 5,
              ((eta5 b * omega μ a b * omega ν c b : ℝ) : ℂ) • so42J a c := by
              congr 1; funext a; exact Finset.sum_comm
        _ = -(∑ a : Fin 5, ∑ c : Fin 5, ∑ b : Fin 5,
              ((eta5 b * omega μ a b * omega ν b c : ℝ) : ℂ) • so42J a c) := by
              simp only [← Finset.sum_neg_distrib, ← neg_smul]
              congr 1; funext a; congr 1; funext c; congr 1; funext b
              rw [hOmegaAnti ν b c]; simp [Complex.ofReal_mul]
        _ = -S := by simp only [S, Complex.ofReal_sum, Finset.sum_smul]
    have hT4 :
        (∑ a : Fin 5, ∑ b : Fin 5, ∑ c : Fin 5, ∑ d : Fin 5,
          if a = d then ((eta5 a * omega μ a b * omega ν c d : ℝ) : ℂ) • so42J b c else 0) = S := by
      simp only [Finset.sum_ite_eq, Finset.mem_univ, ↓reduceIte]
      calc
        (∑ a : Fin 5, ∑ b : Fin 5, ∑ c : Fin 5,
          ((eta5 a * omega μ a b * omega ν c a : ℝ) : ℂ) • so42J b c)
            = ∑ b : Fin 5, ∑ a : Fin 5, ∑ c : Fin 5,
              ((eta5 a * omega μ a b * omega ν c a : ℝ) : ℂ) • so42J b c := Finset.sum_comm
        _ = ∑ b : Fin 5, ∑ c : Fin 5, ∑ a : Fin 5,
              ((eta5 a * omega μ a b * omega ν c a : ℝ) : ℂ) • so42J b c := by
              congr 1; funext b; exact Finset.sum_comm
        _ = ∑ b : Fin 5, ∑ c : Fin 5, ∑ a : Fin 5,
              ((eta5 a * omega μ b a * omega ν a c : ℝ) : ℂ) • so42J b c := by
              congr 1; funext b; congr 1; funext c; congr 1; funext a
              rw [hOmegaAnti μ b a, hOmegaAnti ν a c]; simp [Complex.ofReal_mul]
        _ = S := by simp only [S, Complex.ofReal_sum, Finset.sum_smul]
    rw [hT1, hT2, hT3, hT4]
    ext i j; simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.neg_apply, Matrix.smul_apply,
      smul_eq_mul]; ring
  have hAntisymS :
      (∑ a : Fin 5, ∑ b : Fin 5,
        ((∑ c : Fin 5, eta5 c * omega μ a c * omega ν c b : ℝ) : ℂ) • so42J a b) =
      ((1 / 2 : ℂ)) •
        (∑ a : Fin 5, ∑ b : Fin 5,
          ((∑ c : Fin 5, eta5 c * (omega μ a c * omega ν c b - omega ν a c * omega μ c b) : ℝ) : ℂ) •
            so42J a b) := by
    set S1 := ∑ a : Fin 5, ∑ b : Fin 5,
      ((∑ c : Fin 5, eta5 c * omega μ a c * omega ν c b : ℝ) : ℂ) • so42J a b
    have hNeg :
        (∑ a : Fin 5, ∑ b : Fin 5,
          ((∑ c : Fin 5, eta5 c * omega ν a c * omega μ c b : ℝ) : ℂ) • so42J a b) = -S1 := by
      rw [Finset.sum_comm]
      simp only [S1, ← Finset.sum_neg_distrib]
      refine Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun b _ => ?_
      rw [so42J_antisymm, smul_neg]
      congr 1; congr 1; congr 1
      refine Finset.sum_congr rfl fun c _ => ?_
      rw [hOmegaAnti μ a c, hOmegaAnti ν c b]; ring
    have hSub :
        (∑ a : Fin 5, ∑ b : Fin 5,
          ((∑ c : Fin 5, eta5 c * (omega μ a c * omega ν c b - omega ν a c * omega μ c b) : ℝ) : ℂ) •
            so42J a b) = S1 - (-S1) := by
      rw [← hNeg]
      dsimp only [S1]
      simp only [← Finset.sum_sub_distrib, ← sub_smul]
      refine Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun b _ => ?_
      congr 1
      rw [← Complex.ofReal_sub, ← Finset.sum_sub_distrib]
      congr 1; refine Finset.sum_congr rfl fun c _ => ?_; ring
    rw [hSub]
    ext i j; simp only [Matrix.sub_apply, Matrix.neg_apply, Matrix.smul_apply, smul_eq_mul]; ring
  calc
    Om μ * Om ν - Om ν * Om μ
        = ((1 / 4 : ℂ)) •
            ((∑ a : Fin 5, ∑ b : Fin 5, (omega μ a b : ℂ) • so42J a b) *
             (∑ c : Fin 5, ∑ d : Fin 5, (omega ν c d : ℂ) • so42J c d) -
             (∑ c : Fin 5, ∑ d : Fin 5, (omega ν c d : ℂ) • so42J c d) *
             (∑ a : Fin 5, ∑ b : Fin 5, (omega μ a b : ℂ) • so42J a b)) := by
          simp only [Om, Matrix.smul_mul, Matrix.mul_smul, smul_smul, ← smul_sub]
          norm_num
    _ = ((1 / 4 : ℂ)) • ((4 : ℂ) •
          (∑ a : Fin 5, ∑ b : Fin 5,
            ((∑ c : Fin 5, eta5 c * omega μ a c * omega ν c b : ℝ) : ℂ) • so42J a b)) := by
          rw [hRaw, hCollapse]
    _ = ∑ a : Fin 5, ∑ b : Fin 5,
          ((∑ c : Fin 5, eta5 c * omega μ a c * omega ν c b : ℝ) : ℂ) • so42J a b := by
          rw [smul_smul]; norm_num
    _ = ((1 / 2 : ℂ)) •
          (∑ a : Fin 5, ∑ b : Fin 5,
            ((∑ c : Fin 5, eta5 c * (omega μ a c * omega ν c b - omega ν a c * omega μ c b) : ℝ) : ℂ) •
              so42J a b) := hAntisymS

private theorem so42_comm_om_em
    (L : ℝ) (omega : Fin 5 → Fin 5 → Fin 5 → ℝ) (e : Fin 5 → Fin 5 → ℝ)
    (hOmegaAnti : ∀ μ a b : Fin 5, omega μ b a = -omega μ a b)
    (ρ σ : Fin 5) :
    let Om : Fin 5 → Matrix (Fin 4) (Fin 4) ℂ :=
      fun r => ((1 / 2 : ℂ)) • (∑ a : Fin 5, ∑ b : Fin 5, (omega r a b : ℂ) • so42J a b)
    let Em : Fin 5 → Matrix (Fin 4) (Fin 4) ℂ :=
      fun r => ∑ a : Fin 5, (e r a : ℂ) • (((1 / L : ℝ) : ℂ) • so42P a)
    Om ρ * Em σ - Em σ * Om ρ =
    ∑ a : Fin 5, (((∑ c : Fin 5, eta5 c * omega ρ a c * e σ c) / L : ℝ) : ℂ) • so42P a := by
  intro Om Em
  have hEmForm : ∀ r : Fin 5, Em r = ∑ c : Fin 5, ((e r c / L : ℝ) : ℂ) • so42P c := by
    intro r
    dsimp only [Em]
    refine Finset.sum_congr rfl fun c _ => ?_
    rw [smul_smul]; congr 1; push_cast; ring
  have hP1 :
      Om ρ * Em σ = ((1 / 2 : ℂ)) •
        (∑ a : Fin 5, ∑ b : Fin 5, ∑ c : Fin 5,
          ((omega ρ a b * e σ c / L : ℝ) : ℂ) • (so42J a b * so42P c)) := by
    rw [hEmForm σ]
    dsimp only [Om]
    rw [Matrix.smul_mul, mat4_sum_mul_sum_21]
    congr 1
    refine Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun b _ =>
      Finset.sum_congr rfl fun c _ => ?_
    congr 1; push_cast; ring
  have hP2 :
      Em σ * Om ρ = ((1 / 2 : ℂ)) •
        (∑ a : Fin 5, ∑ b : Fin 5, ∑ c : Fin 5,
          ((omega ρ a b * e σ c / L : ℝ) : ℂ) • (so42P c * so42J a b)) := by
    rw [hEmForm σ]
    dsimp only [Om]
    rw [Matrix.mul_smul, mat4_sum_mul_sum_12]
    congr 1
    refine Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun b _ =>
      Finset.sum_congr rfl fun c _ => ?_
    congr 1; push_cast; ring
  have hRaw :
      Om ρ * Em σ - Em σ * Om ρ =
      ((1 / 2 : ℂ)) •
        (∑ a : Fin 5, ∑ b : Fin 5, ∑ c : Fin 5,
          ((omega ρ a b * e σ c / L : ℝ) : ℂ) • (so42J a b * so42P c - so42P c * so42J a b)) := by
    rw [hP1, hP2]
    simp only [← smul_sub, ← Finset.sum_sub_distrib]
  rw [hRaw]
  have hSub : ∀ a b c : Fin 5,
      ((omega ρ a b * e σ c / L : ℝ) : ℂ) • (so42J a b * so42P c - so42P c * so42J a b) =
      (if b = c then ((eta5 b * omega ρ a b * e σ c / L : ℝ) : ℂ) • so42P a else 0) -
      (if a = c then ((eta5 a * omega ρ a b * e σ c / L : ℝ) : ℂ) • so42P b else 0) := by
    intro a b c
    rw [so42J_comm_P]
    have hSc : ∀ (p : Prop) [Decidable p] (r : ℝ) (M : Matrix (Fin 4) (Fin 4) ℂ),
        ((omega ρ a b * e σ c / L : ℝ) : ℂ) • ((if p then (r : ℂ) else 0) • M) =
        if p then ((r * omega ρ a b * e σ c / L : ℝ) : ℂ) • M else 0 := by
      intro p _ r M
      by_cases hp : p
      · simp only [hp, ↓reduceIte, smul_smul]; congr 1; push_cast; ring
      · simp [hp]
    rw [smul_sub, hSc, hSc]
  simp_rw [hSub]
  simp only [Finset.sum_sub_distrib, Finset.sum_ite_eq, Finset.mem_univ, ↓reduceIte]
  set T := ∑ a : Fin 5, (((∑ c : Fin 5, eta5 c * omega ρ a c * e σ c) / L : ℝ) : ℂ) • so42P a
  have hT1 :
      (∑ a : Fin 5, ∑ b : Fin 5,
        ((eta5 b * omega ρ a b * e σ b / L : ℝ) : ℂ) • so42P a) = T := by
    simp only [T]
    refine Finset.sum_congr rfl fun a _ => ?_
    rw [← Finset.sum_smul]
    congr 1
    rw [div_eq_mul_inv, Finset.sum_mul, Complex.ofReal_sum]
    refine Finset.sum_congr rfl fun b _ => ?_
    rw [div_eq_mul_inv]
  have hT2 :
      (∑ a : Fin 5, ∑ b : Fin 5,
        ((eta5 a * omega ρ a b * e σ a / L : ℝ) : ℂ) • so42P b) = -T := by
    rw [Finset.sum_comm]
    simp only [T, ← Finset.sum_neg_distrib]
    refine Finset.sum_congr rfl fun b _ => ?_
    rw [← Finset.sum_smul, ← neg_smul]
    congr 1
    rw [div_eq_mul_inv, Finset.sum_mul, Complex.ofReal_sum, ← Finset.sum_neg_distrib]
    refine Finset.sum_congr rfl fun a _ => ?_
    rw [hOmegaAnti ρ b a]
    push_cast; ring
  rw [hT1, hT2]
  ext i j; simp only [Matrix.sub_apply, Matrix.neg_apply, Matrix.smul_apply, smul_eq_mul]; ring

private theorem so42_comm_em_em (L : ℝ) (e : Fin 5 → Fin 5 → ℝ) (μ ν : Fin 5) :
    let Em : Fin 5 → Matrix (Fin 4) (Fin 4) ℂ :=
      fun r => ∑ a : Fin 5, (e r a : ℂ) • (((1 / L : ℝ) : ℂ) • so42P a)
    Em μ * Em ν - Em ν * Em μ =
    ((1 / 2 : ℂ)) •
      (∑ a : Fin 5, ∑ b : Fin 5,
        (((e μ a * e ν b - e ν a * e μ b) / L ^ 2 : ℝ) : ℂ) • so42J a b) := by
  intro Em
  have hEmForm : ∀ r : Fin 5, Em r = ∑ c : Fin 5, ((e r c / L : ℝ) : ℂ) • so42P c := by
    intro r
    dsimp only [Em]
    refine Finset.sum_congr rfl fun c _ => ?_
    rw [smul_smul]; congr 1; push_cast; ring
  have hRaw :
      Em μ * Em ν - Em ν * Em μ =
      ∑ a : Fin 5, ∑ b : Fin 5, ((e μ a * e ν b / L ^ 2 : ℝ) : ℂ) • so42J a b := by
    rw [hEmForm μ, hEmForm ν, mat4_sum_mul_sum_11, mat4_sum_mul_sum_11_rev]
    rw [← Finset.sum_sub_distrib]
    refine Finset.sum_congr rfl fun a _ => ?_
    rw [← Finset.sum_sub_distrib]
    refine Finset.sum_congr rfl fun b _ => ?_
    rw [← smul_sub, so42P_comm_P]
    congr 1; push_cast; ring
  rw [hRaw]
  set E1 := ∑ a : Fin 5, ∑ b : Fin 5, ((e μ a * e ν b / L ^ 2 : ℝ) : ℂ) • so42J a b
  have hNegE :
      (∑ a : Fin 5, ∑ b : Fin 5, ((e ν a * e μ b / L ^ 2 : ℝ) : ℂ) • so42J a b) = -E1 := by
    rw [Finset.sum_comm]
    simp only [E1, ← Finset.sum_neg_distrib]
    refine Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun b _ => ?_
    rw [so42J_antisymm, smul_neg]
    congr 1; congr 1; push_cast; ring
  have hSubE :
      (∑ a : Fin 5, ∑ b : Fin 5,
        (((e μ a * e ν b - e ν a * e μ b) / L ^ 2 : ℝ) : ℂ) • so42J a b) = E1 - (-E1) := by
    rw [← hNegE]
    dsimp only [E1]
    simp only [← Finset.sum_sub_distrib, ← sub_smul]
    refine Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun b _ => ?_
    congr 1; push_cast; ring
  rw [hSubE]
  ext i j; simp only [Matrix.sub_apply, Matrix.neg_apply, Matrix.smul_apply, smul_eq_mul]; ring

private theorem so42_curvature_splitting
    (L : ℝ) (hL : L ≠ 0)
    (omega : Fin 5 → Fin 5 → Fin 5 → ℝ)
    (dOmega : Fin 5 → Fin 5 → Fin 5 → Fin 5 → ℝ)
    (e : Fin 5 → Fin 5 → ℝ)
    (dE : Fin 5 → Fin 5 → Fin 5 → ℝ)
    (hOmegaAnti : ∀ μ a b : Fin 5, omega μ b a = -omega μ a b)
    (μ ν : Fin 5) :
    let A := so42Connection L omega e
    let dA : Fin 5 → Fin 5 → Matrix (Fin 4) (Fin 4) ℂ :=
      fun lam ρ => so42Connection L (dOmega lam) (dE lam) ρ
    ymCurvature A dA μ ν =
    ((1 / 2 : ℂ)) •
      (∑ a : Fin 5, ∑ b : Fin 5,
        ((riemannComp5D omega dOmega μ ν a b +
          (e μ a * e ν b - e ν a * e μ b) / L ^ 2 : ℝ) : ℂ) • so42J a b) +
    ∑ a : Fin 5, (((torsionComp5D omega e dE μ ν a / L : ℝ) : ℂ)) • so42P a := by
  dsimp only
  unfold ymCurvature so42Connection riemannComp5D torsionComp5D so42PRescaled
  set Om : Fin 5 → Matrix (Fin 4) (Fin 4) ℂ :=
    fun ρ => ((1 / 2 : ℂ)) • (∑ a : Fin 5, ∑ b : Fin 5, (omega ρ a b : ℂ) • so42J a b)
  set Em : Fin 5 → Matrix (Fin 4) (Fin 4) ℂ :=
    fun ρ => ∑ a : Fin 5, (e ρ a : ℂ) • (((1 / L : ℝ) : ℂ) • so42P a)
  have hCommSplit :
      (Om μ + Em μ) * (Om ν + Em ν) - (Om ν + Em ν) * (Om μ + Em μ) =
      (Om μ * Om ν - Om ν * Om μ) +
      (Om μ * Em ν - Em ν * Om μ) -
      (Om ν * Em μ - Em μ * Om ν) +
      (Em μ * Em ν - Em ν * Em μ) := by
    noncomm_ring
  have _ := hL
  change (so42Connection L (dOmega μ) (dE μ) ν - so42Connection L (dOmega ν) (dE ν) μ) +
    ((Om μ + Em μ) * (Om ν + Em ν) - (Om ν + Em ν) * (Om μ + Em μ)) = _
  rw [hCommSplit, so42_comm_om_om omega hOmegaAnti μ ν,
    so42_comm_om_em L omega e hOmegaAnti μ ν,
    so42_comm_om_em L omega e hOmegaAnti ν μ,
    so42_comm_em_em L e μ ν]
  unfold so42Connection so42PRescaled
  have hJPart :
      ((1 / 2 : ℂ)) • (∑ a : Fin 5, ∑ b : Fin 5, (dOmega μ ν a b : ℂ) • so42J a b) -
      ((1 / 2 : ℂ)) • (∑ a : Fin 5, ∑ b : Fin 5, (dOmega ν μ a b : ℂ) • so42J a b) +
      ((1 / 2 : ℂ)) • (∑ a : Fin 5, ∑ b : Fin 5,
        ((∑ c : Fin 5, eta5 c * (omega μ a c * omega ν c b - omega ν a c * omega μ c b) : ℝ) : ℂ) • so42J a b) +
      ((1 / 2 : ℂ)) • (∑ a : Fin 5, ∑ b : Fin 5,
        (((e μ a * e ν b - e ν a * e μ b) / L ^ 2 : ℝ) : ℂ) • so42J a b) =
      ((1 / 2 : ℂ)) • (∑ a : Fin 5, ∑ b : Fin 5,
        ((dOmega μ ν a b - dOmega ν μ a b +
          ∑ c : Fin 5, eta5 c * (omega μ a c * omega ν c b - omega ν a c * omega μ c b) +
          (e μ a * e ν b - e ν a * e μ b) / L ^ 2 : ℝ) : ℂ) • so42J a b) := by
    simp only [← smul_sub, ← smul_add, ← Finset.sum_sub_distrib, ← Finset.sum_add_distrib,
      ← sub_smul, ← add_smul]
    congr 1; congr 1; funext a; congr 1; funext b; congr 1
    push_cast; ring
  have hPPart :
      (∑ a : Fin 5, (dE μ ν a : ℂ) • (((1 / L : ℝ) : ℂ) • so42P a)) -
      (∑ a : Fin 5, (dE ν μ a : ℂ) • (((1 / L : ℝ) : ℂ) • so42P a)) +
      (∑ a : Fin 5, (((∑ c : Fin 5, eta5 c * omega μ a c * e ν c) / L : ℝ) : ℂ) • so42P a) -
      (∑ a : Fin 5, (((∑ c : Fin 5, eta5 c * omega ν a c * e μ c) / L : ℝ) : ℂ) • so42P a) =
      ∑ a : Fin 5, (((dE μ ν a - dE ν μ a +
        ∑ c : Fin 5, eta5 c * (omega μ a c * e ν c - omega ν a c * e μ c)) / L : ℝ) : ℂ) • so42P a := by
    simp only [smul_smul, ← Finset.sum_sub_distrib, ← Finset.sum_add_distrib, ← sub_smul, ← add_smul]
    congr 1; funext a; congr 1
    have hSum :
        (∑ c : Fin 5, eta5 c * (omega μ a c * e ν c - omega ν a c * e μ c)) =
        (∑ c : Fin 5, eta5 c * omega μ a c * e ν c) -
        (∑ c : Fin 5, eta5 c * omega ν a c * e μ c) := by
      rw [← Finset.sum_sub_distrib]
      apply Finset.sum_congr rfl; intro c _; ring
    rw [hSum]
    push_cast; ring
  rw [← hJPart, ← hPPart]
  abel

private theorem off_shell_nonabelian_bianchi
    {R : Type*} [Ring R]
    (A : Fin 5 → R)
    (dA : Fin 5 → Fin 5 → R)
    (d2A : Fin 5 → Fin 5 → Fin 5 → R)
    (hSymm : ∀ ρ lam μ : Fin 5, d2A ρ lam μ = d2A lam ρ μ)
    (lam μ ν : Fin 5) :
    ymCovDerivCurvature A dA d2A lam μ ν +
    ymCovDerivCurvature A dA d2A μ ν lam +
    ymCovDerivCurvature A dA d2A ν lam μ = 0 := by
  unfold ymCovDerivCurvature ymDerivCurvature ymCurvature
  rw [hSymm μ lam ν, hSymm ν lam μ, hSymm ν μ lam]
  noncomm_ring

private theorem diag5D_gauss_bonnet_total_derivative
    (a1 a2 a3 a4 a1' a2' a3' a4' a1'' a2'' a3'' a4'' : ℝ → ℝ) (t : ℝ)
    (hPos1 : a1 t ≠ 0) (hPos2 : a2 t ≠ 0) (hPos3 : a3 t ≠ 0) (hPos4 : a4 t ≠ 0)
    (hd1 : HasDerivAt a1 (a1' t) t) (hd2 : HasDerivAt a2 (a2' t) t)
    (hd3 : HasDerivAt a3 (a3' t) t) (hd4 : HasDerivAt a4 (a4' t) t)
    (hdd1 : HasDerivAt a1' (a1'' t) t) (hdd2 : HasDerivAt a2' (a2'' t) t)
    (hdd3 : HasDerivAt a3' (a3'' t) t) (hdd4 : HasDerivAt a4' (a4'' t) t) :
    let B : ℝ → ℝ := fun τ =>
      8 * (a2' τ * a3' τ * a4' τ * a1 τ +
           a1' τ * a3' τ * a4' τ * a2 τ +
           a1' τ * a2' τ * a4' τ * a3 τ +
           a1' τ * a2' τ * a3' τ * a4 τ)
    HasDerivAt B
      ((a1 t * a2 t * a3 t * a4 t) *
        diag5DGaussBonnet (a1' t / a1 t) (a2' t / a2 t) (a3' t / a3 t) (a4' t / a4 t)
          (a1'' t / a1 t) (a2'' t / a2 t) (a3'' t / a3 t) (a4'' t / a4 t) +
       8 * a1' t * a2' t * a3' t * a4' t) t := by
  dsimp only
  have h1 := ((hdd2.mul hdd3).mul hdd4).mul hd1
  have h2 := ((hdd1.mul hdd3).mul hdd4).mul hd2
  have h3 := ((hdd1.mul hdd2).mul hdd4).mul hd3
  have h4 := ((hdd1.mul hdd2).mul hdd3).mul hd4
  have hSum := (((h1.add h2).add h3).add h4).const_mul (8 : ℝ)
  have hFunEq :
      (fun y => 8 * (a2' * a3' * a4' * a1 + a1' * a3' * a4' * a2 +
        a1' * a2' * a4' * a3 + a1' * a2' * a3' * a4) y) =
      fun τ =>
        8 * (a2' τ * a3' τ * a4' τ * a1 τ +
             a1' τ * a3' τ * a4' τ * a2 τ +
             a1' τ * a2' τ * a4' τ * a3 τ +
             a1' τ * a2' τ * a3' τ * a4 τ) := by
    funext τ; simp only [Pi.add_apply, Pi.mul_apply]
  rw [← hFunEq]
  convert hSum using 1
  simp only [Pi.mul_apply]
  unfold diag5DGaussBonnet
  field_simp [hPos1, hPos2, hPos3, hPos4]
  ring

private theorem lovelock5D_cs_matching_and_ads5_degeneracy :
    (∀ L : ℝ, L ≠ 0 →
      lovelockAds5BareLambda (L ^ 2 / 4) L = -(3 / L ^ 2) ∧
      lovelockAds5BareLambda 0 L = -(6 / L ^ 2) ∧
      (∀ κ : ℝ, lovelock5DEom (L ^ 2 / 4) (-(3 / L ^ 2)) κ = 3 * L ^ 2 * (κ + 1 / L ^ 2) ^ 2) ∧
      (∀ alphaGb lambdaBare : ℝ,
        (∀ κ : ℝ, lovelock5DEom alphaGb lambdaBare κ = 3 * L ^ 2 * (κ + 1 / L ^ 2) ^ 2) ↔
        alphaGb = L ^ 2 / 4 ∧ lambdaBare = -(3 / L ^ 2))) ∧
    (∀ alphaGb L : ℝ, L ≠ 0 →
      (∀ κ : ℝ,
        2 * lovelock5DEom alphaGb (lovelockAds5BareLambda alphaGb L) κ =
        12 * lovelockAds5KineticPrefactor alphaGb L * (κ + 1 / L ^ 2) +
        24 * alphaGb * (κ + 1 / L ^ 2) ^ 2) ∧
      HasDerivAt (fun κ => 2 * lovelock5DEom alphaGb (lovelockAds5BareLambda alphaGb L) κ)
        (12 * lovelockAds5KineticPrefactor alphaGb L) (-(1 / L ^ 2)) ∧
      (lovelockAds5KineticPrefactor alphaGb L = 0 ↔ alphaGb = L ^ 2 / 4) ∧
      (0 ≤ alphaGb → alphaGb < L ^ 2 / 4 → 0 < lovelockAds5KineticPrefactor alphaGb L) ∧
      (L ^ 2 / 4 < alphaGb → lovelockAds5KineticPrefactor alphaGb L < 0) ∧
      lovelockAds5KineticPrefactor (L ^ 2 / 4) L = 0 ∧
      lovelockAds5KineticPrefactor (L ^ 2 / 8) L = 1 / 2 ∧
      lovelockAds5KineticPrefactor 0 L = 1) := by
  constructor
  · intro L hL
    have hL2 : L ^ 2 ≠ 0 := pow_ne_zero 2 hL
    refine ⟨?_, ?_, ?_, ?_⟩
    · unfold lovelockAds5BareLambda; field_simp [hL2]; ring
    · unfold lovelockAds5BareLambda; ring
    · intro κ; unfold lovelock5DEom; field_simp [hL2]; ring
    · intro alphaGb lambdaBare
      constructor
      · intro hAll
        have e0 := hAll 0
        have e1 := hAll 1
        have em1 := hAll (-1)
        unfold lovelock5DEom at e0 e1 em1
        have hLam : lambdaBare = -(3 / L ^ 2) := by
          have : -lambdaBare = 3 / L ^ 2 := by
            calc
              -lambdaBare = 12 * alphaGb * 0 ^ 2 + 6 * 0 - lambdaBare := by ring
              _ = 3 * L ^ 2 * (0 + 1 / L ^ 2) ^ 2 := e0
              _ = 3 / L ^ 2 := by field_simp [hL2]; ring
          linarith
        have hAlpha : alphaGb = L ^ 2 / 4 := by
          have hSum : (12 * alphaGb * 1 ^ 2 + 6 * 1 - lambdaBare) +
              (12 * alphaGb * (-1) ^ 2 + 6 * (-1) - lambdaBare) =
              3 * L ^ 2 * (1 + 1 / L ^ 2) ^ 2 + 3 * L ^ 2 * (-1 + 1 / L ^ 2) ^ 2 := by
            linarith [e1, em1]
          rw [hLam] at hSum
          have hSimpl : 24 * alphaGb + 6 / L ^ 2 = 6 * L ^ 2 + 6 / L ^ 2 := by
            calc
              24 * alphaGb + 6 / L ^ 2
                  = (12 * alphaGb * 1 ^ 2 + 6 * 1 - -(3 / L ^ 2)) +
                    (12 * alphaGb * (-1) ^ 2 + 6 * (-1) - -(3 / L ^ 2)) := by ring
              _ = 3 * L ^ 2 * (1 + 1 / L ^ 2) ^ 2 + 3 * L ^ 2 * (-1 + 1 / L ^ 2) ^ 2 := hSum
              _ = 6 * L ^ 2 + 6 / L ^ 2 := by field_simp [hL2]; ring
          linarith
        exact ⟨hAlpha, hLam⟩
      · rintro ⟨rfl, rfl⟩ κ
        unfold lovelock5DEom; field_simp [hL2]; ring
  · intro alphaGb L hL
    have hL2 : L ^ 2 ≠ 0 := pow_ne_zero 2 hL
    have hL2Pos : 0 < L ^ 2 := sq_pos_of_ne_zero hL
    have hPoly : ∀ κ : ℝ,
        2 * lovelock5DEom alphaGb (lovelockAds5BareLambda alphaGb L) κ =
        12 * lovelockAds5KineticPrefactor alphaGb L * (κ + 1 / L ^ 2) +
        24 * alphaGb * (κ + 1 / L ^ 2) ^ 2 := by
      intro κ
      unfold lovelock5DEom lovelockAds5BareLambda lovelockAds5KineticPrefactor
      field_simp [hL2]
      ring
    have hDeriv :
        HasDerivAt (fun κ => 2 * lovelock5DEom alphaGb (lovelockAds5BareLambda alphaGb L) κ)
          (12 * lovelockAds5KineticPrefactor alphaGb L) (-(1 / L ^ 2)) := by
      have hd1 := ((hasDerivAt_pow 2 (-(1 / L ^ 2))).const_mul (24 * alphaGb))
      have hd2 := ((hasDerivAt_id (-(1 / L ^ 2))).const_mul (12 : ℝ))
      have hd3 := hasDerivAt_const (-(1 / L ^ 2)) (2 * lovelockAds5BareLambda alphaGb L)
      have hTot := (hd1.add hd2).sub hd3
      have hFun : (fun κ => 2 * lovelock5DEom alphaGb (lovelockAds5BareLambda alphaGb L) κ) =
          ((fun y : ℝ => 24 * alphaGb * y ^ 2) + fun y : ℝ => 12 * id y) -
            fun _ : ℝ => 2 * lovelockAds5BareLambda alphaGb L := by
        funext κ; unfold lovelock5DEom; simp only [Pi.sub_apply, Pi.add_apply, id_eq]; ring
      rw [hFun]
      convert hTot using 1
      unfold lovelockAds5KineticPrefactor
      simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one, mul_one, sub_zero]
      field_simp [hL2]
      ring
    have hZeroIff : lovelockAds5KineticPrefactor alphaGb L = 0 ↔ alphaGb = L ^ 2 / 4 := by
      unfold lovelockAds5KineticPrefactor
      constructor
      · intro h
        have h1 : 4 * alphaGb / L ^ 2 = 1 := by linarith
        rw [div_eq_iff hL2] at h1
        linarith
      · intro h; rw [h]; field_simp [hL2]; ring
    have hPos : 0 ≤ alphaGb → alphaGb < L ^ 2 / 4 → 0 < lovelockAds5KineticPrefactor alphaGb L := by
      intro _ hLt
      unfold lovelockAds5KineticPrefactor
      have hFrac : 4 * alphaGb / L ^ 2 < 1 := by
        rw [div_lt_one hL2Pos]; linarith
      linarith
    have hNeg : L ^ 2 / 4 < alphaGb → lovelockAds5KineticPrefactor alphaGb L < 0 := by
      intro hGt
      unfold lovelockAds5KineticPrefactor
      have hFrac : 1 < 4 * alphaGb / L ^ 2 := by
        rw [one_lt_div hL2Pos]; linarith
      linarith
    have hAtCs : lovelockAds5KineticPrefactor (L ^ 2 / 4) L = 0 := by
      unfold lovelockAds5KineticPrefactor; field_simp [hL2]; ring
    have hAtHalf : lovelockAds5KineticPrefactor (L ^ 2 / 8) L = 1 / 2 := by
      unfold lovelockAds5KineticPrefactor; field_simp [hL2]; ring
    have hAtEh : lovelockAds5KineticPrefactor 0 L = 1 := by
      unfold lovelockAds5KineticPrefactor; ring
    exact ⟨hPoly, hDeriv, hZeroIff, hPos, hNeg, hAtCs, hAtHalf, hAtEh⟩

/--
Scope: Formalizes the exact `4 × 4` `su(2, 2) ≅ so(4, 2)` representation, 5-index Pfaffian trace,
5D MacDowell-Mansouri / Chern-Simons curvature decomposition, off-shell non-Abelian Bianchi
identity, algebraic Lovelock-CS vacuum matching, diagonal Bianchi-I 5D Gauss-Bonnet total-derivative
cancellation, and the `AdS₅` linearized kinetic degeneracy dichotomy:
1. Explicit `4 × 4` 5D Clifford algebra `{Γ_A, Γ_B} = 2 η₅(A) δ_{AB} I₄`, exact Hermitian
   involution/signature certificate `Hᴴ = H ∧ H² = 1 ∧ Tr(H) = 0` for `su22HermitianH` (fixing
   signature `(2, 2)`), `H`-anti-Hermiticity and tracelessness of all `so(4, 2)` generators
   `so42Gen6 m n`, exact `so(4, 2)` commutators `[J_{AB}, J_{CD}]`, `[J_{AB}, P_C]`,
   `[P_A^{(L)}, P_B^{(L)}] = (1 / L²) J_{AB}`, exact 5-index Levi-Civita Pfaffian trace
   `Tr(Γ_a Γ_b Γ_c Γ_d Γ_e) = 4 i ε_{abcde}` (for all `5⁵` tuples), and
   `Tr(P_e J_{ab} J_{cd}) = (i / 2) ε_{abcde}`.
2. Exact 5D `SO(4, 2)` curvature splitting `F_{μν} = (1 / 2) F^{AB}_{μν} J_{AB} + F^{A5}_{μν} P_A`
   with `F^{AB}_{μν} = R^{AB}_{μν} + (e^A_μ e^B_ν - e^A_ν e^B_μ) / L²` and `F^{A5}_{μν} = T^A_{μν} / L`
   for arbitrary `(ω, dω, e, de)` (requiring only antisymmetry of `ω`) and `L ≠ 0`, plus the exact
   off-shell algebraic Bianchi identity `D_λ F_{μν} + D_μ F_{νλ} + D_ν F_{λμ} = 0` for arbitrary
   `C²` connection jets (zero equations of motion required).
3. Exact algebraic 5D Lovelock-CS vacuum matching (`α_GB = L² / 4`, `Λ_bare = -3 / L²`, unique
   double-root `AdS₅` vacuum `3 L² (κ + 1 / L²)² = 0`), exact diagonal Bianchi-I 5D minisuperspace
   Gauss-Bonnet total-derivative reduction via `HasDerivAt` (`(a₁ a₂ a₃ a₄) G = -8 a₁' a₂' a₃' a₄' +
   dB / dt`, strictly second-order EOM with zero Ostrogradsky ghosts in the diagonal sector), and
   the sharp `AdS₅` linearized kinetic degeneracy dichotomy `c_kin(α_GB, L) = 1 - 4 α_GB / L²`
   (`= 0` iff `α_GB = L² / 4`, strictly `> 0` for all `0 ≤ α_GB < L² / 4` with `c_kin(L² / 8, L) =
   1 / 2` and `c_kin(0, L) = 1`, and `< 0` for `α_GB > L² / 4`).

Does not prove: Gauss-Bonnet total-derivative reduction for arbitrary non-diagonal 5D metrics
(`diag5D_gauss_bonnet_total_derivative` covers diagonal Bianchi-I 5D minisuperspace only),
Lean-formalized variations of the 5-form `Q₅(A)` (`lovelock5DEom` and `lovelockAds5KineticPrefactor`
are algebraic Lovelock-vacuum matchings, while full numerical integration-by-parts variations of
`Q₅(A)` and direct extraction of `α_GB`, `Λ_bare` on generic curved torsionful 5D backgrounds are
verified in the companion deterministic TypeScript laboratory), or non-degenerate spin-2
propagation at pure `AdS₅` without breaking `SO(4, 2)` or deforming `α_GB < L² / 4`.
-/
theorem thm_rldb_5d_so42_macdowell_mansouri_chern_simons_bianchi_and_ads5_degeneracy :
    -- (1) Exact 4x4 su(2,2) = so(4,2) Clifford algebra, H properties, H-anti-Hermiticity, Lie brackets, Pfaffian
    ((∀ a b : Fin 5,
        gamma5D a * gamma5D b + gamma5D b * gamma5D a =
        (if a = b then ((2 * eta5 a : ℝ) : ℂ) else 0) • (1 : Matrix (Fin 4) (Fin 4) ℂ)) ∧
     (su22HermitianHᴴ = su22HermitianH ∧
      su22HermitianH * su22HermitianH = 1 ∧
      Matrix.trace su22HermitianH = 0) ∧
     (∀ m n : Fin 6,
        (so42Gen6 m n)ᴴ * su22HermitianH + su22HermitianH * so42Gen6 m n = 0 ∧
        Matrix.trace (so42Gen6 m n) = 0) ∧
     (∀ a b c d : Fin 5,
        so42J a b * so42J c d - so42J c d * so42J a b =
        (if b = c then ((eta5 b : ℝ) : ℂ) else 0) • so42J a d -
        (if a = c then ((eta5 a : ℝ) : ℂ) else 0) • so42J b d -
        (if b = d then ((eta5 b : ℝ) : ℂ) else 0) • so42J a c +
        (if a = d then ((eta5 a : ℝ) : ℂ) else 0) • so42J b c) ∧
     (∀ a b c : Fin 5,
        so42J a b * so42P c - so42P c * so42J a b =
        (if b = c then ((eta5 b : ℝ) : ℂ) else 0) • so42P a -
        (if a = c then ((eta5 a : ℝ) : ℂ) else 0) • so42P b) ∧
     (∀ (L : ℝ) (a b : Fin 5),
        so42PRescaled L a * so42PRescaled L b - so42PRescaled L b * so42PRescaled L a =
        (((1 / L ^ 2 : ℝ) : ℂ)) • so42J a b) ∧
     (∀ a b c d e : Fin 5,
        Matrix.trace (gamma5D a * gamma5D b * gamma5D c * gamma5D d * gamma5D e) =
        4 * Complex.I * (leviCivita5 a b c d e : ℂ)) ∧
     (∀ a b c d e : Fin 5,
        Matrix.trace (so42P e * so42J a b * so42J c d) =
        (Complex.I / 2) * (leviCivita5 a b c d e : ℂ))) ∧
    -- (2) Exact 5D SO(4,2) curvature splitting and off-shell algebraic Bianchi identity D_{[lam} F_{mu nu]} = 0
    ((∀ (L : ℝ), L ≠ 0 →
      ∀ (omega : Fin 5 → Fin 5 → Fin 5 → ℝ)
        (dOmega : Fin 5 → Fin 5 → Fin 5 → Fin 5 → ℝ)
        (e : Fin 5 → Fin 5 → ℝ) (dE : Fin 5 → Fin 5 → Fin 5 → ℝ),
        (∀ μ a b : Fin 5, omega μ b a = -omega μ a b) →
        ∀ μ ν : Fin 5,
          ymCurvature (so42Connection L omega e)
            (fun lam ρ => so42Connection L (dOmega lam) (dE lam) ρ) μ ν =
          ((1 / 2 : ℂ)) •
            (∑ a : Fin 5, ∑ b : Fin 5,
              ((riemannComp5D omega dOmega μ ν a b +
                (e μ a * e ν b - e ν a * e μ b) / L ^ 2 : ℝ) : ℂ) • so42J a b) +
          ∑ a : Fin 5, (((torsionComp5D omega e dE μ ν a / L : ℝ) : ℂ)) • so42P a) ∧
     (∀ (R : Type) [Ring R] (A : Fin 5 → R) (dA : Fin 5 → Fin 5 → R)
        (d2A : Fin 5 → Fin 5 → Fin 5 → R),
        (∀ ρ lam μ : Fin 5, d2A ρ lam μ = d2A lam ρ μ) →
        ∀ lam μ ν : Fin 5,
          ymCovDerivCurvature A dA d2A lam μ ν +
          ymCovDerivCurvature A dA d2A μ ν lam +
          ymCovDerivCurvature A dA d2A ν lam μ = 0)) ∧
    -- (3) Exact algebraic 5D Lovelock-CS matching, diagonal Bianchi-I GB cancellation, and AdS_5 kinetic degeneracy
    ((∀ L : ℝ, L ≠ 0 →
        lovelockAds5BareLambda (L ^ 2 / 4) L = -(3 / L ^ 2) ∧
        lovelockAds5BareLambda 0 L = -(6 / L ^ 2) ∧
        (∀ κ : ℝ, lovelock5DEom (L ^ 2 / 4) (-(3 / L ^ 2)) κ = 3 * L ^ 2 * (κ + 1 / L ^ 2) ^ 2) ∧
        (∀ alphaGb lambdaBare : ℝ,
          (∀ κ : ℝ, lovelock5DEom alphaGb lambdaBare κ = 3 * L ^ 2 * (κ + 1 / L ^ 2) ^ 2) ↔
          alphaGb = L ^ 2 / 4 ∧ lambdaBare = -(3 / L ^ 2))) ∧
     (∀ alphaGb L : ℝ, L ≠ 0 →
        (∀ κ : ℝ,
          2 * lovelock5DEom alphaGb (lovelockAds5BareLambda alphaGb L) κ =
          12 * lovelockAds5KineticPrefactor alphaGb L * (κ + 1 / L ^ 2) +
          24 * alphaGb * (κ + 1 / L ^ 2) ^ 2) ∧
        HasDerivAt (fun κ => 2 * lovelock5DEom alphaGb (lovelockAds5BareLambda alphaGb L) κ)
          (12 * lovelockAds5KineticPrefactor alphaGb L) (-(1 / L ^ 2)) ∧
        (lovelockAds5KineticPrefactor alphaGb L = 0 ↔ alphaGb = L ^ 2 / 4) ∧
        (0 ≤ alphaGb → alphaGb < L ^ 2 / 4 → 0 < lovelockAds5KineticPrefactor alphaGb L) ∧
        (L ^ 2 / 4 < alphaGb → lovelockAds5KineticPrefactor alphaGb L < 0) ∧
        lovelockAds5KineticPrefactor (L ^ 2 / 4) L = 0 ∧
        lovelockAds5KineticPrefactor (L ^ 2 / 8) L = 1 / 2 ∧
        lovelockAds5KineticPrefactor 0 L = 1) ∧
     (∀ (a1 a2 a3 a4 a1' a2' a3' a4' a1'' a2'' a3'' a4'' : ℝ → ℝ) (t : ℝ),
        a1 t ≠ 0 → a2 t ≠ 0 → a3 t ≠ 0 → a4 t ≠ 0 →
        HasDerivAt a1 (a1' t) t → HasDerivAt a2 (a2' t) t →
        HasDerivAt a3 (a3' t) t → HasDerivAt a4 (a4' t) t →
        HasDerivAt a1' (a1'' t) t → HasDerivAt a2' (a2'' t) t →
        HasDerivAt a3' (a3'' t) t → HasDerivAt a4' (a4'' t) t →
        HasDerivAt
          (fun τ =>
            8 * (a2' τ * a3' τ * a4' τ * a1 τ +
                 a1' τ * a3' τ * a4' τ * a2 τ +
                 a1' τ * a2' τ * a4' τ * a3 τ +
                 a1' τ * a2' τ * a3' τ * a4 τ))
          ((a1 t * a2 t * a3 t * a4 t) *
            diag5DGaussBonnet (a1' t / a1 t) (a2' t / a2 t) (a3' t / a3 t) (a4' t / a4 t)
              (a1'' t / a1 t) (a2'' t / a2 t) (a3'' t / a3 t) (a4'' t / a4 t) +
           8 * a1' t * a2' t * a3' t * a4' t) t)) := by
  have hLov := lovelock5D_cs_matching_and_ads5_degeneracy
  exact ⟨⟨gamma5D_clifford, su22HermitianH_properties, so42_hermitian_and_traceless, so42J_comm_J,
          so42J_comm_P, so42PRescaled_comm_PRescaled, gamma5D_trace_pfaffian, trace_P_J_J_eq_pfaffian⟩,
         ⟨fun L hL om dOm e dE hO μ ν => so42_curvature_splitting L hL om dOm e dE hO μ ν,
          fun R _ A dA d2A hS lam μ ν => off_shell_nonabelian_bianchi A dA d2A hS lam μ ν⟩,
         ⟨hLov.1, hLov.2, diag5D_gauss_bonnet_total_derivative⟩⟩

end RadiativeLorentzO31ZWF4AndDiscreteBianchiRegge
end Vibe

end
end
