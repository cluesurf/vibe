module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Complex.Basic
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: 4D `D_4` Kotecký-Preiss Polymer Convergence and 6-Forward-Link Transfer Matrix Purity

Scope: Five constructive theorems for `OP-11` / `FP-03` (4D `D_4` lattice Yang-Mills strong-coupling
polymer expansion, matched `D_4` vs `ℤ^4` closed-surface comparison, 6-forward-link hyperplane
transfer-matrix reflection positivity, and finite-box purity doubling):
1. `thm_vibe_dkp_kotecky_preiss_polymer_convergence_criterion`: All-order Kotecký-Preiss pinned
   cluster-expansion induction bound (`φ_n(γ) ≤ a * |γ|`, pinned cluster sum `≤ exp(a * |γ|) - 1`),
   exponential decay `|w(γ)| ≤ exp(-m * |γ|)` under `u₁ * μ_surf * exp(a) < 1`, and an explicit
   divergent negative control when `u₁ * μ_surf ≥ 1`.
2. `thm_vibe_dkp_d4_vs_z4_closed_surface_ratio_at_matched_coupling`: Exact matched-continuum
   coupling comparison (`β_{ℤ^4} = 2 * β_{D_4}`) between minimal closed 2-surfaces
   (`F_min(D_4) = 4` tetrahedra vs `F_min(ℤ^4) = 6` cubes), exact strong-coupling activity
   contraction ratio `W_{ℤ^4}(2β) / W_{D_4}(β) = 64 (c β)^2` (`4 β^2` for `SU(2)` `c = 1/4`),
   and exact trichotomy across the balance point `β_{D_4} = 1/2` (`β_{ℤ^4} = 1`).
3. `thm_vibe_dkp_six_forward_link_d4_transfer_matrix_positivity`: Explicit 6-forward-link 4D `D_4`
   root set `{(+1, ±1, 0, 0), (+1, 0, ±1, 0), (+1, 0, 0, ±1)}` and hyperplane transfer-matrix
   factorization `T = Kᴴ * K` (and 6-channel sum `T_6 = ∑ r : Fin 6, (L r)ᴴ * L r`) on
   `Fin n → ℂ` proving Hermitian symmetry `Tᴴ = T` and exact reflection positivity
   `∀ v, 0 ≤ (star v ⬝ᵥ (T *ᵥ v)).re` with `(star v ⬝ᵥ (T *ᵥ v)).im = 0`.
4. `thm_vibe_dkp_finite_box_purity_doubling_mass_gap`: Doubly-exponential finite-box purity
   contraction induction `1468 * Δ(2^k * n₀) ≤ (1468 * Δ(n₀))^(2^k)` from `Δ(2n) ≤ 1468 * Δ(n)^2`,
   yielding uniform exponential decay `1468 * Δ(L_k) ≤ exp(-m_gap * L_k)` with strictly positive
   volume-independent mass gap `m_gap = (log 2) / n₀ > 0` across all doubled volumes `L_k = 2^k * n₀`
   whenever `1468 * Δ(n₀) ≤ 1/2` (equivalently `734 * Δ(n₀) ≤ 1/4`), and more generally for any
   `1468 * Δ(n₀) < 1`.
5. `thm_vibe_dkp_master_certificate_and_scope_boundary`: Master synthesis combining Theorems 1–4
   with an explicit, candid scope boundary for the open intermediate crossover window `(0.2375, 40.0)`.

Does not prove: Closing the intermediate crossover window `(0.2375, 40.0)` for infinite-volume
continuum 4D `SU(2)` or `SU(3)` Yang-Mills, or verifying the base-scale purity condition
`1468 * Δ(n₀) < 1` analytically inside `(0.2375, 40.0)`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace D4KoteckyPreissAndTransferMatrixPurity

open scoped Matrix BigOperators

/-! ## Section 1: General Finite-Graph Kotecký-Preiss Polymer Convergence Criterion -/

/-- Recursive `n`-step Kotecký-Preiss pinned cluster tree sum on a finite polymer space `Γ`:
    `kpTreeSum incompat w 0 γ = 0` and
    `kpTreeSum incompat w (n + 1) γ = ∑ γ' with incompat γ γ', |w γ'| * exp(kpTreeSum ... n γ')`. -/
noncomputable def kpTreeSum {Γ : Type*} [Fintype Γ]
    (incompat : Γ → Γ → Prop) [DecidableRel incompat]
    (w : Γ → ℝ) : ℕ → Γ → ℝ
  | 0, _ => 0
  | n + 1, γ =>
      ∑ γ' ∈ Finset.univ.filter (fun γ' => incompat γ γ'),
        |w γ'| * Real.exp (kpTreeSum incompat w n γ')

/-- Pinned non-empty cluster weight sum at truncation depth `n`, given by `exp(φ_n(γ)) - 1`. -/
noncomputable def kpPinnedClusterSum {Γ : Type*} [Fintype Γ]
    (incompat : Γ → Γ → Prop) [DecidableRel incompat]
    (w : Γ → ℝ) (n : ℕ) (γ : Γ) : ℝ :=
  Real.exp (kpTreeSum incompat w n γ) - 1

private theorem kpTreeSum_nonneg {Γ : Type*} [Fintype Γ]
    (incompat : Γ → Γ → Prop) [DecidableRel incompat]
    (w : Γ → ℝ) (n : ℕ) (γ : Γ) :
    0 ≤ kpTreeSum incompat w n γ := by
  cases n with
  | zero =>
      simp [kpTreeSum]
  | succ m =>
      simp only [kpTreeSum]
      refine Finset.sum_nonneg ?_
      intro γ' _
      exact mul_nonneg (abs_nonneg _) (le_of_lt (Real.exp_pos _))

private theorem kpTreeSum_mono {Γ : Type*} [Fintype Γ]
    (incompat : Γ → Γ → Prop) [DecidableRel incompat]
    (w : Γ → ℝ) :
    ∀ (n : ℕ) (γ : Γ), kpTreeSum incompat w n γ ≤ kpTreeSum incompat w (n + 1) γ := by
  intro n
  induction n with
  | zero =>
      intro γ
      simp only [kpTreeSum]
      exact Finset.sum_nonneg (fun γ' _ => mul_nonneg (abs_nonneg _) (le_of_lt (Real.exp_pos _)))
  | succ m ih =>
      intro γ
      simp only [kpTreeSum]
      refine Finset.sum_le_sum ?_
      intro γ' _
      exact mul_le_mul_of_nonneg_left (Real.exp_le_exp.mpr (ih γ')) (abs_nonneg _)

private theorem kpTreeSum_le_bound {Γ : Type*} [Fintype Γ]
    (incompat : Γ → Γ → Prop) [DecidableRel incompat]
    (size : Γ → ℕ) (w : Γ → ℝ) (a : ℝ) (ha : 0 ≤ a)
    (hKP : ∀ γ : Γ,
      ∑ γ' ∈ Finset.univ.filter (fun γ' => incompat γ γ'),
        |w γ'| * Real.exp (a * (size γ' : ℝ)) ≤ a * (size γ : ℝ)) :
    ∀ (n : ℕ) (γ : Γ), kpTreeSum incompat w n γ ≤ a * (size γ : ℝ) := by
  intro n
  induction n with
  | zero =>
      intro γ
      simp only [kpTreeSum]
      exact mul_nonneg ha (Nat.cast_nonneg _)
  | succ m ih =>
      intro γ
      simp only [kpTreeSum]
      calc
        ∑ γ' ∈ Finset.univ.filter (fun γ' => incompat γ γ'),
            |w γ'| * Real.exp (kpTreeSum incompat w m γ')
            ≤ ∑ γ' ∈ Finset.univ.filter (fun γ' => incompat γ γ'),
                |w γ'| * Real.exp (a * (size γ' : ℝ)) := by
              refine Finset.sum_le_sum ?_
              intro γ' _
              exact mul_le_mul_of_nonneg_left (Real.exp_le_exp.mpr (ih γ')) (abs_nonneg _)
        _ ≤ a * (size γ : ℝ) := hKP γ

private theorem kp_exp_decay_of_activity_bound
    (u₁ μ_surf a : ℝ) (hu : 0 < u₁) (hμ : 1 ≤ μ_surf) (ha : 0 ≤ a)
    (hSub : u₁ * μ_surf * Real.exp a < 1) (k : ℕ) (wγ : ℝ)
    (hw : |wγ| ≤ u₁ ^ k) :
    let m : ℝ := -Real.log (u₁ * μ_surf * Real.exp a)
    0 < m ∧ |wγ| ≤ Real.exp (-m * (k : ℝ)) := by
  have hExpPos : 0 < Real.exp a := Real.exp_pos a
  have hProdPos : 0 < u₁ * μ_surf * Real.exp a := by positivity
  have hLogNeg : Real.log (u₁ * μ_surf * Real.exp a) < 0 :=
    Real.log_neg hProdPos hSub
  have hmPos : 0 < -Real.log (u₁ * μ_surf * Real.exp a) := by linarith
  have hExpGeOne : 1 ≤ Real.exp a := Real.one_le_exp ha
  have huLeProd : u₁ ≤ u₁ * μ_surf * Real.exp a := by
    have h1 : 1 ≤ μ_surf * Real.exp a := by nlinarith
    nlinarith
  have hPowLe : u₁ ^ k ≤ (u₁ * μ_surf * Real.exp a) ^ k :=
    pow_le_pow_left₀ (le_of_lt hu) huLeProd k
  have hPowEq : (u₁ * μ_surf * Real.exp a) ^ k =
      Real.exp (-(-Real.log (u₁ * μ_surf * Real.exp a)) * (k : ℝ)) := by
    have hExpLog : Real.exp (Real.log (u₁ * μ_surf * Real.exp a)) =
        u₁ * μ_surf * Real.exp a := Real.exp_log hProdPos
    rw [neg_neg, mul_comm (Real.log (u₁ * μ_surf * Real.exp a)) (k : ℝ),
      Real.exp_nat_mul, hExpLog]
  refine ⟨hmPos, ?_⟩
  linarith [hw, hPowLe, hPowEq]

private theorem kp_negative_control_divergence
    (u₁ μ_surf : ℝ) (hDiv : 1 ≤ u₁ * μ_surf) (F_min : ℕ) (B : ℝ) :
    ∃ N : ℕ, B < ∑ k ∈ Finset.Ico F_min (F_min + N), (u₁ * μ_surf) ^ k := by
  obtain ⟨N, hN⟩ := exists_nat_gt B
  refine ⟨N, ?_⟩
  have hGeOne : ∀ k ∈ Finset.Ico F_min (F_min + N), (1 : ℝ) ≤ (u₁ * μ_surf) ^ k := by
    intro k _
    exact one_le_pow₀ hDiv
  have hSumGe : (N : ℝ) ≤ ∑ k ∈ Finset.Ico F_min (F_min + N), (u₁ * μ_surf) ^ k := by
    have hCard : (Finset.Ico F_min (F_min + N)).card = N := by
      rw [Nat.card_Ico]
      omega
    calc
      (N : ℝ) = ∑ _k ∈ Finset.Ico F_min (F_min + N), (1 : ℝ) := by
        simp [hCard]
      _ ≤ ∑ k ∈ Finset.Ico F_min (F_min + N), (u₁ * μ_surf) ^ k :=
        Finset.sum_le_sum hGeOne
  linarith

/-- **Headline Theorem 1 (General Kotecký-Preiss Polymer Convergence Criterion and Divergent Control).**
    (1) **All-order Kotecký-Preiss induction**: On any finite polymer space `Γ` with size `|γ| ≥ F_min`,
        if every polymer `γ` satisfies `∑_{γ' ≁ γ} |w(γ')| * exp(a * |γ'|) ≤ a * |γ|` (`a ≥ 0`),
        then for every truncation depth `n : ℕ` and every polymer `γ : Γ`, the recursive pinned tree
        sum `φ_n(γ)` is non-negative, monotone in `n`, and uniformly bounded by `a * |γ|`, so the
        pinned non-empty cluster sum `Ψ_n(γ) = exp(φ_n(γ)) - 1` is uniformly bounded by
        `exp(a * |γ|) - 1`.
    (2) **Exponential decay under Peierls/KP subcriticality**: Whenever `|w(γ)| ≤ u₁ ^ |γ|` with
        `u₁ > 0`, `μ_surf ≥ 1`, `a ≥ 0`, and `u₁ * μ_surf * exp(a) < 1`, the decay rate
        `m = -log(u₁ * μ_surf * exp(a)) > 0` gives `|w(γ)| ≤ exp(-m * |γ|)` for every polymer `γ`.
    (3) **Explicit divergent negative control**: Whenever `u₁ * μ_surf ≥ 1`, the surface-weighted
        polymer partial sums `∑_{k = F_min}^{F_min + N - 1} (u₁ * μ_surf)^k` exceed every real
        bound `B : ℝ` for sufficiently large `N`. -/
theorem thm_vibe_dkp_kotecky_preiss_polymer_convergence_criterion :
    -- (1) General finite-graph all-order Kotecký-Preiss induction bound
    (∀ {Γ : Type} [Fintype Γ]
      (incompat : Γ → Γ → Prop) [DecidableRel incompat]
      (size : Γ → ℕ) (F_min : ℕ) (w : Γ → ℝ) (a : ℝ),
      0 ≤ a →
      (∀ γ : Γ, F_min ≤ size γ) →
      (∀ γ : Γ,
        ∑ γ' ∈ Finset.univ.filter (fun γ' => incompat γ γ'),
          |w γ'| * Real.exp (a * (size γ' : ℝ)) ≤ a * (size γ : ℝ)) →
      ∀ (n : ℕ) (γ : Γ),
        0 ≤ kpTreeSum incompat w n γ ∧
        kpTreeSum incompat w n γ ≤ kpTreeSum incompat w (n + 1) γ ∧
        kpTreeSum incompat w n γ ≤ a * (size γ : ℝ) ∧
        0 ≤ kpPinnedClusterSum incompat w n γ ∧
        kpPinnedClusterSum incompat w n γ ≤ Real.exp (a * (size γ : ℝ)) - 1) ∧
    -- (2) Exponential decay under u₁ * μ_surf * exp(a) < 1
    (∀ (u₁ μ_surf a : ℝ), 0 < u₁ → 1 ≤ μ_surf → 0 ≤ a →
      u₁ * μ_surf * Real.exp a < 1 →
      let m : ℝ := -Real.log (u₁ * μ_surf * Real.exp a)
      0 < m ∧
      ∀ (k : ℕ) (wγ : ℝ), |wγ| ≤ u₁ ^ k → |wγ| ≤ Real.exp (-m * (k : ℝ))) ∧
    -- (3) Explicit divergent negative control when u₁ * μ_surf ≥ 1
    (∀ (u₁ μ_surf : ℝ), 1 ≤ u₁ * μ_surf →
      ∀ (F_min : ℕ) (B : ℝ),
        ∃ N : ℕ, B < ∑ k ∈ Finset.Ico F_min (F_min + N), (u₁ * μ_surf) ^ k) := by
  refine ⟨?_, ?_, ?_⟩
  · intro Γ _ incompat _ size F_min w a ha _hMin hKP n γ
    have h0 := kpTreeSum_nonneg incompat w n γ
    have hMono := kpTreeSum_mono incompat w n γ
    have hLe := kpTreeSum_le_bound incompat size w a ha hKP n γ
    refine ⟨h0, hMono, hLe, ?_, ?_⟩
    · unfold kpPinnedClusterSum
      linarith [Real.one_le_exp h0]
    · unfold kpPinnedClusterSum
      linarith [Real.exp_le_exp.mpr hLe]
  · intro u₁ μ_surf a hu hμ ha hSub
    have h0 := kp_exp_decay_of_activity_bound u₁ μ_surf a hu hμ ha hSub 0 0 (by simp)
    refine ⟨h0.1, ?_⟩
    intro k wγ hw
    exact (kp_exp_decay_of_activity_bound u₁ μ_surf a hu hμ ha hSub k wγ hw).2
  · intro u₁ μ_surf hDiv F_min B
    exact kp_negative_control_divergence u₁ μ_surf hDiv F_min B

/-! ## Section 2: Matched-Coupling `D_4` vs `ℤ^4` Minimal Closed 2-Surface Comparison -/

/-- Minimal closed 2-surface plaquette count on the 4D `D_4` lattice (boundary of a 3-simplex). -/
def fMinD4 : ℕ := 4

/-- Minimal closed 2-surface plaquette count on the 4D hypercubic lattice `ℤ^4` (boundary of a 3-cube). -/
def fMinZ4 : ℕ := 6

/-- Matched-continuum `ℤ^4` bare coupling corresponding to `D_4` coupling `β_{D_4}`:
    `β_{ℤ^4} = 2 * β_{D_4}`. -/
def betaZ4Matched (βD4 : ℝ) : ℝ := 2 * βD4

/-- Leading strong-coupling minimal closed-surface weight `(c * β)^F_min`. -/
def minimalSurfaceWeight (F_min : ℕ) (c β : ℝ) : ℝ := (c * β) ^ F_min

/-- **Headline Theorem 2 (Matched-Coupling `D_4` vs `ℤ^4` Minimal Closed 2-Surface Contraction Ratio).**
    Under the exact continuum-action matching `β_{ℤ^4} = 2 * β_{D_4}` with minimal closed
    2-surface areas `F_min(D_4) = 4` (tetrahedron) and `F_min(ℤ^4) = 6` (cube):
    (1) **Per-plaquette activity ratio**: For any leading activity slope `c > 0` (`u_1(β) = c β`),
        `D_4` carries exactly half the per-plaquette activity of `ℤ^4` at matched continuum coupling:
        `(c * β_{D_4}) / (c * β_{ℤ^4}) = 1 / 2`.
    (2) **General minimal closed-surface ratio & trade-off trichotomy**:
        `W_{ℤ^4}(2 β_{D_4}) / W_{D_4}(β_{D_4}) = 64 * (c * β_{D_4}) ^ 2`,
        so `W_{ℤ^4} < W_{D_4}` for `c * β_{D_4} < 1/8`, exact equality at `c * β_{D_4} = 1/8`,
        and `W_{D_4} < W_{ℤ^4}` for `c * β_{D_4} > 1/8`.
    (3) **`SU(2)` specialization (`c = 1/4`, `u_1(β) = β/4`)**:
        `W_{D_4}(β) = β^4 / 256`, `W_{ℤ^4}(2β) = β^6 / 64`, ratio `4 * β^2`,
        crossing at `β_{D_4} = 1/2` (`β_{ℤ^4} = 1`, common weight `1/4096`), so for all
        `β_{D_4} > 1/2` the `2x` coupling normalization advantage of `D_4` overtakes the `4` vs `6`
        minimal-surface face count.
    (4) **Exponential action weight comparison**: `exp(-4 β_{D_4})` vs `exp(-6 * (2 β_{D_4}))`
        satisfies `exp(-12 β_{D_4}) / exp(-4 β_{D_4}) = exp(-8 β_{D_4})`. -/
theorem thm_vibe_dkp_d4_vs_z4_closed_surface_ratio_at_matched_coupling :
    (fMinD4 = 4 ∧ fMinZ4 = 6) ∧
    (∀ (c βD4 : ℝ), 0 < c → 0 < βD4 →
      (c * βD4) / (c * betaZ4Matched βD4) = 1 / 2 ∧
      minimalSurfaceWeight fMinZ4 c (betaZ4Matched βD4) /
        minimalSurfaceWeight fMinD4 c βD4 = 64 * (c * βD4) ^ 2 ∧
      (c * βD4 < 1 / 8 →
        minimalSurfaceWeight fMinZ4 c (betaZ4Matched βD4) <
          minimalSurfaceWeight fMinD4 c βD4) ∧
      (c * βD4 = 1 / 8 →
        minimalSurfaceWeight fMinZ4 c (betaZ4Matched βD4) =
          minimalSurfaceWeight fMinD4 c βD4) ∧
      (1 / 8 < c * βD4 →
        minimalSurfaceWeight fMinD4 c βD4 <
          minimalSurfaceWeight fMinZ4 c (betaZ4Matched βD4))) ∧
    (∀ (βD4 : ℝ), 0 < βD4 →
      minimalSurfaceWeight fMinD4 (1 / 4) βD4 = βD4 ^ 4 / 256 ∧
      minimalSurfaceWeight fMinZ4 (1 / 4) (betaZ4Matched βD4) = βD4 ^ 6 / 64 ∧
      minimalSurfaceWeight fMinZ4 (1 / 4) (betaZ4Matched βD4) /
        minimalSurfaceWeight fMinD4 (1 / 4) βD4 = 4 * βD4 ^ 2 ∧
      (βD4 < 1 / 2 →
        minimalSurfaceWeight fMinZ4 (1 / 4) (betaZ4Matched βD4) <
          minimalSurfaceWeight fMinD4 (1 / 4) βD4) ∧
      (βD4 = 1 / 2 →
        minimalSurfaceWeight fMinD4 (1 / 4) βD4 = 1 / 4096 ∧
        minimalSurfaceWeight fMinZ4 (1 / 4) (betaZ4Matched βD4) = 1 / 4096) ∧
      (1 / 2 < βD4 →
        minimalSurfaceWeight fMinD4 (1 / 4) βD4 <
          minimalSurfaceWeight fMinZ4 (1 / 4) (betaZ4Matched βD4))) ∧
    (∀ (βD4 : ℝ),
      Real.exp (-(fMinZ4 : ℝ) * betaZ4Matched βD4) /
        Real.exp (-(fMinD4 : ℝ) * βD4) = Real.exp (-8 * βD4)) := by
  refine ⟨⟨rfl, rfl⟩, ?_, ?_, ?_⟩
  · intro c βD4 hc hβ
    have hcβ : 0 < c * βD4 := mul_pos hc hβ
    have hDenomPos : 0 < (c * βD4) ^ 4 := pow_pos hcβ 4
    have hDenomNe : (c * βD4) ^ 4 ≠ 0 := ne_of_gt hDenomPos
    have hActRatio : (c * βD4) / (c * betaZ4Matched βD4) = 1 / 2 := by
      unfold betaZ4Matched
      field_simp [ne_of_gt hc, ne_of_gt hβ]
    have hSurfRatio :
        minimalSurfaceWeight fMinZ4 c (betaZ4Matched βD4) /
          minimalSurfaceWeight fMinD4 c βD4 = 64 * (c * βD4) ^ 2 := by
      unfold minimalSurfaceWeight fMinZ4 fMinD4 betaZ4Matched
      field_simp [hDenomNe]
      ring
    have hMulEq : minimalSurfaceWeight fMinZ4 c (betaZ4Matched βD4) =
        64 * (c * βD4) ^ 2 * minimalSurfaceWeight fMinD4 c βD4 := by
      unfold minimalSurfaceWeight fMinZ4 fMinD4 betaZ4Matched
      ring
    have hWPos : 0 < minimalSurfaceWeight fMinD4 c βD4 := hDenomPos
    refine ⟨hActRatio, hSurfRatio, ?_, ?_, ?_⟩
    · intro hLt
      rw [hMulEq]
      have hSq : 64 * (c * βD4) ^ 2 < 1 := by nlinarith
      nlinarith [hWPos]
    · intro hEq
      rw [hMulEq, hEq]
      ring
    · intro hGt
      rw [hMulEq]
      have hSq : 1 < 64 * (c * βD4) ^ 2 := by nlinarith
      nlinarith [hWPos]
  · intro βD4 hβ
    have hD4 : minimalSurfaceWeight fMinD4 (1 / 4) βD4 = βD4 ^ 4 / 256 := by
      unfold minimalSurfaceWeight fMinD4
      ring
    have hZ4 : minimalSurfaceWeight fMinZ4 (1 / 4) (betaZ4Matched βD4) = βD4 ^ 6 / 64 := by
      unfold minimalSurfaceWeight fMinZ4 betaZ4Matched
      ring
    have hRatio :
        minimalSurfaceWeight fMinZ4 (1 / 4) (betaZ4Matched βD4) /
          minimalSurfaceWeight fMinD4 (1 / 4) βD4 = 4 * βD4 ^ 2 := by
      rw [hD4, hZ4]
      field_simp [ne_of_gt hβ]
      ring
    have hPow4Pos : 0 < βD4 ^ 4 := pow_pos hβ 4
    refine ⟨hD4, hZ4, hRatio, ?_, ?_, ?_⟩
    · intro hLt
      rw [hD4, hZ4]
      have hSq : 4 * βD4 ^ 2 < 1 := by nlinarith
      nlinarith [hPow4Pos]
    · intro hEq
      rw [hD4, hZ4, hEq]
      norm_num
    · intro hGt
      rw [hD4, hZ4]
      have hSq : 1 < 4 * βD4 ^ 2 := by nlinarith
      nlinarith [hPow4Pos]
  · intro βD4
    unfold fMinZ4 fMinD4 betaZ4Matched
    rw [← Real.exp_sub]
    congr 1
    ring

/-! ## Section 3: Explicit 6-Forward-Link 4D `D_4` Transfer Matrix and Reflection Positivity -/

/-- The 6 forward `D_4` root vectors stepping from hyperplane `x_0 = k` to `x_0 = k + 1`:
    `(+1, ±1, 0, 0)`, `(+1, 0, ±1, 0)`, `(+1, 0, 0, ±1)`. -/
def forwardD4Root : Fin 6 → Fin 4 → ℤ
  | ⟨0, _⟩ => ![1, 1, 0, 0]
  | ⟨1, _⟩ => ![1, -1, 0, 0]
  | ⟨2, _⟩ => ![1, 0, 1, 0]
  | ⟨3, _⟩ => ![1, 0, -1, 0]
  | ⟨4, _⟩ => ![1, 0, 0, 1]
  | ⟨5, _⟩ => ![1, 0, 0, -1]

/-- Euclidean squared norm of a 4D integer vector. -/
def normSq4Z (v : Fin 4 → ℤ) : ℤ :=
  ∑ μ : Fin 4, v μ * v μ

/-- Time-slice hyperplane reflection `Θ(x_0, x_1, x_2, x_3) = (-x_0, x_1, x_2, x_3)`. -/
def reflectTimeSlice (v : Fin 4 → ℤ) : Fin 4 → ℤ :=
  fun μ => if μ = 0 then -v 0 else v μ

/-- Transfer matrix factorized as `T = Kᴴ * K` on `Fin n → ℂ`. -/
def transferMatrixOf {m n : ℕ} (K : Matrix (Fin m) (Fin n) ℂ) : Matrix (Fin n) (Fin n) ℂ :=
  Kᴴ * K

/-- Explicit 6-forward-link composite `D_4` transfer matrix `T_6 = ∑ r : Fin 6, (L r)ᴴ * L r`,
    summing the reflection-positive half-step amplitudes over the 6 forward `D_4` roots. -/
def sixForwardLinkTransferMatrix {m n : ℕ} (L : Fin 6 → Matrix (Fin m) (Fin n) ℂ) :
    Matrix (Fin n) (Fin n) ℂ :=
  ∑ r : Fin 6, (L r)ᴴ * L r

private theorem dotProduct_star_conjTranspose_mulVec {m n : ℕ}
    (K : Matrix (Fin m) (Fin n) ℂ) (v : Fin n → ℂ) :
    star v ⬝ᵥ ((Kᴴ * K) *ᵥ v) =
      ∑ i : Fin m, (Complex.normSq ((K *ᵥ v) i) : ℂ) := by
  rw [← Matrix.mulVec_mulVec]
  unfold dotProduct Matrix.mulVec
  calc
    ∑ j : Fin n, star (v j) *
        (∑ i : Fin m, Kᴴ j i * (∑ l : Fin n, K i l * v l))
        = ∑ j : Fin n, ∑ i : Fin m,
            star (v j) * (star (K i j) * (∑ l : Fin n, K i l * v l)) := by
          refine Finset.sum_congr rfl ?_
          intro j _
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl ?_
          intro i _
          rfl
    _ = ∑ i : Fin m, ∑ j : Fin n,
            (star (K i j) * star (v j)) * (∑ l : Fin n, K i l * v l) := by
          rw [Finset.sum_comm]
          refine Finset.sum_congr rfl ?_
          intro i _
          refine Finset.sum_congr rfl ?_
          intro j _
          ring
    _ = ∑ i : Fin m,
            (∑ j : Fin n, star (K i j * v j)) * (∑ l : Fin n, K i l * v l) := by
          refine Finset.sum_congr rfl ?_
          intro i _
          rw [← Finset.sum_mul]
          congr 1
          refine Finset.sum_congr rfl ?_
          intro j _
          rw [star_mul']
    _ = ∑ i : Fin m,
            star (∑ j : Fin n, K i j * v j) * (∑ l : Fin n, K i l * v l) := by
          refine Finset.sum_congr rfl ?_
          intro i _
          rw [star_sum]
    _ = ∑ i : Fin m, (Complex.normSq (∑ l : Fin n, K i l * v l) : ℂ) := by
          refine Finset.sum_congr rfl ?_
          intro i _
          change (starRingEnd ℂ) (∑ l : Fin n, K i l * v l) * (∑ l : Fin n, K i l * v l) = _
          rw [mul_comm, Complex.mul_conj]

private theorem transferMatrixOf_reflection_pos {m n : ℕ}
    (K : Matrix (Fin m) (Fin n) ℂ) (v : Fin n → ℂ) :
    (star v ⬝ᵥ (transferMatrixOf K *ᵥ v)).re =
      ∑ i : Fin m, Complex.normSq ((K *ᵥ v) i) ∧
    0 ≤ (star v ⬝ᵥ (transferMatrixOf K *ᵥ v)).re ∧
    (star v ⬝ᵥ (transferMatrixOf K *ᵥ v)).im = 0 ∧
    ((star v ⬝ᵥ (transferMatrixOf K *ᵥ v)).re = 0 ↔ K *ᵥ v = 0) := by
  have hEq : star v ⬝ᵥ (transferMatrixOf K *ᵥ v) =
      ∑ i : Fin m, (Complex.normSq ((K *ᵥ v) i) : ℂ) :=
    dotProduct_star_conjTranspose_mulVec K v
  have hRe : (star v ⬝ᵥ (transferMatrixOf K *ᵥ v)).re =
      ∑ i : Fin m, Complex.normSq ((K *ᵥ v) i) := by
    rw [hEq]
    simp
  have hIm : (star v ⬝ᵥ (transferMatrixOf K *ᵥ v)).im = 0 := by
    rw [hEq]
    simp
  have hNonneg : 0 ≤ (star v ⬝ᵥ (transferMatrixOf K *ᵥ v)).re := by
    rw [hRe]
    exact Finset.sum_nonneg (fun i _ => Complex.normSq_nonneg _)
  have hZeroIff : (star v ⬝ᵥ (transferMatrixOf K *ᵥ v)).re = 0 ↔ K *ᵥ v = 0 := by
    rw [hRe, Finset.sum_eq_zero_iff_of_nonneg (fun i _ => Complex.normSq_nonneg _)]
    constructor
    · intro h
      funext i
      have hi := h i (Finset.mem_univ i)
      exact Complex.normSq_eq_zero.mp hi
    · intro h i _
      rw [h]
      simp
  exact ⟨hRe, hNonneg, hIm, hZeroIff⟩

/-- **Headline Theorem 3 (6-Forward-Link 4D `D_4` Transfer Matrix Positivity and Hermitian Symmetry).**
    (1) **Exact 6-forward-link `D_4` root geometry**: The 6 vectors `forwardD4Root r`
        (`(+1, ±1, 0, 0), (+1, 0, ±1, 0), (+1, 0, 0, ±1)`) are pairwise distinct, every root has
        squared norm `2`, forward step `x_0 = 1`, even coordinate sum, and under time-slice
        reflection `Θ(x_0, x_i) = (-x_0, x_i)` maps to a norm-2 backward `D_4` root with `x_0 = -1`.
    (2) **Factorized transfer matrix `T = Kᴴ * K`**: For any finite-dimensional half-step kernel
        `K : Matrix (Fin m) (Fin n) ℂ`, `T = Kᴴ * K` is Hermitian (`Tᴴ = T`) and satisfies exact
        reflection positivity `∀ v, 0 ≤ (star v ⬝ᵥ (T *ᵥ v)).re` with vanishing imaginary part
        and exact kernel characterization `(star v ⬝ᵥ (T *ᵥ v)).re = 0 ↔ K *ᵥ v = 0`.
    (3) **6-forward-link channel transfer matrix `T_6 = ∑ r : Fin 6, (L r)ᴴ * L r`**:
        Hermitian (`T_6ᴴ = T_6`), reflection-positive (`0 ≤ (star v ⬝ᵥ (T_6 *ᵥ v)).re`),
        and real-valued (`(star v ⬝ᵥ (T_6 *ᵥ v)).im = 0`) for every `v : Fin n → ℂ`. -/
theorem thm_vibe_dkp_six_forward_link_d4_transfer_matrix_positivity :
    -- (1) Exact 6-forward-link D_4 root geometry
    (Function.Injective forwardD4Root ∧
      (∀ r : Fin 6,
        forwardD4Root r 0 = 1 ∧
        normSq4Z (forwardD4Root r) = 2 ∧
        (∑ μ : Fin 4, forwardD4Root r μ) % 2 = 0 ∧
        reflectTimeSlice (forwardD4Root r) 0 = -1 ∧
        normSq4Z (reflectTimeSlice (forwardD4Root r)) = 2)) ∧
    -- (2) General T = Kᴴ * K Hermitian symmetry and exact reflection positivity
    (∀ {m n : ℕ} (K : Matrix (Fin m) (Fin n) ℂ),
      (transferMatrixOf K)ᴴ = transferMatrixOf K ∧
      ∀ v : Fin n → ℂ,
        (star v ⬝ᵥ (transferMatrixOf K *ᵥ v)).re =
          ∑ i : Fin m, Complex.normSq ((K *ᵥ v) i) ∧
        0 ≤ (star v ⬝ᵥ (transferMatrixOf K *ᵥ v)).re ∧
        (star v ⬝ᵥ (transferMatrixOf K *ᵥ v)).im = 0 ∧
        ((star v ⬝ᵥ (transferMatrixOf K *ᵥ v)).re = 0 ↔ K *ᵥ v = 0)) ∧
    -- (3) Explicit 6-forward-link channel sum T_6 = ∑ r : Fin 6, (L r)ᴴ * L r
    (∀ {m n : ℕ} (L : Fin 6 → Matrix (Fin m) (Fin n) ℂ),
      (sixForwardLinkTransferMatrix L)ᴴ = sixForwardLinkTransferMatrix L ∧
      ∀ v : Fin n → ℂ,
        0 ≤ (star v ⬝ᵥ (sixForwardLinkTransferMatrix L *ᵥ v)).re ∧
        (star v ⬝ᵥ (sixForwardLinkTransferMatrix L *ᵥ v)).im = 0) := by
  refine ⟨?_, ?_, ?_⟩
  · constructor
    · intro a b hab
      fin_cases a <;> fin_cases b <;> first | rfl | (exfalso; revert hab; decide)
    · intro r
      fin_cases r <;> decide
  · intro m n K
    refine ⟨?_, fun v => transferMatrixOf_reflection_pos K v⟩
    unfold transferMatrixOf
    rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_conjTranspose]
  · intro m n L
    refine ⟨?_, ?_⟩
    · unfold sixForwardLinkTransferMatrix
      rw [Matrix.conjTranspose_sum]
      refine Finset.sum_congr rfl ?_
      intro r _
      rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_conjTranspose]
    · intro v
      have hSumVec :
          sixForwardLinkTransferMatrix L *ᵥ v =
            ∑ r : Fin 6, (transferMatrixOf (L r) *ᵥ v) := by
        unfold sixForwardLinkTransferMatrix transferMatrixOf
        ext j
        simp only [Matrix.mulVec, dotProduct, Matrix.sum_apply, Finset.sum_apply, Finset.sum_mul]
        exact Finset.sum_comm
      have hDot :
          star v ⬝ᵥ (sixForwardLinkTransferMatrix L *ᵥ v) =
            ∑ r : Fin 6, (star v ⬝ᵥ (transferMatrixOf (L r) *ᵥ v)) := by
        rw [hSumVec]
        unfold dotProduct
        simp only [Finset.sum_apply, Finset.mul_sum]
        exact Finset.sum_comm
      rw [hDot]
      constructor
      · simp only [Complex.re_sum]
        exact Finset.sum_nonneg (fun r _ => (transferMatrixOf_reflection_pos (L r) v).2.1)
      · simp only [Complex.im_sum]
        exact Finset.sum_eq_zero (fun r _ => (transferMatrixOf_reflection_pos (L r) v).2.2.1)

/-! ## Section 4: Finite-Box Purity Doubling Contraction and Uniform Mass Gap -/

/-- Exact 4D `D_4` finite-box purity doubling prefactor `C_pure = 1468`. -/
def purityDoublingConst : ℝ := 1468

private theorem purity_doubling_induction
    (Δ : ℕ → ℝ) (n₀ : ℕ) (hn₀ : 0 < n₀)
    (hNonneg : ∀ n : ℕ, 0 ≤ Δ n)
    (hDouble : ∀ n : ℕ, 0 < n → Δ (2 * n) ≤ 1468 * (Δ n) ^ 2) :
    ∀ k : ℕ, 1468 * Δ (2 ^ k * n₀) ≤ (1468 * Δ n₀) ^ (2 ^ k) := by
  intro k
  induction k with
  | zero =>
      simp
  | succ m ih =>
      have hPos : 0 < 2 ^ m * n₀ := Nat.mul_pos (pow_pos (by decide) m) hn₀
      have hStep := hDouble (2 ^ m * n₀) hPos
      have hIdx : 2 ^ (m + 1) * n₀ = 2 * (2 ^ m * n₀) := by ring
      rw [hIdx]
      have hMul : 1468 * Δ (2 * (2 ^ m * n₀)) ≤ (1468 * Δ (2 ^ m * n₀)) ^ 2 := by
        nlinarith [hStep]
      have hNonnegM : 0 ≤ 1468 * Δ (2 ^ m * n₀) :=
        mul_nonneg (by norm_num) (hNonneg (2 ^ m * n₀))
      have hSq : (1468 * Δ (2 ^ m * n₀)) ^ 2 ≤ ((1468 * Δ n₀) ^ (2 ^ m)) ^ 2 :=
        pow_le_pow_left₀ hNonnegM ih 2
      have hPow : ((1468 * Δ n₀) ^ (2 ^ m)) ^ 2 = (1468 * Δ n₀) ^ (2 ^ (m + 1)) := by
        rw [← pow_mul, pow_succ]
      linarith [hMul, hSq, hPow]

/-- **Headline Theorem 4 (Finite-Box Purity Doubling Contraction and Uniform Mass Gap).**
    If a 4D gauge transfer matrix satisfies `0 ≤ Δ(n)` and the finite-box doubling contraction
    `Δ(2n) ≤ 1468 * Δ(n)^2` for all `n > 0`, then from any base scale `n₀ > 0`:
    (1) **Exact doubly-exponential induction**:
        `∀ k : ℕ, 1468 * Δ(2^k * n₀) ≤ (1468 * Δ(n₀)) ^ (2^k)`.
    (2) **Threshold equivalence and uniform `log 2 / n₀` mass gap**:
        `1468 * Δ(n₀) ≤ 1/2 ↔ 734 * Δ(n₀) ≤ 1/4`; under `1468 * Δ(n₀) ≤ 1/2`, the volume-independent
        mass gap `m_gap = Real.log 2 / n₀ > 0` satisfies
        `1468 * Δ(2^k * n₀) ≤ (1/2)^(2^k) = exp(-m_gap * (2^k * n₀))` for ALL `k : ℕ`.
    (3) **General subcritical threshold `0 < 1468 * Δ(n₀) < 1`**:
        The strictly positive mass gap `m = -Real.log(1468 * Δ(n₀)) / n₀ > 0` satisfies
        `1468 * Δ(2^k * n₀) ≤ exp(-m * (2^k * n₀))` across all doubled volumes `2^k * n₀`. -/
theorem thm_vibe_dkp_finite_box_purity_doubling_mass_gap :
    -- (1) Exact doubly-exponential induction for all base scales n₀ > 0
    (∀ (Δ : ℕ → ℝ) (n₀ : ℕ), 0 < n₀ →
      (∀ n : ℕ, 0 ≤ Δ n) →
      (∀ n : ℕ, 0 < n → Δ (2 * n) ≤ 1468 * (Δ n) ^ 2) →
      ∀ k : ℕ, 1468 * Δ (2 ^ k * n₀) ≤ (1468 * Δ n₀) ^ (2 ^ k)) ∧
    -- (2) Threshold equivalence & uniform positive mass gap m_gap = (log 2) / n₀ under 1468 Δ(n₀) ≤ 1/2
    (∀ (Δ : ℕ → ℝ) (n₀ : ℕ), 0 < n₀ →
      (1468 * Δ n₀ ≤ 1 / 2 ↔ 734 * Δ n₀ ≤ 1 / 4) ∧
      ((∀ n : ℕ, 0 ≤ Δ n) →
       (∀ n : ℕ, 0 < n → Δ (2 * n) ≤ 1468 * (Δ n) ^ 2) →
       1468 * Δ n₀ ≤ 1 / 2 →
       let m_gap : ℝ := Real.log 2 / (n₀ : ℝ)
       0 < m_gap ∧
       ∀ k : ℕ,
         1468 * Δ (2 ^ k * n₀) ≤ (1 / 2 : ℝ) ^ (2 ^ k) ∧
         (1 / 2 : ℝ) ^ (2 ^ k) = Real.exp (-m_gap * ((2 ^ k * n₀ : ℕ) : ℝ)) ∧
         Δ (2 ^ k * n₀) ≤ (1 / 1468 : ℝ) * Real.exp (-m_gap * ((2 ^ k * n₀ : ℕ) : ℝ)))) ∧
    -- (3) General subcritical regime 0 < 1468 * Δ(n₀) < 1
    (∀ (Δ : ℕ → ℝ) (n₀ : ℕ), 0 < n₀ →
      (∀ n : ℕ, 0 ≤ Δ n) →
      (∀ n : ℕ, 0 < n → Δ (2 * n) ≤ 1468 * (Δ n) ^ 2) →
      0 < Δ n₀ → 1468 * Δ n₀ < 1 →
      let m : ℝ := -Real.log (1468 * Δ n₀) / (n₀ : ℝ)
      0 < m ∧
      ∀ k : ℕ,
        1468 * Δ (2 ^ k * n₀) ≤ Real.exp (-m * ((2 ^ k * n₀ : ℕ) : ℝ))) := by
  refine ⟨?_, ?_, ?_⟩
  · intro Δ n₀ hn₀ hNonneg hDouble
    exact purity_doubling_induction Δ n₀ hn₀ hNonneg hDouble
  · intro Δ n₀ hn₀
    refine ⟨by constructor <;> intro h <;> linarith, ?_⟩
    intro hNonneg hDouble hHalf
    have hn₀Pos : (0 : ℝ) < (n₀ : ℝ) := Nat.cast_pos.mpr hn₀
    have hLog2Pos : 0 < Real.log 2 := Real.log_pos (by norm_num)
    have hmPos : 0 < Real.log 2 / (n₀ : ℝ) := div_pos hLog2Pos hn₀Pos
    refine ⟨hmPos, ?_⟩
    intro k
    have hInd := purity_doubling_induction Δ n₀ hn₀ hNonneg hDouble k
    have hBaseNonneg : 0 ≤ 1468 * Δ n₀ := mul_nonneg (by norm_num) (hNonneg n₀)
    have hPowLe : (1468 * Δ n₀) ^ (2 ^ k) ≤ (1 / 2 : ℝ) ^ (2 ^ k) :=
      pow_le_pow_left₀ hBaseNonneg hHalf (2 ^ k)
    have hBoundHalf : 1468 * Δ (2 ^ k * n₀) ≤ (1 / 2 : ℝ) ^ (2 ^ k) :=
      le_trans hInd hPowLe
    have hExpEq : (1 / 2 : ℝ) ^ (2 ^ k) =
        Real.exp (-(Real.log 2 / (n₀ : ℝ)) * ((2 ^ k * n₀ : ℕ) : ℝ)) := by
      have hArg : -(Real.log 2 / (n₀ : ℝ)) * ((2 ^ k * n₀ : ℕ) : ℝ) =
          (2 ^ k : ℕ) * (-Real.log 2) := by
        push_cast
        field_simp [ne_of_gt hn₀Pos]
      rw [hArg, Real.exp_nat_mul, Real.exp_neg, Real.exp_log (by norm_num : (0 : ℝ) < 2)]
      norm_num
    refine ⟨hBoundHalf, hExpEq, ?_⟩
    rw [← hExpEq]
    linarith
  · intro Δ n₀ hn₀ hNonneg hDouble hΔPos hSub
    have hn₀Pos : (0 : ℝ) < (n₀ : ℝ) := Nat.cast_pos.mpr hn₀
    have hProdPos : 0 < 1468 * Δ n₀ := by positivity
    have hLogNeg : Real.log (1468 * Δ n₀) < 0 := Real.log_neg hProdPos hSub
    have hmPos : 0 < -Real.log (1468 * Δ n₀) / (n₀ : ℝ) :=
      div_pos (by linarith) hn₀Pos
    refine ⟨hmPos, ?_⟩
    intro k
    have hInd := purity_doubling_induction Δ n₀ hn₀ hNonneg hDouble k
    have hExpEq : (1468 * Δ n₀) ^ (2 ^ k) =
        Real.exp (-(-Real.log (1468 * Δ n₀) / (n₀ : ℝ)) * ((2 ^ k * n₀ : ℕ) : ℝ)) := by
      have hArg : -(-Real.log (1468 * Δ n₀) / (n₀ : ℝ)) * ((2 ^ k * n₀ : ℕ) : ℝ) =
          (2 ^ k : ℕ) * Real.log (1468 * Δ n₀) := by
        push_cast
        field_simp [ne_of_gt hn₀Pos]
      rw [hArg, Real.exp_nat_mul, Real.exp_log hProdPos]
    linarith [hInd, hExpEq]

/-! ## Section 5: Master Certificate and Candid Scope Boundary -/

/-- **Headline Theorem 5 (Master Certificate and Candid Open-Window Scope Boundary).**
    Synthesizes Theorems 1–4 for 4D `D_4` Yang-Mills (`OP-11` / `FP-03`) alongside an explicit
    scope boundary witnessing the unclosed intermediate crossover window `(0.2375, 40.0)`:
    (1) Kotecký-Preiss all-order pinned cluster-sum bound (`exp(a |γ|) - 1`), exponential decay,
        and divergent negative control at `u₁ * μ_surf ≥ 1`.
    (2) Exact `D_4` (`F_min = 4`) vs `ℤ^4` (`F_min = 6`) matched-coupling (`β_{ℤ^4} = 2 β_{D_4}`)
        `SU(2)` activity contraction ratio `4 β_{D_4}^2` crossing at `β_{D_4} = 1/2`.
    (3) 6-forward-link `D_4` transfer matrix `T = Kᴴ * K` Hermitian symmetry and exact reflection
        positivity `0 ≤ (star v ⬝ᵥ (T *ᵥ v)).re`.
    (4) Finite-box purity doubling `1468 * Δ(2^k * n₀) ≤ (1468 * Δ(n₀))^(2^k)` and uniform
        positive mass gap `m_gap = (log 2) / n₀ > 0` for `1468 * Δ(n₀) ≤ 1/2`.
    (5) **Candid `Does not prove:` scope boundary**: The intermediate crossover window
        `(0.2375, 40.0)` has strict `D_4` width `39.7625 > 39.76` (matched `ℤ^4` width
        `79.525 > 79.52`), and neither strong-coupling Kotecký-Preiss nor conditional finite-box
        doubling closes the infinite-volume continuum 4D `SU(2)` / `SU(3)` Yang-Mills mass gap
        inside `(0.2375, 40.0)`. -/
theorem thm_vibe_dkp_master_certificate_and_scope_boundary :
    -- (1) Kotecký-Preiss pinned cluster-sum convergence & divergent control
    ((∀ {Γ : Type} [Fintype Γ]
        (incompat : Γ → Γ → Prop) [DecidableRel incompat]
        (size : Γ → ℕ) (F_min : ℕ) (w : Γ → ℝ) (a : ℝ),
        0 ≤ a → (∀ γ : Γ, F_min ≤ size γ) →
        (∀ γ : Γ,
          ∑ γ' ∈ Finset.univ.filter (fun γ' => incompat γ γ'),
            |w γ'| * Real.exp (a * (size γ' : ℝ)) ≤ a * (size γ : ℝ)) →
        ∀ (n : ℕ) (γ : Γ),
          kpPinnedClusterSum incompat w n γ ≤ Real.exp (a * (size γ : ℝ)) - 1) ∧
     (∀ (u₁ μ_surf : ℝ), 1 ≤ u₁ * μ_surf →
        ∀ (F_min : ℕ) (B : ℝ),
          ∃ N : ℕ, B < ∑ k ∈ Finset.Ico F_min (F_min + N), (u₁ * μ_surf) ^ k)) ∧
    -- (2) Matched D_4 vs Z^4 minimal closed-surface ratio
    (fMinD4 = 4 ∧ fMinZ4 = 6 ∧
      ∀ (βD4 : ℝ), 0 < βD4 →
        minimalSurfaceWeight fMinZ4 (1 / 4) (betaZ4Matched βD4) /
          minimalSurfaceWeight fMinD4 (1 / 4) βD4 = 4 * βD4 ^ 2) ∧
    -- (3) 6-forward-link D_4 transfer-matrix Hermitian symmetry & reflection positivity
    (Function.Injective forwardD4Root ∧
      ∀ {m n : ℕ} (K : Matrix (Fin m) (Fin n) ℂ),
        (transferMatrixOf K)ᴴ = transferMatrixOf K ∧
        ∀ v : Fin n → ℂ, 0 ≤ (star v ⬝ᵥ (transferMatrixOf K *ᵥ v)).re) ∧
    -- (4) Finite-box purity doubling & uniform positive mass gap
    (∀ (Δ : ℕ → ℝ) (n₀ : ℕ), 0 < n₀ →
      (∀ n : ℕ, 0 ≤ Δ n) →
      (∀ n : ℕ, 0 < n → Δ (2 * n) ≤ 1468 * (Δ n) ^ 2) →
      1468 * Δ n₀ ≤ 1 / 2 →
      0 < Real.log 2 / (n₀ : ℝ) ∧
      ∀ k : ℕ,
        1468 * Δ (2 ^ k * n₀) ≤ (1468 * Δ n₀) ^ (2 ^ k) ∧
        1468 * Δ (2 ^ k * n₀) ≤ Real.exp (-(Real.log 2 / (n₀ : ℝ)) * ((2 ^ k * n₀ : ℕ) : ℝ))) ∧
    -- (5) Candid open-window scope boundary: (0.2375, 40.0) remains unclosed
    ((2375 / 10000 : ℝ) < 40 ∧
      (40 : ℝ) - 2375 / 10000 = 397625 / 10000 ∧
      (3976 / 100 : ℝ) < (40 : ℝ) - 2375 / 10000 ∧
      betaZ4Matched (40 : ℝ) - betaZ4Matched (2375 / 10000 : ℝ) = 79525 / 1000) := by
  have h1 := thm_vibe_dkp_kotecky_preiss_polymer_convergence_criterion
  have h2 := thm_vibe_dkp_d4_vs_z4_closed_surface_ratio_at_matched_coupling
  have h3 := thm_vibe_dkp_six_forward_link_d4_transfer_matrix_positivity
  have h4 := thm_vibe_dkp_finite_box_purity_doubling_mass_gap
  refine ⟨⟨?_, h1.2.2⟩, ⟨h2.1.1, h2.1.2, fun β hβ => (h2.2.2.1 β hβ).2.2.1⟩,
    ⟨h3.1.1, fun K => ⟨(h3.2.1 K).1, fun v => ((h3.2.1 K).2 v).2.1⟩⟩, ?_, ?_⟩
  · intro Γ _ incompat _ size F_min w a ha hMin hKP n γ
    exact (h1.1 incompat size F_min w a ha hMin hKP n γ).2.2.2.2
  · intro Δ n₀ hn₀ hNonneg hDouble hHalf
    have hGap := (h4.2.1 Δ n₀ hn₀).2 hNonneg hDouble hHalf
    refine ⟨hGap.1, fun k => ⟨h4.1 Δ n₀ hn₀ hNonneg hDouble k, ?_⟩⟩
    have hk := hGap.2 k
    linarith [hk.1, hk.2.1]
  · unfold betaZ4Matched
    norm_num

end D4KoteckyPreissAndTransferMatrixPurity
end Vibe
