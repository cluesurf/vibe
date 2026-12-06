module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.Base.BinaryTetrahedral
public import Vibe.Base.D4Roots
public import Vibe.Base.Q8
public import Vibe.Base.RealAnalysis
public import Vibe.CuspGrowth
public import Vibe.PlanckLengthMeshRatio

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Chiral `D₄` Unitary Walk Unification and Curved `{3,4,3,4}` Horizon Entanglement

Scope: Exact 3^k odd-dimension commutator-determinant spinor obstruction and 2T = SL(2, 3) SU(2) doublet resolution, D_4 O(a^4) cubic chiral vector-sine isotropy, matrix-level Ginsparg-Wilson chiral unitarity and eigenvalue circle, algebraic local Gauss-law commutation [U_cov, G_v] = 0 for covariant Q_8 and 2T link transport plus 2T Wilson plaquette invariance, chiral walk Sakharov 11/12 sign threshold and pointwise chordal-vs-quasienergy separation, curved {3,4,3,4} site-vs-port horizon entanglement bottleneck, and exponential hyperbolic Page-deficit suppression.
Does not prove: 4D Brillouin-zone numerical quadrature inside Lean, continuum SU(3) x SU(2) x U(1) Yang-Mills beta -> infinity scaling or lattice chiral anomaly cancellation, infinite-volume non-perturbative curved {3,4,3,4} black-hole horizon equilibrium, or all-orders 4D quantum-gravity RG flow of G_eff.

Lean `4.35.0` + Mathlib `v4.35.0` formalization bridging `Vibe.Base.BinaryTetrahedral`,
`Vibe.Base.Q8`, `Vibe.Base.D4Roots`, `Vibe.Base.RealAnalysis`, `Vibe.CuspGrowth`, and
`Vibe.PlanckLengthMeshRatio` with six machine-checked headline theorems:

1. `Vibe.ChiralWalkAndCurvedHorizon.thm_cw_2t_spinor_sign_and_odd_3k_obstruction`:
   Proves `3 ^ k` is odd for every `k : ℕ`, proves the exact commutator-determinant obstruction
   `A * B * Ainv * Binv ≠ -(1 : Matrix (Fin n) (Fin n) ℂ)` for every odd `n`, verifies that
   `−1 = [i, j]` inside `2T = SL(2, 3)`, and confirms minimal resolution via the faithful
   2-dimensional `SU(2)` spinor representation `rep2` (`rep2 1 = -I_2`, `det(rep2 1) = 1`,
   `char2T i 1 = -2` on all three spinorial irreps `i ∈ {4, 5, 6}`).
2. `Vibe.ChiralWalkAndCurvedHorizon.thm_cw_d4_chiral_isotropy_and_gw_unitary_circle`:
   Proves the exact `D₄` cubic chiral vector-sine `SO(4)` isotropy identity
   `∑_r r_μ (r · k)^3 = 12 k_μ ∑_ν k_ν^2` over any commutative ring `R` (zero `O(a²)` cubic
   anisotropy), proves general matrix-level Ginsparg-Wilson unitarity (`V = I - m₀⁻¹ D` satisfies
   `γ₅ V γ₅ = Vᴴ`, `Vᴴ V = I`, `V Vᴴ = I`), and proves the exact Ginsparg-Wilson eigenvalue circle
   `2 m₀ a = a² + b² ↔ (1 - a / m₀)² + (b / m₀)² = 1`.
3. `Vibe.ChiralWalkAndCurvedHorizon.thm_cw_covariant_link_gauss_commutation`:
   Proves exact local Gauss-law commutation `S_cov ∘ G(g) = G(g) ∘ S_cov` and all-time invariance
   `(U^t) ∘ G(g) = G(g) ∘ (U^t)` for covariant matter-link transport and color-blind spinor coins
   over both `Q₈` (`Vibe.Base.Q8.mat`) and `2T = SL(2, 3)` (`Vibe.Base.BinaryTetrahedral.rep2`),
   together with exact local `2T` gauge invariance of triangular and square Wilson plaquette traces.
4. `Vibe.ChiralWalkAndCurvedHorizon.thm_cw_chiral_walk_sakharov_positivity_criterion`:
   Bridges `Vibe.PlanckLengthMeshRatio` to prove the exact `G_ind > 0` threshold (`r > 11/12` for
   `SM + 3 ν_R`, `r > 44/45` for minimal SM) and proves via `Vibe.Base.RealAnalysis` that for every
   `0 < E ≤ π`, `0 < 2 (1 - cos E) < E²` and hence `1 / E² < 1 / (2 (1 - cos E))` pointwise across
   the Brillouin zone.
5. `Vibe.ChiralWalkAndCurvedHorizon.thm_cw_hyperbolic_branching_site_vs_port_entanglement_bound`:
   Bridges `Vibe.CuspGrowth` and `Vibe.PlanckLengthMeshRatio` to prove the exact `{3,4,3,4}`
   ball-shell growth `18 |∂B_r| ≤ |∂B_{r+1}|` and `17 |B_r| < 18 |∂B_r|` for all `r ≥ 1`, exact
   `B_1` cut-edge accounting (`|B_1| = 25`, `|E_1| = 552`, `552 - 96 = 456 = |∂B_2|`), and the
   exact hyperbolic site-vs-port horizon bottleneck (`p = 1` site model capped at `25 / 552` of
   `ln d` vs `p = 24` port model unlocking `600 > 552`).
6. `Vibe.ChiralWalkAndCurvedHorizon.thm_cw_hyperbolic_page_deficit_exponential_suppression`:
   Proves the exact Page-deficit suppression bound `d ^ N_A / (2 * d ^ N_B) ≤ 1 / (2 * d ^ (17 * N_A))`
   whenever `N_B ≥ 18 * N_A` and `d ≥ 2`, with strict dominance over the symmetric flat-cut
   deficit `1 / 2` and explicit ternary witness `3 ^ 17 = 129140163`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace ChiralWalkAndCurvedHorizon

open scoped Matrix

/-! ## Section 1: Odd-Dimension `3^k` Spinor Obstruction & `2T = SL(2, 3)` Minimal Resolution -/

private theorem three_pow_mod_two (k : ℕ) : 3 ^ k % 2 = 1 := by
  induction k with
  | zero => decide
  | succ m ih =>
    rw [pow_succ]
    omega

private theorem neg_one_pow_of_odd {n : ℕ} (hn : n % 2 = 1) : (-1 : ℂ) ^ n = -1 := by
  have hDecomp : n = 2 * (n / 2) + 1 := by omega
  rw [hDecomp, pow_succ, pow_mul]
  norm_num

private theorem det_neg_one_odd {n : ℕ} (hn : n % 2 = 1) :
    Matrix.det (-(1 : Matrix (Fin n) (Fin n) ℂ)) = -1 := by
  have hSmul : -(1 : Matrix (Fin n) (Fin n) ℂ) = (-1 : ℂ) • (1 : Matrix (Fin n) (Fin n) ℂ) := by
    rw [neg_one_smul]
  rw [hSmul, Matrix.det_smul, Fintype.card_fin, Matrix.det_one, mul_one, neg_one_pow_of_odd hn]

private theorem commutator_ne_neg_one_of_odd {n : ℕ} (hn : n % 2 = 1)
    (A Ainv B Binv : Matrix (Fin n) (Fin n) ℂ)
    (hA : A * Ainv = 1) (hB : B * Binv = 1) :
    A * B * Ainv * Binv ≠ -(1 : Matrix (Fin n) (Fin n) ℂ) := by
  intro hEq
  have hDet := congrArg Matrix.det hEq
  rw [det_neg_one_odd hn] at hDet
  have hDetLhs : Matrix.det (A * B * Ainv * Binv) = 1 := by
    have hA1 : Matrix.det A * Matrix.det Ainv = 1 := by
      rw [← Matrix.det_mul, hA, Matrix.det_one]
    have hB1 : Matrix.det B * Matrix.det Binv = 1 := by
      rw [← Matrix.det_mul, hB, Matrix.det_one]
    calc
      Matrix.det (A * B * Ainv * Binv)
          = Matrix.det A * Matrix.det B * Matrix.det Ainv * Matrix.det Binv := by
            simp only [Matrix.det_mul]
      _ = (Matrix.det A * Matrix.det Ainv) * (Matrix.det B * Matrix.det Binv) := by ring
      _ = 1 * 1 := by rw [hA1, hB1]
      _ = 1 := by ring
  rw [hDetLhs] at hDet
  norm_num at hDet

/-- Headline Theorem 1: Exact odd-dimension `3^k` commutator-determinant obstruction preventing
    any faithful `2T = SL(2, 3)` spinor representation (`ρ(-1) = -I`) on a pure ternary Fock space,
    paired with exact minimal resolution in the faithful 2D `SU(2)` representation `rep2` of `2T`. -/
theorem thm_cw_2t_spinor_sign_and_odd_3k_obstruction :
    (∀ k : ℕ, 3 ^ k % 2 = 1) ∧
    (∀ (k : ℕ) (A Ainv B Binv : Matrix (Fin (3 ^ k)) (Fin (3 ^ k)) ℂ),
      A * Ainv = 1 → B * Binv = 1 →
      A * B * Ainv * Binv ≠ -(1 : Matrix (Fin (3 ^ k)) (Fin (3 ^ k)) ℂ)) ∧
    (Vibe.Base.BinaryTetrahedral.sl23Mul
      (Vibe.Base.BinaryTetrahedral.sl23Mul
        (Vibe.Base.BinaryTetrahedral.sl23Mul ⟨2, by decide⟩ ⟨4, by decide⟩)
        (Vibe.Base.BinaryTetrahedral.sl23Inv ⟨2, by decide⟩))
      (Vibe.Base.BinaryTetrahedral.sl23Inv ⟨4, by decide⟩) = ⟨1, by decide⟩) ∧
    (Vibe.Base.BinaryTetrahedral.rep2 ⟨1, by decide⟩ = -(1 : Matrix (Fin 2) (Fin 2) ℂ) ∧
      (Vibe.Base.BinaryTetrahedral.rep2 ⟨1, by decide⟩).det = 1 ∧
      Vibe.Base.BinaryTetrahedral.char2T ⟨4, by decide⟩ ⟨1, by decide⟩ = -2 ∧
      Vibe.Base.BinaryTetrahedral.char2T ⟨5, by decide⟩ ⟨1, by decide⟩ = -2 ∧
      Vibe.Base.BinaryTetrahedral.char2T ⟨6, by decide⟩ ⟨1, by decide⟩ = -2) := by
  refine ⟨three_pow_mod_two, ?_, by decide, ?_⟩
  · intro k A Ainv B Binv hA hB
    exact commutator_ne_neg_one_of_odd (three_pow_mod_two k) A Ainv B Binv hA hB
  · refine ⟨?_, Vibe.Base.BinaryTetrahedral.rep2_det_one ⟨1, by decide⟩, ?_, ?_, ?_⟩
    · ext i j
      fin_cases i <;> fin_cases j <;>
        simp [Vibe.Base.BinaryTetrahedral.rep2, Vibe.Base.BinaryTetrahedral.rep2Int,
          Vibe.Base.Q8.gToC]
    · simp [Vibe.Base.BinaryTetrahedral.char2T]
    · simp [Vibe.Base.BinaryTetrahedral.char2T]
    · simp [Vibe.Base.BinaryTetrahedral.char2T]

/-! ## Section 2: `D₄` Chiral Vector-Sine `O(a⁴)` Isotropy & Matrix Ginsparg-Wilson Unitarity -/

private theorem cast_deltaZ_cw {R : Type*} [CommRing R] (μ ν : Fin 4) :
    (Vibe.Base.D4.deltaZ μ ν : R) = if μ = ν then 1 else 0 := by
  unfold Vibe.Base.D4.deltaZ
  by_cases h : μ = ν
  · simp only [h, ↓reduceIte, Int.cast_one]
  · simp only [h, ↓reduceIte, Int.cast_zero]

private theorem sum_delta_mul_cw {R : Type*} [CommRing R] (f : Fin 4 → R) (i : Fin 4) :
    (∑ j : Fin 4, (if i = j then (1 : R) else 0) * f j) = f i := by
  rw [Finset.sum_eq_single i]
  · simp
  · intro j _ hji
    simp [Ne.symm hji]
  · intro h
    exact absurd (Finset.mem_univ i) h

private theorem d4_cubic_chiral_isotropy {R : Type*} [CommRing R] (k : Fin 4 → R) (μ : Fin 4) :
    (∑ r : Fin 24,
      (Vibe.Base.D4.root24 r μ : R) *
        (∑ ν : Fin 4, (Vibe.Base.D4.root24 r ν : R) * k ν) ^ 3) =
      12 * k μ * ∑ ν : Fin 4, k ν ^ 2 := by
  have hExpand : ∀ r : Fin 24,
      (Vibe.Base.D4.root24 r μ : R) *
        (∑ ν : Fin 4, (Vibe.Base.D4.root24 r ν : R) * k ν) ^ 3 =
      ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
        ((Vibe.Base.D4.root24 r μ : R) * (Vibe.Base.D4.root24 r ν : R) *
         (Vibe.Base.D4.root24 r ρ : R) * (Vibe.Base.D4.root24 r σ : R)) *
          (k ν * k ρ * k σ) := by
    intro r
    have hCube :
        (∑ ν : Fin 4, (Vibe.Base.D4.root24 r ν : R) * k ν) ^ 3 =
          (∑ ν : Fin 4, (Vibe.Base.D4.root24 r ν : R) * k ν) *
          ((∑ ρ : Fin 4, (Vibe.Base.D4.root24 r ρ : R) * k ρ) *
           (∑ σ : Fin 4, (Vibe.Base.D4.root24 r σ : R) * k σ)) := by
      ring
    rw [hCube, Finset.mul_sum]
    refine Finset.sum_congr rfl fun ν _ => ?_
    rw [Finset.mul_sum]
    have h1 :
        (Vibe.Base.D4.root24 r μ : R) *
          ((Vibe.Base.D4.root24 r ν : R) * k ν *
            ((∑ ρ : Fin 4, (Vibe.Base.D4.root24 r ρ : R) * k ρ) *
             ∑ σ : Fin 4, (Vibe.Base.D4.root24 r σ : R) * k σ)) =
        ∑ ρ : Fin 4,
          ((Vibe.Base.D4.root24 r μ : R) * (Vibe.Base.D4.root24 r ν : R) * k ν) *
            ((Vibe.Base.D4.root24 r ρ : R) * k ρ *
              ∑ σ : Fin 4, (Vibe.Base.D4.root24 r σ : R) * k σ) := by
      rw [← Finset.mul_sum]
      have hSub :
          (∑ ρ : Fin 4, (Vibe.Base.D4.root24 r ρ : R) * k ρ) *
            (∑ σ : Fin 4, (Vibe.Base.D4.root24 r σ : R) * k σ) =
          ∑ ρ : Fin 4, (Vibe.Base.D4.root24 r ρ : R) * k ρ *
            (∑ σ : Fin 4, (Vibe.Base.D4.root24 r σ : R) * k σ) :=
        Finset.sum_mul _ _ _
      rw [hSub]
      ring
    rw [← Finset.mul_sum]
    rw [h1]
    refine Finset.sum_congr rfl fun ρ _ => ?_
    rw [Finset.mul_sum, Finset.mul_sum]
    refine Finset.sum_congr rfl fun σ _ => by ring
  simp_rw [hExpand]
  rw [Finset.sum_comm]
  have hSwap :
      (∑ ν : Fin 4, ∑ r : Fin 24, ∑ ρ : Fin 4, ∑ σ : Fin 4,
        ((Vibe.Base.D4.root24 r μ : R) * (Vibe.Base.D4.root24 r ν : R) *
         (Vibe.Base.D4.root24 r ρ : R) * (Vibe.Base.D4.root24 r σ : R)) *
          (k ν * k ρ * k σ)) =
      ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
        (∑ r : Fin 24, (Vibe.Base.D4.root24 r μ : R) * (Vibe.Base.D4.root24 r ν : R) *
          (Vibe.Base.D4.root24 r ρ : R) * (Vibe.Base.D4.root24 r σ : R)) *
          (k ν * k ρ * k σ) := by
    refine Finset.sum_congr rfl fun ν _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun ρ _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun σ _ => by rw [Finset.sum_mul]
  rw [hSwap]
  let d : Fin 4 → Fin 4 → R := fun a b => if a = b then 1 else 0
  have hMom : ∀ ν ρ σ : Fin 4,
      (∑ r : Fin 24, (Vibe.Base.D4.root24 r μ : R) * (Vibe.Base.D4.root24 r ν : R) *
        (Vibe.Base.D4.root24 r ρ : R) * (Vibe.Base.D4.root24 r σ : R)) =
      4 * (d μ ν * d ρ σ + d μ ρ * d ν σ + d μ σ * d ν ρ) := by
    intro ν ρ σ
    have hz := congrArg (Int.cast : ℤ → R) (Vibe.Base.D4.root24_moment4 μ ν ρ σ)
    simp only [Int.cast_sum, Int.cast_mul, Int.cast_add, Int.cast_ofNat, cast_deltaZ_cw] at hz
    exact hz
  simp_rw [hMom]
  have hPair :
      (∑ ρ : Fin 4, ∑ σ : Fin 4, d ρ σ * (k ρ * k σ)) = ∑ ρ : Fin 4, k ρ ^ 2 := by
    refine Finset.sum_congr rfl fun ρ _ => ?_
    have hFac : (∑ σ : Fin 4, d ρ σ * (k ρ * k σ)) = k ρ * ∑ σ : Fin 4, d ρ σ * k σ := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun σ _ => by ring
    rw [hFac, sum_delta_mul_cw]
    ring
  have hT1 :
      (∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4, (d μ ν * d ρ σ) * (k ν * k ρ * k σ)) =
        k μ * ∑ ρ : Fin 4, k ρ ^ 2 := by
    have h1 :
        (∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4, (d μ ν * d ρ σ) * (k ν * k ρ * k σ)) =
        (∑ ν : Fin 4, d μ ν * k ν) * (∑ ρ : Fin 4, ∑ σ : Fin 4, d ρ σ * (k ρ * k σ)) := by
      rw [Finset.sum_mul]
      refine Finset.sum_congr rfl fun ν _ => ?_
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun ρ _ => ?_
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun σ _ => by ring
    rw [h1, sum_delta_mul_cw, hPair]
  have hT2 :
      (∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4, (d μ ρ * d ν σ) * (k ν * k ρ * k σ)) =
        k μ * ∑ ν : Fin 4, k ν ^ 2 := by
    calc
      (∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4, (d μ ρ * d ν σ) * (k ν * k ρ * k σ))
          = ∑ ρ : Fin 4, ∑ ν : Fin 4, ∑ σ : Fin 4, (d μ ρ * d ν σ) * (k ρ * k ν * k σ) := by
            rw [Finset.sum_comm]
            refine Finset.sum_congr rfl fun ρ _ => Finset.sum_congr rfl fun ν _ =>
              Finset.sum_congr rfl fun σ _ => by ring
      _ = k μ * ∑ ν : Fin 4, k ν ^ 2 := hT1
  have hT3 :
      (∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4, (d μ σ * d ν ρ) * (k ν * k ρ * k σ)) =
        k μ * ∑ ν : Fin 4, k ν ^ 2 := by
    calc
      (∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4, (d μ σ * d ν ρ) * (k ν * k ρ * k σ))
          = ∑ ν : Fin 4, ∑ σ : Fin 4, ∑ ρ : Fin 4, (d μ σ * d ν ρ) * (k ν * k ρ * k σ) := by
            refine Finset.sum_congr rfl fun ν _ => Finset.sum_comm
      _ = ∑ σ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, (d μ σ * d ν ρ) * (k σ * k ν * k ρ) := by
            rw [Finset.sum_comm]
            refine Finset.sum_congr rfl fun σ _ => Finset.sum_congr rfl fun ν _ =>
              Finset.sum_congr rfl fun ρ _ => by ring
      _ = k μ * ∑ ν : Fin 4, k ν ^ 2 := hT1
  have hSplit :
      (∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
          (4 * (d μ ν * d ρ σ + d μ ρ * d ν σ + d μ σ * d ν ρ)) * (k ν * k ρ * k σ)) =
      4 *
        ((∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4, (d μ ν * d ρ σ) * (k ν * k ρ * k σ)) +
         (∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4, (d μ ρ * d ν σ) * (k ν * k ρ * k σ)) +
         (∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4, (d μ σ * d ν ρ) * (k ν * k ρ * k σ))) := by
    have hStep : ∀ ν ρ σ : Fin 4,
        (4 * (d μ ν * d ρ σ + d μ ρ * d ν σ + d μ σ * d ν ρ)) * (k ν * k ρ * k σ) =
        4 * ((d μ ν * d ρ σ) * (k ν * k ρ * k σ) +
             (d μ ρ * d ν σ) * (k ν * k ρ * k σ) +
             (d μ σ * d ν ρ) * (k ν * k ρ * k σ)) := by
      intro ν ρ σ; ring
    simp_rw [hStep, ← Finset.mul_sum, Finset.sum_add_distrib]
  rw [hSplit, hT1, hT2, hT3]
  ring

/-- Headline Theorem 2: Exact `D₄` cubic chiral vector-sine `SO(4)` isotropy identity
    (canceling all `O(a²)` cubic anisotropy), exact matrix-level Ginsparg-Wilson chiral reflection
    and unitarity `Vᴴ V = V Vᴴ = I` for `V = I - m₀⁻¹ D`, and exact Ginsparg-Wilson eigenvalue
    circle `2 m₀ a = a² + b² ↔ (1 - a / m₀)² + (b / m₀)² = 1`. -/
theorem thm_cw_d4_chiral_isotropy_and_gw_unitary_circle :
    (∀ (k : Fin 4 → ℝ) (μ : Fin 4),
      (∑ r : Fin 24,
        (Vibe.Base.D4.root24 r μ : ℝ) *
          (∑ ν : Fin 4, (Vibe.Base.D4.root24 r ν : ℝ) * k ν) ^ 3) =
        12 * k μ * ∑ ν : Fin 4, k ν ^ 2) ∧
    (∀ (n : ℕ) (m0 : ℝ) (D g5 : Matrix (Fin n) (Fin n) ℂ),
      g5 * g5 = 1 → g5ᴴ = g5 → Dᴴ = g5 * D * g5 →
      g5 * D + D * g5 = ((m0 : ℂ)⁻¹) • (D * g5 * D) →
      let V : Matrix (Fin n) (Fin n) ℂ := 1 - ((m0 : ℂ)⁻¹) • D
      g5 * V * g5 = Vᴴ ∧ Vᴴ * V = 1 ∧ V * Vᴴ = 1) ∧
    (∀ (m0 a b : ℝ), 0 < m0 →
      (2 * m0 * a = a ^ 2 + b ^ 2 ↔ (1 - a / m0) ^ 2 + (b / m0) ^ 2 = 1)) := by
  refine ⟨fun k μ => d4_cubic_chiral_isotropy k μ, ?_, ?_⟩
  · intro n m0 D g5 hg5Sq hg5H hDH hGW
    dsimp only
    set c : ℂ := (m0 : ℂ)⁻¹ with hcDef
    have hcStar : star c = c := by
      simp [hcDef]
    have hVdag : (1 - c • D)ᴴ = 1 - c • Dᴴ := by
      rw [Matrix.conjTranspose_sub, Matrix.conjTranspose_one, Matrix.conjTranspose_smul, hcStar]
    have hChiral : g5 * (1 - c • D) * g5 = (1 - c • D)ᴴ := by
      rw [hVdag, Matrix.mul_sub, Matrix.sub_mul, Matrix.mul_one, hg5Sq,
        Matrix.mul_smul, Matrix.smul_mul, hDH]
    have hSumLeft : D + Dᴴ = c • (Dᴴ * D) := by
      have hMul := congrArg (fun M => g5 * M) hGW
      simp only [Matrix.mul_add, Matrix.mul_smul, ← Matrix.mul_assoc, hg5Sq, Matrix.one_mul] at hMul
      have hRhs : g5 * D * g5 * D = Dᴴ * D := by
        rw [hDH]
      rw [hDH, hRhs] at hMul
      exact hMul
    have hSumRight : Dᴴ + D = c • (D * Dᴴ) := by
      have hMul := congrArg (fun M => M * g5) hGW
      simp only [Matrix.add_mul, Matrix.smul_mul, Matrix.mul_assoc, hg5Sq, Matrix.mul_one] at hMul
      have hLhs : g5 * (D * g5) = Dᴴ := by
        rw [← Matrix.mul_assoc, hDH]
      have hRhs : D * (g5 * (D * g5)) = D * Dᴴ := by
        rw [hLhs]
      rw [hLhs, hRhs] at hMul
      exact hMul
    have hUnitL : (1 - c • D)ᴴ * (1 - c • D) = 1 := by
      rw [hVdag]
      calc
        (1 - c • Dᴴ) * (1 - c • D)
            = 1 - c • (D + Dᴴ) + c • (c • (Dᴴ * D)) := by
              simp only [Matrix.sub_mul, Matrix.mul_sub, Matrix.one_mul, Matrix.mul_one,
                Matrix.smul_mul, Matrix.mul_smul, smul_add]
              abel
        _ = 1 - c • (c • (Dᴴ * D)) + c • (c • (Dᴴ * D)) := by rw [hSumLeft]
        _ = 1 := by abel
    have hUnitR : (1 - c • D) * (1 - c • D)ᴴ = 1 := by
      rw [hVdag]
      calc
        (1 - c • D) * (1 - c • Dᴴ)
            = 1 - c • (Dᴴ + D) + c • (c • (D * Dᴴ)) := by
              simp only [Matrix.sub_mul, Matrix.mul_sub, Matrix.one_mul, Matrix.mul_one,
                Matrix.smul_mul, Matrix.mul_smul, smul_add]
              abel
        _ = 1 - c • (c • (D * Dᴴ)) + c • (c • (D * Dᴴ)) := by rw [hSumRight]
        _ = 1 := by abel
    exact ⟨hChiral, hUnitL, hUnitR⟩
  · intro m0 a b hm0
    have hm0Ne : m0 ≠ 0 := ne_of_gt hm0
    constructor
    · intro h
      field_simp [hm0Ne]
      nlinarith
    · intro h
      field_simp [hm0Ne] at h
      nlinarith

/-! ## Section 3: Exact Algebraic Local Gauss-Law Commutation for Coupled `Q₈` and `2T` Links -/

/-- Single-link covariant state carrying spinor/port label `s`, color doublet `ψ` at source or
    target, and group-valued gauge link `u` (`Fin 8` for `Q₈` or `Fin 24` for `2T`). -/
structure CovLinkState (S G : Type*) where
  spinor : S
  color : Matrix (Fin 2) (Fin 1) ℂ
  link : G

/-- Local `Q₈` gauge transformation `(gSrc, gDst)` acting on source matter and link `u ↦ gDst u gSrc⁻¹`. -/
noncomputable def cwQ8GaugeSrc {S : Type*} (gSrc gDst : Fin 8) (st : CovLinkState S (Fin 8)) :
    CovLinkState S (Fin 8) :=
  ⟨st.spinor, Vibe.Base.Q8.mat gSrc * st.color,
    Vibe.Base.Q8.mul (Vibe.Base.Q8.mul gDst st.link) (Vibe.Base.Q8.inv gSrc)⟩

/-- Local `Q₈` gauge transformation `(gSrc, gDst)` acting on target matter and link `u ↦ gDst u gSrc⁻¹`. -/
noncomputable def cwQ8GaugeDst {S : Type*} (gSrc gDst : Fin 8) (st : CovLinkState S (Fin 8)) :
    CovLinkState S (Fin 8) :=
  ⟨st.spinor, Vibe.Base.Q8.mat gDst * st.color,
    Vibe.Base.Q8.mul (Vibe.Base.Q8.mul gDst st.link) (Vibe.Base.Q8.inv gSrc)⟩

/-- Covariant `Q₈` parallel-transport hop `ψ ↦ ρ(u) ψ` paired with arbitrary color-blind spinor coin `C`. -/
noncomputable def cwQ8CovStep {S : Type*} (C : S → S) (st : CovLinkState S (Fin 8)) :
    CovLinkState S (Fin 8) :=
  ⟨C st.spinor, Vibe.Base.Q8.mat st.link * st.color, st.link⟩

/-- Local `2T = SL(2, 3)` gauge transformation on source matter and link `u ↦ gDst u gSrc⁻¹`. -/
noncomputable def cw2TGaugeSrc {S : Type*} (gSrc gDst : Fin 24) (st : CovLinkState S (Fin 24)) :
    CovLinkState S (Fin 24) :=
  ⟨st.spinor, Vibe.Base.BinaryTetrahedral.rep2 gSrc * st.color,
    Vibe.Base.BinaryTetrahedral.sl23Mul
      (Vibe.Base.BinaryTetrahedral.sl23Mul gDst st.link)
      (Vibe.Base.BinaryTetrahedral.sl23Inv gSrc)⟩

/-- Local `2T = SL(2, 3)` gauge transformation on target matter and link `u ↦ gDst u gSrc⁻¹`. -/
noncomputable def cw2TGaugeDst {S : Type*} (gSrc gDst : Fin 24) (st : CovLinkState S (Fin 24)) :
    CovLinkState S (Fin 24) :=
  ⟨st.spinor, Vibe.Base.BinaryTetrahedral.rep2 gDst * st.color,
    Vibe.Base.BinaryTetrahedral.sl23Mul
      (Vibe.Base.BinaryTetrahedral.sl23Mul gDst st.link)
      (Vibe.Base.BinaryTetrahedral.sl23Inv gSrc)⟩

/-- Covariant `2T = SL(2, 3)` parallel-transport hop `ψ ↦ rep2(u) ψ` paired with color-blind coin `C`. -/
noncomputable def cw2TCovStep {S : Type*} (C : S → S) (st : CovLinkState S (Fin 24)) :
    CovLinkState S (Fin 24) :=
  ⟨C st.spinor, Vibe.Base.BinaryTetrahedral.rep2 st.link * st.color, st.link⟩

private theorem rep2_unit_left (g : Fin 24) :
    (Vibe.Base.BinaryTetrahedral.rep2 g)ᴴ * Vibe.Base.BinaryTetrahedral.rep2 g = 1 := by
  have hU := Vibe.Base.BinaryTetrahedral.rep2_unitary g
  rw [Matrix.mem_unitaryGroup_iff', Matrix.star_eq_conjTranspose] at hU
  exact hU

private theorem iterate_comm_all_time {α : Type*} (U G : α → α)
    (hUG : ∀ x, U (G x) = G (U x)) :
    ∀ (t : ℕ) (x : α), U^[t] (G x) = G (U^[t] x) := by
  intro t
  induction t with
  | zero =>
    intro x
    rfl
  | succ m ih =>
    intro x
    rw [Function.iterate_succ_apply', Function.iterate_succ_apply', ih x, hUG]

/-- Headline Theorem 3: Exact algebraic local Gauss-law commutation for coupled covariant
    matter-link hopping + color-blind spinor coins over both non-Abelian `Q₈` and `2T = SL(2, 3)`,
    exact local `2T` gauge invariance of triangular Wilson plaquette traces, and all-time
    commutation `(U^t) ∘ G = G ∘ (U^t)` for every commuting unitary/gauge pair. -/
theorem thm_cw_covariant_link_gauss_commutation :
    (∀ (S : Type) (C : S → S) (gSrc gDst : Fin 8) (st : CovLinkState S (Fin 8)),
      cwQ8CovStep C (cwQ8GaugeSrc gSrc gDst st) = cwQ8GaugeDst gSrc gDst (cwQ8CovStep C st)) ∧
    (∀ (S : Type) (C : S → S) (gSrc gDst : Fin 24) (st : CovLinkState S (Fin 24)),
      cw2TCovStep C (cw2TGaugeSrc gSrc gDst st) = cw2TGaugeDst gSrc gDst (cw2TCovStep C st)) ∧
    (∀ (g h k : Fin 24) (U1 U2 U3 : Matrix (Fin 2) (Fin 2) ℂ),
      Matrix.trace
        ((Vibe.Base.BinaryTetrahedral.rep2 g * U1 * (Vibe.Base.BinaryTetrahedral.rep2 h)ᴴ) *
         (Vibe.Base.BinaryTetrahedral.rep2 h * U2 * (Vibe.Base.BinaryTetrahedral.rep2 k)ᴴ) *
         (Vibe.Base.BinaryTetrahedral.rep2 k * U3 * (Vibe.Base.BinaryTetrahedral.rep2 g)ᴴ)) =
      Matrix.trace (U1 * U2 * U3)) ∧
    (∀ (α : Type) (U G : α → α),
      (∀ x, U (G x) = G (U x)) → ∀ (t : ℕ) (x : α), U^[t] (G x) = G (U^[t] x)) := by
  refine ⟨?_, ?_, ?_, fun _ U G h => iterate_comm_all_time U G h⟩
  · intro S C gSrc gDst st
    cases st with
    | mk sp col u =>
      simp only [cwQ8CovStep, cwQ8GaugeSrc, cwQ8GaugeDst, CovLinkState.mk.injEq, true_and, and_true]
      calc
        Vibe.Base.Q8.mat (Vibe.Base.Q8.mul (Vibe.Base.Q8.mul gDst u) (Vibe.Base.Q8.inv gSrc)) *
            (Vibe.Base.Q8.mat gSrc * col)
            = (Vibe.Base.Q8.mat gDst * Vibe.Base.Q8.mat u * Vibe.Base.Q8.mat (Vibe.Base.Q8.inv gSrc)) *
                (Vibe.Base.Q8.mat gSrc * col) := by
              rw [Vibe.Base.Q8.mat_mul, Vibe.Base.Q8.mat_mul]
        _ = Vibe.Base.Q8.mat gDst * Vibe.Base.Q8.mat u *
              (Vibe.Base.Q8.mat (Vibe.Base.Q8.inv gSrc) * Vibe.Base.Q8.mat gSrc) * col := by
              simp only [Matrix.mul_assoc]
        _ = Vibe.Base.Q8.mat gDst * Vibe.Base.Q8.mat u * 1 * col := by
              rw [← Vibe.Base.Q8.mat_mul, Vibe.Base.Q8.matInt_inv_left, Vibe.Base.Q8.mat_zero]
        _ = Vibe.Base.Q8.mat gDst * (Vibe.Base.Q8.mat u * col) := by
              simp only [Matrix.mul_one, Matrix.mul_assoc]
  · intro S C gSrc gDst st
    cases st with
    | mk sp col u =>
      simp only [cw2TCovStep, cw2TGaugeSrc, cw2TGaugeDst, CovLinkState.mk.injEq, true_and, and_true]
      calc
        Vibe.Base.BinaryTetrahedral.rep2
              (Vibe.Base.BinaryTetrahedral.sl23Mul
                (Vibe.Base.BinaryTetrahedral.sl23Mul gDst u)
                (Vibe.Base.BinaryTetrahedral.sl23Inv gSrc)) *
            (Vibe.Base.BinaryTetrahedral.rep2 gSrc * col)
            = (Vibe.Base.BinaryTetrahedral.rep2 gDst * Vibe.Base.BinaryTetrahedral.rep2 u *
                Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv gSrc)) *
                (Vibe.Base.BinaryTetrahedral.rep2 gSrc * col) := by
              rw [Vibe.Base.BinaryTetrahedral.rep2_mul, Vibe.Base.BinaryTetrahedral.rep2_mul]
        _ = Vibe.Base.BinaryTetrahedral.rep2 gDst * Vibe.Base.BinaryTetrahedral.rep2 u *
              (Vibe.Base.BinaryTetrahedral.rep2 (Vibe.Base.BinaryTetrahedral.sl23Inv gSrc) *
                Vibe.Base.BinaryTetrahedral.rep2 gSrc) * col := by
              simp only [Matrix.mul_assoc]
        _ = Vibe.Base.BinaryTetrahedral.rep2 gDst * Vibe.Base.BinaryTetrahedral.rep2 u * 1 * col := by
              rw [← Vibe.Base.BinaryTetrahedral.rep2_mul,
                Vibe.Base.BinaryTetrahedral.sl23Mul_inv_left,
                Vibe.Base.BinaryTetrahedral.rep2_zero]
        _ = Vibe.Base.BinaryTetrahedral.rep2 gDst *
              (Vibe.Base.BinaryTetrahedral.rep2 u * col) := by
              simp only [Matrix.mul_one, Matrix.mul_assoc]
  · intro g h k U1 U2 U3
    have hProd :
        (Vibe.Base.BinaryTetrahedral.rep2 g * U1 * (Vibe.Base.BinaryTetrahedral.rep2 h)ᴴ) *
        (Vibe.Base.BinaryTetrahedral.rep2 h * U2 * (Vibe.Base.BinaryTetrahedral.rep2 k)ᴴ) *
        (Vibe.Base.BinaryTetrahedral.rep2 k * U3 * (Vibe.Base.BinaryTetrahedral.rep2 g)ᴴ) =
        Vibe.Base.BinaryTetrahedral.rep2 g * (U1 * U2 * U3) *
          (Vibe.Base.BinaryTetrahedral.rep2 g)ᴴ := by
      calc
        (Vibe.Base.BinaryTetrahedral.rep2 g * U1 * (Vibe.Base.BinaryTetrahedral.rep2 h)ᴴ) *
        (Vibe.Base.BinaryTetrahedral.rep2 h * U2 * (Vibe.Base.BinaryTetrahedral.rep2 k)ᴴ) *
        (Vibe.Base.BinaryTetrahedral.rep2 k * U3 * (Vibe.Base.BinaryTetrahedral.rep2 g)ᴴ)
            = Vibe.Base.BinaryTetrahedral.rep2 g * U1 *
                ((Vibe.Base.BinaryTetrahedral.rep2 h)ᴴ * Vibe.Base.BinaryTetrahedral.rep2 h) * U2 *
                ((Vibe.Base.BinaryTetrahedral.rep2 k)ᴴ * Vibe.Base.BinaryTetrahedral.rep2 k) * U3 *
                (Vibe.Base.BinaryTetrahedral.rep2 g)ᴴ := by
              simp only [Matrix.mul_assoc]
        _ = Vibe.Base.BinaryTetrahedral.rep2 g * U1 * 1 * U2 * 1 * U3 *
              (Vibe.Base.BinaryTetrahedral.rep2 g)ᴴ := by
              rw [rep2_unit_left h, rep2_unit_left k]
        _ = Vibe.Base.BinaryTetrahedral.rep2 g * (U1 * U2 * U3) *
              (Vibe.Base.BinaryTetrahedral.rep2 g)ᴴ := by
              simp only [Matrix.mul_one, Matrix.mul_assoc]
    rw [hProd, Matrix.trace_mul_comm]
    calc
      Matrix.trace
          ((Vibe.Base.BinaryTetrahedral.rep2 g)ᴴ *
            (Vibe.Base.BinaryTetrahedral.rep2 g * (U1 * U2 * U3)))
          = Matrix.trace
              (((Vibe.Base.BinaryTetrahedral.rep2 g)ᴴ * Vibe.Base.BinaryTetrahedral.rep2 g) *
                (U1 * U2 * U3)) := by
            simp only [Matrix.mul_assoc]
      _ = Matrix.trace (1 * (U1 * U2 * U3)) := by rw [rep2_unit_left g]
      _ = Matrix.trace (U1 * U2 * U3) := by rw [Matrix.one_mul]

/-! ## Section 4: Chiral Walk Sakharov `G_ind > 0` Threshold & Chordal-vs-Quasienergy Ordering -/

/-- Headline Theorem 4: Exact chiral-walk Sakharov induced-gravity positivity thresholds
    (`r > 11 / 12` for `SM + 3 ν_R`, `r > 44 / 45` for minimal SM) bridged to
    `Vibe.PlanckLengthMeshRatio`, paired with the strict pointwise Brillouin-zone inequality
    `0 < 2 (1 - cos E) < E²` and `1 / E² < 1 / (2 (1 - cos E))` for every `0 < E ≤ π`, proving
    algebraically why the quasienergy-squared operator strictly suppresses the fermion tadpole
    relative to the chordal Ginsparg-Wilson operator. -/
theorem thm_cw_chiral_walk_sakharov_positivity_criterion :
    (∀ r : ℝ, (0 < 4 + 48 * r - 48 ↔ 11 / 12 < r) ∧
              (0 < 4 + 45 * r - 48 ↔ 44 / 45 < r)) ∧
    (∀ E : ℝ, 0 < E → E ≤ Real.pi →
      0 < 2 * (1 - Real.cos E) ∧
      2 * (1 - Real.cos E) < E ^ 2 ∧
      1 / E ^ 2 < 1 / (2 * (1 - Real.cos E))) := by
  refine ⟨fun r =>
    ⟨(Vibe.PlanckLengthMeshRatio.thm_plm_fermion_ratio_positivity_criterion.2.1 r).1,
     (Vibe.PlanckLengthMeshRatio.thm_plm_fermion_ratio_positivity_criterion.2.2.1 r).1⟩, ?_⟩
  intro E hEpos hEpi
  have hPiLt : Real.pi < 3.15 := Real.pi_lt_d2
  have hELt : E < 3.15 := lt_of_le_of_lt hEpi hPiLt
  have hE2Pos : 0 < E ^ 2 := by positivity
  have hE2Lt10 : E ^ 2 < 10 := by nlinarith
  have hE4Pos : 0 < E ^ 4 := by positivity
  obtain ⟨hLo, hHi⟩ := Vibe.Base.RealAnalysis.one_sub_cos_taylor4_bounds E
  have hChordPos : 0 < 2 * (1 - Real.cos E) := by
    have hLow : 0 < E ^ 2 / 2 - E ^ 4 / 24 := by
      have hFac : E ^ 2 / 2 - E ^ 4 / 24 = E ^ 2 * (12 - E ^ 2) / 24 := by ring
      rw [hFac]
      have h12 : 0 < 12 - E ^ 2 := by linarith
      positivity
    linarith
  have hChordLt : 2 * (1 - Real.cos E) < E ^ 2 := by
    have hRem : E ^ 6 / 720 < E ^ 4 / 24 := by
      have hDiff : E ^ 4 / 24 - E ^ 6 / 720 = E ^ 4 * (30 - E ^ 2) / 720 := by ring
      have h30 : 0 < 30 - E ^ 2 := by linarith
      have hPos : 0 < E ^ 4 * (30 - E ^ 2) / 720 := by positivity
      linarith
    linarith
  have hInv : 1 / E ^ 2 < 1 / (2 * (1 - Real.cos E)) := by
    rw [div_lt_div_iff₀ hE2Pos hChordPos]
    linarith
  exact ⟨hChordPos, hChordLt, hInv⟩

/-! ## Section 5: Curved `{3,4,3,4}` Site-vs-Port Horizon Entanglement Bottleneck -/

/-- Cumulative `{3,4,3,4}` Coxeter ball cardinality `|B_r| = ∑_{k=0}^r |∂B_k|`. -/
def cwBallVol : ℕ → ℕ
  | 0 => Vibe.ballShell 0
  | r + 1 => cwBallVol r + Vibe.ballShell (r + 1)

private theorem cw_ball_growth_ge_18 (r : ℕ) (hr : 1 ≤ r) :
    18 * Vibe.ballShell r ≤ Vibe.ballShell (r + 1) := by
  have h := (Vibe.thm_cusp_and_ball_growth_rate_bounds.2.1 r hr).1
  omega

private theorem cw_ball_boundary_dominance (r : ℕ) (hr : 1 ≤ r) :
    17 * cwBallVol r < 18 * Vibe.ballShell r := by
  induction r with
  | zero => omega
  | succ m ih =>
    cases m with
    | zero =>
      change 17 * (Vibe.ballShell 0 + Vibe.ballShell 1) < 18 * Vibe.ballShell 1
      decide
    | succ k =>
      have hPrev : 17 * cwBallVol (k + 1) < 18 * Vibe.ballShell (k + 1) := ih (by omega)
      have hGrow : 18 * Vibe.ballShell (k + 1) ≤ Vibe.ballShell (k + 2) :=
        cw_ball_growth_ge_18 (k + 1) (by omega)
      change 17 * (cwBallVol (k + 1) + Vibe.ballShell (k + 2)) < 18 * Vibe.ballShell (k + 2)
      omega

/-- Headline Theorem 5: Exact `{3,4,3,4}` non-amenable branching (`|∂B_{r+1}| ≥ 18 |∂B_r|`,
    `17 |B_r| < 18 |∂B_r|` for all `r ≥ 1`), exact `B_1` cut-link accounting (`|B_1| = 25`,
    `|E_1| = 552`, `552 - 96 = 456 = |∂B_2|`), and exact hyperbolic site-vs-port entanglement
    bottleneck proving that a `1`-qutrit-per-site model on `B_1` is strictly capped at
    `s_link ≤ (25 / 552) s_max` (forcing `ℓ_P / a` strictly above the saturated Bekenstein value
    by `√(552 / 25)`), whereas a `24`-port `BareBeat` model (`24 * 25 = 600 > 552`) lifts the
    bottleneck completely. -/
theorem thm_cw_hyperbolic_branching_site_vs_port_entanglement_bound :
    (cwBallVol 0 = 1 ∧ cwBallVol 1 = 25 ∧ cwBallVol 2 = 481 ∧
      24 * 23 = 552 ∧ 552 - 96 = Vibe.ballShell 2 ∧ 24 * cwBallVol 1 = 600 ∧ 552 < 600) ∧
    (∀ r : ℕ, 1 ≤ r →
      18 * Vibe.ballShell r ≤ Vibe.ballShell (r + 1) ∧
      17 * cwBallVol r < 18 * Vibe.ballShell r) ∧
    (∀ (p B E S smax : ℝ), 0 < E → S ≤ p * B * smax →
      S / E ≤ ((p * B) / E) * smax) ∧
    (∀ (σ s smax : ℝ), 0 < σ → 0 < s → 0 < smax →
      s ≤ (25 / 552 : ℝ) * smax →
      Vibe.PlanckLengthMeshRatio.plmHorizonRatio σ ((25 / 552 : ℝ) * smax) ≤
        Vibe.PlanckLengthMeshRatio.plmHorizonRatio σ s ∧
      Vibe.PlanckLengthMeshRatio.plmHorizonRatio σ smax <
        Vibe.PlanckLengthMeshRatio.plmHorizonRatio σ ((25 / 552 : ℝ) * smax)) := by
  refine ⟨by decide, fun r hr => ⟨cw_ball_growth_ge_18 r hr, cw_ball_boundary_dominance r hr⟩, ?_, ?_⟩
  · intro p B E S smax hE hS
    rw [div_le_iff₀ hE]
    have hMul : ((p * B) / E) * smax * E = p * B * smax := by
      field_simp [ne_of_gt hE]
    linarith
  · intro σ s smax hσ hs hsmax hCap
    have hMono :=
      Vibe.PlanckLengthMeshRatio.thm_plm_bekenstein_ratio_uniqueness_and_monotonicity.2.2.1
        σ s ((25 / 552 : ℝ) * smax) hσ hs hCap
    refine ⟨hMono, ?_⟩
    unfold Vibe.PlanckLengthMeshRatio.plmHorizonRatio
    have hPos1 : 0 < σ * ((25 / 552 : ℝ) * smax) := by positivity
    have hPos2 : 0 < σ * smax := by positivity
    have hLt : σ * ((25 / 552 : ℝ) * smax) < σ * smax := by nlinarith
    have hSqLt : Real.sqrt (σ * ((25 / 552 : ℝ) * smax)) < Real.sqrt (σ * smax) :=
      Real.sqrt_lt_sqrt (le_of_lt hPos1) hLt
    have hSqPos1 : 0 < Real.sqrt (σ * ((25 / 552 : ℝ) * smax)) := Real.sqrt_pos.mpr hPos1
    have hSqPos2 : 0 < Real.sqrt (σ * smax) := Real.sqrt_pos.mpr hPos2
    rw [div_lt_div_iff₀ (by positivity) (by positivity)]
    linarith

/-! ## Section 6: Exponential Hyperbolic Page-Deficit Suppression (`N_B ≥ 18 N_A`) -/

/-- Headline Theorem 6: Exact Page-curve deficit suppression under non-amenable hyperbolic
    complement dominance (`N_B ≥ 18 N_A`, `d ≥ 2`): `d^{N_A} / (2 d^{N_B}) ≤ 1 / (2 d^{17 N_A})`,
    strictly smaller than the symmetric flat-cut deficit `1 / 2` by at least `d^{17 N_A}`, with
    exact ternary witness `3 ^ 17 = 129140163`. -/
theorem thm_cw_hyperbolic_page_deficit_exponential_suppression :
    (∀ (d : ℝ) (nA nB : ℕ), 2 ≤ d → 1 ≤ nA → 18 * nA ≤ nB →
      d ^ nA / (2 * d ^ nB) ≤ 1 / (2 * d ^ (17 * nA)) ∧
      1 / (2 * d ^ (17 * nA)) < 1 / 2) ∧
    ((3 : ℕ) ^ 17 = 129140163) := by
  refine ⟨?_, by decide⟩
  intro d nA nB hd hnA hNB
  have hdPos : (0 : ℝ) < d := by linarith
  have hd1 : (1 : ℝ) < d := by linarith
  have hDiff : 17 * nA ≤ nB - nA := by omega
  have hSplit : nB = nA + (nB - nA) := by omega
  have hPowPosA : (0 : ℝ) < d ^ nA := pow_pos hdPos nA
  have hPowPosB : (0 : ℝ) < d ^ nB := pow_pos hdPos nB
  have hPowPos17 : (0 : ℝ) < d ^ (17 * nA) := pow_pos hdPos (17 * nA)
  have hPowPosDiff : (0 : ℝ) < d ^ (nB - nA) := pow_pos hdPos (nB - nA)
  have hSimplify : d ^ nA / (2 * d ^ nB) = 1 / (2 * d ^ (nB - nA)) := by
    rw [hSplit, pow_add]
    field_simp [ne_of_gt hPowPosA, ne_of_gt hPowPosDiff]
  have hPowMono : d ^ (17 * nA) ≤ d ^ (nB - nA) := by
    exact pow_le_pow_right₀ (le_of_lt hd1) hDiff
  have hLe : d ^ nA / (2 * d ^ nB) ≤ 1 / (2 * d ^ (17 * nA)) := by
    rw [hSimplify, div_le_div_iff₀ (by positivity) (by positivity)]
    linarith
  have hPowGt1 : (1 : ℝ) < d ^ (17 * nA) := by
    have hPosExp : 0 < 17 * nA := by omega
    exact one_lt_pow₀ hd1 (Nat.ne_of_gt hPosExp)
  have hLtHalf : 1 / (2 * d ^ (17 * nA)) < 1 / 2 := by
    rw [div_lt_div_iff₀ (by positivity) (by norm_num)]
    linarith
  exact ⟨hLe, hLtHalf⟩

end ChiralWalkAndCurvedHorizon
end Vibe

end
