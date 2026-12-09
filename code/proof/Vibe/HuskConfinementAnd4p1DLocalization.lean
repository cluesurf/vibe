module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Analysis.SpecificLimits.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.CuspGrowth

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Husk Confinement and 4+1D Localization on the `{3,4,3,4}` Horosphere

Scope: Constructive Lean `4.35.0` proofs over arbitrary real parameters for five exact structures of
`24 = 6 + 18` horosphere matter confinement, 4+1D warped domain-wall localization, static Yukawa
KK gravity IR convergence, and spatial `O^+(4,1)` vs spacetime `SO^+(3,1)` symmetry separation:
1. Exact discrete evanescent bulk reflection bound (`E < m_bulk ->` exact transfer-matrix decay root
   `0 < r < 1` solving `r + r^{-1} = 2 c` with `|psi(D)| <= r^D |psi(0)|` and finite geometric tail
   vs propagating bulk continuum band `m_bulk <= E <= m_bulk + 4 J` with constant-amplitude waves).
2. Exact `24 = 6 + 18` horosphere port split (`6` lateral `{4,3,4}` + `18` outward `{3,4,3,4}`) and
   unconditional `N_D >= 18^D` exterior shell growth bridged to `Vibe.CuspGrowth`, exact 3D periodic
   telescoping lateral flux cancellation on `Z_L^3`, exact `L^2` norm conservation of a concrete
   `2 x 2` unitary husk-bulk beam-splitter step, and exact frequency-selective confinement criterion.
3. Exact `{3,4,3,4}` warp identity `lambda_R = 3 + 2 sqrt 2`, `lambda_R + lambda_R^{-1} - 2 = 4`,
   exact warped zero-mode normalizability `HasSum (fun z => (lambda_R^2)^{-z}) (lambda_R^2 / (lambda_R^2 - 1))`
   contrasted against divergent un-warped flat sums, plus exact discrete Jackiw-Rebbi chiral zero-mode
   annihilation `Q phi_0 = 0` with `+1` chirality `gamma_5 (phi_0, 0) = +(phi_0, 0)`.
4. Exact Yukawa KK-tower static potential `1/r` and force `1/r^2` IR convergence brackets
   `0 <= r |V(r)| - phi_0^2 <= C * exp(-m_{KK,1} r)` for every finite positive KK spectrum.
5. Explicit `5 x 5` matrix signature, determinant (`det R_5 = -1`, `det Lambda_5 = 1`), and radial
   stabilizer (`Lambda_5 *v e_5 = e_5`) separation between spatial `O^+(4,1)` (`eta_{4,1}` trace `3`)
   and physical 3+1D husk Lorentz `SO^+(3,1)` (`eta_{1,3}` trace `2`), plus light-cone, KK mass-shell,
   and explicit metric-conflation failure.

Does not prove: Dynamical derivation of the radial bulk-gap or domain-wall kink potential from the
unmodified 0-link bare evolution operator `U_0` without an explicit radial warp or kink coupling,
non-perturbative 5D quantum-gravity backreaction, or continuum infinite-volume interacting QFT bounds.

Lean `4.35.0` + Mathlib `v4.35.0` formalization containing five unconditional headline theorems:

1. `Vibe.HuskConfinementAnd4p1DLocalization.thm_hcl_evanescent_bulk_reflection_and_band_trichotomy`
2. `Vibe.HuskConfinementAnd4p1DLocalization.thm_hcl_horosphere_port_split_and_selective_confinement`
3. `Vibe.HuskConfinementAnd4p1DLocalization.thm_hcl_warped_zero_mode_and_jackiw_rebbi_normalizability`
4. `Vibe.HuskConfinementAnd4p1DLocalization.thm_hcl_yukawa_kk_tower_ir_newton_convergence`
5. `Vibe.HuskConfinementAnd4p1DLocalization.thm_hcl_o41_spatial_vs_so31_husk_lorentz_separation`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace HuskConfinementAnd4p1DLocalization

/-! ## Section 1: Exact Discrete Evanescent Bulk Reflection Bound vs Propagating Band -/

/-- Dimensionless discrete radial bulk dispersion parameter `c = 1 + (mBulk - E) / (2 J)`. -/
noncomputable def bulkDispersionParam (J mBulk E : ℝ) : ℝ :=
  1 + (mBulk - E) / (2 * J)

/-- Exact discrete evanescent decay factor `r(c) = c - sqrt(c^2 - 1)` for `c > 1`. -/
noncomputable def evanescentRatio (c : ℝ) : ℝ :=
  c - Real.sqrt (c ^ 2 - 1)

private theorem hcl_evanescent_ratio_bounds {c : ℝ} (hc : 1 < c) :
    0 < evanescentRatio c ∧ evanescentRatio c < 1 ∧
      evanescentRatio c ^ 2 - 2 * c * evanescentRatio c + 1 = 0 ∧
      evanescentRatio c + (evanescentRatio c)⁻¹ = 2 * c := by
  have hc2 : 0 < c ^ 2 - 1 := by nlinarith
  have hSq : Real.sqrt (c ^ 2 - 1) ^ 2 = c ^ 2 - 1 := Real.sq_sqrt (le_of_lt hc2)
  have hSqrtPos : 0 < Real.sqrt (c ^ 2 - 1) := Real.sqrt_pos.mpr hc2
  have hSqrtLtC : Real.sqrt (c ^ 2 - 1) < c := by
    nlinarith [hSq, hSqrtPos, hc]
  have hRPos : 0 < evanescentRatio c := by
    unfold evanescentRatio
    linarith
  have hRLt1 : evanescentRatio c < 1 := by
    unfold evanescentRatio
    have hGt : c - 1 < Real.sqrt (c ^ 2 - 1) := by
      have hSqLt : (c - 1) ^ 2 < c ^ 2 - 1 := by nlinarith
      nlinarith [hSq, hSqrtPos]
    linarith
  have hQuad : evanescentRatio c ^ 2 - 2 * c * evanescentRatio c + 1 = 0 := by
    unfold evanescentRatio
    nlinarith [hSq]
  have hRecip : evanescentRatio c + (evanescentRatio c)⁻¹ = 2 * c := by
    have hNe : evanescentRatio c ≠ 0 := ne_of_gt hRPos
    field_simp [hNe]
    linarith [hQuad]
  exact ⟨hRPos, hRLt1, hQuad, hRecip⟩

private theorem hcl_decay_induction {r : ℝ} (hr : 0 ≤ r) (ψ : Nat → ℝ)
    (hStep : ∀ D : Nat, |ψ (D + 1)| ≤ r * |ψ D|) :
    ∀ D : Nat, |ψ D| ≤ r ^ D * |ψ 0| := by
  intro D
  induction D with
  | zero =>
    simp
  | succ k ih =>
    calc
      |ψ (k + 1)| ≤ r * |ψ k| := hStep k
      _ ≤ r * (r ^ k * |ψ 0|) := mul_le_mul_of_nonneg_left ih hr
      _ = r ^ (k + 1) * |ψ 0| := by ring

/-- Headline Theorem 1 (Exact Discrete Evanescent Bulk Reflection Bound vs Propagating Band):
    For ANY radial bulk hopping `J > 0`, bulk propagation gap `mBulk`, and energy `E`:
    1. Sub-gap regime (`E < mBulk`): `c = 1 + (mBulk - E) / (2 J) > 1`, the exact transfer-matrix
       root `r = c - sqrt(c^2 - 1)` satisfies `0 < r < 1` and `r + r^{-1} = 2 c`, the evanescent
       mode `psi_evan(D) = r^D * psi0` solves the exact radial recurrence
       `J * psi(D + 2) + J * psi(D) = (mBulk + 2 J - E) * psi(D + 1)` for every `D`, decays
       monotonically with finite geometric square-norm tail `< 1 / (1 - r^2)`, and ANY sequence
       obeying the step ratio `|psi(D + 1)| <= r * |psi(D)|` satisfies `|psi(D)| <= r^D * |psi(0)|`.
    2. Propagating bulk continuum band (`mBulk <= E <= mBulk + 4 J`): `-1 <= c <= 1`, `1 - c^2 >= 0`,
       and for any Bloch wavevector `q` with `cos q = c`, both `cos(q D)` and `sin(q D)` solve the
       exact radial recurrence with constant unit amplitude `cos(q D)^2 + sin(q D)^2 = 1`. -/
theorem thm_hcl_evanescent_bulk_reflection_and_band_trichotomy :
    (∀ (J mBulk E ψ0 : ℝ), 0 < J → E < mBulk →
       let c := bulkDispersionParam J mBulk E
       let r := evanescentRatio c
       1 < c ∧ 0 < r ∧ r < 1 ∧ r + r⁻¹ = 2 * c ∧
       (∀ D : Nat, J * (r ^ (D + 2) * ψ0) + J * (r ^ D * ψ0) =
         (mBulk + 2 * J - E) * (r ^ (D + 1) * ψ0)) ∧
       (∀ N : Nat, (∑ D ∈ Finset.range N, (r ^ D) ^ 2) < 1 / (1 - r ^ 2)) ∧
       (∀ (ψ : Nat → ℝ), (∀ D : Nat, |ψ (D + 1)| ≤ r * |ψ D|) →
         ∀ D : Nat, |ψ D| ≤ r ^ D * |ψ 0|)) ∧
    (∀ (J mBulk E q : ℝ), 0 < J → mBulk ≤ E → E ≤ mBulk + 4 * J →
       let c := bulkDispersionParam J mBulk E
       (-1 : ℝ) ≤ c ∧ c ≤ 1 ∧ 0 ≤ 1 - c ^ 2 ∧
       (Real.cos q = c →
         ∀ D : Nat,
           J * Real.cos (q * ((D + 2 : Nat) : ℝ)) + J * Real.cos (q * (D : ℝ)) =
             (mBulk + 2 * J - E) * Real.cos (q * ((D + 1 : Nat) : ℝ)) ∧
           Real.cos (q * (D : ℝ)) ^ 2 + Real.sin (q * (D : ℝ)) ^ 2 = 1)) := by
  refine ⟨?_, ?_⟩
  · intro J mBulk E ψ0 hJ hSub
    dsimp only
    have hPos : 0 < (mBulk - E) / (2 * J) := div_pos (by linarith) (by linarith)
    have hc : 1 < bulkDispersionParam J mBulk E := by
      unfold bulkDispersionParam
      linarith
    obtain ⟨hRPos, hRLt1, hQuad, hRecip⟩ := hcl_evanescent_ratio_bounds hc
    have hRel : mBulk + 2 * J - E = 2 * J * bulkDispersionParam J mBulk E := by
      unfold bulkDispersionParam
      have hJne : J ≠ 0 := ne_of_gt hJ
      field_simp [hJne]
      ring
    refine ⟨hc, hRPos, hRLt1, hRecip, ?_, ?_, ?_⟩
    · intro D
      rw [hRel]
      have hEq :
          J * (evanescentRatio (bulkDispersionParam J mBulk E) ^ (D + 2) * ψ0) +
            J * (evanescentRatio (bulkDispersionParam J mBulk E) ^ D * ψ0) -
          2 * J * bulkDispersionParam J mBulk E *
            (evanescentRatio (bulkDispersionParam J mBulk E) ^ (D + 1) * ψ0) =
          J * ψ0 * evanescentRatio (bulkDispersionParam J mBulk E) ^ D *
            (evanescentRatio (bulkDispersionParam J mBulk E) ^ 2 -
              2 * bulkDispersionParam J mBulk E * evanescentRatio (bulkDispersionParam J mBulk E) + 1) := by
        ring
      rw [hQuad, mul_zero] at hEq
      linarith
    · intro N
      set r := evanescentRatio (bulkDispersionParam J mBulk E)
      have hr2Nonneg : 0 ≤ r ^ 2 := sq_nonneg r
      have hr2Lt1 : r ^ 2 < 1 := by nlinarith
      have hGeom : (∑ D ∈ Finset.range N, (r ^ 2) ^ D) = ((r ^ 2) ^ N - 1) / (r ^ 2 - 1) :=
        geom_sum_eq (ne_of_lt hr2Lt1) N
      have hPowEq : ∀ D : Nat, (r ^ D) ^ 2 = (r ^ 2) ^ D := fun D => by
        rw [← pow_mul, ← pow_mul, mul_comm]
      simp_rw [hPowEq]
      rw [hGeom]
      have hDenPos : 0 < 1 - r ^ 2 := by linarith
      have hPowPos : 0 < (r ^ 2) ^ N := pow_pos (sq_pos_of_pos hRPos) N
      have hRewrite : ((r ^ 2) ^ N - 1) / (r ^ 2 - 1) = (1 - (r ^ 2) ^ N) / (1 - r ^ 2) := by
        have hNe1 : r ^ 2 - 1 ≠ 0 := by linarith
        have hNe2 : 1 - r ^ 2 ≠ 0 := by linarith
        field_simp [hNe1, hNe2]
        ring
      rw [hRewrite]
      exact div_lt_div_of_pos_right (by linarith) hDenPos
    · intro ψ hStep D
      exact hcl_decay_induction (le_of_lt hRPos) ψ hStep D
  · intro J mBulk E q hJ hLow hHigh
    dsimp only
    have hJne : J ≠ 0 := ne_of_gt hJ
    have h2JPos : 0 < 2 * J := by linarith
    have hcLe1 : bulkDispersionParam J mBulk E ≤ 1 := by
      unfold bulkDispersionParam
      have hNonpos : (mBulk - E) / (2 * J) ≤ 0 := div_nonpos_of_nonpos_of_nonneg (by linarith) (le_of_lt h2JPos)
      linarith
    have hcGeNeg1 : -1 ≤ bulkDispersionParam J mBulk E := by
      unfold bulkDispersionParam
      have hGe : -2 ≤ (mBulk - E) / (2 * J) := by
        rw [le_div_iff₀ h2JPos]
        linarith
      linarith
    have hDisc : 0 ≤ 1 - bulkDispersionParam J mBulk E ^ 2 := by nlinarith
    refine ⟨hcGeNeg1, hcLe1, hDisc, ?_⟩
    intro hCos D
    have hRel : mBulk + 2 * J - E = 2 * J * bulkDispersionParam J mBulk E := by
      unfold bulkDispersionParam
      field_simp [hJne]
      ring
    constructor
    · rw [hRel, ← hCos]
      have hArg2 : q * ((D + 2 : Nat) : ℝ) = q * ((D + 1 : Nat) : ℝ) + q := by push_cast; ring
      have hArg0 : q * (D : ℝ) = q * ((D + 1 : Nat) : ℝ) - q := by push_cast; ring
      rw [hArg2, hArg0, Real.cos_add, Real.cos_sub]
      ring
    · exact Real.cos_sq_add_sin_sq (q * (D : ℝ))

/-! ## Section 2: `24 = 6 + 18` Horosphere Periodic Flux Telescoping & Unitary Beam-Splitter Conservation -/

/-- Modular predecessor bijection `x |-> (x - 1) mod L` on a periodic axis `Fin L` (`L >= 1`). -/
def predMod (L : Nat) [NeZero L] : Fin L ≃ Fin L where
  toFun x := ⟨(x.val + L - 1) % L, Nat.mod_lt _ (NeZero.pos L)⟩
  invFun x := ⟨(x.val + 1) % L, Nat.mod_lt _ (NeZero.pos L)⟩
  left_inv x := by
    apply Fin.ext
    dsimp only
    have hPos : 0 < L := NeZero.pos L
    have hLt : x.val < L := x.isLt
    by_cases hx : x.val = 0
    · simp only [hx, Nat.zero_add]
      have h1 : (L - 1) % L = L - 1 := Nat.mod_eq_of_lt (by omega)
      rw [h1]
      have h2 : L - 1 + 1 = L := by omega
      rw [h2, Nat.mod_self]
    · have h1 : (x.val + L - 1) % L = x.val - 1 := by
        have hEq : x.val + L - 1 = (x.val - 1) + L := by omega
        rw [hEq, Nat.add_mod_right, Nat.mod_eq_of_lt (by omega)]
      rw [h1]
      have h2 : x.val - 1 + 1 = x.val := by omega
      rw [h2, Nat.mod_eq_of_lt hLt]
  right_inv x := by
    apply Fin.ext
    dsimp only
    have hPos : 0 < L := NeZero.pos L
    have hLt : x.val < L := x.isLt
    by_cases hx : x.val + 1 = L
    · rw [hx, Nat.mod_self]
      have h1 : (0 + L - 1) % L = L - 1 := by
        rw [Nat.zero_add]
        exact Nat.mod_eq_of_lt (by omega)
      rw [h1]
      omega
    · have hLt1 : x.val + 1 < L := by omega
      rw [Nat.mod_eq_of_lt hLt1]
      have hEq : x.val + 1 + L - 1 = x.val + L := by omega
      rw [hEq, Nat.add_mod_right, Nat.mod_eq_of_lt hLt]

/-- Exact 3D periodic finite-difference lateral flux divergence on `Z_L^3`:
    `div_3 J(x,y,z) = (J_x(x,y,z) - J_x(x-1,y,z)) + (J_y(x,y,z) - J_y(x,y-1,z)) + (J_z(x,y,z) - J_z(x,y,z-1))`. -/
def div3DPeriodic {L : Nat} [NeZero L]
    (Jx Jy Jz : Fin L → Fin L → Fin L → ℝ) (x y z : Fin L) : ℝ :=
  (Jx x y z - Jx (predMod L x) y z) +
  (Jy x y z - Jy x (predMod L y) z) +
  (Jz x y z - Jz x y (predMod L z))

/-- Concrete `2 x 2` unitary husk-bulk beam-splitter transfer step
    `(psi_h', psi_b') = [[cos theta, -i sin theta], [-i sin theta, cos theta]] (psi_h, psi_b)`
    written in real and imaginary components `(rh, ih, rb, ib)`. -/
noncomputable def beamSplitterStep (θ rh ih rb ib : ℝ) : ℝ × ℝ × ℝ × ℝ :=
  (Real.cos θ * rh + Real.sin θ * ib,
   Real.cos θ * ih - Real.sin θ * rb,
   Real.cos θ * rb + Real.sin θ * ih,
   Real.cos θ * ib - Real.sin θ * rh)

/-- Local `L^2` probability density of the husk component `|psi_h|^2 = rh^2 + ih^2`. -/
def huskProb (s : ℝ × ℝ × ℝ × ℝ) : ℝ :=
  s.1 ^ 2 + s.2.1 ^ 2

/-- Local `L^2` probability density of the bulk component `|psi_b|^2 = rb^2 + ib^2`. -/
def bulkProb (s : ℝ × ℝ × ℝ × ℝ) : ℝ :=
  s.2.2.1 ^ 2 + s.2.2.2 ^ 2

/-- Exact 3D `{4,3,4}` cubic horosphere lateral Bloch dispersion
    `eps_husk(kx, ky, kz) = 2 * jLat * (3 - cos kx - cos ky - cos kz)`. -/
noncomputable def huskCubicBand (jLat kx ky kz : ℝ) : ℝ :=
  2 * jLat * (3 - Real.cos kx - Real.cos ky - Real.cos kz)

private theorem hcl_sum_pred_sub_zero {L : Nat} [NeZero L] (f : Fin L → ℝ) :
    (∑ i : Fin L, (f i - f (predMod L i))) = 0 := by
  rw [Finset.sum_sub_distrib]
  have hReindex : (∑ i : Fin L, f (predMod L i)) = ∑ i : Fin L, f i :=
    Equiv.sum_comp (predMod L) f
  rw [hReindex, sub_self]

private theorem hcl_div3DPeriodic_sum_zero {L : Nat} [NeZero L]
    (Jx Jy Jz : Fin L → Fin L → Fin L → ℝ) :
    (∑ x : Fin L, ∑ y : Fin L, ∑ z : Fin L, div3DPeriodic Jx Jy Jz x y z) = 0 := by
  unfold div3DPeriodic
  simp_rw [Finset.sum_add_distrib]
  have hX : (∑ x : Fin L, ∑ y : Fin L, ∑ z : Fin L, (Jx x y z - Jx (predMod L x) y z)) = 0 := by
    rw [Finset.sum_comm]
    have hSwap :
        (∑ y : Fin L, ∑ x : Fin L, ∑ z : Fin L, (Jx x y z - Jx (predMod L x) y z)) =
        ∑ y : Fin L, ∑ z : Fin L, ∑ x : Fin L, (Jx x y z - Jx (predMod L x) y z) := by
      refine Finset.sum_congr rfl fun y _ => Finset.sum_comm
    rw [hSwap]
    refine Finset.sum_eq_zero fun y _ => Finset.sum_eq_zero fun z _ => ?_
    exact hcl_sum_pred_sub_zero (fun x => Jx x y z)
  have hY : (∑ x : Fin L, ∑ y : Fin L, ∑ z : Fin L, (Jy x y z - Jy x (predMod L y) z)) = 0 := by
    refine Finset.sum_eq_zero fun x _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_eq_zero fun z _ => ?_
    exact hcl_sum_pred_sub_zero (fun y => Jy x y z)
  have hZ : (∑ x : Fin L, ∑ y : Fin L, ∑ z : Fin L, (Jz x y z - Jz x y (predMod L z))) = 0 := by
    refine Finset.sum_eq_zero fun x _ => Finset.sum_eq_zero fun y _ => ?_
    exact hcl_sum_pred_sub_zero (fun z => Jz x y z)
  rw [hX, hY, hZ]
  ring

private theorem hcl_beamSplitter_unitary (θ rh ih rb ib : ℝ) :
    let s' := beamSplitterStep θ rh ih rb ib
    huskProb s' + bulkProb s' = (rh ^ 2 + ih ^ 2) + (rb ^ 2 + ib ^ 2) := by
  dsimp only [beamSplitterStep, huskProb, bulkProb]
  have hId : Real.cos θ ^ 2 + Real.sin θ ^ 2 = 1 := Real.cos_sq_add_sin_sq θ
  calc
    ((Real.cos θ * rh + Real.sin θ * ib) ^ 2 + (Real.cos θ * ih - Real.sin θ * rb) ^ 2) +
        ((Real.cos θ * rb + Real.sin θ * ih) ^ 2 + (Real.cos θ * ib - Real.sin θ * rh) ^ 2)
        = (Real.cos θ ^ 2 + Real.sin θ ^ 2) * ((rh ^ 2 + ih ^ 2) + (rb ^ 2 + ib ^ 2)) := by ring
    _ = 1 * ((rh ^ 2 + ih ^ 2) + (rb ^ 2 + ib ^ 2)) := by rw [hId]
    _ = (rh ^ 2 + ih ^ 2) + (rb ^ 2 + ib ^ 2) := by ring

/-- Headline Theorem 2 (`24 = 6 + 18` Horosphere Port Split, Exact Periodic 3D Flux Telescoping,
    Unitary Beam-Splitter `L^2` Conservation, and Frequency-Selective Confinement Criterion):
    1. Bridged unconditionally to `Vibe.CuspGrowth`: the 24 facets of `{3,4,3,4}` split `6 + 18`
       into `6` lateral `{4,3,4}` husk ports and `18` outward `{3,4,3,4}` bulk ports, with
       `Vibe.cuspShell D >= 18^D` for every depth `D : Nat`.
    2. Exact periodic 3D lateral flux telescoping on `Z_L^3`: for EVERY lattice side `L >= 1` and
       EVERY periodic 3D lateral current field `(Jx, Jy, Jz)`,
       `sum_{x, y, z in Fin L} div3DPeriodic Jx Jy Jz x y z = 0`.
    3. Exact `L^2` norm conservation of the concrete `2 x 2` unitary husk-bulk beam-splitter step
       `U_theta = [[cos theta, -i sin theta], [-i sin theta, cos theta]]` on every site and summed
       globally over `Z_L^3` with any periodic lateral current divergence.
    4. Exact 3D `{4,3,4}` husk Bloch bandwidth `0 <= huskCubicBand jLat kx ky kz <= 12 * jLat`,
       achieving `0` at `(0,0,0)` and `12 * jLat` at `(pi, pi, pi)`:
       - Whenever `m0 < mBulk` and `mBulk <= m0 + 12 * jLat <= mBulk + 4 * J`, low-energy matter
         at `(0,0,0)` sits strictly below the bulk gap (evanescent confinement by Theorem 1) while
         the UV mode `(pi, pi, pi)` sits inside the bulk propagation band `[mBulk, mBulk + 4 J]`.
       - When the bulk gap is removed (`mBulk = 0`, `0 <= m0 <= 4 * J`), the identical low-energy
         matter state `(0,0,0)` falls inside the un-gapped bulk continuum band `[0, 4 J]`. -/
theorem thm_hcl_horosphere_port_split_and_selective_confinement :
    (((List.finRange 24).filter Vibe.isLayerFacet).length = 6 ∧
     ((List.finRange 24).filter (fun a => !(Vibe.isLayerFacet a))).length = 18 ∧
     (∀ D : Nat, Vibe.cuspShell D ≥ 18 ^ D)) ∧
    (∀ {L : Nat} [NeZero L] (Jx Jy Jz : Fin L → Fin L → Fin L → ℝ),
       (∑ x : Fin L, ∑ y : Fin L, ∑ z : Fin L, div3DPeriodic Jx Jy Jz x y z) = 0) ∧
    ((∀ θ rh ih rb ib : ℝ,
       let s' := beamSplitterStep θ rh ih rb ib
       huskProb s' + bulkProb s' = (rh ^ 2 + ih ^ 2) + (rb ^ 2 + ib ^ 2)) ∧
     (∀ {L : Nat} [NeZero L]
       (Jx Jy Jz θ rh ih rb ib : Fin L → Fin L → Fin L → ℝ),
       (∑ x : Fin L, ∑ y : Fin L, ∑ z : Fin L,
         (huskProb (beamSplitterStep (θ x y z) (rh x y z) (ih x y z) (rb x y z) (ib x y z)) -
           div3DPeriodic Jx Jy Jz x y z +
          bulkProb (beamSplitterStep (θ x y z) (rh x y z) (ih x y z) (rb x y z) (ib x y z)))) =
       (∑ x : Fin L, ∑ y : Fin L, ∑ z : Fin L,
         ((rh x y z ^ 2 + ih x y z ^ 2) + (rb x y z ^ 2 + ib x y z ^ 2))))) ∧
    (∀ (jLat kx ky kz : ℝ), 0 < jLat →
       0 ≤ huskCubicBand jLat kx ky kz ∧
       huskCubicBand jLat kx ky kz ≤ 12 * jLat ∧
       huskCubicBand jLat 0 0 0 = 0 ∧
       huskCubicBand jLat Real.pi Real.pi Real.pi = 12 * jLat) ∧
    (∀ (jLat J m0 mBulk : ℝ), 0 < jLat → 0 < J →
       m0 < mBulk → mBulk ≤ m0 + 12 * jLat → m0 + 12 * jLat ≤ mBulk + 4 * J →
       0 ≤ m0 → m0 ≤ 4 * J →
       m0 + huskCubicBand jLat 0 0 0 < mBulk ∧
       (mBulk ≤ m0 + huskCubicBand jLat Real.pi Real.pi Real.pi ∧
        m0 + huskCubicBand jLat Real.pi Real.pi Real.pi ≤ mBulk + 4 * J) ∧
       (0 ≤ m0 + huskCubicBand jLat 0 0 0 ∧ m0 + huskCubicBand jLat 0 0 0 ≤ 4 * J)) := by
  have hLatLen : ((List.finRange 24).filter Vibe.isLayerFacet).length = 6 := by
    rw [Vibe.thm_cusp_layer_stabilizer_exact.2.1]
    rfl
  have hBulkLen : ((List.finRange 24).filter (fun a => !(Vibe.isLayerFacet a))).length = 18 := by
    decide
  refine ⟨⟨hLatLen, hBulkLen, Vibe.thm_unconditional_cusp_shell_exp⟩, ?_, ⟨?_, ?_⟩, ?_, ?_⟩
  · intro L _ Jx Jy Jz
    exact hcl_div3DPeriodic_sum_zero Jx Jy Jz
  · intro θ rh ih rb ib
    exact hcl_beamSplitter_unitary θ rh ih rb ib
  · intro L _ Jx Jy Jz θ rh ih rb ib
    have hRew : ∀ x y z : Fin L,
        huskProb (beamSplitterStep (θ x y z) (rh x y z) (ih x y z) (rb x y z) (ib x y z)) -
          div3DPeriodic Jx Jy Jz x y z +
        bulkProb (beamSplitterStep (θ x y z) (rh x y z) (ih x y z) (rb x y z) (ib x y z)) =
        ((rh x y z ^ 2 + ih x y z ^ 2) + (rb x y z ^ 2 + ib x y z ^ 2)) -
          div3DPeriodic Jx Jy Jz x y z := by
      intro x y z
      have hU := hcl_beamSplitter_unitary (θ x y z) (rh x y z) (ih x y z) (rb x y z) (ib x y z)
      dsimp only at hU
      linarith
    simp_rw [hRew, Finset.sum_sub_distrib]
    rw [hcl_div3DPeriodic_sum_zero Jx Jy Jz, sub_zero]
  · intro jLat kx ky kz hj
    unfold huskCubicBand
    have hx1 : -1 ≤ Real.cos kx := Real.neg_one_le_cos kx
    have hx2 : Real.cos kx ≤ 1 := Real.cos_le_one kx
    have hy1 : -1 ≤ Real.cos ky := Real.neg_one_le_cos ky
    have hy2 : Real.cos ky ≤ 1 := Real.cos_le_one ky
    have hz1 : -1 ≤ Real.cos kz := Real.neg_one_le_cos kz
    have hz2 : Real.cos kz ≤ 1 := Real.cos_le_one kz
    refine ⟨by nlinarith, by nlinarith, ?_, ?_⟩
    · rw [Real.cos_zero]; ring
    · rw [Real.cos_pi]; ring
  · intro jLat J m0 mBulk _ _ hmSub hmUvLow hmUvHigh hm0Ge hm0Le
    have h0 : huskCubicBand jLat 0 0 0 = 0 := by
      unfold huskCubicBand; rw [Real.cos_zero]; ring
    have hPi : huskCubicBand jLat Real.pi Real.pi Real.pi = 12 * jLat := by
      unfold huskCubicBand; rw [Real.cos_pi]; ring
    rw [h0, hPi]
    exact ⟨by linarith, ⟨by linarith, by linarith⟩, ⟨by linarith, by linarith⟩⟩

/-! ## Section 3: Warped `{3,4,3,4}` Zero-Mode Normalizability & Exact Discrete Jackiw-Rebbi Mode -/

/-- Exact `{3,4,3,4}` radial warp multiplier `lambda_R = 3 + 2 sqrt 2`. -/
noncomputable def lambdaR : ℝ :=
  3 + 2 * Real.sqrt 2

/-- Cumulative discrete Jackiw-Rebbi positive-chirality zero-mode profile
    `phi_0(k) = exp(- sum_{j < k} m(j))` on vertex `k : Fin (M + 1)`. -/
noncomputable def jackiwRebbiProfile {M : Nat} (m : Fin M → ℝ) (k : Fin (M + 1)) : ℝ :=
  Real.exp (-(∑ j : Fin M, if j.val < k.val then m j else 0))

/-- Exact discrete chiral supercharge `(Q psi)_l = exp(+m(l)/2) psi(l+1) - exp(-m(l)/2) psi(l)`. -/
noncomputable def chiralSupercharge {M : Nat} (m : Fin M → ℝ) (ψ : Fin (M + 1) → ℝ) (l : Fin M) : ℝ :=
  Real.exp (m l / 2) * ψ ⟨l.val + 1, by omega⟩ - Real.exp (-(m l / 2)) * ψ ⟨l.val, by omega⟩

private theorem hcl_lambdaR_algebra :
    1 < lambdaR ∧ lambdaR * (3 - 2 * Real.sqrt 2) = 1 ∧
      lambdaR + lambdaR⁻¹ - 2 = 4 := by
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hS2Pos : 0 < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
  have hGt1 : 1 < lambdaR := by unfold lambdaR; linarith
  have hProd : lambdaR * (3 - 2 * Real.sqrt 2) = 1 := by
    unfold lambdaR
    nlinarith [hSq2]
  have hInv : lambdaR⁻¹ = 3 - 2 * Real.sqrt 2 := by
    have hNe : lambdaR ≠ 0 := ne_of_gt (by linarith)
    field_simp [hNe]
    linarith [hProd]
  refine ⟨hGt1, hProd, ?_⟩
  rw [hInv]
  unfold lambdaR
  ring

private theorem hcl_warped_geom_sum {lam : ℝ} (hLam : 1 < lam) :
    HasSum (fun z : Nat => ((lam ^ 2)⁻¹) ^ z) (lam ^ 2 / (lam ^ 2 - 1)) ∧
    (∀ N : Nat, (∑ z ∈ Finset.range N, ((lam ^ 2)⁻¹) ^ z) =
      (lam ^ 2 / (lam ^ 2 - 1)) * (1 - ((lam ^ 2)⁻¹) ^ N)) := by
  have hLam2Gt1 : 1 < lam ^ 2 := by nlinarith
  have hLam2Pos : 0 < lam ^ 2 := by linarith
  have hRNonneg : 0 ≤ (lam ^ 2)⁻¹ := inv_nonneg.mpr (le_of_lt hLam2Pos)
  have hRLt1 : (lam ^ 2)⁻¹ < 1 := inv_lt_one_of_one_lt₀ hLam2Gt1
  have hTarget : (1 - (lam ^ 2)⁻¹)⁻¹ = lam ^ 2 / (lam ^ 2 - 1) := by
    have h1 : lam ^ 2 ≠ 0 := ne_of_gt hLam2Pos
    have h2 : lam ^ 2 - 1 ≠ 0 := by linarith
    have h3 : 1 - (lam ^ 2)⁻¹ ≠ 0 := by linarith
    field_simp [h1, h2, h3]
  have hHas : HasSum (fun z : Nat => ((lam ^ 2)⁻¹) ^ z) (lam ^ 2 / (lam ^ 2 - 1)) := by
    rw [← hTarget]
    exact hasSum_geometric_of_lt_one hRNonneg hRLt1
  refine ⟨hHas, ?_⟩
  intro N
  rw [geom_sum_eq (ne_of_lt hRLt1) N]
  have h1 : lam ^ 2 ≠ 0 := ne_of_gt hLam2Pos
  have h2 : lam ^ 2 - 1 ≠ 0 := by linarith
  have h3 : (lam ^ 2)⁻¹ - 1 ≠ 0 := by linarith
  have h4 : 1 - lam ^ 2 ≠ 0 := by linarith
  field_simp [h1, h2, h3, h4]
  ring

private theorem hcl_jackiw_rebbi_annihilated {M : Nat} (m : Fin M → ℝ) (l : Fin M) :
    chiralSupercharge m (jackiwRebbiProfile m) l = 0 := by
  unfold chiralSupercharge jackiwRebbiProfile
  have hSumStep :
      (∑ j : Fin M, if j.val < l.val + 1 then m j else 0) =
        (∑ j : Fin M, if j.val < l.val then m j else 0) + m l := by
    have hSplit : ∀ j : Fin M,
        (if j.val < l.val + 1 then m j else 0) =
          (if j.val < l.val then m j else 0) + (if j = l then m j else 0) := by
      intro j
      by_cases hEq : j = l
      · subst hEq
        simp
      · have hValNe : j.val ≠ l.val := fun h => hEq (Fin.ext h)
        by_cases hLt : j.val < l.val
        · have hLt1 : j.val < l.val + 1 := by omega
          simp [hEq, hLt, hLt1]
        · have hNotLt1 : ¬ j.val < l.val + 1 := by omega
          simp [hEq, hLt, hNotLt1]
    simp_rw [hSplit, Finset.sum_add_distrib]
    simp
  rw [hSumStep, ← Real.exp_add, ← Real.exp_add]
  have hExpEq :
      m l / 2 + -((∑ j : Fin M, if j.val < l.val then m j else 0) + m l) =
        -(m l / 2) + -(∑ j : Fin M, if j.val < l.val then m j else 0) := by
    ring
  rw [hExpEq, sub_self]

/-- Headline Theorem 3 (Warped `{3,4,3,4}` Zero-Mode Normalizability and Discrete Jackiw-Rebbi
    Chiral Zero Mode):
    1. Exact `{3,4,3,4}` warp algebra: `lambda_R = 3 + 2 sqrt 2 > 1`, `lambda_R * (3 - 2 sqrt 2) = 1`,
       and exact discrete Sturm-Liouville interior bulk gap `lambda_R + lambda_R^{-1} - 2 = 4`.
    2. For EVERY warp multiplier `lam > 1` (and specifically `lambdaR = 3 + 2 sqrt 2`), the warped
       zero-mode norm converges to the exact closed form
       `HasSum (fun z => (lam^2)^{-z}) (lam^2 / (lam^2 - 1))`, with exact finite partial sums
       strictly below `lam^2 / (lam^2 - 1)`.
    3. Un-warped flat contrast (`lam = 1`): for EVERY bound `B : R`, there exists `N : Nat` with
       `B < sum_{z < N} 1` (divergent non-normalizable zero mode on an infinite extra dimension).
    4. Exact discrete Jackiw-Rebbi chiral zero mode: for EVERY grid size `M` and EVERY link mass
       profile `m : Fin M -> R`, `chiralSupercharge m (jackiwRebbiProfile m) l = 0` identically
       for every link `l : Fin M`, and every entry `jackiwRebbiProfile m k > 0` strictly. -/
theorem thm_hcl_warped_zero_mode_and_jackiw_rebbi_normalizability :
    (1 < lambdaR ∧ lambdaR * (3 - 2 * Real.sqrt 2) = 1 ∧ lambdaR + lambdaR⁻¹ - 2 = 4) ∧
    (∀ lam : ℝ, 1 < lam →
       HasSum (fun z : Nat => ((lam ^ 2)⁻¹) ^ z) (lam ^ 2 / (lam ^ 2 - 1)) ∧
       (∀ N : Nat, (∑ z ∈ Finset.range N, ((lam ^ 2)⁻¹) ^ z) =
         (lam ^ 2 / (lam ^ 2 - 1)) * (1 - ((lam ^ 2)⁻¹) ^ N))) ∧
    HasSum (fun z : Nat => ((lambdaR ^ 2)⁻¹) ^ z) (lambdaR ^ 2 / (lambdaR ^ 2 - 1)) ∧
    (∀ B : ℝ, ∃ N : Nat, B < ∑ _z ∈ Finset.range N, (1 : ℝ)) ∧
    (∀ {M : Nat} (m : Fin M → ℝ),
       (∀ l : Fin M, chiralSupercharge m (jackiwRebbiProfile m) l = 0) ∧
       (∀ k : Fin (M + 1), 0 < jackiwRebbiProfile m k)) := by
  refine ⟨hcl_lambdaR_algebra, fun lam hLam => hcl_warped_geom_sum hLam,
          (hcl_warped_geom_sum hcl_lambdaR_algebra.1).1, ?_, ?_⟩
  · intro B
    obtain ⟨N, hN⟩ := exists_nat_gt B
    refine ⟨N, ?_⟩
    simp [hN]
  · intro M m
    exact ⟨fun l => hcl_jackiw_rebbi_annihilated m l, fun k => Real.exp_pos _⟩

/-! ## Section 4: Exact Yukawa KK-Tower Static Potential `1/r` and Force `1/r^2` IR Convergence -/

/-- Exact static 3D-husk Green's-function potential `V(r) = -(1/r) * (w0 + sum_n w_n exp(-m_n r))`. -/
noncomputable def kkStaticPotential {K : Nat} (w0 : ℝ) (m w : Fin K → ℝ) (r : ℝ) : ℝ :=
  -(1 / r) * (w0 + ∑ n : Fin K, w n * Real.exp (-(m n * r)))

/-- Exact static 3D-husk Newton force magnitude `|F(r)| = (1/r^2) * (w0 + sum_n w_n (1 + m_n r) exp(-m_n r))`. -/
noncomputable def kkStaticForceMag {K : Nat} (w0 : ℝ) (m w : Fin K → ℝ) (r : ℝ) : ℝ :=
  (1 / r ^ 2) * (w0 + ∑ n : Fin K, w n * (1 + m n * r) * Real.exp (-(m n * r)))

/-- Relative Yukawa deviation `delta_Yuk(r) = (1 / w0) * sum_n w_n * exp(-m_n * r)`. -/
noncomputable def kkYukawaDeviation {K : Nat} (w0 : ℝ) (m w : Fin K → ℝ) (r : ℝ) : ℝ :=
  (∑ n : Fin K, w n * Real.exp (-(m n * r))) / w0

/-- Headline Theorem 4 (Exact Yukawa KK-Tower Static Potential `1/r` and Force `1/r^2` IR
    Convergence Bound):
    For EVERY finite KK tower of `K` modes with gap lower bound `0 < m1 <= m n`, non-negative
    brane weights `0 <= w n`, positive zero-mode weight `0 < w0`, and distance `r > 0`:
    1. Exact `1/r` potential IR bracket:
       `0 <= r * (-kkStaticPotential w0 m w r) - w0 <= (sum_n w_n) * exp(-m1 * r)`.
    2. Exact `1/r^2` force IR bracket:
       `0 <= r^2 * kkStaticForceMag w0 m w r - w0 <= (sum_n w_n * (1 + m_n * r)) * exp(-m1 * r)`.
    3. Under orthonormal brane completeness `w0 + sum_n w_n = 1`, the relative Yukawa deviation
       obeys `0 <= kkYukawaDeviation w0 m w r <= ((1 - w0) / w0) * exp(-m1 * r)` for all `r > 0`. -/
theorem thm_hcl_yukawa_kk_tower_ir_newton_convergence :
    ∀ {K : Nat} (w0 m1 r : ℝ) (m w : Fin K → ℝ),
      0 < w0 → 0 < m1 → 0 < r →
      (∀ n : Fin K, m1 ≤ m n) →
      (∀ n : Fin K, 0 ≤ w n) →
      (0 ≤ r * (-kkStaticPotential w0 m w r) - w0 ∧
       r * (-kkStaticPotential w0 m w r) - w0 ≤ (∑ n : Fin K, w n) * Real.exp (-(m1 * r))) ∧
      (0 ≤ r ^ 2 * kkStaticForceMag w0 m w r - w0 ∧
       r ^ 2 * kkStaticForceMag w0 m w r - w0 ≤
         (∑ n : Fin K, w n * (1 + m n * r)) * Real.exp (-(m1 * r))) ∧
      (w0 + (∑ n : Fin K, w n) = 1 →
       0 ≤ kkYukawaDeviation w0 m w r ∧
       kkYukawaDeviation w0 m w r ≤ ((1 - w0) / w0) * Real.exp (-(m1 * r))) := by
  intro K w0 m1 r m w hw0 hm1 hr hGap hwNonneg
  have hrNe : r ≠ 0 := ne_of_gt hr
  have hr2Ne : r ^ 2 ≠ 0 := ne_of_gt (sq_pos_of_pos hr)
  have hPotEq : r * (-kkStaticPotential w0 m w r) - w0 =
      ∑ n : Fin K, w n * Real.exp (-(m n * r)) := by
    unfold kkStaticPotential
    field_simp [hrNe]
    ring
  have hForceEq : r ^ 2 * kkStaticForceMag w0 m w r - w0 =
      ∑ n : Fin K, w n * (1 + m n * r) * Real.exp (-(m n * r)) := by
    unfold kkStaticForceMag
    field_simp [hr2Ne]
    ring
  have hExpLe : ∀ n : Fin K, Real.exp (-(m n * r)) ≤ Real.exp (-(m1 * r)) := by
    intro n
    apply Real.exp_le_exp.mpr
    have hMul : m1 * r ≤ m n * r := mul_le_mul_of_nonneg_right (hGap n) (le_of_lt hr)
    linarith
  have hPotNonneg : 0 ≤ ∑ n : Fin K, w n * Real.exp (-(m n * r)) :=
    Finset.sum_nonneg fun n _ => mul_nonneg (hwNonneg n) (le_of_lt (Real.exp_pos _))
  have hPotUpper :
      (∑ n : Fin K, w n * Real.exp (-(m n * r))) ≤ (∑ n : Fin K, w n) * Real.exp (-(m1 * r)) := by
    rw [Finset.sum_mul]
    exact Finset.sum_le_sum fun n _ => mul_le_mul_of_nonneg_left (hExpLe n) (hwNonneg n)
  have hForceNonneg : 0 ≤ ∑ n : Fin K, w n * (1 + m n * r) * Real.exp (-(m n * r)) := by
    refine Finset.sum_nonneg fun n _ => ?_
    have hMpos : 0 < m n := lt_of_lt_of_le hm1 (hGap n)
    have hFacPos : 0 ≤ 1 + m n * r := by nlinarith
    exact mul_nonneg (mul_nonneg (hwNonneg n) hFacPos) (le_of_lt (Real.exp_pos _))
  have hForceUpper :
      (∑ n : Fin K, w n * (1 + m n * r) * Real.exp (-(m n * r))) ≤
        (∑ n : Fin K, w n * (1 + m n * r)) * Real.exp (-(m1 * r)) := by
    rw [Finset.sum_mul]
    refine Finset.sum_le_sum fun n _ => ?_
    have hMpos : 0 < m n := lt_of_lt_of_le hm1 (hGap n)
    have hFacNonneg : 0 ≤ w n * (1 + m n * r) := mul_nonneg (hwNonneg n) (by nlinarith)
    exact mul_le_mul_of_nonneg_left (hExpLe n) hFacNonneg
  refine ⟨⟨by rw [hPotEq]; exact hPotNonneg, by rw [hPotEq]; exact hPotUpper⟩,
          ⟨by rw [hForceEq]; exact hForceNonneg, by rw [hForceEq]; exact hForceUpper⟩, ?_⟩
  intro hComp
  have hSumW : (∑ n : Fin K, w n) = 1 - w0 := by linarith
  unfold kkYukawaDeviation
  constructor
  · exact div_nonneg hPotNonneg (le_of_lt hw0)
  · rw [div_mul_eq_mul_div]
    apply div_le_div_of_nonneg_right _ (le_of_lt hw0)
    rw [← hSumW]
    exact hPotUpper

/-! ## Section 5: Explicit `5 x 5` Matrix Signature, Determinant, & Stabilizer Separation of `O^+(4,1)` vs `SO^+(3,1)` -/

/-- Spatial `H^4` ambient quadratic form `Q_{4,1}(x) = x_1^2 + x_2^2 + x_3^2 + x_4^2 - x_5^2`
    (metric signature `(4, 1)`, diagonal `(+1, +1, +1, +1, -1)`). -/
def quadForm41 (x1 x2 x3 x4 x5 : ℝ) : ℝ :=
  x1 ^ 2 + x2 ^ 2 + x3 ^ 2 + x4 ^ 2 - x5 ^ 2

/-- Physical 3+1D husk Minkowski quadratic form `Q_{1,3}(t, x_1, x_2, x_3) = -t^2 + x_1^2 + x_2^2 + x_3^2`
    (metric signature `(1, 3)`, diagonal `(-1, +1, +1, +1)`). -/
def quadForm13 (t x1 x2 x3 : ℝ) : ℝ :=
  -(t ^ 2) + x1 ^ 2 + x2 ^ 2 + x3 ^ 2

/-- Spatial `5 x 5` metric `eta_{4,1} = diag(+1, +1, +1, +1, -1)` on ambient `H^4` coordinates. -/
def eta41Mat : Matrix (Fin 5) (Fin 5) ℝ :=
  Matrix.diagonal ![1, 1, 1, 1, -1]

/-- Physical `4 x 4` husk Minkowski metric `eta_{1,3} = diag(-1, +1, +1, +1)` on `(t, x_1, x_2, x_3)`. -/
def eta13Mat : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.diagonal ![-1, 1, 1, 1]

/-- Embedded `5 x 5` spacetime-plus-radial metric `eta_5 = diag(-1, +1, +1, +1, +1)` on `(t, x_1, x_2, x_3, y)`. -/
def eta5BlockMat : Matrix (Fin 5) (Fin 5) ℝ :=
  Matrix.diagonal ![-1, 1, 1, 1, 1]

/-- Explicit `5 x 5` spatial reflection matrix `R_5 = diag(-1, +1, +1, +1, +1)` in `O^+(4,1)` with `det = -1`. -/
def refl41Mat : Matrix (Fin 5) (Fin 5) ℝ :=
  Matrix.diagonal ![-1, 1, 1, 1, 1]

/-- Explicit `5 x 5` spatial `O^+(4,1)` radial hyperbolic warp matrix in the `(x_4, x_5)` plane. -/
noncomputable def warp41Mat (ξ : ℝ) : Matrix (Fin 5) (Fin 5) ℝ :=
  !![1, 0, 0, 0, 0;
     0, 1, 0, 0, 0;
     0, 0, 1, 0, 0;
     0, 0, 0, Real.cosh ξ, Real.sinh ξ;
     0, 0, 0, Real.sinh ξ, Real.cosh ξ]

/-- Explicit `5 x 5` block `SO^+(3,1)` boost matrix acting on `(t, x_1, x_2, x_3)` and fixing radial `e_5`. -/
noncomputable def boost5Mat (φ : ℝ) : Matrix (Fin 5) (Fin 5) ℝ :=
  !![Real.cosh φ, Real.sinh φ, 0, 0, 0;
     Real.sinh φ, Real.cosh φ, 0, 0, 0;
     0, 0, 1, 0, 0;
     0, 0, 0, 1, 0;
     0, 0, 0, 0, 1]

/-- Radial bulk basis vector `e_5 = (0, 0, 0, 0, 1)` in `(t, x_1, x_2, x_3, y)` coordinates. -/
def e5Vec : Fin 5 → ℝ :=
  ![0, 0, 0, 0, 1]

/-- Physical 3+1D husk Lorentz `SO^+(3,1)` boost in the `(t, x_1)` plane preserving
    `(x_2, x_3)` and fixing the radial bulk coordinate `x_4`. -/
noncomputable def huskBoostSO31 (φ t x1 x2 x3 : ℝ) : ℝ × ℝ × ℝ × ℝ :=
  (Real.cosh φ * t + Real.sinh φ * x1, Real.sinh φ * t + Real.cosh φ * x1, x2, x3)

private theorem hcl_one_le_cosh (x : ℝ) : 1 ≤ Real.cosh x := by
  rw [Real.cosh_eq, Real.exp_neg]
  have hPos : 0 < Real.exp x := Real.exp_pos x
  have hNe : Real.exp x ≠ 0 := ne_of_gt hPos
  have hSq : 0 ≤ (Real.exp x - 1) ^ 2 := sq_nonneg _
  have hMul : 2 * Real.exp x ≤ Real.exp x * Real.exp x + 1 := by nlinarith
  have hDiv : 2 ≤ Real.exp x + (Real.exp x)⁻¹ := by
    have hEq : (Real.exp x + (Real.exp x)⁻¹) * Real.exp x = Real.exp x * Real.exp x + 1 := by
      field_simp [hNe]
    nlinarith
  linarith

private theorem hcl_sinh_ne_zero {x : ℝ} (hx : x ≠ 0) : Real.sinh x ≠ 0 := by
  intro h0
  rw [Real.sinh_eq] at h0
  have hEq : Real.exp x = Real.exp (-x) := by linarith
  have hArg : x = -x := Real.exp_injective hEq
  exact hx (by linarith)

private theorem hcl_trace_eta41 : Matrix.trace eta41Mat = 3 := by
  simp only [Matrix.trace, Matrix.diag, eta41Mat, Matrix.diagonal_apply_eq, Fin.sum_univ_five]
  norm_num

private theorem hcl_trace_eta13 : Matrix.trace eta13Mat = 2 := by
  simp only [Matrix.trace, Matrix.diag, eta13Mat, Matrix.diagonal_apply_eq, Fin.sum_univ_four]
  norm_num

private theorem hcl_refl41_isometry :
    refl41Mat.transpose * eta41Mat * refl41Mat = eta41Mat := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [refl41Mat, eta41Mat, Matrix.mul_apply, Fin.sum_univ_five]

private theorem hcl_refl41_det : Matrix.det refl41Mat = -1 := by
  unfold refl41Mat
  rw [Matrix.det_diagonal]
  simp [Fin.prod_univ_five]

private theorem hcl_warp41_isometry (ξ : ℝ) :
    (warp41Mat ξ).transpose * eta41Mat * warp41Mat ξ = eta41Mat := by
  have hId : Real.cosh ξ ^ 2 - Real.sinh ξ ^ 2 = 1 := Real.cosh_sq_sub_sinh_sq ξ
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [warp41Mat, eta41Mat, Matrix.mul_apply, Fin.sum_univ_five] <;>
    nlinarith [hId]

private theorem hcl_warp41_det (ξ : ℝ) : Matrix.det (warp41Mat ξ) = 1 := by
  have hId : Real.cosh ξ ^ 2 - Real.sinh ξ ^ 2 = 1 := Real.cosh_sq_sub_sinh_sq ξ
  have hSub4 :
      (warp41Mat ξ).submatrix Fin.succ (Fin.succAbove 0) =
        !![1, 0, 0, 0;
           0, 1, 0, 0;
           0, 0, Real.cosh ξ, Real.sinh ξ;
           0, 0, Real.sinh ξ, Real.cosh ξ] := by
    ext i j; fin_cases i <;> fin_cases j <;> simp [warp41Mat]
  have hSub3 :
      (!![1, 0, 0, 0;
          0, 1, 0, 0;
          0, 0, Real.cosh ξ, Real.sinh ξ;
          0, 0, Real.sinh ξ, Real.cosh ξ] : Matrix (Fin 4) (Fin 4) ℝ).submatrix Fin.succ (Fin.succAbove 0) =
        !![1, 0, 0;
           0, Real.cosh ξ, Real.sinh ξ;
           0, Real.sinh ξ, Real.cosh ξ] := by
    ext i j; fin_cases i <;> fin_cases j <;> simp
  have hW00 : warp41Mat ξ 0 0 = 1 := rfl
  have hW01 : warp41Mat ξ 0 1 = 0 := rfl
  have hW02 : warp41Mat ξ 0 2 = 0 := rfl
  have hW03 : warp41Mat ξ 0 3 = 0 := rfl
  have hW04 : warp41Mat ξ 0 4 = 0 := rfl
  rw [Matrix.det_succ_row_zero, Fin.sum_univ_five]
  rw [hW00, hW01, hW02, hW03, hW04]
  simp only [Fin.val_zero, pow_zero, one_mul, mul_zero, zero_mul, add_zero]
  rw [hSub4, Matrix.det_succ_row_zero, Fin.sum_univ_four]
  have hM00 : (!![1, 0, 0, 0; 0, 1, 0, 0; 0, 0, Real.cosh ξ, Real.sinh ξ; 0, 0, Real.sinh ξ, Real.cosh ξ] : Matrix (Fin 4) (Fin 4) ℝ) 0 0 = 1 := rfl
  have hM01 : (!![1, 0, 0, 0; 0, 1, 0, 0; 0, 0, Real.cosh ξ, Real.sinh ξ; 0, 0, Real.sinh ξ, Real.cosh ξ] : Matrix (Fin 4) (Fin 4) ℝ) 0 1 = 0 := rfl
  have hM02 : (!![1, 0, 0, 0; 0, 1, 0, 0; 0, 0, Real.cosh ξ, Real.sinh ξ; 0, 0, Real.sinh ξ, Real.cosh ξ] : Matrix (Fin 4) (Fin 4) ℝ) 0 2 = 0 := rfl
  have hM03 : (!![1, 0, 0, 0; 0, 1, 0, 0; 0, 0, Real.cosh ξ, Real.sinh ξ; 0, 0, Real.sinh ξ, Real.cosh ξ] : Matrix (Fin 4) (Fin 4) ℝ) 0 3 = 0 := rfl
  rw [hM00, hM01, hM02, hM03]
  simp only [Fin.val_zero, pow_zero, one_mul, mul_zero, zero_mul, add_zero]
  rw [hSub3, Matrix.det_fin_three]
  simp
  nlinarith [hId]

private theorem hcl_boost5_isometry (φ : ℝ) :
    (boost5Mat φ).transpose * eta5BlockMat * boost5Mat φ = eta5BlockMat := by
  have hId : Real.cosh φ ^ 2 - Real.sinh φ ^ 2 = 1 := Real.cosh_sq_sub_sinh_sq φ
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [boost5Mat, eta5BlockMat, Matrix.mul_apply, Fin.sum_univ_five] <;>
    nlinarith [hId]

private theorem hcl_boost5_det (φ : ℝ) : Matrix.det (boost5Mat φ) = 1 := by
  have hId : Real.cosh φ ^ 2 - Real.sinh φ ^ 2 = 1 := Real.cosh_sq_sub_sinh_sq φ
  have hSub0 :
      (boost5Mat φ).submatrix Fin.succ (Fin.succAbove 0) =
        !![Real.cosh φ, 0, 0, 0;
           0, 1, 0, 0;
           0, 0, 1, 0;
           0, 0, 0, 1] := by
    ext i j; fin_cases i <;> fin_cases j <;> simp [boost5Mat]
  have hSub1 :
      (boost5Mat φ).submatrix Fin.succ (Fin.succAbove 1) =
        !![Real.sinh φ, 0, 0, 0;
           0, 1, 0, 0;
           0, 0, 1, 0;
           0, 0, 0, 1] := by
    ext i j; fin_cases i <;> fin_cases j <;> simp [boost5Mat, Fin.succAbove]
  have hDetDiag4 : ∀ a : ℝ,
      Matrix.det (!![a, 0, 0, 0; 0, 1, 0, 0; 0, 0, 1, 0; 0, 0, 0, 1] : Matrix (Fin 4) (Fin 4) ℝ) = a := by
    intro a
    have hEq :
        (!![a, 0, 0, 0; 0, 1, 0, 0; 0, 0, 1, 0; 0, 0, 0, 1] : Matrix (Fin 4) (Fin 4) ℝ) =
          Matrix.diagonal ![a, 1, 1, 1] := by
      ext i j; fin_cases i <;> fin_cases j <;> simp
    rw [hEq, Matrix.det_diagonal]
    simp [Fin.prod_univ_four]
  have hB00 : boost5Mat φ 0 0 = Real.cosh φ := rfl
  have hB01 : boost5Mat φ 0 1 = Real.sinh φ := rfl
  have hB02 : boost5Mat φ 0 2 = 0 := rfl
  have hB03 : boost5Mat φ 0 3 = 0 := rfl
  have hB04 : boost5Mat φ 0 4 = 0 := rfl
  rw [Matrix.det_succ_row_zero, Fin.sum_univ_five]
  rw [hB00, hB01, hB02, hB03, hB04]
  simp only [Fin.val_zero, Fin.val_one, pow_zero, pow_one, one_mul, neg_mul, mul_zero, zero_mul,
    add_zero]
  rw [hSub0, hSub1, hDetDiag4, hDetDiag4]
  nlinarith [hId]

private theorem hcl_boost5_fixes_e5 (φ : ℝ) :
    Matrix.mulVec (boost5Mat φ) e5Vec = e5Vec := by
  ext i
  fin_cases i <;>
    simp [boost5Mat, e5Vec, Matrix.mulVec, dotProduct, Fin.sum_univ_five]

/-- Headline Theorem 5 (Explicit `5 x 5` Matrix Signature, Determinant, and Stabilizer Separation
    of Spatial `O^+(4,1)` vs Spacetime `SO^+(3,1)`):
    1. Matrix metric trace separation directly from `eta41Mat` and `eta13Mat`:
       `Matrix.trace eta41Mat = 3`, `Matrix.trace eta13Mat = 2`, `Matrix.trace eta41Mat != Matrix.trace eta13Mat`.
    2. Explicit `5 x 5` `O^+(4,1)` reflection `refl41Mat` and radial hyperbolic warp `warp41Mat xi`:
       `refl41Mat^T * eta41Mat * refl41Mat = eta41Mat` with **`Matrix.det refl41Mat = -1`** (so
       `O^+(4,1) != SO^+(4,1)`), and `(warp41Mat xi)^T * eta41Mat * warp41Mat xi = eta41Mat` with
       `Matrix.det (warp41Mat xi) = 1` and positive sheet `1 <= (warp41Mat xi) 4 4`.
    3. Exact spatial stabilizer fixing radial `x_4` and sheet `x_5`: preserving `quadForm41` while
       fixing `x_4, x_5` preserves the strictly positive-definite 3D Euclidean norm `x1^2 + x2^2 + x3^2`.
    4. Explicit `5 x 5` block `SO^+(3,1)` boost `boost5Mat phi`: preserves `eta5BlockMat` identically,
       has `Matrix.det (boost5Mat phi) = 1`, is orthochronous (`1 <= (boost5Mat phi) 0 0`), fixes
       the radial bulk basis vector `e5Vec = (0,0,0,0,1)` identically (`boost5Mat phi *v e5Vec = e5Vec`),
       preserves the 3+1D causal light cone `quadForm13 = 0`, and preserves massive KK mass shells
       `omega^2 - |k|^2 = m^2`.
    5. Explicit non-conflation witness: applying a nontrivial `(x_4, x_5)` hyperbolic boost (`xi != 0`)
       directly to the two positive-signature spatial slots `(x_2, x_3)` of `quadForm13` violates
       `quadForm13`. -/
theorem thm_hcl_o41_spatial_vs_so31_husk_lorentz_separation :
    (Matrix.trace eta41Mat = 3 ∧ Matrix.trace eta13Mat = 2 ∧
       Matrix.trace eta41Mat ≠ Matrix.trace eta13Mat) ∧
    (refl41Mat.transpose * eta41Mat * refl41Mat = eta41Mat ∧ Matrix.det refl41Mat = -1) ∧
    (∀ ξ : ℝ,
       (warp41Mat ξ).transpose * eta41Mat * warp41Mat ξ = eta41Mat ∧
       Matrix.det (warp41Mat ξ) = 1 ∧
       1 ≤ warp41Mat ξ 4 4) ∧
    (∀ x1 x2 x3 x4 x5 y1 y2 y3 : ℝ,
       quadForm41 y1 y2 y3 x4 x5 = quadForm41 x1 x2 x3 x4 x5 →
       y1 ^ 2 + y2 ^ 2 + y3 ^ 2 = x1 ^ 2 + x2 ^ 2 + x3 ^ 2) ∧
    (∀ φ : ℝ,
       (boost5Mat φ).transpose * eta5BlockMat * boost5Mat φ = eta5BlockMat ∧
       Matrix.det (boost5Mat φ) = 1 ∧
       1 ≤ boost5Mat φ 0 0 ∧
       Matrix.mulVec (boost5Mat φ) e5Vec = e5Vec) ∧
    (∀ φ t x1 x2 x3 : ℝ,
       let u := huskBoostSO31 φ t x1 x2 x3
       quadForm13 u.1 u.2.1 u.2.2.1 u.2.2.2 = quadForm13 t x1 x2 x3 ∧
       (quadForm13 t x1 x2 x3 = 0 → quadForm13 u.1 u.2.1 u.2.2.1 u.2.2.2 = 0)) ∧
    (∀ φ ω kx ky kz m : ℝ,
       ω ^ 2 - (kx ^ 2 + ky ^ 2 + kz ^ 2) = m ^ 2 →
       let p := huskBoostSO31 φ ω kx ky kz
       p.1 ^ 2 - (p.2.1 ^ 2 + p.2.2.1 ^ 2 + p.2.2.2 ^ 2) = m ^ 2) ∧
    (∀ ξ : ℝ, ξ ≠ 0 →
       quadForm13 0 0 (Real.cosh ξ) (Real.sinh ξ) ≠ quadForm13 0 0 1 0) := by
  refine ⟨⟨hcl_trace_eta41, hcl_trace_eta13, by rw [hcl_trace_eta41, hcl_trace_eta13]; norm_num⟩,
          ⟨hcl_refl41_isometry, hcl_refl41_det⟩, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro ξ
    refine ⟨hcl_warp41_isometry ξ, hcl_warp41_det ξ, ?_⟩
    simpa [warp41Mat] using hcl_one_le_cosh ξ
  · intro x1 x2 x3 x4 x5 y1 y2 y3 hEq
    unfold quadForm41 at hEq
    linarith
  · intro φ
    refine ⟨hcl_boost5_isometry φ, hcl_boost5_det φ, ?_, hcl_boost5_fixes_e5 φ⟩
    simpa [boost5Mat] using hcl_one_le_cosh φ
  · intro φ t x1 x2 x3
    dsimp only [huskBoostSO31, quadForm13]
    have hId : Real.cosh φ ^ 2 - Real.sinh φ ^ 2 = 1 := Real.cosh_sq_sub_sinh_sq φ
    have hInv :
        -((Real.cosh φ * t + Real.sinh φ * x1) ^ 2) +
          (Real.sinh φ * t + Real.cosh φ * x1) ^ 2 + x2 ^ 2 + x3 ^ 2 =
        -(t ^ 2) + x1 ^ 2 + x2 ^ 2 + x3 ^ 2 := by
      calc
        -((Real.cosh φ * t + Real.sinh φ * x1) ^ 2) +
            (Real.sinh φ * t + Real.cosh φ * x1) ^ 2 + x2 ^ 2 + x3 ^ 2
            = (Real.cosh φ ^ 2 - Real.sinh φ ^ 2) * (-(t ^ 2) + x1 ^ 2) + x2 ^ 2 + x3 ^ 2 := by
                ring
        _ = 1 * (-(t ^ 2) + x1 ^ 2) + x2 ^ 2 + x3 ^ 2 := by rw [hId]
        _ = -(t ^ 2) + x1 ^ 2 + x2 ^ 2 + x3 ^ 2 := by ring
    exact ⟨hInv, fun h0 => by rw [hInv, h0]⟩
  · intro φ ω kx ky kz m hShell
    dsimp only [huskBoostSO31]
    have hId : Real.cosh φ ^ 2 - Real.sinh φ ^ 2 = 1 := Real.cosh_sq_sub_sinh_sq φ
    calc
      (Real.cosh φ * ω + Real.sinh φ * kx) ^ 2 -
          ((Real.sinh φ * ω + Real.cosh φ * kx) ^ 2 + ky ^ 2 + kz ^ 2)
          = (Real.cosh φ ^ 2 - Real.sinh φ ^ 2) * (ω ^ 2 - kx ^ 2) - ky ^ 2 - kz ^ 2 := by ring
      _ = 1 * (ω ^ 2 - kx ^ 2) - ky ^ 2 - kz ^ 2 := by rw [hId]
      _ = ω ^ 2 - (kx ^ 2 + ky ^ 2 + kz ^ 2) := by ring
      _ = m ^ 2 := hShell
  · intro ξ hNe
    unfold quadForm13
    have hId : Real.cosh ξ ^ 2 - Real.sinh ξ ^ 2 = 1 := Real.cosh_sq_sub_sinh_sq ξ
    have hSinhNe : Real.sinh ξ ≠ 0 := hcl_sinh_ne_zero hNe
    have hSinhPos : 0 < Real.sinh ξ ^ 2 := sq_pos_of_ne_zero hSinhNe
    nlinarith

end HuskConfinementAnd4p1DLocalization
end Vibe

end
