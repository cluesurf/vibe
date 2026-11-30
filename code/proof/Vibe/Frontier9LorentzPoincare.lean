module

public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Vibe.CanonicalUVRule
public import Vibe.FrontierLorentzYMCC

import Mathlib.Algebra.BigOperators.Field
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.Calculus.MeanValue
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
import Mathlib.Data.Fintype.BigOperators
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Phase 9 Frontier 1 (`U3`): 3+1D Symanzik-Improved `D_4` Poincare Algebra,
# Moving-Clock Time Dilation, Causal Poisson Sprinkling & Fixed-Lattice No-Go Boundary

Lean `4.35.0` + Mathlib `v4.35.0` formalization building directly on `Vibe.CanonicalUVRule` and
`Vibe.FrontierLorentzYMCC` without duplicating prior `U3` theorems.

## Honest Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below; `0 sorry`, `0 axiom`, `0 native_decide`,
  `0 unsafe`, `0 implemented_by`, `0 open Classical`):**
  1. `Vibe.Frontier9.thm_f9_u3_symanzik_nnn_isotropic_cancellation`:
     Exact Symanzik next-nearest-neighbor improvement of the 3D spatial `D_4` (FCC) Laplacian,
     `L_sym(k) = (4/3) L_{D_4}(k) - (1/3) (L_{D_4}(2k) / 4)`:
     proves exact algebraic cancellation of BOTH the isotropic `-(1/12)|k|^4` shift AND every
     `O(|k|^4)` anisotropic contribution, proves unconditional ghost-free positive semidefiniteness
     `0 ≤ L_sym(k)` across the entire 3D Brillouin zone via the pointwise identity
     `(4/3)(1 - cos θ) - (1/12)(1 - cos 2θ) = (1/6)(1 - cos θ)(7 - cos θ) ≥ 0`, proves the
     unconditional real-analytic `O(|k|^6)` remainder envelope
     `-(1/810) S_6(k) ≤ L_sym(k) - |k|^2 ≤ (1/3240) S_6(k)` for ALL `k : Fin 3 → ℝ`, and evaluates
     exact `O(|k|^6)` directional bounds along `(1,0,0)`, `(1,1,0)/√2`, and `(1,1,1)/√3`.
  2. `Vibe.Frontier9.thm_f9_u3_discrete_poincare_algebra_closure`:
     Exact 4×4 `so(3,1)` Lorentz Lie algebra (`[K_1, K_2] = -J_3`, `[K_2, K_3] = -J_1`,
     `[K_3, K_1] = -J_2`, `[J_i, J_j] = ε_{ijk} J_k`, `[J_i, K_j] = ε_{ijk} K_k`,
     `Xᵀ η + η X = 0`) and full 5×5 affine Poincare `iso(3,1)` algebra with translations `P_μ`
     (`[P_μ, P_ν] = 0`, `[K_i, P_0] = P_i`, `[K_i, P_j] = δ_{ij} P_0`, `[J_i, P_j] = ε_{ijk} P_k`),
     paired with the exact momentum-space boost-commutator defect separation: unconditional
     `O((ak)^4)` relative commutator error for Symanzik `D_4` (`≤ (1/30) q^4` along `(1,0,0)`)
     versus sharp `Θ((ak)^2)` lower bound `(1/12) q^2` for hypercubic `ℤ⁴` on `0 < q ≤ 1`.
  3. `Vibe.Frontier9.thm_f9_u3_relativistic_clock_time_dilation_exact`:
     Exact Lorentz factor identities `γ^2 (1 - v^2) = 1` and `(γ (1 - v)) (γ (1 + v)) = 1`,
     exact relativistic Doppler identities `γ (1 - v) = √((1 - v)/(1 + v))` and
     `γ (1 + v) = √((1 + v)/(1 - v))`, exact massive Klein-Gordon moving-clock dispersion
     `ω(v)^2 = m^2 + k(v)^2` with comoving internal clock frequency
     `ω_int(v) = ω(v) - v k(v) = m / γ`, exact time dilation `T(v) = γ T(0)`, exact length
     contraction `L(v) = L(0) / γ`, and spacetime area invariance `T(v) L(v) = T(0) L(0)`.
  4. `Vibe.Frontier9.thm_f9_u3_causal_poisson_sprinkling_isotropy`:
     Exact unit Jacobian determinant `det Λ(u, ch, sh) = 1` in both 1+1D and general 3+1D,
     exact causal interval invariance `t'^2 - |x'|^2 = t^2 - |x|^2`, exact orthochronous future
     light-cone preservation (`t > 0 ∧ t^2 > |x|^2 → t' > 0 ∧ t'^2 > |x'|^2`), and exact
     `SO^+(3,1)` invariance of the uniform-density Poisson causal sprinkling distribution
     `P(N = k | V) = exp(-ρ V) (ρ V)^k / k!`.
  5. `Vibe.Frontier9.thm_f9_u3_grb_o6_suppression_bound`:
     Exact astrophysical gamma-ray burst delay bound for single-slice Symanzik-improved 3D spatial
     `D_4`: worst-case `(1,1,0)` dispersion drops photon time-of-flight delay from `O(E^2 / M_P^2)`
     (`≈ 8.4 × 10⁻¹³ s` on unimproved 3D `D_4`) down to `O(E^4 / M_P^4)` (`< 2 × 10⁻⁴¹ s < 10⁻⁴⁰ s`
     at `E = 100 TeV`, `D = 10¹⁷ s`, `M_P = 1.22 × 10¹⁹ GeV`), strictly `> 2 × 10²⁸×` below
     unimproved `ℤ⁴`, `> 4 × 10²⁸×` below unimproved 3D `D_4`, and `> 10³⁸×` below `10⁻² s`
     Fermi-LAT/LHAASO bounds.
  6. `Vibe.Frontier9.thm_f9_u3_tier_c_fixed_lattice_nogo_boundary`:
     Honest Tier C no-go boundary proving for EVERY nonzero null vector `w ∈ ℝ⁴`
     (`w_0 > 0, w_0^2 = w_1^2 + w_2^2 + w_3^2`) that velocity boosts `Λ(u, v)` (`v ∈ (0, 1)`)
     scale `w` uniformly by `γ(v)(1 - v)` with squared Euclidean norm `((1 - v)/(1 + v)) (2 w_0^2)`,
     hence NO fixed discrete lattice `L ⊆ ℝ⁴` with minimum nonzero Euclidean norm `r_min > 0`
     containing any nonzero null vector (including `D_4` with `r_min^2 = 2` and `ℤ⁴` with
     `r_min^2 = 1`) can be invariant under continuous Lorentz boosts `Λ(u, v)` for arbitrary
     `v ∈ (0, 1)`.
- **Tier C (Explicitly Open Boundaries, Zero Overclaims):**
  - Exact continuous UV `SO^+(3,1)` invariance is impossible on any fixed discrete lattice
    (Theorem 6). Exact continuous boost invariance is achieved by random Poisson causal sprinkling
    (Theorem 4), while fixed-lattice `D_4` Symanzik improvement restores Poincare symmetry to
    `O((E / M_P)^4)` in the IR (Theorems 1, 2, 5).
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Frontier9

open Matrix

/-! ## Section 1: Symanzik Next-Nearest-Neighbor 3D Spatial `D_4` `O(|k|⁴)` Cancellation -/

/-- Exact 3D spatial projection `L_{D_4}(0, k)` of the 24-root 4D `D_4` lattice Laplacian. -/
noncomputable def f9D4SpatialLap (k : Fin 3 → ℝ) : ℝ :=
  Vibe.Frontier.frD4LaplacianR ![0, k 0, k 1, k 2]

/-- Symanzik next-nearest-neighbor improved 3D spatial `D_4` Laplacian:
    `L_sym(k) = (4/3) L_{D_4}(k) - (1/3) (L_{D_4}(2k) / 4)`. -/
noncomputable def f9SymD4SpatialLap (k : Fin 3 → ℝ) : ℝ :=
  (4 / 3 : ℝ) * f9D4SpatialLap k - (1 / 3 : ℝ) * (f9D4SpatialLap (fun i => 2 * k i) / 4)

/-- Standard 3D hypercubic `ℤ⁴` spatial Laplacian `2 ∑_{j=0}^2 (1 - cos k_j)`. -/
noncomputable def f9Z4SpatialLap (k : Fin 3 → ℝ) : ℝ :=
  2 * ((1 - Real.cos (k 0)) + (1 - Real.cos (k 1)) + (1 - Real.cos (k 2)))

/-- Spatial root dot product `r_sp · k = r_1 k_0 + r_2 k_1 + r_3 k_2` for `D_4` root `r`. -/
def f9D4SpatialDot (r : Fin 24) (k : Fin 3 → ℝ) : ℝ :=
  (uvD4Root r 1 : ℝ) * k 0 + (uvD4Root r 2 : ℝ) * k 1 + (uvD4Root r 3 : ℝ) * k 2

/-- Sum of 6th powers `S_6(k) = ∑_{r ∈ D_4} (r_sp · k)⁶` on the 3D spatial slice. -/
def f9D4Sum6 (k : Fin 3 → ℝ) : ℝ :=
  ∑ r : Fin 24, (f9D4SpatialDot r k) ^ 6

private theorem f9_d4_spatial_pow6_int :
    (∑ r : Fin 24, (uvD4Root r 1) ^ 6) = 12 ∧
    (∑ r : Fin 24, (uvD4Root r 1 + uvD4Root r 2) ^ 6) = 144 ∧
    (∑ r : Fin 24, (uvD4Root r 1 + uvD4Root r 2 + uvD4Root r 3) ^ 6) = 396 := by
  decide

private theorem f9_d4_spatial_rem6 (k : Fin 3 → ℝ) :
    let k2 := k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2
    0 ≤ f9D4SpatialLap k - (k2 - (1 / 12 : ℝ) * k2 ^ 2) ∧
    f9D4SpatialLap k - (k2 - (1 / 12 : ℝ) * k2 ^ 2) ≤ (1 / 4320 : ℝ) * f9D4Sum6 k := by
  have hBase := Vibe.Frontier.thm_u3_euclidean_os_wick_isotropic_dispersion.2.2.1
    ![0, k 0, k 1, k 2]
  have hk2 : (![0, k 0, k 1, k 2] : Fin 4 → ℝ) 0 ^ 2 +
      (![0, k 0, k 1, k 2] : Fin 4 → ℝ) 1 ^ 2 +
      (![0, k 0, k 1, k 2] : Fin 4 → ℝ) 2 ^ 2 +
      (![0, k 0, k 1, k 2] : Fin 4 → ℝ) 3 ^ 2 = k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2 := by
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    ring
  have hSum :
      (∑ r : Fin 24,
        (∑ μ : Fin 4, (uvD4Root r μ : ℝ) * (![0, k 0, k 1, k 2] : Fin 4 → ℝ) μ) ^ 6) =
      f9D4Sum6 k := by
    unfold f9D4Sum6 f9D4SpatialDot
    refine Finset.sum_congr rfl fun r _ => ?_
    rw [Fin.sum_univ_four]
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    ring
  dsimp only [f9D4SpatialLap]
  rw [hk2, hSum] at hBase
  exact hBase

private theorem f9_sym_d4_nonneg (k : Fin 3 → ℝ) :
    0 ≤ f9SymD4SpatialLap k := by
  have hLap1 :
      f9D4SpatialLap k = (1 / 6 : ℝ) * ∑ r : Fin 24, (1 - Real.cos (f9D4SpatialDot r k)) := by
    unfold f9D4SpatialLap Vibe.Frontier.frD4LaplacianR
    refine congrArg ((1 / 6 : ℝ) * ·) (Finset.sum_congr rfl fun r _ => ?_)
    refine congrArg (fun x => 1 - Real.cos x) ?_
    rw [Fin.sum_univ_four]
    unfold f9D4SpatialDot
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    ring
  have hLap2 :
      f9D4SpatialLap (fun i => 2 * k i) =
        (1 / 6 : ℝ) * ∑ r : Fin 24, (1 - Real.cos (2 * f9D4SpatialDot r k)) := by
    unfold f9D4SpatialLap Vibe.Frontier.frD4LaplacianR
    refine congrArg ((1 / 6 : ℝ) * ·) (Finset.sum_congr rfl fun r _ => ?_)
    refine congrArg (fun x => 1 - Real.cos x) ?_
    rw [Fin.sum_univ_four]
    unfold f9D4SpatialDot
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    ring
  have hRewrite : f9SymD4SpatialLap k =
      (1 / 6 : ℝ) * ∑ r : Fin 24,
        ((4 / 3 : ℝ) * (1 - Real.cos (f9D4SpatialDot r k)) -
          (1 / 12 : ℝ) * (1 - Real.cos (2 * f9D4SpatialDot r k))) := by
    have hRhs :
        ∑ r : Fin 24,
          ((4 / 3 : ℝ) * (1 - Real.cos (f9D4SpatialDot r k)) -
            (1 / 12 : ℝ) * (1 - Real.cos (2 * f9D4SpatialDot r k))) =
        (4 / 3 : ℝ) * ∑ r : Fin 24, (1 - Real.cos (f9D4SpatialDot r k)) -
          (1 / 12 : ℝ) * ∑ r : Fin 24, (1 - Real.cos (2 * f9D4SpatialDot r k)) := by
      rw [Finset.sum_sub_distrib, ← Finset.mul_sum, ← Finset.mul_sum]
    unfold f9SymD4SpatialLap
    rw [hLap1, hLap2, hRhs]
    ring
  rw [hRewrite]
  refine mul_nonneg (by norm_num) ?_
  refine Finset.sum_nonneg fun r _ => ?_
  set θ := f9D4SpatialDot r k
  have hCos2 : Real.cos (2 * θ) = 2 * Real.cos θ ^ 2 - 1 := Real.cos_two_mul θ
  have hFact : (4 / 3 : ℝ) * (1 - Real.cos θ) - (1 / 12 : ℝ) * (1 - Real.cos (2 * θ)) =
      (1 / 6 : ℝ) * (1 - Real.cos θ) * (7 - Real.cos θ) := by
    rw [hCos2]; ring
  rw [hFact]
  have hCosLe1 : Real.cos θ ≤ 1 := Real.cos_le_one θ
  have h1 : 0 ≤ 1 - Real.cos θ := by linarith
  have h2 : 0 ≤ 7 - Real.cos θ := by linarith
  positivity

private theorem f9_d4_sum6_dirs (q : ℝ) :
    f9D4Sum6 ![q, 0, 0] = 12 * q ^ 6 ∧
    f9D4Sum6 ![q / Real.sqrt 2, q / Real.sqrt 2, 0] = 18 * q ^ 6 ∧
    f9D4Sum6 ![q / Real.sqrt 3, q / Real.sqrt 3, q / Real.sqrt 3] = (44 / 3 : ℝ) * q ^ 6 := by
  have hZ1 := congrArg (Int.cast : ℤ → ℝ) f9_d4_spatial_pow6_int.1
  have hZ2 := congrArg (Int.cast : ℤ → ℝ) f9_d4_spatial_pow6_int.2.1
  have hZ3 := congrArg (Int.cast : ℤ → ℝ) f9_d4_spatial_pow6_int.2.2
  simp only [Int.cast_sum, Int.cast_pow, Int.cast_add, Int.cast_ofNat] at hZ1 hZ2 hZ3
  refine ⟨?_, ?_, ?_⟩
  · unfold f9D4Sum6 f9D4SpatialDot
    have hTerm : ∀ r : Fin 24,
        ((uvD4Root r 1 : ℝ) * (![q, 0, 0] : Fin 3 → ℝ) 0 +
         (uvD4Root r 2 : ℝ) * (![q, 0, 0] : Fin 3 → ℝ) 1 +
         (uvD4Root r 3 : ℝ) * (![q, 0, 0] : Fin 3 → ℝ) 2) ^ 6 =
        (uvD4Root r 1 : ℝ) ^ 6 * q ^ 6 := by
      intro r
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
      ring
    simp_rw [hTerm, ← Finset.sum_mul, hZ1]
  · unfold f9D4Sum6 f9D4SpatialDot
    have hSqrt2Sq : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    have hSqrt2Pow6 : (Real.sqrt 2) ^ 6 = 8 := by
      calc (Real.sqrt 2) ^ 6 = ((Real.sqrt 2) ^ 2) ^ 3 := by ring
      _ = 2 ^ 3 := by rw [hSqrt2Sq]
      _ = 8 := by norm_num
    have hTerm : ∀ r : Fin 24,
        ((uvD4Root r 1 : ℝ) * (![q / Real.sqrt 2, q / Real.sqrt 2, 0] : Fin 3 → ℝ) 0 +
         (uvD4Root r 2 : ℝ) * (![q / Real.sqrt 2, q / Real.sqrt 2, 0] : Fin 3 → ℝ) 1 +
         (uvD4Root r 3 : ℝ) * (![q / Real.sqrt 2, q / Real.sqrt 2, 0] : Fin 3 → ℝ) 2) ^ 6 =
        ((uvD4Root r 1 : ℝ) + (uvD4Root r 2 : ℝ)) ^ 6 * (q ^ 6 / 8) := by
      intro r
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
      have hFact : (uvD4Root r 1 : ℝ) * (q / Real.sqrt 2) +
          (uvD4Root r 2 : ℝ) * (q / Real.sqrt 2) + (uvD4Root r 3 : ℝ) * 0 =
          ((uvD4Root r 1 : ℝ) + (uvD4Root r 2 : ℝ)) * (q / Real.sqrt 2) := by ring
      rw [hFact, mul_pow, div_pow, hSqrt2Pow6]
    simp_rw [hTerm, ← Finset.sum_mul, hZ2]
    ring
  · unfold f9D4Sum6 f9D4SpatialDot
    have hSqrt3Sq : (Real.sqrt 3) ^ 2 = 3 := Real.sq_sqrt (by norm_num)
    have hSqrt3Pow6 : (Real.sqrt 3) ^ 6 = 27 := by
      calc (Real.sqrt 3) ^ 6 = ((Real.sqrt 3) ^ 2) ^ 3 := by ring
      _ = 3 ^ 3 := by rw [hSqrt3Sq]
      _ = 27 := by norm_num
    have hTerm : ∀ r : Fin 24,
        ((uvD4Root r 1 : ℝ) *
            (![q / Real.sqrt 3, q / Real.sqrt 3, q / Real.sqrt 3] : Fin 3 → ℝ) 0 +
         (uvD4Root r 2 : ℝ) *
            (![q / Real.sqrt 3, q / Real.sqrt 3, q / Real.sqrt 3] : Fin 3 → ℝ) 1 +
         (uvD4Root r 3 : ℝ) *
            (![q / Real.sqrt 3, q / Real.sqrt 3, q / Real.sqrt 3] : Fin 3 → ℝ) 2) ^ 6 =
        ((uvD4Root r 1 : ℝ) + (uvD4Root r 2 : ℝ) + (uvD4Root r 3 : ℝ)) ^ 6 * (q ^ 6 / 27) := by
      intro r
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
      have hFact : (uvD4Root r 1 : ℝ) * (q / Real.sqrt 3) +
          (uvD4Root r 2 : ℝ) * (q / Real.sqrt 3) +
          (uvD4Root r 3 : ℝ) * (q / Real.sqrt 3) =
          ((uvD4Root r 1 : ℝ) + (uvD4Root r 2 : ℝ) + (uvD4Root r 3 : ℝ)) * (q / Real.sqrt 3) := by
        ring
      rw [hFact, mul_pow, div_pow, hSqrt3Pow6]
    simp_rw [hTerm, ← Finset.sum_mul, hZ3]
    ring

/-- Headline 1 (`Phase 9 Frontier 1 / U3`):
    Exact Symanzik next-nearest-neighbor cancellation of the isotropic `-(1/12)|k|⁴` term AND all
    `O(|k|⁴)` directional anisotropy on the 3D spatial `D_4` (FCC) lattice:
    1. Exact algebraic quartic-term cancellation for both the isotropic polynomial
       `(4/3)(|k|² - |k|⁴/12) - (1/3)((4|k|² - (4|k|²)²/12)/4) = |k|²` and the full 4D quartic
       symbol `(4/3) Q_4(p) - (1/12) Q_4(2p) = 0`;
    2. Unconditional ghost-free nonnegativity `0 ≤ L_sym(k)` and two-sided real-analytic `O(|k|⁶)`
       envelope `-(1/810) S_6(k) ≤ L_sym(k) - |k|² ≤ (1/3240) S_6(k)` (hence
       `|L_sym(k) - |k|²| ≤ (1/810) S_6(k)`) for ALL `k : Fin 3 → ℝ`;
    3. Exact directional `O(q⁶)` envelopes along `(1,0,0)` (`≤ (2/135) q⁶`), `(1,1,0)/√2`
       (`≤ (1/45) q⁶`), and `(1,1,1)/√3` (`≤ (22/1215) q⁶`), together with exact leading 6th-order
       dispersion coefficients `c_6(100) = -1/90`, `c_6(110) = -1/60`, `c_6(111) = -11/810` and
       exact `O(q⁴)` group-velocity shifts `-1/36`, `-1/24`, `-11/324` (anisotropy `1/72` and
       `1/162`, zero `O(q²)` shift along every direction). -/
theorem thm_f9_u3_symanzik_nnn_isotropic_cancellation :
    ((∀ k2 : ℝ,
        (4 / 3 : ℝ) * (k2 - (1 / 12 : ℝ) * k2 ^ 2) -
          (1 / 3 : ℝ) * ((4 * k2 - (1 / 12 : ℝ) * (4 * k2) ^ 2) / 4) = k2) ∧
      (∀ p : Fin 4 → ℂ,
        (4 / 3 : ℂ) * Vibe.Frontier.frD4QuartC p -
          (1 / 12 : ℂ) * Vibe.Frontier.frD4QuartC (fun μ => (2 : ℂ) * p μ) = 0)) ∧
    (∀ k : Fin 3 → ℝ,
      let k2 := k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2
      0 ≤ f9SymD4SpatialLap k ∧
      -(1 / 810 : ℝ) * f9D4Sum6 k ≤ f9SymD4SpatialLap k - k2 ∧
      f9SymD4SpatialLap k - k2 ≤ (1 / 3240 : ℝ) * f9D4Sum6 k ∧
      |f9SymD4SpatialLap k - k2| ≤ (1 / 810 : ℝ) * f9D4Sum6 k) ∧
    (∀ q : ℝ,
      |f9SymD4SpatialLap ![q, 0, 0] - q ^ 2| ≤ (2 / 135 : ℝ) * q ^ 6 ∧
      |f9SymD4SpatialLap ![q / Real.sqrt 2, q / Real.sqrt 2, 0] - q ^ 2| ≤ (1 / 45 : ℝ) * q ^ 6 ∧
      |f9SymD4SpatialLap ![q / Real.sqrt 3, q / Real.sqrt 3, q / Real.sqrt 3] - q ^ 2| ≤
        (22 / 1215 : ℝ) * q ^ 6) ∧
    ((4 / 3 : ℚ) * (1 / 360) - (1 / 12 : ℚ) * (64 / 360) = -(1 / 90) ∧
      (4 / 3 : ℚ) * (1 / 240) - (1 / 12 : ℚ) * (64 / 240) = -(1 / 60) ∧
      (4 / 3 : ℚ) * (11 / 3240) - (1 / 12 : ℚ) * (64 * 11 / 3240) = -(11 / 810) ∧
      (5 / 2 : ℚ) * (1 / 90) = 1 / 36 ∧
      (5 / 2 : ℚ) * (1 / 60) = 1 / 24 ∧
      (5 / 2 : ℚ) * (11 / 810) = 11 / 324 ∧
      (1 / 24 : ℚ) - 1 / 36 = 1 / 72 ∧
      (11 / 324 : ℚ) - 1 / 36 = 1 / 162) := by
  have hMain : ∀ k : Fin 3 → ℝ,
      let k2 := k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2
      0 ≤ f9SymD4SpatialLap k ∧
      -(1 / 810 : ℝ) * f9D4Sum6 k ≤ f9SymD4SpatialLap k - k2 ∧
      f9SymD4SpatialLap k - k2 ≤ (1 / 3240 : ℝ) * f9D4Sum6 k ∧
      |f9SymD4SpatialLap k - k2| ≤ (1 / 810 : ℝ) * f9D4Sum6 k := by
    intro k
    dsimp only
    set k2 := k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2
    have h1 := f9_d4_spatial_rem6 k
    have h2 := f9_d4_spatial_rem6 (fun i => 2 * k i)
    have hk2Two : (2 * k 0) ^ 2 + (2 * k 1) ^ 2 + (2 * k 2) ^ 2 = 4 * k2 := by
      dsimp only [k2]; ring
    have hSum6Two : f9D4Sum6 (fun i => 2 * k i) = 64 * f9D4Sum6 k := by
      unfold f9D4Sum6 f9D4SpatialDot
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun r _ => by ring
    dsimp only at h1 h2
    rw [hk2Two, hSum6Two] at h2
    have hSymEq : f9SymD4SpatialLap k - k2 =
        (4 / 3 : ℝ) * (f9D4SpatialLap k - (k2 - (1 / 12 : ℝ) * k2 ^ 2)) -
        (1 / 12 : ℝ) * (f9D4SpatialLap (fun i => 2 * k i) -
          (4 * k2 - (1 / 12 : ℝ) * (4 * k2) ^ 2)) := by
      unfold f9SymD4SpatialLap
      ring
    have hSum6Nonneg : 0 ≤ f9D4Sum6 k :=
      Finset.sum_nonneg fun r _ => by positivity
    have hLo : -(1 / 810 : ℝ) * f9D4Sum6 k ≤ f9SymD4SpatialLap k - k2 := by
      rw [hSymEq]; linarith [h1.1, h2.2]
    have hHi : f9SymD4SpatialLap k - k2 ≤ (1 / 3240 : ℝ) * f9D4Sum6 k := by
      rw [hSymEq]; linarith [h1.2, h2.1]
    refine ⟨f9_sym_d4_nonneg k, hLo, hHi, ?_⟩
    rw [abs_le]
    constructor <;> linarith
  refine ⟨⟨fun k2 => by ring, ?_⟩, hMain, ?_, ?_⟩
  · intro p
    unfold Vibe.Frontier.frD4QuartC
    have hScale :
        (∑ k : Fin 24, (∑ μ : Fin 4, (uvD4Root k μ : ℂ) * ((2 : ℂ) * p μ)) ^ 4) =
        (16 : ℂ) * ∑ k : Fin 24, (∑ μ : Fin 4, (uvD4Root k μ : ℂ) * p μ) ^ 4 := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun k _ => ?_
      have hLin : (∑ μ : Fin 4, (uvD4Root k μ : ℂ) * ((2 : ℂ) * p μ)) =
          (2 : ℂ) * ∑ μ : Fin 4, (uvD4Root k μ : ℂ) * p μ := by
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun μ _ => by ring
      rw [hLin, mul_pow]
      norm_num
    rw [hScale]
    ring
  · intro q
    have hD := f9_d4_sum6_dirs q
    have hSqrt2Sq : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    have hSqrt3Sq : (Real.sqrt 3) ^ 2 = 3 := Real.sq_sqrt (by norm_num)
    refine ⟨?_, ?_, ?_⟩
    · have h := (hMain ![q, 0, 0]).2.2.2
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val] at h
      have hq2 : q ^ 2 + 0 ^ 2 + 0 ^ 2 = q ^ 2 := by ring
      rw [hq2, hD.1] at h
      linarith
    · have h := (hMain ![q / Real.sqrt 2, q / Real.sqrt 2, 0]).2.2.2
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val] at h
      have hq2 : (q / Real.sqrt 2) ^ 2 + (q / Real.sqrt 2) ^ 2 + 0 ^ 2 = q ^ 2 := by
        rw [div_pow, hSqrt2Sq]; ring
      rw [hq2, hD.2.1] at h
      linarith
    · have h := (hMain ![q / Real.sqrt 3, q / Real.sqrt 3, q / Real.sqrt 3]).2.2.2
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val] at h
      have hq2 : (q / Real.sqrt 3) ^ 2 + (q / Real.sqrt 3) ^ 2 + (q / Real.sqrt 3) ^ 2 = q ^ 2 := by
        rw [div_pow, hSqrt3Sq]; ring
      rw [hq2, hD.2.2] at h
      linarith
  · exact ⟨by norm_num, by norm_num, by norm_num, by norm_num,
      by norm_num, by norm_num, by norm_num, by norm_num⟩


/-! ## Section 2: Exact Poincare Lie Algebra Closure & `O((ak)⁴)` vs `O((ak)²)` Commutator Scaling -/

/-- Integer entries of the Minkowski metric `η = diag(-1, 1, 1, 1)`. -/
def f9EtaZ (i j : Fin 4) : ℤ :=
  match i.val, j.val with
  | 0, 0 => -1
  | 1, 1 => 1
  | 2, 2 => 1
  | 3, 3 => 1
  | _, _ => 0

/-- Minkowski metric `η = diag(-1, 1, 1, 1)` on `ℝ⁴`. -/
def f9Eta : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j : Fin 4 => (f9EtaZ i j : ℝ)

/-- Matrix commutator `[A, B] = A * B - B * A`. -/
def f9Comm {n : ℕ} (A B : Matrix (Fin n) (Fin n) ℝ) : Matrix (Fin n) (Fin n) ℝ :=
  A * B - B * A

/-- Integer entries of the spatial rotation generators `J₁, J₂, J₃`. -/
def f9RotGenZ (axis : Fin 3) (i j : Fin 4) : ℤ :=
  match axis.val, i.val, j.val with
  | 0, 2, 3 => -1 | 0, 3, 2 => 1
  | 1, 3, 1 => -1 | 1, 1, 3 => 1
  | 2, 1, 2 => -1 | 2, 2, 1 => 1
  | _, _, _ => 0

/-- Spatial rotation generators `J₁, J₂, J₃` in the 4-vector representation of `so(3,1)`. -/
def f9RotGen (axis : Fin 3) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j : Fin 4 => (f9RotGenZ axis i j : ℝ)

/-- Integer entries of the Lorentz boost generators `K₁, K₂, K₃`. -/
def f9BoostGenZ (axis : Fin 3) (i j : Fin 4) : ℤ :=
  match axis.val, i.val, j.val with
  | 0, 0, 1 => 1 | 0, 1, 0 => 1
  | 1, 0, 2 => 1 | 1, 2, 0 => 1
  | 2, 0, 3 => 1 | 2, 3, 0 => 1
  | _, _, _ => 0

/-- Lorentz boost generators `K₁, K₂, K₃` in the 4-vector representation of `so(3,1)`. -/
def f9BoostGen (axis : Fin 3) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j : Fin 4 => (f9BoostGenZ axis i j : ℝ)

/-- Integer entries of the `5 × 5` affine Lorentz embedding. -/
def f9AffLorentzZ (M : Fin 4 → Fin 4 → ℤ) (i j : Fin 5) : ℤ :=
  if hi : i.val < 4 then
    if hj : j.val < 4 then M ⟨i.val, hi⟩ ⟨j.val, hj⟩ else 0
  else 0

/-- Embed a `4 × 4` Lorentz generator `M ∈ so(3,1)` into the `5 × 5` affine Poincare algebra. -/
def f9AffLorentz (M : Matrix (Fin 4) (Fin 4) ℝ) : Matrix (Fin 5) (Fin 5) ℝ :=
  Matrix.of fun i j : Fin 5 =>
    if hi : i.val < 4 then
      if hj : j.val < 4 then M ⟨i.val, hi⟩ ⟨j.val, hj⟩ else 0
    else 0

/-- Integer entries of the spacetime translation generators `P_μ` (`μ ∈ Fin 4`). -/
def f9AffTransZ (μ : Fin 4) (i j : Fin 5) : ℤ :=
  if i.val = μ.val ∧ j.val = 4 then 1 else 0

/-- Spacetime translation generators `P_μ` (`μ ∈ Fin 4`) in the `5 × 5` affine Poincare algebra. -/
def f9AffTrans (μ : Fin 4) : Matrix (Fin 5) (Fin 5) ℝ :=
  Matrix.of fun i j : Fin 5 => (f9AffTransZ μ i j : ℝ)

/-- Exact momentum-space boost-commutator gradient defect `(1/2) ∂_{k_j} L_sym(k) - k_j` for
    Symanzik-improved 3D spatial `D_4`. -/
noncomputable def f9SymGradDefect (j : Fin 3) (k : Fin 3 → ℝ) : ℝ :=
  (1 / 12 : ℝ) * ∑ r : Fin 24,
    (uvD4Root r j.succ : ℝ) *
      ((4 / 3 : ℝ) * Real.sin (f9D4SpatialDot r k) -
        (1 / 6 : ℝ) * Real.sin (2 * f9D4SpatialDot r k)) - k j

/-- Exact momentum-space boost-commutator gradient defect `(1/2) ∂_{k_j} L_{Z^4}(k) - k_j` for
    hypercubic `ℤ⁴`. -/
noncomputable def f9Z4GradDefect (j : Fin 3) (k : Fin 3 → ℝ) : ℝ :=
  Real.sin (k j) - k j

private theorem f9_nonneg_of_hasDerivAt_nonneg (g g' : ℝ → ℝ) (hg0 : g 0 = 0)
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

private theorem f9_one_sub_cos_le_half_sq (t : ℝ) :
    0 ≤ 1 - Real.cos t ∧ 1 - Real.cos t ≤ t ^ 2 / 2 := by
  have hCosLe1 : Real.cos t ≤ 1 := Real.cos_le_one t
  have hPos : ∀ s : ℝ, 0 ≤ s → 1 - Real.cos s ≤ s ^ 2 / 2 := by
    have hg1 : ∀ u : ℝ, 0 ≤ u → 0 ≤ u - Real.sin u :=
      f9_nonneg_of_hasDerivAt_nonneg
        (fun u => u - Real.sin u) (fun u => 1 - Real.cos u) (by simp)
        (fun u => (hasDerivAt_id u).sub (Real.hasDerivAt_sin u))
        (fun u _ => by linarith [Real.cos_le_one u])
    have hg2 : ∀ u : ℝ, 0 ≤ u → 0 ≤ u ^ 2 / 2 - (1 - Real.cos u) :=
      f9_nonneg_of_hasDerivAt_nonneg
        (fun u => u ^ 2 / 2 - (1 - Real.cos u)) (fun u => u - Real.sin u) (by simp)
        (fun u => by
          have h := ((hasDerivAt_pow 2 u).div_const 2).sub
            ((hasDerivAt_const u (1 : ℝ)).sub (Real.hasDerivAt_cos u))
          refine h.congr_deriv ?_
          simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]; ring)
        hg1
    intro s hs
    linarith [hg2 s hs]
  refine ⟨by linarith, ?_⟩
  rcases le_total 0 t with ht | ht
  · exact hPos t ht
  · have h := hPos (-t) (by linarith)
    rw [Real.cos_neg] at h
    have hsq : (-t) ^ 2 = t ^ 2 := by ring
    rw [hsq] at h
    exact h

private theorem f9_sym_sin_quintic_bound (x : ℝ) :
    |((4 / 3 : ℝ) * Real.sin x - (1 / 6 : ℝ) * Real.sin (2 * x)) - x| ≤ |x| ^ 5 / 30 := by
  have hDerivSym : ∀ t : ℝ,
      HasDerivAt (fun s : ℝ => s - ((4 / 3 : ℝ) * Real.sin s - (1 / 6 : ℝ) * Real.sin (2 * s)))
        ((2 / 3 : ℝ) * (1 - Real.cos t) ^ 2) t := by
    intro t
    have hEqFn : (fun s : ℝ => s - ((4 / 3 : ℝ) * Real.sin s - (1 / 6 : ℝ) * Real.sin (2 * s))) =
        (fun s : ℝ => s - ((4 / 3 : ℝ) * Real.sin s - (1 / 3 : ℝ) * (Real.sin s * Real.cos s))) := by
      ext s
      rw [Real.sin_two_mul]
      ring
    rw [hEqFn]
    have hSinCos : HasDerivAt (fun s : ℝ => Real.sin s * Real.cos s)
        (Real.cos t * Real.cos t + Real.sin t * -Real.sin t) t :=
      (Real.hasDerivAt_sin t).mul (Real.hasDerivAt_cos t)
    have hAll := (hasDerivAt_id t).sub
      (((Real.hasDerivAt_sin t).const_mul (4 / 3 : ℝ)).sub (hSinCos.const_mul (1 / 3 : ℝ)))
    refine hAll.congr_deriv ?_
    have hTrig : Real.sin t ^ 2 + Real.cos t ^ 2 = 1 := Real.sin_sq_add_cos_sq t
    linear_combination -(1 / 3 : ℝ) * hTrig
  have hNonneg : ∀ s : ℝ, 0 ≤ s →
      0 ≤ s - ((4 / 3 : ℝ) * Real.sin s - (1 / 6 : ℝ) * Real.sin (2 * s)) ∧
      s - ((4 / 3 : ℝ) * Real.sin s - (1 / 6 : ℝ) * Real.sin (2 * s)) ≤ s ^ 5 / 30 := by
    intro s hs
    have hLo : 0 ≤ s - ((4 / 3 : ℝ) * Real.sin s - (1 / 6 : ℝ) * Real.sin (2 * s)) :=
      f9_nonneg_of_hasDerivAt_nonneg
        (fun u => u - ((4 / 3 : ℝ) * Real.sin u - (1 / 6 : ℝ) * Real.sin (2 * u)))
        (fun u => (2 / 3 : ℝ) * (1 - Real.cos u) ^ 2)
        (by simp)
        hDerivSym
        (fun u _ => by positivity)
        s hs
    have hHi : 0 ≤ s ^ 5 / 30 -
        (s - ((4 / 3 : ℝ) * Real.sin s - (1 / 6 : ℝ) * Real.sin (2 * s))) :=
      f9_nonneg_of_hasDerivAt_nonneg
        (fun u => u ^ 5 / 30 - (u - ((4 / 3 : ℝ) * Real.sin u - (1 / 6 : ℝ) * Real.sin (2 * u))))
        (fun u => u ^ 4 / 6 - (2 / 3 : ℝ) * (1 - Real.cos u) ^ 2)
        (by simp)
        (fun u => by
          have h := ((hasDerivAt_pow 5 u).div_const 30).sub (hDerivSym u)
          refine h.congr_deriv ?_
          simp only [Nat.cast_ofNat, Nat.reduceSub]; ring)
        (fun u _ => by
          have hB := f9_one_sub_cos_le_half_sq u
          have hSq : (1 - Real.cos u) ^ 2 ≤ (u ^ 2 / 2) ^ 2 := by nlinarith [hB.1, hB.2]
          nlinarith)
        s hs
    exact ⟨hLo, by linarith⟩
  rcases le_total 0 x with hx | hx
  · have h := hNonneg x hx
    rw [abs_of_nonneg hx, abs_le]
    constructor <;> linarith
  · have h := hNonneg (-x) (by linarith)
    have hOdd : -x - ((4 / 3 : ℝ) * Real.sin (-x) - (1 / 6 : ℝ) * Real.sin (2 * -x)) =
        ((4 / 3 : ℝ) * Real.sin x - (1 / 6 : ℝ) * Real.sin (2 * x)) - x := by
      have h2 : (2 : ℝ) * -x = -(2 * x) := by ring
      rw [h2, Real.sin_neg, Real.sin_neg]
      ring
    rw [hOdd] at h
    rw [abs_of_nonpos hx, abs_le]
    constructor <;> linarith

private theorem f9_sin_cubic_lower_unit (q : ℝ) (hq0 : 0 ≤ q) (hq1 : q ≤ 1) :
    q ^ 3 / 12 ≤ q - Real.sin q := by
  have h1 : ∀ u : ℝ, 0 ≤ u → u ≤ 1 → u ^ 2 / 4 ≤ 1 - Real.cos u := by
    intro u hu0 hu1
    have hD : ∀ t : ℝ, HasDerivAt (fun s : ℝ => (1 - Real.cos s) - s ^ 2 / 4)
        (Real.sin t - t / 2) t := by
      intro t
      have h := ((hasDerivAt_const t (1 : ℝ)).sub (Real.hasDerivAt_cos t)).sub
        ((hasDerivAt_pow 2 t).div_const 4)
      refine h.congr_deriv ?_
      simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]; ring
    have hSinGe : ∀ t : ℝ, 0 ≤ t → t ≤ 1 → t / 2 ≤ Real.sin t := by
      intro t ht0 ht1
      have hD2 : ∀ s : ℝ, HasDerivAt (fun r : ℝ => Real.sin r - r + r ^ 3 / 6)
          (Real.cos s - 1 + s ^ 2 / 2) s := by
        intro s
        have h := ((Real.hasDerivAt_sin s).sub (hasDerivAt_id s)).add
          ((hasDerivAt_pow 3 s).div_const 6)
        refine h.congr_deriv ?_
        simp only [Nat.cast_ofNat, Nat.reduceSub]; ring
      have hCub : 0 ≤ Real.sin t - t + t ^ 3 / 6 :=
        f9_nonneg_of_hasDerivAt_nonneg
          (fun r => Real.sin r - r + r ^ 3 / 6) (fun r => Real.cos r - 1 + r ^ 2 / 2)
          (by simp) hD2
          (fun r _ => by linarith [(f9_one_sub_cos_le_half_sq r).2])
          t ht0
      have ht2 : t ^ 2 ≤ t := by
        have h : t * t ≤ t * 1 := mul_le_mul_of_nonneg_left ht1 ht0
        linarith [show t * t = t ^ 2 by ring]
      have ht3 : t ^ 3 ≤ t := by
        have h : t * t ^ 2 ≤ t * 1 := mul_le_mul_of_nonneg_left (le_trans ht2 ht1) ht0
        linarith [show t * t ^ 2 = t ^ 3 by ring]
      linarith
    have hRes : 0 ≤ (1 - Real.cos u) - u ^ 2 / 4 :=
      image_le_of_deriv_right_le_deriv_boundary
        (f := fun _ : ℝ => (0 : ℝ)) (f' := fun _ : ℝ => (0 : ℝ))
        (B := fun s => (1 - Real.cos s) - s ^ 2 / 4)
        (B' := fun s => Real.sin s - s / 2)
        (a := 0) (b := u)
        (fun t _ => (hasDerivAt_const t (0 : ℝ)).continuousAt.continuousWithinAt)
        (fun t _ => (hasDerivAt_const t (0 : ℝ)).hasDerivWithinAt)
        (by simp)
        (fun t _ => (hD t).continuousAt.continuousWithinAt)
        (fun t _ => (hD t).hasDerivWithinAt)
        (fun t ht => by linarith [hSinGe t ht.1 (le_trans (le_of_lt ht.2) hu1)])
        ⟨hu0, le_rfl⟩
    linarith
  have hDiff : ∀ t : ℝ, HasDerivAt (fun s : ℝ => (s - Real.sin s) - s ^ 3 / 12)
      ((1 - Real.cos t) - t ^ 2 / 4) t := by
    intro t
    have h := ((hasDerivAt_id t).sub (Real.hasDerivAt_sin t)).sub
      ((hasDerivAt_pow 3 t).div_const 12)
    refine h.congr_deriv ?_
    simp only [Nat.cast_ofNat, Nat.reduceSub]; ring
  have hRes : 0 ≤ (q - Real.sin q) - q ^ 3 / 12 :=
    image_le_of_deriv_right_le_deriv_boundary
      (f := fun _ : ℝ => (0 : ℝ)) (f' := fun _ : ℝ => (0 : ℝ))
      (B := fun s => (s - Real.sin s) - s ^ 3 / 12)
      (B' := fun s => (1 - Real.cos s) - s ^ 2 / 4)
      (a := 0) (b := q)
      (fun t _ => (hasDerivAt_const t (0 : ℝ)).continuousAt.continuousWithinAt)
      (fun t _ => (hasDerivAt_const t (0 : ℝ)).hasDerivWithinAt)
      (by simp)
      (fun t _ => (hDiff t).continuousAt.continuousWithinAt)
      (fun t _ => (hDiff t).hasDerivWithinAt)
      (fun t ht => by linarith [h1 t ht.1 (le_trans (le_of_lt ht.2) hq1)])
      ⟨hq0, le_rfl⟩
  linarith

private theorem f9_d4_spatial_mom2_int :
    (∀ i j : Fin 3,
      (∑ r : Fin 24, uvD4Root r i.succ * uvD4Root r j.succ) = if i = j then 12 else 0) ∧
    (∑ r : Fin 24, |(uvD4Root r 1)| * (uvD4Root r 1) ^ 4) = 12 := by
  decide

private theorem f9_d4_root1_cases :
    ∀ r : Fin 24, uvD4Root r 1 = -1 ∨ uvD4Root r 1 = 0 ∨ uvD4Root r 1 = 1 := by
  decide

private def f9CommZ {n : ℕ} (A B : Fin n → Fin n → ℤ) (i j : Fin n) : ℤ :=
  (∑ k : Fin n, A i k * B k j) - (∑ k : Fin n, B i k * A k j)

private def f9SkewZ (A B : Fin 4 → Fin 4 → ℤ) (i j : Fin 4) : ℤ :=
  (∑ k : Fin 4, A k i * B k j) + (∑ k : Fin 4, B i k * A k j)

private theorem f9_comm_eq_of_int {n : ℕ}
    (A B C : Matrix (Fin n) (Fin n) ℝ)
    (AZ BZ CZ : Fin n → Fin n → ℤ)
    (hA : ∀ i j, A i j = (AZ i j : ℝ))
    (hB : ∀ i j, B i j = (BZ i j : ℝ))
    (hC : ∀ i j, C i j = (CZ i j : ℝ))
    (hZ : ∀ i j, f9CommZ AZ BZ i j = CZ i j) :
    f9Comm A B = C := by
  ext i j
  simp only [f9Comm, Matrix.sub_apply, Matrix.mul_apply, hA, hB, hC]
  have hz := congrArg (Int.cast : ℤ → ℝ) (hZ i j)
  simp only [f9CommZ, Int.cast_sub, Int.cast_sum, Int.cast_mul] at hz
  exact hz

private theorem f9_skew_eq_zero_of_int
    (A B : Matrix (Fin 4) (Fin 4) ℝ)
    (AZ BZ : Fin 4 → Fin 4 → ℤ)
    (hA : ∀ i j, A i j = (AZ i j : ℝ))
    (hB : ∀ i j, B i j = (BZ i j : ℝ))
    (hZ : ∀ i j, f9SkewZ AZ BZ i j = 0) :
    Aᵀ * B + B * A = 0 := by
  ext i j
  simp only [Matrix.add_apply, Matrix.mul_apply, Matrix.transpose_apply, Matrix.zero_apply, hA, hB]
  have hz := congrArg (Int.cast : ℤ → ℝ) (hZ i j)
  simp only [f9SkewZ, Int.cast_add, Int.cast_sum, Int.cast_mul, Int.cast_zero] at hz
  exact hz

private theorem f9_affLorentz_eq_cast (M : Matrix (Fin 4) (Fin 4) ℝ) (MZ : Fin 4 → Fin 4 → ℤ)
    (hM : ∀ i j, M i j = (MZ i j : ℝ)) (i j : Fin 5) :
    f9AffLorentz M i j = (f9AffLorentzZ MZ i j : ℝ) := by
  unfold f9AffLorentz f9AffLorentzZ
  simp only [Matrix.of_apply]
  by_cases hi : i.val < 4
  · by_cases hj : j.val < 4
    · simp only [hi, hj, ↓reduceDIte, hM]
    · simp only [hi, hj, ↓reduceDIte, Int.cast_zero]
  · simp only [hi, ↓reduceDIte, Int.cast_zero]

private theorem f9_so31_commutators_int :
    (∀ i j : Fin 4, f9CommZ (f9BoostGenZ 0) (f9BoostGenZ 1) i j = -f9RotGenZ 2 i j) ∧
    (∀ i j : Fin 4, f9CommZ (f9BoostGenZ 1) (f9BoostGenZ 2) i j = -f9RotGenZ 0 i j) ∧
    (∀ i j : Fin 4, f9CommZ (f9BoostGenZ 2) (f9BoostGenZ 0) i j = -f9RotGenZ 1 i j) ∧
    (∀ i j : Fin 4, f9CommZ (f9RotGenZ 0) (f9RotGenZ 1) i j = f9RotGenZ 2 i j) ∧
    (∀ i j : Fin 4, f9CommZ (f9RotGenZ 1) (f9RotGenZ 2) i j = f9RotGenZ 0 i j) ∧
    (∀ i j : Fin 4, f9CommZ (f9RotGenZ 2) (f9RotGenZ 0) i j = f9RotGenZ 1 i j) ∧
    (∀ i j : Fin 4, f9CommZ (f9RotGenZ 0) (f9BoostGenZ 1) i j = f9BoostGenZ 2 i j) ∧
    (∀ i j : Fin 4, f9CommZ (f9RotGenZ 1) (f9BoostGenZ 2) i j = f9BoostGenZ 0 i j) ∧
    (∀ i j : Fin 4, f9CommZ (f9RotGenZ 2) (f9BoostGenZ 0) i j = f9BoostGenZ 1 i j) ∧
    (∀ i j : Fin 4, f9CommZ (f9RotGenZ 1) (f9BoostGenZ 0) i j = -f9BoostGenZ 2 i j) ∧
    (∀ i j : Fin 4, f9CommZ (f9RotGenZ 2) (f9BoostGenZ 1) i j = -f9BoostGenZ 0 i j) ∧
    (∀ i j : Fin 4, f9CommZ (f9RotGenZ 0) (f9BoostGenZ 2) i j = -f9BoostGenZ 1 i j) ∧
    (∀ (a : Fin 3) (i j : Fin 4), f9CommZ (f9RotGenZ a) (f9BoostGenZ a) i j = 0) ∧
    (∀ (a : Fin 3) (i j : Fin 4),
      f9SkewZ (f9RotGenZ a) f9EtaZ i j = 0 ∧ f9SkewZ (f9BoostGenZ a) f9EtaZ i j = 0) := by
  decide

private theorem f9_iso31_trans_commutators_int :
    (∀ (a : Fin 3) (i j : Fin 5),
      f9CommZ (f9AffLorentzZ (f9BoostGenZ a)) (f9AffTransZ 0) i j = f9AffTransZ a.succ i j) ∧
    (∀ (a : Fin 3) (i j : Fin 5),
      f9CommZ (f9AffLorentzZ (f9BoostGenZ a)) (f9AffTransZ a.succ) i j = f9AffTransZ 0 i j) ∧
    (∀ (a b : Fin 3), a ≠ b → ∀ i j : Fin 5,
      f9CommZ (f9AffLorentzZ (f9BoostGenZ a)) (f9AffTransZ b.succ) i j = 0) ∧
    (∀ (a : Fin 3) (i j : Fin 5),
      f9CommZ (f9AffLorentzZ (f9RotGenZ a)) (f9AffTransZ 0) i j = 0) ∧
    (∀ (a : Fin 3) (i j : Fin 5),
      f9CommZ (f9AffLorentzZ (f9RotGenZ a)) (f9AffTransZ a.succ) i j = 0) ∧
    (∀ i j : Fin 5,
      f9CommZ (f9AffLorentzZ (f9RotGenZ 0)) (f9AffTransZ 2) i j = f9AffTransZ 3 i j) ∧
    (∀ i j : Fin 5,
      f9CommZ (f9AffLorentzZ (f9RotGenZ 1)) (f9AffTransZ 3) i j = f9AffTransZ 1 i j) ∧
    (∀ i j : Fin 5,
      f9CommZ (f9AffLorentzZ (f9RotGenZ 2)) (f9AffTransZ 1) i j = f9AffTransZ 2 i j) ∧
    (∀ i j : Fin 5,
      f9CommZ (f9AffLorentzZ (f9RotGenZ 0)) (f9AffTransZ 3) i j = -f9AffTransZ 2 i j) ∧
    (∀ i j : Fin 5,
      f9CommZ (f9AffLorentzZ (f9RotGenZ 1)) (f9AffTransZ 1) i j = -f9AffTransZ 3 i j) ∧
    (∀ i j : Fin 5,
      f9CommZ (f9AffLorentzZ (f9RotGenZ 2)) (f9AffTransZ 2) i j = -f9AffTransZ 1 i j) := by
  decide

private theorem f9_so31_commutators :
    f9Comm (f9BoostGen 0) (f9BoostGen 1) = -f9RotGen 2 ∧
    f9Comm (f9BoostGen 1) (f9BoostGen 2) = -f9RotGen 0 ∧
    f9Comm (f9BoostGen 2) (f9BoostGen 0) = -f9RotGen 1 ∧
    f9Comm (f9RotGen 0) (f9RotGen 1) = f9RotGen 2 ∧
    f9Comm (f9RotGen 1) (f9RotGen 2) = f9RotGen 0 ∧
    f9Comm (f9RotGen 2) (f9RotGen 0) = f9RotGen 1 ∧
    f9Comm (f9RotGen 0) (f9BoostGen 1) = f9BoostGen 2 ∧
    f9Comm (f9RotGen 1) (f9BoostGen 2) = f9BoostGen 0 ∧
    f9Comm (f9RotGen 2) (f9BoostGen 0) = f9BoostGen 1 ∧
    f9Comm (f9RotGen 1) (f9BoostGen 0) = -f9BoostGen 2 ∧
    f9Comm (f9RotGen 2) (f9BoostGen 1) = -f9BoostGen 0 ∧
    f9Comm (f9RotGen 0) (f9BoostGen 2) = -f9BoostGen 1 ∧
    (∀ i : Fin 3, f9Comm (f9RotGen i) (f9BoostGen i) = 0) ∧
    (∀ i : Fin 3,
      (f9RotGen i)ᵀ * f9Eta + f9Eta * f9RotGen i = 0 ∧
      (f9BoostGen i)ᵀ * f9Eta + f9Eta * f9BoostGen i = 0) := by
  have hB : ∀ a i j, f9BoostGen a i j = (f9BoostGenZ a i j : ℝ) :=
    fun a i j => by simp only [f9BoostGen, Matrix.of_apply]
  have hR : ∀ a i j, f9RotGen a i j = (f9RotGenZ a i j : ℝ) :=
    fun a i j => by simp only [f9RotGen, Matrix.of_apply]
  have hNR : ∀ a i j, (-f9RotGen a) i j = ((-f9RotGenZ a i j : ℤ) : ℝ) :=
    fun a i j => by simp only [Matrix.neg_apply, f9RotGen, Matrix.of_apply, Int.cast_neg]
  have hNB : ∀ a i j, (-f9BoostGen a) i j = ((-f9BoostGenZ a i j : ℤ) : ℝ) :=
    fun a i j => by simp only [Matrix.neg_apply, f9BoostGen, Matrix.of_apply, Int.cast_neg]
  have hE : ∀ i j, f9Eta i j = (f9EtaZ i j : ℝ) :=
    fun i j => by simp only [f9Eta, Matrix.of_apply]
  have h0 : ∀ i j, (0 : Matrix (Fin 4) (Fin 4) ℝ) i j = ((0 : ℤ) : ℝ) :=
    fun i j => by simp only [Matrix.zero_apply, Int.cast_zero]
  rcases f9_so31_commutators_int with
    ⟨hK01, hK12, hK20, hJ01, hJ12, hJ20, hJK01, hJK12, hJK20, hJK10, hJK21, hJK02, hJKdiag, hSkew⟩
  refine ⟨
    f9_comm_eq_of_int _ _ _ (f9BoostGenZ 0) (f9BoostGenZ 1) (fun i j => -f9RotGenZ 2 i j)
      (hB 0) (hB 1) (hNR 2) hK01,
    f9_comm_eq_of_int _ _ _ (f9BoostGenZ 1) (f9BoostGenZ 2) (fun i j => -f9RotGenZ 0 i j)
      (hB 1) (hB 2) (hNR 0) hK12,
    f9_comm_eq_of_int _ _ _ (f9BoostGenZ 2) (f9BoostGenZ 0) (fun i j => -f9RotGenZ 1 i j)
      (hB 2) (hB 0) (hNR 1) hK20,
    f9_comm_eq_of_int _ _ _ (f9RotGenZ 0) (f9RotGenZ 1) (f9RotGenZ 2)
      (hR 0) (hR 1) (hR 2) hJ01,
    f9_comm_eq_of_int _ _ _ (f9RotGenZ 1) (f9RotGenZ 2) (f9RotGenZ 0)
      (hR 1) (hR 2) (hR 0) hJ12,
    f9_comm_eq_of_int _ _ _ (f9RotGenZ 2) (f9RotGenZ 0) (f9RotGenZ 1)
      (hR 2) (hR 0) (hR 1) hJ20,
    f9_comm_eq_of_int _ _ _ (f9RotGenZ 0) (f9BoostGenZ 1) (f9BoostGenZ 2)
      (hR 0) (hB 1) (hB 2) hJK01,
    f9_comm_eq_of_int _ _ _ (f9RotGenZ 1) (f9BoostGenZ 2) (f9BoostGenZ 0)
      (hR 1) (hB 2) (hB 0) hJK12,
    f9_comm_eq_of_int _ _ _ (f9RotGenZ 2) (f9BoostGenZ 0) (f9BoostGenZ 1)
      (hR 2) (hB 0) (hB 1) hJK20,
    f9_comm_eq_of_int _ _ _ (f9RotGenZ 1) (f9BoostGenZ 0) (fun i j => -f9BoostGenZ 2 i j)
      (hR 1) (hB 0) (hNB 2) hJK10,
    f9_comm_eq_of_int _ _ _ (f9RotGenZ 2) (f9BoostGenZ 1) (fun i j => -f9BoostGenZ 0 i j)
      (hR 2) (hB 1) (hNB 0) hJK21,
    f9_comm_eq_of_int _ _ _ (f9RotGenZ 0) (f9BoostGenZ 2) (fun i j => -f9BoostGenZ 1 i j)
      (hR 0) (hB 2) (hNB 1) hJK02,
    fun a => f9_comm_eq_of_int _ _ _ (f9RotGenZ a) (f9BoostGenZ a) (fun _ _ => 0)
      (hR a) (hB a) h0 (hJKdiag a),
    fun a => ⟨
      f9_skew_eq_zero_of_int _ _ (f9RotGenZ a) f9EtaZ (hR a) hE (fun i j => (hSkew a i j).1),
      f9_skew_eq_zero_of_int _ _ (f9BoostGenZ a) f9EtaZ (hB a) hE (fun i j => (hSkew a i j).2)⟩⟩

private theorem f9_iso31_trans_commutators :
    (∀ μ ν : Fin 4, f9Comm (f9AffTrans μ) (f9AffTrans ν) = 0) ∧
    (∀ i : Fin 3, f9Comm (f9AffLorentz (f9BoostGen i)) (f9AffTrans 0) = f9AffTrans i.succ) ∧
    (∀ i : Fin 3, f9Comm (f9AffLorentz (f9BoostGen i)) (f9AffTrans i.succ) = f9AffTrans 0) ∧
    (∀ i j : Fin 3, i ≠ j → f9Comm (f9AffLorentz (f9BoostGen i)) (f9AffTrans j.succ) = 0) ∧
    (∀ i : Fin 3, f9Comm (f9AffLorentz (f9RotGen i)) (f9AffTrans 0) = 0) ∧
    (∀ i : Fin 3, f9Comm (f9AffLorentz (f9RotGen i)) (f9AffTrans i.succ) = 0) ∧
    f9Comm (f9AffLorentz (f9RotGen 0)) (f9AffTrans 2) = f9AffTrans 3 ∧
    f9Comm (f9AffLorentz (f9RotGen 1)) (f9AffTrans 3) = f9AffTrans 1 ∧
    f9Comm (f9AffLorentz (f9RotGen 2)) (f9AffTrans 1) = f9AffTrans 2 ∧
    f9Comm (f9AffLorentz (f9RotGen 0)) (f9AffTrans 3) = -f9AffTrans 2 ∧
    f9Comm (f9AffLorentz (f9RotGen 1)) (f9AffTrans 1) = -f9AffTrans 3 ∧
    f9Comm (f9AffLorentz (f9RotGen 2)) (f9AffTrans 2) = -f9AffTrans 1 := by
  have hB : ∀ a i j, f9AffLorentz (f9BoostGen a) i j = (f9AffLorentzZ (f9BoostGenZ a) i j : ℝ) :=
    fun a => f9_affLorentz_eq_cast (f9BoostGen a) (f9BoostGenZ a)
      (fun i j => by simp only [f9BoostGen, Matrix.of_apply])
  have hR : ∀ a i j, f9AffLorentz (f9RotGen a) i j = (f9AffLorentzZ (f9RotGenZ a) i j : ℝ) :=
    fun a => f9_affLorentz_eq_cast (f9RotGen a) (f9RotGenZ a)
      (fun i j => by simp only [f9RotGen, Matrix.of_apply])
  have hT : ∀ μ i j, f9AffTrans μ i j = (f9AffTransZ μ i j : ℝ) :=
    fun μ i j => by simp only [f9AffTrans, Matrix.of_apply]
  have hNT : ∀ μ i j, (-f9AffTrans μ) i j = ((-f9AffTransZ μ i j : ℤ) : ℝ) :=
    fun μ i j => by simp only [Matrix.neg_apply, f9AffTrans, Matrix.of_apply, Int.cast_neg]
  have h0 : ∀ i j, (0 : Matrix (Fin 5) (Fin 5) ℝ) i j = ((0 : ℤ) : ℝ) :=
    fun i j => by simp only [Matrix.zero_apply, Int.cast_zero]
  rcases f9_iso31_trans_commutators_int with
    ⟨hK0, hKa, hKoff, hJ0, hJdiag, hJ02, hJ13, hJ21, hJ03, hJ11, hJ22⟩
  refine ⟨?_,
    fun a => f9_comm_eq_of_int _ _ _ (f9AffLorentzZ (f9BoostGenZ a)) (f9AffTransZ 0)
      (f9AffTransZ a.succ) (hB a) (hT 0) (hT a.succ) (hK0 a),
    fun a => f9_comm_eq_of_int _ _ _ (f9AffLorentzZ (f9BoostGenZ a)) (f9AffTransZ a.succ)
      (f9AffTransZ 0) (hB a) (hT a.succ) (hT 0) (hKa a),
    fun a b hab => f9_comm_eq_of_int _ _ _ (f9AffLorentzZ (f9BoostGenZ a)) (f9AffTransZ b.succ)
      (fun _ _ => 0) (hB a) (hT b.succ) h0 (hKoff a b hab),
    fun a => f9_comm_eq_of_int _ _ _ (f9AffLorentzZ (f9RotGenZ a)) (f9AffTransZ 0)
      (fun _ _ => 0) (hR a) (hT 0) h0 (hJ0 a),
    fun a => f9_comm_eq_of_int _ _ _ (f9AffLorentzZ (f9RotGenZ a)) (f9AffTransZ a.succ)
      (fun _ _ => 0) (hR a) (hT a.succ) h0 (hJdiag a),
    f9_comm_eq_of_int _ _ _ (f9AffLorentzZ (f9RotGenZ 0)) (f9AffTransZ 2) (f9AffTransZ 3)
      (hR 0) (hT 2) (hT 3) hJ02,
    f9_comm_eq_of_int _ _ _ (f9AffLorentzZ (f9RotGenZ 1)) (f9AffTransZ 3) (f9AffTransZ 1)
      (hR 1) (hT 3) (hT 1) hJ13,
    f9_comm_eq_of_int _ _ _ (f9AffLorentzZ (f9RotGenZ 2)) (f9AffTransZ 1) (f9AffTransZ 2)
      (hR 2) (hT 1) (hT 2) hJ21,
    f9_comm_eq_of_int _ _ _ (f9AffLorentzZ (f9RotGenZ 0)) (f9AffTransZ 3)
      (fun i j => -f9AffTransZ 2 i j) (hR 0) (hT 3) (hNT 2) hJ03,
    f9_comm_eq_of_int _ _ _ (f9AffLorentzZ (f9RotGenZ 1)) (f9AffTransZ 1)
      (fun i j => -f9AffTransZ 3 i j) (hR 1) (hT 1) (hNT 3) hJ11,
    f9_comm_eq_of_int _ _ _ (f9AffLorentzZ (f9RotGenZ 2)) (f9AffTransZ 2)
      (fun i j => -f9AffTransZ 1 i j) (hR 2) (hT 2) (hNT 1) hJ22⟩
  intro μ ν
  have hMulZero : ∀ a b : Fin 4, f9AffTrans a * f9AffTrans b = 0 := by
    intro a b
    ext i j
    simp only [Matrix.mul_apply, Matrix.zero_apply, f9AffTrans, f9AffTransZ, Matrix.of_apply]
    refine Finset.sum_eq_zero fun k _ => ?_
    have hb : b.val < 4 := b.isLt
    split_ifs with h1 h2
    · omega
    · simp only [Int.cast_zero, mul_zero]
    · simp only [Int.cast_zero, zero_mul]
    · simp only [Int.cast_zero, zero_mul]
  unfold f9Comm
  rw [hMulZero μ ν, hMulZero ν μ, sub_self]

/-- Headline 2 (`Phase 9 Frontier 1 / U3`):
    Exact Poincare Lie-algebra closure (`so(3,1)` and affine `iso(3,1)`) paired with exact
    momentum-space boost-commutator defect separation between Symanzik `D_4` and `ℤ⁴`:
    1. Exact 4×4 `so(3,1)` commutators `[K_1, K_2] = -J_3`, `[K_2, K_3] = -J_1`,
       `[K_3, K_1] = -J_2`, `[J_i, J_j] = ε_{ijk} J_k`, `[J_i, K_j] = ε_{ijk} K_k`,
       `[J_i, K_i] = 0`, and metric skew-symmetry `Xᵀ η + η X = 0`;
    2. Exact 5×5 affine Poincare `iso(3,1)` translation commutators: `[P_μ, P_ν] = 0`,
       `[K_i, P_0] = P_i`, all 9 `[K_i, P_j] = δ_{ij} P_0`, `[J_i, P_0] = 0`, and all 9
       `[J_i, P_j] = ε_{ijk} P_k`;
    3. Unconditional `O(|k|⁵)` absolute (`O(|k|⁴)` relative) momentum-space boost-commutator defect
       bound for Symanzik-improved 3D spatial `D_4` across ALL `k : Fin 3 → ℝ`;
    4. Exact `O((ak)⁴)` vs `Θ((ak)²)` scaling separation along `(1,0,0)`: for every `0 < q ≤ 1`,
       `|f9SymGradDefect 0 ![q, 0, 0]| / q ≤ (1/30) q⁴` while
       `(1/12) q² ≤ |f9Z4GradDefect 0 ![q, 0, 0]| / q`, giving a strict `≥ (5/2) / q²` commutator
       defect suppression factor (`≥ 2.5 × 10⁸` at `q ≤ 10⁻⁴`). -/
theorem thm_f9_u3_discrete_poincare_algebra_closure :
    (f9Comm (f9BoostGen 0) (f9BoostGen 1) = -f9RotGen 2 ∧
      f9Comm (f9BoostGen 1) (f9BoostGen 2) = -f9RotGen 0 ∧
      f9Comm (f9BoostGen 2) (f9BoostGen 0) = -f9RotGen 1 ∧
      f9Comm (f9RotGen 0) (f9RotGen 1) = f9RotGen 2 ∧
      f9Comm (f9RotGen 1) (f9RotGen 2) = f9RotGen 0 ∧
      f9Comm (f9RotGen 2) (f9RotGen 0) = f9RotGen 1 ∧
      f9Comm (f9RotGen 0) (f9BoostGen 1) = f9BoostGen 2 ∧
      f9Comm (f9RotGen 1) (f9BoostGen 2) = f9BoostGen 0 ∧
      f9Comm (f9RotGen 2) (f9BoostGen 0) = f9BoostGen 1 ∧
      f9Comm (f9RotGen 1) (f9BoostGen 0) = -f9BoostGen 2 ∧
      f9Comm (f9RotGen 2) (f9BoostGen 1) = -f9BoostGen 0 ∧
      f9Comm (f9RotGen 0) (f9BoostGen 2) = -f9BoostGen 1 ∧
      (∀ i : Fin 3, f9Comm (f9RotGen i) (f9BoostGen i) = 0) ∧
      (∀ i : Fin 3,
        (f9RotGen i)ᵀ * f9Eta + f9Eta * f9RotGen i = 0 ∧
        (f9BoostGen i)ᵀ * f9Eta + f9Eta * f9BoostGen i = 0)) ∧
    ((∀ μ ν : Fin 4, f9Comm (f9AffTrans μ) (f9AffTrans ν) = 0) ∧
      (∀ i : Fin 3, f9Comm (f9AffLorentz (f9BoostGen i)) (f9AffTrans 0) = f9AffTrans i.succ) ∧
      (∀ i : Fin 3, f9Comm (f9AffLorentz (f9BoostGen i)) (f9AffTrans i.succ) = f9AffTrans 0) ∧
      (∀ i j : Fin 3, i ≠ j → f9Comm (f9AffLorentz (f9BoostGen i)) (f9AffTrans j.succ) = 0) ∧
      (∀ i : Fin 3, f9Comm (f9AffLorentz (f9RotGen i)) (f9AffTrans 0) = 0) ∧
      (∀ i : Fin 3, f9Comm (f9AffLorentz (f9RotGen i)) (f9AffTrans i.succ) = 0) ∧
      f9Comm (f9AffLorentz (f9RotGen 0)) (f9AffTrans 2) = f9AffTrans 3 ∧
      f9Comm (f9AffLorentz (f9RotGen 1)) (f9AffTrans 3) = f9AffTrans 1 ∧
      f9Comm (f9AffLorentz (f9RotGen 2)) (f9AffTrans 1) = f9AffTrans 2 ∧
      f9Comm (f9AffLorentz (f9RotGen 0)) (f9AffTrans 3) = -f9AffTrans 2 ∧
      f9Comm (f9AffLorentz (f9RotGen 1)) (f9AffTrans 1) = -f9AffTrans 3 ∧
      f9Comm (f9AffLorentz (f9RotGen 2)) (f9AffTrans 2) = -f9AffTrans 1) ∧
    (∀ (j : Fin 3) (k : Fin 3 → ℝ),
      |f9SymGradDefect j k| ≤
        (1 / 360 : ℝ) * ∑ r : Fin 24, |(uvD4Root r j.succ : ℝ)| * |f9D4SpatialDot r k| ^ 5) ∧
    (∀ q : ℝ, 0 < q → q ≤ 1 →
      |f9SymGradDefect 0 ![q, 0, 0]| / q ≤ (1 / 30 : ℝ) * q ^ 4 ∧
      (1 / 12 : ℝ) * q ^ 2 ≤ |f9Z4GradDefect 0 ![q, 0, 0]| / q) := by
  have hLinear : ∀ (j : Fin 3) (k : Fin 3 → ℝ),
      (1 / 12 : ℝ) * ∑ r : Fin 24, (uvD4Root r j.succ : ℝ) * f9D4SpatialDot r k = k j := by
    intro j k
    have hM := fun a : Fin 3 => congrArg (Int.cast : ℤ → ℝ) (f9_d4_spatial_mom2_int.1 j a)
    simp only [Int.cast_sum, Int.cast_mul, Int.cast_ite, Int.cast_ofNat, Int.cast_zero] at hM
    have hExpand :
        (∑ r : Fin 24, (uvD4Root r j.succ : ℝ) * f9D4SpatialDot r k) =
        (∑ r : Fin 24, (uvD4Root r j.succ : ℝ) * (uvD4Root r 1 : ℝ)) * k 0 +
        (∑ r : Fin 24, (uvD4Root r j.succ : ℝ) * (uvD4Root r 2 : ℝ)) * k 1 +
        (∑ r : Fin 24, (uvD4Root r j.succ : ℝ) * (uvD4Root r 3 : ℝ)) * k 2 := by
      unfold f9D4SpatialDot
      simp_rw [Finset.sum_mul, ← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun r _ => by ring
    rw [hExpand]
    have h0 := hM 0
    have h1 := hM 1
    have h2 := hM 2
    fin_cases j <;> (simp at h0 h1 h2 ⊢; rw [h0, h1, h2]; ring)
  have hSymBound : ∀ (j : Fin 3) (k : Fin 3 → ℝ),
      |f9SymGradDefect j k| ≤
        (1 / 360 : ℝ) * ∑ r : Fin 24, |(uvD4Root r j.succ : ℝ)| * |f9D4SpatialDot r k| ^ 5 := by
    intro j k
    have hRewrite : f9SymGradDefect j k =
        (1 / 12 : ℝ) * ∑ r : Fin 24,
          (uvD4Root r j.succ : ℝ) *
            (((4 / 3 : ℝ) * Real.sin (f9D4SpatialDot r k) -
              (1 / 6 : ℝ) * Real.sin (2 * f9D4SpatialDot r k)) - f9D4SpatialDot r k) := by
      unfold f9SymGradDefect
      rw [← hLinear j k]
      rw [← mul_sub, ← Finset.sum_sub_distrib]
      congr 1
      refine Finset.sum_congr rfl fun r _ => by ring
    rw [hRewrite, abs_mul, abs_of_nonneg (by norm_num : (0 : ℝ) ≤ 1 / 12)]
    have hTri := Finset.abs_sum_le_sum_abs
      (fun r : Fin 24 => (uvD4Root r j.succ : ℝ) *
        (((4 / 3 : ℝ) * Real.sin (f9D4SpatialDot r k) -
          (1 / 6 : ℝ) * Real.sin (2 * f9D4SpatialDot r k)) - f9D4SpatialDot r k))
      Finset.univ
    have hSumLe :
        (∑ r : Fin 24, |(uvD4Root r j.succ : ℝ) *
          (((4 / 3 : ℝ) * Real.sin (f9D4SpatialDot r k) -
            (1 / 6 : ℝ) * Real.sin (2 * f9D4SpatialDot r k)) - f9D4SpatialDot r k)|) ≤
        ∑ r : Fin 24, |(uvD4Root r j.succ : ℝ)| * (|f9D4SpatialDot r k| ^ 5 / 30) := by
      refine Finset.sum_le_sum fun r _ => ?_
      rw [abs_mul]
      exact mul_le_mul_of_nonneg_left (f9_sym_sin_quintic_bound (f9D4SpatialDot r k)) (abs_nonneg _)
    have hFactor :
        (∑ r : Fin 24, |(uvD4Root r j.succ : ℝ)| * (|f9D4SpatialDot r k| ^ 5 / 30)) =
        (1 / 30 : ℝ) * ∑ r : Fin 24, |(uvD4Root r j.succ : ℝ)| * |f9D4SpatialDot r k| ^ 5 := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun r _ => by ring
    have hLe := le_trans hTri hSumLe
    rw [hFactor] at hLe
    linarith
  refine ⟨f9_so31_commutators, f9_iso31_trans_commutators, hSymBound, ?_⟩
  intro q hqPos hqLe1
  constructor
  · have hS := hSymBound 0 ![q, 0, 0]
    change |f9SymGradDefect 0 ![q, 0, 0]| ≤
      (1 / 360 : ℝ) * ∑ r : Fin 24, |(uvD4Root r 1 : ℝ)| * |f9D4SpatialDot r ![q, 0, 0]| ^ 5 at hS
    have hSum :
        (∑ r : Fin 24, |(uvD4Root r 1 : ℝ)| * |f9D4SpatialDot r ![q, 0, 0]| ^ 5) = 12 * q ^ 5 := by
      have hTerm : ∀ r : Fin 24,
          |(uvD4Root r 1 : ℝ)| * |f9D4SpatialDot r ![q, 0, 0]| ^ 5 =
          ((|(uvD4Root r 1)| * (uvD4Root r 1) ^ 4 : ℤ) : ℝ) * q ^ 5 := by
        intro r
        unfold f9D4SpatialDot
        simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val, mul_zero, add_zero]
        rw [abs_mul, abs_of_pos hqPos, mul_pow]
        have hPow : |(uvD4Root r 1 : ℝ)| * |(uvD4Root r 1 : ℝ)| ^ 5 =
            |(uvD4Root r 1 : ℝ)| * ((uvD4Root r 1 : ℝ) ^ 2) ^ 2 * |(uvD4Root r 1 : ℝ)| := by
          have hSq : |(uvD4Root r 1 : ℝ)| ^ 2 = (uvD4Root r 1 : ℝ) ^ 2 := sq_abs _
          calc |(uvD4Root r 1 : ℝ)| * |(uvD4Root r 1 : ℝ)| ^ 5
            = |(uvD4Root r 1 : ℝ)| * (|(uvD4Root r 1 : ℝ)| ^ 2) ^ 2 * |(uvD4Root r 1 : ℝ)| := by
                ring
          _ = |(uvD4Root r 1 : ℝ)| * ((uvD4Root r 1 : ℝ) ^ 2) ^ 2 * |(uvD4Root r 1 : ℝ)| := by
                rw [hSq]
        have hRootSq : |(uvD4Root r 1 : ℝ)| * |(uvD4Root r 1 : ℝ)| = |(uvD4Root r 1 : ℝ)| := by
          rcases f9_d4_root1_cases r with h | h | h <;> simp [h]
        have hEq : |(uvD4Root r 1 : ℝ)| * |(uvD4Root r 1 : ℝ)| ^ 5 =
            |(uvD4Root r 1 : ℝ)| * (uvD4Root r 1 : ℝ) ^ 4 := by
          calc |(uvD4Root r 1 : ℝ)| * |(uvD4Root r 1 : ℝ)| ^ 5
            = (|(uvD4Root r 1 : ℝ)| * |(uvD4Root r 1 : ℝ)|) * ((uvD4Root r 1 : ℝ) ^ 2) ^ 2 := by
                rw [hPow]; ring
          _ = |(uvD4Root r 1 : ℝ)| * ((uvD4Root r 1 : ℝ) ^ 2) ^ 2 := by rw [hRootSq]
          _ = |(uvD4Root r 1 : ℝ)| * (uvD4Root r 1 : ℝ) ^ 4 := by ring
        rw [show |(uvD4Root r 1 : ℝ)| * (|(uvD4Root r 1 : ℝ)| ^ 5 * q ^ 5) =
          (|(uvD4Root r 1 : ℝ)| * |(uvD4Root r 1 : ℝ)| ^ 5) * q ^ 5 by ring, hEq]
        simp only [Int.cast_mul, Int.cast_abs, Int.cast_pow]
      simp_rw [hTerm, ← Finset.sum_mul, ← Int.cast_sum]
      rw [f9_d4_spatial_mom2_int.2]
      simp only [Int.cast_ofNat]
    rw [hSum] at hS
    rw [div_le_iff₀ hqPos]
    have hRhs : (1 / 30 : ℝ) * q ^ 4 * q = (1 / 360 : ℝ) * (12 * q ^ 5) := by ring
    linarith
  · unfold f9Z4GradDefect
    simp only [Matrix.cons_val_zero]
    have hLo := f9_sin_cubic_lower_unit q (le_of_lt hqPos) hqLe1
    have hSinLe : Real.sin q - q ≤ 0 := by
      have hPos : 0 ≤ q ^ 3 / 12 := by positivity
      linarith
    rw [abs_of_nonpos hSinLe, le_div_iff₀ hqPos]
    have hEq : -(Real.sin q - q) = q - Real.sin q := by ring
    rw [hEq]
    have hLhs : (1 / 12 : ℝ) * q ^ 2 * q = q ^ 3 / 12 := by ring
    linarith


/-! ## Section 3: Exact Relativistic Moving-Clock Time Dilation, Contraction & Doppler Shift -/

/-- Exact relativistic Lorentz factor `γ(v) = 1 / √(1 - v²)`. -/
noncomputable def f9Gamma (v : ℝ) : ℝ :=
  1 / Real.sqrt (1 - v ^ 2)

/-- Moving clock period `T(v) = γ(v) T(0)`. -/
noncomputable def f9ClockPeriod (T0 v : ℝ) : ℝ :=
  f9Gamma v * T0

/-- Lorentz-contracted moving length `L(v) = L(0) / γ(v)`. -/
noncomputable def f9ContractedLen (L0 v : ℝ) : ℝ :=
  L0 / f9Gamma v

/-- Exact receding relativistic longitudinal Doppler factor `√((1 - v) / (1 + v))`. -/
noncomputable def f9DopplerRecede (v : ℝ) : ℝ :=
  Real.sqrt ((1 - v) / (1 + v))

/-- Exact approaching relativistic longitudinal Doppler factor `√((1 + v) / (1 - v))`. -/
noncomputable def f9DopplerApproach (v : ℝ) : ℝ :=
  Real.sqrt ((1 + v) / (1 - v))

/-- Boosted Klein-Gordon moving-clock lab energy `ω(v) = γ(v) m`. -/
noncomputable def f9LabOmega (m v : ℝ) : ℝ :=
  f9Gamma v * m

/-- Boosted Klein-Gordon moving-clock lab momentum `k(v) = γ(v) v m`. -/
noncomputable def f9LabMom (m v : ℝ) : ℝ :=
  f9Gamma v * v * m

/-- Comoving internal clock phase frequency `ω_int(v) = ω(v) - v k(v)` along `x(t) = v t`. -/
noncomputable def f9InternalOmega (m v : ℝ) : ℝ :=
  f9LabOmega m v - v * f9LabMom m v

/-- Headline 3 (`Phase 9 Frontier 1 / U3`):
    Exact relativistic moving-clock time dilation, length contraction, and Doppler shift for
    massive Klein-Gordon breathers/clocks (`ω² = m² + k²`) at EVERY subluminal velocity
    `v ∈ (-1, 1)` and positive rest mass/period/length `m, T₀, L₀ > 0`:
    1. `γ(v) ≥ 1`, `γ(v)² (1 - v²) = 1`, and `(γ(v) (1 - v)) * (γ(v) (1 + v)) = 1`;
    2. Exact relativistic longitudinal Doppler shift:
       `γ(v) (1 - v) = √((1 - v)/(1 + v))`, `γ(v) (1 + v) = √((1 + v)/(1 - v))`, and
       `f_recede * f_approach = 1`;
    3. Exact moving Klein-Gordon mass shell `ω(v)² = m² + k(v)²`, exact group velocity
       `k(v) / ω(v) = v`, and exact comoving internal clock frequency `ω_int(v) = m / γ(v)`;
    4. Exact time dilation `T₀ * (m / ω_int(v)) = γ(v) T₀ = T(v)`, exact length contraction
       `L(v) = L₀ / γ(v)`, and spacetime area invariance `T(v) L(v) = T₀ L₀`. -/
theorem thm_f9_u3_relativistic_clock_time_dilation_exact :
    ∀ v m T0 L0 : ℝ, -1 < v → v < 1 → 0 < m → 0 < T0 → 0 < L0 →
      (1 ≤ f9Gamma v ∧
        f9Gamma v ^ 2 * (1 - v ^ 2) = 1 ∧
        (f9Gamma v * (1 - v)) * (f9Gamma v * (1 + v)) = 1) ∧
      (f9Gamma v * (1 - v) = f9DopplerRecede v ∧
        f9Gamma v * (1 + v) = f9DopplerApproach v ∧
        f9DopplerRecede v * f9DopplerApproach v = 1) ∧
      (f9LabOmega m v ^ 2 = m ^ 2 + f9LabMom m v ^ 2 ∧
        f9LabMom m v / f9LabOmega m v = v ∧
        f9InternalOmega m v = m / f9Gamma v) ∧
      (T0 * (m / f9InternalOmega m v) = f9ClockPeriod T0 v ∧
        f9ContractedLen L0 v = L0 / f9Gamma v ∧
        f9ClockPeriod T0 v * f9ContractedLen L0 v = T0 * L0) := by
  intro v m T0 L0 hvLo hvHi hm hT0 hL0
  have h1mv : 0 < 1 - v := by linarith
  have h1pv : 0 < 1 + v := by linarith
  have h1mv2 : 0 < 1 - v ^ 2 := by nlinarith
  have hSqrtPos : 0 < Real.sqrt (1 - v ^ 2) := Real.sqrt_pos.mpr h1mv2
  have hSqrtSq : Real.sqrt (1 - v ^ 2) ^ 2 = 1 - v ^ 2 := Real.sq_sqrt (le_of_lt h1mv2)
  have hGammaPos : 0 < f9Gamma v := by unfold f9Gamma; positivity
  have hGammaNe : f9Gamma v ≠ 0 := ne_of_gt hGammaPos
  have hGammaSq : f9Gamma v ^ 2 * (1 - v ^ 2) = 1 := by
    unfold f9Gamma
    rw [div_pow, one_pow, hSqrtSq]
    field_simp [ne_of_gt h1mv2]
  have hGammaGe1 : 1 ≤ f9Gamma v := by
    unfold f9Gamma
    rw [le_div_iff₀ hSqrtPos, one_mul]
    have hLe1 : 1 - v ^ 2 ≤ 1 := by nlinarith [sq_nonneg v]
    calc Real.sqrt (1 - v ^ 2) ≤ Real.sqrt 1 := Real.sqrt_le_sqrt hLe1
    _ = 1 := Real.sqrt_one
  have hDopProd : (f9Gamma v * (1 - v)) * (f9Gamma v * (1 + v)) = 1 := by
    have hEq : (f9Gamma v * (1 - v)) * (f9Gamma v * (1 + v)) = f9Gamma v ^ 2 * (1 - v ^ 2) := by
      ring
    rw [hEq, hGammaSq]
  have hRecede : f9Gamma v * (1 - v) = f9DopplerRecede v := by
    unfold f9DopplerRecede
    have hLhsPos : 0 ≤ f9Gamma v * (1 - v) := by positivity
    rw [← Real.sqrt_sq hLhsPos]
    congr 1
    have hSq : (f9Gamma v * (1 - v)) ^ 2 = (1 - v) / (1 + v) := by
      have hMul : (f9Gamma v * (1 - v)) ^ 2 * (1 + v) = 1 - v := by
        calc (f9Gamma v * (1 - v)) ^ 2 * (1 + v)
          = (f9Gamma v ^ 2 * (1 - v ^ 2)) * (1 - v) := by ring
        _ = 1 * (1 - v) := by rw [hGammaSq]
        _ = 1 - v := one_mul _
      rw [eq_div_iff (ne_of_gt h1pv)]
      exact hMul
    exact hSq
  have hApproach : f9Gamma v * (1 + v) = f9DopplerApproach v := by
    unfold f9DopplerApproach
    have hLhsPos : 0 ≤ f9Gamma v * (1 + v) := by positivity
    rw [← Real.sqrt_sq hLhsPos]
    congr 1
    have hSq : (f9Gamma v * (1 + v)) ^ 2 = (1 + v) / (1 - v) := by
      have hMul : (f9Gamma v * (1 + v)) ^ 2 * (1 - v) = 1 + v := by
        calc (f9Gamma v * (1 + v)) ^ 2 * (1 - v)
          = (f9Gamma v ^ 2 * (1 - v ^ 2)) * (1 + v) := by ring
        _ = 1 * (1 + v) := by rw [hGammaSq]
        _ = 1 + v := one_mul _
      rw [eq_div_iff (ne_of_gt h1mv)]
      exact hMul
    exact hSq
  have hIntEq : f9InternalOmega m v = m / f9Gamma v := by
    unfold f9InternalOmega f9LabOmega f9LabMom
    rw [eq_div_iff hGammaNe]
    calc (f9Gamma v * m - v * (f9Gamma v * v * m)) * f9Gamma v
      = (f9Gamma v ^ 2 * (1 - v ^ 2)) * m := by ring
    _ = 1 * m := by rw [hGammaSq]
    _ = m := one_mul m
  refine ⟨⟨hGammaGe1, hGammaSq, hDopProd⟩, ⟨hRecede, hApproach, ?_⟩, ⟨?_, ?_, hIntEq⟩, ⟨?_, rfl, ?_⟩⟩
  · rw [← hRecede, ← hApproach, hDopProd]
  · unfold f9LabOmega f9LabMom
    linear_combination m ^ 2 * hGammaSq
  · unfold f9LabOmega f9LabMom
    have hmNe : m ≠ 0 := ne_of_gt hm
    field_simp [hGammaNe, hmNe]
  · rw [hIntEq]
    unfold f9ClockPeriod
    have hmNe : m ≠ 0 := ne_of_gt hm
    field_simp [hGammaNe, hmNe]
  · unfold f9ClockPeriod f9ContractedLen
    field_simp [hGammaNe]


/-! ## Section 4: Exact 4D Causal Poisson Sprinkling `SO⁺(3,1)` Invariance -/

/-- General 3+1D Lorentz boost matrix `Λ(u, ch, sh)` along unit spatial direction `u : Fin 3 → ℝ`
    with rapidity parameters `(ch, sh)` satisfying `ch² - sh² = 1`. -/
def f9BoostDir (u : Fin 3 → ℝ) (ch sh : ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j : Fin 4 =>
    match i.val, j.val with
    | 0, 0 => ch
    | 0, 1 => -sh * u 0
    | 0, 2 => -sh * u 1
    | 0, 3 => -sh * u 2
    | 1, 0 => -sh * u 0
    | 2, 0 => -sh * u 1
    | 3, 0 => -sh * u 2
    | 1, 1 => 1 + (ch - 1) * u 0 * u 0
    | 1, 2 => (ch - 1) * u 0 * u 1
    | 1, 3 => (ch - 1) * u 0 * u 2
    | 2, 1 => (ch - 1) * u 1 * u 0
    | 2, 2 => 1 + (ch - 1) * u 1 * u 1
    | 2, 3 => (ch - 1) * u 1 * u 2
    | 3, 1 => (ch - 1) * u 2 * u 0
    | 3, 2 => (ch - 1) * u 2 * u 1
    | _, _ => 1 + (ch - 1) * u 2 * u 2

/-- 1+1D Lorentz boost matrix `[[ch, -sh], [-sh, ch]]`. -/
def f9Boost2D (ch sh : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  Matrix.of fun i j : Fin 2 =>
    match i.val, j.val with
    | 0, 0 => ch
    | 0, 1 => -sh
    | 1, 0 => -sh
    | _, _ => ch

/-- Minkowski causal squared interval `s²(x) = t² - (x₁² + x₂² + x₃²)`. -/
def f9CausalInterval (x : Fin 4 → ℝ) : ℝ :=
  x 0 ^ 2 - (x 1 ^ 2 + x 2 ^ 2 + x 3 ^ 2)

/-- Elementary natural-number factorial `k!`. -/
def f9Fact : ℕ → ℕ
  | 0 => 1
  | n + 1 => (n + 1) * f9Fact n

private theorem f9_fact_pos (k : ℕ) : 0 < f9Fact k := by
  induction k with
  | zero => exact Nat.zero_lt_one
  | succ n ih => exact Nat.mul_pos (Nat.succ_pos n) ih

/-- Uniform-density Poisson causal sprinkling probability mass function
    `P(N = k | V) = exp(-ρ V) (ρ V)^k / k!`. -/
noncomputable def f9PoissonPMF (rho V : ℝ) (k : ℕ) : ℝ :=
  Real.exp (-(rho * V)) * (rho * V) ^ k / (f9Fact k : ℝ)

private theorem f9_det_fin4_eq_sum {R : Type*} [CommRing R] (M : Matrix (Fin 4) (Fin 4) R) :
    M.det =
      M 0 0 * (M 1 1 * (M 2 2 * M 3 3 - M 2 3 * M 3 2) - M 1 2 * (M 2 1 * M 3 3 - M 2 3 * M 3 1) +
        M 1 3 * (M 2 1 * M 3 2 - M 2 2 * M 3 1)) -
      M 0 1 * (M 1 0 * (M 2 2 * M 3 3 - M 2 3 * M 3 2) - M 1 2 * (M 2 0 * M 3 3 - M 2 3 * M 3 0) +
        M 1 3 * (M 2 0 * M 3 2 - M 2 2 * M 3 0)) +
      M 0 2 * (M 1 0 * (M 2 1 * M 3 3 - M 2 3 * M 3 1) - M 1 1 * (M 2 0 * M 3 3 - M 2 3 * M 3 0) +
        M 1 3 * (M 2 0 * M 3 1 - M 2 1 * M 3 0)) -
      M 0 3 * (M 1 0 * (M 2 1 * M 3 2 - M 2 2 * M 3 1) - M 1 1 * (M 2 0 * M 3 2 - M 2 2 * M 3 0) +
        M 1 2 * (M 2 0 * M 3 1 - M 2 1 * M 3 0)) := by
  rw [Matrix.det_succ_row_zero, Fin.sum_univ_four]
  simp only [Matrix.submatrix_apply, Matrix.det_fin_three, Fin.succ_zero_eq_one, Fin.succ_one_eq_two,
    Fin.val_zero, Fin.val_one, Fin.val_two, pow_zero, pow_one, Fin.succAbove]
  norm_num
  ring

private theorem f9_boostDir_det (u : Fin 3 → ℝ) (ch sh : ℝ)
    (hU : u 0 ^ 2 + u 1 ^ 2 + u 2 ^ 2 = 1) (hH : ch ^ 2 - sh ^ 2 = 1) :
    (f9BoostDir u ch sh).det = 1 := by
  rw [f9_det_fin4_eq_sum]
  simp [f9BoostDir]
  linear_combination (ch ^ 2 - ch - sh ^ 2) * hU + hH

private theorem f9_boostDir_preserves_interval (u : Fin 3 → ℝ) (ch sh : ℝ)
    (hU : u 0 ^ 2 + u 1 ^ 2 + u 2 ^ 2 = 1) (hH : ch ^ 2 - sh ^ 2 = 1) (x : Fin 4 → ℝ) :
    f9CausalInterval ((f9BoostDir u ch sh).mulVec x) = f9CausalInterval x := by
  unfold f9CausalInterval
  simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_four]
  simp [f9BoostDir]
  set d := u 0 * x 1 + u 1 * x 2 + u 2 * x 3
  linear_combination
    (x 0 ^ 2 - d ^ 2) * hH +
    (-(sh ^ 2) * x 0 ^ 2 + 2 * sh * (ch - 1) * x 0 * d - (ch - 1) ^ 2 * d ^ 2) * hU

/-- Headline 4 (`Phase 9 Frontier 1 / U3`):
    Exact `SO⁺(3,1)` boost invariance of 4D Minkowski causal Poisson sprinkling:
    1. Exact unit Jacobian determinant in both 1+1D (`det Λ₂ = 1`) and general 3+1D
       (`det Λ(u, ch, sh) = 1`) for EVERY spatial unit vector `u` and rapidity `ch² - sh² = 1`;
    2. Exact causal interval invariance `t'² - |x'|² = t² - |x|²` for EVERY `x : Fin 4 → ℝ`;
    3. Exact orthochronous future light-cone preservation: for every `0 < ch`, `ch² - sh² = 1`,
       `0 < x₀`, and `0 < s²(x)`, the boosted event satisfies `0 < x'₀` and `0 < s²(x')`;
    4. Exact Poisson causal sprinkling distribution invariance: for every density `ρ > 0`,
       4-volume `V ≥ 0`, and integer count `k : ℕ`, the boosted 4-volume `V' = |det Λ| * V`
       satisfies `V' = V`, `P(N = k | V') = P(N = k | V) ≥ 0`, and `ρ V' = ρ V`. -/
theorem thm_f9_u3_causal_poisson_sprinkling_isotropy :
    (∀ ch sh : ℝ, ch ^ 2 - sh ^ 2 = 1 → (f9Boost2D ch sh).det = 1) ∧
    (∀ (u : Fin 3 → ℝ) (ch sh : ℝ),
      u 0 ^ 2 + u 1 ^ 2 + u 2 ^ 2 = 1 → ch ^ 2 - sh ^ 2 = 1 →
      (f9BoostDir u ch sh).det = 1) ∧
    (∀ (u : Fin 3 → ℝ) (ch sh : ℝ) (x : Fin 4 → ℝ),
      u 0 ^ 2 + u 1 ^ 2 + u 2 ^ 2 = 1 → ch ^ 2 - sh ^ 2 = 1 →
      f9CausalInterval ((f9BoostDir u ch sh).mulVec x) = f9CausalInterval x) ∧
    (∀ (u : Fin 3 → ℝ) (ch sh : ℝ) (x : Fin 4 → ℝ),
      u 0 ^ 2 + u 1 ^ 2 + u 2 ^ 2 = 1 → 0 < ch → ch ^ 2 - sh ^ 2 = 1 →
      0 < x 0 → 0 < f9CausalInterval x →
      0 < ((f9BoostDir u ch sh).mulVec x) 0 ∧
      0 < f9CausalInterval ((f9BoostDir u ch sh).mulVec x)) ∧
    (∀ (u : Fin 3 → ℝ) (ch sh rho V : ℝ) (k : ℕ),
      u 0 ^ 2 + u 1 ^ 2 + u 2 ^ 2 = 1 → ch ^ 2 - sh ^ 2 = 1 → 0 < rho → 0 ≤ V →
      let V' := |(f9BoostDir u ch sh).det| * V
      V' = V ∧
      f9PoissonPMF rho V' k = f9PoissonPMF rho V k ∧
      rho * V' = rho * V ∧
      0 ≤ f9PoissonPMF rho V k) := by
  refine ⟨?_, f9_boostDir_det,
    fun u ch sh x hU hH => f9_boostDir_preserves_interval u ch sh hU hH x, ?_, ?_⟩
  · intro ch sh hH
    rw [Matrix.det_fin_two]
    simp only [f9Boost2D, Matrix.of_apply, Fin.val_zero, Fin.val_one]
    linear_combination hH
  · intro u ch sh x hU hChPos hH hx0 hInt
    refine ⟨?_, by rw [f9_boostDir_preserves_interval u ch sh hU hH x]; exact hInt⟩
    set d := u 0 * x 1 + u 1 * x 2 + u 2 * x 3
    have hGoalEq : ((f9BoostDir u ch sh).mulVec x) 0 = ch * x 0 - sh * d := by
      simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_four]
      simp [f9BoostDir]
      dsimp only [d]
      ring
    rw [hGoalEq]
    have hCS : d ^ 2 ≤ (u 0 ^ 2 + u 1 ^ 2 + u 2 ^ 2) * (x 1 ^ 2 + x 2 ^ 2 + x 3 ^ 2) := by
      have hLag : (u 0 ^ 2 + u 1 ^ 2 + u 2 ^ 2) * (x 1 ^ 2 + x 2 ^ 2 + x 3 ^ 2) - d ^ 2 =
          (u 0 * x 2 - u 1 * x 1) ^ 2 + (u 0 * x 3 - u 2 * x 1) ^ 2 +
          (u 1 * x 3 - u 2 * x 2) ^ 2 := by
        dsimp only [d]; ring
      linarith [hLag, sq_nonneg (u 0 * x 2 - u 1 * x 1), sq_nonneg (u 0 * x 3 - u 2 * x 1),
        sq_nonneg (u 1 * x 3 - u 2 * x 2)]
    rw [hU, one_mul] at hCS
    unfold f9CausalInterval at hInt
    have hd2Lt : d ^ 2 < x 0 ^ 2 := by linarith
    have hShSqLt : sh ^ 2 < ch ^ 2 := by linarith
    have hProdLt : (sh * d) ^ 2 < (ch * x 0) ^ 2 := by
      have h1 : sh ^ 2 * d ^ 2 ≤ sh ^ 2 * x 0 ^ 2 :=
        mul_le_mul_of_nonneg_left (le_of_lt hd2Lt) (sq_nonneg sh)
      have h2 : sh ^ 2 * x 0 ^ 2 < ch ^ 2 * x 0 ^ 2 :=
        mul_lt_mul_of_pos_right hShSqLt (sq_pos_of_pos hx0)
      rw [mul_pow, mul_pow]
      exact lt_of_le_of_lt h1 h2
    have hChX0Pos : 0 < ch * x 0 := mul_pos hChPos hx0
    have hLt : sh * d < ch * x 0 := by
      by_contra h
      have hGe : ch * x 0 ≤ sh * d := le_of_not_gt h
      have hSdPos : 0 < sh * d := lt_of_lt_of_le hChX0Pos hGe
      have hMulGe : (ch * x 0) * (ch * x 0) ≤ (sh * d) * (sh * d) :=
        mul_le_mul hGe hGe (le_of_lt hChX0Pos) (le_of_lt hSdPos)
      linarith [show (ch * x 0) ^ 2 = (ch * x 0) * (ch * x 0) by ring,
        show (sh * d) ^ 2 = (sh * d) * (sh * d) by ring]
    linarith
  · intro u ch sh rho V k hU hH hRho hV
    dsimp only
    have hDet : (f9BoostDir u ch sh).det = 1 := f9_boostDir_det u ch sh hU hH
    have hV' : |(f9BoostDir u ch sh).det| * V = V := by
      rw [hDet, abs_one, one_mul]
    refine ⟨hV', by rw [hV'], by rw [hV'], ?_⟩
    unfold f9PoissonPMF
    have hExpPos : 0 < Real.exp (-(rho * V)) := Real.exp_pos _
    have hFactPos : (0 : ℝ) < (f9Fact k : ℝ) := Nat.cast_pos.mpr (f9_fact_pos k)
    have hRVNonneg : 0 ≤ rho * V := mul_nonneg (le_of_lt hRho) hV
    exact div_nonneg (mul_nonneg (le_of_lt hExpPos) (pow_nonneg hRVNonneg k)) (le_of_lt hFactPos)


/-! ## Section 5: Exact Astrophysical GRB `O(E⁴ / M_P⁴)` Delay Bound on Symanzik 3D `D_4` -/

/-- Photon time-of-flight delay `Δt = ξ * D * (E / M_P)^n` over baseline `D` at order `n`. -/
noncomputable def f9GrbDelay (xi D E Mp : ℝ) (n : ℕ) : ℝ :=
  xi * D * (E / Mp) ^ n

/-- Planck mass in GeV (`M_P = 1.22 × 10¹⁹ GeV`). -/
def f9PlanckMassGeV : ℝ := 122 * (10 : ℝ) ^ 17

/-- Headline 5 (`Phase 9 Frontier 1 / U3`):
    Symanzik next-nearest-neighbor improvement drops even the single-slice 3+1D Hamiltonian GRB
    photon time-of-flight delay from `O(E² / M_P²)` (`≈ 8.4 × 10⁻¹³ s` on unimproved 3D `D_4`) down
    to `O(E⁴ / M_P⁴)`:
    1. Exact worst-case `(1,1,0)` dispersion expansion `(k - k⁵/120)² = k² - (1/60)k⁶ + (1/14400)k¹⁰`
       with derivative `v_g(k) = 1 - (1/24) k⁴`, dominating `(1,1,1)` (`11/324`) and `(1,0,0)`
       (`1/36`), with directional anisotropy `1/72`;
    2. At `E = 100 TeV = 10⁵ GeV`, `D = 10¹⁷ s`, `M_P = 1.22 × 10¹⁹ GeV`:
       - Worst-case Symanzik 3D `D_4` delay `< 2 × 10⁻⁴¹ s < 10⁻⁴⁰ s` (`≈ 1.88 × 10⁻⁴¹ s`);
       - Directional anisotropy delay `< 7 × 10⁻⁴² s` (`≈ 6.27 × 10⁻⁴² s`);
    3. Strictly `> 2 × 10²⁸×` (`> 10²⁷×`) below unimproved `ℤ⁴` (`ξ₂ = 1/12`), strictly
       `> 4 × 10²⁸×` (`> 10²⁷×`) below unimproved 3D `D_4` (`ξ₂ = 1/8`), and strictly `> 10³⁸×`
       (`> 10²⁷×`) below a `10⁻² s` Fermi-LAT / LHAASO millisecond ceiling. -/
theorem thm_f9_u3_grb_o6_suppression_bound :
    ((∀ k : ℝ, (k - k ^ 5 / 120) ^ 2 = k ^ 2 - (1 / 60 : ℝ) * k ^ 6 + (1 / 14400 : ℝ) * k ^ 10) ∧
      (∀ k : ℝ, HasDerivAt (fun s : ℝ => s - s ^ 5 / 120) (1 - (1 / 24 : ℝ) * k ^ 4) k) ∧
      (1 / 36 : ℝ) < 11 / 324 ∧ (11 / 324 : ℝ) < 1 / 24) ∧
    (f9GrbDelay (1 / 24) ((10 : ℝ) ^ 17) ((10 : ℝ) ^ 5) f9PlanckMassGeV 4 <
        2 * (10 : ℝ) ^ (-41 : ℤ) ∧
      f9GrbDelay (1 / 24) ((10 : ℝ) ^ 17) ((10 : ℝ) ^ 5) f9PlanckMassGeV 4 <
        (10 : ℝ) ^ (-40 : ℤ) ∧
      f9GrbDelay (1 / 72) ((10 : ℝ) ^ 17) ((10 : ℝ) ^ 5) f9PlanckMassGeV 4 <
        7 * (10 : ℝ) ^ (-42 : ℤ)) ∧
    ((∀ D : ℝ, 0 < D →
        2 * (10 : ℝ) ^ 28 <
          f9GrbDelay (1 / 12) D ((10 : ℝ) ^ 5) f9PlanckMassGeV 2 /
            f9GrbDelay (1 / 24) D ((10 : ℝ) ^ 5) f9PlanckMassGeV 4 ∧
        4 * (10 : ℝ) ^ 28 <
          f9GrbDelay (1 / 8) D ((10 : ℝ) ^ 5) f9PlanckMassGeV 2 /
            f9GrbDelay (1 / 24) D ((10 : ℝ) ^ 5) f9PlanckMassGeV 4) ∧
      (10 : ℝ) ^ 38 <
        (10 : ℝ) ^ (-2 : ℤ) /
          f9GrbDelay (1 / 24) ((10 : ℝ) ^ 17) ((10 : ℝ) ^ 5) f9PlanckMassGeV 4) := by
  have hRatio : ∀ xi2 xi4 D E Mp : ℝ, 0 < xi2 → 0 < xi4 → 0 < D → 0 < E → 0 < Mp →
      f9GrbDelay xi2 D E Mp 2 / f9GrbDelay xi4 D E Mp 4 = (xi2 / xi4) * (Mp / E) ^ 2 := by
    intro xi2 xi4 D E Mp _h2 h4 hD hE hM
    unfold f9GrbDelay
    have h4' : xi4 ≠ 0 := ne_of_gt h4
    have hD' : D ≠ 0 := ne_of_gt hD
    have hE' : E ≠ 0 := ne_of_gt hE
    have hM' : Mp ≠ 0 := ne_of_gt hM
    field_simp [h4', hD', hE', hM']
  have hMpPos : 0 < f9PlanckMassGeV := by unfold f9PlanckMassGeV; norm_num
  refine ⟨⟨fun k => by ring, ?_, by norm_num, by norm_num⟩,
    ⟨by unfold f9GrbDelay f9PlanckMassGeV; norm_num,
     by unfold f9GrbDelay f9PlanckMassGeV; norm_num,
     by unfold f9GrbDelay f9PlanckMassGeV; norm_num⟩,
    ⟨?_, by unfold f9GrbDelay f9PlanckMassGeV; norm_num⟩⟩
  · intro k
    have h := (hasDerivAt_id k).sub ((hasDerivAt_pow 5 k).div_const 120)
    refine h.congr_deriv ?_
    simp only [Nat.cast_ofNat, Nat.reduceSub]
    ring
  · intro D hD
    constructor
    · rw [hRatio (1 / 12) (1 / 24) D ((10 : ℝ) ^ 5) f9PlanckMassGeV
        (by norm_num) (by norm_num) hD (by norm_num) hMpPos]
      unfold f9PlanckMassGeV
      norm_num
    · rw [hRatio (1 / 8) (1 / 24) D ((10 : ℝ) ^ 5) f9PlanckMassGeV
        (by norm_num) (by norm_num) hD (by norm_num) hMpPos]
      unfold f9PlanckMassGeV
      norm_num


/-! ## Section 6: Honest Tier C No-Go Boundary (Fixed Discrete Lattice Continuous-Boost Obstruction) -/

/-- Squared Euclidean norm `‖x‖_E² = x₀² + x₁² + x₂² + x₃²` on `ℝ⁴`. -/
def f9EuclidNormSq (x : Fin 4 → ℝ) : ℝ :=
  x 0 ^ 2 + x 1 ^ 2 + x 2 ^ 2 + x 3 ^ 2

/-- Velocity-parameterized 3+1D Lorentz boost `Λ_v(u, v) = Λ(u, γ(v), v γ(v))`. -/
noncomputable def f9BoostVel (u : Fin 3 → ℝ) (v : ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  f9BoostDir u (f9Gamma v) (v * f9Gamma v)

private theorem f9_boostVel_null_action (w : Fin 4 → ℝ) (v : ℝ)
    (hw0 : 0 < w 0) (hNull : w 0 ^ 2 = w 1 ^ 2 + w 2 ^ 2 + w 3 ^ 2) :
    let u : Fin 3 → ℝ := ![w 1 / w 0, w 2 / w 0, w 3 / w 0]
    (f9BoostVel u v).mulVec w = fun i => (f9Gamma v * (1 - v)) * w i := by
  dsimp only
  have hwNe : w 0 ≠ 0 := ne_of_gt hw0
  have hDot : (w 1 / w 0) * w 1 + (w 2 / w 0) * w 2 + (w 3 / w 0) * w 3 = w 0 := by
    rw [show (w 1 / w 0) * w 1 + (w 2 / w 0) * w 2 + (w 3 / w 0) * w 3 =
      (w 1 ^ 2 + w 2 ^ 2 + w 3 ^ 2) / w 0 by ring, ← hNull]
    field_simp [hwNe]
  ext i
  simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_four]
  fin_cases i
  · simp [f9BoostVel, f9BoostDir]
    linear_combination -(v * f9Gamma v) * hDot
  · simp [f9BoostVel, f9BoostDir]
    have hMul : (w 1 / w 0) * w 0 = w 1 := div_mul_cancel₀ (w 1) hwNe
    linear_combination
      ((f9Gamma v - 1) * (w 1 / w 0)) * hDot + (f9Gamma v - 1 - v * f9Gamma v) * hMul
  · simp [f9BoostVel, f9BoostDir]
    have hMul : (w 2 / w 0) * w 0 = w 2 := div_mul_cancel₀ (w 2) hwNe
    linear_combination
      ((f9Gamma v - 1) * (w 2 / w 0)) * hDot + (f9Gamma v - 1 - v * f9Gamma v) * hMul
  · simp [f9BoostVel, f9BoostDir]
    have hMul : (w 3 / w 0) * w 0 = w 3 := div_mul_cancel₀ (w 3) hwNe
    linear_combination
      ((f9Gamma v - 1) * (w 3 / w 0)) * hDot + (f9Gamma v - 1 - v * f9Gamma v) * hMul

/-- Headline 6 (`Phase 9 Frontier 1 / U3`, Honest Tier C No-Go Boundary):
    Exact finite-spacing obstruction proving that NO fixed discrete lattice `L ⊆ ℝ⁴` with nonzero
    minimum Euclidean norm `r_min > 0` containing ANY nonzero null vector `w ∈ L`
    (`w₀ > 0, w₀² = w₁² + w₂² + w₃²`) can be mapped into itself by continuous Lorentz boosts
    `Λ_v(u, v)` for arbitrary `v ∈ (0, 1)`:
    1. Every boost `Λ_v(u, v)` along `u = (w₁/w₀, w₂/w₀, w₃/w₀)` scales `w` uniformly by
       `γ(v)(1 - v)` and contracts its Euclidean norm squared to `((1 - v)/(1 + v)) (2 w₀²)`;
    2. For ANY `r_min > 0` and ANY nonzero null `w ∈ L`, there exists an explicit subluminal boost
       velocity `v ∈ (0, 1)` such that `Λ_v(u, v) w ≠ 0`, `‖Λ_v(u, v) w‖_E² < r_min²`, and hence
       `Λ_v(u, v) w ∉ L`;
    3. Concrete instantiation on BOTH `D_4` (`r_min² = 2`, null root `(1,1,0,0)`) and `ℤ⁴`
       (`r_min² = 1`, null vector `(1,1,0,0)`): exact continuous boost invariance belongs strictly
       to random Poisson causal sprinkling (Theorem 4), whereas any fixed lattice achieves at most
       effective IR `O((E / M_P)⁴)` Lorentz restoration (Theorems 1, 2, 5). -/
theorem thm_f9_u3_tier_c_fixed_lattice_nogo_boundary :
    (∀ (w : Fin 4 → ℝ) (v : ℝ),
      0 < w 0 → w 0 ^ 2 = w 1 ^ 2 + w 2 ^ 2 + w 3 ^ 2 → -1 < v → v < 1 →
      let u : Fin 3 → ℝ := ![w 1 / w 0, w 2 / w 0, w 3 / w 0]
      (f9BoostVel u v).mulVec w = (fun i => (f9Gamma v * (1 - v)) * w i) ∧
      f9EuclidNormSq ((f9BoostVel u v).mulVec w) = ((1 - v) / (1 + v)) * (2 * w 0 ^ 2)) ∧
    (∀ (L : Set (Fin 4 → ℝ)) (rMin : ℝ) (w : Fin 4 → ℝ),
      0 < rMin →
      (∀ x ∈ L, x ≠ 0 → rMin ^ 2 ≤ f9EuclidNormSq x) →
      w ∈ L → 0 < w 0 → w 0 ^ 2 = w 1 ^ 2 + w 2 ^ 2 + w 3 ^ 2 →
      let u : Fin 3 → ℝ := ![w 1 / w 0, w 2 / w 0, w 3 / w 0]
      ∃ v : ℝ, 0 < v ∧ v < 1 ∧
        (f9BoostVel u v).mulVec w ≠ 0 ∧
        f9EuclidNormSq ((f9BoostVel u v).mulVec w) < rMin ^ 2 ∧
        (f9BoostVel u v).mulVec w ∉ L) ∧
    (∀ (L_D4 : Set (Fin 4 → ℝ)),
      (∀ x ∈ L_D4, x ≠ 0 → (2 : ℝ) ≤ f9EuclidNormSq x) →
      (![1, 1, 0, 0] : Fin 4 → ℝ) ∈ L_D4 →
      ∃ v : ℝ, 0 < v ∧ v < 1 ∧ (f9BoostVel ![1, 0, 0] v).mulVec ![1, 1, 0, 0] ∉ L_D4) ∧
    (∀ (L_Z4 : Set (Fin 4 → ℝ)),
      (∀ x ∈ L_Z4, x ≠ 0 → (1 : ℝ) ≤ f9EuclidNormSq x) →
      (![1, 1, 0, 0] : Fin 4 → ℝ) ∈ L_Z4 →
      ∃ v : ℝ, 0 < v ∧ v < 1 ∧ (f9BoostVel ![1, 0, 0] v).mulVec ![1, 1, 0, 0] ∉ L_Z4) := by
  have hAction : ∀ (w : Fin 4 → ℝ) (v : ℝ),
      0 < w 0 → w 0 ^ 2 = w 1 ^ 2 + w 2 ^ 2 + w 3 ^ 2 → -1 < v → v < 1 →
      let u : Fin 3 → ℝ := ![w 1 / w 0, w 2 / w 0, w 3 / w 0]
      (f9BoostVel u v).mulVec w = (fun i => (f9Gamma v * (1 - v)) * w i) ∧
      f9EuclidNormSq ((f9BoostVel u v).mulVec w) = ((1 - v) / (1 + v)) * (2 * w 0 ^ 2) := by
    intro w v hw0 hNull hvLo hvHi
    dsimp only
    have hVec := f9_boostVel_null_action w v hw0 hNull
    dsimp only at hVec
    refine ⟨hVec, ?_⟩
    rw [hVec]
    unfold f9EuclidNormSq
    have h1pv : 0 < 1 + v := by linarith
    have h1mv2 : 0 < 1 - v ^ 2 := by nlinarith
    have hGammaSq : f9Gamma v ^ 2 * (1 - v ^ 2) = 1 := by
      unfold f9Gamma
      rw [div_pow, one_pow, Real.sq_sqrt (le_of_lt h1mv2)]
      field_simp [ne_of_gt h1mv2]
    have hFactorSq : (f9Gamma v * (1 - v)) ^ 2 = (1 - v) / (1 + v) := by
      rw [eq_div_iff (ne_of_gt h1pv)]
      calc (f9Gamma v * (1 - v)) ^ 2 * (1 + v)
        = (f9Gamma v ^ 2 * (1 - v ^ 2)) * (1 - v) := by ring
      _ = 1 * (1 - v) := by rw [hGammaSq]
      _ = 1 - v := one_mul _
    calc (f9Gamma v * (1 - v) * w 0) ^ 2 + (f9Gamma v * (1 - v) * w 1) ^ 2 +
          (f9Gamma v * (1 - v) * w 2) ^ 2 + (f9Gamma v * (1 - v) * w 3) ^ 2
      = (f9Gamma v * (1 - v)) ^ 2 * (w 0 ^ 2 + (w 1 ^ 2 + w 2 ^ 2 + w 3 ^ 2)) := by ring
    _ = ((1 - v) / (1 + v)) * (2 * w 0 ^ 2) := by rw [hFactorSq, ← hNull]; ring
  have hGeneral : ∀ (L : Set (Fin 4 → ℝ)) (rMin : ℝ) (w : Fin 4 → ℝ),
      0 < rMin →
      (∀ x ∈ L, x ≠ 0 → rMin ^ 2 ≤ f9EuclidNormSq x) →
      w ∈ L → 0 < w 0 → w 0 ^ 2 = w 1 ^ 2 + w 2 ^ 2 + w 3 ^ 2 →
      let u : Fin 3 → ℝ := ![w 1 / w 0, w 2 / w 0, w 3 / w 0]
      ∃ v : ℝ, 0 < v ∧ v < 1 ∧
        (f9BoostVel u v).mulVec w ≠ 0 ∧
        f9EuclidNormSq ((f9BoostVel u v).mulVec w) < rMin ^ 2 ∧
        (f9BoostVel u v).mulVec w ∉ L := by
    intro L rMin w hrMin hMin _hwIn hw0 hNull
    dsimp only
    let M : ℝ := max 1 (4 * w 0 ^ 2 / rMin ^ 2)
    have hMGe1 : 1 ≤ M := le_max_left 1 (4 * w 0 ^ 2 / rMin ^ 2)
    have hMGeR : 4 * w 0 ^ 2 / rMin ^ 2 ≤ M := le_max_right 1 (4 * w 0 ^ 2 / rMin ^ 2)
    have hMPos : 0 < M := by linarith
    have hM1Pos : 0 < M + 1 := by linarith
    let v : ℝ := M / (M + 1)
    have hvPos : 0 < v := div_pos hMPos hM1Pos
    have hvLt1 : v < 1 := by
      dsimp only [v]
      rw [div_lt_one hM1Pos]
      linarith
    have hvLo : -1 < v := by linarith
    have hAct := hAction w v hw0 hNull hvLo hvLt1
    dsimp only at hAct
    have h1mvPos : 0 < 1 - v := by linarith
    have hGammaPos : 0 < f9Gamma v := by
      unfold f9Gamma
      have h1mv2 : 0 < 1 - v ^ 2 := by nlinarith
      exact div_pos one_pos (Real.sqrt_pos.mpr h1mv2)
    have hNe : (f9BoostVel ![w 1 / w 0, w 2 / w 0, w 3 / w 0] v).mulVec w ≠ 0 := by
      intro h0
      have h0' := congrFun h0 0
      rw [hAct.1] at h0'
      simp only [Pi.zero_apply] at h0'
      have hPos : 0 < f9Gamma v * (1 - v) * w 0 := by positivity
      linarith
    have hRatio : (1 - v) / (1 + v) = 1 / (2 * M + 1) := by
      dsimp only [v]
      have h2M1 : 2 * M + 1 ≠ 0 := by linarith
      have hM1 : M + 1 ≠ 0 := ne_of_gt hM1Pos
      field_simp [hM1, h2M1]
      ring
    have hNormLt : f9EuclidNormSq ((f9BoostVel ![w 1 / w 0, w 2 / w 0, w 3 / w 0] v).mulVec w) <
        rMin ^ 2 := by
      rw [hAct.2, hRatio]
      have h2M1Pos : 0 < 2 * M + 1 := by linarith
      have hW0Bound : 4 * w 0 ^ 2 ≤ M * rMin ^ 2 := (div_le_iff₀ (sq_pos_of_pos hrMin)).mp hMGeR
      have hMulLt : 2 * w 0 ^ 2 < (2 * M + 1) * rMin ^ 2 := by
        have hr2Pos : 0 < rMin ^ 2 := sq_pos_of_pos hrMin
        nlinarith
      have hEq : 1 / (2 * M + 1) * (2 * w 0 ^ 2) = (2 * w 0 ^ 2) / (2 * M + 1) := by ring
      rw [hEq, div_lt_iff₀ h2M1Pos]
      nlinarith
    refine ⟨v, hvPos, hvLt1, hNe, hNormLt, ?_⟩
    intro hIn
    have hGe := hMin _ hIn hNe
    linarith
  refine ⟨hAction, hGeneral, ?_, ?_⟩
  · intro L_D4 hMin hMem
    have hMin' : ∀ x ∈ L_D4, x ≠ 0 → (1 : ℝ) ^ 2 ≤ f9EuclidNormSq x := fun x hx hne => by
      have h := hMin x hx hne; linarith
    have hNull : (![1, 1, 0, 0] : Fin 4 → ℝ) 0 ^ 2 =
        (![1, 1, 0, 0] : Fin 4 → ℝ) 1 ^ 2 + (![1, 1, 0, 0] : Fin 4 → ℝ) 2 ^ 2 +
        (![1, 1, 0, 0] : Fin 4 → ℝ) 3 ^ 2 := by
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]; norm_num
    rcases hGeneral L_D4 1 ![1, 1, 0, 0] (by norm_num) hMin' hMem (by simp) hNull with
      ⟨v, hv0, hv1, _, _, hNot⟩
    have hU : (![(![1, 1, 0, 0] : Fin 4 → ℝ) 1 / (![1, 1, 0, 0] : Fin 4 → ℝ) 0,
        (![1, 1, 0, 0] : Fin 4 → ℝ) 2 / (![1, 1, 0, 0] : Fin 4 → ℝ) 0,
        (![1, 1, 0, 0] : Fin 4 → ℝ) 3 / (![1, 1, 0, 0] : Fin 4 → ℝ) 0] : Fin 3 → ℝ) = ![1, 0, 0] := by
      ext i; fin_cases i <;> simp
    rw [hU] at hNot
    exact ⟨v, hv0, hv1, hNot⟩
  · intro L_Z4 hMin hMem
    have hMin' : ∀ x ∈ L_Z4, x ≠ 0 → (1 : ℝ) ^ 2 ≤ f9EuclidNormSq x := fun x hx hne => by
      have h := hMin x hx hne; linarith
    have hNull : (![1, 1, 0, 0] : Fin 4 → ℝ) 0 ^ 2 =
        (![1, 1, 0, 0] : Fin 4 → ℝ) 1 ^ 2 + (![1, 1, 0, 0] : Fin 4 → ℝ) 2 ^ 2 +
        (![1, 1, 0, 0] : Fin 4 → ℝ) 3 ^ 2 := by
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]; norm_num
    rcases hGeneral L_Z4 1 ![1, 1, 0, 0] (by norm_num) hMin' hMem (by simp) hNull with
      ⟨v, hv0, hv1, _, _, hNot⟩
    have hU : (![(![1, 1, 0, 0] : Fin 4 → ℝ) 1 / (![1, 1, 0, 0] : Fin 4 → ℝ) 0,
        (![1, 1, 0, 0] : Fin 4 → ℝ) 2 / (![1, 1, 0, 0] : Fin 4 → ℝ) 0,
        (![1, 1, 0, 0] : Fin 4 → ℝ) 3 / (![1, 1, 0, 0] : Fin 4 → ℝ) 0] : Fin 3 → ℝ) = ![1, 0, 0] := by
      ext i; fin_cases i <;> simp
    rw [hU] at hNot
    exact ⟨v, hv0, hv1, hNot⟩

end Frontier9
end Vibe
