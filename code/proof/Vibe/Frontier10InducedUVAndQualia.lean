module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Logic.Equiv.Defs

import Mathlib.Algebra.Field.Basic
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Phase 10 Track 10H (`F-1` / `F-2` / `U3` / `F-5` / `WP-11`): Induced UV Gauge Stiffness, Coherent `W(F₄)` Causal-Foliation Averaging, Tomboulis `D₄` Decimation, `ℤ[ζ₉]` Qualia Geometry, and `[[12, 1, 4]]₃` Hardware Thresholds

Lean `4.35.0` + Mathlib `v4.35.0` formalization establishing six self-contained headline theorems
underpinning the Phase 10 Track 10H multi-core engine
(`code/compute/frontiers/induced-uv-tomboulis-p10-rust/`) and fail-closed verifier
(`test/verify/frontier10-induced-uv-tomboulis.ts`).

## Honest Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below; `0 sorry`, `0 axiom`, `0 native_decide`,
  `0 open Classical`, `0 unsafe`, `0 implemented_by`):**
  1. `Vibe.Frontier10.thm_f10_iq_induced_uv_stiffness_and_regulator_sensitivity`:
     Exact positivity, strict positivity, and linear additivity of Sakharov/Adler 1-loop induced
     Yang-Mills bare stiffness `1/g₀²_ind = ∑_f T(R_f) c_f`, exact logarithmic regulator shift
     `Δ(1/g₀²) = -(T_tot / (6 π²)) ln(ma' / ma)`, exact bidirectional tolerance equivalence
     `|Δ(1/g₀²)| ≤ δ ↔ |ln(ma' / ma)| ≤ (6 π² / T_tot) δ`, and the quantitative precision lower
     bound showing that for `T_tot ≥ 80` (including `48` `SO(10)` Weyl `16`s, `T_tot = 96`),
     `|ln(ma' / ma)| ≥ 10⁻³` forces `|Δ(1/g₀²)| > 0.00134`, violating the Phase 9 `5 σ` bar unless
     the UV regulator mass ratio `M a` is fixed to sub-permille precision.
  2. `Vibe.Frontier10.thm_f10_iq_wf4_coherent_cp_cancellation_and_zero_variance`:
     Explicit `24`-root `D₄` lattice realization proving exact tracelessness and nonzero single-slice
     Frobenius norm (`‖T_CP(r)‖_F² = 48`, `= 12` on unit roots), exact coherent `W(F₄)` orbit-average
     cancellation `(1 / 24) ∑_{r ∈ D₄} (4 r_μ r_ν - ‖r‖² δ_{μν}) = 0` for all `μ, ν ∈ Fin 4`,
     exact zero dispersion of a coherent `W(F₄)`-symmetric pure eigenstate versus strict positive
     variance of an incoherent mixture (`Var > 0` whenever two slices differ; exact diagonal `D₄`
     variance `= 1` and total `= 12`), plus the exact Pythagorean contraction identity
     `‖v̄‖² + (1/m) ∑ ‖v_i - v̄‖² = 1` proving why naive linear averaging of distinct unitary
     operators strictly contracts and must be replaced by Hermitian-generator / Euclidean-OS kernel
     averaging.
  3. `Vibe.Frontier10.thm_f10_iq_tomboulis_mk_decimation_monotonicity`:
     Exact `k`-step Tomboulis / Migdal-Kadanoff character decimation map `c^{(k)} = c^{b^k}`
     (`b ≥ 2`, `0 < c < 1`), proving positivity, unit boundedness, strict monotone decay
     `c^{(k+1)} < c^{(k)}`, preservation of upper/lower Tomboulis brackets, Archimedean
     super-exponential convergence `c^{(k)} → 0`, strictly positive effective string tension
     `σ_k = -ln(c^{(k)}) / 2^k = (b/2)^k (-ln c) > 0` (and exact `b = 4` `D₄` area-scaled invariance
     `-ln(c^{4^k}) / 4^k = -ln c > 0`), paired with the explicit Tier-C Clay Millennium boundary
     showing that an uncontrolled inter-plaquette correlation remainder `R_k` leaves `c_exact = 1`
     consistent with `c_MK → 0`.
  4. `Vibe.Frontier10.thm_f10_iq_z9_qualia_orthogonal_decomposition`:
     Exact `1 + 8 = 9` orthogonal decomposition of `v : Fin 9 → ℝ` (`ℤ[ζ₉]` / `𝔽₃²` 9-role space)
     into `1` `C`-odd signed valence axis plus `8` traceless quality directions, explicit `9 × 9`
     integer-certified orthogonal Kronecker `ℤ₃ × ℤ₃` basis (`1` valence + `8` pairwise-orthogonal
     nonzero traceless quality axes), exact Pythagorean norm split, exact invariance under every
     role permutation `σ : Fin 9 ≃ Fin 9` (including the `216`-element `ASL(2,3)` affine group),
     exact `C`-odd valence sign flip `V(-v) = -V(v)`, vanishing valence on `C`-fixed states, and
     `C`-even quality-norm invariance.
  5. `Vibe.Frontier10.thm_f10_iq_slice12_petz_flm_threshold`:
     Exact Tier-A Bayes leakage survival `(1 - p) / (1 - r_leak p)` strictly exceeding raw survival
     `1 - p` at the exact `[[12, 1, 4]]₃` leakage fractions `4/15` (intra-qutrit) and `44/135`
     (inter-qutrit), strict positivity `Δ₀ (1 - p)^{2g} > 0` separating the encoded holographic
     FLM Petz witness from the `0` null control for all `p ∈ [0, 1)`, strict anti-monotonicity and
     threshold clearance `0 ≤ p < p* → Δ₀ (1 - p)^{2g} > τ > 0`, native Ba-137 qutrit (`g = 29`)
     dominance over compiled 24-qubit perturbation (`g = 228`), and concrete deployment brackets at
     `p = 3×10⁻³` (Ba-137 `> 80%`), `p = 10⁻³` (24-qubit perturbation `> 50%`), and `p = 10⁻²`
     (24-qubit washout `< 1/15`).
  6. `Vibe.Frontier10.thm_f10_iq_tier_c_irreducible_boundaries_synthesis`:
     Unified formal synthesis of all five remaining irreducible mathematical and empirical Tier-C
     boundaries across `F-2`, `U3`, `F-1`, `F-5`, and `WP-11`.

- **Tier B (Multi-Core Rust Numerical Audits):**
  `code/compute/frontiers/induced-uv-tomboulis-p10-rust/` evaluates exact 4D `D₄` Brillouin-zone
  1-loop vacuum polarization, `W(F₄)` `1,152`-element coherent/incoherent foliation averaging,
  `SU(2)` & `SU(3)` Tomboulis MK character decimation across the crossover window, `ASL(2,3)`
  qualia-space orbits, and the `[[12, 1, 4]]₃` Ba-137 / 24-qubit hardware depolarizing noise sweep.

- **Tier C (Honest Open Frontiers):**
  Sub-permille UV mass-ratio locking (`F-2`), microscopic Hermitian-generator / Euclidean-OS
  averaging from bare `U` (`U3`), 4D non-decimated inter-plaquette correlation control (Clay
  Millennium `F-1`), `AxiomE` phenomenological polarity (`F-5`), and live trapped-ion hardware
  execution inside `p < p*` (`WP-11`) remain open empirical or mathematical frontiers.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Frontier10

/-! ## Elementary Constructive Real & Natural Helpers -/

private theorem f10iq_log_neg_of_lt_one {c : ℝ} (hc0 : 0 < c) (hc1 : c < 1) :
    Real.log c < 0 := by
  have hExp : Real.exp (Real.log c) < Real.exp 0 := by
    rw [Real.exp_log hc0, Real.exp_zero]
    exact hc1
  exact Real.exp_lt_exp.mp hExp

private theorem f10iq_log_pow {c : ℝ} (hc : 0 < c) (m : ℕ) :
    Real.log (c ^ m) = (m : ℝ) * Real.log c := by
  induction m with
  | zero =>
    simp [Real.log_one]
  | succ k ih =>
    rw [pow_succ, Real.log_mul (ne_of_gt (pow_pos hc k)) (ne_of_gt hc), ih]
    push_cast
    ring

private theorem f10iq_bernoulli_add (t : ℝ) (ht : 0 ≤ t) (n : ℕ) :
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

private theorem f10iq_bernoulli_sub (p : ℝ) (_hp0 : 0 ≤ p) (hp1 : p ≤ 1) (n : ℕ) :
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

private theorem f10iq_inv_mul_pow (q : ℝ) (hq : q ≠ 0) (n : ℕ) :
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

private theorem f10iq_pow_mono_base {x y : ℝ} (hx : 0 ≤ x) (hxy : x ≤ y) (n : ℕ) :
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

private theorem f10iq_pow_lt_pow_of_lt {a b : ℝ} (ha : 0 ≤ a) (hab : a < b) :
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
    have h1 : a ^ (1 + k) * a ≤ b ^ (1 + k) * a := mul_le_mul_of_nonneg_right (le_of_lt (ih (by omega))) ha
    have h2 : b ^ (1 + k) * a < b ^ (1 + k) * b := mul_lt_mul_of_pos_left hab hbPow
    linarith

private theorem f10iq_pow_antitone_exp {q : ℝ} (hq0 : 0 ≤ q) (hq1 : q ≤ 1) {m n : ℕ}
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

private theorem f10iq_pow_strict_anti_exp {c : ℝ} (hc0 : 0 < c) (hc1 : c < 1) {m n : ℕ}
    (hmn : m < n) : c ^ n < c ^ m := by
  obtain ⟨k, hk⟩ := Nat.exists_eq_add_of_le (Nat.succ_le_of_lt hmn)
  have hSplit : n = m + (k + 1) := by omega
  rw [hSplit, pow_add]
  have hcm : 0 < c ^ m := pow_pos hc0 m
  have hckLe : c ^ k ≤ 1 := by
    have h := f10iq_pow_antitone_exp (le_of_lt hc0) (le_of_lt hc1) (Nat.zero_le k)
    simpa using h
  have hck1 : c ^ (k + 1) < 1 := by
    rw [pow_succ]
    have h1 : c ^ k * c ≤ 1 * c := mul_le_mul_of_nonneg_right hckLe (le_of_lt hc0)
    linarith
  have h2 : c ^ m * c ^ (k + 1) < c ^ m * 1 := mul_lt_mul_of_pos_left hck1 hcm
  linarith

private theorem f10iq_nat_ge_pow_ge {b : ℕ} (hb : 2 ≤ b) (k : ℕ) :
    k + 1 ≤ b ^ k := by
  induction k with
  | zero =>
    simp
  | succ m ih =>
    rw [pow_succ]
    have h2 : (m + 1) * 2 ≤ b ^ m * b := Nat.mul_le_mul ih hb
    omega

private theorem f10iq_four_pow (k : ℕ) :
    (4 : ℝ) ^ k = (2 : ℝ) ^ k * (2 : ℝ) ^ k := by
  induction k with
  | zero =>
    norm_num
  | succ m ih =>
    rw [pow_succ, pow_succ, ih]
    ring

/-! ## Section 1: Sakharov/Adler Induced UV Gauge Stiffness & Regulator Sensitivity (`F-2`) -/

/-- Sakharov/Adler 1-loop induced Yang-Mills bare stiffness `1/g₀²_ind = ∑_f T(R_f) c_f` summed
    over heavy matter representations `f : Fin n`. -/
def f10IqInducedInvGSq {n : ℕ} (T_R c : Fin n → ℝ) : ℝ :=
  ∑ f : Fin n, T_R f * c f

/-- Logarithmic 1-loop induced Yang-Mills stiffness from heavy chiral matter with total Dynkin
    index `T_tot`, lattice UV constant `C_lat`, and dimensionless mass ratio `ma = M a > 0`:
    `1/g₀²_ind(ma) = (T_tot / (12 π²)) (C_lat - 2 ln(ma))`. -/
noncomputable def f10IqInducedLogModel (T_tot C_lat ma : ℝ) : ℝ :=
  (T_tot / (12 * Real.pi ^ 2)) * (C_lat - 2 * Real.log ma)

private theorem f10iq_induced_log_shift (T_tot C_lat ma ma' : ℝ) (hma : 0 < ma) (hma' : 0 < ma') :
    f10IqInducedLogModel T_tot C_lat ma' - f10IqInducedLogModel T_tot C_lat ma =
      -(T_tot / (6 * Real.pi ^ 2)) * Real.log (ma' / ma) := by
  have hLogDiv : Real.log (ma' / ma) = Real.log ma' - Real.log ma :=
    Real.log_div (ne_of_gt hma') (ne_of_gt hma)
  have hPiNe : Real.pi ≠ 0 := ne_of_gt Real.pi_pos
  have h6PiNe : 6 * Real.pi ^ 2 ≠ 0 := mul_ne_zero (by norm_num) (pow_ne_zero 2 hPiNe)
  have h12PiNe : 12 * Real.pi ^ 2 ≠ 0 := mul_ne_zero (by norm_num) (pow_ne_zero 2 hPiNe)
  have hHalf : T_tot / (12 * Real.pi ^ 2) = (1 / 2 : ℝ) * (T_tot / (6 * Real.pi ^ 2)) := by
    rw [div_eq_iff h12PiNe]
    calc
      T_tot = (T_tot / (6 * Real.pi ^ 2)) * (6 * Real.pi ^ 2) := (div_mul_cancel₀ T_tot h6PiNe).symm
      _ = (1 / 2 : ℝ) * (T_tot / (6 * Real.pi ^ 2)) * (12 * Real.pi ^ 2) := by ring
  unfold f10IqInducedLogModel
  rw [hLogDiv, hHalf]
  ring

private theorem f10iq_six_pi_sq_lt : 6 * Real.pi ^ 2 < (5922 / 100 : ℝ) := by
  have hPiPos : 0 < Real.pi := Real.pi_pos
  have hPiLt : Real.pi < 3.1416 := Real.pi_lt_d4
  have hDiff : 0 < (31416 / 10000 : ℝ) - Real.pi := by linarith
  have hSum : 0 < (31416 / 10000 : ℝ) + Real.pi := by linarith
  have hProd : 0 < ((31416 / 10000 : ℝ) - Real.pi) * ((31416 / 10000 : ℝ) + Real.pi) :=
    mul_pos hDiff hSum
  nlinarith

/-- Headline 1 (`F-2`): Exact Sakharov/Adler induced bare-stiffness positivity, additivity,
    logarithmic regulator-sensitivity equivalence, and quantitative precision bar:
    1. Positivity & strict positivity of `1/g₀²_ind = ∑_f T(R_f) c_f` whenever all `T(R_f), c_f ≥ 0`
       and at least one mode contributes strictly positively.
    2. Exact bi-additivity across heavy-mode multiplicity and loop-kernel splitting.
    3. Exact logarithmic mass-ratio shift
       `Δ(1/g₀²) = -(T_tot / (6 π²)) ln(ma' / ma)` and exact tolerance equivalence
       `|Δ(1/g₀²)| ≤ δ ↔ |ln(ma' / ma)| ≤ (6 π² / T_tot) δ`.
    4. Quantitative UV regulator sensitivity lower bound: for any heavy sector with `T_tot ≥ 80`
       (including `48` `SO(10)` Weyl `16`s, `T_tot = 96`), any mass-ratio uncertainty
       `|ln(ma' / ma)| ≥ 10⁻³` shifts `1/g₀²_ind` by strictly more than `0.00134` (exceeding the
       Phase 9 `5 σ` window); equivalently, staying inside `±0.00134` forces `|ln(ma' / ma)| < 10⁻³`. -/
theorem thm_f10_iq_induced_uv_stiffness_and_regulator_sensitivity :
    (∀ (n : ℕ) (T_R c : Fin n → ℝ),
      (∀ f, 0 ≤ T_R f) → (∀ f, 0 ≤ c f) →
      0 ≤ f10IqInducedInvGSq T_R c ∧
      ((∃ f₀ : Fin n, 0 < T_R f₀ ∧ 0 < c f₀) → 0 < f10IqInducedInvGSq T_R c)) ∧
    (∀ (n : ℕ) (T₁ T₂ c₁ c₂ : Fin n → ℝ),
      f10IqInducedInvGSq (fun f => T₁ f + T₂ f) c₁ =
        f10IqInducedInvGSq T₁ c₁ + f10IqInducedInvGSq T₂ c₁ ∧
      f10IqInducedInvGSq T₁ (fun f => c₁ f + c₂ f) =
        f10IqInducedInvGSq T₁ c₁ + f10IqInducedInvGSq T₁ c₂) ∧
    (∀ T_tot C_lat ma ma' δ : ℝ,
      0 < T_tot → 0 < ma → 0 < ma' → 0 ≤ δ →
      f10IqInducedLogModel T_tot C_lat ma' - f10IqInducedLogModel T_tot C_lat ma =
        -(T_tot / (6 * Real.pi ^ 2)) * Real.log (ma' / ma) ∧
      (|f10IqInducedLogModel T_tot C_lat ma' - f10IqInducedLogModel T_tot C_lat ma| ≤ δ ↔
        |Real.log (ma' / ma)| ≤ (6 * Real.pi ^ 2 / T_tot) * δ)) ∧
    (∀ T_tot C_lat ma ma' : ℝ,
      80 ≤ T_tot → 0 < ma → 0 < ma' →
      ((1 / 1000 : ℝ) ≤ |Real.log (ma' / ma)| →
        (134 / 100000 : ℝ) <
          |f10IqInducedLogModel T_tot C_lat ma' - f10IqInducedLogModel T_tot C_lat ma|) ∧
      (|f10IqInducedLogModel T_tot C_lat ma' - f10IqInducedLogModel T_tot C_lat ma| ≤
          (134 / 100000 : ℝ) →
        |Real.log (ma' / ma)| < (1 / 1000 : ℝ))) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro n T_R c hT hc
    have hTermNonneg : ∀ f : Fin n, 0 ≤ T_R f * c f := fun f => mul_nonneg (hT f) (hc f)
    refine ⟨Finset.sum_nonneg fun f _ => hTermNonneg f, ?_⟩
    rintro ⟨f₀, hTf₀, hcf₀⟩
    unfold f10IqInducedInvGSq
    have hSingle : T_R f₀ * c f₀ ≤ ∑ f : Fin n, T_R f * c f :=
      Finset.single_le_sum (fun f _ => hTermNonneg f) (Finset.mem_univ f₀)
    have hPos : 0 < T_R f₀ * c f₀ := mul_pos hTf₀ hcf₀
    linarith
  · intro n T₁ T₂ c₁ c₂
    unfold f10IqInducedInvGSq
    constructor
    · rw [← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun f _ => ?_
      ring
    · rw [← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun f _ => ?_
      ring
  · intro T_tot C_lat ma ma' δ hT hma hma' _hδ
    have hShift := f10iq_induced_log_shift T_tot C_lat ma ma' hma hma'
    refine ⟨hShift, ?_⟩
    have hPiPos : 0 < Real.pi := Real.pi_pos
    have hSlopePos : 0 < T_tot / (6 * Real.pi ^ 2) := div_pos hT (by positivity)
    have hInvPos : 0 < 6 * Real.pi ^ 2 / T_tot := div_pos (by positivity) hT
    have hTNe : T_tot ≠ 0 := ne_of_gt hT
    have h6PiNe : 6 * Real.pi ^ 2 ≠ 0 :=
      mul_ne_zero (by norm_num) (pow_ne_zero 2 (ne_of_gt hPiPos))
    have hInvL : (6 * Real.pi ^ 2 / T_tot) * (T_tot / (6 * Real.pi ^ 2)) = 1 := by
      rw [div_mul_div_comm, mul_comm (6 * Real.pi ^ 2) T_tot, div_self (mul_ne_zero hTNe h6PiNe)]
    have hInvR : (T_tot / (6 * Real.pi ^ 2)) * (6 * Real.pi ^ 2 / T_tot) = 1 := by
      rw [mul_comm, hInvL]
    have hAbs :
        |f10IqInducedLogModel T_tot C_lat ma' - f10IqInducedLogModel T_tot C_lat ma| =
          (T_tot / (6 * Real.pi ^ 2)) * |Real.log (ma' / ma)| := by
      rw [hShift, abs_mul, abs_neg, abs_of_pos hSlopePos]
    rw [hAbs]
    constructor
    · intro hLe
      have hMul := mul_le_mul_of_nonneg_left hLe (le_of_lt hInvPos)
      calc
        |Real.log (ma' / ma)|
            = ((6 * Real.pi ^ 2 / T_tot) * (T_tot / (6 * Real.pi ^ 2))) * |Real.log (ma' / ma)| := by
              rw [hInvL, one_mul]
        _ = (6 * Real.pi ^ 2 / T_tot) * ((T_tot / (6 * Real.pi ^ 2)) * |Real.log (ma' / ma)|) := by
              ring
        _ ≤ (6 * Real.pi ^ 2 / T_tot) * δ := hMul
    · intro hLe
      have hMul := mul_le_mul_of_nonneg_left hLe (le_of_lt hSlopePos)
      calc
        (T_tot / (6 * Real.pi ^ 2)) * |Real.log (ma' / ma)|
            ≤ (T_tot / (6 * Real.pi ^ 2)) * ((6 * Real.pi ^ 2 / T_tot) * δ) := hMul
        _ = ((T_tot / (6 * Real.pi ^ 2)) * (6 * Real.pi ^ 2 / T_tot)) * δ := by ring
        _ = δ := by rw [hInvR, one_mul]
  · intro T_tot C_lat ma ma' hT80 hma hma'
    have hT : 0 < T_tot := by linarith
    have hPiPos : 0 < Real.pi := Real.pi_pos
    have h6PiSqPos : 0 < 6 * Real.pi ^ 2 := by positivity
    have h6PiSqLt : 6 * Real.pi ^ 2 < (5922 / 100 : ℝ) := f10iq_six_pi_sq_lt
    have hShift := f10iq_induced_log_shift T_tot C_lat ma ma' hma hma'
    have hSlopePos : 0 < T_tot / (6 * Real.pi ^ 2) := div_pos hT h6PiSqPos
    have hAbs :
        |f10IqInducedLogModel T_tot C_lat ma' - f10IqInducedLogModel T_tot C_lat ma| =
          (T_tot * |Real.log (ma' / ma)|) / (6 * Real.pi ^ 2) := by
      rw [hShift, abs_mul, abs_neg, abs_of_pos hSlopePos]
      ring
    have hGt :
        (1 / 1000 : ℝ) ≤ |Real.log (ma' / ma)| →
          (134 / 100000 : ℝ) <
            |f10IqInducedLogModel T_tot C_lat ma' - f10IqInducedLogModel T_tot C_lat ma| := by
      intro hLogGe
      rw [hAbs, lt_div_iff₀ h6PiSqPos]
      have hProdGe : (80 : ℝ) * (1 / 1000 : ℝ) ≤ T_tot * |Real.log (ma' / ma)| :=
        mul_le_mul hT80 hLogGe (by norm_num) (by linarith)
      linarith
    refine ⟨hGt, ?_⟩
    intro hDeltaLe
    by_contra hNotLt
    have hGe : (1 / 1000 : ℝ) ≤ |Real.log (ma' / ma)| := le_of_not_gt hNotLt
    have hExceed := hGt hGe
    linarith

/-! ## Section 2: Coherent `W(F₄)` Collins-Perez Cancellation & Zero-Variance Separation (`U3`) -/

/-- Integer coordinates of the `12` positive roots `e_μ ± e_ν` (`0 ≤ μ < ν ≤ 3`) of `D₄`. -/
def f10IqD4PosRootCoord (k m : ℕ) : ℤ :=
  match k, m with
  | 0, 0 => 1 | 0, 1 => 1
  | 1, 0 => 1 | 1, 1 => -1
  | 2, 0 => 1 | 2, 2 => 1
  | 3, 0 => 1 | 3, 2 => -1
  | 4, 0 => 1 | 4, 3 => 1
  | 5, 0 => 1 | 5, 3 => -1
  | 6, 1 => 1 | 6, 2 => 1
  | 7, 1 => 1 | 7, 2 => -1
  | 8, 1 => 1 | 8, 3 => 1
  | 9, 1 => 1 | 9, 3 => -1
  | 10, 2 => 1 | 10, 3 => 1
  | 11, 2 => 1 | 11, 3 => -1
  | _, _ => 0

/-- All `24` integer nearest-neighbor roots `±e_μ ± e_ν` (`μ < ν`) of the 4D `D₄` lattice. -/
def f10IqD4RootInt (i : Fin 24) (μ : Fin 4) : ℤ :=
  if i.val < 12 then f10IqD4PosRootCoord i.val μ.val
  else -f10IqD4PosRootCoord (i.val - 12) μ.val

/-- Real-valued `24` roots of `D₄`. -/
def f10IqD4Root (i : Fin 24) (μ : Fin 4) : ℝ :=
  (f10IqD4RootInt i μ : ℝ)

/-- Integer Kronecker delta `δ_{μν}` on `Fin 4`. -/
def f10IqDeltaInt (μ ν : Fin 4) : ℤ :=
  if μ = ν then 1 else 0

/-- Real Kronecker delta `δ_{μν}` on `Fin 4`. -/
def f10IqDelta (μ ν : Fin 4) : ℝ :=
  if μ = ν then 1 else 0

/-- Integer Collins-Perez dim-4 traceless Lorentz-violation tensor `4 r_μ r_ν - ‖r‖² δ_{μν}`
    evaluated on root `i : Fin 24` of `D₄`. -/
def f10IqD4CpTensorInt (i : Fin 24) (μ ν : Fin 4) : ℤ :=
  4 * f10IqD4RootInt i μ * f10IqD4RootInt i ν -
    (∑ a : Fin 4, (f10IqD4RootInt i a) ^ 2) * f10IqDeltaInt μ ν

/-- Real Collins-Perez dim-4 traceless Lorentz-violation tensor `4 r_μ r_ν - ‖r‖² δ_{μν}`
    evaluated on any vector `r : Fin 4 → ℝ`. -/
def f10IqCpTensor (r : Fin 4 → ℝ) (μ ν : Fin 4) : ℝ :=
  4 * r μ * r ν - (∑ a : Fin 4, (r a) ^ 2) * f10IqDelta μ ν

/-- Uniform orbit mean `(1 / m) ∑_i O(i)` across `m` foliation orientations. -/
noncomputable def f10IqUniformMean {m : ℕ} (O : Fin m → ℝ) : ℝ :=
  (1 / (m : ℝ)) * ∑ i : Fin m, O i

/-- Incoherent stochastic slice-to-slice variance `(1 / m) ∑_i (O(i) - μ)²` across `m` slices. -/
noncomputable def f10IqIncoherentVar {m : ℕ} (O : Fin m → ℝ) : ℝ :=
  (1 / (m : ℝ)) * ∑ i : Fin m, (O i - f10IqUniformMean O) ^ 2

private theorem f10iq_cast_delta (μ ν : Fin 4) :
    (f10IqDeltaInt μ ν : ℝ) = f10IqDelta μ ν := by
  unfold f10IqDeltaInt f10IqDelta
  by_cases h : μ = ν
  · simp only [h, ↓reduceIte, Int.cast_one]
  · simp only [h, ↓reduceIte, Int.cast_zero]

private theorem f10iq_cast_cp (i : Fin 24) (μ ν : Fin 4) :
    (f10IqD4CpTensorInt i μ ν : ℝ) = f10IqCpTensor (f10IqD4Root i) μ ν := by
  unfold f10IqD4CpTensorInt f10IqCpTensor f10IqD4Root
  simp only [Int.cast_sub, Int.cast_mul, Int.cast_sum, Int.cast_pow, Int.cast_ofNat,
    f10iq_cast_delta]

private theorem f10iq_d4_cp_int_facts :
    (∀ i : Fin 24, (∑ a : Fin 4, (f10IqD4RootInt i a) ^ 2) = 2) ∧
    (∀ i : Fin 24, (∑ μ : Fin 4, f10IqD4CpTensorInt i μ μ) = 0) ∧
    (∀ i : Fin 24, (∑ μ : Fin 4, ∑ ν : Fin 4, (f10IqD4CpTensorInt i μ ν) ^ 2) = 48) ∧
    (∀ μ ν : Fin 4, (∑ i : Fin 24, f10IqD4CpTensorInt i μ ν) = 0) ∧
    ((∑ i : Fin 24, (f10IqD4CpTensorInt i 0 0) ^ 2) = 96) := by
  decide

private theorem f10iq_mean_sq_decomp {m : ℕ} (hm : 0 < m) (f : Fin m → ℝ) :
    (1 / (m : ℝ)) * (∑ i : Fin m, (f i) ^ 2) =
      (f10IqUniformMean f) ^ 2 + f10IqIncoherentVar f := by
  have hmPos : (0 : ℝ) < (m : ℝ) := Nat.cast_pos.mpr hm
  have hmNe : (m : ℝ) ≠ 0 := ne_of_gt hmPos
  have hCancel : (1 / (m : ℝ)) * (m : ℝ) = 1 := one_div_mul_cancel hmNe
  unfold f10IqIncoherentVar
  set μ : ℝ := f10IqUniformMean f
  have hSumF : ∑ i : Fin m, f i = (m : ℝ) * μ := by
    dsimp only [μ, f10IqUniformMean]
    rw [← mul_assoc, mul_one_div_cancel hmNe, one_mul]
  have hExpand :
      ∑ i : Fin m, (f i - μ) ^ 2 =
        (∑ i : Fin m, (f i) ^ 2) - 2 * μ * (∑ i : Fin m, f i) + (m : ℝ) * μ ^ 2 := by
    have h1 :
        ∑ i : Fin m, (f i - μ) ^ 2 =
          ∑ i : Fin m, ((f i) ^ 2 + ((-2 * μ) * f i + μ ^ 2)) := by
      refine Finset.sum_congr rfl fun i _ => ?_
      ring
    rw [h1, Finset.sum_add_distrib, Finset.sum_add_distrib, ← Finset.mul_sum,
      Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
    ring
  rw [hExpand, hSumF]
  calc
    (1 / (m : ℝ)) * ∑ i : Fin m, (f i) ^ 2
        = (1 / (m : ℝ)) * ∑ i : Fin m, (f i) ^ 2 + μ ^ 2 * (1 - (1 / (m : ℝ)) * (m : ℝ)) := by
          rw [hCancel]; ring
    _ = μ ^ 2 +
          (1 / (m : ℝ)) *
            ((∑ i : Fin m, (f i) ^ 2) - 2 * μ * ((m : ℝ) * μ) + (m : ℝ) * μ ^ 2) := by
          ring

private theorem f10iq_incoherent_var_pos {m : ℕ} (hm : 0 < m) (O : Fin m → ℝ)
    (hNeq : ∃ i j : Fin m, O i ≠ O j) : 0 < f10IqIncoherentVar O := by
  rcases hNeq with ⟨i, j, hij⟩
  set μ : ℝ := f10IqUniformMean O
  have hOneNe : O i - μ ≠ 0 ∨ O j - μ ≠ 0 := by
    by_cases hi : O i - μ = 0
    · right
      intro hj
      exact hij (by linarith)
    · exact Or.inl hi
  have hTermPos : ∃ k : Fin m, 0 < (O k - μ) ^ 2 := by
    rcases hOneNe with hi | hj
    · exact ⟨i, lt_of_le_of_ne (sq_nonneg _) (Ne.symm (pow_ne_zero 2 hi))⟩
    · exact ⟨j, lt_of_le_of_ne (sq_nonneg _) (Ne.symm (pow_ne_zero 2 hj))⟩
  rcases hTermPos with ⟨k, hk⟩
  have hSumPos : 0 < ∑ t : Fin m, (O t - μ) ^ 2 := by
    have hSingle : (O k - μ) ^ 2 ≤ ∑ t : Fin m, (O t - μ) ^ 2 :=
      Finset.single_le_sum (fun t _ => sq_nonneg (O t - μ)) (Finset.mem_univ k)
    linarith
  unfold f10IqIncoherentVar
  have hmPos : (0 : ℝ) < (m : ℝ) := Nat.cast_pos.mpr hm
  exact mul_pos (div_pos (by norm_num) hmPos) hSumPos

/-- Headline 2 (`U3`): Exact coherent `W(F₄)` orbit-average cancellation of the dim-4
    Collins-Perez tensor, coherent zero variance versus incoherent positive variance, and the
    exact Pythagorean contraction defect of naive unitary averaging:
    1. Every `D₄` root `r` has `‖r‖² = 2`, traceless `T_CP(r)`, and nonzero Frobenius norm squared
       `‖T_CP(r)‖_F² = 48` (`= 12` on unit roots): a single fixed foliation cannot cancel `T_CP`.
    2. Exact coherent `W(F₄)` 24-root orbit-average cancellation:
       `(1 / 24) ∑_{i : Fin 24} (4 r_μ r_ν - ‖r‖² δ_{μν}) = 0` for all `μ, ν ∈ Fin 4`.
    3. Coherent pure-state / symmetric-generator dispersion is identically `0`, whereas any
       incoherent stochastic mixture of distinct slices (`∃ i j, O i ≠ O j`) has strictly positive
       variance `Var_inc(O) > 0` (concretely `= 1` on unit `T_CP^{00}` and `= 12` total on `D₄`).
    4. Exact Pythagorean contraction identity: for unit complex amplitudes `(re_i, im_i)` with
       `re_i² + im_i² = 1`, `r̄² + ī² + Var(re) + Var(im) = 1`, so naive linear averaging of
       distinct unitary operators strictly contracts (`r̄² + ī² < 1`), isolating the Hermitian
       generator / Euclidean-OS transfer-kernel requirement. -/
theorem thm_f10_iq_wf4_coherent_cp_cancellation_and_zero_variance :
    (∀ i : Fin 24,
      (∑ a : Fin 4, (f10IqD4Root i a) ^ 2) = 2 ∧
      (∑ μ : Fin 4, f10IqCpTensor (f10IqD4Root i) μ μ) = 0 ∧
      (∑ μ : Fin 4, ∑ ν : Fin 4, (f10IqCpTensor (f10IqD4Root i) μ ν) ^ 2) = 48) ∧
    (∀ μ ν : Fin 4,
      (1 / 24 : ℝ) * (∑ i : Fin 24, f10IqCpTensor (f10IqD4Root i) μ ν) = 0) ∧
    ((∀ (m : ℕ) (μ : ℝ), 0 < m →
        f10IqUniformMean (fun (_ : Fin m) => μ) = μ ∧
        f10IqIncoherentVar (fun (_ : Fin m) => μ) = 0) ∧
      (∀ (m : ℕ) (O : Fin m → ℝ), 0 < m →
        0 ≤ f10IqIncoherentVar O ∧
        ((∃ i j : Fin m, O i ≠ O j) → 0 < f10IqIncoherentVar O)) ∧
      f10IqIncoherentVar (fun i : Fin 24 => (1 / 2 : ℝ) * f10IqCpTensor (f10IqD4Root i) 0 0) = 1) ∧
    (∀ (m : ℕ) (re im : Fin m → ℝ), 0 < m →
      (∀ i : Fin m, (re i) ^ 2 + (im i) ^ 2 = 1) →
      (f10IqUniformMean re) ^ 2 + (f10IqUniformMean im) ^ 2 +
        (f10IqIncoherentVar re + f10IqIncoherentVar im) = 1 ∧
      ((∃ i j : Fin m, re i ≠ re j ∨ im i ≠ im j) →
        (f10IqUniformMean re) ^ 2 + (f10IqUniformMean im) ^ 2 < 1)) := by
  have hMeanZero : ∀ μ ν : Fin 4,
      ∑ i : Fin 24, f10IqCpTensor (f10IqD4Root i) μ ν = 0 := by
    intro μ ν
    have hInt := congrArg (Int.cast : ℤ → ℝ) (f10iq_d4_cp_int_facts.2.2.2.1 μ ν)
    simp only [Int.cast_sum, Int.cast_zero, f10iq_cast_cp] at hInt
    exact hInt
  refine ⟨?_, ?_, ⟨?_, ?_, ?_⟩, ?_⟩
  · intro i
    refine ⟨?_, ?_, ?_⟩
    · have hInt := congrArg (Int.cast : ℤ → ℝ) (f10iq_d4_cp_int_facts.1 i)
      simp only [Int.cast_sum, Int.cast_pow, Int.cast_ofNat] at hInt
      unfold f10IqD4Root
      exact hInt
    · have hInt := congrArg (Int.cast : ℤ → ℝ) (f10iq_d4_cp_int_facts.2.1 i)
      simp only [Int.cast_sum, Int.cast_zero, f10iq_cast_cp] at hInt
      exact hInt
    · have hInt := congrArg (Int.cast : ℤ → ℝ) (f10iq_d4_cp_int_facts.2.2.1 i)
      simp only [Int.cast_sum, Int.cast_pow, Int.cast_ofNat, f10iq_cast_cp] at hInt
      exact hInt
  · intro μ ν
    rw [hMeanZero μ ν, mul_zero]
  · intro m μ hm
    have hmNe : (m : ℝ) ≠ 0 := ne_of_gt (Nat.cast_pos.mpr hm)
    have hMean : f10IqUniformMean (fun (_ : Fin m) => μ) = μ := by
      unfold f10IqUniformMean
      rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul, ← mul_assoc,
        one_div_mul_cancel hmNe, one_mul]
    refine ⟨hMean, ?_⟩
    unfold f10IqIncoherentVar
    rw [hMean]
    simp
  · intro m O hm
    refine ⟨?_, f10iq_incoherent_var_pos hm O⟩
    unfold f10IqIncoherentVar
    have hmPos : (0 : ℝ) < (m : ℝ) := Nat.cast_pos.mpr hm
    exact mul_nonneg (div_nonneg (by norm_num) (le_of_lt hmPos))
      (Finset.sum_nonneg fun i _ => sq_nonneg _)
  · have hSumSq :
        ∑ i : Fin 24, (f10IqCpTensor (f10IqD4Root i) 0 0) ^ 2 = 96 := by
      have hInt := congrArg (Int.cast : ℤ → ℝ) f10iq_d4_cp_int_facts.2.2.2.2
      simp only [Int.cast_sum, Int.cast_pow, Int.cast_ofNat, f10iq_cast_cp] at hInt
      exact hInt
    have hMean0 :
        f10IqUniformMean (fun i : Fin 24 => (1 / 2 : ℝ) * f10IqCpTensor (f10IqD4Root i) 0 0) = 0 := by
      unfold f10IqUniformMean
      rw [← Finset.mul_sum, hMeanZero 0 0]
      ring
    unfold f10IqIncoherentVar
    rw [hMean0]
    have hSimp :
        ∑ i : Fin 24, ((1 / 2 : ℝ) * f10IqCpTensor (f10IqD4Root i) 0 0 - 0) ^ 2 =
          (1 / 4 : ℝ) * ∑ i : Fin 24, (f10IqCpTensor (f10IqD4Root i) 0 0) ^ 2 := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun i _ => ?_
      ring
    rw [hSimp, hSumSq]
    norm_num
  · intro m re im hm hUnit
    have hmPos : (0 : ℝ) < (m : ℝ) := Nat.cast_pos.mpr hm
    have hmNe : (m : ℝ) ≠ 0 := ne_of_gt hmPos
    have hRe := f10iq_mean_sq_decomp hm re
    have hIm := f10iq_mean_sq_decomp hm im
    have hSumUnit :
        (1 / (m : ℝ)) * (∑ i : Fin m, (re i) ^ 2) + (1 / (m : ℝ)) * (∑ i : Fin m, (im i) ^ 2) = 1 := by
      rw [← mul_add, ← Finset.sum_add_distrib]
      have hAll1 : ∑ i : Fin m, ((re i) ^ 2 + (im i) ^ 2) = (m : ℝ) := by
        have hEq : ∑ i : Fin m, ((re i) ^ 2 + (im i) ^ 2) = ∑ _i : Fin m, (1 : ℝ) :=
          Finset.sum_congr rfl fun i _ => hUnit i
        rw [hEq, Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul, mul_one]
      rw [hAll1]
      exact one_div_mul_cancel hmNe
    have hPyth :
        (f10IqUniformMean re) ^ 2 + (f10IqUniformMean im) ^ 2 +
          (f10IqIncoherentVar re + f10IqIncoherentVar im) = 1 := by
      linarith
    refine ⟨hPyth, ?_⟩
    rintro ⟨i, j, hij⟩
    have hVarRe0 : 0 ≤ f10IqIncoherentVar re :=
      mul_nonneg (div_nonneg (by norm_num) (le_of_lt hmPos))
        (Finset.sum_nonneg fun k _ => sq_nonneg _)
    have hVarIm0 : 0 ≤ f10IqIncoherentVar im :=
      mul_nonneg (div_nonneg (by norm_num) (le_of_lt hmPos))
        (Finset.sum_nonneg fun k _ => sq_nonneg _)
    rcases hij with hReNe | hImNe
    · have hPos := f10iq_incoherent_var_pos hm re ⟨i, j, hReNe⟩
      linarith
    · have hPos := f10iq_incoherent_var_pos hm im ⟨i, j, hImNe⟩
      linarith

/-! ## Section 3: Tomboulis / Migdal-Kadanoff Character Decimation Monotonicity (`F-1`) -/

/-- Exact `k`-step Tomboulis / Migdal-Kadanoff decimation character map `c^{(k)} = c^{b^k}` for
    blocking factor `b ≥ 2`. -/
def f10IqMkChar (b : ℕ) (c : ℝ) (k : ℕ) : ℝ :=
  c ^ (b ^ k)

/-- Effective lattice string tension `σ_k = -ln(c^{(k)}) / 2^k` at linear blocking scale `2^k`. -/
noncomputable def f10IqMkSigma2k (b : ℕ) (c : ℝ) (k : ℕ) : ℝ :=
  -Real.log (f10IqMkChar b c k) / (2 : ℝ) ^ k

/-- Area-scaled effective string tension `σ_area,k = -ln(c^{(k)}) / b^k`. -/
noncomputable def f10IqMkSigmaArea (b : ℕ) (c : ℝ) (k : ℕ) : ℝ :=
  -Real.log (f10IqMkChar b c k) / (b : ℝ) ^ k

/-- Headline 3 (`F-1`): Exact Tomboulis / Migdal-Kadanoff character positivity, super-exponential
    decay, positive effective string tension, and explicit Clay Millennium Tier-C boundary:
    1. Exact recursion `c^{(0)} = c`, `c^{(k+1)} = (c^{(k)})^b`, positivity & unit boundedness
       `0 < c^{(k)} < 1`, strict decay `c^{(k+1)} < c^{(k)}`, and Archimedean super-exponential
       convergence `∀ ε > 0, ∃ K, ∀ k ≥ K, c^{(k)} < ε` for all `b ≥ 2`, `c ∈ (0, 1)`.
    2. Monotone bracket preservation `cLo ≤ cHi → cLo^{(k)} ≤ cHi^{(k)}` and exact strong-coupling
       fixed point `0^{(k)} = 0`.
    3. Strictly positive effective string tension `σ_k = (b^k / 2^k) (-ln c) > 0` at every RG step
       `k`, with exact `D₄` `b = 4` area-scaling invariance `σ_area,k = -ln c > 0` and
       `σ_k = 2^k (-ln c)`.
    4. Honest Tier-C Clay Millennium boundary: if an uncontrolled nonnegative inter-plaquette
       correlation remainder `R(k)` separates the exact 4D Wilson character `c_exact(k) = c^{(k)} + R(k)`
       from the decimated bound, `c^{(k)} → 0` alone does not rule out `c_exact(k) = 1` for all `k`. -/
theorem thm_f10_iq_tomboulis_mk_decimation_monotonicity :
    (∀ (b : ℕ) (c : ℝ), 2 ≤ b → 0 < c → c < 1 →
      f10IqMkChar b c 0 = c ∧
      (∀ k : ℕ, f10IqMkChar b c (k + 1) = (f10IqMkChar b c k) ^ b) ∧
      (∀ k : ℕ, 0 < f10IqMkChar b c k ∧ f10IqMkChar b c k < 1) ∧
      (∀ k : ℕ, f10IqMkChar b c (k + 1) < f10IqMkChar b c k) ∧
      (∀ ε : ℝ, 0 < ε → ∃ K : ℕ, ∀ k : ℕ, K ≤ k → f10IqMkChar b c k < ε)) ∧
    (∀ (b : ℕ) (cLo cHi : ℝ), 2 ≤ b → 0 ≤ cLo → cLo ≤ cHi →
      (∀ k : ℕ, f10IqMkChar b cLo k ≤ f10IqMkChar b cHi k) ∧
      (∀ k : ℕ, f10IqMkChar b 0 k = 0)) ∧
    (∀ (b : ℕ) (c : ℝ), 2 ≤ b → 0 < c → c < 1 →
      (∀ k : ℕ,
        f10IqMkSigma2k b c k = ((b : ℝ) ^ k / (2 : ℝ) ^ k) * (-Real.log c) ∧
        0 < f10IqMkSigma2k b c k) ∧
      (∀ k : ℕ,
        f10IqMkSigmaArea 4 c k = -Real.log c ∧
        0 < f10IqMkSigmaArea 4 c k ∧
        f10IqMkSigma2k 4 c k = (2 : ℝ) ^ k * (-Real.log c))) ∧
    (∀ (b : ℕ) (c : ℝ), 2 ≤ b → 0 < c → c < 1 →
      ∃ R : ℕ → ℝ, (∀ k : ℕ, 0 < R k) ∧ (∀ k : ℕ, f10IqMkChar b c k + R k = 1)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro b c hb hc0 hc1
    have h0 : f10IqMkChar b c 0 = c := by
      unfold f10IqMkChar
      simp
    have hRec : ∀ k : ℕ, f10IqMkChar b c (k + 1) = (f10IqMkChar b c k) ^ b := by
      intro k
      unfold f10IqMkChar
      rw [pow_succ, pow_mul]
    have hBounds : ∀ k : ℕ, 0 < f10IqMkChar b c k ∧ f10IqMkChar b c k < 1 := by
      intro k
      unfold f10IqMkChar
      have hPowPos : 0 < b ^ k := Nat.pow_pos (by omega)
      refine ⟨pow_pos hc0 (b ^ k), ?_⟩
      have h := f10iq_pow_strict_anti_exp hc0 hc1 hPowPos
      simpa using h
    have hStrict : ∀ k : ℕ, f10IqMkChar b c (k + 1) < f10IqMkChar b c k := by
      intro k
      unfold f10IqMkChar
      have hPowPos : 0 < b ^ k := Nat.pow_pos (by omega)
      have hExpLt : b ^ k < b ^ (k + 1) := by
        rw [pow_succ]
        nlinarith
      exact f10iq_pow_strict_anti_exp hc0 hc1 hExpLt
    have hConv : ∀ ε : ℝ, 0 < ε → ∃ K : ℕ, ∀ k : ℕ, K ≤ k → f10IqMkChar b c k < ε := by
      intro ε hε
      set t : ℝ := (1 - c) / c
      have hcNe : c ≠ 0 := ne_of_gt hc0
      have htPos : 0 < t := div_pos (by linarith) hc0
      have h1pt : 1 + t = 1 / c := by
        dsimp only [t]
        calc
          1 + (1 - c) / c = c / c + (1 - c) / c := by rw [div_self hcNe]
          _ = (c + (1 - c)) / c := by rw [← add_div]
          _ = 1 / c := by ring
      rcases exists_nat_gt (1 / (ε * t)) with ⟨K, hK⟩
      refine ⟨K, fun k hk => ?_⟩
      unfold f10IqMkChar
      have hBkGe : k + 1 ≤ b ^ k := f10iq_nat_ge_pow_ge hb k
      have hKltBk : (K : ℝ) < ((b ^ k : ℕ) : ℝ) :=
        Nat.cast_lt.mpr (by omega : K < b ^ k)
      have hGt : 1 / (ε * t) < ((b ^ k : ℕ) : ℝ) := lt_trans hK hKltBk
      have hDtPos : 0 < ε * t := mul_pos hε htPos
      have h1Lt : 1 < ((b ^ k : ℕ) : ℝ) * (ε * t) := by
        have hEq : 1 / (ε * t) * (ε * t) = 1 := div_mul_cancel₀ 1 (ne_of_gt hDtPos)
        nlinarith
      have hBern : 1 + ((b ^ k : ℕ) : ℝ) * t ≤ (1 / c) ^ (b ^ k) := by
        rw [← h1pt]
        exact f10iq_bernoulli_add t (le_of_lt htPos) (b ^ k)
      have hEpsMul : 1 < ε * (1 / c) ^ (b ^ k) := by nlinarith
      have hPowPos : 0 < c ^ (b ^ k) := pow_pos hc0 (b ^ k)
      have hProd : (1 / c) ^ (b ^ k) * c ^ (b ^ k) = 1 := f10iq_inv_mul_pow c hcNe (b ^ k)
      have hMul := mul_lt_mul_of_pos_left hEpsMul hPowPos
      have hRhs : c ^ (b ^ k) * (ε * (1 / c) ^ (b ^ k)) = ε * ((1 / c) ^ (b ^ k) * c ^ (b ^ k)) := by
        ring
      rw [mul_one, hRhs, hProd, mul_one] at hMul
      exact hMul
    exact ⟨h0, hRec, hBounds, hStrict, hConv⟩
  · intro b cLo cHi hb hcLo hLe
    refine ⟨fun k => f10iq_pow_mono_base hcLo hLe (b ^ k), ?_⟩
    intro k
    unfold f10IqMkChar
    have hPowPos : 0 < b ^ k := Nat.pow_pos (by omega)
    obtain ⟨m, hm⟩ := Nat.exists_eq_succ_of_ne_zero (Nat.ne_of_gt hPowPos)
    rw [hm, pow_succ, mul_zero]
  · intro b c hb hc0 hc1
    have hNegLog : 0 < -Real.log c := by
      have h := f10iq_log_neg_of_lt_one hc0 hc1
      linarith
    refine ⟨?_, ?_⟩
    · intro k
      have hFormula : f10IqMkSigma2k b c k = ((b : ℝ) ^ k / (2 : ℝ) ^ k) * (-Real.log c) := by
        unfold f10IqMkSigma2k f10IqMkChar
        rw [f10iq_log_pow hc0 (b ^ k)]
        push_cast
        ring
      refine ⟨hFormula, ?_⟩
      rw [hFormula]
      have hbPos : (0 : ℝ) < (b : ℝ) := Nat.cast_pos.mpr (by omega)
      exact mul_pos (div_pos (pow_pos hbPos k) (pow_pos (by norm_num) k)) hNegLog
    · intro k
      have hArea : f10IqMkSigmaArea 4 c k = -Real.log c := by
        unfold f10IqMkSigmaArea f10IqMkChar
        rw [f10iq_log_pow hc0 (4 ^ k)]
        push_cast
        have h4kNe : (4 : ℝ) ^ k ≠ 0 := pow_ne_zero k (by norm_num)
        rw [div_eq_iff h4kNe]
        ring
      have hSig4 : f10IqMkSigma2k 4 c k = (2 : ℝ) ^ k * (-Real.log c) := by
        unfold f10IqMkSigma2k f10IqMkChar
        rw [f10iq_log_pow hc0 (4 ^ k)]
        push_cast
        have h2kNe : (2 : ℝ) ^ k ≠ 0 := pow_ne_zero k (by norm_num)
        rw [f10iq_four_pow k, div_eq_iff h2kNe]
        ring
      exact ⟨hArea, by rw [hArea]; exact hNegLog, hSig4⟩
  · intro b c hb hc0 hc1
    refine ⟨fun k => 1 - f10IqMkChar b c k, ?_, fun k => by ring⟩
    intro k
    unfold f10IqMkChar
    have hPowPos : 0 < b ^ k := Nat.pow_pos (by omega)
    have hLt1 : c ^ (b ^ k) < 1 := by
      have h := f10iq_pow_strict_anti_exp hc0 hc1 hPowPos
      simpa using h
    linarith

/-! ## Section 4: `ℤ[ζ₉]` 9-Role Orthogonal Qualia-Space Geometry (`F-5`) -/

/-- `C`-odd signed valence coordinate (projection onto the uniform trace axis in `ℝ⁹`). -/
noncomputable def f10IqValenceMean (v : Fin 9 → ℝ) : ℝ :=
  (1 / 9 : ℝ) * ∑ i : Fin 9, v i

/-- `1`-dimensional valence projection `V(v)` of a 9-role internal state `v : Fin 9 → ℝ`. -/
noncomputable def f10IqValencePart (v : Fin 9 → ℝ) (_i : Fin 9) : ℝ :=
  f10IqValenceMean v

/-- `8`-dimensional traceless quality projection `Q(v)` orthogonal to the valence axis. -/
noncomputable def f10IqQualityPart (v : Fin 9 → ℝ) (i : Fin 9) : ℝ :=
  v i - f10IqValenceMean v

/-- `C`-conjugation polarity flip `v ↦ -v` on the 9-role state space. -/
def f10IqCFlip (v : Fin 9 → ℝ) (i : Fin 9) : ℝ :=
  -v i

/-- 1D integer orthogonal basis of `ℝ³`: `u₀ = (1,1,1)`, `u₁ = (1,-1,0)`, `u₂ = (1,1,-2)`. -/
def f10IqU3Int (k j : ℕ) : ℤ :=
  match k, j with
  | 0, 0 => 1 | 0, 1 => 1  | 0, 2 => 1
  | 1, 0 => 1 | 1, 1 => -1 | 1, 2 => 0
  | 2, 0 => 1 | 2, 1 => 1  | 2, 2 => -2
  | _, _ => 0

/-- Explicit `9 × 9` integer Kronecker `ℤ₃ × ℤ₃` orthogonal basis of `ℤ[ζ₉]` 9-role space:
    axis `0` is the `1`-dim valence trace `(1,...,1)`, and axes `1..8` span the `8`-dim traceless
    quality manifold. -/
def f10IqQualiaBasisInt (a i : Fin 9) : ℤ :=
  f10IqU3Int (a.val / 3) (i.val / 3) * f10IqU3Int (a.val % 3) (i.val % 3)

/-- Real-valued `9 × 9` orthogonal `1 + 8` Kronecker basis of the 9-role qualia space. -/
def f10IqQualiaBasis (a i : Fin 9) : ℝ :=
  (f10IqQualiaBasisInt a i : ℝ)

private theorem f10iq_qualia_int_basis_facts :
    (∀ i : Fin 9, f10IqQualiaBasisInt 0 i = 1) ∧
    (∀ a : Fin 9, a ≠ 0 → ∑ i : Fin 9, f10IqQualiaBasisInt a i = 0) ∧
    (∀ a b : Fin 9, a ≠ b →
      ∑ i : Fin 9, f10IqQualiaBasisInt a i * f10IqQualiaBasisInt b i = 0) ∧
    (∀ a : Fin 9, 0 < ∑ i : Fin 9, (f10IqQualiaBasisInt a i) ^ 2) ∧
    (∑ i : Fin 9, (f10IqQualiaBasisInt 0 i) ^ 2 = 9) := by
  decide

/-- Headline 4 (`F-5`): Exact `ℤ[ζ₉]` 9-role orthogonal `1 + 8 = 9` qualia-space decomposition:
    1. Explicit `9 × 9` orthogonal Kronecker `ℤ₃ × ℤ₃` basis decomposing `ℝ⁹` into `1` valence axis
       (`a = 0`, norm² `9`) and `8` pairwise-orthogonal nonzero traceless quality axes (`a ≠ 0`).
    2. Exact orthogonal direct-sum reconstruction `v = V(v) + Q(v)`, zero quality trace
       `∑ Q(v) = 0`, orthogonality `∑ V(v) Q(v) = 0`, and Pythagorean norm split
       `‖v‖² = 9 V(v)² + ‖Q(v)‖²`.
    3. Exact invariance of valence and quality norm under every role permutation `σ : Fin 9 ≃ Fin 9`
       (including the `216`-element affine symmetry group `ASL(2, 3)`).
    4. Exact `C`-odd valence sign flip `V(-v) = -V(v)`, vanishing valence on `C`-fixed states
       (`-v = v → V(v) = 0`), and `C`-even unsigned quality-norm invariance `‖Q(-v)‖² = ‖Q(v)‖²`. -/
theorem thm_f10_iq_z9_qualia_orthogonal_decomposition :
    ((1 + 8 = 9) ∧
      (∀ i : Fin 9, f10IqQualiaBasis 0 i = 1) ∧
      (∀ a : Fin 9, a ≠ 0 → ∑ i : Fin 9, f10IqQualiaBasis a i = 0) ∧
      (∀ a b : Fin 9, a ≠ b →
        ∑ i : Fin 9, f10IqQualiaBasis a i * f10IqQualiaBasis b i = 0) ∧
      (∀ a : Fin 9, 0 < ∑ i : Fin 9, (f10IqQualiaBasis a i) ^ 2)) ∧
    (∀ v : Fin 9 → ℝ,
      (∀ i : Fin 9, v i = f10IqValencePart v i + f10IqQualityPart v i) ∧
      (∑ i : Fin 9, f10IqQualityPart v i = 0) ∧
      (∑ i : Fin 9, f10IqValencePart v i * f10IqQualityPart v i = 0) ∧
      (∑ i : Fin 9, (v i) ^ 2 =
        9 * (f10IqValenceMean v) ^ 2 + ∑ i : Fin 9, (f10IqQualityPart v i) ^ 2)) ∧
    (∀ (v : Fin 9 → ℝ) (σ : Fin 9 ≃ Fin 9),
      f10IqValenceMean (fun i => v (σ i)) = f10IqValenceMean v ∧
      (∑ i : Fin 9, (f10IqQualityPart (fun j => v (σ j)) i) ^ 2 =
        ∑ i : Fin 9, (f10IqQualityPart v i) ^ 2)) ∧
    (∀ v : Fin 9 → ℝ,
      f10IqValenceMean (f10IqCFlip v) = -f10IqValenceMean v ∧
      (f10IqCFlip v = v → f10IqValenceMean v = 0) ∧
      (∑ i : Fin 9, (f10IqQualityPart (f10IqCFlip v) i) ^ 2 =
        ∑ i : Fin 9, (f10IqQualityPart v i) ^ 2)) := by
  refine ⟨⟨by omega, ?_, ?_, ?_, ?_⟩, ?_, ?_, ?_⟩
  · intro i
    have hInt := congrArg (Int.cast : ℤ → ℝ) (f10iq_qualia_int_basis_facts.1 i)
    simp only [Int.cast_one] at hInt
    unfold f10IqQualiaBasis
    exact hInt
  · intro a ha
    have hInt := congrArg (Int.cast : ℤ → ℝ) (f10iq_qualia_int_basis_facts.2.1 a ha)
    simp only [Int.cast_sum, Int.cast_zero] at hInt
    unfold f10IqQualiaBasis
    exact hInt
  · intro a b hab
    have hInt := congrArg (Int.cast : ℤ → ℝ) (f10iq_qualia_int_basis_facts.2.2.1 a b hab)
    simp only [Int.cast_sum, Int.cast_mul, Int.cast_zero] at hInt
    unfold f10IqQualiaBasis
    exact hInt
  · intro a
    have hInt : (0 : ℤ) < ∑ i : Fin 9, (f10IqQualiaBasisInt a i) ^ 2 :=
      f10iq_qualia_int_basis_facts.2.2.2.1 a
    have hCast :
        ((0 : ℤ) : ℝ) < ((∑ i : Fin 9, (f10IqQualiaBasisInt a i) ^ 2 : ℤ) : ℝ) :=
      Int.cast_lt.mpr hInt
    simp only [Int.cast_zero, Int.cast_sum, Int.cast_pow] at hCast
    unfold f10IqQualiaBasis
    exact hCast
  · intro v
    have hTrace0 : ∑ i : Fin 9, f10IqQualityPart v i = 0 := by
      unfold f10IqQualityPart f10IqValenceMean
      rw [Finset.sum_sub_distrib, Finset.sum_const, Finset.card_univ, Fintype.card_fin,
        nsmul_eq_mul, Nat.cast_ofNat]
      ring
    have hOrth : ∑ i : Fin 9, f10IqValencePart v i * f10IqQualityPart v i = 0 := by
      unfold f10IqValencePart
      rw [← Finset.mul_sum, hTrace0, mul_zero]
    have hPyth :
        ∑ i : Fin 9, (v i) ^ 2 =
          9 * (f10IqValenceMean v) ^ 2 + ∑ i : Fin 9, (f10IqQualityPart v i) ^ 2 := by
      have hExpand :
          ∑ i : Fin 9, (v i) ^ 2 =
            ∑ i : Fin 9,
              ((f10IqValencePart v i) ^ 2 +
                (2 * (f10IqValencePart v i * f10IqQualityPart v i) + (f10IqQualityPart v i) ^ 2)) := by
        refine Finset.sum_congr rfl fun i _ => ?_
        unfold f10IqValencePart f10IqQualityPart
        ring
      rw [hExpand, Finset.sum_add_distrib, Finset.sum_add_distrib, ← Finset.mul_sum, hOrth,
        mul_zero, zero_add]
      unfold f10IqValencePart
      rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul, Nat.cast_ofNat]
    refine ⟨fun i => by unfold f10IqValencePart f10IqQualityPart; ring, hTrace0, hOrth, hPyth⟩
  · intro v σ
    have hSumEq : ∑ i : Fin 9, v (σ i) = ∑ i : Fin 9, v i :=
      Fintype.sum_equiv σ (fun i => v (σ i)) v fun _ => rfl
    have hMeanEq : f10IqValenceMean (fun i => v (σ i)) = f10IqValenceMean v := by
      unfold f10IqValenceMean
      rw [hSumEq]
    refine ⟨hMeanEq, ?_⟩
    have hPermSq :
        ∑ i : Fin 9, (v (σ i) - f10IqValenceMean v) ^ 2 =
          ∑ i : Fin 9, (v i - f10IqValenceMean v) ^ 2 :=
      Fintype.sum_equiv σ (fun i => (v (σ i) - f10IqValenceMean v) ^ 2)
        (fun i => (v i - f10IqValenceMean v) ^ 2) fun _ => rfl
    unfold f10IqQualityPart
    rw [hMeanEq, hPermSq]
  · intro v
    have hMeanFlip : f10IqValenceMean (f10IqCFlip v) = -f10IqValenceMean v := by
      unfold f10IqValenceMean f10IqCFlip
      rw [Finset.sum_neg_distrib]
      ring
    refine ⟨hMeanFlip, ?_, ?_⟩
    · intro hFix
      have hEq : f10IqValenceMean (f10IqCFlip v) = f10IqValenceMean v :=
        congrArg f10IqValenceMean hFix
      linarith
    · unfold f10IqQualityPart
      rw [hMeanFlip]
      refine Finset.sum_congr rfl fun i _ => ?_
      unfold f10IqCFlip
      ring

/-! ## Section 5: Hardware-Ready `[[12, 1, 4]]₃` FLM Petz Witness Threshold (`WP-11A`) -/

/-- Exact Tier-A Bayes post-selected survival probability `(1 - p) / (1 - r_leak p)` per 2-qubit
    gate when fraction `r_leak ∈ (0, 1)` of Pauli errors leak outside the logical qutrit subspace. -/
noncomputable def f10IqBayesKeepProb (rLeak p : ℝ) : ℝ :=
  (1 - p) / (1 - rLeak * p)

/-- Depolarizing attenuation model `ΔS_PA(p) = Δ₀ (1 - p)^{2g}` for two-copy Petz/swap-test
    evaluation of a circuit with `g` entangling gates. -/
def f10IqWitnessDepol (Δ0 : ℝ) (g : ℕ) (p : ℝ) : ℝ :=
  Δ0 * (1 - p) ^ (2 * g)

/-- Headline 5 (`WP-11A`): Exact `[[12, 1, 4]]₃` FLM Petz witness positivity, Bayes leakage
    advantage, and Ba-137 vs 24-qubit hardware deployment thresholds:
    1. Tier-A Bayes leakage survival strictly beats raw depolarizing survival
       (`1 - p < (1 - p) / (1 - r_leak p) < 1`), strictly improving from intra-qutrit `r = 4/15`
       to inter-qutrit `r = 44/135`.
    2. Strict positivity `ΔS_PA(p) > 0` for all `Δ₀ > 0`, `p ∈ [0, 1)`, strictly separating the
       encoded `[[12, 1, 4]]₃` holographic witness from the `0` unencoded / `ZX` null control.
    3. Strict anti-monotonicity in `p` and threshold clearance: whenever `ΔS_PA(p*) ≥ τ > 0`,
       every hardware error rate `p ∈ [0, p*)` satisfies `ΔS_PA(p) > τ > 0`.
    4. Native trapped-ion Ba-137 (`g = 29`) strictly dominates 24-qubit compiled `6×D` perturbation
       (`g = 228`) at every `p ∈ (0, 1)`, with certified visibility brackets:
       - `p = 3×10⁻³` (IonQ Forte-1): Ba-137 visibility `> 4/5 > 1/5`,
       - `p = 10⁻³` (Quantinuum H2): 24-qubit perturbation visibility `> 1/2 > 1/5`,
       - `p = 10⁻²` (noisy 1% regime): 24-qubit perturbation washed out `< 1/15 < 1/5`. -/
theorem thm_f10_iq_slice12_petz_flm_threshold :
    (∀ rLeak p : ℝ, 0 < rLeak → rLeak < 1 → 0 < p → p < 1 →
      1 - p < f10IqBayesKeepProb rLeak p ∧ f10IqBayesKeepProb rLeak p < 1) ∧
    (∀ p : ℝ, 0 < p → p < 1 →
      f10IqBayesKeepProb (4 / 15 : ℝ) p < f10IqBayesKeepProb (44 / 135 : ℝ) p) ∧
    (∀ (Δ0 : ℝ) (g : ℕ) (p : ℝ), 0 < Δ0 → 0 ≤ p → p < 1 →
      0 < f10IqWitnessDepol Δ0 g p) ∧
    (∀ (Δ0 τ pStar : ℝ) (g : ℕ), 0 < Δ0 → 0 < τ → 1 ≤ g → 0 < pStar → pStar < 1 →
      (∀ p1 p2 : ℝ, 0 ≤ p1 → p1 < p2 → p2 < 1 →
        f10IqWitnessDepol Δ0 g p2 < f10IqWitnessDepol Δ0 g p1) ∧
      (τ ≤ f10IqWitnessDepol Δ0 g pStar →
        ∀ p : ℝ, 0 ≤ p → p < pStar → τ < f10IqWitnessDepol Δ0 g p)) ∧
    ((∀ p : ℝ, 0 < p → p < 1 → (1 - p) ^ (2 * 228) < (1 - p) ^ (2 * 29)) ∧
      ((4 / 5 : ℝ) < (1 - (3 / 1000 : ℝ)) ^ (2 * 29)) ∧
      ((1 / 2 : ℝ) < (1 - (1 / 1000 : ℝ)) ^ (2 * 228)) ∧
      ((1 - (1 / 100 : ℝ)) ^ (2 * 228) < (1 / 15 : ℝ))) := by
  refine ⟨?_, ?_, ?_, ?_, ⟨?_, ?_, ?_, ?_⟩⟩
  · intro rLeak p hr0 hr1 hp0 hp1
    unfold f10IqBayesKeepProb
    have hDenPos : 0 < 1 - rLeak * p := by nlinarith
    constructor
    · rw [lt_div_iff₀ hDenPos]
      have hProd : 0 < (1 - p) * (rLeak * p) := mul_pos (by linarith) (mul_pos hr0 hp0)
      linarith
    · rw [div_lt_iff₀ hDenPos]
      nlinarith
  · intro p hp0 hp1
    have hDen1 : 0 < 1 - (4 / 15 : ℝ) * p := by nlinarith
    have hDen2 : 0 < 1 - (44 / 135 : ℝ) * p := by nlinarith
    have hA : f10IqBayesKeepProb (4 / 15 : ℝ) p * (1 - (4 / 15 : ℝ) * p) = 1 - p := by
      unfold f10IqBayesKeepProb
      exact div_mul_cancel₀ _ (ne_of_gt hDen1)
    have hB : f10IqBayesKeepProb (44 / 135 : ℝ) p * (1 - (44 / 135 : ℝ) * p) = 1 - p := by
      unfold f10IqBayesKeepProb
      exact div_mul_cancel₀ _ (ne_of_gt hDen2)
    have hProd :
        (f10IqBayesKeepProb (44 / 135 : ℝ) p - f10IqBayesKeepProb (4 / 15 : ℝ) p) *
          ((1 - (4 / 15 : ℝ) * p) * (1 - (44 / 135 : ℝ) * p)) =
          (1 - p) * ((44 / 135 - 4 / 15 : ℝ) * p) := by
      calc
        (f10IqBayesKeepProb (44 / 135 : ℝ) p - f10IqBayesKeepProb (4 / 15 : ℝ) p) *
            ((1 - (4 / 15 : ℝ) * p) * (1 - (44 / 135 : ℝ) * p))
            = (f10IqBayesKeepProb (44 / 135 : ℝ) p * (1 - (44 / 135 : ℝ) * p)) *
                (1 - (4 / 15 : ℝ) * p) -
              (f10IqBayesKeepProb (4 / 15 : ℝ) p * (1 - (4 / 15 : ℝ) * p)) *
                (1 - (44 / 135 : ℝ) * p) := by ring
        _ = (1 - p) * (1 - (4 / 15 : ℝ) * p) - (1 - p) * (1 - (44 / 135 : ℝ) * p) := by
              rw [hA, hB]
        _ = (1 - p) * ((44 / 135 - 4 / 15 : ℝ) * p) := by ring
    have hRhsPos : 0 < (1 - p) * ((44 / 135 - 4 / 15 : ℝ) * p) := by nlinarith
    have hDenProdPos : 0 < (1 - (4 / 15 : ℝ) * p) * (1 - (44 / 135 : ℝ) * p) :=
      mul_pos hDen1 hDen2
    nlinarith
  · intro Δ0 g p hΔ0 _hp0 hp1
    unfold f10IqWitnessDepol
    exact mul_pos hΔ0 (pow_pos (by linarith) (2 * g))
  · intro Δ0 τ pStar g hΔ0 _hτ hg _hpStar0 hpStar1
    have hAnti :
        ∀ p1 p2 : ℝ, 0 ≤ p1 → p1 < p2 → p2 < 1 →
          f10IqWitnessDepol Δ0 g p2 < f10IqWitnessDepol Δ0 g p1 := by
      intro p1 p2 _hp1 hp12 hp2
      unfold f10IqWitnessDepol
      have hPow : (1 - p2) ^ (2 * g) < (1 - p1) ^ (2 * g) :=
        f10iq_pow_lt_pow_of_lt (by linarith) (by linarith) (2 * g) (by omega)
      exact mul_lt_mul_of_pos_left hPow hΔ0
    refine ⟨hAnti, ?_⟩
    intro hStar p hp0 hppStar
    have hLt := hAnti p pStar hp0 hppStar hpStar1
    linarith
  · intro p hp0 hp1
    exact f10iq_pow_strict_anti_exp (by linarith) (by linarith) (by omega : 2 * 29 < 2 * 228)
  · have hB := f10iq_bernoulli_sub (3 / 1000 : ℝ) (by norm_num) (by norm_num) 58
    have hLow : (4 / 5 : ℝ) < 1 - ((58 : ℕ) : ℝ) * (3 / 1000 : ℝ) := by norm_num
    have hExp : (1 - (3 / 1000 : ℝ)) ^ (2 * 29) = (1 - (3 / 1000 : ℝ)) ^ 58 := by
      rw [show 2 * 29 = 58 by norm_num]
    linarith
  · have hB := f10iq_bernoulli_sub (1 / 1000 : ℝ) (by norm_num) (by norm_num) 456
    have hLow : (1 / 2 : ℝ) < 1 - ((456 : ℕ) : ℝ) * (1 / 1000 : ℝ) := by norm_num
    have hExp : (1 - (1 / 1000 : ℝ)) ^ (2 * 228) = (1 - (1 / 1000 : ℝ)) ^ 456 := by
      rw [show 2 * 228 = 456 by norm_num]
    rw [hExp]
    exact lt_of_lt_of_le hLow hB
  · have hB := f10iq_bernoulli_add (1 / 99 : ℝ) (by norm_num) 114
    have h1Eq : (1 + (1 / 99 : ℝ)) = 1 / (99 / 100 : ℝ) := by norm_num
    rw [h1Eq] at hB
    have hGt : (21 / 10 : ℝ) < (1 / (99 / 100 : ℝ)) ^ 114 := by
      have hNum : (21 / 10 : ℝ) < 1 + ((114 : ℕ) : ℝ) * (1 / 99 : ℝ) := by norm_num
      linarith
    have hPowPos : 0 < (99 / 100 : ℝ) ^ 114 := pow_pos (by norm_num) 114
    have hProd : (1 / (99 / 100 : ℝ)) ^ 114 * (99 / 100 : ℝ) ^ 114 = 1 :=
      f10iq_inv_mul_pow (99 / 100 : ℝ) (by norm_num) 114
    have hMul := mul_lt_mul_of_pos_right hGt hPowPos
    rw [hProd] at hMul
    have hStep114 : (99 / 100 : ℝ) ^ 114 < (10 / 21 : ℝ) := by linarith
    have hStep4 : ((99 / 100 : ℝ) ^ 114) ^ 4 < (10 / 21 : ℝ) ^ 4 :=
      f10iq_pow_lt_pow_of_lt (le_of_lt hPowPos) hStep114 4 (by omega)
    have hSub : (1 - (1 / 100 : ℝ)) ^ (2 * 228) = ((99 / 100 : ℝ) ^ 114) ^ 4 := by
      rw [← pow_mul, show (1 - (1 / 100 : ℝ)) = (99 / 100 : ℝ) by norm_num,
        show 114 * 4 = 2 * 228 by norm_num]
    have hFourLt : (10 / 21 : ℝ) ^ 4 < (1 / 15 : ℝ) := by norm_num
    rw [hSub]
    linarith

/-! ## Section 6: Unified Synthesis of Irreducible Tier-C Boundaries (`F-1, F-2, U3, F-5, WP-11`) -/

/-- Headline 6 (Tier-C Synthesis across `F-1, F-2, U3, F-5, WP-11`):
    Certifies in one unified formal statement all five remaining irreducible mathematical and
    empirical boundaries separating Vibe's exact Tier-A algebra from full physical/experimental
    closure:
    1. **`F-2` (UV mass-ratio locking):** For `48` `SO(10)` Weyl `16`s (`T_tot = 96`), hitting the
       Phase 9 `5 σ` target `±0.00134` requires fixing `|ln(ma' / ma)| < 10⁻³`.
    2. **`U3` (Unitary contraction):** Naive linear averaging `(z₁ + z₂)/2` of ANY two distinct
       unit complex amplitudes `z₁ ≠ z₂` has squared norm `< 1`, requiring Hermitian-generator or
       Euclidean-OS transfer-kernel averaging.
    3. **`F-1` (Clay Millennium correlation gap):** Decimation convergence `c^{b^k} → 0` remains
       compatible with an uncontrolled positive inter-plaquette remainder `R(k)` restoring
       `c_exact(k) = 1`.
    4. **`F-5` (`AxiomE` polarity boundary):** For every nonzero-valence 9-role state `v`, `C`-flip
       `-v` preserves both total norm² and 8D quality norm² identically while flipping valence, so
       algebraic `1 + 8` geometry alone cannot fix phenomenological polarity without `AxiomE`.
    5. **`WP-11` (Hardware washout boundary):** For every `Δ₀ > 0`, `0 < τ < Δ₀`, and `g ≥ 1`,
       there exists `p ∈ (0, 1)` where `ΔS_PA(p) < τ`, certifying that hardware detection requires
       physical 2-qubit gate infidelity strictly below `p*`. -/
theorem thm_f10_iq_tier_c_irreducible_boundaries_synthesis :
    (∀ C_lat ma ma' : ℝ, 0 < ma → 0 < ma' →
      |f10IqInducedLogModel 96 C_lat ma' - f10IqInducedLogModel 96 C_lat ma| ≤ (134 / 100000 : ℝ) →
      |Real.log (ma' / ma)| < (1 / 1000 : ℝ)) ∧
    (∀ r1 i1 r2 i2 : ℝ,
      r1 ^ 2 + i1 ^ 2 = 1 → r2 ^ 2 + i2 ^ 2 = 1 → (r1 ≠ r2 ∨ i1 ≠ i2) →
      ((r1 + r2) / 2) ^ 2 + ((i1 + i2) / 2) ^ 2 < 1) ∧
    (∀ (b : ℕ) (c : ℝ), 2 ≤ b → 0 < c → c < 1 →
      ∃ R : ℕ → ℝ, (∀ k : ℕ, 0 < R k) ∧ (∀ k : ℕ, f10IqMkChar b c k + R k = 1)) ∧
    (∀ v : Fin 9 → ℝ, f10IqValenceMean v ≠ 0 →
      (∑ i : Fin 9, (f10IqCFlip v i) ^ 2 = ∑ i : Fin 9, (v i) ^ 2) ∧
      (∑ i : Fin 9, (f10IqQualityPart (f10IqCFlip v) i) ^ 2 =
        ∑ i : Fin 9, (f10IqQualityPart v i) ^ 2) ∧
      f10IqValenceMean (f10IqCFlip v) ≠ f10IqValenceMean v) ∧
    (∀ (Δ0 τ : ℝ) (g : ℕ), 0 < Δ0 → 0 < τ → τ < Δ0 → 1 ≤ g →
      ∃ p : ℝ, 0 < p ∧ p < 1 ∧ f10IqWitnessDepol Δ0 g p < τ) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro C_lat ma ma' hma hma' hLe
    exact (thm_f10_iq_induced_uv_stiffness_and_regulator_sensitivity.2.2.2 96 C_lat ma ma'
      (by norm_num) hma hma').2 hLe
  · intro r1 i1 r2 i2 hU1 hU2 hNeq
    have hId :
        ((r1 + r2) / 2) ^ 2 + ((i1 + i2) / 2) ^ 2 =
          (r1 ^ 2 + i1 ^ 2 + r2 ^ 2 + i2 ^ 2) / 2 - ((r1 - r2) ^ 2 + (i1 - i2) ^ 2) / 4 := by
      ring
    rw [hId]
    have hDiffPos : 0 < (r1 - r2) ^ 2 + (i1 - i2) ^ 2 := by
      rcases hNeq with hr | hi
      · have hne : r1 - r2 ≠ 0 := sub_ne_zero.mpr hr
        have hpos : 0 < (r1 - r2) ^ 2 := lt_of_le_of_ne (sq_nonneg _) (Ne.symm (pow_ne_zero 2 hne))
        nlinarith [sq_nonneg (i1 - i2)]
      · have hne : i1 - i2 ≠ 0 := sub_ne_zero.mpr hi
        have hpos : 0 < (i1 - i2) ^ 2 := lt_of_le_of_ne (sq_nonneg _) (Ne.symm (pow_ne_zero 2 hne))
        nlinarith [sq_nonneg (r1 - r2)]
    linarith
  · exact thm_f10_iq_tomboulis_mk_decimation_monotonicity.2.2.2
  · intro v hValNe
    have hC := thm_f10_iq_z9_qualia_orthogonal_decomposition.2.2.2 v
    refine ⟨?_, hC.2.2, ?_⟩
    · refine Finset.sum_congr rfl fun i _ => ?_
      unfold f10IqCFlip
      ring
    · rw [hC.1]
      intro hEq
      exact hValNe (by linarith)
  · intro Δ0 τ g hΔ0 hτ hτLt hg
    refine ⟨1 - τ / (2 * Δ0), ?_, ?_, ?_⟩
    · have hFracLt : τ / (2 * Δ0) < 1 / 2 := by
        rw [div_lt_iff₀ (by positivity)]
        linarith
      linarith
    · have hFracPos : 0 < τ / (2 * Δ0) := div_pos hτ (by positivity)
      linarith
    · unfold f10IqWitnessDepol
      have hSub : 1 - (1 - τ / (2 * Δ0)) = τ / (2 * Δ0) := by ring
      rw [hSub]
      have hFracPos : 0 < τ / (2 * Δ0) := div_pos hτ (by positivity)
      have hFracLe1 : τ / (2 * Δ0) ≤ 1 := by
        rw [div_le_iff₀ (by positivity)]
        linarith
      have hPowLe : (τ / (2 * Δ0)) ^ (2 * g) ≤ (τ / (2 * Δ0)) ^ 1 :=
        f10iq_pow_antitone_exp (le_of_lt hFracPos) hFracLe1 (by omega)
      rw [pow_one] at hPowLe
      have hMulLe : Δ0 * (τ / (2 * Δ0)) ^ (2 * g) ≤ Δ0 * (τ / (2 * Δ0)) :=
        mul_le_mul_of_nonneg_left hPowLe (le_of_lt hΔ0)
      have h2ΔNe : 2 * Δ0 ≠ 0 := mul_ne_zero (by norm_num) (ne_of_gt hΔ0)
      have hStep : (Δ0 * (τ / (2 * Δ0))) * (2 * Δ0) = (τ / 2) * (2 * Δ0) := by
        calc
          (Δ0 * (τ / (2 * Δ0))) * (2 * Δ0) = Δ0 * ((τ / (2 * Δ0)) * (2 * Δ0)) := by ring
          _ = Δ0 * τ := by rw [div_mul_cancel₀ τ h2ΔNe]
          _ = (τ / 2) * (2 * Δ0) := by ring
      have hHalf : Δ0 * (τ / (2 * Δ0)) = τ / 2 := mul_right_cancel₀ h2ΔNe hStep
      linarith

end Frontier10
end Vibe
end
