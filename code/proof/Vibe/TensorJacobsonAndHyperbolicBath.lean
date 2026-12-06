module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Rat.Defs
public import Vibe.Base.D4Roots
public import Vibe.CuspGrowth
public import Vibe.ObserverPatchReggeEquilibrium

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Ten-Frame Linearized Tensor Jacobson Algebra, 24-Cell Shifted-Laplacian Schur Elimination, and Hyperbolic Bath Bounds

Scope: Purely algebraic ten-frame D4-adapted timelike observer tensor reconstruction (G_uv = 8 pi G_eff T_uv across all 10 symmetric components with explicit rational inverse and 9-null-ray cosmological-constant kernel, conditional on boost covariance and local Gibbs modularity), exact linearized 4D contracted Bianchi identity forcing stress-energy conservation (k^u T_uv = 0), exact finite-dimensional commuting/spectral-basis (diagonal) modular first-law and quadratic relative-entropy sandwich bounds, exact 1-star 24-cell shifted-graph-Laplacian (4 I_24 - A_24) spectrum (1 negative mode, 4 translation zero modes, 3 disjoint 16-cell positive blocks) with indefinite Schur-complement negative-cone and zero-mode preservation, and end-to-end algebraic ten-frame bridge.
Does not prove: Non-perturbative nonlinear 4D UV-complete quantum gravity, boost covariance across discrete lattice frames, non-commuting quantum density-matrix relative entropy inside Lean, derivation of Bisognano-Wichmann local geometric modular Hamiltonians for non-thermal dynamical states from bare U, 4D simplicial Regge Hessian RG beyond the 1-star shifted graph Laplacian 4 I_24 - A_24, full 3+1D dynamical black-hole collapse and evaporation from bare U, or numerical quantum circuit and rotated-Petz trace norms inside Lean.

Lean `4.35.0` + Mathlib `v4.35.0` formalization extending `Vibe.ObserverPatchReggeEquilibrium`
and `Vibe.CuspGrowth` with five public headline theorems accompanying the standalone
deterministic verification suite `test/verify/tensor-jacobson-and-hyperbolic-bath.ts`.

Headline theorems:

1. `Vibe.TensorJacobsonAndHyperbolicBath.thm_tjh_ten_frame_tensor_reconstruction`:
   Purely algebraic ten-frame reconstruction on explicit `D₄`-adapted rational unit future-directed
   timelike observer 4-velocities (`γ ∈ {1, 5/4, 3}`), exact integer-cleared `10 × 10` inverse
   certificate `(16 M)(360 M⁻¹) = 5760 I_10`, exact bidirectional full 10-component symmetric
   tensor reconstruction `G_μν u^μ u^ν = c T_μν u^μ u^ν ↔ G_μν = c T_μν`, and 9 exact rational
   `D₄`-adapted null rays leaving the cosmological-constant trace `Λ η_μν` in the kernel.
2. `Vibe.TensorJacobsonAndHyperbolicBath.thm_tjh_linearized_bianchi_and_conservation`:
   Exact symmetry and linearized contracted Bianchi identity `k^μ G_μν(h, k) = 0` for arbitrary
   4-momentum `k` and arbitrary symmetric metric perturbation `h`, forcing linearized
   stress-energy conservation `k^μ T_μν = 0` and unimodular constancy `k_ν Λ = 0`.
3. `Vibe.TensorJacobsonAndHyperbolicBath.thm_tjh_microscopic_modular_first_law_and_relative_entropy`:
   Exact finite-dimensional commuting/spectral-basis (diagonal) identity `2 π δ⟨K_q⟩ - δS = D(p ‖ q)`,
   Gibbs/KL positivity `D(p ‖ q) ≥ 0`, and exact two-sided `O(ε²)` first-law sandwich
   `0 ≤ 2 π δ⟨K_q⟩ - δS(q + ε δ, q) ≤ ε² ∑_i δ_i² / q_i` for arbitrary positive diagonal spectra `q`
   and traceless perturbations `δ`.
4. `Vibe.TensorJacobsonAndHyperbolicBath.thm_tjh_24cell_regge_hessian_inertia_and_indefinite_schur`:
   Exact 1-star 24-cell shifted-graph-Laplacian (`4 I_24 - A_24`) spectrum built from
   `Vibe.Base.D4.root24` (exact `-4` uniform mode, 4 orthogonal translation zero modes, and
   3 disjoint size-8 16-cell independent sets with `H|_{C_k} = 4 I_8 ≻ 0`), paired with
   general indefinite block Schur-complement completing-the-square, negative-mode cone
   equivalence, zero-mode bijection, and zero-mode invariance under orthogonal rank-update shifts.
5. `Vibe.TensorJacobsonAndHyperbolicBath.thm_tjh_finite_port_ten_frame_einstein_bridge`:
   Purely algebraic end-to-end bridge uniting `Vibe.ObserverPatchReggeEquilibrium.opDeltaSUV`,
   `opDeltaSMatter`, and `opGeff` across the 10 boosted `D₄` frames (conditional on boost
   covariance and local Gibbs modularity) to all 10 components of `G_μν = 8 π G_eff T_μν` and
   exact linearized stress-energy conservation `k^μ T_μν = 0`.

The elementary Page-tent / bath-capacity helper (`thm_tjh_hyperbolic_bath_page_bound_and_petz_floor`)
contains no Petz recovery map and is retained as a private internal helper.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace TensorJacobsonAndHyperbolicBath

/-! ## Section 1: Ten `D₄`-Adapted Timelike Observer Frames and Full 10-Component Tensor Reconstruction -/

/-- Exact Minkowski signature vector `η = diag(-1, 1, 1, 1)` over `ℝ`. -/
def tjhSig (μ : Fin 4) : ℝ :=
  if μ = 0 then -1 else 1

/-- Exact Minkowski metric tensor `η_μν = diag(-1, 1, 1, 1)` over `ℝ`. -/
def tjhEta (μ ν : Fin 4) : ℝ :=
  if μ = ν then tjhSig μ else 0

/-- Ten explicit `D₄`-adapted unit future-directed timelike observer 4-velocities over `ℚ`:
    rest frame (`γ = 1`), six axial boosts (`γ = 5/4`, `v = ±3/5`), and three spatial `D₃ ⊂ D₄`
    root boosts `(3, 2, 2, 0)`, `(3, 2, 0, 2)`, `(3, 0, 2, 2)` (`γ = 3 = cosh η₀`). -/
def tjhFrame (a : Fin 10) (μ : Fin 4) : ℚ :=
  if a = 0 then (if μ = 0 then 1 else 0)
  else if a = 1 then (if μ = 0 then 5 / 4 else if μ = 1 then 3 / 4 else 0)
  else if a = 2 then (if μ = 0 then 5 / 4 else if μ = 2 then 3 / 4 else 0)
  else if a = 3 then (if μ = 0 then 5 / 4 else if μ = 3 then 3 / 4 else 0)
  else if a = 4 then (if μ = 0 then 5 / 4 else if μ = 1 then -(3 / 4) else 0)
  else if a = 5 then (if μ = 0 then 5 / 4 else if μ = 2 then -(3 / 4) else 0)
  else if a = 6 then (if μ = 0 then 5 / 4 else if μ = 3 then -(3 / 4) else 0)
  else if a = 7 then (if μ = 0 then 3 else if μ = 1 then 2 else if μ = 2 then 2 else 0)
  else if a = 8 then (if μ = 0 then 3 else if μ = 1 then 2 else if μ = 3 then 2 else 0)
  else (if μ = 0 then 3 else if μ = 2 then 2 else if μ = 3 then 2 else 0)

/-- Real-valued cast of the 10 observer 4-velocities. -/
def tjhFrameR (a : Fin 10) (μ : Fin 4) : ℝ :=
  (tjhFrame a μ : ℝ)

/-- Integer coordinates of the 9 explicit `D₄`-adapted future-directed null rays
    (`k₀² = k₁² + k₂² + k₃²`): six axial light rays `(1, ±1, 0, 0)` etc. and three Pythagorean
    rays `(3, 2, 2, 1)` etc. -/
def tjhNullRayZ (b : Fin 9) (μ : Fin 4) : ℤ :=
  match b.val, μ.val with
  | 0, 0 => 1
  | 0, 1 => 1
  | 1, 0 => 1
  | 1, 1 => -1
  | 2, 0 => 1
  | 2, 2 => 1
  | 3, 0 => 1
  | 3, 2 => -1
  | 4, 0 => 1
  | 4, 3 => 1
  | 5, 0 => 1
  | 5, 3 => -1
  | 6, 0 => 3
  | 6, 1 => 2
  | 6, 2 => 2
  | 6, 3 => 1
  | 7, 0 => 3
  | 7, 1 => 2
  | 7, 2 => 1
  | 7, 3 => 2
  | 8, 0 => 3
  | 8, 1 => 1
  | 8, 2 => 2
  | 8, 3 => 2
  | _, _ => 0

/-- Nine explicit `D₄`-adapted future-directed rational null rays (`k₀² = k₁² + k₂² + k₃²`):
    six axial light rays `(1, ±1, 0, 0)` etc. and three Pythagorean rays `(3, 2, 2, 1)` etc. -/
def tjhNullRay (b : Fin 9) (μ : Fin 4) : ℚ :=
  (tjhNullRayZ b μ : ℚ)

/-- Real-valued cast of the 9 null rays. -/
def tjhNullRayR (b : Fin 9) (μ : Fin 4) : ℝ :=
  (tjhNullRay b μ : ℝ)

/-- Symmetric tensor contraction `S_μν u^μ u^ν = ∑_{μ,ν} S μ ν * u μ * u ν`. -/
def tjhContract (S : Fin 4 → Fin 4 → ℝ) (u : Fin 4 → ℝ) : ℝ :=
  ∑ μ : Fin 4, ∑ ν : Fin 4, S μ ν * u μ * u ν

/-- Integer-cleared `10 × 10` frame outer-product matrix `16 M` for the 10 observer frames
    ordered on `(S_00, S_11, S_22, S_33, S_01, S_02, S_03, S_12, S_13, S_23)`. -/
def tjhFrameMat16Z (a c : Fin 10) : ℤ :=
  match a.val, c.val with
  | 0, 0 => 16
  | 1, 0 => 25
  | 1, 1 => 9
  | 1, 4 => 30
  | 2, 0 => 25
  | 2, 2 => 9
  | 2, 5 => 30
  | 3, 0 => 25
  | 3, 3 => 9
  | 3, 6 => 30
  | 4, 0 => 25
  | 4, 1 => 9
  | 4, 4 => -30
  | 5, 0 => 25
  | 5, 2 => 9
  | 5, 5 => -30
  | 6, 0 => 25
  | 6, 3 => 9
  | 6, 6 => -30
  | 7, 0 => 144
  | 7, 1 => 64
  | 7, 2 => 64
  | 7, 4 => 192
  | 7, 5 => 192
  | 7, 7 => 128
  | 8, 0 => 144
  | 8, 1 => 64
  | 8, 3 => 64
  | 8, 4 => 192
  | 8, 6 => 192
  | 8, 8 => 128
  | 9, 0 => 144
  | 9, 2 => 64
  | 9, 3 => 64
  | 9, 5 => 192
  | 9, 6 => 192
  | 9, 9 => 128
  | _, _ => 0

/-- Integer-cleared `10 × 10` exact inverse `360 M⁻¹` satisfying `(16 M)(360 M⁻¹) = 5760 I_10`. -/
def tjhFrameInv360Z (c a : Fin 10) : ℤ :=
  match c.val, a.val with
  | 0, 0 => 360
  | 1, 0 => -1000
  | 1, 1 => 320
  | 1, 4 => 320
  | 2, 0 => -1000
  | 2, 2 => 320
  | 2, 5 => 320
  | 3, 0 => -1000
  | 3, 3 => 320
  | 3, 6 => 320
  | 4, 1 => 96
  | 4, 4 => -96
  | 5, 2 => 96
  | 5, 5 => -96
  | 6, 3 => 96
  | 6, 6 => -96
  | 7, 0 => 595
  | 7, 1 => -304
  | 7, 2 => -304
  | 7, 4 => -16
  | 7, 5 => -16
  | 7, 7 => 45
  | 8, 0 => 595
  | 8, 1 => -304
  | 8, 3 => -304
  | 8, 4 => -16
  | 8, 6 => -16
  | 8, 8 => 45
  | 9, 0 => 595
  | 9, 2 => -304
  | 9, 3 => -304
  | 9, 5 => -16
  | 9, 6 => -16
  | 9, 9 => 45
  | _, _ => 0

/-- Exact rational frame matrix `M = (1/16) (16 M)`. -/
def tjhFrameMatQ (a c : Fin 10) : ℚ :=
  (tjhFrameMat16Z a c : ℚ) / 16

/-- Exact rational inverse frame matrix `M⁻¹ = (1/360) (360 M⁻¹)`. -/
def tjhFrameInvQ (c a : Fin 10) : ℚ :=
  (tjhFrameInv360Z c a : ℚ) / 360

/-- Exact rational symmetric component entry `M_{a,c}` computed directly from `tjhFrame`. -/
def tjhFrameOuterQ (a c : Fin 10) : ℚ :=
  match c.val with
  | 0 => tjhFrame a 0 * tjhFrame a 0
  | 1 => tjhFrame a 1 * tjhFrame a 1
  | 2 => tjhFrame a 2 * tjhFrame a 2
  | 3 => tjhFrame a 3 * tjhFrame a 3
  | 4 => 2 * tjhFrame a 0 * tjhFrame a 1
  | 5 => 2 * tjhFrame a 0 * tjhFrame a 2
  | 6 => 2 * tjhFrame a 0 * tjhFrame a 3
  | 7 => 2 * tjhFrame a 1 * tjhFrame a 2
  | 8 => 2 * tjhFrame a 1 * tjhFrame a 3
  | 9 => 2 * tjhFrame a 2 * tjhFrame a 3
  | _ => 0

/-- Integer-cleared observer 4-velocities `4 u_a` satisfying `tjhFrame a μ = (tjhFrame4Z a μ : ℚ) / 4`. -/
private def tjhFrame4Z (a : Fin 10) (μ : Fin 4) : ℤ :=
  if a = 0 then (if μ = 0 then 4 else 0)
  else if a = 1 then (if μ = 0 then 5 else if μ = 1 then 3 else 0)
  else if a = 2 then (if μ = 0 then 5 else if μ = 2 then 3 else 0)
  else if a = 3 then (if μ = 0 then 5 else if μ = 3 then 3 else 0)
  else if a = 4 then (if μ = 0 then 5 else if μ = 1 then -3 else 0)
  else if a = 5 then (if μ = 0 then 5 else if μ = 2 then -3 else 0)
  else if a = 6 then (if μ = 0 then 5 else if μ = 3 then -3 else 0)
  else if a = 7 then (if μ = 0 then 12 else if μ = 1 then 8 else if μ = 2 then 8 else 0)
  else if a = 8 then (if μ = 0 then 12 else if μ = 1 then 8 else if μ = 3 then 8 else 0)
  else (if μ = 0 then 12 else if μ = 2 then 8 else if μ = 3 then 8 else 0)

/-- Integer-cleared outer-product matrix `16 M_{a,c}` computed directly from `tjhFrame4Z`. -/
private def tjhFrameOuter16Z (a c : Fin 10) : ℤ :=
  match c.val with
  | 0 => tjhFrame4Z a 0 * tjhFrame4Z a 0
  | 1 => tjhFrame4Z a 1 * tjhFrame4Z a 1
  | 2 => tjhFrame4Z a 2 * tjhFrame4Z a 2
  | 3 => tjhFrame4Z a 3 * tjhFrame4Z a 3
  | 4 => 2 * tjhFrame4Z a 0 * tjhFrame4Z a 1
  | 5 => 2 * tjhFrame4Z a 0 * tjhFrame4Z a 2
  | 6 => 2 * tjhFrame4Z a 0 * tjhFrame4Z a 3
  | 7 => 2 * tjhFrame4Z a 1 * tjhFrame4Z a 2
  | 8 => 2 * tjhFrame4Z a 1 * tjhFrame4Z a 3
  | 9 => 2 * tjhFrame4Z a 2 * tjhFrame4Z a 3
  | _ => 0

private theorem tjhFrame_eq_div4 (a : Fin 10) (μ : Fin 4) :
    tjhFrame a μ = (tjhFrame4Z a μ : ℚ) / 4 := by
  fin_cases a <;> fin_cases μ <;> norm_num [tjhFrame, tjhFrame4Z]

private theorem tjhFrameOuterQ_eq_div16 (a c : Fin 10) :
    tjhFrameOuterQ a c = (tjhFrameOuter16Z a c : ℚ) / 16 := by
  rcases c with ⟨v, hv⟩
  have hv10 :
      v = 0 ∨ v = 1 ∨ v = 2 ∨ v = 3 ∨ v = 4 ∨ v = 5 ∨ v = 6 ∨ v = 7 ∨ v = 8 ∨ v = 9 := by
    omega
  rcases hv10 with rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl <;>
    simp only [tjhFrameOuterQ, tjhFrameOuter16Z, tjhFrame_eq_div4, Int.cast_mul, Int.cast_ofNat] <;>
    ring

/-- Expanding `tjhContract S u` into the 10 independent components of a symmetric 4×4 tensor. -/
private theorem tjh_contract_symm (S : Fin 4 → Fin 4 → ℝ)
    (hSym : ∀ μ ν : Fin 4, S μ ν = S ν μ) (u : Fin 4 → ℝ) :
    tjhContract S u =
      S 0 0 * u 0 * u 0 + S 1 1 * u 1 * u 1 + S 2 2 * u 2 * u 2 + S 3 3 * u 3 * u 3 +
      2 * S 0 1 * u 0 * u 1 + 2 * S 0 2 * u 0 * u 2 + 2 * S 0 3 * u 0 * u 3 +
      2 * S 1 2 * u 1 * u 2 + 2 * S 1 3 * u 1 * u 3 + 2 * S 2 3 * u 2 * u 3 := by
  unfold tjhContract
  simp only [Fin.sum_univ_four]
  have h10 : S 1 0 = S 0 1 := hSym 1 0
  have h20 : S 2 0 = S 0 2 := hSym 2 0
  have h30 : S 3 0 = S 0 3 := hSym 3 0
  have h21 : S 2 1 = S 1 2 := hSym 2 1
  have h31 : S 3 1 = S 1 3 := hSym 3 1
  have h32 : S 3 2 = S 2 3 := hSym 3 2
  rw [h10, h20, h30, h21, h31, h32]
  ring

/-- Vanishing of a symmetric 4×4 tensor across the 10 observer frames forces every entry to vanish. -/
private theorem tjh_ten_frame_zero_forces_zero (D : Fin 4 → Fin 4 → ℝ)
    (hSym : ∀ μ ν : Fin 4, D μ ν = D ν μ)
    (hAll : ∀ a : Fin 10, tjhContract D (tjhFrameR a) = 0) :
    ∀ μ ν : Fin 4, D μ ν = 0 := by
  have h0 := hAll 0
  have h1 := hAll 1
  have h2 := hAll 2
  have h3 := hAll 3
  have h4 := hAll 4
  have h5 := hAll 5
  have h6 := hAll 6
  have h7 := hAll 7
  have h8 := hAll 8
  have h9 := hAll 9
  rw [tjh_contract_symm D hSym] at h0 h1 h2 h3 h4 h5 h6 h7 h8 h9
  norm_num [tjhFrameR, tjhFrame] at h0 h1 h2 h3 h4 h5 h6 h7 h8 h9
  have d00 : D 0 0 = 0 := by linarith
  have d11 : D 1 1 = 0 := by linarith
  have d01 : D 0 1 = 0 := by linarith
  have d22 : D 2 2 = 0 := by linarith
  have d02 : D 0 2 = 0 := by linarith
  have d33 : D 3 3 = 0 := by linarith
  have d03 : D 0 3 = 0 := by linarith
  have d12 : D 1 2 = 0 := by linarith
  have d13 : D 1 3 = 0 := by linarith
  have d23 : D 2 3 = 0 := by linarith
  intro μ ν
  fin_cases μ <;> fin_cases ν <;>
    first
    | exact d00
    | exact d11
    | exact d22
    | exact d33
    | exact d01
    | exact d02
    | exact d03
    | exact d12
    | exact d13
    | exact d23
    | (rw [hSym]; exact d01)
    | (rw [hSym]; exact d02)
    | (rw [hSym]; exact d03)
    | (rw [hSym]; exact d12)
    | (rw [hSym]; exact d13)
    | (rw [hSym]; exact d23)

/-- Headline Theorem 1: Ten explicit `D₄`-adapted unit future-directed timelike observer
    4-velocities (`γ ∈ {1, 5/4, 3}`) form an exact invertible `10 × 10` rational frame matrix
    (`(16 M)(360 M⁻¹) = 5760 I_10`, `M M⁻¹ = I_10 = M⁻¹ M`), uniquely forcing all 10 components
    of `G_μν = c T_μν` from scalar contractions `G_μν u^μ u^ν = c T_μν u^μ u^ν`, while 9 exact
    `D₄`-adapted null rays leave the cosmological-constant trace `Λ η_μν` in their kernel. -/
theorem thm_tjh_ten_frame_tensor_reconstruction :
    (∀ a : Fin 10,
      0 < tjhFrame a 0 ∧
      tjhFrame a 0 ^ 2 - tjhFrame a 1 ^ 2 - tjhFrame a 2 ^ 2 - tjhFrame a 3 ^ 2 = 1) ∧
    ((∀ a c : Fin 10, tjhFrameOuterQ a c = tjhFrameMatQ a c) ∧
      (∀ i j : Fin 10,
        (∑ k : Fin 10, tjhFrameMat16Z i k * tjhFrameInv360Z k j) = if i = j then 5760 else 0) ∧
      (∀ i j : Fin 10,
        (∑ k : Fin 10, tjhFrameInv360Z i k * tjhFrameMat16Z k j) = if i = j then 5760 else 0) ∧
      (∀ i j : Fin 10,
        (∑ k : Fin 10, tjhFrameMatQ i k * tjhFrameInvQ k j) = if i = j then 1 else 0)) ∧
    (∀ (G T : Fin 4 → Fin 4 → ℝ) (c : ℝ),
      (∀ μ ν : Fin 4, G μ ν = G ν μ) →
      (∀ μ ν : Fin 4, T μ ν = T ν μ) →
      ((∀ a : Fin 10, tjhContract G (tjhFrameR a) = c * tjhContract T (tjhFrameR a)) ↔
        ∀ μ ν : Fin 4, G μ ν = c * T μ ν)) ∧
    ((∀ b : Fin 9,
        0 < tjhNullRay b 0 ∧
        tjhNullRay b 0 ^ 2 - tjhNullRay b 1 ^ 2 - tjhNullRay b 2 ^ 2 - tjhNullRay b 3 ^ 2 = 0) ∧
      (∀ (Λ : ℝ) (b : Fin 9),
        tjhContract (fun μ ν => Λ * tjhEta μ ν) (tjhNullRayR b) = 0)) := by
  have hLeftZ : ∀ i j : Fin 10,
      (∑ k : Fin 10, tjhFrameMat16Z i k * tjhFrameInv360Z k j) = if i = j then 5760 else 0 := by
    decide
  have hRightZ : ∀ i j : Fin 10,
      (∑ k : Fin 10, tjhFrameInv360Z i k * tjhFrameMat16Z k j) = if i = j then 5760 else 0 := by
    decide
  have hFrameNormZ : ∀ a : Fin 10,
      0 < tjhFrame4Z a 0 ∧
      tjhFrame4Z a 0 ^ 2 - tjhFrame4Z a 1 ^ 2 - tjhFrame4Z a 2 ^ 2 - tjhFrame4Z a 3 ^ 2 = 16 := by
    decide
  have hOuterZ : ∀ a c : Fin 10, tjhFrameOuter16Z a c = tjhFrameMat16Z a c := by
    decide
  have hNullInt : ∀ b : Fin 9,
      0 < tjhNullRayZ b 0 ∧
      tjhNullRayZ b 0 ^ 2 - tjhNullRayZ b 1 ^ 2 - tjhNullRayZ b 2 ^ 2 - tjhNullRayZ b 3 ^ 2 = 0 := by
    decide
  have hFrameNorm : ∀ a : Fin 10,
      0 < tjhFrame a 0 ∧
      tjhFrame a 0 ^ 2 - tjhFrame a 1 ^ 2 - tjhFrame a 2 ^ 2 - tjhFrame a 3 ^ 2 = 1 := by
    intro a
    obtain ⟨hPosZ, hEqZ⟩ := hFrameNormZ a
    rw [tjhFrame_eq_div4 a 0, tjhFrame_eq_div4 a 1, tjhFrame_eq_div4 a 2, tjhFrame_eq_div4 a 3]
    constructor
    · have hPosQ : (0 : ℚ) < (tjhFrame4Z a 0 : ℚ) := by exact_mod_cast hPosZ
      linarith
    · have hEqQ : (tjhFrame4Z a 0 : ℚ) ^ 2 - (tjhFrame4Z a 1 : ℚ) ^ 2 -
          (tjhFrame4Z a 2 : ℚ) ^ 2 - (tjhFrame4Z a 3 : ℚ) ^ 2 = 16 := by
        exact_mod_cast hEqZ
      have hAlg :
          ((tjhFrame4Z a 0 : ℚ) / 4) ^ 2 - ((tjhFrame4Z a 1 : ℚ) / 4) ^ 2 -
          ((tjhFrame4Z a 2 : ℚ) / 4) ^ 2 - ((tjhFrame4Z a 3 : ℚ) / 4) ^ 2 =
          ((tjhFrame4Z a 0 : ℚ) ^ 2 - (tjhFrame4Z a 1 : ℚ) ^ 2 -
           (tjhFrame4Z a 2 : ℚ) ^ 2 - (tjhFrame4Z a 3 : ℚ) ^ 2) / 16 := by
        ring
      rw [hAlg, hEqQ]
      norm_num
  have hFrameOuter : ∀ a c : Fin 10, tjhFrameOuterQ a c = tjhFrameMatQ a c := by
    intro a c
    rw [tjhFrameOuterQ_eq_div16 a c, hOuterZ a c]
    rfl
  have hNullZ : ∀ b : Fin 9,
      0 < tjhNullRay b 0 ∧
      tjhNullRay b 0 ^ 2 - tjhNullRay b 1 ^ 2 - tjhNullRay b 2 ^ 2 - tjhNullRay b 3 ^ 2 = 0 := by
    intro b
    obtain ⟨hPos, hEq⟩ := hNullInt b
    unfold tjhNullRay
    exact ⟨by exact_mod_cast hPos, by exact_mod_cast hEq⟩
  refine ⟨hFrameNorm, ⟨hFrameOuter, hLeftZ, hRightZ, ?_⟩, ?_, ⟨hNullZ, ?_⟩⟩
  · intro i j
    unfold tjhFrameMatQ tjhFrameInvQ
    have hCast : (∑ k : Fin 10, ((tjhFrameMat16Z i k : ℚ) * (tjhFrameInv360Z k j : ℚ))) =
        ((if i = j then (5760 : ℤ) else 0 : ℤ) : ℚ) := by
      have hInt := congrArg (Int.cast : ℤ → ℚ) (hLeftZ i j)
      simpa only [Int.cast_sum, Int.cast_mul] using hInt
    have hFac : (∑ k : Fin 10, ((tjhFrameMat16Z i k : ℚ) / 16) * ((tjhFrameInv360Z k j : ℚ) / 360)) =
        (∑ k : Fin 10, ((tjhFrameMat16Z i k : ℚ) * (tjhFrameInv360Z k j : ℚ))) / 5760 := by
      rw [div_eq_mul_inv, Finset.sum_mul]
      refine Finset.sum_congr rfl fun k _ => ?_
      ring
    rw [hFac, hCast]
    by_cases hij : i = j
    · subst hij
      norm_num
    · simp [hij]
  · intro G T c hSymG hSymT
    constructor
    · intro hFrames
      let D : Fin 4 → Fin 4 → ℝ := fun μ ν => G μ ν - c * T μ ν
      have hSymD : ∀ μ ν : Fin 4, D μ ν = D ν μ := by
        intro μ ν
        dsimp only [D]
        rw [hSymG μ ν, hSymT μ ν]
      have hZeroD : ∀ a : Fin 10, tjhContract D (tjhFrameR a) = 0 := by
        intro a
        have hSub : tjhContract D (tjhFrameR a) =
            tjhContract G (tjhFrameR a) - c * tjhContract T (tjhFrameR a) := by
          unfold tjhContract
          dsimp only [D]
          rw [Finset.mul_sum]
          rw [← Finset.sum_sub_distrib]
          refine Finset.sum_congr rfl fun μ _ => ?_
          rw [Finset.mul_sum, ← Finset.sum_sub_distrib]
          refine Finset.sum_congr rfl fun ν _ => ?_
          ring
        rw [hSub, hFrames a, sub_self]
      have hD0 := tjh_ten_frame_zero_forces_zero D hSymD hZeroD
      intro μ ν
      have hEq := hD0 μ ν
      dsimp only [D] at hEq
      linarith
    · intro hComp a
      unfold tjhContract
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun μ _ => ?_
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun ν _ => ?_
      rw [hComp μ ν]
      ring
  · intro Λ b
    have hNullEq := (hNullZ b).2
    have hCast := congrArg (Rat.cast : ℚ → ℝ) hNullEq
    simp only [Rat.cast_sub, Rat.cast_pow, Rat.cast_zero] at hCast
    have hExpand :
        tjhContract (fun μ ν => Λ * tjhEta μ ν) (tjhNullRayR b) =
        -Λ * (tjhNullRayR b 0 ^ 2 - tjhNullRayR b 1 ^ 2 -
          tjhNullRayR b 2 ^ 2 - tjhNullRayR b 3 ^ 2) := by
      simp [tjhContract, tjhEta, tjhSig, Fin.sum_univ_four]
      ring
    rw [hExpand]
    unfold tjhNullRayR
    rw [hCast, mul_zero]

/-! ## Section 2: Linearized 4D Contracted Bianchi Identity and Stress-Energy Conservation -/

/-- Minkowski trace `h = η^{αβ} h_{αβ}` of a metric perturbation `h`. -/
def tjhTrace (h : Fin 4 → Fin 4 → ℝ) : ℝ :=
  ∑ α : Fin 4, tjhSig α * h α α

/-- Minkowski momentum norm squared `k² = η^{αβ} k_α k_β`. -/
def tjhKSq (k : Fin 4 → ℝ) : ℝ :=
  ∑ α : Fin 4, tjhSig α * k α * k α

/-- Momentum-space divergence `(k · h)_ν = ∑_α η^{αα} k_α h_{αν}`. -/
def tjhDivH (h : Fin 4 → Fin 4 → ℝ) (k : Fin 4 → ℝ) (ν : Fin 4) : ℝ :=
  ∑ α : Fin 4, tjhSig α * k α * h α ν

/-- Double divergence `k^α k^β h_{αβ}`. -/
def tjhDoubleDiv (h : Fin 4 → Fin 4 → ℝ) (k : Fin 4 → ℝ) : ℝ :=
  ∑ α : Fin 4, ∑ β : Fin 4, tjhSig α * tjhSig β * k α * k β * h α β

/-- Exact linearized 4D Einstein tensor in momentum space:
    `2 G_μν(h, k) = k_μ (k·h)_ν + k_ν (k·h)_μ - k² h_μν - k_μ k_ν h - η_μν (k^α k^β h_{αβ} - k² h)`. -/
noncomputable def tjhLinEinstein (h : Fin 4 → Fin 4 → ℝ) (k : Fin 4 → ℝ) (μ ν : Fin 4) : ℝ :=
  (1 / 2 : ℝ) *
    (k μ * tjhDivH h k ν + k ν * tjhDivH h k μ - tjhKSq k * h μ ν -
      k μ * k ν * tjhTrace h -
      tjhEta μ ν * (tjhDoubleDiv h k - tjhKSq k * tjhTrace h))

/-- Exact signature square identity `η_{μμ}² = 1`. -/
private theorem tjh_sig_sq (ν : Fin 4) : tjhSig ν * tjhSig ν = 1 := by
  fin_cases ν <;> norm_num [tjhSig]

/-- Exact contraction `∑_μ η^{μμ} k_μ η_{μν} = k_ν`. -/
private theorem tjh_contract_k_eta (k : Fin 4 → ℝ) (ν : Fin 4) :
    (∑ μ : Fin 4, tjhSig μ * k μ * tjhEta μ ν) = k ν := by
  have hTerm : ∀ μ : Fin 4,
      tjhSig μ * k μ * tjhEta μ ν = if μ = ν then k ν else 0 := by
    intro μ
    by_cases hEq : μ = ν
    · subst hEq
      simp only [tjhEta, ↓reduceIte]
      have hSq := tjh_sig_sq μ
      calc
        tjhSig μ * k μ * tjhSig μ = (tjhSig μ * tjhSig μ) * k μ := by ring
        _ = 1 * k μ := by rw [hSq]
        _ = k μ := one_mul _
    · simp [tjhEta, hEq]
  simp only [hTerm, Finset.sum_ite_eq', Finset.mem_univ, ↓reduceIte]

/-- Headline Theorem 2: Exact symmetry and linearized contracted Bianchi identity
    `k^μ G_μν(h, k) = 0` for all 4-momenta `k` and symmetric perturbations `h`, immediately
    forcing linearized stress-energy conservation `k^μ T_μν = 0` under `G_μν = 8 π G_eff T_μν`
    and unimodular constancy `k_ν Λ = 0` under `G_μν + Λ η_μν = 8 π G_eff T_μν`. -/
theorem thm_tjh_linearized_bianchi_and_conservation :
    (∀ (h : Fin 4 → Fin 4 → ℝ) (k : Fin 4 → ℝ),
      (∀ μ ν : Fin 4, h μ ν = h ν μ) →
      (∀ μ ν : Fin 4, tjhLinEinstein h k μ ν = tjhLinEinstein h k ν μ) ∧
      (∀ ν : Fin 4, ∑ μ : Fin 4, tjhSig μ * k μ * tjhLinEinstein h k μ ν = 0)) ∧
    (∀ (h T : Fin 4 → Fin 4 → ℝ) (k : Fin 4 → ℝ) (Geff : ℝ),
      0 < Geff →
      (∀ μ ν : Fin 4, h μ ν = h ν μ) →
      (∀ μ ν : Fin 4, tjhLinEinstein h k μ ν = (8 * Real.pi * Geff) * T μ ν) →
      ∀ ν : Fin 4, ∑ μ : Fin 4, tjhSig μ * k μ * T μ ν = 0) ∧
    (∀ (h T : Fin 4 → Fin 4 → ℝ) (k : Fin 4 → ℝ) (Geff Λ : ℝ),
      (∀ μ ν : Fin 4, h μ ν = h ν μ) →
      (∀ μ ν : Fin 4, tjhLinEinstein h k μ ν + Λ * tjhEta μ ν = (8 * Real.pi * Geff) * T μ ν) →
      (∀ ν : Fin 4, ∑ μ : Fin 4, tjhSig μ * k μ * T μ ν = 0) →
      ∀ ν : Fin 4, k ν * Λ = 0) := by
  have hBianchi : ∀ (h : Fin 4 → Fin 4 → ℝ) (k : Fin 4 → ℝ),
      (∀ μ ν : Fin 4, h μ ν = h ν μ) →
      (∀ μ ν : Fin 4, tjhLinEinstein h k μ ν = tjhLinEinstein h k ν μ) ∧
      (∀ ν : Fin 4, ∑ μ : Fin 4, tjhSig μ * k μ * tjhLinEinstein h k μ ν = 0) := by
    intro h k hSym
    constructor
    · intro μ ν
      unfold tjhLinEinstein
      have hEtaSym : tjhEta μ ν = tjhEta ν μ := by
        unfold tjhEta
        by_cases hEq : μ = ν
        · subst hEq; simp
        · have hNe : ν ≠ μ := fun h' => hEq h'.symm
          simp [hEq, hNe]
      rw [hSym μ ν, hEtaSym]
      ring
    · intro ν
      unfold tjhLinEinstein
      have hSplit :
          (∑ μ : Fin 4, tjhSig μ * k μ *
            ((1 / 2 : ℝ) * (k μ * tjhDivH h k ν + k ν * tjhDivH h k μ - tjhKSq k * h μ ν -
              k μ * k ν * tjhTrace h -
              tjhEta μ ν * (tjhDoubleDiv h k - tjhKSq k * tjhTrace h)))) =
          (1 / 2 : ℝ) *
            ((∑ μ : Fin 4, (tjhSig μ * k μ * k μ) * tjhDivH h k ν) +
             (∑ μ : Fin 4, k ν * (tjhSig μ * k μ * tjhDivH h k μ)) -
             (∑ μ : Fin 4, tjhKSq k * (tjhSig μ * k μ * h μ ν)) -
             (∑ μ : Fin 4, (tjhSig μ * k μ * k μ) * (k ν * tjhTrace h)) -
             (∑ μ : Fin 4, (tjhSig μ * k μ * tjhEta μ ν) *
               (tjhDoubleDiv h k - tjhKSq k * tjhTrace h))) := by
        rw [← Finset.sum_add_distrib, ← Finset.sum_sub_distrib,
          ← Finset.sum_sub_distrib, ← Finset.sum_sub_distrib, Finset.mul_sum]
        refine Finset.sum_congr rfl fun μ _ => ?_
        ring
      rw [hSplit]
      have hS1 : (∑ μ : Fin 4, (tjhSig μ * k μ * k μ) * tjhDivH h k ν) =
          tjhKSq k * tjhDivH h k ν := by
        rw [← Finset.sum_mul]; rfl
      have hS2 : (∑ μ : Fin 4, k ν * (tjhSig μ * k μ * tjhDivH h k μ)) =
          k ν * tjhDoubleDiv h k := by
        rw [← Finset.mul_sum]
        congr 1
        unfold tjhDivH tjhDoubleDiv
        simp_rw [Finset.mul_sum]
        rw [Finset.sum_comm]
        refine Finset.sum_congr rfl fun α _ => Finset.sum_congr rfl fun μ _ => ?_
        ring
      have hS3 : (∑ μ : Fin 4, tjhKSq k * (tjhSig μ * k μ * h μ ν)) =
          tjhKSq k * tjhDivH h k ν := by
        rw [← Finset.mul_sum]; rfl
      have hS4 : (∑ μ : Fin 4, (tjhSig μ * k μ * k μ) * (k ν * tjhTrace h)) =
          tjhKSq k * (k ν * tjhTrace h) := by
        rw [← Finset.sum_mul]; rfl
      have hS5 : (∑ μ : Fin 4, (tjhSig μ * k μ * tjhEta μ ν) *
            (tjhDoubleDiv h k - tjhKSq k * tjhTrace h)) =
          k ν * (tjhDoubleDiv h k - tjhKSq k * tjhTrace h) := by
        rw [← Finset.sum_mul, tjh_contract_k_eta]
      rw [hS1, hS2, hS3, hS4, hS5]
      ring
  refine ⟨hBianchi, ?_, ?_⟩
  · intro h T k Geff hG hSym hEq ν
    have hpi : (0 : ℝ) < Real.pi := Real.pi_pos
    have hCoeffPos : 0 < 8 * Real.pi * Geff := by positivity
    have hDivG := (hBianchi h k hSym).2 ν
    have hRewrite :
        (∑ μ : Fin 4, tjhSig μ * k μ * tjhLinEinstein h k μ ν) =
        (8 * Real.pi * Geff) * (∑ μ : Fin 4, tjhSig μ * k μ * T μ ν) := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun μ _ => ?_
      rw [hEq μ ν]
      ring
    rw [hRewrite] at hDivG
    exact (mul_eq_zero.mp hDivG).resolve_left (ne_of_gt hCoeffPos)
  · intro h T k Geff Λ hSym hEq hCons ν
    have hDivG := (hBianchi h k hSym).2 ν
    have hSumEq :
        (∑ μ : Fin 4, tjhSig μ * k μ * (tjhLinEinstein h k μ ν + Λ * tjhEta μ ν)) =
        (8 * Real.pi * Geff) * (∑ μ : Fin 4, tjhSig μ * k μ * T μ ν) := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun μ _ => ?_
      rw [hEq μ ν]
      ring
    rw [hCons ν, mul_zero] at hSumEq
    have hExpand :
        (∑ μ : Fin 4, tjhSig μ * k μ * (tjhLinEinstein h k μ ν + Λ * tjhEta μ ν)) =
        (∑ μ : Fin 4, tjhSig μ * k μ * tjhLinEinstein h k μ ν) +
        (∑ μ : Fin 4, (tjhSig μ * k μ * tjhEta μ ν) * Λ) := by
      rw [← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun μ _ => ?_
      ring
    rw [hExpand, hDivG, zero_add, ← Finset.sum_mul, tjh_contract_k_eta] at hSumEq
    exact hSumEq

/-! ## Section 3: Commuting / Spectral-Basis (Diagonal) Modular First Law and Relative Entropy Sandwich -/

/-- Spectral / diagonal Shannon entropy `S(p) = - ∑_i p_i ln p_i`. -/
noncomputable def tjhEntropy {n : ℕ} (p : Fin n → ℝ) : ℝ :=
  -∑ i : Fin n, p i * Real.log (p i)

/-- Commuting / spectral-basis modular first-order variation `2 π δ⟨K_q⟩ = - ∑_i (p_i - q_i) ln q_i`. -/
noncomputable def tjhTwoPiDeltaK {n : ℕ} (p q : Fin n → ℝ) : ℝ :=
  -∑ i : Fin n, (p i - q i) * Real.log (q i)

/-- Commuting / diagonal Kullback-Leibler relative entropy `D(p ‖ q) = ∑_i p_i (ln p_i - ln q_i)`. -/
noncomputable def tjhRelEntropy {n : ℕ} (p q : Fin n → ℝ) : ℝ :=
  ∑ i : Fin n, p i * (Real.log (p i) - Real.log (q i))

/-- Chi-squared / diagonal Fisher quadratic norm `χ²(δ, q) = ∑_i δ_i² / q_i`. -/
noncomputable def tjhChiSq {n : ℕ} (δ q : Fin n → ℝ) : ℝ :=
  ∑ i : Fin n, δ i ^ 2 / q i

/-- Headline Theorem 3: Exact finite-dimensional commuting/spectral-basis (diagonal) modular
    first-law identity `2 π δ⟨K_q⟩ - δS = D(p ‖ q)`, Gibbs/KL non-negativity `D(p ‖ q) ≥ 0`,
    and exact two-sided `O(ε²)` first-law sandwich
    `0 ≤ 2 π δ⟨K_q⟩ - δS(q + ε δ, q) ≤ ε² χ²(δ, q)` for commuting diagonal probability spectra
    (does not formalize non-commuting quantum density matrices inside Lean). -/
theorem thm_tjh_microscopic_modular_first_law_and_relative_entropy :
    (∀ (n : ℕ) (p q : Fin n → ℝ),
      tjhTwoPiDeltaK p q - (tjhEntropy p - tjhEntropy q) = tjhRelEntropy p q) ∧
    (∀ (n : ℕ) (p q : Fin n → ℝ),
      (∀ i : Fin n, 0 < p i) →
      (∀ i : Fin n, 0 < q i) →
      (∑ i : Fin n, p i) = 1 →
      (∑ i : Fin n, q i) = 1 →
      0 ≤ tjhRelEntropy p q ∧ tjhEntropy p - tjhEntropy q ≤ tjhTwoPiDeltaK p q) ∧
    (∀ (n : ℕ) (q δ : Fin n → ℝ) (ε : ℝ),
      (∀ i : Fin n, 0 < q i) →
      (∑ i : Fin n, q i) = 1 →
      (∑ i : Fin n, δ i) = 0 →
      (∀ i : Fin n, 0 < q i + ε * δ i) →
      0 ≤ tjhTwoPiDeltaK (fun i => q i + ε * δ i) q -
            (tjhEntropy (fun i => q i + ε * δ i) - tjhEntropy q) ∧
      tjhTwoPiDeltaK (fun i => q i + ε * δ i) q -
            (tjhEntropy (fun i => q i + ε * δ i) - tjhEntropy q) ≤
        ε ^ 2 * tjhChiSq δ q) := by
  have hId : ∀ (n : ℕ) (p q : Fin n → ℝ),
      tjhTwoPiDeltaK p q - (tjhEntropy p - tjhEntropy q) = tjhRelEntropy p q := by
    intro n p q
    unfold tjhTwoPiDeltaK tjhEntropy tjhRelEntropy
    have hAlg :
        (-∑ i : Fin n, (p i - q i) * Real.log (q i)) -
          ((-∑ i : Fin n, p i * Real.log (p i)) - (-∑ i : Fin n, q i * Real.log (q i))) =
        ∑ i : Fin n, (p i * Real.log (p i) - q i * Real.log (q i) -
          (p i - q i) * Real.log (q i)) := by
      simp only [Finset.sum_sub_distrib]
      ring
    rw [hAlg]
    refine Finset.sum_congr rfl fun i _ => ?_
    ring
  have hPos : ∀ (n : ℕ) (p q : Fin n → ℝ),
      (∀ i : Fin n, 0 < p i) →
      (∀ i : Fin n, 0 < q i) →
      (∑ i : Fin n, p i) = 1 →
      (∑ i : Fin n, q i) = 1 →
      0 ≤ tjhRelEntropy p q := by
    intro n p q hp hq hSumP hSumQ
    have hTerm : ∀ i : Fin n, p i * (Real.log (q i) - Real.log (p i)) ≤ q i - p i := by
      intro i
      have hLog := Real.log_le_sub_one_of_pos (div_pos (hq i) (hp i))
      rw [Real.log_div (ne_of_gt (hq i)) (ne_of_gt (hp i))] at hLog
      have hMul := mul_le_mul_of_nonneg_left hLog (le_of_lt (hp i))
      have hSimpl : p i * (q i / p i - 1) = q i - p i := by
        have hpNe : p i ≠ 0 := ne_of_gt (hp i)
        field_simp
      linarith
    have hSumLe : (∑ i : Fin n, p i * (Real.log (q i) - Real.log (p i))) ≤
        ∑ i : Fin n, (q i - p i) :=
      Finset.sum_le_sum fun i _ => hTerm i
    rw [Finset.sum_sub_distrib, hSumQ, hSumP, sub_self] at hSumLe
    have hNeg : (∑ i : Fin n, p i * (Real.log (q i) - Real.log (p i))) = -tjhRelEntropy p q := by
      unfold tjhRelEntropy
      rw [← Finset.sum_neg_distrib]
      refine Finset.sum_congr rfl fun i _ => ?_
      ring
    linarith
  refine ⟨hId, ?_, ?_⟩
  · intro n p q hp hq hSumP hSumQ
    have hD := hPos n p q hp hq hSumP hSumQ
    have hEq := hId n p q
    exact ⟨hD, by linarith⟩
  · intro n q δ ε hq hSumQ hSumD hPosP
    let p : Fin n → ℝ := fun i => q i + ε * δ i
    have hSumP : (∑ i : Fin n, p i) = 1 := by
      dsimp only [p]
      rw [Finset.sum_add_distrib, ← Finset.mul_sum, hSumQ, hSumD, mul_zero, add_zero]
    have hEq := hId n p q
    have hLow := hPos n p q hPosP hq hSumP hSumQ
    have hUpTerm : ∀ i : Fin n,
        p i * (Real.log (p i) - Real.log (q i)) ≤
          ε * δ i + ε ^ 2 * (δ i ^ 2 / q i) := by
      intro i
      have hLog := Real.log_le_sub_one_of_pos (div_pos (hPosP i) (hq i))
      rw [Real.log_div (ne_of_gt (hPosP i)) (ne_of_gt (hq i))] at hLog
      have hMul := mul_le_mul_of_nonneg_left hLog (le_of_lt (hPosP i))
      have hAlg : p i * (p i / q i - 1) = ε * δ i + ε ^ 2 * (δ i ^ 2 / q i) := by
        dsimp only [p]
        have hqNe : q i ≠ 0 := ne_of_gt (hq i)
        field_simp
        ring
      linarith
    have hUpSum : tjhRelEntropy p q ≤
        ∑ i : Fin n, (ε * δ i + ε ^ 2 * (δ i ^ 2 / q i)) :=
      Finset.sum_le_sum fun i _ => hUpTerm i
    have hRhs : (∑ i : Fin n, (ε * δ i + ε ^ 2 * (δ i ^ 2 / q i))) =
        ε ^ 2 * tjhChiSq δ q := by
      unfold tjhChiSq
      rw [Finset.sum_add_distrib, ← Finset.mul_sum, ← Finset.mul_sum, hSumD, mul_zero, zero_add]
    rw [hEq]
    exact ⟨hLow, by linarith⟩

/-! ## Section 4: 1-Star 24-Cell Shifted-Graph-Laplacian (`4 I_24 - A_24`) Inertia and Indefinite Block Schur Elimination -/

/-- Exact integer inner product `r_a · r_b` on `Vibe.Base.D4.root24`. -/
def tjhD4Dot (a b : Fin 24) : ℤ :=
  Vibe.Base.D4.root24 a 0 * Vibe.Base.D4.root24 b 0 +
  Vibe.Base.D4.root24 a 1 * Vibe.Base.D4.root24 b 1 +
  Vibe.Base.D4.root24 a 2 * Vibe.Base.D4.root24 b 2 +
  Vibe.Base.D4.root24 a 3 * Vibe.Base.D4.root24 b 3

/-- Exact 24-cell adjacency matrix `A_24` (`1` iff `r_a · r_b = 1`). -/
def tjhAdj24 (a b : Fin 24) : ℤ :=
  if tjhD4Dot a b = 1 then 1 else 0

/-- Exact 1-star 24-cell shifted graph Laplacian `H = L_24 - 4 I_24 = 4 I_24 - A_24`. -/
def tjhHess24 (a b : Fin 24) : ℤ :=
  (if a = b then 4 else 0) - tjhAdj24 a b

/-- Exact partition of the 24 vertices of the 24-cell into 3 disjoint 16-cell independent sets
    of size 8 (`C_0`, `C_1`, `C_2`). -/
def tjhCell16Part (a : Fin 24) : Fin 3 :=
  if (Vibe.Base.D4.root24 a 0 ≠ 0 ∧ Vibe.Base.D4.root24 a 1 ≠ 0) ∨
     (Vibe.Base.D4.root24 a 2 ≠ 0 ∧ Vibe.Base.D4.root24 a 3 ≠ 0) then 0
  else if (Vibe.Base.D4.root24 a 0 ≠ 0 ∧ Vibe.Base.D4.root24 a 2 ≠ 0) ∨
          (Vibe.Base.D4.root24 a 1 ≠ 0 ∧ Vibe.Base.D4.root24 a 3 ≠ 0) then 1
  else 2

/-- Finite-dimensional real matrix multiplication. -/
def tjhMatMul {a b c : ℕ} (X : Fin a → Fin b → ℝ) (Y : Fin b → Fin c → ℝ) :
    Fin a → Fin c → ℝ :=
  fun i k => ∑ j : Fin b, X i j * Y j k

/-- Finite-dimensional real matrix transpose. -/
def tjhTranspose {a b : ℕ} (X : Fin a → Fin b → ℝ) : Fin b → Fin a → ℝ :=
  fun j i => X i j

/-- Finite-dimensional real matrix-vector product. -/
def tjhMatVec {a b : ℕ} (X : Fin a → Fin b → ℝ) (v : Fin b → ℝ) : Fin a → ℝ :=
  fun i => ∑ j : Fin b, X i j * v j

/-- Finite-dimensional real bilinear form `xᵀ M y`. -/
def tjhBilin {a b : ℕ} (M : Fin a → Fin b → ℝ) (x : Fin a → ℝ) (y : Fin b → ℝ) : ℝ :=
  ∑ i : Fin a, ∑ j : Fin b, x i * M i j * y j

/-- Finite-dimensional real quadratic form `xᵀ M x`. -/
def tjhQuad {a : ℕ} (M : Fin a → Fin a → ℝ) (x : Fin a → ℝ) : ℝ :=
  tjhBilin M x x

/-- Finite-dimensional exact Schur complement `S = A - B D⁻¹ Bᵀ`. -/
def tjhSchur {m n : ℕ} (A : Fin m → Fin m → ℝ) (B : Fin m → Fin n → ℝ)
    (Dinv : Fin n → Fin n → ℝ) : Fin m → Fin m → ℝ :=
  fun i j => A i j - tjhMatMul (tjhMatMul B Dinv) (tjhTranspose B) i j

/-- Associativity of `tjhMatVec` with `tjhMatMul` as a vector equality. -/
private theorem tjh_matVec_mul_fun {a b c : ℕ} (X : Fin a → Fin b → ℝ) (Y : Fin b → Fin c → ℝ)
    (v : Fin c → ℝ) :
    tjhMatVec (tjhMatMul X Y) v = tjhMatVec X (tjhMatVec Y v) := by
  funext i
  unfold tjhMatVec tjhMatMul
  simp_rw [Finset.sum_mul, Finset.mul_sum]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun j _ => Finset.sum_congr rfl fun k _ => ?_
  ring

/-- Bilinear symmetry `xᵀ B y = yᵀ Bᵀ x`. -/
private theorem tjh_bilin_transpose {m n : ℕ} (B : Fin m → Fin n → ℝ)
    (x : Fin m → ℝ) (y : Fin n → ℝ) :
    tjhBilin B x y = ∑ j : Fin n, y j * tjhMatVec (tjhTranspose B) x j := by
  unfold tjhBilin tjhMatVec tjhTranspose
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun j _ => ?_
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun i _ => ?_
  ring

/-- Quadratic form of a symmetric matrix expressed via matrix-vector product. -/
private theorem tjh_quad_eq_dot {n : ℕ} (D : Fin n → Fin n → ℝ) (v : Fin n → ℝ) :
    tjhQuad D v = ∑ j : Fin n, v j * tjhMatVec D v j := by
  unfold tjhQuad tjhBilin tjhMatVec
  refine Finset.sum_congr rfl fun j _ => ?_
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun k _ => ?_
  ring

/-- Quadratic form expansion of `D` on a sum `y + z` for symmetric `D`. -/
private theorem tjh_quad_add {n : ℕ} (D : Fin n → Fin n → ℝ)
    (hSymD : ∀ i j : Fin n, D i j = D j i) (y z : Fin n → ℝ) :
    tjhQuad D (fun j => y j + z j) = tjhQuad D y + 2 * tjhBilin D y z + tjhQuad D z := by
  unfold tjhQuad tjhBilin
  have hSwap : (∑ i : Fin n, ∑ j : Fin n, z i * D i j * y j) =
      ∑ i : Fin n, ∑ j : Fin n, y i * D i j * z j := by
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
    rw [hSymD j i]
    ring
  have hExp : (∑ i : Fin n, ∑ j : Fin n, (y i + z i) * D i j * (y j + z j)) =
      (∑ i : Fin n, ∑ j : Fin n, y i * D i j * y j) +
      (∑ i : Fin n, ∑ j : Fin n, y i * D i j * z j) +
      (∑ i : Fin n, ∑ j : Fin n, z i * D i j * y j) +
      (∑ i : Fin n, ∑ j : Fin n, z i * D i j * z j) := by
    simp only [← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
    ring
  rw [hExp, hSwap]
  ring

/-- Exact completing-the-square identity for arbitrary (possibly indefinite) symmetric blocks. -/
private theorem tjh_indefinite_schur_complete_sq {m n : ℕ}
    (A : Fin m → Fin m → ℝ) (B : Fin m → Fin n → ℝ)
    (D Dinv : Fin n → Fin n → ℝ)
    (hSymD : ∀ i j : Fin n, D i j = D j i)
    (hLeftInv : ∀ i j : Fin n, tjhMatMul D Dinv i j = if i = j then 1 else 0)
    (x : Fin m → ℝ) (y : Fin n → ℝ) :
    tjhQuad A x + 2 * tjhBilin B x y + tjhQuad D y =
      tjhQuad (tjhSchur A B Dinv) x +
      tjhQuad D (fun j => y j + tjhMatVec (tjhMatMul Dinv (tjhTranspose B)) x j) := by
  let z : Fin n → ℝ := tjhMatVec (tjhMatMul Dinv (tjhTranspose B)) x
  have hDz : ∀ j : Fin n, tjhMatVec D z j = tjhMatVec (tjhTranspose B) x j := by
    intro j
    dsimp only [z]
    rw [tjh_matVec_mul_fun Dinv (tjhTranspose B) x,
      ← tjh_matVec_mul_fun D Dinv (tjhMatVec (tjhTranspose B) x)]
    unfold tjhMatVec
    simp_rw [hLeftInv j]
    simp only [ite_mul, one_mul, zero_mul, Finset.sum_ite_eq, Finset.mem_univ, ↓reduceIte]
  have hCross : tjhBilin D y z = tjhBilin B x y := by
    rw [tjh_bilin_transpose B x y]
    unfold tjhBilin
    refine Finset.sum_congr rfl fun j _ => ?_
    rw [← hDz j]
    unfold tjhMatVec
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun k _ => ?_
    ring
  have hQuadZ : tjhQuad D z = tjhQuad (tjhMatMul (tjhMatMul B Dinv) (tjhTranspose B)) x := by
    rw [tjh_quad_eq_dot]
    have h1 : (∑ j : Fin n, z j * tjhMatVec D z j) =
        ∑ j : Fin n, z j * tjhMatVec (tjhTranspose B) x j :=
      Finset.sum_congr rfl fun j _ => by rw [hDz j]
    rw [h1]
    have h2 : tjhQuad (tjhMatMul (tjhMatMul B Dinv) (tjhTranspose B)) x =
        ∑ i : Fin m, x i * tjhMatVec B z i := by
      rw [tjh_quad_eq_dot]
      refine Finset.sum_congr rfl fun i _ => ?_
      congr 1
      dsimp only [z]
      rw [tjh_matVec_mul_fun (tjhMatMul B Dinv) (tjhTranspose B) x,
        tjh_matVec_mul_fun B Dinv (tjhMatVec (tjhTranspose B) x),
        ← tjh_matVec_mul_fun Dinv (tjhTranspose B) x]
    rw [h2]
    unfold tjhMatVec tjhTranspose
    simp_rw [Finset.mul_sum]
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
    ring
  have hSchurSplit : tjhQuad (tjhSchur A B Dinv) x =
      tjhQuad A x - tjhQuad (tjhMatMul (tjhMatMul B Dinv) (tjhTranspose B)) x := by
    unfold tjhQuad tjhBilin tjhSchur
    simp only [← Finset.sum_sub_distrib]
    refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
    ring
  have hAdd := tjh_quad_add D hSymD y z
  dsimp only [z] at hAdd hCross hQuadZ
  linarith

/-- Headline Theorem 4: Exact 1-star 24-cell shifted-graph-Laplacian `H = 4 I_24 - A_24`
    spectrum on `Vibe.Base.D4.root24` (`-4` uniform mode, 4 orthogonal coordinate zero modes,
    3 disjoint size-8 16-cell independent sets with `H|_{C_k} = 4 I_8 ≻ 0`), together with
    general indefinite Schur-complement negative-cone preservation, exact zero-mode bijection,
    and zero-mode invariance under orthogonal rank-update shifts. -/
theorem thm_tjh_24cell_regge_hessian_inertia_and_indefinite_schur :
    ((∀ a : Fin 24, (∑ b : Fin 24, tjhHess24 a b) = -4) ∧
      (∀ μ : Fin 4, ∀ a : Fin 24,
        (∑ b : Fin 24, tjhHess24 a b * Vibe.Base.D4.root24 b μ) = 0) ∧
      (∀ μ ν : Fin 4,
        (∑ a : Fin 24, Vibe.Base.D4.root24 a μ * Vibe.Base.D4.root24 a ν) =
          if μ = ν then 12 else 0) ∧
      (∀ μ : Fin 4, (∑ a : Fin 24, Vibe.Base.D4.root24 a μ) = 0) ∧
      (∀ c : Fin 3, (List.finRange 24).countP (fun a => decide (tjhCell16Part a = c)) = 8) ∧
      (∀ a b : Fin 24, tjhCell16Part a = tjhCell16Part b →
        tjhHess24 a b = if a = b then 4 else 0)) ∧
    (∀ (m n : ℕ) (A : Fin m → Fin m → ℝ) (B : Fin m → Fin n → ℝ)
      (D Dinv : Fin n → Fin n → ℝ),
      (∀ i j : Fin n, D i j = D j i) →
      (∀ i j : Fin n, tjhMatMul D Dinv i j = if i = j then 1 else 0) →
      (∀ i j : Fin n, tjhMatMul Dinv D i j = if i = j then 1 else 0) →
      (∀ w : Fin n → ℝ, 0 ≤ tjhQuad D w) →
      ((∃ x : Fin m → ℝ, tjhQuad (tjhSchur A B Dinv) x < 0) ↔
        (∃ (x : Fin m → ℝ) (y : Fin n → ℝ),
          tjhQuad A x + 2 * tjhBilin B x y + tjhQuad D y < 0)) ∧
      (∀ (x : Fin m → ℝ) (y : Fin n → ℝ),
        ((∀ i : Fin m, tjhMatVec A x i + tjhMatVec B y i = 0) ∧
          (∀ j : Fin n, tjhMatVec (tjhTranspose B) x j + tjhMatVec D y j = 0)) ↔
        ((∀ i : Fin m, tjhMatVec (tjhSchur A B Dinv) x i = 0) ∧
          (∀ j : Fin n, y j = -tjhMatVec (tjhMatMul Dinv (tjhTranspose B)) x j)))) ∧
    (∀ (m p : ℕ) (Hgrav : Fin m → Fin m → ℝ) (K : Fin m → Fin p → ℝ)
      (HmatInv : Fin p → Fin p → ℝ) (g : ℝ) (J : Fin m → ℝ),
      (∀ i : Fin m, tjhMatVec Hgrav J i = 0) →
      (∀ k : Fin p, tjhMatVec (tjhTranspose K) J k = 0) →
      ∀ i : Fin m,
        tjhMatVec
          (fun r c => Hgrav r c - g ^ 2 * tjhMatMul (tjhMatMul K HmatInv) (tjhTranspose K) r c)
          J i = 0) := by
  refine ⟨⟨by decide, by decide, by decide, by decide, by decide, by decide⟩, ?_, ?_⟩
  · intro m n A B D Dinv hSymD hLeftInv hRightInv hPosD
    constructor
    · constructor
      · rintro ⟨x, hxNeg⟩
        let y : Fin n → ℝ := fun j => -tjhMatVec (tjhMatMul Dinv (tjhTranspose B)) x j
        refine ⟨x, y, ?_⟩
        rw [tjh_indefinite_schur_complete_sq A B D Dinv hSymD hLeftInv x y]
        have hZeroShift : (fun j => y j + tjhMatVec (tjhMatMul Dinv (tjhTranspose B)) x j) =
            fun _ => 0 := by
          funext j; dsimp only [y]; ring
        rw [hZeroShift]
        have hQ0 : tjhQuad D (fun _ => (0 : ℝ)) = 0 := by
          unfold tjhQuad tjhBilin; simp
        rw [hQ0, add_zero]
        exact hxNeg
      · rintro ⟨x, y, hNeg⟩
        rw [tjh_indefinite_schur_complete_sq A B D Dinv hSymD hLeftInv x y] at hNeg
        have hNonneg := hPosD (fun j => y j + tjhMatVec (tjhMatMul Dinv (tjhTranspose B)) x j)
        exact ⟨x, by linarith⟩
    · intro x y
      have hMatIdLeft : ∀ v : Fin n → ℝ, ∀ j : Fin n,
          tjhMatVec (tjhMatMul Dinv D) v j = v j := by
        intro v j
        unfold tjhMatVec
        simp_rw [hRightInv j]
        simp only [ite_mul, one_mul, zero_mul, Finset.sum_ite_eq, Finset.mem_univ, ↓reduceIte]
      have hMatIdRight : ∀ v : Fin n → ℝ, ∀ j : Fin n,
          tjhMatVec (tjhMatMul D Dinv) v j = v j := by
        intro v j
        unfold tjhMatVec
        simp_rw [hLeftInv j]
        simp only [ite_mul, one_mul, zero_mul, Finset.sum_ite_eq, Finset.mem_univ, ↓reduceIte]
      have hSchurVec : ∀ i : Fin m,
          tjhMatVec (tjhSchur A B Dinv) x i =
            tjhMatVec A x i - tjhMatVec B (tjhMatVec (tjhMatMul Dinv (tjhTranspose B)) x) i := by
        intro i
        have hSub : tjhMatVec (tjhSchur A B Dinv) x i =
            tjhMatVec A x i -
              tjhMatVec (tjhMatMul (tjhMatMul B Dinv) (tjhTranspose B)) x i := by
          unfold tjhMatVec tjhSchur
          rw [← Finset.sum_sub_distrib]
          refine Finset.sum_congr rfl fun j _ => ?_
          ring
        rw [hSub, tjh_matVec_mul_fun (tjhMatMul B Dinv) (tjhTranspose B) x,
          tjh_matVec_mul_fun B Dinv (tjhMatVec (tjhTranspose B) x),
          ← tjh_matVec_mul_fun Dinv (tjhTranspose B) x]
      constructor
      · rintro ⟨hTop, hBot⟩
        have hY : ∀ j : Fin n, y j = -tjhMatVec (tjhMatMul Dinv (tjhTranspose B)) x j := by
          intro j
          have hSum0 : tjhMatVec Dinv (fun k => tjhMatVec (tjhTranspose B) x k + tjhMatVec D y k) j = 0 := by
            have hZeroFun : (fun k => tjhMatVec (tjhTranspose B) x k + tjhMatVec D y k) = fun _ => 0 :=
              funext hBot
            rw [hZeroFun]
            unfold tjhMatVec
            simp only [mul_zero, Finset.sum_const_zero]
          have hSplit :
              tjhMatVec Dinv (fun k => tjhMatVec (tjhTranspose B) x k + tjhMatVec D y k) j =
              tjhMatVec (tjhMatMul Dinv (tjhTranspose B)) x j + y j := by
            have h1 : tjhMatVec Dinv (fun k => tjhMatVec (tjhTranspose B) x k + tjhMatVec D y k) j =
                tjhMatVec Dinv (tjhMatVec (tjhTranspose B) x) j + tjhMatVec Dinv (tjhMatVec D y) j := by
              unfold tjhMatVec
              rw [← Finset.sum_add_distrib]
              refine Finset.sum_congr rfl fun k _ => ?_
              ring
            rw [h1, ← tjh_matVec_mul_fun Dinv (tjhTranspose B) x,
              ← tjh_matVec_mul_fun Dinv D y, hMatIdLeft y j]
          linarith
        refine ⟨?_, hY⟩
        intro i
        rw [hSchurVec i]
        have hNegY : tjhMatVec B y i =
            -tjhMatVec B (tjhMatVec (tjhMatMul Dinv (tjhTranspose B)) x) i := by
          change (∑ j : Fin n, B i j * y j) =
            -(∑ j : Fin n, B i j * tjhMatVec (tjhMatMul Dinv (tjhTranspose B)) x j)
          rw [← Finset.sum_neg_distrib]
          refine Finset.sum_congr rfl fun j _ => ?_
          rw [hY j]
          ring
        linarith [hTop i]
      · rintro ⟨hS0, hY⟩
        constructor
        · intro i
          have hNegY : tjhMatVec B y i =
              -tjhMatVec B (tjhMatVec (tjhMatMul Dinv (tjhTranspose B)) x) i := by
            change (∑ j : Fin n, B i j * y j) =
              -(∑ j : Fin n, B i j * tjhMatVec (tjhMatMul Dinv (tjhTranspose B)) x j)
            rw [← Finset.sum_neg_distrib]
            refine Finset.sum_congr rfl fun j _ => ?_
            rw [hY j]
            ring
          linarith [hS0 i, hSchurVec i]
        · intro j
          have hDy : tjhMatVec D y j = -tjhMatVec (tjhTranspose B) x j := by
            have h1 : tjhMatVec D y j =
                -tjhMatVec D (tjhMatVec (tjhMatMul Dinv (tjhTranspose B)) x) j := by
              change (∑ k : Fin n, D j k * y k) =
                -(∑ k : Fin n, D j k * tjhMatVec (tjhMatMul Dinv (tjhTranspose B)) x k)
              rw [← Finset.sum_neg_distrib]
              refine Finset.sum_congr rfl fun k _ => ?_
              rw [hY k]
              ring
            rw [h1, tjh_matVec_mul_fun Dinv (tjhTranspose B) x,
              ← tjh_matVec_mul_fun D Dinv (tjhMatVec (tjhTranspose B) x),
              hMatIdRight (tjhMatVec (tjhTranspose B) x) j]
          linarith
  · intro m p Hgrav K HmatInv g J hGrav0 hKJ0 i
    have hSplit :
        tjhMatVec
          (fun r c => Hgrav r c - g ^ 2 * tjhMatMul (tjhMatMul K HmatInv) (tjhTranspose K) r c)
          J i =
        tjhMatVec Hgrav J i -
          g ^ 2 * tjhMatVec (tjhMatMul (tjhMatMul K HmatInv) (tjhTranspose K)) J i := by
      unfold tjhMatVec
      rw [Finset.mul_sum, ← Finset.sum_sub_distrib]
      refine Finset.sum_congr rfl fun c _ => ?_
      ring
    rw [hSplit, hGrav0 i, tjh_matVec_mul_fun (tjhMatMul K HmatInv) (tjhTranspose K) J]
    have hZeroK : tjhMatVec (tjhTranspose K) J = fun _ => 0 := funext hKJ0
    rw [hZeroK]
    have hZeroOut : tjhMatVec (tjhMatMul K HmatInv) (fun _ => (0 : ℝ)) i = 0 := by
      unfold tjhMatVec; simp
    rw [hZeroOut, mul_zero, sub_self]

/-! ## Section 5: `{3,4,3,4}` Hyperbolic Radiation Bath Capacity and Page / QES Entropy Bounds -/

/-- Exact unitary Page-tent entropy upper bound `min(k, n - k) ln d` at evaporation step `k ≤ n`. -/
noncomputable def tjhPageTent (n k : ℕ) (lnD : ℝ) : ℝ :=
  ((min k (n - k) : ℕ) : ℝ) * lnD

/-- Unconditional `{3,4,3,4}` hyperbolic bath shell log-capacity `N_D ln d` from `Vibe.CuspGrowth`. -/
noncomputable def tjhBathCap (D : ℕ) (lnD : ℝ) : ℝ :=
  (Vibe.cuspShell D : ℝ) * lnD

/-- Internal helper: elementary Page-tent endpoints, symmetry, and `{3,4,3,4}` cusp-shell
    log-capacity bound (contains no Petz recovery map, retained as a private helper). -/
private theorem thm_tjh_hyperbolic_bath_page_bound_and_petz_floor :
    (∀ (D : ℕ) (lnD : ℝ), 0 ≤ lnD → ((18 ^ D : ℕ) : ℝ) * lnD ≤ tjhBathCap D lnD) ∧
    (∀ (n : ℕ) (lnD : ℝ),
      tjhPageTent n 0 lnD = 0 ∧ tjhPageTent n n lnD = 0) ∧
    (∀ (n k : ℕ) (lnD : ℝ), k ≤ n → 0 ≤ lnD →
      tjhPageTent n k lnD = tjhPageTent n (n - k) lnD ∧
      tjhPageTent n k lnD = min ((k : ℝ) * lnD) (((n - k : ℕ) : ℝ) * lnD)) ∧
    (∀ (n k : ℕ) (lnD : ℝ), k ≤ n → 0 < lnD →
      (((k : ℝ) * lnD ≤ ((n - k : ℕ) : ℝ) * lnD ↔ 2 * k ≤ n) ∧
       (((n - k : ℕ) : ℝ) * lnD < (k : ℝ) * lnD ↔ n < 2 * k)) ∧
      (n < 2 * k →
        (k : ℝ) * lnD - tjhPageTent n k lnD = ((2 * k - n : ℕ) : ℝ) * lnD ∧
        0 < (k : ℝ) * lnD - tjhPageTent n k lnD)) ∧
    (∀ (n k D : ℕ) (lnD : ℝ), k ≤ n → n ≤ 18 ^ D → 0 ≤ lnD →
      tjhPageTent n k lnD ≤ tjhBathCap D lnD) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro D lnD hln
    unfold tjhBathCap
    have hNat : 18 ^ D ≤ Vibe.cuspShell D := Vibe.thm_unconditional_cusp_shell_exp D
    have hReal : ((18 ^ D : ℕ) : ℝ) ≤ (Vibe.cuspShell D : ℝ) := by exact_mod_cast hNat
    exact mul_le_mul_of_nonneg_right hReal hln
  · intro n lnD
    unfold tjhPageTent
    simp
  · intro n k lnD hk hln
    unfold tjhPageTent
    constructor
    · have hSub : n - (n - k) = k := Nat.sub_sub_self hk
      rw [hSub, Nat.min_comm]
    · by_cases hle : k ≤ n - k
      · have h1 : min k (n - k) = k := Nat.min_eq_left hle
        have hReal : (k : ℝ) ≤ ((n - k : ℕ) : ℝ) := by exact_mod_cast hle
        have h2 : (k : ℝ) * lnD ≤ ((n - k : ℕ) : ℝ) * lnD :=
          mul_le_mul_of_nonneg_right hReal hln
        rw [h1, min_eq_left h2]
      · have hge : n - k ≤ k := Nat.le_of_not_ge hle
        have h1 : min k (n - k) = n - k := Nat.min_eq_right hge
        have hReal : ((n - k : ℕ) : ℝ) ≤ (k : ℝ) := by exact_mod_cast hge
        have h2 : ((n - k : ℕ) : ℝ) * lnD ≤ (k : ℝ) * lnD :=
          mul_le_mul_of_nonneg_right hReal hln
        rw [h1, min_eq_right h2]
  · intro n k lnD hk hln
    constructor
    · constructor
      · constructor
        · intro hMul
          have hReal : (k : ℝ) ≤ ((n - k : ℕ) : ℝ) := le_of_mul_le_mul_right hMul hln
          have hNat : k ≤ n - k := by exact_mod_cast hReal
          omega
        · intro h2k
          have hNat : k ≤ n - k := by omega
          have hReal : (k : ℝ) ≤ ((n - k : ℕ) : ℝ) := by exact_mod_cast hNat
          exact mul_le_mul_of_nonneg_right hReal (le_of_lt hln)
      · constructor
        · intro hMul
          have hReal : ((n - k : ℕ) : ℝ) < (k : ℝ) := by nlinarith
          have hNat : n - k < k := by exact_mod_cast hReal
          omega
        · intro h2k
          have hNat : n - k < k := by omega
          have hReal : ((n - k : ℕ) : ℝ) < (k : ℝ) := by exact_mod_cast hNat
          exact mul_lt_mul_of_pos_right hReal hln
    · intro h2k
      unfold tjhPageTent
      have hMin : min k (n - k) = n - k := Nat.min_eq_right (by omega)
      rw [hMin]
      have hCastSub : (k : ℝ) - ((n - k : ℕ) : ℝ) = ((2 * k - n : ℕ) : ℝ) := by
        have hNatEq : (n - k) + (2 * k - n) = k := by omega
        have hR : ((n - k : ℕ) : ℝ) + ((2 * k - n : ℕ) : ℝ) = (k : ℝ) := by exact_mod_cast hNatEq
        linarith
      have hGapEq : (k : ℝ) * lnD - ((n - k : ℕ) : ℝ) * lnD = ((2 * k - n : ℕ) : ℝ) * lnD := by
        calc
          (k : ℝ) * lnD - ((n - k : ℕ) : ℝ) * lnD = ((k : ℝ) - ((n - k : ℕ) : ℝ)) * lnD := by ring
          _ = ((2 * k - n : ℕ) : ℝ) * lnD := by rw [hCastSub]
      have hPosGap : (0 : ℝ) < ((2 * k - n : ℕ) : ℝ) := by
        have hPosN : 0 < 2 * k - n := by omega
        exact_mod_cast hPosN
      exact ⟨hGapEq, by rw [hGapEq]; exact mul_pos hPosGap hln⟩
  · intro n k D lnD hk hnD hln
    unfold tjhPageTent tjhBathCap
    have hExp : 18 ^ D ≤ Vibe.cuspShell D := Vibe.thm_unconditional_cusp_shell_exp D
    have hNat : min k (n - k) ≤ Vibe.cuspShell D := le_trans (Nat.min_le_left k (n - k))
      (le_trans hk (le_trans hnD hExp))
    have hReal : ((min k (n - k) : ℕ) : ℝ) ≤ (Vibe.cuspShell D : ℝ) := by exact_mod_cast hNat
    exact mul_le_mul_of_nonneg_right hReal hln

/-! ## Section 6: Purely Algebraic End-to-End Finite-Port Ten-Frame Tensor and Bianchi Bridge -/

/-- Local scalar diamond-equilibrium equivalence directly from `opDeltaSUV`, `opDeltaSMatter`,
    and `opGeff`. -/
private theorem tjh_scalar_diamond_equil (aLat σ s r gScal tScal : ℝ)
    (ha : 0 < aLat) (hσ : 0 < σ) (hs : 0 < s) (hr : 0 < r) :
    Vibe.ObserverPatchReggeEquilibrium.opDeltaSUV aLat σ s r (2 * gScal) +
      Vibe.ObserverPatchReggeEquilibrium.opDeltaSMatter r tScal = 0 ↔
    gScal = (8 * Real.pi * Vibe.ObserverPatchReggeEquilibrium.opGeff aLat σ s) * tScal := by
  have hpi : (0 : ℝ) < Real.pi := Real.pi_pos
  have hFac :
      Vibe.ObserverPatchReggeEquilibrium.opDeltaSUV aLat σ s r (2 * gScal) +
        Vibe.ObserverPatchReggeEquilibrium.opDeltaSMatter r tScal =
      ((4 * Real.pi * r ^ 4 / 15) * (σ * s / aLat ^ 2)) *
        ((8 * Real.pi * Vibe.ObserverPatchReggeEquilibrium.opGeff aLat σ s) * tScal - gScal) := by
    unfold Vibe.ObserverPatchReggeEquilibrium.opDeltaSUV
      Vibe.ObserverPatchReggeEquilibrium.opDeltaAreaFixedVol
      Vibe.ObserverPatchReggeEquilibrium.opDeltaSMatter
      Vibe.ObserverPatchReggeEquilibrium.opGeff
    field_simp
    ring
  have hPref : 0 < (4 * Real.pi * r ^ 4 / 15) * (σ * s / aLat ^ 2) := by positivity
  rw [hFac, mul_eq_zero, or_iff_right (ne_of_gt hPref), sub_eq_zero, eq_comm]

/-- Headline Theorem 5: Purely algebraic finite-port ten-frame tensor bridge connecting
    `Vibe.ObserverPatchReggeEquilibrium.opDeltaSUV`, `opDeltaSMatter`, and `opGeff` across all
    10 `D₄`-adapted boosted frames (conditional on boost covariance and local Gibbs modularity)
    to all 10 components of `G_μν = 8 π G_eff T_μν` and linearized conservation `k^μ T_μν = 0`. -/
theorem thm_tjh_finite_port_ten_frame_einstein_bridge :
    (∀ (aLat σ s r : ℝ) (G T : Fin 4 → Fin 4 → ℝ),
      0 < aLat → 0 < σ → 0 < s → 0 < r →
      (∀ μ ν : Fin 4, G μ ν = G ν μ) →
      (∀ μ ν : Fin 4, T μ ν = T ν μ) →
      ((∀ a : Fin 10,
          Vibe.ObserverPatchReggeEquilibrium.opDeltaSUV aLat σ s r
            (2 * tjhContract G (tjhFrameR a)) +
          Vibe.ObserverPatchReggeEquilibrium.opDeltaSMatter r
            (tjhContract T (tjhFrameR a)) = 0) ↔
        (∀ μ ν : Fin 4,
          G μ ν = (8 * Real.pi * Vibe.ObserverPatchReggeEquilibrium.opGeff aLat σ s) * T μ ν))) ∧
    (∀ (aLat σ s r : ℝ) (h T : Fin 4 → Fin 4 → ℝ) (k : Fin 4 → ℝ),
      0 < aLat → 0 < σ → 0 < s → 0 < r →
      (∀ μ ν : Fin 4, h μ ν = h ν μ) →
      (∀ μ ν : Fin 4, T μ ν = T ν μ) →
      (∀ a : Fin 10,
        Vibe.ObserverPatchReggeEquilibrium.opDeltaSUV aLat σ s r
          (2 * tjhContract (tjhLinEinstein h k) (tjhFrameR a)) +
        Vibe.ObserverPatchReggeEquilibrium.opDeltaSMatter r
          (tjhContract T (tjhFrameR a)) = 0) →
      ∀ ν : Fin 4, ∑ μ : Fin 4, tjhSig μ * k μ * T μ ν = 0) := by
  have hMain : ∀ (aLat σ s r : ℝ) (G T : Fin 4 → Fin 4 → ℝ),
      0 < aLat → 0 < σ → 0 < s → 0 < r →
      (∀ μ ν : Fin 4, G μ ν = G ν μ) →
      (∀ μ ν : Fin 4, T μ ν = T ν μ) →
      ((∀ a : Fin 10,
          Vibe.ObserverPatchReggeEquilibrium.opDeltaSUV aLat σ s r
            (2 * tjhContract G (tjhFrameR a)) +
          Vibe.ObserverPatchReggeEquilibrium.opDeltaSMatter r
            (tjhContract T (tjhFrameR a)) = 0) ↔
        (∀ μ ν : Fin 4,
          G μ ν = (8 * Real.pi * Vibe.ObserverPatchReggeEquilibrium.opGeff aLat σ s) * T μ ν)) := by
    intro aLat σ s r G T ha hσ hs hr hSymG hSymT
    have hPerFrame :
        (∀ a : Fin 10,
          Vibe.ObserverPatchReggeEquilibrium.opDeltaSUV aLat σ s r
            (2 * tjhContract G (tjhFrameR a)) +
          Vibe.ObserverPatchReggeEquilibrium.opDeltaSMatter r
            (tjhContract T (tjhFrameR a)) = 0) ↔
        (∀ a : Fin 10,
          tjhContract G (tjhFrameR a) =
            (8 * Real.pi * Vibe.ObserverPatchReggeEquilibrium.opGeff aLat σ s) *
              tjhContract T (tjhFrameR a)) := by
      refine forall_congr' fun a => ?_
      exact tjh_scalar_diamond_equil aLat σ s r
        (tjhContract G (tjhFrameR a)) (tjhContract T (tjhFrameR a)) ha hσ hs hr
    exact hPerFrame.trans
      (thm_tjh_ten_frame_tensor_reconstruction.2.2.1 G T
        (8 * Real.pi * Vibe.ObserverPatchReggeEquilibrium.opGeff aLat σ s) hSymG hSymT)
  refine ⟨hMain, ?_⟩
  intro aLat σ s r h T k ha hσ hs hr hSymH hSymT hEqFrames
  have hSymG := (thm_tjh_linearized_bianchi_and_conservation.1 h k hSymH).1
  have hTensor := (hMain aLat σ s r (tjhLinEinstein h k) T ha hσ hs hr hSymG hSymT).mp hEqFrames
  have hGeffPos : 0 < Vibe.ObserverPatchReggeEquilibrium.opGeff aLat σ s := by
    unfold Vibe.ObserverPatchReggeEquilibrium.opGeff
    positivity
  exact thm_tjh_linearized_bianchi_and_conservation.2.1 h T k
    (Vibe.ObserverPatchReggeEquilibrium.opGeff aLat σ s) hGeffPos hSymH hTensor

end TensorJacobsonAndHyperbolicBath
end Vibe

end
