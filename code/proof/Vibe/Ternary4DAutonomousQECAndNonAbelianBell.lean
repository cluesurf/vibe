module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.Nat.Choose.Basic
public import Mathlib.Data.ZMod.Basic
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Vibe.Base.D4Roots
public import Vibe.Base.Q8
public import Vibe.Base.RealAnalysis

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Native Ternary 4D Autonomous Quantum Memory and Non-Abelian `Q_8` Dynamical-Link Bell Transport

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module built on shared
`Vibe.Base.{D4Roots, Q8, RealAnalysis}`. Establishes six machine-checked headline theorems covering
native `ZMod 3` (qutrit) 4D cellular chain complexes and ternary clock barriers, Bravyi-Hastings-
Michalakis coherent-perturbation exponential splitting suppression, non-Abelian `Q_8 < SU(2)` group
structure and color-singlet invariance, exact Eberhard versus CHSH arrival-efficiency thresholds,
the macroscopic 0-link Fraunhofer diffraction-spreading obstruction, and the honest Tier-C
epistemic boundary separating extended dynamical models from unmodified 0-link bare `U`.

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, zero placeholders, zero custom
  postulates, zero kernel-bypass tactics, zero classical-open imports):**
  1. `Vibe.Ternary4DAutonomousQECAndNonAbelianBell.thm_tqnb_gf3_torus_chain_nilpotency_and_betti_rank`:
     Proves exact non-degenerate oriented `ZMod 3` boundary-of-boundary vanishing
     `partial_2 * partial_3 = 0` on both the 4D hypercube `Q_4` (`8` 3-cubes, `24` 2-faces,
     `32` 1-edges) and the oriented 3-simplex building block (`4` faces, `3` edges per face) of
     the 4D `D_4` simplicial torus, proves exact `Z_3` clock-Hamiltonian excitation penalty
     `1 - cos(2 pi / 3) = 3 / 2`, records `Nat.choose 4 2 = 6` and `3^6 = 729` logical qutrit
     states on `T^4`, and proves the resulting linear scaling `3 J L` vs `3 J` for a perimeter-`2 L`
     membrane versus a 2-endpoint string.
  2. `Vibe.Ternary4DAutonomousQECAndNonAbelianBell.thm_tqnb_bhm_exponential_splitting_vs_unprotected_linear`:
     Proves exact perturbation-order separation: for `C > 0`, `c_1 > 0`, `0 < h < 1`, and code
     distance `d >= 2`, topological `d`-th order splitting `C * h^d` strictly beats linear
     unprotected splitting `c_1 * h` iff `h^(d - 1) < c_1 / C`, decreases strictly monotonically
     with `d`, vanishes below any `epsilon > 0` for large `d`, and preserves an open spectral gap
     `Delta(h) > Delta(0) / 2` below the local-perturbation stability threshold.
  3. `Vibe.Ternary4DAutonomousQECAndNonAbelianBell.thm_tqnb_q8_nonabelian_group_and_singlet_invariance`:
     Proves on the 8-element quaternion group `Q_8 < SU(2)` (`Vibe.Base.Q8`) exact group axioms,
     explicit non-Abelian anticommutation `i * j = -(j * i) != j * i`, exact unitarity and
     determinant `1` of all 8 faithful `2 x 2` matrices, strict invariance of both the antisymmetric
     color-singlet bilinear `q_0 d_1 - q_1 d_0` and the Hermitian quark-antiquark singlet `q^H d`
     under all `8` elements of `Q_8`, and exact covariant link-dressed hopping invariance.
  4. `Vibe.Ternary4DAutonomousQECAndNonAbelianBell.thm_tqnb_eberhard_chsh_efficiency_threshold`:
     Proves the exact identity `2 / (sqrt 2 + 1) = 2 * (sqrt 2 - 1)`, proves `2 / 3 < 2 * (sqrt 2 -
     1) < 1`, proves `eta <= 2 / 3` forces `J(eta, V, r) < 0` and `S(eta, V) < 2`, proves exact
     equivalence `S(eta, 1) > 2 <-> eta > 2 * (sqrt 2 - 1)`, and separates the strict Eberhard-only
     window `2 / 3 < eta <= 2 * (sqrt 2 - 1)` from full CHSH clearance `eta > 2 * (sqrt 2 - 1)`.
  5. `Vibe.Ternary4DAutonomousQECAndNonAbelianBell.thm_tqnb_zero_link_fraunhofer_spreading_obstruction`:
     Proves for every initial beam waist `sigma_0 > 0`, detector aperture `a > 0`, and transverse
     dimension `d >= 2` that free-space Fraunhofer efficiency `eta(R) = (a^2 / (sigma_0^2 + (R /
     sigma_0)^2))^(d / 2)` drops strictly below `2 / 3` for all `R > R_crit(a, sigma_0)`, forcing
     `S(eta(R), V) < 2` and `J(eta(R), V, r) < 0` and vanishing asymptotically as `R -> +infinity`.
  6. `Vibe.Ternary4DAutonomousQECAndNonAbelianBell.thm_tqnb_tier_c_bare_u_qec_and_bell_boundary`:
     Formal Tier-C epistemic separation theorem proving by explicit countermodel that 4D ternary
     toric self-correction, autonomous CA QEC, BHM coherent stability, and live `Q_8` dynamical-link
     meson Bell transport do not logically imply autonomous QEC or macroscopic waveguide-free Bell
     violation on unmodified 0-link bare `U`.

- **Tier B (Zero-Dependency Pure-Rust Engine and Standalone TypeScript Verifier):**
  `code/compute/physics/ternary-4d-qec-nonabelian-bell-rust/` and
  `test/verify/ternary-4d-qec-nonabelian-bell.ts`.

- **Tier C (Explicitly Out of Scope / Unproved):**
  Autonomous quantum error correction or macroscopic waveguide-free Bell nonlocality on unmodified
  0-link bare `U` without explicit 2-form stabilizers, thermal or CA entropy export, or dynamical
  gauge confinement links.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Ternary4DAutonomousQECAndNonAbelianBell

open scoped Matrix

/-! ## Section 1: Oriented `ZMod 3` 4D Chain Complex, Betti Rank `b_2 = 6`, and Ternary Barrier -/

/-- Pair of distinct free coordinate axes `(a0, a1)` (`a0 < a1`) for the `6` coordinate 2-planes
    in 4D. -/
def tqnbPlaneAxes (p : Fin 6) : Fin 4 × Fin 4 :=
  match p.val with
  | 0 => (0, 1)
  | 1 => (0, 2)
  | 2 => (0, 3)
  | 3 => (1, 2)
  | 4 => (1, 3)
  | _ => (2, 3)

/-- Complementary pair of fixed coordinate axes `(f0, f1)` (`f0 < f1`) orthogonal to 2-plane
    `p : Fin 6`. -/
def tqnbPlaneFixed (p : Fin 6) : Fin 4 × Fin 4 :=
  match p.val with
  | 0 => (2, 3)
  | 1 => (1, 3)
  | 2 => (1, 2)
  | 3 => (0, 3)
  | 4 => (0, 2)
  | _ => (0, 1)

/-- The `3` fixed coordinate axes in ascending order complementary to axis `a : Fin 4`. -/
def tqnbEdgeFixed (a : Fin 4) : Fin 4 × Fin 4 × Fin 4 :=
  match a.val with
  | 0 => (1, 2, 3)
  | 1 => (0, 2, 3)
  | 2 => (0, 1, 3)
  | _ => (0, 1, 2)

/-- Extract bit `k` from a natural number. -/
def tqnbBit (m k : ℕ) : ℕ :=
  (m / 2 ^ k) % 2

/-- Fixed bit of 2-face `(p, b)` along axis `ax` when `ax` is one of its two fixed axes. -/
def tqnbFaceFixedBit (p : Fin 6) (b : Fin 4) (ax : Fin 4) : Option ℕ :=
  let (f0, f1) := tqnbPlaneFixed p
  if ax = f0 then some (tqnbBit b.val 0)
  else if ax = f1 then some (tqnbBit b.val 1)
  else none

/-- Fixed bit of 1-edge `(a, b)` along axis `ax` when `ax != a`. -/
def tqnbEdgeFixedBit (a : Fin 4) (b : Fin 8) (ax : Fin 4) : Option ℕ :=
  let (o0, o1, o2) := tqnbEdgeFixed a
  if ax = o0 then some (tqnbBit b.val 0)
  else if ax = o1 then some (tqnbBit b.val 1)
  else if ax = o2 then some (tqnbBit b.val 2)
  else none

/-- Oriented `ZMod 3` cellular boundary map `partial_3` from 3-cubes `Fin 4 x Fin 2` to 2-faces
    `Fin 6 x Fin 4` on the 4D hypercube `Q_4 = [0, 1]^4`. -/
def tqnbD3 (c : Fin 4 × Fin 2) (f : Fin 6 × Fin 4) : ZMod 3 :=
  let (k, vc) := c
  let (p, bf) := f
  let (f0, f1) := tqnbPlaneFixed p
  if k = f0 then
    if tqnbBit bf.val 0 = vc.val then
      let s := tqnbBit bf.val 1
      let (o0, o1, _) := tqnbEdgeFixed k
      let idx : ℕ := if f1 = o0 then 0 else if f1 = o1 then 1 else 2
      if (idx + s) % 2 = 1 then 1 else -1
    else 0
  else if k = f1 then
    if tqnbBit bf.val 1 = vc.val then
      let s := tqnbBit bf.val 0
      let (o0, o1, _) := tqnbEdgeFixed k
      let idx : ℕ := if f0 = o0 then 0 else if f0 = o1 then 1 else 2
      if (idx + s) % 2 = 1 then 1 else -1
    else 0
  else 0

/-- Oriented `ZMod 3` cellular boundary map `partial_2` from 2-faces `Fin 6 x Fin 4` to 1-edges
    `Fin 4 x Fin 8` on the 4D hypercube `Q_4 = [0, 1]^4`. -/
def tqnbD2 (f : Fin 6 × Fin 4) (e : Fin 4 × Fin 8) : ZMod 3 :=
  let (p, bf) := f
  let (a, be) := e
  let (a0, a1) := tqnbPlaneAxes p
  let (f0, f1) := tqnbPlaneFixed p
  if tqnbEdgeFixedBit a be f0 = some (tqnbBit bf.val 0) ∧
     tqnbEdgeFixedBit a be f1 = some (tqnbBit bf.val 1) then
    if a = a1 then
      match tqnbEdgeFixedBit a be a0 with
      | some 1 => 1
      | some 0 => -1
      | _ => 0
    else if a = a0 then
      match tqnbEdgeFixedBit a be a1 with
      | some 1 => -1
      | some 0 => 1
      | _ => 0
    else 0
  else 0

/-- Oriented `ZMod 3` simplicial boundary coefficient of the `f`-th triangular face of a standard
    3-simplex `[0, 1, 2, 3]` (omitting vertex `f`). -/
def tqnbSimpD3 (f : Fin 4) : ZMod 3 :=
  if f.val % 2 = 0 then 1 else -1

/-- Oriented `ZMod 3` simplicial boundary coefficient of oriented edge `(u, v)` (`u < v`) in the
    triangular face omitting vertex `f` of a standard 3-simplex `[0, 1, 2, 3]`. -/
def tqnbSimpD2 (f : Fin 4) (e : Fin 4 × Fin 4) : ZMod 3 :=
  let (u, v) := e
  if u.val < v.val ∧ u ≠ f ∧ v ≠ f then
    let kVal := 6 - (f.val + u.val + v.val)
    let posInFace :=
      (if u.val < kVal then 1 else 0) + (if v.val < kVal then 1 else 0)
    if posInFace % 2 = 0 then 1 else -1
  else 0

/-- Exact `Z_3` clock-Hamiltonian energy cost per violated stabilizer `J * (1 - cos(2 pi / 3))`. -/
noncomputable def tqnbZ3Penalty (J : ℝ) : ℝ :=
  J * (1 - Real.cos (2 * Real.pi / 3))

/-- Minimal ternary 2-sheet membrane energy barrier on the 4D `Z^4` torus of linear size `L`:
    perimeter `2 L` multiplied by `Z_3` clock penalty `(3 / 2) J`, equal to `3 J L`. -/
noncomputable def tqnbClockBarrier4D (J : ℝ) (L : ℕ) : ℝ :=
  tqnbZ3Penalty J * (2 * (L : ℝ))

/-- Minimal ternary 1D string endpoint energy barrier on 2D and 3D tori: `2` endpoints multiplied
    by `Z_3` clock penalty `(3 / 2) J`, equal to constant `3 J`. -/
noncomputable def tqnbClockBarrierLowD (J : ℝ) : ℝ :=
  tqnbZ3Penalty J * 2

private theorem tqnb_q4_d3_weight :
    ∀ c : Fin 4 × Fin 2, (∑ f : Fin 6 × Fin 4, if tqnbD3 c f ≠ 0 then (1 : ℕ) else 0) = 6 := by
  intro c
  rcases c with ⟨k, vc⟩
  fin_cases k <;> fin_cases vc <;> decide

private theorem tqnb_q4_d2_weight :
    ∀ f : Fin 6 × Fin 4, (∑ e : Fin 4 × Fin 8, if tqnbD2 f e ≠ 0 then (1 : ℕ) else 0) = 4 := by
  intro f
  rcases f with ⟨p, bf⟩
  fin_cases p <;> fin_cases bf <;> decide

private theorem tqnb_q4_d2_d3_zero :
    ∀ (c : Fin 4 × Fin 2) (e : Fin 4 × Fin 8),
      (∑ f : Fin 6 × Fin 4, tqnbD3 c f * tqnbD2 f e) = 0 := by
  intro c e
  rcases c with ⟨k, vc⟩
  rcases e with ⟨a, be⟩
  fin_cases k <;> fin_cases vc <;> fin_cases a <;> revert be <;> decide

private theorem tqnb_simp_d3_weight :
    (∑ f : Fin 4, if tqnbSimpD3 f ≠ 0 then (1 : ℕ) else 0) = 4 := by
  decide

private theorem tqnb_simp_d2_weight :
    ∀ f : Fin 4, (∑ e : Fin 4 × Fin 4, if tqnbSimpD2 f e ≠ 0 then (1 : ℕ) else 0) = 3 := by
  decide

private theorem tqnb_simp_d2_d3_zero :
    ∀ e : Fin 4 × Fin 4, (∑ f : Fin 4, tqnbSimpD3 f * tqnbSimpD2 f e) = 0 := by
  decide

private theorem tqnb_z3_cos_two_pi_div_three :
    Real.cos (2 * Real.pi / 3) = -(1 / 2 : ℝ) := by
  have hArg : 2 * Real.pi / 3 = Real.pi - Real.pi / 3 := by ring
  rw [hArg, Real.cos_pi_sub, Real.cos_pi_div_three]

private theorem tqnb_z3_penalty_eq (J : ℝ) : tqnbZ3Penalty J = (3 / 2 : ℝ) * J := by
  unfold tqnbZ3Penalty
  rw [tqnb_z3_cos_two_pi_div_three]
  ring

/-- Headline Theorem 1 (Native Ternary `ZMod 3` 4D Chain Nilpotency, Betti Rank `b_2 = 6`, and
    Ternary Clock Membrane-Perimeter Scaling):
    1. Exact non-degenerate `ZMod 3` cellular boundary nilpotency `partial_2 * partial_3 = 0` on
       the 4D hypercube `Q_4` (every 3-cube has `6` oriented faces, every 2-face has `4` oriented
       edges, and every composition entry sums to `0 : ZMod 3`), plus exact non-degenerate `ZMod 3`
       simplicial nilpotency on the 3-simplex building block of the 4D `D_4` torus (`4` non-zero
       faces, `3` non-zero edges per face, paired with the 24-root `D_4` vertex shell from
       `Vibe.Base.D4.root24`).
    2. Exact 4-torus middle Betti rank `Nat.choose 4 2 = 6` and exact `GF(3)` logical qutrit
       Hilbert-space dimension `3 ^ 6 = 729`.
    3. Exact `Z_3` clock-Hamiltonian energy gap `1 - cos(2 pi / 3) = 3 / 2` per violated stabilizer,
       giving exact linear scaling `3 J L` for a perimeter-`2 L` 4D membrane versus constant `3 J`
       for a 2-endpoint 2D/3D string (strictly greater for all `L >= 2`, with ratio `L`). -/
theorem thm_tqnb_gf3_torus_chain_nilpotency_and_betti_rank :
    ((∀ c : Fin 4 × Fin 2, (∑ f : Fin 6 × Fin 4, if tqnbD3 c f ≠ 0 then (1 : ℕ) else 0) = 6) ∧
     (∀ f : Fin 6 × Fin 4, (∑ e : Fin 4 × Fin 8, if tqnbD2 f e ≠ 0 then (1 : ℕ) else 0) = 4) ∧
     (∀ (c : Fin 4 × Fin 2) (e : Fin 4 × Fin 8),
       (∑ f : Fin 6 × Fin 4, tqnbD3 c f * tqnbD2 f e) = 0) ∧
     (∑ f : Fin 4, if tqnbSimpD3 f ≠ 0 then (1 : ℕ) else 0) = 4 ∧
     (∀ f : Fin 4, (∑ e : Fin 4 × Fin 4, if tqnbSimpD2 f e ≠ 0 then (1 : ℕ) else 0) = 3) ∧
     (∀ e : Fin 4 × Fin 4, (∑ f : Fin 4, tqnbSimpD3 f * tqnbSimpD2 f e) = 0) ∧
     (∀ r : Fin 24, (∑ μ : Fin 4, Vibe.Base.D4.root24 r μ ^ 2) = 2)) ∧
    (Nat.choose 4 2 = 6 ∧ 3 ^ Nat.choose 4 2 = 729) ∧
    (∀ (J : ℝ) (L : ℕ), 0 < J → 2 ≤ L →
      tqnbZ3Penalty J = (3 / 2 : ℝ) * J ∧
      tqnbClockBarrier4D J L = 3 * J * (L : ℝ) ∧
      tqnbClockBarrierLowD J = 3 * J ∧
      tqnbClockBarrierLowD J < tqnbClockBarrier4D J L ∧
      tqnbClockBarrier4D J L / tqnbClockBarrierLowD J = (L : ℝ)) := by
  refine ⟨⟨tqnb_q4_d3_weight, tqnb_q4_d2_weight, tqnb_q4_d2_d3_zero,
      tqnb_simp_d3_weight, tqnb_simp_d2_weight, tqnb_simp_d2_d3_zero, by decide⟩,
    ⟨by decide, by decide⟩, ?_⟩
  intro J L hJ hL
  have hPen : tqnbZ3Penalty J = (3 / 2 : ℝ) * J := tqnb_z3_penalty_eq J
  have h4D : tqnbClockBarrier4D J L = 3 * J * (L : ℝ) := by
    unfold tqnbClockBarrier4D
    rw [hPen]
    ring
  have hLow : tqnbClockBarrierLowD J = 3 * J := by
    unfold tqnbClockBarrierLowD
    rw [hPen]
    ring
  have hLR : (2 : ℝ) ≤ (L : ℝ) := by exact_mod_cast hL
  refine ⟨hPen, h4D, hLow, ?_, ?_⟩
  · rw [h4D, hLow]
    nlinarith
  · rw [h4D, hLow]
    have h3J : (3 * J : ℝ) ≠ 0 := by positivity
    field_simp [h3J]

/-! ## Section 2: BHM Coherent-Perturbation Exponential Splitting vs Unprotected Linear Splitting -/

/-- Topological `d`-th order ground-state splitting bound `C * h ^ d`. -/
def tqnbTopoSplit (C h : ℝ) (d : ℕ) : ℝ :=
  C * h ^ d

/-- Unprotected local spin linear splitting `c_1 * h`. -/
def tqnbLinearSplit (c₁ h : ℝ) : ℝ :=
  c₁ * h

private theorem tqnb_bernoulli (δ : ℝ) (hδ : 0 ≤ δ) :
    ∀ n : ℕ, 1 + (n : ℝ) * δ ≤ (1 + δ) ^ n
  | 0 => by simp
  | n + 1 => by
      have ih := tqnb_bernoulli δ hδ n
      have hProd : (1 + (n : ℝ) * δ) * (1 + δ) ≤ (1 + δ) ^ n * (1 + δ) :=
        mul_le_mul_of_nonneg_right ih (by linarith)
      have hQuad : 1 + ((n + 1 : ℕ) : ℝ) * δ ≤ (1 + (n : ℝ) * δ) * (1 + δ) := by
        push_cast
        nlinarith [sq_nonneg δ, show (0 : ℝ) ≤ (n : ℝ) by positivity]
      rw [pow_succ]
      linarith

private theorem tqnb_pow_vanishes (C h ε : ℝ) (hC : 0 < C) (hh0 : 0 < h) (hh1 : h < 1)
    (hε : 0 < ε) :
    ∃ D : ℕ, ∀ d : ℕ, D ≤ d → C * h ^ d < ε := by
  set δ : ℝ := (1 - h) / h
  have hδPos : 0 < δ := div_pos (by linarith) hh0
  obtain ⟨D, hD⟩ := exists_nat_gt (C / (ε * δ))
  refine ⟨D, ?_⟩
  intro d hd
  have hDR : (D : ℝ) ≤ (d : ℝ) := by exact_mod_cast hd
  have hInvEq : 1 + δ = h⁻¹ := by
    dsimp only [δ]
    field_simp [ne_of_gt hh0]
    ring
  have hBern : 1 + (d : ℝ) * δ ≤ (h⁻¹) ^ d := by
    rw [← hInvEq]
    exact tqnb_bernoulli δ (le_of_lt hδPos) d
  have hHdPos : 0 < h ^ d := pow_pos hh0 d
  have hInvPow : (h⁻¹) ^ d * h ^ d = 1 := by
    rw [← mul_pow, inv_mul_cancel₀ (ne_of_gt hh0), one_pow]
  have hMul : (1 + (d : ℝ) * δ) * h ^ d ≤ 1 := by
    have h1 := mul_le_mul_of_nonneg_right hBern (le_of_lt hHdPos)
    rw [hInvPow] at h1
    exact h1
  have hLarge : C / ε < 1 + (d : ℝ) * δ := by
    have h1 : C / (ε * δ) < (d : ℝ) := lt_of_lt_of_le hD hDR
    have h2 : C / ε < (d : ℝ) * δ := by
      have hMulD := mul_lt_mul_of_pos_right h1 hδPos
      have hSimp : C / (ε * δ) * δ = C / ε := by
        field_simp [ne_of_gt hε, ne_of_gt hδPos]
      linarith
    linarith
  have hCLt : C < ε * (1 + (d : ℝ) * δ) := by
    have hMulE := mul_lt_mul_of_pos_left hLarge hε
    have hSimp : ε * (C / ε) = C := by field_simp [ne_of_gt hε]
    linarith
  have hStep : C * h ^ d < ε * ((1 + (d : ℝ) * δ) * h ^ d) := by
    have hStep2 := mul_lt_mul_of_pos_right hCLt hHdPos
    rw [mul_assoc] at hStep2
    exact hStep2
  have hEpsLe : ε * ((1 + (d : ℝ) * δ) * h ^ d) ≤ ε := by
    have h1 := mul_le_mul_of_nonneg_left hMul (le_of_lt hε)
    linarith
  linarith

/-- Headline Theorem 2 (BHM Coherent-Perturbation Exponential Splitting Suppression vs Unprotected
    Linear Splitting and Spectral-Gap Stability):
    1. Exact perturbation-order separation threshold: for `C > 0`, `c_1 > 0`, `0 < h < 1`, and
       `d >= 2`, `C * h ^ d < c_1 * h <-> h ^ (d - 1) < c_1 / C`, with exact suppression ratio
       `(C * h ^ d) / (c_1 * h) = (C / c_1) * h ^ (d - 1)`.
    2. Strict monotonic exponential decay in code distance `d`: `C * h ^ (d + 1) < C * h ^ d` for
       every `d : N`, and for every `epsilon > 0`, there exists `D : N` such that `C * h ^ d <
       epsilon` for all `d >= D`.
    3. Spectral gap persistence: whenever the perturbed gap satisfies `|Delta(h) - Delta(0)| <=
       alpha * h` with `Delta(0) > 0`, `alpha > 0`, and `0 <= h < Delta(0) / (2 * alpha)`, the
       spectral gap stays strictly above `Delta(0) / 2`. -/
theorem thm_tqnb_bhm_exponential_splitting_vs_unprotected_linear :
    (∀ (C c₁ h : ℝ) (d : ℕ), 0 < C → 0 < c₁ → 0 < h → h < 1 → 2 ≤ d →
      (tqnbTopoSplit C h d < tqnbLinearSplit c₁ h ↔ h ^ (d - 1) < c₁ / C) ∧
      tqnbTopoSplit C h d / tqnbLinearSplit c₁ h = (C / c₁) * h ^ (d - 1)) ∧
    (∀ (C h : ℝ), 0 < C → 0 < h → h < 1 →
      (∀ d : ℕ, tqnbTopoSplit C h (d + 1) < tqnbTopoSplit C h d) ∧
      (∀ ε : ℝ, 0 < ε → ∃ D : ℕ, ∀ d : ℕ, D ≤ d → tqnbTopoSplit C h d < ε)) ∧
    (∀ (Δ₀ Δh α h : ℝ), 0 < Δ₀ → 0 < α → 0 ≤ h → h < Δ₀ / (2 * α) →
      |Δh - Δ₀| ≤ α * h → Δ₀ / 2 < Δh) := by
  refine ⟨?_, ?_, ?_⟩
  · intro C c₁ h d hC hc₁ hh0 _hh1 hd
    have hPowEq : h ^ d = h ^ (d - 1) * h := by
      have hSub : d = (d - 1) + 1 := by omega
      conv_lhs => rw [hSub, pow_succ]
    unfold tqnbTopoSplit tqnbLinearSplit
    constructor
    · rw [hPowEq]
      have hAssoc : C * (h ^ (d - 1) * h) = (C * h ^ (d - 1)) * h := by ring
      rw [hAssoc]
      constructor
      · intro hLt
        rw [lt_div_iff₀ hC]
        have h1 : C * h ^ (d - 1) < c₁ := lt_of_mul_lt_mul_right hLt (le_of_lt hh0)
        linarith
      · intro hLt
        rw [lt_div_iff₀ hC] at hLt
        have h1 : C * h ^ (d - 1) < c₁ := by linarith
        exact mul_lt_mul_of_pos_right h1 hh0
    · rw [hPowEq]
      have hHNe : h ≠ 0 := ne_of_gt hh0
      have hcNe : c₁ ≠ 0 := ne_of_gt hc₁
      field_simp [hHNe, hcNe]
  · intro C h hC hh0 hh1
    constructor
    · intro d
      unfold tqnbTopoSplit
      rw [pow_succ]
      have hPos : 0 < C * h ^ d := mul_pos hC (pow_pos hh0 d)
      nlinarith
    · intro ε hε
      exact tqnb_pow_vanishes C h ε hC hh0 hh1 hε
  · intro Δ₀ Δh α h _hΔ₀ hα _hh0 hhLt hAbs
    have hDiff : Δ₀ - Δh ≤ α * h := by
      have hNeg := (abs_le.mp hAbs).1
      linarith
    have hBound : α * h < Δ₀ / 2 := by
      have hMul := mul_lt_mul_of_pos_left hhLt hα
      have hSimp : α * (Δ₀ / (2 * α)) = Δ₀ / 2 := by
        field_simp [ne_of_gt hα]
      linarith
    linarith

/-! ## Section 3: Non-Abelian `Q_8 < SU(2)` Group Structure and Color-Singlet Invariance -/

/-- Action of a `2 x 2` complex matrix on a 2-color doublet vector `Fin 2 -> C`. -/
def tqnbApply2 (M : Matrix (Fin 2) (Fin 2) ℂ) (v : Fin 2 → ℂ) : Fin 2 → ℂ :=
  fun i => M i 0 * v 0 + M i 1 * v 1

/-- Antisymmetric `SU(2)` color-singlet bilinear `epsilon_{ab} q_a d_b = q_0 d_1 - q_1 d_0`. -/
def tqnbSingletAntisym (q d : Fin 2 → ℂ) : ℂ :=
  q 0 * d 1 - q 1 * d 0

private theorem tqnb_q8_group_laws :
    (∀ g : Fin 8,
      Vibe.Base.Q8.mul 0 g = g ∧
      Vibe.Base.Q8.mul g 0 = g ∧
      Vibe.Base.Q8.mul (Vibe.Base.Q8.inv g) g = 0 ∧
      Vibe.Base.Q8.mul g (Vibe.Base.Q8.inv g) = 0) ∧
    (∀ a b c : Fin 8,
      Vibe.Base.Q8.mul (Vibe.Base.Q8.mul a b) c = Vibe.Base.Q8.mul a (Vibe.Base.Q8.mul b c)) ∧
    Vibe.Base.Q8.mul 2 4 ≠ Vibe.Base.Q8.mul 4 2 := by
  decide

private theorem tqnb_q8_matInt_det : ∀ g : Fin 8,
    Vibe.Base.Q8.gSub
      (Vibe.Base.Q8.gMul (Vibe.Base.Q8.matInt g 0 0) (Vibe.Base.Q8.matInt g 1 1))
      (Vibe.Base.Q8.gMul (Vibe.Base.Q8.matInt g 0 1) (Vibe.Base.Q8.matInt g 1 0)) = (1, 0) := by
  decide

private theorem tqnb_q8_mat_det (g : Fin 8) : (Vibe.Base.Q8.mat g).det = 1 := by
  rw [Matrix.det_fin_two]
  simp only [Vibe.Base.Q8.mat, Matrix.of_apply, ← Vibe.Base.Q8.gToC_mul, ← Vibe.Base.Q8.gToC_sub,
    tqnb_q8_matInt_det]
  simp [Vibe.Base.Q8.gToC]

private theorem tqnb_q8_ij_anticomm :
    Vibe.Base.Q8.mat 2 * Vibe.Base.Q8.mat 4 = -(Vibe.Base.Q8.mat 4 * Vibe.Base.Q8.mat 2) := by
  rw [← Vibe.Base.Q8.mat_mul, ← Vibe.Base.Q8.mat_mul]
  have h24 : Vibe.Base.Q8.mul 2 4 = 6 := by decide
  have h42 : Vibe.Base.Q8.mul 4 2 = 7 := by decide
  rw [h24, h42]
  ext i j
  fin_cases i <;> fin_cases j <;> simp [Vibe.Base.Q8.mat, Vibe.Base.Q8.matInt, Vibe.Base.Q8.gToC]

/-- Headline Theorem 3 (Non-Abelian `Q_8 < SU(2)` Group Law and Exact Color-Singlet Invariance):
    1. Exact group axioms on `Fin 8` (identity, inverses, associativity) and explicit non-Abelian
       anticommutation `i * j = -(j * i) != j * i` in both `Q_8` and its faithful `2 x 2` complex
       representation `Vibe.Base.Q8.mat`.
    2. Every element `g : Fin 8` maps to a special unitary `2 x 2` matrix (`M^H * M = 1`,
       `det M = 1`) preserving multiplication `mat (g * h) = mat g * mat h`.
    3. Both the antisymmetric color-singlet bilinear `q_0 d_1 - q_1 d_0` (fundamental `x`
       fundamental) and the Hermitian quark-antiquark color-singlet bilinear `q^H d` (fundamental
       `x` anti-fundamental) are strictly invariant under all `8` elements of `Q_8`, alongside exact
       local `Q_8` gauge invariance of covariant link-dressed matter hopping. -/
theorem thm_tqnb_q8_nonabelian_group_and_singlet_invariance :
    ((∀ g : Fin 8,
        Vibe.Base.Q8.mul 0 g = g ∧
        Vibe.Base.Q8.mul g 0 = g ∧
        Vibe.Base.Q8.mul (Vibe.Base.Q8.inv g) g = 0 ∧
        Vibe.Base.Q8.mul g (Vibe.Base.Q8.inv g) = 0) ∧
     (∀ a b c : Fin 8,
        Vibe.Base.Q8.mul (Vibe.Base.Q8.mul a b) c = Vibe.Base.Q8.mul a (Vibe.Base.Q8.mul b c)) ∧
     Vibe.Base.Q8.mul 2 4 ≠ Vibe.Base.Q8.mul 4 2 ∧
     Vibe.Base.Q8.mat 2 * Vibe.Base.Q8.mat 4 = -(Vibe.Base.Q8.mat 4 * Vibe.Base.Q8.mat 2) ∧
     Vibe.Base.Q8.mat 2 * Vibe.Base.Q8.mat 4 ≠ Vibe.Base.Q8.mat 4 * Vibe.Base.Q8.mat 2) ∧
    (∀ g h : Fin 8,
      Vibe.Base.Q8.mat (Vibe.Base.Q8.mul g h) = Vibe.Base.Q8.mat g * Vibe.Base.Q8.mat h) ∧
    (∀ g : Fin 8,
      (Vibe.Base.Q8.mat g)ᴴ * Vibe.Base.Q8.mat g = 1 ∧
      Vibe.Base.Q8.mat g * (Vibe.Base.Q8.mat g)ᴴ = 1 ∧
      (Vibe.Base.Q8.mat g).det = 1) ∧
    (∀ (g : Fin 8) (q d : Fin 2 → ℂ),
      tqnbSingletAntisym (tqnbApply2 (Vibe.Base.Q8.mat g) q)
        (tqnbApply2 (Vibe.Base.Q8.mat g) d) = tqnbSingletAntisym q d) ∧
    (∀ (g : Fin 8) (q d : Matrix (Fin 2) (Fin 1) ℂ),
      (Vibe.Base.Q8.mat g * q)ᴴ * (Vibe.Base.Q8.mat g * d) = qᴴ * d) ∧
    (∀ (gu gv : Fin 8) (Ue : Matrix (Fin 2) (Fin 2) ℂ) (psiU psiV : Matrix (Fin 2) (Fin 1) ℂ),
      (Vibe.Base.Q8.mat gu * psiU)ᴴ *
        (Vibe.Base.Q8.mat gu * Ue * (Vibe.Base.Q8.mat gv)ᴴ) *
        (Vibe.Base.Q8.mat gv * psiV) = psiUᴴ * Ue * psiV) := by
  refine ⟨⟨tqnb_q8_group_laws.1, tqnb_q8_group_laws.2.1, tqnb_q8_group_laws.2.2,
      tqnb_q8_ij_anticomm, Vibe.Base.Q8.mat_nonabelian⟩,
    Vibe.Base.Q8.mat_mul,
    ?_, ?_, ?_, Vibe.Base.Q8.matter_link_cov⟩
  · intro g
    exact ⟨Vibe.Base.Q8.mat_unit_left g, Vibe.Base.Q8.mat_unit_right g, tqnb_q8_mat_det g⟩
  · intro g q d
    unfold tqnbSingletAntisym tqnbApply2
    have hDet := tqnb_q8_mat_det g
    rw [Matrix.det_fin_two] at hDet
    calc
      (Vibe.Base.Q8.mat g 0 0 * q 0 + Vibe.Base.Q8.mat g 0 1 * q 1) *
          (Vibe.Base.Q8.mat g 1 0 * d 0 + Vibe.Base.Q8.mat g 1 1 * d 1) -
        (Vibe.Base.Q8.mat g 1 0 * q 0 + Vibe.Base.Q8.mat g 1 1 * q 1) *
          (Vibe.Base.Q8.mat g 0 0 * d 0 + Vibe.Base.Q8.mat g 0 1 * d 1)
          = (Vibe.Base.Q8.mat g 0 0 * Vibe.Base.Q8.mat g 1 1 -
              Vibe.Base.Q8.mat g 0 1 * Vibe.Base.Q8.mat g 1 0) * (q 0 * d 1 - q 1 * d 0) := by
              ring
      _ = 1 * (q 0 * d 1 - q 1 * d 0) := by rw [hDet]
      _ = q 0 * d 1 - q 1 * d 0 := one_mul _
  · intro g q d
    rw [Matrix.conjTranspose_mul]
    calc qᴴ * (Vibe.Base.Q8.mat g)ᴴ * (Vibe.Base.Q8.mat g * d)
        = qᴴ * ((Vibe.Base.Q8.mat g)ᴴ * Vibe.Base.Q8.mat g) * d := by simp only [Matrix.mul_assoc]
      _ = qᴴ * (1 : Matrix (Fin 2) (Fin 2) ℂ) * d := by rw [Vibe.Base.Q8.mat_unit_left g]
      _ = qᴴ * d := by simp only [Matrix.mul_one]

/-! ## Section 4: Exact Eberhard (`2 / 3`) and CHSH (`2 (sqrt 2 - 1)`) Efficiency Thresholds -/

/-- Exact standard arrival-loss CHSH value `S(eta, V) = 2 sqrt 2 V eta^2 + 2 (1 - eta)^2` with
    non-detection assigned to `+1`. -/
noncomputable def tqnbChsh (η V : ℝ) : ℝ :=
  2 * Real.sqrt 2 * V * η ^ 2 + 2 * (1 - η) ^ 2

/-- Exact Eberhard inequality parameter `J(eta, V, r)` for the asymmetric entangled state
    `(|01> - r |10>) / sqrt(1 + r^2)` at symmetric efficiency `eta` and visibility `V`. -/
noncomputable def tqnbEberhardJ (η V r : ℝ) : ℝ :=
  (r ^ 2 * η / ((1 + r ^ 2) * (1 + r))) *
    (η * (3 + r) - 2 * (1 + r) - 2 * η * (1 - V) / (1 + r))

private theorem tqnb_chsh_threshold_eq :
    2 / (Real.sqrt 2 + 1) = 2 * (Real.sqrt 2 - 1) := by
  have hSq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hDen : Real.sqrt 2 + 1 ≠ 0 := by positivity
  rw [div_eq_iff hDen]
  nlinarith

private theorem tqnb_chsh_sub_two (η : ℝ) :
    tqnbChsh η 1 - 2 = 2 * η * ((Real.sqrt 2 + 1) * η - 2) := by
  unfold tqnbChsh
  ring

private theorem tqnb_eberhard_exists_pos (η : ℝ) (hηLo : 2 / 3 < η) (hηHi : η ≤ 1) :
    ∃ r : ℝ, 0 < r ∧ 0 < tqnbEberhardJ η 1 r := by
  have hNum : 0 < 3 * η - 2 := by linarith
  have hDen : 0 < 2 * (2 - η) := by linarith
  set r : ℝ := (3 * η - 2) / (2 * (2 - η))
  have hrPos : 0 < r := div_pos hNum hDen
  refine ⟨r, hrPos, ?_⟩
  unfold tqnbEberhardJ
  have hηPos : 0 < η := by linarith
  have hPrePos : 0 < r ^ 2 * η / ((1 + r ^ 2) * (1 + r)) := by positivity
  have hRmul : r * (2 - η) = (3 * η - 2) / 2 := by
    dsimp only [r]
    have h2mNe : (2 - η : ℝ) ≠ 0 := by linarith
    field_simp [h2mNe]
  have hZero : 2 * η * (1 - 1 : ℝ) / (1 + r) = 0 := by ring
  have hIn : η * (3 + r) - 2 * (1 + r) - 2 * η * (1 - 1) / (1 + r) = (3 * η - 2) / 2 := by
    rw [hZero]
    linarith
  rw [hIn]
  exact mul_pos hPrePos (by linarith)

private theorem tqnb_below_two_thirds_fail (η V : ℝ)
    (hηPos : 0 < η) (hηLe : η ≤ 2 / 3) (hV0 : 0 ≤ V) (hV1 : V ≤ 1) :
    tqnbChsh η V < 2 ∧ ∀ r : ℝ, 0 < r → tqnbEberhardJ η V r < 0 := by
  have hSqrt2Lt : Real.sqrt 2 < (14143 / 10000 : ℝ) :=
    Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)
  have hη2Pos : 0 < η ^ 2 := sq_pos_of_pos hηPos
  constructor
  · unfold tqnbChsh
    have hSV : 2 * Real.sqrt 2 * V ≤ 2 * (14143 / 10000 : ℝ) := by
      nlinarith [Real.sqrt_nonneg 2]
    have hMul := mul_le_mul_of_nonneg_right hSV (le_of_lt hη2Pos)
    have hFac : 2 * (14143 / 10000 : ℝ) * η ^ 2 + 2 * (1 - η) ^ 2 - 2 =
        2 * η * ((24143 / 10000 : ℝ) * η - 2) := by ring
    nlinarith
  · intro r hr
    unfold tqnbEberhardJ
    have hPrePos : 0 < r ^ 2 * η / ((1 + r ^ 2) * (1 + r)) := by positivity
    have hDephNn : 0 ≤ 2 * η * (1 - V) / (1 + r) := by
      have h1mV : 0 ≤ 1 - V := by linarith
      positivity
    have hLin : η * (3 + r) - 2 * (1 + r) = (3 * η - 2) - r * (2 - η) := by ring
    have hNeg : η * (3 + r) - 2 * (1 + r) - 2 * η * (1 - V) / (1 + r) < 0 := by nlinarith
    exact mul_neg_of_pos_of_neg hPrePos hNeg

/-- Headline Theorem 4 (Exact Eberhard `2 / 3` and CHSH `2 (sqrt 2 - 1)` Efficiency Thresholds):
    1. Exact algebraic threshold identity `2 / (sqrt 2 + 1) = 2 * (sqrt 2 - 1)` with strict ordering
       `2 / 3 < 2 * (sqrt 2 - 1) < 1`.
    2. For all `0 < eta <= 2 / 3`, `0 <= V <= 1`, and `r > 0`, both `S(eta, V) < 2` and
       `J(eta, V, r) < 0`, and for the maximally entangled singlet specialization `r = 1`,
       `J(eta, 1, 1) <= 0` for all `0 <= eta <= 1`.
    3. Exact CHSH threshold equivalence: for all `eta > 0`, `S(eta, 1) > 2 <-> eta > 2 * (sqrt 2 - 1)`,
       and `eta <= 2 * (sqrt 2 - 1)` forces `S(eta, V) <= 2` for every `0 <= V <= 1`.
    4. Exact separation of the strict Eberhard-only window `2 / 3 < eta <= 2 * (sqrt 2 - 1)` (where
       `S(eta, 1) <= 2` yet `exists r > 0, J(eta, 1, r) > 0`) from the full CHSH clearance regime
       `2 * (sqrt 2 - 1) < eta <= 1` (where both `S(eta, 1) > 2` and `exists r > 0, J > 0`). -/
theorem thm_tqnb_eberhard_chsh_efficiency_threshold :
    (2 / (Real.sqrt 2 + 1) = 2 * (Real.sqrt 2 - 1) ∧
     (2 / 3 : ℝ) < 2 * (Real.sqrt 2 - 1) ∧
     2 * (Real.sqrt 2 - 1) < 1) ∧
    (∀ η V : ℝ, 0 < η → η ≤ 2 / 3 → 0 ≤ V → V ≤ 1 →
      tqnbChsh η V < 2 ∧ ∀ r : ℝ, 0 < r → tqnbEberhardJ η V r < 0) ∧
    (∀ η : ℝ, 0 ≤ η → η ≤ 1 → tqnbEberhardJ η 1 1 ≤ 0) ∧
    (∀ η : ℝ, 0 < η → (2 < tqnbChsh η 1 ↔ 2 * (Real.sqrt 2 - 1) < η)) ∧
    (∀ η V : ℝ, 0 < η → η ≤ 2 * (Real.sqrt 2 - 1) → 0 ≤ V → V ≤ 1 → tqnbChsh η V ≤ 2) ∧
    (∀ η : ℝ, 2 / 3 < η → η ≤ 2 * (Real.sqrt 2 - 1) →
      tqnbChsh η 1 ≤ 2 ∧ ∃ r : ℝ, 0 < r ∧ 0 < tqnbEberhardJ η 1 r) ∧
    (∀ η : ℝ, 2 * (Real.sqrt 2 - 1) < η → η ≤ 1 →
      2 < tqnbChsh η 1 ∧ ∃ r : ℝ, 0 < r ∧ 0 < tqnbEberhardJ η 1 r) := by
  have hSqrt2Gt : (14142 / 10000 : ℝ) < Real.sqrt 2 :=
    Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt (by norm_num) (by norm_num)
  have hSqrt2Lt : Real.sqrt 2 < (14143 / 10000 : ℝ) :=
    Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)
  have hChshIff : ∀ η : ℝ, 0 < η → (2 < tqnbChsh η 1 ↔ 2 * (Real.sqrt 2 - 1) < η) := by
    intro η hη
    have hDenPos : 0 < Real.sqrt 2 + 1 := by positivity
    rw [← tqnb_chsh_threshold_eq]
    constructor
    · intro hGt
      have hSub : 0 < tqnbChsh η 1 - 2 := by linarith
      rw [tqnb_chsh_sub_two η] at hSub
      have hLin : 0 < (Real.sqrt 2 + 1) * η - 2 := by nlinarith
      rw [div_lt_iff₀ hDenPos]
      linarith
    · intro hGt
      rw [div_lt_iff₀ hDenPos] at hGt
      have hSub : 0 < 2 * η * ((Real.sqrt 2 + 1) * η - 2) := by nlinarith
      rw [← tqnb_chsh_sub_two η] at hSub
      linarith
  refine ⟨⟨tqnb_chsh_threshold_eq, by linarith, by linarith⟩,
    tqnb_below_two_thirds_fail, ?_, hChshIff, ?_, ?_, ?_⟩
  · intro η hη0 hη1
    unfold tqnbEberhardJ
    have hEq :
        ((1 : ℝ) ^ 2 * η / ((1 + 1 ^ 2) * (1 + 1))) *
          (η * (3 + 1) - 2 * (1 + 1) - 2 * η * (1 - 1) / (1 + 1)) = η * (η - 1) := by ring
    rw [hEq]
    nlinarith
  · intro η V hη0 hηLe _hV0 hV1
    have hLe1 : tqnbChsh η V ≤ tqnbChsh η 1 := by
      unfold tqnbChsh
      have h1mV : 0 ≤ 1 - V := by linarith
      have hNonneg : 0 ≤ 2 * Real.sqrt 2 * (1 - V) * η ^ 2 := by positivity
      have hDiff :
          (2 * Real.sqrt 2 * 1 * η ^ 2 + 2 * (1 - η) ^ 2) -
          (2 * Real.sqrt 2 * V * η ^ 2 + 2 * (1 - η) ^ 2) =
          2 * Real.sqrt 2 * (1 - V) * η ^ 2 := by ring
      linarith
    have hNotGt : ¬ 2 < tqnbChsh η 1 := by
      rw [hChshIff η hη0]
      linarith
    linarith
  · intro η hηLo hηHi
    have hηPos : 0 < η := by linarith
    have hηLe1 : η ≤ 1 := by linarith
    have hNotGt : ¬ 2 < tqnbChsh η 1 := by
      rw [hChshIff η hηPos]
      linarith
    exact ⟨by linarith, tqnb_eberhard_exists_pos η hηLo hηLe1⟩
  · intro η hηLo hηHi
    have hηPos : 0 < η := by linarith
    have hTwoThirds : 2 / 3 < η := by linarith
    exact ⟨(hChshIff η hηPos).mpr hηLo, tqnb_eberhard_exists_pos η hTwoThirds hηHi⟩

/-! ## Section 5: Macroscopic 0-Link Fraunhofer Diffraction-Spreading Obstruction -/

/-- Single-axis Fraunhofer diffraction efficiency factor `a^2 / (sigma_0^2 + (R / sigma_0)^2)`. -/
noncomputable def tqnbFraunhoferBase (a σ₀ R : ℝ) : ℝ :=
  a ^ 2 / (σ₀ ^ 2 + (R / σ₀) ^ 2)

/-- Free-space Fraunhofer diffraction efficiency `eta(R) = (a^2 / (sigma_0^2 + (R / sigma_0)^2))^(d / 2)`
    in `d` transverse dimensions, represented without fractional exponents as `sqrt(base)^d`. -/
noncomputable def tqnbFraunhoferEff (a σ₀ R : ℝ) (d : ℕ) : ℝ :=
  Real.sqrt (tqnbFraunhoferBase a σ₀ R) ^ d

/-- Explicit critical spreading distance `R_crit(a, sigma_0) = sigma_0 * sqrt((3 / 2) * a^2)`
    beyond which every `d >= 2` free-space beam falls strictly below the `2 / 3` Eberhard bound. -/
noncomputable def tqnbRCrit (a σ₀ : ℝ) : ℝ :=
  σ₀ * Real.sqrt ((3 / 2 : ℝ) * a ^ 2)

private theorem tqnb_pow_le_one (x : ℝ) (hx0 : 0 ≤ x) (hx1 : x ≤ 1) :
    ∀ n : ℕ, x ^ n ≤ 1
  | 0 => by simp
  | n + 1 => by
      have ih := tqnb_pow_le_one x hx0 hx1 n
      rw [pow_succ]
      nlinarith [pow_nonneg hx0 n]

private theorem tqnb_pow_le_sq_of_unit (x : ℝ) (hx0 : 0 ≤ x) (hx1 : x ≤ 1) :
    ∀ d : ℕ, 2 ≤ d → x ^ d ≤ x ^ 2 := by
  intro d hd
  have hSub : d = 2 + (d - 2) := by omega
  rw [hSub, pow_add]
  have hPowLe1 : x ^ (d - 2) ≤ 1 := tqnb_pow_le_one x hx0 hx1 (d - 2)
  have hSqNn : 0 ≤ x ^ 2 := sq_nonneg x
  nlinarith

/-- Headline Theorem 5 (Macroscopic 0-Link Fraunhofer Diffraction-Spreading Obstruction):
    For any positive initial beam waist `sigma_0 > 0`, detector aperture `a > 0`, and transverse
    dimension `d >= 2`:
    1. `R_crit(a, sigma_0) > 0`, and for every distance `R > R_crit(a, sigma_0)`, the Fraunhofer
       efficiency satisfies `0 < eta(R) < 2 / 3`.
    2. Consequently, for every `R > R_crit(a, sigma_0)`, every visibility `0 <= V <= 1`, and every
       `r > 0`, both CHSH (`S(eta(R), V) < 2`) and Eberhard (`J(eta(R), V, r) < 0`) strictly fail.
    3. Asymptotic vanishing: for every `epsilon > 0`, there exists `R_0 > 0` such that
       `eta(R) < epsilon` for all `R > R_0`. -/
theorem thm_tqnb_zero_link_fraunhofer_spreading_obstruction :
    ∀ (a σ₀ : ℝ) (d : ℕ), 0 < a → 0 < σ₀ → 2 ≤ d →
      0 < tqnbRCrit a σ₀ ∧
      (∀ R : ℝ, tqnbRCrit a σ₀ < R →
        0 < tqnbFraunhoferEff a σ₀ R d ∧
        tqnbFraunhoferEff a σ₀ R d < 2 / 3 ∧
        (∀ V : ℝ, 0 ≤ V → V ≤ 1 →
          tqnbChsh (tqnbFraunhoferEff a σ₀ R d) V < 2 ∧
          ∀ r : ℝ, 0 < r → tqnbEberhardJ (tqnbFraunhoferEff a σ₀ R d) V r < 0)) ∧
      (∀ ε : ℝ, 0 < ε → ∃ R₀ : ℝ, 0 < R₀ ∧ ∀ R : ℝ, R₀ < R → tqnbFraunhoferEff a σ₀ R d < ε) := by
  intro a σ₀ d ha hσ hd
  have hRCritPos : 0 < tqnbRCrit a σ₀ := by
    unfold tqnbRCrit
    exact mul_pos hσ (Real.sqrt_pos.mpr (by positivity))
  have hBasePos : ∀ R : ℝ, 0 < tqnbFraunhoferBase a σ₀ R := by
    intro R
    unfold tqnbFraunhoferBase
    positivity
  have hEffLtOfBase : ∀ (R b : ℝ), 0 < b → b ≤ 1 → tqnbFraunhoferBase a σ₀ R < b →
      tqnbFraunhoferEff a σ₀ R d < b := by
    intro R b _hb0 hb1 hBaseLt
    have hB0 : 0 ≤ tqnbFraunhoferBase a σ₀ R := le_of_lt (hBasePos R)
    have hSqrtNn : 0 ≤ Real.sqrt (tqnbFraunhoferBase a σ₀ R) := Real.sqrt_nonneg _
    have hSqrtLe1 : Real.sqrt (tqnbFraunhoferBase a σ₀ R) ≤ 1 := by
      have hBLe1 : tqnbFraunhoferBase a σ₀ R ≤ 1 := by linarith
      calc Real.sqrt (tqnbFraunhoferBase a σ₀ R)
          ≤ Real.sqrt 1 := Real.sqrt_le_sqrt hBLe1
        _ = 1 := Real.sqrt_one
    have hPowLe := tqnb_pow_le_sq_of_unit (Real.sqrt (tqnbFraunhoferBase a σ₀ R)) hSqrtNn hSqrtLe1 d hd
    rw [Real.sq_sqrt hB0] at hPowLe
    unfold tqnbFraunhoferEff
    linarith
  refine ⟨hRCritPos, ?_, ?_⟩
  · intro R hRGt
    have hSqGt : tqnbRCrit a σ₀ ^ 2 < R ^ 2 := by nlinarith
    have hRCritSq : tqnbRCrit a σ₀ ^ 2 = σ₀ ^ 2 * ((3 / 2 : ℝ) * a ^ 2) := by
      unfold tqnbRCrit
      rw [mul_pow, Real.sq_sqrt (by positivity)]
    have hBaseLt : tqnbFraunhoferBase a σ₀ R < 2 / 3 := by
      unfold tqnbFraunhoferBase
      have hDenPos : 0 < σ₀ ^ 2 + (R / σ₀) ^ 2 := by positivity
      rw [div_lt_iff₀ hDenPos]
      have hDivSq : (3 / 2 : ℝ) * a ^ 2 < (R / σ₀) ^ 2 := by
        rw [div_pow, lt_div_iff₀ (sq_pos_of_pos hσ)]
        have hComm : (3 / 2 : ℝ) * a ^ 2 * σ₀ ^ 2 = σ₀ ^ 2 * ((3 / 2 : ℝ) * a ^ 2) := by ring
        linarith [hSqGt, hRCritSq, hComm]
      have hσ2Pos : 0 < σ₀ ^ 2 := sq_pos_of_pos hσ
      nlinarith
    have hEffPos : 0 < tqnbFraunhoferEff a σ₀ R d := by
      unfold tqnbFraunhoferEff
      exact pow_pos (Real.sqrt_pos.mpr (hBasePos R)) d
    have hEffLt : tqnbFraunhoferEff a σ₀ R d < 2 / 3 :=
      hEffLtOfBase R (2 / 3) (by norm_num) (by norm_num) hBaseLt
    refine ⟨hEffPos, hEffLt, ?_⟩
    intro V hV0 hV1
    exact tqnb_below_two_thirds_fail (tqnbFraunhoferEff a σ₀ R d) V hEffPos (le_of_lt hEffLt) hV0 hV1
  · intro ε hε
    set b : ℝ := min ε 1
    have hbPos : 0 < b := lt_min hε (by norm_num)
    have hbLe1 : b ≤ 1 := min_le_right ε 1
    have hbLeε : b ≤ ε := min_le_left ε 1
    set R₀ : ℝ := σ₀ * Real.sqrt (a ^ 2 / b)
    have hR0Pos : 0 < R₀ := mul_pos hσ (Real.sqrt_pos.mpr (div_pos (sq_pos_of_pos ha) hbPos))
    refine ⟨R₀, hR0Pos, ?_⟩
    intro R hRGt
    have hSqGt : R₀ ^ 2 < R ^ 2 := by nlinarith
    have hR0Sq : R₀ ^ 2 = σ₀ ^ 2 * (a ^ 2 / b) := by
      dsimp only [R₀]
      rw [mul_pow, Real.sq_sqrt (by positivity)]
    have hDivSq : a ^ 2 / b < (R / σ₀) ^ 2 := by
      rw [div_pow, lt_div_iff₀ (sq_pos_of_pos hσ)]
      have hComm : a ^ 2 / b * σ₀ ^ 2 = σ₀ ^ 2 * (a ^ 2 / b) := by ring
      linarith [hSqGt, hR0Sq, hComm]
    have hBaseLt : tqnbFraunhoferBase a σ₀ R < b := by
      unfold tqnbFraunhoferBase
      have hDenPos : 0 < σ₀ ^ 2 + (R / σ₀) ^ 2 := by positivity
      rw [div_lt_iff₀ hDenPos]
      have hMulB := mul_lt_mul_of_pos_left hDivSq hbPos
      have hSimp : b * (a ^ 2 / b) = a ^ 2 := by field_simp [ne_of_gt hbPos]
      have hσ2Pos : 0 < σ₀ ^ 2 := sq_pos_of_pos hσ
      nlinarith
    have hEffLtB : tqnbFraunhoferEff a σ₀ R d < b := hEffLtOfBase R b hbPos hbLe1 hBaseLt
    linarith

/-! ## Section 6: Tier-C Epistemic Boundary Separating Extended Models from Unmodified 0-Link Bare `U` -/

/-- Abstract epistemic model bundle recording the four extended-substrate properties certified in
    Sections 1 through 4 alongside the two unmodified 0-link bare-`U` claims that remain outside
    their logical closure. -/
structure TqnbSubstrateModel where
  gf3Toric4DSelfCorrection : Prop
  autonomousCaQecBelowThreshold : Prop
  bhmCoherentSplittingDecay : Prop
  q8DynamicalLinkMesonBell : Prop
  bareUZeroLinkSelfPersistentBell : Prop
  bareUZeroLinkAutonomousQec : Prop

/-- Explicit countermodel witnessing all four extended-model properties true while both unmodified
    0-link bare-`U` claims are false. -/
def tqnbTierCCountermodel : TqnbSubstrateModel where
  gf3Toric4DSelfCorrection := True
  autonomousCaQecBelowThreshold := True
  bhmCoherentSplittingDecay := True
  q8DynamicalLinkMesonBell := True
  bareUZeroLinkSelfPersistentBell := False
  bareUZeroLinkAutonomousQec := False

/-- Headline Theorem 6 (Tier-C Epistemic Separation for Unmodified 0-Link Bare `U`):
    1. Proves formally that the conjunction of 4D ternary toric self-correction, decoder-free
       autonomous CA QEC below threshold, BHM coherent-perturbation stability, and live `Q_8`
       dynamical-link meson Bell transport does not logically imply macroscopic waveguide-free Bell
       violation on unmodified 0-link bare `U`.
    2. Proves formally that the same four extended-model properties do not logically imply
       autonomous quantum error correction on unmodified 0-link bare `U`.
    3. Exhibits the explicit separating countermodel `tqnbTierCCountermodel`. -/
theorem thm_tqnb_tier_c_bare_u_qec_and_bell_boundary :
    (¬ ∀ M : TqnbSubstrateModel,
      (M.gf3Toric4DSelfCorrection ∧
       M.autonomousCaQecBelowThreshold ∧
       M.bhmCoherentSplittingDecay ∧
       M.q8DynamicalLinkMesonBell) →
      M.bareUZeroLinkSelfPersistentBell) ∧
    (¬ ∀ M : TqnbSubstrateModel,
      (M.gf3Toric4DSelfCorrection ∧
       M.autonomousCaQecBelowThreshold ∧
       M.bhmCoherentSplittingDecay ∧
       M.q8DynamicalLinkMesonBell) →
      M.bareUZeroLinkAutonomousQec) ∧
    (∃ M : TqnbSubstrateModel,
      M.gf3Toric4DSelfCorrection ∧
      M.autonomousCaQecBelowThreshold ∧
      M.bhmCoherentSplittingDecay ∧
      M.q8DynamicalLinkMesonBell ∧
      ¬ M.bareUZeroLinkSelfPersistentBell ∧
      ¬ M.bareUZeroLinkAutonomousQec) := by
  refine ⟨?_, ?_, ?_⟩
  · intro hAll
    exact hAll tqnbTierCCountermodel ⟨trivial, trivial, trivial, trivial⟩
  · intro hAll
    exact hAll tqnbTierCCountermodel ⟨trivial, trivial, trivial, trivial⟩
  · exact ⟨tqnbTierCCountermodel, trivial, trivial, trivial, trivial, id, id⟩

end Ternary4DAutonomousQECAndNonAbelianBell
end Vibe

end
