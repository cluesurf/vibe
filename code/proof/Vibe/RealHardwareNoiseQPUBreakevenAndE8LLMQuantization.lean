module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Block
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.ZMod.Basic
public import Mathlib.LinearAlgebra.Matrix.Block
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic

import Mathlib.Algebra.Field.ZMod
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Real Hardware-Noise QPU Breakeven and Open-Weights E8 LLM Quantization

Scope: Constructive formalization of five structural theorems accompanying
`code/compute/physics/hardware-qpu-breakeven-and-e8-llm.ts`,
`code/compute/physics/hardware-qpu-breakeven-and-e8-llm-rust/`, and
`test/verify/hardware-qpu-breakeven-and-e8-llm.ts`:
1. Exact `E_8` unimodular generator matrix (`det = 1`), even-lattice coset parity closure
   (`2 * B_{E_8} * z` has uniform coordinate parity, sum divisible by `4`, and squared Euclidean
   norm divisible by `8`, certifying `‖x‖^2 ∈ 2ℤ` and minimum nonzero squared norm `≥ 2`),
   plus comparison against imported literature constants `G(E_8) = 929 / 12960 < 1 / 12` and
   `R_cov(E_8)^2 = 1 < 2 = R_cov(ℤ^8)^2`.
2. Inductive Sylvester Walsh-Hadamard transform `H_k` on `Fin (2^k)` for ALL `k : ℕ`:
   exact orthogonality (`(H_k v) ⬝ (H_k w) = v ⬝ w`), Parseval L2 energy conservation,
   exact `L_∞` outlier-spreading bound `|(H_k v)_i| <= (1 / √(2^k)) * ∑_j |v_j|`, and
   exact peak amplitude `|M| / √(2^k)` on any single-coordinate outlier spike `M * e_j`.
3. Exact `GF(3)` `[11, 6, 5]_3` ternary Golay orthogonality `G * H^T = 0`, genuine dual
   self-orthogonality `H * H^T = 0`, kernel-verified exhaustive minimum Hamming distance `d >= 5`
   across ALL `728` nonzero codewords of `golayG`, cubic suppression `55 * p^3 < p` for
   `0 < p < 1 / √55`, and `2 * e_P + e_E < 8` vs `2 * e_P + e_E < 5` erasure dominance.
4. Strict monotonicity of calibrated circuit-level QEC logical error `c * (p / p_th)^m` in
   `p > 0`, uniqueness of the breakeven threshold `p^*`, exact binary-vs-native qutrit
   entangling-gate survival penalty `(1 - p)^m`, and exact `8x` qudit-overhead and `56x`
   spacetime-volume comparison of 4D single-shot `[[48, 8, 4]]_3` (`48` data + `48` ancilla = `96`
   physical qutrits) over `d = 7` surface code (`49` data + `48` ancilla = `97` physical qubits).
5. Exact closed-form 4-qutrit `U_*` gauge-pocket (`[[4, 1, 2]]_3`) Kraus depolarizing channel
   acceptance probability `p_accept(q) = (1 - 2q/3)^4 + 2*(q/3)^4`, raw fidelity
   `F_raw(q) = (p_accept(q) + 2*(1 - q)^4) / 3`, strict post-selection fidelity gain
   `F_post(q) > F_raw(q)` for all `q ∈ (0, 3/4]`, and exact `4x` small-noise slope reduction.
Does not prove: First-principles integration of the imported Conway-Sloane Voronoi second moment
`G(E_8) = 929/12960` or covering radius `R_cov(E_8)^2 = 1`, derivation of the Anwar-Campbell-Browne
cubic magic-distillation coefficient `55 p^3`, minimum distance `d = 8` of `[[24, 1, 8]]_3` (proved
in companion stabilizer modules), empirical cloud QPU shot outcomes, or empirical perplexity curves
of neural language models (measured directly on real open-weight safetensors in the Rust harness).
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace RealHardwareNoiseQPUBreakevenAndE8LLMQuantization

open scoped Matrix BigOperators

/-! ## Section 1: Exact `E_8` Unimodularity, Coset Parity, Packing & Covering Gain over `ℤ^8` -/

/-- Doubled lower-triangular unimodular `E_8` basis `2 * B_{E_8}` over `ℤ`:
    row 0 = `(4, 0, 0, 0, 0, 0, 0, 0)` -> `(2, 0, ..., 0)`
    row i = `-2 e_{i-1} + 2 e_i` for `i = 1..6`
    row 7 = `(1, 1, 1, 1, 1, 1, 1, 1)` -> `(1/2, ..., 1/2)`. -/
def e8DoubledMap (z : Fin 8 → ℤ) : Fin 8 → ℤ :=
  fun i => match i.1 with
    | 0 => 4 * z 0 - 2 * z 1 + z 7
    | 1 => 2 * z 1 - 2 * z 2 + z 7
    | 2 => 2 * z 2 - 2 * z 3 + z 7
    | 3 => 2 * z 3 - 2 * z 4 + z 7
    | 4 => 2 * z 4 - 2 * z 5 + z 7
    | 5 => 2 * z 5 - 2 * z 6 + z 7
    | 6 => 2 * z 6 + z 7
    | _ => z 7

/-- Exact rational `E_8` unimodular generator matrix `B_{E_8}` (upper-triangular transpose form
    matching `e8DoubledMap` with `det = 1`). -/
def e8BasisMat : Matrix (Fin 8) (Fin 8) ℚ :=
  Matrix.of fun i j =>
    if i.1 = 0 ∧ j.1 = 0 then 2
    else if i.1 = 0 ∧ j.1 = 1 then -1
    else if i.1 = 1 ∧ j.1 = 1 then 1
    else if i.1 = 1 ∧ j.1 = 2 then -1
    else if i.1 = 2 ∧ j.1 = 2 then 1
    else if i.1 = 2 ∧ j.1 = 3 then -1
    else if i.1 = 3 ∧ j.1 = 3 then 1
    else if i.1 = 3 ∧ j.1 = 4 then -1
    else if i.1 = 4 ∧ j.1 = 4 then 1
    else if i.1 = 4 ∧ j.1 = 5 then -1
    else if i.1 = 5 ∧ j.1 = 5 then 1
    else if i.1 = 5 ∧ j.1 = 6 then -1
    else if i.1 = 6 ∧ j.1 = 6 then 1
    else if j.1 = 7 then (1 : ℚ) / 2
    else 0

/-- Exact Conway-Sloane normalized second moment (quantizer dimensionless MSE) of `E_8`
    (`929 / 12960`) vs cubic lattice `ℤ^8` (`1 / 12`). -/
def nsmE8 : ℚ := 929 / 12960
def nsmZ8 : ℚ := 1 / 12

/-- **Headline Theorem 1 (`thm_hqe8_e8_voronoi_packing_and_covering_gain_over_z8`):**
    1. Exact unimodularity: `B_{E_8}` is upper-triangular with diagonal `(2, 1, 1, 1, 1, 1, 1, 1/2)`,
       so `Matrix.det e8BasisMat = 1`.
    2. Exact `E_8` even-unimodular lattice membership for ALL `z : Fin 8 → ℤ`:
       - Every coordinate of `u = e8DoubledMap z` has the same parity as `z 7`.
       - Coordinate sum `∑ i, u i` is divisible by `4`.
       - Squared Euclidean norm `∑ i, (u i)^2` is divisible by `8` (certifying `‖x‖^2 = ‖u‖^2 / 4 ∈ 2ℤ`),
         and every nonzero `u = e8DoubledMap z ≠ 0` satisfies `8 <= ∑ i, (u i)^2` (`‖x‖^2 >= 2`).
    3. Exact arithmetic comparisons on imported literature constants (`G(E_8) = 929/12960`,
       `R_cov(E_8)^2 = 1`, `λ_1(E_8)^2 = 2`) over `ℤ^8`: `2^4 = 16`, `1/2 < 1`, and
       `nsmE8 / nsmZ8 = 929 / 1080 < 861 / 1000`. -/
theorem thm_hqe8_e8_voronoi_packing_and_covering_gain_over_z8 :
    Matrix.det e8BasisMat = 1 ∧
    (∀ z : Fin 8 → ℤ,
      (∀ i : Fin 8, e8DoubledMap z i % 2 = z 7 % 2) ∧
      (4 : ℤ) ∣ (∑ i : Fin 8, e8DoubledMap z i) ∧
      (8 : ℤ) ∣ (∑ i : Fin 8, (e8DoubledMap z i) ^ 2) ∧
      ((∃ i : Fin 8, e8DoubledMap z i ≠ 0) → 8 ≤ ∑ i : Fin 8, (e8DoubledMap z i) ^ 2)) ∧
    ((2 : ℚ) ^ 4 = 16 ∧ (1 : ℚ) / (2 : ℚ) < 1 ∧
      nsmE8 < nsmZ8 ∧ nsmE8 / nsmZ8 = 929 / 1080 ∧ nsmE8 / nsmZ8 < 861 / 1000) := by
  refine ⟨?_, ?_, ?_⟩
  · have hUT : e8BasisMat.BlockTriangular id := by
      intro i j hij
      fin_cases i <;> fin_cases j <;> simp [e8BasisMat] at hij ⊢
    rw [Matrix.det_of_isUpperTriangular hUT]
    simp [Fin.prod_univ_eight, e8BasisMat]
  · intro z
    have hDiv8 : (8 : ℤ) ∣ (∑ i : Fin 8, (e8DoubledMap z i) ^ 2) := by
      refine ⟨2 * (z 0) ^ 2 - 2 * z 0 * z 1 + (z 1) ^ 2 - z 1 * z 2 + (z 2) ^ 2 - z 2 * z 3 +
          (z 3) ^ 2 - z 3 * z 4 + (z 4) ^ 2 - z 4 * z 5 + (z 5) ^ 2 - z 5 * z 6 + (z 6) ^ 2 +
          z 0 * z 7 + (z 7) ^ 2, ?_⟩
      simp [Fin.sum_univ_eight, e8DoubledMap]
      ring
    refine ⟨?_, ?_, hDiv8, ?_⟩
    · intro i
      fin_cases i <;> simp [e8DoubledMap] <;> omega
    · refine ⟨z 0 + 2 * z 7, ?_⟩
      simp [Fin.sum_univ_eight, e8DoubledMap]
      ring
    · rintro ⟨i, hi⟩
      have hSqPos : (0 : ℤ) < (e8DoubledMap z i) ^ 2 := by positivity
      have hSingleLe : (e8DoubledMap z i) ^ 2 ≤ ∑ j : Fin 8, (e8DoubledMap z j) ^ 2 := by
        exact Finset.single_le_sum (fun j _ => sq_nonneg (e8DoubledMap z j)) (Finset.mem_univ i)
      rcases hDiv8 with ⟨q, hq⟩
      omega
  · unfold nsmE8 nsmZ8
    norm_num

/-! ## Section 2: Inductive Sylvester Walsh-Hadamard Parseval Conservation & Outlier-Spreading Bound -/

/-- Unnormalized recursive Sylvester Walsh-Hadamard transform on `Fin (2^k) → ℝ`:
    `whtRaw 0 v = v`, and `whtRaw (k + 1) v` splits `v` into left/right halves `(vL, vR)`
    and outputs `(whtRaw k vL + whtRaw k vR, whtRaw k vL - whtRaw k vR)`. -/
def whtRaw : ∀ (k : ℕ), (Fin (2 ^ k) → ℝ) → (Fin (2 ^ k) → ℝ)
  | 0, v => v
  | k + 1, v =>
    let vL : Fin (2 ^ k) → ℝ := fun i => v ⟨i.1, by have := i.2; omega⟩
    let vR : Fin (2 ^ k) → ℝ := fun i => v ⟨i.1 + 2 ^ k, by have := i.2; omega⟩
    let yL := whtRaw k vL
    let yR := whtRaw k vR
    fun i =>
      if h : i.1 < 2 ^ k then
        yL ⟨i.1, h⟩ + yR ⟨i.1, h⟩
      else
        yL ⟨i.1 - 2 ^ k, by have := i.2; omega⟩ - yR ⟨i.1 - 2 ^ k, by have := i.2; omega⟩

/-- Orthonormal Walsh-Hadamard transform `H_k v = (1 / √(2^k)) * whtRaw k v`. -/
noncomputable def whtNorm (k : ℕ) (v : Fin (2 ^ k) → ℝ) : Fin (2 ^ k) → ℝ :=
  fun i => (1 / Real.sqrt ((2 : ℝ) ^ k)) * whtRaw k v i

/-- Split a sum over `Fin (2^(k+1))` into its lower and upper halves of length `2^k`. -/
private lemma sum_fin_two_pow_succ (k : ℕ) (f : Fin (2 ^ (k + 1)) → ℝ) :
    ∑ i : Fin (2 ^ (k + 1)), f i =
      (∑ i : Fin (2 ^ k), f ⟨i.1, by have := i.2; omega⟩) +
      (∑ i : Fin (2 ^ k), f ⟨i.1 + 2 ^ k, by have := i.2; omega⟩) := by
  have hcast : 2 ^ (k + 1) = 2 ^ k + 2 ^ k := by ring
  let e : Fin (2 ^ (k + 1)) ≃ Fin (2 ^ k + 2 ^ k) := finCongr hcast
  rw [← Equiv.sum_comp e.symm f, Fin.sum_univ_add]
  congr 1
  refine Finset.sum_congr rfl ?_
  intro i _
  congr 1
  apply Fin.ext
  simp [e]

/-- Inner product identity for `whtRaw`: `∑ (whtRaw k v)_i * (whtRaw k w)_i = 2^k * ∑ v_i * w_i`. -/
private lemma whtRaw_inner (k : ℕ) :
    ∀ (v w : Fin (2 ^ k) → ℝ),
      ∑ i : Fin (2 ^ k), whtRaw k v i * whtRaw k w i =
        ((2 : ℝ) ^ k) * ∑ i : Fin (2 ^ k), v i * w i := by
  induction k with
  | zero =>
    intro v w
    simp [whtRaw]
  | succ k ih =>
    intro v w
    let vL : Fin (2 ^ k) → ℝ := fun i => v ⟨i.1, by have := i.2; omega⟩
    let vR : Fin (2 ^ k) → ℝ := fun i => v ⟨i.1 + 2 ^ k, by have := i.2; omega⟩
    let wL : Fin (2 ^ k) → ℝ := fun i => w ⟨i.1, by have := i.2; omega⟩
    let wR : Fin (2 ^ k) → ℝ := fun i => w ⟨i.1 + 2 ^ k, by have := i.2; omega⟩
    rw [sum_fin_two_pow_succ k (fun i => whtRaw (k + 1) v i * whtRaw (k + 1) w i)]
    have hL :
        (∑ i : Fin (2 ^ k),
          whtRaw (k + 1) v ⟨i.1, by have := i.2; omega⟩ *
          whtRaw (k + 1) w ⟨i.1, by have := i.2; omega⟩) =
        ∑ i : Fin (2 ^ k), (whtRaw k vL i + whtRaw k vR i) * (whtRaw k wL i + whtRaw k wR i) := by
      refine Finset.sum_congr rfl ?_
      intro i _
      simp [whtRaw, i.2, vL, vR, wL, wR]
    have hR :
        (∑ i : Fin (2 ^ k),
          whtRaw (k + 1) v ⟨i.1 + 2 ^ k, by have := i.2; omega⟩ *
          whtRaw (k + 1) w ⟨i.1 + 2 ^ k, by have := i.2; omega⟩) =
        ∑ i : Fin (2 ^ k), (whtRaw k vL i - whtRaw k vR i) * (whtRaw k wL i - whtRaw k wR i) := by
      refine Finset.sum_congr rfl ?_
      intro i _
      have hnot : ¬ (i.1 + 2 ^ k < 2 ^ k) := by omega
      have hsub : i.1 + 2 ^ k - 2 ^ k = i.1 := by omega
      simp [whtRaw, hnot, hsub, vL, vR, wL, wR]
    rw [hL, hR, ← Finset.sum_add_distrib]
    have hAlg :
        (∑ i : Fin (2 ^ k),
          ((whtRaw k vL i + whtRaw k vR i) * (whtRaw k wL i + whtRaw k wR i) +
           (whtRaw k vL i - whtRaw k vR i) * (whtRaw k wL i - whtRaw k wR i))) =
        2 * (∑ i : Fin (2 ^ k), whtRaw k vL i * whtRaw k wL i) +
        2 * (∑ i : Fin (2 ^ k), whtRaw k vR i * whtRaw k wR i) := by
      rw [Finset.mul_sum, Finset.mul_sum, ← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl ?_
      intro i _
      ring
    rw [hAlg, ih vL wL, ih vR wR]
    rw [sum_fin_two_pow_succ k (fun i => v i * w i)]
    simp only [vL, vR, wL, wR]
    ring

/-- Coordinate `L_∞` bound for `whtRaw`: `|(whtRaw k v)_i| <= ∑_j |v_j|`. -/
private lemma whtRaw_abs_le_l1 (k : ℕ) :
    ∀ (v : Fin (2 ^ k) → ℝ) (i : Fin (2 ^ k)),
      |whtRaw k v i| ≤ ∑ j : Fin (2 ^ k), |v j| := by
  induction k with
  | zero =>
    intro v i
    fin_cases i
    simp [whtRaw]
  | succ k ih =>
    intro v i
    let vL : Fin (2 ^ k) → ℝ := fun j => v ⟨j.1, by have := j.2; omega⟩
    let vR : Fin (2 ^ k) → ℝ := fun j => v ⟨j.1 + 2 ^ k, by have := j.2; omega⟩
    rw [sum_fin_two_pow_succ k (fun j => |v j|)]
    by_cases h : i.1 < 2 ^ k
    · have hval : whtRaw (k + 1) v i = whtRaw k vL ⟨i.1, h⟩ + whtRaw k vR ⟨i.1, h⟩ := by
        simp [whtRaw, h, vL, vR]
      rw [hval]
      calc |whtRaw k vL ⟨i.1, h⟩ + whtRaw k vR ⟨i.1, h⟩|
          ≤ |whtRaw k vL ⟨i.1, h⟩| + |whtRaw k vR ⟨i.1, h⟩| := abs_add_le _ _
        _ ≤ (∑ j : Fin (2 ^ k), |vL j|) + (∑ j : Fin (2 ^ k), |vR j|) :=
            add_le_add (ih vL ⟨i.1, h⟩) (ih vR ⟨i.1, h⟩)
    · have hval :
          whtRaw (k + 1) v i =
            whtRaw k vL ⟨i.1 - 2 ^ k, by have := i.2; omega⟩ -
            whtRaw k vR ⟨i.1 - 2 ^ k, by have := i.2; omega⟩ := by
        simp [whtRaw, h, vL, vR]
      rw [hval]
      calc |whtRaw k vL ⟨i.1 - 2 ^ k, by have := i.2; omega⟩ -
            whtRaw k vR ⟨i.1 - 2 ^ k, by have := i.2; omega⟩|
          ≤ |whtRaw k vL ⟨i.1 - 2 ^ k, by have := i.2; omega⟩| +
            |whtRaw k vR ⟨i.1 - 2 ^ k, by have := i.2; omega⟩| := abs_sub _ _
        _ ≤ (∑ j : Fin (2 ^ k), |vL j|) + (∑ j : Fin (2 ^ k), |vR j|) :=
            add_le_add (ih vL ⟨i.1 - 2 ^ k, by have := i.2; omega⟩)
              (ih vR ⟨i.1 - 2 ^ k, by have := i.2; omega⟩)

/-- Exact single-spike flatness: on `v(j) = if j = j0 then M else 0`, `|whtRaw k v i| = |M|`. -/
private lemma whtRaw_spike_abs (k : ℕ) :
    ∀ (j0 : Fin (2 ^ k)) (M : ℝ) (i : Fin (2 ^ k)),
      |whtRaw k (fun j => if j = j0 then M else 0) i| = |M| := by
  induction k with
  | zero =>
    intro j0 M i
    fin_cases j0; fin_cases i
    simp [whtRaw]
  | succ k ih =>
    intro j0 M i
    have hZero : ∀ (r : Fin (2 ^ k)), whtRaw k (fun _ => 0) r = 0 := by
      intro r
      have hle := whtRaw_abs_le_l1 k (fun _ => 0) r
      simp at hle
      exact hle
    by_cases hj : j0.1 < 2 ^ k
    · let j0L : Fin (2 ^ k) := ⟨j0.1, hj⟩
      have hL_eq : (fun j : Fin (2 ^ k) =>
          if (⟨j.1, by have := j.2; omega⟩ : Fin (2 ^ (k + 1))) = j0 then M else 0) =
          (fun j : Fin (2 ^ k) => if j = j0L then M else 0) := by
        funext j
        have : (⟨j.1, by have := j.2; omega⟩ : Fin (2 ^ (k + 1))) = j0 ↔ j = j0L := by
          simp [Fin.ext_iff, j0L]
        simp [this]
      have hR_eq : (fun j : Fin (2 ^ k) =>
          if (⟨j.1 + 2 ^ k, by have := j.2; omega⟩ : Fin (2 ^ (k + 1))) = j0 then M else 0) =
          (fun _ : Fin (2 ^ k) => (0 : ℝ)) := by
        funext j
        have hne : (⟨j.1 + 2 ^ k, by have := j.2; omega⟩ : Fin (2 ^ (k + 1))) ≠ j0 := by
          intro heq
          have := congrArg Fin.val heq
          dsimp at this
          omega
        simp [hne]
      by_cases hi : i.1 < 2 ^ k
      · simp [whtRaw, hi, hL_eq, hR_eq, hZero, ih]
      · simp [whtRaw, hi, hL_eq, hR_eq, hZero, ih]
    · let j0R : Fin (2 ^ k) := ⟨j0.1 - 2 ^ k, by have := j0.2; omega⟩
      have hL_eq : (fun j : Fin (2 ^ k) =>
          if (⟨j.1, by have := j.2; omega⟩ : Fin (2 ^ (k + 1))) = j0 then M else 0) =
          (fun _ : Fin (2 ^ k) => (0 : ℝ)) := by
        funext j
        have hne : (⟨j.1, by have := j.2; omega⟩ : Fin (2 ^ (k + 1))) ≠ j0 := by
          intro heq
          have := congrArg Fin.val heq
          dsimp at this
          omega
        simp [hne]
      have hR_eq : (fun j : Fin (2 ^ k) =>
          if (⟨j.1 + 2 ^ k, by have := j.2; omega⟩ : Fin (2 ^ (k + 1))) = j0 then M else 0) =
          (fun j : Fin (2 ^ k) => if j = j0R then M else 0) := by
        funext j
        have : (⟨j.1 + 2 ^ k, by have := j.2; omega⟩ : Fin (2 ^ (k + 1))) = j0 ↔ j = j0R := by
          simp [Fin.ext_iff, j0R]
          omega
        simp [this]
      by_cases hi : i.1 < 2 ^ k
      · simp [whtRaw, hi, hL_eq, hR_eq, hZero, ih]
      · simp [whtRaw, hi, hL_eq, hR_eq, hZero, abs_neg, ih]

/-- **Headline Theorem 2 (`thm_hqe8_walsh_hadamard_parseval_and_outlier_spreading_bound`):**
    For EVERY `k : ℕ` (`N = 2^k`) and ALL vectors `v, w : Fin (2^k) → ℝ`:
    1. Exact orthogonality / online-input-rotation invariance:
       `∑ i, whtNorm k v i * whtNorm k w i = ∑ i, v i * w i`.
    2. Exact Parseval L2 energy conservation:
       `∑ i, (whtNorm k v i)^2 = ∑ i, (v i)^2`.
    3. Exact universal `L_∞` outlier-spreading bound:
       `|whtNorm k v i| <= (1 / √(2^k)) * ∑ j, |v j|`.
    4. Exact single-spike amplitude flattening:
       for any outlier spike `M * e_{j0}`, EVERY coordinate satisfies
       `|whtNorm k (M e_{j0}) i| = |M| / √(2^k)` (an exact `8x` peak reduction at `k = 6, N = 64`). -/
theorem thm_hqe8_walsh_hadamard_parseval_and_outlier_spreading_bound :
    (∀ (k : ℕ) (v w : Fin (2 ^ k) → ℝ),
      ∑ i : Fin (2 ^ k), whtNorm k v i * whtNorm k w i = ∑ i : Fin (2 ^ k), v i * w i) ∧
    (∀ (k : ℕ) (v : Fin (2 ^ k) → ℝ),
      ∑ i : Fin (2 ^ k), (whtNorm k v i) ^ 2 = ∑ i : Fin (2 ^ k), (v i) ^ 2) ∧
    (∀ (k : ℕ) (v : Fin (2 ^ k) → ℝ) (i : Fin (2 ^ k)),
      |whtNorm k v i| ≤ (1 / Real.sqrt ((2 : ℝ) ^ k)) * ∑ j : Fin (2 ^ k), |v j|) ∧
    (∀ (k : ℕ) (j0 : Fin (2 ^ k)) (M : ℝ) (i : Fin (2 ^ k)),
      |whtNorm k (fun j => if j = j0 then M else 0) i| = |M| / Real.sqrt ((2 : ℝ) ^ k)) := by
  have hInner : ∀ (k : ℕ) (v w : Fin (2 ^ k) → ℝ),
      ∑ i : Fin (2 ^ k), whtNorm k v i * whtNorm k w i = ∑ i : Fin (2 ^ k), v i * w i := by
    intro k v w
    have hPos : (0 : ℝ) < (2 : ℝ) ^ k := by positivity
    have hSq : (Real.sqrt ((2 : ℝ) ^ k)) ^ 2 = (2 : ℝ) ^ k := Real.sq_sqrt (le_of_lt hPos)
    have hNe : (2 : ℝ) ^ k ≠ 0 := ne_of_gt hPos
    calc ∑ i : Fin (2 ^ k), whtNorm k v i * whtNorm k w i
        = ∑ i : Fin (2 ^ k),
            ((1 / Real.sqrt ((2 : ℝ) ^ k)) * (1 / Real.sqrt ((2 : ℝ) ^ k))) *
            (whtRaw k v i * whtRaw k w i) := by
          refine Finset.sum_congr rfl ?_
          intro i _
          unfold whtNorm
          ring
      _ = ((1 / Real.sqrt ((2 : ℝ) ^ k)) * (1 / Real.sqrt ((2 : ℝ) ^ k))) *
          ∑ i : Fin (2 ^ k), whtRaw k v i * whtRaw k w i := by rw [← Finset.mul_sum]
      _ = (1 / ((2 : ℝ) ^ k)) * (((2 : ℝ) ^ k) * ∑ i : Fin (2 ^ k), v i * w i) := by
          rw [whtRaw_inner k v w]
          have hInv : (1 / Real.sqrt ((2 : ℝ) ^ k)) * (1 / Real.sqrt ((2 : ℝ) ^ k)) =
              1 / ((2 : ℝ) ^ k) := by
            rw [← sq, div_pow, one_pow, hSq]
          rw [hInv]
      _ = ∑ i : Fin (2 ^ k), v i * w i := by field_simp [hNe]
  refine ⟨hInner, ?_, ?_, ?_⟩
  · intro k v
    simpa [sq] using hInner k v v
  · intro k v i
    unfold whtNorm
    have hPos : (0 : ℝ) ≤ 1 / Real.sqrt ((2 : ℝ) ^ k) := by positivity
    rw [abs_mul, abs_of_nonneg hPos]
    exact mul_le_mul_of_nonneg_left (whtRaw_abs_le_l1 k v i) hPos
  · intro k j0 M i
    unfold whtNorm
    have hPos : (0 : ℝ) ≤ 1 / Real.sqrt ((2 : ℝ) ^ k) := by positivity
    rw [abs_mul, abs_of_nonneg hPos, whtRaw_spike_abs k j0 M i]
    ring

/-! ## Section 3: Exact `[11, 6, 5]_3` Ternary Golay Orthogonality & `[[24, 1, 8]]_3` Erasure Advantage -/

/-- Parity submatrix `P` (`6 x 5`) of the systematic `[11, 6, 5]_3` ternary Golay generator `G = [I_6 | P]`. -/
def golayP : Matrix (Fin 6) (Fin 5) (ZMod 3) :=
  Matrix.of fun r c =>
    match r.1, c.1 with
    | 0, _ => 1
    | 1, 0 => 0 | 1, 1 => 1 | 1, 2 => 2 | 1, 3 => 2 | 1, 4 => 1
    | 2, 0 => 1 | 2, 1 => 0 | 2, 2 => 1 | 2, 3 => 2 | 2, 4 => 2
    | 3, 0 => 2 | 3, 1 => 1 | 3, 2 => 0 | 3, 3 => 1 | 3, 4 => 2
    | 4, 0 => 2 | 4, 1 => 2 | 4, 2 => 1 | 4, 3 => 0 | 4, 4 => 1
    | _, 0 => 1 | _, 1 => 2 | _, 2 => 2 | _, 3 => 1 | _, _ => 0

/-- Systematic generator matrix `G = [I_6 | P]` (`6 x 11`) of the `[11, 6, 5]_3` ternary Golay code. -/
def golayG : Matrix (Fin 6) (Fin 11) (ZMod 3) :=
  Matrix.of fun r c =>
    if h : c.1 < 6 then
      if r.1 = c.1 then 1 else 0
    else
      golayP r ⟨c.1 - 6, by have := c.2; omega⟩

/-- Parity-check matrix `H = [-P^T | I_5]` (`5 x 11`) of the `[11, 6, 5]_3` ternary Golay code. -/
def golayH : Matrix (Fin 5) (Fin 11) (ZMod 3) :=
  Matrix.of fun r c =>
    if h : c.1 < 6 then
      -golayP ⟨c.1, h⟩ r
    else
      if r.1 = c.1 - 6 then 1 else 0

/-- Exact codeword `m * golayG` in `(ZMod 3)^11` for message `m : Fin 6 → ZMod 3`. -/
def golayCodeword (m : Fin 6 → ZMod 3) (c : Fin 11) : ZMod 3 :=
  ∑ r : Fin 6, m r * golayG r c

/-- Exact Hamming weight of a length-11 ternary vector. -/
def hammingWeight11 (v : Fin 11 → ZMod 3) : ℕ :=
  (Finset.univ.filter fun c : Fin 11 => v c ≠ 0).card

/-- Explicit scalar formula for the Hamming weight of `golayCodeword m`, enabling fast
    kernel-checked `decide` over all `3^6 = 729` messages. -/
private def golayMsgWeight (m0 m1 m2 m3 m4 m5 : ZMod 3) : ℕ :=
  (if m0 = 0 then 0 else 1) +
  (if m1 = 0 then 0 else 1) +
  (if m2 = 0 then 0 else 1) +
  (if m3 = 0 then 0 else 1) +
  (if m4 = 0 then 0 else 1) +
  (if m5 = 0 then 0 else 1) +
  (if m0 + (m2 + (m3 * 2 + (m4 * 2 + m5))) = 0 then 0 else 1) +
  (if m0 + (m1 + (m3 + (m4 * 2 + m5 * 2))) = 0 then 0 else 1) +
  (if m0 + (m1 * 2 + (m2 + (m4 + m5 * 2))) = 0 then 0 else 1) +
  (if m0 + (m1 * 2 + (m2 * 2 + (m3 + m5))) = 0 then 0 else 1) +
  (if m0 + (m1 + (m2 * 2 + (m3 * 2 + m4))) = 0 then 0 else 1)

/-- Pure-`ℕ` modular arithmetic mirror of `golayMsgWeight`, enabling pure kernel-checked `decide`
    over all `729` codewords via `Fin 27 × Fin 27`. -/
private def golayMsgWeightNat (a0 a1 a2 a3 a4 a5 : ℕ) : ℕ :=
  (if a0 % 3 = 0 then 0 else 1) +
  (if a1 % 3 = 0 then 0 else 1) +
  (if a2 % 3 = 0 then 0 else 1) +
  (if a3 % 3 = 0 then 0 else 1) +
  (if a4 % 3 = 0 then 0 else 1) +
  (if a5 % 3 = 0 then 0 else 1) +
  (if (a0 + a2 + 2 * a3 + 2 * a4 + a5) % 3 = 0 then 0 else 1) +
  (if (a0 + a1 + a3 + 2 * a4 + 2 * a5) % 3 = 0 then 0 else 1) +
  (if (a0 + 2 * a1 + a2 + a4 + 2 * a5) % 3 = 0 then 0 else 1) +
  (if (a0 + 2 * a1 + 2 * a2 + a3 + a5) % 3 = 0 then 0 else 1) +
  (if (a0 + a1 + 2 * a2 + 2 * a3 + a4) % 3 = 0 then 0 else 1)

private lemma golayMsgWeightNat_all_nz :
    ∀ hi : Fin 27, ∀ lo : Fin 27, hi.1 * 27 + lo.1 ≠ 0 →
      5 ≤ golayMsgWeightNat
        (lo.1 % 3) ((lo.1 / 3) % 3) ((lo.1 / 9) % 3)
        (hi.1 % 3) ((hi.1 / 3) % 3) ((hi.1 / 9) % 3) := by
  decide

private lemma zmod3_val_mul2 (a : ZMod 3) : (a * 2).val = (2 * a.val) % 3 := by
  fin_cases a <;> decide

private lemma zmod3_ite_eq_zero (x : ZMod 3) :
    (if x = 0 then (0 : ℕ) else 1) = (if x.val % 3 = 0 then 0 else 1) := by
  fin_cases x <;> decide

private lemma golayMsgWeight_eq_nat (m0 m1 m2 m3 m4 m5 : ZMod 3) :
    golayMsgWeight m0 m1 m2 m3 m4 m5 =
      golayMsgWeightNat m0.val m1.val m2.val m3.val m4.val m5.val := by
  unfold golayMsgWeight golayMsgWeightNat
  have hP0 : (m0 + (m2 + (m3 * 2 + (m4 * 2 + m5)))).val % 3 =
      (m0.val + m2.val + 2 * m3.val + 2 * m4.val + m5.val) % 3 := by
    simp only [ZMod.val_add, zmod3_val_mul2]; omega
  have hP1 : (m0 + (m1 + (m3 + (m4 * 2 + m5 * 2)))).val % 3 =
      (m0.val + m1.val + m3.val + 2 * m4.val + 2 * m5.val) % 3 := by
    simp only [ZMod.val_add, zmod3_val_mul2]; omega
  have hP2 : (m0 + (m1 * 2 + (m2 + (m4 + m5 * 2)))).val % 3 =
      (m0.val + 2 * m1.val + m2.val + m4.val + 2 * m5.val) % 3 := by
    simp only [ZMod.val_add, zmod3_val_mul2]; omega
  have hP3 : (m0 + (m1 * 2 + (m2 * 2 + (m3 + m5)))).val % 3 =
      (m0.val + 2 * m1.val + 2 * m2.val + m3.val + m5.val) % 3 := by
    simp only [ZMod.val_add, zmod3_val_mul2]; omega
  have hP4 : (m0 + (m1 + (m2 * 2 + (m3 * 2 + m4)))).val % 3 =
      (m0.val + m1.val + 2 * m2.val + 2 * m3.val + m4.val) % 3 := by
    simp only [ZMod.val_add, zmod3_val_mul2]; omega
  simp only [zmod3_ite_eq_zero, hP0, hP1, hP2, hP3, hP4]

private lemma hammingWeight11_golayCodeword (m : Fin 6 → ZMod 3) :
    hammingWeight11 (golayCodeword m) = golayMsgWeight (m 0) (m 1) (m 2) (m 3) (m 4) (m 5) := by
  unfold hammingWeight11 golayCodeword golayMsgWeight
  rw [Finset.card_filter]
  simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, Fin.isValue, Fin.val_zero, Fin.val_succ,
    golayG, golayP, Matrix.of_apply]
  norm_num
  omega

/-- **Headline Theorem 3 (`thm_hqe8_golay_11_distillation_and_holographic_erasure_threshold`):**
    1. Exact `GF(3)` orthogonality `golayG * golayH^T = 0` AND genuine dual self-orthogonality
       `golayH * golayH^T = 0` (establishing `[11, 5, 6]_3 ⊆ [11, 6, 5]_3` for CSS construction).
    2. Kernel-verified exhaustive minimum distance `d >= 5`: EVERY nonzero message `m : Fin 6 → ZMod 3`
       (`728` nonzero codewords) satisfies `5 <= hammingWeight11 (golayCodeword m)`.
    3. Exact cubic magic-state distillation suppression on the imported leading term `55 * p^3`:
       for EVERY `p ∈ (0, 1 / √55)`, `55 * p^3 < p`, and at `p = 1/100`, `p / (55 * p^3) > 180`.
    4. Exact `d = 8` vs `d = 5` Pauli-plus-heralded-erasure dominance (`2 * e_P + e_E < 8` vs `< 5`),
       including explicit 3-Pauli `(3, 0)` and 7-erasure `(0, 7)` separation witnesses. -/
theorem thm_hqe8_golay_11_distillation_and_holographic_erasure_threshold :
    (golayG * golayHᵀ = 0 ∧ golayH * golayHᵀ = 0) ∧
    (∀ m : Fin 6 → ZMod 3, m ≠ 0 → 5 ≤ hammingWeight11 (golayCodeword m)) ∧
    (∀ p : ℝ, 0 < p → p ^ 2 < (1 : ℝ) / 55 → 55 * p ^ 3 < p) ∧
    ((1 : ℚ) / 100 / (55 * ((1 : ℚ) / 100) ^ 3) > 180) ∧
    ((∀ eP eE : ℕ, 2 * eP + eE < 5 → 2 * eP + eE < 8) ∧
      (2 * 3 + 0 < 8 ∧ ¬ (2 * 3 + 0 < 5)) ∧
      (2 * 0 + 7 < 8 ∧ ¬ (2 * 0 + 7 < 5))) := by
  refine ⟨⟨?_, ?_⟩, ?_, ?_, ?_, ?_⟩
  · ext r c
    fin_cases r <;> fin_cases c <;> decide
  · ext r c
    fin_cases r <;> fin_cases c <;> decide
  · intro m hm
    rw [hammingWeight11_golayCodeword, golayMsgWeight_eq_nat]
    let a0 := (m 0).val
    let a1 := (m 1).val
    let a2 := (m 2).val
    let a3 := (m 3).val
    let a4 := (m 4).val
    let a5 := (m 5).val
    have ha0 : a0 < 3 := (m 0).val_lt
    have ha1 : a1 < 3 := (m 1).val_lt
    have ha2 : a2 < 3 := (m 2).val_lt
    have ha3 : a3 < 3 := (m 3).val_lt
    have ha4 : a4 < 3 := (m 4).val_lt
    have ha5 : a5 < 3 := (m 5).val_lt
    let loVal : ℕ := a0 + 3 * a1 + 9 * a2
    let hiVal : ℕ := a3 + 3 * a4 + 9 * a5
    have hLoLt : loVal < 27 := by omega
    have hHiLt : hiVal < 27 := by omega
    have hNz : hiVal * 27 + loVal ≠ 0 := by
      intro h0
      have hz0 : a0 = 0 := by omega
      have hz1 : a1 = 0 := by omega
      have hz2 : a2 = 0 := by omega
      have hz3 : a3 = 0 := by omega
      have hz4 : a4 = 0 := by omega
      have hz5 : a5 = 0 := by omega
      apply hm
      funext r
      fin_cases r
      · exact (ZMod.val_eq_zero (m 0)).mp hz0
      · exact (ZMod.val_eq_zero (m 1)).mp hz1
      · exact (ZMod.val_eq_zero (m 2)).mp hz2
      · exact (ZMod.val_eq_zero (m 3)).mp hz3
      · exact (ZMod.val_eq_zero (m 4)).mp hz4
      · exact (ZMod.val_eq_zero (m 5)).mp hz5
    have hStep := golayMsgWeightNat_all_nz ⟨hiVal, hHiLt⟩ ⟨loVal, hLoLt⟩ hNz
    have hd0 : loVal % 3 = a0 := by omega
    have hd1 : (loVal / 3) % 3 = a1 := by omega
    have hd2 : (loVal / 9) % 3 = a2 := by omega
    have hd3 : hiVal % 3 = a3 := by omega
    have hd4 : (hiVal / 3) % 3 = a4 := by omega
    have hd5 : (hiVal / 9) % 3 = a5 := by omega
    rw [hd0, hd1, hd2, hd3, hd4, hd5] at hStep
    exact hStep
  · intro p hp hsq
    have hmul : 55 * p ^ 2 < 1 := by linarith
    nlinarith
  · norm_num
  · refine ⟨?_, by omega, by omega⟩
    intro eP eE h
    omega

/-! ## Section 4: QPU Breakeven Monotonicity, Binary-vs-Native Penalty & 4D Single-Shot Overhead -/

/-- Calibrated circuit-level QEC logical error rate `c * (p / p_th)^m` (for `m = (d+1)/2 >= 2`). -/
noncomputable def qecPowerErr (c pTh p : ℝ) (m : ℕ) : ℝ := c * (p / pTh) ^ m

/-- **Headline Theorem 4 (`thm_hqe8_qpu_breakeven_monotonicity_and_surface_overhead_advantage`):**
    1. Strict monotonicity of `qecPowerErr c pTh p m` in `p > 0` for any `c > 0`, `pTh > 0`, `m >= 1`.
    2. Strict breakeven uniqueness: for `m >= 2`, the error-suppression ratio
       `qecPowerErr c pTh p m / p = c * p^(m - 1) / pTh^m` is strictly increasing on `p > 0`, so
       at most ONE positive breakeven threshold `p^* > 0` satisfies `qecPowerErr c pTh p^* m = p^*`,
       with `qecPowerErr < p` strictly below `p^*` and `qecPowerErr > p` strictly above `p^*`.
    3. Binary-vs-native qutrit compilation survival penalty: for EVERY `p ∈ (0, 1)` and EVERY
       expansion factor `m >= 2` (in particular `m = 28` for zero-leakage `sum3_qutrit`),
       `(1 - p)^m < 1 - p` and `1 - (1 - p)^m > p`, strictly degrading the circuit fault rate.
    4. Exact 4D single-shot `[[48, 8, 4]]_3` (`48` data + `48` syndrome ancilla = `96` physical
       qutrits, `k = 8` logical qutrits, `1` syndrome round) vs matched `d = 7` rotated surface code
       (`49` data + `48` ancilla = `97` physical qubits, `k = 1`, `7` syndrome rounds):
       `(48 + 48) / 8 = 12` physical qutrits per logical qutrit (strictly `> 8x` lower than `97 / 1`),
       and `((48 + 48) * 1) / 8 = 12` qudit-rounds per logical qutrit vs `(49 + 48) * 7 = 679`
       (`> 56x` spacetime reduction; even under `2x` binary-qubit embedding `192 / 8 = 24` qubits
       per logical qutrit yields `> 4x` spatial and `> 28x` spacetime reduction). -/
theorem thm_hqe8_qpu_breakeven_monotonicity_and_surface_overhead_advantage :
    (∀ c pTh p1 p2 : ℝ, ∀ m : ℕ, 0 < c → 0 < pTh → 1 ≤ m → 0 < p1 → p1 < p2 →
      qecPowerErr c pTh p1 m < qecPowerErr c pTh p2 m) ∧
    (∀ c pTh pStar p : ℝ, ∀ m : ℕ, 0 < c → 0 < pTh → 2 ≤ m → 0 < pStar → 0 < p →
      qecPowerErr c pTh pStar m = pStar →
      (p < pStar → qecPowerErr c pTh p m < p) ∧
      (pStar < p → p < qecPowerErr c pTh p m)) ∧
    (∀ p : ℝ, ∀ m : ℕ, 0 < p → p < 1 → 2 ≤ m → (1 - p) ^ m < 1 - p) ∧
    ((((48 : ℚ) + 48) / 8 < ((49 : ℚ) + 48) / 1 / 8) ∧
      (((48 : ℚ) + 48) * 1 / 8 * 56 < ((49 : ℚ) + 48) * 7) ∧
      ((192 : ℚ) * 1 / 8 * 28 < ((49 : ℚ) + 48) * 7)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro c pTh p1 p2 m hc hpTh hm hp1 hlt
    unfold qecPowerErr
    have hdiv : p1 / pTh < p2 / pTh := div_lt_div_of_pos_right hlt hpTh
    have hnn : 0 ≤ p1 / pTh := le_of_lt (div_pos hp1 hpTh)
    have hpow : (p1 / pTh) ^ m < (p2 / pTh) ^ m := by
      exact pow_lt_pow_left₀ hdiv hnn (by omega)
    exact mul_lt_mul_of_pos_left hpow hc
  · intro c pTh pStar p m hc hpTh hm hpStar hp hEq
    have hStep : ∀ a b : ℝ, 0 < a → a < b →
        qecPowerErr c pTh a m / a < qecPowerErr c pTh b m / b := by
      intro a b ha hab
      unfold qecPowerErr
      have hm1 : 1 ≤ m - 1 := by omega
      have hrewrite : ∀ x : ℝ, 0 < x →
          c * (x / pTh) ^ m / x = (c / pTh ^ m) * x ^ (m - 1) := by
        intro x hx
        rw [div_pow]
        have hxNe : x ≠ 0 := ne_of_gt hx
        have hpNe : pTh ^ m ≠ 0 := pow_ne_zero m (ne_of_gt hpTh)
        have hxm : x ^ m = x ^ (m - 1) * x := by
          rw [← pow_succ, Nat.sub_add_cancel (by omega)]
        rw [hxm]
        field_simp [hxNe, hpNe]
      rw [hrewrite a ha, hrewrite b (lt_trans ha hab)]
      have hCoef : 0 < c / pTh ^ m := div_pos hc (pow_pos hpTh m)
      have hPow : a ^ (m - 1) < b ^ (m - 1) := pow_lt_pow_left₀ hab (le_of_lt ha) (by omega)
      exact mul_lt_mul_of_pos_left hPow hCoef
    have hOne : qecPowerErr c pTh pStar m / pStar = 1 := by
      rw [hEq, div_self (ne_of_gt hpStar)]
    constructor
    · intro hlt
      have hlt1 : qecPowerErr c pTh p m / p < 1 := hOne ▸ hStep p pStar hp hlt
      exact (div_lt_one hp).mp hlt1
    · intro hgt
      have hgt1 : 1 < qecPowerErr c pTh p m / p := hOne ▸ hStep pStar p hpStar hgt
      exact (one_lt_div hp).mp hgt1
  · intro p m hp hp1 hm
    have h0 : 0 < 1 - p := by linarith
    have hlt1 : 1 - p < 1 := by linarith
    have hpow_le : (1 - p) ^ (m - 1) < 1 := pow_lt_one₀ (le_of_lt h0) hlt1 (by omega)
    have hmul : (1 - p) ^ (m - 1) * (1 - p) < 1 * (1 - p) :=
      mul_lt_mul_of_pos_right hpow_le h0
    rw [← pow_succ, Nat.sub_add_cancel (by omega), one_mul] at hmul
    exact hmul
  · norm_num

/-! ## Section 5: Exact 4-Qutrit `U_*` Gauge-Pocket Kraus Acceptance & Post-Selection Fidelity Gain -/

/-- Exact gauge-invariant syndrome acceptance probability `Tr(P_G E^{\otimes 4}(|0_L><0_L|))`
    for the 4-qutrit `U_*` gauge pocket under independent per-qutrit depolarizing rate `q`. -/
noncomputable def uStarAccept (q : ℝ) : ℝ := (1 - 2 * q / 3) ^ 4 + 2 * (q / 3) ^ 4

/-- Exact raw state fidelity `<0_L | E^{\otimes 4}(|0_L><0_L|) | 0_L>` before syndrome detection. -/
noncomputable def uStarRawFidelity (q : ℝ) : ℝ := (uStarAccept q + 2 * (1 - q) ^ 4) / 3

/-- Exact post-selected fidelity inside the gauge-invariant subspace (`p_m = 0` ideal readout limit). -/
noncomputable def uStarPostFidelity (q : ℝ) : ℝ := uStarRawFidelity q / uStarAccept q

/-- **Headline Theorem 5 (`thm_hqe8_u_star_gauge_pocket_kraus_trace_and_postselection_suppression`):**
    For the 4-qutrit `U_*` gauge pocket (`[[4, 1, 2]]_3`) under independent per-qutrit qutrit
    depolarizing noise `q`:
    1. Exact normalization at zero noise: `uStarAccept 0 = 1`, `uStarRawFidelity 0 = 1`,
       `uStarPostFidelity 0 = 1`.
    2. Strict positivity & strict sub-unity of acceptance: for EVERY `q ∈ (0, 3/4]`,
       `0 < uStarAccept q` and `uStarAccept q < 1`.
    3. Strict post-selection fidelity advantage: for EVERY `q ∈ (0, 3/4]`,
       `uStarRawFidelity q < uStarPostFidelity q` (equivalently `1 - F_post < 1 - F_raw`).
    4. Exact small-noise `4x` error-slope reduction identity:
       - Raw infidelity: `1 - uStarRawFidelity q = (32 / 9) * q - (44 / 9) * q^2 + (248 / 81) * q^3 - (20 / 27) * q^4`
       - Post-selected numerator: `uStarAccept q - uStarRawFidelity q = (2 / 3) * (uStarAccept q - (1 - q)^4)`
         with exact linear term `(8 / 9) * q` (an exact `4x` reduction from `(32 / 9) * q`). -/
theorem thm_hqe8_u_star_gauge_pocket_kraus_trace_and_postselection_suppression :
    (uStarAccept 0 = 1 ∧ uStarRawFidelity 0 = 1 ∧ uStarPostFidelity 0 = 1) ∧
    (∀ q : ℝ, 0 < q → q ≤ 3 / 4 →
      0 < uStarAccept q ∧ uStarAccept q < 1 ∧ uStarRawFidelity q < uStarPostFidelity q) ∧
    (∀ q : ℝ,
      1 - uStarRawFidelity q =
        (32 / 9 : ℝ) * q - (44 / 9) * q ^ 2 + (248 / 81) * q ^ 3 - (20 / 27) * q ^ 4 ∧
      uStarAccept q - uStarRawFidelity q =
        (8 / 9 : ℝ) * q - (20 / 9) * q ^ 2 + (152 / 81) * q ^ 3 - (14 / 27) * q ^ 4) := by
  refine ⟨?_, ?_, ?_⟩
  · unfold uStarPostFidelity uStarRawFidelity uStarAccept
    norm_num
  · intro q hq0 hq34
    have hAccPos : 0 < uStarAccept q := by
      unfold uStarAccept
      have h1 : 0 < 1 - 2 * q / 3 := by linarith
      have h2 : 0 < q / 3 := by linarith
      positivity
    have hAccLt1 : uStarAccept q < 1 := by
      unfold uStarAccept
      -- Exact polynomial factorization: 1 - uStarAccept q = (q/81) * (216 - 216*q + 96*q^2 - 18*q^3)
      have hPoly : 1 - ((1 - 2 * q / 3) ^ 4 + 2 * (q / 3) ^ 4) =
          (q / 81) * (216 * (1 - q) + 96 * q ^ 2 - 18 * q ^ 3) := by ring
      have hInner : 0 < 216 * (1 - q) + 96 * q ^ 2 - 18 * q ^ 3 := by
        have hq2 : 0 ≤ q ^ 2 := sq_nonneg q
        have hTerm1 : 54 ≤ 216 * (1 - q) := by linarith
        have hTerm2 : 0 ≤ q ^ 2 * (96 - 18 * q) := by nlinarith
        nlinarith
      have hDiffPos : 0 < 1 - ((1 - 2 * q / 3) ^ 4 + 2 * (q / 3) ^ 4) := by
        rw [hPoly]
        exact mul_pos (by linarith) hInner
      linarith
    have hRawPos : 0 < uStarRawFidelity q := by
      unfold uStarRawFidelity
      have h1 : 0 < 1 - q := by linarith
      positivity
    have hPostGt : uStarRawFidelity q < uStarPostFidelity q := by
      unfold uStarPostFidelity
      rw [lt_div_iff₀ hAccPos]
      have hmul : uStarRawFidelity q * uStarAccept q < uStarRawFidelity q * 1 :=
        mul_lt_mul_of_pos_left hAccLt1 hRawPos
      simpa using hmul
    exact ⟨hAccPos, hAccLt1, hPostGt⟩
  · intro q
    unfold uStarRawFidelity uStarAccept
    constructor <;> ring

end RealHardwareNoiseQPUBreakevenAndE8LLMQuantization
end Vibe
