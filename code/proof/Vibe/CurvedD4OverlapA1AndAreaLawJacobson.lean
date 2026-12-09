module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Vibe.Base.D4Roots

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Curved 4D `D_4` Overlap `a_1(R)` Heat Kernel and Area-Law Modular Jacobson Locality

Scope: Constructive proofs over arbitrary noncommutative star-rings, doubly stochastic unitary
eigenbasis overlaps, and finite operator bases for five algebraic and analytic foundations of
curved 4D `D_4` Neuberger overlap gravity and gapped area-law modular Jacobson locality:
1. Exact curved-background Neuberger overlap Ginsparg-Wilson identity
   `m_0 * (D_ov * gamma5 + gamma5 * D_ov) = D_ov * gamma5 * D_ov`, exact `gamma5`-Hermiticity,
   exact normality `D_ov^* D_ov = D_ov D_ov^* = m_0 (D_ov + D_ov^*)`, exact left/right Weyl chiral
   block decoupling `[D_ov^* D_ov, gamma5] = 0`, and exact zero-mode chirality over any star-ring.
2. Exact algebraic Sakharov bookkeeping and sign-threshold normalization lemma: scalar-coupling
   normalization (`xi = 0 -> +1`, `xi = 1/6 -> 0`), Weyl weight bookkeeping
   `w_Weyl = w_geom + 3 * r_lich`, exact attractive-gravity threshold
   `N_eff > 0 <-> N_0 > 4 * N_1 - N_Weyl * (w_geom + 3 * r_lich)`, and strict monotonicity.
3. Exact curved-metric 4D `D_4` 24-root stencil reproduction bridged unconditionally to
   `Vibe.Base.D4` (`root24`, `root24_moment1`, `root24_moment2`, `root24_moment3`, `root24_moment4`):
   flat-space reduction to `1/6`, exact odd-moment drift cancellation, exact inverse-metric tensor
   reproduction `(1/2) * sum_r w_r e_r^mu e_r^nu = g^mu * delta_{mu nu}`, and metric trace sum rule.
4. Exact non-commutative finite-dimensional quantum Klein relative-entropy inequality
   `0 <= S(sigma || rho)` via arbitrary doubly stochastic unitary eigenbasis overlap
   `M_{ab} = |<psi_a | phi_b>|^2` (without assuming `[rho, sigma] = 0`), exact equality
   characterization `S(sigma || rho) = 0 <-> (M_{ab} > 0 -> q_b = p_a)`, exact non-commutative
   modular entropy-variation identity `S(sigma) - S(rho) = Tr((sigma - rho)(-log rho)) - S(sigma || rho)`,
   first-law upper bound, and exact non-commutative quantum chi-squared bound
   `S(sigma || rho) <= Tr((sigma - rho)^2 rho^{-1})`.
5. Exact orthogonal `k`-body operator-basis Parseval conservation across arbitrary finite partitions
   and exact Bisognano-Wichmann linear-ramp orthogonal projection Pythagorean optimality and `R^2`
   bounds.

Does not prove: Continuum 4D Seeley-DeWitt heat-kernel asymptotic derivation from curved
differential geometry (Theorem 2 is an exact algebraic bookkeeping and threshold normalization
lemma), continuum renormalization-group flow of nonperturbative 4D quantum gravity, derivation of
the full nonlinear 4D Einstein equations from `{3,4,3,4}` microscopic dynamics, or
thermodynamic-limit convergence of finite-volume lattice `w_Weyl(m_0)` beyond the explicit discrete
curved `D_4` operator proofs and bounds.

Lean `4.35.0` + Mathlib `v4.35.0` formalization containing five unconditional headline theorems:

1. `Vibe.CurvedD4OverlapA1AndAreaLawJacobson.thm_curved_overlap_ginsparg_wilson_and_chiral_decomposition`
2. `Vibe.CurvedD4OverlapA1AndAreaLawJacobson.thm_seeley_dewitt_sakharov_weyl_weight_and_scalar_threshold`
3. `Vibe.CurvedD4OverlapA1AndAreaLawJacobson.thm_d4_curved_metric_stencil_isotropy_and_moment_projection`
4. `Vibe.CurvedD4OverlapA1AndAreaLawJacobson.thm_klein_relative_entropy_nonneg_and_modular_first_law`
5. `Vibe.CurvedD4OverlapA1AndAreaLawJacobson.thm_orthogonal_kbody_parseval_and_bw_projection_optimality`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace CurvedD4OverlapA1AndAreaLawJacobson

/-! ## Section 1: Curved-Background Neuberger Overlap Ginsparg-Wilson and Chiral Splitting -/

/-- Scaled Neuberger overlap operator `D_ov = m_0 * (1 + gamma5 * S)` over an arbitrary star-ring,
    where `gamma5` is a Hermitian chirality involution and `S = sign(H_W(R; m_0))` is any Hermitian
    involution representing the curved-background Wilson-Dirac sign operator. -/
def overlapOp {A : Type} [Ring A] (m0 gamma5 S : A) : A :=
  m0 * (1 + gamma5 * S)

/-- Theorem 1: For any curved-background Hermitian involutions `gamma5` and `S` and any central
    self-adjoint mass parameter `m0` in a star-ring `A`, `D_ov = m0 * (1 + gamma5 * S)` satisfies:
    1. Exact Ginsparg-Wilson identity `m0 * (D_ov * gamma5 + gamma5 * D_ov) = D_ov * gamma5 * D_ov`,
    2. Exact `gamma5`-Hermiticity `star D_ov = gamma5 * D_ov * gamma5`,
    3. Exact squared identity `star D_ov * D_ov = m0 * (D_ov + star D_ov)`,
    4. Exact normality `D_ov * star D_ov = star D_ov * D_ov`,
    5. Exact chiral block decoupling `(star D_ov * D_ov) * gamma5 = gamma5 * (star D_ov * D_ov)`,
    6. Exact unit-scale zero-mode chirality: `(1 + gamma5 * S) * x = 0` implies
       `gamma5 * (S * x) = -x` and `S * (gamma5 * x) = -x`. -/
theorem thm_curved_overlap_ginsparg_wilson_and_chiral_decomposition
    {A : Type} [Ring A] [StarRing A] (m0 gamma5 S : A)
    (hGamma5Sq : gamma5 * gamma5 = 1)
    (hSSq : S * S = 1)
    (hGamma5Sa : star gamma5 = gamma5)
    (hSSa : star S = S)
    (hM0Comm : ∀ x : A, m0 * x = x * m0)
    (hM0Sa : star m0 = m0) :
    let D := overlapOp m0 gamma5 S
    (m0 * (D * gamma5 + gamma5 * D) = D * gamma5 * D) ∧
    (star D = gamma5 * D * gamma5) ∧
    (star D * D = m0 * (D + star D)) ∧
    (D * star D = star D * D) ∧
    ((star D * D) * gamma5 = gamma5 * (star D * D)) ∧
    (∀ x : A, (1 + gamma5 * S) * x = 0 →
      gamma5 * (S * x) = -x ∧ S * (gamma5 * x) = -x) := by
  intro D
  have hStarD : star D = m0 * (1 + S * gamma5) := by
    dsimp only [D, overlapOp]
    rw [star_mul, star_add, star_one, star_mul, hGamma5Sa, hSSa, hM0Sa, ← hM0Comm]
  have hG5D : gamma5 * D = m0 * (gamma5 + S) := by
    dsimp only [D, overlapOp]
    rw [← mul_assoc, ← hM0Comm gamma5, mul_assoc, mul_add, mul_one, ← mul_assoc, hGamma5Sq,
      one_mul]
  have hDG5 : D * gamma5 = m0 * (gamma5 + gamma5 * S * gamma5) := by
    dsimp only [D, overlapOp]
    rw [mul_assoc, add_mul, one_mul]
  have hGW : m0 * (D * gamma5 + gamma5 * D) = D * gamma5 * D := by
    have hUnit :
        (gamma5 + gamma5 * S * gamma5) + (gamma5 + S) =
          (gamma5 + gamma5 * S * gamma5) * (1 + gamma5 * S) := by
      have hT1 : gamma5 * (gamma5 * S) = S := by
        rw [← mul_assoc, hGamma5Sq, one_mul]
      have hT2 : (gamma5 * S * gamma5) * (gamma5 * S) = gamma5 := by
        calc
          (gamma5 * S * gamma5) * (gamma5 * S)
              = gamma5 * S * (gamma5 * gamma5) * S := by simp only [mul_assoc]
          _ = gamma5 * S * 1 * S := by rw [hGamma5Sq]
          _ = gamma5 * (S * S) := by simp only [mul_one, mul_assoc]
          _ = gamma5 := by rw [hSSq, mul_one]
      rw [mul_add, mul_one, add_mul, hT1, hT2]
      abel
    rw [hDG5, hG5D]
    dsimp only [D, overlapOp]
    calc
      m0 * (m0 * (gamma5 + gamma5 * S * gamma5) + m0 * (gamma5 + S))
          = (m0 * m0) * ((gamma5 + gamma5 * S * gamma5) + (gamma5 + S)) := by
              rw [← mul_add, ← mul_assoc]
      _ = (m0 * m0) * ((gamma5 + gamma5 * S * gamma5) * (1 + gamma5 * S)) := by
              rw [hUnit]
      _ = (m0 * (gamma5 + gamma5 * S * gamma5)) * (m0 * (1 + gamma5 * S)) := by
              calc
                (m0 * m0) * ((gamma5 + gamma5 * S * gamma5) * (1 + gamma5 * S))
                    = m0 * (m0 * (gamma5 + gamma5 * S * gamma5)) * (1 + gamma5 * S) := by
                        simp only [mul_assoc]
                _ = m0 * ((gamma5 + gamma5 * S * gamma5) * m0) * (1 + gamma5 * S) := by
                        rw [hM0Comm (gamma5 + gamma5 * S * gamma5)]
                _ = (m0 * (gamma5 + gamma5 * S * gamma5)) * (m0 * (1 + gamma5 * S)) := by
                        simp only [mul_assoc]
  have hG5Herm : star D = gamma5 * D * gamma5 := by
    rw [hStarD, hG5D, mul_assoc, add_mul, hGamma5Sq]
  have hScaleMul : ∀ x y : A, (m0 * x) * (m0 * y) = (m0 * m0) * (x * y) := by
    intro x y
    calc
      (m0 * x) * (m0 * y) = m0 * (x * m0) * y := by simp only [mul_assoc]
      _ = m0 * (m0 * x) * y := by rw [← hM0Comm x]
      _ = (m0 * m0) * (x * y) := by simp only [mul_assoc]
  have hStarDD : star D * D = m0 * (D + star D) := by
    rw [hStarD]
    dsimp only [D, overlapOp]
    rw [hScaleMul]
    have hCore : (1 + S * gamma5) * (1 + gamma5 * S) = (1 + gamma5 * S) + (1 + S * gamma5) := by
      have hSq : (S * gamma5) * (gamma5 * S) = 1 := by
        calc
          (S * gamma5) * (gamma5 * S) = S * (gamma5 * gamma5) * S := by simp only [mul_assoc]
          _ = S * S := by rw [hGamma5Sq, mul_one]
          _ = 1 := hSSq
      rw [mul_add, mul_one, add_mul, one_mul, hSq]
      abel
    rw [hCore, mul_assoc, mul_add]
  have hNormal : D * star D = star D * D := by
    rw [hStarDD, hStarD]
    dsimp only [D, overlapOp]
    rw [hScaleMul]
    have hCore : (1 + gamma5 * S) * (1 + S * gamma5) = (1 + gamma5 * S) + (1 + S * gamma5) := by
      have hSq : (gamma5 * S) * (S * gamma5) = 1 := by
        calc
          (gamma5 * S) * (S * gamma5) = gamma5 * (S * S) * gamma5 := by simp only [mul_assoc]
          _ = gamma5 * gamma5 := by rw [hSSq, mul_one]
          _ = 1 := hGamma5Sq
      rw [mul_add, mul_one, add_mul, one_mul, hSq]
      abel
    rw [hCore, mul_assoc, mul_add]
  have hChiralComm : (star D * D) * gamma5 = gamma5 * (star D * D) := by
    have h1 : star D * gamma5 = gamma5 * D := by
      rw [hG5Herm, mul_assoc, hGamma5Sq, mul_one]
    have h2 : gamma5 * star D = D * gamma5 := by
      calc
        gamma5 * star D = gamma5 * (gamma5 * D * gamma5) := by rw [hG5Herm]
        _ = (gamma5 * gamma5) * (D * gamma5) := by simp only [mul_assoc]
        _ = D * gamma5 := by rw [hGamma5Sq, one_mul]
    rw [hStarDD]
    calc
      m0 * (D + star D) * gamma5 = m0 * (D * gamma5 + star D * gamma5) := by
        rw [mul_assoc, add_mul]
      _ = m0 * (gamma5 * star D + gamma5 * D) := by rw [h1, h2]
      _ = m0 * (gamma5 * (D + star D)) := by rw [add_comm (gamma5 * star D), ← mul_add]
      _ = gamma5 * (m0 * (D + star D)) := by
        rw [← mul_assoc, hM0Comm gamma5, mul_assoc]
  have hZero :
      ∀ x : A, (1 + gamma5 * S) * x = 0 →
        gamma5 * (S * x) = -x ∧ S * (gamma5 * x) = -x := by
    intro x hx
    rw [add_mul, one_mul, mul_assoc] at hx
    have h1 : gamma5 * (S * x) = -x := eq_neg_of_add_eq_zero_right hx
    have h2 : S * (gamma5 * x) = -x := by
      have hS1 : S * x = -(gamma5 * x) := by
        have hg := congrArg (fun z => gamma5 * z) h1
        rw [← mul_assoc, hGamma5Sq, one_mul, mul_neg] at hg
        exact hg
      have hFinal := congrArg (fun z => S * z) hS1
      rw [← mul_assoc, hSSq, one_mul, mul_neg] at hFinal
      have hNeg := congrArg Neg.neg hFinal
      rw [neg_neg] at hNeg
      exact hNeg.symm
    exact ⟨h1, h2⟩
  exact ⟨hGW, hG5Herm, hStarDD, hNormal, hChiralComm, hZero⟩

/-! ## Section 2: Algebraic Sakharov Bookkeeping and Sign-Threshold Normalization Lemma -/

/-- Normalized scalar-coupling bookkeeping factor `1 - 6 xi` (`xi = 0` gives `+1`,
    conformal coupling `xi = 1/6` gives `0`). -/
def scalarCurvatureWeight (xi : ℝ) : ℝ :=
  1 - 6 * xi

/-- Algebraic Weyl fermion curvature weight decomposition `w_Weyl = w_geom + 3 * r_lich`. -/
def weylCurvatureWeight (wGeom rLich : ℝ) : ℝ :=
  wGeom + 3 * rLich

/-- Effective Sakharov species count `N_eff = N_0 + N_Weyl * w_Weyl - 4 * N_1`. -/
def sakharovNeff (n0 nWeyl n1 wGeom rLich : ℝ) : ℝ :=
  n0 + nWeyl * weylCurvatureWeight wGeom rLich - 4 * n1

/-- Exact minimum real scalar count threshold `N_{0,min} = 4 * N_1 - N_Weyl * w_Weyl` required for
    attractive induced gravity (`N_eff > 0`) under continuum boson normalization (`+1` scalar, `-4` vector). -/
def sakharovScalarThreshold (nWeyl n1 wGeom rLich : ℝ) : ℝ :=
  4 * n1 - nWeyl * weylCurvatureWeight wGeom rLich

/-- Theorem 2 (Exact Algebraic Sakharov Bookkeeping and Sign-Threshold Normalization Lemma;
    not a continuum Seeley-DeWitt heat-kernel derivation):
    1. Minimal real scalar normalization anchor `scalarCurvatureWeight 0 = 1`,
    2. Conformal scalar bookkeeping cancellation `scalarCurvatureWeight (1 / 6) = 0`,
    3. Continuum IR Weyl arithmetic anchor `weylCurvatureWeight (-2) 1 = 1`,
    4. Exact attractive-gravity threshold equivalence `N_eff > 0 <-> N_0 > N_{0,min}`,
    5. Exact deficit shift relative to the continuum reference threshold `4 N_1 - N_Weyl`,
    6. Strict monotonicity: decreasing `w_geom` or `r_lich` strictly raises `N_{0,min}`. -/
theorem thm_seeley_dewitt_sakharov_weyl_weight_and_scalar_threshold
    (n0 nWeyl n1 wGeom rLich wGeom' rLich' : ℝ) :
    (scalarCurvatureWeight 0 = 1) ∧
    (scalarCurvatureWeight (1 / 6) = 0) ∧
    (weylCurvatureWeight (-2) 1 = 1) ∧
    (sakharovNeff n0 nWeyl n1 wGeom rLich > 0 ↔
      n0 > sakharovScalarThreshold nWeyl n1 wGeom rLich) ∧
    (sakharovScalarThreshold nWeyl n1 wGeom rLich - (4 * n1 - nWeyl) =
      nWeyl * (1 - weylCurvatureWeight wGeom rLich)) ∧
    (nWeyl > 0 → wGeom' ≤ wGeom → rLich' < rLich →
      sakharovScalarThreshold nWeyl n1 wGeom' rLich' >
        sakharovScalarThreshold nWeyl n1 wGeom rLich) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · unfold scalarCurvatureWeight
    norm_num
  · unfold scalarCurvatureWeight
    norm_num
  · unfold weylCurvatureWeight
    norm_num
  · unfold sakharovNeff sakharovScalarThreshold
    constructor <;> intro h <;> linarith
  · unfold sakharovScalarThreshold weylCurvatureWeight
    ring
  · intro hW hG hR
    unfold sakharovScalarThreshold weylCurvatureWeight
    have hDiff : (wGeom' + 3 * rLich') < (wGeom + 3 * rLich) := by linarith
    have hProd : nWeyl * (wGeom' + 3 * rLich') < nWeyl * (wGeom + 3 * rLich) :=
      mul_lt_mul_of_pos_left hDiff hW
    linarith

/-! ## Section 3: Exact Curved-Metric 4D `D_4` 24-Root Stencil Reproduction -/

/-- Exact curved-metric 4D `D_4` link weight `w_r(g) = (1/4)(g_mu + g_nu) - (1/12) sum_alpha g_alpha`
    expressed directly in terms of `Vibe.Base.D4.root24` for any diagonal inverse metric
    `g : Fin 4 -> ℝ`. -/
noncomputable def d4CurvedWeight (g : Fin 4 → ℝ) (r : Fin 24) : ℝ :=
  (1 / 4 : ℝ) * (∑ α : Fin 4, ((Vibe.Base.D4.root24 r α : ℝ) ^ 2) * g α) -
    (1 / 12 : ℝ) * (∑ α : Fin 4, g α)

private theorem d4_root24_normSq_real (r : Fin 24) :
    (∑ α : Fin 4, (Vibe.Base.D4.root24 r α : ℝ) ^ 2) = 2 := by
  have hZ := Vibe.Base.D4.root24_normSq r
  have hCast : ((∑ α : Fin 4, Vibe.Base.D4.root24 r α ^ 2 : ℤ) : ℝ) = (2 : ℝ) := by
    exact_mod_cast hZ
  simpa only [Int.cast_sum, Int.cast_pow] using hCast

private theorem d4_root24_moment1_real (μ : Fin 4) :
    (∑ r : Fin 24, (Vibe.Base.D4.root24 r μ : ℝ)) = 0 := by
  have hZ := Vibe.Base.D4.root24_moment1 μ
  have hCast : ((∑ r : Fin 24, Vibe.Base.D4.root24 r μ : ℤ) : ℝ) = 0 := by
    exact_mod_cast hZ
  simpa only [Int.cast_sum] using hCast

private theorem d4_root24_moment2_real (μ ν : Fin 4) :
    (∑ r : Fin 24, (Vibe.Base.D4.root24 r μ : ℝ) * (Vibe.Base.D4.root24 r ν : ℝ)) =
      12 * Vibe.Base.D4.deltaR μ ν := by
  have hZ := Vibe.Base.D4.root24_moment2 μ ν
  have hCast :
      ((∑ r : Fin 24, Vibe.Base.D4.root24 r μ * Vibe.Base.D4.root24 r ν : ℤ) : ℝ) =
        ((12 * Vibe.Base.D4.deltaZ μ ν : ℤ) : ℝ) := by
    exact_mod_cast hZ
  simpa only [Int.cast_sum, Int.cast_mul, Int.cast_ofNat, Vibe.Base.D4.deltaZ_cast] using hCast

private theorem d4_root24_moment3_real (α μ : Fin 4) :
    (∑ r : Fin 24, ((Vibe.Base.D4.root24 r α : ℝ) ^ 2) * (Vibe.Base.D4.root24 r μ : ℝ)) = 0 := by
  have hZ := Vibe.Base.D4.root24_moment3 α α μ
  have hCast :
      ((∑ r : Fin 24,
          Vibe.Base.D4.root24 r α * Vibe.Base.D4.root24 r α * Vibe.Base.D4.root24 r μ : ℤ) : ℝ) =
        0 := by
    exact_mod_cast hZ
  have hSq :
      (∑ r : Fin 24, ((Vibe.Base.D4.root24 r α : ℝ) ^ 2) * (Vibe.Base.D4.root24 r μ : ℝ)) =
        ∑ r : Fin 24,
          (Vibe.Base.D4.root24 r α : ℝ) * (Vibe.Base.D4.root24 r α : ℝ) *
            (Vibe.Base.D4.root24 r μ : ℝ) := by
    refine Finset.sum_congr rfl fun r _ => ?_
    ring
  rw [hSq]
  simpa only [Int.cast_sum, Int.cast_mul] using hCast

private theorem d4_root24_moment4_real (α μ ν : Fin 4) :
    (∑ r : Fin 24,
      ((Vibe.Base.D4.root24 r α : ℝ) ^ 2) *
        (Vibe.Base.D4.root24 r μ : ℝ) * (Vibe.Base.D4.root24 r ν : ℝ)) =
      4 * (Vibe.Base.D4.deltaR μ ν +
        2 * Vibe.Base.D4.deltaR α μ * Vibe.Base.D4.deltaR α ν) := by
  have hZ := Vibe.Base.D4.root24_moment4 α α μ ν
  have hCast :
      ((∑ r : Fin 24,
          Vibe.Base.D4.root24 r α * Vibe.Base.D4.root24 r α *
            Vibe.Base.D4.root24 r μ * Vibe.Base.D4.root24 r ν : ℤ) : ℝ) =
        ((4 * (Vibe.Base.D4.deltaZ α α * Vibe.Base.D4.deltaZ μ ν +
               Vibe.Base.D4.deltaZ α μ * Vibe.Base.D4.deltaZ α ν +
               Vibe.Base.D4.deltaZ α ν * Vibe.Base.D4.deltaZ α μ) : ℤ) : ℝ) := by
    exact_mod_cast hZ
  have hLHS :
      (∑ r : Fin 24,
          ((Vibe.Base.D4.root24 r α : ℝ) ^ 2) *
            (Vibe.Base.D4.root24 r μ : ℝ) * (Vibe.Base.D4.root24 r ν : ℝ)) =
        ∑ r : Fin 24,
          (Vibe.Base.D4.root24 r α : ℝ) * (Vibe.Base.D4.root24 r α : ℝ) *
            (Vibe.Base.D4.root24 r μ : ℝ) * (Vibe.Base.D4.root24 r ν : ℝ) := by
    refine Finset.sum_congr rfl fun r _ => ?_
    ring
  rw [hLHS]
  simp only [Int.cast_sum, Int.cast_mul, Int.cast_add, Int.cast_ofNat,
    Vibe.Base.D4.deltaZ_cast] at hCast
  rw [hCast]
  have hDiag : Vibe.Base.D4.deltaR α α = 1 := by
    unfold Vibe.Base.D4.deltaR
    simp
  rw [hDiag]
  ring

private theorem d4_deltaR_sum_diag (g : Fin 4 → ℝ) (μ ν : Fin 4) :
    (∑ α : Fin 4, g α * (Vibe.Base.D4.deltaR α μ * Vibe.Base.D4.deltaR α ν)) =
      g μ * Vibe.Base.D4.deltaR μ ν := by
  rw [Finset.sum_eq_single μ]
  · unfold Vibe.Base.D4.deltaR
    simp
  · intro α _ hα
    unfold Vibe.Base.D4.deltaR
    simp [hα]
  · intro hmem
    exact absurd (Finset.mem_univ μ) hmem

/-- Theorem 3: Exact curved-metric 4D `D_4` 24-root stencil reproduction bridged directly to
    `Vibe.Base.D4.root24`:
    1. Flat-space reduction: `g = 1` gives exact uniform weight `1/6` on all 24 links,
    2. Zero first-derivative drift: odd-moment sum vanishes identically for every metric `g`,
    3. Exact curved inverse-metric reproduction:
       `(1/2) * sum_r w_r(g) * e_r^mu * e_r^nu = g^mu * delta_{mu nu}` for every `g`, `mu`, `nu`,
    4. Exact total link-weight trace sum rule: `sum_r w_r(g) = sum_alpha g_alpha`. -/
theorem thm_d4_curved_metric_stencil_isotropy_and_moment_projection
    (g : Fin 4 → ℝ) :
    (∀ r : Fin 24, d4CurvedWeight (fun _ => 1) r = (1 / 6 : ℝ)) ∧
    (∀ μ : Fin 4, (∑ r : Fin 24, d4CurvedWeight g r * (Vibe.Base.D4.root24 r μ : ℝ)) = 0) ∧
    (∀ μ ν : Fin 4,
      (1 / 2 : ℝ) *
        (∑ r : Fin 24,
          d4CurvedWeight g r * (Vibe.Base.D4.root24 r μ : ℝ) * (Vibe.Base.D4.root24 r ν : ℝ)) =
        g μ * Vibe.Base.D4.deltaR μ ν) ∧
    ((∑ r : Fin 24, d4CurvedWeight g r) = ∑ α : Fin 4, g α) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro r
    unfold d4CurvedWeight
    have hNorm : (∑ α : Fin 4, ((Vibe.Base.D4.root24 r α : ℝ) ^ 2) * 1) = 2 := by
      simp only [mul_one]
      exact d4_root24_normSq_real r
    have hFour : (∑ _ : Fin 4, (1 : ℝ)) = 4 := by norm_num
    rw [hNorm, hFour]
    norm_num
  · intro μ
    unfold d4CurvedWeight
    have hSplit :
        (∑ r : Fin 24,
          ((1 / 4 : ℝ) * (∑ α : Fin 4, ((Vibe.Base.D4.root24 r α : ℝ) ^ 2) * g α) -
            (1 / 12 : ℝ) * (∑ α : Fin 4, g α)) * (Vibe.Base.D4.root24 r μ : ℝ)) =
          (1 / 4 : ℝ) *
            (∑ α : Fin 4, g α *
              (∑ r : Fin 24,
                ((Vibe.Base.D4.root24 r α : ℝ) ^ 2) * (Vibe.Base.D4.root24 r μ : ℝ))) -
          (1 / 12 : ℝ) * (∑ α : Fin 4, g α) *
            (∑ r : Fin 24, (Vibe.Base.D4.root24 r μ : ℝ)) := by
      simp only [sub_mul, Finset.sum_sub_distrib, Finset.mul_sum, Finset.sum_mul]
      congr 1
      · rw [Finset.sum_comm]
        refine Finset.sum_congr rfl fun r _ => ?_
        refine Finset.sum_congr rfl fun α _ => ?_
        ring
    rw [hSplit, d4_root24_moment1_real μ]
    have hZero :
        (∑ α : Fin 4, g α *
          (∑ r : Fin 24,
            ((Vibe.Base.D4.root24 r α : ℝ) ^ 2) * (Vibe.Base.D4.root24 r μ : ℝ))) = 0 := by
      refine Finset.sum_eq_zero fun α _ => ?_
      rw [d4_root24_moment3_real α μ, mul_zero]
    rw [hZero]
    ring
  · intro μ ν
    unfold d4CurvedWeight
    have hExpand :
        (∑ r : Fin 24,
          ((1 / 4 : ℝ) * (∑ α : Fin 4, ((Vibe.Base.D4.root24 r α : ℝ) ^ 2) * g α) -
            (1 / 12 : ℝ) * (∑ α : Fin 4, g α)) *
            (Vibe.Base.D4.root24 r μ : ℝ) * (Vibe.Base.D4.root24 r ν : ℝ)) =
          (1 / 4 : ℝ) *
            (∑ α : Fin 4, g α *
              (∑ r : Fin 24,
                ((Vibe.Base.D4.root24 r α : ℝ) ^ 2) *
                  (Vibe.Base.D4.root24 r μ : ℝ) * (Vibe.Base.D4.root24 r ν : ℝ))) -
          (1 / 12 : ℝ) * (∑ α : Fin 4, g α) *
            (∑ r : Fin 24,
              (Vibe.Base.D4.root24 r μ : ℝ) * (Vibe.Base.D4.root24 r ν : ℝ)) := by
      simp only [sub_mul, Finset.sum_sub_distrib, Finset.mul_sum, Finset.sum_mul]
      congr 1
      · rw [Finset.sum_comm]
        refine Finset.sum_congr rfl fun r _ => ?_
        refine Finset.sum_congr rfl fun α _ => ?_
        ring
      · refine Finset.sum_congr rfl fun r _ => ?_
        refine Finset.sum_congr rfl fun α _ => ?_
        ring
    rw [hExpand, d4_root24_moment2_real μ ν]
    have hTerm1 :
        (∑ α : Fin 4, g α *
          (∑ r : Fin 24,
            ((Vibe.Base.D4.root24 r α : ℝ) ^ 2) *
              (Vibe.Base.D4.root24 r μ : ℝ) * (Vibe.Base.D4.root24 r ν : ℝ))) =
          4 * (∑ α : Fin 4, g α) * Vibe.Base.D4.deltaR μ ν +
            8 * (g μ * Vibe.Base.D4.deltaR μ ν) := by
      have hSub :
          (∑ α : Fin 4, g α *
            (∑ r : Fin 24,
              ((Vibe.Base.D4.root24 r α : ℝ) ^ 2) *
                (Vibe.Base.D4.root24 r μ : ℝ) * (Vibe.Base.D4.root24 r ν : ℝ))) =
            (∑ α : Fin 4, (4 * Vibe.Base.D4.deltaR μ ν) * g α) +
              (∑ α : Fin 4,
                8 * (g α * (Vibe.Base.D4.deltaR α μ * Vibe.Base.D4.deltaR α ν))) := by
        rw [← Finset.sum_add_distrib]
        refine Finset.sum_congr rfl fun α _ => ?_
        rw [d4_root24_moment4_real α μ ν]
        ring
      rw [hSub, ← Finset.mul_sum, ← Finset.mul_sum, d4_deltaR_sum_diag g μ ν]
      ring
    rw [hTerm1]
    ring
  · unfold d4CurvedWeight
    rw [Finset.sum_sub_distrib, ← Finset.mul_sum, Finset.sum_comm]
    have hFirst :
        (∑ α : Fin 4, ∑ r : Fin 24, ((Vibe.Base.D4.root24 r α : ℝ) ^ 2) * g α) =
          12 * (∑ α : Fin 4, g α) := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun α _ => ?_
      rw [← Finset.sum_mul]
      have hSq :
          (∑ r : Fin 24, (Vibe.Base.D4.root24 r α : ℝ) ^ 2) = 12 := by
        have hM2 := d4_root24_moment2_real α α
        have hDiag : Vibe.Base.D4.deltaR α α = 1 := by
          unfold Vibe.Base.D4.deltaR
          simp
        rw [hDiag, mul_one] at hM2
        have hEq :
            (∑ r : Fin 24, (Vibe.Base.D4.root24 r α : ℝ) ^ 2) =
              ∑ r : Fin 24,
                (Vibe.Base.D4.root24 r α : ℝ) * (Vibe.Base.D4.root24 r α : ℝ) := by
          refine Finset.sum_congr rfl fun r _ => ?_
          ring
        rw [hEq, hM2]
      rw [hSq]
    have hSecond :
        (∑ _ : Fin 24, (1 / 12 : ℝ) * (∑ α : Fin 4, g α)) = 2 * (∑ α : Fin 4, g α) := by
      rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin]
      simp only [nsmul_eq_mul, Nat.cast_ofNat]
      ring
    rw [hFirst, hSecond]
    ring

/-! ## Section 4: Non-Commutative Quantum Klein Relative Entropy and Modular First-Law Identity -/

/-- Exact finite-spectrum von Neumann entropy `S(rho) = -Tr(rho log rho) = -sum_a p_a log p_a`. -/
noncomputable def vonNeumannEntropy {d : Nat} (p : Fin d → ℝ) : ℝ :=
  -∑ a : Fin d, p a * Real.log (p a)

/-- Exact non-commutative quantum (Umegaki / Klein) relative entropy
    `S(sigma || rho) = Tr(sigma (log sigma - log rho)) = sum_b q_b log q_b - sum_{a,b} M_{ab} q_b log p_a`
    for arbitrary finite-dimensional positive-definite density matrices `rho = sum_a p_a |psi_a><psi_a|`
    and `sigma = sum_b q_b |phi_b><phi_b|` with doubly stochastic unitary eigenbasis overlap
    `M_{ab} = |<psi_a | phi_b>|^2` (without assuming `[rho, sigma] = 0`). -/
noncomputable def kleinRelativeEntropy {d : Nat} (M : Fin d → Fin d → ℝ) (q p : Fin d → ℝ) : ℝ :=
  (∑ b : Fin d, q b * Real.log (q b)) - ∑ a : Fin d, ∑ b : Fin d, M a b * q b * Real.log (p a)

/-- Exact non-commutative modular Hamiltonian expectation shift
    `Tr((sigma - rho)(-log rho)) = sum_{a,b} M_{ab} q_b (-log p_a) - sum_a p_a (-log p_a)`
    expressed in the spectral bases of `rho` and `sigma` via `M_{ab} = |<psi_a | phi_b>|^2`. -/
noncomputable def modularExpectationShift {d : Nat} (M : Fin d → Fin d → ℝ) (p q : Fin d → ℝ) : ℝ :=
  (∑ a : Fin d, ∑ b : Fin d, M a b * q b * (-Real.log (p a))) -
    ∑ a : Fin d, p a * (-Real.log (p a))

/-- Exact non-commutative quantum chi-squared divergence
    `Tr((sigma - rho)^2 rho^{-1}) = sum_{a,b} M_{ab} (q_b - p_a)^2 / p_a`. -/
noncomputable def chiSquaredDivergence {d : Nat} (M : Fin d → Fin d → ℝ) (q p : Fin d → ℝ) : ℝ :=
  ∑ a : Fin d, ∑ b : Fin d, M a b * ((q b - p a) ^ 2 / p a)

/-- Theorem 4: Genuine non-commutative finite-dimensional quantum Klein inequality and exact
    modular first-law identity for arbitrary positive-definite Hermitian density matrices `rho`
    (eigenvalues `p_a > 0`) and `sigma` (eigenvalues `q_b > 0`) with doubly stochastic unitary
    eigenbasis overlap matrix `M_{ab} = |<psi_a | phi_b>|^2` (`M_{ab} >= 0`, `sum_a M_{ab} = 1`,
    `sum_b M_{ab} = 1`, NOT assuming `[rho, sigma] = 0`):
    1. Exact non-commutative quantum Klein non-negativity: `0 <= S(sigma || rho)`,
    2. Exact faithfulness / equality characterization:
       `S(sigma || rho) = 0 <-> (forall a b, 0 < M_{ab} -> q_b = p_a)` (i.e., `sigma = rho`),
    3. Exact non-commutative modular entropy-variation identity:
       `S(sigma) - S(rho) = Tr((sigma - rho)(-log rho)) - S(sigma || rho)`,
    4. Exact non-commutative first-law upper bound:
       `S(sigma) - S(rho) <= Tr((sigma - rho)(-log rho))`,
    5. Exact non-commutative quadratic quantum chi-squared upper bound:
       `S(sigma || rho) <= Tr((sigma - rho)^2 rho^{-1}) = sum_{a,b} M_{ab} (q_b - p_a)^2 / p_a`. -/
theorem thm_klein_relative_entropy_nonneg_and_modular_first_law
    {d : Nat} (M : Fin d → Fin d → ℝ) (p q : Fin d → ℝ)
    (hpPos : ∀ a : Fin d, 0 < p a)
    (hqPos : ∀ b : Fin d, 0 < q b)
    (hpSum : (∑ a : Fin d, p a) = 1)
    (hqSum : (∑ b : Fin d, q b) = 1)
    (hMNonneg : ∀ a b : Fin d, 0 ≤ M a b)
    (hMCol : ∀ b : Fin d, (∑ a : Fin d, M a b) = 1)
    (hMRow : ∀ a : Fin d, (∑ b : Fin d, M a b) = 1) :
    (0 ≤ kleinRelativeEntropy M q p) ∧
    (kleinRelativeEntropy M q p = 0 ↔ ∀ a b : Fin d, 0 < M a b → q b = p a) ∧
    (vonNeumannEntropy q - vonNeumannEntropy p =
      modularExpectationShift M p q - kleinRelativeEntropy M q p) ∧
    (vonNeumannEntropy q - vonNeumannEntropy p ≤ modularExpectationShift M p q) ∧
    (kleinRelativeEntropy M q p ≤ chiSquaredDivergence M q p) := by
  have hDiffSumZero :
      (∑ a : Fin d, ∑ b : Fin d, M a b * (q b - p a)) = 0 := by
    have hSplit :
        (∑ a : Fin d, ∑ b : Fin d, M a b * (q b - p a)) =
          (∑ a : Fin d, ∑ b : Fin d, M a b * q b) -
            (∑ a : Fin d, ∑ b : Fin d, M a b * p a) := by
      simp only [mul_sub, Finset.sum_sub_distrib]
    have hQ : (∑ a : Fin d, ∑ b : Fin d, M a b * q b) = 1 := by
      rw [Finset.sum_comm]
      have hCol :
          (∑ b : Fin d, ∑ a : Fin d, M a b * q b) = ∑ b : Fin d, q b := by
        refine Finset.sum_congr rfl fun b _ => ?_
        rw [← Finset.sum_mul, hMCol b, one_mul]
      rw [hCol, hqSum]
    have hP : (∑ a : Fin d, ∑ b : Fin d, M a b * p a) = 1 := by
      have hRow :
          (∑ a : Fin d, ∑ b : Fin d, M a b * p a) = ∑ a : Fin d, p a := by
        refine Finset.sum_congr rfl fun a _ => ?_
        rw [← Finset.sum_mul, hMRow a, one_mul]
      rw [hRow, hpSum]
    rw [hSplit, hQ, hP, sub_self]
  have hRelDouble :
      kleinRelativeEntropy M q p =
        ∑ a : Fin d, ∑ b : Fin d, M a b * q b * Real.log (q b / p a) := by
    unfold kleinRelativeEntropy
    have hQLog :
        (∑ b : Fin d, q b * Real.log (q b)) =
          ∑ a : Fin d, ∑ b : Fin d, M a b * q b * Real.log (q b) := by
      rw [Finset.sum_comm]
      refine Finset.sum_congr rfl fun b _ => ?_
      have hFactor :
          (∑ a : Fin d, M a b * q b * Real.log (q b)) =
            (∑ a : Fin d, M a b) * (q b * Real.log (q b)) := by
        rw [Finset.sum_mul]
        refine Finset.sum_congr rfl fun a _ => ?_
        ring
      rw [hFactor, hMCol b, one_mul]
    rw [hQLog, ← Finset.sum_sub_distrib]
    refine Finset.sum_congr rfl fun a _ => ?_
    rw [← Finset.sum_sub_distrib]
    refine Finset.sum_congr rfl fun b _ => ?_
    rw [Real.log_div (ne_of_gt (hqPos b)) (ne_of_gt (hpPos a))]
    ring
  have hTermNonneg :
      ∀ a b : Fin d, 0 ≤ M a b * q b * Real.log (q b / p a) - M a b * (q b - p a) := by
    intro a b
    have hRatioPos : 0 < p a / q b := div_pos (hpPos a) (hqPos b)
    have hLog := Real.log_le_sub_one_of_pos hRatioPos
    have hMqNonneg : 0 ≤ M a b * q b := mul_nonneg (hMNonneg a b) (le_of_lt (hqPos b))
    have hScaled :
        M a b * q b * Real.log (p a / q b) ≤ M a b * q b * (p a / q b - 1) :=
      mul_le_mul_of_nonneg_left hLog hMqNonneg
    have hLogFlip : Real.log (p a / q b) = -Real.log (q b / p a) := by
      rw [Real.log_div (ne_of_gt (hpPos a)) (ne_of_gt (hqPos b)),
        Real.log_div (ne_of_gt (hqPos b)) (ne_of_gt (hpPos a))]
      ring
    have hRhs : M a b * q b * (p a / q b - 1) = M a b * (p a - q b) := by
      have hqNe : q b ≠ 0 := ne_of_gt (hqPos b)
      field_simp [hqNe]
    rw [hLogFlip, hRhs] at hScaled
    linarith
  have hRelAsNonnegSum :
      kleinRelativeEntropy M q p =
        ∑ a : Fin d, ∑ b : Fin d,
          (M a b * q b * Real.log (q b / p a) - M a b * (q b - p a)) := by
    rw [hRelDouble]
    have hSub :
        (∑ a : Fin d, ∑ b : Fin d,
          (M a b * q b * Real.log (q b / p a) - M a b * (q b - p a))) =
          (∑ a : Fin d, ∑ b : Fin d, M a b * q b * Real.log (q b / p a)) -
            (∑ a : Fin d, ∑ b : Fin d, M a b * (q b - p a)) := by
      simp only [Finset.sum_sub_distrib]
    rw [hSub, hDiffSumZero, sub_zero]
  have hNonneg : 0 ≤ kleinRelativeEntropy M q p := by
    rw [hRelAsNonnegSum]
    exact Finset.sum_nonneg fun a _ => Finset.sum_nonneg fun b _ => hTermNonneg a b
  have hFaithful :
      kleinRelativeEntropy M q p = 0 ↔ ∀ a b : Fin d, 0 < M a b → q b = p a := by
    constructor
    · intro hZero a b hMabPos
      rw [hRelAsNonnegSum] at hZero
      have hOuter :
          ∀ a' ∈ (Finset.univ : Finset (Fin d)),
            (∑ b' : Fin d,
              (M a' b' * q b' * Real.log (q b' / p a') - M a' b' * (q b' - p a'))) = 0 :=
        (Finset.sum_eq_zero_iff_of_nonneg fun a' _ =>
          Finset.sum_nonneg fun b' _ => hTermNonneg a' b').mp hZero
      have hInner :
          ∀ b' ∈ (Finset.univ : Finset (Fin d)),
            M a b' * q b' * Real.log (q b' / p a) - M a b' * (q b' - p a) = 0 :=
        (Finset.sum_eq_zero_iff_of_nonneg fun b' _ => hTermNonneg a b').mp
          (hOuter a (Finset.mem_univ a))
      have hTermZero := hInner b (Finset.mem_univ b)
      have hRatioPos : 0 < p a / q b := div_pos (hpPos a) (hqPos b)
      have hLogEq : Real.log (p a / q b) = p a / q b - 1 := by
        have hMqPos : 0 < M a b * q b := mul_pos hMabPos (hqPos b)
        have hLogFlip : Real.log (p a / q b) = -Real.log (q b / p a) := by
          rw [Real.log_div (ne_of_gt (hpPos a)) (ne_of_gt (hqPos b)),
            Real.log_div (ne_of_gt (hqPos b)) (ne_of_gt (hpPos a))]
          ring
        have hRhs : M a b * q b * (p a / q b - 1) = M a b * (p a - q b) := by
          have hqNe : q b ≠ 0 := ne_of_gt (hqPos b)
          field_simp [hqNe]
        have hMulEq : M a b * q b * Real.log (p a / q b) = M a b * q b * (p a / q b - 1) := by
          rw [hLogFlip, hRhs]
          linarith
        exact mul_left_cancel₀ (ne_of_gt hMqPos) hMulEq
      by_contra hNe
      have hRatioNeOne : p a / q b ≠ 1 := by
        intro hEq1
        have hqNe : q b ≠ 0 := ne_of_gt (hqPos b)
        have hEq : p a = q b := by
          have := congrArg (fun z => z * q b) hEq1
          simp [div_mul_cancel₀ _ hqNe] at this
          exact this
        exact hNe hEq.symm
      have hStrict := Real.log_lt_sub_one_of_pos hRatioPos hRatioNeOne
      linarith
    · intro hEqOnSupp
      rw [hRelDouble]
      refine Finset.sum_eq_zero fun a _ => Finset.sum_eq_zero fun b _ => ?_
      rcases lt_or_eq_of_le (hMNonneg a b) with hPos | hZero
      · have hqp := hEqOnSupp a b hPos
        rw [hqp, div_self (ne_of_gt (hpPos a)), Real.log_one, mul_zero]
      · rw [← hZero, zero_mul, zero_mul]
  have hIdentity :
      vonNeumannEntropy q - vonNeumannEntropy p =
        modularExpectationShift M p q - kleinRelativeEntropy M q p := by
    unfold vonNeumannEntropy modularExpectationShift kleinRelativeEntropy
    have hModRewrite :
        (∑ a : Fin d, ∑ b : Fin d, M a b * q b * (-Real.log (p a))) -
            (∑ a : Fin d, p a * (-Real.log (p a))) =
          -(∑ a : Fin d, ∑ b : Fin d, M a b * q b * Real.log (p a)) +
            (∑ a : Fin d, p a * Real.log (p a)) := by
      have h1 :
          (∑ a : Fin d, ∑ b : Fin d, M a b * q b * (-Real.log (p a))) =
            -(∑ a : Fin d, ∑ b : Fin d, M a b * q b * Real.log (p a)) := by
        simp only [mul_neg, Finset.sum_neg_distrib]
      have h2 :
          (∑ a : Fin d, p a * (-Real.log (p a))) =
            -(∑ a : Fin d, p a * Real.log (p a)) := by
        simp only [mul_neg, Finset.sum_neg_distrib]
      rw [h1, h2]
      ring
    rw [hModRewrite]
    ring
  have hUpper : vonNeumannEntropy q - vonNeumannEntropy p ≤ modularExpectationShift M p q := by
    linarith
  have hChiSq : kleinRelativeEntropy M q p ≤ chiSquaredDivergence M q p := by
    rw [hRelDouble]
    unfold chiSquaredDivergence
    have hTerm :
        ∀ a b : Fin d,
          M a b * q b * Real.log (q b / p a) ≤
            M a b * ((q b - p a) ^ 2 / p a) + M a b * (q b - p a) := by
      intro a b
      have hRatioPos : 0 < q b / p a := div_pos (hqPos b) (hpPos a)
      have hLog := Real.log_le_sub_one_of_pos hRatioPos
      have hMqNonneg : 0 ≤ M a b * q b := mul_nonneg (hMNonneg a b) (le_of_lt (hqPos b))
      have hScaled :
          M a b * q b * Real.log (q b / p a) ≤ M a b * q b * (q b / p a - 1) :=
        mul_le_mul_of_nonneg_left hLog hMqNonneg
      have hAlg :
          M a b * q b * (q b / p a - 1) =
            M a b * ((q b - p a) ^ 2 / p a) + M a b * (q b - p a) := by
        have hpNe : p a ≠ 0 := ne_of_gt (hpPos a)
        field_simp [hpNe]
        ring
      linarith
    have hSumLe :
        (∑ a : Fin d, ∑ b : Fin d, M a b * q b * Real.log (q b / p a)) ≤
          (∑ a : Fin d, ∑ b : Fin d, M a b * ((q b - p a) ^ 2 / p a)) +
            (∑ a : Fin d, ∑ b : Fin d, M a b * (q b - p a)) := by
      have hAdd :
          (∑ a : Fin d, ∑ b : Fin d,
            (M a b * ((q b - p a) ^ 2 / p a) + M a b * (q b - p a))) =
            (∑ a : Fin d, ∑ b : Fin d, M a b * ((q b - p a) ^ 2 / p a)) +
              (∑ a : Fin d, ∑ b : Fin d, M a b * (q b - p a)) := by
        simp only [Finset.sum_add_distrib]
      rw [← hAdd]
      exact Finset.sum_le_sum fun a _ => Finset.sum_le_sum fun b _ => hTerm a b
    linarith
  exact ⟨hNonneg, hFaithful, hIdentity, hUpper, hChiSq⟩

/-! ## Section 5: Orthogonal `k`-Body Parseval Conservation and BW Projection Optimality -/

/-- Real Hilbert-Schmidt inner product on an orthonormal operator basis of size `n`. -/
def opInner {n : Nat} (u v : Fin n → ℝ) : ℝ :=
  ∑ i : Fin n, u i * v i

/-- Squared Hilbert-Schmidt Frobenius norm `||u||_F^2 = <u, u>`. -/
def opNormSq {n : Nat} (u : Fin n → ℝ) : ℝ :=
  opInner u u

/-- Orthogonal `k`-body Frobenius sector weight for a basis classifier `body : Fin n -> Fin m`. -/
def kBodySectorWeight {n m : Nat} (u : Fin n → ℝ) (body : Fin n → Fin m) (k : Fin m) : ℝ :=
  ∑ i : Fin n, if body i = k then (u i) ^ 2 else 0

/-- Optimal Bisognano-Wichmann linear-ramp slope `alpha* = <K, H> / ||H||^2`. -/
noncomputable def bwOptimalSlope {n : Nat} (k h : Fin n → ℝ) : ℝ :=
  opInner k h / opNormSq h

/-- Theorem 5: For any finite orthonormal operator basis (`Fin n`), any body-weight partition
    `body : Fin n -> Fin m`, and any traceless modular operator `k` and non-zero local ramp `h`:
    1. Exact `k`-body Parseval conservation: `sum_k W_k(k) = ||k||_F^2` and every `W_k(k) >= 0`,
    2. Exact orthogonality of the Bisognano-Wichmann residual `<k - alpha* h, h> = 0`,
    3. Exact Pythagorean decomposition `||k - alpha* h||_F^2 + ||alpha* h||_F^2 = ||k||_F^2`,
    4. Exact global least-squares optimality: for every scalar slope `alpha : ℝ`,
       `||k - alpha h||_F^2 = ||k - alpha* h||_F^2 + (alpha - alpha*)^2 * ||h||_F^2`,
       hence `||k - alpha* h||_F^2 <= ||k - alpha h||_F^2`,
    5. Exact `R^2` bounds: `0 <= ||alpha* h||_F^2 / ||k||_F^2 <= 1` whenever `||k||_F^2 > 0`. -/
theorem thm_orthogonal_kbody_parseval_and_bw_projection_optimality
    {n m : Nat} (k h : Fin n → ℝ) (body : Fin n → Fin m)
    (hNormH : 0 < opNormSq h) :
    let αStar := bwOptimalSlope k h
    let kBw : Fin n → ℝ := fun i => αStar * h i
    let res : Fin n → ℝ := fun i => k i - kBw i
    ((∑ s : Fin m, kBodySectorWeight k body s) = opNormSq k) ∧
    (∀ s : Fin m, 0 ≤ kBodySectorWeight k body s) ∧
    (opInner res h = 0) ∧
    (opNormSq res + opNormSq kBw = opNormSq k) ∧
    (∀ α : ℝ,
      opNormSq (fun i => k i - α * h i) =
        opNormSq res + (α - αStar) ^ 2 * opNormSq h ∧
      opNormSq res ≤ opNormSq (fun i => k i - α * h i)) ∧
    (0 < opNormSq k → 0 ≤ opNormSq kBw / opNormSq k ∧ opNormSq kBw / opNormSq k ≤ 1) := by
  intro αStar kBw res
  have hNormSqNonneg : ∀ u : Fin n → ℝ, 0 ≤ opNormSq u := by
    intro u
    unfold opNormSq opInner
    exact Finset.sum_nonneg fun i _ => mul_self_nonneg (u i)
  have hParseval : (∑ s : Fin m, kBodySectorWeight k body s) = opNormSq k := by
    unfold kBodySectorWeight opNormSq opInner
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [Finset.sum_eq_single (body i)]
    · simp only [↓reduceIte, sq]
    · intro s _ hs
      have hNe : body i ≠ s := fun hEq => hs hEq.symm
      simp only [hNe, ↓reduceIte]
    · intro hmem
      exact absurd (Finset.mem_univ (body i)) hmem
  have hSectorNonneg : ∀ s : Fin m, 0 ≤ kBodySectorWeight k body s := by
    intro s
    unfold kBodySectorWeight
    refine Finset.sum_nonneg fun i _ => ?_
    by_cases hEq : body i = s
    · simp only [hEq, ↓reduceIte]
      exact sq_nonneg (k i)
    · simp only [hEq, ↓reduceIte, le_refl]
  have hOrtho : opInner res h = 0 := by
    unfold opInner res kBw αStar bwOptimalSlope opNormSq
    have hExpand :
        (∑ i : Fin n, (k i - (opInner k h / opInner h h) * h i) * h i) =
          opInner k h - (opInner k h / opInner h h) * opInner h h := by
      unfold opInner
      rw [Finset.mul_sum, ← Finset.sum_sub_distrib]
      refine Finset.sum_congr rfl fun i _ => ?_
      ring
    rw [hExpand]
    have hNe : opInner h h ≠ 0 := ne_of_gt hNormH
    field_simp [hNe]
    ring
  have hPythag : opNormSq res + opNormSq kBw = opNormSq k := by
    have hCross : opInner res kBw = 0 := by
      unfold opInner kBw
      have hFactor :
          (∑ i : Fin n, res i * (αStar * h i)) = αStar * opInner res h := by
        unfold opInner
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun i _ => ?_
        ring
      rw [hFactor, hOrtho, mul_zero]
    unfold opNormSq opInner at hCross ⊢
    have hExpand :
        (∑ i : Fin n, res i * res i) + (∑ i : Fin n, kBw i * kBw i) +
          2 * (∑ i : Fin n, res i * kBw i) =
          ∑ i : Fin n, k i * k i := by
      rw [Finset.mul_sum, ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun i _ => ?_
      dsimp only [res]
      ring
    linarith
  have hOpt :
      ∀ α : ℝ,
        opNormSq (fun i => k i - α * h i) =
          opNormSq res + (α - αStar) ^ 2 * opNormSq h ∧
        opNormSq res ≤ opNormSq (fun i => k i - α * h i) := by
    intro α
    have hExact :
        opNormSq (fun i => k i - α * h i) =
          opNormSq res + (α - αStar) ^ 2 * opNormSq h := by
      have hDecomp :
          opNormSq (fun i => k i - α * h i) =
            opNormSq res - 2 * (α - αStar) * opInner res h +
              (α - αStar) ^ 2 * opNormSq h := by
        unfold opNormSq opInner
        rw [Finset.mul_sum, Finset.mul_sum, ← Finset.sum_sub_distrib, ← Finset.sum_add_distrib]
        refine Finset.sum_congr rfl fun i _ => ?_
        dsimp only [res, kBw]
        ring
      rw [hDecomp, hOrtho]
      ring
    have hExtraNonneg : 0 ≤ (α - αStar) ^ 2 * opNormSq h :=
      mul_nonneg (sq_nonneg (α - αStar)) (le_of_lt hNormH)
    exact ⟨hExact, by linarith⟩
  have hR2 :
      0 < opNormSq k → 0 ≤ opNormSq kBw / opNormSq k ∧ opNormSq kBw / opNormSq k ≤ 1 := by
    intro hkPos
    have hBwNonneg : 0 ≤ opNormSq kBw := hNormSqNonneg kBw
    have hResNonneg : 0 ≤ opNormSq res := hNormSqNonneg res
    have hBwLe : opNormSq kBw ≤ opNormSq k := by linarith
    constructor
    · exact div_nonneg hBwNonneg (le_of_lt hkPos)
    · exact (div_le_one hkPos).2 hBwLe
  exact ⟨hParseval, hSectorNonneg, hOrtho, hPythag, hOpt, hR2⟩

end CurvedD4OverlapA1AndAreaLawJacobson
end Vibe
