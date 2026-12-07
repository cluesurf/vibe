module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Rat.Defs
public import Vibe.Base.Spin10

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Chiral Lattice SMG, Luttinger Zeros, and Golterman-Shamir Composite Positivity

Scope: Exact algebraic and spectral identities for chiral symmetric mass generation: 1+1D 3-4-5-0 anomaly cancellation, absence of gauge-invariant fermion bilinears, Wang-Wen multi-fermion charge neutrality and Haldane null-vector orthogonality, exact Luttinger-zero propagator identity G(omega) = (omega - Delta^2 / omega)^{-1} = omega / (omega^2 - Delta^2) versus symmetry-breaking Dirac mass, 16-Weyl Spin(10) charge neutrality versus 15-Weyl and anomalous 1-2-0-0 obstructions, Kallen-Lehmann composite-fermion spectral positivity and pole-versus-gap separation, and the rank-1 unbalanced single-operator null-space obstruction.
Does not prove: Infinite-volume 3+1D continuous SU(2)_L or Spin(10) non-Abelian chiral lattice gauge theory closure, resolution of bulk left-only domain-wall mass invariance, or non-perturbative dynamical exclusion of composite mirror bound states in the 4D continuum limit.

Lean `4.35.0` + Mathlib `v4.35.0` formalization bridging `Vibe.Base.Spin10` with five
machine-checked headline theorems:

1. `Vibe.ChiralGaugeGoltermanShamirSMG.thm_cggs_3450_anomaly_and_smg_charge_balance`:
   Proves exact `1+1D` `3-4-5-0` gauge and gravitational anomaly cancellation (`3² + 4² = 5² + 0²`,
   `c_R - c_L = 0`), exact non-existence of any gauge-invariant fermion bilinear (`q_a ± q_b ≠ 0`
   for all `a ≠ b`), exact gauge neutrality and commuting Haldane null-vector orthogonality of both
   Wang-Wen six-fermion SMG operators `ℓ₁ = (1, -2, 1, 2)` and `ℓ₂ = (2, 1, -2, 1)`, conservation
   of the dual anomaly-free `0-5-4-3` charge, four-fermion charge neutrality `3 - 2·4 + 5 = 0`, and
   exact charge matching of the three-fermion and five-fermion composite mirror channels.
2. `Vibe.ChiralGaugeGoltermanShamirSMG.thm_cggs_luttinger_zero_and_self_energy_pole`:
   Proves that a zero-frequency self-energy pole `Σ(ω) = Δ² / ω` (`Δ > 0`) produces the exact
   Green's function `G(ω) = (ω - Δ² / ω)⁻¹ = G_cont(ω)` for `ω ≠ 0`, where the analytic
   continuation `G_cont(ω) = ω / (ω² - Δ²)` satisfies the exact Luttinger zero `G_cont(0) = 0`
   for `Δ ≠ 0` and genuine `ε-δ` limit `lim_{ω → 0} G(ω) = 0`, linear low-frequency slope
   `G(ω) / ω = 1 / (ω² - Δ²)` and odd parity `G(-ω) = -G(ω)` away from `ω = 0` and `ω² = Δ²`
   (contrasted against `G_mass(0) = -1 / m ≠ 0` for a Dirac/Higgs bilinear), clean spectral gap
   `|ω| < Δ → ω² - Δ² < 0`, and imaginary-frequency bound `η² / (η² + Δ²)² ≤ 1 / (4 Δ²)`.
3. `Vibe.ChiralGaugeGoltermanShamirSMG.thm_cggs_spin10_16_neutrality_vs_15_and_1200_obstructions`:
   Bridges `Vibe.Base.Spin10` to certify `16`-Weyl `Spin(10)` anomaly-free charge neutrality
   (`∑ Q = 0`, `∑ Q³ = 0`, `∑ (6 Y) = 0`, `∑ (6 Y)³ = 0`, `∑ 3(B-L) = 0`, `∑ (3(B-L))³ = 0`,
   even Witten doublet count `8`), contrasted directly against `15`-Weyl obstructions (`-216 ≠ 0`,
   `-27 ≠ 0`, odd Weyl count `15`) and the anomalous `1+1D` `1-2-0-0` chiral obstruction
   (`1² + 2² - 0² - 0² = 5 ≠ 0`).
4. `Vibe.ChiralGaugeGoltermanShamirSMG.thm_cggs_golterman_shamir_composite_spectral_positivity`:
   Proves the exact Källén-Lehmann composite-fermion spectral positivity criterion
   `ρ_comp(ω; η) ≥ 0`, exact massless/light composite-pole obstruction lower bound
   `ρ_comp(E_k; η) ≥ w_k / (π η)`, and exact gapped mid-window upper bound
   `ρ_comp(ω; η) ≤ (4 η / (π Δ²)) ∑_n w_n` whenever all composite energies satisfy `|E_n| ≥ Δ > 0`
   and `|ω| ≤ Δ / 2`.
5. `Vibe.ChiralGaugeGoltermanShamirSMG.thm_cggs_unbalanced_single_operator_null_space_obstruction`:
   Proves that a single Wang-Wen operator `ℓ₁ = (1, -2, 1, 2)` leaves the independent charge
   `Q_extra = (1, 0, -1, 0)` strictly conserved (`Q_extra · ℓ₁ = 0`) whereas `ℓ₂ = (2, 1, -2, 1)`
   breaks it (`Q_extra · ℓ₂ = 4 ≠ 0`), proves `ℓ₁` and `ℓ₂` are linearly independent over `ℤ`
   with `2 × 2` minor determinant `5 ≠ 0`, and proves that `{ℓ₁, ℓ₂}` spans the full
   `2`-dimensional charge-neutral lattice `{v ∈ ℤ⁴ | v · q = 0 ∧ v · q_dual = 0}` via the exact
   identity `5 v = (v₀ - 2 v₁) ℓ₁ + (2 v₀ + v₁) ℓ₂`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace ChiralGaugeGoltermanShamirSMG

/-! ## Section 1: Exact `1+1D` `3-4-5-0` Anomaly Cancellation and SMG Charge Balance -/

/-- Exact `U(1)` gauge charges `(3, 4, 5, 0)` of the four `1+1D` Weyl fermions in the `3-4-5-0` model. -/
def q3450 (a : Fin 4) : ℤ :=
  match a.val with
  | 0 => 3
  | 1 => 4
  | 2 => 5
  | _ => 0

/-- Exact chiralities `(+1, +1, -1, -1)` of the four `1+1D` Weyl fermions (`K = diag(1, 1, -1, -1)`). -/
def chi3450 (a : Fin 4) : ℤ :=
  match a.val with
  | 0 => 1
  | 1 => 1
  | 2 => -1
  | _ => -1

/-- Exact dual anomaly-free `U(1)` charge vector `(0, 5, 4, 3)` preserved by both Wang-Wen operators. -/
def qDual3450 (a : Fin 4) : ℤ :=
  match a.val with
  | 0 => 0
  | 1 => 5
  | 2 => 4
  | _ => 3

/-- First Wang-Wen six-fermion SMG null vector `ℓ₁ = (1, -2, 1, 2)`. -/
def ell1_3450 (a : Fin 4) : ℤ :=
  match a.val with
  | 0 => 1
  | 1 => -2
  | 2 => 1
  | _ => 2

/-- Second Wang-Wen six-fermion SMG null vector `ℓ₂ = (2, 1, -2, 1)`. -/
def ell2_3450 (a : Fin 4) : ℤ :=
  match a.val with
  | 0 => 2
  | 1 => 1
  | 2 => -2
  | _ => 1

/-- Standard integer inner product on `Fin 4 → ℤ`. -/
def dot4 (u v : Fin 4 → ℤ) : ℤ :=
  ∑ a : Fin 4, u a * v a

/-- Chiral `K`-matrix bilinear form `uᵀ K v = ∑_a χ_a u_a v_a` on `Fin 4 → ℤ`. -/
def kForm4 (u v : Fin 4 → ℤ) : ℤ :=
  ∑ a : Fin 4, chi3450 a * u a * v a

/-- Headline Theorem 1: Exact `1+1D` `3-4-5-0` gauge and gravitational anomaly cancellation
    (`3² + 4² = 5² + 0²`, `c_R - c_L = 0`), non-existence of any gauge-invariant fermion bilinear,
    exact gauge neutrality and commuting Haldane null-vector conditions for both Wang-Wen
    six-fermion SMG operators `ℓ₁` and `ℓ₂`, exact dual `0-5-4-3` charge conservation, four-fermion
    charge balance, and exact three-fermion and five-fermion composite charge matching. -/
theorem thm_cggs_3450_anomaly_and_smg_charge_balance :
    ((3 : ℤ) ^ 2 + 4 ^ 2 = 5 ^ 2 + 0 ^ 2) ∧
    ((∑ a : Fin 4, chi3450 a * q3450 a ^ 2) = 0) ∧
    ((∑ a : Fin 4, chi3450 a) = 0) ∧
    (∀ a b : Fin 4, a ≠ b → q3450 a - q3450 b ≠ 0 ∧ q3450 a + q3450 b ≠ 0) ∧
    (dot4 ell1_3450 q3450 = 0 ∧ dot4 ell2_3450 q3450 = 0) ∧
    (kForm4 ell1_3450 ell1_3450 = 0 ∧
      kForm4 ell2_3450 ell2_3450 = 0 ∧
      kForm4 ell1_3450 ell2_3450 = 0) ∧
    (dot4 ell1_3450 qDual3450 = 0 ∧
      dot4 ell2_3450 qDual3450 = 0 ∧
      kForm4 qDual3450 qDual3450 = 0 ∧
      kForm4 q3450 qDual3450 = 0) ∧
    ((3 : ℤ) - 2 * 4 + 5 = 0 ∧
      (-4 - 4 + 5 : ℤ) = -q3450 0 ∧
      (3 - 4 - 4 : ℤ) = -q3450 2 ∧
      (-3 - 3 - 4 + 5 + 5 : ℤ) = -q3450 3) := by
  refine ⟨by decide, by decide, by decide, by decide, by decide, by decide, by decide, by decide⟩

/-! ## Section 2: Exact Luttinger-Zero Propagator and Self-Energy Pole Identity -/

/-- Exact zero-frequency SMG self-energy pole `Σ(ω; Δ) = Δ² / ω`. -/
noncomputable def sigmaPole (ω Δ : ℝ) : ℝ :=
  Δ ^ 2 / ω

/-- Exact SMG Green's function `G(ω; Δ) = (ω - Σ(ω; Δ))⁻¹` driven by a zero-frequency self-energy pole. -/
noncomputable def greenLuttinger (ω Δ : ℝ) : ℝ :=
  (ω - sigmaPole ω Δ)⁻¹

/-- Analytic continuation `G_cont(ω; Δ) = ω / (ω² - Δ²)` removing the removable `ω = 0` singularity. -/
noncomputable def greenLuttingerCont (ω Δ : ℝ) : ℝ :=
  ω / (ω ^ 2 - Δ ^ 2)

/-- Symmetry-breaking Dirac/Higgs bilinear mass propagator `G_mass(ω; m) = (ω + m) / (ω² - m²)`. -/
noncomputable def greenDiracMass (ω m : ℝ) : ℝ :=
  (ω + m) / (ω ^ 2 - m ^ 2)

private theorem greenLuttinger_eq_cont (ω Δ : ℝ) (hω : ω ≠ 0) :
    greenLuttinger ω Δ = greenLuttingerCont ω Δ := by
  unfold greenLuttinger greenLuttingerCont sigmaPole
  have hSub : ω - Δ ^ 2 / ω = (ω ^ 2 - Δ ^ 2) / ω := by
    rw [eq_div_iff hω, sub_mul, div_mul_cancel₀ (Δ ^ 2) hω]
    ring
  rw [hSub, inv_div]

/-- Headline Theorem 2: Exact Luttinger-zero propagator identity: a zero-frequency self-energy
    pole `Σ(ω) = Δ² / ω` produces `G(ω) = G_cont(ω) = ω / (ω² - Δ²)` for all `ω ≠ 0`, whose
    analytic continuation vanishes at zero frequency (`G_cont(0; Δ) = 0` for `Δ ≠ 0`) with
    genuine `ε-δ` limit `lim_{ω → 0} G(ω; Δ) = 0` for every `Δ > 0`, linear low-frequency slope
    `G(ω) / ω = 1 / (ω² - Δ²)` and odd parity `G(-ω) = -G(ω)` away from `ω = 0` and `ω² = Δ²`
    (contrasted with `G_mass(0) = -1 / m ≠ 0`), clean spectral gap inside `|ω| < Δ`, and exact
    imaginary-frequency resolvent ceiling `η² / (η² + Δ²)² ≤ 1 / (4 Δ²)`. -/
theorem thm_cggs_luttinger_zero_and_self_energy_pole :
    (∀ ω Δ : ℝ, ω ≠ 0 → greenLuttinger ω Δ = greenLuttingerCont ω Δ) ∧
    (∀ Δ : ℝ, Δ ≠ 0 → greenLuttingerCont 0 Δ = 0) ∧
    (∀ Δ ε : ℝ, 0 < Δ → 0 < ε →
      ∃ δ : ℝ, 0 < δ ∧ ∀ ω : ℝ, 0 < |ω| → |ω| < δ → |greenLuttinger ω Δ| < ε) ∧
    (∀ ω Δ : ℝ, ω ≠ 0 → ω ^ 2 ≠ Δ ^ 2 →
      greenLuttinger ω Δ / ω = 1 / (ω ^ 2 - Δ ^ 2) ∧
      greenLuttinger (-ω) Δ = -greenLuttinger ω Δ) ∧
    (∀ m : ℝ, m ≠ 0 → greenDiracMass 0 m = -(1 / m) ∧ greenDiracMass 0 m ≠ 0) ∧
    (∀ ω Δ : ℝ, 0 < Δ → |ω| < Δ → ω ^ 2 - Δ ^ 2 < 0) ∧
    (∀ η Δ : ℝ, 0 < Δ → 0 < η → η ^ 2 / (η ^ 2 + Δ ^ 2) ^ 2 ≤ 1 / (4 * Δ ^ 2)) := by
  refine ⟨greenLuttinger_eq_cont, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro Δ _hΔ
    unfold greenLuttingerCont
    rw [zero_div]
  · intro Δ ε hΔ hε
    refine ⟨min (Δ / 2) (3 * Δ ^ 2 * ε / 4), lt_min (by positivity) (by positivity), ?_⟩
    intro ω hωPos hωLt
    have hωNe : ω ≠ 0 := abs_pos.mp hωPos
    have hωHalf : |ω| < Δ / 2 := lt_of_lt_of_le hωLt (min_le_left _ _)
    have hωEps : |ω| < 3 * Δ ^ 2 * ε / 4 := lt_of_lt_of_le hωLt (min_le_right _ _)
    have hB : -(Δ / 2) < ω ∧ ω < Δ / 2 := abs_lt.mp hωHalf
    have hProdPos : 0 < (Δ / 2 - ω) * (Δ / 2 + ω) :=
      mul_pos (by linarith) (by linarith)
    have hProdEq : (Δ / 2 - ω) * (Δ / 2 + ω) = Δ ^ 2 / 4 - ω ^ 2 := by ring
    have hNeg : ω ^ 2 - Δ ^ 2 < -(3 * Δ ^ 2 / 4) := by linarith
    have hQuarterPos : 0 < 3 * Δ ^ 2 / 4 := by positivity
    have hDenNeg : ω ^ 2 - Δ ^ 2 < 0 := by linarith
    have hAbsDen : |ω ^ 2 - Δ ^ 2| = Δ ^ 2 - ω ^ 2 := by
      rw [abs_of_neg hDenNeg]
      ring
    have hDenLb : 3 * Δ ^ 2 / 4 < |ω ^ 2 - Δ ^ 2| := by linarith
    have hDenPos : 0 < |ω ^ 2 - Δ ^ 2| := lt_trans hQuarterPos hDenLb
    rw [greenLuttinger_eq_cont ω Δ hωNe]
    unfold greenLuttingerCont
    rw [abs_div, div_lt_iff₀ hDenPos]
    have hEq : ε * (3 * Δ ^ 2 / 4) = 3 * Δ ^ 2 * ε / 4 := by ring
    have hMul : 3 * Δ ^ 2 * ε / 4 < ε * |ω ^ 2 - Δ ^ 2| := by
      rw [← hEq]
      exact mul_lt_mul_of_pos_left hDenLb hε
    exact lt_trans hωEps hMul
  · intro ω Δ hω _hOffPole
    have hNegω : -ω ≠ 0 := neg_ne_zero.mpr hω
    refine ⟨?_, ?_⟩
    · rw [greenLuttinger_eq_cont ω Δ hω]
      unfold greenLuttingerCont
      rw [div_div, mul_comm (ω ^ 2 - Δ ^ 2) ω, ← div_div, div_self hω]
    · rw [greenLuttinger_eq_cont (-ω) Δ hNegω, greenLuttinger_eq_cont ω Δ hω]
      unfold greenLuttingerCont
      rw [neg_sq, neg_div]
  · intro m hm
    have hEq : greenDiracMass 0 m = -(1 / m) := by
      unfold greenDiracMass
      rw [zero_add, zero_pow (by decide : 2 ≠ 0), zero_sub, div_neg, sq, ← div_div, div_self hm]
    refine ⟨hEq, ?_⟩
    rw [hEq]
    exact neg_ne_zero.mpr (one_div_ne_zero hm)
  · intro ω Δ hΔ hAbs
    have hB : -Δ < ω ∧ ω < Δ := abs_lt.mp hAbs
    nlinarith
  · intro η Δ hΔ hη
    have hDen : 0 < (η ^ 2 + Δ ^ 2) ^ 2 := by positivity
    have hFour : 0 < 4 * Δ ^ 2 := by positivity
    rw [div_le_div_iff₀ hDen hFour]
    nlinarith [sq_nonneg (η ^ 2 - Δ ^ 2)]

/-! ## Section 3: `16`-Weyl `Spin(10)` Charge Neutrality vs `15`-Weyl and `1-2-0-0` Obstructions -/

/-- Exact integer `3 (B - L)` charge on the `16`-Weyl `Spin(10)` multiplet (`Vibe.Base.Spin10`). -/
def threeBL (f : Fin 16) : ℤ :=
  if f.val < 6 then 1
  else if f.val < 12 then -1
  else if f.val < 14 then -3
  else 3

/-- Embedding of the `15`-Weyl negative control omitting `e_R^c` (`index 14`) into `Fin 16`. -/
def omitER15 (f : Fin 15) : Fin 16 :=
  if h : f.val < 14 then ⟨f.val, by omega⟩ else ⟨15, by decide⟩

/-- Embedding of the `15`-Weyl negative control omitting `ν_R^c` (`index 15`) into `Fin 16`. -/
def omitNuR15 (f : Fin 15) : Fin 16 :=
  ⟨f.val, by omega⟩

/-- Anomalous `1+1D` `1-2-0-0` chiral charge assignment `(1, 2, 0, 0)` with non-vanishing anomaly. -/
def q1200 (a : Fin 4) : ℤ :=
  match a.val with
  | 0 => 1
  | 1 => 2
  | 2 => 0
  | _ => 0

/-- Headline Theorem 3: Exact `16`-Weyl `Spin(10)` anomaly-free charge neutrality
    (`∑ Q = 0`, `∑ Q³ = 0`, `∑ (6 Y) = 0`, `∑ (6 Y)³ = 0`, `∑ 3(B-L) = 0`, `∑ (3(B-L))³ = 0`,
    and even Witten `SU(2)_L` doublet component count `8`), contrasted against explicit non-zero
    obstructions on both `15`-Weyl controls (`-216 ≠ 0`, `-27 ≠ 0`, odd Weyl count `15`) and the
    anomalous `1+1D` `1-2-0-0` chiral model (`1² + 2² - 0² - 0² = 5 ≠ 0`). -/
theorem thm_cggs_spin10_16_neutrality_vs_15_and_1200_obstructions :
    ((∑ f : Fin 16, Vibe.Base.Spin10.chargeQ f) = 0 ∧
      (∑ f : Fin 16, Vibe.Base.Spin10.chargeQ f ^ 3) = 0 ∧
      (∑ f : Fin 16, Vibe.Base.Spin10.y6 f) = 0 ∧
      (∑ f : Fin 16, Vibe.Base.Spin10.y6 f ^ 3) = 0 ∧
      (∑ f : Fin 16, Vibe.Base.Spin10.su2Weight f) = 8 ∧
      (∑ f : Fin 16, threeBL f) = 0 ∧
      (∑ f : Fin 16, threeBL f ^ 3) = 0) ∧
    ((∑ f : Fin 15, Vibe.Base.Spin10.y6 (omitER15 f) ^ 3) = -216 ∧
      (∑ f : Fin 15, Vibe.Base.Spin10.y6 (omitER15 f) ^ 3) ≠ 0 ∧
      (∑ f : Fin 15, threeBL (omitNuR15 f) ^ 3) = -27 ∧
      (∑ f : Fin 15, threeBL (omitNuR15 f) ^ 3) ≠ 0 ∧
      (15 : ℕ) % 2 = 1) ∧
    ((∑ a : Fin 4, chi3450 a * q1200 a ^ 2) = 5 ∧
      (∑ a : Fin 4, chi3450 a * q1200 a ^ 2) ≠ 0 ∧
      (1 : ℤ) ^ 2 + 2 ^ 2 ≠ 0) := by
  refine ⟨⟨Vibe.Base.Spin10.sum_chargeQ, Vibe.Base.Spin10.sum_chargeQ_cubed,
      Vibe.Base.Spin10.anomaly_grav_u1, Vibe.Base.Spin10.anomaly_u1_cubic,
      Vibe.Base.Spin10.witten_su2_doublets, by decide, by decide⟩,
    ⟨by decide, by decide, by decide, by decide, by decide⟩,
    ⟨by decide, by decide, by decide⟩⟩

/-! ## Section 4: Golterman-Shamir Composite-Fermion Källén-Lehmann Spectral Positivity -/

/-- Broadened Källén-Lehmann composite-fermion spectral density
    `ρ_comp(w, E; ω, η) = (1 / π) ∑_n w_n η / ((ω - E_n)² + η²)` for finite-spectrum weights `w_n ≥ 0`. -/
noncomputable def rhoComp {m : ℕ} (w E : Fin m → ℝ) (ω η : ℝ) : ℝ :=
  (1 / Real.pi) * ∑ n : Fin m, w n * (η / ((ω - E n) ^ 2 + η ^ 2))

/-- Headline Theorem 4: Exact Golterman-Shamir composite-fermion Källén-Lehmann spectral
    positivity criterion:
    (1) `ρ_comp(w, E; ω, η) ≥ 0` everywhere for non-negative Lehmann weights `w_n ≥ 0` and `η > 0`,
    (2) any composite mirror eigenstate at energy `E_k` with weight `w_k ≥ 0` enforces the exact
        peak lower bound `w_k / (π η) ≤ ρ_comp(w, E; E_k, η)` (diverging as `1 / η` for a massless
        composite pole `E_k = 0` with `w_k > 0`), and
    (3) if every composite eigenstate lies above the gap `|E_n| ≥ Δ > 0`, then throughout the
        mid-gap window `|ω| ≤ Δ / 2` the composite spectral weight is bounded above by
        `ρ_comp(w, E; ω, η) ≤ (4 η / (π Δ²)) ∑_n w_n` (vanishing linearly with `η → 0⁺`). -/
theorem thm_cggs_golterman_shamir_composite_spectral_positivity :
    (∀ (m : ℕ) (w E : Fin m → ℝ) (ω η : ℝ),
      (∀ n : Fin m, 0 ≤ w n) → 0 < η → 0 ≤ rhoComp w E ω η) ∧
    (∀ (m : ℕ) (w E : Fin m → ℝ) (k : Fin m) (η : ℝ),
      (∀ n : Fin m, 0 ≤ w n) → 0 < η →
      w k / (Real.pi * η) ≤ rhoComp w E (E k) η) ∧
    (∀ (m : ℕ) (w E : Fin m → ℝ) (ω η Δ : ℝ),
      (∀ n : Fin m, 0 ≤ w n) → 0 < η → 0 < Δ →
      (∀ n : Fin m, Δ ≤ |E n|) → |ω| ≤ Δ / 2 →
      rhoComp w E ω η ≤ (4 * η / (Real.pi * Δ ^ 2)) * ∑ n : Fin m, w n) := by
  have hPiPos : (0 : ℝ) < Real.pi := by linarith [Real.pi_gt_d2]
  refine ⟨?_, ?_, ?_⟩
  · intro m w E ω η hw hη
    unfold rhoComp
    apply mul_nonneg (one_div_nonneg.mpr (le_of_lt hPiPos))
    apply Finset.sum_nonneg
    intro n _
    exact mul_nonneg (hw n) (div_nonneg (le_of_lt hη) (by positivity))
  · intro m w E k η hw hη
    unfold rhoComp
    have hTerm : w k * (η / ((E k - E k) ^ 2 + η ^ 2)) ≤
        ∑ n : Fin m, w n * (η / ((E k - E n) ^ 2 + η ^ 2)) :=
      Finset.single_le_sum
        (f := fun n : Fin m => w n * (η / ((E k - E n) ^ 2 + η ^ 2)))
        (fun n _ => mul_nonneg (hw n) (div_nonneg (le_of_lt hη) (by positivity)))
        (Finset.mem_univ k)
    have hηNe : η ≠ 0 := ne_of_gt hη
    have hSimp : w k * (η / ((E k - E k) ^ 2 + η ^ 2)) = w k / η := by
      rw [sub_self, zero_pow (by decide : 2 ≠ 0), zero_add, sq, ← div_div, div_self hηNe,
        mul_one_div]
    have hMul := mul_le_mul_of_nonneg_left hTerm (one_div_nonneg.mpr (le_of_lt hPiPos))
    rw [hSimp, div_mul_div_comm, one_mul] at hMul
    exact hMul
  · intro m w E ω η Δ hw hη hΔ hGap hAbsW
    unfold rhoComp
    have hW : -(Δ / 2) ≤ ω ∧ ω ≤ Δ / 2 := abs_le.mp hAbsW
    have hTermLe : ∀ n : Fin m,
        w n * (η / ((ω - E n) ^ 2 + η ^ 2)) ≤ w n * (4 * η / Δ ^ 2) := by
      intro n
      have hSq : Δ ^ 2 / 4 ≤ (ω - E n) ^ 2 := by
        rcases le_abs.mp (hGap n) with hPos | hNeg
        · nlinarith
        · nlinarith
      have hLor : η / ((ω - E n) ^ 2 + η ^ 2) ≤ 4 * η / Δ ^ 2 := by
        rw [div_le_div_iff₀ (by positivity) (by positivity)]
        nlinarith [sq_nonneg η]
      exact mul_le_mul_of_nonneg_left hLor (hw n)
    have hSum : (∑ n : Fin m, w n * (η / ((ω - E n) ^ 2 + η ^ 2))) ≤
        (∑ n : Fin m, w n) * (4 * η / Δ ^ 2) := by
      calc
        (∑ n : Fin m, w n * (η / ((ω - E n) ^ 2 + η ^ 2)))
            ≤ ∑ n : Fin m, w n * (4 * η / Δ ^ 2) :=
          Finset.sum_le_sum (fun n _ => hTermLe n)
        _ = (∑ n : Fin m, w n) * (4 * η / Δ ^ 2) := by
          rw [Finset.sum_mul]
    have hMul := mul_le_mul_of_nonneg_left hSum (one_div_nonneg.mpr (le_of_lt hPiPos))
    have hRhs : (1 / Real.pi) * ((∑ n : Fin m, w n) * (4 * η / Δ ^ 2)) =
        (4 * η / (Real.pi * Δ ^ 2)) * ∑ n : Fin m, w n := by
      rw [mul_left_comm, div_mul_div_comm, one_mul, mul_comm (∑ n : Fin m, w n)]
    rw [hRhs] at hMul
    exact hMul

/-! ## Section 5: Unbalanced Single-Operator Null-Space Obstruction in `3-4-5-0` -/

/-- Residual global charge `Q_extra = N₁ - N₃` left unbroken by the single operator `ℓ₁` alone. -/
def qExtra3450 (a : Fin 4) : ℤ :=
  match a.val with
  | 0 => 1
  | 1 => 0
  | 2 => -1
  | _ => 0

private theorem q3450_vals :
    q3450 0 = 3 ∧ q3450 1 = 4 ∧ q3450 2 = 5 ∧ q3450 3 = 0 := by decide

private theorem qDual3450_vals :
    qDual3450 0 = 0 ∧ qDual3450 1 = 5 ∧ qDual3450 2 = 4 ∧ qDual3450 3 = 3 := by decide

private theorem ell1_3450_vals :
    ell1_3450 0 = 1 ∧ ell1_3450 1 = -2 ∧ ell1_3450 2 = 1 ∧ ell1_3450 3 = 2 := by decide

private theorem ell2_3450_vals :
    ell2_3450 0 = 2 ∧ ell2_3450 1 = 1 ∧ ell2_3450 2 = -2 ∧ ell2_3450 3 = 1 := by decide

/-- Headline Theorem 5: Exact algebraic obstruction of an unbalanced single-operator SMG coupling
    (`g₁ ≠ 0, g₂ = 0`) in the `3-4-5-0` model: `ℓ₁` leaves `Q_extra = N₁ - N₃` strictly conserved
    (`Q_extra · ℓ₁ = 0`) whereas `ℓ₂` breaks it (`Q_extra · ℓ₂ = 4 ≠ 0`); `ℓ₁` and `ℓ₂` are
    linearly independent over `ℤ` with `2 × 2` minor determinant `5 ≠ 0`; and together `{ℓ₁, ℓ₂}`
    span the entire `2`-dimensional charge-neutral subspace `{v ∈ ℤ⁴ | v · q = 0 ∧ v · q_dual = 0}`
    via `5 v = (v₀ - 2 v₁) ℓ₁ + (2 v₀ + v₁) ℓ₂`. -/
theorem thm_cggs_unbalanced_single_operator_null_space_obstruction :
    (dot4 qExtra3450 ell1_3450 = 0) ∧
    (dot4 qExtra3450 ell2_3450 = 4 ∧ dot4 qExtra3450 ell2_3450 ≠ 0) ∧
    (ell1_3450 0 * ell2_3450 1 - ell1_3450 1 * ell2_3450 0 = 5) ∧
    (∀ c : ℤ, c * ell1_3450 0 = ell2_3450 0 → c * ell1_3450 1 = ell2_3450 1 → False) ∧
    (∀ v : Fin 4 → ℤ, dot4 v q3450 = 0 → dot4 v qDual3450 = 0 →
      ∀ k : Fin 4,
        5 * v k = (v 0 - 2 * v 1) * ell1_3450 k + (2 * v 0 + v 1) * ell2_3450 k) := by
  refine ⟨by decide, by decide, by decide, ?_, ?_⟩
  · intro c h0 h1
    rw [ell1_3450_vals.1, ell2_3450_vals.1] at h0
    rw [ell1_3450_vals.2.1, ell2_3450_vals.2.1] at h1
    omega
  · intro v hq1 hq2 k
    unfold dot4 at hq1 hq2
    rw [Fin.sum_univ_four] at hq1 hq2
    rw [q3450_vals.1, q3450_vals.2.1, q3450_vals.2.2.1, q3450_vals.2.2.2] at hq1
    rw [qDual3450_vals.1, qDual3450_vals.2.1, qDual3450_vals.2.2.1, qDual3450_vals.2.2.2] at hq2
    fin_cases k
    · change 5 * v 0 = (v 0 - 2 * v 1) * 1 + (2 * v 0 + v 1) * 2; omega
    · change 5 * v 1 = (v 0 - 2 * v 1) * (-2) + (2 * v 0 + v 1) * 1; omega
    · change 5 * v 2 = (v 0 - 2 * v 1) * 1 + (2 * v 0 + v 1) * (-2); omega
    · change 5 * v 3 = (v 0 - 2 * v 1) * 2 + (2 * v 0 + v 1) * 1; omega

end ChiralGaugeGoltermanShamirSMG
end Vibe
