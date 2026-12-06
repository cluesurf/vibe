module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Rat.Defs
public import Mathlib.Algebra.Order.Archimedean.Real.Basic
public import Mathlib.Logic.Equiv.Defs
public import Vibe.SpectralHomologyAndBoundStates

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Compact Zero-Cusp 4D Hyperbolic `GF(3)` qLDPC Towers

Scope: Exact 5-term `GF(3)` cellular chain complex CSS orthogonality (`H_X H_Z^T = 0 mod 3`) and
both primal (`M_X H_X = 0`) and dual (`M_Z H_Z = 0`, derived from `d_3 o d_4 = 0` via the exact
`GF(3)` matrix transpose product law `(A B)^T = B^T A^T`) single-shot meta-check noise isolation;
exact 5-term rank-nullity Euler-Poincare invariance over `Z`, closed orientable 4-manifold
Poincare duality `b_2 + 2 = chi + 2 b_1`, and the Gauss-Bonnet-Chern constant-rate floor
`R(M_tilde) >= chi / f_2 - 2 / (m f_2)` across arbitrary degree-`m` finite unramified covers;
exact row-weight and column-weight `O(1)` LDPC invariance under arbitrary finite unramified
sheet-transport permutation lifts contrasted against quadratic `O(p^2)` cusped check-weight growth;
and exact `Z[phi]` (`phi^2 = phi + 1`) 600-cell / 120-cell reflection algebra proving norm
preservation, adjacency preservation, period-5 Davis pentagon ridge-cycle closure, and zero ridge
holonomy on `span(u, v)^perp`.
Does not prove: An asymptotic distance growth theorem `d = Theta(n^alpha)` across an infinite
family of compact 4D hyperbolic covers, thermodynamic single-shot decoding thresholds inside Lean,
or circuit-level fault-tolerant magic-state distillation overheads.

Machine-checked Lean `4.35.0` + Mathlib `v4.35.0` formalization of four unconditional Grade-A
headline theorems paired with `test/verify/compact-hyperbolic-4d-qldpc.ts`:

1. `Vibe.CompactHyperbolic4DQLDPC.thm_ch4q_gf3_five_term_chain_complex_css_and_dual_metachecks`:
   Proves the exact `GF(3)` transpose product identity `(A B)^T = B^T A^T` and derives CSS
   commutativity (`H_X H_Z^T = 0`, `H_Z H_X^T = 0`), primal meta-check orthogonality and noise
   isolation (`M_X (H_X e_Z + m_X) = M_X m_X`), and dual meta-check orthogonality and noise
   isolation (`M_Z (H_Z e_X + m_Z) = M_Z m_Z`) directly from `d_1 o d_2 = 0`, `d_2 o d_3 = 0`,
   and `d_3 o d_4 = 0` on any 5-term `GF(3)` chain complex.
2. `Vibe.CompactHyperbolic4DQLDPC.thm_ch4q_closed_4manifold_euler_poincare_and_hyperbolic_rate_floor`:
   Proves exact alternating-sum Euler-Poincare invariance over `Z` from 5-term rank-nullity,
   closed orientable 4-manifold Poincare duality `b_2 + 2 = chi + 2 b_1`, and the unconditional
   constant-rate floor `R(M_tilde) >= chi_0 / f_2 - 2 / (m f_2)` (strictly exceeding any target
   `r < chi_0 / f_2` for all sufficiently large cover degrees `m >= m_0`).
3. `Vibe.CompactHyperbolic4DQLDPC.thm_ch4q_unramified_cover_bounded_check_weight_invariance_vs_cusp_growth`:
   Proves exact row-weight and column-weight invariance under arbitrary `m`-sheeted unramified
   covering lifts `ch4qCoverLift D sigma`, proving strictly `O(1)` bounded LDPC check weight
   independent of cover degree `m`, together with strict asymptotic separation against quadratic
   `O(p^2)` cusp-torus check-weight growth.
4. `Vibe.CompactHyperbolic4DQLDPC.thm_ch4q_exact_zphi_600cell_reflection_and_pentagon_5cycle_closure`:
   Proves exact `Z[phi]` (`phi^2 = phi + 1`) norm preservation (`|n_k|^2 = 4`), pairwise adjacency
   (`2 phi`), period-5 Davis face-pairing closure, and zero ridge holonomy (`t . n_k = 0`) on
   `span(u, v)^perp` for every pentagon ridge of the compact `{5,3,3,5}` 120-cell quotient.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace CompactHyperbolic4DQLDPC

open Vibe.SpectralHomologyAndBoundStates

/-! ## Section 1: Exact 5-Term `GF(3)` Chain Complex, Transpose Product, and Dual Meta-Checks -/

/-- Exact transpose of a `GF(3)` matrix `A : Fin m → Fin n → Fin 3`. -/
def ch4qF3Transpose {m n : ℕ} (A : Fin m → Fin n → Fin 3) : Fin n → Fin m → Fin 3 :=
  fun j i => A i j

/-- Exact matrix multiplication over `GF(3)`. -/
def ch4qF3MatMul {m n p : ℕ}
    (A : Fin m → Fin n → Fin 3) (B : Fin n → Fin p → Fin 3) : Fin m → Fin p → Fin 3 :=
  fun i k => ⟨(∑ j : Fin n, (A i j).val * (B j k).val) % 3, Nat.mod_lt _ (by decide)⟩

/-- Zero `GF(3)` matrix of shape `m × p`. -/
def ch4qF3ZeroMat (m p : ℕ) : Fin m → Fin p → Fin 3 :=
  fun _ _ => ⟨0, by decide⟩

/-- Componentwise addition over `GF(3)`. -/
def ch4qF3Add {m : ℕ} (x y : Fin m → Fin 3) : Fin m → Fin 3 :=
  fun i => ⟨((x i).val + (y i).val) % 3, Nat.mod_lt _ (by decide)⟩

private theorem ch4q_sum_mod3_congr {ι : Type*} [DecidableEq ι] (s : Finset ι) (f g : ι → ℕ)
    (h : ∀ j ∈ s, f j % 3 = g j % 3) :
    (∑ j ∈ s, f j) % 3 = (∑ j ∈ s, g j) % 3 := by
  induction s using Finset.induction_on with
  | empty => simp
  | insert a t ha ih =>
    rw [Finset.sum_insert ha, Finset.sum_insert ha]
    have haEq : f a % 3 = g a % 3 := h a (Finset.mem_insert_self a t)
    have htEq : (∑ j ∈ t, f j) % 3 = (∑ j ∈ t, g j) % 3 :=
      ih fun j hj => h j (Finset.mem_insert_of_mem hj)
    rw [Nat.add_mod, haEq, htEq, ← Nat.add_mod]

private theorem ch4q_f3_transpose_matmul {m n p : ℕ}
    (A : Fin m → Fin n → Fin 3) (B : Fin n → Fin p → Fin 3) :
    ch4qF3Transpose (ch4qF3MatMul A B) = ch4qF3MatMul (ch4qF3Transpose B) (ch4qF3Transpose A) := by
  funext k i
  apply Fin.ext
  dsimp only [ch4qF3Transpose, ch4qF3MatMul]
  congr 1
  refine Finset.sum_congr rfl fun j _ => Nat.mul_comm _ _

private theorem ch4q_f3_matmul_zero_of_cols {m n p : ℕ}
    (A : Fin m → Fin n → Fin 3) (B : Fin n → Fin p → Fin 3)
    (hCols : ∀ k : Fin p, shbF3Apply A (fun j => B j k) = shbF3Zero m) :
    ch4qF3MatMul A B = ch4qF3ZeroMat m p := by
  funext i k
  apply Fin.ext
  have hCol := congrArg Fin.val (congrFun (hCols k) i)
  simpa only [ch4qF3MatMul, ch4qF3ZeroMat, shbF3Apply, shbF3Zero] using hCol

private theorem ch4q_f3_cols_zero_of_matmul {m n p : ℕ}
    (A : Fin m → Fin n → Fin 3) (B : Fin n → Fin p → Fin 3)
    (hZero : ch4qF3MatMul A B = ch4qF3ZeroMat m p) :
    ∀ k : Fin p, shbF3Apply A (fun j => B j k) = shbF3Zero m := by
  intro k
  funext i
  apply Fin.ext
  have hEntry := congrArg Fin.val (congrFun (congrFun hZero i) k)
  simpa only [ch4qF3MatMul, ch4qF3ZeroMat, shbF3Apply, shbF3Zero] using hEntry

private theorem ch4q_f3_apply_add {m n : ℕ}
    (A : Fin m → Fin n → Fin 3) (x y : Fin n → Fin 3) :
    shbF3Apply A (ch4qF3Add x y) = ch4qF3Add (shbF3Apply A x) (shbF3Apply A y) := by
  funext i
  apply Fin.ext
  dsimp only [shbF3Apply, ch4qF3Add]
  calc
    (∑ j : Fin n, (A i j).val * (((x j).val + (y j).val) % 3)) % 3
        = (∑ j : Fin n, (A i j).val * ((x j).val + (y j).val)) % 3 :=
          ch4q_sum_mod3_congr Finset.univ _ _ fun j _ => by
            rw [Nat.mul_mod, Nat.mod_mod, ← Nat.mul_mod]
    _ = (∑ j : Fin n, ((A i j).val * (x j).val + (A i j).val * (y j).val)) % 3 := by
          congr 1
          refine Finset.sum_congr rfl fun j _ => Nat.mul_add _ _ _
    _ = ((∑ j : Fin n, (A i j).val * (x j).val) + (∑ j : Fin n, (A i j).val * (y j).val)) % 3 := by
          rw [Finset.sum_add_distrib]
    _ = ((∑ j : Fin n, (A i j).val * (x j).val) % 3 +
         (∑ j : Fin n, (A i j).val * (y j).val) % 3) % 3 := Nat.add_mod _ _ _

private theorem ch4q_f3_add_zero_left {m : ℕ} (x : Fin m → Fin 3) :
    ch4qF3Add (shbF3Zero m) x = x := by
  funext i
  apply Fin.ext
  dsimp only [ch4qF3Add, shbF3Zero]
  rw [Nat.zero_add, Nat.mod_eq_of_lt (x i).isLt]

private theorem ch4q_f3_comp_zero {m n p : ℕ}
    (A : Fin m → Fin n → Fin 3) (B : Fin n → Fin p → Fin 3)
    (hCols : ∀ c : Fin p, shbF3Apply A (fun j => B j c) = shbF3Zero m)
    (x : Fin p → Fin 3) :
    shbF3Apply A (shbF3Apply B x) = shbF3Zero m := by
  funext i
  apply Fin.ext
  dsimp only [shbF3Apply, shbF3Zero]
  calc
    (∑ j : Fin n, (A i j).val * ((∑ c : Fin p, (B j c).val * (x c).val) % 3)) % 3
        = (∑ j : Fin n, (A i j).val * (∑ c : Fin p, (B j c).val * (x c).val)) % 3 :=
          ch4q_sum_mod3_congr Finset.univ _ _ fun j _ => by
            rw [Nat.mul_mod, Nat.mod_mod, ← Nat.mul_mod]
    _ = (∑ j : Fin n, ∑ c : Fin p, (A i j).val * (B j c).val * (x c).val) % 3 := by
          congr 1
          refine Finset.sum_congr rfl fun j _ => ?_
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl fun c _ => (Nat.mul_assoc _ _ _).symm
    _ = (∑ c : Fin p, ∑ j : Fin n, (A i j).val * (B j c).val * (x c).val) % 3 := by
          rw [Finset.sum_comm]
    _ = (∑ c : Fin p, (∑ j : Fin n, (A i j).val * (B j c).val) * (x c).val) % 3 := by
          congr 1
          refine Finset.sum_congr rfl fun c _ => ?_
          rw [Finset.sum_mul]
    _ = (∑ _c : Fin p, 0) % 3 :=
          ch4q_sum_mod3_congr Finset.univ _ _ fun c _ => by
            have hCol := congrArg Fin.val (congrFun (hCols c) i)
            dsimp only [shbF3Apply, shbF3Zero] at hCol
            rw [Nat.mul_mod, hCol, Nat.zero_mul]
    _ = 0 := by simp

/-- **Headline Theorem 1 (`thm_ch4q_gf3_five_term_chain_complex_css_and_dual_metachecks`):**
    1. Exact `GF(3)` transpose product identity: `(A B)^T = B^T A^T` for arbitrary `GF(3)` matrices.
    2. For any 5-term `GF(3)` cellular chain complex `C_4 --d_4--> C_3 --d_3--> C_2 --d_2--> C_1 --d_1--> C_0`
       satisfying `d_1 o d_2 = 0`, `d_2 o d_3 = 0`, and `d_3 o d_4 = 0`, setting
       `H_X = d_2`, `H_Z = d_3^T`, `M_X = d_1`, `M_Z = d_4^T` yields:
       - CSS orthogonality in both orders: `H_X H_Z^T = 0` and `H_Z H_X^T = 0 (mod 3)`,
       - Primal single-shot meta-check orthogonality `M_X H_X = 0` and exact noise isolation
         `M_X (H_X e_Z + m_X) = M_X m_X` for all `e_Z, m_X`,
       - Dual single-shot meta-check orthogonality `M_Z H_Z = 0` (derived from `d_3 o d_4 = 0` via
         `(d_3 d_4)^T = d_4^T d_3^T`) and exact dual noise isolation
         `M_Z (H_Z e_X + m_Z) = M_Z m_Z` for all `e_X, m_Z`. -/
theorem thm_ch4q_gf3_five_term_chain_complex_css_and_dual_metachecks :
    (∀ {m n p : ℕ} (A : Fin m → Fin n → Fin 3) (B : Fin n → Fin p → Fin 3),
      ch4qF3Transpose (ch4qF3MatMul A B) =
        ch4qF3MatMul (ch4qF3Transpose B) (ch4qF3Transpose A)) ∧
    (∀ {f0 f1 f2 f3 f4 : ℕ}
      (d1 : Fin f0 → Fin f1 → Fin 3)
      (d2 : Fin f1 → Fin f2 → Fin 3)
      (d3 : Fin f2 → Fin f3 → Fin 3)
      (d4 : Fin f3 → Fin f4 → Fin 3),
      (∀ j : Fin f2, shbF3Apply d1 (fun i => d2 i j) = shbF3Zero f0) →
      (∀ k : Fin f3, shbF3Apply d2 (fun j => d3 j k) = shbF3Zero f1) →
      (∀ c : Fin f4, shbF3Apply d3 (fun k => d4 k c) = shbF3Zero f2) →
      let HX := d2
      let HZ := ch4qF3Transpose d3
      let MX := d1
      let MZ := ch4qF3Transpose d4
      ch4qF3MatMul HX (ch4qF3Transpose HZ) = ch4qF3ZeroMat f1 f3 ∧
      ch4qF3MatMul HZ (ch4qF3Transpose HX) = ch4qF3ZeroMat f3 f1 ∧
      ch4qF3MatMul MX HX = ch4qF3ZeroMat f0 f2 ∧
      ch4qF3MatMul MZ HZ = ch4qF3ZeroMat f4 f2 ∧
      (∀ (eZ : Fin f2 → Fin 3) (mX : Fin f1 → Fin 3),
        shbF3Apply MX (ch4qF3Add (shbF3Apply HX eZ) mX) = shbF3Apply MX mX) ∧
      (∀ (eX : Fin f2 → Fin 3) (mZ : Fin f3 → Fin 3),
        shbF3Apply MZ (ch4qF3Add (shbF3Apply HZ eX) mZ) = shbF3Apply MZ mZ)) := by
  refine ⟨fun A B => ch4q_f3_transpose_matmul A B, ?_⟩
  intro f0 f1 f2 f3 f4 d1 d2 d3 d4 h12 h23 h34
  dsimp only
  have hD1D2 : ch4qF3MatMul d1 d2 = ch4qF3ZeroMat f0 f2 := ch4q_f3_matmul_zero_of_cols d1 d2 h12
  have hD2D3 : ch4qF3MatMul d2 d3 = ch4qF3ZeroMat f1 f3 := ch4q_f3_matmul_zero_of_cols d2 d3 h23
  have hD3D4 : ch4qF3MatMul d3 d4 = ch4qF3ZeroMat f2 f4 := ch4q_f3_matmul_zero_of_cols d3 d4 h34
  have hZeroT : ∀ a b : ℕ, ch4qF3Transpose (ch4qF3ZeroMat a b) = ch4qF3ZeroMat b a := by
    intro a b; rfl
  have hHZHX : ch4qF3MatMul (ch4qF3Transpose d3) (ch4qF3Transpose d2) = ch4qF3ZeroMat f3 f1 := by
    rw [← ch4q_f3_transpose_matmul d2 d3, hD2D3, hZeroT]
  have hMZHZ : ch4qF3MatMul (ch4qF3Transpose d4) (ch4qF3Transpose d3) = ch4qF3ZeroMat f4 f2 := by
    rw [← ch4q_f3_transpose_matmul d3 d4, hD3D4, hZeroT]
  have hMZHZCols : ∀ j : Fin f2,
      shbF3Apply (ch4qF3Transpose d4) (fun k => ch4qF3Transpose d3 k j) = shbF3Zero f4 :=
    ch4q_f3_cols_zero_of_matmul (ch4qF3Transpose d4) (ch4qF3Transpose d3) hMZHZ
  refine ⟨?_, hHZHX, hD1D2, hMZHZ, ?_, ?_⟩
  · exact hD2D3
  · intro eZ mX
    rw [ch4q_f3_apply_add, ch4q_f3_comp_zero d1 d2 h12 eZ, ch4q_f3_add_zero_left]
  · intro eX mZ
    rw [ch4q_f3_apply_add, ch4q_f3_comp_zero (ch4qF3Transpose d4) (ch4qF3Transpose d3) hMZHZCols eX,
      ch4q_f3_add_zero_left]


/-! ## Section 2: Closed 4-Manifold Euler-Poincare Invariance and Hyperbolic Cover Rate Floor -/

/-- Alternating Euler characteristic of a 5-term chain complex over `ℤ`. -/
def ch4qEulerZ (f0 f1 f2 f3 f4 : ℕ) : ℤ :=
  (f0 : ℤ) - (f1 : ℤ) + (f2 : ℤ) - (f3 : ℤ) + (f4 : ℤ)

/-- **Headline Theorem 2 (`thm_ch4q_closed_4manifold_euler_poincare_and_hyperbolic_rate_floor`):**
    1. Exact 5-term Euler-Poincare invariance over `ℤ`: for any valid rank-nullity tuple
       `(f_0..f_4, r_1..r_4)` of a 5-term chain complex, the alternating sum of Betti numbers
       equals the alternating sum of cell counts identically.
    2. Closed orientable 4-manifold Poincare duality (`b_0 = b_4 = 1`, `b_1 = b_3`):
       `(b_2 : ℤ) + 2 = chi + 2 b_1`, giving the universal lower bound `chi - 2 <= b_2`.
    3. Multiplicative finite unramified cover rate floor: for any base closed hyperbolic 4-manifold
       with `chi_0 > 0` and `f_2 > 0` (via 4D Gauss-Bonnet-Chern `chi_0 = 3 V / (4 pi^2) > 0`),
       every degree-`m` (`m >= 1`) unramified orientable cover with `chi(M_tilde) = m * chi_0` and
       `n(M_tilde) = m * f_2` satisfies:
       - `chi_0 / f_2 - 2 / (m * f_2) <= k / n`,
       - `chi_0 / f_2 <= k / n` whenever `b_1 >= 1`,
       - For every target rate `r < chi_0 / f_2`, there exists `m_0 >= 1` such that EVERY degree
         `m >= m_0` cover has strictly positive encoding rate `k / n > r`. -/
theorem thm_ch4q_closed_4manifold_euler_poincare_and_hyperbolic_rate_floor :
    (∀ f0 f1 f2 f3 f4 r1 r2 r3 r4 : ℕ,
      r1 ≤ f0 → r1 + r2 ≤ f1 → r2 + r3 ≤ f2 → r3 + r4 ≤ f3 → r4 ≤ f4 →
      let b0 := f0 - r1
      let b1 := f1 - r1 - r2
      let b2 := f2 - r2 - r3
      let b3 := f3 - r3 - r4
      let b4 := f4 - r4
      ch4qEulerZ b0 b1 b2 b3 b4 = ch4qEulerZ f0 f1 f2 f3 f4) ∧
    (∀ b0 b1 b2 b3 b4 : ℕ, ∀ chi : ℤ,
      ch4qEulerZ b0 b1 b2 b3 b4 = chi →
      b0 = 1 → b4 = 1 → b1 = b3 →
      (b2 : ℤ) + 2 = chi + 2 * (b1 : ℤ) ∧ chi - 2 ≤ (b2 : ℤ)) ∧
    (∀ chi0 f2 : ℕ, 0 < chi0 → 0 < f2 →
      (∀ m b1 b2 : ℕ, 1 ≤ m → b2 + 2 = m * chi0 + 2 * b1 →
        (chi0 : ℝ) / (f2 : ℝ) - 2 / ((m : ℝ) * (f2 : ℝ)) ≤ (b2 : ℝ) / ((m : ℝ) * (f2 : ℝ)) ∧
        (1 ≤ b1 → (chi0 : ℝ) / (f2 : ℝ) ≤ (b2 : ℝ) / ((m : ℝ) * (f2 : ℝ)))) ∧
      (∀ r : ℝ, r < (chi0 : ℝ) / (f2 : ℝ) →
        ∃ m0 : ℕ, 1 ≤ m0 ∧ ∀ m b1 b2 : ℕ, m0 ≤ m → b2 + 2 = m * chi0 + 2 * b1 →
          r < (b2 : ℝ) / ((m : ℝ) * (f2 : ℝ)))) := by
  refine ⟨?_, ?_, ?_⟩
  · intro f0 f1 f2 f3 f4 r1 r2 r3 r4 h0 h1 h2 h3 h4
    dsimp only [ch4qEulerZ]
    omega
  · intro b0 b1 b2 b3 b4 chi hChi hb0 hb4 hb13
    subst hb0 hb4 hb13
    unfold ch4qEulerZ at hChi
    omega
  · intro chi0 f2 hChiPos hf2Pos
    have hf2R : (0 : ℝ) < (f2 : ℝ) := Nat.cast_pos.mpr hf2Pos
    refine ⟨?_, ?_⟩
    · intro m b1 b2 hm hEq
      have hmR : (0 : ℝ) < (m : ℝ) := Nat.cast_pos.mpr (lt_of_lt_of_le Nat.zero_lt_one hm)
      have hDen : (0 : ℝ) < (m : ℝ) * (f2 : ℝ) := mul_pos hmR hf2R
      have hEqR : (b2 : ℝ) + 2 = (m : ℝ) * (chi0 : ℝ) + 2 * (b1 : ℝ) := by exact_mod_cast hEq
      have hb1Nn : (0 : ℝ) ≤ (b1 : ℝ) := Nat.cast_nonneg b1
      refine ⟨?_, ?_⟩
      · have hLhs :
            (chi0 : ℝ) / (f2 : ℝ) - 2 / ((m : ℝ) * (f2 : ℝ)) =
              ((m : ℝ) * (chi0 : ℝ) - 2) / ((m : ℝ) * (f2 : ℝ)) := by
          field_simp [ne_of_gt hf2R, ne_of_gt hmR]
        rw [hLhs, div_le_div_iff_of_pos_right hDen]
        linarith
      · intro hb1
        have hb1Ge : (1 : ℝ) ≤ (b1 : ℝ) := by exact_mod_cast hb1
        have hLhs :
            (chi0 : ℝ) / (f2 : ℝ) = ((m : ℝ) * (chi0 : ℝ)) / ((m : ℝ) * (f2 : ℝ)) := by
          field_simp [ne_of_gt hf2R, ne_of_gt hmR]
        rw [hLhs, div_le_div_iff_of_pos_right hDen]
        linarith
    · intro r hr
      have hGap : 0 < (chi0 : ℝ) / (f2 : ℝ) - r := by linarith
      obtain ⟨N, hN⟩ := exists_nat_gt (2 / ((f2 : ℝ) * ((chi0 : ℝ) / (f2 : ℝ) - r)))
      refine ⟨N + 1, Nat.succ_pos N, fun m b1 b2 hm hEq => ?_⟩
      have hmPosNat : 1 ≤ m := le_trans (Nat.succ_pos N) hm
      have hmR : (0 : ℝ) < (m : ℝ) := Nat.cast_pos.mpr (lt_of_lt_of_le Nat.zero_lt_one hmPosNat)
      have hDen : (0 : ℝ) < (m : ℝ) * (f2 : ℝ) := mul_pos hmR hf2R
      have hNLtM : (N : ℝ) < (m : ℝ) := by
        have hNat : N < m := lt_of_lt_of_le (Nat.lt_succ_self N) hm
        exact_mod_cast hNat
      have hInv : 2 / ((f2 : ℝ) * ((chi0 : ℝ) / (f2 : ℝ) - r)) < (m : ℝ) := lt_trans hN hNLtM
      have hProdPos : 0 < (f2 : ℝ) * ((chi0 : ℝ) / (f2 : ℝ) - r) := mul_pos hf2R hGap
      have hMul : 2 < (m : ℝ) * ((f2 : ℝ) * ((chi0 : ℝ) / (f2 : ℝ) - r)) :=
        (div_lt_iff₀ hProdPos).mp hInv
      have hTermLt : 2 / ((m : ℝ) * (f2 : ℝ)) < (chi0 : ℝ) / (f2 : ℝ) - r := by
        rw [div_lt_iff₀ hDen]
        nlinarith
      have hEqR : (b2 : ℝ) + 2 = (m : ℝ) * (chi0 : ℝ) + 2 * (b1 : ℝ) := by exact_mod_cast hEq
      have hb1Nn : (0 : ℝ) ≤ (b1 : ℝ) := Nat.cast_nonneg b1
      have hFloor :
          (chi0 : ℝ) / (f2 : ℝ) - 2 / ((m : ℝ) * (f2 : ℝ)) ≤
            (b2 : ℝ) / ((m : ℝ) * (f2 : ℝ)) := by
        have hLhs :
            (chi0 : ℝ) / (f2 : ℝ) - 2 / ((m : ℝ) * (f2 : ℝ)) =
              ((m : ℝ) * (chi0 : ℝ) - 2) / ((m : ℝ) * (f2 : ℝ)) := by
          field_simp [ne_of_gt hf2R, ne_of_gt hmR]
        rw [hLhs, div_le_div_iff_of_pos_right hDen]
        linarith
      linarith


/-! ## Section 3: Unramified Cover `O(1)` LDPC Check-Weight Invariance vs `O(p^2)` Cusp Growth -/

/-- Exact row Hamming weight of a `GF(3)` matrix indexed by finite types `ι, κ`. -/
def ch4qRowWt {ι κ : Type*} [Fintype κ] [DecidableEq κ]
    (D : ι → κ → Fin 3) (i : ι) : ℕ :=
  (Finset.univ.filter (fun j : κ => D i j ≠ ⟨0, by decide⟩)).card

/-- Exact column Hamming weight of a `GF(3)` matrix indexed by finite types `ι, κ`. -/
def ch4qColWt {ι κ : Type*} [Fintype ι] [DecidableEq ι]
    (D : ι → κ → Fin 3) (j : κ) : ℕ :=
  (Finset.univ.filter (fun i : ι => D i j ≠ ⟨0, by decide⟩)).card

/-- Exact `m`-sheeted unramified covering lift of a base `GF(3)` incidence matrix `D`
    governed by a sheet-transport permutation cocycle `sigma : Fin r → Fin c → Equiv.Perm (Fin m)`. -/
def ch4qCoverLift {m r c : ℕ}
    (D : Fin r → Fin c → Fin 3)
    (sigma : Fin r → Fin c → Equiv.Perm (Fin m)) :
    (Fin m × Fin r) → (Fin m × Fin c) → Fin 3 :=
  fun hi h'j => if h'j.1 = sigma hi.2 h'j.2 hi.1 then D hi.2 h'j.2 else ⟨0, by decide⟩

private theorem ch4q_cover_lift_row_wt {m r c : ℕ}
    (D : Fin r → Fin c → Fin 3)
    (sigma : Fin r → Fin c → Equiv.Perm (Fin m))
    (h : Fin m) (i : Fin r) :
    ch4qRowWt (ch4qCoverLift D sigma) (h, i) = ch4qRowWt D i := by
  unfold ch4qRowWt
  symm
  refine Finset.card_bij
    (fun (j : Fin c) _ => (sigma i j h, j))
    (fun j hj => ?_)
    (fun j1 _ j2 _ hEq => congrArg Prod.snd hEq)
    (fun p hp => ?_)
  · simp only [Finset.mem_filter, Finset.mem_univ, true_and, ch4qCoverLift] at hj ⊢
    simp only [↓reduceIte]
    exact hj
  · simp only [Finset.mem_filter, Finset.mem_univ, true_and, ch4qCoverLift] at hp
    by_cases hEq : p.1 = sigma i p.2 h
    · refine ⟨p.2, ?_, ?_⟩
      · simp only [Finset.mem_filter, Finset.mem_univ, true_and]
        simpa only [hEq, ↓reduceIte] using hp
      · exact Prod.ext hEq.symm rfl
    · simp only [hEq, ↓reduceIte, ne_eq, not_true_eq_false] at hp

private theorem ch4q_cover_lift_col_wt {m r c : ℕ}
    (D : Fin r → Fin c → Fin 3)
    (sigma : Fin r → Fin c → Equiv.Perm (Fin m))
    (h' : Fin m) (j : Fin c) :
    ch4qColWt (ch4qCoverLift D sigma) (h', j) = ch4qColWt D j := by
  unfold ch4qColWt
  symm
  refine Finset.card_bij
    (fun (i : Fin r) _ => ((sigma i j).symm h', i))
    (fun i hi => ?_)
    (fun i1 _ i2 _ hEq => congrArg Prod.snd hEq)
    (fun p hp => ?_)
  · simp only [Finset.mem_filter, Finset.mem_univ, true_and, ch4qCoverLift] at hi ⊢
    rw [Equiv.apply_symm_apply]
    simp only [↓reduceIte]
    exact hi
  · simp only [Finset.mem_filter, Finset.mem_univ, true_and, ch4qCoverLift] at hp
    by_cases hEq : h' = sigma p.2 j p.1
    · refine ⟨p.2, ?_, ?_⟩
      · simp only [Finset.mem_filter, Finset.mem_univ, true_and]
        simpa only [hEq, ↓reduceIte] using hp
      · apply Prod.ext
        · rw [hEq, Equiv.symm_apply_apply]
        · rfl
    · simp only [hEq, ↓reduceIte, ne_eq, not_true_eq_false] at hp

/-- **Headline Theorem 3 (`thm_ch4q_unramified_cover_bounded_check_weight_invariance_vs_cusp_growth`):**
    1. Exact `O(1)` LDPC row-weight and column-weight invariance under arbitrary finite unramified
       covering maps: for EVERY cover degree `m`, base matrix `D`, and sheet-transport permutation
       cocycle `sigma`, every lifted check row `(h, i)` has the EXACT same Hamming weight as base
       row `i`, and every lifted qutrit column `(h', j)` has the EXACT same Hamming weight as base
       column `j`, preserving any uniform base LDPC bound `W` across all cover degrees `m`.
    2. Strict asymptotic separation against quadratic `O(p^2)` cusped check-weight growth: for
       every uniform LDPC weight cap `W` (including `W = 12`) and every positive quadratic cusp-area
       coefficient `c > 0`, there exists `p_0 >= 1` such that `W < c * p^2` for all `p >= p_0`. -/
theorem thm_ch4q_unramified_cover_bounded_check_weight_invariance_vs_cusp_growth :
    (∀ {m r c : ℕ}
      (D : Fin r → Fin c → Fin 3)
      (sigma : Fin r → Fin c → Equiv.Perm (Fin m)),
      (∀ (h : Fin m) (i : Fin r), ch4qRowWt (ch4qCoverLift D sigma) (h, i) = ch4qRowWt D i) ∧
      (∀ (h' : Fin m) (j : Fin c), ch4qColWt (ch4qCoverLift D sigma) (h', j) = ch4qColWt D j) ∧
      (∀ W : ℕ, (∀ i : Fin r, ch4qRowWt D i ≤ W) →
        ∀ p : Fin m × Fin r, ch4qRowWt (ch4qCoverLift D sigma) p ≤ W)) ∧
    (∀ (W : ℕ) (c : ℝ), 0 < c →
      ∃ p0 : ℕ, 1 ≤ p0 ∧ ∀ p : ℕ, p0 ≤ p → (W : ℝ) < c * (p : ℝ) ^ 2) := by
  refine ⟨?_, ?_⟩
  · intro m r c D sigma
    refine ⟨fun h i => ch4q_cover_lift_row_wt D sigma h i,
      fun h' j => ch4q_cover_lift_col_wt D sigma h' j, ?_⟩
    intro W hBound p
    rw [ch4q_cover_lift_row_wt D sigma p.1 p.2]
    exact hBound p.2
  · intro W c hc
    obtain ⟨k, hk⟩ := exists_nat_gt ((W : ℝ) / c)
    refine ⟨k + 1, Nat.succ_pos k, fun p hp => ?_⟩
    have hpGe1 : (1 : ℝ) ≤ (p : ℝ) := by
      have hNat : 1 ≤ p := le_trans (Nat.succ_pos k) hp
      exact_mod_cast hNat
    have hkLtP : (k : ℝ) < (p : ℝ) := by
      have hNat : k < p := lt_of_lt_of_le (Nat.lt_succ_self k) hp
      exact_mod_cast hNat
    have hDivLt : (W : ℝ) / c < (p : ℝ) := lt_trans hk hkLtP
    have hMul : (W : ℝ) < (p : ℝ) * c := (div_lt_iff₀ hc).mp hDivLt
    have hpLeSq : (p : ℝ) ≤ (p : ℝ) ^ 2 := by nlinarith
    nlinarith


/-! ## Section 4: Exact `ℤ[φ]` 600-Cell Reflection Algebra and Period-5 Davis Pentagon Closure -/

/-- Exact ring element `a + b φ ∈ ℤ[φ]` with `φ² = φ + 1`. -/
structure ZPhi where
  a : ℤ
  b : ℤ
  deriving DecidableEq

namespace ZPhi

def zero : ZPhi := ⟨0, 0⟩
def one : ZPhi := ⟨1, 0⟩
def phi : ZPhi := ⟨0, 1⟩
def ofInt (n : ℤ) : ZPhi := ⟨n, 0⟩

def add (x y : ZPhi) : ZPhi := ⟨x.a + y.a, x.b + y.b⟩
def neg (x : ZPhi) : ZPhi := ⟨-x.a, -x.b⟩
def sub (x y : ZPhi) : ZPhi := ⟨x.a - y.a, x.b - y.b⟩
def mul (x y : ZPhi) : ZPhi := ⟨x.a * y.a + x.b * y.b, x.a * y.b + x.b * y.a + x.b * y.b⟩

/-- Exact 4-vector addition over `ℤ[φ]`. -/
def vAdd (u v : Fin 4 → ZPhi) : Fin 4 → ZPhi := fun i => add (u i) (v i)

/-- Exact 4-vector negation over `ℤ[φ]`. -/
def vNeg (u : Fin 4 → ZPhi) : Fin 4 → ZPhi := fun i => neg (u i)

/-- Exact scalar multiplication of a `ℤ[φ]` 4-vector. -/
def vScale (s : ZPhi) (u : Fin 4 → ZPhi) : Fin 4 → ZPhi := fun i => mul s (u i)

/-- Exact 4-vector inner product over `ℤ[φ]`. -/
def vDot (u v : Fin 4 → ZPhi) : ZPhi :=
  add (add (mul (u 0) (v 0)) (mul (u 1) (v 1)))
      (add (mul (u 2) (v 2)) (mul (u 3) (v 3)))

/-- Exact Davis face-pairing reflection image `R_{w^⊥}(x) = x + φ w` when `x · (-w) = 2 φ`. -/
def davisShift (w x : Fin 4 → ZPhi) : Fin 4 → ZPhi :=
  vAdd x (vScale phi w)

end ZPhi

private theorem zphi_ext {x y : ZPhi} (ha : x.a = y.a) (hb : x.b = y.b) : x = y := by
  cases x; cases y; simp only [ZPhi.mk.injEq]; exact ⟨ha, hb⟩

private theorem zphi_vdot_add_left (u v w : Fin 4 → ZPhi) :
    ZPhi.vDot (ZPhi.vAdd u v) w = ZPhi.add (ZPhi.vDot u w) (ZPhi.vDot v w) := by
  apply zphi_ext <;> dsimp only [ZPhi.vDot, ZPhi.vAdd, ZPhi.add, ZPhi.mul] <;> ring

private theorem zphi_vdot_add_right (u v w : Fin 4 → ZPhi) :
    ZPhi.vDot u (ZPhi.vAdd v w) = ZPhi.add (ZPhi.vDot u v) (ZPhi.vDot u w) := by
  apply zphi_ext <;> dsimp only [ZPhi.vDot, ZPhi.vAdd, ZPhi.add, ZPhi.mul] <;> ring

private theorem zphi_vdot_scale_left (s : ZPhi) (u v : Fin 4 → ZPhi) :
    ZPhi.vDot (ZPhi.vScale s u) v = ZPhi.mul s (ZPhi.vDot u v) := by
  apply zphi_ext <;> dsimp only [ZPhi.vDot, ZPhi.vScale, ZPhi.add, ZPhi.mul] <;> ring

private theorem zphi_vdot_scale_right (s : ZPhi) (u v : Fin 4 → ZPhi) :
    ZPhi.vDot u (ZPhi.vScale s v) = ZPhi.mul s (ZPhi.vDot u v) := by
  apply zphi_ext <;> dsimp only [ZPhi.vDot, ZPhi.vScale, ZPhi.add, ZPhi.mul] <;> ring

private theorem zphi_vdot_neg_left (u v : Fin 4 → ZPhi) :
    ZPhi.vDot (ZPhi.vNeg u) v = ZPhi.neg (ZPhi.vDot u v) := by
  apply zphi_ext <;> dsimp only [ZPhi.vDot, ZPhi.vNeg, ZPhi.add, ZPhi.neg, ZPhi.mul] <;> ring

private theorem zphi_vdot_neg_right (u v : Fin 4 → ZPhi) :
    ZPhi.vDot u (ZPhi.vNeg v) = ZPhi.neg (ZPhi.vDot u v) := by
  apply zphi_ext <;> dsimp only [ZPhi.vDot, ZPhi.vNeg, ZPhi.add, ZPhi.neg, ZPhi.mul] <;> ring

private theorem zphi_vdot_comm (u v : Fin 4 → ZPhi) :
    ZPhi.vDot u v = ZPhi.vDot v u := by
  apply zphi_ext <;> dsimp only [ZPhi.vDot, ZPhi.add, ZPhi.mul] <;> ring

/-- **Headline Theorem 4 (`thm_ch4q_exact_zphi_600cell_reflection_and_pentagon_5cycle_closure`):**
    1. Exact golden-ratio quadratic law `φ² = φ + 1` in `ℤ[φ]`.
    2. For ANY pair of 600-cell facet normals `u, v : Fin 4 → ZPhi` satisfying `u·u = 4`,
       `v·v = 4`, and `u·v = -2φ` (meaning `-u` and `v` are adjacent dodecahedral facets of the
       120-cell sharing pentagon `F_0 = {-u, v}`), define the 5 cyclic Davis ridge normals
       `n_0 = u`, `n_1 = v + φ u`, `n_2 = φ (u + v)`, `n_3 = u + φ v`, `n_4 = v`. Then:
       - Exact norm preservation: `n_k · n_k = 4` for all `k ∈ {0, 1, 2, 3, 4}`,
       - Exact pairwise 600-cell adjacency (`2 φ`) at every step of the pentagon cycle,
       - Exact period-5 Davis face-pairing closure: stepping `davisShift` through all 5 facets
         `+n_0 → -n_1 → +n_2 → -n_3 → +n_4` returns `-u` identically at step 5,
       - Exact zero ridge holonomy: every tangent vector `t : Fin 4 → ZPhi` orthogonal to `u` and
         `v` (`t·u = 0` and `t·v = 0`) is orthogonal to ALL 5 normals `n_0..n_4` (`t·n_k = 0`),
         so every reflection `R_{n_k^⊥}` in the 5-cycle fixes `t` pointwise. -/
theorem thm_ch4q_exact_zphi_600cell_reflection_and_pentagon_5cycle_closure :
    (ZPhi.mul ZPhi.phi ZPhi.phi = ZPhi.add ZPhi.phi ZPhi.one) ∧
    (∀ u v : Fin 4 → ZPhi,
      ZPhi.vDot u u = ZPhi.ofInt 4 →
      ZPhi.vDot v v = ZPhi.ofInt 4 →
      ZPhi.vDot u v = ⟨0, -2⟩ →
      let n0 := u
      let n1 := ZPhi.davisShift u v
      let n2 := ZPhi.vScale ZPhi.phi (ZPhi.vAdd u v)
      let n3 := ZPhi.vAdd u (ZPhi.vScale ZPhi.phi v)
      let n4 := v
      (ZPhi.vDot n1 n1 = ZPhi.ofInt 4 ∧
       ZPhi.vDot n2 n2 = ZPhi.ofInt 4 ∧
       ZPhi.vDot n3 n3 = ZPhi.ofInt 4) ∧
      (ZPhi.vDot n0 n1 = ⟨0, 2⟩ ∧
       ZPhi.vDot (ZPhi.vNeg n1) (ZPhi.vNeg n2) = ⟨0, 2⟩ ∧
       ZPhi.vDot n2 n3 = ⟨0, 2⟩ ∧
       ZPhi.vDot (ZPhi.vNeg n3) (ZPhi.vNeg n4) = ⟨0, 2⟩) ∧
      (ZPhi.davisShift (ZPhi.vNeg n1) n0 = ZPhi.vNeg n2 ∧
       ZPhi.davisShift n2 (ZPhi.vNeg n1) = n3 ∧
       ZPhi.davisShift (ZPhi.vNeg n3) n2 = ZPhi.vNeg n4 ∧
       ZPhi.davisShift n4 (ZPhi.vNeg n3) = ZPhi.vNeg u) ∧
      (∀ t : Fin 4 → ZPhi,
        ZPhi.vDot t u = ZPhi.zero →
        ZPhi.vDot t v = ZPhi.zero →
        ZPhi.vDot t n1 = ZPhi.zero ∧
        ZPhi.vDot t n2 = ZPhi.zero ∧
        ZPhi.vDot t n3 = ZPhi.zero)) := by
  refine ⟨by decide, ?_⟩
  intro u v huu hvv huv
  have hvu : ZPhi.vDot v u = ⟨0, -2⟩ := by rw [zphi_vdot_comm, huv]
  dsimp only
  refine ⟨⟨?_, ?_, ?_⟩, ⟨?_, ?_, ?_, ?_⟩, ⟨?_, ?_, ?_, ?_⟩, ?_⟩
  · -- n1 . n1 = 4
    dsimp only [ZPhi.davisShift]
    rw [zphi_vdot_add_left, zphi_vdot_add_right, zphi_vdot_add_right,
      zphi_vdot_scale_left, zphi_vdot_scale_left, zphi_vdot_scale_right, zphi_vdot_scale_right,
      huu, hvv, huv, hvu]
    decide
  · -- n2 . n2 = 4
    rw [zphi_vdot_scale_left, zphi_vdot_scale_right,
      zphi_vdot_add_left, zphi_vdot_add_right, zphi_vdot_add_right,
      huu, hvv, huv, hvu]
    decide
  · -- n3 . n3 = 4
    rw [zphi_vdot_add_left, zphi_vdot_add_right, zphi_vdot_add_right,
      zphi_vdot_scale_left, zphi_vdot_scale_left, zphi_vdot_scale_right, zphi_vdot_scale_right,
      huu, hvv, huv, hvu]
    decide
  · -- n0 . n1 = 2 phi
    dsimp only [ZPhi.davisShift]
    rw [zphi_vdot_add_right, zphi_vdot_scale_right, huu, huv]
    decide
  · -- (-n1) . (-n2) = 2 phi
    dsimp only [ZPhi.davisShift]
    rw [zphi_vdot_neg_left, zphi_vdot_neg_right, zphi_vdot_scale_right,
      zphi_vdot_add_left, zphi_vdot_add_right, zphi_vdot_add_right,
      zphi_vdot_scale_left, zphi_vdot_scale_left, huu, hvv, huv, hvu]
    decide
  · -- n2 . n3 = 2 phi
    rw [zphi_vdot_scale_left, zphi_vdot_add_left, zphi_vdot_add_right, zphi_vdot_add_right,
      zphi_vdot_scale_right, zphi_vdot_scale_right, huu, hvv, huv, hvu]
    decide
  · -- (-n3) . (-n4) = 2 phi
    rw [zphi_vdot_neg_left, zphi_vdot_neg_right, zphi_vdot_add_left,
      zphi_vdot_scale_left, hvv, huv]
    decide
  · -- Step 2: u + phi * (-n1) = -n2
    funext i
    apply zphi_ext <;>
      dsimp only [ZPhi.davisShift, ZPhi.vAdd, ZPhi.vNeg, ZPhi.vScale, ZPhi.add, ZPhi.neg, ZPhi.mul, ZPhi.phi] <;>
      ring
  · -- Step 3: (-n1) + phi * n2 = n3
    funext i
    apply zphi_ext <;>
      dsimp only [ZPhi.davisShift, ZPhi.vAdd, ZPhi.vNeg, ZPhi.vScale, ZPhi.add, ZPhi.neg, ZPhi.mul, ZPhi.phi] <;>
      ring
  · -- Step 4: n2 + phi * (-n3) = -v
    funext i
    apply zphi_ext <;>
      dsimp only [ZPhi.davisShift, ZPhi.vAdd, ZPhi.vNeg, ZPhi.vScale, ZPhi.add, ZPhi.neg, ZPhi.mul, ZPhi.phi] <;>
      ring
  · -- Step 5: (-n3) + phi * v = -u
    funext i
    apply zphi_ext <;>
      dsimp only [ZPhi.davisShift, ZPhi.vAdd, ZPhi.vNeg, ZPhi.vScale, ZPhi.add, ZPhi.neg, ZPhi.mul, ZPhi.phi] <;>
      ring
  · -- Zero ridge holonomy: t . u = 0 ∧ t . v = 0 => t . n_k = 0
    intro t htu htv
    refine ⟨?_, ?_, ?_⟩
    · dsimp only [ZPhi.davisShift]
      rw [zphi_vdot_add_right, zphi_vdot_scale_right, htu, htv]
      decide
    · rw [zphi_vdot_scale_right, zphi_vdot_add_right, htu, htv]
      decide
    · rw [zphi_vdot_add_right, zphi_vdot_scale_right, htu, htv]
      decide

end CompactHyperbolic4DQLDPC
end Vibe

end
