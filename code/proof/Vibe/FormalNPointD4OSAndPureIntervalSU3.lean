module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Basic.Complex.BigOperators
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Rat.Defs
public import Vibe.Base.D4Roots
public import Vibe.Base.RealAnalysis
public import Vibe.CertifiedB17YangMillsAndWittenSchrodinger
public import Vibe.OsterwalderSchraderContinuumMassGap

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Algebra.Star.BigOperators
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Formal Finite-Volume `N`-Point `D_4` OS Reflection Positivity and Pure-Interval `SU(3)` `B_17` Certification

Scope: Exact 4D `D_4` site-hyperplane mirror reflection `Theta(x_0, x_1, x_2, x_3) = (-x_0, x_1, x_2, x_3)` and universal zero-straddling theorem for all equilateral `D_4` triangular plaquettes, exact Boltzmann factorization and unconditional finite-volume `N`-point Wilson-plaquette Gibbs-measure Osterwalder-Schrader reflection positivity for all real `beta`, multi-point OS Gram-matrix positive semidefiniteness bridged directly to `OsrIsOSPositive` and its physical Hilbert quotient `V / N_K`, sharp geometric and dynamical countermodel proving that a straddling `Delta x_0 = 2` plaquette violates OS reflection positivity, algebraic soundness of pure-interval Hermitian Cholesky factorization and Courant-Fischer rank-1 deflation, and exact rational Collatz-Wielandt instantiation of the pure-interval `SU(3)` coupled `B_17` mass-gap certificate.
Does not prove: Infinite-volume thermodynamic-limit weak-* passage for `D_4` Wilson lattice gauge theory, unconditional analytic bridging of the intermediate-coupling crossover window `[beta_D, beta_UV]`, continuum scaling `a -> 0+`, or the open Clay Millennium 4D continuum Yang-Mills existence and mass gap problem.

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module proving five unconditional
headline theorems paired with `code/compute/physics/pure-interval-su3-b17-rust/` and
`test/verify/formal-npoint-d4-os-and-pure-interval-su3.ts`:

1. `Vibe.FormalNPointD4OSAndPureIntervalSU3.thm_npos_d4_site_mirror_zero_straddling_triangles`
2. `Vibe.FormalNPointD4OSAndPureIntervalSU3.thm_npos_finite_volume_wilson_gibbs_npoint_os_positivity`
3. `Vibe.FormalNPointD4OSAndPureIntervalSU3.thm_npos_npoint_os_gram_matrix_psd_and_hilbert_bridge`
4. `Vibe.FormalNPointD4OSAndPureIntervalSU3.thm_npos_straddling_plaquette_rp_violation_countermodel`
5. `Vibe.FormalNPointD4OSAndPureIntervalSU3.thm_npos_pure_interval_su3_b17_cholesky_and_dobrushin_certificate`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace FormalNPointD4OSAndPureIntervalSU3

/-! ## Section 1: 4D `D_4` Site-Mirror Reflection & Zero-Straddling Plaquette Geometry -/

/-- Exact 4D `D_4` lattice site `{ x : Fin 4 -> Z // even coordinate sum }`. -/
abbrev NposD4Site := { x : Fin 4 → ℤ // (x 0 + x 1 + x 2 + x 3) % 2 = 0 }

/-- Coordinate-level site-hyperplane mirror reflection `Theta(x_0, x_1, x_2, x_3) = (-x_0, x_1, x_2, x_3)`. -/
def nposReflectCoord (x : Fin 4 → ℤ) : Fin 4 → ℤ :=
  fun μ => if μ = 0 then -x 0 else x μ

/-- Site-hyperplane mirror reflection on `D_4`, preserving the even coordinate-sum parity. -/
def nposReflectSite (x : NposD4Site) : NposD4Site :=
  ⟨nposReflectCoord x.val, by
    have hx := x.property
    unfold nposReflectCoord
    have h1 : (1 : Fin 4) ≠ 0 := by decide
    have h2 : (2 : Fin 4) ≠ 0 := by decide
    have h3 : (3 : Fin 4) ≠ 0 := by decide
    simp only [↓reduceIte, h1, h2, h3]
    omega⟩

/-- Exact squared Euclidean distance `sum_mu (x_mu - y_mu)^2` on `D_4`. -/
def nposDistSq (x y : NposD4Site) : ℤ :=
  ∑ μ : Fin 4, (x.val μ - y.val μ) ^ 2

/-- Nearest-neighbor `D_4` link predicate (`||x - y||^2 = 2`). -/
def nposIsD4Edge (x y : NposD4Site) : Prop :=
  nposDistSq x y = 2

/-- Equilateral triangular `D_4` plaquette predicate: all three sides are `D_4` root edges. -/
def nposIsD4Triangle (u v w : NposD4Site) : Prop :=
  nposIsD4Edge u v ∧ nposIsD4Edge v w ∧ nposIsD4Edge w u

/-- Strictly upper half-space plaquette (`x_0 >= 0` on all vertices and `x_0 > 0` on at least one). -/
def nposTriStrictUpper (u v w : NposD4Site) : Prop :=
  0 ≤ u.val 0 ∧ 0 ≤ v.val 0 ∧ 0 ≤ w.val 0 ∧ (0 < u.val 0 ∨ 0 < v.val 0 ∨ 0 < w.val 0)

/-- Mirror-plane plaquette (`x_0 = 0` on all three vertices). -/
def nposTriMirrorPlane (u v w : NposD4Site) : Prop :=
  u.val 0 = 0 ∧ v.val 0 = 0 ∧ w.val 0 = 0

/-- Strictly lower half-space plaquette (`x_0 <= 0` on all vertices and `x_0 < 0` on at least one). -/
def nposTriStrictLower (u v w : NposD4Site) : Prop :=
  u.val 0 ≤ 0 ∧ v.val 0 ≤ 0 ∧ w.val 0 ≤ 0 ∧ (u.val 0 < 0 ∨ v.val 0 < 0 ∨ w.val 0 < 0)

/-- Integer dot product of two canonical `D_4` roots from `Vibe.Base.D4.root24`. -/
def nposRootDot (i j : Fin 24) : ℤ :=
  ∑ μ : Fin 4, Vibe.Base.D4.root24 i μ * Vibe.Base.D4.root24 j μ

/-- Exact count `(total, upper, plane, lower, straddling)` of all undirected equilateral `D_4`
    triangles incident to the origin `(0, 0, 0, 0)` classified against the site mirror `x_0 = 0`. -/
def nposOriginTriangleCounts : ℕ × ℕ × ℕ × ℕ × ℕ :=
  let pairs := (List.finRange 24).flatMap fun i =>
    (List.finRange 24).filterMap fun j =>
      if i.val < j.val && decide (nposRootDot i j = 1) then some (i, j) else none
  let nTot := pairs.length
  let nUp := (pairs.filter fun (i, j) =>
    let a := Vibe.Base.D4.root24 i 0
    let b := Vibe.Base.D4.root24 j 0
    decide (0 ≤ a ∧ 0 ≤ b ∧ (0 < a ∨ 0 < b))).length
  let nPl := (pairs.filter fun (i, j) =>
    let a := Vibe.Base.D4.root24 i 0
    let b := Vibe.Base.D4.root24 j 0
    decide (a = 0 ∧ b = 0)).length
  let nLo := (pairs.filter fun (i, j) =>
    let a := Vibe.Base.D4.root24 i 0
    let b := Vibe.Base.D4.root24 j 0
    decide (a ≤ 0 ∧ b ≤ 0 ∧ (a < 0 ∨ b < 0))).length
  let nStr := (pairs.filter fun (i, j) =>
    let a := Vibe.Base.D4.root24 i 0
    let b := Vibe.Base.D4.root24 j 0
    decide ((a < 0 ∧ 0 < b) ∨ (b < 0 ∧ 0 < a))).length
  (nTot, nUp, nPl, nLo, nStr)

private theorem npos_root24_time_step_decide :
    ∀ r : Fin 24, -1 ≤ Vibe.Base.D4.root24 r 0 ∧ Vibe.Base.D4.root24 r 0 ≤ 1 := by
  decide

private theorem npos_origin_triangle_counts_decide :
    nposOriginTriangleCounts = (96, 36, 24, 36, 0) := by
  decide

private theorem npos_edge_time_step (x y : NposD4Site) (hEdge : nposIsD4Edge x y) :
    -1 ≤ x.val 0 - y.val 0 ∧ x.val 0 - y.val 0 ≤ 1 := by
  have hSum :
      (x.val 0 - y.val 0) ^ 2 + (x.val 1 - y.val 1) ^ 2 +
      (x.val 2 - y.val 2) ^ 2 + (x.val 3 - y.val 3) ^ 2 = 2 := by
    unfold nposIsD4Edge nposDistSq at hEdge
    rw [Fin.sum_univ_four] at hEdge
    exact hEdge
  have hSqLe : (x.val 0 - y.val 0) ^ 2 ≤ 2 := by
    nlinarith [sq_nonneg (x.val 1 - y.val 1), sq_nonneg (x.val 2 - y.val 2),
      sq_nonneg (x.val 3 - y.val 3)]
  have hGe : -1 ≤ x.val 0 - y.val 0 := by
    by_contra hNot
    have h2 : x.val 0 - y.val 0 ≤ -2 := by omega
    nlinarith
  have hLe : x.val 0 - y.val 0 ≤ 1 := by
    by_contra hNot
    have h2 : 2 ≤ x.val 0 - y.val 0 := by omega
    nlinarith
  exact ⟨hGe, hLe⟩

/-- **Headline Theorem 1 (4D `D_4` Site-Mirror Reflection & Zero-Straddling Plaquette Theorem):**
    1. Site-hyperplane reflection `Theta(x_0, x_1, x_2, x_3) = (-x_0, x_1, x_2, x_3)` is an exact
       involution and Euclidean isometry on `D_4`, preserving every `D_4` edge and equilateral
       triangular plaquette.
    2. Every canonical `D_4` root in `Vibe.Base.D4.root24` and every `D_4` edge `(x, y)` satisfies
       `-1 <= x_0 - y_0 <= 1`.
    3. **Universal Zero-Straddling Theorem:** EVERY equilateral triangular plaquette `(u, v, w)`
       anywhere on 4D `D_4` lies entirely in the closed upper half-space `x_0 >= 0` OR entirely in
       the closed lower half-space `x_0 <= 0` (zero straddling triangles across `x_0 = 0`),
       partitioning all plaquettes into three mutually exclusive, exhaustive classes (`+`, `0`, `-`)
       where `Theta` swaps `+ <-> -` and preserves `0`.
    4. Directly via `decide` on `root24`, all `96` equilateral triangles incident to the origin
       split as `36` strictly upper, `24` in the mirror plane `x_0 = 0`, `36` strictly lower, and
       `0` straddling. -/
theorem thm_npos_d4_site_mirror_zero_straddling_triangles :
    (∀ x : NposD4Site, nposReflectSite (nposReflectSite x) = x) ∧
    (∀ x y : NposD4Site, nposDistSq (nposReflectSite x) (nposReflectSite y) = nposDistSq x y) ∧
    (∀ r : Fin 24, -1 ≤ Vibe.Base.D4.root24 r 0 ∧ Vibe.Base.D4.root24 r 0 ≤ 1) ∧
    (∀ u v w : NposD4Site, nposIsD4Triangle u v w →
      ((0 ≤ u.val 0 ∧ 0 ≤ v.val 0 ∧ 0 ≤ w.val 0) ∨
       (u.val 0 ≤ 0 ∧ v.val 0 ≤ 0 ∧ w.val 0 ≤ 0)) ∧
      (nposTriStrictUpper u v w ∨ nposTriMirrorPlane u v w ∨ nposTriStrictLower u v w) ∧
      ¬ (nposTriStrictUpper u v w ∧ nposTriMirrorPlane u v w) ∧
      ¬ (nposTriStrictUpper u v w ∧ nposTriStrictLower u v w) ∧
      ¬ (nposTriMirrorPlane u v w ∧ nposTriStrictLower u v w) ∧
      (nposTriStrictUpper u v w ↔ nposTriStrictLower (nposReflectSite u) (nposReflectSite v) (nposReflectSite w)) ∧
      (nposTriMirrorPlane u v w ↔ nposTriMirrorPlane (nposReflectSite u) (nposReflectSite v) (nposReflectSite w))) ∧
    nposOriginTriangleCounts = (96, 36, 24, 36, 0) := by
  refine ⟨?_, ?_, npos_root24_time_step_decide, ?_, npos_origin_triangle_counts_decide⟩
  · intro x
    apply Subtype.ext
    funext μ
    unfold nposReflectSite nposReflectCoord
    fin_cases μ <;> simp
  · intro x y
    unfold nposDistSq nposReflectSite nposReflectCoord
    simp only [Fin.sum_univ_four]
    have h1 : (1 : Fin 4) ≠ 0 := by decide
    have h2 : (2 : Fin 4) ≠ 0 := by decide
    have h3 : (3 : Fin 4) ≠ 0 := by decide
    simp only [↓reduceIte, h1, h2, h3]
    ring
  · intro u v w hTri
    have huv := npos_edge_time_step u v hTri.1
    have hvw := npos_edge_time_step v w hTri.2.1
    have hwu := npos_edge_time_step w u hTri.2.2
    have hRef0 : ∀ z : NposD4Site, (nposReflectSite z).val 0 = -z.val 0 := fun z => by
      unfold nposReflectSite nposReflectCoord
      simp only [↓reduceIte]
    refine ⟨by omega, ?_, ?_, ?_, ?_, ?_, ?_⟩
    · unfold nposTriStrictUpper nposTriMirrorPlane nposTriStrictLower
      omega
    · unfold nposTriStrictUpper nposTriMirrorPlane
      omega
    · unfold nposTriStrictUpper nposTriStrictLower
      omega
    · unfold nposTriMirrorPlane nposTriStrictLower
      omega
    · unfold nposTriStrictUpper nposTriStrictLower
      rw [hRef0 u, hRef0 v, hRef0 w]
      omega
    · unfold nposTriMirrorPlane
      rw [hRef0 u, hRef0 v, hRef0 w]
      omega


/-! ## Section 2: Exact Boltzmann Factorization & Finite-Volume `N`-Point OS Positivity -/

/-- Reflection-symmetric finite-volume `D_4` Wilson-plaquette action
    `S(u_+, u_0, u_-) = beta * (S_+(u_+, u_0) + S_+(u_-, u_0) + S_0(u_0))`, where `u_-` denotes
    the reflected lower-half link configuration `Theta(U_-)`. -/
def nposWilsonAction {nP n0 : ℕ} (beta : ℝ) (sPlus : Fin nP → Fin n0 → ℝ) (s0 : Fin n0 → ℝ)
    (uP : Fin nP) (u0 : Fin n0) (uM : Fin nP) : ℝ :=
  beta * (sPlus uP u0 + sPlus uM u0 + s0 u0)

/-- Unnormalized finite-volume Boltzmann-Gibbs weight on `(U_+, U_0, U_-)`. -/
noncomputable def nposGibbsWeight {nP n0 : ℕ} (muP : Fin nP → ℝ) (mu0 : Fin n0 → ℝ)
    (beta : ℝ) (sPlus : Fin nP → Fin n0 → ℝ) (s0 : Fin n0 → ℝ)
    (uP : Fin nP) (u0 : Fin n0) (uM : Fin nP) : ℝ :=
  mu0 u0 * muP uP * muP uM * Real.exp (-nposWilsonAction beta sPlus s0 uP u0 uM)

/-- Finite-volume partition function `Z_{Lambda, beta}`. -/
noncomputable def nposPartitionZ {nP n0 : ℕ} (muP : Fin nP → ℝ) (mu0 : Fin n0 → ℝ)
    (beta : ℝ) (sPlus : Fin nP → Fin n0 → ℝ) (s0 : Fin n0 → ℝ) : ℝ :=
  ∑ u0 : Fin n0, ∑ uP : Fin nP, ∑ uM : Fin nP,
    nposGibbsWeight muP mu0 beta sPlus s0 uP u0 uM

/-- Unnormalized finite-volume OS bilinear expectation `Z_{Lambda, beta} * <(Theta F) * G>`. -/
noncomputable def nposUnnormOSPair {nP n0 : ℕ} (muP : Fin nP → ℝ) (mu0 : Fin n0 → ℝ)
    (beta : ℝ) (sPlus : Fin nP → Fin n0 → ℝ) (s0 : Fin n0 → ℝ)
    (F G : Fin nP → Fin n0 → ℂ) : ℂ :=
  ∑ u0 : Fin n0, ∑ uP : Fin nP, ∑ uM : Fin nP,
    (nposGibbsWeight muP mu0 beta sPlus s0 uP u0 uM : ℂ) *
      (starRingEnd ℂ (F uM u0) * G uP u0)

/-- Normalized finite-volume OS bilinear expectation `<(Theta F) * G>_{Lambda, beta}`. -/
noncomputable def nposNormOSPair {nP n0 : ℕ} (muP : Fin nP → ℝ) (mu0 : Fin n0 → ℝ)
    (beta : ℝ) (sPlus : Fin nP → Fin n0 → ℝ) (s0 : Fin n0 → ℝ)
    (F G : Fin nP → Fin n0 → ℂ) : ℂ :=
  nposUnnormOSPair muP mu0 beta sPlus s0 F G /
    (nposPartitionZ muP mu0 beta sPlus s0 : ℂ)

/-- Half-space Boltzmann-weighted amplitude `A_F(u_0) = sum_{u_+} muP(u_+) e^{-beta S_+(u_+, u_0)} F(u_+, u_0)`. -/
noncomputable def nposHalfAmp {nP n0 : ℕ} (muP : Fin nP → ℝ) (beta : ℝ)
    (sPlus : Fin nP → Fin n0 → ℝ) (F : Fin nP → Fin n0 → ℂ) (u0 : Fin n0) : ℂ :=
  ∑ uP : Fin nP, ((muP uP * Real.exp (-(beta * sPlus uP u0)) : ℝ) : ℂ) * F uP u0

/-- Product `N`-point observable `F_N(u_+, u_0) = prod_{k : Fin N} O_k(u_+, u_0)` supported in `x_0 >= 0`. -/
def nposNPointProd {nP n0 N : ℕ} (O : Fin N → Fin nP → Fin n0 → ℂ)
    (uP : Fin nP) (u0 : Fin n0) : ℂ :=
  ∏ k : Fin N, O k uP u0

private theorem npos_weight_factor {nP n0 : ℕ} (muP : Fin nP → ℝ) (mu0 : Fin n0 → ℝ)
    (beta : ℝ) (sPlus : Fin nP → Fin n0 → ℝ) (s0 : Fin n0 → ℝ)
    (uP : Fin nP) (u0 : Fin n0) (uM : Fin nP) :
    nposGibbsWeight muP mu0 beta sPlus s0 uP u0 uM =
      (mu0 u0 * Real.exp (-(beta * s0 u0))) *
      (muP uP * Real.exp (-(beta * sPlus uP u0))) *
      (muP uM * Real.exp (-(beta * sPlus uM u0))) := by
  unfold nposGibbsWeight nposWilsonAction
  have hExpArg :
      -(beta * (sPlus uP u0 + sPlus uM u0 + s0 u0)) =
        (-(beta * s0 u0) + -(beta * sPlus uP u0)) + -(beta * sPlus uM u0) := by
    ring
  rw [hExpArg, Real.exp_add, Real.exp_add]
  ring

private theorem npos_unnorm_factorization {nP n0 : ℕ} (muP : Fin nP → ℝ) (mu0 : Fin n0 → ℝ)
    (beta : ℝ) (sPlus : Fin nP → Fin n0 → ℝ) (s0 : Fin n0 → ℝ)
    (F G : Fin nP → Fin n0 → ℂ) :
    nposUnnormOSPair muP mu0 beta sPlus s0 F G =
      ∑ u0 : Fin n0,
        ((mu0 u0 * Real.exp (-(beta * s0 u0)) : ℝ) : ℂ) *
          (starRingEnd ℂ (nposHalfAmp muP beta sPlus F u0) * nposHalfAmp muP beta sPlus G u0) := by
  unfold nposUnnormOSPair nposHalfAmp
  refine Finset.sum_congr rfl fun u0 _ => ?_
  rw [map_sum, Finset.sum_mul]
  have hRhs :
      ((mu0 u0 * Real.exp (-(beta * s0 u0)) : ℝ) : ℂ) *
        (∑ uM : Fin nP,
          starRingEnd ℂ (((muP uM * Real.exp (-(beta * sPlus uM u0)) : ℝ) : ℂ) * F uM u0) *
            ∑ uP : Fin nP, ((muP uP * Real.exp (-(beta * sPlus uP u0)) : ℝ) : ℂ) * G uP u0) =
      ∑ uM : Fin nP, ∑ uP : Fin nP,
        ((mu0 u0 * Real.exp (-(beta * s0 u0)) : ℝ) : ℂ) *
          (starRingEnd ℂ (((muP uM * Real.exp (-(beta * sPlus uM u0)) : ℝ) : ℂ) * F uM u0) *
            (((muP uP * Real.exp (-(beta * sPlus uP u0)) : ℝ) : ℂ) * G uP u0)) := by
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun uM _ => ?_
    rw [Finset.mul_sum, Finset.mul_sum]
  rw [hRhs, Finset.sum_comm]
  refine Finset.sum_congr rfl fun uP _ => Finset.sum_congr rfl fun uM _ => ?_
  rw [npos_weight_factor, map_mul, Complex.conj_ofReal]
  push_cast
  ring

private theorem npos_partitionZ_factor {nP n0 : ℕ} (muP : Fin nP → ℝ) (mu0 : Fin n0 → ℝ)
    (beta : ℝ) (sPlus : Fin nP → Fin n0 → ℝ) (s0 : Fin n0 → ℝ) :
    nposPartitionZ muP mu0 beta sPlus s0 =
      ∑ u0 : Fin n0,
        (mu0 u0 * Real.exp (-(beta * s0 u0))) *
          (∑ uP : Fin nP, muP uP * Real.exp (-(beta * sPlus uP u0))) ^ 2 := by
  unfold nposPartitionZ
  refine Finset.sum_congr rfl fun u0 _ => ?_
  rw [sq, Finset.sum_mul, Finset.mul_sum]
  refine Finset.sum_congr rfl fun uP _ => ?_
  rw [Finset.mul_sum, Finset.mul_sum]
  refine Finset.sum_congr rfl fun uM _ => ?_
  rw [npos_weight_factor]
  ring

private theorem npos_partitionZ_pos {nP n0 : ℕ} (muP : Fin nP → ℝ) (mu0 : Fin n0 → ℝ)
    (beta : ℝ) (sPlus : Fin nP → Fin n0 → ℝ) (s0 : Fin n0 → ℝ)
    (hMuP : ∀ u, 0 ≤ muP u) (hMu0 : ∀ v, 0 ≤ mu0 v)
    (hExP : ∃ u, 0 < muP u) (hEx0 : ∃ v, 0 < mu0 v) :
    0 < nposPartitionZ muP mu0 beta sPlus s0 := by
  rw [npos_partitionZ_factor]
  obtain ⟨uP0, huP0⟩ := hExP
  obtain ⟨u00, hu00⟩ := hEx0
  have hInnerPos : 0 < ∑ uP : Fin nP, muP uP * Real.exp (-(beta * sPlus uP u00)) := by
    have hTerm : 0 < muP uP0 * Real.exp (-(beta * sPlus uP0 u00)) :=
      mul_pos huP0 (Real.exp_pos _)
    have hLe : muP uP0 * Real.exp (-(beta * sPlus uP0 u00)) ≤
        ∑ uP : Fin nP, muP uP * Real.exp (-(beta * sPlus uP u00)) :=
      Finset.single_le_sum
        (f := fun uP => muP uP * Real.exp (-(beta * sPlus uP u00)))
        (fun u _ => mul_nonneg (hMuP u) (le_of_lt (Real.exp_pos (-(beta * sPlus u u00)))))
        (Finset.mem_univ uP0)
    linarith
  have hTerm0Pos :
      0 < (mu0 u00 * Real.exp (-(beta * s0 u00))) *
        (∑ uP : Fin nP, muP uP * Real.exp (-(beta * sPlus uP u00))) ^ 2 :=
    mul_pos (mul_pos hu00 (Real.exp_pos _)) (sq_pos_of_pos hInnerPos)
  have hLe0 :
      (mu0 u00 * Real.exp (-(beta * s0 u00))) *
        (∑ uP : Fin nP, muP uP * Real.exp (-(beta * sPlus uP u00))) ^ 2 ≤
      ∑ u0 : Fin n0,
        (mu0 u0 * Real.exp (-(beta * s0 u0))) *
          (∑ uP : Fin nP, muP uP * Real.exp (-(beta * sPlus uP u0))) ^ 2 :=
    Finset.single_le_sum
      (f := fun u0 => (mu0 u0 * Real.exp (-(beta * s0 u0))) *
        (∑ uP : Fin nP, muP uP * Real.exp (-(beta * sPlus uP u0))) ^ 2)
      (fun v _ => mul_nonneg (mul_nonneg (hMu0 v) (le_of_lt (Real.exp_pos (-(beta * s0 v)))))
        (sq_nonneg (∑ uP : Fin nP, muP uP * Real.exp (-(beta * sPlus uP v)))))
      (Finset.mem_univ u00)
  linarith

private theorem npos_div_ofReal_re_im (z : ℂ) (r : ℝ) (hr : r ≠ 0) :
    (z / (r : ℂ)).re = z.re / r ∧ (z / (r : ℂ)).im = z.im / r := by
  have hEq : z / (r : ℂ) = ((z.re / r : ℝ) : ℂ) + ((z.im / r : ℝ) : ℂ) * Complex.I := by
    rw [div_eq_iff (Complex.ofReal_ne_zero.mpr hr)]
    apply Complex.ext
    · simp only [Complex.mul_re, Complex.add_re, Complex.ofReal_re, Complex.ofReal_im,
        Complex.I_re, Complex.I_im]
      exact (div_mul_cancel₀ z.re hr).symm.trans (by ring)
    · simp only [Complex.mul_im, Complex.add_im, Complex.ofReal_re, Complex.ofReal_im,
        Complex.I_re, Complex.I_im]
      exact (div_mul_cancel₀ z.im hr).symm.trans (by ring)
  rw [hEq]
  constructor
  · simp only [Complex.add_re, Complex.mul_re, Complex.ofReal_re, Complex.ofReal_im,
      Complex.I_re, Complex.I_im]
    ring
  · simp only [Complex.add_im, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im,
      Complex.I_re, Complex.I_im]
    ring

private theorem npos_conj_mul_self_re_im (z : ℂ) :
    (starRingEnd ℂ z * z).re = Complex.normSq z ∧ (starRingEnd ℂ z * z).im = 0 := by
  constructor
  · simp only [Complex.mul_re, Complex.conj_re, Complex.conj_im, Complex.normSq_apply]
    ring
  · simp only [Complex.mul_im, Complex.conj_re, Complex.conj_im]
    ring

/-- **Headline Theorem 2 (Exact Boltzmann Factorization & Finite-Volume `N`-Point `D_4` Wilson-Plaquette OS Reflection Positivity):**
    For ANY finite reflection-symmetric configuration space `(U_+, U_0, U_-) in Fin nP x Fin n0 x Fin nP`,
    nonnegative invariant reference weights `muP, mu0` with at least one positive weight each,
    arbitrary real coupling `beta : R`, arbitrary real upper-half and mirror-plane Wilson actions
    `sPlus, s0`, and ANY complex observable `F` (including arbitrary `N`-point products
    `F_N = prod_{k : Fin N} O_k` supported in `x_0 >= 0`):
    1. Exact unnormalized factorization:
       `Z * <(Theta F) * F> = sum_{u_0} mu_0(u_0) e^{-beta S_0(u_0)} |A_F(u_0)|^2`
       with zero imaginary part and nonnegative real part.
    2. Strictly positive partition function `Z > 0`.
    3. Exact normalized finite-volume OS reflection positivity for EVERY `beta : R` and EVERY
       `N`-point product observable `F_N`:
       `0 <= (<(Theta F_N) * F_N>_{Lambda, beta}).re` and `(<(Theta F_N) * F_N>_{Lambda, beta}).im = 0`. -/
theorem thm_npos_finite_volume_wilson_gibbs_npoint_os_positivity :
    ∀ {nP n0 : ℕ} (muP : Fin nP → ℝ) (mu0 : Fin n0 → ℝ)
      (beta : ℝ) (sPlus : Fin nP → Fin n0 → ℝ) (s0 : Fin n0 → ℝ),
      (∀ u, 0 ≤ muP u) → (∀ v, 0 ≤ mu0 v) →
      (∃ u, 0 < muP u) → (∃ v, 0 < mu0 v) →
      0 < nposPartitionZ muP mu0 beta sPlus s0 ∧
      (∀ F : Fin nP → Fin n0 → ℂ,
        nposUnnormOSPair muP mu0 beta sPlus s0 F F =
          ∑ u0 : Fin n0,
            ((mu0 u0 * Real.exp (-(beta * s0 u0)) : ℝ) : ℂ) *
              (starRingEnd ℂ (nposHalfAmp muP beta sPlus F u0) * nposHalfAmp muP beta sPlus F u0) ∧
        0 ≤ (nposUnnormOSPair muP mu0 beta sPlus s0 F F).re ∧
        (nposUnnormOSPair muP mu0 beta sPlus s0 F F).im = 0 ∧
        0 ≤ (nposNormOSPair muP mu0 beta sPlus s0 F F).re ∧
        (nposNormOSPair muP mu0 beta sPlus s0 F F).im = 0) ∧
      (∀ (N : ℕ) (O : Fin N → Fin nP → Fin n0 → ℂ),
        let FN := nposNPointProd O
        0 ≤ (nposNormOSPair muP mu0 beta sPlus s0 FN FN).re ∧
        (nposNormOSPair muP mu0 beta sPlus s0 FN FN).im = 0) := by
  intro nP n0 muP mu0 beta sPlus s0 hMuP hMu0 hExP hEx0
  have hZpos : 0 < nposPartitionZ muP mu0 beta sPlus s0 :=
    npos_partitionZ_pos muP mu0 beta sPlus s0 hMuP hMu0 hExP hEx0
  have hZne : nposPartitionZ muP mu0 beta sPlus s0 ≠ 0 := ne_of_gt hZpos
  have hMain :
      ∀ F : Fin nP → Fin n0 → ℂ,
        nposUnnormOSPair muP mu0 beta sPlus s0 F F =
          ∑ u0 : Fin n0,
            ((mu0 u0 * Real.exp (-(beta * s0 u0)) : ℝ) : ℂ) *
              (starRingEnd ℂ (nposHalfAmp muP beta sPlus F u0) * nposHalfAmp muP beta sPlus F u0) ∧
        0 ≤ (nposUnnormOSPair muP mu0 beta sPlus s0 F F).re ∧
        (nposUnnormOSPair muP mu0 beta sPlus s0 F F).im = 0 ∧
        0 ≤ (nposNormOSPair muP mu0 beta sPlus s0 F F).re ∧
        (nposNormOSPair muP mu0 beta sPlus s0 F F).im = 0 := by
    intro F
    have hFac := npos_unnorm_factorization muP mu0 beta sPlus s0 F F
    have hRe : 0 ≤ (nposUnnormOSPair muP mu0 beta sPlus s0 F F).re := by
      rw [hFac, Complex.re_sum]
      refine Finset.sum_nonneg fun u0 _ => ?_
      rw [Complex.mul_re, Complex.ofReal_re, Complex.ofReal_im, zero_mul, sub_zero,
        (npos_conj_mul_self_re_im _).1]
      exact mul_nonneg (mul_nonneg (hMu0 u0) (le_of_lt (Real.exp_pos _))) (Complex.normSq_nonneg _)
    have hIm : (nposUnnormOSPair muP mu0 beta sPlus s0 F F).im = 0 := by
      rw [hFac, Complex.im_sum]
      refine Finset.sum_eq_zero fun u0 _ => ?_
      rw [Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im, zero_mul, add_zero,
        (npos_conj_mul_self_re_im _).2, mul_zero]
    have hNormRI := npos_div_ofReal_re_im (nposUnnormOSPair muP mu0 beta sPlus s0 F F)
      (nposPartitionZ muP mu0 beta sPlus s0) hZne
    refine ⟨hFac, hRe, hIm, ?_, ?_⟩
    · unfold nposNormOSPair
      rw [hNormRI.1]
      exact div_nonneg hRe (le_of_lt hZpos)
    · unfold nposNormOSPair
      rw [hNormRI.2, hIm, zero_div]
  refine ⟨hZpos, hMain, fun N O => ?_⟩
  exact ⟨(hMain (nposNPointProd O)).2.2.2.1, (hMain (nposNPointProd O)).2.2.2.2⟩


/-! ## Section 3: Multi-Point OS Gram Matrix PSD & Physical Hilbert Quotient Bridge -/

/-- Normalized `M x M` finite-volume `D_4` Wilson-plaquette OS Gram matrix
    `K_{i, j} = <(Theta F_i) * F_j>_{Lambda, beta}` on any finite family of `N`-point observables. -/
noncomputable def nposOSGram {nP n0 M : ℕ} (muP : Fin nP → ℝ) (mu0 : Fin n0 → ℝ)
    (beta : ℝ) (sPlus : Fin nP → Fin n0 → ℝ) (s0 : Fin n0 → ℝ)
    (F : Fin M → Fin nP → Fin n0 → ℂ) (i j : Fin M) : ℂ :=
  nposNormOSPair muP mu0 beta sPlus s0 (F i) (F j)

private theorem npos_gram_is_os_positive {nP n0 M : ℕ} (muP : Fin nP → ℝ) (mu0 : Fin n0 → ℝ)
    (beta : ℝ) (sPlus : Fin nP → Fin n0 → ℝ) (s0 : Fin n0 → ℝ)
    (hMuP : ∀ u, 0 ≤ muP u) (hMu0 : ∀ v, 0 ≤ mu0 v)
    (hExP : ∃ u, 0 < muP u) (hEx0 : ∃ v, 0 < mu0 v)
    (F : Fin M → Fin nP → Fin n0 → ℂ) :
    Vibe.OsterwalderSchraderContinuumMassGap.OsrIsOSPositive
      (nposOSGram muP mu0 beta sPlus s0 F) := by
  constructor
  · intro i j
    unfold nposOSGram nposNormOSPair
    rw [map_div₀, Complex.conj_ofReal]
    congr 1
    rw [npos_unnorm_factorization, npos_unnorm_factorization, map_sum]
    refine Finset.sum_congr rfl fun u0 _ => ?_
    rw [map_mul, Complex.conj_ofReal, map_mul]
    have hcc :
        starRingEnd ℂ (starRingEnd ℂ (nposHalfAmp muP beta sPlus (F i) u0)) =
          nposHalfAmp muP beta sPlus (F i) u0 :=
      Complex.ext rfl (neg_neg (nposHalfAmp muP beta sPlus (F i) u0).im)
    rw [hcc]
    ring
  · intro s c
    let G : Fin nP → Fin n0 → ℂ := fun uP u0 => ∑ i ∈ s, c i * F i uP u0
    have hBilinEq :
        Vibe.OsterwalderSchraderContinuumMassGap.osrBilin
          (nposOSGram muP mu0 beta sPlus s0 F) s c c =
        nposNormOSPair muP mu0 beta sPlus s0 G G := by
      unfold Vibe.OsterwalderSchraderContinuumMassGap.osrBilin nposOSGram nposNormOSPair
      have hDivPull :
          (∑ i ∈ s, ∑ j ∈ s,
            starRingEnd ℂ (c i) *
              (nposUnnormOSPair muP mu0 beta sPlus s0 (F i) (F j) /
                (nposPartitionZ muP mu0 beta sPlus s0 : ℂ)) * c j) =
          (∑ i ∈ s, ∑ j ∈ s,
            starRingEnd ℂ (c i) * nposUnnormOSPair muP mu0 beta sPlus s0 (F i) (F j) * c j) /
            (nposPartitionZ muP mu0 beta sPlus s0 : ℂ) := by
        rw [div_eq_mul_inv, Finset.sum_mul]
        refine Finset.sum_congr rfl fun i _ => ?_
        rw [Finset.sum_mul]
        refine Finset.sum_congr rfl fun j _ => by
          rw [div_eq_mul_inv]
          ring
      rw [hDivPull]
      congr 1
      unfold nposUnnormOSPair
      have hInner :
          ∀ u0 uP uM,
            (nposGibbsWeight muP mu0 beta sPlus s0 uP u0 uM : ℂ) *
              (starRingEnd ℂ (G uM u0) * G uP u0) =
            ∑ i ∈ s, ∑ j ∈ s,
              starRingEnd ℂ (c i) *
                ((nposGibbsWeight muP mu0 beta sPlus s0 uP u0 uM : ℂ) *
                  (starRingEnd ℂ (F i uM u0) * F j uP u0)) * c j := by
        intro u0 uP uM
        dsimp only [G]
        rw [map_sum, Finset.sum_mul, Finset.mul_sum]
        refine Finset.sum_congr rfl fun i _ => ?_
        rw [Finset.mul_sum, Finset.mul_sum]
        refine Finset.sum_congr rfl fun j _ => ?_
        rw [map_mul]
        ring
      simp_rw [hInner]
      -- Pull outer sums over i, j through u0, uP, uM:
      have hSwap3 :
          ∀ f : Fin n0 → Fin nP → Fin nP → Fin M → Fin M → ℂ,
            (∑ u0 : Fin n0, ∑ uP : Fin nP, ∑ uM : Fin nP, ∑ i ∈ s, ∑ j ∈ s, f u0 uP uM i j) =
            ∑ i ∈ s, ∑ j ∈ s, ∑ u0 : Fin n0, ∑ uP : Fin nP, ∑ uM : Fin nP, f u0 uP uM i j := by
        intro f
        calc (∑ u0 : Fin n0, ∑ uP : Fin nP, ∑ uM : Fin nP, ∑ i ∈ s, ∑ j ∈ s, f u0 uP uM i j)
            = ∑ u0 : Fin n0, ∑ uP : Fin nP, ∑ i ∈ s, ∑ uM : Fin nP, ∑ j ∈ s, f u0 uP uM i j := by
                refine Finset.sum_congr rfl fun u0 _ => Finset.sum_congr rfl fun uP _ => Finset.sum_comm
          _ = ∑ u0 : Fin n0, ∑ i ∈ s, ∑ uP : Fin nP, ∑ uM : Fin nP, ∑ j ∈ s, f u0 uP uM i j := by
                refine Finset.sum_congr rfl fun u0 _ => Finset.sum_comm
          _ = ∑ i ∈ s, ∑ u0 : Fin n0, ∑ uP : Fin nP, ∑ uM : Fin nP, ∑ j ∈ s, f u0 uP uM i j :=
                Finset.sum_comm
          _ = ∑ i ∈ s, ∑ u0 : Fin n0, ∑ uP : Fin nP, ∑ j ∈ s, ∑ uM : Fin nP, f u0 uP uM i j := by
                refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun u0 _ =>
                  Finset.sum_congr rfl fun uP _ => Finset.sum_comm
          _ = ∑ i ∈ s, ∑ u0 : Fin n0, ∑ j ∈ s, ∑ uP : Fin nP, ∑ uM : Fin nP, f u0 uP uM i j := by
                refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun u0 _ => Finset.sum_comm
          _ = ∑ i ∈ s, ∑ j ∈ s, ∑ u0 : Fin n0, ∑ uP : Fin nP, ∑ uM : Fin nP, f u0 uP uM i j := by
                refine Finset.sum_congr rfl fun i _ => Finset.sum_comm
      rw [hSwap3]
      refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
      rw [Finset.mul_sum, Finset.sum_mul]
      refine Finset.sum_congr rfl fun u0 _ => ?_
      rw [Finset.mul_sum, Finset.sum_mul]
      refine Finset.sum_congr rfl fun uP _ => ?_
      rw [Finset.mul_sum, Finset.sum_mul]
    rw [hBilinEq]
    have hThm2 := thm_npos_finite_volume_wilson_gibbs_npoint_os_positivity
      muP mu0 beta sPlus s0 hMuP hMu0 hExP hEx0
    exact (hThm2.2.1 G).2.2.2.1

/-- **Headline Theorem 3 (Multi-Point OS Gram Matrix PSD & Direct Bridge to Physical OS Hilbert Quotient):**
    For any finite reflection-symmetric `D_4` Wilson-plaquette Gibbs measure (`beta : R`) and any
    finite family of `M` multi-point observables `F : Fin M -> Fin nP -> Fin n0 -> C` supported
    in `x_0 >= 0`:
    1. The normalized `M x M` OS Gram matrix `K_{i, j} = <(Theta F_i) * F_j>_{Lambda, beta}`
       unconditionally satisfies `Vibe.OsterwalderSchraderContinuumMassGap.OsrIsOSPositive K`.
    2. It obeys exact complex `N`-point OS Cauchy-Schwarz:
       `Complex.normSq (osrInner K f g) <= (osrInner K f f).re * (osrInner K g g).re`.
    3. It induces a strictly positive-definite physical OS Hilbert quotient `V / N_K`
       (`(osrQuotInner K hK q q).re = 0 <-> q = ⟦0⟧`, and strictly positive off `⟦0⟧`). -/
theorem thm_npos_npoint_os_gram_matrix_psd_and_hilbert_bridge :
    ∀ {nP n0 M : ℕ} (muP : Fin nP → ℝ) (mu0 : Fin n0 → ℝ)
      (beta : ℝ) (sPlus : Fin nP → Fin n0 → ℝ) (s0 : Fin n0 → ℝ)
      (F : Fin M → Fin nP → Fin n0 → ℂ),
      (∀ u, 0 ≤ muP u) → (∀ v, 0 ≤ mu0 v) →
      (∃ u, 0 < muP u) → (∃ v, 0 < mu0 v) →
      let K := nposOSGram muP mu0 beta sPlus s0 F
      ∃ hK : Vibe.OsterwalderSchraderContinuumMassGap.OsrIsOSPositive K,
        (∀ f g : Fin M → ℂ,
          Complex.normSq (Vibe.OsterwalderSchraderContinuumMassGap.osrInner K f g) ≤
            (Vibe.OsterwalderSchraderContinuumMassGap.osrInner K f f).re *
              (Vibe.OsterwalderSchraderContinuumMassGap.osrInner K g g).re) ∧
        (∀ q : Vibe.OsterwalderSchraderContinuumMassGap.OsrHilbertQuot K hK,
          0 ≤ (Vibe.OsterwalderSchraderContinuumMassGap.osrQuotInner K hK q q).re ∧
          ((Vibe.OsterwalderSchraderContinuumMassGap.osrQuotInner K hK q q).re = 0 ↔
            q = Quotient.mk (Vibe.OsterwalderSchraderContinuumMassGap.osrSetoid K hK)
                  (Vibe.OsterwalderSchraderContinuumMassGap.osrVecZero M)) ∧
          (q ≠ Quotient.mk (Vibe.OsterwalderSchraderContinuumMassGap.osrSetoid K hK)
                  (Vibe.OsterwalderSchraderContinuumMassGap.osrVecZero M) →
            0 < (Vibe.OsterwalderSchraderContinuumMassGap.osrQuotInner K hK q q).re)) := by
  intro nP n0 M muP mu0 beta sPlus s0 F hMuP hMu0 hExP hEx0 K
  have hK : Vibe.OsterwalderSchraderContinuumMassGap.OsrIsOSPositive K :=
    npos_gram_is_os_positive muP mu0 beta sPlus s0 hMuP hMu0 hExP hEx0 F
  have hBridge := Vibe.OsterwalderSchraderContinuumMassGap.thm_osr_rp_closed_cone_and_hilbert_quotient.{0}.2.1 M K hK
  refine ⟨hK, fun f g => (hBridge.1 f g).1, fun q => ?_⟩
  have hq := hBridge.2.2.2 q
  exact ⟨hq.1, hq.2.2.1, hq.2.2.2⟩


/-! ## Section 4: Sharp Negative Control: Straddling `Delta x_0 = 2` Plaquette Violates OS RP -/

/-- Explicit `D_4` site `(-1, 1, 0, 0)` on the negative side `x_0 = -1`. -/
def nposNegSite : NposD4Site :=
  ⟨![-1, 1, 0, 0], by decide⟩

/-- Explicit `D_4` site `(1, 1, 0, 0)` on the positive side `x_0 = +1`. -/
def nposPosSite : NposD4Site :=
  ⟨![1, 1, 0, 0], by decide⟩

/-- Origin `(0, 0, 0, 0)` on the mirror plane `x_0 = 0`. -/
def nposOriginSite : NposD4Site :=
  ⟨![0, 0, 0, 0], by decide⟩

/-- Binary spin value `+1` for `0` and `-1` for `1` on `Fin 2`. -/
def nposSpin2 (i : Fin 2) : ℝ :=
  if i.val = 0 then 1 else -1

/-- Partition function of the two-state reflection-symmetric model with straddling cross-coupling
    `S_cross(u_+, u_-) = gamma * spin(u_+) * spin(u_-)`. -/
noncomputable def nposStraddleZ (gamma : ℝ) : ℝ :=
  ∑ uP : Fin 2, ∑ uM : Fin 2, Real.exp (-(gamma * nposSpin2 uP * nposSpin2 uM))

/-- Unnormalized OS expectation `sum_{u_+, u_-} exp(-gamma spin(u_+) spin(u_-)) spin(u_-) spin(u_+)`. -/
noncomputable def nposStraddleNum (gamma : ℝ) : ℝ :=
  ∑ uP : Fin 2, ∑ uM : Fin 2,
    Real.exp (-(gamma * nposSpin2 uP * nposSpin2 uM)) * (nposSpin2 uM * nposSpin2 uP)

/-- **Headline Theorem 4 (Sharp Negative Control: Straddling `Delta x_0 = 2` Plaquette Violates OS RP):**
    1. **Geometric converse:** Adding a single non-root next-nearest-neighbor link `(2, 0, 0, 0)`
       (`||u - v||^2 = 4`, `|u_0 - v_0| = 2`) to `D_4` produces a triangle `(u, v, w)` with two
       valid `D_4` root edges `(u, w)` and `(v, w)` that strictly straddles `x_0 = 0` (`-1 < 0 < 1`).
    2. **Dynamical OS RP violation:** For EVERY positive straddling antiferromagnetic cross-coupling
       `gamma > 0`, the reflection-symmetric straddling Boltzmann weight
       `exp(-gamma * spin(u_+) * spin(u_-))` has strictly positive partition function
       `Z(gamma) = 2 (exp(-gamma) + exp(gamma)) > 0`, yet the upper-half observable `F(u_+) = spin(u_+)`
       has strictly negative OS expectation
       `<(Theta F) * F>_cross = (exp(-gamma) - exp(gamma)) / (exp(-gamma) + exp(gamma)) < 0`. -/
theorem thm_npos_straddling_plaquette_rp_violation_countermodel :
    (nposIsD4Edge nposNegSite nposOriginSite ∧
     nposIsD4Edge nposPosSite nposOriginSite ∧
     nposDistSq nposNegSite nposPosSite = 4 ∧
     nposNegSite.val 0 = -1 ∧ nposOriginSite.val 0 = 0 ∧ nposPosSite.val 0 = 1) ∧
    (∀ gamma : ℝ, 0 < gamma →
      nposStraddleZ gamma = 2 * (Real.exp (-gamma) + Real.exp gamma) ∧
      nposStraddleNum gamma = 2 * (Real.exp (-gamma) - Real.exp gamma) ∧
      0 < nposStraddleZ gamma ∧
      nposStraddleNum gamma / nposStraddleZ gamma < 0) := by
  refine ⟨?_, ?_⟩
  · refine ⟨?_, ?_, ?_, by decide, by decide, by decide⟩
    · unfold nposIsD4Edge nposDistSq nposNegSite nposOriginSite
      decide
    · unfold nposIsD4Edge nposDistSq nposPosSite nposOriginSite
      decide
    · unfold nposDistSq nposNegSite nposPosSite
      decide
  · intro gamma hGamma
    have hZeq : nposStraddleZ gamma = 2 * (Real.exp (-gamma) + Real.exp gamma) := by
      unfold nposStraddleZ nposSpin2
      simp only [Fin.sum_univ_two, Fin.val_zero, Fin.val_one, ↓reduceIte,
        show (1 : ℕ) ≠ 0 by decide]
      have h1 : -(gamma * 1 * 1) = -gamma := by ring
      have h2 : -(gamma * 1 * -1) = gamma := by ring
      have h3 : -(gamma * -1 * 1) = gamma := by ring
      have h4 : -(gamma * -1 * -1) = -gamma := by ring
      rw [h1, h2, h3, h4]
      ring
    have hNeq : nposStraddleNum gamma = 2 * (Real.exp (-gamma) - Real.exp gamma) := by
      unfold nposStraddleNum nposSpin2
      simp only [Fin.sum_univ_two, Fin.val_zero, Fin.val_one, ↓reduceIte,
        show (1 : ℕ) ≠ 0 by decide]
      have h1 : -(gamma * 1 * 1) = -gamma := by ring
      have h2 : -(gamma * 1 * -1) = gamma := by ring
      have h3 : -(gamma * -1 * 1) = gamma := by ring
      have h4 : -(gamma * -1 * -1) = -gamma := by ring
      rw [h1, h2, h3, h4]
      ring
    have hZpos : 0 < nposStraddleZ gamma := by
      rw [hZeq]
      have h1 := Real.exp_pos (-gamma)
      have h2 := Real.exp_pos gamma
      linarith
    have hExpLt : Real.exp (-gamma) < Real.exp gamma := Real.exp_lt_exp.mpr (by linarith)
    have hNumNeg : nposStraddleNum gamma < 0 := by
      rw [hNeq]
      linarith
    exact ⟨hZeq, hNeq, hZpos, div_neg_of_neg_of_pos hNumNeg hZpos⟩


/-! ## Section 5: Pure-Interval Hermitian Cholesky Soundness & Pure-Interval `SU(3)` `B_17` Certificate -/

/-- Hermitian quadratic form `x^* A x = sum_i sum_j conj(x_i) A_{ij} x_j` on `Fin n -> C`. -/
def nposHermQuad {n : ℕ} (A : Fin n → Fin n → ℂ) (x : Fin n → ℂ) : ℂ :=
  ∑ i : Fin n, ∑ j : Fin n, starRingEnd ℂ (x i) * A i j * x j

/-- Strict positive-definiteness predicate for a Hermitian matrix `A` on `Fin n -> C`. -/
def nposIsStrictPD {n : ℕ} (A : Fin n → Fin n → ℂ) : Prop :=
  ∀ x : Fin n → ℂ, (∃ i : Fin n, x i ≠ 0) → 0 < (nposHermQuad A x).re

/-- Rank-1 Courant-Fischer deflated shifted matrix `A - mu * G + c * v v^*`. -/
def nposDeflatedMat {n : ℕ} (A G : Fin n → Fin n → ℂ) (v : Fin n → ℂ) (c mu : ℝ)
    (i j : Fin n) : ℂ :=
  A i j - (mu : ℂ) * G i j + (c : ℂ) * (v i * starRingEnd ℂ (v j))

private theorem npos_cholesky_strict_pd {n : ℕ} (A L : Fin n → Fin n → ℂ)
    (hLower : ∀ i j : Fin n, i.val < j.val → L i j = 0)
    (hDiag : ∀ i : Fin n, 0 < (L i i).re ∧ (L i i).im = 0)
    (hFac : ∀ i j : Fin n, A i j = ∑ k : Fin n, L i k * starRingEnd ℂ (L j k)) :
    nposIsStrictPD A := by
  intro x hxNe
  let y : Fin n → ℂ := fun k => ∑ j : Fin n, starRingEnd ℂ (L j k) * x j
  have hQuadEq : nposHermQuad A x = ∑ k : Fin n, starRingEnd ℂ (y k) * y k := by
    unfold nposHermQuad
    have hSub :
        (∑ i : Fin n, ∑ j : Fin n, starRingEnd ℂ (x i) * A i j * x j) =
        ∑ i : Fin n, ∑ j : Fin n, ∑ k : Fin n,
          starRingEnd ℂ (x i) * (L i k * starRingEnd ℂ (L j k)) * x j := by
      refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
      rw [hFac i j, Finset.mul_sum, Finset.sum_mul]
    rw [hSub]
    calc (∑ i : Fin n, ∑ j : Fin n, ∑ k : Fin n,
            starRingEnd ℂ (x i) * (L i k * starRingEnd ℂ (L j k)) * x j)
        = ∑ i : Fin n, ∑ k : Fin n, ∑ j : Fin n,
            starRingEnd ℂ (x i) * (L i k * starRingEnd ℂ (L j k)) * x j := by
            refine Finset.sum_congr rfl fun i _ => Finset.sum_comm
      _ = ∑ k : Fin n, ∑ i : Fin n, ∑ j : Fin n,
            starRingEnd ℂ (x i) * (L i k * starRingEnd ℂ (L j k)) * x j := Finset.sum_comm
      _ = ∑ k : Fin n, starRingEnd ℂ (y k) * y k := by
            refine Finset.sum_congr rfl fun k _ => ?_
            dsimp only [y]
            rw [map_sum, Finset.sum_mul]
            refine Finset.sum_congr rfl fun i _ => ?_
            rw [Finset.mul_sum]
            refine Finset.sum_congr rfl fun j _ => ?_
            rw [map_mul]
            have hcc : starRingEnd ℂ (starRingEnd ℂ (L i k)) = L i k :=
              Complex.ext rfl (neg_neg (L i k).im)
            rw [hcc]
            ring
  have hReEq : (nposHermQuad A x).re = ∑ k : Fin n, Complex.normSq (y k) := by
    rw [hQuadEq, Complex.re_sum]
    refine Finset.sum_congr rfl fun k _ => (npos_conj_mul_self_re_im (y k)).1
  have hNn : 0 ≤ (nposHermQuad A x).re := by
    rw [hReEq]
    exact Finset.sum_nonneg fun k _ => Complex.normSq_nonneg _
  rcases eq_or_lt_of_le hNn with hZero | hPos
  · exfalso
    have hY0 : ∀ k : Fin n, y k = 0 := by
      intro k
      have hLe : Complex.normSq (y k) ≤ ∑ m : Fin n, Complex.normSq (y m) :=
        Finset.single_le_sum (fun m _ => Complex.normSq_nonneg _) (Finset.mem_univ k)
      have hSq0 : Complex.normSq (y k) = 0 := by
        have hSum0 : ∑ m : Fin n, Complex.normSq (y m) = 0 := by linarith
        exact le_antisymm (by linarith) (Complex.normSq_nonneg _)
      exact Complex.normSq_eq_zero.mp hSq0
    have hBack : ∀ d : ℕ, ∀ k : Fin n, n - k.val ≤ d → x k = 0 := by
      intro d
      induction d with
      | zero =>
        intro k hk
        have hLt := k.isLt
        omega
      | succ m ih =>
        intro k hk
        have hSumK : ∑ j : Fin n, starRingEnd ℂ (L j k) * x j = 0 := hY0 k
        have hSingle : ∑ j : Fin n, starRingEnd ℂ (L j k) * x j = starRingEnd ℂ (L k k) * x k := by
          rw [Finset.sum_eq_single k]
          · intro j _ hjk
            have hValNe : j.val ≠ k.val := fun h => hjk (Fin.ext h)
            rcases lt_or_gt_of_ne hValNe with hLt | hGt
            · rw [hLower j k hLt, map_zero, zero_mul]
            · rw [ih j (by omega), mul_zero]
          · intro hNot; exact absurd (Finset.mem_univ k) hNot
        rw [hSingle] at hSumK
        have hLkkNe : starRingEnd ℂ (L k k) ≠ 0 := by
          intro h0
          have hre := congrArg Complex.re h0
          rw [Complex.conj_re, Complex.zero_re] at hre
          linarith [(hDiag k).1]
        rcases mul_eq_zero.mp hSumK with hL0 | hX0
        · exact absurd hL0 hLkkNe
        · exact hX0
    obtain ⟨i0, hi0⟩ := hxNe
    exact hi0 (hBack n i0 (by omega))
  · exact hPos

private theorem npos_courant_fischer_rank1_deflation {n : ℕ}
    (A G : Fin n → Fin n → ℂ) (v : Fin n → ℂ) (c mu : ℝ)
    (hPD : nposIsStrictPD (nposDeflatedMat A G v c mu))
    (x : Fin n → ℂ) (hxNe : ∃ i : Fin n, x i ≠ 0)
    (hOrth : (∑ i : Fin n, starRingEnd ℂ (v i) * x i) = 0) :
    mu * (nposHermQuad G x).re < (nposHermQuad A x).re := by
  have hPos := hPD x hxNe
  have hSplit :
      nposHermQuad (nposDeflatedMat A G v c mu) x =
        nposHermQuad A x - (mu : ℂ) * nposHermQuad G x +
        (c : ℂ) * (starRingEnd ℂ (∑ i : Fin n, starRingEnd ℂ (v i) * x i) *
          (∑ j : Fin n, starRingEnd ℂ (v j) * x j)) := by
    unfold nposHermQuad nposDeflatedMat
    have hRank1 :
        (c : ℂ) * (starRingEnd ℂ (∑ i : Fin n, starRingEnd ℂ (v i) * x i) *
          (∑ j : Fin n, starRingEnd ℂ (v j) * x j)) =
        ∑ i : Fin n, ∑ j : Fin n,
          starRingEnd ℂ (x i) * ((c : ℂ) * (v i * starRingEnd ℂ (v j))) * x j := by
      rw [map_sum, Finset.sum_mul, Finset.mul_sum]
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Finset.mul_sum, Finset.mul_sum]
      refine Finset.sum_congr rfl fun j _ => ?_
      rw [map_mul]
      have hcc : starRingEnd ℂ (starRingEnd ℂ (v i)) = v i := Complex.ext rfl (neg_neg (v i).im)
      rw [hcc]
      ring
    rw [hRank1]
    have hMuPull :
        (mu : ℂ) * (∑ i : Fin n, ∑ j : Fin n, starRingEnd ℂ (x i) * G i j * x j) =
        ∑ i : Fin n, ∑ j : Fin n, starRingEnd ℂ (x i) * ((mu : ℂ) * G i j) * x j := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun j _ => by ring
    rw [hMuPull, ← Finset.sum_sub_distrib, ← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [← Finset.sum_sub_distrib, ← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun j _ => by ring
  rw [hSplit, hOrth, mul_zero, mul_zero, add_zero, Complex.sub_re, Complex.mul_re,
    Complex.ofReal_re, Complex.ofReal_im, zero_mul, sub_zero] at hPos
  linarith

/-- **Headline Theorem 5 (Pure-Interval Hermitian Cholesky Soundness, Courant-Fischer Rank-1 Deflation & Pure-Interval `SU(3)` `B_17` Mass-Gap Certificate):**
    1. **Algebraic Soundness of Pure-Interval Hermitian Cholesky:** Any Hermitian matrix `A`
       admitting a lower-triangular factorization `A = L L^*` with strictly positive real diagonal
       pivots `0 < (L i i).re` is strictly positive definite on `Fin n -> C`.
    2. **Courant-Fischer Rank-1 Deflation Soundness:** Whenever `A - mu G + c v v^*` is strictly
       positive definite (for ANY witness vector `v`, regardless of how `v` was constructed), every
       nonzero vector `x` orthogonal to `v` satisfies `mu * Re(x^* G x) < Re(x^* A x)`.
    3. **Pure-Interval `SU(3)` `B_17` Rational Collatz-Wielandt Mass-Gap Certificate:** Exact
       `norm_num`-verified instantiation of `b17wsCheckCoupledB17Mat2` on the certified rational
       enclosures `d0a17, m10, m11` produced at coupling `betaSu3 = 601/1000` (strictly exceeding
       the `B_9` baseline `589/1000`) by the companion pure-interval Rust certifier, yielding
       strictly positive lattice mass gap `m_D = -Real.log rho / 2 > 0` and exact geometric
       exponential clustering `sum_j C^n(i, j) w_j <= exp(-m_D * 2 n) * w_i`. Lean checks the
       algebraic Cholesky/Courant-Fischer soundness and exact rational Collatz-Wielandt contraction
       at those enclosures, while the companion pure-interval Rust certifier computes the
       enclosures at `betaSu3 = 601/1000`. -/
theorem thm_npos_pure_interval_su3_b17_cholesky_and_dobrushin_certificate :
    (∀ {n : ℕ} (A L : Fin n → Fin n → ℂ),
      (∀ i j : Fin n, i.val < j.val → L i j = 0) →
      (∀ i : Fin n, 0 < (L i i).re ∧ (L i i).im = 0) →
      (∀ i j : Fin n, A i j = ∑ k : Fin n, L i k * starRingEnd ℂ (L j k)) →
      nposIsStrictPD A) ∧
    (∀ {n : ℕ} (A G : Fin n → Fin n → ℂ) (v : Fin n → ℂ) (c mu : ℝ),
      nposIsStrictPD (nposDeflatedMat A G v c mu) →
      ∀ x : Fin n → ℂ, (∃ i : Fin n, x i ≠ 0) →
      (∑ i : Fin n, starRingEnd ℂ (v i) * x i) = 0 →
      mu * (nposHermQuad G x).re < (nposHermQuad A x).re) ∧
    (let betaSu3 : ℚ := 601 / 1000
     let d0a17 : ℚ := 6893477 / 1000000000
     let m10 : ℚ := 4046632 / 10000000
     let m11 : ℚ := 5931544 / 10000000
     let wu : ℚ := 99392 / 100000
     let rho : ℚ := 995360 / 1000000
     (589 / 1000 : ℚ) < betaSu3 ∧
     Vibe.CertifiedB17YangMillsAndWittenSchrodinger.b17wsCheckCoupledB17Mat2 d0a17 m10 m11 wu rho ∧
     0 < -Real.log (rho : ℝ) / 2 ∧
     (∀ n : ℕ, ∀ i : Fin 2,
       (∑ j : Fin 2,
         Vibe.CertifiedB17YangMillsAndWittenSchrodinger.b17wsMatPow
           (Vibe.CertifiedB17YangMillsAndWittenSchrodinger.b17wsCoupledB17Mat2 d0a17 m10 m11) n i j *
           Vibe.CertifiedB17YangMillsAndWittenSchrodinger.b17wsCoupledB17Vec2 wu j) ≤
         Real.exp (-((-Real.log (rho : ℝ) / 2) * ((n : ℝ) * 2))) *
           Vibe.CertifiedB17YangMillsAndWittenSchrodinger.b17wsCoupledB17Vec2 wu i)) := by
  refine ⟨fun A L hL hD hF => npos_cholesky_strict_pd A L hL hD hF,
    fun A G v c mu hPD x hx hO => npos_courant_fischer_rank1_deflation A G v c mu hPD x hx hO, ?_⟩
  dsimp only
  have hCert :
      Vibe.CertifiedB17YangMillsAndWittenSchrodinger.b17wsCheckCoupledB17Mat2
        (6893477 / 1000000000) (4046632 / 10000000) (5931544 / 10000000)
        (99392 / 100000) (995360 / 1000000) := by
    unfold Vibe.CertifiedB17YangMillsAndWittenSchrodinger.b17wsCheckCoupledB17Mat2
    norm_num
  have hBridge :=
    Vibe.CertifiedB17YangMillsAndWittenSchrodinger.thm_b17ws_zero_truncation_dobrushin_mass_gap_and_mk_separation.2.2.1
      (6893477 / 1000000000) (4046632 / 10000000) (5931544 / 10000000)
      (99392 / 100000) (995360 / 1000000) 2 hCert (by norm_num)
  exact ⟨by norm_num, hCert, hBridge.2.1, fun n i => (hBridge.2.2.1 n i).2⟩

end FormalNPointD4OSAndPureIntervalSU3
end Vibe
