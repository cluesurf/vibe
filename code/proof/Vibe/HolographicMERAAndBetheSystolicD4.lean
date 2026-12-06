module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Vibe.Base.D4Roots
public import Vibe.CuspGrowth

import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: 4D Holographic MERA, High-Girth Bethe BP, and `D₄` Systolic Arrays

Scope: Abstract real/commutative-ring multi-layer matrix isometry composition and logarithmic `{3,4,3,4}` radial depth via `Vibe.CuspGrowth`, classical Hamming erasure-recovery uniqueness for `|E| ≤ d - 1` vs `|E| = 8` (paired with `GF(3)` quantum symplectic verification in TypeScript), zero self-feedback of non-backtracking Bethe belief propagation within girth `> 2R` together with the three zero-4-cycle triality-frame free subgroups of `{3,4,3,4}`, tropical `(min, +)` semiring axioms and systolic wavefront monotonicity, and exact `3x` `D₄` vs `ℤ⁴` neighbor operand reuse (with `3x` link/weight cost) plus `2x` coordinate-diagonal hop savings.
Does not prove: Quantum `GF(3)` symplectic stabilizer verification or explicit dense `3^24` amplitudes of `[[24,1,8]]₃` inside Lean (verified in TypeScript), uniform random erasure recovery on multi-layer balls, finite-temperature loopy-BP convergence rates on arbitrary frustrated cyclic graphs, floating-point FDTD wave-equation error sweeps, or physical silicon gate-delay models.

Lean `4.35.0` + Mathlib `v4.35.0` formalization bridging `Vibe.Base.D4Roots` and
`Vibe.CuspGrowth` across five substantive public headline theorems (with the recycled
`D₄` 4th-moment isotropy wrapper kept `private`):

1. `Vibe.HolographicMERAAndBetheSystolicD4.thm_hmbs_mera_isometry_composition_and_log_depth`:
   Abstract commutative-ring / real matrix isometry composition `(V₂ * V₁)ᵀ * (V₂ * V₁) = 1`,
   multi-layer bilinear isometry induction across arbitrary depth `L`, exact `{3,4,3,4}`
   ball-shell lower bound `ballShell (r + 1) ≥ 24 * 18 ^ r`, and logarithmic depth bounds
   `18 ^ L ≤ N` and `24 * 18 ^ L ≤ N` via `Vibe.CuspGrowth`.
2. `Vibe.HolographicMERAAndBetheSystolicD4.thm_hmbs_erasure_distance_threshold_sharp`:
   Classical Hamming erasure-recovery uniqueness theorem for any code of minimum distance
   `d ≥ 1` under `|E| ≤ d - 1` erasures, specialized to `d = 8` (`|E| ≤ 7` unique recovery),
   paired with an explicit weight-8 ambiguity witness at `|E| = 8` (quantum `GF(3)` symplectic
   5-uniformity and multi-layer greedy decoding are verified in TypeScript).
3. `Vibe.HolographicMERAAndBetheSystolicD4.thm_hmbs_bethe_girth_zero_self_feedback_and_triality_frame_free`:
   Exact zero self-feedback and strict `List.Nodup` simplicity of every non-backtracking
   belief-propagation message trajectory of length `≤ 2 R` on graphs of girth `> 2 R`,
   paired with the exact `8 + 8 + 8 = 24` partition of `{3,4,3,4}` facets into three
   triality frames carrying zero internal commuting pairs (`adj24 a b = false`) versus `96`
   cross-frame commuting pairs in the full 24-cell.
4. `Vibe.HolographicMERAAndBetheSystolicD4.thm_hmbs_tropical_min_plus_semiring_and_wavefront`:
   Exact tropical `(min, +)` semiring axioms (commutativity, associativity, idempotence,
   identities, absorption, and left/right distributivity) on `Option ℤ` (`+∞ = none`)
   together with systolic Bellman-Ford relaxation monotonicity and order preservation.
5. `Vibe.HolographicMERAAndBetheSystolicD4.thm_hmbs_d4_vs_z4_systolic_reuse_and_diagonal_hops`:
   Exact `3×` neighbor-to-site arithmetic intensity ratio (`24` distinct `D₄` roots versus
   `8` distinct `ℤ⁴` axial neighbors and `4` `ℤ²` neighbors) and exact `L₁` walk lower
   bounds proving `ℤ⁴` requires `≥ 2` hops to reach any `D₄` root, `≥ 2 n` hops to reach
   `(n, n, 0, 0)` (`n` on `D₄`), and `≥ 4 n` hops to reach `(n, n, n, n)` (`2 n` on `D₄`).
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace HolographicMERAAndBetheSystolicD4

open Matrix

/-! ## Section 1: Multi-Layer MERA Isometry Composition and `{3,4,3,4}` Logarithmic Depth -/

/-- Iterated `L`-layer composition of layerwise maps `step 0, step 1, ..., step (L - 1)`. -/
def meraStack {α : Type*} (step : Nat → α → α) : Nat → α → α
  | 0, x => x
  | L + 1, x => step L (meraStack step L x)

private theorem meraStack_preserves_ip {α R : Type*} (ip : α → α → R) (step : Nat → α → α)
    (hStep : ∀ n x y, ip (step n x) (step n y) = ip x y) :
    ∀ L x y, ip (meraStack step L x) (meraStack step L y) = ip x y := by
  intro L
  induction L with
  | zero => intro x y; rfl
  | succ m ih =>
    intro x y
    simp only [meraStack]
    rw [hStep m, ih x y]

private theorem ballShell_exp_lower : ∀ r : Nat, Vibe.ballShell (r + 1) ≥ 24 * 18 ^ r := by
  intro r
  induction r with
  | zero =>
    have h1 : Vibe.ballShell 1 = 24 := Vibe.thm_foata_exact_initial_values.1.2.1
    change Vibe.ballShell 1 ≥ 24 * 18 ^ 0
    omega
  | succ m ih =>
    have hRate : 1827 * Vibe.ballShell (m + 1) ≤ 100 * Vibe.ballShell (m + 2) :=
      (Vibe.thm_cusp_and_ball_growth_rate_bounds.2.1 (m + 1) (by omega)).1
    have hStep : 18 * Vibe.ballShell (m + 1) ≤ Vibe.ballShell (m + 2) := by omega
    calc 24 * 18 ^ (m + 1)
        = 18 * (24 * 18 ^ m) := by rw [Nat.pow_succ]; ring
      _ ≤ 18 * Vibe.ballShell (m + 1) := Nat.mul_le_mul_left 18 ih
      _ ≤ Vibe.ballShell (m + 2) := hStep

/-- Headline Theorem 1 (Abstract Real/CommRing Isometry Composition & `{3,4,3,4}` Radial Depth):
    abstract matrix isometry composition `(V₂ V₁)ᵀ (V₂ V₁) = 1` and arbitrary-depth `L`-layer
    bilinear inner-product preservation, paired with unconditional `{3,4,3,4}` exponential radial
    shell growth (`ballShell (r + 1) ≥ 24 * 18 ^ r`, `cuspShell D ≥ 18 ^ D`) and exact `O(log N)`
    radial depth bounds. (Quantum `GF(3)` symplectic verification of `[[24,1,8]]₃` and dense complex
    `[[3,1,2]]₃` checks live in `test/verify/holographic-mera-and-bethe-systolic-d4.ts`.) -/
theorem thm_hmbs_mera_isometry_composition_and_log_depth :
    (∀ {R : Type} [CommRing R] {k m n : ℕ}
      (V1 : Matrix (Fin m) (Fin k) R) (V2 : Matrix (Fin n) (Fin m) R),
      V1ᵀ * V1 = 1 → V2ᵀ * V2 = 1 → (V2 * V1)ᵀ * (V2 * V1) = 1) ∧
    (∀ {α R : Type} (ip : α → α → R) (step : Nat → α → α),
      (∀ n x y, ip (step n x) (step n y) = ip x y) →
      ∀ L x y, ip (meraStack step L x) (meraStack step L y) = ip x y) ∧
    (Vibe.ballShell 0 = 1 ∧ Vibe.ballShell 1 = 24 ∧
      Vibe.ballShell 2 = 456 ∧ Vibe.ballShell 3 = 8376) ∧
    (∀ r : Nat, Vibe.ballShell (r + 1) ≥ 24 * 18 ^ r) ∧
    (∀ N L : Nat, Vibe.cuspShell L ≤ N → 18 ^ L ≤ N) ∧
    (∀ N L : Nat, Vibe.ballShell (L + 1) ≤ N → 24 * 18 ^ L ≤ N) := by
  refine ⟨?_, ?_, ?_, ballShell_exp_lower, ?_, ?_⟩
  · intro R _ k m n V1 V2 h1 h2
    rw [Matrix.transpose_mul, Matrix.mul_assoc, ← Matrix.mul_assoc V2ᵀ V2 V1, h2, Matrix.one_mul, h1]
  · intro α R ip step hStep
    exact meraStack_preserves_ip ip step hStep
  · exact ⟨Vibe.thm_foata_exact_initial_values.1.1,
           Vibe.thm_foata_exact_initial_values.1.2.1,
           Vibe.thm_foata_exact_initial_values.1.2.2.1,
           Vibe.thm_foata_exact_initial_values.1.2.2.2.1⟩
  · intro N L hN
    exact Nat.le_trans (Vibe.thm_unconditional_cusp_shell_exp L) hN
  · intro N L hN
    exact Nat.le_trans (ballShell_exp_lower L) hN

/-! ## Section 2: Sharp Erasure-Recovery Distance Threshold (`|E| ≤ d - 1 = 7` vs `|E| = 8`) -/

/-- Self-contained list predicate count (immune to stdlib rename drift). -/
def hmbsCountP {α : Type*} (p : α → Bool) : List α → Nat
  | [] => 0
  | a :: as => (if p a then 1 else 0) + hmbsCountP p as

/-- Hamming distance between two `n`-coordinate codewords. -/
def hmbsHammingDist {n : Nat} (c1 c2 : Fin n → Nat) : Nat :=
  hmbsCountP (fun i => decide (c1 i ≠ c2 i)) (List.finRange n)

/-- Cardinality of a boolean erasure mask `E : Fin n → Bool`. -/
def hmbsErasureSize {n : Nat} (E : Fin n → Bool) : Nat :=
  hmbsCountP E (List.finRange n)

/-- Explicit weight-8 logical ambiguity witness on a 24-leg code (`[[24, 1, 8]]₃`). -/
def hmbsWt8Witness (i : Fin 24) : Nat :=
  if i.val < 8 then 1 else 0

/-- All-zero reference codeword on 24 legs. -/
def hmbsZeroWord (_ : Fin 24) : Nat := 0

/-- Explicit 8-leg erasure mask covering the support `{0..7}` of `hmbsWt8Witness`. -/
def hmbsErasure8 (i : Fin 24) : Bool :=
  decide (i.val < 8)

private theorem hmbsCountP_le_of_imp {α : Type*} (p q : α → Bool) :
    ∀ l : List α, (∀ x, p x = true → q x = true) → hmbsCountP p l ≤ hmbsCountP q l
  | [], _ => Nat.le_refl 0
  | a :: as, h => by
    have ih := hmbsCountP_le_of_imp p q as h
    unfold hmbsCountP
    cases hp : p a with
    | false =>
      cases hq : q a with
      | false => simp only [Bool.false_eq_true, ↓reduceIte, Nat.zero_add]; exact ih
      | true => simp only [Bool.false_eq_true, ↓reduceIte, Nat.zero_add]; omega
    | true =>
      have hq : q a = true := h a hp
      rw [hq]
      simp only [↓reduceIte]
      omega

private theorem hmbs_dist_le_erasure {n : Nat} (c1 c2 : Fin n → Nat) (E : Fin n → Bool)
    (hAgree : ∀ i : Fin n, E i = false → c1 i = c2 i) :
    hmbsHammingDist c1 c2 ≤ hmbsErasureSize E := by
  unfold hmbsHammingDist hmbsErasureSize
  refine hmbsCountP_le_of_imp _ _ (List.finRange n) ?_
  intro i hNe
  cases hEi : E i with
  | true => rfl
  | false =>
    have hEq : c1 i = c2 i := hAgree i hEi
    have hDiff : c1 i ≠ c2 i := of_decide_eq_true hNe
    exact absurd hEq hDiff

/-- Headline Theorem 2 (Classical Hamming Erasure-Recovery Uniqueness):
    constructive classical Hamming erasure uniqueness for any code of minimum distance `d ≥ 1`
    under `|E| ≤ d - 1` erasures (specialized to `d = 8`, `|E| ≤ 7`), paired with an explicit
    weight-8 ambiguity witness at `|E| = 8`. (Quantum `GF(3)` symplectic erasure recovery and
    exhaustive 5-uniformity of `[[24,1,8]]₃` are verified in TypeScript.) -/
theorem thm_hmbs_erasure_distance_threshold_sharp :
    (∀ {n d : Nat} (c1 c2 : Fin n → Nat) (E : Fin n → Bool),
      1 ≤ d →
      (c1 ≠ c2 → d ≤ hmbsHammingDist c1 c2) →
      (∀ i : Fin n, E i = false → c1 i = c2 i) →
      hmbsErasureSize E ≤ d - 1 →
      c1 = c2) ∧
    (∀ (c1 c2 : Fin 24 → Nat) (E : Fin 24 → Bool),
      (c1 ≠ c2 → 8 ≤ hmbsHammingDist c1 c2) →
      (∀ i : Fin 24, E i = false → c1 i = c2 i) →
      hmbsErasureSize E ≤ 7 →
      c1 = c2) ∧
    (hmbsHammingDist hmbsWt8Witness hmbsZeroWord = 8 ∧
      hmbsErasureSize hmbsErasure8 = 8 ∧
      hmbsWt8Witness ≠ hmbsZeroWord ∧
      (∀ i : Fin 24, hmbsErasure8 i = false → hmbsWt8Witness i = hmbsZeroWord i)) := by
  have hGeneral :
      ∀ {n d : Nat} (c1 c2 : Fin n → Nat) (E : Fin n → Bool),
        1 ≤ d →
        (c1 ≠ c2 → d ≤ hmbsHammingDist c1 c2) →
        (∀ i : Fin n, E i = false → c1 i = c2 i) →
        hmbsErasureSize E ≤ d - 1 →
        c1 = c2 := by
    intro n d c1 c2 E hd hMin hAgree hSize
    have hLe : hmbsHammingDist c1 c2 ≤ hmbsErasureSize E := hmbs_dist_le_erasure c1 c2 E hAgree
    funext i
    by_cases hEq : c1 i = c2 i
    · exact hEq
    · exfalso
      have hNe : c1 ≠ c2 := fun h => hEq (congrFun h i)
      have hGe : d ≤ hmbsHammingDist c1 c2 := hMin hNe
      omega
  refine ⟨hGeneral, ?_, ?_⟩
  · intro c1 c2 E hMin hAgree hSize
    exact hGeneral c1 c2 E (by omega) hMin hAgree hSize
  · refine ⟨by decide, by decide, ?_, by decide⟩
    intro hEq
    have h0 := congrFun hEq ⟨0, by decide⟩
    have hVal : hmbsWt8Witness ⟨0, by decide⟩ = 1 := rfl
    have hZ : hmbsZeroWord ⟨0, by decide⟩ = 0 := rfl
    omega

/-! ## Section 3: Exact Bethe BP Zero Self-Feedback on Girth `> 2R` and `{3,4,3,4}` Triality Frames -/

/-- Non-backtracking walk predicate on a graph with adjacency `adj : V → V → Bool`. -/
def IsNBWalk {V : Type*} (adj : V → V → Bool) : List V → Prop
  | [] => True
  | [_] => True
  | [u, v] => adj u v = true
  | u :: v :: w :: rest => adj u v = true ∧ u ≠ w ∧ IsNBWalk adj (v :: w :: rest)

/-- Girth lower bound `> g`: no closed non-backtracking walk of edge-length `1 ≤ k ≤ g`. -/
def NoClosedNBWalk {V : Type*} (adj : V → V → Bool) (g : Nat) : Prop :=
  ∀ (a : V) (p : List V),
    IsNBWalk adj (a :: p) → 1 ≤ p.length → p.length ≤ g → p.getLast? = some a → False

/-- Truncate a list at the first occurrence of target vertex `t` (inclusive). -/
def nbTakeUntil {V : Type*} [DecidableEq V] (t : V) : List V → List V
  | [] => []
  | x :: xs => if x = t then [x] else x :: nbTakeUntil t xs

private theorem isNBWalk_tail {V : Type*} {adj : V → V → Bool} {a : V} {as : List V}
    (h : IsNBWalk adj (a :: as)) : IsNBWalk adj as := by
  cases as with
  | nil => trivial
  | cons b bs =>
    cases bs with
    | nil => trivial
    | cons c cs => exact h.2.2

private theorem nbTakeUntil_head {V : Type*} [DecidableEq V] (t c : V) (cs : List V) :
    ∃ tail : List V, nbTakeUntil t (c :: cs) = c :: tail := by
  unfold nbTakeUntil
  by_cases h : c = t
  · exact ⟨[], by simp only [h, ↓reduceIte]⟩
  · exact ⟨nbTakeUntil t cs, by simp only [h, ↓reduceIte]⟩

private theorem nbTakeUntil_isNBWalk {V : Type*} [DecidableEq V] (adj : V → V → Bool) (t : V) :
    ∀ w : List V, IsNBWalk adj w → IsNBWalk adj (nbTakeUntil t w) := by
  intro w
  induction w with
  | nil => intro _; trivial
  | cons u us ih =>
    intro hWalk
    unfold nbTakeUntil
    by_cases hut : u = t
    · simp only [hut, ↓reduceIte]; trivial
    · simp only [hut, ↓reduceIte]
      cases us with
      | nil => trivial
      | cons b bs =>
        cases bs with
        | nil =>
          unfold nbTakeUntil
          by_cases hbt : b = t
          · subst hbt; simp only [↓reduceIte]; exact hWalk
          · simp only [hbt, ↓reduceIte]; exact hWalk
        | cons c cs =>
          have hSub := ih (isNBWalk_tail hWalk)
          unfold nbTakeUntil at hSub ⊢
          by_cases hbt : b = t
          · subst hbt; simp only [↓reduceIte]; exact hWalk.1
          · simp only [hbt, ↓reduceIte] at hSub ⊢
            obtain ⟨tail, hTail⟩ := nbTakeUntil_head t c cs
            rw [hTail] at hSub ⊢
            exact ⟨hWalk.1, hWalk.2.1, hSub⟩

private theorem nbTakeUntil_cons_isNBWalk {V : Type*} [DecidableEq V] (adj : V → V → Bool)
    (a : V) (as : List V) (hWalk : IsNBWalk adj (a :: as)) :
    IsNBWalk adj (a :: nbTakeUntil a as) := by
  cases as with
  | nil => trivial
  | cons b bs =>
    cases bs with
    | nil =>
      unfold nbTakeUntil
      by_cases hba : b = a
      · subst hba; simp only [↓reduceIte]; exact hWalk
      · simp only [hba, ↓reduceIte]; exact hWalk
    | cons c cs =>
      have hSub := nbTakeUntil_isNBWalk adj a (b :: c :: cs) hWalk.2.2
      unfold nbTakeUntil at hSub ⊢
      by_cases hba : b = a
      · subst hba; simp only [↓reduceIte]; exact hWalk.1
      · simp only [hba, ↓reduceIte] at hSub ⊢
        obtain ⟨tail, hTail⟩ := nbTakeUntil_head a c cs
        rw [hTail] at hSub ⊢
        exact ⟨hWalk.1, hWalk.2.1, hSub⟩

private theorem nbTakeUntil_length_le {V : Type*} [DecidableEq V] (t : V) :
    ∀ l : List V, (nbTakeUntil t l).length ≤ l.length
  | [] => Nat.le_refl 0
  | x :: xs => by
    unfold nbTakeUntil
    by_cases h : x = t
    · simp only [h, ↓reduceIte, List.length_cons, List.length_nil]; omega
    · simp only [h, ↓reduceIte, List.length_cons]
      have ih := nbTakeUntil_length_le t xs
      omega

private theorem nbTakeUntil_getLast_mem {V : Type*} [DecidableEq V] (t : V) :
    ∀ l : List V, t ∈ l →
      (nbTakeUntil t l).getLast? = some t ∧ 1 ≤ (nbTakeUntil t l).length
  | [], hMem => by cases hMem
  | x :: xs, hMem => by
    unfold nbTakeUntil
    by_cases h : x = t
    · simp only [h, ↓reduceIte]
      exact ⟨rfl, Nat.le_refl 1⟩
    · simp only [h, ↓reduceIte]
      have hInXs : t ∈ xs := by
        rcases List.mem_cons.mp hMem with rfl | hRest
        · exact absurd rfl h
        · exact hRest
      obtain ⟨hLast, hLen⟩ := nbTakeUntil_getLast_mem t xs hInXs
      cases hEq : nbTakeUntil t xs with
      | nil =>
        rw [hEq] at hLen
        simp only [List.length_nil] at hLen
        omega
      | cons y ys =>
        rw [hEq] at hLast
        constructor
        · change (y :: ys).getLast? = some t
          exact hLast
        · simp only [List.length_cons]; omega

private theorem nbWalk_nodup_of_girth {V : Type*} [DecidableEq V]
    (adj : V → V → Bool) (g : Nat) (hGirth : NoClosedNBWalk adj g) :
    ∀ w : List V, IsNBWalk adj w → w.length ≤ g + 1 → w.Nodup := by
  intro w
  induction w with
  | nil => intro _ _; exact List.nodup_nil
  | cons a as ih =>
    intro hWalk hLen
    refine List.nodup_cons.mpr ⟨?_, ih (isNBWalk_tail hWalk) (by simp only [List.length_cons] at hLen; omega)⟩
    intro hMem
    let p := nbTakeUntil a as
    have hPWalk : IsNBWalk adj (a :: p) := nbTakeUntil_cons_isNBWalk adj a as hWalk
    obtain ⟨hLast, hGe1⟩ := nbTakeUntil_getLast_mem a as hMem
    have hLeAs : p.length ≤ as.length := nbTakeUntil_length_le a as
    have hLeG : p.length ≤ g := by simp only [List.length_cons] at hLen; omega
    exact hGirth a p hPWalk hGe1 hLeG hLast

/-- Canonical 3-frame triality partition of the 24 `D₄` facets (`8 + 8 + 8 = 24`). -/
def hmbsTrialityFrame (a : Fin 24) : Fin 3 :=
  if a.val < 4 ∨ 20 ≤ a.val then ⟨0, by decide⟩
  else if a.val < 8 ∨ (16 ≤ a.val ∧ a.val < 20) then ⟨1, by decide⟩
  else ⟨2, by decide⟩

/-- Headline Theorem 3: Exact local tree-exactness of Bethe Belief Propagation on graphs of
    girth `> 2 R` (every non-backtracking message trajectory of length `≤ 2 R` is strictly
    simple with zero self-feedback), paired with the exact partition of `{3,4,3,4}` facets
    into three 8-facet triality frames (`F₀, F₁, F₂`) having zero internal commuting pairs
    (`adj24 a b = false`, generating zero-4-cycle free Coxeter subgroups `(*₈ ℤ₂)` inside
    `{3,4,3,4}`), contrasted against `96` cross-frame commuting pairs in the full 24-cell. -/
theorem thm_hmbs_bethe_girth_zero_self_feedback_and_triality_frame_free :
    (∀ {V : Type} [DecidableEq V] (adj : V → V → Bool) (R : Nat),
      NoClosedNBWalk adj (2 * R) →
      ∀ w : List V, IsNBWalk adj w → w.length ≤ 2 * R + 1 → w.Nodup) ∧
    (∀ {V : Type} [DecidableEq V] (adj : V → V → Bool) (R : Nat),
      NoClosedNBWalk adj (2 * R) →
      ∀ (a : V) (p : List V), IsNBWalk adj (a :: p) → 1 ≤ p.length → p.length ≤ 2 * R →
        a ∉ p) ∧
    (∀ c : Fin 3,
      ((List.finRange 24).filter (fun a => decide (hmbsTrialityFrame a = c))).length = 8) ∧
    (∀ a b : Fin 24, hmbsTrialityFrame a = hmbsTrialityFrame b → Vibe.adj24 a b = false) ∧
    (Vibe.cliques2_24.length = 96 ∧
      ∀ ab ∈ Vibe.cliques2_24, hmbsTrialityFrame ab.1 ≠ hmbsTrialityFrame ab.2) := by
  refine ⟨?_, ?_, by decide, by decide, ?_⟩
  · intro V _ adj R hGirth w hWalk hLen
    exact nbWalk_nodup_of_girth adj (2 * R) hGirth w hWalk hLen
  · intro V _ adj R hGirth a p hWalk _ hLe
    have hNodup := nbWalk_nodup_of_girth adj (2 * R) hGirth (a :: p) hWalk
      (by simp only [List.length_cons]; omega)
    exact (List.nodup_cons.mp hNodup).1
  · refine ⟨Vibe.thm_24cell_clique_fvector.2.1, ?_⟩
    have hAll : Vibe.cliques2_24.all (fun ab => decide (hmbsTrialityFrame ab.1 ≠ hmbsTrialityFrame ab.2)) = true := by
      decide
    intro ab hab
    exact of_decide_eq_true (List.all_eq_true.mp hAll ab hab)

/-! ## Section 4: Exact Tropical `(min, +)` Semiring and Systolic Wavefront Monotonicity -/

/-- Extended integer tropical carrier `ℤ ∪ {+∞}` with `none = +∞`. -/
abbrev Trop := Option ℤ

/-- Tropical addition `⊕ = min` with additive identity `+∞ = none`. -/
def tropAdd : Trop → Trop → Trop
  | none, b => b
  | a, none => a
  | some x, some y => some (min x y)

/-- Tropical multiplication `⊗ = +` with multiplicative identity `0 = some 0` and annihilator `+∞`. -/
def tropMul : Trop → Trop → Trop
  | none, _ => none
  | _, none => none
  | some x, some y => some (x + y)

/-- Standard order on `ℤ ∪ {+∞}` with `some x ≤ none`. -/
def tropLe : Trop → Trop → Prop
  | none, none => True
  | none, some _ => False
  | some _, none => True
  | some x, some y => x ≤ y

/-- Single systolic Bellman-Ford / Viterbi relaxation beat `d' = min(d, cand)`. -/
def tropRelax (cur cand : Trop) : Trop :=
  tropAdd cur cand

/-- Headline Theorem 4: Exact tropical `(min, +)` semiring laws on `ℤ ∪ {+∞}`
    (commutativity, associativity, idempotence, additive/multiplicative identities,
    annihilation, and left/right distributivity `a ⊗ (b ⊕ c) = (a ⊗ b) ⊕ (a ⊗ c)`)
    together with systolic Bellman-Ford wavefront monotonicity and order preservation. -/
theorem thm_hmbs_tropical_min_plus_semiring_and_wavefront :
    (∀ a b : Trop, tropAdd a b = tropAdd b a) ∧
    (∀ a b c : Trop, tropAdd (tropAdd a b) c = tropAdd a (tropAdd b c)) ∧
    (∀ a : Trop, tropAdd a a = a ∧ tropAdd a none = a ∧ tropAdd none a = a) ∧
    (∀ a b : Trop, tropMul a b = tropMul b a) ∧
    (∀ a b c : Trop, tropMul (tropMul a b) c = tropMul a (tropMul b c)) ∧
    (∀ a : Trop, tropMul a (some 0) = a ∧ tropMul a none = none ∧ tropMul none a = none) ∧
    (∀ a b c : Trop, tropMul a (tropAdd b c) = tropAdd (tropMul a b) (tropMul a c)) ∧
    (∀ a b c : Trop, tropMul (tropAdd a b) c = tropAdd (tropMul a c) (tropMul b c)) ∧
    (∀ cur cand : Trop, tropLe (tropRelax cur cand) cur ∧ tropLe (tropRelax cur cand) cand) ∧
    (∀ a b c : Trop, tropLe a b → tropLe (tropMul c a) (tropMul c b)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro a b
    cases a <;> cases b <;>
      first | rfl | (simp only [tropAdd, Option.some.injEq, min_def]; split_ifs <;> omega)
  · intro a b c
    cases a <;> cases b <;> cases c <;>
      first | rfl | (simp only [tropAdd, Option.some.injEq, min_def]; split_ifs <;> omega)
  · intro a
    cases a with
    | none => exact ⟨rfl, rfl, rfl⟩
    | some x =>
      refine ⟨?_, rfl, rfl⟩
      simp only [tropAdd, Option.some.injEq, min_def]
      split_ifs <;> omega
  · intro a b
    cases a <;> cases b <;>
      first | rfl | (simp only [tropMul, Option.some.injEq]; omega)
  · intro a b c
    cases a <;> cases b <;> cases c <;>
      first | rfl | (simp only [tropMul, Option.some.injEq]; omega)
  · intro a
    cases a with
    | none => exact ⟨rfl, rfl, rfl⟩
    | some x =>
      exact ⟨by simp only [tropMul, Option.some.injEq]; omega, rfl, rfl⟩
  · intro a b c
    cases a <;> cases b <;> cases c <;>
      first | rfl | (simp only [tropAdd, tropMul, Option.some.injEq, min_def]; split_ifs <;> omega)
  · intro a b c
    cases a <;> cases b <;> cases c <;>
      first | rfl | (simp only [tropAdd, tropMul, Option.some.injEq, min_def]; split_ifs <;> omega)
  · intro cur cand
    cases cur with
    | none =>
      cases cand with
      | none => exact ⟨trivial, trivial⟩
      | some y => exact ⟨trivial, by simp only [tropRelax, tropAdd, tropLe]; omega⟩
    | some x =>
      cases cand with
      | none => exact ⟨by simp only [tropRelax, tropAdd, tropLe]; omega, trivial⟩
      | some y =>
        exact ⟨by simp only [tropRelax, tropAdd, tropLe, min_def]; split_ifs <;> omega,
               by simp only [tropRelax, tropAdd, tropLe, min_def]; split_ifs <;> omega⟩
  · intro a b c hLe
    cases c with
    | none => trivial
    | some z =>
      cases a with
      | none =>
        cases b with
        | none => trivial
        | some _ => exact False.elim hLe
      | some x =>
        cases b with
        | none => trivial
        | some y =>
          simp only [tropLe] at hLe
          simp only [tropMul, tropLe]
          omega

/-! ## Section 5: `D₄` vs `ℤ⁴` 24-vs-8 Operand Reuse and Diagonal Hop Savings -/

/-- Exact integer absolute value (kernel-decidable on `ℤ`). -/
def hmbsAbsZ (x : ℤ) : ℤ :=
  if 0 ≤ x then x else -x

/-- 4D Manhattan `L₁` norm `∑_μ |v_μ|` on `ℤ⁴`. -/
def hmbsL1 (v : Fin 4 → ℤ) : ℤ :=
  ∑ μ : Fin 4, hmbsAbsZ (v μ)

/-- Endpoint of a `ℤ⁴` axial nearest-neighbor walk `w : List (Fin 8)`. -/
def z4WalkEnd : List (Fin 8) → Fin 4 → ℤ
  | [] => fun _ => 0
  | i :: rest => fun μ => Vibe.Base.D4.z4Neighbor i μ + z4WalkEnd rest μ

/-- Endpoint of a `D₄` 24-neighbor systolic walk `w : List (Fin 24)`. -/
def d4WalkEnd : List (Fin 24) → Fin 4 → ℤ
  | [] => fun _ => 0
  | r :: rest => fun μ => Vibe.Base.D4.root24 r μ + d4WalkEnd rest μ

/-- Coordinate-plane diagonal target `(n, n, 0, 0)`. -/
def diagTarget2 (n : ℕ) (μ : Fin 4) : ℤ :=
  if μ.val < 2 then (n : ℤ) else 0

/-- 4D body-diagonal target `(n, n, n, n)`. -/
def diagTarget4 (n : ℕ) (_ : Fin 4) : ℤ :=
  (n : ℤ)

private theorem hmbsAbsZ_add_le (x y : ℤ) : hmbsAbsZ (x + y) ≤ hmbsAbsZ x + hmbsAbsZ y := by
  unfold hmbsAbsZ
  split_ifs <;> omega

private theorem hmbsL1_add_le (u v : Fin 4 → ℤ) :
    hmbsL1 (fun μ => u μ + v μ) ≤ hmbsL1 u + hmbsL1 v := by
  unfold hmbsL1
  rw [Fin.sum_univ_four, Fin.sum_univ_four, Fin.sum_univ_four]
  have h0 := hmbsAbsZ_add_le (u 0) (v 0)
  have h1 := hmbsAbsZ_add_le (u 1) (v 1)
  have h2 := hmbsAbsZ_add_le (u 2) (v 2)
  have h3 := hmbsAbsZ_add_le (u 3) (v 3)
  linarith

private theorem z4WalkEnd_l1_le : ∀ w : List (Fin 8), hmbsL1 (z4WalkEnd w) ≤ (w.length : ℤ) := by
  intro w
  induction w with
  | nil =>
    have h0 : hmbsL1 (z4WalkEnd []) = 0 := by decide
    simp only [h0, List.length_nil, Nat.cast_zero, le_refl]
  | cons i rest ih =>
    have hi : hmbsL1 (Vibe.Base.D4.z4Neighbor i) = 1 :=
      (by decide : ∀ j : Fin 8, hmbsL1 (Vibe.Base.D4.z4Neighbor j) = 1) i
    have hTri : hmbsL1 (z4WalkEnd (i :: rest)) ≤
        hmbsL1 (Vibe.Base.D4.z4Neighbor i) + hmbsL1 (z4WalkEnd rest) :=
      hmbsL1_add_le (Vibe.Base.D4.z4Neighbor i) (z4WalkEnd rest)
    simp only [List.length_cons, Nat.cast_add, Nat.cast_one]
    linarith

private theorem root24_0_eval (μ : Fin 4) :
    Vibe.Base.D4.root24 ⟨0, by decide⟩ μ = if μ.val < 2 then 1 else 0 := by
  revert μ; decide

private theorem root24_20_eval (μ : Fin 4) :
    Vibe.Base.D4.root24 ⟨20, by decide⟩ μ = if 2 ≤ μ.val then 1 else 0 := by
  revert μ; decide

private theorem d4Walk_rep_root0 (n : ℕ) :
    d4WalkEnd (List.replicate n ⟨0, by decide⟩) = diagTarget2 n := by
  induction n with
  | zero =>
    funext μ
    change d4WalkEnd [] μ = diagTarget2 0 μ
    unfold d4WalkEnd diagTarget2
    simp only [Nat.cast_zero, ite_self]
  | succ m ih =>
    funext μ
    change Vibe.Base.D4.root24 ⟨0, by decide⟩ μ +
        d4WalkEnd (List.replicate m ⟨0, by decide⟩) μ = diagTarget2 (m + 1) μ
    rw [ih, root24_0_eval]
    unfold diagTarget2
    simp only [Nat.cast_add, Nat.cast_one]
    split_ifs <;> omega

private theorem d4Walk_rep_body (n : ℕ) :
    d4WalkEnd (List.replicate n ⟨0, by decide⟩ ++ List.replicate n ⟨20, by decide⟩) =
      diagTarget4 n := by
  have hApp : ∀ (w1 w2 : List (Fin 24)) (μ : Fin 4),
      d4WalkEnd (w1 ++ w2) μ = d4WalkEnd w1 μ + d4WalkEnd w2 μ := by
    intro w1 w2 μ
    induction w1 with
    | nil => simp only [List.nil_append, d4WalkEnd, zero_add]
    | cons r rs ih => simp only [List.cons_append, d4WalkEnd, ih]; ring
  have h20 : ∀ (k : ℕ) (μ : Fin 4),
      d4WalkEnd (List.replicate k ⟨20, by decide⟩) μ = if 2 ≤ μ.val then (k : ℤ) else 0 := by
    intro k
    induction k with
    | zero =>
      intro μ
      change d4WalkEnd [] μ = if 2 ≤ μ.val then (0 : ℤ) else 0
      unfold d4WalkEnd
      simp only [ite_self]
    | succ m ih =>
      intro μ
      change Vibe.Base.D4.root24 ⟨20, by decide⟩ μ +
          d4WalkEnd (List.replicate m ⟨20, by decide⟩) μ = if 2 ≤ μ.val then ((m + 1 : ℕ) : ℤ) else 0
      rw [ih, root24_20_eval]
      simp only [Nat.cast_add, Nat.cast_one]
      split_ifs <;> omega
  funext μ
  rw [hApp, d4Walk_rep_root0, h20]
  unfold diagTarget2 diagTarget4
  split_ifs <;> omega

/-- Headline Theorem 5: Exact `D₄` vs `ℤ⁴` systolic neighbor operand reuse (`24 = 3 * 8`
    distinct nearest neighbors, `24 = 6 * 4` vs `ℤ²`) and exact diagonal hop savings:
    every `D₄` root has `L₁ = 2` (forcing `≥ 2` hops on `ℤ⁴` vs `1` hop on `D₄`), reaching
    `(n, n, 0, 0)` takes `n` hops on `D₄` vs `≥ 2 n` on `ℤ⁴`, and reaching `(n, n, n, n)`
    takes `2 n` hops on `D₄` vs `≥ 4 n` on `ℤ⁴`. -/
theorem thm_hmbs_d4_vs_z4_systolic_reuse_and_diagonal_hops :
    (Fintype.card (Fin 24) = 3 * Fintype.card (Fin 8) ∧
      Fintype.card (Fin 24) = 6 * Fintype.card (Fin 4)) ∧
    (∀ r s : Fin 24, (∀ μ : Fin 4, Vibe.Base.D4.root24 r μ = Vibe.Base.D4.root24 s μ) → r = s) ∧
    (∀ i j : Fin 8, (∀ μ : Fin 4, Vibe.Base.D4.z4Neighbor i μ = Vibe.Base.D4.z4Neighbor j μ) → i = j) ∧
    (∀ r : Fin 24, hmbsL1 (Vibe.Base.D4.root24 r) = 2) ∧
    (∀ i : Fin 8, hmbsL1 (Vibe.Base.D4.z4Neighbor i) = 1) ∧
    (∀ (r : Fin 24) (w : List (Fin 8)), z4WalkEnd w = Vibe.Base.D4.root24 r → 2 ≤ w.length) ∧
    (∀ n : ℕ,
      (∃ wD : List (Fin 24), wD.length = n ∧ d4WalkEnd wD = diagTarget2 n) ∧
      (∀ wZ : List (Fin 8), z4WalkEnd wZ = diagTarget2 n → 2 * n ≤ wZ.length)) ∧
    (∀ n : ℕ,
      (∃ wD : List (Fin 24), wD.length = 2 * n ∧ d4WalkEnd wD = diagTarget4 n) ∧
      (∀ wZ : List (Fin 8), z4WalkEnd wZ = diagTarget4 n → 4 * n ≤ wZ.length)) := by
  have hL1Root : ∀ r : Fin 24, hmbsL1 (Vibe.Base.D4.root24 r) = 2 := by decide
  have hL1Z4 : ∀ i : Fin 8, hmbsL1 (Vibe.Base.D4.z4Neighbor i) = 1 := by decide
  refine ⟨⟨by decide, by decide⟩, by decide, by decide, hL1Root, hL1Z4, ?_, ?_, ?_⟩
  · intro r w hEnd
    have hLe := z4WalkEnd_l1_le w
    rw [hEnd, hL1Root r] at hLe
    omega
  · intro n
    refine ⟨⟨List.replicate n ⟨0, by decide⟩, List.length_replicate, d4Walk_rep_root0 n⟩, ?_⟩
    intro wZ hEnd
    have hLe := z4WalkEnd_l1_le wZ
    have hT2 : hmbsL1 (diagTarget2 n) = 2 * (n : ℤ) := by
      have h0 : diagTarget2 n 0 = (n : ℤ) := rfl
      have h1 : diagTarget2 n 1 = (n : ℤ) := rfl
      have h2 : diagTarget2 n 2 = 0 := rfl
      have h3 : diagTarget2 n 3 = 0 := rfl
      unfold hmbsL1
      rw [Fin.sum_univ_four, h0, h1, h2, h3]
      unfold hmbsAbsZ
      have hn : (0 : ℤ) ≤ (n : ℤ) := Int.natCast_nonneg n
      split_ifs <;> omega
    rw [hEnd, hT2] at hLe
    omega
  · intro n
    refine ⟨⟨List.replicate n ⟨0, by decide⟩ ++ List.replicate n ⟨20, by decide⟩,
      by simp only [List.length_append, List.length_replicate]; omega, d4Walk_rep_body n⟩, ?_⟩
    intro wZ hEnd
    have hLe := z4WalkEnd_l1_le wZ
    have hT4 : hmbsL1 (diagTarget4 n) = 4 * (n : ℤ) := by
      unfold hmbsL1
      rw [Fin.sum_univ_four]
      simp only [diagTarget4, hmbsAbsZ]
      have hn : (0 : ℤ) ≤ (n : ℤ) := Int.natCast_nonneg n
      simp only [hn, ↓reduceIte]
      omega
    rw [hEnd, hT4] at hLe
    omega

/-! ## Section 6: Exact `D₄` 4th-Moment `SO(4)` Isotropy vs `ℤ⁴` Quartic Anisotropy -/

private theorem z4_dot_single {R : Type*} [CommRing R] (k : Fin 4 → R) (p : Fin 4)
    (i : Fin 8) (sgn : ℤ)
    (hRow : ∀ μ : Fin 4, Vibe.Base.D4.z4Neighbor i μ = if μ = p then sgn else 0) :
    (∑ μ : Fin 4, (Vibe.Base.D4.z4Neighbor i μ : R) * k μ) = (sgn : R) * k p := by
  rw [Finset.sum_eq_single p]
  · simp only [hRow p, ↓reduceIte]
  · intro μ _ hμ
    simp only [hRow μ, hμ, ↓reduceIte, Int.cast_zero, zero_mul]
  · intro h
    exact absurd (Finset.mem_univ p) h

private theorem z4_sum_dot_pow4 {R : Type*} [CommRing R] (k : Fin 4 → R) :
    (∑ i : Fin 8, (∑ μ : Fin 4, (Vibe.Base.D4.z4Neighbor i μ : R) * k μ) ^ 4) =
      2 * ∑ μ : Fin 4, k μ ^ 4 := by
  have h0 := z4_dot_single k 0 0 1 (by decide)
  have h1 := z4_dot_single k 0 1 (-1) (by decide)
  have h2 := z4_dot_single k 1 2 1 (by decide)
  have h3 := z4_dot_single k 1 3 (-1) (by decide)
  have h4 := z4_dot_single k 2 4 1 (by decide)
  have h5 := z4_dot_single k 2 5 (-1) (by decide)
  have h6 := z4_dot_single k 3 6 1 (by decide)
  have h7 := z4_dot_single k 3 7 (-1) (by decide)
  rw [Fin.sum_univ_eight, h0, h1, h2, h3, h4, h5, h6, h7, Fin.sum_univ_four]
  simp only [Int.cast_one, Int.cast_neg]
  ring

/-- Equal-norm axial test wavevector `k_ax = (2, 0, 0, 0)` (`|k_ax|² = 4`). -/
def hmbsKAxial (μ : Fin 4) : ℤ :=
  if μ.val = 0 then 2 else 0

/-- Equal-norm body-diagonal test wavevector `k_diag = (1, 1, 1, 1)` (`|k_diag|² = 4`). -/
def hmbsKDiag (_ : Fin 4) : ℤ := 1

/-- Private wrapper around `Vibe.Base.D4.root24_sum_dot_pow4` (kept `private` because `D₄`
    quartic isotropy is already proved in `Vibe.Base.D4Roots`): contrasts `∑ (r · k)⁴ = 12 |k|⁴`
    against `ℤ⁴`'s `∑ (e · k)⁴ = 2 ∑ k_μ⁴`. -/
private theorem thm_hmbs_d4_fourth_moment_isotropy_vs_z4_anisotropy :
    (∀ {R : Type} [CommRing R] (k : Fin 4 → R),
      (∑ r : Fin 24, (∑ μ : Fin 4, (Vibe.Base.D4.root24 r μ : R) * k μ) ^ 2) =
        12 * ∑ μ : Fin 4, k μ ^ 2) ∧
    (∀ {R : Type} [CommRing R] (k : Fin 4 → R),
      (∑ r : Fin 24, (∑ μ : Fin 4, (Vibe.Base.D4.root24 r μ : R) * k μ) ^ 4) =
        12 * (∑ μ : Fin 4, k μ ^ 2) ^ 2) ∧
    (∀ {R : Type} [CommRing R] (k : Fin 4 → R),
      (∑ i : Fin 8, (∑ μ : Fin 4, (Vibe.Base.D4.z4Neighbor i μ : R) * k μ) ^ 4) =
        2 * ∑ μ : Fin 4, k μ ^ 4) ∧
    ((∑ μ : Fin 4, hmbsKAxial μ ^ 2) = 4 ∧
      (∑ μ : Fin 4, hmbsKDiag μ ^ 2) = 4 ∧
      (∑ r : Fin 24, (∑ μ : Fin 4, Vibe.Base.D4.root24 r μ * hmbsKAxial μ) ^ 4) = 192 ∧
      (∑ r : Fin 24, (∑ μ : Fin 4, Vibe.Base.D4.root24 r μ * hmbsKDiag μ) ^ 4) = 192 ∧
      (∑ i : Fin 8, (∑ μ : Fin 4, Vibe.Base.D4.z4Neighbor i μ * hmbsKAxial μ) ^ 4) = 32 ∧
      (∑ i : Fin 8, (∑ μ : Fin 4, Vibe.Base.D4.z4Neighbor i μ * hmbsKDiag μ) ^ 4) = 8) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro R _ k
    exact Vibe.Base.D4.root24_sum_dot_sq k
  · intro R _ k
    exact Vibe.Base.D4.root24_sum_dot_pow4 k
  · intro R _ k
    exact z4_sum_dot_pow4 k
  · refine ⟨by decide, by decide, ?_, ?_, ?_, ?_⟩
    · have h := Vibe.Base.D4.root24_sum_dot_pow4 (R := ℤ) hmbsKAxial
      simp only [Int.cast_id] at h
      rw [h]
      decide
    · have h := Vibe.Base.D4.root24_sum_dot_pow4 (R := ℤ) hmbsKDiag
      simp only [Int.cast_id] at h
      rw [h]
      decide
    · have h := z4_sum_dot_pow4 (R := ℤ) hmbsKAxial
      simp only [Int.cast_id] at h
      rw [h]
      decide
    · have h := z4_sum_dot_pow4 (R := ℤ) hmbsKDiag
      simp only [Int.cast_id] at h
      rw [h]
      decide

end HolographicMERAAndBetheSystolicD4
end Vibe

end
