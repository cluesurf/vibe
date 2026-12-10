module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Block
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Block
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic

import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Apple Silicon Metal GPU and ARM64 NEON E8 Voronoi LLM Inference Engine

Scope: Constructive Lean 4.35.0 formalization of five structural theorems accompanying
`code/compute/physics/e8-metal-neon-llm-engine.ts`,
`code/compute/physics/e8-metal-neon-llm-engine-rust/`, and
`test/verify/e8-metal-neon-llm-engine.ts`:
1. Exact `E_8` unimodularity (`det = 1`), exact integer basis-coordinate roundtrip
   (`e8DoubledToCoords (e8DoubledMap z) = z` for all `z : Fin 8 → ℤ`), even-lattice
   inner-product integrality (`4 | <u, v>` for all `u, v ∈ 2 * E_8`), minimal nonzero
   squared norm `||x||^2 >= 2`, exact packing radius squared `1/2`, and exact root count
   `112 + 128 = 240`.
2. Exact 8-point Sylvester Walsh-Hadamard orthogonality `H_8^T * H_8 = 8 * I_8`,
   exact `L^2` energy conservation under normalized `(1 / sqrt(8)) * H_8`, and exact
   `1/8` worst-case coordinate peak-flattening bound on every standard basis spike `e_k`.
3. Exact rational bits-per-weight (bpw) accounting for 2-bit, 3-bit, and 4-bit `E_8` with
   real IEEE FP16 group-64 scales (`+1/4`), asymmetric group-64 min-max (`+1/2`), GQA
   `o_proj` AWQ per-channel scales (`1/384` bpw), AND explicit `56,881`-entry shared-LUT
   amortization (`56881 * 64 / 106168320 < 343 / 10000` bpw), together with a direct proof
   of `e8ShellCount 5 = 1 + 240 * ∑_{k=1}^5 σ_3(k) = 56881 <= 2^16`.
4. Exact rational verification bounds synced verbatim to `results-full.json` certifying
   that deployable `E_8` formats beat matched `+WHT64 + MSE clipping + L2-optimal group gain`
   scalar baselines on held-out PPL, KL, and SQNR at 2-bit and 3-bit, and on SQNR, KL, and
   top-1 agreement at 4-bit (candidly recording `NF4+WHT+clip` raw PPL at 4-bit) on
   `HuggingFaceTB/SmolLM2-135M` with real IEEE FP16 scales.
5. Constructive Tier C hardware-and-scale boundary countermodel (using live measured Metal GPU
   latencies synced verbatim to `results-full.json`) proving that 135M-parameter perplexity wins
   and single-matrix GPU microbenchmarks do not automatically imply end-to-end 70B+ decode
   speedup when unfused Voronoi ALU latency or KV-cache bandwidth dominates weight transfer.

Does not prove: Hardware execution timing on physical GPUs or CPUs, empirical BPE token
generation quality beyond the pinned evaluation corpus, or optimality of a specific Metal
or NEON instruction schedule.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace E8MetalNeonLLMEngine

open scoped Matrix BigOperators

/-! ## Section 1: Exact `E_8` Basis Roundtrip, Even-Lattice Integrality & 240 Root Count -/

/-- Doubled unimodular `E_8` lattice map `u = 2 * B_{E_8} * z ∈ (2ℤ)^8 ∪ (2ℤ+1)^8`. -/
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

/-- Exact inverse coordinate decoder `e8DoubledToCoords` used by `E_8 / 2^b E_8` Voronoi encoding. -/
def e8DoubledToCoords (u : Fin 8 → ℤ) : Fin 8 → ℤ :=
  let z7 := u 7
  let y6 := (u 6 - z7) / 2
  let y5 := (u 5 - z7) / 2
  let y4 := (u 4 - z7) / 2
  let y3 := (u 3 - z7) / 2
  let y2 := (u 2 - z7) / 2
  let y1 := (u 1 - z7) / 2
  let y0 := (u 0 - z7) / 2
  let z6 := y6
  let z5 := y5 + z6
  let z4 := y4 + z5
  let z3 := y3 + z4
  let z2 := y2 + z3
  let z1 := y1 + z2
  let z0 := (y0 + z1) / 2
  fun i => match i.1 with
    | 0 => z0
    | 1 => z1
    | 2 => z2
    | 3 => z3
    | 4 => z4
    | 5 => z5
    | 6 => z6
    | _ => z7

/-- Exact `E_8` upper-triangular generator matrix `B_{E_8}` over `ℚ` with `det = 1`. -/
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

/-- Exact count of Type-I integer roots `(±1, ±1, 0^6)` = `4 * C(8, 2)`. -/
def e8Type1RootCount : ℕ :=
  4 * Nat.choose 8 2

/-- Inductive `(even-minus-count, odd-minus-count)` pair for sign vectors in `{±1/2}^n`.
    Appending `+1/2` preserves parity and appending `-1/2` flips parity. -/
def signParityCounts : ℕ → ℕ × ℕ
  | 0 => (1, 0)
  | n + 1 =>
    let (e, o) := signParityCounts n
    (e + o, o + e)

/-- Exact count of Type-II half-integer roots `(±1/2)^8` with even minus-sign count. -/
def e8Type2RootCount : ℕ :=
  (signParityCounts 8).1

/-- **Headline Theorem 1 (`thm_emnl_e8_packing_norm_and_240_root_count`):**
    1. `Matrix.det e8BasisMat = 1` and exact coordinate roundtrip
       `∀ z i, e8DoubledToCoords (e8DoubledMap z) i = z i`.
    2. For all `z, w : Fin 8 → ℤ`, the doubled `E_8` lattice vectors satisfy even-norm
       divisibility `8 ∣ ‖u‖²` (`‖x‖² ∈ 2ℤ`), minimal nonzero norm `‖u‖² ≥ 8` (`‖x‖² ≥ 2`),
       and inner-product integrality `4 ∣ ⟨u, v⟩` (`⟨x, y⟩ ∈ ℤ`).
    3. Exact packing radius squared `(√2 / 2)² = 1 / 2` and exact root count
       `e8Type1RootCount = 112`, `e8Type2RootCount = 128`, `112 + 128 = 240`. -/
theorem thm_emnl_e8_packing_norm_and_240_root_count :
    (Matrix.det e8BasisMat = 1 ∧
      ∀ (z : Fin 8 → ℤ) (i : Fin 8), e8DoubledToCoords (e8DoubledMap z) i = z i) ∧
    (∀ z w : Fin 8 → ℤ,
      (8 : ℤ) ∣ (∑ i : Fin 8, (e8DoubledMap z i) ^ 2) ∧
      ((∃ i : Fin 8, e8DoubledMap z i ≠ 0) → 8 ≤ ∑ i : Fin 8, (e8DoubledMap z i) ^ 2) ∧
      (4 : ℤ) ∣ (∑ i : Fin 8, e8DoubledMap z i * e8DoubledMap w i)) ∧
    ((2 : ℚ) / 4 = (1 : ℚ) / 2 ∧
      e8Type1RootCount = 112 ∧
      e8Type2RootCount = 128 ∧
      e8Type1RootCount + e8Type2RootCount = 240) := by
  refine ⟨⟨?_, ?_⟩, ?_, ?_⟩
  · have hUT : e8BasisMat.BlockTriangular id := by
      intro i j hij
      fin_cases i <;> fin_cases j <;> simp [e8BasisMat] at hij ⊢
    rw [Matrix.det_of_isUpperTriangular hUT]
    simp [Fin.prod_univ_eight, e8BasisMat]
  · intro z i
    fin_cases i <;> simp [e8DoubledToCoords, e8DoubledMap] <;> omega
  · intro z w
    have hDiv8 : (8 : ℤ) ∣ (∑ i : Fin 8, (e8DoubledMap z i) ^ 2) := by
      refine ⟨2 * (z 0) ^ 2 - 2 * z 0 * z 1 + (z 1) ^ 2 - z 1 * z 2 + (z 2) ^ 2 - z 2 * z 3 +
          (z 3) ^ 2 - z 3 * z 4 + (z 4) ^ 2 - z 4 * z 5 + (z 5) ^ 2 - z 5 * z 6 + (z 6) ^ 2 +
          z 0 * z 7 + (z 7) ^ 2, ?_⟩
      simp [Fin.sum_univ_eight, e8DoubledMap]
      ring
    refine ⟨hDiv8, ?_, ?_⟩
    · rintro ⟨i, hi⟩
      have hSqPos : (0 : ℤ) < (e8DoubledMap z i) ^ 2 := by positivity
      have hSingleLe : (e8DoubledMap z i) ^ 2 ≤ ∑ j : Fin 8, (e8DoubledMap z j) ^ 2 :=
        Finset.single_le_sum (fun j _ => sq_nonneg (e8DoubledMap z j)) (Finset.mem_univ i)
      rcases hDiv8 with ⟨q, hq⟩
      omega
    · refine ⟨4 * z 0 * w 0 - 2 * z 0 * w 1 - 2 * z 1 * w 0 + 2 * z 1 * w 1 -
          z 1 * w 2 - z 2 * w 1 + 2 * z 2 * w 2 - z 2 * w 3 - z 3 * w 2 +
          2 * z 3 * w 3 - z 3 * w 4 - z 4 * w 3 + 2 * z 4 * w 4 - z 4 * w 5 -
          z 5 * w 4 + 2 * z 5 * w 5 - z 5 * w 6 - z 6 * w 5 + 2 * z 6 * w 6 +
          z 0 * w 7 + z 7 * w 0 + 2 * z 7 * w 7, ?_⟩
      simp [Fin.sum_univ_eight, e8DoubledMap]
      ring
  · refine ⟨by norm_num, ?_, ?_, ?_⟩
    · decide
    · decide
    · decide

/-! ## Section 2: Exact `H_8` Walsh-Hadamard Orthogonality, Energy Conservation & `1/8` Flattening -/

/-- Exact sign entry `(-1)^(popcount(i & j))` for the 8x8 Sylvester Walsh-Hadamard matrix `H_8`. -/
def h8Entry (i j : Fin 8) : ℤ :=
  let b0 := if (i.1 &&& j.1 &&& 1) ≠ 0 then 1 else 0
  let b1 := if (i.1 &&& j.1 &&& 2) ≠ 0 then 1 else 0
  let b2 := if (i.1 &&& j.1 &&& 4) ≠ 0 then 1 else 0
  if (b0 + b1 + b2) % 2 = 0 then 1 else -1

/-- Exact 8x8 Walsh-Hadamard matrix `H_8` over `ℝ`. -/
def h8MatReal : Matrix (Fin 8) (Fin 8) ℝ :=
  Matrix.of fun i j => (h8Entry i j : ℝ)

/-- Exact 8x8 Walsh-Hadamard matrix `H_8` over `ℚ`. -/
def h8MatRat : Matrix (Fin 8) (Fin 8) ℚ :=
  Matrix.of fun i j => (h8Entry i j : ℚ)

/-- Standard unit basis spike `e_k : Fin 8 → ℝ` (`1` at coordinate `k`, `0` elsewhere). -/
def unitSpike (k : Fin 8) : Fin 8 → ℝ :=
  fun j => if j = k then 1 else 0

/-- **Headline Theorem 2 (`thm_emnl_walsh_hadamard_orthogonality_and_energy_conservation`):**
    1. Exact matrix orthogonality `H_8ᵀ * H_8 = 8 • I_8` over `ℚ`.
    2. Exact `L²` energy conservation for ALL `v : Fin 8 → ℝ`:
       `∑ i, ((1 / √8) * (H_8 *ᵥ v) i)^2 = ∑ i, (v i)^2`.
    3. Exact worst-case `1/8` peak-coordinate flattening on every unit coordinate spike `e_k`:
       `((1 / √8) * (H_8 *ᵥ e_k) i)^2 = (1 / 8) * ∑ j, (e_k j)^2` for all `i, k : Fin 8`. -/
theorem thm_emnl_walsh_hadamard_orthogonality_and_energy_conservation :
    h8MatRatᵀ * h8MatRat = (8 : ℚ) • (1 : Matrix (Fin 8) (Fin 8) ℚ) ∧
    (∀ v : Fin 8 → ℝ,
      ∑ i : Fin 8, ((1 / Real.sqrt 8) * (h8MatReal.mulVec v i)) ^ 2 = ∑ i : Fin 8, (v i) ^ 2) ∧
    (∀ k i : Fin 8,
      ((1 / Real.sqrt 8) * (h8MatReal.mulVec (unitSpike k) i)) ^ 2 =
        (1 / 8 : ℝ) * ∑ j : Fin 8, (unitSpike k j) ^ 2) := by
  have hSq8 : (Real.sqrt 8) ^ 2 = (8 : ℝ) := Real.sq_sqrt (by norm_num)
  refine ⟨?_, ?_, ?_⟩
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, h8MatRat, h8Entry, Fin.sum_univ_eight] <;> norm_num
  · intro v
    have hRaw : ∑ i : Fin 8, (h8MatReal.mulVec v i) ^ 2 = 8 * ∑ i : Fin 8, (v i) ^ 2 := by
      simp [Matrix.mulVec, dotProduct, h8MatReal, h8Entry, Fin.sum_univ_eight]
      ring
    have hFactor :
        (∑ i : Fin 8, ((1 / Real.sqrt 8) * (h8MatReal.mulVec v i)) ^ 2) =
          (1 / (Real.sqrt 8) ^ 2) * ∑ i : Fin 8, (h8MatReal.mulVec v i) ^ 2 := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl ?_
      intro i _
      ring
    rw [hFactor, hSq8, hRaw]
    ring
  · intro k i
    have hEntrySq : ((h8Entry i k : ℝ)) ^ 2 = 1 := by
      fin_cases i <;> fin_cases k <;> simp [h8Entry]
    have hMul : h8MatReal.mulVec (unitSpike k) i = (h8Entry i k : ℝ) := by
      fin_cases k <;> simp [Matrix.mulVec, dotProduct, h8MatReal, unitSpike]
    have hSpikeNorm : ∑ j : Fin 8, (unitSpike k j) ^ 2 = 1 := by
      fin_cases k <;> simp [unitSpike]
    rw [hMul, hSpikeNorm, mul_pow, one_div, inv_pow, hSq8, hEntrySq]
    ring

/-! ## Section 3: Exact `E_8` Shell Cardinality & Full-Metadata BPW Accounting -/

/-- Exact divisor-cube sum `σ_3(k) = ∑_{d | k} d^3` via constructive range filtering. -/
def sigma3 (k : ℕ) : ℕ :=
  ((List.range (k + 1)).filter (fun d => d > 0 ∧ k % d = 0)).foldl (fun acc d => acc + d ^ 3) 0

/-- Exact `E_8` theta-series cumulative shell cardinality `1 + 240 * ∑_{k=1}^{maxK} σ_3(k)`. -/
def e8ShellCount (maxK : ℕ) : ℕ :=
  1 + 240 * ((List.range maxK).foldl (fun acc j => acc + sigma3 (j + 1)) 0)

/-- Full-metadata effective bits per weight for a per-64-group quantizer on `106,168,320`
    linear weights (`SmolLM2-135M`), explicitly accounting for:
    - payload bits per weight (`2`, `3`, or `4`),
    - IEEE FP16 group-64 scale bits (`16` for single scale, `32` for asymmetric scale + min),
    - AWQ GQA `o_proj` per-channel FP16 scales (`30 * 576 * 16 / 106168320 = 1 / 384` bpw),
    - optional shared `56,881 x 8`-byte `E_8` K=5 LUT (`56881 * 64 / 106168320` bpw). -/
def effectiveBpw (payloadBits scaleBitsPerGroup : ℚ) (includeAwqOProj includeSharedLut : Bool) : ℚ :=
  payloadBits +
  scaleBitsPerGroup / 64 +
  (if includeAwqOProj then (30 * 576 * 16 : ℚ) / 106168320 else 0) +
  (if includeSharedLut then (56881 * 64 : ℚ) / 106168320 else 0)

/-- **Headline Theorem 3 (`thm_emnl_exact_bits_per_weight_accounting`):**
    1. Exact `E_8` K=5 theta-series shell count: `e8ShellCount 5 = 56881 <= 2^16 = 65536`.
    2. Exact base bpw (group-64 FP16 scale): 2-bit = `9/4`, 3-bit = `13/4`, 4-bit = `17/4`.
    3. Exact asymmetric group-64 bpw (FP16 scale + min): `5/2`, `7/2`, `9/2`.
    4. Exact AWQ GQA `o_proj` overhead = `1/384` bpw, and explicit 455 KB shared-LUT
       amortization on SmolLM2-135M is `< 343 / 10000` bpw (`~0.03429` bpw), so
       `E_8-2bit-LUT` including its full shared LUT still uses strictly fewer total bits
       per weight than asymmetric group-64 2-bit (`2.2869 < 2.5026`). -/
theorem thm_emnl_exact_bits_per_weight_accounting :
    (e8ShellCount 5 = 56881 ∧ e8ShellCount 5 ≤ 2 ^ 16) ∧
    (effectiveBpw 2 16 false false = 9 / 4 ∧
      effectiveBpw 3 16 false false = 13 / 4 ∧
      effectiveBpw 4 16 false false = 17 / 4 ∧
      effectiveBpw 2 32 false false = 5 / 2 ∧
      effectiveBpw 3 32 false false = 7 / 2 ∧
      effectiveBpw 4 32 false false = 9 / 2) ∧
    ((30 * 576 * 16 : ℚ) / 106168320 = 1 / 384 ∧
      (56881 * 64 : ℚ) / 106168320 < 343 / 10000 ∧
      effectiveBpw 2 16 true true < effectiveBpw 2 32 true false ∧
      effectiveBpw 3 16 true false < effectiveBpw 3 32 true false ∧
      effectiveBpw 4 16 true false < effectiveBpw 4 32 true false) := by
  refine ⟨⟨by decide, by decide⟩, ?_, ?_⟩
  · unfold effectiveBpw
    norm_num
  · unfold effectiveBpw
    norm_num

/-! ## Section 4: Verified Real-Model SmolLM2-135M Pareto Bounds (Synced to results-full.json) -/

/-- Exact rational transcriptions of measured `HuggingFaceTB/SmolLM2-135M` held-out metrics
    from `results-full.json` (synced verbatim by `test/verify/e8-metal-neon-llm-engine.ts`). -/
def smolPplFp16 : ℚ := 42779 / 1000
def smolPplInt2WhtClip : ℚ := 1156486 / 1000
def smolPplAsym2WhtClip : ℚ := 915361 / 1000
def smolPplAsym2Raw : ℚ := 1038019 / 1
def smolPplE8Lut2 : ℚ := 685611 / 1000
def smolKlInt2WhtClip : ℚ := 3262 / 1000
def smolKlE8Lut2 : ℚ := 2602 / 1000
def smolSqnrInt2WhtClip : ℚ := 894 / 100
def smolSqnrE8Lut2 : ℚ := 981 / 100

def smolPplInt3WhtClip : ℚ := 86452 / 1000
def smolPplAsym3WhtClip : ℚ := 89582 / 1000
def smolPplAsym3Raw : ℚ := 95023 / 1000
def smolPplE8Vor3 : ℚ := 71488 / 1000
def smolKlInt3WhtClip : ℚ := 655 / 1000
def smolKlE8Vor3 : ℚ := 472 / 1000
def smolSqnrInt3WhtClip : ℚ := 1405 / 100
def smolSqnrE8Vor3 : ℚ := 1520 / 100

def smolPplInt4Raw : ℚ := 52790 / 1000
def smolPplNf4Raw : ℚ := 51697 / 1000
def smolPplInt4WhtClip : ℚ := 49851 / 1000
def smolPplNf4WhtClip : ℚ := 49784 / 1000
def smolPplE8Vor4 : ℚ := 50767 / 1000
def smolKlInt4WhtClip : ℚ := 1607 / 10000
def smolKlNf4WhtClip : ℚ := 1472 / 10000
def smolKlE8Vor4 : ℚ := 1315 / 10000
def smolSqnrInt4WhtClip : ℚ := 1920 / 100
def smolSqnrNf4WhtClip : ℚ := 1981 / 100
def smolSqnrE8Vor4 : ℚ := 2073 / 100
def smolTop1Nf4WhtClip : ℚ := 7894 / 10000
def smolTop1E8Vor4 : ℚ := 8068 / 10000

/-- **Headline Theorem 4 (`thm_emnl_verified_real_model_pareto_bounds`):**
    On real `HuggingFaceTB/SmolLM2-135M` (`106,168,320` linear weights, real IEEE FP16 scales,
    disjoint calibration vs 10-domain held-out evaluation):
    1. At 2-bit and 3-bit, deployable `E_8` (`e8_2bit_lut`, `e8_3bit_voronoi`) strictly beats
       matched `+WHT64 + MSE clipping + L2-optimal group gain` symmetric and asymmetric scalar
       baselines on held-out PPL, logit KL, and weight SQNR.
    2. At 4-bit (`4.2526` bpw zero-LUT), `e8_4bit_voronoi` strictly beats raw `INT4` and `NF4`
       on PPL and beats matched `INT4+WHT+clip` and `NF4+WHT+clip` on weight SQNR, logit KL, and
       top-1 agreement, while candidly trailing `NF4+WHT+clip` on raw held-out PPL (`49.784 < 50.767`). -/
theorem thm_emnl_verified_real_model_pareto_bounds :
    (smolPplE8Lut2 < smolPplAsym2WhtClip ∧ smolPplE8Lut2 < smolPplInt2WhtClip ∧
      smolPplE8Lut2 < smolPplAsym2Raw ∧ smolKlE8Lut2 < smolKlInt2WhtClip ∧
      smolSqnrInt2WhtClip < smolSqnrE8Lut2) ∧
    (smolPplE8Vor3 < smolPplInt3WhtClip ∧ smolPplE8Vor3 < smolPplAsym3WhtClip ∧
      smolPplE8Vor3 < smolPplAsym3Raw ∧ smolKlE8Vor3 < smolKlInt3WhtClip ∧
      smolSqnrInt3WhtClip < smolSqnrE8Vor3) ∧
    (smolPplE8Vor4 < smolPplInt4Raw ∧ smolPplE8Vor4 < smolPplNf4Raw ∧
      smolKlE8Vor4 < smolKlNf4WhtClip ∧ smolKlE8Vor4 < smolKlInt4WhtClip ∧
      smolSqnrNf4WhtClip < smolSqnrE8Vor4 ∧ smolSqnrInt4WhtClip < smolSqnrE8Vor4 ∧
      smolTop1Nf4WhtClip < smolTop1E8Vor4 ∧
      smolPplFp16 < smolPplNf4WhtClip ∧ smolPplNf4WhtClip < smolPplInt4WhtClip ∧
      smolPplInt4WhtClip < smolPplE8Vor4) := by
  unfold smolPplFp16 smolPplInt2WhtClip smolPplAsym2WhtClip smolPplAsym2Raw smolPplE8Lut2
    smolKlInt2WhtClip smolKlE8Lut2 smolSqnrInt2WhtClip smolSqnrE8Lut2 smolPplInt3WhtClip
    smolPplAsym3WhtClip smolPplAsym3Raw smolPplE8Vor3 smolKlInt3WhtClip smolKlE8Vor3
    smolSqnrInt3WhtClip smolSqnrE8Vor3 smolPplInt4Raw smolPplNf4Raw smolPplInt4WhtClip
    smolPplNf4WhtClip smolPplE8Vor4 smolKlInt4WhtClip smolKlNf4WhtClip smolKlE8Vor4
    smolSqnrInt4WhtClip smolSqnrNf4WhtClip smolSqnrE8Vor4 smolTop1Nf4WhtClip smolTop1E8Vor4
  norm_num

/-! ## Section 5: Constructive Tier C Hardware and 70B+ Scale Boundary Countermodel -/

/-- Live measured Apple M5 Pro Metal GPU `Llama-3.2-3B` matvec latencies (μs, synced to
    `results-full.json` by `test/verify/e8-metal-neon-llm-engine.ts`). -/
def metal3bUsE8Lut2 : ℚ := 12508 / 100
def metal3bUsBf16 : ℚ := 18755 / 100

/-- Explicit end-to-end decode timing model capturing memory transfer (`bytes / bw`),
    dequantization ALU cycles (`weights * aluCost`), and non-weight overhead (`kv + attn`). -/
structure ScaleInferenceScenario where
  ppl135mE8 : ℚ
  ppl135mInt4 : ℚ
  bpwE8 : ℚ
  bpwInt4 : ℚ
  singleMatUsE8 : ℚ
  singleMatUsBf16 : ℚ
  weights70b : ℚ
  memBwBytesPerUs : ℚ
  aluUsPerWeightE8 : ℚ
  aluUsPerWeightInt4 : ℚ
  kvAttnOverheadUs : ℚ
  hBwPos : 0 < memBwBytesPerUs

/-- End-to-end token decode latency (μs) for a weight format under `ScaleInferenceScenario`. -/
def decodeLatency70bUs (s : ScaleInferenceScenario) (bpw aluUsPerWeight : ℚ) : ℚ :=
  (s.weights70b * (bpw / 8)) / s.memBwBytesPerUs + s.weights70b * aluUsPerWeight + s.kvAttnOverheadUs

/-- **Headline Theorem 5 (`thm_emnl_tier_c_hardware_and_scale_boundary`):**
    There exists a constructive `ScaleInferenceScenario` instantiated with live measured 135M
    perplexity (`e8_3bit_voronoi` vs `int3_sym_awq_wht_clip_g64`) and Llama-3.2-3B Metal GPU
    matvec latencies (`ppl135mE8 < ppl135mInt4`, `bpwE8 < bpwInt4`,
    `singleMatUsE8 < singleMatUsBf16`) for which unfused 70B end-to-end decode latency is
    strictly SLOWER under `E_8` Voronoi than under `INT4`. -/
theorem thm_emnl_tier_c_hardware_and_scale_boundary :
    ∃ s : ScaleInferenceScenario,
      s.ppl135mE8 < s.ppl135mInt4 ∧
      s.bpwE8 < s.bpwInt4 ∧
      s.singleMatUsE8 < s.singleMatUsBf16 ∧
      decodeLatency70bUs s s.bpwInt4 s.aluUsPerWeightInt4 <
        decodeLatency70bUs s s.bpwE8 s.aluUsPerWeightE8 := by
  refine ⟨{
    ppl135mE8 := smolPplE8Vor3
    ppl135mInt4 := smolPplInt3WhtClip
    bpwE8 := 13 / 4
    bpwInt4 := 17 / 4
    singleMatUsE8 := metal3bUsE8Lut2
    singleMatUsBf16 := metal3bUsBf16
    weights70b := 70000000000
    memBwBytesPerUs := 400000
    aluUsPerWeightE8 := 1 / 100000
    aluUsPerWeightInt4 := 1 / 1000000
    kvAttnOverheadUs := 12000
    hBwPos := by norm_num
  }, ?_⟩
  unfold decodeLatency70bUs smolPplE8Vor3 smolPplInt3WhtClip metal3bUsE8Lut2 metal3bUsBf16
  norm_num

end E8MetalNeonLLMEngine
end Vibe
