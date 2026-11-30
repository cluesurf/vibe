import Vibe.CuspGrowth
import Vibe.Compute.Associative3434
import Vibe.Compute.Lumpability
import Vibe.Compute.Boundary
import Vibe.MultiBodyPersistence3434
import Vibe.HolographicCodeExt
import Vibe.FockBeat
import Vibe.Frontier9QualiaIndependence
import Mathlib.Analysis.SpecialFunctions.Log.Basic
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.BigOperators.Group.Finset.Basic
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Data.Fintype.BigOperators
import Mathlib.Data.Fintype.Card
import Mathlib.Data.Set.Card
import Mathlib.Logic.Equiv.Defs
import Mathlib.Tactic.Ring
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity

/-!
# Vibe Theory: Multiscale Hierarchies, Encapsulated Hoisting, Polycentric Hyperbolic Federations & Maximal Architecture Bounds

Lean `4.35.0` + Mathlib `v4.35.0` formal verification suite establishing eight Tier-A structural
theorems governing multiscale modeling, nested organization (particles, atoms, molecules, cells,
selves/minds, collectives, and polycentric hyperbolic federations), and rigorous possibility and
impossibility bounds for maximal architectures on `{3,4,3,4}`:

1. **`Vibe.Multiscale.thm_ms_rg_tower_error_composition`**:
   Finite-height renormalization tower `(X_k, dist_k, step_k, proj_k, L_k, δ_k)` with inductive
   cumulative commutation defect bound `δ_tower(K) = ∑_{j=0}^{K-1} (∏_{m=j+1}^{K-1} L_m) δ_j`,
   additive non-expansive bound (`L_k ≤ 1`), exact `0`-defect closure bridged to
   `Vibe.Compute.thm_lump_iff_no_conflict`, and direct link to the protected `[[24, 1, 8]]_3`
   holographic code distance (`Vibe.thm_hce_bulk23_exact_distance_8`).
2. **`Vibe.Multiscale.thm_ms_causal_emergence_and_downward_compatibilism`**:
   Finite-channel effective information (`EI = Determinism - Degeneracy = H(E_D) - ⟨H_row⟩`),
   exact Hoel-Jansma scale-apportioning telescoping sum `∑_{k=0}^{K-1} Δ_k = I_K - I_0`, and an
   explicit 3-scale lumped witness (`Fin 4 → Fin 3 → Fin 2`) embedded inside a bijective reversible
   micro-dynamics (`Fin 4 × Fin 4`) exhibiting strictly positive unique causal contribution at both
   meso (`Δ_meso = (1/12) ln(3^21 / 2^32) > 0`) and macro (`Δ_macro = (1/3) ln(32 / 27) > 0`)
   scales without violating micro-determinism or micro-reversibility.
3. **`Vibe.Multiscale.thm_ms_autopoietic_markov_blanket_open_sink`**:
   Exact Markov-blanket `(I, S, A, E)` conditional-independence factorization
   `P(i, e | b) = P(i | b) P(e | b)`, direct bridges to `Vibe.Compute.thm_cmp_closed_box_no_repair`,
   `Vibe.Compute.thm_cmp_landauer_export`, and
   `Vibe.MultiBodyPersistence.thm_mbp_active_building_open_sink_necessity`, ternary Landauer
   export `ΔS_sink ≥ ΔI * ln 3`, closed-box `T`-cycle repair impossibility (`ΔS_sink = 0`), and
   exact linear sink-budget necessity and sufficiency (`C_sink ≥ T δ ln 3`).
4. **`Vibe.Multiscale.thm_ms_encapsulated_hoisting_nonassoc_and_escrow`**:
   Lawful categorical coarse-graining lenses (`get`/`put` obeying GetPut/PutGet/PutPut with exact
   associative composition), explicit `Fin 3` encapsulated blanket counterexample proving
   non-associativity `hoist(hoist(A, B), C) ≠ hoist(A, hoist(B, C))` when intermediate blankets
   filter non-commuting channels, and the Escrow / Commuting-Interface theorem restoring exact
   associativity, idempotent boundary closure, and lossless channel composition.
5. **`Vibe.Multiscale.thm_ms_hyperbolic_binding_vs_euclidean_horizon`**:
   Bridged directly to `Vibe.CuspGrowth.thm_cusp_growth_ge_18`, proving that `{3,4,3,4}` integrates
   at least `18^R` docks in causal round-trip latency `2 R` (logarithmic `O(log N)` in volume),
   contrasted against the `d`-dimensional Euclidean polynomial horizon lower bound
   `R ≥ (N / C)^(1/d) - 1`, together with an explicit crossover radius `R₀` beyond which
   hyperbolic capacity strictly dominates any fixed cubic polynomial `C (R + 1)^3`.
6. **`Vibe.Multiscale.thm_ms_bandwidth_cap_forces_polycentric_federation`**:
   Linked to `{3,4,3,4}` 24-cell connectivity (`ballShell 1 = 24`), proving that a monolithic
   single-hub architecture coordinating `N > 24` independent sub-agents suffers mandatory backlog
   `≥ N - 24` per beat and ingestion latency `≥ ⌈N / 24⌉`, whereas a balanced `b`-ary polycentric
   federation tree (`2 ≤ b ≤ 23`) achieves `O(log_b N)` coordination depth with degree `≤ 24` at
   every node (`12,167`-agent witness: `6` beats vs `507` beats).
7. **`Vibe.Multiscale.thm_ms_maximal_architecture_bounds`**:
   Rigorous Tier-A bounds on any bounded or cosmic-scale super-self inside a discrete causal
   reversible universe: Ashby/pigeonhole incompleteness (`|S| < |Ω|` precludes injective
   representation, forcing lossy abstraction), conservation-preserving and light-cone-bounded
   evolution bridged directly to `Vibe.thm_fock_charge_conservation_all_time` and
   `Vibe.thm_fock_lieb_robinson_light_cone`, and constructive existence of a verified 7-tier
   scale-separated parameter tuple with additive RG closure, positive Landauer sink export, and
   exact logarithmic hyperbolic latency.
8. **`Vibe.Multiscale.thm_ms_epistemic_tier_and_qualia_quarantine`**:
   Bridged to `Vibe.Frontier9.thm_f9_qi_hard_problem_independence_theorem` and
   `Vibe.Frontier9.thm_f9_qi_bridge_axiom_uniqueness_under_calibration`, proving that no purely
   structural multiscale theory, regardless of tier depth `K`, integration `Φ`, or hyperbolic
   radius `R`, logically entails subjective phenomenology, valence polarity, or personal deity
   (nor refutes personal deity) without explicit external bridge axioms, enforcing a clean
   Tier A / Tier B / Tier C boundary.

Zero `sorry`, zero `axiom`, zero `native_decide`, zero `unsafe`, zero `implemented_by`,
zero `open Classical`.
-/

set_option autoImplicit false

namespace Vibe

namespace Multiscale

/-! ## Elementary Shared Helpers -/

private theorem ms_sum_range_telescope (f : ℕ → ℝ) (K : ℕ) :
    (∑ k ∈ Finset.range K, (f (k + 1) - f k)) = f K - f 0 := by
  induction K with
  | zero =>
    rw [Finset.sum_range_zero]
    ring
  | succ m ih =>
    rw [Finset.sum_range_succ, ih]
    ring

private theorem ms_sum_range_const (c : ℝ) (T : ℕ) :
    (∑ _t ∈ Finset.range T, c) = (T : ℝ) * c := by
  induction T with
  | zero =>
    rw [Finset.sum_range_zero, Nat.cast_zero, zero_mul]
  | succ m ih =>
    rw [Finset.sum_range_succ, ih, Nat.cast_succ]
    ring

private theorem ms_log_pow (x : ℝ) (hx : 0 < x) (n : ℕ) :
    Real.log (x ^ n) = (n : ℝ) * Real.log x := by
  induction n with
  | zero =>
    rw [pow_zero, Real.log_one, Nat.cast_zero, zero_mul]
  | succ m ih =>
    rw [pow_succ, Real.log_mul (ne_of_gt (pow_pos hx m)) (ne_of_gt hx), ih, Nat.cast_succ]
    ring

private theorem ms_exp_le_exp {a b : ℝ} (h : a ≤ b) : Real.exp a ≤ Real.exp b := by
  rcases lt_or_eq_of_le h with hlt | rfl
  · exact le_of_lt (Real.exp_lt_exp.mpr hlt)
  · exact le_refl _

private theorem ms_exp_pow (a : ℝ) (n : ℕ) : Real.exp a ^ n = Real.exp ((n : ℝ) * a) := by
  induction n with
  | zero =>
    rw [pow_zero, Nat.cast_zero, zero_mul, Real.exp_zero]
  | succ m ih =>
    rw [pow_succ, ih, ← Real.exp_add, Nat.cast_succ]
    congr 1
    ring

private theorem ms_nat_cast_pow (b : ℕ) : ∀ k : ℕ, ((b ^ k : ℕ) : ℝ) = (b : ℝ) ^ k
  | 0 => by rw [Nat.pow_zero, pow_zero, Nat.cast_one]
  | k + 1 => by rw [Nat.pow_succ, pow_succ, Nat.cast_mul, ms_nat_cast_pow b k]

private theorem ms_le_pow_nat (b : ℕ) (hb : 2 ≤ b) : ∀ n : ℕ, n < b ^ n := by
  intro n
  induction n with
  | zero =>
    rw [Nat.pow_zero]
    omega
  | succ k ih =>
    rw [Nat.pow_succ]
    have hPos : 1 ≤ b ^ k := Nat.one_le_pow k b (by omega)
    have h2 : 2 * b ^ k ≤ b ^ k * b := by
      rw [Nat.mul_comm]
      exact Nat.mul_le_mul_right (b ^ k) hb
    omega

private theorem ms_exists_log_radius_aux (b : ℕ) (hb : 2 ≤ b) (N : ℝ) (hN : 1 ≤ N) :
    ∀ k : ℕ, N ≤ (b : ℝ) ^ k →
      ∃ R : ℕ, R ≤ k ∧ N ≤ (b : ℝ) ^ R ∧ (R : ℝ) ≤ Real.log N / Real.log (b : ℝ) + 1 := by
  have hbGt1 : (1 : ℝ) < (b : ℝ) := by exact_mod_cast (by omega : 1 < b)
  have hbPos : (0 : ℝ) < (b : ℝ) := by linarith
  have hLogBPos : 0 < Real.log (b : ℝ) := Real.log_pos hbGt1
  intro k
  induction k with
  | zero =>
    intro hLe
    refine ⟨0, le_refl 0, hLe, ?_⟩
    have hLogN : 0 ≤ Real.log N := by
      rw [← Real.log_one]
      exact Real.log_le_log (by norm_num) hN
    have hDivNn : 0 ≤ Real.log N / Real.log (b : ℝ) := div_nonneg hLogN (le_of_lt hLogBPos)
    rw [Nat.cast_zero]
    linarith
  | succ m ih =>
    intro hLe
    rcases le_or_gt N ((b : ℝ) ^ m) with hSmall | hBig
    · obtain ⟨R, hRm, hNR, hLogR⟩ := ih hSmall
      exact ⟨R, Nat.le_succ_of_le hRm, hNR, hLogR⟩
    · refine ⟨m + 1, le_refl (m + 1), hLe, ?_⟩
      have hPowPos : 0 < (b : ℝ) ^ m := pow_pos hbPos m
      have hLogLe : Real.log ((b : ℝ) ^ m) ≤ Real.log N :=
        Real.log_le_log hPowPos (le_of_lt hBig)
      rw [ms_log_pow (b : ℝ) hbPos m] at hLogLe
      have hmLe : (m : ℝ) ≤ Real.log N / Real.log (b : ℝ) :=
        (le_div_iff₀ hLogBPos).mpr hLogLe
      rw [Nat.cast_succ]
      linarith

private theorem ms_exists_log_radius (b : ℕ) (hb : 2 ≤ b) (N : ℝ) (hN : 1 ≤ N) :
    ∃ R : ℕ, N ≤ (b : ℝ) ^ R ∧ (R : ℝ) ≤ Real.log N / Real.log (b : ℝ) + 1 := by
  obtain ⟨k, hk⟩ := exists_nat_gt N
  have hKlt : k < b ^ k := ms_le_pow_nat b hb k
  have hKltR : (k : ℝ) < ((b ^ k : ℕ) : ℝ) := by exact_mod_cast hKlt
  rw [ms_nat_cast_pow] at hKltR
  have hNLe : N ≤ (b : ℝ) ^ k := le_of_lt (lt_trans hk hKltR)
  obtain ⟨R, _, hNR, hLogR⟩ := ms_exists_log_radius_aux b hb N hN k hNLe
  exact ⟨R, hNR, hLogR⟩


/-! ## Section 1: Multiscale RG Tower Error Composition & Protected Subspace Closure -/

/-- A finite-height renormalization tower `(X_0, X_1, ...)` equipped with tier pseudo-metrics
    `dist k`, tier dynamics `step k`, coarse-graining maps `proj k : X_k → X_{k+1}`,
    Lipschitz stability constants `lip k ≥ 0`, and per-tier commutation defects `defect k ≥ 0`. -/
structure RGTower where
  space : ℕ → Type
  dist : ∀ k, space k → space k → ℝ
  dist_self : ∀ k x, dist k x x = 0
  dist_nonneg : ∀ k x y, 0 ≤ dist k x y
  dist_triangle : ∀ k x y z, dist k x z ≤ dist k x y + dist k y z
  step : ∀ k, space k → space k
  proj : ∀ k, space k → space (k + 1)
  lip : ℕ → ℝ
  lip_nonneg : ∀ k, 0 ≤ lip k
  defect : ℕ → ℝ
  defect_nonneg : ∀ k, 0 ≤ defect k
  proj_lip : ∀ k x y, dist (k + 1) (proj k x) (proj k y) ≤ lip k * dist k x y
  step_defect : ∀ k x, dist (k + 1) (proj k (step k x)) (step (k + 1) (proj k x)) ≤ defect k

/-- Composed `K`-tier coarse-graining projection `π_{K-1} ∘ ... ∘ π_0 : X_0 → X_K`. -/
def RGTower.composeProj (T : RGTower) : (K : ℕ) → T.space 0 → T.space K
  | 0, x => x
  | K + 1, x => T.proj K (T.composeProj K x)

/-- Exact cumulative commutation defect budget `δ_tower(K)`:
    `δ_tower(0) = 0`, `δ_tower(K + 1) = L_K * δ_tower(K) + δ_K`. -/
def RGTower.cumDefect (T : RGTower) : ℕ → ℝ
  | 0 => 0
  | K + 1 => T.lip K * T.cumDefect K + T.defect K

/-- Suffix Lipschitz amplification factor `∏_{m = j + 1}^{K - 1} L_m` propagating tier-`j`
    commutation defect up to tier `K`. -/
def RGTower.ampFactor (T : RGTower) (j : ℕ) : ℕ → ℝ
  | 0 => 1
  | K + 1 => if j < K then T.lip K * T.ampFactor j K else 1

private theorem rgTower_cumDefect_nonneg (T : RGTower) (K : ℕ) : 0 ≤ T.cumDefect K := by
  induction K with
  | zero => exact le_refl 0
  | succ m ih => exact add_nonneg (mul_nonneg (T.lip_nonneg m) ih) (T.defect_nonneg m)

private theorem rgTower_cumDefect_eq_sum (T : RGTower) (K : ℕ) :
    T.cumDefect K = ∑ j ∈ Finset.range K, T.ampFactor j K * T.defect j := by
  induction K with
  | zero =>
    unfold RGTower.cumDefect
    rw [Finset.sum_range_zero]
  | succ m ih =>
    change T.lip m * T.cumDefect m + T.defect m =
      ∑ j ∈ Finset.range (m + 1), T.ampFactor j (m + 1) * T.defect j
    rw [Finset.sum_range_succ]
    have hLast : T.ampFactor m (m + 1) = 1 := by
      unfold RGTower.ampFactor
      rw [if_neg (Nat.lt_irrefl m)]
    have hPrev :
        ∑ j ∈ Finset.range m, T.ampFactor j (m + 1) * T.defect j =
          T.lip m * ∑ j ∈ Finset.range m, T.ampFactor j m * T.defect j := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun j hj => ?_
      have hjLt : j < m := Finset.mem_range.mp hj
      change (if j < m then T.lip m * T.ampFactor j m else 1) * T.defect j =
        T.lip m * (T.ampFactor j m * T.defect j)
      rw [if_pos hjLt]
      ring
    rw [hLast, one_mul, hPrev, ← ih]

private theorem rgTower_error_bound (T : RGTower) (K : ℕ) (x : T.space 0) :
    T.dist K (T.composeProj K (T.step 0 x)) (T.step K (T.composeProj K x)) ≤ T.cumDefect K := by
  induction K with
  | zero =>
    exact le_of_eq (T.dist_self 0 (T.step 0 x))
  | succ m ih =>
    change T.dist (m + 1) (T.proj m (T.composeProj m (T.step 0 x)))
      (T.step (m + 1) (T.proj m (T.composeProj m x))) ≤ T.lip m * T.cumDefect m + T.defect m
    have hTri := T.dist_triangle (m + 1)
      (T.proj m (T.composeProj m (T.step 0 x)))
      (T.proj m (T.step m (T.composeProj m x)))
      (T.step (m + 1) (T.proj m (T.composeProj m x)))
    have hLip := T.proj_lip m (T.composeProj m (T.step 0 x)) (T.step m (T.composeProj m x))
    have hDef := T.step_defect m (T.composeProj m x)
    have hMul : T.lip m * T.dist m (T.composeProj m (T.step 0 x)) (T.step m (T.composeProj m x)) ≤
        T.lip m * T.cumDefect m := by
      have hProd : 0 ≤ T.lip m * (T.cumDefect m -
          T.dist m (T.composeProj m (T.step 0 x)) (T.step m (T.composeProj m x))) :=
        mul_nonneg (T.lip_nonneg m) (sub_nonneg.mpr ih)
      rw [mul_sub] at hProd
      linarith
    linarith

private theorem rgTower_cumDefect_nonexpansive (T : RGTower) (hLip : ∀ k, T.lip k ≤ 1) (K : ℕ) :
    T.cumDefect K ≤ ∑ j ∈ Finset.range K, T.defect j := by
  induction K with
  | zero =>
    exact le_of_eq (Finset.sum_range_zero T.defect).symm
  | succ m ih =>
    change T.lip m * T.cumDefect m + T.defect m ≤ ∑ j ∈ Finset.range (m + 1), T.defect j
    rw [Finset.sum_range_succ]
    have hNonneg := rgTower_cumDefect_nonneg T m
    have hStep : T.lip m * T.cumDefect m ≤ T.cumDefect m := by
      have hProd : 0 ≤ (1 - T.lip m) * T.cumDefect m :=
        mul_nonneg (sub_nonneg.mpr (hLip m)) hNonneg
      rw [sub_mul, one_mul] at hProd
      linarith
    linarith

private theorem rgTower_cumDefect_zero (T : RGTower) (hZero : ∀ k, T.defect k = 0) (K : ℕ) :
    T.cumDefect K = 0 := by
  induction K with
  | zero => rfl
  | succ m ih =>
    change T.lip m * T.cumDefect m + T.defect m = 0
    rw [ih, hZero m]
    ring

/-- Headline Theorem 1 (Exact Multiscale RG Tower Error Composition & Protected Subspace Closure):
    1. For ANY `RGTower` `T`, height `K : ℕ`, and microstate `x : T.space 0`:
       `0 ≤ T.cumDefect K`, `T.cumDefect K = ∑_{j=0}^{K-1} ampFactor(j, K) * δ_j`, and
       `dist_K(π_{K-1} ∘ ... ∘ π_0 (U_0 x), U_K (π_{K-1} ∘ ... ∘ π_0 x)) ≤ T.cumDefect K`.
    2. When every RG projection is non-expansive (`∀ k, L_k ≤ 1`), defects accumulate at most
       additively (`T.cumDefect K ≤ ∑_{j=0}^{K-1} δ_j`).
    3. Protected subspace closure: when every tier has zero commutation defect (`∀ k, δ_k = 0`),
       `T.cumDefect K = 0`, and whenever `dist_K` separates points, composed coarse-graining
       commutes identically with `U_0`, satisfies `Vibe.Compute.Lumpable (T.step 0) 1`, and is
       conflict-free via `Vibe.Compute.thm_lump_iff_no_conflict`.
    4. Direct bridge to the `{3,4,3,4}` single-dock protected code subspace (`[[24, 1, 8]]_3` via
       `Vibe.thm_hce_bulk23_exact_distance_8`): every non-trivial logical operator in
       `hcBulk23^⊥ \ hcBulk23` has Pauli weight `≥ 8`, realized by canonical dual weight-8
       witnesses `hcXLWt8, hcZLWt8` with `⟨hcXLWt8, hcZLWt8⟩_ω = 1`. -/
theorem thm_ms_rg_tower_error_composition :
    (∀ (T : RGTower) (K : ℕ) (x : T.space 0),
      0 ≤ T.cumDefect K ∧
      T.cumDefect K = ∑ j ∈ Finset.range K, T.ampFactor j K * T.defect j ∧
      T.dist K (T.composeProj K (T.step 0 x)) (T.step K (T.composeProj K x)) ≤ T.cumDefect K) ∧
    (∀ (T : RGTower), (∀ k, T.lip k ≤ 1) →
      ∀ K : ℕ, T.cumDefect K ≤ ∑ j ∈ Finset.range K, T.defect j) ∧
    (∀ (T : RGTower), (∀ k, T.defect k = 0) →
      ∀ K : ℕ,
        T.cumDefect K = 0 ∧
        ((∀ u v : T.space K, T.dist K u v = 0 → u = v) →
          (∀ x : T.space 0, T.composeProj K (T.step 0 x) = T.step K (T.composeProj K x)) ∧
          Vibe.Compute.Lumpable (T.step 0) 1 (T.composeProj K) ∧
          (∀ x y : T.space 0, T.composeProj K x = T.composeProj K y →
            T.composeProj K (T.step 0 x) = T.composeProj K (T.step 0 y)))) ∧
    ((∀ L : HcVec48, (∀ i : Fin 23, hcSymp48 (hcBulk23 i) L = 0) → ¬ hcInSpan hcBulk23 L →
        hcPauliWeight L ≥ 8) ∧
     hcPauliWeight hcXLWt8 = 8 ∧ hcPauliWeight hcZLWt8 = 8 ∧
     hcSymp48 hcXLWt8 hcZLWt8 = 1) := by
  refine ⟨fun T K x => ⟨rgTower_cumDefect_nonneg T K, rgTower_cumDefect_eq_sum T K,
      rgTower_error_bound T K x⟩,
    fun T hLip K => rgTower_cumDefect_nonexpansive T hLip K,
    ?_,
    ⟨thm_hce_bulk23_exact_distance_8.1,
     thm_hce_bulk23_exact_distance_8.2.2.1,
     thm_hce_bulk23_exact_distance_8.2.2.2.1,
     thm_hce_bulk23_exact_distance_8.2.2.2.2.2.2⟩⟩
  intro T hZero K
  have hCum0 := rgTower_cumDefect_zero T hZero K
  refine ⟨hCum0, fun hSep => ?_⟩
  have hComm : ∀ x : T.space 0, T.composeProj K (T.step 0 x) = T.step K (T.composeProj K x) := by
    intro x
    have hLe := rgTower_error_bound T K x
    rw [hCum0] at hLe
    have hGe := T.dist_nonneg K (T.composeProj K (T.step 0 x)) (T.step K (T.composeProj K x))
    exact hSep _ _ (le_antisymm hLe hGe)
  have hLump : Vibe.Compute.Lumpable (T.step 0) 1 (T.composeProj K) :=
    ⟨T.step K, fun x => hComm x⟩
  have hNoConf := (Vibe.Compute.thm_lump_iff_no_conflict (T.step 0) 1 (T.composeProj K)).mp hLump
  exact ⟨hComm, hLump, hNoConf⟩


/-! ## Section 2: Causal Emergence 2.0 Scale Apportioning & Downward Compatibilism -/

/-- Continuous information kernel `p ln p` with `0 ln 0 = 0`. -/
noncomputable def xlogx (p : ℝ) : ℝ :=
  if p = 0 then 0 else p * Real.log p

/-- Row Shannon entropy `H(M(i, ·)) = - ∑_j xlogx (M i j)` in nats. -/
noncomputable def rowEntropy {n : ℕ} (M : Fin n → Fin n → ℝ) (i : Fin n) : ℝ :=
  -(∑ j : Fin n, xlogx (M i j))

/-- Mean row entropy (indeterminism) across uniform interventions. -/
noncomputable def meanRowEntropy {n : ℕ} (M : Fin n → Fin n → ℝ) : ℝ :=
  (∑ i : Fin n, rowEntropy M i) / (n : ℝ)

/-- Average effect distribution `E_D(j) = (1 / n) ∑_i M(i, j)` under uniform interventions. -/
noncomputable def effectDist {n : ℕ} (M : Fin n → Fin n → ℝ) (j : Fin n) : ℝ :=
  (∑ i : Fin n, M i j) / (n : ℝ)

/-- Entropy of the intervention effect distribution `H(E_D)`. -/
noncomputable def effectEntropy {n : ℕ} (M : Fin n → Fin n → ℝ) : ℝ :=
  -(∑ j : Fin n, xlogx (effectDist M j))

/-- Hoel determinism `ln n - ⟨H(M(i, ·))⟩`. -/
noncomputable def channelDeterminism {n : ℕ} (M : Fin n → Fin n → ℝ) : ℝ :=
  Real.log (n : ℝ) - meanRowEntropy M

/-- Hoel degeneracy `ln n - H(E_D)`. -/
noncomputable def channelDegeneracy {n : ℕ} (M : Fin n → Fin n → ℝ) : ℝ :=
  Real.log (n : ℝ) - effectEntropy M

/-- Hoel effective information `EI(M) = Determinism(M) - Degeneracy(M)`. -/
noncomputable def effectiveInfo {n : ℕ} (M : Fin n → Fin n → ℝ) : ℝ :=
  channelDeterminism M - channelDegeneracy M

/-- Concrete 4-state micro transition map: `{0, 1, 2} ↦ 3`, `3 ↦ 0`. -/
def ceMicroMap (x : Fin 4) : Fin 4 :=
  if x.val = 3 then ⟨0, by decide⟩ else ⟨3, by decide⟩

/-- Concrete 3-state meso transition map: `{0, 1} ↦ 2`, `2 ↦ 0`. -/
def ceMesoMap (x : Fin 3) : Fin 3 :=
  if x.val = 2 then ⟨0, by decide⟩ else ⟨2, by decide⟩

/-- Concrete 2-state macro NOT-gate transition map: `0 ↔ 1`. -/
def ceMacroMap (x : Fin 2) : Fin 2 :=
  if x.val = 0 then ⟨1, by decide⟩ else ⟨0, by decide⟩

/-- Exact lumpable coarse-graining `Fin 4 → Fin 3`: `{0, 1} ↦ 0`, `2 ↦ 1`, `3 ↦ 2`. -/
def ceProj43 (x : Fin 4) : Fin 3 :=
  if x.val ≤ 1 then ⟨0, by decide⟩ else if x.val = 2 then ⟨1, by decide⟩ else ⟨2, by decide⟩

/-- Exact lumpable coarse-graining `Fin 3 → Fin 2`: `{0, 1} ↦ 0`, `2 ↦ 1`. -/
def ceProj32 (x : Fin 3) : Fin 2 :=
  if x.val ≤ 1 then ⟨0, by decide⟩ else ⟨1, by decide⟩

/-- Deterministic Markov channel induced by `ceMicroMap` on `Fin 4`. -/
def ceMat4 (i j : Fin 4) : ℝ := if ceMicroMap i = j then 1 else 0

/-- Deterministic Markov channel induced by `ceMesoMap` on `Fin 3`. -/
def ceMat3 (i j : Fin 3) : ℝ := if ceMesoMap i = j then 1 else 0

/-- Deterministic Markov channel induced by `ceMacroMap` on `Fin 2`. -/
def ceMat2 (i j : Fin 2) : ℝ := if ceMacroMap i = j then 1 else 0

/-- Exact reversible bijective micro-plus-bath dynamics on `Fin 4 × Fin 4` embedding `ceMicroMap`
    on every fresh-bath state `(s, 0)`. -/
def ceRevMicro (p : Fin 4 × Fin 4) : Fin 4 × Fin 4 :=
  (⟨((ceMicroMap p.1).val + p.2.val) % 4, Nat.mod_lt _ (by decide)⟩, p.1)

/-- Exact two-sided inverse of `ceRevMicro`. -/
def ceRevMicroInv (q : Fin 4 × Fin 4) : Fin 4 × Fin 4 :=
  (q.2, ⟨(q.1.val + 4 - (ceMicroMap q.2).val) % 4, Nat.mod_lt _ (by decide)⟩)

private theorem xlogx_zero : xlogx 0 = 0 := by
  unfold xlogx
  rw [if_pos rfl]

private theorem xlogx_one : xlogx 1 = 0 := by
  unfold xlogx
  rw [if_neg (by norm_num), Real.log_one, mul_zero]

private theorem xlogx_ne_zero {p : ℝ} (hp : p ≠ 0) : xlogx p = p * Real.log p := by
  unfold xlogx
  rw [if_neg hp]

private theorem detChannel_rowEntropy_zero {n : ℕ} (f : Fin n → Fin n) (i : Fin n) :
    rowEntropy (fun a b => if f a = b then (1 : ℝ) else 0) i = 0 := by
  unfold rowEntropy
  have hZero : ∑ j : Fin n, xlogx (if f i = j then (1 : ℝ) else 0) = 0 := by
    refine Finset.sum_eq_zero fun j _ => ?_
    by_cases h : f i = j
    · rw [if_pos h, xlogx_one]
    · rw [if_neg h, xlogx_zero]
  rw [hZero, neg_zero]

private theorem detChannel_meanRowEntropy_zero {n : ℕ} (f : Fin n → Fin n) :
    meanRowEntropy (fun a b => if f a = b then (1 : ℝ) else 0) = 0 := by
  unfold meanRowEntropy
  have hSum : ∑ i : Fin n, rowEntropy (fun a b => if f a = b then (1 : ℝ) else 0) i = 0 :=
    Finset.sum_eq_zero fun i _ => detChannel_rowEntropy_zero f i
  rw [hSum, zero_div]

private theorem ceMat4_eff_vals :
    effectDist ceMat4 0 = 1 / 4 ∧
    effectDist ceMat4 1 = 0 ∧
    effectDist ceMat4 2 = 0 ∧
    effectDist ceMat4 3 = 3 / 4 := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · unfold effectDist
    rw [Fin.sum_univ_four]
    have h0 : ceMat4 0 0 = 0 := by unfold ceMat4; exact if_neg (by decide)
    have h1 : ceMat4 1 0 = 0 := by unfold ceMat4; exact if_neg (by decide)
    have h2 : ceMat4 2 0 = 0 := by unfold ceMat4; exact if_neg (by decide)
    have h3 : ceMat4 3 0 = 1 := by unfold ceMat4; exact if_pos (by decide)
    rw [h0, h1, h2, h3]
    norm_num
  · unfold effectDist
    rw [Fin.sum_univ_four]
    have h0 : ceMat4 0 1 = 0 := by unfold ceMat4; exact if_neg (by decide)
    have h1 : ceMat4 1 1 = 0 := by unfold ceMat4; exact if_neg (by decide)
    have h2 : ceMat4 2 1 = 0 := by unfold ceMat4; exact if_neg (by decide)
    have h3 : ceMat4 3 1 = 0 := by unfold ceMat4; exact if_neg (by decide)
    rw [h0, h1, h2, h3]
    norm_num
  · unfold effectDist
    rw [Fin.sum_univ_four]
    have h0 : ceMat4 0 2 = 0 := by unfold ceMat4; exact if_neg (by decide)
    have h1 : ceMat4 1 2 = 0 := by unfold ceMat4; exact if_neg (by decide)
    have h2 : ceMat4 2 2 = 0 := by unfold ceMat4; exact if_neg (by decide)
    have h3 : ceMat4 3 2 = 0 := by unfold ceMat4; exact if_neg (by decide)
    rw [h0, h1, h2, h3]
    norm_num
  · unfold effectDist
    rw [Fin.sum_univ_four]
    have h0 : ceMat4 0 3 = 1 := by unfold ceMat4; exact if_pos (by decide)
    have h1 : ceMat4 1 3 = 1 := by unfold ceMat4; exact if_pos (by decide)
    have h2 : ceMat4 2 3 = 1 := by unfold ceMat4; exact if_pos (by decide)
    have h3 : ceMat4 3 3 = 0 := by unfold ceMat4; exact if_neg (by decide)
    rw [h0, h1, h2, h3]
    norm_num

private theorem ceMat3_eff_vals :
    effectDist ceMat3 0 = 1 / 3 ∧
    effectDist ceMat3 1 = 0 ∧
    effectDist ceMat3 2 = 2 / 3 := by
  refine ⟨?_, ?_, ?_⟩
  · unfold effectDist
    rw [Fin.sum_univ_three]
    have h0 : ceMat3 0 0 = 0 := by unfold ceMat3; exact if_neg (by decide)
    have h1 : ceMat3 1 0 = 0 := by unfold ceMat3; exact if_neg (by decide)
    have h2 : ceMat3 2 0 = 1 := by unfold ceMat3; exact if_pos (by decide)
    rw [h0, h1, h2]
    norm_num
  · unfold effectDist
    rw [Fin.sum_univ_three]
    have h0 : ceMat3 0 1 = 0 := by unfold ceMat3; exact if_neg (by decide)
    have h1 : ceMat3 1 1 = 0 := by unfold ceMat3; exact if_neg (by decide)
    have h2 : ceMat3 2 1 = 0 := by unfold ceMat3; exact if_neg (by decide)
    rw [h0, h1, h2]
    norm_num
  · unfold effectDist
    rw [Fin.sum_univ_three]
    have h0 : ceMat3 0 2 = 1 := by unfold ceMat3; exact if_pos (by decide)
    have h1 : ceMat3 1 2 = 1 := by unfold ceMat3; exact if_pos (by decide)
    have h2 : ceMat3 2 2 = 0 := by unfold ceMat3; exact if_neg (by decide)
    rw [h0, h1, h2]
    norm_num

private theorem ceMat2_eff_vals :
    effectDist ceMat2 0 = 1 / 2 ∧
    effectDist ceMat2 1 = 1 / 2 := by
  refine ⟨?_, ?_⟩
  · unfold effectDist
    rw [Fin.sum_univ_two]
    have h0 : ceMat2 0 0 = 0 := by unfold ceMat2; exact if_neg (by decide)
    have h1 : ceMat2 1 0 = 1 := by unfold ceMat2; exact if_pos (by decide)
    rw [h0, h1]
    norm_num
  · unfold effectDist
    rw [Fin.sum_univ_two]
    have h0 : ceMat2 0 1 = 1 := by unfold ceMat2; exact if_pos (by decide)
    have h1 : ceMat2 1 1 = 0 := by unfold ceMat2; exact if_neg (by decide)
    rw [h0, h1]
    norm_num

private theorem ceMat4_ei :
    effectiveInfo ceMat4 = 2 * Real.log 2 - (3 / 4 : ℝ) * Real.log 3 := by
  have hMean : meanRowEntropy ceMat4 = 0 := detChannel_meanRowEntropy_zero ceMicroMap
  have hLog4 : Real.log (4 : ℝ) = 2 * Real.log 2 := by
    have h4 : (4 : ℝ) = (2 : ℝ) ^ 2 := by norm_num
    rw [h4, ms_log_pow 2 (by norm_num) 2, Nat.cast_ofNat]
  have hLog14 : Real.log (1 / 4 : ℝ) = -(2 * Real.log 2) := by
    rw [one_div, Real.log_inv, hLog4]
  have hLog34 : Real.log (3 / 4 : ℝ) = Real.log 3 - 2 * Real.log 2 := by
    rw [Real.log_div (by norm_num) (by norm_num), hLog4]
  have hEff : effectEntropy ceMat4 = 2 * Real.log 2 - (3 / 4 : ℝ) * Real.log 3 := by
    unfold effectEntropy
    rw [Fin.sum_univ_four, ceMat4_eff_vals.1, ceMat4_eff_vals.2.1,
        ceMat4_eff_vals.2.2.1, ceMat4_eff_vals.2.2.2,
        xlogx_zero, xlogx_ne_zero (by norm_num : (1 / 4 : ℝ) ≠ 0),
        xlogx_ne_zero (by norm_num : (3 / 4 : ℝ) ≠ 0),
        hLog14, hLog34]
    ring
  unfold effectiveInfo channelDeterminism channelDegeneracy
  rw [hMean, hEff]
  ring

private theorem ceMat3_ei :
    effectiveInfo ceMat3 = Real.log 3 - (2 / 3 : ℝ) * Real.log 2 := by
  have hMean : meanRowEntropy ceMat3 = 0 := detChannel_meanRowEntropy_zero ceMesoMap
  have hLog13 : Real.log (1 / 3 : ℝ) = -Real.log 3 := by
    rw [one_div, Real.log_inv]
  have hLog23 : Real.log (2 / 3 : ℝ) = Real.log 2 - Real.log 3 :=
    Real.log_div (by norm_num) (by norm_num)
  have hEff : effectEntropy ceMat3 = Real.log 3 - (2 / 3 : ℝ) * Real.log 2 := by
    unfold effectEntropy
    rw [Fin.sum_univ_three, ceMat3_eff_vals.1, ceMat3_eff_vals.2.1, ceMat3_eff_vals.2.2,
        xlogx_zero, xlogx_ne_zero (by norm_num : (1 / 3 : ℝ) ≠ 0),
        xlogx_ne_zero (by norm_num : (2 / 3 : ℝ) ≠ 0),
        hLog13, hLog23]
    ring
  unfold effectiveInfo channelDeterminism channelDegeneracy
  rw [hMean, hEff]
  ring

private theorem ceMat2_ei : effectiveInfo ceMat2 = Real.log 2 := by
  have hMean : meanRowEntropy ceMat2 = 0 := detChannel_meanRowEntropy_zero ceMacroMap
  have hLog12 : Real.log (1 / 2 : ℝ) = -Real.log 2 := by
    rw [one_div, Real.log_inv]
  have hEff : effectEntropy ceMat2 = Real.log 2 := by
    unfold effectEntropy
    rw [Fin.sum_univ_two, ceMat2_eff_vals.1, ceMat2_eff_vals.2,
        xlogx_ne_zero (by norm_num : (1 / 2 : ℝ) ≠ 0), hLog12]
    ring
  unfold effectiveInfo channelDeterminism channelDegeneracy
  rw [hMean, hEff]
  ring

/-- Headline Theorem 2 (Causal Emergence 2.0 Scale Apportioning & Downward Compatibilism):
    1. Exact algebraic identity `EI(M) = Determinism(M) - Degeneracy(M) = H(E_D) - ⟨H_row⟩` for
       every finite channel `M : Fin n → Fin n → ℝ`.
    2. Exact Hoel-Jansma scale-apportioning telescopic sum `∑_{k=0}^{K-1} (I_{k+1} - I_k) = I_K - I_0`
       for every `(K + 1)`-scale causal hierarchy.
    3. Constructive 3-tier channel witness `(ceMat4, ceMat3, ceMat2)` with exact lumpable
       projections `(ceProj43, ceProj32)` embedded inside the bijective reversible micro-plus-bath
       map `ceRevMicro : Fin 4 × Fin 4 → Fin 4 × Fin 4`:
       - `ceRevMicro` is strictly bijective and reproduces `ceMicroMap` on every fresh-bath state,
       - `ceProj43` and `ceProj32` commute identically with the deterministic tier dynamics,
       - strictly positive unique causal contribution coexists across BOTH meso and macro scales:
         `Δ_meso = EI(ceMat3) - EI(ceMat4) = (1/12) ln(3^21 / 2^32) > 0`,
         `Δ_macro = EI(ceMat2) - EI(ceMat3) = (1/3) ln(32 / 27) > 0`,
         and total gain `Δ_meso + Δ_macro = EI(ceMat2) - EI(ceMat4) = (1/4) ln(27 / 16) > 0`. -/
theorem thm_ms_causal_emergence_and_downward_compatibilism :
    (∀ {n : ℕ} (M : Fin n → Fin n → ℝ),
      effectiveInfo M = channelDeterminism M - channelDegeneracy M ∧
      effectiveInfo M = effectEntropy M - meanRowEntropy M) ∧
    (∀ (I : ℕ → ℝ) (K : ℕ),
      (∑ k ∈ Finset.range K, (I (k + 1) - I k)) = I K - I 0) ∧
    (Function.Bijective ceRevMicro ∧
     (∀ s : Fin 4, (ceRevMicro (s, ⟨0, by decide⟩)).1 = ceMicroMap s) ∧
     (∀ x : Fin 4, ceProj43 (ceMicroMap x) = ceMesoMap (ceProj43 x)) ∧
     (∀ y : Fin 3, ceProj32 (ceMesoMap y) = ceMacroMap (ceProj32 y)) ∧
     effectiveInfo ceMat4 = 2 * Real.log 2 - (3 / 4 : ℝ) * Real.log 3 ∧
     effectiveInfo ceMat3 = Real.log 3 - (2 / 3 : ℝ) * Real.log 2 ∧
     effectiveInfo ceMat2 = Real.log 2 ∧
     effectiveInfo ceMat3 - effectiveInfo ceMat4 =
       (1 / 12 : ℝ) * Real.log ((3 : ℝ) ^ 21 / (2 : ℝ) ^ 32) ∧
     0 < effectiveInfo ceMat3 - effectiveInfo ceMat4 ∧
     effectiveInfo ceMat2 - effectiveInfo ceMat3 =
       (1 / 3 : ℝ) * Real.log (32 / 27 : ℝ) ∧
     0 < effectiveInfo ceMat2 - effectiveInfo ceMat3 ∧
     effectiveInfo ceMat2 - effectiveInfo ceMat4 =
       (1 / 4 : ℝ) * Real.log (27 / 16 : ℝ) ∧
     0 < effectiveInfo ceMat2 - effectiveInfo ceMat4) := by
  have hBij : Function.Bijective ceRevMicro := by
    have hL : ∀ p : Fin 4 × Fin 4, ceRevMicroInv (ceRevMicro p) = p := by
      rintro ⟨a, b⟩
      revert a b
      decide
    have hR : ∀ q : Fin 4 × Fin 4, ceRevMicro (ceRevMicroInv q) = q := by
      rintro ⟨a, b⟩
      revert a b
      decide
    refine ⟨fun _ _ h => by have := congrArg ceRevMicroInv h; rw [hL, hL] at this; exact this,
      fun b => ⟨ceRevMicroInv b, hR b⟩⟩
  have hMesoEq : effectiveInfo ceMat3 - effectiveInfo ceMat4 =
      (1 / 12 : ℝ) * Real.log ((3 : ℝ) ^ 21 / (2 : ℝ) ^ 32) := by
    have hRatio : Real.log ((3 : ℝ) ^ 21 / (2 : ℝ) ^ 32) = 21 * Real.log 3 - 32 * Real.log 2 := by
      rw [Real.log_div (ne_of_gt (pow_pos (by norm_num) 21))
            (ne_of_gt (pow_pos (by norm_num) 32)),
          ms_log_pow 3 (by norm_num) 21, ms_log_pow 2 (by norm_num) 32,
          Nat.cast_ofNat, Nat.cast_ofNat]
    rw [ceMat3_ei, ceMat4_ei, hRatio]
    ring
  have hMesoPos : 0 < effectiveInfo ceMat3 - effectiveInfo ceMat4 := by
    rw [hMesoEq]
    exact mul_pos (by norm_num) (Real.log_pos (by norm_num))
  have hMacroEq : effectiveInfo ceMat2 - effectiveInfo ceMat3 =
      (1 / 3 : ℝ) * Real.log (32 / 27 : ℝ) := by
    have hRatio : Real.log (32 / 27 : ℝ) = 5 * Real.log 2 - 3 * Real.log 3 := by
      have h32 : (32 : ℝ) = (2 : ℝ) ^ 5 := by norm_num
      have h27 : (27 : ℝ) = (3 : ℝ) ^ 3 := by norm_num
      rw [Real.log_div (by norm_num) (by norm_num), h32, h27,
          ms_log_pow 2 (by norm_num) 5, ms_log_pow 3 (by norm_num) 3,
          Nat.cast_ofNat, Nat.cast_ofNat]
    rw [ceMat2_ei, ceMat3_ei, hRatio]
    ring
  have hMacroPos : 0 < effectiveInfo ceMat2 - effectiveInfo ceMat3 := by
    rw [hMacroEq]
    exact mul_pos (by norm_num) (Real.log_pos (by norm_num))
  have hTotEq : effectiveInfo ceMat2 - effectiveInfo ceMat4 =
      (1 / 4 : ℝ) * Real.log (27 / 16 : ℝ) := by
    have hRatio : Real.log (27 / 16 : ℝ) = 3 * Real.log 3 - 4 * Real.log 2 := by
      have h27 : (27 : ℝ) = (3 : ℝ) ^ 3 := by norm_num
      have h16 : (16 : ℝ) = (2 : ℝ) ^ 4 := by norm_num
      rw [Real.log_div (by norm_num) (by norm_num), h27, h16,
          ms_log_pow 3 (by norm_num) 3, ms_log_pow 2 (by norm_num) 4,
          Nat.cast_ofNat, Nat.cast_ofNat]
    rw [ceMat2_ei, ceMat4_ei, hRatio]
    ring
  have hTotPos : 0 < effectiveInfo ceMat2 - effectiveInfo ceMat4 := by
    rw [hTotEq]
    exact mul_pos (by norm_num) (Real.log_pos (by norm_num))
  refine ⟨fun _ => ⟨rfl, by unfold effectiveInfo channelDeterminism channelDegeneracy; ring⟩,
    ms_sum_range_telescope,
    ⟨hBij, by decide, by decide, by decide,
     ceMat4_ei, ceMat3_ei, ceMat2_ei,
     hMesoEq, hMesoPos, hMacroEq, hMacroPos, hTotEq, hTotPos⟩⟩


/-! ## Section 3: Autopoietic Markov Blanket & Open-Sink Landauer Necessity -/

/-- Blanket marginal `P(b) = ∑_{i, e} P(i, b, e)` for a partition `(I, S, A, E)` with `B = S × A`. -/
def mbBlanketMarg {I S A E : Type} [Fintype I] [Fintype E]
    (P : I → S × A → E → ℝ) (b : S × A) : ℝ :=
  ∑ i : I, ∑ e : E, P i b e

/-- Internal-blanket joint marginal `P(i, b) = ∑_e P(i, b, e)`. -/
def mbIntJoint {I S A E : Type} [Fintype E]
    (P : I → S × A → E → ℝ) (i : I) (b : S × A) : ℝ :=
  ∑ e : E, P i b e

/-- External-blanket joint marginal `P(b, e) = ∑_i P(i, b, e)`. -/
def mbExtJoint {I S A E : Type} [Fintype I]
    (P : I → S × A → E → ℝ) (b : S × A) (e : E) : ℝ :=
  ∑ i : I, P i b e

/-- Exact Markov-blanket conditional independence `P(i, b, e) P(b) = P(i, b) P(b, e)`. -/
def HasMarkovBlanket {I S A E : Type} [Fintype I] [Fintype E]
    (P : I → S × A → E → ℝ) : Prop :=
  ∀ (i : I) (b : S × A) (e : E),
    P i b e * mbBlanketMarg P b = mbIntJoint P i b * mbExtJoint P b e

/-- Headline Theorem 3 (Markov Blanket Conditional Independence & Open-Sink Autopoietic Viability):
    1. Exact Markov-blanket conditional-independence factorization `P(i, e | b) = P(i | b) P(e | b)`
       whenever `P(b) > 0`, plus constructive sufficiency of any conditionally factorized product
       kernel `P(i, b, e) = pB(b) pI(b, i) pE(b, e)`.
    2. Direct bridge to `Vibe.Compute.thm_cmp_closed_box_no_repair` and
       `Vibe.MultiBodyPersistence.thm_mbp_active_building_open_sink_necessity`: in any finite
       closed reversible box, a perturbed trajectory never meets the unperturbed trajectory at any
       round `t` and returns to itself in finite time `P > 0`, and no bijection strictly contracts
       every distinct pair.
    3. Direct bridge to `Vibe.Compute.thm_cmp_landauer_export`: full repair of `3^k` distinct hits
       onto `x0` on region `B` forces `3^k` distinct exterior states (`ln(3^k) = k ln 3` nats).
    4. Exact `T`-cycle open-sink entropy balance (`ΔS_int + ΔS_sink ≥ 0`, `ΔS_int = -ΔI ln 3`):
       cumulative export satisfies `∑_{t<T} ΔS_sink t ≥ (∑_{t<T} ΔI t) ln 3`, repair is strictly
       impossible in a closed box (`ΔS_sink = 0`) for any `T ≥ 1` with positive error load `δ > 0`,
       and a total sink budget `C_sink` achieves `T`-cycle repair at constant load `δ > 0`
       if and only if `C_sink ≥ T δ ln 3`. -/
theorem thm_ms_autopoietic_markov_blanket_open_sink :
    (∀ {I S A E : Type} [Fintype I] [Fintype E] (P : I → S × A → E → ℝ),
      HasMarkovBlanket P →
      ∀ (i : I) (b : S × A) (e : E), 0 < mbBlanketMarg P b →
        P i b e / mbBlanketMarg P b =
          (mbIntJoint P i b / mbBlanketMarg P b) * (mbExtJoint P b e / mbBlanketMarg P b)) ∧
    (∀ {I S A E : Type} [Fintype I] [Fintype E]
      (pB : S × A → ℝ) (pI : S × A → I → ℝ) (pE : S × A → E → ℝ),
      (∀ b, ∑ i : I, pI b i = 1) →
      (∀ b, ∑ e : E, pE b e = 1) →
      HasMarkovBlanket (fun i b e => pB b * pI b i * pE b e)) ∧
    (∀ {V : Type} [DecidableEq V] [Finite V]
      (F : Equiv.Perm Pair) (s : Vibe.Compute.Schedule V)
      (x y : Vibe.Compute.Config V), x ≠ y →
      (∀ t : ℕ, (Vibe.Compute.round F s)^[t] y ≠ (Vibe.Compute.round F s)^[t] x) ∧
      (∃ P : ℕ, 0 < P ∧ (Vibe.Compute.round F s)^[P] y = y)) ∧
    (∀ {n : ℕ}, 2 ≤ n → ∀ (d : Fin n → Fin n → Int), MsFinMetric d →
      ∀ (f : Fin n → Fin n),
      (∀ x y, f x = f y → x = y) → (∀ y, ∃ x, f x = y) →
      ¬ ∀ x y, x ≠ y → d (f x) (f y) < d x y) ∧
    (∀ {V : Type} [DecidableEq V] (F : Equiv.Perm Pair) (s : Vibe.Compute.Schedule V)
      (B : Set V) (S : Finset (Vibe.Compute.Config V)) (T k : ℕ)
      (x0 : Vibe.Compute.Config V),
      S.card = 3 ^ k →
      (∀ y ∈ S, ∀ v ∈ B, (Vibe.Compute.round F s)^[T] y v = (Vibe.Compute.round F s)^[T] x0 v) →
      ((fun y => Vibe.Compute.exterior B ((Vibe.Compute.round F s)^[T] y)) '' ↑S).ncard = 3 ^ k ∧
      Real.log ((((fun y => Vibe.Compute.exterior B ((Vibe.Compute.round F s)^[T] y)) '' ↑S).ncard
        : ℕ) : ℝ) = (k : ℝ) * Real.log 3) ∧
    ((∀ (T : ℕ) (dI dSink : ℕ → ℝ),
      (∀ t < T, -(dI t * Real.log 3) + dSink t ≥ 0) →
      (∑ t ∈ Finset.range T, dI t) * Real.log 3 ≤ ∑ t ∈ Finset.range T, dSink t) ∧
     (∀ (T : ℕ) (δ : ℝ) (dI dSink : ℕ → ℝ),
      1 ≤ T → 0 < δ → (∀ t < T, δ ≤ dI t) → (∀ t < T, dSink t = 0) →
      ¬ (∀ t < T, -(dI t * Real.log 3) + dSink t ≥ 0)) ∧
     (∀ (T : ℕ) (δ C_sink : ℝ),
      (∃ dSink : ℕ → ℝ,
        (∀ t < T, -(δ * Real.log 3) + dSink t ≥ 0) ∧
        (∑ t ∈ Finset.range T, dSink t) ≤ C_sink) ↔
      (T : ℝ) * δ * Real.log 3 ≤ C_sink)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ⟨?_, ?_, ?_⟩⟩
  · intro _ _ _ _ _ _ P hMB i b e hPos
    have hNe : mbBlanketMarg P b ≠ 0 := ne_of_gt hPos
    have hEq := hMB i b e
    rw [div_eq_mul_inv, div_eq_mul_inv, div_eq_mul_inv]
    calc P i b e * (mbBlanketMarg P b)⁻¹
        = (P i b e * mbBlanketMarg P b) * (mbBlanketMarg P b)⁻¹ * (mbBlanketMarg P b)⁻¹ := by
            rw [mul_assoc (P i b e), mul_inv_cancel₀ hNe, mul_one]
      _ = (mbIntJoint P i b * mbExtJoint P b e) * (mbBlanketMarg P b)⁻¹ * (mbBlanketMarg P b)⁻¹ := by
            rw [hEq]
      _ = (mbIntJoint P i b * (mbBlanketMarg P b)⁻¹) * (mbExtJoint P b e * (mbBlanketMarg P b)⁻¹) := by
            ring
  · intro I _ _ E _ _ pB pI pE hI hE i b e
    have hInt : mbIntJoint (fun i' b' e' => pB b' * pI b' i' * pE b' e') i b = pB b * pI b i := by
      unfold mbIntJoint
      rw [← Finset.mul_sum, hE b, mul_one]
    have hExt : mbExtJoint (fun i' b' e' => pB b' * pI b' i' * pE b' e') b e = pB b * pE b e := by
      unfold mbExtJoint
      have hRew : (∑ i' : I, pB b * pI b i' * pE b e) =
          ∑ i' : I, (pB b * pE b e) * pI b i' :=
        Finset.sum_congr rfl fun _ _ => by ring
      rw [hRew, ← Finset.mul_sum, hI b, mul_one]
    have hMarg : mbBlanketMarg (fun i' b' e' => pB b' * pI b' i' * pE b' e') b = pB b := by
      unfold mbBlanketMarg
      have hStep : (∑ i' : I, ∑ e' : E, pB b * pI b i' * pE b e') =
          ∑ i' : I, pB b * pI b i' :=
        Finset.sum_congr rfl fun i' _ => by rw [← Finset.mul_sum, hE b, mul_one]
      rw [hStep, ← Finset.mul_sum, hI b, mul_one]
    rw [hInt, hExt, hMarg]
    ring
  · intro _ _ _ F s x y hxy
    have h := Vibe.Compute.thm_cmp_closed_box_no_repair F s x y hxy
    exact ⟨h.1, h.2.1⟩
  · intro _ hn d hd f hinj hsurj
    exact (Vibe.MultiBodyPersistence.thm_mbp_active_building_open_sink_necessity.1
      hn d hd f hinj hsurj).1
  · intro _ _ F s B S T k x0 hCard hRep
    have hExp := ((Vibe.Compute.thm_cmp_landauer_export F s B S T).2.1 x0 hRep).2
    rw [hCard] at hExp
    refine ⟨hExp, ?_⟩
    rw [hExp, ms_nat_cast_pow, Nat.cast_ofNat, ms_log_pow 3 (by norm_num) k]
  · intro _ _ _ hBal
    rw [Finset.sum_mul]
    refine Finset.sum_le_sum fun t ht => ?_
    have hStep := hBal t (Finset.mem_range.mp ht)
    linarith
  · intro T δ dI _ hT hδ hLoad hClosed hBal
    have h0 : 0 < T := by omega
    have hBal0 := hBal 0 h0
    rw [hClosed 0 h0] at hBal0
    have hLog3 : 0 < Real.log 3 := Real.log_pos (by norm_num)
    have hProd : 0 < δ * Real.log 3 := mul_pos hδ hLog3
    have hLe : δ * Real.log 3 ≤ dI 0 * Real.log 3 := by
      have hDiff : 0 ≤ (dI 0 - δ) * Real.log 3 :=
        mul_nonneg (sub_nonneg.mpr (hLoad 0 h0)) (le_of_lt hLog3)
      rw [sub_mul] at hDiff
      linarith
    linarith
  · intro T δ _
    constructor
    · rintro ⟨dSink, hBal, hBud⟩
      have hSum : (∑ _t ∈ Finset.range T, δ) * Real.log 3 ≤ ∑ t ∈ Finset.range T, dSink t := by
        rw [Finset.sum_mul]
        refine Finset.sum_le_sum fun t ht => ?_
        have hStep := hBal t (Finset.mem_range.mp ht)
        linarith
      rw [ms_sum_range_const] at hSum
      linarith
    · intro hBudget
      refine ⟨fun _ => δ * Real.log 3, fun _ _ => by linarith, ?_⟩
      rw [ms_sum_range_const, ← mul_assoc]
      exact hBudget


/-! ## Section 4: Categorical Lenses, Non-Associative Encapsulated Hoisting & Escrow Closure -/

/-- Lawful categorical coarse-graining lens (`get`/`put` optic) linking micro space `X` to
    macro space `Y` and obeying GetPut, PutGet, and PutPut. -/
structure CoarseLens (X Y : Type) where
  get : X → Y
  put : X → Y → X
  get_put : ∀ x y, get (put x y) = y
  put_get : ∀ x, put x (get x) = x
  put_put : ∀ x y₁ y₂, put (put x y₁) y₂ = put x y₂

/-- Sequential composition of lawful coarse-graining lenses. -/
def CoarseLens.comp {X Y Z : Type} (L₁ : CoarseLens X Y) (L₂ : CoarseLens Y Z) :
    CoarseLens X Z where
  get x := L₂.get (L₁.get x)
  put x z := L₁.put x (L₂.put (L₁.get x) z)
  get_put x z := by
    rw [L₁.get_put, L₂.get_put]
  put_get x := by
    rw [L₂.put_get, L₁.put_get]
  put_put x z₁ z₂ := by
    rw [L₁.get_put, L₂.put_put, L₁.put_put]

/-- Encapsulated boundary blanket over shared channel space `S`:
    - `act : S → S` is the internal channel transfer,
    - `gate : S → S` is the boundary channel filter/projection applied during encapsulation. -/
structure ChannelBlanket (S : Type) where
  act : S → S
  gate : S → S

/-- Encapsulated hoisting of two blankets `A` and `B`: couples `A` then `B` and filters the
    resulting boundary channel through `B.gate ∘ A.gate`. -/
def hoistBlanket {S : Type} (A B : ChannelBlanket S) : ChannelBlanket S where
  act s := B.gate (A.gate (B.act (A.act s)))
  gate s := B.gate (A.gate s)

private theorem channelBlanket_ext {S : Type} {A B : ChannelBlanket S}
    (hAct : A.act = B.act) (hGate : A.gate = B.gate) : A = B := by
  cases A
  cases B
  simp only at hAct hGate
  subst hAct hGate
  rfl

/-- Cyclic 3-channel shift `0 ↦ 1 ↦ 2 ↦ 0` on `Fin 3`. -/
def shift3 (x : Fin 3) : Fin 3 :=
  if x.val = 0 then ⟨1, by decide⟩ else if x.val = 1 then ⟨2, by decide⟩ else ⟨0, by decide⟩

/-- Idempotent boundary filter collapsing channel `1 ↦ 0` while preserving `0` and `2`. -/
def gateB3 (x : Fin 3) : Fin 3 :=
  if x.val = 2 then ⟨2, by decide⟩ else ⟨0, by decide⟩

/-- Idempotent boundary filter collapsing channel `1 ↦ 2` while preserving `0` and `2`. -/
def gateC3 (x : Fin 3) : Fin 3 :=
  if x.val = 0 then ⟨0, by decide⟩ else ⟨2, by decide⟩

def ceBlanketA : ChannelBlanket (Fin 3) := ⟨id, id⟩
def ceBlanketB : ChannelBlanket (Fin 3) := ⟨shift3, gateB3⟩
def ceBlanketC : ChannelBlanket (Fin 3) := ⟨shift3, gateC3⟩

/-- Headline Theorem 4 (Categorical Lenses, Non-Associative Encapsulated Hoisting & Escrow Closure):
    1. Lawful `CoarseLens` composition satisfies GetPut, PutGet, PutPut, and exact categorical
       associativity `(L₁.comp L₂).comp L₃ = L₁.comp (L₂.comp L₃)`.
    2. Explicit `Fin 3` non-associativity counterexample `(ceBlanketA, ceBlanketB, ceBlanketC)`:
       every individual boundary gate is idempotent (`π² = π`), intermediate boundary projections
       fail to commute (`gateB3 (gateC3 1) = 2 ≠ 0 = gateC3 (gateB3 1)`), and left-vs-right
       encapsulated hoisting disagree strictly on channel `0` (`0 ≠ 2`), proving
       `hoistBlanket (hoistBlanket A B) C ≠ hoistBlanket A (hoistBlanket B C)`.
    3. Escrow / Commuting-Interface Closure Theorem: whenever boundary projections are idempotent,
       commute pairwise (`π_A ∘ π_B = π_B ∘ π_A`, etc.), and outer transfer `C.act` commutes with
       the escrowed inner interface projections `π_A, π_B`, encapsulated hoisting is strictly
       associative (`hoist(hoist(A, B), C) = hoist(A, hoist(B, C))`), equals the lossless composed
       boundary transfer `π_C ∘ π_B ∘ π_A ∘ C.act ∘ B.act ∘ A.act`, and preserves gate idempotence. -/
theorem thm_ms_encapsulated_hoisting_nonassoc_and_escrow :
    (∀ {W X Y Z : Type} (L₁ : CoarseLens W X) (L₂ : CoarseLens X Y) (L₃ : CoarseLens Y Z),
      (L₁.comp L₂).comp L₃ = L₁.comp (L₂.comp L₃)) ∧
    ((∀ s : Fin 3, ceBlanketA.gate (ceBlanketA.gate s) = ceBlanketA.gate s) ∧
     (∀ s : Fin 3, ceBlanketB.gate (ceBlanketB.gate s) = ceBlanketB.gate s) ∧
     (∀ s : Fin 3, ceBlanketC.gate (ceBlanketC.gate s) = ceBlanketC.gate s) ∧
     ceBlanketB.gate (ceBlanketC.gate ⟨1, by decide⟩) ≠
       ceBlanketC.gate (ceBlanketB.gate ⟨1, by decide⟩) ∧
     (hoistBlanket (hoistBlanket ceBlanketA ceBlanketB) ceBlanketC).act ⟨0, by decide⟩ = ⟨0, by decide⟩ ∧
     (hoistBlanket ceBlanketA (hoistBlanket ceBlanketB ceBlanketC)).act ⟨0, by decide⟩ = ⟨2, by decide⟩ ∧
     hoistBlanket (hoistBlanket ceBlanketA ceBlanketB) ceBlanketC ≠
       hoistBlanket ceBlanketA (hoistBlanket ceBlanketB ceBlanketC)) ∧
    (∀ {S : Type} (A B C : ChannelBlanket S),
      (∀ s, A.gate (A.gate s) = A.gate s) →
      (∀ s, B.gate (B.gate s) = B.gate s) →
      (∀ s, C.gate (C.gate s) = C.gate s) →
      (∀ s, A.gate (B.gate s) = B.gate (A.gate s)) →
      (∀ s, A.gate (C.gate s) = C.gate (A.gate s)) →
      (∀ s, B.gate (C.gate s) = C.gate (B.gate s)) →
      (∀ s, C.act (A.gate s) = A.gate (C.act s)) →
      (∀ s, C.act (B.gate s) = B.gate (C.act s)) →
      hoistBlanket (hoistBlanket A B) C = hoistBlanket A (hoistBlanket B C) ∧
      (∀ s, (hoistBlanket (hoistBlanket A B) C).act s =
        C.gate (B.gate (A.gate (C.act (B.act (A.act s)))))) ∧
      (∀ s, (hoistBlanket (hoistBlanket A B) C).gate
        ((hoistBlanket (hoistBlanket A B) C).gate s) =
        (hoistBlanket (hoistBlanket A B) C).gate s)) := by
  have hLHS0 :
      (hoistBlanket (hoistBlanket ceBlanketA ceBlanketB) ceBlanketC).act ⟨0, by decide⟩ =
        ⟨0, by decide⟩ := by decide
  have hRHS0 :
      (hoistBlanket ceBlanketA (hoistBlanket ceBlanketB ceBlanketC)).act ⟨0, by decide⟩ =
        ⟨2, by decide⟩ := by decide
  have hNonAssoc :
      hoistBlanket (hoistBlanket ceBlanketA ceBlanketB) ceBlanketC ≠
        hoistBlanket ceBlanketA (hoistBlanket ceBlanketB ceBlanketC) := by
    intro hEq
    have h0 := congrFun (congrArg ChannelBlanket.act hEq) ⟨0, by decide⟩
    rw [hLHS0, hRHS0] at h0
    exact (by decide : (⟨0, by decide⟩ : Fin 3) ≠ ⟨2, by decide⟩) h0
  refine ⟨fun _ _ _ => rfl,
    ⟨by decide, by decide, by decide, by decide, hLHS0, hRHS0, hNonAssoc⟩, ?_⟩
  intro S A B C hIdA hIdB hIdC hAB hAC hBC hCA hCB
  have hActL : ∀ s : S,
      (hoistBlanket (hoistBlanket A B) C).act s =
        C.gate (B.gate (A.gate (C.act (B.act (A.act s))))) := by
    intro s
    let x := B.act (A.act s)
    change C.gate (B.gate (A.gate (C.act (B.gate (A.gate x))))) =
      C.gate (B.gate (A.gate (C.act x)))
    calc C.gate (B.gate (A.gate (C.act (B.gate (A.gate x)))))
        = C.gate (B.gate (A.gate (B.gate (C.act (A.gate x))))) := by rw [hCB]
      _ = C.gate (B.gate (A.gate (B.gate (A.gate (C.act x))))) := by rw [hCA]
      _ = C.gate (B.gate (B.gate (A.gate (A.gate (C.act x))))) := by rw [hAB (A.gate (C.act x))]
      _ = C.gate (B.gate (B.gate (A.gate (C.act x)))) := by rw [hIdA (C.act x)]
      _ = C.gate (B.gate (A.gate (C.act x))) := by rw [hIdB (A.gate (C.act x))]
  have hActR : ∀ s : S,
      (hoistBlanket A (hoistBlanket B C)).act s =
        C.gate (B.gate (A.gate (C.act (B.act (A.act s))))) := by
    intro s
    let x := B.act (A.act s)
    change C.gate (B.gate (A.gate (C.gate (B.gate (C.act x))))) =
      C.gate (B.gate (A.gate (C.act x)))
    calc C.gate (B.gate (A.gate (C.gate (B.gate (C.act x)))))
        = C.gate (B.gate (C.gate (A.gate (B.gate (C.act x))))) := by rw [hAC (B.gate (C.act x))]
      _ = C.gate (C.gate (B.gate (A.gate (B.gate (C.act x))))) := by rw [hBC (A.gate (B.gate (C.act x)))]
      _ = C.gate (B.gate (A.gate (B.gate (C.act x)))) := by rw [hIdC (B.gate (A.gate (B.gate (C.act x))))]
      _ = C.gate (B.gate (B.gate (A.gate (C.act x)))) := by rw [hAB (C.act x)]
      _ = C.gate (B.gate (A.gate (C.act x))) := by rw [hIdB (A.gate (C.act x))]
  have hAssoc : hoistBlanket (hoistBlanket A B) C = hoistBlanket A (hoistBlanket B C) := by
    refine channelBlanket_ext ?_ rfl
    funext s
    exact (hActL s).trans (hActR s).symm
  have hGateIdem : ∀ s : S,
      (hoistBlanket (hoistBlanket A B) C).gate
        ((hoistBlanket (hoistBlanket A B) C).gate s) =
      (hoistBlanket (hoistBlanket A B) C).gate s := by
    intro s
    change C.gate (B.gate (A.gate (C.gate (B.gate (A.gate s))))) = C.gate (B.gate (A.gate s))
    calc C.gate (B.gate (A.gate (C.gate (B.gate (A.gate s)))))
        = C.gate (B.gate (C.gate (A.gate (B.gate (A.gate s))))) := by rw [hAC]
      _ = C.gate (C.gate (B.gate (A.gate (B.gate (A.gate s))))) := by rw [hBC]
      _ = C.gate (B.gate (A.gate (B.gate (A.gate s)))) := by rw [hIdC]
      _ = C.gate (B.gate (B.gate (A.gate (A.gate s)))) := by rw [hAB (A.gate s)]
      _ = C.gate (B.gate (B.gate (A.gate s))) := by rw [hIdA s]
      _ = C.gate (B.gate (A.gate s)) := by rw [hIdB (A.gate s)]
  exact ⟨hAssoc, hActL, hGateIdem⟩


/-! ## Section 5: Hyperbolic `O(log N)` Binding Advantage vs Euclidean `N^(1/d)` Horizon -/

/-- Exact real `d`-th root `x^(1/d) = exp(ln x / d)` for positive `x : ℝ` and `d ≥ 1`. -/
noncomputable def realNthRoot (x : ℝ) (d : ℕ) : ℝ :=
  Real.exp (Real.log x / (d : ℝ))

/-- Euclidean `d`-dimensional polynomial volume envelope `C * (R + 1)^d`. -/
def euclidVolBound (C : ℝ) (d : ℕ) (R : ℝ) : ℝ :=
  C * (R + 1) ^ d

private theorem realNthRoot_pow_eq (x : ℝ) (hx : 0 < x) (d : ℕ) (hd : 1 ≤ d) :
    realNthRoot x d ^ d = x := by
  unfold realNthRoot
  rw [ms_exp_pow]
  have hdPos : (0 : ℝ) < (d : ℝ) := by exact_mod_cast (by omega : 0 < d)
  have hdNe : (d : ℝ) ≠ 0 := ne_of_gt hdPos
  have hCancel : (d : ℝ) * (Real.log x / (d : ℝ)) = Real.log x :=
    mul_div_cancel₀ (Real.log x) hdNe
  rw [hCancel, Real.exp_log hx]

private theorem cube_le_pow9_of_pos : ∀ R : ℕ, 1 ≤ R → (R + 1) ^ 3 ≤ 9 ^ R := by
  intro R hR
  induction R with
  | zero => omega
  | succ k ih =>
    by_cases hk : k = 0
    · subst hk
      decide
    · have hPrev := ih (by omega)
      have hLin : k + 2 ≤ 2 * (k + 1) := by omega
      have hCube : (k + 2) ^ 3 ≤ 8 * (k + 1) ^ 3 := by
        calc (k + 2) ^ 3
            ≤ (2 * (k + 1)) ^ 3 := Nat.pow_le_pow_left hLin 3
          _ = 2 ^ 3 * (k + 1) ^ 3 := Nat.mul_pow 2 (k + 1) 3
          _ = 8 * (k + 1) ^ 3 := rfl
      have hPow9 : 9 ^ (k + 1) = 9 * 9 ^ k := by
        rw [Nat.pow_succ, Nat.mul_comm]
      change (k + 2) ^ 3 ≤ 9 ^ (k + 1)
      omega

private theorem nat_cubic_crossover (C R : ℕ) (hR : C + 1 ≤ R) :
    C * (R + 1) ^ 3 < 18 ^ R := by
  have hCube : (R + 1) ^ 3 ≤ 9 ^ R := cube_le_pow9_of_pos R (by omega)
  have hPow2 : R < 2 ^ R := ms_le_pow_nat 2 (by decide) R
  have hC1 : C + 1 ≤ 2 ^ R := by omega
  have hPos3 : 1 ≤ (R + 1) ^ 3 := Nat.one_le_pow 3 (R + 1) (by omega)
  have hStep1 : C * (R + 1) ^ 3 + (R + 1) ^ 3 ≤ 2 ^ R * (R + 1) ^ 3 := by
    have hMul := Nat.mul_le_mul_right ((R + 1) ^ 3) hC1
    rw [Nat.add_mul, Nat.one_mul] at hMul
    exact hMul
  have hStep2 : 2 ^ R * (R + 1) ^ 3 ≤ 2 ^ R * 9 ^ R := Nat.mul_le_mul_left (2 ^ R) hCube
  have h18 : 2 ^ R * 9 ^ R = 18 ^ R := (Nat.mul_pow 2 9 R).symm
  omega

/-- Headline Theorem 5 (Hyperbolic `O(log N)` Binding Advantage vs Euclidean `N^(1/d)` Bottleneck):
    Bridged directly to `Vibe.CuspGrowth.thm_cusp_growth_ge_18` and
    `Vibe.Compute.Associative3434.thm_asc_hyperbolic_capacity_and_log_diameter`:
    1. On `{3,4,3,4}`, every causal radius `R` integrates at least `18^R ≤ cuspShell R ≤ cuspBallCapacity R`
       docks within round-trip latency `2 R`, and every target volume `N ≥ 1` fits inside a radius
       `R` with logarithmic round-trip latency `2 R ≤ 2 * (ln N / ln 18 + 1)`.
    2. In any `d`-dimensional Euclidean polynomial-volume lattice (`V(R) ≤ C (R + 1)^d`, `d ≥ 1`,
       `C > 0`), integrating `N > 0` constituents forces radius `R ≥ (N / C)^(1/d) - 1` and
       round-trip latency `2 R ≥ 2 ((N / C)^(1/d) - 1)` (where `realNthRoot (N / C) d ^ d = N / C`).
    3. Explicit cubic crossover theorem: for EVERY `C : ℕ` and EVERY `R ≥ C + 1`,
       `C * (R + 1)^3 < 18^R ≤ cuspShell R ≤ cuspBallCapacity R`; and for EVERY real `C > 0`,
       there exists `R₀ : ℕ` such that `euclidVolBound C 3 R < 18^R ≤ cuspBallCapacity R` for all
       `R ≥ R₀`, with concrete `C = 1` witnesses at `R = 1, 2, 3`. -/
theorem thm_ms_hyperbolic_binding_vs_euclidean_horizon :
    ((cuspShell 0 = 1 ∧ ∀ R : ℕ, 18 * cuspShell R ≤ cuspShell (R + 1)) ∧
     (∀ R : ℕ, 18 ^ R ≤ cuspShell R ∧
       cuspShell R ≤ Vibe.Compute.Associative3434.cuspBallCapacity R) ∧
     (∀ N : ℝ, 1 ≤ N →
       ∃ R : ℕ, N ≤ (Vibe.Compute.Associative3434.cuspBallCapacity R : ℝ) ∧
         2 * (R : ℝ) ≤ 2 * (Real.log N / Real.log 18 + 1))) ∧
    (∀ (d : ℕ) (C N R : ℝ), 1 ≤ d → 0 < C → 0 < N → 0 ≤ R →
      N ≤ euclidVolBound C d R →
      realNthRoot (N / C) d ^ d = N / C ∧
      realNthRoot (N / C) d - 1 ≤ R ∧
      2 * (realNthRoot (N / C) d - 1) ≤ 2 * R) ∧
    ((∀ (C R : ℕ), C + 1 ≤ R →
      C * (R + 1) ^ 3 < 18 ^ R ∧
      C * (R + 1) ^ 3 < cuspShell R ∧
      C * (R + 1) ^ 3 < Vibe.Compute.Associative3434.cuspBallCapacity R) ∧
     (∀ C : ℝ, 0 < C → ∃ R₀ : ℕ, ∀ R : ℕ, R₀ ≤ R →
       euclidVolBound C 3 (R : ℝ) < (18 : ℝ) ^ R ∧
       euclidVolBound C 3 (R : ℝ) < (Vibe.Compute.Associative3434.cuspBallCapacity R : ℝ)) ∧
     ((1 + 1) ^ 3 < 18 ^ 1 ∧ (2 + 1) ^ 3 < 18 ^ 2 ∧ (3 + 1) ^ 3 < 18 ^ 3)) := by
  have hShellLeBall : ∀ R : ℕ, cuspShell R ≤ Vibe.Compute.Associative3434.cuspBallCapacity R := by
    intro R
    cases R with
    | zero => exact Nat.le_refl _
    | succ k =>
      change cuspShell (k + 1) ≤
        Vibe.Compute.Associative3434.cuspBallCapacity k + cuspShell (k + 1)
      omega
  refine ⟨⟨thm_cusp_growth_ge_18,
      fun R => ⟨thm_unconditional_cusp_shell_exp R, hShellLeBall R⟩, ?_⟩,
    ?_, ⟨?_, ?_, by decide⟩⟩
  · intro N hN
    obtain ⟨R, hNR, hLogR⟩ := ms_exists_log_radius 18 (by decide) N hN
    rw [Nat.cast_ofNat] at hNR hLogR
    have hCapNat : 18 ^ R ≤ Vibe.Compute.Associative3434.cuspBallCapacity R :=
      Nat.le_trans (thm_unconditional_cusp_shell_exp R) (hShellLeBall R)
    have hCapR : (18 : ℝ) ^ R ≤ (Vibe.Compute.Associative3434.cuspBallCapacity R : ℝ) := by
      have hCast : ((18 ^ R : ℕ) : ℝ) ≤ (Vibe.Compute.Associative3434.cuspBallCapacity R : ℝ) := by
        exact_mod_cast hCapNat
      rw [ms_nat_cast_pow, Nat.cast_ofNat] at hCast
      exact hCast
    exact ⟨R, le_trans hNR hCapR, by linarith⟩
  · intro d C N R hd hC hN hR hVol
    have hRatioPos : 0 < N / C := div_pos hN hC
    have hRatioLe : N / C ≤ (R + 1) ^ d := by
      rw [div_le_iff₀ hC, mul_comm]
      exact hVol
    have hLogLe : Real.log (N / C) ≤ (d : ℝ) * Real.log (R + 1) := by
      rw [← ms_log_pow (R + 1) (by linarith) d]
      exact Real.log_le_log hRatioPos hRatioLe
    have hdPos : (0 : ℝ) < (d : ℝ) := by exact_mod_cast (by omega : 0 < d)
    have hDivLe : Real.log (N / C) / (d : ℝ) ≤ Real.log (R + 1) := by
      rw [div_le_iff₀ hdPos, mul_comm]
      exact hLogLe
    have hRootLe : realNthRoot (N / C) d ≤ R + 1 := by
      unfold realNthRoot
      calc Real.exp (Real.log (N / C) / (d : ℝ))
          ≤ Real.exp (Real.log (R + 1)) := ms_exp_le_exp hDivLe
        _ = R + 1 := Real.exp_log (by linarith)
    exact ⟨realNthRoot_pow_eq (N / C) hRatioPos d hd, by linarith, by linarith⟩
  · intro C R hR
    have h1 := nat_cubic_crossover C R hR
    have h2 := Nat.lt_of_lt_of_le h1 (thm_unconditional_cusp_shell_exp R)
    exact ⟨h1, h2, Nat.lt_of_lt_of_le h2 (hShellLeBall R)⟩
  · intro C _hC
    obtain ⟨k, hk⟩ := exists_nat_gt C
    refine ⟨k + 1, fun R hR => ?_⟩
    have hNat := nat_cubic_crossover k R hR
    have hNatR : ((k * (R + 1) ^ 3 : ℕ) : ℝ) < ((18 ^ R : ℕ) : ℝ) := by exact_mod_cast hNat
    rw [Nat.cast_mul, ms_nat_cast_pow, ms_nat_cast_pow, Nat.cast_add, Nat.cast_one,
        Nat.cast_ofNat] at hNatR
    have hPos3 : 0 < ((R : ℝ) + 1) ^ 3 := pow_pos (by positivity) 3
    have hStep : 0 < ((k : ℝ) - C) * ((R : ℝ) + 1) ^ 3 := mul_pos (sub_pos.mpr hk) hPos3
    rw [sub_mul] at hStep
    have hEuclidLt : euclidVolBound C 3 (R : ℝ) < (18 : ℝ) ^ R := by
      unfold euclidVolBound
      linarith
    have hCapNat : 18 ^ R ≤ Vibe.Compute.Associative3434.cuspBallCapacity R :=
      Nat.le_trans (thm_unconditional_cusp_shell_exp R) (hShellLeBall R)
    have hCapR : (18 : ℝ) ^ R ≤ (Vibe.Compute.Associative3434.cuspBallCapacity R : ℝ) := by
      have hCast : ((18 ^ R : ℕ) : ℝ) ≤ (Vibe.Compute.Associative3434.cuspBallCapacity R : ℝ) := by
        exact_mod_cast hCapNat
      rw [ms_nat_cast_pow, Nat.cast_ofNat] at hCast
      exact hCast
    exact ⟨hEuclidLt, lt_of_lt_of_le hEuclidLt hCapR⟩


/-! ## Section 6: 24-Slot Degree Cap Forces Polycentric Federation Over Monolithic Hub -/

/-- Exact 24-cell dock degree / per-beat flux cap on `{3,4,3,4}` (`ballShell 1 = 24`). -/
def dockDegreeCap : ℕ := 24

/-- Exact minimum monolithic-hub ingestion latency `⌈N / 24⌉` for `N` 1-trit sub-agents. -/
def monolithicLatency (N : ℕ) : ℕ := (N + 23) / 24

/-- Leaf capacity `b ^ h` of a balanced `b`-ary polycentric federation tree of depth `h`. -/
def fedLeaves (b h : ℕ) : ℕ := b ^ h

/-- Total node count `∑_{d=0}^h b ^ d` of a balanced `b`-ary polycentric federation tree. -/
def fedNodes (b : ℕ) : ℕ → ℕ
  | 0 => 1
  | h + 1 => fedNodes b h + b ^ (h + 1)

/-- Maximum incident degree of any node in a balanced `b`-ary federation tree
    (root has `b`, internal nodes have `1 + b`, leaves have `1`). -/
def fedMaxDegree (b : ℕ) : ℕ := b + 1

private theorem fedNodes_geom (b : ℕ) (hb : 2 ≤ b) :
    ∀ h : ℕ, (b - 1) * fedNodes b h + 1 = b ^ (h + 1) := by
  intro h
  induction h with
  | zero =>
    unfold fedNodes
    rw [Nat.pow_one]
    omega
  | succ k ih =>
    change (b - 1) * (fedNodes b k + b ^ (k + 1)) + 1 = b ^ (k + 2)
    rw [Nat.mul_add]
    have hDist : (b - 1) * b ^ (k + 1) + b ^ (k + 1) = b * b ^ (k + 1) := by
      have hb1 : b = (b - 1) + 1 := by omega
      conv_rhs => rw [hb1]
      rw [Nat.add_mul, Nat.one_mul]
    rw [Nat.pow_succ, Nat.mul_comm (b ^ (k + 1)) b]
    omega

/-- Headline Theorem 6 (24-Slot Degree Cap Forces Polycentric Federation Over Monolithic Hub):
    1. Linked directly to `{3,4,3,4}` 24-cell geometry: `ballShell 1 = dockDegreeCap = 24`.
    2. Monolithic single-hub bottleneck: coordinating `N > 24` independent sub-agents (1 trit/beat
       each) through a single dock with flux `c ≤ 24` forces strictly positive per-beat backlog
       `N - c ≥ N - 24 > 0`, unbounded linear backlog `T (N - 24)` over `T` beats, and exact
       single-snapshot latency bound `24 L ≥ N ↔ ⌈N / 24⌉ ≤ L` (`L ≥ 2` and `L ≥ N / 24` for
       `N > 24`).
    3. Polycentric hyperbolic federation advantage: for ANY branching factor `2 ≤ b ≤ 23`, every
       node in a balanced `b`-ary tree satisfies `degree ≤ b + 1 ≤ 24` (zero per-node congestion),
       exact node count obeys `(b - 1) * fedNodes b h + 1 = b ^ (h + 1)`, and every `N ≥ 1`
       sub-agents are coordinated in logarithmic depth `h ≤ ln N / ln b + 1` (round-trip latency
       `2 h ≤ 2 (ln N / ln b + 1)`).
    4. Concrete `12,167`-agent witness (`b = 23, h = 3`): polycentric federation coordinates all
       `12,167` agents in round-trip latency `6` beats at degree `≤ 24`, whereas a monolithic hub
       suffers backlog `12,143` trits/beat and latency `≥ 507` beats (`> 80×` slower). -/
theorem thm_ms_bandwidth_cap_forces_polycentric_federation :
    ballShell 1 = dockDegreeCap ∧
    (∀ N c T : ℕ, dockDegreeCap < N → c ≤ dockDegreeCap →
      0 < N - dockDegreeCap ∧
      N - dockDegreeCap ≤ N - c ∧
      T * (N - dockDegreeCap) ≤ T * (N - c)) ∧
    (∀ N L : ℕ,
      (N ≤ dockDegreeCap * L ↔ monolithicLatency N ≤ L) ∧
      (dockDegreeCap < N → N ≤ dockDegreeCap * L → 2 ≤ L ∧ N / dockDegreeCap ≤ L)) ∧
    (∀ b : ℕ, 2 ≤ b → b ≤ 23 →
      fedMaxDegree b ≤ dockDegreeCap ∧
      (∀ h : ℕ, (b - 1) * fedNodes b h + 1 = b ^ (h + 1)) ∧
      (∀ N : ℕ, 1 ≤ N →
        ∃ h : ℕ, N ≤ fedLeaves b h ∧
          (h : ℝ) ≤ Real.log (N : ℝ) / Real.log (b : ℝ) + 1 ∧
          2 * (h : ℝ) ≤ 2 * (Real.log (N : ℝ) / Real.log (b : ℝ) + 1))) ∧
    (fedLeaves 23 3 = 12167 ∧
     fedMaxDegree 23 = 24 ∧
     monolithicLatency 12167 = 507 ∧
     12167 - dockDegreeCap = 12143 ∧
     80 * (2 * 3) < monolithicLatency 12167) := by
  refine ⟨thm_foata_exact_initial_values.1.2.1, ?_, ?_, ?_, by decide⟩
  · intro N c T hN hc
    have hLe : N - dockDegreeCap ≤ N - c := by omega
    exact ⟨by omega, hLe, Nat.mul_le_mul_left T hLe⟩
  · intro _ _
    unfold dockDegreeCap monolithicLatency
    exact ⟨by omega, fun hN hL => by omega⟩
  · intro b hb2 hb23
    refine ⟨by unfold fedMaxDegree dockDegreeCap; omega, fedNodes_geom b hb2, ?_⟩
    intro N hN1
    have hN1R : (1 : ℝ) ≤ (N : ℝ) := by exact_mod_cast hN1
    obtain ⟨h, hLeR, hLogH⟩ := ms_exists_log_radius b hb2 (N : ℝ) hN1R
    have hLeNat : N ≤ fedLeaves b h := by
      unfold fedLeaves
      rw [← ms_nat_cast_pow] at hLeR
      exact_mod_cast hLeR
    exact ⟨h, hLeNat, hLogH, by linarith⟩


/-! ## Section 7: Formal Impossibility & Possibility Bounds for Maximal Architectures -/

/-- Explicit 7-tier timescale/spectral separation schedule (`1, 10⁻¹, ..., 10⁻⁶`). -/
noncomputable def sevenTierGap (k : Fin 7) : ℝ :=
  (1 : ℝ) / (10 : ℝ) ^ k.val

/-- Explicit 7-tier hyperbolic radius schedule (`1, 2, 3, 4, 5, 6, 7`). -/
def sevenTierRadius (k : Fin 7) : ℕ := k.val + 1

/-- Explicit 7-tier constituent volume schedule (`18^1, 18^2, ..., 18^7`). -/
def sevenTierSize (k : Fin 7) : ℕ := 18 ^ (k.val + 1)

/-- Explicit 7-tier per-cycle trit repair load (`1, 2, ..., 7`). -/
noncomputable def sevenTierTritLoad (k : Fin 7) : ℝ := (k.val : ℝ) + 1

/-- Explicit 7-tier Landauer open-sink export matching `sevenTierTritLoad`. -/
noncomputable def sevenTierSinkExport (k : Fin 7) : ℝ := ((k.val : ℝ) + 1) * Real.log 3

/-- Constructive 7-tier non-expansive `RGTower` witness over `ℝ` with per-tier defect `1 / 1000`
    on tiers `0..6` (cumulative 7-tier defect `7 / 1000 < 1 / 100`). -/
noncomputable def sevenTierRGTower : RGTower where
  space _ := ℝ
  dist _ x y := |x - y|
  dist_self _ _ := by rw [sub_self, abs_zero]
  dist_nonneg _ x y := abs_nonneg (x - y)
  dist_triangle _ x y z := by
    have hEq : x - z = (x - y) + (y - z) := by ring
    rw [hEq]
    exact abs_add_le (x - y) (y - z)
  step _ x := x
  proj _ x := x
  lip _ := 1
  lip_nonneg _ := by norm_num
  defect k := if k < 7 then (1 / 1000 : ℝ) else 0
  defect_nonneg k := by
    by_cases hk : k < 7
    · rw [if_pos hk]; norm_num
    · exact le_of_eq (if_neg hk).symm
  proj_lip _ x y := le_of_eq (one_mul |x - y|).symm
  step_defect k _ := by
    rw [sub_self, abs_zero]
    by_cases hk : k < 7
    · rw [if_pos hk]; norm_num
    · exact le_of_eq (if_neg hk).symm

private theorem sevenTierRGTower_cumDefect_le7 :
    ∀ k : ℕ, k ≤ 7 → sevenTierRGTower.cumDefect k = (k : ℝ) / 1000 := by
  intro k hk
  induction k with
  | zero =>
    unfold RGTower.cumDefect
    norm_num
  | succ m ih =>
    change 1 * sevenTierRGTower.cumDefect m + (if m < 7 then (1 / 1000 : ℝ) else 0) =
      ((m + 1 : ℕ) : ℝ) / 1000
    rw [ih (by omega), if_pos (by omega : m < 7), Nat.cast_succ]
    ring

private theorem pow10_ge_one (m : ℕ) : (1 : ℝ) ≤ (10 : ℝ) ^ m := by
  induction m with
  | zero => exact le_of_eq (pow_zero (10 : ℝ)).symm
  | succ r ih =>
    rw [pow_succ]
    linarith

private theorem pow10_lt_of_lt {a b : ℕ} (hab : a < b) : (10 : ℝ) ^ a < (10 : ℝ) ^ b := by
  have hEq : b = a + (b - a) := (Nat.add_sub_cancel' (le_of_lt hab)).symm
  rw [hEq, pow_add]
  have hPos : 0 < (10 : ℝ) ^ a := pow_pos (by norm_num) a
  have hGe10 : (10 : ℝ) ≤ (10 : ℝ) ^ (b - a) := by
    cases hd : b - a with
    | zero => omega
    | succ m =>
      rw [pow_succ]
      have h1 := pow10_ge_one m
      linarith
  have hDiff : 0 < (10 : ℝ) ^ a * ((10 : ℝ) ^ (b - a) - 1) := mul_pos hPos (by linarith)
  rw [mul_sub, mul_one] at hDiff
  linarith

/-- Headline Theorem 7 (Formal Impossibility & Possibility Bounds for Maximal Architectures):
    1. **Ashby / Pigeonhole Incompleteness (No Omniscient Finite Proper Sub-Self):**
       Whenever `Fintype.card S < Fintype.card Ω`, no injective representation `f : Ω → S` exists;
       every representation `f : Ω → S` collides on distinct microstates (`∃ x ≠ y, f x = f y`),
       forcing lossy multiscale abstraction.
    2. **No Conservation-Breaking Omnipotence:**
       - For any globally conserved charge `Q` (`∀ ω, Q (U ω) = Q ω`), `Q (U^[t] ω) = Q ω` for all
         `t : ℕ`;
       - Bridged directly to `Vibe.thm_fock_charge_conservation_all_time` and
         `Vibe.thm_fock_lieb_robinson_light_cone`, no subsystem embedded inside the 8-layer unitary
         `fockBeat χ` on `{3,4,3,4}` can alter global charge sector `q` or propagate support beyond
         the 1-hop/beat causal ball `R₀ + t`.
    3. **Constructive 7-Tier Scale-Separated Architecture Existence:**
       The explicit 7-tier witness (`sevenTierGap`, `sevenTierRGTower`, `sevenTierSinkExport`,
       `sevenTierRadius`, `sevenTierSize`) satisfies strict gap separation
       `Δ_0 > Δ_1 > ... > Δ_6 > 0`, additive RG closure (`cumDefect 7 = 7/1000 < 1/100`), positive
       open-sink Landauer export at every tier, `{3,4,3,4}` ball-capacity containment, and exact
       logarithmic round-trip latency `2 R_k = 2 ln(N_k) / ln 18`. -/
theorem thm_ms_maximal_architecture_bounds :
    (∀ {Ω S : Type} [Fintype Ω] [Fintype S],
      Fintype.card S < Fintype.card Ω →
      (¬ ∃ f : Ω → S, Function.Injective f) ∧
      (∀ f : Ω → S, ∃ x y : Ω, x ≠ y ∧ f x = f y)) ∧
    (∀ {Ω : Type} (U : Ω → Ω) (Q : Ω → ℤ),
      (∀ ω, Q (U ω) = Q ω) → ∀ (ω : Ω) (t : ℕ), Q (U^[t] ω) = Q ω) ∧
    (∀ (χ : ChiralInvariant) (q : ℤ) (R₀ : ℕ) (ψ : FockVec NinthLoc6 HoneycombConfig),
      (InChargeSector q ψ → ∀ t : ℕ, InChargeSector q (iter (fockBeat χ) t ψ)) ∧
      (QuantumInBall R₀ ψ → ∀ t : ℕ, QuantumInBall (R₀ + t) (iter (fockBeat χ) t ψ))) ∧
    ((∀ i j : Fin 7, i.val < j.val →
        0 < sevenTierGap j ∧ sevenTierGap j < sevenTierGap i) ∧
     sevenTierRGTower.cumDefect 7 = 7 / 1000 ∧
     sevenTierRGTower.cumDefect 7 < 1 / 100 ∧
     (∀ k : Fin 7, 0 < sevenTierSinkExport k ∧
       sevenTierTritLoad k * Real.log 3 ≤ sevenTierSinkExport k) ∧
     (∀ k : Fin 7,
       sevenTierSize k ≤ Vibe.Compute.Associative3434.cuspBallCapacity (sevenTierRadius k) ∧
       2 * (sevenTierRadius k : ℝ) = 2 * (Real.log (sevenTierSize k : ℝ) / Real.log 18))) := by
  have hCum7 : sevenTierRGTower.cumDefect 7 = 7 / 1000 := by
    have h := sevenTierRGTower_cumDefect_le7 7 (le_refl 7)
    rw [Nat.cast_ofNat] at h
    exact h
  have hShellLeBall : ∀ R : ℕ, cuspShell R ≤ Vibe.Compute.Associative3434.cuspBallCapacity R := by
    intro R
    cases R with
    | zero => exact Nat.le_refl _
    | succ m =>
      change cuspShell (m + 1) ≤
        Vibe.Compute.Associative3434.cuspBallCapacity m + cuspShell (m + 1)
      omega
  refine ⟨?_, ?_, ?_, ⟨?_, hCum7, by rw [hCum7]; norm_num, ?_, ?_⟩⟩
  · intro Ω S _ _ hLt
    refine ⟨?_, ?_⟩
    · rintro ⟨f, hf⟩
      have hLe : Fintype.card Ω ≤ Fintype.card S := Fintype.card_le_of_injective f hf
      omega
    · intro f
      by_contra hNoCol
      have hInj : Function.Injective f := by
        intro x y hxy
        by_contra hne
        exact hNoCol ⟨x, y, hne, hxy⟩
      have hLe : Fintype.card Ω ≤ Fintype.card S := Fintype.card_le_of_injective f hInj
      omega
  · intro _ _ _ hQ _ t
    induction t with
    | zero => rfl
    | succ m ih =>
      rw [Function.iterate_succ_apply', hQ, ih]
  · intro χ q R₀ ψ
    exact ⟨fun hq => thm_fock_charge_conservation_all_time χ q ψ hq,
      fun hR => thm_fock_lieb_robinson_light_cone χ R₀ ψ hR⟩
  · intro i j hij
    unfold sevenTierGap
    have hPosI : 0 < (10 : ℝ) ^ i.val := pow_pos (by norm_num) i.val
    have hPosJ : 0 < (10 : ℝ) ^ j.val := pow_pos (by norm_num) j.val
    have hLt := pow10_lt_of_lt hij
    refine ⟨div_pos (by norm_num) hPosJ, ?_⟩
    rw [div_lt_div_iff₀ hPosJ hPosI]
    linarith
  · intro k
    unfold sevenTierSinkExport sevenTierTritLoad
    have hLog3 : 0 < Real.log 3 := Real.log_pos (by norm_num)
    have hKPos : (0 : ℝ) < (k.val : ℝ) + 1 := by positivity
    exact ⟨mul_pos hKPos hLog3, le_refl _⟩
  · intro k
    refine ⟨Nat.le_trans (thm_unconditional_cusp_shell_exp (sevenTierRadius k))
        (hShellLeBall (sevenTierRadius k)), ?_⟩
    unfold sevenTierSize sevenTierRadius
    have hLog18Ne : Real.log (18 : ℝ) ≠ 0 := ne_of_gt (Real.log_pos (by norm_num))
    rw [ms_nat_cast_pow, Nat.cast_ofNat, ms_log_pow 18 (by norm_num) (k.val + 1),
        mul_div_cancel_right₀ _ hLog18Ne]


/-! ## Section 8: Epistemic Tier Separation (Tier A / B / C) & Phenomenal/Theological Quarantine -/

/-- Explicit epistemic tier classification separating exact mathematical structure (`tierA`),
    effective multiscale/Markov models (`tierB`), and ontological/experiential postulates (`tierC`). -/
inductive EpistemicTier where
  | tierA
  | tierB
  | tierC
  deriving DecidableEq, Repr

/-- Structural multiscale hierarchy decorating a third-person `PhysicalSystem` with tier depth `K`,
    real integration measure `integrationPhi`, and hyperbolic radius `hyperbolicRadius`. -/
structure MultiscaleArchitecture where
  phys : Frontier9.PhysicalSystem
  tierDepth : ℕ
  integrationPhi : ℝ
  hyperbolicRadius : ℕ

/-- Interpreted multiscale model attaching subjective phenomenology / signed valence `qualia`
    and a personal-deity predicate `hasPersonalDeity` to a structural multiscale architecture. -/
structure MultiscalePhenomenalModel where
  arch : MultiscaleArchitecture
  qualia : arch.phys.State → ℝ
  hasPersonalDeity : Prop

/-- A multiscale theory `T` is purely structural (Tier A / Tier B) if its truth value depends
    solely on `PhysicalSystem` up to `PhysicalIso` plus the structural invariants
    `(tierDepth, integrationPhi, hyperbolicRadius)`. -/
def IsStructuralMultiscaleTheory (T : MultiscalePhenomenalModel → Prop) : Prop :=
  ∀ M₁ M₂ : MultiscalePhenomenalModel,
    Nonempty (Frontier9.PhysicalIso M₁.arch.phys M₂.arch.phys) →
    M₁.arch.tierDepth = M₂.arch.tierDepth →
    M₁.arch.integrationPhi = M₂.arch.integrationPhi →
    M₁.arch.hyperbolicRadius = M₂.arch.hyperbolicRadius →
    (T M₁ ↔ T M₂)

/-- Canonical decorated multiscale architecture over `Frontier9.canonPhys` at arbitrary `(K, Φ, R)`. -/
def canonMultiscaleArch (K : ℕ) (Phi : ℝ) (R : ℕ) : MultiscaleArchitecture where
  phys := Frontier9.canonPhys
  tierDepth := K
  integrationPhi := Phi
  hyperbolicRadius := R

def msModelPosTheist (K : ℕ) (Phi : ℝ) (R : ℕ) : MultiscalePhenomenalModel where
  arch := canonMultiscaleArch K Phi R
  qualia := Frontier9.canonQPos
  hasPersonalDeity := True

def msModelPosNontheist (K : ℕ) (Phi : ℝ) (R : ℕ) : MultiscalePhenomenalModel where
  arch := canonMultiscaleArch K Phi R
  qualia := Frontier9.canonQPos
  hasPersonalDeity := False

def msModelInvNontheist (K : ℕ) (Phi : ℝ) (R : ℕ) : MultiscalePhenomenalModel where
  arch := canonMultiscaleArch K Phi R
  qualia := Frontier9.canonQInv
  hasPersonalDeity := False

def msModelZombie (K : ℕ) (Phi : ℝ) (R : ℕ) : MultiscalePhenomenalModel where
  arch := canonMultiscaleArch K Phi R
  qualia := Frontier9.canonQNull
  hasPersonalDeity := False

/-- Headline Theorem 8 (Tier A / B / C Honesty & Phenomenal/Theological Quarantine):
    1. Direct bridge to `Vibe.Frontier9.thm_f9_qi_hard_problem_independence_theorem`: any
       third-person physical predicate `P` holds identically on `M_pos`, `M_inv`, and `M_null`.
    2. Scale-, integration-, and radius-uniform structural independence: for EVERY tier depth
       `K : ℕ`, EVERY integration value `Phi : ℝ`, EVERY hyperbolic radius `R : ℕ`, and EVERY
       purely structural multiscale theory `T` (`IsStructuralMultiscaleTheory T`), `T` assigns the
       identical truth value across `(msModelPosTheist, msModelPosNontheist, msModelInvNontheist,
       msModelZombie)` at `(K, Phi, R)`, and whenever `T` holds for the decorated architecture it
       CANNOT entail nonzero qualia, CANNOT entail valence polarity, CANNOT entail personal deity,
       and CANNOT refute personal deity.
    3. Clean Tier A / Tier B / Tier C separation paired with
       `Vibe.Frontier9.thm_f9_qi_bridge_axiom_uniqueness_under_calibration`: only adjoining an
       explicit external psychophysical bridge postulate (`Frontier9.AxiomE`) uniquely fixes `Q`
       and refutes both inverted-qualia (`M_inv`) and zombie (`M_null`) models. -/
theorem thm_ms_epistemic_tier_and_qualia_quarantine :
    (∀ P : Frontier9.PhysicalSystem → Prop,
      (P Frontier9.M_pos.phys ↔ P Frontier9.M_inv.phys) ∧
      (P Frontier9.M_pos.phys ↔ P Frontier9.M_null.phys)) ∧
    (∀ (K : ℕ) (Phi : ℝ) (R : ℕ) (T : MultiscalePhenomenalModel → Prop),
      IsStructuralMultiscaleTheory T →
      (T (msModelPosTheist K Phi R) ↔ T (msModelPosNontheist K Phi R)) ∧
      (T (msModelPosTheist K Phi R) ↔ T (msModelInvNontheist K Phi R)) ∧
      (T (msModelPosTheist K Phi R) ↔ T (msModelZombie K Phi R)) ∧
      (T (msModelPosTheist K Phi R) →
        ¬ (∀ (Q : Frontier9.canonPhys.State → ℝ) (D : Prop),
            T ⟨canonMultiscaleArch K Phi R, Q, D⟩ → ∃ s : Frontier9.canonPhys.State, Q s ≠ 0) ∧
        ¬ (∀ (Q : Frontier9.canonPhys.State → ℝ) (D : Prop),
            T ⟨canonMultiscaleArch K Phi R, Q, D⟩ → Q = Frontier9.canonQPos) ∧
        ¬ (∀ (Q : Frontier9.canonPhys.State → ℝ) (D : Prop),
            T ⟨canonMultiscaleArch K Phi R, Q, D⟩ → D) ∧
        ¬ (∀ (Q : Frontier9.canonPhys.State → ℝ) (D : Prop),
            T ⟨canonMultiscaleArch K Phi R, Q, D⟩ → ¬ D))) ∧
    (EpistemicTier.tierA ≠ EpistemicTier.tierB ∧
     EpistemicTier.tierA ≠ EpistemicTier.tierC ∧
     EpistemicTier.tierB ≠ EpistemicTier.tierC) ∧
    ((∀ (phys : Frontier9.PhysicalSystem) (c_odd_obs Q₁ Q₂ : phys.State → ℝ),
        Frontier9.AxiomE phys c_odd_obs Q₁ →
        Frontier9.AxiomE phys c_odd_obs Q₂ → Q₁ = Q₂) ∧
     Frontier9.AxiomE Frontier9.canonPhys Frontier9.canonQPos Frontier9.M_pos.Q ∧
     ¬ Frontier9.AxiomE Frontier9.canonPhys Frontier9.canonQPos Frontier9.M_inv.Q ∧
     ¬ Frontier9.AxiomE Frontier9.canonPhys Frontier9.canonQPos Frontier9.M_null.Q) := by
  refine ⟨fun P => ⟨(Frontier9.thm_f9_qi_hard_problem_independence_theorem.1 P).1,
      (Frontier9.thm_f9_qi_hard_problem_independence_theorem.1 P).2.1⟩,
    ?_, by decide,
    ⟨Frontier9.thm_f9_qi_bridge_axiom_uniqueness_under_calibration.1,
     Frontier9.thm_f9_qi_bridge_axiom_uniqueness_under_calibration.2.2.2.1,
     Frontier9.thm_f9_qi_bridge_axiom_uniqueness_under_calibration.2.2.2.2.1,
     Frontier9.thm_f9_qi_bridge_axiom_uniqueness_under_calibration.2.2.2.2.2.1⟩⟩
  intro K Phi R T hStruct
  have hId : Nonempty (Frontier9.PhysicalIso Frontier9.canonPhys Frontier9.canonPhys) :=
    ⟨Frontier9.PhysicalIso.refl Frontier9.canonPhys⟩
  have h1 : T (msModelPosTheist K Phi R) ↔ T (msModelPosNontheist K Phi R) :=
    hStruct _ _ hId rfl rfl rfl
  have h2 : T (msModelPosTheist K Phi R) ↔ T (msModelInvNontheist K Phi R) :=
    hStruct _ _ hId rfl rfl rfl
  have h3 : T (msModelPosTheist K Phi R) ↔ T (msModelZombie K Phi R) :=
    hStruct _ _ hId rfl rfl rfl
  refine ⟨h1, h2, h3, fun hPos => ?_⟩
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro hAll
    rcases hAll Frontier9.canonQNull False (h3.mp hPos) with ⟨s, hs⟩
    exact hs rfl
  · intro hAll
    exact Frontier9.thm_f9_qi_inverted_qualia_model_existence.2.2.2.2.2.2.2.2.2.1
      (hAll Frontier9.canonQInv False (h2.mp hPos))
  · intro hAll
    exact hAll Frontier9.canonQPos False (h1.mp hPos)
  · intro hAll
    exact hAll Frontier9.canonQPos True hPos trivial

end Multiscale

end Vibe
