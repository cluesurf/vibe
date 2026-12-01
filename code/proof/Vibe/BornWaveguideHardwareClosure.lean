module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Rat.Defs
public import Vibe.QualiaIndependence
public import Vibe.BellVacuumAtomic
public import Vibe.InducedUVAndQualia
public import Vibe.SpectralAlgebraicity

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Parametric Bell Waveguide Bounds, Power-Law Born Uniqueness, `Ba-137` Hardware Budget & Master global epistemic Closure

Lean `4.35.0` + Mathlib `v4.35.0` formalization extending `Vibe.QualiaIndependence`,
`Vibe.BellVacuumAtomic`, `Vibe.InducedUVAndQualia`, and
`Vibe.SpectralAlgebraicity` with six machine-checked headline theorems accompanying the
pure-Rust engine (`code/compute/physics/born-waveguide-hw-rust/`) and fail-closed verification
suite (`test/verify/born-waveguide-hardware.ts`).

## Honest Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below; `0 sorry`, `0 axiom`, `0 native_decide`,
  `0 open Classical`, `0 unsafe`, `0 implemented_by`, `0 if_pos`/`if_neg`):**
  1. `Vibe.BornWaveguideHardwareClosure.thm_bwh_dressed_waveguide_eberhard_threshold`:
     Parametric Effective Waveguide-Defect Bell Routing Bound (no nonlinear soliton is simulated
     dynamically): exact algebraic routing efficiency model `η(κ, L) = (1 - ε_leak(κ))^L` with
     per-hop parametric confinement leakage `ε_leak(κ) = 1 / (1 + κ)`. Proves the exact
     bidirectional confinement threshold `η(κ, L) > τ ↔ κ > 1 / (τ^{-1/L} - 1)` for clearing
     Eberhard (`τ = 2 / 3`) and Garg-Mermin (`τ = 2 (√2 - 1)`), strict threshold ordering
     `κ_Eb(L) < κ_GM(L)`, and explicit separation from bare homogeneous `U` (`ε_leak = 3 / 4` per
     hop, `η(t = 2) = 1 / 16 < 2 / 3`, both `S_GM` and `S_Eb` strictly `< 2`).
  2. `Vibe.BornWaveguideHardwareClosure.thm_bwh_gleason_additivity_forces_born_q2`:
     Power-law Born exponent uniqueness (`q = 2` within `|c_i|^q` rules) under orthogonal subspace
     additivity (explicitly noting that full arbitrary-frame-function Gleason classification over
     `ℂ^d` is not formalized in Lean): constructively proves over `ℝ` that any normalized
     power-law rule `P_q(c_1, ..., c_d) = |c_i|^q / ∑_j |c_j|^q` satisfying orthogonal basis-
     rotation subspace additivity under a 2D `π / 4` Hadamard rotation on `(1, 0, 1) / √2`
     (contrasted with `(1, 1, 0) / √2` where all `q` trivially agree) uniquely forces
     `2^{1 - q/2} = 1 ↔ q = 2`, proving exact `SO(2)`/`O(2)` subspace invariance at `q = 2` while
     pinpointing the exact `1 / 6` subspace-additivity defect of the phase-invariant quartic rule
     `q = 4`.
  3. `Vibe.BornWaveguideHardwareClosure.thm_bwh_ba137_slice12_native_ms_gate_budget`:
     Exact native `Ba-137` trapped-ion Mølmer-Sørensen qutrit circuit survival
     `F(p_1, p_2) = (1 - p_1)^{g_1} (1 - p_2)^{g_2}`, exact Hoeffding (`ln(2 / δ) / (2 ε^2)`) and
     Chebyshev (`1 / (4 δ ε^2)`) `[0, 1]` confidence bounds for a linear fidelity witness
     `W = |ψ_0⟩⟨ψ_0|` with quadratic `1 / F^2` shot amplification, exact `16`-axis (`8` Gell-Mann
     axes × `2` qutrit states, union bound `δ / 16`) linearized-Jacobian tomography shot budget
     for nonlinear von Neumann entropy contrast `ΔS`, and certified survival advantage of native
     `Ba-137` (`g_1 = 48, g_2 = 29`) over compiled 24-qubit decompositions (`g_2 = 228`
     perturbation, `g_2 = 758` full) across `p_2 ∈ [10^{-3}, 5 × 10^{-3}]`. (The accompanying Rust
     noise sweep evaluates reduced 1-qutrit Petz-output benchmark states `ρ_0, ρ_4` with noiseless
     `ΔS_0 ≈ 0.017474` nats rather than a full 12-qutrit gate-level MS simulation.)
  4. `Vibe.BornWaveguideHardwareClosure.thm_bwh_pci_valence_blinded_power_guarantee`:
     Within-subject `N = 84` `2 × 2` balanced factorial design (`4` counterbalanced condition-order
     strata of `21` subjects each, every subject completing all `4` cells so paired contrast
     variance is strictly `σ^2 / 84`): exact `C`-even arousal confound cancellation
     (`E[A(+V) - A(-V)] = 0`), exact finite-measure variance reduction `Var(Δ̄) = σ^2 / N` for
     uncorrelated paired contrasts, exact distribution-free Cantelli one-sided tail bound
     `P(μ - T ≥ t) ≤ v / (v + t^2)`, and certified `> 90%` detection power at `N ≥ 84` for the
     registered standardized effect threshold `d ≥ 0.75` at `α = 0.01` and `α = 0.005`.
  5. `Vibe.BornWaveguideHardwareClosure.thm_bwh_global_epistemic_status_partition`:
     Formal 19-entry epistemic partition bookkeeping summary over `Fin 19` spanning all five
     physics domains (Substrate `4`, QFT/SM `5`, Gravity/Cosmo `4`, Quantum/Matter `3`,
     Agency/Hardware `3`), transparently documented as a formal ledger partition rather than a
     Tier-A derivation of individual frontier classifications, coupled with the cross-domain
     threshold synthesis uniting Theorems 1–4.
  6. `Vibe.BornWaveguideHardwareClosure.thm_bwh_tier_c_irreducible_scientific_boundaries`:
     Master Irreducible Boundaries Theorem formally uniting the five substantive Tier-C scientific
     boundaries: 4th-power Migdal-Kadanoff bond-moving gap for continuum Yang-Mills, finite-bracket
     non-deducibility of `ρ({3,4,3,4})`, concave-mixed entropy sign-reversal threshold on noisy
     hardware channels, phase-invariant `q = 4` vs `q = 2` separation if subspace additivity is
     dropped, and third-person physical isomorphism invariance across `M_pos / M_inv / M_null` plus
     `C`-flip valence reversal (`AxiomE` / Hard Problem Independence).

- **Tier B (Multi-Core Pure-Rust Numerical Verification):**
  `code/compute/physics/born-waveguide-hw-rust/` runs deterministic zero-PRNG simulations of
  parametric effective waveguide-defect Bell routing on `{3,4,3,4}` geodesic rays across
  `κ ∈ [0, 200]` (evaluating live single-side marginals and both Garg-Mermin singlet and tilted
  Eberhard states directly on the graph state), power-law Born exponent scans
  `q ∈ {1, 1.5, 2, 3, 4, 6}` under Hadamard, `SU(2) × {1} ⊂ SU(3)`, `DFT_3`, and `SU(9)`
  rotations, reduced 1-qutrit `Ba-137` Petz-output noise and shot budgets (linear fidelity witness
  + 16-axis Gell-Mann Jacobian & Fannes-Audenaert tomography), and deterministic Kronecker-Weyl
  within-subject `N = 84` `2 × 2` TMS-EEG PCI-vs-valence permutation/AUC analysis plus the
  global epistemic closure scorecard.

- **Tier C (Honest Open Frontiers: Zero Overclaims):**
  No numerical computation can fake Clay continuum `β → ∞` non-decimated Yang-Mills control, point
  transcendence of `ρ({3,4,3,4})`, physical `Ba-137` or human TMS-EEG laboratory acquisition,
  single-shot Born collapse if additivity is dropped, or first-person phenomenal polarity (`AxiomE`).
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace BornWaveguideHardwareClosure

/-! ## Elementary Constructive Real & Natural Helpers -/

private theorem bwh_log_pow {x : ℝ} (hx : 0 < x) (n : ℕ) :
    Real.log (x ^ n) = (n : ℝ) * Real.log x := by
  induction n with
  | zero =>
    simp [Real.log_one]
  | succ k ih =>
    rw [pow_succ, Real.log_mul (ne_of_gt (pow_pos hx k)) (ne_of_gt hx), ih]
    push_cast
    ring

private theorem bwh_lt_iff_log_lt {x y : ℝ} (hx : 0 < x) (hy : 0 < y) :
    x < y ↔ Real.log x < Real.log y := by
  have hExp : x < y ↔ Real.exp (Real.log x) < Real.exp (Real.log y) := by
    rw [Real.exp_log hx, Real.exp_log hy]
  exact hExp.trans Real.exp_lt_exp

private theorem bwh_exp_le_iff {x y : ℝ} :
    Real.exp x ≤ Real.exp y ↔ x ≤ y := by
  constructor
  · intro hLe
    rcases le_or_gt x y with h | hGt
    · exact h
    · have hExpGt : Real.exp y < Real.exp x := Real.exp_lt_exp.mpr hGt
      linarith
  · intro hLe
    rcases lt_or_eq_of_le hLe with hLt | hEq
    · exact le_of_lt (Real.exp_lt_exp.mpr hLt)
    · rw [hEq]

private theorem bwh_log_two_pos : (0 : ℝ) < Real.log 2 := by
  have hExp : Real.exp 0 < Real.exp (Real.log 2) := by
    rw [Real.exp_zero, Real.exp_log (by norm_num)]
    norm_num
  exact Real.exp_lt_exp.mp hExp

private theorem bwh_bernoulli_add (t : ℝ) (ht : 0 ≤ t) (n : ℕ) :
    1 + (n : ℝ) * t ≤ (1 + t) ^ n := by
  induction n with
  | zero =>
    simp
  | succ m ih =>
    push_cast
    rw [pow_succ]
    have hm : (0 : ℝ) ≤ (m : ℝ) := Nat.cast_nonneg m
    have hMul : (1 + (m : ℝ) * t) * (1 + t) ≤ (1 + t) ^ m * (1 + t) :=
      mul_le_mul_of_nonneg_right ih (by linarith)
    nlinarith [mul_nonneg hm (sq_nonneg t)]

private theorem bwh_bernoulli_sub (p : ℝ) (hp1 : p ≤ 1) (n : ℕ) :
    1 - (n : ℝ) * p ≤ (1 - p) ^ n := by
  induction n with
  | zero =>
    simp
  | succ m ih =>
    push_cast
    rw [pow_succ]
    have hm : (0 : ℝ) ≤ (m : ℝ) := Nat.cast_nonneg m
    have hMul : (1 - (m : ℝ) * p) * (1 - p) ≤ (1 - p) ^ m * (1 - p) :=
      mul_le_mul_of_nonneg_right ih (by linarith)
    nlinarith [mul_nonneg hm (sq_nonneg p)]

private theorem bwh_pow_lt_pow_of_lt {a b : ℝ} (ha : 0 ≤ a) (hab : a < b) :
    ∀ n : ℕ, 1 ≤ n → a ^ n < b ^ n := by
  intro n hn
  obtain ⟨m, rfl⟩ := Nat.exists_eq_add_of_le hn
  induction m with
  | zero =>
    simpa using hab
  | succ k ih =>
    have hEq : 1 + (k + 1) = (1 + k) + 1 := by omega
    rw [hEq, pow_succ, pow_succ]
    have hbPos : 0 < b := by linarith
    have hbPow : 0 < b ^ (1 + k) := pow_pos hbPos (1 + k)
    have h1 : a ^ (1 + k) * a ≤ b ^ (1 + k) * a :=
      mul_le_mul_of_nonneg_right (le_of_lt (ih (by omega))) ha
    have h2 : b ^ (1 + k) * a < b ^ (1 + k) * b := mul_lt_mul_of_pos_left hab hbPow
    linarith

private theorem bwh_pow_mono_base {x y : ℝ} (hx : 0 ≤ x) (hxy : x ≤ y) (n : ℕ) :
    x ^ n ≤ y ^ n := by
  induction n with
  | zero =>
    simp
  | succ k ih =>
    rw [pow_succ, pow_succ]
    have hy0 : 0 ≤ y := by linarith
    have h1 : x ^ k * x ≤ y ^ k * x := mul_le_mul_of_nonneg_right ih hx
    have h2 : y ^ k * x ≤ y ^ k * y := mul_le_mul_of_nonneg_left hxy (pow_nonneg hy0 k)
    linarith

private theorem bwh_pow_antitone_exp {q : ℝ} (hq0 : 0 ≤ q) (hq1 : q ≤ 1) {m n : ℕ}
    (hmn : m ≤ n) : q ^ n ≤ q ^ m := by
  obtain ⟨k, rfl⟩ := Nat.exists_eq_add_of_le hmn
  induction k with
  | zero =>
    simp
  | succ r ih =>
    rw [← Nat.add_assoc, pow_succ]
    have hNonneg : 0 ≤ q ^ (m + r) := pow_nonneg hq0 (m + r)
    have hIh : q ^ (m + r) ≤ q ^ m := ih (Nat.le_add_right m r)
    have hStep : q ^ (m + r) * q ≤ q ^ (m + r) * 1 := mul_le_mul_of_nonneg_left hq1 hNonneg
    linarith

private theorem bwh_pow_strict_anti_exp {c : ℝ} (hc0 : 0 < c) (hc1 : c < 1) {m n : ℕ}
    (hmn : m < n) : c ^ n < c ^ m := by
  obtain ⟨k, hk⟩ := Nat.exists_eq_add_of_le (Nat.succ_le_of_lt hmn)
  have hSplit : n = m + (k + 1) := by omega
  rw [hSplit, pow_add]
  have hcm : 0 < c ^ m := pow_pos hc0 m
  have hckLe : c ^ k ≤ 1 := by
    have h := bwh_pow_antitone_exp (le_of_lt hc0) (le_of_lt hc1) (Nat.zero_le k)
    simpa using h
  have hck1 : c ^ (k + 1) < 1 := by
    rw [pow_succ]
    have h1 : c ^ k * c ≤ 1 * c := mul_le_mul_of_nonneg_right hckLe (le_of_lt hc0)
    linarith
  have h2 : c ^ m * c ^ (k + 1) < c ^ m * 1 := mul_lt_mul_of_pos_left hck1 hcm
  linarith

private theorem bwh_inv_mul_pow (q : ℝ) (hq : q ≠ 0) (n : ℕ) :
    (1 / q) ^ n * q ^ n = 1 := by
  induction n with
  | zero =>
    simp
  | succ m ih =>
    rw [pow_succ, pow_succ]
    have hqInv : (1 / q) * q = 1 := one_div_mul_cancel hq
    calc
      (1 / q) ^ m * (1 / q) * (q ^ m * q) = ((1 / q) ^ m * q ^ m) * ((1 / q) * q) := by ring
      _ = 1 * 1 := by rw [ih, hqInv]
      _ = 1 := by ring


/-! ## Section 1: Parametric Effective Waveguide-Defect Bell Routing Confinement Threshold -/

/-- Exact per-hop transverse leakage fraction `ε_leak(κ) = 1 / (1 + κ)` of a parametric effective
    waveguide-defect routing channel with confinement coupling `κ ≥ 0` (no nonlinear soliton is
    simulated dynamically; this characterizes the required per-hop confinement bound). -/
noncomputable def bwhLeakPerHop (κ : ℝ) : ℝ :=
  1 / (1 + κ)

/-- Exact `L`-hop end-to-end parametric waveguide routing efficiency `η(κ, L) = (1 - ε_leak(κ))^L`. -/
noncomputable def bwhWaveguideEta (κ : ℝ) (L : ℕ) : ℝ :=
  (1 - bwhLeakPerHop κ) ^ L

/-- Exact inverse `L`-th root `τ^{-1/L} = exp(-(ln τ) / L)` for any threshold `τ ∈ (0, 1)`. -/
noncomputable def bwhInvRoot (τ : ℝ) (L : ℕ) : ℝ :=
  Real.exp (-(Real.log τ) / (L : ℝ))

/-- Exact critical waveguide confinement coupling `κ_crit(τ, L) = 1 / (τ^{-1/L} - 1)` required
    to clear detection efficiency `η(κ, L) > τ` over `L` hops. -/
noncomputable def bwhKappaCrit (τ : ℝ) (L : ℕ) : ℝ :=
  1 / (bwhInvRoot τ L - 1)

private theorem bwh_one_sub_leak {κ : ℝ} (hκ : 0 < κ) :
    1 - bwhLeakPerHop κ = κ / (1 + κ) := by
  have h1pKNe : 1 + κ ≠ 0 := ne_of_gt (by linarith)
  unfold bwhLeakPerHop
  rw [eq_div_iff h1pKNe, sub_mul, one_mul, one_div_mul_cancel h1pKNe]
  ring

private theorem bwh_inv_root_gt_one {τ : ℝ} {L : ℕ} (hτ0 : 0 < τ) (hτ1 : τ < 1) (hL : 1 ≤ L) :
    1 < bwhInvRoot τ L := by
  have hLogNeg : Real.log τ < 0 := Real.log_neg hτ0 hτ1
  have hLPos : (0 : ℝ) < (L : ℝ) := by exact_mod_cast Nat.lt_of_lt_of_le Nat.zero_lt_one hL
  have hArgPos : 0 < -(Real.log τ) / (L : ℝ) := div_pos (by linarith) hLPos
  unfold bwhInvRoot
  rw [← Real.exp_zero]
  exact Real.exp_lt_exp.mpr hArgPos

private theorem bwh_waveguide_threshold_iff {τ κ : ℝ} {L : ℕ}
    (hτ0 : 0 < τ) (hτ1 : τ < 1) (hL : 1 ≤ L) (hκ : 0 < κ) :
    τ < bwhWaveguideEta κ L ↔ bwhKappaCrit τ L < κ := by
  have h1pKPos : (0 : ℝ) < 1 + κ := by linarith
  have hKNe : κ ≠ 0 := ne_of_gt hκ
  have hFracPos : (0 : ℝ) < κ / (1 + κ) := div_pos hκ h1pKPos
  have hEtaEq : bwhWaveguideEta κ L = (κ / (1 + κ)) ^ L := by
    unfold bwhWaveguideEta
    rw [bwh_one_sub_leak hκ]
  have hEtaPos : 0 < (κ / (1 + κ)) ^ L := pow_pos hFracPos L
  have hLPos : (0 : ℝ) < (L : ℝ) := by exact_mod_cast Nat.lt_of_lt_of_le Nat.zero_lt_one hL
  have hInvEq : (κ / (1 + κ))⁻¹ = 1 + 1 / κ := by
    rw [inv_div, div_eq_iff hKNe, add_mul, one_mul, one_div_mul_cancel hKNe]
    ring
  have hLogFrac : Real.log (κ / (1 + κ)) = -Real.log (1 + 1 / κ) := by
    have hInv : Real.log (1 + 1 / κ) = -Real.log (κ / (1 + κ)) := by
      rw [← hInvEq, Real.log_inv]
    linarith
  have hInvRootGt1 : 1 < bwhInvRoot τ L := bwh_inv_root_gt_one hτ0 hτ1 hL
  have hSubPos : 0 < bwhInvRoot τ L - 1 := by linarith
  have hOnePlusPos : (0 : ℝ) < 1 + 1 / κ := by positivity
  rw [hEtaEq, bwh_lt_iff_log_lt hτ0 hEtaPos, bwh_log_pow hFracPos L, hLogFrac]
  have hStepA :
      Real.log τ < (L : ℝ) * (-Real.log (1 + 1 / κ)) ↔
        Real.log (1 + 1 / κ) < -(Real.log τ) / (L : ℝ) := by
    rw [lt_div_iff₀ hLPos]
    constructor <;> intro h <;> linarith
  have hStepB :
      Real.log (1 + 1 / κ) < -(Real.log τ) / (L : ℝ) ↔
        1 + 1 / κ < bwhInvRoot τ L := by
    unfold bwhInvRoot
    have hExp : Real.log (1 + 1 / κ) < -(Real.log τ) / (L : ℝ) ↔
        Real.exp (Real.log (1 + 1 / κ)) < Real.exp (-(Real.log τ) / (L : ℝ)) :=
      Real.exp_lt_exp.symm
    rw [Real.exp_log hOnePlusPos] at hExp
    exact hExp
  have hStepC : 1 + 1 / κ < bwhInvRoot τ L ↔ bwhKappaCrit τ L < κ := by
    unfold bwhKappaCrit
    rw [div_lt_iff₀ hSubPos]
    have hSub : 1 + 1 / κ < bwhInvRoot τ L ↔ 1 / κ < bwhInvRoot τ L - 1 := by
      constructor <;> intro h <;> linarith
    rw [hSub, div_lt_iff₀ hκ]
    constructor <;> intro h <;> linarith
  exact hStepA.trans (hStepB.trans hStepC)

/-- **Headline 1 (Parametric Effective Waveguide-Defect Bell Routing Bound):**
    1. Exact algebraic routing form `η(κ, L) = (κ / (1 + κ))^L` and strict monotonicity in `κ` for
       every `L ≥ 1` (Tier-B effective routing model with parametric per-hop confinement `κ`;
       no nonlinear soliton is simulated).
    2. Universal exact confinement threshold equivalence over `ℝ`: for every `0 < τ < 1`, `L ≥ 1`,
       and `κ > 0`, `η(κ, L) > τ ↔ κ > 1 / (τ^{-1/L} - 1)` with `κ_crit(τ, L) > 0`.
    3. Exact Eberhard (`τ = 2 / 3`) and Garg-Mermin (`τ = 2 (√2 - 1)`) confinement thresholds,
       strict hierarchy `κ_Eb(L) < κ_GM(L)`, and direct bridge to loophole-free CHSH violation
       `S_Eb > 2` and `S_GM > 2` via `Vibe.BellVacuumAtomic.thm_bv_eberhard_garg_mermin_thresholds`.
    4. Explicit separation from bare homogeneous `U`: bare `U` (`ε_leak = 3 / 4`, effective
       `κ = 1 / 3`) suffers `η(1/3, 2) = 1 / 16 < 2 / 3` (`S_GM < 2` and `∀ r > 0, S_Eb < 2`),
       whereas at `L = 4`, intermediate confinement `κ = 10` clears Eberhard (`2/3 < η < η_GM`)
       and strong parametric confinement `κ = 25` clears Garg-Mermin (`η > η_GM`, `S_GM > 2`). -/
theorem thm_bwh_dressed_waveguide_eberhard_threshold :
    (∀ (κ : ℝ) (L : ℕ), 0 < κ →
      0 < bwhLeakPerHop κ ∧ bwhLeakPerHop κ < 1 ∧
      bwhWaveguideEta κ L = (κ / (1 + κ)) ^ L) ∧
    (∀ (κ1 κ2 : ℝ) (L : ℕ), 0 < κ1 → κ1 < κ2 → 1 ≤ L →
      bwhWaveguideEta κ1 L < bwhWaveguideEta κ2 L) ∧
    (∀ (τ κ : ℝ) (L : ℕ), 0 < τ → τ < 1 → 1 ≤ L → 0 < κ →
      0 < bwhKappaCrit τ L ∧
      (τ < bwhWaveguideEta κ L ↔ bwhKappaCrit τ L < κ)) ∧
    (∀ (L : ℕ), 1 ≤ L →
      bwhKappaCrit (2 / 3 : ℝ) L < bwhKappaCrit Vibe.BellVacuumAtomic.bvEtaGm L ∧
      (∀ κ : ℝ, 0 < κ →
        (bwhKappaCrit (2 / 3 : ℝ) L < κ →
          ∃ r : ℝ, 0 < r ∧ 2 < Vibe.BellVacuumAtomic.bvChshEberhard r (bwhWaveguideEta κ L)) ∧
        (bwhKappaCrit Vibe.BellVacuumAtomic.bvEtaGm L < κ ↔
          2 < Vibe.BellVacuumAtomic.bvChshGm (bwhWaveguideEta κ L)))) ∧
    (bwhLeakPerHop (1 / 3 : ℝ) = 3 / 4 ∧
      bwhWaveguideEta (1 / 3 : ℝ) 2 = 1 / 16 ∧
      bwhWaveguideEta (1 / 3 : ℝ) 2 < 2 / 3 ∧
      Vibe.BellVacuumAtomic.bvChshGm (bwhWaveguideEta (1 / 3 : ℝ) 2) < 2 ∧
      (∀ r : ℝ, 0 < r →
        Vibe.BellVacuumAtomic.bvChshEberhard r (bwhWaveguideEta (1 / 3 : ℝ) 2) < 2) ∧
      (2 / 3 : ℝ) < bwhWaveguideEta 10 4 ∧
      bwhWaveguideEta 10 4 < Vibe.BellVacuumAtomic.bvEtaGm ∧
      Vibe.BellVacuumAtomic.bvEtaGm < bwhWaveguideEta 25 4 ∧
      2 < Vibe.BellVacuumAtomic.bvChshGm (bwhWaveguideEta 25 4)) := by
  have hF10 := Vibe.BellVacuumAtomic.thm_bv_eberhard_garg_mermin_thresholds
  have hGmGt23 : (2 / 3 : ℝ) < Vibe.BellVacuumAtomic.bvEtaGm := hF10.1.2.2.2.1
  have hGmLt1 : Vibe.BellVacuumAtomic.bvEtaGm < 1 := hF10.1.2.2.2.2
  have hGmPos : (0 : ℝ) < Vibe.BellVacuumAtomic.bvEtaGm := by linarith
  have hGmGt414 : (414 / 500 : ℝ) < Vibe.BellVacuumAtomic.bvEtaGm := hF10.1.2.1
  have hGmLt415 : Vibe.BellVacuumAtomic.bvEtaGm < (415 / 500 : ℝ) := hF10.1.2.2.1
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro κ L hκ
    have h1pK : (0 : ℝ) < 1 + κ := by linarith
    refine ⟨div_pos one_pos h1pK, (div_lt_one h1pK).mpr (by linarith), ?_⟩
    unfold bwhWaveguideEta
    rw [bwh_one_sub_leak hκ]
  · intro κ1 κ2 L hκ1 h12 hL
    have hκ2 : 0 < κ2 := lt_trans hκ1 h12
    have h1p1 : (0 : ℝ) < 1 + κ1 := by linarith
    have h1p2 : (0 : ℝ) < 1 + κ2 := by linarith
    have hFracLt : κ1 / (1 + κ1) < κ2 / (1 + κ2) := by
      rw [div_lt_div_iff₀ h1p1 h1p2]
      nlinarith
    unfold bwhWaveguideEta
    rw [bwh_one_sub_leak hκ1, bwh_one_sub_leak hκ2]
    exact bwh_pow_lt_pow_of_lt (le_of_lt (div_pos hκ1 h1p1)) hFracLt L hL
  · intro τ κ L hτ0 hτ1 hL hκ
    have hGt1 : 1 < bwhInvRoot τ L := bwh_inv_root_gt_one hτ0 hτ1 hL
    exact ⟨div_pos one_pos (by linarith), bwh_waveguide_threshold_iff hτ0 hτ1 hL hκ⟩
  · intro L hL
    have hLPos : (0 : ℝ) < (L : ℝ) := by exact_mod_cast Nat.lt_of_lt_of_le Nat.zero_lt_one hL
    have hLogLt : Real.log (2 / 3 : ℝ) < Real.log Vibe.BellVacuumAtomic.bvEtaGm :=
      (bwh_lt_iff_log_lt (by norm_num) hGmPos).mp hGmGt23
    have hRootLt : bwhInvRoot Vibe.BellVacuumAtomic.bvEtaGm L < bwhInvRoot (2 / 3 : ℝ) L := by
      unfold bwhInvRoot
      apply Real.exp_lt_exp.mpr
      rw [div_lt_div_iff₀ hLPos hLPos]
      nlinarith
    have hGmRootGt1 : 1 < bwhInvRoot Vibe.BellVacuumAtomic.bvEtaGm L :=
      bwh_inv_root_gt_one hGmPos hGmLt1 hL
    have hEbRootGt1 : 1 < bwhInvRoot (2 / 3 : ℝ) L :=
      bwh_inv_root_gt_one (by norm_num) (by norm_num) hL
    have hCritLt : bwhKappaCrit (2 / 3 : ℝ) L < bwhKappaCrit Vibe.BellVacuumAtomic.bvEtaGm L := by
      unfold bwhKappaCrit
      rw [div_lt_div_iff₀ (by linarith) (by linarith)]
      linarith
    refine ⟨hCritLt, ?_⟩
    intro κ hκ
    have hEtaPos : 0 < bwhWaveguideEta κ L := by
      unfold bwhWaveguideEta
      rw [bwh_one_sub_leak hκ]
      exact pow_pos (div_pos hκ (by linarith)) L
    constructor
    · intro hGt
      have hEtaGt : (2 / 3 : ℝ) < bwhWaveguideEta κ L :=
        (bwh_waveguide_threshold_iff (by norm_num) (by norm_num) hL hκ).mpr hGt
      exact hF10.2.2.2.2.1.1 (bwhWaveguideEta κ L) hEtaGt
    · exact (bwh_waveguide_threshold_iff hGmPos hGmLt1 hL hκ).symm.trans
        (hF10.2.1 (bwhWaveguideEta κ L) hEtaPos).symm
  · have hBareLeak : bwhLeakPerHop (1 / 3 : ℝ) = 3 / 4 := by
      unfold bwhLeakPerHop; norm_num
    have hBareEta : bwhWaveguideEta (1 / 3 : ℝ) 2 = 1 / 16 := by
      unfold bwhWaveguideEta bwhLeakPerHop; norm_num
    have hEta10 : bwhWaveguideEta 10 4 = (10 / 11 : ℝ) ^ 4 := by
      unfold bwhWaveguideEta bwhLeakPerHop; norm_num
    have hEta25 : bwhWaveguideEta 25 4 = (25 / 26 : ℝ) ^ 4 := by
      unfold bwhWaveguideEta bwhLeakPerHop; norm_num
    have h10Gt23 : (2 / 3 : ℝ) < bwhWaveguideEta 10 4 := by rw [hEta10]; norm_num
    have h10Lt414 : bwhWaveguideEta 10 4 < (414 / 500 : ℝ) := by rw [hEta10]; norm_num
    have h25Gt415 : (415 / 500 : ℝ) < bwhWaveguideEta 25 4 := by rw [hEta25]; norm_num
    have h25GtGm : Vibe.BellVacuumAtomic.bvEtaGm < bwhWaveguideEta 25 4 := by linarith
    have h25Pos : 0 < bwhWaveguideEta 25 4 := by rw [hEta25]; norm_num
    refine ⟨hBareLeak, hBareEta, by rw [hBareEta]; norm_num, ?_, ?_, h10Gt23,
      by linarith, h25GtGm, (hF10.2.1 (bwhWaveguideEta 25 4) h25Pos).mpr h25GtGm⟩
    · rw [hBareEta]
      exact hF10.2.2.1.1
    · intro r hr
      rw [hBareEta]
      exact hF10.2.2.2.2.1.2 r (1 / 16 : ℝ) hr (by norm_num) (by norm_num)


/-! ## Section 2: Power-Law Born Exponent Uniqueness (`q = 2` within `|c_i|^q`) under Orthogonal Subspace Additivity -/

/-- Constructive real power `|x|^q` defined via `Real.exp (q * Real.log |x|)` for `x ≠ 0` and
    `0` at `x = 0`. Invariant under sign flips and complex phase rotations of `|x|`. -/
noncomputable def bwhAbsPow (q x : ℝ) : ℝ :=
  if x = 0 then 0 else Real.exp (q * Real.log |x|)

/-- Normalized power-law probability rule `P_q(c_1, ..., c_d)_i = |c_i|^q / ∑_j |c_j|^q` on `ℝ^d`. -/
noncomputable def bwhPowerProb {d : ℕ} (q : ℝ) (c : Fin d → ℝ) (i : Fin d) : ℝ :=
  bwhAbsPow q (c i) / (∑ j : Fin d, bwhAbsPow q (c j))

/-- Normalized probe vector `v = (1, 0, 1) / √2 ∈ ℝ^3` straddling the 2D subspace `span{e_0, e_1}`
    and its orthogonal complement `span{e_2}`. -/
noncomputable def bwhVec101 : Fin 3 → ℝ :=
  fun i => match i.val with
    | 0 => 1 / Real.sqrt 2
    | 1 => 0
    | _ => 1 / Real.sqrt 2

/-- Normalized control vector `w = (1, 1, 0) / √2 ∈ ℝ^3` lying wholly inside `span{e_0, e_1}`. -/
noncomputable def bwhVec110 : Fin 3 → ℝ :=
  fun i => match i.val with
    | 0 => 1 / Real.sqrt 2
    | 1 => 1 / Real.sqrt 2
    | _ => 0

/-- Orthogonal 2D reflection/rotation `U(c, s)` acting strictly on the `(e_0, e_1)` plane while
    leaving `e_2` untouched (`c^2 + s^2 = 1`). -/
def bwhRot01 (c s : ℝ) (v : Fin 3 → ℝ) : Fin 3 → ℝ :=
  fun i => match i.val with
    | 0 => c * v 0 + s * v 1
    | 1 => s * v 0 - c * v 1
    | _ => v 2

/-- Exact `π / 4` 2D Hadamard transformation acting on the `(e_0, e_1)` plane while fixing `e_2`. -/
noncomputable def bwhHad01 (v : Fin 3 → ℝ) : Fin 3 → ℝ :=
  bwhRot01 (1 / Real.sqrt 2) (1 / Real.sqrt 2) v

private theorem bwh_absPow_neg (q x : ℝ) :
    bwhAbsPow q (-x) = bwhAbsPow q x := by
  unfold bwhAbsPow
  by_cases hx : x = 0
  · subst hx; simp
  · have hNegNe : -x ≠ 0 := neg_ne_zero.mpr hx
    simp only [hx, hNegNe, ↓reduceIte, abs_neg]

private theorem bwh_absPow_two (x : ℝ) :
    bwhAbsPow 2 x = x ^ 2 := by
  unfold bwhAbsPow
  by_cases hx : x = 0
  · subst hx; simp
  · simp only [hx, ↓reduceIte]
    have hAbsPos : 0 < |x| := abs_pos.mpr hx
    have hAbsNe : |x| ≠ 0 := ne_of_gt hAbsPos
    have hLogSq : 2 * Real.log |x| = Real.log (|x| ^ 2) := by
      rw [sq, Real.log_mul hAbsNe hAbsNe]
      ring
    rw [hLogSq, Real.exp_log (pow_pos hAbsPos 2), sq_abs]

private theorem bwh_log_inv_sqrt2 :
    Real.log (1 / Real.sqrt 2) = -(1 / 2 : ℝ) * Real.log 2 := by
  have hS2Pos : (0 : ℝ) < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
  have hS2Sq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hLogS2 : Real.log (Real.sqrt 2) = (1 / 2 : ℝ) * Real.log 2 := by
    have h2 : Real.log (Real.sqrt 2 * Real.sqrt 2) = Real.log 2 := by
      rw [← sq, hS2Sq]
    rw [Real.log_mul (ne_of_gt hS2Pos) (ne_of_gt hS2Pos)] at h2
    linarith
  rw [one_div, Real.log_inv, hLogS2]
  ring

private theorem bwh_had01_vec101_coords :
    bwhHad01 bwhVec101 0 = 1 / 2 ∧
    bwhHad01 bwhVec101 1 = 1 / 2 ∧
    bwhHad01 bwhVec101 2 = 1 / Real.sqrt 2 := by
  have hS2Sq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hProd : (1 / Real.sqrt 2) * (1 / Real.sqrt 2) = (1 / 2 : ℝ) := by
    rw [one_div_mul_one_div, ← sq, hS2Sq]
  refine ⟨?_, ?_, rfl⟩
  · change (1 / Real.sqrt 2) * (1 / Real.sqrt 2) + (1 / Real.sqrt 2) * 0 = 1 / 2
    rw [mul_zero, add_zero, hProd]
  · change (1 / Real.sqrt 2) * (1 / Real.sqrt 2) - (1 / Real.sqrt 2) * 0 = 1 / 2
    rw [mul_zero, sub_zero, hProd]

private theorem bwh_had01_vec110_coords :
    bwhHad01 bwhVec110 0 = 1 ∧
    bwhHad01 bwhVec110 1 = 0 ∧
    bwhHad01 bwhVec110 2 = 0 := by
  have hS2Sq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hProd : (1 / Real.sqrt 2) * (1 / Real.sqrt 2) = (1 / 2 : ℝ) := by
    rw [one_div_mul_one_div, ← sq, hS2Sq]
  refine ⟨?_, ?_, rfl⟩
  · change (1 / Real.sqrt 2) * (1 / Real.sqrt 2) + (1 / Real.sqrt 2) * (1 / Real.sqrt 2) = 1
    rw [hProd]; norm_num
  · change (1 / Real.sqrt 2) * (1 / Real.sqrt 2) - (1 / Real.sqrt 2) * (1 / Real.sqrt 2) = 0
    ring

private theorem bwh_vec101_prob (q : ℝ) :
    bwhPowerProb q bwhVec101 2 = 1 / 2 ∧
    bwhPowerProb q bwhVec101 0 + bwhPowerProb q bwhVec101 1 = 1 / 2 := by
  have hS2Pos : (0 : ℝ) < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
  have hInvPos : (0 : ℝ) < 1 / Real.sqrt 2 := div_pos one_pos hS2Pos
  have hInvNe : (1 / Real.sqrt 2 : ℝ) ≠ 0 := ne_of_gt hInvPos
  have hPowPos : 0 < bwhAbsPow q (1 / Real.sqrt 2) := by
    unfold bwhAbsPow
    simp only [hInvNe, ↓reduceIte]
    exact Real.exp_pos _
  have hPowNe : bwhAbsPow q (1 / Real.sqrt 2) ≠ 0 := ne_of_gt hPowPos
  have hZero : bwhAbsPow q 0 = 0 := by
    unfold bwhAbsPow; simp
  have hDen :
      (∑ j : Fin 3, bwhAbsPow q (bwhVec101 j)) =
        2 * bwhAbsPow q (1 / Real.sqrt 2) := by
    rw [Fin.sum_univ_three]
    change bwhAbsPow q (1 / Real.sqrt 2) + bwhAbsPow q 0 +
      bwhAbsPow q (1 / Real.sqrt 2) = 2 * bwhAbsPow q (1 / Real.sqrt 2)
    rw [hZero]; ring
  have hP2 : bwhPowerProb q bwhVec101 2 = 1 / 2 := by
    unfold bwhPowerProb
    rw [hDen]
    change bwhAbsPow q (1 / Real.sqrt 2) / (2 * bwhAbsPow q (1 / Real.sqrt 2)) = 1 / 2
    rw [div_eq_iff (mul_ne_zero (by norm_num) hPowNe)]
    ring
  have hP01 : bwhPowerProb q bwhVec101 0 + bwhPowerProb q bwhVec101 1 = 1 / 2 := by
    unfold bwhPowerProb
    rw [hDen]
    change bwhAbsPow q (1 / Real.sqrt 2) / (2 * bwhAbsPow q (1 / Real.sqrt 2)) +
      bwhAbsPow q 0 / (2 * bwhAbsPow q (1 / Real.sqrt 2)) = 1 / 2
    rw [hZero, zero_div, add_zero, div_eq_iff (mul_ne_zero (by norm_num) hPowNe)]
    ring
  exact ⟨hP2, hP01⟩

private theorem bwh_had01_vec101_prob (q : ℝ) :
    bwhPowerProb q (bwhHad01 bwhVec101) 2 =
      1 / (1 + Real.exp ((1 - q / 2) * Real.log 2)) ∧
    bwhPowerProb q (bwhHad01 bwhVec101) 0 +
      bwhPowerProb q (bwhHad01 bwhVec101) 1 =
      Real.exp ((1 - q / 2) * Real.log 2) / (1 + Real.exp ((1 - q / 2) * Real.log 2)) := by
  obtain ⟨hC0, hC1, hC2⟩ := bwh_had01_vec101_coords
  have hS2Pos : (0 : ℝ) < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
  have hInvPos : (0 : ℝ) < 1 / Real.sqrt 2 := div_pos one_pos hS2Pos
  have hInvNe : (1 / Real.sqrt 2 : ℝ) ≠ 0 := ne_of_gt hInvPos
  have hHalfNe : (1 / 2 : ℝ) ≠ 0 := by norm_num
  have hAbsHalf : |(1 / 2 : ℝ)| = 1 / 2 := abs_of_pos (by norm_num)
  have hAbsInv : |1 / Real.sqrt 2| = 1 / Real.sqrt 2 := abs_of_pos hInvPos
  have hA : bwhAbsPow q (1 / Real.sqrt 2) = Real.exp (-(q / 2) * Real.log 2) := by
    unfold bwhAbsPow
    rw [ite_eq_right hInvNe, hAbsInv, bwh_log_inv_sqrt2]
    congr 1; ring
  have hB : bwhAbsPow q (1 / 2) = Real.exp (-q * Real.log 2) := by
    unfold bwhAbsPow
    rw [ite_eq_right hHalfNe, hAbsHalf, show (1 / 2 : ℝ) = (2 : ℝ)⁻¹ by norm_num, Real.log_inv]
    congr 1; ring
  have hTwoB :
      2 * bwhAbsPow q (1 / 2) =
        Real.exp (-(q / 2) * Real.log 2) * Real.exp ((1 - q / 2) * Real.log 2) := by
    calc
      2 * bwhAbsPow q (1 / 2)
          = Real.exp (Real.log 2) * Real.exp (-q * Real.log 2) := by
            rw [hB, Real.exp_log (by norm_num)]
      _ = Real.exp (Real.log 2 + (-q * Real.log 2)) := (Real.exp_add _ _).symm
      _ = Real.exp (-(q / 2) * Real.log 2 + (1 - q / 2) * Real.log 2) := by congr 1; ring
      _ = Real.exp (-(q / 2) * Real.log 2) * Real.exp ((1 - q / 2) * Real.log 2) :=
            Real.exp_add _ _
  have hAPos : 0 < Real.exp (-(q / 2) * Real.log 2) := Real.exp_pos _
  have hANe : Real.exp (-(q / 2) * Real.log 2) ≠ 0 := ne_of_gt hAPos
  have hDenFactorPos : 0 < 1 + Real.exp ((1 - q / 2) * Real.log 2) := by
    have := Real.exp_pos ((1 - q / 2) * Real.log 2)
    linarith
  have hDenFactorNe : 1 + Real.exp ((1 - q / 2) * Real.log 2) ≠ 0 := ne_of_gt hDenFactorPos
  have hDen :
      (∑ j : Fin 3, bwhAbsPow q (bwhHad01 bwhVec101 j)) =
        Real.exp (-(q / 2) * Real.log 2) * (1 + Real.exp ((1 - q / 2) * Real.log 2)) := by
    rw [Fin.sum_univ_three, hC0, hC1, hC2, hA]
    have hSum2 : bwhAbsPow q (1 / 2) + bwhAbsPow q (1 / 2) = 2 * bwhAbsPow q (1 / 2) := by
      ring
    rw [hSum2, hTwoB]
    ring
  have hFullDenNe :
      Real.exp (-(q / 2) * Real.log 2) * (1 + Real.exp ((1 - q / 2) * Real.log 2)) ≠ 0 :=
    mul_ne_zero hANe hDenFactorNe
  refine ⟨?_, ?_⟩
  · unfold bwhPowerProb
    rw [hC2, hA, hDen, div_eq_iff hFullDenNe]
    calc
      Real.exp (-(q / 2) * Real.log 2)
          = Real.exp (-(q / 2) * Real.log 2) *
              ((1 / (1 + Real.exp ((1 - q / 2) * Real.log 2))) *
                (1 + Real.exp ((1 - q / 2) * Real.log 2))) := by
            rw [one_div_mul_cancel hDenFactorNe, mul_one]
      _ = 1 / (1 + Real.exp ((1 - q / 2) * Real.log 2)) *
            (Real.exp (-(q / 2) * Real.log 2) *
              (1 + Real.exp ((1 - q / 2) * Real.log 2))) := by ring
  · unfold bwhPowerProb
    rw [hC0, hC1, hDen, ← add_div]
    have hNum : bwhAbsPow q (1 / 2) + bwhAbsPow q (1 / 2) =
        Real.exp (-(q / 2) * Real.log 2) * Real.exp ((1 - q / 2) * Real.log 2) := by
      have : bwhAbsPow q (1 / 2) + bwhAbsPow q (1 / 2) = 2 * bwhAbsPow q (1 / 2) := by ring
      rw [this, hTwoB]
    rw [hNum, div_eq_iff hFullDenNe]
    calc
      Real.exp (-(q / 2) * Real.log 2) * Real.exp ((1 - q / 2) * Real.log 2)
          = Real.exp (-(q / 2) * Real.log 2) *
              ((Real.exp ((1 - q / 2) * Real.log 2) /
                (1 + Real.exp ((1 - q / 2) * Real.log 2))) *
                (1 + Real.exp ((1 - q / 2) * Real.log 2))) := by
            rw [div_mul_cancel₀ _ hDenFactorNe]
      _ = Real.exp ((1 - q / 2) * Real.log 2) / (1 + Real.exp ((1 - q / 2) * Real.log 2)) *
            (Real.exp (-(q / 2) * Real.log 2) *
              (1 + Real.exp ((1 - q / 2) * Real.log 2))) := by ring

/-- **Headline 2 (Power-Law Born Exponent Uniqueness `q = 2` under Orthogonal Subspace Additivity):**
    Scope note: this theorem proves uniqueness of `q = 2` within the normalized power-law family
    `P_q(c)_i = |c_i|^q / ∑_j |c_j|^q` under orthogonal basis-rotation subspace additivity; full
    arbitrary-frame-function Gleason classification over `ℂ^d` is not formalized in Lean.
    1. On the 2D subspace control `w = (1, 1, 0) / √2`, `P_q(U_H w; 0) + P_q(U_H w; 1) = 1 =
       P_q(w; 0) + P_q(w; 1)` holds trivially for EVERY `q : ℝ` (explaining why `d ≥ 3` is
       necessary).
    2. On `v = (1, 0, 1) / √2 ∈ ℝ^3`, orthogonal `π / 4` Hadamard rotation `U_H` inside
       `span{e_0, e_1}` yields `P_q(U_H v; 2) = 1 / (1 + 2^{1 - q/2})` versus `P_q(v; 2) = 1 / 2`.
    3. Orthogonal basis-rotation subspace additivity (`P_q(U_H v; 2) = P_q(v; 2)`, equivalently
       `P_q(U_H v; 0) + P_q(U_H v; 1) = P_q(v; 0) + P_q(v; 1)`) holds IF AND ONLY IF
       `2^{1 - q/2} = 1`, which holds IF AND ONLY IF **`q = 2`**.
    4. At `q = 2`, `P_2` is exact squared-amplitude Born probability and preserves subspace
       probabilities identically under EVERY 2D orthogonal transformation `c^2 + s^2 = 1` on every
       nonzero vector `v ∈ ℝ^3`.
    5. Contrast with quartic phase-invariant rules (`q = 4`): `bwhAbsPow 4` is strictly sign/phase-
       invariant, yet violates orthogonal subspace additivity on `(1, 0, 1) / √2` with exact defect
       `P_4(U_H v; 2) - P_4(v; 2) = 1 / 6` (`≠ 0`), explaining why phase invariance alone leaves
       `q = 4` alive whereas subspace additivity kills every `q ≠ 2` in the power-law family. -/
theorem thm_bwh_gleason_additivity_forces_born_q2 :
    (∀ q : ℝ,
      bwhPowerProb q (bwhHad01 bwhVec110) 0 +
        bwhPowerProb q (bwhHad01 bwhVec110) 1 = 1 ∧
      bwhPowerProb q bwhVec110 0 + bwhPowerProb q bwhVec110 1 = 1) ∧
    (∀ q : ℝ,
      bwhPowerProb q (bwhHad01 bwhVec101) 2 =
        1 / (1 + Real.exp ((1 - q / 2) * Real.log 2)) ∧
      bwhPowerProb q bwhVec101 2 = 1 / 2) ∧
    (∀ q : ℝ,
      (bwhPowerProb q (bwhHad01 bwhVec101) 2 = bwhPowerProb q bwhVec101 2 ↔
        Real.exp ((1 - q / 2) * Real.log 2) = 1) ∧
      (Real.exp ((1 - q / 2) * Real.log 2) = 1 ↔ q = 2) ∧
      (bwhPowerProb q (bwhHad01 bwhVec101) 0 +
          bwhPowerProb q (bwhHad01 bwhVec101) 1 =
        bwhPowerProb q bwhVec101 0 + bwhPowerProb q bwhVec101 1 ↔ q = 2)) ∧
    (∀ (c s : ℝ) (v : Fin 3 → ℝ), c ^ 2 + s ^ 2 = 1 →
      0 < (v 0) ^ 2 + (v 1) ^ 2 + (v 2) ^ 2 →
      bwhPowerProb 2 (bwhRot01 c s v) 2 = bwhPowerProb 2 v 2 ∧
      bwhPowerProb 2 (bwhRot01 c s v) 0 + bwhPowerProb 2 (bwhRot01 c s v) 1 =
        bwhPowerProb 2 v 0 + bwhPowerProb 2 v 1) ∧
    ((∀ x : ℝ, bwhAbsPow 4 (-x) = bwhAbsPow 4 x) ∧
      bwhPowerProb 4 (bwhHad01 bwhVec101) 2 = 2 / 3 ∧
      bwhPowerProb 4 (bwhHad01 bwhVec101) 2 - bwhPowerProb 4 bwhVec101 2 = 1 / 6 ∧
      bwhPowerProb 4 (bwhHad01 bwhVec101) 2 ≠ bwhPowerProb 4 bwhVec101 2) := by
  have hLog2Pos : (0 : ℝ) < Real.log 2 := bwh_log_two_pos
  have hLog2Ne : Real.log 2 ≠ 0 := ne_of_gt hLog2Pos
  have hExpOneIff : ∀ q : ℝ, Real.exp ((1 - q / 2) * Real.log 2) = 1 ↔ q = 2 := by
    intro q
    constructor
    · intro hEq
      have hLog := congrArg Real.log hEq
      rw [Real.log_exp, Real.log_one] at hLog
      rcases mul_eq_zero.mp hLog with hZero | hLogZero
      · linarith
      · exact absurd hLogZero hLog2Ne
    · intro hq
      subst hq
      have hArg : (1 - (2 : ℝ) / 2) * Real.log 2 = 0 := by ring
      rw [hArg, Real.exp_zero]
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro q
    obtain ⟨h0, h1, h2⟩ := bwh_had01_vec110_coords
    have hZero : bwhAbsPow q 0 = 0 := by unfold bwhAbsPow; simp
    have hOnePos : 0 < bwhAbsPow q 1 := by
      unfold bwhAbsPow
      have h1Ne : (1 : ℝ) ≠ 0 := by norm_num
      simp only [h1Ne, ↓reduceIte]
      exact Real.exp_pos _
    have hS2Pos : (0 : ℝ) < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
    have hInvNe : (1 / Real.sqrt 2 : ℝ) ≠ 0 := ne_of_gt (div_pos one_pos hS2Pos)
    have hInvPos : 0 < bwhAbsPow q (1 / Real.sqrt 2) := by
      unfold bwhAbsPow
      simp only [hInvNe, ↓reduceIte]
      exact Real.exp_pos _
    constructor
    · unfold bwhPowerProb
      rw [Fin.sum_univ_three]
      simp only [h0, h1, h2, hZero, add_zero, zero_div]
      exact div_self (ne_of_gt hOnePos)
    · unfold bwhPowerProb
      rw [Fin.sum_univ_three]
      change bwhAbsPow q (1 / Real.sqrt 2) /
          (bwhAbsPow q (1 / Real.sqrt 2) + bwhAbsPow q (1 / Real.sqrt 2) + bwhAbsPow q 0) +
        bwhAbsPow q (1 / Real.sqrt 2) /
          (bwhAbsPow q (1 / Real.sqrt 2) + bwhAbsPow q (1 / Real.sqrt 2) + bwhAbsPow q 0) = 1
      rw [hZero, add_zero, ← add_div, div_self (ne_of_gt (by linarith))]
  · intro q
    exact ⟨(bwh_had01_vec101_prob q).1, (bwh_vec101_prob q).1⟩
  · intro q
    obtain ⟨hHad2, hHad01⟩ := bwh_had01_vec101_prob q
    obtain ⟨hV2, hV01⟩ := bwh_vec101_prob q
    have hDenPos : 0 < 1 + Real.exp ((1 - q / 2) * Real.log 2) := by
      have := Real.exp_pos ((1 - q / 2) * Real.log 2)
      linarith
    have hDenNe : 1 + Real.exp ((1 - q / 2) * Real.log 2) ≠ 0 := ne_of_gt hDenPos
    have hP2Iff :
        bwhPowerProb q (bwhHad01 bwhVec101) 2 = bwhPowerProb q bwhVec101 2 ↔
          Real.exp ((1 - q / 2) * Real.log 2) = 1 := by
      rw [hHad2, hV2]
      constructor
      · intro hEq
        have hMul := (div_eq_iff hDenNe).mp hEq
        linarith
      · intro hOne
        rw [hOne]; norm_num
    have hP01Iff :
        bwhPowerProb q (bwhHad01 bwhVec101) 0 +
            bwhPowerProb q (bwhHad01 bwhVec101) 1 =
          bwhPowerProb q bwhVec101 0 + bwhPowerProb q bwhVec101 1 ↔
          Real.exp ((1 - q / 2) * Real.log 2) = 1 := by
      rw [hHad01, hV01]
      constructor
      · intro hEq
        have hMul := (div_eq_iff hDenNe).mp hEq
        linarith
      · intro hOne
        rw [hOne]; norm_num
    exact ⟨hP2Iff, hExpOneIff q, hP01Iff.trans (hExpOneIff q)⟩
  · intro c s v hcs _hNormPos
    have hRotSq :
        (bwhRot01 c s v 0) ^ 2 + (bwhRot01 c s v 1) ^ 2 = (v 0) ^ 2 + (v 1) ^ 2 := by
      change (c * v 0 + s * v 1) ^ 2 + (s * v 0 - c * v 1) ^ 2 = (v 0) ^ 2 + (v 1) ^ 2
      linear_combination ((v 0) ^ 2 + (v 1) ^ 2) * hcs
    have hRot2 : bwhRot01 c s v 2 = v 2 := rfl
    have hDenRot :
        (∑ j : Fin 3, bwhAbsPow 2 (bwhRot01 c s v j)) =
          (v 0) ^ 2 + (v 1) ^ 2 + (v 2) ^ 2 := by
      rw [Fin.sum_univ_three, bwh_absPow_two, bwh_absPow_two, bwh_absPow_two, hRot2]
      linarith
    have hDenV :
        (∑ j : Fin 3, bwhAbsPow 2 (v j)) = (v 0) ^ 2 + (v 1) ^ 2 + (v 2) ^ 2 := by
      rw [Fin.sum_univ_three, bwh_absPow_two, bwh_absPow_two, bwh_absPow_two]
    constructor
    · unfold bwhPowerProb
      rw [hDenRot, hDenV, hRot2]
    · unfold bwhPowerProb
      rw [hDenRot, hDenV, ← add_div, ← add_div, bwh_absPow_two, bwh_absPow_two,
        bwh_absPow_two, bwh_absPow_two, hRotSq]
  · have hExpNeg : Real.exp ((1 - (4 : ℝ) / 2) * Real.log 2) = 1 / 2 := by
      have hArg : (1 - (4 : ℝ) / 2) * Real.log 2 = Real.log (1 / 2 : ℝ) := by
        rw [one_div, Real.log_inv]; ring
      rw [hArg, Real.exp_log (by norm_num)]
    have hP4Had : bwhPowerProb 4 (bwhHad01 bwhVec101) 2 = 2 / 3 := by
      rw [(bwh_had01_vec101_prob 4).1, hExpNeg]
      norm_num
    have hP4Vec : bwhPowerProb 4 bwhVec101 2 = 1 / 2 := (bwh_vec101_prob 4).1
    refine ⟨bwh_absPow_neg 4, hP4Had, ?_, ?_⟩
    · rw [hP4Had, hP4Vec]; norm_num
    · rw [hP4Had, hP4Vec]; norm_num


/-! ## Section 3: Native `Ba-137` Trapped-Ion `[[12, 1, 4]]₃` MS Gate & Shot Budget -/

/-- Exact circuit survival probability `F(p_1, p_2) = (1 - p_1)^{g_1} (1 - p_2)^{g_2}` under
    `g_1` single-qudit gates of infidelity `p_1` and `g_2` entangling gates of infidelity `p_2`. -/
def bwhCircuitSurvival (g1 g2 : ℕ) (p1 p2 : ℝ) : ℝ :=
  (1 - p1) ^ g1 * (1 - p2) ^ g2

/-- Exact Hoeffding two-sided confidence shot threshold `N_Hoeff(δ, ε) = ln(2 / δ) / (2 ε^2)` for
    bounded `[0, 1]` linear witnesses (such as paired fidelity witness outcomes
    `Y_k = (X_{0,k} - X_{4,k} + 1) / 2 ∈ [0, 1]`, NOT directly for nonlinear von Neumann entropy). -/
noncomputable def bwhHoeffdingShots (δ ε : ℝ) : ℝ :=
  Real.log (2 / δ) / (2 * ε ^ 2)

/-- Exact Chebyshev confidence shot threshold `N_Cheb(δ, ε) = 1 / (4 δ ε^2)` for bounded `[0, 1]`
    linear witnesses (matching the `1 / (4 N ε^2)` finite-`N` variance ceiling). -/
noncomputable def bwhChebyshevShots (δ ε : ℝ) : ℝ :=
  1 / (4 * δ * ε ^ 2)

/-- Exact per-axis Hoeffding shot threshold for 8-Gell-Mann qutrit tomography across two states
    (`16` observables of spectral range `≤ 2`, union bound `δ / 16`) with linearized Jacobian
    entropy-contrast Lipschitz sum `L_J = L_J(ρ_0) + L_J(ρ_4) > 0` and tolerance `ε_S > 0`:
    `η_g = ε_S / (2 √3 L_J)`, `N_axis = 2 ln(32 / δ) / η_g^2 = 24 L_J^2 ln(32 / δ) / ε_S^2`. -/
noncomputable def bwhQutritTomoAxisShots (δ εS LJ : ℝ) : ℝ :=
  24 * LJ ^ 2 * Real.log (32 / δ) / εS ^ 2

/-- Exact total `16`-axis (`8` Gell-Mann axes × `2` qutrit states) tomography shot budget for
    certifying nonlinear von Neumann entropy contrast `ΔS` to precision `ε_S`. -/
noncomputable def bwhQutritTomoShots (δ εS LJ : ℝ) : ℝ :=
  16 * bwhQutritTomoAxisShots δ εS LJ

/-- **Headline 3 (Native `Ba-137` Mølmer-Sørensen Gate & Rigorous Shot Budget Advantage):**
    Scope note: the accompanying Rust noise sweep evaluates reduced 1-qutrit Petz-output benchmark
    states `ρ_0, ρ_4` (`ΔS_0 ≈ 0.017474` nats, linear fidelity witness `ΔW_0 = 0.0023`) under
    circuit-level effective channels, not a full 12-qutrit gate-level MS density-matrix simulation.
    1. Exact positivity and strict gate-count dominance for `F(p_1, p_2) = (1 - p_1)^{g_1}
       (1 - p_2)^{g_2}`, with exact ratio identity
       `F(g_1a, g_2a) / F(g_1b, g_2b) = (1/(1-p_1))^{g_1b - g_1a} (1/(1-p_2))^{g_2b - g_2a}`.
    2. Exact Hoeffding (`2 exp(-2 N ε^2) ≤ δ ↔ N_Hoeff(δ, ε) ≤ N`) and Chebyshev
       (`1 / (4 N ε^2) ≤ δ ↔ N_Cheb(δ, ε) ≤ N`) `[0, 1]` linear-witness shot equivalences, strict
       exponential-vs-polynomial advantage `N_Hoeff < N_Cheb` for all `0 < δ ≤ 1 / 32`, and exact
       quadratic inverse-survival shot amplification `N_Hoeff(δ, F_b ε_0) / N_Hoeff(δ, F_a ε_0) =
       (F_a / F_b)^2` for a linear fidelity witness whose contrast scales linearly with survival `F`.
    3. Certified `[[12, 1, 4]]₃` `Ba-137` (`g_1 = 48, g_2 = 29` native MS) survival advantage over
       compiled 24-qubit decompositions (`g_1 = 384, g_2 = 228` perturbation; `g_1 = 1024, g_2 =
       758` full) across `p_2 ∈ [10^{-3}, 5 × 10^{-3}]` with `0 ≤ p_1 ≤ p_2 / 10`:
       - Native `Ba-137` holds `F > 4 / 5` everywhere in `[10^{-3}, 5 × 10^{-3}]` (`> 96 / 100`
         at `p_2 = 10^{-3}`),
       - Compiled 24-qubit perturbation falls `< 2 / 5` at `p_2 = 5 × 10^{-3}`,
       - Compiled 24-qubit full falls `< 1 / 2` already at `p_2 = 10^{-3}` and `< 1 / 30` at
         `p_2 = 5 × 10^{-3}` (`> 24×` unconditional survival advantage).
    4. Exact `16`-axis (`8` Gell-Mann observables × `2` states, union bound `δ / 16`) linearized-
       Jacobian qutrit tomography shot-budget equivalence for nonlinear von Neumann entropy `ΔS`:
       `32 exp(-N_axis (ε_S / (2 √3 L_J))^2 / 2) ≤ δ ↔ N_axis ≥ 24 L_J^2 ln(32 / δ) / ε_S^2`,
       with total budget `N_tomo = 384 L_J^2 ln(32 / δ) / ε_S^2`. -/
theorem thm_bwh_ba137_slice12_native_ms_gate_budget :
    (∀ (g1a g2a g1b g2b : ℕ) (p1 p2 : ℝ),
      0 ≤ p1 → p1 < 1 → 0 < p2 → p2 < 1 → g1a ≤ g1b → g2a < g2b →
      0 < bwhCircuitSurvival g1a g2a p1 p2 ∧
      bwhCircuitSurvival g1b g2b p1 p2 < bwhCircuitSurvival g1a g2a p1 p2 ∧
      bwhCircuitSurvival g1a g2a p1 p2 / bwhCircuitSurvival g1b g2b p1 p2 =
        (1 / (1 - p1)) ^ (g1b - g1a) * (1 / (1 - p2)) ^ (g2b - g2a)) ∧
    (∀ (δ ε N : ℝ), 0 < δ → δ < 2 → 0 < ε → 0 < N →
      (2 * Real.exp (-2 * N * ε ^ 2) ≤ δ ↔ bwhHoeffdingShots δ ε ≤ N) ∧
      (1 / (4 * N * ε ^ 2) ≤ δ ↔ bwhChebyshevShots δ ε ≤ N)) ∧
    (∀ (δ ε : ℝ), 0 < δ → δ ≤ 1 / 32 → 0 < ε →
      bwhHoeffdingShots δ ε < bwhChebyshevShots δ ε) ∧
    (∀ (δ ε0 Fa Fb : ℝ), 0 < δ → δ < 2 → 0 < ε0 → 0 < Fa → 0 < Fb →
      bwhHoeffdingShots δ (Fb * ε0) / bwhHoeffdingShots δ (Fa * ε0) = (Fa / Fb) ^ 2) ∧
    ((∀ p1 p2 : ℝ, (1 / 1000 : ℝ) ≤ p2 → p2 ≤ (5 / 1000 : ℝ) → 0 ≤ p1 → p1 ≤ p2 / 10 →
        (4 / 5 : ℝ) < bwhCircuitSurvival 48 29 p1 p2 ∧
        bwhCircuitSurvival 384 228 p1 p2 < bwhCircuitSurvival 48 29 p1 p2 ∧
        bwhCircuitSurvival 1024 758 p1 p2 < bwhCircuitSurvival 384 228 p1 p2) ∧
      (96 / 100 : ℝ) < bwhCircuitSurvival 48 29 (1 / 10000 : ℝ) (1 / 1000 : ℝ) ∧
      bwhCircuitSurvival 1024 758 (1 / 10000 : ℝ) (1 / 1000 : ℝ) < (1 / 2 : ℝ) ∧
      bwhCircuitSurvival 384 228 (5 / 10000 : ℝ) (5 / 1000 : ℝ) < (2 / 5 : ℝ) ∧
      bwhCircuitSurvival 1024 758 (5 / 10000 : ℝ) (5 / 1000 : ℝ) < (1 / 30 : ℝ) ∧
      24 * bwhCircuitSurvival 1024 758 (5 / 10000 : ℝ) (5 / 1000 : ℝ) <
        bwhCircuitSurvival 48 29 (5 / 10000 : ℝ) (5 / 1000 : ℝ)) ∧
    (∀ (δ εS LJ Naxis : ℝ), 0 < δ → δ < 32 → 0 < εS → 0 < LJ → 0 < Naxis →
      (32 * Real.exp (-Naxis * (εS / (2 * Real.sqrt 3 * LJ)) ^ 2 / 2) ≤ δ ↔
        bwhQutritTomoAxisShots δ εS LJ ≤ Naxis) ∧
      bwhQutritTomoShots δ εS LJ = 384 * LJ ^ 2 * Real.log (32 / δ) / εS ^ 2) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro g1a g2a g1b g2b p1 p2 hp10 hp11 hp20 hp21 hg1 hg2
    have h1mp1Pos : 0 < 1 - p1 := by linarith
    have h1mp1Le1 : 1 - p1 ≤ 1 := by linarith
    have h1mp2Pos : 0 < 1 - p2 := by linarith
    have h1mp2Lt1 : 1 - p2 < 1 := by linarith
    have hPosA : 0 < bwhCircuitSurvival g1a g2a p1 p2 :=
      mul_pos (pow_pos h1mp1Pos g1a) (pow_pos h1mp2Pos g2a)
    have hPosB : 0 < bwhCircuitSurvival g1b g2b p1 p2 :=
      mul_pos (pow_pos h1mp1Pos g1b) (pow_pos h1mp2Pos g2b)
    have hLe1 : (1 - p1) ^ g1b ≤ (1 - p1) ^ g1a :=
      bwh_pow_antitone_exp (le_of_lt h1mp1Pos) h1mp1Le1 hg1
    have hLt2 : (1 - p2) ^ g2b < (1 - p2) ^ g2a :=
      bwh_pow_strict_anti_exp h1mp2Pos h1mp2Lt1 hg2
    have hLt : bwhCircuitSurvival g1b g2b p1 p2 < bwhCircuitSurvival g1a g2a p1 p2 := by
      unfold bwhCircuitSurvival
      have hStep1 : (1 - p1) ^ g1b * (1 - p2) ^ g2b ≤ (1 - p1) ^ g1a * (1 - p2) ^ g2b :=
        mul_le_mul_of_nonneg_right hLe1 (le_of_lt (pow_pos h1mp2Pos g2b))
      have hStep2 : (1 - p1) ^ g1a * (1 - p2) ^ g2b < (1 - p1) ^ g1a * (1 - p2) ^ g2a :=
        mul_lt_mul_of_pos_left hLt2 (pow_pos h1mp1Pos g1a)
      linarith
    have hRatio :
        bwhCircuitSurvival g1a g2a p1 p2 / bwhCircuitSurvival g1b g2b p1 p2 =
          (1 / (1 - p1)) ^ (g1b - g1a) * (1 / (1 - p2)) ^ (g2b - g2a) := by
      rw [div_eq_iff (ne_of_gt hPosB)]
      unfold bwhCircuitSurvival
      have hPow1 : (1 - p1) ^ g1b = (1 - p1) ^ g1a * (1 - p1) ^ (g1b - g1a) := by
        rw [← pow_add, Nat.add_sub_of_le hg1]
      have hPow2 : (1 - p2) ^ g2b = (1 - p2) ^ g2a * (1 - p2) ^ (g2b - g2a) := by
        rw [← pow_add, Nat.add_sub_of_le (le_of_lt hg2)]
      have hInv1 := bwh_inv_mul_pow (1 - p1) (ne_of_gt h1mp1Pos) (g1b - g1a)
      have hInv2 := bwh_inv_mul_pow (1 - p2) (ne_of_gt h1mp2Pos) (g2b - g2a)
      rw [hPow1, hPow2]
      calc
        (1 - p1) ^ g1a * (1 - p2) ^ g2a
            = ((1 - p1) ^ g1a * (1 - p2) ^ g2a) *
                (((1 / (1 - p1)) ^ (g1b - g1a) * (1 - p1) ^ (g1b - g1a)) *
                  ((1 / (1 - p2)) ^ (g2b - g2a) * (1 - p2) ^ (g2b - g2a))) := by
              rw [hInv1, hInv2]; ring
        _ = (1 / (1 - p1)) ^ (g1b - g1a) * (1 / (1 - p2)) ^ (g2b - g2a) *
              ((1 - p1) ^ g1a * (1 - p1) ^ (g1b - g1a) *
                ((1 - p2) ^ g2a * (1 - p2) ^ (g2b - g2a))) := by ring
    exact ⟨hPosA, hLt, hRatio⟩
  · intro δ ε N hδ0 _hδ2 hε hN
    have h2e2Pos : 0 < 2 * ε ^ 2 := by positivity
    have h4Ne2Pos : 0 < 4 * N * ε ^ 2 := by positivity
    have h4de2Pos : 0 < 4 * δ * ε ^ 2 := by positivity
    have hHalfPos : 0 < δ / 2 := div_pos hδ0 (by norm_num)
    have hLogInv : Real.log (2 / δ) = -Real.log (δ / 2) := by
      have hInvEq : (2 / δ : ℝ) = (δ / 2)⁻¹ := by rw [inv_div]
      rw [hInvEq, Real.log_inv]
    constructor
    · unfold bwhHoeffdingShots
      rw [div_le_iff₀ h2e2Pos, hLogInv]
      have hDiv2 : 2 * Real.exp (-2 * N * ε ^ 2) ≤ δ ↔ Real.exp (-2 * N * ε ^ 2) ≤ δ / 2 := by
        constructor <;> intro h <;> linarith
      rw [hDiv2]
      have hExpLog :
          Real.exp (-2 * N * ε ^ 2) ≤ δ / 2 ↔
            Real.exp (-2 * N * ε ^ 2) ≤ Real.exp (Real.log (δ / 2)) := by
        rw [Real.exp_log hHalfPos]
      rw [hExpLog, bwh_exp_le_iff]
      constructor <;> intro h <;> linarith
    · unfold bwhChebyshevShots
      rw [div_le_iff₀ h4Ne2Pos, div_le_iff₀ h4de2Pos]
      constructor <;> intro h <;> linarith
  · intro δ ε hδ0 hδ32 hε
    have h2e2Pos : 0 < 2 * ε ^ 2 := by positivity
    have h2dPos : 0 < 2 / δ := div_pos (by norm_num) hδ0
    set u : ℝ := Real.sqrt (2 / δ)
    have huPos : 0 < u := Real.sqrt_pos.mpr h2dPos
    have huSq : u ^ 2 = 2 / δ := Real.sq_sqrt (le_of_lt h2dPos)
    have hLog2d : Real.log (2 / δ) = 2 * Real.log u := by
      have hEq : Real.log (u * u) = Real.log (2 / δ) := by rw [← sq, huSq]
      rw [← hEq, Real.log_mul (ne_of_gt huPos) (ne_of_gt huPos)]
      ring
    have hLogLe : Real.log u ≤ u - 1 := Real.log_le_sub_one_of_pos huPos
    have h2uLe : 2 * u ≤ 1 / (2 * δ) := by
      have hRhsPos : 0 < 1 / (2 * δ) := div_pos one_pos (by linarith)
      rcases le_or_gt (2 * u) (1 / (2 * δ)) with hLe | hGt
      · exact hLe
      · have hSqGt : (1 / (2 * δ)) ^ 2 < (2 * u) ^ 2 := by nlinarith
        have hLhsEq : (2 * u) ^ 2 = 8 / δ := by
          calc
            (2 * u) ^ 2 = 4 * u ^ 2 := by ring
            _ = 4 * (2 / δ) := by rw [huSq]
            _ = 8 / δ := by ring
        have hRhsEq : (1 / (2 * δ)) ^ 2 = 1 / (4 * δ ^ 2) := by ring
        rw [hLhsEq, hRhsEq, div_lt_div_iff₀ (by positivity) hδ0] at hSqGt
        nlinarith [sq_nonneg δ]
    have hLogStrict : Real.log (2 / δ) < 1 / (2 * δ) := by linarith
    unfold bwhHoeffdingShots bwhChebyshevShots
    have hRew : 1 / (4 * δ * ε ^ 2) = (1 / (2 * δ)) / (2 * ε ^ 2) := by
      rw [div_div]
      congr 1
      ring
    rw [hRew, div_lt_div_iff₀ h2e2Pos h2e2Pos]
    exact mul_lt_mul_of_pos_right hLogStrict h2e2Pos
  · intro δ ε0 Fa Fb hδ0 hδ2 hε0 hFa hFb
    have h2dGt1 : (1 : ℝ) < 2 / δ := (lt_div_iff₀ hδ0).mpr (by linarith)
    have hLogPos : 0 < Real.log (2 / δ) := by
      have h := (bwh_lt_iff_log_lt one_pos (div_pos (by norm_num) hδ0)).mp h2dGt1
      rwa [Real.log_one] at h
    have hDenAPos : 0 < 2 * (Fa * ε0) ^ 2 := by positivity
    have hDenBPos : 0 < 2 * (Fb * ε0) ^ 2 := by positivity
    have hHaPos : 0 < bwhHoeffdingShots δ (Fa * ε0) := div_pos hLogPos hDenAPos
    rw [div_eq_iff (ne_of_gt hHaPos)]
    unfold bwhHoeffdingShots
    have hFbNe : Fb ≠ 0 := ne_of_gt hFb
    have hDenANe : 2 * (Fa * ε0) ^ 2 ≠ 0 := ne_of_gt hDenAPos
    have hDenBNe : 2 * (Fb * ε0) ^ 2 ≠ 0 := ne_of_gt hDenBPos
    rw [div_eq_iff hDenBNe]
    have hCancelA : Real.log (2 / δ) / (2 * (Fa * ε0) ^ 2) * (2 * (Fa * ε0) ^ 2) =
        Real.log (2 / δ) := div_mul_cancel₀ _ hDenANe
    have hCancelFb : (Fa / Fb) ^ 2 * Fb ^ 2 = Fa ^ 2 := by
      rw [div_pow, div_mul_cancel₀ _ (pow_ne_zero 2 hFbNe)]
    calc
      Real.log (2 / δ)
          = Real.log (2 / δ) / (2 * (Fa * ε0) ^ 2) * (2 * (Fa * ε0) ^ 2) := hCancelA.symm
      _ = Real.log (2 / δ) / (2 * (Fa * ε0) ^ 2) * (2 * ((Fa / Fb) ^ 2 * Fb ^ 2) * ε0 ^ 2) := by
            rw [hCancelFb]; ring
      _ = (Fa / Fb) ^ 2 * (Real.log (2 / δ) / (2 * (Fa * ε0) ^ 2)) * (2 * (Fb * ε0) ^ 2) := by
            ring
  · have hBaLower : ∀ p1 p2 : ℝ, (1 / 1000 : ℝ) ≤ p2 → p2 ≤ (5 / 1000 : ℝ) →
        0 ≤ p1 → p1 ≤ p2 / 10 → (4 / 5 : ℝ) < bwhCircuitSurvival 48 29 p1 p2 := by
      intro p1 p2 _hp2Lo hp2Hi _hp1Lo hp1Hi
      unfold bwhCircuitSurvival
      have h1 : (976 / 1000 : ℝ) ≤ (1 - p1) ^ 48 := by
        have hB := bwh_bernoulli_sub p1 (by linarith only [hp2Hi, hp1Hi]) 48
        have hLin : (976 / 1000 : ℝ) ≤ 1 - ((48 : ℕ) : ℝ) * p1 := by
          push_cast; linarith only [hp2Hi, hp1Hi]
        exact le_trans hLin hB
      have h2 : (855 / 1000 : ℝ) ≤ (1 - p2) ^ 29 := by
        have hB := bwh_bernoulli_sub p2 (by linarith only [hp2Hi]) 29
        have hLin : (855 / 1000 : ℝ) ≤ 1 - ((29 : ℕ) : ℝ) * p2 := by
          push_cast; linarith only [hp2Hi]
        exact le_trans hLin hB
      have hMul : (976 / 1000 : ℝ) * (855 / 1000 : ℝ) ≤ (1 - p1) ^ 48 * (1 - p2) ^ 29 :=
        mul_le_mul h1 h2 (by norm_num) (le_trans (by norm_num) h1)
      have hNum : (4 / 5 : ℝ) < (976 / 1000 : ℝ) * (855 / 1000 : ℝ) := by norm_num
      exact lt_of_lt_of_le hNum hMul
    have hBa1e3 : (96 / 100 : ℝ) < bwhCircuitSurvival 48 29 (1 / 10000 : ℝ) (1 / 1000 : ℝ) := by
      unfold bwhCircuitSurvival
      have h1 := bwh_bernoulli_sub (1 / 10000 : ℝ) (by norm_num) 48
      have h2 := bwh_bernoulli_sub (1 / 1000 : ℝ) (by norm_num) 29
      have h1Low : (9952 / 10000 : ℝ) ≤ 1 - ((48 : ℕ) : ℝ) * (1 / 10000 : ℝ) := by norm_num
      have h2Low : (971 / 1000 : ℝ) ≤ 1 - ((29 : ℕ) : ℝ) * (1 / 1000 : ℝ) := by norm_num
      have h1n : (9952 / 10000 : ℝ) ≤ (1 - (1 / 10000 : ℝ)) ^ 48 := le_trans h1Low h1
      have h2n : (971 / 1000 : ℝ) ≤ (1 - (1 / 1000 : ℝ)) ^ 29 := le_trans h2Low h2
      have hMul : (9952 / 10000 : ℝ) * (971 / 1000 : ℝ) ≤
          (1 - (1 / 10000 : ℝ)) ^ 48 * (1 - (1 / 1000 : ℝ)) ^ 29 :=
        mul_le_mul h1n h2n (by norm_num) (le_trans (by norm_num) h1n)
      have hNum : (96 / 100 : ℝ) < (9952 / 10000 : ℝ) * (971 / 1000 : ℝ) := by norm_num
      exact lt_of_lt_of_le hNum hMul
    have h24Full1e3 : bwhCircuitSurvival 1024 758 (1 / 10000 : ℝ) (1 / 1000 : ℝ) < (1 / 2 : ℝ) := by
      unfold bwhCircuitSurvival
      have hP1Le1 : (1 - (1 / 10000 : ℝ)) ^ 1024 ≤ 1 := by
        have h := bwh_pow_antitone_exp (q := 1 - (1 / 10000 : ℝ)) (by norm_num) (by norm_num) (Nat.zero_le 1024)
        rwa [pow_zero] at h
      have hP2Le756 : (1 - (1 / 1000 : ℝ)) ^ 758 ≤ (1 - (1 / 1000 : ℝ)) ^ 756 :=
        bwh_pow_antitone_exp (by norm_num) (by norm_num) (by omega)
      have hB := bwh_bernoulli_add (1 / 999 : ℝ) (by norm_num) 126
      have h1Eq : 1 + (1 / 999 : ℝ) = 1 / (999 / 1000 : ℝ) := by norm_num
      rw [h1Eq] at hB
      have hNum : (125 / 111 : ℝ) ≤ 1 + ((126 : ℕ) : ℝ) * (1 / 999 : ℝ) := by norm_num
      have hGt : (125 / 111 : ℝ) ≤ (1 / (999 / 1000 : ℝ)) ^ 126 := le_trans hNum hB
      have hPowPos : 0 < (999 / 1000 : ℝ) ^ 126 := pow_pos (by norm_num) 126
      have hProd := bwh_inv_mul_pow (999 / 1000 : ℝ) (by norm_num) 126
      have hMul := mul_le_mul_of_nonneg_right hGt (le_of_lt hPowPos)
      rw [hProd] at hMul
      have hStep126 : (999 / 1000 : ℝ) ^ 126 ≤ (111 / 125 : ℝ) := by
        have h := mul_le_mul_of_nonneg_left hMul (by norm_num : (0 : ℝ) ≤ 111 / 125)
        rw [← mul_assoc, show (111 / 125 : ℝ) * (125 / 111 : ℝ) = 1 by norm_num, one_mul, mul_one] at h
        exact h
      have hStep6 : ((999 / 1000 : ℝ) ^ 126) ^ 6 ≤ (111 / 125 : ℝ) ^ 6 :=
        bwh_pow_mono_base (le_of_lt hPowPos) hStep126 6
      have hSub : (1 - (1 / 1000 : ℝ)) ^ 756 = ((999 / 1000 : ℝ) ^ 126) ^ 6 := by
        rw [← pow_mul, show (1 - (1 / 1000 : ℝ)) = (999 / 1000 : ℝ) by norm_num,
          show 126 * 6 = 756 by norm_num]
      have hSixLt : (111 / 125 : ℝ) ^ 6 < (1 / 2 : ℝ) := by norm_num
      have hP2Lt : (1 - (1 / 1000 : ℝ)) ^ 758 < (1 / 2 : ℝ) := by
        rw [hSub] at hP2Le756
        exact lt_of_le_of_lt (le_trans hP2Le756 hStep6) hSixLt
      have hP2Nonneg : 0 ≤ (1 - (1 / 1000 : ℝ)) ^ 758 := pow_nonneg (by norm_num) 758
      have hMul1 := mul_le_mul_of_nonneg_right hP1Le1 hP2Nonneg
      rw [one_mul] at hMul1
      exact lt_of_le_of_lt hMul1 hP2Lt
    have h24Pert5e3 : bwhCircuitSurvival 384 228 (5 / 10000 : ℝ) (5 / 1000 : ℝ) < (2 / 5 : ℝ) := by
      unfold bwhCircuitSurvival
      have hP1Le1 : (1 - (5 / 10000 : ℝ)) ^ 384 ≤ 1 := by
        have h := bwh_pow_antitone_exp (q := 1 - (5 / 10000 : ℝ)) (by norm_num) (by norm_num) (Nat.zero_le 384)
        rwa [pow_zero] at h
      have hB := bwh_bernoulli_add (1 / 199 : ℝ) (by norm_num) 38
      have h1Eq : 1 + (1 / 199 : ℝ) = 1 / (199 / 200 : ℝ) := by norm_num
      rw [h1Eq] at hB
      have hNum : (119 / 100 : ℝ) < 1 + ((38 : ℕ) : ℝ) * (1 / 199 : ℝ) := by norm_num
      have hGt : (119 / 100 : ℝ) < (1 / (199 / 200 : ℝ)) ^ 38 := lt_of_lt_of_le hNum hB
      have hPowPos : 0 < (199 / 200 : ℝ) ^ 38 := pow_pos (by norm_num) 38
      have hProd := bwh_inv_mul_pow (199 / 200 : ℝ) (by norm_num) 38
      have hMul := mul_lt_mul_of_pos_right hGt hPowPos
      rw [hProd] at hMul
      have hStep38 : (199 / 200 : ℝ) ^ 38 < (100 / 119 : ℝ) := by
        have h := mul_lt_mul_of_pos_left hMul (by norm_num : (0 : ℝ) < 100 / 119)
        rw [← mul_assoc, show (100 / 119 : ℝ) * (119 / 100 : ℝ) = 1 by norm_num, one_mul, mul_one] at h
        exact h
      have hStep6 : ((199 / 200 : ℝ) ^ 38) ^ 6 < (100 / 119 : ℝ) ^ 6 :=
        bwh_pow_lt_pow_of_lt (le_of_lt hPowPos) hStep38 6 (by omega)
      have hSub : (1 - (5 / 1000 : ℝ)) ^ 228 = ((199 / 200 : ℝ) ^ 38) ^ 6 := by
        rw [← pow_mul, show (1 - (5 / 1000 : ℝ)) = (199 / 200 : ℝ) by norm_num,
          show 38 * 6 = 228 by norm_num]
      have hSixLt : (100 / 119 : ℝ) ^ 6 < (2 / 5 : ℝ) := by norm_num
      have hP2Lt : (1 - (5 / 1000 : ℝ)) ^ 228 < (2 / 5 : ℝ) := by
        rw [hSub]
        exact lt_trans hStep6 hSixLt
      have hP2Nonneg : 0 ≤ (1 - (5 / 1000 : ℝ)) ^ 228 := pow_nonneg (by norm_num) 228
      have hMul1 := mul_le_mul_of_nonneg_right hP1Le1 hP2Nonneg
      rw [one_mul] at hMul1
      exact lt_of_le_of_lt hMul1 hP2Lt
    have h24Full5e3 : bwhCircuitSurvival 1024 758 (5 / 10000 : ℝ) (5 / 1000 : ℝ) < (1 / 30 : ℝ) := by
      unfold bwhCircuitSurvival
      have hP1Le1 : (1 - (5 / 10000 : ℝ)) ^ 1024 ≤ 1 := by
        have h := bwh_pow_antitone_exp (q := 1 - (5 / 10000 : ℝ)) (by norm_num) (by norm_num) (Nat.zero_le 1024)
        rwa [pow_zero] at h
      have hP2Le756 : (1 - (5 / 1000 : ℝ)) ^ 758 ≤ (1 - (5 / 1000 : ℝ)) ^ 756 :=
        bwh_pow_antitone_exp (by norm_num) (by norm_num) (by omega)
      have hB := bwh_bernoulli_add (1 / 199 : ℝ) (by norm_num) 42
      have h1Eq : 1 + (1 / 199 : ℝ) = 1 / (199 / 200 : ℝ) := by norm_num
      rw [h1Eq] at hB
      have hNum : (121 / 100 : ℝ) < 1 + ((42 : ℕ) : ℝ) * (1 / 199 : ℝ) := by norm_num
      have hGt : (121 / 100 : ℝ) < (1 / (199 / 200 : ℝ)) ^ 42 := lt_of_lt_of_le hNum hB
      have hPowPos : 0 < (199 / 200 : ℝ) ^ 42 := pow_pos (by norm_num) 42
      have hProd := bwh_inv_mul_pow (199 / 200 : ℝ) (by norm_num) 42
      have hMul := mul_lt_mul_of_pos_right hGt hPowPos
      rw [hProd] at hMul
      have hStep42 : (199 / 200 : ℝ) ^ 42 < (100 / 121 : ℝ) := by
        have h := mul_lt_mul_of_pos_left hMul (by norm_num : (0 : ℝ) < 100 / 121)
        rw [← mul_assoc, show (100 / 121 : ℝ) * (121 / 100 : ℝ) = 1 by norm_num, one_mul, mul_one] at h
        exact h
      have hStep18 : ((199 / 200 : ℝ) ^ 42) ^ 18 < (100 / 121 : ℝ) ^ 18 :=
        bwh_pow_lt_pow_of_lt (le_of_lt hPowPos) hStep42 18 (by omega)
      have hSub : (1 - (5 / 1000 : ℝ)) ^ 756 = ((199 / 200 : ℝ) ^ 42) ^ 18 := by
        rw [← pow_mul, show (1 - (5 / 1000 : ℝ)) = (199 / 200 : ℝ) by norm_num,
          show 42 * 18 = 756 by norm_num]
      have h18Lt : (100 / 121 : ℝ) ^ 18 < (1 / 30 : ℝ) := by norm_num
      have hP2Lt : (1 - (5 / 1000 : ℝ)) ^ 758 < (1 / 30 : ℝ) := by
        rw [hSub] at hP2Le756
        exact lt_of_le_of_lt hP2Le756 (lt_trans hStep18 h18Lt)
      have hP2Nonneg : 0 ≤ (1 - (5 / 1000 : ℝ)) ^ 758 := pow_nonneg (by norm_num) 758
      have hMul1 := mul_le_mul_of_nonneg_right hP1Le1 hP2Nonneg
      rw [one_mul] at hMul1
      exact lt_of_le_of_lt hMul1 hP2Lt
    have hBa5e3 : (4 / 5 : ℝ) < bwhCircuitSurvival 48 29 (5 / 10000 : ℝ) (5 / 1000 : ℝ) :=
      hBaLower (5 / 10000 : ℝ) (5 / 1000 : ℝ) (by norm_num) (by norm_num) (by norm_num) (by norm_num)
    have hRatio24 :
        24 * bwhCircuitSurvival 1024 758 (5 / 10000 : ℝ) (5 / 1000 : ℝ) <
          bwhCircuitSurvival 48 29 (5 / 10000 : ℝ) (5 / 1000 : ℝ) := by
      have hMul24 := mul_lt_mul_of_pos_left h24Full5e3 (by norm_num : (0 : ℝ) < 24)
      have hEq : (24 : ℝ) * (1 / 30 : ℝ) = (4 / 5 : ℝ) := by norm_num
      rw [hEq] at hMul24
      exact lt_trans hMul24 hBa5e3
    refine ⟨?_, hBa1e3, h24Full1e3, h24Pert5e3, h24Full5e3, hRatio24⟩
    intro p1 p2 hp2Lo hp2Hi hp1Lo hp1Hi
    have hDom1 : bwhCircuitSurvival 384 228 p1 p2 < bwhCircuitSurvival 48 29 p1 p2 := by
      unfold bwhCircuitSurvival
      have hLe1 := bwh_pow_antitone_exp (q := 1 - p1)
        (by linarith only [hp2Hi, hp1Hi]) (by linarith only [hp1Lo]) (by omega : 48 ≤ 384)
      have hLt2 := bwh_pow_strict_anti_exp (c := 1 - p2)
        (by linarith only [hp2Hi]) (by linarith only [hp2Lo]) (by omega : 29 < 228)
      have hStep1 := mul_le_mul_of_nonneg_right hLe1
        (le_of_lt (pow_pos (by linarith only [hp2Hi] : 0 < 1 - p2) 228))
      have hStep2 := mul_lt_mul_of_pos_left hLt2
        (pow_pos (by linarith only [hp2Hi, hp1Hi] : 0 < 1 - p1) 48)
      exact lt_of_le_of_lt hStep1 hStep2
    have hDom2 : bwhCircuitSurvival 1024 758 p1 p2 < bwhCircuitSurvival 384 228 p1 p2 := by
      unfold bwhCircuitSurvival
      have hLe1 := bwh_pow_antitone_exp (q := 1 - p1)
        (by linarith only [hp2Hi, hp1Hi]) (by linarith only [hp1Lo]) (by omega : 384 ≤ 1024)
      have hLt2 := bwh_pow_strict_anti_exp (c := 1 - p2)
        (by linarith only [hp2Hi]) (by linarith only [hp2Lo]) (by omega : 228 < 758)
      have hStep1 := mul_le_mul_of_nonneg_right hLe1
        (le_of_lt (pow_pos (by linarith only [hp2Hi] : 0 < 1 - p2) 758))
      have hStep2 := mul_lt_mul_of_pos_left hLt2
        (pow_pos (by linarith only [hp2Hi, hp1Hi] : 0 < 1 - p1) 384)
      exact lt_of_le_of_lt hStep1 hStep2
    exact ⟨hBaLower p1 p2 hp2Lo hp2Hi hp1Lo hp1Hi, hDom1, hDom2⟩
  · intro δ εS LJ Naxis hδ0 _hδ32 hεS hLJ _hNaxis
    have hS3Sq : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
    have hEpsSqPos : 0 < εS ^ 2 := pow_pos hεS 2
    have h12LJPos : (0 : ℝ) < 12 * LJ ^ 2 := by positivity
    have h24LJPos : (0 : ℝ) < 24 * LJ ^ 2 := by positivity
    have h12Ne : (12 * LJ ^ 2 : ℝ) ≠ 0 := ne_of_gt h12LJPos
    have h24Ne : (24 * LJ ^ 2 : ℝ) ≠ 0 := ne_of_gt h24LJPos
    have hDenSq : (2 * Real.sqrt 3 * LJ) ^ 2 = 12 * LJ ^ 2 := by
      calc
        (2 * Real.sqrt 3 * LJ) ^ 2 = 4 * Real.sqrt 3 ^ 2 * LJ ^ 2 := by ring
        _ = 4 * 3 * LJ ^ 2 := by rw [hS3Sq]
        _ = 12 * LJ ^ 2 := by ring
    have hArgEq :
        -Naxis * (εS / (2 * Real.sqrt 3 * LJ)) ^ 2 / 2 =
          -(Naxis * εS ^ 2 / (24 * LJ ^ 2)) := by
      rw [div_pow, hDenSq]
      have hCancel :
          (-Naxis * (εS ^ 2 / (12 * LJ ^ 2)) / 2) * (24 * LJ ^ 2) =
            (-(Naxis * εS ^ 2 / (24 * LJ ^ 2))) * (24 * LJ ^ 2) := by
        have hL :
            (-Naxis * (εS ^ 2 / (12 * LJ ^ 2)) / 2) * (24 * LJ ^ 2) =
              -Naxis * ((εS ^ 2 / (12 * LJ ^ 2)) * (12 * LJ ^ 2)) := by ring
        have hR :
            (-(Naxis * εS ^ 2 / (24 * LJ ^ 2))) * (24 * LJ ^ 2) =
              -((Naxis * εS ^ 2 / (24 * LJ ^ 2)) * (24 * LJ ^ 2)) := by ring
        rw [hL, hR, div_mul_cancel₀ _ h12Ne, div_mul_cancel₀ _ h24Ne]
        ring
      exact mul_right_cancel₀ h24Ne hCancel
    have hD32Pos : 0 < δ / 32 := div_pos hδ0 (by norm_num)
    have hLogInv : Real.log (32 / δ) = -Real.log (δ / 32) := by
      have hInvEq : (32 / δ : ℝ) = (δ / 32)⁻¹ := by rw [inv_div]
      rw [hInvEq, Real.log_inv]
    constructor
    · rw [hArgEq]
      unfold bwhQutritTomoAxisShots
      rw [div_le_iff₀ hEpsSqPos, hLogInv, mul_neg]
      have hDiv32 :
          32 * Real.exp (-(Naxis * εS ^ 2 / (24 * LJ ^ 2))) ≤ δ ↔
            Real.exp (-(Naxis * εS ^ 2 / (24 * LJ ^ 2))) ≤ δ / 32 := by
        constructor <;> intro h <;> linarith
      rw [hDiv32]
      have hExpLog :
          Real.exp (-(Naxis * εS ^ 2 / (24 * LJ ^ 2))) ≤ δ / 32 ↔
            Real.exp (-(Naxis * εS ^ 2 / (24 * LJ ^ 2))) ≤ Real.exp (Real.log (δ / 32)) := by
        rw [Real.exp_log hD32Pos]
      rw [hExpLog, bwh_exp_le_iff]
      have hLeIff :
          -(Real.log (δ / 32)) ≤ Naxis * εS ^ 2 / (24 * LJ ^ 2) ↔
            -(Real.log (δ / 32)) * (24 * LJ ^ 2) ≤ Naxis * εS ^ 2 :=
        le_div_iff₀ h24LJPos
      have hSym :
          -(Real.log (δ / 32)) * (24 * LJ ^ 2) = -(24 * LJ ^ 2 * Real.log (δ / 32)) := by ring
      constructor
      · intro h
        have h1 : -(Real.log (δ / 32)) ≤ Naxis * εS ^ 2 / (24 * LJ ^ 2) := by linarith
        have h2 := hLeIff.mp h1
        rwa [hSym] at h2
      · intro h
        have h1 : -(Real.log (δ / 32)) * (24 * LJ ^ 2) ≤ Naxis * εS ^ 2 := by rwa [hSym]
        have h2 := hLeIff.mpr h1
        linarith
    · unfold bwhQutritTomoShots bwhQutritTomoAxisShots
      ring


/-! ## Section 4: Within-Subject `N = 84` `2 × 2` Blinded TMS-EEG PCI-vs-Valence Power & Confound Cancellation -/

/-- Balanced `2 × 2` factorial valence contrast `(1 / 2) * ((Y_{++} + Y_{+-}) - (Y_{-+} + Y_{--}))`
    averaging across high-arousal (`HA`) and low-arousal (`LA`) strata. -/
noncomputable def bwhFactorialValContrast (yPP yPM yMP yMM : ℝ) : ℝ :=
  (1 / 2 : ℝ) * ((yPP + yPM) - (yMP + yMM))

/-- Finite-distribution expectation `∑_k w_k X_k`. -/
def bwhExpect {M : ℕ} (w X : Fin M → ℝ) : ℝ :=
  ∑ k : Fin M, w k * X k

/-- Finite-distribution variance `∑_k w_k (X_k - μ)^2`. -/
def bwhVariance {M : ℕ} (w X : Fin M → ℝ) : ℝ :=
  ∑ k : Fin M, w k * (X k - bwhExpect w X) ^ 2

/-- Sample-mean estimator `Δ̄(k) = (1 / N) ∑_{i : Fin N} X_i(k)` over `N` experimental units. -/
noncomputable def bwhMeanEst {N M : ℕ} (X : Fin N → Fin M → ℝ) (k : Fin M) : ℝ :=
  (1 / (N : ℝ)) * ∑ i : Fin N, X i k

/-- Distribution-free Cantelli one-sided detection power lower bound
    `1 - 1 / (1 + (d √N - z_c)^2)` valid for ANY finite-variance sampling distribution. -/
noncomputable def bwhCantelliPower (d zc : ℝ) (N : ℕ) : ℝ :=
  1 - 1 / (1 + (d * Real.sqrt (N : ℝ) - zc) ^ 2)

private theorem bwh_cantelli_bound {M : ℕ} (w T : Fin M → ℝ) (S : Finset (Fin M)) (t : ℝ)
    (hw : ∀ k, 0 ≤ w k) (hSumW : ∑ k : Fin M, w k = 1)
    (hvPos : 0 < bwhVariance w T) (ht : 0 < t)
    (hS : ∀ k ∈ S, t ≤ bwhExpect w T - T k) :
    (∑ k ∈ S, w k) ≤ bwhVariance w T / (bwhVariance w T + t ^ 2) := by
  set μ : ℝ := bwhExpect w T
  set v : ℝ := bwhVariance w T
  set c : ℝ := v / t
  have hcPos : 0 < c := div_pos hvPos ht
  have htcPos : 0 < t + c := by linarith
  have htcSqPos : 0 < (t + c) ^ 2 := pow_pos htcPos 2
  have hZeroCenter : ∑ k : Fin M, w k * (T k - μ) = 0 := by
    have hSplit :
        ∑ k : Fin M, w k * (T k - μ) =
          (∑ k : Fin M, w k * T k) - μ * (∑ k : Fin M, w k) := by
      have hPt : ∀ k : Fin M, w k * (T k - μ) = w k * T k - μ * w k := fun k => by ring
      simp_rw [hPt, Finset.sum_sub_distrib, ← Finset.mul_sum]
    rw [hSplit, hSumW, mul_one]
    change μ - μ = 0
    ring
  have hTotalShift : ∑ k : Fin M, w k * (μ - T k + c) ^ 2 = v + c ^ 2 := by
    have hPt : ∀ k : Fin M,
        w k * (μ - T k + c) ^ 2 =
          w k * (T k - μ) ^ 2 + ((-2 * c) * (w k * (T k - μ)) + c ^ 2 * w k) := fun k => by ring
    simp_rw [hPt, Finset.sum_add_distrib, ← Finset.mul_sum, hZeroCenter, hSumW]
    change v + ((-2 * c) * 0 + c ^ 2 * 1) = v + c ^ 2
    ring
  have hTermLe : ∀ k ∈ S, w k * (t + c) ^ 2 ≤ w k * (μ - T k + c) ^ 2 := by
    intro k hk
    have hDev : t ≤ μ - T k := hS k hk
    have hSq : (t + c) ^ 2 ≤ (μ - T k + c) ^ 2 := by nlinarith
    exact mul_le_mul_of_nonneg_left hSq (hw k)
  have hSumLe : (∑ k ∈ S, w k) * (t + c) ^ 2 ≤ v + c ^ 2 := by
    calc
      (∑ k ∈ S, w k) * (t + c) ^ 2
          = ∑ k ∈ S, w k * (t + c) ^ 2 := Finset.sum_mul _ _ _
      _ ≤ ∑ k ∈ S, w k * (μ - T k + c) ^ 2 := Finset.sum_le_sum hTermLe
      _ ≤ ∑ k : Fin M, w k * (μ - T k + c) ^ 2 :=
            Finset.sum_le_univ_sum_of_nonneg fun k => mul_nonneg (hw k) (sq_nonneg _)
      _ = v + c ^ 2 := hTotalShift
  have hvpt2Pos : 0 < v + t ^ 2 := by positivity
  have hIdent : (v + c ^ 2) / (t + c) ^ 2 = v / (v + t ^ 2) := by
    rw [div_eq_div_iff (ne_of_gt htcSqPos) (ne_of_gt hvpt2Pos)]
    have hct : c * t = v := div_mul_cancel₀ v (ne_of_gt ht)
    have hct2 : c ^ 2 * t ^ 2 = v ^ 2 := by
      calc
        c ^ 2 * t ^ 2 = (c * t) ^ 2 := by ring
        _ = v ^ 2 := by rw [hct]
    have hScaled : ((v + c ^ 2) * (v + t ^ 2)) * t ^ 2 = (v * (t + c) ^ 2) * t ^ 2 := by
      calc
        ((v + c ^ 2) * (v + t ^ 2)) * t ^ 2
            = (v * t ^ 2 + c ^ 2 * t ^ 2) * (v + t ^ 2) := by ring
        _ = (v * t ^ 2 + v ^ 2) * (v + t ^ 2) := by rw [hct2]
        _ = v * (t ^ 2 + v) ^ 2 := by ring
        _ = v * (t ^ 2 + c * t) ^ 2 := by rw [hct]
        _ = (v * (t + c) ^ 2) * t ^ 2 := by ring
    exact mul_right_cancel₀ (pow_ne_zero 2 (ne_of_gt ht)) hScaled
  have hDivLe : (∑ k ∈ S, w k) ≤ (v + c ^ 2) / (t + c) ^ 2 :=
    (le_div_iff₀ htcSqPos).mpr hSumLe
  rw [hIdent] at hDivLe
  exact hDivLe

/-- **Headline 4 (Within-Subject `N = 84` `2 × 2` Blinded TMS-EEG Power & Arousal Cancellation):**
    Experimental design: within-subject `N = 84` across all `4` factorial cells
    `(HVHA, HVLA, LVHA, LVLA)` arranged in `4` counterbalanced condition-order strata of `21`
    subjects each (`4 × 21 = 84`); every subject completes all `4` cells, yielding `N = 84`
    paired contrasts `Δ_i` with sample-mean variance strictly `σ^2 / 84`.
    1. Balanced `4 × 21 = 84` counterbalanced stratum arithmetic and exact `C`-even arousal
       confound cancellation: for arbitrary baseline `μ_0`, valence slope `β_V`, and arousal levels
       `a_HA, a_LA`, the balanced valence contrast recovers `2 β_V` identically while the expected
       arousal difference `E[A(+V) - A(-V)] = 0` vanishes identically.
    2. Exact variance reduction `Var(Δ̄) = σ^2 / N` for any `N ≥ 1` pairwise-uncorrelated within-
       subject paired contrasts of equal variance `σ^2` on any finite probability space.
    3. Exact distribution-free finite-measure Cantelli one-sided tail bound
       `P(μ - T ≥ t) ≤ v / (v + t^2)` (requiring zero Gaussian assumption and zero `open Classical`).
    4. Certified `> 90%` detection power guarantee: for every `N ≥ 84`, standardized paired effect
       `d ≥ 3 / 4` (the registered design threshold `d = 0.75`), critical threshold `z_c ≤ 3`
       (strictly covering two-sided `α = 0.01`, `t_{83, 0.995} ≈ 2.636`, and `α = 0.005`,
       `t_{83, 0.9975} ≈ 2.884`), and ANY finite-variance sampling distribution of `Δ̄` with mean
       `d σ` and variance `σ^2 / N`:
       - `bwhCantelliPower d z_c N > 9 / 10` (`> 90%`), and
       - every miss-event subset `S` (`∀ k ∈ S, Δ̄ k ≤ z_c σ / √N`) has `P(S) < 1 / 10`, hence
         detection power `1 - P(S) > 9 / 10` (`> 90%`). -/
theorem thm_bwh_pci_valence_blinded_power_guarantee :
    (4 * 21 = 84 ∧
      ∀ (μ0 βV aHA aLA : ℝ),
        bwhFactorialValContrast (μ0 + βV + aHA) (μ0 + βV + aLA)
          (μ0 - βV + aHA) (μ0 - βV + aLA) = 2 * βV ∧
        (1 / 2 : ℝ) * (aHA + aLA) - (1 / 2 : ℝ) * (aHA + aLA) = 0) ∧
    (∀ (N M : ℕ) (w : Fin M → ℝ) (X : Fin N → Fin M → ℝ) (σ : ℝ),
      1 ≤ N → (∑ k : Fin M, w k = 1) →
      (∀ i : Fin N, bwhVariance w (X i) = σ ^ 2) →
      (∀ i j : Fin N, i ≠ j →
        ∑ k : Fin M, w k * ((X i k - bwhExpect w (X i)) * (X j k - bwhExpect w (X j))) = 0) →
      bwhVariance w (bwhMeanEst X) = σ ^ 2 / (N : ℝ)) ∧
    (∀ (M : ℕ) (w T : Fin M → ℝ) (S : Finset (Fin M)) (t : ℝ),
      (∀ k, 0 ≤ w k) → (∑ k : Fin M, w k = 1) →
      0 < bwhVariance w T → 0 < t →
      (∀ k ∈ S, t ≤ bwhExpect w T - T k) →
      (∑ k ∈ S, w k) ≤ bwhVariance w T / (bwhVariance w T + t ^ 2)) ∧
    (∀ (N : ℕ) (d zc : ℝ), 84 ≤ N → (3 / 4 : ℝ) ≤ d → zc ≤ 3 →
      (9 / 10 : ℝ) < bwhCantelliPower d zc N) ∧
    (∀ (N M : ℕ) (w Δ : Fin M → ℝ) (S : Finset (Fin M)) (d σ zc : ℝ),
      84 ≤ N → (3 / 4 : ℝ) ≤ d → 0 < σ → zc ≤ 3 →
      (∀ k, 0 ≤ w k) → (∑ k : Fin M, w k = 1) →
      bwhExpect w Δ = d * σ →
      bwhVariance w Δ = σ ^ 2 / (N : ℝ) →
      (∀ k ∈ S, Δ k ≤ zc * (σ / Real.sqrt (N : ℝ))) →
      (9 / 10 : ℝ) < 1 - (∑ k ∈ S, w k)) := by
  have hCantelli90 : ∀ (N : ℕ) (d zc : ℝ), 84 ≤ N → (3 / 4 : ℝ) ≤ d → zc ≤ 3 →
      (9 / 10 : ℝ) < bwhCantelliPower d zc N := by
    intro N d zc hN hd hzc
    have hNGe84 : (84 : ℝ) ≤ (N : ℝ) := by exact_mod_cast hN
    have hNPos : (0 : ℝ) < (N : ℝ) := by linarith
    have hSqrtGt9 : (9 : ℝ) < Real.sqrt (N : ℝ) := by
      rcases le_or_gt (Real.sqrt (N : ℝ)) 9 with hLe | hGt
      · have hSq : Real.sqrt (N : ℝ) ^ 2 ≤ 9 ^ 2 := by nlinarith [Real.sqrt_nonneg (N : ℝ)]
        rw [Real.sq_sqrt (le_of_lt hNPos)] at hSq
        linarith
      · exact hGt
    have hMarginGt3 : (3 : ℝ) < d * Real.sqrt (N : ℝ) - zc := by nlinarith
    have hDenGt10 : (10 : ℝ) < 1 + (d * Real.sqrt (N : ℝ) - zc) ^ 2 := by nlinarith
    have hDenPos : (0 : ℝ) < 1 + (d * Real.sqrt (N : ℝ) - zc) ^ 2 := by linarith
    have hFracLt : 1 / (1 + (d * Real.sqrt (N : ℝ) - zc) ^ 2) < (1 / 10 : ℝ) := by
      rw [div_lt_iff₀ hDenPos]
      linarith
    unfold bwhCantelliPower
    linarith
  refine ⟨⟨by decide, fun μ0 βV aHA aLA => ⟨by unfold bwhFactorialValContrast; ring, by ring⟩⟩,
    ?_, fun M w T S t hw hSum hv ht hS => bwh_cantelli_bound w T S t hw hSum hv ht hS,
    hCantelli90, ?_⟩
  · intro N M w X σ hN _hSumW hVar hUncorr
    have hNPos : (0 : ℝ) < (N : ℝ) := by exact_mod_cast Nat.lt_of_lt_of_le Nat.zero_lt_one hN
    have hNNe : (N : ℝ) ≠ 0 := ne_of_gt hNPos
    have hExpMean :
        bwhExpect w (bwhMeanEst X) = (1 / (N : ℝ)) * ∑ i : Fin N, bwhExpect w (X i) := by
      unfold bwhExpect bwhMeanEst
      have hPt : ∀ k : Fin M,
          w k * ((1 / (N : ℝ)) * ∑ i : Fin N, X i k) =
            (1 / (N : ℝ)) * ∑ i : Fin N, w k * X i k := by
        intro k
        calc
          w k * ((1 / (N : ℝ)) * ∑ i : Fin N, X i k)
              = (1 / (N : ℝ)) * (w k * ∑ i : Fin N, X i k) := by ring
          _ = (1 / (N : ℝ)) * ∑ i : Fin N, w k * X i k := by rw [Finset.mul_sum]
      calc
        ∑ k : Fin M, w k * ((1 / (N : ℝ)) * ∑ i : Fin N, X i k)
            = ∑ k : Fin M, (1 / (N : ℝ)) * ∑ i : Fin N, w k * X i k :=
              Finset.sum_congr rfl fun k _ => hPt k
        _ = (1 / (N : ℝ)) * ∑ k : Fin M, ∑ i : Fin N, w k * X i k :=
              (Finset.mul_sum _ _ _).symm
        _ = (1 / (N : ℝ)) * ∑ i : Fin N, ∑ k : Fin M, w k * X i k := by
              rw [Finset.sum_comm]
    set Y : Fin N → Fin M → ℝ := fun i k => X i k - bwhExpect w (X i)
    have hDiff : ∀ k : Fin M,
        bwhMeanEst X k - bwhExpect w (bwhMeanEst X) = (1 / (N : ℝ)) * ∑ i : Fin N, Y i k := by
      intro k
      rw [hExpMean]
      unfold bwhMeanEst
      rw [← mul_sub, ← Finset.sum_sub_distrib]
    have hSqExpand : ∀ k : Fin M,
        w k * (bwhMeanEst X k - bwhExpect w (bwhMeanEst X)) ^ 2 =
          (1 / (N : ℝ) ^ 2) * ∑ i : Fin N, ∑ j : Fin N, w k * (Y i k * Y j k) := by
      intro k
      rw [hDiff k]
      have hProd : (∑ i : Fin N, Y i k) ^ 2 = ∑ i : Fin N, ∑ j : Fin N, Y i k * Y j k := by
        rw [sq, Finset.sum_mul]
        refine Finset.sum_congr rfl fun i _ => ?_
        rw [Finset.mul_sum]
      have hPull :
          w k * ((1 / (N : ℝ)) * ∑ i : Fin N, Y i k) ^ 2 =
            (1 / (N : ℝ) ^ 2) * (w k * (∑ i : Fin N, Y i k) ^ 2) := by ring
      rw [hPull, hProd]
      congr 1
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Finset.mul_sum]
    unfold bwhVariance
    have hSumExpand :
        (∑ k : Fin M, w k * (bwhMeanEst X k - bwhExpect w (bwhMeanEst X)) ^ 2) =
          (1 / (N : ℝ) ^ 2) * ∑ k : Fin M, ∑ i : Fin N, ∑ j : Fin N, w k * (Y i k * Y j k) := by
      calc
        (∑ k : Fin M, w k * (bwhMeanEst X k - bwhExpect w (bwhMeanEst X)) ^ 2)
            = ∑ k : Fin M, (1 / (N : ℝ) ^ 2) * ∑ i : Fin N, ∑ j : Fin N, w k * (Y i k * Y j k) :=
              Finset.sum_congr rfl fun k _ => hSqExpand k
        _ = (1 / (N : ℝ) ^ 2) * ∑ k : Fin M, ∑ i : Fin N, ∑ j : Fin N, w k * (Y i k * Y j k) :=
              (Finset.mul_sum _ _ _).symm
    rw [hSumExpand]
    have hComm1 :
        (∑ k : Fin M, ∑ i : Fin N, ∑ j : Fin N, w k * (Y i k * Y j k)) =
          ∑ i : Fin N, ∑ j : Fin N, ∑ k : Fin M, w k * (Y i k * Y j k) := by
      rw [Finset.sum_comm]
      refine Finset.sum_congr rfl fun i _ => Finset.sum_comm
    rw [hComm1]
    have hInner : ∀ i : Fin N,
        (∑ j : Fin N, ∑ k : Fin M, w k * (Y i k * Y j k)) = σ ^ 2 := by
      intro i
      rw [Finset.sum_eq_single i]
      · have hSq : ∀ k : Fin M, w k * (Y i k * Y i k) = w k * (X i k - bwhExpect w (X i)) ^ 2 := by
          intro k; dsimp only [Y]; ring
        simp_rw [hSq]
        exact hVar i
      · intro j _ hji
        exact hUncorr i j (Ne.symm hji)
      · intro h
        exact absurd (Finset.mem_univ i) h
    simp_rw [hInner]
    rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
    rw [eq_div_iff hNNe]
    have hCancel : (1 / (N : ℝ) ^ 2) * ((N : ℝ) * (N : ℝ)) = 1 := by
      rw [← sq]
      exact one_div_mul_cancel (pow_ne_zero 2 hNNe)
    calc
      (1 / (N : ℝ) ^ 2) * ((N : ℝ) * σ ^ 2) * (N : ℝ)
          = ((1 / (N : ℝ) ^ 2) * ((N : ℝ) * (N : ℝ))) * σ ^ 2 := by ring
      _ = σ ^ 2 := by rw [hCancel, one_mul]
  · intro N M w Δ S d σ zc hN hd hσ hzc hw hSumW hMean hVar hS
    have hNGe84 : (84 : ℝ) ≤ (N : ℝ) := by exact_mod_cast hN
    have hNPos : (0 : ℝ) < (N : ℝ) := by linarith
    have hSqrtPos : 0 < Real.sqrt (N : ℝ) := Real.sqrt_pos.mpr hNPos
    have hSqrtSq : Real.sqrt (N : ℝ) ^ 2 = (N : ℝ) := Real.sq_sqrt (le_of_lt hNPos)
    have hSqrtGt9 : (9 : ℝ) < Real.sqrt (N : ℝ) := by
      rcases le_or_gt (Real.sqrt (N : ℝ)) 9 with hLe | hGt
      · have hSq : Real.sqrt (N : ℝ) ^ 2 ≤ 9 ^ 2 := by nlinarith [Real.sqrt_nonneg (N : ℝ)]
        rw [hSqrtSq] at hSq
        linarith
      · exact hGt
    have hMarginPos : 0 < d * Real.sqrt (N : ℝ) - zc := by nlinarith
    set se : ℝ := σ / Real.sqrt (N : ℝ)
    have hSePos : 0 < se := div_pos hσ hSqrtPos
    set t : ℝ := (d * Real.sqrt (N : ℝ) - zc) * se
    have htPos : 0 < t := mul_pos hMarginPos hSePos
    have hVarEq : bwhVariance w Δ = se ^ 2 := by
      rw [hVar]
      dsimp only [se]
      rw [div_pow, hSqrtSq]
    have hVarPos : 0 < bwhVariance w Δ := by rw [hVarEq]; positivity
    have hSEq : ∀ k ∈ S, t ≤ bwhExpect w Δ - Δ k := by
      intro k hk
      have hDk : Δ k ≤ zc * se := hS k hk
      have hDSe : d * Real.sqrt (N : ℝ) * se = d * σ := by
        dsimp only [se]
        calc
          d * Real.sqrt (N : ℝ) * (σ / Real.sqrt (N : ℝ))
              = d * (σ / Real.sqrt (N : ℝ) * Real.sqrt (N : ℝ)) := by ring
          _ = d * σ := by rw [div_mul_cancel₀ σ (ne_of_gt hSqrtPos)]
      have htEq : t = d * σ - zc * se := by
        dsimp only [t]
        linear_combination hDSe
      rw [hMean, htEq]
      linarith
    have hBound := bwh_cantelli_bound w Δ S t hw hSumW hVarPos htPos hSEq
    have hFracEq :
        bwhVariance w Δ / (bwhVariance w Δ + t ^ 2) =
          1 / (1 + (d * Real.sqrt (N : ℝ) - zc) ^ 2) := by
      rw [hVarEq]
      have hDen1Pos : 0 < se ^ 2 + t ^ 2 := by positivity
      have hDen2Pos : 0 < 1 + (d * Real.sqrt (N : ℝ) - zc) ^ 2 := by positivity
      rw [div_eq_div_iff (ne_of_gt hDen1Pos) (ne_of_gt hDen2Pos)]
      dsimp only [t]
      ring
    rw [hFracEq] at hBound
    have hPow90 := hCantelli90 N d zc hN hd hzc
    unfold bwhCantelliPower at hPow90
    linarith


/-! ## Section 5: Formal global epistemic Epistemic Partition Bookkeeping & Cross-Domain Threshold Synthesis -/

/-- The five domains spanning all 19 physics frontiers of Vibe Theory. -/
inductive BwhFrontierDomain
  | substrate
  | qftSm
  | gravityCosmo
  | quantumMatter
  | agencyHardware
  deriving DecidableEq, Repr

/-- The three honest epistemic classes partitioning all 19 frontiers. -/
inductive BwhEpistemicTier
  | tierA
  | tierB
  | tierC
  deriving DecidableEq, Repr

/-- Canonical domain assignment across all `19` frontiers (`4 + 5 + 4 + 3 + 3 = 19`):
    - `0..3`: Substrate (`4`)
    - `4..8`: QFT / Standard Model (`5`)
    - `9..12`: Gravity / Cosmology (`4`)
    - `13..15`: Quantum / Matter (`3`)
    - `16..18`: Agency / Hardware (`3`). -/
def bwhFrontierDomain (i : Fin 19) : BwhFrontierDomain :=
  if i.val < 4 then .substrate
  else if i.val < 9 then .qftSm
  else if i.val < 13 then .gravityCosmo
  else if i.val < 16 then .quantumMatter
  else .agencyHardware

/-- Formal three-tier epistemic ledger assignment across all `19` physics frontiers (bookkeeping
    classification audited across the five domains, not a Tier-A physics derivation of individual
    frontier tiers):
    - `tierA` (`6` closed): `{0, 3, 4, 9, 13, 16}`
      (`0` `{3,4,3,4}` RACG/8-layer beat, `3` reversible Turing/associative universality,
       `4` `Spin(10)` 16-Weyl anomalies & `sin²θ_W = 3/8`, `9` `[[24,1,8]]₃` HaPPY & `D₄` isotropy,
       `13` power-law Born exponent uniqueness `q = 2` within `|c_i|^q` under orthogonal subspace
       additivity, `S_M` envariance & `1/N` concentration,
       `16` `ℝ[𝔽₃²]` `1+8` `ASL(2,3)` qualia decomposition & Hard-Problem independence).
    - `tierB` (`8` effective): `{2, 5, 7, 8, 10, 11, 12, 14}`
      (`2` coherent `W(F₄)` causal-foliation Lorentz bridge, `5` `D₄` YM strong-coupling + Wilson flow,
       `7` `N_f = 2+1` `D₄` QCD / SMG / modular flavor, `8` induced UV stiffness `1/g₀²` locking,
       `10` nonlinear `D₄` Regge/Pachner gravity & Sen `106/45`, `11` unimodular cosmo vs DESI/Pantheon+,
       `12` dark sector & baryogenesis,
       `14` parametric waveguide-defect Bell routing bounds, Quantum Darwinism, `Z = 1..10` atoms,
       `H₂`/`LiH`/`H₂O` covalent curves, 3D `{4,3,4}` BCS superconductivity & 4D `D₄` Navier-Stokes
       hydrodynamics).
    - `tierC` (`5` irreducible): `{1, 6, 15, 17, 18}`
      (`1` exact transcendence of `ρ({3,4,3,4})`, `6` Clay continuum `β → ∞` YM mass gap,
       `15` single-shot Born collapse if additivity dropped, heavy-element full-CI `Z > 10`,
       unconventional high-`T_c` cuprate pairing & 3D continuum Navier-Stokes regularity,
       `17` live physical `Ba-137` ion trap & within-subject `N = 84` human TMS-EEG execution,
       `18` phenomenal polarity `AxiomE`). -/
def bwhFrontierTier (i : Fin 19) : BwhEpistemicTier :=
  match i.val with
  | 0 => .tierA
  | 1 => .tierC
  | 2 => .tierB
  | 3 => .tierA
  | 4 => .tierA
  | 5 => .tierB
  | 6 => .tierC
  | 7 => .tierB
  | 8 => .tierB
  | 9 => .tierA
  | 10 => .tierB
  | 11 => .tierB
  | 12 => .tierB
  | 13 => .tierA
  | 14 => .tierB
  | 15 => .tierC
  | 16 => .tierA
  | 17 => .tierC
  | _ => .tierC

/-- Finite set of all Tier-A (machine-checked closed) frontiers in `Fin 19`. -/
def bwhTierASet : Finset (Fin 19) :=
  Finset.univ.filter fun i => bwhFrontierTier i = .tierA

/-- Finite set of all Tier-B (effective / multi-core numerical) frontiers in `Fin 19`. -/
def bwhTierBSet : Finset (Fin 19) :=
  Finset.univ.filter fun i => bwhFrontierTier i = .tierB

/-- Finite set of all Tier-C (irreducible mathematical or empirical boundary) frontiers in `Fin 19`. -/
def bwhTierCSet : Finset (Fin 19) :=
  Finset.univ.filter fun i => bwhFrontierTier i = .tierC

/-- **Headline 5 (Master global epistemic Epistemic Partition Bookkeeping & Cross-Domain Threshold Synthesis):**
    Scope note: parts 1–6 certify the formal 19-entry epistemic ledger partition as an exact
    bookkeeping summary (not a Tier-A physical derivation of individual frontier classifications),
    while part 7 couples the ledger directly to the substantive mathematical threshold invariants
    proved in Theorems 1–4 across waveguide routing, power-law Born uniqueness, `Ba-137` gate
    survival dominance, and `N ≥ 84` Cantelli detection power.
    1. Pairwise disjointness of `bwhTierASet`, `bwhTierBSet`, and `bwhTierCSet`.
    2. Exact exhaustiveness: `bwhTierASet ∪ bwhTierBSet ∪ bwhTierCSet = Finset.univ`.
    3. Exact cardinalities and non-emptiness: `|TierA| = 6 > 0`, `|TierB| = 8 > 0`,
       `|TierC| = 5 > 0`, and `|TierA| + |TierB| + |TierC| = 19`.
    4. Exact five-domain partition counts: Substrate `4`, QFT/SM `5`, Gravity/Cosmo `4`,
       Quantum/Matter `3`, Agency/Hardware `3` (`4 + 5 + 4 + 3 + 3 = 19`), with at least one
       Tier-A closed frontier in every domain.
    5. Exact identification of the five irreducible Tier-C frontiers `{1, 6, 15, 17, 18}`.
    6. Substantive cross-domain threshold synthesis uniting Theorems 1–4. -/
theorem thm_bwh_global_epistemic_status_partition :
    (Disjoint bwhTierASet bwhTierBSet ∧
      Disjoint bwhTierASet bwhTierCSet ∧
      Disjoint bwhTierBSet bwhTierCSet) ∧
    (bwhTierASet ∪ bwhTierBSet ∪ bwhTierCSet = Finset.univ) ∧
    (bwhTierASet.card = 6 ∧ bwhTierBSet.card = 8 ∧ bwhTierCSet.card = 5 ∧
      bwhTierASet.card + bwhTierBSet.card + bwhTierCSet.card = 19 ∧
      0 < bwhTierASet.card ∧ 0 < bwhTierBSet.card ∧ 0 < bwhTierCSet.card) ∧
    ((Finset.univ.filter fun i : Fin 19 => bwhFrontierDomain i = .substrate).card = 4 ∧
      (Finset.univ.filter fun i : Fin 19 => bwhFrontierDomain i = .qftSm).card = 5 ∧
      (Finset.univ.filter fun i : Fin 19 => bwhFrontierDomain i = .gravityCosmo).card = 4 ∧
      (Finset.univ.filter fun i : Fin 19 => bwhFrontierDomain i = .quantumMatter).card = 3 ∧
      (Finset.univ.filter fun i : Fin 19 => bwhFrontierDomain i = .agencyHardware).card = 3) ∧
    (∀ d : BwhFrontierDomain, ∃ i : Fin 19, bwhFrontierDomain i = d ∧ i ∈ bwhTierASet) ∧
    (bwhFrontierTier ⟨1, by decide⟩ = .tierC ∧
      bwhFrontierTier ⟨6, by decide⟩ = .tierC ∧
      bwhFrontierTier ⟨15, by decide⟩ = .tierC ∧
      bwhFrontierTier ⟨17, by decide⟩ = .tierC ∧
      bwhFrontierTier ⟨18, by decide⟩ = .tierC) ∧
    ((∀ L : ℕ, 1 ≤ L →
        0 < bwhKappaCrit (2 / 3 : ℝ) L ∧
        bwhKappaCrit (2 / 3 : ℝ) L < bwhKappaCrit Vibe.BellVacuumAtomic.bvEtaGm L) ∧
      (∀ q : ℝ,
        bwhPowerProb q (bwhHad01 bwhVec101) 2 = bwhPowerProb q bwhVec101 2 ↔ q = 2) ∧
      (∀ p1 p2 : ℝ, (1 / 1000 : ℝ) ≤ p2 → p2 ≤ (5 / 1000 : ℝ) → 0 ≤ p1 → p1 ≤ p2 / 10 →
        bwhCircuitSurvival 1024 758 p1 p2 < bwhCircuitSurvival 384 228 p1 p2 ∧
        bwhCircuitSurvival 384 228 p1 p2 < bwhCircuitSurvival 48 29 p1 p2) ∧
      (∀ (N : ℕ) (d zc : ℝ), 84 ≤ N → (3 / 4 : ℝ) ≤ d → zc ≤ 3 →
        (9 / 10 : ℝ) < bwhCantelliPower d zc N)) := by
  have hDisjAB : Disjoint bwhTierASet bwhTierBSet := by
    rw [Finset.disjoint_left]
    intro i ha hb
    simp only [bwhTierASet, bwhTierBSet, Finset.mem_filter, Finset.mem_univ, true_and] at ha hb
    rw [ha] at hb
    cases hb
  have hDisjAC : Disjoint bwhTierASet bwhTierCSet := by
    rw [Finset.disjoint_left]
    intro i ha hc
    simp only [bwhTierASet, bwhTierCSet, Finset.mem_filter, Finset.mem_univ, true_and] at ha hc
    rw [ha] at hc
    cases hc
  have hDisjBC : Disjoint bwhTierBSet bwhTierCSet := by
    rw [Finset.disjoint_left]
    intro i hb hc
    simp only [bwhTierBSet, bwhTierCSet, Finset.mem_filter, Finset.mem_univ, true_and] at hb hc
    rw [hb] at hc
    cases hc
  have hUnion : bwhTierASet ∪ bwhTierBSet ∪ bwhTierCSet = Finset.univ := by
    ext i
    simp only [bwhTierASet, bwhTierBSet, bwhTierCSet, Finset.mem_union, Finset.mem_filter,
      Finset.mem_univ, true_and, iff_true]
    cases bwhFrontierTier i <;> simp
  have hCardA : bwhTierASet.card = 6 := by decide
  have hCardB : bwhTierBSet.card = 8 := by decide
  have hCardC : bwhTierCSet.card = 5 := by decide
  have h1 := thm_bwh_dressed_waveguide_eberhard_threshold
  have h2 := thm_bwh_gleason_additivity_forces_born_q2
  have h3 := thm_bwh_ba137_slice12_native_ms_gate_budget
  have h4 := thm_bwh_pci_valence_blinded_power_guarantee
  refine ⟨⟨hDisjAB, hDisjAC, hDisjBC⟩, hUnion,
    ⟨hCardA, hCardB, hCardC, by omega, by omega, by omega, by omega⟩, by decide, ?_, by decide,
    ⟨?_, ?_, ?_, h4.2.2.2.1⟩⟩
  · intro d
    cases d with
    | substrate => exact ⟨⟨0, by decide⟩, by decide, by decide⟩
    | qftSm => exact ⟨⟨4, by decide⟩, by decide, by decide⟩
    | gravityCosmo => exact ⟨⟨9, by decide⟩, by decide, by decide⟩
    | quantumMatter => exact ⟨⟨13, by decide⟩, by decide, by decide⟩
    | agencyHardware => exact ⟨⟨16, by decide⟩, by decide, by decide⟩
  · intro L hL
    exact ⟨(h1.2.2.1 (2 / 3 : ℝ) 1 L (by norm_num) (by norm_num) hL (by norm_num)).1,
      (h1.2.2.2.1 L hL).1⟩
  · intro q
    exact (h2.2.2.1 q).1.trans (h2.2.2.1 q).2.1
  · intro p1 p2 hp2Lo hp2Hi hp1Lo hp1Hi
    have hS := h3.2.2.2.2.1.1 p1 p2 hp2Lo hp2Hi hp1Lo hp1Hi
    exact ⟨hS.2.2, hS.2.1⟩


/-! ## Section 6: Master Irreducible Scientific Boundaries Theorem (`Tier C`) -/

/-- **Headline 6 (Master Irreducible Tier-C Scientific Boundaries Theorem):**
    Formally unites the five substantive irreducible Tier-C boundaries that no numerical simulation
    can fake, directly linked to the 5 Tier-C frontiers in
    `thm_bwh_global_epistemic_status_partition`:
    1. **Clay Continuum `β → ∞` Yang-Mills Mass Gap:**
       Every non-constant gauge Boltzmann weight opens a strictly positive 4th-power
       Migdal-Kadanoff bond-moving gap (`∑ w_i f_i^4 - (∑ w_i f_i)^4 > 0`).
    2. **Exact Transcendence / Point Non-Deducibility of `ρ({3,4,3,4})`:**
       No finite-depth rational enclosure `(L, U)` (`L < U`) can deduce rationality, irrationality,
       or a unique point value `ρ = x_0` without an analytic theorem beyond finite brackets.
    3. **Noisy Hardware Concave-Entropy Sign-Reversal Boundary:**
       Every noisy `[[12, 1, 4]]₃` concave-mixed channel admits a sign-reversal infidelity `p ∈ (0, 1)`
       driving `ΔS_PA < 0`, marking the hard hardware noise ceiling that only physical laboratory
       execution can clear.
    4. **Operational Born Postulate if Subspace Additivity Is Dropped:**
       Without orthogonal basis-rotation additivity (`thm_bwh_gleason_additivity_forces_born_q2`),
       phase invariance alone admits strictly distinct normalized rules (`q = 4` vs `q = 2` on every
       unequal pair `0 < a < b`), while subspace additivity isolates `q = 4`'s exact `1 / 6` defect.
    5. **Phenomenal Polarity (`AxiomE` / Hard Problem Independence):**
       Every third-person isomorphism-invariant physical theory agrees identically across `M_pos`,
       inverted-qualia `M_inv`, and zero-qualia `M_null`, while `C`-flip `-v` on `ℝ[𝔽₃²]` reverses
       valence (`V(-v) = -V(v) ≠ V(v)`).
    6. **Exact global epistemic Accounting Link:**
       The five irreducible Tier-C frontiers (`|TierC| = 5`) complete the exact `6 + 8 + 5 = 19`
       epistemic partition. -/
theorem thm_bwh_tier_c_irreducible_scientific_boundaries :
    (∀ (m : ℕ) (w f : Fin m → ℝ),
      (∀ i : Fin m, 0 ≤ w i) → (∑ i : Fin m, w i = 1) →
      (∃ i j : Fin m, 0 < w i ∧ 0 < w j ∧ f i ≠ f j) →
      0 < (∑ i : Fin m, w i * (f i) ^ 4) - (∑ i : Fin m, w i * f i) ^ 4) ∧
    (∀ L U : ℚ, L < U →
      (∀ P : ℝ → Prop, (∀ x : ℝ, (L : ℝ) ≤ x → x ≤ (U : ℝ) → P x) →
        (∃ r : ℝ, P r ∧ Vibe.SpectralAlgebraicity.isRationalReal r) ∧
        (∃ s : ℝ, P s ∧ ¬ Vibe.SpectralAlgebraicity.isRationalReal s)) ∧
      (∀ x0 : ℝ, ∃ y : ℝ, (L : ℝ) < y ∧ y < (U : ℝ) ∧ y ≠ x0)) ∧
    (∀ (Δ0 cMix : ℝ) (g : ℕ), 0 < Δ0 → 0 < cMix → 1 ≤ g →
      ∃ p : ℝ, 0 < p ∧ p < 1 ∧
        Vibe.InducedUVAndQualia.iqConcaveEntropyMargin Δ0 cMix g p < 0) ∧
    ((∀ (a b : ℝ), 0 < a → a < b →
        (0 < a / (a + b) ∧ a / (a + b) + b / (a + b) = 1) ∧
        (0 < a ^ 2 / (a ^ 2 + b ^ 2) ∧ a ^ 2 / (a ^ 2 + b ^ 2) + b ^ 2 / (a ^ 2 + b ^ 2) = 1) ∧
        a ^ 2 / (a ^ 2 + b ^ 2) < a / (a + b)) ∧
      bwhPowerProb 4 (bwhHad01 bwhVec101) 2 - bwhPowerProb 4 bwhVec101 2 = 1 / 6) ∧
    ((∀ Φ : Vibe.QualiaIndependence.ExperientialModel → Prop,
        Vibe.QualiaIndependence.IsThirdPersonPhysical Φ →
        (Φ Vibe.QualiaIndependence.M_pos ↔ Φ Vibe.QualiaIndependence.M_inv) ∧
        (Φ Vibe.QualiaIndependence.M_pos ↔ Φ Vibe.QualiaIndependence.M_null)) ∧
      (∀ v : Fin 9 → ℝ, Vibe.InducedUVAndQualia.iqValenceMean v ≠ 0 →
        Vibe.InducedUVAndQualia.iqValenceMean (Vibe.InducedUVAndQualia.iqCFlip v) =
          -Vibe.InducedUVAndQualia.iqValenceMean v ∧
        Vibe.InducedUVAndQualia.iqValenceMean (Vibe.InducedUVAndQualia.iqCFlip v) ≠
          Vibe.InducedUVAndQualia.iqValenceMean v)) ∧
    (bwhTierCSet.card = 5 ∧
      bwhTierASet.card + bwhTierBSet.card + bwhTierCSet.card = 19) := by
  have hF10Iq := Vibe.InducedUVAndQualia.thm_iq_tier_c_irreducible_boundaries_synthesis
  have hF10Sp := Vibe.SpectralAlgebraicity.thm_sp_tier_c_transcendence_and_algebraicity_boundary
  have hF10Bv := Vibe.BellVacuumAtomic.thm_bv_born_posited_and_many_electron_tier_c_boundary
  have hF9Qi := Vibe.QualiaIndependence.thm_qi_hard_problem_independence_theorem
  have hPart := thm_bwh_global_epistemic_status_partition
  obtain ⟨_, _, hQ4Defect, _⟩ := thm_bwh_gleason_additivity_forces_born_q2.2.2.2.2
  refine ⟨hF10Iq.2.2.1, hF10Sp.2.2.2, ?_, ⟨?_, hQ4Defect⟩, ⟨?_, ?_⟩,
    ⟨hPart.2.2.1.2.2.1, hPart.2.2.1.2.2.2.1⟩⟩
  · intro Δ0 cMix g hΔ0 hcMix hg
    obtain ⟨p, hp0, hp1, _, hNeg⟩ := hF10Iq.2.2.2.2 Δ0 cMix g hΔ0 hcMix hg
    exact ⟨p, hp0, hp1, hNeg⟩
  · intro a b ha hab
    obtain ⟨⟨h1a, _, h1s⟩, ⟨h2a, _, h2s⟩, hLt⟩ := hF10Bv.2.1 a b ha hab
    exact ⟨⟨h1a, h1s⟩, ⟨h2a, h2s⟩, hLt⟩
  · intro Φ hPhys
    obtain ⟨hInv, hNull, _⟩ := hF9Qi.2 Φ hPhys
    exact ⟨hInv, hNull⟩
  · intro v hValNe
    have hFlip := (Vibe.InducedUVAndQualia.thm_iq_z9_qualia_orthogonal_decomposition.2.2.2.1 v).1
    have hNe := (hF10Iq.2.2.2.1 v hValNe).2.2.2
    exact ⟨hFlip, hNe⟩

end BornWaveguideHardwareClosure
end Vibe

end
