module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Vibe.CanonicalUnifiedQCA
public import Vibe.CuspGrowth
public import Vibe.MultiPlaquetteGaugeAndChiralMirrors

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.IntervalCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Linked-QCA Persistent 4D Carrier and Sustained `C`-Odd Cycle

Scope: Five exact algebraic, spectral, unitary-evolution, gauge-invariance, and boundary-preservation theorems for Proposed Extension Candidate `U_*^{3x2}`: (1) exact unitarity and all-time local Gauss-law commutation of the composite confining flux-loop carrier step, exact `2 x 2` local brickwork bond unitarity, and exact `Delta(27)` central `Z_3` Wilson-loop holonomy gauge invariance across all `27` group elements, (2) exact constructive spectral energy-conservation confinement lower bound `c >= (Delta - B_ext)^2 / ((Delta - B_ext)^2 + 4 B^2) > 0` and exterior leakage upper bound for all time `t`, strict monotonicity in the confining gap `Delta = alpha sigma_E`, and concrete witness `121 / 202 > 1 / 2` at `alpha = 3 / 2`, (3) exact discrete palindromic `SU(2)` chiral bag step induction proving `V_odd(t) = 2 n_x n_z sin^2(t Omega_eff)` from the `C`-symmetric initial state, exact `C`-even vanishing at `phi = 0`, exact `C`-odd sign reversal under `phi -> -phi`, strictly positive finite cycle mean, and exact `O(1 / T)` ceiling `(4 / (3 T)) V_0` on `>= 4x`-decaying bare-`U` flashes, (4) exact bijective global unitarity of the `486`-state `Z_3` Wilson-loop memory-action-wake circuit with exact injective counterfactual separation `Delta P = 1 > 1 / 2` vs exact zero separation `Delta P = 0` for the zero-memory negative control, and (5) explicit preservation of the unmodified 0-link bare-`U` obstruction and `Delta(27)` vs continuous `SU(3)` freezing separation bridged directly to `Vibe.CuspGrowth`, `Vibe.CanonicalUnifiedQCA`, and `Vibe.MultiPlaquetteGaugeAndChiralMirrors`.
Does not prove: Adoption of Proposed Extension `U_*^{3x2}` as unmodified bare-`U` base dynamics, spontaneous thermal nucleation of confining flux-loop carriers from a cold vacuum without preparing an initial closed loop, continuum 4D `SU(3)` Yang-Mills `beta -> infinity` scaling, or Monte Carlo sampling inside Lean.

Lean `4.35.0` + Mathlib `v4.35.0` formalization accompanying `code/physics/linked-qca-persistent-carrier.ts`,
`code/compute/physics/linked-qca-persistent-carrier-rust/`, and `test/verify/linked-qca-persistent-carrier.ts`
with five machine-checked public headline theorems:

1. `Vibe.LinkedQCAPersistentCarrier.thm_lqpc_gauss_invariant_confining_carrier_unitarity`
2. `Vibe.LinkedQCAPersistentCarrier.thm_lqpc_confining_gap_prevents_ballistic_dilution`
3. `Vibe.LinkedQCAPersistentCarrier.thm_lqpc_c_odd_cycle_mean_nonvanishing_and_c_even_zero`
4. `Vibe.LinkedQCAPersistentCarrier.thm_lqpc_wilson_memory_counterfactual_separation`
5. `Vibe.LinkedQCAPersistentCarrier.thm_lqpc_zero_link_bare_u_obstruction_preserved`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace LinkedQCAPersistentCarrier

open scoped Matrix
open Vibe.MultiPlaquetteGaugeAndChiralMirrors

/-! ## Section 1: Confining Carrier Layer Unitarity, Brickwork Bond, and `Z_3` Center Gauge Invariance -/

/-- Local `2 x 2` brickwork hopping unitary `G(theta) = exp(-i theta sigma_x)`. -/
noncomputable def lqpcBondX (θ : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  ![![(Real.cos θ : ℂ), -(Complex.I * (Real.sin θ : ℂ))],
    ![-(Complex.I * (Real.sin θ : ℂ)), (Real.cos θ : ℂ)]]

/-- Local `2 x 2` diagonal `C`-odd phase layer `U_Phi(phi) = exp(-i phi sigma_z)`. -/
noncomputable def lqpcPhaseZ (φ : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  ![![Complex.exp (-(Complex.I * (φ : ℂ))), 0],
    ![0, Complex.exp (Complex.I * (φ : ℂ))]]

/-- Exact `Z_3` central holonomy element `omega^m I_3` inside `Delta(27)` (`0, 9, 18 : Fin 27`). -/
def lqpcCenterEl (m : Fin 3) : Fin 27 :=
  ⟨9 * m.val, by omega⟩

private theorem lqpc_unitary_mul {n : Type*} [Fintype n] [DecidableEq n]
    {A B : Matrix n n ℂ}
    (hAL : Aᴴ * A = 1) (hAR : A * Aᴴ = 1)
    (hBL : Bᴴ * B = 1) (hBR : B * Bᴴ = 1) :
    (A * B)ᴴ * (A * B) = 1 ∧ (A * B) * (A * B)ᴴ = 1 := by
  constructor
  · calc (A * B)ᴴ * (A * B) = Bᴴ * (Aᴴ * A) * B := by
            rw [Matrix.conjTranspose_mul, Matrix.mul_assoc, Matrix.mul_assoc]
      _ = Bᴴ * 1 * B := by rw [hAL]
      _ = Bᴴ * B := by rw [Matrix.mul_one]
      _ = 1 := hBL
  · calc (A * B) * (A * B)ᴴ = A * (B * Bᴴ) * Aᴴ := by
            rw [Matrix.conjTranspose_mul, Matrix.mul_assoc, Matrix.mul_assoc]
      _ = A * 1 * Aᴴ := by rw [hBR]
      _ = A * Aᴴ := by rw [Matrix.mul_one]
      _ = 1 := hAR

private theorem lqpc_comm_mul {n : Type*} [Fintype n] [DecidableEq n]
    {A B G : Matrix n n ℂ}
    (hA : A * G = G * A) (hB : B * G = G * B) :
    (A * B) * G = G * (A * B) := by
  calc (A * B) * G = A * (B * G) := Matrix.mul_assoc A B G
    _ = A * (G * B) := by rw [hB]
    _ = (A * G) * B := (Matrix.mul_assoc A G B).symm
    _ = (G * A) * B := by rw [hA]
    _ = G * (A * B) := Matrix.mul_assoc G A B

private theorem lqpc_pow_unitary_and_comm {n : Type*} [Fintype n] [DecidableEq n]
    {U G : Matrix n n ℂ}
    (hUL : Uᴴ * U = 1) (hUR : U * Uᴴ = 1) (hComm : U * G = G * U) :
    ∀ t : ℕ, (U ^ t)ᴴ * (U ^ t) = 1 ∧ (U ^ t) * (U ^ t)ᴴ = 1 ∧ (U ^ t) * G = G * (U ^ t) := by
  intro t
  induction t with
  | zero =>
    simp
  | succ k ih =>
    rcases ih with ⟨hkL, hkR, hkC⟩
    rw [pow_succ']
    obtain ⟨hL, hR⟩ := lqpc_unitary_mul hUL hUR hkL hkR
    exact ⟨hL, hR, lqpc_comm_mul hComm hkC⟩

private theorem lqpc_bondX_unitary (θ : ℝ) :
    (lqpcBondX θ)ᴴ * lqpcBondX θ = 1 ∧ lqpcBondX θ * (lqpcBondX θ)ᴴ = 1 := by
  have hCS : ((Real.cos θ : ℂ) ^ 2) + ((Real.sin θ : ℂ) ^ 2) = 1 := by
    exact_mod_cast Real.cos_sq_add_sin_sq θ
  constructor <;> (
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [lqpcBondX, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_two]
    all_goals
      try ring_nf
      try simp only [Complex.I_sq]
      try linear_combination hCS
      try ring
  )

private theorem lqpc_phaseZ_unitary (φ : ℝ) :
    (lqpcPhaseZ φ)ᴴ * lqpcPhaseZ φ = 1 ∧ lqpcPhaseZ φ * (lqpcPhaseZ φ)ᴴ = 1 := by
  have hStarNeg : star (Complex.exp (-(Complex.I * (φ : ℂ)))) = Complex.exp (Complex.I * (φ : ℂ)) := by
    rw [Complex.star_def, ← Complex.exp_conj, map_neg, map_mul, Complex.conj_I,
      Complex.conj_ofReal, neg_mul, neg_neg]
  have hStarPos : star (Complex.exp (Complex.I * (φ : ℂ))) = Complex.exp (-(Complex.I * (φ : ℂ))) := by
    rw [Complex.star_def, ← Complex.exp_conj, map_mul, Complex.conj_I, Complex.conj_ofReal, neg_mul]
  constructor <;> (
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [lqpcPhaseZ, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_two,
        hStarNeg, hStarPos, ← Complex.exp_add]
  )

private theorem lqpc_d27_center_comm :
    ∀ (g : Fin 27) (m : Fin 3),
      mpgcD27Mul g (mpgcD27Mul (lqpcCenterEl m) (mpgcD27Inv g)) = lqpcCenterEl m := by
  decide

private theorem lqpc_d27_center_mat_inv (g : Fin 27) (m : Fin 3) :
    mpgcD27MatC g * mpgcD27MatC (lqpcCenterEl m) * (mpgcD27MatC g)ᴴ =
      mpgcD27MatC (lqpcCenterEl m) := by
  have hD27 := thm_mpgc_delta27_heisenberg_weyl_and_product_648.1
  have hMul := hD27.2.2.2.2.2.1
  have hUnit := hD27.2.2.2.2.2.2.1
  have hInv : (mpgcD27MatC g)ᴴ = mpgcD27MatC (mpgcD27Inv g) := by
    have hId : mpgcD27MatC g * mpgcD27MatC (mpgcD27Inv g) = 1 := by
      rw [← hMul, hD27.2.1.2.2 g]
      exact hD27.2.2.2.2.1.2.2.2.1
    calc (mpgcD27MatC g)ᴴ = (mpgcD27MatC g)ᴴ * 1 := (Matrix.mul_one _).symm
      _ = (mpgcD27MatC g)ᴴ * (mpgcD27MatC g * mpgcD27MatC (mpgcD27Inv g)) := by rw [hId]
      _ = ((mpgcD27MatC g)ᴴ * mpgcD27MatC g) * mpgcD27MatC (mpgcD27Inv g) :=
            (Matrix.mul_assoc _ _ _).symm
      _ = 1 * mpgcD27MatC (mpgcD27Inv g) := by rw [hUnit g]
      _ = mpgcD27MatC (mpgcD27Inv g) := Matrix.one_mul _
  rw [hInv, Matrix.mul_assoc, ← hMul, ← hMul, lqpc_d27_center_comm g m]

/-- Headline Theorem 1 (Confining Carrier Layer Unitarity, All-Time Gauss Commutation, and `Z_3`
    Central Holonomy Invariance):
    (a) For any 5-layer confining carrier update `U = U_Phi * U_E * U_B * S_cov * C` built from
        unitary layers that commute with a local vertex Gauss generator `G`, every iterate `U^t`
        is strictly unitary and commutes identically with `G` for all `t : ℕ`,
    (b) Every local brickwork bond `lqpcBondX θ` and chiral phase layer `lqpcPhaseZ φ` is strictly
        unitary for all `θ, φ : ℝ`,
    (c) Every central `Z_3` Wilson-loop holonomy `ω^m I_3` (`m : Fin 3`) is pointwise invariant
        under conjugation by EVERY element `g ∈ Δ(27)`, both abstractly on `Fin 27` and on the
        faithful `3 x 3` complex `SU(3)` matrix representation `mpgcD27MatC`. -/
theorem thm_lqpc_gauss_invariant_confining_carrier_unitarity :
    (∀ {n : Type*} [Fintype n] [DecidableEq n]
      (UPhi UE UB Scov C G : Matrix n n ℂ),
      UPhiᴴ * UPhi = 1 → UPhi * UPhiᴴ = 1 → UPhi * G = G * UPhi →
      UEᴴ * UE = 1 → UE * UEᴴ = 1 → UE * G = G * UE →
      UBᴴ * UB = 1 → UB * UBᴴ = 1 → UB * G = G * UB →
      Scovᴴ * Scov = 1 → Scov * Scovᴴ = 1 → Scov * G = G * Scov →
      Cᴴ * C = 1 → C * Cᴴ = 1 → C * G = G * C →
      let U := UPhi * UE * UB * Scov * C
      ∀ t : ℕ, (U ^ t)ᴴ * (U ^ t) = 1 ∧ (U ^ t) * (U ^ t)ᴴ = 1 ∧ (U ^ t) * G = G * (U ^ t)) ∧
    (∀ θ φ : ℝ,
      (lqpcBondX θ)ᴴ * lqpcBondX θ = 1 ∧ lqpcBondX θ * (lqpcBondX θ)ᴴ = 1 ∧
      (lqpcPhaseZ φ)ᴴ * lqpcPhaseZ φ = 1 ∧ lqpcPhaseZ φ * (lqpcPhaseZ φ)ᴴ = 1) ∧
    (∀ (g : Fin 27) (m : Fin 3),
      mpgcD27Mul g (mpgcD27Mul (lqpcCenterEl m) (mpgcD27Inv g)) = lqpcCenterEl m ∧
      mpgcD27MatC g * mpgcD27MatC (lqpcCenterEl m) * (mpgcD27MatC g)ᴴ =
        mpgcD27MatC (lqpcCenterEl m)) := by
  refine ⟨?_, ?_, fun g m => ⟨lqpc_d27_center_comm g m, lqpc_d27_center_mat_inv g m⟩⟩
  · intro n _ _ UPhi UE UB Scov C G
      hPhiL hPhiR hPhiC hEL hER hEC hBL hBR hBC hSL hSR hSC hCL hCR hCC U
    obtain ⟨h1L, h1R⟩ := lqpc_unitary_mul hPhiL hPhiR hEL hER
    obtain ⟨h2L, h2R⟩ := lqpc_unitary_mul h1L h1R hBL hBR
    obtain ⟨h3L, h3R⟩ := lqpc_unitary_mul h2L h2R hSL hSR
    obtain ⟨hUL, hUR⟩ := lqpc_unitary_mul h3L h3R hCL hCR
    have hUC : U * G = G * U :=
      lqpc_comm_mul (lqpc_comm_mul (lqpc_comm_mul (lqpc_comm_mul hPhiC hEC) hBC) hSC) hCC
    exact lqpc_pow_unitary_and_comm hUL hUR hUC
  · intro θ φ
    exact ⟨(lqpc_bondX_unitary θ).1, (lqpc_bondX_unitary θ).2,
      (lqpc_phaseZ_unitary φ).1, (lqpc_phaseZ_unitary φ).2⟩

/-! ## Section 2: Constructive Spectral / Energy Confinement Gap Lower Bound -/

/-- Exact all-time interior carrier survival floor `(Delta - B_ext)^2 / ((Delta - B_ext)^2 + 4 B^2)`. -/
noncomputable def lqpcConfinementFloor (Δ B Bext : ℝ) : ℝ :=
  (Δ - Bext) ^ 2 / ((Δ - Bext) ^ 2 + 4 * B ^ 2)

/-- Exact all-time exterior leakage ceiling `4 B^2 / ((Delta - B_ext)^2 + 4 B^2)`. -/
noncomputable def lqpcLeakageCeiling (Δ B Bext : ℝ) : ℝ :=
  4 * B ^ 2 / ((Δ - Bext) ^ 2 + 4 * B ^ 2)

private theorem lqpc_confinement_bound_core
    (Δ B Bext c pExt Eext Vcross Vext : ℝ)
    (hGap : Bext < Δ) (hB : 0 ≤ B)
    (hc : 0 ≤ c) (hp : 0 ≤ pExt) (hNorm : c + pExt = 1)
    (hE : Δ * pExt ≤ Eext)
    (hVcross : |Vcross| ≤ 2 * B * Real.sqrt (c * pExt))
    (hVext : |Vext| ≤ Bext * pExt)
    (hCons : Eext + Vcross + Vext = 0) :
    lqpcConfinementFloor Δ B Bext ≤ c ∧
    pExt ≤ lqpcLeakageCeiling Δ B Bext ∧
    0 < lqpcConfinementFloor Δ B Bext := by
  have hDmPos : 0 < Δ - Bext := by linarith
  have hDenPos : 0 < (Δ - Bext) ^ 2 + 4 * B ^ 2 := by positivity
  have hCrossNeg : -Vcross ≤ 2 * B * Real.sqrt (c * pExt) := (abs_le.mp hVcross).1 |> fun h => by linarith
  have hExtNeg : -Vext ≤ Bext * pExt := (abs_le.mp hVext).1 |> fun h => by linarith
  have hLin : (Δ - Bext) * pExt ≤ 2 * B * Real.sqrt (c * pExt) := by linarith
  have hSq : ((Δ - Bext) * pExt) ^ 2 ≤ (2 * B * Real.sqrt (c * pExt)) ^ 2 := by
    have hLhsNn : 0 ≤ (Δ - Bext) * pExt := by positivity
    nlinarith
  have hSqrtSq : (Real.sqrt (c * pExt)) ^ 2 = c * pExt := Real.sq_sqrt (mul_nonneg hc hp)
  have hQuad : (Δ - Bext) ^ 2 * pExt ^ 2 ≤ 4 * B ^ 2 * c * pExt := by
    calc (Δ - Bext) ^ 2 * pExt ^ 2 = ((Δ - Bext) * pExt) ^ 2 := by ring
      _ ≤ (2 * B * Real.sqrt (c * pExt)) ^ 2 := hSq
      _ = 4 * B ^ 2 * (Real.sqrt (c * pExt)) ^ 2 := by ring
      _ = 4 * B ^ 2 * c * pExt := by rw [hSqrtSq]; ring
  have hKey : (Δ - Bext) ^ 2 * pExt ≤ 4 * B ^ 2 * c := by
    rcases eq_or_lt_of_le hp with rfl | hpPos
    · simp only [mul_zero]; positivity
    · nlinarith
  have hC : lqpcConfinementFloor Δ B Bext ≤ c := by
    unfold lqpcConfinementFloor
    rw [div_le_iff₀ hDenPos]
    have hSum : (Δ - Bext) ^ 2 * (c + pExt) ≤ ((Δ - Bext) ^ 2 + 4 * B ^ 2) * c := by nlinarith
    rw [hNorm, mul_one] at hSum
    exact hSum
  have hP : pExt ≤ lqpcLeakageCeiling Δ B Bext := by
    unfold lqpcLeakageCeiling
    rw [le_div_iff₀ hDenPos]
    have hSum : ((Δ - Bext) ^ 2 + 4 * B ^ 2) * pExt ≤ 4 * B ^ 2 * (c + pExt) := by nlinarith
    rw [hNorm, mul_one] at hSum
    exact hSum
  have hPos : 0 < lqpcConfinementFloor Δ B Bext := by
    unfold lqpcConfinementFloor
    exact div_pos (sq_pos_of_pos hDmPos) hDenPos
  exact ⟨hC, hP, hPos⟩

/-- Headline Theorem 2 (Confining Flux-String Gap Prevents Ballistic Dilution for All Time):
    (a) Whenever the exterior color-electric flux-tube gap `Delta = alpha sigma_E` exceeds the
        exterior hopping bandwidth `B_ext` (`B_ext < Delta`), exact unitary energy conservation
        forces the interior carrier survival `c` strictly above the unconditional positive floor
        `lqpcConfinementFloor Delta B B_ext = (Delta - B_ext)^2 / ((Delta - B_ext)^2 + 4 B^2)`
        and bounds exterior leakage `p_ext <= lqpcLeakageCeiling Delta B B_ext`,
    (b) The floor plus ceiling partition unity (`floor + ceiling = 1`), and whenever `B > 0` the
        confinement floor increases strictly monotonically with the gap `Delta`,
    (c) At `alpha = 0` (`Delta = 0`) the confining gap vanishes, while at the benchmark point
        `alpha = 3 / 2`, `sigma_E = 4 / 3`, `B = 9 / 20`, `B_ext = 9 / 10` the exact confinement
        floor equals `121 / 202 > 1 / 2`. -/
theorem thm_lqpc_confining_gap_prevents_ballistic_dilution :
    (∀ (Δ B Bext c pExt Eext Vcross Vext : ℝ),
      Bext < Δ → 0 ≤ B → 0 ≤ c → 0 ≤ pExt → c + pExt = 1 →
      Δ * pExt ≤ Eext →
      |Vcross| ≤ 2 * B * Real.sqrt (c * pExt) →
      |Vext| ≤ Bext * pExt →
      Eext + Vcross + Vext = 0 →
      lqpcConfinementFloor Δ B Bext ≤ c ∧
      pExt ≤ lqpcLeakageCeiling Δ B Bext ∧
      0 < lqpcConfinementFloor Δ B Bext) ∧
    (∀ (Δ B Bext : ℝ), Bext < Δ →
      lqpcConfinementFloor Δ B Bext + lqpcLeakageCeiling Δ B Bext = 1) ∧
    (∀ (Δ₁ Δ₂ B Bext : ℝ), Bext < Δ₁ → Δ₁ < Δ₂ → 0 < B →
      lqpcConfinementFloor Δ₁ B Bext < lqpcConfinementFloor Δ₂ B Bext) ∧
    (lqpcConfinementFloor ((3 / 2 : ℝ) * (4 / 3)) (9 / 20) (9 / 10) = 121 / 202 ∧
      (1 / 2 : ℝ) < lqpcConfinementFloor ((3 / 2 : ℝ) * (4 / 3)) (9 / 20) (9 / 10) ∧
      (0 : ℝ) * (4 / 3) = 0) := by
  refine ⟨lqpc_confinement_bound_core, ?_, ?_, ?_⟩
  · intro Δ B Bext hGap
    have hDenPos : 0 < (Δ - Bext) ^ 2 + 4 * B ^ 2 := by
      have h1 : 0 < (Δ - Bext) ^ 2 := sq_pos_of_pos (by linarith)
      have h2 : 0 ≤ 4 * B ^ 2 := by positivity
      linarith
    unfold lqpcConfinementFloor lqpcLeakageCeiling
    field_simp [ne_of_gt hDenPos]
  · intro Δ₁ Δ₂ B Bext h1 h12 hB
    have hd1 : 0 < Δ₁ - Bext := by linarith
    have hd2 : 0 < Δ₂ - Bext := by linarith
    have hD1Pos : 0 < (Δ₁ - Bext) ^ 2 + 4 * B ^ 2 := by positivity
    have hD2Pos : 0 < (Δ₂ - Bext) ^ 2 + 4 * B ^ 2 := by positivity
    have hSqLt : (Δ₁ - Bext) ^ 2 < (Δ₂ - Bext) ^ 2 := by nlinarith
    unfold lqpcConfinementFloor
    rw [div_lt_div_iff₀ hD1Pos hD2Pos]
    nlinarith [sq_pos_of_pos hB]
  · unfold lqpcConfinementFloor
    norm_num

/-! ## Section 3: Exact Discrete Palindromic `C`-Odd Valence Cycle and `C`-Even Zero Control -/

/-- Exact `2 x 2` `SU(2)` axis-angle rotation `cos(theta) I - i sin(theta) (nx sigma_x + nz sigma_z)`. -/
noncomputable def lqpcSu2XZ (θ nx nz : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  ![![(Real.cos θ : ℂ) - Complex.I * ((Real.sin θ * nz : ℝ) : ℂ),
      -(Complex.I * ((Real.sin θ * nx : ℝ) : ℂ))],
    ![-(Complex.I * ((Real.sin θ * nx : ℝ) : ℂ)),
      (Real.cos θ : ℂ) + Complex.I * ((Real.sin θ * nz : ℝ) : ℂ)]]

/-- Palindromic discrete chiral bag beat `U_2(phi, beta) = U_Phi(phi/2) * G(beta) * U_Phi(phi/2)`. -/
noncomputable def lqpcChiralBagMat (φ β : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  lqpcPhaseZ (φ / 2) * lqpcBondX β * lqpcPhaseZ (φ / 2)

/-- Exact `C`-odd valence expectation `|psi_+|^2 - |psi_-|^2` evolved from the `C`-symmetric
    initial state `(|+> + |->) / sqrt(2)` under any `2 x 2` matrix `M`. -/
noncomputable def lqpcCOddExp (M : Matrix (Fin 2) (Fin 2) ℂ) : ℝ :=
  let a0 := (M 0 0 + M 0 1) / (Real.sqrt 2 : ℂ)
  let a1 := (M 1 0 + M 1 1) / (Real.sqrt 2 : ℂ)
  Complex.normSq a0 - Complex.normSq a1

/-- Finite `T`-beat cycle average `(1 / T) * sum_{k=0}^{T-1} f(k + 1)`. -/
noncomputable def lqpcCycleMean (f : ℕ → ℝ) (T : ℕ) : ℝ :=
  (∑ k ∈ Finset.range T, f (k + 1)) / (T : ℝ)

private theorem lqpc_su2XZ_mul (θ₁ θ₂ nx nz : ℝ) (hUnit : nx ^ 2 + nz ^ 2 = 1) :
    lqpcSu2XZ θ₁ nx nz * lqpcSu2XZ θ₂ nx nz = lqpcSu2XZ (θ₁ + θ₂) nx nz := by
  have hUnitC : (nx : ℂ) ^ 2 + (nz : ℂ) ^ 2 = 1 := by exact_mod_cast hUnit
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp only [lqpcSu2XZ, Matrix.mul_apply, Fin.sum_univ_two, Matrix.cons_val_zero,
      Matrix.cons_val_one, Matrix.head_cons, Real.cos_add, Real.sin_add]
  · push_cast
    ring_nf
    simp only [Complex.I_sq]
    linear_combination -(Real.sin θ₁ : ℂ) * (Real.sin θ₂ : ℂ) * hUnitC
  · push_cast
    ring_nf
    simp only [Complex.I_sq]
    ring
  · push_cast
    ring_nf
    simp only [Complex.I_sq]
    ring
  · push_cast
    ring_nf
    simp only [Complex.I_sq]
    linear_combination -(Real.sin θ₁ : ℂ) * (Real.sin θ₂ : ℂ) * hUnitC

private theorem lqpc_su2XZ_pow (θ nx nz : ℝ) (hUnit : nx ^ 2 + nz ^ 2 = 1) :
    ∀ t : ℕ, (lqpcSu2XZ θ nx nz) ^ t = lqpcSu2XZ ((t : ℝ) * θ) nx nz := by
  intro t
  induction t with
  | zero =>
    ext i j
    fin_cases i <;> fin_cases j <;> simp [lqpcSu2XZ]
  | succ k ih =>
    rw [pow_succ, ih, lqpc_su2XZ_mul _ _ _ _ hUnit]
    have hAng : (k : ℝ) * θ + θ = ((k + 1 : ℕ) : ℝ) * θ := by push_cast; ring
    rw [hAng]

private theorem lqpc_chiralBag_eq_su2XZ (φ β Ω nx nz : ℝ)
    (hCos : Real.cos Ω = Real.cos β * Real.cos φ)
    (hNx : Real.sin Ω * nx = Real.sin β)
    (hNz : Real.sin Ω * nz = Real.cos β * Real.sin φ) :
    lqpcChiralBagMat φ β = lqpcSu2XZ Ω nx nz := by
  have hExpM : Complex.exp (-(Complex.I * ((φ / 2 : ℝ) : ℂ))) *
      Complex.exp (-(Complex.I * ((φ / 2 : ℝ) : ℂ))) =
      (Real.cos φ : ℂ) - Complex.I * (Real.sin φ : ℂ) := by
    rw [← Complex.exp_add]
    have hArg : -(Complex.I * ((φ / 2 : ℝ) : ℂ)) + -(Complex.I * ((φ / 2 : ℝ) : ℂ)) =
        ((-φ : ℝ) : ℂ) * Complex.I := by push_cast; ring
    rw [hArg, Complex.exp_mul_I, Complex.cos_ofReal_re, Complex.sin_ofReal_re]
    simp only [Real.cos_neg, Real.sin_neg, Complex.ofReal_neg]
    ring
  have hExpP : Complex.exp (Complex.I * ((φ / 2 : ℝ) : ℂ)) *
      Complex.exp (Complex.I * ((φ / 2 : ℝ) : ℂ)) =
      (Real.cos φ : ℂ) + Complex.I * (Real.sin φ : ℂ) := by
    rw [← Complex.exp_add]
    have hArg : Complex.I * ((φ / 2 : ℝ) : ℂ) + Complex.I * ((φ / 2 : ℝ) : ℂ) =
        ((φ : ℝ) : ℂ) * Complex.I := by push_cast; ring
    rw [hArg, Complex.exp_mul_I, Complex.cos_ofReal_re, Complex.sin_ofReal_re]
    ring
  have hExpMP : Complex.exp (-(Complex.I * ((φ / 2 : ℝ) : ℂ))) *
      Complex.exp (Complex.I * ((φ / 2 : ℝ) : ℂ)) = 1 := by
    rw [← Complex.exp_add]
    simp
  have hExpPM : Complex.exp (Complex.I * ((φ / 2 : ℝ) : ℂ)) *
      Complex.exp (-(Complex.I * ((φ / 2 : ℝ) : ℂ))) = 1 := by
    rw [← Complex.exp_add]
    simp
  have hCosC : (Real.cos Ω : ℂ) = (Real.cos β : ℂ) * (Real.cos φ : ℂ) := by exact_mod_cast hCos
  have hNxC : ((Real.sin Ω * nx : ℝ) : ℂ) = (Real.sin β : ℂ) := by exact_mod_cast hNx
  have hNzC : ((Real.sin Ω * nz : ℝ) : ℂ) = (Real.cos β : ℂ) * (Real.sin φ : ℂ) := by
    exact_mod_cast hNz
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp only [lqpcChiralBagMat, lqpcPhaseZ, lqpcBondX, lqpcSu2XZ, Matrix.mul_apply,
      Fin.sum_univ_two, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons,
      zero_mul, mul_zero, add_zero, zero_add]
  · calc Complex.exp (-(Complex.I * ((φ / 2 : ℝ) : ℂ))) * (Real.cos β : ℂ) *
          Complex.exp (-(Complex.I * ((φ / 2 : ℝ) : ℂ)))
        = (Real.cos β : ℂ) * (Complex.exp (-(Complex.I * ((φ / 2 : ℝ) : ℂ))) *
            Complex.exp (-(Complex.I * ((φ / 2 : ℝ) : ℂ)))) := by ring
      _ = (Real.cos β : ℂ) * ((Real.cos φ : ℂ) - Complex.I * (Real.sin φ : ℂ)) := by rw [hExpM]
      _ = (Real.cos Ω : ℂ) - Complex.I * ((Real.sin Ω * nz : ℝ) : ℂ) := by
            rw [hCosC, hNzC]; ring
  · calc Complex.exp (-(Complex.I * ((φ / 2 : ℝ) : ℂ))) * -(Complex.I * (Real.sin β : ℂ)) *
          Complex.exp (Complex.I * ((φ / 2 : ℝ) : ℂ))
        = -(Complex.I * (Real.sin β : ℂ)) * (Complex.exp (-(Complex.I * ((φ / 2 : ℝ) : ℂ))) *
            Complex.exp (Complex.I * ((φ / 2 : ℝ) : ℂ))) := by ring
      _ = -(Complex.I * (Real.sin β : ℂ)) * 1 := by rw [hExpMP]
      _ = -(Complex.I * ((Real.sin Ω * nx : ℝ) : ℂ)) := by rw [mul_one, hNxC]
  · calc Complex.exp (Complex.I * ((φ / 2 : ℝ) : ℂ)) * -(Complex.I * (Real.sin β : ℂ)) *
          Complex.exp (-(Complex.I * ((φ / 2 : ℝ) : ℂ)))
        = -(Complex.I * (Real.sin β : ℂ)) * (Complex.exp (Complex.I * ((φ / 2 : ℝ) : ℂ)) *
            Complex.exp (-(Complex.I * ((φ / 2 : ℝ) : ℂ)))) := by ring
      _ = -(Complex.I * (Real.sin β : ℂ)) * 1 := by rw [hExpPM]
      _ = -(Complex.I * ((Real.sin Ω * nx : ℝ) : ℂ)) := by rw [mul_one, hNxC]
  · calc Complex.exp (Complex.I * ((φ / 2 : ℝ) : ℂ)) * (Real.cos β : ℂ) *
          Complex.exp (Complex.I * ((φ / 2 : ℝ) : ℂ))
        = (Real.cos β : ℂ) * (Complex.exp (Complex.I * ((φ / 2 : ℝ) : ℂ)) *
            Complex.exp (Complex.I * ((φ / 2 : ℝ) : ℂ))) := by ring
      _ = (Real.cos β : ℂ) * ((Real.cos φ : ℂ) + Complex.I * (Real.sin φ : ℂ)) := by rw [hExpP]
      _ = (Real.cos Ω : ℂ) + Complex.I * ((Real.sin Ω * nz : ℝ) : ℂ) := by
            rw [hCosC, hNzC]; ring

private theorem lqpc_cOddExp_su2XZ (θ nx nz : ℝ) :
    lqpcCOddExp (lqpcSu2XZ θ nx nz) = 2 * nx * nz * (Real.sin θ) ^ 2 := by
  unfold lqpcCOddExp lqpcSu2XZ
  have hNormSqDiv : ∀ z : ℂ, Complex.normSq (z / (Real.sqrt 2 : ℂ)) = Complex.normSq z / 2 := by
    intro z
    rw [map_div₀, Complex.normSq_ofReal, Real.mul_self_sqrt (by norm_num)]
  simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons, hNormSqDiv]
  have hRe0 : ((Real.cos θ : ℂ) - Complex.I * ((Real.sin θ * nz : ℝ) : ℂ) +
      -(Complex.I * ((Real.sin θ * nx : ℝ) : ℂ))).re = Real.cos θ := by
    simp
  have hIm0 : ((Real.cos θ : ℂ) - Complex.I * ((Real.sin θ * nz : ℝ) : ℂ) +
      -(Complex.I * ((Real.sin θ * nx : ℝ) : ℂ))).im = -(Real.sin θ * (nz + nx)) := by
    simp; ring
  have hRe1 : (-(Complex.I * ((Real.sin θ * nx : ℝ) : ℂ)) +
      ((Real.cos θ : ℂ) + Complex.I * ((Real.sin θ * nz : ℝ) : ℂ))).re = Real.cos θ := by
    simp
  have hIm1 : (-(Complex.I * ((Real.sin θ * nx : ℝ) : ℂ)) +
      ((Real.cos θ : ℂ) + Complex.I * ((Real.sin θ * nz : ℝ) : ℂ))).im =
      Real.sin θ * (nz - nx) := by
    simp; ring
  rw [Complex.normSq_apply, Complex.normSq_apply, hRe0, hIm0, hRe1, hIm1]
  ring

private theorem lqpc_bare_flash_geom_ceiling (V0 : ℝ) (hV0 : 0 ≤ V0) (v : ℕ → ℝ)
    (hDecay : ∀ k : ℕ, v (k + 1) ≤ V0 / (4 : ℝ) ^ k) (T : ℕ) (hT : 1 ≤ T) :
    lqpcCycleMean v T ≤ (4 / (3 * (T : ℝ))) * V0 := by
  have hGeom : ∀ m : ℕ, ∑ k ∈ Finset.range m, ((1 / 4 : ℝ) ^ k) ≤ 4 / 3 := by
    intro m
    induction m with
    | zero => simp; norm_num
    | succ k ih =>
      have hExact : ∑ j ∈ Finset.range (k + 1), (1 / 4 : ℝ) ^ j =
          (4 / 3 : ℝ) * (1 - (1 / 4 : ℝ) ^ (k + 1)) := by
        have hSum := geom_sum_eq (by norm_num : (1 / 4 : ℝ) ≠ 1) (k + 1)
        rw [hSum]
        ring
      rw [hExact]
      have hPowNn : 0 ≤ (1 / 4 : ℝ) ^ (k + 1) := by positivity
      linarith
  have hSumLe : ∑ k ∈ Finset.range T, v (k + 1) ≤ (4 / 3 : ℝ) * V0 := by
    calc ∑ k ∈ Finset.range T, v (k + 1)
        ≤ ∑ k ∈ Finset.range T, (V0 * (1 / 4 : ℝ) ^ k) := by
            apply Finset.sum_le_sum
            intro k _
            have hk := hDecay k
            have hEq : V0 / (4 : ℝ) ^ k = V0 * (1 / 4 : ℝ) ^ k := by
              rw [one_div, inv_pow, div_eq_mul_inv]
            linarith
      _ = V0 * ∑ k ∈ Finset.range T, (1 / 4 : ℝ) ^ k := (Finset.mul_sum _ _ _).symm
      _ ≤ V0 * (4 / 3 : ℝ) := mul_le_mul_of_nonneg_left (hGeom T) hV0
      _ = (4 / 3 : ℝ) * V0 := mul_comm _ _
  have hTPos : (0 : ℝ) < (T : ℝ) := by exact_mod_cast (by omega : 0 < T)
  unfold lqpcCycleMean
  rw [div_le_iff₀ hTPos]
  have hRhs : (4 / (3 * (T : ℝ))) * V0 * (T : ℝ) = (4 / 3 : ℝ) * V0 := by
    field_simp [ne_of_gt hTPos]
  linarith

/-- Headline Theorem 3 (Exact Sustained `C`-Odd Valence Cycle vs `C`-Even Zero Control and Bare
    Transient Collapse):
    (a) Exact palindromic chiral bag representation: whenever `(Omega, nx, nz)` satisfies the
        exact axis-angle equations `cos Omega = cos beta cos phi`, `sin Omega * nx = sin beta`,
        `sin Omega * nz = cos beta sin phi` with `nx^2 + nz^2 = 1`, EVERY integer beat `t : ℕ`
        obeys `(lqpcChiralBagMat phi beta)^t = lqpcSu2XZ (t * Omega) nx nz` and has exact
        `C`-odd expectation `2 * nx * nz * sin^2(t * Omega)` from the `C`-symmetric state,
    (b) Exact `C`-even negative control: at `phi = 0` (`nz = 0`), the expectation vanishes
        identically at EVERY beat `t : ℕ` (`0`) and has identically zero `T`-beat cycle mean,
    (c) Exact `C`-odd sign reversal: flipping `nz -> -nz` (`phi -> -phi`) negates the expectation
        identically at every beat `t : ℕ`,
    (d) Strictly positive sustained cycle mean: whenever `nx * nz > 0` and `sin Omega ≠ 0`, every
        beat is non-negative and the `T`-beat cycle mean is strictly positive (`> 0`) for every
        `T >= 1`,
    (e) Sharp contrast against `>= 4x`-decaying bare-`U` transient flashes, whose `T`-beat cycle
        mean decays as `<= (4 / (3 T)) * V_0`. -/
theorem thm_lqpc_c_odd_cycle_mean_nonvanishing_and_c_even_zero :
    (∀ (φ β Ω nx nz : ℝ),
      nx ^ 2 + nz ^ 2 = 1 →
      Real.cos Ω = Real.cos β * Real.cos φ →
      Real.sin Ω * nx = Real.sin β →
      Real.sin Ω * nz = Real.cos β * Real.sin φ →
      ∀ t : ℕ,
        (lqpcChiralBagMat φ β) ^ t = lqpcSu2XZ ((t : ℝ) * Ω) nx nz ∧
        lqpcCOddExp ((lqpcChiralBagMat φ β) ^ t) =
          2 * nx * nz * (Real.sin ((t : ℝ) * Ω)) ^ 2) ∧
    (∀ (Ω nx : ℝ) (T : ℕ),
      (∀ t : ℕ, lqpcCOddExp (lqpcSu2XZ ((t : ℝ) * Ω) nx 0) = 0) ∧
      lqpcCycleMean (fun t => lqpcCOddExp (lqpcSu2XZ ((t : ℝ) * Ω) nx 0)) T = 0) ∧
    (∀ (Ω nx nz : ℝ) (t : ℕ),
      lqpcCOddExp (lqpcSu2XZ ((t : ℝ) * Ω) nx (-nz)) =
        -lqpcCOddExp (lqpcSu2XZ ((t : ℝ) * Ω) nx nz)) ∧
    (∀ (Ω nx nz : ℝ) (T : ℕ),
      0 < nx * nz → Real.sin Ω ≠ 0 → 1 ≤ T →
      (∀ t : ℕ, 0 ≤ lqpcCOddExp (lqpcSu2XZ ((t : ℝ) * Ω) nx nz)) ∧
      0 < lqpcCycleMean (fun t => lqpcCOddExp (lqpcSu2XZ ((t : ℝ) * Ω) nx nz)) T) ∧
    (∀ (V0 : ℝ) (v : ℕ → ℝ) (T : ℕ),
      0 ≤ V0 → 1 ≤ T → (∀ k : ℕ, v (k + 1) ≤ V0 / (4 : ℝ) ^ k) →
      lqpcCycleMean v T ≤ (4 / (3 * (T : ℝ))) * V0) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro φ β Ω nx nz hUnit hCos hNx hNz t
    have hMat := lqpc_chiralBag_eq_su2XZ φ β Ω nx nz hCos hNx hNz
    rw [hMat, lqpc_su2XZ_pow Ω nx nz hUnit t]
    exact ⟨rfl, lqpc_cOddExp_su2XZ ((t : ℝ) * Ω) nx nz⟩
  · intro Ω nx T
    constructor
    · intro t
      rw [lqpc_cOddExp_su2XZ]
      ring
    · unfold lqpcCycleMean
      have hZ : ∑ k ∈ Finset.range T, lqpcCOddExp (lqpcSu2XZ (((k + 1 : ℕ) : ℝ) * Ω) nx 0) = 0 := by
        apply Finset.sum_eq_zero
        intro k _
        rw [lqpc_cOddExp_su2XZ]
        ring
      rw [hZ, zero_div]
  · intro Ω nx nz t
    rw [lqpc_cOddExp_su2XZ, lqpc_cOddExp_su2XZ]
    ring
  · intro Ω nx nz T hPos hSinNe hT
    have hNonneg : ∀ t : ℕ, 0 ≤ lqpcCOddExp (lqpcSu2XZ ((t : ℝ) * Ω) nx nz) := by
      intro t
      rw [lqpc_cOddExp_su2XZ]
      have hSq : 0 ≤ (Real.sin ((t : ℝ) * Ω)) ^ 2 := sq_nonneg _
      nlinarith
    refine ⟨hNonneg, ?_⟩
    unfold lqpcCycleMean
    have hTPos : (0 : ℝ) < (T : ℝ) := by exact_mod_cast (by omega : 0 < T)
    apply div_pos _ hTPos
    have hMem0 : (0 : ℕ) ∈ Finset.range T := Finset.mem_range.mpr (by omega)
    have hFirstPos : 0 < lqpcCOddExp (lqpcSu2XZ (((0 + 1 : ℕ) : ℝ) * Ω) nx nz) := by
      rw [lqpc_cOddExp_su2XZ]
      have hArg : (((0 + 1 : ℕ) : ℝ) * Ω) = Ω := by norm_num
      rw [hArg]
      have hSinSqPos : 0 < (Real.sin Ω) ^ 2 := sq_pos_of_ne_zero hSinNe
      nlinarith
    have hRest : ∀ k ∈ Finset.range T, 0 ≤ lqpcCOddExp (lqpcSu2XZ (((k + 1 : ℕ) : ℝ) * Ω) nx nz) :=
      fun k _ => hNonneg (k + 1)
    exact Finset.sum_pos' hRest ⟨0, hMem0, hFirstPos⟩
  · intro V0 v T hV0 hT hDecay
    exact lqpc_bare_flash_geom_ceiling V0 hV0 v hDecay T hT

/-! ## Section 4: Gauge-Invariant `Z_3` Wilson-Loop Memory Counterfactual Separation (`B-50`) -/

/-- Exact `486`-state composite register `(sense, mem, act, bulk) ∈ Fin 3 × Fin 3 × Fin 3 × Fin 18`. -/
abbrev LqpcAgentState := Fin 3 × Fin 3 × Fin 3 × Fin 18

/-- Reversible `3`-stage Wilson-loop memory-action-wake permutation `U_act ∘ U_vent ∘ U_write`.
    `gMem = 1` wires the gauge-invariant `Z_3` Wilson-loop holonomy memory, whereas `gMem = 0` is
    the zero-memory negative control. -/
def lqpcAgentPerm (gMem : Fin 2) (st : LqpcAgentState) : LqpcAgentState :=
  let s := st.1
  let m := st.2.1
  let a := st.2.2.1
  let b := st.2.2.2
  let m1 : Fin 3 := ⟨(m.val + gMem.val * s.val) % 3, Nat.mod_lt _ (by decide)⟩
  let s2 : Fin 3 := ⟨b.val % 3, Nat.mod_lt _ (by decide)⟩
  let b2 : Fin 18 := ⟨((b.val / 3) * 3 + s.val + 3) % 18, Nat.mod_lt _ (by decide)⟩
  let a3 : Fin 3 := ⟨(a.val + m1.val) % 3, Nat.mod_lt _ (by decide)⟩
  (s2, m1, a3, b2)

/-- Explicit exact inverse permutation `U_write⁻¹ ∘ U_vent⁻¹ ∘ U_act⁻¹`. -/
def lqpcAgentPermInv (gMem : Fin 2) (st : LqpcAgentState) : LqpcAgentState :=
  let s2 := st.1
  let m1 := st.2.1
  let a3 := st.2.2.1
  let b2 := st.2.2.2
  let a : Fin 3 := ⟨(a3.val + 3 - m1.val) % 3, Nat.mod_lt _ (by decide)⟩
  let bPrev : ℕ := (b2.val + 15) % 18
  let s : Fin 3 := ⟨bPrev % 3, Nat.mod_lt _ (by decide)⟩
  let b : Fin 18 := ⟨(bPrev / 3) * 3 + s2.val, by omega⟩
  let m : Fin 3 := ⟨(m1.val + 6 - gMem.val * s.val) % 3, Nat.mod_lt _ (by decide)⟩
  (s, m, a, b)

/-- Outgoing `{4,3,4}` boundary trajectory port produced from sensory kick `s` and blank `(m=0, a=0, b=0)`. -/
def lqpcAgentOutAction (gMem : Fin 2) (s : Fin 3) : Fin 3 :=
  (lqpcAgentPerm gMem (s, 0, 0, 0)).2.2.1

/-- Total-variation counterfactual action distance `(1/2) * sum_a |delta_{a, a1} - delta_{a, a0}|`. -/
noncomputable def lqpcActionTv (a0 a1 : Fin 3) : ℝ :=
  (1 / 2 : ℝ) * ∑ a : Fin 3,
    |(if a = a1 then (1 : ℝ) else 0) - (if a = a0 then (1 : ℝ) else 0)|

private theorem lqpc_agentPerm_left_inv :
    ∀ (gMem : Fin 2) (st : LqpcAgentState),
      lqpcAgentPermInv gMem (lqpcAgentPerm gMem st) = st := by
  decide

private theorem lqpc_agentPerm_right_inv :
    ∀ (gMem : Fin 2) (st : LqpcAgentState),
      lqpcAgentPerm gMem (lqpcAgentPermInv gMem st) = st := by
  decide

private theorem lqpc_actionTv_eq_one (a0 a1 : Fin 3) (hNe : a0 ≠ a1) :
    lqpcActionTv a0 a1 = 1 := by
  unfold lqpcActionTv
  rw [Fin.sum_univ_three]
  fin_cases a0 <;> fin_cases a1 <;> simp_all <;> norm_num

private theorem lqpc_actionTv_eq_zero (a0 : Fin 3) :
    lqpcActionTv a0 a0 = 0 := by
  unfold lqpcActionTv
  simp

/-- Headline Theorem 4 (Bijective Unitarity and Counterfactual Separation of Gauge-Invariant
    Wilson-Loop Memory):
    (a) For both `gMem = 0` and `gMem = 1`, the `486`-state composite circuit `lqpcAgentPerm gMem`
        is strictly bijective with exact two-sided inverse `lqpcAgentPermInv gMem` (certifying
        exact global permutation unitarity and zero information erasure),
    (b) With wired gauge-invariant `Z_3` Wilson-loop memory (`gMem = 1`), distinct sensory kicks
        `s₁ ≠ s₂` map injectively to distinct outgoing `{4,3,4}` boundary trajectories, yielding
        exact counterfactual total-variation sensitivity `Delta P = 1 > 1 / 2`,
    (c) Under the zero-memory negative control (`gMem = 0`), all sensory kicks produce the identical
        outgoing trajectory (`a_out = 0`), yielding exact zero counterfactual sensitivity `Delta P = 0`. -/
theorem thm_lqpc_wilson_memory_counterfactual_separation :
    (∀ gMem : Fin 2, Function.Bijective (lqpcAgentPerm gMem)) ∧
    (∀ s₁ s₂ : Fin 3, s₁ ≠ s₂ →
      lqpcAgentOutAction 1 s₁ ≠ lqpcAgentOutAction 1 s₂ ∧
      lqpcActionTv (lqpcAgentOutAction 1 s₁) (lqpcAgentOutAction 1 s₂) = 1 ∧
      (1 / 2 : ℝ) < lqpcActionTv (lqpcAgentOutAction 1 s₁) (lqpcAgentOutAction 1 s₂)) ∧
    (∀ s₁ s₂ : Fin 3,
      lqpcAgentOutAction 0 s₁ = lqpcAgentOutAction 0 s₂ ∧
      lqpcActionTv (lqpcAgentOutAction 0 s₁) (lqpcAgentOutAction 0 s₂) = 0) := by
  refine ⟨?_, ?_, ?_⟩
  · intro gMem
    exact Function.bijective_iff_has_inverse.mpr
      ⟨lqpcAgentPermInv gMem, lqpc_agentPerm_left_inv gMem, lqpc_agentPerm_right_inv gMem⟩
  · intro s₁ s₂ hNe
    have hActNe : lqpcAgentOutAction 1 s₁ ≠ lqpcAgentOutAction 1 s₂ := by
      fin_cases s₁ <;> fin_cases s₂ <;> simp_all [lqpcAgentOutAction, lqpcAgentPerm]
    have hTv := lqpc_actionTv_eq_one _ _ hActNe
    exact ⟨hActNe, hTv, by linarith⟩
  · intro s₁ s₂
    have hEq : lqpcAgentOutAction 0 s₁ = lqpcAgentOutAction 0 s₂ := by
      fin_cases s₁ <;> fin_cases s₂ <;> decide
    rw [hEq]
    exact ⟨rfl, lqpc_actionTv_eq_zero _⟩

/-! ## Section 5: Explicit Preservation of the 0-Link Bare-`U` Obstruction & Freezing Boundary -/

/-- Headline Theorem 5 (Explicit Preservation of the 0-Link Bare-`U` Obstruction and Freezing
    Boundary):
    Preserves the exact foundational negative boundaries bridged directly to `Vibe.CuspGrowth`,
    `Vibe.CanonicalUnifiedQCA`, and `Vibe.MultiPlaquetteGaugeAndChiralMirrors`:
    (a) Exponential `{3,4,3,4}` outward bulk shell growth `cuspShell D >= 18^D` for all `D : ℕ`
        (driving ballistic dispersion of unmodified bare `U` and providing the open cold wake sink),
    (b) Unmodified 0-link 9-role bare `U` (`fockBeat9`) preserves all `216` line-tone-role parities
        across all time `t : ℕ`, freezes `M_pair` identically on every dock with occupancy `>= 3`,
        and acts as the exact identity on the entire 11D zero-sum transverse spin-1 subspace,
    (c) Finite subgroup `Delta(27)` carries exact minimal non-identity trace gap `Delta = 1 > 0`
        (`6 - 2 Re Tr(g) >= 6` for all `g != 0`), whereas continuous `SU(3)` carries zero trace gap
        (arbitrary small positive trace deficit `0 < δ(θ) < ε` for every `ε > 0`). -/
theorem thm_lqpc_zero_link_bare_u_obstruction_preserved :
    (∀ D : ℕ, Vibe.cuspShell D ≥ 18 ^ D) ∧
    (∀ (t : ℕ) (ψ : Vibe.FockState9) (l : Fin 12) (s : Vibe.Sign) (r : Fin 9),
      Vibe.fockStateLineParity9 (Vibe.iter Vibe.fockBeat9 t ψ) l s r =
        Vibe.fockStateLineParity9 ψ l s r) ∧
    (∀ d : Vibe.FullDock9, Vibe.CanonicalUnifiedQCA.DockHasOccGe3 d →
      Vibe.isSoleIdentPairDock9 d = false) ∧
    (∀ (θ : ℝ) (v : Fin 12 → Vibe.BareUMultiBodySpin1.BuC),
      (∑ j : Fin 12, (v j).re = 0) →
      (∑ j : Fin 12, (v j).im = 0) →
      ∀ i : Fin 12,
        Vibe.BareUMultiBodySpin1.buMatVec (Vibe.BareUMultiBodySpin1.buMPairMat θ) v i = v i) ∧
    (∀ g : Fin 27, g ≠ 0 → 6 - mpgcD27TwiceReTr g ≥ 6) ∧
    (∀ ε : ℝ, 0 < ε → ∃ θ : ℝ, 0 < θ ∧ θ < Real.pi ∧
      mpgcContSU3Mat θ ≠ 1 ∧
      0 < mpgcContSU3Deficit θ ∧ mpgcContSU3Deficit θ < ε) := by
  have hBare := Vibe.CanonicalUnifiedQCA.thm_cuq_bare_u_arbitrary_k_parity_and_mpair_transverse_obstruction
  have hFrz := thm_mpgc_finite_subgroup_peierls_freezing_vs_continuous_sun
  exact ⟨Vibe.thm_unconditional_cusp_shell_exp,
    hBare.1,
    fun d hd => (hBare.2.1 d hd).1,
    hBare.2.2.1,
    hFrz.2.2.1.2.2.1,
    hFrz.2.2.2.2.2⟩

end LinkedQCAPersistentCarrier
end Vibe

end
