module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Rat.Defs
public import Vibe.Base.D4Roots
public import Vibe.CoxeterTransport

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Dimensionless Planck Length to Mesh Spacing Ratio Across Three Routes

Scope: Exact D_4 and spatial D_3 hyperplane cut counts, W(F_4) self-duality, Bekenstein-Hawking horizon ratio uniqueness and SI scale invariance, Sakharov one-loop Seeley-DeWitt species classification, three-route algebraic unification, O^+(4,1; Z[sqrt 2]) {3,4,3,4} cell-hop and 24-cell inradius geometry, Dvali coarse-graining and positive Regge tightening, and fermion-to-boson heat-kernel sign thresholds.
Does not prove: SI meter or second anchors without external measurement, 4D Brillouin-zone numerical quadrature or astrophysical GRB bounds inside Lean, vanishing of bare Regge coupling kappa_R, derivation of heavy UV fermion towers from bare U, infinite-volume curved {3,4,3,4} horizon equilibrium, or non-perturbative 4D quantum-gravity RG flow of G_eff.

Lean `4.35.0` + Mathlib `v4.35.0` formalization of the exact geometric and algebraic relations
linking the Planck length `ℓ_P = √(ℏ G_eff / c³)` to the microscopic `{3,4,3,4}` / `D₄` mesh
spacing `a` across horizon entropy (Route 1), Sakharov one-loop induced gravity (Route 2), and
bare Regge plus hyperbolic warp scaling (Route 3).

Headline theorems:

1. `Vibe.PlanckLengthMeshRatio.thm_plm_d4_hyperplane_cut_counts_and_wf4_duality`:
   Exact signed hyperplane-crossing counts on the 24-root `D₄` lattice (`Vibe.Base.D4.root24`),
   `W(F₄)` self-duality between axial `(1, 0, 0, 0)` and dual-24-cell `(1/2, 1/2, 1/2, 1/2)`
   hyperplane fluxes (`6` positive roots each, density `6 / 2 = 3`), exact `12`-root spatial
   `D₃` (FCC) slice counts (`4` positive roots per spatial axis, density `4 / 2 = 2`), and the
   exact unit-volume spherical-average identity `(3 √2 / 2) · √2 = 3`.
2. `Vibe.PlanckLengthMeshRatio.thm_plm_bekenstein_ratio_uniqueness_and_monotonicity`:
   Exact bidirectional equivalence `1 / (4 ℓ_P²) = (σ s) / a² ↔ ℓ_P / a = 1 / (2 √(σ s))`,
   strict positivity, monotone Bekenstein lower bound under `0 < s ≤ s_max`, and exact SI
   rescaling invariance `(c ℓ_P) / (c a) = ℓ_P / a` for all `c > 0`.
3. `Vibe.PlanckLengthMeshRatio.thm_plm_sakharov_species_sum_and_sign_classification`:
   Exact Seeley-DeWitt `a₀` and `a₁` species coefficients over `ℚ`, simultaneous `N = 4` SYM
   cancellation, exact minimal Standard Model sign threshold `ξ < 1 / 24`, exact `SM + 3 ν_R`
   fermion-gauge cancellation (`N_eff = 4 (1 - 6 ξ)`), exact `Spin(10)` positivity threshold
   `n₀ > 132`, and exact lattice fermion-to-boson UV ratio sign thresholds `r < 11 / 12`
   (`SM + 3 ν_R`) and `r < 44 / 45` (minimal SM).
4. `Vibe.PlanckLengthMeshRatio.thm_plm_route_unification_and_spacing_invariance`:
   Exact algebraic consistency identity `(σ s) / (4 π) = κ_R + (N_eff / 12) I₀` uniting Route 1,
   Route 2, and Route 3, exact invariance of the matched species count `N_eff = (3 σ s) / (π I₀)`
   under arbitrary lattice spacing rescalings `a' = c a`, and the Dvali-Bekenstein species ceiling
   `N_eff ≤ (3 σ s_max) / (π I₀)` for `κ_R ≥ 0`.
5. `Vibe.PlanckLengthMeshRatio.thm_plm_hyperbolic_hop_and_d4_shell_identities`:
   Exact algebraic identities for the `{3,4,3,4}` cell-center hop warp `λ = 3 + 2 √2`
   (`cosh(ln λ) = 3`, `λ = (1 + √2)²` matching 24-cell inradius `arccosh(√2)`) compared against
   `μ = 2 + √3` (`cosh(ln μ) = 2`), with strict all-shell ordering `λ⁻¹^k < μ⁻¹^k` for `k ≥ 1`.
6. `Vibe.PlanckLengthMeshRatio.thm_plm_coxeter_3434_exact_hop_and_inradius`:
   Bridged directly to `Vibe.CoxeterTransport`: exact `O^+(4,1; ℤ[√2])` inner products across all
   24 facets of `{3,4,3,4}` proving `2 B(c₀, c₀) = -2`, `2 B(k_a c₀, c₀) = -6` (`cosh η₀ = 3`),
   exact facet-midpoint orthogonality `2 B(c₀ + n_a, n_a) = 0`, norm and pairing
   `2 B(c₀ + n_a, c₀ + n_a) = 2 B(c₀ + n_a, c₀) = -4` (`cosh r_in = √2`), and `2 (√2)² - 1 = 3`.
7. `Vibe.PlanckLengthMeshRatio.thm_plm_dvali_coarse_graining_and_regge_tightening`:
   Exact proof that positive bare Regge coupling `κ_R > 0` strictly tightens the microscopic
   Dvali-Bekenstein species ceiling (`N_eff ≤ N_crit - (12 / I₀) κ_R < N_crit`), together with
   exact bidirectional coarse-graining (`a_UV = b a₀`, `s ≤ s_max ↔ N_eff / N_crit ≤ b²`) and
   composite-port (`s_max(m) = m s₁`, `s ≤ m s₁ ↔ N_eff / N_crit ≤ m`) restoration laws.
8. `Vibe.PlanckLengthMeshRatio.thm_plm_fermion_ratio_positivity_criterion`:
   Exact general fermion-to-boson heat-kernel ratio positivity criterion
   `n₀ (1 - 6 ξ) + n_Weyl r - 4 n₁ > 0 ↔ r > (4 n₁ - n₀ (1 - 6 ξ)) / n_Weyl` with exact
   specializations to `SM + 3 ν_R` (`r > 11 / 12`), minimal SM (`r > 44 / 45`), and minimal
   `Spin(10)` (`r > 85 / 24`).
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace PlanckLengthMeshRatio

/-! ## Section 1: Exact `D₄` & Spatial `D₃` (FCC) Hyperplane Crossing Counts and `W(F₄)` Duality -/

/-- Exact integer absolute value (kernel-decidable on `ℤ`). -/
def plmAbsZ (x : ℤ) : ℤ :=
  if 0 ≤ x then x else -x

/-- Signed projection `r · (1, 1, 1, 1)` of the `r`-th `D₄` root onto the dual-24-cell diagonal. -/
def plmDiagDot (r : Fin 24) : ℤ :=
  Vibe.Base.D4.root24 r 0 + Vibe.Base.D4.root24 r 1 +
  Vibe.Base.D4.root24 r 2 + Vibe.Base.D4.root24 r 3

/-- Number of `D₄` roots with positive projection `r_μ = +1` along coordinate axis `μ`. -/
def plmCountPosAxis (μ : Fin 4) : ℕ :=
  (List.finRange 24).countP fun r => decide (Vibe.Base.D4.root24 r μ = 1)

/-- Number of `D₄` roots with negative projection `r_μ = -1` along coordinate axis `μ`. -/
def plmCountNegAxis (μ : Fin 4) : ℕ :=
  (List.finRange 24).countP fun r => decide (Vibe.Base.D4.root24 r μ = -1)

/-- Number of `D₄` roots orthogonal to coordinate axis `μ` (`r_μ = 0`). -/
def plmCountZeroAxis (μ : Fin 4) : ℕ :=
  (List.finRange 24).countP fun r => decide (Vibe.Base.D4.root24 r μ = 0)

/-- Total absolute axial flux `∑_{r ∈ D₄} |r_μ|` across coordinate hyperplane `x_μ = 1/2`. -/
def plmAbsFluxAxis (μ : Fin 4) : ℤ :=
  ∑ r : Fin 24, plmAbsZ (Vibe.Base.D4.root24 r μ)

/-- Number of `D₄` roots with `r · (1, 1, 1, 1) = +2` (`r · n̂ = +1` for `n̂ = (1/2,1/2,1/2,1/2)`). -/
def plmCountPosDiag : ℕ :=
  (List.finRange 24).countP fun r => decide (plmDiagDot r = 2)

/-- Number of `D₄` roots with `r · (1, 1, 1, 1) = -2`. -/
def plmCountNegDiag : ℕ :=
  (List.finRange 24).countP fun r => decide (plmDiagDot r = -2)

/-- Number of `D₄` roots orthogonal to `(1, 1, 1, 1)`. -/
def plmCountZeroDiag : ℕ :=
  (List.finRange 24).countP fun r => decide (plmDiagDot r = 0)

/-- Total unnormalized absolute diagonal flux `∑_{r ∈ D₄} |r · (1, 1, 1, 1)|` (`2 ×` unit-normal flux). -/
def plmAbsFluxDiag : ℤ :=
  ∑ r : Fin 24, plmAbsZ (plmDiagDot r)

/-- Number of spatial `D₃` (FCC) roots lying inside the `x₀ = 0` hyperplane slice of `D₄`. -/
def plmSpatialCount : ℕ :=
  (List.finRange 24).countP fun r => decide (Vibe.Base.D4.root24 r 0 = 0)

/-- Spatial `D₃` roots (`r₀ = 0`) crossing `x_i = 1/2` in the positive direction (`r_i = +1`). -/
def plmSpatialPosAxis (i : Fin 4) : ℕ :=
  (List.finRange 24).countP fun r =>
    decide (Vibe.Base.D4.root24 r 0 = 0 ∧ Vibe.Base.D4.root24 r i = 1)

/-- Spatial `D₃` roots (`r₀ = 0`) crossing `x_i = 1/2` in the negative direction (`r_i = -1`). -/
def plmSpatialNegAxis (i : Fin 4) : ℕ :=
  (List.finRange 24).countP fun r =>
    decide (Vibe.Base.D4.root24 r 0 = 0 ∧ Vibe.Base.D4.root24 r i = -1)

/-- Spatial `D₃` roots (`r₀ = 0`) lying in `r_i = 0`. -/
def plmSpatialZeroAxis (i : Fin 4) : ℕ :=
  (List.finRange 24).countP fun r =>
    decide (Vibe.Base.D4.root24 r 0 = 0 ∧ Vibe.Base.D4.root24 r i = 0)

/-- Headline Theorem 1: Exact `D₄` and 3D spatial `D₃` (FCC) hyperplane link-crossing counts,
    `W(F₄)` self-duality between axial and dual-24-cell diagonal hyperplane fluxes, and the
    exact unit-volume `D₃` spherical-average identity `(3 √2 / 2) · √2 = 3`. -/
theorem thm_plm_d4_hyperplane_cut_counts_and_wf4_duality :
    (∀ μ : Fin 4,
      plmCountPosAxis μ = 6 ∧
      plmCountNegAxis μ = 6 ∧
      plmCountZeroAxis μ = 12 ∧
      plmAbsFluxAxis μ = 12) ∧
    (plmCountPosDiag = 6 ∧
      plmCountNegDiag = 6 ∧
      plmCountZeroDiag = 12 ∧
      plmAbsFluxDiag = 24) ∧
    (plmSpatialCount = 12 ∧
      ∀ i : Fin 4, i ≠ 0 →
        plmSpatialPosAxis i = 4 ∧
        plmSpatialNegAxis i = 4 ∧
        plmSpatialZeroAxis i = 4) ∧
    (((3 * Real.sqrt 2) / 2) * Real.sqrt 2 = 3) := by
  refine ⟨by decide, by decide, by decide, ?_⟩
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 2)
  calc
    ((3 * Real.sqrt 2) / 2) * Real.sqrt 2 = 3 * (Real.sqrt 2 ^ 2) / 2 := by ring
    _ = 3 * 2 / 2 := by rw [hSq2]
    _ = 3 := by norm_num

/-! ## Section 2: Exact Bekenstein-Hawking Horizon Ratio Uniqueness, Monotonicity & Scale Invariance -/

/-- Exact dimensionless horizon-matching ratio `ℓ_P / a = 1 / (2 √(σ s))`. -/
noncomputable def plmHorizonRatio (σ s : ℝ) : ℝ :=
  1 / (2 * Real.sqrt (σ * s))

/-- Headline Theorem 2: Exact equivalence `1 / (4 ℓ_P²) = (σ s) / a² ↔ ℓ_P / a = 1 / (2 √(σ s))`,
    strict positivity, antitonicity giving the sharp Bekenstein lower bound on `ℓ_P / a` for
    `0 < s ≤ s_max`, and exact SI rescaling invariance `(c ℓ_P) / (c a) = ℓ_P / a`. -/
theorem thm_plm_bekenstein_ratio_uniqueness_and_monotonicity :
    (∀ a lp σ s : ℝ, 0 < a → 0 < lp → 0 < σ → 0 < s →
      (1 / (4 * lp ^ 2) = (σ * s) / a ^ 2 ↔ lp / a = plmHorizonRatio σ s)) ∧
    (∀ σ s : ℝ, 0 < σ → 0 < s → 0 < plmHorizonRatio σ s) ∧
    (∀ σ s1 s2 : ℝ, 0 < σ → 0 < s1 → s1 ≤ s2 →
      plmHorizonRatio σ s2 ≤ plmHorizonRatio σ s1) ∧
    (∀ a lp c : ℝ, 0 < a → 0 < c → (c * lp) / (c * a) = lp / a) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro a lp σ s ha hlp hσ hs
    have hσs : 0 < σ * s := mul_pos hσ hs
    have hSqPos : 0 < Real.sqrt (σ * s) := Real.sqrt_pos.mpr hσs
    have hSq2 : Real.sqrt (σ * s) ^ 2 = σ * s := Real.sq_sqrt (le_of_lt hσs)
    unfold plmHorizonRatio
    constructor
    · intro hEq
      have ha2 : a ^ 2 ≠ 0 := by positivity
      have hlp2 : 4 * lp ^ 2 ≠ 0 := by positivity
      have hCross : a ^ 2 = 4 * lp ^ 2 * (σ * s) := by
        field_simp at hEq
        linarith
      have hDiff : (a - 2 * lp * Real.sqrt (σ * s)) * (a + 2 * lp * Real.sqrt (σ * s)) = 0 := by
        have hExp : (2 * lp * Real.sqrt (σ * s)) ^ 2 = 4 * lp ^ 2 * (σ * s) := by
          calc
            (2 * lp * Real.sqrt (σ * s)) ^ 2 = 4 * lp ^ 2 * (Real.sqrt (σ * s) ^ 2) := by ring
            _ = 4 * lp ^ 2 * (σ * s) := by rw [hSq2]
        nlinarith
      have hSumPos : 0 < a + 2 * lp * Real.sqrt (σ * s) := by positivity
      have hLin : a = 2 * lp * Real.sqrt (σ * s) := by nlinarith
      field_simp
      linarith
    · intro hRat
      have hLin : a = 2 * lp * Real.sqrt (σ * s) := by
        field_simp at hRat
        linarith
      field_simp
      calc
        a ^ 2 = (2 * lp * Real.sqrt (σ * s)) ^ 2 := by rw [hLin]
        _ = 4 * lp ^ 2 * (Real.sqrt (σ * s) ^ 2) := by ring
        _ = 4 * lp ^ 2 * (σ * s) := by rw [hSq2]
        _ = 4 * lp ^ 2 * σ * s := by ring
  · intro σ s hσ hs
    have hSqPos : 0 < Real.sqrt (σ * s) := Real.sqrt_pos.mpr (mul_pos hσ hs)
    unfold plmHorizonRatio
    positivity
  · intro σ s1 s2 hσ hs1 hle
    have hs2 : 0 < s2 := lt_of_lt_of_le hs1 hle
    have hSq1 : 0 < Real.sqrt (σ * s1) := Real.sqrt_pos.mpr (mul_pos hσ hs1)
    have hSq2 : 0 < Real.sqrt (σ * s2) := Real.sqrt_pos.mpr (mul_pos hσ hs2)
    have hSqLe : Real.sqrt (σ * s1) ≤ Real.sqrt (σ * s2) :=
      Real.sqrt_le_sqrt (by nlinarith)
    unfold plmHorizonRatio
    rw [div_le_div_iff₀ (by positivity) (by positivity)]
    linarith
  · intro a lp c ha hc
    field_simp

/-! ## Section 3: Exact Sakharov One-Loop Seeley-DeWitt Species Sum & Sign Classification -/

/-- Effective cosmological-constant degree-of-freedom count `a₀ = N₀ - 2 N_Weyl + 2 N₁`. -/
def plmC0 (n0 nWeyl n1 : ℚ) : ℚ :=
  n0 - 2 * nWeyl + 2 * n1

/-- Effective Seeley-DeWitt Einstein-Hilbert coefficient
    `c₁ = N₀ (1/6 - ξ) + (1/6) N_Weyl - (2/3) N₁`. -/
def plmC1 (n0 nWeyl n1 xi : ℚ) : ℚ :=
  n0 * (1 / 6 - xi) + nWeyl * (1 / 6) - n1 * (2 / 3)

/-- Minimally coupled real-scalar-equivalent species count `N_eff = 6 c₁`. -/
def plmNeff (n0 nWeyl n1 xi : ℚ) : ℚ :=
  6 * plmC1 n0 nWeyl n1 xi

/-- Headline Theorem 3: Exact Sakharov species-sum classification covering `N = 4` SYM
    simultaneous cancellation, minimal SM sign reversal at `ξ = 1/24`, `SM + 3 ν_R` exact
    fermion-gauge cancellation, `Spin(10)` scalar positivity threshold `n₀ > 132`, and exact
    lattice Wilson-Dirac fermion-to-boson UV ratio thresholds `11 / 12` and `44 / 45`. -/
theorem thm_plm_sakharov_species_sum_and_sign_classification :
    (plmC0 6 4 1 = 0 ∧ plmC1 6 4 1 (1 / 6) = 0) ∧
    (∀ xi : ℚ, plmNeff 4 45 12 xi = 1 - 24 * xi ∧
      (0 < plmNeff 4 45 12 xi ↔ xi < 1 / 24)) ∧
    (∀ xi : ℚ, plmNeff 4 48 12 xi = 4 * (1 - 6 * xi) ∧
      plmNeff 4 48 12 0 = 4 ∧ plmNeff 4 48 12 (1 / 6) = 0) ∧
    (∀ n0 : ℚ, (0 < plmNeff n0 48 45 0 ↔ 132 < n0) ∧
      plmNeff 10 48 45 0 = -122 ∧ plmNeff 307 48 45 0 = 175) ∧
    (∀ r : ℝ, (4 + 48 * r - 48 < 0 ↔ r < 11 / 12) ∧
      (4 + 45 * r - 48 < 0 ↔ r < 44 / 45)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · constructor <;> norm_num [plmC0, plmC1]
  · intro xi
    unfold plmNeff plmC1
    refine ⟨by ring, ⟨by intro h; linarith, by intro h; linarith⟩⟩
  · intro xi
    unfold plmNeff plmC1
    refine ⟨by ring, by norm_num, by norm_num⟩
  · intro n0
    unfold plmNeff plmC1
    refine ⟨⟨by intro h; linarith, by intro h; linarith⟩, by norm_num, by norm_num⟩
  · intro r
    refine ⟨⟨by intro h; linarith, by intro h; linarith⟩,
      ⟨by intro h; linarith, by intro h; linarith⟩⟩

/-! ## Section 4: Three-Route Algebraic Unification, Spacing Invariance & Species Ceiling -/

/-- Exact spacing-invariant matched effective species count `N_eff = (3 σ s) / (π I₀)`. -/
noncomputable def plmMatchedNeff (σ s I0 : ℝ) : ℝ :=
  (3 * σ * s) / (Real.pi * I0)

/-- Headline Theorem 4: Joint consistency of Route 1 (horizon entropy) with Routes 2 + 3
    (Sakharov one-loop + bare Regge coupling `κ_R`) iff `(σ s) / (4 π) = κ_R + (N_eff / 12) I₀`,
    exact invariance of `N_eff = (3 σ s) / (π I₀)` under any spacing rescaling `a' = c a`
    (`σ' = c² σ`, `I₀' = c² I₀`), and the exact Dvali-Bekenstein species ceiling for `κ_R ≥ 0`. -/
theorem thm_plm_route_unification_and_spacing_invariance :
    (∀ a lp σ s I0 κR Neff : ℝ, 0 < a → 0 < lp →
      1 / (4 * lp ^ 2) = (σ * s) / a ^ 2 →
      (1 / (16 * Real.pi * lp ^ 2) = (κR + (Neff / 12) * I0) / a ^ 2 ↔
        (σ * s) / (4 * Real.pi) = κR + (Neff / 12) * I0)) ∧
    (∀ σ s I0 Neff : ℝ, 0 < I0 →
      ((σ * s) / (4 * Real.pi) = (Neff / 12) * I0 ↔ Neff = plmMatchedNeff σ s I0)) ∧
    (∀ c σ s I0 : ℝ, 0 < c → 0 < I0 →
      plmMatchedNeff (c ^ 2 * σ) s (c ^ 2 * I0) = plmMatchedNeff σ s I0) ∧
    (∀ σ s smax I0 κR Neff : ℝ, 0 < σ → 0 < I0 → 0 ≤ κR → s ≤ smax →
      (σ * s) / (4 * Real.pi) = κR + (Neff / 12) * I0 →
      Neff ≤ plmMatchedNeff σ smax I0) := by
  have hpi : (0 : ℝ) < Real.pi := Real.pi_pos
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro a lp σ s I0 κR Neff ha hlp hR1
    have h4pi : (0 : ℝ) < 4 * Real.pi := by positivity
    have hEq1 : 1 / (16 * Real.pi * lp ^ 2) = ((σ * s) / (4 * Real.pi)) / a ^ 2 := by
      calc
        1 / (16 * Real.pi * lp ^ 2) = (1 / (4 * Real.pi)) * (1 / (4 * lp ^ 2)) := by
          field_simp; ring
        _ = (1 / (4 * Real.pi)) * ((σ * s) / a ^ 2) := by rw [hR1]
        _ = ((σ * s) / (4 * Real.pi)) / a ^ 2 := by field_simp
    rw [hEq1]
    constructor
    · intro hR23
      have ha2 : a ^ 2 ≠ 0 := by positivity
      have hMul :
          ((σ * s) / (4 * Real.pi)) / a ^ 2 * a ^ 2 =
            (κR + (Neff / 12) * I0) / a ^ 2 * a ^ 2 :=
        congrArg (· * a ^ 2) hR23
      rwa [div_mul_cancel₀ _ ha2, div_mul_cancel₀ _ ha2] at hMul
    · intro hMatch
      rw [hMatch]
  · intro σ s I0 Neff hI0
    unfold plmMatchedNeff
    constructor
    · intro h
      field_simp at h ⊢
      linarith
    · intro h
      field_simp at h ⊢
      linarith
  · intro c σ s I0 hc hI0
    unfold plmMatchedNeff
    field_simp
  · intro σ s smax I0 κR Neff hσ hI0 hκ hle hMatch
    unfold plmMatchedNeff
    have h1 : (Neff / 12) * I0 ≤ (σ * smax) / (4 * Real.pi) := by
      have hStep : (σ * s) / (4 * Real.pi) ≤ (σ * smax) / (4 * Real.pi) :=
        div_le_div_of_nonneg_right (mul_le_mul_of_nonneg_left hle (le_of_lt hσ)) (by positivity)
      linarith
    rw [le_div_iff₀ (mul_pos hpi hI0)]
    have h2 : (Neff / 12) * I0 * (4 * Real.pi) ≤ σ * smax := by
      have hMul := mul_le_mul_of_nonneg_right h1 (le_of_lt (show (0 : ℝ) < 4 * Real.pi by positivity))
      have hCancel : (σ * smax) / (4 * Real.pi) * (4 * Real.pi) = σ * smax := by
        field_simp
      linarith
    linarith

/-! ## Section 5: `{3,4,3,4}` Hyperbolic Cell-Hop Warp (`arccosh 3`) vs `arccosh 2` Identities -/

/-- Exact `{3,4,3,4}` cell-center hop warp factor `λ = 3 + 2 √2 = exp(arccosh 3)`. -/
noncomputable def plmLam3434 : ℝ := 3 + 2 * Real.sqrt 2

/-- Inverse `{3,4,3,4}` cell-center hop warp factor `λ⁻¹ = 3 - 2 √2`. -/
noncomputable def plmLam3434Inv : ℝ := 3 - 2 * Real.sqrt 2

/-- Comparison warp factor `μ = 2 + √3 = exp(arccosh 2)`. -/
noncomputable def plmMuCosh2 : ℝ := 2 + Real.sqrt 3

/-- Inverse comparison warp factor `μ⁻¹ = 2 - √3`. -/
noncomputable def plmMuCosh2Inv : ℝ := 2 - Real.sqrt 3

/-- Headline Theorem 5: Exact `{3,4,3,4}` cell-center hop warp identities (`cosh(ln λ) = 3`,
    24-cell inradius factorization `λ = (1 + √2)²`) contrasted against `μ = 2 + √3`
    (`cosh(ln μ) = 2`), with strict all-shell decay ordering `λ⁻¹^k < μ⁻¹^k` for all `k ≥ 1`. -/
theorem thm_plm_hyperbolic_hop_and_d4_shell_identities :
    (plmLam3434 * plmLam3434Inv = 1 ∧ (plmLam3434 + plmLam3434Inv) / 2 = 3) ∧
    (plmLam3434 = (1 + Real.sqrt 2) ^ 2) ∧
    (plmMuCosh2 * plmMuCosh2Inv = 1 ∧ (plmMuCosh2 + plmMuCosh2Inv) / 2 = 2) ∧
    (0 < plmLam3434Inv ∧ plmLam3434Inv < plmMuCosh2Inv ∧ plmMuCosh2Inv < 1) ∧
    (∀ k : ℕ, 1 ≤ k → plmLam3434Inv ^ k < plmMuCosh2Inv ^ k) := by
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 2)
  have hSq3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 3)
  have hPos2 : 0 < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
  have hPos3 : 0 < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
  have hLamInvPos : 0 < plmLam3434Inv := by
    unfold plmLam3434Inv
    have hProd : (3 - 2 * Real.sqrt 2) * (3 + 2 * Real.sqrt 2) = 1 := by
      calc
        (3 - 2 * Real.sqrt 2) * (3 + 2 * Real.sqrt 2) = 9 - 4 * Real.sqrt 2 ^ 2 := by ring
        _ = 9 - 4 * 2 := by rw [hSq2]
        _ = 1 := by norm_num
    nlinarith
  have hLtInv : plmLam3434Inv < plmMuCosh2Inv := by
    unfold plmLam3434Inv plmMuCosh2Inv
    have hSqrt3Lt2 : Real.sqrt 3 < 2 := by
      have hProd : (2 - Real.sqrt 3) * (2 + Real.sqrt 3) = 1 := by
        calc
          (2 - Real.sqrt 3) * (2 + Real.sqrt 3) = 4 - Real.sqrt 3 ^ 2 := by ring
          _ = 4 - 3 := by rw [hSq3]
          _ = 1 := by norm_num
      nlinarith
    have hDiff : (2 * Real.sqrt 2 - (1 + Real.sqrt 3)) * (2 * Real.sqrt 2 + (1 + Real.sqrt 3)) =
        4 - 2 * Real.sqrt 3 := by
      calc
        (2 * Real.sqrt 2 - (1 + Real.sqrt 3)) * (2 * Real.sqrt 2 + (1 + Real.sqrt 3))
            = 4 * Real.sqrt 2 ^ 2 - (1 + 2 * Real.sqrt 3 + Real.sqrt 3 ^ 2) := by ring
        _ = 4 * 2 - (1 + 2 * Real.sqrt 3 + 3) := by rw [hSq2, hSq3]
        _ = 4 - 2 * Real.sqrt 3 := by ring
    have hSum : 1 + Real.sqrt 3 < 2 * Real.sqrt 2 := by nlinarith
    linarith
  have hMuInvLt1 : plmMuCosh2Inv < 1 := by
    unfold plmMuCosh2Inv
    have hProd : (Real.sqrt 3 - 1) * (Real.sqrt 3 + 1) = 2 := by
      calc
        (Real.sqrt 3 - 1) * (Real.sqrt 3 + 1) = Real.sqrt 3 ^ 2 - 1 := by ring
        _ = 3 - 1 := by rw [hSq3]
        _ = 2 := by norm_num
    nlinarith
  refine ⟨?_, ?_, ?_, ⟨hLamInvPos, hLtInv, hMuInvLt1⟩, ?_⟩
  · unfold plmLam3434 plmLam3434Inv
    constructor
    · calc
        (3 + 2 * Real.sqrt 2) * (3 - 2 * Real.sqrt 2) = 9 - 4 * (Real.sqrt 2 ^ 2) := by ring
        _ = 9 - 4 * 2 := by rw [hSq2]
        _ = 1 := by norm_num
    · ring
  · unfold plmLam3434
    calc
      3 + 2 * Real.sqrt 2 = 1 + 2 * Real.sqrt 2 + 2 := by ring
      _ = 1 + 2 * Real.sqrt 2 + Real.sqrt 2 ^ 2 := by rw [hSq2]
      _ = (1 + Real.sqrt 2) ^ 2 := by ring
  · unfold plmMuCosh2 plmMuCosh2Inv
    constructor
    · calc
        (2 + Real.sqrt 3) * (2 - Real.sqrt 3) = 4 - Real.sqrt 3 ^ 2 := by ring
        _ = 4 - 3 := by rw [hSq3]
        _ = 1 := by norm_num
    · ring
  · intro k hk
    induction k with
    | zero => omega
    | succ m ih =>
      cases m with
      | zero => simpa using hLtInv
      | succ n =>
        have hPrev : plmLam3434Inv ^ (n + 1) < plmMuCosh2Inv ^ (n + 1) := ih (by omega)
        have hPowPos : 0 < plmLam3434Inv ^ (n + 1) := pow_pos hLamInvPos (n + 1)
        have hMuPos : 0 < plmMuCosh2Inv := lt_trans hLamInvPos hLtInv
        rw [pow_succ plmLam3434Inv (n + 1), pow_succ plmMuCosh2Inv (n + 1)]
        calc
          plmLam3434Inv ^ (n + 1) * plmLam3434Inv
              < plmLam3434Inv ^ (n + 1) * plmMuCosh2Inv :=
            mul_lt_mul_of_pos_left hLtInv hPowPos
          _ < plmMuCosh2Inv ^ (n + 1) * plmMuCosh2Inv :=
            mul_lt_mul_of_pos_right hPrev hMuPos

/-! ## Section 6: Exact `O^+(4,1; ℤ[√2])` `{3,4,3,4}` Cell-Hop & Facet-Midpoint Inradius Geometry -/

/-- Exact unnormalized facet midpoint vector `c₀ + n_a ∈ ℤ[√2]⁵` for facet `a : Fin 24`. -/
def plmFacetMidVec (a : Fin 24) : Vibe.Vec5 :=
  fun i => Vibe.ZSqrt2.add (Vibe.baseCenter i) (Vibe.facetNormal a i)

/-- Headline Theorem 6: Exact `O^+(4,1; ℤ[√2])` `{3,4,3,4}` inner products bridged directly to
    `Vibe.CoxeterTransport`: `2 B(c₀, c₀) = -2`, `2 B(k_a c₀, c₀) = -6` (`cosh η₀ = 3`),
    facet-midpoint orthogonality `2 B(c₀ + n_a, n_a) = 0`, norm and pairing
    `2 B(c₀ + n_a, c₀ + n_a) = 2 B(c₀ + n_a, c₀) = -4` (`cosh r_in = √2`), and `2 (√2)² - 1 = 3`. -/
theorem thm_plm_coxeter_3434_exact_hop_and_inradius :
    (Vibe.twiceForm Vibe.baseCenter Vibe.baseCenter = Vibe.ZSqrt2.ofInt (-2)) ∧
    (∀ a : Fin 24,
      Vibe.twiceForm (Vibe.mat5Vec (Vibe.transport a) Vibe.baseCenter) Vibe.baseCenter =
        Vibe.ZSqrt2.ofInt (-6)) ∧
    (∀ a : Fin 24,
      Vibe.twiceForm (plmFacetMidVec a) (Vibe.facetNormal a) = Vibe.ZSqrt2.zero) ∧
    (∀ a : Fin 24,
      Vibe.twiceForm (plmFacetMidVec a) (plmFacetMidVec a) = Vibe.ZSqrt2.ofInt (-4) ∧
      Vibe.twiceForm (plmFacetMidVec a) Vibe.baseCenter = Vibe.ZSqrt2.ofInt (-4)) ∧
    (2 * Real.sqrt 2 ^ 2 - 1 = 3) := by
  refine ⟨Vibe.thm_coxeter_gram_and_center.2.2.1,
    Vibe.thm_coxeter_transport_preserves_lorentz.2, ?_, ?_, ?_⟩
  · intro a
    unfold Vibe.twiceForm
    rw [Vibe.mat5Vec_twiceGram_eq_fast]
    exact (by decide : ∀ x : Fin 24,
      Vibe.dot5 (plmFacetMidVec x) (Vibe.twiceGramVecFast (Vibe.facetNormal x)) =
        Vibe.ZSqrt2.zero) a
  · intro a
    constructor
    · unfold Vibe.twiceForm
      rw [Vibe.mat5Vec_twiceGram_eq_fast]
      exact (by decide : ∀ x : Fin 24,
        Vibe.dot5 (plmFacetMidVec x) (Vibe.twiceGramVecFast (plmFacetMidVec x)) =
          Vibe.ZSqrt2.ofInt (-4)) a
    · unfold Vibe.twiceForm
      rw [Vibe.mat5Vec_twiceGram_eq_fast]
      exact (by decide : ∀ x : Fin 24,
        Vibe.dot5 (plmFacetMidVec x) (Vibe.twiceGramVecFast Vibe.baseCenter) =
          Vibe.ZSqrt2.ofInt (-4)) a
  · have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 2)
    rw [hSq2]
    norm_num

/-! ## Section 7: Dvali-Bekenstein Coarse-Graining Resolution & Positive Bare-Regge Tightening -/

/-- Headline Theorem 7: Exact proof that nonnegative bare Regge coupling `κ_R` tightens the
    microscopic Dvali-Bekenstein species ceiling (`N_eff ≤ N_crit - (12 / I₀) κ_R`, strictly
    tighter for `κ_R > 0`), together with exact coarse-graining (`a_UV = b a₀`,
    `s ≤ s_max ↔ N_eff / N_crit ≤ b²`) and composite-port (`s ≤ m s₁ ↔ N_eff / N_crit ≤ m`)
    restoration laws. -/
theorem thm_plm_dvali_coarse_graining_and_regge_tightening :
    (∀ σ s smax I0 κR Neff : ℝ, 0 < σ → 0 < I0 → 0 ≤ κR → s ≤ smax →
      (σ * s) / (4 * Real.pi) = κR + (Neff / 12) * I0 →
      Neff ≤ plmMatchedNeff σ smax I0 - (12 / I0) * κR) ∧
    (∀ σ smax I0 κR : ℝ, 0 < I0 → 0 < κR →
      plmMatchedNeff σ smax I0 - (12 / I0) * κR < plmMatchedNeff σ smax I0) ∧
    (∀ a0 b lp σ s I0 κR Neff : ℝ, 0 < a0 → 0 < b → 0 < lp →
      1 / (4 * lp ^ 2) = (σ * s) / a0 ^ 2 →
      (1 / (16 * Real.pi * lp ^ 2) = (κR + (Neff / 12) * I0) / (b * a0) ^ 2 ↔
        (b ^ 2 * σ * s) / (4 * Real.pi) = κR + (Neff / 12) * I0)) ∧
    (∀ b σ s smax I0 Neff : ℝ, 0 < b → 0 < σ → 0 < smax → 0 < I0 →
      (b ^ 2 * σ * s) / (4 * Real.pi) = (Neff / 12) * I0 →
      (s ≤ smax ↔ Neff / plmMatchedNeff σ smax I0 ≤ b ^ 2)) ∧
    (∀ m σ s s1 I0 Neff : ℝ, 0 < m → 0 < σ → 0 < s1 → 0 < I0 →
      (σ * s) / (4 * Real.pi) = (Neff / 12) * I0 →
      (s ≤ m * s1 ↔ Neff / plmMatchedNeff σ s1 I0 ≤ m)) := by
  have hpi : (0 : ℝ) < Real.pi := Real.pi_pos
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro σ s smax I0 κR Neff hσ hI0 hκ hle hMatch
    unfold plmMatchedNeff
    have hStep : (σ * s) / (4 * Real.pi) ≤ (σ * smax) / (4 * Real.pi) :=
      div_le_div_of_nonneg_right (mul_le_mul_of_nonneg_left hle (le_of_lt hσ)) (by positivity)
    have h1 : κR + (Neff / 12) * I0 ≤ (σ * smax) / (4 * Real.pi) := by linarith
    have hEq12 : 12 * ((σ * smax) / (4 * Real.pi)) = (3 * σ * smax) / Real.pi := by
      field_simp; ring
    have hAlg : 12 * (κR + (Neff / 12) * I0) = 12 * κR + Neff * I0 := by ring
    have hMulI0 : Neff * I0 ≤ (3 * σ * smax) / Real.pi - 12 * κR := by linarith
    have hRhs : (3 * σ * smax) / (Real.pi * I0) - (12 / I0) * κR =
        ((3 * σ * smax) / Real.pi - 12 * κR) / I0 := by
      field_simp
    rw [hRhs, le_div_iff₀ hI0]
    exact hMulI0
  · intro σ smax I0 κR hI0 hκ
    have hPos : 0 < (12 / I0) * κR := by positivity
    linarith
  · intro a0 b lp σ s I0 κR Neff ha0 hb hlp hR1
    have hEq1 : 1 / (16 * Real.pi * lp ^ 2) = ((b ^ 2 * σ * s) / (4 * Real.pi)) / (b * a0) ^ 2 := by
      calc
        1 / (16 * Real.pi * lp ^ 2) = (1 / (4 * Real.pi)) * (1 / (4 * lp ^ 2)) := by
          field_simp; ring
        _ = (1 / (4 * Real.pi)) * ((σ * s) / a0 ^ 2) := by rw [hR1]
        _ = ((b ^ 2 * σ * s) / (4 * Real.pi)) / (b * a0) ^ 2 := by
          field_simp
    rw [hEq1]
    constructor
    · intro hR23
      have hba2 : (b * a0) ^ 2 ≠ 0 := by positivity
      have hMul :
          ((b ^ 2 * σ * s) / (4 * Real.pi)) / (b * a0) ^ 2 * (b * a0) ^ 2 =
            (κR + (Neff / 12) * I0) / (b * a0) ^ 2 * (b * a0) ^ 2 :=
        congrArg (· * (b * a0) ^ 2) hR23
      rwa [div_mul_cancel₀ _ hba2, div_mul_cancel₀ _ hba2] at hMul
    · intro hMatch
      rw [hMatch]
  · intro b σ s smax I0 Neff hb hσ hsmax hI0 hMatch
    have hNeff : Neff = (3 * b ^ 2 * σ * s) / (Real.pi * I0) := by
      have hMul : Neff * (Real.pi * I0) = 3 * b ^ 2 * σ * s := by
        have h12 : 12 * ((b ^ 2 * σ * s) / (4 * Real.pi)) = (3 * b ^ 2 * σ * s) / Real.pi := by
          field_simp; ring
        have hAlg : 12 * ((Neff / 12) * I0) = Neff * I0 := by ring
        have h2 : Neff * I0 = (3 * b ^ 2 * σ * s) / Real.pi := by
          linarith [congrArg (12 * ·) hMatch]
        rw [show Neff * (Real.pi * I0) = (Neff * I0) * Real.pi by ring, h2]
        field_simp
      rw [eq_div_iff (ne_of_gt (mul_pos hpi hI0))]
      exact hMul
    have hRat : Neff / plmMatchedNeff σ smax I0 = (b ^ 2 * s) / smax := by
      rw [hNeff]
      unfold plmMatchedNeff
      field_simp
    rw [hRat, div_le_iff₀ hsmax]
    have hb2 : 0 < b ^ 2 := by positivity
    constructor
    · intro h
      nlinarith
    · intro h
      nlinarith
  · intro m σ s s1 I0 Neff hm hσ hs1 hI0 hMatch
    have hNeff : Neff = (3 * σ * s) / (Real.pi * I0) := by
      have hMul : Neff * (Real.pi * I0) = 3 * σ * s := by
        have h12 : 12 * ((σ * s) / (4 * Real.pi)) = (3 * σ * s) / Real.pi := by
          field_simp; ring
        have hAlg : 12 * ((Neff / 12) * I0) = Neff * I0 := by ring
        have h2 : Neff * I0 = (3 * σ * s) / Real.pi := by
          linarith [congrArg (12 * ·) hMatch]
        rw [show Neff * (Real.pi * I0) = (Neff * I0) * Real.pi by ring, h2]
        field_simp
      rw [eq_div_iff (ne_of_gt (mul_pos hpi hI0))]
      exact hMul
    have hRat : Neff / plmMatchedNeff σ s1 I0 = s / s1 := by
      rw [hNeff]
      unfold plmMatchedNeff
      field_simp
    constructor
    · intro h
      rw [hRat, div_le_iff₀ hs1]
      exact h
    · intro h
      rw [hRat, div_le_iff₀ hs1] at h
      exact h

/-! ## Section 8: General Fermion-to-Boson Heat-Kernel Ratio Positivity Criterion -/

/-- Headline Theorem 8: Exact general positivity threshold for the lattice fermion-to-boson
    heat-kernel ratio `r = I_{1/2} / I₀`, showing that `SM + 3 ν_R` requires `r > 11 / 12`,
    minimal SM requires `r > 44 / 45`, and minimal `Spin(10)` (`10 H`) requires `r > 85 / 24`. -/
theorem thm_plm_fermion_ratio_positivity_criterion :
    (∀ n0 nWeyl n1 xi r : ℝ, 0 < nWeyl →
      (0 < n0 * (1 - 6 * xi) + nWeyl * r - 4 * n1 ↔
        (4 * n1 - n0 * (1 - 6 * xi)) / nWeyl < r)) ∧
    (∀ r : ℝ,
      (0 < 4 + 48 * r - 48 ↔ 11 / 12 < r) ∧
      (1 ≤ r → 4 ≤ 4 + 48 * r - 48)) ∧
    (∀ r : ℝ,
      (0 < 4 + 45 * r - 48 ↔ 44 / 45 < r) ∧
      (1 ≤ r → 1 ≤ 4 + 45 * r - 48)) ∧
    (∀ r : ℝ,
      0 < 10 + 48 * r - 180 ↔ 85 / 24 < r) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro n0 nWeyl n1 xi r hW
    rw [div_lt_iff₀ hW]
    constructor <;> intro h <;> nlinarith
  · intro r
    exact ⟨⟨by intro h; linarith, by intro h; linarith⟩, by intro h; linarith⟩
  · intro r
    exact ⟨⟨by intro h; linarith, by intro h; linarith⟩, by intro h; linarith⟩
  · intro r
    exact ⟨by intro h; linarith, by intro h; linarith⟩

end PlanckLengthMeshRatio
end Vibe

end
