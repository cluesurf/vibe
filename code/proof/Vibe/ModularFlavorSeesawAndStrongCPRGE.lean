module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Notation
public import Vibe.Base.LinearAlgebra
public import Vibe.Base.RealAnalysis
public import Vibe.DiscreteFlavorCouplingsAndStrongCP
public import Vibe.ModularFlavorHiggs

import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Comp
import Mathlib.Analysis.Calculus.Deriv.Inv
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.Real.Pi.Bounds
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Modular Flavor Stabilization, Type-I Seesaw RGE, and Strong-CP Survival

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module establishing six machine-checked
headline theorems linking `SL(2, Z)` modular stabilization and the charged-fermion hierarchy
structural wall, modular supergravity potential nonnegativity and symmetry-forced fixed-point
stationarity, monotonic Weinberg operator RGE scaling with inverted-ordering `|m_bb|` and
`sum m_nu` floors versus Dirac vanishing, `4 x 4` block-triangular Nelson-Barr determinant reality
versus non-triangular `O(1)` breakdown and Dine-Draper radiative ceilings, `Z_18` Peccei-Quinn
axion quality versus `Z_5` failure and `n2EDM` dipole mapping, and the honest scope boundary
separating structural algebraic laws from open UV inputs.

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, zero placeholders, zero custom
  postulates, zero kernel-bypass tactics, zero classical-open imports):**
  1. **`Vibe.ModularFlavorSeesawAndStrongCPRGE.thm_mfs_sl2z_fixed_point_zeros_and_hierarchy_wall`**:
     Proves exact `S` and `ST` elliptic fixed-point identities `(-1) / i = i` and
     `(-1) / (omega + 1) = omega`, exact modular weight vanishing `f(i) = 0` for all
     `k = 4 m + 2` (covering `E_2^*(i) = E_6(i) = 0`) and `f(omega) = 0` for all `k = 6 m + 4`
     and `k = 6 m + 2` (covering `E_4(omega) = E_2^*(omega) = 0`), and conditional hierarchy bounds
     showing that any Yukawa window meeting the Tier-B numerical smooth-pocket premise
     `c_hi / c_lo <= 1000` satisfies `y_max / y_min < 338000`, whereas a near-`omega` displacement
     `eps <= 14/1000` gives `1 / eps^3 > 338000` and the `{3,4,3,4}` warp gives `1 / r^8 > 338000`.
  2. **`Vibe.ModularFlavorSeesawAndStrongCPRGE.thm_mfs_modular_potential_nonneg_and_fixed_point_stationarity`**:
     Proves exact nonnegativity and `H = 0` vanishing of the no-scale and factorized CFIQL
     modular potentials, exact relation to the supergravity potential `V_SUGRA`, exact 1D
     `HasDerivAt` reflection stationarity (`f(-t) = f(t)` forces `f'(0) = 0`), exact Mathlib
     `HasDerivAt` Jacobians of the real Mobius maps `S` at `i = (0, 1)` and `ST` at
     `omega = (-1/2, sqrt(3)/2)`, and exact fixed-point gradient vanishing `grad V = 0` forced
     by `SL(2, Z)` invariance (`det(J_S^T - I) = 4`, `det(J_ST^T - I) = 3`).
  3. **`Vibe.ModularFlavorSeesawAndStrongCPRGE.thm_mfs_seesaw_rge_mass_sum_and_mbb_bounds`**:
     Proves exact monotonic downward scaling `0 < r_RGE < 1`, strict RG-span antitonicity,
     semigroup composition, and exact positive homogeneity of `|m_bb|` under Weinberg operator
     RGE evolution, paired with the all-phase Inverted Ordering Majorana floor `|m_bb| > 17 meV`
     for all `m_3 >= 0` (sharpened to `|m_bb| > 18.1 meV` at `m_3 = 0`), universal IO mass-sum
     floor `sum m_nu > 98 meV` versus NO minimal sum in `(58, 60) meV`, and exact Dirac
     separation `|m_bb|_Dirac = 0`.
  4. **`Vibe.ModularFlavorSeesawAndStrongCPRGE.thm_mfs_nelson_barr_tree_zero_and_radiative_ceiling`**:
     Proves exact `4 x 4` block-triangular Nelson-Barr real-determinant vanishing
     `(det M_NB).im = 0` for all real `(A, D)` and arbitrary complex `B`, contrasted against an
     explicit non-triangular `4 x 4` complex mixing witness with `Im(det M) = -1` and
     `Im(det)^2 / |det|^2 = 1 / 2 > 1 / 100`, together with the combined 1-loop plus 2-loop
     Dine-Draper / Valenti-Vecchi radiative ceiling `Delta theta_1L + Delta theta_2L < 10^{-10}`
     across the sequestered coupling window (`lambda_HS <= 10^{-4}`, `g_NB <= 10^{-2}`) and an
     explicit unsequestered violation lower bound exceeding `10^{-10}`.
  5. **`Vibe.ModularFlavorSeesawAndStrongCPRGE.thm_mfs_z18_axion_quality_vs_z5_failure`**:
     Proves exact `Z_18` Planck-suppressed Peccei-Quinn quality clearance `< 10^{-54}` under
     reduced Planck mass `M_P = 2.435 x 10^{18} GeV` and `< 10^{-64}` under full Planck mass
     `M_Pl = 1.22089 x 10^{19} GeV` at `f_a = 10^{11} GeV`, contrasted with `Z_5` breakdown
     (`> 10^{40}`), paired with the exact neutron EDM mapping
     `|d_n| = 1.5 x 10^{-16} |theta_bar| e cm` and the exact `n2EDM` `10^{-27} e cm` threshold
     equivalence `theta_bar < 2 / (3 x 10^{11})`.
  6. **`Vibe.ModularFlavorSeesawAndStrongCPRGE.thm_mfs_flavor_seesaw_strongcp_honest_boundary`**:
     Synthesizes the Tier A results while formally proving explicit underdetermination witnesses
     showing that UV modulus potential selection `tau_*`, the absolute seesaw scale `M_R`, and
     dynamical scalar-portal sequestering `(lambda_HS, g_NB)` remain outside unmodified bare `U`.

- **Tier B (Deterministic Pure-Rust Engine and Standalone TypeScript Verifier):**
  High-precision `q`-series modular forms (`eta, E_2^*, E_4, E_6, j`, weight-2/4 `A_4` and `S_4`
  multiplets), CFIQL supergravity and no-scale stabilization across the fundamental domain,
  seeded SplitMix64 1,000-draw `O(1)` Yukawa null ensemble and flat-potential drift control,
  coupled `A_4`/`S_4` Type-I seesaw + Weinberg operator RK4 RGE (`M_R = 10^{13} GeV -> M_Z`),
  and 16-decade 2-loop SM + Nelson-Barr VLQ + scalar-portal RK4 RGE (`M_Pl -> M_NB -> M_Z`) plus
  `Z_18` axion falsification bands live in `code/compute/physics/modular-flavor-seesaw-strongcp-rust/`
  and are independently verified in `test/verify/modular-flavor-seesaw-strongcp.ts`.

- **Tier C (Explicitly Open UV Inputs):**
  Unique dynamical selection of the UV modular superpotential polynomial `P(j)`, derivation of the
  absolute right-handed neutrino scale `M_R`, and dynamical sequestering of `(lambda_HS, g_NB)`
  directly from unmodified bare `U` remain explicitly open.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace ModularFlavorSeesawAndStrongCPRGE

open scoped Matrix
open Vibe.ModularFlavorHiggs
open Vibe.DiscreteFlavorCouplingsAndStrongCP

/-! ## Section 1: `SL(2, Z)` Fixed Points, Modular Weight Vanishing, and Hierarchy Structural Wall -/

private theorem mfs_omega_props :
    mlOmegaC ^ 2 + mlOmegaC + 1 = 0 ∧
    mlOmegaC ^ 3 = 1 ∧
    (mlOmegaC + 1) ^ 2 = mlOmegaC ∧
    (mlOmegaC + 1) ^ 3 = -1 ∧
    (mlOmegaC + 1) ^ 4 = mlOmegaC ^ 2 ∧
    (mlOmegaC + 1) ^ 6 = 1 ∧
    mlOmegaC ≠ 1 ∧
    mlOmegaC ^ 2 ≠ 1 := by
  have hOm := thm_mf_eisenstein_modular_fixed_point.2.1
  have hQuad : mlOmegaC ^ 2 + mlOmegaC + 1 = 0 := hOm.1
  have hCube : mlOmegaC ^ 3 = 1 := hOm.2.1
  have hAddEq : mlOmegaC + 1 = -(mlOmegaC ^ 2) := by linear_combination hQuad
  have hPow2 : (mlOmegaC + 1) ^ 2 = mlOmegaC := by
    rw [hAddEq]
    calc (-(mlOmegaC ^ 2)) ^ 2 = mlOmegaC ^ 3 * mlOmegaC := by ring
      _ = 1 * mlOmegaC := by rw [hCube]
      _ = mlOmegaC := one_mul _
  have hPow3 : (mlOmegaC + 1) ^ 3 = -1 := by
    rw [hAddEq]
    calc (-(mlOmegaC ^ 2)) ^ 3 = -(mlOmegaC ^ 3 * mlOmegaC ^ 3) := by ring
      _ = -(1 * 1) := by rw [hCube]
      _ = -1 := by ring
  have hPow4 : (mlOmegaC + 1) ^ 4 = mlOmegaC ^ 2 := by
    calc (mlOmegaC + 1) ^ 4 = ((mlOmegaC + 1) ^ 2) ^ 2 := by ring
      _ = mlOmegaC ^ 2 := by rw [hPow2]
  have hPow6 : (mlOmegaC + 1) ^ 6 = 1 := by
    calc (mlOmegaC + 1) ^ 6 = ((mlOmegaC + 1) ^ 3) ^ 2 := by ring
      _ = (-1 : ℂ) ^ 2 := by rw [hPow3]
      _ = 1 := by ring
  have hNe1 : mlOmegaC ≠ 1 := by
    intro h1
    rw [h1] at hQuad
    norm_num at hQuad
  have hSqNe1 : mlOmegaC ^ 2 ≠ 1 := by
    intro h2
    have hEq : mlOmegaC = 1 := by
      calc mlOmegaC = mlOmegaC ^ 2 * mlOmegaC := by rw [h2, one_mul]
        _ = mlOmegaC ^ 3 := by ring
        _ = 1 := hCube
    exact hNe1 hEq
  exact ⟨hQuad, hCube, hPow2, hPow3, hPow4, hPow6, hNe1, hSqNe1⟩

private theorem mfs_I_pow_four_mul_add_two (m : ℕ) :
    Complex.I ^ (4 * m + 2) = -1 := by
  rw [pow_add, pow_mul]
  have hI2 : Complex.I ^ 2 = -1 := by
    rw [pow_two, Complex.I_mul_I]
  have hI4 : Complex.I ^ 4 = 1 := by
    calc Complex.I ^ 4 = (Complex.I ^ 2) ^ 2 := by ring
      _ = (-1 : ℂ) ^ 2 := by rw [hI2]
      _ = 1 := by ring
  rw [hI4, one_pow, one_mul, hI2]

private theorem mfs_omega_plus_one_pow_six_mul_add_four (m : ℕ) :
    (mlOmegaC + 1) ^ (6 * m + 4) = mlOmegaC ^ 2 := by
  rcases mfs_omega_props with ⟨_, _, _, _, hPow4, hPow6, _, _⟩
  rw [pow_add, pow_mul, hPow6, one_pow, one_mul, hPow4]

private theorem mfs_omega_plus_one_pow_six_mul_add_two (m : ℕ) :
    (mlOmegaC + 1) ^ (6 * m + 2) = mlOmegaC := by
  rcases mfs_omega_props with ⟨_, _, hPow2, _, _, hPow6, _, _⟩
  rw [pow_add, pow_mul, hPow6, one_pow, one_mul, hPow2]

/-- Headline Theorem 1 (`SL(2, Z)` Elliptic Fixed-Point Vanishing and Charged-Fermion Hierarchy Wall):
    1. Exact elliptic fixed points `(-1) / i = i` and `(-1) / (omega + 1) = omega` with
       `omega^2 + omega + 1 = 0`, `omega^3 = 1`, `(omega + 1)^3 = -1`, and `(omega + 1)^6 = 1`.
    2. Exact modular-weight vanishing forced by elliptic stabilizers:
       - at `tau = i`, every weight `k = 4 m + 2` (`k = 2 mod 4`, covering `E_2^*` and `E_6`)
         satisfies `i^k = -1`, forcing `i^k * z = z -> z = 0`,
       - at `tau = omega`, every weight `k = 6 m + 4` (`k = 4 mod 6`, covering `E_4`) and
         `k = 6 m + 2` (`k = 2 mod 6`, covering `E_2^*`) forces `(omega + 1)^k * z = z -> z = 0`.
    3. Charged-fermion hierarchy structural wall (conditional on Tier-B smooth-pocket premise):
       - given the Tier-B numerical premise `c_hi / c_lo <= 1000` verified over stabilized smooth
         `O(1)` modular Yukawa windows (this premise is audited numerically in Rust rather than
         proved as a Lean modular-form bound), any `[y_min, y_max] subset [c_lo, c_hi]` satisfies
         `y_max / y_min < 338000` (falling strictly short of `m_t / m_e`),
       - in contrast, a controlled near-`omega` displacement `0 < eps <= 14 / 1000` gives
         `338000 < 1 / eps^3`, and the `{3,4,3,4}` warp step `r = 3 - 2 sqrt(2)` gives
         `r^7 < 1 / 200000` and `338000 < 1 / r^8`. -/
theorem thm_mfs_sl2z_fixed_point_zeros_and_hierarchy_wall :
    (((-1 : ℂ) / Complex.I = Complex.I) ∧
      ((-1 : ℂ) / (mlOmegaC + 1) = mlOmegaC) ∧
      mlOmegaC ^ 2 + mlOmegaC + 1 = 0 ∧
      mlOmegaC ^ 3 = 1 ∧
      (mlOmegaC + 1) ^ 3 = -1 ∧
      (mlOmegaC + 1) ^ 6 = 1) ∧
    ((∀ (m : ℕ) (z : ℂ), Complex.I ^ (4 * m + 2) * z = z → z = 0) ∧
      (∀ (m : ℕ) (z : ℂ), (mlOmegaC + 1) ^ (6 * m + 4) * z = z → z = 0) ∧
      (∀ (m : ℕ) (z : ℂ), (mlOmegaC + 1) ^ (6 * m + 2) * z = z → z = 0)) ∧
    ((∀ cLo cHi yMin yMax : ℝ, 0 < cLo → cLo ≤ yMin → yMax ≤ cHi → cHi ≤ 1000 * cLo →
        yMax / yMin < (338000 : ℝ)) ∧
      (∀ eps : ℝ, 0 < eps → eps ≤ (14 / 1000 : ℝ) →
        (338000 : ℝ) < 1 / eps ^ 3) ∧
      (dfcGeoStep ^ 7 < (1 / 200000 : ℝ) ∧
        (338000 : ℝ) < 1 / dfcGeoStep ^ 8)) := by
  have hOm := thm_mf_eisenstein_modular_fixed_point.2.1
  rcases mfs_omega_props with ⟨hQuad, hCube, _, hPow3, _, hPow6, hNe1, hSqNe1⟩
  rcases thm_dfc_discrete_flavor_geodesic_hierarchy_bound.1 with
    ⟨_, _, hStepGt, hStepLt, hPow7, _⟩
  refine ⟨⟨hOm.2.2.2.2.2, hOm.2.2.2.2.1, hQuad, hCube, hPow3, hPow6⟩, ⟨?_, ?_, ?_⟩, ⟨?_, ?_, ?_⟩⟩
  · intro m z hz
    rw [mfs_I_pow_four_mul_add_two m] at hz
    have h2 : (2 : ℂ) * z = 0 := by linear_combination -hz
    rcases mul_eq_zero.mp h2 with hTwo | hz0
    · norm_num at hTwo
    · exact hz0
  · intro m z hz
    rw [mfs_omega_plus_one_pow_six_mul_add_four m] at hz
    have hFac : (mlOmegaC ^ 2 - 1) * z = 0 := by linear_combination hz
    have hNe : mlOmegaC ^ 2 - 1 ≠ 0 := sub_ne_zero.mpr hSqNe1
    exact (mul_eq_zero.mp hFac).resolve_left hNe
  · intro m z hz
    rw [mfs_omega_plus_one_pow_six_mul_add_two m] at hz
    have hFac : (mlOmegaC - 1) * z = 0 := by linear_combination hz
    have hNe : mlOmegaC - 1 ≠ 0 := sub_ne_zero.mpr hNe1
    exact (mul_eq_zero.mp hFac).resolve_left hNe
  · intro cLo cHi yMin yMax hcLo hyMin hyMax hRatio
    have hyMinPos : 0 < yMin := lt_of_lt_of_le hcLo hyMin
    rw [div_lt_iff₀ hyMinPos]
    nlinarith
  · intro eps hEps hLe
    have hEps3Pos : 0 < eps ^ 3 := pow_pos hEps 3
    have hCubeLe : eps ^ 3 ≤ (14 / 1000 : ℝ) ^ 3 :=
      Vibe.Base.LA.pow_mono_base_real (le_of_lt hEps) hLe 3
    rw [lt_div_iff₀ hEps3Pos]
    have hNum : (338000 : ℝ) * (14 / 1000 : ℝ) ^ 3 < 1 := by norm_num
    nlinarith
  · have hStepPos : 0 < dfcGeoStep := by linarith
    have hPow8Pos : 0 < dfcGeoStep ^ 8 := pow_pos hStepPos 8
    have hPow8Lt : dfcGeoStep ^ 8 < (1 / 5 : ℝ) ^ 8 :=
      Vibe.Base.LA.pow_lt_pow_of_lt_real (le_of_lt hStepPos) hStepLt (by decide)
    refine ⟨hPow7, ?_⟩
    rw [lt_div_iff₀ hPow8Pos]
    have hNum : (338000 : ℝ) * (1 / 5 : ℝ) ^ 8 < 1 := by norm_num
    nlinarith

/-! ## Section 2: Modular Potential Nonnegativity and `SL(2, Z)` Fixed-Point Stationarity -/

/-- Factorized positive-definite no-scale modular potential
    `V_fac = (2 Im tau)^{-3} |eta|^{-12} |H|^2 ((2 Im tau)^2 / 3) |D_tau ln H|^2`. -/
noncomputable def mfsModularPotential (imTau etaAbs : ℝ) (H covLog : ℂ) : ℝ :=
  (Complex.normSq H * (((2 * imTau) ^ 2 / 3) * Complex.normSq covLog)) /
    ((2 * imTau) ^ 3 * etaAbs ^ 12)

/-- Nonsingular no-scale modular potential
    `V_NS = (2 Im tau)^{-3} |eta|^{-12} ((2 Im tau)^2 / 3) |D_tau H|^2`. -/
noncomputable def mfsModularPotentialNoScale (imTau etaAbs : ℝ) (DH : ℂ) : ℝ :=
  (((2 * imTau) ^ 2 / 3) * Complex.normSq DH) / ((2 * imTau) ^ 3 * etaAbs ^ 12)

/-- Canonical CFIQL supergravity modular potential
    `V_SUGRA = (2 Im tau)^{-3} |eta|^{-12} (((2 Im tau)^2 / 3) |D_tau H|^2 - 3 |H|^2)`. -/
noncomputable def mfsModularPotentialSugra (imTau etaAbs : ℝ) (H DH : ℂ) : ℝ :=
  ((((2 * imTau) ^ 2 / 3) * Complex.normSq DH) - 3 * Complex.normSq H) /
    ((2 * imTau) ^ 3 * etaAbs ^ 12)

/-- Real-coordinate Mobius inversion `S(x + i y) = -1 / (x + i y)` on the upper half plane. -/
noncomputable def mfsMobiusS (x y : ℝ) : ℝ × ℝ :=
  (-x / (x ^ 2 + y ^ 2), y / (x ^ 2 + y ^ 2))

/-- Real-coordinate Mobius elliptic order-3 map `ST(x + i y) = -1 / (x + 1 + i y)`. -/
noncomputable def mfsMobiusST (x y : ℝ) : ℝ × ℝ :=
  (-(x + 1) / ((x + 1) ^ 2 + y ^ 2), y / ((x + 1) ^ 2 + y ^ 2))

/-- Exact real `2 x 2` Jacobian of `S` at `tau = i = (0, 1)`. -/
def mfsJacS : Matrix (Fin 2) (Fin 2) ℝ :=
  !![-1, 0;
      0, -1]

/-- Exact real `2 x 2` Jacobian of `ST` at `tau = omega = (-1/2, sqrt(3)/2)`. -/
noncomputable def mfsJacST : Matrix (Fin 2) (Fin 2) ℝ :=
  !![-(1 / 2 : ℝ), Real.sqrt 3 / 2;
     -(Real.sqrt 3 / 2), -(1 / 2 : ℝ)]

private theorem mfs_even_deriv_zero (f : ℝ → ℝ) (d : ℝ)
    (hEven : ∀ t : ℝ, f (-t) = f t) (hD : HasDerivAt f d 0) : d = 0 := by
  have hNeg : HasDerivAt (fun t : ℝ => -t) (-1) (0 : ℝ) := by
    have h0 := (hasDerivAt_id' (0 : ℝ)).neg
    have hEq : (-(fun x : ℝ => x)) = (fun x : ℝ => -x) := by
      funext x
      rfl
    rw [hEq] at h0
    exact h0
  have hD0 : HasDerivAt f d (-(0 : ℝ)) := by
    simpa only [neg_zero] using hD
  have hComp : HasDerivAt (f ∘ fun t : ℝ => -t) (d * (-1)) (0 : ℝ) := hD0.comp (0 : ℝ) hNeg
  have hFn : (f ∘ fun t : ℝ => -t) = f := by
    funext t
    exact hEven t
  rw [hFn] at hComp
  have hEq : d * (-1) = d := hComp.deriv.symm.trans hD.deriv
  linarith

private theorem mfs_mobiusS_derivs :
    mfsMobiusS 0 1 = (0, 1) ∧
    HasDerivAt (fun t : ℝ => (mfsMobiusS t 1).1) (mfsJacS 0 0) 0 ∧
    HasDerivAt (fun t : ℝ => (mfsMobiusS t 1).2) (mfsJacS 1 0) 0 ∧
    HasDerivAt (fun t : ℝ => (mfsMobiusS 0 (1 + t)).1) (mfsJacS 0 1) 0 ∧
    HasDerivAt (fun t : ℝ => (mfsMobiusS 0 (1 + t)).2) (mfsJacS 1 1) 0 := by
  have hFix : mfsMobiusS 0 1 = (0, 1) := by
    unfold mfsMobiusS
    norm_num
  have hId0 : HasDerivAt (fun t : ℝ => t) 1 (0 : ℝ) := hasDerivAt_id' (0 : ℝ)
  have hDenX : HasDerivAt (fun t : ℝ => t ^ 2 + (1 : ℝ) ^ 2) 0 (0 : ℝ) := by
    have h := (hasDerivAt_pow 2 (0 : ℝ)).fun_add (hasDerivAt_const (0 : ℝ) ((1 : ℝ) ^ 2))
    refine h.congr_deriv ?_
    norm_num
  have hNegId : HasDerivAt (fun t : ℝ => -t) (-1) (0 : ℝ) := by
    have h0 := hId0.neg
    have hEq : (-(fun x : ℝ => x)) = (fun x : ℝ => -x) := by
      funext x
      rfl
    rw [hEq] at h0
    exact h0
  have hSx1 : HasDerivAt (fun t : ℝ => (mfsMobiusS t 1).1) (mfsJacS 0 0) 0 := by
    have h := hNegId.fun_div hDenX (by norm_num : (0 : ℝ) ^ 2 + 1 ^ 2 ≠ 0)
    refine h.congr_deriv ?_
    simp [mfsJacS]
  have hSx2 : HasDerivAt (fun t : ℝ => (mfsMobiusS t 1).2) (mfsJacS 1 0) 0 := by
    have h := (hasDerivAt_const (0 : ℝ) (1 : ℝ)).fun_div hDenX (by norm_num : (0 : ℝ) ^ 2 + 1 ^ 2 ≠ 0)
    refine h.congr_deriv ?_
    simp [mfsJacS]
  have hLinY : HasDerivAt (fun t : ℝ => (1 : ℝ) + t) 1 (0 : ℝ) := by
    have h := (hasDerivAt_const (0 : ℝ) (1 : ℝ)).fun_add hId0
    refine h.congr_deriv ?_
    norm_num
  have hDenY : HasDerivAt (fun t : ℝ => (0 : ℝ) ^ 2 + (1 + t) ^ 2) 2 (0 : ℝ) := by
    have hSq := hLinY.pow 2
    have h := (hasDerivAt_const (0 : ℝ) ((0 : ℝ) ^ 2)).fun_add hSq
    refine h.congr_deriv ?_
    simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]
    norm_num
  have hSy1 : HasDerivAt (fun t : ℝ => (mfsMobiusS 0 (1 + t)).1) (mfsJacS 0 1) 0 := by
    have h := (hasDerivAt_const (0 : ℝ) (-(0 : ℝ))).fun_div hDenY
      (by norm_num : (0 : ℝ) ^ 2 + (1 + 0) ^ 2 ≠ 0)
    refine h.congr_deriv ?_
    simp [mfsJacS]
  have hSy2 : HasDerivAt (fun t : ℝ => (mfsMobiusS 0 (1 + t)).2) (mfsJacS 1 1) 0 := by
    have h := hLinY.fun_div hDenY (by norm_num : (0 : ℝ) ^ 2 + (1 + 0) ^ 2 ≠ 0)
    refine h.congr_deriv ?_
    simp [mfsJacS]
    norm_num
  exact ⟨hFix, hSx1, hSx2, hSy1, hSy2⟩

private theorem mfs_mobiusST_derivs :
    mfsMobiusST (-(1 / 2 : ℝ)) (Real.sqrt 3 / 2) = (-(1 / 2 : ℝ), Real.sqrt 3 / 2) ∧
    HasDerivAt (fun t : ℝ => (mfsMobiusST (-(1 / 2 : ℝ) + t) (Real.sqrt 3 / 2)).1)
      (mfsJacST 0 0) 0 ∧
    HasDerivAt (fun t : ℝ => (mfsMobiusST (-(1 / 2 : ℝ) + t) (Real.sqrt 3 / 2)).2)
      (mfsJacST 1 0) 0 ∧
    HasDerivAt (fun t : ℝ => (mfsMobiusST (-(1 / 2 : ℝ)) (Real.sqrt 3 / 2 + t)).1)
      (mfsJacST 0 1) 0 ∧
    HasDerivAt (fun t : ℝ => (mfsMobiusST (-(1 / 2 : ℝ)) (Real.sqrt 3 / 2 + t)).2)
      (mfsJacST 1 1) 0 := by
  have hSq3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hDen0 : (-(1 / 2 : ℝ) + 1) ^ 2 + (Real.sqrt 3 / 2) ^ 2 = 1 := by
    rw [div_pow, hSq3]
    norm_num
  have hDenX0 : (-(1 / 2 : ℝ) + 0 + 1) ^ 2 + (Real.sqrt 3 / 2) ^ 2 = 1 := by
    rw [div_pow, hSq3]
    norm_num
  have hDenY0 : (-(1 / 2 : ℝ) + 1) ^ 2 + (Real.sqrt 3 / 2 + 0) ^ 2 = 1 := by
    rw [add_zero, div_pow, hSq3]
    norm_num
  have hFix : mfsMobiusST (-(1 / 2 : ℝ)) (Real.sqrt 3 / 2) = (-(1 / 2 : ℝ), Real.sqrt 3 / 2) := by
    unfold mfsMobiusST
    rw [hDen0, div_one, div_one]
    congr 1
    norm_num
  have hId0 : HasDerivAt (fun t : ℝ => t) 1 (0 : ℝ) := hasDerivAt_id' (0 : ℝ)
  have hXp1 : HasDerivAt (fun t : ℝ => -(1 / 2 : ℝ) + t + 1) 1 (0 : ℝ) := by
    have h1 := (hasDerivAt_const (0 : ℝ) (-(1 / 2 : ℝ))).fun_add hId0
    have h2 := h1.fun_add (hasDerivAt_const (0 : ℝ) (1 : ℝ))
    refine h2.congr_deriv ?_
    norm_num
  have hNegXp1 : HasDerivAt (fun t : ℝ => -(-(1 / 2 : ℝ) + t + 1)) (-1) (0 : ℝ) := by
    have h0 := hXp1.neg
    have hEq : (-(fun t : ℝ => -(1 / 2 : ℝ) + t + 1)) = (fun t : ℝ => -(-(1 / 2 : ℝ) + t + 1)) := by
      funext t
      rfl
    rw [hEq] at h0
    exact h0
  have hDenX : HasDerivAt (fun t : ℝ => (-(1 / 2 : ℝ) + t + 1) ^ 2 + (Real.sqrt 3 / 2) ^ 2) 1 (0 : ℝ) := by
    have hSq := hXp1.pow 2
    have h := hSq.fun_add (hasDerivAt_const (0 : ℝ) ((Real.sqrt 3 / 2) ^ 2))
    refine h.congr_deriv ?_
    simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]
    norm_num
  have hSTx1 :
      HasDerivAt (fun t : ℝ => (mfsMobiusST (-(1 / 2 : ℝ) + t) (Real.sqrt 3 / 2)).1)
        (mfsJacST 0 0) 0 := by
    have h := hNegXp1.fun_div hDenX (by rw [hDenX0]; norm_num)
    refine h.congr_deriv ?_
    rw [hDenX0]
    simp [mfsJacST]
  have hSTx2 :
      HasDerivAt (fun t : ℝ => (mfsMobiusST (-(1 / 2 : ℝ) + t) (Real.sqrt 3 / 2)).2)
        (mfsJacST 1 0) 0 := by
    have h := (hasDerivAt_const (0 : ℝ) (Real.sqrt 3 / 2)).fun_div hDenX (by rw [hDenX0]; norm_num)
    refine h.congr_deriv ?_
    rw [hDenX0]
    simp [mfsJacST]
  have hYt : HasDerivAt (fun t : ℝ => Real.sqrt 3 / 2 + t) 1 (0 : ℝ) := by
    have h := (hasDerivAt_const (0 : ℝ) (Real.sqrt 3 / 2)).fun_add hId0
    refine h.congr_deriv ?_
    norm_num
  have hDenY :
      HasDerivAt (fun t : ℝ => (-(1 / 2 : ℝ) + 1) ^ 2 + (Real.sqrt 3 / 2 + t) ^ 2)
        (Real.sqrt 3) (0 : ℝ) := by
    have hSq := hYt.pow 2
    have h := (hasDerivAt_const (0 : ℝ) ((-(1 / 2 : ℝ) + 1) ^ 2)).fun_add hSq
    refine h.congr_deriv ?_
    simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]
    ring
  have hSTy1 :
      HasDerivAt (fun t : ℝ => (mfsMobiusST (-(1 / 2 : ℝ)) (Real.sqrt 3 / 2 + t)).1)
        (mfsJacST 0 1) 0 := by
    have h := (hasDerivAt_const (0 : ℝ) (-(-(1 / 2 : ℝ) + 1))).fun_div hDenY
      (by rw [hDenY0]; norm_num)
    refine h.congr_deriv ?_
    rw [hDenY0]
    simp [mfsJacST]
    ring
  have hSTy2 :
      HasDerivAt (fun t : ℝ => (mfsMobiusST (-(1 / 2 : ℝ)) (Real.sqrt 3 / 2 + t)).2)
        (mfsJacST 1 1) 0 := by
    have h := hYt.fun_div hDenY (by rw [hDenY0]; norm_num)
    refine h.congr_deriv ?_
    rw [hDenY0]
    simp [mfsJacST]
    linear_combination -(1 / 2 : ℝ) * hSq3
  exact ⟨hFix, hSTx1, hSTx2, hSTy1, hSTy2⟩

/-- Headline Theorem 2 (Modular Potential Nonnegativity, `H = 0` Vanishing, and `SL(2, Z)` Fixed-Point
    Stationarity):
    1. Exact nonnegativity and `H = 0` vanishing: for all `Im(tau) > 0`, `|eta(tau)| > 0`, and
       complex `H, covLog, DH`, proves `0 <= V_fac`, `H = 0 -> V_fac = 0`, `0 <= V_NS`,
       `V_NS = 0 <-> DH = 0`, `H = 0 -> 0 <= V_SUGRA`, `H = 0 /\ DH = 0 -> V_SUGRA = 0`, and
       exact uplift relation `V_SUGRA + 3 |H|^2 / ((2 Im tau)^3 |eta|^{12}) = V_NS`.
    2. Exact 1D `HasDerivAt` reflection stationarity: any differentiable `S`-even slice
       `f(-t) = f(t)` has vanishing derivative `f'(0) = 0`.
    3. Exact Mathlib `HasDerivAt` Jacobians `J_S` at `tau = i` and `J_ST` at `tau = omega`, with
       `det(J_S^T - I) = 4` and `det(J_ST^T - I) = 3`, proving that `SL(2, Z)` invariance
       `J_S^T grad V = grad V` or `J_ST^T grad V = grad V` forces `grad V = 0` identically. -/
theorem thm_mfs_modular_potential_nonneg_and_fixed_point_stationarity :
    (∀ (imTau etaAbs : ℝ) (H covLog DH : ℂ), 0 < imTau → 0 < etaAbs →
      0 ≤ mfsModularPotential imTau etaAbs H covLog ∧
      (H = 0 → mfsModularPotential imTau etaAbs H covLog = 0) ∧
      0 ≤ mfsModularPotentialNoScale imTau etaAbs DH ∧
      (mfsModularPotentialNoScale imTau etaAbs DH = 0 ↔ DH = 0) ∧
      (H = 0 → 0 ≤ mfsModularPotentialSugra imTau etaAbs H DH) ∧
      (H = 0 ∧ DH = 0 → mfsModularPotentialSugra imTau etaAbs H DH = 0) ∧
      mfsModularPotentialSugra imTau etaAbs H DH +
          3 * Complex.normSq H / ((2 * imTau) ^ 3 * etaAbs ^ 12) =
        mfsModularPotentialNoScale imTau etaAbs DH) ∧
    (∀ (f : ℝ → ℝ) (d : ℝ), (∀ t : ℝ, f (-t) = f t) → HasDerivAt f d 0 → d = 0) ∧
    ((mfsMobiusS 0 1 = (0, 1) ∧
      HasDerivAt (fun t : ℝ => (mfsMobiusS t 1).1) (mfsJacS 0 0) 0 ∧
      HasDerivAt (fun t : ℝ => (mfsMobiusS t 1).2) (mfsJacS 1 0) 0 ∧
      HasDerivAt (fun t : ℝ => (mfsMobiusS 0 (1 + t)).1) (mfsJacS 0 1) 0 ∧
      HasDerivAt (fun t : ℝ => (mfsMobiusS 0 (1 + t)).2) (mfsJacS 1 1) 0) ∧
      (mfsMobiusST (-(1 / 2 : ℝ)) (Real.sqrt 3 / 2) = (-(1 / 2 : ℝ), Real.sqrt 3 / 2) ∧
      HasDerivAt (fun t : ℝ => (mfsMobiusST (-(1 / 2 : ℝ) + t) (Real.sqrt 3 / 2)).1)
        (mfsJacST 0 0) 0 ∧
      HasDerivAt (fun t : ℝ => (mfsMobiusST (-(1 / 2 : ℝ) + t) (Real.sqrt 3 / 2)).2)
        (mfsJacST 1 0) 0 ∧
      HasDerivAt (fun t : ℝ => (mfsMobiusST (-(1 / 2 : ℝ)) (Real.sqrt 3 / 2 + t)).1)
        (mfsJacST 0 1) 0 ∧
      HasDerivAt (fun t : ℝ => (mfsMobiusST (-(1 / 2 : ℝ)) (Real.sqrt 3 / 2 + t)).2)
        (mfsJacST 1 1) 0)) ∧
    ((mfsJacSᵀ - 1).det = 4 ∧
      (mfsJacSTᵀ - 1).det = 3 ∧
      (∀ g : Fin 2 → ℝ, mfsJacSᵀ.mulVec g = g → g = 0) ∧
      (∀ g : Fin 2 → ℝ, mfsJacSTᵀ.mulVec g = g → g = 0)) := by
  have hSq3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  refine ⟨?_, mfs_even_deriv_zero, ⟨mfs_mobiusS_derivs, mfs_mobiusST_derivs⟩, ⟨?_, ?_, ?_, ?_⟩⟩
  · intro imTau etaAbs H covLog DH hIm hEta
    have hDenPos : 0 < (2 * imTau) ^ 3 * etaAbs ^ 12 := by positivity
    have hDenNe : (2 * imTau) ^ 3 * etaAbs ^ 12 ≠ 0 := ne_of_gt hDenPos
    have hFacPos : 0 < (2 * imTau) ^ 2 / 3 := by positivity
    have hNormH : 0 ≤ Complex.normSq H := Complex.normSq_nonneg H
    have hNormC : 0 ≤ Complex.normSq covLog := Complex.normSq_nonneg covLog
    have hNormD : 0 ≤ Complex.normSq DH := Complex.normSq_nonneg DH
    refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
    · unfold mfsModularPotential
      exact div_nonneg (mul_nonneg hNormH (mul_nonneg (le_of_lt hFacPos) hNormC)) (le_of_lt hDenPos)
    · intro hH0
      rw [hH0]
      simp [mfsModularPotential]
    · unfold mfsModularPotentialNoScale
      exact div_nonneg (mul_nonneg (le_of_lt hFacPos) hNormD) (le_of_lt hDenPos)
    · unfold mfsModularPotentialNoScale
      constructor
      · intro hZ
        have hNum : ((2 * imTau) ^ 2 / 3) * Complex.normSq DH = 0 :=
          (div_eq_zero_iff.mp hZ).resolve_right hDenNe
        have hN0 : Complex.normSq DH = 0 :=
          (mul_eq_zero.mp hNum).resolve_left (ne_of_gt hFacPos)
        exact Complex.normSq_eq_zero.mp hN0
      · intro hD0
        rw [hD0]
        simp
    · intro hH0
      rw [hH0]
      unfold mfsModularPotentialSugra
      simp only [Complex.normSq_zero, mul_zero, sub_zero]
      exact div_nonneg (mul_nonneg (le_of_lt hFacPos) hNormD) (le_of_lt hDenPos)
    · rintro ⟨hH0, hD0⟩
      rw [hH0, hD0]
      simp [mfsModularPotentialSugra]
    · unfold mfsModularPotentialSugra mfsModularPotentialNoScale
      field_simp [hDenNe]
      ring
  · rw [Matrix.det_fin_two]
    simp [mfsJacS]
    norm_num
  · rw [Matrix.det_fin_two]
    simp [mfsJacST]
    linear_combination (1 / 4 : ℝ) * hSq3
  · intro g hg
    have h0 := congrArg (fun v => v 0) hg
    have h1 := congrArg (fun v => v 1) hg
    simp [Matrix.mulVec, dotProduct, Fin.sum_univ_two, mfsJacS] at h0 h1
    have hg0 : g 0 = 0 := by linarith
    have hg1 : g 1 = 0 := by linarith
    ext i
    fin_cases i
    · simp only [Pi.zero_apply]; exact hg0
    · simp only [Pi.zero_apply]; exact hg1
  · intro g hg
    have h0 := congrArg (fun v => v 0) hg
    have h1 := congrArg (fun v => v 1) hg
    simp [Matrix.mulVec, dotProduct, Fin.sum_univ_two, mfsJacST] at h0 h1
    have hg0 : g 0 = 0 := by
      have hComb : 12 * g 0 = 0 := by
        linear_combination -6 * h0 + 2 * Real.sqrt 3 * h1 - g 0 * hSq3
      linarith
    have hg1 : g 1 = 0 := by
      rw [hg0] at h1
      linarith
    ext i
    fin_cases i
    · simp only [Pi.zero_apply]; exact hg0
    · simp only [Pi.zero_apply]; exact hg1

/-! ## Section 3: Monotonic Weinberg RGE Scaling, `sum m_nu`, and `|m_bb|` Majorana Bounds -/

/-- Exact scalar-envelope downward Weinberg operator RGE factor
    `r_RGE(alpha_eff, t_span) = exp(-(alpha_eff / (16 pi^2)) * t_span)` from `M_R` to `M_Z`. -/
noncomputable def mfsWeinbergRgeScale (alphaEff tSpan : ℝ) : ℝ :=
  Real.exp (-(alphaEff / (16 * Real.pi ^ 2)) * tSpan)

private theorem mfs_mbb_homog_pos (r m1 m2 m3 c12sq s12sq c13sq s13sq a21 a31 : ℝ) (hr : 0 < r) :
    dfcMbbAbs (r * m1) (r * m2) (r * m3) c12sq s12sq c13sq s13sq a21 a31 =
      r * dfcMbbAbs m1 m2 m3 c12sq s12sq c13sq s13sq a21 a31 := by
  have hC : dfcMbbComplex (r * m1) (r * m2) (r * m3) c12sq s12sq c13sq s13sq a21 a31 =
      (r : ℂ) * dfcMbbComplex m1 m2 m3 c12sq s12sq c13sq s13sq a21 a31 := by
    unfold dfcMbbComplex
    push_cast
    ring
  have hNormR : Complex.normSq (r : ℂ) = r ^ 2 := by
    rw [Complex.normSq_apply]
    simp only [Complex.ofReal_re, Complex.ofReal_im]
    ring
  unfold dfcMbbAbs
  rw [hC, Complex.normSq_mul, hNormR, Real.sqrt_mul (sq_nonneg r), Real.sqrt_sq (le_of_lt hr)]

/-- Headline Theorem 3 (Weinberg Operator RGE Monotonicity, `sum m_nu`, and `|m_bb|` Bounds):
    1. Exact Weinberg RGE scaling properties: for all `alpha_eff > 0` and `t_span > 0`,
       `0 < r_RGE < 1`, strict antitonicity `t_1 < t_2 -> r_RGE(t_2) < r_RGE(t_1)`, exact
       semigroup law `r_RGE(t_1 + t_2) = r_RGE(t_1) * r_RGE(t_2)`, and exact positive homogeneity
       of `|m_bb|` under `m_i -> r * m_i`.
    2. Exact Inverted Ordering Majorana floors across ALL Majorana phases `(a_21, a_31)`:
       `17 < |m_bb|_IO` for EVERY `m_3 >= 0`, sharpened to `18.1 < |m_bb|_IO` at `m_3 = 0`.
    3. Exact neutrino mass-sum separation: `98 < sum m_nu(IO, m_3)` for ALL `m_3 >= 0` versus
       `58 < sum m_nu(NO, 0) < 60`.
    4. Exact Dirac separation: `|m_bb|_Dirac = 0` identically for all masses and phases. -/
theorem thm_mfs_seesaw_rge_mass_sum_and_mbb_bounds :
    ((∀ alphaEff tSpan : ℝ, 0 < alphaEff → 0 < tSpan →
        0 < mfsWeinbergRgeScale alphaEff tSpan ∧ mfsWeinbergRgeScale alphaEff tSpan < 1) ∧
      (∀ alphaEff t1 t2 : ℝ, 0 < alphaEff → t1 < t2 →
        mfsWeinbergRgeScale alphaEff t2 < mfsWeinbergRgeScale alphaEff t1) ∧
      (∀ alphaEff t1 t2 : ℝ,
        mfsWeinbergRgeScale alphaEff (t1 + t2) =
          mfsWeinbergRgeScale alphaEff t1 * mfsWeinbergRgeScale alphaEff t2) ∧
      (∀ r m1 m2 m3 c12sq s12sq c13sq s13sq a21 a31 : ℝ, 0 < r →
        dfcMbbAbs (r * m1) (r * m2) (r * m3) c12sq s12sq c13sq s13sq a21 a31 =
          r * dfcMbbAbs m1 m2 m3 c12sq s12sq c13sq s13sq a21 a31)) ∧
    ((∀ m3 a21 a31 : ℝ, 0 ≤ m3 →
        (17 : ℝ) < dfcMbbAbs (Real.sqrt (m3 ^ 2 + 2409)) (Real.sqrt (m3 ^ 2 + 2484)) m3
          (692 / 1000) (308 / 1000) (977 / 1000) (23 / 1000) a21 a31) ∧
      (∀ a21 a31 : ℝ,
        (181 / 10 : ℝ) < dfcMbbAbs (Real.sqrt 2409) (Real.sqrt 2484) 0
          (692 / 1000) (308 / 1000) (977 / 1000) (23 / 1000) a21 a31)) ∧
    ((∀ m3 : ℝ, 0 ≤ m3 → (98 : ℝ) < dfcSumMnuIO m3 2484 (749 / 10)) ∧
      ((58 : ℝ) < dfcSumMnuNO 0 (749 / 10) 2513 ∧
        dfcSumMnuNO 0 (749 / 10) 2513 < (60 : ℝ))) ∧
    (∀ m1 m2 m3 c12sq s12sq c13sq s13sq a21 a31 : ℝ,
      dfcMbbSectorAbs 0 m1 m2 m3 c12sq s12sq c13sq s13sq a21 a31 = 0) := by
  rcases thm_dfc_neutrino_seesaw_and_inverted_majorana_floor with
    ⟨_, ⟨hRevTri, _, hIo17⟩, ⟨hDirac0, _⟩, ⟨_, hIoSumLe, ⟨hNo58, hNo59⟩, ⟨_, hIo98, _⟩⟩⟩
  have hLoopPos : (0 : ℝ) < 16 * Real.pi ^ 2 := mul_pos (by norm_num) (pow_pos Real.pi_pos 2)
  refine ⟨⟨?_, ?_, ?_, mfs_mbb_homog_pos⟩, ⟨hIo17, ?_⟩, ⟨?_, ?_⟩, hDirac0⟩
  · intro alphaEff tSpan hA hT
    unfold mfsWeinbergRgeScale
    have hNeg : -(alphaEff / (16 * Real.pi ^ 2)) * tSpan < 0 := by
      have hPos : 0 < (alphaEff / (16 * Real.pi ^ 2)) * tSpan := mul_pos (div_pos hA hLoopPos) hT
      linarith
    refine ⟨Real.exp_pos _, ?_⟩
    rw [← Real.exp_zero]
    exact Real.exp_lt_exp.mpr hNeg
  · intro alphaEff t1 t2 hA hLt
    unfold mfsWeinbergRgeScale
    have hCoefPos : 0 < alphaEff / (16 * Real.pi ^ 2) := div_pos hA hLoopPos
    exact Real.exp_lt_exp.mpr (by nlinarith)
  · intro alphaEff t1 t2
    unfold mfsWeinbergRgeScale
    rw [← Real.exp_add]
    congr 1
    ring
  · intro a21 a31
    have hm1Lo : (4908 / 100 : ℝ) < Real.sqrt 2409 :=
      Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt (by norm_num) (by norm_num)
    have hm2Hi : Real.sqrt 2484 < (4985 / 100 : ℝ) :=
      Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)
    have hLin : (181 / 10 : ℝ) <
        Real.sqrt 2409 * (977 / 1000) * (692 / 1000) -
          Real.sqrt 2484 * (977 / 1000) * (308 / 1000) - 0 * (23 / 1000) := by
      linarith
    have hRev := hRevTri (Real.sqrt 2409) (Real.sqrt 2484) 0
      (692 / 1000) (308 / 1000) (977 / 1000) (23 / 1000) a21 a31
      (Real.sqrt_nonneg _) le_rfl (by norm_num) (by norm_num) (by norm_num) (by linarith)
    exact lt_of_lt_of_le hLin hRev
  · intro m3 hm3
    have hLe := hIoSumLe m3 2484 (749 / 10) hm3 (by norm_num) (by norm_num)
    have hDiffEq : (2484 : ℝ) - 749 / 10 = 24091 / 10 := by norm_num
    rw [hDiffEq] at hLe
    have hRtGe : Real.sqrt 2409 ≤ Real.sqrt (24091 / 10) :=
      Vibe.Base.RealAnalysis.le_sqrt_of_sq_le (by norm_num) (by rw [Real.sq_sqrt (by norm_num)]; norm_num)
    linarith
  · unfold dfcSumMnuNO
    simp only [zero_add, sq, mul_zero]
    exact ⟨hNo58, by linarith⟩

/-! ## Section 4: Nelson-Barr `4 x 4` Tree Reality vs Non-Triangular Control and Radiative Ceiling -/

/-- Perturbed `4 x 4` complex Nelson-Barr mass matrix with non-triangular `(0, 3)` UV mixing `c`. -/
noncomputable def mfsNbNonTriangular4 (A : Matrix (Fin 3) (Fin 3) ℝ) (B : Fin 3 → ℂ)
    (D : ℝ) (c : ℂ) : Matrix (Fin 4) (Fin 4) ℂ :=
  !![(A 0 0 : ℂ), (A 0 1 : ℂ), (A 0 2 : ℂ), c;
     (A 1 0 : ℂ), (A 1 1 : ℂ), (A 1 2 : ℂ), 0;
     (A 2 0 : ℂ), (A 2 1 : ℂ), (A 2 2 : ℂ), 0;
     B 0,         B 1,         B 2,         (D : ℂ)]

/-- Explicit non-triangular `4 x 4` Nelson-Barr negative control witness with `c = i` in `(0, 3)`. -/
noncomputable def mfsNbCtrl4 : Matrix (Fin 4) (Fin 4) ℂ :=
  mfsNbNonTriangular4 !![(1 : ℝ), 0, 0; 0, 1, 0; 0, 0, 1] ![1, 0, 0] 1 Complex.I

/-- 1-loop Dine-Draper scalar-portal radiative strong-CP threshold shift
    `Delta theta_1L = (lambda_HS * g_NB^2 * Phi_CP * F_1) / (16 pi^2)`. -/
noncomputable def mfsRadiativeTheta1L (lamHS gNB phiCP f1 : ℝ) : ℝ :=
  (lamHS * gNB ^ 2 * phiCP * f1) / (16 * Real.pi ^ 2)

/-- 2-loop Dine-Draper / Valenti-Vecchi radiative strong-CP threshold shift
    `Delta theta_2L = ((g_NB^4 + lambda_HS^2 * g_NB^2) * Phi_CP * F_2) / (16 pi^2)^2`. -/
noncomputable def mfsRadiativeTheta2L (lamHS gNB phiCP f2 : ℝ) : ℝ :=
  ((gNB ^ 4 + lamHS ^ 2 * gNB ^ 2) * phiCP * f2) / ((16 * Real.pi ^ 2) ^ 2)

/-- Headline Theorem 4 (Nelson-Barr Tree-Level Zero, Non-Triangular `O(1)` Control, and Radiative
    Strong-CP Ceiling):
    1. Exact `4 x 4` block-triangular determinant reality: for all real `A, D` and complex `B`,
       `det(dfcNbBlock4 A B D) = A.det * D` with zero imaginary part (`theta_bar_tree = 0`).
    2. Explicit non-triangular `O(1)` negative control: adding `c = i` in entry `(0, 3)` with
       `A = I_3, B = ![1, 0, 0], D = 1` yields `det = 1 - i`, `(det).im = -1 != 0`,
       `|det|^2 = 2`, and `Im(det)^2 / |det|^2 = 1 / 2 > 1 / 100`.
    3. Exact combined 1-loop plus 2-loop Dine-Draper / Valenti-Vecchi radiative ceiling
       `Delta theta_1L + Delta theta_2L < 10^{-10}` across the sequestered window
       `0 <= lambda_HS <= 10^{-4}`, `0 <= g_NB <= 10^{-2}`, `0 <= Phi_CP <= 1`,
       `0 <= F_1 <= 1/2`, `0 <= F_2 <= 1`.
    4. Explicit unsequestered violation lower bound: at `lambda_HS = 10^{-2}, g_NB = 10^{-1},
       Phi_CP = 1/2, F_1 = 1/2`, `10^{-10} < Delta theta_1L`. -/
theorem thm_mfs_nelson_barr_tree_zero_and_radiative_ceiling :
    (∀ (A : Matrix (Fin 3) (Fin 3) ℝ) (B : Fin 3 → ℂ) (D : ℝ),
      (dfcNbBlock4 A B D).det = ((A.det * D : ℝ) : ℂ) ∧
      ((dfcNbBlock4 A B D).det).im = 0) ∧
    (mfsNbCtrl4.det = 1 - Complex.I ∧
      (mfsNbCtrl4.det).im = -1 ∧
      (mfsNbCtrl4.det).im ≠ 0 ∧
      Complex.normSq mfsNbCtrl4.det = 2 ∧
      (mfsNbCtrl4.det).im ^ 2 / Complex.normSq mfsNbCtrl4.det = 1 / 2 ∧
      (1 / 100 : ℝ) < (mfsNbCtrl4.det).im ^ 2 / Complex.normSq mfsNbCtrl4.det) ∧
    (∀ lamHS gNB phiCP f1 f2 : ℝ,
      0 ≤ lamHS → lamHS ≤ 1 / (10 : ℝ) ^ 4 →
      0 ≤ gNB → gNB ≤ 1 / (10 : ℝ) ^ 2 →
      0 ≤ phiCP → phiCP ≤ 1 →
      0 ≤ f1 → f1 ≤ 1 / 2 →
      0 ≤ f2 → f2 ≤ 1 →
      0 ≤ mfsRadiativeTheta1L lamHS gNB phiCP f1 ∧
      0 ≤ mfsRadiativeTheta2L lamHS gNB phiCP f2 ∧
      mfsRadiativeTheta1L lamHS gNB phiCP f1 + mfsRadiativeTheta2L lamHS gNB phiCP f2 <
        1 / (10 : ℝ) ^ 10) ∧
    (1 / (10 : ℝ) ^ 10 < mfsRadiativeTheta1L (1 / 100) (1 / 10) (1 / 2) (1 / 2)) := by
  have hNbTree := thm_dfc_strong_cp_z18_axion_and_nelson_barr_protection.2.2.1
  have hPiLo : (3 : ℝ) < Real.pi := lt_of_le_of_lt (by norm_num) Real.pi_gt_d6
  have hPiHi : Real.pi < (4 : ℝ) := lt_of_lt_of_le Real.pi_lt_d6 (by norm_num)
  have hLoopLo : (144 : ℝ) < 16 * Real.pi ^ 2 := by nlinarith
  have hLoopHi : 16 * Real.pi ^ 2 < (256 : ℝ) := by nlinarith
  have hLoopPos : (0 : ℝ) < 16 * Real.pi ^ 2 := by linarith
  refine ⟨hNbTree, ?_, ?_, ?_⟩
  · have hDet : mfsNbCtrl4.det = 1 - Complex.I := by
      rw [Vibe.Base.LA.det_fin4_eq_sum]
      simp [mfsNbCtrl4, mfsNbNonTriangular4]
    have hIm : (mfsNbCtrl4.det).im = -1 := by
      rw [hDet]
      simp only [Complex.sub_im, Complex.one_im, Complex.I_im]
      norm_num
    have hImNe : (mfsNbCtrl4.det).im ≠ 0 := by
      rw [hIm]
      norm_num
    have hNorm : Complex.normSq mfsNbCtrl4.det = 2 := by
      rw [hDet, Complex.normSq_apply]
      simp only [Complex.sub_re, Complex.sub_im, Complex.one_re, Complex.one_im,
        Complex.I_re, Complex.I_im]
      norm_num
    have hRatioEq : (mfsNbCtrl4.det).im ^ 2 / Complex.normSq mfsNbCtrl4.det = 1 / 2 := by
      rw [hIm, hNorm]
      norm_num
    have hRatioGt : (1 / 100 : ℝ) < (mfsNbCtrl4.det).im ^ 2 / Complex.normSq mfsNbCtrl4.det := by
      rw [hRatioEq]
      norm_num
    exact ⟨hDet, hIm, hImNe, hNorm, hRatioEq, hRatioGt⟩
  · intro lamHS gNB phiCP f1 f2 hL0 hL1 hG0 hG1 hP0 hP1 hF10 hF11 hF20 hF21
    have h1NN : 0 ≤ mfsRadiativeTheta1L lamHS gNB phiCP f1 := by
      unfold mfsRadiativeTheta1L
      positivity
    have h2NN : 0 ≤ mfsRadiativeTheta2L lamHS gNB phiCP f2 := by
      unfold mfsRadiativeTheta2L
      positivity
    have hL2Le : lamHS ^ 2 ≤ 1 / (10 : ℝ) ^ 8 := by nlinarith
    have hG2Le : gNB ^ 2 ≤ 1 / (10 : ℝ) ^ 4 := by nlinarith
    have hG4Le : gNB ^ 4 ≤ 1 / (10 : ℝ) ^ 8 := by
      have hSq : (gNB ^ 2) ^ 2 ≤ (1 / (10 : ℝ) ^ 4) ^ 2 := by nlinarith [sq_nonneg gNB]
      have hPow : gNB ^ 4 = (gNB ^ 2) ^ 2 := by ring
      have hRhs : (1 / (10 : ℝ) ^ 4) ^ 2 = 1 / (10 : ℝ) ^ 8 := by norm_num
      linarith
    have hL2G2Le : lamHS ^ 2 * gNB ^ 2 ≤ 1 / (10 : ℝ) ^ 12 := by
      have hMul := mul_le_mul hL2Le hG2Le (sq_nonneg gNB) (by positivity)
      have hRhs : (1 / (10 : ℝ) ^ 8) * (1 / (10 : ℝ) ^ 4) = 1 / (10 : ℝ) ^ 12 := by norm_num
      linarith
    have hNum1 : lamHS * gNB ^ 2 * phiCP * f1 ≤ 1 / (2 * (10 : ℝ) ^ 8) := by
      have hA : lamHS * gNB ^ 2 ≤ (1 / (10 : ℝ) ^ 4) * (1 / (10 : ℝ) ^ 4) :=
        mul_le_mul hL1 hG2Le (sq_nonneg gNB) (by positivity)
      have hB : phiCP * f1 ≤ (1 : ℝ) * (1 / 2) :=
        mul_le_mul hP1 hF11 hF10 (by positivity)
      have hC : (lamHS * gNB ^ 2) * (phiCP * f1) ≤
          ((1 / (10 : ℝ) ^ 4) * (1 / (10 : ℝ) ^ 4)) * ((1 : ℝ) * (1 / 2)) :=
        mul_le_mul hA hB (mul_nonneg hP0 hF10) (by positivity)
      have hAssoc : lamHS * gNB ^ 2 * phiCP * f1 = (lamHS * gNB ^ 2) * (phiCP * f1) := by ring
      linarith
    have hNum2 : (gNB ^ 4 + lamHS ^ 2 * gNB ^ 2) * phiCP * f2 ≤ 2 / (10 : ℝ) ^ 8 := by
      have hSumLe : gNB ^ 4 + lamHS ^ 2 * gNB ^ 2 ≤ 2 / (10 : ℝ) ^ 8 := by linarith
      have hB : phiCP * f2 ≤ (1 : ℝ) * 1 :=
        mul_le_mul hP1 hF21 hF20 (by positivity)
      have hC : (gNB ^ 4 + lamHS ^ 2 * gNB ^ 2) * (phiCP * f2) ≤
          (2 / (10 : ℝ) ^ 8) * ((1 : ℝ) * 1) :=
        mul_le_mul hSumLe hB (mul_nonneg hP0 hF20) (by positivity)
      have hAssoc : (gNB ^ 4 + lamHS ^ 2 * gNB ^ 2) * phiCP * f2 =
          (gNB ^ 4 + lamHS ^ 2 * gNB ^ 2) * (phiCP * f2) := by ring
      linarith
    have h1Ub : mfsRadiativeTheta1L lamHS gNB phiCP f1 ≤ 4 / (10 : ℝ) ^ 11 := by
      unfold mfsRadiativeTheta1L
      rw [div_le_iff₀ hLoopPos]
      nlinarith
    have h2Ub : mfsRadiativeTheta2L lamHS gNB phiCP f2 ≤ 1 / (10 : ℝ) ^ 12 := by
      unfold mfsRadiativeTheta2L
      have hLoopSqPos : (0 : ℝ) < (16 * Real.pi ^ 2) ^ 2 := sq_pos_of_pos hLoopPos
      have hLoopSqLo : (20736 : ℝ) < (16 * Real.pi ^ 2) ^ 2 := by nlinarith
      rw [div_le_iff₀ hLoopSqPos]
      nlinarith
    exact ⟨h1NN, h2NN, by linarith⟩
  · unfold mfsRadiativeTheta1L
    rw [lt_div_iff₀ hLoopPos]
    nlinarith

/-! ## Section 5: `Z_18` Axion Quality vs `Z_5` Failure and `n2EDM` Dipole Mapping -/

/-- Exact chiral-perturbation neutron electric dipole moment mapping
    `|d_n| = 1.5 x 10^{-16} |theta_bar| e cm = (15 / 10^17) * theta_bar`. -/
noncomputable def mfsNeutronEdm (thetaBar : ℝ) : ℝ :=
  ((15 : ℝ) / (10 : ℝ) ^ 17) * thetaBar

private theorem mfs_axion_env (fA mPl lQcd r C : ℝ) (n : ℕ)
    (hfA : 0 ≤ fA) (hmPl : 0 < mPl) (hlQcd : 0 < lQcd)
    (hr : fA / mPl ≤ r) (hC : mPl ^ 4 / lQcd ^ 4 ≤ C) :
    dfcAxionShift fA mPl lQcd n ≤ C * r ^ n := by
  unfold dfcAxionShift
  have hqNN : 0 ≤ fA / mPl := div_nonneg hfA (le_of_lt hmPl)
  have hPowLe : (fA / mPl) ^ n ≤ r ^ n := Vibe.Base.LA.pow_mono_base_real hqNN hr n
  have hPrefNN : 0 ≤ mPl ^ 4 / lQcd ^ 4 := by positivity
  exact mul_le_mul hC hPowLe (pow_nonneg hqNN n) (le_trans hPrefNN hC)

/-- Headline Theorem 5 (`Z_18` Axion Quality Clearance vs `Z_5` Breakdown and `n2EDM` Mapping):
    1. Exact `Z_18` quality clearance at `f_a = 10^{11} GeV`: strictly `< 10^{-54}` under
       reduced Planck mass `M_P = 2.435 x 10^{18} GeV` and strictly `< 10^{-64}` under full
       Planck mass `M_Pl = 1.22089 x 10^{19} GeV`.
    2. Exact `Z_5` quality breakdown `> 10^{40} >> 10^{-10}` at `f_a = 10^{11} GeV` under both
       reduced `M_P` and full `M_Pl`.
    3. Exact `n2EDM` neutron EDM mapping: strict monotonicity, exact `10^{-27} e cm` discovery
       threshold equivalence `mfsNeutronEdm thetaBar < 10^{-27} <-> thetaBar < 2 / (3 x 10^{11})`,
       `Z_18` EDM suppression `< 10^{-70} e cm`, and `Z_5` EDM violation `> 10^{24} e cm`. -/
theorem thm_mfs_z18_axion_quality_vs_z5_failure :
    ((dfcAxionShift ((10 : ℝ) ^ 11) ((2435 : ℝ) * (10 : ℝ) ^ 15) (755 / 10000) 18 <
        (1 / (10 : ℝ) ^ 54)) ∧
      (dfcAxionShift ((10 : ℝ) ^ 11) ((122089 : ℝ) * (10 : ℝ) ^ 14) (755 / 10000) 18 <
        (1 / (10 : ℝ) ^ 64))) ∧
    (((10 : ℝ) ^ 40 <
        dfcAxionShift ((10 : ℝ) ^ 11) ((2435 : ℝ) * (10 : ℝ) ^ 15) (755 / 10000) 5) ∧
      ((10 : ℝ) ^ 40 <
        dfcAxionShift ((10 : ℝ) ^ 11) ((122089 : ℝ) * (10 : ℝ) ^ 14) (755 / 10000) 5)) ∧
    ((∀ t1 t2 : ℝ, t1 < t2 → mfsNeutronEdm t1 < mfsNeutronEdm t2) ∧
      (∀ thetaBar : ℝ,
        mfsNeutronEdm thetaBar < 1 / (10 : ℝ) ^ 27 ↔ thetaBar < 2 / (3 * (10 : ℝ) ^ 11)) ∧
      (mfsNeutronEdm
          (dfcAxionShift ((10 : ℝ) ^ 11) ((2435 : ℝ) * (10 : ℝ) ^ 15) (755 / 10000) 18) <
        1 / (10 : ℝ) ^ 70) ∧
      ((10 : ℝ) ^ 24 <
        mfsNeutronEdm
          (dfcAxionShift ((10 : ℝ) ^ 11) ((2435 : ℝ) * (10 : ℝ) ^ 15) (755 / 10000) 5))) := by
  rcases thm_dfc_strong_cp_z18_axion_and_nelson_barr_protection.2.1 with
    ⟨_, _, _, hZ18Full64, hZ5Full⟩
  have hZ18Red :
      dfcAxionShift ((10 : ℝ) ^ 11) ((2435 : ℝ) * (10 : ℝ) ^ 15) (755 / 10000) 18 <
        (1 / (10 : ℝ) ^ 54) := by
    have hEnv := mfs_axion_env ((10 : ℝ) ^ 11) ((2435 : ℝ) * (10 : ℝ) ^ 15) (755 / 10000)
      (411 / (10 : ℝ) ^ 10) ((11 : ℝ) * (10 : ℝ) ^ 77) 18
      (by norm_num) (by norm_num) (by norm_num) (by norm_num) (by norm_num)
    have hNum : ((11 : ℝ) * (10 : ℝ) ^ 77) * (411 / (10 : ℝ) ^ 10) ^ 18 < (1 / (10 : ℝ) ^ 54) := by
      norm_num
    exact lt_of_le_of_lt hEnv hNum
  have hZ5Red :
      (10 : ℝ) ^ 40 <
        dfcAxionShift ((10 : ℝ) ^ 11) ((2435 : ℝ) * (10 : ℝ) ^ 15) (755 / 10000) 5 := by
    unfold dfcAxionShift
    norm_num
  refine ⟨⟨hZ18Red, hZ18Full64⟩, ⟨hZ5Red, hZ5Full⟩, ⟨?_, ?_, ?_, ?_⟩⟩
  · intro t1 t2 hlt
    unfold mfsNeutronEdm
    linarith
  · intro thetaBar
    unfold mfsNeutronEdm
    constructor <;> intro h <;> linarith
  · unfold mfsNeutronEdm
    have hEnv := mfs_axion_env ((10 : ℝ) ^ 11) ((2435 : ℝ) * (10 : ℝ) ^ 15) (755 / 10000)
      (411 / (10 : ℝ) ^ 10) ((11 : ℝ) * (10 : ℝ) ^ 77) 18
      (by norm_num) (by norm_num) (by norm_num) (by norm_num) (by norm_num)
    have hNum :
        ((15 : ℝ) / (10 : ℝ) ^ 17) * (((11 : ℝ) * (10 : ℝ) ^ 77) * (411 / (10 : ℝ) ^ 10) ^ 18) <
          1 / (10 : ℝ) ^ 70 := by
      norm_num
    have hMul : ((15 : ℝ) / (10 : ℝ) ^ 17) *
        dfcAxionShift ((10 : ℝ) ^ 11) ((2435 : ℝ) * (10 : ℝ) ^ 15) (755 / 10000) 18 ≤
        ((15 : ℝ) / (10 : ℝ) ^ 17) * (((11 : ℝ) * (10 : ℝ) ^ 77) * (411 / (10 : ℝ) ^ 10) ^ 18) :=
      mul_le_mul_of_nonneg_left hEnv (by positivity)
    exact lt_of_le_of_lt hMul hNum
  · unfold mfsNeutronEdm
    linarith

/-! ## Section 6: Honest Scope Boundary Outside Unmodified Bare `U` -/

/-- Headline Theorem 6 (Honest Scope Boundary for Modular Stabilization, Seesaw Scale, and
    Strong-CP Portal Sequestering):
    1. **Verified Tier A synthesis:** bundles fixed-point weight vanishing, modular potential
       nonnegativity and fixed-point stationarity, IO `|m_bb| > 18.1 meV` vs Dirac `0`,
       `4 x 4` Nelson-Barr tree-level `Im(det M_NB) = 0`, and `Z_18` axion quality `< 10^{-54}`.
    2. **Open UV modulus selection `tau_*`:** rescaling any modular superpotential `H -> c * H`
       (`c != 0`) rescales `V_NS` by `|c|^2 > 0` while leaving the exact vacuum locus `{DH = 0}`
       invariant, showing `SL(2, Z)` invariance alone does not fix the UV superpotential polynomial
       `P(j)` or overall scale `Lambda_W` from unmodified bare `U`.
    3. **Open UV seesaw scale `M_R`:** simultaneous dilation `(m_D, M_R) -> (s m_D, s^2 M_R)` for
       every `s > 0` leaves `m_D^2 / M_R` strictly invariant while shifting `M_R` across arbitrary
       decades.
    4. **Open dynamical scalar-portal sequestering:** for every target bound `thetaMax > 0` and
       nonzero `(g_NB, Phi_CP, F_1)`, there exists an unsequestered portal coupling `lambda_HS > 0`
       forcing `mfsRadiativeTheta1L lambda_HS g_NB Phi_CP F_1 > thetaMax`, proving tree-level
       block-triangularity alone cannot replace dynamical sequestering beyond bare `U`. -/
theorem thm_mfs_flavor_seesaw_strongcp_honest_boundary :
    ((∀ (m : ℕ) (z : ℂ), (mlOmegaC + 1) ^ (6 * m + 4) * z = z → z = 0) ∧
      (∀ g : Fin 2 → ℝ, mfsJacSTᵀ.mulVec g = g → g = 0) ∧
      (∀ a21 a31 : ℝ,
        (181 / 10 : ℝ) < dfcMbbAbs (Real.sqrt 2409) (Real.sqrt 2484) 0
          (692 / 1000) (308 / 1000) (977 / 1000) (23 / 1000) a21 a31) ∧
      (∀ (A : Matrix (Fin 3) (Fin 3) ℝ) (B : Fin 3 → ℂ) (D : ℝ),
        ((dfcNbBlock4 A B D).det).im = 0) ∧
      (dfcAxionShift ((10 : ℝ) ^ 11) ((2435 : ℝ) * (10 : ℝ) ^ 15) (755 / 10000) 18 <
        (1 / (10 : ℝ) ^ 54))) ∧
    (∀ (imTau etaAbs : ℝ) (c DH : ℂ), 0 < imTau → 0 < etaAbs → c ≠ 0 →
      mfsModularPotentialNoScale imTau etaAbs (c * DH) =
        Complex.normSq c * mfsModularPotentialNoScale imTau etaAbs DH ∧
      (mfsModularPotentialNoScale imTau etaAbs (c * DH) = 0 ↔
        mfsModularPotentialNoScale imTau etaAbs DH = 0)) ∧
    (∀ s mD mR : ℝ, 0 < s → 0 < mR →
      (s * mD) ^ 2 / (s ^ 2 * mR) = mD ^ 2 / mR) ∧
    (∀ gNB phiCP f1 thetaMax : ℝ, 0 < gNB → 0 < phiCP → 0 < f1 → 0 < thetaMax →
      ∃ lamHS : ℝ, 0 < lamHS ∧ thetaMax < mfsRadiativeTheta1L lamHS gNB phiCP f1) := by
  have hWOm := thm_mfs_sl2z_fixed_point_zeros_and_hierarchy_wall.2.1.2.1
  have hStatST := thm_mfs_modular_potential_nonneg_and_fixed_point_stationarity.2.2.2.2.2.2
  have hIo181 := thm_mfs_seesaw_rge_mass_sum_and_mbb_bounds.2.1.2
  have hNbIm := fun A B D => (thm_mfs_nelson_barr_tree_zero_and_radiative_ceiling.1 A B D).2
  have hZ18 := thm_mfs_z18_axion_quality_vs_z5_failure.1.1
  refine ⟨⟨hWOm, hStatST, hIo181, hNbIm, hZ18⟩, ?_, ?_, ?_⟩
  · intro imTau etaAbs c DH _ _ hcNe
    have hEq : mfsModularPotentialNoScale imTau etaAbs (c * DH) =
        Complex.normSq c * mfsModularPotentialNoScale imTau etaAbs DH := by
      unfold mfsModularPotentialNoScale
      rw [Complex.normSq_mul]
      ring
    have hNormPos : 0 < Complex.normSq c :=
      lt_of_le_of_ne (Complex.normSq_nonneg c) (Ne.symm (mt Complex.normSq_eq_zero.mp hcNe))
    refine ⟨hEq, ?_⟩
    rw [hEq, mul_eq_zero]
    exact ⟨fun h => h.resolve_left (ne_of_gt hNormPos), fun h => Or.inr h⟩
  · intro s mD mR hs _
    rw [mul_pow, mul_div_mul_left _ _ (pow_ne_zero 2 (ne_of_gt hs))]
  · intro gNB phiCP f1 thetaMax hg hp hf hth
    have hLoopPos : (0 : ℝ) < 16 * Real.pi ^ 2 := mul_pos (by norm_num) (pow_pos Real.pi_pos 2)
    have hCoefPos : 0 < gNB ^ 2 * phiCP * f1 := by positivity
    let lamStar : ℝ := (16 * Real.pi ^ 2 * thetaMax) / (gNB ^ 2 * phiCP * f1) + 1
    have hLamPos : 0 < lamStar := by
      dsimp only [lamStar]
      positivity
    refine ⟨lamStar, hLamPos, ?_⟩
    unfold mfsRadiativeTheta1L
    dsimp only [lamStar]
    have hCoefNe : gNB ^ 2 * phiCP * f1 ≠ 0 := ne_of_gt hCoefPos
    have hLoopNe : 16 * Real.pi ^ 2 ≠ 0 := ne_of_gt hLoopPos
    have hSimp :
        (((16 * Real.pi ^ 2 * thetaMax) / (gNB ^ 2 * phiCP * f1) + 1) *
            gNB ^ 2 * phiCP * f1) / (16 * Real.pi ^ 2) =
          thetaMax + (gNB ^ 2 * phiCP * f1) / (16 * Real.pi ^ 2) := by
      field_simp [hCoefNe, hLoopNe]
    rw [hSimp]
    have hExtra : 0 < (gNB ^ 2 * phiCP * f1) / (16 * Real.pi ^ 2) := div_pos hCoefPos hLoopPos
    linarith

end ModularFlavorSeesawAndStrongCPRGE
end Vibe

end
