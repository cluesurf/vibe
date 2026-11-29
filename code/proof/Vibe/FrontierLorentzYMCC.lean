module

public import Mathlib.Analysis.Calculus.MeanValue
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.Rat.Defs
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.CanonicalUVRule
public import Vibe.D4MassGap
public import Vibe.D4MassGapExt
public import Vibe.Geometry
public import Vibe.PlebanskiDarkFlux
public import Vibe.StandardModelMathlib

import Mathlib.Algebra.BigOperators.Field
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Algebra.Order.Field.Rat
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
import Mathlib.Data.Fintype.BigOperators
import Mathlib.LinearAlgebra.Matrix.NonsingularInverse
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring
import Mathlib.Tactic.SplitIfs

/-!
# Vibe Theory: Six Frontiers Track A — Discrete-Beat Lorentz Escape (`Gate U3`), 4D `D_4` Yang-Mills Mass Gap (`F-1`), and Unimodular 24-Cell / Kaloper-Padilla Cosmological Constant Decoupling (`F-3`)

Lean `4.35.0` + Mathlib `v4.35.0` formalization bridging directly to `Vibe.CanonicalUVRule`,
`Vibe.Geometry`, `Vibe.D4MassGap`, `Vibe.D4MassGapExt`, `Vibe.PlebanskiDarkFlux`, and
`Vibe.StandardModelMathlib`.

## Honest Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below; `0 sorry`, `0 axiom`, `0 native_decide`,
  `0 open Classical`, axioms strictly within `{propext, Quot.sound, Classical.choice}`):**
  1. `Vibe.Frontier.thm_u3_random_foliation_wf4_cancels_cp_mean`:
     Exact `W(F_4)` equivariance `uvNormalTensor (R *ᵥ n) = R * uvNormalTensor n * Rᵀ` and
     identically zero `1,152`-element `W(F_4)`-orbit mean of the dimension-4 Collins-Perez tensor
     `T_CP(n) = 4 n nᵀ - ‖n‖² I_4` for ANY slicing normal `n`, together with exact vanishing over
     the `24`-element `W(F_4)` short-root orbit (dual 24-cell vertices, decomposing into its two
     `W(B_4)` sub-orbits of `8` unit axes `±e_μ` and `16` unit body diagonals `(±1/2)^4`) AND the
     `24`-element `W(F_4)` long-root (`D_4`) orbit, paired with the sharp single-slice Frobenius
     norm and orbit-variance identity `‖T_CP(n)‖_F² = 12 ‖n‖⁴ > 0` for every `n ≠ 0`.
  2. `Vibe.Frontier.thm_u3_euclidean_os_wick_isotropic_dispersion`:
     Exact equivalence between the 24-root `(1/6) ∑_{r ∈ D_4} (1 - cos(r · p))` and 12-positive-root
     `(1/3) ∑_{r ∈ D_4^+} (1 - cos(r · p))` 4D Euclidean `D_4` Laplacians; exact `SO(4)` isotropy
     of BOTH the `O(p^2)` (`= p²`) AND `O(p^4)` (`= -(1/12) (p²)²`) symbols; unconditional
     real-analytic `O(p^6)` remainder envelope `0 ≤ L_D4(p) - (|p|² - |p|⁴/12) ≤ (1/4320) ∑ (r · p)⁶`
     for ALL `p ∈ ℝ⁴`; exact analytic Wick continuation `p_0 = i ω` preserving Lorentz invariance
     `(-ω² + |k|²) - (a²/12)(-ω² + |k|²)²` (zero `O(1)` and `O(a²)` Collins-Perez shifts on the
     light cone `ω² = |k|²`); and sharp contrast witnesses (`D_4` `O(p^6)` anisotropy vs `ℤ⁴`
     `O(p^4)` rotational breaking).
  3. `Vibe.Frontier.thm_f1_d4_polymer_cluster_and_rg_contraction`:
     Global `∀ n ≥ 1` `D_4` polymer-count majorant `C(10n - 1, n - 1) ≤ (10¹⁰ / 9⁹)^{n-1}` bridged
     directly to `Vibe.D4MassGap.thm_mg_bfs_polymer_step_ratio_all_n`, finite-horizon Kotecky-Preiss
     convergence inequalities WITH the exact `D_4` link-incompatibility factor `22` (`1 + 3 × 7`,
     bridged to `d4SharedTrianglesPerLink = 8`) and exact minimal regular tetrahedron count
     `C_4(Δ) = 3` at `n = 4` (with `C(10n - 1, n - 1)` for `n ≥ 5`, proving strict gain over
     `n ≥ 1` KP at witness `ρ = 1/50, c = 1/10`), exact vanishing of the `O(a²)` rotational-breaking
     Symanzik counterterm on `D_4` (`= 0`) vs `ℤ⁴` (`= 2 ≠ 0`), exact `1/L⁴` vs `1/L²` 1-step
     block-spin RG contraction (`4×` faster per `L = 2` blocking step), and exact continuum
     matching `mlCKinPrimal μ ν * (N_c / g²) = 2 N_c / g²` with positive 1-loop asymptotic-freedom
     coefficient `b_0(N_c) > 0` and named certified threshold ratios bridged to `Vibe.D4MassGapExt`.
  4. `Vibe.Frontier.thm_f1_d4_string_tension_and_os_gap_positivity`:
     Leading-order (minimal-surface) strong-coupling Wilson string tension `σ_0(u) = -ln u > 0` for
     `0 < u < 1` (4D surface fluctuations add `O(u²)` cluster corrections), strict anti-monotonicity,
     leading-order area-law identity `u^A = exp(-σ_0(u) A)`, exact `u(β) ≤ β / (2 d_R)` lower bound
     across the certified `SU(2)` (`β_c ≈ 0.285 < 4`) and `SU(3)` (`β_c ≈ 0.563 < 6`) regimes,
     general finite-block OS-RP transfer-matrix spectral-gap positivity
     (`‖T_⊥‖ ≤ r < 1 ⇒ m_gap = -ln r > 0` and `⟨v, T^t v⟩ ≤ exp(-m_gap t) ‖v‖²` for ALL `t : ℕ`),
     and concrete instantiation on the normalized `3 × 3` `D_4` `Z_3` OS-RP transfer block
     (`r = 1/16`, `m_gap = ln 16 > 0`).
  5. `Vibe.Frontier.thm_f3_unimodular_24cell_ewsb_cc_decoupling`:
     Exact trace-free unimodular Einstein-Plebanski decoupling over `ℝ` in BOTH mixed `(1,1)` and
     covariant `(0,2)` metric forms (`U(T + ΔV · I_4) = U(T)` and `U_g(T + ΔV · g) = U_g(T)` for
     EVERY `ΔV ∈ ℝ` and EVERY invertible metric `g`, including Minkowski `diag(-1, 1, 1, 1)`),
     sharp non-unimodular GR control, 1D-curve Bianchi/conservation integration constant
     `R + κ T = 4 Λ_int` decoupled from `ΔV_EWSB` (taking `d/ds (Tr R + κ Tr T) = 0` along a 1D
     curve as input hypothesis rather than formalizing 4D covariant divergence `∇_μ G^μ_ν = 0 ∧
     ∇_μ T^μ_ν = 0 ⇒ ∂_ν (R + κ T) = 0`), and bridge to 24-cell Plebanski 4-volume tensors
     (`plebTensorPP = 768 I_3`, `plebTensorMM = -768 I_3`, `plebTensorPM = 0`).
  6. `Vibe.Frontier.thm_f3_kaloper_padilla_sequestering_identity`:
     Exact discrete 4-volume Kaloper-Padilla global vacuum-energy sequestering identity on any
     `N`-block complex (`∑ w_i = 1`), consistent with `Tr(G) = -R`: exact global constraint
     equivalence `-R_avg = κ (⟨Tr T⟩ - 4 Λ_bare) ↔ R_avg = κ (4 Λ_bare - ⟨Tr T⟩) ↔
     Λ_bare = (1/4) ⟨Tr T⟩ + R_avg / (4 κ)`, exact cancellation of EVERY constant vacuum shift
     `T ↦ T + ΔV · I_4` in the local field equation `G_i = κ (T_i - Λ_bare I_4) =
     κ S_i - (R_avg / 4) I_4` with exact weighted average trace `∑ w_i Tr(G_i) = -R_avg` and exact
     de Sitter vacuum check (`T = 0, R_avg = 4 Λ_int ⇒ G_i = -Λ_int I_4`), exact non-cancellation
     witness for inhomogeneous matter, and explicit survival of the global boundary term `-R_avg / 4`.
- **Tier C (Explicitly Open Boundaries — Zero Overclaims):**
  - `F-1` (Yang-Mills Millennium Problem): Bridging the finite-`β` strong-coupling / block-Dobrushin
    window (`SU(2): β_c ≈ 0.285`, `SU(3): β_c ≈ 0.563`) past the bulk crossover to the `β → ∞`
    asymptotic-freedom continuum limit remains open.
  - `F-3` (Cosmological Constant Value): Both unimodular gravity and Kaloper-Padilla sequestering
    cancel arbitrary radiative/EWSB shifts `ΔV_EWSB` identically, but fixing the numerical value
    of the surviving integration constant `Λ_int ~ (H_0 / M_Pl)²` remains an open boundary condition.
  - `Gate U3` (Real-Time Stochastic Foliation): Averaging over `W(F_4)` cancels the mean dim-4
    Collins-Perez tensor, while individual slices retain `‖T_CP(n)‖_F² = 12 ‖n‖⁴ > 0`; coherent
    4D Euclidean OS-RP Wick continuation avoids the stochastic dephasing/diffusion cost of a
    real-time fluctuating clock.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Frontier

open Matrix

/-! ## Section 1: Gate `U3` Lorentz Escape #1 — `W(F_4)` Random-Foliation Collins-Perez Cancellation -/

/-- Exact squared Frobenius norm `‖M‖_F² = ∑_{i,j} M_{ij}²` on `4 × 4` rational matrices. -/
def frFrobNormSq4 (M : Matrix (Fin 4) (Fin 4) ℚ) : ℚ :=
  ∑ i : Fin 4, ∑ j : Fin 4, (M i j) ^ 2

/-- Exact squared Euclidean norm `‖n‖² = ∑_a n_a²` on `ℚ⁴`. -/
def frVecNormSq4 (n : Fin 4 → ℚ) : ℚ :=
  ∑ a : Fin 4, (n a) ^ 2

/-- Integer coordinates of the `8` unit coordinate axes `±e_μ` (`‖n‖² = 1`). -/
def frAxis8Z (k : Fin 8) : Fin 4 → ℤ :=
  match k.val with
  | 0 => ![ 1,  0,  0,  0] | 1 => ![-1,  0,  0,  0]
  | 2 => ![ 0,  1,  0,  0] | 3 => ![ 0, -1,  0,  0]
  | 4 => ![ 0,  0,  1,  0] | 5 => ![ 0,  0, -1,  0]
  | 6 => ![ 0,  0,  0,  1] | _ => ![ 0,  0,  0, -1]

/-- Rational `8`-axis `W(B_4)` sub-orbit `±e_μ` (`‖n‖² = 1`), forming part of the `24`-element
    `W(F_4)` short-root orbit (dual 24-cell vertices). -/
def frAxis8 (k : Fin 8) : Fin 4 → ℚ :=
  fun a => (frAxis8Z k a : ℚ)

/-- Integer `2×`-scaled coordinates of the `16` body diagonals `(±1, ±1, ±1, ±1)` (`‖2n‖² = 4`). -/
def frDiag16Z (k : Fin 16) : Fin 4 → ℤ :=
  let s (b : ℕ) : ℤ := if b % 2 = 0 then 1 else -1
  ![s k.val, s (k.val / 2), s (k.val / 4), s (k.val / 8)]

/-- Rational `16`-body-diagonal `W(B_4)` sub-orbit `(±1/2, ±1/2, ±1/2, ±1/2)` (`‖n‖² = 1`),
    whose union with `frAxis8` is the single `24`-element `W(F_4)` short-root orbit. -/
def frDiag16 (k : Fin 16) : Fin 4 → ℚ :=
  fun a => (frDiag16Z k a : ℚ) / 2

/-- Union of the two `W(B_4)` sub-orbits (`8` unit coordinate axes `±e_μ` and `16` unit body
    diagonals `(±1/2, ±1/2, ±1/2, ±1/2)`), forming the single `24`-element `W(F_4)` short-root
    orbit (vertices of the dual 24-cell, `‖n‖² = 1`). -/
def frShortRoot24 (k : Fin 24) : Fin 4 → ℚ :=
  if h : k.val < 8 then frAxis8 ⟨k.val, h⟩ else frDiag16 ⟨k.val - 8, by omega⟩

private theorem fr_orth_left_of_right (R : Matrix (Fin 4) (Fin 4) ℚ) (h : R * Rᵀ = 1) :
    Rᵀ * R = 1 := by
  rwa [mul_eq_one_comm]

private theorem fr_orth_preserves_normSq (R : Matrix (Fin 4) (Fin 4) ℚ) (hR : R * Rᵀ = 1)
    (n : Fin 4 → ℚ) :
    frVecNormSq4 (R.mulVec n) = frVecNormSq4 n := by
  have hRL : Rᵀ * R = 1 := fr_orth_left_of_right R hR
  have h1 : frVecNormSq4 (R.mulVec n) = dotProduct (R.mulVec n) (R.mulVec n) := by
    simp only [frVecNormSq4, dotProduct, sq]
  have h2 : dotProduct n ((Rᵀ * R).mulVec n) = dotProduct (R.mulVec n) (R.mulVec n) := by
    rw [← Matrix.mulVec_mulVec, Matrix.dotProduct_mulVec, Matrix.vecMul_transpose]
  rw [h1, ← h2, hRL, Matrix.one_mulVec]
  simp only [frVecNormSq4, dotProduct, sq]

private theorem fr_normalTensor_orth_conj (R : Matrix (Fin 4) (Fin 4) ℚ) (hR : R * Rᵀ = 1)
    (n : Fin 4 → ℚ) :
    uvNormalTensor (R.mulVec n) = R * uvNormalTensor n * Rᵀ := by
  have hNorm : ∑ a : Fin 4, (R.mulVec n a) ^ 2 = ∑ a : Fin 4, (n a) ^ 2 :=
    fr_orth_preserves_normSq R hR n
  have hOuter : ∀ i j : Fin 4,
      (R * Matrix.of (fun a b : Fin 4 => n a * n b) * Rᵀ) i j = (R.mulVec n i) * (R.mulVec n j) := by
    intro i j
    simp only [Matrix.mul_apply, Matrix.transpose_apply, Matrix.of_apply, Matrix.mulVec, dotProduct,
      Fin.sum_univ_four]
    ring
  have hSplit : uvNormalTensor n =
      (4 : ℚ) • Matrix.of (fun a b : Fin 4 => n a * n b) -
      (∑ a : Fin 4, (n a) ^ 2) • (1 : Matrix (Fin 4) (Fin 4) ℚ) := by
    ext i j
    simp [uvNormalTensor, Matrix.one_apply]
    ring
  rw [hSplit, Matrix.mul_sub, Matrix.sub_mul, Matrix.mul_smul, Matrix.smul_mul,
    Matrix.mul_smul, Matrix.smul_mul, Matrix.mul_one, hR]
  ext i j
  simp only [uvNormalTensor, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, Matrix.of_apply,
    Matrix.one_apply, hOuter, hNorm]
  split_ifs <;> ring

private theorem fr_normalTensor_trace_zero (n : Fin 4 → ℚ) : (uvNormalTensor n).trace = 0 := by
  simp only [uvNormalTensor, Matrix.trace, Matrix.diag, Matrix.of_apply, ↓reduceIte,
    Fin.sum_univ_four]
  ring

private theorem fr_normalTensor_frob_eq (n : Fin 4 → ℚ) :
    frFrobNormSq4 (uvNormalTensor n) = 12 * (frVecNormSq4 n) ^ 2 := by
  simp [frFrobNormSq4, frVecNormSq4, uvNormalTensor, Fin.sum_univ_four]
  ring

private theorem fr_orbit_sums_int :
    (∀ k : Fin 8, (∑ a : Fin 4, (frAxis8Z k a) ^ 2) = 1) ∧
    (∀ i j : Fin 4, (∑ k : Fin 8, (4 * frAxis8Z k i * frAxis8Z k j - if i = j then (1 : ℤ) else 0)) = 0) ∧
    (∀ k : Fin 24, (∑ a : Fin 4, (uvD4Root k a) ^ 2) = 2) ∧
    (∀ i j : Fin 4, (∑ k : Fin 24, (4 * uvD4Root k i * uvD4Root k j - if i = j then (2 : ℤ) else 0)) = 0) ∧
    (∀ k : Fin 16, (∑ a : Fin 4, (frDiag16Z k a) ^ 2) = 4) ∧
    (∀ i j : Fin 4, (∑ k : Fin 16, (4 * frDiag16Z k i * frDiag16Z k j - if i = j then (4 : ℤ) else 0)) = 0) := by
  decide

/-- Headline 1 (`Gate U3` Lorentz Escape #1):
    Averaging the dimension-4 Collins-Perez foliation tensor `T_CP(n) = 4 n nᵀ - ‖n‖² I_4`
    (`Vibe.uvNormalTensor`) uniformly over the `1,152`-element `W(F_4)` group (`Vibe.uvWF4MatQ`)
    cancels the tensor IDENTICALLY (`= 0`) for EVERY slicing normal `n : Fin 4 → ℚ`, and likewise
    vanishes identically over BOTH `24`-element `W(F_4)` root orbits — the `24`-element `W(F_4)`
    short-root orbit `frShortRoot24` (dual 24-cell vertices, uniting its two `W(B_4)` sub-orbits
    `frAxis8` of `8` unit axes `±e_μ` and `frDiag16` of `16` unit body diagonals `(±1/2)^4`, each
    of which also cancels independently) and the `24`-element `W(F_4)` long-root (`D_4`) orbit
    `uvD4RootQ`. Simultaneously, every individual fixed slice carries strictly positive Frobenius
    norm `‖T_CP(n)‖_F² = 12 ‖n‖⁴ > 0` (`12` for every unit short root, `48` for every `D_4` long
    root) and constant `W(F_4)`-orbit variance `12 ‖n‖⁴`, proving that Lorentz restoration requires
    genuine `W(F_4)`-isotropic averaging rather than any single fixed-clock slicing. -/
theorem thm_u3_random_foliation_wf4_cancels_cp_mean :
    (∀ (g : UVWF4Elem) (n : Fin 4 → ℚ),
      uvNormalTensor ((uvWF4MatQ g).mulVec n) =
        uvWF4MatQ g * uvNormalTensor n * (uvWF4MatQ g)ᵀ) ∧
    (∀ n : Fin 4 → ℚ,
      (1 / 1152 : ℚ) • ∑ g : UVWF4Elem, uvNormalTensor ((uvWF4MatQ g).mulVec n) = 0) ∧
    ((1 / 8 : ℚ) • ∑ k : Fin 8, uvNormalTensor (frAxis8 k) = 0 ∧
      (1 / 24 : ℚ) • ∑ k : Fin 24, uvNormalTensor (uvD4RootQ k) = 0 ∧
      (1 / 16 : ℚ) • ∑ k : Fin 16, uvNormalTensor (frDiag16 k) = 0 ∧
      (1 / 24 : ℚ) • ∑ k : Fin 24, uvNormalTensor (frShortRoot24 k) = 0) ∧
    (∀ n : Fin 4 → ℚ,
      frFrobNormSq4 (uvNormalTensor n) = 12 * (frVecNormSq4 n) ^ 2 ∧
      ((∃ a : Fin 4, n a ≠ 0) → 0 < frFrobNormSq4 (uvNormalTensor n))) ∧
    (∀ n : Fin 4 → ℚ,
      (1 / 1152 : ℚ) * ∑ g : UVWF4Elem, frFrobNormSq4 (uvNormalTensor ((uvWF4MatQ g).mulVec n)) =
        12 * (frVecNormSq4 n) ^ 2) ∧
    ((∀ k : Fin 8, frVecNormSq4 (frAxis8 k) = 1 ∧ frFrobNormSq4 (uvNormalTensor (frAxis8 k)) = 12) ∧
      (∀ k : Fin 24, frVecNormSq4 (uvD4RootQ k) = 2 ∧ frFrobNormSq4 (uvNormalTensor (uvD4RootQ k)) = 48) ∧
      (∀ k : Fin 16, frVecNormSq4 (frDiag16 k) = 1 ∧ frFrobNormSq4 (uvNormalTensor (frDiag16 k)) = 12) ∧
      (∀ k : Fin 24, frVecNormSq4 (frShortRoot24 k) = 1 ∧ frFrobNormSq4 (uvNormalTensor (frShortRoot24 k)) = 12)) := by
  have hOrth : ∀ g : UVWF4Elem, uvWF4MatQ g * (uvWF4MatQ g)ᵀ = 1 :=
    thm_u3_euclidean_wf4_kills_dim4_lv_tensor.1.2.2.1
  have hEquiv : ∀ (g : UVWF4Elem) (n : Fin 4 → ℚ),
      uvNormalTensor ((uvWF4MatQ g).mulVec n) =
        uvWF4MatQ g * uvNormalTensor n * (uvWF4MatQ g)ᵀ :=
    fun g n => fr_normalTensor_orth_conj (uvWF4MatQ g) (hOrth g) n
  have hWF4Zero : ∀ n : Fin 4 → ℚ,
      (1 / 1152 : ℚ) • ∑ g : UVWF4Elem, uvNormalTensor ((uvWF4MatQ g).mulVec n) = 0 := by
    intro n
    have hEq : (1 / 1152 : ℚ) • ∑ g : UVWF4Elem, uvNormalTensor ((uvWF4MatQ g).mulVec n) =
        uvWF4Avg (uvNormalTensor n) := by
      unfold uvWF4Avg
      congr 1
      exact Finset.sum_congr rfl fun g _ => hEquiv g n
    rw [hEq]
    exact thm_u3_euclidean_wf4_kills_dim4_lv_tensor.2.2.2.2 (uvNormalTensor n)
      (fr_normalTensor_trace_zero n)
  have hAxisNorm : ∀ k : Fin 8, frVecNormSq4 (frAxis8 k) = 1 := by
    intro k
    have hZ := congrArg (Int.cast : ℤ → ℚ) (fr_orbit_sums_int.1 k)
    simpa [frVecNormSq4, frAxis8] using hZ
  have hRootNorm : ∀ k : Fin 24, frVecNormSq4 (uvD4RootQ k) = 2 := by
    intro k
    have hZ := congrArg (Int.cast : ℤ → ℚ) (fr_orbit_sums_int.2.2.1 k)
    simpa [frVecNormSq4, uvD4RootQ] using hZ
  have hDiagNorm : ∀ k : Fin 16, frVecNormSq4 (frDiag16 k) = 1 := by
    intro k
    have hZ := congrArg (Int.cast : ℤ → ℚ) (fr_orbit_sums_int.2.2.2.2.1 k)
    simp only [Int.cast_sum, Int.cast_pow, Int.cast_ofNat] at hZ
    have hScale : frVecNormSq4 (frDiag16 k) = (∑ a : Fin 4, ((frDiag16Z k a : ℚ)) ^ 2) / 4 := by
      simp only [frVecNormSq4, frDiag16, div_pow, ← Finset.sum_div]
      congr 1
      norm_num
    rw [hScale, hZ]
    norm_num
  have hAxisAvg : (1 / 8 : ℚ) • ∑ k : Fin 8, uvNormalTensor (frAxis8 k) = 0 := by
    ext i j
    simp only [Matrix.smul_apply, smul_eq_mul, Matrix.sum_apply, Matrix.zero_apply, uvNormalTensor,
      Matrix.of_apply]
    have hEntry : ∀ k : Fin 8,
        4 * frAxis8 k i * frAxis8 k j - (if i = j then ∑ a : Fin 4, (frAxis8 k a) ^ 2 else 0) =
          (((4 * frAxis8Z k i * frAxis8Z k j - if i = j then (1 : ℤ) else 0 : ℤ) : ℚ)) := by
      intro k
      have hk : (∑ a : Fin 4, (frAxis8 k a) ^ 2) = 1 := hAxisNorm k
      rw [hk]
      simp only [frAxis8]
      split_ifs <;> push_cast <;> ring
    simp_rw [hEntry]
    have hZ := congrArg (Int.cast : ℤ → ℚ) (fr_orbit_sums_int.2.1 i j)
    rw [Int.cast_sum] at hZ
    rw [hZ, Int.cast_zero, mul_zero]
  have hRootAvg : (1 / 24 : ℚ) • ∑ k : Fin 24, uvNormalTensor (uvD4RootQ k) = 0 := by
    ext i j
    simp only [Matrix.smul_apply, smul_eq_mul, Matrix.sum_apply, Matrix.zero_apply, uvNormalTensor,
      Matrix.of_apply]
    have hEntry : ∀ k : Fin 24,
        4 * uvD4RootQ k i * uvD4RootQ k j - (if i = j then ∑ a : Fin 4, (uvD4RootQ k a) ^ 2 else 0) =
          (((4 * uvD4Root k i * uvD4Root k j - if i = j then (2 : ℤ) else 0 : ℤ) : ℚ)) := by
      intro k
      have hk : (∑ a : Fin 4, (uvD4RootQ k a) ^ 2) = 2 := hRootNorm k
      rw [hk]
      simp only [uvD4RootQ]
      split_ifs <;> push_cast <;> ring
    simp_rw [hEntry]
    have hZ := congrArg (Int.cast : ℤ → ℚ) (fr_orbit_sums_int.2.2.2.1 i j)
    rw [Int.cast_sum] at hZ
    rw [hZ, Int.cast_zero, mul_zero]
  have hDiagAvg : (1 / 16 : ℚ) • ∑ k : Fin 16, uvNormalTensor (frDiag16 k) = 0 := by
    ext i j
    simp only [Matrix.smul_apply, smul_eq_mul, Matrix.sum_apply, Matrix.zero_apply, uvNormalTensor,
      Matrix.of_apply]
    have hEntry : ∀ k : Fin 16,
        4 * frDiag16 k i * frDiag16 k j - (if i = j then ∑ a : Fin 4, (frDiag16 k a) ^ 2 else 0) =
          (((4 * frDiag16Z k i * frDiag16Z k j - if i = j then (4 : ℤ) else 0 : ℤ) : ℚ)) / 4 := by
      intro k
      have hk : (∑ a : Fin 4, (frDiag16 k a) ^ 2) = 1 := hDiagNorm k
      rw [hk]
      simp only [frDiag16]
      split_ifs <;> push_cast <;> ring
    simp_rw [hEntry, ← Finset.sum_div]
    have hZ := congrArg (Int.cast : ℤ → ℚ) (fr_orbit_sums_int.2.2.2.2.2 i j)
    rw [Int.cast_sum] at hZ
    rw [hZ, Int.cast_zero, zero_div, mul_zero]
  have hShortAvg : (1 / 24 : ℚ) • ∑ k : Fin 24, uvNormalTensor (frShortRoot24 k) = 0 := by
    have hCast : ∀ i : Fin 8, frShortRoot24 (Fin.castAdd 16 i) = frAxis8 i :=
      fun i => by simp [frShortRoot24, i.isLt]
    have hNat : ∀ i : Fin 16, frShortRoot24 (Fin.natAdd 8 i) = frDiag16 i := by
      intro i
      have hNot : ¬ (Fin.natAdd 8 i).val < 8 := by
        show ¬ (8 + i.val < 8)
        omega
      simp [frShortRoot24, hNot]
    have hSplit :
        (∑ k : Fin 24, uvNormalTensor (frShortRoot24 k)) =
        (∑ k : Fin 8, uvNormalTensor (frAxis8 k)) + (∑ k : Fin 16, uvNormalTensor (frDiag16 k)) := by
      change (∑ k : Fin (8 + 16), uvNormalTensor (frShortRoot24 k)) = _
      rw [Fin.sum_univ_add]
      simp only [hCast, hNat]
    have hAxisSum0 : ∑ k : Fin 8, uvNormalTensor (frAxis8 k) = 0 := by
      have h := congrArg ((8 : ℚ) • ·) hAxisAvg
      rw [smul_smul, show (8 : ℚ) * (1 / 8 : ℚ) = 1 by norm_num, one_smul, smul_zero] at h
      exact h
    have hDiagSum0 : ∑ k : Fin 16, uvNormalTensor (frDiag16 k) = 0 := by
      have h := congrArg ((16 : ℚ) • ·) hDiagAvg
      rw [smul_smul, show (16 : ℚ) * (1 / 16 : ℚ) = 1 by norm_num, one_smul, smul_zero] at h
      exact h
    rw [hSplit, hAxisSum0, hDiagSum0, add_zero, smul_zero]
  have hFrobPos : ∀ n : Fin 4 → ℚ,
      frFrobNormSq4 (uvNormalTensor n) = 12 * (frVecNormSq4 n) ^ 2 ∧
      ((∃ a : Fin 4, n a ≠ 0) → 0 < frFrobNormSq4 (uvNormalTensor n)) := by
    intro n
    refine ⟨fr_normalTensor_frob_eq n, ?_⟩
    rintro ⟨a0, ha0⟩
    rw [fr_normalTensor_frob_eq]
    have hqPos : 0 < frVecNormSq4 n := by
      unfold frVecNormSq4
      refine Finset.sum_pos' (fun a _ => sq_nonneg (n a)) ⟨a0, Finset.mem_univ a0, ?_⟩
      exact sq_pos_of_ne_zero ha0
    positivity
  have hVar : ∀ n : Fin 4 → ℚ,
      (1 / 1152 : ℚ) * ∑ g : UVWF4Elem, frFrobNormSq4 (uvNormalTensor ((uvWF4MatQ g).mulVec n)) =
        12 * (frVecNormSq4 n) ^ 2 := by
    intro n
    have hConst : ∀ g : UVWF4Elem,
        frFrobNormSq4 (uvNormalTensor ((uvWF4MatQ g).mulVec n)) = 12 * (frVecNormSq4 n) ^ 2 := by
      intro g
      rw [fr_normalTensor_frob_eq, fr_orth_preserves_normSq (uvWF4MatQ g) (hOrth g) n]
    simp_rw [hConst, Finset.sum_const, Finset.card_univ, nsmul_eq_mul,
      thm_u3_euclidean_wf4_kills_dim4_lv_tensor.1.1]
    push_cast
    ring
  refine ⟨hEquiv, hWF4Zero, ⟨hAxisAvg, hRootAvg, hDiagAvg, hShortAvg⟩, hFrobPos, hVar, ?_, ?_, ?_, ?_⟩
  · intro k
    refine ⟨hAxisNorm k, ?_⟩
    rw [fr_normalTensor_frob_eq, hAxisNorm k]; norm_num
  · intro k
    refine ⟨hRootNorm k, ?_⟩
    rw [fr_normalTensor_frob_eq, hRootNorm k]; norm_num
  · intro k
    refine ⟨hDiagNorm k, ?_⟩
    rw [fr_normalTensor_frob_eq, hDiagNorm k]; norm_num
  · intro k
    by_cases hk : k.val < 8
    · have hEq : frShortRoot24 k = frAxis8 ⟨k.val, hk⟩ := by simp [frShortRoot24, hk]
      rw [hEq]
      exact ⟨hAxisNorm ⟨k.val, hk⟩, by rw [fr_normalTensor_frob_eq, hAxisNorm ⟨k.val, hk⟩]; norm_num⟩
    · have hEq : frShortRoot24 k = frDiag16 ⟨k.val - 8, by omega⟩ := by simp [frShortRoot24, hk]
      rw [hEq]
      exact ⟨hDiagNorm ⟨k.val - 8, by omega⟩, by rw [fr_normalTensor_frob_eq, hDiagNorm ⟨k.val - 8, by omega⟩]; norm_num⟩


/-! ## Section 2: Gate `U3` Lorentz Escape #2 — 4D Euclidean `D_4` `O(p²) + O(p⁴)` Isotropy & Wick Bridge -/

/-- Exact 4D Euclidean `D_4` lattice Laplacian over all `24` roots:
    `L_{D_4}(p) = (1/6) ∑_{r ∈ D_4} (1 - cos(r · p))`. -/
noncomputable def frD4LaplacianR (p : Fin 4 → ℝ) : ℝ :=
  (1 / 6 : ℝ) * ∑ k : Fin 24, (1 - Real.cos (∑ μ : Fin 4, (uvD4Root k μ : ℝ) * p μ))

/-- Equivalent 12-positive-root 4D Euclidean `D_4` lattice Laplacian:
    `L_{D_4}^+(p) = (1/3) ∑_{r ∈ D_4^+} (1 - cos(r · p))`. -/
noncomputable def frD4LaplacianPosR (p : Fin 4 → ℝ) : ℝ :=
  (1 / 3 : ℝ) * ∑ d : Fin 12, (1 - Real.cos (∑ μ : Fin 4, (uvD4Root (uvLineRep d) μ : ℝ) * p μ))

/-- Quadratic `O(p²)` Taylor symbol of `L_{D_4}` over `ℂ`. -/
noncomputable def frD4QuadC (p : Fin 4 → ℂ) : ℂ :=
  (1 / 12 : ℂ) * ∑ k : Fin 24, (∑ μ : Fin 4, (uvD4Root k μ : ℂ) * p μ) ^ 2

/-- Quartic `O(p⁴)` Taylor symbol of `L_{D_4}` over `ℂ`. -/
noncomputable def frD4QuartC (p : Fin 4 → ℂ) : ℂ :=
  -(1 / 144 : ℂ) * ∑ k : Fin 24, (∑ μ : Fin 4, (uvD4Root k μ : ℂ) * p μ) ^ 4

/-- Negative-control quartic `O(p⁴)` Taylor symbol of the hypercubic `ℤ⁴` Laplacian over `ℂ`. -/
noncomputable def frZ4QuartC (p : Fin 4 → ℂ) : ℂ :=
  -(1 / 12 : ℂ) * ∑ μ : Fin 4, (p μ) ^ 4

/-- Wick-rotated complex 4-momentum `p_Wick(ω, k_1, k_2, k_3) = (i ω, k_1, k_2, k_3) ∈ ℂ⁴`. -/
def frWickMom (ω k1 k2 k3 : ℝ) : Fin 4 → ℂ :=
  ![(ω : ℂ) * Complex.I, (k1 : ℂ), (k2 : ℂ), (k3 : ℂ)]

private def frLineAnti (d : Fin 12) : Fin 24 :=
  ⟨((uvLineRep d).val / 4) * 4 + (3 - (uvLineRep d).val % 4), by
    have hlt := (uvLineRep d).isLt
    omega⟩

private def frPairTo24 (x : Fin 12 × Bool) : Fin 24 :=
  if x.2 then frLineAnti x.1 else uvLineRep x.1

private def fr24ToPair (k : Fin 24) : Fin 12 × Bool :=
  let g := k.val / 4
  let r := k.val % 4
  match r with
  | 0 => (⟨2 * g, by have hk := k.isLt; omega⟩, false)
  | 1 => (⟨2 * g + 1, by have hk := k.isLt; omega⟩, false)
  | 2 => (⟨2 * g + 1, by have hk := k.isLt; omega⟩, true)
  | _ => (⟨2 * g, by have hk := k.isLt; omega⟩, true)

private theorem fr_pair_equiv_checks :
    (∀ x : Fin 12 × Bool, fr24ToPair (frPairTo24 x) = x) ∧
    (∀ k : Fin 24, frPairTo24 (fr24ToPair k) = k) ∧
    (∀ (d : Fin 12) (μ : Fin 4), uvD4Root (frLineAnti d) μ = -uvD4Root (uvLineRep d) μ) := by
  decide

private def frD4Mom2 (i j : Fin 4) : ℤ :=
  ∑ k : Fin 24, uvD4Root k i * uvD4Root k j

private def frD4Mom4 (i j a b : Fin 4) : ℤ :=
  ∑ k : Fin 24, uvD4Root k i * uvD4Root k j * uvD4Root k a * uvD4Root k b

private theorem fr_d4_moments_exact :
    (∀ i j : Fin 4, frD4Mom2 i j = if i = j then 12 else 0) ∧
    (∀ i j a b : Fin 4,
      frD4Mom4 i j a b =
        4 * ((if i = j then 1 else 0) * (if a = b then 1 else 0) +
             (if i = a then 1 else 0) * (if j = b then 1 else 0) +
             (if i = b then 1 else 0) * (if j = a then 1 else 0))) ∧
    ((∑ k : Fin 24, (uvD4Root k 0) ^ 6) = 12) ∧
    ((∑ k : Fin 24, (uvD4Root k 0 + uvD4Root k 1) ^ 6) = 144) := by
  decide

private theorem fr_d4_sum_pow2 {R : Type*} [CommRing R] (p : Fin 4 → R) :
    (∑ k : Fin 24, (∑ μ : Fin 4, (uvD4Root k μ : R) * p μ) ^ 2) =
      12 * (p 0 ^ 2 + p 1 ^ 2 + p 2 ^ 2 + p 3 ^ 2) := by
  have hPow2 : ∀ k : Fin 24,
      (∑ μ : Fin 4, (uvD4Root k μ : R) * p μ) ^ 2 =
        ∑ i : Fin 4, ∑ j : Fin 4, ((uvD4Root k i * uvD4Root k j : ℤ) : R) * (p i * p j) := by
    intro k
    rw [sq, Finset.sum_mul]
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun j _ => ?_
    push_cast; ring
  simp_rw [hPow2]
  rw [Finset.sum_comm]
  have hSwap :
      (∑ i : Fin 4, ∑ k : Fin 24, ∑ j : Fin 4,
        ((uvD4Root k i * uvD4Root k j : ℤ) : R) * (p i * p j)) =
      ∑ i : Fin 4, ∑ j : Fin 4,
        ((frD4Mom2 i j : ℤ) : R) * (p i * p j) := by
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun j _ => ?_
    rw [← Finset.sum_mul, ← Int.cast_sum]
    rfl
  rw [hSwap]
  have hEach : ∀ i j : Fin 4,
      ((frD4Mom2 i j : ℤ) : R) * (p i * p j) = if i = j then 12 * (p i * p j) else 0 := by
    intro i j
    rw [fr_d4_moments_exact.1 i j]
    split_ifs <;> simp
  simp_rw [hEach, Finset.sum_ite_eq, Finset.mem_univ, ite_true, Fin.sum_univ_four]
  ring

private theorem fr_d4_sum_pow4 {R : Type*} [CommRing R] (p : Fin 4 → R) :
    (∑ k : Fin 24, (∑ μ : Fin 4, (uvD4Root k μ : R) * p μ) ^ 4) =
      12 * (p 0 ^ 2 + p 1 ^ 2 + p 2 ^ 2 + p 3 ^ 2) ^ 2 := by
  have hPow2 : ∀ f : Fin 4 → R,
      (∑ μ : Fin 4, f μ) ^ 2 = ∑ i : Fin 4, ∑ j : Fin 4, f i * f j := by
    intro f
    rw [sq, Finset.sum_mul]
    refine Finset.sum_congr rfl fun i _ => Finset.mul_sum ..
  have hPow4 : ∀ k : Fin 24,
      (∑ μ : Fin 4, (uvD4Root k μ : R) * p μ) ^ 4 =
        ∑ i : Fin 4, ∑ j : Fin 4, ∑ a : Fin 4, ∑ b : Fin 4,
          ((uvD4Root k i * uvD4Root k j * uvD4Root k a * uvD4Root k b : ℤ) : R) *
            (p i * p j * p a * p b) := by
    intro k
    have h4 : (∑ μ : Fin 4, (uvD4Root k μ : R) * p μ) ^ 4 =
        ((∑ μ : Fin 4, (uvD4Root k μ : R) * p μ) ^ 2) *
          ((∑ μ : Fin 4, (uvD4Root k μ : R) * p μ) ^ 2) := by ring
    rw [h4, hPow2, Finset.sum_mul]
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [Finset.sum_mul]
    refine Finset.sum_congr rfl fun j _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun a _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun b _ => ?_
    push_cast; ring
  simp_rw [hPow4]
  rw [Finset.sum_comm]
  have hSwap :
      (∑ i : Fin 4, ∑ k : Fin 24, ∑ j : Fin 4, ∑ a : Fin 4, ∑ b : Fin 4,
        ((uvD4Root k i * uvD4Root k j * uvD4Root k a * uvD4Root k b : ℤ) : R) *
          (p i * p j * p a * p b)) =
      ∑ i : Fin 4, ∑ j : Fin 4, ∑ a : Fin 4, ∑ b : Fin 4,
        ((frD4Mom4 i j a b : ℤ) : R) * (p i * p j * p a * p b) := by
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun j _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun a _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun b _ => ?_
    rw [← Finset.sum_mul, ← Int.cast_sum]
    rfl
  rw [hSwap]
  have hSplit : ∀ i j a b : Fin 4,
      ((frD4Mom4 i j a b : ℤ) : R) * (p i * p j * p a * p b) =
        4 * ((if i = j then (if a = b then p i * p j * p a * p b else 0) else 0) +
             (if i = a then (if j = b then p i * p j * p a * p b else 0) else 0) +
             (if i = b then (if j = a then p i * p j * p a * p b else 0) else 0)) := by
    intro i j a b
    rw [fr_d4_moments_exact.2.1 i j a b]
    push_cast
    have hIte : ∀ (P Q : Prop) [Decidable P] [Decidable Q] (x : R),
        (if P then (1 : R) else 0) * (if Q then (1 : R) else 0) * x =
          if P then (if Q then x else 0) else 0 := by
      intro P Q _ _ x
      split_ifs <;> simp
    have hDist :
        (4 : R) * ((if i = j then (1 : R) else 0) * (if a = b then (1 : R) else 0) +
                   (if i = a then (1 : R) else 0) * (if j = b then (1 : R) else 0) +
                   (if i = b then (1 : R) else 0) * (if j = a then (1 : R) else 0)) *
          (p i * p j * p a * p b) =
        4 * (((if i = j then (1 : R) else 0) * (if a = b then (1 : R) else 0) * (p i * p j * p a * p b)) +
             ((if i = a then (1 : R) else 0) * (if j = b then (1 : R) else 0) * (p i * p j * p a * p b)) +
             ((if i = b then (1 : R) else 0) * (if j = a then (1 : R) else 0) * (p i * p j * p a * p b))) := by
      ring
    rw [hDist, hIte, hIte, hIte]
  simp_rw [hSplit, ← Finset.mul_sum, Finset.sum_add_distrib]
  have hT1 : (∑ i : Fin 4, ∑ j : Fin 4, ∑ a : Fin 4, ∑ b : Fin 4,
      if i = j then (if a = b then p i * p j * p a * p b else 0) else 0) =
      (∑ i : Fin 4, p i ^ 2) ^ 2 := by
    have hInner : ∀ i j : Fin 4,
        (∑ a : Fin 4, ∑ b : Fin 4,
          if i = j then (if a = b then p i * p j * p a * p b else 0) else 0) =
        if i = j then p i * p j * ∑ a : Fin 4, p a ^ 2 else 0 := by
      intro i j
      by_cases hij : i = j
      · subst hij
        simp only [↓reduceIte, Finset.sum_ite_eq, Finset.mem_univ, Finset.mul_sum]
        refine Finset.sum_congr rfl fun a _ => by ring
      · simp [hij]
    simp_rw [hInner, Finset.sum_ite_eq, Finset.mem_univ, ite_true, ← Finset.sum_mul, sq]
  have hT2 : (∑ i : Fin 4, ∑ j : Fin 4, ∑ a : Fin 4, ∑ b : Fin 4,
      if i = a then (if j = b then p i * p j * p a * p b else 0) else 0) =
      (∑ i : Fin 4, p i ^ 2) ^ 2 := by
    have hInner : ∀ i j : Fin 4,
        (∑ a : Fin 4, ∑ b : Fin 4,
          if i = a then (if j = b then p i * p j * p a * p b else 0) else 0) =
        p i ^ 2 * p j ^ 2 := by
      intro i j
      have hStep : (∑ a : Fin 4, ∑ b : Fin 4,
          if i = a then (if j = b then p i * p j * p a * p b else 0) else 0) =
          ∑ a : Fin 4, if i = a then p i * p j * p a * p j else 0 := by
        refine Finset.sum_congr rfl fun a _ => ?_
        by_cases hia : i = a <;> simp [hia]
      rw [hStep]
      simp only [Finset.sum_ite_eq, Finset.mem_univ, ↓reduceIte]
      ring
    simp_rw [hInner, ← Finset.mul_sum, ← Finset.sum_mul, sq]
  have hT3 : (∑ i : Fin 4, ∑ j : Fin 4, ∑ a : Fin 4, ∑ b : Fin 4,
      if i = b then (if j = a then p i * p j * p a * p b else 0) else 0) =
      (∑ i : Fin 4, p i ^ 2) ^ 2 := by
    have hInner : ∀ i j : Fin 4,
        (∑ a : Fin 4, ∑ b : Fin 4,
          if i = b then (if j = a then p i * p j * p a * p b else 0) else 0) =
        p i ^ 2 * p j ^ 2 := by
      intro i j
      have hStep : (∑ a : Fin 4, ∑ b : Fin 4,
          if i = b then (if j = a then p i * p j * p a * p b else 0) else 0) =
          ∑ a : Fin 4, if j = a then p i * p j * p a * p i else 0 := by
        refine Finset.sum_congr rfl fun a _ => ?_
        simp only [Finset.sum_ite_eq, Finset.mem_univ, ↓reduceIte]
      rw [hStep]
      simp only [Finset.sum_ite_eq, Finset.mem_univ, ↓reduceIte]
      ring
    simp_rw [hInner, ← Finset.mul_sum, ← Finset.sum_mul, sq]
  rw [hT1, hT2, hT3, Fin.sum_univ_four]
  ring

private theorem fr_nonneg_of_hasDerivAt_nonneg (g g' : ℝ → ℝ) (hg0 : g 0 = 0)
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

private theorem fr_one_sub_cos_taylor4_bounds (x : ℝ) :
    0 ≤ (1 - Real.cos x) - (x ^ 2 / 2 - x ^ 4 / 24) ∧
    (1 - Real.cos x) - (x ^ 2 / 2 - x ^ 4 / 24) ≤ x ^ 6 / 720 := by
  have hCosLe1 : ∀ t : ℝ, Real.cos t ≤ 1 := fun t => by
    have h := Real.sin_sq_add_cos_sq t
    nlinarith [sq_nonneg (Real.sin t)]
  have hg1 : ∀ t : ℝ, 0 ≤ t → 0 ≤ t - Real.sin t :=
    fr_nonneg_of_hasDerivAt_nonneg
      (fun t => t - Real.sin t) (fun t => 1 - Real.cos t) (by simp)
      (fun t => (hasDerivAt_id t).sub (Real.hasDerivAt_sin t))
      (fun t _ => by linarith [hCosLe1 t])
  have hg2 : ∀ t : ℝ, 0 ≤ t → 0 ≤ t ^ 2 / 2 - (1 - Real.cos t) :=
    fr_nonneg_of_hasDerivAt_nonneg
      (fun t => t ^ 2 / 2 - (1 - Real.cos t)) (fun t => t - Real.sin t) (by simp)
      (fun t => by
        have h := ((hasDerivAt_pow 2 t).div_const 2).sub
          ((hasDerivAt_const t (1 : ℝ)).sub (Real.hasDerivAt_cos t))
        refine h.congr_deriv ?_
        simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]; ring)
      hg1
  have hg3 : ∀ t : ℝ, 0 ≤ t → 0 ≤ Real.sin t - t + t ^ 3 / 6 :=
    fr_nonneg_of_hasDerivAt_nonneg
      (fun t => Real.sin t - t + t ^ 3 / 6) (fun t => t ^ 2 / 2 - (1 - Real.cos t)) (by simp)
      (fun t => by
        have h := ((Real.hasDerivAt_sin t).sub (hasDerivAt_id t)).add
          ((hasDerivAt_pow 3 t).div_const 6)
        refine h.congr_deriv ?_
        simp only [Nat.cast_ofNat, Nat.reduceSub]; ring)
      hg2
  have hg4 : ∀ t : ℝ, 0 ≤ t → 0 ≤ (1 - Real.cos t) - (t ^ 2 / 2 - t ^ 4 / 24) :=
    fr_nonneg_of_hasDerivAt_nonneg
      (fun t => (1 - Real.cos t) - (t ^ 2 / 2 - t ^ 4 / 24))
      (fun t => Real.sin t - t + t ^ 3 / 6) (by simp)
      (fun t => by
        have h := ((hasDerivAt_const t (1 : ℝ)).sub (Real.hasDerivAt_cos t)).sub
          (((hasDerivAt_pow 2 t).div_const 2).sub ((hasDerivAt_pow 4 t).div_const 24))
        refine h.congr_deriv ?_
        simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]; ring)
      hg3
  have hg5 : ∀ t : ℝ, 0 ≤ t → 0 ≤ t - t ^ 3 / 6 + t ^ 5 / 120 - Real.sin t :=
    fr_nonneg_of_hasDerivAt_nonneg
      (fun t => t - t ^ 3 / 6 + t ^ 5 / 120 - Real.sin t)
      (fun t => (1 - Real.cos t) - (t ^ 2 / 2 - t ^ 4 / 24)) (by simp)
      (fun t => by
        have h := (((hasDerivAt_id t).sub ((hasDerivAt_pow 3 t).div_const 6)).add
          ((hasDerivAt_pow 5 t).div_const 120)).sub (Real.hasDerivAt_sin t)
        refine h.congr_deriv ?_
        simp only [Nat.cast_ofNat, Nat.reduceSub]; ring)
      hg4
  have hg6 : ∀ t : ℝ, 0 ≤ t → 0 ≤ (t ^ 2 / 2 - t ^ 4 / 24 + t ^ 6 / 720) - (1 - Real.cos t) :=
    fr_nonneg_of_hasDerivAt_nonneg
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

/-- Headline 2 (`Gate U3` Lorentz Escape #2):
    For the 4D Euclidean `D_4` lattice Laplacian
    `L_{D_4}(p) = (1/6) ∑_{r ∈ D_4} (1 - cos(r · p)) = (1/3) ∑_{r ∈ D_4^+} (1 - cos(r · p))`:
    1. Exact 24-root to 12-positive-root equivalence `frD4LaplacianR p = frD4LaplacianPosR p`;
    2. Exact `SO(4)` isotropy of BOTH the `O(p²)` symbol (`= p_0² + p_1² + p_2² + p_3²`) AND the
       `O(p⁴)` symbol (`= -(1/12) (p_0² + p_1² + p_2² + p_3²)²`, ZERO `∑ p_μ⁴` rotational breaking);
    3. Unconditional real-analytic `O(p⁶)` Taylor remainder envelope for ALL `p : Fin 4 → ℝ`:
       `0 ≤ L_{D_4}(p) - (|p|² - |p|⁴ / 12) ≤ (1 / 4320) ∑_{r ∈ D_4} (r · p)⁶`;
    4. Analytic Wick continuation `p_0 ↦ i ω` yields an exact Lorentz-invariant `O(p²) + O(a² p⁴)`
       dispersion `(-ω² + |k|²) - (a²/12)(-ω² + |k|²)²` vanishing identically on the light cone
       `ω² = k_1² + k_2² + k_3²` (zero `O(1)` and `O(a²)` Collins-Perez speed shifts);
    5. Sharp contrast: `D_4` first breaks isotropy at `O(a⁴ p⁶)` (`144 ≠ 12 · 8` between `(1,1,0,0)`
       and `(1,0,0,0)`), whereas hypercubic `ℤ⁴` already breaks isotropy at `O(a² p⁴)`. -/
theorem thm_u3_euclidean_os_wick_isotropic_dispersion :
    (∀ p : Fin 4 → ℝ, frD4LaplacianR p = frD4LaplacianPosR p) ∧
    (∀ p : Fin 4 → ℂ,
      frD4QuadC p = p 0 ^ 2 + p 1 ^ 2 + p 2 ^ 2 + p 3 ^ 2 ∧
      frD4QuartC p = -(1 / 12 : ℂ) * (p 0 ^ 2 + p 1 ^ 2 + p 2 ^ 2 + p 3 ^ 2) ^ 2) ∧
    (∀ p : Fin 4 → ℝ,
      let p2 := p 0 ^ 2 + p 1 ^ 2 + p 2 ^ 2 + p 3 ^ 2
      0 ≤ frD4LaplacianR p - (p2 - (1 / 12 : ℝ) * p2 ^ 2) ∧
      frD4LaplacianR p - (p2 - (1 / 12 : ℝ) * p2 ^ 2) ≤
        (1 / 4320 : ℝ) * ∑ k : Fin 24, (∑ μ : Fin 4, (uvD4Root k μ : ℝ) * p μ) ^ 6) ∧
    (∀ (a ω k1 k2 k3 : ℝ),
      let pW := frWickMom ω k1 k2 k3
      let s : ℂ := -((ω : ℂ) ^ 2) + (k1 : ℂ) ^ 2 + (k2 : ℂ) ^ 2 + (k3 : ℂ) ^ 2
      frD4QuadC pW = s ∧
      frD4QuartC pW = -(1 / 12 : ℂ) * s ^ 2 ∧
      frD4QuadC pW + ((a ^ 2 : ℝ) : ℂ) * frD4QuartC pW = s * (1 - ((a ^ 2 : ℝ) : ℂ) / 12 * s) ∧
      (ω ^ 2 = k1 ^ 2 + k2 ^ 2 + k3 ^ 2 →
        frD4QuadC pW + ((a ^ 2 : ℝ) : ℂ) * frD4QuartC pW = 0)) ∧
    ((∑ k : Fin 24, (uvD4Root k 0) ^ 6) = 12 ∧
      (∑ k : Fin 24, (uvD4Root k 0 + uvD4Root k 1) ^ 6) = 144 ∧
      (144 : ℤ) ≠ 12 * 8 ∧
      frZ4QuartC ![1, 1, 0, 0] ≠ -(1 / 12 : ℂ) * ((1 : ℂ) ^ 2 + 1 ^ 2 + 0 ^ 2 + 0 ^ 2) ^ 2) := by
  let ePair : Fin 12 × Bool ≃ Fin 24 :=
    ⟨frPairTo24, fr24ToPair, fr_pair_equiv_checks.1, fr_pair_equiv_checks.2.1⟩
  have hLapEq : ∀ p : Fin 4 → ℝ, frD4LaplacianR p = frD4LaplacianPosR p := by
    intro p
    unfold frD4LaplacianR frD4LaplacianPosR
    have hReindex :
        (∑ k : Fin 24, (1 - Real.cos (∑ μ : Fin 4, (uvD4Root k μ : ℝ) * p μ))) =
        ∑ x : Fin 12 × Bool,
          (1 - Real.cos (∑ μ : Fin 4, (uvD4Root (frPairTo24 x) μ : ℝ) * p μ)) := by
      exact (Fintype.sum_equiv ePair _ _ fun _ => rfl).symm
    rw [hReindex, Fintype.sum_prod_type]
    have hPairTerm : ∀ d : Fin 12,
        (∑ b : Bool, (1 - Real.cos (∑ μ : Fin 4, (uvD4Root (frPairTo24 (d, b)) μ : ℝ) * p μ))) =
        2 * (1 - Real.cos (∑ μ : Fin 4, (uvD4Root (uvLineRep d) μ : ℝ) * p μ)) := by
      intro d
      rw [Fintype.sum_bool]
      have hNegDot : (∑ μ : Fin 4, (uvD4Root (frLineAnti d) μ : ℝ) * p μ) =
          -(∑ μ : Fin 4, (uvD4Root (uvLineRep d) μ : ℝ) * p μ) := by
        rw [← Finset.sum_neg_distrib]
        refine Finset.sum_congr rfl fun μ _ => ?_
        rw [fr_pair_equiv_checks.2.2 d μ]
        push_cast; ring
      simp only [frPairTo24, ↓reduceIte, Bool.false_eq_true, hNegDot, Real.cos_neg]
      ring
    simp_rw [hPairTerm, ← Finset.mul_sum]
    ring
  have hSyms : ∀ p : Fin 4 → ℂ,
      frD4QuadC p = p 0 ^ 2 + p 1 ^ 2 + p 2 ^ 2 + p 3 ^ 2 ∧
      frD4QuartC p = -(1 / 12 : ℂ) * (p 0 ^ 2 + p 1 ^ 2 + p 2 ^ 2 + p 3 ^ 2) ^ 2 := by
    intro p
    constructor
    · unfold frD4QuadC; rw [fr_d4_sum_pow2]; ring
    · unfold frD4QuartC; rw [fr_d4_sum_pow4]; ring
  have hRealBound : ∀ p : Fin 4 → ℝ,
      let p2 := p 0 ^ 2 + p 1 ^ 2 + p 2 ^ 2 + p 3 ^ 2
      0 ≤ frD4LaplacianR p - (p2 - (1 / 12 : ℝ) * p2 ^ 2) ∧
      frD4LaplacianR p - (p2 - (1 / 12 : ℝ) * p2 ^ 2) ≤
        (1 / 4320 : ℝ) * ∑ k : Fin 24, (∑ μ : Fin 4, (uvD4Root k μ : ℝ) * p μ) ^ 6 := by
    intro p p2
    have hDiffEq :
        frD4LaplacianR p - (p2 - (1 / 12 : ℝ) * p2 ^ 2) =
        (1 / 6 : ℝ) * ∑ k : Fin 24,
          ((1 - Real.cos (∑ μ : Fin 4, (uvD4Root k μ : ℝ) * p μ)) -
            ((∑ μ : Fin 4, (uvD4Root k μ : ℝ) * p μ) ^ 2 / 2 -
              (∑ μ : Fin 4, (uvD4Root k μ : ℝ) * p μ) ^ 4 / 24)) := by
      have h2R := fr_d4_sum_pow2 (R := ℝ) p
      have h4R := fr_d4_sum_pow4 (R := ℝ) p
      simp only [Finset.sum_sub_distrib, ← Finset.sum_div, h2R, h4R, frD4LaplacianR]
      dsimp only [p2]
      ring
    rw [hDiffEq]
    constructor
    · apply mul_nonneg (by norm_num)
      exact Finset.sum_nonneg fun k _ => (fr_one_sub_cos_taylor4_bounds _).1
    · have hSumLe :
          (∑ k : Fin 24,
            ((1 - Real.cos (∑ μ : Fin 4, (uvD4Root k μ : ℝ) * p μ)) -
              ((∑ μ : Fin 4, (uvD4Root k μ : ℝ) * p μ) ^ 2 / 2 -
                (∑ μ : Fin 4, (uvD4Root k μ : ℝ) * p μ) ^ 4 / 24))) ≤
          ∑ k : Fin 24, (∑ μ : Fin 4, (uvD4Root k μ : ℝ) * p μ) ^ 6 / 720 :=
        Finset.sum_le_sum fun k _ => (fr_one_sub_cos_taylor4_bounds _).2
      rw [← Finset.sum_div] at hSumLe
      have hMul := mul_le_mul_of_nonneg_left hSumLe (by norm_num : (0 : ℝ) ≤ 1 / 6)
      linarith
  have hWick : ∀ (a ω k1 k2 k3 : ℝ),
      let pW := frWickMom ω k1 k2 k3
      let s : ℂ := -((ω : ℂ) ^ 2) + (k1 : ℂ) ^ 2 + (k2 : ℂ) ^ 2 + (k3 : ℂ) ^ 2
      frD4QuadC pW = s ∧
      frD4QuartC pW = -(1 / 12 : ℂ) * s ^ 2 ∧
      frD4QuadC pW + ((a ^ 2 : ℝ) : ℂ) * frD4QuartC pW = s * (1 - ((a ^ 2 : ℝ) : ℂ) / 12 * s) ∧
      (ω ^ 2 = k1 ^ 2 + k2 ^ 2 + k3 ^ 2 →
        frD4QuadC pW + ((a ^ 2 : ℝ) : ℂ) * frD4QuartC pW = 0) := by
    intro a ω k1 k2 k3 pW s
    have hP2 : pW 0 ^ 2 + pW 1 ^ 2 + pW 2 ^ 2 + pW 3 ^ 2 = s := by
      simp only [pW, s, frWickMom]
      change ((ω : ℂ) * Complex.I) ^ 2 + (k1 : ℂ) ^ 2 + (k2 : ℂ) ^ 2 + (k3 : ℂ) ^ 2 =
        -((ω : ℂ) ^ 2) + (k1 : ℂ) ^ 2 + (k2 : ℂ) ^ 2 + (k3 : ℂ) ^ 2
      have hI2 : ((ω : ℂ) * Complex.I) ^ 2 = -((ω : ℂ) ^ 2) := by
        calc ((ω : ℂ) * Complex.I) ^ 2 = (ω : ℂ) ^ 2 * (Complex.I * Complex.I) := by ring
          _ = (ω : ℂ) ^ 2 * (-1) := by rw [Complex.I_mul_I]
          _ = -((ω : ℂ) ^ 2) := by ring
      rw [hI2]
    have hQ := (hSyms pW).1
    have hQ4 := (hSyms pW).2
    rw [hP2] at hQ hQ4
    refine ⟨hQ, hQ4, ?_, ?_⟩
    · rw [hQ, hQ4]; ring
    · intro hLC
      rw [hQ, hQ4]
      have hs0 : s = 0 := by
        have hC : ((ω ^ 2 : ℝ) : ℂ) = ((k1 ^ 2 + k2 ^ 2 + k3 ^ 2 : ℝ) : ℂ) :=
          congrArg (Complex.ofReal : ℝ → ℂ) hLC
        push_cast at hC
        simp only [s]
        linear_combination -hC
      rw [hs0]; ring
  have hZ4Fail : frZ4QuartC ![1, 1, 0, 0] ≠
      -(1 / 12 : ℂ) * ((1 : ℂ) ^ 2 + 1 ^ 2 + 0 ^ 2 + 0 ^ 2) ^ 2 := by
    simp [frZ4QuartC, Fin.sum_univ_four]
    norm_num
  exact ⟨hLapEq, hSyms, hRealBound, hWick,
    ⟨fr_d4_moments_exact.2.2.1, fr_d4_moments_exact.2.2.2, by decide, hZ4Fail⟩⟩


/-! ## Section 3: Frontier `F-1` — `D_4` Polymer Cluster Convergence & `O(a⁴)` Symanzik RG Scaling -/

/-- Exact 4th-moment `O(a²)` rotational-breaking Symanzik tensor defect
    `M^{(4)}_{iiii} - 3 M^{(4)}_{iijj}` on any 4D lattice root set. -/
def frSymanzikRotDefect (roots : List Vec4) (i j : Fin 4) : ℤ :=
  moment4 roots i i i i - 3 * moment4 roots i i j j

/-- Exact `D_4` BFS plaquette-polymer geometric growth base `R_D4 = 10¹⁰ / 9⁹ ∈ ℚ`. -/
def frD4PolymerBaseR : ℚ := (10 ^ 10 : ℚ) / (9 ^ 9 : ℚ)

/-- Exact `D_4` triangular-plaquette link-incompatibility factor `1 + 3 × 7 = 22`
    (1 self-triangle plus 3 edges × 7 distinct link-sharing triangles per edge). -/
def frD4IncompatFactor : ℚ := 22

/-- Certified `SU(2)` 4D `D_4` baseline `L^∞` Kotecky-Preiss threshold `9335 / 10⁶`. -/
def frBetaKpOldSU2 : ℚ := 9335 / 1000000

/-- Certified `SU(3)` 4D `D_4` baseline `L^∞` Kotecky-Preiss threshold `9328 / 10⁶`. -/
def frBetaKpOldSU3 : ℚ := 9328 / 1000000

/-- Certified `SU(2)` 4D `D_4` 1D-axial single-link chordal ceiling upper bracket `274292 / 10⁶`. -/
def frBetaChordalCeilingSU2 : ℚ := 274292 / 1000000

/-- Certified `SU(2)` 4D `D_4` 4-dir `Alt-x0+planes` chordal threshold `274566 / 10⁶`. -/
def frBetaAlt4DirSU2 : ℚ := 274566 / 1000000

/-- Certified `SU(2)` 4D `D_4` 1D-axial 2-link wedge Dobrushin threshold `277274 / 10⁶`. -/
def frBetaWedge2LinkSU2 : ℚ := 277274 / 1000000

/-- Certified `SU(3)` 4D `D_4` 4-dir Dobrushin threshold `546000 / 10⁶`. -/
def frBetaAlt4DirSU3 : ℚ := 546000 / 1000000

/-- Exact 1-loop pure `SU(N_c)` Yang-Mills beta-function coefficient `b_0(N_c) = 11 N_c / (48 π²)`. -/
noncomputable def frYmBeta0 (Nc : ℕ) : ℝ :=
  (11 * (Nc : ℝ)) / (48 * Real.pi ^ 2)

private theorem fr_d4_choose_geom_bound (n : ℕ) (hn : n ≥ 1) :
    (9 ^ 9) ^ (n - 1) * natChoose (10 * n - 1) (n - 1) ≤ (10 ^ 10) ^ (n - 1) := by
  induction n with
  | zero => omega
  | succ m ih =>
    cases m with
    | zero =>
      have h0 : natChoose 9 0 = 1 := thm_mg_bfs_polymer_step_ratio_all_n.2.2.2.1
      simp [h0]
    | succ k =>
      have hm : k + 1 ≥ 1 := by omega
      have hPrev := ih hm
      have hStep := thm_mg_bfs_polymer_step_ratio_all_n.2.2.1 (k + 1) hm
      have hE1 : (k + 1 + 1) - 1 = (k + 1 - 1) + 1 := by omega
      rw [hE1, Nat.pow_succ (9 ^ 9), Nat.pow_succ (10 ^ 10)]
      have h1 : (9 ^ 9) ^ (k + 1 - 1) * (9 ^ 9 * natChoose (10 * (k + 1 + 1) - 1) (k + 1)) ≤
          (9 ^ 9) ^ (k + 1 - 1) * (10 ^ 10 * natChoose (10 * (k + 1) - 1) (k + 1 - 1)) :=
        Nat.mul_le_mul_left _ (Nat.le_of_lt hStep)
      have h2 : (9 ^ 9) ^ (k + 1 - 1) * (10 ^ 10 * natChoose (10 * (k + 1) - 1) (k + 1 - 1)) ≤
          (10 ^ 10) ^ (k + 1 - 1) * 10 ^ 10 := by
        have hRew : (9 ^ 9) ^ (k + 1 - 1) * (10 ^ 10 * natChoose (10 * (k + 1) - 1) (k + 1 - 1)) =
            ((9 ^ 9) ^ (k + 1 - 1) * natChoose (10 * (k + 1) - 1) (k + 1 - 1)) * 10 ^ 10 := by
          ring
        rw [hRew]
        exact Nat.mul_le_mul_right _ hPrev
      have hL : (9 ^ 9) ^ (k + 1 - 1) * 9 ^ 9 * natChoose (10 * (k + 1 + 1) - 1) (k + 1 - 1 + 1) =
          (9 ^ 9) ^ (k + 1 - 1) * (9 ^ 9 * natChoose (10 * (k + 1 + 1) - 1) (k + 1)) := by
        have hkEq : k + 1 - 1 + 1 = k + 1 := by omega
        rw [hkEq, Nat.mul_assoc]
      rw [hL]
      exact Nat.le_trans h1 h2

private theorem fr_d4_choose_rat_bound (n : ℕ) (hn : n ≥ 1) :
    (natChoose (10 * n - 1) (n - 1) : ℚ) ≤ frD4PolymerBaseR ^ (n - 1) := by
  have hNat := fr_d4_choose_geom_bound n hn
  have hQ : (((9 ^ 9) ^ (n - 1) * natChoose (10 * n - 1) (n - 1) : ℕ) : ℚ) ≤
      (((10 ^ 10) ^ (n - 1) : ℕ) : ℚ) := Nat.cast_le.mpr hNat
  push_cast at hQ
  have hDenPos : (0 : ℚ) < ((9 : ℚ) ^ 9) ^ (n - 1) := by positivity
  unfold frD4PolymerBaseR
  rw [div_pow, ← div_one (natChoose (10 * n - 1) (n - 1) : ℚ),
    div_le_div_iff₀ (by norm_num : (0 : ℚ) < 1) hDenPos]
  rw [mul_comm, mul_one]
  exact hQ

private theorem fr_geom_sum_eq_rat (q : ℚ) (M : ℕ) :
    (1 - q) * ∑ k ∈ Finset.range M, q ^ k = 1 - q ^ M := by
  induction M with
  | zero => simp
  | succ m ih =>
    rw [Finset.sum_range_succ, mul_add, ih, pow_succ]
    ring

private theorem fr_geom_sum_le_rat (q : ℚ) (hq0 : 0 ≤ q) (hq1 : q < 1) (M : ℕ) :
    (∑ k ∈ Finset.range M, q ^ k) ≤ 1 / (1 - q) := by
  have h1q : 0 < 1 - q := by linarith
  have hEq := fr_geom_sum_eq_rat q M
  have hPowNonneg : 0 ≤ q ^ M := pow_nonneg hq0 M
  rw [← div_one (∑ k ∈ Finset.range M, q ^ k), div_le_div_iff₀ (by norm_num : (0 : ℚ) < 1) h1q]
  rw [mul_comm, mul_one, hEq]
  linarith

/-- Headline 3 (`Frontier F-1` Polymer Cluster Convergence & `O(a⁴)` Symanzik RG Identity):
    1. Global `∀ n ≥ 1` `D_4` polymer-count majorant `C(10n - 1, n - 1) ≤ (10¹⁰ / 9⁹)^{n-1}`
       derived from `Vibe.D4MassGap.thm_mg_bfs_polymer_step_ratio_all_n`, paired with the minimal
       closed-surface tetrahedron count `C_4(Δ) = 3` (`thm_mg_d4_tetrahedra_per_triangle_eq_3`)
       and the exact `D_4` triangular link-incompatibility factor `frD4IncompatFactor = 22 =
       1 + 3 × (8 - 1)` bridged to `thm_d4_triangular_plaquette_geometry`;
    2. Exact finite-horizon Kotecky-Preiss convergence bounds over `ℚ` WITH factor `22` for BOTH
       general (`n ≥ 1`) polymers and closed-surface gauge polymers (`n ≥ 4`, using exact
       `C_4(Δ) = 3` at `n = 4` and `C(10n - 1, n - 1)` for `n ≥ 5`), with an explicit rational
       witness (`ρ = 1/50`, `c = 1/10`) proving strict closed-surface `n ≥ 4` advantage over
       `n ≥ 1` KP (`22 * (3 ρ⁴ + R_D4⁴ ρ⁵ / (1 - R_D4 ρ)) < 1/10 < 22 ρ / (1 - R_D4 ρ)`);
    3. Exact vanishing of the `O(a²)` rotational-breaking Symanzik counterterm on 4D `D_4`
       (`frSymanzikRotDefect d4Roots i j = 0`) vs nonzero breaking on `ℤ⁴` (`= 2 ≠ 0`), yielding
       1-step scale-`L` (`L ≥ 2`) block-spin RG suppression `(1/L⁴)/(1/L²) = 1/L²` (`1/16` vs `1/4`
       at `L = 2`), plus exact continuum coupling matching
       `mlCKinPrimal μ ν * (N_c / g²) = (2 N_c) / g²` bridged directly to `mlCKinPrimal = 2`,
       positive 1-loop asymptotic-freedom coefficient `b_0(N_c) = 11 N_c / (48 π²) > 0`, and named
       certified rational threshold ratios bridged to `Vibe.D4MassGapExt`.
    **Honest Tier C Boundary:** Finite-`β` cluster/Dobrushin convergence (`SU(2): β_c ≈ 0.285`,
    `SU(3): β_c ≈ 0.563`) does NOT cross the bulk crossover to `β → ∞`; closing the scaling gap
    `[β_c, β_scaling]` remains the open 4D continuum Yang-Mills Millennium problem. -/
theorem thm_f1_d4_polymer_cluster_and_rg_contraction :
    (∀ n : ℕ, n ≥ 1 →
      (9 ^ 9) ^ (n - 1) * natChoose (10 * n - 1) (n - 1) ≤ (10 ^ 10) ^ (n - 1) ∧
      (natChoose (10 * n - 1) (n - 1) : ℚ) ≤ frD4PolymerBaseR ^ (n - 1)) ∧
    ((∀ r1 ∈ d4Roots, ∀ r2 ∈ d4Roots, dot4 r1 r2 = 1 → (d4TetCompletions r1 r2).length = 3) ∧
      d4Roots.all (fun r => d4SharedTrianglesPerLink r == 8) = true ∧
      (1 + 3 * (8 - 1) : ℚ) = frD4IncompatFactor) ∧
    (∀ (ρ : ℚ), 0 ≤ ρ → frD4PolymerBaseR * ρ < 1 → ∀ M : ℕ,
      frD4IncompatFactor *
        (∑ k ∈ Finset.range M, (natChoose (10 * (k + 1) - 1) k : ℚ) * ρ ^ (k + 1)) ≤
        frD4IncompatFactor * ρ / (1 - frD4PolymerBaseR * ρ) ∧
      frD4IncompatFactor *
        (3 * ρ ^ 4 + ∑ k ∈ Finset.range M, (natChoose (10 * (k + 5) - 1) (k + 4) : ℚ) * ρ ^ (k + 5)) ≤
        frD4IncompatFactor * (3 * ρ ^ 4 + (frD4PolymerBaseR ^ 4 * ρ ^ 5) / (1 - frD4PolymerBaseR * ρ))) ∧
    (frD4PolymerBaseR * (1 / 50 : ℚ) < 1 ∧
      frD4IncompatFactor *
        (3 * (1 / 50 : ℚ) ^ 4 +
          (frD4PolymerBaseR ^ 4 * (1 / 50 : ℚ) ^ 5) / (1 - frD4PolymerBaseR * (1 / 50 : ℚ))) <
        (1 / 10 : ℚ) ∧
      (1 / 10 : ℚ) <
        frD4IncompatFactor * (1 / 50 : ℚ) / (1 - frD4PolymerBaseR * (1 / 50 : ℚ))) ∧
    ((∀ i j : Fin 4, i ≠ j → frSymanzikRotDefect d4Roots i j = 0) ∧
      (∀ i j : Fin 4, i ≠ j → frSymanzikRotDefect z4Roots i j = 2 ∧ frSymanzikRotDefect z4Roots i j ≠ 0)) ∧
    (∀ (L : ℚ), 2 ≤ L → ∀ k : ℕ,
      (1 / L ^ 4) / (1 / L ^ 2) = 1 / L ^ 2 ∧
      (1 / L ^ 4) ^ k = (1 / L ^ 2) ^ k * (1 / L ^ 2) ^ k ∧
      (1 / L ^ 4 : ℚ) < 1 / L ^ 2) ∧
    ((∀ μ ν : Fin 4, μ < ν → mlCKinPrimal μ ν = 2) ∧
      (∀ (Nc : ℕ), Nc ≥ 1 → 0 < frYmBeta0 Nc) ∧
      (∀ (μ ν : Fin 4), μ < ν → ∀ (Nc : ℕ) (gSq : ℝ), 0 < gSq →
        mlCKinPrimal μ ν * ((Nc : ℝ) / gSq) = (2 * (Nc : ℝ)) / gSq) ∧
      (ZSqrt7.mul ⟨-1, 1⟩ mgLambda11 = ZSqrt7.ofInt 24 ∧
        frBetaChordalCeilingSU2 < frBetaAlt4DirSU2 ∧
        frBetaAlt4DirSU2 < frBetaWedge2LinkSU2 ∧
        (2970 / 100 : ℚ) * frBetaKpOldSU2 < frBetaWedge2LinkSU2 ∧
        (5853 / 100 : ℚ) * frBetaKpOldSU3 < frBetaAlt4DirSU3)) := by
  have hTet3 : ∀ r1 ∈ d4Roots, ∀ r2 ∈ d4Roots, dot4 r1 r2 = 1 → (d4TetCompletions r1 r2).length = 3 :=
    fun r1 hr1 r2 hr2 hdot => (thm_mg_d4_tetrahedra_per_triangle_eq_3.1 r1 hr1 r2 hr2 hdot).1
  have hIncompat22 :
      d4Roots.all (fun r => d4SharedTrianglesPerLink r == 8) = true ∧
      (1 + 3 * (8 - 1) : ℚ) = frD4IncompatFactor :=
    ⟨thm_d4_triangular_plaquette_geometry.1, by unfold frD4IncompatFactor; norm_num⟩
  have hKP : ∀ (ρ : ℚ), 0 ≤ ρ → frD4PolymerBaseR * ρ < 1 → ∀ M : ℕ,
      frD4IncompatFactor *
        (∑ k ∈ Finset.range M, (natChoose (10 * (k + 1) - 1) k : ℚ) * ρ ^ (k + 1)) ≤
        frD4IncompatFactor * ρ / (1 - frD4PolymerBaseR * ρ) ∧
      frD4IncompatFactor *
        (3 * ρ ^ 4 + ∑ k ∈ Finset.range M, (natChoose (10 * (k + 5) - 1) (k + 4) : ℚ) * ρ ^ (k + 5)) ≤
        frD4IncompatFactor * (3 * ρ ^ 4 + (frD4PolymerBaseR ^ 4 * ρ ^ 5) / (1 - frD4PolymerBaseR * ρ)) := by
    intro ρ hρ0 hRρ M
    have hR0 : (0 : ℚ) ≤ frD4PolymerBaseR := by unfold frD4PolymerBaseR; positivity
    have hIncompat0 : (0 : ℚ) ≤ frD4IncompatFactor := by unfold frD4IncompatFactor; norm_num
    have hq0 : 0 ≤ frD4PolymerBaseR * ρ := mul_nonneg hR0 hρ0
    have hGeom := fr_geom_sum_le_rat (frD4PolymerBaseR * ρ) hq0 hRρ M
    constructor
    · have hTerm1 : ∀ k ∈ Finset.range M,
          (natChoose (10 * (k + 1) - 1) k : ℚ) * ρ ^ (k + 1) ≤
            ρ * (frD4PolymerBaseR * ρ) ^ k := by
        intro k _
        have hCh := fr_d4_choose_rat_bound (k + 1) (by omega)
        have hSub : (k + 1) - 1 = k := by omega
        rw [hSub] at hCh
        have hMul := mul_le_mul_of_nonneg_right hCh (pow_nonneg hρ0 (k + 1))
        calc (natChoose (10 * (k + 1) - 1) k : ℚ) * ρ ^ (k + 1)
            ≤ frD4PolymerBaseR ^ k * ρ ^ (k + 1) := hMul
          _ = ρ * (frD4PolymerBaseR * ρ) ^ k := by rw [pow_succ, mul_pow]; ring
      have hSum := Finset.sum_le_sum hTerm1
      rw [← Finset.mul_sum] at hSum
      have hBound := mul_le_mul_of_nonneg_left hGeom hρ0
      have hBase : (∑ k ∈ Finset.range M, (natChoose (10 * (k + 1) - 1) k : ℚ) * ρ ^ (k + 1)) ≤
          ρ / (1 - frD4PolymerBaseR * ρ) :=
        calc (∑ k ∈ Finset.range M, (natChoose (10 * (k + 1) - 1) k : ℚ) * ρ ^ (k + 1))
            ≤ ρ * ∑ k ∈ Finset.range M, (frD4PolymerBaseR * ρ) ^ k := hSum
          _ ≤ ρ * (1 / (1 - frD4PolymerBaseR * ρ)) := hBound
          _ = ρ / (1 - frD4PolymerBaseR * ρ) := by ring
      calc frD4IncompatFactor *
            (∑ k ∈ Finset.range M, (natChoose (10 * (k + 1) - 1) k : ℚ) * ρ ^ (k + 1))
          ≤ frD4IncompatFactor * (ρ / (1 - frD4PolymerBaseR * ρ)) :=
              mul_le_mul_of_nonneg_left hBase hIncompat0
        _ = frD4IncompatFactor * ρ / (1 - frD4PolymerBaseR * ρ) := by ring
    · have hTerm5 : ∀ k ∈ Finset.range M,
          (natChoose (10 * (k + 5) - 1) (k + 4) : ℚ) * ρ ^ (k + 5) ≤
            (frD4PolymerBaseR ^ 4 * ρ ^ 5) * (frD4PolymerBaseR * ρ) ^ k := by
        intro k _
        have hCh := fr_d4_choose_rat_bound (k + 5) (by omega)
        have hSub : (k + 5) - 1 = k + 4 := by omega
        rw [hSub] at hCh
        have hMul := mul_le_mul_of_nonneg_right hCh (pow_nonneg hρ0 (k + 5))
        calc (natChoose (10 * (k + 5) - 1) (k + 4) : ℚ) * ρ ^ (k + 5)
            ≤ frD4PolymerBaseR ^ (k + 4) * ρ ^ (k + 5) := hMul
          _ = (frD4PolymerBaseR ^ 4 * ρ ^ 5) * (frD4PolymerBaseR * ρ) ^ k := by
              rw [pow_add, pow_add, mul_pow]; ring
      have hSum := Finset.sum_le_sum hTerm5
      rw [← Finset.mul_sum] at hSum
      have hPref0 : 0 ≤ frD4PolymerBaseR ^ 4 * ρ ^ 5 := by positivity
      have hBound := mul_le_mul_of_nonneg_left hGeom hPref0
      have hTail : (∑ k ∈ Finset.range M, (natChoose (10 * (k + 5) - 1) (k + 4) : ℚ) * ρ ^ (k + 5)) ≤
          (frD4PolymerBaseR ^ 4 * ρ ^ 5) / (1 - frD4PolymerBaseR * ρ) :=
        calc (∑ k ∈ Finset.range M, (natChoose (10 * (k + 5) - 1) (k + 4) : ℚ) * ρ ^ (k + 5))
            ≤ (frD4PolymerBaseR ^ 4 * ρ ^ 5) * ∑ k ∈ Finset.range M, (frD4PolymerBaseR * ρ) ^ k := hSum
          _ ≤ (frD4PolymerBaseR ^ 4 * ρ ^ 5) * (1 / (1 - frD4PolymerBaseR * ρ)) := hBound
          _ = (frD4PolymerBaseR ^ 4 * ρ ^ 5) / (1 - frD4PolymerBaseR * ρ) := by ring
      have hInner :
          3 * ρ ^ 4 + (∑ k ∈ Finset.range M, (natChoose (10 * (k + 5) - 1) (k + 4) : ℚ) * ρ ^ (k + 5)) ≤
            3 * ρ ^ 4 + (frD4PolymerBaseR ^ 4 * ρ ^ 5) / (1 - frD4PolymerBaseR * ρ) := by
        linarith
      exact mul_le_mul_of_nonneg_left hInner hIncompat0
  have hWitness :
      frD4PolymerBaseR * (1 / 50 : ℚ) < 1 ∧
      frD4IncompatFactor *
        (3 * (1 / 50 : ℚ) ^ 4 +
          (frD4PolymerBaseR ^ 4 * (1 / 50 : ℚ) ^ 5) / (1 - frD4PolymerBaseR * (1 / 50 : ℚ))) <
        (1 / 10 : ℚ) ∧
      (1 / 10 : ℚ) <
        frD4IncompatFactor * (1 / 50 : ℚ) / (1 - frD4PolymerBaseR * (1 / 50 : ℚ)) := by
    unfold frD4PolymerBaseR frD4IncompatFactor
    norm_num
  have hSymD4 : ∀ i j : Fin 4, i ≠ j → frSymanzikRotDefect d4Roots i j = 0 := by
    intro i j hij
    unfold frSymanzikRotDefect
    rw [thm_d4_rank4_so4_isotropy i i i i, thm_d4_rank4_so4_isotropy i i j j]
    simp [kron4, hij]
  have hSymZ4 : ∀ i j : Fin 4, i ≠ j → frSymanzikRotDefect z4Roots i j = 2 ∧ frSymanzikRotDefect z4Roots i j ≠ 0 := by
    intro i j hij
    have hVal : ∀ a b : Fin 4, a ≠ b → frSymanzikRotDefect z4Roots a b = 2 := by decide
    have h2 := hVal i j hij
    exact ⟨h2, by omega⟩
  have hRG : ∀ (L : ℚ), 2 ≤ L → ∀ k : ℕ,
      (1 / L ^ 4) / (1 / L ^ 2) = 1 / L ^ 2 ∧
      (1 / L ^ 4) ^ k = (1 / L ^ 2) ^ k * (1 / L ^ 2) ^ k ∧
      (1 / L ^ 4 : ℚ) < 1 / L ^ 2 := by
    intro L hL k
    have hLPos : (0 : ℚ) < L := by linarith
    have hLNe : L ≠ 0 := ne_of_gt hLPos
    have hL2Pos : (0 : ℚ) < L ^ 2 := by positivity
    have hL4Pos : (0 : ℚ) < L ^ 4 := by positivity
    have hL2Ge4 : (4 : ℚ) ≤ L ^ 2 := by nlinarith
    refine ⟨?_, ?_, ?_⟩
    · field_simp [hLNe]
    · rw [← mul_pow]
      congr 1
      field_simp [hLNe]
    · rw [div_lt_div_iff₀ hL4Pos hL2Pos]
      nlinarith
  have hBeta0Pos : ∀ Nc : ℕ, Nc ≥ 1 → 0 < frYmBeta0 Nc := by
    intro Nc hNc
    unfold frYmBeta0
    have hNcPos : (0 : ℝ) < (Nc : ℝ) := by exact_mod_cast (by omega : 0 < Nc)
    have hPiPos : (0 : ℝ) < Real.pi := Real.pi_pos
    positivity
  have hCKin : ∀ μ ν : Fin 4, μ < ν → mlCKinPrimal μ ν = 2 :=
    fun μ ν hlt => (thm_ml_d4_honeycomb_duality_and_villain_sd.2.2.1 μ ν hlt).1
  have hMatch : ∀ (μ ν : Fin 4), μ < ν → ∀ (Nc : ℕ) (gSq : ℝ), 0 < gSq →
      mlCKinPrimal μ ν * ((Nc : ℝ) / gSq) = (2 * (Nc : ℝ)) / gSq := by
    intro μ ν hlt Nc gSq _
    rw [hCKin μ ν hlt]
    ring
  rcases thm_mge_su2_and_su3_sharp_threshold_ratios with
    ⟨hMge1, _, _, _, _, hMge6, _, hMge8, _, _, hMge11, _, _, _, _, _, _, hMge18⟩
  have hThr6 : frBetaChordalCeilingSU2 < frBetaAlt4DirSU2 := by
    have hQ : (274292 : ℚ) < 274566 := by exact_mod_cast hMge6
    unfold frBetaChordalCeilingSU2 frBetaAlt4DirSU2
    linarith
  have hThr8 : frBetaAlt4DirSU2 < frBetaWedge2LinkSU2 := by
    have hQ : (274566 : ℚ) < 277274 := by exact_mod_cast hMge8
    unfold frBetaAlt4DirSU2 frBetaWedge2LinkSU2
    linarith
  have hThr11 : (2970 / 100 : ℚ) * frBetaKpOldSU2 < frBetaWedge2LinkSU2 := by
    have hQ : (2970 : ℚ) * 9335 < 100 * 277274 := by exact_mod_cast hMge11
    unfold frBetaKpOldSU2 frBetaWedge2LinkSU2
    linarith
  have hThr18 : (5853 / 100 : ℚ) * frBetaKpOldSU3 < frBetaAlt4DirSU3 := by
    have hQ : (5853 : ℚ) * 9328 < 100 * 546000 := by exact_mod_cast hMge18
    unfold frBetaKpOldSU3 frBetaAlt4DirSU3
    linarith
  exact ⟨fun n hn => ⟨fr_d4_choose_geom_bound n hn, fr_d4_choose_rat_bound n hn⟩,
    ⟨hTet3, hIncompat22⟩, hKP, hWitness, ⟨hSymD4, hSymZ4⟩, hRG,
    ⟨hCKin, hBeta0Pos, hMatch, ⟨hMge1, hThr6, hThr8, hThr11, hThr18⟩⟩⟩


/-! ## Section 4: Frontier `F-1` — Leading-Order Strong-Coupling Wilson String Tension & OS Spectral-Gap Positivity -/

/-- Leading-order (minimal-surface) strong-coupling Wilson area-law string tension
    `σ_0(u) = -ln u` (4D surface fluctuations add `O(u²)` cluster corrections). -/
noncomputable def frStringTension (u : ℝ) : ℝ := -Real.log u

/-- Normalized canonical `3 × 3` `D_4` `Z_3` OS-RP transfer block `(1/16) • uvD4TransferT` over `ℝ`
    with exact spectrum `{1, 1/16, 1/16}` (`m_gap = ln 16 > 0`). -/
noncomputable def frCanonD4TransferR : Matrix (Fin 3) (Fin 3) ℝ :=
  (1 / 16 : ℝ) • Matrix.of fun i j => (uvD4TransferT i j : ℝ)

private theorem fr_exp_nat_mul (n : ℕ) (x : ℝ) : Real.exp ((n : ℝ) * x) = (Real.exp x) ^ n := by
  induction n with
  | zero => simp [Real.exp_zero]
  | succ k ih =>
    push_cast
    rw [add_mul, one_mul, Real.exp_add, ih, pow_succ]

private theorem fr_cauchy_schwarz_fin {n : ℕ} (u w : Fin n → ℝ) :
    (dotProduct u w) ^ 2 ≤ dotProduct u u * dotProduct w w := by
  have hNonneg : 0 ≤ ∑ i : Fin n, ∑ j : Fin n, (u i * w j - u j * w i) ^ 2 :=
    Finset.sum_nonneg fun i _ => Finset.sum_nonneg fun j _ => sq_nonneg _
  have hId : (∑ i : Fin n, ∑ j : Fin n, (u i * w j - u j * w i) ^ 2) =
      2 * (dotProduct u u * dotProduct w w - (dotProduct u w) ^ 2) := by
    have hTerm : ∀ i j : Fin n,
        (u i * w j - u j * w i) ^ 2 =
          (u i * u i) * (w j * w j) + (u j * u j) * (w i * w i) - 2 * (u i * w i) * (u j * w j) := by
      intro i j; ring
    simp_rw [hTerm, Finset.sum_sub_distrib, Finset.sum_add_distrib]
    have h1 : (∑ i : Fin n, ∑ j : Fin n, (u i * u i) * (w j * w j)) = dotProduct u u * dotProduct w w := by
      simp only [dotProduct, ← Finset.mul_sum, ← Finset.sum_mul]
    have h2 : (∑ i : Fin n, ∑ j : Fin n, (u j * u j) * (w i * w i)) = dotProduct u u * dotProduct w w := by
      rw [Finset.sum_comm]
      simp only [dotProduct, ← Finset.mul_sum, ← Finset.sum_mul]
    have h3 : (∑ i : Fin n, ∑ j : Fin n, 2 * (u i * w i) * (u j * w j)) = 2 * (dotProduct u w) ^ 2 := by
      have hPull : ∀ i : Fin n, (∑ j : Fin n, 2 * (u i * w i) * (u j * w j)) =
          2 * ((u i * w i) * ∑ j : Fin n, u j * w j) := by
        intro i
        rw [Finset.mul_sum, Finset.mul_sum]
        refine Finset.sum_congr rfl fun j _ => by ring
      simp_rw [hPull, ← Finset.mul_sum, ← Finset.sum_mul]
      simp only [dotProduct, sq]
    rw [h1, h2, h3]; ring
  linarith

private theorem fr_uvD4TransferT_entries :
    ∀ i j : Fin 3, uvD4TransferT i j = if i = j then (6 : ℚ) else 5 := by
  intro i j
  fin_cases i <;> fin_cases j <;>
    simp [uvD4TransferT, uvD4HalfB, Matrix.mul_apply, Fin.sum_univ_three] <;> norm_num

/-- Headline 4 (`Frontier F-1` Leading-Order String Tension & OS Spectral-Gap Positivity):
    1. Leading-order (minimal-surface) strong-coupling Wilson string tension `σ_0(u) = -ln u`
       (noting 4D surface fluctuations add `O(u²)` cluster corrections): strict positivity
       `σ_0(u) > 0` for `0 < u < 1`, strict anti-monotonicity `u₁ < u₂ ⇒ σ_0(u₂) < σ_0(u₁)`,
       minimal-surface area-law decay `u^A = exp(-σ_0(u) A)`, and exact strong-coupling lower
       bound `0 < σ_0(β / (2 d_R)) ≤ σ_0(u)` whenever `0 < u ≤ β / (2 d_R) < 1` (covering both
       `SU(2)` at `d_R = 2, β = 285/1000` and `SU(3)` at `d_R = 3, β = 563/1000`);
    2. General finite-block Osterwalder-Schrader transfer-matrix spectral-gap theorem: for ANY real
       symmetric transfer matrix `T : Matrix (Fin n) (Fin n) ℝ` with vacuum eigenmode `T v_0 = λ_0 v_0`
       and excited contraction bound `‖T v‖² ≤ r² ‖v‖²` (`0 < r < 1`) on `v ⊥ v_0`, the spectral gap
       `m_gap = -ln r` is strictly positive, `T^t` preserves `v ⊥ v_0`, `‖T^t v‖² ≤ r^{2t} ‖v‖²`,
       and `⟨v, T^t v⟩ ≤ exp(-m_gap t) ‖v‖²` for ALL `t : ℕ`;
    3. Concrete instantiation on the normalized `3 × 3` `D_4` `Z_3` OS-RP transfer block
       `frCanonD4TransferR = (1/16) • uvD4TransferT`: exact contraction `r = 1/16 < 1` and exact
       spectral gap `m_gap = -ln(1/16) = ln 16 > 0`. -/
theorem thm_f1_d4_string_tension_and_os_gap_positivity :
    (∀ u : ℝ, 0 < u → u < 1 → 0 < frStringTension u) ∧
    (∀ u₁ u₂ : ℝ, 0 < u₁ → u₁ < u₂ → u₂ < 1 → frStringTension u₂ < frStringTension u₁) ∧
    (∀ u : ℝ, 0 < u → ∀ A : ℕ, u ^ A = Real.exp (-(frStringTension u) * (A : ℝ))) ∧
    (∀ β dR u : ℝ, 0 < dR → 0 < β → β < 2 * dR → 0 < u → u ≤ β / (2 * dR) →
      0 < frStringTension (β / (2 * dR)) ∧ frStringTension (β / (2 * dR)) ≤ frStringTension u) ∧
    (0 < frStringTension ((285 / 1000 : ℝ) / (2 * 2)) ∧
      0 < frStringTension ((563 / 1000 : ℝ) / (2 * 3))) ∧
    (∀ (n : ℕ) (T : Matrix (Fin n) (Fin n) ℝ) (v0 : Fin n → ℝ) (lam0 r : ℝ),
      Tᵀ = T → T.mulVec v0 = lam0 • v0 → 0 < r → r < 1 →
      (∀ v : Fin n → ℝ, dotProduct v v0 = 0 →
        dotProduct (T.mulVec v) (T.mulVec v) ≤ r ^ 2 * dotProduct v v) →
      0 < -Real.log r ∧
      (∀ (t : ℕ) (v : Fin n → ℝ), dotProduct v v0 = 0 →
        dotProduct ((T ^ t).mulVec v) v0 = 0 ∧
        dotProduct ((T ^ t).mulVec v) ((T ^ t).mulVec v) ≤ (r ^ 2) ^ t * dotProduct v v ∧
        dotProduct v ((T ^ t).mulVec v) ≤ Real.exp (-(-Real.log r) * (t : ℝ)) * dotProduct v v)) ∧
    (frCanonD4TransferRᵀ = frCanonD4TransferR ∧
      frCanonD4TransferR.mulVec ![1, 1, 1] = (1 : ℝ) • ![1, 1, 1] ∧
      (∀ v : Fin 3 → ℝ, dotProduct v ![1, 1, 1] = 0 →
        frCanonD4TransferR.mulVec v = (1 / 16 : ℝ) • v ∧
        dotProduct (frCanonD4TransferR.mulVec v) (frCanonD4TransferR.mulVec v) =
          (1 / 16 : ℝ) ^ 2 * dotProduct v v) ∧
      -Real.log (1 / 16 : ℝ) = Real.log 16 ∧
      0 < Real.log 16) := by
  have hPos : ∀ u : ℝ, 0 < u → u < 1 → 0 < frStringTension u := by
    intro u h0 h1
    unfold frStringTension
    linarith [Real.log_neg h0 h1]
  have hAnti : ∀ u₁ u₂ : ℝ, 0 < u₁ → u₁ < u₂ → u₂ < 1 → frStringTension u₂ < frStringTension u₁ := by
    intro u₁ u₂ h0 hlt _
    unfold frStringTension
    linarith [Real.log_lt_log h0 hlt]
  have hArea : ∀ u : ℝ, 0 < u → ∀ A : ℕ, u ^ A = Real.exp (-(frStringTension u) * (A : ℝ)) := by
    intro u hu A
    unfold frStringTension
    rw [neg_neg, mul_comm, fr_exp_nat_mul, Real.exp_log hu]
  have hLead : ∀ β dR u : ℝ, 0 < dR → 0 < β → β < 2 * dR → 0 < u → u ≤ β / (2 * dR) →
      0 < frStringTension (β / (2 * dR)) ∧ frStringTension (β / (2 * dR)) ≤ frStringTension u := by
    intro β dR u hdR hβ hβLt hu huLe
    have h2dR : 0 < 2 * dR := by linarith
    have hRatPos : 0 < β / (2 * dR) := div_pos hβ h2dR
    have hRatLt1 : β / (2 * dR) < 1 := (div_lt_one h2dR).mpr hβLt
    refine ⟨hPos _ hRatPos hRatLt1, ?_⟩
    unfold frStringTension
    linarith [Real.log_le_log hu huLe]
  have hOS : ∀ (n : ℕ) (T : Matrix (Fin n) (Fin n) ℝ) (v0 : Fin n → ℝ) (lam0 r : ℝ),
      Tᵀ = T → T.mulVec v0 = lam0 • v0 → 0 < r → r < 1 →
      (∀ v : Fin n → ℝ, dotProduct v v0 = 0 →
        dotProduct (T.mulVec v) (T.mulVec v) ≤ r ^ 2 * dotProduct v v) →
      0 < -Real.log r ∧
      (∀ (t : ℕ) (v : Fin n → ℝ), dotProduct v v0 = 0 →
        dotProduct ((T ^ t).mulVec v) v0 = 0 ∧
        dotProduct ((T ^ t).mulVec v) ((T ^ t).mulVec v) ≤ (r ^ 2) ^ t * dotProduct v v ∧
        dotProduct v ((T ^ t).mulVec v) ≤ Real.exp (-(-Real.log r) * (t : ℝ)) * dotProduct v v) := by
    intro n T v0 lam0 r hTsym hVac hr0 hr1 hContr
    have hGapPos : 0 < -Real.log r := by linarith [Real.log_neg hr0 hr1]
    have hPres : ∀ w : Fin n → ℝ, dotProduct w v0 = 0 → dotProduct (T.mulVec w) v0 = 0 := by
      intro w hw
      have hSmul : dotProduct (lam0 • v0) w = lam0 * dotProduct v0 w := by
        simp only [dotProduct, Pi.smul_apply, smul_eq_mul, mul_assoc, ← Finset.mul_sum]
      calc dotProduct (T.mulVec w) v0
          = dotProduct v0 (T.mulVec w) := dotProduct_comm _ _
        _ = dotProduct (vecMul v0 T) w := Matrix.dotProduct_mulVec v0 T w
        _ = dotProduct (vecMul v0 Tᵀ) w := by rw [hTsym]
        _ = dotProduct (T.mulVec v0) w := by rw [Matrix.vecMul_transpose]
        _ = dotProduct (lam0 • v0) w := by rw [hVac]
        _ = lam0 * dotProduct v0 w := hSmul
        _ = lam0 * dotProduct w v0 := by rw [dotProduct_comm]
        _ = 0 := by rw [hw, mul_zero]
    have hInd : ∀ t : ℕ, ∀ v : Fin n → ℝ, dotProduct v v0 = 0 →
        dotProduct ((T ^ t).mulVec v) v0 = 0 ∧
        dotProduct ((T ^ t).mulVec v) ((T ^ t).mulVec v) ≤ (r ^ 2) ^ t * dotProduct v v := by
      intro t
      induction t with
      | zero =>
        intro v hv
        simp only [pow_zero, Matrix.one_mulVec, one_mul]
        exact ⟨hv, le_rfl⟩
      | succ k ih =>
        intro v hv
        rcases ih v hv with ⟨hPerpK, hNormK⟩
        rw [pow_succ', ← Matrix.mulVec_mulVec]
        refine ⟨hPres _ hPerpK, ?_⟩
        have hStep := hContr ((T ^ k).mulVec v) hPerpK
        have hMul := mul_le_mul_of_nonneg_left hNormK (sq_nonneg r)
        calc dotProduct (T.mulVec ((T ^ k).mulVec v)) (T.mulVec ((T ^ k).mulVec v))
            ≤ r ^ 2 * dotProduct ((T ^ k).mulVec v) ((T ^ k).mulVec v) := hStep
          _ ≤ r ^ 2 * ((r ^ 2) ^ k * dotProduct v v) := hMul
          _ = (r ^ 2) ^ (k + 1) * dotProduct v v := by rw [pow_succ']; ring
    refine ⟨hGapPos, fun t v hv => ?_⟩
    rcases hInd t v hv with ⟨hPerp, hNorm⟩
    refine ⟨hPerp, hNorm, ?_⟩
    have hVNonneg : 0 ≤ dotProduct v v := Finset.sum_nonneg fun i _ => mul_self_nonneg (v i)
    have hCS := fr_cauchy_schwarz_fin v ((T ^ t).mulVec v)
    have hSqLe : (dotProduct v ((T ^ t).mulVec v)) ^ 2 ≤ (r ^ t * dotProduct v v) ^ 2 := by
      have hRhs : dotProduct v v * ((r ^ 2) ^ t * dotProduct v v) = (r ^ t * dotProduct v v) ^ 2 := by
        rw [mul_pow, ← pow_mul, ← pow_mul, mul_comm 2 t]
        ring
      calc (dotProduct v ((T ^ t).mulVec v)) ^ 2
          ≤ dotProduct v v * dotProduct ((T ^ t).mulVec v) ((T ^ t).mulVec v) := hCS
        _ ≤ dotProduct v v * ((r ^ 2) ^ t * dotProduct v v) :=
            mul_le_mul_of_nonneg_left hNorm hVNonneg
        _ = (r ^ t * dotProduct v v) ^ 2 := hRhs
    have hRhsNonneg : 0 ≤ r ^ t * dotProduct v v := mul_nonneg (pow_nonneg (le_of_lt hr0) t) hVNonneg
    have hCorrLe : dotProduct v ((T ^ t).mulVec v) ≤ r ^ t * dotProduct v v := by nlinarith
    have hExpEq : Real.exp (-(-Real.log r) * (t : ℝ)) = r ^ t := by
      rw [neg_neg, mul_comm, fr_exp_nat_mul, Real.exp_log hr0]
    rwa [hExpEq]
  have hCanonEntry : ∀ i j : Fin 3,
      frCanonD4TransferR i j = if i = j then (6 / 16 : ℝ) else (5 / 16 : ℝ) := by
    intro i j
    simp only [frCanonD4TransferR, Matrix.smul_apply, smul_eq_mul, Matrix.of_apply,
      fr_uvD4TransferT_entries i j]
    split_ifs <;> norm_num
  have hCanonSym : frCanonD4TransferRᵀ = frCanonD4TransferR := by
    ext i j
    simp only [Matrix.transpose_apply, hCanonEntry]
    by_cases hij : i = j
    · subst hij; simp
    · simp [hij, Ne.symm hij]
  have hCanonVac : frCanonD4TransferR.mulVec ![1, 1, 1] = (1 : ℝ) • ![1, 1, 1] := by
    funext i
    fin_cases i <;>
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_three, hCanonEntry] <;> norm_num
  have hCanonPerp : ∀ v : Fin 3 → ℝ, dotProduct v ![1, 1, 1] = 0 →
      frCanonD4TransferR.mulVec v = (1 / 16 : ℝ) • v ∧
      dotProduct (frCanonD4TransferR.mulVec v) (frCanonD4TransferR.mulVec v) =
        (1 / 16 : ℝ) ^ 2 * dotProduct v v := by
    intro v hv
    have hSum0 : v 0 + v 1 + v 2 = 0 := by
      simpa [dotProduct, Fin.sum_univ_three] using hv
    have hAct : frCanonD4TransferR.mulVec v = (1 / 16 : ℝ) • v := by
      funext i
      fin_cases i <;>
        (simp [Matrix.mulVec, dotProduct, Fin.sum_univ_three, hCanonEntry]; linarith)
    refine ⟨hAct, ?_⟩
    rw [hAct]
    simp only [dotProduct, Pi.smul_apply, smul_eq_mul, Fin.sum_univ_three]
    ring
  have hLog16Eq : -Real.log (1 / 16 : ℝ) = Real.log 16 := by
    rw [one_div, Real.log_inv, neg_neg]
  have hLog16Pos : 0 < Real.log 16 := Real.log_pos (by norm_num)
  refine ⟨hPos, hAnti, hArea, hLead, ⟨?_, ?_⟩, hOS,
    ⟨hCanonSym, hCanonVac, hCanonPerp, hLog16Eq, hLog16Pos⟩⟩
  · exact hPos _ (by norm_num) (by norm_num)
  · exact hPos _ (by norm_num) (by norm_num)


/-! ## Section 5: Frontier `F-3` — Unimodular 24-Cell Einstein-Plebanski Decoupling -/

/-- Exact 4D Minkowski metric `η = diag(-1, 1, 1, 1)` over `ℝ`. -/
def frMinkowskiMetric : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.diagonal ![-1, 1, 1, 1]

/-- Mixed `(1,1)` trace-free unimodular projection `U(M) = M - (Tr(M) / 4) I_4` over `ℝ`. -/
noncomputable def frUnimodU (M : Matrix (Fin 4) (Fin 4) ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  M - (M.trace / 4) • (1 : Matrix (Fin 4) (Fin 4) ℝ)

/-- Covariant `(0,2)` trace-free unimodular projection `U_g(M) = M - (Tr(g⁻¹ M) / 4) g` over `ℝ`. -/
noncomputable def frUnimodCov (g gInv M : Matrix (Fin 4) (Fin 4) ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  M - ((gInv * M).trace / 4) • g

/-- Headline 5 (`Frontier F-3` Unimodular 24-Cell EWSB Cosmological-Constant Decoupling):
    1. Mixed `(1,1)` unimodular projection `U(M) = M - (Tr(M) / 4) I_4` is traceless, idempotent,
       identifies `U(G) = U(R)` for `G = R - (Tr(R) / 2) I_4`, and satisfies
       `U(T + ΔV · I_4) = U(T)` IDENTICALLY for EVERY `T` and EVERY constant vacuum-energy shift
       `ΔV ∈ ℝ` (including `~54.7 dex` electroweak Higgs shifts);
    2. Covariant `(0,2)` unimodular projection `U_g(M) = M - (Tr(g⁻¹ M) / 4) g` satisfies
       `U_g(T + ΔV · g) = U_g(T)` identically for EVERY invertible metric `gInv * g = 1` (and
       preserves tensor symmetry), instantiated concretely on Minkowski `η = diag(-1, 1, 1, 1)`;
    3. Sharp non-unimodular GR control (`G = κ T` with fixed `Λ_bare = 0`): shifting
       `T ↦ T + ΔV · I_4` shifts `G` by `(κ ΔV) · I_4 ≠ 0` whenever `κ ≠ 0, ΔV ≠ 0`;
    4. Exact 1D-curve integration-constant decoupling (`hBianchi`): the unimodular equation
       `U(R) = κ U(T)` is algebraically equivalent to `G - κ T = -((Tr R + κ Tr T) / 4) I_4`;
       whenever `d/ds (Tr R(s) + κ Tr T(s)) = 0` everywhere, there exists a pure curve-independent
       integration constant `Λ_int ∈ ℝ` such that `(Tr R(s) + κ Tr T(s)) • I_4 = 4 Λ_int • I_4`
       and `G(s) + Λ_int • I_4 = κ T(s)`, while ANY constant vacuum shift `T(s) ↦ T(s) + ΔV • I_4`
       leaves `R(s)` and `G(s)` 100% unchanged (`Λ_int ↦ Λ_int + κ ΔV`).
       **Explicit Formalization Scope Note:** `hBianchi` takes `d/ds (Tr R + κ Tr T) = 0` along a
       1D curve as its input hypothesis rather than formalizing 4D covariant divergence
       `∇_μ G^μ_ν = 0 ∧ ∇_μ T^μ_ν = 0 ⇒ ∂_ν (R + κ T) = 0` on a curved pseudo-Riemannian manifold;
    5. Direct bridge to the fixed-4-volume 24-cell Plebanski BF geometry
       (`plebTensorPP = +768 I_3`, `plebTensorMM = -768 I_3`, `plebTensorPM = 0`).
    **Honest Tier C Boundary:** Unimodular decoupling eliminates arbitrary shifts `ΔV_EWSB` from
    the field equations, but does NOT determine the numerical value of the surviving integration
    constant `Λ_int ~ (H_0 / M_Pl)²`. -/
theorem thm_f3_unimodular_24cell_ewsb_cc_decoupling :
    (∀ (M : Matrix (Fin 4) (Fin 4) ℝ) (ΔV : ℝ),
      (frUnimodU M).trace = 0 ∧
      frUnimodU (frUnimodU M) = frUnimodU M ∧
      frUnimodU (M - (M.trace / 2) • 1) = frUnimodU M ∧
      frUnimodU (M + ΔV • 1) = frUnimodU M) ∧
    (∀ (g gInv T : Matrix (Fin 4) (Fin 4) ℝ) (ΔV : ℝ),
      gInv * g = 1 →
      frUnimodCov g gInv (T + ΔV • g) = frUnimodCov g gInv T ∧
      (gᵀ = g → Tᵀ = T → (frUnimodCov g gInv T)ᵀ = frUnimodCov g gInv T)) ∧
    (frMinkowskiMetricᵀ = frMinkowskiMetric ∧
      frMinkowskiMetric * frMinkowskiMetric = 1 ∧
      ∀ (T : Matrix (Fin 4) (Fin 4) ℝ) (ΔV : ℝ),
        frUnimodCov frMinkowskiMetric frMinkowskiMetric (T + ΔV • frMinkowskiMetric) =
          frUnimodCov frMinkowskiMetric frMinkowskiMetric T) ∧
    (∀ (T : Matrix (Fin 4) (Fin 4) ℝ) (κ ΔV : ℝ),
      κ • (T + ΔV • (1 : Matrix (Fin 4) (Fin 4) ℝ)) - κ • T = (κ * ΔV) • 1 ∧
      (κ ≠ 0 → ΔV ≠ 0 → (κ * ΔV) • (1 : Matrix (Fin 4) (Fin 4) ℝ) ≠ 0)) ∧
    (∀ (R T : Matrix (Fin 4) (Fin 4) ℝ) (κ : ℝ),
      let G := R - (R.trace / 2) • (1 : Matrix (Fin 4) (Fin 4) ℝ)
      (frUnimodU R = κ • frUnimodU T ↔ G - κ • T = -((R.trace + κ * T.trace) / 4) • 1)) ∧
    (∀ (R T : ℝ → Matrix (Fin 4) (Fin 4) ℝ) (κ ΔV : ℝ),
      (∀ s : ℝ, frUnimodU (R s) = κ • frUnimodU (T s)) →
      (∀ s : ℝ, HasDerivAt (fun t : ℝ => (R t).trace + κ * (T t).trace) 0 s) →
      ∃ Λ_int : ℝ, ∀ s : ℝ,
        let G := R s - ((R s).trace / 2) • (1 : Matrix (Fin 4) (Fin 4) ℝ)
        ((R s).trace + κ * (T s).trace) • (1 : Matrix (Fin 4) (Fin 4) ℝ) = (4 * Λ_int) • 1 ∧
        G + Λ_int • 1 = κ • T s ∧
        frUnimodU (R s) = κ • frUnimodU (T s + ΔV • 1) ∧
        G + (Λ_int + κ * ΔV) • 1 = κ • (T s + ΔV • 1)) ∧
    (plebTensorPP = (768 : ℤ) • (1 : Matrix (Fin 3) (Fin 3) ℤ) ∧
      plebTensorMM = -(768 : ℤ) • (1 : Matrix (Fin 3) (Fin 3) ℤ) ∧
      plebTensorPM = 0) := by
  have hTr1 : (1 : Matrix (Fin 4) (Fin 4) ℝ).trace = 4 := by
    simp [Matrix.trace_one]
  have hMixed : ∀ (M : Matrix (Fin 4) (Fin 4) ℝ) (ΔV : ℝ),
      (frUnimodU M).trace = 0 ∧
      frUnimodU (frUnimodU M) = frUnimodU M ∧
      frUnimodU (M - (M.trace / 2) • 1) = frUnimodU M ∧
      frUnimodU (M + ΔV • 1) = frUnimodU M := by
    intro M ΔV
    have hTrU : (frUnimodU M).trace = 0 := by
      simp only [frUnimodU, Matrix.trace_sub, Matrix.trace_smul, smul_eq_mul, hTr1]
      ring
    refine ⟨hTrU, ?_, ?_, ?_⟩
    · simp only [frUnimodU, hTrU]
      ext i j; simp
    · have hTrG : (M - (M.trace / 2) • (1 : Matrix (Fin 4) (Fin 4) ℝ)).trace = -M.trace := by
        simp only [Matrix.trace_sub, Matrix.trace_smul, smul_eq_mul, hTr1]; ring
      ext i j
      simp only [frUnimodU, hTrG, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
      ring
    · have hTrS : (M + ΔV • (1 : Matrix (Fin 4) (Fin 4) ℝ)).trace = M.trace + 4 * ΔV := by
        simp only [Matrix.trace_add, Matrix.trace_smul, smul_eq_mul, hTr1]; ring
      ext i j
      simp only [frUnimodU, hTrS, Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply,
        smul_eq_mul]
      ring
  have hCov : ∀ (g gInv T : Matrix (Fin 4) (Fin 4) ℝ) (ΔV : ℝ),
      gInv * g = 1 →
      frUnimodCov g gInv (T + ΔV • g) = frUnimodCov g gInv T ∧
      (gᵀ = g → Tᵀ = T → (frUnimodCov g gInv T)ᵀ = frUnimodCov g gInv T) := by
    intro g gInv T ΔV hInv
    constructor
    · have hTrShift : (gInv * (T + ΔV • g)).trace = (gInv * T).trace + 4 * ΔV := by
        rw [Matrix.mul_add, Matrix.mul_smul, Matrix.trace_add, Matrix.trace_smul, hInv, hTr1,
          smul_eq_mul]
        ring
      ext i j
      simp only [frUnimodCov, hTrShift, Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply,
        smul_eq_mul]
      ring
    · intro hg hT
      simp only [frUnimodCov, Matrix.transpose_sub, Matrix.transpose_smul, hg, hT]
  have hMinkSym : frMinkowskiMetricᵀ = frMinkowskiMetric := by
    ext i j; fin_cases i <;> fin_cases j <;> simp [frMinkowskiMetric]
  have hMinkSq : frMinkowskiMetric * frMinkowskiMetric = 1 := by
    ext i j; fin_cases i <;> fin_cases j <;>
      simp [frMinkowskiMetric, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
  have hControl : ∀ (T : Matrix (Fin 4) (Fin 4) ℝ) (κ ΔV : ℝ),
      κ • (T + ΔV • (1 : Matrix (Fin 4) (Fin 4) ℝ)) - κ • T = (κ * ΔV) • 1 ∧
      (κ ≠ 0 → ΔV ≠ 0 → (κ * ΔV) • (1 : Matrix (Fin 4) (Fin 4) ℝ) ≠ 0) := by
    intro T κ ΔV
    constructor
    · ext i j; simp; ring
    · intro hκ hΔ h0
      have h00 := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℝ => M 0 0) h0
      simp only [Matrix.smul_apply, smul_eq_mul, Matrix.one_apply_eq, mul_one,
        Matrix.zero_apply] at h00
      exact mul_ne_zero hκ hΔ h00
  have hAlgEquiv : ∀ (R T : Matrix (Fin 4) (Fin 4) ℝ) (κ : ℝ),
      let G := R - (R.trace / 2) • (1 : Matrix (Fin 4) (Fin 4) ℝ)
      (frUnimodU R = κ • frUnimodU T ↔ G - κ • T = -((R.trace + κ * T.trace) / 4) • 1) := by
    intro R T κ G
    constructor
    · intro hEq
      ext i j
      have hij := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℝ => M i j) hEq
      simp only [frUnimodU, G, Matrix.sub_apply, Matrix.smul_apply, Matrix.neg_apply,
        smul_eq_mul] at hij ⊢
      linear_combination hij
    · intro hEq
      ext i j
      have hij := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℝ => M i j) hEq
      simp only [frUnimodU, G, Matrix.sub_apply, Matrix.smul_apply, Matrix.neg_apply,
        smul_eq_mul] at hij ⊢
      linear_combination hij
  have hBianchi : ∀ (R T : ℝ → Matrix (Fin 4) (Fin 4) ℝ) (κ ΔV : ℝ),
      (∀ s : ℝ, frUnimodU (R s) = κ • frUnimodU (T s)) →
      (∀ s : ℝ, HasDerivAt (fun t : ℝ => (R t).trace + κ * (T t).trace) 0 s) →
      ∃ Λ_int : ℝ, ∀ s : ℝ,
        let G := R s - ((R s).trace / 2) • (1 : Matrix (Fin 4) (Fin 4) ℝ)
        ((R s).trace + κ * (T s).trace) • (1 : Matrix (Fin 4) (Fin 4) ℝ) = (4 * Λ_int) • 1 ∧
        G + Λ_int • 1 = κ • T s ∧
        frUnimodU (R s) = κ • frUnimodU (T s + ΔV • 1) ∧
        G + (Λ_int + κ * ΔV) • 1 = κ • (T s + ΔV • 1) := by
    intro R T κ ΔV hUnim hDeriv
    let f : ℝ → ℝ := fun t => (R t).trace + κ * (T t).trace
    have hfDiff : Differentiable ℝ f := fun t => (hDeriv t).differentiableAt
    have hfDeriv0 : ∀ t : ℝ, deriv f t = 0 := fun t => (hDeriv t).deriv
    have hConst : ∀ s : ℝ, f s = f 0 := fun s => is_const_of_deriv_eq_zero hfDiff hfDeriv0 s 0
    refine ⟨f 0 / 4, fun s => ?_⟩
    dsimp only
    have hfEq : (R s).trace + κ * (T s).trace = 4 * (f 0 / 4) := by
      have hs := hConst s
      dsimp only [f] at hs
      linarith
    have hGSub := (hAlgEquiv (R s) (T s) κ).mp (hUnim s)
    have hEin : (R s - ((R s).trace / 2) • (1 : Matrix (Fin 4) (Fin 4) ℝ)) + (f 0 / 4) • 1 =
        κ • T s := by
      ext i j
      have hij := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℝ => M i j) hGSub
      simp only [Matrix.sub_apply, Matrix.add_apply, Matrix.smul_apply, Matrix.neg_apply,
        smul_eq_mul] at hij ⊢
      rw [hfEq] at hij
      linear_combination hij
    refine ⟨by rw [hfEq], hEin, ?_, ?_⟩
    · rw [(hMixed (T s) ΔV).2.2.2, hUnim s]
    · ext i j
      have hij := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℝ => M i j) hEin
      simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul] at hij ⊢
      linear_combination hij
  have hPleb := thm_plebanski_24cell_simplicity_and_closure.2.2.2.2.1
  have hPlebPP : plebTensorPP = (768 : ℤ) • (1 : Matrix (Fin 3) (Fin 3) ℤ) := by
    ext I J
    rw [hPleb.2.1 I J]
    simp only [Matrix.smul_apply, smul_eq_mul, Matrix.one_apply]
    split_ifs <;> norm_num
  have hPlebMM : plebTensorMM = -(768 : ℤ) • (1 : Matrix (Fin 3) (Fin 3) ℤ) := by
    ext I J
    rw [hPleb.2.2.1 I J]
    simp only [Matrix.smul_apply, smul_eq_mul, Matrix.one_apply]
    split_ifs <;> norm_num
  have hPlebPM : plebTensorPM = 0 := by
    ext I J
    exact hPleb.2.2.2.1 I J
  exact ⟨hMixed, hCov, ⟨hMinkSym, hMinkSq, fun T ΔV => (hCov _ _ T ΔV hMinkSq).1⟩,
    hControl, hAlgEquiv, hBianchi, ⟨hPlebPP, hPlebMM, hPlebPM⟩⟩


/-! ## Section 6: Frontier `F-3` — Kaloper-Padilla Global 4-Volume Vacuum-Energy Sequestering -/

/-- Normalized discrete 4-volume spacetime average of `Tr(T(i))` across an `N`-block complex. -/
def frVolAvgTrace {N : ℕ} (w : Fin N → ℝ) (T : Fin N → Matrix (Fin 4) (Fin 4) ℝ) : ℝ :=
  ∑ i : Fin N, w i * (T i).trace

/-- Kaloper-Padilla sequestered local source `T(i) - (1/4) ⟨Tr T⟩ I_4`. -/
noncomputable def frKPSequestered {N : ℕ} (w : Fin N → ℝ)
    (T : Fin N → Matrix (Fin 4) (Fin 4) ℝ) (i : Fin N) : Matrix (Fin 4) (Fin 4) ℝ :=
  T i - ((1 / 4 : ℝ) * frVolAvgTrace w T) • (1 : Matrix (Fin 4) (Fin 4) ℝ)

/-- Kaloper-Padilla bare cosmological constant solved from the global 4-volume constraint
    `-R_avg = κ (⟨Tr T⟩ - 4 Λ_bare)` (consistent with `Tr(G) = -R` and `G_i = κ (T_i - Λ_bare I_4)`,
    `κ = 8 π G`): `Λ_bare = (1/4) ⟨Tr T⟩ + R_avg / (4 κ)`. -/
noncomputable def frKPLambdaBare {N : ℕ} (w : Fin N → ℝ)
    (T : Fin N → Matrix (Fin 4) (Fin 4) ℝ) (R_avg κ : ℝ) : ℝ :=
  (1 / 4 : ℝ) * frVolAvgTrace w T + R_avg / (4 * κ)

/-- Headline 6 (`Frontier F-3` Kaloper-Padilla Global Vacuum-Energy Sequestering Identity):
    For ANY finite `N`-block discrete spacetime complex with normalized 4-volume weights
    `∑_i w_i = 1`, ANY gravitational coupling `κ = 8 π G ≠ 0`, ANY global average curvature
    `R_avg ∈ ℝ`, ANY stress-energy field `T : Fin N → Matrix (Fin 4) (Fin 4) ℝ`, and ANY constant
    vacuum-energy shift `ΔV ∈ ℝ` (in convention `Tr(G) = -R` and `G_i = κ (T_i - Λ_bare I_4)`):
    1. Exact average shift `⟨Tr(T + ΔV · I_4)⟩ = ⟨Tr T⟩ + 4 ΔV`;
    2. Exact global-constraint equivalences
       `-R_avg = κ (⟨Tr T⟩ - 4 Λ_bare) ↔ Λ_bare = (1/4) ⟨Tr T⟩ + R_avg / (4 κ)` and
       `R_avg = κ (4 Λ_bare - ⟨Tr T⟩) ↔ Λ_bare = (1/4) ⟨Tr T⟩ + R_avg / (4 κ)`;
    3. Exact local cancellation of EVERY constant shift `T ↦ T + ΔV · I_4` both in the sequestered
       source `(T_i + ΔV · I_4) - (1/4) ⟨Tr(T + ΔV · I_4)⟩ I_4 = T_i - (1/4) ⟨Tr T⟩ I_4` AND in
       the substituted local field equation `G_i = κ (T_i - Λ_bare I_4) = κ S_i - (R_avg / 4) I_4`,
       whose weighted spacetime average trace satisfies `∑ w_j Tr(G_j) = -R_avg` identically;
    4. Exact non-cancellation of inhomogeneous matter fluctuations (2-block witness
       `T = ![ρ I_4, 0]` gives `±(ρ/2) I_4 ≠ 0` for `ρ ≠ 0`);
    5. Exact boundary sensitivity and de Sitter vacuum consistency: shifting `R_avg ↦ R_avg + δR`
       shifts the local Einstein tensor `G_i` by `-(δR / 4) I_4`, and in vacuum `T = 0` with
       `R_avg = +4 Λ_int` we obtain `G_i = -Λ_int I_4` with `-Tr(G_i) = +4 Λ_int = R_avg`,
       documenting that the surviving historic constant `-R_avg / 4` remains an open Tier C
       cosmological boundary condition. -/
theorem thm_f3_kaloper_padilla_sequestering_identity :
    (∀ (N : ℕ) (w : Fin N → ℝ) (T : Fin N → Matrix (Fin 4) (Fin 4) ℝ) (ΔV : ℝ),
      (∑ i : Fin N, w i = 1) →
      frVolAvgTrace w (fun i => T i + ΔV • (1 : Matrix (Fin 4) (Fin 4) ℝ)) =
        frVolAvgTrace w T + 4 * ΔV) ∧
    (∀ (N : ℕ) (w : Fin N → ℝ) (T : Fin N → Matrix (Fin 4) (Fin 4) ℝ) (R_avg κ Λ_bare : ℝ),
      κ ≠ 0 →
      (-R_avg = κ * (frVolAvgTrace w T - 4 * Λ_bare) ↔
        Λ_bare = frKPLambdaBare w T R_avg κ) ∧
      (R_avg = κ * (4 * Λ_bare - frVolAvgTrace w T) ↔
        Λ_bare = frKPLambdaBare w T R_avg κ)) ∧
    (∀ (N : ℕ) (w : Fin N → ℝ) (T : Fin N → Matrix (Fin 4) (Fin 4) ℝ)
        (R_avg κ ΔV : ℝ) (i : Fin N),
      (∑ j : Fin N, w j = 1) → κ ≠ 0 →
      let T' : Fin N → Matrix (Fin 4) (Fin 4) ℝ := fun j => T j + ΔV • 1
      frKPSequestered w T' i = frKPSequestered w T i ∧
      frKPLambdaBare w T' R_avg κ = frKPLambdaBare w T R_avg κ + ΔV ∧
      κ • (T' i - frKPLambdaBare w T' R_avg κ • 1) =
        κ • (T i - frKPLambdaBare w T R_avg κ • 1) ∧
      κ • (T i - frKPLambdaBare w T R_avg κ • 1) =
        κ • frKPSequestered w T i - (R_avg / 4) • 1 ∧
      (∑ j : Fin N, w j * (κ • (T j - frKPLambdaBare w T R_avg κ • (1 : Matrix (Fin 4) (Fin 4) ℝ))).trace) =
        -R_avg) ∧
    (∀ ρ : ℝ,
      let w2 : Fin 2 → ℝ := ![1 / 2, 1 / 2]
      let T2 : Fin 2 → Matrix (Fin 4) (Fin 4) ℝ := ![ρ • (1 : Matrix (Fin 4) (Fin 4) ℝ), 0]
      (∑ i : Fin 2, w2 i = 1) ∧
      frKPSequestered w2 T2 0 = (ρ / 2) • 1 ∧
      frKPSequestered w2 T2 1 = -(ρ / 2) • 1 ∧
      (ρ ≠ 0 → frKPSequestered w2 T2 0 ≠ 0)) ∧
    ((∀ (N : ℕ) (w : Fin N → ℝ) (T : Fin N → Matrix (Fin 4) (Fin 4) ℝ)
        (R_avg δR κ : ℝ) (i : Fin N),
      κ ≠ 0 →
      κ • (T i - frKPLambdaBare w T (R_avg + δR) κ • 1) -
        κ • (T i - frKPLambdaBare w T R_avg κ • 1) = (-(δR / 4)) • 1) ∧
      (∀ (N : ℕ) (w : Fin N → ℝ) (Λ_int κ : ℝ),
        κ ≠ 0 →
        let G0 : Matrix (Fin 4) (Fin 4) ℝ :=
          κ • ((0 : Matrix (Fin 4) (Fin 4) ℝ) -
            frKPLambdaBare w (fun _ : Fin N => (0 : Matrix (Fin 4) (Fin 4) ℝ)) (4 * Λ_int) κ • 1)
        G0 = (-Λ_int) • 1 ∧ -G0.trace = 4 * Λ_int)) := by
  have hTr1 : (1 : Matrix (Fin 4) (Fin 4) ℝ).trace = 4 := by
    simp [Matrix.trace_one]
  have hAvgShift : ∀ (N : ℕ) (w : Fin N → ℝ) (T : Fin N → Matrix (Fin 4) (Fin 4) ℝ) (ΔV : ℝ),
      (∑ i : Fin N, w i = 1) →
      frVolAvgTrace w (fun i => T i + ΔV • (1 : Matrix (Fin 4) (Fin 4) ℝ)) =
        frVolAvgTrace w T + 4 * ΔV := by
    intro N w T ΔV hw
    unfold frVolAvgTrace
    have hTerm : ∀ i : Fin N,
        w i * (T i + ΔV • (1 : Matrix (Fin 4) (Fin 4) ℝ)).trace =
          w i * (T i).trace + w i * (4 * ΔV) := by
      intro i
      simp only [Matrix.trace_add, Matrix.trace_smul, smul_eq_mul, hTr1]
      ring
    simp_rw [hTerm, Finset.sum_add_distrib, ← Finset.sum_mul, hw, one_mul]
  have hConstrIff : ∀ (N : ℕ) (w : Fin N → ℝ) (T : Fin N → Matrix (Fin 4) (Fin 4) ℝ)
      (R_avg κ Λ_bare : ℝ),
      κ ≠ 0 →
      (-R_avg = κ * (frVolAvgTrace w T - 4 * Λ_bare) ↔
        Λ_bare = frKPLambdaBare w T R_avg κ) ∧
      (R_avg = κ * (4 * Λ_bare - frVolAvgTrace w T) ↔
        Λ_bare = frKPLambdaBare w T R_avg κ) := by
    intro N w T R_avg κ Λ_bare hκ
    unfold frKPLambdaBare
    constructor
    · constructor
      · intro h
        field_simp [hκ]
        linear_combination h
      · intro h
        rw [h]
        field_simp [hκ]
        ring
    · constructor
      · intro h
        field_simp [hκ]
        linear_combination -h
      · intro h
        rw [h]
        field_simp [hκ]
        ring
  have hCancel : ∀ (N : ℕ) (w : Fin N → ℝ) (T : Fin N → Matrix (Fin 4) (Fin 4) ℝ)
      (R_avg κ ΔV : ℝ) (i : Fin N),
      (∑ j : Fin N, w j = 1) → κ ≠ 0 →
      let T' : Fin N → Matrix (Fin 4) (Fin 4) ℝ := fun j => T j + ΔV • 1
      frKPSequestered w T' i = frKPSequestered w T i ∧
      frKPLambdaBare w T' R_avg κ = frKPLambdaBare w T R_avg κ + ΔV ∧
      κ • (T' i - frKPLambdaBare w T' R_avg κ • 1) =
        κ • (T i - frKPLambdaBare w T R_avg κ • 1) ∧
      κ • (T i - frKPLambdaBare w T R_avg κ • 1) =
        κ • frKPSequestered w T i - (R_avg / 4) • 1 ∧
      (∑ j : Fin N, w j * (κ • (T j - frKPLambdaBare w T R_avg κ • (1 : Matrix (Fin 4) (Fin 4) ℝ))).trace) =
        -R_avg := by
    intro N w T R_avg κ ΔV i hw hκ T'
    have hSh := hAvgShift N w T ΔV hw
    have hSeq : frKPSequestered w T' i = frKPSequestered w T i := by
      ext a b
      simp only [frKPSequestered, T', hSh, Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply,
        smul_eq_mul]
      ring
    have hLam : frKPLambdaBare w T' R_avg κ = frKPLambdaBare w T R_avg κ + ΔV := by
      simp only [frKPLambdaBare, T', hSh]
      ring
    have hEqLoc : κ • (T' i - frKPLambdaBare w T' R_avg κ • 1) =
        κ • (T i - frKPLambdaBare w T R_avg κ • 1) := by
      ext a b
      simp only [T', hLam, Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
      ring
    have hDecomp : κ • (T i - frKPLambdaBare w T R_avg κ • 1) =
        κ • frKPSequestered w T i - (R_avg / 4) • 1 := by
      ext a b
      simp only [frKPLambdaBare, frKPSequestered, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
      field_simp [hκ]
      ring
    have hAvgTraceG :
        (∑ j : Fin N, w j * (κ • (T j - frKPLambdaBare w T R_avg κ • (1 : Matrix (Fin 4) (Fin 4) ℝ))).trace) =
          -R_avg := by
      have hTerm : ∀ j : Fin N,
          w j * (κ • (T j - frKPLambdaBare w T R_avg κ • (1 : Matrix (Fin 4) (Fin 4) ℝ))).trace =
            κ * (w j * (T j).trace) - w j * (4 * κ * frKPLambdaBare w T R_avg κ) := by
        intro j
        simp only [Matrix.trace_smul, Matrix.trace_sub, smul_eq_mul, hTr1]
        ring
      simp_rw [hTerm]
      rw [Finset.sum_sub_distrib, ← Finset.mul_sum, ← Finset.sum_mul, hw, one_mul]
      change κ * frVolAvgTrace w T - 4 * κ * frKPLambdaBare w T R_avg κ = -R_avg
      unfold frKPLambdaBare
      field_simp [hκ]
      ring
    exact ⟨hSeq, hLam, hEqLoc, hDecomp, hAvgTraceG⟩
  have hInhom : ∀ ρ : ℝ,
      let w2 : Fin 2 → ℝ := ![1 / 2, 1 / 2]
      let T2 : Fin 2 → Matrix (Fin 4) (Fin 4) ℝ := ![ρ • (1 : Matrix (Fin 4) (Fin 4) ℝ), 0]
      (∑ i : Fin 2, w2 i = 1) ∧
      frKPSequestered w2 T2 0 = (ρ / 2) • 1 ∧
      frKPSequestered w2 T2 1 = -(ρ / 2) • 1 ∧
      (ρ ≠ 0 → frKPSequestered w2 T2 0 ≠ 0) := by
    intro ρ w2 T2
    have hw2 : ∑ i : Fin 2, w2 i = 1 := by
      simp [w2, Fin.sum_univ_two]
      norm_num
    have hAvg2 : frVolAvgTrace w2 T2 = 2 * ρ := by
      simp [frVolAvgTrace, w2, T2, Fin.sum_univ_two, hTr1]
      ring
    have h0 : frKPSequestered w2 T2 0 = (ρ / 2) • 1 := by
      ext a b
      simp [frKPSequestered, hAvg2, T2]
      ring
    have h1 : frKPSequestered w2 T2 1 = -(ρ / 2) • 1 := by
      ext a b
      simp [frKPSequestered, hAvg2, T2]
      ring
    refine ⟨hw2, h0, h1, ?_⟩
    intro hρ hEq0
    rw [h0] at hEq0
    have h00 := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℝ => M 0 0) hEq0
    simp only [Matrix.smul_apply, smul_eq_mul, Matrix.one_apply_eq, mul_one,
      Matrix.zero_apply] at h00
    exact hρ (by linarith)
  have hBnd : ∀ (N : ℕ) (w : Fin N → ℝ) (T : Fin N → Matrix (Fin 4) (Fin 4) ℝ)
      (R_avg δR κ : ℝ) (i : Fin N),
      κ ≠ 0 →
      κ • (T i - frKPLambdaBare w T (R_avg + δR) κ • 1) -
        κ • (T i - frKPLambdaBare w T R_avg κ • 1) = (-(δR / 4)) • 1 := by
    intro N w T R_avg δR κ i hκ
    ext a b
    simp only [frKPLambdaBare, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
    field_simp [hκ]
    ring
  have hDeSitter : ∀ (N : ℕ) (w : Fin N → ℝ) (Λ_int κ : ℝ),
      κ ≠ 0 →
      let G0 : Matrix (Fin 4) (Fin 4) ℝ :=
        κ • ((0 : Matrix (Fin 4) (Fin 4) ℝ) -
          frKPLambdaBare w (fun _ : Fin N => (0 : Matrix (Fin 4) (Fin 4) ℝ)) (4 * Λ_int) κ • 1)
      G0 = (-Λ_int) • 1 ∧ -G0.trace = 4 * Λ_int := by
    intro N w Λ_int κ hκ G0
    have hAvg0 : frVolAvgTrace w (fun _ : Fin N => (0 : Matrix (Fin 4) (Fin 4) ℝ)) = 0 := by
      simp [frVolAvgTrace, Matrix.trace_zero]
    have hG0 : G0 = (-Λ_int) • (1 : Matrix (Fin 4) (Fin 4) ℝ) := by
      ext a b
      simp only [G0, frKPLambdaBare, hAvg0, Matrix.sub_apply, Matrix.zero_apply, Matrix.smul_apply,
        smul_eq_mul]
      field_simp [hκ]
      ring
    refine ⟨hG0, ?_⟩
    rw [hG0, Matrix.trace_smul, smul_eq_mul, hTr1]
    ring
  exact ⟨hAvgShift, hConstrIff, hCancel, hInhom, ⟨hBnd, hDeSitter⟩⟩

end Frontier
end Vibe

end
