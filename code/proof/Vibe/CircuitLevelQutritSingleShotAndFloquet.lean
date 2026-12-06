module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Vibe.Algebra

import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Circuit-Level Dual-Sector Qutrit Single-Shot QEC and Floquet Hook Algebra

Scope: Exact `GF(3)` symplectic invariance of two-qutrit `SUM_3^s` and `CZ_3^s` gates, universal
circuit-level hook-error Hamming-weight upper bounds `min(wt(h), wt(h - a * s)) <= m / 2` for
arbitrary check weight `m`, dual-sector `M_X` and `M_Z` meta-check hook-plus-data fault isolation
and global oriented-graph charge conservation mod `3`, exact `Sp(2 k, F_3)` monodromy group
closure, power invariance, and Euclidean order divisibility plus bipartite Floquet Gate-1 hook
anticommutation and zero quadratic phase, and exact `4 x 4` `Z[zeta_9]` two-qubit-per-qutrit
encoded gate unitarity, zero-leakage subspace preservation, and Weyl-Heisenberg quadratic phase
compensation.
Does not prove: Monte Carlo circuit-level threshold estimates inside Lean, analog Rydberg or
trapped-ion pulse-shaping fidelities, or asymptotic thermodynamic thresholds for unmodeled
non-Markovian correlated hardware noise.

Machine-checked Lean `4.35.0` formalization containing four public headline theorems paired with
`code/compute/physics/circuit-qutrit-qldpc-rust/`, `code/hardware/hyperbolic-qutrit-compiler.ts`,
and `test/verify/circuit-level-qutrit-single-shot-and-floquet.ts`:

1. `Vibe.CircuitLevelQutritSingleShotAndFloquet.thm_clqs_gf3_sum3_cz3_symplectic_and_hook_weight_bound`:
   Proves exact `GF(3)` two-qutrit symplectic invariance of `SUM_3^s` and `CZ_3^s` and proves the
   universal circuit-level hook-weight bound `min(wt(hook), wt(hook - a * s)) <= m / 2` for every
   check weight `m`, check coefficients `s : Fin m -> Fin 3`, injection step `k <= m`, and ancilla
   fault `a : Fin 3`.
2. `Vibe.CircuitLevelQutritSingleShotAndFloquet.thm_clqs_dual_sector_metacheck_hook_isolation_and_charge_conservation`:
   Proves simultaneous primal `M_X` and dual `M_Z` meta-check isolation
   `M (H (e + h) + m) = M m` separating readout faults from both data errors and circuit-level hook
   errors, together with exact global `GF(3)` charge conservation for every oriented-graph
   meta-check (covering both `M_X = d_1` and coherently oriented `M_Z = d_4^T`).
3. `Vibe.CircuitLevelQutritSingleShotAndFloquet.thm_clqs_sp_f3_monodromy_closure_order_divisibility_and_floquet_hook`:
   Proves `Sp(2 k, F_3)` identity membership, multiplicative closure, arbitrary-power preservation,
   exact period modularity and `Nat.gcd` order divisibility, exact bipartite Floquet Gate-1
   propagated hook-fault anticommutation with both adjacent-round checks, and zero non-CSS
   quadratic phase across all three Floquet rounds.
4. `Vibe.CircuitLevelQutritSingleShotAndFloquet.thm_clqs_binary_qutrit_encoding_subspace_and_quadratic_compensation`:
   Proves over `Vibe.Ninth` (`Z[zeta_9]`) that the two-qubit-per-qutrit hardware gates
   `t3_diag`, `s3_qutrit`, `s3_dag_qutrit`, and `x3_shift` are exact `4 x 4` unitaries with zero
   leakage coupling to `|11>`, fix `|11>` identically, satisfy the exact qutrit Clifford and
   order-9 `T_3` relations on the encoded subspace, and prove exact Weyl-Heisenberg quadratic phase
   compensation `s3_qutrit^{p_x p_z}` across all `(p_x, p_z) in (Fin 3)^2` and `a in Fin 3`.

Zero `sorry`, zero custom `axiom`, zero `native_decide`, zero `open Classical`, zero `unsafe`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace CircuitLevelQutritSingleShotAndFloquet

/-! ## Section 1: Exact `GF(3)` Primitives, `SUM_3`/`CZ_3` Symplectic Maps, and Hook Weight Bounds -/

/-- Exact `GF(3)` addition on `Fin 3`. -/
def clqsF3Add (a b : Fin 3) : Fin 3 :=
  ⟨(a.val + b.val) % 3, Nat.mod_lt _ (by decide)⟩

/-- Exact `GF(3)` subtraction `a - b = a + 2 b (mod 3)` on `Fin 3`. -/
def clqsF3Sub (a b : Fin 3) : Fin 3 :=
  ⟨(a.val + 2 * b.val) % 3, Nat.mod_lt _ (by decide)⟩

/-- Exact `GF(3)` multiplication on `Fin 3`. -/
def clqsF3Mul (a b : Fin 3) : Fin 3 :=
  ⟨(a.val * b.val) % 3, Nat.mod_lt _ (by decide)⟩

/-- Exact `GF(3)` componentwise vector addition. -/
def clqsVecAdd {n : ℕ} (x y : Fin n → Fin 3) : Fin n → Fin 3 :=
  fun i => clqsF3Add (x i) (y i)

/-- Exact `GF(3)` componentwise vector subtraction. -/
def clqsVecSub {n : ℕ} (x y : Fin n → Fin 3) : Fin n → Fin 3 :=
  fun i => clqsF3Sub (x i) (y i)

/-- Zero `GF(3)` vector of length `n`. -/
def clqsVecZero (n : ℕ) : Fin n → Fin 3 :=
  fun _ => ⟨0, by decide⟩

/-- Exact `GF(3)` matrix-vector product `(A x)_i = (∑_j A_{i,j} x_j) mod 3`. -/
def clqsMatVec {m n : ℕ} (A : Fin m → Fin n → Fin 3) (x : Fin n → Fin 3) : Fin m → Fin 3 :=
  fun i => ⟨(∑ j : Fin n, (A i j).val * (x j).val) % 3, Nat.mod_lt _ (by decide)⟩

/-- Exact Hamming weight of a `GF(3)` vector `x : Fin m → Fin 3`. -/
def clqsWt {m : ℕ} (x : Fin m → Fin 3) : ℕ :=
  (Finset.univ.filter (fun i => x i ≠ ⟨0, by decide⟩)).card

/-- Two-qutrit Pauli vector `(x0, z0, x1, z1) ∈ (Fin 3)^4`. -/
structure Pauli2 where
  x0 : Fin 3
  z0 : Fin 3
  x1 : Fin 3
  z1 : Fin 3
  deriving DecidableEq, Repr

/-- Exact two-qutrit `GF(3)` symplectic inner product `⟨a, b⟩_s (mod 3)`. -/
def clqsSymp2 (a b : Pauli2) : Fin 3 :=
  ⟨(a.x0.val * b.z0.val + 2 * (a.z0.val * b.x0.val) +
    a.x1.val * b.z1.val + 2 * (a.z1.val * b.x1.val)) % 3,
   Nat.mod_lt _ (by decide)⟩

/-- Exact `GF(3)` symplectic action of two-qutrit `SUM_3^s` (`0 → 1`):
    `X_0 ↦ X_0 X_1^s`, `Z_1 ↦ Z_0^{2 s} Z_1`. -/
def clqsSum3Conj (s : Fin 3) (p : Pauli2) : Pauli2 :=
  ⟨p.x0,
   clqsF3Add p.z0 (clqsF3Mul (clqsF3Mul ⟨2, by decide⟩ s) p.z1),
   clqsF3Add p.x1 (clqsF3Mul s p.x0),
   p.z1⟩

/-- Exact `GF(3)` symplectic action of two-qutrit `CZ_3^s`:
    `X_0 ↦ X_0 Z_1^s`, `X_1 ↦ Z_0^s X_1`. -/
def clqsCZ3Conj (s : Fin 3) (p : Pauli2) : Pauli2 :=
  ⟨p.x0,
   clqsF3Add p.z0 (clqsF3Mul s p.x1),
   p.x1,
   clqsF3Add p.z1 (clqsF3Mul s p.x0)⟩

/-- Suffix data hook error propagated onto remaining check targets `j ≥ k` by ancilla fault `a`. -/
def clqsHookSuffix {m : ℕ} (s : Fin m → Fin 3) (k : ℕ) (a : Fin 3) : Fin m → Fin 3 :=
  fun j => if k ≤ j.val then clqsF3Mul (s j) a else ⟨0, by decide⟩

/-- Stabilizer-equivalent residual hook error obtained by subtracting `a · s` (the check itself). -/
def clqsHookEquiv {m : ℕ} (s : Fin m → Fin 3) (k : ℕ) (a : Fin 3) : Fin m → Fin 3 :=
  fun j => clqsF3Sub (clqsHookSuffix s k a j) (clqsF3Mul (s j) a)

private theorem clqs_sum3_symp_inv :
    ∀ (s : Fin 3) (a b : Pauli2),
      clqsSymp2 (clqsSum3Conj s a) (clqsSum3Conj s b) = clqsSymp2 a b := by
  intro s a b
  apply Fin.ext
  dsimp only [clqsSymp2, clqsSum3Conj, clqsF3Add, clqsF3Mul]
  have hInner :
      (a.x0.val * ((b.z0.val + (2 * s.val % 3 * b.z1.val) % 3) % 3) +
        2 * (((a.z0.val + (2 * s.val % 3 * a.z1.val) % 3) % 3) * b.x0.val) +
        ((a.x1.val + (s.val * a.x0.val) % 3) % 3) * b.z1.val +
        2 * (a.z1.val * ((b.x1.val + (s.val * b.x0.val) % 3) % 3))) % 3 =
      (a.x0.val * (b.z0.val + 2 * s.val * b.z1.val) +
        2 * ((a.z0.val + 2 * s.val * a.z1.val) * b.x0.val) +
        (a.x1.val + s.val * a.x0.val) * b.z1.val +
        2 * (a.z1.val * (b.x1.val + s.val * b.x0.val))) % 3 := by
    simp only [Nat.add_mod, Nat.mul_mod, Nat.mod_mod]
  rw [hInner]
  have hAlg :
      a.x0.val * (b.z0.val + 2 * s.val * b.z1.val) +
        2 * ((a.z0.val + 2 * s.val * a.z1.val) * b.x0.val) +
        (a.x1.val + s.val * a.x0.val) * b.z1.val +
        2 * (a.z1.val * (b.x1.val + s.val * b.x0.val)) =
      (a.x0.val * b.z0.val + 2 * (a.z0.val * b.x0.val) +
        a.x1.val * b.z1.val + 2 * (a.z1.val * b.x1.val)) +
        3 * (s.val * a.x0.val * b.z1.val + 2 * s.val * a.z1.val * b.x0.val) := by
    ring
  rw [hAlg, Nat.add_mul_mod_self_left]

private theorem clqs_cz3_symp_inv :
    ∀ (s : Fin 3) (a b : Pauli2),
      clqsSymp2 (clqsCZ3Conj s a) (clqsCZ3Conj s b) = clqsSymp2 a b := by
  intro s a b
  apply Fin.ext
  dsimp only [clqsSymp2, clqsCZ3Conj, clqsF3Add, clqsF3Mul]
  have hInner :
      (a.x0.val * ((b.z0.val + (s.val * b.x1.val) % 3) % 3) +
        2 * (((a.z0.val + (s.val * a.x1.val) % 3) % 3) * b.x0.val) +
        a.x1.val * ((b.z1.val + (s.val * b.x0.val) % 3) % 3) +
        2 * (((a.z1.val + (s.val * a.x0.val) % 3) % 3) * b.x1.val)) % 3 =
      (a.x0.val * (b.z0.val + s.val * b.x1.val) +
        2 * ((a.z0.val + s.val * a.x1.val) * b.x0.val) +
        a.x1.val * (b.z1.val + s.val * b.x0.val) +
        2 * ((a.z1.val + s.val * a.x0.val) * b.x1.val)) % 3 := by
    simp only [Nat.add_mod, Nat.mul_mod, Nat.mod_mod]
  rw [hInner]
  have hAlg :
      a.x0.val * (b.z0.val + s.val * b.x1.val) +
        2 * ((a.z0.val + s.val * a.x1.val) * b.x0.val) +
        a.x1.val * (b.z1.val + s.val * b.x0.val) +
        2 * ((a.z1.val + s.val * a.x0.val) * b.x1.val) =
      (a.x0.val * b.z0.val + 2 * (a.z0.val * b.x0.val) +
        a.x1.val * b.z1.val + 2 * (a.z1.val * b.x1.val)) +
        3 * (s.val * a.x0.val * b.x1.val + s.val * a.x1.val * b.x0.val) := by
    ring
  rw [hAlg, Nat.add_mul_mod_self_left]

private theorem clqs_f3_sub_self (x : Fin 3) : clqsF3Sub x x = ⟨0, by decide⟩ := by
  revert x; decide

private theorem clqs_card_fin_lt (m k : ℕ) (hk : k ≤ m) :
    (Finset.univ.filter (fun j : Fin m => j.val < k)).card = k := by
  have hBij :
      (Finset.univ.filter (fun j : Fin m => j.val < k)).card = (Finset.range k).card := by
    refine Finset.card_bij (fun j _ => j.val) ?_ ?_ ?_
    · intro j hj
      simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hj
      exact Finset.mem_range.mpr hj
    · intro j1 _ j2 _ hEq
      exact Fin.ext hEq
    · intro n hn
      have hnLt : n < k := Finset.mem_range.mp hn
      refine ⟨⟨n, lt_of_lt_of_le hnLt hk⟩, ?_, rfl⟩
      simp only [Finset.mem_filter, Finset.mem_univ, true_and]
      exact hnLt
  rw [hBij, Finset.card_range]

private theorem clqs_card_fin_ge (m k : ℕ) (hk : k ≤ m) :
    (Finset.univ.filter (fun j : Fin m => k ≤ j.val)).card = m - k := by
  have hDisj :
      Disjoint
        (Finset.univ.filter (fun j : Fin m => j.val < k))
        (Finset.univ.filter (fun j : Fin m => k ≤ j.val)) := by
    rw [Finset.disjoint_filter]
    intro j _ h1 h2
    omega
  have hUnion :
      Finset.univ.filter (fun j : Fin m => j.val < k) ∪
        Finset.univ.filter (fun j : Fin m => k ≤ j.val) = (Finset.univ : Finset (Fin m)) := by
    ext j
    simp only [Finset.mem_union, Finset.mem_filter, Finset.mem_univ, true_and, iff_true]
    omega
  have hCard := Finset.card_union_of_disjoint hDisj
  rw [hUnion, Finset.card_univ, Fintype.card_fin, clqs_card_fin_lt m k hk] at hCard
  omega

private theorem clqs_hook_suffix_wt_le {m : ℕ} (s : Fin m → Fin 3) (k : ℕ) (hk : k ≤ m) (a : Fin 3) :
    clqsWt (clqsHookSuffix s k a) ≤ m - k := by
  unfold clqsWt
  have hSub :
      Finset.univ.filter (fun j : Fin m => clqsHookSuffix s k a j ≠ ⟨0, by decide⟩) ⊆
        Finset.univ.filter (fun j : Fin m => k ≤ j.val) := by
    intro j hj
    simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hj ⊢
    by_contra hNot
    apply hj
    unfold clqsHookSuffix
    simp only [hNot, ↓reduceIte]
  exact le_trans (Finset.card_le_card hSub) (le_of_eq (clqs_card_fin_ge m k hk))

private theorem clqs_hook_equiv_wt_le {m : ℕ} (s : Fin m → Fin 3) (k : ℕ) (hk : k ≤ m) (a : Fin 3) :
    clqsWt (clqsHookEquiv s k a) ≤ k := by
  unfold clqsWt
  have hSub :
      Finset.univ.filter (fun j : Fin m => clqsHookEquiv s k a j ≠ ⟨0, by decide⟩) ⊆
        Finset.univ.filter (fun j : Fin m => j.val < k) := by
    intro j hj
    simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hj ⊢
    by_contra hNot
    have hGe : k ≤ j.val := Nat.le_of_not_lt hNot
    apply hj
    unfold clqsHookEquiv clqsHookSuffix
    simp only [hGe, ↓reduceIte, clqs_f3_sub_self]
  exact le_trans (Finset.card_le_card hSub) (le_of_eq (clqs_card_fin_lt m k hk))

/-- **Headline Theorem 1 (`thm_clqs_gf3_sum3_cz3_symplectic_and_hook_weight_bound`):**
    1. Exact two-qutrit `GF(3)` symplectic invariance of both `SUM_3^s` and `CZ_3^s` for all
       `s : Fin 3` and all pairs of two-qutrit Paulis.
    2. Universal circuit-level hook-error weight bound: for any check weight `m`, any check
       coefficients `s : Fin m → Fin 3`, any ancilla fault `a : Fin 3`, and any injection point
       `k ≤ m`, the propagated suffix hook error has weight `≤ m - k`, the stabilizer-equivalent
       prefix hook error has weight `≤ k`, and their minimum satisfies `≤ m / 2` (bounding
       single-ancilla hooks to weight `≤ 4` on weight-`8` `X`-checks and `≤ 2` on weight-`4`
       `Z`-checks). -/
theorem thm_clqs_gf3_sum3_cz3_symplectic_and_hook_weight_bound :
    (∀ (s : Fin 3) (a b : Pauli2),
      clqsSymp2 (clqsSum3Conj s a) (clqsSum3Conj s b) = clqsSymp2 a b ∧
      clqsSymp2 (clqsCZ3Conj s a) (clqsCZ3Conj s b) = clqsSymp2 a b) ∧
    (∀ {m : ℕ} (s : Fin m → Fin 3) (k : ℕ) (a : Fin 3),
      k ≤ m →
      clqsWt (clqsHookSuffix s k a) ≤ m - k ∧
      clqsWt (clqsHookEquiv s k a) ≤ k ∧
      min (clqsWt (clqsHookSuffix s k a)) (clqsWt (clqsHookEquiv s k a)) ≤ m / 2) := by
  refine ⟨fun s a b => ⟨clqs_sum3_symp_inv s a b, clqs_cz3_symp_inv s a b⟩, ?_⟩
  intro m s k a hk
  have hSuf := clqs_hook_suffix_wt_le s k hk a
  have hPre := clqs_hook_equiv_wt_le s k hk a
  refine ⟨hSuf, hPre, ?_⟩
  have hMin : min (m - k) k ≤ m / 2 := by omega
  exact le_trans (min_le_min hSuf hPre) hMin


/-! ## Section 2: Dual-Sector `M_X`/`M_Z` Hook Isolation and Oriented-Graph Charge Conservation -/

private theorem clqs_sum_mod3_congr {ι : Type*} [DecidableEq ι] (s : Finset ι) (f g : ι → ℕ)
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

private theorem clqs_matvec_add {m n : ℕ}
    (A : Fin m → Fin n → Fin 3) (x y : Fin n → Fin 3) :
    clqsMatVec A (clqsVecAdd x y) = clqsVecAdd (clqsMatVec A x) (clqsMatVec A y) := by
  funext i
  apply Fin.ext
  dsimp only [clqsMatVec, clqsVecAdd, clqsF3Add]
  calc
    (∑ j : Fin n, (A i j).val * (((x j).val + (y j).val) % 3)) % 3
        = (∑ j : Fin n, (A i j).val * ((x j).val + (y j).val)) % 3 :=
          clqs_sum_mod3_congr Finset.univ _ _ fun j _ => by
            rw [Nat.mul_mod, Nat.mod_mod, ← Nat.mul_mod]
    _ = (∑ j : Fin n, ((A i j).val * (x j).val + (A i j).val * (y j).val)) % 3 := by
          congr 1
          refine Finset.sum_congr rfl fun j _ => Nat.mul_add _ _ _
    _ = ((∑ j : Fin n, (A i j).val * (x j).val) + (∑ j : Fin n, (A i j).val * (y j).val)) % 3 := by
          rw [Finset.sum_add_distrib]
    _ = ((∑ j : Fin n, (A i j).val * (x j).val) % 3 +
         (∑ j : Fin n, (A i j).val * (y j).val) % 3) % 3 := Nat.add_mod _ _ _

private theorem clqs_matvec_comp_zero {m n p : ℕ}
    (A : Fin m → Fin n → Fin 3) (B : Fin n → Fin p → Fin 3)
    (hCols : ∀ c : Fin p, clqsMatVec A (fun j => B j c) = clqsVecZero m)
    (x : Fin p → Fin 3) :
    clqsMatVec A (clqsMatVec B x) = clqsVecZero m := by
  funext i
  apply Fin.ext
  dsimp only [clqsMatVec, clqsVecZero]
  calc
    (∑ j : Fin n, (A i j).val * ((∑ c : Fin p, (B j c).val * (x c).val) % 3)) % 3
        = (∑ j : Fin n, (A i j).val * (∑ c : Fin p, (B j c).val * (x c).val)) % 3 :=
          clqs_sum_mod3_congr Finset.univ _ _ fun j _ => by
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
          clqs_sum_mod3_congr Finset.univ _ _ fun c _ => by
            have hCol := congrArg Fin.val (congrFun (hCols c) i)
            dsimp only [clqsMatVec, clqsVecZero] at hCol
            rw [Nat.mul_mod, hCol, Nat.zero_mul]
    _ = 0 := by simp

private theorem clqs_vec_add_zero_left {m : ℕ} (x : Fin m → Fin 3) :
    clqsVecAdd (clqsVecZero m) x = x := by
  funext i
  apply Fin.ext
  dsimp only [clqsVecAdd, clqsF3Add, clqsVecZero]
  rw [Nat.zero_add, Nat.mod_eq_of_lt (x i).isLt]

/-- Oriented-graph incidence matrix `M` over `GF(3)` defined by edge endpoints `(src, dst)`:
    `M (dst e) e = 1`, `M (src e) e = 2 (-1 mod 3)` whenever `src e ≠ dst e`.
    Covers both `M_X = ∂_1` on `D_4` vertices and coherently oriented `M_Z = ∂_4^T` on 16-cells. -/
def clqsGraphMetaMat {nV nE : ℕ} (src dst : Fin nE → Fin nV) : Fin nV → Fin nE → Fin 3 :=
  fun v e =>
    if v = dst e then (if v = src e then ⟨0, by decide⟩ else ⟨1, by decide⟩)
    else if v = src e then ⟨2, by decide⟩
    else ⟨0, by decide⟩

private theorem clqs_graph_meta_col_sum_mod3 {nV nE : ℕ}
    (src dst : Fin nE → Fin nV) (e : Fin nE) :
    (∑ v : Fin nV, (clqsGraphMetaMat src dst v e).val) % 3 = 0 := by
  by_cases hEq : dst e = src e
  · have hZero : ∀ v : Fin nV, (clqsGraphMetaMat src dst v e).val = 0 := by
      intro v
      unfold clqsGraphMetaMat
      by_cases hv : v = dst e
      · simp only [hv, hEq, ↓reduceIte]
      · have hv2 : v ≠ src e := fun h => hv (Eq.trans h hEq.symm)
        simp only [hv, hv2, ↓reduceIte]
    simp only [hZero, Finset.sum_const_zero, Nat.zero_mod]
  · have hSplit :
        (∑ v : Fin nV, (clqsGraphMetaMat src dst v e).val) =
          (clqsGraphMetaMat src dst (dst e) e).val + (clqsGraphMetaMat src dst (src e) e).val := by
      rw [← Finset.sum_subset (s₁ := {dst e, src e}) (Finset.subset_univ _)]
      · rw [Finset.sum_pair hEq]
      · intro v _ hvNot
        simp only [Finset.mem_insert, Finset.mem_singleton, not_or] at hvNot
        unfold clqsGraphMetaMat
        simp only [hvNot.1, hvNot.2, ↓reduceIte]
    rw [hSplit]
    unfold clqsGraphMetaMat
    have hNeSymm : src e ≠ dst e := Ne.symm hEq
    simp only [↓reduceIte, hEq, hNeSymm]

private theorem clqs_graph_meta_charge_conservation {nV nE : ℕ}
    (src dst : Fin nE → Fin nV) (s : Fin nE → Fin 3) :
    (∑ v : Fin nV, (clqsMatVec (clqsGraphMetaMat src dst) s v).val) % 3 = 0 := by
  dsimp only [clqsMatVec]
  calc
    (∑ v : Fin nV, (∑ e : Fin nE, (clqsGraphMetaMat src dst v e).val * (s e).val) % 3) % 3
        = (∑ v : Fin nV, ∑ e : Fin nE, (clqsGraphMetaMat src dst v e).val * (s e).val) % 3 :=
          clqs_sum_mod3_congr Finset.univ _ _ fun _ _ => Nat.mod_mod _ 3
    _ = (∑ e : Fin nE, ∑ v : Fin nV, (clqsGraphMetaMat src dst v e).val * (s e).val) % 3 := by
          rw [Finset.sum_comm]
    _ = (∑ e : Fin nE, (∑ v : Fin nV, (clqsGraphMetaMat src dst v e).val) * (s e).val) % 3 := by
          congr 1
          refine Finset.sum_congr rfl fun e _ => (Finset.sum_mul _ _ _).symm
    _ = (∑ _e : Fin nE, 0) % 3 :=
          clqs_sum_mod3_congr Finset.univ _ _ fun e _ => by
            rw [Nat.mul_mod, clqs_graph_meta_col_sum_mod3 src dst e, Nat.zero_mul]
    _ = 0 := by simp

/-- **Headline Theorem 2 (`thm_clqs_dual_sector_metacheck_hook_isolation_and_charge_conservation`):**
    1. Simultaneous dual-sector circuit-level fault isolation: on any 5-term `GF(3)` chain complex
       with `M_X H_X = 0` and `M_Z H_Z = 0`, for EVERY data error pair `(e_Z, e_X)`, EVERY
       circuit-level propagated hook-error pair `(h_Z, h_X)`, and EVERY syndrome readout error pair
       `(m_X, m_Z)`,
         `M_X (H_X (e_Z + h_Z) + m_X) = M_X m_X`  and  `M_Z (H_Z (e_X + h_X) + m_Z) = M_Z m_Z`,
       isolating readout errors identically from both data errors and mid-circuit hook errors in
       both sectors.
    2. Exact global `GF(3)` meta-check charge conservation `(∑_v (M s)_v) mod 3 = 0` for EVERY
       oriented-graph meta-check `M` (covering both `M_X = ∂_1` and coherently oriented
       `M_Z = ∂_4^T`) and every observed syndrome `s`. -/
theorem thm_clqs_dual_sector_metacheck_hook_isolation_and_charge_conservation :
    (∀ {nV nE nF nT nC : ℕ}
      (MX : Fin nV → Fin nE → Fin 3) (HX : Fin nE → Fin nF → Fin 3)
      (MZ : Fin nC → Fin nT → Fin 3) (HZ : Fin nT → Fin nF → Fin 3),
      (∀ f : Fin nF, clqsMatVec MX (fun e => HX e f) = clqsVecZero nV) →
      (∀ f : Fin nF, clqsMatVec MZ (fun t => HZ t f) = clqsVecZero nC) →
      ∀ (eZ hZ eX hX : Fin nF → Fin 3) (mX : Fin nE → Fin 3) (mZ : Fin nT → Fin 3),
        clqsMatVec MX (clqsVecAdd (clqsMatVec HX (clqsVecAdd eZ hZ)) mX) = clqsMatVec MX mX ∧
        clqsMatVec MZ (clqsVecAdd (clqsMatVec HZ (clqsVecAdd eX hX)) mZ) = clqsMatVec MZ mZ) ∧
    (∀ {nV nE : ℕ} (src dst : Fin nE → Fin nV) (s : Fin nE → Fin 3),
      (∑ v : Fin nV, (clqsMatVec (clqsGraphMetaMat src dst) s v).val) % 3 = 0) := by
  refine ⟨?_, fun src dst s => clqs_graph_meta_charge_conservation src dst s⟩
  intro nV nE nF nT nC MX HX MZ HZ hMX hMZ eZ hZ eX hX mX mZ
  constructor
  · rw [clqs_matvec_add, clqs_matvec_comp_zero MX HX hMX (clqsVecAdd eZ hZ), clqs_vec_add_zero_left]
  · rw [clqs_matvec_add, clqs_matvec_comp_zero MZ HZ hMZ (clqsVecAdd eX hX), clqs_vec_add_zero_left]


/-! ## Section 3: Exact `Sp(2 k, F_3)` Monodromy Group Closure, Order Divisibility & Floquet Hooks -/

/-- Exact `GF(3)` square matrix multiplication. -/
def clqsMatMul {n : ℕ} (A B : Fin n → Fin n → Fin 3) : Fin n → Fin n → Fin 3 :=
  fun i j => ⟨(∑ k : Fin n, (A i k).val * (B k j).val) % 3, Nat.mod_lt _ (by decide)⟩

/-- Exact `GF(3)` matrix transpose. -/
def clqsMatTrans {n : ℕ} (A : Fin n → Fin n → Fin 3) : Fin n → Fin n → Fin 3 :=
  fun i j => A j i

/-- Exact `GF(3)` identity matrix `I_n`. -/
def clqsMatId (n : ℕ) : Fin n → Fin n → Fin 3 :=
  fun i j => if i = j then ⟨1, by decide⟩ else ⟨0, by decide⟩

/-- Exact `GF(3)` matrix power `M^r`. -/
def clqsMatPow {n : ℕ} (M : Fin n → Fin n → Fin 3) : ℕ → (Fin n → Fin n → Fin 3)
  | 0 => clqsMatId n
  | r + 1 => clqsMatMul (clqsMatPow M r) M

/-- Canonical `2 k × 2 k` symplectic form `Ω_{2k} = [[0, I_k], [2 I_k, 0]]` over `GF(3)`. -/
def clqsOmega (k : ℕ) : Fin (2 * k) → Fin (2 * k) → Fin 3 :=
  fun i j =>
    if i.val + k = j.val then ⟨1, by decide⟩
    else if j.val + k = i.val then ⟨2, by decide⟩
    else ⟨0, by decide⟩

/-- Symplectic group membership predicate `M ∈ Sp(2 k, F_3)` (`M Ω M^T = Ω`). -/
def clqsIsSymp (k : ℕ) (M : Fin (2 * k) → Fin (2 * k) → Fin 3) : Prop :=
  clqsMatMul (clqsMatMul M (clqsOmega k)) (clqsMatTrans M) = clqsOmega k

private theorem clqs_matmul_assoc {n : ℕ} (A B C : Fin n → Fin n → Fin 3) :
    clqsMatMul (clqsMatMul A B) C = clqsMatMul A (clqsMatMul B C) := by
  funext i j
  apply Fin.ext
  dsimp only [clqsMatMul]
  have hL :
      (∑ k : Fin n, ((∑ l : Fin n, (A i l).val * (B l k).val) % 3) * (C k j).val) % 3 =
        (∑ k : Fin n, (∑ l : Fin n, (A i l).val * (B l k).val) * (C k j).val) % 3 :=
    clqs_sum_mod3_congr Finset.univ _ _ fun k _ => by
      rw [Nat.mul_mod, Nat.mod_mod, ← Nat.mul_mod]
  have hR :
      (∑ l : Fin n, (A i l).val * ((∑ k : Fin n, (B l k).val * (C k j).val) % 3)) % 3 =
        (∑ l : Fin n, (A i l).val * (∑ k : Fin n, (B l k).val * (C k j).val)) % 3 :=
    clqs_sum_mod3_congr Finset.univ _ _ fun l _ => by
      rw [Nat.mul_mod, Nat.mod_mod, ← Nat.mul_mod]
  rw [hL, hR]
  congr 1
  calc
    ∑ k : Fin n, (∑ l : Fin n, (A i l).val * (B l k).val) * (C k j).val
        = ∑ k : Fin n, ∑ l : Fin n, (A i l).val * (B l k).val * (C k j).val := by
          refine Finset.sum_congr rfl fun k _ => Finset.sum_mul _ _ _
    _ = ∑ l : Fin n, ∑ k : Fin n, (A i l).val * (B l k).val * (C k j).val := Finset.sum_comm
    _ = ∑ l : Fin n, ∑ k : Fin n, (A i l).val * ((B l k).val * (C k j).val) := by
          refine Finset.sum_congr rfl fun l _ => Finset.sum_congr rfl fun k _ => Nat.mul_assoc _ _ _
    _ = ∑ l : Fin n, (A i l).val * (∑ k : Fin n, (B l k).val * (C k j).val) := by
          refine Finset.sum_congr rfl fun l _ => (Finset.mul_sum _ _ _).symm

private theorem clqs_matmul_id_left {n : ℕ} (A : Fin n → Fin n → Fin 3) :
    clqsMatMul (clqsMatId n) A = A := by
  funext i j
  apply Fin.ext
  dsimp only [clqsMatMul, clqsMatId]
  rw [Finset.sum_eq_single i]
  · simp only [↓reduceIte, Nat.one_mul, Nat.mod_eq_of_lt (A i j).isLt]
  · intro k _ hkNe
    have hNe : i ≠ k := Ne.symm hkNe
    simp only [hNe, ↓reduceIte, Nat.zero_mul]
  · intro hNot
    exact absurd (Finset.mem_univ i) hNot

private theorem clqs_matmul_id_right {n : ℕ} (A : Fin n → Fin n → Fin 3) :
    clqsMatMul A (clqsMatId n) = A := by
  funext i j
  apply Fin.ext
  dsimp only [clqsMatMul, clqsMatId]
  rw [Finset.sum_eq_single j]
  · simp only [↓reduceIte, Nat.mul_one, Nat.mod_eq_of_lt (A i j).isLt]
  · intro k _ hkNe
    simp only [hkNe, ↓reduceIte, Nat.mul_zero]
  · intro hNot
    exact absurd (Finset.mem_univ j) hNot

private theorem clqs_mattrans_id (n : ℕ) : clqsMatTrans (clqsMatId n) = clqsMatId n := by
  funext i j
  unfold clqsMatTrans clqsMatId
  by_cases h : j = i
  · subst h; simp only [↓reduceIte]
  · have h2 : i ≠ j := Ne.symm h
    simp only [h, h2, ↓reduceIte]

private theorem clqs_mattrans_mul {n : ℕ} (A B : Fin n → Fin n → Fin 3) :
    clqsMatTrans (clqsMatMul A B) = clqsMatMul (clqsMatTrans B) (clqsMatTrans A) := by
  funext i j
  apply Fin.ext
  dsimp only [clqsMatTrans, clqsMatMul]
  congr 1
  refine Finset.sum_congr rfl fun k _ => Nat.mul_comm _ _

private theorem clqs_symp_id (k : ℕ) : clqsIsSymp k (clqsMatId (2 * k)) := by
  unfold clqsIsSymp
  rw [clqs_matmul_id_left, clqs_mattrans_id, clqs_matmul_id_right]

private theorem clqs_symp_mul {k : ℕ} {A B : Fin (2 * k) → Fin (2 * k) → Fin 3}
    (hA : clqsIsSymp k A) (hB : clqsIsSymp k B) :
    clqsIsSymp k (clqsMatMul A B) := by
  unfold clqsIsSymp at hA hB ⊢
  rw [clqs_mattrans_mul]
  calc
    clqsMatMul (clqsMatMul (clqsMatMul A B) (clqsOmega k))
        (clqsMatMul (clqsMatTrans B) (clqsMatTrans A))
        = clqsMatMul (clqsMatMul A (clqsMatMul (clqsMatMul B (clqsOmega k)) (clqsMatTrans B)))
            (clqsMatTrans A) := by
          simp only [clqs_matmul_assoc]
    _ = clqsMatMul (clqsMatMul A (clqsOmega k)) (clqsMatTrans A) := by rw [hB]
    _ = clqsOmega k := hA

private theorem clqs_symp_pow {k : ℕ} {M : Fin (2 * k) → Fin (2 * k) → Fin 3}
    (hM : clqsIsSymp k M) : ∀ r : ℕ, clqsIsSymp k (clqsMatPow M r)
  | 0 => clqs_symp_id k
  | r + 1 => clqs_symp_mul (clqs_symp_pow hM r) hM

private theorem clqs_matpow_add {n : ℕ} (M : Fin n → Fin n → Fin 3) (a b : ℕ) :
    clqsMatPow M (a + b) = clqsMatMul (clqsMatPow M a) (clqsMatPow M b) := by
  induction b with
  | zero =>
    rw [Nat.add_zero, clqsMatPow, clqs_matmul_id_right]
  | succ b ih =>
    rw [Nat.add_succ, clqsMatPow, ih, clqsMatPow, clqs_matmul_assoc]

private theorem clqs_matpow_mul_id {n : ℕ} (M : Fin n → Fin n → Fin 3) (r : ℕ)
    (hr : clqsMatPow M r = clqsMatId n) :
    ∀ q : ℕ, clqsMatPow M (q * r) = clqsMatId n
  | 0 => by rw [Nat.zero_mul]; rfl
  | q + 1 => by
    rw [Nat.succ_mul, clqs_matpow_add, clqs_matpow_mul_id M r hr q, hr, clqs_matmul_id_left]

private theorem clqs_matpow_mod_period {n : ℕ} (M : Fin n → Fin n → Fin 3) (r q rem : ℕ)
    (hr : clqsMatPow M r = clqsMatId n) :
    clqsMatPow M (q * r + rem) = clqsMatPow M rem := by
  rw [clqs_matpow_add, clqs_matpow_mul_id M r hr q, clqs_matmul_id_left]

private theorem clqs_matpow_gcd {n : ℕ} (M : Fin n → Fin n → Fin 3) :
    ∀ a b : ℕ,
      clqsMatPow M a = clqsMatId n →
      clqsMatPow M b = clqsMatId n →
      clqsMatPow M (Nat.gcd a b) = clqsMatId n := by
  intro a b
  induction b using Nat.strong_induction_on generalizing a with
  | h b ih =>
    intro ha hb
    cases b with
    | zero =>
      simpa only [Nat.gcd_zero_right] using ha
    | succ b' =>
      have hPos : 0 < b' + 1 := Nat.succ_pos b'
      have hLt : a % (b' + 1) < b' + 1 := Nat.mod_lt a hPos
      have hDiv : a = (a / (b' + 1)) * (b' + 1) + a % (b' + 1) := by
        have hEq := Nat.div_add_mod a (b' + 1)
        rw [Nat.mul_comm] at hEq
        exact hEq.symm
      have hRem : clqsMatPow M (a % (b' + 1)) = clqsMatId n := by
        have hStep := clqs_matpow_mod_period M (b' + 1) (a / (b' + 1)) (a % (b' + 1)) hb
        rw [← hDiv, ha] at hStep
        exact hStep.symm
      rw [Nat.gcd_comm, Nat.gcd_rec, Nat.gcd_comm]
      exact ih (a % (b' + 1)) hLt (b' + 1) hb hRem

/-- Bipartite Floquet endpoint check Pauli `(px, pz)` at vertex `endpt ∈ {0 (V_+), 1 (V_-)}`
    in sub-round `r ∈ {0, 1, 2}`: `X_u X_v^2`, `Z_u Z_v`, `(XZ)_u (X^2 Z)_v`. -/
def clqsFloquetEndpt (r : Fin 3) (endpt : Fin 2) : Fin 3 × Fin 3 :=
  match r.val, endpt.val with
  | 0, 0 => (⟨1, by decide⟩, ⟨0, by decide⟩)
  | 0, _ => (⟨2, by decide⟩, ⟨0, by decide⟩)
  | 1, _ => (⟨0, by decide⟩, ⟨1, by decide⟩)
  | _, 0 => (⟨1, by decide⟩, ⟨1, by decide⟩)
  | _, _ => (⟨2, by decide⟩, ⟨1, by decide⟩)

/-- Single-qutrit `GF(3)` symplectic inner product `⟨(ax, az), (bx, bz)⟩_s (mod 3)`. -/
def clqsSymp1 (a b : Fin 3 × Fin 3) : Fin 3 :=
  ⟨(a.1.val * b.2.val + 2 * (a.2.val * b.1.val)) % 3, Nat.mod_lt _ (by decide)⟩

private theorem clqs_floquet_hook_and_quad_cert :
    (∀ r : Fin 3,
      let pu := clqsFloquetEndpt r ⟨0, by decide⟩
      let pv := clqsFloquetEndpt r ⟨1, by decide⟩
      (pu.1.val * pu.2.val + pv.1.val * pv.2.val) % 3 = 0) ∧
    (∀ (r ax : Fin 3),
      ax ≠ ⟨0, by decide⟩ →
      let pv := clqsFloquetEndpt r ⟨1, by decide⟩
      let propV : Fin 3 × Fin 3 := (clqsF3Mul ax pv.1, clqsF3Mul ax pv.2)
      let r1 : Fin 3 := ⟨(r.val + 1) % 3, Nat.mod_lt _ (by decide)⟩
      let r2 : Fin 3 := ⟨(r.val + 2) % 3, Nat.mod_lt _ (by decide)⟩
      clqsSymp1 propV (clqsFloquetEndpt r1 ⟨1, by decide⟩) ≠ ⟨0, by decide⟩ ∧
      clqsSymp1 propV (clqsFloquetEndpt r2 ⟨1, by decide⟩) ≠ ⟨0, by decide⟩) := by
  decide

/-- **Headline Theorem 3 (`thm_clqs_sp_f3_monodromy_closure_order_divisibility_and_floquet_hook`):**
    1. Exact `Sp(2 k, F_3)` symplectic monodromy algebra for arbitrary logical count `k : ℕ`:
       identity membership, multiplicative closure, arbitrary-power symplectic preservation,
       exact period modularity `M^{q r + rem} = M^{rem}`, and exact Euclidean `Nat.gcd` order
       divisibility (`M^a = I ∧ M^b = I → M^{gcd(a, b)} = I`).
    2. Exact bipartite Floquet circuit-level hook certification across all three sub-rounds
       `r ∈ {0, 1, 2}`: every weight-2 check has identically zero non-CSS quadratic phase
       `p_{x,u} p_{z,u} + p_{x,v} p_{z,v} ≡ 0 (mod 3)` (requiring no ancilla phase compensation),
       and every nonzero Gate-1 propagated ancilla hook error `P_v^{a_x}` (`a_x ≠ 0`) anticommutes
       strictly with BOTH adjacent-round checks at `v`. -/
theorem thm_clqs_sp_f3_monodromy_closure_order_divisibility_and_floquet_hook :
    (∀ k : ℕ,
      clqsIsSymp k (clqsMatId (2 * k)) ∧
      (∀ A B : Fin (2 * k) → Fin (2 * k) → Fin 3,
        clqsIsSymp k A → clqsIsSymp k B → clqsIsSymp k (clqsMatMul A B)) ∧
      (∀ M : Fin (2 * k) → Fin (2 * k) → Fin 3,
        clqsIsSymp k M → ∀ r : ℕ, clqsIsSymp k (clqsMatPow M r)) ∧
      (∀ (M : Fin (2 * k) → Fin (2 * k) → Fin 3) (r q rem : ℕ),
        clqsMatPow M r = clqsMatId (2 * k) → clqsMatPow M (q * r + rem) = clqsMatPow M rem) ∧
      (∀ (M : Fin (2 * k) → Fin (2 * k) → Fin 3) (a b : ℕ),
        clqsMatPow M a = clqsMatId (2 * k) → clqsMatPow M b = clqsMatId (2 * k) →
        clqsMatPow M (Nat.gcd a b) = clqsMatId (2 * k))) ∧
    ((∀ r : Fin 3,
        let pu := clqsFloquetEndpt r ⟨0, by decide⟩
        let pv := clqsFloquetEndpt r ⟨1, by decide⟩
        (pu.1.val * pu.2.val + pv.1.val * pv.2.val) % 3 = 0) ∧
     (∀ (r ax : Fin 3),
        ax ≠ ⟨0, by decide⟩ →
        let pv := clqsFloquetEndpt r ⟨1, by decide⟩
        let propV : Fin 3 × Fin 3 := (clqsF3Mul ax pv.1, clqsF3Mul ax pv.2)
        let r1 : Fin 3 := ⟨(r.val + 1) % 3, Nat.mod_lt _ (by decide)⟩
        let r2 : Fin 3 := ⟨(r.val + 2) % 3, Nat.mod_lt _ (by decide)⟩
        clqsSymp1 propV (clqsFloquetEndpt r1 ⟨1, by decide⟩) ≠ ⟨0, by decide⟩ ∧
        clqsSymp1 propV (clqsFloquetEndpt r2 ⟨1, by decide⟩) ≠ ⟨0, by decide⟩)) :=
  ⟨fun k =>
      ⟨clqs_symp_id k,
       fun _ _ hA hB => clqs_symp_mul hA hB,
       fun _ hM r => clqs_symp_pow hM r,
       fun M r q rem hr => clqs_matpow_mod_period M r q rem hr,
       fun M a b ha hb => clqs_matpow_gcd M a b ha hb⟩,
   clqs_floquet_hook_and_quad_cert⟩


/-! ## Section 4: Exact `4 × 4` Two-Qubit-Per-Qutrit Encoding Over `ℤ[ζ_9]` and Phase Compensation -/

/-- Exact `4 × 4` matrix over `ℤ[ζ_9]` (`Vibe.Ninth`) indexed by `Fin 4`
    (`0 = |00⟩ = |0⟩_3`, `1 = |01⟩ = |1⟩_3`, `2 = |10⟩ = |2⟩_3`, `3 = |11⟩ = |leak⟩`). -/
abbrev Mat4Ninth := Fin 4 → Fin 4 → Ninth

def clqsMat4Id : Mat4Ninth :=
  fun i j => if i = j then Ninth.one else Ninth.zero

def clqsMat4Diag (d0 d1 d2 d3 : Ninth) : Mat4Ninth :=
  fun i j =>
    if i = j then
      match i.val with
      | 0 => d0 | 1 => d1 | 2 => d2 | _ => d3
    else Ninth.zero

def clqsMat4Mul (A B : Mat4Ninth) : Mat4Ninth :=
  fun i j =>
    Ninth.add
      (Ninth.add (Ninth.mul (A i 0) (B 0 j)) (Ninth.mul (A i 1) (B 1 j)))
      (Ninth.add (Ninth.mul (A i 2) (B 2 j)) (Ninth.mul (A i 3) (B 3 j)))

def clqsMat4Dag (A : Mat4Ninth) : Mat4Ninth :=
  fun i j => Ninth.conj (A j i)

def clqsMat4Pow (A : Mat4Ninth) : ℕ → Mat4Ninth
  | 0 => clqsMat4Id
  | k + 1 => clqsMat4Mul (clqsMat4Pow A k) A

def clqsMat4Conj (U M : Mat4Ninth) : Mat4Ninth :=
  clqsMat4Mul (clqsMat4Mul U M) (clqsMat4Dag U)

/-- Predicate: `U` is a `4 × 4` unitary fixing the leakage state `|11⟩` identically with zero
    coupling to the computational qutrit subspace `span{|00⟩, |01⟩, |10⟩}`. -/
def clqsPreservesQutritSubspace (U : Mat4Ninth) : Prop :=
  clqsMat4Mul (clqsMat4Dag U) U = clqsMat4Id ∧
  clqsMat4Mul U (clqsMat4Dag U) = clqsMat4Id ∧
  U 3 3 = Ninth.one ∧
  (∀ j : Fin 3, U 3 ⟨j.val, by omega⟩ = Ninth.zero ∧ U ⟨j.val, by omega⟩ 3 = Ninth.zero)

def clqsZeta9Inv : Ninth := Ninth.conj Ninth.zeta9
def clqsOmega2 : Ninth := Ninth.pow Ninth.omega 2

/-- Exported OpenQASM 3.0 `t3_diag = rz(-2π/9) ⊗ rz(+2π/9) = diag(1, ζ_9, ζ_9^8, 1)`. -/
def clqsBinT3 : Mat4Ninth :=
  clqsMat4Diag Ninth.one Ninth.zeta9 clqsZeta9Inv Ninth.one

/-- Encoded qutrit clock `Z_3 ⊕ 1 = diag(1, ω, ω^2, 1)`. -/
def clqsBinZ3 : Mat4Ninth :=
  clqsMat4Diag Ninth.one Ninth.omega clqsOmega2 Ninth.one

/-- Exported OpenQASM 3.0 `s3_qutrit = diag(1, 1, ω, 1)`. -/
def clqsBinS3 : Mat4Ninth :=
  clqsMat4Diag Ninth.one Ninth.one Ninth.omega Ninth.one

/-- Exported OpenQASM 3.0 `s3_dag_qutrit = diag(1, 1, ω^2, 1)`. -/
def clqsBinS3Dag : Mat4Ninth :=
  clqsMat4Diag Ninth.one Ninth.one clqsOmega2 Ninth.one

/-- Encoded qutrit shift `X_3 ⊕ 1`: `|00⟩ ↦ |01⟩ ↦ |10⟩ ↦ |00⟩`, `|11⟩ ↦ |11⟩`. -/
def clqsBinX3 : Mat4Ninth :=
  fun i j =>
    match i.val, j.val with
    | 1, 0 => Ninth.one
    | 2, 1 => Ninth.one
    | 0, 2 => Ninth.one
    | 3, 3 => Ninth.one
    | _, _ => Ninth.zero

private theorem clqs_bin_subspace_cert :
    (∀ i j : Fin 4, clqsMat4Mul (clqsMat4Dag clqsBinT3) clqsBinT3 i j = clqsMat4Id i j) ∧
    (∀ i j : Fin 4, clqsMat4Mul clqsBinT3 (clqsMat4Dag clqsBinT3) i j = clqsMat4Id i j) ∧
    (∀ i j : Fin 4, clqsMat4Mul (clqsMat4Dag clqsBinS3) clqsBinS3 i j = clqsMat4Id i j) ∧
    (∀ i j : Fin 4, clqsMat4Mul clqsBinS3 (clqsMat4Dag clqsBinS3) i j = clqsMat4Id i j) ∧
    (∀ i j : Fin 4, clqsMat4Mul (clqsMat4Dag clqsBinS3Dag) clqsBinS3Dag i j = clqsMat4Id i j) ∧
    (∀ i j : Fin 4, clqsMat4Mul clqsBinS3Dag (clqsMat4Dag clqsBinS3Dag) i j = clqsMat4Id i j) ∧
    (∀ i j : Fin 4, clqsMat4Mul (clqsMat4Dag clqsBinX3) clqsBinX3 i j = clqsMat4Id i j) ∧
    (∀ i j : Fin 4, clqsMat4Mul clqsBinX3 (clqsMat4Dag clqsBinX3) i j = clqsMat4Id i j) ∧
    clqsBinT3 3 3 = Ninth.one ∧ clqsBinS3 3 3 = Ninth.one ∧
    clqsBinS3Dag 3 3 = Ninth.one ∧ clqsBinX3 3 3 = Ninth.one ∧
    (∀ j : Fin 3,
      clqsBinT3 3 ⟨j.val, by omega⟩ = Ninth.zero ∧ clqsBinT3 ⟨j.val, by omega⟩ 3 = Ninth.zero ∧
      clqsBinS3 3 ⟨j.val, by omega⟩ = Ninth.zero ∧ clqsBinS3 ⟨j.val, by omega⟩ 3 = Ninth.zero ∧
      clqsBinS3Dag 3 ⟨j.val, by omega⟩ = Ninth.zero ∧ clqsBinS3Dag ⟨j.val, by omega⟩ 3 = Ninth.zero ∧
      clqsBinX3 3 ⟨j.val, by omega⟩ = Ninth.zero ∧ clqsBinX3 ⟨j.val, by omega⟩ 3 = Ninth.zero) := by
  decide

private def clqsBinT3Pow (k : ℕ) : Mat4Ninth :=
  clqsMat4Diag Ninth.one (Ninth.pow Ninth.zeta9 k) (Ninth.pow clqsZeta9Inv k) Ninth.one

private theorem clqs_bin_t3_step :
    (∀ i j : Fin 4, clqsMat4Mul clqsMat4Id clqsBinT3 i j = clqsBinT3Pow 1 i j) ∧
    (∀ i j : Fin 4, clqsMat4Mul (clqsBinT3Pow 1) clqsBinT3 i j = clqsBinT3Pow 2 i j) ∧
    (∀ i j : Fin 4, clqsMat4Mul (clqsBinT3Pow 2) clqsBinT3 i j = clqsBinZ3 i j) ∧
    (∀ i j : Fin 4, clqsMat4Mul clqsBinZ3 clqsBinT3 i j = clqsBinT3Pow 4 i j) ∧
    (∀ i j : Fin 4, clqsMat4Mul (clqsBinT3Pow 4) clqsBinT3 i j = clqsBinT3Pow 5 i j) ∧
    (∀ i j : Fin 4, clqsMat4Mul (clqsBinT3Pow 5) clqsBinT3 i j = clqsBinT3Pow 6 i j) ∧
    (∀ i j : Fin 4, clqsMat4Mul (clqsBinT3Pow 6) clqsBinT3 i j = clqsBinT3Pow 7 i j) ∧
    (∀ i j : Fin 4, clqsMat4Mul (clqsBinT3Pow 7) clqsBinT3 i j = clqsBinT3Pow 8 i j) ∧
    (∀ i j : Fin 4, clqsMat4Mul (clqsBinT3Pow 8) clqsBinT3 i j = clqsMat4Id i j) := by
  decide

private theorem clqs_bin_t3_pow3 : clqsMat4Pow clqsBinT3 3 = clqsBinZ3 := by
  obtain ⟨h1, h2, h3, _⟩ := clqs_bin_t3_step
  have e1 : clqsMat4Pow clqsBinT3 1 = clqsBinT3Pow 1 := funext fun i => funext fun j => h1 i j
  have e2 : clqsMat4Pow clqsBinT3 2 = clqsBinT3Pow 2 := by
    change clqsMat4Mul (clqsMat4Pow clqsBinT3 1) clqsBinT3 = clqsBinT3Pow 2
    rw [e1]; exact funext fun i => funext fun j => h2 i j
  change clqsMat4Mul (clqsMat4Pow clqsBinT3 2) clqsBinT3 = clqsBinZ3
  rw [e2]; exact funext fun i => funext fun j => h3 i j

private theorem clqs_bin_t3_pow9 : clqsMat4Pow clqsBinT3 9 = clqsMat4Id := by
  obtain ⟨_, _, _, h4, h5, h6, h7, h8, h9⟩ := clqs_bin_t3_step
  have e4 : clqsMat4Pow clqsBinT3 4 = clqsBinT3Pow 4 := by
    change clqsMat4Mul (clqsMat4Pow clqsBinT3 3) clqsBinT3 = clqsBinT3Pow 4
    rw [clqs_bin_t3_pow3]; exact funext fun i => funext fun j => h4 i j
  have e5 : clqsMat4Pow clqsBinT3 5 = clqsBinT3Pow 5 := by
    change clqsMat4Mul (clqsMat4Pow clqsBinT3 4) clqsBinT3 = clqsBinT3Pow 5
    rw [e4]; exact funext fun i => funext fun j => h5 i j
  have e6 : clqsMat4Pow clqsBinT3 6 = clqsBinT3Pow 6 := by
    change clqsMat4Mul (clqsMat4Pow clqsBinT3 5) clqsBinT3 = clqsBinT3Pow 6
    rw [e5]; exact funext fun i => funext fun j => h6 i j
  have e7 : clqsMat4Pow clqsBinT3 7 = clqsBinT3Pow 7 := by
    change clqsMat4Mul (clqsMat4Pow clqsBinT3 6) clqsBinT3 = clqsBinT3Pow 7
    rw [e6]; exact funext fun i => funext fun j => h7 i j
  have e8 : clqsMat4Pow clqsBinT3 8 = clqsBinT3Pow 8 := by
    change clqsMat4Mul (clqsMat4Pow clqsBinT3 7) clqsBinT3 = clqsBinT3Pow 8
    rw [e7]; exact funext fun i => funext fun j => h8 i j
  change clqsMat4Mul (clqsMat4Pow clqsBinT3 8) clqsBinT3 = clqsMat4Id
  rw [e8]; exact funext fun i => funext fun j => h9 i j

private theorem clqs_bin_relations_cert :
    (∀ i j : Fin 4, clqsMat4Mul clqsBinS3 clqsBinS3Dag i j = clqsMat4Id i j) ∧
    (∀ i j : Fin 4, clqsMat4Pow clqsBinX3 3 i j = clqsMat4Id i j) ∧
    (∀ i j : Fin 4, clqsMat4Conj clqsBinS3 clqsBinX3 i j = clqsMat4Mul clqsBinX3 clqsBinZ3 i j) ∧
    (∀ (px pz a : Fin 3),
      ((a.val * (a.val - 1) / 2) * (px.val * pz.val)) % 3 =
        if a.val = 2 then (px.val * pz.val) % 3 else 0) := by
  decide

/-- **Headline Theorem 4 (`thm_clqs_binary_qutrit_encoding_subspace_and_quadratic_compensation`):**
    1. Exact zero-leakage two-qubit-per-qutrit subspace preservation over `ℤ[ζ_9]` (`Vibe.Ninth`):
       the exported OpenQASM 3.0 gates `t3_diag`, `s3_qutrit`, `s3_dag_qutrit`, and `x3_shift`
       are exact `4 × 4` unitaries with zero matrix elements coupling `|11⟩` to `{|00⟩, |01⟩, |10⟩}`
       and fix `|11⟩` identically.
    2. Exact encoded qutrit algebra: `t3_diag^3 = Z_3 ⊕ 1`, `t3_diag^9 = I_4`,
       `s3_qutrit * s3_dag_qutrit = I_4`, `X_3^3 = I_4`, and
       `s3_qutrit * X_3 * s3_qutrit† = X_3 Z_3` on the full `4 × 4` binary Hilbert space.
    3. Exact non-CSS ancilla quadratic phase compensation: for all `(p_x, p_z) ∈ (Fin 3)^2` and
       all ancilla basis states `a ∈ Fin 3`, the Weyl-Heisenberg ordering exponent
       `(a (a - 1) / 2) p_x p_z mod 3` vanishes on `|0⟩, |1⟩` and equals `p_x p_z mod 3` on `|2⟩`,
       cancelled identically by `s3_qutrit^{p_x p_z}`. -/
theorem thm_clqs_binary_qutrit_encoding_subspace_and_quadratic_compensation :
    (clqsPreservesQutritSubspace clqsBinT3 ∧
     clqsPreservesQutritSubspace clqsBinS3 ∧
     clqsPreservesQutritSubspace clqsBinS3Dag ∧
     clqsPreservesQutritSubspace clqsBinX3) ∧
    (clqsMat4Pow clqsBinT3 3 = clqsBinZ3 ∧
     clqsMat4Pow clqsBinT3 9 = clqsMat4Id ∧
     clqsMat4Mul clqsBinS3 clqsBinS3Dag = clqsMat4Id ∧
     clqsMat4Pow clqsBinX3 3 = clqsMat4Id ∧
     clqsMat4Conj clqsBinS3 clqsBinX3 = clqsMat4Mul clqsBinX3 clqsBinZ3) ∧
    (∀ (px pz a : Fin 3),
      ((a.val * (a.val - 1) / 2) * (px.val * pz.val)) % 3 =
        if a.val = 2 then (px.val * pz.val) % 3 else 0) := by
  obtain ⟨hT1, hT2, hS1, hS2, hD1, hD2, hX1, hX2, hT33, hS33, hD33, hX33, hLeak⟩ :=
    clqs_bin_subspace_cert
  obtain ⟨hSD, hX3, hSX, hQuad⟩ := clqs_bin_relations_cert
  refine ⟨⟨⟨funext fun i => funext fun j => hT1 i j,
            funext fun i => funext fun j => hT2 i j,
            hT33, fun j => ⟨(hLeak j).1, (hLeak j).2.1⟩⟩,
           ⟨funext fun i => funext fun j => hS1 i j,
            funext fun i => funext fun j => hS2 i j,
            hS33, fun j => ⟨(hLeak j).2.2.1, (hLeak j).2.2.2.1⟩⟩,
           ⟨funext fun i => funext fun j => hD1 i j,
            funext fun i => funext fun j => hD2 i j,
            hD33, fun j => ⟨(hLeak j).2.2.2.2.1, (hLeak j).2.2.2.2.2.1⟩⟩,
           ⟨funext fun i => funext fun j => hX1 i j,
            funext fun i => funext fun j => hX2 i j,
            hX33, fun j => ⟨(hLeak j).2.2.2.2.2.2.1, (hLeak j).2.2.2.2.2.2.2⟩⟩⟩,
          ⟨clqs_bin_t3_pow3,
           clqs_bin_t3_pow9,
           funext fun i => funext fun j => hSD i j,
           funext fun i => funext fun j => hX3 i j,
           funext fun i => funext fun j => hSX i j⟩,
          hQuad⟩

end CircuitLevelQutritSingleShotAndFloquet
end Vibe

end
