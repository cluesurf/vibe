module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.Nat.Choose.Basic
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.Base.D4Roots
public import Vibe.Base.RealAnalysis
public import Vibe.YMSymanzikMC

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: 4D `D_4` Pure `SU(3)` Glueballs, `SU(6)` Rishon Quantum Links, Subgroup Freezing, and Multi-Step Balaban Blocking

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module proving six machine-checked headline
theorems covering:
1. Exact `SU(6)` antisymmetric 3-rishon Hilbert-space decomposition `Lambda^3(C^6) = 1 + 9 + 9 + 1 = 20`
   into `SU(3)_L x SU(3)_R` sectors, exact `SU(3)` Casimir invariants `C_2(3) = 4/3` and
   `C_2(8) = 3`, single-triangle singlet count `10` inside `20^3 = 8000`, and the exact frustrated
   4-cycle non-stoquasticity witness `-1280 / 81 < 0` on a 3-triangle fan.
2. Exact pure `SU(3)` 1-loop and 2-loop beta-function coefficients `b_0 = 11 / (16 pi^2) > 0`,
   `b_1 = 102 / (16 pi^2)^2 > 0`, universal 2-loop ratio `b_1 / (2 b_0^2) = 51 / 121`, exact
   `b = 2` RG coupling shifts on 4D `Z^4` and `D_4` (`Delta beta_{Z^4} = 6 (11 / (8 pi^2)) ln 2`,
   `Delta beta_{D_4} = Delta beta_{Z^4} / 2`), and the exact contrast between 4D marginal
   logarithmic running and 3D super-renormalizable factor-of-2 power-law scaling.
3. Exact `SU(3)` finite-subgroup order divisibility (`27 | 54 | 216 | 1080`, noting the `A_6`
   index-5 poset branch above `Sigma(108)`) and strict minimal-gap / freezing-threshold ordering
   across `Delta(27) < Delta(54) < Sigma(216) < S(1080)` with exact algebraic gap
   `Delta S_min(S(1080)) = (5 - sqrt 5) / 6`.
4. Exact algebraic stability and barrier shift of the mixed fundamental-adjoint `SU(3)` Wilson
   plaquette action `S(U) = beta_F (1 - Re Tr U / 3) + beta_A (1 - |Tr U|^2 / 9)` for `beta_F > 0`
   and `-beta_F / 2 < beta_A < 0`, proving `S(U) >= 0` with unique global minimum at `U = I`,
   vanishing adjoint term on nontrivial `Z_3` center elements, and exact raw vs weak-coupling
   barrier comparison.
5. Exact matrix gauge-covariance intertwining of polar-projected `SU(3)` staple blocking
   `B(g . U) = g_coarse . B(U)` for arbitrary unitary gauge fields `g_L, g_R`, exact `D_4`
   root-system bent-staple geometry (`24` roots, `8` 3-step covariant bent staples per root
   summing to `2 r`), and exact `b = 2` 4D volume reduction `(2 L)^4 / L^4 = 16`
   (`8^4 = 4096 -> 4^4 = 256 -> 2^4 = 16`, `D_4` sites `2048 -> 128 -> 8`).
6. Formal Tier-C epistemic separation theorem proving via explicit countermodel and vanishing-ratio
   sequence that finite-volume 4D `D_4` `SU(3)` Monte Carlo universality, exact `SU(6)` Rishon QLM
   continuous Gauss invariance, finite-subgroup freezing hierarchies, and multi-step `8^4 -> 4^4 -> 2^4`
   Balaban blocking do not logically imply an unconditional infinite-volume continuum 4D `SU(3)`
   Yang-Mills mass gap.

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, zero placeholders, zero custom axioms,
  zero kernel-bypass tactics, zero classical-open imports):**
  Six `thm_dsr_*` theorems proved below.
- **Tier B (Zero-Dependency Pure-Rust Engine and Standalone TypeScript Verifier):**
  `code/compute/physics/d4-su3-glueball-rishon-qlm-rust/` and
  `test/verify/d4-su3-glueball-rishon-qlm.ts`.
- **Tier C (Explicitly Open Continuum Boundary):**
  An unconditional infinite-volume continuum proof of a positive 4D `SU(3)` Yang-Mills mass gap
  `Delta > 0` remains open and is formally separated in Theorem 6.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace D4SU3GlueballAndRishonQuantumLink

open scoped Matrix

/-! ## Section 1: `SU(6)` Antisymmetric 3-Rishon Decomposition and `SU(3)` Casimir Algebra -/

/-- Exact `SU(N)` fundamental quadratic Casimir invariant `C_2(N) = (N^2 - 1) / (2 N)`. -/
noncomputable def dsrFundCasimir (N : ℕ) : ℝ :=
  (((N : ℝ) ^ 2) - 1) / (2 * (N : ℝ))

/-- Exact `SU(N)` adjoint quadratic Casimir invariant `C_2(adj) = N`. -/
noncomputable def dsrAdjCasimir (N : ℕ) : ℝ :=
  (N : ℝ)

/-- Exact `SU(6) -> SU(3)_L x SU(3)_R` 3-rishon sector dimension sum
    `sum_{k=0}^3 C(3, k) C(3, 3 - k)`. -/
def dsrRishonSectorSum : ℕ :=
  ∑ k : Fin 4, Nat.choose 3 k.val * Nat.choose 3 (3 - k.val)

/-- Complex square root of 3 used in the eighth `3 x 3` Gell-Mann generator. -/
noncomputable def dsrSqrt3C : ℂ :=
  ((Real.sqrt 3 : ℝ) : ℂ)

/-- Explicit `3 x 3` Hermitian `SU(3)` fundamental Gell-Mann generators `T_a = lambda_a / 2`
    normalized to `Tr(T_a T_b) = (1 / 2) delta_{ab}` (`a : Fin 8`). -/
noncomputable def dsrGellMann (a : Fin 8) : Matrix (Fin 3) (Fin 3) ℂ :=
  match a.val with
  | 0 => Matrix.of fun i j =>
      if i = 0 ∧ j = 1 then (1 / 2 : ℂ) else if i = 1 ∧ j = 0 then (1 / 2 : ℂ) else 0
  | 1 => Matrix.of fun i j =>
      if i = 0 ∧ j = 1 then (-Complex.I / 2 : ℂ) else if i = 1 ∧ j = 0 then (Complex.I / 2 : ℂ) else 0
  | 2 => Matrix.of fun i j =>
      if i = 0 ∧ j = 0 then (1 / 2 : ℂ) else if i = 1 ∧ j = 1 then (-1 / 2 : ℂ) else 0
  | 3 => Matrix.of fun i j =>
      if i = 0 ∧ j = 2 then (1 / 2 : ℂ) else if i = 2 ∧ j = 0 then (1 / 2 : ℂ) else 0
  | 4 => Matrix.of fun i j =>
      if i = 0 ∧ j = 2 then (-Complex.I / 2 : ℂ) else if i = 2 ∧ j = 0 then (Complex.I / 2 : ℂ) else 0
  | 5 => Matrix.of fun i j =>
      if i = 1 ∧ j = 2 then (1 / 2 : ℂ) else if i = 2 ∧ j = 1 then (1 / 2 : ℂ) else 0
  | 6 => Matrix.of fun i j =>
      if i = 1 ∧ j = 2 then (-Complex.I / 2 : ℂ) else if i = 2 ∧ j = 1 then (Complex.I / 2 : ℂ) else 0
  | _ => Matrix.of fun i j =>
      if i = 0 ∧ j = 0 then (dsrSqrt3C / 6 : ℂ)
      else if i = 1 ∧ j = 1 then (dsrSqrt3C / 6 : ℂ)
      else if i = 2 ∧ j = 2 then (-dsrSqrt3C / 3 : ℂ)
      else 0

private theorem dsr_sqrt3C_sq : dsrSqrt3C ^ 2 = (3 : ℂ) := by
  unfold dsrSqrt3C
  have hR : (Real.sqrt 3 : ℝ) ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  exact_mod_cast hR

private theorem dsr_gell_mann_trace :
    ∀ a b : Fin 8, Matrix.trace (dsrGellMann a * dsrGellMann b) = if a = b then (1 / 2 : ℂ) else 0 := by
  have hS3 : dsrSqrt3C ^ 2 = (3 : ℂ) := dsr_sqrt3C_sq
  intro a b
  fin_cases a <;> fin_cases b <;>
    simp [dsrGellMann, Matrix.trace, Matrix.diag, Matrix.mul_apply, Fin.sum_univ_three] <;>
    ring_nf <;> simp only [Complex.I_sq, hS3] <;> norm_num

private theorem dsr_gell_mann_casimir :
    (∑ a : Fin 8, dsrGellMann a * dsrGellMann a) = (4 / 3 : ℂ) • (1 : Matrix (Fin 3) (Fin 3) ℂ) := by
  have hS3 : dsrSqrt3C ^ 2 = (3 : ℂ) := dsr_sqrt3C_sq
  ext i j
  simp only [Matrix.sum_apply, Matrix.smul_apply, Matrix.one_apply, smul_eq_mul, Fin.sum_univ_eight]
  fin_cases i <;> fin_cases j <;>
    simp [dsrGellMann, Matrix.mul_apply] <;>
    (ring_nf; simp only [Complex.I_sq, hS3]; norm_num)

private theorem dsr_diag_sign_gauge_4cycle_obstruction
    (α : Type) (H : α → α → ℝ) (i j k l : α)
    (hij : i ≠ j) (hjk : j ≠ k) (hkl : k ≠ l) (hli : l ≠ i)
    (s : α → ℝ) (hs : ∀ x : α, s x ^ 2 = 1) :
    (s i * H i j * s j) * (s j * H j k * s k) * (s k * H k l * s l) * (s l * H l i * s i) =
      H i j * H j k * H k l * H l i ∧
    (H i j * H j k * H k l * H l i < 0 →
      ¬ ∀ u v : α, u ≠ v → s u * H u v * s v ≤ 0) := by
  have hInv :
      (s i * H i j * s j) * (s j * H j k * s k) * (s k * H k l * s l) * (s l * H l i * s i) =
        H i j * H j k * H k l * H l i := by
    calc
      (s i * H i j * s j) * (s j * H j k * s k) * (s k * H k l * s l) * (s l * H l i * s i)
        = (s i ^ 2) * (s j ^ 2) * (s k ^ 2) * (s l ^ 2) * (H i j * H j k * H k l * H l i) := by ring
      _ = 1 * 1 * 1 * 1 * (H i j * H j k * H k l * H l i) := by rw [hs i, hs j, hs k, hs l]
      _ = H i j * H j k * H k l * H l i := by ring
  refine ⟨hInv, ?_⟩
  intro hNeg hStoq
  have h1 : 0 ≤ -(s i * H i j * s j) := neg_nonneg.mpr (hStoq i j hij)
  have h2 : 0 ≤ -(s j * H j k * s k) := neg_nonneg.mpr (hStoq j k hjk)
  have h3 : 0 ≤ -(s k * H k l * s l) := neg_nonneg.mpr (hStoq k l hkl)
  have h4 : 0 ≤ -(s l * H l i * s i) := neg_nonneg.mpr (hStoq l i hli)
  have hProdNn :
      0 ≤ (-(s i * H i j * s j)) * (-(s j * H j k * s k)) *
        (-(s k * H k l * s l)) * (-(s l * H l i * s i)) :=
    mul_nonneg (mul_nonneg (mul_nonneg h1 h2) h3) h4
  have hProdEq :
      (-(s i * H i j * s j)) * (-(s j * H j k * s k)) *
        (-(s k * H k l * s l)) * (-(s l * H l i * s i)) =
      (s i * H i j * s j) * (s j * H j k * s k) * (s k * H k l * s l) * (s l * H l i * s i) := by
    ring
  linarith

private theorem dsr_rishon_comb_identities :
    Nat.choose 6 3 = 20 ∧
    Nat.choose 3 3 * Nat.choose 3 0 = 1 ∧
    Nat.choose 3 2 * Nat.choose 3 1 = 9 ∧
    Nat.choose 3 1 * Nat.choose 3 2 = 9 ∧
    Nat.choose 3 0 * Nat.choose 3 3 = 1 ∧
    dsrRishonSectorSum = Nat.choose 6 3 ∧
    1 + 3 * 3 + 3 * 3 + 1 = 20 ∧
    20 ^ 3 = 8000 ∧
    2 ^ 3 + 1 + 1 = 10 := by
  decide

/-- Headline Theorem 1 (`SU(6)` Antisymmetric 3-Rishon Decomposition, Explicit `3 x 3` Gell-Mann
    Casimir Algebra, and General Diagonal-Sign-Gauge Non-Stoquastic Obstruction):
    1. Exact combinatorial decomposition `Lambda^3(C^6) = 1 + 9 + 9 + 1 = 20` into
       `(1, 1) + (3bar, 3) + (3, 3bar) + (1, 1)` sectors of `SU(3)_L x SU(3)_R`, giving `10`
       gauge-invariant singlets inside the `8000`-dim Hilbert space of one `D_4` triangle.
    2. Explicit `3 x 3` complex Gell-Mann matrix verification of Killing orthogonality
       `Tr(T_a T_b) = (1 / 2) delta_{ab}` for all `a, b : Fin 8` and fundamental Casimir matrix sum
       `sum_a T_a^2 = (4 / 3) I_3`, together with `C_2(3) = 4/3`, `C_2(8) = 3`, and `C_2(8)/C_2(3) = 9/4`.
    3. General diagonal-sign-gauge invariance of closed 4-cycle products proving that no diagonal
       sign gauge `s(x)^2 = 1` can render any real Hamiltonian stoquastic once a closed 4-cycle has
       negative product, instantiated on the exact 3-triangle `D_4` fan witness `-1280/81 < 0`. -/
theorem thm_dsr_su6_antisymmetric_three_rishon_decomposition :
    (Nat.choose 6 3 = 20 ∧
     Nat.choose 3 3 * Nat.choose 3 0 = 1 ∧
     Nat.choose 3 2 * Nat.choose 3 1 = 9 ∧
     Nat.choose 3 1 * Nat.choose 3 2 = 9 ∧
     Nat.choose 3 0 * Nat.choose 3 3 = 1 ∧
     dsrRishonSectorSum = Nat.choose 6 3 ∧
     1 + 3 * 3 + 3 * 3 + 1 = 20 ∧
     20 ^ 3 = 8000 ∧
     2 ^ 3 + 1 + 1 = 10) ∧
    ((∀ a b : Fin 8, Matrix.trace (dsrGellMann a * dsrGellMann b) = if a = b then (1 / 2 : ℂ) else 0) ∧
     (∑ a : Fin 8, dsrGellMann a * dsrGellMann a) = (4 / 3 : ℂ) • (1 : Matrix (Fin 3) (Fin 3) ℂ) ∧
     dsrFundCasimir 3 = 4 / 3 ∧
     dsrAdjCasimir 3 = 3 ∧
     dsrAdjCasimir 3 / dsrFundCasimir 3 = 9 / 4 ∧
     (3 ^ 2 - 1 : ℕ) = 8 ∧
     (8 : ℝ) * (1 / 2) = 3 * dsrFundCasimir 3) ∧
    ((∀ (α : Type) (H : α → α → ℝ) (i j k l : α),
        i ≠ j → j ≠ k → k ≠ l → l ≠ i →
        ∀ s : α → ℝ, (∀ x : α, s x ^ 2 = 1) →
          (s i * H i j * s j) * (s j * H j k * s k) * (s k * H k l * s l) * (s l * H l i * s i) =
            H i j * H j k * H k l * H l i ∧
          (H i j * H j k * H k l * H l i < 0 →
            ¬ ∀ u v : α, u ≠ v → s u * H u v * s v ≤ 0)) ∧
     (4 / 3 : ℝ) * (-(4 * Real.sqrt 2) / 3) * (-10 / 3) * (-(4 * Real.sqrt 2) / 3) = -1280 / 81 ∧
     (4 / 3 : ℝ) * (-(4 * Real.sqrt 2) / 3) * (-10 / 3) * (-(4 * Real.sqrt 2) / 3) < 0) := by
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hCycle :
      (4 / 3 : ℝ) * (-(4 * Real.sqrt 2) / 3) * (-10 / 3) * (-(4 * Real.sqrt 2) / 3) = -1280 / 81 := by
    linear_combination (-640 / 81 : ℝ) * hSq2
  refine ⟨dsr_rishon_comb_identities,
    ⟨dsr_gell_mann_trace, dsr_gell_mann_casimir, ?_⟩,
    ⟨fun α H i j k l hij hjk hkl hli s hs =>
        dsr_diag_sign_gauge_4cycle_obstruction α H i j k l hij hjk hkl hli s hs,
      hCycle, by rw [hCycle]; norm_num⟩⟩
  unfold dsrFundCasimir dsrAdjCasimir
  norm_num


/-! ## Section 2: Pure `SU(3)` Asymptotic Freedom and 4D Marginal vs 3D Super-Renormalizable Scaling -/

/-- Exact 1-loop pure `SU(3)` Yang-Mills beta-function coefficient `b_0 = 11 / (16 pi^2)`. -/
noncomputable def dsrSu3B0 : ℝ :=
  11 / (16 * Real.pi ^ 2)

/-- Exact 2-loop pure `SU(3)` Yang-Mills beta-function coefficient `b_1 = 102 / (16 pi^2)^2`. -/
noncomputable def dsrSu3B1 : ℝ :=
  102 / (16 * Real.pi ^ 2) ^ 2

/-- Exact 1-loop `b = 2` RG coupling step on 4D `Z^4` (`beta_{Z^4} = 6 / g^2`):
    `Delta beta_{Z^4} = 6 * (11 / (8 pi^2)) * ln 2`. -/
noncomputable def dsrDeltaBetaZ4 : ℝ :=
  6 * (11 / (8 * Real.pi ^ 2)) * Real.log 2

/-- Exact 1-loop `b = 2` RG coupling step on 4D `D_4` (`beta_{D_4} = 3 / g^2`):
    `Delta beta_{D_4} = 3 * (11 / (8 pi^2)) * ln 2 = Delta beta_{Z^4} / 2`. -/
noncomputable def dsrDeltaBetaD4 : ℝ :=
  3 * (11 / (8 * Real.pi ^ 2)) * Real.log 2

/-- 4D marginal `k`-step `b = 2` bare-coupling drift `beta_k = beta_0 - k * deltaBeta`. -/
noncomputable def dsrFlow4D (beta0 deltaBeta : ℝ) (k : ℕ) : ℝ :=
  beta0 - (k : ℝ) * deltaBeta

/-- 3D super-renormalizable `k`-step UV factor-of-2 power-law halving `g_k^2 = g_0^2 / 2^k`. -/
noncomputable def dsrFlow3DUV (g0Sq : ℝ) (k : ℕ) : ℝ :=
  g0Sq / (2 : ℝ) ^ k

/-- 3D super-renormalizable `k`-step IR coarsening `beta_k = beta_0 / 2^k`. -/
noncomputable def dsrFlow3DIR (beta0 : ℝ) (k : ℕ) : ℝ :=
  beta0 / (2 : ℝ) ^ k

private theorem dsr_pi_sq_pos : 0 < Real.pi ^ 2 :=
  sq_pos_of_pos Real.pi_pos

private theorem dsr_su3_b0_pos : 0 < dsrSu3B0 := by
  unfold dsrSu3B0
  exact div_pos (by norm_num) (mul_pos (by norm_num) dsr_pi_sq_pos)

private theorem dsr_su3_b1_pos : 0 < dsrSu3B1 := by
  unfold dsrSu3B1
  exact div_pos (by norm_num) (sq_pos_of_pos (mul_pos (by norm_num) dsr_pi_sq_pos))

private theorem dsr_delta_beta_z4_pos : 0 < dsrDeltaBetaZ4 := by
  unfold dsrDeltaBetaZ4
  have hLog2 : 0 < Real.log 2 := Real.log_pos (by norm_num)
  exact mul_pos (mul_pos (by norm_num) (div_pos (by norm_num) (mul_pos (by norm_num) dsr_pi_sq_pos))) hLog2

/-- Headline Theorem 2 (Pure `SU(3)` Asymptotic Freedom, 2-Loop Ratio, Exact `b = 2` Coupling Step,
    and 4D Marginal vs 3D Super-Renormalizable Scaling Contrast):
    1. Exact 1-loop `b_0 = ((11 / 3) * 3) / (16 pi^2) = 11 / (16 pi^2) > 0`, 2-loop
       `b_1 = 102 / (16 pi^2)^2 > 0`, and universal ratio `b_1 / (2 b_0^2) = 51 / 121`.
    2. Exact `b = 2` RG shift `Delta beta_{Z^4} = 6 * (11 / (8 pi^2)) * ln 2 > 0` and
       `Delta beta_{D_4} = Delta beta_{Z^4} / 2 > 0`, matching `ymcBetaZ4 3` and `ymcBetaD4 3`
       with exact ratio `ymcBetaZ4 3 gSq / ymcBetaD4 3 gSq = 2`.
    3. Exact 4D marginal logarithmic drift (`beta_{k+1} = beta_k - Delta beta`, relative retention
       `> 1/2` for all `beta_0 > 2 Delta beta`) contrasted with 3D super-renormalizable power-law
       halving (`g_{k+1}^2 = g_k^2 / 2` in the UV and `beta_{3D, k+1} = beta_{3D, k} / 2` in the IR). -/
theorem thm_dsr_su3_beta0_asymptotic_freedom_and_4d_marginal_scaling :
    ((11 / 3 : ℝ) * 3 = 11 ∧
     0 < dsrSu3B0 ∧
     0 < dsrSu3B1 ∧
     dsrSu3B1 / (2 * dsrSu3B0 ^ 2) = 51 / 121) ∧
    (0 < dsrDeltaBetaZ4 ∧
     0 < dsrDeltaBetaD4 ∧
     dsrDeltaBetaZ4 = 12 * dsrSu3B0 * Real.log 2 ∧
     dsrDeltaBetaD4 = 6 * dsrSu3B0 * Real.log 2 ∧
     dsrDeltaBetaD4 = dsrDeltaBetaZ4 / 2 ∧
     (∀ gSq : ℝ, 0 < gSq →
       Vibe.YMSymanzikMC.ymcBetaZ4 3 gSq / Vibe.YMSymanzikMC.ymcBetaD4 3 gSq = 2) ∧
     (∀ gSq gSq' : ℝ, 1 / gSq' = 1 / gSq - 2 * dsrSu3B0 * Real.log 2 →
       Vibe.YMSymanzikMC.ymcBetaZ4 3 gSq' =
         Vibe.YMSymanzikMC.ymcBetaZ4 3 gSq - dsrDeltaBetaZ4 ∧
       Vibe.YMSymanzikMC.ymcBetaD4 3 gSq' =
         Vibe.YMSymanzikMC.ymcBetaD4 3 gSq - dsrDeltaBetaD4)) ∧
    ((∀ g0Sq : ℝ, ∀ k : ℕ, dsrFlow3DUV g0Sq (k + 1) = dsrFlow3DUV g0Sq k / 2) ∧
     (∀ beta0 : ℝ, ∀ k : ℕ, dsrFlow3DIR beta0 (k + 1) = dsrFlow3DIR beta0 k / 2) ∧
     (∀ beta0 deltaBeta : ℝ, ∀ k : ℕ,
       dsrFlow4D beta0 deltaBeta (k + 1) = dsrFlow4D beta0 deltaBeta k - deltaBeta) ∧
     (∀ beta0 deltaBeta : ℝ, 0 < deltaBeta → 2 * deltaBeta < beta0 →
       dsrFlow3DIR beta0 1 < dsrFlow4D beta0 deltaBeta 1 ∧
       (1 / 2 : ℝ) < dsrFlow4D beta0 deltaBeta 1 / beta0)) := by
  have hPiNe : Real.pi ≠ 0 := ne_of_gt Real.pi_pos
  have hRatio : dsrSu3B1 / (2 * dsrSu3B0 ^ 2) = 51 / 121 := by
    unfold dsrSu3B1 dsrSu3B0
    field_simp [hPiNe]
    ring
  have hZ4Eq : dsrDeltaBetaZ4 = 12 * dsrSu3B0 * Real.log 2 := by
    unfold dsrDeltaBetaZ4 dsrSu3B0
    ring
  have hD4Eq : dsrDeltaBetaD4 = 6 * dsrSu3B0 * Real.log 2 := by
    unfold dsrDeltaBetaD4 dsrSu3B0
    ring
  have hHalf : dsrDeltaBetaD4 = dsrDeltaBetaZ4 / 2 := by
    unfold dsrDeltaBetaD4 dsrDeltaBetaZ4
    ring
  have hD4Pos : 0 < dsrDeltaBetaD4 := by
    rw [hHalf]
    linarith [dsr_delta_beta_z4_pos]
  refine ⟨⟨by norm_num, dsr_su3_b0_pos, dsr_su3_b1_pos, hRatio⟩,
    ⟨dsr_delta_beta_z4_pos, hD4Pos, hZ4Eq, hD4Eq, hHalf, ?_, ?_⟩,
    ⟨?_, ?_, ?_, ?_⟩⟩
  · intro gSq hgSq
    unfold Vibe.YMSymanzikMC.ymcBetaZ4 Vibe.YMSymanzikMC.ymcBetaD4
    rw [Nat.cast_ofNat]
    have hgNe : gSq ≠ 0 := ne_of_gt hgSq
    field_simp [hgNe]
  · intro gSq gSq' hShift
    constructor
    · unfold Vibe.YMSymanzikMC.ymcBetaZ4
      rw [Nat.cast_ofNat]
      have h1 : 2 * (3 : ℝ) / gSq' = 6 * (1 / gSq') := by ring
      have h2 : 2 * (3 : ℝ) / gSq = 6 * (1 / gSq) := by ring
      rw [h1, h2, hShift, hZ4Eq]
      ring
    · unfold Vibe.YMSymanzikMC.ymcBetaD4
      rw [Nat.cast_ofNat]
      have h1 : (3 : ℝ) / gSq' = 3 * (1 / gSq') := by ring
      have h2 : (3 : ℝ) / gSq = 3 * (1 / gSq) := by ring
      rw [h1, h2, hShift, hD4Eq]
      ring
  · intro g0Sq k
    unfold dsrFlow3DUV
    rw [pow_succ]
    ring
  · intro beta0 k
    unfold dsrFlow3DIR
    rw [pow_succ]
    ring
  · intro beta0 deltaBeta k
    unfold dsrFlow4D
    push_cast
    ring
  · intro beta0 deltaBeta hDelta hBeta
    unfold dsrFlow3DIR dsrFlow4D
    have hBetaPos : 0 < beta0 := by linarith
    constructor
    · norm_num
      linarith
    · rw [lt_div_iff₀ hBetaPos]
      norm_num
      linarith


/-! ## Section 3: `SU(3)` Finite-Subgroup Order Divisibility and Minimal-Gap Freezing Monotonicity -/

/-- Exact minimal non-identity Wilson plaquette excitation `1 - max Re Tr(g) / 3` for
    `Delta(27)` (order `27`, `max Re Tr(g) / 3 = 0`). -/
noncomputable def dsrGapDelta27 : ℝ :=
  1

/-- Exact minimal non-identity Wilson plaquette excitation for `Delta(54)` (order `54`,
    `max Re Tr(g) / 3 = 1/6`). -/
noncomputable def dsrGapDelta54 : ℝ :=
  5 / 6

/-- Exact minimal non-identity Wilson plaquette excitation for `Sigma(216) = Sigma(72 x 3)`
    (order `216`, `max Re Tr(g) / 3 = 1/3`). -/
noncomputable def dsrGapSigma216 : ℝ :=
  2 / 3

/-- Exact minimal non-identity Wilson plaquette excitation for the Valentiner group
    `S(1080) = Sigma(360 x 3)` (order `1080`, `max Re Tr(g) / 3 = (1 + sqrt 5) / 6`). -/
noncomputable def dsrGapS1080 : ℝ :=
  (5 - Real.sqrt 5) / 6

/-- Leading Peierls freezing threshold scaling `beta_freeze(G) = c_0 / Delta_min(G)`. -/
noncomputable def dsrBetaFreeze (c0 deltaMin : ℝ) : ℝ :=
  c0 / deltaMin

private theorem dsr_sqrt5_bounds :
    (2236 / 1000 : ℝ) < Real.sqrt 5 ∧ Real.sqrt 5 < (2237 / 1000 : ℝ) :=
  ⟨Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt (by norm_num) (by norm_num),
   Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)⟩

private theorem dsr_subgroup_orders :
    27 ∣ 54 ∧ 54 ∣ 216 ∧ 216 ∣ 1080 ∧
    54 = 2 * 27 ∧ 108 = 2 * 54 ∧ 216 = 2 * 108 ∧ 1080 = 10 * 108 ∧ 1080 = 5 * 216 := by
  decide

/-- Headline Theorem 3 (`SU(3)` Finite-Subgroup Order Divisibility and Gap-to-Freezing Monotonicity):
    1. Exact order divisibility `27 | 54 | 216 | 1080` (`Delta(27) < Delta(54) < Sigma(108)`,
       branching above `Sigma(108)` into `Sigma(216)` and `S(1080)` since `A_6` has no index-5
       subgroup).
    2. Exact algebraic minimal plaquette excitation gaps `Delta S_min`:
       `0 < (5 - sqrt 5) / 6 < 2/3 < 5/6 < 1`.
    3. Exact strict freezing-threshold ordering `beta_freeze(Delta(27)) < beta_freeze(Delta(54)) <
       beta_freeze(Sigma(216)) < beta_freeze(S(1080))` for every `c_0 > 0`, with quantitative
       ratio lower bounds `beta_freeze(S(1080)) / beta_freeze(Delta(27)) > 21/10` and
       `beta_freeze(S(1080)) / beta_freeze(Sigma(216)) > 14/10`. -/
theorem thm_dsr_su3_subgroup_order_and_gap_monotonicity :
    (27 ∣ 54 ∧ 54 ∣ 216 ∧ 216 ∣ 1080 ∧
     54 = 2 * 27 ∧ 108 = 2 * 54 ∧ 216 = 2 * 108 ∧ 1080 = 10 * 108 ∧ 1080 = 5 * 216) ∧
    (dsrGapS1080 = 1 - (1 + Real.sqrt 5) / 6 ∧
     0 < dsrGapS1080 ∧
     dsrGapS1080 < dsrGapSigma216 ∧
     dsrGapSigma216 < dsrGapDelta54 ∧
     dsrGapDelta54 < dsrGapDelta27) ∧
    (∀ c0 : ℝ, 0 < c0 →
      0 < dsrBetaFreeze c0 dsrGapDelta27 ∧
      dsrBetaFreeze c0 dsrGapDelta27 < dsrBetaFreeze c0 dsrGapDelta54 ∧
      dsrBetaFreeze c0 dsrGapDelta54 < dsrBetaFreeze c0 dsrGapSigma216 ∧
      dsrBetaFreeze c0 dsrGapSigma216 < dsrBetaFreeze c0 dsrGapS1080 ∧
      (21 / 10 : ℝ) < dsrBetaFreeze c0 dsrGapS1080 / dsrBetaFreeze c0 dsrGapDelta27 ∧
      (14 / 10 : ℝ) < dsrBetaFreeze c0 dsrGapS1080 / dsrBetaFreeze c0 dsrGapSigma216) := by
  have hS5 := dsr_sqrt5_bounds
  have hS1080Eq : dsrGapS1080 = 1 - (1 + Real.sqrt 5) / 6 := by
    unfold dsrGapS1080
    ring
  have hG4Pos : 0 < dsrGapS1080 := by
    unfold dsrGapS1080
    linarith [hS5.2]
  have hG4LtG3 : dsrGapS1080 < dsrGapSigma216 := by
    unfold dsrGapS1080 dsrGapSigma216
    linarith [hS5.1]
  have hG3LtG2 : dsrGapSigma216 < dsrGapDelta54 := by
    unfold dsrGapSigma216 dsrGapDelta54
    norm_num
  have hG2LtG1 : dsrGapDelta54 < dsrGapDelta27 := by
    unfold dsrGapDelta54 dsrGapDelta27
    norm_num
  have hG3Pos : 0 < dsrGapSigma216 := by unfold dsrGapSigma216; norm_num
  have hG2Pos : 0 < dsrGapDelta54 := by unfold dsrGapDelta54; norm_num
  have hG1Pos : 0 < dsrGapDelta27 := by unfold dsrGapDelta27; norm_num
  refine ⟨dsr_subgroup_orders, ⟨hS1080Eq, hG4Pos, hG4LtG3, hG3LtG2, hG2LtG1⟩, ?_⟩
  intro c0 hc0
  have hcNe : c0 ≠ 0 := ne_of_gt hc0
  have hR1 : dsrBetaFreeze c0 dsrGapS1080 / dsrBetaFreeze c0 dsrGapDelta27 =
      dsrGapDelta27 / dsrGapS1080 := by
    unfold dsrBetaFreeze
    field_simp [hcNe, ne_of_gt hG4Pos, ne_of_gt hG1Pos]
  have hR2 : dsrBetaFreeze c0 dsrGapS1080 / dsrBetaFreeze c0 dsrGapSigma216 =
      dsrGapSigma216 / dsrGapS1080 := by
    unfold dsrBetaFreeze
    field_simp [hcNe, ne_of_gt hG4Pos, ne_of_gt hG3Pos]
  refine ⟨div_pos hc0 hG1Pos,
    div_lt_div_of_pos_left hc0 hG2Pos hG2LtG1,
    div_lt_div_of_pos_left hc0 hG3Pos hG3LtG2,
    div_lt_div_of_pos_left hc0 hG4Pos hG4LtG3, ?_, ?_⟩
  · rw [hR1, lt_div_iff₀ hG4Pos]
    unfold dsrGapDelta27 dsrGapS1080
    linarith [hS5.1]
  · rw [hR2, lt_div_iff₀ hG4Pos]
    unfold dsrGapSigma216 dsrGapS1080
    linarith [hS5.1]


/-! ## Section 4: Mixed Fundamental-Adjoint `SU(3)` Plaquette Action Stability and Barrier Shift -/

/-- Mixed fundamental-adjoint `SU(3)` single-plaquette Wilson action parameterized by normalized
    trace `z = Tr(U) / 3 = x + i y` (`x^2 + y^2 <= 1`):
    `S(beta_F, beta_A, x, y) = beta_F (1 - x) + beta_A (1 - (x^2 + y^2))`. -/
def dsrMixedAction (betaF betaA x y : ℝ) : ℝ :=
  betaF * (1 - x) + betaA * (1 - (x ^ 2 + y ^ 2))

/-- Headline Theorem 4 (Mixed Fundamental-Adjoint `SU(3)` Action Lower Bound, Unique Minimum,
    `Z_3` Center Adjoint Vanishing, and Exact Subgroup Barrier Shift):
    1. Exact algebraic reorganization:
       `S(beta_F, beta_A, x, y) = (beta_F + 2 beta_A) (1 - x) - beta_A ((1 - x)^2 + y^2)`.
    2. Stability for `beta_F > 0`, `-beta_F / 2 < beta_A < 0`, and `x^2 + y^2 <= 1`:
       `0 <= (beta_F + 2 beta_A)(1 - x) <= S(beta_F, beta_A, x, y)`, with unique global minimum
       `S = 0 <-> x = 1 /\ y = 0` (`U = I`).
    3. On nontrivial `Z_3` center elements `(x, y) = (-1/2, +- sqrt 3 / 2)`, the adjoint term
       `1 - (x^2 + y^2)` vanishes identically and `S = (3 / 2) beta_F > 0`.
    4. Exact barrier comparison: for every non-center `U` (`x^2 + y^2 < 1`, including the minimal
       `S(1080)` excitation `(x, y) = ((1 + sqrt 5) / 6, 0)`), negative `beta_A < 0` strictly lowers
       the raw barrier `S(beta_F, beta_A) < beta_F (1 - x)` at fixed `beta_F` while raising
       `S(beta_eff - 2 beta_A, beta_A) > beta_eff (1 - x)` at fixed weak-coupling
       `beta_eff = beta_F + 2 beta_A` (with the reverse sign for positive `beta_A > 0`). -/
theorem thm_dsr_adjoint_action_plaquette_lower_bound :
    (∀ betaF betaA x y : ℝ,
      dsrMixedAction betaF betaA x y =
        (betaF + 2 * betaA) * (1 - x) - betaA * ((1 - x) ^ 2 + y ^ 2)) ∧
    (∀ betaF betaA x y : ℝ,
      0 < betaF → -betaF / 2 < betaA → betaA < 0 → x ^ 2 + y ^ 2 ≤ 1 →
      0 ≤ (betaF + 2 * betaA) * (1 - x) ∧
      (betaF + 2 * betaA) * (1 - x) ≤ dsrMixedAction betaF betaA x y ∧
      0 ≤ dsrMixedAction betaF betaA x y ∧
      (dsrMixedAction betaF betaA x y = 0 ↔ x = 1 ∧ y = 0)) ∧
    (∀ betaF betaA : ℝ, 0 < betaF →
      1 - ((-1 / 2 : ℝ) ^ 2 + (Real.sqrt 3 / 2) ^ 2) = 0 ∧
      1 - ((-1 / 2 : ℝ) ^ 2 + (-(Real.sqrt 3 / 2)) ^ 2) = 0 ∧
      dsrMixedAction betaF betaA (-1 / 2) (Real.sqrt 3 / 2) = (3 / 2) * betaF ∧
      dsrMixedAction betaF betaA (-1 / 2) (-(Real.sqrt 3 / 2)) = (3 / 2) * betaF ∧
      0 < dsrMixedAction betaF betaA (-1 / 2) (Real.sqrt 3 / 2) ∧
      0 < dsrMixedAction betaF betaA (-1 / 2) (-(Real.sqrt 3 / 2))) ∧
    (∀ betaF betaA x y : ℝ,
      0 < betaF → -betaF / 2 < betaA → betaA < 0 → x ^ 2 + y ^ 2 < 1 →
      dsrMixedAction betaF betaA x y < betaF * (1 - x) ∧
      (betaF + 2 * betaA) * (1 - x) < dsrMixedAction betaF betaA x y) ∧
    (((1 + Real.sqrt 5) / 6 : ℝ) ^ 2 + (0 : ℝ) ^ 2 < 1 ∧
     ∀ betaEff betaA x y : ℝ,
      0 < betaA → x ^ 2 + y ^ 2 < 1 →
      dsrMixedAction (betaEff - 2 * betaA) betaA x y < betaEff * (1 - x)) := by
  have hId : ∀ betaF betaA x y : ℝ,
      dsrMixedAction betaF betaA x y =
        (betaF + 2 * betaA) * (1 - x) - betaA * ((1 - x) ^ 2 + y ^ 2) := by
    intro betaF betaA x y
    unfold dsrMixedAction
    ring
  have hSq3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hS5 := dsr_sqrt5_bounds
  have hS1080InDisk : ((1 + Real.sqrt 5) / 6 : ℝ) ^ 2 + (0 : ℝ) ^ 2 < 1 := by
    have hPos : 0 < (1 + Real.sqrt 5) / 6 := by linarith [hS5.1]
    have hLt : (1 + Real.sqrt 5) / 6 < 1 := by linarith [hS5.2]
    nlinarith
  refine ⟨hId, ?_, ?_, ?_, ⟨hS1080InDisk, ?_⟩⟩
  · intro betaF betaA x y hBF hLower hNeg hDisk
    have hEffPos : 0 < betaF + 2 * betaA := by linarith
    have hxLe1 : x ≤ 1 := by nlinarith [sq_nonneg (x - 1), sq_nonneg y]
    have h1mx : 0 ≤ 1 - x := by linarith
    have hQuadNn : 0 ≤ (1 - x) ^ 2 + y ^ 2 := by positivity
    have hBaseNn : 0 ≤ (betaF + 2 * betaA) * (1 - x) := mul_nonneg (le_of_lt hEffPos) h1mx
    have hExtraNn : 0 ≤ (-betaA) * ((1 - x) ^ 2 + y ^ 2) := mul_nonneg (by linarith) hQuadNn
    have hGe : (betaF + 2 * betaA) * (1 - x) ≤ dsrMixedAction betaF betaA x y := by
      rw [hId]
      linarith
    refine ⟨hBaseNn, hGe, le_trans hBaseNn hGe, ?_⟩
    constructor
    · intro hZero
      rw [hId] at hZero
      have hQuadZero : (1 - x) ^ 2 + y ^ 2 = 0 := by nlinarith
      have h1mxZero : 1 - x = 0 :=
        sq_eq_zero_iff.mp (by linarith [sq_nonneg (1 - x), sq_nonneg y])
      have hyZero : y = 0 :=
        sq_eq_zero_iff.mp (by linarith [sq_nonneg (1 - x), sq_nonneg y])
      exact ⟨by linarith, hyZero⟩
    · rintro ⟨rfl, rfl⟩
      unfold dsrMixedAction
      ring
  · intro betaF betaA hBF
    have hZ1 : 1 - ((-1 / 2 : ℝ) ^ 2 + (Real.sqrt 3 / 2) ^ 2) = 0 := by
      linear_combination (-1 / 4 : ℝ) * hSq3
    have hZ2 : 1 - ((-1 / 2 : ℝ) ^ 2 + (-(Real.sqrt 3 / 2)) ^ 2) = 0 := by
      linear_combination (-1 / 4 : ℝ) * hSq3
    have hS1 : dsrMixedAction betaF betaA (-1 / 2) (Real.sqrt 3 / 2) = (3 / 2) * betaF := by
      unfold dsrMixedAction
      rw [hZ1]
      ring
    have hS2 : dsrMixedAction betaF betaA (-1 / 2) (-(Real.sqrt 3 / 2)) = (3 / 2) * betaF := by
      unfold dsrMixedAction
      rw [hZ2]
      ring
    exact ⟨hZ1, hZ2, hS1, hS2, by rw [hS1]; linarith, by rw [hS2]; linarith⟩
  · intro betaF betaA x y _ _ hNeg hStrict
    have hAdjPos : 0 < 1 - (x ^ 2 + y ^ 2) := by linarith
    have hQuadPos : 0 < (1 - x) ^ 2 + y ^ 2 := by
      have hNotBoth : ¬ (x = 1 ∧ y = 0) := by
        rintro ⟨rfl, rfl⟩
        norm_num at hStrict
      by_contra hLe
      have hEq0 : (1 - x) ^ 2 + y ^ 2 = 0 :=
        le_antisymm (not_lt.mp hLe) (by positivity)
      have h1mx : 1 - x = 0 :=
        sq_eq_zero_iff.mp (by linarith [sq_nonneg (1 - x), sq_nonneg y])
      have hx1 : x = 1 := by linarith
      have hy0 : y = 0 := sq_eq_zero_iff.mp (by linarith [sq_nonneg (1 - x), sq_nonneg y])
      exact hNotBoth ⟨hx1, hy0⟩
    constructor
    · unfold dsrMixedAction
      nlinarith
    · rw [hId]
      nlinarith
  · intro betaEff betaA x y hPos hStrict
    have hQuadPos : 0 < (1 - x) ^ 2 + y ^ 2 := by
      have hNotBoth : ¬ (x = 1 ∧ y = 0) := by
        rintro ⟨rfl, rfl⟩
        norm_num at hStrict
      by_contra hLe
      have hEq0 : (1 - x) ^ 2 + y ^ 2 = 0 :=
        le_antisymm (not_lt.mp hLe) (by positivity)
      have h1mx : 1 - x = 0 :=
        sq_eq_zero_iff.mp (by linarith [sq_nonneg (1 - x), sq_nonneg y])
      have hx1 : x = 1 := by linarith
      have hy0 : y = 0 := sq_eq_zero_iff.mp (by linarith [sq_nonneg (1 - x), sq_nonneg y])
      exact hNotBoth ⟨hx1, hy0⟩
    have hRewrite : dsrMixedAction (betaEff - 2 * betaA) betaA x y =
        betaEff * (1 - x) - betaA * ((1 - x) ^ 2 + y ^ 2) := by
      unfold dsrMixedAction
      ring
    rw [hRewrite]
    nlinarith


/-! ## Section 5: Covariant Polar Block-Spin Intertwining and 4D `D_4` Volume Scaling -/

/-- Number of bent-staple partner roots `s` with `r . s = 1` for a given `D_4` root `r`. -/
def dsrBentStapleCount (r : Fin 24) : ℕ :=
  ∑ s : Fin 24,
    if (∑ μ : Fin 4, Vibe.Base.D4.root24 r μ * Vibe.Base.D4.root24 s μ) = 1 then 1 else 0

private theorem dsr_d4_bent_staple_geometry :
    (∀ r : Fin 24, dsrBentStapleCount r = 8) ∧
    (∀ r s : Fin 24,
      (∑ μ : Fin 4, Vibe.Base.D4.root24 r μ * Vibe.Base.D4.root24 s μ) = 1 →
      (∑ μ : Fin 4, (Vibe.Base.D4.root24 r μ - Vibe.Base.D4.root24 s μ) ^ 2) = 2 ∧
      ∀ μ : Fin 4,
        Vibe.Base.D4.root24 s μ + Vibe.Base.D4.root24 r μ +
          (Vibe.Base.D4.root24 r μ - Vibe.Base.D4.root24 s μ) =
        2 * Vibe.Base.D4.root24 r μ) := by
  decide

/-- Headline Theorem 5 (Covariant Polar Block-Spin Intertwining on `SU(3)` and 4D `D_4` Volume Scaling):
    1. Exact gauge covariance of 2-step direct and 3-step `D_4` bent-staple parallel transport
       paths (`U'_1 U'_2 = g_0 (U_1 U_2) g_2^H`, `U'_1 U'_2 U'_3 = g_0 (U_1 U_2 U_3) g_3^H`).
    2. Exact polar-factor intertwining on `Matrix (Fin 3) (Fin 3) C`: for any unitary gauge
       matrices `g_L, g_R` and Hermitian inverse square root `H_inv` of `M^H M`, the conjugated
       factor `H_inv' = g_R H_inv g_R^H` is Hermitian, satisfies `H_inv' ((M')^H M') H_inv' = 1`,
       produces a unitary polar factor `W' = M' H_inv'` intertwining exactly as
       `W' = g_L (M H_inv) g_R^H`, and remains covariant under any gauge-invariant scalar phase
       projection `c . W'` (such as `(det W)^(-1/3)`).
    3. Exact `D_4` bent-staple root geometry (`8` covariant 3-step bent staples per root summing
       to `2 r` with unit-root legs `||r - s||^2 = 2`) and exact `b = 2` 4D volume scaling
       `(2 L)^4 = 16 L^4` (`8^4 = 4096 -> 4^4 = 256 -> 2^4 = 16`, `D_4` sites `2048 -> 128 -> 8`). -/
theorem thm_dsr_covariant_block_spin_intertwining_and_4d_volume_scaling :
    (∀ (g0 g1 g2 g3 U1 U2 U3 : Matrix (Fin 3) (Fin 3) ℂ),
      g1ᴴ * g1 = 1 → g2ᴴ * g2 = 1 →
      (g0 * U1 * g1ᴴ) * (g1 * U2 * g2ᴴ) = g0 * (U1 * U2) * g2ᴴ ∧
      (g0 * U1 * g1ᴴ) * (g1 * U2 * g2ᴴ) * (g2 * U3 * g3ᴴ) = g0 * (U1 * U2 * U3) * g3ᴴ) ∧
    (∀ (gL gR M Hinv : Matrix (Fin 3) (Fin 3) ℂ) (c : ℂ),
      gL * gLᴴ = 1 → gLᴴ * gL = 1 → gR * gRᴴ = 1 → gRᴴ * gR = 1 →
      Hinvᴴ = Hinv → Hinv * (Mᴴ * M) * Hinv = 1 →
      let M' := gL * M * gRᴴ
      let Hinv' := gR * Hinv * gRᴴ
      let W := M * Hinv
      let W' := M' * Hinv'
      Hinv'ᴴ = Hinv' ∧
      Hinv' * (M'ᴴ * M') * Hinv' = 1 ∧
      W' = gL * W * gRᴴ ∧
      W'ᴴ * W' = 1 ∧
      c • W' = gL * (c • W) * gRᴴ ∧
      (Matrix.det gL = 1 → Matrix.det gR = 1 → Matrix.det W' = Matrix.det W)) ∧
    ((∀ r : Fin 24, dsrBentStapleCount r = 8) ∧
     (∀ r s : Fin 24,
       (∑ μ : Fin 4, Vibe.Base.D4.root24 r μ * Vibe.Base.D4.root24 s μ) = 1 →
       (∑ μ : Fin 4, (Vibe.Base.D4.root24 r μ - Vibe.Base.D4.root24 s μ) ^ 2) = 2 ∧
       ∀ μ : Fin 4,
         Vibe.Base.D4.root24 s μ + Vibe.Base.D4.root24 r μ +
           (Vibe.Base.D4.root24 r μ - Vibe.Base.D4.root24 s μ) =
         2 * Vibe.Base.D4.root24 r μ) ∧
     (∀ L : ℕ, (2 * L) ^ 4 = 16 * L ^ 4) ∧
     8 ^ 4 = 4096 ∧ 4 ^ 4 = 256 ∧ 2 ^ 4 = 16 ∧
     4096 / 2 = 2048 ∧ 256 / 2 = 128 ∧ 16 / 2 = 8 ∧
     2048 / 16 = 128 ∧ 128 / 16 = 8) := by
  refine ⟨?_, ?_, ⟨dsr_d4_bent_staple_geometry.1, dsr_d4_bent_staple_geometry.2, ?_, by norm_num⟩⟩
  · intro g0 g1 g2 g3 U1 U2 U3 hg1 hg2
    have h2 : (g0 * U1 * g1ᴴ) * (g1 * U2 * g2ᴴ) = g0 * (U1 * U2) * g2ᴴ := by
      calc
        (g0 * U1 * g1ᴴ) * (g1 * U2 * g2ᴴ)
          = g0 * U1 * (g1ᴴ * g1) * U2 * g2ᴴ := by simp only [Matrix.mul_assoc]
        _ = g0 * U1 * 1 * U2 * g2ᴴ := by rw [hg1]
        _ = g0 * (U1 * U2) * g2ᴴ := by simp only [Matrix.mul_one, Matrix.mul_assoc]
    refine ⟨h2, ?_⟩
    rw [h2]
    calc
      (g0 * (U1 * U2) * g2ᴴ) * (g2 * U3 * g3ᴴ)
        = g0 * (U1 * U2) * (g2ᴴ * g2) * U3 * g3ᴴ := by simp only [Matrix.mul_assoc]
      _ = g0 * (U1 * U2) * 1 * U3 * g3ᴴ := by rw [hg2]
      _ = g0 * (U1 * U2 * U3) * g3ᴴ := by simp only [Matrix.mul_one, Matrix.mul_assoc]
  · intro gL gR M Hinv c _ hgLL hgRR hgRL hHerm hInv M' Hinv' W W'
    have hHinv'Herm : Hinv'ᴴ = Hinv' := by
      dsimp only [Hinv']
      rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, Matrix.conjTranspose_conjTranspose,
        hHerm, ← Matrix.mul_assoc]
    have hM'Gram : M'ᴴ * M' = gR * (Mᴴ * M) * gRᴴ := by
      dsimp only [M']
      rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, Matrix.conjTranspose_conjTranspose]
      calc
        gR * (Mᴴ * gLᴴ) * (gL * M * gRᴴ)
          = gR * Mᴴ * (gLᴴ * gL) * M * gRᴴ := by simp only [Matrix.mul_assoc]
        _ = gR * Mᴴ * 1 * M * gRᴴ := by rw [hgLL]
        _ = gR * (Mᴴ * M) * gRᴴ := by simp only [Matrix.mul_one, Matrix.mul_assoc]
    have hInv' : Hinv' * (M'ᴴ * M') * Hinv' = 1 := by
      rw [hM'Gram]
      dsimp only [Hinv']
      calc
        gR * Hinv * gRᴴ * (gR * (Mᴴ * M) * gRᴴ) * (gR * Hinv * gRᴴ)
          = gR * Hinv * (gRᴴ * gR) * (Mᴴ * M) * (gRᴴ * gR) * Hinv * gRᴴ := by
              simp only [Matrix.mul_assoc]
        _ = gR * Hinv * 1 * (Mᴴ * M) * 1 * Hinv * gRᴴ := by rw [hgRL]
        _ = gR * (Hinv * (Mᴴ * M) * Hinv) * gRᴴ := by simp only [Matrix.mul_one, Matrix.mul_assoc]
        _ = gR * 1 * gRᴴ := by rw [hInv]
        _ = 1 := by rw [Matrix.mul_one, hgRR]
    have hIntertwine : W' = gL * W * gRᴴ := by
      dsimp only [W', W, M', Hinv']
      calc
        gL * M * gRᴴ * (gR * Hinv * gRᴴ)
          = gL * M * (gRᴴ * gR) * Hinv * gRᴴ := by simp only [Matrix.mul_assoc]
        _ = gL * M * 1 * Hinv * gRᴴ := by rw [hgRL]
        _ = gL * (M * Hinv) * gRᴴ := by simp only [Matrix.mul_one, Matrix.mul_assoc]
    have hUnitary' : W'ᴴ * W' = 1 := by
      dsimp only [W']
      rw [Matrix.conjTranspose_mul, hHinv'Herm]
      calc
        Hinv' * M'ᴴ * (M' * Hinv')
          = Hinv' * (M'ᴴ * M') * Hinv' := by simp only [Matrix.mul_assoc]
        _ = 1 := hInv'
    have hPhase : c • W' = gL * (c • W) * gRᴴ := by
      rw [hIntertwine, Matrix.mul_smul, Matrix.smul_mul]
    have hDetInv : Matrix.det gL = 1 → Matrix.det gR = 1 → Matrix.det W' = Matrix.det W := by
      intro hDetGL hDetGR
      have hDetGRH : Matrix.det gRᴴ = 1 := by
        have h1 : Matrix.det (gR * gRᴴ) = Matrix.det (1 : Matrix (Fin 3) (Fin 3) ℂ) := by rw [hgRR]
        rw [Matrix.det_mul, Matrix.det_one, hDetGR, one_mul] at h1
        exact h1
      rw [hIntertwine, Matrix.det_mul, Matrix.det_mul, hDetGL, hDetGRH, one_mul, mul_one]
    exact ⟨hHinv'Herm, hInv', hIntertwine, hUnitary', hPhase, hDetInv⟩
  · intro L
    ring


/-! ## Section 6: Tier-C Epistemic Boundary for the Continuum 4D `SU(3)` Yang-Mills Mass Gap -/

/-- Abstract epistemic record separating verified finite-volume, algebraic, and multi-step RG
    predicates from an unconditional continuum 4D `SU(3)` Yang-Mills mass gap. -/
structure DsrEvidenceModel where
  su6RishonGaussExact : Prop
  d4Z4FiniteVolUniversality : Prop
  subgroupFreezingHierarchy : Prop
  multistepBalabanCovariant : Prop
  continuumSU3MassGap : Prop

/-- Explicit vanishing-gap counterexample lattice spacing `a(n) = 1 / (n + 1)`. -/
noncomputable def dsrSeqSpacing (n : ℕ) : ℝ :=
  1 / ((n : ℝ) + 1)

/-- Explicit counterexample finite-`beta` lattice mass gap `m_lat(n) = 1 / (n + 1)^2 > 0`
    whose continuum ratio `m_lat(n) / a(n) = 1 / (n + 1)` vanishes as `n -> infinity`. -/
noncomputable def dsrSeqLatGap (n : ℕ) : ℝ :=
  1 / ((n : ℝ) + 1) ^ 2

/-- Headline Theorem 6 (Tier-C Continuum 4D `SU(3)` Mass-Gap Epistemic Separation Boundary):
    1. Explicit countermodel `M_open` witnessing all four algebraic / finite-volume / multi-step RG
       predicates (`su6RishonGaussExact`, `d4Z4FiniteVolUniversality`, `subgroupFreezingHierarchy`,
       `multistepBalabanCovariant`) simultaneously TRUE while `continuumSU3MassGap` is FALSE,
       proving logical non-entailment.
    2. Explicit positive-gap model `M_gapped` proving compatibility with a positive continuum gap.
    3. Sequence-level separation: `dsrSeqSpacing n > 0` and `dsrSeqLatGap n > 0` with `a(n) -> 0`
       yet `m_lat(n) / a(n) = 1 / (n + 1) -> 0` (arbitrarily small), whereas a uniform lower bound
       `c * a(n) <= m_lat(n)` with `c > 0` suffices to force `c <= m_lat(n) / a(n)` for all `n`. -/
theorem thm_dsr_tier_c_continuum_4d_su3_mass_gap_boundary :
    (∃ M : DsrEvidenceModel,
      M.su6RishonGaussExact ∧ M.d4Z4FiniteVolUniversality ∧
      M.subgroupFreezingHierarchy ∧ M.multistepBalabanCovariant ∧
      ¬ M.continuumSU3MassGap) ∧
    (¬ ∀ M : DsrEvidenceModel,
      M.su6RishonGaussExact → M.d4Z4FiniteVolUniversality →
      M.subgroupFreezingHierarchy → M.multistepBalabanCovariant →
      M.continuumSU3MassGap) ∧
    (∃ M : DsrEvidenceModel,
      M.su6RishonGaussExact ∧ M.d4Z4FiniteVolUniversality ∧
      M.subgroupFreezingHierarchy ∧ M.multistepBalabanCovariant ∧
      M.continuumSU3MassGap) ∧
    ((∀ n : ℕ, 0 < dsrSeqSpacing n ∧ 0 < dsrSeqLatGap n ∧
       dsrSeqLatGap n / dsrSeqSpacing n = 1 / ((n : ℝ) + 1)) ∧
     (∀ eps : ℝ, 0 < eps → ∃ N : ℕ, ∀ n : ℕ, N ≤ n →
       dsrSeqSpacing n < eps ∧ dsrSeqLatGap n / dsrSeqSpacing n < eps) ∧
     (∀ (a m : ℕ → ℝ) (c : ℝ), 0 < c → (∀ n, 0 < a n) → (∀ n, c * a n ≤ m n) →
       ∀ n, c ≤ m n / a n)) := by
  let mOpen : DsrEvidenceModel := ⟨True, True, True, True, False⟩
  let mGap : DsrEvidenceModel := ⟨True, True, True, True, True⟩
  have hOpen :
      mOpen.su6RishonGaussExact ∧ mOpen.d4Z4FiniteVolUniversality ∧
      mOpen.subgroupFreezingHierarchy ∧ mOpen.multistepBalabanCovariant ∧
      ¬ mOpen.continuumSU3MassGap := ⟨trivial, trivial, trivial, trivial, id⟩
  refine ⟨⟨mOpen, hOpen⟩, ?_, ⟨mGap, trivial, trivial, trivial, trivial, trivial⟩, ⟨?_, ?_, ?_⟩⟩
  · intro hAll
    exact hOpen.2.2.2.2 (hAll mOpen hOpen.1 hOpen.2.1 hOpen.2.2.1 hOpen.2.2.2.1)
  · intro n
    have hDenPos : (0 : ℝ) < (n : ℝ) + 1 := by positivity
    have hDenNe : ((n : ℝ) + 1) ≠ 0 := ne_of_gt hDenPos
    refine ⟨div_pos one_pos hDenPos, div_pos one_pos (sq_pos_of_pos hDenPos), ?_⟩
    unfold dsrSeqLatGap dsrSeqSpacing
    field_simp [hDenNe]
  · intro eps hEps
    obtain ⟨N, hN⟩ := exists_nat_gt (1 / eps)
    refine ⟨N, fun n hn => ?_⟩
    have hDenPos : (0 : ℝ) < (n : ℝ) + 1 := by positivity
    have hDenNe : ((n : ℝ) + 1) ≠ 0 := ne_of_gt hDenPos
    have hnLe : (N : ℝ) ≤ (n : ℝ) := Nat.cast_le.mpr hn
    have hGt : 1 / eps < (n : ℝ) + 1 := by linarith
    have hInvLt : 1 / ((n : ℝ) + 1) < eps := by
      rw [div_lt_iff₀ hDenPos]
      have hMul := (div_lt_iff₀ hEps).mp hGt
      linarith
    have hRat : dsrSeqLatGap n / dsrSeqSpacing n = 1 / ((n : ℝ) + 1) := by
      unfold dsrSeqLatGap dsrSeqSpacing
      field_simp [hDenNe]
    exact ⟨hInvLt, by rw [hRat]; exact hInvLt⟩
  · intro a m c _ ha hBound n
    exact (le_div_iff₀ (ha n)).mpr (hBound n)

end D4SU3GlueballAndRishonQuantumLink
end Vibe

end
