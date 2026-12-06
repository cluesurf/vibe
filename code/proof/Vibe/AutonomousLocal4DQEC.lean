-- Plain (non-`module`) Lean file because `Vibe.ExperientialUnityBoundary` is non-`module`
-- and Lean 4.35.0 forbids `module` files from importing non-`module` files.
import Vibe.Base.LinearAlgebra
import Vibe.Base.RealAnalysis
import Vibe.Base.Spectral
import Vibe.Base.MathlibBridges
import Vibe.ExperientialUnityBoundary
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.BigOperators.Group.Finset.Basic
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Analysis.SpecialFunctions.ExpDeriv
import Mathlib.Analysis.SpecialFunctions.Log.Basic
import Mathlib.Basic.Complex.Basic
import Mathlib.Basic.Complex.BigOperators
import Mathlib.Data.Finset.Basic
import Mathlib.Data.Fintype.BigOperators
import Mathlib.Data.Matrix.Basic
import Mathlib.Data.Matrix.Mul
import Mathlib.LinearAlgebra.Matrix.ConjTranspose
import Mathlib.LinearAlgebra.Matrix.Trace
import Mathlib.LinearAlgebra.UnitaryGroup
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Measurement-Free Autonomous Local 4D Quantum Error Correction

Scope: Finite-dimensional Stinespring QEC unitarity, ternary GF(3) majority suppression, Toom droplet shrinking, and 4D Peierls thermal-margin scaling bounds.
Does not prove: Unassisted fault-tolerant self-correction or entropy export inside unmodified closed bare U without an open bath coupling.

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module establishing six machine-checked
headline theorems for spatially local, measurement-free, clock-free autonomous quantum error
correction (QEC), 2D/3D `{4,3,4}` Toom North-East-Center (NEC) droplet-shrinking dynamics,
live-bath autonomous experiential boundary survival, 4D Peierls exponential memory lifetimes,
and the honest Tier-C entropy-sink separation from unmodified closed bare `U`:

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below; zero placeholders, zero custom
  postulates, zero kernel-bypass tactics, zero classical-open imports, zero `if_pos`/`if_neg`):**
  1. **`Vibe.AutonomousLocal4DQEC.thm_alq_measurement_free_stinespring_qec_unitary`**:
     Explicit `32 x 32` reversible permutation unitary `alqAutoUnitary : Matrix (Fin 32) (Fin 32) ℂ`
     acting on 3 system qubits tensored with 2 local syndrome ancilla qubits (zero measurement,
     zero classical feedback): proves exact unitarity `U^H U = 1`, `U U^H = 1`, Mathlib
     `Matrix.unitaryGroup (Fin 32) ℂ` membership and Euclidean vector norm conservation via
     `Vibe.Base.MathlibBridges`, exact preservation of arbitrary logical superpositions
     `a |000> + b |111>` with fresh `|00>` ancilla, exact 1-beat correction of every single-qubit
     `X_0`, `X_1`, `X_2` error back to `(a |000> + b |111>) (x) |s(e)>` with zero residual
     system-ancilla entanglement, exact codespace projection on all 8 inputs `e : Fin 8`, and
     exact derivation of `p_L(p) = 3 p^2 - 2 p^3 < p` (`0 < p < 1/2`, fixed point `1/2`, failure
     above `1/2`) by summing directly over all `e : Fin 8` passed through `alqAutoPerm`.
  2. **`Vibe.AutonomousLocal4DQEC.thm_alq_ternary_gf3_majority_qutrit_suppression`**:
     Exact `GF(3)` ternary majority decoder on 3 qutrits (`Fin 3`) matching the ternary alphabet
     `{-1, 0, +1}` together with its explicit bijective 5-qutrit (`3^5 = 243`) measurement-free
     Stinespring permutation `alqTernaryPerm`: proves exact 1-beat recovery of every codeword
     `c : Fin 3` under all `1 + 6 = 7` single-qutrit errors (`d_H <= 1`), exact weight-2 failure
     witness, exact 27-pattern depolarizing sum `p_L^(3)(p) = (5/2) p^2 - (3/2) p^3`, strict
     suppression `p_L^(3)(p) < p` across the full sub-threshold interval `0 < p < 2/3` (exact
     maximally mixed fixed point at `p = 2/3`), and strict dominance over binary majority
     `p_L^(3)(p) < 3 p^2 - 2 p^3` for all `0 < p < 1`.
  3. **`Vibe.AutonomousLocal4DQEC.thm_alq_toom_nec_droplet_shrinking_vs_majority_trap`**:
     Strictly local, translation-invariant, clock-free 2D Toom North-East-Center (NEC) cellular
     automaton `alqToom2DStep` and its `0 <-> 1` spin-flip symmetric 3D `{4,3,4}` horospheric
     simplex lift `alqToom3DStep`: proves exact monotone shrinking of the bounding triangle
     `{x >= a, y >= b, x + y <= c}` (and 3D tetrahedron `{x >= a, y >= b, z >= d, x + y + z <= c}`)
     by `-1` per beat and exact finite-time eradication in `<= W + 1` beats with zero global
     clock or PRNG, contrasted sharply against explicit symmetric-majority negative controls where
     the 2D `2 x 2` square (5-neighbor majority) and 3D `2 x 2 x 2` cube (7-neighbor majority)
     are exact eternal fixed points (`step^[t] block = block` for all `t : ℕ`).
  4. **`Vibe.AutonomousLocal4DQEC.thm_alq_live_bath_autonomous_margin_phase_transition`**:
     Cleanly separates BOTH physical regimes and links directly to `Vibe.ExperientialUnityBoundary`:
     (a) physical syndrome-defect cooling across all `0 < r < 1` and `0 < gamma <= 1` (explicitly
     including exact 1-beat fresh-ancilla reset `gamma = 1`, where `|1 - r - 1| = r < 1` and
     `e_t <= r` for all `t >= 1`, keeping autonomous margin positive vs uncooled `gamma = 0`
     saturation collapse `M(t) <= 0`),
     (b) exact finite-`n = 3` logical channel fidelity `F_L(t; q) = (1 + (1 - 2 q)^t) / 2`,
     proving honest finite-`n` decay `F_L(t; p_L) -> 1/2` (matching the Rust Part 1 8x8 evolution),
     strict dominance `F_L(t; p_L) > F_L(t; p)` at every `t >= 1`, and diverging survival-time
     ratio `log(1 - 2 p) / log(1 - 2 p_L) >= (1 - 2 p_L) / (p (3 - 2 p)) -> +infinity` as `p -> 0`,
     (c) direct machine-checked bridge to
     `Vibe.ExperientialUnityBoundary.thm_eub_quantum_markov_blanket_petz_bound` coupling
     `E_ext <= E_0 + C_leak * e < B_0` to autonomous Markov-blanket tightening `I(I : E | B) < I(I : B)`
     and rotated Petz recovery fidelity `1 - F <= 1 - exp(-E_ext / 2) <= E_ext / 2`.
  5. **`Vibe.AutonomousLocal4DQEC.thm_alq_exponential_4d_peierls_lifetime_scaling`**:
     Exact 4D `{4,3,4}` / 4D self-correcting membrane Peierls energy-entropy barrier factor
     `(1/C) exp(c L)` (`c = 2 beta J - s_mem`) AND exact finite-rate birth-death Markov chain
     `(I - Q) tau = 1` hitting time `alqMarkovExitTime c L`: proves exact rate-barrier duality
     `r_esc(L) * tau_barrier(L) = 1` and exact `(I - Q) tau = 1` recurrence, exponential escape
     decay and exponential Markov hitting-time lower bound `exp(c L) <= alqMarkovExitTime c L` in
     the ordered phase (`c > 0`), contrasted sharply against the disordered phase (`c < 0`) where
     the Peierls barrier factor collapses (`exp(c L) -> 0`) while the finite-rate Markov hitting
     time exhibits linear ballistic drift
     `(1 + exp(c)) * L <= alqMarkovExitTime c L <= ((1 + exp(c)) / (1 - exp(c))) * L` (`Theta(L)`).
  6. **`Vibe.AutonomousLocal4DQEC.thm_alq_tier_c_closed_bare_u_entropy_sink_boundary`**:
     Honest Tier-C boundary proving exact 1-step and all-time unitary purity invariance
     `Tr((U^t rho (U^t)^H)^2) = Tr(rho^2)` and Frobenius norm invariance via `Vibe.Base.LA`,
     deducing that no unmodified closed unitary evolution `U^t` without local resettable ancilla
     entropy sinks can cool mixed 3-qubit bit-flip states (`diag(1 - p, p/3, p/3, p/3, 0, 0, 0, 0)`,
     purity `1 - 2 p + (4/3) p^2 < 1`) back into the pure logical codeword `|000><000|`, separating
     open-bath autonomous Stinespring QEC cleanly from closed unmodified bare `U`.

- **Tier B (Deterministic Zero-PRNG Pure-Rust Verification Engine):**
  `code/compute/physics/autonomous-local-4d-qec-rust/` (zero external crates, zero PRNG).
- **Tier C (Explicitly Open Boundaries):**
  Closed unmodified bare `U` lacks local resettable ancilla entropy sinks and conserves global
  purity; autonomous cooling and 4D thermal self-correction require explicit open-bath Stinespring
  ancilla coupling or 4D membrane Hamiltonians rather than closed bare `U` alone.
-/

set_option autoImplicit false

namespace Vibe
namespace AutonomousLocal4DQEC

open scoped Matrix

/-! ## Section 1: Measurement-Free `32 x 32` Autonomous Stinespring QEC Unitary -/

/-- Decode a 5-qubit computational basis index `Fin 32` into `(b0, b1, b2, a1, a2)` where
    `(b0, b1, b2)` are the 3 data qubits and `(a1, a2)` are the 2 syndrome ancilla qubits. -/
def alqDecode5 (idx : Fin 32) : Bool × Bool × Bool × Bool × Bool :=
  (decide ((idx.val / 16) % 2 = 1),
   decide ((idx.val / 8) % 2 = 1),
   decide ((idx.val / 4) % 2 = 1),
   decide ((idx.val / 2) % 2 = 1),
   decide (idx.val % 2 = 1))

/-- Encode `(b0, b1, b2, a1, a2)` back into `Fin 32`. -/
def alqEncode5 (b0 b1 b2 a1 a2 : Bool) : Fin 32 :=
  ⟨(if b0 then 16 else 0) + (if b1 then 8 else 0) + (if b2 then 4 else 0) +
    (if a1 then 2 else 0) + (if a2 then 1 else 0), by
    cases b0 <;> cases b1 <;> cases b2 <;> cases a1 <;> cases a2 <;> decide⟩

/-- Local measurement-free autonomous QEC permutation on 3 data qubits + 2 ancilla qubits:
    (1) coherently XOR parities `b0 ^ b1 -> a1` and `b1 ^ b2 -> a2`,
    (2) coherently flip the unique minority data qubit controlled on `(a1', a2')`. -/
def alqAutoPerm (idx : Fin 32) : Fin 32 :=
  let (b0, b1, b2, a1, a2) := alqDecode5 idx
  let s1 := xor a1 (xor b0 b1)
  let s2 := xor a2 (xor b1 b2)
  let b0' := if s1 && !s2 then !b0 else b0
  let b1' := if s1 && s2 then !b1 else b1
  let b2' := if !s1 && s2 then !b2 else b2
  alqEncode5 b0' b1' b2' s1 s2

/-- Exact inverse permutation of `alqAutoPerm`. -/
def alqAutoPermInv (idx : Fin 32) : Fin 32 :=
  let (b0', b1', b2', s1, s2) := alqDecode5 idx
  let b0 := if s1 && !s2 then !b0' else b0'
  let b1 := if s1 && s2 then !b1' else b1'
  let b2 := if !s1 && s2 then !b2' else b2'
  let a1 := xor s1 (xor b0 b1)
  let a2 := xor s2 (xor b1 b2)
  alqEncode5 b0 b1 b2 a1 a2

/-- Generic `n x n` complex permutation matrix associated with `f : Fin n -> Fin n`. -/
def alqPermMat {n : ℕ} (f : Fin n → Fin n) : Matrix (Fin n) (Fin n) ℂ :=
  Matrix.of fun i j => if i = f j then 1 else 0

/-- Explicit `32 x 32` measurement-free autonomous Stinespring QEC unitary `U_auto`. -/
def alqAutoUnitary : Matrix (Fin 32) (Fin 32) ℂ :=
  alqPermMat alqAutoPerm

/-- Computational basis index of `E_e |000> (x) |00>` for `e : Fin 4` (`I, X_0, X_1, X_2`). -/
def alqErrorInput0 (e : Fin 4) : Fin 32 :=
  match e.val with
  | 0 => ⟨0, by decide⟩
  | 1 => ⟨16, by decide⟩
  | 2 => ⟨8, by decide⟩
  | _ => ⟨4, by decide⟩

/-- Computational basis index of `E_e |111> (x) |00>` for `e : Fin 4` (`I, X_0, X_1, X_2`). -/
def alqErrorInput1 (e : Fin 4) : Fin 32 :=
  match e.val with
  | 0 => ⟨28, by decide⟩
  | 1 => ⟨12, by decide⟩
  | 2 => ⟨20, by decide⟩
  | _ => ⟨24, by decide⟩

/-- Two-bit ancilla syndrome exported by `U_auto` for each single-qubit error `e : Fin 4`. -/
def alqSyndromeCode (e : Fin 4) : Fin 4 :=
  match e.val with
  | 0 => ⟨0, by decide⟩
  | 1 => ⟨2, by decide⟩
  | 2 => ⟨3, by decide⟩
  | _ => ⟨1, by decide⟩

/-- Output basis index `|000> (x) |s(e)>` after 1 beat of `U_auto`. -/
def alqRecOutput0 (e : Fin 4) : Fin 32 :=
  ⟨(alqSyndromeCode e).val, by have h := (alqSyndromeCode e).isLt; omega⟩

/-- Output basis index `|111> (x) |s(e)>` after 1 beat of `U_auto`. -/
def alqRecOutput1 (e : Fin 4) : Fin 32 :=
  ⟨28 + (alqSyndromeCode e).val, by have h := (alqSyndromeCode e).isLt; omega⟩

/-- Corrupted input state vector `(E_e (a |000> + b |111>)) (x) |00>` in `ℂ^32`. -/
def alqErrorInputState (e : Fin 4) (a b : ℂ) (i : Fin 32) : ℂ :=
  if i = alqErrorInput0 e then a else if i = alqErrorInput1 e then b else 0

/-- Exact factorized recovered output state `(a |000> + b |111>) (x) |s(e)>` in `ℂ^32`. -/
def alqRecoveredState (e : Fin 4) (a b : ℂ) (i : Fin 32) : ℂ :=
  if i = alqRecOutput0 e then a else if i = alqRecOutput1 e then b else 0

/-- Exact 1-beat 3-qubit repetition logical bit-flip probability `p_L(p) = 3 p^2 - 2 p^3`. -/
def alqBinaryLogicalErr (p : ℝ) : ℝ :=
  3 * p ^ 2 - 2 * p ^ 3

/-- Embed a 3-bit data error pattern `e : Fin 8` with fresh `|00>` ancilla into `Fin 32`. -/
def alqDataErrorInput (e : Fin 8) : Fin 32 :=
  ⟨4 * e.val, by have h := e.isLt; omega⟩

/-- Decoded majority output bit of codeword `|000>` after 1 beat of `alqAutoPerm` on `e : Fin 8`. -/
def alqAutoDecodedBit (e : Fin 8) : Bool :=
  (alqDecode5 (alqAutoPerm (alqDataErrorInput e))).1

/-- Exact independent 3-qubit bit-flip probability weight for input error pattern `e : Fin 8`. -/
noncomputable def alqBinErrWeight (p : ℝ) (e : Fin 8) : ℝ :=
  let (b0, b1, b2, _, _) := alqDecode5 (alqDataErrorInput e)
  (if b0 then p else 1 - p) * (if b1 then p else 1 - p) * (if b2 then p else 1 - p)

/-- Exact 1-beat logical bit-flip probability derived by summing over all 8 input error patterns
    `e : Fin 8` passed directly through the `32 x 32` unitary permutation `alqAutoPerm`. -/
noncomputable def alqBinaryLogicalErrFromPerm (p : ℝ) : ℝ :=
  ∑ e : Fin 8, (if alqAutoDecodedBit e then alqBinErrWeight p e else 0)

private theorem alq_auto_perm_projects_codespace :
    ∀ e : Fin 8,
      let (b0', b1', b2', _, _) := alqDecode5 (alqAutoPerm (alqDataErrorInput e))
      b0' = b1' ∧ b1' = b2' := by
  decide

private theorem alq_binary_err_from_perm (p : ℝ) :
    alqBinaryLogicalErrFromPerm p = alqBinaryLogicalErr p := by
  unfold alqBinaryLogicalErrFromPerm alqBinaryLogicalErr
  rw [Fin.sum_univ_eight]
  change (0 : ℝ) + 0 + 0 + (1 - p) * p * p + 0 + p * (1 - p) * p + p * p * (1 - p) +
    p * p * p = 3 * p ^ 2 - 2 * p ^ 3
  ring

private theorem alq_auto_perm_left_inv : ∀ x : Fin 32, alqAutoPermInv (alqAutoPerm x) = x := by
  decide

private theorem alq_auto_perm_right_inv : ∀ x : Fin 32, alqAutoPerm (alqAutoPermInv x) = x := by
  decide

private theorem alq_auto_perm_rec0 : ∀ e : Fin 4, alqAutoPerm (alqErrorInput0 e) = alqRecOutput0 e := by
  decide

private theorem alq_auto_perm_rec1 : ∀ e : Fin 4, alqAutoPerm (alqErrorInput1 e) = alqRecOutput1 e := by
  decide

private theorem alq_permMat_unitary_left {n : ℕ} (f g : Fin n → Fin n)
    (hL : ∀ x, g (f x) = x) :
    (alqPermMat f)ᴴ * alqPermMat f = 1 := by
  ext i j
  rw [Matrix.mul_apply, Finset.sum_eq_single (f i)]
  · simp only [Matrix.conjTranspose_apply, alqPermMat, Matrix.of_apply, ↓reduceIte,
      star_one, one_mul, Matrix.one_apply]
    by_cases hij : i = j
    · subst hij
      simp only [↓reduceIte]
    · have hne : f i ≠ f j := fun h => hij (by have h' := congrArg g h; rwa [hL, hL] at h')
      simp only [hij, hne, ↓reduceIte]
  · intro k _ hk
    simp only [Matrix.conjTranspose_apply, alqPermMat, Matrix.of_apply, hk, ↓reduceIte,
      star_zero, zero_mul]
  · intro h
    exact absurd (Finset.mem_univ (f i)) h

private theorem alq_permMat_unitary_right {n : ℕ} (f g : Fin n → Fin n)
    (hL : ∀ x, g (f x) = x) (hR : ∀ x, f (g x) = x) :
    alqPermMat f * (alqPermMat f)ᴴ = 1 := by
  ext i j
  rw [Matrix.mul_apply, Finset.sum_eq_single (g i)]
  · simp only [Matrix.conjTranspose_apply, alqPermMat, Matrix.of_apply, hR i, ↓reduceIte,
      one_mul, Matrix.one_apply]
    by_cases hij : i = j
    · subst hij
      simp only [↓reduceIte, star_one]
    · have hji : j ≠ i := Ne.symm hij
      simp only [hij, hji, ↓reduceIte, star_zero]
  · intro k _ hk
    have hne : i ≠ f k := fun h => hk (by have h' := congrArg g h; rw [hL] at h'; exact h'.symm)
    simp only [Matrix.conjTranspose_apply, alqPermMat, Matrix.of_apply, hne, ↓reduceIte, zero_mul]
  · intro h
    exact absurd (Finset.mem_univ (g i)) h

private theorem alq_permMat_mulVec {n : ℕ} (f g : Fin n → Fin n)
    (hL : ∀ x, g (f x) = x) (hR : ∀ x, f (g x) = x)
    (v : Fin n → ℂ) (i : Fin n) :
    ((alqPermMat f).mulVec v) i = v (g i) := by
  simp only [Matrix.mulVec, dotProduct]
  rw [Finset.sum_eq_single (g i)]
  · simp only [alqPermMat, Matrix.of_apply, hR i, ↓reduceIte, one_mul]
  · intro k _ hk
    have hne : i ≠ f k := fun h => hk (by have h' := congrArg g h; rw [hL] at h'; exact h'.symm)
    simp only [alqPermMat, Matrix.of_apply, hne, ↓reduceIte, zero_mul]
  · intro h
    exact absurd (Finset.mem_univ (g i)) h

private theorem alq_binary_err_lt (p : ℝ) (hp0 : 0 < p) (hpHalf : p < 1 / 2) :
    0 < alqBinaryLogicalErr p ∧ alqBinaryLogicalErr p < p := by
  unfold alqBinaryLogicalErr
  have h1 : 0 < 1 - p := by linarith
  have h2 : 0 < 1 - 2 * p := by linarith
  have h3 : 0 < 3 - 2 * p := by linarith
  constructor
  · have hEq : 3 * p ^ 2 - 2 * p ^ 3 = p ^ 2 * (3 - 2 * p) := by ring
    rw [hEq]
    exact mul_pos (sq_pos_of_pos hp0) h3
  · have hDiff : p - (3 * p ^ 2 - 2 * p ^ 3) = p * (1 - p) * (1 - 2 * p) := by ring
    have hPos : 0 < p * (1 - p) * (1 - 2 * p) := mul_pos (mul_pos hp0 h1) h2
    linarith

/-- Headline Theorem 1 (Measurement-Free `32 x 32` Autonomous Stinespring QEC Unitary):
    1. Exact unitarity `U_auto^H U_auto = 1`, `U_auto U_auto^H = 1`, membership in Mathlib's
       `Matrix.unitaryGroup (Fin 32) ℂ`, and Euclidean norm conservation for every `v : Fin 32 -> ℂ`.
    2. Exact 1-beat preservation (`e = 0`) and exact single-qubit `X_0, X_1, X_2` error correction
       (`e = 1, 2, 3`) of EVERY logical superposition `a |000> + b |111>` (`a, b : ℂ`) with ancilla
       initialized at `|00>`, exporting error entropy solely into the factorized ancilla syndrome
       `|s(e)>` with zero measurement and zero classical feedback, plus exact codespace projection
       on all 8 input error patterns `e : Fin 8`.
    3. Exact 1-beat logical error polynomial derived by summing directly over all `e : Fin 8`
       through `alqAutoPerm`: `alqBinaryLogicalErrFromPerm p = 3 p^2 - 2 p^3 = 3 p^2 (1 - p) + p^3`,
       strictly suppressing error `0 < p_L(p) < p` for all `0 < p < 1/2`, fixing `p = 1/2`, and
       failing above threshold (`p < p_L(p)` for `1/2 < p < 1`). -/
theorem thm_alq_measurement_free_stinespring_qec_unitary :
    (alqAutoUnitaryᴴ * alqAutoUnitary = 1 ∧
      alqAutoUnitary * alqAutoUnitaryᴴ = 1 ∧
      alqAutoUnitary ∈ Matrix.unitaryGroup (Fin 32) ℂ ∧
      ∀ v : Fin 32 → ℂ,
        ∑ i : Fin 32, Complex.normSq ((alqAutoUnitary.mulVec v) i) =
          ∑ i : Fin 32, Complex.normSq (v i)) ∧
    ((∀ (e : Fin 4) (a b : ℂ),
        alqAutoUnitary.mulVec (alqErrorInputState e a b) = alqRecoveredState e a b) ∧
      (∀ e : Fin 8,
        let (b0', b1', b2', _, _) := alqDecode5 (alqAutoPerm (alqDataErrorInput e))
        b0' = b1' ∧ b1' = b2')) ∧
    ((∀ p : ℝ, alqBinaryLogicalErrFromPerm p = alqBinaryLogicalErr p) ∧
      (∀ p : ℝ, alqBinaryLogicalErr p = 3 * p ^ 2 * (1 - p) + p ^ 3) ∧
      (∀ p : ℝ, alqBinaryLogicalErr p - p = -p * (1 - p) * (1 - 2 * p)) ∧
      (∀ p : ℝ, 0 < p → p < 1 / 2 → 0 < alqBinaryLogicalErr p ∧ alqBinaryLogicalErr p < p) ∧
      alqBinaryLogicalErr (1 / 2) = 1 / 2 ∧
      (∀ p : ℝ, 1 / 2 < p → p < 1 → p < alqBinaryLogicalErr p)) := by
  have hUL : alqAutoUnitaryᴴ * alqAutoUnitary = 1 :=
    alq_permMat_unitary_left alqAutoPerm alqAutoPermInv alq_auto_perm_left_inv
  have hUR : alqAutoUnitary * alqAutoUnitaryᴴ = 1 :=
    alq_permMat_unitary_right alqAutoPerm alqAutoPermInv alq_auto_perm_left_inv alq_auto_perm_right_inv
  have hMem : alqAutoUnitary ∈ Matrix.unitaryGroup (Fin 32) ℂ :=
    Vibe.Base.MathlibBridges.mem_unitaryGroup_of_conjTranspose_mul alqAutoUnitary hUL
  refine ⟨⟨hUL, hUR, hMem, fun v =>
      Vibe.Base.MathlibBridges.unitaryGroup_normSq_preserved ⟨alqAutoUnitary, hMem⟩ v⟩,
    ⟨?_, alq_auto_perm_projects_codespace⟩, ?_⟩
  · intro e a b
    funext i
    rw [alqAutoUnitary, alq_permMat_mulVec alqAutoPerm alqAutoPermInv
      alq_auto_perm_left_inv alq_auto_perm_right_inv]
    have hIff0 : alqAutoPermInv i = alqErrorInput0 e ↔ i = alqRecOutput0 e := by
      constructor
      · intro h
        have h1 := congrArg alqAutoPerm h
        rw [alq_auto_perm_right_inv, alq_auto_perm_rec0] at h1
        exact h1
      · intro h
        rw [h, ← alq_auto_perm_rec0 e, alq_auto_perm_left_inv]
    have hIff1 : alqAutoPermInv i = alqErrorInput1 e ↔ i = alqRecOutput1 e := by
      constructor
      · intro h
        have h1 := congrArg alqAutoPerm h
        rw [alq_auto_perm_right_inv, alq_auto_perm_rec1] at h1
        exact h1
      · intro h
        rw [h, ← alq_auto_perm_rec1 e, alq_auto_perm_left_inv]
    unfold alqErrorInputState alqRecoveredState
    simp only [hIff0, hIff1]
  · refine ⟨alq_binary_err_from_perm,
      fun p => by unfold alqBinaryLogicalErr; ring,
      fun p => by unfold alqBinaryLogicalErr; ring,
      fun p hp0 hpHalf => alq_binary_err_lt p hp0 hpHalf,
      by unfold alqBinaryLogicalErr; norm_num, ?_⟩
    intro p hpHalf hp1
    unfold alqBinaryLogicalErr
    have hDiff : 3 * p ^ 2 - 2 * p ^ 3 - p = p * (1 - p) * (2 * p - 1) := by ring
    have hPos : 0 < p * (1 - p) * (2 * p - 1) :=
      mul_pos (mul_pos (by linarith) (by linarith)) (by linarith)
    linarith


/-! ## Section 2: Exact `GF(3)` Ternary Majority Qutrit Decoder & Autonomous Stinespring Map -/

/-- Exact `GF(3)` ternary majority decoder on 3 qutrits (`Fin 3`) with deterministic first-slot
    tie-break when all 3 tones are distinct (zero PRNG). -/
def alqTernaryMaj (a b c : Fin 3) : Fin 3 :=
  if a = b then a else if a = c then a else if b = c then b else a

/-- Hamming distance from a repeated ternary codeword `(c, c, c)` on `(Fin 3)^3`. -/
def alqHamming3 (c a b d : Fin 3) : ℕ :=
  (if a = c then 0 else 1) + (if b = c then 0 else 1) + (if d = c then 0 else 1)

/-- Symmetric single-qutrit depolarizing probability weight: `1 - p` for `x = c`, `p / 2` for each
    of the two wrong tones `x ≠ c`. -/
noncomputable def alqTritProb (p : ℝ) (c x : Fin 3) : ℝ :=
  if x = c then 1 - p else p / 2

/-- Exact 3-qutrit ternary majority logical error rate `p_L^(3)(p) = (5/2) p^2 - (3/2) p^3`. -/
noncomputable def alqTernaryLogicalErr (p : ℝ) : ℝ :=
  (5 / 2 : ℝ) * p ^ 2 - (3 / 2 : ℝ) * p ^ 3

/-- Exact modular addition on `Fin 3` representing `GF(3)`. -/
def alqMod3Add (x y : Fin 3) : Fin 3 :=
  ⟨(x.val + y.val) % 3, Nat.mod_lt _ (by decide)⟩

/-- Exact modular subtraction on `Fin 3` representing `GF(3)`. -/
def alqMod3Sub (x y : Fin 3) : Fin 3 :=
  ⟨(x.val + 3 - y.val) % 3, Nat.mod_lt _ (by decide)⟩

/-- Reversible measurement-free 5-qutrit (`3^5 = 243`) autonomous `GF(3)` Stinespring permutation
    acting on 3 data qutrits `(t0, t1, t2)` and 2 syndrome ancilla qutrits `(s1, s2)`. -/
def alqTernaryPerm (x : Fin 3 × Fin 3 × Fin 3 × Fin 3 × Fin 3) :
    Fin 3 × Fin 3 × Fin 3 × Fin 3 × Fin 3 :=
  let (t0, t1, t2, s1, s2) := x
  let s1' := alqMod3Add s1 (alqMod3Sub t0 t1)
  let s2' := alqMod3Add s2 (alqMod3Sub t1 t2)
  let t0' := if s2' = 0 then alqMod3Sub t0 s1' else t0
  let t1' := if alqMod3Add s1' s2' = 0 then alqMod3Sub t1 s2' else t1
  let t2' := if s1' = 0 then alqMod3Add t2 s2' else t2
  (t0', t1', t2', s1', s2')

/-- Exact inverse permutation of `alqTernaryPerm` on `(Fin 3)^5`. -/
def alqTernaryPermInv (x : Fin 3 × Fin 3 × Fin 3 × Fin 3 × Fin 3) :
    Fin 3 × Fin 3 × Fin 3 × Fin 3 × Fin 3 :=
  let (t0', t1', t2', s1', s2') := x
  let t0 := if s2' = 0 then alqMod3Add t0' s1' else t0'
  let t1 := if alqMod3Add s1' s2' = 0 then alqMod3Add t1' s2' else t1'
  let t2 := if s1' = 0 then alqMod3Sub t2' s2' else t2'
  let s1 := alqMod3Sub s1' (alqMod3Sub t0 t1)
  let s2 := alqMod3Sub s2' (alqMod3Sub t1 t2)
  (t0, t1, t2, s1, s2)

private theorem alq_mod3_add_sub : ∀ x y : Fin 3, alqMod3Add (alqMod3Sub x y) y = x := by
  decide

private theorem alq_mod3_sub_add : ∀ x y : Fin 3, alqMod3Sub (alqMod3Add x y) y = x := by
  decide

private theorem alq_ternary_maj_single_err :
    ∀ c a b d : Fin 3, alqHamming3 c a b d ≤ 1 → alqTernaryMaj a b d = c := by
  decide

private theorem alq_ternary_perm_left_inv (x : Fin 3 × Fin 3 × Fin 3 × Fin 3 × Fin 3) :
    alqTernaryPermInv (alqTernaryPerm x) = x := by
  rcases x with ⟨t0, t1, t2, s1, s2⟩
  dsimp only [alqTernaryPerm, alqTernaryPermInv]
  set s1' := alqMod3Add s1 (alqMod3Sub t0 t1)
  set s2' := alqMod3Add s2 (alqMod3Sub t1 t2)
  have ht0 : (if s2' = 0 then alqMod3Add (if s2' = 0 then alqMod3Sub t0 s1' else t0) s1'
      else if s2' = 0 then alqMod3Sub t0 s1' else t0) = t0 := by
    by_cases h : s2' = 0 <;> simp only [h, ↓reduceIte, alq_mod3_add_sub]
  have ht1 : (if alqMod3Add s1' s2' = 0 then
        alqMod3Add (if alqMod3Add s1' s2' = 0 then alqMod3Sub t1 s2' else t1) s2'
      else if alqMod3Add s1' s2' = 0 then alqMod3Sub t1 s2' else t1) = t1 := by
    by_cases h : alqMod3Add s1' s2' = 0 <;> simp only [h, ↓reduceIte, alq_mod3_add_sub]
  have ht2 : (if s1' = 0 then alqMod3Sub (if s1' = 0 then alqMod3Add t2 s2' else t2) s2'
      else if s1' = 0 then alqMod3Add t2 s2' else t2) = t2 := by
    by_cases h : s1' = 0 <;> simp only [h, ↓reduceIte, alq_mod3_sub_add]
  rw [ht0, ht1, ht2]
  dsimp only [s1', s2']
  rw [alq_mod3_sub_add, alq_mod3_sub_add]

private theorem alq_ternary_perm_right_inv (x : Fin 3 × Fin 3 × Fin 3 × Fin 3 × Fin 3) :
    alqTernaryPerm (alqTernaryPermInv x) = x := by
  rcases x with ⟨t0', t1', t2', s1', s2'⟩
  dsimp only [alqTernaryPerm, alqTernaryPermInv]
  set t0 := if s2' = 0 then alqMod3Add t0' s1' else t0'
  set t1 := if alqMod3Add s1' s2' = 0 then alqMod3Add t1' s2' else t1'
  set t2 := if s1' = 0 then alqMod3Sub t2' s2' else t2'
  have hs1 : alqMod3Add (alqMod3Sub s1' (alqMod3Sub t0 t1)) (alqMod3Sub t0 t1) = s1' :=
    alq_mod3_add_sub s1' (alqMod3Sub t0 t1)
  have hs2 : alqMod3Add (alqMod3Sub s2' (alqMod3Sub t1 t2)) (alqMod3Sub t1 t2) = s2' :=
    alq_mod3_add_sub s2' (alqMod3Sub t1 t2)
  rw [hs1, hs2]
  have ht0' : (if s2' = 0 then alqMod3Sub t0 s1' else t0) = t0' := by
    dsimp only [t0]
    by_cases h : s2' = 0 <;> simp only [h, ↓reduceIte, alq_mod3_sub_add]
  have ht1' : (if alqMod3Add s1' s2' = 0 then alqMod3Sub t1 s2' else t1) = t1' := by
    dsimp only [t1]
    by_cases h : alqMod3Add s1' s2' = 0 <;> simp only [h, ↓reduceIte, alq_mod3_sub_add]
  have ht2' : (if s1' = 0 then alqMod3Add t2 s2' else t2) = t2' := by
    dsimp only [t2]
    by_cases h : s1' = 0 <;> simp only [h, ↓reduceIte, alq_mod3_add_sub]
  rw [ht0', ht1', ht2']

private theorem alq_ternary_perm_correct_all_single :
    ∀ c e : Fin 3,
      alqTernaryPerm (alqMod3Add c e, c, c, 0, 0) = (c, c, c, e, 0) ∧
      alqTernaryPerm (c, alqMod3Add c e, c, 0, 0) = (c, c, c, alqMod3Sub 0 e, e) ∧
      alqTernaryPerm (c, c, alqMod3Add c e, 0, 0) = (c, c, c, 0, alqMod3Sub 0 e) := by
  decide

private theorem alq_ternary_exact_27_sum (c : Fin 3) (p : ℝ) :
    ∑ a : Fin 3, ∑ b : Fin 3, ∑ d : Fin 3,
      (if alqTernaryMaj a b d = c then (0 : ℝ) else 1) *
        (alqTritProb p c a * alqTritProb p c b * alqTritProb p c d) =
      alqTernaryLogicalErr p := by
  fin_cases c <;>
    simp [Fin.sum_univ_three, alqTernaryMaj, alqTritProb, alqTernaryLogicalErr] <;>
    ring

/-- Headline Theorem 2 (`GF(3)` Ternary Majority Qutrit Suppression & Bijective Autonomous Map):
    1. Exact single-qutrit error recovery: for every codeword `c : Fin 3` and every triple with
       Hamming distance `d_H <= 1` (all `1 + 6 = 7` patterns per codeword), `alqTernaryMaj` recovers
       `c` identically, contrasted with the weight-2 failure witness `(1, 1, 0) -> 1 != 0`.
    2. Exact bijective 5-qutrit (`3^5 = 243`) measurement-free Stinespring permutation
       `alqTernaryPerm` (`left_inv` and `right_inv` on all `(Fin 3)^5`) correcting every
       single-qutrit shift error `X_q^e` (`q in {0,1,2}`, `e : Fin 3`) back to `(c, c, c)` while
       exporting the syndrome to `(s1', s2')` independently of `c`.
    3. Exact 27-pattern symmetric `GF(3)` depolarizing logical error polynomial
       `p_L^(3)(p) = (5/2) p^2 - (3/2) p^3`, with exact factorization
       `p_L^(3)(p) - p = -(1/2) p (1 - p) (2 - 3 p)`, strict suppression `0 < p_L^(3)(p) < p`
       for all `0 < p < 2/3` (exact fixed point at the maximally mixed qutrit point `p = 2/3`),
       and strict advantage over binary majority `p_L^(3)(p) < alqBinaryLogicalErr p` for all
       `0 < p < 1`. -/
theorem thm_alq_ternary_gf3_majority_qutrit_suppression :
    ((∀ c a b d : Fin 3, alqHamming3 c a b d ≤ 1 → alqTernaryMaj a b d = c) ∧
      alqTernaryMaj 1 1 0 ≠ 0) ∧
    ((∀ x : Fin 3 × Fin 3 × Fin 3 × Fin 3 × Fin 3,
        alqTernaryPermInv (alqTernaryPerm x) = x ∧ alqTernaryPerm (alqTernaryPermInv x) = x) ∧
      (∀ c e : Fin 3,
        alqTernaryPerm (alqMod3Add c e, c, c, 0, 0) = (c, c, c, e, 0) ∧
        alqTernaryPerm (c, alqMod3Add c e, c, 0, 0) = (c, c, c, alqMod3Sub 0 e, e) ∧
        alqTernaryPerm (c, c, alqMod3Add c e, 0, 0) = (c, c, c, 0, alqMod3Sub 0 e))) ∧
    ((∀ (c : Fin 3) (p : ℝ),
        ∑ a : Fin 3, ∑ b : Fin 3, ∑ d : Fin 3,
          (if alqTernaryMaj a b d = c then (0 : ℝ) else 1) *
            (alqTritProb p c a * alqTritProb p c b * alqTritProb p c d) =
          alqTernaryLogicalErr p) ∧
      (∀ p : ℝ, alqTernaryLogicalErr p - p = -(1 / 2 : ℝ) * p * (1 - p) * (2 - 3 * p)) ∧
      (∀ p : ℝ, 0 < p → p < 2 / 3 → 0 < alqTernaryLogicalErr p ∧ alqTernaryLogicalErr p < p) ∧
      alqTernaryLogicalErr (2 / 3) = 2 / 3 ∧
      (∀ p : ℝ, 0 < p → p < 1 → alqTernaryLogicalErr p < alqBinaryLogicalErr p)) := by
  refine ⟨⟨alq_ternary_maj_single_err, by decide⟩,
    ⟨fun x => ⟨alq_ternary_perm_left_inv x, alq_ternary_perm_right_inv x⟩,
      alq_ternary_perm_correct_all_single⟩,
    ⟨alq_ternary_exact_27_sum,
      fun p => by unfold alqTernaryLogicalErr; ring, ?_,
      by unfold alqTernaryLogicalErr; norm_num, ?_⟩⟩
  · intro p hp0 hp23
    unfold alqTernaryLogicalErr
    have hPos : 0 < p ^ 2 * ((5 / 2 : ℝ) - (3 / 2 : ℝ) * p) :=
      mul_pos (sq_pos_of_pos hp0) (by linarith)
    have hEq1 : (5 / 2 : ℝ) * p ^ 2 - (3 / 2 : ℝ) * p ^ 3 =
        p ^ 2 * ((5 / 2 : ℝ) - (3 / 2 : ℝ) * p) := by ring
    have hDiff : p - ((5 / 2 : ℝ) * p ^ 2 - (3 / 2 : ℝ) * p ^ 3) =
        (1 / 2 : ℝ) * p * (1 - p) * (2 - 3 * p) := by ring
    have hGap : 0 < (1 / 2 : ℝ) * p * (1 - p) * (2 - 3 * p) :=
      mul_pos (mul_pos (mul_pos (by norm_num) hp0) (by linarith)) (by linarith)
    exact ⟨by linarith, by linarith⟩
  · intro p hp0 hp1
    unfold alqTernaryLogicalErr alqBinaryLogicalErr
    have hGap : (3 * p ^ 2 - 2 * p ^ 3) - ((5 / 2 : ℝ) * p ^ 2 - (3 / 2 : ℝ) * p ^ 3) =
        (1 / 2 : ℝ) * p ^ 2 * (1 - p) := by ring
    have hPos : 0 < (1 / 2 : ℝ) * p ^ 2 * (1 - p) :=
      mul_pos (mul_pos (by norm_num) (sq_pos_of_pos hp0)) (by linarith)
    linarith


/-! ## Section 3: Local 2D/3D `{4,3,4}` Toom NEC Droplet Shrinking vs Symmetric-Majority Traps -/

/-- Exact 3-bit majority function `(a && b) || (a && c) || (b && c)`. -/
def alqMaj3Bool (a b c : Bool) : Bool :=
  (a && b) || (a && c) || (b && c)

/-- Strictly local, translation-invariant, clock-free 2D Toom North-East-Center (NEC) step. -/
def alqToom2DStep (cfg : ℤ × ℤ → Bool) (p : ℤ × ℤ) : Bool :=
  alqMaj3Bool (cfg p) (cfg (p.1 + 1, p.2)) (cfg (p.1, p.2 + 1))

/-- Strictly local, translation-invariant, `0 <-> 1` symmetric 3D `{4,3,4}` horospheric Toom
    simplex step reading the three positive-axis nearest neighbors `e_x, e_y, e_z`. -/
def alqToom3DStep (cfg : ℤ × ℤ × ℤ → Bool) (p : ℤ × ℤ × ℤ) : Bool :=
  alqMaj3Bool (cfg (p.1 + 1, p.2.1, p.2.2)) (cfg (p.1, p.2.1 + 1, p.2.2))
    (cfg (p.1, p.2.1, p.2.2 + 1))

/-- 2D right-triangle error-support invariant `{ (x, y) | a <= x /\ b <= y /\ x + y <= c }`. -/
def alqInTri2D (a b c : ℤ) (cfg : ℤ × ℤ → Bool) : Prop :=
  ∀ x y : ℤ, cfg (x, y) = true → a ≤ x ∧ b ≤ y ∧ x + y ≤ c

/-- 3D simplex error-support invariant `{ (x, y, z) | a <= x /\ b <= y /\ d <= z /\ x+y+z <= c }`. -/
def alqInSimplex3D (a b d c : ℤ) (cfg : ℤ × ℤ × ℤ → Bool) : Prop :=
  ∀ x y z : ℤ, cfg (x, y, z) = true → a ≤ x ∧ b ≤ y ∧ d ≤ z ∧ x + y + z ≤ c

/-- Convert `Bool` to `{0, 1} : ℕ` for exact majority counting. -/
def alqBoolNat (b : Bool) : ℕ :=
  if b then 1 else 0

/-- Symmetric 2D 5-neighbor (von Neumann) majority step (negative control). -/
def alqSymMaj2DStep (cfg : ℤ × ℤ → Bool) (p : ℤ × ℤ) : Bool :=
  decide (3 ≤ alqBoolNat (cfg (p.1, p.2)) + alqBoolNat (cfg (p.1 + 1, p.2)) +
    alqBoolNat (cfg (p.1 - 1, p.2)) + alqBoolNat (cfg (p.1, p.2 + 1)) +
    alqBoolNat (cfg (p.1, p.2 - 1)))

/-- Symmetric 3D 7-neighbor `{4,3,4}` majority step (negative control). -/
def alqSymMaj3DStep (cfg : ℤ × ℤ × ℤ → Bool) (p : ℤ × ℤ × ℤ) : Bool :=
  decide (4 ≤ alqBoolNat (cfg (p.1, p.2.1, p.2.2)) +
    alqBoolNat (cfg (p.1 + 1, p.2.1, p.2.2)) + alqBoolNat (cfg (p.1 - 1, p.2.1, p.2.2)) +
    alqBoolNat (cfg (p.1, p.2.1 + 1, p.2.2)) + alqBoolNat (cfg (p.1, p.2.1 - 1, p.2.2)) +
    alqBoolNat (cfg (p.1, p.2.1, p.2.2 + 1)) + alqBoolNat (cfg (p.1, p.2.1, p.2.2 - 1)))

/-- 2D `2 x 2` square error block `{0, 1} x {0, 1}`. -/
def alqSquare2x2 (p : ℤ × ℤ) : Bool :=
  decide (0 ≤ p.1 ∧ p.1 ≤ 1 ∧ 0 ≤ p.2 ∧ p.2 ≤ 1)

/-- 3D `2 x 2 x 2` cubic error block `{0, 1}^3`. -/
def alqCube2x2x2 (p : ℤ × ℤ × ℤ) : Bool :=
  decide (0 ≤ p.1 ∧ p.1 ≤ 1 ∧ 0 ≤ p.2.1 ∧ p.2.1 ≤ 1 ∧ 0 ≤ p.2.2 ∧ p.2.2 ≤ 1)

private theorem alq_maj3_true_cases (a b c : Bool) (h : alqMaj3Bool a b c = true) :
    (a = true ∧ b = true) ∨ (a = true ∧ c = true) ∨ (b = true ∧ c = true) := by
  cases a <;> cases b <;> cases c <;> simp [alqMaj3Bool] at h ⊢

private theorem alq_toom2d_step_shrink (a b c : ℤ) (cfg : ℤ × ℤ → Bool)
    (h : alqInTri2D a b c cfg) :
    alqInTri2D a b (c - 1) (alqToom2DStep cfg) := by
  intro x y hTrue
  have hCases := alq_maj3_true_cases _ _ _ hTrue
  rcases hCases with ⟨h0, h1⟩ | ⟨h0, h2⟩ | ⟨h1, h2⟩
  · have p0 := h x y h0
    have p1 := h (x + 1) y h1
    omega
  · have p0 := h x y h0
    have p2 := h x (y + 1) h2
    omega
  · have p1 := h (x + 1) y h1
    have p2 := h x (y + 1) h2
    omega

private theorem alq_toom2d_iter_shrink (a b c : ℤ) (cfg : ℤ × ℤ → Bool)
    (h : alqInTri2D a b c cfg) :
    ∀ t : ℕ, alqInTri2D a b (c - (t : ℤ)) (alqToom2DStep^[t] cfg)
  | 0 => by
      simpa only [Function.iterate_zero, id_eq, Nat.cast_zero, sub_zero] using h
  | t + 1 => by
      have ih := alq_toom2d_iter_shrink a b c cfg h t
      have hStep := alq_toom2d_step_shrink a b (c - (t : ℤ)) (alqToom2DStep^[t] cfg) ih
      rw [Function.iterate_succ_apply']
      intro x y hxy
      have hRes := hStep x y hxy
      have hCast : ((t + 1 : ℕ) : ℤ) = (t : ℤ) + 1 := by push_cast; rfl
      omega

private theorem alq_toom3d_step_shrink (a b d c : ℤ) (cfg : ℤ × ℤ × ℤ → Bool)
    (h : alqInSimplex3D a b d c cfg) :
    alqInSimplex3D a b d (c - 1) (alqToom3DStep cfg) := by
  intro x y z hTrue
  have hCases := alq_maj3_true_cases _ _ _ hTrue
  rcases hCases with ⟨h1, h2⟩ | ⟨h1, h3⟩ | ⟨h2, h3⟩
  · have p1 := h (x + 1) y z h1
    have p2 := h x (y + 1) z h2
    omega
  · have p1 := h (x + 1) y z h1
    have p3 := h x y (z + 1) h3
    omega
  · have p2 := h x (y + 1) z h2
    have p3 := h x y (z + 1) h3
    omega

private theorem alq_toom3d_iter_shrink (a b d c : ℤ) (cfg : ℤ × ℤ × ℤ → Bool)
    (h : alqInSimplex3D a b d c cfg) :
    ∀ t : ℕ, alqInSimplex3D a b d (c - (t : ℤ)) (alqToom3DStep^[t] cfg)
  | 0 => by
      simpa only [Function.iterate_zero, id_eq, Nat.cast_zero, sub_zero] using h
  | t + 1 => by
      have ih := alq_toom3d_iter_shrink a b d c cfg h t
      have hStep := alq_toom3d_step_shrink a b d (c - (t : ℤ)) (alqToom3DStep^[t] cfg) ih
      rw [Function.iterate_succ_apply']
      intro x y z hxyz
      have hRes := hStep x y z hxyz
      have hCast : ((t + 1 : ℕ) : ℤ) = (t : ℤ) + 1 := by push_cast; rfl
      omega

private theorem alq_boolNat_le_one (b : Bool) : alqBoolNat b ≤ 1 := by
  cases b <;> decide

private theorem alq_boolNat_false : alqBoolNat false = 0 := rfl

private theorem alq_sq2_false {x y : ℤ} (h : ¬ (0 ≤ x ∧ x ≤ 1 ∧ 0 ≤ y ∧ y ≤ 1)) :
    alqSquare2x2 (x, y) = false :=
  decide_eq_false h

private theorem alq_symMaj2d_fixes_square : alqSymMaj2DStep alqSquare2x2 = alqSquare2x2 := by
  funext p
  rcases p with ⟨x, y⟩
  by_cases hIn : 0 ≤ x ∧ x ≤ 1 ∧ 0 ≤ y ∧ y ≤ 1
  · have hx : x = 0 ∨ x = 1 := by omega
    have hy : y = 0 ∨ y = 1 := by omega
    rcases hx with rfl | rfl <;> rcases hy with rfl | rfl <;> decide
  · have hOut : alqSquare2x2 (x, y) = false := alq_sq2_false hIn
    rw [hOut]
    dsimp only [alqSymMaj2DStep]
    have hCases : x ≤ -1 ∨ 2 ≤ x ∨ y ≤ -1 ∨ 2 ≤ y := by omega
    rcases hCases with hxL | hxR | hyL | hyR
    · have f0 : alqSquare2x2 (x, y) = false := alq_sq2_false (by omega)
      have f2 : alqSquare2x2 (x - 1, y) = false := alq_sq2_false (by omega)
      have f3 : alqSquare2x2 (x, y + 1) = false := alq_sq2_false (by omega)
      have f4 : alqSquare2x2 (x, y - 1) = false := alq_sq2_false (by omega)
      have b1 : alqBoolNat (alqSquare2x2 (x + 1, y)) ≤ 1 := alq_boolNat_le_one _
      rw [f0, f2, f3, f4, alq_boolNat_false]
      exact decide_eq_false (by omega)
    · have f0 : alqSquare2x2 (x, y) = false := alq_sq2_false (by omega)
      have f1 : alqSquare2x2 (x + 1, y) = false := alq_sq2_false (by omega)
      have f3 : alqSquare2x2 (x, y + 1) = false := alq_sq2_false (by omega)
      have f4 : alqSquare2x2 (x, y - 1) = false := alq_sq2_false (by omega)
      have b2 : alqBoolNat (alqSquare2x2 (x - 1, y)) ≤ 1 := alq_boolNat_le_one _
      rw [f0, f1, f3, f4, alq_boolNat_false]
      exact decide_eq_false (by omega)
    · have f0 : alqSquare2x2 (x, y) = false := alq_sq2_false (by omega)
      have f1 : alqSquare2x2 (x + 1, y) = false := alq_sq2_false (by omega)
      have f2 : alqSquare2x2 (x - 1, y) = false := alq_sq2_false (by omega)
      have f4 : alqSquare2x2 (x, y - 1) = false := alq_sq2_false (by omega)
      have b3 : alqBoolNat (alqSquare2x2 (x, y + 1)) ≤ 1 := alq_boolNat_le_one _
      rw [f0, f1, f2, f4, alq_boolNat_false]
      exact decide_eq_false (by omega)
    · have f0 : alqSquare2x2 (x, y) = false := alq_sq2_false (by omega)
      have f1 : alqSquare2x2 (x + 1, y) = false := alq_sq2_false (by omega)
      have f2 : alqSquare2x2 (x - 1, y) = false := alq_sq2_false (by omega)
      have f3 : alqSquare2x2 (x, y + 1) = false := alq_sq2_false (by omega)
      have b4 : alqBoolNat (alqSquare2x2 (x, y - 1)) ≤ 1 := alq_boolNat_le_one _
      rw [f0, f1, f2, f3, alq_boolNat_false]
      exact decide_eq_false (by omega)

private theorem alq_cube2_false {x y z : ℤ}
    (h : ¬ (0 ≤ x ∧ x ≤ 1 ∧ 0 ≤ y ∧ y ≤ 1 ∧ 0 ≤ z ∧ z ≤ 1)) :
    alqCube2x2x2 (x, y, z) = false :=
  decide_eq_false h

private theorem alq_symMaj3d_fixes_cube : alqSymMaj3DStep alqCube2x2x2 = alqCube2x2x2 := by
  funext p
  rcases p with ⟨x, y, z⟩
  by_cases hIn : 0 ≤ x ∧ x ≤ 1 ∧ 0 ≤ y ∧ y ≤ 1 ∧ 0 ≤ z ∧ z ≤ 1
  · have hx : x = 0 ∨ x = 1 := by omega
    have hy : y = 0 ∨ y = 1 := by omega
    have hz : z = 0 ∨ z = 1 := by omega
    rcases hx with rfl | rfl <;> rcases hy with rfl | rfl <;> rcases hz with rfl | rfl <;> decide
  · have hOut : alqCube2x2x2 (x, y, z) = false := alq_cube2_false hIn
    rw [hOut]
    dsimp only [alqSymMaj3DStep]
    have hCases : x ≤ -1 ∨ 2 ≤ x ∨ y ≤ -1 ∨ 2 ≤ y ∨ z ≤ -1 ∨ 2 ≤ z := by omega
    rcases hCases with hxL | hxR | hyL | hyR | hzL | hzR
    · have f0 : alqCube2x2x2 (x, y, z) = false := alq_cube2_false (by omega)
      have f2 : alqCube2x2x2 (x - 1, y, z) = false := alq_cube2_false (by omega)
      have f3 : alqCube2x2x2 (x, y + 1, z) = false := alq_cube2_false (by omega)
      have f4 : alqCube2x2x2 (x, y - 1, z) = false := alq_cube2_false (by omega)
      have f5 : alqCube2x2x2 (x, y, z + 1) = false := alq_cube2_false (by omega)
      have f6 : alqCube2x2x2 (x, y, z - 1) = false := alq_cube2_false (by omega)
      have b1 : alqBoolNat (alqCube2x2x2 (x + 1, y, z)) ≤ 1 := alq_boolNat_le_one _
      rw [f0, f2, f3, f4, f5, f6, alq_boolNat_false]
      exact decide_eq_false (by omega)
    · have f0 : alqCube2x2x2 (x, y, z) = false := alq_cube2_false (by omega)
      have f1 : alqCube2x2x2 (x + 1, y, z) = false := alq_cube2_false (by omega)
      have f3 : alqCube2x2x2 (x, y + 1, z) = false := alq_cube2_false (by omega)
      have f4 : alqCube2x2x2 (x, y - 1, z) = false := alq_cube2_false (by omega)
      have f5 : alqCube2x2x2 (x, y, z + 1) = false := alq_cube2_false (by omega)
      have f6 : alqCube2x2x2 (x, y, z - 1) = false := alq_cube2_false (by omega)
      have b2 : alqBoolNat (alqCube2x2x2 (x - 1, y, z)) ≤ 1 := alq_boolNat_le_one _
      rw [f0, f1, f3, f4, f5, f6, alq_boolNat_false]
      exact decide_eq_false (by omega)
    · have f0 : alqCube2x2x2 (x, y, z) = false := alq_cube2_false (by omega)
      have f1 : alqCube2x2x2 (x + 1, y, z) = false := alq_cube2_false (by omega)
      have f2 : alqCube2x2x2 (x - 1, y, z) = false := alq_cube2_false (by omega)
      have f4 : alqCube2x2x2 (x, y - 1, z) = false := alq_cube2_false (by omega)
      have f5 : alqCube2x2x2 (x, y, z + 1) = false := alq_cube2_false (by omega)
      have f6 : alqCube2x2x2 (x, y, z - 1) = false := alq_cube2_false (by omega)
      have b3 : alqBoolNat (alqCube2x2x2 (x, y + 1, z)) ≤ 1 := alq_boolNat_le_one _
      rw [f0, f1, f2, f4, f5, f6, alq_boolNat_false]
      exact decide_eq_false (by omega)
    · have f0 : alqCube2x2x2 (x, y, z) = false := alq_cube2_false (by omega)
      have f1 : alqCube2x2x2 (x + 1, y, z) = false := alq_cube2_false (by omega)
      have f2 : alqCube2x2x2 (x - 1, y, z) = false := alq_cube2_false (by omega)
      have f3 : alqCube2x2x2 (x, y + 1, z) = false := alq_cube2_false (by omega)
      have f5 : alqCube2x2x2 (x, y, z + 1) = false := alq_cube2_false (by omega)
      have f6 : alqCube2x2x2 (x, y, z - 1) = false := alq_cube2_false (by omega)
      have b4 : alqBoolNat (alqCube2x2x2 (x, y - 1, z)) ≤ 1 := alq_boolNat_le_one _
      rw [f0, f1, f2, f3, f5, f6, alq_boolNat_false]
      exact decide_eq_false (by omega)
    · have f0 : alqCube2x2x2 (x, y, z) = false := alq_cube2_false (by omega)
      have f1 : alqCube2x2x2 (x + 1, y, z) = false := alq_cube2_false (by omega)
      have f2 : alqCube2x2x2 (x - 1, y, z) = false := alq_cube2_false (by omega)
      have f3 : alqCube2x2x2 (x, y + 1, z) = false := alq_cube2_false (by omega)
      have f4 : alqCube2x2x2 (x, y - 1, z) = false := alq_cube2_false (by omega)
      have f6 : alqCube2x2x2 (x, y, z - 1) = false := alq_cube2_false (by omega)
      have b5 : alqBoolNat (alqCube2x2x2 (x, y, z + 1)) ≤ 1 := alq_boolNat_le_one _
      rw [f0, f1, f2, f3, f4, f6, alq_boolNat_false]
      exact decide_eq_false (by omega)
    · have f0 : alqCube2x2x2 (x, y, z) = false := alq_cube2_false (by omega)
      have f1 : alqCube2x2x2 (x + 1, y, z) = false := alq_cube2_false (by omega)
      have f2 : alqCube2x2x2 (x - 1, y, z) = false := alq_cube2_false (by omega)
      have f3 : alqCube2x2x2 (x, y + 1, z) = false := alq_cube2_false (by omega)
      have f4 : alqCube2x2x2 (x, y - 1, z) = false := alq_cube2_false (by omega)
      have f5 : alqCube2x2x2 (x, y, z + 1) = false := alq_cube2_false (by omega)
      have b6 : alqBoolNat (alqCube2x2x2 (x, y, z - 1)) ≤ 1 := alq_boolNat_le_one _
      rw [f0, f1, f2, f3, f4, f5, alq_boolNat_false]
      exact decide_eq_false (by omega)

private theorem alq_iter_fixed {α : Type*} (f : α → α) (x : α) (hf : f x = x) :
    ∀ t : ℕ, f^[t] x = x
  | 0 => by simp only [Function.iterate_zero, id_eq]
  | t + 1 => by
      rw [Function.iterate_succ_apply', alq_iter_fixed f x hf t, hf]

/-- Headline Theorem 3 (Local 2D/3D `{4,3,4}` Toom NEC Droplet Shrinking vs Symmetric-Majority Traps):
    1. 2D Toom NEC monotone shrinking: any error droplet inside `{x >= a, y >= b, x + y <= c}`
       shrinks strictly to `{x >= a, y >= b, x + y <= c - 1}` in 1 beat, and if `c - a - b = W`
       (`W : ℕ`), is identically eradicated (`false` everywhere) after `W + 1` beats with zero
       global clock, zero decoder, and zero PRNG.
    2. 3D `{4,3,4}` horospheric Toom simplex shrinking: `0 <-> 1` spin-flip symmetric, shrinks any
       3D droplet in `{x >= a, y >= b, z >= d, x + y + z <= c}` (`c - a - b - d = W`) to `false`
       everywhere in `W + 1` beats.
    3. Explicit symmetric-majority negative controls: under symmetric 2D 5-neighbor majority, the
       `2 x 2` square is an eternal fixed point (`alqSymMaj2DStep^[t] alqSquare2x2 = alqSquare2x2`
       for all `t : ℕ`, with `(0, 0)` remaining `true` forever), and under symmetric 3D 7-neighbor
       majority, the `2 x 2 x 2` cube is an eternal fixed point (`alqSymMaj3DStep^[t] alqCube2x2x2 =
       alqCube2x2x2` for all `t : ℕ`), whereas Toom NEC eradicates `alqSquare2x2` in `3` beats and
       `alqCube2x2x2` in `4` beats. -/
theorem thm_alq_toom_nec_droplet_shrinking_vs_majority_trap :
    ((∀ (a b c : ℤ) (cfg : ℤ × ℤ → Bool),
        alqInTri2D a b c cfg → alqInTri2D a b (c - 1) (alqToom2DStep cfg)) ∧
      (∀ (a b c : ℤ) (W : ℕ) (cfg : ℤ × ℤ → Bool),
        c - a - b = (W : ℤ) → alqInTri2D a b c cfg →
        ∀ x y : ℤ, (alqToom2DStep^[W + 1] cfg) (x, y) = false)) ∧
    ((∀ (cfg : ℤ × ℤ × ℤ → Bool) (p : ℤ × ℤ × ℤ),
        alqToom3DStep (fun q => !cfg q) p = !alqToom3DStep cfg p) ∧
      (∀ (a b d c : ℤ) (W : ℕ) (cfg : ℤ × ℤ × ℤ → Bool),
        c - a - b - d = (W : ℤ) → alqInSimplex3D a b d c cfg →
        ∀ x y z : ℤ, (alqToom3DStep^[W + 1] cfg) (x, y, z) = false)) ∧
    ((∀ t : ℕ, alqSymMaj2DStep^[t] alqSquare2x2 = alqSquare2x2 ∧
        (alqSymMaj2DStep^[t] alqSquare2x2) (0, 0) = true) ∧
      (∀ x y : ℤ, (alqToom2DStep^[3] alqSquare2x2) (x, y) = false) ∧
      (∀ t : ℕ, alqSymMaj3DStep^[t] alqCube2x2x2 = alqCube2x2x2 ∧
        (alqSymMaj3DStep^[t] alqCube2x2x2) (0, 0, 0) = true) ∧
      (∀ x y z : ℤ, (alqToom3DStep^[4] alqCube2x2x2) (x, y, z) = false)) := by
  have h2DErad : ∀ (a b c : ℤ) (W : ℕ) (cfg : ℤ × ℤ → Bool),
      c - a - b = (W : ℤ) → alqInTri2D a b c cfg →
      ∀ x y : ℤ, (alqToom2DStep^[W + 1] cfg) (x, y) = false := by
    intro a b c W cfg hW hIn x y
    cases hVal : (alqToom2DStep^[W + 1] cfg) (x, y)
    · rfl
    · have hBound := alq_toom2d_iter_shrink a b c cfg hIn (W + 1) x y hVal
      have hCast : ((W + 1 : ℕ) : ℤ) = (W : ℤ) + 1 := by push_cast; rfl
      omega
  have h3DErad : ∀ (a b d c : ℤ) (W : ℕ) (cfg : ℤ × ℤ × ℤ → Bool),
      c - a - b - d = (W : ℤ) → alqInSimplex3D a b d c cfg →
      ∀ x y z : ℤ, (alqToom3DStep^[W + 1] cfg) (x, y, z) = false := by
    intro a b d c W cfg hW hIn x y z
    cases hVal : (alqToom3DStep^[W + 1] cfg) (x, y, z)
    · rfl
    · have hBound := alq_toom3d_iter_shrink a b d c cfg hIn (W + 1) x y z hVal
      have hCast : ((W + 1 : ℕ) : ℤ) = (W : ℤ) + 1 := by push_cast; rfl
      omega
  refine ⟨⟨alq_toom2d_step_shrink, h2DErad⟩, ⟨?_, h3DErad⟩, ⟨?_, ?_, ?_, ?_⟩⟩
  · intro cfg p
    rcases p with ⟨x, y, z⟩
    dsimp only [alqToom3DStep, alqMaj3Bool]
    cases cfg (x + 1, y, z) <;> cases cfg (x, y + 1, z) <;>
      cases cfg (x, y, z + 1) <;> rfl
  · intro t
    have hFix := alq_iter_fixed alqSymMaj2DStep alqSquare2x2 alq_symMaj2d_fixes_square t
    refine ⟨hFix, ?_⟩
    rw [hFix]
    decide
  · refine h2DErad 0 0 2 2 alqSquare2x2 (by omega) ?_
    intro x y hTrue
    dsimp only [alqSquare2x2] at hTrue
    have hDec := of_decide_eq_true hTrue
    omega
  · intro t
    have hFix := alq_iter_fixed alqSymMaj3DStep alqCube2x2x2 alq_symMaj3d_fixes_cube t
    refine ⟨hFix, ?_⟩
    rw [hFix]
    decide
  · refine h3DErad 0 0 0 3 3 alqCube2x2x2 (by omega) ?_
    intro x y z hTrue
    dsimp only [alqCube2x2x2] at hTrue
    have hDec := of_decide_eq_true hTrue
    omega


/-! ## Section 4: Live-Bath Autonomous Boundary Margin Phase Transition & Petz Bridge -/

/-- Discrete-time live-bath defect trajectory `e_{t+1} = (1 - gamma) e_t + r (1 - e_t)` under
    effective error injection `r` and local Stinespring cooling rate `gamma`. -/
def alqBathDefectTraj (r γ e₀ : ℝ) : ℕ → ℝ
  | 0 => e₀
  | t + 1 => (1 - γ) * alqBathDefectTraj r γ e₀ t + r * (1 - alqBathDefectTraj r γ e₀ t)

/-- Stationary live-bath defect density `e*(r, gamma) = r / (r + gamma)`. -/
noncomputable def alqSteadyDefect (r γ : ℝ) : ℝ :=
  r / (r + γ)

/-- Autonomous experiential boundary margin `M(e) = B_0 - E_0 - C_leak * e`. -/
def alqAutoMargin (B₀ E₀ C_leak e : ℝ) : ℝ :=
  B₀ - E₀ - C_leak * e

/-- Exact finite-`n = 3` logical bit-flip channel fidelity `F_L(t; q) = (1 + (1 - 2 q)^t) / 2`
    after `t` beats with effective per-beat logical flip probability `q`. -/
noncomputable def alqLogicalFidelity (q : ℝ) (t : ℕ) : ℝ :=
  (1 + (1 - 2 * q) ^ t) / 2

private theorem alq_abs_pow (x : ℝ) : ∀ t : ℕ, |x ^ t| = |x| ^ t
  | 0 => by rw [pow_zero, pow_zero, abs_one]
  | t + 1 => by rw [pow_succ, pow_succ, abs_mul, alq_abs_pow x t]

private theorem alq_pow_vanish {a : ℝ} (ha0 : 0 ≤ a) (ha1 : a < 1) (eps : ℝ) (hEps : 0 < eps) :
    ∃ T : ℕ, ∀ t : ℕ, T ≤ t → a ^ t < eps := by
  by_cases haZero : a = 0
  · subst haZero
    refine ⟨1, fun t ht => ?_⟩
    rw [zero_pow (by omega)]
    exact hEps
  · have haPos : 0 < a := lt_of_le_of_ne ha0 (Ne.symm haZero)
    have h1ma : 0 < 1 - a := by linarith
    let x : ℝ := (1 - a) / a
    have hxPos : 0 < x := div_pos h1ma haPos
    have h1px : 1 + x = 1 / a := by
      dsimp only [x]
      field_simp [ne_of_gt haPos]
      ring
    obtain ⟨T, hT⟩ := exists_nat_gt (1 / (x * eps))
    refine ⟨T, fun t ht => ?_⟩
    have hBern := Vibe.Base.LA.bernoulli_add_real x (by linarith) t
    rw [h1px, one_div_pow] at hBern
    have hPowPos : 0 < a ^ t := pow_pos haPos t
    have hProdLe1 : (1 + (t : ℝ) * x) * a ^ t ≤ 1 := by
      have hMul := mul_le_mul_of_nonneg_right hBern (le_of_lt hPowPos)
      rwa [one_div, inv_mul_cancel₀ (ne_of_gt hPowPos)] at hMul
    have hTle : (T : ℝ) ≤ (t : ℝ) := Nat.cast_le.mpr ht
    have h1Lt : 1 < (T : ℝ) * (x * eps) := (div_lt_iff₀ (mul_pos hxPos hEps)).mp hT
    have hTx : (T : ℝ) * (x * eps) ≤ (t : ℝ) * (x * eps) :=
      mul_le_mul_of_nonneg_right hTle (le_of_lt (mul_pos hxPos hEps))
    have hExp : (1 + (t : ℝ) * x) * eps = eps + (t : ℝ) * (x * eps) := by ring
    have hBig : 1 < (1 + (t : ℝ) * x) * eps := by linarith
    have hApos : 0 < 1 + (t : ℝ) * x := by
      have htx : 0 ≤ (t : ℝ) * x := mul_nonneg (Nat.cast_nonneg t) (le_of_lt hxPos)
      linarith
    exact lt_of_mul_lt_mul_left (lt_of_le_of_lt hProdLe1 hBig) (le_of_lt hApos)

private theorem alq_bath_step_contract (r γ e : ℝ) (hSum : r + γ ≠ 0) :
    ((1 - γ) * e + r * (1 - e)) - alqSteadyDefect r γ =
      (1 - r - γ) * (e - alqSteadyDefect r γ) := by
  unfold alqSteadyDefect
  field_simp [hSum]
  ring

private theorem alq_bath_closed_form (r γ e₀ : ℝ) (hSum : r + γ ≠ 0) :
    ∀ t : ℕ,
      alqBathDefectTraj r γ e₀ t - alqSteadyDefect r γ =
        (1 - r - γ) ^ t * (e₀ - alqSteadyDefect r γ)
  | 0 => by simp [alqBathDefectTraj]
  | t + 1 => by
      have ih := alq_bath_closed_form r γ e₀ hSum t
      unfold alqBathDefectTraj
      rw [alq_bath_step_contract r γ (alqBathDefectTraj r γ e₀ t) hSum, ih, pow_succ]
      ring

private theorem alq_bath_uncooled_form (p e₀ : ℝ) :
    ∀ t : ℕ, alqBathDefectTraj p 0 e₀ t = 1 - (1 - p) ^ t * (1 - e₀)
  | 0 => by simp [alqBathDefectTraj]
  | t + 1 => by
      have ih := alq_bath_uncooled_form p e₀ t
      unfold alqBathDefectTraj
      rw [ih, pow_succ]
      ring

private theorem alq_bath_gamma1_unit {r e₀ : ℝ} (hr0 : 0 < r) (hr1 : r < 1)
    (he0 : 0 ≤ e₀) (he1 : e₀ ≤ 1) :
    ∀ t : ℕ, 0 ≤ alqBathDefectTraj r 1 e₀ t ∧ alqBathDefectTraj r 1 e₀ t ≤ 1
  | 0 => ⟨he0, he1⟩
  | t + 1 => by
      have ⟨ih0, ih1⟩ := alq_bath_gamma1_unit hr0 hr1 he0 he1 t
      have hStep : alqBathDefectTraj r 1 e₀ (t + 1) =
          r * (1 - alqBathDefectTraj r 1 e₀ t) := by
        change (1 - 1) * alqBathDefectTraj r 1 e₀ t + r * (1 - alqBathDefectTraj r 1 e₀ t) =
          r * (1 - alqBathDefectTraj r 1 e₀ t)
        ring
      rw [hStep]
      exact ⟨mul_nonneg (le_of_lt hr0) (by linarith), by nlinarith⟩

private theorem alq_log_le_sub_one {x : ℝ} (hx : 0 < x) : Real.log x ≤ x - 1 := by
  have h := Real.add_one_le_exp (Real.log x)
  rw [Real.exp_log hx] at h
  linarith

private theorem alq_log_lt_log {x y : ℝ} (hx : 0 < x) (hxy : x < y) :
    Real.log x < Real.log y := by
  have hy : 0 < y := lt_trans hx hxy
  rw [← Real.exp_lt_exp, Real.exp_log hx, Real.exp_log hy]
  exact hxy

private theorem alq_log_one_sub_bounds {x : ℝ} (_hx0 : 0 < x) (hx1 : x < 1) :
    -x / (1 - x) ≤ Real.log (1 - x) ∧ Real.log (1 - x) ≤ -x := by
  have h1mx : 0 < 1 - x := by linarith
  have hUp : Real.log (1 - x) ≤ -x := by
    have h := alq_log_le_sub_one h1mx
    linarith
  have hInvPos : 0 < (1 - x)⁻¹ := inv_pos.mpr h1mx
  have hInvLog : Real.log (1 - x)⁻¹ ≤ (1 - x)⁻¹ - 1 := alq_log_le_sub_one hInvPos
  rw [Real.log_inv] at hInvLog
  have hId : (1 - x)⁻¹ - 1 = x / (1 - x) := by
    field_simp [ne_of_gt h1mx]
    ring
  rw [hId] at hInvLog
  have hLo : -x / (1 - x) ≤ Real.log (1 - x) := by
    have hNeg : -x / (1 - x) = -(x / (1 - x)) := by ring
    linarith
  exact ⟨hLo, hUp⟩

private theorem alq_log_lifetime_ratio_lower {p : ℝ} (hp0 : 0 < p) (hpHalf : p < 1 / 2) :
    1 < Real.log (1 - 2 * p) / Real.log (1 - 2 * alqBinaryLogicalErr p) ∧
    (1 - 2 * alqBinaryLogicalErr p) / (p * (3 - 2 * p)) ≤
      Real.log (1 - 2 * p) / Real.log (1 - 2 * alqBinaryLogicalErr p) := by
  have ⟨hpLPos, hpLLt⟩ := alq_binary_err_lt p hp0 hpHalf
  set pL := alqBinaryLogicalErr p
  have h1m2p : 0 < 1 - 2 * p := by linarith
  have h1m2pL : 0 < 1 - 2 * pL := by linarith
  have h1m2pLt : 1 - 2 * p < 1 - 2 * pL := by linarith
  have hLogLt : Real.log (1 - 2 * p) < Real.log (1 - 2 * pL) := alq_log_lt_log h1m2p h1m2pLt
  have hLogPLNeg : Real.log (1 - 2 * pL) < 0 := Real.log_neg h1m2pL (by linarith)
  have hFlip : Real.log (1 - 2 * p) / Real.log (1 - 2 * pL) =
      (-Real.log (1 - 2 * p)) / (-Real.log (1 - 2 * pL)) := by
    field_simp [ne_of_lt hLogPLNeg]
  rw [hFlip]
  have hDenLog : 0 < -Real.log (1 - 2 * pL) := by linarith
  have hGt1 : 1 < (-Real.log (1 - 2 * p)) / (-Real.log (1 - 2 * pL)) := by
    rw [lt_div_iff₀ hDenLog]
    linarith
  have hBndP := alq_log_one_sub_bounds (x := 2 * p) (by linarith) (by linarith)
  have hBndPL := alq_log_one_sub_bounds (x := 2 * pL) (by linarith) (by linarith)
  have hDenP : 0 < p * (3 - 2 * p) := mul_pos hp0 (by linarith)
  have hLower : (1 - 2 * pL) / (p * (3 - 2 * p)) ≤
      (-Real.log (1 - 2 * p)) / (-Real.log (1 - 2 * pL)) := by
    rw [div_le_div_iff₀ hDenP hDenLog]
    have hPLFactor : 2 * pL = 2 * p * (p * (3 - 2 * p)) := by
      dsimp only [pL]
      unfold alqBinaryLogicalErr
      ring
    have hNegPLLe : -Real.log (1 - 2 * pL) ≤ 2 * pL / (1 - 2 * pL) := by
      have hNegEq : -(2 * pL) / (1 - 2 * pL) = -(2 * pL / (1 - 2 * pL)) := by ring
      linarith [hBndPL.1]
    have hLhs : (1 - 2 * pL) * (-Real.log (1 - 2 * pL)) ≤ 2 * pL := by
      have hMul := mul_le_mul_of_nonneg_left hNegPLLe (le_of_lt h1m2pL)
      have hCancel : (1 - 2 * pL) * (2 * pL / (1 - 2 * pL)) = 2 * pL := by
        field_simp [ne_of_gt h1m2pL]
      linarith
    have hRhs : 2 * p * (p * (3 - 2 * p)) ≤ (-Real.log (1 - 2 * p)) * (p * (3 - 2 * p)) :=
      mul_le_mul_of_nonneg_right (by linarith [hBndP.2]) (le_of_lt hDenP)
    linarith
  exact ⟨hGt1, hLower⟩

/-- Headline Theorem 4 (Live-Bath Autonomous Boundary Margin Phase Transition & Petz Bridge):
    Separates physical syndrome-defect cooling (`0 < gamma <= 1`, including exact 1-beat
    fresh-ancilla reset `gamma = 1`) from exact finite-`n = 3` logical channel decay (`F_L -> 1/2`,
    matching Rust Part 1) and links directly to `Vibe.ExperientialUnityBoundary`:
    1. Physical syndrome-defect cooling (`0 < r < 1`, `0 < gamma <= 1`, INCLUDING `gamma = 1`):
       - Sub-threshold steady-state contraction `e*(p_L(p), gamma) < e*(p, gamma)` and
         `e*(p_L(p), 1) < p_L(p) < p`.
       - Contraction `|1 - r - gamma| < 1`, closed form `|e_t - e*| = |1 - r - gamma|^t |e_0 - e*|`,
         and asymptotic convergence `|e_t - e*| < eps` for ALL `0 < r < 1` and `0 < gamma <= 1`.
       - Overdamped monotone survival (`r + gamma <= 1`): `M(t) >= M_* > 0` for all `t : ℕ`.
       - Exact 1-beat fresh-ancilla reset (`gamma = 1`, where `1 - r - 1 = -r`):
         `e_{t+1} = r (1 - e_t)`, `0 <= e_t <= r` for all `t >= 1`, and strictly positive
         autonomous margin `0 < B_0 - E_0 - C_leak * r <= M(t)` for all `t >= 1` whenever
         `C_leak * r < B_0 - E_0`.
    2. Uncooled open-bath saturation collapse (`gamma = 0`): `e_t = 1 - (1 - p)^t (1 - e_0)` and
       finite-time collapse `M(t) <= 0` for all `t >= T`.
    3. Exact finite-`n = 3` logical channel decay & diverging survival-time gain (matching Rust Part 1):
       - Exact recurrence `F_L(t + 1; q) = (1 - q) F_L(t; q) + q (1 - F_L(t; q))` with honest
         monotone decay `F_L(t; q) -> 1/2` for every `0 < q < 1/2`.
       - Strict finite-time dominance `F_L(t; p) < F_L(t; p_L(p))` for every `t >= 1` and
         `0 < p < 1/2`.
       - Survival half-life ratio `1 < log(1 - 2 p) / log(1 - 2 p_L(p))` with exact lower bound
         `(1 - 2 p_L(p)) / (p (3 - 2 p)) <= log(1 - 2 p) / log(1 - 2 p_L(p))` diverging above
         every `M_gain : ℝ` as `p -> 0+`.
    4. Direct bridge to `Vibe.ExperientialUnityBoundary.thm_eub_quantum_markov_blanket_petz_bound`:
       autonomous Markov-blanket tightening `I(I : E | B) < I(I : B)` and rotated Petz fidelity
       bound coupled directly to `E_ext <= E_0 + C_leak * e < B_0`. -/
theorem thm_alq_live_bath_autonomous_margin_phase_transition :
    ((∀ p γ : ℝ, 0 < p → p < 1 / 2 → 0 < γ →
        alqSteadyDefect (alqBinaryLogicalErr p) γ < alqSteadyDefect p γ ∧
        alqSteadyDefect (alqBinaryLogicalErr p) 1 < alqBinaryLogicalErr p ∧
        alqSteadyDefect (alqBinaryLogicalErr p) 1 < p) ∧
      (∀ (r γ e₀ : ℝ), 0 < r → r < 1 → 0 < γ → γ ≤ 1 →
        |1 - r - γ| < 1 ∧
        (∀ t : ℕ,
          alqBathDefectTraj r γ e₀ t - alqSteadyDefect r γ =
            (1 - r - γ) ^ t * (e₀ - alqSteadyDefect r γ) ∧
          |alqBathDefectTraj r γ e₀ t - alqSteadyDefect r γ| =
            |1 - r - γ| ^ t * |e₀ - alqSteadyDefect r γ|) ∧
        (∀ eps : ℝ, 0 < eps → ∃ T : ℕ, ∀ t : ℕ, T ≤ t →
          |alqBathDefectTraj r γ e₀ t - alqSteadyDefect r γ| < eps)) ∧
      (∀ (p γ e₀ B₀ E₀ C_leak : ℝ),
        0 < p → p < 1 / 2 → 0 < γ → alqBinaryLogicalErr p + γ ≤ 1 →
        0 < B₀ - E₀ → 0 < C_leak →
        e₀ ≤ alqSteadyDefect (alqBinaryLogicalErr p) γ →
        alqBinaryLogicalErr p < γ * (B₀ - E₀) / (C_leak + (B₀ - E₀)) →
        let r := alqBinaryLogicalErr p
        let Mstar := alqAutoMargin B₀ E₀ C_leak (alqSteadyDefect r γ)
        0 < Mstar ∧
        ∀ t : ℕ, Mstar ≤ alqAutoMargin B₀ E₀ C_leak (alqBathDefectTraj r γ e₀ t)) ∧
      (∀ (r e₀ B₀ E₀ C_leak : ℝ),
        0 < r → r < 1 → 0 ≤ e₀ → e₀ ≤ 1 →
        (∀ t : ℕ, alqBathDefectTraj r 1 e₀ (t + 1) = r * (1 - alqBathDefectTraj r 1 e₀ t)) ∧
        (∀ t : ℕ, 1 ≤ t → 0 ≤ alqBathDefectTraj r 1 e₀ t ∧ alqBathDefectTraj r 1 e₀ t ≤ r) ∧
        (0 < B₀ - E₀ → 0 < C_leak → C_leak * r < B₀ - E₀ →
          ∀ t : ℕ, 1 ≤ t →
            0 < B₀ - E₀ - C_leak * r ∧
            B₀ - E₀ - C_leak * r ≤ alqAutoMargin B₀ E₀ C_leak (alqBathDefectTraj r 1 e₀ t)))) ∧
    (∀ (p e₀ B₀ E₀ C_leak : ℝ),
      0 < p → p < 1 → 0 ≤ e₀ → e₀ ≤ 1 →
      0 < B₀ - E₀ → B₀ - E₀ < C_leak →
      (∀ t : ℕ, alqBathDefectTraj p 0 e₀ t = 1 - (1 - p) ^ t * (1 - e₀)) ∧
      ∃ T : ℕ, ∀ t : ℕ, T ≤ t →
        alqAutoMargin B₀ E₀ C_leak (alqBathDefectTraj p 0 e₀ t) ≤ 0) ∧
    ((∀ (q : ℝ) (t : ℕ),
        alqLogicalFidelity q 0 = 1 ∧
        alqLogicalFidelity q (t + 1) =
          (1 - q) * alqLogicalFidelity q t + q * (1 - alqLogicalFidelity q t)) ∧
      (∀ q : ℝ, 0 < q → q < 1 / 2 →
        (∀ t : ℕ, 1 / 2 < alqLogicalFidelity q (t + 1) ∧
          alqLogicalFidelity q (t + 1) < alqLogicalFidelity q t) ∧
        (∀ eps : ℝ, 0 < eps → ∃ T : ℕ, ∀ t : ℕ, T ≤ t →
          alqLogicalFidelity q t - 1 / 2 < eps)) ∧
      (∀ p : ℝ, 0 < p → p < 1 / 2 →
        let pL := alqBinaryLogicalErr p
        (∀ t : ℕ, 1 ≤ t →
          (1 - 2 * p) ^ t < (1 - 2 * pL) ^ t ∧
          alqLogicalFidelity p t < alqLogicalFidelity pL t) ∧
        (∀ δ : ℝ, 0 < δ → δ < 1 / 2 → ∀ t : ℕ, 1 ≤ t →
          1 - δ ≤ alqLogicalFidelity p t → 1 - δ < alqLogicalFidelity pL t) ∧
        1 < Real.log (1 - 2 * p) / Real.log (1 - 2 * pL) ∧
        (1 - 2 * pL) / (p * (3 - 2 * p)) ≤ Real.log (1 - 2 * p) / Real.log (1 - 2 * pL)) ∧
      (∀ M_gain : ℝ, ∃ p₀ : ℝ, 0 < p₀ ∧ p₀ < 1 / 2 ∧
        ∀ p : ℝ, 0 < p → p < p₀ →
          M_gain < Real.log (1 - 2 * p) / Real.log (1 - 2 * alqBinaryLogicalErr p))) ∧
    ((∀ {α : Type*} [DecidableEq α] (S : Finset α → ℝ),
        Vibe.ExperientialUnityBoundary.HasSSA S → S ∅ = 0 →
        ∀ V I B E : Finset α,
        Disjoint I B → Disjoint I E → Disjoint B E →
        I ∪ B ∪ E = V → I.Nonempty → B.Nonempty →
        Vibe.ExperientialUnityBoundary.IsAutonomousCut S V (I ∪ B) →
        Vibe.ExperientialUnityBoundary.qcmi S I E B <
          Vibe.ExperientialUnityBoundary.qmi S I B) ∧
      (∀ E_ext F : ℝ,
        0 ≤ E_ext → 0 ≤ F → F ≤ 1 → Real.exp (-E_ext / 2) ≤ F →
        0 ≤ 1 - F ∧ 1 - F ≤ 1 - Real.exp (-E_ext / 2) ∧
        1 - Real.exp (-E_ext / 2) ≤ E_ext / 2 ∧ (E_ext = 0 → F = 1)) ∧
      (∀ (B₀ E₀ C_leak e E_ext F : ℝ),
        0 ≤ E_ext → E_ext ≤ E₀ + C_leak * e → 0 ≤ F → F ≤ 1 →
        Real.exp (-E_ext / 2) ≤ F → 0 < alqAutoMargin B₀ E₀ C_leak e →
        E_ext < B₀ ∧
        1 - F ≤ 1 - Real.exp (-(E₀ + C_leak * e) / 2) ∧
        1 - Real.exp (-(E₀ + C_leak * e) / 2) ≤ (E₀ + C_leak * e) / 2)) := by
  refine ⟨⟨?_, ?_, ?_, ?_⟩, ?_, ⟨?_, ?_, ?_, ?_⟩, ⟨?_, ?_, ?_⟩⟩
  · intro p γ hp0 hpHalf hγ
    have ⟨hrPos, hrLt⟩ := alq_binary_err_lt p hp0 hpHalf
    set r := alqBinaryLogicalErr p
    have hDenR : 0 < r + γ := by linarith
    have hDenP : 0 < p + γ := by linarith
    have hDen1 : 0 < r + 1 := by linarith
    have hSub : alqSteadyDefect p γ - alqSteadyDefect r γ =
        γ * (p - r) / ((p + γ) * (r + γ)) := by
      unfold alqSteadyDefect
      field_simp [ne_of_gt hDenP, ne_of_gt hDenR]
      ring
    have hSubPos : 0 < γ * (p - r) / ((p + γ) * (r + γ)) :=
      div_pos (mul_pos hγ (by linarith)) (mul_pos hDenP hDenR)
    have hLt1 : alqSteadyDefect r 1 < r := by
      unfold alqSteadyDefect
      rw [div_lt_iff₀ hDen1]
      nlinarith
    exact ⟨by linarith, hLt1, lt_trans hLt1 hrLt⟩
  · intro r γ e₀ hr0 hr1 hγ0 hγ1
    have hSumPos : 0 < r + γ := by linarith
    have hAbsLt1 : |1 - r - γ| < 1 := abs_lt.mpr ⟨by linarith, by linarith⟩
    have hTraj : ∀ t : ℕ,
        alqBathDefectTraj r γ e₀ t - alqSteadyDefect r γ =
          (1 - r - γ) ^ t * (e₀ - alqSteadyDefect r γ) ∧
        |alqBathDefectTraj r γ e₀ t - alqSteadyDefect r γ| =
          |1 - r - γ| ^ t * |e₀ - alqSteadyDefect r γ| := by
      intro t
      have hEq := alq_bath_closed_form r γ e₀ (ne_of_gt hSumPos) t
      refine ⟨hEq, ?_⟩
      rw [hEq, abs_mul, alq_abs_pow]
    refine ⟨hAbsLt1, hTraj, ?_⟩
    intro eps hEps
    set d := |e₀ - alqSteadyDefect r γ|
    have hd0 : 0 ≤ d := abs_nonneg _
    have hd1 : 0 < d + 1 := by linarith
    obtain ⟨T, hT⟩ := alq_pow_vanish (abs_nonneg (1 - r - γ)) hAbsLt1 (eps / (d + 1)) (div_pos hEps hd1)
    refine ⟨T, fun t ht => ?_⟩
    rw [(hTraj t).2]
    have hStep1 : |1 - r - γ| ^ t * d ≤ |1 - r - γ| ^ t * (d + 1) :=
      mul_le_mul_of_nonneg_left (by linarith) (pow_nonneg (abs_nonneg _) t)
    have hStep2 : |1 - r - γ| ^ t * (d + 1) < (eps / (d + 1)) * (d + 1) :=
      mul_lt_mul_of_pos_right (hT t ht) hd1
    have hCancel : (eps / (d + 1)) * (d + 1) = eps := by field_simp [ne_of_gt hd1]
    linarith
  · intro p γ e₀ B₀ E₀ C_leak hp0 hpHalf hγ hSumLe hΔ0 hCpos he0 hThr
    dsimp only
    have ⟨hrPos, _⟩ := alq_binary_err_lt p hp0 hpHalf
    set r := alqBinaryLogicalErr p
    have hSumPos : 0 < r + γ := by linarith
    have hDenPos : 0 < C_leak + (B₀ - E₀) := by linarith
    have hMulThr : r * (C_leak + (B₀ - E₀)) < γ * (B₀ - E₀) :=
      (lt_div_iff₀ hDenPos).mp hThr
    have hMstarPos : 0 < alqAutoMargin B₀ E₀ C_leak (alqSteadyDefect r γ) := by
      unfold alqAutoMargin alqSteadyDefect
      have hDivLt : C_leak * (r / (r + γ)) < B₀ - E₀ := by
        rw [show C_leak * (r / (r + γ)) = (C_leak * r) / (r + γ) by ring, div_lt_iff₀ hSumPos]
        nlinarith
      linarith
    refine ⟨hMstarPos, fun t => ?_⟩
    have hEq := alq_bath_closed_form r γ e₀ (ne_of_gt hSumPos) t
    have hStep0 : 0 ≤ 1 - r - γ := by linarith
    have hPow0 : 0 ≤ (1 - r - γ) ^ t := pow_nonneg hStep0 t
    have hDiffLe : alqBathDefectTraj r γ e₀ t - alqSteadyDefect r γ ≤ 0 := by
      rw [hEq]
      exact mul_nonpos_of_nonneg_of_nonpos hPow0 (by linarith)
    unfold alqAutoMargin
    nlinarith
  · intro r e₀ B₀ E₀ C_leak hr0 hr1 he0 he1
    have hRec : ∀ t : ℕ,
        alqBathDefectTraj r 1 e₀ (t + 1) = r * (1 - alqBathDefectTraj r 1 e₀ t) := by
      intro t
      change (1 - 1) * alqBathDefectTraj r 1 e₀ t + r * (1 - alqBathDefectTraj r 1 e₀ t) =
        r * (1 - alqBathDefectTraj r 1 e₀ t)
      ring
    have hBd : ∀ t : ℕ, 1 ≤ t →
        0 ≤ alqBathDefectTraj r 1 e₀ t ∧ alqBathDefectTraj r 1 e₀ t ≤ r := by
      intro t ht
      cases t with
      | zero => omega
      | succ k =>
          have ⟨hk0, hk1⟩ := alq_bath_gamma1_unit hr0 hr1 he0 he1 k
          rw [hRec k]
          exact ⟨mul_nonneg (le_of_lt hr0) (by linarith), by nlinarith⟩
    refine ⟨hRec, hBd, fun _hΔ0 hCpos hCr t ht => ?_⟩
    have ⟨_, hLeR⟩ := hBd t ht
    refine ⟨by linarith, ?_⟩
    unfold alqAutoMargin
    nlinarith
  · intro p e₀ B₀ E₀ C_leak hp0 hp1 he0 _he1 hΔ0 hΔLtC
    refine ⟨alq_bath_uncooled_form p e₀, ?_⟩
    have hCpos : 0 < C_leak := by linarith
    let eps : ℝ := (C_leak - (B₀ - E₀)) / C_leak
    have hEpsPos : 0 < eps := div_pos (by linarith) hCpos
    obtain ⟨T, hT⟩ := alq_pow_vanish (by linarith : 0 ≤ 1 - p) (by linarith : 1 - p < 1) eps hEpsPos
    refine ⟨T, fun t ht => ?_⟩
    rw [alq_bath_uncooled_form p e₀ t]
    have hPowPos : 0 < (1 - p) ^ t := pow_pos (by linarith) t
    have hPowLeEps : (1 - p) ^ t ≤ eps := le_of_lt (hT t ht)
    have hScale : (1 - p) ^ t * (1 - e₀) ≤ eps := by
      have h1 : (1 - p) ^ t * (1 - e₀) ≤ (1 - p) ^ t * 1 :=
        mul_le_mul_of_nonneg_left (by linarith) (le_of_lt hPowPos)
      linarith
    have hCScale : C_leak * ((1 - p) ^ t * (1 - e₀)) ≤ C_leak - (B₀ - E₀) := by
      have hMul := mul_le_mul_of_nonneg_left hScale (le_of_lt hCpos)
      have hCancel : C_leak * eps = C_leak - (B₀ - E₀) := by
        dsimp only [eps]
        field_simp [ne_of_gt hCpos]
      linarith
    unfold alqAutoMargin
    linarith
  · intro q t
    refine ⟨by unfold alqLogicalFidelity; rw [pow_zero]; ring, ?_⟩
    unfold alqLogicalFidelity
    rw [pow_succ]
    ring
  · intro q hq0 hqHalf
    have h1m2qPos : 0 < 1 - 2 * q := by linarith
    have h1m2qLt1 : 1 - 2 * q < 1 := by linarith
    refine ⟨fun t => ?_, fun eps hEps => ?_⟩
    · unfold alqLogicalFidelity
      have hPowPos : 0 < (1 - 2 * q) ^ (t + 1) := pow_pos h1m2qPos (t + 1)
      have hPowDec : (1 - 2 * q) ^ (t + 1) < (1 - 2 * q) ^ t :=
        Vibe.Base.LA.pow_lt_pow_of_lt_one_real h1m2qPos h1m2qLt1 (Nat.lt_succ_self t)
      exact ⟨by linarith, by linarith⟩
    · obtain ⟨T, hT⟩ := alq_pow_vanish (le_of_lt h1m2qPos) h1m2qLt1 (2 * eps) (by linarith)
      refine ⟨T, fun t ht => ?_⟩
      unfold alqLogicalFidelity
      have hPow := hT t ht
      linarith
  · intro p hp0 hpHalf
    dsimp only
    have ⟨hpLPos, hpLLt⟩ := alq_binary_err_lt p hp0 hpHalf
    set pL := alqBinaryLogicalErr p
    have h1m2pPos : 0 < 1 - 2 * p := by linarith
    have h1m2pLt : 1 - 2 * p < 1 - 2 * pL := by linarith
    have hDom : ∀ t : ℕ, 1 ≤ t →
        (1 - 2 * p) ^ t < (1 - 2 * pL) ^ t ∧ alqLogicalFidelity p t < alqLogicalFidelity pL t := by
      intro t ht
      have hPow : (1 - 2 * p) ^ t < (1 - 2 * pL) ^ t :=
        Vibe.Base.LA.pow_lt_pow_of_lt_real (le_of_lt h1m2pPos) h1m2pLt (by omega)
      refine ⟨hPow, ?_⟩
      unfold alqLogicalFidelity
      linarith
    have ⟨hRatGt1, hRatLo⟩ := alq_log_lifetime_ratio_lower hp0 hpHalf
    refine ⟨hDom, fun δ _hδ0 _hδHalf t ht hUnc => lt_of_le_of_lt hUnc (hDom t ht).2, hRatGt1, hRatLo⟩
  · intro M_gain
    let p₀ : ℝ := min (1 / 4 : ℝ) (1 / (6 * (|M_gain| + 1)))
    have hM1Pos : 0 < |M_gain| + 1 := by
      have hAbs : 0 ≤ |M_gain| := abs_nonneg M_gain
      linarith
    have hDenPos : 0 < 6 * (|M_gain| + 1) := by linarith
    have hp₀Pos : 0 < p₀ := lt_min (by norm_num) (div_pos (by norm_num) hDenPos)
    have hp₀Half : p₀ < 1 / 2 := lt_of_le_of_lt (min_le_left _ _) (by norm_num)
    refine ⟨p₀, hp₀Pos, hp₀Half, fun p hp0 hpLt => ?_⟩
    have hpQuarter : p < 1 / 4 := lt_of_lt_of_le hpLt (min_le_left _ _)
    have hpBound : p < 1 / (6 * (|M_gain| + 1)) := lt_of_lt_of_le hpLt (min_le_right _ _)
    have hpHalf : p < 1 / 2 := by linarith
    have hRatLo := (alq_log_lifetime_ratio_lower hp0 hpHalf).2
    set pL := alqBinaryLogicalErr p
    have hpLLt316 : pL < 3 / 16 := by
      dsimp only [pL]
      unfold alqBinaryLogicalErr
      have h1 : p ^ 2 < 1 / 16 := by nlinarith
      have h2 : 0 < p ^ 3 := pow_pos hp0 3
      nlinarith
    have hNumGtHalf : (1 / 2 : ℝ) < 1 - 2 * pL := by linarith
    have hDen3Pos : 0 < p * (3 - 2 * p) := mul_pos hp0 (by linarith)
    have hDenLt3p : p * (3 - 2 * p) < 3 * p := by nlinarith
    have hMul6 : (|M_gain| + 1) * (6 * p) < 1 := by
      have h := (lt_div_iff₀ hDenPos).mp hpBound
      have hComm : p * (6 * (|M_gain| + 1)) = (|M_gain| + 1) * (6 * p) := by ring
      linarith
    have hMul3 : (|M_gain| + 1) * (3 * p) < 1 / 2 := by
      have hHalf : (|M_gain| + 1) * (3 * p) = (1 / 2 : ℝ) * ((|M_gain| + 1) * (6 * p)) := by ring
      linarith
    have hStep1 : |M_gain| + 1 < (1 - 2 * pL) / (p * (3 - 2 * p)) := by
      rw [lt_div_iff₀ hDen3Pos]
      have hA : (|M_gain| + 1) * (p * (3 - 2 * p)) < (|M_gain| + 1) * (3 * p) :=
        mul_lt_mul_of_pos_left hDenLt3p hM1Pos
      linarith
    have hMleAbs : M_gain ≤ |M_gain| := le_abs_self M_gain
    linarith
  · exact Vibe.ExperientialUnityBoundary.thm_eub_quantum_markov_blanket_petz_bound.{0, _, 0}.2.1
  · intro E_ext F hE hF0 hF1 hPetz
    have hB :=
      Vibe.ExperientialUnityBoundary.thm_eub_quantum_markov_blanket_petz_bound.{0, 0, 0}.2.2.1
        E_ext F hE hF0 hF1 hPetz
    exact ⟨hB.1, hB.2.2.2.1, hB.2.2.2.2.1, hB.2.2.2.2.2⟩
  · intro B₀ E₀ C_leak e E_ext F hE0 hELe hF0 hF1 hPetz hMargin
    have hMarginUnfold : E₀ + C_leak * e < B₀ := by
      unfold alqAutoMargin at hMargin
      linarith
    have hExpMon : Real.exp (-(E₀ + C_leak * e) / 2) ≤ Real.exp (-E_ext / 2) :=
      Real.exp_le_exp.mpr (by linarith)
    have hPetzBound : Real.exp (-(E₀ + C_leak * e) / 2) ≤ F := le_trans hExpMon hPetz
    have hB :=
      Vibe.ExperientialUnityBoundary.thm_eub_quantum_markov_blanket_petz_bound.{0, 0, 0}.2.2.1
        (E₀ + C_leak * e) F (by linarith) hF0 hF1 hPetzBound
    exact ⟨lt_of_le_of_lt hELe hMarginUnfold, hB.2.2.2.1, hB.2.2.2.2.1⟩


/-! ## Section 5: Exponential 4D `{4,3,4}` Peierls Barrier & Exact Markov Hitting-Time Scaling -/

/-- 4D membrane Peierls free-energy coefficient `c = 2 * beta * J - s_mem`. -/
def alqPeierlsCoeff (β J s_mem : ℝ) : ℝ :=
  2 * β * J - s_mem

/-- Peierls logical escape-rate upper bound `r_esc(L) = C * exp(-c * L)`. -/
noncomputable def alqPeierlsEscapeRate (C c : ℝ) (L : ℕ) : ℝ :=
  C * Real.exp (-c * (L : ℝ))

/-- Peierls energy-entropy barrier factor `(1 / C) * exp(c * L)`: lower-bounds exponential
    persistence in the ordered phase (`c > 0`) and collapses exponentially to `0` for `c < 0`. -/
noncomputable def alqPeierlsLifetime (C c : ℝ) (L : ℕ) : ℝ :=
  (1 / C) * Real.exp (c * (L : ℝ))

/-- Exact step difference `Delta_k = tau_k - tau_{k+1}` of the finite-rate 1D birth-death Markov
    chain `(I - Q) tau = 1` on `{0, ..., L - 1}` with absorbing boundary `L` and ratio
    `rho = p_down / p_up = exp(c)`. -/
def alqMarkovStepDelta (ρ : ℝ) : ℕ → ℝ
  | 0 => 1 + ρ
  | k + 1 => (1 + ρ) + ρ * alqMarkovStepDelta ρ k

/-- Exact mean exit time `tau_exit(L) = sum_{k = 0}^{L - 1} Delta_k` from `k = 0` to absorbing
    boundary `L` for the finite-rate birth-death Markov chain `(I - Q) tau = 1`. -/
noncomputable def alqMarkovExitTime (c : ℝ) : ℕ → ℝ
  | 0 => 0
  | L + 1 => alqMarkovExitTime c L + alqMarkovStepDelta (Real.exp c) L

/-- Exact state-indexed hitting time `tau_k(L) = sum_{j = k}^{L - 1} Delta_j` (`tau_L = 0`). -/
noncomputable def alqMarkovStateTau (c : ℝ) (L k : ℕ) : ℝ :=
  alqMarkovExitTime c L - alqMarkovExitTime c k

private theorem alq_markov_step_delta_ge_pow {ρ : ℝ} (hρ : 0 < ρ) :
    ∀ k : ℕ, ρ ^ (k + 1) ≤ alqMarkovStepDelta ρ k
  | 0 => by
      dsimp only [alqMarkovStepDelta]
      rw [pow_one]
      linarith
  | k + 1 => by
      have ih := alq_markov_step_delta_ge_pow hρ k
      dsimp only [alqMarkovStepDelta]
      have hMul : ρ * ρ ^ (k + 1) ≤ ρ * alqMarkovStepDelta ρ k :=
        mul_le_mul_of_nonneg_left ih (le_of_lt hρ)
      have hPow : ρ ^ (k + 1 + 1) = ρ * ρ ^ (k + 1) := by rw [pow_succ]; ring
      linarith

private theorem alq_markov_exit_nonneg (c : ℝ) : ∀ L : ℕ, 0 ≤ alqMarkovExitTime c L
  | 0 => by dsimp only [alqMarkovExitTime]; exact le_rfl
  | L + 1 => by
      have ih := alq_markov_exit_nonneg c L
      have hDelta : (Real.exp c) ^ (L + 1) ≤ alqMarkovStepDelta (Real.exp c) L :=
        alq_markov_step_delta_ge_pow (Real.exp_pos c) L
      have hPow : 0 ≤ (Real.exp c) ^ (L + 1) := pow_nonneg (le_of_lt (Real.exp_pos c)) (L + 1)
      dsimp only [alqMarkovExitTime]
      linarith

private theorem alq_markov_step_delta_disordered {ρ : ℝ} (hρ0 : 0 < ρ) (hρ1 : ρ < 1) :
    ∀ k : ℕ, 1 + ρ ≤ alqMarkovStepDelta ρ k ∧ alqMarkovStepDelta ρ k ≤ (1 + ρ) / (1 - ρ)
  | 0 => by
      have h1mρ : 0 < 1 - ρ := by linarith
      dsimp only [alqMarkovStepDelta]
      refine ⟨le_rfl, ?_⟩
      rw [le_div_iff₀ h1mρ]
      nlinarith
  | k + 1 => by
      have h1mρ : 0 < 1 - ρ := by linarith
      have ⟨ihLo, ihHi⟩ := alq_markov_step_delta_disordered hρ0 hρ1 k
      dsimp only [alqMarkovStepDelta]
      have hLo : 1 + ρ ≤ (1 + ρ) + ρ * alqMarkovStepDelta ρ k := by
        have hPos : 0 ≤ ρ * alqMarkovStepDelta ρ k := mul_nonneg (le_of_lt hρ0) (by linarith)
        linarith
      have hHi : (1 + ρ) + ρ * alqMarkovStepDelta ρ k ≤ (1 + ρ) / (1 - ρ) := by
        have hMul : ρ * alqMarkovStepDelta ρ k ≤ ρ * ((1 + ρ) / (1 - ρ)) :=
          mul_le_mul_of_nonneg_left ihHi (le_of_lt hρ0)
        have hId : (1 + ρ) + ρ * ((1 + ρ) / (1 - ρ)) = (1 + ρ) / (1 - ρ) := by
          field_simp [ne_of_gt h1mρ]
          ring
        linarith
      exact ⟨hLo, hHi⟩

private theorem alq_markov_exit_disordered_linear {c : ℝ} (hcNeg : c < 0) :
    ∀ L : ℕ,
      (1 + Real.exp c) * (L : ℝ) ≤ alqMarkovExitTime c L ∧
      alqMarkovExitTime c L ≤ ((1 + Real.exp c) / (1 - Real.exp c)) * (L : ℝ)
  | 0 => by
      dsimp only [alqMarkovExitTime]
      simp
  | L + 1 => by
      have hExpPos : 0 < Real.exp c := Real.exp_pos c
      have hExpLt1 : Real.exp c < 1 := by
        rw [← Real.exp_zero]
        exact Real.exp_lt_exp.mpr hcNeg
      have ⟨ihLo, ihHi⟩ := alq_markov_exit_disordered_linear hcNeg L
      have ⟨hDLo, hDHi⟩ := alq_markov_step_delta_disordered hExpPos hExpLt1 L
      dsimp only [alqMarkovExitTime]
      have hCast : ((L + 1 : ℕ) : ℝ) = (L : ℝ) + 1 := by push_cast; rfl
      rw [hCast]
      have hLoEq : (1 + Real.exp c) * ((L : ℝ) + 1) =
          (1 + Real.exp c) * (L : ℝ) + (1 + Real.exp c) := by ring
      have hHiEq : ((1 + Real.exp c) / (1 - Real.exp c)) * ((L : ℝ) + 1) =
          ((1 + Real.exp c) / (1 - Real.exp c)) * (L : ℝ) +
          (1 + Real.exp c) / (1 - Real.exp c) := by ring
      exact ⟨by linarith, by linarith⟩

private theorem alq_markov_exit_solves_system (c : ℝ) (L : ℕ) :
    let r := Real.exp (-c)
    let pUp := r / (1 + r)
    let pDown := 1 / (1 + r)
    alqMarkovStateTau c L 0 = alqMarkovExitTime c L ∧
    alqMarkovStateTau c L L = 0 ∧
    pUp * (alqMarkovStateTau c L 0 - alqMarkovStateTau c L 1) = 1 ∧
    ∀ k : ℕ,
      alqMarkovStateTau c L (k + 1) - pDown * alqMarkovStateTau c L k -
        pUp * alqMarkovStateTau c L (k + 2) = 1 := by
  dsimp only
  set r := Real.exp (-c)
  have hrPos : 0 < r := Real.exp_pos (-c)
  have h1pr : 0 < 1 + r := by linarith
  have hExpProd : r * Real.exp c = 1 := by
    dsimp only [r]
    rw [← Real.exp_add]
    have h0 : -c + c = 0 := by ring
    rw [h0, Real.exp_zero]
  have hStep : ∀ j : ℕ,
      alqMarkovStateTau c L j - alqMarkovStateTau c L (j + 1) = alqMarkovStepDelta (Real.exp c) j := by
    intro j
    unfold alqMarkovStateTau
    have hSucc : alqMarkovExitTime c (j + 1) =
        alqMarkovExitTime c j + alqMarkovStepDelta (Real.exp c) j := rfl
    rw [hSucc]
    ring
  have hUp0 : (r / (1 + r)) * (1 + Real.exp c) = 1 := by
    have hDist : r * (1 + Real.exp c) = r + r * Real.exp c := by ring
    field_simp [ne_of_gt h1pr]
    linarith [hDist, hExpProd]
  refine ⟨?_, by unfold alqMarkovStateTau; ring, ?_, ?_⟩
  · unfold alqMarkovStateTau
    have hZero : alqMarkovExitTime c 0 = 0 := rfl
    rw [hZero]
    ring
  · rw [hStep 0]
    have hD0 : alqMarkovStepDelta (Real.exp c) 0 = 1 + Real.exp c := rfl
    rw [hD0]
    exact hUp0
  · intro k
    have hDecomp : alqMarkovStateTau c L (k + 1) - (1 / (1 + r)) * alqMarkovStateTau c L k -
        (r / (1 + r)) * alqMarkovStateTau c L (k + 2) =
        (r / (1 + r)) * (alqMarkovStateTau c L (k + 1) - alqMarkovStateTau c L (k + 2)) -
        (1 / (1 + r)) * (alqMarkovStateTau c L k - alqMarkovStateTau c L (k + 1)) := by
      field_simp [ne_of_gt h1pr]
      ring
    rw [hDecomp, hStep (k + 1), hStep k]
    have hDeltaSucc : alqMarkovStepDelta (Real.exp c) (k + 1) =
        (1 + Real.exp c) + Real.exp c * alqMarkovStepDelta (Real.exp c) k := rfl
    rw [hDeltaSucc]
    have hCancel : (r / (1 + r)) * Real.exp c = 1 / (1 + r) := by
      field_simp [ne_of_gt h1pr]
      exact hExpProd
    have hExpand :
        (r / (1 + r)) * (1 + Real.exp c + Real.exp c * alqMarkovStepDelta (Real.exp c) k) -
        (1 / (1 + r)) * alqMarkovStepDelta (Real.exp c) k =
        (r / (1 + r)) * (1 + Real.exp c) +
        ((r / (1 + r)) * Real.exp c - 1 / (1 + r)) * alqMarkovStepDelta (Real.exp c) k := by ring
    rw [hExpand, hUp0, hCancel]
    ring

/-- Headline Theorem 5 (Exponential 4D Peierls Barrier & Exact Markov Hitting-Time Scaling):
    Separates the 4D Peierls energy-entropy barrier factor `(1 / C) exp(c L)` (`c = 2 beta J - s_mem`)
    from the exact finite-rate birth-death Markov chain `(I - Q) tau = 1` hitting time
    `alqMarkovExitTime c L` (matching Rust Part 2):
    1. Exact rate-barrier duality `r_esc(L) * tau_barrier(L) = 1` and exact finite-rate Markov
       linear system `(I - Q) tau = 1` (`tau_0 = alqMarkovExitTime c L`, `tau_L = 0`).
    2. Ordered self-correcting phase (`beta > s_mem / (2 J)`, `c > 0`):
       - Peierls escape bound decays exponentially (`r_esc(L+1) = exp(-c) r_esc(L) -> 0`) and
         barrier factor grows exponentially (`tau_barrier(L+1)/tau_barrier(L) = exp(c) > 1`,
         unbounded above every `T_target : ℝ`).
       - Exact Markov hitting time obeys exponential lower bound
         `exp(c * L) <= alqMarkovExitTime c L` for every `L >= 1`.
    3. High-temperature disordered phase (`beta < s_mem / (2 J)`, `c < 0`):
       - The Peierls energy-entropy barrier factor collapses (`c < 0`, `exp(c) < 1`,
         `tau_barrier(L+1) < tau_barrier(L)`, and `tau_barrier(L) -> 0` below every `eps > 0`).
       - Contrasted cleanly with the exact finite-rate Markov hitting time `alqMarkovExitTime c L`,
         which exhibits linear `Theta(L)` ballistic drift:
         `(1 + exp(c)) * L <= alqMarkovExitTime c L <= ((1 + exp(c)) / (1 - exp(c))) * L`. -/
theorem thm_alq_exponential_4d_peierls_lifetime_scaling :
    ((∀ (C c : ℝ) (L : ℕ), 0 < C →
        alqPeierlsEscapeRate C c L * alqPeierlsLifetime C c L = 1) ∧
      (∀ (c : ℝ) (L : ℕ),
        let r := Real.exp (-c)
        let pUp := r / (1 + r)
        let pDown := 1 / (1 + r)
        alqMarkovStateTau c L 0 = alqMarkovExitTime c L ∧
        alqMarkovStateTau c L L = 0 ∧
        pUp * (alqMarkovStateTau c L 0 - alqMarkovStateTau c L 1) = 1 ∧
        ∀ k : ℕ,
          alqMarkovStateTau c L (k + 1) - pDown * alqMarkovStateTau c L k -
            pUp * alqMarkovStateTau c L (k + 2) = 1)) ∧
    (∀ (β J s_mem C : ℝ), 0 < β → 0 < J → 0 < s_mem → 0 < C → s_mem / (2 * J) < β →
      let c := alqPeierlsCoeff β J s_mem
      0 < c ∧
      1 < Real.exp c ∧
      (∀ L : ℕ,
        0 < alqPeierlsEscapeRate C c L ∧
        alqPeierlsEscapeRate C c (L + 1) = Real.exp (-c) * alqPeierlsEscapeRate C c L ∧
        alqPeierlsEscapeRate C c (L + 1) < alqPeierlsEscapeRate C c L ∧
        0 < alqPeierlsLifetime C c L ∧
        alqPeierlsLifetime C c (L + 1) / alqPeierlsLifetime C c L = Real.exp c ∧
        alqPeierlsLifetime C c L < alqPeierlsLifetime C c (L + 1)) ∧
      (∀ L₁ L₂ : ℕ,
        alqPeierlsLifetime C c L₂ / alqPeierlsLifetime C c L₁ =
          Real.exp (c * ((L₂ : ℝ) - (L₁ : ℝ)))) ∧
      (∀ eps : ℝ, 0 < eps → ∃ L₀ : ℕ, ∀ L : ℕ, L₀ ≤ L → alqPeierlsEscapeRate C c L < eps) ∧
      (∀ T_target : ℝ, ∃ L₀ : ℕ, ∀ L : ℕ, L₀ ≤ L → T_target < alqPeierlsLifetime C c L) ∧
      (∀ L : ℕ, 1 ≤ L → Real.exp (c * (L : ℝ)) ≤ alqMarkovExitTime c L)) ∧
    (∀ (β J s_mem C : ℝ), 0 < β → 0 < J → 0 < s_mem → 0 < C → β < s_mem / (2 * J) →
      let c := alqPeierlsCoeff β J s_mem
      c < 0 ∧
      Real.exp c < 1 ∧
      (∀ L : ℕ, alqPeierlsLifetime C c (L + 1) < alqPeierlsLifetime C c L) ∧
      (∀ eps : ℝ, 0 < eps → ∃ L₀ : ℕ, ∀ L : ℕ, L₀ ≤ L → alqPeierlsLifetime C c L < eps) ∧
      (∀ L : ℕ,
        (1 + Real.exp c) * (L : ℝ) ≤ alqMarkovExitTime c L ∧
        alqMarkovExitTime c L ≤ ((1 + Real.exp c) / (1 - Real.exp c)) * (L : ℝ))) := by
  refine ⟨⟨?_, alq_markov_exit_solves_system⟩, ?_, ?_⟩
  · intro C c L hC
    unfold alqPeierlsEscapeRate alqPeierlsLifetime
    have hExp : Real.exp (-c * (L : ℝ)) * Real.exp (c * (L : ℝ)) = 1 := by
      rw [← Real.exp_add]
      have h0 : -c * (L : ℝ) + c * (L : ℝ) = 0 := by ring
      rw [h0, Real.exp_zero]
    have hCNe : C ≠ 0 := ne_of_gt hC
    have hCC : C * (1 / C) = 1 := by field_simp [hCNe]
    calc C * Real.exp (-c * (L : ℝ)) * (1 / C * Real.exp (c * (L : ℝ)))
        = (C * (1 / C)) * (Real.exp (-c * (L : ℝ)) * Real.exp (c * (L : ℝ))) := by ring
      _ = 1 * 1 := by rw [hCC, hExp]
      _ = 1 := by ring
  · intro β J s_mem C _hβ hJ _hs hC hOrd
    dsimp only
    set c := alqPeierlsCoeff β J s_mem
    have h2J : 0 < 2 * J := by linarith
    have hcPos : 0 < c := by
      have h := (div_lt_iff₀ h2J).mp hOrd
      dsimp only [c]
      unfold alqPeierlsCoeff
      linarith
    have hExpGt1 : 1 < Real.exp c := by
      rw [← Real.exp_zero]
      exact Real.exp_lt_exp.mpr hcPos
    have hExpNegLt1 : Real.exp (-c) < 1 := by
      rw [← Real.exp_zero]
      exact Real.exp_lt_exp.mpr (by linarith)
    have hInvCPos : 0 < 1 / C := div_pos (by norm_num) hC
    refine ⟨hcPos, hExpGt1, ?_, ?_, ?_, ?_, ?_⟩
    · intro L
      have hRPos : 0 < alqPeierlsEscapeRate C c L :=
        mul_pos hC (Real.exp_pos _)
      have hTPos : 0 < alqPeierlsLifetime C c L :=
        mul_pos hInvCPos (Real.exp_pos _)
      have hRStep : alqPeierlsEscapeRate C c (L + 1) =
          Real.exp (-c) * alqPeierlsEscapeRate C c L := by
        unfold alqPeierlsEscapeRate
        have hArg : -c * ((L + 1 : ℕ) : ℝ) = -c + -c * (L : ℝ) := by push_cast; ring
        rw [hArg, Real.exp_add]
        ring
      have hTStep : alqPeierlsLifetime C c (L + 1) =
          alqPeierlsLifetime C c L * Real.exp c := by
        unfold alqPeierlsLifetime
        have hArg : c * ((L + 1 : ℕ) : ℝ) = c * (L : ℝ) + c := by push_cast; ring
        rw [hArg, Real.exp_add]
        ring
      have hTRatio : alqPeierlsLifetime C c (L + 1) / alqPeierlsLifetime C c L = Real.exp c := by
        rw [hTStep]
        have hTNe : alqPeierlsLifetime C c L ≠ 0 := ne_of_gt hTPos
        field_simp [hTNe]
      refine ⟨hRPos, hRStep, ?_, hTPos, hTRatio, ?_⟩
      · rw [hRStep]
        have hMul := mul_lt_mul_of_pos_right hExpNegLt1 hRPos
        linarith
      · rw [hTStep]
        have hMul := mul_lt_mul_of_pos_left hExpGt1 hTPos
        linarith
    · intro L₁ L₂
      unfold alqPeierlsLifetime
      have hInvNe : (1 / C) ≠ 0 := ne_of_gt hInvCPos
      have hE1Pos : 0 < Real.exp (c * (L₁ : ℝ)) := Real.exp_pos _
      have hE1Ne : Real.exp (c * (L₁ : ℝ)) ≠ 0 := ne_of_gt hE1Pos
      have hArg : c * (L₂ : ℝ) = c * (L₁ : ℝ) + c * ((L₂ : ℝ) - (L₁ : ℝ)) := by ring
      rw [hArg, Real.exp_add]
      field_simp [hInvNe, hE1Ne]
    · intro eps hEps
      obtain ⟨L₀, hL₀⟩ := exists_nat_gt (C / (c * eps))
      refine ⟨L₀, fun L hL => ?_⟩
      unfold alqPeierlsEscapeRate
      have hL0Le : (L₀ : ℝ) ≤ (L : ℝ) := Nat.cast_le.mpr hL
      have h1 : C < (L₀ : ℝ) * (c * eps) := (div_lt_iff₀ (mul_pos hcPos hEps)).mp hL₀
      have h2 : (L₀ : ℝ) * (c * eps) ≤ (L : ℝ) * (c * eps) :=
        mul_le_mul_of_nonneg_right hL0Le (le_of_lt (mul_pos hcPos hEps))
      have hLin : 1 + c * (L : ℝ) ≤ Real.exp (c * (L : ℝ)) := by
        have hA := Real.add_one_le_exp (c * (L : ℝ))
        linarith
      have hC_lt : C < Real.exp (c * (L : ℝ)) * eps := by nlinarith
      have hExpProd : Real.exp (-c * (L : ℝ)) * Real.exp (c * (L : ℝ)) = 1 := by
        rw [← Real.exp_add]
        have h0 : -c * (L : ℝ) + c * (L : ℝ) = 0 := by ring
        rw [h0, Real.exp_zero]
      have hMul := mul_lt_mul_of_pos_right hC_lt (Real.exp_pos (-c * (L : ℝ)))
      have hRhs : Real.exp (c * (L : ℝ)) * eps * Real.exp (-c * (L : ℝ)) = eps := by
        calc Real.exp (c * (L : ℝ)) * eps * Real.exp (-c * (L : ℝ))
            = (Real.exp (-c * (L : ℝ)) * Real.exp (c * (L : ℝ))) * eps := by ring
          _ = 1 * eps := by rw [hExpProd]
          _ = eps := by ring
      linarith [hMul, hRhs]
    · intro T_target
      obtain ⟨L₀, hL₀⟩ := exists_nat_gt ((|T_target| * C + 1) / c)
      refine ⟨L₀, fun L hL => ?_⟩
      unfold alqPeierlsLifetime
      have hL0Le : (L₀ : ℝ) ≤ (L : ℝ) := Nat.cast_le.mpr hL
      have h1 : |T_target| * C + 1 < (L₀ : ℝ) * c := (div_lt_iff₀ hcPos).mp hL₀
      have h2 : (L₀ : ℝ) * c ≤ (L : ℝ) * c :=
        mul_le_mul_of_nonneg_right hL0Le (le_of_lt hcPos)
      have hLin : 1 + c * (L : ℝ) ≤ Real.exp (c * (L : ℝ)) := by
        have hA := Real.add_one_le_exp (c * (L : ℝ))
        linarith
      have hBig : |T_target| * C < Real.exp (c * (L : ℝ)) := by linarith
      have hTleAbs : T_target ≤ |T_target| := le_abs_self T_target
      have hTC : T_target * C < Real.exp (c * (L : ℝ)) := by nlinarith
      have hMul := mul_lt_mul_of_pos_left hTC hInvCPos
      have hCancel : (1 / C) * (T_target * C) = T_target := by
        field_simp [ne_of_gt hC]
      linarith
    · intro L hL
      cases L with
      | zero => omega
      | succ k =>
          have hPrev : 0 ≤ alqMarkovExitTime c k := alq_markov_exit_nonneg c k
          have hDelta : (Real.exp c) ^ (k + 1) ≤ alqMarkovStepDelta (Real.exp c) k :=
            alq_markov_step_delta_ge_pow (Real.exp_pos c) k
          have hPow : Real.exp (c * ((k + 1 : ℕ) : ℝ)) = (Real.exp c) ^ (k + 1) := by
            rw [mul_comm, Real.exp_nat_mul]
          have hSucc : alqMarkovExitTime c (k + 1) =
              alqMarkovExitTime c k + alqMarkovStepDelta (Real.exp c) k := rfl
          rw [hSucc]
          linarith
  · intro β J s_mem C _hβ hJ _hs hC hDis
    dsimp only
    set c := alqPeierlsCoeff β J s_mem
    have h2J : 0 < 2 * J := by linarith
    have hcNeg : c < 0 := by
      have h := (lt_div_iff₀ h2J).mp hDis
      dsimp only [c]
      unfold alqPeierlsCoeff
      linarith
    have hExpLt1 : Real.exp c < 1 := by
      rw [← Real.exp_zero]
      exact Real.exp_lt_exp.mpr hcNeg
    have hInvCPos : 0 < 1 / C := div_pos (by norm_num) hC
    refine ⟨hcNeg, hExpLt1, ?_, ?_, alq_markov_exit_disordered_linear hcNeg⟩
    · intro L
      have hTPos : 0 < alqPeierlsLifetime C c L := mul_pos hInvCPos (Real.exp_pos _)
      have hTStep : alqPeierlsLifetime C c (L + 1) =
          alqPeierlsLifetime C c L * Real.exp c := by
        unfold alqPeierlsLifetime
        have hArg : c * ((L + 1 : ℕ) : ℝ) = c * (L : ℝ) + c := by push_cast; ring
        rw [hArg, Real.exp_add]
        ring
      rw [hTStep]
      have hMul := mul_lt_mul_of_pos_left hExpLt1 hTPos
      linarith
    · intro eps hEps
      obtain ⟨L₀, hL₀⟩ :=
        alq_pow_vanish (le_of_lt (Real.exp_pos c)) hExpLt1 (eps * C) (mul_pos hEps hC)
      refine ⟨L₀, fun L hL => ?_⟩
      unfold alqPeierlsLifetime
      have hPowEq : Real.exp (c * (L : ℝ)) = (Real.exp c) ^ L := by
        rw [mul_comm, Real.exp_nat_mul]
      rw [hPowEq]
      have hLt := hL₀ L hL
      have hMul := mul_lt_mul_of_pos_left hLt hInvCPos
      have hCancel : (1 / C) * (eps * C) = eps := by field_simp [ne_of_gt hC]
      linarith


/-! ## Section 6: Tier-C Closed Bare-`U` Purity Conservation & Entropy-Sink Boundary -/

/-- Discrete-time `t`-beat closed unitary evolution `U^t rho (U^t)^H`. -/
def alqClosedEvol {n : ℕ} (U : Matrix (Fin n) (Fin n) ℂ) (t : ℕ)
    (ρ : Matrix (Fin n) (Fin n) ℂ) : Matrix (Fin n) (Fin n) ℂ :=
  (U ^ t) * ρ * (U ^ t)ᴴ

/-- Matrix purity `Tr(rho^2) = Matrix.trace (rho * rho)`. -/
def alqPurity {n : ℕ} (ρ : Matrix (Fin n) (Fin n) ℂ) : ℂ :=
  Matrix.trace (ρ * ρ)

/-- Real-diagonal `n x n` complex matrix `diag(d_0, ..., d_{n-1})`. -/
def alqDiagMat {n : ℕ} (d : Fin n → ℝ) : Matrix (Fin n) (Fin n) ℂ :=
  Matrix.of fun i j => if i = j then (d i : ℂ) else 0

/-- Diagonal weights of the 3-qubit single-bit-flip mixed state
    `(1 - p) |000><000| + (p/3)(|100><100| + |010><010| + |001><001|)` on `Fin 8`. -/
noncomputable def alqMixed3QubitDiag (p : ℝ) (i : Fin 8) : ℝ :=
  match i.val with
  | 0 => 1 - p
  | 1 => p / 3
  | 2 => p / 3
  | 4 => p / 3
  | _ => 0

/-- Pure 3-qubit logical codeword `|000><000|` diagonal weights on `Fin 8`. -/
def alqPureCode0Diag (i : Fin 8) : ℝ :=
  match i.val with
  | 0 => 1
  | _ => 0

private theorem alq_unitary_pow_left {n : ℕ} (U : Matrix (Fin n) (Fin n) ℂ)
    (hU : Uᴴ * U = 1) : ∀ t : ℕ, (U ^ t)ᴴ * U ^ t = 1
  | 0 => by rw [pow_zero, Matrix.conjTranspose_one, Matrix.mul_one]
  | t + 1 => by
      have ih := alq_unitary_pow_left U hU t
      rw [pow_succ, Matrix.conjTranspose_mul]
      calc Uᴴ * (U ^ t)ᴴ * (U ^ t * U)
          = Uᴴ * (((U ^ t)ᴴ * U ^ t) * U) := by simp only [Matrix.mul_assoc]
        _ = Uᴴ * (1 * U) := by rw [ih]
        _ = Uᴴ * U := by rw [Matrix.one_mul]
        _ = 1 := hU

private theorem alq_purity_step {n : ℕ} (U ρ : Matrix (Fin n) (Fin n) ℂ)
    (hU : Uᴴ * U = 1) : alqPurity (U * ρ * Uᴴ) = alqPurity ρ := by
  unfold alqPurity
  calc Matrix.trace ((U * ρ * Uᴴ) * (U * ρ * Uᴴ))
      = Matrix.trace (U * (ρ * (Uᴴ * U) * ρ * Uᴴ)) := by simp only [Matrix.mul_assoc]
    _ = Matrix.trace (U * (ρ * 1 * ρ * Uᴴ)) := by rw [hU]
    _ = Matrix.trace (U * (ρ * ρ * Uᴴ)) := by rw [Matrix.mul_one]
    _ = Matrix.trace ((ρ * ρ * Uᴴ) * U) := Matrix.trace_mul_comm _ _
    _ = Matrix.trace (ρ * ρ * (Uᴴ * U)) := by simp only [Matrix.mul_assoc]
    _ = Matrix.trace (ρ * ρ * 1) := by rw [hU]
    _ = Matrix.trace (ρ * ρ) := by rw [Matrix.mul_one]

private theorem alq_purity_diagMat_re {n : ℕ} (d : Fin n → ℝ) :
    (alqPurity (alqDiagMat d)).re = ∑ i : Fin n, d i ^ 2 := by
  have hEntry : ∀ i : Fin n, (alqDiagMat d * alqDiagMat d) i i = ((d i ^ 2 : ℝ) : ℂ) := by
    intro i
    rw [Matrix.mul_apply, Finset.sum_eq_single i]
    · simp only [alqDiagMat, Matrix.of_apply, ↓reduceIte, ← Complex.ofReal_mul, sq]
    · intro k _ hk
      have hne : i ≠ k := Ne.symm hk
      simp only [alqDiagMat, Matrix.of_apply, hne, ↓reduceIte, zero_mul]
    · intro h
      exact absurd (Finset.mem_univ i) h
  have hTr : alqPurity (alqDiagMat d) = ((∑ i : Fin n, d i ^ 2 : ℝ) : ℂ) := by
    unfold alqPurity Matrix.trace Matrix.diag
    rw [Complex.ofReal_sum]
    exact Finset.sum_congr rfl fun i _ => hEntry i
  rw [hTr, Complex.ofReal_re]

/-- Headline Theorem 6 (Tier-C Closed Bare-`U` Purity Conservation & Entropy-Sink Boundary):
    1. Exact 1-step and all-time purity invariance `Tr((U^t rho (U^t)^H)^2) = Tr(rho^2)` and exact
       Frobenius norm conservation `frobSqC (U rho U^H) = frobSqC rho` (via `Vibe.Base.LA`) for
       EVERY closed unitary `U : Matrix (Fin n) (Fin n) ℂ` (`U^H U = 1`, `U U^H = 1`).
    2. General closed-unitary cooling no-go: whenever `(Tr(rho_0^2)).re < (Tr(rho_code^2)).re`,
       no closed unitary evolution `U^t` can ever map `rho_0` to `rho_code` at any beat `t : ℕ`.
    3. Concrete 3-qubit witness separating open-bath autonomous QEC from closed unmodified bare `U`:
       for every `0 < p < 1`, the mixed single-bit-flip state `alqDiagMat (alqMixed3QubitDiag p)`
       has exact purity `1 - 2 p + (4/3) p^2 < 1 = Tr(|000><000|^2)`, so NO closed `8 x 8` unitary
       `U^t` can restore `|000><000|`, whereas the `32 x 32` open-bath Stinespring unitary
       `alqAutoUnitary` (Theorem 1) conserves global 5-qubit purity while exporting the syndrome
       entropy into the 2 resettable ancillas and recovering the exact pure codeword in 1 beat. -/
theorem thm_alq_tier_c_closed_bare_u_entropy_sink_boundary :
    (∀ {n : ℕ} (U ρ : Matrix (Fin n) (Fin n) ℂ),
      Uᴴ * U = 1 → U * Uᴴ = 1 →
      alqPurity (U * ρ * Uᴴ) = alqPurity ρ ∧
      Vibe.Base.LA.frobSqC (U * ρ * Uᴴ) = Vibe.Base.LA.frobSqC ρ ∧
      ∀ t : ℕ, alqPurity (alqClosedEvol U t ρ) = alqPurity ρ) ∧
    (∀ {n : ℕ} (U ρ₀ ρ_code : Matrix (Fin n) (Fin n) ℂ),
      Uᴴ * U = 1 → U * Uᴴ = 1 →
      (alqPurity ρ₀).re < (alqPurity ρ_code).re →
      ∀ t : ℕ, alqClosedEvol U t ρ₀ ≠ ρ_code) ∧
    (∀ p : ℝ, 0 < p → p < 1 →
      (alqPurity (alqDiagMat (alqMixed3QubitDiag p))).re = 1 - 2 * p + (4 / 3 : ℝ) * p ^ 2 ∧
      (alqPurity (alqDiagMat alqPureCode0Diag)).re = 1 ∧
      (alqPurity (alqDiagMat (alqMixed3QubitDiag p))).re <
        (alqPurity (alqDiagMat alqPureCode0Diag)).re ∧
      ∀ (U : Matrix (Fin 8) (Fin 8) ℂ), Uᴴ * U = 1 → U * Uᴴ = 1 →
        ∀ t : ℕ, alqClosedEvol U t (alqDiagMat (alqMixed3QubitDiag p)) ≠
          alqDiagMat alqPureCode0Diag) := by
  have hNoCool :
      ∀ {n : ℕ} (U ρ₀ ρ_code : Matrix (Fin n) (Fin n) ℂ),
        Uᴴ * U = 1 → U * Uᴴ = 1 →
        (alqPurity ρ₀).re < (alqPurity ρ_code).re →
        ∀ t : ℕ, alqClosedEvol U t ρ₀ ≠ ρ_code := by
    intro n U ρ₀ ρ_code hUL _ hLt t hEq
    have hCons : alqPurity (alqClosedEvol U t ρ₀) = alqPurity ρ₀ :=
      alq_purity_step (U ^ t) ρ₀ (alq_unitary_pow_left U hUL t)
    rw [hEq] at hCons
    have hRe := congrArg Complex.re hCons
    linarith
  refine ⟨?_, hNoCool, ?_⟩
  · intro n U ρ hUL _hUR
    refine ⟨alq_purity_step U ρ hUL, ?_, fun t =>
      alq_purity_step (U ^ t) ρ (alq_unitary_pow_left U hUL t)⟩
    have hUHR : Uᴴ * (Uᴴ)ᴴ = 1 := by rwa [Matrix.conjTranspose_conjTranspose]
    calc Vibe.Base.LA.frobSqC (U * ρ * Uᴴ)
        = Vibe.Base.LA.frobSqC (U * ρ) :=
          Vibe.Base.LA.frobSqC_mul_right_unitary (U * ρ) Uᴴ hUHR
      _ = Vibe.Base.LA.frobSqC ρ :=
          Vibe.Base.LA.frobSqC_mul_left_unitary U ρ hUL
  · intro p hp0 hp1
    have hMix : (alqPurity (alqDiagMat (alqMixed3QubitDiag p))).re =
        1 - 2 * p + (4 / 3 : ℝ) * p ^ 2 := by
      rw [alq_purity_diagMat_re, Fin.sum_univ_eight]
      change (1 - p) ^ 2 + (p / 3) ^ 2 + (p / 3) ^ 2 + (0 : ℝ) ^ 2 +
        (p / 3) ^ 2 + (0 : ℝ) ^ 2 + (0 : ℝ) ^ 2 + (0 : ℝ) ^ 2 =
        1 - 2 * p + (4 / 3 : ℝ) * p ^ 2
      ring
    have hPure : (alqPurity (alqDiagMat alqPureCode0Diag)).re = 1 := by
      rw [alq_purity_diagMat_re, Fin.sum_univ_eight]
      change (1 : ℝ) ^ 2 + 0 ^ 2 + 0 ^ 2 + 0 ^ 2 + 0 ^ 2 + 0 ^ 2 + 0 ^ 2 + 0 ^ 2 = 1
      norm_num
    have hGap : 1 - (1 - 2 * p + (4 / 3 : ℝ) * p ^ 2) = (2 / 3 : ℝ) * p * (3 - 2 * p) := by ring
    have hGapPos : 0 < (2 / 3 : ℝ) * p * (3 - 2 * p) :=
      mul_pos (mul_pos (by norm_num) hp0) (by linarith)
    have hLt : (alqPurity (alqDiagMat (alqMixed3QubitDiag p))).re <
        (alqPurity (alqDiagMat alqPureCode0Diag)).re := by
      rw [hMix, hPure]
      linarith
    exact ⟨hMix, hPure, hLt, fun U hUL hUR t => hNoCool U _ _ hUL hUR hLt t⟩

end AutonomousLocal4DQEC
end Vibe
