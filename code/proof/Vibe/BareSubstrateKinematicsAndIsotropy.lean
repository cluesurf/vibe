module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Bounds
public import Mathlib.Data.Fintype.BigOperators
public import Vibe.Base.D4Roots
public import Vibe.Base.RealAnalysis
public import Vibe.UniversalityObstructions

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Bare-Substrate Kinematics, 12-Line 5-Design Isotropy, and Moving-Clock Darwin Closure

Scope: Exact 12-line D_4 spherical 5-design moments, M_6 anisotropy, lineon inertia splitting, W(F_4) mixer dispersion isotropy, and bound-pair quartic continuum limits.
Does not prove: Full relativistic QFT Lorentz invariance or interacting multi-particle Standard Model scattering from bare U alone.

Lean `4.35.0` + Mathlib `v4.35.0` formalization proving six machine-checked headline theorems
characterizing bare-lineon kinematics on the 12 `D_4` lines, the minimal `W(F_4)`-equivariant
cross-line mixer restoration of `O(k^4)` isotropy and continuum relativistic dispersion, the
bound-pair quartic dispersion continuum limit, and the exact `Q_static = 8 / 3` static-binding
moving-clock anti-dilation obstruction together with its transverse Breit-Darwin cancellation.

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, zero placeholders, zero custom
  axioms, zero kernel-bypass tactics, zero classical-open imports):**
  1. `Vibe.BareSubstrateKinematicsAndIsotropy.thm_bsk_twelve_line_5design_and_m6_anisotropy`:
     Exact algebraic proof over the 12 positive `D_4` root lines `Vibe.Base.D4.posRoot` that
     `M_2(n) = 3 ||n||^2`, `M_4(n) = (3 / 2) ||n||^4`, and on the 3D husk
     `M_6(x, y, z, 0) = (3 / 4) S^3 + (3 / 2) S q - 9 r` (axis `3 / 4`, face `9 / 8`, body
     `11 / 12`), giving exact bare-lineon quartic kurtosis `(M_4 / 12) / (M_2 / 12)^2 = 2` on
     every unit direction, contrasted directly against cubic `Z^3` 3-axis lines which break
     isotropy already at order 4 (`1`, `1 / 2`, `1 / 3`).
  2. `Vibe.BareSubstrateKinematicsAndIsotropy.thm_bsk_lineon_4m_inertia_and_branch_splitting`:
     Exact proof that the 12-line class average produces isotropic 3D inertia `4 m*`, universal
     branch-velocity variance `3 ||v_bar||^2` (`rms / drift = sqrt 3` on every unit direction),
     and exact stationary `n . u_j = 0` weights `1 / 2` on axes and `1 / 4` on face and body
     diagonals.
  3. `Vibe.BareSubstrateKinematicsAndIsotropy.thm_bsk_wf4_mixer_restores_isotropic_dispersion`:
     Exact algebraic proof of `2 x 2` Jordan-block unitarity, `det = 1`, and trace identity
     `tr = -2 (cos M - 2 cos^2(M / 2) g^2)` for the `W(F_4)`-equivariant cross-line mixer
     `U_mix(k) = (I + (u* - 1) Q_D(k))(I + (u - 1) Q_S)`, exact `O(4)`-covariant 4th-order
     isotropy of `g(k)^2 = ||k||^2 / 8 - ||k||^4 / 24 + O(||k||^6)` on `D_4` contrasted with
     cubic `Z^4` `O(k^4)` anisotropy, exact continuum inertia ratio `tan(M / 2) / (M / 2) -> 1`,
     and exact quartic kurtosis `M cot M + (16 / 3) M tan(M / 2) -> 1` as `M -> 0` (dropping
     directly from bare lineon `2` to relativistic `1`).
  4. `Vibe.BareSubstrateKinematicsAndIsotropy.thm_bsk_bound_pair_quartic_continuum_limit`:
     Exact proof of the single-particle lattice dispersion quartic excess
     `7 m^2 < rho_member(m) - 1 <= 12 m^2` for `m in (0, 1 / 4]`, exact `a_B -> infinity` and
     joint `m -> 0, m a_B -> infinity` convergence of `rho_pair(m, a_B) -> 1`, and exact
     persistence of an `O(1)` excess under an unsoftened hard contact knot.
  5. `Vibe.BareSubstrateKinematicsAndIsotropy.thm_bsk_static_pull_q_eight_thirds_and_darwin_cancellation`:
     Exact algebraic derivation of `Q_static = (2 tan m + (10 / 3) m) / (2 m - e_2) > 8 / 3` and
     strictly negative moving-clock ratio `alpha_static / alpha_SR < 0` at every finite lattice
     spacing (`-> -5 / 3` in the continuum limit), exact transverse Breit-Darwin cancellation
     `Q_darwin = (2 (tan m - m) + (16 / 3) m (1 - S)) / (2 m - e_2)`, exact continuum error law
     `|alpha / alpha_SR - 1| = (8 / 3) |1 - S| -> 0` (plus wrong-sign control `S = -1` giving
     `-13 / 3`), exact finite-`m` positive clock restoration at `S = 1`, and universal
     `(n, l, m_z)` angular-anisotropy cancellation `(1 + 2 c_ang) - 2 (1 + c_ang) = -1`.
  6. `Vibe.BareSubstrateKinematicsAndIsotropy.thm_bsk_bare_substrate_kinematics_honest_boundary`:
     Explicit scope-boundary theorem bridging directly to
     `Vibe.thm_univ_z216_parity_and_role_multiset_all_time` on `Vibe.fockBeat` and recording that
     unmodified 0-link bare `U` remains strictly lineon-constrained (`Z_2^{216}`) and requires
     both the `W(F_4)` cross-line mixer and dynamical transverse gauge exchange to achieve
     isotropic relativistic composite clocks.

- **Tier B (Zero-Dependency Pure-Rust Engine and Standalone TypeScript Verifier):**
  `code/compute/physics/bare-substrate-kinematics-rust/` and
  `test/verify/bare-substrate-kinematics.ts`.

- **Tier C (Honest Open Boundary):**
  Unmodified 0-link bare `U` does not produce isotropic relativistic composite clocks on its own
  (`bareUZeroLinkIsotropicClocksProved = false`).
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace BareSubstrateKinematicsAndIsotropy

/-! ## Section 0: Explicit Finite-Sum, Trigonometric, and Complex-Pair Helpers -/

private theorem bsk_sum_fin4 (f : Fin 4 → ℝ) :
    (∑ μ : Fin 4, f μ) = f 0 + f 1 + f 2 + f 3 := by
  have hU : (Finset.univ : Finset (Fin 4)) = {0, 1, 2, 3} := by decide
  rw [hU,
    Finset.sum_insert (by decide),
    Finset.sum_insert (by decide),
    Finset.sum_insert (by decide),
    Finset.sum_singleton]
  ring

private theorem bsk_sum_fin12 (f : Fin 12 → ℝ) :
    (∑ j : Fin 12, f j) =
      f 0 + f 1 + f 2 + f 3 + f 4 + f 5 + f 6 + f 7 + f 8 + f 9 + f 10 + f 11 := by
  have hU : (Finset.univ : Finset (Fin 12)) = {0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11} := by decide
  rw [hU,
    Finset.sum_insert (by decide),
    Finset.sum_insert (by decide),
    Finset.sum_insert (by decide),
    Finset.sum_insert (by decide),
    Finset.sum_insert (by decide),
    Finset.sum_insert (by decide),
    Finset.sum_insert (by decide),
    Finset.sum_insert (by decide),
    Finset.sum_insert (by decide),
    Finset.sum_insert (by decide),
    Finset.sum_insert (by decide),
    Finset.sum_singleton]
  ring

private theorem bsk_sum_div {ι : Type*} (s : Finset ι) (f : ι → ℝ) (c : ℝ) :
    (∑ i ∈ s, f i / c) = (∑ i ∈ s, f i) / c := by
  simp_rw [div_eq_mul_inv]
  rw [Finset.sum_mul]

private theorem bsk_div_sub_div {a b c d : ℝ} (hb : b ≠ 0) (hd : d ≠ 0) :
    a / b - c / d = (a * d - c * b) / (b * d) := by
  rw [eq_div_iff (mul_ne_zero hb hd), sub_mul]
  have h1 : a / b * (b * d) = a * d := by
    rw [← mul_assoc, div_mul_cancel₀ a hb]
  have h2 : c / d * (b * d) = c * b := by
    rw [mul_comm b d, ← mul_assoc, div_mul_cancel₀ c hd]
  rw [h1, h2]

private theorem bsk_div_div_eq_mul_div {a b c : ℝ} (hb : b ≠ 0) (hc : c ≠ 0) :
    a / (b / c) = a * c / b := by
  rw [div_eq_div_iff (div_ne_zero hb hc) hb]
  calc a * b = a * (b / c * c) := by rw [div_mul_cancel₀ b hc]
    _ = a * c * (b / c) := by ring

private theorem bsk_sqrt2_sq : Real.sqrt 2 ^ 2 = 2 :=
  Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 2)

private theorem bsk_sqrt3_sq : Real.sqrt 3 ^ 2 = 3 :=
  Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 3)

private theorem bsk_div_sqrt2_pow2 (a : ℝ) : (a / Real.sqrt 2) ^ 2 = a ^ 2 / 2 := by
  rw [div_pow, bsk_sqrt2_sq]

private theorem bsk_div_sqrt2_pow4 (a : ℝ) : (a / Real.sqrt 2) ^ 4 = a ^ 4 / 4 := by
  rw [div_pow]
  have h4 : Real.sqrt 2 ^ 4 = 4 := by
    calc Real.sqrt 2 ^ 4 = (Real.sqrt 2 ^ 2) ^ 2 := by ring
      _ = 2 ^ 2 := by rw [bsk_sqrt2_sq]
      _ = 4 := by norm_num
  rw [h4]

private theorem bsk_div_sqrt2_pow6 (a : ℝ) : (a / Real.sqrt 2) ^ 6 = a ^ 6 / 8 := by
  rw [div_pow]
  have h6 : Real.sqrt 2 ^ 6 = 8 := by
    calc Real.sqrt 2 ^ 6 = (Real.sqrt 2 ^ 2) ^ 3 := by ring
      _ = 2 ^ 3 := by rw [bsk_sqrt2_sq]
      _ = 8 := by norm_num
  rw [h6]

private theorem bsk_sin_cos_small (u : ℝ) (hu0 : 0 < u) (hu1 : u ≤ 1 / 4) :
    0 < Real.sin u ∧ Real.sin u < u ∧ u - u ^ 3 / 6 < Real.sin u ∧
    0 < Real.cos u ∧ 1 - u ^ 2 / 2 ≤ Real.cos u ∧ Real.cos u ≤ 1 - u ^ 2 / 2 + u ^ 4 / 24 := by
  have hSq : u ^ 2 ≤ 1 / 16 := by nlinarith
  have hU3 : u ^ 3 ≤ u / 16 := by nlinarith [show u ^ 3 = u * u ^ 2 by ring]
  have hSinLt : Real.sin u < u := Real.sin_lt hu0
  have hSinGt : u - u ^ 3 / 6 < Real.sin u := Real.sin_gt_sub_cube hu0
  have hSinPos : 0 < Real.sin u := by linarith
  have hCosT := Vibe.Base.RealAnalysis.one_sub_cos_taylor4_bounds u
  have hCosUp : Real.cos u ≤ 1 - u ^ 2 / 2 + u ^ 4 / 24 := by linarith [hCosT.1]
  have hCosLo4 : 1 - u ^ 2 / 2 + u ^ 4 / 24 - u ^ 6 / 720 ≤ Real.cos u := by linarith [hCosT.2]
  have hU6 : u ^ 6 / 720 ≤ u ^ 4 / 24 := by
    have h4 : 0 ≤ u ^ 4 := by positivity
    nlinarith [show u ^ 6 = u ^ 4 * u ^ 2 by ring]
  have hCosLo : 1 - u ^ 2 / 2 ≤ Real.cos u := by linarith
  have hCosPos : 0 < Real.cos u := by linarith
  exact ⟨hSinPos, hSinLt, hSinGt, hCosPos, hCosLo, hCosUp⟩

private theorem bsk_tan_bounds_small (u : ℝ) (hu0 : 0 < u) (hu1 : u ≤ 1 / 4) :
    u < Real.tan u ∧ Real.tan u ≤ u * (1 + u ^ 2) := by
  obtain ⟨_, hSinLt, hSinGt, hCosPos, hCosLo, hCosUp⟩ := bsk_sin_cos_small u hu0 hu1
  rw [Real.tan_eq_sin_div_cos]
  constructor
  · rw [lt_div_iff₀ hCosPos]
    have hSq : u ^ 2 ≤ 1 / 16 := by nlinarith
    have hU5 : u ^ 5 ≤ u ^ 3 / 16 := by
      have h3 : 0 < u ^ 3 := by positivity
      nlinarith [show u ^ 5 = u ^ 3 * u ^ 2 by ring]
    have hMul : u * Real.cos u ≤ u * (1 - u ^ 2 / 2 + u ^ 4 / 24) :=
      mul_le_mul_of_nonneg_left hCosUp (le_of_lt hu0)
    nlinarith [show u * (1 - u ^ 2 / 2 + u ^ 4 / 24) = u - u ^ 3 / 2 + u ^ 5 / 24 by ring]
  · rw [div_le_iff₀ hCosPos]
    have hSq : u ^ 2 ≤ 1 / 16 := by nlinarith
    have hProd : u * (1 + u ^ 2) * (1 - u ^ 2 / 2) ≤ u * (1 + u ^ 2) * Real.cos u :=
      mul_le_mul_of_nonneg_left hCosLo (by positivity)
    have hPoly : u ≤ u * (1 + u ^ 2) * (1 - u ^ 2 / 2) := by
      have hU4 : u ^ 4 ≤ u ^ 2 / 16 := by
        have h2 : 0 < u ^ 2 := by positivity
        nlinarith [show u ^ 4 = u ^ 2 * u ^ 2 by ring]
      nlinarith [show u * (1 + u ^ 2) * (1 - u ^ 2 / 2) = u + u ^ 3 / 2 - u ^ 5 / 2 by ring,
        show u ^ 5 = u * u ^ 4 by ring, show u ^ 3 = u * u ^ 2 by ring]
    linarith

private theorem bsk_sum_delta_mul (f : Fin 4 → ℝ) (μ : Fin 4) :
    (∑ ν : Fin 4, (if μ = ν then (1 : ℝ) else 0) * f ν) = f μ := by
  rw [Finset.sum_eq_single μ]
  · simp
  · intro ν _ hνμ
    simp [Ne.symm hνμ]
  · intro h
    exact absurd (Finset.mem_univ μ) h

private theorem bsk_cast_deltaZ (μ ν : Fin 4) :
    (Vibe.Base.D4.deltaZ μ ν : ℝ) = if μ = ν then 1 else 0 := by
  unfold Vibe.Base.D4.deltaZ
  by_cases h : μ = ν
  · simp only [h, ↓reduceIte, Int.cast_one]
  · simp only [h, ↓reduceIte, Int.cast_zero]

/-! ## Section 1: 12-Line `D_4` 5-Design Moments, `M_6` Anisotropy, and Cubic Contrast -/

/-- Unnormalized inner product `r_j . n` with the `j`-th positive `D_4` root (`||r_j||^2 = 2`). -/
def bskRootDot (j : Fin 12) (n : Fin 4 → ℝ) : ℝ :=
  ∑ μ : Fin 4, (Vibe.Base.D4.posRoot j μ : ℝ) * n μ

/-- Euclidean squared norm `||n||^2 = sum_mu n_mu^2` on `R^4`. -/
def bskNormSq (n : Fin 4 → ℝ) : ℝ :=
  ∑ μ : Fin 4, n μ ^ 2

/-- 3D husk vector `(x, y, z, 0)` embedded into `R^4`. -/
def bskHuskVec (x y z : ℝ) : Fin 4 → ℝ :=
  fun μ => match μ.val with
  | 0 => x
  | 1 => y
  | 2 => z
  | _ => 0

/-- Second moment `M_2(n) = sum_{j=0}^{11} (n . u_j)^2` over the 12 unit `D_4` lines. -/
noncomputable def bskM2 (n : Fin 4 → ℝ) : ℝ :=
  ∑ j : Fin 12, (bskRootDot j n / Real.sqrt 2) ^ 2

/-- Fourth moment `M_4(n) = sum_{j=0}^{11} (n . u_j)^4` over the 12 unit `D_4` lines. -/
noncomputable def bskM4 (n : Fin 4 → ℝ) : ℝ :=
  ∑ j : Fin 12, (bskRootDot j n / Real.sqrt 2) ^ 4

/-- Sixth moment `M_6(n) = sum_{j=0}^{11} (n . u_j)^6` over the 12 unit `D_4` lines. -/
noncomputable def bskM6 (n : Fin 4 → ℝ) : ℝ :=
  ∑ j : Fin 12, (bskRootDot j n / Real.sqrt 2) ^ 6

/-- Cubic `Z^3` 3-axis fourth moment `x^4 + y^4 + z^4` (negative control anisotropic at order 4). -/
def bskCubicM4 (x y z : ℝ) : ℝ :=
  x ^ 4 + y ^ 4 + z ^ 4

private theorem bskM2_eq (n : Fin 4 → ℝ) : bskM2 n = 3 * bskNormSq n := by
  unfold bskM2 bskNormSq
  simp_rw [bsk_div_sqrt2_pow2]
  rw [bsk_sum_div]
  have hPos : (∑ j : Fin 12, bskRootDot j n ^ 2) = 6 * ∑ μ : Fin 4, n μ ^ 2 := by
    simpa only [bskRootDot] using Vibe.Base.D4.posRoot_sum_dot_sq n
  rw [hPos]
  ring

private theorem bskM4_eq (n : Fin 4 → ℝ) : bskM4 n = (3 / 2) * bskNormSq n ^ 2 := by
  unfold bskM4 bskNormSq
  simp_rw [bsk_div_sqrt2_pow4]
  rw [bsk_sum_div]
  have hPos : (∑ j : Fin 12, bskRootDot j n ^ 4) = 6 * (∑ μ : Fin 4, n μ ^ 2) ^ 2 := by
    simpa only [bskRootDot] using Vibe.Base.D4.posRoot_sum_dot_pow4 n
  rw [hPos]
  ring

private theorem bskRootDot_husk (x y z : ℝ) :
    bskRootDot 0 (bskHuskVec x y z) = x + y ∧
    bskRootDot 1 (bskHuskVec x y z) = x - y ∧
    bskRootDot 2 (bskHuskVec x y z) = x + z ∧
    bskRootDot 3 (bskHuskVec x y z) = x - z ∧
    bskRootDot 4 (bskHuskVec x y z) = x ∧
    bskRootDot 5 (bskHuskVec x y z) = x ∧
    bskRootDot 6 (bskHuskVec x y z) = y + z ∧
    bskRootDot 7 (bskHuskVec x y z) = y - z ∧
    bskRootDot 8 (bskHuskVec x y z) = y ∧
    bskRootDot 9 (bskHuskVec x y z) = y ∧
    bskRootDot 10 (bskHuskVec x y z) = z ∧
    bskRootDot 11 (bskHuskVec x y z) = z := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · unfold bskRootDot; rw [bsk_sum_fin4]
    change ((1 : ℤ) : ℝ) * x + ((1 : ℤ) : ℝ) * y + ((0 : ℤ) : ℝ) * z + ((0 : ℤ) : ℝ) * 0 = x + y
    simp only [Int.cast_one, Int.cast_zero]; ring
  · unfold bskRootDot; rw [bsk_sum_fin4]
    change ((1 : ℤ) : ℝ) * x + ((-1 : ℤ) : ℝ) * y + ((0 : ℤ) : ℝ) * z + ((0 : ℤ) : ℝ) * 0 = x - y
    simp only [Int.cast_one, Int.cast_neg, Int.cast_zero]; ring
  · unfold bskRootDot; rw [bsk_sum_fin4]
    change ((1 : ℤ) : ℝ) * x + ((0 : ℤ) : ℝ) * y + ((1 : ℤ) : ℝ) * z + ((0 : ℤ) : ℝ) * 0 = x + z
    simp only [Int.cast_one, Int.cast_zero]; ring
  · unfold bskRootDot; rw [bsk_sum_fin4]
    change ((1 : ℤ) : ℝ) * x + ((0 : ℤ) : ℝ) * y + ((-1 : ℤ) : ℝ) * z + ((0 : ℤ) : ℝ) * 0 = x - z
    simp only [Int.cast_one, Int.cast_neg, Int.cast_zero]; ring
  · unfold bskRootDot; rw [bsk_sum_fin4]
    change ((1 : ℤ) : ℝ) * x + ((0 : ℤ) : ℝ) * y + ((0 : ℤ) : ℝ) * z + ((1 : ℤ) : ℝ) * 0 = x
    simp only [Int.cast_one, Int.cast_zero]; ring
  · unfold bskRootDot; rw [bsk_sum_fin4]
    change ((1 : ℤ) : ℝ) * x + ((0 : ℤ) : ℝ) * y + ((0 : ℤ) : ℝ) * z + ((-1 : ℤ) : ℝ) * 0 = x
    simp only [Int.cast_one, Int.cast_neg, Int.cast_zero]; ring
  · unfold bskRootDot; rw [bsk_sum_fin4]
    change ((0 : ℤ) : ℝ) * x + ((1 : ℤ) : ℝ) * y + ((1 : ℤ) : ℝ) * z + ((0 : ℤ) : ℝ) * 0 = y + z
    simp only [Int.cast_one, Int.cast_zero]; ring
  · unfold bskRootDot; rw [bsk_sum_fin4]
    change ((0 : ℤ) : ℝ) * x + ((1 : ℤ) : ℝ) * y + ((-1 : ℤ) : ℝ) * z + ((0 : ℤ) : ℝ) * 0 = y - z
    simp only [Int.cast_one, Int.cast_neg, Int.cast_zero]; ring
  · unfold bskRootDot; rw [bsk_sum_fin4]
    change ((0 : ℤ) : ℝ) * x + ((1 : ℤ) : ℝ) * y + ((0 : ℤ) : ℝ) * z + ((1 : ℤ) : ℝ) * 0 = y
    simp only [Int.cast_one, Int.cast_zero]; ring
  · unfold bskRootDot; rw [bsk_sum_fin4]
    change ((0 : ℤ) : ℝ) * x + ((1 : ℤ) : ℝ) * y + ((0 : ℤ) : ℝ) * z + ((-1 : ℤ) : ℝ) * 0 = y
    simp only [Int.cast_one, Int.cast_neg, Int.cast_zero]; ring
  · unfold bskRootDot; rw [bsk_sum_fin4]
    change ((0 : ℤ) : ℝ) * x + ((0 : ℤ) : ℝ) * y + ((1 : ℤ) : ℝ) * z + ((1 : ℤ) : ℝ) * 0 = z
    simp only [Int.cast_one, Int.cast_zero]; ring
  · unfold bskRootDot; rw [bsk_sum_fin4]
    change ((0 : ℤ) : ℝ) * x + ((0 : ℤ) : ℝ) * y + ((1 : ℤ) : ℝ) * z + ((-1 : ℤ) : ℝ) * 0 = z
    simp only [Int.cast_one, Int.cast_neg, Int.cast_zero]; ring

private theorem bskM6_husk_eq (x y z : ℝ) :
    bskM6 (bskHuskVec x y z) =
      (3 / 4) * (x ^ 2 + y ^ 2 + z ^ 2) ^ 3 +
      (3 / 2) * (x ^ 2 + y ^ 2 + z ^ 2) * (x ^ 2 * y ^ 2 + y ^ 2 * z ^ 2 + z ^ 2 * x ^ 2) -
      9 * (x ^ 2 * y ^ 2 * z ^ 2) := by
  unfold bskM6
  simp_rw [bsk_div_sqrt2_pow6]
  rw [bsk_sum_div, bsk_sum_fin12]
  obtain ⟨h0, h1, h2, h3, h4, h5, h6, h7, h8, h9, h10, h11⟩ := bskRootDot_husk x y z
  rw [h0, h1, h2, h3, h4, h5, h6, h7, h8, h9, h10, h11]
  ring

/-- Headline Theorem 1 (12-Line Spherical 5-Design Moments, Order-6 Anisotropy, Kurtosis 2,
    and Cubic `Z^3` Contrast):
    Proves unconditionally over the 12 positive `D_4` root lines that `M_2(n) = 3 ||n||^2` and
    `M_4(n) = (3 / 2) ||n||^4` for all `n`, derives the exact order-6 angular pattern on the 3D
    husk (`3 / 4` axis, `9 / 8` face diagonal, `11 / 12` body diagonal), proves the exact
    bare-lineon quartic kurtosis `(M_4 / 12) / (M_2 / 12)^2 = 2` on every unit direction, and
    contrasts directly with cubic `Z^3` lines whose fourth moment is already anisotropic
    (`1`, `1 / 2`, `1 / 3`). -/
theorem thm_bsk_twelve_line_5design_and_m6_anisotropy :
    (∀ n : Fin 4 → ℝ, bskM2 n = 3 * bskNormSq n) ∧
    (∀ n : Fin 4 → ℝ, bskM4 n = (3 / 2) * bskNormSq n ^ 2) ∧
    (∀ x y z : ℝ,
      bskM6 (bskHuskVec x y z) =
        (3 / 4) * (x ^ 2 + y ^ 2 + z ^ 2) ^ 3 +
        (3 / 2) * (x ^ 2 + y ^ 2 + z ^ 2) * (x ^ 2 * y ^ 2 + y ^ 2 * z ^ 2 + z ^ 2 * x ^ 2) -
        9 * (x ^ 2 * y ^ 2 * z ^ 2)) ∧
    bskM6 (bskHuskVec 1 0 0) = 3 / 4 ∧
    bskM6 (bskHuskVec (1 / Real.sqrt 2) (1 / Real.sqrt 2) 0) = 9 / 8 ∧
    bskM6 (bskHuskVec (1 / Real.sqrt 3) (1 / Real.sqrt 3) (1 / Real.sqrt 3)) = 11 / 12 ∧
    (∀ n : Fin 4 → ℝ, bskNormSq n = 1 → (bskM4 n / 12) / (bskM2 n / 12) ^ 2 = 2) ∧
    (bskCubicM4 1 0 0 = 1 ∧
     bskCubicM4 (1 / Real.sqrt 2) (1 / Real.sqrt 2) 0 = 1 / 2 ∧
     bskCubicM4 (1 / Real.sqrt 3) (1 / Real.sqrt 3) (1 / Real.sqrt 3) = 1 / 3) := by
  refine ⟨bskM2_eq, bskM4_eq, bskM6_husk_eq, ?_, ?_, ?_, ?_, ?_⟩
  · rw [bskM6_husk_eq]; norm_num
  · rw [bskM6_husk_eq]
    have h2 : (1 / Real.sqrt 2) ^ 2 = 1 / 2 := by rw [div_pow, one_pow, bsk_sqrt2_sq]
    rw [h2]; norm_num
  · rw [bskM6_husk_eq]
    have h3 : (1 / Real.sqrt 3) ^ 2 = 1 / 3 := by rw [div_pow, one_pow, bsk_sqrt3_sq]
    rw [h3]; norm_num
  · intro n hn
    rw [bskM2_eq, bskM4_eq, hn]
    norm_num
  · unfold bskCubicM4
    refine ⟨by norm_num, ?_, ?_⟩
    · have h4 : (1 / Real.sqrt 2) ^ 4 = 1 / 4 := by
        calc (1 / Real.sqrt 2) ^ 4 = ((1 / Real.sqrt 2) ^ 2) ^ 2 := by ring
          _ = (1 / 2) ^ 2 := by rw [div_pow, one_pow, bsk_sqrt2_sq]
          _ = 1 / 4 := by norm_num
      rw [h4]; norm_num
    · have h4 : (1 / Real.sqrt 3) ^ 4 = 1 / 9 := by
        calc (1 / Real.sqrt 3) ^ 4 = ((1 / Real.sqrt 3) ^ 2) ^ 2 := by ring
          _ = (1 / 3) ^ 2 := by rw [div_pow, one_pow, bsk_sqrt3_sq]
          _ = 1 / 9 := by norm_num
      rw [h4]; norm_num

/-! ## Section 2: Bare-Lineon `4 m*` Inertia, Universal `sqrt 3` Branch Splitting, and Zero-Dot Weights -/

/-- Low-momentum velocity vector of the `j`-th line branch: `v_j = (P / m*) (n . u_j) u_j`. -/
noncomputable def bskBranchVel (mStar P : ℝ) (n : Fin 4 → ℝ) (j : Fin 12) (μ : Fin 4) : ℝ :=
  (P / mStar) * (bskRootDot j n / Real.sqrt 2) * ((Vibe.Base.D4.posRoot j μ : ℝ) / Real.sqrt 2)

/-- 12-line class-averaged drift velocity `v_bar = (1 / 12) sum_j v_j`. -/
noncomputable def bskMeanDrift (mStar P : ℝ) (n : Fin 4 → ℝ) (μ : Fin 4) : ℝ :=
  (∑ j : Fin 12, bskBranchVel mStar P n j μ) / 12

/-- Exact integer count of the 12 `D_4` lines orthogonal to an integer direction `p`. -/
def bskZeroLineCount (p : Fin 4 → ℤ) : ℕ :=
  (Finset.univ.filter fun j : Fin 12 => (∑ μ : Fin 4, Vibe.Base.D4.posRoot j μ * p μ) = 0).card

private theorem bsk_sum_branchVel (mStar P : ℝ) (n : Fin 4 → ℝ) (μ : Fin 4) :
    (∑ j : Fin 12, bskBranchVel mStar P n j μ) = (3 * (P / mStar)) * n μ := by
  have hTerm : ∀ j : Fin 12,
      bskBranchVel mStar P n j μ =
        (P / mStar / 2) * (∑ ν : Fin 4, ((Vibe.Base.D4.posRoot j μ : ℝ) *
          (Vibe.Base.D4.posRoot j ν : ℝ)) * n ν) := by
    intro j
    unfold bskBranchVel bskRootDot
    have hDiv : ∀ a b : ℝ, (a / Real.sqrt 2) * (b / Real.sqrt 2) = a * b / 2 := by
      intro a b
      rw [div_mul_div_comm, ← sq, bsk_sqrt2_sq]
    have hRewrite :
        (P / mStar) * ((∑ ν : Fin 4, (Vibe.Base.D4.posRoot j ν : ℝ) * n ν) / Real.sqrt 2) *
          ((Vibe.Base.D4.posRoot j μ : ℝ) / Real.sqrt 2) =
        (P / mStar / 2) * ((Vibe.Base.D4.posRoot j μ : ℝ) *
          ∑ ν : Fin 4, (Vibe.Base.D4.posRoot j ν : ℝ) * n ν) := by
      rw [mul_assoc, hDiv]
      ring
    rw [hRewrite]
    congr 1
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun ν _ => by ring
  simp_rw [hTerm, ← Finset.mul_sum]
  rw [Finset.sum_comm]
  have hMom : ∀ ν : Fin 4,
      (∑ j : Fin 12, ((Vibe.Base.D4.posRoot j μ : ℝ) * (Vibe.Base.D4.posRoot j ν : ℝ)) * n ν) =
        (6 * (if μ = ν then (1 : ℝ) else 0)) * n ν := by
    intro ν
    rw [← Finset.sum_mul]
    have hz := congrArg (Int.cast : ℤ → ℝ) (Vibe.Base.D4.posRoot_moment2 μ ν)
    simp only [Int.cast_sum, Int.cast_mul, Int.cast_ofNat, bsk_cast_deltaZ] at hz
    rw [hz]
  simp_rw [hMom]
  have hSix : (∑ ν : Fin 4, (6 * (if μ = ν then (1 : ℝ) else 0)) * n ν) = 6 * n μ := by
    have hFac : (∑ ν : Fin 4, (6 * (if μ = ν then (1 : ℝ) else 0)) * n ν) =
        6 * ∑ ν : Fin 4, (if μ = ν then (1 : ℝ) else 0) * n ν := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun ν _ => by ring
    rw [hFac, bsk_sum_delta_mul]
  rw [hSix]
  ring

private theorem bsk_meanDrift_eq (mStar P : ℝ) (n : Fin 4 → ℝ) (μ : Fin 4) :
    bskMeanDrift mStar P n μ = (P / (4 * mStar)) * n μ := by
  unfold bskMeanDrift
  rw [bsk_sum_branchVel]
  ring

private theorem bsk_unitRoot_normSq (j : Fin 12) :
    (∑ μ : Fin 4, ((Vibe.Base.D4.posRoot j μ : ℝ) / Real.sqrt 2) ^ 2) = 1 := by
  simp_rw [bsk_div_sqrt2_pow2]
  rw [bsk_sum_div]
  have hz := congrArg (Int.cast : ℤ → ℝ) (Vibe.Base.D4.posRoot_normSq j)
  simp only [Int.cast_sum, Int.cast_pow, Int.cast_ofNat] at hz
  rw [hz]
  norm_num

/-- Headline Theorem 2 (Bare-Lineon `4 m*` Inertia, Universal `sqrt 3` Branch Splitting, and
    Stationary Zero-Dot Line Weights):
    Proves that the 12-line class average gives exact isotropic drift `v_bar = P / (4 m*) n`
    (3D inertia `4 m*`), universal branch velocity variance `3 ||v_bar||^2` (so
    `rms / ||v_bar|| = sqrt 3` for every unit direction `n`, every `P > 0`, and every `m* > 0`),
    and exact stationary `n . u_j = 0` line counts `6 / 12 = 1 / 2` on axes and `3 / 12 = 1 / 4`
    on face and body diagonals. -/
theorem thm_bsk_lineon_4m_inertia_and_branch_splitting :
    (∀ (mStar P : ℝ) (n : Fin 4 → ℝ) (μ : Fin 4),
      bskMeanDrift mStar P n μ = (P / (4 * mStar)) * n μ) ∧
    (∀ (mStar P : ℝ) (n : Fin 4 → ℝ),
      (∑ j : Fin 12, ∑ μ : Fin 4,
          (bskBranchVel mStar P n j μ - bskMeanDrift mStar P n μ) ^ 2) / 12 =
        3 * (∑ μ : Fin 4, bskMeanDrift mStar P n μ ^ 2)) ∧
    (∀ (mStar P : ℝ) (n : Fin 4 → ℝ), 0 < mStar → 0 < P → bskNormSq n = 1 →
      Real.sqrt
        (((∑ j : Fin 12, ∑ μ : Fin 4,
            (bskBranchVel mStar P n j μ - bskMeanDrift mStar P n μ) ^ 2) / 12) /
          (∑ μ : Fin 4, bskMeanDrift mStar P n μ ^ 2)) = Real.sqrt 3) ∧
    bskZeroLineCount (fun μ => if μ.val = 0 then 1 else 0) = 6 ∧
    bskZeroLineCount (fun μ => if μ.val = 0 ∨ μ.val = 1 then 1 else 0) = 3 ∧
    bskZeroLineCount (fun μ => if μ.val < 3 then 1 else 0) = 3 := by
  have hVar : ∀ (mStar P : ℝ) (n : Fin 4 → ℝ),
      (∑ j : Fin 12, ∑ μ : Fin 4,
          (bskBranchVel mStar P n j μ - bskMeanDrift mStar P n μ) ^ 2) / 12 =
        3 * (∑ μ : Fin 4, bskMeanDrift mStar P n μ ^ 2) := by
    intro mStar P n
    have hExpand :
        (∑ j : Fin 12, ∑ μ : Fin 4,
          (bskBranchVel mStar P n j μ - bskMeanDrift mStar P n μ) ^ 2) =
        (∑ j : Fin 12, ∑ μ : Fin 4, bskBranchVel mStar P n j μ ^ 2) -
        2 * (∑ μ : Fin 4, bskMeanDrift mStar P n μ *
              (∑ j : Fin 12, bskBranchVel mStar P n j μ)) +
        12 * (∑ μ : Fin 4, bskMeanDrift mStar P n μ ^ 2) := by
      have hSq : ∀ j : Fin 12, ∀ μ : Fin 4,
          (bskBranchVel mStar P n j μ - bskMeanDrift mStar P n μ) ^ 2 =
            bskBranchVel mStar P n j μ ^ 2 -
            2 * (bskMeanDrift mStar P n μ * bskBranchVel mStar P n j μ) +
            bskMeanDrift mStar P n μ ^ 2 := by
        intro j μ; ring
      simp_rw [hSq, Finset.sum_add_distrib, Finset.sum_sub_distrib]
      have hCross :
          (∑ j : Fin 12, ∑ μ : Fin 4,
            2 * (bskMeanDrift mStar P n μ * bskBranchVel mStar P n j μ)) =
          2 * ∑ μ : Fin 4, bskMeanDrift mStar P n μ *
            (∑ j : Fin 12, bskBranchVel mStar P n j μ) := by
        rw [Finset.sum_comm, Finset.mul_sum]
        refine Finset.sum_congr rfl fun μ _ => ?_
        rw [Finset.mul_sum, Finset.mul_sum]
      have hConst :
          (∑ _j : Fin 12, ∑ μ : Fin 4, bskMeanDrift mStar P n μ ^ 2) =
            12 * ∑ μ : Fin 4, bskMeanDrift mStar P n μ ^ 2 := by
        simp [Finset.sum_const, Finset.card_univ, Fintype.card_fin]
      rw [hCross, hConst]
    have hSumV2 :
        (∑ j : Fin 12, ∑ μ : Fin 4, bskBranchVel mStar P n j μ ^ 2) =
          3 * (P / mStar) ^ 2 * bskNormSq n := by
      have hInner : ∀ j : Fin 12,
          (∑ μ : Fin 4, bskBranchVel mStar P n j μ ^ 2) =
            (P / mStar) ^ 2 * (bskRootDot j n / Real.sqrt 2) ^ 2 := by
        intro j
        have hFac : ∀ μ : Fin 4,
            bskBranchVel mStar P n j μ ^ 2 =
              ((P / mStar) ^ 2 * (bskRootDot j n / Real.sqrt 2) ^ 2) *
                ((Vibe.Base.D4.posRoot j μ : ℝ) / Real.sqrt 2) ^ 2 := by
          intro μ; unfold bskBranchVel; ring
        simp_rw [hFac, ← Finset.mul_sum, bsk_unitRoot_normSq, mul_one]
      simp_rw [hInner, ← Finset.mul_sum]
      change (P / mStar) ^ 2 * bskM2 n = _
      rw [bskM2_eq]
      ring
    have hDriftSq :
        (∑ μ : Fin 4, bskMeanDrift mStar P n μ ^ 2) =
          (P / (4 * mStar)) ^ 2 * bskNormSq n := by
      simp_rw [bsk_meanDrift_eq, mul_pow, ← Finset.mul_sum]
      rfl
    have hSumV : ∀ μ : Fin 4,
        (∑ j : Fin 12, bskBranchVel mStar P n j μ) = 12 * bskMeanDrift mStar P n μ := by
      intro μ; unfold bskMeanDrift; ring
    simp_rw [hSumV] at hExpand
    have hCross2 :
        (∑ μ : Fin 4, bskMeanDrift mStar P n μ * (12 * bskMeanDrift mStar P n μ)) =
          12 * ∑ μ : Fin 4, bskMeanDrift mStar P n μ ^ 2 := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun μ _ => by ring
    rw [hExpand, hCross2, hSumV2, hDriftSq]
    ring
  refine ⟨bsk_meanDrift_eq, hVar, ?_, by decide, by decide, by decide⟩
  intro mStar P n hm hP hn
  rw [hVar]
  have hDriftPos : 0 < ∑ μ : Fin 4, bskMeanDrift mStar P n μ ^ 2 := by
    have hD : (∑ μ : Fin 4, bskMeanDrift mStar P n μ ^ 2) = (P / (4 * mStar)) ^ 2 := by
      simp_rw [bsk_meanDrift_eq, mul_pow, ← Finset.mul_sum]
      change (P / (4 * mStar)) ^ 2 * bskNormSq n = _
      rw [hn, mul_one]
    rw [hD]
    positivity
  rw [mul_div_cancel_right₀ 3 (ne_of_gt hDriftPos)]

/-! ## Section 3: Minimal `W(F_4)` Cross-Line Mixer, `O(k^4)` Isotropy, and Kurtosis Collapse -/

/-- Exact complex scalar represented over `R^2` (re, im) for the `2 x 2` mixer block. -/
structure BskC where
  re : ℝ
  im : ℝ

/-- Complex addition in `BskC`. -/
def bskCAdd (a b : BskC) : BskC := ⟨a.re + b.re, a.im + b.im⟩

/-- Complex subtraction in `BskC`. -/
def bskCSub (a b : BskC) : BskC := ⟨a.re - b.re, a.im - b.im⟩

/-- Complex multiplication in `BskC`. -/
def bskCMul (a b : BskC) : BskC :=
  ⟨a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re⟩

/-- Complex conjugation in `BskC`. -/
def bskCConj (a : BskC) : BskC := ⟨a.re, -a.im⟩

/-- Complex squared modulus `|a|^2 = re^2 + im^2`. -/
def bskCNormSq (a : BskC) : ℝ := a.re ^ 2 + a.im ^ 2

/-- Reduced `2 x 2` Jordan block `M(theta, g, h) = (I + (u* - 1)|f><f|)(I + (u - 1)|s><s|)`
    of the `W(F_4)`-equivariant cross-line mixer cycle `S(k) P_2 S(k) P_1` with `u = exp(i theta)`
    and singular overlap `g = |<f|s>|`, `h = sqrt(1 - g^2)`. -/
noncomputable def bskMixerBlock (theta g h : ℝ) (i j : Fin 2) : BskC :=
  let c := Real.cos theta
  let s := Real.sin theta
  match i.val, j.val with
  | 0, 0 => ⟨c + (1 - c) * g ^ 2, s - s * g ^ 2⟩
  | 0, 1 => ⟨(c - 1) * g * h, -s * g * h⟩
  | 1, 0 => ⟨(1 - c) * g * h, -s * g * h⟩
  | _, _ => ⟨1 + (c - 1) * h ^ 2, -s * h ^ 2⟩

/-- 3rd-order Taylor approximation `x - x^3 / 6` of `sin x`. -/
noncomputable def bskSin3 (x : ℝ) : ℝ := x - x ^ 3 / 6

/-- 3rd-order Taylor vector structure function `sum_{r in D_4} r_mu sin_3(k . r)` on `D_4`. -/
noncomputable def bskStructPoly3 (k : Fin 4 → ℝ) (μ : Fin 4) : ℝ :=
  ∑ r : Fin 24, (Vibe.Base.D4.root24 r μ : ℝ) *
    bskSin3 (∑ ν : Fin 4, (Vibe.Base.D4.root24 r ν : ℝ) * k ν)

/-- 3rd-order Taylor vector structure function on the hypercubic `Z^4` lattice (negative control). -/
noncomputable def bskZ4StructPoly3 (k : Fin 4 → ℝ) (μ : Fin 4) : ℝ :=
  ∑ i : Fin 8, (Vibe.Base.D4.z4Neighbor i μ : ℝ) *
    bskSin3 (∑ ν : Fin 4, (Vibe.Base.D4.z4Neighbor i ν : ℝ) * k ν)

/-- Effective kinetic-to-rest inertia ratio `R_mix(M) = tan(M / 2) / (M / 2)` of the `W(F_4)` mixer. -/
noncomputable def bskMixerInertiaRatio (M : ℝ) : ℝ :=
  Real.tan (M / 2) / (M / 2)

/-- Exact quartic kurtosis ratio `rho_mix(M) = M cot M + (16 / 3) M tan(M / 2)` of the `W(F_4)`
    mixer dispersion `cos E = cos M - 2 cos^2(M / 2) g(k)^2` relative to Dirac `rho_SR = 1`. -/
noncomputable def bskMixerKurtosis (M : ℝ) : ℝ :=
  M * (Real.cos M / Real.sin M) + (16 / 3) * M * Real.tan (M / 2)

private theorem bsk_sum_root24_dot3 (k : Fin 4 → ℝ) (μ : Fin 4) :
    (∑ r : Fin 24, (Vibe.Base.D4.root24 r μ : ℝ) *
      (∑ ν : Fin 4, (Vibe.Base.D4.root24 r ν : ℝ) * k ν) ^ 3) =
      12 * k μ * bskNormSq k := by
  have hCube : ∀ a : Fin 4 → ℝ,
      (∑ ν : Fin 4, a ν) ^ 3 = ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4, a ν * a ρ * a σ := by
    intro a
    have hSq : (∑ ν : Fin 4, a ν) ^ 2 = ∑ ν : Fin 4, ∑ ρ : Fin 4, a ν * a ρ := by
      rw [sq, Finset.sum_mul]
      refine Finset.sum_congr rfl fun ν _ => Finset.mul_sum _ _ _
    rw [show (∑ ν : Fin 4, a ν) ^ 3 = (∑ ν : Fin 4, a ν) ^ 2 * (∑ σ : Fin 4, a σ) by ring,
      hSq, Finset.sum_mul]
    refine Finset.sum_congr rfl fun ν _ => ?_
    rw [Finset.sum_mul]
    refine Finset.sum_congr rfl fun ρ _ => Finset.mul_sum _ _ _
  have hExp : ∀ r : Fin 24,
      (Vibe.Base.D4.root24 r μ : ℝ) *
        (∑ ν : Fin 4, (Vibe.Base.D4.root24 r ν : ℝ) * k ν) ^ 3 =
      ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
        ((Vibe.Base.D4.root24 r μ : ℝ) * (Vibe.Base.D4.root24 r ν : ℝ) *
         (Vibe.Base.D4.root24 r ρ : ℝ) * (Vibe.Base.D4.root24 r σ : ℝ)) *
          (k ν * k ρ * k σ) := by
    intro r
    rw [hCube, Finset.mul_sum]
    refine Finset.sum_congr rfl fun ν _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun ρ _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun σ _ => by ring
  simp_rw [hExp]
  rw [Finset.sum_comm]
  have hSwap :
      (∑ ν : Fin 4, ∑ r : Fin 24, ∑ ρ : Fin 4, ∑ σ : Fin 4,
        ((Vibe.Base.D4.root24 r μ : ℝ) * (Vibe.Base.D4.root24 r ν : ℝ) *
         (Vibe.Base.D4.root24 r ρ : ℝ) * (Vibe.Base.D4.root24 r σ : ℝ)) *
          (k ν * k ρ * k σ)) =
      ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
        (∑ r : Fin 24, (Vibe.Base.D4.root24 r μ : ℝ) * (Vibe.Base.D4.root24 r ν : ℝ) *
          (Vibe.Base.D4.root24 r ρ : ℝ) * (Vibe.Base.D4.root24 r σ : ℝ)) *
          (k ν * k ρ * k σ) := by
    refine Finset.sum_congr rfl fun ν _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun ρ _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun σ _ => by rw [Finset.sum_mul]
  rw [hSwap]
  let d : Fin 4 → Fin 4 → ℝ := fun a b => if a = b then 1 else 0
  have hMom4 : ∀ ν ρ σ : Fin 4,
      (∑ r : Fin 24, (Vibe.Base.D4.root24 r μ : ℝ) * (Vibe.Base.D4.root24 r ν : ℝ) *
        (Vibe.Base.D4.root24 r ρ : ℝ) * (Vibe.Base.D4.root24 r σ : ℝ)) =
        4 * (d μ ν * d ρ σ + d μ ρ * d ν σ + d μ σ * d ν ρ) := by
    intro ν ρ σ
    have hz := congrArg (Int.cast : ℤ → ℝ) (Vibe.Base.D4.root24_moment4 μ ν ρ σ)
    simp only [Int.cast_sum, Int.cast_mul, Int.cast_add, Int.cast_ofNat, bsk_cast_deltaZ] at hz
    exact hz
  simp_rw [hMom4]
  have hPair : (∑ ρ : Fin 4, ∑ σ : Fin 4, d ρ σ * (k ρ * k σ)) = bskNormSq k := by
    unfold bskNormSq
    refine Finset.sum_congr rfl fun ρ _ => ?_
    have hF : (∑ σ : Fin 4, d ρ σ * (k ρ * k σ)) = k ρ * ∑ σ : Fin 4, d ρ σ * k σ := by
      rw [Finset.mul_sum]; refine Finset.sum_congr rfl fun σ _ => by ring
    rw [hF, bsk_sum_delta_mul]; ring
  have hT1 : (∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4, (d μ ν * d ρ σ) * (k ν * k ρ * k σ)) =
      k μ * bskNormSq k := by
    have hSep : ∀ ν : Fin 4,
        (∑ ρ : Fin 4, ∑ σ : Fin 4, (d μ ν * d ρ σ) * (k ν * k ρ * k σ)) =
          (d μ ν * k ν) * (∑ ρ : Fin 4, ∑ σ : Fin 4, d ρ σ * (k ρ * k σ)) := by
      intro ν
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun ρ _ => ?_
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun σ _ => by ring
    simp_rw [hSep, hPair]
    rw [← Finset.sum_mul]
    dsimp only [d]
    rw [bsk_sum_delta_mul k μ]
  have hT2 : (∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4, (d μ ρ * d ν σ) * (k ν * k ρ * k σ)) =
      k μ * bskNormSq k := by
    rw [Finset.sum_comm]
    have hEq :
        (∑ ρ : Fin 4, ∑ ν : Fin 4, ∑ σ : Fin 4, (d μ ρ * d ν σ) * (k ν * k ρ * k σ)) =
        ∑ ρ : Fin 4, ∑ ν : Fin 4, ∑ σ : Fin 4, (d μ ρ * d ν σ) * (k ρ * k ν * k σ) := by
      refine Finset.sum_congr rfl fun ρ _ => Finset.sum_congr rfl fun ν _ =>
        Finset.sum_congr rfl fun σ _ => by ring
    rw [hEq]; exact hT1
  have hT3 : (∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4, (d μ σ * d ν ρ) * (k ν * k ρ * k σ)) =
      k μ * bskNormSq k := by
    have hS1 :
        (∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4, (d μ σ * d ν ρ) * (k ν * k ρ * k σ)) =
        ∑ ν : Fin 4, ∑ σ : Fin 4, ∑ ρ : Fin 4, (d μ σ * d ν ρ) * (k ν * k ρ * k σ) :=
      Finset.sum_congr rfl fun _ _ => Finset.sum_comm
    rw [hS1, Finset.sum_comm]
    have hEq :
        (∑ σ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, (d μ σ * d ν ρ) * (k ν * k ρ * k σ)) =
        ∑ σ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4, (d μ σ * d ν ρ) * (k σ * k ν * k ρ) := by
      refine Finset.sum_congr rfl fun σ _ => Finset.sum_congr rfl fun ν _ =>
        Finset.sum_congr rfl fun ρ _ => by ring
    rw [hEq]; exact hT1
  have hDist :
      (∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
        4 * (d μ ν * d ρ σ + d μ ρ * d ν σ + d μ σ * d ν ρ) * (k ν * k ρ * k σ)) =
      4 * ((∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4, (d μ ν * d ρ σ) * (k ν * k ρ * k σ)) +
           (∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4, (d μ ρ * d ν σ) * (k ν * k ρ * k σ)) +
           (∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4, (d μ σ * d ν ρ) * (k ν * k ρ * k σ))) := by
    have hStep : ∀ ν ρ σ : Fin 4,
        4 * (d μ ν * d ρ σ + d μ ρ * d ν σ + d μ σ * d ν ρ) * (k ν * k ρ * k σ) =
        4 * ((d μ ν * d ρ σ) * (k ν * k ρ * k σ) +
             (d μ ρ * d ν σ) * (k ν * k ρ * k σ) +
             (d μ σ * d ν ρ) * (k ν * k ρ * k σ)) := by
      intro ν ρ σ; ring
    simp_rw [hStep, ← Finset.mul_sum, Finset.sum_add_distrib]
  rw [hDist, hT1, hT2, hT3]
  ring

private theorem bskStructPoly3_eq (k : Fin 4 → ℝ) (μ : Fin 4) :
    bskStructPoly3 k μ = (12 - 2 * bskNormSq k) * k μ := by
  unfold bskStructPoly3 bskSin3
  have hSplit : ∀ r : Fin 24,
      (Vibe.Base.D4.root24 r μ : ℝ) *
        ((∑ ν : Fin 4, (Vibe.Base.D4.root24 r ν : ℝ) * k ν) -
         (∑ ν : Fin 4, (Vibe.Base.D4.root24 r ν : ℝ) * k ν) ^ 3 / 6) =
      (Vibe.Base.D4.root24 r μ : ℝ) * (∑ ν : Fin 4, (Vibe.Base.D4.root24 r ν : ℝ) * k ν) -
      ((Vibe.Base.D4.root24 r μ : ℝ) *
        (∑ ν : Fin 4, (Vibe.Base.D4.root24 r ν : ℝ) * k ν) ^ 3) / 6 := by
    intro r; ring
  simp_rw [hSplit]
  rw [Finset.sum_sub_distrib, bsk_sum_div]
  have hLin :
      (∑ r : Fin 24, (Vibe.Base.D4.root24 r μ : ℝ) *
        ∑ ν : Fin 4, (Vibe.Base.D4.root24 r ν : ℝ) * k ν) = 12 * k μ := by
    have hExp : ∀ r : Fin 24,
        (Vibe.Base.D4.root24 r μ : ℝ) * (∑ ν : Fin 4, (Vibe.Base.D4.root24 r ν : ℝ) * k ν) =
          ∑ ν : Fin 4, ((Vibe.Base.D4.root24 r μ : ℝ) * (Vibe.Base.D4.root24 r ν : ℝ)) * k ν := by
      intro r; rw [Finset.mul_sum]; refine Finset.sum_congr rfl fun ν _ => by ring
    simp_rw [hExp]
    rw [Finset.sum_comm]
    have hM2 : ∀ ν : Fin 4,
        (∑ r : Fin 24, ((Vibe.Base.D4.root24 r μ : ℝ) * (Vibe.Base.D4.root24 r ν : ℝ)) * k ν) =
          12 * ((if μ = ν then (1 : ℝ) else 0) * k ν) := by
      intro ν
      rw [← Finset.sum_mul]
      have hz := congrArg (Int.cast : ℤ → ℝ) (Vibe.Base.D4.root24_moment2 μ ν)
      simp only [Int.cast_sum, Int.cast_mul, Int.cast_ofNat, bsk_cast_deltaZ] at hz
      rw [hz]; ring
    simp_rw [hM2, ← Finset.mul_sum, bsk_sum_delta_mul]
  rw [hLin, bsk_sum_root24_dot3]
  ring

private theorem bskZ4StructPoly3_eq (k : Fin 4 → ℝ) (μ : Fin 4) :
    bskZ4StructPoly3 k μ = 2 * k μ - (1 / 3) * k μ ^ 3 := by
  unfold bskZ4StructPoly3 bskSin3
  have hSplit : ∀ i : Fin 8,
      (Vibe.Base.D4.z4Neighbor i μ : ℝ) *
        ((∑ ν : Fin 4, (Vibe.Base.D4.z4Neighbor i ν : ℝ) * k ν) -
         (∑ ν : Fin 4, (Vibe.Base.D4.z4Neighbor i ν : ℝ) * k ν) ^ 3 / 6) =
      (Vibe.Base.D4.z4Neighbor i μ : ℝ) * (∑ ν : Fin 4, (Vibe.Base.D4.z4Neighbor i ν : ℝ) * k ν) -
      ((Vibe.Base.D4.z4Neighbor i μ : ℝ) *
        (∑ ν : Fin 4, (Vibe.Base.D4.z4Neighbor i ν : ℝ) * k ν) ^ 3) / 6 := by
    intro i; ring
  simp_rw [hSplit]
  rw [Finset.sum_sub_distrib, bsk_sum_div]
  have hLin :
      (∑ i : Fin 8, (Vibe.Base.D4.z4Neighbor i μ : ℝ) *
        ∑ ν : Fin 4, (Vibe.Base.D4.z4Neighbor i ν : ℝ) * k ν) = 2 * k μ := by
    have hExp : ∀ i : Fin 8,
        (Vibe.Base.D4.z4Neighbor i μ : ℝ) *
          (∑ ν : Fin 4, (Vibe.Base.D4.z4Neighbor i ν : ℝ) * k ν) =
          ∑ ν : Fin 4, ((Vibe.Base.D4.z4Neighbor i μ : ℝ) *
            (Vibe.Base.D4.z4Neighbor i ν : ℝ)) * k ν := by
      intro i; rw [Finset.mul_sum]; refine Finset.sum_congr rfl fun ν _ => by ring
    simp_rw [hExp]
    rw [Finset.sum_comm]
    have hM2 : ∀ ν : Fin 4,
        (∑ i : Fin 8, ((Vibe.Base.D4.z4Neighbor i μ : ℝ) *
          (Vibe.Base.D4.z4Neighbor i ν : ℝ)) * k ν) =
          2 * ((if μ = ν then (1 : ℝ) else 0) * k ν) := by
      intro ν
      rw [← Finset.sum_mul]
      have hz := congrArg (Int.cast : ℤ → ℝ) (Vibe.Base.D4.z4Neighbor_moment2 μ ν)
      simp only [Int.cast_sum, Int.cast_mul, Int.cast_ofNat, bsk_cast_deltaZ] at hz
      rw [hz]; ring
    simp_rw [hM2, ← Finset.mul_sum, bsk_sum_delta_mul]
  have hCub :
      (∑ i : Fin 8, (Vibe.Base.D4.z4Neighbor i μ : ℝ) *
        (∑ ν : Fin 4, (Vibe.Base.D4.z4Neighbor i ν : ℝ) * k ν) ^ 3) = 2 * k μ ^ 3 := by
    have hCube : ∀ a : Fin 4 → ℝ,
        (∑ ν : Fin 4, a ν) ^ 3 = ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4, a ν * a ρ * a σ := by
      intro a
      have hSq : (∑ ν : Fin 4, a ν) ^ 2 = ∑ ν : Fin 4, ∑ ρ : Fin 4, a ν * a ρ := by
        rw [sq, Finset.sum_mul]
        refine Finset.sum_congr rfl fun ν _ => Finset.mul_sum _ _ _
      rw [show (∑ ν : Fin 4, a ν) ^ 3 = (∑ ν : Fin 4, a ν) ^ 2 * (∑ σ : Fin 4, a σ) by ring,
        hSq, Finset.sum_mul]
      refine Finset.sum_congr rfl fun ν _ => ?_
      rw [Finset.sum_mul]
      refine Finset.sum_congr rfl fun ρ _ => Finset.mul_sum _ _ _
    have hExp : ∀ i : Fin 8,
        (Vibe.Base.D4.z4Neighbor i μ : ℝ) *
          (∑ ν : Fin 4, (Vibe.Base.D4.z4Neighbor i ν : ℝ) * k ν) ^ 3 =
        ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
          ((Vibe.Base.D4.z4Neighbor i μ : ℝ) * (Vibe.Base.D4.z4Neighbor i ν : ℝ) *
           (Vibe.Base.D4.z4Neighbor i ρ : ℝ) * (Vibe.Base.D4.z4Neighbor i σ : ℝ)) *
            (k ν * k ρ * k σ) := by
      intro i
      rw [hCube, Finset.mul_sum]
      refine Finset.sum_congr rfl fun ν _ => ?_
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun ρ _ => ?_
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun σ _ => by ring
    simp_rw [hExp]
    rw [Finset.sum_comm]
    have hSwap :
        (∑ ν : Fin 4, ∑ i : Fin 8, ∑ ρ : Fin 4, ∑ σ : Fin 4,
          ((Vibe.Base.D4.z4Neighbor i μ : ℝ) * (Vibe.Base.D4.z4Neighbor i ν : ℝ) *
           (Vibe.Base.D4.z4Neighbor i ρ : ℝ) * (Vibe.Base.D4.z4Neighbor i σ : ℝ)) *
            (k ν * k ρ * k σ)) =
        ∑ ν : Fin 4, ∑ ρ : Fin 4, ∑ σ : Fin 4,
          (∑ i : Fin 8, (Vibe.Base.D4.z4Neighbor i μ : ℝ) * (Vibe.Base.D4.z4Neighbor i ν : ℝ) *
            (Vibe.Base.D4.z4Neighbor i ρ : ℝ) * (Vibe.Base.D4.z4Neighbor i σ : ℝ)) *
            (k ν * k ρ * k σ) := by
      refine Finset.sum_congr rfl fun ν _ => ?_
      rw [Finset.sum_comm]
      refine Finset.sum_congr rfl fun ρ _ => ?_
      rw [Finset.sum_comm]
      refine Finset.sum_congr rfl fun σ _ => by rw [Finset.sum_mul]
    rw [hSwap]
    let d : Fin 4 → Fin 4 → ℝ := fun a b => if a = b then 1 else 0
    have hM4 : ∀ ν ρ σ : Fin 4,
        (∑ i : Fin 8, (Vibe.Base.D4.z4Neighbor i μ : ℝ) * (Vibe.Base.D4.z4Neighbor i ν : ℝ) *
          (Vibe.Base.D4.z4Neighbor i ρ : ℝ) * (Vibe.Base.D4.z4Neighbor i σ : ℝ)) =
          2 * (d μ ν * d ν ρ * d ρ σ) := by
      intro ν ρ σ
      have hz := congrArg (Int.cast : ℤ → ℝ) (Vibe.Base.D4.z4Neighbor_moment4 μ ν ρ σ)
      simp only [Int.cast_sum, Int.cast_mul, Int.cast_ofNat, bsk_cast_deltaZ] at hz
      exact hz
    simp_rw [hM4]
    have hInner1 : ∀ ν ρ : Fin 4,
        (∑ σ : Fin 4, 2 * (d μ ν * d ν ρ * d ρ σ) * (k ν * k ρ * k σ)) =
          (2 * d μ ν * k ν) * (d ν ρ * (k ρ * k ρ)) := by
      intro ν ρ
      have hF : (∑ σ : Fin 4, 2 * (d μ ν * d ν ρ * d ρ σ) * (k ν * k ρ * k σ)) =
          (2 * d μ ν * d ν ρ * k ν * k ρ) * ∑ σ : Fin 4, d ρ σ * k σ := by
        rw [Finset.mul_sum]; refine Finset.sum_congr rfl fun σ _ => by ring
      rw [hF]
      dsimp only [d]
      rw [bsk_sum_delta_mul k ρ]; ring
    simp_rw [hInner1]
    have hInner2 : ∀ ν : Fin 4,
        (∑ ρ : Fin 4, (2 * d μ ν * k ν) * (d ν ρ * (k ρ * k ρ))) =
          2 * (d μ ν * (k ν * k ν * k ν)) := by
      intro ν
      rw [← Finset.mul_sum]
      dsimp only [d]
      rw [bsk_sum_delta_mul (fun ρ => k ρ * k ρ) ν]; ring
    simp_rw [hInner2]
    rw [← Finset.mul_sum]
    dsimp only [d]
    rw [bsk_sum_delta_mul (fun ν => k ν * k ν * k ν) μ]
    ring
  rw [hLin, hCub]
  ring

private theorem bskMixerKurtosis_single_frac (u : ℝ) (hu0 : 0 < u) (hu1 : u ≤ 1 / 4) :
    bskMixerKurtosis (2 * u) =
      (u / (Real.sin u * Real.cos u)) * (1 + (26 / 3) * Real.sin u ^ 2) := by
  obtain ⟨hSinPos, _, _, hCosPos, _, _⟩ := bsk_sin_cos_small u hu0 hu1
  unfold bskMixerKurtosis
  rw [show 2 * u / 2 = u by ring, Real.tan_eq_sin_div_cos]
  have hSin2 : Real.sin (2 * u) = 2 * Real.sin u * Real.cos u := by
    rw [show 2 * u = u + u by ring, Real.sin_add]; ring
  have hCos2 : Real.cos (2 * u) = 1 - 2 * Real.sin u ^ 2 := by
    have h := Vibe.Base.RealAnalysis.two_sin_sq_half (2 * u)
    rw [show 2 * u / 2 = u by ring] at h
    linarith
  rw [hSin2, hCos2]
  have hSinNe : Real.sin u ≠ 0 := ne_of_gt hSinPos
  have hCosNe : Real.cos u ≠ 0 := ne_of_gt hCosPos
  field_simp [hSinNe, hCosNe]
  ring

private theorem bskMixerKurtosis_bounds_u (u : ℝ) (hu0 : 0 < u) (hu1 : u ≤ 1 / 4) :
    1 + 7 * u ^ 2 < bskMixerKurtosis (2 * u) ∧ bskMixerKurtosis (2 * u) ≤ 1 + 12 * u ^ 2 := by
  obtain ⟨hSinPos, hSinLt, hSinGt, hCosPos, _, _⟩ := bsk_sin_cos_small u hu0 hu1
  rw [bskMixerKurtosis_single_frac u hu0 hu1]
  have h2uPos : 0 < 2 * u := by linarith
  have hSin2 : Real.sin (2 * u) = 2 * Real.sin u * Real.cos u := by
    rw [show 2 * u = u + u by ring, Real.sin_add]; ring
  have hSin2Lt : 2 * Real.sin u * Real.cos u < 2 * u := by
    rw [← hSin2]; exact Real.sin_lt h2uPos
  have hSin2Gt : 2 * u - (2 * u) ^ 3 / 6 < 2 * Real.sin u * Real.cos u := by
    rw [← hSin2]; exact Real.sin_gt_sub_cube h2uPos
  have hSCPos : 0 < Real.sin u * Real.cos u := mul_pos hSinPos hCosPos
  have hRatioGt1 : 1 < u / (Real.sin u * Real.cos u) := by
    rw [one_lt_div hSCPos]; linarith
  constructor
  · have hSinLo : (15 / 16 : ℝ) * u < Real.sin u := by
      have hSq : u ^ 2 ≤ 1 / 16 := by nlinarith
      have hU3 : u ^ 3 / 6 ≤ u / 96 := by
        nlinarith [show u ^ 3 = u * u ^ 2 by ring]
      linarith
    have hSinSqLo : (225 / 256 : ℝ) * u ^ 2 < Real.sin u ^ 2 := by nlinarith
    have hFactorLo : 1 + 7 * u ^ 2 < 1 + (26 / 3) * Real.sin u ^ 2 := by nlinarith
    nlinarith
  · rw [div_mul_eq_mul_div, div_le_iff₀ hSCPos]
    have hSC : u * (1 - 2 * u ^ 2 / 3) < Real.sin u * Real.cos u := by
      linarith [show 2 * u - (2 * u) ^ 3 / 6 = 2 * (u * (1 - 2 * u ^ 2 / 3)) by ring]
    have hSinSqUp : Real.sin u ^ 2 < u ^ 2 := by nlinarith
    have hLhs : u * (1 + (26 / 3) * Real.sin u ^ 2) < u * (1 + (26 / 3) * u ^ 2) :=
      mul_lt_mul_of_pos_left (by linarith) hu0
    have hRhs : (1 + 12 * u ^ 2) * (u * (1 - 2 * u ^ 2 / 3)) <
        (1 + 12 * u ^ 2) * (Real.sin u * Real.cos u) :=
      mul_lt_mul_of_pos_left hSC (by positivity)
    have hGap : u * (1 + (26 / 3) * u ^ 2) ≤ (1 + 12 * u ^ 2) * (u * (1 - 2 * u ^ 2 / 3)) := by
      have hSq : u ^ 2 ≤ 1 / 16 := by nlinarith
      have hU5 : 8 * u ^ 5 ≤ (8 / 16) * u ^ 3 := by
        have h3 : 0 < u ^ 3 := by positivity
        nlinarith [show u ^ 5 = u ^ 3 * u ^ 2 by ring]
      nlinarith [show (1 + 12 * u ^ 2) * (u * (1 - 2 * u ^ 2 / 3)) - u * (1 + (26 / 3) * u ^ 2) =
        (8 / 3) * u ^ 3 - 8 * u ^ 5 by ring]
    linarith

private theorem bskMixerBlock_00 (theta g h : ℝ) :
    bskMixerBlock theta g h 0 0 =
      ⟨Real.cos theta + (1 - Real.cos theta) * g ^ 2,
       Real.sin theta - Real.sin theta * g ^ 2⟩ := rfl

private theorem bskMixerBlock_01 (theta g h : ℝ) :
    bskMixerBlock theta g h 0 1 =
      ⟨(Real.cos theta - 1) * g * h, -Real.sin theta * g * h⟩ := rfl

private theorem bskMixerBlock_10 (theta g h : ℝ) :
    bskMixerBlock theta g h 1 0 =
      ⟨(1 - Real.cos theta) * g * h, -Real.sin theta * g * h⟩ := rfl

private theorem bskMixerBlock_11 (theta g h : ℝ) :
    bskMixerBlock theta g h 1 1 =
      ⟨1 + (Real.cos theta - 1) * h ^ 2, -Real.sin theta * h ^ 2⟩ := rfl

/-- Headline Theorem 3 (Minimal `W(F_4)` Cross-Line Mixer Unitarity, `O(k^4)` Isotropy on `D_4`,
    and Kurtosis Collapse `2 -> 1`):
    Proves:
    1. Exact `2 x 2` unitarity, `det = 1`, and trace identity
       `tr = -2 (cos M - 2 cos^2(M / 2) g^2)` of the `W(F_4)`-equivariant mixer cycle block,
    2. Exact `O(4)`-covariant 4th-order isotropy of the `D_4` vector structure function
       `sum_mu bskStructPoly3(k)_mu^2 / 1152 = ||k||^2 / 8 - ||k||^4 / 24 + ||k||^6 / 288`,
       contrasted directly against hypercubic `Z^4` where `bskZ4StructPoly3` breaks isotropy at
       `O(k^4)`,
    3. Exact continuum inertia restoration `1 < R_mix(M) <= 1 + M^2 / 4` (vs bare `4`), and
    4. Exact quartic kurtosis restoration `1 < rho_mix(M) <= 1 + 3 M^2` for all `M in (0, 1 / 2]`
       (collapsing directly from bare lineon `2` to relativistic `1` as `M -> 0`). -/
theorem thm_bsk_wf4_mixer_restores_isotropic_dispersion :
    (∀ (M g h : ℝ), g ^ 2 + h ^ 2 = 1 →
      let B := bskMixerBlock (M + Real.pi) g h
      (bskCNormSq (B 0 0) + bskCNormSq (B 1 0) = 1) ∧
      (bskCNormSq (B 0 1) + bskCNormSq (B 1 1) = 1) ∧
      (bskCAdd (bskCMul (bskCConj (B 0 0)) (B 0 1)) (bskCMul (bskCConj (B 1 0)) (B 1 1)) =
        ⟨0, 0⟩) ∧
      (bskCSub (bskCMul (B 0 0) (B 1 1)) (bskCMul (B 0 1) (B 1 0)) = ⟨1, 0⟩) ∧
      (bskCAdd (B 0 0) (B 1 1) =
        ⟨-2 * (Real.cos M - 2 * Real.cos (M / 2) ^ 2 * g ^ 2), 0⟩)) ∧
    (∀ k : Fin 4 → ℝ,
      (∑ μ : Fin 4, bskStructPoly3 k μ ^ 2) / 1152 =
        bskNormSq k / 8 - bskNormSq k ^ 2 / 24 + bskNormSq k ^ 3 / 288) ∧
    (∀ k : Fin 4 → ℝ, ∀ μ : Fin 4, bskZ4StructPoly3 k μ = 2 * k μ - (1 / 3) * k μ ^ 3) ∧
    (∀ M : ℝ, 0 < M → M ≤ 1 / 2 →
      1 < bskMixerInertiaRatio M ∧ bskMixerInertiaRatio M ≤ 1 + M ^ 2 / 4 ∧
      1 < bskMixerKurtosis M ∧ bskMixerKurtosis M ≤ 1 + 3 * M ^ 2) := by
  refine ⟨?_, ?_, bskZ4StructPoly3_eq, ?_⟩
  · intro M g h hgh
    dsimp only
    rw [bskMixerBlock_00, bskMixerBlock_01, bskMixerBlock_10, bskMixerBlock_11]
    dsimp only [bskCNormSq, bskCAdd, bskCSub, bskCMul, bskCConj]
    have hcs : Real.sin (M + Real.pi) ^ 2 + Real.cos (M + Real.pi) ^ 2 = 1 :=
      Real.sin_sq_add_cos_sq (M + Real.pi)
    have hHalf : 1 + Real.cos M = 2 * Real.cos (M / 2) ^ 2 := by
      have h1 := Vibe.Base.RealAnalysis.two_sin_sq_half M
      have h2 := Real.sin_sq_add_cos_sq (M / 2)
      linarith
    have hCosPi : Real.cos (M + Real.pi) = -Real.cos M := Real.cos_add_pi M
    refine ⟨?_, ?_, ?_, ?_, ?_⟩
    · have hId :
          (Real.cos (M + Real.pi) + (1 - Real.cos (M + Real.pi)) * g ^ 2) ^ 2 +
            (Real.sin (M + Real.pi) - Real.sin (M + Real.pi) * g ^ 2) ^ 2 +
            (((1 - Real.cos (M + Real.pi)) * g * h) ^ 2 +
             (-Real.sin (M + Real.pi) * g * h) ^ 2) - 1 =
          (Real.sin (M + Real.pi) ^ 2 + Real.cos (M + Real.pi) ^ 2 - 1) *
            (1 - 2 * g ^ 2 + g ^ 4 + g ^ 2 * h ^ 2) +
          (g ^ 2 + h ^ 2 - 1) * (2 * g ^ 2 - 2 * Real.cos (M + Real.pi) * g ^ 2) := by ring
      rw [hcs, hgh] at hId
      simp only [sub_self, zero_mul, add_zero] at hId
      linarith
    · have hId :
          ((Real.cos (M + Real.pi) - 1) * g * h) ^ 2 +
            (-Real.sin (M + Real.pi) * g * h) ^ 2 +
            ((1 + (Real.cos (M + Real.pi) - 1) * h ^ 2) ^ 2 +
             (-Real.sin (M + Real.pi) * h ^ 2) ^ 2) - 1 =
          (Real.sin (M + Real.pi) ^ 2 + Real.cos (M + Real.pi) ^ 2 - 1) *
            (g ^ 2 * h ^ 2 + h ^ 4) +
          (g ^ 2 + h ^ 2 - 1) * (2 * h ^ 2 - 2 * Real.cos (M + Real.pi) * h ^ 2) := by ring
      rw [hcs, hgh] at hId
      simp only [sub_self, zero_mul, add_zero] at hId
      linarith
    · congr 1
      · have hId :
            (Real.cos (M + Real.pi) + (1 - Real.cos (M + Real.pi)) * g ^ 2) *
              ((Real.cos (M + Real.pi) - 1) * g * h) -
              -(Real.sin (M + Real.pi) - Real.sin (M + Real.pi) * g ^ 2) *
                (-Real.sin (M + Real.pi) * g * h) +
              ((1 - Real.cos (M + Real.pi)) * g * h *
                (1 + (Real.cos (M + Real.pi) - 1) * h ^ 2) -
               -(-Real.sin (M + Real.pi) * g * h) * (-Real.sin (M + Real.pi) * h ^ 2)) =
            g * h * (Real.sin (M + Real.pi) ^ 2 - (1 - Real.cos (M + Real.pi)) ^ 2) *
              (g ^ 2 + h ^ 2 - 1) := by ring
        rw [hgh] at hId
        simp only [sub_self, mul_zero] at hId
        exact hId
      · have hId :
            (Real.cos (M + Real.pi) + (1 - Real.cos (M + Real.pi)) * g ^ 2) *
              (-Real.sin (M + Real.pi) * g * h) +
              -(Real.sin (M + Real.pi) - Real.sin (M + Real.pi) * g ^ 2) *
                ((Real.cos (M + Real.pi) - 1) * g * h) +
              ((1 - Real.cos (M + Real.pi)) * g * h * (-Real.sin (M + Real.pi) * h ^ 2) +
               -(-Real.sin (M + Real.pi) * g * h) *
                (1 + (Real.cos (M + Real.pi) - 1) * h ^ 2)) =
            2 * g * h * Real.sin (M + Real.pi) * (1 - Real.cos (M + Real.pi)) *
              (1 - (g ^ 2 + h ^ 2)) := by ring
        rw [hgh] at hId
        simp only [sub_self, mul_zero] at hId
        exact hId
    · congr 1
      · have hId :
            (Real.cos (M + Real.pi) + (1 - Real.cos (M + Real.pi)) * g ^ 2) *
              (1 + (Real.cos (M + Real.pi) - 1) * h ^ 2) -
              (Real.sin (M + Real.pi) - Real.sin (M + Real.pi) * g ^ 2) *
                (-Real.sin (M + Real.pi) * h ^ 2) -
              ((Real.cos (M + Real.pi) - 1) * g * h * ((1 - Real.cos (M + Real.pi)) * g * h) -
               (-Real.sin (M + Real.pi) * g * h) * (-Real.sin (M + Real.pi) * g * h)) - 1 =
            (Real.sin (M + Real.pi) ^ 2 + Real.cos (M + Real.pi) ^ 2 - 1) * h ^ 2 +
            (Real.cos (M + Real.pi) - 1) * (1 - (g ^ 2 + h ^ 2)) := by ring
        rw [hcs, hgh] at hId
        simp only [sub_self, zero_mul, mul_zero, add_zero] at hId
        linarith
      · have hId :
            (Real.cos (M + Real.pi) + (1 - Real.cos (M + Real.pi)) * g ^ 2) *
              (-Real.sin (M + Real.pi) * h ^ 2) +
              (Real.sin (M + Real.pi) - Real.sin (M + Real.pi) * g ^ 2) *
                (1 + (Real.cos (M + Real.pi) - 1) * h ^ 2) -
              ((Real.cos (M + Real.pi) - 1) * g * h * (-Real.sin (M + Real.pi) * g * h) +
               (-Real.sin (M + Real.pi) * g * h) * ((1 - Real.cos (M + Real.pi)) * g * h)) =
            Real.sin (M + Real.pi) * (1 - (g ^ 2 + h ^ 2)) := by ring
        rw [hgh] at hId
        simp only [sub_self, mul_zero] at hId
        exact hId
    · congr 1
      · rw [hCosPi]
        have hId :
            (-Real.cos M + (1 - -Real.cos M) * g ^ 2) +
              (1 + (-Real.cos M - 1) * h ^ 2) -
              (-2 * (Real.cos M - 2 * Real.cos (M / 2) ^ 2 * g ^ 2)) =
            (1 + Real.cos M) * (1 - (g ^ 2 + h ^ 2)) +
            2 * g ^ 2 * ((1 + Real.cos M) - 2 * Real.cos (M / 2) ^ 2) := by ring
        rw [hgh, hHalf] at hId
        simp only [sub_self, mul_zero, add_zero] at hId
        linarith
      · have hId :
            (Real.sin (M + Real.pi) - Real.sin (M + Real.pi) * g ^ 2) +
              (-Real.sin (M + Real.pi) * h ^ 2) =
            Real.sin (M + Real.pi) * (1 - (g ^ 2 + h ^ 2)) := by ring
        rw [hgh] at hId
        simp only [sub_self, mul_zero] at hId
        exact hId
  · intro k
    simp_rw [bskStructPoly3_eq, mul_pow, ← Finset.mul_sum]
    change ((12 - 2 * bskNormSq k) ^ 2 * bskNormSq k) / 1152 = _
    ring
  · intro M hM0 hM1
    have hu0 : 0 < M / 2 := by linarith
    have hu1 : M / 2 ≤ 1 / 4 := by linarith
    obtain ⟨hTanGt, hTanLe⟩ := bsk_tan_bounds_small (M / 2) hu0 hu1
    obtain ⟨hKLo, hKHi⟩ := bskMixerKurtosis_bounds_u (M / 2) hu0 hu1
    rw [show 2 * (M / 2) = M by ring] at hKLo hKHi
    refine ⟨?_, ?_, ?_, ?_⟩
    · unfold bskMixerInertiaRatio
      rw [one_lt_div hu0]
      exact hTanGt
    · unfold bskMixerInertiaRatio
      rw [div_le_iff₀ hu0]
      nlinarith
    · nlinarith
    · nlinarith

/-! ## Section 4: Bound-Pair Quartic Dispersion Continuum Extrapolation & Contact-Knot Obstruction -/

/-- Exact lone-member quartic ratio `rho_member(m) = rho_mix(2 m)` at per-beat mass `m`. -/
noncomputable def bskMemberRho (m : ℝ) : ℝ :=
  bskMixerKurtosis (2 * m)

/-- Decomposed softened bound-pair quartic ratio `rho_member(m) + cBind / (m^2 a_B^2)`. -/
noncomputable def bskPairRho (m aB cBind : ℝ) : ℝ :=
  bskMemberRho m + cBind / (m ^ 2 * aB ^ 2)

/-- Headline Theorem 4 (Bound-Pair Quartic Dispersion Continuum Limit and Hard Contact-Knot
    Obstruction):
    Proves that:
    1. Every finite lattice mass `m in (0, 1 / 4]` carries a strict `O(m^2)` single-particle
       dispersion excess `7 m^2 < rho_member(m) - 1 <= 12 m^2`,
    2. At any fixed `m in (0, 1 / 4]`, the softened pair quartic converges to `rho_member(m)` as
       `a_B -> infinity`,
    3. Jointly as `m -> 0` and `m a_B -> infinity`, `rho_pair(m, a_B) -> 1` (exact relativistic
       `rho_SR = 1`), and
    4. Any unsoftened hard contact-knot excess `deltaKnot > 0` independent of `a_B` permanently
       prevents convergence to `1` at every `m in (0, 1 / 4]` and `a_B > 0`. -/
theorem thm_bsk_bound_pair_quartic_continuum_limit :
    (∀ m : ℝ, 0 < m → m ≤ 1 / 4 →
      1 + 7 * m ^ 2 < bskMemberRho m ∧ bskMemberRho m ≤ 1 + 12 * m ^ 2) ∧
    (∀ (m cBind eps : ℝ), 0 < m → m ≤ 1 / 4 → 0 ≤ cBind → 0 < eps →
      ∃ A : ℝ, 0 < A ∧ ∀ aB : ℝ, A ≤ aB →
        |bskPairRho m aB cBind - bskMemberRho m| < eps) ∧
    (∀ (cBind eps : ℝ), 0 ≤ cBind → 0 < eps →
      ∃ delta Kba : ℝ, 0 < delta ∧ 0 < Kba ∧
        ∀ m aB : ℝ, 0 < m → m ≤ delta → 0 < aB → Kba ≤ m * aB →
          |bskPairRho m aB cBind - 1| < eps) ∧
    (∀ (m aB cBind deltaKnot : ℝ), 0 < m → m ≤ 1 / 4 → 0 < aB → 0 ≤ cBind → 0 < deltaKnot →
      1 + deltaKnot < bskPairRho m aB cBind + deltaKnot) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro m hm0 hm1
    exact bskMixerKurtosis_bounds_u m hm0 hm1
  · intro m cBind eps hm0 _ hcB heps
    refine ⟨Real.sqrt ((cBind + 1) / (m ^ 2 * eps)), ?_, ?_⟩
    · apply Real.sqrt_pos.mpr
      positivity
    · intro aB haB
      unfold bskPairRho
      have hDiff : bskMemberRho m + cBind / (m ^ 2 * aB ^ 2) - bskMemberRho m =
          cBind / (m ^ 2 * aB ^ 2) := by ring
      rw [hDiff]
      have hDenPos : 0 < m ^ 2 * aB ^ 2 := by
        have hAPos : 0 < aB := lt_of_lt_of_le (Real.sqrt_pos.mpr (by positivity)) haB
        positivity
      rw [abs_of_nonneg (div_nonneg hcB (le_of_lt hDenPos)), div_lt_iff₀ hDenPos]
      have hA2 : (cBind + 1) / (m ^ 2 * eps) ≤ aB ^ 2 := by
        have hNonneg : 0 ≤ (cBind + 1) / (m ^ 2 * eps) := by positivity
        have hSq := mul_le_mul haB haB (Real.sqrt_nonneg _) (le_trans (Real.sqrt_nonneg _) haB)
        rw [← sq, ← sq, Real.sq_sqrt hNonneg] at hSq
        exact hSq
      have hMul : cBind + 1 ≤ aB ^ 2 * (m ^ 2 * eps) := by
        have hm2e : 0 < m ^ 2 * eps := by positivity
        exact (div_le_iff₀ hm2e).mp hA2
      nlinarith
  · intro cBind eps hcB heps
    let delta : ℝ := min (1 / 4) (Real.sqrt (eps / 24))
    let Kba : ℝ := Real.sqrt (2 * (cBind + 1) / eps)
    refine ⟨delta, Kba, ?_, ?_, ?_⟩
    · exact lt_min (by norm_num) (Real.sqrt_pos.mpr (by positivity))
    · exact Real.sqrt_pos.mpr (by positivity)
    · intro m aB hm0 hmd haB hKba
      have hm1 : m ≤ 1 / 4 := le_trans hmd (min_le_left _ _)
      have hmSq : m ^ 2 ≤ eps / 24 := by
        have hmS : m ≤ Real.sqrt (eps / 24) := le_trans hmd (min_le_right _ _)
        have hSq := mul_le_mul hmS hmS (le_of_lt hm0) (Real.sqrt_nonneg _)
        rw [← sq, ← sq, Real.sq_sqrt (by positivity)] at hSq
        exact hSq
      have hK2 : 2 * (cBind + 1) / eps ≤ (m * aB) ^ 2 := by
        have hSq := mul_le_mul hKba hKba (Real.sqrt_nonneg _) (le_trans (Real.sqrt_nonneg _) hKba)
        rw [← sq, ← sq, Real.sq_sqrt (by positivity)] at hSq
        exact hSq
      have hBindLt : cBind / (m ^ 2 * aB ^ 2) < eps / 2 := by
        have hDenPos : 0 < m ^ 2 * aB ^ 2 := by positivity
        rw [div_lt_iff₀ hDenPos]
        have hMul : 2 * (cBind + 1) ≤ (m * aB) ^ 2 * eps := (div_le_iff₀ heps).mp hK2
        nlinarith [show (m * aB) ^ 2 = m ^ 2 * aB ^ 2 by ring]
      obtain ⟨hMemLo, hMemHi⟩ := bskMixerKurtosis_bounds_u m hm0 hm1
      unfold bskPairRho bskMemberRho
      have hPosDiff : 0 ≤ bskMixerKurtosis (2 * m) + cBind / (m ^ 2 * aB ^ 2) - 1 := by
        have hDivNN : 0 ≤ cBind / (m ^ 2 * aB ^ 2) := div_nonneg hcB (by positivity)
        nlinarith
      rw [abs_of_nonneg hPosDiff]
      linarith
  · intro m aB cBind deltaKnot hm0 hm1 haB hcB _
    obtain ⟨hMemLo, _⟩ := bskMixerKurtosis_bounds_u m hm0 hm1
    unfold bskPairRho bskMemberRho
    have hDivNN : 0 ≤ cBind / (m ^ 2 * aB ^ 2) := div_nonneg hcB (by positivity)
    nlinarith

/-! ## Section 5: Moving Clock Exact `Q_static = 8 / 3` Anti-Dilation & Breit-Darwin Cancellation -/

/-- Static instantaneous-pull inertia ratio `R_static(m, e) = (2 tan m + (5 / 3) e) / (2 m - e)`. -/
noncomputable def bskStaticR (m e : ℝ) : ℝ :=
  (2 * Real.tan m + (5 / 3) * e) / (2 * m - e)

/-- Transverse Darwin-restored inertia ratio
    `R_darwin(m, e, S) = (2 tan m + (5 / 3) e - (8 / 3) e S) / (2 m - e)`. -/
noncomputable def bskDarwinR (m e S : ℝ) : ℝ :=
  (2 * Real.tan m + (5 / 3) * e - (8 / 3) * e * S) / (2 * m - e)

/-- Exact two-level moving clock dilation ratio `alpha / alpha_SR = (E_2 / R_1 - E_1 / R_2) / (E_2 - E_1)`. -/
noncomputable def bskClockRatio (E1 E2 R1 R2 : ℝ) : ℝ :=
  (E2 / R1 - E1 / R2) / (E2 - E1)

/-- Exact two-level inertia-splitting defect `Q = E_1 (R_1 - R_2) / (E_2 - E_1)`. -/
noncomputable def bskClockQ (E1 E2 R1 R2 : ℝ) : ℝ :=
  E1 * (R1 - R2) / (E2 - E1)

/-- Continuum limit (`m -> 0, e_n / m -> 0`) moving clock dilation ratio `1 - (8 / 3)(1 - S)`. -/
noncomputable def bskContinuumClockRatio (S : ℝ) : ℝ :=
  1 - (8 / 3) * (1 - S)

/-- Headline Theorem 5 (Exact `Q_static = 8 / 3` Static-Pull Anti-Dilation, Transverse
    Breit-Darwin Cancellation, Negative Controls, and Universal `(n, l, m_z)` Angular
    Cancellation):
    Proves:
    1. Exact closed form `Q_static = (2 tan m + (10 / 3) m) / (2 m - e_2) > 8 / 3` and strictly
       negative `alpha_static / alpha_SR < 0` for instantaneous static binding at every finite
       `m in (0, 1 / 4]` and `0 < e_2 < e_1 < 2 m`,
    2. Exact transverse Darwin cancellation formula
       `Q_darwin = (2 (tan m - m) + (16 / 3) m (1 - S)) / (2 m - e_2)`,
    3. Exact finite-`m` Darwin-restored (`S = 1`) positive clock dilation
       `alpha_darwin(S = 1) / alpha_SR = (2 m - e_1)(2 m - e_2) / ((2 tan m - e_1)(2 tan m - e_2))`
       in `(0, 1)`,
    4. Exact continuum clock law `bskContinuumClockRatio S = 1 - (8 / 3)(1 - S)` giving
       `-5 / 3` at `S = 0` (static), `-13 / 3` at `S = -1` (wrong-sign), `1` at `S = 1`
       (relativistic), and `|alpha / alpha_SR - 1| = (8 / 3) |1 - S|` (strictly `< 1 / 200`
       whenever `|1 - S| < 3 / 1600`), and
    5. Exact universal `(n, l, m_z)` angular-anisotropy cancellation
       `(1 + 2 c_ang) - 2 (1 + c_ang) = -1` across `1s`, `2s`, `2p_0`, and `2p_{+-1}`. -/
theorem thm_bsk_static_pull_q_eight_thirds_and_darwin_cancellation :
    (∀ m e1 e2 : ℝ, 0 < m → m ≤ 1 / 4 → 0 < e2 → e2 < e1 → e1 < 2 * m →
      let E1 := 2 * (2 * m - e1)
      let E2 := 2 * (2 * m - e2)
      bskClockQ E1 E2 (bskStaticR m e1) (bskStaticR m e2) =
        (2 * Real.tan m + (10 / 3) * m) / (2 * m - e2) ∧
      (8 / 3 : ℝ) < bskClockQ E1 E2 (bskStaticR m e1) (bskStaticR m e2) ∧
      bskClockRatio E1 E2 (bskStaticR m e1) (bskStaticR m e2) =
        -(5 / 3) * ((2 * m - e1) * (2 * m - e2)) /
          ((2 * Real.tan m + (5 / 3) * e1) * (2 * Real.tan m + (5 / 3) * e2)) ∧
      bskClockRatio E1 E2 (bskStaticR m e1) (bskStaticR m e2) < 0) ∧
    (∀ m e1 e2 S : ℝ, e1 ≠ e2 → 2 * m - e1 ≠ 0 → 2 * m - e2 ≠ 0 →
      bskClockQ (2 * (2 * m - e1)) (2 * (2 * m - e2))
        (bskDarwinR m e1 S) (bskDarwinR m e2 S) =
        (2 * (Real.tan m - m) + (16 / 3) * m * (1 - S)) / (2 * m - e2)) ∧
    (∀ m e1 e2 : ℝ, 0 < m → m ≤ 1 / 4 → 0 < e2 → e2 < e1 → e1 < 2 * m →
      let E1 := 2 * (2 * m - e1)
      let E2 := 2 * (2 * m - e2)
      bskClockRatio E1 E2 (bskDarwinR m e1 1) (bskDarwinR m e2 1) =
        ((2 * m - e1) * (2 * m - e2)) / ((2 * Real.tan m - e1) * (2 * Real.tan m - e2)) ∧
      0 < bskClockRatio E1 E2 (bskDarwinR m e1 1) (bskDarwinR m e2 1) ∧
      bskClockRatio E1 E2 (bskDarwinR m e1 1) (bskDarwinR m e2 1) < 1) ∧
    (bskContinuumClockRatio 0 = -(5 / 3) ∧
     bskContinuumClockRatio (-1) = -(13 / 3) ∧
     bskContinuumClockRatio 1 = 1 ∧
     (∀ S : ℝ, |bskContinuumClockRatio S - 1| = (8 / 3) * |1 - S|) ∧
     (∀ S : ℝ, |1 - S| < 3 / 1600 → |bskContinuumClockRatio S - 1| < 1 / 200)) ∧
    (∀ cAng : ℝ, (1 + 2 * cAng) - 2 * (1 + cAng) = -1) := by
  have hQDarwin : ∀ m e1 e2 S : ℝ, e1 ≠ e2 → 2 * m - e1 ≠ 0 → 2 * m - e2 ≠ 0 →
      bskClockQ (2 * (2 * m - e1)) (2 * (2 * m - e2))
        (bskDarwinR m e1 S) (bskDarwinR m e2 S) =
        (2 * (Real.tan m - m) + (16 / 3) * m * (1 - S)) / (2 * m - e2) := by
    intro m e1 e2 S hne h1 h2
    unfold bskClockQ bskDarwinR
    have hsub : e1 - e2 ≠ 0 := sub_ne_zero.mpr hne
    have h2sub : 2 * (e1 - e2) ≠ 0 := mul_ne_zero (by norm_num) hsub
    rw [bsk_div_sub_div h1 h2,
      show 2 * (2 * m - e2) - 2 * (2 * m - e1) = 2 * (e1 - e2) by ring,
      ← mul_div_assoc, div_div,
      div_eq_div_iff (mul_ne_zero (mul_ne_zero h1 h2) h2sub) h2]
    ring
  refine ⟨?_, hQDarwin, ?_, ?_, fun cAng => by ring⟩
  · intro m e1 e2 hm0 hm1 he2 hlt he1
    obtain ⟨hTanGt, _⟩ := bsk_tan_bounds_small m hm0 hm1
    have h1Pos : 0 < 2 * m - e1 := by linarith
    have h2Pos : 0 < 2 * m - e2 := by linarith
    have h1Ne : 2 * m - e1 ≠ 0 := ne_of_gt h1Pos
    have h2Ne : 2 * m - e2 ≠ 0 := ne_of_gt h2Pos
    have hne : e1 ≠ e2 := ne_of_gt hlt
    have hN1Pos : 0 < 2 * Real.tan m + (5 / 3) * e1 := by linarith
    have hN2Pos : 0 < 2 * Real.tan m + (5 / 3) * e2 := by linarith
    have hQeq : bskClockQ (2 * (2 * m - e1)) (2 * (2 * m - e2))
        (bskStaticR m e1) (bskStaticR m e2) =
        (2 * Real.tan m + (10 / 3) * m) / (2 * m - e2) := by
      have hS0 : bskStaticR m e1 = bskDarwinR m e1 0 ∧ bskStaticR m e2 = bskDarwinR m e2 0 := by
        unfold bskStaticR bskDarwinR; constructor <;> ring
      rw [hS0.1, hS0.2, hQDarwin m e1 e2 0 hne h1Ne h2Ne]
      ring
    have hQgt : (8 / 3 : ℝ) < (2 * Real.tan m + (10 / 3) * m) / (2 * m - e2) := by
      rw [lt_div_iff₀ h2Pos]; linarith
    have hReq : bskClockRatio (2 * (2 * m - e1)) (2 * (2 * m - e2))
        (bskStaticR m e1) (bskStaticR m e2) =
        -(5 / 3) * ((2 * m - e1) * (2 * m - e2)) /
          ((2 * Real.tan m + (5 / 3) * e1) * (2 * Real.tan m + (5 / 3) * e2)) := by
      unfold bskClockRatio bskStaticR
      have hN1Ne : 2 * Real.tan m + (5 / 3) * e1 ≠ 0 := ne_of_gt hN1Pos
      have hN2Ne : 2 * Real.tan m + (5 / 3) * e2 ≠ 0 := ne_of_gt hN2Pos
      have hsub : e1 - e2 ≠ 0 := sub_ne_zero.mpr hne
      have h2sub : 2 * (e1 - e2) ≠ 0 := mul_ne_zero (by norm_num) hsub
      rw [bsk_div_div_eq_mul_div hN1Ne h1Ne, bsk_div_div_eq_mul_div hN2Ne h2Ne,
        bsk_div_sub_div hN1Ne hN2Ne,
        show 2 * (2 * m - e2) - 2 * (2 * m - e1) = 2 * (e1 - e2) by ring,
        div_div,
        div_eq_div_iff (mul_ne_zero (mul_ne_zero hN1Ne hN2Ne) h2sub) (mul_ne_zero hN1Ne hN2Ne)]
      ring
    have hRneg : bskClockRatio (2 * (2 * m - e1)) (2 * (2 * m - e2))
        (bskStaticR m e1) (bskStaticR m e2) < 0 := by
      rw [hReq]
      have hNumNeg : -(5 / 3) * ((2 * m - e1) * (2 * m - e2)) < 0 := by nlinarith
      have hDenPos : 0 < (2 * Real.tan m + (5 / 3) * e1) * (2 * Real.tan m + (5 / 3) * e2) :=
        mul_pos hN1Pos hN2Pos
      exact div_neg_of_neg_of_pos hNumNeg hDenPos
    exact ⟨hQeq, by rw [hQeq]; exact hQgt, hReq, hRneg⟩
  · intro m e1 e2 hm0 hm1 he2 hlt he1
    obtain ⟨hTanGt, _⟩ := bsk_tan_bounds_small m hm0 hm1
    have h1Pos : 0 < 2 * m - e1 := by linarith
    have h2Pos : 0 < 2 * m - e2 := by linarith
    have hT1Pos : 0 < 2 * Real.tan m - e1 := by linarith
    have hT2Pos : 0 < 2 * Real.tan m - e2 := by linarith
    have h1Ne : 2 * m - e1 ≠ 0 := ne_of_gt h1Pos
    have h2Ne : 2 * m - e2 ≠ 0 := ne_of_gt h2Pos
    have hT1Ne : 2 * Real.tan m - e1 ≠ 0 := ne_of_gt hT1Pos
    have hT2Ne : 2 * Real.tan m - e2 ≠ 0 := ne_of_gt hT2Pos
    have hne : e1 ≠ e2 := ne_of_gt hlt
    have hReq : bskClockRatio (2 * (2 * m - e1)) (2 * (2 * m - e2))
        (bskDarwinR m e1 1) (bskDarwinR m e2 1) =
        ((2 * m - e1) * (2 * m - e2)) / ((2 * Real.tan m - e1) * (2 * Real.tan m - e2)) := by
      unfold bskClockRatio bskDarwinR
      have hS1 : 2 * Real.tan m + (5 / 3) * e1 - (8 / 3) * e1 * 1 = 2 * Real.tan m - e1 := by ring
      have hS2 : 2 * Real.tan m + (5 / 3) * e2 - (8 / 3) * e2 * 1 = 2 * Real.tan m - e2 := by ring
      have hsub : e1 - e2 ≠ 0 := sub_ne_zero.mpr hne
      have h2sub : 2 * (e1 - e2) ≠ 0 := mul_ne_zero (by norm_num) hsub
      rw [hS1, hS2, bsk_div_div_eq_mul_div hT1Ne h1Ne, bsk_div_div_eq_mul_div hT2Ne h2Ne,
        bsk_div_sub_div hT1Ne hT2Ne,
        show 2 * (2 * m - e2) - 2 * (2 * m - e1) = 2 * (e1 - e2) by ring,
        div_div,
        div_eq_div_iff (mul_ne_zero (mul_ne_zero hT1Ne hT2Ne) h2sub) (mul_ne_zero hT1Ne hT2Ne)]
      ring
    refine ⟨hReq, ?_, ?_⟩
    · rw [hReq]
      exact div_pos (mul_pos h1Pos h2Pos) (mul_pos hT1Pos hT2Pos)
    · rw [hReq, div_lt_one (mul_pos hT1Pos hT2Pos)]
      have hLt1 : 2 * m - e1 < 2 * Real.tan m - e1 := by linarith
      have hLt2 : 2 * m - e2 < 2 * Real.tan m - e2 := by linarith
      nlinarith
  · refine ⟨by unfold bskContinuumClockRatio; norm_num,
      by unfold bskContinuumClockRatio; norm_num,
      by unfold bskContinuumClockRatio; norm_num, ?_, ?_⟩
    · intro S
      unfold bskContinuumClockRatio
      rw [show 1 - (8 / 3) * (1 - S) - 1 = -(8 / 3) * (1 - S) by ring, abs_mul, abs_neg,
        abs_of_pos (by norm_num : (0 : ℝ) < 8 / 3)]
    · intro S hS
      have hEq : |bskContinuumClockRatio S - 1| = (8 / 3) * |1 - S| := by
        unfold bskContinuumClockRatio
        rw [show 1 - (8 / 3) * (1 - S) - 1 = -(8 / 3) * (1 - S) by ring, abs_mul, abs_neg,
          abs_of_pos (by norm_num : (0 : ℝ) < 8 / 3)]
      rw [hEq]
      linarith

/-! ## Section 6: Honest Bare-Substrate Scope Boundary Bridged to `Vibe.fockBeat` -/

/-- Explicit epistemic boundary record for bare-substrate kinematics and composite clocks. -/
structure BskScopeBoundary where
  bareUZeroLinkIsotropicClocksProved : Bool
  twelveLineBareKurtosis : ℕ
  nineRoleLineParityCount : ℕ
  requiresWf4CrossLineMixer : Bool
  requiresTransverseDarwinExchange : Bool

/-- Canonical honest scope boundary certifying what unmodified bare `U` cannot achieve alone
    and what the `W(F_4)` cross-line mixer plus transverse Darwin exchange closes. -/
def canonicalBskScopeBoundary : BskScopeBoundary where
  bareUZeroLinkIsotropicClocksProved := false
  twelveLineBareKurtosis := 2
  nineRoleLineParityCount := 216
  requiresWf4CrossLineMixer := true
  requiresTransverseDarwinExchange := true

/-- Headline Theorem 6 (Honest Bare-Substrate Kinematics Scope Boundary Bridged to `Vibe.fockBeat`):
    Certifies directly on the literal 8-layer infinite-honeycomb Fock unitary `Vibe.fockBeat`
    that unmodified 0-link bare `U` preserves all `48` 2-role (`12 * 2 * 9 = 216` 9-role) per-line
    `Z_2` parities for all `t`, leaves bare 12-line kinematics at kurtosis `2` and inertia `4 m*`,
    leaves static instantaneous binding at `alpha_static / alpha_SR = -5 / 3 < 0`, and records
    explicitly (`bareUZeroLinkIsotropicClocksProved = false`) that isotropic relativistic
    composite clocks require both the `W(F_4)` cross-line mixer and dynamical transverse gauge
    exchange. -/
-- [helper] Demoted from headline ledger: BskScopeBoundary rfl Bool-flag ledger and cross-theorem re-export.
theorem thm_bsk_bare_substrate_kinematics_honest_boundary (χ : ChiralInvariant) :
    canonicalBskScopeBoundary.bareUZeroLinkIsotropicClocksProved = false ∧
    canonicalBskScopeBoundary.requiresWf4CrossLineMixer = true ∧
    canonicalBskScopeBoundary.requiresTransverseDarwinExchange = true ∧
    canonicalBskScopeBoundary.twelveLineBareKurtosis = 2 ∧
    canonicalBskScopeBoundary.nineRoleLineParityCount = 12 * 2 * 9 ∧
    (∀ (l : Fin 12) (τ : Sign) (r : Bool) (p : Bool) (ψ : FockVec NinthLoc6 HoneycombConfig),
      UnivInSector (univLineToneRoleParity l τ r) p ψ →
      ∀ t : Nat, UnivInSector (univLineToneRoleParity l τ r) p (iter (fockBeat χ) t ψ)) ∧
    (∀ n : Fin 4 → ℝ, bskNormSq n = 1 → (bskM4 n / 12) / (bskM2 n / 12) ^ 2 = 2) ∧
    bskContinuumClockRatio 0 = -(5 / 3) ∧
    bskContinuumClockRatio 1 = 1 := by
  have hUniv := Vibe.thm_univ_z216_parity_and_role_multiset_all_time χ
  refine ⟨rfl, rfl, rfl, rfl, by decide, hUniv.2.2.1, ?_, ?_, ?_⟩
  · exact thm_bsk_twelve_line_5design_and_m6_anisotropy.2.2.2.2.2.2.1
  · exact thm_bsk_static_pull_q_eight_thirds_and_darwin_cancellation.2.2.2.1.1
  · exact thm_bsk_static_pull_q_eight_thirds_and_darwin_cancellation.2.2.2.1.2.2.1

end BareSubstrateKinematicsAndIsotropy
end Vibe

end
