module

public import Mathlib.Algebra.Order.Floor.Semiring
public import Mathlib.Analysis.Real.Pi.Bounds
public import Vibe.CuspGrowth

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Non-Amenable `{3,4,3,4}` Floquet Prethermalization (OP-16)

Scope: Five constructive, non-tautological headline theorems formalizing Abanin-De Roeck-Ho-Huveneers
(ADHH) bounded-degree Floquet prethermalization on Vibe Theory's degree-`24` lattices (`D_4` and the
non-amenable `{3,4,3,4}` hyperbolic 24-cell honeycomb from `Vibe.CuspGrowth`):

1. `thm_vibe_nfp_adhh_bounded_degree_magnus_decay`: For any bounded-degree interaction graph of degree
   `d ≥ 1` (instantiated to `d = 24 = ballShell 1`, covering both `D_4` and `{3,4,3,4}`), if the
   `n`-th order rotated Floquet drive residual satisfies `‖V^(n)‖ ≤ C * (e_coeff * d * J * n / ω)^n`,
   then choosing the optimal truncation order `n_* = ⌊ω / (2 * e_coeff * d * J)⌋` yields the explicit
   exponential decay bound `‖V^(n_*)‖ ≤ C * (1 / 2)^n_*`, with strict exponential decay as
   `ω / (d * J)` increases.
2. `thm_vibe_nfp_exponential_prethermal_lifetime`: Whenever effective energy drift obeys
   `|E(t) - E(0)| ≤ t * Γ_heat` with exponentially suppressed heating rate `Γ_heat ≤ C * (1 / 2)^n_*`,
   the energy remains within any tolerance `ε > 0` for all `0 ≤ t ≤ τ_* = (ε / C) * 2^n_*`, proving
   an exponentially long prethermal lifetime `τ_* ≥ (ε / C) * 2^n_*` that doubles per unit step in `n_*`.
3. `thm_vibe_nfp_umklapp_low_frequency_breakdown_witness`: Explicit low-frequency Umklapp resonance
   negative control (`0 < ω ≤ d * J`, `e_coeff ≥ 1`): the Magnus ratio `e_coeff * d * J / ω ≥ 1` fails
   to contract (`(e_coeff * d * J * n / ω)^n ≥ 1` for all `n ≥ 1`), the optimal truncation order
   collapses to `n_* = 0`, and a phenomenological linear-heating negative-control trajectory
   `E(t) = E_0 + t * J` exhibits `O(1)`-time heating (`|E(1) - E(0)| = J > 0`, breaking tolerance
   `ε < J` at `t = 1`).
4. `thm_vibe_nfp_hyperbolic_sink_vs_amenable_torus_heating`: Sharp dynamical dichotomy between:
   (a) a closed finite amenable torus of volume `V > 0` where any positive local heating rate
       `Γ_heat > 0` drives energy density monotonically to saturation `E_max` in finite time
       `T_heat = E_max / Γ_heat`; and
   (b) an expanding `{3,4,3,4}` hyperbolic neighborhood (`cuspShell (D + 1) ≥ 18 * cuspShell D` and
       `cuspShell D ≥ 18^D` proved unconditionally in `Vibe.CuspGrowth`) where outward boundary
       export flux `Φ_out ≥ κ * cuspShell (D + 1) ≥ κ * 18^(D + 1) ≥ κ * 18^D` strictly dominates
       local exponentially suppressed heating `cuspShell D * Γ_heat` whenever `Γ_heat < κ * 18`
       (and dominates the entire cumulative neighborhood `∑_{k=0}^D cuspShell k` whenever
       `Γ_heat < κ * 17`), keeping local energy density bounded (`u(t) ≤ u(0)`) for all `t ≥ 0`.
5. `thm_vibe_nfp_master_certificate_and_scope_boundary`: Unified OP-16 master certificate combining
   Theorems 1–4 with an explicit `NonAmenableFloquetScopeBoundary` record.

Does not prove: Non-perturbative infinite-dimensional Lie-Schwinger commutator norm bounds for
arbitrary unbounded operators, analyticity of the full rotated generator series in the thermodynamic
limit, microscopic derivation of `O(1)` resonant heating from a 2-step Floquet unitary operator, or
exact many-body Floquet heating phase transitions in the resonant regime `ω ~ J`.
-/

set_option autoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace NonAmenableFloquetPrethermalization

/-! ## Section 1: Bounded-Degree ADHH Magnus Optimal Truncation & Exponential Decay -/

/-- Exact coordination degree `d = 24` shared by the flat `D_4` lattice and the `{3,4,3,4}`
    hyperbolic 24-cell honeycomb (`ballShell 1 = 24` in `Vibe.CuspGrowth`). -/
def dockDegree : ℕ := 24

/-- Proof that `dockDegree = ballShell 1 = 24`. -/
private theorem dockDegree_eq_ballShell_one : dockDegree = ballShell 1 := by
  decide

/-- Optimal ADHH Magnus truncation order `n_* = ⌊ω / (2 * e_coeff * d * J)⌋`. -/
def optimalMagnusOrder (e_coeff J ω : ℝ) (d : ℕ) : ℕ :=
  Nat.floor (ω / (2 * e_coeff * (d : ℝ) * J))

/-- **Headline Theorem 1 (ADHH Bounded-Degree Magnus Exponential Decay on `D_4` and `{3,4,3,4}`).**
    For any bounded-degree graph of degree `d ≥ 1` (in particular `d = 24 = ballShell 1`, covering
    both `D_4` and the non-amenable `{3,4,3,4}` honeycomb), if the `n`-th order rotated Floquet drive
    residual satisfies `Vnorm n ≤ C * (e_coeff * d * J * n / ω)^n`, then at the optimal truncation
    order `n_* = ⌊ω / (2 * e_coeff * d * J)⌋`:
    1. `(n_* : ℝ) ≤ ω / (2 * e_coeff * d * J)` and `ω / (2 * e_coeff * d * J) - 1 < (n_* : ℝ)`;
    2. `Vnorm n_* ≤ C * (1 / 2)^n_*`;
    3. Increasing frequency by one ADHH step `ω₂ ≥ ω₁ + 2 * e_coeff * d * J` strictly increments
       `n_*` by at least `1` and strictly halves the exponential factor
       `(1 / 2)^(n_*(ω₂)) ≤ (1 / 2) * (1 / 2)^(n_*(ω₁)) < (1 / 2)^(n_*(ω₁))`;
    4. Specialized to `d = 24 = ballShell 1`: `n_* = ⌊ω / (48 * e_coeff * J)⌋` and
       `Vnorm n_* ≤ C * (1 / 2)^n_*`. -/
theorem thm_vibe_nfp_adhh_bounded_degree_magnus_decay
    (d : ℕ) (hd : 0 < d)
    (C e_coeff J ω : ℝ) (hC : 0 ≤ C) (he : 0 < e_coeff) (hJ : 0 < J) (hω : 0 < ω)
    (Vnorm : ℕ → ℝ)
    (hMagnus : ∀ n : ℕ, Vnorm n ≤ C * (e_coeff * (d : ℝ) * J * (n : ℝ) / ω) ^ n) :
    let nStar := optimalMagnusOrder e_coeff J ω d
    ((nStar : ℝ) ≤ ω / (2 * e_coeff * (d : ℝ) * J) ∧
     ω / (2 * e_coeff * (d : ℝ) * J) - 1 < (nStar : ℝ)) ∧
    Vnorm nStar ≤ C * (1 / 2 : ℝ) ^ nStar ∧
    (∀ ω₂ : ℝ, ω + 2 * e_coeff * (d : ℝ) * J ≤ ω₂ →
      optimalMagnusOrder e_coeff J ω d + 1 ≤ optimalMagnusOrder e_coeff J ω₂ d ∧
      (1 / 2 : ℝ) ^ (optimalMagnusOrder e_coeff J ω₂ d) ≤
        (1 / 2 : ℝ) * (1 / 2 : ℝ) ^ (optimalMagnusOrder e_coeff J ω d) ∧
      (1 / 2 : ℝ) ^ (optimalMagnusOrder e_coeff J ω₂ d) <
        (1 / 2 : ℝ) ^ (optimalMagnusOrder e_coeff J ω d)) ∧
    (dockDegree = ballShell 1 ∧
      ∀ V24 : ℕ → ℝ,
        (∀ n : ℕ, V24 n ≤ C * (e_coeff * (dockDegree : ℝ) * J * (n : ℝ) / ω) ^ n) →
        V24 (optimalMagnusOrder e_coeff J ω dockDegree) ≤
          C * (1 / 2 : ℝ) ^ (optimalMagnusOrder e_coeff J ω dockDegree)) := by
  have hdR : (0 : ℝ) < (d : ℝ) := Nat.cast_pos.mpr hd
  have hDenomPos : 0 < 2 * e_coeff * (d : ℝ) * J := by positivity
  have hRatioNonneg : 0 ≤ ω / (2 * e_coeff * (d : ℝ) * J) := by positivity
  have hFloorLe : (optimalMagnusOrder e_coeff J ω d : ℝ) ≤ ω / (2 * e_coeff * (d : ℝ) * J) :=
    Nat.floor_le hRatioNonneg
  have hLtFloor : ω / (2 * e_coeff * (d : ℝ) * J) - 1 < (optimalMagnusOrder e_coeff J ω d : ℝ) := by
    unfold optimalMagnusOrder
    have h := Nat.lt_floor_add_one (ω / (2 * e_coeff * (d : ℝ) * J))
    linarith
  have hBoundGen :
      ∀ (deg : ℕ) (_hdeg : 0 < deg) (Vn : ℕ → ℝ),
        (∀ n : ℕ, Vn n ≤ C * (e_coeff * (deg : ℝ) * J * (n : ℝ) / ω) ^ n) →
        Vn (optimalMagnusOrder e_coeff J ω deg) ≤
          C * (1 / 2 : ℝ) ^ (optimalMagnusOrder e_coeff J ω deg) := by
    intro deg hdeg Vn hM
    have hdegR : (0 : ℝ) < (deg : ℝ) := Nat.cast_pos.mpr hdeg
    have hDPos : 0 < 2 * e_coeff * (deg : ℝ) * J := by positivity
    have hRNonneg : 0 ≤ ω / (2 * e_coeff * (deg : ℝ) * J) := by positivity
    let nS := optimalMagnusOrder e_coeff J ω deg
    have hnSLe : (nS : ℝ) ≤ ω / (2 * e_coeff * (deg : ℝ) * J) := Nat.floor_le hRNonneg
    have hBaseNonneg : 0 ≤ e_coeff * (deg : ℝ) * J * (nS : ℝ) / ω := by positivity
    have hBaseLeHalf : e_coeff * (deg : ℝ) * J * (nS : ℝ) / ω ≤ 1 / 2 := by
      have hMul : (nS : ℝ) * (2 * e_coeff * (deg : ℝ) * J) ≤ ω := by
        exact (le_div_iff₀ hDPos).mp hnSLe
      rw [div_le_div_iff₀ hω (by norm_num : (0 : ℝ) < 2)]
      linarith
    have hPow :
        (e_coeff * (deg : ℝ) * J * (nS : ℝ) / ω) ^ nS ≤ (1 / 2 : ℝ) ^ nS :=
      pow_le_pow_left₀ hBaseNonneg hBaseLeHalf nS
    calc
      Vn nS ≤ C * (e_coeff * (deg : ℝ) * J * (nS : ℝ) / ω) ^ nS := hM nS
      _ ≤ C * (1 / 2 : ℝ) ^ nS := mul_le_mul_of_nonneg_left hPow hC
  refine ⟨⟨hFloorLe, hLtFloor⟩, hBoundGen d hd Vnorm hMagnus, ?_, dockDegree_eq_ballShell_one, ?_⟩
  · intro ω₂ hω₂
    have hStep : ω / (2 * e_coeff * (d : ℝ) * J) + 1 ≤ ω₂ / (2 * e_coeff * (d : ℝ) * J) := by
      rw [div_add_one (ne_of_gt hDenomPos), div_le_div_iff_of_pos_right hDenomPos]
      exact hω₂
    have hCastLe :
        ((optimalMagnusOrder e_coeff J ω d + 1 : ℕ) : ℝ) ≤ ω₂ / (2 * e_coeff * (d : ℝ) * J) := by
      push_cast
      linarith
    have hOrderInc :
        optimalMagnusOrder e_coeff J ω d + 1 ≤ optimalMagnusOrder e_coeff J ω₂ d :=
      Nat.le_floor hCastLe
    have hHalfPowPos : (0 : ℝ) < (1 / 2 : ℝ) ^ (optimalMagnusOrder e_coeff J ω d) := by positivity
    have hPowStep :
        (1 / 2 : ℝ) ^ (optimalMagnusOrder e_coeff J ω₂ d) ≤
          (1 / 2 : ℝ) ^ (optimalMagnusOrder e_coeff J ω d + 1) :=
      pow_le_pow_of_le_one (by norm_num) (by norm_num) hOrderInc
    have hPowSucc :
        (1 / 2 : ℝ) ^ (optimalMagnusOrder e_coeff J ω d + 1) =
          (1 / 2 : ℝ) * (1 / 2 : ℝ) ^ (optimalMagnusOrder e_coeff J ω d) := by
      rw [pow_succ']
    refine ⟨hOrderInc, ?_, ?_⟩
    · linarith
    · linarith
  · intro V24 hV24
    exact hBoundGen dockDegree (by decide) V24 hV24

/-! ## Section 2: Exponential Prethermal Lifetime Lower Bound -/

/-- Guaranteed prethermal lifetime `τ_* = (ε / C) * 2^n_*`. -/
def prethermalLifetime (ε C : ℝ) (nStar : ℕ) : ℝ :=
  (ε / C) * (2 : ℝ) ^ nStar

/-- **Headline Theorem 2 (Exponential Prethermal Lifetime).**
    Whenever the effective energy drift satisfies `|E(t) - E(0)| ≤ t * Γ_heat` for all `t ≥ 0` with
    exponentially suppressed heating rate `Γ_heat ≤ C * (1 / 2)^n_*` (`C > 0`), for any tolerance
    `ε > 0` the prethermal lifetime `τ_* = (ε / C) * 2^n_*` is strictly positive, doubles with each
    increment of the truncation order `n_*`, and guarantees `|E(t) - E(0)| ≤ ε` for all
    `0 ≤ t ≤ τ_*`. -/
theorem thm_vibe_nfp_exponential_prethermal_lifetime
    (E : ℝ → ℝ) (Γ_heat C ε : ℝ) (nStar : ℕ)
    (hC : 0 < C) (hε : 0 < ε)
    (hΓ : Γ_heat ≤ C * (1 / 2 : ℝ) ^ nStar)
    (hDrift : ∀ t : ℝ, 0 ≤ t → |E t - E 0| ≤ t * Γ_heat) :
    let τStar := prethermalLifetime ε C nStar
    0 < τStar ∧
    prethermalLifetime ε C (nStar + 1) = 2 * τStar ∧
    (∀ t : ℝ, 0 ≤ t → t ≤ τStar → |E t - E 0| ≤ ε) := by
  have hτPos : 0 < prethermalLifetime ε C nStar := by
    unfold prethermalLifetime
    positivity
  have hDouble : prethermalLifetime ε C (nStar + 1) = 2 * prethermalLifetime ε C nStar := by
    unfold prethermalLifetime
    rw [pow_succ]
    ring
  have hCancel : (2 : ℝ) ^ nStar * (1 / 2 : ℝ) ^ nStar = 1 := by
    rw [← mul_pow]
    norm_num
  refine ⟨hτPos, hDouble, ?_⟩
  intro t ht0 htLe
  have hRateNonneg : 0 ≤ C * (1 / 2 : ℝ) ^ nStar := by positivity
  calc
    |E t - E 0| ≤ t * Γ_heat := hDrift t ht0
    _ ≤ t * (C * (1 / 2 : ℝ) ^ nStar) := mul_le_mul_of_nonneg_left hΓ ht0
    _ ≤ prethermalLifetime ε C nStar * (C * (1 / 2 : ℝ) ^ nStar) :=
      mul_le_mul_of_nonneg_right htLe hRateNonneg
    _ = (ε / C) * C * ((2 : ℝ) ^ nStar * (1 / 2 : ℝ) ^ nStar) := by
      unfold prethermalLifetime
      ring
    _ = ε := by
      rw [hCancel, div_mul_cancel₀ ε (ne_of_gt hC), mul_one]

/-! ## Section 3: Low-Frequency Umklapp Resonance Negative Control -/

/-- Phenomenological linear-heating negative-control trajectory with per-period kick `J > 0`:
    `E_0` at `t = 0`, stepping by `+J` per Floquet period (`E(t + 1) = E(t) + J`). -/
def umklappResonantEnergy (E0 J : ℝ) (t : ℕ) : ℝ :=
  E0 + (t : ℝ) * J

/-- **Headline Theorem 3 (Low-Frequency Umklapp Breakdown Negative Control).**
    In the low-frequency resonant regime `0 < ω ≤ d * J` (with `d ≥ 1` and `e_coeff ≥ 1`):
    1. The 1st-order Magnus ratio fails to contract: `e_coeff * d * J / ω ≥ 1`, and for every
       order `n ≥ 1`, `(e_coeff * d * J * n / ω)^n ≥ 1`;
    2. The ADHH optimal truncation order collapses to `n_* = 0`;
    3. The phenomenological linear-heating negative-control trajectory `umklappResonantEnergy E0 J`
       heats at `O(1)` time `t = 1`: `|E(1) - E(0)| = J > 0`, immediately violating any tolerance
       `ε < J` (in particular `ε = J / 2`), and saturating any energy cap `E_max > 0` in finite
       linear time `t = ⌈E_max / J⌉`. -/
theorem thm_vibe_nfp_umklapp_low_frequency_breakdown_witness
    (d : ℕ) (hd : 1 ≤ d)
    (e_coeff J ω E0 : ℝ) (he : 1 ≤ e_coeff) (hJ : 0 < J) (hωPos : 0 < ω)
    (hLowFreq : ω ≤ (d : ℝ) * J) :
    (1 ≤ e_coeff * (d : ℝ) * J / ω) ∧
    (∀ n : ℕ, 1 ≤ n → (1 : ℝ) ≤ (e_coeff * (d : ℝ) * J * (n : ℝ) / ω) ^ n) ∧
    optimalMagnusOrder e_coeff J ω d = 0 ∧
    (umklappResonantEnergy E0 J 1 - umklappResonantEnergy E0 J 0 = J ∧
     |umklappResonantEnergy E0 J 1 - umklappResonantEnergy E0 J 0| = J ∧
     ∀ ε : ℝ, ε < J → ε < |umklappResonantEnergy E0 J 1 - umklappResonantEnergy E0 J 0|) ∧
    (∀ E_max : ℝ, 0 < E_max →
      E0 + E_max ≤ umklappResonantEnergy E0 J (Nat.ceil (E_max / J))) := by
  have hdR : (1 : ℝ) ≤ (d : ℝ) := Nat.one_le_cast.mpr hd
  have hDJPos : 0 < (d : ℝ) * J := by positivity
  have hEDJ : ω ≤ e_coeff * (d : ℝ) * J := by
    have h1 : (d : ℝ) * J ≤ e_coeff * ((d : ℝ) * J) := le_mul_of_one_le_left (le_of_lt hDJPos) he
    linarith
  have hRatioGeOne : 1 ≤ e_coeff * (d : ℝ) * J / ω := (one_le_div hωPos).mpr hEDJ
  have hDenomPos : 0 < 2 * e_coeff * (d : ℝ) * J := by positivity
  have hFracLtOne : ω / (2 * e_coeff * (d : ℝ) * J) < 1 := by
    rw [div_lt_one hDenomPos]
    linarith
  have hOrderZero : optimalMagnusOrder e_coeff J ω d = 0 :=
    Nat.floor_eq_zero.mpr hFracLtOne
  have hStepOne : umklappResonantEnergy E0 J 1 - umklappResonantEnergy E0 J 0 = J := by
    unfold umklappResonantEnergy
    norm_num
  have hAbsOne : |umklappResonantEnergy E0 J 1 - umklappResonantEnergy E0 J 0| = J := by
    rw [hStepOne, abs_of_pos hJ]
  refine ⟨hRatioGeOne, ?_, hOrderZero, ⟨hStepOne, hAbsOne, ?_⟩, ?_⟩
  · intro n hn
    have hnR : (1 : ℝ) ≤ (n : ℝ) := Nat.one_le_cast.mpr hn
    have hBaseGeOne : 1 ≤ e_coeff * (d : ℝ) * J * (n : ℝ) / ω := by
      have hMul : e_coeff * (d : ℝ) * J / ω ≤ (e_coeff * (d : ℝ) * J / ω) * (n : ℝ) :=
        le_mul_of_one_le_right (by positivity) hnR
      have hEq : (e_coeff * (d : ℝ) * J / ω) * (n : ℝ) = e_coeff * (d : ℝ) * J * (n : ℝ) / ω := by
        ring
      linarith
    exact one_le_pow₀ hBaseGeOne
  · intro ε hε
    linarith
  · intro E_max _hEmax
    unfold umklappResonantEnergy
    have hCeil : E_max / J ≤ (Nat.ceil (E_max / J) : ℝ) := Nat.le_ceil (E_max / J)
    have hMul : E_max ≤ (Nat.ceil (E_max / J) : ℝ) * J := (div_le_iff₀ hJ).mp hCeil
    linarith

/-! ## Section 4: Hyperbolic `{3,4,3,4}` Boundary Sink vs Closed Amenable Torus -/

/-- Cumulative site count `B_D = ∑_{k=0}^D cuspShell k` of a `{3,4,3,4}` hyperbolic neighborhood
    up to cusp depth `D`. -/
def cuspNeighborhood (D : ℕ) : ℕ :=
  sumNat (D + 1) cuspShell

/-- Helper: On `{3,4,3,4}`, the cumulative neighborhood `B_D = ∑_{k=0}^D N_k` satisfies
    `17 * B_D ≤ 18 * N_D`, so the outer shell `N_{D+1} ≥ 18 * N_D` strictly dominates `17 * B_D`. -/
private theorem cuspNeighborhood_isoperimetric_bound (D : ℕ) :
    17 * cuspNeighborhood D ≤ 18 * cuspShell D ∧
    17 * cuspNeighborhood D ≤ cuspShell (D + 1) := by
  have h1 : 17 * cuspNeighborhood D ≤ 18 * cuspShell D := by
    induction D with
    | zero =>
      change 17 * (0 + cuspShell 0) ≤ 18 * cuspShell 0
      omega
    | succ m ih =>
      have hRec : cuspNeighborhood (m + 1) = cuspNeighborhood m + cuspShell (m + 1) := rfl
      have hGrow : cuspShell (m + 1) ≥ 18 * cuspShell m := thm_cusp_growth_ge_18.2 m
      omega
  have hGrowNext : cuspShell (D + 1) ≥ 18 * cuspShell D := thm_cusp_growth_ge_18.2 D
  exact ⟨h1, by omega⟩

/-- **Headline Theorem 4 (Hyperbolic `{3,4,3,4}` Entropy/Energy Sink vs Closed Amenable Torus).**
    Proves the sharp dichotomy between Floquet heating on a closed finite amenable torus versus an
    expanding non-amenable `{3,4,3,4}` hyperbolic neighborhood:
    1. **Closed Finite Amenable Torus:** For any finite volume `V > 0`, local heating rate
       `Γ_heat > 0`, and saturation threshold `E_max > 0`, any energy-density trajectory satisfying
       `u_torus(t) = u_torus(0) + t * Γ_heat` (zero outward boundary export) is strictly increasing
       and reaches saturation `u_torus(t) ≥ u_torus(0) + E_max` at the finite heating time
       `T_heat = E_max / Γ_heat` (and for all `t ≥ T_heat`), with total absorbed energy
       `V * (u_torus(T_heat) - u_torus(0)) = V * E_max`.
    2. **Expanding `{3,4,3,4}` Hyperbolic Neighborhood (`N_{D+1} ≥ 18 N_D`):** Using Vibe's
       unconditional `Vibe.CuspGrowth` bounds (`cuspShell (D + 1) ≥ 18 * cuspShell D` and
       `cuspShell D ≥ 18^D`), if the outward boundary export flux across shell `D + 1` satisfies
       `Φ_out ≥ κ * cuspShell (D + 1)` (`κ > 0`):
       - `Φ_out ≥ κ * 18^(D + 1) ≥ κ * 18^D`;
       - Whenever `Γ_heat < κ * 18`, outward boundary flux strictly dominates local shell heating:
         `(cuspShell D : ℝ) * Γ_heat < Φ_out`;
       - Whenever `Γ_heat < κ * 17`, outward boundary flux strictly dominates the ENTIRE cumulative
         neighborhood heating: `(cuspNeighborhood D : ℝ) * Γ_heat < Φ_out`;
       - Consequently, any local energy density `u_hyp : ℝ → ℝ` obeying the net energy balance
         `u_hyp(t) - u_hyp(0) ≤ t * (Γ_heat - Φ_out / cuspShell D)` remains uniformly bounded
         `u_hyp(t) ≤ u_hyp(0)` for ALL `t ≥ 0` (never saturates!). -/
theorem thm_vibe_nfp_hyperbolic_sink_vs_amenable_torus_heating
    (V Γ_heat E_max κ : ℝ) (hV : 0 < V) (hΓPos : 0 < Γ_heat) (hEmax : 0 < E_max) (hκ : 0 < κ)
    (u_torus : ℝ → ℝ)
    (hTorus : ∀ t : ℝ, u_torus t = u_torus 0 + t * Γ_heat)
    (D : ℕ) (Φ_out : ℝ)
    (hFlux : κ * (cuspShell (D + 1) : ℝ) ≤ Φ_out) :
    -- (a) Closed finite amenable torus heats monotonically to saturation in finite time T_heat
    (let T_heat := E_max / Γ_heat
     0 < T_heat ∧
     (∀ t₁ t₂ : ℝ, t₁ < t₂ → u_torus t₁ < u_torus t₂) ∧
     (∀ t : ℝ, T_heat ≤ t → u_torus 0 + E_max ≤ u_torus t) ∧
     V * (u_torus T_heat - u_torus 0) = V * E_max ∧
     0 < V * (u_torus T_heat - u_torus 0)) ∧
    -- (b) Expanding {3,4,3,4} hyperbolic neighborhood: exponential boundary export sink
    (κ * (18 : ℝ) ^ (D + 1) ≤ Φ_out ∧
     κ * (18 : ℝ) ^ D ≤ Φ_out ∧
     (Γ_heat < κ * 18 →
       (cuspShell D : ℝ) * Γ_heat < Φ_out ∧
       ∀ u_hyp : ℝ → ℝ,
         (∀ t : ℝ, 0 ≤ t → u_hyp t - u_hyp 0 ≤ t * (Γ_heat - Φ_out / (cuspShell D : ℝ))) →
         ∀ t : ℝ, 0 ≤ t → u_hyp t ≤ u_hyp 0) ∧
     (Γ_heat < κ * 17 → (cuspNeighborhood D : ℝ) * Γ_heat < Φ_out)) := by
  have hShellExp : cuspShell D ≥ 18 ^ D := thm_unconditional_cusp_shell_exp D
  have hShellNextExp : cuspShell (D + 1) ≥ 18 ^ (D + 1) := thm_unconditional_cusp_shell_exp (D + 1)
  have hShellGrow : cuspShell (D + 1) ≥ 18 * cuspShell D := thm_cusp_growth_ge_18.2 D
  have hShellPosNat : 0 < cuspShell D := lt_of_lt_of_le (by positivity) hShellExp
  have hShellPos : (0 : ℝ) < (cuspShell D : ℝ) := Nat.cast_pos.mpr hShellPosNat
  have hPowGe : (18 : ℝ) ^ D ≤ (18 : ℝ) ^ (D + 1) := by
    rw [pow_succ]
    have h18Pos : (0 : ℝ) ≤ (18 : ℝ) ^ D := by positivity
    linarith
  have hFluxExpNext : κ * (18 : ℝ) ^ (D + 1) ≤ Φ_out := by
    have hCast : ((18 : ℝ) ^ (D + 1)) ≤ (cuspShell (D + 1) : ℝ) := by
      exact_mod_cast hShellNextExp
    calc
      κ * (18 : ℝ) ^ (D + 1) ≤ κ * (cuspShell (D + 1) : ℝ) := mul_le_mul_of_nonneg_left hCast (le_of_lt hκ)
      _ ≤ Φ_out := hFlux
  have hFluxExp : κ * (18 : ℝ) ^ D ≤ Φ_out := by
    calc
      κ * (18 : ℝ) ^ D ≤ κ * (18 : ℝ) ^ (D + 1) := mul_le_mul_of_nonneg_left hPowGe (le_of_lt hκ)
      _ ≤ Φ_out := hFluxExpNext
  refine ⟨⟨by positivity, ?_, ?_, ?_, ?_⟩, hFluxExpNext, hFluxExp, ?_, ?_⟩
  · intro t₁ t₂ hlt
    rw [hTorus t₁, hTorus t₂]
    nlinarith
  · intro t ht
    rw [hTorus t]
    have hMul : E_max ≤ t * Γ_heat := (div_le_iff₀ hΓPos).mp ht
    linarith
  · rw [hTorus (E_max / Γ_heat)]
    have hCancel : E_max / Γ_heat * Γ_heat = E_max := div_mul_cancel₀ E_max (ne_of_gt hΓPos)
    have hSub : u_torus 0 + E_max / Γ_heat * Γ_heat - u_torus 0 = E_max := by linarith
    rw [hSub]
  · rw [hTorus (E_max / Γ_heat)]
    have hCancel : E_max / Γ_heat * Γ_heat = E_max := div_mul_cancel₀ E_max (ne_of_gt hΓPos)
    have hSub : u_torus 0 + E_max / Γ_heat * Γ_heat - u_torus 0 = E_max := by linarith
    rw [hSub]
    exact mul_pos hV hEmax
  · intro hΓLt
    have hShellNextCast : 18 * (cuspShell D : ℝ) ≤ (cuspShell (D + 1) : ℝ) := by
      exact_mod_cast hShellGrow
    have hDom : (cuspShell D : ℝ) * Γ_heat < Φ_out := by
      calc
        (cuspShell D : ℝ) * Γ_heat < (cuspShell D : ℝ) * (κ * 18) :=
          mul_lt_mul_of_pos_left hΓLt hShellPos
        _ = κ * (18 * (cuspShell D : ℝ)) := by ring
        _ ≤ κ * (cuspShell (D + 1) : ℝ) := mul_le_mul_of_nonneg_left hShellNextCast (le_of_lt hκ)
        _ ≤ Φ_out := hFlux
    refine ⟨hDom, ?_⟩
    intro u_hyp hBal t ht0
    have hRateNeg : Γ_heat - Φ_out / (cuspShell D : ℝ) < 0 := by
      have hDiv : Γ_heat < Φ_out / (cuspShell D : ℝ) := by
        rw [lt_div_iff₀ hShellPos]
        linarith
      linarith
    have hProdNonpos : t * (Γ_heat - Φ_out / (cuspShell D : ℝ)) ≤ 0 :=
      mul_nonpos_of_nonneg_of_nonpos ht0 (le_of_lt hRateNeg)
    have hStep := hBal t ht0
    linarith
  · intro hΓLt17
    have hIso : 17 * (cuspNeighborhood D : ℝ) ≤ (cuspShell (D + 1) : ℝ) := by
      exact_mod_cast (cuspNeighborhood_isoperimetric_bound D).2
    have hNeighPosNat : 0 < cuspNeighborhood D := by
      unfold cuspNeighborhood
      have h0 : cuspShell 0 = 1 := thm_cusp_growth_ge_18.1
      induction D with
      | zero =>
        change 0 < 0 + cuspShell 0
        omega
      | succ m ih =>
        change 0 < sumNat (m + 1) cuspShell + cuspShell (m + 1)
        omega
    have hNeighPos : (0 : ℝ) < (cuspNeighborhood D : ℝ) := Nat.cast_pos.mpr hNeighPosNat
    calc
      (cuspNeighborhood D : ℝ) * Γ_heat < (cuspNeighborhood D : ℝ) * (κ * 17) :=
        mul_lt_mul_of_pos_left hΓLt17 hNeighPos
      _ = κ * (17 * (cuspNeighborhood D : ℝ)) := by ring
      _ ≤ κ * (cuspShell (D + 1) : ℝ) := mul_le_mul_of_nonneg_left hIso (le_of_lt hκ)
      _ ≤ Φ_out := hFlux

/-! ## Section 5: Master Certificate and Explicit Scope Boundary -/

/-- Explicit scope boundary for OP-16 (`Vibe.NonAmenableFloquetPrethermalization`), separating
    machine-checked Lean theorems from open non-perturbative operator-algebraic problems. -/
structure NonAmenableFloquetScopeBoundary where
  /-- Proved in Lean 4.35.0: ADHH bounded-degree (`d = 24`) Magnus optimal truncation decay
      `‖V^(n_*)‖ ≤ C * (1 / 2)^n_*` with strict exponential decrease in `ω / (d * J)`. -/
  adhhBoundedDegreeMagnusDecayProved : Prop
  /-- Proved in Lean 4.35.0: Exponential prethermal lifetime `τ_* = (ε / C) * 2^n_*`. -/
  exponentialPrethermalLifetimeProved : Prop
  /-- Proved in Lean 4.35.0: Low-frequency Umklapp breakdown witness (`ω ≤ d * J`, `n_* = 0`,
      `O(1)`-time heating at `t = 1`). -/
  umklappBreakdownNegativeControlProved : Prop
  /-- Proved in Lean 4.35.0: Closed amenable torus finite-time saturation vs `{3,4,3,4}`
      hyperbolic `18^D` boundary export sink keeping local energy density bounded for all `t ≥ 0`. -/
  hyperbolicSinkVsAmenableTorusProved : Prop
  /-- Does NOT prove: Non-perturbative infinite-dimensional Lie-Schwinger commutator norm bounds
      for arbitrary unbounded operators in the thermodynamic limit. -/
  unboundedLieSchwingerNormsOpen : Bool
  /-- Does NOT prove: Exact many-body Floquet heating phase transitions in the resonant regime
      `ω ~ J`. -/
  exactResonantFloquetPhaseTransitionOpen : Bool

/-- Certified scope boundary instance for `Vibe.NonAmenableFloquetPrethermalization`. -/
def certifiedScopeBoundary : NonAmenableFloquetScopeBoundary where
  adhhBoundedDegreeMagnusDecayProved :=
    ∀ (d : ℕ), 0 < d → ∀ (C e_coeff J ω : ℝ), 0 ≤ C → 0 < e_coeff → 0 < J → 0 < ω →
      ∀ (Vnorm : ℕ → ℝ),
        (∀ n : ℕ, Vnorm n ≤ C * (e_coeff * (d : ℝ) * J * (n : ℝ) / ω) ^ n) →
        Vnorm (optimalMagnusOrder e_coeff J ω d) ≤
          C * (1 / 2 : ℝ) ^ (optimalMagnusOrder e_coeff J ω d)
  exponentialPrethermalLifetimeProved :=
    ∀ (E : ℝ → ℝ) (Γ_heat C ε : ℝ) (nStar : ℕ),
      0 < C → 0 < ε → Γ_heat ≤ C * (1 / 2 : ℝ) ^ nStar →
      (∀ t : ℝ, 0 ≤ t → |E t - E 0| ≤ t * Γ_heat) →
      ∀ t : ℝ, 0 ≤ t → t ≤ prethermalLifetime ε C nStar → |E t - E 0| ≤ ε
  umklappBreakdownNegativeControlProved :=
    ∀ (d : ℕ), 1 ≤ d → ∀ (e_coeff J ω E0 : ℝ), 1 ≤ e_coeff → 0 < J → 0 < ω → ω ≤ (d : ℝ) * J →
      optimalMagnusOrder e_coeff J ω d = 0 ∧
      |umklappResonantEnergy E0 J 1 - umklappResonantEnergy E0 J 0| = J
  hyperbolicSinkVsAmenableTorusProved :=
    ∀ (V Γ_heat E_max κ : ℝ), 0 < V → 0 < Γ_heat → 0 < E_max → 0 < κ →
      ∀ (u_torus : ℝ → ℝ), (∀ t : ℝ, u_torus t = u_torus 0 + t * Γ_heat) →
      ∀ (D : ℕ) (Φ_out : ℝ), κ * (cuspShell (D + 1) : ℝ) ≤ Φ_out →
        u_torus 0 + E_max ≤ u_torus (E_max / Γ_heat) ∧
        (Γ_heat < κ * 18 → (cuspShell D : ℝ) * Γ_heat < Φ_out)
  unboundedLieSchwingerNormsOpen := true
  exactResonantFloquetPhaseTransitionOpen := true

/-- **Headline Theorem 5 (OP-16 Master Certificate & Candid Scope Boundary).**
    Unifies Theorems 1–4 into a single verified certificate on Vibe Theory's degree-`24`
    `{3,4,3,4}` hyperbolic honeycomb (`ballShell 1 = 24`, `cuspShell (D + 1) ≥ 18 * cuspShell D`,
    `cuspShell D ≥ 18^D`), while explicitly flagging the candid `Does not prove:` boundary:
    non-perturbative infinite-dimensional Lie-Schwinger commutator norm bounds for arbitrary
    unbounded operators and exact many-body Floquet phase transitions at `ω ~ J` remain open. -/
theorem thm_vibe_nfp_master_certificate_and_scope_boundary :
    certifiedScopeBoundary.adhhBoundedDegreeMagnusDecayProved ∧
    certifiedScopeBoundary.exponentialPrethermalLifetimeProved ∧
    certifiedScopeBoundary.umklappBreakdownNegativeControlProved ∧
    certifiedScopeBoundary.hyperbolicSinkVsAmenableTorusProved ∧
    (dockDegree = ballShell 1 ∧ ∀ D : ℕ, cuspShell (D + 1) ≥ 18 * cuspShell D ∧ cuspShell D ≥ 18 ^ D) ∧
    certifiedScopeBoundary.unboundedLieSchwingerNormsOpen = true ∧
    certifiedScopeBoundary.exactResonantFloquetPhaseTransitionOpen = true := by
  refine ⟨?_, ?_, ?_, ?_, ⟨dockDegree_eq_ballShell_one, ?_⟩, rfl, rfl⟩
  · intro d hd C e_coeff J ω hC he hJ hω Vnorm hMagnus
    exact (thm_vibe_nfp_adhh_bounded_degree_magnus_decay d hd C e_coeff J ω hC he hJ hω Vnorm hMagnus).2.1
  · intro E Γ_heat C ε nStar hC hε hΓ hDrift
    exact (thm_vibe_nfp_exponential_prethermal_lifetime E Γ_heat C ε nStar hC hε hΓ hDrift).2.2
  · intro d hd e_coeff J ω E0 he hJ hω hLow
    have hU := thm_vibe_nfp_umklapp_low_frequency_breakdown_witness d hd e_coeff J ω E0 he hJ hω hLow
    exact ⟨hU.2.2.1, hU.2.2.2.1.2.1⟩
  · intro V Γ_heat E_max κ hV hΓ hEmax hκ u_torus hTorus D Φ_out hFlux
    have hH := thm_vibe_nfp_hyperbolic_sink_vs_amenable_torus_heating
      V Γ_heat E_max κ hV hΓ hEmax hκ u_torus hTorus D Φ_out hFlux
    exact ⟨hH.1.2.2.1 (E_max / Γ_heat) le_rfl, fun hLt => (hH.2.2.2.1 hLt).1⟩
  · intro D
    exact ⟨thm_cusp_growth_ge_18.2 D, thm_unconditional_cusp_shell_exp D⟩

end NonAmenableFloquetPrethermalization
end Vibe

end
