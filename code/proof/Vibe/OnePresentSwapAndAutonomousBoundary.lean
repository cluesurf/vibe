module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.ZMod.Basic
public import Mathlib.GroupTheory.Perm.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.Base.D4Roots
public import Vibe.Base.Fin24
public import Vibe.ReversibleSelfVeilingAgency
public import Work.HyperbolicAutonomousQECAndStateBoundaries

import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: One-Present Swap Test, Parameter-Free Self Boundaries, and 4D Autonomous Persistence

Scope: Six constructive theorems bridging `Work.HyperbolicAutonomousQECAndStateBoundaries` directly
onto Vibe Theory's 24-port `D_4` / `{3,4,3,4}` 3-tone (`-1, 0, +1`) reversible substrate:
(1) `thm_ops_one_present_global_reversibility_and_swap_epiphenomenality`: global one-present
    state-history isomorphism (`Key 2`), Markov-blanket Swap-Test causal epiphenomenality on
    24-port dock present states `(toneNow, tonePrev, gains)`, and explicit bare-subsystem
    divergence vs blanket-closed determinacy;
(2) `thm_ops_parameter_free_laminar_self_boundary_and_zoom_invariance`: parameter-free four-case
    Gomory-Hu laminar uncrossing on symmetric nonnegative dock coupling snapshots, exact
    volume-normalized Cheeger invariance across boundary-respecting zoom levels (`Key 3`), and
    explicit 6-to-5 cardinality-cut zoom-flip counterexample;
(3) `thm_ops_bare_3434_ballistic_dispersal_vs_4d_autonomous_persistence`: self-contained 4-row
    rational `{3,4,3,4}` Schur spectral ceiling (`1193/2400 < 1/2`), hyperbolic `> 17/18` entropy
    sink vs Euclidean `4/D` decay, and Karlin-McGregor persistence dichotomy separating 4D
    autonomous persistence (`B_int > E_ext`) from 2D toric zero-barrier and hot supercritical
    collapse;
(4) `thm_ops_toom_membrane_erosion_and_ternary_pless_holographic_floor`: 2D Toom-NEC bounding
    triangle erosion vs 1D majority string freeze, sharp `p_c = 1/2` majority contraction, and
    24-port ternary `[24, 12, 9]_3` Pless self-orthogonality / punctured `[[23, 1, 8]]_3` CSS
    orthogonality paired with explicit weight-6 non-codeword witness `u_6` (`G u_6 ≠ 0`,
    supported on `{0, 1, 2, 12, 13, 14}`; exhaustive `3^12`-codeword coset distance `d(u_6, C) = 6`
    is verified in Rust, matching Delsarte's external-distance ceiling `ρ(C) ≤ s(C^⊥) = 6`);
(5) `thm_ops_c_odd_valence_neutrality_and_autonomous_sign_preservation`: 24-port `D_4` antipodal
    dipole C-odd valence (`V(-s) = -V(s)`, `V(0) = 0`, `Q = 0`, `Key 5`), exact charge/valence
    conservation under `veilSwap`, and exponential persistence of C-odd valence sign coherence
    under autonomous `B_int > E_ext` repair;
(6) `thm_ops_two_model_qualia_and_present_state_scope_boundary`: constructive two-model
    `QualiaIndependence` boundary (`AxiomE` and `Key 8` remain independent postulates) plus
    explicit substrate-vs-simulation boundary separation (identical abstract dynamics on two
    substrates with distinct physical snapshot Cheeger conductances).

Does not prove: Psychophysical derivation of felt qualia (`AxiomE`) or Born measure (`Key 8`),
full non-Markovian interacting `{3,4,3,4}` thermal bath dynamics, or a settled choice between
fixed-fill five-thing and adaptive-fill six-thing micro-dynamics.

Six public headline theorems:
1. `Vibe.OnePresentSwapAndAutonomousBoundary.thm_ops_one_present_global_reversibility_and_swap_epiphenomenality`
2. `Vibe.OnePresentSwapAndAutonomousBoundary.thm_ops_parameter_free_laminar_self_boundary_and_zoom_invariance`
3. `Vibe.OnePresentSwapAndAutonomousBoundary.thm_ops_bare_3434_ballistic_dispersal_vs_4d_autonomous_persistence`
4. `Vibe.OnePresentSwapAndAutonomousBoundary.thm_ops_toom_membrane_erosion_and_ternary_pless_holographic_floor`
5. `Vibe.OnePresentSwapAndAutonomousBoundary.thm_ops_c_odd_valence_neutrality_and_autonomous_sign_preservation`
6. `Vibe.OnePresentSwapAndAutonomousBoundary.thm_ops_two_model_qualia_and_present_state_scope_boundary`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace OnePresentSwapAndAutonomousBoundary

open scoped Matrix BigOperators
open Work.HyperbolicAutonomousQECAndStateBoundaries

/-! ## Section 1: One-Present Global Reversibility and 24-Port Swap-Test Epiphenomenality -/

/-- Single-dock present state (`Key 2`, present-state boundary): current 24-port tones,
    previous-beat 24-port tones (for reversible tie-break), and 24-port gains. -/
structure DockPresentState where
  toneNow : Fin 24 → ℤ
  tonePrev : Fin 24 → ℤ
  gains : Fin 24 → ℤ

/-- Finite `N`-dock mesh present state. -/
abbrev MeshPresentState (N : ℕ) : Type := Fin N → DockPresentState

/-- Zero (calm vacuum) 24-port dock present state. -/
def calmDockState : DockPresentState where
  toneNow := fun _ => 0
  tonePrev := fun _ => 0
  gains := fun _ => 0

/-- Excited 24-port dock state carrying unit signed dipole amplitude on port `0` and `-1` on its
    antipodal partner port `3` (zero net electric charge). -/
def dipoleDockState (amp : ℤ) : DockPresentState where
  toneNow := fun i => if i.val = 0 then amp else if i.val = 3 then -amp else 0
  tonePrev := fun _ => 0
  gains := fun _ => 1

/-- Constructive reversible 2-dock 24-port global beat coupling blanket dock `d0` into subsystem
    dock `d1`: `d0` stays fixed as the reversible control blanket while `d1.toneNow` shifts
    reversibly by `d0.toneNow` and swaps with `d1.tonePrev`. -/
def vibeDockPairBeat : Equiv.Perm (DockPresentState × DockPresentState) where
  toFun p :=
    let d0 := p.1
    let d1 := p.2
    (d0,
      { toneNow := fun i => d1.tonePrev i + d0.toneNow i
        tonePrev := d1.toneNow
        gains := d1.gains })
  invFun p :=
    let d0 := p.1
    let d1 := p.2
    (d0,
      { toneNow := d1.tonePrev
        tonePrev := fun i => d1.toneNow i - d0.toneNow i
        gains := d1.gains })
  left_inv := by
    rintro ⟨d0, ⟨tn, tp, g⟩⟩
    simp only [Prod.mk.injEq, true_and]
    congr 1
    funext i
    ring
  right_inv := by
    rintro ⟨d0, ⟨tn, tp, g⟩⟩
    simp only [Prod.mk.injEq, true_and]
    congr 1
    funext i
    ring

private theorem vibeDockPairBeat_bare_subsystem_divergence :
    ∃ h1 h2 : ValidHistory vibeDockPairBeat 1,
      (h1.val (Fin.last 1)).2 = (h2.val (Fin.last 1)).2 ∧
      (h1.val 0).2 ≠ (h2.val 0).2 := by
  let s1_0 : DockPresentState × DockPresentState :=
    (calmDockState,
      { toneNow := fun _ => 0
        tonePrev := fun _ => 0
        gains := fun _ => 1 })
  let s2_0 : DockPresentState × DockPresentState :=
    (dipoleDockState 1,
      { toneNow := fun _ => 0
        tonePrev := fun i => -(dipoleDockState 1).toneNow i
        gains := fun _ => 1 })
  let h1 : ValidHistory vibeDockPairBeat 1 :=
    ⟨fun k => if k.val = 0 then s1_0 else vibeDockPairBeat s1_0, by
      intro k
      fin_cases k
      rfl⟩
  let h2 : ValidHistory vibeDockPairBeat 1 :=
    ⟨fun k => if k.val = 0 then s2_0 else vibeDockPairBeat s2_0, by
      intro k
      fin_cases k
      rfl⟩
  refine ⟨h1, h2, ?_, ?_⟩
  · change (vibeDockPairBeat s1_0).2 = (vibeDockPairBeat s2_0).2
    simp only [vibeDockPairBeat, s1_0, s2_0, calmDockState, dipoleDockState, Equiv.coe_fn_mk]
    congr 1
    funext i
    split_ifs <;> ring
  · intro heq
    have h0 := congrArg (fun d => d.tonePrev ⟨0, by decide⟩) heq
    simp only [h1, h2, s1_0, s2_0, dipoleDockState] at h0
    norm_num at h0

/-- **Headline Theorem 1 (`thm_ops_one_present_global_reversibility_and_swap_epiphenomenality`).**
    Directly instantiates `Work.HyperbolicAutonomousQECAndStateBoundaries.thm_hqb_global_reversibility_state_history_equivalence_and_swap_obstruction`
    on Vibe's reversible 24-port `D_4` global dynamics:
    1. Whole-mesh One-Present isomorphism (`Key 2`): on any finite `N`-dock mesh under any
       reversible global beat `U_global : Equiv.Perm (MeshPresentState N)`, every length-`T`
       history functional `F` factors uniquely through the single present state `h(T)`.
    2. Markov-blanket Swap-Test causal epiphenomenality: for any open subsystem `A` with Markov
       blanket `B` and projection `πAB`, if two trajectories `h1, h2` reach the identical present
       `(A, B)` state, every future readout `R m` factoring through `πAB(h(T))` is strictly
       identical (`R m h1 = R m h2`), so any functional `Ψ` distinguishing `h1` from `h2` is
       causally epiphenomenal on all future beats.
    3. Explicit 24-port `DockPresentState` witness (`vibeDockPairBeat`) alongside `Work`'s minimal
       `cnotPerm` witness: bare subsystem matching admits distinct pasts, whereas blanket-closed
       present-state matching fixes the entire trajectory uniquely (`h1 = h2`). -/
theorem thm_ops_one_present_global_reversibility_and_swap_epiphenomenality :
    (∀ (N T : ℕ) {Y : Type} (U_global : Equiv.Perm (MeshPresentState N))
      (F : ValidHistory U_global T → Y),
      ∃! G : MeshPresentState N → Y, ∀ h : ValidHistory U_global T, F h = G (h.val (Fin.last T))) ∧
    (∀ {Ω ΩAB Y Z : Type} (U : Equiv.Perm Ω) (T : ℕ) (πAB : Ω → ΩAB)
      (R : ℕ → ValidHistory U T → Z) (Ψ : ValidHistory U T → Y),
      (∀ m, ∃ Rm : ΩAB → Z, ∀ h, R m h = Rm (πAB (h.val (Fin.last T)))) →
      ∀ h1 h2 : ValidHistory U T,
        πAB (h1.val (Fin.last T)) = πAB (h2.val (Fin.last T)) →
        (∀ m, R m h1 = R m h2) ∧
        (Ψ h1 ≠ Ψ h2 → ∀ m, R m h1 = R m h2)) ∧
    ((∃ h1 h2 : ValidHistory vibeDockPairBeat 1,
        (h1.val (Fin.last 1)).2 = (h2.val (Fin.last 1)).2 ∧
        (h1.val 0).2 ≠ (h2.val 0).2) ∧
      (∀ h1 h2 : ValidHistory vibeDockPairBeat 1,
        h1.val (Fin.last 1) = h2.val (Fin.last 1) → h1 = h2) ∧
      (∀ h1 h2 : ValidHistory cnotPerm 1,
        h1.val (Fin.last 1) = h2.val (Fin.last 1) → h1 = h2)) := by
  have hWork := thm_hqb_global_reversibility_state_history_equivalence_and_swap_obstruction
  refine ⟨?_, ?_, ?_⟩
  · intro N T Y U_global F
    exact hWork.1 U_global T F
  · intro Ω ΩAB Y Z U T πAB R Ψ hfac h1 h2 hmatch
    have hEq := hWork.2.2.1 U T πAB R hfac h1 h2 hmatch
    exact ⟨hEq, fun _ => hEq⟩
  · refine ⟨vibeDockPairBeat_bare_subsystem_divergence, ?_, hWork.2.2.2.2.2⟩
    intro h1 h2 hlast
    exact (evalHistoryEquiv vibeDockPairBeat 1).injective hlast

/-! ## Section 2: Parameter-Free Laminar Self Boundaries and Multi-Scale Zoom Invariance -/

/-- Symmetric nonnegative single-snapshot coupling matrix between `N` docks derived from
    present-beat tones and gains. -/
abbrev VibeDockCoupling (N : ℕ) : Type := Fin N → Fin N → ℝ

/-- **Headline Theorem 2 (`thm_ops_parameter_free_laminar_self_boundary_and_zoom_invariance`).**
    Directly lifts `Work.HyperbolicAutonomousQECAndStateBoundaries.thm_hqb_submodular_laminar_boundary_uniqueness_and_rg_stability`
    onto finite `N`-dock Vibe coupling snapshots:
    1. Exact cut complement symmetry, submodularity, and posimodularity on every symmetric
       nonnegative `N`-dock coupling snapshot `W`.
    2. Parameter-free four-case Gomory-Hu laminar uncrossing: minimum separating cuts nest without
       boundary crossing and require zero analyst-chosen thresholds.
    3. Exact zoom invariance (`Key 3`): under every boundary-respecting dock coarse-graining map
       `π : Fin N → Fin Nc`, cut capacity, dock volume, and volume-normalized Cheeger conductance
       `cheegerPhi` are strictly invariant (`0` drift across zoom levels).
    4. Explicit 6-dock-to-5-dock rational negative control: naive cardinality-normalized cut
       `cardNormQ` flips its minimizer from `{0,1,2,3}` (`3/2`) to `{0}` (`11/5 < 3`) under 2:1
       blocking of `{4,5}`, while volume-normalized `cheegerPhiQ` stays strictly invariant and
       globally minimal at `3/43` at both scales. -/
theorem thm_ops_parameter_free_laminar_self_boundary_and_zoom_invariance :
    (∀ (N : ℕ) (W : VibeDockCoupling N),
      (∀ u v, W u v = W v u) → (∀ u v, 0 ≤ W u v) →
      ∀ A B : Finset (Fin N),
        cutCap W Aᶜ = cutCap W A ∧
        cutCap W A + cutCap W B - cutCap W (A ∪ B) - cutCap W (A ∩ B) =
          2 * ∑ u ∈ A \ B, ∑ v ∈ B \ A, W u v ∧
        cutCap W A + cutCap W B - cutCap W (A \ B) - cutCap W (B \ A) =
          2 * ∑ u ∈ A ∩ B, ∑ v ∈ (A ∪ B)ᶜ, W u v) ∧
    (∀ (N : ℕ) (W : VibeDockCoupling N),
      (∀ u v, W u v = W v u) → (∀ u v, 0 ≤ W u v) →
      ∀ {s t u v : Fin N} {A B : Finset (Fin N)},
        s ∈ A → t ∉ A → (∀ X, s ∈ X → t ∉ X → cutCap W A ≤ cutCap W X) →
        u ∈ B → v ∉ B → (∀ Y, u ∈ Y → v ∉ Y → cutCap W B ≤ cutCap W Y) →
        u ∈ A → v ∈ A →
        ∃ C : Finset (Fin N), C ⊆ A ∧ ((u ∈ C ∧ v ∉ C) ∨ (v ∈ C ∧ u ∉ C)) ∧ cutCap W C = cutCap W B) ∧
    (∀ (N Nc : ℕ) (W : VibeDockCoupling N) (π : Fin N → Fin Nc) (Sc : Finset (Fin Nc)),
      cutCap (coarseWeight W π) Sc = cutCap W (preimageSet π Sc) ∧
      volOf (coarseWeight W π) Sc = volOf W (preimageSet π Sc) ∧
      cheegerPhi (coarseWeight W π) Sc = cheegerPhi W (preimageSet π Sc)) ∧
    (cardNormQ grainW6 grainClusterFine = 3 / 2 ∧
      cardNormQ grainW6 {0} = 11 / 5 ∧
      cardNormQ grainW5 grainClusterCoarse = 3 ∧
      cardNormQ grainW5 {0} = 11 / 5 ∧
      cheegerPhiQ grainW6 grainClusterFine = 3 / 43 ∧
      cheegerPhiQ grainW5 grainClusterCoarse = 3 / 43 ∧
      (∀ S : Finset (Fin 6), S.Nonempty → Sᶜ.Nonempty →
        cardNormQ grainW6 grainClusterFine ≤ cardNormQ grainW6 S) ∧
      (∀ S : Finset (Fin 6), S.Nonempty → Sᶜ.Nonempty →
        cheegerPhiQ grainW6 grainClusterFine ≤ cheegerPhiQ grainW6 S) ∧
      (∀ S : Finset (Fin 5), S.Nonempty → Sᶜ.Nonempty →
        cheegerPhiQ grainW5 grainClusterCoarse ≤ cheegerPhiQ grainW5 S)) := by
  have hWork := thm_hqb_submodular_laminar_boundary_uniqueness_and_rg_stability
  refine ⟨?_, ?_, ?_, hWork.2.2.2⟩
  · intro N W hSym hNN A B
    exact hWork.1 W hSym hNN A B
  · intro N W hSym hNN s t u v A B hsA htA hAmin huB hvB hBmin huA hvA
    exact hWork.2.1 W hSym hNN hsA htA hAmin huB hvB hBmin huA hvA
  · intro N Nc W π Sc
    exact hWork.2.2.1 W π Sc

/-! ## Section 3: Bare `{3,4,3,4}` Ballistic Dispersal vs 4D Autonomous Persistence (`VR-03`) -/

/-- **Headline Theorem 3 (`thm_ops_bare_3434_ballistic_dispersal_vs_4d_autonomous_persistence`).**
    Directly invokes `Work.HyperbolicAutonomousQECAndStateBoundaries.thm_hqb_autonomous_persistence_and_ballistic_negative_control`
    and `thm_hqb_hyperbolic_3434_log_periodic_bounds_and_entropy_sink` to establish Vibe's exact
    `VR-03` persistence dichotomy on `{3,4,3,4}`:
    1. Self-contained 4-row rational `{3,4,3,4}` Steinberg Schur certificate proving
       `‖P‖ ≤ 1193/2400 < 1/2` and exponential ballistic dispersal `ρ^(2t) < (1/2)^(2t)`.
    2. Hyperbolic bulk entropy-sink floor `a_D / cumVol a D > 17/18` and `18^(D+1) - 18 ≤ 17 (V(D) - 1)`
       contrasted against Euclidean `ℤ^4` `4 / D` surface-to-volume decay.
    3. Exact discrete Karlin-McGregor Poisson equation and 4D exponential persistence
       `h_0 ≥ (γ^M - 1) / (λ_0 (γ - 1)) ≥ γ^(M-1) / λ_0` whenever `B_int / E_ext ≥ γ > 1`,
       strictly separated from both 2D toric zero-barrier quadratic ceiling and hot supercritical
       linear collapse (`μ_k / λ_k ≤ γ < 1`). -/
theorem thm_ops_bare_3434_ballistic_dispersal_vs_4d_autonomous_persistence :
    ((0 < schur3434Weight 0 ∧ 0 < schur3434Weight 1 ∧ 0 < schur3434Weight 2 ∧
        (24 * schur3434Weight 0) / 24 ≤ (1193 / 2400 : ℚ) ∧
        (1 / schur3434Weight 0 + 15 * schur3434Weight 0 + 8 * schur3434Weight 1) / 24 ≤
          (1193 / 2400 : ℚ) ∧
        (2 / schur3434Weight 1 + 11 * schur3434Weight 0 + 8 * schur3434Weight 1 + 3 * schur3434Weight 2) / 24 ≤
          (1193 / 2400 : ℚ) ∧
        (3 / schur3434Weight 2 + 9 * schur3434Weight 0 + 6 * schur3434Weight 1 + 6 * schur3434Weight 2) / 24 ≤
          (1193 / 2400 : ℚ) ∧
        (1193 / 2400 : ℚ) < 1 / 2) ∧
      (∀ {V : Type} (T : V → V) (N : V → ℝ) (ρ : ℝ),
        0 ≤ ρ → ρ ≤ hyperbolicRhoCeiling → (∀ v, N (T v) ≤ ρ * N v) →
        (∀ t v, N (T^[t] v) ≤ ρ ^ t * N v) ∧ (∀ t, 1 ≤ t → ρ ^ (2 * t) < (1 / 2 : ℝ) ^ (2 * t)))) ∧
    ((∀ (a : ℕ → ℝ), a 0 = 1 → (∀ D, 18 * a D ≤ a (D + 1)) →
        ∀ D : ℕ, 1 ≤ D →
          17 * cumVol a D < 18 * a D ∧
          (17 / 18 : ℝ) < a D / cumVol a D ∧
          (18 : ℝ) ^ (D + 1) - 18 ≤ 17 * (cumVol a D - 1)) ∧
      (∀ D : ℕ, 1 ≤ D → eucShell4 D / eucVol4 D ≤ 4 / (D : ℝ))) ∧
    ((∀ (lam mu : ℕ → ℝ) (M : ℕ),
        (∀ k, 0 < lam k) → (∀ k, 0 < mu (k + 1)) →
        (∀ k < M,
          lam k * (kmH lam mu M (k + 1) - kmH lam mu M k) +
            (if k = 0 then 0 else mu k * (kmH lam mu M (k - 1) - kmH lam mu M k)) = -1) ∧
        kmH lam mu M 0 =
          ∑ n ∈ Finset.range M,
            (1 / (lam n * kmPi lam mu n)) * ∑ j ∈ Finset.range (n + 1), kmPi lam mu j) ∧
      (∀ (lam mu : ℕ → ℝ) (M : ℕ) (γ : ℝ),
        1 ≤ M → 1 < γ → 0 < lam 0 → (∀ k < M, 0 < lam k) →
        (∀ k, 1 ≤ k → k < M → γ ≤ mu k / lam k) →
        (γ ^ M - 1) / (lam 0 * (γ - 1)) ≤ kmH lam mu M 0 ∧
        γ ^ (M - 1) / lam 0 ≤ kmH lam mu M 0) ∧
      (∀ (lam0 r : ℝ) (M : ℕ), r ≠ 0 →
        kmH (fun k => if k = 0 then lam0 else r) (fun k => if k = 0 then 0 else r) M 0 =
          (M : ℝ) / lam0 + (M : ℝ) * ((M : ℝ) - 1) / (2 * r)) ∧
      (∀ (lam mu : ℕ → ℝ) (M : ℕ) (γ lmin : ℝ),
        0 ≤ γ → γ < 1 → 0 < lmin → (∀ k < M, lmin ≤ lam k) →
        (∀ k, 1 ≤ k → k < M → 0 ≤ mu k ∧ mu k / lam k ≤ γ) →
        kmH lam mu M 0 ≤ (M : ℝ) / (lmin * (1 - γ)))) := by
  have hAuto := thm_hqb_autonomous_persistence_and_ballistic_negative_control
  have hSink := thm_hqb_hyperbolic_3434_log_periodic_bounds_and_entropy_sink
  exact ⟨⟨hAuto.1.2.1, hAuto.1.2.2⟩, ⟨hSink.2.2.1, hSink.2.2.2.2⟩,
    ⟨hAuto.2.1, hAuto.2.2.1, hAuto.2.2.2.1, hAuto.2.2.2.2⟩⟩

/-! ## Section 4: 2D Toom-NEC Membrane Erosion and 24-Port Ternary Pless Holographic Floor -/

/-- Explicit weight-6 non-codeword vector `u_6 ∈ (ℤ/3ℤ)^24` supported on ports `{0, 1, 2, 12, 13, 14}`
    (`G u_6 ≠ 0`). Exhaustive `3^12`-codeword coset distance `d(u_6, C) = 6` (`ρ(C) ≥ 6`) is
    verified in the deterministic Rust engine, while `ρ(C) ≤ 6` follows from Delsarte's
    external-distance bound (`s(C^⊥) = 6` from the six nonzero weights `{9, 12, 15, 18, 21, 24}`). -/
def plessWeight6Witness : Fin 24 → ZMod 3 :=
  fun i => if i.val < 3 ∨ (12 ≤ i.val ∧ i.val < 15) then 1 else 0

/-- Hamming weight of a 24-port ternary vector over `ℤ/3ℤ`. -/
def hammingWeight24 (v : Fin 24 → ZMod 3) : ℕ :=
  (Finset.univ.filter (fun i : Fin 24 => v i ≠ 0)).card

/-- Explicit nonzero codeword of the `[24, 12, 9]_3` Pless code (`row 0 - row 1`, weight `9`). -/
def plessWeight9Codeword : Fin 24 → ZMod 3 :=
  fun j => plessGenG ⟨0, by decide⟩ j - plessGenG ⟨1, by decide⟩ j

private lemma plessWeight6_check :
    hammingWeight24 plessWeight6Witness = 6 ∧
    plessGenG *ᵥ plessWeight6Witness ≠ 0 ∧
    hammingWeight24 plessWeight9Codeword = 9 ∧
    (∑ j : Fin 24, plessGenG ⟨0, by decide⟩ j * plessWeight9Codeword j) = 0 := by
  refine ⟨by decide, ?_, by decide, by decide⟩
  intro hzero
  have hrow1 : (plessGenG *ᵥ plessWeight6Witness) ⟨1, by decide⟩ = 0 :=
    congrFun hzero ⟨1, by decide⟩
  have hne : (plessGenG *ᵥ plessWeight6Witness) ⟨1, by decide⟩ ≠ 0 := by
    unfold Matrix.mulVec dotProduct plessGenG plessPaleyS12 paleyChi11 plessWeight6Witness
    decide
  exact hne hrow1

/-- **Headline Theorem 4 (`thm_ops_toom_membrane_erosion_and_ternary_pless_holographic_floor`).**
    Directly invokes `Work.HyperbolicAutonomousQECAndStateBoundaries.thm_hqb_toom_ca_membrane_erosion_and_1d_string_obstruction`
    and connects the 24-port ternary `[24, 12, 9]_3` Pless code directly to Vibe's 24-port 3-tone
    dock architecture:
    1. Exact 2D Toom-NEC bounding-triangle erosion `T^{[t]}(E_0) ⊆ T(x_0, y_0, S - t)` with
       complete finite-time erasure for `t ≥ S - x_0 - y_0 + 1`.
    2. Exact 1D symmetric 3-site majority fixed-point freeze on every interval `[a, b]` of length
       `≥ 2` (2D toric 1D-string negative control).
    3. Sharp majority noise contraction `p - (3p^2 - 2p^3) = p(1 - p)(1 - 2p)` at threshold `1/2`.
    4. Exact 24-port ternary `[24, 12, 9]_3` Pless self-orthogonality `G G^T = 0 (mod 3)`,
       punctured `[[23, 1, 8]]_3` CSS orthogonality `C_short ⊥ C_punc`, explicit weight-9
       orthogonal codeword, and explicit weight-6 non-codeword witness `u_6` on
       `{0, 1, 2, 12, 13, 14}` with certified nonzero syndrome `G u_6 ≠ 0` (whose exhaustive
       `3^12`-codeword coset distance `d(u_6, C) = 6` is verified in Rust, pairing with Delsarte's
       `s(C^⊥) = 6` bound). -/
theorem thm_ops_toom_membrane_erosion_and_ternary_pless_holographic_floor :
    (∀ (x0 y0 S : ℤ) (E0 : ℤ × ℤ → Prop),
      (∀ p, E0 p → toomTri x0 y0 S p) →
      (∀ t : ℕ, ∀ p, (toomNecStep^[t] E0) p → toomTri x0 y0 (S - (t : ℤ)) p) ∧
      (∀ t : ℕ, S - x0 - y0 + 1 ≤ (t : ℤ) → ∀ p, ¬ (toomNecStep^[t] E0) p)) ∧
    (∀ (a b : ℤ), a + 1 ≤ b → ∀ t : ℕ, ∀ x : ℤ,
      (maj1DStep^[t] (intInterval a b)) x ↔ intInterval a b x) ∧
    (∀ p : ℝ,
      p - (3 * p ^ 2 - 2 * p ^ 3) = p * (1 - p) * (1 - 2 * p) ∧
      (0 < p → p < 1 / 2 → 3 * p ^ 2 - 2 * p ^ 3 < p) ∧
      (1 / 2 < p → p < 1 → p < 3 * p ^ 2 - 2 * p ^ 3)) ∧
    (plessGenG * plessGenGᵀ = 0 ∧
      (∀ (u v : Fin 12 → ZMod 3),
        (∑ i : Fin 12, u i * plessGenG i ⟨23, by decide⟩) = 0 →
        ∑ k : Fin 23,
          (∑ i : Fin 12, u i * plessGenG i k.castSucc) *
          (∑ j : Fin 12, v j * plessGenG j k.castSucc) = 0) ∧
      hammingWeight24 plessWeight6Witness = 6 ∧
      plessGenG *ᵥ plessWeight6Witness ≠ 0 ∧
      hammingWeight24 plessWeight9Codeword = 9 ∧
      (∑ j : Fin 24, plessGenG ⟨0, by decide⟩ j * plessWeight9Codeword j) = 0) := by
  have hToom := thm_hqb_toom_ca_membrane_erosion_and_1d_string_obstruction
  exact ⟨hToom.1, hToom.2.1, hToom.2.2.1,
    ⟨hToom.2.2.2.1, hToom.2.2.2.2, plessWeight6_check.1, plessWeight6_check.2.1,
      plessWeight6_check.2.2.1, plessWeight6_check.2.2.2⟩⟩

/-! ## Section 5: 24-Port `D_4` C-Odd Valence Neutrality and Autonomous Sign Preservation (`Key 5`) -/

/-- Exact antipodal partner permutation on the 24 `D_4` root ports (`root24 (antipodal24 i) = -root24 i`). -/
def antipodal24 (i : Fin 24) : Fin 24 :=
  ⟨4 * (i.val / 4) + (3 - i.val % 4), by omega⟩

/-- Net electric charge of a 24-port signed tone configuration (conserved sum of tones). -/
def netCharge24 (s : Fin 24 → ℤ) : ℤ :=
  ∑ i : Fin 24, s i

/-- Charge conjugation (`C`) negating every signed tone on the 24 `D_4` ports. -/
def chargeConj24 (s : Fin 24 → ℤ) : Fin 24 → ℤ :=
  fun i => -s i

/-- Subject-anchored C-odd valence reading `V_w(s) = ∑_i w_i s_i` (`Key 5`). -/
def cOddValence24 (w s : Fin 24 → ℤ) : ℤ :=
  ∑ i : Fin 24, w i * s i

/-- Canonical balanced-dipole 24-port template (`+1` on the 12 positive-half ports, `-1` on their
    12 antipodal `D_4` partners). -/
def balancedDipoleTemplate24 (i : Fin 24) : ℤ :=
  if i.val % 4 < 2 then 1 else -1

/-- Predicate identifying a charge-neutral balanced 12-dipole motif on the 24 `D_4` ports:
    every antipodal pair carries opposite signed tones (`s(antipodal24 i) = -s i`). -/
def isBalancedDipole24 (s : Fin 24 → ℤ) : Prop :=
  ∀ i : Fin 24, s (antipodal24 i) = -s i

private lemma antipodal24_spec :
    (∀ i : Fin 24, antipodal24 (antipodal24 i) = i) ∧
    (∀ (i : Fin 24) (μ : Fin 4),
      Vibe.Base.D4.root24 i μ + Vibe.Base.D4.root24 (antipodal24 i) μ = 0) ∧
    netCharge24 balancedDipoleTemplate24 = 0 ∧
    cOddValence24 balancedDipoleTemplate24 balancedDipoleTemplate24 = 24 ∧
    cOddValence24 balancedDipoleTemplate24 (chargeConj24 balancedDipoleTemplate24) = -24 := by
  decide

private def antipodal24_equiv_perm : Equiv.Perm (Fin 24) where
  toFun := antipodal24
  invFun := antipodal24
  left_inv := antipodal24_spec.1
  right_inv := antipodal24_spec.1

private lemma balancedDipole_zero_charge (s : Fin 24 → ℤ) (hb : isBalancedDipole24 s) :
    netCharge24 s = 0 := by
  unfold netCharge24
  have hperm : (∑ i : Fin 24, s (antipodal24 i)) = ∑ i : Fin 24, s i :=
    Equiv.sum_comp antipodal24_equiv_perm s
  have hneg : (∑ i : Fin 24, s (antipodal24 i)) = -(∑ i : Fin 24, s i) := by
    calc
      ∑ i : Fin 24, s (antipodal24 i)
          = ∑ i : Fin 24, (-s i) := Finset.sum_congr rfl fun i _ => hb i
      _ = -(∑ i : Fin 24, s i) := Finset.sum_neg_distrib (f := s)
  linarith

private lemma cOddValence24_antisymm (w s : Fin 24 → ℤ) :
    cOddValence24 w (chargeConj24 s) = -cOddValence24 w s := by
  unfold cOddValence24 chargeConj24
  rw [← Finset.sum_neg_distrib]
  refine Finset.sum_congr rfl fun i _ => by ring

private lemma cOddValence24_vacuum (w : Fin 24 → ℤ) :
    cOddValence24 w (fun _ => 0) = 0 := by
  unfold cOddValence24
  simp

/-- **Headline Theorem 5 (`thm_ops_c_odd_valence_neutrality_and_autonomous_sign_preservation`).**
    Formalizes Vibe's `Key 5` (C-odd valence with zero net charge) together with reversible
    `veilSwap` conservation and autonomous 4D sign-coherence persistence:
    1. Exact antipodal `D_4` pairing (`root24 i + root24 (antipodal24 i) = 0`), exact C-odd
       antisymmetry `V_w(-s) = -V_w(s)`, and exact vacuum vanishing `V_w(0) = 0`.
    2. Every balanced 12-dipole motif has strictly zero net electric charge (`netCharge24 s = 0`),
       yet the explicit neutral motif `balancedDipoleTemplate24` attains `V = +24 ≠ 0` and its
       charge conjugate attains `V = -24 ≠ 0` (proving valence is strictly distinct from charge
       and vacuum).
    3. Reversible `veilSwap` from `Vibe.ReversibleSelfVeilingAgency` conserves total electric charge
       across active + basket registers and losslessly restores masked valence ports after any local
       epoch update.
    4. Whenever autonomous 4D repair dominates exterior dispersal (`μ_k / λ_k ≥ γ > 1` on the
       valence sign-flip chain `k = 0..M`), expected sign-coherence lifetime satisfies the
       exponential lower bound `kmH lam mu M 0 ≥ γ^(M - 1) / λ_0`. -/
theorem thm_ops_c_odd_valence_neutrality_and_autonomous_sign_preservation :
    ((∀ i : Fin 24, antipodal24 (antipodal24 i) = i) ∧
      (∀ (i : Fin 24) (μ : Fin 4),
        Vibe.Base.D4.root24 i μ + Vibe.Base.D4.root24 (antipodal24 i) μ = 0) ∧
      (∀ w s : Fin 24 → ℤ, cOddValence24 w (chargeConj24 s) = -cOddValence24 w s) ∧
      (∀ w : Fin 24 → ℤ, cOddValence24 w (fun _ => 0) = 0)) ∧
    ((∀ s : Fin 24 → ℤ, isBalancedDipole24 s → netCharge24 s = 0) ∧
      netCharge24 balancedDipoleTemplate24 = 0 ∧
      cOddValence24 balancedDipoleTemplate24 balancedDipoleTemplate24 = 24 ∧
      cOddValence24 balancedDipoleTemplate24 (chargeConj24 balancedDipoleTemplate24) = -24) ∧
    ((∀ (mask : Fin 24 → Bool) (s : Vibe.ReversibleSelfVeilingAgency.VeilRegister24),
        Vibe.ReversibleSelfVeilingAgency.totalRegisterSum
          (Vibe.ReversibleSelfVeilingAgency.veilSwap mask s) =
          Vibe.ReversibleSelfVeilingAgency.totalRegisterSum s) ∧
      (∀ (mask : Fin 24 → Bool)
        (activeUpdate : (Fin 24 → ℤ) → (Fin 24 → ℤ))
        (recordUpdate : (Fin 24 → ℤ) → ℤ → ℤ)
        (s : Vibe.ReversibleSelfVeilingAgency.VeilRegister24) (i : Fin 24),
        mask i = true →
        (Vibe.ReversibleSelfVeilingAgency.veilReunionCycle mask activeUpdate recordUpdate s).active i =
          s.active i)) ∧
    (∀ (lam mu : ℕ → ℝ) (M : ℕ) (γ : ℝ),
      1 ≤ M → 1 < γ → 0 < lam 0 → (∀ k < M, 0 < lam k) →
      (∀ k, 1 ≤ k → k < M → γ ≤ mu k / lam k) →
      γ ^ (M - 1) / lam 0 ≤ kmH lam mu M 0) := by
  have hVeil := Vibe.ReversibleSelfVeilingAgency.thm_rsva_d4_swap_involution_and_lossless_reunion
  have hAuto := thm_hqb_autonomous_persistence_and_ballistic_negative_control
  refine ⟨⟨antipodal24_spec.1, antipodal24_spec.2.1, cOddValence24_antisymm, cOddValence24_vacuum⟩,
    ⟨balancedDipole_zero_charge, antipodal24_spec.2.2.1, antipodal24_spec.2.2.2.1,
      antipodal24_spec.2.2.2.2⟩,
    ⟨fun mask s => (hVeil.2.2.1 mask s).1,
      fun mask au ru s i hi => (hVeil.2.2.2 mask au ru s).1 i hi⟩,
    ?_⟩
  intro lam mu M γ hM hγ hlam0 hlam hratio
  exact (hAuto.2.2.1 lam mu M γ hM hγ hlam0 hlam hratio).2

/-! ## Section 6: Two-Model `QualiaIndependence` and Substrate-vs-Simulation Scope Boundary -/

/-- Exact reversible cyclic step `x ↦ x + 1 (mod 4)` on a 4-state observable space. -/
def cycleStep4 : Equiv.Perm (Fin 4) where
  toFun x := x + 1
  invFun x := x - 1
  left_inv := by intro x; fin_cases x <;> decide
  right_inv := by intro x; fin_cases x <;> decide

/-- Interpretation pairing identical reversible state dynamics, swap-test observables, and
    Cheeger boundary readout with an independent `AxiomE` / `Key 8` experiential predicate. -/
structure PresentStateModel where
  step : Equiv.Perm (Fin 4)
  observable : Fin 4 → Fin 4
  boundaryPhi : ℚ
  qualiaPredicate : Fin 4 → Fin 2

/-- Experiential interpretation (`AxiomE = 1`) on the fixed reversible 4-state dynamics. -/
def modelExperiential : PresentStateModel where
  step := cycleStep4
  observable := id
  boundaryPhi := cheegerPhiQ grainW6 grainClusterFine
  qualiaPredicate := fun _ => 1

/-- Non-experiential zombie interpretation (`AxiomE = 0`) on the exact same dynamics and boundary. -/
def modelNonExperiential : PresentStateModel where
  step := cycleStep4
  observable := id
  boundaryPhi := cheegerPhiQ grainW6 grainClusterFine
  qualiaPredicate := fun _ => 0

/-- Split (weakly coupled / disconnected) 6-dock physical substrate running the same abstract 4-state
    program `cycleStep4`, contrasting with the tightly unified `grainW6` substrate (`Item 7`). -/
def splitSubstrateW6 (i j : Fin 6) : ℚ :=
  if (i.val < 3 ∧ j.val < 3 ∧ i ≠ j) ∨ (3 ≤ i.val ∧ 3 ≤ j.val ∧ i ≠ j) then 1 else 0

private lemma splitSubstrate_zero_cut :
    cheegerPhiQ splitSubstrateW6 {0, 1, 2} = 0 ∧
    cheegerPhiQ grainW6 grainClusterFine = 3 / 43 ∧
    cheegerPhiQ splitSubstrateW6 {0, 1, 2} ≠ cheegerPhiQ grainW6 grainClusterFine := by
  have hgrain := thm_hqb_submodular_laminar_boundary_uniqueness_and_rg_stability.2.2.2.2.2.2.2.1
  have hcut : cutCapQ splitSubstrateW6 {0, 1, 2} = 0 := by
    unfold cutCapQ splitSubstrateW6
    refine Finset.sum_eq_zero fun u hu => Finset.sum_eq_zero fun v hv => ?_
    have hu3 : u.val < 3 := by
      fin_cases u <;> simp at hu <;> decide
    have hv3 : 3 ≤ v.val := by
      fin_cases v <;> simp at hv <;> decide
    split_ifs with h
    · omega
    · rfl
  have hsplit : cheegerPhiQ splitSubstrateW6 {0, 1, 2} = 0 := by
    unfold cheegerPhiQ
    rw [hcut, zero_div]
  refine ⟨hsplit, hgrain, ?_⟩
  rw [hsplit, hgrain]
  norm_num

/-- **Headline Theorem 6 (`thm_ops_two_model_qualia_and_present_state_scope_boundary`).**
    Establishes two clean epistemic scope boundaries:
    1. Constructive two-model `QualiaIndependence` (`AxiomE` and `Key 8` remain independent
       starting postulates): `modelExperiential` and `modelNonExperiential` agree on every beat of
       the reversible global step, every observable readout, and the exact volume-normalized
       Cheeger boundary (`3/43`), yet disagree on `qualiaPredicate s` at every state `s : Fin 4`.
    2. Constructive substrate-vs-simulation boundary (`present-state` Item 7): running the identical
       abstract reversible program `cycleStep4` on two physical substrates (`grainW6` with unified
       boundary `φ = 3/43` vs `splitSubstrateW6` with zero-cut split boundary `φ = 0`) yields
       strictly distinct physical snapshot boundaries (`0 ≠ 3/43`). Unified boundary structure
       belongs to the physical substrate's present state, never to the simulated program alone. -/
theorem thm_ops_two_model_qualia_and_present_state_scope_boundary :
    ((∀ (t : ℕ) (s : Fin 4),
        modelExperiential.observable ((modelExperiential.step^[t]) s) =
          modelNonExperiential.observable ((modelNonExperiential.step^[t]) s)) ∧
      modelExperiential.boundaryPhi = modelNonExperiential.boundaryPhi ∧
      (∀ s : Fin 4, modelExperiential.qualiaPredicate s ≠ modelNonExperiential.qualiaPredicate s)) ∧
    (Function.Bijective cycleStep4 ∧
      cheegerPhiQ splitSubstrateW6 {0, 1, 2} = 0 ∧
      cheegerPhiQ grainW6 grainClusterFine = 3 / 43 ∧
      cheegerPhiQ splitSubstrateW6 {0, 1, 2} ≠ cheegerPhiQ grainW6 grainClusterFine) := by
  refine ⟨⟨fun _ _ => rfl, rfl, ?_⟩, ⟨cycleStep4.bijective, splitSubstrate_zero_cut⟩⟩
  intro _
  simp [modelExperiential, modelNonExperiential]

end OnePresentSwapAndAutonomousBoundary
end Vibe
