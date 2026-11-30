import Vibe.CuspGrowth
import Vibe.Compute.Associative3434
import Vibe.Compute.Lumpability
import Vibe.Compute.Boundary
import Vibe.MultiBodyPersistence3434
import Vibe.FockBeat
import Vibe.QualiaIndependence
import Mathlib.Analysis.SpecialFunctions.Log.Basic
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.BigOperators.Group.Finset.Basic
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Data.Fintype.BigOperators
import Mathlib.Data.Fintype.Card
import Mathlib.Data.Fintype.Pi
import Mathlib.Data.Set.Card
import Mathlib.Logic.Equiv.Defs
import Mathlib.Logic.Function.Iterate
import Mathlib.Tactic.Ring
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity

/-!
# Vibe Theory: Multiscale Hierarchies, Encapsulated Hoisting, Polycentric Hyperbolic Federations, and Maximal Architecture Bounds

Lean `4.35.0` + Mathlib `v4.35.0` formal verification suite establishing eight Tier-A structural
theorems governing multiscale modeling, nested organization, encapsulated hoisting, polycentric
hyperbolic federations, and possibility and impossibility bounds for maximal architectures on
`{3,4,3,4}`:

1. **`Vibe.Multiscale.thm_ms_rg_tower_error_composition`**:
   Finite-height renormalization tower `(X_k, dist_k, step_k, proj_k, lip_k, stepLip_k, defect_k)`
   with single-step cumulative commutation defect `cumDefect K`, `T`-step temporal RG error
   accumulation bound `(∑_{t < T} (stepLip K)^t) * cumDefect K` (reducing to `T * cumDefect K`
   when `stepLip K ≤ 1`), additive spatial accumulation under `lip k ≤ 1`, zero-defect lumpable
   closure bridged to `Vibe.Compute.thm_lump_iff_no_conflict`, and a concrete non-trivial
   strictly dimension-contracting dyadic modular tower `dyadicRGTower H` (`2^H → ... → 1`) with
   bijective fixed-point-free dynamics, surjective projections, and all-time `T`-step commutation.
2. **`Vibe.Multiscale.thm_ms_causal_emergence_and_downward_compatibilism`**:
   General row-stochastic coarse-grained Markov channel operator `coarseChannel M π` preserving
   row-stochasticity and exact deterministic lumpability, both Hoel CE 1.0 `effectiveInfo` and
   Hoel-Jansma (2025) CE 2.0 normalized primitives (`detNorm`, `specNorm`, `causalPrim = detNorm +
   specNorm`) with exact signed path apportioning `∑ ΔCP_k = ∑ (ΔDet_k + ΔSpec_k)`, and a
   reversible-embedded 3-scale witness (`ceMat4 → ceMat3 = coarseChannel ceMat4 ceProj43 → ceMat2
   = coarseChannel ceMat3 ceProj32`) inside bijective `ceRevMicro : Fin 4 × Fin 4 → Fin 4 × Fin 4`
   exhibiting strictly positive meso and macro contributions in BOTH `ΔEI` and CE 2.0 `ΔCP`.
3. **`Vibe.Multiscale.thm_ms_autopoietic_markov_blanket_open_sink`**:
   Normalized joint probability distribution `hcJoint φI φE` arising from a Hammersley-Clifford
   local-potential factorization `P(i, b, e) = Z⁻¹ φ_I(i, b) φ_E(b, e)` (no direct `I ↔ E`
   coupling), proving `IsNormalizedJoint`, `HasMarkovBlanket`, conditional factorization
   `P(i, e | b) = P(i | b) P(e | b)`, and exact zero conditional mutual information
   `condMutInfo P = 0` (`I(I; E | B) = 0`), paired with direct bridges to
   `Vibe.Compute.thm_cmp_closed_box_no_repair`, `Vibe.Compute.thm_cmp_landauer_export`, and
   `Vibe.MultiBodyPersistence.thm_mbp_active_building_open_sink_necessity` deriving `T`-cycle
   cumulative Landauer exterior entropy export `(∑ k_t) ln 3` and finite-bath log-capacity bounds
   directly from `3^(k_t)` repaired hits with zero assumed thermodynamic hypotheses.
4. **`Vibe.Multiscale.thm_ms_encapsulated_hoisting_nonassoc_and_escrow`**:
   Free-monoid deferred-projection escrow (`escrowMerge` unconditionally associative with final
   `escrowReadout`), exact `↔` characterization of single-shared-projector hoisting associativity
   (`singleGateHoist P` associative for all `A, B` iff `P ∘ C ∘ P = P ∘ C`) with an explicit
   `Fin 3` single-projector counterexample (`gateB3`) where `P ∘ C ∘ P ≠ P ∘ C` breaks
   associativity, multi-blanket non-commuting gate counterexample, and bounded-interface
   commuting-projector closure (`projCompose` and `hoistBlanket`) restoring exact associativity
   and lossless projected composition.
5. **`Vibe.Multiscale.thm_ms_hyperbolic_binding_vs_euclidean_horizon`**:
   Proves `∀ r, cuspShell r ≤ ballShell r` and `cuspBallCapacity R ≤ ballCapacity R` directly from
   `Vibe.CuspGrowth`, bounding the true `{3,4,3,4}` geodesic causal ball `|B_R| = ballCapacity R`
   above `18^R` with `O(log N)` round-trip latency against the `d`-dimensional Euclidean
   `N^(1/d)` horizon lower bound and explicit cubic crossover.
6. **`Vibe.Multiscale.thm_ms_bandwidth_cap_forces_polycentric_federation`**:
   Linked to `ballShell 1 = 24`, formally proving BOTH the topology-independent lossless
   max-flow/min-cut lower bound (injective delivery `Fin N → Fin L × Fin 24` forces `⌈N / 24⌉ ≤ L`
   and is achievable at `L = ⌈N / 24⌉`) AND the hierarchical `b : 1` lossy summary-aggregation
   bound (`b ≤ 23` internal fan-in, `r ≤ 24` root fan-in, degree `≤ 24` at every level, pigeonhole
   lossiness of `b : 1` aggregation, and `O(log_b N)` coordination latency with concrete `12,167`
   and `12,696`-agent witnesses).
7. **`Vibe.Multiscale.thm_ms_maximal_architecture_bounds`**:
   Non-trivial architectural bounds on any maximal architecture embedded in `{3,4,3,4}`:
   Ashby/pigeonhole incompleteness (`|S| < |Ω|`), all-time conserved Fock charge and 1-hop
   Lieb-Robinson light-cone ceiling (`thm_fock_charge_conservation_all_time`,
   `thm_fock_lieb_robinson_light_cone`), joint geodesic causal capacity + lossless 24-slot
   bandwidth min-cut + derived `T`-cycle Landauer open-sink export floor, and a constructive
   non-trivial strictly `2:1` dimension-contracting 7-tier reversible `dyadicRGTower 7` witness
   (`128 → 64 → 32 → 16 → 8 → 4 → 2 → 1`).
8. **`Vibe.Multiscale.thm_ms_epistemic_tier_and_qualia_quarantine`**:
   Bridged to `Vibe.QualiaIndependence.thm_qi_hard_problem_independence_theorem` and
   `Vibe.QualiaIndependence.thm_qi_bridge_axiom_uniqueness_under_calibration`, binding countermodels
   over a concrete verified `MultiscaleArchitecture` carrying `dyadicRGTower K`, emergent macro
   channel `ceMat2` (`effectiveInfo = ln 2 > 0`, `causalPrim = 2`), and `{3,4,3,4}` geodesic ball
   capacity `ballCapacity R ≥ 18^R`, proving uniform structural independence of nonzero qualia,
   valence polarity, and personal deity without external bridge axioms (`Vibe.QualiaIndependence.AxiomE`).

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

private theorem ms_pow2_pos (n : ℕ) : 0 < 2 ^ n :=
  Nat.lt_of_lt_of_le (by decide) (Nat.one_le_pow n 2 (by decide))

private theorem ms_pow2_mono {a b : ℕ} (h : a ≤ b) : 2 ^ a ≤ 2 ^ b := by
  have hEq : b = a + (b - a) := (Nat.add_sub_cancel' h).symm
  rw [hEq, Nat.pow_add]
  have hPos : 1 ≤ 2 ^ (b - a) := Nat.one_le_pow (b - a) 2 (by decide)
  have hMul : 2 ^ a * 1 ≤ 2 ^ a * 2 ^ (b - a) := Nat.mul_le_mul_left (2 ^ a) hPos
  rw [Nat.mul_one] at hMul
  exact hMul

private theorem ms_mod_mul_mod (a n c : ℕ) : (a % (n * c)) % n = a % n := by
  have hEq : a % (n * c) + n * (c * (a / (n * c))) = a := by
    have h := Nat.div_add_mod a (n * c)
    rw [Nat.mul_assoc, Nat.add_comm] at h
    exact h
  calc (a % (n * c)) % n
      = (a % (n * c) + n * (c * (a / (n * c)))) % n :=
          (Nat.add_mul_mod_self_left (a % (n * c)) n (c * (a / (n * c)))).symm
    _ = a % n := by rw [hEq]

private theorem ms_pow_le_one {a : ℝ} (ha0 : 0 ≤ a) (ha1 : a ≤ 1) : ∀ t : ℕ, a ^ t ≤ 1
  | 0 => le_of_eq (pow_zero a)
  | m + 1 => by
    rw [pow_succ]
    have ih := ms_pow_le_one ha0 ha1 m
    have hStep : a ^ m * a ≤ a ^ m * 1 := mul_le_mul_of_nonneg_left ha1 (pow_nonneg ha0 m)
    rw [mul_one] at hStep
    exact le_trans hStep ih

private theorem ms_sum_range_pow_le_nat {a : ℝ} (ha0 : 0 ≤ a) (ha1 : a ≤ 1) (T : ℕ) :
    (∑ t ∈ Finset.range T, a ^ t) ≤ (T : ℝ) := by
  calc (∑ t ∈ Finset.range T, a ^ t)
      ≤ ∑ _t ∈ Finset.range T, (1 : ℝ) := Finset.sum_le_sum fun t _ => ms_pow_le_one ha0 ha1 t
    _ = (T : ℝ) * 1 := ms_sum_range_const 1 T
    _ = (T : ℝ) := mul_one (T : ℝ)

private theorem ms_geom_sum_step (s : ℝ) (m : ℕ) :
    1 + s * (∑ t ∈ Finset.range m, s ^ t) = ∑ t ∈ Finset.range (m + 1), s ^ t := by
  induction m with
  | zero =>
    rw [Finset.sum_range_zero, Finset.sum_range_succ, Finset.sum_range_zero, pow_zero]
    ring
  | succ k ih =>
    calc 1 + s * (∑ t ∈ Finset.range (k + 1), s ^ t)
        = 1 + s * ((∑ t ∈ Finset.range k, s ^ t) + s ^ k) := by rw [Finset.sum_range_succ]
      _ = (1 + s * (∑ t ∈ Finset.range k, s ^ t)) + s * s ^ k := by ring
      _ = (∑ t ∈ Finset.range (k + 1), s ^ t) + s ^ (k + 1) := by rw [ih, pow_succ]; ring
      _ = ∑ t ∈ Finset.range (k + 2), s ^ t :=
          (Finset.sum_range_succ (fun t => s ^ t) (k + 1)).symm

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
      rw [Nat.mul_comm (b ^ k) b]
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
    have h01 : (0 : ℝ) < 1 := by norm_num
    have hLogN : 0 ≤ Real.log N := by
      rw [← Real.log_one]
      exact Real.log_le_log h01 hN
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


/-! ## Section 1: Multiscale RG Tower Error Composition, Temporal Accumulation & Dyadic Closure -/

/-- A finite-height renormalization tower `(X_0, X_1, ...)` equipped with tier pseudo-metrics
    `dist k`, tier dynamics `step k` (Lipschitz constant `stepLip k ≥ 0`), coarse-graining maps
    `proj k : X_k → X_{k+1}` (Lipschitz constant `lip k ≥ 0`), and single-step commutation defects
    `defect k ≥ 0`. -/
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
  stepLip : ℕ → ℝ
  stepLip_nonneg : ∀ k, 0 ≤ stepLip k
  defect : ℕ → ℝ
  defect_nonneg : ∀ k, 0 ≤ defect k
  proj_lip : ∀ k x y, dist (k + 1) (proj k x) (proj k y) ≤ lip k * dist k x y
  step_lip : ∀ k x y, dist k (step k x) (step k y) ≤ stepLip k * dist k x y
  step_defect : ∀ k x, dist (k + 1) (proj k (step k x)) (step (k + 1) (proj k x)) ≤ defect k

/-- Composed `K`-tier coarse-graining projection `π_{K-1} ∘ ... ∘ π_0 : X_0 → X_K`. -/
def RGTower.composeProj (RGT : RGTower) : (K : ℕ) → RGT.space 0 → RGT.space K
  | 0, x => x
  | K + 1, x => RGT.proj K (RGT.composeProj K x)

/-- Exact single-step cumulative commutation defect budget `δ_tower(K)`:
    `δ_tower(0) = 0`, `δ_tower(K + 1) = L_K * δ_tower(K) + δ_K`. -/
def RGTower.cumDefect (RGT : RGTower) : ℕ → ℝ
  | 0 => 0
  | K + 1 => RGT.lip K * RGT.cumDefect K + RGT.defect K

/-- Suffix Lipschitz amplification factor `∏_{m = j + 1}^{K - 1} L_m` propagating tier-`j`
    commutation defect up to tier `K`. -/
def RGTower.ampFactor (RGT : RGTower) (j : ℕ) : ℕ → ℝ
  | 0 => 1
  | K + 1 => if j < K then RGT.lip K * RGT.ampFactor j K else 1

private theorem rgTower_cumDefect_nonneg (RGT : RGTower) (K : ℕ) : 0 ≤ RGT.cumDefect K := by
  induction K with
  | zero => exact le_refl 0
  | succ m ih => exact add_nonneg (mul_nonneg (RGT.lip_nonneg m) ih) (RGT.defect_nonneg m)

private theorem rgTower_cumDefect_eq_sum (RGT : RGTower) (K : ℕ) :
    RGT.cumDefect K = ∑ j ∈ Finset.range K, RGT.ampFactor j K * RGT.defect j := by
  induction K with
  | zero =>
    unfold RGTower.cumDefect
    rw [Finset.sum_range_zero]
  | succ m ih =>
    change RGT.lip m * RGT.cumDefect m + RGT.defect m =
      ∑ j ∈ Finset.range (m + 1), RGT.ampFactor j (m + 1) * RGT.defect j
    rw [Finset.sum_range_succ]
    have hLast : RGT.ampFactor m (m + 1) = 1 := by
      unfold RGTower.ampFactor
      rw [ite_eq_right (Nat.lt_irrefl m)]
    have hPrev :
        ∑ j ∈ Finset.range m, RGT.ampFactor j (m + 1) * RGT.defect j =
          RGT.lip m * ∑ j ∈ Finset.range m, RGT.ampFactor j m * RGT.defect j := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun j hj => ?_
      have hjLt : j < m := Finset.mem_range.mp hj
      change (if j < m then RGT.lip m * RGT.ampFactor j m else 1) * RGT.defect j =
        RGT.lip m * (RGT.ampFactor j m * RGT.defect j)
      rw [ite_eq_left hjLt]
      ring
    rw [hLast, one_mul, hPrev, ← ih]

private theorem rgTower_error_bound (RGT : RGTower) (K : ℕ) (x : RGT.space 0) :
    RGT.dist K (RGT.composeProj K (RGT.step 0 x)) (RGT.step K (RGT.composeProj K x)) ≤
      RGT.cumDefect K := by
  induction K with
  | zero =>
    exact le_of_eq (RGT.dist_self 0 (RGT.step 0 x))
  | succ m ih =>
    change RGT.dist (m + 1) (RGT.proj m (RGT.composeProj m (RGT.step 0 x)))
      (RGT.step (m + 1) (RGT.proj m (RGT.composeProj m x))) ≤
      RGT.lip m * RGT.cumDefect m + RGT.defect m
    have hTri := RGT.dist_triangle (m + 1)
      (RGT.proj m (RGT.composeProj m (RGT.step 0 x)))
      (RGT.proj m (RGT.step m (RGT.composeProj m x)))
      (RGT.step (m + 1) (RGT.proj m (RGT.composeProj m x)))
    have hLip := RGT.proj_lip m (RGT.composeProj m (RGT.step 0 x))
      (RGT.step m (RGT.composeProj m x))
    have hDef := RGT.step_defect m (RGT.composeProj m x)
    have hMul :
        RGT.lip m * RGT.dist m (RGT.composeProj m (RGT.step 0 x))
          (RGT.step m (RGT.composeProj m x)) ≤
        RGT.lip m * RGT.cumDefect m :=
      mul_le_mul_of_nonneg_left ih (RGT.lip_nonneg m)
    linarith

private theorem rgTower_temporal_error_bound (RGT : RGTower) (K : ℕ) :
    ∀ (T : ℕ) (x : RGT.space 0),
      RGT.dist K (RGT.composeProj K ((RGT.step 0)^[T] x))
        ((RGT.step K)^[T] (RGT.composeProj K x)) ≤
      (∑ t ∈ Finset.range T, (RGT.stepLip K) ^ t) * RGT.cumDefect K := by
  intro T
  induction T with
  | zero =>
    intro x
    change RGT.dist K (RGT.composeProj K x) (RGT.composeProj K x) ≤
      (∑ t ∈ Finset.range 0, (RGT.stepLip K) ^ t) * RGT.cumDefect K
    rw [RGT.dist_self, Finset.sum_range_zero, zero_mul]
  | succ m ih =>
    intro x
    rw [Function.iterate_succ_apply', Function.iterate_succ_apply']
    have hTri := RGT.dist_triangle K
      (RGT.composeProj K (RGT.step 0 ((RGT.step 0)^[m] x)))
      (RGT.step K (RGT.composeProj K ((RGT.step 0)^[m] x)))
      (RGT.step K ((RGT.step K)^[m] (RGT.composeProj K x)))
    have hOne := rgTower_error_bound RGT K ((RGT.step 0)^[m] x)
    have hLip := RGT.step_lip K
      (RGT.composeProj K ((RGT.step 0)^[m] x))
      ((RGT.step K)^[m] (RGT.composeProj K x))
    have hMul :
        RGT.stepLip K *
          RGT.dist K (RGT.composeProj K ((RGT.step 0)^[m] x))
            ((RGT.step K)^[m] (RGT.composeProj K x)) ≤
        RGT.stepLip K * ((∑ t ∈ Finset.range m, (RGT.stepLip K) ^ t) * RGT.cumDefect K) :=
      mul_le_mul_of_nonneg_left (ih x) (RGT.stepLip_nonneg K)
    have hRHS :
        RGT.cumDefect K +
          RGT.stepLip K * ((∑ t ∈ Finset.range m, (RGT.stepLip K) ^ t) * RGT.cumDefect K) =
        (∑ t ∈ Finset.range (m + 1), (RGT.stepLip K) ^ t) * RGT.cumDefect K := by
      calc RGT.cumDefect K +
            RGT.stepLip K * ((∑ t ∈ Finset.range m, (RGT.stepLip K) ^ t) * RGT.cumDefect K)
          = (1 + RGT.stepLip K * (∑ t ∈ Finset.range m, (RGT.stepLip K) ^ t)) * RGT.cumDefect K := by
              ring
        _ = (∑ t ∈ Finset.range (m + 1), (RGT.stepLip K) ^ t) * RGT.cumDefect K := by
              rw [ms_geom_sum_step (RGT.stepLip K) m]
    linarith

private theorem rgTower_temporal_nonexpansive (RGT : RGTower) (K : ℕ)
    (hStepLip : RGT.stepLip K ≤ 1) (T : ℕ) (x : RGT.space 0) :
    RGT.dist K (RGT.composeProj K ((RGT.step 0)^[T] x))
      ((RGT.step K)^[T] (RGT.composeProj K x)) ≤
    (T : ℝ) * RGT.cumDefect K := by
  have h1 := rgTower_temporal_error_bound RGT K T x
  have h2 := ms_sum_range_pow_le_nat (RGT.stepLip_nonneg K) hStepLip T
  have h3 : (∑ t ∈ Finset.range T, (RGT.stepLip K) ^ t) * RGT.cumDefect K ≤
      (T : ℝ) * RGT.cumDefect K :=
    mul_le_mul_of_nonneg_right h2 (rgTower_cumDefect_nonneg RGT K)
  exact le_trans h1 h3

private theorem rgTower_cumDefect_nonexpansive (RGT : RGTower)
    (hLip : ∀ k, RGT.lip k ≤ 1) (K : ℕ) :
    RGT.cumDefect K ≤ ∑ j ∈ Finset.range K, RGT.defect j := by
  induction K with
  | zero =>
    exact le_of_eq (Finset.sum_range_zero RGT.defect).symm
  | succ m ih =>
    change RGT.lip m * RGT.cumDefect m + RGT.defect m ≤ ∑ j ∈ Finset.range (m + 1), RGT.defect j
    rw [Finset.sum_range_succ]
    have hNonneg := rgTower_cumDefect_nonneg RGT m
    have hStep : RGT.lip m * RGT.cumDefect m ≤ RGT.cumDefect m := by
      have hMul := mul_le_mul_of_nonneg_right (hLip m) hNonneg
      rw [one_mul] at hMul
      exact hMul
    linarith

private theorem rgTower_cumDefect_zero (RGT : RGTower) (hZero : ∀ k, RGT.defect k = 0) (K : ℕ) :
    RGT.cumDefect K = 0 := by
  induction K with
  | zero => rfl
  | succ m ih =>
    change RGT.lip m * RGT.cumDefect m + RGT.defect m = 0
    rw [ih, hZero m]
    ring

/-- Concrete non-trivial strictly dimension-contracting dyadic modular `RGTower` of height `H`:
    tier `k` has state space `Fin (2 ^ (H - k))` (strictly halving cardinality at every tier
    `k < H`), bijective fixed-point-free cyclic dynamics `x ↦ (x + 1) mod 2^(H - k)`, discrete
    separating metric, and exact surjective `2`-to-`1` modular coarse-graining
    `x ↦ x mod 2^(H - (k + 1))`. -/
@[reducible] def dyadicRGTower (H : ℕ) : RGTower where
  space k := Fin (2 ^ (H - k))
  dist _ x y := if x = y then 0 else 1
  dist_self _ _ := ite_eq_left rfl
  dist_nonneg _ x y := by
    by_cases h : x = y
    · rw [ite_eq_left h]
    · rw [ite_eq_right h]; norm_num
  dist_triangle _ x y z := by
    by_cases hxy : x = y
    · rw [hxy]
      have hy : y = y := rfl
      rw [ite_eq_left hy, zero_add]
    · by_cases hyz : y = z
      · rw [hyz]
        have hz : z = z := rfl
        rw [ite_eq_left hz, add_zero]
      · by_cases hxz : x = z
        · rw [ite_eq_left hxz, ite_eq_right hxy, ite_eq_right hyz]; norm_num
        · rw [ite_eq_right hxz, ite_eq_right hxy, ite_eq_right hyz]; norm_num
  step k x := ⟨(x.val + 1) % 2 ^ (H - k), Nat.mod_lt _ (ms_pow2_pos (H - k))⟩
  proj k x := ⟨x.val % 2 ^ (H - (k + 1)), Nat.mod_lt _ (ms_pow2_pos (H - (k + 1)))⟩
  lip _ := 1
  lip_nonneg _ := by norm_num
  stepLip _ := 1
  stepLip_nonneg _ := by norm_num
  defect _ := 0
  defect_nonneg _ := le_refl 0
  proj_lip k x y := by
    by_cases hxy : x = y
    · rw [hxy]
      have hp :
          (⟨y.val % 2 ^ (H - (k + 1)), Nat.mod_lt _ (ms_pow2_pos (H - (k + 1)))⟩ :
            Fin (2 ^ (H - (k + 1)))) =
          ⟨y.val % 2 ^ (H - (k + 1)), Nat.mod_lt _ (ms_pow2_pos (H - (k + 1)))⟩ := rfl
      have hy : y = y := rfl
      rw [ite_eq_left hp, ite_eq_left hy, mul_zero]
    · rw [ite_eq_right hxy, mul_one]
      by_cases hp :
          (⟨x.val % 2 ^ (H - (k + 1)), Nat.mod_lt _ (ms_pow2_pos (H - (k + 1)))⟩ :
            Fin (2 ^ (H - (k + 1)))) =
          ⟨y.val % 2 ^ (H - (k + 1)), Nat.mod_lt _ (ms_pow2_pos (H - (k + 1)))⟩
      · rw [ite_eq_left hp]; norm_num
      · rw [ite_eq_right hp]
  step_lip k x y := by
    by_cases hxy : x = y
    · rw [hxy]
      have hs :
          (⟨(y.val + 1) % 2 ^ (H - k), Nat.mod_lt _ (ms_pow2_pos (H - k))⟩ :
            Fin (2 ^ (H - k))) =
          ⟨(y.val + 1) % 2 ^ (H - k), Nat.mod_lt _ (ms_pow2_pos (H - k))⟩ := rfl
      have hy : y = y := rfl
      rw [ite_eq_left hs, ite_eq_left hy, mul_zero]
    · rw [ite_eq_right hxy, mul_one]
      by_cases hs :
          (⟨(x.val + 1) % 2 ^ (H - k), Nat.mod_lt _ (ms_pow2_pos (H - k))⟩ :
            Fin (2 ^ (H - k))) =
          ⟨(y.val + 1) % 2 ^ (H - k), Nat.mod_lt _ (ms_pow2_pos (H - k))⟩
      · rw [ite_eq_left hs]; norm_num
      · rw [ite_eq_right hs]
  step_defect k x := by
    have hComm :
        (⟨((x.val + 1) % 2 ^ (H - k)) % 2 ^ (H - (k + 1)),
          Nat.mod_lt _ (ms_pow2_pos (H - (k + 1)))⟩ : Fin (2 ^ (H - (k + 1)))) =
        ⟨(x.val % 2 ^ (H - (k + 1)) + 1) % 2 ^ (H - (k + 1)),
          Nat.mod_lt _ (ms_pow2_pos (H - (k + 1)))⟩ := by
      apply Fin.ext
      dsimp only
      generalize x.val = m
      by_cases hk : k < H
      · have hSub : H - k = (H - (k + 1)) + 1 := by omega
        rw [hSub, Nat.pow_succ, ms_mod_mul_mod (m + 1) (2 ^ (H - (k + 1))) 2,
            Nat.add_mod (m % 2 ^ (H - (k + 1))) 1 (2 ^ (H - (k + 1))),
            Nat.mod_mod m (2 ^ (H - (k + 1))),
            ← Nat.add_mod m 1 (2 ^ (H - (k + 1)))]
      · have h1 : H - k = 0 := by omega
        have h2 : H - (k + 1) = 0 := by omega
        rw [h1, h2, Nat.pow_zero]
        simp only [Nat.mod_one]
    rw [ite_eq_left hComm]

private theorem dyadicRGTower_strict_contract (H k : ℕ) (hk : k < H) :
    Fintype.card ((dyadicRGTower H).space (k + 1)) < Fintype.card ((dyadicRGTower H).space k) := by
  change Fintype.card (Fin (2 ^ (H - (k + 1)))) < Fintype.card (Fin (2 ^ (H - k)))
  rw [Fintype.card_fin, Fintype.card_fin]
  have hSub : H - k = (H - (k + 1)) + 1 := by omega
  rw [hSub, Nat.pow_succ]
  have hPos : 0 < 2 ^ (H - (k + 1)) := ms_pow2_pos (H - (k + 1))
  omega

private theorem dyadicRGTower_proj_surj (H k : ℕ) :
    Function.Surjective ((dyadicRGTower H).proj k) := by
  intro y
  have hLe : 2 ^ (H - (k + 1)) ≤ 2 ^ (H - k) := ms_pow2_mono (by omega)
  refine ⟨⟨y.val, Nat.lt_of_lt_of_le y.isLt hLe⟩, ?_⟩
  apply Fin.ext
  exact Nat.mod_eq_of_lt y.isLt

private theorem dyadicRGTower_step_bij (H k : ℕ) :
    Function.Bijective ((dyadicRGTower H).step k) := by
  let m : ℕ := 2 ^ (H - k)
  have hmPos : 0 < m := ms_pow2_pos (H - k)
  let inv : Fin m → Fin m := fun x => ⟨(x.val + (m - 1)) % m, Nat.mod_lt _ hmPos⟩
  have hL : ∀ x : Fin m, inv ((dyadicRGTower H).step k x) = x := by
    intro x
    have hxLt : x.val < m := x.isLt
    apply Fin.ext
    change ((x.val + 1) % m + (m - 1)) % m = x.val
    by_cases hlt : x.val + 1 < m
    · rw [Nat.mod_eq_of_lt hlt]
      have hAdd : x.val + 1 + (m - 1) = x.val + m := by omega
      rw [hAdd, Nat.add_mod_right, Nat.mod_eq_of_lt hxLt]
    · have hm : x.val + 1 = m := by omega
      rw [hm, Nat.mod_self, Nat.zero_add, Nat.mod_eq_of_lt (by omega : m - 1 < m)]
      omega
  have hR : ∀ y : Fin m, (dyadicRGTower H).step k (inv y) = y := by
    intro y
    have hyLt : y.val < m := y.isLt
    apply Fin.ext
    change ((y.val + (m - 1)) % m + 1) % m = y.val
    by_cases hz : y.val = 0
    · rw [hz, Nat.zero_add, Nat.mod_eq_of_lt (by omega : m - 1 < m)]
      have hm : m - 1 + 1 = m := by omega
      rw [hm, Nat.mod_self]
    · have hAdd : y.val + (m - 1) = (y.val - 1) + m := by omega
      rw [hAdd, Nat.add_mod_right, Nat.mod_eq_of_lt (by omega : y.val - 1 < m)]
      have hy : y.val - 1 + 1 = y.val := by omega
      rw [hy, Nat.mod_eq_of_lt hyLt]
  refine ⟨fun a b h => ?_, fun y => ⟨inv y, hR y⟩⟩
  have hInv := congrArg inv h
  rw [hL a, hL b] at hInv
  exact hInv

private theorem dyadicRGTower_step_nofix (H k : ℕ) (hk : k < H)
    (x : (dyadicRGTower H).space k) : (dyadicRGTower H).step k x ≠ x := by
  let m : ℕ := 2 ^ (H - k)
  have hxLt : x.val < m := x.isLt
  have hmGe2 : 2 ≤ m := by
    have h1 : 1 ≤ H - k := by omega
    have h2 : 2 ^ 1 ≤ 2 ^ (H - k) := ms_pow2_mono h1
    rw [Nat.pow_one] at h2
    exact h2
  intro hEq
  have hv : (x.val + 1) % m = x.val := congrArg Fin.val hEq
  by_cases hlt : x.val + 1 < m
  · rw [Nat.mod_eq_of_lt hlt] at hv
    omega
  · have hm : x.val + 1 = m := by omega
    rw [hm, Nat.mod_self] at hv
    omega

private theorem dyadicRGTower_dist_sep (H k : ℕ) (u v : (dyadicRGTower H).space k) :
    (dyadicRGTower H).dist k u v = 0 → u = v := by
  intro h
  by_contra hne
  change (if u = v then (0 : ℝ) else 1) = 0 at h
  rw [ite_eq_right hne] at h
  norm_num at h

private theorem dyadicRGTower_closure (H K : ℕ) :
    (dyadicRGTower H).cumDefect K = 0 ∧
    Vibe.Compute.Lumpable ((dyadicRGTower H).step 0) 1 ((dyadicRGTower H).composeProj K) ∧
    (∀ (T : ℕ) (x : (dyadicRGTower H).space 0),
      (dyadicRGTower H).composeProj K (((dyadicRGTower H).step 0)^[T] x) =
        ((dyadicRGTower H).step K)^[T] ((dyadicRGTower H).composeProj K x)) := by
  have hCum0 : (dyadicRGTower H).cumDefect K = 0 :=
    rgTower_cumDefect_zero (dyadicRGTower H) (fun _ => rfl) K
  have hAllT : ∀ (T : ℕ) (x : (dyadicRGTower H).space 0),
      (dyadicRGTower H).composeProj K (((dyadicRGTower H).step 0)^[T] x) =
        ((dyadicRGTower H).step K)^[T] ((dyadicRGTower H).composeProj K x) := by
    intro T x
    have hLe := rgTower_temporal_error_bound (dyadicRGTower H) K T x
    rw [hCum0, mul_zero] at hLe
    have hGe := (dyadicRGTower H).dist_nonneg K
      ((dyadicRGTower H).composeProj K (((dyadicRGTower H).step 0)^[T] x))
      (((dyadicRGTower H).step K)^[T] ((dyadicRGTower H).composeProj K x))
    exact dyadicRGTower_dist_sep H K _ _ (le_antisymm hLe hGe)
  have hLump :
      Vibe.Compute.Lumpable ((dyadicRGTower H).step 0) 1 ((dyadicRGTower H).composeProj K) :=
    ⟨(dyadicRGTower H).step K, fun x => hAllT 1 x⟩
  exact ⟨hCum0, hLump, hAllT⟩

/-- Headline Theorem 1 (Exact Multiscale RG Tower Error Composition, Temporal Accumulation &
    Non-Trivial Dyadic Lumpable Closure):
    1. For ANY `RGTower` `RGT`, height `K : ℕ`, horizon `T : ℕ`, and microstate `x : RGT.space 0`:
       - `0 ≤ RGT.cumDefect K` and `RGT.cumDefect K = ∑_{j < K} ampFactor(j, K) * δ_j`,
       - 1-step defect bound `dist_K(π_K(U_0 x), U_K(π_K x)) ≤ RGT.cumDefect K`,
       - `T`-step temporal RG error accumulation bound
         `dist_K(π_K(U_0^T x), U_K^T(π_K x)) ≤ (∑_{t < T} (stepLip K)^t) * RGT.cumDefect K`,
         reducing to `T * RGT.cumDefect K` whenever macro dynamics is non-expansive (`stepLip K ≤ 1`).
    2. When every RG projection is non-expansive (`∀ k, lip k ≤ 1`), defects accumulate at most
       additively across tiers (`RGT.cumDefect K ≤ ∑_{j < K} δ_j`).
    3. Zero-defect closure: when every tier has `defect k = 0`, `RGT.cumDefect K = 0`, and
       whenever `dist K` separates points, `π_K` commutes with `U_0` for all times `T`, satisfies
       `Vibe.Compute.Lumpable (RGT.step 0) 1 (RGT.composeProj K)`, and is conflict-free via
       `Vibe.Compute.thm_lump_iff_no_conflict`.
    4. Constructive non-trivial witness (`dyadicRGTower H` for ANY height `H : ℕ`): strictly
       `2:1` dimension-contracting state spaces `Fin (2^(H - k))`, surjective projections,
       bijective fixed-point-free cyclic dynamics for all `k < H`, exact `0`-defect lumpable
       closure, and exact all-time `T`-step temporal commutation. -/
theorem thm_ms_rg_tower_error_composition :
    (∀ (RGT : RGTower) (K T : ℕ) (x : RGT.space 0),
      0 ≤ RGT.cumDefect K ∧
      RGT.cumDefect K = ∑ j ∈ Finset.range K, RGT.ampFactor j K * RGT.defect j ∧
      RGT.dist K (RGT.composeProj K (RGT.step 0 x)) (RGT.step K (RGT.composeProj K x)) ≤
        RGT.cumDefect K ∧
      RGT.dist K (RGT.composeProj K ((RGT.step 0)^[T] x))
        ((RGT.step K)^[T] (RGT.composeProj K x)) ≤
        (∑ t ∈ Finset.range T, (RGT.stepLip K) ^ t) * RGT.cumDefect K ∧
      (RGT.stepLip K ≤ 1 →
        RGT.dist K (RGT.composeProj K ((RGT.step 0)^[T] x))
          ((RGT.step K)^[T] (RGT.composeProj K x)) ≤
          (T : ℝ) * RGT.cumDefect K)) ∧
    (∀ (RGT : RGTower), (∀ k, RGT.lip k ≤ 1) →
      ∀ K : ℕ, RGT.cumDefect K ≤ ∑ j ∈ Finset.range K, RGT.defect j) ∧
    (∀ (RGT : RGTower), (∀ k, RGT.defect k = 0) →
      ∀ K : ℕ,
        RGT.cumDefect K = 0 ∧
        ((∀ u v : RGT.space K, RGT.dist K u v = 0 → u = v) →
          (∀ x : RGT.space 0,
            RGT.composeProj K (RGT.step 0 x) = RGT.step K (RGT.composeProj K x)) ∧
          (∀ (T : ℕ) (x : RGT.space 0),
            RGT.composeProj K ((RGT.step 0)^[T] x) = (RGT.step K)^[T] (RGT.composeProj K x)) ∧
          Vibe.Compute.Lumpable (RGT.step 0) 1 (RGT.composeProj K) ∧
          (∀ x y : RGT.space 0, RGT.composeProj K x = RGT.composeProj K y →
            RGT.composeProj K (RGT.step 0 x) = RGT.composeProj K (RGT.step 0 y)))) ∧
    (∀ H : ℕ,
      (∀ k : ℕ, k < H →
        Fintype.card ((dyadicRGTower H).space (k + 1)) < Fintype.card ((dyadicRGTower H).space k)) ∧
      (∀ k : ℕ, Function.Surjective ((dyadicRGTower H).proj k)) ∧
      (∀ k : ℕ, Function.Bijective ((dyadicRGTower H).step k)) ∧
      (∀ k : ℕ, k < H → ∀ x : (dyadicRGTower H).space k, (dyadicRGTower H).step k x ≠ x) ∧
      (∀ K : ℕ,
        (dyadicRGTower H).cumDefect K = 0 ∧
        Vibe.Compute.Lumpable ((dyadicRGTower H).step 0) 1 ((dyadicRGTower H).composeProj K) ∧
        (∀ (T : ℕ) (x : (dyadicRGTower H).space 0),
          (dyadicRGTower H).composeProj K (((dyadicRGTower H).step 0)^[T] x) =
            ((dyadicRGTower H).step K)^[T] ((dyadicRGTower H).composeProj K x)))) := by
  refine ⟨fun RGT K T x => ⟨rgTower_cumDefect_nonneg RGT K, rgTower_cumDefect_eq_sum RGT K,
      rgTower_error_bound RGT K x, rgTower_temporal_error_bound RGT K T x,
      fun hSL => rgTower_temporal_nonexpansive RGT K hSL T x⟩,
    fun RGT hLip K => rgTower_cumDefect_nonexpansive RGT hLip K, ?_, ?_⟩
  · intro RGT hZero K
    have hCum0 := rgTower_cumDefect_zero RGT hZero K
    refine ⟨hCum0, fun hSep => ?_⟩
    have hAllT : ∀ (T : ℕ) (x : RGT.space 0),
        RGT.composeProj K ((RGT.step 0)^[T] x) = (RGT.step K)^[T] (RGT.composeProj K x) := by
      intro T x
      have hLe := rgTower_temporal_error_bound RGT K T x
      rw [hCum0, mul_zero] at hLe
      have hGe := RGT.dist_nonneg K
        (RGT.composeProj K ((RGT.step 0)^[T] x))
        ((RGT.step K)^[T] (RGT.composeProj K x))
      exact hSep _ _ (le_antisymm hLe hGe)
    have hComm : ∀ x : RGT.space 0,
        RGT.composeProj K (RGT.step 0 x) = RGT.step K (RGT.composeProj K x) :=
      fun x => hAllT 1 x
    have hLump : Vibe.Compute.Lumpable (RGT.step 0) 1 (RGT.composeProj K) :=
      ⟨RGT.step K, hComm⟩
    have hNoConf :=
      (Vibe.Compute.thm_lump_iff_no_conflict (RGT.step 0) 1 (RGT.composeProj K)).mp hLump
    exact ⟨hComm, hAllT, hLump, hNoConf⟩
  · intro H
    exact ⟨dyadicRGTower_strict_contract H, dyadicRGTower_proj_surj H,
      dyadicRGTower_step_bij H, dyadicRGTower_step_nofix H, dyadicRGTower_closure H⟩


/-! ## Section 2: Causal Emergence 2.0, General Coarse-Grained Channels & Downward Compatibilism -/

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

/-- Hoel CE 1.0 determinism `ln n - ⟨H(M(i, ·))⟩`. -/
noncomputable def channelDeterminism {n : ℕ} (M : Fin n → Fin n → ℝ) : ℝ :=
  Real.log (n : ℝ) - meanRowEntropy M

/-- Hoel CE 1.0 degeneracy `ln n - H(E_D)`. -/
noncomputable def channelDegeneracy {n : ℕ} (M : Fin n → Fin n → ℝ) : ℝ :=
  Real.log (n : ℝ) - effectEntropy M

/-- Hoel CE 1.0 effective information `EI(M) = Determinism(M) - Degeneracy(M)`. -/
noncomputable def effectiveInfo {n : ℕ} (M : Fin n → Fin n → ℝ) : ℝ :=
  channelDeterminism M - channelDegeneracy M

/-- Hoel-Jansma (2025) CE 2.0 normalized determinism `Det(M) = 1 - ⟨H_row⟩ / ln n`. -/
noncomputable def detNorm {n : ℕ} (M : Fin n → Fin n → ℝ) : ℝ :=
  1 - meanRowEntropy M / Real.log (n : ℝ)

/-- Hoel-Jansma (2025) CE 2.0 normalized specificity `Spec(M) = H(E_D) / ln n`. -/
noncomputable def specNorm {n : ℕ} (M : Fin n → Fin n → ℝ) : ℝ :=
  effectEntropy M / Real.log (n : ℝ)

/-- Hoel-Jansma (2025) CE 2.0 causal primitives `CP(M) = Det(M) + Spec(M)`. -/
noncomputable def causalPrim {n : ℕ} (M : Fin n → Fin n → ℝ) : ℝ :=
  detNorm M + specNorm M

/-- Row-stochasticity of a finite Markov channel `M : Fin n → Fin n → ℝ`:
    all entries nonnegative and every row sums to `1`. -/
def IsRowStochastic {n : ℕ} (M : Fin n → Fin n → ℝ) : Prop :=
  (∀ i j : Fin n, 0 ≤ M i j) ∧ (∀ i : Fin n, (∑ j : Fin n, M i j) = 1)

/-- Fiber cardinality `|π⁻¹(a)|` of macrostate `a : Fin n` under `π : Fin m → Fin n`. -/
def fiberCard {m n : ℕ} (π : Fin m → Fin n) (a : Fin n) : ℕ :=
  (Finset.univ.filter (fun i : Fin m => π i = a)).card

/-- General coarse-grained Markov channel operator induced by uniform maximum-entropy
    interventions on each microstate fiber `π⁻¹(a)`:
    `(coarseChannel M π) a b = (1 / |π⁻¹(a)|) ∑_{i : π i = a} ∑_{j : π j = b} M i j`. -/
noncomputable def coarseChannel {m n : ℕ} (M : Fin m → Fin m → ℝ) (π : Fin m → Fin n)
    (a b : Fin n) : ℝ :=
  (∑ i : Fin m, if π i = a then (∑ j : Fin m, if π j = b then M i j else 0) else 0) /
    (fiberCard π a : ℝ)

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

private theorem ms_sum_ite_eq_self {n : ℕ} (k : Fin n) (c : ℝ) :
    (∑ b : Fin n, if k = b then c else 0) = c := by
  rw [Finset.sum_eq_single k]
  · rw [ite_eq_left rfl]
  · intro b _ hbk
    exact ite_eq_right (Ne.symm hbk)
  · intro hNot
    exact absurd (Finset.mem_univ k) hNot

private theorem ms_sum_ite_one_eq_fiberCard {m n : ℕ} (π : Fin m → Fin n) (a : Fin n) :
    (∑ i : Fin m, if π i = a then (1 : ℝ) else 0) = (fiberCard π a : ℝ) := by
  unfold fiberCard
  have h := Finset.sum_filter (s := (Finset.univ : Finset (Fin m)))
    (p := fun i : Fin m => π i = a) (f := fun _ => (1 : ℝ))
  rw [← h, Finset.sum_const, nsmul_eq_mul, mul_one]

private theorem fiberCard_pos_of_surj {m n : ℕ} (π : Fin m → Fin n)
    (hSurj : Function.Surjective π) (a : Fin n) : 0 < fiberCard π a := by
  obtain ⟨i0, hi0⟩ := hSurj a
  unfold fiberCard
  exact Finset.card_pos.mpr ⟨i0, Finset.mem_filter.mpr ⟨Finset.mem_univ i0, hi0⟩⟩

private theorem detChannel_isRowStochastic {n : ℕ} (f : Fin n → Fin n) :
    IsRowStochastic (fun i j => if f i = j then (1 : ℝ) else 0) := by
  refine ⟨?_, ?_⟩
  · intro i j
    dsimp only
    by_cases h : f i = j
    · rw [ite_eq_left h]; norm_num
    · rw [ite_eq_right h]
  · intro i
    exact ms_sum_ite_eq_self (f i) 1

private theorem coarseChannel_isRowStochastic {m n : ℕ}
    (M : Fin m → Fin m → ℝ) (hM : IsRowStochastic M)
    (π : Fin m → Fin n) (hSurj : Function.Surjective π) :
    IsRowStochastic (coarseChannel M π) := by
  refine ⟨?_, ?_⟩
  · intro a b
    unfold coarseChannel
    have hNum : 0 ≤ ∑ i : Fin m, if π i = a then
        (∑ j : Fin m, if π j = b then M i j else 0) else 0 := by
      refine Finset.sum_nonneg fun i _ => ?_
      by_cases hi : π i = a
      · rw [ite_eq_left hi]
        refine Finset.sum_nonneg fun j _ => ?_
        by_cases hj : π j = b
        · rw [ite_eq_left hj]
          exact hM.1 i j
        · rw [ite_eq_right hj]
      · rw [ite_eq_right hi]
    exact div_nonneg hNum (Nat.cast_nonneg _)
  · intro a
    have hCardPos : (0 : ℝ) < (fiberCard π a : ℝ) := by
      exact_mod_cast fiberCard_pos_of_surj π hSurj a
    have hCardNe : (fiberCard π a : ℝ) ≠ 0 := ne_of_gt hCardPos
    have hDiv : (∑ b : Fin n, coarseChannel M π a b) =
        (∑ b : Fin n, ∑ i : Fin m, if π i = a then
          (∑ j : Fin m, if π j = b then M i j else 0) else 0) * (fiberCard π a : ℝ)⁻¹ := by
      rw [Finset.sum_mul]
      refine Finset.sum_congr rfl fun b _ => ?_
      unfold coarseChannel
      rw [div_eq_mul_inv]
    rw [hDiv, Finset.sum_comm]
    have hInner : (∑ i : Fin m, ∑ b : Fin n, if π i = a then
        (∑ j : Fin m, if π j = b then M i j else 0) else 0) =
        (fiberCard π a : ℝ) := by
      have hStep : (∑ i : Fin m, ∑ b : Fin n, if π i = a then
          (∑ j : Fin m, if π j = b then M i j else 0) else 0) =
          ∑ i : Fin m, if π i = a then (1 : ℝ) else 0 := by
        refine Finset.sum_congr rfl fun i _ => ?_
        by_cases hi : π i = a
        · rw [ite_eq_left hi]
          have hIte : (∑ b : Fin n, if π i = a then
              (∑ j : Fin m, if π j = b then M i j else 0) else 0) =
              ∑ b : Fin n, ∑ j : Fin m, if π j = b then M i j else 0 :=
            Finset.sum_congr rfl fun _ _ => ite_eq_left hi
          rw [hIte, Finset.sum_comm]
          have hJ : (∑ j : Fin m, ∑ b : Fin n, if π j = b then M i j else 0) =
              ∑ j : Fin m, M i j :=
            Finset.sum_congr rfl fun j _ => ms_sum_ite_eq_self (π j) (M i j)
          rw [hJ, hM.2 i]
        · rw [ite_eq_right hi]
          exact Finset.sum_eq_zero fun _ _ => ite_eq_right hi
      rw [hStep, ms_sum_ite_one_eq_fiberCard]
    rw [hInner, mul_inv_cancel₀ hCardNe]

private theorem coarseChannel_det_of_lumpable {m n : ℕ}
    (f : Fin m → Fin m) (g : Fin n → Fin n) (π : Fin m → Fin n)
    (hSurj : Function.Surjective π) (hLump : ∀ i : Fin m, π (f i) = g (π i)) :
    coarseChannel (fun i j => if f i = j then (1 : ℝ) else 0) π =
      fun a b => if g a = b then (1 : ℝ) else 0 := by
  funext a b
  unfold coarseChannel
  have hCardPos : (0 : ℝ) < (fiberCard π a : ℝ) := by
    exact_mod_cast fiberCard_pos_of_surj π hSurj a
  have hCardNe : (fiberCard π a : ℝ) ≠ 0 := ne_of_gt hCardPos
  have hInner : ∀ i : Fin m, π i = a →
      (∑ j : Fin m, if π j = b then (if f i = j then (1 : ℝ) else 0) else 0) =
        if g a = b then (1 : ℝ) else 0 := by
    intro i hi
    rw [Finset.sum_eq_single (f i)]
    · have hfi : f i = f i := rfl
      rw [ite_eq_left hfi, hLump i, hi]
    · intro j _ hj
      have hNe : f i ≠ j := Ne.symm hj
      rw [ite_eq_right hNe]
      by_cases hpb : π j = b
      · rw [ite_eq_left hpb]
      · rw [ite_eq_right hpb]
    · intro hNot
      exact absurd (Finset.mem_univ (f i)) hNot
  have hOuter :
      (∑ i : Fin m, if π i = a then
        (∑ j : Fin m, if π j = b then (if f i = j then (1 : ℝ) else 0) else 0) else 0) =
      if g a = b then (fiberCard π a : ℝ) else 0 := by
    by_cases hgab : g a = b
    · rw [ite_eq_left hgab]
      have hEq : (∑ i : Fin m, if π i = a then
          (∑ j : Fin m, if π j = b then (if f i = j then (1 : ℝ) else 0) else 0) else 0) =
          ∑ i : Fin m, if π i = a then (1 : ℝ) else 0 := by
        refine Finset.sum_congr rfl fun i _ => ?_
        by_cases hi : π i = a
        · rw [ite_eq_left hi]
          rw [ite_eq_left hi]
          rw [hInner i hi, ite_eq_left hgab]
        · rw [ite_eq_right hi]
          rw [ite_eq_right hi]
      rw [hEq, ms_sum_ite_one_eq_fiberCard]
    · rw [ite_eq_right hgab]
      refine Finset.sum_eq_zero fun i _ => ?_
      by_cases hi : π i = a
      · rw [ite_eq_left hi, hInner i hi, ite_eq_right hgab]
      · rw [ite_eq_right hi]
  rw [hOuter]
  by_cases hgab : g a = b
  · rw [ite_eq_left hgab]
    rw [ite_eq_left hgab]
    exact div_self hCardNe
  · rw [ite_eq_right hgab]
    rw [ite_eq_right hgab]
    exact zero_div (fiberCard π a : ℝ)

private theorem ceProj43_surj : Function.Surjective ceProj43 := by
  intro y
  rcases y with ⟨v, hv⟩
  match v, hv with
  | 0, _ => exact ⟨⟨0, by decide⟩, rfl⟩
  | 1, _ => exact ⟨⟨2, by decide⟩, rfl⟩
  | 2, _ => exact ⟨⟨3, by decide⟩, rfl⟩
  | _ + 3, hv => omega

private theorem ceProj32_surj : Function.Surjective ceProj32 := by
  intro y
  rcases y with ⟨v, hv⟩
  match v, hv with
  | 0, _ => exact ⟨⟨0, by decide⟩, rfl⟩
  | 1, _ => exact ⟨⟨2, by decide⟩, rfl⟩
  | _ + 2, hv => omega

private theorem xlogx_zero : xlogx 0 = 0 := by
  unfold xlogx
  rw [ite_eq_left rfl]

private theorem xlogx_one : xlogx 1 = 0 := by
  unfold xlogx
  have h10 : (1 : ℝ) ≠ 0 := by norm_num
  rw [ite_eq_right h10, Real.log_one, mul_zero]

private theorem xlogx_ne_zero {p : ℝ} (hp : p ≠ 0) : xlogx p = p * Real.log p := by
  unfold xlogx
  rw [ite_eq_right hp]

private theorem detChannel_rowEntropy_zero {n : ℕ} (f : Fin n → Fin n) (i : Fin n) :
    rowEntropy (fun a b => if f a = b then (1 : ℝ) else 0) i = 0 := by
  unfold rowEntropy
  have hZero : ∑ j : Fin n, xlogx (if f i = j then (1 : ℝ) else 0) = 0 := by
    refine Finset.sum_eq_zero fun j _ => ?_
    by_cases h : f i = j
    · rw [ite_eq_left h, xlogx_one]
    · rw [ite_eq_right h, xlogx_zero]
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
    have h0 : ceMat4 0 0 = 0 := by unfold ceMat4; exact ite_eq_right (by decide)
    have h1 : ceMat4 1 0 = 0 := by unfold ceMat4; exact ite_eq_right (by decide)
    have h2 : ceMat4 2 0 = 0 := by unfold ceMat4; exact ite_eq_right (by decide)
    have h3 : ceMat4 3 0 = 1 := by unfold ceMat4; exact ite_eq_left (by decide)
    rw [h0, h1, h2, h3]
    norm_num
  · unfold effectDist
    rw [Fin.sum_univ_four]
    have h0 : ceMat4 0 1 = 0 := by unfold ceMat4; exact ite_eq_right (by decide)
    have h1 : ceMat4 1 1 = 0 := by unfold ceMat4; exact ite_eq_right (by decide)
    have h2 : ceMat4 2 1 = 0 := by unfold ceMat4; exact ite_eq_right (by decide)
    have h3 : ceMat4 3 1 = 0 := by unfold ceMat4; exact ite_eq_right (by decide)
    rw [h0, h1, h2, h3]
    norm_num
  · unfold effectDist
    rw [Fin.sum_univ_four]
    have h0 : ceMat4 0 2 = 0 := by unfold ceMat4; exact ite_eq_right (by decide)
    have h1 : ceMat4 1 2 = 0 := by unfold ceMat4; exact ite_eq_right (by decide)
    have h2 : ceMat4 2 2 = 0 := by unfold ceMat4; exact ite_eq_right (by decide)
    have h3 : ceMat4 3 2 = 0 := by unfold ceMat4; exact ite_eq_right (by decide)
    rw [h0, h1, h2, h3]
    norm_num
  · unfold effectDist
    rw [Fin.sum_univ_four]
    have h0 : ceMat4 0 3 = 1 := by unfold ceMat4; exact ite_eq_left (by decide)
    have h1 : ceMat4 1 3 = 1 := by unfold ceMat4; exact ite_eq_left (by decide)
    have h2 : ceMat4 2 3 = 1 := by unfold ceMat4; exact ite_eq_left (by decide)
    have h3 : ceMat4 3 3 = 0 := by unfold ceMat4; exact ite_eq_right (by decide)
    rw [h0, h1, h2, h3]
    norm_num

private theorem ceMat3_eff_vals :
    effectDist ceMat3 0 = 1 / 3 ∧
    effectDist ceMat3 1 = 0 ∧
    effectDist ceMat3 2 = 2 / 3 := by
  refine ⟨?_, ?_, ?_⟩
  · unfold effectDist
    rw [Fin.sum_univ_three]
    have h0 : ceMat3 0 0 = 0 := by unfold ceMat3; exact ite_eq_right (by decide)
    have h1 : ceMat3 1 0 = 0 := by unfold ceMat3; exact ite_eq_right (by decide)
    have h2 : ceMat3 2 0 = 1 := by unfold ceMat3; exact ite_eq_left (by decide)
    rw [h0, h1, h2]
    norm_num
  · unfold effectDist
    rw [Fin.sum_univ_three]
    have h0 : ceMat3 0 1 = 0 := by unfold ceMat3; exact ite_eq_right (by decide)
    have h1 : ceMat3 1 1 = 0 := by unfold ceMat3; exact ite_eq_right (by decide)
    have h2 : ceMat3 2 1 = 0 := by unfold ceMat3; exact ite_eq_right (by decide)
    rw [h0, h1, h2]
    norm_num
  · unfold effectDist
    rw [Fin.sum_univ_three]
    have h0 : ceMat3 0 2 = 1 := by unfold ceMat3; exact ite_eq_left (by decide)
    have h1 : ceMat3 1 2 = 1 := by unfold ceMat3; exact ite_eq_left (by decide)
    have h2 : ceMat3 2 2 = 0 := by unfold ceMat3; exact ite_eq_right (by decide)
    rw [h0, h1, h2]
    norm_num

private theorem ceMat2_eff_vals :
    effectDist ceMat2 0 = 1 / 2 ∧
    effectDist ceMat2 1 = 1 / 2 := by
  refine ⟨?_, ?_⟩
  · unfold effectDist
    rw [Fin.sum_univ_two]
    have h0 : ceMat2 0 0 = 0 := by unfold ceMat2; exact ite_eq_right (by decide)
    have h1 : ceMat2 1 0 = 1 := by unfold ceMat2; exact ite_eq_left (by decide)
    rw [h0, h1]
    norm_num
  · unfold effectDist
    rw [Fin.sum_univ_two]
    have h0 : ceMat2 0 1 = 1 := by unfold ceMat2; exact ite_eq_left (by decide)
    have h1 : ceMat2 1 1 = 0 := by unfold ceMat2; exact ite_eq_right (by decide)
    rw [h0, h1]
    norm_num

private theorem ceMat4_effEntropy :
    effectEntropy ceMat4 = 2 * Real.log 2 - (3 / 4 : ℝ) * Real.log 3 := by
  have h2Pos : (0 : ℝ) < 2 := by norm_num
  have h3Ne : (3 : ℝ) ≠ 0 := by norm_num
  have h4Ne : (4 : ℝ) ≠ 0 := by norm_num
  have h14Ne : (1 / 4 : ℝ) ≠ 0 := by norm_num
  have h34Ne : (3 / 4 : ℝ) ≠ 0 := by norm_num
  have h4Eq : (4 : ℝ) = (2 : ℝ) ^ 2 := by norm_num
  have hLog4 : Real.log (4 : ℝ) = 2 * Real.log 2 := by
    rw [h4Eq, ms_log_pow 2 h2Pos 2, Nat.cast_ofNat]
  have hLog14 : Real.log (1 / 4 : ℝ) = -(2 * Real.log 2) := by
    rw [one_div, Real.log_inv, hLog4]
  have hLog34 : Real.log (3 / 4 : ℝ) = Real.log 3 - 2 * Real.log 2 := by
    rw [Real.log_div h3Ne h4Ne, hLog4]
  unfold effectEntropy
  rw [Fin.sum_univ_four, ceMat4_eff_vals.1, ceMat4_eff_vals.2.1,
      ceMat4_eff_vals.2.2.1, ceMat4_eff_vals.2.2.2,
      xlogx_zero, xlogx_ne_zero h14Ne, xlogx_ne_zero h34Ne,
      hLog14, hLog34]
  ring

private theorem ceMat3_effEntropy :
    effectEntropy ceMat3 = Real.log 3 - (2 / 3 : ℝ) * Real.log 2 := by
  have h2Ne : (2 : ℝ) ≠ 0 := by norm_num
  have h3Ne : (3 : ℝ) ≠ 0 := by norm_num
  have h13Ne : (1 / 3 : ℝ) ≠ 0 := by norm_num
  have h23Ne : (2 / 3 : ℝ) ≠ 0 := by norm_num
  have hLog13 : Real.log (1 / 3 : ℝ) = -Real.log 3 := by
    rw [one_div, Real.log_inv]
  have hLog23 : Real.log (2 / 3 : ℝ) = Real.log 2 - Real.log 3 :=
    Real.log_div h2Ne h3Ne
  unfold effectEntropy
  rw [Fin.sum_univ_three, ceMat3_eff_vals.1, ceMat3_eff_vals.2.1, ceMat3_eff_vals.2.2,
      xlogx_zero, xlogx_ne_zero h13Ne, xlogx_ne_zero h23Ne,
      hLog13, hLog23]
  ring

private theorem ceMat2_effEntropy : effectEntropy ceMat2 = Real.log 2 := by
  have h12Ne : (1 / 2 : ℝ) ≠ 0 := by norm_num
  have hLog12 : Real.log (1 / 2 : ℝ) = -Real.log 2 := by
    rw [one_div, Real.log_inv]
  unfold effectEntropy
  rw [Fin.sum_univ_two, ceMat2_eff_vals.1, ceMat2_eff_vals.2,
      xlogx_ne_zero h12Ne, hLog12]
  ring

private theorem ceMat4_ei :
    effectiveInfo ceMat4 = 2 * Real.log 2 - (3 / 4 : ℝ) * Real.log 3 := by
  have hMean : meanRowEntropy ceMat4 = 0 := detChannel_meanRowEntropy_zero ceMicroMap
  unfold effectiveInfo channelDeterminism channelDegeneracy
  rw [hMean, ceMat4_effEntropy]
  ring

private theorem ceMat3_ei :
    effectiveInfo ceMat3 = Real.log 3 - (2 / 3 : ℝ) * Real.log 2 := by
  have hMean : meanRowEntropy ceMat3 = 0 := detChannel_meanRowEntropy_zero ceMesoMap
  unfold effectiveInfo channelDeterminism channelDegeneracy
  rw [hMean, ceMat3_effEntropy]
  ring

private theorem ceMat2_ei : effectiveInfo ceMat2 = Real.log 2 := by
  have hMean : meanRowEntropy ceMat2 = 0 := detChannel_meanRowEntropy_zero ceMacroMap
  unfold effectiveInfo channelDeterminism channelDegeneracy
  rw [hMean, ceMat2_effEntropy]
  ring

private theorem ceMat4_cp_vals :
    detNorm ceMat4 = 1 ∧
    specNorm ceMat4 = 1 - (3 / 8 : ℝ) * (Real.log 3 / Real.log 2) ∧
    causalPrim ceMat4 = 2 - (3 / 8 : ℝ) * (Real.log 3 / Real.log 2) := by
  have hDet : detNorm ceMat4 = 1 := by
    have hMean : meanRowEntropy ceMat4 = 0 := detChannel_meanRowEntropy_zero ceMicroMap
    unfold detNorm
    rw [hMean, zero_div, sub_zero]
  have h2Pos : (0 : ℝ) < 2 := by norm_num
  have h2Ne : (2 : ℝ) ≠ 0 := by norm_num
  have h12 : (1 : ℝ) < 2 := by norm_num
  have hLog2Ne : Real.log (2 : ℝ) ≠ 0 := ne_of_gt (Real.log_pos h12)
  have hCast4 : ((4 : ℕ) : ℝ) = 4 := by norm_num
  have h4Eq : (4 : ℝ) = (2 : ℝ) ^ 2 := by norm_num
  have hLog4 : Real.log (4 : ℝ) = 2 * Real.log 2 := by
    rw [h4Eq, ms_log_pow 2 h2Pos 2, Nat.cast_ofNat]
  have h38 : (3 / 4 : ℝ) * (2 : ℝ)⁻¹ = 3 / 8 := by norm_num
  have hSpec : specNorm ceMat4 = 1 - (3 / 8 : ℝ) * (Real.log 3 / Real.log 2) := by
    unfold specNorm
    rw [ceMat4_effEntropy, hCast4, hLog4,
        div_eq_mul_inv (2 * Real.log 2 - (3 / 4 : ℝ) * Real.log 3) (2 * Real.log 2),
        div_eq_mul_inv (Real.log 3) (Real.log 2), mul_inv_rev]
    calc (2 * Real.log 2 - (3 / 4 : ℝ) * Real.log 3) * ((Real.log 2)⁻¹ * (2 : ℝ)⁻¹)
        = (2 * (2 : ℝ)⁻¹) * (Real.log 2 * (Real.log 2)⁻¹) -
          ((3 / 4 : ℝ) * (2 : ℝ)⁻¹) * (Real.log 3 * (Real.log 2)⁻¹) := by ring
      _ = 1 * 1 - (3 / 8 : ℝ) * (Real.log 3 * (Real.log 2)⁻¹) := by
          rw [mul_inv_cancel₀ h2Ne, mul_inv_cancel₀ hLog2Ne, h38]
      _ = 1 - (3 / 8 : ℝ) * (Real.log 3 * (Real.log 2)⁻¹) := by ring
  refine ⟨hDet, hSpec, ?_⟩
  unfold causalPrim
  rw [hDet, hSpec]
  ring

private theorem ceMat3_cp_vals :
    detNorm ceMat3 = 1 ∧
    specNorm ceMat3 = 1 - (2 / 3 : ℝ) * (Real.log 2 / Real.log 3) ∧
    causalPrim ceMat3 = 2 - (2 / 3 : ℝ) * (Real.log 2 / Real.log 3) := by
  have hDet : detNorm ceMat3 = 1 := by
    have hMean : meanRowEntropy ceMat3 = 0 := detChannel_meanRowEntropy_zero ceMesoMap
    unfold detNorm
    rw [hMean, zero_div, sub_zero]
  have h13 : (1 : ℝ) < 3 := by norm_num
  have hLog3Ne : Real.log (3 : ℝ) ≠ 0 := ne_of_gt (Real.log_pos h13)
  have hCast3 : ((3 : ℕ) : ℝ) = 3 := by norm_num
  have hSpec : specNorm ceMat3 = 1 - (2 / 3 : ℝ) * (Real.log 2 / Real.log 3) := by
    unfold specNorm
    rw [ceMat3_effEntropy, hCast3,
        div_eq_mul_inv (Real.log 3 - (2 / 3 : ℝ) * Real.log 2) (Real.log 3),
        div_eq_mul_inv (Real.log 2) (Real.log 3)]
    calc (Real.log 3 - (2 / 3 : ℝ) * Real.log 2) * (Real.log 3)⁻¹
        = Real.log 3 * (Real.log 3)⁻¹ - (2 / 3 : ℝ) * (Real.log 2 * (Real.log 3)⁻¹) := by ring
      _ = 1 - (2 / 3 : ℝ) * (Real.log 2 * (Real.log 3)⁻¹) := by rw [mul_inv_cancel₀ hLog3Ne]
  refine ⟨hDet, hSpec, ?_⟩
  unfold causalPrim
  rw [hDet, hSpec]
  ring

private theorem ceMat2_cp_vals :
    detNorm ceMat2 = 1 ∧
    specNorm ceMat2 = 1 ∧
    causalPrim ceMat2 = 2 := by
  have hDet : detNorm ceMat2 = 1 := by
    have hMean : meanRowEntropy ceMat2 = 0 := detChannel_meanRowEntropy_zero ceMacroMap
    unfold detNorm
    rw [hMean, zero_div, sub_zero]
  have h12 : (1 : ℝ) < 2 := by norm_num
  have hLog2Ne : Real.log (2 : ℝ) ≠ 0 := ne_of_gt (Real.log_pos h12)
  have hCast2 : ((2 : ℕ) : ℝ) = 2 := by norm_num
  have hSpec : specNorm ceMat2 = 1 := by
    unfold specNorm
    rw [ceMat2_effEntropy, hCast2, div_self hLog2Ne]
  refine ⟨hDet, hSpec, ?_⟩
  unfold causalPrim
  rw [hDet, hSpec]
  ring

/-- Headline Theorem 2 (Causal Emergence 2.0, General Coarse-Grained Markov Channels &
    Downward Compatibilism):
    1. Exact CE 1.0 and CE 2.0 algebraic identities (`effectiveInfo = H(E_D) - ⟨H_row⟩`,
       `causalPrim = detNorm + specNorm`) and exact signed path apportioning telescoping sums
       `∑_{k < K} (ΔDet_k + ΔSpec_k) = CP_K - CP_0` and `∑_{k < K} ΔI_k = I_K - I_0`.
    2. General `coarseChannel M π` preserves row-stochasticity for ANY row-stochastic `M` and
       surjective `π`, and reduces exactly to the induced macro deterministic channel under any
       lumpable projection `π ∘ f = g ∘ π`.
    3. Reversible-embedded 3-scale witness `(ceMat4, ceMat3, ceMat2)` inside bijective
       `ceRevMicro : Fin 4 × Fin 4 → Fin 4 × Fin 4`:
       - `ceMat4, ceMat3, ceMat2` are row-stochastic with `ceMat3 = coarseChannel ceMat4 ceProj43`
         and `ceMat2 = coarseChannel ceMat3 ceProj32`,
       - strictly positive meso and macro contributions coexist in BOTH CE 1.0 `effectiveInfo`
         (`ΔEI_meso = (1/12) ln(3^21 / 2^32) > 0`, `ΔEI_macro = (1/3) ln(32 / 27) > 0`) AND
         Hoel-Jansma (2025) CE 2.0 `causalPrim` (`ΔCP_meso > 0`, `ΔCP_macro = (2/3) ln 2 / ln 3 > 0`,
         `ΔCP_tot = (3/8) ln 3 / ln 2 > 0`). -/
theorem thm_ms_causal_emergence_and_downward_compatibilism :
    (∀ {n : ℕ} (M : Fin n → Fin n → ℝ),
      effectiveInfo M = channelDeterminism M - channelDegeneracy M ∧
      effectiveInfo M = effectEntropy M - meanRowEntropy M ∧
      causalPrim M = detNorm M + specNorm M) ∧
    ((∀ (I : ℕ → ℝ) (K : ℕ), (∑ k ∈ Finset.range K, (I (k + 1) - I k)) = I K - I 0) ∧
     (∀ (det spec : ℕ → ℝ) (K : ℕ),
       (∑ k ∈ Finset.range K, ((det (k + 1) - det k) + (spec (k + 1) - spec k))) =
         (det K + spec K) - (det 0 + spec 0))) ∧
    ((∀ {m n : ℕ} (M : Fin m → Fin m → ℝ) (π : Fin m → Fin n),
        IsRowStochastic M → Function.Surjective π → IsRowStochastic (coarseChannel M π)) ∧
     (∀ {m n : ℕ} (f : Fin m → Fin m) (g : Fin n → Fin n) (π : Fin m → Fin n),
        Function.Surjective π → (∀ i, π (f i) = g (π i)) →
        coarseChannel (fun i j => if f i = j then (1 : ℝ) else 0) π =
          fun a b => if g a = b then (1 : ℝ) else 0)) ∧
    (Function.Bijective ceRevMicro ∧
     (∀ s : Fin 4, (ceRevMicro (s, ⟨0, by decide⟩)).1 = ceMicroMap s) ∧
     IsRowStochastic ceMat4 ∧
     IsRowStochastic ceMat3 ∧
     IsRowStochastic ceMat2 ∧
     coarseChannel ceMat4 ceProj43 = ceMat3 ∧
     coarseChannel ceMat3 ceProj32 = ceMat2 ∧
     effectiveInfo ceMat3 - effectiveInfo ceMat4 =
       (1 / 12 : ℝ) * Real.log ((3 : ℝ) ^ 21 / (2 : ℝ) ^ 32) ∧
     0 < effectiveInfo ceMat3 - effectiveInfo ceMat4 ∧
     effectiveInfo ceMat2 - effectiveInfo ceMat3 =
       (1 / 3 : ℝ) * Real.log (32 / 27 : ℝ) ∧
     0 < effectiveInfo ceMat2 - effectiveInfo ceMat3 ∧
     effectiveInfo ceMat2 - effectiveInfo ceMat4 =
       (1 / 4 : ℝ) * Real.log (27 / 16 : ℝ) ∧
     0 < effectiveInfo ceMat2 - effectiveInfo ceMat4 ∧
     0 < causalPrim ceMat3 - causalPrim ceMat4 ∧
     causalPrim ceMat2 - causalPrim ceMat3 = (2 / 3 : ℝ) * (Real.log 2 / Real.log 3) ∧
     0 < causalPrim ceMat2 - causalPrim ceMat3 ∧
     causalPrim ceMat2 - causalPrim ceMat4 = (3 / 8 : ℝ) * (Real.log 3 / Real.log 2) ∧
     0 < causalPrim ceMat2 - causalPrim ceMat4) := by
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
  have hCoarse43 : coarseChannel ceMat4 ceProj43 = ceMat3 :=
    coarseChannel_det_of_lumpable ceMicroMap ceMesoMap ceProj43 ceProj43_surj (by decide)
  have hCoarse32 : coarseChannel ceMat3 ceProj32 = ceMat2 :=
    coarseChannel_det_of_lumpable ceMesoMap ceMacroMap ceProj32 ceProj32_surj (by decide)
  have h2Pos : (0 : ℝ) < 2 := by norm_num
  have h3Pos : (0 : ℝ) < 3 := by norm_num
  have h12 : (1 : ℝ) < 2 := by norm_num
  have h13 : (1 : ℝ) < 3 := by norm_num
  have hLog2Pos : 0 < Real.log (2 : ℝ) := Real.log_pos h12
  have hLog3Pos : 0 < Real.log (3 : ℝ) := Real.log_pos h13
  have hLog2Ne : Real.log (2 : ℝ) ≠ 0 := ne_of_gt hLog2Pos
  have hLog3Ne : Real.log (3 : ℝ) ≠ 0 := ne_of_gt hLog3Pos
  have hMesoEq : effectiveInfo ceMat3 - effectiveInfo ceMat4 =
      (1 / 12 : ℝ) * Real.log ((3 : ℝ) ^ 21 / (2 : ℝ) ^ 32) := by
    have hNumNe : (3 : ℝ) ^ 21 ≠ 0 := ne_of_gt (pow_pos h3Pos 21)
    have hDenNe : (2 : ℝ) ^ 32 ≠ 0 := ne_of_gt (pow_pos h2Pos 32)
    have hRatio : Real.log ((3 : ℝ) ^ 21 / (2 : ℝ) ^ 32) = 21 * Real.log 3 - 32 * Real.log 2 := by
      rw [Real.log_div hNumNe hDenNe, ms_log_pow 3 h3Pos 21, ms_log_pow 2 h2Pos 32,
          Nat.cast_ofNat, Nat.cast_ofNat]
    rw [ceMat3_ei, ceMat4_ei, hRatio]
    ring
  have hMesoPos : 0 < effectiveInfo ceMat3 - effectiveInfo ceMat4 := by
    have hGt1 : (1 : ℝ) < (3 : ℝ) ^ 21 / (2 : ℝ) ^ 32 := by norm_num
    have hC12 : (0 : ℝ) < 1 / 12 := by norm_num
    rw [hMesoEq]
    exact mul_pos hC12 (Real.log_pos hGt1)
  have hMacroEq : effectiveInfo ceMat2 - effectiveInfo ceMat3 =
      (1 / 3 : ℝ) * Real.log (32 / 27 : ℝ) := by
    have h32Ne : (32 : ℝ) ≠ 0 := by norm_num
    have h27Ne : (27 : ℝ) ≠ 0 := by norm_num
    have h32 : (32 : ℝ) = (2 : ℝ) ^ 5 := by norm_num
    have h27 : (27 : ℝ) = (3 : ℝ) ^ 3 := by norm_num
    have hRatio : Real.log (32 / 27 : ℝ) = 5 * Real.log 2 - 3 * Real.log 3 := by
      rw [Real.log_div h32Ne h27Ne, h32, h27,
          ms_log_pow 2 h2Pos 5, ms_log_pow 3 h3Pos 3, Nat.cast_ofNat, Nat.cast_ofNat]
    rw [ceMat2_ei, ceMat3_ei, hRatio]
    ring
  have hMacroPos : 0 < effectiveInfo ceMat2 - effectiveInfo ceMat3 := by
    have hGt1 : (1 : ℝ) < 32 / 27 := by norm_num
    have hC3 : (0 : ℝ) < 1 / 3 := by norm_num
    rw [hMacroEq]
    exact mul_pos hC3 (Real.log_pos hGt1)
  have hLog2716 : Real.log (27 / 16 : ℝ) = 3 * Real.log 3 - 4 * Real.log 2 := by
    have h27Ne : (27 : ℝ) ≠ 0 := by norm_num
    have h16Ne : (16 : ℝ) ≠ 0 := by norm_num
    have h27 : (27 : ℝ) = (3 : ℝ) ^ 3 := by norm_num
    have h16 : (16 : ℝ) = (2 : ℝ) ^ 4 := by norm_num
    rw [Real.log_div h27Ne h16Ne, h27, h16,
        ms_log_pow 3 h3Pos 3, ms_log_pow 2 h2Pos 4, Nat.cast_ofNat, Nat.cast_ofNat]
  have hTotEq : effectiveInfo ceMat2 - effectiveInfo ceMat4 =
      (1 / 4 : ℝ) * Real.log (27 / 16 : ℝ) := by
    rw [ceMat2_ei, ceMat4_ei, hLog2716]
    ring
  have hTotPos : 0 < effectiveInfo ceMat2 - effectiveInfo ceMat4 := by
    have hGt1 : (1 : ℝ) < 27 / 16 := by norm_num
    have hC4 : (0 : ℝ) < 1 / 4 := by norm_num
    rw [hTotEq]
    exact mul_pos hC4 (Real.log_pos hGt1)
  have hCPMesoPos : 0 < causalPrim ceMat3 - causalPrim ceMat4 := by
    have hGt1 : (1 : ℝ) < 27 / 16 := by norm_num
    have hDiffPos : 0 < 3 * Real.log 3 - 4 * Real.log 2 := by
      rw [← hLog2716]
      exact Real.log_pos hGt1
    have hSumPos : 0 < 3 * Real.log 3 + 4 * Real.log 2 := by linarith
    have hNumPos : 0 < (3 * Real.log 3 - 4 * Real.log 2) * (3 * Real.log 3 + 4 * Real.log 2) :=
      mul_pos hDiffPos hSumPos
    have hDenPos : 0 < 24 * Real.log 2 * Real.log 3 := by positivity
    have hProdEq :
        (24 * Real.log 2 * Real.log 3) * (causalPrim ceMat3 - causalPrim ceMat4) =
          (3 * Real.log 3 - 4 * Real.log 2) * (3 * Real.log 3 + 4 * Real.log 2) := by
      rw [ceMat3_cp_vals.2.2, ceMat4_cp_vals.2.2,
          div_eq_mul_inv (Real.log 2) (Real.log 3),
          div_eq_mul_inv (Real.log 3) (Real.log 2)]
      calc (24 * Real.log 2 * Real.log 3) *
            ((2 - (2 / 3 : ℝ) * (Real.log 2 * (Real.log 3)⁻¹)) -
             (2 - (3 / 8 : ℝ) * (Real.log 3 * (Real.log 2)⁻¹)))
          = 9 * (Real.log 3) ^ 2 * (Real.log 2 * (Real.log 2)⁻¹) -
            16 * (Real.log 2) ^ 2 * (Real.log 3 * (Real.log 3)⁻¹) := by ring
        _ = 9 * (Real.log 3) ^ 2 * 1 - 16 * (Real.log 2) ^ 2 * 1 := by
            rw [mul_inv_cancel₀ hLog2Ne, mul_inv_cancel₀ hLog3Ne]
        _ = (3 * Real.log 3 - 4 * Real.log 2) * (3 * Real.log 3 + 4 * Real.log 2) := by ring
    by_contra hNotPos
    have hLe0 : causalPrim ceMat3 - causalPrim ceMat4 ≤ 0 := not_lt.mp hNotPos
    have hProdLe :
        (24 * Real.log 2 * Real.log 3) * (causalPrim ceMat3 - causalPrim ceMat4) ≤ 0 :=
      mul_nonpos_of_nonneg_of_nonpos (le_of_lt hDenPos) hLe0
    linarith
  have hCPMacroEq :
      causalPrim ceMat2 - causalPrim ceMat3 = (2 / 3 : ℝ) * (Real.log 2 / Real.log 3) := by
    rw [ceMat2_cp_vals.2.2, ceMat3_cp_vals.2.2]
    ring
  have hCPMacroPos : 0 < causalPrim ceMat2 - causalPrim ceMat3 := by
    have hC23 : (0 : ℝ) < 2 / 3 := by norm_num
    rw [hCPMacroEq]
    exact mul_pos hC23 (div_pos hLog2Pos hLog3Pos)
  have hCPTotEq :
      causalPrim ceMat2 - causalPrim ceMat4 = (3 / 8 : ℝ) * (Real.log 3 / Real.log 2) := by
    rw [ceMat2_cp_vals.2.2, ceMat4_cp_vals.2.2]
    ring
  have hCPTotPos : 0 < causalPrim ceMat2 - causalPrim ceMat4 := by
    have hC38 : (0 : ℝ) < 3 / 8 := by norm_num
    rw [hCPTotEq]
    exact mul_pos hC38 (div_pos hLog3Pos hLog2Pos)
  refine ⟨fun _ => ⟨rfl, by unfold effectiveInfo channelDeterminism channelDegeneracy; ring, rfl⟩,
    ⟨ms_sum_range_telescope, ?_⟩,
    ⟨fun M π hM hS => coarseChannel_isRowStochastic M hM π hS,
     fun f g π hS hL => coarseChannel_det_of_lumpable f g π hS hL⟩,
    ⟨hBij, by decide,
     detChannel_isRowStochastic ceMicroMap,
     detChannel_isRowStochastic ceMesoMap,
     detChannel_isRowStochastic ceMacroMap,
     hCoarse43, hCoarse32,
     hMesoEq, hMesoPos, hMacroEq, hMacroPos, hTotEq, hTotPos,
     hCPMesoPos, hCPMacroEq, hCPMacroPos, hCPTotEq, hCPTotPos⟩⟩
  intro det spec K
  have hRew :
      (∑ k ∈ Finset.range K, ((det (k + 1) - det k) + (spec (k + 1) - spec k))) =
        ∑ k ∈ Finset.range K, ((det (k + 1) + spec (k + 1)) - (det k + spec k)) :=
    Finset.sum_congr rfl fun _ _ => by ring
  rw [hRew]
  exact ms_sum_range_telescope (fun k => det k + spec k) K


/-! ## Section 3: Hammersley-Clifford Markov Blanket (`I(I; E | B) = 0`) & Derived Landauer Export -/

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

/-- Normalization predicate for a finite joint probability distribution over `I × (S × A) × E`. -/
def IsNormalizedJoint {I S A E : Type} [Fintype I] [Fintype S] [Fintype A] [Fintype E]
    (P : I → S × A → E → ℝ) : Prop :=
  (∀ i b e, 0 ≤ P i b e) ∧ (∑ i : I, ∑ b : S × A, ∑ e : E, P i b e) = 1

/-- Partition function `Z = ∑_{i, b, e} φ_I(i, b) φ_E(b, e)` of a Hammersley-Clifford local
    potential model with zero direct `I ↔ E` coupling. -/
def hcPartition {I S A E : Type} [Fintype I] [Fintype S] [Fintype A] [Fintype E]
    (φI : I → S × A → ℝ) (φE : S × A → E → ℝ) : ℝ :=
  ∑ i : I, ∑ b : S × A, ∑ e : E, φI i b * φE b e

/-- Normalized Hammersley-Clifford joint distribution `P(i, b, e) = Z⁻¹ φ_I(i, b) φ_E(b, e)`. -/
noncomputable def hcJoint {I S A E : Type} [Fintype I] [Fintype S] [Fintype A] [Fintype E]
    (φI : I → S × A → ℝ) (φE : S × A → E → ℝ) (i : I) (b : S × A) (e : E) : ℝ :=
  (hcPartition φI φE)⁻¹ * (φI i b * φE b e)

/-- Conditional mutual information `I(I; E | B)` in nats for a joint distribution `P`. -/
noncomputable def condMutInfo {I S A E : Type} [Fintype I] [Fintype S] [Fintype A] [Fintype E]
    (P : I → S × A → E → ℝ) : ℝ :=
  ∑ i : I, ∑ b : S × A, ∑ e : E,
    if P i b e = 0 then 0
    else P i b e *
      Real.log ((P i b e * mbBlanketMarg P b) / (mbIntJoint P i b * mbExtJoint P b e))

/-- Per-cycle exterior Landauer entropy export `ln |exterior_B(round^τ(S))|` (in nats) derived
    directly from the reversible pair-rule evolution `Vibe.Compute.round`. -/
noncomputable def cycleExteriorEntropy {V : Type} [DecidableEq V]
    (F : Equiv.Perm Pair) (s : Vibe.Compute.Schedule V) (B : Set V)
    (S : Finset (Vibe.Compute.Config V)) (τ : ℕ) : ℝ :=
  Real.log
    ((((fun y => Vibe.Compute.exterior B ((Vibe.Compute.round F s)^[τ] y)) '' ↑S).ncard : ℕ) : ℝ)

private theorem hcJoint_isNormalized {I S A E : Type}
    [Fintype I] [Fintype S] [Fintype A] [Fintype E]
    (φI : I → S × A → ℝ) (φE : S × A → E → ℝ)
    (hI : ∀ i b, 0 ≤ φI i b) (hE : ∀ b e, 0 ≤ φE b e)
    (hZ : 0 < hcPartition φI φE) :
    IsNormalizedJoint (hcJoint φI φE) := by
  refine ⟨?_, ?_⟩
  · intro i b e
    unfold hcJoint
    exact mul_nonneg (inv_nonneg.mpr (le_of_lt hZ)) (mul_nonneg (hI i b) (hE b e))
  · unfold hcJoint
    have hPull :
        (∑ i : I, ∑ b : S × A, ∑ e : E, (hcPartition φI φE)⁻¹ * (φI i b * φE b e)) =
        (hcPartition φI φE)⁻¹ * (∑ i : I, ∑ b : S × A, ∑ e : E, φI i b * φE b e) := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun b _ => ?_
      rw [Finset.mul_sum]
    rw [hPull]
    change (hcPartition φI φE)⁻¹ * hcPartition φI φE = 1
    exact inv_mul_cancel₀ (ne_of_gt hZ)

private theorem hcJoint_hasMarkovBlanket {I S A E : Type}
    [Fintype I] [Fintype S] [Fintype A] [Fintype E]
    (φI : I → S × A → ℝ) (φE : S × A → E → ℝ) :
    HasMarkovBlanket (hcJoint φI φE) := by
  intro i b e
  let Zinv : ℝ := (hcPartition φI φE)⁻¹
  let sI : ℝ := ∑ i' : I, φI i' b
  let sE : ℝ := ∑ e' : E, φE b e'
  have hInt : mbIntJoint (hcJoint φI φE) i b = Zinv * φI i b * sE := by
    unfold mbIntJoint hcJoint
    change (∑ e' : E, Zinv * (φI i b * φE b e')) = Zinv * φI i b * (∑ e' : E, φE b e')
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun _ _ => by ring
  have hExt : mbExtJoint (hcJoint φI φE) b e = Zinv * sI * φE b e := by
    unfold mbExtJoint hcJoint
    change (∑ i' : I, Zinv * (φI i' b * φE b e)) = Zinv * (∑ i' : I, φI i' b) * φE b e
    have hRew : (∑ i' : I, Zinv * (φI i' b * φE b e)) =
        ∑ i' : I, (Zinv * φE b e) * φI i' b :=
      Finset.sum_congr rfl fun _ _ => by ring
    rw [hRew, ← Finset.mul_sum]
    ring
  have hMarg : mbBlanketMarg (hcJoint φI φE) b = Zinv * sI * sE := by
    unfold mbBlanketMarg hcJoint
    change (∑ i' : I, ∑ e' : E, Zinv * (φI i' b * φE b e')) =
      Zinv * (∑ i' : I, φI i' b) * (∑ e' : E, φE b e')
    have hInner : (∑ i' : I, ∑ e' : E, Zinv * (φI i' b * φE b e')) =
        ∑ i' : I, (Zinv * sE) * φI i' b := by
      refine Finset.sum_congr rfl fun i' _ => ?_
      change (∑ e' : E, Zinv * (φI i' b * φE b e')) =
        (Zinv * (∑ e' : E, φE b e')) * φI i' b
      have hRew : (∑ e' : E, Zinv * (φI i' b * φE b e')) =
          ∑ e' : E, (Zinv * φI i' b) * φE b e' :=
        Finset.sum_congr rfl fun _ _ => by ring
      rw [hRew, ← Finset.mul_sum]
      ring
    rw [hInner, ← Finset.mul_sum]
    change (Zinv * (∑ e' : E, φE b e')) * (∑ i' : I, φI i' b) =
      Zinv * (∑ i' : I, φI i' b) * (∑ e' : E, φE b e')
    ring
  rw [hInt, hExt, hMarg]
  change (Zinv * (φI i b * φE b e)) * (Zinv * sI * sE) = (Zinv * φI i b * sE) * (Zinv * sI * φE b e)
  ring

private theorem condMutInfo_zero_of_markovBlanket {I S A E : Type}
    [Fintype I] [Fintype S] [Fintype A] [Fintype E]
    (P : I → S × A → E → ℝ) (hNonneg : ∀ i b e, 0 ≤ P i b e) (hMB : HasMarkovBlanket P) :
    condMutInfo P = 0 := by
  unfold condMutInfo
  refine Finset.sum_eq_zero fun i _ => Finset.sum_eq_zero fun b _ =>
    Finset.sum_eq_zero fun e _ => ?_
  by_cases hZero : P i b e = 0
  · rw [ite_eq_left hZero]
  · rw [ite_eq_right hZero]
    have hPos : 0 < P i b e := lt_of_le_of_ne (hNonneg i b e) (Ne.symm hZero)
    have hIntLe : P i b e ≤ mbIntJoint P i b :=
      Finset.single_le_sum (fun e' _ => hNonneg i b e') (Finset.mem_univ e)
    have hExtLe : P i b e ≤ mbExtJoint P b e :=
      Finset.single_le_sum (fun i' _ => hNonneg i' b e) (Finset.mem_univ i)
    have hIntPos : 0 < mbIntJoint P i b := lt_of_lt_of_le hPos hIntLe
    have hExtPos : 0 < mbExtJoint P b e := lt_of_lt_of_le hPos hExtLe
    have hDenNe : mbIntJoint P i b * mbExtJoint P b e ≠ 0 :=
      ne_of_gt (mul_pos hIntPos hExtPos)
    rw [hMB i b e, div_self hDenNe, Real.log_one, mul_zero]

private theorem ms_cycle_exterior_entropy_eq {V : Type} [DecidableEq V]
    (F : Equiv.Perm Pair) (s : Vibe.Compute.Schedule V) (B : Set V)
    (S : Finset (Vibe.Compute.Config V)) (τ k : ℕ) (x0 : Vibe.Compute.Config V)
    (hCard : S.card = 3 ^ k)
    (hRep : ∀ y ∈ S, ∀ v ∈ B,
      (Vibe.Compute.round F s)^[τ] y v = (Vibe.Compute.round F s)^[τ] x0 v) :
    ((fun y => Vibe.Compute.exterior B ((Vibe.Compute.round F s)^[τ] y)) '' ↑S).ncard = 3 ^ k ∧
    cycleExteriorEntropy F s B S τ = (k : ℝ) * Real.log 3 := by
  have hExp := ((Vibe.Compute.thm_cmp_landauer_export F s B S τ).2.1 x0 hRep).2
  rw [hCard] at hExp
  have h3Pos : (0 : ℝ) < 3 := by norm_num
  refine ⟨hExp, ?_⟩
  unfold cycleExteriorEntropy
  rw [hExp, ms_nat_cast_pow, Nat.cast_ofNat, ms_log_pow 3 h3Pos k]

private theorem ms_tcycle_landauer_export {V : Type} [DecidableEq V]
    (B : Set V) (T : ℕ)
    (F : ℕ → Equiv.Perm Pair) (sched : ℕ → Vibe.Compute.Schedule V)
    (S : ℕ → Finset (Vibe.Compute.Config V)) (τ k : ℕ → ℕ)
    (x0 : ℕ → Vibe.Compute.Config V)
    (hCard : ∀ t < T, (S t).card = 3 ^ (k t))
    (hRep : ∀ t < T, ∀ y ∈ S t, ∀ v ∈ B,
      (Vibe.Compute.round (F t) (sched t))^[τ t] y v =
      (Vibe.Compute.round (F t) (sched t))^[τ t] (x0 t) v) :
    (∑ t ∈ Finset.range T, cycleExteriorEntropy (F t) (sched t) B (S t) (τ t)) =
      (∑ t ∈ Finset.range T, (k t : ℝ)) * Real.log 3 ∧
    (∀ δ : ℕ, (∀ t < T, δ ≤ k t) →
      (T : ℝ) * (δ : ℝ) * Real.log 3 ≤
        ∑ t ∈ Finset.range T, cycleExteriorEntropy (F t) (sched t) B (S t) (τ t)) ∧
    (∀ δ : ℕ, 1 ≤ T → 1 ≤ δ → (∀ t < T, δ ≤ k t) →
      0 < ∑ t ∈ Finset.range T, cycleExteriorEntropy (F t) (sched t) B (S t) (τ t) ∧
      (∑ t ∈ Finset.range T, cycleExteriorEntropy (F t) (sched t) B (S t) (τ t)) ≠ 0) := by
  have hSum :
      (∑ t ∈ Finset.range T, cycleExteriorEntropy (F t) (sched t) B (S t) (τ t)) =
        (∑ t ∈ Finset.range T, (k t : ℝ)) * Real.log 3 := by
    rw [Finset.sum_mul]
    refine Finset.sum_congr rfl fun t ht => ?_
    have htLt : t < T := Finset.mem_range.mp ht
    exact (ms_cycle_exterior_entropy_eq (F t) (sched t) B (S t) (τ t) (k t) (x0 t)
      (hCard t htLt) (hRep t htLt)).2
  have h13 : (1 : ℝ) < 3 := by norm_num
  have hLog3Pos : 0 < Real.log (3 : ℝ) := Real.log_pos h13
  have hBound : ∀ δ : ℕ, (∀ t < T, δ ≤ k t) →
      (T : ℝ) * (δ : ℝ) * Real.log 3 ≤
        ∑ t ∈ Finset.range T, cycleExteriorEntropy (F t) (sched t) B (S t) (τ t) := by
    intro δ hδ
    rw [hSum]
    have hSumK : (T : ℝ) * (δ : ℝ) ≤ ∑ t ∈ Finset.range T, (k t : ℝ) := by
      rw [← ms_sum_range_const (δ : ℝ) T]
      refine Finset.sum_le_sum fun t ht => ?_
      exact_mod_cast hδ t (Finset.mem_range.mp ht)
    exact mul_le_mul_of_nonneg_right hSumK (le_of_lt hLog3Pos)
  refine ⟨hSum, hBound, ?_⟩
  intro δ hT hδ1 hδ
  have hTR : (0 : ℝ) < (T : ℝ) := by exact_mod_cast (by omega : 0 < T)
  have hδR : (0 : ℝ) < (δ : ℝ) := by exact_mod_cast (by omega : 0 < δ)
  have hPos : 0 < (T : ℝ) * (δ : ℝ) * Real.log 3 := mul_pos (mul_pos hTR hδR) hLog3Pos
  have hTotPos :
      0 < ∑ t ∈ Finset.range T, cycleExteriorEntropy (F t) (sched t) B (S t) (τ t) :=
    lt_of_lt_of_le hPos (hBound δ hδ)
  exact ⟨hTotPos, ne_of_gt hTotPos⟩

private theorem ms_tcycle_bath_capacity_export (n T : ℕ)
    (m : ℕ → ℕ) (g : ∀ t, Fin n × Fin (m t) → Fin n × Fin (m t))
    (S : ∀ t, Finset (Fin n × Fin (m t))) (k : ℕ → ℕ)
    (hInj : ∀ t < T, Function.Injective (g t))
    (hCard : ∀ t < T, (S t).card = 3 ^ (k t))
    (hMerge : ∀ t < T, ∀ a ∈ S t, ∀ b ∈ S t, (g t a).1 = (g t b).1) :
    (∀ t < T, 3 ^ (k t) ≤ m t ∧ (k t : ℝ) * Real.log 3 ≤ Real.log (m t : ℝ)) ∧
    (∑ t ∈ Finset.range T, (k t : ℝ)) * Real.log 3 ≤
      ∑ t ∈ Finset.range T, Real.log (m t : ℝ) ∧
    (∀ δ : ℕ, 1 ≤ T → 1 ≤ δ → (∀ t < T, δ ≤ k t) → ¬ ∀ t < T, m t = 1) := by
  have h3Pos : (0 : ℝ) < 3 := by norm_num
  have hEach : ∀ t < T, 3 ^ (k t) ≤ m t ∧ (k t : ℝ) * Real.log 3 ≤ Real.log (m t : ℝ) := by
    intro t ht
    have hMbp := (Vibe.MultiBodyPersistence.thm_mbp_active_building_open_sink_necessity.2
      (g t) (hInj t ht) (S t)).2.1 (hMerge t ht)
    have hLe : 3 ^ (k t) ≤ m t := by
      have h := hMbp.2.2
      rw [hCard t ht] at h
      exact h
    have hPow1 : 1 ≤ 3 ^ (k t) := Nat.one_le_pow (k t) 3 (by decide)
    have hPowPosR : (0 : ℝ) < ((3 ^ (k t) : ℕ) : ℝ) := by
      exact_mod_cast (by omega : 0 < 3 ^ (k t))
    have hLeR : ((3 ^ (k t) : ℕ) : ℝ) ≤ (m t : ℝ) := by exact_mod_cast hLe
    have hLogLe : Real.log ((3 ^ (k t) : ℕ) : ℝ) ≤ Real.log (m t : ℝ) :=
      Real.log_le_log hPowPosR hLeR
    rw [ms_nat_cast_pow, Nat.cast_ofNat, ms_log_pow 3 h3Pos (k t)] at hLogLe
    exact ⟨hLe, hLogLe⟩
  have hSumLe : (∑ t ∈ Finset.range T, (k t : ℝ)) * Real.log 3 ≤
      ∑ t ∈ Finset.range T, Real.log (m t : ℝ) := by
    rw [Finset.sum_mul]
    exact Finset.sum_le_sum fun t ht => (hEach t (Finset.mem_range.mp ht)).2
  refine ⟨hEach, hSumLe, ?_⟩
  intro δ hT hδ1 hδ hClosed
  have h0 : 0 < T := by omega
  have hLe0 := (hEach 0 h0).1
  have hM0 : m 0 = 1 := hClosed 0 h0
  have hK0 : 1 ≤ k 0 := Nat.le_trans hδ1 (hδ 0 h0)
  have hPow3 : 3 ≤ 3 ^ (k 0) := by
    cases hk0 : k 0 with
    | zero => omega
    | succ r =>
      have h1 : 1 ≤ 3 ^ r := Nat.one_le_pow r 3 (by decide)
      rw [Nat.pow_succ]
      omega
  omega

/-- Headline Theorem 3 (Hammersley-Clifford Markov Blanket & Derived Open-Sink Landauer Export):
    1. For ANY nonnegative local potentials `φI(i, b), φE(b, e)` (zero direct `I ↔ E` coupling)
       with `hcPartition φI φE > 0`, `hcJoint φI φE` is a genuine normalized joint probability
       distribution (`P ≥ 0`, `∑ P = 1`), satisfies `HasMarkovBlanket (hcJoint φI φE)`, factorizes
       conditionally `P(i, e | b) = P(i | b) P(e | b)` whenever `P(b) > 0`, and has exact zero
       conditional mutual information `condMutInfo (hcJoint φI φE) = 0` (`I(I; E | B) = 0`).
    2. Direct bridges to `Vibe.Compute.thm_cmp_closed_box_no_repair` and
       `Vibe.MultiBodyPersistence.thm_mbp_active_building_open_sink_necessity`: in any finite
       closed reversible box, a perturbed trajectory never meets the unperturbed trajectory and
       recurs in finite time `P > 0`, and no finite bijection strictly contracts every pair.
    3. Iterated `T`-cycle Landauer entropy export DERIVED directly from
       `Vibe.Compute.thm_cmp_landauer_export` (no assumed thermodynamic inequality): repairing
       `3^(k_t)` distinct hits onto `x0 t` on region `B` at each cycle `t < T` yields exact
       cumulative exterior entropy export `(∑_{t < T} k_t) ln 3`, lower-bounded by `T δ ln 3`
       whenever `δ ≤ k_t` and strictly nonzero (`≠ 0`) whenever `T ≥ 1, δ ≥ 1`.
    4. Iterated `T`-cycle finite-bath capacity lower bound DERIVED directly from
       `Vibe.MultiBodyPersistence.thm_mbp_active_building_open_sink_necessity`: repairing
       `3^(k_t)` perturbations via injective `g_t : Fin n × Fin (m_t) → Fin n × Fin (m_t)` forces
       `3^(k_t) ≤ m_t`, `(∑ k_t) ln 3 ≤ ∑ ln(m_t)`, and rules out a 1-state closed sink (`m_t = 1`). -/
theorem thm_ms_autopoietic_markov_blanket_open_sink :
    (∀ {I S A E : Type} [Fintype I] [Fintype S] [Fintype A] [Fintype E]
      (φI : I → S × A → ℝ) (φE : S × A → E → ℝ),
      (∀ i b, 0 ≤ φI i b) → (∀ b e, 0 ≤ φE b e) → 0 < hcPartition φI φE →
      IsNormalizedJoint (hcJoint φI φE) ∧
      HasMarkovBlanket (hcJoint φI φE) ∧
      condMutInfo (hcJoint φI φE) = 0 ∧
      (∀ (i : I) (b : S × A) (e : E), 0 < mbBlanketMarg (hcJoint φI φE) b →
        hcJoint φI φE i b e / mbBlanketMarg (hcJoint φI φE) b =
          (mbIntJoint (hcJoint φI φE) i b / mbBlanketMarg (hcJoint φI φE) b) *
          (mbExtJoint (hcJoint φI φE) b e / mbBlanketMarg (hcJoint φI φE) b))) ∧
    (∀ {I S A E : Type} [Fintype I] [Fintype S] [Fintype A] [Fintype E]
      (P : I → S × A → E → ℝ),
      (∀ i b e, 0 ≤ P i b e) → HasMarkovBlanket P → condMutInfo P = 0) ∧
    (∀ {V : Type} [DecidableEq V] [Finite V]
      (F : Equiv.Perm Pair) (s : Vibe.Compute.Schedule V)
      (x y : Vibe.Compute.Config V), x ≠ y →
      (∀ t : ℕ, (Vibe.Compute.round F s)^[t] y ≠ (Vibe.Compute.round F s)^[t] x) ∧
      (∃ P : ℕ, 0 < P ∧ (Vibe.Compute.round F s)^[P] y = y)) ∧
    (∀ {n : ℕ}, 2 ≤ n → ∀ (d : Fin n → Fin n → Int), MsFinMetric d →
      ∀ (f : Fin n → Fin n),
      (∀ x y, f x = f y → x = y) → (∀ y, ∃ x, f x = y) →
      ¬ ∀ x y, x ≠ y → d (f x) (f y) < d x y) ∧
    (∀ {V : Type} [DecidableEq V] (B : Set V) (T : ℕ)
      (F : ℕ → Equiv.Perm Pair) (sched : ℕ → Vibe.Compute.Schedule V)
      (S : ℕ → Finset (Vibe.Compute.Config V)) (τ k : ℕ → ℕ)
      (x0 : ℕ → Vibe.Compute.Config V),
      (∀ t < T, (S t).card = 3 ^ (k t)) →
      (∀ t < T, ∀ y ∈ S t, ∀ v ∈ B,
        (Vibe.Compute.round (F t) (sched t))^[τ t] y v =
        (Vibe.Compute.round (F t) (sched t))^[τ t] (x0 t) v) →
      (∑ t ∈ Finset.range T, cycleExteriorEntropy (F t) (sched t) B (S t) (τ t)) =
        (∑ t ∈ Finset.range T, (k t : ℝ)) * Real.log 3 ∧
      (∀ δ : ℕ, (∀ t < T, δ ≤ k t) →
        (T : ℝ) * (δ : ℝ) * Real.log 3 ≤
          ∑ t ∈ Finset.range T, cycleExteriorEntropy (F t) (sched t) B (S t) (τ t)) ∧
      (∀ δ : ℕ, 1 ≤ T → 1 ≤ δ → (∀ t < T, δ ≤ k t) →
        0 < ∑ t ∈ Finset.range T, cycleExteriorEntropy (F t) (sched t) B (S t) (τ t) ∧
        (∑ t ∈ Finset.range T, cycleExteriorEntropy (F t) (sched t) B (S t) (τ t)) ≠ 0)) ∧
    (∀ (n T : ℕ) (m : ℕ → ℕ) (g : ∀ t, Fin n × Fin (m t) → Fin n × Fin (m t))
      (S : ∀ t, Finset (Fin n × Fin (m t))) (k : ℕ → ℕ),
      (∀ t < T, Function.Injective (g t)) →
      (∀ t < T, (S t).card = 3 ^ (k t)) →
      (∀ t < T, ∀ a ∈ S t, ∀ b ∈ S t, (g t a).1 = (g t b).1) →
      (∀ t < T, 3 ^ (k t) ≤ m t ∧ (k t : ℝ) * Real.log 3 ≤ Real.log (m t : ℝ)) ∧
      (∑ t ∈ Finset.range T, (k t : ℝ)) * Real.log 3 ≤
        ∑ t ∈ Finset.range T, Real.log (m t : ℝ) ∧
      (∀ δ : ℕ, 1 ≤ T → 1 ≤ δ → (∀ t < T, δ ≤ k t) → ¬ ∀ t < T, m t = 1)) := by
  refine ⟨?_, condMutInfo_zero_of_markovBlanket, ?_, ?_, ms_tcycle_landauer_export,
    ms_tcycle_bath_capacity_export⟩
  · intro _ _ _ _ _ _ _ _ φI φE hI hE hZ
    have hNorm := hcJoint_isNormalized φI φE hI hE hZ
    have hMB := hcJoint_hasMarkovBlanket φI φE
    have hCMI := condMutInfo_zero_of_markovBlanket (hcJoint φI φE) hNorm.1 hMB
    refine ⟨hNorm, hMB, hCMI, ?_⟩
    intro i b e hPos
    have hNe : mbBlanketMarg (hcJoint φI φE) b ≠ 0 := ne_of_gt hPos
    have hEq := hMB i b e
    rw [div_eq_mul_inv, div_eq_mul_inv, div_eq_mul_inv]
    calc hcJoint φI φE i b e * (mbBlanketMarg (hcJoint φI φE) b)⁻¹
        = (hcJoint φI φE i b e * mbBlanketMarg (hcJoint φI φE) b) *
            (mbBlanketMarg (hcJoint φI φE) b)⁻¹ * (mbBlanketMarg (hcJoint φI φE) b)⁻¹ := by
            rw [mul_assoc (hcJoint φI φE i b e), mul_inv_cancel₀ hNe, mul_one]
      _ = (mbIntJoint (hcJoint φI φE) i b * mbExtJoint (hcJoint φI φE) b e) *
            (mbBlanketMarg (hcJoint φI φE) b)⁻¹ * (mbBlanketMarg (hcJoint φI φE) b)⁻¹ := by
            rw [hEq]
      _ = (mbIntJoint (hcJoint φI φE) i b * (mbBlanketMarg (hcJoint φI φE) b)⁻¹) *
            (mbExtJoint (hcJoint φI φE) b e * (mbBlanketMarg (hcJoint φI φE) b)⁻¹) := by
            ring
  · intro _ _ _ F s x y hxy
    have h := Vibe.Compute.thm_cmp_closed_box_no_repair F s x y hxy
    exact ⟨h.1, h.2.1⟩
  · intro _ hn d hd f hinj hsurj
    exact (Vibe.MultiBodyPersistence.thm_mbp_active_building_open_sink_necessity.1
      hn d hd f hinj hsurj).1


/-! ## Section 4: Deferred-Projection Escrow, Non-Associative Encapsulated Hoisting & Commuting-Projector Closure -/

/-- Free-monoid deferred-projection escrow channel carrying raw unprojected transfer `raw`. -/
structure EscrowChannel (S : Type) where
  raw : S → S

/-- Free-monoid composition of escrowed channels (raw composition with projection deferred). -/
def escrowMerge {S : Type} (E₁ E₂ : EscrowChannel S) : EscrowChannel S where
  raw s := E₂.raw (E₁.raw s)

/-- Final projected readout `P ∘ E.raw` applied only after all escrowed merges complete. -/
def escrowReadout {S : Type} (P : S → S) (E : EscrowChannel S) : S → S :=
  fun s => P (E.raw s)

/-- Single-gate boundary-encapsulated hoisting under a shared idempotent projector `P`:
    couples `A` then `B` and filters the joint output through `P` (`A ▷_P B := P ∘ B ∘ A`). -/
def singleGateHoist {S : Type} (P : S → S) (A B : S → S) : S → S :=
  fun s => P (B (A s))

/-- Two-sided bounded-interface projected composition `P ∘ B ∘ P ∘ A ∘ P` applying compression
    `P` at every encapsulation step. -/
def projCompose {S : Type} (P : S → S) (A B : S → S) : S → S :=
  fun s => P (B (P (A (P s))))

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

/-- Headline Theorem 4 (Deferred-Projection Escrow, Single-Projector Non-Associativity &
    Bounded-Interface Commuting-Projector Closure):
    1. **Free-Monoid Deferred-Projection Escrow:** `escrowMerge` is unconditionally associative
       (`escrowMerge (escrowMerge E₁ E₂) E₃ = escrowMerge E₁ (escrowMerge E₂ E₃)`) and yields
       identical `escrowReadout P` for every final boundary projector `P`.
    2. **Exact Single-Shared-Projector Characterization (`P ∘ C ∘ P = P ∘ C`):**
       For ANY idempotent boundary projector `P : S → S` (`P ∘ P = P`) and ANY outer transfer `C`,
       `singleGateHoist P` is associative for all `A, B` IF AND ONLY IF `∀ x, P (C (P x)) = P (C x)`.
       Moreover, even with a SINGLE shared idempotent projector `gateB3` on `Fin 3`, violating
       `P ∘ C ∘ P = P ∘ C` (`gateB3 (shift3 (gateB3 1)) = 0 ≠ 2 = gateB3 (shift3 1)`) breaks
       associativity strictly on channel `0` (`0 ≠ 2`).
    3. **Two-Sided Bounded-Interface Projected Compression (`projCompose P`):**
       For any idempotent `P`, step-by-step projected composition `P ∘ B ∘ P ∘ A ∘ P` is strictly
       associative, and whenever `B, C` commute with `P` it collapses losslessly to
       `P ∘ C ∘ B ∘ A ∘ P`.
    4. **Multi-Blanket Non-Associativity & Commuting-Interface Closure:**
       Non-commuting idempotent gates `(ceBlanketA, ceBlanketB, ceBlanketC)` break `hoistBlanket`
       associativity (`0 ≠ 2`), whereas pairwise-commuting idempotent gates commuting with `C.act`
       restore exact associativity, lossless transfer `π_C ∘ π_B ∘ π_A ∘ C.act ∘ B.act ∘ A.act`,
       and gate idempotence. -/
theorem thm_ms_encapsulated_hoisting_nonassoc_and_escrow :
    (∀ {S : Type} (P : S → S) (E₁ E₂ E₃ : EscrowChannel S),
      escrowMerge (escrowMerge E₁ E₂) E₃ = escrowMerge E₁ (escrowMerge E₂ E₃) ∧
      escrowReadout P (escrowMerge (escrowMerge E₁ E₂) E₃) =
        escrowReadout P (escrowMerge E₁ (escrowMerge E₂ E₃))) ∧
    ((∀ {S : Type} (P C : S → S),
        (∀ s, P (P s) = P s) →
        ((∀ A B : S → S,
            singleGateHoist P (singleGateHoist P A B) C =
              singleGateHoist P A (singleGateHoist P B C)) ↔
          (∀ x : S, P (C (P x)) = P (C x)))) ∧
     ((∀ s : Fin 3, gateB3 (gateB3 s) = gateB3 s) ∧
      gateB3 (shift3 (gateB3 ⟨1, by decide⟩)) = ⟨0, by decide⟩ ∧
      gateB3 (shift3 ⟨1, by decide⟩) = ⟨2, by decide⟩ ∧
      singleGateHoist gateB3 (singleGateHoist gateB3 id shift3) shift3 ⟨0, by decide⟩ =
        ⟨0, by decide⟩ ∧
      singleGateHoist gateB3 id (singleGateHoist gateB3 shift3 shift3) ⟨0, by decide⟩ =
        ⟨2, by decide⟩ ∧
      singleGateHoist gateB3 (singleGateHoist gateB3 id shift3) shift3 ≠
        singleGateHoist gateB3 id (singleGateHoist gateB3 shift3 shift3))) ∧
    (∀ {S : Type} (P A B C : S → S),
      (∀ s, P (P s) = P s) →
      projCompose P (projCompose P A B) C = projCompose P A (projCompose P B C) ∧
      ((∀ s, B (P s) = P (B s)) → (∀ s, C (P s) = P (C s)) →
        ∀ s, projCompose P (projCompose P A B) C s = P (C (B (A (P s)))))) ∧
    (((∀ s : Fin 3, ceBlanketA.gate (ceBlanketA.gate s) = ceBlanketA.gate s) ∧
      (∀ s : Fin 3, ceBlanketB.gate (ceBlanketB.gate s) = ceBlanketB.gate s) ∧
      (∀ s : Fin 3, ceBlanketC.gate (ceBlanketC.gate s) = ceBlanketC.gate s) ∧
      ceBlanketB.gate (ceBlanketC.gate ⟨1, by decide⟩) ≠
        ceBlanketC.gate (ceBlanketB.gate ⟨1, by decide⟩) ∧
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
         (hoistBlanket (hoistBlanket A B) C).gate s))) := by
  have hSingleL0 :
      singleGateHoist gateB3 (singleGateHoist gateB3 id shift3) shift3 ⟨0, by decide⟩ =
        ⟨0, by decide⟩ := by decide
  have hSingleR0 :
      singleGateHoist gateB3 id (singleGateHoist gateB3 shift3 shift3) ⟨0, by decide⟩ =
        ⟨2, by decide⟩ := by decide
  have hSingleNe :
      singleGateHoist gateB3 (singleGateHoist gateB3 id shift3) shift3 ≠
        singleGateHoist gateB3 id (singleGateHoist gateB3 shift3 shift3) := by
    intro hEq
    have h0 := congrFun hEq ⟨0, by decide⟩
    rw [hSingleL0, hSingleR0] at h0
    exact (by decide : (⟨0, by decide⟩ : Fin 3) ≠ ⟨2, by decide⟩) h0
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
  refine ⟨fun _ _ _ _ => ⟨rfl, rfl⟩,
    ⟨?_, ⟨by decide, by decide, by decide, hSingleL0, hSingleR0, hSingleNe⟩⟩,
    ?_,
    ⟨⟨by decide, by decide, by decide, by decide, hNonAssoc⟩, ?_⟩⟩
  · intro _ P C hIdem
    constructor
    · intro hAssoc x
      have h := congrFun (hAssoc id id) x
      change P (C (P x)) = P (P (C x)) at h
      rw [hIdem (C x)] at h
      exact h
    · intro hInv A B
      funext s
      change P (C (P (B (A s)))) = P (P (C (B (A s))))
      rw [hInv (B (A s)), hIdem (C (B (A s)))]
  · intro _ P A B C hIdem
    refine ⟨?_, ?_⟩
    · funext s
      change P (C (P (P (B (P (A (P (P s)))))))) =
        P (P (C (P (B (P (P (A (P s))))))))
      rw [hIdem s, hIdem (B (P (A (P s)))), hIdem (A (P s)), hIdem (C (P (B (P (A (P s))))))]
    · intro hCommB hCommC s
      change P (C (P (P (B (P (A (P (P s)))))))) = P (C (B (A (P s))))
      rw [hIdem s, hIdem (B (P (A (P s)))), hCommB (A (P s)), hIdem (B (A (P s))),
          hCommC (B (A (P s))), hIdem (C (B (A (P s))))]
  · intro S A B C hIdA hIdB hIdC hAB hAC hBC hCA hCB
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
        _ = C.gate (C.gate (B.gate (A.gate (B.gate (C.act x))))) := by
            rw [hBC (A.gate (B.gate (C.act x)))]
        _ = C.gate (B.gate (A.gate (B.gate (C.act x)))) := by
            rw [hIdC (B.gate (A.gate (B.gate (C.act x))))]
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


/-! ## Section 5: Hyperbolic Geodesic Ball `|B_R|` `O(log N)` Binding vs Euclidean `N^(1/d)` Horizon -/

/-- Exact real `d`-th root `x^(1/d) = exp(ln x / d)` for positive `x : ℝ` and `d ≥ 1`. -/
noncomputable def realNthRoot (x : ℝ) (d : ℕ) : ℝ :=
  Real.exp (Real.log x / (d : ℝ))

/-- Euclidean `d`-dimensional polynomial volume envelope `C * (R + 1)^d`. -/
def euclidVolBound (C : ℝ) (d : ℕ) (R : ℝ) : ℝ :=
  C * (R + 1) ^ d

/-- Exact `{3,4,3,4}` geodesic causal ball volume `|B_R| = ∑_{r=0}^R |∂B_r|`. -/
def ballCapacity (R : ℕ) : ℕ :=
  ∑ r ∈ Finset.range (R + 1), ballShell r

private theorem ms_cuspShell_le_ballShell (r : ℕ) : cuspShell r ≤ ballShell r := by
  unfold cuspShell ballShell
  omega

private theorem ms_cuspBallCapacity_eq_sum (R : ℕ) :
    Vibe.Compute.Associative3434.cuspBallCapacity R = ∑ r ∈ Finset.range (R + 1), cuspShell r := by
  induction R with
  | zero =>
    unfold Vibe.Compute.Associative3434.cuspBallCapacity
    rw [Finset.sum_range_succ, Finset.sum_range_zero, Nat.zero_add]
  | succ k ih =>
    change Vibe.Compute.Associative3434.cuspBallCapacity k + cuspShell (k + 1) =
      ∑ r ∈ Finset.range (k + 2), cuspShell r
    rw [Finset.sum_range_succ, ih]

private theorem ms_cuspBallCapacity_le_ballCapacity (R : ℕ) :
    Vibe.Compute.Associative3434.cuspBallCapacity R ≤ ballCapacity R := by
  rw [ms_cuspBallCapacity_eq_sum]
  unfold ballCapacity
  exact Finset.sum_le_sum fun r _ => ms_cuspShell_le_ballShell r

private theorem ms_cuspShell_le_cuspBallCapacity (R : ℕ) :
    cuspShell R ≤ Vibe.Compute.Associative3434.cuspBallCapacity R := by
  cases R with
  | zero => exact Nat.le_refl _
  | succ k =>
    change cuspShell (k + 1) ≤
      Vibe.Compute.Associative3434.cuspBallCapacity k + cuspShell (k + 1)
    omega

private theorem ms_pow18_le_ballCapacity (R : ℕ) : 18 ^ R ≤ ballCapacity R :=
  Nat.le_trans (Nat.le_trans (thm_unconditional_cusp_shell_exp R)
    (ms_cuspShell_le_cuspBallCapacity R)) (ms_cuspBallCapacity_le_ballCapacity R)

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

/-- Headline Theorem 5 (Hyperbolic Geodesic Ball `|B_R|` `O(log N)` Binding vs Euclidean Horizon):
    Bridged directly to `Vibe.CuspGrowth`:
    1. Exact shell and ball dominance on `{3,4,3,4}`: `∀ r, cuspShell r ≤ ballShell r`,
       `18^R ≤ cuspShell R ≤ cuspBallCapacity R ≤ ballCapacity R`, with exact initial geodesic
       ball volumes `ballCapacity 0 = 1`, `ballCapacity 1 = 25`, `ballCapacity 2 = 481`,
       `ballCapacity 3 = 8857`, and logarithmic round-trip latency
       `2 R ≤ 2 * (ln N / ln 18 + 1)` integrating any target volume `N ≥ 1` inside `|B_R|`.
    2. Euclidean `d`-dimensional polynomial horizon lower bound: `N ≤ C (R + 1)^d` forces
       `R ≥ (N / C)^(1/d) - 1` and round-trip latency `2 R ≥ 2 ((N / C)^(1/d) - 1)`.
    3. Explicit cubic crossover: for EVERY `C : ℕ` and `R ≥ C + 1`,
       `C * (R + 1)^3 < 18^R ≤ cuspBallCapacity R ≤ ballCapacity R`, and for EVERY real `C > 0`,
       there exists `R₀` beyond which `euclidVolBound C 3 R < 18^R ≤ ballCapacity R`. -/
theorem thm_ms_hyperbolic_binding_vs_euclidean_horizon :
    ((cuspShell 0 = 1 ∧ ∀ R : ℕ, 18 * cuspShell R ≤ cuspShell (R + 1)) ∧
     (∀ R : ℕ, 18 ^ R ≤ cuspShell R ∧
       cuspShell R ≤ ballShell R ∧
       cuspShell R ≤ Vibe.Compute.Associative3434.cuspBallCapacity R ∧
       Vibe.Compute.Associative3434.cuspBallCapacity R ≤ ballCapacity R) ∧
     (ballCapacity 0 = 1 ∧ ballCapacity 1 = 25 ∧ ballCapacity 2 = 481 ∧ ballCapacity 3 = 8857) ∧
     (∀ N : ℝ, 1 ≤ N →
       ∃ R : ℕ, N ≤ (Vibe.Compute.Associative3434.cuspBallCapacity R : ℝ) ∧
         N ≤ (ballCapacity R : ℝ) ∧
         2 * (R : ℝ) ≤ 2 * (Real.log N / Real.log 18 + 1))) ∧
    (∀ (d : ℕ) (C N R : ℝ), 1 ≤ d → 0 < C → 0 < N → 0 ≤ R →
      N ≤ euclidVolBound C d R →
      realNthRoot (N / C) d ^ d = N / C ∧
      realNthRoot (N / C) d - 1 ≤ R ∧
      2 * (realNthRoot (N / C) d - 1) ≤ 2 * R) ∧
    ((∀ (C R : ℕ), C + 1 ≤ R →
      C * (R + 1) ^ 3 < 18 ^ R ∧
      C * (R + 1) ^ 3 < cuspShell R ∧
      C * (R + 1) ^ 3 < Vibe.Compute.Associative3434.cuspBallCapacity R ∧
      C * (R + 1) ^ 3 < ballCapacity R) ∧
     (∀ C : ℝ, 0 < C → ∃ R₀ : ℕ, ∀ R : ℕ, R₀ ≤ R →
       euclidVolBound C 3 (R : ℝ) < (18 : ℝ) ^ R ∧
       euclidVolBound C 3 (R : ℝ) < (ballCapacity R : ℝ)) ∧
     ((1 + 1) ^ 3 < 18 ^ 1 ∧ (2 + 1) ^ 3 < 18 ^ 2 ∧ (3 + 1) ^ 3 < 18 ^ 3)) := by
  have hBallInit :
      ballCapacity 0 = 1 ∧ ballCapacity 1 = 25 ∧ ballCapacity 2 = 481 ∧ ballCapacity 3 = 8857 := by
    have h0 := thm_foata_exact_initial_values.1.1
    have h1 := thm_foata_exact_initial_values.1.2.1
    have h2 := thm_foata_exact_initial_values.1.2.2.1
    have h3 := thm_foata_exact_initial_values.1.2.2.2.1
    have hb0 : ballCapacity 0 = 1 := by
      unfold ballCapacity
      rw [Finset.sum_range_succ, Finset.sum_range_zero]
      omega
    have hb1 : ballCapacity 1 = 25 := by
      unfold ballCapacity
      rw [Finset.sum_range_succ, Finset.sum_range_succ, Finset.sum_range_zero]
      omega
    have hb2 : ballCapacity 2 = 481 := by
      unfold ballCapacity
      rw [Finset.sum_range_succ, Finset.sum_range_succ, Finset.sum_range_succ,
          Finset.sum_range_zero]
      omega
    have hb3 : ballCapacity 3 = 8857 := by
      unfold ballCapacity
      rw [Finset.sum_range_succ, Finset.sum_range_succ, Finset.sum_range_succ,
          Finset.sum_range_succ, Finset.sum_range_zero]
      omega
    exact ⟨hb0, hb1, hb2, hb3⟩
  refine ⟨⟨thm_cusp_growth_ge_18,
      fun R => ⟨thm_unconditional_cusp_shell_exp R, ms_cuspShell_le_ballShell R,
        ms_cuspShell_le_cuspBallCapacity R, ms_cuspBallCapacity_le_ballCapacity R⟩,
      hBallInit, ?_⟩,
    ?_, ⟨?_, ?_, by decide⟩⟩
  · intro N hN
    obtain ⟨R, hNR, hLogR⟩ := ms_exists_log_radius 18 (by decide) N hN
    rw [Nat.cast_ofNat] at hNR hLogR
    have hCapNat : 18 ^ R ≤ Vibe.Compute.Associative3434.cuspBallCapacity R :=
      Nat.le_trans (thm_unconditional_cusp_shell_exp R) (ms_cuspShell_le_cuspBallCapacity R)
    have hCapR : (18 : ℝ) ^ R ≤ (Vibe.Compute.Associative3434.cuspBallCapacity R : ℝ) := by
      have hCast : ((18 ^ R : ℕ) : ℝ) ≤ (Vibe.Compute.Associative3434.cuspBallCapacity R : ℝ) := by
        exact_mod_cast hCapNat
      rw [ms_nat_cast_pow, Nat.cast_ofNat] at hCast
      exact hCast
    have hBallR : (Vibe.Compute.Associative3434.cuspBallCapacity R : ℝ) ≤ (ballCapacity R : ℝ) := by
      exact_mod_cast ms_cuspBallCapacity_le_ballCapacity R
    exact ⟨R, le_trans hNR hCapR, le_trans (le_trans hNR hCapR) hBallR, by linarith⟩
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
    have h3 := Nat.lt_of_lt_of_le h2 (ms_cuspShell_le_cuspBallCapacity R)
    exact ⟨h1, h2, h3, Nat.lt_of_lt_of_le h3 (ms_cuspBallCapacity_le_ballCapacity R)⟩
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
    have hBallR : (18 : ℝ) ^ R ≤ (ballCapacity R : ℝ) := by
      have hCast : ((18 ^ R : ℕ) : ℝ) ≤ (ballCapacity R : ℝ) := by
        exact_mod_cast ms_pow18_le_ballCapacity R
      rw [ms_nat_cast_pow, Nat.cast_ofNat] at hCast
      exact hCast
    exact ⟨hEuclidLt, lt_of_lt_of_le hEuclidLt hBallR⟩


/-! ## Section 6: 24-Slot Min-Cut Lower Bound vs Hierarchical `b : 1` Lossy Summary Federation -/

/-- Exact 24-cell dock degree / per-beat boundary cut capacity on `{3,4,3,4}` (`ballShell 1 = 24`). -/
def dockDegreeCap : ℕ := 24

/-- Exact minimum lossless single-dock delivery latency `⌈N / 24⌉` for `N` uncompressed trits. -/
def monolithicLatency (N : ℕ) : ℕ := (N + 23) / 24

/-- Leaf capacity `b ^ h` of a uniform balanced `b`-ary polycentric federation tree of depth `h`. -/
def fedLeaves (b h : ℕ) : ℕ := b ^ h

/-- Total node count `∑_{d=0}^h b ^ d` of a uniform balanced `b`-ary federation tree. -/
def fedNodes (b : ℕ) : ℕ → ℕ
  | 0 => 1
  | h + 1 => fedNodes b h + b ^ (h + 1)

/-- Maximum incident degree `b + 1` of any internal node in a balanced `b`-ary federation tree. -/
def fedMaxDegree (b : ℕ) : ℕ := b + 1

/-- Leaf capacity of a hierarchical `(r, b)` summary-aggregation tree of depth `h`:
    root has `r ≤ 24` child links, every internal aggregator has `b ≤ 23` child links plus `1`
    parent link (`degree = b + 1 ≤ 24`), yielding `r * b^(h - 1)` leaves for `h ≥ 1`. -/
def fedAggLeaves (r b : ℕ) : ℕ → ℕ
  | 0 => 1
  | h + 1 => r * b ^ h

/-- Incident node degree at depth `d` in a depth-`h` `(r, b)`-federation tree
    (`0` when `h = 0`, `r` at root `d = 0`, `b + 1` at internal `0 < d < h`, `1` at leaves). -/
def fedLevelDegree (r b h d : ℕ) : ℕ :=
  if h = 0 then 0
  else if d = 0 then r
  else if d < h then b + 1
  else 1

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
      have hb1 : (b - 1) + 1 = b := by omega
      calc (b - 1) * b ^ (k + 1) + b ^ (k + 1)
          = (b - 1) * b ^ (k + 1) + 1 * b ^ (k + 1) := by rw [Nat.one_mul]
        _ = ((b - 1) + 1) * b ^ (k + 1) := (Nat.add_mul (b - 1) 1 (b ^ (k + 1))).symm
        _ = b * b ^ (k + 1) := by rw [hb1]
    have hPow : b ^ (k + 2) = b * b ^ (k + 1) := by
      rw [Nat.pow_succ, Nat.mul_comm]
    omega

private theorem lossless_mincut_lower (N L : ℕ)
    (deliver : Fin N → Fin L × Fin dockDegreeCap) (hInj : Function.Injective deliver) :
    N ≤ dockDegreeCap * L ∧ monolithicLatency N ≤ L := by
  have hCard : Fintype.card (Fin N) ≤ Fintype.card (Fin L × Fin dockDegreeCap) :=
    Fintype.card_le_of_injective deliver hInj
  rw [Fintype.card_fin, Fintype.card_prod, Fintype.card_fin, Fintype.card_fin] at hCard
  have hLe : N ≤ dockDegreeCap * L := by
    rw [Nat.mul_comm]
    exact hCard
  have hLat : monolithicLatency N ≤ L := by
    unfold monolithicLatency dockDegreeCap at *
    omega
  exact ⟨hLe, hLat⟩

private theorem lossless_mincut_achievable (N L : ℕ) (hL : monolithicLatency N ≤ L) :
    ∃ deliver : Fin N → Fin L × Fin dockDegreeCap, Function.Injective deliver := by
  have hLe : N ≤ dockDegreeCap * L := by
    unfold monolithicLatency dockDegreeCap at *
    omega
  have h24Pos : 0 < dockDegreeCap := by unfold dockDegreeCap; decide
  have hBound : ∀ i : Fin N, i.val / dockDegreeCap < L := by
    intro i
    have hi : i.val < dockDegreeCap * L := Nat.lt_of_lt_of_le i.isLt hLe
    unfold dockDegreeCap at hi ⊢
    omega
  refine ⟨fun i => (⟨i.val / dockDegreeCap, hBound i⟩,
    ⟨i.val % dockDegreeCap, Nat.mod_lt i.val h24Pos⟩), ?_⟩
  intro a b hEq
  have h1 : a.val / dockDegreeCap = b.val / dockDegreeCap :=
    congrArg (fun p : Fin L × Fin dockDegreeCap => p.1.val) hEq
  have h2 : a.val % dockDegreeCap = b.val % dockDegreeCap :=
    congrArg (fun p : Fin L × Fin dockDegreeCap => p.2.val) hEq
  apply Fin.ext
  have ha := Nat.div_add_mod a.val dockDegreeCap
  have hb := Nat.div_add_mod b.val dockDegreeCap
  rw [h1, h2] at ha
  exact ha.symm.trans hb

private theorem agg_strictly_lossy {Alph : Type} [Fintype Alph] (b : ℕ)
    (hb : 2 ≤ b) (hCard : 2 ≤ Fintype.card Alph) :
    Fintype.card Alph < Fintype.card (Fin b → Alph) ∧
    (¬ ∃ agg : (Fin b → Alph) → Alph, Function.Injective agg) := by
  have hPow : Fintype.card (Fin b → Alph) = Fintype.card Alph ^ b := by
    rw [Fintype.card_fun, Fintype.card_fin]
  have hLt : Fintype.card Alph < Fintype.card Alph ^ b := by
    cases hb' : b with
    | zero => omega
    | succ k =>
      cases k with
      | zero => omega
      | succ r =>
        have h1 : 1 ≤ Fintype.card Alph ^ r := Nat.one_le_pow r (Fintype.card Alph) (by omega)
        have hSq : Fintype.card Alph * 2 ≤ Fintype.card Alph * Fintype.card Alph :=
          Nat.mul_le_mul_left (Fintype.card Alph) hCard
        have hStep :
            Fintype.card Alph ^ (r + 1 + 1) = Fintype.card Alph ^ r * Fintype.card Alph * Fintype.card Alph := by
          rw [Nat.pow_succ, Nat.pow_succ]
        have hMul1 : 1 * Fintype.card Alph ≤ Fintype.card Alph ^ r * Fintype.card Alph :=
          Nat.mul_le_mul_right (Fintype.card Alph) h1
        rw [Nat.one_mul] at hMul1
        have hMul2 : Fintype.card Alph * Fintype.card Alph ≤
            (Fintype.card Alph ^ r * Fintype.card Alph) * Fintype.card Alph :=
          Nat.mul_le_mul_right (Fintype.card Alph) hMul1
        rw [hStep]
        omega
  rw [← hPow] at hLt
  refine ⟨hLt, ?_⟩
  rintro ⟨agg, hInj⟩
  have hLe : Fintype.card (Fin b → Alph) ≤ Fintype.card Alph := Fintype.card_le_of_injective agg hInj
  omega

private theorem fedLevelDegree_le_cap (r b h d : ℕ) (hr : r ≤ 24) (hb : b ≤ 23) :
    fedLevelDegree r b h d ≤ dockDegreeCap := by
  unfold fedLevelDegree dockDegreeCap
  by_cases hh : h = 0
  · rw [ite_eq_left hh]; omega
  · rw [ite_eq_right hh]
    by_cases hd0 : d = 0
    · rw [ite_eq_left hd0]; omega
    · rw [ite_eq_right hd0]
      by_cases hdh : d < h
      · rw [ite_eq_left hdh]; omega
      · rw [ite_eq_right hdh]; omega

private theorem fedLeaves_le_fedAggLeaves (r b h : ℕ) (hbr : b ≤ r) :
    fedLeaves b h ≤ fedAggLeaves r b h := by
  cases h with
  | zero => exact le_refl 1
  | succ k =>
    change b ^ (k + 1) ≤ r * b ^ k
    rw [Nat.pow_succ, Nat.mul_comm (b ^ k) b]
    exact Nat.mul_le_mul_right (b ^ k) hbr

/-- Headline Theorem 6 (24-Slot Min-Cut Lower Bound vs Hierarchical `b : 1` Lossy Federation):
    1. Linked directly to `{3,4,3,4}` 24-cell connectivity: `ballShell 1 = dockDegreeCap = 24`.
    2. **Lossless Max-Flow / Min-Cut Lower Bound (Topology-Independent):**
       Delivering `N` independent uncompressed trits into ANY single 24-slot dock via ANY
       injective `(beat, port)` schedule `Fin N → Fin L × Fin 24` forces `N ≤ 24 L` and
       `⌈N / 24⌉ ≤ L` regardless of external graph topology, and `L = ⌈N / 24⌉` is achievable
       (`(∃ deliver : Fin N → Fin L × Fin 24, Injective deliver) ↔ monolithicLatency N ≤ L`),
       with mandatory per-beat backlog `N - c ≥ N - 24 > 0` whenever `c ≤ 24 < N`.
    3. **Hierarchical `b : 1` Lossy Summary-Aggregation Federation:**
       For ANY internal branching `2 ≤ b ≤ 23` and root branching `b ≤ r ≤ 24`, every node at
       every level obeys `fedLevelDegree r b h d ≤ 24`, every `b : 1` summary aggregation on an
       alphabet `|Σ| ≥ 2` is strictly lossy (`|Σ| < |Σ|^b`, escaping the lossless min-cut),
       uniform tree node counts obey `(b - 1) * fedNodes b h + 1 = b^(h + 1)`, and any `N ≥ 1`
       sub-agents are coordinated in logarithmic depth `h ≤ ln N / ln b + 1` (round-trip
       `2 h ≤ 2 (ln N / ln b + 1)`).
    4. Concrete witnesses: uniform `b = 23, h = 3` (`12,167` agents in `6` beats vs lossless
       min-cut `507` beats, `> 80×`) and max-root `r = 24, b = 23, h = 3` (`12,696` agents in `6`
       beats at degree `≤ 24` vs lossless min-cut `529` beats, `> 88×`). -/
theorem thm_ms_bandwidth_cap_forces_polycentric_federation :
    ballShell 1 = dockDegreeCap ∧
    (∀ N L : ℕ,
      ((∃ deliver : Fin N → Fin L × Fin dockDegreeCap, Function.Injective deliver) ↔
        monolithicLatency N ≤ L) ∧
      (∀ deliver : Fin N → Fin L × Fin dockDegreeCap,
        Function.Injective deliver → N ≤ dockDegreeCap * L ∧ monolithicLatency N ≤ L)) ∧
    (∀ N c T : ℕ, dockDegreeCap < N → c ≤ dockDegreeCap →
      0 < N - dockDegreeCap ∧
      N - dockDegreeCap ≤ N - c ∧
      T * (N - dockDegreeCap) ≤ T * (N - c)) ∧
    (∀ {Alph : Type} [Fintype Alph] (b : ℕ), 2 ≤ b → 2 ≤ Fintype.card Alph →
      Fintype.card Alph < Fintype.card (Fin b → Alph) ∧
      (¬ ∃ agg : (Fin b → Alph) → Alph, Function.Injective agg)) ∧
    (∀ r b : ℕ, 2 ≤ b → b ≤ 23 → b ≤ r → r ≤ 24 →
      fedMaxDegree b ≤ dockDegreeCap ∧
      (∀ h d : ℕ, fedLevelDegree r b h d ≤ dockDegreeCap) ∧
      (∀ h : ℕ, (b - 1) * fedNodes b h + 1 = b ^ (h + 1)) ∧
      (∀ N : ℕ, 1 ≤ N →
        ∃ h : ℕ, N ≤ fedLeaves b h ∧
          N ≤ fedAggLeaves r b h ∧
          (h : ℝ) ≤ Real.log (N : ℝ) / Real.log (b : ℝ) + 1 ∧
          2 * (h : ℝ) ≤ 2 * (Real.log (N : ℝ) / Real.log (b : ℝ) + 1))) ∧
    (fedLeaves 23 3 = 12167 ∧
     monolithicLatency 12167 = 507 ∧
     80 * (2 * 3) < monolithicLatency 12167 ∧
     fedAggLeaves 24 23 3 = 12696 ∧
     monolithicLatency 12696 = 529 ∧
     88 * (2 * 3) < monolithicLatency 12696) := by
  refine ⟨thm_foata_exact_initial_values.1.2.1, ?_, ?_,
    fun b hb hC => agg_strictly_lossy b hb hC, ?_, by decide⟩
  · intro N L
    refine ⟨⟨fun ⟨d, hd⟩ => (lossless_mincut_lower N L d hd).2,
      lossless_mincut_achievable N L⟩, lossless_mincut_lower N L⟩
  · intro N c T hN hc
    have hLe : N - dockDegreeCap ≤ N - c := by omega
    exact ⟨by omega, hLe, Nat.mul_le_mul_left T hLe⟩
  · intro r b hb2 hb23 hbr hr24
    refine ⟨by unfold fedMaxDegree dockDegreeCap; omega,
      fun h d => fedLevelDegree_le_cap r b h d hr24 hb23,
      fedNodes_geom b hb2, ?_⟩
    intro N hN1
    have hN1R : (1 : ℝ) ≤ (N : ℝ) := by exact_mod_cast hN1
    obtain ⟨h, hLeR, hLogH⟩ := ms_exists_log_radius b hb2 (N : ℝ) hN1R
    have hLeNat : N ≤ fedLeaves b h := by
      unfold fedLeaves
      rw [← ms_nat_cast_pow] at hLeR
      exact_mod_cast hLeR
    exact ⟨h, hLeNat, Nat.le_trans hLeNat (fedLeaves_le_fedAggLeaves r b h hbr), hLogH,
      by linarith⟩


/-! ## Section 7: Non-Trivial Impossibility & Possibility Bounds for Maximal Architectures -/

/-- Headline Theorem 7 (Non-Trivial Impossibility & Possibility Bounds for Maximal Architectures):
    1. **Ashby / Pigeonhole Incompleteness:** Whenever `Fintype.card S < Fintype.card Ω`, no
       injective representation `f : Ω → S` exists and every representation collides on distinct
       microstates (`∃ x ≠ y, f x = f y`).
    2. **All-Time Conservation & Lieb-Robinson Light-Cone Ceiling:**
       Every globally conserved charge `Q` (`∀ ω, Q (U ω) = Q ω`) is preserved for all `t : ℕ`;
       bridged directly to `Vibe.thm_fock_charge_conservation_all_time` and
       `Vibe.thm_fock_lieb_robinson_light_cone`, no subsystem embedded inside the 8-layer unitary
       `fockBeat χ` on `{3,4,3,4}` alters global charge sector `q` or escapes the 1-hop/beat
       causal ball `R₀ + t`.
    3. **Joint Finite-Radius `{3,4,3,4}` Capacity + Bandwidth Min-Cut + Derived Landauer Sink:**
       Any radius-`R` causal region obeys `18^R ≤ cuspShell R ≤ ballShell R` and
       `cuspBallCapacity R ≤ ballCapacity R`, any single 24-slot root dock (`ballShell 1 = 24`)
       obeys the lossless min-cut ceiling `N ≤ 24 L` (`⌈N / 24⌉ ≤ L`), and any `T` active repair
       cycles each repairing `3^(k_t)` distinct hits with `δ ≤ k_t` MUST export at least
       `T δ ln 3` nats of exterior entropy (derived directly from `Vibe.Compute.thm_cmp_landauer_export`).
    4. **Constructive Non-Trivial 7-Tier Strictly Contracting `RGTower` Witness:**
       `dyadicRGTower 7` strictly halves state space cardinality across all 7 tiers
       (`128 → 64 → 32 → 16 → 8 → 4 → 2 → 1`), has surjective projections, bijective
       fixed-point-free dynamics at every tier `k < 7`, exact `0`-defect lumpable closure, and
       all-time `T`-step temporal commutation. -/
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
    ((∀ R : ℕ,
        18 ^ R ≤ cuspShell R ∧
        cuspShell R ≤ ballShell R ∧
        Vibe.Compute.Associative3434.cuspBallCapacity R ≤ ballCapacity R) ∧
     (ballShell 1 = dockDegreeCap ∧
      ∀ (N L : ℕ) (deliver : Fin N → Fin L × Fin dockDegreeCap),
        Function.Injective deliver → N ≤ dockDegreeCap * L ∧ monolithicLatency N ≤ L) ∧
     (∀ {V : Type} [DecidableEq V] (B : Set V) (T δ : ℕ)
        (F : ℕ → Equiv.Perm Pair) (sched : ℕ → Vibe.Compute.Schedule V)
        (S : ℕ → Finset (Vibe.Compute.Config V)) (τ k : ℕ → ℕ)
        (x0 : ℕ → Vibe.Compute.Config V),
        (∀ t < T, (S t).card = 3 ^ (k t)) →
        (∀ t < T, δ ≤ k t) →
        (∀ t < T, ∀ y ∈ S t, ∀ v ∈ B,
          (Vibe.Compute.round (F t) (sched t))^[τ t] y v =
          (Vibe.Compute.round (F t) (sched t))^[τ t] (x0 t) v) →
        (T : ℝ) * (δ : ℝ) * Real.log 3 ≤
          ∑ t ∈ Finset.range T, cycleExteriorEntropy (F t) (sched t) B (S t) (τ t))) ∧
    (Fintype.card ((dyadicRGTower 7).space 0) = 128 ∧
     Fintype.card ((dyadicRGTower 7).space 7) = 1 ∧
     (∀ k : ℕ, k < 7 →
       Fintype.card ((dyadicRGTower 7).space (k + 1)) < Fintype.card ((dyadicRGTower 7).space k)) ∧
     (∀ k : ℕ, Function.Surjective ((dyadicRGTower 7).proj k)) ∧
     (∀ k : ℕ, Function.Bijective ((dyadicRGTower 7).step k)) ∧
     (∀ k : ℕ, k < 7 → ∀ x : (dyadicRGTower 7).space k, (dyadicRGTower 7).step k x ≠ x) ∧
     (dyadicRGTower 7).cumDefect 7 = 0 ∧
     Vibe.Compute.Lumpable ((dyadicRGTower 7).step 0) 1 ((dyadicRGTower 7).composeProj 7) ∧
     (∀ (T : ℕ) (x : (dyadicRGTower 7).space 0),
       (dyadicRGTower 7).composeProj 7 (((dyadicRGTower 7).step 0)^[T] x) =
         ((dyadicRGTower 7).step 7)^[T] ((dyadicRGTower 7).composeProj 7 x))) := by
  have hCard0 : Fintype.card ((dyadicRGTower 7).space 0) = 128 := by
    change Fintype.card (Fin (2 ^ (7 - 0))) = 128
    rw [Fintype.card_fin]
    decide
  have hCard7 : Fintype.card ((dyadicRGTower 7).space 7) = 1 := by
    change Fintype.card (Fin (2 ^ (7 - 7))) = 1
    rw [Fintype.card_fin]
    decide
  have hClos7 := dyadicRGTower_closure 7 7
  refine ⟨?_, ?_, ?_,
    ⟨fun R => ⟨thm_unconditional_cusp_shell_exp R, ms_cuspShell_le_ballShell R,
       ms_cuspBallCapacity_le_ballCapacity R⟩,
     ⟨thm_foata_exact_initial_values.1.2.1, lossless_mincut_lower⟩, ?_⟩,
    ⟨hCard0, hCard7, dyadicRGTower_strict_contract 7, dyadicRGTower_proj_surj 7,
     dyadicRGTower_step_bij 7, dyadicRGTower_step_nofix 7,
     hClos7.1, hClos7.2.1, hClos7.2.2⟩⟩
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
  · intro _ _ B T δ F sched S τ k x0 hCard hδ hRep
    exact (ms_tcycle_landauer_export B T F sched S τ k x0 hCard hRep).2.1 δ hδ


/-! ## Section 8: Multiscale Structural Independence & Phenomenal/Theological Quarantine -/

/-- Concrete multiscale architectural record combining a third-person `Vibe.QualiaIndependence.PhysicalSystem`
    with an actual `RGTower` of depth `tierDepth`, a finite macro causal channel `chan` (fixing
    exact CE 1.0 `effectiveInfo` and CE 2.0 `causalPrim`), and a `{3,4,3,4}` geodesic causal ball
    radius `hyperbolicRadius` (fixing exact `ballCapacity`). -/
structure MultiscaleArchitecture where
  phys : Vibe.QualiaIndependence.PhysicalSystem
  tower : RGTower
  tierDepth : ℕ
  chanDim : ℕ
  chan : Fin chanDim → Fin chanDim → ℝ
  hyperbolicRadius : ℕ

/-- Derived CE 1.0 effective information of a multiscale architecture's macro channel. -/
noncomputable def MultiscaleArchitecture.ei (A : MultiscaleArchitecture) : ℝ :=
  effectiveInfo A.chan

/-- Derived CE 2.0 causal primitives `Det + Spec` of a multiscale architecture's macro channel. -/
noncomputable def MultiscaleArchitecture.cp (A : MultiscaleArchitecture) : ℝ :=
  causalPrim A.chan

/-- Derived `{3,4,3,4}` geodesic causal ball capacity `|B_R|` of a multiscale architecture. -/
def MultiscaleArchitecture.geoCapacity (A : MultiscaleArchitecture) : ℕ :=
  ballCapacity A.hyperbolicRadius

/-- Interpreted multiscale model attaching subjective phenomenology / signed valence `qualia`
    and a personal-deity predicate `hasPersonalDeity` to a concrete `MultiscaleArchitecture`. -/
structure MultiscalePhenomenalModel where
  arch : MultiscaleArchitecture
  qualia : arch.phys.State → ℝ
  hasPersonalDeity : Prop

/-- A multiscale theory `T` is purely structural if its truth value depends solely on the
    third-person `PhysicalSystem` up to `PhysicalIso`, the `RGTower` and `tierDepth`, the macro
    channel's CE 1.0 `effectiveInfo` and CE 2.0 `causalPrim`, and the `{3,4,3,4}` geodesic ball
    capacity `geoCapacity`. -/
def IsStructuralMultiscaleTheory (T : MultiscalePhenomenalModel → Prop) : Prop :=
  ∀ M₁ M₂ : MultiscalePhenomenalModel,
    Nonempty (Vibe.QualiaIndependence.PhysicalIso M₁.arch.phys M₂.arch.phys) →
    M₁.arch.tower = M₂.arch.tower →
    M₁.arch.tierDepth = M₂.arch.tierDepth →
    M₁.arch.ei = M₂.arch.ei →
    M₁.arch.cp = M₂.arch.cp →
    M₁.arch.geoCapacity = M₂.arch.geoCapacity →
    (T M₁ ↔ T M₂)

/-- Concrete verified multiscale architecture at depth `K` and `{3,4,3,4}` radius `R`, binding
    `Vibe.QualiaIndependence.canonPhys`, the strictly contracting `dyadicRGTower K`, the emergent macro channel
    `ceMat2` (`effectiveInfo = ln 2`, `causalPrim = 2`), and geodesic capacity `ballCapacity R`. -/
@[reducible] def canonMultiscaleArch (K R : ℕ) : MultiscaleArchitecture where
  phys := Vibe.QualiaIndependence.canonPhys
  tower := dyadicRGTower K
  tierDepth := K
  chanDim := 2
  chan := ceMat2
  hyperbolicRadius := R

def msModelPosTheist (K R : ℕ) : MultiscalePhenomenalModel where
  arch := canonMultiscaleArch K R
  qualia := Vibe.QualiaIndependence.canonQPos
  hasPersonalDeity := True

def msModelPosNontheist (K R : ℕ) : MultiscalePhenomenalModel where
  arch := canonMultiscaleArch K R
  qualia := Vibe.QualiaIndependence.canonQPos
  hasPersonalDeity := False

def msModelInvNontheist (K R : ℕ) : MultiscalePhenomenalModel where
  arch := canonMultiscaleArch K R
  qualia := Vibe.QualiaIndependence.canonQInv
  hasPersonalDeity := False

def msModelZombie (K R : ℕ) : MultiscalePhenomenalModel where
  arch := canonMultiscaleArch K R
  qualia := Vibe.QualiaIndependence.canonQNull
  hasPersonalDeity := False

/-- Headline Theorem 8 (Multiscale Structural Independence & Phenomenal/Theological Quarantine):
    1. Direct bridge to `Vibe.QualiaIndependence.thm_qi_hard_problem_independence_theorem`: any
       third-person physical predicate `P` holds identically on `M_pos`, `M_inv`, and `M_null`.
    2. Concrete multiscale certification of `canonMultiscaleArch K R` for ALL `K, R : ℕ`:
       strict `2:1` tower contraction across all `k < K`, exact `0`-defect closure, strictly
       positive macro effective information `ei = ln 2 > 0`, maximal CE 2.0 causal primitives
       `cp = 2`, and exponential `{3,4,3,4}` geodesic causal ball capacity `18^R ≤ geoCapacity`.
    3. Uniform structural independence over `canonMultiscaleArch K R`: EVERY purely structural
       multiscale theory `T` assigns the identical truth value across `(msModelPosTheist K R,
       msModelPosNontheist K R, msModelInvNontheist K R, msModelZombie K R)`, so whenever
       `T (msModelPosTheist K R)` holds, `T` CANNOT entail nonzero qualia, CANNOT entail valence
       polarity (`Q = canonQPos`), CANNOT entail personal deity, and CANNOT refute personal deity.
    4. Direct bridge to `Vibe.QualiaIndependence.thm_qi_bridge_axiom_uniqueness_under_calibration`:
       only adjoining an explicit external psychophysical bridge postulate (`Vibe.QualiaIndependence.AxiomE`)
       uniquely fixes `Q` and refutes both inverted-qualia (`M_inv`) and zombie (`M_null`) models. -/
theorem thm_ms_epistemic_tier_and_qualia_quarantine :
    (∀ P : Vibe.QualiaIndependence.PhysicalSystem → Prop,
      (P Vibe.QualiaIndependence.M_pos.phys ↔ P Vibe.QualiaIndependence.M_inv.phys) ∧
      (P Vibe.QualiaIndependence.M_pos.phys ↔ P Vibe.QualiaIndependence.M_null.phys)) ∧
    (∀ K R : ℕ,
      (∀ k : ℕ, k < K →
        Fintype.card ((canonMultiscaleArch K R).tower.space (k + 1)) <
          Fintype.card ((canonMultiscaleArch K R).tower.space k)) ∧
      (canonMultiscaleArch K R).tower.cumDefect K = 0 ∧
      (canonMultiscaleArch K R).ei = Real.log 2 ∧
      0 < (canonMultiscaleArch K R).ei ∧
      (canonMultiscaleArch K R).cp = 2 ∧
      18 ^ R ≤ (canonMultiscaleArch K R).geoCapacity) ∧
    (∀ (K R : ℕ) (T : MultiscalePhenomenalModel → Prop),
      IsStructuralMultiscaleTheory T →
      (T (msModelPosTheist K R) ↔ T (msModelPosNontheist K R)) ∧
      (T (msModelPosTheist K R) ↔ T (msModelInvNontheist K R)) ∧
      (T (msModelPosTheist K R) ↔ T (msModelZombie K R)) ∧
      (T (msModelPosTheist K R) →
        ¬ (∀ (Q : Vibe.QualiaIndependence.canonPhys.State → ℝ) (D : Prop),
            T ⟨canonMultiscaleArch K R, Q, D⟩ → ∃ s : Vibe.QualiaIndependence.canonPhys.State, Q s ≠ 0) ∧
        ¬ (∀ (Q : Vibe.QualiaIndependence.canonPhys.State → ℝ) (D : Prop),
            T ⟨canonMultiscaleArch K R, Q, D⟩ → Q = Vibe.QualiaIndependence.canonQPos) ∧
        ¬ (∀ (Q : Vibe.QualiaIndependence.canonPhys.State → ℝ) (D : Prop),
            T ⟨canonMultiscaleArch K R, Q, D⟩ → D) ∧
        ¬ (∀ (Q : Vibe.QualiaIndependence.canonPhys.State → ℝ) (D : Prop),
            T ⟨canonMultiscaleArch K R, Q, D⟩ → ¬ D))) ∧
    ((∀ (phys : Vibe.QualiaIndependence.PhysicalSystem) (c_odd_obs Q₁ Q₂ : phys.State → ℝ),
        Vibe.QualiaIndependence.AxiomE phys c_odd_obs Q₁ →
        Vibe.QualiaIndependence.AxiomE phys c_odd_obs Q₂ → Q₁ = Q₂) ∧
     Vibe.QualiaIndependence.AxiomE Vibe.QualiaIndependence.canonPhys Vibe.QualiaIndependence.canonQPos Vibe.QualiaIndependence.M_pos.Q ∧
     ¬ Vibe.QualiaIndependence.AxiomE Vibe.QualiaIndependence.canonPhys Vibe.QualiaIndependence.canonQPos Vibe.QualiaIndependence.M_inv.Q ∧
     ¬ Vibe.QualiaIndependence.AxiomE Vibe.QualiaIndependence.canonPhys Vibe.QualiaIndependence.canonQPos Vibe.QualiaIndependence.M_null.Q) := by
  have h12 : (1 : ℝ) < 2 := by norm_num
  have hLog2Pos : 0 < Real.log (2 : ℝ) := Real.log_pos h12
  refine ⟨fun P => ⟨(Vibe.QualiaIndependence.thm_qi_hard_problem_independence_theorem.1 P).1,
      (Vibe.QualiaIndependence.thm_qi_hard_problem_independence_theorem.1 P).2.1⟩,
    ?_, ?_,
    ⟨Vibe.QualiaIndependence.thm_qi_bridge_axiom_uniqueness_under_calibration.1,
     Vibe.QualiaIndependence.thm_qi_bridge_axiom_uniqueness_under_calibration.2.2.2.1,
     Vibe.QualiaIndependence.thm_qi_bridge_axiom_uniqueness_under_calibration.2.2.2.2.1,
     Vibe.QualiaIndependence.thm_qi_bridge_axiom_uniqueness_under_calibration.2.2.2.2.2.1⟩⟩
  · intro K R
    refine ⟨dyadicRGTower_strict_contract K, (dyadicRGTower_closure K K).1,
      ceMat2_ei, ?_, ceMat2_cp_vals.2.2, ms_pow18_le_ballCapacity R⟩
    change 0 < effectiveInfo ceMat2
    rw [ceMat2_ei]
    exact hLog2Pos
  · intro K R T hStruct
    have hId : Nonempty (Vibe.QualiaIndependence.PhysicalIso Vibe.QualiaIndependence.canonPhys Vibe.QualiaIndependence.canonPhys) :=
      ⟨Vibe.QualiaIndependence.PhysicalIso.refl Vibe.QualiaIndependence.canonPhys⟩
    have h1 : T (msModelPosTheist K R) ↔ T (msModelPosNontheist K R) :=
      hStruct _ _ hId rfl rfl rfl rfl rfl
    have h2 : T (msModelPosTheist K R) ↔ T (msModelInvNontheist K R) :=
      hStruct _ _ hId rfl rfl rfl rfl rfl
    have h3 : T (msModelPosTheist K R) ↔ T (msModelZombie K R) :=
      hStruct _ _ hId rfl rfl rfl rfl rfl
    refine ⟨h1, h2, h3, fun hPos => ?_⟩
    refine ⟨?_, ?_, ?_, ?_⟩
    · intro hAll
      rcases hAll Vibe.QualiaIndependence.canonQNull False (h3.mp hPos) with ⟨s, hs⟩
      exact hs rfl
    · intro hAll
      exact Vibe.QualiaIndependence.thm_qi_inverted_qualia_model_existence.2.2.2.2.2.2.2.2.2.1
        (hAll Vibe.QualiaIndependence.canonQInv False (h2.mp hPos))
    · intro hAll
      exact hAll Vibe.QualiaIndependence.canonQPos False (h1.mp hPos)
    · intro hAll
      exact hAll Vibe.QualiaIndependence.canonQPos True hPos trivial

end Multiscale

end Vibe
