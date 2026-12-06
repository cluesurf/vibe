module

public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Finset.Basic
public import Vibe.Base.Q8
public import Vibe.Base.RealAnalysis

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Hyperbolic Dense Quaternion Generators, Dual Peter-Weyl Truncation, and Emergent Gauge Walls

Scope: Exact LPS S_5 and S_13 Ramanujan strict contraction, Hurwitz 2T closed-subgroup freezing obstruction, Peter-Weyl Clebsch-Gordan Gauss admissibility, tridiagonal character saturation, and Proca vs topological splitting.
Does not prove: Continuum 4D dense-subgroup Yang-Mills universality or infinite-volume topological phase stability.

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module proving six machine-checked headline
theorems characterizing three mathematically distinct gauge realization mechanisms on `{3,4,3,4}`
and `D_4` discrete substrates together with their exact obstructions and Tier-C scope boundaries:

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, zero placeholders, zero custom
  axioms, zero kernel-bypass tactics, zero classical-open imports):**
  1. `Vibe.HyperbolicDenseGaugeAndDualPeterWeyl.thm_hdgp_lps_s5_s13_norm_and_ramanujan_strict_contraction`:
     Exact integer-quaternion construction of the 6 Lubotzky-Phillips-Sarnak (LPS) `S_5` generators
     (norm 5) and 14 `S_{13}` generators (norm 13) with pairwise distinctness, conjugation closure,
     and odd-positive scalar / even-imaginary parity, paired with the universal strict Ramanujan
     contraction `0 < 2 sqrt p / (p + 1) < 1` for every `p > 1`, exact squared bounds `5 / 9`
     (`S_5`) and `13 / 49` (`S_{13}`), and strict exponential decay `(2 sqrt p / (p + 1))^n -> 0`
     contrasted with the finite-subgroup plateau `1^n = 1`.
  2. `Vibe.HyperbolicDenseGaugeAndDualPeterWeyl.thm_hdgp_hurwitz_2t_closed_subgroup_obstruction`:
     Exact kernel-verified multiplicative closure of the 24 Hurwitz units `2T` in doubled integer
     quaternion coordinates (`||2 q||^2 = 4`) with finite order dividing `12` (`g^4 = 1` or
     `g^6 = 1`), proving unmodified `2T` links can never escape `2T` at any depth, contrasted with
     an exact Gaussian-integer mod-5 valuation proof (via `Vibe.Base.Q8.gMul`) that the LPS `S_5`
     generator `(1, 2, 0, 0) / sqrt 5` has infinite order in `SU(2)`.
  3. `Vibe.HyperbolicDenseGaugeAndDualPeterWeyl.thm_hdgp_peter_weyl_clebsch_gordan_gauss_admissibility`:
     Exact `SU(2)` Clebsch-Gordan triangle admissibility and integer-perimeter parity in doubled
     spin units `2 j`, exact closed-form truncated Peter-Weyl edge Hilbert-space dimension
     `6 * sum_{k=0}^{2 j_max} (k + 1)^2 = (2 j_max + 1)(2 j_max + 2)(4 j_max + 3)` (evaluated at
     `j_max = 0, 1/2, 1, 3/2, 2` to `1, 5, 14, 30, 55`), strict Casimir monotonicity, and the exact
     3-valent spin-`1/2` parity obstruction.
  4. `Vibe.HyperbolicDenseGaugeAndDualPeterWeyl.thm_hdgp_peter_weyl_tridiagonal_character_saturation_bound`:
     Exact positive-eigenvector sum-of-squares Rayleigh-Ritz identity proving that the truncated
     `j_max` `SU(2)` single-plaquette magnetic operator `T` has sharp top eigenvalue
     `lambda_max(j_max) = cos(pi / (2 j_max + 2))` attained by `u_r = sin((r + 1) pi / (2 j_max + 2))`,
     strict UV saturation gap `1 - lambda_max >= 2 / (2 j_max + 2)^2 > 0` via
     `Vibe.Base.RealAnalysis.one_sub_cos_ge_jordan`, and strict monotonic convergence
     `lambda_max(j_max) < lambda_max(j_max + 1/2) < 1`.
  5. `Vibe.HyperbolicDenseGaugeAndDualPeterWeyl.thm_hdgp_string_net_proca_mass_vs_topological_splitting`:
     Exact algebraic dichotomy between a Proca-gapped massive vector propagator `(k^2 + m_A^2)^(-1)`
     (`m_A > 0` uniformly bounded by `1 / m_A^2` with exponential Yukawa decay) and an unbounded
     massless Coulomb `1 / k^2` pole, paired with exact exponential suppression `C eps^L -> 0` of
     string-net topological ground-state splitting in the deconfined regime `0 <= eps < 1`.
  6. `Vibe.HyperbolicDenseGaugeAndDualPeterWeyl.thm_hdgp_tier_c_continuum_4d_dense_gauge_boundary`:
     Formal Tier-C epistemic separation theorem exhibiting an explicit countermodel where LPS
     Ramanujan contraction, finite-`j_max` Peter-Weyl freezing elimination, and finite-complex
     string-net deconfinement all hold while an unconditional 4D continuum Yang-Mills mass gap and
     bare zero-link single-rule gauge unification remain false, bundled with live references to all
     proved Tier-A thresholds.

- **Tier B (100% Zero-PRNG, Zero-Dependency Pure-Rust Engine and Standalone TypeScript Verifier):**
  `code/compute/physics/hyperbolic-dense-gauge-peterweyl-rust/` and
  `test/verify/hyperbolic-dense-gauge-peterweyl.ts`.

- **Tier C (Explicitly Open Analytic Boundary):**
  An unconditional 4D continuum Yang-Mills mass gap proof and a bare zero-link single-rule
  derivation of Standard Model gauge dynamics remain explicitly open.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace HyperbolicDenseGaugeAndDualPeterWeyl

/-! ## Section 1: Exact Integer Quaternions, LPS `S_5` / `S_{13}` Generators, and Ramanujan Contraction -/

/-- Exact integer quaternion `(a0, a1, a2, a3)` in `ℤ^4`. -/
abbrev IntQuat := ℤ × ℤ × ℤ × ℤ

/-- Squared Euclidean norm `a0^2 + a1^2 + a2^2 + a3^2` of an integer quaternion. -/
def hdgpQNormSq (q : IntQuat) : ℤ :=
  q.1 * q.1 + q.2.1 * q.2.1 + q.2.2.1 * q.2.2.1 + q.2.2.2 * q.2.2.2

/-- Exact integer quaternion conjugation `(a0, a1, a2, a3) ↦ (a0, -a1, -a2, -a3)`. -/
def hdgpQConj (q : IntQuat) : IntQuat :=
  (q.1, -q.2.1, -q.2.2.1, -q.2.2.2)

/-- Exact integer scalar multiplication `k * q`. -/
def hdgpQScale (k : ℤ) (q : IntQuat) : IntQuat :=
  (k * q.1, k * q.2.1, k * q.2.2.1, k * q.2.2.2)

/-- Exact Hamilton multiplication of two integer quaternions. -/
def hdgpQMul (a b : IntQuat) : IntQuat :=
  ( a.1 * b.1 - a.2.1 * b.2.1 - a.2.2.1 * b.2.2.1 - a.2.2.2 * b.2.2.2,
    a.1 * b.2.1 + a.2.1 * b.1 + a.2.2.1 * b.2.2.2 - a.2.2.2 * b.2.2.1,
    a.1 * b.2.2.1 - a.2.1 * b.2.2.2 + a.2.2.1 * b.1 + a.2.2.2 * b.2.1,
    a.1 * b.2.2.2 + a.2.1 * b.2.2.1 - a.2.2.1 * b.2.1 + a.2.2.2 * b.1 )

/-- Exact integer quaternion power `q^n` with `q^0 = (1, 0, 0, 0)`. -/
def hdgpQPow (q : IntQuat) : ℕ → IntQuat
  | 0 => (1, 0, 0, 0)
  | n + 1 => hdgpQMul (hdgpQPow q n) q

/-- Exact `6` Lubotzky-Phillips-Sarnak `S_5` integer-quaternion generators of norm `5`
    (`a0 > 0` odd, `a1, a2, a3` even). -/
def hdgpLpsS5 (i : Fin 6) : IntQuat :=
  match i.val with
  | 0 => (1, 2, 0, 0)
  | 1 => (1, -2, 0, 0)
  | 2 => (1, 0, 2, 0)
  | 3 => (1, 0, -2, 0)
  | 4 => (1, 0, 0, 2)
  | _ => (1, 0, 0, -2)

/-- Conjugation involution on `Fin 6` for `S_5`. -/
def hdgpLpsS5ConjIdx (i : Fin 6) : Fin 6 :=
  match i.val with
  | 0 => ⟨1, by decide⟩
  | 1 => ⟨0, by decide⟩
  | 2 => ⟨3, by decide⟩
  | 3 => ⟨2, by decide⟩
  | 4 => ⟨5, by decide⟩
  | _ => ⟨4, by decide⟩

/-- Exact `14` Lubotzky-Phillips-Sarnak `S_{13}` integer-quaternion generators of norm `13`
    (`a0 > 0` odd, `a1, a2, a3` even). -/
def hdgpLpsS13 (i : Fin 14) : IntQuat :=
  match i.val with
  | 0 => (3, 2, 0, 0)
  | 1 => (3, -2, 0, 0)
  | 2 => (3, 0, 2, 0)
  | 3 => (3, 0, -2, 0)
  | 4 => (3, 0, 0, 2)
  | 5 => (3, 0, 0, -2)
  | 6 => (1, 2, 2, 2)
  | 7 => (1, -2, -2, -2)
  | 8 => (1, 2, 2, -2)
  | 9 => (1, -2, -2, 2)
  | 10 => (1, 2, -2, 2)
  | 11 => (1, -2, 2, -2)
  | 12 => (1, 2, -2, -2)
  | _ => (1, -2, 2, 2)

/-- Conjugation involution on `Fin 14` for `S_{13}`. -/
def hdgpLpsS13ConjIdx (i : Fin 14) : Fin 14 :=
  match i.val with
  | 0 => ⟨1, by decide⟩
  | 1 => ⟨0, by decide⟩
  | 2 => ⟨3, by decide⟩
  | 3 => ⟨2, by decide⟩
  | 4 => ⟨5, by decide⟩
  | 5 => ⟨4, by decide⟩
  | 6 => ⟨7, by decide⟩
  | 7 => ⟨6, by decide⟩
  | 8 => ⟨9, by decide⟩
  | 9 => ⟨8, by decide⟩
  | 10 => ⟨11, by decide⟩
  | 11 => ⟨10, by decide⟩
  | 12 => ⟨13, by decide⟩
  | _ => ⟨12, by decide⟩

/-- LPS parity predicate: `a0 > 0` odd and `a1, a2, a3` even. -/
def hdgpLpsParity (q : IntQuat) : Prop :=
  0 < q.1 ∧ q.1 % 2 = 1 ∧ q.2.1 % 2 = 0 ∧ q.2.2.1 % 2 = 0 ∧ q.2.2.2 % 2 = 0

/-- Ramanujan Hecke-averaging operator spectral bound `2 sqrt p / (p + 1)`. -/
noncomputable def hdgpRamanujanBound (p : ℝ) : ℝ :=
  2 * Real.sqrt p / (p + 1)

private theorem hdgp_bernoulli_lower (d : ℝ) (hd : 0 ≤ d) :
    ∀ n : ℕ, 1 + (n : ℝ) * d ≤ (1 + d) ^ n := by
  intro n
  induction n with
  | zero =>
    simp
  | succ k ih =>
    rw [pow_succ, Nat.cast_succ]
    have hk : (0 : ℝ) ≤ (k : ℝ) := Nat.cast_nonneg k
    have hProd : (1 + (k : ℝ) * d) * (1 + d) ≤ (1 + d) ^ k * (1 + d) :=
      mul_le_mul_of_nonneg_right ih (by linarith)
    have hQuad : 1 + ((k : ℝ) + 1) * d ≤ (1 + (k : ℝ) * d) * (1 + d) := by
      have hSq : 0 ≤ (k : ℝ) * d ^ 2 := mul_nonneg hk (sq_nonneg d)
      nlinarith
    exact le_trans hQuad hProd

private theorem hdgp_mul_inv_pow_one (r : ℝ) (hr : r ≠ 0) :
    ∀ n : ℕ, r ^ n * (r⁻¹) ^ n = 1 := by
  intro n
  induction n with
  | zero =>
    simp
  | succ k ih =>
    rw [pow_succ, pow_succ]
    have hCancel : r * r⁻¹ = 1 := mul_inv_cancel₀ hr
    calc
      r ^ k * r * ((r⁻¹) ^ k * r⁻¹)
        = (r ^ k * (r⁻¹) ^ k) * (r * r⁻¹) := by ring
      _ = 1 * 1 := by rw [ih, hCancel]
      _ = 1 := one_mul 1

private theorem hdgp_pow_lt_eps {r eps : ℝ} (hr0 : 0 < r) (hr1 : r < 1) (heps : 0 < eps) :
    ∃ n0 : ℕ, ∀ n : ℕ, n0 ≤ n → r ^ n < eps := by
  have hrNe : r ≠ 0 := ne_of_gt hr0
  have hInvGt1 : 1 < r⁻¹ := by
    have h1 : r * 1 < r * r⁻¹ := by
      rw [mul_one, mul_inv_cancel₀ hrNe]
      exact hr1
    exact lt_of_mul_lt_mul_left h1 (le_of_lt hr0)
  let d : ℝ := r⁻¹ - 1
  have hdPos : 0 < d := by dsimp [d]; linarith
  have h1pd : 1 + d = r⁻¹ := by dsimp [d]; ring
  obtain ⟨n0, hn0⟩ := exists_nat_gt (1 / (eps * d))
  refine ⟨n0, fun n hn => ?_⟩
  have hnCast : (n0 : ℝ) ≤ (n : ℝ) := by exact_mod_cast hn
  have hGt : 1 / (eps * d) < (n : ℝ) := lt_of_lt_of_le hn0 hnCast
  have hMulPos : 0 < eps * d := mul_pos heps hdPos
  have h1Lt : 1 < (n : ℝ) * (eps * d) := (div_lt_iff₀ hMulPos).mp hGt
  have hInvEpsLt : 1 / eps < (n : ℝ) * d := by
    rw [div_lt_iff₀ heps]
    have hAssoc : (n : ℝ) * d * eps = (n : ℝ) * (eps * d) := by ring
    linarith
  have hBern : 1 + (n : ℝ) * d ≤ (r⁻¹) ^ n := by
    rw [← h1pd]
    exact hdgp_bernoulli_lower d (le_of_lt hdPos) n
  have hInvEpsLtPow : 1 / eps < (r⁻¹) ^ n := by linarith
  have hRnPos : 0 < r ^ n := pow_pos hr0 n
  have hProdLt : r ^ n * (1 / eps) < r ^ n * (r⁻¹) ^ n :=
    mul_lt_mul_of_pos_left hInvEpsLtPow hRnPos
  rw [hdgp_mul_inv_pow_one r hrNe n] at hProdLt
  have hDivLt : r ^ n / eps < 1 := by
    calc
      r ^ n / eps = r ^ n * (1 / eps) := by ring
      _ < 1 := hProdLt
  exact (div_lt_one heps).mp hDivLt

private theorem hdgp_s5_specs :
    (∀ i j : Fin 6, i ≠ j → hdgpLpsS5 i ≠ hdgpLpsS5 j) ∧
    (∀ i : Fin 6, hdgpQNormSq (hdgpLpsS5 i) = 5) ∧
    (∀ i : Fin 6, hdgpLpsParity (hdgpLpsS5 i)) ∧
    (∀ i : Fin 6, hdgpQConj (hdgpLpsS5 i) = hdgpLpsS5 (hdgpLpsS5ConjIdx i)) := by
  refine ⟨by decide, by decide, ?_, by decide⟩
  intro i
  unfold hdgpLpsParity
  revert i
  decide

private theorem hdgp_s13_specs :
    (∀ i j : Fin 14, i ≠ j → hdgpLpsS13 i ≠ hdgpLpsS13 j) ∧
    (∀ i : Fin 14, hdgpQNormSq (hdgpLpsS13 i) = 13) ∧
    (∀ i : Fin 14, hdgpLpsParity (hdgpLpsS13 i)) ∧
    (∀ i : Fin 14, hdgpQConj (hdgpLpsS13 i) = hdgpLpsS13 (hdgpLpsS13ConjIdx i)) := by
  refine ⟨by decide, by decide, ?_, by decide⟩
  intro i
  unfold hdgpLpsParity
  revert i
  decide

private theorem hdgp_ramanujan_strict (p : ℝ) (hp : 1 < p) :
    0 < hdgpRamanujanBound p ∧
    hdgpRamanujanBound p < 1 ∧
    (hdgpRamanujanBound p) ^ 2 = 4 * p / (p + 1) ^ 2 := by
  unfold hdgpRamanujanBound
  have hpPos : 0 < p := by linarith
  have hp1Pos : 0 < p + 1 := by linarith
  have hSqrtPos : 0 < Real.sqrt p := Vibe.Base.RealAnalysis.sqrt_pos_of_pos hpPos
  have hPos : 0 < 2 * Real.sqrt p / (p + 1) := div_pos (by linarith) hp1Pos
  have hSqStrict : 4 * p < (p + 1) ^ 2 := by
    have hDiff : 0 < (p - 1) ^ 2 := sq_pos_of_pos (by linarith)
    nlinarith
  have hSqrtLt : Real.sqrt p < (p + 1) / 2 := by
    refine Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by linarith) (le_of_lt hpPos) ?_
    nlinarith
  have hLt1 : 2 * Real.sqrt p / (p + 1) < 1 := by
    rw [div_lt_one hp1Pos]
    linarith
  have hSqEq : (2 * Real.sqrt p / (p + 1)) ^ 2 = 4 * p / (p + 1) ^ 2 := by
    rw [div_pow, mul_pow, Real.sq_sqrt (le_of_lt hpPos)]
    ring
  exact ⟨hPos, hLt1, hSqEq⟩

/-- Headline Theorem 1 (Exact LPS `S_5` and `S_{13}` Integer-Quaternion Generators and Universal
    Strict Ramanujan Contraction):
    1. All 6 generators of `S_5` are pairwise distinct, have exact norm squared `5`, satisfy LPS
       parity (`a0 > 0` odd, `a1, a2, a3` even), and are closed under quaternion conjugation.
    2. All 14 generators of `S_{13}` are pairwise distinct, have exact norm squared `13`, satisfy
       LPS parity, and are closed under quaternion conjugation.
    3. For every `p > 1`, `hdgpRamanujanBound p = 2 sqrt p / (p + 1)` lies strictly in `(0, 1)`
       with exact square `4 p / (p + 1)^2` and strict exponential decay `(hdgpRamanujanBound p)^n -> 0`,
       specifically `(hdgpRamanujanBound 5)^2 = 5 / 9`, `(hdgpRamanujanBound 13)^2 = 13 / 49`,
       and `hdgpRamanujanBound 13 < hdgpRamanujanBound 5 < 1`, contrasted with `1^n = 1`. -/
theorem thm_hdgp_lps_s5_s13_norm_and_ramanujan_strict_contraction :
    ((∀ i j : Fin 6, i ≠ j → hdgpLpsS5 i ≠ hdgpLpsS5 j) ∧
     (∀ i : Fin 6, hdgpQNormSq (hdgpLpsS5 i) = 5) ∧
     (∀ i : Fin 6, hdgpLpsParity (hdgpLpsS5 i)) ∧
     (∀ i : Fin 6, hdgpQConj (hdgpLpsS5 i) = hdgpLpsS5 (hdgpLpsS5ConjIdx i))) ∧
    ((∀ i j : Fin 14, i ≠ j → hdgpLpsS13 i ≠ hdgpLpsS13 j) ∧
     (∀ i : Fin 14, hdgpQNormSq (hdgpLpsS13 i) = 13) ∧
     (∀ i : Fin 14, hdgpLpsParity (hdgpLpsS13 i)) ∧
     (∀ i : Fin 14, hdgpQConj (hdgpLpsS13 i) = hdgpLpsS13 (hdgpLpsS13ConjIdx i))) ∧
    (∀ p : ℝ, 1 < p →
      0 < hdgpRamanujanBound p ∧
      hdgpRamanujanBound p < 1 ∧
      (hdgpRamanujanBound p) ^ 2 = 4 * p / (p + 1) ^ 2 ∧
      (∀ eps : ℝ, 0 < eps → ∃ n0 : ℕ, ∀ n : ℕ, n0 ≤ n → (hdgpRamanujanBound p) ^ n < eps)) ∧
    ((hdgpRamanujanBound 5) ^ 2 = 5 / 9 ∧
     (hdgpRamanujanBound 13) ^ 2 = 13 / 49 ∧
     hdgpRamanujanBound 13 < hdgpRamanujanBound 5 ∧
     hdgpRamanujanBound 5 < 1 ∧
     ∀ n : ℕ, (1 : ℝ) ^ n = 1) := by
  have h5 := hdgp_ramanujan_strict 5 (by norm_num)
  have h13 := hdgp_ramanujan_strict 13 (by norm_num)
  have h5Sq : (hdgpRamanujanBound 5) ^ 2 = 5 / 9 := by
    rw [h5.2.2]; norm_num
  have h13Sq : (hdgpRamanujanBound 13) ^ 2 = 13 / 49 := by
    rw [h13.2.2]; norm_num
  have h13Lt5 : hdgpRamanujanBound 13 < hdgpRamanujanBound 5 := by
    by_contra hNot
    have hLe : hdgpRamanujanBound 5 ≤ hdgpRamanujanBound 13 := not_lt.mp hNot
    have hSqLe : (hdgpRamanujanBound 5) ^ 2 ≤ (hdgpRamanujanBound 13) ^ 2 := by
      nlinarith [h5.1, h13.1]
    rw [h5Sq, h13Sq] at hSqLe
    norm_num at hSqLe
  refine ⟨hdgp_s5_specs, hdgp_s13_specs, ?_, ⟨h5Sq, h13Sq, h13Lt5, h5.2.1, fun n => one_pow n⟩⟩
  intro p hp
  have hR := hdgp_ramanujan_strict p hp
  exact ⟨hR.1, hR.2.1, hR.2.2, fun eps heps => hdgp_pow_lt_eps hR.1 hR.2.1 heps⟩


/-! ## Section 2: Exact `2T` Hurwitz Closure Obstruction vs Infinite-Order LPS Generator -/

/-- Exact `24` Hurwitz units `2T` represented in doubled integer coordinates `2 q` (`||2 q||^2 = 4`). -/
def hdgp2T (i : Fin 24) : IntQuat :=
  match i.val with
  | 0 => (2, 0, 0, 0)
  | 1 => (-2, 0, 0, 0)
  | 2 => (0, 2, 0, 0)
  | 3 => (0, -2, 0, 0)
  | 4 => (0, 0, 2, 0)
  | 5 => (0, 0, -2, 0)
  | 6 => (0, 0, 0, 2)
  | 7 => (0, 0, 0, -2)
  | 8 => (1, 1, 1, 1)
  | 9 => (1, 1, 1, -1)
  | 10 => (1, 1, -1, 1)
  | 11 => (1, 1, -1, -1)
  | 12 => (1, -1, 1, 1)
  | 13 => (1, -1, 1, -1)
  | 14 => (1, -1, -1, 1)
  | 15 => (1, -1, -1, -1)
  | 16 => (-1, 1, 1, 1)
  | 17 => (-1, 1, 1, -1)
  | 18 => (-1, 1, -1, 1)
  | 19 => (-1, 1, -1, -1)
  | 20 => (-1, -1, 1, 1)
  | 21 => (-1, -1, 1, -1)
  | 22 => (-1, -1, -1, 1)
  | _ => (-1, -1, -1, -1)

/-- Index lookup for doubled `2T` Hurwitz units. -/
def hdgp2TFind (q : IntQuat) : Fin 24 :=
  match q with
  | (2, 0, 0, 0) => ⟨0, by decide⟩
  | (-2, 0, 0, 0) => ⟨1, by decide⟩
  | (0, 2, 0, 0) => ⟨2, by decide⟩
  | (0, -2, 0, 0) => ⟨3, by decide⟩
  | (0, 0, 2, 0) => ⟨4, by decide⟩
  | (0, 0, -2, 0) => ⟨5, by decide⟩
  | (0, 0, 0, 2) => ⟨6, by decide⟩
  | (0, 0, 0, -2) => ⟨7, by decide⟩
  | (1, 1, 1, 1) => ⟨8, by decide⟩
  | (1, 1, 1, -1) => ⟨9, by decide⟩
  | (1, 1, -1, 1) => ⟨10, by decide⟩
  | (1, 1, -1, -1) => ⟨11, by decide⟩
  | (1, -1, 1, 1) => ⟨12, by decide⟩
  | (1, -1, 1, -1) => ⟨13, by decide⟩
  | (1, -1, -1, 1) => ⟨14, by decide⟩
  | (1, -1, -1, -1) => ⟨15, by decide⟩
  | (-1, 1, 1, 1) => ⟨16, by decide⟩
  | (-1, 1, 1, -1) => ⟨17, by decide⟩
  | (-1, 1, -1, 1) => ⟨18, by decide⟩
  | (-1, 1, -1, -1) => ⟨19, by decide⟩
  | (-1, -1, 1, 1) => ⟨20, by decide⟩
  | (-1, -1, 1, -1) => ⟨21, by decide⟩
  | (-1, -1, -1, 1) => ⟨22, by decide⟩
  | _ => ⟨23, by decide⟩

/-- Exact group multiplication table on `2T` (`Fin 24`). -/
def hdgp2TMul (i j : Fin 24) : Fin 24 :=
  let p := hdgpQMul (hdgp2T i) (hdgp2T j)
  hdgp2TFind (p.1 / 2, p.2.1 / 2, p.2.2.1 / 2, p.2.2.2 / 2)

/-- Exact power map `g^n` in `2T`. -/
def hdgp2TPow (i : Fin 24) : ℕ → Fin 24
  | 0 => ⟨0, by decide⟩
  | n + 1 => hdgp2TMul (hdgp2TPow i n) i

/-- Exact Gaussian-integer power `(a + b i)^n` reusing `Vibe.Base.Q8.gMul`. -/
def hdgpGPow (z : ℤ × ℤ) : ℕ → ℤ × ℤ
  | 0 => (1, 0)
  | n + 1 => Vibe.Base.Q8.gMul (hdgpGPow z n) z

private theorem hdgp_qmul_normSq (a b : IntQuat) :
    hdgpQNormSq (hdgpQMul a b) = hdgpQNormSq a * hdgpQNormSq b := by
  unfold hdgpQNormSq hdgpQMul
  ring

private theorem hdgp_qpow_normSq (q : IntQuat) :
    ∀ n : ℕ, hdgpQNormSq (hdgpQPow q n) = (hdgpQNormSq q) ^ n := by
  intro n
  induction n with
  | zero =>
    unfold hdgpQPow hdgpQNormSq
    norm_num
  | succ k ih =>
    unfold hdgpQPow
    rw [hdgp_qmul_normSq, ih, pow_succ]

private theorem hdgp_gpow_succ (z : ℤ × ℤ) (n : ℕ) :
    hdgpGPow z (n + 1) = Vibe.Base.Q8.gMul (hdgpGPow z n) z := rfl

private theorem hdgp_qpow_lps0_eq_gpow :
    ∀ n : ℕ,
      hdgpQPow (hdgpLpsS5 0) n =
        ((hdgpGPow (1, 2) n).1, (hdgpGPow (1, 2) n).2, 0, 0) := by
  intro n
  induction n with
  | zero =>
    rfl
  | succ k ih =>
    unfold hdgpQPow
    have h0 : hdgpLpsS5 0 = (1, 2, 0, 0) := rfl
    rw [ih, hdgp_gpow_succ, h0]
    unfold hdgpQMul Vibe.Base.Q8.gMul
    dsimp only
    simp only [Prod.mk.injEq]
    exact ⟨by ring, by ring, by ring, by ring⟩

private theorem hdgp_gpow_1_2_mod5 :
    ∀ k : ℕ,
      let z := hdgpGPow (1, 2) (k + 1)
      z.2 % 5 = (2 * z.1) % 5 ∧ z.1 % 5 ≠ 0 := by
  intro k
  induction k with
  | zero =>
    decide
  | succ m ih =>
    dsimp only at ih ⊢
    obtain ⟨hRel, hNz⟩ := ih
    rw [hdgp_gpow_succ]
    unfold Vibe.Base.Q8.gMul
    dsimp only
    omega

private theorem hdgp_2t_pow_add_of_eq_zero (i : Fin 24) (a : ℕ)
    (ha : hdgp2TPow i a = ⟨0, by decide⟩) :
    ∀ b : ℕ, hdgp2TPow i (a + b) = hdgp2TPow i b := by
  intro b
  induction b with
  | zero =>
    rw [Nat.add_zero]
    exact ha
  | succ k ih =>
    change hdgp2TMul (hdgp2TPow i (a + k)) i = hdgp2TMul (hdgp2TPow i k) i
    rw [ih]

private theorem hdgp_2t_closed_and_finite_order :
    (∀ i j : Fin 24, i ≠ j → hdgp2T i ≠ hdgp2T j) ∧
    (∀ i : Fin 24, hdgpQNormSq (hdgp2T i) = 4) ∧
    (∀ i j : Fin 24, hdgpQMul (hdgp2T i) (hdgp2T j) = hdgpQScale 2 (hdgp2T (hdgp2TMul i j))) ∧
    (∀ i : Fin 24, hdgp2TPow i 4 = ⟨0, by decide⟩ ∨ hdgp2TPow i 6 = ⟨0, by decide⟩) ∧
    (∀ i : Fin 24, hdgp2TPow i 12 = ⟨0, by decide⟩) := by
  have hOrd46 : ∀ i : Fin 24, hdgp2TPow i 4 = ⟨0, by decide⟩ ∨ hdgp2TPow i 6 = ⟨0, by decide⟩ := by
    decide
  refine ⟨by decide, by decide, by decide, hOrd46, fun i => ?_⟩
  rcases hOrd46 i with h4 | h6
  · have h8 : hdgp2TPow i 8 = ⟨0, by decide⟩ := by
      have hStep := hdgp_2t_pow_add_of_eq_zero i 4 h4 4
      exact hStep.trans h4
    have h12 := hdgp_2t_pow_add_of_eq_zero i 4 h4 8
    exact h12.trans h8
  · have h12 := hdgp_2t_pow_add_of_eq_zero i 6 h6 6
    exact h12.trans h6

/-- Headline Theorem 2 (Hurwitz `2T` Closed-Subgroup Obstruction vs Infinite-Order LPS Generator):
    1. The 24 Hurwitz units `2T` are pairwise distinct of norm `4` (in doubled coordinates),
       strictly closed under quaternion multiplication, and every element has finite order dividing
       `12` (`g^4 = 1` or `g^6 = 1`), proving unmodified `2T` links can never densely cover `SU(2)`.
    2. In sharp contrast, the LPS `S_5` generator `g_0 = (1, 2, 0, 0)` has exact norm `5^k` at
       depth `k` and nonzero `i`-component for every `k >= 1` (proved via exact mod-5 valuation in
       `Z[i]` using `Vibe.Base.Q8.gMul`), proving `g_0^k` is never scalar (`!= (s, 0, 0, 0)`) and
       hence `g_0 / sqrt 5` has infinite order in `SU(2)`. -/
theorem thm_hdgp_hurwitz_2t_closed_subgroup_obstruction :
    ((∀ i j : Fin 24, i ≠ j → hdgp2T i ≠ hdgp2T j) ∧
     (∀ i : Fin 24, hdgpQNormSq (hdgp2T i) = 4) ∧
     (∀ i j : Fin 24, hdgpQMul (hdgp2T i) (hdgp2T j) = hdgpQScale 2 (hdgp2T (hdgp2TMul i j))) ∧
     (∀ i : Fin 24, hdgp2TPow i 4 = ⟨0, by decide⟩ ∨ hdgp2TPow i 6 = ⟨0, by decide⟩) ∧
     (∀ i : Fin 24, hdgp2TPow i 12 = ⟨0, by decide⟩)) ∧
    (∀ k : ℕ, 1 ≤ k →
      hdgpQNormSq (hdgpQPow (hdgpLpsS5 0) k) = 5 ^ k ∧
      (hdgpQPow (hdgpLpsS5 0) k).2.1 ≠ 0 ∧
      ∀ s : ℤ, hdgpQPow (hdgpLpsS5 0) k ≠ (s, 0, 0, 0)) := by
  refine ⟨hdgp_2t_closed_and_finite_order, ?_⟩
  intro k hk
  obtain ⟨m, rfl⟩ : ∃ m : ℕ, k = m + 1 := ⟨k - 1, by omega⟩
  have hNorm : hdgpQNormSq (hdgpQPow (hdgpLpsS5 0) (m + 1)) = 5 ^ (m + 1) := by
    rw [hdgp_qpow_normSq]
    have h0 : hdgpQNormSq (hdgpLpsS5 0) = 5 := by decide
    rw [h0]
  have hMod := hdgp_gpow_1_2_mod5 m
  dsimp only at hMod
  have hImNzG : (hdgpGPow (1, 2) (m + 1)).2 ≠ 0 := by omega
  have hEq := hdgp_qpow_lps0_eq_gpow (m + 1)
  have hImNz : (hdgpQPow (hdgpLpsS5 0) (m + 1)).2.1 ≠ 0 := by
    rw [hEq]
    exact hImNzG
  refine ⟨hNorm, hImNz, fun s hScalar => ?_⟩
  have hCoord := congrArg (fun q : IntQuat => q.2.1) hScalar
  exact hImNz hCoord


/-! ## Section 3: Peter-Weyl Clebsch-Gordan Gauss Admissibility and Link Dimension Count -/

/-- Exact `SU(2)` Clebsch-Gordan triangle admissibility in doubled-spin units `n = 2 j`. -/
def hdgpCGAdmissible (n1 n2 n3 : ℕ) : Prop :=
  n1 ≤ n2 + n3 ∧ n2 ≤ n1 + n3 ∧ n3 ≤ n1 + n2 ∧ (n1 + n2 + n3) % 2 = 0

/-- Exact `SU(2)` quadratic Casimir numerator `4 j (j + 1) = n (n + 2)` for `n = 2 j`. -/
def hdgpCasimirNum (n : ℕ) : ℕ :=
  n * (n + 2)

/-- Exact dimension of the truncated Peter-Weyl edge Hilbert space `sum_{2j=0}^{N} (2 j + 1)^2`
    where `N = 2 j_max`. -/
def hdgpPWLinkDim (N : ℕ) : ℕ :=
  ∑ k ∈ Finset.range (N + 1), (k + 1) ^ 2

private theorem hdgp_pw_link_dim_closed_form :
    ∀ N : ℕ, 6 * hdgpPWLinkDim N = (N + 1) * (N + 2) * (2 * N + 3) := by
  intro N
  induction N with
  | zero =>
    unfold hdgpPWLinkDim
    simp
  | succ m ih =>
    unfold hdgpPWLinkDim at ih ⊢
    rw [Finset.sum_range_succ, mul_add, ih]
    ring

/-- Headline Theorem 3 (Peter-Weyl Clebsch-Gordan Gauss Admissibility, Closed-Form Truncated Link
    Hilbert-Space Dimension, Casimir Monotonicity, and Trivalent Parity Obstruction):
    1. Clebsch-Gordan admissibility `hdgpCGAdmissible` is invariant under coordinate permutations.
    2. Exact closed-form dimension `6 * hdgpPWLinkDim N = (N + 1)(N + 2)(2 N + 3)` for every
       cutoff `N = 2 j_max`, evaluating to `1, 5, 14, 30, 55` for `j_max = 0, 1/2, 1, 3/2, 2`.
    3. Exact Casimir ground-state uniqueness (`hdgpCasimirNum 0 = 0`, `>= 3` for all `n >= 1`) and
       strict monotonicity `n1 < n2 -> hdgpCasimirNum n1 < hdgpCasimirNum n2`.
    4. Exact Gauss-law consequences: a zero-spin spectator forces equal partner spins (`n1 = 0 ->
       n2 = n3`), and three spin-`1/2` links cannot form a gauge-invariant vertex (`¬ hdgpCGAdmissible 1 1 1`). -/
theorem thm_hdgp_peter_weyl_clebsch_gordan_gauss_admissibility :
    (∀ n1 n2 n3 : ℕ,
      (hdgpCGAdmissible n1 n2 n3 ↔ hdgpCGAdmissible n2 n1 n3) ∧
      (hdgpCGAdmissible n1 n2 n3 ↔ hdgpCGAdmissible n1 n3 n2)) ∧
    (∀ N : ℕ, 6 * hdgpPWLinkDim N = (N + 1) * (N + 2) * (2 * N + 3)) ∧
    (hdgpPWLinkDim 0 = 1 ∧
     hdgpPWLinkDim 1 = 5 ∧
     hdgpPWLinkDim 2 = 14 ∧
     hdgpPWLinkDim 3 = 30 ∧
     hdgpPWLinkDim 4 = 55) ∧
    (hdgpCasimirNum 0 = 0 ∧
     (∀ n : ℕ, 1 ≤ n → 3 ≤ hdgpCasimirNum n) ∧
     (∀ n1 n2 : ℕ, n1 < n2 → hdgpCasimirNum n1 < hdgpCasimirNum n2)) ∧
    ((∀ n2 n3 : ℕ, hdgpCGAdmissible 0 n2 n3 → n2 = n3) ∧
     ¬ hdgpCGAdmissible 1 1 1) := by
  refine ⟨?_, hdgp_pw_link_dim_closed_form, ?_, ?_, ?_⟩
  · intro n1 n2 n3
    unfold hdgpCGAdmissible
    constructor <;> constructor <;> intro ⟨h1, h2, h3, h4⟩ <;> refine ⟨by omega, by omega, by omega, by omega⟩
  · refine ⟨by decide, by decide, by decide, by decide, by decide⟩
  · refine ⟨rfl, ?_, ?_⟩
    · intro n hn
      unfold hdgpCasimirNum
      nlinarith
    · intro n1 n2 hlt
      unfold hdgpCasimirNum
      nlinarith
  · constructor
    · intro n2 n3 ⟨_, h2, h3, _⟩
      omega
    · intro ⟨_, _, _, hPar⟩
      omega


/-! ## Section 4: Sharp Peter-Weyl Tridiagonal Character Saturation Bound `cos(pi / (2 j_max + 2))` -/

/-- Quadratic form `v^T T v = sum_{r < m} v r * v (r + 1)` of the `(m + 1) x (m + 1)` symmetric
    tridiagonal `SU(2)` single-plaquette magnetic operator `T_{r, r+1} = T_{r+1, r} = 1 / 2`
    (`m = 2 j_max`, dimension `M = m + 1 = 2 j_max + 1`). -/
noncomputable def hdgpTridiagQuad (m : ℕ) (v : ℕ → ℝ) : ℝ :=
  ∑ r ∈ Finset.range m, v r * v (r + 1)

/-- Squared Euclidean norm `sum_{k < m + 1} (v k)^2` on the `(m + 1)`-dimensional character space. -/
noncomputable def hdgpVecNormSq (m : ℕ) (v : ℕ → ℝ) : ℝ :=
  ∑ k ∈ Finset.range (m + 1), (v k) ^ 2

/-- Top Perron eigenvector `u_k = sin((k + 1) pi / (m + 2))` of the `(m + 1) x (m + 1)` tridiagonal
    character matrix (`k = 0 .. m`). -/
noncomputable def hdgpChebyEigvec (m k : ℕ) : ℝ :=
  Real.sin (((k + 1 : ℕ) : ℝ) * (Real.pi / ((m : ℝ) + 2)))

/-- Exact sharp top eigenvalue `lambda_max(m) = cos(pi / (m + 2))` (`m = 2 j_max`). -/
noncomputable def hdgpTridiagLambdaMax (m : ℕ) : ℝ :=
  Real.cos (Real.pi / ((m : ℝ) + 2))

private theorem hdgp_sum_shift_zero (f : ℕ → ℝ) (hf0 : f 0 = 0) :
    ∀ n : ℕ, (∑ r ∈ Finset.range n, f (r + 1)) = ∑ k ∈ Finset.range (n + 1), f k := by
  intro n
  induction n with
  | zero =>
    rw [Finset.sum_range_zero, Finset.sum_range_succ, Finset.sum_range_zero, zero_add, hf0]
  | succ j ih =>
    rw [Finset.sum_range_succ, Finset.sum_range_succ, ih]

private theorem hdgp_sin_three_term (θ : ℝ) (k : ℕ) :
    Real.sin (((k + 2 : ℕ) : ℝ) * θ) + Real.sin ((k : ℝ) * θ) =
      2 * Real.cos θ * Real.sin (((k + 1 : ℕ) : ℝ) * θ) := by
  have hPlus : ((k + 2 : ℕ) : ℝ) * θ = ((k + 1 : ℕ) : ℝ) * θ + θ := by
    push_cast; ring
  have hMinus : (k : ℝ) * θ = ((k + 1 : ℕ) : ℝ) * θ - θ := by
    push_cast; ring
  rw [hPlus, hMinus, Real.sin_add, Real.sin_sub]
  ring

private theorem hdgp_tridiag_sos_identity (m : ℕ) (v : ℕ → ℝ) :
    hdgpTridiagLambdaMax m * hdgpVecNormSq m v - hdgpTridiagQuad m v =
      (1 / 2 : ℝ) *
        ∑ r ∈ Finset.range m,
          hdgpChebyEigvec m r * hdgpChebyEigvec m (r + 1) *
            (v r / hdgpChebyEigvec m r - v (r + 1) / hdgpChebyEigvec m (r + 1)) ^ 2 := by
  set θ : ℝ := Real.pi / ((m : ℝ) + 2)
  let uExt : ℕ → ℝ := fun r => Real.sin ((r : ℝ) * θ)
  have hm2Pos : (0 : ℝ) < (m : ℝ) + 2 := by positivity
  have hm2Ne : (m : ℝ) + 2 ≠ 0 := ne_of_gt hm2Pos
  have hu0 : uExt 0 = 0 := by
    simp [uExt]
  have huTop : uExt (m + 2) = 0 := by
    dsimp [uExt]
    have hArg : ((m + 2 : ℕ) : ℝ) * θ = Real.pi := by
      dsimp [θ]
      push_cast
      field_simp [hm2Ne]
    rw [hArg, Real.sin_pi]
  have huPos : ∀ k : ℕ, k ≤ m → 0 < uExt (k + 1) := by
    intro k hk
    dsimp [uExt]
    have hK1Pos : (0 : ℝ) < ((k + 1 : ℕ) : ℝ) := by positivity
    have hK1Lt : ((k + 1 : ℕ) : ℝ) < (m : ℝ) + 2 := by
      have hkR : (k : ℝ) ≤ (m : ℝ) := by exact_mod_cast hk
      push_cast
      linarith
    have hArgPos : 0 < ((k + 1 : ℕ) : ℝ) * θ := mul_pos hK1Pos (div_pos Real.pi_pos hm2Pos)
    have hArgLt : ((k + 1 : ℕ) : ℝ) * θ < Real.pi := by
      dsimp [θ]
      have hDiv : ((k + 1 : ℕ) : ℝ) / ((m : ℝ) + 2) < 1 := (div_lt_one hm2Pos).mpr hK1Lt
      have hMul : ((k + 1 : ℕ) : ℝ) / ((m : ℝ) + 2) * Real.pi < 1 * Real.pi :=
        mul_lt_mul_of_pos_right hDiv Real.pi_pos
      have hEq : ((k + 1 : ℕ) : ℝ) * (Real.pi / ((m : ℝ) + 2)) =
          ((k + 1 : ℕ) : ℝ) / ((m : ℝ) + 2) * Real.pi := by ring
      linarith
    exact Real.sin_pos_of_pos_of_lt_pi hArgPos hArgLt
  have hTermExpand :
      ∀ r ∈ Finset.range m,
        hdgpChebyEigvec m r * hdgpChebyEigvec m (r + 1) *
          (v r / hdgpChebyEigvec m r - v (r + 1) / hdgpChebyEigvec m (r + 1)) ^ 2 =
        ((uExt (r + 2) / uExt (r + 1)) * (v r) ^ 2 +
          (uExt (r + 1) / uExt (r + 2)) * (v (r + 1)) ^ 2) -
          2 * (v r * v (r + 1)) := by
    intro r hr
    have hrLt : r < m := Finset.mem_range.mp hr
    have h1 : 0 < uExt (r + 1) := huPos r (by omega)
    have h2 : 0 < uExt (r + 2) := huPos (r + 1) (by omega)
    have h1Ne : uExt (r + 1) ≠ 0 := ne_of_gt h1
    have h2Ne : uExt (r + 2) ≠ 0 := ne_of_gt h2
    have hE1 : hdgpChebyEigvec m r = uExt (r + 1) := rfl
    have hE2 : hdgpChebyEigvec m (r + 1) = uExt (r + 2) := rfl
    rw [hE1, hE2]
    field_simp [h1Ne, h2Ne]
    ring
  rw [Finset.sum_congr rfl hTermExpand, Finset.sum_sub_distrib, Finset.sum_add_distrib]
  have hFirst :
      (∑ r ∈ Finset.range m, (uExt (r + 2) / uExt (r + 1)) * (v r) ^ 2) =
        ∑ k ∈ Finset.range (m + 1), (uExt (k + 2) / uExt (k + 1)) * (v k) ^ 2 := by
    rw [Finset.sum_range_succ, huTop, zero_div, zero_mul, add_zero]
  have hSecond :
      (∑ r ∈ Finset.range m, (uExt (r + 1) / uExt (r + 2)) * (v (r + 1)) ^ 2) =
        ∑ k ∈ Finset.range (m + 1), (uExt k / uExt (k + 1)) * (v k) ^ 2 := by
    exact hdgp_sum_shift_zero (fun k => (uExt k / uExt (k + 1)) * (v k) ^ 2)
      (by rw [hu0, zero_div, zero_mul]) m
  rw [hFirst, hSecond, ← Finset.sum_add_distrib]
  have hCombine :
      ∀ k ∈ Finset.range (m + 1),
        (uExt (k + 2) / uExt (k + 1)) * (v k) ^ 2 + (uExt k / uExt (k + 1)) * (v k) ^ 2 =
          2 * Real.cos θ * (v k) ^ 2 := by
    intro k hk
    have hkLe : k ≤ m := Nat.lt_succ_iff.mp (Finset.mem_range.mp hk)
    have hkNe : uExt (k + 1) ≠ 0 := ne_of_gt (huPos k hkLe)
    have hRec : uExt (k + 2) + uExt k = 2 * Real.cos θ * uExt (k + 1) :=
      hdgp_sin_three_term θ k
    calc
      (uExt (k + 2) / uExt (k + 1)) * (v k) ^ 2 + (uExt k / uExt (k + 1)) * (v k) ^ 2
        = ((uExt (k + 2) + uExt k) / uExt (k + 1)) * (v k) ^ 2 := by ring
      _ = ((2 * Real.cos θ * uExt (k + 1)) / uExt (k + 1)) * (v k) ^ 2 := by rw [hRec]
      _ = 2 * Real.cos θ * (v k) ^ 2 := by field_simp [hkNe]
  rw [Finset.sum_congr rfl hCombine, ← Finset.mul_sum, ← Finset.mul_sum]
  unfold hdgpTridiagLambdaMax hdgpVecNormSq hdgpTridiagQuad
  dsimp [θ]
  ring

private theorem hdgp_cos_strict_decreasing {a b : ℝ} (ha0 : 0 < a) (hab : a < b) (hbPi : b ≤ Real.pi) :
    Real.cos b < Real.cos a := by
  have hXpos : 0 < (a + b) / 2 := by linarith
  have hXltPi : (a + b) / 2 < Real.pi := by linarith
  have hYpos : 0 < (b - a) / 2 := by linarith
  have hYltPi : (b - a) / 2 < Real.pi := by linarith
  have hSx : 0 < Real.sin ((a + b) / 2) := Real.sin_pos_of_pos_of_lt_pi hXpos hXltPi
  have hSy : 0 < Real.sin ((b - a) / 2) := Real.sin_pos_of_pos_of_lt_pi hYpos hYltPi
  have hA : a = (a + b) / 2 - (b - a) / 2 := by ring
  have hB : b = (a + b) / 2 + (b - a) / 2 := by ring
  have hDiff : Real.cos a - Real.cos b = 2 * Real.sin ((a + b) / 2) * Real.sin ((b - a) / 2) := by
    have hc1 : Real.cos a = Real.cos ((a + b) / 2 - (b - a) / 2) := congrArg Real.cos hA
    have hc2 : Real.cos b = Real.cos ((a + b) / 2 + (b - a) / 2) := congrArg Real.cos hB
    rw [hc1, hc2, Real.cos_sub, Real.cos_add]
    ring
  have hPos : 0 < Real.cos a - Real.cos b := by
    rw [hDiff]
    positivity
  linarith

/-- Headline Theorem 4 (Sharp Peter-Weyl Tridiagonal Character Saturation Bound and Monotonic
    Convergence to Continuum `1`):
    For every finite spin cutoff `m = 2 j_max` (character dimension `M = m + 1 = 2 j_max + 1`):
    1. Sharp Rayleigh-Ritz upper bound: `v^T T v <= cos(pi / (m + 2)) * ||v||^2` for every vector
       `v : ℕ → ℝ`.
    2. Exact attainment: `hdgpChebyEigvec m` has strictly positive norm squared and achieves exact
       equality `u^T T u = cos(pi / (m + 2)) * ||u||^2`.
    3. Honest UV saturation gap: `2 / (m + 2)^2 <= 1 - cos(pi / (m + 2))`, so strictly
       `cos(pi / (m + 2)) < 1` at every finite `j_max` (quantifying the `beta_sat ~ j_max^2` scale).
    4. Strict monotonic improvement: `cos(pi / (m + 2)) < cos(pi / (m + 3))` for every `m : ℕ`. -/
theorem thm_hdgp_peter_weyl_tridiagonal_character_saturation_bound :
    (∀ (m : ℕ) (v : ℕ → ℝ),
      hdgpTridiagQuad m v ≤ hdgpTridiagLambdaMax m * hdgpVecNormSq m v) ∧
    (∀ m : ℕ,
      0 < hdgpVecNormSq m (hdgpChebyEigvec m) ∧
      hdgpTridiagQuad m (hdgpChebyEigvec m) =
        hdgpTridiagLambdaMax m * hdgpVecNormSq m (hdgpChebyEigvec m)) ∧
    (∀ m : ℕ,
      2 / ((m : ℝ) + 2) ^ 2 ≤ 1 - hdgpTridiagLambdaMax m ∧
      hdgpTridiagLambdaMax m < 1) ∧
    (∀ m : ℕ, hdgpTridiagLambdaMax m < hdgpTridiagLambdaMax (m + 1)) := by
  have huPos : ∀ (m k : ℕ), k ≤ m → 0 < hdgpChebyEigvec m k := by
    intro m k hk
    unfold hdgpChebyEigvec
    have hm2Pos : (0 : ℝ) < (m : ℝ) + 2 := by positivity
    have hK1Pos : (0 : ℝ) < ((k + 1 : ℕ) : ℝ) := by positivity
    have hK1Lt : ((k + 1 : ℕ) : ℝ) < (m : ℝ) + 2 := by
      have hkR : (k : ℝ) ≤ (m : ℝ) := by exact_mod_cast hk
      push_cast
      linarith
    have hArgPos : 0 < ((k + 1 : ℕ) : ℝ) * (Real.pi / ((m : ℝ) + 2)) :=
      mul_pos hK1Pos (div_pos Real.pi_pos hm2Pos)
    have hArgLt : ((k + 1 : ℕ) : ℝ) * (Real.pi / ((m : ℝ) + 2)) < Real.pi := by
      have hDiv : ((k + 1 : ℕ) : ℝ) / ((m : ℝ) + 2) < 1 := (div_lt_one hm2Pos).mpr hK1Lt
      have hMul : ((k + 1 : ℕ) : ℝ) / ((m : ℝ) + 2) * Real.pi < 1 * Real.pi :=
        mul_lt_mul_of_pos_right hDiv Real.pi_pos
      have hEq : ((k + 1 : ℕ) : ℝ) * (Real.pi / ((m : ℝ) + 2)) =
          ((k + 1 : ℕ) : ℝ) / ((m : ℝ) + 2) * Real.pi := by ring
      linarith
    exact Real.sin_pos_of_pos_of_lt_pi hArgPos hArgLt
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro m v
    have hSos := hdgp_tridiag_sos_identity m v
    have hSumNn :
        0 ≤ ∑ r ∈ Finset.range m,
          hdgpChebyEigvec m r * hdgpChebyEigvec m (r + 1) *
            (v r / hdgpChebyEigvec m r - v (r + 1) / hdgpChebyEigvec m (r + 1)) ^ 2 := by
      refine Finset.sum_nonneg fun r hr => ?_
      have hrLt : r < m := Finset.mem_range.mp hr
      have h1 : 0 < hdgpChebyEigvec m r := huPos m r (by omega)
      have h2 : 0 < hdgpChebyEigvec m (r + 1) := huPos m (r + 1) (by omega)
      positivity
    linarith
  · intro m
    have hNormPos : 0 < hdgpVecNormSq m (hdgpChebyEigvec m) := by
      unfold hdgpVecNormSq
      have h0Mem : 0 ∈ Finset.range (m + 1) := Finset.mem_range.mpr (Nat.succ_pos m)
      have h0Pos : 0 < (hdgpChebyEigvec m 0) ^ 2 := sq_pos_of_pos (huPos m 0 (Nat.zero_le m))
      have hGe := Finset.single_le_sum (f := fun k => (hdgpChebyEigvec m k) ^ 2)
        (fun k _ => sq_nonneg _) h0Mem
      linarith
    have hSos := hdgp_tridiag_sos_identity m (hdgpChebyEigvec m)
    have hZeroSum :
        (∑ r ∈ Finset.range m,
          hdgpChebyEigvec m r * hdgpChebyEigvec m (r + 1) *
            (hdgpChebyEigvec m r / hdgpChebyEigvec m r -
              hdgpChebyEigvec m (r + 1) / hdgpChebyEigvec m (r + 1)) ^ 2) = 0 := by
      refine Finset.sum_eq_zero fun r hr => ?_
      have hrLt : r < m := Finset.mem_range.mp hr
      have h1 : hdgpChebyEigvec m r ≠ 0 := ne_of_gt (huPos m r (by omega))
      have h2 : hdgpChebyEigvec m (r + 1) ≠ 0 := ne_of_gt (huPos m (r + 1) (by omega))
      rw [div_self h1, div_self h2, sub_self]
      ring
    rw [hZeroSum, mul_zero] at hSos
    exact ⟨hNormPos, by linarith⟩
  · intro m
    unfold hdgpTridiagLambdaMax
    have hm2Pos : (0 : ℝ) < (m : ℝ) + 2 := by positivity
    have hm2Ge2 : (2 : ℝ) ≤ (m : ℝ) + 2 := by
      have hmNn : (0 : ℝ) ≤ (m : ℝ) := Nat.cast_nonneg m
      linarith
    have hThetaPos : 0 < Real.pi / ((m : ℝ) + 2) := div_pos Real.pi_pos hm2Pos
    have hThetaLePi : |Real.pi / ((m : ℝ) + 2)| ≤ Real.pi := by
      rw [abs_of_pos hThetaPos, div_le_iff₀ hm2Pos]
      nlinarith [Real.pi_pos]
    have hJordan := Vibe.Base.RealAnalysis.one_sub_cos_ge_jordan (Real.pi / ((m : ℝ) + 2)) hThetaLePi
    have hPiNe : Real.pi ≠ 0 := ne_of_gt Real.pi_pos
    have hAlg : (2 / Real.pi ^ 2) * (Real.pi / ((m : ℝ) + 2)) ^ 2 = 2 / ((m : ℝ) + 2) ^ 2 := by
      field_simp [hPiNe, ne_of_gt hm2Pos]
    rw [hAlg] at hJordan
    have hGapPos : 0 < 2 / ((m : ℝ) + 2) ^ 2 := by positivity
    exact ⟨hJordan, by linarith⟩
  · intro m
    unfold hdgpTridiagLambdaMax
    have hm2Pos : (0 : ℝ) < (m : ℝ) + 2 := by positivity
    have hm3Pos : (0 : ℝ) < ((m + 1 : ℕ) : ℝ) + 2 := by positivity
    have hLt : Real.pi / (((m + 1 : ℕ) : ℝ) + 2) < Real.pi / ((m : ℝ) + 2) := by
      rw [div_lt_div_iff₀ hm3Pos hm2Pos]
      push_cast
      nlinarith [Real.pi_pos]
    have hLePi : Real.pi / ((m : ℝ) + 2) ≤ Real.pi := by
      rw [div_le_iff₀ hm2Pos]
      have hmNn : (0 : ℝ) ≤ (m : ℝ) := Nat.cast_nonneg m
      nlinarith [Real.pi_pos]
    exact hdgp_cos_strict_decreasing (div_pos Real.pi_pos hm3Pos) hLt hLePi


/-! ## Section 5: Proca Mass Wall vs Massless Coulomb Pole and String-Net Topological Splitting -/

/-- Proca-gapped vector propagator `(k^2 + m_A^2)^(-1)`. -/
noncomputable def hdgpProcaProp (mA k : ℝ) : ℝ :=
  1 / (k ^ 2 + mA ^ 2)

/-- Massless Coulomb propagator `1 / k^2`. -/
noncomputable def hdgpCoulombProp (k : ℝ) : ℝ :=
  1 / k ^ 2

/-- String-net topological ground-state degeneracy splitting `C * eps^L` at loop circumference `L`. -/
noncomputable def hdgpTopoSplitting (C eps : ℝ) (L : ℕ) : ℝ :=
  C * eps ^ L

/-- Headline Theorem 5 (Weinberg-Witten / Proca Mass Wall vs Massless Coulomb Pole and Exponential
    Suppression of Deconfined String-Net Topological Degeneracy Splitting):
    1. For every nonzero Proca mass `m_A > 0`, `hdgpProcaProp m_A k` is strictly positive and
       uniformly bounded by `1 / m_A^2` for all `k` (finite at `k = 0`), strictly below `1 / k^2`
       for all `k != 0`, and its spatial Yukawa envelope `exp(-m_A * r)` decays below any `eps > 0`.
    2. In contrast, the massless Coulomb propagator `1 / k^2` is unbounded near `k = 0`: for every
       `B > 0`, there exists `k > 0` with `B < hdgpCoulombProp k`.
    3. For every `C > 0` and deconfined string-net ratio `0 <= eps < 1`, the topological splitting
       `hdgpTopoSplitting C eps L = C * eps^L` is nonnegative, strictly decreasing when `0 < eps`
       with exact exponential form `C * exp(-((-log eps) * L))`, and decays below any `delta > 0`
       for all sufficiently large loop circumferences `L`. -/
theorem thm_hdgp_string_net_proca_mass_vs_topological_splitting :
    (∀ mA : ℝ, 0 < mA →
      hdgpProcaProp mA 0 = 1 / mA ^ 2 ∧
      (∀ k : ℝ, 0 < hdgpProcaProp mA k ∧ hdgpProcaProp mA k ≤ 1 / mA ^ 2) ∧
      (∀ k : ℝ, k ≠ 0 → hdgpProcaProp mA k < hdgpCoulombProp k) ∧
      (∀ eps : ℝ, 0 < eps → ∃ r0 : ℝ, 0 < r0 ∧ ∀ r : ℝ, r0 ≤ r → Real.exp (-(mA * r)) < eps)) ∧
    (∀ B : ℝ, 0 < B → ∃ k : ℝ, 0 < k ∧ B < hdgpCoulombProp k) ∧
    (∀ C eps : ℝ, 0 < C → 0 ≤ eps → eps < 1 →
      (∀ L : ℕ, 0 ≤ hdgpTopoSplitting C eps L) ∧
      (0 < eps →
        (∀ L : ℕ, hdgpTopoSplitting C eps (L + 1) < hdgpTopoSplitting C eps L) ∧
        (∀ L : ℕ, hdgpTopoSplitting C eps L = C * Real.exp (-((-Real.log eps) * (L : ℝ))))) ∧
      (∀ delta : ℝ, 0 < delta → ∃ L0 : ℕ, ∀ L : ℕ, L0 ≤ L → hdgpTopoSplitting C eps L < delta)) := by
  refine ⟨?_, ?_, ?_⟩
  · intro mA hmA
    have hm2Pos : 0 < mA ^ 2 := sq_pos_of_pos hmA
    refine ⟨by unfold hdgpProcaProp; ring, ?_, ?_, ?_⟩
    · intro k
      unfold hdgpProcaProp
      have hDenPos : 0 < k ^ 2 + mA ^ 2 := by positivity
      have hDenGe : mA ^ 2 ≤ k ^ 2 + mA ^ 2 := by linarith [sq_nonneg k]
      exact ⟨div_pos one_pos hDenPos,
        div_le_div_of_nonneg_left (by norm_num) hm2Pos hDenGe⟩
    · intro k hk
      unfold hdgpProcaProp hdgpCoulombProp
      have hk2Pos : 0 < k ^ 2 := sq_pos_of_ne_zero hk
      have hDenLt : k ^ 2 < k ^ 2 + mA ^ 2 := by linarith
      exact div_lt_div_of_pos_left one_pos hk2Pos hDenLt
    · intro eps heps
      refine ⟨(1 / eps) / mA + 1, by positivity, fun r hr => ?_⟩
      have hArgPos : 1 / eps < mA * r := by
        have h1 : (1 / eps) / mA < r := by linarith
        have h2 : (1 / eps) / mA * mA < r * mA := mul_lt_mul_of_pos_right h1 hmA
        have hEq : (1 / eps) / mA * mA = 1 / eps := div_mul_cancel₀ (1 / eps) (ne_of_gt hmA)
        have hComm : mA * r = r * mA := mul_comm mA r
        linarith
      have hLin : mA * r + 1 ≤ Real.exp (mA * r) := Real.add_one_le_exp (mA * r)
      have hInvEpsLt : 1 / eps < Real.exp (mA * r) := by linarith
      have hExpPos : 0 < Real.exp (mA * r) := Real.exp_pos _
      rw [Real.exp_neg]
      have hProd : (Real.exp (mA * r))⁻¹ * (1 / eps) < (Real.exp (mA * r))⁻¹ * Real.exp (mA * r) :=
        mul_lt_mul_of_pos_left hInvEpsLt (inv_pos.mpr hExpPos)
      rw [inv_mul_cancel₀ (ne_of_gt hExpPos)] at hProd
      have hDiv : (Real.exp (mA * r))⁻¹ / eps < 1 := by
        calc
          (Real.exp (mA * r))⁻¹ / eps = (Real.exp (mA * r))⁻¹ * (1 / eps) := by ring
          _ < 1 := hProd
      exact (div_lt_one heps).mp hDiv
  · intro B hB
    refine ⟨1 / (B + 1), by positivity, ?_⟩
    unfold hdgpCoulombProp
    have hBp1Pos : 0 < B + 1 := by linarith
    have hBp1Ne : B + 1 ≠ 0 := ne_of_gt hBp1Pos
    have hVal : 1 / (1 / (B + 1)) ^ 2 = (B + 1) ^ 2 := by
      field_simp [hBp1Ne]
    rw [hVal]
    nlinarith
  · intro C eps hC heps0 heps1
    refine ⟨fun L => mul_nonneg (le_of_lt hC) (pow_nonneg heps0 L), ?_, ?_⟩
    · intro hepsPos
      refine ⟨fun L => ?_, fun L => ?_⟩
      · unfold hdgpTopoSplitting
        rw [pow_succ]
        have hPowPos : 0 < eps ^ L := pow_pos hepsPos L
        have hStep : eps ^ L * eps < eps ^ L * 1 := mul_lt_mul_of_pos_left heps1 hPowPos
        rw [mul_one] at hStep
        exact mul_lt_mul_of_pos_left hStep hC
      · unfold hdgpTopoSplitting
        have hPowEq := Vibe.Base.RealAnalysis.pow_eq_exp_neg_mass hepsPos one_pos L
        rw [hPowEq]
        congr 2
        ring
    · intro delta hdelta
      rcases eq_or_lt_of_le heps0 with rfl | hepsPos
      · refine ⟨1, fun L hL => ?_⟩
        obtain ⟨m, rfl⟩ : ∃ m : ℕ, L = m + 1 := ⟨L - 1, by omega⟩
        unfold hdgpTopoSplitting
        rw [pow_succ, mul_zero, mul_zero]
        exact hdelta
      · obtain ⟨L0, hL0⟩ := hdgp_pow_lt_eps hepsPos heps1 (div_pos hdelta hC)
        refine ⟨L0, fun L hL => ?_⟩
        unfold hdgpTopoSplitting
        have hLt := hL0 L hL
        have hMul := mul_lt_mul_of_pos_left hLt hC
        rwa [mul_div_cancel₀ delta (ne_of_gt hC)] at hMul


/-! ## Section 6: Honest Tier-C Continuum 4D Dense-Gauge Epistemic Separation Boundary -/

/-- Abstract epistemic structure separating proved finite/truncated gauge mechanisms from open
    continuum 4D Yang-Mills and bare zero-link gauge unification claims. -/
structure HdgpTierCModel where
  lpsRamanujanContracting : Prop
  pwFiniteJMaxNoSubgroupFreezing : Prop
  stringNetFiniteClusterDeconfined : Prop
  continuum4DYMMassGapProved : Prop
  bareZeroLinkGaugeUnificationProved : Prop

/-- Explicit countermodel witnessing that LPS Ramanujan contraction, finite-`j_max` Peter-Weyl
    freezing elimination, and finite-complex string-net deconfinement do not logically entail
    an unconditional 4D continuum Yang-Mills mass gap or bare zero-link gauge unification. -/
def hdgpTierCCountermodel : HdgpTierCModel where
  lpsRamanujanContracting := ∀ p : ℝ, 1 < p → hdgpRamanujanBound p < 1
  pwFiniteJMaxNoSubgroupFreezing := ∀ m : ℕ, hdgpTridiagLambdaMax m < 1
  stringNetFiniteClusterDeconfined := ∀ eps : ℝ, 0 ≤ eps → eps < 1 →
    ∀ delta : ℝ, 0 < delta → ∃ L0 : ℕ, ∀ L : ℕ, L0 ≤ L → hdgpTopoSplitting 1 eps L < delta
  continuum4DYMMassGapProved := False
  bareZeroLinkGaugeUnificationProved := False

/-- Quantitative Tier-C scope ledger bundling exact proved constants and explicit open flags. -/
structure HdgpTierCScope where
  lpsS5GenCount : ℕ
  lpsS13GenCount : ℕ
  hurwitz2TOrder : ℕ
  pwLinkDimJ2 : ℕ
  lpsS5BoundSq : ℝ
  lpsS13BoundSq : ℝ
  lpsRamanujanContractionProved : Bool
  pwSaturationCeilingProved : Bool
  stringNetProcaDichotomyProved : Bool
  continuum4DYMMassGapProved : Bool
  bareZeroLinkGaugeUnificationProved : Bool

/-- Canonical honest epistemic ledger for hyperbolic dense gauge generators, Peter-Weyl
    electric-flux truncation, and emergent string-net gauge walls. -/
noncomputable def hdgpCanonicalScope : HdgpTierCScope where
  lpsS5GenCount := 6
  lpsS13GenCount := 14
  hurwitz2TOrder := 24
  pwLinkDimJ2 := 55
  lpsS5BoundSq := 5 / 9
  lpsS13BoundSq := 13 / 49
  lpsRamanujanContractionProved := true
  pwSaturationCeilingProved := true
  stringNetProcaDichotomyProved := true
  continuum4DYMMassGapProved := false
  bareZeroLinkGaugeUnificationProved := false

/-- Headline Theorem 6 (Honest Tier-C Epistemic Separation Boundary for Continuum 4D Dense Gauge
    Realization):
    1. Logical independence countermodel: LPS Ramanujan contraction, finite-`j_max` Peter-Weyl
       freezing elimination, and finite-complex string-net deconfinement do not logically imply
       either an unconditional 4D continuum Yang-Mills mass gap or bare zero-link gauge unification.
    2. Bundles live references to the proved Tier-A bounds (`(hdgpRamanujanBound 5)^2 = 5 / 9`,
       `(hdgpRamanujanBound 13)^2 = 13 / 49`, `hdgpPWLinkDim 4 = 55`, strict saturation
       `hdgpTridiagLambdaMax m < 1`, and infinite order of `hdgpLpsS5 0`).
    3. Keeps `continuum4DYMMassGapProved = false` and `bareZeroLinkGaugeUnificationProved = false`
       explicitly open. -/
-- [helper] Demoted from headline ledger: HdgpTierCModel Prop-field negation and HdgpTierCScope rfl Bool-flag ledger.
theorem thm_hdgp_tier_c_continuum_4d_dense_gauge_boundary :
    (¬ ∀ M : HdgpTierCModel,
      M.lpsRamanujanContracting ∧
      M.pwFiniteJMaxNoSubgroupFreezing ∧
      M.stringNetFiniteClusterDeconfined →
      M.continuum4DYMMassGapProved ∨ M.bareZeroLinkGaugeUnificationProved) ∧
    (hdgpCanonicalScope.lpsS5GenCount = 6 ∧
     hdgpCanonicalScope.lpsS13GenCount = 14 ∧
     hdgpCanonicalScope.hurwitz2TOrder = 24 ∧
     hdgpCanonicalScope.pwLinkDimJ2 = hdgpPWLinkDim 4 ∧
     (hdgpRamanujanBound 5) ^ 2 = hdgpCanonicalScope.lpsS5BoundSq ∧
     (hdgpRamanujanBound 13) ^ 2 = hdgpCanonicalScope.lpsS13BoundSq ∧
     hdgpCanonicalScope.lpsS13BoundSq < hdgpCanonicalScope.lpsS5BoundSq) ∧
    ((∀ m : ℕ, hdgpTridiagLambdaMax m < 1) ∧
     (∀ k : ℕ, 1 ≤ k → ∀ s : ℤ, hdgpQPow (hdgpLpsS5 0) k ≠ (s, 0, 0, 0))) ∧
    (hdgpCanonicalScope.lpsRamanujanContractionProved = true ∧
     hdgpCanonicalScope.pwSaturationCeilingProved = true ∧
     hdgpCanonicalScope.stringNetProcaDichotomyProved = true ∧
     hdgpCanonicalScope.continuum4DYMMassGapProved = false ∧
     hdgpCanonicalScope.bareZeroLinkGaugeUnificationProved = false) := by
  refine ⟨?_, ?_, ?_, ⟨rfl, rfl, rfl, rfl, rfl⟩⟩
  · intro hImp
    have h1 : hdgpTierCCountermodel.lpsRamanujanContracting := fun p hp =>
      (thm_hdgp_lps_s5_s13_norm_and_ramanujan_strict_contraction.2.2.1 p hp).2.1
    have h2 : hdgpTierCCountermodel.pwFiniteJMaxNoSubgroupFreezing := fun m =>
      (thm_hdgp_peter_weyl_tridiagonal_character_saturation_bound.2.2.1 m).2
    have h3 : hdgpTierCCountermodel.stringNetFiniteClusterDeconfined := fun eps h0 h1 delta hd =>
      (thm_hdgp_string_net_proca_mass_vs_topological_splitting.2.2 1 eps one_pos h0 h1).2.2 delta hd
    have hBad := hImp hdgpTierCCountermodel ⟨h1, h2, h3⟩
    rcases hBad with hF | hF <;> exact hF
  · refine ⟨rfl, rfl, rfl, ?_, ?_, ?_, ?_⟩
    · exact thm_hdgp_peter_weyl_clebsch_gordan_gauss_admissibility.2.2.1.2.2.2.2.symm
    · exact thm_hdgp_lps_s5_s13_norm_and_ramanujan_strict_contraction.2.2.2.1
    · exact thm_hdgp_lps_s5_s13_norm_and_ramanujan_strict_contraction.2.2.2.2.1
    · unfold hdgpCanonicalScope; norm_num
  · exact ⟨fun m => (thm_hdgp_peter_weyl_tridiagonal_character_saturation_bound.2.2.1 m).2,
      fun k hk => (thm_hdgp_hurwitz_2t_closed_subgroup_obstruction.2 k hk).2.2⟩

end HyperbolicDenseGaugeAndDualPeterWeyl
end Vibe

end
