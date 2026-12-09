module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Finset.SDiff
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.ZMod.Basic
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose

import Mathlib.Algebra.Field.ZMod
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Congruence qLDPC Towers, Zero-Leakage Qutrit QPU Circuits, and Preregistered EEG Unity

Scope: Constructive formalization of five structural theorems accompanying
`code/physics/congruence-qldpc-qpu-and-eeg-prereg.ts`,
`code/compute/physics/congruence-qldpc-qpu-rust/`, and
`test/verify/congruence-qldpc-qpu-and-eeg-prereg.ts`:
1. Multiplicative covering Euler characteristic, constant homological encoding rate floor
   (`k_j / n_j >= chi_0 / f2_0`), and exact `ZMod 3` CSS dual-cocycle gauge invariance of the
   Kronecker symplectic pairing `L_Z * L_X^T` under arbitrary stabilizer shifts.
2. Principal congruence kernel `Gamma(p) <= SL(2, Z)` quadratic trace identity
   `Tr(M) = 2 - p^2 * (a d - b c)`, universal lower bound `|Tr(M)| >= p^2 - 2 >= p` on
   non-parabolic elements (`p >= 3`), and constructive sharpness witness achieving `p^2 - 2`
   at every odd level `p = 2k + 1`.
3. Zero-leakage `4 x 4` binary-qutrit embedding subgroup (`|11> |-> |11>`) closed under
   composition and conjugate transpose with computational-subspace invariance, concrete
   verification of `matX3ZeroLeak` vs refutation of the leaking `matX3Broken`, exact `4/15`
   and `44/135` bare 2-qubit Pauli leakage rates, and exact Hoeffding finite-shot bound.
4. Submodular Strong Subadditivity (`SSA`) conditional mutual information nonnegativity,
   unconditional laminarity of autonomous cuts (`Disjoint A B \/ A <= B \/ B <= A`), and
   exact Gaussian Wiener/Petz recovery root-fidelity bound `exp(-I / 2) <= F_root <= 1`.
5. Exact split-brain callosotomy margin-lift identity (`+p * g_c` individual hemisphere lift
   under `g_c |-> (1 - p) * g_c`), three-regime phase separation, and graded unity monotonicity.
Does not prove: An asymptotic polynomial distance theorem `d = Omega(n^alpha)` (`alpha > 0`) for
4D hyperbolic manifolds, an infinite-volume circuit-level qLDPC threshold, empirical cloud QPU
hardware run counts, or empirical human EEG/ECoG experimental outcomes prior to dataset ingestion.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace CongruenceQLDPCQPUAndEEGPrereg

open scoped Matrix

/-! ## Section 1: Congruence-Cover Euler Rate Floor and `ZMod 3` Dual-Cocycle Pairing -/

/-- Multiplicative Euler characteristic of an `N`-sheeted covering space over a base complex
    with Euler characteristic `chi0`. -/
def coverEuler (N chi0 : ℤ) : ℤ := N * chi0

/-- CSS dual-cocycle orthogonality over `ZMod 3`: `H_X * H_Z^T = 0`, primal 2-cycles satisfy
    `H_X * L_Z^T = 0`, and dual 2-cocycles satisfy `H_Z * L_X^T = 0`. -/
def IsValidCSSDualPair {mX mZ n k : ℕ}
    (HX : Matrix (Fin mX) (Fin n) (ZMod 3))
    (HZ : Matrix (Fin mZ) (Fin n) (ZMod 3))
    (LZ LX : Matrix (Fin k) (Fin n) (ZMod 3)) : Prop :=
  HX * HZᵀ = 0 ∧ HX * LZᵀ = 0 ∧ HZ * LXᵀ = 0

/-- **Headline Theorem 1 (`thm_cqpe_congruence_euler_rate_and_dual_cocycle_orthogonality`):**
    1. Exact covering Euler multiplicity `coverEuler (N1 * N2) chi0 = N1 * coverEuler N2 chi0`.
    2. For every compact orientable 4-manifold covering of degree `N >= 1` satisfying Poincaré
       duality `b0 = b4 = 1`, `b1 = b3 >= 1`, `2 - 2 * b1 + b2 = N * chi0`, `chi0 > 0`, and
       `f2 = N * f20` (`f20 > 0`), the homological encoding rate satisfies the uniform positive
       floor `(b2 : ℚ) / (f2 : ℚ) >= (chi0 : ℚ) / (f20 : ℚ)` independent of `N`.
    3. Exact `ZMod 3` CSS dual-cocycle gauge invariance: for any valid pair `(LZ, LX)` with
       `HX * HZ^T = 0`, `HX * LZ^T = 0`, `HZ * LX^T = 0`, arbitrary stabilizer shifts
       `LZ' = LZ + A * HZ` and `LX' = LX + B * HX` preserve both orthogonality conditions AND
       leave the `k x k` Kronecker symplectic pairing `LZ * LX^T` identically invariant. -/
theorem thm_cqpe_congruence_euler_rate_and_dual_cocycle_orthogonality :
    (∀ N1 N2 chi0 : ℤ, coverEuler (N1 * N2) chi0 = N1 * coverEuler N2 chi0) ∧
    (∀ (N chi0 f20 b1 b2 : ℕ), 0 < N → 0 < chi0 → 0 < f20 → 1 ≤ b1 →
      (2 : ℤ) - 2 * (b1 : ℤ) + (b2 : ℤ) = coverEuler (N : ℤ) (chi0 : ℤ) →
      (chi0 : ℚ) / (f20 : ℚ) ≤ (b2 : ℚ) / ((N * f20 : ℕ) : ℚ)) ∧
    (∀ {mX mZ n k : ℕ}
      (HX : Matrix (Fin mX) (Fin n) (ZMod 3))
      (HZ : Matrix (Fin mZ) (Fin n) (ZMod 3))
      (LZ LX : Matrix (Fin k) (Fin n) (ZMod 3))
      (A : Matrix (Fin k) (Fin mZ) (ZMod 3))
      (B : Matrix (Fin k) (Fin mX) (ZMod 3)),
      IsValidCSSDualPair HX HZ LZ LX →
      let LZ' := LZ + A * HZ
      let LX' := LX + B * HX
      IsValidCSSDualPair HX HZ LZ' LX' ∧ LZ' * LX'ᵀ = LZ * LXᵀ) := by
  refine ⟨?_, ?_, ?_⟩
  · intro N1 N2 chi0
    unfold coverEuler
    ring
  · intro N chi0 f20 b1 b2 hN hChi0 hF20 hb1 hEuler
    unfold coverEuler at hEuler
    have hB2Int : (N : ℤ) * (chi0 : ℤ) ≤ (b2 : ℤ) := by omega
    have hB2Nat : N * chi0 ≤ b2 := by exact_mod_cast hB2Int
    have hNPos : (0 : ℚ) < (N : ℚ) := by exact_mod_cast hN
    have hF20Pos : (0 : ℚ) < (f20 : ℚ) := by exact_mod_cast hF20
    have hDenPos : (0 : ℚ) < (N : ℚ) * (f20 : ℚ) := mul_pos hNPos hF20Pos
    rw [Nat.cast_mul, div_le_div_iff₀ hF20Pos hDenPos]
    have hCast : (N : ℚ) * (chi0 : ℚ) ≤ (b2 : ℚ) := by exact_mod_cast hB2Nat
    have hMul : (N : ℚ) * (chi0 : ℚ) * (f20 : ℚ) ≤ (b2 : ℚ) * (f20 : ℚ) :=
      mul_le_mul_of_nonneg_right hCast (le_of_lt hF20Pos)
    linarith
  · intro mX mZ n k HX HZ LZ LX A B hValid
    rcases hValid with ⟨hCSS, hLZ, hLX⟩
    have hCSS_T : HZ * HXᵀ = 0 := by
      have hT := congrArg Matrix.transpose hCSS
      simpa [Matrix.transpose_mul, Matrix.transpose_transpose] using hT
    have hLZT_T : LZ * HXᵀ = 0 := by
      have hT := congrArg Matrix.transpose hLZ
      simpa [Matrix.transpose_mul, Matrix.transpose_transpose] using hT
    have hLXT_T : LX * HZᵀ = 0 := by
      have hT := congrArg Matrix.transpose hLX
      simpa [Matrix.transpose_mul, Matrix.transpose_transpose] using hT
    dsimp only
    refine ⟨⟨hCSS, ?_, ?_⟩, ?_⟩
    · rw [Matrix.transpose_add, Matrix.mul_add, hLZ, zero_add, Matrix.transpose_mul,
          ← Matrix.mul_assoc, hCSS, Matrix.zero_mul]
    · rw [Matrix.transpose_add, Matrix.mul_add, hLX, zero_add, Matrix.transpose_mul,
          ← Matrix.mul_assoc, hCSS_T, Matrix.zero_mul]
    · rw [Matrix.transpose_add, Matrix.add_mul, Matrix.mul_add, Matrix.mul_add]
      have t1 : LZ * (B * HX)ᵀ = 0 := by
        rw [Matrix.transpose_mul, ← Matrix.mul_assoc, hLZT_T, Matrix.zero_mul]
      have t2 : A * HZ * LXᵀ = 0 := by
        rw [Matrix.mul_assoc, hLX, Matrix.mul_zero]
      have t3 : A * HZ * (B * HX)ᵀ = 0 := by
        rw [Matrix.transpose_mul, Matrix.mul_assoc A HZ, ← Matrix.mul_assoc HZ HXᵀ,
            hCSS_T, Matrix.zero_mul, Matrix.mul_zero]
      rw [t1, t2, t3, add_zero, zero_add, add_zero]

/-! ## Section 2: Principal Congruence Kernel `Gamma(p) <= SL(2, Z)` Trace Lower Bound -/

/-- Element of `SL(2, Z)` represented by its four integer entries with `a * d - b * c = 1`. -/
structure SL2Int where
  m00 : ℤ
  m01 : ℤ
  m10 : ℤ
  m11 : ℤ
  det_eq_one : m00 * m11 - m01 * m10 = 1

/-- Trace `m00 + m11` of an `SL(2, Z)` matrix. -/
def sl2Trace (M : SL2Int) : ℤ := M.m00 + M.m11

/-- Membership in the principal congruence subgroup `Gamma(p) = ker(SL(2, Z) -> SL(2, Z/pZ))`:
    `M = I + p * [[a, b], [c, d]]` over `ℤ`. -/
def InPrincipalCongruence (p : ℤ) (M : SL2Int) : Prop :=
  ∃ a b c d : ℤ, M.m00 = 1 + p * a ∧ M.m01 = p * b ∧ M.m10 = p * c ∧ M.m11 = 1 + p * d

/-- Explicit sharpness witness in `Gamma(2k + 1)` attaining `Tr = 2 - (2k + 1)^2` and
    `|Tr| = (2k + 1)^2 - 2` for every `k >= 1`. -/
def gammaMinWitness (k : ℤ) : SL2Int :=
  let p := 2 * k + 1
  { m00 := 1 - p * k
    m01 := p * (k * (k + 1) - 1)
    m10 := p
    m11 := 1 - p * (k + 1)
    det_eq_one := by ring }

/-- **Headline Theorem 2 (`thm_cqpe_principal_congruence_trace_lower_bound_and_systole`):**
    For every integer level `p >= 2` and every `M` in the principal congruence kernel `Gamma(p)`:
    1. Exact quadratic congruence identity: `p^2 ∣ (sl2Trace M - 2)`.
    2. For every non-parabolic element (`sl2Trace M ≠ 2`), `p^2 <= |sl2Trace M - 2|`.
    3. For every `p >= 3` and every non-parabolic `M in Gamma(p)`, both `p^2 - 2 <= |sl2Trace M|`
       and `p <= |sl2Trace M|` hold unconditionally, yielding the hyperbolic geodesic half-trace
       lower bound `|Tr(M)| / 2 >= (p^2 - 2) / 2` (hence logarithmic systolic growth `Omega(log N_p)`
       since `|PSL(2, Z/pZ)| = p (p^2 - 1) / 2 < p^3`).
    4. Exact constructive sharpness: for every `k >= 1` (`p = 2k + 1 >= 3`), `gammaMinWitness k`
       belongs to `Gamma(2k + 1)` and satisfies `sl2Trace (gammaMinWitness k) = 2 - (2k + 1)^2`
       and `|sl2Trace (gammaMinWitness k)| = (2k + 1)^2 - 2`. -/
theorem thm_cqpe_principal_congruence_trace_lower_bound_and_systole :
    (∀ (p : ℤ) (M : SL2Int), 2 ≤ p → InPrincipalCongruence p M →
      p ^ 2 ∣ (sl2Trace M - 2)) ∧
    (∀ (p : ℤ) (M : SL2Int), 2 ≤ p → InPrincipalCongruence p M → sl2Trace M ≠ 2 →
      p ^ 2 ≤ |sl2Trace M - 2|) ∧
    (∀ (p : ℤ) (M : SL2Int), 3 ≤ p → InPrincipalCongruence p M → sl2Trace M ≠ 2 →
      p ^ 2 - 2 ≤ |sl2Trace M| ∧ p ≤ |sl2Trace M|) ∧
    (∀ k : ℤ, 1 ≤ k →
      let p := 2 * k + 1
      InPrincipalCongruence p (gammaMinWitness k) ∧
      sl2Trace (gammaMinWitness k) = 2 - p ^ 2 ∧
      |sl2Trace (gammaMinWitness k)| = p ^ 2 - 2) := by
  have hDiv : ∀ (p : ℤ) (M : SL2Int), 2 ≤ p → InPrincipalCongruence p M →
      ∃ q : ℤ, sl2Trace M - 2 = p ^ 2 * q := by
    intro p M hp hCong
    rcases hCong with ⟨a, b, c, d, h00, h01, h10, h11⟩
    have hDet := M.det_eq_one
    rw [h00, h01, h10, h11] at hDet
    have hMulEq : p * (a + d + p * (a * d - b * c)) = 0 := by linarith
    have hpNe : p ≠ 0 := by linarith
    have hSum : a + d = -p * (a * d - b * c) := by
      have h0 : a + d + p * (a * d - b * c) = 0 := (mul_eq_zero.mp hMulEq).resolve_left hpNe
      linarith
    refine ⟨-(a * d - b * c), ?_⟩
    unfold sl2Trace
    rw [h00, h11]
    calc
      1 + p * a + (1 + p * d) - 2 = p * (a + d) := by ring
      _ = p * (-p * (a * d - b * c)) := by rw [hSum]
      _ = p ^ 2 * -(a * d - b * c) := by ring
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro p M hp hCong
    rcases hDiv p M hp hCong with ⟨q, hq⟩
    exact ⟨q, hq⟩
  · intro p M hp hCong hNe2
    rcases hDiv p M hp hCong with ⟨q, hq⟩
    have hqNe : q ≠ 0 := by
      intro hq0
      rw [hq0, mul_zero] at hq
      exact hNe2 (by linarith)
    have hAbsQ : 1 ≤ |q| := by
      rcases lt_or_gt_of_ne hqNe with hNeg | hPos
      · rw [abs_of_neg hNeg]; omega
      · rw [abs_of_pos hPos]; omega
    have hp2Pos : (0 : ℤ) ≤ p ^ 2 := by nlinarith
    calc
      p ^ 2 = p ^ 2 * 1 := (mul_one _).symm
      _ ≤ p ^ 2 * |q| := mul_le_mul_of_nonneg_left hAbsQ hp2Pos
      _ = |p ^ 2| * |q| := by rw [abs_of_nonneg hp2Pos]
      _ = |p ^ 2 * q| := (abs_mul _ _).symm
      _ = |sl2Trace M - 2| := by rw [hq]
  · intro p M hp3 hCong hNe2
    have hp2 : 2 ≤ p := by linarith
    rcases hDiv p M hp2 hCong with ⟨q, hq⟩
    have hqNe : q ≠ 0 := by
      intro hq0
      rw [hq0, mul_zero] at hq
      exact hNe2 (by linarith)
    have hTrEq : sl2Trace M = 2 + p ^ 2 * q := by linarith
    have hp2Ge9 : 9 ≤ p ^ 2 := by nlinarith
    have hBound : p ^ 2 - 2 ≤ |sl2Trace M| := by
      rw [hTrEq]
      rcases lt_or_gt_of_ne hqNe with hNeg | hPos
      · have hqLe : q ≤ -1 := by omega
        have hProd : p ^ 2 * q ≤ -p ^ 2 := by nlinarith
        have hNegVal : 2 + p ^ 2 * q ≤ 0 := by linarith
        rw [abs_of_nonpos hNegVal]
        linarith
      · have hqGe : 1 ≤ q := by omega
        have hProd : p ^ 2 ≤ p ^ 2 * q := by nlinarith
        have hPosVal : 0 ≤ 2 + p ^ 2 * q := by linarith
        rw [abs_of_nonneg hPosVal]
        linarith
    have hGeP : p ≤ p ^ 2 - 2 := by nlinarith
    exact ⟨hBound, le_trans hGeP hBound⟩
  · intro k hk
    dsimp only
    refine ⟨?_, ?_, ?_⟩
    · refine ⟨-k, k * (k + 1) - 1, 1, -(k + 1), ?_, ?_, ?_, ?_⟩ <;>
        simp [gammaMinWitness] <;> ring
    · unfold sl2Trace gammaMinWitness
      dsimp only
      ring
    · have hTr : sl2Trace (gammaMinWitness k) = 2 - (2 * k + 1) ^ 2 := by
        unfold sl2Trace gammaMinWitness
        dsimp only
        ring
      rw [hTr]
      have hNeg : 2 - (2 * k + 1) ^ 2 ≤ 0 := by nlinarith
      rw [abs_of_nonpos hNeg]
      ring

/-! ## Section 3: Zero-Leakage Binary-Qutrit Unitary Subgroup, Bare Leakage, and Hoeffding Shots -/

/-- Zero-leakage predicate on a `4 x 4` binary-encoded single-qutrit operator over a ring `R`:
    the leakage basis vector `|11>` (index `3`) is fixed identically (`U 3 3 = 1`) with zero
    coupling to or from the `3`-dimensional valid qutrit subspace `{|00>, |01>, |10>}`. -/
def FixesLeakage {R : Type*} [Zero R] [One R] (U : Matrix (Fin 4) (Fin 4) R) : Prop :=
  U 3 3 = 1 ∧ (∀ i : Fin 4, i ≠ 3 → U 3 i = 0) ∧ (∀ i : Fin 4, i ≠ 3 → U i 3 = 0)

/-- Exact zero-leakage cyclic shift `X_3` on `Fin 4`: `|00> -> |01> -> |10> -> |00>`, `|11> -> |11>`. -/
def matX3ZeroLeak : Matrix (Fin 4) (Fin 4) ℤ :=
  fun i j =>
    if (i = 1 ∧ j = 0) ∨ (i = 2 ∧ j = 1) ∨ (i = 0 ∧ j = 2) ∨ (i = 3 ∧ j = 3) then 1 else 0

/-- Broken naive lowering `x q1; cx q1, q0` on `Fin 4`: sends `|00> -> |11>`, leaking out of the
    computational qutrit subspace. -/
def matX3Broken : Matrix (Fin 4) (Fin 4) ℤ :=
  fun i j =>
    if (i = 3 ∧ j = 0) ∨ (i = 0 ∧ j = 1) ∨ (i = 1 ∧ j = 2) ∨ (i = 2 ∧ j = 3) then 1 else 0

/-- Binary-qutrit state `|00>, |01>, |10>` encoded as `(b0, b1) : Bool x Bool`. -/
def qutritBits (t : Fin 3) : Bool × Bool :=
  match t with
  | ⟨0, _⟩ => (false, false)
  | ⟨1, _⟩ => (false, true)
  | ⟨2, _⟩ => (true, false)

/-- Whether Pauli index `p : Fin 4` (`0=I, 1=X, 2=Y, 3=Z`) flips a computational bit. -/
def pauliFlips (p : Fin 4) : Bool := p.val == 1 || p.val == 2

/-- Intra-qutrit 2-qubit Pauli leakage indicator: true iff applying `(p0, p1)` maps `t` into `|11>`. -/
def intraLeaks (p0 p1 : Fin 4) (t : Fin 3) : Bool :=
  let (b0, b1) := qutritBits t
  xor b0 (pauliFlips p0) && xor b1 (pauliFlips p1)

/-- Inter-qutrit 2-qubit Pauli leakage indicator for target bits `(bitA, bitB) : Fin 2 x Fin 2`. -/
def interLeaks (bitA bitB : Fin 2) (pA pB : Fin 4) (tA tB : Fin 3) : Bool :=
  let (a0, a1) := qutritBits tA
  let (b0, b1) := qutritBits tB
  let a0' := if bitA.val == 0 then xor a0 (pauliFlips pA) else a0
  let a1' := if bitA.val == 1 then xor a1 (pauliFlips pA) else a1
  let b0' := if bitB.val == 0 then xor b0 (pauliFlips pB) else b0
  let b1' := if bitB.val == 1 then xor b1 (pauliFlips pB) else b1
  (a0' && a1') || (b0' && b1')

/-- Non-identity 2-qubit Pauli set (`15` elements). -/
def nonIdPaulis2Q : Finset (Fin 4 × Fin 4) :=
  Finset.univ.filter fun p => p ≠ (0, 0)

/-- Exact rational intra-qutrit bare leakage rate across all `15` non-identity 2-qubit Paulis
    and all `3` valid qutrit basis states. -/
def bareIntraLeakRate : ℚ :=
  ((∑ p ∈ nonIdPaulis2Q, ∑ t : Fin 3, if intraLeaks p.1 p.2 t then (1 : ℕ) else 0 : ℕ) : ℚ) /
    ((nonIdPaulis2Q.card * 3 : ℕ) : ℚ)

/-- Exact rational inter-qutrit bare leakage rate across all `15` non-identity 2-qubit Paulis
    and all `9` valid 2-qutrit basis states. -/
def bareInterLeakRate (bitA bitB : Fin 2) : ℚ :=
  ((∑ p ∈ nonIdPaulis2Q, ∑ tA : Fin 3, ∑ tB : Fin 3,
      if interLeaks bitA bitB p.1 p.2 tA tB then (1 : ℕ) else 0 : ℕ) : ℚ) /
    ((nonIdPaulis2Q.card * 9 : ℕ) : ℚ)

private theorem exp_le_exp_of_le {a b : ℝ} (h : a ≤ b) : Real.exp a ≤ Real.exp b := by
  rcases lt_or_eq_of_le h with hLt | rfl
  · exact le_of_lt (Real.exp_lt_exp.mpr hLt)
  · exact le_refl _

/-- **Headline Theorem 3 (`thm_cqpe_zero_leakage_qutrit_embedding_and_hoeffding_budget`):**
    1. Over any commutative star-ring `R`, `FixesLeakage` is closed under identity, matrix
       composition (`U * V`), conjugate transpose (`Uᴴ`), and preserves the `3`-dimensional
       valid qutrit subspace (`v 3 = 0 -> (U *ᵥ v) 3 = 0`).
    2. Concrete zero-leakage gate `matX3ZeroLeak` satisfies `FixesLeakage` and exact unitarity
       `matX3ZeroLeakᵀ * matX3ZeroLeak = 1`, whereas the broken lowering `matX3Broken` fails
       `FixesLeakage` (`matX3Broken 3 0 = 1`).
    3. Exact microscopic bare leakage rates `bareIntraLeakRate = 4 / 15` and
       `bareInterLeakRate bitA bitB = 44 / 135` for all `(bitA, bitB) : Fin 2 x Fin 2`.
    4. Exact Hoeffding finite-shot sufficiency bound: for every accuracy `eps > 0`, failure
       probability `delta in (0, 1)`, and shot count `N >= (2 / eps^2) * log(2 / delta)`,
       `2 * exp(-(N * eps^2) / 2) <= delta`. -/
theorem thm_cqpe_zero_leakage_qutrit_embedding_and_hoeffding_budget :
    (∀ {R : Type*} [CommRing R] [StarRing R] (U V : Matrix (Fin 4) (Fin 4) R),
      FixesLeakage (1 : Matrix (Fin 4) (Fin 4) R) ∧
      (FixesLeakage U → FixesLeakage V → FixesLeakage (U * V)) ∧
      (FixesLeakage U → FixesLeakage Uᴴ) ∧
      (FixesLeakage U → ∀ v : Fin 4 → R, v 3 = 0 → (U *ᵥ v) 3 = 0)) ∧
    (FixesLeakage matX3ZeroLeak ∧
      matX3ZeroLeakᵀ * matX3ZeroLeak = 1 ∧
      ¬ FixesLeakage matX3Broken) ∧
    (bareIntraLeakRate = 4 / 15 ∧
      ∀ bitA bitB : Fin 2, bareInterLeakRate bitA bitB = 44 / 135) ∧
    (∀ eps delta N : ℝ, 0 < eps → 0 < delta → delta < 1 →
      (2 / eps ^ 2) * Real.log (2 / delta) ≤ N →
      2 * Real.exp (-(N * eps ^ 2) / 2) ≤ delta) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro R _ _ U V
    refine ⟨?_, ?_, ?_, ?_⟩
    · refine ⟨by simp, ?_, ?_⟩
      · intro i hi; simp [hi.symm]
      · intro i hi; simp [hi]
    · intro hU hV
      rcases hU with ⟨hU33, hUrow, hUcol⟩
      rcases hV with ⟨hV33, hVrow, hVcol⟩
      refine ⟨?_, ?_, ?_⟩
      · rw [Matrix.mul_apply, Fin.sum_univ_four]
        rw [hUrow 0 (by decide), hUrow 1 (by decide), hUrow 2 (by decide), hU33, hV33]
        simp
      · intro i hi
        rw [Matrix.mul_apply, Fin.sum_univ_four]
        rw [hUrow 0 (by decide), hUrow 1 (by decide), hUrow 2 (by decide), hU33, hVrow i hi]
        simp
      · intro i hi
        rw [Matrix.mul_apply, Fin.sum_univ_four]
        rw [hVcol 0 (by decide), hVcol 1 (by decide), hVcol 2 (by decide), hV33, hUcol i hi]
        simp
    · intro hU
      rcases hU with ⟨hU33, hUrow, hUcol⟩
      refine ⟨?_, ?_, ?_⟩
      · simp [Matrix.conjTranspose_apply, hU33]
      · intro i hi; simp [Matrix.conjTranspose_apply, hUcol i hi]
      · intro i hi; simp [Matrix.conjTranspose_apply, hUrow i hi]
    · intro hU v hv3
      rcases hU with ⟨_, hUrow, _⟩
      rw [Matrix.mulVec, dotProduct, Fin.sum_univ_four]
      rw [hUrow 0 (by decide), hUrow 1 (by decide), hUrow 2 (by decide), hv3]
      simp
  · refine ⟨?_, ?_, ?_⟩
    · refine ⟨by decide, ?_, ?_⟩
      · intro i hi; fin_cases i <;> first | contradiction | decide
      · intro i hi; fin_cases i <;> first | contradiction | decide
    · ext i j
      fin_cases i <;> fin_cases j <;> decide
    · intro hB
      have h30 : matX3Broken 3 0 = 0 := hB.2.1 0 (by decide)
      have h30One : matX3Broken 3 0 = 1 := by decide
      omega
  · have hCard15 : nonIdPaulis2Q.card = 15 := by decide
    have hIntra12 :
        (∑ p ∈ nonIdPaulis2Q, ∑ t : Fin 3, if intraLeaks p.1 p.2 t then (1 : ℕ) else 0) = 12 := by
      decide
    have hInter44 : ∀ bitA bitB : Fin 2,
        (∑ p ∈ nonIdPaulis2Q, ∑ tA : Fin 3, ∑ tB : Fin 3,
          if interLeaks bitA bitB p.1 p.2 tA tB then (1 : ℕ) else 0) = 44 := by
      decide
    refine ⟨?_, ?_⟩
    · simp only [bareIntraLeakRate, hIntra12, hCard15]; norm_num
    · intro bitA bitB
      simp only [bareInterLeakRate, hInter44 bitA bitB, hCard15]; norm_num
  · intro eps delta N hEps hDelta _hDeltaLt hN
    have hEpsSqPos : 0 < eps ^ 2 := sq_pos_of_pos hEps
    have hMul : 2 * Real.log (2 / delta) ≤ N * eps ^ 2 := by
      have h1 := mul_le_mul_of_nonneg_right hN (le_of_lt hEpsSqPos)
      have hCancel : (2 / eps ^ 2) * Real.log (2 / delta) * eps ^ 2 = 2 * Real.log (2 / delta) := by
        field_simp
      linarith
    have hExpArg : -(N * eps ^ 2) / 2 ≤ -Real.log (2 / delta) := by linarith
    have hExpLe : Real.exp (-(N * eps ^ 2) / 2) ≤ Real.exp (-Real.log (2 / delta)) :=
      exp_le_exp_of_le hExpArg
    have hPosRatio : 0 < 2 / delta := div_pos (by norm_num) hDelta
    have hExpInv : Real.exp (-Real.log (2 / delta)) = delta / 2 := by
      rw [Real.exp_neg, Real.exp_log hPosRatio, inv_div]
    rw [hExpInv] at hExpLe
    linarith

/-! ## Section 4: SSA Cut Laminarity and Exact Gaussian Wiener/Petz Root-Fidelity Bound -/

/-- Strong Subadditivity (SSA) for a finite-subsystem entropy functional `S : Finset α → ℝ`. -/
def HasSubmodularSSA {α : Type*} [DecidableEq α] (S : Finset α → ℝ) : Prop :=
  ∀ A B : Finset α, S (A ∪ B) + S (A ∩ B) ≤ S A + S B

/-- Mutual information `I(A : B) = S(A) + S(B) - S(A ∪ B)`. -/
def mutualInfo {α : Type*} [DecidableEq α] (S : Finset α → ℝ) (A B : Finset α) : ℝ :=
  S A + S B - S (A ∪ B)

/-- Conditional mutual information `I(A : B | C) = S(A ∪ C) + S(B ∪ C) - S(C) - S(A ∪ B ∪ C)`. -/
def condMutualInfo {α : Type*} [DecidableEq α] (S : Finset α → ℝ) (A B C : Finset α) : ℝ :=
  S (A ∪ C) + S (B ∪ C) - S C - S (A ∪ B ∪ C)

/-- Autonomous cut predicate: `A ⊆ V`, `|A| >= 2`, and every nontrivial bipartition `X ⊂ A`
    satisfies `I(A : V \ A) < I(X : A \ X)` (`E_ext(A) < B_int(A)`). -/
def IsAutonomousRegion {α : Type*} [DecidableEq α] (S : Finset α → ℝ) (V A : Finset α) : Prop :=
  A ⊆ V ∧ 2 ≤ A.card ∧ ∀ X : Finset α, X.Nonempty → X ⊂ A →
    mutualInfo S A (V \ A) < mutualInfo S X (A \ X)

/-- Exact Gaussian Bhattacharyya/Wiener recovery root fidelity for eigenmode conditional-variance
    ratio `r = Sigma_{I|BE} / Sigma_{I|B} in (0, 1]`. -/
noncomputable def gaussianRecoveryRootFidelity (r : ℝ) : ℝ :=
  Real.sqrt (Real.sqrt r) / Real.sqrt ((1 + r) / 2)

/-- Exact Gaussian conditional mutual information `I(I : E | B) = -(1/2) log r` for variance ratio `r`. -/
noncomputable def gaussianCondMI (r : ℝ) : ℝ :=
  -(1 / 2) * Real.log r

private theorem union_assoc_comm_3 {α : Type*} [DecidableEq α] (A B C : Finset α) :
    B ∪ C ∪ A = A ∪ B ∪ C := by
  ext x; simp only [Finset.mem_union]; tauto

private theorem union_right_comm {α : Type*} [DecidableEq α] (A B C : Finset α) :
    A ∪ C ∪ B = A ∪ B ∪ C := by
  ext x; simp only [Finset.mem_union]; tauto

private theorem union_four_1 {α : Type*} [DecidableEq α] (X Y Z W : Finset α) :
    (X ∪ Y) ∪ (Z ∪ W) = X ∪ Y ∪ Z ∪ W := by
  ext x; simp only [Finset.mem_union]; tauto

private theorem union_four_2 {α : Type*} [DecidableEq α] (X Y Z W : Finset α) :
    (X ∪ Z) ∪ (Y ∪ W) = X ∪ Y ∪ Z ∪ W := by
  ext x; simp only [Finset.mem_union]; tauto

private theorem union_four_3 {α : Type*} [DecidableEq α] (X Y Z W : Finset α) :
    (X ∪ Y) ∪ W ∪ Z = X ∪ Y ∪ Z ∪ W := by
  ext x; simp only [Finset.mem_union]; tauto

private theorem union_four_4 {α : Type*} [DecidableEq α] (X Y Z W : Finset α) :
    (X ∪ Z) ∪ W ∪ Y = X ∪ Y ∪ Z ∪ W := by
  ext x; simp only [Finset.mem_union]; tauto

private theorem cmi_nonneg {α : Type*} [DecidableEq α] {S : Finset α → ℝ}
    (hSSA : HasSubmodularSSA S) {A B C : Finset α} (hDisj : Disjoint A B) :
    0 ≤ condMutualInfo S A B C := by
  have hU : (A ∪ C) ∪ (B ∪ C) = A ∪ B ∪ C := by
    ext x; simp only [Finset.mem_union]; tauto
  have hI : (A ∪ C) ∩ (B ∪ C) = C := by
    ext x
    simp only [Finset.mem_inter, Finset.mem_union]
    constructor
    · rintro ⟨hxA | hxC, hxB | hxC'⟩
      · exact False.elim (Finset.disjoint_left.mp hDisj hxA hxB)
      · exact hxC'
      · exact hxC
      · exact hxC
    · intro hxC; exact ⟨Or.inr hxC, Or.inr hxC⟩
  have h := hSSA (A ∪ C) (B ∪ C)
  rw [hU, hI] at h
  unfold condMutualInfo
  linarith

private theorem ssa_crossing_identity {α : Type*} [DecidableEq α] (S : Finset α → ℝ)
    (X Y Z W : Finset α) :
    (mutualInfo S (X ∪ Y) (Z ∪ W) + mutualInfo S (X ∪ Z) (Y ∪ W)) -
      (mutualInfo S X Y + mutualInfo S X Z) =
      2 * condMutualInfo S Y Z X +
      condMutualInfo S (X ∪ Y) W Z +
      condMutualInfo S (X ∪ Z) W Y := by
  unfold mutualInfo condMutualInfo
  rw [Finset.union_comm Y X, Finset.union_comm Z X, Finset.union_comm W Z, Finset.union_comm W Y,
      union_assoc_comm_3 X Y Z, union_right_comm X Y Z, union_four_1 X Y Z W,
      union_four_2 X Y Z W, union_four_3 X Y Z W, union_four_4 X Y Z W]
  ring

private theorem sqrt_sqrt_eq_exp_quarter_log {r : ℝ} (hr : 0 < r) :
    Real.sqrt (Real.sqrt r) = Real.exp ((1 / 4) * Real.log r) := by
  set x := Real.exp ((1 / 4) * Real.log r)
  have hxPos : 0 < x := Real.exp_pos _
  have hxSq : x * x = Real.exp ((1 / 2) * Real.log r) := by
    change Real.exp ((1 / 4) * Real.log r) * Real.exp ((1 / 4) * Real.log r) = _
    rw [← Real.exp_add]
    congr 1; ring
  have hxFourth : (x * x) * (x * x) = r := by
    rw [hxSq, ← Real.exp_add]
    have hLog : (1 / 2) * Real.log r + (1 / 2) * Real.log r = Real.log r := by ring
    rw [hLog, Real.exp_log hr]
  have hSqrtR : Real.sqrt r = x * x :=
    (Real.sqrt_eq_iff_mul_self_eq (le_of_lt hr) (mul_nonneg (le_of_lt hxPos) (le_of_lt hxPos))).mpr
      hxFourth.symm
  rw [hSqrtR]
  exact (Real.sqrt_eq_iff_mul_self_eq (mul_nonneg (le_of_lt hxPos) (le_of_lt hxPos))
    (le_of_lt hxPos)).mpr rfl

/-- **Headline Theorem 4 (`thm_cqpe_ssa_laminarity_and_gaussian_petz_recovery_bound`):**
    1. Under any submodular SSA entropy functional `S`, conditional mutual information is
       nonnegative (`0 <= condMutualInfo S A B C` for disjoint `A, B`) and every pair of
       autonomous regions `A, B <= V` is laminar (`Disjoint A B \/ A <= B \/ B <= A`), proving
       exact zero proper crossing overlaps.
    2. For every Gaussian conditional-variance ratio `r in (0, 1]`, the exact Wiener/Petz
       Bhattacharyya recovery root fidelity satisfies
       `exp(-gaussianCondMI r / 2) <= gaussianRecoveryRootFidelity r <= 1`, with exact unit
       recovery `gaussianRecoveryRootFidelity 1 = 1` at `gaussianCondMI 1 = 0`. -/
theorem thm_cqpe_ssa_laminarity_and_gaussian_petz_recovery_bound :
    (∀ {α : Type*} [DecidableEq α] (S : Finset α → ℝ) (V : Finset α),
      HasSubmodularSSA S →
      (∀ A B C : Finset α, Disjoint A B → 0 ≤ condMutualInfo S A B C) ∧
      (∀ A B : Finset α, IsAutonomousRegion S V A → IsAutonomousRegion S V B →
        Disjoint A B ∨ A ⊆ B ∨ B ⊆ A)) ∧
    (∀ r : ℝ, 0 < r → r ≤ 1 →
      Real.exp (-gaussianCondMI r / 2) ≤ gaussianRecoveryRootFidelity r ∧
      gaussianRecoveryRootFidelity r ≤ 1) ∧
    (gaussianCondMI 1 = 0 ∧ gaussianRecoveryRootFidelity 1 = 1) := by
  refine ⟨?_, ?_, ?_⟩
  · intro α _ S V hSSA
    refine ⟨fun A B C hD => cmi_nonneg hSSA hD, ?_⟩
    intro A B hA hB
    by_cases hDisj : Disjoint A B
    · exact Or.inl hDisj
    · by_cases hSubAB : A ⊆ B
      · exact Or.inr (Or.inl hSubAB)
      · by_cases hSubBA : B ⊆ A
        · exact Or.inr (Or.inr hSubBA)
        · exfalso
          set X := A ∩ B
          set Y := A \ B
          set Z := B \ A
          set W := V \ (A ∪ B)
          have hXne : X.Nonempty := Finset.not_disjoint_iff_nonempty_inter.mp hDisj
          have hYne : Y.Nonempty := Finset.sdiff_nonempty.mpr hSubAB
          have hZne : Z.Nonempty := Finset.sdiff_nonempty.mpr hSubBA
          have hXssA : X ⊂ A := by
            rw [Finset.ssubset_iff_subset_ne]
            refine ⟨Finset.inter_subset_left, ?_⟩
            intro hEq
            have hAB : A ⊆ B := by rw [← hEq]; exact Finset.inter_subset_right
            exact hSubAB hAB
          have hXssB : X ⊂ B := by
            rw [Finset.ssubset_iff_subset_ne]
            refine ⟨Finset.inter_subset_right, ?_⟩
            intro hEq
            have hBA : B ⊆ A := by rw [← hEq]; exact Finset.inter_subset_left
            exact hSubBA hBA
          have hAeq : X ∪ Y = A := by
            ext u; simp only [X, Y, Finset.mem_union, Finset.mem_inter, Finset.mem_sdiff]; tauto
          have hBeq : X ∪ Z = B := by
            ext u; simp only [X, Z, Finset.mem_union, Finset.mem_inter, Finset.mem_sdiff]; tauto
          have hAsdiffX : A \ X = Y := by
            ext u; simp only [X, Y, Finset.mem_sdiff, Finset.mem_inter]; tauto
          have hBsdiffX : B \ X = Z := by
            ext u; simp only [X, Z, Finset.mem_sdiff, Finset.mem_inter]; tauto
          have hVsdiffA : V \ A = Z ∪ W := by
            ext u
            simp only [Z, W, Finset.mem_sdiff, Finset.mem_union]
            constructor
            · intro ⟨huV, huNA⟩
              by_cases huB : u ∈ B
              · exact Or.inl ⟨huB, huNA⟩
              · exact Or.inr ⟨huV, by tauto⟩
            · rintro (⟨huB, huNA⟩ | ⟨huV, huNAB⟩)
              · exact ⟨hB.1 huB, huNA⟩
              · exact ⟨huV, fun huA => huNAB (Or.inl huA)⟩
          have hVsdiffB : V \ B = Y ∪ W := by
            ext u
            simp only [Y, W, Finset.mem_sdiff, Finset.mem_union]
            constructor
            · intro ⟨huV, huNB⟩
              by_cases huA : u ∈ A
              · exact Or.inl ⟨huA, huNB⟩
              · exact Or.inr ⟨huV, by tauto⟩
            · rintro (⟨huA, huNB⟩ | ⟨huV, huNAB⟩)
              · exact ⟨hA.1 huA, huNB⟩
              · exact ⟨huV, fun huB => huNAB (Or.inr huB)⟩
          have hLtA : mutualInfo S (X ∪ Y) (Z ∪ W) < mutualInfo S X Y := by
            rw [hAeq, ← hVsdiffA, ← hAsdiffX]
            exact hA.2.2 X hXne hXssA
          have hLtB : mutualInfo S (X ∪ Z) (Y ∪ W) < mutualInfo S X Z := by
            rw [hBeq, ← hVsdiffB, ← hBsdiffX]
            exact hB.2.2 X hXne hXssB
          have hDisjYZ : Disjoint Y Z := by
            rw [Finset.disjoint_left]
            intro u huY huZ
            exact (Finset.mem_sdiff.mp huY).2 (Finset.mem_sdiff.mp huZ).1
          have hDisjAW : Disjoint (X ∪ Y) W := by
            rw [hAeq, Finset.disjoint_left]
            intro u huA huW
            exact (Finset.mem_sdiff.mp huW).2 (Finset.mem_union.mpr (Or.inl huA))
          have hDisjBW : Disjoint (X ∪ Z) W := by
            rw [hBeq, Finset.disjoint_left]
            intro u huB huW
            exact (Finset.mem_sdiff.mp huW).2 (Finset.mem_union.mpr (Or.inr huB))
          have hC1 := cmi_nonneg hSSA (C := X) hDisjYZ
          have hC2 := cmi_nonneg hSSA (C := Z) hDisjAW
          have hC3 := cmi_nonneg hSSA (C := Y) hDisjBW
          have hId := ssa_crossing_identity S X Y Z W
          linarith
  · intro r hrPos hrLe1
    have hMidPos : 0 < (1 + r) / 2 := by linarith
    have hMidLe1 : (1 + r) / 2 ≤ 1 := by linarith
    have hDenPos : 0 < Real.sqrt ((1 + r) / 2) := Real.sqrt_pos.mpr hMidPos
    have hDenLe1 : Real.sqrt ((1 + r) / 2) ≤ 1 := by
      calc
        Real.sqrt ((1 + r) / 2) ≤ Real.sqrt 1 := Real.sqrt_le_sqrt hMidLe1
        _ = 1 := Real.sqrt_one
    have hNumNonneg : 0 ≤ Real.sqrt (Real.sqrt r) := Real.sqrt_nonneg _
    have hExpEq : Real.exp (-gaussianCondMI r / 2) = Real.sqrt (Real.sqrt r) := by
      unfold gaussianCondMI
      rw [sqrt_sqrt_eq_exp_quarter_log hrPos]
      congr 1; ring
    refine ⟨?_, ?_⟩
    · rw [hExpEq]
      unfold gaussianRecoveryRootFidelity
      rw [le_div_iff₀ hDenPos]
      calc
        Real.sqrt (Real.sqrt r) * Real.sqrt ((1 + r) / 2) ≤ Real.sqrt (Real.sqrt r) * 1 :=
          mul_le_mul_of_nonneg_left hDenLe1 hNumNonneg
        _ = Real.sqrt (Real.sqrt r) := mul_one _
    · unfold gaussianRecoveryRootFidelity
      rw [div_le_one hDenPos]
      have hAmGm : Real.sqrt r ≤ (1 + r) / 2 := by
        have hSq : 0 ≤ (1 - Real.sqrt r) ^ 2 := sq_nonneg _
        have hSqr : Real.sqrt r ^ 2 = r := Real.sq_sqrt (le_of_lt hrPos)
        nlinarith
      exact Real.sqrt_le_sqrt hAmGm
  · unfold gaussianCondMI gaussianRecoveryRootFidelity
    simp

/-! ## Section 5: Split-Brain Callosotomy Margin Lift and Graded Unity Monotonicity -/

/-- Whole-brain autonomous margin under internal cohesion `g_int`, callosal coupling `g_c`,
    and per-hemisphere environmental leakage `gamma`. -/
def macroMargin (g_int g_c gamma : ℝ) : ℝ := min g_c g_int - 2 * gamma

/-- Individual-hemisphere autonomous margin (`B_int(H) - E_ext(H) = g_int - (g_c + gamma)`). -/
def hemiMargin (g_int g_c gamma : ℝ) : ℝ := g_int - g_c - gamma

/-- Capacity-normalized graded unity `u(A) = max(0, min(1, (bInt - eExt) / cap))`. -/
noncomputable def gradedUnity (bInt eExt cap : ℝ) : ℝ := max 0 (min 1 ((bInt - eExt) / cap))

/-- **Headline Theorem 5 (`thm_cqpe_split_brain_callosotomy_margin_lift_and_graded_unity`):**
    1. Under synthetic or surgical callosotomy attenuation `g_c |-> (1 - p) * g_c` (`0 <= p <= 1`),
       each individual hemisphere's autonomous margin rises by **exact `+p * g_c`**
       (`hemiMargin g_int ((1 - p) * g_c) gamma - hemiMargin g_int g_c gamma = p * g_c`, strictly
       positive for `p > 0, g_c > 0`), while `macroMargin` is non-increasing and strictly drops
       whenever `0 < p`, `0 < g_c`, and `(1 - p) * g_c < g_int`.
    2. Exact three-regime separation (`unified`: `macro > 0, hemi <= 0`; `nested`: `macro > 0,
       hemi > 0`; `split`: `macro <= 0, hemi > 0`).
    3. Capacity-normalized `gradedUnity bInt eExt cap` lies in `[0, 1]`, is strictly positive
       iff `eExt < bInt` (for `cap > 0`), and strictly drops under sedation attenuation
       `bInt2 < bInt1` when `eExt < bInt1` and `bInt2 - eExt < cap`. -/
theorem thm_cqpe_split_brain_callosotomy_margin_lift_and_graded_unity :
    (∀ g_int g_c gamma p : ℝ,
      hemiMargin g_int ((1 - p) * g_c) gamma - hemiMargin g_int g_c gamma = p * g_c ∧
      (0 ≤ p → 0 ≤ g_c → macroMargin g_int ((1 - p) * g_c) gamma ≤ macroMargin g_int g_c gamma) ∧
      (0 < p → 0 < g_c → (1 - p) * g_c < g_int →
        macroMargin g_int ((1 - p) * g_c) gamma < macroMargin g_int g_c gamma ∧
        hemiMargin g_int g_c gamma < hemiMargin g_int ((1 - p) * g_c) gamma)) ∧
    (∀ g_int g_c gamma : ℝ,
      (2 * gamma < g_c → 2 * gamma < g_int → g_int - gamma ≤ g_c →
        0 < macroMargin g_int g_c gamma ∧ hemiMargin g_int g_c gamma ≤ 0) ∧
      (2 * gamma < g_c → 2 * gamma < g_int → g_c < g_int - gamma →
        0 < macroMargin g_int g_c gamma ∧ 0 < hemiMargin g_int g_c gamma) ∧
      (g_c ≤ 2 * gamma → g_c + gamma < g_int →
        macroMargin g_int g_c gamma ≤ 0 ∧ 0 < hemiMargin g_int g_c gamma)) ∧
    (∀ bInt eExt cap : ℝ, 0 < cap →
      0 ≤ gradedUnity bInt eExt cap ∧
      gradedUnity bInt eExt cap ≤ 1 ∧
      (0 < gradedUnity bInt eExt cap ↔ eExt < bInt)) ∧
    (∀ bInt1 bInt2 eExt cap : ℝ, 0 < cap → eExt < bInt1 → bInt2 < bInt1 →
      bInt2 - eExt < cap →
      gradedUnity bInt2 eExt cap < gradedUnity bInt1 eExt cap) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro g_int g_c gamma p
    unfold macroMargin hemiMargin
    refine ⟨by ring, ?_, ?_⟩
    · intro hp hgc
      have hLe : (1 - p) * g_c ≤ g_c := by nlinarith
      have hMin : min ((1 - p) * g_c) g_int ≤ min g_c g_int :=
        le_min (le_trans (min_le_left _ _) hLe) (min_le_right _ _)
      linarith
    · intro hp hgc hLtInt
      have hLtGc : (1 - p) * g_c < g_c := by nlinarith
      have hMinLt : min ((1 - p) * g_c) g_int < min g_c g_int := by
        rw [min_eq_left (le_of_lt hLtInt)]
        exact lt_min hLtGc hLtInt
      exact ⟨by linarith, by nlinarith⟩
  · intro g_int g_c gamma
    unfold macroMargin hemiMargin
    refine ⟨fun h1 h2 h3 => ⟨by have := lt_min h1 h2; linarith, by linarith⟩,
            fun h1 h2 h3 => ⟨by have := lt_min h1 h2; linarith, by linarith⟩,
            fun h1 h2 => ⟨by have := min_le_left g_c g_int; linarith, by linarith⟩⟩
  · intro bInt eExt cap hCap
    unfold gradedUnity
    refine ⟨le_max_left 0 _, max_le (by norm_num) (min_le_left 1 _), ?_⟩
    constructor
    · intro hPos
      have hMinPos : 0 < min 1 ((bInt - eExt) / cap) := by
        by_contra hLe
        have hLe0 : min 1 ((bInt - eExt) / cap) ≤ 0 := not_lt.mp hLe
        have hMax0 : max 0 (min 1 ((bInt - eExt) / cap)) ≤ 0 := max_le (le_refl 0) hLe0
        linarith
      have hDivPos : 0 < (bInt - eExt) / cap := lt_of_lt_of_le hMinPos (min_le_right _ _)
      have hSubPos : 0 < bInt - eExt := by
        have hMul : 0 < ((bInt - eExt) / cap) * cap := mul_pos hDivPos hCap
        rw [div_mul_cancel₀ _ (ne_of_gt hCap)] at hMul
        exact hMul
      linarith
    · intro hLt
      have hDivPos : 0 < (bInt - eExt) / cap := div_pos (by linarith) hCap
      exact lt_of_lt_of_le (lt_min (by norm_num) hDivPos) (le_max_right _ _)
  · intro bInt1 bInt2 eExt cap hCap hLt1 hDrop hBelowCap
    unfold gradedUnity
    have hR1Pos : 0 < (bInt1 - eExt) / cap := div_pos (by linarith) hCap
    have hR2Lt1 : (bInt2 - eExt) / cap < 1 := (div_lt_one hCap).mpr hBelowCap
    have hR2LtR1 : (bInt2 - eExt) / cap < (bInt1 - eExt) / cap :=
      div_lt_div_of_pos_right (by linarith) hCap
    have hM1Pos : 0 < min 1 ((bInt1 - eExt) / cap) := lt_min (by norm_num) hR1Pos
    have hM2LtM1 : min 1 ((bInt2 - eExt) / cap) < min 1 ((bInt1 - eExt) / cap) := by
      rw [min_eq_right (le_of_lt hR2Lt1)]
      exact lt_min hR2Lt1 hR2LtR1
    rw [max_eq_right (le_of_lt hM1Pos)]
    exact max_lt hM1Pos hM2LtM1

end CongruenceQLDPCQPUAndEEGPrereg
end Vibe
