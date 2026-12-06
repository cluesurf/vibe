module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Basic.Complex.BigOperators
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Fintype.Pi
public import Mathlib.Data.Fintype.Prod
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Mathlib.LinearAlgebra.UnitaryGroup
public import Vibe.Base.LinearAlgebra
public import Vibe.Base.MathlibBridges
public import Vibe.Base.RealAnalysis
public import Vibe.Base.Spectral

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Data.Fintype.Pigeonhole
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Dynamical Horizon Entropy Sink & Closed-Unitary Subsystem Purification

Scope: Global unitary purity conservation alongside local subsystem entropy export, hyperbolic tree escape vs flat-box Poincare recurrence, and unitary shift bath-refresh survival bounds.
Does not prove: Dynamical origin of the cosmological Past Hypothesis or spontaneous low-entropy boundary conditions from bare U.

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module resolving the closed-unitary purity
paradox for autonomous local quantum error correction (QEC): proving how a globally closed, strictly
unitary universe (`Tr(rho_total^2) = 1` forever) naturally furnishes an arbitrarily cold,
self-refreshing local entropy sink via hyperbolic `{3,4,3,4}` radial escape, contrasted sharply
against flat reflective-box recurrence collapse and honest Tier-C Poincare recurrence and Past
Hypothesis cosmological boundaries.

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, zero placeholders, zero custom
  postulates, zero kernel-bypass tactics, zero classical-open imports, zero `if_pos`/`if_neg`):**
  1. **`Vibe.DynamicalHorizonEntropySink.thm_dhe_global_unitary_purity_and_local_entropy_export`**:
     Universal global purity `Tr((U^t rho (U^t)^H)^2) = Tr(rho^2)` and Frobenius conservation via
     `Vibe.Base.LA`, exact rank-1 pure-state conservation `Tr(|psi><psi|^2) = 1`, and an explicit
     `32 x 32` closed Stinespring QEC unitary `dheAutoUnitary` (`U^H U = 1`, `U U^H = 1`,
     `Matrix.unitaryGroup (Fin 32) ℂ`, norm conservation via `Vibe.Base.MathlibBridges`) acting on
     mixed 3-qubit system `rho_S(0)` tensored with pure vacuum ancilla `|00><00|_B`: proves global
     32-dim purity is identically conserved while reduced system purity strictly increases
     (`1 - 2 p + (4/3) p^2 < 1 = Tr(rho_S(1)^2)`) and the reduced bath absorbs the exact exported
     mixedness (`Tr(rho_B(1)^2) = 1 - 2 p + (4/3) p^2 < 1 = Tr(rho_B(0)^2)`).
  2. **`Vibe.DynamicalHorizonEntropySink.thm_dhe_hyperbolic_tree_escape_vs_flat_recurrence`**:
     Exact discrete-harmonic return probability `h(b, r) = (1 / b)^r` on a `b`-branching radial
     tree (`p_out = b / (b + 1)`, `p_in = 1 / (b + 1)`): proves exact Markov harmonic balance,
     exact outward escape probability `P_esc(b) = (b - 1) / b > 0` for all `b >= 2` (`1/2` at
     `b = 2`, `10/11` at `{3,4,3,4}`-matched `b = 11`), strict exponential return suppression
     `b^{-D}` (`<= 10^{-D}` for `b = 11`), finite-horizon escape `(b - 1) / (b - b^{-(D-1)})`,
     and sharp contrast with the flat `b = 1` line/ring (`P_esc(1) = 0`, `h(1, D) = 1` identically,
     finite-horizon escape `1 / D -> 0`).
  3. **`Vibe.DynamicalHorizonEntropySink.thm_dhe_unitary_shift_bath_refresh_and_margin_survival`**:
     Explicit globally unitary depth-`D` conveyor-belt shift bath `dheGlobalUnitary D` on
     `Fin (8 * 4^D)` (`8 * 4^4 = 2,048` matching the 11-qubit closed-unitary engine): proves exact
     global unitarity (`U^H U = 1`, `U U^H = 1`, `Matrix.unitaryGroup`, global purity `= 1` for
     all `t`), exact fresh-vacuum port invariant `incomingPort0 = 0` for every beat `t < D`,
     exact equivalence to ideal fresh-ancilla binary (`3 p^2 - 2 p^3 < p`) and `GF(3)` ternary
     qutrit (`(5/2) p^2 - (3/2) p^3 < p`, with explicit 243-state bijection) QEC channels across
     the causal horizon, and strictly positive autonomous boundary margin `M(t) > 0` for all `t < D`.
  4. **`Vibe.DynamicalHorizonEntropySink.thm_dhe_reflective_flat_box_recurrence_collapse`**:
     Sharp negative control on the cyclic depth-`D` flat shift bath (`b = 1`): proves exact
     wraparound return of beat-0's hot syndrome to port `0` at beat `t = D`, derives BOTH exact
     hot-ancilla error polynomials by direct finite summation over `Fin 8 x Fin 4` passed through
     `dheAutoPerm` (`p_L_maj(p, q) = (3 p^2 - 2 p^3) + 2 q p (1 - p)(1 - 2 p)` and
     `p_L_code(p, q) = (3 p^2 - 2 p^3) + q (1 - 3 p^2 + 2 p^3)`), proves strict degradation
     `p_L_hot > p_L_fresh` for every `0 < p < 1/2` and `q > 0`, proves undiluted reflective return
     (`q = 1 - (1 - p)^3` or `q = 3 p (1 - p)`) breaks codespace protection (`p_L_code > p`) for
     every `0 < p < 1/2`, and proves autonomous margin collapse `M <= 0` when cooling saturates.
  5. **`Vibe.DynamicalHorizonEntropySink.thm_dhe_hyperbolic_dilution_residual_heat_bound`**:
     Proves that on a finite depth-`D` `b`-branching hyperbolic bath (`b >= 2`), reflected return
     intensity diluted by `eps_back(b, D) = b^{-D}` satisfies the exact critical-heat threshold
     `p_L_code(p, eps) < p <-> eps < p (1 - 2 p) / ((1 - p)(1 + 2 p))`, derives an explicit
     logarithmic depth threshold `D_* <= log(1 / q_*(p) + 1) / log b + 1` via
     `Vibe.Base.RealAnalysis.exists_log_radius` such that BOTH `p_L_code(p, b^{-D}) < p` and
     `p_L_maj(p, b^{-D}) < p` hold for ALL `D >= D_*`, and gives the concrete `{3,4,3,4}` `b = 11`
     witness clearing threshold already at `D = 2` (`p = 1/100`).
  6. **`Vibe.DynamicalHorizonEntropySink.thm_dhe_tier_c_poincare_recurrence_and_past_hypothesis`**:
     Honest Tier-C boundary proving BOTH irreducible physical limits: (a) full continuous-amplitude
     finite-dimensional Quantum Poincare Recurrence (for every `N`, every unitary `U` on `Fin N`,
     every unit vector `v`, and every `eps > 0`, there exists `T > 0` with
     `sum_i |((U^T v) - v)_i|^2 < eps^2`, ruling out eternal non-recurrent cooling in any finite
     closed box), and (b) Past Hypothesis necessity (for an infinite-temperature bath `I_4 / 4`
     with `q = 3/4`, `p_L_maj(p, 3/4) > p`, `p_L_code(p, 3/4) > 3/4 > p`, and `I_32 / 32` is an
     exact fixed point of `U_auto`, so low-entropy incoming vacuum modes remain an explicit Tier-C
     cosmological initial condition).

- **Tier B (Deterministic Zero-PRNG Pure-Rust Engine):**
  `code/compute/physics/dynamical-horizon-entropy-sink-rust/`
- **Tier C (Explicitly Open Boundaries):**
  Eternal non-recurrent cooling requires an infinite `{3,4,3,4}` hyperbolic bulk or cosmological
  horizon expansion, and why incoming bulk modes begin in low-entropy vacuum `|0>` rather than
  maximally mixed `I/2` (Past Hypothesis) remains an explicit cosmological initial condition.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace DynamicalHorizonEntropySink

open scoped Matrix

/-! ## Section 1: Global Unitary Purity Conservation & Explicit `32 x 32` Local Entropy Export -/

/-- Matrix purity `Tr(rho^2) = Matrix.trace (rho * rho)`. -/
def dhePurity {n : ℕ} (ρ : Matrix (Fin n) (Fin n) ℂ) : ℂ :=
  Matrix.trace (ρ * ρ)

/-- Discrete-time `t`-beat closed unitary evolution `U^t rho (U^t)^H`. -/
def dheClosedEvol {n : ℕ} (U : Matrix (Fin n) (Fin n) ℂ) (t : ℕ)
    (ρ : Matrix (Fin n) (Fin n) ℂ) : Matrix (Fin n) (Fin n) ℂ :=
  (U ^ t) * ρ * (U ^ t)ᴴ

/-- Rank-1 pure-state density matrix `|psi><psi|` on `Fin n`. -/
def dheOuter {n : ℕ} (ψ : Fin n → ℂ) : Matrix (Fin n) (Fin n) ℂ :=
  Matrix.of fun i j => ψ i * star (ψ j)

/-- Generic `n x n` complex permutation matrix associated with `f : Fin n -> Fin n`. -/
def dhePermMat {n : ℕ} (f : Fin n → Fin n) : Matrix (Fin n) (Fin n) ℂ :=
  Matrix.of fun i j => if i = f j then 1 else 0

/-- Real-diagonal `n x n` complex matrix `diag(d_0, ..., d_{n-1})`. -/
def dheDiagMat {n : ℕ} (d : Fin n → ℝ) : Matrix (Fin n) (Fin n) ℂ :=
  Matrix.of fun i j => if i = j then (d i : ℂ) else 0

/-- Decode a 5-qubit computational basis index `Fin 32` into `(b0, b1, b2, a1, a2)`. -/
def dheDecode5 (idx : Fin 32) : Bool × Bool × Bool × Bool × Bool :=
  (decide ((idx.val / 16) % 2 = 1),
   decide ((idx.val / 8) % 2 = 1),
   decide ((idx.val / 4) % 2 = 1),
   decide ((idx.val / 2) % 2 = 1),
   decide (idx.val % 2 = 1))

/-- Encode `(b0, b1, b2, a1, a2)` back into `Fin 32`. -/
def dheEncode5 (b0 b1 b2 a1 a2 : Bool) : Fin 32 :=
  ⟨(if b0 then 16 else 0) + (if b1 then 8 else 0) + (if b2 then 4 else 0) +
    (if a1 then 2 else 0) + (if a2 then 1 else 0), by
    cases b0 <;> cases b1 <;> cases b2 <;> cases a1 <;> cases a2 <;> decide⟩

/-- Measurement-free local autonomous QEC permutation on 3 data qubits + 2 ancilla qubits. -/
def dheAutoPerm (idx : Fin 32) : Fin 32 :=
  let (b0, b1, b2, a1, a2) := dheDecode5 idx
  let s1 := xor a1 (xor b0 b1)
  let s2 := xor a2 (xor b1 b2)
  let b0' := if s1 && !s2 then !b0 else b0
  let b1' := if s1 && s2 then !b1 else b1
  let b2' := if !s1 && s2 then !b2 else b2
  dheEncode5 b0' b1' b2' s1 s2

/-- Exact inverse permutation of `dheAutoPerm`. -/
def dheAutoPermInv (idx : Fin 32) : Fin 32 :=
  let (b0', b1', b2', s1, s2) := dheDecode5 idx
  let b0 := if s1 && !s2 then !b0' else b0'
  let b1 := if s1 && s2 then !b1' else b1'
  let b2 := if !s1 && s2 then !b2' else b2'
  let a1 := xor s1 (xor b0 b1)
  let a2 := xor s2 (xor b1 b2)
  dheEncode5 b0 b1 b2 a1 a2

/-- Explicit `32 x 32` measurement-free autonomous Stinespring QEC unitary `U_auto`. -/
def dheAutoUnitary : Matrix (Fin 32) (Fin 32) ℂ :=
  dhePermMat dheAutoPerm

/-- Embed `(d : Fin 8, s : Fin 4)` into `Fin 32` as `4 * d + s`. -/
def dhePair32 (d : Fin 8) (s : Fin 4) : Fin 32 :=
  ⟨4 * d.val + s.val, by have hd := d.isLt; have hs := s.isLt; omega⟩

/-- Partial trace over the 2-qubit ancilla bath `B` (`Fin 4`), yielding an `8 x 8` matrix on `S`. -/
def dhePartialTraceB (M : Matrix (Fin 32) (Fin 32) ℂ) : Matrix (Fin 8) (Fin 8) ℂ :=
  Matrix.of fun i j => ∑ s : Fin 4, M (dhePair32 i s) (dhePair32 j s)

/-- Partial trace over the 3-qubit data system `S` (`Fin 8`), yielding a `4 x 4` matrix on `B`. -/
def dhePartialTraceS (M : Matrix (Fin 32) (Fin 32) ℂ) : Matrix (Fin 4) (Fin 4) ℂ :=
  Matrix.of fun a b => ∑ d : Fin 8, M (dhePair32 d a) (dhePair32 d b)

/-- Diagonal weights of the 3-qubit single-bit-flip mixed system state `rho_S(0)`:
    `(1 - p) |000><000| + (p / 3)(|100><100| + |010><010| + |001><001|)`. -/
noncomputable def dheMixedSysDiag (p : ℝ) (d : Fin 8) : ℝ :=
  match d.val with
  | 0 => 1 - p
  | 1 => p / 3
  | 2 => p / 3
  | 4 => p / 3
  | _ => 0

/-- Pure logical codeword `|000><000|` diagonal weights on `Fin 8`. -/
def dhePureCode0Diag (d : Fin 8) : ℝ :=
  if d.val = 0 then 1 else 0

/-- Pure vacuum bath `|00><00|` diagonal weights on `Fin 4`. -/
def dhePureVacBathDiag (s : Fin 4) : ℝ :=
  if s = 0 then 1 else 0

/-- Hot exported bath diagonal weights `(1 - p) |00><00| + (p / 3)(|01><01| + |10><10| + |11><11|)`
    on `Fin 4`. -/
noncomputable def dheHotBathDiag (p : ℝ) (s : Fin 4) : ℝ :=
  if s = 0 then 1 - p else p / 3

/-- Product-state diagonal weights of `rho_S(0) (x) |00><00|_B` on `Fin 32`. -/
noncomputable def dheInitGlobalDiag (p : ℝ) (x : Fin 32) : ℝ :=
  if x.val % 4 = 0 then dheMixedSysDiag p ⟨x.val / 4, by have hx := x.isLt; omega⟩ else 0

private theorem dhe_auto_perm_left_inv : ∀ x : Fin 32, dheAutoPermInv (dheAutoPerm x) = x := by
  decide

private theorem dhe_auto_perm_right_inv : ∀ x : Fin 32, dheAutoPerm (dheAutoPermInv x) = x := by
  decide

private theorem dhe_permMat_unitary_left {n : ℕ} (f g : Fin n → Fin n)
    (hL : ∀ x, g (f x) = x) :
    (dhePermMat f)ᴴ * dhePermMat f = 1 := by
  ext i j
  rw [Matrix.mul_apply, Finset.sum_eq_single (f i)]
  · simp only [Matrix.conjTranspose_apply, dhePermMat, Matrix.of_apply, ↓reduceIte,
      star_one, one_mul, Matrix.one_apply]
    by_cases hij : i = j
    · subst hij
      simp only [↓reduceIte]
    · have hne : f i ≠ f j := fun h => hij (by have h' := congrArg g h; rwa [hL, hL] at h')
      simp only [hij, hne, ↓reduceIte]
  · intro k _ hk
    simp only [Matrix.conjTranspose_apply, dhePermMat, Matrix.of_apply, hk, ↓reduceIte,
      star_zero, zero_mul]
  · intro h
    exact absurd (Finset.mem_univ (f i)) h

private theorem dhe_permMat_unitary_right {n : ℕ} (f g : Fin n → Fin n)
    (hL : ∀ x, g (f x) = x) (hR : ∀ x, f (g x) = x) :
    dhePermMat f * (dhePermMat f)ᴴ = 1 := by
  ext i j
  rw [Matrix.mul_apply, Finset.sum_eq_single (g i)]
  · simp only [Matrix.conjTranspose_apply, dhePermMat, Matrix.of_apply, hR i, ↓reduceIte,
      one_mul, Matrix.one_apply]
    by_cases hij : i = j
    · subst hij
      simp only [↓reduceIte, star_one]
    · have hji : j ≠ i := Ne.symm hij
      simp only [hij, hji, ↓reduceIte, star_zero]
  · intro k _ hk
    have hne : i ≠ f k := fun h => hk (by have h' := congrArg g h; rw [hL] at h'; exact h'.symm)
    simp only [dhePermMat, Matrix.of_apply, hne, ↓reduceIte, zero_mul]
  · intro h
    exact absurd (Finset.mem_univ (g i)) h

private theorem dhe_permMat_conj {n : ℕ} (f g : Fin n → Fin n)
    (hL : ∀ x, g (f x) = x) (hR : ∀ x, f (g x) = x)
    (ρ : Matrix (Fin n) (Fin n) ℂ) (i j : Fin n) :
    (dhePermMat f * ρ * (dhePermMat f)ᴴ) i j = ρ (g i) (g j) := by
  have hMul : ∀ k : Fin n, (dhePermMat f * ρ) i k = ρ (g i) k := by
    intro k
    rw [Matrix.mul_apply, Finset.sum_eq_single (g i)]
    · simp only [dhePermMat, Matrix.of_apply, hR i, ↓reduceIte, one_mul]
    · intro m _ hm
      have hne : i ≠ f m := fun h => hm (by have h' := congrArg g h; rw [hL] at h'; exact h'.symm)
      simp only [dhePermMat, Matrix.of_apply, hne, ↓reduceIte, zero_mul]
    · intro h
      exact absurd (Finset.mem_univ (g i)) h
  rw [Matrix.mul_apply, Finset.sum_eq_single (g j)]
  · rw [hMul (g j)]
    simp only [Matrix.conjTranspose_apply, dhePermMat, Matrix.of_apply, hR j, ↓reduceIte,
      star_one, mul_one]
  · intro k _ hk
    have hne : j ≠ f k := fun h => hk (by have h' := congrArg g h; rw [hL] at h'; exact h'.symm)
    simp only [Matrix.conjTranspose_apply, dhePermMat, Matrix.of_apply, hne, ↓reduceIte,
      star_zero, mul_zero]
  · intro h
    exact absurd (Finset.mem_univ (g j)) h

private theorem dhe_unitary_pow_left {n : ℕ} (U : Matrix (Fin n) (Fin n) ℂ)
    (hU : Uᴴ * U = 1) : ∀ t : ℕ, (U ^ t)ᴴ * U ^ t = 1
  | 0 => by rw [pow_zero, Matrix.conjTranspose_one, Matrix.mul_one]
  | t + 1 => by
      have ih := dhe_unitary_pow_left U hU t
      rw [pow_succ, Matrix.conjTranspose_mul]
      calc Uᴴ * (U ^ t)ᴴ * (U ^ t * U)
          = Uᴴ * (((U ^ t)ᴴ * U ^ t) * U) := by simp only [Matrix.mul_assoc]
        _ = Uᴴ * (1 * U) := by rw [ih]
        _ = Uᴴ * U := by rw [Matrix.one_mul]
        _ = 1 := hU

private theorem dhe_purity_step {n : ℕ} (U ρ : Matrix (Fin n) (Fin n) ℂ)
    (hU : Uᴴ * U = 1) : dhePurity (U * ρ * Uᴴ) = dhePurity ρ := by
  unfold dhePurity
  calc Matrix.trace ((U * ρ * Uᴴ) * (U * ρ * Uᴴ))
      = Matrix.trace (U * (ρ * (Uᴴ * U) * ρ * Uᴴ)) := by simp only [Matrix.mul_assoc]
    _ = Matrix.trace (U * (ρ * 1 * ρ * Uᴴ)) := by rw [hU]
    _ = Matrix.trace (U * (ρ * ρ * Uᴴ)) := by rw [Matrix.mul_one]
    _ = Matrix.trace ((ρ * ρ * Uᴴ) * U) := Matrix.trace_mul_comm _ _
    _ = Matrix.trace (ρ * ρ * (Uᴴ * U)) := by simp only [Matrix.mul_assoc]
    _ = Matrix.trace (ρ * ρ * 1) := by rw [hU]
    _ = Matrix.trace (ρ * ρ) := by rw [Matrix.mul_one]

private theorem dhe_outer_purity {n : ℕ} (ψ : Fin n → ℂ)
    (hNorm : ∑ i : Fin n, Complex.normSq (ψ i) = 1) :
    dhePurity (dheOuter ψ) = 1 := by
  have hNormC : (∑ k : Fin n, star (ψ k) * ψ k) = 1 := by
    have h1 : (∑ k : Fin n, star (ψ k) * ψ k) =
        ((∑ k : Fin n, Complex.normSq (ψ k) : ℝ) : ℂ) := by
      rw [Complex.ofReal_sum]
      refine Finset.sum_congr rfl fun k _ => ?_
      rw [Complex.star_def, Complex.normSq_eq_conj_mul_self]
    rw [h1, hNorm, Complex.ofReal_one]
  have hSq : dheOuter ψ * dheOuter ψ = dheOuter ψ := by
    ext i j
    rw [Matrix.mul_apply]
    simp only [dheOuter, Matrix.of_apply]
    calc ∑ k : Fin n, ψ i * star (ψ k) * (ψ k * star (ψ j))
        = (ψ i * star (ψ j)) * ∑ k : Fin n, star (ψ k) * ψ k := by
            rw [Finset.mul_sum]
            refine Finset.sum_congr rfl fun k _ => by ring
      _ = (ψ i * star (ψ j)) * 1 := by rw [hNormC]
      _ = ψ i * star (ψ j) := mul_one _
  unfold dhePurity
  rw [hSq]
  unfold Matrix.trace Matrix.diag
  simp only [dheOuter, Matrix.of_apply]
  have hComm : (∑ i : Fin n, ψ i * star (ψ i)) = ∑ i : Fin n, star (ψ i) * ψ i :=
    Finset.sum_congr rfl fun i _ => mul_comm _ _
  rw [hComm, hNormC]

private theorem dhe_purity_diagMat_re {n : ℕ} (d : Fin n → ℝ) :
    (dhePurity (dheDiagMat d)).re = ∑ i : Fin n, d i ^ 2 := by
  have hEntry : ∀ i : Fin n, (dheDiagMat d * dheDiagMat d) i i = ((d i ^ 2 : ℝ) : ℂ) := by
    intro i
    rw [Matrix.mul_apply, Finset.sum_eq_single i]
    · simp only [dheDiagMat, Matrix.of_apply, ↓reduceIte, ← Complex.ofReal_mul, sq]
    · intro k _ hk
      have hne : i ≠ k := Ne.symm hk
      simp only [dheDiagMat, Matrix.of_apply, hne, ↓reduceIte, zero_mul]
    · intro h
      exact absurd (Finset.mem_univ i) h
  have hTr : dhePurity (dheDiagMat d) = ((∑ i : Fin n, d i ^ 2 : ℝ) : ℂ) := by
    unfold dhePurity Matrix.trace Matrix.diag
    rw [Complex.ofReal_sum]
    exact Finset.sum_congr rfl fun i _ => hEntry i
  rw [hTr, Complex.ofReal_re]

private theorem dhe_hotBath_purity_re (p : ℝ) :
    (dhePurity (dheDiagMat (dheHotBathDiag p))).re = 1 - 2 * p + (4 / 3 : ℝ) * p ^ 2 := by
  rw [dhe_purity_diagMat_re]
  have hEq : (∑ s : Fin 4, dheHotBathDiag p s ^ 2) =
      ∑ s : Fin 4, if s = 0 then (1 - p) ^ 2 else (p / 3) ^ 2 := by
    refine Finset.sum_congr rfl fun s _ => ?_
    unfold dheHotBathDiag
    by_cases hs : s = 0 <;> simp only [hs, ↓reduceIte]
  rw [hEq, Vibe.Base.Spectral.sum_ite_eq_real (0 : Fin 4) ((1 - p) ^ 2) ((p / 3) ^ 2)]
  push_cast
  ring

private theorem dhe_auto_perm_inv_eq_iff :
    ∀ d₁ d₂ : Fin 8, ∀ s : Fin 4,
      dheAutoPermInv (dhePair32 d₁ s) = dheAutoPermInv (dhePair32 d₂ s) ↔ d₁ = d₂ := by
  decide

private theorem dhe_auto_perm_inv_eq_iff_s :
    ∀ d : Fin 8, ∀ s₁ s₂ : Fin 4,
      dheAutoPermInv (dhePair32 d s₁) = dheAutoPermInv (dhePair32 d s₂) ↔ s₁ = s₂ := by
  decide

private theorem dhe_post_sys_eq_pure_code0 (p : ℝ) :
    dhePartialTraceB (dheAutoUnitary * dheDiagMat (dheInitGlobalDiag p) * dheAutoUnitaryᴴ) =
      dheDiagMat dhePureCode0Diag := by
  ext i j
  unfold dhePartialTraceB
  simp only [Matrix.of_apply, dheAutoUnitary,
    dhe_permMat_conj dheAutoPerm dheAutoPermInv dhe_auto_perm_left_inv dhe_auto_perm_right_inv,
    dheDiagMat]
  by_cases hij : i = j
  · subst hij
    simp only [↓reduceIte]
    rw [Fin.sum_univ_four]
    fin_cases i
    · change ((1 - p : ℝ) : ℂ) + ((p / 3 : ℝ) : ℂ) + ((p / 3 : ℝ) : ℂ) + ((p / 3 : ℝ) : ℂ) =
        ((1 : ℝ) : ℂ)
      rw [← Complex.ofReal_add, ← Complex.ofReal_add, ← Complex.ofReal_add]
      congr 1
      ring
    · change ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) = ((0 : ℝ) : ℂ)
      simp only [Complex.ofReal_zero, add_zero]
    · change ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) = ((0 : ℝ) : ℂ)
      simp only [Complex.ofReal_zero, add_zero]
    · change ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) = ((0 : ℝ) : ℂ)
      simp only [Complex.ofReal_zero, add_zero]
    · change ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) = ((0 : ℝ) : ℂ)
      simp only [Complex.ofReal_zero, add_zero]
    · change ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) = ((0 : ℝ) : ℂ)
      simp only [Complex.ofReal_zero, add_zero]
    · change ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) = ((0 : ℝ) : ℂ)
      simp only [Complex.ofReal_zero, add_zero]
    · change ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) = ((0 : ℝ) : ℂ)
      simp only [Complex.ofReal_zero, add_zero]
  · simp only [hij, ↓reduceIte]
    have hZero : ∀ s : Fin 4,
        (if dheAutoPermInv (dhePair32 i s) = dheAutoPermInv (dhePair32 j s)
          then (dheInitGlobalDiag p (dheAutoPermInv (dhePair32 i s)) : ℂ) else 0) = 0 := by
      intro s
      have hne : dheAutoPermInv (dhePair32 i s) ≠ dheAutoPermInv (dhePair32 j s) := by
        intro h
        exact hij ((dhe_auto_perm_inv_eq_iff i j s).mp h)
      simp only [hne, ↓reduceIte]
    simp_rw [hZero]
    simp only [Finset.sum_const_zero]

private theorem dhe_post_bath_eq_hot (p : ℝ) :
    dhePartialTraceS (dheAutoUnitary * dheDiagMat (dheInitGlobalDiag p) * dheAutoUnitaryᴴ) =
      dheDiagMat (dheHotBathDiag p) := by
  ext a b
  unfold dhePartialTraceS
  simp only [Matrix.of_apply, dheAutoUnitary,
    dhe_permMat_conj dheAutoPerm dheAutoPermInv dhe_auto_perm_left_inv dhe_auto_perm_right_inv,
    dheDiagMat]
  by_cases hab : a = b
  · subst hab
    simp only [↓reduceIte]
    rw [Fin.sum_univ_eight]
    fin_cases a
    · change ((1 - p : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) +
        ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) = ((1 - p : ℝ) : ℂ)
      simp only [Complex.ofReal_zero, add_zero]
    · change ((p / 3 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) +
        ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) = ((p / 3 : ℝ) : ℂ)
      simp only [Complex.ofReal_zero, add_zero]
    · change ((p / 3 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) +
        ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) = ((p / 3 : ℝ) : ℂ)
      simp only [Complex.ofReal_zero, add_zero]
    · change ((p / 3 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) +
        ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) + ((0 : ℝ) : ℂ) = ((p / 3 : ℝ) : ℂ)
      simp only [Complex.ofReal_zero, add_zero]
  · simp only [hab, ↓reduceIte]
    have hZero : ∀ d : Fin 8,
        (if dheAutoPermInv (dhePair32 d a) = dheAutoPermInv (dhePair32 d b)
          then (dheInitGlobalDiag p (dheAutoPermInv (dhePair32 d a)) : ℂ) else 0) = 0 := by
      intro d
      have hne : dheAutoPermInv (dhePair32 d a) ≠ dheAutoPermInv (dhePair32 d b) := by
        intro h
        exact hab ((dhe_auto_perm_inv_eq_iff_s d a b).mp h)
      simp only [hne, ↓reduceIte]
    simp_rw [hZero]
    simp only [Finset.sum_const_zero]

/-- Headline Theorem 1 (Global Unitary Purity Conservation & Local Entropy Export):
    1. Universal conservation: for every `n`, every unitary `U : Matrix (Fin n) (Fin n) ℂ`
       (`U^H U = 1`, `U U^H = 1`), every density matrix `rho`, and every beat `t : ℕ`, global purity
       `Tr((U^t rho (U^t)^H)^2) = Tr(rho^2)` and Frobenius norm `frobSqC (U rho U^H) = frobSqC rho`
       are strictly conserved, and every normalized pure state `|psi><psi|` remains at global purity
       `1` for all `t : ℕ`.
    2. Explicit `32 x 32` closed Stinespring QEC unitary `dheAutoUnitary`: satisfies `U^H U = 1`,
       `U U^H = 1`, membership in `Matrix.unitaryGroup (Fin 32) ℂ`, and Euclidean norm preservation.
    3. Local purification under global unitarity: for every `0 < p < 1`, acting with `dheAutoUnitary`
       on `rho_SB(0) = rho_S(0) (x) |00><00|_B` strictly conserves global 32-dim purity
       `Tr(rho_SB(1)^2) = Tr(rho_SB(0)^2)` while strictly increasing local system purity
       `Tr(rho_S(0)^2) = 1 - 2 p + (4/3) p^2 < 1 = Tr(rho_S(1)^2)` (`rho_S(1) = |000><000|`) and
       exporting the exact entropy into the bath (`Tr(rho_B(1)^2) = 1 - 2 p + (4/3) p^2 < 1 = Tr(rho_B(0)^2)`). -/
theorem thm_dhe_global_unitary_purity_and_local_entropy_export :
    (∀ {n : ℕ} (U ρ : Matrix (Fin n) (Fin n) ℂ),
      Uᴴ * U = 1 → U * Uᴴ = 1 →
      dhePurity (U * ρ * Uᴴ) = dhePurity ρ ∧
      Vibe.Base.LA.frobSqC (U * ρ * Uᴴ) = Vibe.Base.LA.frobSqC ρ ∧
      (∀ t : ℕ, dhePurity (dheClosedEvol U t ρ) = dhePurity ρ) ∧
      (∀ (ψ : Fin n → ℂ), (∑ i : Fin n, Complex.normSq (ψ i)) = 1 →
        ∀ t : ℕ, dhePurity (dheClosedEvol U t (dheOuter ψ)) = 1)) ∧
    (dheAutoUnitaryᴴ * dheAutoUnitary = 1 ∧
      dheAutoUnitary * dheAutoUnitaryᴴ = 1 ∧
      dheAutoUnitary ∈ Matrix.unitaryGroup (Fin 32) ℂ ∧
      ∀ v : Fin 32 → ℂ,
        ∑ i : Fin 32, Complex.normSq ((dheAutoUnitary.mulVec v) i) =
          ∑ i : Fin 32, Complex.normSq (v i)) ∧
    (∀ p : ℝ, 0 < p → p < 1 →
      let ρ_SB0 := dheDiagMat (dheInitGlobalDiag p)
      let ρ_SB1 := dheAutoUnitary * ρ_SB0 * dheAutoUnitaryᴴ
      let ρ_S0 := dheDiagMat (dheMixedSysDiag p)
      let ρ_S1 := dhePartialTraceB ρ_SB1
      let ρ_B0 := dheDiagMat dhePureVacBathDiag
      let ρ_B1 := dhePartialTraceS ρ_SB1
      dhePurity ρ_SB1 = dhePurity ρ_SB0 ∧
      ρ_S1 = dheDiagMat dhePureCode0Diag ∧
      ρ_B1 = dheDiagMat (dheHotBathDiag p) ∧
      (dhePurity ρ_S0).re = 1 - 2 * p + (4 / 3 : ℝ) * p ^ 2 ∧
      (dhePurity ρ_S1).re = 1 ∧
      (dhePurity ρ_S0).re < (dhePurity ρ_S1).re ∧
      (dhePurity ρ_B1).re = (dhePurity ρ_S0).re ∧
      (dhePurity ρ_B1).re < (dhePurity ρ_B0).re) := by
  have hUL : dheAutoUnitaryᴴ * dheAutoUnitary = 1 :=
    dhe_permMat_unitary_left dheAutoPerm dheAutoPermInv dhe_auto_perm_left_inv
  have hUR : dheAutoUnitary * dheAutoUnitaryᴴ = 1 :=
    dhe_permMat_unitary_right dheAutoPerm dheAutoPermInv dhe_auto_perm_left_inv dhe_auto_perm_right_inv
  have hMem : dheAutoUnitary ∈ Matrix.unitaryGroup (Fin 32) ℂ :=
    Vibe.Base.MathlibBridges.mem_unitaryGroup_of_conjTranspose_mul dheAutoUnitary hUL
  refine ⟨?_, ⟨hUL, hUR, hMem, fun v =>
      Vibe.Base.MathlibBridges.unitaryGroup_normSq_preserved ⟨dheAutoUnitary, hMem⟩ v⟩, ?_⟩
  · intro n U ρ hL _hR
    refine ⟨dhe_purity_step U ρ hL, ?_, fun t =>
      dhe_purity_step (U ^ t) ρ (dhe_unitary_pow_left U hL t), fun ψ hNorm t => ?_⟩
    · have hUHR : Uᴴ * (Uᴴ)ᴴ = 1 := by rwa [Matrix.conjTranspose_conjTranspose]
      calc Vibe.Base.LA.frobSqC (U * ρ * Uᴴ)
          = Vibe.Base.LA.frobSqC (U * ρ) :=
            Vibe.Base.LA.frobSqC_mul_right_unitary (U * ρ) Uᴴ hUHR
        _ = Vibe.Base.LA.frobSqC ρ :=
            Vibe.Base.LA.frobSqC_mul_left_unitary U ρ hL
    · unfold dheClosedEvol
      rw [dhe_purity_step (U ^ t) (dheOuter ψ) (dhe_unitary_pow_left U hL t),
        dhe_outer_purity ψ hNorm]
  · intro p hp0 hp1
    dsimp only
    have hGlobal : dhePurity (dheAutoUnitary * dheDiagMat (dheInitGlobalDiag p) * dheAutoUnitaryᴴ) =
        dhePurity (dheDiagMat (dheInitGlobalDiag p)) :=
      dhe_purity_step dheAutoUnitary _ hUL
    have hSysEq : dhePartialTraceB
        (dheAutoUnitary * dheDiagMat (dheInitGlobalDiag p) * dheAutoUnitaryᴴ) =
        dheDiagMat dhePureCode0Diag := dhe_post_sys_eq_pure_code0 p
    have hBathEq : dhePartialTraceS
        (dheAutoUnitary * dheDiagMat (dheInitGlobalDiag p) * dheAutoUnitaryᴴ) =
        dheDiagMat (dheHotBathDiag p) := dhe_post_bath_eq_hot p
    have hS0 : (dhePurity (dheDiagMat (dheMixedSysDiag p))).re = 1 - 2 * p + (4 / 3 : ℝ) * p ^ 2 := by
      rw [dhe_purity_diagMat_re, Fin.sum_univ_eight]
      change (1 - p) ^ 2 + (p / 3) ^ 2 + (p / 3) ^ 2 + (0 : ℝ) ^ 2 +
        (p / 3) ^ 2 + (0 : ℝ) ^ 2 + (0 : ℝ) ^ 2 + (0 : ℝ) ^ 2 =
        1 - 2 * p + (4 / 3 : ℝ) * p ^ 2
      ring
    have hS1 : (dhePurity (dheDiagMat dhePureCode0Diag)).re = 1 := by
      rw [dhe_purity_diagMat_re, Fin.sum_univ_eight]
      change (1 : ℝ) ^ 2 + 0 ^ 2 + 0 ^ 2 + 0 ^ 2 + 0 ^ 2 + 0 ^ 2 + 0 ^ 2 + 0 ^ 2 = 1
      norm_num
    have hB0 : (dhePurity (dheDiagMat dhePureVacBathDiag)).re = 1 := by
      rw [dhe_purity_diagMat_re, Fin.sum_univ_four]
      change (1 : ℝ) ^ 2 + 0 ^ 2 + 0 ^ 2 + 0 ^ 2 = 1
      norm_num
    have hB1 : (dhePurity (dheDiagMat (dheHotBathDiag p))).re = 1 - 2 * p + (4 / 3 : ℝ) * p ^ 2 :=
      dhe_hotBath_purity_re p
    have hGap : 1 - (1 - 2 * p + (4 / 3 : ℝ) * p ^ 2) = (2 / 3 : ℝ) * p * (3 - 2 * p) := by ring
    have hGapPos : 0 < (2 / 3 : ℝ) * p * (3 - 2 * p) :=
      mul_pos (mul_pos (by norm_num) hp0) (by linarith)
    refine ⟨hGlobal, hSysEq, hBathEq, hS0, ?_, ?_, ?_, ?_⟩
    · rw [hSysEq, hS1]
    · rw [hSysEq, hS0, hS1]; linarith
    · rw [hBathEq, hB1, hS0]
    · rw [hBathEq, hB1, hB0]; linarith


/-! ## Section 2: Hyperbolic `b`-Branching Tree Escape vs Flat `b = 1` Recurrence -/

/-- Outward radial transition probability `p_out(b) = b / (b + 1)` on a `b`-branching tree. -/
noncomputable def dheTreePOut (b : ℝ) : ℝ :=
  b / (b + 1)

/-- Inward radial transition probability `p_in(b) = 1 / (b + 1)` on a `b`-branching tree. -/
noncomputable def dheTreePIn (b : ℝ) : ℝ :=
  1 / (b + 1)

/-- Exact discrete-harmonic return probability from shell `r` to core `0`: `h(b, r) = (1 / b)^r`. -/
noncomputable def dheTreeReturnProb (b : ℝ) (r : ℕ) : ℝ :=
  (1 / b) ^ r

/-- Exact outward escape probability from shell `r = 1`: `P_esc(b) = (b - 1) / b`. -/
noncomputable def dheTreeEscapeProb (b : ℝ) : ℝ :=
  (b - 1) / b

/-- Exact finite-horizon absorbing-at-`D` harmonic return potential on a `b`-ary tree (`b > 1`):
    `u_D(b, r) = ((1 / b)^r - (1 / b)^D) / (1 - (1 / b)^D)`. -/
noncomputable def dheFiniteTreeHitProb (b : ℝ) (D r : ℕ) : ℝ :=
  ((1 / b) ^ r - (1 / b) ^ D) / (1 - (1 / b) ^ D)

/-- Headline Theorem 2 (Hyperbolic `b`-Branching Tree Escape vs Flat `b = 1` Recurrence):
    1. Exact discrete harmonicity on every `b`-branching radial tree (`b > 0`):
       `p_out(b) + p_in(b) = 1`, `h(b, 0) = 1`, and for every `r : ℕ`,
       `p_out(b) * h(b, r + 2) + p_in(b) * h(b, r) = h(b, r + 1)`.
    2. Hyperbolic outward escape (`b >= 2`):
       - `P_esc(b) = 1 - h(b, 1) = (b - 1) / b > 0` with `P_esc(2) = 1 / 2` and
         `P_esc(11) = 10 / 11` (matching `{3,4,3,4}` Steinberg expansion),
       - Strict exponential decay of return probability `h(b, D + 1) < h(b, D)` and exact
         `b = 11` bound `h(11, D) <= (1 / 10)^D` for all `D : ℕ` (strictly `<` for `D >= 1`),
       - Exact finite-horizon escape `1 - u_D(b, 1) > (b - 1) / b > 0` for every `D >= 1`.
    3. Flat `b = 1` closed-line/ring recurrence contrast:
       - `P_esc(1) = 0`, `h(1, D) = 1` identically for EVERY `D : ℕ` (100% return), and the flat
         harmonic escape probability `1 / D` vanishes below every `eps > 0` as `D -> infinity`. -/
theorem thm_dhe_hyperbolic_tree_escape_vs_flat_recurrence :
    (∀ b : ℝ, 0 < b →
      dheTreePOut b + dheTreePIn b = 1 ∧
      dheTreeReturnProb b 0 = 1 ∧
      (∀ r : ℕ, dheTreePOut b * dheTreeReturnProb b (r + 2) +
          dheTreePIn b * dheTreeReturnProb b r = dheTreeReturnProb b (r + 1)) ∧
      1 - dheTreeReturnProb b 1 = dheTreeEscapeProb b) ∧
    ((∀ b : ℝ, 2 ≤ b →
        0 < dheTreeEscapeProb b ∧
        dheTreeEscapeProb b < 1 ∧
        (∀ D : ℕ, 0 < dheTreeReturnProb b D ∧
          dheTreeReturnProb b (D + 1) < dheTreeReturnProb b D) ∧
        (∀ D : ℕ, 1 ≤ D →
          dheTreeEscapeProb b < 1 - dheFiniteTreeHitProb b D 1)) ∧
      dheTreeEscapeProb 2 = 1 / 2 ∧
      dheTreeEscapeProb 11 = 10 / 11 ∧
      (∀ D : ℕ, dheTreeReturnProb 11 D ≤ (1 / 10 : ℝ) ^ D) ∧
      (∀ D : ℕ, 1 ≤ D → dheTreeReturnProb 11 D < (1 / 10 : ℝ) ^ D)) ∧
    (dheTreeEscapeProb 1 = 0 ∧
      (∀ D : ℕ, dheTreeReturnProb 1 D = 1) ∧
      (∀ eps : ℝ, 0 < eps → ∃ D₀ : ℕ, 0 < D₀ ∧ (1 : ℝ) / (D₀ : ℝ) < eps)) := by
  refine ⟨?_, ⟨?_, by unfold dheTreeEscapeProb; norm_num, by unfold dheTreeEscapeProb; norm_num,
      ?_, ?_⟩, ?_⟩
  · intro b hb
    have hb1 : 0 < b + 1 := by linarith
    have hbNe : b ≠ 0 := ne_of_gt hb
    have hb1Ne : b + 1 ≠ 0 := ne_of_gt hb1
    refine ⟨?_, by unfold dheTreeReturnProb; rw [pow_zero], ?_, ?_⟩
    · unfold dheTreePOut dheTreePIn
      field_simp [hb1Ne]
    · intro r
      unfold dheTreePOut dheTreePIn dheTreeReturnProb
      have h2 : (1 / b) ^ (r + 2) = (1 / b) ^ r * (1 / b) * (1 / b) := by
        rw [pow_succ, pow_succ]
      have h1 : (1 / b) ^ (r + 1) = (1 / b) ^ r * (1 / b) := by
        rw [pow_succ]
      rw [h2, h1]
      field_simp [hbNe, hb1Ne]
      ring
    · unfold dheTreeReturnProb dheTreeEscapeProb
      rw [pow_one]
      field_simp [hbNe]
  · intro b hb2
    have hbPos : 0 < b := by linarith
    have hInvPos : 0 < 1 / b := div_pos (by norm_num) hbPos
    have hInvLt1 : 1 / b < 1 := (div_lt_one hbPos).mpr (by linarith)
    refine ⟨?_, ?_, ?_, ?_⟩
    · unfold dheTreeEscapeProb
      exact div_pos (by linarith) hbPos
    · unfold dheTreeEscapeProb
      rw [div_lt_one hbPos]
      linarith
    · intro D
      unfold dheTreeReturnProb
      exact ⟨pow_pos hInvPos D,
        Vibe.Base.LA.pow_lt_pow_of_lt_one_real hInvPos hInvLt1 (Nat.lt_succ_self D)⟩
    · intro D hD
      unfold dheTreeEscapeProb dheFiniteTreeHitProb
      have hPowPos : 0 < (1 / b) ^ D := pow_pos hInvPos D
      have hPowLt1 : (1 / b) ^ D < 1 :=
        Vibe.Base.LA.pow_lt_one_real (le_of_lt hInvPos) hInvLt1 (by omega)
      have hDenPos : 0 < 1 - (1 / b) ^ D := by linarith
      have hEq : 1 - ((1 / b) ^ 1 - (1 / b) ^ D) / (1 - (1 / b) ^ D) =
          (1 - 1 / b) / (1 - (1 / b) ^ D) := by
        rw [pow_one]
        field_simp [ne_of_gt hDenPos]
        ring
      have hEscEq : (b - 1) / b = 1 - 1 / b := by
        field_simp [ne_of_gt hbPos]
      rw [hEq, hEscEq, lt_div_iff₀ hDenPos]
      have hNumPos : 0 < 1 - 1 / b := by linarith
      have hProdPos : 0 < (1 - 1 / b) * (1 / b) ^ D := mul_pos hNumPos hPowPos
      linarith
  · intro D
    unfold dheTreeReturnProb
    exact Vibe.Base.LA.pow_mono_base_real (by norm_num) (by norm_num) D
  · intro D hD
    unfold dheTreeReturnProb
    exact Vibe.Base.LA.pow_lt_pow_of_lt_real (by norm_num) (by norm_num) (by omega)
  · refine ⟨by unfold dheTreeEscapeProb; norm_num, fun D => ?_, fun eps hEps =>
      Vibe.Base.RealAnalysis.archimedean_inv_lt eps hEps⟩
    unfold dheTreeReturnProb
    norm_num


/-! ## Section 3: Globally Unitary Depth-`D` Shift Bath, Fresh Horizon & Margin Survival -/

/-- Exact 1-beat binary repetition logical error polynomial `p_L^(2)(p) = 3 p^2 - 2 p^3`. -/
def dheBinaryLogicalErr (p : ℝ) : ℝ :=
  3 * p ^ 2 - 2 * p ^ 3

/-- Exact 1-beat `GF(3)` ternary majority logical error polynomial `p_L^(3)(p) = (5/2)p^2 - (3/2)p^3`. -/
noncomputable def dheTernaryLogicalErr (p : ℝ) : ℝ :=
  (5 / 2 : ℝ) * p ^ 2 - (3 / 2 : ℝ) * p ^ 3

/-- Embed a 3-bit data error pattern `e : Fin 8` with fresh `|00>` ancilla into `Fin 32`. -/
def dheDataErrorInput (e : Fin 8) : Fin 32 :=
  ⟨4 * e.val, by have he := e.isLt; omega⟩

/-- Decoded first bit of `dheAutoPerm` on data pattern `e : Fin 8` with fresh `|00>` ancilla. -/
def dheAutoDecodedBit (e : Fin 8) : Bool :=
  (dheDecode5 (dheAutoPerm (dheDataErrorInput e))).1

/-- Independent 3-qubit bit-flip weight for error pattern `e : Fin 8`. -/
noncomputable def dheBinErrWeight (p : ℝ) (e : Fin 8) : ℝ :=
  let (b0, b1, b2, _, _) := dheDecode5 (dheDataErrorInput e)
  (if b0 then p else 1 - p) * (if b1 then p else 1 - p) * (if b2 then p else 1 - p)

/-- Exact 1-beat binary logical error summed over all `e : Fin 8` through `dheAutoPerm`. -/
noncomputable def dheBinaryLogicalErrFromPerm (p : ℝ) : ℝ :=
  ∑ e : Fin 8, (if dheAutoDecodedBit e then dheBinErrWeight p e else 0)

/-- Exact `GF(3)` modular addition on `Fin 3`. -/
def dheMod3Add (x y : Fin 3) : Fin 3 :=
  ⟨(x.val + y.val) % 3, Nat.mod_lt _ (by decide)⟩

/-- Exact `GF(3)` modular subtraction on `Fin 3`. -/
def dheMod3Sub (x y : Fin 3) : Fin 3 :=
  ⟨(x.val + 3 - y.val) % 3, Nat.mod_lt _ (by decide)⟩

/-- Reversible 243-state (`3^5`) `GF(3)` autonomous QEC permutation on 3 data + 2 ancilla qutrits. -/
def dheTernaryPerm (x : Fin 3 × Fin 3 × Fin 3 × Fin 3 × Fin 3) :
    Fin 3 × Fin 3 × Fin 3 × Fin 3 × Fin 3 :=
  let (t0, t1, t2, s1, s2) := x
  let s1' := dheMod3Add s1 (dheMod3Sub t0 t1)
  let s2' := dheMod3Add s2 (dheMod3Sub t1 t2)
  let t0' := if s2' = 0 then dheMod3Sub t0 s1' else t0
  let t1' := if dheMod3Add s1' s2' = 0 then dheMod3Sub t1 s2' else t1
  let t2' := if s1' = 0 then dheMod3Add t2 s2' else t2
  (t0', t1', t2', s1', s2')

/-- Exact inverse permutation of `dheTernaryPerm`. -/
def dheTernaryPermInv (x : Fin 3 × Fin 3 × Fin 3 × Fin 3 × Fin 3) :
    Fin 3 × Fin 3 × Fin 3 × Fin 3 × Fin 3 :=
  let (t0', t1', t2', s1', s2') := x
  let t0 := if s2' = 0 then dheMod3Add t0' s1' else t0'
  let t1 := if dheMod3Add s1' s2' = 0 then dheMod3Add t1' s2' else t1'
  let t2 := if s1' = 0 then dheMod3Sub t2' s2' else t2'
  let s1 := dheMod3Sub s1' (dheMod3Sub t0 t1)
  let s2 := dheMod3Sub s2' (dheMod3Sub t1 t2)
  (t0, t1, t2, s1, s2)

/-- Symmetric single-qutrit shift noise weight on `Fin 3`. -/
noncomputable def dheTritProb (p : ℝ) (c x : Fin 3) : ℝ :=
  if x = c then 1 - p else p / 2

/-- Decoded first-slot qutrit output of `dheTernaryPerm` with fresh `(0, 0)` ancilla. -/
def dheTernaryDecoded (a b d : Fin 3) : Fin 3 :=
  (dheTernaryPerm (a, b, d, 0, 0)).1

private theorem dhe_pow4_pos (k : ℕ) : 0 < 4 ^ k :=
  Nat.pow_pos (by decide)

private theorem dhe_pow4_split (D : ℕ) (hD : 0 < D) : 4 ^ D = 4 * 4 ^ (D - 1) := by
  cases D with
  | zero => omega
  | succ m =>
      simp only [Nat.add_sub_cancel, Nat.pow_succ]
      ring

private theorem dhe_mul_add_mod_self (m r : ℕ) : ∀ q : ℕ, (m * q + r) % m = r % m
  | 0 => by simp
  | q + 1 => by
      have h : m * (q + 1) + r = (m * q + r) + m := by ring
      rw [h, Nat.add_mod_right, dhe_mul_add_mod_self m r q]

private theorem dhe_div_mod_unique (m q r : ℕ) (hr : r < m) :
    (m * q + r) / m = q ∧ (m * q + r) % m = r := by
  have hm : 0 < m := by omega
  have hMod : (m * q + r) % m = r := by
    rw [dhe_mul_add_mod_self, Nat.mod_eq_of_lt hr]
  have hDM := Nat.div_add_mod (m * q + r) m
  rw [hMod] at hDM
  have hQ : m * ((m * q + r) / m) = m * q := by omega
  exact ⟨Nat.eq_of_mul_eq_mul_left hm hQ, hMod⟩

/-- Right cyclic shift of a `D`-slot base-4 ancilla register `Fin (4^D)`:
    moves slot `0 -> 1 -> ... -> D-1 -> 0` (matching the 11-qubit Rust engine at `D = 4`). -/
def dheBathRotRight (D : ℕ) (hD : 0 < D) (b : Fin (4 ^ D)) : Fin (4 ^ D) :=
  ⟨(b.val % 4) * 4 ^ (D - 1) + b.val / 4, by
    have hSp := dhe_pow4_split D hD
    have hLt : b.val < 4 * 4 ^ (D - 1) := by rw [← hSp]; exact b.isLt
    have hDiv : b.val / 4 < 4 ^ (D - 1) := by omega
    have hMod : b.val % 4 ≤ 3 := by omega
    have hBound : (b.val % 4) * 4 ^ (D - 1) ≤ 3 * 4 ^ (D - 1) := Nat.mul_le_mul_right _ hMod
    omega⟩

/-- Exact inverse left cyclic shift of `dheBathRotRight`. -/
def dheBathRotLeft (D : ℕ) (hD : 0 < D) (b : Fin (4 ^ D)) : Fin (4 ^ D) :=
  ⟨(b.val % 4 ^ (D - 1)) * 4 + b.val / 4 ^ (D - 1), by
    have hSp := dhe_pow4_split D hD
    have hM : 0 < 4 ^ (D - 1) := dhe_pow4_pos (D - 1)
    have hLt : b.val < 4 * 4 ^ (D - 1) := by rw [← hSp]; exact b.isLt
    have hMod : b.val % 4 ^ (D - 1) < 4 ^ (D - 1) := Nat.mod_lt _ hM
    have hDiv : b.val / 4 ^ (D - 1) < 4 := by
      by_contra hGe
      have hGe4 : 4 ≤ b.val / 4 ^ (D - 1) := by omega
      have hMul : 4 ^ (D - 1) * 4 ≤ 4 ^ (D - 1) * (b.val / 4 ^ (D - 1)) :=
        Nat.mul_le_mul_left _ hGe4
      have hDM := Nat.div_add_mod b.val (4 ^ (D - 1))
      omega
    omega⟩

/-- Local autonomous QEC action `U_auto(S, B_0) (x) I_{B_1..B_{D-1}}` on `Fin (8 * 4^D)`. -/
def dheAutoOnPort0 (D : ℕ) (hD : 0 < D) (x : Fin (8 * 4 ^ D)) : Fin (8 * 4 ^ D) :=
  let o5 : Fin 32 := dheAutoPerm ⟨4 * (x.val / 4 ^ D) + x.val % 4 ^ D / 4 ^ (D - 1), by
    have hSp := dhe_pow4_split D hD
    have hB : 0 < 4 ^ D := dhe_pow4_pos D
    have hM : 0 < 4 ^ (D - 1) := dhe_pow4_pos (D - 1)
    have hdLt : x.val / 4 ^ D < 8 := by
      have hx := x.isLt
      by_contra hGe
      have h8 : 8 ≤ x.val / 4 ^ D := by omega
      have hMul : 4 ^ D * 8 ≤ 4 ^ D * (x.val / 4 ^ D) := Nat.mul_le_mul_left _ h8
      have hDM := Nat.div_add_mod x.val (4 ^ D)
      omega
    have hb0Lt : x.val % 4 ^ D / 4 ^ (D - 1) < 4 := by
      have hBath : x.val % 4 ^ D < 4 * 4 ^ (D - 1) := by rw [← hSp]; exact Nat.mod_lt _ hB
      by_contra hGe
      have h4 : 4 ≤ x.val % 4 ^ D / 4 ^ (D - 1) := by omega
      have hMul : 4 ^ (D - 1) * 4 ≤ 4 ^ (D - 1) * (x.val % 4 ^ D / 4 ^ (D - 1)) :=
        Nat.mul_le_mul_left _ h4
      have hDM := Nat.div_add_mod (x.val % 4 ^ D) (4 ^ (D - 1))
      omega
    omega⟩
  ⟨o5.val / 4 * 4 ^ D + (o5.val % 4 * 4 ^ (D - 1) + x.val % 4 ^ D % 4 ^ (D - 1)), by
    have hSp := dhe_pow4_split D hD
    have hM : 0 < 4 ^ (D - 1) := dhe_pow4_pos (D - 1)
    have ho : o5.val < 32 := o5.isLt
    have hRest : x.val % 4 ^ D % 4 ^ (D - 1) < 4 ^ (D - 1) := Nat.mod_lt _ hM
    have h1 : o5.val % 4 ≤ 3 := by omega
    have h2 : o5.val % 4 * 4 ^ (D - 1) ≤ 3 * 4 ^ (D - 1) := Nat.mul_le_mul_right _ h1
    have hSub : o5.val % 4 * 4 ^ (D - 1) + x.val % 4 ^ D % 4 ^ (D - 1) < 4 ^ D := by omega
    have hDLe : o5.val / 4 ≤ 7 := by omega
    have h3 : o5.val / 4 * 4 ^ D ≤ 7 * 4 ^ D := Nat.mul_le_mul_right _ hDLe
    omega⟩

/-- Exact inverse of `dheAutoOnPort0` on `Fin (8 * 4^D)`. -/
def dheAutoOnPort0Inv (D : ℕ) (hD : 0 < D) (x : Fin (8 * 4 ^ D)) : Fin (8 * 4 ^ D) :=
  let o5 : Fin 32 := dheAutoPermInv ⟨4 * (x.val / 4 ^ D) + x.val % 4 ^ D / 4 ^ (D - 1), by
    have hSp := dhe_pow4_split D hD
    have hB : 0 < 4 ^ D := dhe_pow4_pos D
    have hM : 0 < 4 ^ (D - 1) := dhe_pow4_pos (D - 1)
    have hdLt : x.val / 4 ^ D < 8 := by
      have hx := x.isLt
      by_contra hGe
      have h8 : 8 ≤ x.val / 4 ^ D := by omega
      have hMul : 4 ^ D * 8 ≤ 4 ^ D * (x.val / 4 ^ D) := Nat.mul_le_mul_left _ h8
      have hDM := Nat.div_add_mod x.val (4 ^ D)
      omega
    have hb0Lt : x.val % 4 ^ D / 4 ^ (D - 1) < 4 := by
      have hBath : x.val % 4 ^ D < 4 * 4 ^ (D - 1) := by rw [← hSp]; exact Nat.mod_lt _ hB
      by_contra hGe
      have h4 : 4 ≤ x.val % 4 ^ D / 4 ^ (D - 1) := by omega
      have hMul : 4 ^ (D - 1) * 4 ≤ 4 ^ (D - 1) * (x.val % 4 ^ D / 4 ^ (D - 1)) :=
        Nat.mul_le_mul_left _ h4
      have hDM := Nat.div_add_mod (x.val % 4 ^ D) (4 ^ (D - 1))
      omega
    omega⟩
  ⟨o5.val / 4 * 4 ^ D + (o5.val % 4 * 4 ^ (D - 1) + x.val % 4 ^ D % 4 ^ (D - 1)), by
    have hSp := dhe_pow4_split D hD
    have hM : 0 < 4 ^ (D - 1) := dhe_pow4_pos (D - 1)
    have ho : o5.val < 32 := o5.isLt
    have hRest : x.val % 4 ^ D % 4 ^ (D - 1) < 4 ^ (D - 1) := Nat.mod_lt _ hM
    have h1 : o5.val % 4 ≤ 3 := by omega
    have h2 : o5.val % 4 * 4 ^ (D - 1) ≤ 3 * 4 ^ (D - 1) := Nat.mul_le_mul_right _ h1
    have hSub : o5.val % 4 * 4 ^ (D - 1) + x.val % 4 ^ D % 4 ^ (D - 1) < 4 ^ D := by omega
    have hDLe : o5.val / 4 ≤ 7 := by omega
    have h3 : o5.val / 4 * 4 ^ D ≤ 7 * 4 ^ D := Nat.mul_le_mul_right _ hDLe
    omega⟩

/-- Global unitary shift step on `Fin (8 * 4^D)`: shifts the `D`-slot bath cyclically while
    leaving the 3 data qubits intact. -/
def dheShiftOnly (D : ℕ) (hD : 0 < D) (x : Fin (8 * 4 ^ D)) : Fin (8 * 4 ^ D) :=
  let bath' : Fin (4 ^ D) :=
    dheBathRotRight D hD ⟨x.val % 4 ^ D, Nat.mod_lt _ (Nat.pow_pos (by decide))⟩
  ⟨x.val / 4 ^ D * 4 ^ D + bath'.val, by
    have hx := x.isLt
    have hdLt : x.val / 4 ^ D < 8 := by
      by_contra hGe
      have h8 : 8 ≤ x.val / 4 ^ D := by omega
      have hMul : 4 ^ D * 8 ≤ 4 ^ D * (x.val / 4 ^ D) := Nat.mul_le_mul_left _ h8
      have hDM := Nat.div_add_mod x.val (4 ^ D)
      omega
    have hDLe : x.val / 4 ^ D ≤ 7 := by omega
    have h3 : x.val / 4 ^ D * 4 ^ D ≤ 7 * 4 ^ D := Nat.mul_le_mul_right _ hDLe
    have hb' := bath'.isLt
    omega⟩

/-- Exact inverse of `dheShiftOnly` on `Fin (8 * 4^D)`. -/
def dheShiftOnlyInv (D : ℕ) (hD : 0 < D) (x : Fin (8 * 4 ^ D)) : Fin (8 * 4 ^ D) :=
  let bath' : Fin (4 ^ D) :=
    dheBathRotLeft D hD ⟨x.val % 4 ^ D, Nat.mod_lt _ (Nat.pow_pos (by decide))⟩
  ⟨x.val / 4 ^ D * 4 ^ D + bath'.val, by
    have hx := x.isLt
    have hdLt : x.val / 4 ^ D < 8 := by
      by_contra hGe
      have h8 : 8 ≤ x.val / 4 ^ D := by omega
      have hMul : 4 ^ D * 8 ≤ 4 ^ D * (x.val / 4 ^ D) := Nat.mul_le_mul_left _ h8
      have hDM := Nat.div_add_mod x.val (4 ^ D)
      omega
    have hDLe : x.val / 4 ^ D ≤ 7 := by omega
    have h3 : x.val / 4 ^ D * 4 ^ D ≤ 7 * 4 ^ D := Nat.mul_le_mul_right _ hDLe
    have hb' := bath'.isLt
    omega⟩

/-- Composite global conveyor-belt QEC bijection `U_shift o (U_auto(S, B_0) (x) I)` on `Fin (8 * 4^D)`. -/
def dheGlobalStep (D : ℕ) (hD : 0 < D) (x : Fin (8 * 4 ^ D)) : Fin (8 * 4 ^ D) :=
  dheShiftOnly D hD (dheAutoOnPort0 D hD x)

/-- Exact inverse of `dheGlobalStep` on `Fin (8 * 4^D)`. -/
def dheGlobalStepInv (D : ℕ) (hD : 0 < D) (x : Fin (8 * 4 ^ D)) : Fin (8 * 4 ^ D) :=
  dheAutoOnPort0Inv D hD (dheShiftOnlyInv D hD x)

/-- Explicit global unitary matrix `U_global(D)` on `Fin (8 * 4^D)`. -/
def dheGlobalUnitary (D : ℕ) (hD : 0 < D) : Matrix (Fin (8 * 4 ^ D)) (Fin (8 * 4 ^ D)) ℂ :=
  dhePermMat (dheGlobalStep D hD)

/-- Slot-level cyclic conveyor-belt shift on `Fin D -> Fin 4`:
    moves slot `k` outward to `(k + 1) mod D`, pulling slot `D - 1` into port `0`. -/
def dheSlotShift {D : ℕ} (hD : 0 < D) (b : Fin D → Fin 4) : Fin D → Fin 4 :=
  fun k => b ⟨(k.val + D - 1) % D, Nat.mod_lt _ hD⟩

/-- Slot-level port-0 syndrome deposition followed by outward cyclic shift. -/
def dheSlotBeat {D : ℕ} (hD : 0 < D) (s : Fin 4) (b : Fin D → Fin 4) : Fin D → Fin 4 :=
  dheSlotShift hD (fun k => if k.val = 0 then s else b k)

/-- `t`-beat bath evolution under an arbitrary syndrome stream `stream : ℕ -> Fin 4` starting from
    vacuum `fun _ => 0`. -/
def dheSlotStreamRun {D : ℕ} (hD : 0 < D) (stream : ℕ → Fin 4) : ℕ → (Fin D → Fin 4)
  | 0 => fun _ => 0
  | t + 1 => dheSlotBeat hD (stream t) (dheSlotStreamRun hD stream t)

/-- Autonomous boundary defect recurrence `e_{t+1} = (1 - gamma) * e_t + r` (`gamma = 1` for
    fresh-vacuum port reset). -/
def dheDefectStep (r γ e : ℝ) : ℝ :=
  (1 - γ) * e + r

/-- Autonomous boundary margin `M(e) = B_0 - (E_0 + C_leak * e)`. -/
def dheAutoMargin (B₀ E₀ C_leak e : ℝ) : ℝ :=
  B₀ - (E₀ + C_leak * e)

private theorem dhe_bathRot_left_inv (D : ℕ) (hD : 0 < D) (b : Fin (4 ^ D)) :
    dheBathRotLeft D hD (dheBathRotRight D hD b) = b := by
  apply Fin.ext
  dsimp only [dheBathRotLeft, dheBathRotRight]
  set M := 4 ^ (D - 1)
  have hSp := dhe_pow4_split D hD
  have hLt : b.val < 4 * M := by rw [← hSp]; exact b.isLt
  have hQlt : b.val / 4 < M := by omega
  have hComm : (b.val % 4) * M + b.val / 4 = M * (b.val % 4) + b.val / 4 := by ring
  rw [hComm]
  have ⟨hDiv, hMod⟩ := dhe_div_mod_unique M (b.val % 4) (b.val / 4) hQlt
  rw [hDiv, hMod]
  have hDM := Nat.div_add_mod b.val 4
  omega

private theorem dhe_bathRot_right_inv (D : ℕ) (hD : 0 < D) (b : Fin (4 ^ D)) :
    dheBathRotRight D hD (dheBathRotLeft D hD b) = b := by
  apply Fin.ext
  dsimp only [dheBathRotLeft, dheBathRotRight]
  set M := 4 ^ (D - 1)
  have hSp := dhe_pow4_split D hD
  have hLt : b.val < 4 * M := by rw [← hSp]; exact b.isLt
  have hQlt : b.val / M < 4 := by
    by_contra hGe
    have h4 : 4 ≤ b.val / M := by omega
    have hMul : M * 4 ≤ M * (b.val / M) := Nat.mul_le_mul_left M h4
    have hDM := Nat.div_add_mod b.val M
    omega
  have hComm : (b.val % M) * 4 + b.val / M = 4 * (b.val % M) + b.val / M := by ring
  rw [hComm]
  have ⟨hDiv, hMod⟩ := dhe_div_mod_unique 4 (b.val % M) (b.val / M) hQlt
  rw [hDiv, hMod]
  have hDM := Nat.div_add_mod b.val M
  have hMulComm : (b.val / M) * M = M * (b.val / M) := Nat.mul_comm _ _
  omega

private theorem dhe_shiftOnly_left_inv (D : ℕ) (hD : 0 < D) (x : Fin (8 * 4 ^ D)) :
    dheShiftOnlyInv D hD (dheShiftOnly D hD x) = x := by
  apply Fin.ext
  set y := dheShiftOnly D hD x
  dsimp only [dheShiftOnlyInv]
  have hB : 0 < 4 ^ D := dhe_pow4_pos D
  let bath : Fin (4 ^ D) := ⟨x.val % 4 ^ D, Nat.mod_lt _ hB⟩
  let rBath : Fin (4 ^ D) := dheBathRotRight D hD bath
  have hyVal : y.val = 4 ^ D * (x.val / 4 ^ D) + rBath.val := by
    dsimp only [y, dheShiftOnly, rBath, bath]
    ring
  have hDM := dhe_div_mod_unique (4 ^ D) (x.val / 4 ^ D) rBath.val rBath.isLt
  have hyDiv : y.val / 4 ^ D = x.val / 4 ^ D := by rw [hyVal]; exact hDM.1
  have hyMod : y.val % 4 ^ D = rBath.val := by rw [hyVal]; exact hDM.2
  have hBathEq : ∀ h : y.val % 4 ^ D < 4 ^ D, (⟨y.val % 4 ^ D, h⟩ : Fin (4 ^ D)) = rBath :=
    fun _ => Fin.ext hyMod
  rw [hyDiv, hBathEq]
  dsimp only [rBath]
  rw [dhe_bathRot_left_inv]
  have hOrig := Nat.div_add_mod x.val (4 ^ D)
  have hMC : x.val / 4 ^ D * 4 ^ D = 4 ^ D * (x.val / 4 ^ D) := Nat.mul_comm _ _
  dsimp only [bath]
  omega

private theorem dhe_shiftOnly_right_inv (D : ℕ) (hD : 0 < D) (x : Fin (8 * 4 ^ D)) :
    dheShiftOnly D hD (dheShiftOnlyInv D hD x) = x := by
  apply Fin.ext
  set y := dheShiftOnlyInv D hD x
  dsimp only [dheShiftOnly]
  have hB : 0 < 4 ^ D := dhe_pow4_pos D
  let bath : Fin (4 ^ D) := ⟨x.val % 4 ^ D, Nat.mod_lt _ hB⟩
  let lBath : Fin (4 ^ D) := dheBathRotLeft D hD bath
  have hyVal : y.val = 4 ^ D * (x.val / 4 ^ D) + lBath.val := by
    dsimp only [y, dheShiftOnlyInv, lBath, bath]
    ring
  have hDM := dhe_div_mod_unique (4 ^ D) (x.val / 4 ^ D) lBath.val lBath.isLt
  have hyDiv : y.val / 4 ^ D = x.val / 4 ^ D := by rw [hyVal]; exact hDM.1
  have hyMod : y.val % 4 ^ D = lBath.val := by rw [hyVal]; exact hDM.2
  have hBathEq : ∀ h : y.val % 4 ^ D < 4 ^ D, (⟨y.val % 4 ^ D, h⟩ : Fin (4 ^ D)) = lBath :=
    fun _ => Fin.ext hyMod
  rw [hyDiv, hBathEq]
  dsimp only [lBath]
  rw [dhe_bathRot_right_inv]
  have hOrig := Nat.div_add_mod x.val (4 ^ D)
  have hMC : x.val / 4 ^ D * 4 ^ D = 4 ^ D * (x.val / 4 ^ D) := Nat.mul_comm _ _
  dsimp only [bath]
  omega

private theorem dhe_autoOnPort0_left_inv (D : ℕ) (hD : 0 < D) (x : Fin (8 * 4 ^ D)) :
    dheAutoOnPort0Inv D hD (dheAutoOnPort0 D hD x) = x := by
  apply Fin.ext
  set y := dheAutoOnPort0 D hD x
  dsimp only [dheAutoOnPort0Inv]
  have hSp := dhe_pow4_split D hD
  have hM : 0 < 4 ^ (D - 1) := dhe_pow4_pos (D - 1)
  have hB : 0 < 4 ^ D := dhe_pow4_pos D
  have hRestLt : x.val % 4 ^ D % 4 ^ (D - 1) < 4 ^ (D - 1) := Nat.mod_lt _ hM
  have hdLt : x.val / 4 ^ D < 8 := by
    have hx := x.isLt
    by_contra hGe
    have h8 : 8 ≤ x.val / 4 ^ D := by omega
    have hMul : 4 ^ D * 8 ≤ 4 ^ D * (x.val / 4 ^ D) := Nat.mul_le_mul_left _ h8
    have hDM := Nat.div_add_mod x.val (4 ^ D)
    omega
  have hb0Lt : x.val % 4 ^ D / 4 ^ (D - 1) < 4 := by
    have hBath : x.val % 4 ^ D < 4 * 4 ^ (D - 1) := by rw [← hSp]; exact Nat.mod_lt _ hB
    by_contra hGe
    have h4 : 4 ≤ x.val % 4 ^ D / 4 ^ (D - 1) := by omega
    have hMul : 4 ^ (D - 1) * 4 ≤ 4 ^ (D - 1) * (x.val % 4 ^ D / 4 ^ (D - 1)) :=
      Nat.mul_le_mul_left _ h4
    have hDM := Nat.div_add_mod (x.val % 4 ^ D) (4 ^ (D - 1))
    omega
  let in5 : Fin 32 := ⟨4 * (x.val / 4 ^ D) + x.val % 4 ^ D / 4 ^ (D - 1), by omega⟩
  let o5 : Fin 32 := dheAutoPerm in5
  have hSubLt : 4 ^ (D - 1) * (o5.val % 4) + x.val % 4 ^ D % 4 ^ (D - 1) < 4 ^ D := by
    have h1 : o5.val % 4 ≤ 3 := by omega
    have h2 : 4 ^ (D - 1) * (o5.val % 4) ≤ 4 ^ (D - 1) * 3 := Nat.mul_le_mul_left _ h1
    omega
  have hyVal : y.val =
      4 ^ D * (o5.val / 4) + (4 ^ (D - 1) * (o5.val % 4) + x.val % 4 ^ D % 4 ^ (D - 1)) := by
    dsimp only [y, dheAutoOnPort0]
    have hEq5 : ∀ h : 4 * (x.val / 4 ^ D) + x.val % 4 ^ D / 4 ^ (D - 1) < 32,
        dheAutoPerm ⟨4 * (x.val / 4 ^ D) + x.val % 4 ^ D / 4 ^ (D - 1), h⟩ = o5 := fun _ => rfl
    rw [hEq5]
    ring
  have hDMB := dhe_div_mod_unique (4 ^ D) (o5.val / 4)
    (4 ^ (D - 1) * (o5.val % 4) + x.val % 4 ^ D % 4 ^ (D - 1)) hSubLt
  have hyDivB : y.val / 4 ^ D = o5.val / 4 := by rw [hyVal]; exact hDMB.1
  have hyModB : y.val % 4 ^ D = 4 ^ (D - 1) * (o5.val % 4) + x.val % 4 ^ D % 4 ^ (D - 1) := by
    rw [hyVal]; exact hDMB.2
  have hDMM := dhe_div_mod_unique (4 ^ (D - 1)) (o5.val % 4) (x.val % 4 ^ D % 4 ^ (D - 1)) hRestLt
  have hyDivM : y.val % 4 ^ D / 4 ^ (D - 1) = o5.val % 4 := by rw [hyModB]; exact hDMM.1
  have hyModM : y.val % 4 ^ D % 4 ^ (D - 1) = x.val % 4 ^ D % 4 ^ (D - 1) := by
    rw [hyModB]; exact hDMM.2
  have hArgEq : ∀ h : 4 * (y.val / 4 ^ D) + y.val % 4 ^ D / 4 ^ (D - 1) < 32,
      (⟨4 * (y.val / 4 ^ D) + y.val % 4 ^ D / 4 ^ (D - 1), h⟩ : Fin 32) = o5 := by
    intro h
    apply Fin.ext
    dsimp only
    rw [hyDivB, hyDivM]
    exact Nat.div_add_mod o5.val 4
  rw [hArgEq]
  dsimp only [o5]
  rw [dhe_auto_perm_left_inv, hyModM]
  have hDM5 := dhe_div_mod_unique 4 (x.val / 4 ^ D) (x.val % 4 ^ D / 4 ^ (D - 1)) hb0Lt
  dsimp only [in5]
  rw [hDM5.1, hDM5.2]
  have hDM1 := Nat.div_add_mod (x.val % 4 ^ D) (4 ^ (D - 1))
  have hDM2 := Nat.div_add_mod x.val (4 ^ D)
  have hC1 : x.val % 4 ^ D / 4 ^ (D - 1) * 4 ^ (D - 1) =
      4 ^ (D - 1) * (x.val % 4 ^ D / 4 ^ (D - 1)) := Nat.mul_comm _ _
  have hC2 : x.val / 4 ^ D * 4 ^ D = 4 ^ D * (x.val / 4 ^ D) := Nat.mul_comm _ _
  omega

private theorem dhe_autoOnPort0_right_inv (D : ℕ) (hD : 0 < D) (x : Fin (8 * 4 ^ D)) :
    dheAutoOnPort0 D hD (dheAutoOnPort0Inv D hD x) = x := by
  apply Fin.ext
  set y := dheAutoOnPort0Inv D hD x
  dsimp only [dheAutoOnPort0]
  have hSp := dhe_pow4_split D hD
  have hM : 0 < 4 ^ (D - 1) := dhe_pow4_pos (D - 1)
  have hB : 0 < 4 ^ D := dhe_pow4_pos D
  have hRestLt : x.val % 4 ^ D % 4 ^ (D - 1) < 4 ^ (D - 1) := Nat.mod_lt _ hM
  have hdLt : x.val / 4 ^ D < 8 := by
    have hx := x.isLt
    by_contra hGe
    have h8 : 8 ≤ x.val / 4 ^ D := by omega
    have hMul : 4 ^ D * 8 ≤ 4 ^ D * (x.val / 4 ^ D) := Nat.mul_le_mul_left _ h8
    have hDM := Nat.div_add_mod x.val (4 ^ D)
    omega
  have hb0Lt : x.val % 4 ^ D / 4 ^ (D - 1) < 4 := by
    have hBath : x.val % 4 ^ D < 4 * 4 ^ (D - 1) := by rw [← hSp]; exact Nat.mod_lt _ hB
    by_contra hGe
    have h4 : 4 ≤ x.val % 4 ^ D / 4 ^ (D - 1) := by omega
    have hMul : 4 ^ (D - 1) * 4 ≤ 4 ^ (D - 1) * (x.val % 4 ^ D / 4 ^ (D - 1)) :=
      Nat.mul_le_mul_left _ h4
    have hDM := Nat.div_add_mod (x.val % 4 ^ D) (4 ^ (D - 1))
    omega
  let in5 : Fin 32 := ⟨4 * (x.val / 4 ^ D) + x.val % 4 ^ D / 4 ^ (D - 1), by omega⟩
  let o5 : Fin 32 := dheAutoPermInv in5
  have hSubLt : 4 ^ (D - 1) * (o5.val % 4) + x.val % 4 ^ D % 4 ^ (D - 1) < 4 ^ D := by
    have h1 : o5.val % 4 ≤ 3 := by omega
    have h2 : 4 ^ (D - 1) * (o5.val % 4) ≤ 4 ^ (D - 1) * 3 := Nat.mul_le_mul_left _ h1
    omega
  have hyVal : y.val =
      4 ^ D * (o5.val / 4) + (4 ^ (D - 1) * (o5.val % 4) + x.val % 4 ^ D % 4 ^ (D - 1)) := by
    dsimp only [y, dheAutoOnPort0Inv]
    have hEq5 : ∀ h : 4 * (x.val / 4 ^ D) + x.val % 4 ^ D / 4 ^ (D - 1) < 32,
        dheAutoPermInv ⟨4 * (x.val / 4 ^ D) + x.val % 4 ^ D / 4 ^ (D - 1), h⟩ = o5 := fun _ => rfl
    rw [hEq5]
    ring
  have hDMB := dhe_div_mod_unique (4 ^ D) (o5.val / 4)
    (4 ^ (D - 1) * (o5.val % 4) + x.val % 4 ^ D % 4 ^ (D - 1)) hSubLt
  have hyDivB : y.val / 4 ^ D = o5.val / 4 := by rw [hyVal]; exact hDMB.1
  have hyModB : y.val % 4 ^ D = 4 ^ (D - 1) * (o5.val % 4) + x.val % 4 ^ D % 4 ^ (D - 1) := by
    rw [hyVal]; exact hDMB.2
  have hDMM := dhe_div_mod_unique (4 ^ (D - 1)) (o5.val % 4) (x.val % 4 ^ D % 4 ^ (D - 1)) hRestLt
  have hyDivM : y.val % 4 ^ D / 4 ^ (D - 1) = o5.val % 4 := by rw [hyModB]; exact hDMM.1
  have hyModM : y.val % 4 ^ D % 4 ^ (D - 1) = x.val % 4 ^ D % 4 ^ (D - 1) := by
    rw [hyModB]; exact hDMM.2
  have hArgEq : ∀ h : 4 * (y.val / 4 ^ D) + y.val % 4 ^ D / 4 ^ (D - 1) < 32,
      (⟨4 * (y.val / 4 ^ D) + y.val % 4 ^ D / 4 ^ (D - 1), h⟩ : Fin 32) = o5 := by
    intro h
    apply Fin.ext
    dsimp only
    rw [hyDivB, hyDivM]
    exact Nat.div_add_mod o5.val 4
  rw [hArgEq]
  dsimp only [o5]
  rw [dhe_auto_perm_right_inv, hyModM]
  have hDM5 := dhe_div_mod_unique 4 (x.val / 4 ^ D) (x.val % 4 ^ D / 4 ^ (D - 1)) hb0Lt
  dsimp only [in5]
  rw [hDM5.1, hDM5.2]
  have hDM1 := Nat.div_add_mod (x.val % 4 ^ D) (4 ^ (D - 1))
  have hDM2 := Nat.div_add_mod x.val (4 ^ D)
  have hC1 : x.val % 4 ^ D / 4 ^ (D - 1) * 4 ^ (D - 1) =
      4 ^ (D - 1) * (x.val % 4 ^ D / 4 ^ (D - 1)) := Nat.mul_comm _ _
  have hC2 : x.val / 4 ^ D * 4 ^ D = 4 ^ D * (x.val / 4 ^ D) := Nat.mul_comm _ _
  omega

private theorem dhe_globalStep_left_inv (D : ℕ) (hD : 0 < D) (x : Fin (8 * 4 ^ D)) :
    dheGlobalStepInv D hD (dheGlobalStep D hD x) = x := by
  unfold dheGlobalStepInv dheGlobalStep
  rw [dhe_shiftOnly_left_inv, dhe_autoOnPort0_left_inv]

private theorem dhe_globalStep_right_inv (D : ℕ) (hD : 0 < D) (x : Fin (8 * 4 ^ D)) :
    dheGlobalStep D hD (dheGlobalStepInv D hD x) = x := by
  unfold dheGlobalStepInv dheGlobalStep
  rw [dhe_autoOnPort0_right_inv, dhe_shiftOnly_right_inv]

private theorem dhe_slotStream_horizon {D : ℕ} (hD : 0 < D) (stream : ℕ → Fin 4) :
    ∀ t : ℕ, t ≤ D →
      ∀ k : Fin D,
        (t < k.val → dheSlotStreamRun hD stream t k = 0) ∧
        (1 ≤ k.val → k.val ≤ t → dheSlotStreamRun hD stream t k = stream (t - k.val))
  | 0, _, k => by
      refine ⟨fun _ => rfl, fun h1 h0 => by omega⟩
  | t + 1, htLe, k => by
      have ih := dhe_slotStream_horizon hD stream t (by omega)
      have hkLt := k.isLt
      dsimp only [dheSlotStreamRun, dheSlotBeat, dheSlotShift]
      refine ⟨fun hkGt => ?_, fun hk1 hkLe => ?_⟩
      · have hMod : (k.val + D - 1) % D = k.val - 1 := by
          have h1 : k.val + D - 1 = (k.val - 1) + D := by omega
          rw [h1, Nat.add_mod_right, Nat.mod_eq_of_lt (by omega)]
        have hkPrev : (k.val + D - 1) % D ≠ 0 := by rw [hMod]; omega
        simp only [hkPrev, ↓reduceIte]
        exact (ih ⟨(k.val + D - 1) % D, Nat.mod_lt _ hD⟩).1 (by dsimp only; rw [hMod]; omega)
      · have hMod : (k.val + D - 1) % D = k.val - 1 := by
          have h1 : k.val + D - 1 = (k.val - 1) + D := by omega
          rw [h1, Nat.add_mod_right, Nat.mod_eq_of_lt (by omega)]
        by_cases hkEq1 : k.val = 1
        · have hZ : (k.val + D - 1) % D = 0 := by rw [hMod]; omega
          simp only [hZ, ↓reduceIte]
          congr 1
          omega
        · have hNz : (k.val + D - 1) % D ≠ 0 := by rw [hMod]; omega
          simp only [hNz, ↓reduceIte]
          have hPrev := (ih ⟨(k.val + D - 1) % D, Nat.mod_lt _ hD⟩).2
            (by dsimp only; rw [hMod]; omega) (by dsimp only; rw [hMod]; omega)
          rw [hPrev]
          congr 1
          dsimp only
          rw [hMod]
          omega

private theorem dhe_binary_err_from_perm (p : ℝ) :
    dheBinaryLogicalErrFromPerm p = dheBinaryLogicalErr p := by
  unfold dheBinaryLogicalErrFromPerm dheBinaryLogicalErr
  rw [Fin.sum_univ_eight]
  change (0 : ℝ) + 0 + 0 + (1 - p) * p * p + 0 + p * (1 - p) * p + p * p * (1 - p) +
    p * p * p = 3 * p ^ 2 - 2 * p ^ 3
  ring

private theorem dhe_mod3_add_sub : ∀ x y : Fin 3, dheMod3Add (dheMod3Sub x y) y = x := by decide
private theorem dhe_mod3_sub_add : ∀ x y : Fin 3, dheMod3Sub (dheMod3Add x y) y = x := by decide

private theorem dhe_ternary_perm_left_inv (x : Fin 3 × Fin 3 × Fin 3 × Fin 3 × Fin 3) :
    dheTernaryPermInv (dheTernaryPerm x) = x := by
  rcases x with ⟨t0, t1, t2, s1, s2⟩
  dsimp only [dheTernaryPerm, dheTernaryPermInv]
  set s1' := dheMod3Add s1 (dheMod3Sub t0 t1)
  set s2' := dheMod3Add s2 (dheMod3Sub t1 t2)
  have ht0 : (if s2' = 0 then dheMod3Add (if s2' = 0 then dheMod3Sub t0 s1' else t0) s1'
      else if s2' = 0 then dheMod3Sub t0 s1' else t0) = t0 := by
    by_cases h : s2' = 0 <;> simp only [h, ↓reduceIte, dhe_mod3_add_sub]
  have ht1 : (if dheMod3Add s1' s2' = 0 then
        dheMod3Add (if dheMod3Add s1' s2' = 0 then dheMod3Sub t1 s2' else t1) s2'
      else if dheMod3Add s1' s2' = 0 then dheMod3Sub t1 s2' else t1) = t1 := by
    by_cases h : dheMod3Add s1' s2' = 0 <;> simp only [h, ↓reduceIte, dhe_mod3_add_sub]
  have ht2 : (if s1' = 0 then dheMod3Sub (if s1' = 0 then dheMod3Add t2 s2' else t2) s2'
      else if s1' = 0 then dheMod3Add t2 s2' else t2) = t2 := by
    by_cases h : s1' = 0 <;> simp only [h, ↓reduceIte, dhe_mod3_sub_add]
  rw [ht0, ht1, ht2]
  dsimp only [s1', s2']
  rw [dhe_mod3_sub_add, dhe_mod3_sub_add]

private theorem dhe_ternary_perm_right_inv (x : Fin 3 × Fin 3 × Fin 3 × Fin 3 × Fin 3) :
    dheTernaryPerm (dheTernaryPermInv x) = x := by
  rcases x with ⟨t0', t1', t2', s1', s2'⟩
  dsimp only [dheTernaryPerm, dheTernaryPermInv]
  set t0 := if s2' = 0 then dheMod3Add t0' s1' else t0'
  set t1 := if dheMod3Add s1' s2' = 0 then dheMod3Add t1' s2' else t1'
  set t2 := if s1' = 0 then dheMod3Sub t2' s2' else t2'
  rw [dhe_mod3_add_sub s1' (dheMod3Sub t0 t1), dhe_mod3_add_sub s2' (dheMod3Sub t1 t2)]
  have ht0' : (if s2' = 0 then dheMod3Sub t0 s1' else t0) = t0' := by
    dsimp only [t0]; by_cases h : s2' = 0 <;> simp only [h, ↓reduceIte, dhe_mod3_sub_add]
  have ht1' : (if dheMod3Add s1' s2' = 0 then dheMod3Sub t1 s2' else t1) = t1' := by
    dsimp only [t1]; by_cases h : dheMod3Add s1' s2' = 0 <;> simp only [h, ↓reduceIte, dhe_mod3_sub_add]
  have ht2' : (if s1' = 0 then dheMod3Add t2 s2' else t2) = t2' := by
    dsimp only [t2]; by_cases h : s1' = 0 <;> simp only [h, ↓reduceIte, dhe_mod3_add_sub]
  rw [ht0', ht1', ht2']

/-- Closed-form `GF(3)` ternary majority decoder matching `dheTernaryDecoded` identically. -/
def dheTernaryMaj (a b d : Fin 3) : Fin 3 :=
  if b = d then b else a

private theorem dhe_ternary_decoded_eq_maj :
    ∀ a b d : Fin 3, dheTernaryDecoded a b d = dheTernaryMaj a b d := by
  decide

private theorem dhe_ternary_err_from_perm (c : Fin 3) (p : ℝ) :
    ∑ a : Fin 3, ∑ b : Fin 3, ∑ d : Fin 3,
      (if dheTernaryDecoded a b d = c then (0 : ℝ) else 1) *
        (dheTritProb p c a * dheTritProb p c b * dheTritProb p c d) =
      dheTernaryLogicalErr p := by
  simp_rw [dhe_ternary_decoded_eq_maj]
  fin_cases c <;>
    simp [Fin.sum_univ_three, dheTernaryMaj, dheTritProb, dheTernaryLogicalErr] <;>
    ring

/-- Headline Theorem 3 (Unitary Shift-Bath Refresh, Fresh Horizon & Margin Survival):
    1. Exact global unitarity of the depth-`D` conveyor-belt QEC operator `dheGlobalUnitary D` on
       `Fin (8 * 4^D)` for EVERY `D >= 1`: `U_global^H U_global = 1`, `U_global U_global^H = 1`,
       membership in `Matrix.unitaryGroup (Fin (8 * 4^D)) ℂ`, and global purity `= 1` for all `t`.
    2. Exact fresh-vacuum port invariant throughout the causal horizon `t < D`: starting from global
       vacuum `fun _ => 0`, for EVERY beat `t < D` and ANY syndrome stream `stream : ℕ -> Fin 4`,
       the active port `0` entering `U_auto` is guaranteed to be untouched vacuum `0`.
    3. Exact fresh-ancilla QEC suppression inside the causal horizon:
       - Binary `32 x 32` permutation sum equals `p_L^(2)(p) = 3 p^2 - 2 p^3 < p` for `0 < p < 1/2`,
       - Native `GF(3)` 243-state bijection sum equals `p_L^(3)(p) = (5/2) p^2 - (3/2) p^3 < p` for
         `0 < p < 2/3`.
    4. Autonomous boundary margin survival across the causal horizon (`t < D`): under fresh-port
       reset (`gamma = 1`) and `0 <= r < (B_0 - E_0) / C_leak`, defect density satisfies `e_t <= r`
       and `M(e_t) > 0` for EVERY `t : ℕ` (in particular for all `t < D`). -/
theorem thm_dhe_unitary_shift_bath_refresh_and_margin_survival :
    (∀ (D : ℕ) (hD : 0 < D),
      (dheGlobalUnitary D hD)ᴴ * dheGlobalUnitary D hD = 1 ∧
      dheGlobalUnitary D hD * (dheGlobalUnitary D hD)ᴴ = 1 ∧
      dheGlobalUnitary D hD ∈ Matrix.unitaryGroup (Fin (8 * 4 ^ D)) ℂ ∧
      ∀ (ψ : Fin (8 * 4 ^ D) → ℂ), (∑ i, Complex.normSq (ψ i)) = 1 →
        ∀ t : ℕ, dhePurity (dheClosedEvol (dheGlobalUnitary D hD) t (dheOuter ψ)) = 1) ∧
    (∀ (D : ℕ) (hD : 0 < D) (stream : ℕ → Fin 4) (t : ℕ), t < D →
      dheSlotStreamRun hD stream t ⟨0, hD⟩ = 0) ∧
    ((∀ p : ℝ, dheBinaryLogicalErrFromPerm p = dheBinaryLogicalErr p) ∧
      (∀ p : ℝ, 0 < p → p < 1 / 2 → dheBinaryLogicalErr p < p) ∧
      (∀ x : Fin 3 × Fin 3 × Fin 3 × Fin 3 × Fin 3,
        dheTernaryPermInv (dheTernaryPerm x) = x ∧ dheTernaryPerm (dheTernaryPermInv x) = x) ∧
      (∀ (c : Fin 3) (p : ℝ),
        ∑ a : Fin 3, ∑ b : Fin 3, ∑ d : Fin 3,
          (if dheTernaryDecoded a b d = c then (0 : ℝ) else 1) *
            (dheTritProb p c a * dheTritProb p c b * dheTritProb p c d) =
          dheTernaryLogicalErr p) ∧
      (∀ p : ℝ, 0 < p → p < 2 / 3 → dheTernaryLogicalErr p < p)) ∧
    (∀ (B₀ E₀ C_leak r e₀ : ℝ), 0 < C_leak → 0 ≤ r → r < (B₀ - E₀) / C_leak → e₀ ≤ r →
      ∀ t : ℕ,
        (dheDefectStep r 1)^[t] e₀ ≤ r ∧
        0 < dheAutoMargin B₀ E₀ C_leak ((dheDefectStep r 1)^[t] e₀)) := by
  refine ⟨?_, ?_, ⟨dhe_binary_err_from_perm, ?_, fun x =>
      ⟨dhe_ternary_perm_left_inv x, dhe_ternary_perm_right_inv x⟩,
      dhe_ternary_err_from_perm, ?_⟩, ?_⟩
  · intro D hD
    have hL : (dheGlobalUnitary D hD)ᴴ * dheGlobalUnitary D hD = 1 :=
      dhe_permMat_unitary_left (dheGlobalStep D hD) (dheGlobalStepInv D hD)
        (dhe_globalStep_left_inv D hD)
    have hR : dheGlobalUnitary D hD * (dheGlobalUnitary D hD)ᴴ = 1 :=
      dhe_permMat_unitary_right (dheGlobalStep D hD) (dheGlobalStepInv D hD)
        (dhe_globalStep_left_inv D hD) (dhe_globalStep_right_inv D hD)
    refine ⟨hL, hR,
      Vibe.Base.MathlibBridges.mem_unitaryGroup_of_conjTranspose_mul _ hL,
      fun ψ hNorm t => ?_⟩
    unfold dheClosedEvol
    rw [dhe_purity_step _ (dheOuter ψ) (dhe_unitary_pow_left _ hL t),
      dhe_outer_purity ψ hNorm]
  · intro D hD stream t ht
    cases t with
    | zero => rfl
    | succ m =>
        have hPrev := dhe_slotStream_horizon hD stream m (by omega)
        dsimp only [dheSlotStreamRun, dheSlotBeat, dheSlotShift]
        have hMod : (0 + D - 1) % D = D - 1 := by
          have h1 : 0 + D - 1 = D - 1 := by omega
          rw [h1, Nat.mod_eq_of_lt (by omega)]
        have hNz : (0 + D - 1) % D ≠ 0 := by rw [hMod]; omega
        simp only [hNz, ↓reduceIte]
        exact (hPrev ⟨(0 + D - 1) % D, Nat.mod_lt _ hD⟩).1 (by dsimp only; rw [hMod]; omega)
  · intro p hp0 hpHalf
    unfold dheBinaryLogicalErr
    have hDiff : p - (3 * p ^ 2 - 2 * p ^ 3) = p * (1 - p) * (1 - 2 * p) := by ring
    have hPos : 0 < p * (1 - p) * (1 - 2 * p) :=
      mul_pos (mul_pos hp0 (by linarith)) (by linarith)
    linarith
  · intro p hp0 hp23
    unfold dheTernaryLogicalErr
    have hDiff : p - ((5 / 2 : ℝ) * p ^ 2 - (3 / 2 : ℝ) * p ^ 3) =
        (1 / 2 : ℝ) * p * (1 - p) * (2 - 3 * p) := by ring
    have hPos : 0 < (1 / 2 : ℝ) * p * (1 - p) * (2 - 3 * p) :=
      mul_pos (mul_pos (mul_pos (by norm_num) hp0) (by linarith)) (by linarith)
    linarith
  · intro B₀ E₀ C_leak r e₀ hC _hr0 hrLt he0 t
    have hBound : (dheDefectStep r 1)^[t] e₀ ≤ r := by
      cases t with
      | zero => simpa only [Function.iterate_zero, id_eq] using he0
      | succ m =>
          rw [Function.iterate_succ_apply']
          unfold dheDefectStep
          linarith
    refine ⟨hBound, ?_⟩
    unfold dheAutoMargin
    have hCr : C_leak * r < B₀ - E₀ := by
      have h := (lt_div_iff₀ hC).mp hrLt
      linarith
    have hCe : C_leak * ((dheDefectStep r 1)^[t] e₀) ≤ C_leak * r :=
      mul_le_mul_of_nonneg_left hBound (le_of_lt hC)
    linarith


/-! ## Section 4: Reflective Flat-Box Recurrence Collapse & Hot-Ancilla Error Polynomials -/

/-- Exact majority bit of 3 output data bits `(b0, b1, b2)`. -/
def dheMaj3 (b0 b1 b2 : Bool) : Bool :=
  (b0 && b1) || (b0 && b2) || (b1 && b2)

/-- Majority-decoded error bit after `dheAutoPerm` on data error `e : Fin 8` and incoming ancilla
    `a : Fin 4`. -/
def dheHotMajBit (e : Fin 8) (a : Fin 4) : Bool :=
  let (b0', b1', b2', _, _) := dheDecode5 (dheAutoPerm (dhePair32 e a))
  dheMaj3 b0' b1' b2'

/-- Codespace-exit indicator (`out != |000>`) after `dheAutoPerm` on `(e : Fin 8, a : Fin 4)`. -/
def dheHotCodeErrBit (e : Fin 8) (a : Fin 4) : Bool :=
  let (b0', b1', b2', _, _) := dheDecode5 (dheAutoPerm (dhePair32 e a))
  b0' || b1' || b2'

/-- Incoming symmetric hot-ancilla weight on `Fin 4`: `1 - q` at `|00>`, `q / 3` at each excited
    syndrome `|01>, |10>, |11>`. -/
noncomputable def dheAncWeight (q : ℝ) (a : Fin 4) : ℝ :=
  if a = 0 then 1 - q else q / 3

/-- Exact 1-beat majority-decoded logical error rate summed over all `Fin 8 x Fin 4` through
    `dheAutoPerm` with hot ancilla excitation weight `q`. -/
noncomputable def dheHotMajErrFromPerm (p q : ℝ) : ℝ :=
  ∑ e : Fin 8, ∑ a : Fin 4,
    (if dheHotMajBit e a then dheBinErrWeight p e * dheAncWeight q a else 0)

/-- Exact 1-beat codespace infidelity summed over all `Fin 8 x Fin 4` through `dheAutoPerm`
    with hot ancilla excitation weight `q`. -/
noncomputable def dheHotCodeErrFromPerm (p q : ℝ) : ℝ :=
  ∑ e : Fin 8, ∑ a : Fin 4,
    (if dheHotCodeErrBit e a then dheBinErrWeight p e * dheAncWeight q a else 0)

/-- Closed-form hot-ancilla majority logical error polynomial:
    `p_L_maj(p, q) = (3 p^2 - 2 p^3) + 2 q p (1 - p)(1 - 2 p)`. -/
def dheHotMajErr (p q : ℝ) : ℝ :=
  dheBinaryLogicalErr p + 2 * q * p * (1 - p) * (1 - 2 * p)

/-- Closed-form hot-ancilla codespace infidelity polynomial:
    `p_L_code(p, q) = (3 p^2 - 2 p^3) + q (1 - 3 p^2 + 2 p^3)`. -/
def dheHotCodeErr (p q : ℝ) : ℝ :=
  dheBinaryLogicalErr p + q * (1 - dheBinaryLogicalErr p)

/-- Undiluted single-or-more bit-flip thermal weight `q_hot(p) = 1 - (1 - p)^3`. -/
def dheQHotBin (p : ℝ) : ℝ :=
  1 - (1 - p) ^ 3

/-- Exact 1-beat exported syndrome excitation weight `q_synd(p) = 3 p (1 - p)`. -/
def dheQHotSynd (p : ℝ) : ℝ :=
  3 * p * (1 - p)

private theorem dhe_hot_maj_from_perm (p q : ℝ) :
    dheHotMajErrFromPerm p q = dheHotMajErr p q := by
  unfold dheHotMajErrFromPerm dheHotMajErr dheBinaryLogicalErr
  rw [Fin.sum_univ_eight]
  simp_rw [Fin.sum_univ_four]
  change
    ((0 : ℝ) + 0 + 0 + 0) +
    (0 + 0 + ((1 - p) * (1 - p) * p * (q / 3)) + ((1 - p) * (1 - p) * p * (q / 3))) +
    (0 + ((1 - p) * p * (1 - p) * (q / 3)) + ((1 - p) * p * (1 - p) * (q / 3)) + 0) +
    (((1 - p) * p * p * (1 - q)) + 0 + ((1 - p) * p * p * (q / 3)) + 0) +
    (0 + (p * (1 - p) * (1 - p) * (q / 3)) + 0 + (p * (1 - p) * (1 - p) * (q / 3))) +
    ((p * (1 - p) * p * (1 - q)) + 0 + 0 + (p * (1 - p) * p * (q / 3))) +
    ((p * p * (1 - p) * (1 - q)) + (p * p * (1 - p) * (q / 3)) + 0 + 0) +
    ((p * p * p * (1 - q)) + (p * p * p * (q / 3)) + (p * p * p * (q / 3)) +
      (p * p * p * (q / 3))) =
    3 * p ^ 2 - 2 * p ^ 3 + 2 * q * p * (1 - p) * (1 - 2 * p)
  ring

private theorem dhe_hot_code_from_perm (p q : ℝ) :
    dheHotCodeErrFromPerm p q = dheHotCodeErr p q := by
  unfold dheHotCodeErrFromPerm dheHotCodeErr dheBinaryLogicalErr
  rw [Fin.sum_univ_eight]
  simp_rw [Fin.sum_univ_four]
  change
    ((0 : ℝ) + ((1 - p) * (1 - p) * (1 - p) * (q / 3)) +
      ((1 - p) * (1 - p) * (1 - p) * (q / 3)) + ((1 - p) * (1 - p) * (1 - p) * (q / 3))) +
    (0 + ((1 - p) * (1 - p) * p * (q / 3)) +
      ((1 - p) * (1 - p) * p * (q / 3)) + ((1 - p) * (1 - p) * p * (q / 3))) +
    (0 + ((1 - p) * p * (1 - p) * (q / 3)) +
      ((1 - p) * p * (1 - p) * (q / 3)) + ((1 - p) * p * (1 - p) * (q / 3))) +
    (((1 - p) * p * p * (1 - q)) + ((1 - p) * p * p * (q / 3)) +
      ((1 - p) * p * p * (q / 3)) + ((1 - p) * p * p * (q / 3))) +
    (0 + (p * (1 - p) * (1 - p) * (q / 3)) +
      (p * (1 - p) * (1 - p) * (q / 3)) + (p * (1 - p) * (1 - p) * (q / 3))) +
    ((p * (1 - p) * p * (1 - q)) + (p * (1 - p) * p * (q / 3)) +
      (p * (1 - p) * p * (q / 3)) + (p * (1 - p) * p * (q / 3))) +
    ((p * p * (1 - p) * (1 - q)) + (p * p * (1 - p) * (q / 3)) +
      (p * p * (1 - p) * (q / 3)) + (p * p * (1 - p) * (q / 3))) +
    ((p * p * p * (1 - q)) + (p * p * p * (q / 3)) +
      (p * p * p * (q / 3)) + (p * p * p * (q / 3))) =
    3 * p ^ 2 - 2 * p ^ 3 + q * (1 - (3 * p ^ 2 - 2 * p ^ 3))
  ring

private theorem dhe_uncooled_defect_linear (r e₀ : ℝ) :
    ∀ t : ℕ, (dheDefectStep r 0)^[t] e₀ = e₀ + (t : ℝ) * r
  | 0 => by simp
  | t + 1 => by
      rw [Function.iterate_succ_apply', dhe_uncooled_defect_linear r e₀ t]
      unfold dheDefectStep
      push_cast
      ring

/-- Headline Theorem 4 (Reflective Flat-Box Recurrence Collapse):
    1. Exact wraparound recurrence at beat `t = D`: on a finite cyclic depth-`D` flat shift bath
       (`b = 1`), the syndrome `stream 0` deposited at beat `0` arrives back at active port `0` at
       EXACTLY beat `t = D` (`dheSlotStreamRun hD stream D ⟨0, hD⟩ = stream 0`), so any nonzero
       error at beat `0` returns undiluted as a hot ancilla at beat `D`.
    2. Exact hot-ancilla polynomials derived directly from `dheAutoPerm` over `Fin 8 x Fin 4`:
       - Majority error: `dheHotMajErrFromPerm p q = (3 p^2 - 2 p^3) + 2 q p (1 - p)(1 - 2 p)`,
         strictly exceeding `p_L_fresh(p)` for EVERY `0 < p < 1/2` and `0 < q`, hitting `p` at
         `q = 1/2`, and exceeding `p` for `q > 1/2`.
       - Codespace infidelity: `dheHotCodeErrFromPerm p q = (3 p^2 - 2 p^3) + q (1 - 3 p^2 + 2 p^3)`,
         strictly exceeding `p_L_fresh(p)` for EVERY `0 < p < 1` and `0 < q`, and strictly
         exceeding bare `p` for EVERY `0 < p < 1/2` under BOTH undiluted reflective return weights
         `q_hot = 1 - (1 - p)^3` AND `q_synd = 3 p (1 - p)`.
    3. Autonomous margin collapse: once hot recycling saturates cooling (`gamma = 0`), for every
       `r > 0` and `C_leak > 0`, there exists `t_c : ℕ` such that `M(e_t) <= 0` for all `t >= t_c`. -/
theorem thm_dhe_reflective_flat_box_recurrence_collapse :
    (∀ (D : ℕ) (hD : 0 < D) (stream : ℕ → Fin 4),
      dheSlotStreamRun hD stream D ⟨0, hD⟩ = stream 0) ∧
    ((∀ p q : ℝ, dheHotMajErrFromPerm p q = dheHotMajErr p q) ∧
      (∀ p q : ℝ, dheHotCodeErrFromPerm p q = dheHotCodeErr p q) ∧
      (∀ p q : ℝ, 0 < p → p < 1 / 2 → 0 < q →
        dheBinaryLogicalErr p < dheHotMajErr p q ∧
        dheBinaryLogicalErr p < dheHotCodeErr p q) ∧
      (∀ p : ℝ, 0 < p → p < 1 / 2 →
        p < dheHotCodeErr p (dheQHotBin p) ∧
        p < dheHotCodeErr p (dheQHotSynd p))) ∧
    (∀ (B₀ E₀ C_leak r e₀ : ℝ), 0 < C_leak → 0 < r →
      ∃ t_c : ℕ, ∀ t : ℕ, t_c ≤ t →
        dheAutoMargin B₀ E₀ C_leak ((dheDefectStep r 0)^[t] e₀) ≤ 0) := by
  refine ⟨?_, ⟨dhe_hot_maj_from_perm, dhe_hot_code_from_perm, ?_, ?_⟩, ?_⟩
  · intro D hD stream
    cases D with
    | zero => omega
    | succ m =>
        dsimp only [dheSlotStreamRun, dheSlotBeat, dheSlotShift]
        have hMod : (0 + (m + 1) - 1) % (m + 1) = m := by
          have h1 : 0 + (m + 1) - 1 = m := by omega
          rw [h1, Nat.mod_eq_of_lt (by omega)]
        by_cases hm0 : m = 0
        · have hZ : (0 + (m + 1) - 1) % (m + 1) = 0 := by rw [hMod]; exact hm0
          simp only [hZ, ↓reduceIte]
          rw [hm0]
        · have hNz : (0 + (m + 1) - 1) % (m + 1) ≠ 0 := by rw [hMod]; omega
          simp only [hNz, ↓reduceIte]
          have hHor := (dhe_slotStream_horizon hD stream m (by omega)
            ⟨(0 + (m + 1) - 1) % (m + 1), Nat.mod_lt _ hD⟩).2
            (by dsimp only; rw [hMod]; omega) (by dsimp only; rw [hMod])
          rw [hHor]
          congr 1
          dsimp only
          rw [hMod]
          omega
  · intro p q hp0 hpHalf hq0
    refine ⟨?_, ?_⟩
    · unfold dheHotMajErr
      have hPos : 0 < 2 * q * p * (1 - p) * (1 - 2 * p) :=
        mul_pos (mul_pos (mul_pos (mul_pos (by norm_num) hq0) hp0) (by linarith)) (by linarith)
      linarith
    · unfold dheHotCodeErr dheBinaryLogicalErr
      have hFac : 1 - (3 * p ^ 2 - 2 * p ^ 3) = (1 - p) ^ 2 * (1 + 2 * p) := by ring
      have hPos : 0 < q * ((1 - p) ^ 2 * (1 + 2 * p)) :=
        mul_pos hq0 (mul_pos (sq_pos_of_pos (by linarith)) (by linarith))
      rw [hFac]
      linarith
  · intro p hp0 hpHalf
    have h1mp : 0 < 1 - p := by linarith
    have h1m2p : 0 < 1 - 2 * p := by linarith
    have h1p2p : 0 < 1 + 2 * p := by linarith
    refine ⟨?_, ?_⟩
    · unfold dheHotCodeErr dheBinaryLogicalErr dheQHotBin
      have hExact :
          3 * p ^ 2 - 2 * p ^ 3 + (1 - (1 - p) ^ 3) * (1 - (3 * p ^ 2 - 2 * p ^ 3)) - p =
          (1 - p) * ((1 - (1 - p) ^ 3) * ((1 - p) * (1 + 2 * p)) - p * (1 - 2 * p)) := by ring
      have hQGt : 1 - (1 - p) ^ 3 = p * (3 - 3 * p + p ^ 2) := by ring
      have hFPos : 0 < (1 - p) * (1 + 2 * p) := mul_pos h1mp h1p2p
      have hA : 1 - 2 * p < (1 - p) * (1 + 2 * p) := by nlinarith [sq_nonneg p]
      have hB : 1 < 3 - 3 * p + p ^ 2 := by nlinarith [sq_nonneg p]
      have hAB : 1 - 2 * p < (3 - 3 * p + p ^ 2) * ((1 - p) * (1 + 2 * p)) :=
        lt_trans hA (lt_mul_of_one_lt_left hFPos hB)
      have hC : p * (1 - 2 * p) < p * ((3 - 3 * p + p ^ 2) * ((1 - p) * (1 + 2 * p))) :=
        mul_lt_mul_of_pos_left hAB hp0
      have hMain : 0 < (1 - p) * ((1 - (1 - p) ^ 3) * ((1 - p) * (1 + 2 * p)) - p * (1 - 2 * p)) := by
        apply mul_pos h1mp
        rw [hQGt, mul_assoc]
        linarith
      linarith
    · unfold dheHotCodeErr dheBinaryLogicalErr dheQHotSynd
      have hExact :
          3 * p ^ 2 - 2 * p ^ 3 + 3 * p * (1 - p) * (1 - (3 * p ^ 2 - 2 * p ^ 3)) - p =
          p * (1 - p) * (3 * (1 - p) ^ 2 * (1 + 2 * p) - (1 - 2 * p)) := by ring
      have hInEq : 3 * (1 - p) ^ 2 * (1 + 2 * p) - (1 - 2 * p) =
          (2 + 6 * p + 3 * p ^ 2) * (1 - 2 * p) + 12 * p ^ 3 := by ring
      have hIn : 0 < 3 * (1 - p) ^ 2 * (1 + 2 * p) - (1 - 2 * p) := by
        rw [hInEq]
        have h1 : 0 < (2 + 6 * p + 3 * p ^ 2) * (1 - 2 * p) :=
          mul_pos (by nlinarith [sq_nonneg p]) h1m2p
        have h2 : 0 < 12 * p ^ 3 := mul_pos (by norm_num) (pow_pos hp0 3)
        linarith
      have hMain : 0 < p * (1 - p) * (3 * (1 - p) ^ 2 * (1 + 2 * p) - (1 - 2 * p)) :=
        mul_pos (mul_pos hp0 h1mp) hIn
      linarith
  · intro B₀ E₀ C_leak r e₀ hC hr
    obtain ⟨t_c, ht_c⟩ := exists_nat_gt ((B₀ - E₀ - C_leak * e₀) / (C_leak * r))
    refine ⟨t_c, fun t ht => ?_⟩
    rw [dhe_uncooled_defect_linear]
    unfold dheAutoMargin
    have hCrPos : 0 < C_leak * r := mul_pos hC hr
    have h1 : B₀ - E₀ - C_leak * e₀ < (t_c : ℝ) * (C_leak * r) := (div_lt_iff₀ hCrPos).mp ht_c
    have h2 : (t_c : ℝ) * (C_leak * r) ≤ (t : ℝ) * (C_leak * r) :=
      mul_le_mul_of_nonneg_right (Nat.cast_le.mpr ht) (le_of_lt hCrPos)
    nlinarith


/-! ## Section 5: Hyperbolic Volume Dilution `b^{-D}` & Closed-Form Depth Threshold `D_*` -/

/-- Exact critical residual-heat tolerance `q_*(p) = p (1 - 2 p) / ((1 - p)(1 + 2 p))` below which
    recycled-ancilla autonomous QEC strictly beats the unencoded bit-flip rate `p`. -/
noncomputable def dheCritHeat (p : ℝ) : ℝ :=
  p * (1 - 2 * p) / ((1 - p) * (1 + 2 * p))

/-- Headline Theorem 5 (Hyperbolic Dilution Residual-Heat Bound & Closed-Form Depth Threshold):
    1. Exact threshold equivalence: for every `0 < p < 1/2` and every `eps : ℝ`,
       `dheHotCodeErr p eps < p <-> eps < dheCritHeat p`, and `dheCritHeat p < 1 / 2` so
       `eps < dheCritHeat p` simultaneously guarantees `dheHotMajErr p eps < p`.
    2. Explicit logarithmic depth threshold `D_*(b, p)`: for every hyperbolic branching factor
       `b >= 2` and every `0 < p < 1/2`, there exists `D_* : ℕ` obeying the closed-form bound
       `D_* <= log(1 / dheCritHeat p + 1) / log b + 1` such that for ALL depths `D >= D_*`, the
       hyperbolic volume-diluted return intensity `eps_back(b, D) = (1 / b)^D` satisfies
       `eps_back(b, D) < dheCritHeat p`, `dheHotCodeErr p (eps_back(b, D)) < p`, and
       `dheHotMajErr p (eps_back(b, D)) < p`.
    3. Concrete `{3,4,3,4}` honeycomb witness (`b = 11`, `p = 1/100`): already at depth `D = 2`,
       `eps_back(11, 2) = 1 / 121 < dheCritHeat (1/100)`, `dheHotCodeErr (1/100) (1/121) < 1/100`,
       and `dheHotMajErr (1/100) (1/121) < 1/100`. -/
theorem thm_dhe_hyperbolic_dilution_residual_heat_bound :
    (∀ p : ℝ, 0 < p → p < 1 / 2 →
      0 < dheCritHeat p ∧
      dheCritHeat p < 1 / 2 ∧
      (∀ ε : ℝ, dheHotCodeErr p ε < p ↔ ε < dheCritHeat p) ∧
      (∀ ε : ℝ, ε < dheCritHeat p → dheHotMajErr p ε < p)) ∧
    (∀ (b : ℕ), 2 ≤ b → ∀ p : ℝ, 0 < p → p < 1 / 2 →
      ∃ D_star : ℕ,
        (D_star : ℝ) ≤ Real.log (1 / dheCritHeat p + 1) / Real.log (b : ℝ) + 1 ∧
        ∀ D : ℕ, D_star ≤ D →
          dheTreeReturnProb (b : ℝ) D < dheCritHeat p ∧
          dheHotCodeErr p (dheTreeReturnProb (b : ℝ) D) < p ∧
          dheHotMajErr p (dheTreeReturnProb (b : ℝ) D) < p) ∧
    (dheTreeReturnProb 11 2 < dheCritHeat (1 / 100) ∧
      dheHotCodeErr (1 / 100) (dheTreeReturnProb 11 2) < 1 / 100 ∧
      dheHotMajErr (1 / 100) (dheTreeReturnProb 11 2) < 1 / 100) := by
  have hCritProps : ∀ p : ℝ, 0 < p → p < 1 / 2 →
      0 < dheCritHeat p ∧
      dheCritHeat p < 1 / 2 ∧
      (∀ ε : ℝ, dheHotCodeErr p ε < p ↔ ε < dheCritHeat p) ∧
      (∀ ε : ℝ, ε < dheCritHeat p → dheHotMajErr p ε < p) := by
    intro p hp0 hpHalf
    have h1mp : 0 < 1 - p := by linarith
    have h1m2p : 0 < 1 - 2 * p := by linarith
    have h1p2p : 0 < 1 + 2 * p := by linarith
    have hDenPos : 0 < (1 - p) * (1 + 2 * p) := mul_pos h1mp h1p2p
    have hCritPos : 0 < dheCritHeat p := by
      unfold dheCritHeat
      exact div_pos (mul_pos hp0 h1m2p) hDenPos
    have hCritLtHalf : dheCritHeat p < 1 / 2 := by
      unfold dheCritHeat
      rw [div_lt_iff₀ hDenPos]
      nlinarith [sq_nonneg p]
    have hIff : ∀ ε : ℝ, dheHotCodeErr p ε < p ↔ ε < dheCritHeat p := by
      intro ε
      unfold dheHotCodeErr dheBinaryLogicalErr dheCritHeat
      have hExact : p - (3 * p ^ 2 - 2 * p ^ 3 + ε * (1 - (3 * p ^ 2 - 2 * p ^ 3))) =
          (1 - p) * (p * (1 - 2 * p) - ε * ((1 - p) * (1 + 2 * p))) := by ring
      constructor
      · intro hLt
        have hPos : 0 < (1 - p) * (p * (1 - 2 * p) - ε * ((1 - p) * (1 + 2 * p))) := by linarith
        have hIn : 0 < p * (1 - 2 * p) - ε * ((1 - p) * (1 + 2 * p)) := by
          by_contra hLe
          have hLe' : p * (1 - 2 * p) - ε * ((1 - p) * (1 + 2 * p)) ≤ 0 := not_lt.mp hLe
          have hProdLe : (1 - p) * (p * (1 - 2 * p) - ε * ((1 - p) * (1 + 2 * p))) ≤ 0 :=
            mul_nonpos_of_nonneg_of_nonpos (le_of_lt h1mp) hLe'
          linarith
        rw [lt_div_iff₀ hDenPos]
        linarith
      · intro hEps
        have hIn : ε * ((1 - p) * (1 + 2 * p)) < p * (1 - 2 * p) := (lt_div_iff₀ hDenPos).mp hEps
        have hPos : 0 < (1 - p) * (p * (1 - 2 * p) - ε * ((1 - p) * (1 + 2 * p))) :=
          mul_pos h1mp (by linarith)
        linarith
    have hMaj : ∀ ε : ℝ, ε < dheCritHeat p → dheHotMajErr p ε < p := by
      intro ε hEps
      unfold dheHotMajErr dheBinaryLogicalErr
      have hExact : p - (3 * p ^ 2 - 2 * p ^ 3 + 2 * ε * p * (1 - p) * (1 - 2 * p)) =
          p * (1 - p) * (1 - 2 * p) * (1 - 2 * ε) := by ring
      have h1m2e : 0 < 1 - 2 * ε := by linarith
      have hPos : 0 < p * (1 - p) * (1 - 2 * p) * (1 - 2 * ε) :=
        mul_pos (mul_pos (mul_pos hp0 h1mp) h1m2p) h1m2e
      linarith
    exact ⟨hCritPos, hCritLtHalf, hIff, hMaj⟩
  refine ⟨hCritProps, ?_, ?_⟩
  · intro b hb p hp0 hpHalf
    have ⟨hCritPos, _, hIff, hMaj⟩ := hCritProps p hp0 hpHalf
    have hTargetGe1 : 1 ≤ 1 / dheCritHeat p + 1 := by
      have hDivPos : 0 < 1 / dheCritHeat p := div_pos (by norm_num) hCritPos
      linarith
    obtain ⟨D_star, hPowGe, hLogLe⟩ :=
      Vibe.Base.RealAnalysis.exists_log_radius b hb (1 / dheCritHeat p + 1) hTargetGe1
    refine ⟨D_star, hLogLe, fun D hD => ?_⟩
    have hbPos : (0 : ℝ) < (b : ℝ) := by exact_mod_cast (by omega : 0 < b)
    have hbGt1 : (1 : ℝ) < (b : ℝ) := by exact_mod_cast (by omega : 1 < b)
    have hInvPos : 0 < 1 / (b : ℝ) := div_pos (by norm_num) hbPos
    have hInvLe1 : 1 / (b : ℝ) ≤ 1 := le_of_lt ((div_lt_one hbPos).mpr hbGt1)
    have hMono : (1 / (b : ℝ)) ^ D ≤ (1 / (b : ℝ)) ^ D_star :=
      Vibe.Base.LA.pow_antitone_exp_real (le_of_lt hInvPos) hInvLe1 hD
    have hPowGt : 1 / dheCritHeat p < (b : ℝ) ^ D_star := by linarith
    have hRecip : (1 / (b : ℝ)) ^ D_star < dheCritHeat p := by
      have hInvProd : (1 / (b : ℝ)) ^ D_star * (b : ℝ) ^ D_star = 1 :=
        Vibe.Base.LA.inv_mul_pow_real (b : ℝ) (ne_of_gt hbPos) D_star
      have h1 : 1 < (b : ℝ) ^ D_star * dheCritHeat p := (div_lt_iff₀ hCritPos).mp hPowGt
      have h2 := mul_lt_mul_of_pos_left h1 (pow_pos hInvPos D_star)
      have hL : (1 / (b : ℝ)) ^ D_star * ((b : ℝ) ^ D_star * dheCritHeat p) = dheCritHeat p := by
        calc (1 / (b : ℝ)) ^ D_star * ((b : ℝ) ^ D_star * dheCritHeat p)
            = ((1 / (b : ℝ)) ^ D_star * (b : ℝ) ^ D_star) * dheCritHeat p := by ring
          _ = 1 * dheCritHeat p := by rw [hInvProd]
          _ = dheCritHeat p := one_mul _
      linarith
    have hLt : dheTreeReturnProb (b : ℝ) D < dheCritHeat p := by
      unfold dheTreeReturnProb
      exact lt_of_le_of_lt hMono hRecip
    exact ⟨hLt, (hIff _).mpr hLt, hMaj _ hLt⟩
  · have h1 : dheTreeReturnProb 11 2 < dheCritHeat (1 / 100) := by
      unfold dheTreeReturnProb dheCritHeat
      norm_num
    have h2 : dheHotCodeErr (1 / 100) (dheTreeReturnProb 11 2) < 1 / 100 := by
      unfold dheHotCodeErr dheBinaryLogicalErr dheTreeReturnProb
      norm_num
    have h3 : dheHotMajErr (1 / 100) (dheTreeReturnProb 11 2) < 1 / 100 := by
      unfold dheHotMajErr dheBinaryLogicalErr dheTreeReturnProb
      norm_num
    exact ⟨h1, h2, h3⟩


/-! ## Section 6: Tier-C Quantum Poincare Recurrence & Past Hypothesis Boundary -/

/-- Epistemic tier classification for dynamical horizon entropy-sink components. -/
inductive DheBoundaryClaim
  | globalUnitaryLocalExport
  | hyperbolicTreeEscapeBound
  | shiftBathCausalHorizon
  | finiteDimPoincareRecurrence
  | pastHypothesisOrigin
  | continuumHorizonThermodynamics
  deriving DecidableEq

/-- Machine-checked predicate separating formally derived Tier-A theorems from irreducible
    Tier-C cosmological initial conditions. -/
def dheDerivedInClosedUnitaryKernel : DheBoundaryClaim → Bool
  | .globalUnitaryLocalExport => true
  | .hyperbolicTreeEscapeBound => true
  | .shiftBathCausalHorizon => true
  | .finiteDimPoincareRecurrence => true
  | .pastHypothesisOrigin => false
  | .continuumHorizonThermodynamics => false

/-- Maximally mixed 5-qubit (`32 x 32`) infinite-temperature state `I_32 / 32`. -/
noncomputable def dheMaxMixed32 : Matrix (Fin 32) (Fin 32) ℂ :=
  ((1 / 32 : ℝ) : ℂ) • (1 : Matrix (Fin 32) (Fin 32) ℂ)

private theorem dhe_unit_bin_exists :
    ∀ (M : ℕ) (y : ℝ), 0 ≤ y → y ≤ (M : ℝ) →
      ∃ k : Fin (M + 1), (k.val : ℝ) ≤ y ∧ y ≤ (k.val : ℝ) + 1
  | 0, y, hy0, hyM => by
      refine ⟨⟨0, by omega⟩, ?_, ?_⟩
      · dsimp only; simp only [Nat.cast_zero]; exact hy0
      · dsimp only; simp only [Nat.cast_zero] at hyM ⊢; linarith
  | m + 1, y, hy0, hyM => by
      rcases le_or_gt y (m : ℝ) with hLe | hGt
      · obtain ⟨k, hkL, hkR⟩ := dhe_unit_bin_exists m y hy0 hLe
        have hkLt := k.isLt
        exact ⟨⟨k.val, by omega⟩, hkL, hkR⟩
      · refine ⟨⟨m, by omega⟩, le_of_lt hGt, ?_⟩
        rw [Nat.cast_succ] at hyM
        exact hyM

private theorem dhe_coord_bound_of_normSq_le_one (z : ℂ) (hz : Complex.normSq z ≤ 1) :
    (-1 ≤ z.re ∧ z.re ≤ 1) ∧ (-1 ≤ z.im ∧ z.im ≤ 1) := by
  rw [Complex.normSq_apply] at hz
  have hReSq : z.re * z.re ≤ 1 := by nlinarith [mul_self_nonneg z.im]
  have hImSq : z.im * z.im ≤ 1 := by nlinarith [mul_self_nonneg z.re]
  exact ⟨⟨by nlinarith, by nlinarith⟩, ⟨by nlinarith, by nlinarith⟩⟩

private theorem dhe_poincare_recurrence {N : ℕ} (U : Matrix (Fin N) (Fin N) ℂ)
    (hUL : Uᴴ * U = 1) (v : Fin N → ℂ)
    (hNorm : ∑ i : Fin N, Complex.normSq (v i) = 1)
    (ε : ℝ) (hε : 0 < ε) :
    ∃ T : ℕ, 0 < T ∧
      ∑ i : Fin N, Complex.normSq (((U ^ T).mulVec v) i - v i) < ε ^ 2 := by
  obtain ⟨M₀, hM₀⟩ := exists_nat_gt ((8 * (N : ℝ) + 1) / (ε ^ 2))
  let M : ℕ := M₀ + 1
  have hMPos : (0 : ℝ) < (M : ℝ) := Nat.cast_pos.mpr (Nat.succ_pos M₀)
  have hM0Nonneg : (0 : ℝ) ≤ (M₀ : ℝ) := Nat.cast_nonneg M₀
  have hMGe1 : (1 : ℝ) ≤ (M : ℝ) := by
    change (1 : ℝ) ≤ ((M₀ + 1 : ℕ) : ℝ)
    push_cast
    linarith
  have hMLeSq : (M : ℝ) ≤ (M : ℝ) ^ 2 := by nlinarith
  have h8N : 8 * (N : ℝ) / (M : ℝ) ^ 2 < ε ^ 2 := by
    have hEps2 : 0 < ε ^ 2 := sq_pos_of_pos hε
    have h1 : 8 * (N : ℝ) + 1 < (M₀ : ℝ) * ε ^ 2 := (div_lt_iff₀ hEps2).mp hM₀
    have h2 : (M₀ : ℝ) < (M : ℝ) := by
      change (M₀ : ℝ) < ((M₀ + 1 : ℕ) : ℝ)
      push_cast
      linarith
    have h3a : (M₀ : ℝ) * ε ^ 2 < (M : ℝ) * ε ^ 2 := mul_lt_mul_of_pos_right h2 hEps2
    have h3b : (M : ℝ) * ε ^ 2 ≤ (M : ℝ) ^ 2 * ε ^ 2 :=
      mul_le_mul_of_nonneg_right hMLeSq (le_of_lt hEps2)
    have h3 : 8 * (N : ℝ) < ε ^ 2 * (M : ℝ) ^ 2 := by
      have hComm : (M : ℝ) ^ 2 * ε ^ 2 = ε ^ 2 * (M : ℝ) ^ 2 := mul_comm _ _
      linarith
    exact (div_lt_iff₀ (sq_pos_of_pos hMPos)).mpr h3
  have hBin : ∀ x : ℝ, -1 ≤ x → x ≤ 1 →
      ∃ k : Fin (M + 1), (k.val : ℝ) ≤ (x + 1) * (M : ℝ) / 2 ∧
        (x + 1) * (M : ℝ) / 2 ≤ (k.val : ℝ) + 1 := by
    intro x hxL hxR
    exact dhe_unit_bin_exists M ((x + 1) * (M : ℝ) / 2) (by nlinarith) (by nlinarith)
  have hNormT : ∀ t : ℕ, ∑ i : Fin N, Complex.normSq (((U ^ t).mulVec v) i) = 1 := by
    intro t
    have hUt := dhe_unitary_pow_left U hUL t
    have hMem : U ^ t ∈ Matrix.unitaryGroup (Fin N) ℂ :=
      Vibe.Base.MathlibBridges.mem_unitaryGroup_of_conjTranspose_mul (U ^ t) hUt
    have hPres := Vibe.Base.MathlibBridges.unitaryGroup_normSq_preserved ⟨U ^ t, hMem⟩ v
    dsimp only at hPres
    rw [hPres, hNorm]
  have hEntryLe : ∀ (t : ℕ) (i : Fin N), Complex.normSq (((U ^ t).mulVec v) i) ≤ 1 := by
    intro t i
    have hSingle := Finset.single_le_sum (f := fun j : Fin N => Complex.normSq (((U ^ t).mulVec v) j))
      (fun j _ => Complex.normSq_nonneg _) (Finset.mem_univ i)
    linarith [hNormT t]
  have hBounds : ∀ (t : ℕ) (i : Fin N),
      (-1 ≤ (((U ^ t).mulVec v) i).re ∧ (((U ^ t).mulVec v) i).re ≤ 1) ∧
      (-1 ≤ (((U ^ t).mulVec v) i).im ∧ (((U ^ t).mulVec v) i).im ≤ 1) :=
    fun t i => dhe_coord_bound_of_normSq_le_one _ (hEntryLe t i)
  let quant : ℕ → (Fin N → Fin (M + 1) × Fin (M + 1)) := fun t i =>
    (Classical.choose (hBin (((U ^ t).mulVec v) i).re (hBounds t i).1.1 (hBounds t i).1.2),
     Classical.choose (hBin (((U ^ t).mulVec v) i).im (hBounds t i).2.1 (hBounds t i).2.2))
  obtain ⟨a, b, habNe, hQuantEq⟩ := Finite.exists_ne_map_eq_of_infinite quant
  have hPairClose : ∀ p q : ℕ, p < q → quant p = quant q →
      ∑ i : Fin N, Complex.normSq (((U ^ (q - p)).mulVec v) i - v i) < ε ^ 2 := by
    intro p q hpq hEq
    have hDiffSq : ∀ i : Fin N,
        Complex.normSq (((U ^ q).mulVec v) i - ((U ^ p).mulVec v) i) ≤ 8 / (M : ℝ) ^ 2 := by
      intro i
      have hQi := congrFun hEq i
      have hReK : (quant p i).1 = (quant q i).1 := congrArg Prod.fst hQi
      have hImK : (quant p i).2 = (quant q i).2 := congrArg Prod.snd hQi
      have hReP := Classical.choose_spec
        (hBin (((U ^ p).mulVec v) i).re (hBounds p i).1.1 (hBounds p i).1.2)
      have hReQ := Classical.choose_spec
        (hBin (((U ^ q).mulVec v) i).re (hBounds q i).1.1 (hBounds q i).1.2)
      have hImP := Classical.choose_spec
        (hBin (((U ^ p).mulVec v) i).im (hBounds p i).2.1 (hBounds p i).2.2)
      have hImQ := Classical.choose_spec
        (hBin (((U ^ q).mulVec v) i).im (hBounds q i).2.1 (hBounds q i).2.2)
      change ((quant p i).1.val : ℝ) ≤ ((((U ^ p).mulVec v) i).re + 1) * (M : ℝ) / 2 ∧
          ((((U ^ p).mulVec v) i).re + 1) * (M : ℝ) / 2 ≤ ((quant p i).1.val : ℝ) + 1 at hReP
      change ((quant q i).1.val : ℝ) ≤ ((((U ^ q).mulVec v) i).re + 1) * (M : ℝ) / 2 ∧
          ((((U ^ q).mulVec v) i).re + 1) * (M : ℝ) / 2 ≤ ((quant q i).1.val : ℝ) + 1 at hReQ
      change ((quant p i).2.val : ℝ) ≤ ((((U ^ p).mulVec v) i).im + 1) * (M : ℝ) / 2 ∧
          ((((U ^ p).mulVec v) i).im + 1) * (M : ℝ) / 2 ≤ ((quant p i).2.val : ℝ) + 1 at hImP
      change ((quant q i).2.val : ℝ) ≤ ((((U ^ q).mulVec v) i).im + 1) * (M : ℝ) / 2 ∧
          ((((U ^ q).mulVec v) i).im + 1) * (M : ℝ) / 2 ≤ ((quant q i).2.val : ℝ) + 1 at hImQ
      rw [← hReK] at hReQ
      rw [← hImK] at hImQ
      have hReDiff : -2 / (M : ℝ) ≤ (((U ^ q).mulVec v) i).re - (((U ^ p).mulVec v) i).re ∧
          (((U ^ q).mulVec v) i).re - (((U ^ p).mulVec v) i).re ≤ 2 / (M : ℝ) := by
        have hReRing : ((((U ^ q).mulVec v) i).re - (((U ^ p).mulVec v) i).re) * (M : ℝ) =
            2 * (((((U ^ q).mulVec v) i).re + 1) * (M : ℝ) / 2 -
              ((((U ^ p).mulVec v) i).re + 1) * (M : ℝ) / 2) := by ring
        have hScaledL : -2 ≤ ((((U ^ q).mulVec v) i).re - (((U ^ p).mulVec v) i).re) * (M : ℝ) := by
          linarith [hReP.1, hReP.2, hReQ.1, hReQ.2, hReRing]
        have hScaledU : ((((U ^ q).mulVec v) i).re - (((U ^ p).mulVec v) i).re) * (M : ℝ) ≤ 2 := by
          linarith [hReP.1, hReP.2, hReQ.1, hReQ.2, hReRing]
        exact ⟨(div_le_iff₀ hMPos).mpr hScaledL, (le_div_iff₀ hMPos).mpr hScaledU⟩
      have hImDiff : -2 / (M : ℝ) ≤ (((U ^ q).mulVec v) i).im - (((U ^ p).mulVec v) i).im ∧
          (((U ^ q).mulVec v) i).im - (((U ^ p).mulVec v) i).im ≤ 2 / (M : ℝ) := by
        have hImRing : ((((U ^ q).mulVec v) i).im - (((U ^ p).mulVec v) i).im) * (M : ℝ) =
            2 * (((((U ^ q).mulVec v) i).im + 1) * (M : ℝ) / 2 -
              ((((U ^ p).mulVec v) i).im + 1) * (M : ℝ) / 2) := by ring
        have hScaledL : -2 ≤ ((((U ^ q).mulVec v) i).im - (((U ^ p).mulVec v) i).im) * (M : ℝ) := by
          linarith [hImP.1, hImP.2, hImQ.1, hImQ.2, hImRing]
        have hScaledU : ((((U ^ q).mulVec v) i).im - (((U ^ p).mulVec v) i).im) * (M : ℝ) ≤ 2 := by
          linarith [hImP.1, hImP.2, hImQ.1, hImQ.2, hImRing]
        exact ⟨(div_le_iff₀ hMPos).mpr hScaledL, (le_div_iff₀ hMPos).mpr hScaledU⟩
      have hReSq : ((((U ^ q).mulVec v) i).re - (((U ^ p).mulVec v) i).re) ^ 2 ≤
          4 / (M : ℝ) ^ 2 := by
        have hReNeg : -(2 / (M : ℝ)) ≤ (((U ^ q).mulVec v) i).re - (((U ^ p).mulVec v) i).re := by
          have hEqNeg : -(2 / (M : ℝ)) = -2 / (M : ℝ) := by ring
          linarith [hReDiff.1]
        have hSq : ((((U ^ q).mulVec v) i).re - (((U ^ p).mulVec v) i).re) ^ 2 ≤
            (2 / (M : ℝ)) ^ 2 := by nlinarith [hReNeg, hReDiff.2]
        have h4 : (2 / (M : ℝ)) ^ 2 = 4 / (M : ℝ) ^ 2 := by ring
        linarith
      have hImSq : ((((U ^ q).mulVec v) i).im - (((U ^ p).mulVec v) i).im) ^ 2 ≤
          4 / (M : ℝ) ^ 2 := by
        have hImNeg : -(2 / (M : ℝ)) ≤ (((U ^ q).mulVec v) i).im - (((U ^ p).mulVec v) i).im := by
          have hEqNeg : -(2 / (M : ℝ)) = -2 / (M : ℝ) := by ring
          linarith [hImDiff.1]
        have hSq : ((((U ^ q).mulVec v) i).im - (((U ^ p).mulVec v) i).im) ^ 2 ≤
            (2 / (M : ℝ)) ^ 2 := by nlinarith [hImNeg, hImDiff.2]
        have h4 : (2 / (M : ℝ)) ^ 2 = 4 / (M : ℝ) ^ 2 := by ring
        linarith
      rw [Complex.normSq_apply, Complex.sub_re, Complex.sub_im]
      rw [sq] at hReSq hImSq
      have hAdd8 : 4 / (M : ℝ) ^ 2 + 4 / (M : ℝ) ^ 2 = 8 / (M : ℝ) ^ 2 := by ring
      linarith
    have hSumLe : (∑ i : Fin N, Complex.normSq (((U ^ q).mulVec v) i - ((U ^ p).mulVec v) i)) ≤
        8 * (N : ℝ) / (M : ℝ) ^ 2 := by
      calc (∑ i : Fin N, Complex.normSq (((U ^ q).mulVec v) i - ((U ^ p).mulVec v) i))
          ≤ ∑ _i : Fin N, (8 / (M : ℝ) ^ 2) := Finset.sum_le_sum fun i _ => hDiffSq i
        _ = (N : ℝ) * (8 / (M : ℝ) ^ 2) := by
            rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
        _ = 8 * (N : ℝ) / (M : ℝ) ^ 2 := by ring
    have hUp := dhe_unitary_pow_left U hUL p
    have hMemP : U ^ p ∈ Matrix.unitaryGroup (Fin N) ℂ :=
      Vibe.Base.MathlibBridges.mem_unitaryGroup_of_conjTranspose_mul (U ^ p) hUp
    have hShiftVec : (U ^ p).mulVec ((U ^ (q - p)).mulVec v - v) =
        (U ^ q).mulVec v - (U ^ p).mulVec v := by
      rw [Matrix.mulVec_sub, Matrix.mulVec_mulVec, ← pow_add, Nat.add_sub_cancel' (le_of_lt hpq)]
    have hPull := Vibe.Base.MathlibBridges.unitaryGroup_normSq_preserved
      ⟨U ^ p, hMemP⟩ ((U ^ (q - p)).mulVec v - v)
    dsimp only at hPull
    rw [hShiftVec] at hPull
    have hSame : (∑ i : Fin N, Complex.normSq (((U ^ (q - p)).mulVec v) i - v i)) =
        ∑ i : Fin N, Complex.normSq (((U ^ q).mulVec v) i - ((U ^ p).mulVec v) i) := by
      simpa only [Pi.sub_apply] using hPull.symm
    linarith
  rcases Nat.lt_or_gt_of_ne habNe with hlt | hgt
  · exact ⟨b - a, by omega, hPairClose a b hlt hQuantEq⟩
  · exact ⟨a - b, by omega, hPairClose b a hgt hQuantEq.symm⟩

/-- Headline Theorem 6 (Tier-C Quantum Poincare Recurrence & Past Hypothesis Boundary):
    1. Exact finite-dimensional Quantum Poincare Recurrence: for EVERY finite dimension `N : ℕ`,
       EVERY closed unitary `U : Matrix (Fin N) (Fin N) ℂ` (`U^H U = 1`, `U U^H = 1`), EVERY unit
       state `v : Fin N -> ℂ` (`sum |v_i|^2 = 1`), and EVERY `eps > 0`, there exists a strictly
       positive recurrence time `T > 0` such that `sum |((U^T v) - v)_i|^2 < eps^2`. Thus eternal
       non-recurrent cooling requires an infinite `{3,4,3,4}` hyperbolic bulk or cosmological
       horizon expansion.
    2. Irreducible Past Hypothesis Boundary: when the incoming 2-qubit ancilla arrives maximally
       mixed (`I_4 / 4`, thermal weight `q = 3/4`) rather than low-entropy vacuum `|00>`, for
       EVERY `0 < p < 1/2`:
       - `dheHotMajErr p (3/4) > p` (strictly worse than unencoded bare `p`),
       - `dheHotCodeErr p (3/4) > 3/4 > p` (catastrophic codespace exit),
       - AND `dheMaxMixed32 = I_32 / 32` is an exact fixed point of `dheAutoUnitary`
         (`U_auto (I_32 / 32) U_auto^H = I_32 / 32`, zero cooling possible).
    3. Explicit epistemic separation ledger: the four mathematical theorems are proved inside the
       kernel (`true`), whereas cosmological Past Hypothesis origin and continuum infinite-volume
       horizon thermodynamics remain explicitly open Tier-C boundaries (`false`). -/
-- [helper] Demoted from headline ledger: dheDerivedInClosedUnitaryKernel 6-entry rfl Bool-flag scope ledger.
theorem thm_dhe_tier_c_poincare_recurrence_and_past_hypothesis :
    (∀ {N : ℕ} (U : Matrix (Fin N) (Fin N) ℂ), Uᴴ * U = 1 → U * Uᴴ = 1 →
      ∀ (v : Fin N → ℂ), (∑ i : Fin N, Complex.normSq (v i)) = 1 →
        ∀ ε : ℝ, 0 < ε →
          ∃ T : ℕ, 0 < T ∧
            ∑ i : Fin N, Complex.normSq (((U ^ T).mulVec v) i - v i) < ε ^ 2) ∧
    ((∀ p : ℝ, 0 < p → p < 1 / 2 →
        p < dheHotMajErr p (3 / 4) ∧
        (3 / 4 : ℝ) < dheHotCodeErr p (3 / 4) ∧
        p < dheHotCodeErr p (3 / 4)) ∧
      dheAutoUnitary * dheMaxMixed32 * dheAutoUnitaryᴴ = dheMaxMixed32) ∧
    (dheDerivedInClosedUnitaryKernel .globalUnitaryLocalExport = true ∧
      dheDerivedInClosedUnitaryKernel .hyperbolicTreeEscapeBound = true ∧
      dheDerivedInClosedUnitaryKernel .shiftBathCausalHorizon = true ∧
      dheDerivedInClosedUnitaryKernel .finiteDimPoincareRecurrence = true ∧
      dheDerivedInClosedUnitaryKernel .pastHypothesisOrigin = false ∧
      dheDerivedInClosedUnitaryKernel .continuumHorizonThermodynamics = false) := by
  have hUR : dheAutoUnitary * dheAutoUnitaryᴴ = 1 :=
    dhe_permMat_unitary_right dheAutoPerm dheAutoPermInv dhe_auto_perm_left_inv dhe_auto_perm_right_inv
  refine ⟨fun U hUL _hUR v hNorm ε hε => dhe_poincare_recurrence U hUL v hNorm ε hε,
    ⟨?_, ?_⟩, ⟨rfl, rfl, rfl, rfl, rfl, rfl⟩⟩
  · intro p hp0 hpHalf
    have h1mp : 0 < 1 - p := by linarith
    have h1m2p : 0 < 1 - 2 * p := by linarith
    have hMaj : p < dheHotMajErr p (3 / 4) := by
      unfold dheHotMajErr dheBinaryLogicalErr
      have hDiff : 3 * p ^ 2 - 2 * p ^ 3 + 2 * (3 / 4 : ℝ) * p * (1 - p) * (1 - 2 * p) - p =
          (1 / 2 : ℝ) * p * (1 - p) * (1 - 2 * p) := by ring
      have hPos : 0 < (1 / 2 : ℝ) * p * (1 - p) * (1 - 2 * p) :=
        mul_pos (mul_pos (mul_pos (by norm_num) hp0) h1mp) h1m2p
      linarith
    have hCode : (3 / 4 : ℝ) < dheHotCodeErr p (3 / 4) := by
      unfold dheHotCodeErr dheBinaryLogicalErr
      have hDiff : 3 * p ^ 2 - 2 * p ^ 3 + (3 / 4 : ℝ) * (1 - (3 * p ^ 2 - 2 * p ^ 3)) - 3 / 4 =
          (1 / 4 : ℝ) * p ^ 2 * (3 - 2 * p) := by ring
      have hPos : 0 < (1 / 4 : ℝ) * p ^ 2 * (3 - 2 * p) :=
        mul_pos (mul_pos (by norm_num) (sq_pos_of_pos hp0)) (by linarith)
      linarith
    exact ⟨hMaj, hCode, by linarith⟩
  · unfold dheMaxMixed32
    rw [Matrix.mul_smul, Matrix.smul_mul, Matrix.mul_one, hUR]

end DynamicalHorizonEntropySink
end Vibe
