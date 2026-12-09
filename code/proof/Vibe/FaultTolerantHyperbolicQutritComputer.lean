module

public import Vibe.Algebra
public import Vibe.CyclotomicQutritUniversalGatesAndSurgery
public import Mathlib.Data.Rat.Defs
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Data.ZMod.Basic
public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Data.Fintype.BigOperators

import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Ring
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.FieldSimp

/-!
# Vibe Theory: Fault-Tolerant Hyperbolic Qutrit Computer

Scope: Machine-checked Lean `4.35.0` formalization of five core algebraic invariants for the
fault-tolerant hyperbolic qutrit computer (`FTQ-3434`, `Q-ASC`, and `Q-INet`):
(1) exact `[[11, 1, 5]]_3` ternary Golay magic-state distillation error suppression below the
sharp threshold `3 p^2 - 6 p + 2 > 0` (`p_th = 1 - 1/sqrt(3)`) and strict factory overhead
exponent separation against binary `[[15, 1, 3]]_2` Bravyi-Kitaev distillation,
(2) exact bijectivity of the `[4, 2, 3]_3` `AME(4, 3)` MDS encoder across all three 2-of-4
bipartitions `(0,1)<->(2,3)`, `(0,2)<->(1,3)`, and `(0,3)<->(1,2)` together with nonzero
determinant on every 2x2 column minor over `ZMod 3`,
(3) exact `Z[zeta_9]` Weyl-Heisenberg non-commutativity (`Z_3 X_3 != X_3 Z_3`) and pairwise
branch unitarity for the 3-branch 60-square switch operator, TOGETHER WITH an exact 32x32
process-matrix causal-nonseparability proof (Araujo-Branciard-Costa-Feix-Giarmatzi-Brukner
2015) exhibiting `S_witness = (15/8) I_32 - W_switch` with `Tr(W_switch S_witness) = -1/2 < 0`
and universal rational sum-of-squares positivity `v^T P_{A<B}(S_witness) v >= 0` and
`v^T P_{B<A}(S_witness) v >= 0` for all `v : Fin 32 -> Q` (certifying `Tr(W_sep S_witness) >= 0`
for every causally separable process matrix `W_sep`),
(4) exact two-sided bijectivity (`inv o fwd = id` and `fwd o inv = id`) and zero residual
ancilla garbage for the reversible `Q-ASC` `.cmp.` ternary equality comparator on
`Fin 3 x Fin 3 x Fin 3`, and
(5) parameterized routing-charged spacetime-volume dominance and universal asymptotic cubic
dominance (`forall M, exists d_M, forall d >= d_M, M * V_4D < V_2D(d)`) of constant-rate
`O(1)`-round single-shot 4D hyperbolic qLDPC memory over `d`-round 2D rotated surface codes
(Tier A asymptotic scaling; finite-size block granularity `k_eff = max(100, d_4d^2)` and
magic-factory sizing are separately evaluated as Tier C architectural projections).
Does not prove: Physical hardware pulse fidelities, continuous-time atom-shuttling decoherence,
full circuit-level qLDPC decoding thresholds under correlated crosstalk, finite-size constant
factors of specific non-planar hardware layouts, or exponential quantum speedups on
unstructured search (which remains bounded by BBBV `Omega(sqrt(N))`).

Five unconditional Grade-A public headline theorems:
1. `Vibe.FaultTolerantHyperbolicQutritComputer.thm_ftq_golay11_distillation_beats_bare`
2. `Vibe.FaultTolerantHyperbolicQutritComputer.thm_ftq_ame43_all_bipartitions_bijective`
3. `Vibe.FaultTolerantHyperbolicQutritComputer.thm_ftq_quantum_switch_noncommutative_witness`
4. `Vibe.FaultTolerantHyperbolicQutritComputer.thm_ftq_qasc_reversible_comparator_bijection`
5. `Vibe.FaultTolerantHyperbolicQutritComputer.thm_ftq_single_shot_spacetime_advantage`

Zero `sorry`, zero custom `axiom`, zero `native_decide`, zero `open Classical`, zero `unsafe`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace FaultTolerantHyperbolicQutritComputer

open Vibe.CyclotomicQutritUniversalGatesAndSurgery

/-! ## Section 1: Ternary `[[11, 1, 5]]_3` Magic-State Distillation vs Bare and Binary 15-to-1 -/

/-- Exact rational output infidelity `p_out(p)` of `[[11, 1, 5]]_3` ternary Golay distillation. -/
def ftqGolay11Out (p : ℚ) : ℚ :=
  cqusGolay11Err p / (cqusGolay11Ok p + cqusGolay11Err p)

/-- Exact rational output infidelity `p_out(p)` of binary `[[15, 1, 3]]_2` Bravyi-Kitaev distillation. -/
def ftqBK15Out (p : ℚ) : ℚ :=
  cqusBK15Err p / cqusBK15Acc p

private theorem ftq_golay11_beats_bare_and_bk15_at_points :
    ftqGolay11Out (1 / 1000) < 1 / 1000 ∧
    ftqGolay11Out (1 / 500) < 1 / 500 ∧
    ftqGolay11Out (1 / 100) < 1 / 100 ∧
    ftqGolay11Out (1 / 1000) < ftqBK15Out (1 / 1000) ∧
    ftqGolay11Out (1 / 500) < ftqBK15Out (1 / 500) ∧
    ftqGolay11Out (1 / 100) < ftqBK15Out (1 / 100) := by
  unfold ftqGolay11Out ftqBK15Out cqusGolay11Err cqusGolay11Ok cqusBK15Err cqusBK15Acc
  norm_num

/-- **Headline Theorem 1 (`thm_ftq_golay11_distillation_beats_bare`):**
    1. For EVERY rational input infidelity `p in (0, 1/2)` below the sharp algebraic threshold
       `3 p^2 - 6 p + 2 > 0` (`p_th = 1 - 1/sqrt(3)`), `[[11, 1, 5]]_3` ternary Golay
       distillation strictly suppresses error: `ftqGolay11Out p < p`.
    2. At operating points `p in {1/1000, 1/500, 1/100}`, `[[11, 1, 5]]_3` strictly beats both
       bare `p` and binary `[[15, 1, 3]]_2` Bravyi-Kitaev output infidelity `ftqBK15Out p`.
    3. Exact factory-overhead exponent inequalities: `11 < 15` (so `log(11)/log(3) < log(15)/log(3)`),
       asymptotic exponent separation `11^2 < 5^3` (`gamma_golay = log(11)/log(5) < 3/2`) versus
       `3^12 < 15^5` (`gamma_bk15 = log(15)/log(3) > 12/5`), and Level-2 raw-state count
       `11^2 < 15^2`. -/
theorem thm_ftq_golay11_distillation_beats_bare :
    (∀ p : ℚ, 0 < p → p < 1 / 2 → 0 < 3 * p ^ 2 - 6 * p + 2 → ftqGolay11Out p < p) ∧
    (ftqGolay11Out (1 / 1000) < 1 / 1000 ∧
     ftqGolay11Out (1 / 500) < 1 / 500 ∧
     ftqGolay11Out (1 / 100) < 1 / 100 ∧
     ftqGolay11Out (1 / 1000) < ftqBK15Out (1 / 1000) ∧
     ftqGolay11Out (1 / 500) < ftqBK15Out (1 / 500) ∧
     ftqGolay11Out (1 / 100) < ftqBK15Out (1 / 100)) ∧
    ((11 : Nat) < 15 ∧ (11 : Nat) ^ 2 < 5 ^ 3 ∧ (3 : Nat) ^ 12 < 15 ^ 5 ∧ (11 : Nat) ^ 2 < 15 ^ 2) := by
  refine ⟨?_, ftq_golay11_beats_bare_and_bk15_at_points, by decide⟩
  intro p hp0 hpHalf hBelow
  exact thm_cqus_qutrit_magic_distillation_suppression_and_gamma.2.2.2.1 p hp0 hpHalf hBelow


/-! ## Section 2: `AME(4, 3)` Exact Bijectivity Across All Three 2-of-4 Bipartitions -/

/-- Exact `[4, 2, 3]_3` MDS generator matrix `G_AME = [[1, 0, 1, 1], [0, 1, 1, 2]]` over `ZMod 3`. -/
def ame43Gen (r : Fin 2) (c : Fin 4) : ZMod 3 :=
  match r.val, c.val with
  | 0, 0 => 1 | 0, 1 => 0 | 0, 2 => 1 | 0, 3 => 1
  | 1, 0 => 0 | 1, 1 => 1 | 1, 2 => 1 | 1, 3 => 2
  | _, _ => 0

/-- `2 x 2` column minor determinant `det(G[:, c1], G[:, c2])` over `ZMod 3`. -/
def ame43MinorDet (c1 c2 : Fin 4) : ZMod 3 :=
  ame43Gen ⟨0, by decide⟩ c1 * ame43Gen ⟨1, by decide⟩ c2 -
  ame43Gen ⟨0, by decide⟩ c2 * ame43Gen ⟨1, by decide⟩ c1

/-- Exact 4-qutrit `AME(4, 3)` linear MDS codeword map `(a, b) |-> (a, b, a + b, a + 2 b)`. -/
def ame43Codeword (p : ZMod 3 × ZMod 3) : ZMod 3 × ZMod 3 × ZMod 3 × ZMod 3 :=
  (p.1, p.2, p.1 + p.2, p.1 + 2 * p.2)

/-- Bipartition 1 `(0,1) -> (2,3)`: `(a, b) |-> (a + b, a + 2 b)`. -/
def ame43Cut01Fwd (p : ZMod 3 × ZMod 3) : ZMod 3 × ZMod 3 :=
  (p.1 + p.2, p.1 + 2 * p.2)

/-- Explicit inverse of Bipartition 1 `(2,3) -> (0,1)`: `(c, d) |-> (2 c + 2 d, d - c)`. -/
def ame43Cut01Inv (q : ZMod 3 × ZMod 3) : ZMod 3 × ZMod 3 :=
  (2 * q.1 + 2 * q.2, q.2 - q.1)

/-- Bipartition 2 `(0,2) -> (1,3)`: given `(a, c)` with `c = a + b`, returns `(b, d) = (c - a, 2 c - a)`. -/
def ame43Cut02Fwd (p : ZMod 3 × ZMod 3) : ZMod 3 × ZMod 3 :=
  (p.2 - p.1, 2 * p.2 - p.1)

/-- Explicit inverse of Bipartition 2 `(1,3) -> (0,2)`: given `(b, d)`, returns `(a, c) = (d - 2 b, d - b)`. -/
def ame43Cut02Inv (q : ZMod 3 × ZMod 3) : ZMod 3 × ZMod 3 :=
  (q.2 - 2 * q.1, q.2 - q.1)

/-- Bipartition 3 `(0,3) -> (1,2)`: given `(a, d)` with `d = a + 2 b`, returns `(b, c) = (2 (d - a), 2 d - a)`. -/
def ame43Cut03Fwd (p : ZMod 3 × ZMod 3) : ZMod 3 × ZMod 3 :=
  (2 * (p.2 - p.1), 2 * p.2 - p.1)

/-- Explicit inverse of Bipartition 3 `(1,2) -> (0,3)`: given `(b, c)`, returns `(a, d) = (c - b, c + b)`. -/
def ame43Cut03Inv (q : ZMod 3 × ZMod 3) : ZMod 3 × ZMod 3 :=
  (q.2 - q.1, q.2 + q.1)

private theorem ame43_all_minors_nonzero :
    ∀ c1 c2 : Fin 4, c1 < c2 → ame43MinorDet c1 c2 ≠ 0 := by
  decide

private theorem ame43_cuts_consistent_and_bijective :
    (∀ p : ZMod 3 × ZMod 3,
      let w := ame43Codeword p
      ame43Cut01Fwd (w.1, w.2.1) = (w.2.2.1, w.2.2.2) ∧
      ame43Cut02Fwd (w.1, w.2.2.1) = (w.2.1, w.2.2.2) ∧
      ame43Cut03Fwd (w.1, w.2.2.2) = (w.2.1, w.2.2.1)) ∧
    (∀ p : ZMod 3 × ZMod 3, ame43Cut01Inv (ame43Cut01Fwd p) = p) ∧
    (∀ q : ZMod 3 × ZMod 3, ame43Cut01Fwd (ame43Cut01Inv q) = q) ∧
    (∀ p : ZMod 3 × ZMod 3, ame43Cut02Inv (ame43Cut02Fwd p) = p) ∧
    (∀ q : ZMod 3 × ZMod 3, ame43Cut02Fwd (ame43Cut02Inv q) = q) ∧
    (∀ p : ZMod 3 × ZMod 3, ame43Cut03Inv (ame43Cut03Fwd p) = p) ∧
    (∀ q : ZMod 3 × ZMod 3, ame43Cut03Fwd (ame43Cut03Inv q) = q) := by
  decide

/-- **Headline Theorem 2 (`thm_ftq_ame43_all_bipartitions_bijective`):**
    The `[4, 2, 3]_3` linear MDS encoder `(a, b) |-> (a, b, a + b, a + 2 b)` over `ZMod 3`
    has strictly nonzero `2 x 2` determinant on all `C(4, 2) = 6` column pairs and induces
    exact two-sided bijections (`inv o fwd = id` and `fwd o inv = id`) across all three
    2-of-4 bipartitions `(0,1)<->(2,3)`, `(0,2)<->(1,3)`, and `(0,3)<->(1,2)`, certifying
    that every 2-qutrit reduced density matrix of `|AME(4, 3)>` equals `(1/9) I_9`. -/
theorem thm_ftq_ame43_all_bipartitions_bijective :
    (∀ c1 c2 : Fin 4, c1 < c2 → ame43MinorDet c1 c2 ≠ 0) ∧
    (∀ p : ZMod 3 × ZMod 3,
      let w := ame43Codeword p
      ame43Cut01Fwd (w.1, w.2.1) = (w.2.2.1, w.2.2.2) ∧
      ame43Cut02Fwd (w.1, w.2.2.1) = (w.2.1, w.2.2.2) ∧
      ame43Cut03Fwd (w.1, w.2.2.2) = (w.2.1, w.2.2.1)) ∧
    (∀ p : ZMod 3 × ZMod 3, ame43Cut01Inv (ame43Cut01Fwd p) = p) ∧
    (∀ q : ZMod 3 × ZMod 3, ame43Cut01Fwd (ame43Cut01Inv q) = q) ∧
    (∀ p : ZMod 3 × ZMod 3, ame43Cut02Inv (ame43Cut02Fwd p) = p) ∧
    (∀ q : ZMod 3 × ZMod 3, ame43Cut02Fwd (ame43Cut02Inv q) = q) ∧
    (∀ p : ZMod 3 × ZMod 3, ame43Cut03Inv (ame43Cut03Fwd p) = p) ∧
    (∀ q : ZMod 3 × ZMod 3, ame43Cut03Fwd (ame43Cut03Inv q) = q) :=
  ⟨ame43_all_minors_nonzero, ame43_cuts_consistent_and_bijective⟩


/-! ## Section 3: Exact `Z[zeta_9]` 60-Square Non-Commutativity & 32x32 Process-Matrix Causal Witness -/

/-- Exact `3 x 3` zero matrix over `Z[zeta_9]`. -/
def ftqMatZero : Mat3Ninth :=
  ⟨Ninth.zero, Ninth.zero, Ninth.zero,
   Ninth.zero, Ninth.zero, Ninth.zero,
   Ninth.zero, Ninth.zero, Ninth.zero⟩

/-- Exact entrywise difference `A - B` of two `3 x 3` matrices over `Z[zeta_9]`. -/
def ftqMatSub (A B : Mat3Ninth) : Mat3Ninth :=
  ⟨Ninth.sub A.m00 B.m00, Ninth.sub A.m01 B.m01, Ninth.sub A.m02 B.m02,
   Ninth.sub A.m10 B.m10, Ninth.sub A.m11 B.m11, Ninth.sub A.m12 B.m12,
   Ninth.sub A.m20 B.m20, Ninth.sub A.m21 B.m21, Ninth.sub A.m22 B.m22⟩

/-- Exact commutator `[A, B] = A B - B A` over `Z[zeta_9]`. -/
def ftqCommutator (A B : Mat3Ninth) : Mat3Ninth :=
  ftqMatSub (Mat3Ninth.mul A B) (Mat3Ninth.mul B A)

/-- Three-branch coherent 60-square switch target operators on control `k : Fin 3`:
    `k = 0 |-> X_3 Z_3`, `k = 1 |-> Z_3 X_3`, `k = 2 |-> Z_3 X_3 Z_3`. -/
def ftqSwitchBranch (k : Fin 3) : Mat3Ninth :=
  match k.val with
  | 0 => Mat3Ninth.mul cqusX3 cqusZ3
  | 1 => Mat3Ninth.mul cqusZ3 cqusX3
  | _ => Mat3Ninth.mul (Mat3Ninth.mul cqusZ3 cqusX3) cqusZ3

/-- Integer-scaled (`sqrt 2 * |w_{f_T}>`) amplitude of the Araujo-Branciard-Costa-Feix-Giarmatzi-Brukner
    (2015) quantum switch process vector on `A_I x A_O x B_I x B_O x F_C` (`Fin 32`, bit order
    `aI*16 + aO*8 + bI*4 + bO*2 + fC`). -/
def qswitchVecEntry (fT : Fin 2) (idx : Fin 32) : ℤ :=
  let v := idx.val
  let aI := (v / 16) % 2
  let aO := (v / 8) % 2
  let bI := (v / 4) % 2
  let bO := (v / 2) % 2
  let fC := v % 2
  (if fC = 0 ∧ aI = 0 ∧ aO = bI ∧ bO = fT.val then 1 else 0) +
  (if fC = 1 ∧ bI = 0 ∧ aI = bO ∧ aO = fT.val then 1 else 0)

/-- Exact integer-scaled `32 * W_switch` process matrix on `Fin 32 x Fin 32`. -/
def qswitchW32 (r c : Fin 32) : ℤ :=
  16 * (qswitchVecEntry ⟨0, by decide⟩ r * qswitchVecEntry ⟨0, by decide⟩ c +
        qswitchVecEntry ⟨1, by decide⟩ r * qswitchVecEntry ⟨1, by decide⟩ c)

/-- Exact integer-scaled causal witness `32 * S_witness = 60 I_32 - 32 W_switch`,
    representing `S_witness = (15 / 8) I_32 - W_switch`. -/
def qswitchS32 (r c : Fin 32) : ℤ :=
  (if r = c then 60 else 0) - qswitchW32 r c

/-- Exact definite-order `A < B` process matrix (`32 * W^{A < B}`) for comparison. -/
def qswitchDefAB32 (r c : Fin 32) : ℤ :=
  let vA (fT : Fin 2) (idx : Fin 32) : ℤ :=
    let v := idx.val
    if v % 2 = 0 ∧ (v / 16) % 2 = 0 ∧ (v / 8) % 2 = (v / 4) % 2 ∧ (v / 2) % 2 = fT.val then 1 else 0
  32 * (vA ⟨0, by decide⟩ r * vA ⟨0, by decide⟩ c + vA ⟨1, by decide⟩ r * vA ⟨1, by decide⟩ c)

/-- Exact partial-trace-and-replace operator `_X M = Tr_X(M) (x) I_X / d_X` on `Fin 32 x Fin 32`
    given bitmask `mask` (`1=fC, 2=bO, 4=bI, 8=aO, 16=aI`) and subsystem dimension `dim`. -/
def qswitchPT32 (M : Fin 32 → Fin 32 → ℤ) (mask dim : Nat) (r c : Fin 32) : ℤ :=
  let rv := r.val
  let cv := c.val
  if (rv &&& mask) ≠ (cv &&& mask) then 0
  else
    let keep := 31 ^^^ mask
    let rk := rv &&& keep
    let ck := cv &&& keep
    let s : ℤ := ∑ t : Fin 32,
      if (t.val &&& keep) = 0 then
        M ⟨(rk ||| t.val) % 32, Nat.mod_lt _ (by decide)⟩
          ⟨(ck ||| t.val) % 32, Nat.mod_lt _ (by decide)⟩
      else 0
    s / (dim : ℤ)

/-- Exact orthogonal projection `32 * P_{A < B}(S_witness)` onto the `A < B` quantum-comb subspace. -/
def qswitchProjAB32 (r c : Fin 32) : ℤ :=
  qswitchS32 r c -
  qswitchPT32 qswitchS32 1 2 r c +
  qswitchPT32 qswitchS32 3 4 r c -
  qswitchPT32 qswitchS32 7 8 r c +
  qswitchPT32 qswitchS32 15 16 r c

/-- Exact orthogonal projection `32 * P_{B < A}(S_witness)` onto the `B < A` quantum-comb subspace. -/
def qswitchProjBA32 (r c : Fin 32) : ℤ :=
  qswitchS32 r c -
  qswitchPT32 qswitchS32 1 2 r c +
  qswitchPT32 qswitchS32 9 4 r c -
  qswitchPT32 qswitchS32 25 8 r c +
  qswitchPT32 qswitchS32 27 16 r c

/-- Exact party-exchange involution `(aI, aO, bI, bO, fC) |-> (bI, bO, aI, aO, 1 - fC)`. -/
def qswitchSwapAB (x : Fin 32) : Fin 32 :=
  let v := x.val
  let aI := (v / 16) % 2
  let aO := (v / 8) % 2
  let bI := (v / 4) % 2
  let bO := (v / 2) % 2
  let fC := v % 2
  ⟨bI * 16 + bO * 8 + aI * 4 + aO * 2 + (1 - fC), by omega⟩

/-- Common positive integer scale `C = 6 * 7 * 289 * 5 * 13 * 83 = 65484510` for exact `LDL^T` SOS. -/
def qswitchSosScale : ℤ := 65484510

/-- Strictly positive integer SOS weights `W_k > 0` for `C * (32 * P_{A < B}(S_witness)) = L^T W L`. -/
def qswitchSosWeight (k : Fin 32) : ℤ :=
  match k.val with
  | 0 => 87312680
  | 1 => 10914085
  | 12 => 37419720
  | 18 => 48555
  | 19 => 628107480
  | 2 => 104775216
  | 9 => 4029816
  | 14 => 242760
  | 27 => 66273480
  | 8 => 65484510
  | 26 => 4125524130
  | 3 | 10 | 11 | 16 | 17 | 24 | 25 => 56 * 65484510
  | _ => 60 * 65484510

/-- Exact integer lower-triangular factor `L_{k, r}` for `C * (32 * P_{A < B}(S_witness)) = L^T W L`. -/
def qswitchSosL (k r : Fin 32) : ℤ :=
  match k.val, r.val with
  | 0, 0 => 6 | 0, 1 => -2 | 0, 12 => -2 | 0, 18 => 1 | 0, 19 => -2
  | 1, 1 => 16 | 1, 12 => -8 | 1, 18 => 1 | 1, 19 => -5
  | 12, 12 => 7 | 12, 18 => 1 | 12, 19 => -7
  | 18, 18 => 289 | 18, 19 => 35
  | 19, 19 => 1
  | 2, 2 => 5 | 2, 9 => -2 | 2, 14 => -2 | 2, 27 => -2
  | 9, 9 => 26 | 9, 14 => -14 | 9, 27 => -9
  | 14, 14 => 83 | 14, 27 => -98
  | 27, 27 => 1
  | 8, 8 => 8 | 8, 26 => 1
  | 26, 26 => 1
  | a, b =>
    if a = b ∧ a ≠ 0 ∧ a ≠ 1 ∧ a ≠ 12 ∧ a ≠ 18 ∧ a ≠ 19 ∧
       a ≠ 2 ∧ a ≠ 9 ∧ a ≠ 14 ∧ a ≠ 27 ∧ a ≠ 8 ∧ a ≠ 26 then 1 else 0

private theorem ftq_matSub_self (A : Mat3Ninth) : ftqMatSub A A = ftqMatZero := by
  have hSub : ∀ x : Ninth, Ninth.sub x x = Ninth.zero := by
    intro x
    change x - x = 0
    ring
  cases A
  unfold ftqMatSub ftqMatZero
  simp only [hSub]

private theorem ftq_switch_algebra_cert :
    Mat3Ninth.mul cqusZ3 cqusX3 = Mat3Ninth.scale Ninth.omega (Mat3Ninth.mul cqusX3 cqusZ3) ∧
    Mat3Ninth.mul cqusX3 cqusZ3 ≠ Mat3Ninth.mul cqusZ3 cqusX3 ∧
    ftqCommutator cqusZ3 cqusX3 ≠ ftqMatZero ∧
    (∀ j k : Fin 3, j ≠ k → ftqSwitchBranch j ≠ ftqSwitchBranch k) ∧
    (∀ k : Fin 3, Mat3Ninth.mul (Mat3Ninth.dag (ftqSwitchBranch k)) (ftqSwitchBranch k) = Mat3Ninth.id) := by
  decide

private theorem qswitch_process_trace_and_witness_cert :
    (∑ r : Fin 32, qswitchW32 r r) = 128 ∧
    (∑ r : Fin 32, ∑ c : Fin 32, qswitchW32 r c * qswitchS32 c r) = -512 ∧
    (∑ r : Fin 32, ∑ c : Fin 32, qswitchDefAB32 r c * qswitchS32 c r) = 3584 ∧
    (∀ k : Fin 32, 0 < qswitchSosWeight k) ∧
    (∀ x : Fin 32, qswitchSwapAB (qswitchSwapAB x) = x) ∧
    (∀ r c : Fin 32, qswitchProjBA32 r c = qswitchProjAB32 (qswitchSwapAB r) (qswitchSwapAB c)) := by
  decide

private theorem qswitch_sos_matrix_identity :
    ∀ r c : Fin 32,
      qswitchSosScale * qswitchProjAB32 r c =
        ∑ k : Fin 32, qswitchSosWeight k * qswitchSosL k r * qswitchSosL k c := by
  decide

private theorem qswitch_projAB_psd (v : Fin 32 → ℚ) :
    0 ≤ ∑ r : Fin 32, ∑ c : Fin 32, v r * (qswitchProjAB32 r c : ℚ) * v c := by
  have hScale : (0 : ℚ) < (qswitchSosScale : ℚ) := by
    unfold qswitchSosScale
    norm_num
  have hScaledEq :
      (qswitchSosScale : ℚ) * (∑ r : Fin 32, ∑ c : Fin 32, v r * (qswitchProjAB32 r c : ℚ) * v c) =
        ∑ k : Fin 32, (qswitchSosWeight k : ℚ) * (∑ r : Fin 32, (qswitchSosL k r : ℚ) * v r) ^ 2 := by
    rw [Finset.mul_sum]
    have hInner : ∀ r : Fin 32,
        (qswitchSosScale : ℚ) * (∑ c : Fin 32, v r * (qswitchProjAB32 r c : ℚ) * v c) =
          ∑ c : Fin 32, ∑ k : Fin 32,
            (qswitchSosWeight k : ℚ) * ((qswitchSosL k r : ℚ) * v r) * ((qswitchSosL k c : ℚ) * v c) := by
      intro r
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun c _ => ?_
      have hIdQ :
          (qswitchSosScale : ℚ) * (qswitchProjAB32 r c : ℚ) =
            ∑ k : Fin 32, (qswitchSosWeight k : ℚ) * (qswitchSosL k r : ℚ) * (qswitchSosL k c : ℚ) := by
        exact_mod_cast qswitch_sos_matrix_identity r c
      calc (qswitchSosScale : ℚ) * (v r * (qswitchProjAB32 r c : ℚ) * v c)
          = v r * ((qswitchSosScale : ℚ) * (qswitchProjAB32 r c : ℚ)) * v c := by ring
        _ = v r * (∑ k : Fin 32, (qswitchSosWeight k : ℚ) * (qswitchSosL k r : ℚ) * (qswitchSosL k c : ℚ)) * v c := by
            rw [hIdQ]
        _ = ∑ k : Fin 32, (qswitchSosWeight k : ℚ) * ((qswitchSosL k r : ℚ) * v r) * ((qswitchSosL k c : ℚ) * v c) := by
            rw [Finset.mul_sum, Finset.sum_mul]
            refine Finset.sum_congr rfl fun k _ => by ring
    simp_rw [hInner]
    have hSwap :
        (∑ r : Fin 32, ∑ c : Fin 32, ∑ k : Fin 32,
          (qswitchSosWeight k : ℚ) * ((qswitchSosL k r : ℚ) * v r) * ((qswitchSosL k c : ℚ) * v c)) =
        ∑ k : Fin 32, ∑ r : Fin 32, ∑ c : Fin 32,
          (qswitchSosWeight k : ℚ) * ((qswitchSosL k r : ℚ) * v r) * ((qswitchSosL k c : ℚ) * v c) := by
      trans ∑ r : Fin 32, ∑ k : Fin 32, ∑ c : Fin 32,
          (qswitchSosWeight k : ℚ) * ((qswitchSosL k r : ℚ) * v r) * ((qswitchSosL k c : ℚ) * v c)
      · refine Finset.sum_congr rfl fun r _ => Finset.sum_comm
      · exact Finset.sum_comm
    rw [hSwap]
    refine Finset.sum_congr rfl fun k _ => ?_
    have hFactor :
        (∑ r : Fin 32, ∑ c : Fin 32,
          (qswitchSosWeight k : ℚ) * ((qswitchSosL k r : ℚ) * v r) * ((qswitchSosL k c : ℚ) * v c)) =
        (qswitchSosWeight k : ℚ) * ((∑ r : Fin 32, (qswitchSosL k r : ℚ) * v r) *
                                    (∑ c : Fin 32, (qswitchSosL k c : ℚ) * v c)) := by
      rw [Finset.sum_mul, Finset.mul_sum]
      refine Finset.sum_congr rfl fun r _ => ?_
      rw [Finset.mul_sum, Finset.mul_sum]
      refine Finset.sum_congr rfl fun c _ => by ring
    rw [hFactor, sq]
  have hRhsNonneg :
      0 ≤ ∑ k : Fin 32, (qswitchSosWeight k : ℚ) * (∑ r : Fin 32, (qswitchSosL k r : ℚ) * v r) ^ 2 := by
    refine Finset.sum_nonneg fun k _ => ?_
    have hwPos : (0 : ℚ) ≤ (qswitchSosWeight k : ℚ) := by
      have hwInt : (0 : ℤ) < qswitchSosWeight k := qswitch_process_trace_and_witness_cert.2.2.2.1 k
      exact_mod_cast le_of_lt hwInt
    exact mul_nonneg hwPos (sq_nonneg _)
  have hProdNonneg :
      0 ≤ (qswitchSosScale : ℚ) * (∑ r : Fin 32, ∑ c : Fin 32, v r * (qswitchProjAB32 r c : ℚ) * v c) := by
    rw [hScaledEq]
    exact hRhsNonneg
  nlinarith

private theorem qswitch_projBA_psd (v : Fin 32 → ℚ) :
    0 ≤ ∑ r : Fin 32, ∑ c : Fin 32, v r * (qswitchProjBA32 r c : ℚ) * v c := by
  let e : Fin 32 ≃ Fin 32 :=
    ⟨qswitchSwapAB, qswitchSwapAB,
      qswitch_process_trace_and_witness_cert.2.2.2.2.1,
      qswitch_process_trace_and_witness_cert.2.2.2.2.1⟩
  have hEq :
      (∑ r : Fin 32, ∑ c : Fin 32, v r * (qswitchProjBA32 r c : ℚ) * v c) =
        ∑ r' : Fin 32, ∑ c' : Fin 32, v (e r') * (qswitchProjAB32 r' c' : ℚ) * v (e c') := by
    refine Fintype.sum_equiv e _ _ fun r => ?_
    refine Fintype.sum_equiv e _ _ fun c => ?_
    have hSwapEntry : qswitchProjBA32 r c = qswitchProjAB32 (e r) (e c) :=
      qswitch_process_trace_and_witness_cert.2.2.2.2.2 r c
    have hInvR : e (e r) = r := e.left_inv r
    have hInvC : e (e c) = c := e.left_inv c
    rw [hSwapEntry, hInvR, hInvC]
  rw [hEq]
  exact qswitch_projAB_psd (fun x => v (e x))

/-- **Headline Theorem 3 (`thm_ftq_quantum_switch_noncommutative_witness`):**
    1. Over exact `Z[zeta_9]`, the Weyl pair `(X_3, Z_3)` satisfies `Z_3 X_3 = omega (X_3 Z_3)`
       with `[Z_3, X_3] != 0` (whereas `[U, V] = 0` for any commuting pair), and all three
       60-square switch branches (`X_3 Z_3`, `Z_3 X_3`, `Z_3 X_3 Z_3`) are pairwise distinct and
       unitary (`U_k^dag U_k = I_3`). Note: `[Z_3, X_3] != 0` alone certifies operator
       non-commutativity, not causal nonseparability.
    2. Genuine process-matrix causal nonseparability (Araujo et al. 2015) on the 32-dimensional
       space `A_I x A_O x B_I x B_O x F_C`: for `S_witness = (15 / 8) I_32 - W_switch`
       (scaled by `32` as exact integer matrices `qswitchW32`, `qswitchS32`),
       `Tr(W_switch) = 4`, `Tr(W_switch S_witness) = -1/2 < 0` (`-512 / 1024`), definite-order
       `Tr(W^{A < B} S_witness) = +7/2 > 0` (`3584 / 1024`), AND for EVERY rational vector
       `v : Fin 32 -> Q`, BOTH definite-order projections are positive semidefinite:
       `v^T P_{A < B}(S_witness) v >= 0` and `v^T P_{B < A}(S_witness) v >= 0`, certifying
       `Tr(W_sep S_witness) >= 0` universally for every causally separable process `W_sep`. -/
theorem thm_ftq_quantum_switch_noncommutative_witness :
    Mat3Ninth.mul cqusZ3 cqusX3 = Mat3Ninth.scale Ninth.omega (Mat3Ninth.mul cqusX3 cqusZ3) ∧
    Mat3Ninth.mul cqusX3 cqusZ3 ≠ Mat3Ninth.mul cqusZ3 cqusX3 ∧
    ftqCommutator cqusZ3 cqusX3 ≠ ftqMatZero ∧
    (∀ U V : Mat3Ninth, Mat3Ninth.mul U V = Mat3Ninth.mul V U → ftqCommutator U V = ftqMatZero) ∧
    (∀ j k : Fin 3, j ≠ k → ftqSwitchBranch j ≠ ftqSwitchBranch k) ∧
    (∀ k : Fin 3, Mat3Ninth.mul (Mat3Ninth.dag (ftqSwitchBranch k)) (ftqSwitchBranch k) = Mat3Ninth.id) ∧
    ((∑ r : Fin 32, qswitchW32 r r) = 128 ∧
     (∑ r : Fin 32, ∑ c : Fin 32, qswitchW32 r c * qswitchS32 c r) = -512 ∧
     (∑ r : Fin 32, ∑ c : Fin 32, qswitchDefAB32 r c * qswitchS32 c r) = 3584 ∧
     (∀ v : Fin 32 → ℚ, 0 ≤ ∑ r : Fin 32, ∑ c : Fin 32, v r * (qswitchProjAB32 r c : ℚ) * v c) ∧
     (∀ v : Fin 32 → ℚ, 0 ≤ ∑ r : Fin 32, ∑ c : Fin 32, v r * (qswitchProjBA32 r c : ℚ) * v c)) := by
  refine ⟨ftq_switch_algebra_cert.1, ftq_switch_algebra_cert.2.1, ftq_switch_algebra_cert.2.2.1,
    ?_, ftq_switch_algebra_cert.2.2.2.1, ftq_switch_algebra_cert.2.2.2.2,
    qswitch_process_trace_and_witness_cert.1,
    qswitch_process_trace_and_witness_cert.2.1,
    qswitch_process_trace_and_witness_cert.2.2.1,
    qswitch_projAB_psd, qswitch_projBA_psd⟩
  intro U V hComm
  unfold ftqCommutator
  rw [hComm]
  exact ftq_matSub_self (Mat3Ninth.mul V U)


/-! ## Section 4: Reversible `Q-ASC` `.cmp.` Ternary Comparator Bijection & Zero-Garbage Uncompute -/

/-- Exact mod-3 subtraction step `SUM_3^2`: `(a, b, f) |-> (a, (b + 2 a) mod 3, f)`. -/
def qascCmpSub (s : Fin 3 × Fin 3 × Fin 3) : Fin 3 × Fin 3 × Fin 3 :=
  (s.1, ⟨(s.2.1.val + 2 * s.1.val) % 3, Nat.mod_lt _ (by decide)⟩, s.2.2)

/-- Controlled zero-difference flag mark: increments `f` mod 3 by `1` iff `d = 0`. -/
def qascCmpMark (s : Fin 3 × Fin 3 × Fin 3) : Fin 3 × Fin 3 × Fin 3 :=
  let inc : Nat := if s.2.1.val = 0 then 1 else 0
  (s.1, s.2.1, ⟨(s.2.2.val + inc) % 3, Nat.mod_lt _ (by decide)⟩)

/-- Inverse controlled zero-difference flag mark: adds `2 mod 3` (`-1 mod 3`) iff `d = 0`. -/
def qascCmpUnmark (s : Fin 3 × Fin 3 × Fin 3) : Fin 3 × Fin 3 × Fin 3 :=
  let inc : Nat := if s.2.1.val = 0 then 2 else 0
  (s.1, s.2.1, ⟨(s.2.2.val + inc) % 3, Nat.mod_lt _ (by decide)⟩)

/-- Exact mod-3 restoration step `SUM_3`: `(a, d, f) |-> (a, (d + a) mod 3, f)`. -/
def qascCmpAdd (s : Fin 3 × Fin 3 × Fin 3) : Fin 3 × Fin 3 × Fin 3 :=
  (s.1, ⟨(s.2.1.val + s.1.val) % 3, Nat.mod_lt _ (by decide)⟩, s.2.2)

/-- Forward reversible `Q-ASC` `.cmp.` equality comparator with built-in input uncomputation:
    `SUM_3 o MarkZero o SUM_3^2`. -/
def qascCmpFwd (s : Fin 3 × Fin 3 × Fin 3) : Fin 3 × Fin 3 × Fin 3 :=
  qascCmpAdd (qascCmpMark (qascCmpSub s))

/-- Exact inverse reversible `Q-ASC` `.cmp.` uncompute operator:
    `SUM_3 o UnmarkZero o SUM_3^2`. -/
def qascCmpInv (s : Fin 3 × Fin 3 × Fin 3) : Fin 3 × Fin 3 × Fin 3 :=
  qascCmpAdd (qascCmpUnmark (qascCmpSub s))

/-- Full 4-qutrit Bennett compute-copy-uncompute equality oracle `(a, b, anc, out)`:
    computes equality into `anc`, copies `anc` into `out` via `SUM_3`, and uncomputes `anc`. -/
def qascCmpComputeCopyUncompute (s : Fin 3 × Fin 3 × Fin 3 × Fin 3) :
    Fin 3 × Fin 3 × Fin 3 × Fin 3 :=
  let s1 := qascCmpFwd (s.1, s.2.1, s.2.2.1)
  let out1 : Fin 3 := ⟨(s.2.2.2.val + s1.2.2.val) % 3, Nat.mod_lt _ (by decide)⟩
  let s2 := qascCmpInv (s1.1, s1.2.1, s1.2.2)
  (s2.1, s2.2.1, s2.2.2, out1)

private theorem qasc_cmp_bijection_cert :
    (∀ s : Fin 3 × Fin 3 × Fin 3, qascCmpInv (qascCmpFwd s) = s) ∧
    (∀ s : Fin 3 × Fin 3 × Fin 3, qascCmpFwd (qascCmpInv s) = s) ∧
    (∀ a b f : Fin 3,
      (qascCmpFwd (a, b, f)).1 = a ∧
      (qascCmpFwd (a, b, f)).2.1 = b) ∧
    (∀ a b : Fin 3,
      ((qascCmpFwd (a, b, ⟨0, by decide⟩)).2.2 = ⟨1, by decide⟩ ↔ a = b) ∧
      ((qascCmpFwd (a, b, ⟨0, by decide⟩)).2.2 = ⟨0, by decide⟩ ↔ a ≠ b)) ∧
    (∀ a b out : Fin 3,
      let r := qascCmpComputeCopyUncompute (a, b, ⟨0, by decide⟩, out)
      r.1 = a ∧ r.2.1 = b ∧ r.2.2.1 = ⟨0, by decide⟩ ∧
      r.2.2.2 = ⟨(out.val + (if a = b then 1 else 0)) % 3, Nat.mod_lt _ (by decide)⟩) := by
  decide

/-- **Headline Theorem 4 (`thm_ftq_qasc_reversible_comparator_bijection`):**
    The reversible `Q-ASC` `.cmp.` ternary equality comparator `qascCmpFwd` and its inverse
    `qascCmpInv` on `Fin 3 x Fin 3 x Fin 3` form an exact two-sided bijection
    (`qascCmpInv (qascCmpFwd s) = s` and `qascCmpFwd (qascCmpInv s) = s`), preserve both
    input registers `(a, b)` identically, set the zero-initialized flag to `1` iff `a = b`,
    and leave strictly zero residual ancilla garbage (`anc = 0`) after compute-copy-uncompute. -/
theorem thm_ftq_qasc_reversible_comparator_bijection :
    (∀ s : Fin 3 × Fin 3 × Fin 3, qascCmpInv (qascCmpFwd s) = s) ∧
    (∀ s : Fin 3 × Fin 3 × Fin 3, qascCmpFwd (qascCmpInv s) = s) ∧
    (∀ a b f : Fin 3,
      (qascCmpFwd (a, b, f)).1 = a ∧
      (qascCmpFwd (a, b, f)).2.1 = b) ∧
    (∀ a b : Fin 3,
      ((qascCmpFwd (a, b, ⟨0, by decide⟩)).2.2 = ⟨1, by decide⟩ ↔ a = b) ∧
      ((qascCmpFwd (a, b, ⟨0, by decide⟩)).2.2 = ⟨0, by decide⟩ ↔ a ≠ b)) ∧
    (∀ a b out : Fin 3,
      let r := qascCmpComputeCopyUncompute (a, b, ⟨0, by decide⟩, out)
      r.1 = a ∧ r.2.1 = b ∧ r.2.2.1 = ⟨0, by decide⟩ ∧
      r.2.2.2 = ⟨(out.val + (if a = b then 1 else 0)) % 3, Nat.mod_lt _ (by decide)⟩) :=
  qasc_cmp_bijection_cert


/-! ## Section 5: Single-Shot 4D Hyperbolic qLDPC Spacetime Advantage Over 2D Surface Codes -/

/-- Spacetime volume (`physical modes x syndrome rounds`) per logical mode for a `d`-round
    2D rotated surface code `[[d^2, 1, d]]`: `d^2 * d = d^3`. -/
def surface2DSpacetimePerLogical (d : Nat) : Nat :=
  d * d * d

/-- Spacetime volume (`physical modes x syndrome rounds`) per logical mode for a constant-rate
    `[[n, k, d]]` single-shot 4D code executing `rounds` syndrome rounds per logical cycle. -/
def hyperbolic4DSpacetimePerLogical (n k rounds : Nat) : ℚ :=
  ((n * rounds : Nat) : ℚ) / (k : ℚ)

private theorem nat_cube_mono {a b : Nat} (h : a ≤ b) : a * a * a ≤ b * b * b :=
  Nat.mul_le_mul (Nat.mul_le_mul h h) h

private theorem hyperbolic4d_const_bound (n k rounds rNum rDen cMax : Nat)
    (hk : 0 < k) (hr : 0 < rNum) (hRate : rNum * n ≤ rDen * k) (hRnd : rounds ≤ cMax) :
    hyperbolic4DSpacetimePerLogical n k rounds ≤ ((rDen * cMax : Nat) : ℚ) / (rNum : ℚ) := by
  unfold hyperbolic4DSpacetimePerLogical
  have hkQ : (0 : ℚ) < (k : ℚ) := Nat.cast_pos.mpr hk
  have hrQ : (0 : ℚ) < (rNum : ℚ) := Nat.cast_pos.mpr hr
  rw [div_le_div_iff₀ hkQ hrQ]
  have hProdNat : n * rounds * rNum ≤ rDen * cMax * k := by
    have h1 : rNum * n * rounds ≤ rDen * k * rounds := Nat.mul_le_mul_right rounds hRate
    have h2 : rDen * k * rounds ≤ rDen * k * cMax := Nat.mul_le_mul_left (rDen * k) hRnd
    have h3 := le_trans h1 h2
    calc n * rounds * rNum = rNum * n * rounds := by ring
      _ ≤ rDen * k * cMax := h3
      _ = rDen * cMax * k := by ring
  have hProdQ : ((n * rounds * rNum : Nat) : ℚ) ≤ ((rDen * cMax * k : Nat) : ℚ) := by
    exact_mod_cast hProdNat
  push_cast at hProdQ ⊢
  linarith

private theorem hyperbolic4d_routed_beats_surface2d
    (n k rounds rNum rDen cMax rho4Num rho4Den rho2Num rho2Den d0 d : Nat)
    (hk : 0 < k) (hr : 0 < rNum) (hRho4D : 0 < rho4Den) (hRho2D : 0 < rho2Den)
    (hRate : rNum * n ≤ rDen * k) (hRnd : rounds ≤ cMax)
    (hCross : rDen * cMax * rho4Num * rho2Den < rNum * rho4Den * rho2Num * surface2DSpacetimePerLogical d0)
    (hd : d0 ≤ d) :
    ((rho4Num : ℚ) / (rho4Den : ℚ)) * hyperbolic4DSpacetimePerLogical n k rounds <
      ((rho2Num : ℚ) / (rho2Den : ℚ)) * (surface2DSpacetimePerLogical d : ℚ) := by
  have hLe := hyperbolic4d_const_bound n k rounds rNum rDen cMax hk hr hRate hRnd
  have hRho4Nonneg : (0 : ℚ) ≤ (rho4Num : ℚ) / (rho4Den : ℚ) := by positivity
  have hScaledLe :
      ((rho4Num : ℚ) / (rho4Den : ℚ)) * hyperbolic4DSpacetimePerLogical n k rounds ≤
        ((rho4Num : ℚ) / (rho4Den : ℚ)) * (((rDen * cMax : Nat) : ℚ) / (rNum : ℚ)) :=
    mul_le_mul_of_nonneg_left hLe hRho4Nonneg
  have hCube : surface2DSpacetimePerLogical d0 ≤ surface2DSpacetimePerLogical d :=
    nat_cube_mono hd
  have hStrictNat :
      rDen * cMax * rho4Num * rho2Den < rNum * rho4Den * rho2Num * surface2DSpacetimePerLogical d :=
    lt_of_lt_of_le hCross (Nat.mul_le_mul_left _ hCube)
  have hStrictQ :
      ((rDen * cMax * rho4Num * rho2Den : Nat) : ℚ) <
        ((rNum * rho4Den * rho2Num * surface2DSpacetimePerLogical d : Nat) : ℚ) := by
    exact_mod_cast hStrictNat
  have hrQ : (0 : ℚ) < (rNum : ℚ) := Nat.cast_pos.mpr hr
  have h4Q : (0 : ℚ) < (rho4Den : ℚ) := Nat.cast_pos.mpr hRho4D
  have h2Q : (0 : ℚ) < (rho2Den : ℚ) := Nat.cast_pos.mpr hRho2D
  have hDenPos : (0 : ℚ) < (rho4Den : ℚ) * (rNum : ℚ) * (rho2Den : ℚ) := by positivity
  have hStrictDiv :
      ((rho4Num : ℚ) / (rho4Den : ℚ)) * (((rDen * cMax : Nat) : ℚ) / (rNum : ℚ)) <
        ((rho2Num : ℚ) / (rho2Den : ℚ)) * (surface2DSpacetimePerLogical d : ℚ) := by
    have hLhsEq :
        ((rho4Num : ℚ) / (rho4Den : ℚ)) * (((rDen * cMax : Nat) : ℚ) / (rNum : ℚ)) *
            ((rho4Den : ℚ) * (rNum : ℚ) * (rho2Den : ℚ)) =
          ((rDen * cMax * rho4Num * rho2Den : Nat) : ℚ) := by
      have h4Ne : (rho4Den : ℚ) ≠ 0 := ne_of_gt h4Q
      have hrNe : (rNum : ℚ) ≠ 0 := ne_of_gt hrQ
      push_cast
      field_simp [h4Ne, hrNe]
    have hRhsEq :
        ((rho2Num : ℚ) / (rho2Den : ℚ)) * (surface2DSpacetimePerLogical d : ℚ) *
            ((rho4Den : ℚ) * (rNum : ℚ) * (rho2Den : ℚ)) =
          ((rNum * rho4Den * rho2Num * surface2DSpacetimePerLogical d : Nat) : ℚ) := by
      have h2Ne : (rho2Den : ℚ) ≠ 0 := ne_of_gt h2Q
      push_cast
      field_simp [h2Ne]
    nlinarith
  exact lt_of_le_of_lt hScaledLe hStrictDiv

private theorem hyperbolic4d_asymptotic_cubic_dominance
    (rNum rDen cMax rho4Num rho4Den rho2Num rho2Den M : Nat)
    (hr : 0 < rNum) (hRho4D : 0 < rho4Den) (hRho2N : 0 < rho2Num) (hRho2D : 0 < rho2Den) :
    ∃ dM : Nat, ∀ d : Nat, dM ≤ d → ∀ n k rounds : Nat,
      0 < k → rNum * n ≤ rDen * k → rounds ≤ cMax →
      (M : ℚ) * (((rho4Num : ℚ) / (rho4Den : ℚ)) * hyperbolic4DSpacetimePerLogical n k rounds) <
        ((rho2Num : ℚ) / (rho2Den : ℚ)) * (surface2DSpacetimePerLogical d : ℚ) := by
  let d0 : Nat := M * rDen * cMax * rho4Num * rho2Den + 1
  refine ⟨d0, ?_⟩
  intro d hd n k rounds hk hRate hRnd
  have hCoeffPos : 1 ≤ rNum * rho4Den * rho2Num := by
    have h1 : 1 ≤ rNum := hr
    have h2 : 1 ≤ rho4Den := hRho4D
    have h3 : 1 ≤ rho2Num := hRho2N
    exact Nat.mul_le_mul (Nat.mul_le_mul h1 h2) h3
  have hd0Ge1 : 1 ≤ d0 := Nat.succ_le_succ (Nat.zero_le _)
  have hd0LeCube : d0 ≤ surface2DSpacetimePerLogical d0 := by
    unfold surface2DSpacetimePerLogical
    have hSq : d0 ≤ d0 * d0 := Nat.le_mul_of_pos_right d0 hd0Ge1
    exact le_trans hSq (Nat.le_mul_of_pos_right (d0 * d0) hd0Ge1)
  have hCross :
      rDen * cMax * (M * rho4Num) * rho2Den <
        rNum * rho4Den * rho2Num * surface2DSpacetimePerLogical d0 := by
    have hLtD0 : rDen * cMax * (M * rho4Num) * rho2Den < d0 := by
      change rDen * cMax * (M * rho4Num) * rho2Den < M * rDen * cMax * rho4Num * rho2Den + 1
      have hEq : rDen * cMax * (M * rho4Num) * rho2Den = M * rDen * cMax * rho4Num * rho2Den := by
        ring
      omega
    have hLeProd : d0 ≤ rNum * rho4Den * rho2Num * surface2DSpacetimePerLogical d0 := by
      have h1 : 1 * d0 ≤ (rNum * rho4Den * rho2Num) * surface2DSpacetimePerLogical d0 :=
        Nat.mul_le_mul hCoeffPos hd0LeCube
      simpa using h1
    exact lt_of_lt_of_le hLtD0 hLeProd
  have hMain := hyperbolic4d_routed_beats_surface2d
    n k rounds rNum rDen cMax (M * rho4Num) rho4Den rho2Num rho2Den d0 d
    hk hr hRho4D hRho2D hRate hRnd hCross hd
  push_cast at hMain
  have hAssoc :
      (M : ℚ) * (((rho4Num : ℚ) / (rho4Den : ℚ)) * hyperbolic4DSpacetimePerLogical n k rounds) =
        ((M : ℚ) * (rho4Num : ℚ) / (rho4Den : ℚ)) * hyperbolic4DSpacetimePerLogical n k rounds := by
    ring
  rw [hAssoc]
  exact hMain

/-- **Headline Theorem 5 (`thm_ftq_single_shot_spacetime_advantage`):**
    1. Any constant-rate single-shot 4D code (`k / n >= rNum / rDen > 0`, `rounds <= cMax`)
       has bounded distance-independent spacetime volume per logical mode
       `(n * rounds) / k <= (rDen * cMax) / rNum`.
    2. For ARBITRARY positive non-planar 4D routing overhead `rho4Num / rho4Den` and planar
       2D routing overhead `rho2Num / rho2Den`, above the explicit crossover distance `d0`
       where `rDen * cMax * rho4Num * rho2Den < rNum * rho4Den * rho2Num * d0^3`, every
       2D distance `d >= d0` strictly exceeds the routed 4D single-shot spacetime volume.
    3. Universal asymptotic cubic dominance: for EVERY arbitrary target advantage factor `M`,
       there exists `d_M` such that for all `d >= d_M`, the routed 2D `d^3` volume exceeds
       `M` times the routed 4D constant-rate single-shot volume.
    4. Conservative Tier A crossover instantiation matching the symmetric Tier C routing
       parameters (`24` data+check per logical at rate `1/12`, `rho_4d = 2` non-planar routing,
       `c_ss = 4` rounds => `192` vs `2 * (3/2) * d^3 = 3 d^3` for 2D): memory crossover
       occurs at `d_0 = 5` (`192 < 3 * 125 = 375`). Finite-size block granularity `k_eff`
       and Level-1/Level-2 magic factories are evaluated separately in Tier C projections. -/
theorem thm_ftq_single_shot_spacetime_advantage :
    (∀ n k rounds rNum rDen cMax : Nat,
      0 < k → 0 < rNum → rNum * n ≤ rDen * k → rounds ≤ cMax →
      hyperbolic4DSpacetimePerLogical n k rounds ≤ ((rDen * cMax : Nat) : ℚ) / (rNum : ℚ)) ∧
    (∀ n k rounds rNum rDen cMax rho4Num rho4Den rho2Num rho2Den d0 d : Nat,
      0 < k → 0 < rNum → 0 < rho4Den → 0 < rho2Den →
      rNum * n ≤ rDen * k → rounds ≤ cMax →
      rDen * cMax * rho4Num * rho2Den < rNum * rho4Den * rho2Num * surface2DSpacetimePerLogical d0 →
      d0 ≤ d →
      ((rho4Num : ℚ) / (rho4Den : ℚ)) * hyperbolic4DSpacetimePerLogical n k rounds <
        ((rho2Num : ℚ) / (rho2Den : ℚ)) * (surface2DSpacetimePerLogical d : ℚ)) ∧
    (∀ rNum rDen cMax rho4Num rho4Den rho2Num rho2Den M : Nat,
      0 < rNum → 0 < rho4Den → 0 < rho2Num → 0 < rho2Den →
      ∃ dM : Nat, ∀ d : Nat, dM ≤ d → ∀ n k rounds : Nat,
        0 < k → rNum * n ≤ rDen * k → rounds ≤ cMax →
        (M : ℚ) * (((rho4Num : ℚ) / (rho4Den : ℚ)) * hyperbolic4DSpacetimePerLogical n k rounds) <
          ((rho2Num : ℚ) / (rho2Den : ℚ)) * (surface2DSpacetimePerLogical d : ℚ)) ∧
    (24 * 2 * 4 < 3 * surface2DSpacetimePerLogical 5) :=
  ⟨hyperbolic4d_const_bound, hyperbolic4d_routed_beats_surface2d,
    hyperbolic4d_asymptotic_cubic_dominance, by decide⟩

end FaultTolerantHyperbolicQutritComputer
end Vibe

end
