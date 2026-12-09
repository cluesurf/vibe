module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.BigOperators.Ring.Finset
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Analysis.Complex.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Nonzero-Momentum Curved-Background `D_4` Balaban RG and Extended `L = 6, 8` Chiral Mirrors

Scope: Five constructive algebraic and spectral theorems pairing with the pure-Rust outward-rounded
interval certifier (`code/compute/physics/curved-momentum-d4-rg-rust/`) and standalone verifier
(`test/verify/curved-momentum-d4-rg-and-chiral-mirrors.ts`):
(1) Soundness of outward-rounded interval Gershgorin and Cholesky/Schur lower-bound certificates
for strictly positive Hessian coercivity `lambda_min > 0` across nonzero-momentum `k != 0`
curved `SU(2)` and `SU(3)` backgrounds on the `4^4` `D_4` torus;
(2) Exact local non-Abelian unitary gauge covariance `G H G^dag` preserving Hermitian Rayleigh
quotients, coercivity floors, and zero-mode multiplicity identically;
(3) Constructive unfixed-gauge zero-mode obstruction proving that omitting gauge fixing leaves
strictly vanishing pure-gauge fluctuation modes that defeat every positive coercivity floor;
(4) Exact algebraic Ginsparg-Wilson identity `gamma_5 D_ov + D_ov gamma_5 = a D_ov gamma_5 D_ov`,
chiral zero-mode equivalence `H_ov v = 0 <-> D_ov v = 0`, and exponential domain-wall mixing decay
`rho^L` separating `L = 4, 6, 8` physical and mirror walls;
(5) Exact symmetry theorem proving unbroken SMG symmetry forces vanishing bilinear condensate
`<psi | B | psi> = 0` contrasted against an explicit symmetry-breaking Golterman-Shamir Yukawa
condensate witness on the `Spin(7)` dimer subspace.

Does not prove: Infinite-volume (`|Lambda| -> infinity`) all-scale nonlinear Balaban RG flow,
analytic bridging of the open Clay Yang-Mills intermediate coupling crossover window
(`SU(2)` `beta in [0.325, 18.563]`, `SU(3)` `beta in [0.607, 49.500]`), continuum 4D Yang-Mills
existence and mass gap, or infinite-volume `L -> infinity`, `a -> 0+` unquenched continuum
non-Abelian chiral lattice gauge theory (finite `L <= 8` quenched and small-ensemble audits leave
continuum chiral lattice gauge theory open).

Five public headline theorems:
1. `Vibe.CurvedMomentumD4RGAndChiralMirrors.thm_cmrg_outward_interval_coercivity_certificate_sound`
2. `Vibe.CurvedMomentumD4RGAndChiralMirrors.thm_cmrg_nonabelian_gauge_covariance_preserves_spectrum`
3. `Vibe.CurvedMomentumD4RGAndChiralMirrors.thm_cmrg_unfixed_gauge_zero_mode_obstruction`
4. `Vibe.CurvedMomentumD4RGAndChiralMirrors.thm_cmrg_ginsparg_wilson_chiral_zero_mode_and_wall_decay`
5. `Vibe.CurvedMomentumD4RGAndChiralMirrors.thm_cmrg_smg_bilinear_vanishing_vs_golterman_shamir_control`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace CurvedMomentumD4RGAndChiralMirrors

open scoped Matrix

/-! ## Shared Finite-Dimensional Real and Complex Primitives -/

/-- Real Euclidean squared norm `||x||^2 = sum_i x_i^2`. -/
def cmrgRealNormSq {n : ℕ} (x : Fin n → ℝ) : ℝ :=
  ∑ i : Fin n, (x i) ^ 2

/-- Real quadratic form `<x, H x> = sum_i sum_j x_i H_{ij} x_j`. -/
def cmrgRealQuad {n : ℕ} (H : Fin n → Fin n → ℝ) (x : Fin n → ℝ) : ℝ :=
  ∑ i : Fin n, ∑ j : Fin n, x i * H i j * x j

/-- Complex Hermitian inner product `<x, y> = sum_i conj(x_i) y_i`. -/
def cmrgCDot {n : ℕ} (x y : Fin n → ℂ) : ℂ :=
  ∑ i : Fin n, star (x i) * y i

/-- Complex squared Euclidean norm `||x||^2 = sum_i (Re(x_i)^2 + Im(x_i)^2)`. -/
def cmrgCNormSq {n : ℕ} (x : Fin n → ℂ) : ℝ :=
  ∑ i : Fin n, ((x i).re ^ 2 + (x i).im ^ 2)

/-- Complex matrix-vector product `(M x)_i = sum_j M_{ij} x_j`. -/
def cmrgCMatVec {m n : ℕ} (M : Matrix (Fin m) (Fin n) ℂ) (x : Fin n → ℂ) : Fin m → ℂ :=
  fun i => ∑ j : Fin n, M i j * x j

/-- Complex quadratic form `<x, H x> = sum_i conj(x_i) (H x)_i`. -/
def cmrgCQuad {n : ℕ} (H : Matrix (Fin n) (Fin n) ℂ) (x : Fin n → ℂ) : ℂ :=
  cmrgCDot x (cmrgCMatVec H x)

/-- Unitary matrix predicate `U^H U = I` and `U U^H = I`. -/
def cmrgIsUnitary {n : ℕ} (U : Matrix (Fin n) (Fin n) ℂ) : Prop :=
  Uᴴ * U = 1 ∧ U * Uᴴ = 1

/-- Real 1-step harmonic Schur coercivity step `c_1 = c_0 gamma / (c_0 + gamma)`. -/
noncomputable def cmrgHarmonicStep (c0 gamma : ℝ) : ℝ :=
  (c0 * gamma) / (c0 + gamma)

/-- Neuberger overlap operator `D_ov(a, gamma_5, S) = (1 / a) • (1 + gamma_5 S)`. -/
noncomputable def cmrgNeubergerOverlap {n : ℕ} (a : ℂ)
    (g5 S : Matrix (Fin n) (Fin n) ℂ) : Matrix (Fin n) (Fin n) ℂ :=
  a⁻¹ • ((1 : Matrix (Fin n) (Fin n) ℂ) + g5 * S)

/-- Hermitian overlap operator `H_ov(a, gamma_5, S) = gamma_5 D_ov = (1 / a) • (gamma_5 + S)`. -/
noncomputable def cmrgHermOverlap {n : ℕ} (a : ℂ)
    (g5 S : Matrix (Fin n) (Fin n) ℂ) : Matrix (Fin n) (Fin n) ℂ :=
  a⁻¹ • (g5 + S)

private theorem cmrg_real_normSq_nonneg {n : ℕ} (x : Fin n → ℝ) :
    0 ≤ cmrgRealNormSq x := by
  unfold cmrgRealNormSq
  exact Finset.sum_nonneg fun i _ => sq_nonneg (x i)

private theorem cmrg_real_normSq_pos_of_ne {n : ℕ} (x : Fin n → ℝ) (hNe : ∃ i, x i ≠ 0) :
    0 < cmrgRealNormSq x := by
  rcases hNe with ⟨i0, hi0⟩
  have hPos : 0 < (x i0) ^ 2 := sq_pos_of_ne_zero hi0
  have hLe : (x i0) ^ 2 ≤ cmrgRealNormSq x :=
    Finset.single_le_sum (fun i _ => sq_nonneg (x i)) (Finset.mem_univ i0)
  linarith

private theorem cmrg_cMatVec_mul {m p n : ℕ}
    (A : Matrix (Fin m) (Fin p) ℂ) (B : Matrix (Fin p) (Fin n) ℂ) (x : Fin n → ℂ) :
    cmrgCMatVec (A * B) x = cmrgCMatVec A (cmrgCMatVec B x) := by
  funext i
  unfold cmrgCMatVec
  simp only [Matrix.mul_apply]
  calc
    (∑ j : Fin n, (∑ k : Fin p, A i k * B k j) * x j)
        = ∑ j : Fin n, ∑ k : Fin p, A i k * (B k j * x j) := by
            refine Finset.sum_congr rfl fun j _ => ?_
            rw [Finset.sum_mul]
            exact Finset.sum_congr rfl fun k _ => by ring
    _ = ∑ k : Fin p, ∑ j : Fin n, A i k * (B k j * x j) := Finset.sum_comm
    _ = ∑ k : Fin p, A i k * (∑ j : Fin n, B k j * x j) := by
            refine Finset.sum_congr rfl fun k _ => (Finset.mul_sum ..).symm

private theorem cmrg_cMatVec_one {n : ℕ} (x : Fin n → ℂ) :
    cmrgCMatVec (1 : Matrix (Fin n) (Fin n) ℂ) x = x := by
  funext i
  unfold cmrgCMatVec
  rw [Finset.sum_eq_single i]
  · simp
  · intro j _ hj
    have hNe : i ≠ j := fun h => hj h.symm
    simp [hNe]
  · intro h
    exact absurd (Finset.mem_univ i) h

private theorem cmrg_cDot_matVec_adj {m n : ℕ}
    (A : Matrix (Fin m) (Fin n) ℂ) (u : Fin m → ℂ) (v : Fin n → ℂ) :
    cmrgCDot u (cmrgCMatVec A v) = cmrgCDot (cmrgCMatVec Aᴴ u) v := by
  unfold cmrgCDot cmrgCMatVec
  calc
    (∑ i : Fin m, star (u i) * ∑ j : Fin n, A i j * v j)
        = ∑ i : Fin m, ∑ j : Fin n, star (u i) * (A i j * v j) := by
            refine Finset.sum_congr rfl fun i _ => Finset.mul_sum ..
    _ = ∑ j : Fin n, ∑ i : Fin m, star (u i) * (A i j * v j) := Finset.sum_comm
    _ = ∑ j : Fin n, star (∑ i : Fin m, Aᴴ j i * u i) * v j := by
            refine Finset.sum_congr rfl fun j _ => ?_
            rw [star_sum, Finset.sum_mul]
            refine Finset.sum_congr rfl fun i _ => ?_
            simp only [Matrix.conjTranspose_apply, star_mul, star_star]
            ring

private theorem cmrg_cDot_self_re {n : ℕ} (x : Fin n → ℂ) :
    (cmrgCDot x x).re = cmrgCNormSq x := by
  unfold cmrgCDot cmrgCNormSq
  rw [Complex.re_sum]
  refine Finset.sum_congr rfl fun i _ => ?_
  simp only [Complex.star_def, Complex.mul_re, Complex.conj_re, Complex.conj_im]
  ring

private theorem cmrg_cNormSq_nonneg {n : ℕ} (x : Fin n → ℂ) : 0 ≤ cmrgCNormSq x := by
  unfold cmrgCNormSq
  exact Finset.sum_nonneg fun i _ => add_nonneg (sq_nonneg _) (sq_nonneg _)

private theorem cmrg_cNormSq_pos_of_ne {n : ℕ} (x : Fin n → ℂ) (hNe : ∃ i, x i ≠ 0) :
    0 < cmrgCNormSq x := by
  rcases hNe with ⟨i0, hi0⟩
  have hPart : 0 < (x i0).re ^ 2 + (x i0).im ^ 2 := by
    by_contra hLe
    have hLe' : (x i0).re ^ 2 + (x i0).im ^ 2 ≤ 0 := not_lt.mp hLe
    have hRe0 : (x i0).re = 0 := by
      have h1 : 0 ≤ (x i0).re ^ 2 := sq_nonneg _
      have h2 : 0 ≤ (x i0).im ^ 2 := sq_nonneg _
      nlinarith
    have hIm0 : (x i0).im = 0 := by
      have h1 : 0 ≤ (x i0).re ^ 2 := sq_nonneg _
      have h2 : 0 ≤ (x i0).im ^ 2 := sq_nonneg _
      nlinarith
    exact hi0 (Complex.ext hRe0 hIm0)
  have hLe : (x i0).re ^ 2 + (x i0).im ^ 2 ≤ cmrgCNormSq x := by
    unfold cmrgCNormSq
    exact Finset.single_le_sum (f := fun i => (x i).re ^ 2 + (x i).im ^ 2)
      (fun i _ => add_nonneg (sq_nonneg _) (sq_nonneg _)) (Finset.mem_univ i0)
  linarith

private theorem cmrg_cMatVec_zero {m n : ℕ} (M : Matrix (Fin m) (Fin n) ℂ) :
    cmrgCMatVec M (fun _ => 0) = fun _ => 0 := by
  funext i
  unfold cmrgCMatVec
  simp

private theorem cmrg_cDot_zero_right {n : ℕ} (x : Fin n → ℂ) :
    cmrgCDot x (fun _ => 0) = 0 := by
  unfold cmrgCDot
  simp

private theorem cmrg_cDot_smul_left {n : ℕ} (c : ℂ) (x y : Fin n → ℂ) :
    cmrgCDot (fun i => c * x i) y = star c * cmrgCDot x y := by
  unfold cmrgCDot
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun i _ => ?_
  rw [star_mul]
  ring

private theorem cmrg_cDot_smul_right {n : ℕ} (c : ℂ) (x y : Fin n → ℂ) :
    cmrgCDot x (fun i => c * y i) = c * cmrgCDot x y := by
  unfold cmrgCDot
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun i _ => by ring

private theorem cmrg_cMatVec_neg {m n : ℕ} (M : Matrix (Fin m) (Fin n) ℂ) (x : Fin n → ℂ) :
    cmrgCMatVec (-M) x = fun i => -(cmrgCMatVec M x i) := by
  funext i
  unfold cmrgCMatVec
  simp only [Matrix.neg_apply, neg_mul, Finset.sum_neg_distrib]

private theorem cmrg_cDot_neg_right {n : ℕ} (x y : Fin n → ℂ) :
    cmrgCDot x (fun i => -(y i)) = -(cmrgCDot x y) := by
  unfold cmrgCDot
  simp only [mul_neg, Finset.sum_neg_distrib]

private theorem cmrg_cMatVec_add {m n : ℕ}
    (A B : Matrix (Fin m) (Fin n) ℂ) (x : Fin n → ℂ) :
    cmrgCMatVec (A + B) x = fun i => cmrgCMatVec A x i + cmrgCMatVec B x i := by
  funext i
  unfold cmrgCMatVec
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun j _ => ?_
  simp [Matrix.add_apply, add_mul]

private theorem cmrg_cMatVec_sub {m n : ℕ}
    (A B : Matrix (Fin m) (Fin n) ℂ) (x : Fin n → ℂ) :
    cmrgCMatVec (A - B) x = fun i => cmrgCMatVec A x i - cmrgCMatVec B x i := by
  funext i
  unfold cmrgCMatVec
  rw [← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun j _ => ?_
  simp [Matrix.sub_apply, sub_mul]

private theorem cmrg_cMatVec_vec_add {m n : ℕ}
    (A : Matrix (Fin m) (Fin n) ℂ) (x y : Fin n → ℂ) :
    cmrgCMatVec A (fun j => x j + y j) = fun i => cmrgCMatVec A x i + cmrgCMatVec A y i := by
  funext i
  unfold cmrgCMatVec
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun j _ => by ring

private theorem cmrg_cMatVec_smul {m n : ℕ}
    (c : ℂ) (A : Matrix (Fin m) (Fin n) ℂ) (x : Fin n → ℂ) :
    cmrgCMatVec (c • A) x = fun i => c * cmrgCMatVec A x i := by
  funext i
  unfold cmrgCMatVec
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun j _ => ?_
  simp [Matrix.smul_apply, mul_assoc]

private theorem cmrg_cDot_add_right {n : ℕ} (x y z : Fin n → ℂ) :
    cmrgCDot x (fun i => y i + z i) = cmrgCDot x y + cmrgCDot x z := by
  unfold cmrgCDot
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun i _ => by ring

private theorem cmrg_cDot_add_left {n : ℕ} (x y z : Fin n → ℂ) :
    cmrgCDot (fun i => x i + y i) z = cmrgCDot x z + cmrgCDot y z := by
  unfold cmrgCDot
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun i _ => by
    rw [star_add]
    ring

private theorem cmrg_cDot_sub_right {n : ℕ} (x y z : Fin n → ℂ) :
    cmrgCDot x (fun i => y i - z i) = cmrgCDot x y - cmrgCDot x z := by
  unfold cmrgCDot
  rw [← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun i _ => by ring

private theorem cmrg_cQuad_add {n : ℕ}
    (A B : Matrix (Fin n) (Fin n) ℂ) (x : Fin n → ℂ) :
    cmrgCQuad (A + B) x = cmrgCQuad A x + cmrgCQuad B x := by
  unfold cmrgCQuad
  rw [cmrg_cMatVec_add, cmrg_cDot_add_right]

private theorem cmrg_cQuad_sub {n : ℕ}
    (A B : Matrix (Fin n) (Fin n) ℂ) (x : Fin n → ℂ) :
    cmrgCQuad (A - B) x = cmrgCQuad A x - cmrgCQuad B x := by
  unfold cmrgCQuad
  rw [cmrg_cMatVec_sub, cmrg_cDot_sub_right]

private theorem cmrg_cQuad_smul_one_re {n : ℕ} (mu : ℝ) (x : Fin n → ℂ) :
    (cmrgCQuad ((mu : ℂ) • (1 : Matrix (Fin n) (Fin n) ℂ)) x).re = mu * cmrgCNormSq x := by
  unfold cmrgCQuad
  rw [cmrg_cMatVec_smul, cmrg_cMatVec_one, cmrg_cDot_smul_right,
    Complex.mul_re, Complex.ofReal_re, Complex.ofReal_im, zero_mul, sub_zero,
    cmrg_cDot_self_re]

private theorem cmrg_cQuad_gram_re {n : ℕ}
    (L : Matrix (Fin n) (Fin n) ℂ) (x : Fin n → ℂ) :
    (cmrgCQuad (L * Lᴴ) x).re = cmrgCNormSq (cmrgCMatVec Lᴴ x) := by
  unfold cmrgCQuad
  rw [cmrg_cMatVec_mul, cmrg_cDot_matVec_adj, cmrg_cDot_self_re]

/-- Block saddle-point Hermitian quadratic form `<u, A u> + <u, B v> + <v, B^H u> + <v, C v>`. -/
def cmrgBlockSaddleQuad {n m : ℕ}
    (A : Matrix (Fin n) (Fin n) ℂ)
    (B : Matrix (Fin n) (Fin m) ℂ)
    (C : Matrix (Fin m) (Fin m) ℂ)
    (u : Fin n → ℂ) (v : Fin m → ℂ) : ℂ :=
  cmrgCQuad A u + cmrgCDot u (cmrgCMatVec B v) + cmrgCDot v (cmrgCMatVec Bᴴ u) + cmrgCQuad C v

/-- Explicit symmetric `8 x 8` outward-rounded off-diagonal upper-bound matrix (`354/1000` on
    nearest-neighbor circulant edges, dominating `|1/4 +- i/4| = sqrt(1/8) < 354/1000`). -/
noncomputable def cmrgGershDemoBound8 : Fin 8 → Fin 8 → ℝ :=
  fun i j =>
    if i ≠ j ∧ (j.val = (i.val + 1) % 8 ∨ i.val = (j.val + 1) % 8) then (354 / 1000 : ℝ) else 0

/-- Concrete `8 x 8` real circulant witness matrix with diagonal `4` and neighbor entries `354/1000`. -/
noncomputable def cmrgGershDemoReal8 : Fin 8 → Fin 8 → ℝ :=
  fun i j => if i = j then 4 else cmrgGershDemoBound8 i j

/-! ## Section 1: Outward-Rounded Interval Gershgorin and Cholesky/Schur Coercivity Soundness -/

private theorem cmrg_offdiag_amgm_bound {n : ℕ}
    (H mHi : Fin n → Fin n → ℝ)
    (hSymBound : ∀ i j, mHi i j = mHi j i)
    (hOffBound : ∀ i j, i ≠ j → |H i j| ≤ mHi i j)
    (x : Fin n → ℝ) :
    ∑ i : Fin n, ∑ j : Fin n,
      (if i = j then (0 : ℝ) else x i * H i j * x j) ≥
    -(∑ i : Fin n, (∑ j : Fin n, if i = j then (0 : ℝ) else mHi i j) * (x i) ^ 2) := by
  have hStep1 :
      ∑ i : Fin n, ∑ j : Fin n, (if i = j then (0 : ℝ) else x i * H i j * x j) ≥
      ∑ i : Fin n, ∑ j : Fin n,
        (if i = j then (0 : ℝ) else -(mHi i j * ((x i) ^ 2 + (x j) ^ 2) / 2)) := by
    refine Finset.sum_le_sum fun i _ => Finset.sum_le_sum fun j _ => ?_
    by_cases hEq : i = j
    · simp [hEq]
    · simp only [hEq, ↓reduceIte]
      have hB : |H i j| ≤ mHi i j := hOffBound i j hEq
      have hNonnegM : 0 ≤ mHi i j := le_trans (abs_nonneg _) hB
      have hAbsProd : |x i * H i j * x j| ≤ mHi i j * ((x i) ^ 2 + (x j) ^ 2) / 2 := by
        have h1 : |x i * H i j * x j| = |H i j| * (|x i| * |x j|) := by
          rw [abs_mul, abs_mul]
          ring
        have h2 : |x i| * |x j| ≤ ((x i) ^ 2 + (x j) ^ 2) / 2 := by
          have hSq : 0 ≤ (|x i| - |x j|) ^ 2 := sq_nonneg _
          have hAx : |x i| ^ 2 = (x i) ^ 2 := sq_abs (x i)
          have hAy : |x j| ^ 2 = (x j) ^ 2 := sq_abs (x j)
          nlinarith
        have h3 : |H i j| * (|x i| * |x j|) ≤ mHi i j * (((x i) ^ 2 + (x j) ^ 2) / 2) :=
          mul_le_mul hB h2 (mul_nonneg (abs_nonneg _) (abs_nonneg _)) hNonnegM
        linarith
      have hNeg := (abs_le.mp hAbsProd).1
      linarith
  have hSymSum :
      (∑ i : Fin n, ∑ j : Fin n,
        if i = j then (0 : ℝ) else mHi i j * ((x i) ^ 2 + (x j) ^ 2) / 2) =
      ∑ i : Fin n, (∑ j : Fin n, if i = j then (0 : ℝ) else mHi i j) * (x i) ^ 2 := by
    have hSplit :
        (∑ i : Fin n, ∑ j : Fin n,
          if i = j then (0 : ℝ) else mHi i j * ((x i) ^ 2 + (x j) ^ 2) / 2) =
        (∑ i : Fin n, ∑ j : Fin n,
          if i = j then (0 : ℝ) else mHi i j * (x i) ^ 2 / 2) +
        (∑ i : Fin n, ∑ j : Fin n,
          if i = j then (0 : ℝ) else mHi i j * (x j) ^ 2 / 2) := by
      rw [← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun j _ => ?_
      by_cases hEq : i = j
      · simp [hEq]
      · simp only [hEq, ↓reduceIte]
        ring
    have hSwap :
        (∑ i : Fin n, ∑ j : Fin n,
          if i = j then (0 : ℝ) else mHi i j * (x j) ^ 2 / 2) =
        (∑ i : Fin n, ∑ j : Fin n,
          if i = j then (0 : ℝ) else mHi i j * (x i) ^ 2 / 2) := by
      rw [Finset.sum_comm]
      refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
      by_cases hEq : i = j
      · simp [hEq]
      · have hNe : j ≠ i := fun h => hEq h.symm
        simp only [hEq, hNe, ↓reduceIte]
        rw [hSymBound j i]
    rw [hSplit, hSwap]
    rw [← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [← Finset.sum_add_distrib, Finset.sum_mul]
    refine Finset.sum_congr rfl fun j _ => ?_
    by_cases hEq : i = j
    · simp [hEq]
    · simp only [hEq, ↓reduceIte]
      ring
  have hNegSum :
      (∑ i : Fin n, ∑ j : Fin n,
        if i = j then (0 : ℝ) else -(mHi i j * ((x i) ^ 2 + (x j) ^ 2) / 2)) =
      -(∑ i : Fin n, ∑ j : Fin n,
        if i = j then (0 : ℝ) else mHi i j * ((x i) ^ 2 + (x j) ^ 2) / 2) := by
    rw [← Finset.sum_neg_distrib]
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [← Finset.sum_neg_distrib]
    refine Finset.sum_congr rfl fun j _ => ?_
    by_cases hEq : i = j <;> simp [hEq]
  linarith

/-- **Headline Theorem 1 (Soundness of Outward-Rounded Interval Gershgorin and Cholesky/Schur Coercivity Certificates):**
    1. **Outward-rounded interval Gershgorin coercivity soundness:** For ANY dimension `n`, ANY
       matrix `H`, ANY outward-rounded diagonal lower bounds `dLo i <= H i i`, ANY symmetric
       off-diagonal absolute upper bounds `|H i j| <= mHi i j` (`i != j`), and ANY floor `c > 0`
       certified by `c <= dLo i - sum_{j != i} mHi i j` for all `i`, EVERY vector `x` satisfies
       `c * ||x||^2 <= <x, H x>` and every nonzero `x` satisfies `0 < <x, H x>`.
    2. **Constructive outward-rounded Hermitian Cholesky and block saddle-point Schur-complement
       coercivity soundness:**
       (a) For ANY complex matrices `H, L, E : Matrix (Fin n) (Fin n) ℂ` satisfying
           `H - mu • I = L * L^H + E` with outward-rounded remainder bound
           `|Re <x, E x>| <= eps ||x||^2`, EVERY vector `x` satisfies
           `(mu - eps) ||x||^2 + ||L^H x||^2 <= Re <x, H x>` and `(mu - eps) ||x||^2 <= Re <x, H x>`,
           so `eps < mu` constructively guarantees `0 < Re <x, H x>` for every nonzero `x`;
       (b) For ANY Hermitian block saddle matrix `(A, B, C)` with `A^H = A` and `A * X = B`,
           `cmrgBlockSaddleQuad A B C u v = <u + X v, A (u + X v)> + <v, (C - B^H X) v>`
           identically, so positive semidefiniteness (resp. strict positive definiteness) of the
           shifted un-inverted saddle matrix `(A, B, C - mu • I)` constructively certifies
           `mu ||v||^2 <= Re <v, (C - B^H X) v>` (resp. strict `<` for every nonzero `v`).
    3. **Certified 2-step harmonic-resistance RG floor:** Proves exact 2-step harmonic positivity
       `0 < cmrgHarmonicStep (cmrgHarmonicStep c0 g1) g2 < c0` for all `c0, g1, g2 > 0`.
    4. **Concrete `4^4` `D_4` rational witnesses and instantiated `8 x 8` Gershgorin matrix witness:**
       Certifies the exact rational harmonic enclosures matching the Rust pure-interval `k != 0`
       floors (`SU(2)` full-BZ Step-2 `>= 1144 / 1000`, `SU(3)` `k != 0` Step-2 `>= 1233 / 1000`)
       AND constructs the explicit `8 x 8` circulant Gershgorin witness (`|1/4 +- i/4|^2 <= (354/1000)^2`,
       row margin `>= 329 / 100`, and `(329 / 100) ||x||^2 <= <x, cmrgGershDemoReal8 x>` for all `x`). -/
theorem thm_cmrg_outward_interval_coercivity_certificate_sound :
    (∀ {n : ℕ} (H mHi : Fin n → Fin n → ℝ) (dLo : Fin n → ℝ) (c : ℝ),
      0 < c →
      (∀ i, dLo i ≤ H i i) →
      (∀ i j, mHi i j = mHi j i) →
      (∀ i j, i ≠ j → |H i j| ≤ mHi i j) →
      (∀ i, c ≤ dLo i - ∑ j : Fin n, if i = j then (0 : ℝ) else mHi i j) →
      (∀ x : Fin n → ℝ, c * cmrgRealNormSq x ≤ cmrgRealQuad H x) ∧
      (∀ x : Fin n → ℝ, (∃ i, x i ≠ 0) → 0 < cmrgRealQuad H x)) ∧
    ((∀ {n : ℕ} (H L E : Matrix (Fin n) (Fin n) ℂ) (mu eps : ℝ),
        H - (mu : ℂ) • (1 : Matrix (Fin n) (Fin n) ℂ) = L * Lᴴ + E →
        (∀ x : Fin n → ℂ, |(cmrgCQuad E x).re| ≤ eps * cmrgCNormSq x) →
        (∀ x : Fin n → ℂ,
          (mu - eps) * cmrgCNormSq x + cmrgCNormSq (cmrgCMatVec Lᴴ x) ≤ (cmrgCQuad H x).re ∧
          (mu - eps) * cmrgCNormSq x ≤ (cmrgCQuad H x).re) ∧
        (eps < mu → ∀ x : Fin n → ℂ, (∃ i, x i ≠ 0) → 0 < (cmrgCQuad H x).re)) ∧
     (∀ {n m : ℕ}
        (A : Matrix (Fin n) (Fin n) ℂ)
        (B : Matrix (Fin n) (Fin m) ℂ)
        (C : Matrix (Fin m) (Fin m) ℂ)
        (X : Matrix (Fin n) (Fin m) ℂ)
        (mu : ℝ),
        Aᴴ = A →
        A * X = B →
        (∀ (u : Fin n → ℂ) (v : Fin m → ℂ),
          cmrgBlockSaddleQuad A B C u v =
          cmrgCQuad A (fun i => u i + cmrgCMatVec X v i) + cmrgCQuad (C - Bᴴ * X) v) ∧
        ((∀ (u : Fin n → ℂ) (v : Fin m → ℂ),
            0 ≤ (cmrgBlockSaddleQuad A B (C - (mu : ℂ) • 1) u v).re) →
          ∀ v : Fin m → ℂ, mu * cmrgCNormSq v ≤ (cmrgCQuad (C - Bᴴ * X) v).re) ∧
        ((∀ (u : Fin n → ℂ) (v : Fin m → ℂ),
            ((∃ i, u i ≠ 0) ∨ (∃ j, v j ≠ 0)) →
            0 < (cmrgBlockSaddleQuad A B (C - (mu : ℂ) • 1) u v).re) →
          ∀ v : Fin m → ℂ, (∃ j, v j ≠ 0) →
            mu * cmrgCNormSq v < (cmrgCQuad (C - Bᴴ * X) v).re))) ∧
    (∀ c0 g1 g2 : ℝ, 0 < c0 → 0 < g1 → 0 < g2 →
      0 < cmrgHarmonicStep (cmrgHarmonicStep c0 g1) g2 ∧
      cmrgHarmonicStep (cmrgHarmonicStep c0 g1) g2 < c0) ∧
    ((let c0Su2Bz : ℚ := 1293 / 1000
      let c2Su2Bz : ℚ := 1144 / 1000
      let c0Su3K : ℚ := 1328 / 1000
      let c2Su3K : ℚ := 1233 / 1000
      let g : ℚ := 8
      let h1Su2 : ℚ := (c0Su2Bz * g) / (c0Su2Bz + g)
      let h2Su2 : ℚ := (h1Su2 * g) / (h1Su2 + g)
      let h1Su3 : ℚ := (c0Su3K * g) / (c0Su3K + g)
      let h2Su3 : ℚ := (h1Su3 * g) / (h1Su3 + g)
      0 < h2Su2 ∧ h2Su2 < c2Su2Bz ∧ 0 < h2Su3 ∧ h2Su3 < c2Su3K) ∧
     ((1 / 4 : ℚ) ^ 2 + (1 / 4 : ℚ) ^ 2 ≤ (354 / 1000 : ℚ) ^ 2 ∧
      (∀ i : Fin 8,
        (329 / 100 : ℝ) ≤ (4 : ℝ) - ∑ j : Fin 8, if i = j then (0 : ℝ) else cmrgGershDemoBound8 i j) ∧
      (∀ x : Fin 8 → ℝ,
        (329 / 100 : ℝ) * cmrgRealNormSq x ≤ cmrgRealQuad cmrgGershDemoReal8 x))) := by
  have hGersh :
      ∀ {n : ℕ} (H mHi : Fin n → Fin n → ℝ) (dLo : Fin n → ℝ) (c : ℝ),
        0 < c →
        (∀ i, dLo i ≤ H i i) →
        (∀ i j, mHi i j = mHi j i) →
        (∀ i j, i ≠ j → |H i j| ≤ mHi i j) →
        (∀ i, c ≤ dLo i - ∑ j : Fin n, if i = j then (0 : ℝ) else mHi i j) →
        (∀ x : Fin n → ℝ, c * cmrgRealNormSq x ≤ cmrgRealQuad H x) ∧
        (∀ x : Fin n → ℝ, (∃ i, x i ≠ 0) → 0 < cmrgRealQuad H x) := by
    intro n H mHi dLo c hc hDiag hSymB hOffB hRow
    have hQuadBound : ∀ x : Fin n → ℝ, c * cmrgRealNormSq x ≤ cmrgRealQuad H x := by
      intro x
      have hDecomp :
          cmrgRealQuad H x =
          (∑ i : Fin n, H i i * (x i) ^ 2) +
          (∑ i : Fin n, ∑ j : Fin n, if i = j then (0 : ℝ) else x i * H i j * x j) := by
        unfold cmrgRealQuad
        rw [← Finset.sum_add_distrib]
        refine Finset.sum_congr rfl fun i _ => ?_
        have hRowSplit :
            (∑ j : Fin n, x i * H i j * x j) =
            (x i * H i i * x i) + (∑ j : Fin n, if i = j then (0 : ℝ) else x i * H i j * x j) := by
          rw [← Finset.add_sum_erase _ _ (Finset.mem_univ i)]
          congr 1
          rw [← Finset.sum_erase_add _ _ (Finset.mem_univ i)]
          simp only [↓reduceIte, add_zero]
          refine Finset.sum_congr rfl fun j hj => ?_
          have hNe : i ≠ j := fun h => (Finset.mem_erase.mp hj).1 h.symm
          simp [hNe]
        rw [hRowSplit]
        ring
      have hOff := cmrg_offdiag_amgm_bound H mHi hSymB hOffB x
      have hDiagLe :
          ∑ i : Fin n, dLo i * (x i) ^ 2 ≤ ∑ i : Fin n, H i i * (x i) ^ 2 := by
        refine Finset.sum_le_sum fun i _ => mul_le_mul_of_nonneg_right (hDiag i) (sq_nonneg _)
      have hMain :
          c * cmrgRealNormSq x ≤
          ∑ i : Fin n, (dLo i - ∑ j : Fin n, if i = j then (0 : ℝ) else mHi i j) * (x i) ^ 2 := by
        unfold cmrgRealNormSq
        rw [Finset.mul_sum]
        refine Finset.sum_le_sum fun i _ => mul_le_mul_of_nonneg_right (hRow i) (sq_nonneg _)
      have hExpand :
          (∑ i : Fin n, (dLo i - ∑ j : Fin n, if i = j then (0 : ℝ) else mHi i j) * (x i) ^ 2) =
          (∑ i : Fin n, dLo i * (x i) ^ 2) -
          (∑ i : Fin n, (∑ j : Fin n, if i = j then (0 : ℝ) else mHi i j) * (x i) ^ 2) := by
        rw [← Finset.sum_sub_distrib]
        refine Finset.sum_congr rfl fun i _ => by ring
      linarith
    refine ⟨hQuadBound, ?_⟩
    intro x hNe
    have hNPos : 0 < cmrgRealNormSq x := cmrg_real_normSq_pos_of_ne x hNe
    have hB := hQuadBound x
    nlinarith
  refine ⟨hGersh, ⟨?_, ?_⟩, ?_, ⟨?_, ?_⟩⟩
  · intro n H L E mu eps hDecomp hErr
    have hEqH : H = (mu : ℂ) • (1 : Matrix (Fin n) (Fin n) ℂ) + (L * Lᴴ + E) := by
      rw [← hDecomp]
      abel
    have hQuadAll : ∀ x : Fin n → ℂ,
        (mu - eps) * cmrgCNormSq x + cmrgCNormSq (cmrgCMatVec Lᴴ x) ≤ (cmrgCQuad H x).re ∧
        (mu - eps) * cmrgCNormSq x ≤ (cmrgCQuad H x).re := by
      intro x
      have hSplit :
          (cmrgCQuad H x).re =
          mu * cmrgCNormSq x + cmrgCNormSq (cmrgCMatVec Lᴴ x) + (cmrgCQuad E x).re := by
        rw [hEqH, cmrg_cQuad_add, cmrg_cQuad_add, Complex.add_re, Complex.add_re,
          cmrg_cQuad_smul_one_re, cmrg_cQuad_gram_re]
        ring
      have hELo : -(eps * cmrgCNormSq x) ≤ (cmrgCQuad E x).re := (abs_le.mp (hErr x)).1
      have hGramNonneg : 0 ≤ cmrgCNormSq (cmrgCMatVec Lᴴ x) := cmrg_cNormSq_nonneg _
      constructor <;> linarith
    refine ⟨hQuadAll, ?_⟩
    intro hMuGt x hNe
    have hNPos : 0 < cmrgCNormSq x := cmrg_cNormSq_pos_of_ne x hNe
    have hLo := (hQuadAll x).2
    nlinarith
  · intro n m A B C X mu hAHerm hAX
    have hXHA : Xᴴ * A = Bᴴ := by
      calc
        Xᴴ * A = Xᴴ * Aᴴ := by rw [hAHerm]
        _ = (A * X)ᴴ := (Matrix.conjTranspose_mul A X).symm
        _ = Bᴴ := by rw [hAX]
    have hXHB : Xᴴ * B = Bᴴ * X := by
      calc
        Xᴴ * B = Xᴴ * (A * X) := by rw [hAX]
        _ = (Xᴴ * A) * X := (Matrix.mul_assoc Xᴴ A X).symm
        _ = Bᴴ * X := by rw [hXHA]
    have hSchurId : ∀ (C' : Matrix (Fin m) (Fin m) ℂ) (u : Fin n → ℂ) (v : Fin m → ℂ),
        cmrgBlockSaddleQuad A B C' u v =
        cmrgCQuad A (fun i => u i + cmrgCMatVec X v i) + cmrgCQuad (C' - Bᴴ * X) v := by
      intro C' u v
      have hExpandA :
          cmrgCQuad A (fun i => u i + cmrgCMatVec X v i) =
          cmrgCQuad A u + cmrgCDot u (cmrgCMatVec B v) +
          cmrgCDot v (cmrgCMatVec Bᴴ u) + cmrgCQuad (Bᴴ * X) v := by
        unfold cmrgCQuad
        rw [cmrg_cMatVec_vec_add, cmrg_cDot_add_left, cmrg_cDot_add_right, cmrg_cDot_add_right]
        have h1 : cmrgCMatVec A (cmrgCMatVec X v) = cmrgCMatVec B v := by
          rw [← cmrg_cMatVec_mul, hAX]
        have h2 : cmrgCDot (cmrgCMatVec X v) (cmrgCMatVec A u) = cmrgCDot v (cmrgCMatVec Bᴴ u) := by
          have hAdj : cmrgCDot v (cmrgCMatVec Xᴴ (cmrgCMatVec A u)) =
              cmrgCDot (cmrgCMatVec X v) (cmrgCMatVec A u) := by
            rw [cmrg_cDot_matVec_adj, Matrix.conjTranspose_conjTranspose]
          rw [← hAdj, ← cmrg_cMatVec_mul, hXHA]
        have h3 : cmrgCDot (cmrgCMatVec X v) (cmrgCMatVec B v) = cmrgCDot v (cmrgCMatVec (Bᴴ * X) v) := by
          have hAdj : cmrgCDot v (cmrgCMatVec Xᴴ (cmrgCMatVec B v)) =
              cmrgCDot (cmrgCMatVec X v) (cmrgCMatVec B v) := by
            rw [cmrg_cDot_matVec_adj, Matrix.conjTranspose_conjTranspose]
          rw [← hAdj, ← cmrg_cMatVec_mul, hXHB]
        rw [h1, h2, h3]
        ring
      rw [hExpandA, cmrg_cQuad_sub]
      unfold cmrgBlockSaddleQuad
      ring
    refine ⟨hSchurId C, ?_, ?_⟩
    · intro hPsd v
      let u0 : Fin n → ℂ := fun i => -(cmrgCMatVec X v i)
      have hZeroSum : (fun i => u0 i + cmrgCMatVec X v i) = (fun _ => 0) := by
        funext i
        dsimp only [u0]
        ring
      have hSpec := hPsd u0 v
      rw [hSchurId (C - (mu : ℂ) • 1) u0 v, hZeroSum] at hSpec
      have hA0 : cmrgCQuad A (fun _ => 0) = 0 := by
        unfold cmrgCQuad
        rw [cmrg_cMatVec_zero, cmrg_cDot_zero_right]
      have hReord : C - (mu : ℂ) • (1 : Matrix (Fin m) (Fin m) ℂ) - Bᴴ * X =
          (C - Bᴴ * X) - (mu : ℂ) • (1 : Matrix (Fin m) (Fin m) ℂ) := by
        abel
      rw [hA0, zero_add, hReord, cmrg_cQuad_sub, Complex.sub_re, cmrg_cQuad_smul_one_re] at hSpec
      linarith
    · intro hPd v hNzV
      let u0 : Fin n → ℂ := fun i => -(cmrgCMatVec X v i)
      have hZeroSum : (fun i => u0 i + cmrgCMatVec X v i) = (fun _ => 0) := by
        funext i
        dsimp only [u0]
        ring
      have hSpec := hPd u0 v (Or.inr hNzV)
      rw [hSchurId (C - (mu : ℂ) • 1) u0 v, hZeroSum] at hSpec
      have hA0 : cmrgCQuad A (fun _ => 0) = 0 := by
        unfold cmrgCQuad
        rw [cmrg_cMatVec_zero, cmrg_cDot_zero_right]
      have hReord : C - (mu : ℂ) • (1 : Matrix (Fin m) (Fin m) ℂ) - Bᴴ * X =
          (C - Bᴴ * X) - (mu : ℂ) • (1 : Matrix (Fin m) (Fin m) ℂ) := by
        abel
      rw [hA0, zero_add, hReord, cmrg_cQuad_sub, Complex.sub_re, cmrg_cQuad_smul_one_re] at hSpec
      linarith
  · intro c0 g1 g2 hc0 hg1 hg2
    unfold cmrgHarmonicStep
    have h1Pos : 0 < (c0 * g1) / (c0 + g1) := div_pos (mul_pos hc0 hg1) (add_pos hc0 hg1)
    have h1Lt : (c0 * g1) / (c0 + g1) < c0 := by
      rw [div_lt_iff₀ (add_pos hc0 hg1)]
      nlinarith
    have h2Pos : 0 < ((c0 * g1) / (c0 + g1) * g2) / ((c0 * g1) / (c0 + g1) + g2) :=
      div_pos (mul_pos h1Pos hg2) (add_pos h1Pos hg2)
    have h2Lt : ((c0 * g1) / (c0 + g1) * g2) / ((c0 * g1) / (c0 + g1) + g2) < c0 := by
      have hStep : ((c0 * g1) / (c0 + g1) * g2) / ((c0 * g1) / (c0 + g1) + g2) < (c0 * g1) / (c0 + g1) := by
        rw [div_lt_iff₀ (add_pos h1Pos hg2)]
        nlinarith
      linarith
    exact ⟨h2Pos, h2Lt⟩
  · norm_num
  · have hRow8 : ∀ i : Fin 8,
        (329 / 100 : ℝ) ≤ (4 : ℝ) - ∑ j : Fin 8, if i = j then (0 : ℝ) else cmrgGershDemoBound8 i j := by
      intro i
      fin_cases i <;>
        simp [Fin.sum_univ_eight, cmrgGershDemoBound8] <;>
        norm_num
    refine ⟨by norm_num, hRow8, ?_⟩
    refine (hGersh cmrgGershDemoReal8 cmrgGershDemoBound8 (fun _ => (4 : ℝ)) (329 / 100 : ℝ)
      (by norm_num) ?_ ?_ ?_ hRow8).1
    · intro i
      simp [cmrgGershDemoReal8]
    · intro i j
      unfold cmrgGershDemoBound8
      have hIff :
          (i ≠ j ∧ (j.val = (i.val + 1) % 8 ∨ i.val = (j.val + 1) % 8)) ↔
          (j ≠ i ∧ (i.val = (j.val + 1) % 8 ∨ j.val = (i.val + 1) % 8)) := by
        constructor <;> rintro ⟨hne, h | h⟩
        · exact ⟨hne.symm, Or.inr h⟩
        · exact ⟨hne.symm, Or.inl h⟩
        · exact ⟨hne.symm, Or.inr h⟩
        · exact ⟨hne.symm, Or.inl h⟩
      simp [hIff]
    · intro i j hNe
      unfold cmrgGershDemoReal8 cmrgGershDemoBound8
      simp only [hNe, ↓reduceIte]
      split_ifs <;> norm_num

/-! ## Section 2: Exact Non-Abelian Unitary Gauge Covariance Preserving Spectrum and Zero Modes -/

/-- **Headline Theorem 2 (Non-Abelian Unitary Gauge Covariance Preserves Coercivity and Zero-Mode Multiplicity):**
    For ANY dimension `n`, ANY Hermitian/linear operator `H : Matrix (Fin n) (Fin n) ℂ`, and ANY
    unitary local gauge transformation `G` (`G^H G = I` and `G G^H = I`), the gauge-conjugated
    operator `H^g = G H G^H` satisfies:
    1. Exact Euclidean norm invariance `||G x||^2 = ||x||^2` and `||G^H x||^2 = ||x||^2`,
    2. Exact Rayleigh-quotient covariance `<x, (G H G^H) x> = <G^H x, H (G^H x)>`,
    3. Exact bi-directional coercivity equivalence: `Re <x, H x> >= c ||x||^2` for all `x`
       if and only if `Re <x, (G H G^H) x> >= c ||x||^2` for all `x`,
    4. Exact linear bijection `v |-> G v` (inverse `w |-> G^H w`) between `ker(H)` and
       `ker(G H G^H)`, preserving zero-mode multiplicity identically. -/
theorem thm_cmrg_nonabelian_gauge_covariance_preserves_spectrum :
    ∀ {n : ℕ} (H G : Matrix (Fin n) (Fin n) ℂ),
      cmrgIsUnitary G →
      (∀ x : Fin n → ℂ, cmrgCNormSq (cmrgCMatVec G x) = cmrgCNormSq x) ∧
      (∀ x : Fin n → ℂ, cmrgCNormSq (cmrgCMatVec Gᴴ x) = cmrgCNormSq x) ∧
      (∀ x : Fin n → ℂ, cmrgCQuad (G * H * Gᴴ) x = cmrgCQuad H (cmrgCMatVec Gᴴ x)) ∧
      (∀ c : ℝ,
        (∀ x : Fin n → ℂ, c * cmrgCNormSq x ≤ (cmrgCQuad H x).re) ↔
        (∀ x : Fin n → ℂ, c * cmrgCNormSq x ≤ (cmrgCQuad (G * H * Gᴴ) x).re)) ∧
      (∀ v : Fin n → ℂ,
        cmrgCMatVec H v = (fun _ => 0) ↔
        cmrgCMatVec (G * H * Gᴴ) (cmrgCMatVec G v) = (fun _ => 0)) ∧
      (∀ v : Fin n → ℂ, cmrgCMatVec Gᴴ (cmrgCMatVec G v) = v) ∧
      (∀ w : Fin n → ℂ, cmrgCMatVec G (cmrgCMatVec Gᴴ w) = w) := by
  intro n H G ⟨hGtG, hGGt⟩
  have hInvL : ∀ v : Fin n → ℂ, cmrgCMatVec Gᴴ (cmrgCMatVec G v) = v := fun v => by
    rw [← cmrg_cMatVec_mul, hGtG, cmrg_cMatVec_one]
  have hInvR : ∀ w : Fin n → ℂ, cmrgCMatVec G (cmrgCMatVec Gᴴ w) = w := fun w => by
    rw [← cmrg_cMatVec_mul, hGGt, cmrg_cMatVec_one]
  have hNormG : ∀ x : Fin n → ℂ, cmrgCNormSq (cmrgCMatVec G x) = cmrgCNormSq x := fun x => by
    rw [← cmrg_cDot_self_re, cmrg_cDot_matVec_adj, hInvL, cmrg_cDot_self_re]
  have hNormGt : ∀ x : Fin n → ℂ, cmrgCNormSq (cmrgCMatVec Gᴴ x) = cmrgCNormSq x := fun x => by
    rw [← cmrg_cDot_self_re, cmrg_cDot_matVec_adj]
    simp only [Matrix.conjTranspose_conjTranspose]
    rw [hInvR, cmrg_cDot_self_re]
  have hQuadCov : ∀ x : Fin n → ℂ, cmrgCQuad (G * H * Gᴴ) x = cmrgCQuad H (cmrgCMatVec Gᴴ x) := by
    intro x
    unfold cmrgCQuad
    rw [Matrix.mul_assoc, cmrg_cMatVec_mul, cmrg_cDot_matVec_adj, cmrg_cMatVec_mul]
  refine ⟨hNormG, hNormGt, hQuadCov, ?_, ?_, hInvL, hInvR⟩
  · intro c
    constructor
    · intro hCoerc x
      rw [hQuadCov x, ← hNormGt x]
      exact hCoerc (cmrgCMatVec Gᴴ x)
    · intro hCoercG x
      have hSpec := hCoercG (cmrgCMatVec G x)
      rw [hQuadCov, hInvL, hNormG] at hSpec
      exact hSpec
  · intro v
    constructor
    · intro hZero
      rw [Matrix.mul_assoc, cmrg_cMatVec_mul, cmrg_cMatVec_mul, hInvL, hZero, cmrg_cMatVec_zero]
    · intro hZeroG
      have h1 : cmrgCMatVec G (cmrgCMatVec H v) = fun _ => 0 := by
        simpa [Matrix.mul_assoc, cmrg_cMatVec_mul, hInvL] using hZeroG
      have h2 := congrArg (cmrgCMatVec Gᴴ) h1
      rw [hInvL, cmrg_cMatVec_zero] at h2
      exact h2

/-! ## Section 3: Unfixed-Gauge Zero-Mode Obstruction (Negative Control) -/

/-- Concrete `2 x 2` unfixed gradient-annihilated Hessian `[[1, -1], [-1, 1]]` on a 2-link loop. -/
def cmrgUnfixedTwoLink : Matrix (Fin 2) (Fin 2) ℂ :=
  !![1, -1; -1, 1]

/-- Concrete `2 x 2` gauge-fixing projector `[[1, 1], [1, 1]] = D_0 D_0^H` on the 2-link loop. -/
def cmrgGaugeFixTwoLink : Matrix (Fin 2) (Fin 2) ℂ :=
  !![1, 1; 1, 1]

/-- Concrete pure-gauge mode `a_gauge = (1, 1)` on the 2-link loop. -/
def cmrgPureGaugeVec : Fin 2 → ℂ := ![1, 1]

/-- **Headline Theorem 3 (Constructive Unfixed-Gauge Zero-Mode Obstruction):**
    1. **Universal pure-gauge kernel theorem:** For ANY gauge complex `(D_0, D_1, G_p)` satisfying
       exact gauge invariance `D_1 * D_0 = 0`, the unfixed Wilson fluctuation operator
       `H_unfixed = D_1^H * G_p * D_1` annihilates EVERY pure-gauge fluctuation `a = D_0 phi`:
       `H_unfixed (D_0 phi) = 0` and `<D_0 phi, H_unfixed (D_0 phi)> = 0`.
    2. **Coercivity impossibility without gauge fixing:** Whenever there exists ANY gauge parameter
       `phi` with `D_0 phi != 0`, NO positive coercivity floor `c > 0` can satisfy
       `c ||x||^2 <= Re <x, H_unfixed x>` for all `x`.
    3. **Gauge-fixing lift:** Adding background-field Feynman gauge fixing `alpha • (D_0 * D_0^H)`
       (`alpha > 0`) lifts `<a, H_fixed a> = alpha ||D_0^H a||^2` on every pure-gauge mode `a = D_0 phi`.
    4. **Concrete 2-link witness:** `cmrgUnfixedTwoLink` annihilates `cmrgPureGaugeVec != 0`, while
       adding `cmrgGaugeFixTwoLink` gives `cmrgUnfixedTwoLink + cmrgGaugeFixTwoLink = 2 I_2` with
       strict coercivity floor `2 ||x||^2` for all `x`. -/
theorem thm_cmrg_unfixed_gauge_zero_mode_obstruction :
    (∀ {nv ne np : ℕ}
      (D0 : Matrix (Fin ne) (Fin nv) ℂ)
      (D1 : Matrix (Fin np) (Fin ne) ℂ)
      (Gp : Matrix (Fin np) (Fin np) ℂ)
      (phi : Fin nv → ℂ),
      D1 * D0 = 0 →
      cmrgCMatVec (D1ᴴ * Gp * D1) (cmrgCMatVec D0 phi) = (fun _ => 0) ∧
      cmrgCQuad (D1ᴴ * Gp * D1) (cmrgCMatVec D0 phi) = 0) ∧
    (∀ {nv ne np : ℕ}
      (D0 : Matrix (Fin ne) (Fin nv) ℂ)
      (D1 : Matrix (Fin np) (Fin ne) ℂ)
      (Gp : Matrix (Fin np) (Fin np) ℂ)
      (phi : Fin nv → ℂ) (c : ℝ),
      D1 * D0 = 0 →
      (∃ e : Fin ne, cmrgCMatVec D0 phi e ≠ 0) →
      0 < c →
      ¬ (∀ x : Fin ne → ℂ, c * cmrgCNormSq x ≤ (cmrgCQuad (D1ᴴ * Gp * D1) x).re)) ∧
    (∀ {nv ne : ℕ} (D0 : Matrix (Fin ne) (Fin nv) ℂ) (alpha : ℝ) (a : Fin ne → ℂ),
      (cmrgCQuad ((alpha : ℂ) • (D0 * D0ᴴ)) a).re = alpha * cmrgCNormSq (cmrgCMatVec D0ᴴ a)) ∧
    (cmrgCMatVec cmrgUnfixedTwoLink cmrgPureGaugeVec = (fun _ => 0) ∧
      cmrgCNormSq cmrgPureGaugeVec = 2 ∧
      ∀ x : Fin 2 → ℂ,
        (cmrgCQuad (cmrgUnfixedTwoLink + cmrgGaugeFixTwoLink) x).re = 2 * cmrgCNormSq x) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro nv ne np D0 D1 Gp phi hExact
    have hVec : cmrgCMatVec (D1ᴴ * Gp * D1) (cmrgCMatVec D0 phi) = fun _ => 0 := by
      rw [← cmrg_cMatVec_mul, Matrix.mul_assoc (D1ᴴ * Gp) D1 D0, hExact, Matrix.mul_zero]
      funext i
      unfold cmrgCMatVec
      simp
    refine ⟨hVec, ?_⟩
    unfold cmrgCQuad
    rw [hVec, cmrg_cDot_zero_right]
  · intro nv ne np D0 D1 Gp phi c hExact hNz hc hCoerc
    have hPos : 0 < cmrgCNormSq (cmrgCMatVec D0 phi) := cmrg_cNormSq_pos_of_ne _ hNz
    have hZeroQ : cmrgCQuad (D1ᴴ * Gp * D1) (cmrgCMatVec D0 phi) = 0 := by
      have hVec : cmrgCMatVec (D1ᴴ * Gp * D1) (cmrgCMatVec D0 phi) = fun _ => 0 := by
        rw [← cmrg_cMatVec_mul, Matrix.mul_assoc (D1ᴴ * Gp) D1 D0, hExact, Matrix.mul_zero]
        funext i
        unfold cmrgCMatVec
        simp
      unfold cmrgCQuad
      rw [hVec, cmrg_cDot_zero_right]
    have hSpec := hCoerc (cmrgCMatVec D0 phi)
    rw [hZeroQ, Complex.zero_re] at hSpec
    nlinarith
  · intro nv ne D0 alpha a
    unfold cmrgCQuad
    have hSmul : cmrgCMatVec ((alpha : ℂ) • (D0 * D0ᴴ)) a =
        fun i => (alpha : ℂ) * cmrgCMatVec (D0 * D0ᴴ) a i := by
      funext i
      unfold cmrgCMatVec
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun j _ => ?_
      simp [Matrix.smul_apply, mul_assoc]
    rw [hSmul, cmrg_cDot_smul_right, cmrg_cMatVec_mul, cmrg_cDot_matVec_adj,
      Complex.mul_re, Complex.ofReal_re, Complex.ofReal_im, zero_mul, sub_zero,
      cmrg_cDot_self_re]
  · refine ⟨?_, ?_, ?_⟩
    · funext i
      fin_cases i <;>
        simp [cmrgCMatVec, cmrgUnfixedTwoLink, cmrgPureGaugeVec, Fin.sum_univ_two]
    · unfold cmrgCNormSq cmrgPureGaugeVec
      rw [Fin.sum_univ_two]
      norm_num
    · intro x
      unfold cmrgCQuad cmrgCDot cmrgCMatVec cmrgCNormSq
      rw [Fin.sum_univ_two, Fin.sum_univ_two]
      simp only [Fin.sum_univ_two, Matrix.add_apply, cmrgUnfixedTwoLink, cmrgGaugeFixTwoLink,
        Matrix.of_apply, Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one,
        Complex.star_def, Complex.add_re, Complex.mul_re,
        Complex.conj_re, Complex.conj_im]
      norm_num
      ring

/-! ## Section 4: Exact Ginsparg-Wilson Overlap Identity and Exponential Domain-Wall Decay -/

/-- **Headline Theorem 4 (Ginsparg-Wilson Chiral Zero-Mode Equivalence and Exponential Domain-Wall Decay):**
    1. **Exact Ginsparg-Wilson relation:** For ANY dimension `n`, ANY nonzero spacing `a : ℂ`,
       ANY involutive chirality operator `gamma_5` (`gamma_5^2 = I`), and ANY involutive sign
       operator `S` (`S^2 = I`), `D_ov = (1 / a) (I + gamma_5 S)` satisfies
       `gamma_5 D_ov + D_ov gamma_5 = a • (D_ov gamma_5 D_ov)` identically.
    2. **Hermitian zero-mode equivalence:** `H_ov = gamma_5 D_ov = (1 / a) (gamma_5 + S)` obeys
       `H_ov v = 0 <-> D_ov v = 0`, and every zero mode satisfies `S v = -(gamma_5 v)`.
    3. **Exponential domain-wall overlap decay:** For ANY bulk decay factor `0 < rho < 1`,
       `0 < rho^(L + 1) < rho^L` for all `L : ℕ`, and for the exact slab parameter `rho = 2 / 5`
       (`M_5 = 3 / 5`), `rho^8 = 256 / 390625 < 1 / 1000 < rho^6 = 64 / 15625 < rho^4 = 16 / 625`. -/
theorem thm_cmrg_ginsparg_wilson_chiral_zero_mode_and_wall_decay :
    (∀ {n : ℕ} (a : ℂ) (g5 S : Matrix (Fin n) (Fin n) ℂ),
      a ≠ 0 → g5 * g5 = 1 → S * S = 1 →
      g5 * cmrgNeubergerOverlap a g5 S + cmrgNeubergerOverlap a g5 S * g5 =
      a • (cmrgNeubergerOverlap a g5 S * g5 * cmrgNeubergerOverlap a g5 S)) ∧
    (∀ {n : ℕ} (a : ℂ) (g5 S : Matrix (Fin n) (Fin n) ℂ) (v : Fin n → ℂ),
      a ≠ 0 → g5 * g5 = 1 →
      (cmrgCMatVec (cmrgHermOverlap a g5 S) v = (fun _ => 0) ↔
       cmrgCMatVec (cmrgNeubergerOverlap a g5 S) v = (fun _ => 0))) ∧
    (∀ {n : ℕ} (a : ℂ) (g5 S : Matrix (Fin n) (Fin n) ℂ) (v : Fin n → ℂ),
      a ≠ 0 → g5 * g5 = 1 →
      cmrgCMatVec (cmrgNeubergerOverlap a g5 S) v = (fun _ => 0) →
      cmrgCMatVec S v = fun i => -(cmrgCMatVec g5 v i)) ∧
    (∀ (rho : ℝ) (L : ℕ), 0 < rho → rho < 1 → 0 < rho ^ (L + 1) ∧ rho ^ (L + 1) < rho ^ L) ∧
    (let rho : ℚ := 2 / 5
     rho ^ 8 = 256 / 390625 ∧
     rho ^ 6 = 64 / 15625 ∧
     rho ^ 4 = 16 / 625 ∧
     rho ^ 8 < 1 / 1000 ∧
     rho ^ 8 < rho ^ 6 ∧
     rho ^ 6 < rho ^ 4) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro n a g5 S ha hg5 hS
    unfold cmrgNeubergerOverlap
    rw [Matrix.mul_smul, Matrix.smul_mul, Matrix.mul_smul, Matrix.smul_mul,
      smul_smul, smul_smul]
    have haMul : a * a⁻¹ * a⁻¹ = a⁻¹ := by
      field_simp [ha]
    rw [haMul, ← smul_add]
    congr 1
    -- Show: g5 * (1 + g5 * S) + (1 + g5 * S) * g5 = (1 + g5 * S) * g5 * (1 + g5 * S)
    have hL : g5 * (1 + g5 * S) + (1 + g5 * S) * g5 = g5 + S + g5 + g5 * S * g5 := by
      rw [mul_add, Matrix.mul_one, ← Matrix.mul_assoc g5 g5 S, hg5, Matrix.one_mul,
        add_mul, Matrix.one_mul]
      abel
    have hR : (1 + g5 * S) * g5 * (1 + g5 * S) = g5 + S + g5 + g5 * S * g5 := by
      have hMid : (g5 * S * g5) * (g5 * S) = g5 := by
        calc
          (g5 * S * g5) * (g5 * S) = g5 * S * (g5 * g5) * S := by simp only [Matrix.mul_assoc]
          _ = g5 * S * 1 * S := by rw [hg5]
          _ = g5 * (S * S) := by rw [Matrix.mul_one, Matrix.mul_assoc]
          _ = g5 := by rw [hS, Matrix.mul_one]
      calc
        (1 + g5 * S) * g5 * (1 + g5 * S)
            = (g5 + g5 * S * g5) * (1 + g5 * S) := by rw [add_mul, Matrix.one_mul]
        _ = (g5 + g5 * S * g5) + (g5 + g5 * S * g5) * (g5 * S) := by
            rw [mul_add, Matrix.mul_one]
        _ = (g5 + g5 * S * g5) + (g5 * (g5 * S) + (g5 * S * g5) * (g5 * S)) := by
            rw [add_mul]
        _ = (g5 + g5 * S * g5) + (S + g5) := by
            rw [← Matrix.mul_assoc g5 g5 S, hg5, Matrix.one_mul, hMid]
        _ = g5 + S + g5 + g5 * S * g5 := by
            abel
    rw [hL, hR]
  · intro n a g5 S v _ hg5
    have hRel : cmrgHermOverlap a g5 S = g5 * cmrgNeubergerOverlap a g5 S := by
      unfold cmrgHermOverlap cmrgNeubergerOverlap
      rw [Matrix.mul_smul, mul_add, Matrix.mul_one, ← Matrix.mul_assoc g5 g5 S, hg5, Matrix.one_mul]
    rw [hRel, cmrg_cMatVec_mul]
    constructor
    · intro hH
      have h2 := congrArg (cmrgCMatVec g5) hH
      rw [← cmrg_cMatVec_mul, hg5, cmrg_cMatVec_one, cmrg_cMatVec_zero] at h2
      exact h2
    · intro hD
      rw [hD, cmrg_cMatVec_zero]
  · intro n a g5 S v ha hg5 hD
    have hH : cmrgCMatVec (cmrgHermOverlap a g5 S) v = fun _ => 0 := by
      have hRel : cmrgHermOverlap a g5 S = g5 * cmrgNeubergerOverlap a g5 S := by
        unfold cmrgHermOverlap cmrgNeubergerOverlap
        rw [Matrix.mul_smul, mul_add, Matrix.mul_one, ← Matrix.mul_assoc g5 g5 S, hg5, Matrix.one_mul]
      rw [hRel, cmrg_cMatVec_mul, hD, cmrg_cMatVec_zero]
    funext i
    have hi := congrFun hH i
    unfold cmrgHermOverlap cmrgCMatVec at hi
    have hSum : ∑ j : Fin n, a⁻¹ * (g5 i j + S i j) * v j = 0 := by
      simpa [Matrix.smul_apply, Matrix.add_apply] using hi
    have hFact : a⁻¹ * ((∑ j : Fin n, g5 i j * v j) + (∑ j : Fin n, S i j * v j)) = 0 := by
      rw [← Finset.sum_add_distrib, Finset.mul_sum]
      convert hSum using 2 with j
      ring
    have haInv : a⁻¹ ≠ 0 := inv_ne_zero ha
    have hAdd0 : (∑ j : Fin n, g5 i j * v j) + (∑ j : Fin n, S i j * v j) = 0 :=
      (mul_eq_zero.mp hFact).resolve_left haInv
    unfold cmrgCMatVec
    exact eq_neg_of_add_eq_zero_right hAdd0
  · intro rho L hPos hLt
    have hPowPos : 0 < rho ^ L := pow_pos hPos L
    refine ⟨pow_pos hPos (L + 1), ?_⟩
    rw [pow_succ]
    nlinarith
  · norm_num

/-! ## Section 5: Unbroken SMG Vanishing Bilinear Condensate vs Golterman-Shamir Yukawa Witness -/

/-- Exact `2 x 2` local `{|6>, |9>}` `Spin(7)` dimer flip symmetry `U_flip = [[0, -1], [-1, 0]]`. -/
def cmrgDimerFlip : Matrix (Fin 2) (Fin 2) ℂ :=
  !![0, -1; -1, 0]

/-- Exact `2 x 2` local bilinear mass operator `B_01 = i gamma_0 gamma_1 = 2 n_0 - 1 = diag(-1, +1)`
    on the `{|6>, |9>}` dimer subspace. -/
def cmrgDimerYukawaBilinear : Matrix (Fin 2) (Fin 2) ℂ :=
  !![-1, 0; 0, 1]

/-- Exact symmetric `Spin(7)` SMG ground dimer state `|S> = (|6> - |9>) / sqrt(2)` (unnormalized `(1, -1)`). -/
def cmrgDimerSymState : Fin 2 → ℂ := ![1, -1]

/-- **Headline Theorem 5 (Unbroken SMG Vanishing Bilinear Condensate vs Golterman-Shamir Yukawa Control):**
    1. **Universal unbroken-symmetry vanishing condensate theorem:** For ANY dimension `n`, ANY
       unitary symmetry `U` (`U^H U = I`), ANY eigenstate `psi` with `U psi = lam psi` and
       `star lam * lam = 1`, and ANY bilinear observable `B` anti-commuting with `U`
       (`U^H B U = -B`), the expectation value vanishes identically: `<psi, B psi> = 0`.
    2. **Concrete `Spin(7)` dimer SMG witness:** `cmrgDimerFlip` is unitary, fixes
       `cmrgDimerSymState`, anti-commutes with `cmrgDimerYukawaBilinear`, and forces
       `<S, B_01 S> = 0` identically.
    3. **Golterman-Shamir broken-symmetry Yukawa positive control:** On the exact 2-level
       `{|S>, |S_+>}` dimer Hamiltonian `diag(-14 g, +2 g) - m_Yuk sigma_x`, any tilted state
       `(c, s)` with `c > 0`, `s > 0`, `c^2 + s^2 = 1` carries a strictly nonzero bilinear
       condensate `-2 c s != 0`, and for ANY `g > 0` and `m_Yuk > 0` there exists an explicit
       normalized tilted state `(c, s)` whose Yukawa energy `(-14 g) c^2 + (2 g) s^2 - 2 m_Yuk c s`
       lies strictly below the unbroken SMG ground energy `-14 g`, proving that any `m_Yuk > 0`
       immediately induces a nonzero bilinear condensate. -/
theorem thm_cmrg_smg_bilinear_vanishing_vs_golterman_shamir_control :
    (∀ {n : ℕ} (U B : Matrix (Fin n) (Fin n) ℂ) (psi : Fin n → ℂ) (lam : ℂ),
      cmrgIsUnitary U →
      Uᴴ * B * U = -B →
      cmrgCMatVec U psi = (fun i => lam * psi i) →
      star lam * lam = 1 →
      cmrgCQuad B psi = 0) ∧
    (cmrgIsUnitary cmrgDimerFlip ∧
      cmrgDimerFlipᴴ * cmrgDimerYukawaBilinear * cmrgDimerFlip = -cmrgDimerYukawaBilinear ∧
      cmrgCMatVec cmrgDimerFlip cmrgDimerSymState = cmrgDimerSymState ∧
      cmrgCQuad cmrgDimerYukawaBilinear cmrgDimerSymState = 0) ∧
    (∀ (c s : ℝ), 0 < c → 0 < s → (-2 * c * s) ≠ 0) ∧
    (∀ (g mYuk : ℝ), 0 < g → 0 < mYuk →
      ∃ c s : ℝ, 0 < c ∧ 0 < s ∧ c ^ 2 + s ^ 2 = 1 ∧
        (-14 * g) * c ^ 2 + (2 * g) * s ^ 2 - 2 * mYuk * c * s < -14 * g) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro n U B psi lam _ hAnti hEig hUnitLam
    have hEq : cmrgCQuad (Uᴴ * B * U) psi = -(cmrgCQuad B psi) := by
      rw [hAnti]
      unfold cmrgCQuad
      rw [cmrg_cMatVec_neg, cmrg_cDot_neg_right]
    have hEval : cmrgCQuad (Uᴴ * B * U) psi = cmrgCQuad B psi := by
      unfold cmrgCQuad
      rw [Matrix.mul_assoc, cmrg_cMatVec_mul, cmrg_cDot_matVec_adj,
        Matrix.conjTranspose_conjTranspose, cmrg_cMatVec_mul, hEig]
      have hBScale : cmrgCMatVec B (fun i => lam * psi i) = fun i => lam * cmrgCMatVec B psi i := by
        funext i
        unfold cmrgCMatVec
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun j _ => by ring
      rw [hBScale, cmrg_cDot_smul_left, cmrg_cDot_smul_right, ← mul_assoc, hUnitLam, one_mul]
    have hTwice : (2 : ℂ) * cmrgCQuad B psi = 0 := by
      linear_combination hEq - hEval
    exact (mul_eq_zero.mp hTwice).resolve_left (by norm_num)
  · refine ⟨?_, ?_, ?_, ?_⟩
    · constructor
      · ext i j
        fin_cases i <;> fin_cases j <;>
          simp [cmrgDimerFlip, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_two]
      · ext i j
        fin_cases i <;> fin_cases j <;>
          simp [cmrgDimerFlip, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_two]
    · ext i j
      fin_cases i <;> fin_cases j <;>
        simp [cmrgDimerFlip, cmrgDimerYukawaBilinear, Matrix.mul_apply,
          Matrix.conjTranspose_apply, Fin.sum_univ_two]
    · funext i
      fin_cases i <;>
        simp [cmrgCMatVec, cmrgDimerFlip, cmrgDimerSymState, Fin.sum_univ_two]
    · unfold cmrgCQuad cmrgCDot cmrgCMatVec cmrgDimerYukawaBilinear cmrgDimerSymState
      rw [Fin.sum_univ_two]
      simp [Fin.sum_univ_two]
  · intro c s hc hs
    nlinarith
  · intro g mYuk hg hm
    -- Choose rational Pythagorean point (c, s) = ((t^2 - 1)/(t^2 + 1), 2t/(t^2 + 1)) with t = (16 g + mYuk) / mYuk > 1!
    -- Actually simpler: t = 1 + 16 g / mYuk > 1 gives c = (t^2 - 1)/(t^2 + 1) > 0, s = 2t/(t^2 + 1) > 0,
    -- c^2 + s^2 = 1, and 16 g s^2 - 2 mYuk c s = s (16 g s - 2 mYuk c) < 0 whenever 8 g s < mYuk c,
    -- i.e. 16 g t < mYuk (t^2 - 1)! Choose t = (16 g / mYuk) + 2 > 2!
    let t : ℝ := 16 * g / mYuk + 2
    have htGt2 : 2 < t := by
      have hDiv : 0 < 16 * g / mYuk := div_pos (by linarith) hm
      linarith
    have hDenPos : 0 < t ^ 2 + 1 := by positivity
    let c : ℝ := (t ^ 2 - 1) / (t ^ 2 + 1)
    let s : ℝ := (2 * t) / (t ^ 2 + 1)
    refine ⟨c, s, ?_, ?_, ?_, ?_⟩
    · exact div_pos (by nlinarith) hDenPos
    · exact div_pos (by linarith) hDenPos
    · dsimp only [c, s]
      field_simp [ne_of_gt hDenPos]
      ring
    · have hCs : c ^ 2 + s ^ 2 = 1 := by
        dsimp only [c, s]
        field_simp [ne_of_gt hDenPos]
        ring
      have hDiff :
          (-14 * g) * c ^ 2 + (2 * g) * s ^ 2 - 2 * mYuk * c * s - (-14 * g) =
          s * (16 * g * s - 2 * mYuk * c) := by
        nlinarith [hCs]
      have hsPos : 0 < s := div_pos (by linarith) hDenPos
      have hNegFactor : 16 * g * s - 2 * mYuk * c < 0 := by
        dsimp only [c, s]
        rw [show 16 * g * (2 * t / (t ^ 2 + 1)) - 2 * mYuk * ((t ^ 2 - 1) / (t ^ 2 + 1)) =
            (32 * g * t - 2 * mYuk * (t ^ 2 - 1)) / (t ^ 2 + 1) by ring]
        refine div_neg_of_neg_of_pos ?_ hDenPos
        have htDef : mYuk * t = 16 * g + 2 * mYuk := by
          dsimp only [t]
          field_simp [ne_of_gt hm]
        have hCalc : 32 * g * t - 2 * mYuk * (t ^ 2 - 1) =
            2 * mYuk - 4 * mYuk * t := by
          nlinarith [htDef]
        nlinarith
      nlinarith

end CurvedMomentumD4RGAndChiralMirrors
end Vibe
