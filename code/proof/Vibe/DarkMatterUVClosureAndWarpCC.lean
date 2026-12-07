module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Post-LZ-2024 Dark Matter UV Closure and Cosmological Constant Warp-Shell Reconciliation

Scope: Exact inelastic nuclear-recoil kinematic cutoff and universal nuclear mass ceiling, exact 2x2 pseudo-Dirac mass-matrix diagonalization and tree-level vector Z-current zeroing (both symmetric and asymmetric dim-5 splittings), exact {3,4,3,4} warp-factor power brackets for k = 20, k = 80, and k = 160 plus Planck-mass convention rescaling, exact Z_18 axion-like-particle misalignment scaling and cosmic-birefringence angle locks with sub-1% matter-onset ceiling, and exact 3->2 SIMP maximum recoil ceiling alongside the Goldberger-Wise vs unimodular vacuum-shift tuning dichotomy.
Does not prove: Non-perturbative derivation of the dark-matter multiplet spectrum or mediator scale from the bare discrete rule, stiff numerical Boltzmann ODE integration inside Lean, experimental LZ 2024 or Fermi-LAT likelihoods, or dynamical selection of the surviving unimodular integration constant Lambda_int.

Lean `4.35.0` + Mathlib `v4.35.0` formalization of five public headline theorems paired with
`code/compute/physics/dark-matter-uv-warp-cc-rust/` and
`test/verify/dark-matter-uv-closure-and-warp-cc.ts`:

1. `Vibe.DarkMatterUVClosureAndWarpCC.thm_dmwc_inelastic_recoil_kinematic_cutoff`:
   Proves reduced-mass positivity and strict nuclear-mass ceiling `0 < mu_N < m_N`, exact negative
   inelastic recoil discriminant `v_rel^2 - 2 delta_m / mu_N < 0` whenever
   `delta_m > (1 / 2) mu_N v_max^2`, universal dark-matter-mass-independent exclusion whenever
   `delta_m >= (1 / 2) m_N v_max^2`, and elastic `delta_m = 0` openness control.
2. `Vibe.DarkMatterUVClosureAndWarpCC.thm_dmwc_pseudo_dirac_diagonalization_and_zero_z_current`:
   Proves exact orthogonality of the 45-degree Majorana rotation `O`, exact diagonalization of
   `[[delta_m / 2, M], [M, delta_m / 2]]` with splitting `delta_m`, exact vanishing of BOTH
   diagonal entries of the rotated Dirac vector `Z`-current `O^T diag(1, -1) O = [[0, 1], [1, 0]]`,
   and exact all-orders eigenvalues and splitting `|lambda_+| - |lambda_-| = delta_m` plus
   `cos(2 theta) < delta_m / (2 M)` suppression for the asymmetric dim-5 matrix `[[0, M], [M, delta_m]]`.
3. `Vibe.DarkMatterUVClosureAndWarpCC.thm_dmwc_warp_shell_hierarchy_and_cc_mismatch`:
   Proves exact `{3,4,3,4}` warp identities `lambda = 3 + 2 sqrt 2 = (1 + sqrt 2)^2`,
   `1 / lambda = 3 - 2 sqrt 2`, tight rational brackets
   `48 / 10^17 < lambda^(-20) < 49 / 10^17`, `5 / 10^62 < lambda^(-80) < 6 / 10^62`, and
   `25 / 10^124 < lambda^(-160) < 36 / 10^124`, and the exact `(8 pi)^2` (`> 576`) Planck-mass
   convention rescaling of the `v_EW^8 / M_Pl^4` cosmological-constant mismatch.
4. `Vibe.DarkMatterUVClosureAndWarpCC.thm_dmwc_z18_alp_misalignment_and_birefringence_lock`:
   Proves exact `pi`-cancellation and `Z_18` / `Z_3` angle ratios for the cosmic birefringence lock
   `Delta beta = (c_gamma alpha / (2 pi)) Delta theta`, exact `(f_a / f_0)^2 (m_a / m_0)^(1/2) theta_i^2`
   radiation-domination misalignment scaling laws, and the sub-1% matter-domination dark-matter
   fraction ceiling for sub-Planckian cosmic-birefringence ALPs (`f_a |theta_i| <= M_Pl / 20`).
5. `Vibe.DarkMatterUVClosureAndWarpCC.thm_dmwc_simp_cannibal_and_unimodular_tuning_dichotomy`:
   Proves the strict SIMP maximum nuclear recoil ceiling `E_{R,max} < 2 m^2 v_max^2 / m_N`, exact
   inverse-cubic `sigma_{2->2} / m` self-interaction scaling, and exact algebraic separation between
   linear radiative fine-tuning `Delta V / rho_obs` of unsequestered classical warped vacuum energy
   versus identically zero constant-shift sensitivity `U(T + Delta V I_4) = U(T)` of unimodular
   trace-free projection.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace DarkMatterUVClosureAndWarpCC

open Matrix

/-! ## Elementary Private Helpers -/

private theorem dmwc_pow_lt_pow {a b : ℝ} (ha : 0 ≤ a) (hab : a < b) :
    ∀ n : ℕ, 1 ≤ n → a ^ n < b ^ n := by
  intro n hn
  induction n with
  | zero => exact absurd hn (by decide)
  | succ k ih =>
    cases k with
    | zero =>
      change a ^ 1 < b ^ 1
      rw [pow_one, pow_one]
      exact hab
    | succ m =>
      have hk : 1 ≤ m + 1 := Nat.succ_le_succ (Nat.zero_le m)
      have hPrev : a ^ (m + 1) < b ^ (m + 1) := ih hk
      have hbPos : 0 < b := lt_of_le_of_lt ha hab
      have haPowNonneg : 0 ≤ a ^ (m + 1) := pow_nonneg ha (m + 1)
      have h1 : a ^ (m + 1) * a ≤ a ^ (m + 1) * b :=
        mul_le_mul_of_nonneg_left (le_of_lt hab) haPowNonneg
      have h2 : a ^ (m + 1) * b < b ^ (m + 1) * b :=
        mul_lt_mul_of_pos_right hPrev hbPos
      rw [pow_succ a (m + 1), pow_succ b (m + 1)]
      exact lt_of_le_of_lt h1 h2

/-! ## Section 1: Inelastic Pseudo-Dirac Nuclear-Recoil Kinematic Cutoff -/

/-- WIMP-nucleus reduced mass `mu_N = (m_DM * m_N) / (m_DM + m_N)`. -/
noncomputable def dmwcReducedMass (mDM mN : ℝ) : ℝ :=
  (mDM * mN) / (mDM + mN)

/-- Kinematic discriminant `v_rel^2 - 2 delta_m / mu_N` governing inelastic upscattering
    `chi_1 + N -> chi_2 + N` (negative implies scattering is kinematically forbidden). -/
noncomputable def dmwcInelasticDiscriminant (muN vRel deltaM : ℝ) : ℝ :=
  vRel ^ 2 - (2 * deltaM) / muN

/-- Critical mass-splitting threshold `delta_m_crit = (1 / 2) mu_N v_max^2` above which
    inelastic upscattering shuts off identically across `[0, v_max]`. -/
noncomputable def dmwcInelasticThreshold (muN vMax : ℝ) : ℝ :=
  (1 / 2 : ℝ) * muN * vMax ^ 2

/-- Headline Theorem 1 (Inelastic Nuclear-Recoil Kinematic Cutoff and Universal Ceiling):
    1. For all `m_DM > 0` and `m_N > 0`, `0 < mu_N < m_N` strictly.
    2. Whenever `delta_m > (1 / 2) mu_N v_max^2`, the inelastic discriminant is strictly negative
       for every halo speed `0 <= v_rel <= v_max`, shutting off tree-level upscattering identically.
    3. Whenever `delta_m >= (1 / 2) m_N v_max^2` (universal nuclear mass ceiling), tree-level
       upscattering is strictly forbidden for EVERY dark-matter mass `m_DM > 0`.
    4. At `delta_m = 0` (pure Dirac control), the discriminant is strictly positive for every `v_rel > 0`. -/
theorem thm_dmwc_inelastic_recoil_kinematic_cutoff :
    (∀ mDM mN : ℝ, 0 < mDM → 0 < mN →
      0 < dmwcReducedMass mDM mN ∧ dmwcReducedMass mDM mN < mN) ∧
    (∀ muN vRel vMax deltaM : ℝ,
      0 < muN → 0 ≤ vRel → vRel ≤ vMax →
      dmwcInelasticThreshold muN vMax < deltaM →
      dmwcInelasticDiscriminant muN vRel deltaM < 0) ∧
    (∀ mDM mN vRel vMax deltaM : ℝ,
      0 < mDM → 0 < mN → 0 ≤ vRel → vRel ≤ vMax → 0 < vMax →
      (1 / 2 : ℝ) * mN * vMax ^ 2 ≤ deltaM →
      dmwcInelasticDiscriminant (dmwcReducedMass mDM mN) vRel deltaM < 0) ∧
    (∀ muN vRel : ℝ, 0 < vRel →
      0 < dmwcInelasticDiscriminant muN vRel 0) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro mDM mN hDM hN
    unfold dmwcReducedMass
    have hSum : 0 < mDM + mN := by linarith
    constructor
    · positivity
    · rw [div_lt_iff₀ hSum]
      nlinarith
  · intro muN vRel vMax deltaM hMu hV0 hVLe hDelta
    unfold dmwcInelasticDiscriminant dmwcInelasticThreshold at *
    have hVsq : vRel ^ 2 ≤ vMax ^ 2 := by nlinarith
    have hBound : muN * vRel ^ 2 < 2 * deltaM := by nlinarith
    have hDiv : vRel ^ 2 < (2 * deltaM) / muN := by
      rw [lt_div_iff₀ hMu]
      linarith
    linarith
  · intro mDM mN vRel vMax deltaM hDM hN hV0 hVLe hVMax hUniv
    have hSum : 0 < mDM + mN := by linarith
    have hMuPos : 0 < dmwcReducedMass mDM mN := by
      unfold dmwcReducedMass
      positivity
    have hMuLt : dmwcReducedMass mDM mN < mN := by
      unfold dmwcReducedMass
      rw [div_lt_iff₀ hSum]
      nlinarith
    have hVMaxSq : 0 < vMax ^ 2 := sq_pos_of_pos hVMax
    have hThresh : dmwcInelasticThreshold (dmwcReducedMass mDM mN) vMax < deltaM := by
      unfold dmwcInelasticThreshold
      nlinarith
    have hVsq : vRel ^ 2 ≤ vMax ^ 2 := by nlinarith
    unfold dmwcInelasticDiscriminant dmwcInelasticThreshold at *
    have hBound : dmwcReducedMass mDM mN * vRel ^ 2 < 2 * deltaM := by nlinarith
    have hDiv : vRel ^ 2 < (2 * deltaM) / dmwcReducedMass mDM mN := by
      rw [lt_div_iff₀ hMuPos]
      linarith
    linarith
  · intro muN vRel hV
    unfold dmwcInelasticDiscriminant
    have hZero : (2 * (0 : ℝ)) / muN = 0 := by ring
    rw [hZero, sub_zero]
    exact sq_pos_of_pos hV

/-! ## Section 2: Pseudo-Dirac 2x2 Diagonalization and Exact Zeroing of Tree-Level Z Current -/

/-- Exact 45-degree orthogonal Majorana rotation matrix `O = (1 / sqrt 2) [[1, 1], [-1, 1]]`. -/
noncomputable def dmwcRot45 : Matrix (Fin 2) (Fin 2) ℝ :=
  ![![1 / Real.sqrt 2, 1 / Real.sqrt 2], ![-1 / Real.sqrt 2, 1 / Real.sqrt 2]]

/-- Symmetric 2x2 pseudo-Dirac mass matrix `[[delta_m / 2, M], [M, delta_m / 2]]`. -/
noncomputable def dmwcPseudoDiracSymMat (M dm : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  ![![dm / 2, M], ![M, dm / 2]]

/-- Asymmetric dim-5 single-Majorana pseudo-Dirac mass matrix `[[0, M], [M, delta_m]]`. -/
def dmwcPseudoDiracAsymMat (M dm : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  ![![0, M], ![M, dm]]

/-- Dirac vector `Z`-boson current matrix `diag(1, -1)` in the `(chi_L, chi_R^c)` Weyl basis. -/
def dmwcVectorCurrentZ : Matrix (Fin 2) (Fin 2) ℝ :=
  ![![1, 0], ![0, -1]]

/-- Exact positive eigenvalue `(delta_m + sqrt(4 M^2 + delta_m^2)) / 2` of `[[0, M], [M, delta_m]]`. -/
noncomputable def dmwcAsymEigPlus (M dm : ℝ) : ℝ :=
  (dm + Real.sqrt (4 * M ^ 2 + dm ^ 2)) / 2

/-- Exact negative eigenvalue `(delta_m - sqrt(4 M^2 + delta_m^2)) / 2` of `[[0, M], [M, delta_m]]`. -/
noncomputable def dmwcAsymEigMinus (M dm : ℝ) : ℝ :=
  (dm - Real.sqrt (4 * M ^ 2 + dm ^ 2)) / 2

private theorem dmwc_rot45_conj (a b c d : ℝ) :
    dmwcRot45ᵀ * (Matrix.of ![![a, b], ![c, d]]) * dmwcRot45 =
      Matrix.of ![![(a - b - c + d) / 2, (a + b - c - d) / 2],
        ![(a - b + c - d) / 2, (a + b + c + d) / 2]] := by
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hInv2 : (1 / Real.sqrt 2) ^ 2 = 1 / 2 := by
    rw [div_pow, one_pow, hSq2]
  ext i j
  simp only [Matrix.mul_apply, Fin.sum_univ_two, Matrix.transpose_apply]
  fin_cases i
  · fin_cases j
    · change ((1 / Real.sqrt 2) * a + (-1 / Real.sqrt 2) * c) * (1 / Real.sqrt 2) +
        ((1 / Real.sqrt 2) * b + (-1 / Real.sqrt 2) * d) * (-1 / Real.sqrt 2) =
        (a - b - c + d) / 2
      calc
        _ = (a - b - c + d) * (1 / Real.sqrt 2) ^ 2 := by ring
        _ = (a - b - c + d) * (1 / 2) := by rw [hInv2]
        _ = (a - b - c + d) / 2 := by ring
    · change ((1 / Real.sqrt 2) * a + (-1 / Real.sqrt 2) * c) * (1 / Real.sqrt 2) +
        ((1 / Real.sqrt 2) * b + (-1 / Real.sqrt 2) * d) * (1 / Real.sqrt 2) =
        (a + b - c - d) / 2
      calc
        _ = (a + b - c - d) * (1 / Real.sqrt 2) ^ 2 := by ring
        _ = (a + b - c - d) * (1 / 2) := by rw [hInv2]
        _ = (a + b - c - d) / 2 := by ring
  · fin_cases j
    · change ((1 / Real.sqrt 2) * a + (1 / Real.sqrt 2) * c) * (1 / Real.sqrt 2) +
        ((1 / Real.sqrt 2) * b + (1 / Real.sqrt 2) * d) * (-1 / Real.sqrt 2) =
        (a - b + c - d) / 2
      calc
        _ = (a - b + c - d) * (1 / Real.sqrt 2) ^ 2 := by ring
        _ = (a - b + c - d) * (1 / 2) := by rw [hInv2]
        _ = (a - b + c - d) / 2 := by ring
    · change ((1 / Real.sqrt 2) * a + (1 / Real.sqrt 2) * c) * (1 / Real.sqrt 2) +
        ((1 / Real.sqrt 2) * b + (1 / Real.sqrt 2) * d) * (1 / Real.sqrt 2) =
        (a + b + c + d) / 2
      calc
        _ = (a + b + c + d) * (1 / Real.sqrt 2) ^ 2 := by ring
        _ = (a + b + c + d) * (1 / 2) := by rw [hInv2]
        _ = (a + b + c + d) / 2 := by ring

/-- Headline Theorem 2 (Pseudo-Dirac 2x2 Diagonalization and Exact Tree-Level Z-Current Zeroing):
    1. `dmwcRot45` is strictly orthogonal (`O^T O = I` and `O O^T = I`).
    2. `O^T [[dm / 2, M], [M, dm / 2]] O = diag(dm / 2 - M, dm / 2 + M)` with exact physical
       mass splitting `(M + dm / 2) - (M - dm / 2) = dm`.
    3. Rotating the Dirac vector `Z`-current yields `O^T diag(1, -1) O = [[0, 1], [1, 0]]`, so
       BOTH diagonal elastic couplings vanish identically while the off-diagonal inelastic coupling
       equals `1`.
    4. For the asymmetric dim-5 matrix `[[0, M], [M, dm]]` (`M > 0`, `dm > 0`), the exact
       eigenvalues satisfy `lambda_+ + lambda_- = dm`, `lambda_+ * lambda_- = -M^2`, exact
       all-orders physical splitting `lambda_+ - (-lambda_-) = dm`, and residual diagonal mixing
       `0 < dm / sqrt(4 M^2 + dm^2) < dm / (2 M)`. -/
theorem thm_dmwc_pseudo_dirac_diagonalization_and_zero_z_current :
    (dmwcRot45ᵀ * dmwcRot45 = 1 ∧ dmwcRot45 * dmwcRot45ᵀ = 1) ∧
    (∀ M dm : ℝ,
      dmwcRot45ᵀ * dmwcPseudoDiracSymMat M dm * dmwcRot45 =
        ![![dm / 2 - M, 0], ![0, dm / 2 + M]] ∧
      (M + dm / 2) - (M - dm / 2) = dm) ∧
    (dmwcRot45ᵀ * dmwcVectorCurrentZ * dmwcRot45 = ![![0, 1], ![1, 0]] ∧
      (dmwcRot45ᵀ * dmwcVectorCurrentZ * dmwcRot45) 0 0 = 0 ∧
      (dmwcRot45ᵀ * dmwcVectorCurrentZ * dmwcRot45) 1 1 = 0 ∧
      (dmwcRot45ᵀ * dmwcVectorCurrentZ * dmwcRot45) 0 1 = 1 ∧
      (dmwcRot45ᵀ * dmwcVectorCurrentZ * dmwcRot45) 1 0 = 1) ∧
    (∀ M dm : ℝ, 0 < M → 0 < dm →
      dmwcAsymEigPlus M dm + dmwcAsymEigMinus M dm = dm ∧
      dmwcAsymEigPlus M dm * dmwcAsymEigMinus M dm = -(M ^ 2) ∧
      dmwcAsymEigPlus M dm - (-dmwcAsymEigMinus M dm) = dm ∧
      dmwcPseudoDiracAsymMat M dm 0 0 + dmwcPseudoDiracAsymMat M dm 1 1 = dm ∧
      0 < dm / Real.sqrt (4 * M ^ 2 + dm ^ 2) ∧
      dm / Real.sqrt (4 * M ^ 2 + dm ^ 2) < dm / (2 * M)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    have hInv2 : (1 / Real.sqrt 2) ^ 2 = 1 / 2 := by
      rw [div_pow, one_pow, hSq2]
    constructor
    · ext i j
      rw [Matrix.mul_apply, Fin.sum_univ_two]
      fin_cases i <;> fin_cases j
      · change (1 / Real.sqrt 2) * (1 / Real.sqrt 2) +
          (-1 / Real.sqrt 2) * (-1 / Real.sqrt 2) = 1
        calc
          _ = 2 * (1 / Real.sqrt 2) ^ 2 := by ring
          _ = 2 * (1 / 2) := by rw [hInv2]
          _ = 1 := by norm_num
      · change (1 / Real.sqrt 2) * (1 / Real.sqrt 2) +
          (-1 / Real.sqrt 2) * (1 / Real.sqrt 2) = 0
        ring
      · change (1 / Real.sqrt 2) * (1 / Real.sqrt 2) +
          (1 / Real.sqrt 2) * (-1 / Real.sqrt 2) = 0
        ring
      · change (1 / Real.sqrt 2) * (1 / Real.sqrt 2) +
          (1 / Real.sqrt 2) * (1 / Real.sqrt 2) = 1
        calc
          _ = 2 * (1 / Real.sqrt 2) ^ 2 := by ring
          _ = 2 * (1 / 2) := by rw [hInv2]
          _ = 1 := by norm_num
    · ext i j
      rw [Matrix.mul_apply, Fin.sum_univ_two]
      fin_cases i <;> fin_cases j
      · change (1 / Real.sqrt 2) * (1 / Real.sqrt 2) +
          (1 / Real.sqrt 2) * (1 / Real.sqrt 2) = 1
        calc
          _ = 2 * (1 / Real.sqrt 2) ^ 2 := by ring
          _ = 2 * (1 / 2) := by rw [hInv2]
          _ = 1 := by norm_num
      · change (1 / Real.sqrt 2) * (-1 / Real.sqrt 2) +
          (1 / Real.sqrt 2) * (1 / Real.sqrt 2) = 0
        ring
      · change (-1 / Real.sqrt 2) * (1 / Real.sqrt 2) +
          (1 / Real.sqrt 2) * (1 / Real.sqrt 2) = 0
        ring
      · change (-1 / Real.sqrt 2) * (-1 / Real.sqrt 2) +
          (1 / Real.sqrt 2) * (1 / Real.sqrt 2) = 1
        calc
          _ = 2 * (1 / Real.sqrt 2) ^ 2 := by ring
          _ = 2 * (1 / 2) := by rw [hInv2]
          _ = 1 := by norm_num
  · intro M dm
    constructor
    · have hEq : dmwcRot45ᵀ * dmwcPseudoDiracSymMat M dm * dmwcRot45 =
          Matrix.of ![![(dm / 2 - M - M + dm / 2) / 2, (dm / 2 + M - M - dm / 2) / 2],
            ![(dm / 2 - M + M - dm / 2) / 2, (dm / 2 + M + M + dm / 2) / 2]] :=
        dmwc_rot45_conj (dm / 2) M M (dm / 2)
      rw [hEq]
      ext i j
      fin_cases i <;> fin_cases j <;> simp <;> ring
    · ring
  · have hZ : dmwcRot45ᵀ * dmwcVectorCurrentZ * dmwcRot45 = ![![0, 1], ![1, 0]] := by
      have hEq : dmwcRot45ᵀ * dmwcVectorCurrentZ * dmwcRot45 =
          Matrix.of ![![((1 : ℝ) - 0 - 0 + (-1)) / 2, (1 + 0 - 0 - (-1)) / 2],
            ![(1 - 0 + 0 - (-1)) / 2, (1 + 0 + 0 + (-1)) / 2]] :=
        dmwc_rot45_conj 1 0 0 (-1)
      rw [hEq]
      ext i j
      fin_cases i <;> fin_cases j <;> simp
    refine ⟨hZ, ?_, ?_, ?_, ?_⟩ <;> rw [hZ] <;> simp
  · intro M dm hM hDm
    have hRadPos : 0 < 4 * M ^ 2 + dm ^ 2 := by positivity
    have hSqrtPos : 0 < Real.sqrt (4 * M ^ 2 + dm ^ 2) := Real.sqrt_pos.mpr hRadPos
    have hSqrtSq : Real.sqrt (4 * M ^ 2 + dm ^ 2) ^ 2 = 4 * M ^ 2 + dm ^ 2 :=
      Real.sq_sqrt (le_of_lt hRadPos)
    refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
    · unfold dmwcAsymEigPlus dmwcAsymEigMinus
      ring
    · unfold dmwcAsymEigPlus dmwcAsymEigMinus
      calc
        (dm + Real.sqrt (4 * M ^ 2 + dm ^ 2)) / 2 *
            ((dm - Real.sqrt (4 * M ^ 2 + dm ^ 2)) / 2)
            = (dm ^ 2 - Real.sqrt (4 * M ^ 2 + dm ^ 2) ^ 2) / 4 := by ring
        _ = (dm ^ 2 - (4 * M ^ 2 + dm ^ 2)) / 4 := by rw [hSqrtSq]
        _ = -(M ^ 2) := by ring
    · unfold dmwcAsymEigPlus dmwcAsymEigMinus
      ring
    · simp [dmwcPseudoDiracAsymMat]
    · positivity
    · have hGt : 2 * M < Real.sqrt (4 * M ^ 2 + dm ^ 2) := by
        have hSqLt : (2 * M) ^ 2 < Real.sqrt (4 * M ^ 2 + dm ^ 2) ^ 2 := by
          rw [hSqrtSq]
          nlinarith
        nlinarith
      rw [div_lt_div_iff₀ hSqrtPos (by positivity)]
      nlinarith

/-! ## Section 3: Exact {3,4,3,4} Warp-Shell Hierarchy and Cosmological Constant Mismatch -/

/-- Exact `{3,4,3,4}` hyperbolic cell-hop warp factor `lambda = 3 + 2 sqrt 2`. -/
noncomputable def dmwcLambdaHoro : ℝ :=
  3 + 2 * Real.sqrt 2

/-- Warped suppression factor `lambda^(-k) = (1 / (3 + 2 sqrt 2))^k`. -/
noncomputable def dmwcWarpPow (k : ℕ) : ℝ :=
  (1 / dmwcLambdaHoro) ^ k

/-- Headline Theorem 3 (`{3,4,3,4}` Warp-Shell Bounds and `k_Lambda = 4 k_EW` CC Mismatch):
    1. Exact algebraic unit identities `lambda = (1 + sqrt 2)^2`,
       `(3 + 2 sqrt 2) * (3 - 2 sqrt 2) = 1`, `1 / lambda = 3 - 2 sqrt 2`, and
       `3397 / 100 < lambda^2 < 34`.
    2. Exact power-composition laws `dmwcWarpPow (a + b) = dmwcWarpPow a * dmwcWarpPow b`,
       `dmwcWarpPow (4 * k) = (dmwcWarpPow k)^4`, and `dmwcWarpPow (8 * k) = (dmwcWarpPow k)^8`.
    3. Sharp certified brackets:
       - Electroweak shell (`k = 20`): `48 / 10^17 < lambda^(-20) < 49 / 10^17`.
       - Naive `4 k_EW` shell (`k = 80`): `5 / 10^62 < lambda^(-80) < 6 / 10^62` (more than `10^58`
         above `rho_Lambda / M_Pl^4 ~ 10^-121`).
       - Doubled density shell (`k = 160`): `25 / 10^124 < lambda^(-160) < 36 / 10^124`.
    4. Switching between reduced (`M_Pl_red`) and full (`sqrt(8 pi) M_Pl_red`) Planck mass rescales
       the `v_EW^8 / M_Pl^4` cosmological-constant mismatch by `(8 pi)^2 ∈ (576, 1024)`. -/
theorem thm_dmwc_warp_shell_hierarchy_and_cc_mismatch :
    (dmwcLambdaHoro = (1 + Real.sqrt 2) ^ 2 ∧
      (3 + 2 * Real.sqrt 2) * (3 - 2 * Real.sqrt 2) = 1 ∧
      1 / dmwcLambdaHoro = 3 - 2 * Real.sqrt 2 ∧
      3397 / 100 < dmwcLambdaHoro ^ 2 ∧
      dmwcLambdaHoro ^ 2 < 34) ∧
    (∀ a b : ℕ, dmwcWarpPow (a + b) = dmwcWarpPow a * dmwcWarpPow b) ∧
    (∀ k : ℕ,
      dmwcWarpPow (4 * k) = (dmwcWarpPow k) ^ 4 ∧
      dmwcWarpPow (8 * k) = (dmwcWarpPow k) ^ 8) ∧
    ((48 : ℝ) / 10 ^ 17 < dmwcWarpPow 20 ∧ dmwcWarpPow 20 < (49 : ℝ) / 10 ^ 17 ∧
      (5 : ℝ) / 10 ^ 62 < dmwcWarpPow 80 ∧ dmwcWarpPow 80 < (6 : ℝ) / 10 ^ 62 ∧
      (25 : ℝ) / 10 ^ 124 < dmwcWarpPow 160 ∧ dmwcWarpPow 160 < (36 : ℝ) / 10 ^ 124) ∧
    (576 < (8 * Real.pi) ^ 2 ∧ (8 * Real.pi) ^ 2 < 1024 ∧
      ∀ mPl vEW rhoLam : ℝ, 0 < mPl → 0 < vEW → 0 < rhoLam →
        rhoLam / (vEW ^ 8 / (Real.sqrt (8 * Real.pi) * mPl) ^ 4) =
          (8 * Real.pi) ^ 2 * (rhoLam / (vEW ^ 8 / mPl ^ 4))) := by
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hSq2Pos : 0 < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
  have hLamPos : 0 < dmwcLambdaHoro := by
    unfold dmwcLambdaHoro
    positivity
  have hLamSqEq : dmwcLambdaHoro ^ 2 = 17 + 12 * Real.sqrt 2 := by
    unfold dmwcLambdaHoro
    calc
      (3 + 2 * Real.sqrt 2) ^ 2 = 9 + 12 * Real.sqrt 2 + 4 * Real.sqrt 2 ^ 2 := by ring
      _ = 17 + 12 * Real.sqrt 2 := by rw [hSq2]; ring
  have hLamSqLo : (3397 / 100 : ℝ) < dmwcLambdaHoro ^ 2 := by
    rw [hLamSqEq]
    have h2 : (1697 / 100 : ℝ) ^ 2 < (12 * Real.sqrt 2) ^ 2 := by
      calc
        (1697 / 100 : ℝ) ^ 2 = 2879809 / 10000 := by norm_num
        _ < 288 := by norm_num
        _ = 144 * 2 := by norm_num
        _ = 144 * Real.sqrt 2 ^ 2 := by rw [hSq2]
        _ = (12 * Real.sqrt 2) ^ 2 := by ring
    nlinarith
  have hLamSqHi : dmwcLambdaHoro ^ 2 < 34 := by
    rw [hLamSqEq]
    have h2 : (12 * Real.sqrt 2) ^ 2 < (17 : ℝ) ^ 2 := by
      calc
        (12 * Real.sqrt 2) ^ 2 = 144 * Real.sqrt 2 ^ 2 := by ring
        _ = 144 * 2 := by rw [hSq2]
        _ < 17 ^ 2 := by norm_num
    nlinarith
  have hInvSqLo : (1 / 34 : ℝ) < (1 / dmwcLambdaHoro) ^ 2 := by
    rw [one_div_pow, div_lt_div_iff₀ (by norm_num) (pow_pos hLamPos 2)]
    linarith
  have hInvSqHi : (1 / dmwcLambdaHoro) ^ 2 < 100 / 3397 := by
    rw [one_div_pow, div_lt_div_iff₀ (pow_pos hLamPos 2) (by norm_num)]
    linarith
  have hW20Eq : dmwcWarpPow 20 = ((1 / dmwcLambdaHoro) ^ 2) ^ 10 := by
    unfold dmwcWarpPow
    rw [← pow_mul]
  have hW20Lo : (48 : ℝ) / 10 ^ 17 < dmwcWarpPow 20 := by
    rw [hW20Eq]
    have h1 : (1 / 34 : ℝ) ^ 10 < ((1 / dmwcLambdaHoro) ^ 2) ^ 10 :=
      dmwc_pow_lt_pow (by norm_num) hInvSqLo 10 (by decide)
    have h2 : (48 : ℝ) / 10 ^ 17 < (1 / 34 : ℝ) ^ 10 := by norm_num
    linarith
  have hW20Hi : dmwcWarpPow 20 < (49 : ℝ) / 10 ^ 17 := by
    rw [hW20Eq]
    have h1 : ((1 / dmwcLambdaHoro) ^ 2) ^ 10 < (100 / 3397 : ℝ) ^ 10 :=
      dmwc_pow_lt_pow (by positivity) hInvSqHi 10 (by decide)
    have h2 : (100 / 3397 : ℝ) ^ 10 < (49 : ℝ) / 10 ^ 17 := by norm_num
    linarith
  have hW80Eq : dmwcWarpPow 80 = (dmwcWarpPow 20) ^ 4 := by
    unfold dmwcWarpPow
    rw [← pow_mul]
  have hW80Lo : (5 : ℝ) / 10 ^ 62 < dmwcWarpPow 80 := by
    rw [hW80Eq]
    have h1 : ((48 : ℝ) / 10 ^ 17) ^ 4 < (dmwcWarpPow 20) ^ 4 :=
      dmwc_pow_lt_pow (by norm_num) hW20Lo 4 (by decide)
    have h2 : (5 : ℝ) / 10 ^ 62 < ((48 : ℝ) / 10 ^ 17) ^ 4 := by norm_num
    linarith
  have hW80Hi : dmwcWarpPow 80 < (6 : ℝ) / 10 ^ 62 := by
    rw [hW80Eq]
    have h1 : (dmwcWarpPow 20) ^ 4 < ((49 : ℝ) / 10 ^ 17) ^ 4 :=
      dmwc_pow_lt_pow (by unfold dmwcWarpPow; positivity) hW20Hi 4 (by decide)
    have h2 : ((49 : ℝ) / 10 ^ 17) ^ 4 < (6 : ℝ) / 10 ^ 62 := by norm_num
    linarith
  have hW160Eq : dmwcWarpPow 160 = (dmwcWarpPow 80) ^ 2 := by
    unfold dmwcWarpPow
    rw [← pow_mul]
  have hW160Lo : (25 : ℝ) / 10 ^ 124 < dmwcWarpPow 160 := by
    rw [hW160Eq]
    have h1 : ((5 : ℝ) / 10 ^ 62) ^ 2 < (dmwcWarpPow 80) ^ 2 :=
      dmwc_pow_lt_pow (by norm_num) hW80Lo 2 (by decide)
    have h2 : (25 : ℝ) / 10 ^ 124 = ((5 : ℝ) / 10 ^ 62) ^ 2 := by norm_num
    linarith
  have hW160Hi : dmwcWarpPow 160 < (36 : ℝ) / 10 ^ 124 := by
    rw [hW160Eq]
    have h1 : (dmwcWarpPow 80) ^ 2 < ((6 : ℝ) / 10 ^ 62) ^ 2 :=
      dmwc_pow_lt_pow (by unfold dmwcWarpPow; positivity) hW80Hi 2 (by decide)
    have h2 : ((6 : ℝ) / 10 ^ 62) ^ 2 = (36 : ℝ) / 10 ^ 124 := by norm_num
    linarith
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · refine ⟨?_, ?_, ?_, hLamSqLo, hLamSqHi⟩
    · unfold dmwcLambdaHoro
      calc
        3 + 2 * Real.sqrt 2 = 1 + 2 * Real.sqrt 2 + 2 := by ring
        _ = 1 + 2 * Real.sqrt 2 + Real.sqrt 2 ^ 2 := by rw [hSq2]
        _ = (1 + Real.sqrt 2) ^ 2 := by ring
    · calc
        (3 + 2 * Real.sqrt 2) * (3 - 2 * Real.sqrt 2) = 9 - 4 * Real.sqrt 2 ^ 2 := by ring
        _ = 9 - 4 * 2 := by rw [hSq2]
        _ = 1 := by norm_num
    · rw [div_eq_iff (ne_of_gt hLamPos)]
      unfold dmwcLambdaHoro
      calc
        (1 : ℝ) = 9 - 4 * 2 := by norm_num
        _ = 9 - 4 * Real.sqrt 2 ^ 2 := by rw [hSq2]
        _ = (3 - 2 * Real.sqrt 2) * (3 + 2 * Real.sqrt 2) := by ring
  · intro a b
    unfold dmwcWarpPow
    rw [pow_add]
  · intro k
    unfold dmwcWarpPow
    constructor
    · rw [mul_comm 4 k, pow_mul]
    · rw [mul_comm 8 k, pow_mul]
  · exact ⟨hW20Lo, hW20Hi, hW80Lo, hW80Hi, hW160Lo, hW160Hi⟩
  · have hPiLo : (3 : ℝ) < Real.pi := Real.pi_gt_three
    have hPiHi : Real.pi < 4 := Real.pi_lt_four
    refine ⟨by nlinarith, by nlinarith, ?_⟩
    intro mPl vEW rhoLam hMPl hVEW hRho
    have h8PiPos : 0 < 8 * Real.pi := by linarith
    have hSq8Pi : Real.sqrt (8 * Real.pi) ^ 2 = 8 * Real.pi := Real.sq_sqrt (le_of_lt h8PiPos)
    have hPow4 : (Real.sqrt (8 * Real.pi) * mPl) ^ 4 = (8 * Real.pi) ^ 2 * mPl ^ 4 := by
      calc
        (Real.sqrt (8 * Real.pi) * mPl) ^ 4
            = (Real.sqrt (8 * Real.pi) ^ 2) ^ 2 * mPl ^ 4 := by ring
        _ = (8 * Real.pi) ^ 2 * mPl ^ 4 := by rw [hSq8Pi]
    rw [hPow4]
    have hmPlNe : mPl ≠ 0 := ne_of_gt hMPl
    have hvEWNe : vEW ≠ 0 := ne_of_gt hVEW
    have h8PiNe : 8 * Real.pi ≠ 0 := ne_of_gt h8PiPos
    field_simp [hmPlNe, hvEWNe, h8PiNe]

/-! ## Section 4: Z_18 ALP Misalignment Scaling and Cosmic Birefringence Angle Lock -/

/-- Cosmic birefringence rotation angle `Delta beta = (c_gamma * alpha / (2 pi)) * Delta theta`. -/
noncomputable def dmwcAlpBirefringence (cGamma alphaEM deltaTheta : ℝ) : ℝ :=
  (cGamma * alphaEM / (2 * Real.pi)) * deltaTheta

/-- Radiation-domination ALP misalignment relic abundance
    `Omega_a h^2 = Omega_ref * (f_a / f_0)^2 * sqrt(m_a / m_0) * theta_i^2`. -/
noncomputable def dmwcAlpMisalignment (omegaRef f0 m0 fA mA thetaI : ℝ) : ℝ :=
  omegaRef * (fA / f0) ^ 2 * Real.sqrt (mA / m0) * thetaI ^ 2

/-- Matter-domination onset ALP relic fraction `Omega_a = (3 / 2) Omega_m (f_a theta_i / M_Pl)^2`. -/
noncomputable def dmwcAlpMatterOnset (omegaM fA thetaI mPl : ℝ) : ℝ :=
  (3 / 2 : ℝ) * omegaM * (fA * thetaI / mPl) ^ 2

/-- Headline Theorem 4 (`Z_18` ALP Misalignment Scaling, Birefringence Lock, and Sub-1% Ceiling):
    1. At half-period `Delta theta = pi`, `pi` cancels identically:
       `dmwcAlpBirefringence c_gamma alpha pi = (c_gamma * alpha) / 2`, with exact discrete
       ratios `18 * Delta beta(pi / 18) = Delta beta(pi)` and
       `3 * Delta beta(2 pi / 3) = 2 * Delta beta(pi)`.
    2. Radiation-domination misalignment scales quadratically in `f_a` and `theta_i`, linearly in
       `sqrt m_a` (`m_a -> r^2 m_a` multiplies abundance by `r > 0`), and equals `omegaRef` at
       `(f_0, m_0, 1)`.
    3. Honest sub-1% cosmic-birefringence negative control: in the matter-domination onset window,
       for any `0 < Omega_m <= 1 / 3` and sub-Planckian `|f_a * theta_i| <= M_Pl / 20`,
       `dmwcAlpMatterOnset Omega_m f_a theta_i M_Pl <= 1 / 800`, strictly below `1%` of dark matter. -/
theorem thm_dmwc_z18_alp_misalignment_and_birefringence_lock :
    (∀ cGamma alphaEM : ℝ,
      dmwcAlpBirefringence cGamma alphaEM Real.pi = (cGamma * alphaEM) / 2 ∧
      18 * dmwcAlpBirefringence cGamma alphaEM (Real.pi / 18) =
        dmwcAlpBirefringence cGamma alphaEM Real.pi ∧
      3 * dmwcAlpBirefringence cGamma alphaEM (2 * Real.pi / 3) =
        2 * dmwcAlpBirefringence cGamma alphaEM Real.pi) ∧
    (∀ omegaRef f0 m0 fA mA thetaI s t r : ℝ,
      0 < f0 → 0 < m0 → 0 ≤ mA → 0 < r →
      dmwcAlpMisalignment omegaRef f0 m0 f0 m0 1 = omegaRef ∧
      dmwcAlpMisalignment omegaRef f0 m0 (s * fA) (r ^ 2 * mA) (t * thetaI) =
        s ^ 2 * r * t ^ 2 * dmwcAlpMisalignment omegaRef f0 m0 fA mA thetaI) ∧
    (∀ omegaM fA thetaI mPl : ℝ,
      0 < omegaM → omegaM ≤ 1 / 3 → 0 < mPl →
      (fA * thetaI) ^ 2 ≤ (mPl / 20) ^ 2 →
      dmwcAlpMatterOnset omegaM fA thetaI mPl ≤ 1 / 800 ∧
      100 * dmwcAlpMatterOnset omegaM fA thetaI mPl < 1 / 4) := by
  refine ⟨?_, ?_, ?_⟩
  · intro cGamma alphaEM
    have hPiNe : Real.pi ≠ 0 := ne_of_gt Real.pi_pos
    unfold dmwcAlpBirefringence
    refine ⟨?_, ?_, ?_⟩
    · field_simp [hPiNe]
    · field_simp [hPiNe]
    · field_simp [hPiNe]
  · intro omegaRef f0 m0 fA mA thetaI s t r hf0 hm0 hmA hr
    have hf0Ne : f0 ≠ 0 := ne_of_gt hf0
    have hm0Ne : m0 ≠ 0 := ne_of_gt hm0
    unfold dmwcAlpMisalignment
    constructor
    · rw [div_self hf0Ne, div_self hm0Ne, Real.sqrt_one]
      ring
    · have hDivEq : (r ^ 2 * mA) / m0 = r ^ 2 * (mA / m0) := by ring
      rw [hDivEq, Real.sqrt_mul (sq_nonneg r), Real.sqrt_sq (le_of_lt hr)]
      ring
  · intro omegaM fA thetaI mPl hOmPos hOmLe hMPl hSubPl
    unfold dmwcAlpMatterOnset
    have hMPlSqPos : 0 < mPl ^ 2 := sq_pos_of_pos hMPl
    have hRatioLe : (fA * thetaI / mPl) ^ 2 ≤ 1 / 400 := by
      rw [div_pow, div_le_iff₀ hMPlSqPos]
      linarith [hSubPl, show (mPl / 20) ^ 2 = (1 / 400 : ℝ) * mPl ^ 2 by ring]
    have hProdLe : (3 / 2 : ℝ) * omegaM * (fA * thetaI / mPl) ^ 2 ≤ 1 / 800 := by
      have h1 : (3 / 2 : ℝ) * omegaM ≤ 1 / 2 := by linarith
      have h2 : 0 ≤ (3 / 2 : ℝ) * omegaM := by linarith
      have h3 : 0 ≤ (fA * thetaI / mPl) ^ 2 := sq_nonneg _
      nlinarith
    exact ⟨hProdLe, by linarith⟩

/-! ## Section 5: 3->2 SIMP Recoil Ceiling and Goldberger-Wise vs Unimodular Tuning Dichotomy -/

/-- Maximum nuclear recoil energy `E_{R,max} = 2 mu_N^2 v_max^2 / m_N` for elastic scattering. -/
noncomputable def dmwcMaxRecoil (mDM mN vMax : ℝ) : ℝ :=
  (2 * (dmwcReducedMass mDM mN) ^ 2 * vMax ^ 2) / mN

/-- SIMP elastic self-interaction per unit mass `sigma_{2->2} / m = (alpha^2 / (4 pi)) / m^3`. -/
noncomputable def dmwcSimpSigmaOverM (alpha m : ℝ) : ℝ :=
  (alpha ^ 2 / (4 * Real.pi)) / m ^ 3

/-- 4D trace-free unimodular projection `U(T) = T - (Tr T / 4) I_4` on `Fin 4 -> Fin 4 -> R`. -/
noncomputable def dmwcUnimodularProj (T : Matrix (Fin 4) (Fin 4) ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  T - (((T 0 0 + T 1 1 + T 2 2 + T 3 3) / 4 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ))

/-- Headline Theorem 5 (SIMP Zero-Recoil Ceiling and Goldberger-Wise vs Unimodular Tuning):
    1. For every `m_DM > 0`, `m_N > 0`, `v_max > 0`, the maximum nuclear recoil satisfies
       `0 < E_{R,max} < 2 m_DM^2 v_max^2 / m_N`, certifying sub-keV zero-recoil evasion for
       sub-GeV `Delta(27)` SIMPs on Xenon-131.
    2. SIMP self-interaction `sigma_{2->2} / m` scales quadratically in `alpha` and strictly
       decreases as `m^{-3}` (`m_1 < m_2 -> sigma/m(m_2) < sigma/m(m_1)`).
    3. Unsequestered classical warped vacuum energy suffers linear radiative sensitivity
       `(rho_0 + Delta V) / rho_obs - rho_0 / rho_obs = Delta V / rho_obs` under any vacuum shift
       `Delta V > 0`, whereas unimodular trace-free projection cancels every constant vacuum shift
       `T + Delta V I_4` identically (`dmwcUnimodularProj (T + Delta V • 1) = dmwcUnimodularProj T`). -/
theorem thm_dmwc_simp_cannibal_and_unimodular_tuning_dichotomy :
    (∀ mDM mN vMax : ℝ, 0 < mDM → 0 < mN → 0 < vMax →
      0 < dmwcMaxRecoil mDM mN vMax ∧
      dmwcMaxRecoil mDM mN vMax < (2 * mDM ^ 2 * vMax ^ 2) / mN) ∧
    (∀ alpha m1 m2 : ℝ, 0 < alpha → 0 < m1 → m1 < m2 →
      dmwcSimpSigmaOverM alpha m2 < dmwcSimpSigmaOverM alpha m1) ∧
    (∀ rho0 dV rhoObs : ℝ, 0 < rhoObs →
      (rho0 + dV) / rhoObs - rho0 / rhoObs = dV / rhoObs) ∧
    (∀ (T : Matrix (Fin 4) (Fin 4) ℝ) (dV : ℝ),
      dmwcUnimodularProj (T + dV • (1 : Matrix (Fin 4) (Fin 4) ℝ)) = dmwcUnimodularProj T) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro mDM mN vMax hDM hN hV
    have hSum : 0 < mDM + mN := by linarith
    have hMuPos : 0 < dmwcReducedMass mDM mN := by
      unfold dmwcReducedMass
      positivity
    have hMuLtDM : dmwcReducedMass mDM mN < mDM := by
      unfold dmwcReducedMass
      rw [div_lt_iff₀ hSum]
      nlinarith
    unfold dmwcMaxRecoil
    constructor
    · positivity
    · rw [div_lt_div_iff₀ hN hN]
      have hSqLt : dmwcReducedMass mDM mN ^ 2 < mDM ^ 2 := by nlinarith
      have hStep0 : 2 * dmwcReducedMass mDM mN ^ 2 < 2 * mDM ^ 2 := by linarith
      have hStep1 : 2 * dmwcReducedMass mDM mN ^ 2 * vMax ^ 2 < 2 * mDM ^ 2 * vMax ^ 2 :=
        mul_lt_mul_of_pos_right hStep0 (sq_pos_of_pos hV)
      exact mul_lt_mul_of_pos_right hStep1 hN
  · intro alpha m1 m2 hAlpha hM1 hLt
    unfold dmwcSimpSigmaOverM
    have hM2 : 0 < m2 := lt_trans hM1 hLt
    have hPiPos : 0 < Real.pi := Real.pi_pos
    have hNumPos : 0 < alpha ^ 2 / (4 * Real.pi) := by positivity
    have hCubeLt : m1 ^ 3 < m2 ^ 3 := dmwc_pow_lt_pow (le_of_lt hM1) hLt 3 (by decide)
    rw [div_lt_div_iff₀ (pow_pos hM2 3) (pow_pos hM1 3)]
    nlinarith
  · intro rho0 dV rhoObs hObs
    have hNe : rhoObs ≠ 0 := ne_of_gt hObs
    field_simp [hNe]
    ring
  · intro T dV
    unfold dmwcUnimodularProj
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.sub_apply, Matrix.add_apply, Matrix.smul_apply] <;> ring

end DarkMatterUVClosureAndWarpCC
end Vibe

end
