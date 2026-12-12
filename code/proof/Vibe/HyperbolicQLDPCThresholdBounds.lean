module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Calculus.MeanValue
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Log.Deriv
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.ZMod.Basic

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: 4D Hyperbolic Qutrit qLDPC Circuit-Level Threshold Bounds and Spacetime Overhead

Scope: Exact `GF(3)` SD6 circuit-level depolarizing channel normalization (`1 + 8` 1-qutrit and
`1 + 80` 2-qutrit Pauli weights), strict positivity on `(0, 1)`, exact marginal 1-qutrit error
rate `(72/80) p = (9/10) p` vs 2-qubit `(12/15) p = (4/5) p` (`9/8` honest penalty ratio), and
exact `SUM_3` Pauli conjugation homomorphism, symplectic preservation, and order-3 automorphism over
`ZMod 3` (`Theorem 1`). Exact `GF(3)` 4D chain-complex metacheck syndrome conservation
`M_Z H_Z = 0` proving `M_Z (H_Z e + m) = M_Z m` identically independent of data error `e`, exact
repaired-syndrome conservation, CSS commutativity, and `2D` `M_Z = 0` contrast (`Theorem 2`).
Exact spacetime-volume formulas comparing single-shot `[[n, k, d]]_3` 4D hyperbolic blocks against
`k` distance-`d_s` 2D rotated surface patches with verified rational bounds for
`M_Davis [[720, 176, 6]]_3` (`11.97x` spatial, `59.88x` spacetime, and `> 5.9x`/`> 29x` under
2-qubit-per-qutrit encoding) (`Theorem 3`). Exact Wilson score interval bounds `[0, 1]`, sample
inclusion, width `<= z / sqrt(N)`, first-principles finite-sample Hoeffding inequality
`P(|p_hat - p| >= eps) <= 2 exp(-2 N eps^2)` on `Fin N -> Bool`, and threshold-crossing
monotonicity (`Theorem 4`). Verified parameter certificates paired with constructive finite-size
asymptotic and hardware-calibration boundary countermodels (`Theorem 5`).

Does not prove: An analytic infinite-volume asymptotic circuit-level threshold proof for the
compact 4D hyperbolic 120-cell qLDPC tower (`OP-39`), or hardware-specific physical 2-qutrit
`SUM_3` vs 2-qubit `CNOT` native gate fidelity equality on any concrete quantum processor.

Lean `4.35.0` + Mathlib `v4.35.0` module (`Vibe.HyperbolicQLDPCThresholdBounds`):
1. `thm_hqtb_gf3_circuit_depolarizing_channel_normalization`
2. `thm_hqtb_single_shot_metacheck_syndrome_conservation`
3. `thm_hqtb_matched_logical_spacetime_overhead_advantage`
4. `thm_hqtb_wilson_binomial_confidence_and_threshold_crossing`
5. `thm_hqtb_verified_certificates_and_tier_c_threshold_boundary`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace HyperbolicQLDPCThresholdBounds

/-! ## Section 1: Exact `GF(3)` Circuit-Level Depolarizing Channels & `SUM_3` Conjugation -/

/-- Exact 1-qutrit `GF(3)` depolarizing probability distribution over `Fin 9` (`0` = identity). -/
noncomputable def gf3Pauli1Prob (p : ℝ) (idx : Fin 9) : ℝ :=
  if idx.val = 0 then 1 - p else p / 8

/-- Exact 2-qutrit `GF(3)` depolarizing probability distribution over `Fin 81` (`0` = identity). -/
noncomputable def gf3Pauli2Prob (p : ℝ) (idx : Fin 81) : ℝ :=
  if idx.val = 0 then 1 - p else p / 80

/-- Exact 2-qubit `GF(2)` depolarizing probability distribution over `Fin 16` (`0` = identity). -/
noncomputable def gf2Pauli2Prob (p : ℝ) (idx : Fin 16) : ℝ :=
  if idx.val = 0 then 1 - p else p / 15

/-- Two-qutrit Pauli exponent tuple `(x_c, z_c, x_t, z_t)` over `ZMod 3`. -/
abbrev Pauli2GF3 := ZMod 3 × ZMod 3 × ZMod 3 × ZMod 3

/-- Componentwise addition of 2-qutrit Pauli exponents over `ZMod 3`. -/
def pauli2Add (u v : Pauli2GF3) : Pauli2GF3 :=
  (u.1 + v.1, u.2.1 + v.2.1, u.2.2.1 + v.2.2.1, u.2.2.2 + v.2.2.2)

/-- Exact `SUM_3` Clifford conjugation on 2-qutrit Pauli exponents over `ZMod 3`:
    `X_c -> X_c X_t`, `Z_c -> Z_c`, `X_t -> X_t`, `Z_t -> Z_c^2 Z_t`. -/
def sum3Conj (u : Pauli2GF3) : Pauli2GF3 :=
  (u.1, u.2.1 + 2 * u.2.2.2, u.2.2.1 + u.1, u.2.2.2)

/-- Symplectic inner product on 2-qutrit Pauli exponents over `ZMod 3`. -/
def symp2GF3 (u v : Pauli2GF3) : ZMod 3 :=
  (u.1 * v.2.1 - u.2.1 * v.1) + (u.2.2.1 * v.2.2.2 - u.2.2.2 * v.2.2.1)

/-- Helper: sum of `gf3Pauli1Prob p` over `Fin 9` using `Finset.sum_ite`. -/
-- [helper]
private theorem gf3Pauli1Prob_sum_clean (p : ℝ) :
    (∑ idx : Fin 9, gf3Pauli1Prob p idx) = 1 := by
  unfold gf3Pauli1Prob
  have hcard0 : (Finset.univ.filter (fun idx : Fin 9 => idx.val = 0)).card = 1 := by decide
  have hcard1 : (Finset.univ.filter (fun idx : Fin 9 => ¬ idx.val = 0)).card = 8 := by decide
  rw [Finset.sum_ite, Finset.sum_const, Finset.sum_const, hcard0, hcard1]
  simp only [nsmul_eq_mul, Nat.cast_one, Nat.cast_ofNat]
  ring

/-- Helper: sum of `gf3Pauli2Prob p` over `Fin 81` equals `1`. -/
-- [helper]
private theorem gf3Pauli2Prob_sum (p : ℝ) :
    (∑ idx : Fin 81, gf3Pauli2Prob p idx) = 1 := by
  unfold gf3Pauli2Prob
  have hcard0 : (Finset.univ.filter (fun idx : Fin 81 => idx.val = 0)).card = 1 := by decide
  have hcard1 : (Finset.univ.filter (fun idx : Fin 81 => ¬ idx.val = 0)).card = 80 := by decide
  rw [Finset.sum_ite, Finset.sum_const, Finset.sum_const, hcard0, hcard1]
  simp only [nsmul_eq_mul, Nat.cast_one, Nat.cast_ofNat]
  ring

/-- Helper: sum of `gf2Pauli2Prob p` over `Fin 16` equals `1`. -/
-- [helper]
private theorem gf2Pauli2Prob_sum (p : ℝ) :
    (∑ idx : Fin 16, gf2Pauli2Prob p idx) = 1 := by
  unfold gf2Pauli2Prob
  have hcard0 : (Finset.univ.filter (fun idx : Fin 16 => idx.val = 0)).card = 1 := by decide
  have hcard1 : (Finset.univ.filter (fun idx : Fin 16 => ¬ idx.val = 0)).card = 15 := by decide
  rw [Finset.sum_ite, Finset.sum_const, Finset.sum_const, hcard0, hcard1]
  simp only [nsmul_eq_mul, Nat.cast_one, Nat.cast_ofNat]
  ring

/-- Helper: marginal 1-qutrit error probability after a 2-qutrit depolarizing gate is `(9/10) p`. -/
-- [helper]
private theorem gf3Pauli2_marginal_eq (p : ℝ) :
    (∑ idx : Fin 81, if idx.val % 9 ≠ 0 then gf3Pauli2Prob p idx else 0) = (9 / 10 : ℝ) * p := by
  have hsimp :
      (∑ idx : Fin 81, if idx.val % 9 ≠ 0 then gf3Pauli2Prob p idx else 0) =
      (∑ idx : Fin 81, if idx.val % 9 ≠ 0 then p / 80 else 0) := by
    refine Finset.sum_congr rfl (fun idx _ => ?_)
    split_ifs with hmod
    · unfold gf3Pauli2Prob
      have hne : idx.val ≠ 0 := by omega
      simp [hne]
    · rfl
  rw [hsimp, Finset.sum_ite, Finset.sum_const_zero, add_zero, Finset.sum_const]
  have hcard : (Finset.univ.filter (fun idx : Fin 81 => idx.val % 9 ≠ 0)).card = 72 := by decide
  rw [hcard]
  simp only [nsmul_eq_mul, Nat.cast_ofNat]
  ring

/-- Helper: marginal 1-qubit error probability after a 2-qubit depolarizing gate is `(4/5) p`. -/
-- [helper]
private theorem gf2Pauli2_marginal_eq (p : ℝ) :
    (∑ idx : Fin 16, if idx.val % 4 ≠ 0 then gf2Pauli2Prob p idx else 0) = (4 / 5 : ℝ) * p := by
  have hsimp :
      (∑ idx : Fin 16, if idx.val % 4 ≠ 0 then gf2Pauli2Prob p idx else 0) =
      (∑ idx : Fin 16, if idx.val % 4 ≠ 0 then p / 15 else 0) := by
    refine Finset.sum_congr rfl (fun idx _ => ?_)
    split_ifs with hmod
    · unfold gf2Pauli2Prob
      have hne : idx.val ≠ 0 := by omega
      simp [hne]
    · rfl
  rw [hsimp, Finset.sum_ite, Finset.sum_const_zero, add_zero, Finset.sum_const]
  have hcard : (Finset.univ.filter (fun idx : Fin 16 => idx.val % 4 ≠ 0)).card = 12 := by decide
  rw [hcard]
  simp only [nsmul_eq_mul, Nat.cast_ofNat]
  ring

/-- **Theorem 1:** Exact `GF(3)` SD6 circuit-level depolarizing normalization, strict positivity on
    `(0, 1)`, exact `(9/10) p` vs `(4/5) p` marginal 2-body error ratio `9/8`, and exact `SUM_3`
    Pauli conjugation homomorphism, symplectic preservation, and order-3 identity over `ZMod 3`. -/
theorem thm_hqtb_gf3_circuit_depolarizing_channel_normalization
    (p : ℝ) (hp0 : 0 < p) (hp1 : p < 1) :
    ((∑ idx : Fin 9, gf3Pauli1Prob p idx) = 1) ∧
    ((∑ idx : Fin 81, gf3Pauli2Prob p idx) = 1) ∧
    ((∑ idx : Fin 16, gf2Pauli2Prob p idx) = 1) ∧
    (∀ idx : Fin 9, 0 < gf3Pauli1Prob p idx) ∧
    (∀ idx : Fin 81, 0 < gf3Pauli2Prob p idx) ∧
    ((∑ idx : Fin 81, if idx.val % 9 ≠ 0 then gf3Pauli2Prob p idx else 0) = (9 / 10 : ℝ) * p) ∧
    ((∑ idx : Fin 16, if idx.val % 4 ≠ 0 then gf2Pauli2Prob p idx else 0) = (4 / 5 : ℝ) * p) ∧
    (((9 / 10 : ℝ) * p) / ((4 / 5 : ℝ) * p) = 9 / 8) ∧
    (sum3Conj (1, 0, 0, 0) = (1, 0, 1, 0) ∧
     sum3Conj (0, 0, 0, 1) = (0, 2, 0, 1) ∧
     sum3Conj (0, 1, 0, 0) = (0, 1, 0, 0) ∧
     sum3Conj (0, 0, 1, 0) = (0, 0, 1, 0)) ∧
    (∀ u v : Pauli2GF3, sum3Conj (pauli2Add u v) = pauli2Add (sum3Conj u) (sum3Conj v)) ∧
    (∀ u v : Pauli2GF3, symp2GF3 (sum3Conj u) (sum3Conj v) = symp2GF3 u v) ∧
    (∀ u : Pauli2GF3, sum3Conj (sum3Conj (sum3Conj u)) = u) := by
  refine ⟨gf3Pauli1Prob_sum_clean p, gf3Pauli2Prob_sum p, gf2Pauli2Prob_sum p, ?_, ?_,
    gf3Pauli2_marginal_eq p, gf2Pauli2_marginal_eq p, ?_, ?_, ?_, ?_, ?_⟩
  · intro idx
    unfold gf3Pauli1Prob
    split_ifs <;> linarith
  · intro idx
    unfold gf3Pauli2Prob
    split_ifs <;> linarith
  · have hpne : p ≠ 0 := ne_of_gt hp0
    field_simp [hpne]
    norm_num
  · refine ⟨?_, ?_, ?_, ?_⟩ <;> decide
  · intro ⟨xc1, zc1, xt1, zt1⟩ ⟨xc2, zc2, xt2, zt2⟩
    unfold sum3Conj pauli2Add
    simp only [Prod.mk.injEq, true_and, and_true]
    constructor <;> ring
  · intro ⟨xc1, zc1, xt1, zt1⟩ ⟨xc2, zc2, xt2, zt2⟩
    unfold symp2GF3 sum3Conj
    have h2 : (2 : ZMod 3) = -1 := by decide
    rw [h2]
    ring
  · intro ⟨xc, zc, xt, zt⟩
    unfold sum3Conj
    simp only [Prod.mk.injEq, true_and, and_true]
    have h3 : (3 : ZMod 3) = 0 := by decide
    constructor
    · calc
        zc + 2 * zt + 2 * zt + 2 * zt = zc + 2 * ((3 : ZMod 3) * zt) := by ring
        _ = zc := by rw [h3]; ring
    · calc
        xt + xc + xc + xc = xt + (3 : ZMod 3) * xc := by ring
        _ = xt := by rw [h3]; ring

/-! ## Section 2: `GF(3)` 4D Chain-Complex Metacheck Syndrome Conservation -/

/-- Finite `GF(3)` matrix-vector product `(A x)_i = sum_j A i j * x j`. -/
def gf3MatVec {m n : ℕ} (A : Fin m → Fin n → ZMod 3) (x : Fin n → ZMod 3) : Fin m → ZMod 3 :=
  fun i => ∑ j : Fin n, A i j * x j

/-- Finite `GF(3)` matrix product `(A B)_{i,k} = sum_j A i j * B j k`. -/
def gf3MatMul {m r n : ℕ} (A : Fin m → Fin r → ZMod 3) (B : Fin r → Fin n → ZMod 3) :
    Fin m → Fin n → ZMod 3 :=
  fun i k => ∑ j : Fin r, A i j * B j k

/-- Finite `GF(3)` matrix transpose. -/
def gf3Transpose {m n : ℕ} (A : Fin m → Fin n → ZMod 3) : Fin n → Fin m → ZMod 3 :=
  fun j i => A i j

/-- Zero matrix over `ZMod 3`. -/
def gf3ZeroMat (m n : ℕ) : Fin m → Fin n → ZMod 3 :=
  fun _ _ => 0

/-- Componentwise addition on `(ZMod 3)^n`. -/
def gf3VecAdd {n : ℕ} (x y : Fin n → ZMod 3) : Fin n → ZMod 3 :=
  fun i => x i + y i

/-- Componentwise subtraction on `(ZMod 3)^n`. -/
def gf3VecSub {n : ℕ} (x y : Fin n → ZMod 3) : Fin n → ZMod 3 :=
  fun i => x i - y i

/-- Helper: associativity of `GF(3)` matrix-vector multiplication `A (B x) = (A B) x`. -/
-- [helper]
private theorem gf3MatVec_assoc {m r n : ℕ}
    (A : Fin m → Fin r → ZMod 3) (B : Fin r → Fin n → ZMod 3) (x : Fin n → ZMod 3) :
    gf3MatVec A (gf3MatVec B x) = gf3MatVec (gf3MatMul A B) x := by
  funext i
  unfold gf3MatVec gf3MatMul
  simp_rw [Finset.mul_sum, Finset.sum_mul, mul_assoc]
  exact Finset.sum_comm

/-- Helper: additivity of `gf3MatVec`. -/
-- [helper]
private theorem gf3MatVec_add {m n : ℕ}
    (A : Fin m → Fin n → ZMod 3) (x y : Fin n → ZMod 3) :
    gf3MatVec A (gf3VecAdd x y) = gf3VecAdd (gf3MatVec A x) (gf3MatVec A y) := by
  funext i
  unfold gf3MatVec gf3VecAdd
  simp_rw [mul_add]
  exact Finset.sum_add_distrib

/-- Helper: linearity under subtraction for `gf3MatVec`. -/
-- [helper]
private theorem gf3MatVec_sub {m n : ℕ}
    (A : Fin m → Fin n → ZMod 3) (x y : Fin n → ZMod 3) :
    gf3MatVec A (gf3VecSub x y) = gf3VecSub (gf3MatVec A x) (gf3MatVec A y) := by
  funext i
  unfold gf3MatVec gf3VecSub
  simp_rw [mul_sub]
  exact Finset.sum_sub_distrib (f := fun j : Fin n => A i j * x j) (g := fun j : Fin n => A i j * y j)

/-- Helper: zero matrix annihilates every vector. -/
-- [helper]
private theorem gf3MatVec_zero {m n : ℕ} (x : Fin n → ZMod 3) :
    gf3MatVec (gf3ZeroMat m n) x = fun _ => 0 := by
  funext i
  unfold gf3MatVec gf3ZeroMat
  simp

/-- **Theorem 2:** Exact single-shot `GF(3)` metacheck syndrome conservation.
    For any 4D chain-complex CSS code with `M_Z H_Z = 0` and `H_X H_Z^T = 0` over `ZMod 3`,
    (1) for EVERY data error `e` and measurement error `m`, `M_Z (H_Z e + m) = M_Z m` identically
    independent of `e` (exact data-error decoupling);
    (2) any metacheck repair `m_hat` solving `M_Z m_hat = M_Z s_obs` enforces exact repaired
    syndrome conservation `M_Z (s_obs - m_hat) = 0` and residual measurement error
    `M_Z (m - m_hat) = 0`;
    (3) every Z-stabilizer `H_Z^T u` has identically zero X-syndrome `H_X (H_Z^T u) = 0`;
    (4) by contrast, a 2D surface code with trivial metacheck `M_Z = 0` satisfies `M_Z m = 0` for
    every nonzero measurement error `m`, detecting zero single-round readout faults. -/
theorem thm_hqtb_single_shot_metacheck_syndrome_conservation
    {n rX rZ rM : ℕ}
    (H_X : Fin rX → Fin n → ZMod 3)
    (H_Z : Fin rZ → Fin n → ZMod 3)
    (M_Z : Fin rM → Fin rZ → ZMod 3)
    (hMeta : gf3MatMul M_Z H_Z = gf3ZeroMat rM n)
    (hCSS : gf3MatMul H_X (gf3Transpose H_Z) = gf3ZeroMat rX rZ) :
    (∀ (e : Fin n → ZMod 3) (m : Fin rZ → ZMod 3),
      gf3MatVec M_Z (gf3VecAdd (gf3MatVec H_Z e) m) = gf3MatVec M_Z m) ∧
    (∀ (e : Fin n → ZMod 3) (m m_hat : Fin rZ → ZMod 3),
      let s_obs := gf3VecAdd (gf3MatVec H_Z e) m
      gf3MatVec M_Z m_hat = gf3MatVec M_Z s_obs →
      gf3MatVec M_Z (gf3VecSub s_obs m_hat) = (fun _ => 0) ∧
      gf3MatVec M_Z (gf3VecSub m m_hat) = (fun _ => 0)) ∧
    (∀ (u : Fin rZ → ZMod 3),
      gf3MatVec H_X (gf3MatVec (gf3Transpose H_Z) u) = (fun _ => 0)) ∧
    (∀ (m : Fin rZ → ZMod 3),
      gf3MatVec (gf3ZeroMat rM rZ) m = (fun _ => 0)) := by
  have hDecouple : ∀ (e : Fin n → ZMod 3) (m : Fin rZ → ZMod 3),
      gf3MatVec M_Z (gf3VecAdd (gf3MatVec H_Z e) m) = gf3MatVec M_Z m := by
    intro e m
    rw [gf3MatVec_add, gf3MatVec_assoc, hMeta, gf3MatVec_zero]
    funext i
    unfold gf3VecAdd
    ring
  refine ⟨hDecouple, ?_, ?_, ?_⟩
  · intro e m m_hat s_obs hRep
    have hEq : gf3MatVec M_Z s_obs = gf3MatVec M_Z m := hDecouple e m
    constructor
    · rw [gf3MatVec_sub, hRep]
      funext i
      unfold gf3VecSub
      ring
    · rw [gf3MatVec_sub, hRep, hEq]
      funext i
      unfold gf3VecSub
      ring
  · intro u
    rw [gf3MatVec_assoc, hCSS, gf3MatVec_zero]
  · intro m
    exact gf3MatVec_zero m

/-! ## Section 3: Exact Matched-Logical Spacetime Volume & Overhead Advantage -/

/-- Physical qubits per distance-`d_s` 2D rotated surface patch (`d_s^2` data + `d_s^2 - 1` ancilla). -/
def surfacePatchQubits (d_s : ℕ) : ℕ :=
  2 * d_s ^ 2 - 1

/-- Spacetime qubit-round volume for `k` independent distance-`d_s` 2D rotated surface patches
    over `d_s` repeated syndrome extraction rounds. -/
def surfaceSpacetimeVol (k d_s : ℕ) : ℕ :=
  k * surfacePatchQubits d_s * d_s

/-- Single-shot spacetime qutrit-round volume (`1` round per logical cycle) for a `[[n, k, d]]_3`
    4D hyperbolic qLDPC block. -/
def qldpcSingleShotVol (n : ℕ) : ℕ :=
  n

/-- Spatial physical overhead ratio `(k * (2 d_s^2 - 1)) / n_phys`. -/
noncomputable def spatialOverheadRatio (n_phys k d_s : ℕ) : ℝ :=
  ((k * surfacePatchQubits d_s : ℕ) : ℝ) / (n_phys : ℝ)

/-- Spacetime volume overhead ratio `(k * (2 d_s^2 - 1) * d_s) / n_phys`. -/
noncomputable def spacetimeOverheadRatio (n_phys k d_s : ℕ) : ℝ :=
  ((surfaceSpacetimeVol k d_s : ℕ) : ℝ) / (n_phys : ℝ)

/-- **Theorem 3:** Exact matched-logical spatial and spacetime overhead advantage of single-shot
    4D hyperbolic qLDPC blocks vs `k` independent 2D rotated surface patches, evaluated on
    `M_Davis [[720, 176, 6]]_3` against `d_s = 5` rotated surface (`49` qubits/patch × `5` rounds),
    both in native physical qutrits (`720`) and under conservative 2-qubit-per-qutrit encoding
    (`1,440` qubits), plus exact Hilbert-space capacity separation `3^176 > 2^264`. -/
theorem thm_hqtb_matched_logical_spacetime_overhead_advantage
    (n_4d k_4d d_s : ℕ) (hn : 0 < n_4d) :
    (spacetimeOverheadRatio n_4d k_4d d_s =
      (d_s : ℝ) * spatialOverheadRatio n_4d k_4d d_s) ∧
    (surfacePatchQubits 3 = 17 ∧ surfacePatchQubits 5 = 49 ∧ surfacePatchQubits 7 = 97) ∧
    ((720 : ℝ) / (176 : ℝ) = 45 / 11 ∧ (45 / 11 : ℝ) < 41 / 10) ∧
    (spatialOverheadRatio 720 176 5 = 539 / 45 ∧
      (1197 / 100 : ℝ) < spatialOverheadRatio 720 176 5) ∧
    (spacetimeOverheadRatio 720 176 5 = 539 / 9 ∧
      (5988 / 100 : ℝ) < spacetimeOverheadRatio 720 176 5) ∧
    (spatialOverheadRatio (2 * 720) 176 5 = 539 / 90 ∧
      (59 / 10 : ℝ) < spatialOverheadRatio (2 * 720) 176 5) ∧
    (spacetimeOverheadRatio (2 * 720) 176 5 = 539 / 18 ∧
      (299 / 10 : ℝ) < spacetimeOverheadRatio (2 * 720) 176 5) ∧
    (2 ^ 264 < 3 ^ 176) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · unfold spacetimeOverheadRatio spatialOverheadRatio surfaceSpacetimeVol
    have hnpos : (n_4d : ℝ) ≠ 0 := Nat.cast_ne_zero.mpr (Nat.ne_of_gt hn)
    push_cast
    field_simp [hnpos]
  · unfold surfacePatchQubits
    norm_num
  · norm_num
  · unfold spatialOverheadRatio surfacePatchQubits
    norm_num
  · unfold spacetimeOverheadRatio surfaceSpacetimeVol surfacePatchQubits
    norm_num
  · unfold spatialOverheadRatio surfacePatchQubits
    norm_num
  · unfold spacetimeOverheadRatio surfaceSpacetimeVol surfacePatchQubits
    norm_num
  · have h89 : (2 : ℕ) ^ 3 < 3 ^ 2 := by norm_num
    calc
      (2 : ℕ) ^ 264 = (2 ^ 3) ^ 88 := by rw [← pow_mul]
      _ < (3 ^ 2) ^ 88 := Nat.pow_lt_pow_left h89 (by norm_num)
      _ = 3 ^ 176 := by rw [← pow_mul]

/-! ## Section 4: Wilson Score Confidence Interval, Finite-Sample Hoeffding Bound, & Crossing -/

/-- Exact Wilson score interval lower endpoint. -/
noncomputable def wilsonLower (p_hat z N : ℝ) : ℝ :=
  let denom := 1 + z ^ 2 / N
  let center := (p_hat + z ^ 2 / (2 * N)) / denom
  let half := (z * Real.sqrt ((p_hat * (1 - p_hat) + z ^ 2 / (4 * N)) / N)) / denom
  center - half

/-- Exact Wilson score interval upper endpoint. -/
noncomputable def wilsonUpper (p_hat z N : ℝ) : ℝ :=
  let denom := 1 + z ^ 2 / N
  let center := (p_hat + z ^ 2 / (2 * N)) / denom
  let half := (z * Real.sqrt ((p_hat * (1 - p_hat) + z ^ 2 / (4 * N)) / N)) / denom
  center + half

/-- Finite-sample i.i.d. Bernoulli(`p`) probability weight of outcome `x : Fin N -> Bool`. -/
def bernoulliWeight {N : ℕ} (p : ℝ) (x : Fin N → Bool) : ℝ :=
  ∏ i : Fin N, if x i then p else 1 - p

/-- Empirical failure fraction `p_hat(x) = (1 / N) * sum_i 1_{x_i = true}`. -/
noncomputable def empiricalRate {N : ℕ} (x : Fin N → Bool) : ℝ :=
  (∑ i : Fin N, if x i then (1 : ℝ) else 0) / (N : ℝ)

/-- Linear-interpolated crossing estimate between `p_1 < p_2`. -/
noncomputable def linearCrossing (p1 p2 f1_p1 f2_p1 f1_p2 f2_p2 : ℝ) : ℝ :=
  let d0 := f2_p1 - f1_p1
  let d1 := f2_p2 - f1_p2
  p1 + ((-d0) / (d1 - d0)) * (p2 - p1)

/-- Helper: exact algebraic identity `half^2 - (center - p_hat)^2 >= 0` for Wilson bounds. -/
-- [helper]
private theorem wilson_half_sq_ge_center_diff_sq
    (p_hat z N : ℝ) (hp0 : 0 ≤ p_hat) (hp1 : p_hat ≤ 1) (hz : 0 < z) (hN : 0 < N) :
    ((p_hat + z ^ 2 / (2 * N)) / (1 + z ^ 2 / N) - p_hat) ^ 2 ≤
      ((z * Real.sqrt ((p_hat * (1 - p_hat) + z ^ 2 / (4 * N)) / N)) / (1 + z ^ 2 / N)) ^ 2 := by
  have hrad : 0 ≤ (p_hat * (1 - p_hat) + z ^ 2 / (4 * N)) / N := by positivity
  have hden : 0 < 1 + z ^ 2 / N := by positivity
  rw [div_pow, mul_pow, Real.sq_sqrt hrad]
  have hdiff :
      z ^ 2 * ((p_hat * (1 - p_hat) + z ^ 2 / (4 * N)) / N) / (1 + z ^ 2 / N) ^ 2 -
      ((p_hat + z ^ 2 / (2 * N)) / (1 + z ^ 2 / N) - p_hat) ^ 2 =
      (z ^ 2 * p_hat * (1 - p_hat)) / (N * (1 + z ^ 2 / N)) := by
    have hNne : N ≠ 0 := ne_of_gt hN
    have hdne : 1 + z ^ 2 / N ≠ 0 := ne_of_gt hden
    field_simp [hNne, hdne]
    ring
  have hnonneg : 0 ≤ (z ^ 2 * p_hat * (1 - p_hat)) / (N * (1 + z ^ 2 / N)) := by
    have h1mp : 0 ≤ 1 - p_hat := by linarith
    positivity
  linarith

/-- Helper: exact Wilson interval bounds `[0, 1]`, sample inclusion, and `width <= z / sqrt(N)`. -/
-- [helper]
private theorem wilson_interval_bounds
    (p_hat z N : ℝ) (hp0 : 0 ≤ p_hat) (hp1 : p_hat ≤ 1) (hz : 0 < z) (hN : 0 < N) :
    0 ≤ wilsonLower p_hat z N ∧
    wilsonLower p_hat z N ≤ p_hat ∧
    p_hat ≤ wilsonUpper p_hat z N ∧
    wilsonUpper p_hat z N ≤ 1 ∧
    wilsonUpper p_hat z N - wilsonLower p_hat z N ≤ z / Real.sqrt N := by
  have hden : 0 < 1 + z ^ 2 / N := by positivity
  have hrad : 0 ≤ (p_hat * (1 - p_hat) + z ^ 2 / (4 * N)) / N := by positivity
  have hhalf_nn :
      0 ≤ (z * Real.sqrt ((p_hat * (1 - p_hat) + z ^ 2 / (4 * N)) / N)) / (1 + z ^ 2 / N) := by
    positivity
  have hsq := wilson_half_sq_ge_center_diff_sq p_hat z N hp0 hp1 hz hN
  have hdiff_le :
      |(p_hat + z ^ 2 / (2 * N)) / (1 + z ^ 2 / N) - p_hat| ≤
      (z * Real.sqrt ((p_hat * (1 - p_hat) + z ^ 2 / (4 * N)) / N)) / (1 + z ^ 2 / N) := by
    rw [← abs_of_nonneg hhalf_nn]
    exact sq_le_sq.mp hsq
  have hbounds := abs_le.mp hdiff_le
  have hlow_le_p : wilsonLower p_hat z N ≤ p_hat := by
    unfold wilsonLower
    linarith [hbounds.2]
  have hp_le_up : p_hat ≤ wilsonUpper p_hat z N := by
    unfold wilsonUpper
    linarith [hbounds.1]
  have hlow_nn : 0 ≤ wilsonLower p_hat z N := by
    unfold wilsonLower
    have hc_nn : 0 ≤ (p_hat + z ^ 2 / (2 * N)) / (1 + z ^ 2 / N) := by positivity
    have hsq0 :
        ((z * Real.sqrt ((p_hat * (1 - p_hat) + z ^ 2 / (4 * N)) / N)) / (1 + z ^ 2 / N)) ^ 2 ≤
        ((p_hat + z ^ 2 / (2 * N)) / (1 + z ^ 2 / N)) ^ 2 := by
      rw [div_pow, div_pow, mul_pow, Real.sq_sqrt hrad]
      have hsub :
          (p_hat + z ^ 2 / (2 * N)) ^ 2 / (1 + z ^ 2 / N) ^ 2 -
          z ^ 2 * ((p_hat * (1 - p_hat) + z ^ 2 / (4 * N)) / N) / (1 + z ^ 2 / N) ^ 2 =
          (p_hat ^ 2 * (1 + z ^ 2 / N)) / (1 + z ^ 2 / N) ^ 2 := by
        have hNne : N ≠ 0 := ne_of_gt hN
        have hdne : 1 + z ^ 2 / N ≠ 0 := ne_of_gt hden
        field_simp [hNne, hdne]
        ring
      have hpos : 0 ≤ (p_hat ^ 2 * (1 + z ^ 2 / N)) / (1 + z ^ 2 / N) ^ 2 := by positivity
      linarith
    have habs :
        |(z * Real.sqrt ((p_hat * (1 - p_hat) + z ^ 2 / (4 * N)) / N)) / (1 + z ^ 2 / N)| ≤
        |(p_hat + z ^ 2 / (2 * N)) / (1 + z ^ 2 / N)| := sq_le_sq.mp hsq0
    rw [abs_of_nonneg hhalf_nn, abs_of_nonneg hc_nn] at habs
    linarith
  have hup_le_1 : wilsonUpper p_hat z N ≤ 1 := by
    unfold wilsonUpper
    have h1mc_nn : 0 ≤ 1 - (p_hat + z ^ 2 / (2 * N)) / (1 + z ^ 2 / N) := by
      have hNne : N ≠ 0 := ne_of_gt hN
      have hdne : 1 + z ^ 2 / N ≠ 0 := ne_of_gt hden
      have hrew :
          1 - (p_hat + z ^ 2 / (2 * N)) / (1 + z ^ 2 / N) =
          (1 - p_hat + z ^ 2 / (2 * N)) / (1 + z ^ 2 / N) := by
        field_simp [hNne, hdne]
        ring
      rw [hrew]
      have h1mp : 0 ≤ 1 - p_hat := by linarith
      positivity
    have hsq1 :
        ((z * Real.sqrt ((p_hat * (1 - p_hat) + z ^ 2 / (4 * N)) / N)) / (1 + z ^ 2 / N)) ^ 2 ≤
        (1 - (p_hat + z ^ 2 / (2 * N)) / (1 + z ^ 2 / N)) ^ 2 := by
      rw [div_pow, mul_pow, Real.sq_sqrt hrad]
      have hsub :
          (1 - (p_hat + z ^ 2 / (2 * N)) / (1 + z ^ 2 / N)) ^ 2 -
          z ^ 2 * ((p_hat * (1 - p_hat) + z ^ 2 / (4 * N)) / N) / (1 + z ^ 2 / N) ^ 2 =
          ((1 - p_hat) ^ 2 * (1 + z ^ 2 / N)) / (1 + z ^ 2 / N) ^ 2 := by
        have hNne : N ≠ 0 := ne_of_gt hN
        have hdne : 1 + z ^ 2 / N ≠ 0 := ne_of_gt hden
        field_simp [hNne, hdne]
        ring
      have hpos : 0 ≤ ((1 - p_hat) ^ 2 * (1 + z ^ 2 / N)) / (1 + z ^ 2 / N) ^ 2 := by positivity
      linarith
    have habs :
        |(z * Real.sqrt ((p_hat * (1 - p_hat) + z ^ 2 / (4 * N)) / N)) / (1 + z ^ 2 / N)| ≤
        |1 - (p_hat + z ^ 2 / (2 * N)) / (1 + z ^ 2 / N)| := sq_le_sq.mp hsq1
    rw [abs_of_nonneg hhalf_nn, abs_of_nonneg h1mc_nn] at habs
    linarith
  have hwidth : wilsonUpper p_hat z N - wilsonLower p_hat z N ≤ z / Real.sqrt N := by
    unfold wilsonUpper wilsonLower
    have h2half_nn :
        0 ≤ 2 * ((z * Real.sqrt ((p_hat * (1 - p_hat) + z ^ 2 / (4 * N)) / N)) / (1 + z ^ 2 / N)) := by
      positivity
    have hzs_nn : 0 ≤ z / Real.sqrt N := by positivity
    have hsqw :
        (2 * ((z * Real.sqrt ((p_hat * (1 - p_hat) + z ^ 2 / (4 * N)) / N)) / (1 + z ^ 2 / N))) ^ 2 ≤
        (z / Real.sqrt N) ^ 2 := by
      rw [mul_pow, div_pow, mul_pow, Real.sq_sqrt hrad, div_pow, Real.sq_sqrt (le_of_lt hN)]
      have hNne : N ≠ 0 := ne_of_gt hN
      have hdne : 1 + z ^ 2 / N ≠ 0 := ne_of_gt hden
      have hp14 : p_hat * (1 - p_hat) ≤ 1 / 4 := by nlinarith [sq_nonneg (p_hat - 1 / 2)]
      have hstep :
          2 ^ 2 * (z ^ 2 * ((p_hat * (1 - p_hat) + z ^ 2 / (4 * N)) / N)) / (1 + z ^ 2 / N) ^ 2 ≤
          2 ^ 2 * (z ^ 2 * ((1 / 4 + z ^ 2 / (4 * N)) / N)) / (1 + z ^ 2 / N) ^ 2 := by
        gcongr
      have hident :
          z ^ 2 / N -
          2 ^ 2 * (z ^ 2 * ((1 / 4 + z ^ 2 / (4 * N)) / N)) / (1 + z ^ 2 / N) ^ 2 =
          (z ^ 4 / N ^ 2) / (1 + z ^ 2 / N) := by
        field_simp [hNne, hdne]
        ring
      have hpos : 0 ≤ (z ^ 4 / N ^ 2) / (1 + z ^ 2 / N) := by positivity
      rw [← mul_div_assoc]
      linarith
    have habs := sq_le_sq.mp hsqw
    rw [abs_of_nonneg h2half_nn, abs_of_nonneg hzs_nn] at habs
    linarith
  exact ⟨hlow_nn, hlow_le_p, hp_le_up, hup_le_1, hwidth⟩

/-- Helper: Bernoulli cumulant bound `(1 - p) * exp (-t * p) + p * exp (t * (1 - p)) <= exp (t^2 / 8)`
    (Hoeffding's Lemma for Bernoulli(`p`) via exact second derivative `g''(t) <= 0`). -/
-- [helper]
private theorem hoeffding_bernoulli_mgf (p t : ℝ) (hp0 : 0 ≤ p) (hp1 : p ≤ 1) :
    (1 - p) * Real.exp (-t * p) + p * Real.exp (t * (1 - p)) ≤ Real.exp (t ^ 2 / 8) := by
  by_cases h0 : p = 0
  · subst h0
    simp only [sub_zero, mul_zero, Real.exp_zero, zero_mul, add_zero, one_mul]
    exact Real.one_le_exp (by positivity)
  by_cases h1 : p = 1
  · subst h1
    simp only [sub_self, mul_zero, Real.exp_zero, zero_mul, one_mul, zero_add]
    exact Real.one_le_exp (by positivity)
  have hp_pos : 0 < p := lt_of_le_of_ne hp0 (Ne.symm h0)
  have h1mp_pos : 0 < 1 - p := sub_pos.mpr (lt_of_le_of_ne hp1 h1)
  let h : ℝ → ℝ := fun s => (1 - p) + p * Real.exp s
  have hh_pos : ∀ s : ℝ, 0 < h s := fun s => by
    dsimp only [h]
    positivity
  let g : ℝ → ℝ := fun s => Real.log (h s) - p * s - s ^ 2 / 8
  let g' : ℝ → ℝ := fun s => (p * Real.exp s) / h s - p - s / 4
  let g'' : ℝ → ℝ := fun s =>
    ((1 - p) * p * Real.exp s) / (h s) ^ 2 - 1 / 4
  have hg_deriv : ∀ s : ℝ, HasDerivAt g (g' s) s := by
    intro s
    have hh_d : HasDerivAt h (p * Real.exp s) s := by
      have h1d := (Real.hasDerivAt_exp s).const_mul p
      simpa [h] using h1d.const_add (1 - p)
    have hlog_d : HasDerivAt (fun x => Real.log (h x)) ((p * Real.exp s) / h s) s :=
      hh_d.log (ne_of_gt (hh_pos s))
    have hlin_d : HasDerivAt (fun x => p * x) p s := by
      simpa using (hasDerivAt_id s).const_mul p
    have hquad_d : HasDerivAt (fun x => x ^ 2 / 8) (s / 4) s := by
      have h2 := (hasDerivAt_pow 2 s).div_const (8 : ℝ)
      convert h2 using 1
      ring
    exact (hlog_d.sub hlin_d).sub hquad_d
  have hg'_deriv : ∀ s : ℝ, HasDerivAt g' (g'' s) s := by
    intro s
    have hnum_d : HasDerivAt (fun x => p * Real.exp x) (p * Real.exp s) s := by
      simpa using (Real.hasDerivAt_exp s).const_mul p
    have hh_d : HasDerivAt h (p * Real.exp s) s := by
      have h1d := (Real.hasDerivAt_exp s).const_mul p
      simpa [h] using h1d.const_add (1 - p)
    have hq_d : HasDerivAt (fun x => (p * Real.exp x) / h x)
        (((p * Real.exp s) * h s - (p * Real.exp s) * (p * Real.exp s)) / (h s) ^ 2) s :=
      hnum_d.div hh_d (ne_of_gt (hh_pos s))
    have hq_eq :
        ((p * Real.exp s) * h s - (p * Real.exp s) * (p * Real.exp s)) / (h s) ^ 2 =
        ((1 - p) * p * Real.exp s) / (h s) ^ 2 := by
      dsimp only [h]
      ring
    rw [hq_eq] at hq_d
    have hconst_d : HasDerivAt (fun _ : ℝ => p) 0 s := hasDerivAt_const s p
    have hlin_d : HasDerivAt (fun x => x / 4) (1 / 4) s := by
      simpa using (hasDerivAt_id s).div_const (4 : ℝ)
    have hcomb := (hq_d.sub hconst_d).sub hlin_d
    refine hcomb.congr_deriv ?_
    dsimp only [g'']
    ring
  have hg''_nonpos : ∀ s : ℝ, g'' s ≤ 0 := by
    intro s
    dsimp only [g'', h]
    have hpos2 : 0 < ((1 - p) + p * Real.exp s) ^ 2 := by positivity
    rw [sub_nonpos, div_le_iff₀ hpos2]
    nlinarith [sq_nonneg ((1 - p) - p * Real.exp s)]
  have hg'_anti : Antitone g' :=
    antitone_of_deriv_nonpos (fun s => (hg'_deriv s).differentiableAt)
      (fun s => by rw [(hg'_deriv s).deriv]; exact hg''_nonpos s)
  have hg'_zero : g' 0 = 0 := by
    dsimp only [g', h]
    simp only [Real.exp_zero, mul_one, zero_div, sub_zero]
    have hsum : (1 - p) + p = 1 := by ring
    rw [hsum, div_one, sub_self]
  have hg_zero : g 0 = 0 := by
    dsimp only [g, h]
    simp only [Real.exp_zero, mul_one, mul_zero, zero_pow (by norm_num : 2 ≠ 0), zero_div, sub_zero]
    have hsum : (1 - p) + p = 1 := by ring
    rw [hsum, Real.log_one]
  have hg_le_zero : g t ≤ 0 := by
    rcases le_total 0 t with ht | ht
    · have hmono : g t ≤ g 0 := by
        have hantiOn : AntitoneOn g (Set.Ici 0) :=
          antitoneOn_of_deriv_nonpos (convex_Ici 0)
            (fun x _ => (hg_deriv x).continuousAt.continuousWithinAt)
            (fun x _ => (hg_deriv x).differentiableAt.differentiableWithinAt)
            (fun x hx => by
              rw [(hg_deriv x).deriv]
              have hx0 : 0 ≤ x := le_of_lt (by simpa [interior_Ici] using hx)
              calc
                g' x ≤ g' 0 := hg'_anti hx0
                _ = 0 := hg'_zero)
        exact hantiOn (Set.mem_Ici.mpr (le_refl 0)) (Set.mem_Ici.mpr ht) ht
      linarith [hg_zero]
    · have hmono : g t ≤ g 0 := by
        have hmonoOn : MonotoneOn g (Set.Iic 0) :=
          monotoneOn_of_deriv_nonneg (convex_Iic 0)
            (fun x _ => (hg_deriv x).continuousAt.continuousWithinAt)
            (fun x _ => (hg_deriv x).differentiableAt.differentiableWithinAt)
            (fun x hx => by
              rw [(hg_deriv x).deriv]
              have hx0 : x ≤ 0 := le_of_lt (by simpa [interior_Iic] using hx)
              calc
                0 = g' 0 := hg'_zero.symm
                _ ≤ g' x := hg'_anti hx0)
        exact hmonoOn (Set.mem_Iic.mpr ht) (Set.mem_Iic.mpr (le_refl 0)) ht
      linarith [hg_zero]
  have hlog_le : Real.log (h t) ≤ p * t + t ^ 2 / 8 := by
    dsimp only [g] at hg_le_zero
    linarith
  have hexp_le : h t ≤ Real.exp (p * t + t ^ 2 / 8) := by
    calc
      h t = Real.exp (Real.log (h t)) := (Real.exp_log (hh_pos t)).symm
      _ ≤ Real.exp (p * t + t ^ 2 / 8) := Real.exp_le_exp.mpr hlog_le
  have hmul := mul_le_mul_of_nonneg_left hexp_le (le_of_lt (Real.exp_pos (-t * p)))
  have hlhs :
      Real.exp (-t * p) * h t =
      (1 - p) * Real.exp (-t * p) + p * Real.exp (t * (1 - p)) := by
    dsimp only [h]
    have hexp2 : Real.exp (-t * p) * (p * Real.exp t) = p * Real.exp (t * (1 - p)) := by
      calc
        Real.exp (-t * p) * (p * Real.exp t) = p * (Real.exp (-t * p) * Real.exp t) := by ring
        _ = p * Real.exp (-t * p + t) := by rw [← Real.exp_add]
        _ = p * Real.exp (t * (1 - p)) := by congr 2; ring
    rw [mul_add, mul_comm (Real.exp (-t * p)) (1 - p), hexp2]
  have hrhs :
      Real.exp (-t * p) * Real.exp (p * t + t ^ 2 / 8) = Real.exp (t ^ 2 / 8) := by
    rw [← Real.exp_add]
    congr 1
    ring
  linarith

/-- Helper: exact product-space MGF factorization over `Fin N -> Bool`. -/
-- [helper]
private theorem bernoulli_mgf_product {N : ℕ} (p t : ℝ) :
    (∑ x : Fin N → Bool,
      bernoulliWeight p x * Real.exp (t * (∑ i : Fin N, ((if x i then (1 : ℝ) else 0) - p)))) =
    ((1 - p) * Real.exp (-t * p) + p * Real.exp (t * (1 - p))) ^ N := by
  have hrew : ∀ x : Fin N → Bool,
      bernoulliWeight p x * Real.exp (t * (∑ i : Fin N, ((if x i then (1 : ℝ) else 0) - p))) =
      ∏ i : Fin N,
        ((if x i then p else 1 - p) * Real.exp (t * ((if x i then (1 : ℝ) else 0) - p))) := by
    intro x
    unfold bernoulliWeight
    rw [Finset.mul_sum, Real.exp_sum, ← Finset.prod_mul_distrib]
  simp_rw [hrew]
  rw [← Fintype.prod_sum (fun (_ : Fin N) (b : Bool) =>
    (if b then p else 1 - p) * Real.exp (t * ((if b then (1 : ℝ) else 0) - p)))]
  simp only [Fintype.sum_bool, ↓reduceIte, Bool.false_eq_true, zero_sub, mul_neg]
  rw [Finset.prod_const, Finset.card_univ, Fintype.card_fin]
  have hterm :
      p * Real.exp (t * (1 - p)) + (1 - p) * Real.exp (-(t * p)) =
      (1 - p) * Real.exp (-t * p) + p * Real.exp (t * (1 - p)) := by
    have hneg : -(t * p) = -t * p := by ring
    rw [hneg, add_comm]
  rw [hterm]

/-- Helper: one-sided finite-sample Hoeffding upper-tail inequality on `Fin N -> Bool`. -/
-- [helper]
private theorem hoeffding_upper_tail {N : ℕ} (hN : 0 < N) (p eps : ℝ)
    (hp0 : 0 ≤ p) (hp1 : p ≤ 1) (heps : 0 ≤ eps) :
    (∑ x : Fin N → Bool, if empiricalRate x - p ≥ eps then bernoulliWeight p x else 0) ≤
      Real.exp (-2 * (N : ℝ) * eps ^ 2) := by
  let t : ℝ := 4 * eps
  have ht_nn : 0 ≤ t := by positivity
  have hNpos : (0 : ℝ) < (N : ℝ) := Nat.cast_pos.mpr hN
  have hw_nn : ∀ x : Fin N → Bool, 0 ≤ bernoulliWeight p x := by
    intro x
    unfold bernoulliWeight
    refine Finset.prod_nonneg (fun i _ => ?_)
    split_ifs <;> linarith
  have hmarkov :
      Real.exp (t * (N : ℝ) * eps) *
        (∑ x : Fin N → Bool, if empiricalRate x - p ≥ eps then bernoulliWeight p x else 0) ≤
      ∑ x : Fin N → Bool,
        bernoulliWeight p x * Real.exp (t * (∑ i : Fin N, ((if x i then (1 : ℝ) else 0) - p))) := by
    rw [Finset.mul_sum]
    refine Finset.sum_le_sum (fun x _ => ?_)
    split_ifs with hge
    · rw [mul_comm (Real.exp _)]
      refine mul_le_mul_of_nonneg_left ?_ (hw_nn x)
      refine Real.exp_le_exp.mpr ?_
      have hsum_eq :
          (∑ i : Fin N, ((if x i then (1 : ℝ) else 0) - p)) =
            (N : ℝ) * (empiricalRate x - p) := by
        unfold empiricalRate
        rw [Finset.sum_sub_distrib, Finset.sum_const, Finset.card_univ, Fintype.card_fin,
          nsmul_eq_mul]
        have hNne : (N : ℝ) ≠ 0 := ne_of_gt hNpos
        field_simp [hNne]
      rw [hsum_eq, ← mul_assoc]
      have hge' : eps ≤ empiricalRate x - p := hge
      exact mul_le_mul_of_nonneg_left hge' (by positivity)
    · rw [mul_zero]
      exact mul_nonneg (hw_nn x) (le_of_lt (Real.exp_pos _))
  have hmgf_le :
      (∑ x : Fin N → Bool,
        bernoulliWeight p x * Real.exp (t * (∑ i : Fin N, ((if x i then (1 : ℝ) else 0) - p)))) ≤
      Real.exp ((N : ℝ) * (t ^ 2 / 8)) := by
    rw [bernoulli_mgf_product p t]
    have h1 := hoeffding_bernoulli_mgf p t hp0 hp1
    have h1_nn : 0 ≤ (1 - p) * Real.exp (-t * p) + p * Real.exp (t * (1 - p)) := by
      have h1mp : 0 ≤ 1 - p := by linarith
      positivity
    calc
      ((1 - p) * Real.exp (-t * p) + p * Real.exp (t * (1 - p))) ^ N
          ≤ (Real.exp (t ^ 2 / 8)) ^ N := pow_le_pow_left₀ h1_nn h1 N
      _ = Real.exp ((N : ℝ) * (t ^ 2 / 8)) := by rw [← Real.exp_nat_mul]
  have hcomb :
      Real.exp (t * (N : ℝ) * eps) *
        (∑ x : Fin N → Bool, if empiricalRate x - p ≥ eps then bernoulliWeight p x else 0) ≤
      Real.exp ((N : ℝ) * (t ^ 2 / 8)) := le_trans hmarkov hmgf_le
  have hmul := mul_le_mul_of_nonneg_left hcomb (le_of_lt (Real.exp_pos (-(t * (N : ℝ) * eps))))
  rw [← mul_assoc, ← Real.exp_add, neg_add_cancel, Real.exp_zero, one_mul, ← Real.exp_add] at hmul
  have hexp_eq :
      -(t * (N : ℝ) * eps) + (N : ℝ) * (t ^ 2 / 8) = -2 * (N : ℝ) * eps ^ 2 := by
    dsimp only [t]
    ring
  rw [hexp_eq] at hmul
  exact hmul

/-- Helper: one-sided finite-sample Hoeffding lower-tail inequality on `Fin N -> Bool` by
    complement involution `x -> (! x)`. -/
-- [helper]
private theorem hoeffding_lower_tail {N : ℕ} (hN : 0 < N) (p eps : ℝ)
    (hp0 : 0 ≤ p) (hp1 : p ≤ 1) (heps : 0 ≤ eps) :
    (∑ x : Fin N → Bool, if p - empiricalRate x ≥ eps then bernoulliWeight p x else 0) ≤
      Real.exp (-2 * (N : ℝ) * eps ^ 2) := by
  have hNpos : (0 : ℝ) < (N : ℝ) := Nat.cast_pos.mpr hN
  have hNne : (N : ℝ) ≠ 0 := ne_of_gt hNpos
  let flip : (Fin N → Bool) → (Fin N → Bool) := fun x i => !(x i)
  have hflip_inv : Function.Involutive flip := by
    intro x
    funext i
    simp [flip]
  have hwt : ∀ x : Fin N → Bool, bernoulliWeight p x = bernoulliWeight (1 - p) (flip x) := by
    intro x
    unfold bernoulliWeight
    refine Finset.prod_congr rfl (fun i _ => ?_)
    cases hxi : x i <;> simp [flip, hxi]
  have hrate : ∀ x : Fin N → Bool, p - empiricalRate x = empiricalRate (flip x) - (1 - p) := by
    intro x
    unfold empiricalRate
    have hsum1 :
        (∑ i : Fin N, if x i then (1 : ℝ) else 0) +
        (∑ i : Fin N, if !(x i) then (1 : ℝ) else 0) = (N : ℝ) := by
      rw [← Finset.sum_add_distrib]
      have hpt : ∀ i : Fin N,
          (if x i then (1 : ℝ) else 0) + (if !(x i) then (1 : ℝ) else 0) = 1 := by
        intro i
        cases x i <;> simp
      simp_rw [hpt]
      simp
    dsimp only [flip]
    field_simp [hNne]
    linarith
  have hsum_eq :
      (∑ x : Fin N → Bool, if p - empiricalRate x ≥ eps then bernoulliWeight p x else 0) =
      (∑ y : Fin N → Bool, if empiricalRate y - (1 - p) ≥ eps then bernoulliWeight (1 - p) y else 0) := by
    refine Fintype.sum_equiv (Equiv.ofBijective flip hflip_inv.bijective) _ _ (fun x => ?_)
    simp only [Equiv.ofBijective_apply, hwt x, hrate x]
  rw [hsum_eq]
  exact hoeffding_upper_tail hN (1 - p) eps (by linarith) (by linarith) heps

/-- **Theorem 4:** Exact Wilson score interval validity (`[0, 1]` containment, sample inclusion,
    `<= z / sqrt(N)` width), first-principles two-sided finite-sample Hoeffding inequality
    `P(|p_hat - p| >= eps) <= 2 exp(-2 N eps^2)` on `Fin N -> Bool`, and exact threshold-crossing
    monotonicity and interior linear-interpolation bracket theorem. -/
theorem thm_hqtb_wilson_binomial_confidence_and_threshold_crossing
    {N : ℕ} (hN : 0 < N) (p_hat p_true z eps : ℝ)
    (hph0 : 0 ≤ p_hat) (hph1 : p_hat ≤ 1)
    (hpt0 : 0 ≤ p_true) (hpt1 : p_true ≤ 1)
    (hz : 0 < z) (heps : 0 ≤ eps) :
    (0 ≤ wilsonLower p_hat z (N : ℝ) ∧
     wilsonLower p_hat z (N : ℝ) ≤ p_hat ∧
     p_hat ≤ wilsonUpper p_hat z (N : ℝ) ∧
     wilsonUpper p_hat z (N : ℝ) ≤ 1 ∧
     wilsonUpper p_hat z (N : ℝ) - wilsonLower p_hat z (N : ℝ) ≤ z / Real.sqrt (N : ℝ)) ∧
    ((∑ x : Fin N → Bool, if |empiricalRate x - p_true| ≥ eps then bernoulliWeight p_true x else 0) ≤
      2 * Real.exp (-2 * (N : ℝ) * eps ^ 2)) ∧
    (∀ (p1 p2 f1_p1 f2_p1 f1_p2 f2_p2 : ℝ),
      p1 < p2 → f2_p1 < f1_p1 → f1_p2 < f2_p2 →
      p1 < linearCrossing p1 p2 f1_p1 f2_p1 f1_p2 f2_p2 ∧
      linearCrossing p1 p2 f1_p1 f2_p1 f1_p2 f2_p2 < p2) ∧
    (∀ (C p_phys p_th : ℝ) (t1 t2 : ℕ),
      0 < C → 0 < p_phys → 0 < p_th → t1 < t2 →
      (p_phys < p_th → C * (p_phys / p_th) ^ t2 < C * (p_phys / p_th) ^ t1) ∧
      (p_th < p_phys → C * (p_phys / p_th) ^ t1 < C * (p_phys / p_th) ^ t2)) := by
  have hNpos : (0 : ℝ) < (N : ℝ) := Nat.cast_pos.mpr hN
  refine ⟨wilson_interval_bounds p_hat z (N : ℝ) hph0 hph1 hz hNpos, ?_, ?_, ?_⟩
  · have hup := hoeffding_upper_tail hN p_true eps hpt0 hpt1 heps
    have hlo := hoeffding_lower_tail hN p_true eps hpt0 hpt1 heps
    have hw_nn : ∀ x : Fin N → Bool, 0 ≤ bernoulliWeight p_true x := by
      intro x
      unfold bernoulliWeight
      refine Finset.prod_nonneg (fun i _ => ?_)
      split_ifs <;> linarith
    have hunion :
        (∑ x : Fin N → Bool,
          if |empiricalRate x - p_true| ≥ eps then bernoulliWeight p_true x else 0) ≤
        (∑ x : Fin N → Bool,
          if empiricalRate x - p_true ≥ eps then bernoulliWeight p_true x else 0) +
        (∑ x : Fin N → Bool,
          if p_true - empiricalRate x ≥ eps then bernoulliWeight p_true x else 0) := by
      rw [← Finset.sum_add_distrib]
      refine Finset.sum_le_sum (fun x _ => ?_)
      by_cases habs : |empiricalRate x - p_true| ≥ eps
      · have hcase : empiricalRate x - p_true ≥ eps ∨ p_true - empiricalRate x ≥ eps := by
          rcases le_total 0 (empiricalRate x - p_true) with hge | hle
          · left
            rw [abs_of_nonneg hge] at habs
            exact habs
          · right
            rw [abs_of_nonpos hle] at habs
            linarith
        rcases hcase with h1 | h2
        · simp [habs, h1]
          split_ifs
          · exact hw_nn x
          · exact le_refl 0
        · simp [habs, h2]
          split_ifs
          · exact hw_nn x
          · exact le_refl 0
      · simp [habs]
        split_ifs <;> linarith [hw_nn x]
    linarith
  · intro p1 p2 f1_p1 f2_p1 f1_p2 f2_p2 hp12 hbelow habove
    unfold linearCrossing
    have hnum : 0 < -(f2_p1 - f1_p1) := by linarith
    have hden : 0 < (f2_p2 - f1_p2) - (f2_p1 - f1_p1) := by linarith
    have hfrac_pos : 0 < (-(f2_p1 - f1_p1)) / ((f2_p2 - f1_p2) - (f2_p1 - f1_p1)) :=
      div_pos hnum hden
    have hfrac_lt1 : (-(f2_p1 - f1_p1)) / ((f2_p2 - f1_p2) - (f2_p1 - f1_p1)) < 1 := by
      rw [div_lt_one hden]
      linarith
    have hdp : 0 < p2 - p1 := by linarith
    constructor <;> nlinarith
  · intro C p_phys p_th t1 t2 hC hpp hpt ht12
    have hratio_pos : 0 < p_phys / p_th := div_pos hpp hpt
    constructor
    · intro hlt
      have hratio_lt1 : p_phys / p_th < 1 := (div_lt_one hpt).mpr hlt
      have hpow : (p_phys / p_th) ^ t2 < (p_phys / p_th) ^ t1 :=
        pow_lt_pow_right_of_lt_one₀ hratio_pos hratio_lt1 ht12
      exact mul_lt_mul_of_pos_left hpow hC
    · intro hgt
      have hratio_gt1 : 1 < p_phys / p_th := (one_lt_div hpt).mpr hgt
      have hpow : (p_phys / p_th) ^ t1 < (p_phys / p_th) ^ t2 :=
        pow_lt_pow_right₀ hratio_gt1 ht12
      exact mul_lt_mul_of_pos_left hpow hC

/-! ## Section 5: Verified Certificates & Candid Tier-C Asymptotic / Hardware Boundaries -/

/-- Constructive finite-size drift curve `f(n, p) = p * (1 + n / 20000)` vs threshold surrogate
    demonstrating that suppression up to `n <= 2000` does not guarantee an infinite-volume
    asymptotic threshold as `n -> infinity` (`OP-39`). -/
noncomputable def finiteSizeDriftCountermodel (n : ℕ) (p : ℝ) : ℝ :=
  p * (1 + (n : ℝ) / 20000)

/-- Native hardware calibration breakeven ratio: effective single-qutrit marginal noise per 2-body
    gate `(9/10) * alpha_hw * p_2` beats 2-qubit `(4/5) * p_2` iff `alpha_hw < 8 / 9`. -/
def hardwareBreakevenHolds (alpha_hw p2 : ℝ) : Prop :=
  (9 / 10 : ℝ) * (alpha_hw * p2) < (4 / 5 : ℝ) * p2

/-- Code encoding rate `k / n` for an `[[n, k, d]]` stabilizer code. -/
noncomputable def codeRate (k n : ℕ) : ℝ :=
  (k : ℝ) / (n : ℝ)

/-- **Theorem 5:** Definition-connected verified rational certificates tying Sections 1-4 directly
    to `M_Davis [[720, 176, 6]]_3` (`codeRate 176 720 = 11/45 > 13/72`), the `9/8` qutrit-vs-qubit
    2-body marginal ratio derived from `gf3Pauli2Prob` and `gf2Pauli2Prob`, `539/45 > 11.97x`
    spatial and `539/9 > 59.88x` spacetime advantage, paired with two constructive Tier-C boundary
    countermodels:
    (1) Finite-size Monte Carlo curves up to `n <= 2000` cannot certify an infinite-volume
    asymptotic threshold (`OP-39`), witnessed by a curve `< 1/100` for all `n <= 2000` at
    `p = 1/200` yet exceeding `1/2` at `n = 2_000_000`.
    (2) Hardware-specific physical gate calibration: comparing physical qutrit `SUM_3` noise
    `p_3 = alpha_hw * p_2` against 2-qubit `CNOT` noise `p_2 > 0` requires `alpha_hw < 8/9` for
    per-gate marginal noise parity and fails whenever `alpha_hw >= 8/9` (e.g. `alpha_hw = 1`). -/
theorem thm_hqtb_verified_certificates_and_tier_c_threshold_boundary :
    (codeRate 176 720 = 11 / 45 ∧ (13 / 72 : ℝ) < codeRate 176 720) ∧
    (∀ p : ℝ, p ≠ 0 →
      (72 * gf3Pauli2Prob p ⟨1, by decide⟩) / (12 * gf2Pauli2Prob p ⟨1, by decide⟩) = 9 / 8) ∧
    (spatialOverheadRatio 720 176 5 = 539 / 45 ∧
     spacetimeOverheadRatio 720 176 5 = 539 / 9 ∧
     spatialOverheadRatio (2 * 720) 176 5 = 539 / 90 ∧
     spacetimeOverheadRatio (2 * 720) 176 5 = 539 / 18) ∧
    ((∀ n : ℕ, n ≤ 2000 → finiteSizeDriftCountermodel n (1 / 200) < 1 / 100) ∧
     (1 / 2 : ℝ) < finiteSizeDriftCountermodel 2000000 (1 / 200)) ∧
    (∀ (alpha_hw p2 : ℝ), 0 < p2 →
      (hardwareBreakevenHolds alpha_hw p2 ↔ alpha_hw < 8 / 9)) ∧
    (∀ p2 : ℝ, 0 < p2 → ¬ hardwareBreakevenHolds 1 p2) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · unfold codeRate; norm_num
  · intro p hp
    unfold gf3Pauli2Prob gf2Pauli2Prob
    simp only [one_ne_zero, ↓reduceIte]
    field_simp [hp]
    ring
  · unfold spatialOverheadRatio spacetimeOverheadRatio surfaceSpacetimeVol surfacePatchQubits
    norm_num
  · constructor
    · intro n hn
      unfold finiteSizeDriftCountermodel
      have hn' : (n : ℝ) ≤ 2000 := Nat.cast_le.mpr hn
      linarith
    · unfold finiteSizeDriftCountermodel
      norm_num
  · intro alpha_hw p2 hp2
    unfold hardwareBreakevenHolds
    constructor <;> intro h <;> nlinarith
  · intro p2 hp2
    unfold hardwareBreakevenHolds
    linarith

end HyperbolicQLDPCThresholdBounds
end Vibe
