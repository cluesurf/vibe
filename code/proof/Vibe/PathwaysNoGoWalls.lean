import Vibe.CuspGrowth
import Mathlib.Algebra.Order.Field.Rat
import Mathlib.Data.Fin.VecNotation
import Mathlib.Data.Fintype.Card
import Mathlib.Data.Fintype.Prod
import Mathlib.Data.ZMod.Defs
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Five Structural No-Go Walls and Constructive Escapes Into `{3,4,3,4}`

Scope: Five custom-axiom-free Lean 4.35.0 public headline theorems formalizing the five structural
no-go obstructions separating alternative starting substrates from the 4D right-angled hyperbolic
honeycomb `{3,4,3,4}` together with their exact algebraic escapes:
1. `thm_pnw_wall1_fixed_point_trap_and_exogenous_ternary`: Multi-generator fixed-point trap for
   arbitrary finite compositions of neutral-preserving maps (`foldr (· ∘ ·) id`), binary involution
   impossibility (`|A| = 2` admits zero non-fixed contrasts fixing `0`), and exogenous ternary
   cardinality lower bound (`3 ≤ Fintype.card A`) with an explicit `Fin 3` witness `![0, 2, 1]`.
2. `thm_pnw_wall2_quasi_isometry_volume_growth_obstruction`: Constructive exponential-vs-polynomial
   dominance at the explicit witness radius `qiWitnessRadius L C K M d` for all `L, C, K, M, d : ℕ`,
   the general metric-ball coarse-embedding / quasi-isometry obstruction between `≥ 18^r` growth and
   `≤ K (R + 1)^d` polynomial growth, and direct discharge against `{3,4,3,4}` cusp-shell growth via
   `Vibe.thm_unconditional_cusp_shell_exp`.
3. `thm_pnw_wall3_bethe_tree_acyclicity_and_non_isomorphism`: Exact reduced-word Cayley graph of the
   24-regular Bethe tree `C_2^{*24}`, involutive reduced-word steps, general acyclicity for arbitrary
   non-empty reduced walks from arbitrary starting vertices (in particular zero closed 4-cycles),
   exact integer `5 × 5` Lorentzian mirrors `R_a` of `W_24` with all `192` ordered commuting pairs,
   non-existence of any generator-preserving injective homomorphism `Cay(C_2^{*24}) → W_24`, and
   non-existence of any injective adjacency-preserving map or graph isomorphism between `Cay(W_24)`
   and `Cay(C_2^{*24})`.
4. `thm_pnw_wall4_5d_wall_bisection_and_e5_perp_length3_lift`: Exact 6D signature-`(5, 1)` rational
   Lorentzian reflection algebra showing 5D `{3,3,3,4,3}` `120°` single-wall bisection (`c_1` landing
   on every adjacent wall and `R_{u_0} R_{u_k} R_{u_0}` generating the `C_2^5` cell stabilizer),
   paired with the exact constructive escape on `e_5^⊥` across ALL 24 `D_4` walls via length-3
   5-orthoplex facet composites `F_a = R_{u_+} R_{u_-} R_{u_+}` matching `W_24` entry-for-entry.
5. `thm_pnw_wall5_unitary_erasure_impossibility_and_stinespring_dilation`: Over any commutative
   nontrivial `StarRing` `R`, impossibility of implementing any non-injective map `f : Fin n → Fin n`
   by an isometry `Uᴴ * U = 1`, paired with the constructive unitary Stinespring / Landauer bath
   dilation `dilateMat f` on `Fin n × Fin n` (`Uᴴ * U = U * Uᴴ = 1`, fresh-bath output `(f x, x)`)
   and the exact Landauer fiber-cardinality bath lower bound `|f⁻¹(y)| ≤ |B|`.

Does not prove: Dynamical selection mechanisms driving a physical universe across these walls,
derivation of the coarse ball-volume inequality `ballX r ≤ M * ballY (L * r + C)` from an abstract
metric-space quasi-isometry on bounded-degree graphs (Wall 2 takes the ball-cardinality bound as
its coarse-map premise), Bowditch boundary homeomorphism invariants of `∂ℋ^4 = S^3`, faithfulness
of the geometric `W_24` representation beyond the certified 4-cycle orbit, continuum
general-relativistic dynamics, or derivation of conscious experience without an independent
experiential postulate.

Zero `sorry`, zero `axiom`, zero `native_decide`, zero `open Classical`, zero bare `import Mathlib`.
-/

set_option autoImplicit false

open scoped Matrix

namespace Vibe
namespace PathwaysNoGoWalls

/-! ## Section 1: Wall 1 — Fixed-Point Trap and Exogenous Ternary Minimum -/

private theorem foldr_comp_fix {α : Type} (z : α) (fs : List (α → α))
    (hfix : ∀ f ∈ fs, f z = z) :
    (fs.foldr (fun f g => f ∘ g) id) z = z := by
  induction fs with
  | nil => rfl
  | cons f rest ih =>
    have hf : f z = z := hfix f List.mem_cons_self
    have hrest : ∀ g ∈ rest, g z = z := fun g hg => hfix g (List.mem_cons_of_mem f hg)
    simp only [List.foldr_cons, Function.comp_apply, ih hrest, hf]

private theorem binary_involution_trivial (r : Fin 2 → Fin 2)
    (h0 : r 0 = 0) (hinv : ∀ x, r (r x) = x) : ∀ x, r x = x := by
  intro x
  fin_cases x
  · exact h0
  · change r 1 = 1
    cases h : (r 1).val with
    | zero =>
      have hr1 : r 1 = 0 := Fin.ext h
      have h10 : (1 : Fin 2) = 0 := by
        calc (1 : Fin 2) = r (r 1) := (hinv 1).symm
          _ = r 0 := congrArg r hr1
          _ = 0 := h0
      exact absurd h10 (by decide)
    | succ k =>
      have hk : k = 0 := by
        have hlt := (r 1).isLt
        omega
      exact Fin.ext (by omega)

private theorem ternary_card_lower_bound {A : Type} [Fintype A] [DecidableEq A]
    (z a : A) (r : A → A)
    (hrz : r z = z) (hinv : ∀ x, r (r x) = x) (haz : a ≠ z) (hra : r a ≠ a) :
    3 ≤ Fintype.card A := by
  have hraz : r a ≠ z := by
    intro heq
    have h1 : r (r a) = r z := congrArg r heq
    rw [hinv a, hrz] at h1
    exact haz h1
  have hcard : ({z, a, r a} : Finset A).card = 3 := by
    rw [Finset.card_insert_of_notMem, Finset.card_insert_of_notMem, Finset.card_singleton]
    · simp [hra.symm]
    · simp [haz.symm, hraz.symm]
  calc 3 = ({z, a, r a} : Finset A).card := hcard.symm
    _ ≤ (Finset.univ : Finset A).card := Finset.card_le_univ _
    _ = Fintype.card A := rfl

/-- Headline Theorem 1 (Wall 1 — Multi-Generator Fixed-Point Trap, Binary Involution Triviality,
    and Exogenous Ternary Minimum):
    1. Any finite composition of neutral-preserving maps fixes `z` and can never reach any `a ≠ z`.
    2. On `Fin 2`, every involution fixing `0` is the identity (zero non-fixed contrasts).
    3. Any finite type admitting a neutral-fixing involution with one active contrast `a ≠ z`,
       `r a ≠ a` has cardinality `≥ 3`, achieved non-vacuously on `Fin 3` by `![0, 2, 1]`. -/
theorem thm_pnw_wall1_fixed_point_trap_and_exogenous_ternary :
    (∀ {α : Type} (z : α) (fs : List (α → α)),
      (∀ f ∈ fs, f z = z) → (fs.foldr (fun f g => f ∘ g) id) z = z) ∧
    (∀ {α : Type} (z a : α) (fs : List (α → α)),
      (∀ f ∈ fs, f z = z) → a ≠ z → (fs.foldr (fun f g => f ∘ g) id) z ≠ a) ∧
    (∀ (r : Fin 2 → Fin 2), r 0 = 0 → (∀ x, r (r x) = x) → ∀ x, r x = x) ∧
    (∀ {A : Type} [Fintype A] [DecidableEq A] (z a : A) (r : A → A),
      r z = z → (∀ x, r (r x) = x) → a ≠ z → r a ≠ a → 3 ≤ Fintype.card A) ∧
    (let r3 : Fin 3 → Fin 3 := ![0, 2, 1]
     r3 0 = 0 ∧ (∀ x : Fin 3, r3 (r3 x) = x) ∧ (1 : Fin 3) ≠ 0 ∧ r3 1 ≠ 1 ∧
     Fintype.card (Fin 3) = 3) := by
  refine ⟨fun z fs hfix => foldr_comp_fix z fs hfix, ?_, binary_involution_trivial,
          fun z a r hrz hinv haz hra => ternary_card_lower_bound z a r hrz hinv haz hra,
          by decide⟩
  intro α z a fs hfix haz heq
  rw [foldr_comp_fix z fs hfix] at heq
  exact haz heq.symm


/-! ## Section 2: Wall 2 — Quasi-Isometry Volume-Growth Obstruction -/

/-- Explicit constructive witness radius at which `18^r` strictly exceeds `M * K * (L * r + C + 1)^d`. -/
def qiWitnessRadius (L C K M d : Nat) : Nat :=
  (d + 1) * (M * K * (L + C + 1) ^ d * (d + 1) ^ d + 1)

private theorem two_pow_gt (m : Nat) : m < 2 ^ m := by
  induction m with
  | zero => decide
  | succ k ih =>
    rw [Nat.pow_succ]
    omega

private theorem qi_witness_dominance (L C K M d : Nat) :
    M * K * (L * qiWitnessRadius L C K M d + C + 1) ^ d < 18 ^ qiWitnessRadius L C K M d := by
  set B : Nat := L + C + 1
  set s : Nat := M * K * B ^ d * (d + 1) ^ d + 1
  set r : Nat := (d + 1) * s
  have hrPos : 1 ≤ r := Nat.mul_pos (Nat.succ_pos d) (Nat.succ_pos _)
  have hLin : L * r + C + 1 ≤ B * r := by
    have hCr : C + 1 ≤ (C + 1) * r := Nat.le_mul_of_pos_right (C + 1) hrPos
    have hBr : B * r = L * r + (C + 1) * r := by
      dsimp [B]
      ring
    omega
  have hPow1 : (L * r + C + 1) ^ d ≤ (B * r) ^ d := Nat.pow_le_pow_left hLin d
  have hMul1 : M * K * (L * r + C + 1) ^ d ≤ M * K * (B * r) ^ d :=
    Nat.mul_le_mul_left (M * K) hPow1
  have hExpand : M * K * (B * r) ^ d = (M * K * B ^ d * (d + 1) ^ d) * s ^ d := by
    dsimp [r]
    rw [mul_pow, mul_pow]
    ring
  have hsPos : 0 < s ^ d := Nat.pow_pos (Nat.succ_pos _)
  have hStrict : (M * K * B ^ d * (d + 1) ^ d) * s ^ d < s * s ^ d :=
    Nat.mul_lt_mul_of_pos_right (Nat.lt_succ_self _) hsPos
  have hsLe : s ≤ 2 ^ s := Nat.le_of_lt (two_pow_gt s)
  have hPow2 : s * s ^ d ≤ 2 ^ r := by
    have h1 : s * s ^ d = s ^ (d + 1) := by rw [Nat.pow_succ']
    have h2 : s ^ (d + 1) ≤ (2 ^ s) ^ (d + 1) := Nat.pow_le_pow_left hsLe (d + 1)
    have h3 : (2 ^ s) ^ (d + 1) = 2 ^ r := by
      rw [← Nat.pow_mul]
      congr 1
      dsimp [r]
      ring
    omega
  have hBase : 2 ^ r ≤ 18 ^ r := Nat.pow_le_pow_left (by decide) r
  change M * K * (L * r + C + 1) ^ d < 18 ^ r
  omega

private theorem qi_volume_obstruction (L C K M d : Nat) (_hL : 1 ≤ L)
    (ballX ballY : Nat → Nat)
    (hX : ∀ r, 18 ^ r ≤ ballX r)
    (hY : ∀ R, ballY R ≤ K * (R + 1) ^ d)
    (hEmb : ∀ r, ballX r ≤ M * ballY (L * r + C)) : False := by
  let r := qiWitnessRadius L C K M d
  have h1 : 18 ^ r ≤ ballX r := hX r
  have h2 : ballX r ≤ M * ballY (L * r + C) := hEmb r
  have h3 : M * ballY (L * r + C) ≤ M * (K * (L * r + C + 1) ^ d) :=
    Nat.mul_le_mul_left M (hY (L * r + C))
  have h4 : M * (K * (L * r + C + 1) ^ d) = M * K * (L * r + C + 1) ^ d := by ring
  have h5 : M * K * (L * r + C + 1) ^ d < 18 ^ r := qi_witness_dominance L C K M d
  omega

/-- Headline Theorem 2 (Wall 2 — Constructive Quasi-Isometry Volume-Growth Obstruction):
    1. Explicit dominance: at `r = qiWitnessRadius L C K M d`, `M * K * (L * r + C + 1)^d < 18^r`
       for all `L, C, K, M, d : ℕ`.
    2. General metric-ball coarse-embedding / quasi-isometry obstruction: no growth function with
       `18^r ≤ ballX r` admits a bounded-multiplicity coarse embedding into any polynomial-growth
       space `ballY R ≤ K * (R + 1)^d`.
    3. Direct `{3,4,3,4}` discharge: neither the exact cusp shell `cuspShell r` nor any ball volume
       dominating `cuspShell r` admits a coarse embedding or quasi-isometry into polynomial growth. -/
theorem thm_pnw_wall2_quasi_isometry_volume_growth_obstruction :
    (∀ (L C K M d : Nat),
      M * K * (L * qiWitnessRadius L C K M d + C + 1) ^ d < 18 ^ qiWitnessRadius L C K M d) ∧
    (∀ (L C K M d : Nat), 1 ≤ L →
      ∀ (ballX ballY : Nat → Nat),
        (∀ r, 18 ^ r ≤ ballX r) →
        (∀ R, ballY R ≤ K * (R + 1) ^ d) →
        (∀ r, ballX r ≤ M * ballY (L * r + C)) → False) ∧
    (∀ (L C K M d : Nat), 1 ≤ L →
      ∀ (ball3434 ballY : Nat → Nat),
        (∀ r, cuspShell r ≤ ball3434 r) →
        (∀ R, ballY R ≤ K * (R + 1) ^ d) →
        (∀ r, ball3434 r ≤ M * ballY (L * r + C)) → False) := by
  refine ⟨qi_witness_dominance, qi_volume_obstruction, ?_⟩
  intro L C K M d hL ball3434 ballY hGe hY hEmb
  exact qi_volume_obstruction L C K M d hL ball3434 ballY
    (fun r => le_trans (thm_unconditional_cusp_shell_exp r) (hGe r)) hY hEmb


/-! ## Section 3: Wall 3 — Bethe Tree `C_2^{*24}` Acyclicity and Non-Isomorphism With `W_24` -/

/-- Reduced-word step in the free product `C_2^{*24}`: cancels a matching head or pushes `g`. -/
def stepFree (g : Fin 24) : List (Fin 24) → List (Fin 24)
  | [] => [g]
  | h :: t => if h = g then t else g :: h :: t

/-- Multi-step walk in the Cayley graph of `C_2^{*24}` applying generators left-to-right. -/
def walkFree (w : List (Fin 24)) (start : List (Fin 24)) : List (Fin 24) :=
  w.foldl (fun acc g => stepFree g acc) start

/-- Reduced-word predicate: no two adjacent letters are equal. -/
def noAdjDup : List (Fin 24) → Prop
  | [] => True
  | [_] => True
  | a :: b :: t => a ≠ b ∧ noAdjDup (b :: t)

/-- Subtype of reduced words (vertices of the 24-regular Bethe tree `Cay(C_2^{*24})`). -/
abbrev ReducedWord24 := { w : List (Fin 24) // noAdjDup w }

private theorem noAdjDup_tail {a : Fin 24} {t : List (Fin 24)} (h : noAdjDup (a :: t)) :
    noAdjDup t := by
  cases t with
  | nil => trivial
  | cons _ _ => exact h.2

private theorem noAdjDup_dropLast {xs : List (Fin 24)} {y : Fin 24}
    (h : noAdjDup (xs ++ [y])) : noAdjDup xs := by
  induction xs with
  | nil => trivial
  | cons a t ih =>
    cases t with
    | nil => trivial
    | cons b rest =>
      exact ⟨h.1, ih h.2⟩

private theorem noAdjDup_stepFree (g : Fin 24) (w : List (Fin 24)) (hw : noAdjDup w) :
    noAdjDup (stepFree g w) := by
  cases w with
  | nil => trivial
  | cons h t =>
    by_cases hhg : h = g
    · simp only [stepFree, hhg, ↓reduceIte]
      exact noAdjDup_tail hw
    · simp only [stepFree, hhg, ↓reduceIte]
      exact ⟨Ne.symm hhg, hw⟩

private theorem stepFree_involutive (g : Fin 24) (w : List (Fin 24)) (hw : noAdjDup w) :
    stepFree g (stepFree g w) = w := by
  cases w with
  | nil => simp [stepFree]
  | cons h t =>
    by_cases hhg : h = g
    · subst hhg
      simp only [stepFree, ↓reduceIte]
      cases t with
      | nil => rfl
      | cons h' t' =>
        have hne : h' ≠ h := Ne.symm hw.1
        simp [hne]
    · simp [stepFree, hhg]

/-- Reduced-word generator action on `ReducedWord24`. -/
def stepFreeRed (g : Fin 24) (w : ReducedWord24) : ReducedWord24 :=
  ⟨stepFree g w.val, noAdjDup_stepFree g w.val w.property⟩

/-- Adjacency in the Cayley graph `Cay(C_2^{*24})`. -/
def adjFreeRed (u v : ReducedWord24) : Prop :=
  ∃ g : Fin 24, stepFreeRed g u = v

private theorem stepFreeRed_involutive (g : Fin 24) (w : ReducedWord24) :
    stepFreeRed g (stepFreeRed g w) = w :=
  Subtype.ext (stepFree_involutive g w.val w.property)

private theorem walkFree_noAdjDup (w acc : List (Fin 24)) (hNo : noAdjDup w)
    (hHead : ∀ a t b u, w = a :: t → acc = b :: u → b ≠ a) :
    walkFree w acc = w.reverse ++ acc := by
  induction w generalizing acc with
  | nil => rfl
  | cons a t ih =>
    have hStep : stepFree a acc = a :: acc := by
      cases acc with
      | nil => rfl
      | cons b u =>
        have hba : b ≠ a := hHead a t b u rfl rfl
        simp [stepFree, hba]
    change walkFree t (stepFree a acc) = (a :: t).reverse ++ acc
    rw [hStep]
    have htNo : noAdjDup t := noAdjDup_tail hNo
    have htHead : ∀ x xs y ys, t = x :: xs → a :: acc = y :: ys → y ≠ x := by
      intro x xs y ys htx haeq
      subst htx
      cases haeq
      exact hNo.1
    rw [ih (a :: acc) htNo htHead]
    simp [List.reverse_cons, List.append_assoc]

private theorem walkFree_from_nil (w : List (Fin 24)) (hw : noAdjDup w) :
    walkFree w [] = w.reverse := by
  have h := walkFree_noAdjDup w [] hw (fun _ _ _ _ _ hnil => by cases hnil)
  simpa using h

private theorem walkFree_pop_push (w u : List (Fin 24)) (hw : noAdjDup w) :
    ∃ p q s : List (Fin 24), u = p ++ q ∧ w = p ++ s ∧ walkFree w u = s.reverse ++ q := by
  induction w generalizing u with
  | nil => exact ⟨[], u, [], rfl, rfl, rfl⟩
  | cons a t ih =>
    cases u with
    | nil =>
      refine ⟨[], [], a :: t, rfl, rfl, ?_⟩
      simpa using walkFree_from_nil (a :: t) hw
    | cons b r =>
      by_cases hba : b = a
      · subst hba
        obtain ⟨p, q, s, hr, ht, hwalk⟩ := ih r (noAdjDup_tail hw)
        refine ⟨b :: p, q, s, by simp [hr], by simp [ht], ?_⟩
        simpa [walkFree, stepFree] using hwalk
      · refine ⟨[], b :: r, a :: t, rfl, rfl, ?_⟩
        exact walkFree_noAdjDup (a :: t) (b :: r) hw (fun x xs y ys h1 h2 => by
          cases h1; cases h2; exact hba)

private theorem noAdjDup_append_reverse_false (p : List (Fin 24))
    (hp : p ≠ []) (hNo : noAdjDup (p ++ p.reverse)) : False := by
  induction p with
  | nil => exact hp rfl
  | cons a t ih =>
    cases t with
    | nil =>
      exact hNo.1 rfl
    | cons b rest =>
      have hTail : noAdjDup ((b :: rest) ++ (b :: rest).reverse ++ [a]) := by
        have h1 : noAdjDup ((b :: rest) ++ (a :: b :: rest).reverse) := noAdjDup_tail hNo
        simpa [List.reverse_cons, List.append_assoc] using h1
      have hInner : noAdjDup ((b :: rest) ++ (b :: rest).reverse) := noAdjDup_dropLast hTail
      exact ih (List.cons_ne_nil b rest) hInner

private theorem walkFree_ne_start (w u : List (Fin 24)) (hw : noAdjDup w) (hne : w ≠ []) :
    walkFree w u ≠ u := by
  intro heq
  obtain ⟨p, q, s, hu, hwEq, hwalk⟩ := walkFree_pop_push w u hw
  rw [hwalk, hu] at heq
  have hsp : s.reverse = p := List.append_cancel_right heq
  have hs : s = p.reverse := by
    rw [← List.reverse_reverse s, hsp]
  subst hs
  have hpNe : p ≠ [] := by
    intro hp0
    subst hp0
    exact hne hwEq
  rw [hwEq] at hw
  exact noAdjDup_append_reverse_false p hpNe hw

private theorem bethe_no_4cycle (v0 v1 v2 v3 : ReducedWord24)
    (h02 : v0 ≠ v2) (h13 : v1 ≠ v3)
    (e0 : adjFreeRed v0 v1) (e1 : adjFreeRed v1 v2)
    (e2 : adjFreeRed v2 v3) (e3 : adjFreeRed v3 v0) : False := by
  rcases e0 with ⟨g0, hg0⟩
  rcases e1 with ⟨g1, hg1⟩
  rcases e2 with ⟨g2, hg2⟩
  rcases e3 with ⟨g3, hg3⟩
  have h01 : g0 ≠ g1 := by
    intro h; subst h
    have : v2 = v0 := by rw [← hg1, ← hg0, stepFreeRed_involutive]
    exact h02 this.symm
  have h12 : g1 ≠ g2 := by
    intro h; subst h
    have : v3 = v1 := by rw [← hg2, ← hg1, stepFreeRed_involutive]
    exact h13 this.symm
  have h23 : g2 ≠ g3 := by
    intro h; subst h
    have : v0 = v2 := by rw [← hg3, ← hg2, stepFreeRed_involutive]
    exact h02 this
  have hNo : noAdjDup [g0, g1, g2, g3] := ⟨h01, h12, h23, trivial⟩
  have hWalk : walkFree [g0, g1, g2, g3] v0.val = v0.val := by
    have h0' : stepFree g0 v0.val = v1.val := congrArg Subtype.val hg0
    have h1' : stepFree g1 v1.val = v2.val := congrArg Subtype.val hg1
    have h2' : stepFree g2 v2.val = v3.val := congrArg Subtype.val hg2
    have h3' : stepFree g3 v3.val = v0.val := congrArg Subtype.val hg3
    simp only [walkFree, List.foldl_cons, List.foldl_nil, h0', h1', h2', h3']
  exact walkFree_ne_start [g0, g1, g2, g3] v0.val hNo (List.cons_ne_nil _ _) hWalk

/-- Exact integer Minkowski signature-`(4, 1)` form on `ℤ^5`. -/
def mink41Int (x y : Fin 5 → Int) : Int :=
  x 0 * y 0 + x 1 * y 1 + x 2 * y 2 + x 3 * y 3 - x 4 * y 4

/-- Exact `i`-th coordinate of the `a`-th `D_4` root (`a : Fin 24`, `i : Fin 4`). -/
def d4CoordOf (a : Fin 24) (i : Fin 4) : Int :=
  match i.val with
  | 0 => (d4RootOf a).1
  | 1 => (d4RootOf a).2.1
  | 2 => (d4RootOf a).2.2.1
  | _ => (d4RootOf a).2.2.2

/-- Exact integer Lorentzian wall normal `n_a = (r_a, 1) ∈ ℤ^5` (`mink41Int n_a n_a = 1`). -/
def wallNormal41Int (a : Fin 24) : Fin 5 → Int :=
  fun i => if h : i.val < 4 then d4CoordOf a ⟨i.val, h⟩ else 1

/-- Exact integer Lorentzian reflection `R_a(x) = x - 2 ⟨n_a, x⟩ n_a` on `ℤ^5` for `W_24`. -/
def reflect41Int (a : Fin 24) (x : Fin 5 → Int) : Fin 5 → Int :=
  let n := wallNormal41Int a
  let ip := mink41Int n x
  fun i => x i - 2 * ip * n i

/-- Base 24-cell center `c_0 = (0, 0, 0, 0, 1) ∈ ℤ^5`. -/
def baseCenter41Int : Fin 5 → Int := ![0, 0, 0, 0, 1]

/-- Walk in the integer `W_24` Lorentzian orbit of a starting vector. -/
def walkW24 (w : List (Fin 24)) (start : Fin 5 → Int) : Fin 5 → Int :=
  w.foldl (fun acc g => reflect41Int g acc) start

/-- Vertex set of the geometric Cayley graph of `W_24` (the `W_24`-orbit of `baseCenter41Int`). -/
abbrev W24Orbit := { v : Fin 5 → Int // ∃ w : List (Fin 24), walkW24 w baseCenter41Int = v }

/-- Adjacency in `Cay(W_24)` on `W24Orbit`. -/
def adjW24Orbit (u v : W24Orbit) : Prop :=
  ∃ a : Fin 24, reflect41Int a u.val = v.val

private theorem wallNormal41Int_norm :
    ∀ a : Fin 24, mink41Int (wallNormal41Int a) (wallNormal41Int a) = 1 := by
  decide

private theorem wallNormal41Int_adj_orth :
    ∀ a b : Fin 24, adj24 a b = true → mink41Int (wallNormal41Int a) (wallNormal41Int b) = 0 := by
  decide

private theorem mink41Int_reflect_same (u x : Fin 5 → Int) (hu : mink41Int u u = 1) :
    mink41Int u (fun i => x i - 2 * mink41Int u x * u i) = - mink41Int u x := by
  have hLin : mink41Int u (fun i => x i - 2 * mink41Int u x * u i) =
      mink41Int u x - 2 * mink41Int u x * mink41Int u u := by
    unfold mink41Int
    ring
  rw [hLin, hu]
  ring

private theorem mink41Int_reflect_orth (u v x : Fin 5 → Int) (huv : mink41Int u v = 0) :
    mink41Int u (fun i => x i - 2 * mink41Int v x * v i) = mink41Int u x := by
  have hLin : mink41Int u (fun i => x i - 2 * mink41Int v x * v i) =
      mink41Int u x - 2 * mink41Int v x * mink41Int u v := by
    unfold mink41Int
    ring
  rw [hLin, huv]
  ring

private theorem reflect41Int_involutive (a : Fin 24) (x : Fin 5 → Int) :
    reflect41Int a (reflect41Int a x) = x := by
  funext i
  dsimp only [reflect41Int]
  rw [mink41Int_reflect_same (wallNormal41Int a) x (wallNormal41Int_norm a)]
  ring

private theorem reflect41Int_comm_of_adj (a b : Fin 24) (hab : adj24 a b = true) (x : Fin 5 → Int) :
    reflect41Int a (reflect41Int b x) = reflect41Int b (reflect41Int a x) := by
  have hab' : mink41Int (wallNormal41Int a) (wallNormal41Int b) = 0 :=
    wallNormal41Int_adj_orth a b hab
  have hba' : mink41Int (wallNormal41Int b) (wallNormal41Int a) = 0 := by
    unfold mink41Int at hab' ⊢
    linarith
  funext i
  dsimp only [reflect41Int]
  rw [mink41Int_reflect_orth (wallNormal41Int a) (wallNormal41Int b) x hab',
      mink41Int_reflect_orth (wallNormal41Int b) (wallNormal41Int a) x hba']
  ring

private theorem reflect41Int_4cycle_of_adj (a b : Fin 24) (hab : adj24 a b = true) (x : Fin 5 → Int) :
    reflect41Int b (reflect41Int a (reflect41Int b (reflect41Int a x))) = x := by
  rw [reflect41Int_comm_of_adj a b hab (reflect41Int a x),
      reflect41Int_involutive b, reflect41Int_involutive a]

private theorem w24_no_inj_adj_map_to_bethe (ψ : W24Orbit → ReducedWord24)
    (hInj : Function.Injective ψ)
    (hAdj : ∀ x y : W24Orbit, adjW24Orbit x y → adjFreeRed (ψ x) (ψ y)) : False := by
  let a : Fin 24 := ⟨0, by decide⟩
  let b : Fin 24 := ⟨4, by decide⟩
  have hab : adj24 a b = true := by decide
  let v0 : W24Orbit := ⟨baseCenter41Int, ⟨[], rfl⟩⟩
  let v1 : W24Orbit := ⟨reflect41Int a baseCenter41Int, ⟨[a], rfl⟩⟩
  let v2 : W24Orbit := ⟨reflect41Int b (reflect41Int a baseCenter41Int), ⟨[a, b], rfl⟩⟩
  let v3 : W24Orbit := ⟨reflect41Int a (reflect41Int b (reflect41Int a baseCenter41Int)), ⟨[a, b, a], rfl⟩⟩
  have hv02 : v0 ≠ v2 := by
    intro h
    have h4 : v0.val 4 = v2.val 4 := congrFun (congrArg Subtype.val h) 4
    exact absurd h4 (by decide)
  have hv13 : v1 ≠ v3 := by
    intro h
    have h1 : v1.val 1 = v3.val 1 := congrFun (congrArg Subtype.val h) 1
    exact absurd h1 (by decide)
  have e0 : adjW24Orbit v0 v1 := ⟨a, rfl⟩
  have e1 : adjW24Orbit v1 v2 := ⟨b, rfl⟩
  have e2 : adjW24Orbit v2 v3 := ⟨a, rfl⟩
  have e3 : adjW24Orbit v3 v0 := ⟨b, reflect41Int_4cycle_of_adj a b hab baseCenter41Int⟩
  exact bethe_no_4cycle (ψ v0) (ψ v1) (ψ v2) (ψ v3)
    (fun h => hv02 (hInj h)) (fun h => hv13 (hInj h))
    (hAdj v0 v1 e0) (hAdj v1 v2 e1) (hAdj v2 v3 e2) (hAdj v3 v0 e3)

private theorem adj24_ordered_count_192 :
    ((List.finRange 24).flatMap (fun a => (List.finRange 24).filter (fun b => adj24 a b))).length = 192 := by
  have hDeg : ∀ a : Fin 24, ((List.finRange 24).filter (fun b => adj24 a b)).length = 8 := by
    decide
  rw [List.length_flatMap]
  have hMap : (List.finRange 24).map (fun a => ((List.finRange 24).filter (fun b => adj24 a b)).length) =
      (List.finRange 24).map (fun _ => 8) :=
    List.map_congr_left (fun a _ => hDeg a)
  rw [hMap]
  decide

/-- Headline Theorem 3 (Wall 3 — Bethe Tree `C_2^{*24}` Acyclicity and Non-Isomorphism With `W_24`):
    1. Involution on reduced words: `stepFree g` preserves `noAdjDup` and satisfies
       `stepFree g (stepFree g w) = w`.
    2. General acyclicity (zero closed non-backtracking walks of any length `k ≥ 1`):
       `walkFree w [] = w.reverse`, and for ANY starting vertex `u` and non-empty reduced word `w`,
       `walkFree w u ≠ u`.
    3. Zero non-backtracking 4-cycles in `C_2^{*24}` (explicitly from `[]`, and across arbitrary
       4-cycles in `Cay(C_2^{*24})`).
    4. Exact contrast with `W_24`: all `192` ordered (`96` unordered) adjacent wall pairs satisfy
       `R_b (R_a (R_b (R_a v))) = v` for all `v : Fin 5 → ℤ`, ruling out BOTH any generator-preserving
       injective homomorphism `Cay(C_2^{*24}) → W_24` AND any graph isomorphism (or injective
       adjacency-preserving map) between `Cay(W_24)` and `Cay(C_2^{*24})`. -/
theorem thm_pnw_wall3_bethe_tree_acyclicity_and_non_isomorphism :
    (∀ (g : Fin 24) (w : List (Fin 24)),
      noAdjDup w → noAdjDup (stepFree g w) ∧ stepFree g (stepFree g w) = w) ∧
    (∀ (w : List (Fin 24)), noAdjDup w → walkFree w [] = w.reverse) ∧
    (∀ (w u : List (Fin 24)), noAdjDup w → w ≠ [] → walkFree w u ≠ u) ∧
    (∀ (a b c d : Fin 24), a ≠ b → b ≠ c → c ≠ d →
      stepFree d (stepFree c (stepFree b (stepFree a []))) ≠ []) ∧
    (((List.finRange 24).flatMap (fun a => (List.finRange 24).filter (fun b => adj24 a b))).length = 192 ∧
     (∀ (a b : Fin 24), adj24 a b = true → ∀ (v : Fin 5 → Int),
       reflect41Int b (reflect41Int a (reflect41Int b (reflect41Int a v))) = v)) ∧
    (∀ (φ : ReducedWord24 → (Fin 5 → Int)),
      (∀ (g : Fin 24) (w : ReducedWord24), φ (stepFreeRed g w) = reflect41Int g (φ w)) →
      ¬ Function.Injective φ) ∧
    (∀ (ψ : W24Orbit → ReducedWord24),
      Function.Injective ψ →
      (∀ x y : W24Orbit, adjW24Orbit x y → adjFreeRed (ψ x) (ψ y)) → False) ∧
    (∀ (f : ReducedWord24 → W24Orbit) (fInv : W24Orbit → ReducedWord24),
      (∀ y, f (fInv y) = y) →
      (∀ u v, adjFreeRed u v ↔ adjW24Orbit (f u) (f v)) → False) := by
  refine ⟨fun g w hw => ⟨noAdjDup_stepFree g w hw, stepFree_involutive g w hw⟩,
          walkFree_from_nil, walkFree_ne_start, ?_, ⟨adj24_ordered_count_192, reflect41Int_4cycle_of_adj⟩,
          ?_, w24_no_inj_adj_map_to_bethe, ?_⟩
  · intro a b c d hab hbc hcd
    exact walkFree_ne_start [a, b, c, d] [] ⟨hab, hbc, hcd, trivial⟩ (List.cons_ne_nil _ _)
  · intro φ hHom hInj
    let a : Fin 24 := ⟨0, by decide⟩
    let b : Fin 24 := ⟨4, by decide⟩
    have hab : adj24 a b = true := by decide
    let w0 : ReducedWord24 := ⟨[], trivial⟩
    let w4 : ReducedWord24 := stepFreeRed b (stepFreeRed a (stepFreeRed b (stepFreeRed a w0)))
    have hw4Ne : w4 ≠ w0 := by
      intro h
      have hval : stepFree b (stepFree a (stepFree b (stepFree a []))) = [] :=
        congrArg Subtype.val h
      have hNo4 : noAdjDup [a, b, a, b] := ⟨by decide, by decide, by decide, trivial⟩
      exact walkFree_ne_start [a, b, a, b] [] hNo4 (List.cons_ne_nil _ _) hval
    have hPhiEq : φ w4 = φ w0 := by
      dsimp [w4]
      rw [hHom b, hHom a, hHom b, hHom a]
      exact reflect41Int_4cycle_of_adj a b hab (φ w0)
    exact hw4Ne (hInj hPhiEq)
  · intro f fInv hRight hIso
    have hInjInv : Function.Injective fInv := by
      intro x y hxy
      calc x = f (fInv x) := (hRight x).symm
        _ = f (fInv y) := congrArg f hxy
        _ = y := hRight y
    have hAdjInv : ∀ x y : W24Orbit, adjW24Orbit x y → adjFreeRed (fInv x) (fInv y) := by
      intro x y hxy
      rw [hIso (fInv x) (fInv y), hRight x, hRight y]
      exact hxy
    exact w24_no_inj_adj_map_to_bethe fInv hInjInv hAdjInv


/-! ## Section 4: Wall 4 — 5D `{3,3,3,4,3}` Wall Bisection and Exact `e_5^⊥` Length-3 Lift -/

/-- Exact integer Minkowski signature-`(5, 1)` form on `ℤ^6`. -/
def mink51Int (x y : Fin 6 → Int) : Int :=
  x 0 * y 0 + x 1 * y 1 + x 2 * y 2 + x 3 * y 3 + x 4 * y 4 - x 5 * y 5

/-- Exact rational Minkowski signature-`(5, 1)` form on `ℚ^6`. -/
def mink51Q (x y : Fin 6 → ℚ) : ℚ :=
  x 0 * y 0 + x 1 * y 1 + x 2 * y 2 + x 3 * y 3 + x 4 * y 4 - x 5 * y 5

/-- Exact rational 6D Lorentzian reflection across `u^⊥`. -/
def reflect51Q (u : Fin 6 → ℚ) (x : Fin 6 → ℚ) : Fin 6 → ℚ :=
  fun i => x i - 2 * (mink51Q u x / mink51Q u u) * u i

/-- Exact rational Minkowski signature-`(4, 1)` form on `ℚ^5`. -/
def mink41Q (x y : Fin 5 → ℚ) : ℚ :=
  x 0 * y 0 + x 1 * y 1 + x 2 * y 2 + x 3 * y 3 - x 4 * y 4

/-- Rational lift of the `a`-th 4D `{3,4,3,4}` wall normal `n_a = (r_a, 1) ∈ ℚ^5`. -/
def wallNormal41Q (a : Fin 24) : Fin 5 → ℚ :=
  fun i => (wallNormal41Int a i : ℚ)

/-- Exact rational 4D `{3,4,3,4}` wall reflection `R_a` on `ℚ^5`. -/
def reflect41Q (a : Fin 24) (x : Fin 5 → ℚ) : Fin 5 → ℚ :=
  let n := wallNormal41Q a
  fun i => x i - 2 * (mink41Q n x / mink41Q n n) * n i

/-- Standard basis vector `e_j` in `ℚ^6`. -/
def stdBasis6 (j : Fin 6) : Fin 6 → ℚ :=
  fun i => if i = j then 1 else 0

/-- Isometric embedding `ℚ^{4,1} ↪ e_5^⊥ ⊂ ℚ^{5,1}` (inserting `0` at spatial coordinate `4`). -/
def embed4Dto5D (x : Fin 5 → ℚ) : Fin 6 → ℚ
  | ⟨0, _⟩ => x 0
  | ⟨1, _⟩ => x 1
  | ⟨2, _⟩ => x 2
  | ⟨3, _⟩ => x 3
  | ⟨4, _⟩ => 0
  | ⟨5, _⟩ => x 4

/-- 5D `{3,3,3,4,3}` base cell center `c_0 = (0, 0, 0, 0, 0, 2)`. -/
def ortho5CenterQ : Fin 6 → ℚ := ![0, 0, 0, 0, 0, 2]

/-- 5D `{3,3,3,4,3}` base wall normal `u_0 = (1, 1, 1, 1, 1, 1)` (`mink51Q = 4`). -/
def ortho5Wall0Q : Fin 6 → ℚ := ![1, 1, 1, 1, 1, 1]

/-- Adjacent 5D `{3,3,3,4,3}` wall normal flipping spatial coordinate `k : Fin 5` to `-1`. -/
def ortho5WallAdjQ (k : Fin 5) : Fin 6 → ℚ :=
  fun i => if i.val = k.val then -1 else 1

/-- Integer upper 5-orthoplex facet normal `u_+` associated with `D_4` root `a : Fin 24`. -/
def uPlus5DInt (a : Fin 24) : Fin 6 → Int :=
  fun i =>
    if h : i.val < 4 then
      let c := d4CoordOf a ⟨i.val, h⟩
      if c = 0 then 1 else c
    else 1

/-- Integer lower 5-orthoplex facet normal `u_-` associated with `D_4` root `a : Fin 24`. -/
def uMinus5DInt (a : Fin 24) : Fin 6 → Int :=
  fun i =>
    if h : i.val < 4 then
      let c := d4CoordOf a ⟨i.val, h⟩
      if c = 0 then -1 else c
    else if i.val = 4 then -1
    else 1

/-- Rational upper 5-orthoplex facet normal `u_+(a) ∈ {±1}^5 × {1}`. -/
def uPlus5D (a : Fin 24) : Fin 6 → ℚ :=
  fun i => (uPlus5DInt a i : ℚ)

/-- Rational lower 5-orthoplex facet normal `u_-(a) ∈ {±1}^5 × {1}`. -/
def uMinus5D (a : Fin 24) : Fin 6 → ℚ :=
  fun i => (uMinus5DInt a i : ℚ)

/-- Exact length-3 5-orthoplex composite reflection `F_a = R_{u_+(a)} ∘ R_{u_-(a)} ∘ R_{u_+(a)}`. -/
def liftWall5D (a : Fin 24) (x : Fin 6 → ℚ) : Fin 6 → ℚ :=
  reflect51Q (uPlus5D a) (reflect51Q (uMinus5D a) (reflect51Q (uPlus5D a) x))

private theorem mink51Q_cast (u v : Fin 6 → Int) :
    mink51Q (fun i => (u i : ℚ)) (fun i => (v i : ℚ)) = (mink51Int u v : ℚ) := by
  unfold mink51Q mink51Int
  push_cast
  rfl

private theorem mink41Q_cast (u v : Fin 5 → Int) :
    mink41Q (fun i => (u i : ℚ)) (fun i => (v i : ℚ)) = (mink41Int u v : ℚ) := by
  unfold mink41Q mink41Int
  push_cast
  rfl

private theorem u5DInt_props :
    (∀ (a : Fin 24) (i : Fin 5),
      (uPlus5DInt a ⟨i.val, by omega⟩ = 1 ∨ uPlus5DInt a ⟨i.val, by omega⟩ = -1) ∧
      (uMinus5DInt a ⟨i.val, by omega⟩ = 1 ∨ uMinus5DInt a ⟨i.val, by omega⟩ = -1)) ∧
    (∀ a : Fin 24, uPlus5DInt a 5 = 1 ∧ uMinus5DInt a 5 = 1) ∧
    (∀ a : Fin 24,
      mink51Int (uPlus5DInt a) (uPlus5DInt a) = 4 ∧
      mink51Int (uMinus5DInt a) (uMinus5DInt a) = 4 ∧
      mink51Int (uPlus5DInt a) (uMinus5DInt a) = -2) ∧
    (∀ (a : Fin 24) (i : Fin 6),
      uPlus5DInt a i + uMinus5DInt a i =
        2 * (if h : i.val < 4 then d4CoordOf a ⟨i.val, h⟩
             else if i.val = 4 then 0 else 1)) := by
  decide

private theorem mink51Q_linear_sub_scale (w u x : Fin 6 → ℚ) (c : ℚ) :
    mink51Q w (fun i => x i - c * u i) = mink51Q w x - c * mink51Q w u := by
  unfold mink51Q
  ring

private theorem mink51Q_symm (u v : Fin 6 → ℚ) : mink51Q u v = mink51Q v u := by
  unfold mink51Q
  ring

private theorem length3_composite_eq_sum_refl (u v n : Fin 6 → ℚ)
    (huu : mink51Q u u = 4) (hvv : mink51Q v v = 4) (huv : mink51Q u v = -2)
    (hsum : ∀ i : Fin 6, u i + v i = 2 * n i) (x : Fin 6 → ℚ) :
    reflect51Q u (reflect51Q v (reflect51Q u x)) = fun i => x i - 2 * mink51Q n x * n i := by
  have hvu : mink51Q v u = -2 := by rw [mink51Q_symm]; exact huv
  have hnx : 2 * mink51Q n x = mink51Q u x + mink51Q v x := by
    have h0 : 2 * n 0 = u 0 + v 0 := (hsum 0).symm
    have h1 : 2 * n 1 = u 1 + v 1 := (hsum 1).symm
    have h2 : 2 * n 2 = u 2 + v 2 := (hsum 2).symm
    have h3 : 2 * n 3 = u 3 + v 3 := (hsum 3).symm
    have h4 : 2 * n 4 = u 4 + v 4 := (hsum 4).symm
    have h5 : 2 * n 5 = u 5 + v 5 := (hsum 5).symm
    unfold mink51Q
    calc 2 * (n 0 * x 0 + n 1 * x 1 + n 2 * x 2 + n 3 * x 3 + n 4 * x 4 - n 5 * x 5)
        = (2 * n 0) * x 0 + (2 * n 1) * x 1 + (2 * n 2) * x 2 +
          (2 * n 3) * x 3 + (2 * n 4) * x 4 - (2 * n 5) * x 5 := by ring
      _ = (u 0 + v 0) * x 0 + (u 1 + v 1) * x 1 + (u 2 + v 2) * x 2 +
          (u 3 + v 3) * x 3 + (u 4 + v 4) * x 4 - (u 5 + v 5) * x 5 := by
            rw [h0, h1, h2, h3, h4, h5]
      _ = _ := by ring
  have h1 : reflect51Q u x = fun j => x j - 2 * (mink51Q u x / 4) * u j := by
    funext j; dsimp only [reflect51Q]; rw [huu]
  have step1 : mink51Q v (reflect51Q u x) = mink51Q v x + mink51Q u x := by
    rw [h1, mink51Q_linear_sub_scale, hvu]
    ring
  have h2 : reflect51Q v (reflect51Q u x) =
      fun j => reflect51Q u x j - 2 * ((mink51Q v x + mink51Q u x) / 4) * v j := by
    funext j; dsimp only [reflect51Q]; rw [hvv, step1]
  have step2 : mink51Q u (reflect51Q v (reflect51Q u x)) = mink51Q v x := by
    rw [h2, mink51Q_linear_sub_scale, h1, mink51Q_linear_sub_scale, huu, huv]
    ring
  funext i
  dsimp only [reflect51Q]
  rw [huu, hvv, step1, step2]
  have hi : u i + v i = 2 * n i := hsum i
  calc x i - 2 * (mink51Q u x / 4) * u i - 2 * ((mink51Q v x + mink51Q u x) / 4) * v i -
        2 * (mink51Q v x / 4) * u i
      = x i - (mink51Q u x + mink51Q v x) / 2 * (u i + v i) := by ring
    _ = x i - (2 * mink51Q n x) / 2 * (2 * n i) := by rw [← hnx, hi]
    _ = x i - 2 * mink51Q n x * n i := by ring

private theorem length3_composite_eq_diff_refl (u v e : Fin 6 → ℚ)
    (huu : mink51Q u u = 4) (hvv : mink51Q v v = 4) (huv : mink51Q u v = 2)
    (hdiff : ∀ i : Fin 6, u i - v i = 2 * e i) (x : Fin 6 → ℚ) :
    reflect51Q u (reflect51Q v (reflect51Q u x)) = fun i => x i - 2 * mink51Q e x * e i := by
  have hvu : mink51Q v u = 2 := by rw [mink51Q_symm]; exact huv
  have hex : 2 * mink51Q e x = mink51Q u x - mink51Q v x := by
    have h0 : 2 * e 0 = u 0 - v 0 := (hdiff 0).symm
    have h1 : 2 * e 1 = u 1 - v 1 := (hdiff 1).symm
    have h2 : 2 * e 2 = u 2 - v 2 := (hdiff 2).symm
    have h3 : 2 * e 3 = u 3 - v 3 := (hdiff 3).symm
    have h4 : 2 * e 4 = u 4 - v 4 := (hdiff 4).symm
    have h5 : 2 * e 5 = u 5 - v 5 := (hdiff 5).symm
    unfold mink51Q
    calc 2 * (e 0 * x 0 + e 1 * x 1 + e 2 * x 2 + e 3 * x 3 + e 4 * x 4 - e 5 * x 5)
        = (2 * e 0) * x 0 + (2 * e 1) * x 1 + (2 * e 2) * x 2 +
          (2 * e 3) * x 3 + (2 * e 4) * x 4 - (2 * e 5) * x 5 := by ring
      _ = (u 0 - v 0) * x 0 + (u 1 - v 1) * x 1 + (u 2 - v 2) * x 2 +
          (u 3 - v 3) * x 3 + (u 4 - v 4) * x 4 - (u 5 - v 5) * x 5 := by
            rw [h0, h1, h2, h3, h4, h5]
      _ = _ := by ring
  have h1 : reflect51Q u x = fun j => x j - 2 * (mink51Q u x / 4) * u j := by
    funext j; dsimp only [reflect51Q]; rw [huu]
  have step1 : mink51Q v (reflect51Q u x) = mink51Q v x - mink51Q u x := by
    rw [h1, mink51Q_linear_sub_scale, hvu]
    ring
  have h2 : reflect51Q v (reflect51Q u x) =
      fun j => reflect51Q u x j - 2 * ((mink51Q v x - mink51Q u x) / 4) * v j := by
    funext j; dsimp only [reflect51Q]; rw [hvv, step1]
  have step2 : mink51Q u (reflect51Q v (reflect51Q u x)) = - mink51Q v x := by
    rw [h2, mink51Q_linear_sub_scale, h1, mink51Q_linear_sub_scale, huu, huv]
    ring
  funext i
  dsimp only [reflect51Q]
  rw [huu, hvv, step1, step2]
  have hi : u i - v i = 2 * e i := hdiff i
  calc x i - 2 * (mink51Q u x / 4) * u i - 2 * ((mink51Q v x - mink51Q u x) / 4) * v i -
        2 * (-mink51Q v x / 4) * u i
      = x i - (mink51Q u x - mink51Q v x) / 2 * (u i - v i) := by ring
    _ = x i - (2 * mink51Q e x) / 2 * (2 * e i) := by rw [← hex, hi]
    _ = x i - 2 * mink51Q e x * e i := by ring

private theorem liftWall5D_eq_embedded_refl (a : Fin 24) (x : Fin 6 → ℚ) :
    liftWall5D a x =
      fun i => x i - 2 * mink51Q (embed4Dto5D (wallNormal41Q a)) x * embed4Dto5D (wallNormal41Q a) i := by
  have hM := u5DInt_props.2.2.1 a
  have huu : mink51Q (uPlus5D a) (uPlus5D a) = 4 := by
    unfold uPlus5D; rw [mink51Q_cast, hM.1]; norm_num
  have hvv : mink51Q (uMinus5D a) (uMinus5D a) = 4 := by
    unfold uMinus5D; rw [mink51Q_cast, hM.2.1]; norm_num
  have huv : mink51Q (uPlus5D a) (uMinus5D a) = -2 := by
    unfold uPlus5D uMinus5D; rw [mink51Q_cast, hM.2.2]; norm_num
  have hsum : ∀ i : Fin 6, uPlus5D a i + uMinus5D a i = 2 * embed4Dto5D (wallNormal41Q a) i := by
    intro i
    have hi := u5DInt_props.2.2.2 a i
    have hiQ : (uPlus5DInt a i : ℚ) + (uMinus5DInt a i : ℚ) =
        2 * ((if h : i.val < 4 then d4CoordOf a ⟨i.val, h⟩
              else if i.val = 4 then 0 else 1 : Int) : ℚ) := by
      exact_mod_cast hi
    unfold uPlus5D uMinus5D
    rw [hiQ]
    fin_cases i <;> simp [embed4Dto5D, wallNormal41Q, wallNormal41Int]
  exact length3_composite_eq_sum_refl (uPlus5D a) (uMinus5D a)
    (embed4Dto5D (wallNormal41Q a)) huu hvv huv hsum x

private theorem mink51Q_embed (x y : Fin 5 → ℚ) :
    mink51Q (embed4Dto5D x) (embed4Dto5D y) = mink41Q x y := by
  unfold mink51Q mink41Q embed4Dto5D
  ring

private theorem wallNormal41Q_norm (a : Fin 24) :
    mink41Q (wallNormal41Q a) (wallNormal41Q a) = 1 := by
  unfold wallNormal41Q
  rw [mink41Q_cast, wallNormal41Int_norm a]
  norm_num

private theorem ortho5_partA_stabilizer (k : Fin 5) (j : Fin 6) :
    reflect51Q ortho5Wall0Q (reflect51Q (ortho5WallAdjQ k) (reflect51Q ortho5Wall0Q (stdBasis6 j))) =
      (if j.val = k.val then (-1 : ℚ) else 1) • stdBasis6 j := by
  let ek : Fin 6 := ⟨k.val, by omega⟩
  have huu : mink51Q ortho5Wall0Q ortho5Wall0Q = 4 := by
    simp [mink51Q, ortho5Wall0Q]; norm_num
  have hvv : mink51Q (ortho5WallAdjQ k) (ortho5WallAdjQ k) = 4 := by
    fin_cases k <;> simp [mink51Q, ortho5WallAdjQ] <;> norm_num
  have huv : mink51Q ortho5Wall0Q (ortho5WallAdjQ k) = 2 := by
    fin_cases k <;> simp [mink51Q, ortho5Wall0Q, ortho5WallAdjQ] <;> norm_num
  have hdiff : ∀ i : Fin 6, ortho5Wall0Q i - ortho5WallAdjQ k i = 2 * stdBasis6 ek i := by
    intro i
    fin_cases k <;> fin_cases i <;> simp [ortho5Wall0Q, ortho5WallAdjQ, stdBasis6, ek] <;> norm_num
  rw [length3_composite_eq_diff_refl ortho5Wall0Q (ortho5WallAdjQ k) (stdBasis6 ek) huu hvv huv hdiff]
  have hDot : mink51Q (stdBasis6 ek) (stdBasis6 j) = if j.val = k.val then 1 else 0 := by
    fin_cases k <;> fin_cases j <;> simp [mink51Q, stdBasis6, ek]
  funext i
  rw [hDot]
  change stdBasis6 j i - 2 * (if j.val = k.val then (1 : ℚ) else 0) * stdBasis6 ek i =
    (if j.val = k.val then (-1 : ℚ) else 1) * stdBasis6 j i
  by_cases hjk : j.val = k.val
  · have hjeq : j = ek := Fin.ext hjk
    subst hjeq
    simp [hjk]
    ring
  · simp [hjk]

/-- Headline Theorem 4 (Wall 4 — 5D `{3,3,3,4,3}` Single-Wall `120°` Bisection Obstruction and
    Exact `e_5^⊥` Length-3 `W_24` Lift Across All 24 `D_4` Walls):
    1. Part A (5D Single-Wall Bisection No-Go): `mink51Q u_0 u_0 = 4`, `mink51Q u_0 u_k = 2` (`120°`),
       the single-wall neighbor center `c_1 = R_{u_0}(c_0)` satisfies `mink51Q c_1 u_k = 0` for all
       `k : Fin 5`, and `R_{u_0} R_{u_k} R_{u_0}` acts on every basis vector as the internal axis
       flip `x_k ↦ -x_k` (`C_2^5` cell stabilizer).
    2. Part B (Exact Constructive `e_5^⊥` Escape): for ALL 24 `D_4` walls `a : Fin 24`, the two
       5-orthoplex normals `u_+(a), u_-(a) ∈ {±1}^5 × {1}` satisfy `mink51Q = 4`, pairing `-2`, and
       `u_+(a) + u_-(a) = 2 • embed4Dto5D (wallNormal41Q a)`; the length-3 composite
       `F_a = R_{u_+(a)} R_{u_-(a)} R_{u_+(a)}` fixes the 5th spatial basis vector (`stdBasis6 4`),
       agrees entry-for-entry with `reflect41Q a` on all of its orthogonal complement `e_5^⊥`
       (including all 5 basis vectors `j ≠ 4`), is involutive (`F_a^2 = id`), and commutes across
       all `192` ordered adjacent wall pairs `adj24 a b = true`. -/
theorem thm_pnw_wall4_5d_wall_bisection_and_e5_perp_length3_lift :
    (mink51Q ortho5Wall0Q ortho5Wall0Q = 4 ∧
     (∀ k : Fin 5, mink51Q ortho5Wall0Q (ortho5WallAdjQ k) = 2) ∧
     (∀ k : Fin 5, mink51Q (reflect51Q ortho5Wall0Q ortho5CenterQ) (ortho5WallAdjQ k) = 0) ∧
     (∀ (k : Fin 5) (j : Fin 6),
       reflect51Q ortho5Wall0Q (reflect51Q (ortho5WallAdjQ k) (reflect51Q ortho5Wall0Q (stdBasis6 j))) =
         (if j.val = k.val then (-1 : ℚ) else 1) • stdBasis6 j)) ∧
    ((∀ (a : Fin 24) (i : Fin 5),
       (uPlus5D a ⟨i.val, by omega⟩ = 1 ∨ uPlus5D a ⟨i.val, by omega⟩ = -1) ∧
       (uMinus5D a ⟨i.val, by omega⟩ = 1 ∨ uMinus5D a ⟨i.val, by omega⟩ = -1)) ∧
     (∀ a : Fin 24, uPlus5D a 5 = 1 ∧ uMinus5D a 5 = 1) ∧
     (∀ a : Fin 24,
       mink51Q (uPlus5D a) (uPlus5D a) = 4 ∧
       mink51Q (uMinus5D a) (uMinus5D a) = 4 ∧
       mink51Q (uPlus5D a) (uMinus5D a) = -2) ∧
     (∀ a : Fin 24, uPlus5D a + uMinus5D a = (2 : ℚ) • embed4Dto5D (wallNormal41Q a)) ∧
     (∀ a : Fin 24, liftWall5D a (stdBasis6 4) = stdBasis6 4) ∧
     (∀ (a : Fin 24) (x : Fin 5 → ℚ),
       liftWall5D a (embed4Dto5D x) = embed4Dto5D (reflect41Q a x)) ∧
     (∀ (a : Fin 24) (x : Fin 6 → ℚ), liftWall5D a (liftWall5D a x) = x) ∧
     (∀ (a b : Fin 24), adj24 a b = true → ∀ (x : Fin 6 → ℚ),
       liftWall5D a (liftWall5D b x) = liftWall5D b (liftWall5D a x))) := by
  refine ⟨⟨?_, ?_, ?_, ortho5_partA_stabilizer⟩, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · simp [mink51Q, ortho5Wall0Q]; norm_num
  · intro k; fin_cases k <;> simp [mink51Q, ortho5Wall0Q, ortho5WallAdjQ] <;> norm_num
  · intro k; fin_cases k <;> simp [reflect51Q, mink51Q, ortho5Wall0Q, ortho5WallAdjQ, ortho5CenterQ] <;> norm_num
  · intro a i
    have h := u5DInt_props.1 a i
    dsimp [uPlus5D, uMinus5D]
    constructor
    · rcases h.1 with h1 | h1 <;> [left; right] <;> simp [h1]
    · rcases h.2 with h2 | h2 <;> [left; right] <;> simp [h2]
  · intro a
    have h := u5DInt_props.2.1 a
    dsimp [uPlus5D, uMinus5D]
    exact ⟨by simp [h.1], by simp [h.2]⟩
  · intro a
    have h := u5DInt_props.2.2.1 a
    unfold uPlus5D uMinus5D
    rw [mink51Q_cast, mink51Q_cast, mink51Q_cast, h.1, h.2.1, h.2.2]
    norm_num
  · intro a
    funext i
    have hi := u5DInt_props.2.2.2 a i
    have hiQ : (uPlus5DInt a i : ℚ) + (uMinus5DInt a i : ℚ) =
        2 * ((if h : i.val < 4 then d4CoordOf a ⟨i.val, h⟩
              else if i.val = 4 then 0 else 1 : Int) : ℚ) := by
      exact_mod_cast hi
    change uPlus5D a i + uMinus5D a i = 2 * embed4Dto5D (wallNormal41Q a) i
    unfold uPlus5D uMinus5D
    rw [hiQ]
    fin_cases i <;> simp [embed4Dto5D, wallNormal41Q, wallNormal41Int]
  · intro a
    rw [liftWall5D_eq_embedded_refl]
    funext i
    have h0 : mink51Q (embed4Dto5D (wallNormal41Q a)) (stdBasis6 4) = 0 := by
      simp [mink51Q, embed4Dto5D, stdBasis6]
    rw [h0]
    ring
  · intro a x
    rw [liftWall5D_eq_embedded_refl, mink51Q_embed]
    funext i
    dsimp only [reflect41Q]
    rw [wallNormal41Q_norm a, div_one]
    fin_cases i <;> simp [embed4Dto5D]
  · intro a x
    rw [liftWall5D_eq_embedded_refl, liftWall5D_eq_embedded_refl]
    have hn : mink51Q (embed4Dto5D (wallNormal41Q a)) (embed4Dto5D (wallNormal41Q a)) = 1 := by
      rw [mink51Q_embed, wallNormal41Q_norm a]
    funext i
    rw [mink51Q_linear_sub_scale, hn]
    ring
  · intro a b hab x
    rw [liftWall5D_eq_embedded_refl, liftWall5D_eq_embedded_refl,
        liftWall5D_eq_embedded_refl, liftWall5D_eq_embedded_refl]
    have habQ : mink51Q (embed4Dto5D (wallNormal41Q a)) (embed4Dto5D (wallNormal41Q b)) = 0 := by
      rw [mink51Q_embed]
      unfold wallNormal41Q
      rw [mink41Q_cast, wallNormal41Int_adj_orth a b hab]
      norm_num
    have hbaQ : mink51Q (embed4Dto5D (wallNormal41Q b)) (embed4Dto5D (wallNormal41Q a)) = 0 := by
      rw [mink51Q_symm]; exact habQ
    funext i
    rw [mink51Q_linear_sub_scale, mink51Q_linear_sub_scale, habQ, hbaQ]
    ring


/-! ## Section 5: Wall 5 — Unitary Erasure Impossibility and Stinespring / Landauer Bath Dilation -/

/-- Standard basis vector `e_x : α → R` (`1` at `x`, `0` elsewhere). -/
def eVec {α R : Type} [DecidableEq α] [Zero R] [One R] (x : α) : α → R :=
  fun i => if i = x then 1 else 0

/-- Reversible Stinespring / Landauer bath permutation `(x, b) ↦ (f x + b, x)` on `Fin n × Fin n`. -/
def dilatePerm {n : Nat} [NeZero n] (f : Fin n → Fin n) : Fin n × Fin n → Fin n × Fin n :=
  fun p => (f p.1 + p.2, p.1)

/-- Two-sided inverse `(y, x) ↦ (x, y - f x)` of `dilatePerm f`. -/
def dilateInv {n : Nat} [NeZero n] (f : Fin n → Fin n) : Fin n × Fin n → Fin n × Fin n :=
  fun q => (q.2, q.1 - f q.2)

/-- Unitary permutation matrix of `dilatePerm f` over any ring with `0` and `1`. -/
def dilateMat {n : Nat} [NeZero n] {R : Type} [Zero R] [One R] (f : Fin n → Fin n) :
    Matrix (Fin n × Fin n) (Fin n × Fin n) R :=
  Matrix.of fun p q => if p = dilatePerm f q then 1 else 0

private theorem mulVec_eVec {n : Nat} {R : Type} [CommRing R]
    (U : Matrix (Fin n) (Fin n) R) (a k : Fin n) :
    U.mulVec (eVec a) k = U k a := by
  simp [Matrix.mulVec, dotProduct, eVec]

private theorem unitary_erasure_impossible {n : Nat} {R : Type}
    [CommRing R] [StarRing R] [Nontrivial R]
    (f : Fin n → Fin n) (hNonInj : ∃ x y : Fin n, x ≠ y ∧ f x = f y)
    (U : Matrix (Fin n) (Fin n) R) (hIso : Uᴴ * U = 1) :
    ¬ (∀ x : Fin n, U.mulVec (eVec x) = eVec (f x)) := by
  intro hMap
  rcases hNonInj with ⟨x, y, hxy, hfxy⟩
  have hEntry : (Uᴴ * U) x y = (1 : Matrix (Fin n) (Fin n) R) x y :=
    congrFun (congrFun hIso x) y
  have hRhs : (1 : Matrix (Fin n) (Fin n) R) x y = 0 := by
    simp [hxy]
  have hUx : ∀ k : Fin n, U k x = eVec (f x) k := fun k => by
    rw [← mulVec_eVec U x k, hMap x]
  have hUy : ∀ k : Fin n, U k y = eVec (f x) k := fun k => by
    rw [← mulVec_eVec U y k, hMap y, hfxy]
  have hLhs : (Uᴴ * U) x y = 1 := by
    rw [Matrix.mul_apply]
    have hTerm : ∀ k : Fin n, Uᴴ x k * U k y = if k = f x then (1 : R) else 0 := by
      intro k
      rw [Matrix.conjTranspose_apply, hUx k, hUy k]
      dsimp only [eVec]
      by_cases hk : k = f x
      · simp [hk]
      · simp [hk]
    rw [Finset.sum_congr rfl (fun k _ => hTerm k)]
    simp
  rw [hLhs, hRhs] at hEntry
  exact one_ne_zero hEntry

private theorem dilateInv_left {n : Nat} [NeZero n] (f : Fin n → Fin n) (p : Fin n × Fin n) :
    dilateInv f (dilatePerm f p) = p := by
  rcases p with ⟨a, b⟩
  ext
  · rfl
  · simp [dilateInv, dilatePerm]

private theorem dilateInv_right {n : Nat} [NeZero n] (f : Fin n → Fin n) (q : Fin n × Fin n) :
    dilatePerm f (dilateInv f q) = q := by
  rcases q with ⟨c, d⟩
  ext
  · simp [dilatePerm, dilateInv]
  · rfl

private theorem dilatePerm_inj {n : Nat} [NeZero n] (f : Fin n → Fin n) :
    Function.Injective (dilatePerm f) := by
  intro p q h
  have := congrArg (dilateInv f) h
  rwa [dilateInv_left, dilateInv_left] at this

private theorem dilateMat_unitary {n : Nat} [NeZero n] {R : Type} [CommRing R] [StarRing R]
    (f : Fin n → Fin n) :
    (dilateMat (R := R) f)ᴴ * dilateMat (R := R) f = 1 ∧
    dilateMat (R := R) f * (dilateMat (R := R) f)ᴴ = 1 := by
  constructor
  · apply Matrix.ext
    intro p q
    rw [Matrix.mul_apply, Matrix.one_apply]
    have hTerm : ∀ r : Fin n × Fin n,
        (dilateMat (R := R) f)ᴴ p r * dilateMat (R := R) f r q =
          if r = dilatePerm f p then (if r = dilatePerm f q then (1 : R) else 0) else 0 := by
      intro r
      rw [Matrix.conjTranspose_apply]
      dsimp only [dilateMat, Matrix.of_apply]
      by_cases hr : r = dilatePerm f p
      · simp [hr]
      · simp [hr]
    simp only [hTerm, Finset.sum_ite_eq', Finset.mem_univ, ↓reduceIte]
    by_cases hpq : p = q
    · subst hpq; simp
    · have hne : dilatePerm f p ≠ dilatePerm f q := fun h => hpq (dilatePerm_inj f h)
      simp [hpq, hne]
  · apply Matrix.ext
    intro p q
    rw [Matrix.mul_apply, Matrix.one_apply]
    have hTerm : ∀ r : Fin n × Fin n,
        dilateMat (R := R) f p r * (dilateMat (R := R) f)ᴴ r q =
          if r = dilateInv f p then (if q = dilatePerm f r then (1 : R) else 0) else 0 := by
      intro r
      rw [Matrix.conjTranspose_apply]
      dsimp only [dilateMat, Matrix.of_apply]
      have hEq : (p = dilatePerm f r) ↔ (r = dilateInv f p) := by
        constructor
        · intro h; rw [h, dilateInv_left]
        · intro h; rw [h, dilateInv_right]
      have hIf : (if p = dilatePerm f r then (1 : R) else 0) =
          if r = dilateInv f p then (1 : R) else 0 := by
        split_ifs with hp hr hr'
        · rfl
        · exact absurd (hEq.mp hp) hr
        · exact absurd (hEq.mpr hr') hp
        · rfl
      rw [hIf]
      split_ifs <;> simp
    rw [Finset.sum_congr rfl (fun r _ => hTerm r)]
    simp only [Finset.sum_ite_eq', Finset.mem_univ, ↓reduceIte, dilateInv_right]
    by_cases hpq : p = q
    · subst hpq; simp
    · simp [hpq, Ne.symm hpq]

private theorem dilateMat_fresh_bath {n : Nat} [NeZero n] {R : Type} [CommRing R]
    (f : Fin n → Fin n) (x : Fin n) :
    (dilateMat (R := R) f).mulVec (eVec (x, (0 : Fin n))) = eVec (f x, x) := by
  funext p
  simp only [Matrix.mulVec, dotProduct, dilateMat, Matrix.of_apply, eVec]
  have hTerm : ∀ q : Fin n × Fin n,
      (if p = dilatePerm f q then (1 : R) else 0) * (if q = (x, (0 : Fin n)) then (1 : R) else 0) =
        if q = (x, (0 : Fin n)) then (if p = dilatePerm f q then (1 : R) else 0) else 0 := by
    intro q
    split_ifs <;> simp
  rw [Finset.sum_congr rfl (fun q _ => hTerm q)]
  simp only [Finset.sum_ite_eq', Finset.mem_univ, ↓reduceIte, dilatePerm, add_zero]

private theorem landauer_bath_lower_bound {n : Nat} {B : Type} [Fintype B] [DecidableEq B]
    (f : Fin n → Fin n) (g : Fin n → B) (y : Fin n)
    (hInj : Function.Injective (fun x : Fin n => (f x, g x))) :
    (Finset.univ.filter (fun x : Fin n => f x = y)).card ≤ Fintype.card B := by
  let S : Finset (Fin n) := Finset.univ.filter (fun x : Fin n => f x = y)
  have hInjOn : Set.InjOn g S := by
    intro x1 hx1 x2 hx2 hgx
    have hf1 : f x1 = y := (Finset.mem_filter.mp hx1).2
    have hf2 : f x2 = y := (Finset.mem_filter.mp hx2).2
    exact hInj (Prod.ext (hf1.trans hf2.symm) hgx)
  calc S.card = (S.image g).card := (Finset.card_image_of_injOn hInjOn).symm
    _ ≤ (Finset.univ : Finset B).card := Finset.card_le_univ _
    _ = Fintype.card B := rfl

/-- Headline Theorem 5 (Wall 5 — Unitary Erasure Impossibility and Constructive Stinespring /
    Landauer Bath Dilation):
    1. No-Go Unitary Erasure Impossibility: over any commutative nontrivial `StarRing` `R`, no
       isometry `U : Matrix (Fin n) (Fin n) R` (`Uᴴ * U = 1`) can map standard basis vectors
       `e_x ↦ e_{f x}` for any non-injective function `f : Fin n → Fin n`.
    2. Constructive Stinespring / Landauer Bath Rescue: for any `[NeZero n]` and ANY `f : Fin n → Fin n`,
       `dilatePerm f` has exact two-sided inverse `dilateInv f`, its permutation matrix `dilateMat f`
       is strictly unitary (`Uᴴ * U = 1 ∧ U * Uᴴ = 1`), and acting on a fresh `0` bath register yields
       `(dilateMat f).mulVec (eVec (x, 0)) = eVec (f x, x)`.
    3. Exact Landauer Bath-Dimension Lower Bound: for any finite bath type `B` and bath-encoding map
       `g : Fin n → B` rendering `x ↦ (f x, g x)` injective, every output fiber satisfies
       `|f⁻¹(y)| ≤ |B|`. -/
theorem thm_pnw_wall5_unitary_erasure_impossibility_and_stinespring_dilation :
    (∀ {n : Nat} {R : Type} [CommRing R] [StarRing R] [Nontrivial R]
      (f : Fin n → Fin n), (∃ x y : Fin n, x ≠ y ∧ f x = f y) →
      ∀ (U : Matrix (Fin n) (Fin n) R), Uᴴ * U = 1 →
      ¬ (∀ x : Fin n, U.mulVec (eVec x) = eVec (f x))) ∧
    (∀ {n : Nat} [NeZero n] {R : Type} [CommRing R] [StarRing R] (f : Fin n → Fin n),
      (∀ p, dilateInv f (dilatePerm f p) = p) ∧
      (∀ q, dilatePerm f (dilateInv f q) = q) ∧
      (dilateMat (R := R) f)ᴴ * dilateMat (R := R) f = 1 ∧
      dilateMat (R := R) f * (dilateMat (R := R) f)ᴴ = 1 ∧
      (∀ x : Fin n, (dilateMat (R := R) f).mulVec (eVec (x, (0 : Fin n))) = eVec (f x, x))) ∧
    (∀ {n : Nat} {B : Type} [Fintype B] [DecidableEq B]
      (f : Fin n → Fin n) (g : Fin n → B) (y : Fin n),
      Function.Injective (fun x : Fin n => (f x, g x)) →
      (Finset.univ.filter (fun x : Fin n => f x = y)).card ≤ Fintype.card B) := by
  refine ⟨fun f hNonInj U hIso => unitary_erasure_impossible f hNonInj U hIso, ?_,
          fun f g y hInj => landauer_bath_lower_bound f g y hInj⟩
  intro n _ R _ _ f
  exact ⟨dilateInv_left f, dilateInv_right f,
         (dilateMat_unitary (R := R) f).1, (dilateMat_unitary (R := R) f).2,
         dilateMat_fresh_bath (R := R) f⟩

end PathwaysNoGoWalls
end Vibe
