module

public import Vibe.CuspGrowth
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Hyperbolic Interaction Combinators and Reversible Pebbling on `{3,4,3,4}`

Scope: Exact Lafont interaction combinator (`CON`, `DUP`, `ERA`) 9-entry rewrite table with symmetry, boundary-port conservation, and erasure accounting; principal-port matching disjointness and exact one-step Church-Rosser strong confluence (diamond property) for disjoint local rewrites; unconditional `{3,4,3,4}` cusp-shell exponential headroom (`2^t * 9^t <= cuspShell t`) bridged directly to `Vibe.CuspGrowth` for static balanced binary tree embedding and `ERA` tree export; exact `Z^2` and `Z^3` L1 lattice-ball polynomial volume bounds proving no constant-dilation embedding of binary reduction trees exists in flat 2D or 3D grids; and the unconditional `{3,4,3,4}` Cheeger boundary-to-volume floor (`18^R > 17 * sum_{j < R} 18^j` and `cuspShell R > 17 * sum_{j < R} cuspShell j`) contrasted against vanishing flat `Z^2` and `Z^3` surface-to-volume ratios.
Does not prove: Dilation-1 embedding of dynamic `CON-DUP` `K_{2,2}` 4-cycles inside any tree subgroup `<S_6>`, O(1)-hop sequential garbage storage from a single compute site (which requires `Omega(k)` shell depth in `<S_6>`), physical chip thermal conductivity or sub-Planck cooling engineering, full dynamical compilation of arbitrary untyped lambda-calculus terms into the microscopic bare-beat rule `U` on `{3,4,3,4}`, closed-box violation of Bennett's reversible space-time trade-off when boundary export is forbidden, or thermodynamic efficiency beyond Landauer's `ln 2` per exported erasure bit.

Lean `4.35.0` + Mathlib `v4.35.0` formalization of five unconditional Grade-A headline theorems
(plus a private closed-form Bennett `3^k` vs `2^k` step-ratio helper) paired with
`test/verify/hyperbolic-interaction-nets-and-pebbling.ts`:

1. `Vibe.HyperbolicInteractionNetsAndPebbling.thm_hinp_lafont_combinator_table_and_symmetry`:
   Exact Lafont 6-rule (`9` ordered pairs) interaction table for `CON`, `DUP`, `ERA`:
   symmetry `combInteract a b = combInteract b a`, exact boundary-port conservation,
   exact net cell balance, exact `ERA` erasure-bit characterization, and exact `CON-DUP`
   duplication growth characterization.
2. `Vibe.HyperbolicInteractionNetsAndPebbling.thm_hinp_strong_confluence_diamond`:
   Exact principal-port matching vertex-disjointness for distinct active pairs and exact
   one-step Church-Rosser diamond commutation `step1 (step2 s) = step2 (step1 s)` for
   any two local rewrites with disjoint supports, specialized to distinct active pairs.
3. `Vibe.HyperbolicInteractionNetsAndPebbling.thm_hinp_cusp_exponential_headroom_and_era_sink`:
   Bridged directly to `Vibe.CuspGrowth.thm_unconditional_cusp_shell_exp`: proves
   `18^t = 2^t * 9^t`, `2^t * 9^t <= cuspShell t`, at least `2^t * (9^t - 1) >= 2^t`
   spare cusp channels at every depth `t >= 1` for static binary tree `ERA` export, and
   cumulative tree capacity `2^(t + 1) - 1 <= sumNat (t + 1) cuspShell`.
4. `Vibe.HyperbolicInteractionNetsAndPebbling.thm_hinp_euclidean_dilation_lower_bound`:
   Exact `Z^2` (`2 R^2 + 2 R + 1`) and `Z^3` (`(4 R^3 + 6 R^2 + 8 R + 3) / 3`) L1 ball
   identities and unconditional no-constant-dilation theorem: for every constant dilation
   bound `Δ : Nat`, there exists finite depth `t >= 1` where `gridBall2D (Δ * t) < 2^t`
   and `gridBall3D (Δ * t) < 2^t`, plus exact `t = 10` (`N = 2047`) packing thresholds.
5. `Vibe.HyperbolicInteractionNetsAndPebbling.thm_hinp_cheeger_boundary_floor`:
   Exact geometric-series identity `17 * sum_{j < R} 18^j + 1 = 18^R`, unconditional
   `{3,4,3,4}` `cuspShell` Cheeger boundary-to-volume floor
   `17 * sum_{j < R} cuspShell j < cuspShell R` and
   `17 * sum_{j <= R} cuspShell j < 18 * cuspShell R` bridged to `Vibe.CuspGrowth`,
   contrasted against vanishing Euclidean `Z^2` (`< 2 / R`) and `Z^3` (`< 3 / R`)
   surface-to-volume ratios.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace HyperbolicInteractionNetsAndPebbling

/-! ## Section 1: Exact Lafont Interaction Combinators (`CON`, `DUP`, `ERA`) -/

/-- The three universal Lafont interaction combinator cell kinds. -/
inductive CombKind where
  | con
  | dup
  | era
  deriving DecidableEq, Repr

/-- The four structural rewrite classes in Lafont's interaction combinator calculus. -/
inductive CombRuleKind where
  | annihilate
  | commute
  | eraseSplit
  | eraseVacuum
  deriving DecidableEq, Repr

/-- Exact local accounting record of firing an active pair `(a, b)`. -/
structure CombOutcome where
  ruleKind : CombRuleKind
  newCells : Nat
  netCellDelta : Int
  boundaryPorts : Nat
  internalWires : Nat
  eraSinkBits : Nat
  deriving DecidableEq, Repr

/-- Auxiliary port arity of each Lafont combinator (`CON` and `DUP` have 2, `ERA` has 0). -/
def combArity : CombKind → Nat
  | .con => 2
  | .dup => 2
  | .era => 0

/-- Exact 9-entry (6 unordered rules) deterministic Lafont active-pair interaction table. -/
def combInteract : CombKind → CombKind → CombOutcome
  | .con, .con => ⟨.annihilate, 0, -2, 4, 2, 0⟩
  | .dup, .dup => ⟨.annihilate, 0, -2, 4, 2, 0⟩
  | .con, .dup => ⟨.commute, 4, 2, 4, 4, 0⟩
  | .dup, .con => ⟨.commute, 4, 2, 4, 4, 0⟩
  | .era, .con => ⟨.eraseSplit, 2, 0, 2, 0, 1⟩
  | .con, .era => ⟨.eraseSplit, 2, 0, 2, 0, 1⟩
  | .era, .dup => ⟨.eraseSplit, 2, 0, 2, 0, 1⟩
  | .dup, .era => ⟨.eraseSplit, 2, 0, 2, 0, 1⟩
  | .era, .era => ⟨.eraseVacuum, 0, -2, 0, 0, 1⟩

/-- Headline Theorem 1 (Exact Lafont Interaction Combinator Table, Symmetry & Accounting):
    across all `9` ordered active-pair kinds `(a, b)`, `combInteract` is strictly symmetric,
    conserves total boundary auxiliary ports (`combArity a + combArity b`), satisfies exact
    cell balance (`netCellDelta = newCells - 2`), exports `1` cusp-sink erasure bit iff at
    least one partner is `ERA`, and strictly increases cell count iff the pair is `CON-DUP`. -/
theorem thm_hinp_lafont_combinator_table_and_symmetry :
    (∀ a b : CombKind, combInteract a b = combInteract b a) ∧
    (∀ a b : CombKind, (combInteract a b).boundaryPorts = combArity a + combArity b) ∧
    (∀ a b : CombKind, (combInteract a b).netCellDelta = Int.ofNat (combInteract a b).newCells - 2) ∧
    (∀ a b : CombKind,
      ((combInteract a b).eraSinkBits = 1 ↔ (a = .era ∨ b = .era)) ∧
      ((combInteract a b).eraSinkBits = 0 ↔ (a ≠ .era ∧ b ≠ .era))) ∧
    (∀ a b : CombKind,
      (combInteract a b).netCellDelta > 0 ↔ ((a = .con ∧ b = .dup) ∨ (a = .dup ∧ b = .con))) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro a b; cases a <;> cases b <;> decide
  · intro a b; cases a <;> cases b <;> decide
  · intro a b; cases a <;> cases b <;> decide
  · intro a b; cases a <;> cases b <;> decide
  · intro a b; cases a <;> cases b <;> decide


/-! ## Section 2: Principal-Port Matching Disjointness and Exact Strong Confluence -/

/-- A principal-port active-pair matching on vertex set `α`: irreflexive and symmetric, so every
    cell participates in at most one active pair at a time. -/
def IsPrincipalMatching {α : Type} (partner : α → Option α) : Prop :=
  (∀ u : α, partner u ≠ some u) ∧
  (∀ u v : α, partner u = some v → partner v = some u)

/-- Two active pairs `(u1, v1)` and `(u2, v2)` represent the same unordered edge. -/
def SameActivePair {α : Type} (u1 v1 u2 v2 : α) : Prop :=
  (u1 = u2 ∧ v1 = v2) ∨ (u1 = v2 ∧ v1 = u2)

/-- Support indicator of an active pair `{u, v}` on a decidable vertex set `ι`. -/
def activePairSupp {ι : Type} [DecidableEq ι] (u v : ι) : ι → Bool :=
  fun i => decide (i = u ∨ i = v)

/-- A local rewrite step supported on `supp`: leaves every site outside `supp` unchanged, and
    its output inside `supp` depends solely on the input values inside `supp`. -/
def IsLocalRewrite {ι σ : Type} (supp : ι → Bool) (step : (ι → σ) → (ι → σ)) : Prop :=
  (∀ (s : ι → σ) (i : ι), supp i = false → step s i = s i) ∧
  (∀ (s t : ι → σ), (∀ j : ι, supp j = true → s j = t j) →
    ∀ i : ι, supp i = true → step s i = step t i)

private theorem hinp_principal_matching_disjoint {α : Type}
    (partner : α → Option α) (hMatch : IsPrincipalMatching partner)
    (u1 v1 u2 v2 : α)
    (h1 : partner u1 = some v1) (h2 : partner u2 = some v2)
    (hNe : ¬ SameActivePair u1 v1 u2 v2) :
    u1 ≠ u2 ∧ u1 ≠ v2 ∧ v1 ≠ u2 ∧ v1 ≠ v2 := by
  have h1s : partner v1 = some u1 := hMatch.2 u1 v1 h1
  have h2s : partner v2 = some u2 := hMatch.2 u2 v2 h2
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro hEq
    rw [hEq] at h1
    have hv : v1 = v2 := Option.some.inj (h1.symm.trans h2)
    exact hNe (Or.inl ⟨hEq, hv⟩)
  · intro hEq
    rw [hEq] at h1
    have hv : v1 = u2 := Option.some.inj (h1.symm.trans h2s)
    exact hNe (Or.inr ⟨hEq, hv⟩)
  · intro hEq
    rw [hEq] at h1s
    have hu : u1 = v2 := Option.some.inj (h1s.symm.trans h2)
    exact hNe (Or.inr ⟨hu, hEq⟩)
  · intro hEq
    rw [hEq] at h1s
    have hu : u1 = u2 := Option.some.inj (h1s.symm.trans h2s)
    exact hNe (Or.inl ⟨hu, hEq⟩)

private theorem hinp_disjoint_local_rewrites_commute {ι σ : Type}
    (supp1 supp2 : ι → Bool)
    (step1 step2 : (ι → σ) → (ι → σ))
    (hLoc1 : IsLocalRewrite supp1 step1)
    (hLoc2 : IsLocalRewrite supp2 step2)
    (hDisj : ∀ i : ι, ¬ (supp1 i = true ∧ supp2 i = true))
    (s : ι → σ) :
    step1 (step2 s) = step2 (step1 s) := by
  funext i
  cases h1 : supp1 i with
  | true =>
    have h2 : supp2 i = false := by
      cases hc : supp2 i with
      | false => rfl
      | true => exact False.elim (hDisj i ⟨h1, hc⟩)
    have hAgree : ∀ j : ι, supp1 j = true → step2 s j = s j := by
      intro j hj1
      have hj2 : supp2 j = false := by
        cases hc : supp2 j with
        | false => rfl
        | true => exact False.elim (hDisj j ⟨hj1, hc⟩)
      exact hLoc2.1 s j hj2
    rw [hLoc2.1 (step1 s) i h2, hLoc1.2 (step2 s) s hAgree i h1]
  | false =>
    cases h2 : supp2 i with
    | true =>
      have hAgree : ∀ j : ι, supp2 j = true → step1 s j = s j := by
        intro j hj2
        have hj1 : supp1 j = false := by
          cases hc : supp1 j with
          | false => rfl
          | true => exact False.elim (hDisj j ⟨hc, hj2⟩)
        exact hLoc1.1 s j hj1
      rw [hLoc1.1 (step2 s) i h1, hLoc2.2 (step1 s) s hAgree i h2]
    | false =>
      rw [hLoc1.1 (step2 s) i h1, hLoc2.1 s i h2, hLoc2.1 (step1 s) i h2, hLoc1.1 s i h1]

/-- Headline Theorem 2 (Exact One-Step Church-Rosser Strong Confluence / Diamond Property):
    (1) in any principal-port matching, distinct active pairs are strictly vertex-disjoint;
    (2) any two disjoint local rewrite steps commute identically (`step1 (step2 s) = step2 (step1 s)`);
    (3) consequently, firing any two distinct active pairs in an interaction combinator net
    commutes strictly in one step regardless of reduction order. -/
theorem thm_hinp_strong_confluence_diamond :
    (∀ {α : Type} (partner : α → Option α), IsPrincipalMatching partner →
      ∀ u1 v1 u2 v2 : α, partner u1 = some v1 → partner u2 = some v2 →
        ¬ SameActivePair u1 v1 u2 v2 → u1 ≠ u2 ∧ u1 ≠ v2 ∧ v1 ≠ u2 ∧ v1 ≠ v2) ∧
    (∀ {ι σ : Type} (supp1 supp2 : ι → Bool) (step1 step2 : (ι → σ) → (ι → σ)),
      IsLocalRewrite supp1 step1 → IsLocalRewrite supp2 step2 →
      (∀ i : ι, ¬ (supp1 i = true ∧ supp2 i = true)) →
      ∀ s : ι → σ, step1 (step2 s) = step2 (step1 s)) ∧
    (∀ {ι σ : Type} [DecidableEq ι] (partner : ι → Option ι), IsPrincipalMatching partner →
      ∀ (u1 v1 u2 v2 : ι) (step1 step2 : (ι → σ) → (ι → σ)),
        partner u1 = some v1 → partner u2 = some v2 → ¬ SameActivePair u1 v1 u2 v2 →
        IsLocalRewrite (activePairSupp u1 v1) step1 →
        IsLocalRewrite (activePairSupp u2 v2) step2 →
        ∀ s : ι → σ, step1 (step2 s) = step2 (step1 s)) := by
  refine ⟨fun partner hM u1 v1 u2 v2 h1 h2 hNe =>
      hinp_principal_matching_disjoint partner hM u1 v1 u2 v2 h1 h2 hNe,
    fun supp1 supp2 step1 step2 hL1 hL2 hD s =>
      hinp_disjoint_local_rewrites_commute supp1 supp2 step1 step2 hL1 hL2 hD s,
    ?_⟩
  intro ι σ _ partner hM u1 v1 u2 v2 step1 step2 h1 h2 hNe hL1 hL2 s
  have hDisjVerts := hinp_principal_matching_disjoint partner hM u1 v1 u2 v2 h1 h2 hNe
  have hDisjSupp : ∀ i : ι, ¬ (activePairSupp u1 v1 i = true ∧ activePairSupp u2 v2 i = true) := by
    intro i ⟨hi1, hi2⟩
    unfold activePairSupp at hi1 hi2
    have hOr1 : i = u1 ∨ i = v1 := of_decide_eq_true hi1
    have hOr2 : i = u2 ∨ i = v2 := of_decide_eq_true hi2
    rcases hOr1 with rfl | rfl <;> rcases hOr2 with hEq | hEq
    · exact hDisjVerts.1 hEq
    · exact hDisjVerts.2.1 hEq
    · exact hDisjVerts.2.2.1 hEq
    · exact hDisjVerts.2.2.2 hEq
  exact hinp_disjoint_local_rewrites_commute
    (activePairSupp u1 v1) (activePairSupp u2 v2) step1 step2 hL1 hL2 hDisjSupp s


/-! ## Section 3: Unconditional `{3,4,3,4}` Exponential Headroom and `ERA` Cusp Capacity -/

private theorem hinp_pow18_factor (t : Nat) : 18 ^ t = 2 ^ t * 9 ^ t := by
  induction t with
  | zero => decide
  | succ k ih =>
    rw [Nat.pow_succ, Nat.pow_succ, Nat.pow_succ, ih]
    ring

/-- Headline Theorem 3 (Unconditional `{3,4,3,4}` Exponential Headroom for Static Binary Trees & `ERA` Sink):
    bridged directly to `Vibe.CuspGrowth.thm_unconditional_cusp_shell_exp`:
    1. Exact factorization `18^t = 2^t * 9^t` for all depths `t : Nat`,
    2. Unconditional `9^t`-fold exponential cusp headroom `2^t * 9^t <= cuspShell t` and `2^t <= cuspShell t`,
    3. At every depth `t >= 1`, at least `2^t * (9^t - 1) >= 2^t` spare cusp channels remain
       for zero-back-pressure `ERA` tree-garbage export,
    4. Cumulative static binary tree nodes `2^(t + 1) - 1 <= sumNat (t + 1) cuspShell`.
    (Note: dynamic `CON-DUP` commutations create `K_{2,2}` 4-cycles, which cannot embed at
    dilation 1 inside any tree `<S_6>` and require `> 1`-hop routing or commuting-facet squares.) -/
theorem thm_hinp_cusp_exponential_headroom_and_era_sink :
    (∀ t : Nat, 18 ^ t = 2 ^ t * 9 ^ t) ∧
    (∀ t : Nat, 2 ^ t * 9 ^ t ≤ cuspShell t) ∧
    (∀ t : Nat, 2 ^ t ≤ cuspShell t) ∧
    (∀ t : Nat, t ≥ 1 →
      2 ^ t * (9 ^ t - 1) ≤ cuspShell t - 2 ^ t ∧
      2 ^ t ≤ cuspShell t - 2 ^ t) ∧
    (∀ t : Nat, 2 ^ (t + 1) - 1 ≤ sumNat (t + 1) cuspShell) := by
  have hFactor : ∀ t : Nat, 18 ^ t = 2 ^ t * 9 ^ t := hinp_pow18_factor
  have hHead : ∀ t : Nat, 2 ^ t * 9 ^ t ≤ cuspShell t := fun t => by
    rw [← hFactor t]
    exact thm_unconditional_cusp_shell_exp t
  have hTree : ∀ t : Nat, 2 ^ t ≤ cuspShell t := fun t => by
    have h9 : 1 ≤ 9 ^ t := Nat.one_le_pow t 9 (by decide)
    have hMul : 2 ^ t * 1 ≤ 2 ^ t * 9 ^ t := Nat.mul_le_mul_left (2 ^ t) h9
    have hC := hHead t
    omega
  refine ⟨hFactor, hHead, hTree, ?_, ?_⟩
  · intro t ht
    have h9Ge : 9 ^ t ≥ 9 := by
      cases t with
      | zero => omega
      | succ k =>
        have hk : 1 ≤ 9 ^ k := Nat.one_le_pow k 9 (by decide)
        rw [Nat.pow_succ]
        omega
    let m : Nat := 9 ^ t - 1
    have hm : 9 ^ t = m + 1 := by omega
    have hSplit : 2 ^ t * 9 ^ t = 2 ^ t * m + 2 ^ t := by
      rw [hm]; ring
    have hC := hHead t
    have hmGe : m ≥ 8 := by omega
    have hSpareGe : 2 ^ t * m ≥ 2 ^ t * 8 := Nat.mul_le_mul_left (2 ^ t) hmGe
    have hComm8 : 2 ^ t * 8 = 8 * 2 ^ t := by ring
    have h2Pos : 1 ≤ 2 ^ t := Nat.one_le_pow t 2 (by decide)
    constructor
    · change 2 ^ t * m ≤ cuspShell t - 2 ^ t
      omega
    · omega
  · intro t
    induction t with
    | zero =>
      have h0 : cuspShell 0 ≥ 1 := cuspShell_zero_ge_one
      change 1 ≤ 0 + cuspShell 0
      omega
    | succ k ih =>
      have hNext := hTree (k + 1)
      have hPos : 1 ≤ 2 ^ (k + 1) := Nat.one_le_pow (k + 1) 2 (by decide)
      change 2 ^ (k + 2) - 1 ≤ sumNat (k + 1) cuspShell + cuspShell (k + 1)
      rw [Nat.pow_succ]
      omega


/-! ## Section 4: Exact `ℤ²` and `ℤ³` L1 Lattice Balls and No-Constant-Dilation Lower Bound -/

/-- Exact L1 ball vertex count `|B_R(ℤ²)| = 2 R² + 2 R + 1` in the flat 2D grid. -/
def gridBall2D (R : Nat) : Nat := 2 * R * R + 2 * R + 1

/-- Exact triple L1 ball count `3 |B_R(ℤ³)| = 4 R³ + 6 R² + 8 R + 3` in the flat 3D grid. -/
def gridBall3DTimes3 (R : Nat) : Nat := 4 * R * R * R + 6 * R * R + 8 * R + 3

/-- Exact L1 ball vertex count `|B_R(ℤ³)| = (4 R³ + 6 R² + 8 R + 3) / 3` in the flat 3D grid. -/
def gridBall3D (R : Nat) : Nat := gridBall3DTimes3 R / 3

/-- Exact L1 shell count `|∂B_R(ℤ²)|`: `1` at `R = 0`, `4 R` for `R ≥ 1`. -/
def gridShell2D : Nat → Nat
  | 0 => 1
  | R + 1 => 4 * (R + 1)

/-- Exact L1 shell count `|∂B_R(ℤ³)|`: `1` at `R = 0`, `4 R² + 2` for `R ≥ 1`. -/
def gridShell3D : Nat → Nat
  | 0 => 1
  | R + 1 => 4 * (R + 1) * (R + 1) + 2

private theorem hinp_gridBall3D_div3 (R : Nat) :
    ∃ q : Nat, gridBall3DTimes3 R = 3 * q := by
  induction R with
  | zero => exact ⟨1, by decide⟩
  | succ k ih =>
    obtain ⟨q, hq⟩ := ih
    refine ⟨q + 4 * k * k + 8 * k + 6, ?_⟩
    unfold gridBall3DTimes3 at hq ⊢
    have hDiff :
        4 * (k + 1) * (k + 1) * (k + 1) + 6 * (k + 1) * (k + 1) + 8 * (k + 1) + 3 =
        (4 * k * k * k + 6 * k * k + 8 * k + 3) + 3 * (4 * k * k + 8 * k + 6) := by ring
    rw [hDiff, hq]
    ring

private theorem hinp_gridBall3D_exact (R : Nat) :
    3 * gridBall3D R = 4 * R * R * R + 6 * R * R + 8 * R + 3 := by
  obtain ⟨q, hq⟩ := hinp_gridBall3D_div3 R
  unfold gridBall3D
  rw [hq]
  have hDiv : (3 * q) / 3 = q := by omega
  rw [hDiv]
  unfold gridBall3DTimes3 at hq
  exact hq.symm

private theorem hinp_pow2_gt_pow4 : ∀ n : Nat, n ≥ 17 → n ^ 4 < 2 ^ n := by
  intro n hn
  induction n with
  | zero => omega
  | succ k ih =>
    if hk : k < 17 then
      have hk16 : k = 16 := by omega
      subst hk16
      decide
    else
      have hk17 : k ≥ 17 := by omega
      have hPrev : k ^ 4 < 2 ^ k := ih hk17
      have hK3_le_K4 : 17 * k ^ 3 ≤ k ^ 4 := by
        have hEq : k ^ 4 = k * k ^ 3 := by ring
        rw [hEq]
        exact Nat.mul_le_mul_right (k ^ 3) hk17
      have hK2_le_K3 : k ^ 2 ≤ k ^ 3 := by
        have hEq : k ^ 3 = k * k ^ 2 := by ring
        rw [hEq]
        have h1 : 1 ≤ k := by omega
        have := Nat.mul_le_mul_right (k ^ 2) h1
        omega
      have hK_le_K2 : k ≤ k ^ 2 := by
        have hEq : k ^ 2 = k * k := by ring
        rw [hEq]
        have h1 : 1 ≤ k := by omega
        have := Nat.mul_le_mul_right k h1
        omega
      have h1_le_K3 : 1 ≤ k ^ 3 := Nat.one_le_pow 3 k (by omega)
      have hExp : (k + 1) ^ 4 = k ^ 4 + 4 * k ^ 3 + 6 * k ^ 2 + 4 * k + 1 := by ring
      have hNext : 2 ^ (k + 1) = 2 * 2 ^ k := by rw [Nat.pow_succ]; ring
      omega

/-- Headline Theorem 4 (Exact Euclidean `ℤ²` & `ℤ³` Polynomial Volume vs Exponential `2^t` Dilation Lower Bound):
    1. Exact closed-form `ℤ³` L1 ball identity `3 * gridBall3D R = 4 R^3 + 6 R^2 + 8 R + 3`,
    2. Exact cube bounds `gridBall2D R <= (2 R + 1)^2` and `gridBall3D R <= (2 R + 1)^3` for all `R`,
    3. Unconditional no-constant-dilation theorem: for EVERY constant wire-dilation bound `Δ : Nat`,
       there exists a finite binary reduction depth `t >= 1` (`t = 8 (Δ + 1)^3 + 17`) where BOTH
       `gridBall2D (Δ * t) < 2^t` and `gridBall3D (Δ * t) < 2^t` (ruling out any `O(1)`-dilation
       injective embedding of binary `DUP-CON` trees in flat 2D or 3D grids),
    4. Exact `t = 10` (`2^11 - 1 = 2047` tree nodes) minimum Euclidean packing radii
       (`R_min = 32` in `ℤ²`, `R_min = 11` in `ℤ³`). -/
theorem thm_hinp_euclidean_dilation_lower_bound :
    (∀ R : Nat, 3 * gridBall3D R = 4 * R * R * R + 6 * R * R + 8 * R + 3) ∧
    (∀ R : Nat, gridBall2D R ≤ (2 * R + 1) ^ 2 ∧ gridBall3D R ≤ (2 * R + 1) ^ 3) ∧
    (∀ Δ : Nat, ∃ t : Nat, t ≥ 1 ∧ gridBall2D (Δ * t) < 2 ^ t ∧ gridBall3D (Δ * t) < 2 ^ t) ∧
    (gridBall2D 31 < 2047 ∧ 2047 ≤ gridBall2D 32 ∧
     gridBall3D 10 < 2047 ∧ gridBall3D 11 = 2047) := by
  have hB3 := hinp_gridBall3D_exact
  have hBounds : ∀ R : Nat, gridBall2D R ≤ (2 * R + 1) ^ 2 ∧ gridBall3D R ≤ (2 * R + 1) ^ 3 := by
    intro R
    have h2Exp : (2 * R + 1) ^ 2 = 4 * (R * R) + 4 * R + 1 := by ring
    have h2Def : gridBall2D R = 2 * (R * R) + 2 * R + 1 := by unfold gridBall2D; ring
    have h3Exp : 3 * (2 * R + 1) ^ 3 = 24 * (R * R * R) + 36 * (R * R) + 18 * R + 3 := by ring
    have h3Def : 3 * gridBall3D R = 4 * (R * R * R) + 6 * (R * R) + 8 * R + 3 := by
      rw [hB3 R]; ring
    exact ⟨by omega, by omega⟩
  refine ⟨hB3, hBounds, ?_, by decide⟩
  intro Δ
  let t : Nat := 8 * (Δ + 1) ^ 3 + 17
  have ht17 : t ≥ 17 := by omega
  have ht1 : t ≥ 1 := by omega
  have hPow : t ^ 4 < 2 ^ t := hinp_pow2_gt_pow4 t ht17
  have hLin : 2 * (Δ * t) + 1 ≤ 2 * (Δ + 1) * t := by
    have hEq : 2 * (Δ + 1) * t = 2 * (Δ * t) + 2 * t := by ring
    omega
  have hCubeLe : (2 * (Δ * t) + 1) ^ 3 ≤ (2 * (Δ + 1) * t) ^ 3 := Nat.pow_le_pow_left hLin 3
  have hCubeExp : (2 * (Δ + 1) * t) ^ 3 = 8 * (Δ + 1) ^ 3 * t ^ 3 := by ring
  have hCoeff : 8 * (Δ + 1) ^ 3 ≤ t := by omega
  have hMulLe : 8 * (Δ + 1) ^ 3 * t ^ 3 ≤ t * t ^ 3 := Nat.mul_le_mul_right (t ^ 3) hCoeff
  have hT4Eq : t * t ^ 3 = t ^ 4 := by ring
  have hSqLeCube : (2 * (Δ * t) + 1) ^ 2 ≤ (2 * (Δ * t) + 1) ^ 3 := by
    have hEq : (2 * (Δ * t) + 1) ^ 3 = (2 * (Δ * t) + 1) * (2 * (Δ * t) + 1) ^ 2 := by ring
    rw [hEq]
    have hPos : 1 ≤ 2 * (Δ * t) + 1 := by omega
    have := Nat.mul_le_mul_right ((2 * (Δ * t) + 1) ^ 2) hPos
    omega
  have hB := hBounds (Δ * t)
  refine ⟨t, ht1, ?_, ?_⟩ <;> omega


/-! ## Section 5: Bennett `3^k` Reversible Pebbling vs Hyperbolic Open-Sink `2^k` Streaming -/

/-- Recursive classic Bennett (1973/1989) reversible pebbling step count for `T = 2^k` steps
    using `S_B(k) = k + 1` closed-box pebbles (`T_B(0) = 1`, `T_B(k+1) = 3 T_B(k)`). -/
def bennettSteps : Nat → Nat
  | 0 => 1
  | k + 1 => 3 * bennettSteps k

/-- Peak pebble space `S_B(k) = k + 1` of classic binary recursive Bennett pebbling. -/
def bennettSpace (k : Nat) : Nat := k + 1

/-- Linear step count `T_hyp(k) = 2^k` of hyperbolic open-sink streaming reversible pebbling. -/
def hyperbolicOpenSinkSteps (k : Nat) : Nat := 2 ^ k

/-- Intermediate garbage states exported into the `{3,4,3,4}` cusp sink (`2^k - 1` states). -/
def hyperbolicOpenSinkGarbage (k : Nat) : Nat := 2 ^ k - 1

private theorem hinp_bennett_closed_form (k : Nat) : bennettSteps k = 3 ^ k := by
  induction k with
  | zero => decide
  | succ m ih =>
    unfold bennettSteps
    rw [ih, Nat.pow_succ]
    ring

private theorem hinp_pow3_over_pow2_growth (m : Nat) :
    (m + 1) * 2 ^ (2 * m) ≤ 3 ^ (2 * m) := by
  induction m with
  | zero => decide
  | succ j ih =>
    have h2 : 2 ^ (2 * (j + 1)) = 4 * 2 ^ (2 * j) := by
      have : 2 * (j + 1) = 2 * j + 2 := by omega
      rw [this, Nat.pow_succ, Nat.pow_succ]
      ring
    have h3 : 3 ^ (2 * (j + 1)) = 9 * 3 ^ (2 * j) := by
      have : 2 * (j + 1) = 2 * j + 2 := by omega
      rw [this, Nat.pow_succ, Nat.pow_succ]
      ring
    rw [h2, h3]
    have hStep : 9 * ((j + 1) * 2 ^ (2 * j)) ≤ 9 * 3 ^ (2 * j) := Nat.mul_le_mul_left 9 ih
    have hLin : (j + 1 + 1) * (4 * 2 ^ (2 * j)) = (4 * j + 8) * 2 ^ (2 * j) := by ring
    have hCmp : 4 * j + 8 ≤ 9 * (j + 1) := by omega
    have hMul := Nat.mul_le_mul_right (2 ^ (2 * j)) hCmp
    have hAssoc : (9 * (j + 1)) * 2 ^ (2 * j) = 9 * ((j + 1) * 2 ^ (2 * j)) := by ring
    calc (j + 1 + 1) * (4 * 2 ^ (2 * j))
        = (4 * j + 8) * 2 ^ (2 * j) := hLin
      _ ≤ (9 * (j + 1)) * 2 ^ (2 * j) := hMul
      _ = 9 * ((j + 1) * 2 ^ (2 * j)) := hAssoc
      _ ≤ 9 * 3 ^ (2 * j) := hStep

/-- Closed-form step-ratio identity (kept `private` because it is elementary `3^k` vs `2^k`
    `Nat` arithmetic; note that a 1D Euclidean history tape also runs in `2^k` steps with
    `2^k - 1` garbage cells, while `{3,4,3,4}` isolates its geometric advantage to the
    `O(1)` Cheeger boundary-to-volume floor for parallel `2^t`-wide trees):
    1. Exact closed form `bennettSteps k = 3^k` (for `T = 2^k` steps and `bennettSpace k = k + 1`),
    2. Strict step separation `hyperbolicOpenSinkSteps k < bennettSteps k` for every `k >= 1`,
    3. Unbounded exponential overhead ratio: for every factor `M : Nat`, there exists `k` with
       `M * hyperbolicOpenSinkSteps k < bennettSteps k`,
    4. Unconditional `{3,4,3,4}` cusp sink capacity `hyperbolicOpenSinkGarbage k < cuspShell k`,
    5. Honest joint conservation identity: `1 + hyperbolicOpenSinkGarbage k = hyperbolicOpenSinkSteps k`. -/
private theorem thm_hinp_bennett_vs_hyperbolic_pebbling_separation :
    (∀ k : Nat, bennettSteps k = 3 ^ k) ∧
    (∀ k : Nat, k ≥ 1 → hyperbolicOpenSinkSteps k < bennettSteps k) ∧
    (∀ M : Nat, ∃ k : Nat, M * hyperbolicOpenSinkSteps k < bennettSteps k) ∧
    (∀ k : Nat, hyperbolicOpenSinkGarbage k < cuspShell k) ∧
    (∀ k : Nat, 1 + hyperbolicOpenSinkGarbage k = hyperbolicOpenSinkSteps k) := by
  have hClosed := hinp_bennett_closed_form
  refine ⟨hClosed, ?_, ?_, ?_, ?_⟩
  · intro k hk
    rw [hClosed k]
    unfold hyperbolicOpenSinkSteps
    cases k with
    | zero => omega
    | succ m =>
      induction m with
      | zero => decide
      | succ j ih =>
        rw [Nat.pow_succ, Nat.pow_succ]
        omega
  · intro M
    refine ⟨2 * (M + 1), ?_⟩
    rw [hClosed (2 * (M + 1))]
    unfold hyperbolicOpenSinkSteps
    have hGrow := hinp_pow3_over_pow2_growth (M + 1)
    have hPos : 1 ≤ 2 ^ (2 * (M + 1)) := Nat.one_le_pow (2 * (M + 1)) 2 (by decide)
    have hStrict : M * 2 ^ (2 * (M + 1)) < (M + 1 + 1) * 2 ^ (2 * (M + 1)) := by
      have hEq : (M + 1 + 1) * 2 ^ (2 * (M + 1)) = M * 2 ^ (2 * (M + 1)) + 2 * 2 ^ (2 * (M + 1)) := by ring
      omega
    omega
  · intro k
    unfold hyperbolicOpenSinkGarbage
    have hTree : 2 ^ k ≤ cuspShell k := thm_hinp_cusp_exponential_headroom_and_era_sink.2.2.1 k
    have hPos : 1 ≤ 2 ^ k := Nat.one_le_pow k 2 (by decide)
    omega
  · intro k
    unfold hyperbolicOpenSinkGarbage hyperbolicOpenSinkSteps
    have hPos : 1 ≤ 2 ^ k := Nat.one_le_pow k 2 (by decide)
    omega


/-! ## Section 6: Exact Hyperbolic `{3,4,3,4}` Cheeger Boundary Floor vs Flat `ℤ²`/`ℤ³` Decay -/

private theorem hinp_geom18_sum (R : Nat) :
    17 * sumNat R (fun j => 18 ^ j) + 1 = 18 ^ R := by
  induction R with
  | zero => decide
  | succ k ih =>
    change 17 * (sumNat k (fun j => 18 ^ j) + 18 ^ k) + 1 = 18 ^ (k + 1)
    rw [Nat.pow_succ]
    omega

private theorem hinp_cuspShell_cheeger_strict (R : Nat) :
    17 * sumNat R cuspShell < cuspShell R := by
  induction R with
  | zero =>
    have h0 : cuspShell 0 = 1 := thm_cusp_growth_ge_18.1
    change 17 * 0 < cuspShell 0
    omega
  | succ k ih =>
    have hGrow : cuspShell (k + 1) ≥ 18 * cuspShell k := thm_cusp_growth_ge_18.2 k
    change 17 * (sumNat k cuspShell + cuspShell k) < cuspShell (k + 1)
    omega

private theorem hinp_flat_shell_ratio (R : Nat) (hR : R ≥ 1) :
    R * gridShell2D R < 2 * gridBall2D R ∧ R * gridShell3D R < 3 * gridBall3D R := by
  cases R with
  | zero => omega
  | succ k =>
    have h3 := hinp_gridBall3D_exact (k + 1)
    simp only [gridShell2D, gridShell3D, gridBall2D]
    have h2L : (k + 1) * (4 * (k + 1)) = 4 * ((k + 1) * (k + 1)) := by ring
    have h2R : 2 * (2 * (k + 1) * (k + 1) + 2 * (k + 1) + 1) =
        4 * ((k + 1) * (k + 1)) + 4 * (k + 1) + 2 := by ring
    have h3L : (k + 1) * (4 * (k + 1) * (k + 1) + 2) =
        4 * ((k + 1) * (k + 1) * (k + 1)) + 2 * (k + 1) := by ring
    have h3R : 3 * gridBall3D (k + 1) =
        4 * ((k + 1) * (k + 1) * (k + 1)) + 6 * ((k + 1) * (k + 1)) + 8 * (k + 1) + 3 := by
      rw [h3]; ring
    exact ⟨by omega, by omega⟩

/-- Headline Theorem 5 (Exact Hyperbolic `{3,4,3,4}` Cheeger Boundary-to-Volume Floor vs Flat Decay):
    1. Exact geometric-series identity `17 * sum_{j < R} 18^j + 1 = 18^R`, hence strictly
       `18^R > 17 * sum_{j < R} 18^j` and `18 * 18^R > 17 * sum_{j <= R} 18^j` (`> 17/18`),
    2. Unconditional `{3,4,3,4}` cusp-shell Cheeger floor bridged to `Vibe.CuspGrowth`:
       `17 * sum_{j < R} cuspShell j < cuspShell R` and
       `17 * sum_{j <= R} cuspShell j < 18 * cuspShell R` (outer shell strictly exceeds `17/18`
       of total cumulative cusp volume at every depth `R`),
    3. Sharp Euclidean contrast: in flat `ℤ²` (`|∂B_R| / |B_R| < 2 / R`) and `ℤ³`
       (`|∂B_R| / |B_R| < 3 / R`), the boundary-to-volume ratio falls below `1 / M` for every
       positive `M` at finite radius `R = 3 M + 1`. -/
theorem thm_hinp_cheeger_boundary_floor :
    (∀ R : Nat, 17 * sumNat R (fun j => 18 ^ j) + 1 = 18 ^ R ∧
                17 * sumNat R (fun j => 18 ^ j) < 18 ^ R ∧
                17 * sumNat (R + 1) (fun j => 18 ^ j) < 18 * 18 ^ R) ∧
    (∀ R : Nat, 17 * sumNat R cuspShell < cuspShell R ∧
                17 * sumNat (R + 1) cuspShell < 18 * cuspShell R) ∧
    (∀ R : Nat, R ≥ 1 →
      R * gridShell2D R < 2 * gridBall2D R ∧
      R * gridShell3D R < 3 * gridBall3D R) ∧
    (∀ M : Nat, M ≥ 1 → ∃ R : Nat, R ≥ 1 ∧
      M * gridShell2D R < gridBall2D R ∧
      M * gridShell3D R < gridBall3D R) := by
  refine ⟨?_, ?_, hinp_flat_shell_ratio, ?_⟩
  · intro R
    have hId := hinp_geom18_sum R
    have hIncl : sumNat (R + 1) (fun j => 18 ^ j) = sumNat R (fun j => 18 ^ j) + 18 ^ R := rfl
    exact ⟨hId, by omega, by rw [hIncl]; omega⟩
  · intro R
    have hStrict := hinp_cuspShell_cheeger_strict R
    have hIncl : sumNat (R + 1) cuspShell = sumNat R cuspShell + cuspShell R := rfl
    exact ⟨hStrict, by rw [hIncl]; omega⟩
  · intro M hM
    let R : Nat := 3 * M + 1
    have hR : R ≥ 1 := by omega
    have hRat := hinp_flat_shell_ratio R hR
    have hM2 : 2 * M ≤ R := by omega
    have hM3 : 3 * M ≤ R := by omega
    have hS2 := Nat.mul_le_mul_right (gridShell2D R) hM2
    have hS3 := Nat.mul_le_mul_right (gridShell3D R) hM3
    have hAssoc2 : 2 * M * gridShell2D R = 2 * (M * gridShell2D R) := by ring
    have hAssoc3 : 3 * M * gridShell3D R = 3 * (M * gridShell3D R) := by ring
    refine ⟨R, hR, ?_, ?_⟩ <;> omega

end HyperbolicInteractionNetsAndPebbling
end Vibe

end
