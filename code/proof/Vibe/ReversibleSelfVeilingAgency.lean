module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Vibe.Base.D4Roots
public import Vibe.Base.Fin24

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FinCases

/-!
# Vibe Theory: Reversible Epistemic Partitioning and Two-Level Deterministic Agency

Scope: Seven constructive theorems formalizing Architecture VI (reversible epistemic partitioning):
(1) exact mask-selected swap involution `veilSwap` on a 24-port `D_4` active/basket register with
bijectivity, exact charge/norm/4D-momentum conservation, and lossless reunion;
(2) exact causal interventional separation between live steering and sealed pre-recorded playback;
(3) universal pure-outcome dominance (`lambda = 0, cost = 0`), zero-cost last-moment timing, and
strict competence loss under post-decision concealment;
(4) exact `(m, h)` evolutionary local optimum traps escaped only by coordinated two-parameter jumps;
(5) non-leaking two-level commitment paired with a two-model postulate-independence counterexample;
(6) finite-speed Lieb-Robinson latency veil (`T_decision < 2 * d_ret < T_epoch`) and exponential
`18^D` hyperbolic parallel branch supply on `{3,4,3,4}`;
(7) interior peak of experienced openness `C * U * A * S` over primitive and hyper-predictive
endpoints plus zero-memory (`m = 0`) character persistence across hidden episodic histories.

Does not prove: Libertarian indeterminism, derivation of subjective personal continuity across
reunion, psychophysical presence of felt qualia (`AxiomE`), or continuum neural dynamics.

Seven public headline theorems:
1. `Vibe.ReversibleSelfVeilingAgency.thm_rsva_d4_swap_involution_and_lossless_reunion`
2. `Vibe.ReversibleSelfVeilingAgency.thm_rsva_causal_interventional_separation_live_vs_sealed`
3. `Vibe.ReversibleSelfVeilingAgency.thm_rsva_pure_outcome_dominance_and_zero_cost_timing`
4. `Vibe.ReversibleSelfVeilingAgency.thm_rsva_evolutionary_local_optimum_trap_and_coordinated_jump`
5. `Vibe.ReversibleSelfVeilingAgency.thm_rsva_functional_two_level_agency_and_scope_boundary`
6. `Vibe.ReversibleSelfVeilingAgency.thm_rsva_lieb_robinson_latency_veil_and_hyperbolic_branches`
7. `Vibe.ReversibleSelfVeilingAgency.thm_rsva_experienced_openness_interior_peak_and_character_persistence`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace ReversibleSelfVeilingAgency

/-! ## Section 1: 24-Port `D_4` Swap Involution and Lossless Reunion -/

/-- Partitioned 24-port `D_4` register pairing an active local forecast/working register,
    an isolated external basket register, and a lived trajectory record. -/
structure VeilRegister24 where
  active : Fin 24 → ℤ
  basket : Fin 24 → ℤ
  record : ℤ

/-- Mask-selected swap involution exchanging masked active and basket ports on the 24-port `D_4`
    register while keeping unmasked ports and the lived record fixed. -/
def veilSwap (mask : Fin 24 → Bool) (s : VeilRegister24) : VeilRegister24 where
  active := fun i => if mask i then s.basket i else s.active i
  basket := fun i => if mask i then s.active i else s.basket i
  record := s.record

/-- Total signed sum across active and basket registers over all 24 `D_4` ports. -/
def totalRegisterSum (s : VeilRegister24) : ℤ :=
  (∑ i : Fin 24, s.active i) + (∑ i : Fin 24, s.basket i)

/-- Total squared Euclidean `ell^2` norm across active and basket registers over all 24 ports. -/
def totalRegisterNormSq (s : VeilRegister24) : ℤ :=
  (∑ i : Fin 24, s.active i ^ 2) + (∑ i : Fin 24, s.basket i ^ 2)

/-- Total `D_4` root-weighted 4-momentum component `mu` across active and basket registers. -/
def totalD4Momentum (s : VeilRegister24) (μ : Fin 4) : ℤ :=
  (∑ i : Fin 24, s.active i * Vibe.Base.D4.root24 i μ) +
  (∑ i : Fin 24, s.basket i * Vibe.Base.D4.root24 i μ)

/-- Deterministic local epoch evolution reading and updating only the active register and appending
    to the lived trajectory record while leaving the isolated basket strictly untouched. -/
def localEpochStep
    (activeUpdate : (Fin 24 → ℤ) → (Fin 24 → ℤ))
    (recordUpdate : (Fin 24 → ℤ) → ℤ → ℤ)
    (s : VeilRegister24) : VeilRegister24 where
  active := activeUpdate s.active
  basket := s.basket
  record := recordUpdate s.active s.record

/-- Complete enter-veil, live-epoch, exit-veil reunion cycle `S_veil ∘ E_local ∘ S_veil`. -/
def veilReunionCycle
    (mask : Fin 24 → Bool)
    (activeUpdate : (Fin 24 → ℤ) → (Fin 24 → ℤ))
    (recordUpdate : (Fin 24 → ℤ) → ℤ → ℤ)
    (s : VeilRegister24) : VeilRegister24 :=
  veilSwap mask (localEpochStep activeUpdate recordUpdate (veilSwap mask s))

/-- Canonical half-partition mask separating the 24 `D_4` ports into `12` masked basket ports
    and `12` active local ports. -/
def halfVeilMask24 (i : Fin 24) : Bool :=
  Nat.blt i.val 12

private theorem veilSwap_involutive (mask : Fin 24 → Bool) (s : VeilRegister24) :
    veilSwap mask (veilSwap mask s) = s := by
  cases s with
  | mk active basket record =>
    have ha :
        (fun i => if mask i then (if mask i then active i else basket i)
                  else (if mask i then basket i else active i)) = active := by
      funext i
      cases mask i <;> rfl
    have hb :
        (fun i => if mask i then (if mask i then basket i else active i)
                  else (if mask i then active i else basket i)) = basket := by
      funext i
      cases mask i <;> rfl
    change VeilRegister24.mk
      (fun i => if mask i then (if mask i then active i else basket i)
                else (if mask i then basket i else active i))
      (fun i => if mask i then (if mask i then basket i else active i)
                else (if mask i then active i else basket i))
      record = VeilRegister24.mk active basket record
    rw [ha, hb]

private theorem veilSwap_bijective (mask : Fin 24 → Bool) :
    Function.Bijective (veilSwap mask) := by
  constructor
  · intro s1 s2 h
    calc
      s1 = veilSwap mask (veilSwap mask s1) := (veilSwap_involutive mask s1).symm
      _ = veilSwap mask (veilSwap mask s2) := congrArg (veilSwap mask) h
      _ = s2 := veilSwap_involutive mask s2
  · intro s
    exact ⟨veilSwap mask s, veilSwap_involutive mask s⟩

private theorem veilSwap_preserves_additive
    (f : Fin 24 → ℤ → ℤ) (mask : Fin 24 → Bool) (s : VeilRegister24) :
    (∑ i : Fin 24, f i ((veilSwap mask s).active i)) +
    (∑ i : Fin 24, f i ((veilSwap mask s).basket i)) =
    (∑ i : Fin 24, f i (s.active i)) + (∑ i : Fin 24, f i (s.basket i)) := by
  rw [← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun i _ => ?_
  change f i (if mask i then s.basket i else s.active i) +
      f i (if mask i then s.active i else s.basket i) =
    f i (s.active i) + f i (s.basket i)
  cases mask i
  · rfl
  · exact add_comm (f i (s.basket i)) (f i (s.active i))

private theorem veilReunionCycle_masked_restored
    (mask : Fin 24 → Bool)
    (activeUpdate : (Fin 24 → ℤ) → (Fin 24 → ℤ))
    (recordUpdate : (Fin 24 → ℤ) → ℤ → ℤ)
    (s : VeilRegister24) (i : Fin 24) (hi : mask i = true) :
    (veilReunionCycle mask activeUpdate recordUpdate s).active i = s.active i := by
  change (if mask i then (if mask i then s.active i else s.basket i)
          else activeUpdate (veilSwap mask s).active i) = s.active i
  rw [hi]
  rfl

private theorem veilReunionCycle_unmasked_evolved
    (mask : Fin 24 → Bool)
    (activeUpdate : (Fin 24 → ℤ) → (Fin 24 → ℤ))
    (recordUpdate : (Fin 24 → ℤ) → ℤ → ℤ)
    (s : VeilRegister24) (i : Fin 24) (hi : mask i = false) :
    (veilReunionCycle mask activeUpdate recordUpdate s).active i =
      activeUpdate (veilSwap mask s).active i ∧
    (veilReunionCycle mask activeUpdate recordUpdate s).basket i = s.basket i := by
  constructor
  · change (if mask i then (if mask i then s.active i else s.basket i)
            else activeUpdate (veilSwap mask s).active i) =
           activeUpdate (veilSwap mask s).active i
    rw [hi]
    rfl
  · change (if mask i then activeUpdate (veilSwap mask s).active i
            else (if mask i then s.active i else s.basket i)) = s.basket i
    rw [hi]
    rfl

/-- Theorem 1 (48-Port Bipartite `D_4` Swap Involution, Exact Invariants, and Lossless Reunion):
    On the 48-port bipartite register `(active : Fin 24 → ℤ, basket : Fin 24 → ℤ)` pairing each
    active slot with a matching-root isolated basket slot (zero leakage between active and basket
    circuits during the veiled epoch), for every port mask `mask : Fin 24 → Bool` and state `s`:
    1. `veilSwap mask` is an exact involution (`veilSwap mask (veilSwap mask s) = s`) and a
       bijection on `VeilRegister24` (zero Landauer erasure), with `halfVeilMask24` partitioning
       the 24 `D_4` root pairs cleanly into `12` masked and `12` unmasked slots.
    2. `veilSwap mask` conserves total register sum, total squared `ell^2` norm, and all four
       `D_4` root-weighted momentum components because swapped slots share the same `D_4` root.
    3. Under strict zero-leakage basket isolation during any local active-only epoch update
       `(activeUpdate, recordUpdate)`, applying `veilSwap mask` restores every masked forecast slot
       identically alongside the lived trajectory record while retaining evolved unmasked active
       ports and untouched unmasked basket ports. -/
theorem thm_rsva_d4_swap_involution_and_lossless_reunion :
    (Vibe.Base.Fin24.countPred24 halfVeilMask24 = 12 ∧
     ∀ (mask : Fin 24 → Bool) (s : VeilRegister24),
       veilSwap mask (veilSwap mask s) = s) ∧
    (∀ mask : Fin 24 → Bool, Function.Bijective (veilSwap mask)) ∧
    (∀ (mask : Fin 24 → Bool) (s : VeilRegister24),
      totalRegisterSum (veilSwap mask s) = totalRegisterSum s ∧
      totalRegisterNormSq (veilSwap mask s) = totalRegisterNormSq s ∧
      ∀ μ : Fin 4, totalD4Momentum (veilSwap mask s) μ = totalD4Momentum s μ) ∧
    (∀ (mask : Fin 24 → Bool)
       (activeUpdate : (Fin 24 → ℤ) → (Fin 24 → ℤ))
       (recordUpdate : (Fin 24 → ℤ) → ℤ → ℤ)
       (s : VeilRegister24),
      (∀ i : Fin 24, mask i = true →
        (veilReunionCycle mask activeUpdate recordUpdate s).active i = s.active i) ∧
      (∀ i : Fin 24, mask i = false →
        (veilReunionCycle mask activeUpdate recordUpdate s).active i =
          activeUpdate (veilSwap mask s).active i ∧
        (veilReunionCycle mask activeUpdate recordUpdate s).basket i = s.basket i) ∧
      (veilReunionCycle mask activeUpdate recordUpdate s).record =
        recordUpdate (veilSwap mask s).active s.record) := by
  refine ⟨⟨by decide, veilSwap_involutive⟩, veilSwap_bijective, ?_, ?_⟩
  · intro mask s
    refine ⟨?_, ?_, ?_⟩
    · exact veilSwap_preserves_additive (fun _ x => x) mask s
    · exact veilSwap_preserves_additive (fun _ x => x ^ 2) mask s
    · intro μ
      exact veilSwap_preserves_additive (fun i x => x * Vibe.Base.D4.root24 i μ) mask s
  · intro mask activeUpdate recordUpdate s
    refine ⟨?_, ?_, rfl⟩
    · intro i hi
      exact veilReunionCycle_masked_restored mask activeUpdate recordUpdate s i hi
    · intro i hi
      exact veilReunionCycle_unmasked_evolved mask activeUpdate recordUpdate s i hi

/-! ## Section 2: Causal Interventional Separation (Live Steering vs Sealed Playback) -/

/-- Exact tide bit `leg ∈ {0, 1, 2}` of a 3-leg binary world `w : Fin 8`. -/
def world3Bit (w : Fin 8) (leg : Fin 3) : Bool :=
  (w.val / 2 ^ leg.val) % 2 == 1

/-- Local veiled observation reading only leg `0` while legs `1, 2` remain hidden. -/
def obsLocal3 (w : Fin 8) : Bool :=
  world3Bit w 0

/-- Full-foresight optimal action (`0 = harbor`, `1 = steady`, `2 = press`) on a 3-leg world. -/
def fullOptimalAction3 (w : Fin 8) : Fin 3 :=
  if world3Bit w 0 then
    if world3Bit w 1 then 2 else 1
  else
    if world3Bit w 1 then 1 else 0

/-- Live local policy reading both local observation `mLocal` and live preference weight `c`
    (`0 = cautious`, `1 = baseline`, `2 = bold`). -/
def liveAction3 (mLocal : Bool) (c : Fin 3) : Fin 3 :=
  match c.val with
  | 0 => if mLocal then 1 else 0
  | 1 => if mLocal then 2 else 1
  | _ => 2

/-- Sealed pre-recorded playback replaying the exact baseline (`c = 1`) action for world `w`
    while ignoring perturbations of the local preference weight `c`. -/
def sealedAction3 (w : Fin 8) (_c : Fin 3) : Fin 3 :=
  liveAction3 (obsLocal3 w) 1

private theorem obsLocal3_unresolved_branches :
    ∀ m : Bool, ∃ w1 w2 : Fin 8,
      obsLocal3 w1 = m ∧ obsLocal3 w2 = m ∧ fullOptimalAction3 w1 ≠ fullOptimalAction3 w2 := by
  intro m
  cases m
  · exact ⟨0, 2, by decide⟩
  · exact ⟨1, 3, by decide⟩

private theorem obsLocal3_class_card :
    ∀ m : Bool, (Finset.univ.filter (fun w : Fin 8 => obsLocal3 w = m)).card = 4 := by
  decide

private theorem liveAction3_bold_flips :
    (Finset.univ.filter (fun w : Fin 8 =>
      liveAction3 (obsLocal3 w) 2 ≠ liveAction3 (obsLocal3 w) 1)).card = 4 := by
  decide

private theorem liveAction3_cautious_flips :
    (Finset.univ.filter (fun w : Fin 8 =>
      liveAction3 (obsLocal3 w) 0 ≠ liveAction3 (obsLocal3 w) 1)).card = 8 := by
  decide

private theorem sealedAction3_zero_flips :
    ∀ c' : Fin 3, (Finset.univ.filter (fun w : Fin 8 =>
      sealedAction3 w c' ≠ sealedAction3 w 1)).card = 0 := by
  decide

/-- Theorem 2 (Causal Interventional Separation Between Live Steering and Sealed Playback):
    1. At baseline weight `c0 = 1`, live steering and sealed playback produce identical actions on
       every world `w : Fin 8`.
    2. Each local observation equivalence class contains `4` worlds with distinct optimal actions
       (non-trivial pre-decision uncertainty shared identically by live and sealed trajectories).
    3. Perturbing the local preference weight (`1 → 2` or `1 → 0`) changes live actions on `4` and
       `8` witness worlds respectively, whereas sealed playback changes on `0` worlds for every
       `c' : Fin 3`. -/
theorem thm_rsva_causal_interventional_separation_live_vs_sealed :
    (∀ w : Fin 8, liveAction3 (obsLocal3 w) 1 = sealedAction3 w 1) ∧
    (∀ m : Bool, (Finset.univ.filter (fun w : Fin 8 => obsLocal3 w = m)).card = 4 ∧
      ∃ w1 w2 : Fin 8,
        obsLocal3 w1 = m ∧ obsLocal3 w2 = m ∧ fullOptimalAction3 w1 ≠ fullOptimalAction3 w2) ∧
    ((Finset.univ.filter (fun w : Fin 8 =>
        liveAction3 (obsLocal3 w) 2 ≠ liveAction3 (obsLocal3 w) 1)).card = 4 ∧
     (Finset.univ.filter (fun w : Fin 8 =>
        liveAction3 (obsLocal3 w) 0 ≠ liveAction3 (obsLocal3 w) 1)).card = 8) ∧
    ((∀ (c' : Fin 3) (w : Fin 8), sealedAction3 w c' = sealedAction3 w 1) ∧
     (∀ c' : Fin 3, (Finset.univ.filter (fun w : Fin 8 =>
        sealedAction3 w c' ≠ sealedAction3 w 1)).card = 0)) := by
  refine ⟨fun _ => rfl, ?_, ⟨liveAction3_bold_flips, liveAction3_cautious_flips⟩,
    ⟨fun _ _ => rfl, sealedAction3_zero_flips⟩⟩
  intro m
  exact ⟨obsLocal3_class_card m, obsLocal3_unresolved_branches m⟩

/-! ## Section 3: Pure-Outcome Dominance and Zero-Cost Last-Moment Timing -/

/-- Exact tide bit `t : Fin 4` (`true = favorable`, `false = rough`) for a 4-leg world `w : Fin 16`. -/
def tide4 (w : Fin 16) (t : Fin 4) : Bool :=
  (w.val / 2 ^ t.val) % 2 == 1

/-- Exact integer leg utility: crossing (`true`) yields `+3` on favorable tide and `-1` on rough
    tide; sheltering (`false`) yields `+1` on any tide. -/
def legUtility4 (tide action : Bool) : ℤ :=
  match tide, action with
  | true, true => 3
  | false, true => -1
  | _, false => 1

/-- Total ensemble integer utility of a 4-leg policy `π` summed over all `16` worlds and `4` legs. -/
def totalUtility4 (π : Fin 16 → Fin 4 → Bool) : ℤ :=
  ∑ w : Fin 16, ∑ t : Fin 4, legUtility4 (tide4 w t) (π w t)

/-- Full advance foresight policy matching every leg's tide. -/
def fullForesightPolicy4 (w : Fin 16) (t : Fin 4) : Bool :=
  tide4 w t

/-- Pre-decision local memory prior to leg `t`, revealing only strictly past legs `0, ..., t - 1`. -/
def preDecisionObs4 (w : Fin 16) (t : Fin 4) : Nat :=
  w.val % 2 ^ t.val

/-- Instantaneous leg-`t` sensor reading disclosed only at decision instant `t`. -/
def atDecisionRead4 (w : Fin 16) (t : Fin 4) : Bool :=
  tide4 w t

/-- Last-moment disclosure policy steering from the instantaneous decision-time reading. -/
def lastMomentPolicy4 (w : Fin 16) (t : Fin 4) : Bool :=
  atDecisionRead4 w t

/-- Deep-veil policy restricted to leg-`0` observation (concealing legs `1, 2, 3` past decision time). -/
def deepVeilPolicy4 (w : Fin 16) (t : Fin 4) : Bool :=
  if t.val = 0 then tide4 w 0 else false

private theorem legUtility4_le_optimal (b a : Bool) :
    legUtility4 b a ≤ legUtility4 b b := by
  cases b <;> cases a <;> decide

private theorem totalUtility4_le_full (π : Fin 16 → Fin 4 → Bool) :
    totalUtility4 π ≤ totalUtility4 fullForesightPolicy4 := by
  refine Finset.sum_le_sum fun w _ => Finset.sum_le_sum fun t _ => ?_
  exact legUtility4_le_optimal (tide4 w t) (π w t)

private theorem lastMoment_preDecision_uncertain :
    ∀ t : Fin 4, ∃ w1 w2 : Fin 16,
      preDecisionObs4 w1 t = preDecisionObs4 w2 t ∧
      lastMomentPolicy4 w1 t ≠ lastMomentPolicy4 w2 t := by
  intro t
  fin_cases t
  · exact ⟨0, 1, by decide⟩
  · exact ⟨0, 2, by decide⟩
  · exact ⟨0, 4, by decide⟩
  · exact ⟨0, 8, by decide⟩

private def legSumByLeg0 (t : Fin 4) (aF aT : Bool) : ℤ :=
  ∑ w : Fin 16, legUtility4 (tide4 w t) (if tide4 w 0 then aT else aF)

private def deepLegCap (t : Fin 4) : ℤ :=
  if t.val = 0 then 32 else 16

private theorem legSumByLeg0_le_cap :
    ∀ (t : Fin 4) (aF aT : Bool), legSumByLeg0 t aF aT ≤ deepLegCap t := by
  decide

private theorem deepVeil_universal_bound (g : Bool → Fin 4 → Bool) :
    totalUtility4 (fun w t => g (tide4 w 0) t) ≤ 80 := by
  calc
    totalUtility4 (fun w t => g (tide4 w 0) t)
        = ∑ t : Fin 4, ∑ w : Fin 16, legUtility4 (tide4 w t) (g (tide4 w 0) t) := Finset.sum_comm
    _ = ∑ t : Fin 4, legSumByLeg0 t (g false t) (g true t) := by
          refine Finset.sum_congr rfl fun t _ => ?_
          unfold legSumByLeg0
          refine Finset.sum_congr rfl fun w _ => ?_
          cases tide4 w 0 <;> rfl
    _ ≤ ∑ t : Fin 4, deepLegCap t :=
          Finset.sum_le_sum fun t _ => legSumByLeg0_le_cap t (g false t) (g true t)
    _ = 80 := by decide

/-- Theorem 3 (Pure-Outcome Dominance and Zero-Cost Last-Moment Timing):
    On the exact 4-leg binary tide ensemble (`16` worlds, `64` leg-decisions):
    1. Pure-outcome dominance (`lambda = 0, cost = 0`): every policy `π` (and every restricted veil
       factoring through any observation map `obs : Fin 16 → Fin 4 → Obs`) satisfies
       `totalUtility4 π ≤ totalUtility4 fullForesightPolicy4 = 128`.
    2. Zero-cost last-moment timing: `lastMomentPolicy4` preserves strictly positive pre-decision
       uncertainty at every leg `t : Fin 4` (indistinguishable worlds sharing `preDecisionObs4`
       with opposite optimal actions) while attaining `totalUtility4 lastMomentPolicy4 = 128`,
       identically equal to full advance foresight.
    3. Post-decision concealment tradeoff: every policy depending only on leg `0` has total utility
       `≤ 80 < 128`, with `deepVeilPolicy4` attaining `80` strictly below `128`. -/
theorem thm_rsva_pure_outcome_dominance_and_zero_cost_timing :
    (totalUtility4 fullForesightPolicy4 = 128 ∧
     (∀ π : Fin 16 → Fin 4 → Bool, totalUtility4 π ≤ totalUtility4 fullForesightPolicy4) ∧
     (∀ (Obs : Type) (obs : Fin 16 → Fin 4 → Obs) (f : Obs → Bool),
       totalUtility4 (fun w t => f (obs w t)) ≤ totalUtility4 fullForesightPolicy4)) ∧
    (totalUtility4 lastMomentPolicy4 = totalUtility4 fullForesightPolicy4 ∧
     ∀ t : Fin 4, ∃ w1 w2 : Fin 16,
       preDecisionObs4 w1 t = preDecisionObs4 w2 t ∧
       lastMomentPolicy4 w1 t ≠ lastMomentPolicy4 w2 t) ∧
    (totalUtility4 deepVeilPolicy4 = 80 ∧
     totalUtility4 deepVeilPolicy4 < totalUtility4 fullForesightPolicy4 ∧
     ∀ g : Bool → Fin 4 → Bool, totalUtility4 (fun w t => g (tide4 w 0) t) ≤ 80) := by
  refine ⟨⟨by decide, totalUtility4_le_full, ?_⟩,
    ⟨rfl, lastMoment_preDecision_uncertain⟩,
    ⟨by decide, by decide, deepVeil_universal_bound⟩⟩
  intro _ obs f
  exact totalUtility4_le_full (fun w t => f (obs w t))

/-! ## Section 4: Evolutionary Local Optimum Trap and Coordinated Jump -/

/-- Exact integer fitness landscape on the `5 x 5` veil grid `(m, h)` combining matched-capacity
    outcome competence, `(m - h)^2` mismatch penalty, discovery weight `lam`, and planning cost. -/
def veilFitness (lam cost : ℤ) (m h : Fin 5) : ℤ :=
  let mZ : ℤ := (m.val : ℤ)
  let hZ : ℤ := (h.val : ℤ)
  let matched : ℤ := if m.val ≤ h.val then mZ else hZ
  12 * matched - 9 * (mZ - hZ) * (mZ - hZ) + lam * (8 - mZ - hZ) - cost * (mZ * hZ)

/-- Single-step orthogonal (Manhattan distance 1) neighbor relation on `Fin 5 x Fin 5`. -/
def isManhattanNeighbor5 (p q : Fin 5 × Fin 5) : Prop :=
  (p.1.val + 1 = q.1.val ∧ p.2 = q.2) ∨
  (q.1.val + 1 = p.1.val ∧ p.2 = q.2) ∨
  (p.1 = q.1 ∧ p.2.val + 1 = q.2.val) ∨
  (p.1 = q.1 ∧ q.2.val + 1 = p.2.val)

private theorem veilFitness_pure_outcome_max :
    ∀ m h : Fin 5, veilFitness 0 0 m h ≤ veilFitness 0 0 4 4 := by
  decide

private theorem veilFitness_trap_11 :
    ∀ q : Fin 5 × Fin 5, isManhattanNeighbor5 (1, 1) q →
      veilFitness 4 1 q.1 q.2 < veilFitness 4 1 1 1 := by
  intro ⟨m, h⟩
  unfold isManhattanNeighbor5
  revert m h
  decide

private theorem veilFitness_trap_33 :
    ∀ q : Fin 5 × Fin 5, isManhattanNeighbor5 (3, 3) q →
      veilFitness 4 1 q.1 q.2 < veilFitness 4 1 3 3 := by
  intro ⟨m, h⟩
  unfold isManhattanNeighbor5
  revert m h
  decide

private theorem veilFitness_global_opt_22 :
    ∀ m h : Fin 5, veilFitness 4 1 m h ≤ veilFitness 4 1 2 2 := by
  decide

/-- Theorem 4 (Evolutionary Local Optimum Trap and Coordinated Two-Parameter Jump):
    On the `5 x 5` integer veil-parameter fitness landscape `veilFitness`, which explicitly
    combines matched competence `12 * min(m, h)`, the quadratic mismatch penalty `-9 * (m - h)^2`,
    linear discovery weight `lam * (8 - m - h)`, and bilinear planning cost `-cost * m * h`:
    1. At `lam = 0, cost = 0`, unrestricted foresight `(4, 4)` maximizes fitness (`48`).
    2. At `lam = 4, cost = 1` (with the explicit `-9 * (m - h)^2` mismatch penalty active), both
       interior suboptimal veils `(1, 1)` and `(3, 3)` (`fitness = 35`) are strict single-step
       Manhattan local optima whose four orthogonal neighbors all have strictly lower fitness.
    3. A coordinated two-parameter jump to `(2, 2)` achieves strictly higher fitness (`36 > 35`),
       which is the global interior optimum strictly dominating full foresight `(4, 4)` (`32`). -/
theorem thm_rsva_evolutionary_local_optimum_trap_and_coordinated_jump :
    (veilFitness 0 0 4 4 = 48 ∧
     ∀ m h : Fin 5, veilFitness 0 0 m h ≤ veilFitness 0 0 4 4) ∧
    (veilFitness 4 1 1 1 = 35 ∧
     ∀ q : Fin 5 × Fin 5, isManhattanNeighbor5 (1, 1) q →
       veilFitness 4 1 q.1 q.2 < veilFitness 4 1 1 1) ∧
    (veilFitness 4 1 3 3 = 35 ∧
     ∀ q : Fin 5 × Fin 5, isManhattanNeighbor5 (3, 3) q →
       veilFitness 4 1 q.1 q.2 < veilFitness 4 1 3 3) ∧
    (veilFitness 4 1 2 2 = 36 ∧
     veilFitness 4 1 1 1 < veilFitness 4 1 2 2 ∧
     veilFitness 4 1 3 3 < veilFitness 4 1 2 2 ∧
     veilFitness 4 1 4 4 < veilFitness 4 1 2 2 ∧
     ∀ m h : Fin 5, veilFitness 4 1 m h ≤ veilFitness 4 1 2 2) := by
  exact ⟨⟨by decide, veilFitness_pure_outcome_max⟩,
    ⟨by decide, veilFitness_trap_11⟩,
    ⟨by decide, veilFitness_trap_33⟩,
    ⟨by decide, by decide, by decide, by decide, veilFitness_global_opt_22⟩⟩

/-! ## Section 5: Functional Two-Level Agency and Postulate Independence Scope Boundary -/

/-- Public environment regime known prior to hidden schedule realization. -/
inductive PriorRegime where
  | pureOutcome
  | discoveryWeighted

/-- Higher-order Architecture VI veil selector committing to `(m, h)` strictly from the public
    prior regime before hidden tide schedule `w : Fin 16` is realized. -/
def commitVeilSelector (r : PriorRegime) (_w : Fin 16) : Fin 5 × Fin 5 :=
  match r with
  | .pureOutcome => (4, 4)
  | .discoveryWeighted => (2, 2)

/-- Non-leakage predicate: a higher-order veil selector leaks zero bits of the hidden schedule
    when its chosen partition is invariant across all hidden schedule realizations. -/
def isNonLeakingSelector (sel : PriorRegime → Fin 16 → Fin 5 × Fin 5) : Prop :=
  ∀ (r : PriorRegime) (w1 w2 : Fin 16), sel r w1 = sel r w2

/-- Negative control: a schedule-peeking selector violates non-leakage. -/
def cheatingPeekingSelector (_r : PriorRegime) (w : Fin 16) : Fin 5 × Fin 5 :=
  if tide4 w 0 then (4, 4) else (0, 0)

/-- Architecture VI model interpretation pairing the fixed deterministic reversible dynamics
    with an independent `Fin 2` experiential/subjective-continuity predicate. -/
structure AgencyInterpretation where
  swapStep : (Fin 24 → Bool) → VeilRegister24 → VeilRegister24
  livePolicy : Bool → Fin 3 → Fin 3
  continuityWitness : VeilRegister24 → Fin 2

/-- Interpretation asserting subjective continuity (`1`) across reversible self-veiling. -/
def interpretationContinuous : AgencyInterpretation where
  swapStep := veilSwap
  livePolicy := liveAction3
  continuityWitness := fun _ => 1

/-- Interpretation denying subjective continuity / `AxiomE` (`0`) on the identical dynamics. -/
def interpretationDiscontinuous : AgencyInterpretation where
  swapStep := veilSwap
  livePolicy := liveAction3
  continuityWitness := fun _ => 0

private theorem commitVeilSelector_nonLeaking :
    isNonLeakingSelector commitVeilSelector := by
  intro r _ _
  cases r <;> rfl

private theorem cheatingPeekingSelector_leaks :
    ¬ isNonLeakingSelector cheatingPeekingSelector := by
  intro hLeak
  have hNe : cheatingPeekingSelector .discoveryWeighted 0 ≠
      cheatingPeekingSelector .discoveryWeighted 1 := by decide
  exact hNe (hLeak .discoveryWeighted 0 1)

/-- Theorem 5 (Non-Leaking Two-Level Commitment and Postulate Independence Scope Boundary):
    1. The higher-order veil selector `commitVeilSelector` satisfies `isNonLeakingSelector` (zero
       hidden schedule bits leak into the partition choice) and selects the exact global optimum
       in both pure-outcome and discovery-weighted regimes, whereas a schedule-peeking selector
       provably violates non-leakage.
    2. Postulate independence (two-model counterexample): `interpretationContinuous` and
       `interpretationDiscontinuous` share the exact same deterministic bijective `veilSwap`
       dynamics, identical `liveAction3` policy, and identical interventional flip count (`4`),
       yet disagree on `continuityWitness s` for every state `s : VeilRegister24`. Functional
       two-level agency therefore neither derives libertarian indeterminism nor forces `AxiomE`
       or subjective personal continuity. -/
theorem thm_rsva_functional_two_level_agency_and_scope_boundary :
    (isNonLeakingSelector commitVeilSelector ∧
     ¬ isNonLeakingSelector cheatingPeekingSelector ∧
     (∀ m h : Fin 5,
       veilFitness 0 0 m h ≤
         veilFitness 0 0 (commitVeilSelector .pureOutcome 0).1
           (commitVeilSelector .pureOutcome 0).2) ∧
     (∀ m h : Fin 5,
       veilFitness 4 1 m h ≤
         veilFitness 4 1 (commitVeilSelector .discoveryWeighted 0).1
           (commitVeilSelector .discoveryWeighted 0).2)) ∧
    ((∀ (mask : Fin 24 → Bool) (s : VeilRegister24),
        interpretationContinuous.swapStep mask s =
          interpretationDiscontinuous.swapStep mask s ∧
        interpretationContinuous.swapStep mask (interpretationContinuous.swapStep mask s) = s) ∧
     (∀ (m : Bool) (c : Fin 3),
        interpretationContinuous.livePolicy m c = interpretationDiscontinuous.livePolicy m c) ∧
     (Finset.univ.filter (fun w : Fin 8 =>
        interpretationContinuous.livePolicy (obsLocal3 w) 2 ≠
          interpretationContinuous.livePolicy (obsLocal3 w) 1)).card = 4 ∧
     (Finset.univ.filter (fun w : Fin 8 =>
        interpretationDiscontinuous.livePolicy (obsLocal3 w) 2 ≠
          interpretationDiscontinuous.livePolicy (obsLocal3 w) 1)).card = 4 ∧
     (∀ s : VeilRegister24,
        interpretationContinuous.continuityWitness s ≠
          interpretationDiscontinuous.continuityWitness s)) := by
  refine ⟨⟨commitVeilSelector_nonLeaking, cheatingPeekingSelector_leaks,
    veilFitness_pure_outcome_max, veilFitness_global_opt_22⟩,
    ⟨?_, fun _ _ => rfl, liveAction3_bold_flips, liveAction3_bold_flips, ?_⟩⟩
  · intro mask s
    exact ⟨rfl, veilSwap_involutive mask s⟩
  · intro _
    simp [interpretationContinuous, interpretationDiscontinuous]

/-! ## Section 6: Finite-Speed Lieb-Robinson Latency Veil and Hyperbolic Branch Supply -/

/-- Round-trip retrieval latency `2 * dRet` at unit Lieb-Robinson speed (`v_LR = 1` cell per beat)
    for archived bulk knowledge stored at radial graph distance `dRet` from the local shell. -/
def roundTripLatency (dRet : ℕ) : ℕ :=
  2 * dRet

/-- Finite-speed latency veil condition: local deliberation completes strictly before archived bulk
    information can return (`tDecision < 2 * dRet`), while lossless retrieval still finishes
    strictly inside the epoch (`2 * dRet < tEpoch`). -/
def isLatencyVeil (tDecision dRet tEpoch : ℕ) : Prop :=
  tDecision < roundTripLatency dRet ∧ roundTripLatency dRet < tEpoch

/-- Exponential parallel branch capacity floor `18 ^ D` at radial depth `D` in `{3,4,3,4}`. -/
def hyperbolicBranchFloor (D : ℕ) : ℕ :=
  18 ^ D

private theorem latencyVeil_blocks_preDecision
    (tDecision dRet tEpoch : ℕ) (hv : isLatencyVeil tDecision dRet tEpoch) :
    (∀ k : ℕ, k ≤ tDecision → k < roundTripLatency dRet) ∧
    roundTripLatency dRet < tEpoch := by
  rcases hv with ⟨hDec, hEp⟩
  refine ⟨?_, hEp⟩
  intro k hk
  omega

private theorem roundTripLatency_strictMono (d1 d2 : ℕ) (h : d1 < d2) :
    roundTripLatency d1 < roundTripLatency d2 := by
  unfold roundTripLatency
  omega

private theorem hyperbolicBranchFloor_strictMono (D : ℕ) :
    18 ^ D < 18 ^ (D + 1) := by
  have hPos : 0 < 18 ^ D := Nat.pow_pos (by decide)
  rw [Nat.pow_succ]
  omega

/-- Theorem 6 (Finite-Speed Lieb-Robinson Latency Veil and Hyperbolic Bulk Shell Capacity):
    Taking the `{3,4,3,4}` structural parameters proved in `FockBeat` (`v_LR = 1` cell per beat)
    and `CuspGrowth` (radial shell lower bound `18 ^ D`) as imported inputs:
    1. Whenever `isLatencyVeil tDecision dRet tEpoch` holds, every step `k ≤ tDecision` satisfies
       `k < roundTripLatency dRet` (causally preventing archived bulk knowledge from returning
       before the decision deadline without erasing any bit) while retrieval still completes
       strictly inside the epoch (`roundTripLatency dRet < tEpoch`).
    2. Concrete witness `isLatencyVeil 5 4 20` (`5 < 8 < 20`) and strict monotonicity of round-trip
       latency in radial storage distance `dRet`.
    3. Using the imported `18 ^ D` radial shell capacity floor on `{3,4,3,4}`, available bulk
       register shell capacity increases strictly at every radial depth `D` with exact values
       `18`, `324`, and `5832` at depths `1`, `2`, and `3` (a geometric volume capacity floor, not
       a multi-agent dynamical simulation). -/
theorem thm_rsva_lieb_robinson_latency_veil_and_hyperbolic_branches :
    (∀ (tDecision dRet tEpoch : ℕ), isLatencyVeil tDecision dRet tEpoch →
      (∀ k : ℕ, k ≤ tDecision → k < roundTripLatency dRet) ∧
      roundTripLatency dRet < tEpoch) ∧
    (isLatencyVeil 5 4 20 ∧
      ∀ d1 d2 : ℕ, d1 < d2 → roundTripLatency d1 < roundTripLatency d2) ∧
    ((∀ D : ℕ, 18 ^ D < 18 ^ (D + 1)) ∧
      hyperbolicBranchFloor 1 = 18 ∧
      hyperbolicBranchFloor 2 = 324 ∧
      hyperbolicBranchFloor 3 = 5832) := by
  refine ⟨latencyVeil_blocks_preDecision, ⟨⟨by decide, by decide⟩, roundTripLatency_strictMono⟩,
    ⟨hyperbolicBranchFloor_strictMono, by decide, by decide, by decide⟩⟩

/-! ## Section 7: Experienced Openness Interior Peak and Zero-Memory Character Persistence -/

/-- Exact integer-scaled experienced openness `C * U * A * S` (percent scale `0..100` per factor,
    denominator `10^8`) combining reasoning capacity `C`, pre-decision uncertainty `U`, local
    autonomy `A`, and lived stakes `S`. -/
def experiencedOpenness (C U A S : ℕ) : ℕ :=
  C * U * A * S

/-- Zero-memory (`m = 0`) local character policy receiving only the immediate local cue and an
    embedded disposition (`0 = cautious`, `1 = cue-responsive`, `2 = bold`) with no episodic
    history or advance forecast. -/
def characterPolicy (localCue : Bool) (disposition : Fin 3) : Bool :=
  match disposition.val with
  | 0 => false
  | 1 => localCue
  | _ => true

/-- Zero-memory policy evaluation in an explicit hidden episodic history `hist : Fin 8`. -/
def evalZeroMemoryPolicy (_hist : Fin 8) (cue : Bool) (v : Fin 3) : Bool :=
  characterPolicy cue v

private theorem experiencedOpenness_boundary_collapse (C U A S : ℕ) :
    experiencedOpenness 0 U A S = 0 ∧
    experiencedOpenness C 0 A S = 0 ∧
    experiencedOpenness C U 0 S = 0 ∧
    experiencedOpenness C U A 0 = 0 := by
  unfold experiencedOpenness
  refine ⟨?_, ?_, ?_, ?_⟩
  · rw [Nat.zero_mul, Nat.zero_mul, Nat.zero_mul]
  · rw [Nat.mul_zero, Nat.zero_mul, Nat.zero_mul]
  · rw [Nat.mul_zero, Nat.zero_mul]
  · rw [Nat.mul_zero]

private theorem evalZeroMemoryPolicy_distinct_dispositions :
    ∀ (h : Fin 8) (v1 v2 : Fin 3), v1 ≠ v2 →
      ∃ cue : Bool, evalZeroMemoryPolicy h cue v1 ≠ evalZeroMemoryPolicy h cue v2 := by
  intro _ v1 v2 hne
  fin_cases v1 <;> fin_cases v2
  · exact absurd rfl hne
  · exact ⟨true, fun hEq => by change false = true at hEq; cases hEq⟩
  · exact ⟨true, fun hEq => by change false = true at hEq; cases hEq⟩
  · exact ⟨true, fun hEq => by change true = false at hEq; cases hEq⟩
  · exact absurd rfl hne
  · exact ⟨false, fun hEq => by change false = true at hEq; cases hEq⟩
  · exact ⟨true, fun hEq => by change true = false at hEq; cases hEq⟩
  · exact ⟨false, fun hEq => by change true = false at hEq; cases hEq⟩
  · exact absurd rfl hne

/-- Theorem 7 (Schematic Multiplicative Tradeoff Heuristic and Memoryless Policy Separation):
    1. Boundary collapse: for the schematic multiplicative tradeoff heuristic `C * U * A * S`
       (illustrative integer arithmetic over four functional factors, not a phenomenal derivation),
       setting any single factor (`C`, `U`, `A`, or `S`) to zero collapses the product to `0`.
    2. Schematic interior comparison: on chosen illustrative profiles, the interior profile
       `(90, 85, 95, 95)` evaluates to `69041250`, exceeding both endpoint profiles
       `(5, 99, 20, 90)` (`891000`) and `(100, 1, 99, 90)` (`891000`) by a factor above `77`
       (`69041250 > 77 * 891000`).
    3. Parameterized memoryless (`m = 0`) policy check: `evalZeroMemoryPolicy` is invariant across
       all hidden episodic histories `h1 h2 : Fin 8`, yet distinct embedded dispositions `v1 ≠ v2`
       (including witness `0` vs `2`) produce distinct observable actions on witness cues without
       requiring episodic state. -/
theorem thm_rsva_experienced_openness_interior_peak_and_character_persistence :
    (∀ C U A S : ℕ,
      experiencedOpenness 0 U A S = 0 ∧
      experiencedOpenness C 0 A S = 0 ∧
      experiencedOpenness C U 0 S = 0 ∧
      experiencedOpenness C U A 0 = 0) ∧
    (experiencedOpenness 90 85 95 95 = 69041250 ∧
      experiencedOpenness 5 99 20 90 = 891000 ∧
      experiencedOpenness 100 1 99 90 = 891000 ∧
      experiencedOpenness 5 99 20 90 < experiencedOpenness 90 85 95 95 ∧
      experiencedOpenness 100 1 99 90 < experiencedOpenness 90 85 95 95 ∧
      77 * experiencedOpenness 5 99 20 90 < experiencedOpenness 90 85 95 95 ∧
      77 * experiencedOpenness 100 1 99 90 < experiencedOpenness 90 85 95 95) ∧
    ((∀ (h1 h2 : Fin 8) (cue : Bool) (v : Fin 3),
        evalZeroMemoryPolicy h1 cue v = evalZeroMemoryPolicy h2 cue v) ∧
      (∀ h : Fin 8, ∃ cue : Bool,
        evalZeroMemoryPolicy h cue 0 ≠ evalZeroMemoryPolicy h cue 2) ∧
      (∀ (h : Fin 8) (v1 v2 : Fin 3), v1 ≠ v2 →
        ∃ cue : Bool, evalZeroMemoryPolicy h cue v1 ≠ evalZeroMemoryPolicy h cue v2)) := by
  refine ⟨experiencedOpenness_boundary_collapse,
    ⟨by decide, by decide, by decide, by decide, by decide, by decide, by decide⟩,
    ⟨fun _ _ _ _ => rfl,
     fun _ => ⟨true, fun hEq => by change false = true at hEq; cases hEq⟩,
     evalZeroMemoryPolicy_distinct_dispositions⟩⟩

end ReversibleSelfVeilingAgency
end Vibe
