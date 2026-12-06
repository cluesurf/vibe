module

public import Vibe.Quantum
public import Mathlib.Data.Rat.Defs
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Fintype.Pi
public import Mathlib.Logic.Equiv.Defs
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.Ring
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.NormNum

/-!
# Vibe Theory: Operational `1/N` Born Rule, Quantum Zeno Freezing, Classical CHSH / Shared-Past Bounds & Counting-Signature Discriminator

Scope: Operational S_M-envariance uniform weights, fine-grained rational Born probabilities, finite-N Chebyshev concentration, Zeno freezing, and CHSH classical/shared-past bounds.
Does not prove: Zero-axiom derivation of the Born rule without an operational envariance or monotonicity bridge postulate.

Lean 4.35.0 + Mathlib formalization of Phase 1 Track 1C (Bare-`U` Quantum Foundations):

1. **`thm_bz_envariance_unique_uniform_weight`**: For any `M ≥ 1`, any normalized `ℚ`-valued
   branch weight `w : Fin M → ℚ` that is `S_M`-permutation-invariant (operational envariance
   indifference across `S_M`-swappable equal-norm branches, generalizing `Vibe.Quantum`'s
   `thm_qtm_0205_s4_envariance_general`) is uniquely forced to `∀ i, w i = 1 / M`.
2. **`thm_bz_fine_grained_rational_born_rule`**: Constructive existence of a fine-graining
   partition `assign : Fin M → Fin K` for arbitrary rational Born weights `counts j / M`,
   uniqueness of every coarse-grained outcome probability under `S_M`-envariance, and explicit
   instantiations linked to `Vibe.Rule.halfCoin2` `(3/4, 1/4)`, `Vibe.Rule.coin2` and
   `Vibe.Quantum.mMeetDiff2` `(1/4, 3/4)`, Yang-fused `M_meet` `(1/3, 2/3)`, and `E-QTM-0205`'s
   `Vibe.Quantum.envPsi4Diag` `(1/4, 1/4, 1/4, 1/4)`.
3. **`thm_bz_finite_n_frequency_concentration` (`WP-10` Exact `1/N` Born Concentration)**:
   Exact induction-on-`N` normalization, first moment `N p`, variance `N p (1 - p)`, exact
   finite-`N` Chebyshev frequency-concentration bound `≤ p (1 - p) / (N ε^2)`, and universal
   bound `≤ 1 / (4 N ε^2)` over `ℚ` on `Fin N → Bool`.
   *Honest scope boundary:* this proves the exact algebraic concentration of the product-state
   squared-norm measure onto empirical frequencies within `ε` of `p`, bridged to operational
   branch probabilities via envariance indifference on equal-norm fine-grained branches; it
   does not derive single-shot outcome selection (collapse).
4. **`thm_bz_quantum_zeno_freezing_bound`**: Exact Bernoulli inequality `(1 - δ)^N ≥ 1 - N δ`,
   Quantum Zeno Survival Freezing `(1 - c T^2 / N^2)^N ≥ 1 - c T^2 / N > 1 - ε` for
   `N > c T^2 / ε`, exact `N`-fold suppression of Zeno linear leakage relative to coherent
   quadratic transition growth `N^2 δ`, and the concrete bare-`U` `C = D^2` vs `Π D Π D`
   survival jump `1/4 < 9/16`.
5. **`thm_bz_chsh_classical_cap_and_shared_past_bound` (`B-08` Classical vs Quantum Separation)**:
   Exact deterministic CHSH identity `|a₀ b₀ + a₀ b₁ + a₁ b₀ - a₁ b₁| = 2`, convex-mixture LHV
   cap `|S_LHV| ≤ 2`, shared-past mixture Hall bound `|S| ≤ min(4, 2 + 2 η)`, one-sided
   TV-distance Hall bound `|S| ≤ min(4, 2 + 2 M)`, general pairwise TV-distance bound
   `|S| ≤ min(4, 2 + 6 D)`, and exact rational Tsirelson separation `2^2 = 4 < 8 = (2√2)^2`
   together with `(2 + 2 η)^2 < 8` for all `0 ≤ η ≤ 41/100 < √2 - 1`.
6. **`thm_bz_counting_vs_born_divergence`**: Exact closed-form TV divergence `δ_TV` between
   substrate number-counting and Born weights across excitation-number contrast `Δ`, exact
   strict monotonicity in `Δ`, exact flatness across amplitude balance at fixed `N_exc`, and
   exact invariance of Eisenstein squared norms under all `ℤ_6` relative phases `ζ_6^k`.

Zero `sorry`, zero `axiom`, zero `native_decide`, zero `open Classical`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe

/-! ## Section 1: Operational Envariance Uniqueness & Fine-Grained Rational Born Rule -/

/-- Explicit transposition swapping `a` and `b` inside `Equiv.Perm (Fin M)`. -/
def swapFin {M : ℕ} (a b : Fin M) : Equiv.Perm (Fin M) where
  toFun x := if x = a then b else if x = b then a else x
  invFun x := if x = a then b else if x = b then a else x
  left_inv x := by
    by_cases h1 : x = a
    · rw [h1]
      by_cases h2 : b = a
      · simp [h2]
      · simp [h2]
    · by_cases h2 : x = b
      · rw [h2]; simp
      · simp [h1, h2]
  right_inv x := by
    by_cases h1 : x = a
    · rw [h1]
      by_cases h2 : b = a
      · simp [h2]
      · simp [h2]
    · by_cases h2 : x = b
      · rw [h2]; simp
      · simp [h1, h2]

private theorem swapFin_apply_left {M : ℕ} (a b : Fin M) : swapFin a b a = b := by
  simp [swapFin]

/-- Headline Theorem 1 (Operational Envariance Uniqueness):
    For any `M ≥ 1`, any normalized `ℚ`-valued weight `w : Fin M → ℚ` that is invariant under
    all `S_M` branch permutations is uniquely forced to the uniform weight `1 / M`; conversely,
    the uniform weight `1 / M` is nonnegative, normalized, and `S_M`-invariant. -/
theorem thm_bz_envariance_unique_uniform_weight (M : ℕ) (hM : 1 ≤ M) :
    (∀ w : Fin M → ℚ,
      (∑ i : Fin M, w i = 1) →
      (∀ σ : Equiv.Perm (Fin M), ∀ i : Fin M, w (σ i) = w i) →
      ∀ i : Fin M, w i = 1 / (M : ℚ)) ∧
    ((∀ _i : Fin M, (0 : ℚ) ≤ 1 / (M : ℚ)) ∧
      (∑ _i : Fin M, (1 : ℚ) / (M : ℚ) = 1) ∧
      (∀ σ : Equiv.Perm (Fin M), ∀ i : Fin M,
        ((fun _ : Fin M => (1 : ℚ) / (M : ℚ)) (σ i)) = (1 : ℚ) / (M : ℚ))) := by
  have hMpos : (0 : ℚ) < (M : ℚ) := by exact_mod_cast Nat.lt_of_lt_of_le Nat.zero_lt_one hM
  have hMne : (M : ℚ) ≠ 0 := ne_of_gt hMpos
  refine ⟨?_, ?_, ?_, fun _ _ => rfl⟩
  · intro w hSum hPerm i
    have hConst : ∀ j : Fin M, w j = w i := by
      intro j
      have h := hPerm (swapFin i j) i
      rw [swapFin_apply_left] at h
      exact h
    have hSumEq : ∑ j : Fin M, w j = (M : ℚ) * w i := by
      calc ∑ j : Fin M, w j
          = ∑ _j : Fin M, w i := Finset.sum_congr rfl (fun j _ => hConst j)
        _ = (Finset.univ : Finset (Fin M)).card • w i := Finset.sum_const (w i)
        _ = (M : ℚ) * w i := by simp [nsmul_eq_mul]
    rw [hSumEq] at hSum
    field_simp [hMne]
    linarith
  · intro _
    positivity
  · calc ∑ _i : Fin M, (1 : ℚ) / (M : ℚ)
        = (Finset.univ : Finset (Fin M)).card • ((1 : ℚ) / (M : ℚ)) := Finset.sum_const _
      _ = (M : ℚ) * (1 / (M : ℚ)) := by simp [nsmul_eq_mul]
      _ = 1 := by field_simp [hMne]

private theorem exists_fine_graining_partition :
    ∀ (K M : ℕ) (counts : Fin K → ℕ),
      (∑ j : Fin K, counts j = M) →
      ∃ assign : Fin M → Fin K,
        ∀ j : Fin K, (Finset.univ.filter (fun b : Fin M => assign b = j)).card = counts j := by
  intro K
  induction K with
  | zero =>
    intro M counts hSum
    simp only [Finset.univ_eq_empty, Finset.sum_empty] at hSum
    subst hSum
    exact ⟨fun b => Fin.elim0 b, fun j => Fin.elim0 j⟩
  | succ K ih =>
    intro M counts hSum
    rw [Fin.sum_univ_castSucc] at hSum
    subst hSum
    set M' : ℕ := ∑ j : Fin K, counts j.castSucc
    set cLast : ℕ := counts (Fin.last K)
    obtain ⟨assign', hCard'⟩ := ih M' (fun j => counts j.castSucc) rfl
    let assign : Fin (M' + cLast) → Fin (K + 1) :=
      fun b => if h : b.val < M' then (assign' ⟨b.val, h⟩).castSucc else Fin.last K
    refine ⟨assign, fun j => ?_⟩
    refine Fin.lastCases ?_ ?_ j
    · have hCardEq :
          (Finset.univ.filter (fun b : Fin (M' + cLast) => assign b = Fin.last K)).card =
          (Finset.univ : Finset (Fin cLast)).card := by
        symm
        refine Finset.card_bij
          (fun (r : Fin cLast) _ => (⟨M' + r.val, by omega⟩ : Fin (M' + cLast)))
          ?_ ?_ ?_
        · intro r _
          simp only [Finset.mem_filter, Finset.mem_univ, true_and, assign]
          have hNotLt : ¬ (M' + r.val < M') := by omega
          simp [hNotLt]
        · intro r1 _ r2 _ hEq
          ext
          have hVal := congrArg Fin.val hEq
          dsimp at hVal
          omega
        · intro b hb
          simp only [Finset.mem_filter, Finset.mem_univ, true_and, assign] at hb
          have hNotLt : ¬ (b.val < M') := by
            intro hLt
            rw [dite_eq_left hLt] at hb
            exact Fin.castSucc_ne_last (assign' ⟨b.val, hLt⟩) hb
          refine ⟨⟨b.val - M', by omega⟩, Finset.mem_univ _, ?_⟩
          ext
          dsimp
          omega
      simpa [cLast] using hCardEq
    · intro i
      have hCardEq :
          (Finset.univ.filter (fun b : Fin (M' + cLast) => assign b = i.castSucc)).card =
          (Finset.univ.filter (fun b : Fin M' => assign' b = i)).card := by
        symm
        refine Finset.card_bij
          (fun (b : Fin M') _ => (⟨b.val, by omega⟩ : Fin (M' + cLast)))
          ?_ ?_ ?_
        · intro b hb
          simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hb ⊢
          simp only [assign, b.isLt, ↓reduceDIte, Fin.eta, hb]
        · intro b1 _ b2 _ hEq
          ext
          exact congrArg (fun x : Fin (M' + cLast) => x.val) hEq
        · intro b hb
          simp only [Finset.mem_filter, Finset.mem_univ, true_and, assign] at hb
          have hLt : b.val < M' := by
            by_contra hNotLt
            rw [dite_eq_right hNotLt] at hb
            exact Fin.castSucc_ne_last i hb.symm
          rw [dite_eq_left hLt] at hb
          have hEqI : assign' ⟨b.val, hLt⟩ = i := Fin.castSucc_injective K hb
          refine ⟨⟨b.val, hLt⟩, ?_, by ext; rfl⟩
          simp [hEqI]
      rw [hCardEq, hCard' i]

private theorem coarse_weight_of_uniform {K M : ℕ} (hM : 1 ≤ M)
    (counts : Fin K → ℕ) (assign : Fin M → Fin K)
    (hCard : ∀ j : Fin K, (Finset.univ.filter (fun b : Fin M => assign b = j)).card = counts j)
    (w : Fin M → ℚ) (hSum : ∑ b : Fin M, w b = 1)
    (hPerm : ∀ σ : Equiv.Perm (Fin M), ∀ b : Fin M, w (σ b) = w b) :
    ∀ j : Fin K,
      ∑ b ∈ Finset.univ.filter (fun b : Fin M => assign b = j), w b = (counts j : ℚ) / (M : ℚ) := by
  have hUnif := (thm_bz_envariance_unique_uniform_weight M hM).1 w hSum hPerm
  intro j
  calc ∑ b ∈ Finset.univ.filter (fun b : Fin M => assign b = j), w b
      = ∑ _b ∈ Finset.univ.filter (fun b : Fin M => assign b = j), ((1 : ℚ) / (M : ℚ)) :=
        Finset.sum_congr rfl (fun b _ => hUnif b)
    _ = ((Finset.univ.filter (fun b : Fin M => assign b = j)).card : ℚ) * ((1 : ℚ) / (M : ℚ)) := by
        rw [Finset.sum_const, nsmul_eq_mul]
    _ = (counts j : ℚ) / (M : ℚ) := by rw [hCard j]; ring

/-- Headline Theorem 2 (Fine-Grained Rational Born Rule & Bare-`U` Instantiations):
    1. For ANY finite outcome space `Fin K` with rational squared-norm weights `counts j / M`
       (`∑ j, counts j = M`, `M ≥ 1`), there exists an explicit fine-graining partition
       `assign : Fin M → Fin K` into `M` equal-norm envariant micro-branches.
    2. For ANY such partition and ANY normalized `S_M`-envariant micro-branch weight `w`,
       every coarse-grained outcome weight is uniquely forced to `counts j / M` (summing to `1`).
    3. Explicit bare-`U` instantiations directly linked to `Vibe.Rule` and `Vibe.Quantum`:
       - Half-coin `D` (`halfCoin2`): squared norms `(3, 1)` over `4` → forced weights `(3/4, 1/4)`.
       - Full coin `C` (`coin2`) & `M_meet^diff` (`mMeetDiff2`): `(1, 3)` over `4` → `(1/4, 3/4)`.
       - Yang-fused `M_meet` doublon-pulse: `(1, 2)` over `3` → `(1/3, 2/3)`.
       - `E-QTM-0205` `4`-branch equal-norm state (`envPsi4Diag`): `(1, 1, 1, 1)` over `4` →
         `(1/4, 1/4, 1/4, 1/4)`. -/
theorem thm_bz_fine_grained_rational_born_rule :
    (∀ (K M : ℕ) (counts : Fin K → ℕ),
      (∑ j : Fin K, counts j = M) →
      ∃ assign : Fin M → Fin K,
        ∀ j : Fin K, (Finset.univ.filter (fun b : Fin M => assign b = j)).card = counts j) ∧
    (∀ (K M : ℕ) (_hM : 1 ≤ M) (counts : Fin K → ℕ)
      (_hSumC : ∑ j : Fin K, counts j = M) (assign : Fin M → Fin K)
      (_hCard : ∀ j : Fin K, (Finset.univ.filter (fun b : Fin M => assign b = j)).card = counts j)
      (w : Fin M → ℚ) (_hSumW : ∑ b : Fin M, w b = 1)
      (_hPerm : ∀ σ : Equiv.Perm (Fin M), ∀ b : Fin M, w (σ b) = w b),
      (∀ j : Fin K,
        ∑ b ∈ Finset.univ.filter (fun b : Fin M => assign b = j), w b = (counts j : ℚ) / (M : ℚ)) ∧
      (∑ j : Fin K, (counts j : ℚ) / (M : ℚ) = 1)) ∧
    ((Eis.normSq halfCoin2.m00 = 3 ∧ Eis.normSq halfCoin2.m01 = 1) ∧
      (∃ assignD : Fin 4 → Fin 2, ∀ w : Fin 4 → ℚ,
        (∑ b : Fin 4, w b = 1) →
        (∀ σ : Equiv.Perm (Fin 4), ∀ b : Fin 4, w (σ b) = w b) →
        (∑ b ∈ Finset.univ.filter (fun b : Fin 4 => assignD b = ⟨0, by decide⟩), w b = 3 / 4) ∧
        (∑ b ∈ Finset.univ.filter (fun b : Fin 4 => assignD b = ⟨1, by decide⟩), w b = 1 / 4))) ∧
    ((Eis.normSq coin2.m00 = 1 ∧ Eis.normSq coin2.m01 = 3 ∧
      Eis.normSq mMeetDiff2.m00 = 1 ∧ Eis.normSq mMeetDiff2.m01 = 3) ∧
      (∃ assignC : Fin 4 → Fin 2, ∀ w : Fin 4 → ℚ,
        (∑ b : Fin 4, w b = 1) →
        (∀ σ : Equiv.Perm (Fin 4), ∀ b : Fin 4, w (σ b) = w b) →
        (∑ b ∈ Finset.univ.filter (fun b : Fin 4 => assignC b = ⟨0, by decide⟩), w b = 1 / 4) ∧
        (∑ b ∈ Finset.univ.filter (fun b : Fin 4 => assignC b = ⟨1, by decide⟩), w b = 3 / 4))) ∧
    (∃ assignM : Fin 3 → Fin 2, ∀ w : Fin 3 → ℚ,
      (∑ b : Fin 3, w b = 1) →
      (∀ σ : Equiv.Perm (Fin 3), ∀ b : Fin 3, w (σ b) = w b) →
      (∑ b ∈ Finset.univ.filter (fun b : Fin 3 => assignM b = ⟨0, by decide⟩), w b = 1 / 3) ∧
      (∑ b ∈ Finset.univ.filter (fun b : Fin 3 => assignM b = ⟨1, by decide⟩), w b = 2 / 3)) ∧
    ((∀ s : Fin 4, Eis.normSq (envPsi4Diag (activeIdx6 s)) = 1) ∧
      (∀ w : Fin 4 → ℚ,
        (∑ b : Fin 4, w b = 1) →
        (∀ σ : Equiv.Perm (Fin 4), ∀ b : Fin 4, w (σ b) = w b) →
        ∀ j : Fin 4, w j = 1 / 4)) := by
  refine ⟨exists_fine_graining_partition, ?_, ?_, ?_, ?_, ?_⟩
  · intro K M hM counts hSumC assign hCard w hSumW hPerm
    have hMne : (M : ℚ) ≠ 0 := by
      have hpos : (0 : ℚ) < (M : ℚ) := by exact_mod_cast Nat.lt_of_lt_of_le Nat.zero_lt_one hM
      exact ne_of_gt hpos
    refine ⟨coarse_weight_of_uniform hM counts assign hCard w hSumW hPerm, ?_⟩
    have hSumQ : (∑ j : Fin K, (counts j : ℚ)) = (M : ℚ) := by exact_mod_cast hSumC
    calc ∑ j : Fin K, (counts j : ℚ) / (M : ℚ)
        = ∑ j : Fin K, (counts j : ℚ) * (M : ℚ)⁻¹ := by simp_rw [div_eq_mul_inv]
      _ = (∑ j : Fin K, (counts j : ℚ)) * (M : ℚ)⁻¹ := (Finset.sum_mul _ _ _).symm
      _ = (M : ℚ) * (M : ℚ)⁻¹ := by rw [hSumQ]
      _ = 1 := mul_inv_cancel₀ hMne
  · refine ⟨by decide, ?_⟩
    let countsD : Fin 2 → ℕ := fun j => if j.val = 0 then 3 else 1
    have hSumD : ∑ j : Fin 2, countsD j = 4 := by decide
    obtain ⟨assignD, hCardD⟩ := exists_fine_graining_partition 2 4 countsD hSumD
    refine ⟨assignD, fun w hSumW hPerm => ?_⟩
    have hCoarse := coarse_weight_of_uniform (by decide : 1 ≤ 4) countsD assignD hCardD w hSumW hPerm
    exact ⟨by simpa [countsD] using hCoarse ⟨0, by decide⟩,
           by simpa [countsD] using hCoarse ⟨1, by decide⟩⟩
  · refine ⟨by decide, ?_⟩
    let countsC : Fin 2 → ℕ := fun j => if j.val = 0 then 1 else 3
    have hSumC : ∑ j : Fin 2, countsC j = 4 := by decide
    obtain ⟨assignC, hCardC⟩ := exists_fine_graining_partition 2 4 countsC hSumC
    refine ⟨assignC, fun w hSumW hPerm => ?_⟩
    have hCoarse := coarse_weight_of_uniform (by decide : 1 ≤ 4) countsC assignC hCardC w hSumW hPerm
    exact ⟨by simpa [countsC] using hCoarse ⟨0, by decide⟩,
           by simpa [countsC] using hCoarse ⟨1, by decide⟩⟩
  · let countsM : Fin 2 → ℕ := fun j => if j.val = 0 then 1 else 2
    have hSumM : ∑ j : Fin 2, countsM j = 3 := by decide
    obtain ⟨assignM, hCardM⟩ := exists_fine_graining_partition 2 3 countsM hSumM
    refine ⟨assignM, fun w hSumW hPerm => ?_⟩
    have hCoarse := coarse_weight_of_uniform (by decide : 1 ≤ 3) countsM assignM hCardM w hSumW hPerm
    exact ⟨by simpa [countsM] using hCoarse ⟨0, by decide⟩,
           by simpa [countsM] using hCoarse ⟨1, by decide⟩⟩
  · refine ⟨by decide, fun w hSumW hPerm j => ?_⟩
    simpa using (thm_bz_envariance_unique_uniform_weight 4 (by decide)).1 w hSumW hPerm j


/-! ## Section 2: `WP-10` Exact Finite-`N` `1/N` Born Frequency Concentration over `ℚ` -/

/-- Exact `N`-trial product-state Born weight on binary outcome strings `x : Fin N → Bool`. -/
def bornWeightN (p : ℚ) (N : ℕ) (x : Fin N → Bool) : ℚ :=
  ∏ t : Fin N, if x t then p else (1 - p)

/-- Empirical hit count of `true` outcomes across `N` independent trials. -/
def hitsN {N : ℕ} (x : Fin N → Bool) : ℕ :=
  (Finset.univ.filter (fun t : Fin N => x t = true)).card

/-- Equivalence splitting `Fin (N + 1) → Bool` into the leading trial `x 0` and tail `Fin N → Bool`. -/
private def finBoolSuccEquiv (N : ℕ) : Bool × (Fin N → Bool) ≃ (Fin (N + 1) → Bool) where
  toFun := fun ⟨b, y⟩ => Fin.cons b y
  invFun := fun x => (x 0, fun i => x i.succ)
  left_inv := fun ⟨b, y⟩ => by
    ext
    · rfl
    · simp [Fin.cons]
  right_inv := fun x => by
    funext i
    refine Fin.cases ?_ ?_ i
    · rfl
    · intro j; rfl

private theorem sum_finBool_succ {N : ℕ} (f : (Fin (N + 1) → Bool) → ℚ) :
    ∑ x : Fin (N + 1) → Bool, f x =
      (∑ y : Fin N → Bool, f (Fin.cons true y)) +
      (∑ y : Fin N → Bool, f (Fin.cons false y)) := by
  rw [← Equiv.sum_comp (finBoolSuccEquiv N) f]
  rw [Fintype.sum_prod_type]
  simp [finBoolSuccEquiv]

private theorem bornWeightN_cons_true (p : ℚ) {N : ℕ} (y : Fin N → Bool) :
    bornWeightN p (N + 1) (Fin.cons true y) = p * bornWeightN p N y := by
  unfold bornWeightN
  rw [Fin.prod_univ_succ]
  simp only [Fin.cons_zero, Fin.cons_succ, ↓reduceIte]

private theorem bornWeightN_cons_false (p : ℚ) {N : ℕ} (y : Fin N → Bool) :
    bornWeightN p (N + 1) (Fin.cons false y) = (1 - p) * bornWeightN p N y := by
  unfold bornWeightN
  rw [Fin.prod_univ_succ]
  simp only [Fin.cons_zero, Fin.cons_succ, Bool.false_eq_true, ↓reduceIte]

private theorem hitsN_eq_sum {N : ℕ} (x : Fin N → Bool) :
    hitsN x = ∑ t : Fin N, if x t = true then 1 else 0 := by
  unfold hitsN
  rw [Finset.card_filter]

private theorem hitsN_cons_true {N : ℕ} (y : Fin N → Bool) :
    hitsN (Fin.cons true y) = hitsN y + 1 := by
  rw [hitsN_eq_sum, Fin.sum_univ_succ, hitsN_eq_sum]
  simp only [Fin.cons_zero, Fin.cons_succ, ↓reduceIte]
  exact Nat.add_comm 1 _

private theorem hitsN_cons_false {N : ℕ} (y : Fin N → Bool) :
    hitsN (Fin.cons false y) = hitsN y := by
  rw [hitsN_eq_sum, Fin.sum_univ_succ, hitsN_eq_sum]
  simp only [Fin.cons_zero, Fin.cons_succ, Bool.false_eq_true, ↓reduceIte, Nat.zero_add]

private theorem bornWeightN_nonneg (p : ℚ) (hp0 : 0 ≤ p) (hp1 : p ≤ 1) (N : ℕ)
    (x : Fin N → Bool) : 0 ≤ bornWeightN p N x := by
  induction N with
  | zero =>
    unfold bornWeightN
    simp
  | succ N ih =>
    unfold bornWeightN
    rw [Fin.prod_univ_succ]
    have hHead : 0 ≤ (if x 0 = true then p else 1 - p) := by
      cases x 0 <;> simp <;> linarith
    exact mul_nonneg hHead (ih (fun i => x i.succ))

private theorem sum_bornWeightN (p : ℚ) (N : ℕ) :
    ∑ x : Fin N → Bool, bornWeightN p N x = 1 := by
  induction N with
  | zero =>
    have hUniq : (Finset.univ : Finset (Fin 0 → Bool)) = {fun i => Fin.elim0 i} := by
      ext x; simp only [Finset.mem_univ, Finset.mem_singleton, true_iff]
      funext i; exact Fin.elim0 i
    rw [hUniq, Finset.sum_singleton]
    simp [bornWeightN]
  | succ N ih =>
    rw [sum_finBool_succ]
    simp_rw [bornWeightN_cons_true, bornWeightN_cons_false, ← Finset.mul_sum, ih]
    ring

private theorem sum_bornWeightN_hits (p : ℚ) (N : ℕ) :
    ∑ x : Fin N → Bool, bornWeightN p N x * (hitsN x : ℚ) = (N : ℚ) * p := by
  induction N with
  | zero =>
    have hUniq : (Finset.univ : Finset (Fin 0 → Bool)) = {fun i => Fin.elim0 i} := by
      ext x; simp only [Finset.mem_univ, Finset.mem_singleton, true_iff]
      funext i; exact Fin.elim0 i
    rw [hUniq, Finset.sum_singleton]
    simp [hitsN]
  | succ N ih =>
    rw [sum_finBool_succ]
    have hT : ∑ y : Fin N → Bool,
        bornWeightN p (N + 1) (Fin.cons true y) * (hitsN (Fin.cons true y) : ℚ) =
        p * ((N : ℚ) * p + 1) := by
      have hStep : ∀ y : Fin N → Bool,
          bornWeightN p (N + 1) (Fin.cons true y) * (hitsN (Fin.cons true y) : ℚ) =
          p * (bornWeightN p N y * (hitsN y : ℚ)) + p * bornWeightN p N y := by
        intro y
        rw [bornWeightN_cons_true, hitsN_cons_true, Nat.cast_add, Nat.cast_one]
        ring
      simp_rw [hStep, Finset.sum_add_distrib, ← Finset.mul_sum, ih, sum_bornWeightN]
      ring
    have hF : ∑ y : Fin N → Bool,
        bornWeightN p (N + 1) (Fin.cons false y) * (hitsN (Fin.cons false y) : ℚ) =
        (1 - p) * ((N : ℚ) * p) := by
      have hStep : ∀ y : Fin N → Bool,
          bornWeightN p (N + 1) (Fin.cons false y) * (hitsN (Fin.cons false y) : ℚ) =
          (1 - p) * (bornWeightN p N y * (hitsN y : ℚ)) := by
        intro y
        rw [bornWeightN_cons_false, hitsN_cons_false]
        ring
      simp_rw [hStep, ← Finset.mul_sum, ih]
    rw [hT, hF, Nat.cast_add, Nat.cast_one]
    ring

private theorem sum_bornWeightN_var (p : ℚ) (N : ℕ) :
    ∑ x : Fin N → Bool, bornWeightN p N x * ((hitsN x : ℚ) - (N : ℚ) * p) ^ 2 =
      (N : ℚ) * p * (1 - p) := by
  induction N with
  | zero =>
    have hUniq : (Finset.univ : Finset (Fin 0 → Bool)) = {fun i => Fin.elim0 i} := by
      ext x; simp only [Finset.mem_univ, Finset.mem_singleton, true_iff]
      funext i; exact Fin.elim0 i
    rw [hUniq, Finset.sum_singleton]
    simp [hitsN]
  | succ N ih =>
    rw [sum_finBool_succ, ← Finset.sum_add_distrib]
    have hCombine : ∀ y : Fin N → Bool,
        bornWeightN p (N + 1) (Fin.cons true y) *
          ((hitsN (Fin.cons true y) : ℚ) - ((N + 1 : ℕ) : ℚ) * p) ^ 2 +
        bornWeightN p (N + 1) (Fin.cons false y) *
          ((hitsN (Fin.cons false y) : ℚ) - ((N + 1 : ℕ) : ℚ) * p) ^ 2 =
        bornWeightN p N y * ((hitsN y : ℚ) - (N : ℚ) * p) ^ 2 +
        (p * (1 - p)) * bornWeightN p N y := by
      intro y
      rw [bornWeightN_cons_true, bornWeightN_cons_false, hitsN_cons_true, hitsN_cons_false,
          Nat.cast_add, Nat.cast_one, Nat.cast_add, Nat.cast_one]
      ring
    simp_rw [hCombine, Finset.sum_add_distrib, ← Finset.mul_sum, ih, sum_bornWeightN,
      Nat.cast_add, Nat.cast_one]
    ring

/-- Headline Theorem 3 (`WP-10` Exact Finite-`N` `1/N` Born Frequency Concentration):
    Over `ℚ`, for ANY rational single-trial Born weight `p ∈ [0, 1]` and ANY `N : ℕ`, the
    `N`-trial product-state Born measure `bornWeightN p N` on `Fin N → Bool` satisfies:
    1. Exact normalization `∑ x, bornWeightN p N x = 1`;
    2. Exact first moment `∑ x, bornWeightN p N x * hitsN x = N * p`;
    3. Exact second central moment (variance)
       `∑ x, bornWeightN p N x * (hitsN x - N * p)^2 = N * p * (1 - p)`;
    4. Exact finite-`N` Chebyshev `1/N` frequency concentration for every `N ≥ 1` and `ε > 0`:
       `∑_{x : ε ≤ |hitsN x / N - p|} bornWeightN p N x ≤ p * (1 - p) / (N * ε^2) ≤ 1 / (4 N ε^2)`.
    *Honest scope boundary:* this proves the exact algebraic concentration of the product-state
    squared-norm measure onto empirical frequencies within `ε` of `p`, bridged to operational
    outcome probabilities via envariance indifference (`thm_bz_envariance_unique_uniform_weight`
    and `thm_bz_fine_grained_rational_born_rule`) across equal-norm fine-grained branches;
    single-shot collapse is not derived here. -/
theorem thm_bz_finite_n_frequency_concentration (p : ℚ) (hp0 : 0 ≤ p) (hp1 : p ≤ 1) (N : ℕ) :
    (∑ x : Fin N → Bool, bornWeightN p N x = 1) ∧
    (∑ x : Fin N → Bool, bornWeightN p N x * (hitsN x : ℚ) = (N : ℚ) * p) ∧
    (∑ x : Fin N → Bool, bornWeightN p N x * ((hitsN x : ℚ) - (N : ℚ) * p) ^ 2 =
      (N : ℚ) * p * (1 - p)) ∧
    (p * (1 - p) ≤ 1 / 4) ∧
    (∀ (_hN : 1 ≤ N) (ε : ℚ), 0 < ε →
      (∑ x ∈ Finset.univ.filter (fun x : Fin N → Bool => ε ≤ |(hitsN x : ℚ) / (N : ℚ) - p|),
          bornWeightN p N x ≤ p * (1 - p) / ((N : ℚ) * ε ^ 2)) ∧
      (∑ x ∈ Finset.univ.filter (fun x : Fin N → Bool => ε ≤ |(hitsN x : ℚ) / (N : ℚ) - p|),
          bornWeightN p N x ≤ 1 / (4 * (N : ℚ) * ε ^ 2))) := by
  have hpQuarter : p * (1 - p) ≤ 1 / 4 := by
    have hsq : (0 : ℚ) ≤ (p - 1 / 2) ^ 2 := sq_nonneg (p - 1 / 2)
    nlinarith
  refine ⟨sum_bornWeightN p N, sum_bornWeightN_hits p N, sum_bornWeightN_var p N, hpQuarter, ?_⟩
  intro hN ε hε
  have hNpos : (0 : ℚ) < (N : ℚ) := by exact_mod_cast Nat.lt_of_lt_of_le Nat.zero_lt_one hN
  have hNne : (N : ℚ) ≠ 0 := ne_of_gt hNpos
  have hDenPos : (0 : ℚ) < (N : ℚ) ^ 2 * ε ^ 2 := by positivity
  set S := Finset.univ.filter (fun x : Fin N → Bool => ε ≤ |(hitsN x : ℚ) / (N : ℚ) - p|)
  have hTermLe : ∀ x ∈ S,
      bornWeightN p N x * ((N : ℚ) ^ 2 * ε ^ 2) ≤
      bornWeightN p N x * ((hitsN x : ℚ) - (N : ℚ) * p) ^ 2 := by
    intro x hx
    have hAbs : ε ≤ |(hitsN x : ℚ) / (N : ℚ) - p| := (Finset.mem_filter.mp hx).2
    have hSq1 : ε ^ 2 ≤ ((hitsN x : ℚ) / (N : ℚ) - p) ^ 2 := by
      have h1 : ε ^ 2 ≤ (|(hitsN x : ℚ) / (N : ℚ) - p|) ^ 2 := by
        nlinarith [abs_nonneg ((hitsN x : ℚ) / (N : ℚ) - p)]
      rwa [sq_abs] at h1
    have hSq2 : (N : ℚ) ^ 2 * ε ^ 2 ≤ ((hitsN x : ℚ) - (N : ℚ) * p) ^ 2 := by
      have hId : ((hitsN x : ℚ) - (N : ℚ) * p) ^ 2 =
          (N : ℚ) ^ 2 * ((hitsN x : ℚ) / (N : ℚ) - p) ^ 2 := by
        field_simp [hNne]
      rw [hId]
      exact mul_le_mul_of_nonneg_left hSq1 (sq_nonneg (N : ℚ))
    exact mul_le_mul_of_nonneg_left hSq2 (bornWeightN_nonneg p hp0 hp1 N x)
  have hSumLe :
      (∑ x ∈ S, bornWeightN p N x) * ((N : ℚ) ^ 2 * ε ^ 2) ≤ (N : ℚ) * p * (1 - p) := by
    calc (∑ x ∈ S, bornWeightN p N x) * ((N : ℚ) ^ 2 * ε ^ 2)
        = ∑ x ∈ S, bornWeightN p N x * ((N : ℚ) ^ 2 * ε ^ 2) := Finset.sum_mul _ _ _
      _ ≤ ∑ x ∈ S, bornWeightN p N x * ((hitsN x : ℚ) - (N : ℚ) * p) ^ 2 :=
          Finset.sum_le_sum hTermLe
      _ ≤ ∑ x : Fin N → Bool, bornWeightN p N x * ((hitsN x : ℚ) - (N : ℚ) * p) ^ 2 :=
          Finset.sum_le_univ_sum_of_nonneg (fun x =>
            mul_nonneg (bornWeightN_nonneg p hp0 hp1 N x) (sq_nonneg _))
      _ = (N : ℚ) * p * (1 - p) := sum_bornWeightN_var p N
  have hCheb : ∑ x ∈ S, bornWeightN p N x ≤ p * (1 - p) / ((N : ℚ) * ε ^ 2) := by
    have hNepsPos : (0 : ℚ) < (N : ℚ) * ε ^ 2 := by positivity
    rw [le_div_iff₀ hNepsPos]
    have hMul : ((∑ x ∈ S, bornWeightN p N x) * ((N : ℚ) * ε ^ 2)) * (N : ℚ) ≤
        (p * (1 - p)) * (N : ℚ) := by
      have hL : ((∑ x ∈ S, bornWeightN p N x) * ((N : ℚ) * ε ^ 2)) * (N : ℚ) =
          (∑ x ∈ S, bornWeightN p N x) * ((N : ℚ) ^ 2 * ε ^ 2) := by ring
      have hR : (p * (1 - p)) * (N : ℚ) = (N : ℚ) * p * (1 - p) := by ring
      rw [hL, hR]
      exact hSumLe
    exact le_of_mul_le_mul_right hMul hNpos
  refine ⟨hCheb, ?_⟩
  have hUniv : p * (1 - p) / ((N : ℚ) * ε ^ 2) ≤ 1 / (4 * (N : ℚ) * ε ^ 2) := by
    have hNepsPos : (0 : ℚ) < (N : ℚ) * ε ^ 2 := by positivity
    have hEq : (1 / 4 : ℚ) / ((N : ℚ) * ε ^ 2) = 1 / (4 * (N : ℚ) * ε ^ 2) := by
      field_simp [ne_of_gt hNepsPos]
    rw [← hEq]
    exact div_le_div_of_nonneg_right hpQuarter (le_of_lt hNepsPos)
  exact le_trans hCheb hUniv


/-! ## Section 3: Bare-`U` Quantum Zeno Survival Freezing Bound -/

private theorem bernoulli_sub_rat (δ : ℚ) (_h0 : 0 ≤ δ) (h1 : δ ≤ 1) (N : ℕ) :
    1 - (N : ℚ) * δ ≤ (1 - δ) ^ N ∧ 0 ≤ (1 - δ) ^ N := by
  induction N with
  | zero => simp
  | succ N ih =>
    have h1m : 0 ≤ 1 - δ := by linarith
    refine ⟨?_, ?_⟩
    · rw [pow_succ, Nat.cast_add, Nat.cast_one]
      have hStep : (1 - (N : ℚ) * δ) * (1 - δ) ≤ (1 - δ) ^ N * (1 - δ) :=
        mul_le_mul_of_nonneg_right ih.1 h1m
      have hQuad : 0 ≤ (N : ℚ) * δ ^ 2 := by positivity
      nlinarith
    · rw [pow_succ]
      exact mul_nonneg ih.2 h1m

/-- Headline Theorem 4 (Quantum Zeno Survival Freezing & `N`-Fold Suppression Ratio):
    Over `ℚ`:
    1. Exact Bernoulli inequality `1 - N δ ≤ (1 - δ)^N` for `0 ≤ δ ≤ 1` and all `N : ℕ`.
    2. Exact Quantum Zeno Survival Freezing: for any short-time quadratic leakage bound
       `p_step ≥ 1 - c T^2 / N^2` (`c ≥ 0, T ≥ 0, N ≥ 1, c T^2 ≤ N^2`), `N` projective checks
       guarantee total survival probability `p_step^N ≥ 1 - c T^2 / N`, which strictly exceeds
       `1 - ε` whenever `N > c T^2 / ε`.
    3. Exact `N`-fold Zeno suppression ratio contrasting Zeno linear leakage `1 - (1 - δ)^N ≤ N δ`
       against coherent quadratic leakage `N^2 δ`: `N * (1 - (1 - δ)^N) ≤ N^2 * δ`.
    4. Concrete bare-`U` half-coin Zeno boost: checking between the two `D` layers of `C = D^2`
       lifts single-beat survival strictly from `1/4` (`C`) to `(3/4)^2 = 9/16` (`Π D Π D`). -/
theorem thm_bz_quantum_zeno_freezing_bound :
    (∀ δ : ℚ, 0 ≤ δ → δ ≤ 1 → ∀ N : ℕ,
      1 - (N : ℚ) * δ ≤ (1 - δ) ^ N ∧ 0 ≤ (1 - δ) ^ N) ∧
    (∀ c T : ℚ, 0 ≤ c → 0 ≤ T → ∀ N : ℕ, 1 ≤ N → c * T ^ 2 ≤ (N : ℚ) ^ 2 →
      ∀ pStep : ℚ, 1 - c * T ^ 2 / (N : ℚ) ^ 2 ≤ pStep →
        (1 - c * T ^ 2 / (N : ℚ) ≤ pStep ^ N) ∧
        (∀ ε : ℚ, 0 < ε → c * T ^ 2 < (N : ℚ) * ε → 1 - ε < pStep ^ N)) ∧
    (∀ δ : ℚ, 0 ≤ δ → δ ≤ 1 → ∀ N : ℕ, 1 ≤ N →
      (N : ℚ) * (1 - (1 - δ) ^ N) ≤ (N : ℚ) ^ 2 * δ) ∧
    (((3 : ℚ) / 4) ^ 2 = 9 / 16 ∧ (1 : ℚ) / 4 < (9 : ℚ) / 16) := by
  refine ⟨bernoulli_sub_rat, ?_, ?_, by norm_num⟩
  · intro c T hc hT N hN hLe pStep hpStep
    have hNpos : (0 : ℚ) < (N : ℚ) := by exact_mod_cast Nat.lt_of_lt_of_le Nat.zero_lt_one hN
    have hNne : (N : ℚ) ≠ 0 := ne_of_gt hNpos
    have hNsqPos : (0 : ℚ) < (N : ℚ) ^ 2 := by positivity
    set δ : ℚ := c * T ^ 2 / (N : ℚ) ^ 2
    have hδ0 : 0 ≤ δ := by positivity
    have hδ1 : δ ≤ 1 := by
      dsimp [δ]
      rwa [div_le_one hNsqPos]
    have hBern := (bernoulli_sub_rat δ hδ0 hδ1 N).1
    have h1mNonneg : 0 ≤ 1 - δ := by linarith
    have hPowMono : (1 - δ) ^ N ≤ pStep ^ N := pow_le_pow_left₀ h1mNonneg hpStep N
    have hNδ : (N : ℚ) * δ = c * T ^ 2 / (N : ℚ) := by
      dsimp [δ]
      field_simp [hNne]
    have hSurv : 1 - c * T ^ 2 / (N : ℚ) ≤ pStep ^ N := by
      rw [← hNδ]
      exact le_trans hBern hPowMono
    refine ⟨hSurv, ?_⟩
    intro ε hε hThresh
    have hDivLt : c * T ^ 2 / (N : ℚ) < ε := by
      rw [div_lt_iff₀ hNpos]
      linarith
    linarith
  · intro δ h0 h1 N hN
    have hNnonneg : (0 : ℚ) ≤ (N : ℚ) := Nat.cast_nonneg N
    have hLeak : 1 - (1 - δ) ^ N ≤ (N : ℚ) * δ := by
      have hB := (bernoulli_sub_rat δ h0 h1 N).1
      linarith
    calc (N : ℚ) * (1 - (1 - δ) ^ N)
        ≤ (N : ℚ) * ((N : ℚ) * δ) := mul_le_mul_of_nonneg_left hLeak hNnonneg
      _ = (N : ℚ) ^ 2 * δ := by ring


/-! ## Section 4: `B-08` Classical Bell-CHSH Cap, Hall Shared-Past Bounds & Tsirelson Separation -/

/-- Predicate certifying a deterministic binary outcome in `{-1, +1}`. -/
def isPmOne (v : ℚ) : Prop := v = 1 ∨ v = -1

/-- Standard Bell-CHSH combination `a₀ b₀ + a₀ b₁ + a₁ b₀ - a₁ b₁`. -/
def chshExpr (a0 a1 b0 b1 : ℚ) : ℚ :=
  a0 * b0 + a0 * b1 + a1 * b0 - a1 * b1

/-- Total variation distance `(1/2) ∑ |p(l) - q(l)|` between two rational distributions on `Fin L`. -/
def tvDist {L : ℕ} (p q : Fin L → ℚ) : ℚ :=
  (1 / 2 : ℚ) * ∑ l : Fin L, |p l - q l|

/-- Setting-dependent CHSH expectation `E_{00} + E_{01} + E_{10} - E_{11}` over `Fin L`. -/
def chshWeighted {L : ℕ} (μ00 μ01 μ10 μ11 A0 A1 B0 B1 : Fin L → ℚ) : ℚ :=
  (∑ l : Fin L, μ00 l * (A0 l * B0 l)) +
  (∑ l : Fin L, μ01 l * (A0 l * B1 l)) +
  (∑ l : Fin L, μ10 l * (A1 l * B0 l)) -
  (∑ l : Fin L, μ11 l * (A1 l * B1 l))

private theorem abs_chshExpr_eq_two (a0 a1 b0 b1 : ℚ)
    (ha0 : isPmOne a0) (ha1 : isPmOne a1) (hb0 : isPmOne b0) (hb1 : isPmOne b1) :
    |chshExpr a0 a1 b0 b1| = 2 := by
  rcases ha0 with rfl | rfl <;> rcases ha1 with rfl | rfl <;>
    rcases hb0 with rfl | rfl <;> rcases hb1 with rfl | rfl <;>
    norm_num [chshExpr]

private theorem abs_isPmOne_mul {a b : ℚ} (ha : isPmOne a) (hb : isPmOne b) :
    |a * b| = 1 := by
  rcases ha with rfl | rfl <;> rcases hb with rfl | rfl <;> norm_num

private theorem abs_sum_pmOne_le_one {L : ℕ} (μ A B : Fin L → ℚ)
    (hNonneg : ∀ l, 0 ≤ μ l) (hSum : ∑ l, μ l = 1)
    (hA : ∀ l, isPmOne (A l)) (hB : ∀ l, isPmOne (B l)) :
    |∑ l : Fin L, μ l * (A l * B l)| ≤ 1 := by
  calc |∑ l : Fin L, μ l * (A l * B l)|
      ≤ ∑ l : Fin L, |μ l * (A l * B l)| := Finset.abs_sum_le_sum_abs _ _
    _ = ∑ l : Fin L, μ l := by
        refine Finset.sum_congr rfl (fun l _ => ?_)
        rw [abs_mul, abs_of_nonneg (hNonneg l), abs_isPmOne_mul (hA l) (hB l), mul_one]
    _ = 1 := hSum

private theorem abs_chshWeighted_le_four {L : ℕ} (μ00 μ01 μ10 μ11 A0 A1 B0 B1 : Fin L → ℚ)
    (h00n : ∀ l, 0 ≤ μ00 l) (h00s : ∑ l, μ00 l = 1)
    (h01n : ∀ l, 0 ≤ μ01 l) (h01s : ∑ l, μ01 l = 1)
    (h10n : ∀ l, 0 ≤ μ10 l) (h10s : ∑ l, μ10 l = 1)
    (h11n : ∀ l, 0 ≤ μ11 l) (h11s : ∑ l, μ11 l = 1)
    (hA0 : ∀ l, isPmOne (A0 l)) (hA1 : ∀ l, isPmOne (A1 l))
    (hB0 : ∀ l, isPmOne (B0 l)) (hB1 : ∀ l, isPmOne (B1 l)) :
    |chshWeighted μ00 μ01 μ10 μ11 A0 A1 B0 B1| ≤ 4 := by
  unfold chshWeighted
  have h1 := abs_sum_pmOne_le_one μ00 A0 B0 h00n h00s hA0 hB0
  have h2 := abs_sum_pmOne_le_one μ01 A0 B1 h01n h01s hA0 hB1
  have h3 := abs_sum_pmOne_le_one μ10 A1 B0 h10n h10s hA1 hB0
  have h4 := abs_sum_pmOne_le_one μ11 A1 B1 h11n h11s hA1 hB1
  have hTri1 := abs_sub
    ((∑ l, μ00 l * (A0 l * B0 l)) + (∑ l, μ01 l * (A0 l * B1 l)) + (∑ l, μ10 l * (A1 l * B0 l)))
    (∑ l, μ11 l * (A1 l * B1 l))
  have hTri2 := abs_add_le
    ((∑ l, μ00 l * (A0 l * B0 l)) + (∑ l, μ01 l * (A0 l * B1 l)))
    (∑ l, μ10 l * (A1 l * B0 l))
  have hTri3 := abs_add_le
    (∑ l, μ00 l * (A0 l * B0 l))
    (∑ l, μ01 l * (A0 l * B1 l))
  linarith

private theorem abs_chsh_lhv_le_two {L : ℕ} (μ A0 A1 B0 B1 : Fin L → ℚ)
    (hNonneg : ∀ l, 0 ≤ μ l) (hSum : ∑ l, μ l = 1)
    (hA0 : ∀ l, isPmOne (A0 l)) (hA1 : ∀ l, isPmOne (A1 l))
    (hB0 : ∀ l, isPmOne (B0 l)) (hB1 : ∀ l, isPmOne (B1 l)) :
    |∑ l : Fin L, μ l * chshExpr (A0 l) (A1 l) (B0 l) (B1 l)| ≤ 2 := by
  calc |∑ l : Fin L, μ l * chshExpr (A0 l) (A1 l) (B0 l) (B1 l)|
      ≤ ∑ l : Fin L, |μ l * chshExpr (A0 l) (A1 l) (B0 l) (B1 l)| :=
        Finset.abs_sum_le_sum_abs _ _
    _ = ∑ l : Fin L, μ l * 2 := by
        refine Finset.sum_congr rfl (fun l _ => ?_)
        rw [abs_mul, abs_of_nonneg (hNonneg l), abs_chshExpr_eq_two _ _ _ _ (hA0 l) (hA1 l) (hB0 l) (hB1 l)]
    _ = (∑ l : Fin L, μ l) * 2 := (Finset.sum_mul _ _ _).symm
    _ = 2 := by rw [hSum]; ring

private theorem subset_diff_le_tvDist {L : ℕ} (p q : Fin L → ℚ)
    (hp : ∑ l : Fin L, p l = 1) (hq : ∑ l : Fin L, q l = 1) (E : Finset (Fin L)) :
    ∑ l ∈ E, (p l - q l) ≤ tvDist p q := by
  have hZero : ∑ l : Fin L, (p l - q l) = 0 := by
    rw [Finset.sum_sub_distrib, hp, hq, sub_self]
  have hSplit : (∑ l ∈ E, (p l - q l)) + (∑ l ∈ Eᶜ, (p l - q l)) = 0 := by
    rw [← Finset.sum_union disjoint_compl_right, Finset.union_compl]
    exact hZero
  have hAbs1 : ∑ l ∈ E, (p l - q l) ≤ ∑ l ∈ E, |p l - q l| :=
    Finset.sum_le_sum (fun l _ => le_abs_self (p l - q l))
  have hAbs2 : -(∑ l ∈ Eᶜ, (p l - q l)) ≤ ∑ l ∈ Eᶜ, |p l - q l| := by
    rw [← Finset.sum_neg_distrib]
    exact Finset.sum_le_sum (fun l _ => neg_le_abs (p l - q l))
  have hSumAbs : (∑ l ∈ E, |p l - q l|) + (∑ l ∈ Eᶜ, |p l - q l|) = ∑ l : Fin L, |p l - q l| := by
    rw [← Finset.sum_union disjoint_compl_right, Finset.union_compl]
  unfold tvDist
  linarith

/-- Headline Theorem 5 (`B-08` Classical Bell-CHSH Cap, Hall Shared-Past Bounds & Tsirelson Gap):
    1. Exact deterministic CHSH identity `|a₀ b₀ + a₀ b₁ + a₁ b₀ - a₁ b₁| = 2` for `±1` responses.
    2. Exact convex-mixture classical LHV bound `|S_LHV| ≤ 2` under measurement independence.
    3. Exact shared-past mixture bound: if `μ_{xy} = (1 - η) μ_ind + η μ_{xy}^{shared}` with
       shared-past fraction `η ∈ [0, 1]`, then `|S| ≤ min(4, 2 + 2 η)`.
    4. Exact one-sided Hall (2010) measurement-dependence bound: if `μ₀₀ = μ₀₁`, `μ₁₀ = μ₁₁`
       with `tvDist μ₁₀ μ₀₀ ≤ M`, then `|S| ≤ min(4, 2 + 2 M)`.
    5. Exact general two-sided TV-distance bound: if `tvDist μ_{xy} μ₀₀ ≤ D` for all settings,
       then `|S| ≤ min(4, 2 + 6 D)`.
    6. Exact rational Tsirelson separation: `2^2 = 4 < 8 = (2√2)^2`, and whenever the hyperbolic
       shared-past fraction decays below `41/100 < √2 - 1`, `(2 + 2 η)^2 < 8` (strictly below
       the quantum Tsirelson ceiling). -/
theorem thm_bz_chsh_classical_cap_and_shared_past_bound :
    (∀ a0 a1 b0 b1 : ℚ,
      isPmOne a0 → isPmOne a1 → isPmOne b0 → isPmOne b1 →
      |chshExpr a0 a1 b0 b1| = 2) ∧
    (∀ (L : ℕ) (μ A0 A1 B0 B1 : Fin L → ℚ),
      (∀ l, 0 ≤ μ l) → (∑ l, μ l = 1) →
      (∀ l, isPmOne (A0 l)) → (∀ l, isPmOne (A1 l)) →
      (∀ l, isPmOne (B0 l)) → (∀ l, isPmOne (B1 l)) →
      |∑ l : Fin L, μ l * chshExpr (A0 l) (A1 l) (B0 l) (B1 l)| ≤ 2) ∧
    (∀ (L : ℕ) (η : ℚ) (_hη0 : 0 ≤ η) (_hη1 : η ≤ 1)
      (μInd μ00s μ01s μ10s μ11s A0 A1 B0 B1 : Fin L → ℚ),
      (∀ l, 0 ≤ μInd l) → (∑ l, μInd l = 1) →
      (∀ l, 0 ≤ μ00s l) → (∑ l, μ00s l = 1) →
      (∀ l, 0 ≤ μ01s l) → (∑ l, μ01s l = 1) →
      (∀ l, 0 ≤ μ10s l) → (∑ l, μ10s l = 1) →
      (∀ l, 0 ≤ μ11s l) → (∑ l, μ11s l = 1) →
      (∀ l, isPmOne (A0 l)) → (∀ l, isPmOne (A1 l)) →
      (∀ l, isPmOne (B0 l)) → (∀ l, isPmOne (B1 l)) →
      |chshWeighted
        (fun l => (1 - η) * μInd l + η * μ00s l)
        (fun l => (1 - η) * μInd l + η * μ01s l)
        (fun l => (1 - η) * μInd l + η * μ10s l)
        (fun l => (1 - η) * μInd l + η * μ11s l)
        A0 A1 B0 B1| ≤ min 4 (2 + 2 * η)) ∧
    (∀ (L : ℕ) (M : ℚ) (μ0 μ1 A0 A1 B0 B1 : Fin L → ℚ),
      (∀ l, 0 ≤ μ0 l) → (∑ l, μ0 l = 1) →
      (∀ l, 0 ≤ μ1 l) → (∑ l, μ1 l = 1) →
      tvDist μ1 μ0 ≤ M →
      (∀ l, isPmOne (A0 l)) → (∀ l, isPmOne (A1 l)) →
      (∀ l, isPmOne (B0 l)) → (∀ l, isPmOne (B1 l)) →
      |chshWeighted μ0 μ0 μ1 μ1 A0 A1 B0 B1| ≤ min 4 (2 + 2 * M)) ∧
    (∀ (L : ℕ) (D : ℚ) (μ00 μ01 μ10 μ11 A0 A1 B0 B1 : Fin L → ℚ),
      (∀ l, 0 ≤ μ00 l) → (∑ l, μ00 l = 1) →
      (∀ l, 0 ≤ μ01 l) → (∑ l, μ01 l = 1) →
      (∀ l, 0 ≤ μ10 l) → (∑ l, μ10 l = 1) →
      (∀ l, 0 ≤ μ11 l) → (∑ l, μ11 l = 1) →
      tvDist μ01 μ00 ≤ D → tvDist μ10 μ00 ≤ D → tvDist μ11 μ00 ≤ D →
      (∀ l, isPmOne (A0 l)) → (∀ l, isPmOne (A1 l)) →
      (∀ l, isPmOne (B0 l)) → (∀ l, isPmOne (B1 l)) →
      |chshWeighted μ00 μ01 μ10 μ11 A0 A1 B0 B1| ≤ min 4 (2 + 6 * D)) ∧
    ((2 : ℚ) ^ 2 = 4 ∧ (4 : ℚ) < 8 ∧
      ∀ η : ℚ, 0 ≤ η → η ≤ 41 / 100 → (2 + 2 * η) ^ 2 < 8) := by
  refine ⟨abs_chshExpr_eq_two, ?_, ?_, ?_, ?_, ?_⟩
  · intro L μ A0 A1 B0 B1 hn hs hA0 hA1 hB0 hB1
    exact abs_chsh_lhv_le_two μ A0 A1 B0 B1 hn hs hA0 hA1 hB0 hB1
  · intro L η hη0 hη1 μInd μ00s μ01s μ10s μ11s A0 A1 B0 B1
      hIn hIs h00n h00s h01n h01s h10n h10s h11n h11s hA0 hA1 hB0 hB1
    have hSplit :
        chshWeighted
          (fun l => (1 - η) * μInd l + η * μ00s l)
          (fun l => (1 - η) * μInd l + η * μ01s l)
          (fun l => (1 - η) * μInd l + η * μ10s l)
          (fun l => (1 - η) * μInd l + η * μ11s l)
          A0 A1 B0 B1 =
        (1 - η) * (∑ l : Fin L, μInd l * chshExpr (A0 l) (A1 l) (B0 l) (B1 l)) +
        η * chshWeighted μ00s μ01s μ10s μ11s A0 A1 B0 B1 := by
      unfold chshWeighted chshExpr
      have hLin : ∀ (μs X : Fin L → ℚ),
          ∑ l : Fin L, ((1 - η) * μInd l + η * μs l) * X l =
          (1 - η) * (∑ l : Fin L, μInd l * X l) + η * (∑ l : Fin L, μs l * X l) := by
        intro μs X
        have hPt : ∀ l : Fin L,
            ((1 - η) * μInd l + η * μs l) * X l =
            (1 - η) * (μInd l * X l) + η * (μs l * X l) := fun l => by ring
        simp_rw [hPt, Finset.sum_add_distrib, ← Finset.mul_sum]
      rw [hLin μ00s, hLin μ01s, hLin μ10s, hLin μ11s]
      have hIndEq :
          (∑ l : Fin L, μInd l * (A0 l * B0 l)) +
          (∑ l : Fin L, μInd l * (A0 l * B1 l)) +
          (∑ l : Fin L, μInd l * (A1 l * B0 l)) -
          (∑ l : Fin L, μInd l * (A1 l * B1 l)) =
          ∑ l : Fin L, μInd l * (A0 l * B0 l + A0 l * B1 l + A1 l * B0 l - A1 l * B1 l) := by
        simp_rw [← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
        refine Finset.sum_congr rfl (fun l _ => by ring)
      rw [← hIndEq]
      ring
    rw [hSplit]
    have hLhv := abs_chsh_lhv_le_two μInd A0 A1 B0 B1 hIn hIs hA0 hA1 hB0 hB1
    have hSh := abs_chshWeighted_le_four μ00s μ01s μ10s μ11s A0 A1 B0 B1
      h00n h00s h01n h01s h10n h10s h11n h11s hA0 hA1 hB0 hB1
    have h1m : 0 ≤ 1 - η := by linarith
    have hBound :
        |(1 - η) * (∑ l : Fin L, μInd l * chshExpr (A0 l) (A1 l) (B0 l) (B1 l)) +
          η * chshWeighted μ00s μ01s μ10s μ11s A0 A1 B0 B1| ≤ 2 + 2 * η := by
      calc |(1 - η) * (∑ l : Fin L, μInd l * chshExpr (A0 l) (A1 l) (B0 l) (B1 l)) +
              η * chshWeighted μ00s μ01s μ10s μ11s A0 A1 B0 B1|
          ≤ |(1 - η) * (∑ l : Fin L, μInd l * chshExpr (A0 l) (A1 l) (B0 l) (B1 l))| +
            |η * chshWeighted μ00s μ01s μ10s μ11s A0 A1 B0 B1| := abs_add_le _ _
        _ = (1 - η) * |∑ l : Fin L, μInd l * chshExpr (A0 l) (A1 l) (B0 l) (B1 l)| +
            η * |chshWeighted μ00s μ01s μ10s μ11s A0 A1 B0 B1| := by
            rw [abs_mul, abs_mul, abs_of_nonneg h1m, abs_of_nonneg hη0]
        _ ≤ (1 - η) * 2 + η * 4 := by
            linarith [mul_le_mul_of_nonneg_left hLhv h1m, mul_le_mul_of_nonneg_left hSh hη0]
        _ = 2 + 2 * η := by ring
    exact le_min (by linarith) hBound
  · intro L M μ0 μ1 A0 A1 B0 B1 h0n h0s h1n h1s hTV hA0 hA1 hB0 hB1
    have hCap4 := abs_chshWeighted_le_four μ0 μ0 μ1 μ1 A0 A1 B0 B1
      h0n h0s h0n h0s h1n h1s h1n h1s hA0 hA1 hB0 hB1
    set E : Finset (Fin L) := Finset.univ.filter (fun l : Fin L => B0 l ≠ B1 l)
    have hComb :
        chshWeighted μ0 μ0 μ1 μ1 A0 A1 B0 B1 =
        ∑ l : Fin L, (μ0 l * A0 l * (B0 l + B1 l) + μ1 l * A1 l * (B0 l - B1 l)) := by
      unfold chshWeighted
      simp_rw [← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
      refine Finset.sum_congr rfl (fun l _ => by ring)
    have hPt : ∀ l : Fin L,
        |μ0 l * A0 l * (B0 l + B1 l) + μ1 l * A1 l * (B0 l - B1 l)| =
        2 * (if l ∈ E then μ1 l else μ0 l) := by
      intro l
      have h0 := h0n l
      have h1 := h1n l
      have hne1 : (1 : ℚ) ≠ -1 := by norm_num
      have hne2 : (-1 : ℚ) ≠ 1 := by norm_num
      rcases hA0 l with ha0 | ha0 <;> rcases hA1 l with ha1 | ha1 <;>
        rcases hB0 l with hb0 | hb0 <;> rcases hB1 l with hb1 | hb1 <;>
        simp [E, ha0, ha1, hb0, hb1, hne1, hne2] <;>
        (try rw [abs_of_nonneg (by linarith)]) <;>
        (try rw [abs_of_nonpos (by linarith)]) <;>
        ring
    have hIte : ∀ l : Fin L,
        (if l ∈ E then μ1 l else μ0 l) = μ0 l + (if l ∈ E then μ1 l - μ0 l else 0) := by
      intro l
      by_cases hl : l ∈ E <;> simp [hl]
    have hBound2M : |chshWeighted μ0 μ0 μ1 μ1 A0 A1 B0 B1| ≤ 2 + 2 * M := by
      calc |chshWeighted μ0 μ0 μ1 μ1 A0 A1 B0 B1|
          = |∑ l : Fin L, (μ0 l * A0 l * (B0 l + B1 l) + μ1 l * A1 l * (B0 l - B1 l))| := by
            rw [hComb]
        _ ≤ ∑ l : Fin L, |μ0 l * A0 l * (B0 l + B1 l) + μ1 l * A1 l * (B0 l - B1 l)| :=
            Finset.abs_sum_le_sum_abs _ _
        _ = ∑ l : Fin L, 2 * (if l ∈ E then μ1 l else μ0 l) := Finset.sum_congr rfl (fun l _ => hPt l)
        _ = 2 * ∑ l : Fin L, (μ0 l + (if l ∈ E then μ1 l - μ0 l else 0)) := by
            rw [← Finset.mul_sum]; congr 1; exact Finset.sum_congr rfl (fun l _ => hIte l)
        _ = 2 * ((∑ l : Fin L, μ0 l) + ∑ l ∈ E, (μ1 l - μ0 l)) := by
            rw [Finset.sum_add_distrib, Finset.sum_ite_mem, Finset.univ_inter]
        _ = 2 + 2 * (∑ l ∈ E, (μ1 l - μ0 l)) := by rw [h0s]; ring
        _ ≤ 2 + 2 * tvDist μ1 μ0 := by
            linarith [subset_diff_le_tvDist μ1 μ0 h1s h0s E]
        _ ≤ 2 + 2 * M := by linarith
    exact le_min hCap4 hBound2M
  · intro L D μ00 μ01 μ10 μ11 A0 A1 B0 B1
      h00n h00s h01n h01s h10n h10s h11n h11s hD01 hD10 hD11 hA0 hA1 hB0 hB1
    have hCap4 := abs_chshWeighted_le_four μ00 μ01 μ10 μ11 A0 A1 B0 B1
      h00n h00s h01n h01s h10n h10s h11n h11s hA0 hA1 hB0 hB1
    have hDecomp :
        chshWeighted μ00 μ01 μ10 μ11 A0 A1 B0 B1 =
        (∑ l : Fin L, μ00 l * chshExpr (A0 l) (A1 l) (B0 l) (B1 l)) +
        (∑ l : Fin L, (μ01 l - μ00 l) * (A0 l * B1 l)) +
        (∑ l : Fin L, (μ10 l - μ00 l) * (A1 l * B0 l)) -
        (∑ l : Fin L, (μ11 l - μ00 l) * (A1 l * B1 l)) := by
      unfold chshWeighted chshExpr
      simp_rw [← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
      refine Finset.sum_congr rfl (fun l _ => by ring)
    have hDiffLe : ∀ (p q X Y : Fin L → ℚ),
        (∀ l, isPmOne (X l)) → (∀ l, isPmOne (Y l)) →
        |∑ l : Fin L, (p l - q l) * (X l * Y l)| ≤ 2 * tvDist p q := by
      intro p q X Y hX hY
      calc |∑ l : Fin L, (p l - q l) * (X l * Y l)|
          ≤ ∑ l : Fin L, |(p l - q l) * (X l * Y l)| := Finset.abs_sum_le_sum_abs _ _
        _ = ∑ l : Fin L, |p l - q l| := by
            refine Finset.sum_congr rfl (fun l _ => ?_)
            rw [abs_mul, abs_isPmOne_mul (hX l) (hY l), mul_one]
        _ = 2 * tvDist p q := by unfold tvDist; ring
    have hBound0 := abs_chsh_lhv_le_two μ00 A0 A1 B0 B1 h00n h00s hA0 hA1 hB0 hB1
    have hBound1 := hDiffLe μ01 μ00 A0 B1 hA0 hB1
    have hBound2 := hDiffLe μ10 μ00 A1 B0 hA1 hB0
    have hBound3 := hDiffLe μ11 μ00 A1 B1 hA1 hB1
    have hBound6D : |chshWeighted μ00 μ01 μ10 μ11 A0 A1 B0 B1| ≤ 2 + 6 * D := by
      rw [hDecomp]
      have t1 := abs_sub
        ((∑ l, μ00 l * chshExpr (A0 l) (A1 l) (B0 l) (B1 l)) +
          (∑ l, (μ01 l - μ00 l) * (A0 l * B1 l)) +
          (∑ l, (μ10 l - μ00 l) * (A1 l * B0 l)))
        (∑ l, (μ11 l - μ00 l) * (A1 l * B1 l))
      have t2 := abs_add_le
        ((∑ l, μ00 l * chshExpr (A0 l) (A1 l) (B0 l) (B1 l)) +
          (∑ l, (μ01 l - μ00 l) * (A0 l * B1 l)))
        (∑ l, (μ10 l - μ00 l) * (A1 l * B0 l))
      have t3 := abs_add_le
        (∑ l, μ00 l * chshExpr (A0 l) (A1 l) (B0 l) (B1 l))
        (∑ l, (μ01 l - μ00 l) * (A0 l * B1 l))
      linarith
    exact le_min hCap4 hBound6D
  · refine ⟨by norm_num, by norm_num, ?_⟩
    intro η hη0 hη1
    nlinarith


/-! ## Section 5: Counting-Signature Discriminator (`δ_TV` Monotonicity & Phase Blindness) -/

/-- Pure substrate number-counting TV divergence from equal-amplitude Born `(1/2, 1/2)`
    for two branches of excitation numbers `n₀` and `n₀ + Δ`. -/
def countingTvEqual (n0 Δ : ℕ) : ℚ :=
  (1 / 2 : ℚ) *
    (|(n0 : ℚ) / ((2 * n0 + Δ : ℕ) : ℚ) - 1 / 2| +
     |((n0 + Δ : ℕ) : ℚ) / ((2 * n0 + Δ : ℕ) : ℚ) - 1 / 2|)

/-- Number-weighted Born TV divergence for Born weights `(p, 1 - p)` and branch excitation
    numbers `(n₀, n₀ + Δ)`. -/
def countingTvWeighted (p : ℚ) (n0 Δ : ℕ) : ℚ :=
  let Z : ℚ := p * (n0 : ℚ) + (1 - p) * ((n0 + Δ : ℕ) : ℚ)
  (1 / 2 : ℚ) * (|p * (n0 : ℚ) / Z - p| + |(1 - p) * ((n0 + Δ : ℕ) : ℚ) / Z - (1 - p)|)

/-- Headline Theorem 6 (Counting-Signature Discriminator: Exact Monotonicity & Phase Blindness):
    1. For equal-amplitude superpositions (`w_Born = (1/2, 1/2)`) with branch excitation numbers
       `(n₀, n₀ + Δ)` (`n₀ ≥ 1`), `countingTvEqual n₀ Δ = Δ / (2 (2 n₀ + Δ))`, vanishing at `Δ = 0`
       and strictly monotonically increasing in `Δ`.
    2. For arbitrary Born weights `(p, 1 - p)` (`0 < p < 1`), the number-weighted substrate
       divergence equals `p (1 - p) Δ / (n₀ + (1 - p) Δ)`: it is identically `0` (100% flat across
       all `p`) when `Δ = 0`, and strictly monotonically increasing in `Δ`.
    3. Every `ℤ_6` Eisenstein relative phase `ζ_6^k` preserves `Eis.normSq` identically, certifying
       pure relative-phase blindness of the Born squared-norm weights. -/
theorem thm_bz_counting_vs_born_divergence :
    (∀ n0 Δ : ℕ, 1 ≤ n0 →
      countingTvEqual n0 Δ = (Δ : ℚ) / (2 * (2 * (n0 : ℚ) + (Δ : ℚ)))) ∧
    (∀ n0 : ℕ, 1 ≤ n0 → countingTvEqual n0 0 = 0) ∧
    (∀ n0 Δ1 Δ2 : ℕ, 1 ≤ n0 → Δ1 < Δ2 →
      countingTvEqual n0 Δ1 < countingTvEqual n0 Δ2) ∧
    (∀ (p : ℚ) (n0 Δ : ℕ), 0 < p → p < 1 → 1 ≤ n0 →
      countingTvWeighted p n0 Δ =
        p * (1 - p) * (Δ : ℚ) / ((n0 : ℚ) + (1 - p) * (Δ : ℚ))) ∧
    (∀ (p : ℚ) (n0 : ℕ), 0 < p → p < 1 → 1 ≤ n0 →
      countingTvWeighted p n0 0 = 0) ∧
    (∀ (p : ℚ) (n0 Δ1 Δ2 : ℕ), 0 < p → p < 1 → 1 ≤ n0 → Δ1 < Δ2 →
      countingTvWeighted p n0 Δ1 < countingTvWeighted p n0 Δ2) ∧
    (∀ (k : Fin 6) (z : Eis), Eis.normSq (Eis.mul (zeta6Pow6 k) z) = Eis.normSq z) := by
  have hClosedEq : ∀ n0 Δ : ℕ, 1 ≤ n0 →
      countingTvEqual n0 Δ = (Δ : ℚ) / (2 * (2 * (n0 : ℚ) + (Δ : ℚ))) := by
    intro n0 Δ hn0
    have hn0pos : (0 : ℚ) < (n0 : ℚ) := by exact_mod_cast Nat.lt_of_lt_of_le Nat.zero_lt_one hn0
    have hΔnonneg : (0 : ℚ) ≤ (Δ : ℚ) := Nat.cast_nonneg Δ
    have hDenPos : (0 : ℚ) < 2 * (n0 : ℚ) + (Δ : ℚ) := by linarith
    have hDenNe : 2 * (n0 : ℚ) + (Δ : ℚ) ≠ 0 := ne_of_gt hDenPos
    unfold countingTvEqual
    have hCast1 : ((2 * n0 + Δ : ℕ) : ℚ) = 2 * (n0 : ℚ) + (Δ : ℚ) := by push_cast; ring
    have hCast2 : ((n0 + Δ : ℕ) : ℚ) = (n0 : ℚ) + (Δ : ℚ) := by push_cast; ring
    rw [hCast1, hCast2]
    have h1 : (n0 : ℚ) / (2 * (n0 : ℚ) + (Δ : ℚ)) - 1 / 2 =
        -((Δ : ℚ) / (2 * (2 * (n0 : ℚ) + (Δ : ℚ)))) := by field_simp [hDenNe]; ring
    have h2 : ((n0 : ℚ) + (Δ : ℚ)) / (2 * (n0 : ℚ) + (Δ : ℚ)) - 1 / 2 =
        (Δ : ℚ) / (2 * (2 * (n0 : ℚ) + (Δ : ℚ))) := by field_simp [hDenNe]; ring
    have hPos : (0 : ℚ) ≤ (Δ : ℚ) / (2 * (2 * (n0 : ℚ) + (Δ : ℚ))) := by positivity
    rw [h1, h2, abs_neg, abs_of_nonneg hPos]
    ring
  have hClosedWt : ∀ (p : ℚ) (n0 Δ : ℕ), 0 < p → p < 1 → 1 ≤ n0 →
      countingTvWeighted p n0 Δ =
        p * (1 - p) * (Δ : ℚ) / ((n0 : ℚ) + (1 - p) * (Δ : ℚ)) := by
    intro p n0 Δ hp0 hp1 hn0
    have hn0pos : (0 : ℚ) < (n0 : ℚ) := by exact_mod_cast Nat.lt_of_lt_of_le Nat.zero_lt_one hn0
    have h1mp : 0 < 1 - p := by linarith
    have hΔnonneg : (0 : ℚ) ≤ (Δ : ℚ) := Nat.cast_nonneg Δ
    have hZpos : (0 : ℚ) < (n0 : ℚ) + (1 - p) * (Δ : ℚ) := by nlinarith
    have hZne : (n0 : ℚ) + (1 - p) * (Δ : ℚ) ≠ 0 := ne_of_gt hZpos
    unfold countingTvWeighted
    have hCast : ((n0 + Δ : ℕ) : ℚ) = (n0 : ℚ) + (Δ : ℚ) := by push_cast; ring
    have hZeq : p * (n0 : ℚ) + (1 - p) * ((n0 + Δ : ℕ) : ℚ) = (n0 : ℚ) + (1 - p) * (Δ : ℚ) := by
      rw [hCast]; ring
    dsimp only
    rw [hZeq, hCast]
    have h1 : p * (n0 : ℚ) / ((n0 : ℚ) + (1 - p) * (Δ : ℚ)) - p =
        -(p * (1 - p) * (Δ : ℚ) / ((n0 : ℚ) + (1 - p) * (Δ : ℚ))) := by
      field_simp [hZne]; ring
    have h2 : (1 - p) * ((n0 : ℚ) + (Δ : ℚ)) / ((n0 : ℚ) + (1 - p) * (Δ : ℚ)) - (1 - p) =
        p * (1 - p) * (Δ : ℚ) / ((n0 : ℚ) + (1 - p) * (Δ : ℚ)) := by
      field_simp [hZne]; ring
    have hPos : (0 : ℚ) ≤ p * (1 - p) * (Δ : ℚ) / ((n0 : ℚ) + (1 - p) * (Δ : ℚ)) := by positivity
    rw [h1, h2, abs_neg, abs_of_nonneg hPos]
    ring
  refine ⟨hClosedEq, ?_, ?_, hClosedWt, ?_, ?_, ?_⟩
  · intro n0 hn0
    rw [hClosedEq n0 0 hn0]
    simp
  · intro n0 Δ1 Δ2 hn0 hLt
    rw [hClosedEq n0 Δ1 hn0, hClosedEq n0 Δ2 hn0]
    have hn0pos : (0 : ℚ) < (n0 : ℚ) := by exact_mod_cast Nat.lt_of_lt_of_le Nat.zero_lt_one hn0
    have hLtQ : (Δ1 : ℚ) < (Δ2 : ℚ) := by exact_mod_cast hLt
    have hD1 : (0 : ℚ) < 2 * (2 * (n0 : ℚ) + (Δ1 : ℚ)) := by positivity
    have hD2 : (0 : ℚ) < 2 * (2 * (n0 : ℚ) + (Δ2 : ℚ)) := by positivity
    rw [div_lt_div_iff₀ hD1 hD2]
    nlinarith
  · intro p n0 hp0 hp1 hn0
    rw [hClosedWt p n0 0 hp0 hp1 hn0]
    simp
  · intro p n0 Δ1 Δ2 hp0 hp1 hn0 hLt
    rw [hClosedWt p n0 Δ1 hp0 hp1 hn0, hClosedWt p n0 Δ2 hp0 hp1 hn0]
    have hn0pos : (0 : ℚ) < (n0 : ℚ) := by exact_mod_cast Nat.lt_of_lt_of_le Nat.zero_lt_one hn0
    have h1mp : 0 < 1 - p := by linarith
    have hLtQ : (Δ1 : ℚ) < (Δ2 : ℚ) := by exact_mod_cast hLt
    have hD1 : (0 : ℚ) < (n0 : ℚ) + (1 - p) * (Δ1 : ℚ) := by positivity
    have hD2 : (0 : ℚ) < (n0 : ℚ) + (1 - p) * (Δ2 : ℚ) := by positivity
    rw [div_lt_div_iff₀ hD1 hD2]
    have hDiffPos : (0 : ℚ) < (Δ2 : ℚ) - (Δ1 : ℚ) := sub_pos.mpr hLtQ
    have hProdPos : (0 : ℚ) < p * (1 - p) * (n0 : ℚ) * ((Δ2 : ℚ) - (Δ1 : ℚ)) := by positivity
    linarith
  · intro k z
    rcases z with ⟨a, b⟩
    match k with
    | ⟨0, _⟩ | ⟨1, _⟩ | ⟨2, _⟩ | ⟨3, _⟩ | ⟨4, _⟩ | ⟨5, _⟩ =>
      dsimp [zeta6Pow6, Eis.pow, Eis.zeta6, Eis.one, Eis.mul, Eis.normSq]
      ring

end Vibe

end
