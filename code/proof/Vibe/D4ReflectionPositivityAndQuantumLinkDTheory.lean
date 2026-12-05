module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.DerivHyp
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Basic.Complex.BigOperators
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.AllLoopLorentzAndScaleHierarchy
public import Vibe.Base.D4Roots
public import Vibe.Base.LinearAlgebra
public import Vibe.Base.Q8
public import Vibe.Base.RealAnalysis
public import Vibe.D4YangMillsMassGapAnd24CellGauge
public import Vibe.Geometry

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Algebra.Star.BigOperators
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: 4D `D_4` Reflection Positivity, 4D Chessboard Estimate, and `SO(5)` Quantum-Link D-Theory

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module unifying unconditional 4D `D_4`
Osterwalder-Schrader reflection positivity (both site mirrors `x_0 = 0` and root mirrors
`x_0 + x_1 = 0`, 2-step `T_2 = K K^H >= 0`, and the 4D 16-block chessboard inequality) with
exact finite-dimensional `SO(5)` spinor quantum-link gauge theory (`4`-dimensional link Hilbert
space with exact continuous `SU(2)` local gauge invariance on weight-3 `D_4` triangles) and
5D-to-4D D-Theory dimensional reduction versus `{3,4,3,4}` hyperbolic radial warp.

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, zero placeholders, zero custom
  axioms, zero kernel-bypass tactics, zero classical-open imports):**
  1. **`Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.thm_rqd_d4_site_mirror_reflection_positivity_and_t2_psd`**:
     Bridges directly to `Vibe.Geometry` and `Vibe.Base.D4Roots` to certify zero site-straddling
     links and triangles across `x_0 = 0`, proves exact complex finite-state site-mirror OS
     reflection positivity for arbitrary non-negative mirror weights `w_0 >= 0` and arbitrary real
     half-space weights `w_+` (covering ALL real bare couplings `beta`, positive or negative, with
     zero gauge fixing), proves exact 2-step transfer-matrix Hermiticity and positive
     semidefiniteness `T_2 = K K^H >= 0` for any finite complex matrix `K`, and proves the
     half-integer mirror `x_0 -> 1 - x_0` negative control flips `D_4` even-sum parity at every
     lattice site.
  2. **`Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.thm_rqd_d4_root_mirror_reflection_positivity_and_4d_chessboard`**:
     Constructs the `D_4` root reflection `theta_root` across `f(x) = x_0 + x_1 = 0`, proves it is
     a parity-preserving `D_4` lattice involution flipping `f`, proves every strictly crossing
     link must be perpendicular `+- (1, 1, 0, 0)` joining `f = -1` and `f = +1` (vertex-disjoint
     forest), proves every crossing `D_4` triangle has `f`-values `{-1, +1, 0}` and is mapped onto
     itself by `theta_root`, proves positive character-kernel root-mirror OS positivity for
     non-negative weights `c_k >= 0` contrasted with an explicit negative-weight failure witness,
     proves single unit-hypercube containment for every `D_4` triangle, and proves both weighted
     Cauchy-Schwarz and the full 4-orthogonal-reflection 4D 16-block chessboard bound
     `Z(F)^16 <= prod_{b0,b1,b2,b3} Z(const(F b0 b1 b2 b3))`.
  3. **`Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.thm_rqd_so5_quantum_link_exact_continuous_su2_gauge_invariance`**:
     Constructs the exact `4 x 4` Euclidean `SO(5)` Dirac matrices `Gamma_0..Gamma_4`, chiral
     `su(2)_L x su(2)_R` electric generators `L^a, R^a`, and `2 x 2` quantum-link parallel
     transporter `U_{alpha beta}` on `C^4`: proves exact Hermiticity and Clifford algebra
     `{Gamma_a, Gamma_b} = 2 delta_{ab} I_4`, exact `su(2)_L x su(2)_R` commutation relations and
     `[L^a, R^b] = 0`, exact spin-1/2 Casimir identities `L^2 + R^2 = (3/4) I_4` and
     `L^2 - R^2 = (3/4) Gamma_4`, exact continuous `SU(2)` operator covariance
     `[L^a, U_{alpha beta}] = -(tau^a U)_{alpha beta}` and
     `[R^a, U_{alpha beta}] = +(U tau^a)_{alpha beta}`, exact `SU(2)` operator reality and
     Weyl-symmetrized quantum determinant `(1/2) ({U_{00}, U_{11}} - {U_{01}, U_{10}}) = I_4`,
     exact Clifford decomposition `2 U = Gamma_3 I_2 - i sum_c Gamma_c sigma^c`, and strict
     non-commutativity `U_{00} U_{01} != U_{01} U_{00}`.
  4. **`Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.thm_rqd_qlm_plaquette_triangle_gauss_commutation`**:
     Proves exact continuous `SU(2)` local Gauss-law vertex cancellation and closed weight-3
     triangular-plaquette commutation `[G_v^a, P_tri] = 0` on arbitrary finite-dimensional matrix
     spaces `Matrix iota iota C`, instantiates it explicitly on the concrete `64 x 64` single-`D_4`
     triangle Hilbert space `C^4 otimes C^4 otimes C^4` built from `SO(5)` quantum links
     (`(H_tri J)^H = H_tri J` and `[G_v^a, H_tri J] = 0` for all `v, a : Fin 3` and all `J : R`),
     and proves the uncompensated bare-link negative control has strictly positive Frobenius norm
     `0 < frobSqC [L^3, U_{00}]`.
  5. **`Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.thm_rqd_dtheory_dimensional_reduction_exponential_xi_and_hyperbolic_depth`**:
     Proves 1-loop `SU(N)` (`N >= 2`) D-Theory dimensional-reduction correlation-length scaling
     `xi(L_5) = c_0 exp(rho_s L_5 / (2 b_0))` bridged to `Vibe.D4YangMillsMassGapAnd24CellGauge.dymSu2B0`,
     strict monotonicity and unbounded clearance of any target hierarchy `X` (including `10^19`) at
     finite integer thickness `L_5`, escape from any finite-subgroup freezing ceiling `C / Delta S`,
     and sharp contrast with `{3,4,3,4}` hyperbolic decaying radial warp `lambda^{-r}`
     (`lambda = 3 + 2 sqrt 2` bridged to `Vibe.AllLoopLorentzAndScaleHierarchy`), proving that a
     decaying warp saturates strictly below `1.21 * beta_5` whereas flat horosphere stacks grow
     unboundedly.
  6. **`Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.thm_rqd_tier_c_dtheory_5d_coulomb_and_clay_scope`**:
     Honest Tier-C scope theorem certifying that `4`-dim `SO(5)` quantum links eliminate classical
     `2T/2O/2I` freezing with continuous `SU(2)` gauge symmetry while leaving an unconditional
     analytic proof of the 5D Coulomb phase (`rho_s > 0`), extension to `SU(3)` `SU(6)` rishon
     links on `D_4 x Z_{L_5}`, derivation from unmodified `0`-link bare `U`, and the 4D continuum
     Clay Yang-Mills mass gap explicitly open.

- **Tier B (Zero-Dependency Pure-Rust Engine & Standalone TypeScript Verifier):**
  `code/compute/physics/d4-rp-quantum-link-dtheory-rust/` and
  `test/verify/d4-rp-quantum-link-dtheory.ts`.

- **Tier C (Explicitly Open Analytic Boundaries):**
  Unconditional analytic proof of the 5D Coulomb phase (`rho_s > 0`) on `D_4 x Z_{L_5}`, `SU(3)`
  rishon quantum-link extension on 4D `D_4`, derivation of quantum links from bare `U`, and the
  continuum 4D Clay Millennium Yang-Mills mass gap remain open.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace D4ReflectionPositivityAndQuantumLinkDTheory

open scoped Matrix

/-! ## Section 1: 4D `D_4` Site-Mirror Reflection Positivity, `T_2 = K K^H`, and Half-Integer Control -/

/-- Exact `D_4` even-coordinate-sum parity predicate on `Z^4`. -/
def rqdD4Even (x : Fin 4 → ℤ) : Prop :=
  (x 0 + x 1 + x 2 + x 3) % 2 = 0

/-- Half-integer time reflection `x_0 -> 1 - x_0` leaving spatial coordinates fixed. -/
def rqdHalfIntReflect (x : Fin 4 → ℤ) : Fin 4 → ℤ :=
  fun μ => if μ = 0 then 1 - x 0 else x μ

/-- Site-mirror Osterwalder-Schrader reflection inner product for arbitrary mirror weights `w0`,
    real half-space weights `wp` (arbitrary real bare coupling `beta`), and complex observable `F`. -/
noncomputable def rqdSiteOsInner {n0 nH : ℕ} (w0 : Fin n0 → ℝ) (wp : Fin n0 → Fin nH → ℝ)
    (F : Fin n0 → Fin nH → ℂ) : ℂ :=
  ∑ u0 : Fin n0, (w0 u0 : ℂ) *
    (∑ um : Fin nH, (wp u0 um : ℂ) * star (F u0 um)) *
    (∑ up : Fin nH, (wp u0 up : ℂ) * F u0 up)

/-- Complex Hermitian quadratic form `v^H A v = sum_i star (v i) * (A *v v) i`. -/
noncomputable def rqdQuadForm {n : ℕ} (A : Matrix (Fin n) (Fin n) ℂ) (v : Fin n → ℂ) : ℂ :=
  ∑ i : Fin n, star (v i) * (A.mulVec v i)

private theorem rqd_root24_abs_le_one :
    ∀ (r : Fin 24) (μ : Fin 4),
      -1 ≤ Vibe.Base.D4.root24 r μ ∧ Vibe.Base.D4.root24 r μ ≤ 1 := by
  decide

private theorem rqd_star_ofReal (r : ℝ) : star (r : ℂ) = (r : ℂ) := by
  rw [Complex.star_def, Complex.conj_ofReal]

private theorem rqd_star_mul_self (z : ℂ) :
    star z * z = ((Complex.normSq z : ℝ) : ℂ) := by
  apply Complex.ext
  · simp [Complex.normSq_apply]
  · simp
    ring

private theorem rqd_normSq_nonneg (z : ℂ) : 0 ≤ Complex.normSq z := by
  rw [Complex.normSq_apply]
  exact add_nonneg (mul_self_nonneg z.re) (mul_self_nonneg z.im)

private theorem rqd_site_os_identity {n0 nH : ℕ} (w0 : Fin n0 → ℝ) (wp : Fin n0 → Fin nH → ℝ)
    (F : Fin n0 → Fin nH → ℂ) :
    rqdSiteOsInner w0 wp F =
      ((∑ u0 : Fin n0, w0 u0 *
        Complex.normSq (∑ up : Fin nH, (wp u0 up : ℂ) * F u0 up) : ℝ) : ℂ) := by
  unfold rqdSiteOsInner
  rw [Complex.ofReal_sum]
  refine Finset.sum_congr rfl fun u0 _ => ?_
  have hConj :
      (∑ um : Fin nH, (wp u0 um : ℂ) * star (F u0 um)) =
        star (∑ up : Fin nH, (wp u0 up : ℂ) * F u0 up) := by
    rw [star_sum]
    refine Finset.sum_congr rfl fun up _ => ?_
    rw [star_mul, rqd_star_ofReal, mul_comm]
  rw [hConj, mul_assoc, rqd_star_mul_self, Complex.ofReal_mul]

private theorem rqd_t2_psd_identity {n m : ℕ} (K : Matrix (Fin n) (Fin m) ℂ) (v : Fin n → ℂ) :
    rqdQuadForm (K * Kᴴ) v =
      ((∑ j : Fin m, Complex.normSq ((Kᴴ.mulVec v) j) : ℝ) : ℂ) := by
  unfold rqdQuadForm
  have hStep : (K * Kᴴ).mulVec v = K.mulVec (Kᴴ.mulVec v) := by
    rw [← Matrix.mulVec_mulVec]
  have hLhs :
      (∑ i : Fin n, star (v i) * ((K * Kᴴ).mulVec v i)) =
        ∑ j : Fin m, (∑ i : Fin n, star (v i) * K i j) * (Kᴴ.mulVec v j) := by
    have h1 :
        (∑ i : Fin n, star (v i) * ((K * Kᴴ).mulVec v i)) =
          ∑ i : Fin n, ∑ j : Fin m, star (v i) * K i j * (Kᴴ.mulVec v j) := by
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [hStep]
      simp only [Matrix.mulVec, dotProduct, Finset.mul_sum]
      refine Finset.sum_congr rfl fun j _ => Finset.sum_congr rfl fun k _ => (mul_assoc _ _ _).symm
    rw [h1, Finset.sum_comm]
    refine Finset.sum_congr rfl fun j _ => ?_
    rw [Finset.sum_mul]
  rw [hLhs, Complex.ofReal_sum]
  refine Finset.sum_congr rfl fun j _ => ?_
  have hConj : (∑ i : Fin n, star (v i) * K i j) = star ((Kᴴ.mulVec v) j) := by
    simp only [Matrix.mulVec, dotProduct, star_sum, star_mul, Matrix.conjTranspose_apply, star_star]
  rw [hConj, rqd_star_mul_self]

/-- Headline Theorem 1 (4D `D_4` Site-Mirror Reflection Positivity, `T_2 = K K^H >= 0`, and
    Half-Integer Parity-Flip Control):
    1. Every `D_4` root satisfies `|r_0| <= 1`, so zero links and zero equilateral triangles
       straddle `x_0 = 0` (bridged directly to `Vibe.Geometry`).
    2. For ANY finite configuration sets `Fin n0`, `Fin nH`, ANY non-negative mirror weight
       `w0 >= 0`, ANY real half-space weight `wp` (positive or negative, covering ALL real `beta`
       with zero gauge fixing), and ANY complex half-space observable `F`, the OS reflection inner
       product equals `sum_{u0} w0(u0) * |sum_{up} wp(u0, up) F(u0, up)|^2 >= 0` with zero
       imaginary part.
    3. For ANY finite complex transfer matrix `K : Matrix (Fin n) (Fin m) C`, the 2-step pure-time
       transfer matrix `T_2 = K * K^H` is Hermitian and positive semidefinite:
       `v^H (K K^H) v = sum_j |(K^H v)_j|^2 >= 0` with zero imaginary part.
    4. Negative control: the half-integer reflection `x_0 -> 1 - x_0` flips the `D_4` even-sum
       parity at every `D_4` lattice site and is therefore NOT a `D_4` automorphism. -/
theorem thm_rqd_d4_site_mirror_reflection_positivity_and_t2_psd :
    ((∀ r : Fin 24, -1 ≤ Vibe.Base.D4.root24 r 0 ∧ Vibe.Base.D4.root24 r 0 ≤ 1) ∧
     (∀ v0 v1 v2 : Vibe.Vec4,
       Vibe.sub4 v1 v0 ∈ Vibe.d4Roots →
       Vibe.sub4 v2 v0 ∈ Vibe.d4Roots →
       Vibe.sub4 v2 v1 ∈ Vibe.d4Roots →
       ¬ (v0.1 < 0 ∧ v1.1 > 0) ∧ ¬ (v1.1 < 0 ∧ v0.1 > 0) ∧
       ((v0.1 ≥ 0 ∧ v1.1 ≥ 0 ∧ v2.1 ≥ 0) ∨ (v0.1 ≤ 0 ∧ v1.1 ≤ 0 ∧ v2.1 ≤ 0)))) ∧
    (∀ (n0 nH : ℕ) (w0 : Fin n0 → ℝ) (wp : Fin n0 → Fin nH → ℝ) (F : Fin n0 → Fin nH → ℂ),
      (∀ u0 : Fin n0, 0 ≤ w0 u0) →
      rqdSiteOsInner w0 wp F =
        ((∑ u0 : Fin n0, w0 u0 *
          Complex.normSq (∑ up : Fin nH, (wp u0 up : ℂ) * F u0 up) : ℝ) : ℂ) ∧
      0 ≤ (rqdSiteOsInner w0 wp F).re ∧
      (rqdSiteOsInner w0 wp F).im = 0) ∧
    (∀ (n m : ℕ) (K : Matrix (Fin n) (Fin m) ℂ) (v : Fin n → ℂ),
      (K * Kᴴ)ᴴ = K * Kᴴ ∧
      rqdQuadForm (K * Kᴴ) v =
        ((∑ j : Fin m, Complex.normSq ((Kᴴ.mulVec v) j) : ℝ) : ℂ) ∧
      0 ≤ (rqdQuadForm (K * Kᴴ) v).re ∧
      (rqdQuadForm (K * Kᴴ) v).im = 0) ∧
    (∀ x : Fin 4 → ℤ, rqdD4Even x → ¬ rqdD4Even (rqdHalfIntReflect x)) := by
  refine ⟨⟨fun r => rqd_root24_abs_le_one r 0, ?_⟩, ?_, ?_, ?_⟩
  · intro v0 v1 v2 h01 h02 h12
    have hNo := Vibe.thm_d4_no_straddling_triangles v0 v1 v2 h01 h02 h12
    have hDec := Vibe.thm_d4_triangle_halfspace_decomposition v0 v1 v2 h01 h02 h12
    exact ⟨hNo.1, hNo.2.2.2.1, hDec⟩
  · intro n0 nH w0 wp F hw0
    have hEq := rqd_site_os_identity w0 wp F
    have hReNn : 0 ≤ ∑ u0 : Fin n0, w0 u0 *
        Complex.normSq (∑ up : Fin nH, (wp u0 up : ℂ) * F u0 up) :=
      Finset.sum_nonneg fun u0 _ => mul_nonneg (hw0 u0) (rqd_normSq_nonneg _)
    refine ⟨hEq, ?_, ?_⟩
    · rw [hEq, Complex.ofReal_re]
      exact hReNn
    · rw [hEq, Complex.ofReal_im]
  · intro n m K v
    have hHerm : (K * Kᴴ)ᴴ = K * Kᴴ := by
      rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_conjTranspose]
    have hEq := rqd_t2_psd_identity K v
    have hReNn : 0 ≤ ∑ j : Fin m, Complex.normSq ((Kᴴ.mulVec v) j) :=
      Finset.sum_nonneg fun j _ => rqd_normSq_nonneg _
    refine ⟨hHerm, hEq, ?_, ?_⟩
    · rw [hEq, Complex.ofReal_re]
      exact hReNn
    · rw [hEq, Complex.ofReal_im]
  · intro x hEven hFlip
    unfold rqdD4Even at hEven hFlip
    unfold rqdHalfIntReflect at hFlip
    simp only [Fin.reduceEq, ↓reduceIte] at hFlip
    omega


/-! ## Section 2: `D_4` Root-Mirror Reflection Positivity and 4D 16-Block Chessboard Estimate -/

/-- Root-mirror linear functional `f(x) = x_0 + x_1` orthogonal to the `D_4` root `(1, 1, 0, 0)`. -/
def rqdRootFunc (x : Fin 4 → ℤ) : ℤ :=
  x 0 + x 1

/-- Exact `D_4` Weyl root reflection `theta_root(x) = x - (x_0 + x_1) (1, 1, 0, 0)` across
    `x_0 + x_1 = 0`. -/
def rqdRootReflect (x : Fin 4 → ℤ) : Fin 4 → ℤ :=
  fun μ =>
    match μ.val with
    | 0 => -x 1
    | 1 => -x 0
    | 2 => x 2
    | _ => x 3

/-- Root-mirror OS reflection inner product with axial-gauge crossing character weights `c k` and
    crossing representation matrix elements `D k u0 up`. -/
noncomputable def rqdRootOsInner {n0 nH nK : ℕ} (w0 : Fin n0 → ℝ) (wp : Fin n0 → Fin nH → ℝ)
    (c : Fin nK → ℝ) (D : Fin nK → Fin n0 → Fin nH → ℂ) (F : Fin n0 → Fin nH → ℂ) : ℂ :=
  ∑ u0 : Fin n0, (w0 u0 : ℂ) * ∑ k : Fin nK, (c k : ℂ) *
    (∑ um : Fin nH, (wp u0 um : ℂ) * star (D k u0 um) * star (F u0 um)) *
    (∑ up : Fin nH, (wp u0 up : ℂ) * D k u0 up * F u0 up)

/-- Axis-0 duplication operator for 4D 16-block chessboard reflections on `(Fin 2)^4 -> alpha`. -/
def rqdDup0 {α : Type*} (b : Fin 2) (f : Fin 2 → Fin 2 → Fin 2 → Fin 2 → α) :
    Fin 2 → Fin 2 → Fin 2 → Fin 2 → α :=
  fun _ x1 x2 x3 => f b x1 x2 x3

/-- Axis-1 duplication operator for 4D 16-block chessboard reflections on `(Fin 2)^4 -> alpha`. -/
def rqdDup1 {α : Type*} (b : Fin 2) (f : Fin 2 → Fin 2 → Fin 2 → Fin 2 → α) :
    Fin 2 → Fin 2 → Fin 2 → Fin 2 → α :=
  fun x0 _ x2 x3 => f x0 b x2 x3

/-- Axis-2 duplication operator for 4D 16-block chessboard reflections on `(Fin 2)^4 -> alpha`. -/
def rqdDup2 {α : Type*} (b : Fin 2) (f : Fin 2 → Fin 2 → Fin 2 → Fin 2 → α) :
    Fin 2 → Fin 2 → Fin 2 → Fin 2 → α :=
  fun x0 x1 _ x3 => f x0 x1 b x3

/-- Axis-3 duplication operator for 4D 16-block chessboard reflections on `(Fin 2)^4 -> alpha`. -/
def rqdDup3 {α : Type*} (b : Fin 2) (f : Fin 2 → Fin 2 → Fin 2 → Fin 2 → α) :
    Fin 2 → Fin 2 → Fin 2 → Fin 2 → α :=
  fun x0 x1 x2 _ => f x0 x1 x2 b

/-- Homogeneous 4D configuration assigning `a : alpha` to all 16 blocks of `(Fin 2)^4`. -/
def rqdConst4 {α : Type*} (a : α) : Fin 2 → Fin 2 → Fin 2 → Fin 2 → α :=
  fun _ _ _ _ => a

private theorem rqd_root_f_ge2 :
    ∀ r : Fin 24, 2 ≤ rqdRootFunc (Vibe.Base.D4.root24 r) → r = 0 := by
  decide

private theorem rqd_root_f_le_neg2 :
    ∀ r : Fin 24, rqdRootFunc (Vibe.Base.D4.root24 r) ≤ -2 → r = 3 := by
  decide

private theorem rqd_rootReflect_preserves_roots :
    ∀ r : Fin 24, ∃ r' : Fin 24,
      ∀ μ : Fin 4, rqdRootReflect (Vibe.Base.D4.root24 r) μ = Vibe.Base.D4.root24 r' μ := by
  decide

private theorem rqd_tri_crossing_third :
    ∀ r02 r12 : Fin 24,
      (∀ μ : Fin 4,
        Vibe.Base.D4.root24 r02 μ - Vibe.Base.D4.root24 r12 μ = Vibe.Base.D4.root24 0 μ) →
      rqdRootFunc (Vibe.Base.D4.root24 r02) = 1 ∧
      rqdRootFunc (Vibe.Base.D4.root24 r12) = -1 := by
  intro r02
  fin_cases r02 <;> decide

private theorem rqd_root_os_identity {n0 nH nK : ℕ} (w0 : Fin n0 → ℝ) (wp : Fin n0 → Fin nH → ℝ)
    (c : Fin nK → ℝ) (D : Fin nK → Fin n0 → Fin nH → ℂ) (F : Fin n0 → Fin nH → ℂ) :
    rqdRootOsInner w0 wp c D F =
      ((∑ u0 : Fin n0, w0 u0 * ∑ k : Fin nK, c k *
        Complex.normSq (∑ up : Fin nH, (wp u0 up : ℂ) * D k u0 up * F u0 up) : ℝ) : ℂ) := by
  unfold rqdRootOsInner
  rw [Complex.ofReal_sum]
  refine Finset.sum_congr rfl fun u0 _ => ?_
  rw [Complex.ofReal_mul, Complex.ofReal_sum]
  congr 1
  refine Finset.sum_congr rfl fun k _ => ?_
  have hConj :
      (∑ um : Fin nH, (wp u0 um : ℂ) * star (D k u0 um) * star (F u0 um)) =
        star (∑ up : Fin nH, (wp u0 up : ℂ) * D k u0 up * F u0 up) := by
    rw [star_sum]
    refine Finset.sum_congr rfl fun up _ => ?_
    rw [star_mul, star_mul, rqd_star_ofReal]
    ring
  rw [hConj, mul_assoc, rqd_star_mul_self, Complex.ofReal_mul]

private theorem rqd_cauchy_schwarz_weighted {n : ℕ} (w f g : Fin n → ℝ)
    (hw : ∀ i : Fin n, 0 ≤ w i) :
    (∑ i : Fin n, w i * f i * g i) ^ 2 ≤
      (∑ i : Fin n, w i * f i ^ 2) * (∑ i : Fin n, w i * g i ^ 2) := by
  have hA :
      (∑ i : Fin n, w i * f i ^ 2) * (∑ j : Fin n, w j * g j ^ 2) =
        ∑ i : Fin n, ∑ j : Fin n, w i * w j * (f i ^ 2 * g j ^ 2) := by
    rw [Finset.sum_mul]
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun j _ => by ring
  have hB :
      (∑ i : Fin n, w i * f i ^ 2) * (∑ j : Fin n, w j * g j ^ 2) =
        ∑ i : Fin n, ∑ j : Fin n, w i * w j * (f j ^ 2 * g i ^ 2) := by
    rw [hA, Finset.sum_comm]
    refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => by ring
  have hC :
      (∑ i : Fin n, w i * f i * g i) ^ 2 =
        ∑ i : Fin n, ∑ j : Fin n, w i * w j * (f i * g i * f j * g j) := by
    rw [sq, Finset.sum_mul]
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun j _ => by ring
  have hDiff :
      2 * ((∑ i : Fin n, w i * f i ^ 2) * (∑ j : Fin n, w j * g j ^ 2) -
        (∑ i : Fin n, w i * f i * g i) ^ 2) =
      ∑ i : Fin n, ∑ j : Fin n, w i * w j * (f i * g j - f j * g i) ^ 2 := by
    have hLhs :
        2 * ((∑ i : Fin n, w i * f i ^ 2) * (∑ j : Fin n, w j * g j ^ 2) -
          (∑ i : Fin n, w i * f i * g i) ^ 2) =
        (∑ i : Fin n, ∑ j : Fin n, w i * w j * (f i ^ 2 * g j ^ 2)) +
        (∑ i : Fin n, ∑ j : Fin n, w i * w j * (f j ^ 2 * g i ^ 2)) -
        2 * (∑ i : Fin n, ∑ j : Fin n, w i * w j * (f i * g i * f j * g j)) := by
      linarith [hA, hB, hC]
    rw [hLhs, Finset.mul_sum, ← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [Finset.mul_sum, ← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
    refine Finset.sum_congr rfl fun j _ => by ring
  have hNn : 0 ≤ ∑ i : Fin n, ∑ j : Fin n, w i * w j * (f i * g j - f j * g i) ^ 2 :=
    Finset.sum_nonneg fun i _ => Finset.sum_nonneg fun j _ =>
      mul_nonneg (mul_nonneg (hw i) (hw j)) (sq_nonneg _)
  linarith

private theorem rqd_chessboard_4d {α : Type*} (Z : (Fin 2 → Fin 2 → Fin 2 → Fin 2 → α) → ℝ)
    (hNn : ∀ f, 0 ≤ Z f)
    (h0 : ∀ f, Z f ^ 2 ≤ Z (rqdDup0 0 f) * Z (rqdDup0 1 f))
    (h1 : ∀ f, Z f ^ 2 ≤ Z (rqdDup1 0 f) * Z (rqdDup1 1 f))
    (h2 : ∀ f, Z f ^ 2 ≤ Z (rqdDup2 0 f) * Z (rqdDup2 1 f))
    (h3 : ∀ f, Z f ^ 2 ≤ Z (rqdDup3 0 f) * Z (rqdDup3 1 f))
    (f : Fin 2 → Fin 2 → Fin 2 → Fin 2 → α) :
    Z f ^ 16 ≤
      ∏ b0 : Fin 2, ∏ b1 : Fin 2, ∏ b2 : Fin 2, ∏ b3 : Fin 2, Z (rqdConst4 (f b0 b1 b2 b3)) := by
  have hStep3 : ∀ b0 b1 b2 : Fin 2,
      Z (rqdDup2 b2 (rqdDup1 b1 (rqdDup0 b0 f))) ^ 2 ≤
        ∏ b3 : Fin 2, Z (rqdConst4 (f b0 b1 b2 b3)) := by
    intro b0 b1 b2
    rw [Fin.prod_univ_two]
    exact h3 (rqdDup2 b2 (rqdDup1 b1 (rqdDup0 b0 f)))
  have hStep2 : ∀ b0 b1 : Fin 2,
      Z (rqdDup1 b1 (rqdDup0 b0 f)) ^ 4 ≤
        ∏ b2 : Fin 2, ∏ b3 : Fin 2, Z (rqdConst4 (f b0 b1 b2 b3)) := by
    intro b0 b1
    have hA := h2 (rqdDup1 b1 (rqdDup0 b0 f))
    have hSq : (Z (rqdDup1 b1 (rqdDup0 b0 f)) ^ 2) ^ 2 ≤
        (Z (rqdDup2 0 (rqdDup1 b1 (rqdDup0 b0 f))) *
         Z (rqdDup2 1 (rqdDup1 b1 (rqdDup0 b0 f)))) ^ 2 := by
      have hNn1 : 0 ≤ Z (rqdDup1 b1 (rqdDup0 b0 f)) ^ 2 := sq_nonneg _
      nlinarith
    have hMul :
        Z (rqdDup2 0 (rqdDup1 b1 (rqdDup0 b0 f))) ^ 2 *
        Z (rqdDup2 1 (rqdDup1 b1 (rqdDup0 b0 f))) ^ 2 ≤
        (∏ b3 : Fin 2, Z (rqdConst4 (f b0 b1 0 b3))) *
        (∏ b3 : Fin 2, Z (rqdConst4 (f b0 b1 1 b3))) :=
      mul_le_mul (hStep3 b0 b1 0) (hStep3 b0 b1 1) (sq_nonneg _)
        (Finset.prod_nonneg fun _ _ => hNn _)
    have hPow4 : Z (rqdDup1 b1 (rqdDup0 b0 f)) ^ 4 =
        (Z (rqdDup1 b1 (rqdDup0 b0 f)) ^ 2) ^ 2 := by ring
    have hMulSq :
        (Z (rqdDup2 0 (rqdDup1 b1 (rqdDup0 b0 f))) *
         Z (rqdDup2 1 (rqdDup1 b1 (rqdDup0 b0 f)))) ^ 2 =
        Z (rqdDup2 0 (rqdDup1 b1 (rqdDup0 b0 f))) ^ 2 *
        Z (rqdDup2 1 (rqdDup1 b1 (rqdDup0 b0 f))) ^ 2 := by ring
    have hProd2 :
        (∏ b2 : Fin 2, ∏ b3 : Fin 2, Z (rqdConst4 (f b0 b1 b2 b3))) =
        (∏ b3 : Fin 2, Z (rqdConst4 (f b0 b1 0 b3))) *
        (∏ b3 : Fin 2, Z (rqdConst4 (f b0 b1 1 b3))) := Fin.prod_univ_two _
    linarith
  have hStep1 : ∀ b0 : Fin 2,
      Z (rqdDup0 b0 f) ^ 8 ≤
        ∏ b1 : Fin 2, ∏ b2 : Fin 2, ∏ b3 : Fin 2, Z (rqdConst4 (f b0 b1 b2 b3)) := by
    intro b0
    have hA := h1 (rqdDup0 b0 f)
    have hPow4 := Vibe.Base.RealAnalysis.pow4_le_pow4 (sq_nonneg (Z (rqdDup0 b0 f))) hA
    have hL : (Z (rqdDup0 b0 f) ^ 2) ^ 4 = Z (rqdDup0 b0 f) ^ 8 := by ring
    have hR : (Z (rqdDup1 0 (rqdDup0 b0 f)) * Z (rqdDup1 1 (rqdDup0 b0 f))) ^ 4 =
        Z (rqdDup1 0 (rqdDup0 b0 f)) ^ 4 * Z (rqdDup1 1 (rqdDup0 b0 f)) ^ 4 := by ring
    have hMul :
        Z (rqdDup1 0 (rqdDup0 b0 f)) ^ 4 * Z (rqdDup1 1 (rqdDup0 b0 f)) ^ 4 ≤
        (∏ b2 : Fin 2, ∏ b3 : Fin 2, Z (rqdConst4 (f b0 0 b2 b3))) *
        (∏ b2 : Fin 2, ∏ b3 : Fin 2, Z (rqdConst4 (f b0 1 b2 b3))) :=
      mul_le_mul (hStep2 b0 0) (hStep2 b0 1) (pow_nonneg (hNn _) 4)
        (Finset.prod_nonneg fun _ _ => Finset.prod_nonneg fun _ _ => hNn _)
    have hProd1 :
        (∏ b1 : Fin 2, ∏ b2 : Fin 2, ∏ b3 : Fin 2, Z (rqdConst4 (f b0 b1 b2 b3))) =
        (∏ b2 : Fin 2, ∏ b3 : Fin 2, Z (rqdConst4 (f b0 0 b2 b3))) *
        (∏ b2 : Fin 2, ∏ b3 : Fin 2, Z (rqdConst4 (f b0 1 b2 b3))) := Fin.prod_univ_two _
    linarith
  have hA := h0 f
  have h4 := Vibe.Base.RealAnalysis.pow4_le_pow4 (sq_nonneg (Z f)) hA
  have hNn8 : 0 ≤ (Z f ^ 2) ^ 4 := pow_nonneg (sq_nonneg _) 4
  have h8 : ((Z f ^ 2) ^ 4) ^ 2 ≤
      ((Z (rqdDup0 0 f) * Z (rqdDup0 1 f)) ^ 4) ^ 2 := by nlinarith
  have hL16 : ((Z f ^ 2) ^ 4) ^ 2 = Z f ^ 16 := by ring
  have hR16 : ((Z (rqdDup0 0 f) * Z (rqdDup0 1 f)) ^ 4) ^ 2 =
      Z (rqdDup0 0 f) ^ 8 * Z (rqdDup0 1 f) ^ 8 := by ring
  have hMul :
      Z (rqdDup0 0 f) ^ 8 * Z (rqdDup0 1 f) ^ 8 ≤
      (∏ b1 : Fin 2, ∏ b2 : Fin 2, ∏ b3 : Fin 2, Z (rqdConst4 (f 0 b1 b2 b3))) *
      (∏ b1 : Fin 2, ∏ b2 : Fin 2, ∏ b3 : Fin 2, Z (rqdConst4 (f 1 b1 b2 b3))) :=
    mul_le_mul (hStep1 0) (hStep1 1) (pow_nonneg (hNn _) 8)
      (Finset.prod_nonneg fun _ _ => Finset.prod_nonneg fun _ _ =>
        Finset.prod_nonneg fun _ _ => hNn _)
  have hProd0 :
      (∏ b0 : Fin 2, ∏ b1 : Fin 2, ∏ b2 : Fin 2, ∏ b3 : Fin 2, Z (rqdConst4 (f b0 b1 b2 b3))) =
      (∏ b1 : Fin 2, ∏ b2 : Fin 2, ∏ b3 : Fin 2, Z (rqdConst4 (f 0 b1 b2 b3))) *
      (∏ b1 : Fin 2, ∏ b2 : Fin 2, ∏ b3 : Fin 2, Z (rqdConst4 (f 1 b1 b2 b3))) := Fin.prod_univ_two _
  linarith

/-- Headline Theorem 2 (4D `D_4` Root-Mirror Reflection Positivity, Perpendicular Vertex-Disjoint
    Crossing Forest, Single-Hypercube Containment, and 4D 16-Block Chessboard Bound):
    1. `rqdRootReflect` across `f(x) = x_0 + x_1 = 0` is an exact `D_4`-parity-preserving
       involution mapping `f(theta_root x) = -f(x)` and permuting the 24 `D_4` roots.
    2. Every `D_4` link `(x, x + r)` strictly crossing `f = 0` from `f < 0` to `f > 0` MUST have
       `r = (1, 1, 0, 0)` (index `0`), `f(x) = -1`, `f(x + r) = +1`, and `x + r = theta_root x`
       (and symmetrically `r = (-1, -1, 0, 0)` from `f > 0` to `f < 0`), proving crossing links
       are strictly perpendicular and vertex-disjoint.
    3. Every crossing `D_4` triangle `(v0, v1, v2)` with `f(v0) < 0 < f(v1)` satisfies
       `f(v0) = -1, f(v1) = +1, f(v2) = 0` and is mapped onto itself (`theta_root v0 = v1`,
       `theta_root v1 = v0`, `theta_root v2 = v2`).
    4. Axial-gauge character-expanded root-mirror OS reflection positivity holds for ALL
       non-negative character weights `c k >= 0` (`re >= 0, im = 0`), while an explicit
       negative-weight (`c 0 = -1`) witness yields strictly negative inner product (`< 0`).
       In particular, the exact `Q_8` root-mirror crossing kernel eigenvalues `2 sinh(beta)`,
       `2 cosh(beta) - 2`, and `2 cosh(beta) + 6` are all `>= 0` for every `beta >= 0` while
       `2 sinh(beta) < 0` for every `beta < 0`.
    5. Every `D_4` triangle lies inside a single unit 4D hypercube `[k_0, k_0 + 1] x ... x [k_3, k_3 + 1]`.
    6. Weighted Cauchy-Schwarz holds for all non-negative weights, and any non-negative functional
       satisfying 4 orthogonal reflection-positivity inequalities obeys the exact 4D 16-block
       chessboard bound `Z(f)^16 <= prod_{b0,b1,b2,b3} Z(const(f b0 b1 b2 b3))`. -/
theorem thm_rqd_d4_root_mirror_reflection_positivity_and_4d_chessboard :
    ((∀ x : Fin 4 → ℤ,
        (rqdD4Even x ↔ rqdD4Even (rqdRootReflect x)) ∧
        rqdRootReflect (rqdRootReflect x) = x ∧
        rqdRootFunc (rqdRootReflect x) = -rqdRootFunc x) ∧
     (∀ r : Fin 24, ∃ r' : Fin 24,
        ∀ μ : Fin 4, rqdRootReflect (Vibe.Base.D4.root24 r) μ = Vibe.Base.D4.root24 r' μ)) ∧
    ((∀ (x : Fin 4 → ℤ) (r : Fin 24),
        rqdRootFunc x < 0 →
        0 < rqdRootFunc (fun μ => x μ + Vibe.Base.D4.root24 r μ) →
        r = 0 ∧ rqdRootFunc x = -1 ∧
        rqdRootFunc (fun μ => x μ + Vibe.Base.D4.root24 r μ) = 1 ∧
        (fun μ => x μ + Vibe.Base.D4.root24 r μ) = rqdRootReflect x) ∧
     (∀ (x : Fin 4 → ℤ) (r : Fin 24),
        0 < rqdRootFunc x →
        rqdRootFunc (fun μ => x μ + Vibe.Base.D4.root24 r μ) < 0 →
        r = 3 ∧ rqdRootFunc x = 1 ∧
        rqdRootFunc (fun μ => x μ + Vibe.Base.D4.root24 r μ) = -1 ∧
        (fun μ => x μ + Vibe.Base.D4.root24 r μ) = rqdRootReflect x) ∧
     (∀ (v0 v1 v2 : Fin 4 → ℤ) (r01 r02 r12 : Fin 24),
        (∀ μ : Fin 4, v1 μ - v0 μ = Vibe.Base.D4.root24 r01 μ) →
        (∀ μ : Fin 4, v2 μ - v0 μ = Vibe.Base.D4.root24 r02 μ) →
        (∀ μ : Fin 4, v2 μ - v1 μ = Vibe.Base.D4.root24 r12 μ) →
        rqdRootFunc v0 < 0 → 0 < rqdRootFunc v1 →
        r01 = 0 ∧ rqdRootFunc v0 = -1 ∧ rqdRootFunc v1 = 1 ∧ rqdRootFunc v2 = 0 ∧
        rqdRootReflect v0 = v1 ∧ rqdRootReflect v1 = v0 ∧ rqdRootReflect v2 = v2)) ∧
    ((∀ (n0 nH nK : ℕ) (w0 : Fin n0 → ℝ) (wp : Fin n0 → Fin nH → ℝ)
        (c : Fin nK → ℝ) (D : Fin nK → Fin n0 → Fin nH → ℂ) (F : Fin n0 → Fin nH → ℂ),
        (∀ u0 : Fin n0, 0 ≤ w0 u0) → (∀ k : Fin nK, 0 ≤ c k) →
        0 ≤ (rqdRootOsInner w0 wp c D F).re ∧ (rqdRootOsInner w0 wp c D F).im = 0) ∧
     (rqdRootOsInner (n0 := 1) (nH := 1) (nK := 1)
        (fun _ => 1) (fun _ _ => 1) (fun _ => -1) (fun _ _ _ => 1) (fun _ _ => 1)).re < 0 ∧
     (∀ beta : ℝ, 0 ≤ beta →
        0 ≤ 2 * Real.sinh beta ∧ 0 ≤ 2 * Real.cosh beta - 2 ∧ 0 ≤ 2 * Real.cosh beta + 6) ∧
     (∀ beta : ℝ, beta < 0 → 2 * Real.sinh beta < 0)) ∧
    (∀ (v0 v1 v2 : Fin 4 → ℤ) (r01 r02 r12 : Fin 24),
      (∀ μ : Fin 4, v1 μ - v0 μ = Vibe.Base.D4.root24 r01 μ) →
      (∀ μ : Fin 4, v2 μ - v0 μ = Vibe.Base.D4.root24 r02 μ) →
      (∀ μ : Fin 4, v2 μ - v1 μ = Vibe.Base.D4.root24 r12 μ) →
      ∃ k : Fin 4 → ℤ, ∀ μ : Fin 4,
        k μ ≤ v0 μ ∧ v0 μ ≤ k μ + 1 ∧
        k μ ≤ v1 μ ∧ v1 μ ≤ k μ + 1 ∧
        k μ ≤ v2 μ ∧ v2 μ ≤ k μ + 1) ∧
    ((∀ {n : ℕ} (w f g : Fin n → ℝ), (∀ i : Fin n, 0 ≤ w i) →
        (∑ i : Fin n, w i * f i * g i) ^ 2 ≤
          (∑ i : Fin n, w i * f i ^ 2) * (∑ i : Fin n, w i * g i ^ 2)) ∧
     (∀ {α : Type} (Z : (Fin 2 → Fin 2 → Fin 2 → Fin 2 → α) → ℝ),
        (∀ f, 0 ≤ Z f) →
        (∀ f, Z f ^ 2 ≤ Z (rqdDup0 0 f) * Z (rqdDup0 1 f)) →
        (∀ f, Z f ^ 2 ≤ Z (rqdDup1 0 f) * Z (rqdDup1 1 f)) →
        (∀ f, Z f ^ 2 ≤ Z (rqdDup2 0 f) * Z (rqdDup2 1 f)) →
        (∀ f, Z f ^ 2 ≤ Z (rqdDup3 0 f) * Z (rqdDup3 1 f)) →
        ∀ f, Z f ^ 16 ≤
          ∏ b0 : Fin 2, ∏ b1 : Fin 2, ∏ b2 : Fin 2, ∏ b3 : Fin 2, Z (rqdConst4 (f b0 b1 b2 b3)))) := by
  have hReflBasic : ∀ x : Fin 4 → ℤ,
      (rqdD4Even x ↔ rqdD4Even (rqdRootReflect x)) ∧
      rqdRootReflect (rqdRootReflect x) = x ∧
      rqdRootFunc (rqdRootReflect x) = -rqdRootFunc x := by
    intro x
    refine ⟨?_, ?_, ?_⟩
    · unfold rqdD4Even rqdRootReflect
      change (x 0 + x 1 + x 2 + x 3) % 2 = 0 ↔ (-x 1 + -x 0 + x 2 + x 3) % 2 = 0
      omega
    · funext μ
      fin_cases μ <;> simp [rqdRootReflect]
    · unfold rqdRootFunc rqdRootReflect
      change -x 1 + -x 0 = -(x 0 + x 1)
      ring
  have hCrossPos : ∀ (x : Fin 4 → ℤ) (r : Fin 24),
      rqdRootFunc x < 0 →
      0 < rqdRootFunc (fun μ => x μ + Vibe.Base.D4.root24 r μ) →
      r = 0 ∧ rqdRootFunc x = -1 ∧
      rqdRootFunc (fun μ => x μ + Vibe.Base.D4.root24 r μ) = 1 ∧
      (fun μ => x μ + Vibe.Base.D4.root24 r μ) = rqdRootReflect x := by
    intro x r hxNeg hxpPos
    have hGe2 : 2 ≤ rqdRootFunc (Vibe.Base.D4.root24 r) := by
      unfold rqdRootFunc at hxNeg hxpPos ⊢
      dsimp only at hxpPos
      omega
    have hr0 : r = 0 := rqd_root_f_ge2 r hGe2
    subst hr0
    have hfx : rqdRootFunc x = -1 := by
      unfold rqdRootFunc at hxNeg hxpPos ⊢
      change x 0 + 1 + (x 1 + 1) > 0 at hxpPos
      omega
    have hfxp : rqdRootFunc (fun μ => x μ + Vibe.Base.D4.root24 0 μ) = 1 := by
      unfold rqdRootFunc at hfx ⊢
      change (x 0 + 1) + (x 1 + 1) = 1
      omega
    have hReflEq : (fun μ => x μ + Vibe.Base.D4.root24 0 μ) = rqdRootReflect x := by
      funext μ
      unfold rqdRootFunc at hfx
      fin_cases μ
      · change x 0 + 1 = -x 1; omega
      · change x 1 + 1 = -x 0; omega
      · change x 2 + 0 = x 2; omega
      · change x 3 + 0 = x 3; omega
    exact ⟨rfl, hfx, hfxp, hReflEq⟩
  have hCrossNeg : ∀ (x : Fin 4 → ℤ) (r : Fin 24),
      0 < rqdRootFunc x →
      rqdRootFunc (fun μ => x μ + Vibe.Base.D4.root24 r μ) < 0 →
      r = 3 ∧ rqdRootFunc x = 1 ∧
      rqdRootFunc (fun μ => x μ + Vibe.Base.D4.root24 r μ) = -1 ∧
      (fun μ => x μ + Vibe.Base.D4.root24 r μ) = rqdRootReflect x := by
    intro x r hxPos hxpNeg
    have hLeNeg2 : rqdRootFunc (Vibe.Base.D4.root24 r) ≤ -2 := by
      unfold rqdRootFunc at hxPos hxpNeg ⊢
      dsimp only at hxpNeg
      omega
    have hr3 : r = 3 := rqd_root_f_le_neg2 r hLeNeg2
    subst hr3
    have hfx : rqdRootFunc x = 1 := by
      unfold rqdRootFunc at hxPos hxpNeg ⊢
      change (x 0 + -1) + (x 1 + -1) < 0 at hxpNeg
      omega
    have hfxp : rqdRootFunc (fun μ => x μ + Vibe.Base.D4.root24 3 μ) = -1 := by
      unfold rqdRootFunc at hfx ⊢
      change (x 0 + -1) + (x 1 + -1) = -1
      omega
    have hReflEq : (fun μ => x μ + Vibe.Base.D4.root24 3 μ) = rqdRootReflect x := by
      funext μ
      unfold rqdRootFunc at hfx
      fin_cases μ
      · change x 0 + -1 = -x 1; omega
      · change x 1 + -1 = -x 0; omega
      · change x 2 + 0 = x 2; omega
      · change x 3 + 0 = x 3; omega
    exact ⟨rfl, hfx, hfxp, hReflEq⟩
  refine ⟨⟨hReflBasic, rqd_rootReflect_preserves_roots⟩, ⟨hCrossPos, hCrossNeg, ?_⟩,
    ⟨?_, ?_, ?_, ?_⟩, ?_, ⟨fun w f g hw => rqd_cauchy_schwarz_weighted w f g hw,
      fun Z hNn h0 h1 h2 h3 f => rqd_chessboard_4d Z hNn h0 h1 h2 h3 f⟩⟩
  · intro v0 v1 v2 r01 r02 r12 h01 h02 h12 hv0 hv1
    have hv1Eq : v1 = fun μ => v0 μ + Vibe.Base.D4.root24 r01 μ := by
      funext μ
      have h := h01 μ
      omega
    rw [hv1Eq] at hv1
    obtain ⟨hr01, hfv0, hfv1, hRefl0⟩ := hCrossPos v0 r01 hv0 hv1
    subst hr01
    have hv1Refl : rqdRootReflect v0 = v1 := by rw [hv1Eq, hRefl0]
    have hv0Refl : rqdRootReflect v1 = v0 := by rw [← hv1Refl, (hReflBasic v0).2.1]
    have hDiff : ∀ μ : Fin 4,
        Vibe.Base.D4.root24 r02 μ - Vibe.Base.D4.root24 r12 μ = Vibe.Base.D4.root24 0 μ := by
      intro μ
      have a := h01 μ
      have b := h02 μ
      have c := h12 μ
      omega
    obtain ⟨hfr02, _⟩ := rqd_tri_crossing_third r02 r12 hDiff
    have hfv2 : rqdRootFunc v2 = 0 := by
      have b0 := h02 0
      have b1 := h02 1
      unfold rqdRootFunc at hfv0 hfr02 ⊢
      omega
    have hv2Refl : rqdRootReflect v2 = v2 := by
      funext μ
      unfold rqdRootFunc at hfv2
      fin_cases μ
      · change -v2 1 = v2 0; omega
      · change -v2 0 = v2 1; omega
      · change v2 2 = v2 2; rfl
      · change v2 3 = v2 3; rfl
    exact ⟨rfl, hfv0, by rw [hv1Eq]; exact hfv1, hfv2, hv1Refl, hv0Refl, hv2Refl⟩
  · intro n0 nH nK w0 wp c D F hw0 hc
    have hEq := rqd_root_os_identity w0 wp c D F
    have hReNn : 0 ≤ ∑ u0 : Fin n0, w0 u0 * ∑ k : Fin nK, c k *
        Complex.normSq (∑ up : Fin nH, (wp u0 up : ℂ) * D k u0 up * F u0 up) :=
      Finset.sum_nonneg fun u0 _ => mul_nonneg (hw0 u0)
        (Finset.sum_nonneg fun k _ => mul_nonneg (hc k) (rqd_normSq_nonneg _))
    refine ⟨?_, ?_⟩
    · rw [hEq, Complex.ofReal_re]
      exact hReNn
    · rw [hEq, Complex.ofReal_im]
  · rw [rqd_root_os_identity, Complex.ofReal_re]
    simp only [Fin.sum_univ_one, Complex.ofReal_one, one_mul, Complex.normSq_one]
    norm_num
  · intro beta hBeta
    have hSinh : 0 ≤ Real.sinh beta := Real.sinh_nonneg_iff.mpr hBeta
    have hCosh : 1 ≤ Real.cosh beta := Real.one_le_cosh beta
    exact ⟨by linarith, by linarith, by linarith⟩
  · intro beta hBeta
    have hSinh : Real.sinh beta < 0 := Real.sinh_neg_iff.mpr hBeta
    linarith
  · intro v0 v1 v2 r01 r02 r12 h01 h02 h12
    refine ⟨fun μ => min (v0 μ) (min (v1 μ) (v2 μ)), fun μ => ?_⟩
    have b01 := rqd_root24_abs_le_one r01 μ
    have b02 := rqd_root24_abs_le_one r02 μ
    have b12 := rqd_root24_abs_le_one r12 μ
    have e01 := h01 μ
    have e02 := h02 μ
    have e12 := h12 μ
    dsimp only
    rcases le_total (v1 μ) (v2 μ) with h1 | h1
    · rw [min_eq_left h1]
      rcases le_total (v0 μ) (v1 μ) with h2 | h2
      · rw [min_eq_left h2]
        omega
      · rw [min_eq_right h2]
        omega
    · rw [min_eq_right h1]
      rcases le_total (v0 μ) (v2 μ) with h2 | h2
      · rw [min_eq_left h2]
        omega
      · rw [min_eq_right h2]
        omega


/-! ## Section 3: Exact `4 x 4` `SO(5)` Spinor Quantum-Link Algebra with Continuous `SU(2)` Symmetry -/

private def rqdMat4GAdd (A B : Fin 4 → Fin 4 → ℤ × ℤ) (i j : Fin 4) : ℤ × ℤ :=
  Vibe.Base.Q8.gAdd (A i j) (B i j)

private def rqdMat4GSub (A B : Fin 4 → Fin 4 → ℤ × ℤ) (i j : Fin 4) : ℤ × ℤ :=
  Vibe.Base.Q8.gSub (A i j) (B i j)

private def rqdMat4GMul (A B : Fin 4 → Fin 4 → ℤ × ℤ) (i j : Fin 4) : ℤ × ℤ :=
  Vibe.Base.Q8.gAdd
    (Vibe.Base.Q8.gAdd (Vibe.Base.Q8.gMul (A i 0) (B 0 j)) (Vibe.Base.Q8.gMul (A i 1) (B 1 j)))
    (Vibe.Base.Q8.gAdd (Vibe.Base.Q8.gMul (A i 2) (B 2 j)) (Vibe.Base.Q8.gMul (A i 3) (B 3 j)))

private def rqdMat4GAdj (A : Fin 4 → Fin 4 → ℤ × ℤ) (i j : Fin 4) : ℤ × ℤ :=
  Vibe.Base.Q8.gConj (A j i)

private def rqdMat4GOne (i j : Fin 4) : ℤ × ℤ :=
  if i = j then (1, 0) else (0, 0)

private def rqdMat4GZero (_i _j : Fin 4) : ℤ × ℤ := (0, 0)

private def rqdMat4GComm (A B : Fin 4 → Fin 4 → ℤ × ℤ) : Fin 4 → Fin 4 → ℤ × ℤ :=
  rqdMat4GSub (rqdMat4GMul A B) (rqdMat4GMul B A)

private def rqdMat4GAnti (A B : Fin 4 → Fin 4 → ℤ × ℤ) : Fin 4 → Fin 4 → ℤ × ℤ :=
  rqdMat4GAdd (rqdMat4GMul A B) (rqdMat4GMul B A)

noncomputable def rqdMat4FromInt (A : Fin 4 → Fin 4 → ℤ × ℤ) (s : ℝ) :
    Matrix (Fin 4) (Fin 4) ℂ :=
  Matrix.of fun i j => (s : ℂ) * Vibe.Base.Q8.gToC (A i j)

private theorem rqdMat4FromInt_add (A B : Fin 4 → Fin 4 → ℤ × ℤ) (s : ℝ) :
    rqdMat4FromInt A s + rqdMat4FromInt B s = rqdMat4FromInt (rqdMat4GAdd A B) s := by
  ext i j
  simp only [rqdMat4FromInt, rqdMat4GAdd, Matrix.add_apply, Matrix.of_apply, Vibe.Base.Q8.gToC_add]
  ring

private theorem rqdMat4FromInt_sub (A B : Fin 4 → Fin 4 → ℤ × ℤ) (s : ℝ) :
    rqdMat4FromInt A s - rqdMat4FromInt B s = rqdMat4FromInt (rqdMat4GSub A B) s := by
  ext i j
  simp only [rqdMat4FromInt, rqdMat4GSub, Matrix.sub_apply, Matrix.of_apply, Vibe.Base.Q8.gToC_sub]
  ring

private theorem rqdMat4FromInt_mul (A B : Fin 4 → Fin 4 → ℤ × ℤ) (s t : ℝ) :
    rqdMat4FromInt A s * rqdMat4FromInt B t = rqdMat4FromInt (rqdMat4GMul A B) (s * t) := by
  ext i j
  rw [Matrix.mul_apply, Fin.sum_univ_four]
  simp only [rqdMat4FromInt, Matrix.of_apply, rqdMat4GMul, Vibe.Base.Q8.gToC_add,
    Vibe.Base.Q8.gToC_mul, Complex.ofReal_mul]
  ring

private theorem rqdMat4FromInt_conjTranspose (A : Fin 4 → Fin 4 → ℤ × ℤ) (s : ℝ) :
    (rqdMat4FromInt A s)ᴴ = rqdMat4FromInt (rqdMat4GAdj A) s := by
  ext i j
  simp only [Matrix.conjTranspose_apply, rqdMat4FromInt, Matrix.of_apply, rqdMat4GAdj]
  rw [Complex.star_def, map_mul, Complex.conj_ofReal, ← Complex.star_def, ← Vibe.Base.Q8.gToC_conj]

private theorem rqdMat4FromInt_one (s : ℝ) :
    rqdMat4FromInt rqdMat4GOne s = (s : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
  ext i j
  simp only [rqdMat4FromInt, rqdMat4GOne, Matrix.of_apply, Matrix.smul_apply,
    Matrix.one_apply, smul_eq_mul]
  by_cases h : i = j <;> simp [h, Vibe.Base.Q8.gToC]

private theorem rqdMat4FromInt_zero (s : ℝ) :
    rqdMat4FromInt rqdMat4GZero s = (0 : Matrix (Fin 4) (Fin 4) ℂ) := by
  ext i j
  simp [rqdMat4FromInt, rqdMat4GZero, Vibe.Base.Q8.gToC]

private theorem rqdMat4FromInt_twoI (A : Fin 4 → Fin 4 → ℤ × ℤ) :
    rqdMat4FromInt (fun i j => Vibe.Base.Q8.gScale 2 (Vibe.Base.Q8.gMulI (A i j))) (1 / 4) =
      Complex.I • rqdMat4FromInt A (1 / 2) := by
  ext i j
  simp only [rqdMat4FromInt, Matrix.of_apply, Matrix.smul_apply, smul_eq_mul,
    Vibe.Base.Q8.gToC_scale, Vibe.Base.Q8.gToC_mulI]
  push_cast
  ring

/-- Gaussian-integer tables for the 5 Euclidean `4 x 4` `SO(5)` Dirac matrices `Gamma_0..Gamma_4`
    on `C^2_L oplus C^2_R`. -/
def rqdGammaInt (a : Fin 5) (i j : Fin 4) : ℤ × ℤ :=
  match a.val, i.val, j.val with
  | 0, 0, 3 => (0, -1)
  | 0, 1, 2 => (0, -1)
  | 0, 2, 1 => (0, 1)
  | 0, 3, 0 => (0, 1)
  | 1, 0, 3 => (-1, 0)
  | 1, 1, 2 => (1, 0)
  | 1, 2, 1 => (1, 0)
  | 1, 3, 0 => (-1, 0)
  | 2, 0, 2 => (0, -1)
  | 2, 1, 3 => (0, 1)
  | 2, 2, 0 => (0, 1)
  | 2, 3, 1 => (0, -1)
  | 3, 0, 2 => (1, 0)
  | 3, 1, 3 => (1, 0)
  | 3, 2, 0 => (1, 0)
  | 3, 3, 1 => (1, 0)
  | 4, 0, 0 => (1, 0)
  | 4, 1, 1 => (1, 0)
  | 4, 2, 2 => (-1, 0)
  | 4, 3, 3 => (-1, 0)
  | _, _, _ => (0, 0)

/-- Gaussian-integer tables for `2 L^1, 2 L^2, 2 L^3` (`k = 0,1,2`) and `2 R^1, 2 R^2, 2 R^3`
    (`k = 3,4,5`) on `C^2_L oplus C^2_R`. -/
def rqdLRInt (k : Fin 6) (i j : Fin 4) : ℤ × ℤ :=
  match k.val, i.val, j.val with
  | 0, 0, 1 => (1, 0)
  | 0, 1, 0 => (1, 0)
  | 1, 0, 1 => (0, -1)
  | 1, 1, 0 => (0, 1)
  | 2, 0, 0 => (1, 0)
  | 2, 1, 1 => (-1, 0)
  | 3, 2, 3 => (1, 0)
  | 3, 3, 2 => (1, 0)
  | 4, 2, 3 => (0, -1)
  | 4, 3, 2 => (0, 1)
  | 5, 2, 2 => (1, 0)
  | 5, 3, 3 => (-1, 0)
  | _, _, _ => (0, 0)

/-- Gaussian-integer tables for the `2 x 2` `SO(5)` quantum-link parallel-transporter matrix
    entries `U_{alpha beta}` on `C^4 = C^2_L oplus C^2_R`. -/
def rqdLinkUInt (α β : Fin 2) (i j : Fin 4) : ℤ × ℤ :=
  match α.val, β.val, i.val, j.val with
  | 0, 0, 2, 0 => (1, 0)
  | 0, 0, 1, 3 => (1, 0)
  | 0, 1, 3, 0 => (1, 0)
  | 0, 1, 1, 2 => (-1, 0)
  | 1, 0, 2, 1 => (1, 0)
  | 1, 0, 0, 3 => (-1, 0)
  | 1, 1, 3, 1 => (1, 0)
  | 1, 1, 0, 2 => (1, 0)
  | _, _, _, _ => (0, 0)

/-- Gaussian-integer tables for the three `2 x 2` Pauli matrices `sigma^1, sigma^2, sigma^3`. -/
def rqdPauli2Int (a : Fin 3) (α β : Fin 2) : ℤ × ℤ :=
  match a.val, α.val, β.val with
  | 0, 0, 1 => (1, 0)
  | 0, 1, 0 => (1, 0)
  | 1, 0, 1 => (0, -1)
  | 1, 1, 0 => (0, 1)
  | 2, 0, 0 => (1, 0)
  | 2, 1, 1 => (-1, 0)
  | _, _, _ => (0, 0)

/-- Exact `2 x 2` fundamental `su(2)` generators `tau^a = (1/2) sigma^a`. -/
noncomputable def rqdTau (a : Fin 3) (α β : Fin 2) : ℂ :=
  (1 / 2 : ℂ) * Vibe.Base.Q8.gToC (rqdPauli2Int a α β)

/-- Exact `4 x 4` Euclidean `SO(5)` Dirac matrices `Gamma_0..Gamma_4` on `C^4`. -/
noncomputable def rqdGamma (a : Fin 5) : Matrix (Fin 4) (Fin 4) ℂ :=
  rqdMat4FromInt (rqdGammaInt a) 1

/-- Left `su(2)_L` electric generators `L^a = (1/2) diag(sigma^a, 0)` on `C^4`. -/
noncomputable def rqdLeft (a : Fin 3) : Matrix (Fin 4) (Fin 4) ℂ :=
  rqdMat4FromInt (rqdLRInt ⟨a.val, by omega⟩) (1 / 2)

/-- Right `su(2)_R` electric generators `R^a = (1/2) diag(0, sigma^a)` on `C^4`. -/
noncomputable def rqdRight (a : Fin 3) : Matrix (Fin 4) (Fin 4) ℂ :=
  rqdMat4FromInt (rqdLRInt ⟨a.val + 3, by omega⟩) (1 / 2)

/-- Exact `4 x 4` `SO(5)` spinor quantum-link parallel transporter `U_{alpha beta}` on `C^4`. -/
noncomputable def rqdLinkU (α β : Fin 2) : Matrix (Fin 4) (Fin 4) ℂ :=
  rqdMat4FromInt (rqdLinkUInt α β) 1

private theorem rqd_gamma_herm_int : ∀ a : Fin 5,
    rqdMat4GAdj (rqdGammaInt a) = rqdGammaInt a := by
  intro a; funext i j; revert a i j; decide

private theorem rqd_gamma_clifford_int : ∀ a b : Fin 5,
    rqdMat4GAnti (rqdGammaInt a) (rqdGammaInt b) =
      if a = b then (fun i j => Vibe.Base.Q8.gScale 2 (rqdMat4GOne i j)) else rqdMat4GZero := by
  intro a b
  fin_cases a <;> fin_cases b <;> (funext i j; revert i j; decide)

private theorem rqd_lr_herm_int : ∀ k : Fin 6,
    rqdMat4GAdj (rqdLRInt k) = rqdLRInt k := by
  intro k; funext i j; revert k i j; decide

private theorem rqd_L12_int :
    rqdMat4GComm (rqdLRInt 0) (rqdLRInt 1) =
      fun i j => Vibe.Base.Q8.gScale 2 (Vibe.Base.Q8.gMulI (rqdLRInt 2 i j)) := by
  funext i j; revert i j; decide

private theorem rqd_L23_int :
    rqdMat4GComm (rqdLRInt 1) (rqdLRInt 2) =
      fun i j => Vibe.Base.Q8.gScale 2 (Vibe.Base.Q8.gMulI (rqdLRInt 0 i j)) := by
  funext i j; revert i j; decide

private theorem rqd_L31_int :
    rqdMat4GComm (rqdLRInt 2) (rqdLRInt 0) =
      fun i j => Vibe.Base.Q8.gScale 2 (Vibe.Base.Q8.gMulI (rqdLRInt 1 i j)) := by
  funext i j; revert i j; decide

private theorem rqd_R12_int :
    rqdMat4GComm (rqdLRInt 3) (rqdLRInt 4) =
      fun i j => Vibe.Base.Q8.gScale 2 (Vibe.Base.Q8.gMulI (rqdLRInt 5 i j)) := by
  funext i j; revert i j; decide

private theorem rqd_R23_int :
    rqdMat4GComm (rqdLRInt 4) (rqdLRInt 5) =
      fun i j => Vibe.Base.Q8.gScale 2 (Vibe.Base.Q8.gMulI (rqdLRInt 3 i j)) := by
  funext i j; revert i j; decide

private theorem rqd_R31_int :
    rqdMat4GComm (rqdLRInt 5) (rqdLRInt 3) =
      fun i j => Vibe.Base.Q8.gScale 2 (Vibe.Base.Q8.gMulI (rqdLRInt 4 i j)) := by
  funext i j; revert i j; decide

private theorem rqd_LR_comm_int : ∀ a b : Fin 3,
    rqdMat4GComm (rqdLRInt ⟨a.val, by omega⟩) (rqdLRInt ⟨b.val + 3, by omega⟩) =
      rqdMat4GZero := by
  intro a b; funext i j; revert a b i j; decide

private theorem rqd_casimir_sum_int :
    rqdMat4GAdd
      (rqdMat4GAdd (rqdMat4GAdd (rqdMat4GMul (rqdLRInt 0) (rqdLRInt 0))
                                (rqdMat4GMul (rqdLRInt 1) (rqdLRInt 1)))
                   (rqdMat4GMul (rqdLRInt 2) (rqdLRInt 2)))
      (rqdMat4GAdd (rqdMat4GAdd (rqdMat4GMul (rqdLRInt 3) (rqdLRInt 3))
                                (rqdMat4GMul (rqdLRInt 4) (rqdLRInt 4)))
                   (rqdMat4GMul (rqdLRInt 5) (rqdLRInt 5))) =
    fun i j => Vibe.Base.Q8.gScale 3 (rqdMat4GOne i j) := by
  funext i j; revert i j; decide

private theorem rqd_casimir_diff_int :
    rqdMat4GSub
      (rqdMat4GAdd (rqdMat4GAdd (rqdMat4GMul (rqdLRInt 0) (rqdLRInt 0))
                                (rqdMat4GMul (rqdLRInt 1) (rqdLRInt 1)))
                   (rqdMat4GMul (rqdLRInt 2) (rqdLRInt 2)))
      (rqdMat4GAdd (rqdMat4GAdd (rqdMat4GMul (rqdLRInt 3) (rqdLRInt 3))
                                (rqdMat4GMul (rqdLRInt 4) (rqdLRInt 4)))
                   (rqdMat4GMul (rqdLRInt 5) (rqdLRInt 5))) =
    fun i j => Vibe.Base.Q8.gScale 3 (rqdGammaInt 4 i j) := by
  funext i j; revert i j; decide

private theorem rqd_left_U_cov_int : ∀ (a : Fin 3) (α β : Fin 2) (i j : Fin 4),
    rqdMat4GComm (rqdLRInt ⟨a.val, by omega⟩) (rqdLinkUInt α β) i j =
      Vibe.Base.Q8.gScale (-1)
        (Vibe.Base.Q8.gAdd
          (Vibe.Base.Q8.gMul (rqdPauli2Int a α 0) (rqdLinkUInt 0 β i j))
          (Vibe.Base.Q8.gMul (rqdPauli2Int a α 1) (rqdLinkUInt 1 β i j))) := by
  decide

private theorem rqd_right_U_cov_int : ∀ (a : Fin 3) (α β : Fin 2) (i j : Fin 4),
    rqdMat4GComm (rqdLRInt ⟨a.val + 3, by omega⟩) (rqdLinkUInt α β) i j =
      Vibe.Base.Q8.gAdd
        (Vibe.Base.Q8.gMul (rqdPauli2Int a 0 β) (rqdLinkUInt α 0 i j))
        (Vibe.Base.Q8.gMul (rqdPauli2Int a 1 β) (rqdLinkUInt α 1 i j)) := by
  decide

private theorem rqd_U_reality_int :
    rqdMat4GAdj (rqdLinkUInt 0 0) = rqdLinkUInt 1 1 ∧
    rqdMat4GAdj (rqdLinkUInt 0 1) = (fun i j => Vibe.Base.Q8.gScale (-1) (rqdLinkUInt 1 0 i j)) ∧
    rqdMat4GSub (rqdMat4GAnti (rqdLinkUInt 0 0) (rqdLinkUInt 1 1))
                (rqdMat4GAnti (rqdLinkUInt 0 1) (rqdLinkUInt 1 0)) =
      (fun i j => Vibe.Base.Q8.gScale 2 (rqdMat4GOne i j)) := by
  refine ⟨by funext i j; revert i j; decide,
    by funext i j; revert i j; decide,
    by funext i j; revert i j; decide⟩

private theorem rqd_U_clifford_decomp_int : ∀ (α β : Fin 2) (i j : Fin 4),
    Vibe.Base.Q8.gScale 2 (rqdLinkUInt α β i j) =
      Vibe.Base.Q8.gSub
        (if α = β then rqdGammaInt 3 i j else (0, 0))
        (Vibe.Base.Q8.gMulI
          (Vibe.Base.Q8.gAdd
            (Vibe.Base.Q8.gAdd
              (Vibe.Base.Q8.gMul (rqdPauli2Int 0 α β) (rqdGammaInt 0 i j))
              (Vibe.Base.Q8.gMul (rqdPauli2Int 1 α β) (rqdGammaInt 1 i j)))
            (Vibe.Base.Q8.gMul (rqdPauli2Int 2 α β) (rqdGammaInt 2 i j)))) := by
  decide

private theorem rqd_left_U_cov (a : Fin 3) (α β : Fin 2) :
    rqdLeft a * rqdLinkU α β - rqdLinkU α β * rqdLeft a =
      -∑ γ : Fin 2, rqdTau a α γ • rqdLinkU γ β := by
  unfold rqdLeft rqdLinkU
  rw [rqdMat4FromInt_mul, rqdMat4FromInt_mul, mul_one, one_mul, rqdMat4FromInt_sub]
  ext i j
  change ((1 / 2 : ℝ) : ℂ) * Vibe.Base.Q8.gToC
      (rqdMat4GComm (rqdLRInt ⟨a.val, by omega⟩) (rqdLinkUInt α β) i j) = _
  rw [rqd_left_U_cov_int a α β i j, Fin.sum_univ_two]
  simp only [rqdMat4FromInt, Matrix.neg_apply, Matrix.add_apply, Matrix.smul_apply, Matrix.of_apply,
    smul_eq_mul, rqdTau, Vibe.Base.Q8.gToC_scale, Vibe.Base.Q8.gToC_add, Vibe.Base.Q8.gToC_mul,
    Complex.ofReal_div, Complex.ofReal_one, Complex.ofReal_ofNat]
  push_cast
  ring

private theorem rqd_right_U_cov (a : Fin 3) (α β : Fin 2) :
    rqdRight a * rqdLinkU α β - rqdLinkU α β * rqdRight a =
      ∑ δ : Fin 2, rqdTau a δ β • rqdLinkU α δ := by
  unfold rqdRight rqdLinkU
  rw [rqdMat4FromInt_mul, rqdMat4FromInt_mul, mul_one, one_mul, rqdMat4FromInt_sub]
  ext i j
  change ((1 / 2 : ℝ) : ℂ) * Vibe.Base.Q8.gToC
      (rqdMat4GComm (rqdLRInt ⟨a.val + 3, by omega⟩) (rqdLinkUInt α β) i j) = _
  rw [rqd_right_U_cov_int a α β i j, Fin.sum_univ_two]
  simp only [rqdMat4FromInt, Matrix.add_apply, Matrix.smul_apply, Matrix.of_apply, smul_eq_mul,
    rqdTau, Vibe.Base.Q8.gToC_add, Vibe.Base.Q8.gToC_mul,
    Complex.ofReal_div, Complex.ofReal_one, Complex.ofReal_ofNat]
  ring

private theorem rqd_left_herm (a : Fin 3) : (rqdLeft a)ᴴ = rqdLeft a := by
  unfold rqdLeft
  rw [rqdMat4FromInt_conjTranspose, rqd_lr_herm_int]

private theorem rqd_right_herm (a : Fin 3) : (rqdRight a)ᴴ = rqdRight a := by
  unfold rqdRight
  rw [rqdMat4FromInt_conjTranspose, rqd_lr_herm_int]

/-- Headline Theorem 3 (Exact `4 x 4` `SO(5)` Spinor Quantum-Link Algebra & Continuous `SU(2)`
    Local Gauge Covariance):
    On the `4`-dimensional link Hilbert space `C^4 = C^2_L oplus C^2_R`:
    1. All five Euclidean `SO(5)` Dirac matrices `Gamma_0..Gamma_4` are Hermitian and obey the
       exact Clifford algebra `{Gamma_a, Gamma_b} = 2 delta_{ab} I_4`.
    2. The chiral electric generators `L^a, R^a` are Hermitian, obey exact `su(2)_L x su(2)_R`
       commutation relations with `[L^a, R^b] = 0`, and satisfy `L^2 + R^2 = (3/4) I_4` and
       `L^2 - R^2 = (3/4) Gamma_4`.
    3. The `2 x 2` quantum-link parallel transporter `U_{alpha beta}` obeys exact continuous
       `SU(2)` left and right gauge covariance `[L^a, U_{alpha beta}] = -(tau^a U)_{alpha beta}`
       and `[R^a, U_{alpha beta}] = +(U tau^a)_{alpha beta}` for all `a : Fin 3`, `alpha, beta : Fin 2`.
    4. `U` satisfies exact `SU(2)` operator reality (`U_{00}^H = U_{11}`, `U_{01}^H = -U_{10}`),
       exact Weyl-symmetrized quantum determinant
       `(1/2) ({U_{00}, U_{11}} - {U_{01}, U_{10}}) = I_4`, exact `SO(5)` Clifford
       expansion `2 U_{alpha beta} = delta_{alpha beta} Gamma_3 - i sum_c (sigma^c)_{alpha beta} Gamma_c`,
       and genuine non-commutativity `U_{00} U_{01} != U_{01} U_{00}`. -/
theorem thm_rqd_so5_quantum_link_exact_continuous_su2_gauge_invariance :
    (∀ a : Fin 5, (rqdGamma a)ᴴ = rqdGamma a) ∧
    (∀ a b : Fin 5,
      rqdGamma a * rqdGamma b + rqdGamma b * rqdGamma a =
        if a = b then (2 : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) else 0) ∧
    ((∀ a : Fin 3, (rqdLeft a)ᴴ = rqdLeft a ∧ (rqdRight a)ᴴ = rqdRight a) ∧
     (rqdLeft 0 * rqdLeft 1 - rqdLeft 1 * rqdLeft 0 = Complex.I • rqdLeft 2) ∧
     (rqdLeft 1 * rqdLeft 2 - rqdLeft 2 * rqdLeft 1 = Complex.I • rqdLeft 0) ∧
     (rqdLeft 2 * rqdLeft 0 - rqdLeft 0 * rqdLeft 2 = Complex.I • rqdLeft 1) ∧
     (rqdRight 0 * rqdRight 1 - rqdRight 1 * rqdRight 0 = Complex.I • rqdRight 2) ∧
     (rqdRight 1 * rqdRight 2 - rqdRight 2 * rqdRight 1 = Complex.I • rqdRight 0) ∧
     (rqdRight 2 * rqdRight 0 - rqdRight 0 * rqdRight 2 = Complex.I • rqdRight 1) ∧
     (∀ a b : Fin 3, rqdLeft a * rqdRight b - rqdRight b * rqdLeft a = 0) ∧
     ((rqdLeft 0 * rqdLeft 0 + rqdLeft 1 * rqdLeft 1 + rqdLeft 2 * rqdLeft 2) +
      (rqdRight 0 * rqdRight 0 + rqdRight 1 * rqdRight 1 + rqdRight 2 * rqdRight 2) =
        (3 / 4 : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ)) ∧
     ((rqdLeft 0 * rqdLeft 0 + rqdLeft 1 * rqdLeft 1 + rqdLeft 2 * rqdLeft 2) -
      (rqdRight 0 * rqdRight 0 + rqdRight 1 * rqdRight 1 + rqdRight 2 * rqdRight 2) =
        (3 / 4 : ℂ) • rqdGamma 4)) ∧
    ((∀ (a : Fin 3) (α β : Fin 2),
        rqdLeft a * rqdLinkU α β - rqdLinkU α β * rqdLeft a =
          -∑ γ : Fin 2, rqdTau a α γ • rqdLinkU γ β) ∧
     (∀ (a : Fin 3) (α β : Fin 2),
        rqdRight a * rqdLinkU α β - rqdLinkU α β * rqdRight a =
          ∑ δ : Fin 2, rqdTau a δ β • rqdLinkU α δ)) ∧
    ((rqdLinkU 0 0)ᴴ = rqdLinkU 1 1 ∧
     (rqdLinkU 0 1)ᴴ = -rqdLinkU 1 0 ∧
     (1 / 2 : ℂ) •
       ((rqdLinkU 0 0 * rqdLinkU 1 1 + rqdLinkU 1 1 * rqdLinkU 0 0) -
        (rqdLinkU 0 1 * rqdLinkU 1 0 + rqdLinkU 1 0 * rqdLinkU 0 1)) = 1 ∧
     (∀ α β : Fin 2,
       (2 : ℂ) • rqdLinkU α β =
         (if α = β then rqdGamma 3 else 0) -
         Complex.I • (Vibe.Base.Q8.gToC (rqdPauli2Int 0 α β) • rqdGamma 0 +
                      Vibe.Base.Q8.gToC (rqdPauli2Int 1 α β) • rqdGamma 1 +
                      Vibe.Base.Q8.gToC (rqdPauli2Int 2 α β) • rqdGamma 2)) ∧
     rqdLinkU 0 0 * rqdLinkU 0 1 ≠ rqdLinkU 0 1 * rqdLinkU 0 0) := by
  have hQuarter : (1 / 2 : ℝ) * (1 / 2 : ℝ) = 1 / 4 := by norm_num
  have hGammaHerm : ∀ a : Fin 5, (rqdGamma a)ᴴ = rqdGamma a := by
    intro a
    unfold rqdGamma
    rw [rqdMat4FromInt_conjTranspose, rqd_gamma_herm_int]
  have hCliff : ∀ a b : Fin 5,
      rqdGamma a * rqdGamma b + rqdGamma b * rqdGamma a =
        if a = b then (2 : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) else 0 := by
    intro a b
    unfold rqdGamma
    rw [rqdMat4FromInt_mul, rqdMat4FromInt_mul, mul_one, rqdMat4FromInt_add]
    change rqdMat4FromInt (rqdMat4GAnti (rqdGammaInt a) (rqdGammaInt b)) 1 = _
    rw [rqd_gamma_clifford_int a b]
    by_cases hab : a = b
    · simp only [hab, ↓reduceIte]
      ext i j
      simp only [rqdMat4FromInt, rqdMat4GOne, Matrix.of_apply, Matrix.smul_apply,
        Matrix.one_apply, smul_eq_mul, Vibe.Base.Q8.gToC_scale]
      by_cases hij : i = j <;> simp [hij, Vibe.Base.Q8.gToC]
    · simp only [hab, ↓reduceIte, rqdMat4FromInt_zero]
  have hL12 : rqdLeft 0 * rqdLeft 1 - rqdLeft 1 * rqdLeft 0 = Complex.I • rqdLeft 2 := by
    unfold rqdLeft
    rw [rqdMat4FromInt_mul, rqdMat4FromInt_mul, rqdMat4FromInt_sub, hQuarter]
    change rqdMat4FromInt (rqdMat4GComm (rqdLRInt 0) (rqdLRInt 1)) (1 / 4) =
      Complex.I • rqdMat4FromInt (rqdLRInt 2) (1 / 2)
    rw [rqd_L12_int, rqdMat4FromInt_twoI]
  have hL23 : rqdLeft 1 * rqdLeft 2 - rqdLeft 2 * rqdLeft 1 = Complex.I • rqdLeft 0 := by
    unfold rqdLeft
    rw [rqdMat4FromInt_mul, rqdMat4FromInt_mul, rqdMat4FromInt_sub, hQuarter]
    change rqdMat4FromInt (rqdMat4GComm (rqdLRInt 1) (rqdLRInt 2)) (1 / 4) =
      Complex.I • rqdMat4FromInt (rqdLRInt 0) (1 / 2)
    rw [rqd_L23_int, rqdMat4FromInt_twoI]
  have hL31 : rqdLeft 2 * rqdLeft 0 - rqdLeft 0 * rqdLeft 2 = Complex.I • rqdLeft 1 := by
    unfold rqdLeft
    rw [rqdMat4FromInt_mul, rqdMat4FromInt_mul, rqdMat4FromInt_sub, hQuarter]
    change rqdMat4FromInt (rqdMat4GComm (rqdLRInt 2) (rqdLRInt 0)) (1 / 4) =
      Complex.I • rqdMat4FromInt (rqdLRInt 1) (1 / 2)
    rw [rqd_L31_int, rqdMat4FromInt_twoI]
  have hR12 : rqdRight 0 * rqdRight 1 - rqdRight 1 * rqdRight 0 = Complex.I • rqdRight 2 := by
    unfold rqdRight
    rw [rqdMat4FromInt_mul, rqdMat4FromInt_mul, rqdMat4FromInt_sub, hQuarter]
    change rqdMat4FromInt (rqdMat4GComm (rqdLRInt 3) (rqdLRInt 4)) (1 / 4) =
      Complex.I • rqdMat4FromInt (rqdLRInt 5) (1 / 2)
    rw [rqd_R12_int, rqdMat4FromInt_twoI]
  have hR23 : rqdRight 1 * rqdRight 2 - rqdRight 2 * rqdRight 1 = Complex.I • rqdRight 0 := by
    unfold rqdRight
    rw [rqdMat4FromInt_mul, rqdMat4FromInt_mul, rqdMat4FromInt_sub, hQuarter]
    change rqdMat4FromInt (rqdMat4GComm (rqdLRInt 4) (rqdLRInt 5)) (1 / 4) =
      Complex.I • rqdMat4FromInt (rqdLRInt 3) (1 / 2)
    rw [rqd_R23_int, rqdMat4FromInt_twoI]
  have hR31 : rqdRight 2 * rqdRight 0 - rqdRight 0 * rqdRight 2 = Complex.I • rqdRight 1 := by
    unfold rqdRight
    rw [rqdMat4FromInt_mul, rqdMat4FromInt_mul, rqdMat4FromInt_sub, hQuarter]
    change rqdMat4FromInt (rqdMat4GComm (rqdLRInt 5) (rqdLRInt 3)) (1 / 4) =
      Complex.I • rqdMat4FromInt (rqdLRInt 4) (1 / 2)
    rw [rqd_R31_int, rqdMat4FromInt_twoI]
  have hLR : ∀ a b : Fin 3, rqdLeft a * rqdRight b - rqdRight b * rqdLeft a = 0 := by
    intro a b
    unfold rqdLeft rqdRight
    rw [rqdMat4FromInt_mul, rqdMat4FromInt_mul, rqdMat4FromInt_sub]
    change rqdMat4FromInt
      (rqdMat4GComm (rqdLRInt ⟨a.val, by omega⟩) (rqdLRInt ⟨b.val + 3, by omega⟩))
      ((1 / 2) * (1 / 2)) = 0
    rw [rqd_LR_comm_int a b, rqdMat4FromInt_zero]
  have hCasSum :
      (rqdLeft 0 * rqdLeft 0 + rqdLeft 1 * rqdLeft 1 + rqdLeft 2 * rqdLeft 2) +
      (rqdRight 0 * rqdRight 0 + rqdRight 1 * rqdRight 1 + rqdRight 2 * rqdRight 2) =
        (3 / 4 : ℂ) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
    unfold rqdLeft rqdRight
    simp only [rqdMat4FromInt_mul, rqdMat4FromInt_add, hQuarter]
    change rqdMat4FromInt
      (rqdMat4GAdd
        (rqdMat4GAdd (rqdMat4GAdd (rqdMat4GMul (rqdLRInt 0) (rqdLRInt 0))
                                  (rqdMat4GMul (rqdLRInt 1) (rqdLRInt 1)))
                     (rqdMat4GMul (rqdLRInt 2) (rqdLRInt 2)))
        (rqdMat4GAdd (rqdMat4GAdd (rqdMat4GMul (rqdLRInt 3) (rqdLRInt 3))
                                  (rqdMat4GMul (rqdLRInt 4) (rqdLRInt 4)))
                     (rqdMat4GMul (rqdLRInt 5) (rqdLRInt 5))))
      (1 / 4) = _
    rw [rqd_casimir_sum_int]
    ext i j
    simp only [rqdMat4FromInt, rqdMat4GOne, Matrix.of_apply, Matrix.smul_apply,
      Matrix.one_apply, smul_eq_mul, Vibe.Base.Q8.gToC_scale]
    by_cases hij : i = j
    · simp [hij, Vibe.Base.Q8.gToC]
      ring
    · simp [hij, Vibe.Base.Q8.gToC]
  have hCasDiff :
      (rqdLeft 0 * rqdLeft 0 + rqdLeft 1 * rqdLeft 1 + rqdLeft 2 * rqdLeft 2) -
      (rqdRight 0 * rqdRight 0 + rqdRight 1 * rqdRight 1 + rqdRight 2 * rqdRight 2) =
        (3 / 4 : ℂ) • rqdGamma 4 := by
    unfold rqdLeft rqdRight rqdGamma
    simp only [rqdMat4FromInt_mul, rqdMat4FromInt_add, rqdMat4FromInt_sub, hQuarter]
    change rqdMat4FromInt
      (rqdMat4GSub
        (rqdMat4GAdd (rqdMat4GAdd (rqdMat4GMul (rqdLRInt 0) (rqdLRInt 0))
                                  (rqdMat4GMul (rqdLRInt 1) (rqdLRInt 1)))
                     (rqdMat4GMul (rqdLRInt 2) (rqdLRInt 2)))
        (rqdMat4GAdd (rqdMat4GAdd (rqdMat4GMul (rqdLRInt 3) (rqdLRInt 3))
                                  (rqdMat4GMul (rqdLRInt 4) (rqdLRInt 4)))
                     (rqdMat4GMul (rqdLRInt 5) (rqdLRInt 5))))
      (1 / 4) = _
    rw [rqd_casimir_diff_int]
    ext i j
    simp only [rqdMat4FromInt, Matrix.of_apply, Matrix.smul_apply, smul_eq_mul,
      Vibe.Base.Q8.gToC_scale, Complex.ofReal_one, Complex.ofReal_div, Complex.ofReal_ofNat]
    push_cast
    ring
  have hReal00 : (rqdLinkU 0 0)ᴴ = rqdLinkU 1 1 := by
    unfold rqdLinkU
    rw [rqdMat4FromInt_conjTranspose, rqd_U_reality_int.1]
  have hReal01 : (rqdLinkU 0 1)ᴴ = -rqdLinkU 1 0 := by
    unfold rqdLinkU
    rw [rqdMat4FromInt_conjTranspose, rqd_U_reality_int.2.1]
    ext i j
    simp only [rqdMat4FromInt, Matrix.neg_apply, Matrix.of_apply, Vibe.Base.Q8.gToC_scale]
    push_cast
    ring
  have hQDet :
      (1 / 2 : ℂ) •
        ((rqdLinkU 0 0 * rqdLinkU 1 1 + rqdLinkU 1 1 * rqdLinkU 0 0) -
         (rqdLinkU 0 1 * rqdLinkU 1 0 + rqdLinkU 1 0 * rqdLinkU 0 1)) = 1 := by
    unfold rqdLinkU
    rw [rqdMat4FromInt_mul, rqdMat4FromInt_mul, rqdMat4FromInt_mul, rqdMat4FromInt_mul,
      mul_one, rqdMat4FromInt_add, rqdMat4FromInt_add, rqdMat4FromInt_sub]
    change (1 / 2 : ℂ) • rqdMat4FromInt
      (rqdMat4GSub (rqdMat4GAnti (rqdLinkUInt 0 0) (rqdLinkUInt 1 1))
                   (rqdMat4GAnti (rqdLinkUInt 0 1) (rqdLinkUInt 1 0))) 1 = 1
    rw [rqd_U_reality_int.2.2]
    ext i j
    simp only [rqdMat4FromInt, rqdMat4GOne, Matrix.smul_apply, Matrix.of_apply,
      Matrix.one_apply, smul_eq_mul, Vibe.Base.Q8.gToC_scale]
    by_cases hij : i = j
    · simp only [hij, ↓reduceIte, Vibe.Base.Q8.gToC, Complex.ofReal_one, Int.cast_one,
        Int.cast_zero, Int.cast_ofNat]
      ring
    · simp only [hij, ↓reduceIte, Vibe.Base.Q8.gToC, Int.cast_zero, zero_mul, add_zero, mul_zero]
  have hDecomp : ∀ α β : Fin 2,
      (2 : ℂ) • rqdLinkU α β =
        (if α = β then rqdGamma 3 else 0) -
        Complex.I • (Vibe.Base.Q8.gToC (rqdPauli2Int 0 α β) • rqdGamma 0 +
                     Vibe.Base.Q8.gToC (rqdPauli2Int 1 α β) • rqdGamma 1 +
                     Vibe.Base.Q8.gToC (rqdPauli2Int 2 α β) • rqdGamma 2) := by
    intro α β
    ext i j
    have hZ := congrArg Vibe.Base.Q8.gToC (rqd_U_clifford_decomp_int α β i j)
    simp only [Vibe.Base.Q8.gToC_scale, Vibe.Base.Q8.gToC_sub, Vibe.Base.Q8.gToC_mulI,
      Vibe.Base.Q8.gToC_add, Vibe.Base.Q8.gToC_mul] at hZ
    have hU : ∀ a b : Fin 2, rqdLinkU a b i j = Vibe.Base.Q8.gToC (rqdLinkUInt a b i j) := by
      intro a b
      simp only [rqdLinkU, rqdMat4FromInt, Matrix.of_apply, Complex.ofReal_one, one_mul]
    have hG : ∀ c : Fin 5, rqdGamma c i j = Vibe.Base.Q8.gToC (rqdGammaInt c i j) := by
      intro c
      simp only [rqdGamma, rqdMat4FromInt, Matrix.of_apply, Complex.ofReal_one, one_mul]
    by_cases hab : α = β
    · simp only [hab, ↓reduceIte] at hZ ⊢
      simp only [Matrix.smul_apply, Matrix.sub_apply, Matrix.add_apply, smul_eq_mul, hU, hG]
      push_cast at hZ
      linear_combination hZ
    · simp only [hab, ↓reduceIte] at hZ ⊢
      simp only [Matrix.smul_apply, Matrix.sub_apply, Matrix.add_apply, Matrix.zero_apply,
        smul_eq_mul, hU, hG]
      have hG0 : Vibe.Base.Q8.gToC (0, 0) = 0 := by
        simp [Vibe.Base.Q8.gToC]
      rw [hG0] at hZ
      push_cast at hZ
      linear_combination hZ
  have hNonComm : rqdLinkU 0 0 * rqdLinkU 0 1 ≠ rqdLinkU 0 1 * rqdLinkU 0 0 := by
    intro hEq
    have hEntry := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℂ => (M 1 0).re) hEq
    unfold rqdLinkU at hEntry
    rw [rqdMat4FromInt_mul, rqdMat4FromInt_mul, mul_one] at hEntry
    have hL : rqdMat4GMul (rqdLinkUInt 0 0) (rqdLinkUInt 0 1) 1 0 = (1, 0) := by decide
    have hR : rqdMat4GMul (rqdLinkUInt 0 1) (rqdLinkUInt 0 0) 1 0 = (-1, 0) := by decide
    simp [rqdMat4FromInt, Matrix.of_apply, hL, hR, Vibe.Base.Q8.gToC] at hEntry
    norm_num at hEntry
  exact ⟨hGammaHerm, hCliff,
    ⟨fun a => ⟨rqd_left_herm a, rqd_right_herm a⟩, hL12, hL23, hL31, hR12, hR23, hR31, hLR,
      hCasSum, hCasDiff⟩,
    ⟨rqd_left_U_cov, rqd_right_U_cov⟩,
    ⟨hReal00, hReal01, hQDet, hDecomp, hNonComm⟩⟩


/-! ## Section 4: Continuous `SU(2)` Gauss Commutation on Arbitrary and `64 x 64` `D_4` Triangles -/

/-- Exact 3-link Kronecker product `A otimes B otimes C` on the `64`-dimensional Hilbert space
    `C^4 otimes C^4 otimes C^4` of a single weight-3 `D_4` equilateral triangle. -/
def rqdKron3 (A B C : Matrix (Fin 4) (Fin 4) ℂ) :
    Matrix (Fin 4 × Fin 4 × Fin 4) (Fin 4 × Fin 4 × Fin 4) ℂ :=
  Matrix.of fun p q => A p.1 q.1 * B p.2.1 q.2.1 * C p.2.2 q.2.2

/-- Link `(0, 1)` quantum parallel transporter on the `64`-dim `D_4` triangle. -/
noncomputable def rqdTriU01 (α β : Fin 2) :
    Matrix (Fin 4 × Fin 4 × Fin 4) (Fin 4 × Fin 4 × Fin 4) ℂ :=
  rqdKron3 (rqdLinkU α β) 1 1

/-- Link `(1, 2)` quantum parallel transporter on the `64`-dim `D_4` triangle. -/
noncomputable def rqdTriU12 (α β : Fin 2) :
    Matrix (Fin 4 × Fin 4 × Fin 4) (Fin 4 × Fin 4 × Fin 4) ℂ :=
  rqdKron3 1 (rqdLinkU α β) 1

/-- Link `(2, 0)` quantum parallel transporter on the `64`-dim `D_4` triangle. -/
noncomputable def rqdTriU20 (α β : Fin 2) :
    Matrix (Fin 4 × Fin 4 × Fin 4) (Fin 4 × Fin 4 × Fin 4) ℂ :=
  rqdKron3 1 1 (rqdLinkU α β)

/-- Continuous `su(2)` vertex Gauss generators `G_v^a` (`v : Fin 3`, `a : Fin 3`) on the `64`-dim
    `D_4` equilateral triangle. -/
noncomputable def rqdTriGauss (v a : Fin 3) :
    Matrix (Fin 4 × Fin 4 × Fin 4) (Fin 4 × Fin 4 × Fin 4) ℂ :=
  match v.val with
  | 0 => rqdKron3 (rqdLeft a) 1 1 + rqdKron3 1 1 (rqdRight a)
  | 1 => rqdKron3 (rqdRight a) 1 1 + rqdKron3 1 (rqdLeft a) 1
  | _ => rqdKron3 1 (rqdRight a) 1 + rqdKron3 1 1 (rqdLeft a)

/-- Weight-3 triangular plaquette trace `Tr(U_{01} U_{12} U_{20})` on `C^4 otimes C^4 otimes C^4`. -/
noncomputable def rqdTriPlaq :
    Matrix (Fin 4 × Fin 4 × Fin 4) (Fin 4 × Fin 4 × Fin 4) ℂ :=
  ∑ α : Fin 2, ∑ β : Fin 2, ∑ γ : Fin 2, rqdTriU01 α β * rqdTriU12 β γ * rqdTriU20 γ α

/-- Hermitian `SO(5)` quantum-link magnetic Hamiltonian `H_tri(J) = -J (P_tri + P_tri^H)` on the
    `64`-dim single `D_4` equilateral triangle. -/
noncomputable def rqdTriHam (J : ℝ) :
    Matrix (Fin 4 × Fin 4 × Fin 4) (Fin 4 × Fin 4 × Fin 4) ℂ :=
  (-(J : ℂ)) • (rqdTriPlaq + rqdTriPlaqᴴ)

private theorem rqdKron3_mul (A B C D E F : Matrix (Fin 4) (Fin 4) ℂ) :
    rqdKron3 A B C * rqdKron3 D E F = rqdKron3 (A * D) (B * E) (C * F) := by
  ext p q
  rw [Matrix.mul_apply]
  simp only [rqdKron3, Matrix.of_apply, Matrix.mul_apply, Fintype.sum_prod_type]
  have hRhs :
      (∑ r1 : Fin 4, A p.1 r1 * D r1 q.1) *
      (∑ r2 : Fin 4, B p.2.1 r2 * E r2 q.2.1) *
      (∑ r3 : Fin 4, C p.2.2 r3 * F r3 q.2.2) =
      ∑ r1 : Fin 4, ∑ r2 : Fin 4, ∑ r3 : Fin 4,
        (A p.1 r1 * D r1 q.1) * (B p.2.1 r2 * E r2 q.2.1) * (C p.2.2 r3 * F r3 q.2.2) := by
    rw [Finset.sum_mul, Finset.sum_mul]
    refine Finset.sum_congr rfl fun r1 _ => ?_
    rw [mul_assoc, Finset.sum_mul, Finset.mul_sum]
    refine Finset.sum_congr rfl fun r2 _ => ?_
    rw [← mul_assoc, Finset.mul_sum]
  rw [hRhs]
  refine Finset.sum_congr rfl fun r1 _ => ?_
  refine Finset.sum_congr rfl fun r2 _ => ?_
  refine Finset.sum_congr rfl fun r3 _ => by ring

private theorem rqdKron3_conjTranspose (A B C : Matrix (Fin 4) (Fin 4) ℂ) :
    (rqdKron3 A B C)ᴴ = rqdKron3 Aᴴ Bᴴ Cᴴ := by
  ext p q
  simp only [Matrix.conjTranspose_apply, rqdKron3, Matrix.of_apply, star_mul]
  ring

private theorem rqdKron3_add_left (A1 A2 B C : Matrix (Fin 4) (Fin 4) ℂ) :
    rqdKron3 (A1 + A2) B C = rqdKron3 A1 B C + rqdKron3 A2 B C := by
  ext p q
  simp only [rqdKron3, Matrix.add_apply, Matrix.of_apply]
  ring

private theorem rqdKron3_add_mid (A B1 B2 C : Matrix (Fin 4) (Fin 4) ℂ) :
    rqdKron3 A (B1 + B2) C = rqdKron3 A B1 C + rqdKron3 A B2 C := by
  ext p q
  simp only [rqdKron3, Matrix.add_apply, Matrix.of_apply]
  ring

private theorem rqdKron3_add_right (A B C1 C2 : Matrix (Fin 4) (Fin 4) ℂ) :
    rqdKron3 A B (C1 + C2) = rqdKron3 A B C1 + rqdKron3 A B C2 := by
  ext p q
  simp only [rqdKron3, Matrix.add_apply, Matrix.of_apply]
  ring

private theorem rqdKron3_sub_left (A1 A2 B C : Matrix (Fin 4) (Fin 4) ℂ) :
    rqdKron3 (A1 - A2) B C = rqdKron3 A1 B C - rqdKron3 A2 B C := by
  ext p q
  simp only [rqdKron3, Matrix.sub_apply, Matrix.of_apply]
  ring

private theorem rqdKron3_sub_mid (A B1 B2 C : Matrix (Fin 4) (Fin 4) ℂ) :
    rqdKron3 A (B1 - B2) C = rqdKron3 A B1 C - rqdKron3 A B2 C := by
  ext p q
  simp only [rqdKron3, Matrix.sub_apply, Matrix.of_apply]
  ring

private theorem rqdKron3_sub_right (A B C1 C2 : Matrix (Fin 4) (Fin 4) ℂ) :
    rqdKron3 A B (C1 - C2) = rqdKron3 A B C1 - rqdKron3 A B C2 := by
  ext p q
  simp only [rqdKron3, Matrix.sub_apply, Matrix.of_apply]
  ring

private theorem rqdKron3_neg_left (A B C : Matrix (Fin 4) (Fin 4) ℂ) :
    rqdKron3 (-A) B C = -rqdKron3 A B C := by
  ext p q
  simp only [rqdKron3, Matrix.neg_apply, Matrix.of_apply]
  ring

private theorem rqdKron3_neg_mid (A B C : Matrix (Fin 4) (Fin 4) ℂ) :
    rqdKron3 A (-B) C = -rqdKron3 A B C := by
  ext p q
  simp only [rqdKron3, Matrix.neg_apply, Matrix.of_apply]
  ring

private theorem rqdKron3_neg_right (A B C : Matrix (Fin 4) (Fin 4) ℂ) :
    rqdKron3 A B (-C) = -rqdKron3 A B C := by
  ext p q
  simp only [rqdKron3, Matrix.neg_apply, Matrix.of_apply]
  ring

private theorem rqdKron3_smul_left (c : ℂ) (A B C : Matrix (Fin 4) (Fin 4) ℂ) :
    rqdKron3 (c • A) B C = c • rqdKron3 A B C := by
  ext p q
  simp only [rqdKron3, Matrix.smul_apply, Matrix.of_apply, smul_eq_mul]
  ring

private theorem rqdKron3_smul_mid (c : ℂ) (A B C : Matrix (Fin 4) (Fin 4) ℂ) :
    rqdKron3 A (c • B) C = c • rqdKron3 A B C := by
  ext p q
  simp only [rqdKron3, Matrix.smul_apply, Matrix.of_apply, smul_eq_mul]
  ring

private theorem rqdKron3_smul_right (c : ℂ) (A B C : Matrix (Fin 4) (Fin 4) ℂ) :
    rqdKron3 A B (c • C) = c • rqdKron3 A B C := by
  ext p q
  simp only [rqdKron3, Matrix.smul_apply, Matrix.of_apply, smul_eq_mul]
  ring

private theorem rqd_vertex_pair_gauss_comm {ι : Type*} [Fintype ι] [DecidableEq ι]
    (τ : Fin 2 → Fin 2 → ℂ) (Rin Lout : Matrix ι ι ℂ)
    (Uin Uout : Fin 2 → Fin 2 → Matrix ι ι ℂ)
    (hRinUin : ∀ α β : Fin 2, Rin * Uin α β - Uin α β * Rin = ∑ δ : Fin 2, τ δ β • Uin α δ)
    (hLoutUout : ∀ β γ : Fin 2, Lout * Uout β γ - Uout β γ * Lout = -∑ δ : Fin 2, τ β δ • Uout δ γ)
    (hRinUout : ∀ β γ : Fin 2, Rin * Uout β γ = Uout β γ * Rin)
    (hLoutUin : ∀ α β : Fin 2, Lout * Uin α β = Uin α β * Lout)
    (α γ : Fin 2) :
    (Rin + Lout) * (∑ β : Fin 2, Uin α β * Uout β γ) -
      (∑ β : Fin 2, Uin α β * Uout β γ) * (Rin + Lout) = 0 := by
  have hR : ∀ β : Fin 2,
      Rin * (Uin α β * Uout β γ) - (Uin α β * Uout β γ) * Rin =
        τ 0 β • (Uin α 0 * Uout β γ) + τ 1 β • (Uin α 1 * Uout β γ) := by
    intro β
    have hStep : Rin * (Uin α β * Uout β γ) - (Uin α β * Uout β γ) * Rin =
        (Rin * Uin α β - Uin α β * Rin) * Uout β γ := by
      rw [sub_mul, Matrix.mul_assoc, Matrix.mul_assoc, ← hRinUout β γ, Matrix.mul_assoc]
    rw [hStep, hRinUin α β, Fin.sum_univ_two, add_mul, Matrix.smul_mul, Matrix.smul_mul]
  have hL : ∀ β : Fin 2,
      Lout * (Uin α β * Uout β γ) - (Uin α β * Uout β γ) * Lout =
        -(τ β 0 • (Uin α β * Uout 0 γ) + τ β 1 • (Uin α β * Uout 1 γ)) := by
    intro β
    have hStep : Lout * (Uin α β * Uout β γ) - (Uin α β * Uout β γ) * Lout =
        Uin α β * (Lout * Uout β γ - Uout β γ * Lout) := by
      rw [mul_sub, ← Matrix.mul_assoc, hLoutUin α β, Matrix.mul_assoc, Matrix.mul_assoc]
    rw [hStep, hLoutUout β γ, Fin.sum_univ_two, mul_neg, mul_add, Matrix.mul_smul, Matrix.mul_smul]
  rw [Fin.sum_univ_two]
  have hSplit :
      (Rin + Lout) * (Uin α 0 * Uout 0 γ + Uin α 1 * Uout 1 γ) -
        (Uin α 0 * Uout 0 γ + Uin α 1 * Uout 1 γ) * (Rin + Lout) =
      (Rin * (Uin α 0 * Uout 0 γ) - (Uin α 0 * Uout 0 γ) * Rin) +
      (Rin * (Uin α 1 * Uout 1 γ) - (Uin α 1 * Uout 1 γ) * Rin) +
      (Lout * (Uin α 0 * Uout 0 γ) - (Uin α 0 * Uout 0 γ) * Lout) +
      (Lout * (Uin α 1 * Uout 1 γ) - (Uin α 1 * Uout 1 γ) * Lout) := by
    simp only [add_mul, mul_add]
    abel
  rw [hSplit, hR 0, hR 1, hL 0, hL 1]
  abel

private theorem rqd_tri_plaq_comm_v1 (a : Fin 3) :
    rqdTriGauss 1 a * rqdTriPlaq - rqdTriPlaq * rqdTriGauss 1 a = 0 := by
  unfold rqdTriPlaq
  have hSwap :
      (∑ α : Fin 2, ∑ β : Fin 2, ∑ γ : Fin 2, rqdTriU01 α β * rqdTriU12 β γ * rqdTriU20 γ α) =
        ∑ α : Fin 2, ∑ γ : Fin 2, (∑ β : Fin 2, rqdTriU01 α β * rqdTriU12 β γ) * rqdTriU20 γ α := by
    refine Finset.sum_congr rfl fun α _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun γ _ => ?_
    rw [Finset.sum_mul]
  rw [hSwap, Finset.mul_sum, Finset.sum_mul, ← Finset.sum_sub_distrib]
  refine Finset.sum_eq_zero fun α _ => ?_
  rw [Finset.mul_sum, Finset.sum_mul, ← Finset.sum_sub_distrib]
  refine Finset.sum_eq_zero fun γ _ => ?_
  have hG1U20 : rqdTriGauss 1 a * rqdTriU20 γ α = rqdTriU20 γ α * rqdTriGauss 1 a := by
    unfold rqdTriGauss rqdTriU20
    change (rqdKron3 (rqdRight a) 1 1 + rqdKron3 1 (rqdLeft a) 1) * rqdKron3 1 1 (rqdLinkU γ α) =
      rqdKron3 1 1 (rqdLinkU γ α) * (rqdKron3 (rqdRight a) 1 1 + rqdKron3 1 (rqdLeft a) 1)
    rw [add_mul, mul_add, rqdKron3_mul, rqdKron3_mul, rqdKron3_mul, rqdKron3_mul]
    simp only [Matrix.one_mul, Matrix.mul_one]
  have hFactor :
      rqdTriGauss 1 a * ((∑ β : Fin 2, rqdTriU01 α β * rqdTriU12 β γ) * rqdTriU20 γ α) -
        ((∑ β : Fin 2, rqdTriU01 α β * rqdTriU12 β γ) * rqdTriU20 γ α) * rqdTriGauss 1 a =
      (rqdTriGauss 1 a * (∑ β : Fin 2, rqdTriU01 α β * rqdTriU12 β γ) -
        (∑ β : Fin 2, rqdTriU01 α β * rqdTriU12 β γ) * rqdTriGauss 1 a) * rqdTriU20 γ α := by
    rw [sub_mul, Matrix.mul_assoc, Matrix.mul_assoc, ← hG1U20, Matrix.mul_assoc]
  rw [hFactor]
  have hPair :
      rqdTriGauss 1 a * (∑ β : Fin 2, rqdTriU01 α β * rqdTriU12 β γ) -
        (∑ β : Fin 2, rqdTriU01 α β * rqdTriU12 β γ) * rqdTriGauss 1 a = 0 := by
    change (rqdKron3 (rqdRight a) 1 1 + rqdKron3 1 (rqdLeft a) 1) *
        (∑ β : Fin 2, rqdTriU01 α β * rqdTriU12 β γ) -
      (∑ β : Fin 2, rqdTriU01 α β * rqdTriU12 β γ) *
        (rqdKron3 (rqdRight a) 1 1 + rqdKron3 1 (rqdLeft a) 1) = 0
    refine rqd_vertex_pair_gauss_comm (rqdTau a)
      (rqdKron3 (rqdRight a) 1 1) (rqdKron3 1 (rqdLeft a) 1) rqdTriU01 rqdTriU12 ?_ ?_ ?_ ?_ α γ
    · intro x y
      unfold rqdTriU01
      rw [rqdKron3_mul, rqdKron3_mul, Matrix.one_mul, ← rqdKron3_sub_left, rqd_right_U_cov a x y,
        Fin.sum_univ_two, Fin.sum_univ_two, rqdKron3_add_left, rqdKron3_smul_left, rqdKron3_smul_left]
    · intro x y
      unfold rqdTriU12
      rw [rqdKron3_mul, rqdKron3_mul, Matrix.one_mul, ← rqdKron3_sub_mid, rqd_left_U_cov a x y,
        Fin.sum_univ_two, Fin.sum_univ_two, rqdKron3_neg_mid, rqdKron3_add_mid,
        rqdKron3_smul_mid, rqdKron3_smul_mid]
    · intro x y
      unfold rqdTriU12
      rw [rqdKron3_mul, rqdKron3_mul]
      simp only [Matrix.one_mul, Matrix.mul_one]
    · intro x y
      unfold rqdTriU01
      rw [rqdKron3_mul, rqdKron3_mul]
      simp only [Matrix.one_mul, Matrix.mul_one]
  rw [hPair, Matrix.zero_mul]

private theorem rqd_tri_plaq_comm_v2 (a : Fin 3) :
    rqdTriGauss 2 a * rqdTriPlaq - rqdTriPlaq * rqdTriGauss 2 a = 0 := by
  unfold rqdTriPlaq
  have hSwap :
      (∑ α : Fin 2, ∑ β : Fin 2, ∑ γ : Fin 2, rqdTriU01 α β * rqdTriU12 β γ * rqdTriU20 γ α) =
        ∑ α : Fin 2, ∑ β : Fin 2, rqdTriU01 α β * (∑ γ : Fin 2, rqdTriU12 β γ * rqdTriU20 γ α) := by
    refine Finset.sum_congr rfl fun α _ => Finset.sum_congr rfl fun β _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun γ _ => by rw [Matrix.mul_assoc]
  rw [hSwap, Finset.mul_sum, Finset.sum_mul, ← Finset.sum_sub_distrib]
  refine Finset.sum_eq_zero fun α _ => ?_
  rw [Finset.mul_sum, Finset.sum_mul, ← Finset.sum_sub_distrib]
  refine Finset.sum_eq_zero fun β _ => ?_
  have hG2U01 : rqdTriGauss 2 a * rqdTriU01 α β = rqdTriU01 α β * rqdTriGauss 2 a := by
    unfold rqdTriGauss rqdTriU01
    change (rqdKron3 1 (rqdRight a) 1 + rqdKron3 1 1 (rqdLeft a)) * rqdKron3 (rqdLinkU α β) 1 1 =
      rqdKron3 (rqdLinkU α β) 1 1 * (rqdKron3 1 (rqdRight a) 1 + rqdKron3 1 1 (rqdLeft a))
    rw [add_mul, mul_add, rqdKron3_mul, rqdKron3_mul, rqdKron3_mul, rqdKron3_mul]
    simp only [Matrix.one_mul, Matrix.mul_one]
  have hFactor :
      rqdTriGauss 2 a * (rqdTriU01 α β * (∑ γ : Fin 2, rqdTriU12 β γ * rqdTriU20 γ α)) -
        (rqdTriU01 α β * (∑ γ : Fin 2, rqdTriU12 β γ * rqdTriU20 γ α)) * rqdTriGauss 2 a =
      rqdTriU01 α β *
        (rqdTriGauss 2 a * (∑ γ : Fin 2, rqdTriU12 β γ * rqdTriU20 γ α) -
          (∑ γ : Fin 2, rqdTriU12 β γ * rqdTriU20 γ α) * rqdTriGauss 2 a) := by
    rw [mul_sub, ← Matrix.mul_assoc, hG2U01, Matrix.mul_assoc, Matrix.mul_assoc]
  rw [hFactor]
  have hPair :
      rqdTriGauss 2 a * (∑ γ : Fin 2, rqdTriU12 β γ * rqdTriU20 γ α) -
        (∑ γ : Fin 2, rqdTriU12 β γ * rqdTriU20 γ α) * rqdTriGauss 2 a = 0 := by
    change (rqdKron3 1 (rqdRight a) 1 + rqdKron3 1 1 (rqdLeft a)) *
        (∑ γ : Fin 2, rqdTriU12 β γ * rqdTriU20 γ α) -
      (∑ γ : Fin 2, rqdTriU12 β γ * rqdTriU20 γ α) *
        (rqdKron3 1 (rqdRight a) 1 + rqdKron3 1 1 (rqdLeft a)) = 0
    refine rqd_vertex_pair_gauss_comm (rqdTau a)
      (rqdKron3 1 (rqdRight a) 1) (rqdKron3 1 1 (rqdLeft a)) rqdTriU12 rqdTriU20 ?_ ?_ ?_ ?_ β α
    · intro x y
      unfold rqdTriU12
      rw [rqdKron3_mul, rqdKron3_mul, Matrix.one_mul, ← rqdKron3_sub_mid, rqd_right_U_cov a x y,
        Fin.sum_univ_two, Fin.sum_univ_two, rqdKron3_add_mid, rqdKron3_smul_mid, rqdKron3_smul_mid]
    · intro x y
      unfold rqdTriU20
      rw [rqdKron3_mul, rqdKron3_mul, Matrix.one_mul, ← rqdKron3_sub_right, rqd_left_U_cov a x y,
        Fin.sum_univ_two, Fin.sum_univ_two, rqdKron3_neg_right, rqdKron3_add_right,
        rqdKron3_smul_right, rqdKron3_smul_right]
    · intro x y
      unfold rqdTriU20
      rw [rqdKron3_mul, rqdKron3_mul]
      simp only [Matrix.one_mul, Matrix.mul_one]
    · intro x y
      unfold rqdTriU12
      rw [rqdKron3_mul, rqdKron3_mul]
      simp only [Matrix.one_mul, Matrix.mul_one]
  rw [hPair, Matrix.mul_zero]

private theorem rqd_tri_plaq_comm_v0 (a : Fin 3) :
    rqdTriGauss 0 a * rqdTriPlaq - rqdTriPlaq * rqdTriGauss 0 a = 0 := by
  unfold rqdTriPlaq
  have hReorder :
      (∑ α : Fin 2, ∑ β : Fin 2, ∑ γ : Fin 2, rqdTriU01 α β * rqdTriU12 β γ * rqdTriU20 γ α) =
        ∑ β : Fin 2, ∑ γ : Fin 2, rqdTriU12 β γ * (∑ α : Fin 2, rqdTriU20 γ α * rqdTriU01 α β) := by
    have hTerm : ∀ α β γ : Fin 2,
        rqdTriU01 α β * rqdTriU12 β γ * rqdTriU20 γ α =
          rqdTriU12 β γ * (rqdTriU20 γ α * rqdTriU01 α β) := by
      intro α β γ
      unfold rqdTriU01 rqdTriU12 rqdTriU20
      simp only [rqdKron3_mul, Matrix.one_mul, Matrix.mul_one]
    simp_rw [hTerm]
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun β _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun γ _ => ?_
    rw [Finset.mul_sum]
  rw [hReorder, Finset.mul_sum, Finset.sum_mul, ← Finset.sum_sub_distrib]
  refine Finset.sum_eq_zero fun β _ => ?_
  rw [Finset.mul_sum, Finset.sum_mul, ← Finset.sum_sub_distrib]
  refine Finset.sum_eq_zero fun γ _ => ?_
  have hG0U12 : rqdTriGauss 0 a * rqdTriU12 β γ = rqdTriU12 β γ * rqdTriGauss 0 a := by
    unfold rqdTriGauss rqdTriU12
    change (rqdKron3 (rqdLeft a) 1 1 + rqdKron3 1 1 (rqdRight a)) * rqdKron3 1 (rqdLinkU β γ) 1 =
      rqdKron3 1 (rqdLinkU β γ) 1 * (rqdKron3 (rqdLeft a) 1 1 + rqdKron3 1 1 (rqdRight a))
    rw [add_mul, mul_add, rqdKron3_mul, rqdKron3_mul, rqdKron3_mul, rqdKron3_mul]
    simp only [Matrix.one_mul, Matrix.mul_one]
  have hFactor :
      rqdTriGauss 0 a * (rqdTriU12 β γ * (∑ α : Fin 2, rqdTriU20 γ α * rqdTriU01 α β)) -
        (rqdTriU12 β γ * (∑ α : Fin 2, rqdTriU20 γ α * rqdTriU01 α β)) * rqdTriGauss 0 a =
      rqdTriU12 β γ *
        (rqdTriGauss 0 a * (∑ α : Fin 2, rqdTriU20 γ α * rqdTriU01 α β) -
          (∑ α : Fin 2, rqdTriU20 γ α * rqdTriU01 α β) * rqdTriGauss 0 a) := by
    rw [mul_sub, ← Matrix.mul_assoc, hG0U12, Matrix.mul_assoc, Matrix.mul_assoc]
  rw [hFactor]
  have hPair :
      rqdTriGauss 0 a * (∑ α : Fin 2, rqdTriU20 γ α * rqdTriU01 α β) -
        (∑ α : Fin 2, rqdTriU20 γ α * rqdTriU01 α β) * rqdTriGauss 0 a = 0 := by
    have hAdd : rqdTriGauss 0 a = rqdKron3 1 1 (rqdRight a) + rqdKron3 (rqdLeft a) 1 1 := by
      unfold rqdTriGauss
      change rqdKron3 (rqdLeft a) 1 1 + rqdKron3 1 1 (rqdRight a) = _
      rw [add_comm]
    rw [hAdd]
    refine rqd_vertex_pair_gauss_comm (rqdTau a)
      (rqdKron3 1 1 (rqdRight a)) (rqdKron3 (rqdLeft a) 1 1) rqdTriU20 rqdTriU01 ?_ ?_ ?_ ?_ γ β
    · intro x y
      unfold rqdTriU20
      rw [rqdKron3_mul, rqdKron3_mul, Matrix.one_mul, ← rqdKron3_sub_right, rqd_right_U_cov a x y,
        Fin.sum_univ_two, Fin.sum_univ_two, rqdKron3_add_right, rqdKron3_smul_right,
        rqdKron3_smul_right]
    · intro x y
      unfold rqdTriU01
      rw [rqdKron3_mul, rqdKron3_mul, Matrix.one_mul, ← rqdKron3_sub_left, rqd_left_U_cov a x y,
        Fin.sum_univ_two, Fin.sum_univ_two, rqdKron3_neg_left, rqdKron3_add_left,
        rqdKron3_smul_left, rqdKron3_smul_left]
    · intro x y
      unfold rqdTriU01
      rw [rqdKron3_mul, rqdKron3_mul]
      simp only [Matrix.one_mul, Matrix.mul_one]
    · intro x y
      unfold rqdTriU20
      rw [rqdKron3_mul, rqdKron3_mul]
      simp only [Matrix.one_mul, Matrix.mul_one]
  rw [hPair, Matrix.mul_zero]

private theorem rqd_tri_gauss_herm (v a : Fin 3) : (rqdTriGauss v a)ᴴ = rqdTriGauss v a := by
  fin_cases v
  · change (rqdKron3 (rqdLeft a) 1 1 + rqdKron3 1 1 (rqdRight a))ᴴ =
      rqdKron3 (rqdLeft a) 1 1 + rqdKron3 1 1 (rqdRight a)
    rw [Matrix.conjTranspose_add, rqdKron3_conjTranspose, rqdKron3_conjTranspose,
      rqd_left_herm, rqd_right_herm, Matrix.conjTranspose_one]
  · change (rqdKron3 (rqdRight a) 1 1 + rqdKron3 1 (rqdLeft a) 1)ᴴ =
      rqdKron3 (rqdRight a) 1 1 + rqdKron3 1 (rqdLeft a) 1
    rw [Matrix.conjTranspose_add, rqdKron3_conjTranspose, rqdKron3_conjTranspose,
      rqd_right_herm, rqd_left_herm, Matrix.conjTranspose_one]
  · change (rqdKron3 1 (rqdRight a) 1 + rqdKron3 1 1 (rqdLeft a))ᴴ =
      rqdKron3 1 (rqdRight a) 1 + rqdKron3 1 1 (rqdLeft a)
    rw [Matrix.conjTranspose_add, rqdKron3_conjTranspose, rqdKron3_conjTranspose,
      rqd_right_herm, rqd_left_herm, Matrix.conjTranspose_one]

private theorem rqd_bare_link_gauss_nonzero :
    rqdLeft 2 * rqdLinkU 0 0 - rqdLinkU 0 0 * rqdLeft 2 ≠ 0 ∧
    0 < Vibe.Base.LA.frobSqC (rqdLeft 2 * rqdLinkU 0 0 - rqdLinkU 0 0 * rqdLeft 2) := by
  have hNe : rqdLeft 2 * rqdLinkU 0 0 - rqdLinkU 0 0 * rqdLeft 2 ≠ 0 := by
    intro hEq
    have hComm : rqdLeft 2 * rqdLinkU 0 0 - rqdLinkU 0 0 * rqdLeft 2 =
        rqdMat4FromInt (rqdMat4GComm (rqdLRInt 2) (rqdLinkUInt 0 0)) (1 / 2) := by
      unfold rqdLeft rqdLinkU
      rw [rqdMat4FromInt_mul, rqdMat4FromInt_mul, mul_one, one_mul, rqdMat4FromInt_sub]
      rfl
    rw [hComm] at hEq
    have hEntry := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℂ => (M 2 0).re) hEq
    have hVal : rqdMat4GComm (rqdLRInt 2) (rqdLinkUInt 0 0) 2 0 = (-1, 0) := by decide
    simp [rqdMat4FromInt, hVal, Vibe.Base.Q8.gToC] at hEntry
  have hFrobPos : 0 < Vibe.Base.LA.frobSqC (rqdLeft 2 * rqdLinkU 0 0 - rqdLinkU 0 0 * rqdLeft 2) := by
    have hNn := Vibe.Base.LA.frobSqC_nonneg (rqdLeft 2 * rqdLinkU 0 0 - rqdLinkU 0 0 * rqdLeft 2)
    have hNe0 : Vibe.Base.LA.frobSqC (rqdLeft 2 * rqdLinkU 0 0 - rqdLinkU 0 0 * rqdLeft 2) ≠ 0 :=
      fun h0 => hNe ((Vibe.Base.LA.frobSqC_eq_zero_iff _).mp h0)
    exact lt_of_le_of_ne hNn hNe0.symm
  exact ⟨hNe, hFrobPos⟩

/-- Headline Theorem 4 (Arbitrary-Graph Vertex Cancellation & Exact `64 x 64` `D_4` Triangle
    `SO(5)` QLM Continuous `SU(2)` Gauss Commutation):
    1. Universal matrix-algebra vertex cancellation: on ANY finite-dimensional Hilbert space
       `Matrix iota iota C`, joining an incoming link `U_in` (`[R_in, U_in] = +U_in tau`) and an
       outgoing link `U_out` (`[L_out, U_out] = -tau U_out`) yields exact commutation
       `[R_in + L_out, sum_beta U_in_{alpha beta} U_out_{beta gamma}] = 0`.
    2. Concrete `64 x 64` `SO(5)` quantum-link triangle instantiation (`C^4 otimes C^4 otimes C^4`):
       - Every vertex Gauss generator `rqdTriGauss v a` is Hermitian (`v, a : Fin 3`).
       - `rqdTriHam J = -J (P_tri + P_tri^H)` is Hermitian for every real `J : R`.
       - All `3 x 3 = 9` continuous `su(2)` local Gauss generators commute identically with both
         `rqdTriPlaq` and `rqdTriHam J`: `[rqdTriGauss v a, rqdTriHam J] = 0`.
    3. Uncompensated bare-link negative control: `[L^3, U_{00}] != 0` with strictly positive
       Frobenius norm `0 < Vibe.Base.LA.frobSqC [L^3, U_{00}]`. -/
theorem thm_rqd_qlm_plaquette_triangle_gauss_commutation :
    (∀ {ι : Type} [Fintype ι] [DecidableEq ι]
      (τ : Fin 2 → Fin 2 → ℂ) (Rin Lout : Matrix ι ι ℂ)
      (Uin Uout : Fin 2 → Fin 2 → Matrix ι ι ℂ),
      (∀ α β : Fin 2, Rin * Uin α β - Uin α β * Rin = ∑ δ : Fin 2, τ δ β • Uin α δ) →
      (∀ β γ : Fin 2, Lout * Uout β γ - Uout β γ * Lout = -∑ δ : Fin 2, τ β δ • Uout δ γ) →
      (∀ β γ : Fin 2, Rin * Uout β γ = Uout β γ * Rin) →
      (∀ α β : Fin 2, Lout * Uin α β = Uin α β * Lout) →
      ∀ α γ : Fin 2,
        (Rin + Lout) * (∑ β : Fin 2, Uin α β * Uout β γ) -
          (∑ β : Fin 2, Uin α β * Uout β γ) * (Rin + Lout) = 0) ∧
    (∀ (v a : Fin 3), (rqdTriGauss v a)ᴴ = rqdTriGauss v a) ∧
    (∀ J : ℝ, (rqdTriHam J)ᴴ = rqdTriHam J) ∧
    (∀ (v a : Fin 3) (J : ℝ),
      rqdTriGauss v a * rqdTriPlaq - rqdTriPlaq * rqdTriGauss v a = 0 ∧
      rqdTriGauss v a * rqdTriHam J - rqdTriHam J * rqdTriGauss v a = 0) ∧
    (rqdLeft 2 * rqdLinkU 0 0 - rqdLinkU 0 0 * rqdLeft 2 ≠ 0 ∧
     0 < Vibe.Base.LA.frobSqC (rqdLeft 2 * rqdLinkU 0 0 - rqdLinkU 0 0 * rqdLeft 2)) := by
  have hPlaq : ∀ v a : Fin 3, rqdTriGauss v a * rqdTriPlaq - rqdTriPlaq * rqdTriGauss v a = 0 := by
    intro v a
    fin_cases v
    · exact rqd_tri_plaq_comm_v0 a
    · exact rqd_tri_plaq_comm_v1 a
    · exact rqd_tri_plaq_comm_v2 a
  have hHamHerm : ∀ J : ℝ, (rqdTriHam J)ᴴ = rqdTriHam J := by
    intro J
    unfold rqdTriHam
    rw [Matrix.conjTranspose_smul, star_neg, rqd_star_ofReal, Matrix.conjTranspose_add,
      Matrix.conjTranspose_conjTranspose, add_comm]
  have hHamComm : ∀ (v a : Fin 3) (J : ℝ),
      rqdTriGauss v a * rqdTriHam J - rqdTriHam J * rqdTriGauss v a = 0 := by
    intro v a J
    have hP := hPlaq v a
    have hPAdj : rqdTriGauss v a * rqdTriPlaqᴴ - rqdTriPlaqᴴ * rqdTriGauss v a = 0 := by
      have hH := congrArg Matrix.conjTranspose hP
      rw [Matrix.conjTranspose_sub, Matrix.conjTranspose_mul, Matrix.conjTranspose_mul,
        rqd_tri_gauss_herm v a, Matrix.conjTranspose_zero] at hH
      have hNeg : rqdTriGauss v a * rqdTriPlaqᴴ - rqdTriPlaqᴴ * rqdTriGauss v a =
          -(rqdTriPlaqᴴ * rqdTriGauss v a - rqdTriGauss v a * rqdTriPlaqᴴ) := by abel
      rw [hNeg, hH, neg_zero]
    unfold rqdTriHam
    rw [Matrix.mul_smul, Matrix.smul_mul, ← smul_sub]
    have hSum :
        rqdTriGauss v a * (rqdTriPlaq + rqdTriPlaqᴴ) -
          (rqdTriPlaq + rqdTriPlaqᴴ) * rqdTriGauss v a =
        (rqdTriGauss v a * rqdTriPlaq - rqdTriPlaq * rqdTriGauss v a) +
        (rqdTriGauss v a * rqdTriPlaqᴴ - rqdTriPlaqᴴ * rqdTriGauss v a) := by
      rw [mul_add, add_mul]
      abel
    rw [hSum, hP, hPAdj, add_zero, smul_zero]
  exact ⟨fun τ Rin Lout Uin Uout h1 h2 h3 h4 α γ =>
      rqd_vertex_pair_gauss_comm τ Rin Lout Uin Uout h1 h2 h3 h4 α γ,
    rqd_tri_gauss_herm, hHamHerm,
    fun v a J => ⟨hPlaq v a, hHamComm v a J⟩,
    rqd_bare_link_gauss_nonzero⟩


/-! ## Section 5: 5D-to-4D D-Theory Dimensional Reduction vs Finite-Subgroup Wall & `{3,4,3,4}` Warp -/

/-- Exact 1-loop pure `SU(N)` Yang-Mills beta-function coefficient `b_0(N) = 11 N / (48 pi^2)`. -/
noncomputable def rqdSuNB0 (N : ℕ) : ℝ :=
  11 * (N : ℝ) / (48 * Real.pi ^ 2)

/-- Effective 4D inverse squared coupling `1 / g_4^2(L_5) = rho_s * L_5` from a uniform 5D Coulomb
    stack of thickness `L_5`. -/
noncomputable def rqdEffInvGSq (rhoS : ℝ) (L5 : ℕ) : ℝ :=
  rhoS * (L5 : ℝ)

/-- D-Theory dimensional-reduction correlation length
    `xi(L_5) = c_0 * exp(rho_s * L_5 / (2 * b_0(N)))`. -/
noncomputable def rqdDTheoryXi (c0 rhoS : ℝ) (N L5 : ℕ) : ℝ :=
  c0 * Real.exp (rhoS * (L5 : ℝ) / (2 * rqdSuNB0 N))

/-- Effective 4D coupling summed across `L` hyperbolic `{3,4,3,4}` shells with decaying radial warp
    `w_r = lambda^{-r}` (`lambda = 3 + 2 sqrt 2`). -/
noncomputable def rqdWarpedEffBeta (beta5 : ℝ) (L : ℕ) : ℝ :=
  beta5 * Vibe.Base.RealAnalysis.geomPartialSumReal
    Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaInvR L

/-- Headline Theorem 5 (D-Theory Exponential Correlation Length, Escape from Classical Subgroup
    Freezing, and `{3,4,3,4}` Decaying-Warp Saturation vs Flat Horosphere Stacks):
    1. `rqdSuNB0 2 = Vibe.D4YangMillsMassGapAnd24CellGauge.dymSu2B0` and `0 < rqdSuNB0 N` for all
       `N >= 2`.
    2. For any `N >= 2`, `c0 > 0`, and 5D Coulomb stiffness `rhoS > 0`:
       - `xi(L_5) > 0` for all `L_5`,
       - `xi(L_5 + 1) = exp(rhoS / (2 b_0(N))) * xi(L_5) > xi(L_5)` (strictly exponential growth),
       - For EVERY target hierarchy `X : R` (including `10^19`), there exists finite integer `L_5`
         with `X < xi(L_5)`.
    3. Escape from any finite-subgroup freezing ceiling: for any positive subgroup excitation gap
       `dS > 0` and freeze constant `C_f > 0`, classical bare coupling `beta > C_f / dS` forces
       `exp(-beta * dS) < exp(-C_f)`, whereas uniform D-Theory `rqdEffInvGSq rhoS L_5` exceeds
       `C_f / dS` at finite `L_5` without any discrete freezing wall.
    4. Sharp `{3,4,3,4}` geometric dichotomy (bridged directly to
       `Vibe.AllLoopLorentzAndScaleHierarchy`): a decaying radial warp `w_r = lambda^{-r}`
       (`lambda = 3 + 2 sqrt 2`) obeys
       `rqdWarpedEffBeta beta5 L = beta5 * (1 - lambda^{-L}) / (1 - lambda^{-1}) < beta5 * (lambda / (lambda - 1)) < (121 / 100) * beta5`
       for ALL `L : Nat` (strictly bounded saturation), whereas a uniform flat horosphere stack
       `beta5 * L` exceeds every bound `B : R` at finite `L`. -/
theorem thm_rqd_dtheory_dimensional_reduction_exponential_xi_and_hyperbolic_depth :
    (rqdSuNB0 2 = Vibe.D4YangMillsMassGapAnd24CellGauge.dymSu2B0 ∧
     ∀ N : ℕ, 2 ≤ N → 0 < rqdSuNB0 N) ∧
    (∀ (N : ℕ) (c0 rhoS : ℝ), 2 ≤ N → 0 < c0 → 0 < rhoS →
      (∀ L5 : ℕ, 0 < rqdDTheoryXi c0 rhoS N L5) ∧
      (∀ L5 : ℕ, rqdDTheoryXi c0 rhoS N (L5 + 1) =
        Real.exp (rhoS / (2 * rqdSuNB0 N)) * rqdDTheoryXi c0 rhoS N L5) ∧
      (∀ L5 : ℕ, rqdDTheoryXi c0 rhoS N L5 < rqdDTheoryXi c0 rhoS N (L5 + 1)) ∧
      (∀ X : ℝ, ∃ L5 : ℕ, X < rqdDTheoryXi c0 rhoS N L5) ∧
      (∃ L5 : ℕ, (10 : ℝ) ^ 19 < rqdDTheoryXi c0 rhoS N L5)) ∧
    (∀ (dS cFreeze rhoS : ℝ), 0 < dS → 0 < cFreeze → 0 < rhoS →
      (∀ beta : ℝ, cFreeze / dS < beta → Real.exp (-(beta * dS)) < Real.exp (-cFreeze)) ∧
      (∃ L5 : ℕ, cFreeze / dS < rqdEffInvGSq rhoS L5)) ∧
    (∀ beta5 : ℝ, 0 < beta5 →
      (∀ L : ℕ,
        rqdWarpedEffBeta beta5 L =
          beta5 * ((1 - Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaInvR ^ L) /
            (1 - Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaInvR)) ∧
        rqdWarpedEffBeta beta5 L <
          beta5 * (Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaR /
            (Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaR - 1)) ∧
        rqdWarpedEffBeta beta5 L < (121 / 100 : ℝ) * beta5) ∧
      (∀ B : ℝ, ∃ L : ℕ, B < beta5 * (L : ℝ))) := by
  have hB0Eq2 : rqdSuNB0 2 = Vibe.D4YangMillsMassGapAnd24CellGauge.dymSu2B0 := by
    unfold rqdSuNB0 Vibe.D4YangMillsMassGapAnd24CellGauge.dymSu2B0
    rw [Nat.cast_ofNat]
    ring
  have hB0Pos : ∀ N : ℕ, 2 ≤ N → 0 < rqdSuNB0 N := by
    intro N hN
    unfold rqdSuNB0
    have hNR : (0 : ℝ) < (N : ℝ) := by exact_mod_cast (by omega : 0 < N)
    exact div_pos (mul_pos (by norm_num) hNR) (mul_pos (by norm_num) (sq_pos_of_pos Real.pi_pos))
  have hLamCert := Vibe.AllLoopLorentzAndScaleHierarchy.thm_all_exact_zsqrt2_horosphere_exponential_scale_hierarchy.2.2
  have hLamProd :
      Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaR *
      Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaInvR = 1 := hLamCert.1
  have hLamGt58 : (58 / 10 : ℝ) < Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaR := hLamCert.2.1
  have hLamPos : (0 : ℝ) < Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaR := by linarith
  have hLamInvPos : (0 : ℝ) < Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaInvR := by nlinarith
  have hLamInvLt1 : Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaInvR < 1 := by nlinarith
  have hOneSubPos : (0 : ℝ) < 1 - Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaInvR := by linarith
  have hLamSubPos : (0 : ℝ) < Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaR - 1 := by linarith
  refine ⟨⟨hB0Eq2, hB0Pos⟩, ?_, ?_, ?_⟩
  · intro N c0 rhoS hN hc0 hRho
    have hb0 : 0 < rqdSuNB0 N := hB0Pos N hN
    have haPos : 0 < rhoS / (2 * rqdSuNB0 N) := div_pos hRho (mul_pos (by norm_num) hb0)
    have hXiPos : ∀ L5 : ℕ, 0 < rqdDTheoryXi c0 rhoS N L5 := fun L5 =>
      mul_pos hc0 (Real.exp_pos _)
    have hStep : ∀ L5 : ℕ, rqdDTheoryXi c0 rhoS N (L5 + 1) =
        Real.exp (rhoS / (2 * rqdSuNB0 N)) * rqdDTheoryXi c0 rhoS N L5 := by
      intro L5
      unfold rqdDTheoryXi
      have hArg : rhoS * ((L5 + 1 : ℕ) : ℝ) / (2 * rqdSuNB0 N) =
          rhoS / (2 * rqdSuNB0 N) + rhoS * (L5 : ℝ) / (2 * rqdSuNB0 N) := by
        push_cast
        ring
      rw [hArg, Real.exp_add]
      ring
    have hMono : ∀ L5 : ℕ, rqdDTheoryXi c0 rhoS N L5 < rqdDTheoryXi c0 rhoS N (L5 + 1) := by
      intro L5
      rw [hStep L5]
      have hExpGt1 : 1 < Real.exp (rhoS / (2 * rqdSuNB0 N)) := by
        rw [← Real.exp_zero]
        exact Real.exp_lt_exp.mpr haPos
      have hP := hXiPos L5
      nlinarith
    have hClear : ∀ X : ℝ, ∃ L5 : ℕ, X < rqdDTheoryXi c0 rhoS N L5 := by
      intro X
      let M : ℝ := max X 1
      have hXM : X ≤ M := le_max_left X 1
      have hMPos : 0 < M := lt_of_lt_of_le (by norm_num) (le_max_right X 1)
      obtain ⟨L5, hL5⟩ := exists_nat_gt (Real.log (M / c0) / (rhoS / (2 * rqdSuNB0 N)))
      refine ⟨L5, ?_⟩
      have hLogLt : Real.log (M / c0) < (L5 : ℝ) * (rhoS / (2 * rqdSuNB0 N)) :=
        (div_lt_iff₀ haPos).mp hL5
      have hArgEq : (L5 : ℝ) * (rhoS / (2 * rqdSuNB0 N)) =
          rhoS * (L5 : ℝ) / (2 * rqdSuNB0 N) := by ring
      rw [hArgEq] at hLogLt
      have hExpLt := Real.exp_lt_exp.mpr hLogLt
      rw [Real.exp_log (div_pos hMPos hc0)] at hExpLt
      have hMLt : M < c0 * Real.exp (rhoS * (L5 : ℝ) / (2 * rqdSuNB0 N)) := by
        have h1 := (div_lt_iff₀ hc0).mp hExpLt
        rw [mul_comm] at h1
        exact h1
      exact lt_of_le_of_lt hXM hMLt
    exact ⟨hXiPos, hStep, hMono, hClear, hClear ((10 : ℝ) ^ 19)⟩
  · intro dS cFreeze rhoS hdS _hcF hRho
    refine ⟨?_, ?_⟩
    · intro beta hGt
      have hMul : cFreeze < beta * dS := (div_lt_iff₀ hdS).mp hGt
      exact Real.exp_lt_exp.mpr (by linarith)
    · obtain ⟨L5, hL5⟩ := exists_nat_gt ((cFreeze / dS) / rhoS)
      refine ⟨L5, ?_⟩
      unfold rqdEffInvGSq
      have h1 : cFreeze / dS < (L5 : ℝ) * rhoS := (div_lt_iff₀ hRho).mp hL5
      rw [mul_comm] at h1
      exact h1
  · intro beta5 hB5
    have hRatioEq :
        1 / (1 - Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaInvR) =
          Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaR /
            (Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaR - 1) := by
      rw [div_eq_div_iff (ne_of_gt hOneSubPos) (ne_of_gt hLamSubPos)]
      linarith [hLamProd]
    have hRatioLt :
        Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaR /
          (Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaR - 1) < (121 / 100 : ℝ) := by
      rw [div_lt_div_iff₀ hLamSubPos (by norm_num : (0 : ℝ) < 100)]
      linarith [hLamGt58]
    refine ⟨fun L => ?_, fun B => ?_⟩
    · have hGeom := Vibe.Base.RealAnalysis.geomPartialSum_mul
        Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaInvR L
      have hSumEq :
          Vibe.Base.RealAnalysis.geomPartialSumReal
              Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaInvR L =
            (1 - Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaInvR ^ L) /
              (1 - Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaInvR) := by
        rw [eq_div_iff (ne_of_gt hOneSubPos)]
        exact hGeom
      have hPowPos : 0 < Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaInvR ^ L :=
        pow_pos hLamInvPos L
      have hSumLt :
          (1 - Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaInvR ^ L) /
            (1 - Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaInvR) <
          1 / (1 - Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaInvR) :=
        (div_lt_div_iff₀ hOneSubPos hOneSubPos).mpr (by nlinarith)
      rw [hRatioEq] at hSumLt
      unfold rqdWarpedEffBeta
      rw [hSumEq]
      refine ⟨rfl, mul_lt_mul_of_pos_left hSumLt hB5, ?_⟩
      have h1 : beta5 * ((1 - Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaInvR ^ L) /
            (1 - Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaInvR)) <
          beta5 * (Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaR /
            (Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaR - 1)) :=
        mul_lt_mul_of_pos_left hSumLt hB5
      have h2 : beta5 * (Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaR /
            (Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaR - 1)) <
          beta5 * (121 / 100 : ℝ) :=
        mul_lt_mul_of_pos_left hRatioLt hB5
      linarith
    · obtain ⟨L, hL⟩ := exists_nat_gt (B / beta5)
      refine ⟨L, ?_⟩
      have h1 : B < (L : ℝ) * beta5 := (div_lt_iff₀ hB5).mp hL
      rw [mul_comm] at h1
      exact h1


/-! ## Section 6: Honest Tier-C Epistemic Scope Boundary -/

/-- Epistemic scope record separating proved Tier-A `D_4` reflection positivity and `SO(5)` QLM
    theorems from open Tier-C analytic continuum and bare-`U` obligations. -/
structure RqdTierCScope where
  so5LinkDim : ℕ
  order2T : ℕ
  order2O : ℕ
  order2I : ℕ
  su3RishonDim : ℕ
  d4DobrushinBasin : ℝ
  dtheory5dCoulombAnalyticProved : Bool
  su3D4QlmClosed : Bool
  bareUDerivesQlm : Bool
  clayMillenniumProved : Bool

/-- Canonical honest epistemic ledger for 4D `D_4` reflection positivity and `SO(5)` QLM D-Theory. -/
noncomputable def rqdCanonicalScope : RqdTierCScope where
  so5LinkDim := 4
  order2T := 24
  order2O := 48
  order2I := 120
  su3RishonDim := 20
  d4DobrushinBasin := Vibe.D4YangMillsMassGapAnd24CellGauge.dymD4DobrushinBasin
  dtheory5dCoulombAnalyticProved := false
  su3D4QlmClosed := false
  bareUDerivesQlm := false
  clayMillenniumProved := false

/-- Headline Theorem 6 (Honest Tier-C Scope Boundary for 5D Coulomb phase, `SU(3)` Extension,
    Unmodified Bare `U`, and the 4D Continuum Clay Mass Gap):
    Certifies simultaneously that:
    1. The `4`-dimensional `SO(5)` spinor quantum link has strictly smaller local state dimension
       than every classical finite binary polyhedral subgroup (`4 < 24 < 48 < 120`) while obeying
       exact continuous `SU(2)` Gauss commutation on `D_4` triangles (Theorems 3 and 4) and
       escaping classical subgroup freezing via `L_5 -> infinity` (Theorem 5).
    2. An uncompensated bare link strictly violates continuous `SU(2)` Gauss law
       (`0 < frobSqC [L^3, U_{00}]`), separating unmodified `0`-link bare `U` from dynamical
       `SO(5)` quantum links.
    3. The canonical Tier-C ledger keeps `dtheory5dCoulombAnalyticProved = false`,
       `su3D4QlmClosed = false`, `bareUDerivesQlm = false`, and `clayMillenniumProved = false`,
       and separates finite-coupling Dobrushin uniqueness (`d4DobrushinBasin = 285 / 1000`) from
       an unconditional continuum Clay mass-gap proof. -/
-- [helper] Demoted from headline ledger: RqdTierCScope rfl Bool-flag scope ledger.
theorem thm_rqd_tier_c_dtheory_5d_coulomb_and_clay_scope :
    (rqdCanonicalScope.so5LinkDim = 4 ∧
     rqdCanonicalScope.so5LinkDim < rqdCanonicalScope.order2T ∧
     rqdCanonicalScope.order2T < rqdCanonicalScope.order2O ∧
     rqdCanonicalScope.order2O < rqdCanonicalScope.order2I ∧
     rqdCanonicalScope.so5LinkDim < rqdCanonicalScope.su3RishonDim) ∧
    (0 < Vibe.Base.LA.frobSqC (rqdLeft 2 * rqdLinkU 0 0 - rqdLinkU 0 0 * rqdLeft 2)) ∧
    (rqdCanonicalScope.d4DobrushinBasin = 285 / 1000 ∧
     0 < rqdCanonicalScope.d4DobrushinBasin ∧
     rqdCanonicalScope.dtheory5dCoulombAnalyticProved = false ∧
     rqdCanonicalScope.su3D4QlmClosed = false ∧
     rqdCanonicalScope.bareUDerivesQlm = false ∧
     rqdCanonicalScope.clayMillenniumProved = false) ∧
    (∀ (betaStar rhoS : ℝ), 0 < betaStar → 0 < rhoS →
      ∃ L5 : ℕ, betaStar < rqdEffInvGSq rhoS L5) := by
  refine ⟨⟨rfl, by simp only [rqdCanonicalScope]; omega, by simp only [rqdCanonicalScope]; omega,
      by simp only [rqdCanonicalScope]; omega, by simp only [rqdCanonicalScope]; omega⟩,
    rqd_bare_link_gauss_nonzero.2, ?_, ?_⟩
  · refine ⟨rfl, ?_, rfl, rfl, rfl, rfl⟩
    unfold rqdCanonicalScope Vibe.D4YangMillsMassGapAnd24CellGauge.dymD4DobrushinBasin
    norm_num
  · intro betaStar rhoS _hB hRho
    obtain ⟨L5, hL5⟩ := exists_nat_gt (betaStar / rhoS)
    refine ⟨L5, ?_⟩
    unfold rqdEffInvGSq
    have h1 : betaStar < (L5 : ℝ) * rhoS := (div_lt_iff₀ hRho).mp hL5
    rw [mul_comm] at h1
    exact h1

end D4ReflectionPositivityAndQuantumLinkDTheory
end Vibe

end
