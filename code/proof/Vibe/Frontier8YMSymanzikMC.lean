module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Calculus.MeanValue
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.Rat.Defs
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.Geometry
public import Vibe.StandardModelMathlib
public import Vibe.FrontierLorentzYMCC

import Mathlib.Algebra.BigOperators.Field
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Algebra.Order.Field.Rat
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Phase 8 Frontier 2 (`F-1`) — 4D `D_4` vs `ℤ⁴` `SU(2)` & `SU(3)` Yang-Mills Symanzik & Monte Carlo Algebra

Lean `4.35.0` + Mathlib `v4.35.0` formalization extending `Vibe.Geometry`,
`Vibe.StandardModelMathlib`, and `Vibe.FrontierLorentzYMCC` with six machine-checked theorems
underpinning the 4D `D_4` vs `ℤ⁴` non-perturbative `SU(2)` and `SU(3)` Yang-Mills Monte Carlo
engine (`code/compute/frontiers/ym-d4-mc-rust/`) and verification suite
(`test/verify/frontier8-ym-d4-monte-carlo.ts`).

## Honest Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below; `0 sorry`, `0 axiom`, `0 native_decide`,
  `0 open Classical`, axioms strictly within `{propext, Quot.sound, Classical.choice}`):**
  1. `Vibe.Frontier8.thm_f8_ym_d4_triangular_combinatorics_and_action_norm`:
     Exact 4D `D_4` triangular-plaquette combinatorics (`24` oriented roots, `12` undirected links
     per site, `8` triangles sharing every link, `3` edges per triangle, `96` unordered root pairs,
     `32` distinct triangles per site, Euler-incidence identities `12 * 8 = 3 * 32` and
     `24 * 8 = 6 * 32`) contrasted with `ℤ⁴` (`8` oriented / `4` undirected links, `6` squares per
     link, `6` squares per site), exact continuum Wilson action matching
     `β_{D_4} = N_c / g²` vs `β_{ℤ⁴} = 2 N_c / g²` via `mlCKinPrimal μ ν = 2`, and exact 1-loop
     weak-coupling equipartition plaquette expectations `11 (N_c² - 1) / (64 β)` on `D_4` vs
     `(N_c² - 1) / (4 β)` on `ℤ⁴`.
  2. `Vibe.Frontier8.thm_f8_ym_su2_quaternion_and_cabibbo_marinari_overrelax`:
     Exact real quaternion algebra `S³ ≅ SU(2)` (`qNormSq (qMul p q) = qNormSq p * qNormSq q`,
     exact `2 × 2` complex matrix homomorphism `qToMat2`, `Tr(U) = 2 a_0`, `det(U) = ‖q‖²`,
     unitarity `U Uᴴ = ‖q‖² I_2`), exact microcanonical over-relaxation reflection
     `W Uᴴ W = 2 (U · W) W - U` preserving `S³` and leaving `Tr(U A)` identically invariant
     (`ΔS = 0`), plus exact Cabibbo-Marinari `3 × 3` subgroup `(0,1), (0,2), (1,2)` projection
     and microcanonical `ΔS = 0` invariance for `SU(3)`.
  3. `Vibe.Frontier8.thm_f8_ym_creutz_ratio_perimeter_corner_cancellation`:
     Exact Creutz-ratio identity `-ln((W(R,T) W(R-1,T-1)) / (W(R,T-1) W(R-1,T))) = σ` cancelling
     BOTH linear perimeter `μ (R + T)` AND corner/self-energy `c_0` (as well as arbitrary positive
     factorized weights `f(R) g(T)`), plus the `√3` rhombus area normalization on `D_4`.
  4. `Vibe.Frontier8.thm_f8_ym_two_loop_asymptotic_scaling_and_rg_invariance`:
     Exact 1-loop and 2-loop pure `SU(N_c)` Yang-Mills beta-function coefficients
     `b_0(N_c) = 11 N_c / (48 π²) > 0`, `b_1(N_c) = 34 N_c² / (3 (16 π²)²) > 0`, the exact
     `N_c`-independent universal 2-loop exponent `b_1 / (2 b_0²) = 51 / 121`, strict exponential
     vanishing `a(g) Λ → 0` as `g² → 0⁺`, and exact RG scale invariance of the dimensionless
     glueball-to-string-tension ratio `m_{0++}(a) / √σ(a)`.
  5. `Vibe.Frontier8.thm_f8_ym_d4_vs_z4_propagator_symanzik_isotropy`:
     Exact `O(a²)` rotational isotropy of the `D_4` tree-level propagator `1 / L_{D_4}(p)` up to
     `O(p⁴)` (bridged to `Vibe.Frontier.thm_u3_euclidean_os_wick_isotropic_dispersion`), contrasted
     against the exact `O(p⁴)` Symanzik expansion and real-analytic `O(p⁶)` remainder of `ℤ⁴`
     `L_{ℤ⁴}(p) = ∑_μ 2 (1 - cos p_μ)` carrying a strictly nonzero `O(a²)` rotational-breaking
     propagator splitting between equal-norm momenta `(2k, 0, 0, 0)` and `(k, k, k, k)`.
  6. `Vibe.Frontier8.thm_f8_ym_clay_continuum_gap_scope_boundary`:
     Exact formal separation of Tier A/B finite-`β` positive transfer-matrix gaps + asymptotic
     freedom `a(β) → 0` from the unproven Tier C Clay Millennium continuum mass gap: constructs
     an explicit counterexample sequence with strictly positive finite-`β` gap `m_lat(n) > 0`
     and `a(n) → 0` yet vanishing continuum gap `m_lat(n) / a(n) → 0`, proves sufficiency of a
     uniform lower bound `m_lat(n) ≥ c · a(n)`, and proves equivalence to a uniform dimensionless
     glueball ratio `m_lat / √σ_lat ≥ R_0 > 0` together with physical string tension
     `σ_lat / a² ≥ σ_0 > 0`.

- **Tier B (Live Numerical Monte Carlo Evidence):**
  Multi-core 4D `D_4` vs `ℤ⁴` `SU(2)` and `SU(3)` heat-bath + over-relaxation Monte Carlo sweeps
  beyond the strong-coupling cluster/Dobrushin window (plaquettes, Creutz ratios, on-axis vs
  off-axis static potentials, and `0++` glueball correlators with jackknife error bars).

- **Tier C (Honest Open Frontier):**
  Constructing an unconditional analytic proof of the uniform lower bound
  `m_lat(L, β) / a(β) ≥ c > 0` as `L → ∞` and `β → ∞` across the bulk crossover remains the open
  4D continuum Yang-Mills Millennium problem.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Frontier8

/-! ## Section 1: 4D `D_4` vs `ℤ⁴` Triangular-Plaquette Combinatorics & Continuum Action Matching -/

/-- Exact continuum bare coupling relation on 4D `D_4` (`c_kin = 2`): `β_{D_4}(N_c, g²) = N_c / g²`. -/
noncomputable def f8BetaD4 (Nc : ℕ) (gSq : ℝ) : ℝ :=
  (Nc : ℝ) / gSq

/-- Exact continuum bare coupling relation on 4D `ℤ⁴` (`c_kin = 1`): `β_{ℤ⁴}(N_c, g²) = 2 N_c / g²`. -/
noncomputable def f8BetaZ4 (Nc : ℕ) (gSq : ℝ) : ℝ :=
  (2 * (Nc : ℝ)) / gSq

/-- Exact 1-loop weak-coupling equipartition average plaquette on 4D `D_4`:
    `(12 - 1)(N_c² - 1) / (2 · 32 · β) = 11 (N_c² - 1) / (64 β)`. -/
noncomputable def f8WeakPlaqD4 (Nc : ℕ) (β : ℝ) : ℝ :=
  ((12 - 1 : ℝ) * (((Nc : ℝ) ^ 2) - 1)) / (2 * 32 * β)

/-- Exact 1-loop weak-coupling equipartition average plaquette on 4D `ℤ⁴`:
    `(4 - 1)(N_c² - 1) / (2 · 6 · β) = (N_c² - 1) / (4 β)`. -/
noncomputable def f8WeakPlaqZ4 (Nc : ℕ) (β : ℝ) : ℝ :=
  ((4 - 1 : ℝ) * (((Nc : ℝ) ^ 2) - 1)) / (2 * 6 * β)

/-- Number of square plaquettes sharing each undirected link on 4D `ℤ⁴`:
    `3` orthogonal planes × `2` orientations (`+ν`, `-ν`) = `6`. -/
def z4SharedSquaresPerLink : Nat := 6

/-- Headline 1: Exact 4D `D_4` vs `ℤ⁴` triangular-plaquette combinatorics, Euler-incidence
    identities (`12 * 8 = 3 * 32`, `24 * 8 = 6 * 32`), continuum Wilson action matching
    (`β_{D_4} = N_c / g²`, `β_{ℤ⁴} = 2 N_c / g²`, `β_{ℤ⁴} / β_{D_4} = 2`) bridged directly to
    `mlCKinPrimal μ ν = 2`, and exact 1-loop weak-coupling equipartition plaquettes. -/
theorem thm_f8_ym_d4_triangular_combinatorics_and_action_norm :
    (d4Roots.length = 24 ∧ d4Roots.length / 2 = 12 ∧
      d4Roots.all (fun r => d4SharedTrianglesPerLink r == 8) = true ∧
      mlD4TriPairs.card = 96 ∧ mlD4TriPairs.card / 3 = 32 ∧
      12 * 8 = 3 * 32 ∧ 24 * 8 = 6 * 32) ∧
    (z4Roots.length = 8 ∧ z4Roots.length / 2 = 4 ∧ 4 * z4SharedSquaresPerLink = 4 * 6) ∧
    (∀ μ ν : Fin 4, μ < ν → ∀ (Nc : ℕ) (gSq : ℝ), Nc ≥ 1 → 0 < gSq →
      mlCKinPrimal μ ν = 2 ∧
      (f8BetaD4 Nc gSq * mlCKinPrimal μ ν) / (2 * (Nc : ℝ)) = 1 / gSq ∧
      (f8BetaZ4 Nc gSq * (1 : ℝ)) / (2 * (Nc : ℝ)) = 1 / gSq ∧
      f8BetaZ4 Nc gSq / f8BetaD4 Nc gSq = 2) ∧
    (∀ (Nc : ℕ) (β : ℝ), β ≠ 0 →
      f8WeakPlaqD4 Nc β = (11 * ((Nc : ℝ) ^ 2 - 1)) / (64 * β) ∧
      f8WeakPlaqZ4 Nc β = ((Nc : ℝ) ^ 2 - 1) / (4 * β)) := by
  have hD4Len : d4Roots.length = 24 := thm_d4_root_system.1
  have hD4Tri := thm_d4_triangular_plaquette_geometry.1
  have hDual := thm_ml_d4_honeycomb_duality_and_villain_sd
  have hZ4Len : z4Roots.length = 8 := by decide
  refine ⟨⟨hD4Len, by rw [hD4Len], hD4Tri, hDual.1.1, hDual.1.2, by norm_num, by norm_num⟩,
    ⟨hZ4Len, by rw [hZ4Len], rfl⟩, ?_, ?_⟩
  · intro μ ν hlt Nc gSq hNc hgSq
    have hKin : mlCKinPrimal μ ν = 2 := (hDual.2.2.1 μ ν hlt).1
    have hNcPos : (0 : ℝ) < (Nc : ℝ) := by exact_mod_cast (by omega : 0 < Nc)
    have hNcNe : (Nc : ℝ) ≠ 0 := ne_of_gt hNcPos
    have hgNe : gSq ≠ 0 := ne_of_gt hgSq
    refine ⟨hKin, ?_, ?_, ?_⟩
    · unfold f8BetaD4
      rw [hKin]
      field_simp [hNcNe, hgNe]
    · unfold f8BetaZ4
      field_simp [hNcNe, hgNe]
    · unfold f8BetaZ4 f8BetaD4
      field_simp [hNcNe, hgNe]
  · intro Nc β _
    unfold f8WeakPlaqD4 f8WeakPlaqZ4
    constructor <;> ring


/-! ## Section 2: Exact `SU(2)` Quaternion Algebra & Cabibbo-Marinari `SU(3)` Over-Relaxation -/

/-- Exact real quaternion `q = (a0, a1, a2, a3)` representing `a0 I - i (a1 σ_1 + a2 σ_2 + a3 σ_3)`. -/
structure YmQuat where
  a0 : ℝ
  a1 : ℝ
  a2 : ℝ
  a3 : ℝ

def qOne : YmQuat := ⟨1, 0, 0, 0⟩

def qMul (p q : YmQuat) : YmQuat :=
  ⟨p.a0 * q.a0 - p.a1 * q.a1 - p.a2 * q.a2 - p.a3 * q.a3,
   p.a0 * q.a1 + p.a1 * q.a0 + p.a2 * q.a3 - p.a3 * q.a2,
   p.a0 * q.a2 - p.a1 * q.a3 + p.a2 * q.a0 + p.a3 * q.a1,
   p.a0 * q.a3 + p.a1 * q.a2 - p.a2 * q.a1 + p.a3 * q.a0⟩

def qConj (q : YmQuat) : YmQuat := ⟨q.a0, -q.a1, -q.a2, -q.a3⟩

def qScale (c : ℝ) (q : YmQuat) : YmQuat := ⟨c * q.a0, c * q.a1, c * q.a2, c * q.a3⟩

def qSub (p q : YmQuat) : YmQuat := ⟨p.a0 - q.a0, p.a1 - q.a1, p.a2 - q.a2, p.a3 - q.a3⟩

def qNormSq (q : YmQuat) : ℝ := q.a0 ^ 2 + q.a1 ^ 2 + q.a2 ^ 2 + q.a3 ^ 2

def qDot (p q : YmQuat) : ℝ := p.a0 * q.a0 + p.a1 * q.a1 + p.a2 * q.a2 + p.a3 * q.a3

def qTrace (q : YmQuat) : ℝ := 2 * q.a0

/-- Exact Creutz / Brown-Woch microcanonical over-relaxation reflection `U' = W Uᴴ W`. -/
def qOverRelax (W U : YmQuat) : YmQuat := qMul (qMul W (qConj U)) W

/-- Exact `2 × 2` complex matrix representation `U(q) = a0 I - i (a1 σ_1 + a2 σ_2 + a3 σ_3)`. -/
noncomputable def qToMat2 (q : YmQuat) : Matrix (Fin 2) (Fin 2) ℂ :=
  Matrix.of ![![(q.a0 : ℂ) - (q.a3 : ℂ) * Complex.I, -(q.a2 : ℂ) - (q.a1 : ℂ) * Complex.I],
              ![(q.a2 : ℂ) - (q.a1 : ℂ) * Complex.I,  (q.a0 : ℂ) + (q.a3 : ℂ) * Complex.I]]

/-- Cabibbo-Marinari `SU(2) ↪ SU(3)` `(0, 1)` subgroup embedding. -/
noncomputable def cmEmbed01 (r : YmQuat) : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.of ![![(r.a0 : ℂ) - (r.a3 : ℂ) * Complex.I, -(r.a2 : ℂ) - (r.a1 : ℂ) * Complex.I, 0],
              ![(r.a2 : ℂ) - (r.a1 : ℂ) * Complex.I,  (r.a0 : ℂ) + (r.a3 : ℂ) * Complex.I, 0],
              ![0, 0, 1]]

/-- Cabibbo-Marinari `SU(2) ↪ SU(3)` `(0, 2)` subgroup embedding. -/
noncomputable def cmEmbed02 (r : YmQuat) : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.of ![![(r.a0 : ℂ) - (r.a3 : ℂ) * Complex.I, 0, -(r.a2 : ℂ) - (r.a1 : ℂ) * Complex.I],
              ![0, 1, 0],
              ![(r.a2 : ℂ) - (r.a1 : ℂ) * Complex.I, 0,  (r.a0 : ℂ) + (r.a3 : ℂ) * Complex.I]]

/-- Cabibbo-Marinari `SU(2) ↪ SU(3)` `(1, 2)` subgroup embedding. -/
noncomputable def cmEmbed12 (r : YmQuat) : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.of ![![1, 0, 0],
              ![0, (r.a0 : ℂ) - (r.a3 : ℂ) * Complex.I, -(r.a2 : ℂ) - (r.a1 : ℂ) * Complex.I],
              ![0, (r.a2 : ℂ) - (r.a1 : ℂ) * Complex.I,  (r.a0 : ℂ) + (r.a3 : ℂ) * Complex.I]]

/-- Exact Cabibbo-Marinari `(p, q)` quaternion projection of any `3 × 3` complex matrix `M`. -/
noncomputable def cmProject (M : Matrix (Fin 3) (Fin 3) ℂ) (p q : Fin 3) : YmQuat :=
  ⟨((M p p).re + (M q q).re) / 2,
   ((M p q).im + (M q p).im) / 2,
   ((M p q).re - (M q p).re) / 2,
   ((M p p).im - (M q q).im) / 2⟩

private theorem f8_c_re_mul_sub_i (a b : ℝ) (z : ℂ) :
    (((a : ℂ) - (b : ℂ) * Complex.I) * z).re = a * z.re + b * z.im := by
  simp [Complex.mul_re, Complex.sub_re, Complex.sub_im]

private theorem f8_c_re_mul_add_i (a b : ℝ) (z : ℂ) :
    (((a : ℂ) + (b : ℂ) * Complex.I) * z).re = a * z.re - b * z.im := by
  simp [Complex.mul_re, Complex.add_re, Complex.add_im]

private theorem f8_c_re_mul_neg_sub_i (a b : ℝ) (z : ℂ) :
    ((-(a : ℂ) - (b : ℂ) * Complex.I) * z).re = -a * z.re + b * z.im := by
  simp [Complex.mul_re, Complex.sub_re, Complex.sub_im]

private theorem f8_qToMat2_conj (q : YmQuat) :
    qToMat2 (qConj q) = (qToMat2 q).conjTranspose := by
  ext i j
  rw [Matrix.conjTranspose_apply, Complex.star_def]
  fin_cases i <;> fin_cases j <;> apply Complex.ext <;> simp [qToMat2, qConj]

/-- Headline 2: Exact `SU(2)` quaternion algebra (`S³` closure, `2 × 2` homomorphism, trace,
    determinant, unitarity), exact microcanonical over-relaxation reflection
    `W Uᴴ W = 2 (U · W) W - U` with `ΔS = 0`, and exact Cabibbo-Marinari `3 × 3` subgroup
    projections & microcanonical `ΔS = 0` invariance across all three `SU(2) ↪ SU(3)` blocks. -/
theorem thm_f8_ym_su2_quaternion_and_cabibbo_marinari_overrelax :
    (∀ p q : YmQuat,
      qNormSq (qMul p q) = qNormSq p * qNormSq q ∧
      qNormSq (qConj q) = qNormSq q ∧
      qToMat2 (qMul p q) = qToMat2 p * qToMat2 q ∧
      Matrix.trace (qToMat2 q) = (qTrace q : ℂ) ∧
      Matrix.det (qToMat2 q) = (qNormSq q : ℂ) ∧
      qToMat2 q * (qToMat2 q).conjTranspose = (qNormSq q : ℂ) • (1 : Matrix (Fin 2) (Fin 2) ℂ)) ∧
    (∀ W U : YmQuat, qNormSq W = 1 →
      qOverRelax W U = qSub (qScale (2 * qDot U W) W) U ∧
      qNormSq (qOverRelax W U) = qNormSq U ∧
      qOverRelax W (qOverRelax W U) = U ∧
      ∀ k : ℝ,
        qTrace (qMul (qOverRelax W U) (qScale k (qConj W))) =
          qTrace (qMul U (qScale k (qConj W)))) ∧
    (∀ (M : Matrix (Fin 3) (Fin 3) ℂ) (r : YmQuat),
      (Matrix.trace (cmEmbed01 r * M)).re = (M 2 2).re + 2 * qDot r (cmProject M 0 1) ∧
      (Matrix.trace (cmEmbed02 r * M)).re = (M 1 1).re + 2 * qDot r (cmProject M 0 2) ∧
      (Matrix.trace (cmEmbed12 r * M)).re = (M 0 0).re + 2 * qDot r (cmProject M 1 2)) ∧
    (∀ (M : Matrix (Fin 3) (Fin 3) ℂ) (W : YmQuat) (k : ℝ),
      qNormSq W = 1 →
      let rNew := qOverRelax W qOne
      qNormSq rNew = 1 ∧
      (cmProject M 0 1 = qScale k W →
        (Matrix.trace (cmEmbed01 rNew * M)).re = (Matrix.trace M).re) ∧
      (cmProject M 0 2 = qScale k W →
        (Matrix.trace (cmEmbed02 rNew * M)).re = (Matrix.trace M).re) ∧
      (cmProject M 1 2 = qScale k W →
        (Matrix.trace (cmEmbed12 rNew * M)).re = (Matrix.trace M).re)) := by
  have hMatMulAll : ∀ p q : YmQuat, qToMat2 (qMul p q) = qToMat2 p * qToMat2 q := by
    intro p q
    ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_two]
    fin_cases i <;> fin_cases j <;>
      (simp only [qToMat2, qMul, Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one];
       apply Complex.ext <;>
         (simp [Complex.add_re, Complex.add_im, Complex.sub_re, Complex.sub_im,
           Complex.mul_re, Complex.mul_im, Complex.neg_re, Complex.neg_im]; ring))
  have hQAlg : ∀ p q : YmQuat,
      qNormSq (qMul p q) = qNormSq p * qNormSq q ∧
      qNormSq (qConj q) = qNormSq q ∧
      qToMat2 (qMul p q) = qToMat2 p * qToMat2 q ∧
      Matrix.trace (qToMat2 q) = (qTrace q : ℂ) ∧
      Matrix.det (qToMat2 q) = (qNormSq q : ℂ) ∧
      qToMat2 q * (qToMat2 q).conjTranspose = (qNormSq q : ℂ) • (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
    intro p q
    have hNormMul : qNormSq (qMul p q) = qNormSq p * qNormSq q := by
      unfold qNormSq qMul; ring
    have hNormConj : qNormSq (qConj q) = qNormSq q := by
      unfold qNormSq qConj; ring
    have hTr : Matrix.trace (qToMat2 q) = (qTrace q : ℂ) := by
      simp only [Matrix.trace, Matrix.diag, Fin.sum_univ_two, qToMat2, qTrace,
        Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one]
      push_cast; ring
    have hDet : Matrix.det (qToMat2 q) = (qNormSq q : ℂ) := by
      rw [Matrix.det_fin_two]
      simp only [qToMat2, qNormSq, Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one]
      apply Complex.ext <;>
        (simp [Complex.add_re, Complex.add_im, Complex.sub_re, Complex.sub_im,
          Complex.mul_re, Complex.mul_im, Complex.neg_re, Complex.neg_im, sq]; ring)
    have hUnit : qToMat2 q * (qToMat2 q).conjTranspose =
        (qNormSq q : ℂ) • (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
      have hMulConj : qMul q (qConj q) = ⟨qNormSq q, 0, 0, 0⟩ := by
        unfold qMul qConj qNormSq
        congr 1 <;> ring
      rw [← f8_qToMat2_conj, ← hMatMulAll q (qConj q), hMulConj]
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [qToMat2]
    exact ⟨hNormMul, hNormConj, hMatMulAll p q, hTr, hDet, hUnit⟩
  have hOR : ∀ W U : YmQuat, qNormSq W = 1 →
      qOverRelax W U = qSub (qScale (2 * qDot U W) W) U ∧
      qNormSq (qOverRelax W U) = qNormSq U ∧
      qOverRelax W (qOverRelax W U) = U ∧
      ∀ k : ℝ,
        qTrace (qMul (qOverRelax W U) (qScale k (qConj W))) =
          qTrace (qMul U (qScale k (qConj W))) := by
    intro W U hW
    have hReflAll : ∀ V : YmQuat, qOverRelax W V = qSub (qScale (2 * qDot V W) W) V := by
      intro V
      rcases W with ⟨w0, w1, w2, w3⟩
      rcases V with ⟨v0, v1, v2, v3⟩
      have hW' : w0 ^ 2 + w1 ^ 2 + w2 ^ 2 + w3 ^ 2 = 1 := hW
      simp only [qOverRelax, qMul, qConj, qSub, qScale, qDot]
      congr 1
      · linear_combination -v0 * hW'
      · linear_combination -v1 * hW'
      · linear_combination -v2 * hW'
      · linear_combination -v3 * hW'
    have hRefl : qOverRelax W U = qSub (qScale (2 * qDot U W) W) U := hReflAll U
    have hNormOR : qNormSq (qOverRelax W U) = qNormSq U := by
      unfold qOverRelax
      rw [(hQAlg _ W).1, (hQAlg W _).1, (hQAlg U U).2.1, hW]
      ring
    have hInvol : qOverRelax W (qOverRelax W U) = U := by
      rw [hReflAll, hReflAll]
      rcases W with ⟨w0, w1, w2, w3⟩
      rcases U with ⟨u0, u1, u2, u3⟩
      have hW' : w0 ^ 2 + w1 ^ 2 + w2 ^ 2 + w3 ^ 2 = 1 := hW
      simp only [qSub, qScale, qDot]
      congr 1
      · linear_combination (4 * (u0 * w0 + u1 * w1 + u2 * w2 + u3 * w3) * w0) * hW'
      · linear_combination (4 * (u0 * w0 + u1 * w1 + u2 * w2 + u3 * w3) * w1) * hW'
      · linear_combination (4 * (u0 * w0 + u1 * w1 + u2 * w2 + u3 * w3) * w2) * hW'
      · linear_combination (4 * (u0 * w0 + u1 * w1 + u2 * w2 + u3 * w3) * w3) * hW'
    have hActionInv : ∀ k : ℝ,
        qTrace (qMul (qOverRelax W U) (qScale k (qConj W))) =
          qTrace (qMul U (qScale k (qConj W))) := by
      intro k
      rw [hRefl]
      have hW' : W.a0 ^ 2 + W.a1 ^ 2 + W.a2 ^ 2 + W.a3 ^ 2 = 1 := hW
      unfold qTrace qMul qSub qScale qConj qDot
      linear_combination (4 * k * (U.a0 * W.a0 + U.a1 * W.a1 + U.a2 * W.a2 + U.a3 * W.a3)) * hW'
    exact ⟨hRefl, hNormOR, hInvol, hActionInv⟩
  have hCMProj : ∀ (M : Matrix (Fin 3) (Fin 3) ℂ) (r : YmQuat),
      (Matrix.trace (cmEmbed01 r * M)).re = (M 2 2).re + 2 * qDot r (cmProject M 0 1) ∧
      (Matrix.trace (cmEmbed02 r * M)).re = (M 1 1).re + 2 * qDot r (cmProject M 0 2) ∧
      (Matrix.trace (cmEmbed12 r * M)).re = (M 0 0).re + 2 * qDot r (cmProject M 1 2) := by
    intro M r
    refine ⟨?_, ?_, ?_⟩
    · simp [Matrix.trace, Matrix.diag, Fin.sum_univ_three, Matrix.mul_apply,
        cmEmbed01, qDot, cmProject]
      ring
    · simp [Matrix.trace, Matrix.diag, Fin.sum_univ_three, Matrix.mul_apply,
        cmEmbed02, qDot, cmProject]
      ring
    · simp [Matrix.trace, Matrix.diag, Fin.sum_univ_three, Matrix.mul_apply,
        cmEmbed12, qDot, cmProject]
      ring
  have hCMOR : ∀ (M : Matrix (Fin 3) (Fin 3) ℂ) (W : YmQuat) (k : ℝ),
      qNormSq W = 1 →
      let rNew := qOverRelax W qOne
      qNormSq rNew = 1 ∧
      (cmProject M 0 1 = qScale k W →
        (Matrix.trace (cmEmbed01 rNew * M)).re = (Matrix.trace M).re) ∧
      (cmProject M 0 2 = qScale k W →
        (Matrix.trace (cmEmbed02 rNew * M)).re = (Matrix.trace M).re) ∧
      (cmProject M 1 2 = qScale k W →
        (Matrix.trace (cmEmbed12 rNew * M)).re = (Matrix.trace M).re) := by
    intro M W k hW rNew
    have hOneNorm : qNormSq qOne = 1 := by unfold qNormSq qOne; norm_num
    have hrNorm : qNormSq rNew = 1 := by
      dsimp only [rNew]
      rw [(hOR W qOne hW).2.1, hOneNorm]
    have hDotEq : qDot rNew (qScale k W) = qDot qOne (qScale k W) := by
      dsimp only [rNew]
      rw [(hOR W qOne hW).1]
      unfold qDot qSub qScale qOne
      have hW' : W.a0 ^ 2 + W.a1 ^ 2 + W.a2 ^ 2 + W.a3 ^ 2 = 1 := hW
      linear_combination (2 * k * W.a0) * hW'
    have hTrM : (Matrix.trace M).re = (M 0 0).re + (M 1 1).re + (M 2 2).re := by
      simp only [Matrix.trace, Matrix.diag, Fin.sum_univ_three, Complex.add_re]
    refine ⟨hrNorm, ?_, ?_, ?_⟩
    · intro hP
      rw [(hCMProj M rNew).1, hP, hDotEq, ← hP, hTrM]
      unfold qDot qOne cmProject; ring
    · intro hP
      rw [(hCMProj M rNew).2.1, hP, hDotEq, ← hP, hTrM]
      unfold qDot qOne cmProject; ring
    · intro hP
      rw [(hCMProj M rNew).2.2, hP, hDotEq, ← hP, hTrM]
      unfold qDot qOne cmProject; ring
  exact ⟨hQAlg, hOR, hCMProj, hCMOR⟩


/-! ## Section 3: Exact Creutz-Ratio Perimeter & Corner Cancellation Theorem -/

/-- Exact Creutz ratio `χ(R, T) = -ln((W(R,T) W(R-1,T-1)) / (W(R,T-1) W(R-1,T)))`. -/
noncomputable def f8CreutzRatio (W : ℝ → ℝ → ℝ) (R T : ℝ) : ℝ :=
  -Real.log ((W R T * W (R - 1) (T - 1)) / (W R (T - 1) * W (R - 1) T))

/-- Area-law + perimeter + corner Wilson-loop ansatz `exp(-(σ R T + μ (R + T) + c0))`. -/
noncomputable def f8WilsonAreaPerim (σ μ c0 R T : ℝ) : ℝ :=
  Real.exp (-(σ * R * T + μ * (R + T) + c0))

/-- Headline 3: Exact Creutz-ratio perimeter/corner cancellation theorem:
    1. For ANY `σ, μ, c0, R, T : ℝ`, `f8CreutzRatio (f8WilsonAreaPerim σ μ c0) R T = σ`,
       cancelling BOTH the perimeter term `μ (R + T)` AND the corner/self-energy constant `c0`;
    2. For ANY factorized positive smearing/perimeter weights `W(R, T) = exp(-σ R T) * f(R) * g(T)`
       (`f > 0, g > 0`), `f8CreutzRatio W R T = σ` identically;
    3. On 4D `D_4` equilateral-rhombus loops (`Area(R, T) = √3 · R · T`),
       `f8CreutzRatio (f8WilsonAreaPerim (σ * √3) μ c0) R T / √3 = σ`. -/
theorem thm_f8_ym_creutz_ratio_perimeter_corner_cancellation :
    (∀ σ μ c0 R T : ℝ,
      f8CreutzRatio (f8WilsonAreaPerim σ μ c0) R T = σ) ∧
    (∀ (σ R T : ℝ) (f g : ℝ → ℝ),
      0 < f R → 0 < f (R - 1) → 0 < g T → 0 < g (T - 1) →
      f8CreutzRatio (fun r t => Real.exp (-(σ * r * t)) * f r * g t) R T = σ) ∧
    (∀ σ μ c0 R T : ℝ,
      f8CreutzRatio (f8WilsonAreaPerim (σ * Real.sqrt 3) μ c0) R T / Real.sqrt 3 = σ) := by
  have hBase : ∀ σ μ c0 R T : ℝ, f8CreutzRatio (f8WilsonAreaPerim σ μ c0) R T = σ := by
    intro σ μ c0 R T
    unfold f8CreutzRatio f8WilsonAreaPerim
    have hNum :
        Real.exp (-(σ * R * T + μ * (R + T) + c0)) *
          Real.exp (-(σ * (R - 1) * (T - 1) + μ * ((R - 1) + (T - 1)) + c0)) =
        Real.exp (-(σ * (2 * R * T - R - T + 1) + μ * (2 * R + 2 * T - 2) + 2 * c0)) := by
      rw [← Real.exp_add]; congr 1; ring
    have hDen :
        Real.exp (-(σ * R * (T - 1) + μ * (R + (T - 1)) + c0)) *
          Real.exp (-(σ * (R - 1) * T + μ * ((R - 1) + T) + c0)) =
        Real.exp (-(σ * (2 * R * T - R - T) + μ * (2 * R + 2 * T - 2) + 2 * c0)) := by
      rw [← Real.exp_add]; congr 1; ring
    rw [hNum, hDen, ← Real.exp_sub, Real.log_exp]
    ring
  have hGen : ∀ (σ R T : ℝ) (f g : ℝ → ℝ),
      0 < f R → 0 < f (R - 1) → 0 < g T → 0 < g (T - 1) →
      f8CreutzRatio (fun r t => Real.exp (-(σ * r * t)) * f r * g t) R T = σ := by
    intro σ R T f g hfR hfR1 hgT hgT1
    unfold f8CreutzRatio
    have hRatio :
        ((Real.exp (-(σ * R * T)) * f R * g T) *
          (Real.exp (-(σ * (R - 1) * (T - 1))) * f (R - 1) * g (T - 1))) /
        ((Real.exp (-(σ * R * (T - 1))) * f R * g (T - 1)) *
          (Real.exp (-(σ * (R - 1) * T)) * f (R - 1) * g T)) =
        Real.exp (-σ) := by
      have hf1 : f R ≠ 0 := ne_of_gt hfR
      have hf2 : f (R - 1) ≠ 0 := ne_of_gt hfR1
      have hg1 : g T ≠ 0 := ne_of_gt hgT
      have hg2 : g (T - 1) ≠ 0 := ne_of_gt hgT1
      have hNumE : Real.exp (-(σ * R * T)) * Real.exp (-(σ * (R - 1) * (T - 1))) =
          Real.exp (-(σ * (2 * R * T - R - T + 1))) := by
        rw [← Real.exp_add]; congr 1; ring
      have hDenE : Real.exp (-(σ * R * (T - 1))) * Real.exp (-(σ * (R - 1) * T)) =
          Real.exp (-(σ * (2 * R * T - R - T))) := by
        rw [← Real.exp_add]; congr 1; ring
      have hSub : Real.exp (-(σ * (2 * R * T - R - T + 1))) /
          Real.exp (-(σ * (2 * R * T - R - T))) = Real.exp (-σ) := by
        rw [← Real.exp_sub]; congr 1; ring
      calc ((Real.exp (-(σ * R * T)) * f R * g T) *
              (Real.exp (-(σ * (R - 1) * (T - 1))) * f (R - 1) * g (T - 1))) /
            ((Real.exp (-(σ * R * (T - 1))) * f R * g (T - 1)) *
              (Real.exp (-(σ * (R - 1) * T)) * f (R - 1) * g T))
          = (Real.exp (-(σ * R * T)) * Real.exp (-(σ * (R - 1) * (T - 1)))) /
              (Real.exp (-(σ * R * (T - 1))) * Real.exp (-(σ * (R - 1) * T))) := by
                field_simp [hf1, hf2, hg1, hg2]
        _ = Real.exp (-σ) := by rw [hNumE, hDenE, hSub]
    rw [hRatio, Real.log_exp]; ring
  have hRhomb : ∀ σ μ c0 R T : ℝ,
      f8CreutzRatio (f8WilsonAreaPerim (σ * Real.sqrt 3) μ c0) R T / Real.sqrt 3 = σ := by
    intro σ μ c0 R T
    rw [hBase]
    have hs3 : Real.sqrt 3 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num))
    field_simp [hs3]
  exact ⟨hBase, hGen, hRhomb⟩


/-! ## Section 4: Universal 1-Loop & 2-Loop Asymptotic Scaling & RG Physical-Ratio Invariance -/

/-- Exact 1-loop pure `SU(N_c)` Yang-Mills beta-function coefficient `b_0(N_c) = 11 N_c / (48 π²)`. -/
noncomputable def f8YmBeta0 (Nc : ℕ) : ℝ :=
  (11 * (Nc : ℝ)) / (48 * Real.pi ^ 2)

/-- Exact 2-loop pure `SU(N_c)` Yang-Mills beta-function coefficient `b_1(N_c) = 34 N_c² / (3 (16 π²)²)`. -/
noncomputable def f8YmBeta1 (Nc : ℕ) : ℝ :=
  (34 * (Nc : ℝ) ^ 2) / (3 * (16 * Real.pi ^ 2) ^ 2)

/-- Exact 2-loop universal asymptotic scaling relation
    `a(g) Λ = (b_0 g²)^{-b_1 / (2 b_0²)} exp(-1 / (2 b_0 g²))`
    expressed via `Real.exp` and `Real.log` for `g² > 0`. -/
noncomputable def f8YmAsympSpacing (Nc : ℕ) (gSq : ℝ) : ℝ :=
  Real.exp (-(f8YmBeta1 Nc / (2 * f8YmBeta0 Nc ^ 2)) * Real.log (f8YmBeta0 Nc * gSq) -
    1 / (2 * f8YmBeta0 Nc * gSq))

private theorem f8_sqrt_sq_mul {a σ : ℝ} (ha : 0 ≤ a) (hσ : 0 ≤ σ) :
    Real.sqrt (a ^ 2 * σ) = a * Real.sqrt σ := by
  have h1 : 0 ≤ Real.sqrt (a ^ 2 * σ) := Real.sqrt_nonneg _
  have h2 : 0 ≤ a * Real.sqrt σ := mul_nonneg ha (Real.sqrt_nonneg _)
  have hsq1 : Real.sqrt (a ^ 2 * σ) ^ 2 = a ^ 2 * σ := Real.sq_sqrt (mul_nonneg (sq_nonneg a) hσ)
  have hsq2 : (a * Real.sqrt σ) ^ 2 = a ^ 2 * σ := by
    rw [mul_pow, Real.sq_sqrt hσ]
  nlinarith

/-- Headline 4: Exact 1-loop & 2-loop pure `SU(N_c)` asymptotic scaling theorem:
    1. `f8YmBeta0 Nc = Frontier.frYmBeta0 Nc`, strict positivity `0 < b_0(N_c)` and `0 < b_1(N_c)`
       for all `Nc ≥ 1`, and the exact `N_c`-independent universal 2-loop exponent
       `b_1(N_c) / (2 b_0(N_c)²) = 51 / 121`;
    2. Strict positivity `0 < a(g) Λ` for all `g² > 0`, and unconditional exponential vanishing
       `∀ ε > 0, ∃ δ > 0, ∀ g², 0 < g² → g² < δ → a(g) Λ < ε` as `g² → 0⁺`;
    3. Exact RG scale invariance of the dimensionless physical glueball-to-string-tension ratio
       `(a m_phys) / √(a² σ_phys) = m_phys / √σ_phys` under any uniform lattice rescaling `a ↦ λ a`. -/
theorem thm_f8_ym_two_loop_asymptotic_scaling_and_rg_invariance :
    (∀ Nc : ℕ, f8YmBeta0 Nc = Frontier.frYmBeta0 Nc) ∧
    (∀ Nc : ℕ, Nc ≥ 1 →
      0 < f8YmBeta0 Nc ∧
      0 < f8YmBeta1 Nc ∧
      f8YmBeta1 Nc / (2 * f8YmBeta0 Nc ^ 2) = 51 / 121) ∧
    (∀ Nc : ℕ, Nc ≥ 1 → ∀ gSq : ℝ, 0 < gSq → 0 < f8YmAsympSpacing Nc gSq) ∧
    (∀ Nc : ℕ, Nc ≥ 1 → ∀ ε : ℝ, 0 < ε →
      ∃ δ : ℝ, 0 < δ ∧ ∀ gSq : ℝ, 0 < gSq → gSq < δ → f8YmAsympSpacing Nc gSq < ε) ∧
    (∀ mPhys σPhys a lam : ℝ, 0 < σPhys → 0 < a → 0 < lam →
      (a * mPhys) / Real.sqrt (a ^ 2 * σPhys) = mPhys / Real.sqrt σPhys ∧
      ((lam * a) * mPhys) / Real.sqrt ((lam * a) ^ 2 * σPhys) =
        (a * mPhys) / Real.sqrt (a ^ 2 * σPhys)) := by
  have hEqB0 : ∀ Nc : ℕ, f8YmBeta0 Nc = Frontier.frYmBeta0 Nc := fun _ => rfl
  have hCoefs : ∀ Nc : ℕ, Nc ≥ 1 →
      0 < f8YmBeta0 Nc ∧ 0 < f8YmBeta1 Nc ∧ f8YmBeta1 Nc / (2 * f8YmBeta0 Nc ^ 2) = 51 / 121 := by
    intro Nc hNc
    have hNcPos : (0 : ℝ) < (Nc : ℝ) := by exact_mod_cast (by omega : 0 < Nc)
    have hPiPos : (0 : ℝ) < Real.pi := Real.pi_pos
    have hB0Pos : 0 < f8YmBeta0 Nc := by unfold f8YmBeta0; positivity
    have hB1Pos : 0 < f8YmBeta1 Nc := by unfold f8YmBeta1; positivity
    have hExpRatio : f8YmBeta1 Nc / (2 * f8YmBeta0 Nc ^ 2) = 51 / 121 := by
      unfold f8YmBeta1 f8YmBeta0
      have hNcNe : (Nc : ℝ) ≠ 0 := ne_of_gt hNcPos
      have hPiNe : Real.pi ≠ 0 := ne_of_gt hPiPos
      field_simp [hNcNe, hPiNe]
      ring
    exact ⟨hB0Pos, hB1Pos, hExpRatio⟩
  have hPos : ∀ Nc : ℕ, Nc ≥ 1 → ∀ gSq : ℝ, 0 < gSq → 0 < f8YmAsympSpacing Nc gSq := by
    intro Nc _ gSq _
    unfold f8YmAsympSpacing
    exact Real.exp_pos _
  have hVanish : ∀ Nc : ℕ, Nc ≥ 1 → ∀ ε : ℝ, 0 < ε →
      ∃ δ : ℝ, 0 < δ ∧ ∀ gSq : ℝ, 0 < gSq → gSq < δ → f8YmAsympSpacing Nc gSq < ε := by
    intro Nc hNc ε hε
    rcases hCoefs Nc hNc with ⟨hB0Pos, _, hRat⟩
    set b0 : ℝ := f8YmBeta0 Nc
    set γ : ℝ := 51 / 121
    set C : ℝ := γ * Real.log (4 * γ)
    set B : ℝ := |C| + |Real.log ε| + 1
    have hBPos : 0 < B := by
      dsimp only [B]
      linarith [abs_nonneg C, abs_nonneg (Real.log ε)]
    set δ : ℝ := 1 / (4 * b0 * B)
    have hδPos : 0 < δ := by dsimp only [δ]; positivity
    refine ⟨δ, hδPos, ?_⟩
    intro gSq hg0 hgLt
    unfold f8YmAsympSpacing
    rw [hRat]
    change Real.exp (-γ * Real.log (b0 * gSq) - 1 / (2 * b0 * gSq)) < ε
    rw [← Real.exp_log hε]
    apply Real.exp_lt_exp.mpr
    have huPos : 0 < b0 * gSq := mul_pos hB0Pos hg0
    have h4gPos : (0 : ℝ) < 4 * γ := by dsimp only [γ]; norm_num
    have hArgPos : 0 < 1 / (4 * γ * (b0 * gSq)) := div_pos (by norm_num) (mul_pos h4gPos huPos)
    have hLogBd : Real.log (1 / (4 * γ * (b0 * gSq))) ≤ 1 / (4 * γ * (b0 * gSq)) - 1 :=
      Real.log_le_sub_one_of_pos hArgPos
    have hLogSplit :
        Real.log (1 / (4 * γ * (b0 * gSq))) = -(Real.log (4 * γ) + Real.log (b0 * gSq)) := by
      rw [one_div, Real.log_inv, Real.log_mul (ne_of_gt h4gPos) (ne_of_gt huPos)]
    rw [hLogSplit] at hLogBd
    have hγPos : (0 : ℝ) < γ := by dsimp only [γ]; norm_num
    have hMul := mul_le_mul_of_nonneg_left hLogBd (le_of_lt hγPos)
    have hSimp : γ * (1 / (4 * γ * (b0 * gSq)) - 1) = 1 / (4 * b0 * gSq) - γ := by
      have hγNe : γ ≠ 0 := ne_of_gt hγPos
      have hbNe : b0 ≠ 0 := ne_of_gt hB0Pos
      have hgNe : gSq ≠ 0 := ne_of_gt hg0
      field_simp [hγNe, hbNe, hgNe]
    have hExpand : γ * -(Real.log (4 * γ) + Real.log (b0 * gSq)) = -C - γ * Real.log (b0 * gSq) := by
      dsimp only [C]; ring
    rw [hExpand, hSimp] at hMul
    have hNegLogBd : -γ * Real.log (b0 * gSq) ≤ C + 1 / (4 * b0 * gSq) - γ := by
      linarith
    have hExpBd :
        -γ * Real.log (b0 * gSq) - 1 / (2 * b0 * gSq) ≤ C - 1 / (4 * b0 * gSq) := by
      have hHalf : 1 / (4 * b0 * gSq) - 1 / (2 * b0 * gSq) = -(1 / (4 * b0 * gSq)) := by
        have hbNe : b0 ≠ 0 := ne_of_gt hB0Pos
        have hgNe : gSq ≠ 0 := ne_of_gt hg0
        field_simp [hbNe, hgNe]
        ring
      linarith [hNegLogBd, hHalf, hγPos]
    have hInvGt : B < 1 / (4 * b0 * gSq) := by
      have h4bgPos : 0 < 4 * b0 * gSq := by positivity
      rw [lt_div_iff₀ h4bgPos]
      have h1 : 0 < 4 * b0 * B := by positivity
      have h2 : gSq * (4 * b0 * B) < 1 := (lt_div_iff₀ h1).mp hgLt
      have hComm : B * (4 * b0 * gSq) = gSq * (4 * b0 * B) := by ring
      linarith
    have hCLe : C ≤ |C| := le_abs_self C
    have hNegLogLe : -Real.log ε ≤ |Real.log ε| := neg_le_abs (Real.log ε)
    have hCSubB : C - B < Real.log ε := by
      dsimp only [B]
      linarith
    linarith
  have hRG : ∀ mPhys σPhys a lam : ℝ, 0 < σPhys → 0 < a → 0 < lam →
      (a * mPhys) / Real.sqrt (a ^ 2 * σPhys) = mPhys / Real.sqrt σPhys ∧
      ((lam * a) * mPhys) / Real.sqrt ((lam * a) ^ 2 * σPhys) =
        (a * mPhys) / Real.sqrt (a ^ 2 * σPhys) := by
    intro mPhys σPhys a lam hσ ha hlam
    have h1 : (a * mPhys) / Real.sqrt (a ^ 2 * σPhys) = mPhys / Real.sqrt σPhys := by
      rw [f8_sqrt_sq_mul (le_of_lt ha) (le_of_lt hσ)]
      have haNe : a ≠ 0 := ne_of_gt ha
      have hsNe : Real.sqrt σPhys ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr hσ)
      field_simp [haNe, hsNe]
    have h2 : ((lam * a) * mPhys) / Real.sqrt ((lam * a) ^ 2 * σPhys) = mPhys / Real.sqrt σPhys := by
      have hlaPos : 0 < lam * a := mul_pos hlam ha
      rw [f8_sqrt_sq_mul (le_of_lt hlaPos) (le_of_lt hσ)]
      have hlaNe : lam * a ≠ 0 := ne_of_gt hlaPos
      have hsNe : Real.sqrt σPhys ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr hσ)
      field_simp [hlaNe, hsNe]
    exact ⟨h1, h2.trans h1.symm⟩
  exact ⟨hEqB0, hCoefs, hPos, hVanish, hRG⟩


/-! ## Section 5: `D_4` vs `ℤ⁴` Tree-Level Propagator `O(a²)` Symanzik Rotational Isotropy -/

/-- Squared Euclidean 4-momentum `|p|² = p_0² + p_1² + p_2² + p_3²`. -/
def f8MomSq (p : Fin 4 → ℝ) : ℝ :=
  p 0 ^ 2 + p 1 ^ 2 + p 2 ^ 2 + p 3 ^ 2

/-- Hypercubic `ℤ⁴` lattice Laplacian `L_{ℤ⁴}(p) = ∑_μ 2 (1 - cos(p_μ))`. -/
noncomputable def f8Z4LaplacianR (p : Fin 4 → ℝ) : ℝ :=
  ∑ μ : Fin 4, 2 * (1 - Real.cos (p μ))

/-- `D_4` tree-level propagator denominator through `O(a² p⁴)`: `|p|² - (a² / 12) (|p|²)²`. -/
noncomputable def f8D4PropDenom4 (a : ℝ) (p : Fin 4 → ℝ) : ℝ :=
  f8MomSq p - (a ^ 2 / 12) * (f8MomSq p) ^ 2

/-- `ℤ⁴` tree-level propagator denominator through `O(a² p⁴)`: `|p|² - (a² / 12) ∑_μ p_μ⁴`. -/
noncomputable def f8Z4PropDenom4 (a : ℝ) (p : Fin 4 → ℝ) : ℝ :=
  f8MomSq p - (a ^ 2 / 12) * ∑ μ : Fin 4, p μ ^ 4

private theorem f8_nonneg_of_hasDerivAt_nonneg (g g' : ℝ → ℝ) (hg0 : g 0 = 0)
    (hD : ∀ t : ℝ, HasDerivAt g (g' t) t) (hPos : ∀ t : ℝ, 0 ≤ t → 0 ≤ g' t) :
    ∀ x : ℝ, 0 ≤ x → 0 ≤ g x := by
  intro x hx
  exact image_le_of_deriv_right_le_deriv_boundary
    (f := fun _ : ℝ => (0 : ℝ)) (f' := fun _ : ℝ => (0 : ℝ))
    (B := g) (B' := g') (a := 0) (b := x)
    (fun t _ => (hasDerivAt_const t (0 : ℝ)).continuousAt.continuousWithinAt)
    (fun t _ => (hasDerivAt_const t (0 : ℝ)).hasDerivWithinAt)
    (by rw [hg0])
    (fun t _ => (hD t).continuousAt.continuousWithinAt)
    (fun t _ => (hD t).hasDerivWithinAt)
    (fun t ht => hPos t ht.1)
    ⟨hx, le_rfl⟩

private theorem f8_one_sub_cos_taylor4_bounds (x : ℝ) :
    0 ≤ (1 - Real.cos x) - (x ^ 2 / 2 - x ^ 4 / 24) ∧
    (1 - Real.cos x) - (x ^ 2 / 2 - x ^ 4 / 24) ≤ x ^ 6 / 720 := by
  have hCosLe1 : ∀ t : ℝ, Real.cos t ≤ 1 := fun t => by
    have h := Real.sin_sq_add_cos_sq t
    nlinarith [sq_nonneg (Real.sin t)]
  have hg1 : ∀ t : ℝ, 0 ≤ t → 0 ≤ t - Real.sin t :=
    f8_nonneg_of_hasDerivAt_nonneg
      (fun t => t - Real.sin t) (fun t => 1 - Real.cos t) (by simp)
      (fun t => (hasDerivAt_id t).sub (Real.hasDerivAt_sin t))
      (fun t _ => by linarith [hCosLe1 t])
  have hg2 : ∀ t : ℝ, 0 ≤ t → 0 ≤ t ^ 2 / 2 - (1 - Real.cos t) :=
    f8_nonneg_of_hasDerivAt_nonneg
      (fun t => t ^ 2 / 2 - (1 - Real.cos t)) (fun t => t - Real.sin t) (by simp)
      (fun t => by
        have h := ((hasDerivAt_pow 2 t).div_const 2).sub
          ((hasDerivAt_const t (1 : ℝ)).sub (Real.hasDerivAt_cos t))
        refine h.congr_deriv ?_
        simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]; ring)
      hg1
  have hg3 : ∀ t : ℝ, 0 ≤ t → 0 ≤ Real.sin t - t + t ^ 3 / 6 :=
    f8_nonneg_of_hasDerivAt_nonneg
      (fun t => Real.sin t - t + t ^ 3 / 6) (fun t => t ^ 2 / 2 - (1 - Real.cos t)) (by simp)
      (fun t => by
        have h := ((Real.hasDerivAt_sin t).sub (hasDerivAt_id t)).add
          ((hasDerivAt_pow 3 t).div_const 6)
        refine h.congr_deriv ?_
        simp only [Nat.cast_ofNat, Nat.reduceSub]; ring)
      hg2
  have hg4 : ∀ t : ℝ, 0 ≤ t → 0 ≤ (1 - Real.cos t) - (t ^ 2 / 2 - t ^ 4 / 24) :=
    f8_nonneg_of_hasDerivAt_nonneg
      (fun t => (1 - Real.cos t) - (t ^ 2 / 2 - t ^ 4 / 24))
      (fun t => Real.sin t - t + t ^ 3 / 6) (by simp)
      (fun t => by
        have h := ((hasDerivAt_const t (1 : ℝ)).sub (Real.hasDerivAt_cos t)).sub
          (((hasDerivAt_pow 2 t).div_const 2).sub ((hasDerivAt_pow 4 t).div_const 24))
        refine h.congr_deriv ?_
        simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]; ring)
      hg3
  have hg5 : ∀ t : ℝ, 0 ≤ t → 0 ≤ t - t ^ 3 / 6 + t ^ 5 / 120 - Real.sin t :=
    f8_nonneg_of_hasDerivAt_nonneg
      (fun t => t - t ^ 3 / 6 + t ^ 5 / 120 - Real.sin t)
      (fun t => (1 - Real.cos t) - (t ^ 2 / 2 - t ^ 4 / 24)) (by simp)
      (fun t => by
        have h := (((hasDerivAt_id t).sub ((hasDerivAt_pow 3 t).div_const 6)).add
          ((hasDerivAt_pow 5 t).div_const 120)).sub (Real.hasDerivAt_sin t)
        refine h.congr_deriv ?_
        simp only [Nat.cast_ofNat, Nat.reduceSub]; ring)
      hg4
  have hg6 : ∀ t : ℝ, 0 ≤ t → 0 ≤ (t ^ 2 / 2 - t ^ 4 / 24 + t ^ 6 / 720) - (1 - Real.cos t) :=
    f8_nonneg_of_hasDerivAt_nonneg
      (fun t => (t ^ 2 / 2 - t ^ 4 / 24 + t ^ 6 / 720) - (1 - Real.cos t))
      (fun t => t - t ^ 3 / 6 + t ^ 5 / 120 - Real.sin t) (by simp)
      (fun t => by
        have h := ((((hasDerivAt_pow 2 t).div_const 2).sub ((hasDerivAt_pow 4 t).div_const 24)).add
          ((hasDerivAt_pow 6 t).div_const 720)).sub
          ((hasDerivAt_const t (1 : ℝ)).sub (Real.hasDerivAt_cos t))
        refine h.congr_deriv ?_
        simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]; ring)
      hg5
  rcases le_total 0 x with hx | hx
  · exact ⟨hg4 x hx, by linarith [hg6 x hx]⟩
  · have hnx : 0 ≤ -x := by linarith
    have h4 := hg4 (-x) hnx
    have h6 := hg6 (-x) hnx
    have h2 : (-x) ^ 2 = x ^ 2 := by ring
    have h4p : (-x) ^ 4 = x ^ 4 := by ring
    have h6p : (-x) ^ 6 = x ^ 6 := by ring
    rw [Real.cos_neg, h2, h4p] at h4
    rw [Real.cos_neg, h2, h4p, h6p] at h6
    exact ⟨by linarith, by linarith⟩

/-- Headline 5: Exact `D_4` vs `ℤ⁴` tree-level propagator `O(a²)` Symanzik rotational-isotropy theorem:
    1. Unconditional real-analytic `O(p⁶)` remainder envelope for BOTH `D_4` (bridged to
       `Frontier.thm_u3_euclidean_os_wick_isotropic_dispersion`) and `ℤ⁴`:
       `0 ≤ L_{ℤ⁴}(p) - (|p|² - (1/12) ∑ p_μ⁴) ≤ (1/360) ∑ p_μ⁶`;
    2. Exact `O(a²)` rotational isotropy of the `D_4` tree-level propagator: for ANY equal-norm
       momenta `|p|² = |q|²`, `1 / f8D4PropDenom4 a p = 1 / f8D4PropDenom4 a q` identically;
    3. Sharp contrast on equal-norm momenta `p_axis = (2k, 0, 0, 0)` vs `p_body = (k, k, k, k)`
       (`|p_axis|² = |p_body|² = 4 k²`): `D_4` has ZERO `O(a²)` splitting whereas `ℤ⁴` carries
       the nonzero anisotropic splitting `f8Z4PropDenom4 a p_body - f8Z4PropDenom4 a p_axis = a² k⁴ > 0`
       and `1 / f8Z4PropDenom4 a p_axis ≠ 1 / f8Z4PropDenom4 a p_body` whenever both are positive. -/
theorem thm_f8_ym_d4_vs_z4_propagator_symanzik_isotropy :
    (∀ p : Fin 4 → ℝ,
      0 ≤ Frontier.frD4LaplacianR p - f8D4PropDenom4 1 p ∧
      0 ≤ f8Z4LaplacianR p - f8Z4PropDenom4 1 p ∧
      f8Z4LaplacianR p - f8Z4PropDenom4 1 p ≤ (1 / 360 : ℝ) * ∑ μ : Fin 4, p μ ^ 6) ∧
    (∀ (a : ℝ) (p q : Fin 4 → ℝ),
      f8MomSq p = f8MomSq q →
      f8D4PropDenom4 a p = f8D4PropDenom4 a q ∧
      1 / f8D4PropDenom4 a p = 1 / f8D4PropDenom4 a q) ∧
    (∀ a k : ℝ, 0 < a → k ≠ 0 →
      let pAxis : Fin 4 → ℝ := ![2 * k, 0, 0, 0]
      let pBody : Fin 4 → ℝ := ![k, k, k, k]
      f8MomSq pAxis = 4 * k ^ 2 ∧
      f8MomSq pBody = 4 * k ^ 2 ∧
      f8D4PropDenom4 a pAxis = f8D4PropDenom4 a pBody ∧
      f8Z4PropDenom4 a pBody - f8Z4PropDenom4 a pAxis = a ^ 2 * k ^ 4 ∧
      0 < a ^ 2 * k ^ 4 ∧
      (0 < f8Z4PropDenom4 a pAxis → 0 < f8Z4PropDenom4 a pBody →
        1 / f8Z4PropDenom4 a pAxis ≠ 1 / f8Z4PropDenom4 a pBody)) := by
  have hEnv : ∀ p : Fin 4 → ℝ,
      0 ≤ Frontier.frD4LaplacianR p - f8D4PropDenom4 1 p ∧
      0 ≤ f8Z4LaplacianR p - f8Z4PropDenom4 1 p ∧
      f8Z4LaplacianR p - f8Z4PropDenom4 1 p ≤ (1 / 360 : ℝ) * ∑ μ : Fin 4, p μ ^ 6 := by
    intro p
    have hD4 := (Frontier.thm_u3_euclidean_os_wick_isotropic_dispersion.2.2.1 p).1
    have hD4Eq : f8D4PropDenom4 1 p = f8MomSq p - (1 / 12 : ℝ) * (f8MomSq p) ^ 2 := by
      unfold f8D4PropDenom4; ring
    have hZ4Diff :
        f8Z4LaplacianR p - f8Z4PropDenom4 1 p =
        2 * ∑ μ : Fin 4, ((1 - Real.cos (p μ)) - (p μ ^ 2 / 2 - p μ ^ 4 / 24)) := by
      unfold f8Z4LaplacianR f8Z4PropDenom4 f8MomSq
      simp only [Fin.sum_univ_four]
      ring
    refine ⟨by rw [hD4Eq]; exact hD4, ?_, ?_⟩
    · rw [hZ4Diff]
      apply mul_nonneg (by norm_num)
      exact Finset.sum_nonneg fun μ _ => (f8_one_sub_cos_taylor4_bounds (p μ)).1
    · rw [hZ4Diff]
      have hSumLe :
          (∑ μ : Fin 4, ((1 - Real.cos (p μ)) - (p μ ^ 2 / 2 - p μ ^ 4 / 24))) ≤
          ∑ μ : Fin 4, p μ ^ 6 / 720 :=
        Finset.sum_le_sum fun μ _ => (f8_one_sub_cos_taylor4_bounds (p μ)).2
      rw [← Finset.sum_div] at hSumLe
      linarith
  have hIso : ∀ (a : ℝ) (p q : Fin 4 → ℝ),
      f8MomSq p = f8MomSq q →
      f8D4PropDenom4 a p = f8D4PropDenom4 a q ∧
      1 / f8D4PropDenom4 a p = 1 / f8D4PropDenom4 a q := by
    intro a p q hEq
    have hD : f8D4PropDenom4 a p = f8D4PropDenom4 a q := by
      unfold f8D4PropDenom4; rw [hEq]
    exact ⟨hD, by rw [hD]⟩
  have hContrast : ∀ a k : ℝ, 0 < a → k ≠ 0 →
      let pAxis : Fin 4 → ℝ := ![2 * k, 0, 0, 0]
      let pBody : Fin 4 → ℝ := ![k, k, k, k]
      f8MomSq pAxis = 4 * k ^ 2 ∧
      f8MomSq pBody = 4 * k ^ 2 ∧
      f8D4PropDenom4 a pAxis = f8D4PropDenom4 a pBody ∧
      f8Z4PropDenom4 a pBody - f8Z4PropDenom4 a pAxis = a ^ 2 * k ^ 4 ∧
      0 < a ^ 2 * k ^ 4 ∧
      (0 < f8Z4PropDenom4 a pAxis → 0 < f8Z4PropDenom4 a pBody →
        1 / f8Z4PropDenom4 a pAxis ≠ 1 / f8Z4PropDenom4 a pBody) := by
    intro a k ha hk pAxis pBody
    have hAxSq : f8MomSq pAxis = 4 * k ^ 2 := by
      simp [f8MomSq, pAxis]; ring
    have hBdSq : f8MomSq pBody = 4 * k ^ 2 := by
      simp [f8MomSq, pBody]; ring
    have hD4Eq : f8D4PropDenom4 a pAxis = f8D4PropDenom4 a pBody := by
      unfold f8D4PropDenom4; rw [hAxSq, hBdSq]
    have hZ4Diff : f8Z4PropDenom4 a pBody - f8Z4PropDenom4 a pAxis = a ^ 2 * k ^ 4 := by
      unfold f8Z4PropDenom4
      rw [hAxSq, hBdSq]
      simp [Fin.sum_univ_four, pAxis, pBody]
      ring
    have hk2Pos : 0 < k ^ 2 := sq_pos_of_ne_zero hk
    have hSplitPos : 0 < a ^ 2 * k ^ 4 := by
      have ha2 : 0 < a ^ 2 := sq_pos_of_pos ha
      have hk4 : 0 < k ^ 4 := by nlinarith
      exact mul_pos ha2 hk4
    refine ⟨hAxSq, hBdSq, hD4Eq, hZ4Diff, hSplitPos, ?_⟩
    intro hP1 hP2 hEqInv
    have hDenEq : f8Z4PropDenom4 a pAxis = f8Z4PropDenom4 a pBody := by
      have h1 : f8Z4PropDenom4 a pAxis ≠ 0 := ne_of_gt hP1
      have h2 : f8Z4PropDenom4 a pBody ≠ 0 := ne_of_gt hP2
      have hCross : (1 / f8Z4PropDenom4 a pAxis) * (f8Z4PropDenom4 a pAxis * f8Z4PropDenom4 a pBody) =
          (1 / f8Z4PropDenom4 a pBody) * (f8Z4PropDenom4 a pAxis * f8Z4PropDenom4 a pBody) := by
        rw [hEqInv]
      field_simp [h1, h2] at hCross
      linarith
    linarith
  exact ⟨hEnv, hIso, hContrast⟩


/-! ## Section 6: Exact Clay Continuum-Limit Scope Boundary Theorem -/

/-- Headline 6: Exact Clay Yang-Mills continuum-limit scope boundary theorem:
    1. **Sufficiency:** If lattice spacing `a n > 0` and lattice transfer-matrix gap `m_lat n > 0`
       satisfy a uniform physical lower bound `m_lat n ≥ c * a n` (`c > 0`, `∀ n ≥ N_0`), then the
       physical mass gap satisfies `m_lat n / a n ≥ c > 0` for all `n ≥ N_0`;
    2. **Sharp Non-Implication Counterexample (Why Finite-`β` Gap + `a(β) → 0` Alone Is Insufficient):**
       Explicitly constructs `a n = 1 / (n + 1) > 0` (`∀ ε > 0, ∃ N, ∀ n ≥ N, a n < ε`) together
       with TWO sequences that BOTH have strictly positive lattice gap `m_lat n > 0` at every finite
       `n`: `m_massive n = c * a n` maintains physical gap `c > 0`, whereas `m_gapless n = (a n)²`
       has `m_gapless n > 0` for ALL `n` yet its physical continuum gap `m_gapless n / a n = a n`
       vanishes (`< ε` for all `n ≥ N`) in the continuum limit;
    3. **Dimensionless Ratio Bridge (Connecting Monte Carlo `m_{0++} / √σ` to Clay):**
       If `σ_lat n / (a n)² ≥ σ_0 > 0` AND `m_lat n / √(σ_lat n) ≥ R_0 > 0`, then
       `m_lat n / a n ≥ R_0 * √σ_0 > 0`. -/
theorem thm_f8_ym_clay_continuum_gap_scope_boundary :
    (∀ (a mLat : ℕ → ℝ) (c : ℝ) (N0 : ℕ),
      0 < c → (∀ n, 0 < a n) → (∀ n, n ≥ N0 → c * a n ≤ mLat n) →
      ∀ n, n ≥ N0 → c ≤ mLat n / a n) ∧
    (∀ c : ℝ, 0 < c →
      let a : ℕ → ℝ := fun n => 1 / ((n : ℝ) + 1)
      let mMassive : ℕ → ℝ := fun n => c * a n
      let mGapless : ℕ → ℝ := fun n => (a n) ^ 2
      (∀ n, 0 < a n ∧ 0 < mMassive n ∧ 0 < mGapless n) ∧
      (∀ n, mMassive n / a n = c) ∧
      (∀ ε : ℝ, 0 < ε → ∃ N : ℕ, ∀ n : ℕ, n ≥ N → a n < ε ∧ mGapless n / a n < ε)) ∧
    (∀ (a mLat σLat σ0 R0 : ℝ),
      0 < a → 0 < σLat → 0 < σ0 → 0 < R0 →
      σ0 ≤ σLat / a ^ 2 → R0 ≤ mLat / Real.sqrt σLat →
      R0 * Real.sqrt σ0 ≤ mLat / a) := by
  have hSuff : ∀ (a mLat : ℕ → ℝ) (c : ℝ) (N0 : ℕ),
      0 < c → (∀ n, 0 < a n) → (∀ n, n ≥ N0 → c * a n ≤ mLat n) →
      ∀ n, n ≥ N0 → c ≤ mLat n / a n := by
    intro a mLat c N0 _ ha hBd n hn
    exact (le_div_iff₀ (ha n)).mpr (hBd n hn)
  have hCounter : ∀ c : ℝ, 0 < c →
      let a : ℕ → ℝ := fun n => 1 / ((n : ℝ) + 1)
      let mMassive : ℕ → ℝ := fun n => c * a n
      let mGapless : ℕ → ℝ := fun n => (a n) ^ 2
      (∀ n, 0 < a n ∧ 0 < mMassive n ∧ 0 < mGapless n) ∧
      (∀ n, mMassive n / a n = c) ∧
      (∀ ε : ℝ, 0 < ε → ∃ N : ℕ, ∀ n : ℕ, n ≥ N → a n < ε ∧ mGapless n / a n < ε) := by
    intro c hc a mMassive mGapless
    have haPos : ∀ n : ℕ, 0 < a n := fun n => by
      dsimp only [a]; positivity
    have hAllPos : ∀ n : ℕ, 0 < a n ∧ 0 < mMassive n ∧ 0 < mGapless n := fun n => by
      have ha := haPos n
      exact ⟨ha, mul_pos hc ha, sq_pos_of_pos ha⟩
    have hMassEq : ∀ n : ℕ, mMassive n / a n = c := fun n => by
      dsimp only [mMassive]
      have haNe : a n ≠ 0 := ne_of_gt (haPos n)
      field_simp [haNe]
    have hVan : ∀ ε : ℝ, 0 < ε → ∃ N : ℕ, ∀ n : ℕ, n ≥ N → a n < ε ∧ mGapless n / a n < ε := by
      intro ε hε
      rcases exists_nat_gt (1 / ε) with ⟨N, hN⟩
      refine ⟨N, fun n hn => ?_⟩
      have hNLe : (N : ℝ) ≤ (n : ℝ) := by exact_mod_cast hn
      have hDenPos : (0 : ℝ) < (n : ℝ) + 1 := by positivity
      have haLt : a n < ε := by
        dsimp only [a]
        rw [div_lt_iff₀ hDenPos]
        have h1 : 1 / ε < (n : ℝ) + 1 := by linarith
        have h2 : 1 < ((n : ℝ) + 1) * ε := (div_lt_iff₀ hε).mp h1
        have hComm : ε * ((n : ℝ) + 1) = ((n : ℝ) + 1) * ε := by ring
        linarith
      have hGapEq : mGapless n / a n = a n := by
        dsimp only [mGapless]
        have haNe : a n ≠ 0 := ne_of_gt (haPos n)
        field_simp [haNe]
      exact ⟨haLt, by rw [hGapEq]; exact haLt⟩
    exact ⟨hAllPos, hMassEq, hVan⟩
  have hBridge : ∀ (a mLat σLat σ0 R0 : ℝ),
      0 < a → 0 < σLat → 0 < σ0 → 0 < R0 →
      σ0 ≤ σLat / a ^ 2 → R0 ≤ mLat / Real.sqrt σLat →
      R0 * Real.sqrt σ0 ≤ mLat / a := by
    intro a mLat σLat σ0 R0 ha hσLat hσ0 hR0 hSigBd hRatBd
    have hSqPos : 0 < Real.sqrt σLat := Real.sqrt_pos.mpr hσLat
    have h1 : R0 * Real.sqrt σLat ≤ mLat := (le_div_iff₀ hSqPos).mp hRatBd
    have h2 : a ^ 2 * σ0 ≤ σLat := by
      have ha2 : 0 < a ^ 2 := sq_pos_of_pos ha
      have h : σ0 * a ^ 2 ≤ σLat := (le_div_iff₀ ha2).mp hSigBd
      have hComm : a ^ 2 * σ0 = σ0 * a ^ 2 := by ring
      linarith
    have hSqrtLe : a * Real.sqrt σ0 ≤ Real.sqrt σLat := by
      have h := Real.sqrt_le_sqrt h2
      rwa [f8_sqrt_sq_mul (le_of_lt ha) (le_of_lt hσ0)] at h
    have h3 : R0 * (a * Real.sqrt σ0) ≤ R0 * Real.sqrt σLat :=
      mul_le_mul_of_nonneg_left hSqrtLe (le_of_lt hR0)
    have hAssoc : (R0 * Real.sqrt σ0) * a = R0 * (a * Real.sqrt σ0) := by ring
    have h4 : (R0 * Real.sqrt σ0) * a ≤ mLat := by linarith
    exact (le_div_iff₀ ha).mpr h4
  exact ⟨hSuff, hCounter, hBridge⟩

end Frontier8
end Vibe

end
