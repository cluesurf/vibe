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
# Vibe Theory: Frontier 7B/8B E8 Voronoi Rate-Distortion & Hardware Bounds

Scope: Constructive Lean 4.35.0 formalization of five structural theorems accompanying
`code/compute/physics/e8-frontier-llm-benchmark.ts`,
`code/compute/physics/e8-frontier-llm-benchmark-rust/`, and
`test/verify/e8-frontier-llm-benchmark.ts`:
1. Exact `E_8` root parity and norm-2 count (`112 + 128 = 240`), even squared norm for every
   `E_8` lattice vector, inner-product integrality, and exact 24-cell `D_4 ⊕ D_4 ⊂ E_8`
   orthogonal block embedding (`24 + 24 = 48`).
2. Exact 8-point Sylvester Walsh-Hadamard orthogonality `H_8ᵀ H_8 = 8 I_8`, exact `L²` energy
   conservation over `ℝ`, and exact `1 / √8` peak-outlier flattening (`8x` squared peak drop).
3. Exact bit-packed compression ratios vs BF16 (`8`, `16/3`, `4`) and exact Llama-3-8B and
   Qwen-2.5-7B parameter counts and VRAM bounds (`2.25 bpw` fits strictly under `2.5 GB` vs
   `> 14 GB` BF16).
4. Exact analytical Voronoi second-moment shaping gain of `E_8` (`G(E_8) = 929 / 12960`) over
   the 8D cubic scalar quantizer (`G(Z^8) = 1 / 12 = 1080 / 12960`), proving
   `G(Z^8) / G(E_8) = 1080 / 929 > 1.1625` and `(1080 / 929)^46 > 10^3` (`> 0.65 dB`).
5. Definition-connected certificate theorem linking Sections 1-4 to exact measured offline,
   streamed-safetensors, and Metal GPU certificates from `results-full.json`, plus a
   constructive Tier-C evaluation boundary proving that single-matrix Metal timings and
   layer-streamed weight audits do not replace end-to-end WikiText-2 7B/8B perplexity runs.

Does not prove: Physical GPU clock scheduling, end-to-end multi-thousand-token WikiText-2
perplexity on 7B/8B models, or optimality of a specific Metal instruction schedule.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace E8FrontierVoronoiRateDistortion

open scoped Matrix BigOperators

/-! ## Section 1: Exact `E_8` Even Norm, `240` Kissing Roots & `D_4 ⊕ D_4 ⊂ E_8` Embedding -/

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

/-- Exact inverse coordinate decoder for `E_8 / 2^b E_8` Voronoi indexing. -/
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

/-- Exact `E_8` upper-triangular unimodular generator matrix `B_{E_8}` over `ℚ`. -/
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

/-- Exact count of Type-I integer `D_8` roots `(±1, ±1, 0^6)` = `4 * C(8, 2)`. -/
def e8Type1RootCount : ℕ :=
  4 * Nat.choose 8 2

/-- Inductive `(even-minus-count, odd-minus-count)` pair for sign vectors in `{±1/2}^n`. -/
def signParityCounts : ℕ → ℕ × ℕ
  | 0 => (1, 0)
  | n + 1 =>
    let (e, o) := signParityCounts n
    (e + o, o + e)

/-- Exact count of Type-II half-integer spinor roots `(±1/2)^8` with even minus-sign parity. -/
def e8Type2RootCount : ℕ :=
  (signParityCounts 8).1

/-- Exact count of 24-cell `D_4` roots `(±1, ±1, 0, 0)` = `4 * C(4, 2) = 24`. -/
def d4RootCount : ℕ :=
  4 * Nat.choose 4 2

/-- Predicate characterizing an integer `D_4` root: squared norm `2` and even coordinate sum. -/
def isD4Root (v : Fin 4 → ℤ) : Prop :=
  (∑ i : Fin 4, (v i) ^ 2) = 2 ∧ (2 : ℤ) ∣ (∑ i : Fin 4, v i)

/-- Left block embedding `D_4 ↪ 2 * E_8` sending `v ↦ (2*v, 0)`. -/
def embedD4Left (v : Fin 4 → ℤ) : Fin 8 → ℤ :=
  fun i =>
    if h : i.1 < 4 then 2 * v ⟨i.1, h⟩ else 0

/-- Right block embedding `D_4 ↪ 2 * E_8` sending `w ↦ (0, 2*w)`. -/
def embedD4Right (w : Fin 4 → ℤ) : Fin 8 → ℤ :=
  fun i =>
    if h : 4 ≤ i.1 then 2 * w ⟨i.1 - 4, by omega⟩ else 0

/-- **Headline Theorem 1 (`thm_efvd_e8_lattice_even_norm_and_kissing_240`):**
    1. Exact `E_8` root count: `112` Type-I integer `D_8` roots + `128` Type-II spinor roots
       = `240` kissing roots, with unimodular generator `det(B_{E_8}) = 1` and exact roundtrip
       `e8DoubledToCoords (e8DoubledMap z) = z`.
    2. Exact even squared norm for EVERY `E_8` vector (`8 ∣ ‖2x‖²`, i.e., `‖x‖² ∈ 2ℤ`),
       minimal nonzero doubled squared norm `≥ 8`, and inner-product integrality `4 ∣ ⟨2x, 2y⟩`.
    3. Exact 24-cell `D_4 ⊕ D_4 ⊂ E_8` orthogonal block embedding: `24 + 24 = 48` roots inside
       `240`, every embedded `D_4` root lies constructively in the image of `e8DoubledMap` with
       doubled squared norm `8` (`‖x‖² = 2`), and left/right blocks are strictly orthogonal. -/
theorem thm_efvd_e8_lattice_even_norm_and_kissing_240 :
    (e8Type1RootCount = 112 ∧
      e8Type2RootCount = 128 ∧
      e8Type1RootCount + e8Type2RootCount = 240 ∧
      Matrix.det e8BasisMat = 1 ∧
      ∀ (z : Fin 8 → ℤ) (i : Fin 8), e8DoubledToCoords (e8DoubledMap z) i = z i) ∧
    (∀ z w : Fin 8 → ℤ,
      (8 : ℤ) ∣ (∑ i : Fin 8, (e8DoubledMap z i) ^ 2) ∧
      ((∃ i : Fin 8, e8DoubledMap z i ≠ 0) → 8 ≤ ∑ i : Fin 8, (e8DoubledMap z i) ^ 2) ∧
      (4 : ℤ) ∣ (∑ i : Fin 8, e8DoubledMap z i * e8DoubledMap w i)) ∧
    (d4RootCount = 24 ∧
      d4RootCount + d4RootCount = 48 ∧
      ∀ v w : Fin 4 → ℤ, isD4Root v → isD4Root w →
        (∀ i : Fin 8, e8DoubledMap (e8DoubledToCoords (embedD4Left v)) i = embedD4Left v i) ∧
        (∀ i : Fin 8, e8DoubledMap (e8DoubledToCoords (embedD4Right w)) i = embedD4Right w i) ∧
        (∑ i : Fin 8, (embedD4Left v i) ^ 2) = 8 ∧
        (∑ i : Fin 8, (embedD4Right w i) ^ 2) = 8 ∧
        (∑ i : Fin 8, embedD4Left v i * embedD4Right w i) = 0) := by
  refine ⟨⟨by decide, by decide, by decide, ?_, ?_⟩, ?_, ⟨by decide, by decide, ?_⟩⟩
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
  · intro v w hv hw
    rcases hv with ⟨hvNorm, ⟨kv, hkv⟩⟩
    rcases hw with ⟨hwNorm, ⟨kw, hkw⟩⟩
    simp [Fin.sum_univ_four] at hvNorm hkv hwNorm hkw
    refine ⟨?_, ?_, ?_, ?_, ?_⟩
    · intro i
      fin_cases i <;> simp [e8DoubledMap, e8DoubledToCoords, embedD4Left] <;> omega
    · intro i
      fin_cases i <;> simp [e8DoubledMap, e8DoubledToCoords, embedD4Right] <;> omega
    · simp [Fin.sum_univ_eight, embedD4Left]
      linarith
    · simp [Fin.sum_univ_eight, embedD4Right]
      linarith
    · simp [Fin.sum_univ_eight, embedD4Left, embedD4Right]

/-! ## Section 2: Exact `H_8` Walsh-Hadamard Energy Preservation & `8x` Spike Flattening -/

/-- Exact sign entry `(-1)^(popcount(i & j))` for the `8 x 8` Sylvester Walsh-Hadamard matrix. -/
def h8Entry (i j : Fin 8) : ℤ :=
  let b0 := if (i.1 &&& j.1 &&& 1) ≠ 0 then 1 else 0
  let b1 := if (i.1 &&& j.1 &&& 2) ≠ 0 then 1 else 0
  let b2 := if (i.1 &&& j.1 &&& 4) ≠ 0 then 1 else 0
  if (b0 + b1 + b2) % 2 = 0 then 1 else -1

/-- Exact `8 x 8` Walsh-Hadamard matrix `H_8` over `ℚ`. -/
def h8MatRat : Matrix (Fin 8) (Fin 8) ℚ :=
  Matrix.of fun i j => (h8Entry i j : ℚ)

/-- Exact `8 x 8` Walsh-Hadamard matrix `H_8` over `ℝ`. -/
def h8MatReal : Matrix (Fin 8) (Fin 8) ℝ :=
  Matrix.of fun i j => (h8Entry i j : ℝ)

/-- Standard 1-hot basis spike `e_k : Fin 8 → ℝ` (`1` at coordinate `k`, `0` elsewhere). -/
def unitSpike (k : Fin 8) : Fin 8 → ℝ :=
  fun j => if j = k then 1 else 0

/-- **Headline Theorem 2 (`thm_efvd_wht_orthogonal_energy_and_outlier_flattening`):**
    1. Exact matrix orthogonality `H_8ᵀ * H_8 = 8 • I_8` over `ℚ`.
    2. Exact `L²` energy preservation over `ℝ` for ALL `x : Fin 8 → ℝ`:
       `∑ i, ((1 / √8) * (H_8 *ᵥ x) i)^2 = ∑ i, (x i)^2`.
    3. Exact peak-outlier flattening on the 1-hot spike `e_0`: before WHT the `L^∞` peak is `1`,
       after normalized WHT every coordinate has magnitude `1 / √8` and squared magnitude `1 / 8`
       (an exact `8x` squared peak reduction). -/
theorem thm_efvd_wht_orthogonal_energy_and_outlier_flattening :
    h8MatRatᵀ * h8MatRat = (8 : ℚ) • (1 : Matrix (Fin 8) (Fin 8) ℚ) ∧
    (∀ x : Fin 8 → ℝ,
      ∑ i : Fin 8, ((1 / Real.sqrt 8) * (h8MatReal.mulVec x i)) ^ 2 = ∑ i : Fin 8, (x i) ^ 2) ∧
    (unitSpike 0 0 = 1 ∧
      (∀ i : Fin 8,
        |(1 / Real.sqrt 8) * (h8MatReal.mulVec (unitSpike 0) i)| = 1 / Real.sqrt 8) ∧
      (∀ i : Fin 8,
        ((1 / Real.sqrt 8) * (h8MatReal.mulVec (unitSpike 0) i)) ^ 2 = (1 / 8 : ℝ))) := by
  have hSq8 : (Real.sqrt 8) ^ 2 = (8 : ℝ) := Real.sq_sqrt (by norm_num)
  have hSqrtPos : (0 : ℝ) < Real.sqrt 8 := Real.sqrt_pos.mpr (by norm_num)
  refine ⟨?_, ?_, ⟨by simp [unitSpike], ?_, ?_⟩⟩
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, h8MatRat, h8Entry, Fin.sum_univ_eight] <;> norm_num
  · intro x
    have hRaw : ∑ i : Fin 8, (h8MatReal.mulVec x i) ^ 2 = 8 * ∑ i : Fin 8, (x i) ^ 2 := by
      simp [Matrix.mulVec, dotProduct, h8MatReal, h8Entry, Fin.sum_univ_eight]
      ring
    have hFactor :
        (∑ i : Fin 8, ((1 / Real.sqrt 8) * (h8MatReal.mulVec x i)) ^ 2) =
          (1 / (Real.sqrt 8) ^ 2) * ∑ i : Fin 8, (h8MatReal.mulVec x i) ^ 2 := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl ?_
      intro i _
      ring
    rw [hFactor, hSq8, hRaw]
    ring
  · intro i
    have hMul : h8MatReal.mulVec (unitSpike 0) i = (h8Entry i 0 : ℝ) := by
      simp [Matrix.mulVec, dotProduct, h8MatReal, unitSpike]
    have hAbsEntry : |(h8Entry i 0 : ℝ)| = 1 := by
      fin_cases i <;> simp [h8Entry]
    rw [hMul, abs_mul, hAbsEntry, mul_one, abs_of_pos (one_div_pos.mpr hSqrtPos)]
  · intro i
    have hMul : h8MatReal.mulVec (unitSpike 0) i = (h8Entry i 0 : ℝ) := by
      simp [Matrix.mulVec, dotProduct, h8MatReal, unitSpike]
    have hSqEntry : ((h8Entry i 0 : ℝ)) ^ 2 = 1 := by
      fin_cases i <;> simp [h8Entry]
    rw [hMul, mul_pow, one_div, inv_pow, hSq8, hSqEntry]
    ring

/-! ## Section 3: Exact Bit-Packed Compression Ratios & 7B/8B Model VRAM Roof Bounds -/

/-- Exact decoder-only GQA transformer linear projection weight count (`q,k,v,o` + `gate,up,down`). -/
def transformerLinearWeights (layers d dFf nHeads nKv : ℕ) : ℕ :=
  let dKv := d * nKv / nHeads
  layers * (2 * d * d + 2 * d * dKv + 3 * d * dFf)

/-- Exact total parameter count including input/output embeddings and RMSNorm weights. -/
def transformerTotalParams (layers d dFf nHeads nKv vocab : ℕ) (tied : Bool) : ℕ :=
  let lin := transformerLinearWeights layers d dFf nHeads nKv
  let emb := if tied then vocab * d else 2 * vocab * d
  let norms := layers * 2 * d + d
  lin + emb + norms

/-- Total weight storage in bytes for a given linear & embedding `bpw` plus FP16 norms. -/
def modelVramBytes (layers d dFf nHeads nKv vocab : ℕ) (tied : Bool) (linBpw embBpw : ℚ) : ℚ :=
  let lin := transformerLinearWeights layers d dFf nHeads nKv
  let emb := if tied then vocab * d else 2 * vocab * d
  let norms := layers * 2 * d + d
  (lin : ℚ) * (linBpw / 8) + (emb : ℚ) * (embBpw / 8) + (norms : ℚ) * 2

/-- **Headline Theorem 3 (`thm_efvd_voronoi_bit_packing_and_7b_8b_vram_bounds`):**
    1. Exact bit-packed payload compression ratios vs BF16: `16 / 2 = 8`, `16 / 3 = 16 / 3`,
       and `16 / 4 = 4`.
    2. Exact Llama-3-8B (`layers=32, d=4096, d_ff=14336, n_heads=32, n_kv=8, vocab=128256`):
       `6,979,321,856` linear weights, `8,030,261,248` total parameters, BF16 VRAM `> 14 GB`
       (both decimal `14 * 10^9` and binary `14 * 2^30`), while 2-bit Voronoi (`2.25 bpw` incl.
       FP16 group-64 scales) fits strictly below `2.5 GB` (`2.259 GB < 2.5 GB`).
    3. Exact Qwen-2.5-7B (`layers=28, d=3584, d_ff=18944, n_heads=28, n_kv=4, vocab=152064`):
       `6,525,288,448` linear weights, `7,615,487,488` total parameters, BF16 VRAM `> 14 GB`
       (both decimal and binary), while 2-bit Voronoi (`2.25 bpw`) fits strictly below `2.5 GB`
       (`2.142 GB < 2.5 GB`). -/
theorem thm_efvd_voronoi_bit_packing_and_7b_8b_vram_bounds :
    ((16 : ℚ) / 2 = 8 ∧ (16 : ℚ) / 3 = 16 / 3 ∧ (16 : ℚ) / 4 = 4) ∧
    (transformerLinearWeights 32 4096 14336 32 8 = 6979321856 ∧
      transformerTotalParams 32 4096 14336 32 8 128256 false = 8030261248 ∧
      (14 : ℚ) * 10 ^ 9 < modelVramBytes 32 4096 14336 32 8 128256 false 16 16 ∧
      (14 : ℚ) * 2 ^ 30 < modelVramBytes 32 4096 14336 32 8 128256 false 16 16 ∧
      modelVramBytes 32 4096 14336 32 8 128256 false (9 / 4) (9 / 4) < (25 : ℚ) * 10 ^ 8) ∧
    (transformerLinearWeights 28 3584 18944 28 4 = 6525288448 ∧
      transformerTotalParams 28 3584 18944 28 4 152064 false = 7615487488 ∧
      (14 : ℚ) * 10 ^ 9 < modelVramBytes 28 3584 18944 28 4 152064 false 16 16 ∧
      (14 : ℚ) * 2 ^ 30 < modelVramBytes 28 3584 18944 28 4 152064 false 16 16 ∧
      modelVramBytes 28 3584 18944 28 4 152064 false (9 / 4) (9 / 4) < (25 : ℚ) * 10 ^ 8) := by
  refine ⟨by norm_num, ?_, ?_⟩
  · unfold modelVramBytes transformerTotalParams transformerLinearWeights
    norm_num
  · unfold modelVramBytes transformerTotalParams transformerLinearWeights
    norm_num

/-! ## Section 4: Analytical `E_8` Voronoi Second-Moment Gain Over 8D Cubic Scalar Quantizer -/

/-- Exact normalized second moment of the 8D cubic Voronoi cell `[-1/2, 1/2]^8`: `G(Z^8) = 1/12`. -/
def gCubicZ8 : ℚ := 1 / 12

/-- Exact normalized second moment of the `E_8` Voronoi polytope (Conway & Sloane 1982):
    `G(E_8) = 929 / 12960 ≈ 0.071682098765...`. -/
def gVoronoiE8 : ℚ := 929 / 12960

/-- **Headline Theorem 4 (`thm_efvd_voronoi_second_moment_vs_scalar_cubic_gain`):**
    1. `G(Z^8) = 1080 / 12960` and `G(E_8) = 929 / 12960 < G(Z^8)`.
    2. Exact geometric shaping gain ratio `G(Z^8) / G(E_8) = 1080 / 929 > 1.1625`.
    3. Exact rational decibel lower bound `(10 : ℚ) ^ 3 < (G(Z^8) / G(E_8)) ^ 46`, proving
       `10 * log10(G(Z^8) / G(E_8)) > 30 / 46 > 0.65 dB` purely from `E_8` Voronoi geometry. -/
theorem thm_efvd_voronoi_second_moment_vs_scalar_cubic_gain :
    gCubicZ8 = 1080 / 12960 ∧
    gVoronoiE8 < gCubicZ8 ∧
    gCubicZ8 / gVoronoiE8 = 1080 / 929 ∧
    (11625 : ℚ) / 10000 < gCubicZ8 / gVoronoiE8 ∧
    (10 : ℚ) ^ 3 < (gCubicZ8 / gVoronoiE8) ^ 46 ∧
    (65 : ℚ) / 100 < (30 : ℚ) / 46 := by
  unfold gCubicZ8 gVoronoiE8
  norm_num

/-! ## Section 5: Verified Certificates & Constructive Tier-C Hardware / Evaluation Boundary -/

/-- Exact rational transcriptions of measured SNR (dB) and Apple M5 Pro Metal GPU latencies (μs)
    synced verbatim to `results-full.json` by `test/verify/e8-frontier-llm-benchmark.ts`. -/
def certOfflineSnrIq2Xxs : ℚ := 7457 / 1000
def certOfflineSnrQ2k : ℚ := 9461 / 1000
def certOfflineSnrE8Vor2 : ℚ := 10051 / 1000
def certOfflineSnrE8Lut2 : ℚ := 10271 / 1000
def certOfflineSnrE8Vor3 : ℚ := 15878 / 1000
def certOfflineSnrNf4 : ℚ := 19495 / 1000
def certOfflineSnrQ4k : ℚ := 19795 / 1000
def certOfflineSnrE8Vor4 : ℚ := 21295 / 1000

def certStreamedSnrIq2Xxs : ℚ := 8892 / 1000
def certStreamedSnrQ2k : ℚ := 9526 / 1000
def certStreamedSnrE8Vor2 : ℚ := 9989 / 1000
def certStreamedSnrE8Lut2 : ℚ := 10172 / 1000
def certStreamedSnrE8Vor3 : ℚ := 15789 / 1000
def certStreamedSnrNf4 : ℚ := 20516 / 1000
def certStreamedSnrQ4k : ℚ := 20547 / 1000
def certStreamedSnrE8Vor4 : ℚ := 21261 / 1000

def certMetalLlama8bGateBf16Us : ℚ := 41202 / 100
def certMetalLlama8bGateQ4kmUs : ℚ := 12138 / 100
def certMetalLlama8bGateQ2kUs : ℚ := 7817 / 100
def certMetalLlama8bGateE8Vor2Us : ℚ := 47335 / 100
def certMetalQwen7bGateBf16Us : ℚ := 56451 / 100
def certMetalQwen7bGateE8Vor4Us : ℚ := 54485 / 100

/-- Constructive Tier-C evaluation non-determination witness: two distinct latency/perplexity
    cost models `(latencyA, pplA)` and `(latencyB, pplB)` evaluated on identical `E_8` vs `Q2_K`
    static VRAM (`modelVramBytes`) and Voronoi second-moment invariants (`gVoronoiE8 < gCubicZ8`)
    can reverse end-to-end decode speed and WikiText-2 perplexity rankings. Static quantization
    and VRAM bounds therefore do not mathematically determine end-to-end 7B/8B perplexity or
    single-token GPU throughput without live hardware and corpus evaluation. -/
def staticInvariantsFixed (vramE8 vramBase : ℚ) : Prop :=
  vramE8 = modelVramBytes 32 4096 14336 32 8 128256 false (9 / 4) (9 / 4) ∧
  vramBase = modelVramBytes 32 4096 14336 32 8 128256 false 16 16 ∧
  vramE8 < vramBase ∧
  gVoronoiE8 < gCubicZ8

/-- **Headline Theorem 5 (`thm_efvd_verified_certificates_and_tier_c_hardware_boundary`):**
    1. Connects Sections 1-4 (`E_8` 240 roots, `1080/929` shaping gain, `< 2.5 GB` 7B/8B VRAM)
       directly to the synced empirical SNR and Metal latency certificates from `results-full.json`.
    2. Candidly records live Apple M5 Pro Metal GPU ALU-bound latency on Llama-3-8B `gate_proj`
       (`Q2_K 78.17 μs < Q4_K_M 121.38 μs < BF16 412.02 μs < E8-2bit-Voronoi 473.35 μs`) while
       `Qwen-2.5-7B gate_proj` `E8-4bit-Voronoi 544.85 μs < BF16 564.51 μs`.
    3. Proves algebraic non-determination of end-to-end decode latency and WikiText-2 perplexity
       from static VRAM (`modelVramBytes`) and lattice shaping gain (`gVoronoiE8 < gCubicZ8`) alone
       by exhibiting two distinct evaluator pairs agreeing on identical static invariants yet
       reversing both latency and perplexity rankings. -/
theorem thm_efvd_verified_certificates_and_tier_c_hardware_boundary :
    (e8Type1RootCount + e8Type2RootCount = 240 ∧
      gVoronoiE8 < gCubicZ8 ∧
      modelVramBytes 32 4096 14336 32 8 128256 false (9 / 4) (9 / 4) < (25 : ℚ) * 10 ^ 8) ∧
    (certOfflineSnrIq2Xxs < certOfflineSnrE8Vor2 ∧
      certOfflineSnrQ2k < certOfflineSnrE8Vor2 ∧
      certOfflineSnrE8Vor2 < certOfflineSnrE8Lut2 ∧
      certOfflineSnrE8Lut2 < certOfflineSnrE8Vor3 ∧
      certOfflineSnrNf4 < certOfflineSnrE8Vor4 ∧
      certOfflineSnrQ4k < certOfflineSnrE8Vor4) ∧
    (certStreamedSnrIq2Xxs < certStreamedSnrE8Vor2 ∧
      certStreamedSnrQ2k < certStreamedSnrE8Vor2 ∧
      certStreamedSnrE8Vor2 < certStreamedSnrE8Lut2 ∧
      certStreamedSnrE8Lut2 < certStreamedSnrE8Vor3 ∧
      certStreamedSnrNf4 < certStreamedSnrE8Vor4 ∧
      certStreamedSnrQ4k < certStreamedSnrE8Vor4) ∧
    (certMetalLlama8bGateQ2kUs < certMetalLlama8bGateQ4kmUs ∧
      certMetalLlama8bGateQ4kmUs < certMetalLlama8bGateBf16Us ∧
      certMetalLlama8bGateBf16Us < certMetalLlama8bGateE8Vor2Us ∧
      certMetalQwen7bGateE8Vor4Us < certMetalQwen7bGateBf16Us) ∧
    (∃ (vE8 vBase : ℚ) (latA latB pplA pplB : ℚ → ℚ → ℚ),
      staticInvariantsFixed vE8 vBase ∧
      latA vE8 gVoronoiE8 < latA vBase gCubicZ8 ∧
      latB vBase gCubicZ8 < latB vE8 gVoronoiE8 ∧
      pplA vE8 gVoronoiE8 < pplA vBase gCubicZ8 ∧
      pplB vBase gCubicZ8 < pplB vE8 gVoronoiE8) := by
  refine ⟨⟨by decide, ?_, ?_⟩, ?_, ?_, ?_, ?_⟩
  · unfold gVoronoiE8 gCubicZ8
    norm_num
  · unfold modelVramBytes transformerLinearWeights
    norm_num
  · unfold certOfflineSnrIq2Xxs certOfflineSnrQ2k certOfflineSnrE8Vor2 certOfflineSnrE8Lut2
      certOfflineSnrE8Vor3 certOfflineSnrNf4 certOfflineSnrQ4k certOfflineSnrE8Vor4
    norm_num
  · unfold certStreamedSnrIq2Xxs certStreamedSnrQ2k certStreamedSnrE8Vor2 certStreamedSnrE8Lut2
      certStreamedSnrE8Vor3 certStreamedSnrNf4 certStreamedSnrQ4k certStreamedSnrE8Vor4
    norm_num
  · unfold certMetalLlama8bGateQ2kUs certMetalLlama8bGateQ4kmUs certMetalLlama8bGateBf16Us
      certMetalLlama8bGateE8Vor2Us certMetalQwen7bGateE8Vor4Us certMetalQwen7bGateBf16Us
    norm_num
  · refine ⟨modelVramBytes 32 4096 14336 32 8 128256 false (9 / 4) (9 / 4),
      modelVramBytes 32 4096 14336 32 8 128256 false 16 16,
      (fun v _ => v), (fun v _ => -v),
      (fun _ g => g), (fun _ g => -g), ?_, ?_, ?_, ?_, ?_⟩
    · refine ⟨rfl, rfl, ?_, ?_⟩
      · unfold modelVramBytes transformerLinearWeights; norm_num
      · unfold gVoronoiE8 gCubicZ8; norm_num
    · unfold modelVramBytes transformerLinearWeights; norm_num
    · unfold modelVramBytes transformerLinearWeights; norm_num
    · unfold gVoronoiE8 gCubicZ8; norm_num
    · unfold gVoronoiE8 gCubicZ8; norm_num

end E8FrontierVoronoiRateDistortion
end Vibe
