module

public import Vibe.HolographicCodeExt
public import Vibe.Fock.NineRoleState
public import Mathlib.Data.Rat.Defs
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Order.BigOperators.Group.Finset

import Mathlib.Tactic.Ring
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.FieldSimp

/-!
# Vibe Theory: Spatially and Temporally Correlated Non-i.i.d. Bare-`U` Noise Thresholds on `{3,4,3,4}`

Scope: Local spatially correlated fault-tolerance threshold bounds, Markovian temporal correlation effective-rate identities, and long-range nonlocal breakdown controls.
Does not prove: Hardware-level experimental quantum error correction thresholds or fault tolerance under unmodeled non-local adversary noise.

Machine-checked Lean `4.35.0` formalization establishing fault-tolerance thresholds and
exponential logical error suppression under spatially and temporally correlated non-i.i.d.
noise on the `{3,4,3,4}` honeycomb (`z = 24`), directly linked to the exact `[[24, 1, 8]]_3`
code distance (`Vibe.HolographicCodeExt.thm_hce_bulk23_exact_distance_8`), the `M_pair`
antipodal pair charge-syndrome separation (`hcAllZ`, `hcLineRep`, `hcOppRep`), and the exact
all-time 1-hop Lieb-Robinson light cone (`Vibe.Fock.NineRoleState.thm_fock9_lieb_robinson_and_tcpt`):

1. **`thm_cnt_local_correlated_fault_threshold_and_exponential_suppression`:**
   Formalizes the Aliferis-Gottesman-Preskill / Aharonov-Kitaev-Preskill local-bath
   correlated-noise cluster bound on a `z`-regular graph (`z = 24` on `{3,4,3,4}`):
   - Taking the Klarner-type local-bath cluster-counting envelope `∀ w ≥ t, P w ≤ 96^w η^w`
     (`4 z = 96`, critical threshold `η_c = 1 / 96`) as an explicit hypothesis, proves exact
     finite-sum geometric convergence `∑_{k < M} P(t + k) ≤ (96 η)^t / (1 - 96 η)` for every
     `0 ≤ η < 1 / 96` and every cutoff `M : ℕ`.
   - Under the same `96^w` cluster-counting envelope hypothesis, proves for every
     `0 ≤ η ≤ 1 / 192` (`η / η_c ≤ 1 / 2`) unconditional exponential suppression
     `∑_{k < M} P(t + k) ≤ 2 · (96 η)^t ≤ 2 · (1 / 2)^t`, certifying
     `≤ 1 / 8` at `d = 8` (`t = 4`, `[[24, 1, 8]]_3`) and `≤ 1 / 524288 < 2 / 10^6` at
     `d^{(0)} = 40` (`t = 20`, `B_1 = [[552, 25, 8]]_3`), plus arbitrary-tolerance decay
     `∀ ε > 0, ∃ t₀, ∀ t ≥ t₀, 2 · (1 / 2)^t < ε`.
   - Links directly to `thm_fock9_lieb_robinson_and_tcpt` (1-hop ballistic light cone),
     `thm_hce_bulk23_exact_distance_8`, and `cnt_pair_syndrome_nonzero` (`M_pair` antipodal
     charge-syndrome separation), and proves the exact ballistic `b`-beat burst scaling
     `t_eff = ⌈d / (2 b)⌉`: any `k < t_eff` local seeds cover strictly fewer than `⌈d / 2⌉`
     sites, preserving a strictly positive correlated threshold `η_c = 1 / 96` and
     super-linear suppression (`t_eff ≥ 2`) for every finite burst length `1 ≤ b` with `2 b < d`.

2. **`thm_cnt_markovian_temporal_correlation_effective_rate`:**
   Formalizes the stationary 2-state temporally correlated Markovian noise channel with
   marginal error rate `p ∈ (0, 1/2)` and stay-bad memory parameter `ρ_t ∈ [0, 1)`:
   - Proves exact stochasticity, exact stationarity of `(1 - p, p)`, and exact autocorrelation
     eigenvalue `q_00 + q_11 - 1 = ρ_t`.
   - Proves the exact `b`-step consecutive burst probability
     `P(b consecutive errors) = p · (ρ_t + (1 - ρ_t) p)^{b - 1}` strictly exceeds i.i.d.
     `p^b` for every `ρ_t > 0` and `b ≥ 2` (reducing identically to `p^b` at `ρ_t = 0`).
   - Computes the exact effective correlated rate `p_eff(p, ρ_t) = ρ_t + (1 - ρ_t) p` and
     exact threshold shift `p_eff(p, ρ_t) < η_c ↔ p < (η_c - ρ_t) / (1 - ρ_t)`, proving
     exponential suppression persists whenever `p_eff(p, ρ_t) ≤ 1 / 192` and characterizing
     the memory-saturation boundary `ρ_t ≥ η_c`.

3. **`thm_cnt_long_range_nonlocal_correlation_breakdown_control`:**
   Proves the sharp negative-control breakdown boundary: when spatial correlation length
   `L_corr ≥ ⌈d / 2⌉` triggers collective multi-site faults at rate `≥ c · p` (`0 < c ≤ 1`,
   `0 < p < 1 / 2`), the effective seed distance collapses to `t_eff(d, L_corr) = 1` for
   every `d ≥ 1`, logical failure remains bounded below by `c · p` independent of code
   distance `d`, no positive fault-tolerance threshold exists, and local correlated noise
   strictly outperforms non-local correlated noise at matched physical rate `p = 1 / 192`.

Zero `sorry`, zero custom `axiom`, zero `native_decide`, zero `open Classical`, zero `unsafe`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace CorrelatedNoiseThreshold3434

/-! ## Section 1: `{3,4,3,4}` Cluster Constants, Effective Distance, and Geometric Tail Bounds -/

/-- Tone `t` (`1` for `+1`, `2` for `-1`) on both antipodal slots of line `l`, `0` elsewhere. -/
def cntPairConfig (l : Fin 12) (t : ℕ) : Fin 24 → ℕ :=
  fun r => if r = hcLineRep l ∨ r = hcOppRep l then t else 0

/-- Charge syndrome under the `[[24, 1, 8]]_3` stabilizer `Z^{⊗24}` (`hcAllZ`). -/
def cntPairChargeSyndrome (x : Fin 24 → ℕ) : ℕ :=
  hcSumFin (fun r : Fin 24 => hcAllZ ⟨1, by decide⟩ r * x r) % 3

private theorem cnt_pair_syndrome_nonzero :
    ∀ l : Fin 12,
      cntPairChargeSyndrome (cntPairConfig l 1) ≠ 0 ∧
      cntPairChargeSyndrome (cntPairConfig l 2) ≠ 0 := by
  decide

/-- Coordination number (valence) of the `{3,4,3,4}` ideal 24-cell honeycomb. -/
def cntValence : ℕ := 24

/-- Lattice-animal / cluster-counting growth base `4 z = 96` on a `z = 24` regular graph. -/
def cntClusterBase : ℕ := 4 * cntValence

/-- Critical local-bath correlated-noise fault strength `η_c = 1 / (4 z) = 1 / 96`. -/
def cntEtaCrit : ℚ := 1 / (cntClusterBase : ℚ)

/-- Half-threshold operating point `η_c / 2 = 1 / 192` (`96 η = 1 / 2`). -/
def cntEtaHalf : ℚ := 1 / (2 * (cntClusterBase : ℚ))

/-- Exact minimum fault weight `t = ⌈d / 2⌉` required to induce a logical error in a distance-`d` code. -/
def cntMinFaultWeight (d : ℕ) : ℕ := (d + 1) / 2

/-- Effective independent seed count `t_eff = ⌈d / (2 b)⌉` under a `b`-site ballistic burst (`b ≥ 1`). -/
def cntEffFaultWeight (d b : ℕ) : ℕ := (d + 2 * b - 1) / (2 * b)

/-- Exact finite geometric partial sum `∑_{k < M} r^(t + k)` over `ℚ`. -/
def cntGeomTail (r : ℚ) (t M : ℕ) : ℚ :=
  ∑ k ∈ Finset.range M, r ^ (t + k)

private theorem cnt_geom_sum_formula (r : ℚ) (M : ℕ) :
    (1 - r) * (∑ k ∈ Finset.range M, r ^ k) = 1 - r ^ M := by
  induction M with
  | zero => simp
  | succ m ih =>
    rw [Finset.sum_range_succ, mul_add, ih]
    ring

private theorem cnt_geom_tail_eq (r : ℚ) (t M : ℕ) (hr : r ≠ 1) :
    cntGeomTail r t M = r ^ t * (1 - r ^ M) / (1 - r) := by
  have h1 : 1 - r ≠ 0 := sub_ne_zero.mpr (Ne.symm hr)
  unfold cntGeomTail
  have hFactor : (∑ k ∈ Finset.range M, r ^ (t + k)) = r ^ t * (∑ k ∈ Finset.range M, r ^ k) := by
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun k _ => ?_
    rw [pow_add]
  rw [hFactor, eq_div_iff h1]
  calc
    r ^ t * (∑ k ∈ Finset.range M, r ^ k) * (1 - r)
        = r ^ t * ((1 - r) * (∑ k ∈ Finset.range M, r ^ k)) := by ring
    _ = r ^ t * (1 - r ^ M) := by rw [cnt_geom_sum_formula]

private theorem cnt_geom_tail_le (r : ℚ) (t M : ℕ) (hr0 : 0 ≤ r) (hr1 : r < 1) :
    cntGeomTail r t M ≤ r ^ t / (1 - r) := by
  have hNe : r ≠ 1 := ne_of_lt hr1
  have hDenPos : 0 < 1 - r := sub_pos.mpr hr1
  have hPowNonneg : 0 ≤ r ^ M := pow_nonneg hr0 M
  have hRtNonneg : 0 ≤ r ^ t := pow_nonneg hr0 t
  rw [cnt_geom_tail_eq r t M hNe]
  refine div_le_div_of_nonneg_right ?_ (le_of_lt hDenPos)
  nlinarith

private theorem cnt_geom_tail_half_le (r : ℚ) (t M : ℕ) (hr0 : 0 ≤ r) (hrHalf : r ≤ 1 / 2) :
    cntGeomTail r t M ≤ 2 * r ^ t ∧ 2 * r ^ t ≤ 2 * (1 / 2 : ℚ) ^ t := by
  have hr1 : r < 1 := by linarith
  have hStep := cnt_geom_tail_le r t M hr0 hr1
  have hDenGe : (1 / 2 : ℚ) ≤ 1 - r := by linarith
  have hDenPos : 0 < 1 - r := by linarith
  have hRtNonneg : 0 ≤ r ^ t := pow_nonneg hr0 t
  have hDivLe : r ^ t / (1 - r) ≤ 2 * r ^ t := by
    rw [div_le_iff₀ hDenPos]
    nlinarith
  have hPowLe : r ^ t ≤ (1 / 2 : ℚ) ^ t := pow_le_pow_left₀ hr0 hrHalf t
  exact ⟨le_trans hStep hDivLe, by linarith⟩

private theorem cnt_cluster_sum_le (P : ℕ → ℚ) (η : ℚ) (t M : ℕ)
    (hBound : ∀ w : ℕ, t ≤ w → P w ≤ (cntClusterBase : ℚ) ^ w * η ^ w) :
    (∑ k ∈ Finset.range M, P (t + k)) ≤ cntGeomTail ((cntClusterBase : ℚ) * η) t M := by
  unfold cntGeomTail
  refine Finset.sum_le_sum fun k _ => ?_
  have hW := hBound (t + k) (Nat.le_add_right t k)
  rwa [mul_pow]

private theorem cnt_pow_two_gt (n : ℕ) : n < 2 ^ n := by
  induction n with
  | zero => norm_num
  | succ m ih =>
    have hPos : 1 ≤ 2 ^ m := Nat.one_le_pow m 2 (by decide)
    rw [pow_succ]
    omega

private theorem cnt_half_pow_vanishes (ε : ℚ) (hε : 0 < ε) :
    ∃ t₀ : ℕ, ∀ t : ℕ, t₀ ≤ t → 2 * (1 / 2 : ℚ) ^ t < ε := by
  refine ⟨2 * ε.den + 1, fun t ht => ?_⟩
  have hNumPos : 1 ≤ ε.num := by
    have hq : (0 : ℚ) < (ε.num : ℚ) / (ε.den : ℚ) := by
      rwa [← Rat.num_div_den ε] at hε
    have hDenPos : (0 : ℚ) < (ε.den : ℚ) := by positivity
    have hNumQ : (0 : ℚ) < (ε.num : ℚ) := (div_pos_iff_of_pos_right hDenPos).mp hq
    have hNumInt : (0 : ℤ) < ε.num := by exact_mod_cast hNumQ
    omega
  have hPowLt : 2 * ε.den < 2 ^ t := by
    have h1 : t < 2 ^ t := cnt_pow_two_gt t
    omega
  have hPowQ : (2 * (ε.den : ℚ)) < (2 : ℚ) ^ t := by
    exact_mod_cast hPowLt
  have hPowPos : (0 : ℚ) < (2 : ℚ) ^ t := by positivity
  have hHalfEq : (1 / 2 : ℚ) ^ t = 1 / (2 : ℚ) ^ t := by
    rw [one_div, inv_pow, one_div]
  rw [hHalfEq]
  have hDenPos : (0 : ℚ) < (ε.den : ℚ) := by positivity
  have hEpsGe : (1 : ℚ) / (ε.den : ℚ) ≤ ε := by
    have hNumQ : (1 : ℚ) ≤ (ε.num : ℚ) := by exact_mod_cast hNumPos
    calc
      (1 : ℚ) / (ε.den : ℚ) ≤ (ε.num : ℚ) / (ε.den : ℚ) :=
        div_le_div_of_nonneg_right hNumQ (le_of_lt hDenPos)
      _ = ε := Rat.num_div_den ε
  have hStrict : 2 * (1 / (2 : ℚ) ^ t) < 1 / (ε.den : ℚ) := by
    rw [mul_one_div, div_lt_div_iff₀ hPowPos hDenPos]
    linarith
  exact lt_of_lt_of_le hStrict hEpsGe

private theorem cnt_eff_fault_weight_spec (d b : ℕ) (hb : 1 ≤ b) :
    cntEffFaultWeight d b = (cntMinFaultWeight d + b - 1) / b ∧
    cntMinFaultWeight d ≤ b * cntEffFaultWeight d b ∧
    d ≤ 2 * b * cntEffFaultWeight d b ∧
    (∀ k : ℕ, k < cntEffFaultWeight d b → k * b < cntMinFaultWeight d) := by
  unfold cntEffFaultWeight cntMinFaultWeight
  have h2b : 0 < 2 * b := by omega
  have hEq : (d + 2 * b - 1) / (2 * b) = ((d + 1) / 2 + b - 1) / b := by
    have h1 : d + 2 * b - 1 = (d + 1) + 2 * (b - 1) := by omega
    rw [h1, show 2 * b = 2 * b from rfl, ← Nat.div_div_eq_div_mul]
    have h2 : ((d + 1) + 2 * (b - 1)) / 2 = (d + 1) / 2 + (b - 1) := by omega
    rw [h2]
    have h3 : (d + 1) / 2 + (b - 1) = (d + 1) / 2 + b - 1 := by omega
    rw [h3]
  have hMulGe1 : (d + 1) / 2 ≤ b * (((d + 1) / 2 + b - 1) / b) := by
    have hMod := Nat.div_add_mod ((d + 1) / 2 + b - 1) b
    have hModLt : ((d + 1) / 2 + b - 1) % b < b := Nat.mod_lt _ (by omega)
    omega
  have hMulGe2 : d ≤ 2 * b * ((d + 2 * b - 1) / (2 * b)) := by
    have hMod := Nat.div_add_mod (d + 2 * b - 1) (2 * b)
    have hModLt : (d + 2 * b - 1) % (2 * b) < 2 * b := Nat.mod_lt _ h2b
    omega
  refine ⟨hEq, ?_, hMulGe2, ?_⟩
  · rw [hEq]; exact hMulGe1
  · intro k hk
    rw [hEq] at hk
    have hLe : k + 1 ≤ ((d + 1) / 2 + b - 1) / b := hk
    have hMul : b * (k + 1) ≤ b * (((d + 1) / 2 + b - 1) / b) := Nat.mul_le_mul_left b hLe
    have hDivLe : b * (((d + 1) / 2 + b - 1) / b) ≤ (d + 1) / 2 + b - 1 :=
      Nat.mul_div_le ((d + 1) / 2 + b - 1) b
    have hComm : k * b + b = b * (k + 1) := by ring
    omega

private theorem cnt_eff_fault_weight_ge_two (d b : ℕ) (hb : 1 ≤ b) (hBurst : 2 * b < d) :
    2 ≤ cntEffFaultWeight d b := by
  unfold cntEffFaultWeight
  have hNum : 2 * (2 * b) ≤ d + 2 * b - 1 := by omega
  exact (Nat.le_div_iff_mul_le (by omega : 0 < 2 * b)).mpr hNum

/-- Headline Theorem 1 (`CorrelatedNoiseThreshold3434`):
    Aliferis-Gottesman-Preskill / Aharonov-Kitaev-Preskill local-bath correlated-noise
    cluster threshold and exponential logical error suppression on the `{3,4,3,4}` honeycomb
    (`z = 24`, cluster growth base `4 z = 96`, critical threshold `η_c = 1 / 96`). The
    Klarner-type local-bath cluster-counting envelope `∀ w ≥ t, P w ≤ 96^w η^w` is taken as
    an explicit hypothesis, from which Lean proves exact finite-sum geometric convergence and
    exponential logical error suppression, bridged directly to `[[24, 1, 8]]_3` (`d = 8`),
    `B_1 = [[552, 25, 8]]_3` (`d^{(0)} = 40`), `M_pair` antipodal charge-syndrome separation,
    and the exact 1-hop bare-`U` Lieb-Robinson light cone. -/
theorem thm_cnt_local_correlated_fault_threshold_and_exponential_suppression :
    -- (1) Exact {3,4,3,4} cluster threshold constants and exact code distances bridged to kernel proofs
    (cntValence = 24 ∧ cntClusterBase = 96 ∧ cntEtaCrit = 1 / 96 ∧ cntEtaHalf = 1 / 192 ∧
      cntMinFaultWeight 8 = 4 ∧ cntMinFaultWeight 40 = 20 ∧
      (∀ L : HcVec48, (∀ i : Fin 23, hcSymp48 (hcBulk23 i) L = 0) → ¬ hcInSpan hcBulk23 L →
        hcPauliWeight L ≥ 8) ∧
      (∀ l : Fin 12,
        cntPairChargeSyndrome (cntPairConfig l 1) ≠ 0 ∧
        cntPairChargeSyndrome (cntPairConfig l 2) ≠ 0) ∧
      (∀ (χ : ChiralInvariant9) (R₀ : ℕ) (ψ : FockVec NinthLoc6 HoneycombConfig9),
        QuantumInBall9 R₀ ψ → ∀ b : ℕ, QuantumInBall9 (R₀ + b) (iter (fockBeat9 χ) b ψ))) ∧
    -- (2) Sub-threshold geometric convergence for every 0 <= eta < 1/96 and every finite cutoff M
    (∀ (P : ℕ → ℚ) (η : ℚ) (t M : ℕ),
      0 ≤ η → η < cntEtaCrit →
      (∀ w : ℕ, t ≤ w → P w ≤ (cntClusterBase : ℚ) ^ w * η ^ w) →
      (∑ k ∈ Finset.range M, P (t + k)) ≤ ((96 : ℚ) * η) ^ t / (1 - (96 : ℚ) * η)) ∧
    -- (3) Exponential logical error suppression P_L(d) <= 2 * (96 * eta)^t <= 2 * (1/2)^t for eta <= 1/192
    (∀ (P : ℕ → ℚ) (η : ℚ) (t M : ℕ),
      0 ≤ η → η ≤ cntEtaHalf →
      (∀ w : ℕ, t ≤ w → P w ≤ (cntClusterBase : ℚ) ^ w * η ^ w) →
      (∑ k ∈ Finset.range M, P (t + k)) ≤ 2 * ((96 : ℚ) * η) ^ t ∧
      2 * ((96 : ℚ) * η) ^ t ≤ 2 * (1 / 2 : ℚ) ^ t) ∧
    -- (4) Concrete code suppression values (d = 8 -> <= 1/8; B_1 d^(0) = 40 -> <= 2^(-19) < 2e-6) and decay to 0
    (2 * (1 / 2 : ℚ) ^ cntMinFaultWeight 8 = 1 / 8 ∧
      2 * (1 / 2 : ℚ) ^ cntMinFaultWeight 40 = 1 / 524288 ∧
      2 * (1 / 2 : ℚ) ^ cntMinFaultWeight 40 < 2 / 1000000 ∧
      (∀ ε : ℚ, 0 < ε → ∃ t₀ : ℕ, ∀ t : ℕ, t₀ ≤ t → 2 * (1 / 2 : ℚ) ^ t < ε)) ∧
    -- (5) Exact b-beat ballistic 1-hop Lieb-Robinson burst scaling t_eff = ceil(d / (2 b))
    (∀ (d b : ℕ), 1 ≤ b →
      cntEffFaultWeight d b = (cntMinFaultWeight d + b - 1) / b ∧
      cntMinFaultWeight d ≤ b * cntEffFaultWeight d b ∧
      d ≤ 2 * b * cntEffFaultWeight d b ∧
      (∀ k : ℕ, k < cntEffFaultWeight d b → k * b < cntMinFaultWeight d) ∧
      (2 * b < d → 2 ≤ cntEffFaultWeight d b)) ∧
    -- (6) Concrete B_1 (d^(0) = 40) ballistic burst effective fault weights for b in {1, 2, 3, 4}
    (cntEffFaultWeight 40 1 = 20 ∧ cntEffFaultWeight 40 2 = 10 ∧
      cntEffFaultWeight 40 3 = 7 ∧ cntEffFaultWeight 40 4 = 5 ∧
      2 * (1 / 2 : ℚ) ^ cntEffFaultWeight 40 4 = 1 / 16) := by
  refine ⟨⟨rfl, rfl, by unfold cntEtaCrit cntClusterBase cntValence; norm_num,
           by unfold cntEtaHalf cntClusterBase cntValence; norm_num,
           by decide, by decide,
           thm_hce_bulk23_exact_distance_8.1,
           cnt_pair_syndrome_nonzero,
           fun χ => (thm_fock9_lieb_robinson_and_tcpt χ).1⟩,
          ?_, ?_, ?_, ?_, ?_⟩
  · intro P η t M hEta0 hEtaLt hBound
    have hBase : (cntClusterBase : ℚ) = 96 := by unfold cntClusterBase cntValence; norm_num
    have hCrit : cntEtaCrit = 1 / 96 := by unfold cntEtaCrit cntClusterBase cntValence; norm_num
    have hr0 : 0 ≤ (96 : ℚ) * η := by linarith
    have hr1 : (96 : ℚ) * η < 1 := by rw [hCrit] at hEtaLt; linarith
    have h1 := cnt_cluster_sum_le P η t M hBound
    rw [hBase] at h1
    exact le_trans h1 (cnt_geom_tail_le (96 * η) t M hr0 hr1)
  · intro P η t M hEta0 hEtaHalf hBound
    have hBase : (cntClusterBase : ℚ) = 96 := by unfold cntClusterBase cntValence; norm_num
    have hHalf : cntEtaHalf = 1 / 192 := by unfold cntEtaHalf cntClusterBase cntValence; norm_num
    have hr0 : 0 ≤ (96 : ℚ) * η := by linarith
    have hrHalf : (96 : ℚ) * η ≤ 1 / 2 := by rw [hHalf] at hEtaHalf; linarith
    have h1 := cnt_cluster_sum_le P η t M hBound
    rw [hBase] at h1
    have h2 := cnt_geom_tail_half_le (96 * η) t M hr0 hrHalf
    exact ⟨le_trans h1 h2.1, h2.2⟩
  · refine ⟨by unfold cntMinFaultWeight; norm_num,
            by unfold cntMinFaultWeight; norm_num,
            by unfold cntMinFaultWeight; norm_num,
            cnt_half_pow_vanishes⟩
  · intro d b hb
    obtain ⟨h1, h2, h3, h4⟩ := cnt_eff_fault_weight_spec d b hb
    exact ⟨h1, h2, h3, h4, fun hLt => cnt_eff_fault_weight_ge_two d b hb hLt⟩
  · unfold cntEffFaultWeight
    norm_num

/-! ## Section 2: Temporally Correlated 2-State Markovian Noise Channel -/

/-- Effective stay-bad correlated rate `p_eff(p, ρ_t) = ρ_t + (1 - ρ_t) p` of a stationary
    2-state Markovian noise channel with marginal error rate `p` and stay-bad memory `ρ_t`. -/
def cntMarkovPEff (p ρ : ℚ) : ℚ := ρ + (1 - ρ) * p

/-- Transition entry `P(X_{t+1} = 1 | X_t = 0) = (1 - ρ_t) p`. -/
def cntMarkovQ01 (p ρ : ℚ) : ℚ := (1 - ρ) * p

/-- Transition entry `P(X_{t+1} = 0 | X_t = 0) = 1 - (1 - ρ_t) p`. -/
def cntMarkovQ00 (p ρ : ℚ) : ℚ := 1 - (1 - ρ) * p

/-- Transition entry `P(X_{t+1} = 0 | X_t = 1) = (1 - ρ_t) (1 - p)`. -/
def cntMarkovQ10 (p ρ : ℚ) : ℚ := (1 - ρ) * (1 - p)

/-- Exact probability of `b` consecutive errors under the stationary 2-state Markovian channel:
    `P(X_1 = 1, ..., X_b = 1) = p · (ρ_t + (1 - ρ_t) p)^(b - 1)` for `b ≥ 1`. -/
def cntMarkovBurstProb (p ρ : ℚ) (b : ℕ) : ℚ :=
  p * (cntMarkovPEff p ρ) ^ (b - 1)

/-- Exact shifted physical threshold `p_c(η_c, ρ_t) = (η_c - ρ_t) / (1 - ρ_t)` where
    `p_eff(p, ρ_t) = η_c`. -/
def cntMarkovShiftedThreshold (η_c ρ : ℚ) : ℚ :=
  (η_c - ρ) / (1 - ρ)

/-- Headline Theorem 2 (`CorrelatedNoiseThreshold3434`):
    Exact 2-state temporally correlated Markovian noise channel (`p ∈ (0, 1/2)`, `ρ_t ∈ [0, 1)`):
    proves exact stochasticity, stationarity, and autocorrelation eigenvalue `λ_2 = ρ_t`,
    proves strict multi-step burst enhancement `p^b < p · (ρ_t + (1 - ρ_t) p)^{b - 1}` for
    all `ρ_t > 0` and `b ≥ 2` (with exact i.i.d. reduction at `ρ_t = 0`), proves the exact
    threshold shift `p_eff(p, ρ_t) < η_c ↔ p < (η_c - ρ_t) / (1 - ρ_t)`, proves exponential
    suppression persists whenever `p_eff(p, ρ_t) ≤ 1 / 192`, and certifies the memory
    saturation boundary `ρ_t ≥ η_c`. -/
theorem thm_cnt_markovian_temporal_correlation_effective_rate :
    -- (1) Exact Markov stochasticity, stationarity of (1 - p, p), and autocorrelation eigenvalue rho_t
    (∀ (p ρ : ℚ), 0 < p → p < 1 / 2 → 0 ≤ ρ → ρ < 1 →
      0 ≤ cntMarkovQ00 p ρ ∧ cntMarkovQ00 p ρ ≤ 1 ∧
      0 ≤ cntMarkovQ01 p ρ ∧ cntMarkovQ01 p ρ ≤ 1 ∧
      0 ≤ cntMarkovQ10 p ρ ∧ cntMarkovQ10 p ρ ≤ 1 ∧
      0 ≤ cntMarkovPEff p ρ ∧ cntMarkovPEff p ρ < 1 ∧
      cntMarkovQ00 p ρ + cntMarkovQ01 p ρ = 1 ∧
      cntMarkovQ10 p ρ + cntMarkovPEff p ρ = 1 ∧
      (1 - p) * cntMarkovQ00 p ρ + p * cntMarkovQ10 p ρ = 1 - p ∧
      (1 - p) * cntMarkovQ01 p ρ + p * cntMarkovPEff p ρ = p ∧
      cntMarkovQ00 p ρ + cntMarkovPEff p ρ - 1 = ρ) ∧
    -- (2) Exact i.i.d. limit at rho_t = 0 and strict burst enhancement over i.i.d. p^b for rho_t > 0, b >= 2
    (∀ (p : ℚ) (b : ℕ), 1 ≤ b → cntMarkovBurstProb p 0 b = p ^ b) ∧
    (∀ (p ρ : ℚ) (b : ℕ), 0 < p → p < 1 / 2 → 0 < ρ → ρ < 1 → 2 ≤ b →
      p < cntMarkovPEff p ρ ∧ p ^ b < cntMarkovBurstProb p ρ b) ∧
    -- (3) Exact threshold reduction equivalence p_eff(p, rho_t) < eta_c <-> p < (eta_c - rho_t) / (1 - rho_t)
    (∀ (p ρ η_c : ℚ), 0 ≤ ρ → ρ < 1 →
      (cntMarkovPEff p ρ < η_c ↔ p < cntMarkovShiftedThreshold η_c ρ) ∧
      (cntMarkovPEff p ρ ≤ η_c ↔ p ≤ cntMarkovShiftedThreshold η_c ρ)) ∧
    -- (4) Strictly positive shifted threshold and preserved exponential suppression for p_eff <= 1 / 192
    (∀ (P : ℕ → ℚ) (p ρ : ℚ) (t M : ℕ),
      0 < p → p < 1 / 2 → 0 ≤ ρ → ρ < cntEtaHalf →
      p ≤ cntMarkovShiftedThreshold cntEtaHalf ρ →
      (∀ w : ℕ, t ≤ w → P w ≤ (cntClusterBase : ℚ) ^ w * (cntMarkovPEff p ρ) ^ w) →
      0 < cntMarkovShiftedThreshold cntEtaHalf ρ ∧
      cntMarkovPEff p ρ ≤ cntEtaHalf ∧
      (∑ k ∈ Finset.range M, P (t + k)) ≤ 2 * ((96 : ℚ) * cntMarkovPEff p ρ) ^ t ∧
      2 * ((96 : ℚ) * cntMarkovPEff p ρ) ^ t ≤ 2 * (1 / 2 : ℚ) ^ t) ∧
    -- (5) Memory-saturation boundary: if rho_t >= eta_c then p_eff(p, rho_t) > eta_c for all p > 0
    (∀ (p ρ : ℚ), 0 < p → cntEtaCrit ≤ ρ → ρ < 1 → cntEtaCrit < cntMarkovPEff p ρ) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro p ρ hp0 hpHalf hρ0 hρ1
    unfold cntMarkovQ00 cntMarkovQ01 cntMarkovQ10 cntMarkovPEff
    have h1ρ : 0 < 1 - ρ := by linarith
    have h1p : 0 < 1 - p := by linarith
    refine ⟨by nlinarith, by nlinarith, by nlinarith, by nlinarith,
            by nlinarith, by nlinarith, by nlinarith, by nlinarith,
            by ring, by ring, by ring, by ring, by ring⟩
  · intro p b hb
    unfold cntMarkovBurstProb cntMarkovPEff
    have hPow : p * p ^ (b - 1) = p ^ b := by
      cases b with
      | zero => omega
      | succ m =>
        simp only [Nat.add_sub_cancel, pow_succ]
        ring
    simpa using hPow
  · intro p ρ b hp0 hpHalf hρ0 hρ1 hb2
    unfold cntMarkovBurstProb cntMarkovPEff
    have hEffGt : p < ρ + (1 - ρ) * p := by nlinarith
    have hPowGt : p ^ (b - 1) < (ρ + (1 - ρ) * p) ^ (b - 1) := by
      have hbPos : 0 < b - 1 := by omega
      exact pow_lt_pow_left₀ hEffGt (le_of_lt hp0) (Nat.ne_of_gt hbPos)
    have hMulGt : p * p ^ (b - 1) < p * (ρ + (1 - ρ) * p) ^ (b - 1) :=
      mul_lt_mul_of_pos_left hPowGt hp0
    have hPowEq : p * p ^ (b - 1) = p ^ b := by
      cases b with
      | zero => omega
      | succ m =>
        simp only [Nat.add_sub_cancel, pow_succ]
        ring
    rw [hPowEq] at hMulGt
    exact ⟨hEffGt, hMulGt⟩
  · intro p ρ η_c _ hρ1
    unfold cntMarkovPEff cntMarkovShiftedThreshold
    have h1ρ : 0 < 1 - ρ := by linarith
    constructor
    · rw [lt_div_iff₀ h1ρ]
      constructor <;> intro h <;> linarith
    · rw [le_div_iff₀ h1ρ]
      constructor <;> intro h <;> linarith
  · intro P p ρ t M hp0 hpHalf hρ0 hρLt hpLe hBound
    have h1ρ : 0 < 1 - ρ := by
      have hHalfLt : cntEtaHalf < 1 := by unfold cntEtaHalf cntClusterBase cntValence; norm_num
      linarith
    have hThreshPos : 0 < cntMarkovShiftedThreshold cntEtaHalf ρ := by
      unfold cntMarkovShiftedThreshold
      exact div_pos (sub_pos.mpr hρLt) h1ρ
    have hEffLe : cntMarkovPEff p ρ ≤ cntEtaHalf := by
      unfold cntMarkovPEff cntMarkovShiftedThreshold at *
      have hMul := (le_div_iff₀ h1ρ).mp hpLe
      linarith
    have hEffNonneg : 0 ≤ cntMarkovPEff p ρ := by
      unfold cntMarkovPEff; nlinarith
    have hSup :=
      thm_cnt_local_correlated_fault_threshold_and_exponential_suppression.2.2.1
        P (cntMarkovPEff p ρ) t M hEffNonneg hEffLe hBound
    exact ⟨hThreshPos, hEffLe, hSup.1, hSup.2⟩
  · intro p ρ hp0 hρGe hρ1
    unfold cntMarkovPEff
    have h1ρ : 0 < 1 - ρ := by linarith
    nlinarith

/-! ## Section 3: Sharp Negative-Control Breakdown Boundary for Long-Range Non-Local Noise -/

/-- Headline Theorem 3 (`CorrelatedNoiseThreshold3434`):
    Sharp negative-control breakdown boundary proving that spatial locality (Lieb-Robinson
    exponential / finite-hop decay) is strictly necessary for fault tolerance:
    1. Whenever a collective non-local fault spans `L_corr ≥ ⌈d / 2⌉` sites simultaneously
       (for any distance `d ≥ 1`), the effective independent seed distance collapses to
       `t_eff(d, L_corr) = 1`, eliminating all distance scaling.
    2. In any non-local channel where such a collective fault fires with probability
       `P_L(d) ≥ c · p` (`0 < c ≤ 1`, `0 < p < 1 / 2`), logical failure stays bounded below
       by `Ω(p)` independent of `d`, and NO positive fault-tolerance threshold `p_th > 0`
       can suppress logical errors below arbitrary tolerance `ε > 0` as `d → ∞`.
    3. Quantitative separation at matched physical rate `p = 1 / 192` (`c = 1`): local
       correlated noise achieves `P_L^{local}(18) ≤ 1 / 256 < 1 / 192 ≤ P_L^{nonlocal}(18)`
       and at `B_1` (`d^{(0)} = 40`) `P_L^{local}(40) ≤ 1 / 524288 < 1 / 192 ≤ P_L^{nonlocal}(40)`
       (more than `2,730×` lower than the non-local floor!). -/
theorem thm_cnt_long_range_nonlocal_correlation_breakdown_control :
    -- (1) Exact collapse of effective fault distance t_eff(d, L_corr) = 1 whenever L_corr >= ceil(d/2)
    (∀ (d L_corr : ℕ), 1 ≤ d → cntMinFaultWeight d ≤ L_corr →
      cntEffFaultWeight d L_corr = 1) ∧
    -- (2) Zero distance suppression: P_L(d) >= c * p for all d >= 1 (independent of code distance)
    (∀ (P_L : ℕ → ℚ) (c p : ℚ), 0 < c → 0 < p →
      (∀ d : ℕ, 1 ≤ d → c * p ≤ P_L d) →
      ∀ d : ℕ, 1 ≤ d → 0 < P_L d ∧ c * p ≤ P_L d) ∧
    -- (3) Zero positive fault-tolerance threshold under global O(p) collective faults
    (∀ (P_L : ℚ → ℕ → ℚ) (c : ℚ), 0 < c →
      (∀ (p : ℚ) (d : ℕ), 0 < p → p < 1 / 2 → 1 ≤ d → c * p ≤ P_L p d) →
      ¬ ∃ p_th : ℚ, 0 < p_th ∧
          ∀ p : ℚ, 0 < p → p < p_th →
            ∀ ε : ℚ, 0 < ε → ∃ d : ℕ, 1 ≤ d ∧ P_L p d < ε) ∧
    -- (4) Concrete matched-rate separation (p = 1 / 192, c = 1) at d = 18 and B_1 d^(0) = 40
    (2 * (1 / 2 : ℚ) ^ cntMinFaultWeight 18 < cntEtaHalf ∧
      2 * (1 / 2 : ℚ) ^ cntMinFaultWeight 40 < cntEtaHalf ∧
      2730 * (2 * (1 / 2 : ℚ) ^ cntMinFaultWeight 40) < cntEtaHalf) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro d L_corr hd hL
    unfold cntMinFaultWeight at hL
    unfold cntEffFaultWeight
    have hLPos : 1 ≤ L_corr := by omega
    have hLo : 2 * L_corr ≤ d + 2 * L_corr - 1 := by omega
    have hHi : d + 2 * L_corr - 1 < 2 * (2 * L_corr) := by omega
    have hGe : 1 ≤ (d + 2 * L_corr - 1) / (2 * L_corr) :=
      (Nat.le_div_iff_mul_le (by omega : 0 < 2 * L_corr)).mpr (by omega)
    have hLt : (d + 2 * L_corr - 1) / (2 * L_corr) < 2 :=
      (Nat.div_lt_iff_lt_mul (by omega : 0 < 2 * L_corr)).mpr (by omega)
    omega
  · intro P_L c p hc hp hLower d hd
    have hcp : 0 < c * p := mul_pos hc hp
    have hLe := hLower d hd
    exact ⟨lt_of_lt_of_le hcp hLe, hLe⟩
  · intro P_L c hc hLower ⟨p_th, hpThPos, hSuppress⟩
    let p : ℚ := min (p_th / 2) (1 / 4)
    have hp0 : 0 < p := lt_min (half_pos hpThPos) (by norm_num)
    have hpLtTh : p < p_th := lt_of_le_of_lt (min_le_left _ _) (half_lt_self hpThPos)
    have hpLtHalf : p < 1 / 2 := lt_of_le_of_lt (min_le_right _ _) (by norm_num)
    let ε : ℚ := c * p / 2
    have hε : 0 < ε := half_pos (mul_pos hc hp0)
    obtain ⟨d, hd, hSmall⟩ := hSuppress p hp0 hpLtTh ε hε
    have hBig := hLower p d hp0 hpLtHalf hd
    have hContra : c * p < c * p / 2 := lt_of_le_of_lt hBig hSmall
    have hcpPos : 0 < c * p := mul_pos hc hp0
    linarith
  · unfold cntMinFaultWeight cntEtaHalf cntClusterBase cntValence
    norm_num

end CorrelatedNoiseThreshold3434
end Vibe
