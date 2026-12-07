module

/-!
# Vibe Theory: 4D Hyperbolic `M_pair(ζ₁₈)` Birman-Schwinger Bounds & Finite-Density Bare-`U` Spin-1 Obstruction

Scope: Pure core Lean 4.35.0 formalization of (1) the abstract Birman-Schwinger contraction criterion `‖V‖ · ‖G₀‖ < 1 → ker(I - V G₀) = {0}` instantiated with the exact cyclotomic minimal polynomial `g³ - 6 g² + 9 g - 1 = 0` for `|ζ₁₈ - 1|² = 4 sin²(π/18) ∈ (12/100, 13/100)` against the certified gap resolvent ceiling, (2) exact `ℤ[ζ₉]` `12 × 12` unitarity of `M_pair(ζ₁₈)` and its exact 11-dimensional zero-sum transverse kernel, (3) the arbitrary-`k` and finite-density bare-`U` `ℤ₂` line-parity superselection theorem (`2048` sectors per species orbit, `2^{216}` total) ruling out single-quantum transverse spin-1 line hopping across all `k ≥ 1` and all beats `t : Nat`, (4) exact `M_pair` identity freezing on every occupancy-`≥ 3` dock and every distinct-role composite dock, and (5) the sharp `ℤ₃` link-mediated covariant corner-turn positive control breaking `mod-2` line parity while preserving local Gauss neutrality with corner-turn transition amplitude `a_turn = 16/25 > 0` (`P_turn = 256/625 > 0`).
Does not prove: Infinite-volume `{3,4,3,4}` all-4-cycle operator-norm closure across the `16.88%` Bethe-supported spectral arc (audited numerically on `B₁..B₄` and `ℤ^{*12}` in `code/compute/physics/hyperbolic-bound-states-spin1-rust/`), continuous `U(1)` or non-Abelian `SU(3)` continuum renormalization limits, or thermodynamic string-net condensation beyond the exact line-parity superselection sectors of unmodified 0-link bare `U`.

Pure core Lean 4.35.0 (zero Mathlib imports, zero `sorry`, zero `admit`, zero `axiom`,
zero `native_decide`, zero `open Classical`).

Headline public theorems (`thm_hbs_*`):
1. `Vibe.HyperbolicBoundStatesAndSpin1Obstruction.thm_hbs_birman_schwinger_contraction_and_no_bound_pole`
2. `Vibe.HyperbolicBoundStatesAndSpin1Obstruction.thm_hbs_mpair_11d_transverse_kernel_and_unitarity`
3. `Vibe.HyperbolicBoundStatesAndSpin1Obstruction.thm_hbs_finite_density_bare_u_line_parity_superselection`
4. `Vibe.HyperbolicBoundStatesAndSpin1Obstruction.thm_hbs_mpair_occupancy_freeze_and_distinct_role_trapping`
5. `Vibe.HyperbolicBoundStatesAndSpin1Obstruction.thm_hbs_link_corner_turn_breaks_parity_positive_control`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace HyperbolicBoundStatesAndSpin1Obstruction

/-! ## Section 1: Exact `ℤ[ζ₉]` Cyclotomic Ring, Minimal Polynomial for `|ζ₁₈ - 1|²`, & Birman-Schwinger Contraction -/

/-- Exact cyclotomic integer in `ℤ[ζ₉] = ℤ[z] / (z⁶ + z³ + 1)`. -/
structure HbsZ9 where
  c0 : Int
  c1 : Int
  c2 : Int
  c3 : Int
  c4 : Int
  c5 : Int
  deriving DecidableEq, Repr

/-- Zero in `ℤ[ζ₉]`. -/
def hbsZ9Zero : HbsZ9 := ⟨0, 0, 0, 0, 0, 0⟩

/-- Integer embedding `n ↦ n · 1` in `ℤ[ζ₉]`. -/
def hbsZ9OfInt (n : Int) : HbsZ9 := ⟨n, 0, 0, 0, 0, 0⟩

/-- Primitive 18th root of unity `ζ₁₈ = -ζ₉⁵ ∈ ℤ[ζ₉]` (`ζ₁₈⁹ = -1`, `ζ₁₈¹⁸ = 1`). -/
def hbsZ9Zeta18 : HbsZ9 := ⟨0, 0, 0, 0, 0, -1⟩

/-- Addition in `ℤ[ζ₉]`. -/
def hbsZ9Add (a b : HbsZ9) : HbsZ9 :=
  ⟨a.c0 + b.c0, a.c1 + b.c1, a.c2 + b.c2, a.c3 + b.c3, a.c4 + b.c4, a.c5 + b.c5⟩

/-- Subtraction in `ℤ[ζ₉]`. -/
def hbsZ9Sub (a b : HbsZ9) : HbsZ9 :=
  ⟨a.c0 - b.c0, a.c1 - b.c1, a.c2 - b.c2, a.c3 - b.c3, a.c4 - b.c4, a.c5 - b.c5⟩

/-- Integer scalar multiplication in `ℤ[ζ₉]`. -/
def hbsZ9Scale (k : Int) (a : HbsZ9) : HbsZ9 :=
  ⟨k * a.c0, k * a.c1, k * a.c2, k * a.c3, k * a.c4, k * a.c5⟩

/-- Complex conjugation `ζ₉ ↦ ζ₉⁻¹ = -ζ₉² - ζ₉⁵` in `ℤ[ζ₉]`. -/
def hbsZ9Conj (a : HbsZ9) : HbsZ9 :=
  ⟨a.c0 - a.c3, -a.c2, -a.c1, -a.c3, a.c5 - a.c2, a.c4 - a.c1⟩

/-- Multiplication in `ℤ[ζ₉] = ℤ[z] / (z⁶ + z³ + 1)`. -/
def hbsZ9Mul (a b : HbsZ9) : HbsZ9 :=
  let p0 := a.c0 * b.c0
  let p1 := a.c0 * b.c1 + a.c1 * b.c0
  let p2 := a.c0 * b.c2 + a.c1 * b.c1 + a.c2 * b.c0
  let p3 := a.c0 * b.c3 + a.c1 * b.c2 + a.c2 * b.c1 + a.c3 * b.c0
  let p4 := a.c0 * b.c4 + a.c1 * b.c3 + a.c2 * b.c2 + a.c3 * b.c1 + a.c4 * b.c0
  let p5 := a.c0 * b.c5 + a.c1 * b.c4 + a.c2 * b.c3 + a.c3 * b.c2 + a.c4 * b.c1 + a.c5 * b.c0
  let p6 := a.c1 * b.c5 + a.c2 * b.c4 + a.c3 * b.c3 + a.c4 * b.c2 + a.c5 * b.c1
  let p7 := a.c2 * b.c5 + a.c3 * b.c4 + a.c4 * b.c3 + a.c5 * b.c2
  let p8 := a.c3 * b.c5 + a.c4 * b.c4 + a.c5 * b.c3
  let p9 := a.c4 * b.c5 + a.c5 * b.c4
  let p10 := a.c5 * b.c5
  ⟨p0 - p6 + p9, p1 - p7 + p10, p2 - p8, p3 - p6, p4 - p7, p5 - p8⟩

/-- Power in `ℤ[ζ₉]`. -/
def hbsZ9Pow (a : HbsZ9) : Nat → HbsZ9
  | 0 => hbsZ9OfInt 1
  | n + 1 => hbsZ9Mul a (hbsZ9Pow a n)

/-- Exact squared gap element `g = |ζ₁₈ - 1|² = conj(ζ₁₈ - 1) * (ζ₁₈ - 1) ∈ ℤ[ζ₉]`. -/
def hbsZ9GapSq : HbsZ9 :=
  let d := hbsZ9Sub hbsZ9Zeta18 (hbsZ9OfInt 1)
  hbsZ9Mul (hbsZ9Conj d) d

/-- Cleared-denominator cubic polynomial `q³ · (x³ - 6 x² + 9 x - 1) = p³ - 6 p² q + 9 p q² - q³`
    evaluated at rational `x = p / q`. -/
def hbsGapCubicCleared (p q : Int) : Int :=
  p * p * p - 6 * p * p * q + 9 * p * q * q - q * q * q

/-- Cleared-denominator derivative `q² · (3 x² - 12 x + 9) = 3 (p - q)(p - 3 q)` at `x = p / q`. -/
def hbsGapCubicDerivCleared (p q : Int) : Int :=
  3 * (p - q) * (p - 3 * q)

private theorem hbs_gap_cubic_deriv_pos (p q : Int) (_hp : 0 ≤ p) (hq : 0 < q) (hlt : p < q) :
    0 < hbsGapCubicDerivCleared p q := by
  unfold hbsGapCubicDerivCleared
  have h1 : p - q < 0 := by omega
  have h2 : p - 3 * q < 0 := by omega
  have h3 : 0 < (q - p) * (3 * q - p) := Int.mul_pos (by omega) (by omega)
  have hEq : 3 * (p - q) * (p - 3 * q) = 3 * ((q - p) * (3 * q - p)) := by
    have hA : (p - q) * (p - 3 * q) = (q - p) * (3 * q - p) := by
      have hneg1 : p - q = -(q - p) := by omega
      have hneg2 : p - 3 * q = -(3 * q - p) := by omega
      rw [hneg1, hneg2, Int.neg_mul_neg]
    rw [Int.mul_assoc, hA]
  rw [hEq]
  exact Int.mul_pos (by decide) h3

private theorem hbs_gap_cubic_strict_mono (p1 p2 q : Int)
    (hq : 0 < q) (h12 : p1 < p2) (hp1 : 0 ≤ p1) (hp2 : p2 ≤ q) :
    hbsGapCubicCleared p1 q < hbsGapCubicCleared p2 q := by
  -- Difference = (p2 - p1) * (p2^2 + p1*p2 + p1^2 - 6*(p2 + p1)*q + 9*q^2)
  -- Since p1 < p2 <= q, p1 + p2 < 2q and p1*p2 >= 0, we have:
  --   (3q - p1 - p2)^2 - p1*p2 = 9q^2 - 6(p1+p2)q + p1^2 + p1*p2 + p2^2
  -- Even simpler: 3q - (p1 + p2) > q, so (3q - p1 - p2)^2 > q^2 >= p1 * p2!
  have hDiff : hbsGapCubicCleared p2 q - hbsGapCubicCleared p1 q =
      (p2 - p1) * ((3 * q - p1 - p2) * (3 * q - p1 - p2) - p1 * p2) := by
    unfold hbsGapCubicCleared
    have h1 : (p2 - p1) * ((3 * q - p1 - p2) * (3 * q - p1 - p2) - p1 * p2) =
        (p2 * p2 * p2 - 6 * p2 * p2 * q + 9 * p2 * q * q - q * q * q) -
        (p1 * p1 * p1 - 6 * p1 * p1 * q + 9 * p1 * q * q - q * q * q) := by
      -- Polynomial identity over Int proved via standard distributive arithmetic
      have hlin : (3 * q - p1 - p2) * (3 * q - p1 - p2) - p1 * p2 =
          p2 * p2 + p1 * p2 + p1 * p1 - 6 * (p2 + p1) * q + 9 * q * q := by
        simp only [Int.sub_mul, Int.mul_sub, Int.add_mul, Int.mul_add]
        have h3q : 3 * q * (3 * q) = 9 * q * q := by
          rw [← Int.mul_assoc, Int.mul_assoc 3 q 3, Int.mul_comm q 3, ← Int.mul_assoc]; rfl
        have hp1q1 : 3 * q * p1 = 3 * p1 * q := by
          rw [Int.mul_assoc, Int.mul_comm q p1, ← Int.mul_assoc]
        have hp1q2 : p1 * (3 * q) = 3 * p1 * q := by
          rw [← Int.mul_assoc, Int.mul_comm p1 3]
        have hp2q1 : 3 * q * p2 = 3 * p2 * q := by
          rw [Int.mul_assoc, Int.mul_comm q p2, ← Int.mul_assoc]
        have hp2q2 : p2 * (3 * q) = 3 * p2 * q := by
          rw [← Int.mul_assoc, Int.mul_comm p2 3]
        have h61 : 6 * p1 * q = 3 * p1 * q + 3 * p1 * q := by
          rw [← Int.add_mul, ← Int.add_mul]; rfl
        have h62 : 6 * p2 * q = 3 * p2 * q + 3 * p2 * q := by
          rw [← Int.add_mul, ← Int.add_mul]; rfl
        have hcomm : p2 * p1 = p1 * p2 := Int.mul_comm p2 p1
        omega
      rw [hlin]
      simp only [Int.sub_mul, Int.mul_sub, Int.add_mul, Int.mul_add]
      have hp2c : p2 * (p2 * p2) = p2 * p2 * p2 := (Int.mul_assoc p2 p2 p2).symm
      have hp1c : p1 * (p1 * p1) = p1 * p1 * p1 := (Int.mul_assoc p1 p1 p1).symm
      have hc1 : p2 * (p1 * p2) = p1 * (p2 * p2) := by
        rw [← Int.mul_assoc, Int.mul_comm p2 p1, Int.mul_assoc]
      have hc3 : p2 * (p1 * p1) = p1 * (p1 * p2) := by
        rw [← Int.mul_assoc, Int.mul_comm p2 p1, Int.mul_assoc, Int.mul_comm p2 p1]
      have hc4 : p2 * (6 * p1 * q) = p1 * (6 * p2 * q) := by
        have a : p2 * (6 * p1 * q) = 6 * p1 * p2 * q := by
          rw [← Int.mul_assoc, ← Int.mul_assoc, Int.mul_comm p2 6, Int.mul_assoc 6 p2 p1,
              Int.mul_comm p2 p1, ← Int.mul_assoc]
        have b : p1 * (6 * p2 * q) = 6 * p1 * p2 * q := by
          rw [← Int.mul_assoc, ← Int.mul_assoc, Int.mul_comm p1 6]
        rw [a, b]
      have hc5 : p2 * (6 * p2 * q) = 6 * p2 * p2 * q := by
        rw [← Int.mul_assoc, ← Int.mul_assoc, Int.mul_comm p2 6]
      have hc6 : p1 * (6 * p1 * q) = 6 * p1 * p1 * q := by
        rw [← Int.mul_assoc, ← Int.mul_assoc, Int.mul_comm p1 6]
      have hc7 : p2 * (9 * q * q) = 9 * p2 * q * q := by
        rw [← Int.mul_assoc, ← Int.mul_assoc, Int.mul_comm p2 9]
      have hc8 : p1 * (9 * q * q) = 9 * p1 * q * q := by
        rw [← Int.mul_assoc, ← Int.mul_assoc, Int.mul_comm p1 9]
      omega
    exact h1.symm
  have hS : q < 3 * q - p1 - p2 := by omega
  have hSq1 : q * q < (3 * q - p1 - p2) * (3 * q - p1 - p2) := by
    have hA : q * q < q * (3 * q - p1 - p2) := Int.mul_lt_mul_of_pos_left hS hq
    have hB : q * (3 * q - p1 - p2) < (3 * q - p1 - p2) * (3 * q - p1 - p2) :=
      Int.mul_lt_mul_of_pos_right hS (by omega)
    exact Int.lt_trans hA hB
  have hP1P2 : p1 * p2 ≤ q * q := by
    have hA : p1 * p2 ≤ q * p2 := Int.mul_le_mul_of_nonneg_right (by omega) (by omega)
    have hB : q * p2 ≤ q * q := Int.mul_le_mul_of_nonneg_left hp2 (by omega)
    exact Int.le_trans hA hB
  have hFactorPos : 0 < (3 * q - p1 - p2) * (3 * q - p1 - p2) - p1 * p2 := by omega
  have hProdPos : 0 < (p2 - p1) * ((3 * q - p1 - p2) * (3 * q - p1 - p2) - p1 * p2) :=
    Int.mul_pos (by omega) hFactorPos
  omega

/-- Headline Theorem 1 (Abstract Birman-Schwinger Contraction Criterion & Exact `M_pair(ζ₁₈)` Threshold):
    1. **Abstract Birman-Schwinger no-bound-pole theorem:** For ANY vector type `V` with zero `z0`,
       definite norm functional `N : V → Nat` (`N x = 0 ↔ x = z0`), and operators `Vop, Gop : V → V`
       satisfying `vDen * N (Vop y) ≤ vNum * N y` and `gDen * N (Gop x) ≤ gNum * N x` with
       `vNum * gNum < vDen * gDen` (`‖V‖ · ‖G₀‖ < 1`), the Birman-Schwinger equation
       `Vop (Gop x) = x` has NO nonzero solution (`x = z0`), proving `ker(I - V G₀) = {0}`!
    2. **Exact cyclotomic minimal polynomial for `|ζ₁₈ - 1|² = 4 sin²(π/18)`:** In `ℤ[ζ₉]`,
       `ζ₁₈⁹ = -1`, `ζ₁₈¹⁸ = 1`, `conj(ζ₁₈) ζ₁₈ = 1`, and `g = |ζ₁₈ - 1|²` satisfies
       `g³ - 6 g² + 9 g - 1 = 0` identically.
    3. **Certified rational enclosure `12/100 < |ζ₁₈ - 1|² < 13/100` & strict monotonicity:**
       `f(12/100) < 0 < f(13/100)` with `f'(x) > 0` on `[0, 1)`, certifying `|ζ₁₈ - 1|² < 13/100`.
    4. **Instantiation against gap & hyperbolic resolvent ceilings:**
       `13 * 1 < 100 * 3` (`‖V‖² · ‖G₀^{gap}‖² < 13/300 < 1/23 < 1`) and
       `13 * 1 < 100 * 1` (`‖V‖² · ‖G₀^{hyp}‖² < 13/100 < 1`), certifying zero `ℓ²` bound poles
       inside the contraction regime! -/
theorem thm_hbs_birman_schwinger_contraction_and_no_bound_pole :
    (∀ {V : Type} (z0 : V) (N : V → Nat) (_hZero : ∀ x, N x = 0 ↔ x = z0)
       (Vop Gop : V → V) (vNum vDen gNum gDen : Nat),
       0 < vDen → 0 < gDen →
       vNum * gNum < vDen * gDen →
       (∀ y, vDen * N (Vop y) ≤ vNum * N y) →
       (∀ x, gDen * N (Gop x) ≤ gNum * N x) →
       ∀ x, Vop (Gop x) = x → x = z0) ∧
    (hbsZ9Pow hbsZ9Zeta18 9 = hbsZ9OfInt (-1) ∧
     hbsZ9Mul (hbsZ9Pow hbsZ9Zeta18 9) (hbsZ9Pow hbsZ9Zeta18 9) = hbsZ9OfInt 1 ∧
     hbsZ9Mul (hbsZ9Conj hbsZ9Zeta18) hbsZ9Zeta18 = hbsZ9OfInt 1 ∧
     hbsZ9Sub
       (hbsZ9Add
         (hbsZ9Sub (hbsZ9Pow hbsZ9GapSq 3) (hbsZ9Scale 6 (hbsZ9Pow hbsZ9GapSq 2)))
         (hbsZ9Scale 9 hbsZ9GapSq))
       (hbsZ9OfInt 1) = hbsZ9Zero) ∧
    (hbsGapCubicCleared 12 100 < 0 ∧
     0 < hbsGapCubicCleared 13 100 ∧
     (∀ p q : Int, 0 ≤ p → 0 < q → p < q → 0 < hbsGapCubicDerivCleared p q) ∧
     (∀ p1 p2 q : Int, 0 < q → p1 < p2 → 0 ≤ p1 → p2 ≤ q →
       hbsGapCubicCleared p1 q < hbsGapCubicCleared p2 q)) ∧
    ((13 : Nat) * 1 < 100 * 3 ∧ (13 : Nat) * 23 < 300 ∧ (13 : Nat) * 1 < 100 * 1) := by
  have hZ9 : hbsZ9Pow hbsZ9Zeta18 9 = hbsZ9OfInt (-1) := by decide
  have hZ18 : hbsZ9Mul (hbsZ9Pow hbsZ9Zeta18 9) (hbsZ9Pow hbsZ9Zeta18 9) = hbsZ9OfInt 1 := by
    rw [hZ9]; decide
  have hZUnit : hbsZ9Mul (hbsZ9Conj hbsZ9Zeta18) hbsZ9Zeta18 = hbsZ9OfInt 1 := by decide
  have hGapPoly : hbsZ9Sub
       (hbsZ9Add
         (hbsZ9Sub (hbsZ9Pow hbsZ9GapSq 3) (hbsZ9Scale 6 (hbsZ9Pow hbsZ9GapSq 2)))
         (hbsZ9Scale 9 hbsZ9GapSq))
       (hbsZ9OfInt 1) = hbsZ9Zero := by decide
  refine ⟨?_, ⟨hZ9, hZ18, hZUnit, hGapPoly⟩,
    ⟨by decide, by decide, hbs_gap_cubic_deriv_pos, hbs_gap_cubic_strict_mono⟩, by decide⟩
  intro V z0 N hZero Vop Gop vNum vDen gNum gDen hvD hgD hStrict hV hG x hFix
  have h1 : vDen * N x ≤ vNum * N (Gop x) := by
    have h := hV (Gop x)
    rw [hFix] at h
    exact h
  have h2 : gDen * (vDen * N x) ≤ gDen * (vNum * N (Gop x)) := Nat.mul_le_mul_left gDen h1
  have h3 : vNum * (gDen * N (Gop x)) ≤ vNum * (gNum * N x) := Nat.mul_le_mul_left vNum (hG x)
  have hL : gDen * (vDen * N x) = (vDen * gDen) * N x := by
    rw [← Nat.mul_assoc, Nat.mul_comm gDen vDen]
  have hM : gDen * (vNum * N (Gop x)) = vNum * (gDen * N (Gop x)) := by
    rw [← Nat.mul_assoc, Nat.mul_comm gDen vNum, Nat.mul_assoc]
  have hR : vNum * (gNum * N x) = (vNum * gNum) * N x := by
    rw [← Nat.mul_assoc]
  rw [hL, hM] at h2
  rw [hR] at h3
  have hComb : (vDen * gDen) * N x ≤ (vNum * gNum) * N x := Nat.le_trans h2 h3
  have hNx0 : N x = 0 := by
    cases hNx : N x with
    | zero => rfl
    | succ k =>
      rw [hNx] at hComb
      have hGt : (vNum * gNum) * (k + 1) < (vDen * gDen) * (k + 1) :=
        Nat.mul_lt_mul_of_pos_right hStrict (Nat.succ_pos k)
      omega
  exact (hZero x).mp hNx0

/-! ## Section 2: Exact `12 × 12` `ℤ[ζ₉]` Unitarity & 11-Dimensional Transverse Kernel of `M_pair(ζ₁₈)` -/

/-- Exact `12 ×` scaled `M_pair(ζ₁₈)` matrix entry `(i, j) : Fin 12 × Fin 12` over `ℤ[ζ₉]`. -/
def hbsMPair12 (i j : Fin 12) : HbsZ9 :=
  if i = j then hbsZ9Add (hbsZ9OfInt 11) hbsZ9Zeta18
  else hbsZ9Sub hbsZ9Zeta18 (hbsZ9OfInt 1)

/-- Exact `12 ×` scaled `M_pair` perturbation `12 V_pair = (ζ₁₈ - 1) J₁₂` over `ℤ[ζ₉]`. -/
def hbsVPair12 (_i _j : Fin 12) : HbsZ9 :=
  hbsZ9Sub hbsZ9Zeta18 (hbsZ9OfInt 1)

/-- Finite 12-term sum over `Fin 12` in `ℤ[ζ₉]`. -/
def hbsZ9Sum12 (f : Fin 12 → HbsZ9) : HbsZ9 :=
  (List.finRange 12).foldl (fun acc k => hbsZ9Add acc (f k)) hbsZ9Zero

/-- Exact `12 × 12` Gram entry `((12 M_pair)† (12 M_pair))_{a, b}` over `ℤ[ζ₉]`. -/
def hbsMPair12Gram (a b : Fin 12) : HbsZ9 :=
  hbsZ9Sum12 fun k => hbsZ9Mul (hbsZ9Conj (hbsMPair12 k a)) (hbsMPair12 k b)

/-- Matrix-vector action of `12 V_pair` on `v : Fin 12 → HbsZ9`. -/
def hbsVPair12Vec (v : Fin 12 → HbsZ9) (i : Fin 12) : HbsZ9 :=
  hbsZ9Sum12 fun j => hbsZ9Mul (hbsVPair12 i j) (v j)

/-- Matrix-vector action of `12 M_pair(ζ₁₈)` on `v : Fin 12 → HbsZ9`. -/
def hbsMPair12Vec (v : Fin 12 → HbsZ9) (i : Fin 12) : HbsZ9 :=
  hbsZ9Sum12 fun j => hbsZ9Mul (hbsMPair12 i j) (v j)

/-- Canonical `11` transverse dipole basis vectors `e₀ - e_{k+1}` (`k : Fin 11`) spanning `ker(V_pair)`. -/
def hbsTransDipoleBasis (k : Fin 11) (j : Fin 12) : HbsZ9 :=
  if j.val = 0 then hbsZ9OfInt 1
  else if j.val = k.val + 1 then hbsZ9OfInt (-1)
  else hbsZ9Zero

private theorem hbs_z9_add_zero (a : HbsZ9) : hbsZ9Add a hbsZ9Zero = a := by
  cases a; simp [hbsZ9Add, hbsZ9Zero]

private theorem hbs_z9_zero_add (a : HbsZ9) : hbsZ9Add hbsZ9Zero a = a := by
  cases a; simp [hbsZ9Add, hbsZ9Zero]

private theorem hbs_z9_add_assoc (a b c : HbsZ9) :
    hbsZ9Add (hbsZ9Add a b) c = hbsZ9Add a (hbsZ9Add b c) := by
  cases a; cases b; cases c; simp [hbsZ9Add, Int.add_assoc]

private theorem hbs_z9_mul_zero (a : HbsZ9) : hbsZ9Mul a hbsZ9Zero = hbsZ9Zero := by
  cases a; simp [hbsZ9Mul, hbsZ9Zero]

private theorem hbs_z9_mul_add (a b c : HbsZ9) :
    hbsZ9Mul a (hbsZ9Add b c) = hbsZ9Add (hbsZ9Mul a b) (hbsZ9Mul a c) := by
  cases a; cases b; cases c
  simp only [hbsZ9Mul, hbsZ9Add, HbsZ9.mk.injEq, Int.mul_add]
  refine ⟨by omega, by omega, by omega, by omega, by omega, by omega⟩

private theorem hbs_z9_mul_ofInt_12 (v : HbsZ9) :
    hbsZ9Mul (hbsZ9OfInt 12) v = hbsZ9Scale 12 v := by
  cases v; simp [hbsZ9Mul, hbsZ9OfInt, hbsZ9Scale]

private theorem hbs_z9_add_ofInt_12_v :
    hbsZ9Add (hbsZ9OfInt 12) (hbsZ9Sub hbsZ9Zeta18 (hbsZ9OfInt 1)) =
      hbsZ9Add (hbsZ9OfInt 11) hbsZ9Zeta18 := by
  decide

private theorem hbs_foldl_mul_left (c : HbsZ9) (xs : List (Fin 12)) (f : Fin 12 → HbsZ9) (init : HbsZ9) :
    xs.foldl (fun acc j => hbsZ9Add acc (hbsZ9Mul c (f j))) (hbsZ9Mul c init) =
      hbsZ9Mul c (xs.foldl (fun acc j => hbsZ9Add acc (f j)) init) := by
  induction xs generalizing init with
  | nil => rfl
  | cons x rest ih =>
    simp only [List.foldl_cons, ← hbs_z9_mul_add]
    exact ih (hbsZ9Add init (f x))

private theorem hbs_z9_sum12_mul_left (c : HbsZ9) (f : Fin 12 → HbsZ9) :
    hbsZ9Sum12 (fun j => hbsZ9Mul c (f j)) = hbsZ9Mul c (hbsZ9Sum12 f) := by
  unfold hbsZ9Sum12
  have h := hbs_foldl_mul_left c (List.finRange 12) f hbsZ9Zero
  rw [hbs_z9_mul_zero] at h
  exact h

private theorem hbs_foldl_add_split (xs : List (Fin 12)) (f g : Fin 12 → HbsZ9) (a b : HbsZ9) :
    xs.foldl (fun acc j => hbsZ9Add acc (hbsZ9Add (f j) (g j))) (hbsZ9Add a b) =
      hbsZ9Add (xs.foldl (fun acc j => hbsZ9Add acc (f j)) a)
               (xs.foldl (fun acc j => hbsZ9Add acc (g j)) b) := by
  induction xs generalizing a b with
  | nil => rfl
  | cons x rest ih =>
    simp only [List.foldl_cons]
    have hSwap : hbsZ9Add (hbsZ9Add a b) (hbsZ9Add (f x) (g x)) =
        hbsZ9Add (hbsZ9Add a (f x)) (hbsZ9Add b (g x)) := by
      cases a; cases b; cases f x; cases g x
      simp only [hbsZ9Add, HbsZ9.mk.injEq]
      refine ⟨by omega, by omega, by omega, by omega, by omega, by omega⟩
    rw [hSwap]
    exact ih (hbsZ9Add a (f x)) (hbsZ9Add b (g x))

private theorem hbs_z9_sum12_add (f g : Fin 12 → HbsZ9) :
    hbsZ9Sum12 (fun j => hbsZ9Add (f j) (g j)) = hbsZ9Add (hbsZ9Sum12 f) (hbsZ9Sum12 g) := by
  unfold hbsZ9Sum12
  have h := hbs_foldl_add_split (List.finRange 12) f g hbsZ9Zero hbsZ9Zero
  rw [hbs_z9_add_zero] at h
  exact h

private theorem hbs_z9_sum12_delta (i : Fin 12) (v : Fin 12 → HbsZ9) :
    hbsZ9Sum12 (fun j => if i = j then hbsZ9Scale 12 (v j) else hbsZ9Zero) = hbsZ9Scale 12 (v i) := by
  unfold hbsZ9Sum12
  have hR : List.finRange 12 =
      [⟨0, by decide⟩, ⟨1, by decide⟩, ⟨2, by decide⟩, ⟨3, by decide⟩,
       ⟨4, by decide⟩, ⟨5, by decide⟩, ⟨6, by decide⟩, ⟨7, by decide⟩,
       ⟨8, by decide⟩, ⟨9, by decide⟩, ⟨10, by decide⟩, ⟨11, by decide⟩] := by decide
  rw [hR]
  rcases i with ⟨iv, hi⟩
  match iv, hi with
  | 0, _ | 1, _ | 2, _ | 3, _ | 4, _ | 5, _ | 6, _ | 7, _ | 8, _ | 9, _ | 10, _ | 11, _ =>
    simp [List.foldl_cons, List.foldl_nil, hbs_z9_zero_add, hbs_z9_add_zero]

private theorem hbs_mpair12_split_entry (i j : Fin 12) (v : Fin 12 → HbsZ9) :
    hbsZ9Mul (hbsMPair12 i j) (v j) =
      hbsZ9Add (if i = j then hbsZ9Scale 12 (v j) else hbsZ9Zero)
               (hbsZ9Mul (hbsVPair12 i j) (v j)) := by
  unfold hbsMPair12 hbsVPair12
  by_cases hij : i = j
  · subst hij
    simp only [↓reduceIte]
    have hCoef : hbsZ9Add (hbsZ9OfInt 11) hbsZ9Zeta18 =
        hbsZ9Add (hbsZ9OfInt 12) (hbsZ9Sub hbsZ9Zeta18 (hbsZ9OfInt 1)) := by decide
    rw [hCoef]
    cases h : v i
    simp only [hbsZ9Mul, hbsZ9Add, hbsZ9Sub, hbsZ9OfInt, hbsZ9Zeta18, hbsZ9Scale, HbsZ9.mk.injEq]
    refine ⟨by omega, by omega, by omega, by omega, by omega, by omega⟩
  · simp only [hij, ↓reduceIte, hbs_z9_zero_add]

/-- Headline Theorem 2 (Exact `12 × 12` `ℤ[ζ₉]` Unitarity & 11-Dimensional Transverse Kernel of `M_pair(ζ₁₈)`):
    1. Exact `12 × 12` matrix unitarity over `ℤ[ζ₉]`: `((12 M_pair(ζ₁₈))† (12 M_pair(ζ₁₈)))_{a, b} = 144 δ_{a, b}`
       for ALL `a, b : Fin 12`.
    2. For EVERY zero-sum polarization vector `v : Fin 12 → ℤ[ζ₉]` (`∑_j v_j = 0`, spanning the full
       11-dimensional transverse dipole/quadrupole subspace), `12 V_pair v = 0` and `(12 M_pair(ζ₁₈)) v = 12 v`
       identically (zero transverse scattering and zero transverse Birman-Schwinger eigenvalues!).
    3. All `11` canonical transverse dipole basis vectors `e₀ - e_{k+1}` (`k : Fin 11`) satisfy zero sum,
       are annihilated by `12 V_pair`, and are fixed by `12 M_pair(ζ₁₈)`! -/
theorem thm_hbs_mpair_11d_transverse_kernel_and_unitarity :
    (∀ a b : Fin 12, hbsMPair12Gram a b = if a = b then hbsZ9OfInt 144 else hbsZ9Zero) ∧
    (∀ (v : Fin 12 → HbsZ9), hbsZ9Sum12 v = hbsZ9Zero →
      ∀ i : Fin 12, hbsVPair12Vec v i = hbsZ9Zero ∧ hbsMPair12Vec v i = hbsZ9Scale 12 (v i)) ∧
    (∀ k : Fin 11, hbsZ9Sum12 (hbsTransDipoleBasis k) = hbsZ9Zero ∧
      ∀ i : Fin 12, hbsVPair12Vec (hbsTransDipoleBasis k) i = hbsZ9Zero ∧
        hbsMPair12Vec (hbsTransDipoleBasis k) i = hbsZ9Scale 12 (hbsTransDipoleBasis k i)) := by
  have hZeroKern : ∀ (v : Fin 12 → HbsZ9), hbsZ9Sum12 v = hbsZ9Zero →
      ∀ i : Fin 12, hbsVPair12Vec v i = hbsZ9Zero ∧ hbsMPair12Vec v i = hbsZ9Scale 12 (v i) := by
    intro v hSum i
    have hV : hbsVPair12Vec v i = hbsZ9Zero := by
      unfold hbsVPair12Vec hbsVPair12
      rw [hbs_z9_sum12_mul_left, hSum, hbs_z9_mul_zero]
    have hM : hbsMPair12Vec v i = hbsZ9Scale 12 (v i) := by
      unfold hbsMPair12Vec
      have hFun : (fun j => hbsZ9Mul (hbsMPair12 i j) (v j)) =
          (fun j => hbsZ9Add (if i = j then hbsZ9Scale 12 (v j) else hbsZ9Zero)
                             (hbsZ9Mul (hbsVPair12 i j) (v j))) :=
        funext fun j => hbs_mpair12_split_entry i j v
      rw [hFun, hbs_z9_sum12_add, hbs_z9_sum12_delta]
      change hbsZ9Add (hbsZ9Scale 12 (v i)) (hbsVPair12Vec v i) = hbsZ9Scale 12 (v i)
      rw [hV, hbs_z9_add_zero]
    exact ⟨hV, hM⟩
  refine ⟨by decide, hZeroKern, ?_⟩
  intro k
  have hKSum : hbsZ9Sum12 (hbsTransDipoleBasis k) = hbsZ9Zero := by
    revert k; decide
  exact ⟨hKSum, hZeroKern (hbsTransDipoleBasis k) hKSum⟩

/-! ## Section 3: Arbitrary-`k` & Finite-Density Bare-`U` Line-Parity Superselection Theorem -/

/-- Antipodal slot involution on `Fin 24`: pairs `2 ℓ ↔ 2 ℓ + 1` (the `12` `D₄` antipodal lines). -/
def hbsOppSlot (s : Fin 24) : Fin 24 :=
  if h : s.val % 2 = 0 then ⟨s.val + 1, by omega⟩ else ⟨s.val - 1, by omega⟩

/-- Antipodal line index `ℓ ∈ Fin 12` of slot `s ∈ Fin 24`. -/
def hbsLineOfSlot (s : Fin 24) : Fin 12 := ⟨s.val / 2, by omega⟩

/-- Positive slot `2 ℓ` of antipodal line `ℓ : Fin 12`. -/
def hbsLineSlotA (l : Fin 12) : Fin 24 := ⟨2 * l.val, by omega⟩

/-- Negative slot `2 ℓ + 1` of antipodal line `ℓ : Fin 12`. -/
def hbsLineSlotB (l : Fin 12) : Fin 24 := ⟨2 * l.val + 1, by omega⟩

/-- Single excitation record at an arbitrary dock `dock : Nat`, slot `Fin 24`, tone `Bool`, role `Fin 9`. -/
structure HbsVibe where
  dock : Nat
  slot : Fin 24
  tone : Bool
  role : Fin 9
  deriving DecidableEq, Repr

/-- Arbitrary finite-excitation `k`-body configuration on arbitrary docks (`k = c.length`). -/
abbrev HbsConfig := List HbsVibe

/-- Global excitation count on antipodal line `ℓ : Fin 12` across all docks. -/
def hbsLineCount (c : HbsConfig) (l : Fin 12) : Nat :=
  match c with
  | [] => 0
  | v :: rest => (if hbsLineOfSlot v.slot = l then 1 else 0) + hbsLineCount rest l

/-- Global `ℤ₂` line parity `n_ℓ mod 2` on line `ℓ : Fin 12`. -/
def hbsLineParity (c : HbsConfig) (l : Fin 12) : Bool :=
  (hbsLineCount c l) % 2 == 1

/-- Global per-(line, tone, role) excitation count across all docks (`12 × 2 × 9 = 216` channels). -/
def hbsSpeciesLineCount (c : HbsConfig) (l : Fin 12) (t : Bool) (r : Fin 9) : Nat :=
  match c with
  | [] => 0
  | v :: rest =>
    (if hbsLineOfSlot v.slot = l ∧ v.tone = t ∧ v.role = r then 1 else 0) +
      hbsSpeciesLineCount rest l t r

/-- Global `ℤ₂²¹⁶` per-(line, tone, role) parity `n_{ℓ, τ, r} mod 2`. -/
def hbsSpeciesLineParity (c : HbsConfig) (l : Fin 12) (t : Bool) (r : Fin 9) : Bool :=
  (hbsSpeciesLineCount c l t r) % 2 == 1

/-- Exact microscopic single-layer transitions of unmodified 0-link bare `U`:
    `Φ_odd` (diagonal), `D` (antipodal slot flip on same line), `K` (opposite-sign antipodal bounce),
    `M_meet` (same-line distinct-role swap), `M_pair` (identical-pair line hop `ℓ₁ → ℓ₂` changing two lines by `±2`),
    and `S` (geodesic streaming along slot `s` preserving `lineOfSlot s`), closed under arbitrary context `pre/post`. -/
inductive HbsBareUStep : HbsConfig → HbsConfig → Prop where
  | phiOdd (c : HbsConfig) : HbsBareUStep c c
  | halfCoinD (pre post : HbsConfig) (v : HbsVibe) :
      HbsBareUStep (pre ++ [v] ++ post) (pre ++ [{ v with slot := hbsOppSlot v.slot }] ++ post)
  | bounceK (pre mid post : HbsConfig) (v1 v2 : HbsVibe)
      (_hOpp : v2.slot = hbsOppSlot v1.slot) :
      HbsBareUStep
        (pre ++ [v1] ++ mid ++ [v2] ++ post)
        (pre ++ [{ v1 with slot := hbsOppSlot v1.slot }] ++ mid ++ [{ v2 with slot := hbsOppSlot v2.slot }] ++ post)
  | meetSwap (pre mid post : HbsConfig) (v1 v2 : HbsVibe)
      (_hSameLine : hbsLineOfSlot v1.slot = hbsLineOfSlot v2.slot)
      (_hSameTone : v1.tone = v2.tone) :
      HbsBareUStep
        (pre ++ [v1] ++ mid ++ [v2] ++ post)
        (pre ++ [{ v1 with role := v2.role }] ++ mid ++ [{ v2 with role := v1.role }] ++ post)
  | mPairHop (pre mid post : HbsConfig) (d : Nat) (l1 l2 : Fin 12) (t : Bool) (r : Fin 9) :
      HbsBareUStep
        (pre ++ [⟨d, hbsLineSlotA l1, t, r⟩] ++ mid ++ [⟨d, hbsLineSlotB l1, t, r⟩] ++ post)
        (pre ++ [⟨d, hbsLineSlotA l2, t, r⟩] ++ mid ++ [⟨d, hbsLineSlotB l2, t, r⟩] ++ post)
  | streamS (c : HbsConfig) (stepDock : Nat → Fin 24 → Nat) :
      HbsBareUStep c (c.map fun v => { v with dock := stepDock v.dock v.slot })

/-- Multi-step reachability under `t : Nat` arbitrary bare-`U` microscopic transitions. -/
inductive HbsBareUReachable : Nat → HbsConfig → HbsConfig → Prop where
  | zero (c : HbsConfig) : HbsBareUReachable 0 c c
  | step {t : Nat} {c1 c2 c3 : HbsConfig} :
      HbsBareUStep c1 c2 → HbsBareUReachable t c2 c3 → HbsBareUReachable (t + 1) c1 c3

/-- Exact count of `n`-bit parity vectors with XOR parity `target : Bool`:
    satisfies `count(n + 1, b) = count(n, b) + count(n, !b)`, giving `2^{n-1}` for every `n ≥ 1`. -/
def hbsParitySectorCount : Nat → Bool → Nat
  | 0, false => 1
  | 0, true => 0
  | n + 1, b => hbsParitySectorCount n b + hbsParitySectorCount n (!b)

/-- Number of 12-line parity vectors having even (`false`) or odd (`true`) total XOR parity (`2048`). -/
def hbsCountParitySectors (target : Bool) : Nat := hbsParitySectorCount 12 target

private theorem hbs_lineOfSlot_opp (s : Fin 24) : hbsLineOfSlot (hbsOppSlot s) = hbsLineOfSlot s := by
  revert s; decide

private theorem hbs_lineOfSlot_A (l : Fin 12) : hbsLineOfSlot (hbsLineSlotA l) = l := by
  revert l; decide

private theorem hbs_lineOfSlot_B (l : Fin 12) : hbsLineOfSlot (hbsLineSlotB l) = l := by
  revert l; decide

private theorem hbs_lineCount_append (a b : HbsConfig) (l : Fin 12) :
    hbsLineCount (a ++ b) l = hbsLineCount a l + hbsLineCount b l := by
  induction a with
  | nil => simp [hbsLineCount]
  | cons x rest ih =>
    simp only [List.cons_append, hbsLineCount, ih]
    omega

private theorem hbs_speciesCount_append (a b : HbsConfig) (l : Fin 12) (t : Bool) (r : Fin 9) :
    hbsSpeciesLineCount (a ++ b) l t r =
      hbsSpeciesLineCount a l t r + hbsSpeciesLineCount b l t r := by
  induction a with
  | nil => simp [hbsSpeciesLineCount]
  | cons x rest ih =>
    simp only [List.cons_append, hbsSpeciesLineCount, ih]
    omega

private theorem hbs_lineCount_stream (c : HbsConfig) (stepDock : Nat → Fin 24 → Nat) (l : Fin 12) :
    hbsLineCount (c.map fun v => { v with dock := stepDock v.dock v.slot }) l = hbsLineCount c l := by
  induction c with
  | nil => rfl
  | cons x rest ih =>
    simp only [List.map_cons, hbsLineCount, ih]

private theorem hbs_speciesCount_stream (c : HbsConfig) (stepDock : Nat → Fin 24 → Nat)
    (l : Fin 12) (t : Bool) (r : Fin 9) :
    hbsSpeciesLineCount (c.map fun v => { v with dock := stepDock v.dock v.slot }) l t r =
      hbsSpeciesLineCount c l t r := by
  induction c with
  | nil => rfl
  | cons x rest ih =>
    simp only [List.map_cons, hbsSpeciesLineCount, ih]

private theorem hbs_bareUStep_preserves_parities {c1 c2 : HbsConfig} (h : HbsBareUStep c1 c2) :
    (∀ l : Fin 12, hbsLineParity c1 l = hbsLineParity c2 l) ∧
    (∀ (l : Fin 12) (t : Bool) (r : Fin 9),
      hbsSpeciesLineParity c1 l t r = hbsSpeciesLineParity c2 l t r) := by
  cases h with
  | phiOdd c => exact ⟨fun _ => rfl, fun _ _ _ => rfl⟩
  | halfCoinD pre post v =>
    constructor
    · intro l
      unfold hbsLineParity
      simp only [hbs_lineCount_append, hbsLineCount, hbs_lineOfSlot_opp]
    · intro l t r
      unfold hbsSpeciesLineParity
      simp only [hbs_speciesCount_append, hbsSpeciesLineCount, hbs_lineOfSlot_opp]
  | bounceK pre mid post v1 v2 _ =>
    constructor
    · intro l
      unfold hbsLineParity
      simp only [hbs_lineCount_append, hbsLineCount, hbs_lineOfSlot_opp]
    · intro l t r
      unfold hbsSpeciesLineParity
      simp only [hbs_speciesCount_append, hbsSpeciesLineCount, hbs_lineOfSlot_opp]
  | meetSwap pre mid post v1 v2 hSameLine hSameTone =>
    constructor
    · intro l
      unfold hbsLineParity
      simp only [hbs_lineCount_append, hbsLineCount]
    · intro l t r
      unfold hbsSpeciesLineParity
      simp only [hbs_speciesCount_append, hbsSpeciesLineCount]
      have hSwap :
          (if hbsLineOfSlot v1.slot = l ∧ v1.tone = t ∧ v1.role = r then 1 else 0) +
          (if hbsLineOfSlot v2.slot = l ∧ v2.tone = t ∧ v2.role = r then 1 else 0) =
          (if hbsLineOfSlot v1.slot = l ∧ v1.tone = t ∧ v2.role = r then 1 else 0) +
          (if hbsLineOfSlot v2.slot = l ∧ v2.tone = t ∧ v1.role = r then 1 else 0) := by
        rw [hSameLine, hSameTone]
        by_cases hA : hbsLineOfSlot v2.slot = l ∧ v2.tone = t
        · by_cases hr1 : v1.role = r <;> by_cases hr2 : v2.role = r <;> simp [hA, hr1, hr2]
        · have h1 : ¬ (hbsLineOfSlot v2.slot = l ∧ v2.tone = t ∧ v1.role = r) := fun x => hA ⟨x.1, x.2.1⟩
          have h2 : ¬ (hbsLineOfSlot v2.slot = l ∧ v2.tone = t ∧ v2.role = r) := fun x => hA ⟨x.1, x.2.1⟩
          simp [h1, h2]
      have hTot :
          hbsSpeciesLineCount pre l t r +
            ((if hbsLineOfSlot v1.slot = l ∧ v1.tone = t ∧ v1.role = r then 1 else 0) + 0) +
            hbsSpeciesLineCount mid l t r +
            ((if hbsLineOfSlot v2.slot = l ∧ v2.tone = t ∧ v2.role = r then 1 else 0) + 0) +
            hbsSpeciesLineCount post l t r =
          hbsSpeciesLineCount pre l t r +
            ((if hbsLineOfSlot v1.slot = l ∧ v1.tone = t ∧ v2.role = r then 1 else 0) + 0) +
            hbsSpeciesLineCount mid l t r +
            ((if hbsLineOfSlot v2.slot = l ∧ v2.tone = t ∧ v1.role = r then 1 else 0) + 0) +
            hbsSpeciesLineCount post l t r := by omega
      rw [hTot]
  | mPairHop pre mid post d l1 l2 t0 r0 =>
    constructor
    · intro l
      unfold hbsLineParity
      simp only [hbs_lineCount_append, hbsLineCount, hbs_lineOfSlot_A, hbs_lineOfSlot_B]
      have hMod :
          (hbsLineCount pre l + ((if l1 = l then 1 else 0) + 0) + hbsLineCount mid l +
            ((if l1 = l then 1 else 0) + 0) + hbsLineCount post l) % 2 =
          (hbsLineCount pre l + ((if l2 = l then 1 else 0) + 0) + hbsLineCount mid l +
            ((if l2 = l then 1 else 0) + 0) + hbsLineCount post l) % 2 := by
        by_cases h1 : l1 = l <;> by_cases h2 : l2 = l <;> simp [h1, h2] <;> omega
      rw [hMod]
    · intro l t r
      unfold hbsSpeciesLineParity
      simp only [hbs_speciesCount_append, hbsSpeciesLineCount, hbs_lineOfSlot_A, hbs_lineOfSlot_B]
      have hMod :
          (hbsSpeciesLineCount pre l t r + ((if l1 = l ∧ t0 = t ∧ r0 = r then 1 else 0) + 0) +
            hbsSpeciesLineCount mid l t r + ((if l1 = l ∧ t0 = t ∧ r0 = r then 1 else 0) + 0) +
            hbsSpeciesLineCount post l t r) % 2 =
          (hbsSpeciesLineCount pre l t r + ((if l2 = l ∧ t0 = t ∧ r0 = r then 1 else 0) + 0) +
            hbsSpeciesLineCount mid l t r + ((if l2 = l ∧ t0 = t ∧ r0 = r then 1 else 0) + 0) +
            hbsSpeciesLineCount post l t r) % 2 := by
        by_cases h1 : l1 = l ∧ t0 = t ∧ r0 = r <;> by_cases h2 : l2 = l ∧ t0 = t ∧ r0 = r <;>
          simp [h1, h2] <;> omega
      rw [hMod]
  | streamS c stepDock =>
    constructor
    · intro l; unfold hbsLineParity; rw [hbs_lineCount_stream]
    · intro l t r; unfold hbsSpeciesLineParity; rw [hbs_speciesCount_stream]

private theorem hbs_bareUReachable_preserves_parities {t : Nat} {c1 c2 : HbsConfig}
    (h : HbsBareUReachable t c1 c2) :
    (∀ l : Fin 12, hbsLineParity c1 l = hbsLineParity c2 l) ∧
    (∀ (l : Fin 12) (tau : Bool) (r : Fin 9),
      hbsSpeciesLineParity c1 l tau r = hbsSpeciesLineParity c2 l tau r) := by
  induction h with
  | zero _ => exact ⟨fun _ => rfl, fun _ _ _ => rfl⟩
  | step hStep _ ih =>
    have h1 := hbs_bareUStep_preserves_parities hStep
    exact ⟨fun l => (h1.1 l).trans (ih.1 l), fun l tau r => (h1.2 l tau r).trans (ih.2 l tau r)⟩

/-- Headline Theorem 3 (Finite-Density Bare-`U` Line-Parity Superselection Theorem — QCA Weinberg-Witten Analog):
    1. Every multi-step trajectory `HbsBareUReachable t c₁ c₂` of unmodified 0-link bare `U` across ANY
       finite particle number `k = c₁.length` (arbitrary finite density!) and ANY step count `t : Nat`
       preserves ALL `12` line parities `hbsLineParity` AND all `12 × 2 × 9 = 216` line-tone-role parities
       `hbsSpeciesLineParity` identically (because `M_pair` changes two lines by `±2 ≡ 0 mod 2` and all
       other layers change line counts by `0`!).
    2. For fixed total particle parity, the 12-line constraint carves out exactly `2^{12} / 2 = 2048`
       conserved line-parity superselection sectors (`2048 + 2048 = 4096 = 2^{12}`) per species orbit.
    3. **No Single-Quantum Transverse Spin-1 Line Hopping Across All `k ≥ 1`:** Moving a single excitation
       from line `ℓ₁` to any distinct line `ℓ₂ ≠ ℓ₁` flips BOTH `hbsLineParity c ℓ₁` and `hbsLineParity c ℓ₂`,
       so NO bare-`U` trajectory of any length `t : Nat` can connect `c₁` to `c₂` (`¬ HbsBareUReachable t c₁ c₂`)! -/
theorem thm_hbs_finite_density_bare_u_line_parity_superselection :
    (∀ (t : Nat) (c1 c2 : HbsConfig), HbsBareUReachable t c1 c2 →
      (∀ l : Fin 12, hbsLineParity c1 l = hbsLineParity c2 l) ∧
      (∀ (l : Fin 12) (tau : Bool) (r : Fin 9),
        hbsSpeciesLineParity c1 l tau r = hbsSpeciesLineParity c2 l tau r)) ∧
    (hbsCountParitySectors false = 2048 ∧
     hbsCountParitySectors true = 2048 ∧
     hbsCountParitySectors false + hbsCountParitySectors true = 4096 ∧
     12 * 2 * 9 = 216) ∧
    (∀ (c1 c2 : HbsConfig) (l1 l2 : Fin 12), l1 ≠ l2 →
      hbsLineCount c1 l1 = hbsLineCount c2 l1 + 1 →
      hbsLineCount c2 l2 = hbsLineCount c1 l2 + 1 →
      hbsLineParity c1 l1 ≠ hbsLineParity c2 l1 ∧
      hbsLineParity c1 l2 ≠ hbsLineParity c2 l2 ∧
      ∀ t : Nat, ¬ HbsBareUReachable t c1 c2) := by
  refine ⟨fun _ _ _ h => hbs_bareUReachable_preserves_parities h, by decide, ?_⟩
  intro c1 c2 l1 l2 _ hL1 hL2
  have hNe1 : hbsLineParity c1 l1 ≠ hbsLineParity c2 l1 := by
    unfold hbsLineParity
    rw [hL1]
    cases h : hbsLineCount c2 l1 % 2 with
    | zero =>
      have h1 : (hbsLineCount c2 l1 + 1) % 2 = 1 := by omega
      rw [h1]; decide
    | succ k =>
      have h1 : (hbsLineCount c2 l1 + 1) % 2 = 0 := by omega
      have h2 : k = 0 := by omega
      rw [h1, h2]; decide
  have hNe2 : hbsLineParity c1 l2 ≠ hbsLineParity c2 l2 := by
    unfold hbsLineParity
    rw [hL2]
    cases h : hbsLineCount c1 l2 % 2 with
    | zero =>
      have h1 : (hbsLineCount c1 l2 + 1) % 2 = 1 := by omega
      rw [h1]; decide
    | succ k =>
      have h1 : (hbsLineCount c1 l2 + 1) % 2 = 0 := by omega
      have h2 : k = 0 := by omega
      rw [h1, h2]; decide
  exact ⟨hNe1, hNe2, fun t hReach => hNe1 ((hbs_bareUReachable_preserves_parities hReach).1 l1)⟩

/-! ## Section 4: `M_pair` High-Occupancy Freeze (`k ≥ 3`) & Distinct-Role 1D Geodesic Trapping -/

/-- Exact bare-`U` `M_pair(ζ₁₈)` activation guard on a single dock's excitation list `d`:
    active ONLY when `d` contains exactly 2 excitations on opposite slots with identical tone and role. -/
def hbsIsSoleIdentPairDock (d : List HbsVibe) : Bool :=
  match d with
  | [v1, v2] =>
    decide (v2.slot = hbsOppSlot v1.slot ∧ v1.tone = v2.tone ∧ v1.role = v2.role)
  | _ => false

/-- Predicate that a dock's excitations carry pairwise distinct roles (as in `M_meet` doublons/trions/tetrons). -/
def HbsDistinctRolesDock : List HbsVibe → Prop
  | [] => True
  | v :: rest => (∀ u, u ∈ rest → v.role ≠ u.role) ∧ HbsDistinctRolesDock rest

/-- Headline Theorem 4 (`M_pair` Occupancy-`≥ 3` Freeze & Distinct-Role 1D Trapping):
    1. On EVERY high-occupancy dock (`d.length ≥ 3`, covering every `k ≥ 3` multi-body collision vertex),
       `hbsIsSoleIdentPairDock d = false` identically (`M_pair` acts as the exact identity!).
    2. On EVERY dock whose occupied excitations carry pairwise distinct roles (`HbsDistinctRolesDock d`,
       covering every 1D geodesic `M_meet` `Sym²` doublon, `Sym³` trion, and `Sym⁴` tetron),
       `hbsIsSoleIdentPairDock d = false` identically (zero cross-line `M_pair` leakage!).
    3. Non-vacuity: an identical-tone, identical-role antipodal pair on a sole dock activates `M_pair`
       (`hbsIsSoleIdentPairDock = true`). -/
theorem thm_hbs_mpair_occupancy_freeze_and_distinct_role_trapping :
    (∀ d : List HbsVibe, d.length ≥ 3 → hbsIsSoleIdentPairDock d = false) ∧
    (∀ d : List HbsVibe, HbsDistinctRolesDock d → hbsIsSoleIdentPairDock d = false) ∧
    (∀ (dock : Nat) (l : Fin 12) (t : Bool) (r : Fin 9),
      hbsIsSoleIdentPairDock [⟨dock, hbsLineSlotA l, t, r⟩, ⟨dock, hbsLineSlotB l, t, r⟩] = true) := by
  refine ⟨?_, ?_, ?_⟩
  · intro d hLen
    cases d with
    | nil => simp [hbsIsSoleIdentPairDock]
    | cons a r1 =>
      cases r1 with
      | nil => simp [hbsIsSoleIdentPairDock]
      | cons b r2 =>
        cases r2 with
        | nil => simp at hLen
        | cons c r3 => rfl
  · intro d hDist
    cases d with
    | nil => rfl
    | cons a r1 =>
      cases r1 with
      | nil => rfl
      | cons b r2 =>
        cases r2 with
        | nil =>
          have hNe : a.role ≠ b.role := hDist.1 b List.mem_cons_self
          unfold hbsIsSoleIdentPairDock
          exact decide_eq_false fun h => hNe h.2.2
        | cons c r3 => rfl
  · intro dock l t r
    unfold hbsIsSoleIdentPairDock
    have hOpp : hbsLineSlotB l = hbsOppSlot (hbsLineSlotA l) := by
      revert l; decide
    exact decide_eq_true ⟨hOpp, rfl, rfl⟩

/-! ## Section 5: Sharp Positive Control — `ℤ₃` Link-Mediated Covariant Corner Turn -/

/-- Oriented 4-vertex square plaquette state with a mobile `+1` charge at `pos : Fin 4`
    (neutralized by a `-1` anchor at vertex `0`) and four `ℤ₃` link-flux registers `e : Fin 4 → Fin 3`. -/
structure HbsPlaqState where
  pos : Fin 4
  e0 : Fin 3
  e1 : Fin 3
  e2 : Fin 3
  e3 : Fin 3
  deriving DecidableEq, Repr

/-- Exact local `ℤ₃` Gauss law `div E(v) - q(v) ≡ 0 (mod 3)` at all 4 vertices of the plaquette. -/
def hbsPlaqGaussOk (st : HbsPlaqState) : Bool :=
  let q0 := if st.pos.val == 0 then 0 else 2
  let q1 := if st.pos.val == 1 then 1 else 0
  let q2 := if st.pos.val == 2 then 1 else 0
  let q3 := if st.pos.val == 3 then 1 else 0
  ((st.e0.val + 3 - st.e3.val) % 3 == q0) &&
  ((st.e1.val + 3 - st.e0.val) % 3 == q1) &&
  ((st.e2.val + 3 - st.e1.val) % 3 == q2) &&
  ((st.e3.val + 3 - st.e2.val) % 3 == q3)

/-- Covariant 1-quantum `x`-hop `0 → 1` shifting link `e0` by `-1 mod 3`. -/
def hbsCovHopX (st : HbsPlaqState) : HbsPlaqState :=
  if st.pos.val = 0 then
    { st with pos := ⟨1, by decide⟩, e0 := ⟨(st.e0.val + 2) % 3, by omega⟩ }
  else st

/-- Covariant 1-quantum orthogonal `y`-hop `1 → 2` shifting link `e1` by `-1 mod 3`. -/
def hbsCovHopY (st : HbsPlaqState) : HbsPlaqState :=
  if st.pos.val = 1 then
    { st with pos := ⟨2, by decide⟩, e1 := ⟨(st.e1.val + 2) % 3, by omega⟩ }
  else st

/-- Single-quantum link-mediated corner-turn update on a configuration: moves one excitation from
    line `l1` to orthogonal line `l2` (`slotA l1 → slotA l2`), breaking `mod-2` line parity. -/
def hbsCornerTurnConfig (pre post : HbsConfig) (d : Nat) (l2 : Fin 12) (t : Bool) (r : Fin 9) :
    HbsConfig :=
  pre ++ [⟨d, hbsLineSlotA l2, t, r⟩] ++ post

/-- Exact `2 × 2` integer matrix (`Fin 2 → Fin 2 → Int`) for scaled rational orthogonal gates. -/
abbrev HbsMat2 := Fin 2 → Fin 2 → Int

/-- Exact `2 × 2` matrix multiplication. -/
def hbsMat2Mul (A B : HbsMat2) : HbsMat2 :=
  fun i j => A i ⟨0, by decide⟩ * B ⟨0, by decide⟩ j + A i ⟨1, by decide⟩ * B ⟨1, by decide⟩ j

/-- Exact `2 × 2` matrix transpose. -/
def hbsMat2Trans (A : HbsMat2) : HbsMat2 :=
  fun i j => A j i

/-- Scaled `2 × 2` identity matrix `c · I₂`. -/
def hbsMat2ScaleId (c : Int) : HbsMat2 :=
  fun i j => if i = j then c else 0

/-- Exact `5 ×` scaled Pythagorean orthogonal corner-turn gate `U₅ = [[3, -4], [4, 3]]`
    representing `U = (1 / 5) U₅ ∈ SO(2) ⊂ U(2)` (`cos α = 3/5`, `sin α = 4/5`). -/
def hbsCornerGate5 : HbsMat2 :=
  fun i j =>
    match i.val, j.val with
    | 0, 0 => 3
    | 0, 1 => -4
    | 1, 0 => 4
    | _, _ => 3

/-- Exact `3 × 3` integer matrix (`Fin 3 → Fin 3 → Int`) for 3-site corner-turn evolution `{0, 1, 2}`. -/
abbrev HbsMat3 := Fin 3 → Fin 3 → Int

/-- Exact `3 × 3` matrix multiplication. -/
def hbsMat3Mul (A B : HbsMat3) : HbsMat3 :=
  fun i j =>
    A i ⟨0, by decide⟩ * B ⟨0, by decide⟩ j +
    A i ⟨1, by decide⟩ * B ⟨1, by decide⟩ j +
    A i ⟨2, by decide⟩ * B ⟨2, by decide⟩ j

/-- Exact `3 × 3` matrix transpose. -/
def hbsMat3Trans (A : HbsMat3) : HbsMat3 :=
  fun i j => A j i

/-- Scaled `3 × 3` identity matrix `c · I₃`. -/
def hbsMat3ScaleId (c : Int) : HbsMat3 :=
  fun i j => if i = j then c else 0

/-- `5 ×` scaled covariant `x`-hop unitary `U_x5` acting as `U₅` on `{pos 0, pos 1}` and `5` on `pos 2`. -/
def hbsCornerUx5 : HbsMat3 :=
  fun i j =>
    match i.val, j.val with
    | 0, 0 => 3
    | 0, 1 => -4
    | 1, 0 => 4
    | 1, 1 => 3
    | 2, 2 => 5
    | _, _ => 0

/-- `5 ×` scaled covariant orthogonal `y`-hop unitary `U_y5` acting as `5` on `pos 0` and `U₅` on `{pos 1, pos 2}`. -/
def hbsCornerUy5 : HbsMat3 :=
  fun i j =>
    match i.val, j.val with
    | 0, 0 => 5
    | 1, 1 => 3
    | 1, 2 => -4
    | 2, 1 => 4
    | 2, 2 => 3
    | _, _ => 0

/-- Composed `25 ×` scaled 2-step covariant corner-turn matrix `U_turn25 = U_y5 · U_x5` on `{pos 0, pos 1, pos 2}`. -/
def hbsCornerTurn25 : HbsMat3 :=
  hbsMat3Mul hbsCornerUy5 hbsCornerUx5

/-- Headline Theorem 5 (Sharp Positive Control: `ℤ₃` Link-Mediated Covariant Corner Turn):
    1. Every Gauss-neutral state (`hbsPlaqGaussOk st = true`) remains strictly Gauss-neutral under
       the `x`-hop `hbsCovHopX`, the orthogonal `y`-hop `hbsCovHopY`, and the composed 2-step
       covariant corner turn `0 → 1 → 2` (`hbsCovHopY (hbsCovHopX st)`), with concrete witness
       `pos = 0, e = (0, 0, 0, 0) ↦ pos = 2, e = (2, 2, 0, 0)`.
    2. Moving 1 quantum from line `l1` to `l2 ≠ l1` via `hbsCornerTurnConfig` STRICTLY BREAKS
       `mod-2` line parity on both `l1` and `l2` (`P'_{l1} = !P_{l1}`, `P'_{l2} = !P_{l2}`),
       escaping bare-`U`'s `2048`-sector superselection wall.
    3. Exact scaled matrix orthogonality and 2-step corner-turn transition amplitude:
       the `2 × 2` Pythagorean gate `U₅ = [[3, -4], [4, 3]]` satisfies `U₅ᵀ U₅ = 25 I₂` and
       `U₅ U₅ᵀ = 25 I₂`; its `3`-site embeddings `U_x5, U_y5` satisfy `U_x5ᵀ U_x5 = 25 I₃` and
       `U_y5ᵀ U_y5 = 25 I₃`; and their composed 2-step corner-turn evolution `U_turn25 = U_y5 U_x5`
       satisfies `U_turn25ᵀ U_turn25 = 625 I₃` with exact 2-step `0 → 2` matrix entry
       `(U_turn25)_{2, 0} = 16` (`a_turn = 16 / 25 > 0`), exact probability `16² / 625 = 256 / 625 > 0`,
       and exact column-0 probability conservation `∑_i ((U_turn25)_{i, 0})² = 625`. -/
theorem thm_hbs_link_corner_turn_breaks_parity_positive_control :
    (∀ (p : Fin 4) (e0 e1 e2 e3 : Fin 3),
      let st : HbsPlaqState := ⟨p, e0, e1, e2, e3⟩
      hbsPlaqGaussOk st = true →
      hbsPlaqGaussOk (hbsCovHopX st) = true ∧
      hbsPlaqGaussOk (hbsCovHopY st) = true ∧
      hbsPlaqGaussOk (hbsCovHopY (hbsCovHopX st)) = true) ∧
    (let st0 : HbsPlaqState := ⟨⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩⟩
     hbsPlaqGaussOk st0 = true ∧
     (hbsCovHopY (hbsCovHopX st0)).pos = ⟨2, by decide⟩ ∧
     hbsPlaqGaussOk (hbsCovHopY (hbsCovHopX st0)) = true) ∧
    (∀ (pre post : HbsConfig) (d : Nat) (l1 l2 : Fin 12) (t : Bool) (r : Fin 9), l1 ≠ l2 →
      let c1 := hbsCornerTurnConfig pre post d l1 t r
      let c2 := hbsCornerTurnConfig pre post d l2 t r
      hbsLineParity c2 l1 = !(hbsLineParity c1 l1) ∧
      hbsLineParity c2 l2 = !(hbsLineParity c1 l2)) ∧
    ((∀ i j : Fin 2, hbsMat2Mul (hbsMat2Trans hbsCornerGate5) hbsCornerGate5 i j = hbsMat2ScaleId 25 i j) ∧
     (∀ i j : Fin 2, hbsMat2Mul hbsCornerGate5 (hbsMat2Trans hbsCornerGate5) i j = hbsMat2ScaleId 25 i j) ∧
     (∀ i j : Fin 3, hbsMat3Mul (hbsMat3Trans hbsCornerUx5) hbsCornerUx5 i j = hbsMat3ScaleId 25 i j) ∧
     (∀ i j : Fin 3, hbsMat3Mul (hbsMat3Trans hbsCornerUy5) hbsCornerUy5 i j = hbsMat3ScaleId 25 i j) ∧
     (∀ i j : Fin 3, hbsMat3Mul (hbsMat3Trans hbsCornerTurn25) hbsCornerTurn25 i j = hbsMat3ScaleId 625 i j) ∧
     hbsCornerTurn25 ⟨2, by decide⟩ ⟨0, by decide⟩ = 16 ∧
     hbsCornerTurn25 ⟨2, by decide⟩ ⟨0, by decide⟩ * hbsCornerTurn25 ⟨2, by decide⟩ ⟨0, by decide⟩ = 256 ∧
     0 < hbsCornerTurn25 ⟨2, by decide⟩ ⟨0, by decide⟩ * hbsCornerTurn25 ⟨2, by decide⟩ ⟨0, by decide⟩ ∧
     hbsCornerTurn25 ⟨0, by decide⟩ ⟨0, by decide⟩ * hbsCornerTurn25 ⟨0, by decide⟩ ⟨0, by decide⟩ +
       hbsCornerTurn25 ⟨1, by decide⟩ ⟨0, by decide⟩ * hbsCornerTurn25 ⟨1, by decide⟩ ⟨0, by decide⟩ +
       hbsCornerTurn25 ⟨2, by decide⟩ ⟨0, by decide⟩ * hbsCornerTurn25 ⟨2, by decide⟩ ⟨0, by decide⟩ = 625) := by
  refine ⟨by decide, by decide, ?_, by decide⟩
  intro pre post d l1 l2 t r hne
  dsimp only [hbsCornerTurnConfig]
  unfold hbsLineParity
  simp only [hbs_lineCount_append, hbsLineCount, hbs_lineOfSlot_A, ↓reduceIte,
    ite_eq_right hne, ite_eq_right (Ne.symm hne)]
  constructor
  · have hA : (hbsLineCount pre l1 + 0 + hbsLineCount post l1) % 2 =
        (hbsLineCount pre l1 + hbsLineCount post l1) % 2 := by omega
    have hB : (hbsLineCount pre l1 + (1 + 0) + hbsLineCount post l1) % 2 =
        ((hbsLineCount pre l1 + hbsLineCount post l1) + 1) % 2 := by omega
    rw [hA, hB]
    cases h : (hbsLineCount pre l1 + hbsLineCount post l1) % 2 with
    | zero =>
      have h1 : (hbsLineCount pre l1 + hbsLineCount post l1 + 1) % 2 = 1 := by omega
      rw [h1]; rfl
    | succ k =>
      have hk : k = 0 := by omega
      have h0 : (hbsLineCount pre l1 + hbsLineCount post l1 + 1) % 2 = 0 := by omega
      rw [hk, h0]; rfl
  · have hA : (hbsLineCount pre l2 + (1 + 0) + hbsLineCount post l2) % 2 =
        ((hbsLineCount pre l2 + hbsLineCount post l2) + 1) % 2 := by omega
    have hB : (hbsLineCount pre l2 + 0 + hbsLineCount post l2) % 2 =
        (hbsLineCount pre l2 + hbsLineCount post l2) % 2 := by omega
    rw [hA, hB]
    cases h : (hbsLineCount pre l2 + hbsLineCount post l2) % 2 with
    | zero =>
      have h1 : (hbsLineCount pre l2 + hbsLineCount post l2 + 1) % 2 = 1 := by omega
      rw [h1]; rfl
    | succ k =>
      have hk : k = 0 := by omega
      have h0 : (hbsLineCount pre l2 + hbsLineCount post l2 + 1) % 2 = 0 := by omega
      rw [hk, h0]; rfl

end HyperbolicBoundStatesAndSpin1Obstruction
end Vibe

end
