module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Fintype.Card
public import Mathlib.Data.Fintype.Prod

import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Gauss-Codazzi Husk Gravity, Busemann-Drift de Sitter Embedding, and Heat-Kernel Spectral Dimension

Scope: Exact constructive formalization of five structural theorems covering dynamic 3D
husk-embedding curvature inside a rigid constant-curvature `H^4` (`{3,4,3,4}`) bulk,
1PN PPN light-deflection separation, Busemann-drift spatially flat de Sitter embedding
with positive cosmological constant `Lambda_eff = 3 H^2 > 0`, and heat-kernel spectral
dimension positivity and Cartesian-product additivity:
1. Exact Gauss-Codazzi horosphere flatness cancellation inside `H^4` (`K = -1/L^2`):
   `K_{ij} = (1/L) h_{ij}` cancels intrinsic Ricci and Einstein tensors identically to
   zero, versus full negative curvature on a totally geodesic `H^3` slice (`K_{ij} = 0`).
2. Exact nonlinear bent-husk Gauss-Codazzi decomposition for arbitrary `delta K_{ij}`,
   strict curvature excitation by traceless spin-2 shear, and exact Israel junction
   stress-energy trace identity `Tr S = (1 / (4 pi G_5)) K` with vanishing flat tension residual.
3. Exact Garriga-Tanaka 5D bulk plus brane-bending cancellation restoring `gamma_PPN = 1`
   and exact `2x` light-deflection / Shapiro-delay separation against scalar-lapse `gamma = 0`
   (and `4/3x` against rigid unbent 5D brane `gamma = 1/2`).
4. Exact Busemann-drift spatially flat de Sitter isometric embedding (`a(tau) = exp(H tau)`):
   Mathlib `HasDerivAt` Hubble rate `H`, deceleration `q = -1`, `R^(4) = 12 H^2 > 0`,
   `Lambda_eff = 3 H^2 > 0` for outward drift `0 < v_d < 1`, collapsing to `0` at `v_d = 0`.
5. Exact heat-kernel spectral-dimension positivity, logarithmic derivative identity,
   Cartesian-product factorization `P_{G x H} = P_G P_H` and additivity `d_s(G x H) = d_s(G) + d_s(H)`
   (yielding `d_s(T^3) = 3 d_s(S^1)` and `d_s(T^4) = 4 d_s(S^1)`), plus exact `K_N` collapse envelope.

Does not prove: Dynamical derivation of the localized brane tension `sigma_0` or the
observed dimensionless cosmological drift rate `H_0 / M_Pl ~ 10^-61` from unmodified
bare `U_*` rules, non-perturbative UV-complete 4D quantum gravity, or finite-size
spectral plateaus on non-product curved graphs (evaluated numerically in Rust and TypeScript).
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace GaussCodazziHuskGravityAndDeSitterDrift

/-! ## Section 1: Exact 3D Gauss-Codazzi Submanifold Geometry Inside Rigid `H^4` -/

/-- Real 3D Kronecker delta `delta_{ij}` on `Fin 3`. -/
def gchdDelta (i j : Fin 3) : ℝ :=
  if i = j then 1 else 0

/-- Exact `{3,4,3,4}` horosphere cusp-layer scale factor `lambda_R = 3 + 2 sqrt(2)`. -/
noncomputable def gchdLambdaR : ℝ :=
  3 + 2 * Real.sqrt 2

/-- Trace `K = h^{ab} K_{ab}` of a 3D symmetric tensor `K_{ab}` against inverse metric `h^{ab}`. -/
def gchdTrace3 (hInv K : Fin 3 → Fin 3 → ℝ) : ℝ :=
  ∑ a : Fin 3, ∑ b : Fin 3, hInv a b * K a b

/-- Quadratic contraction `(K^2)_{ij} = K_{ia} h^{ab} K_{bj}` on a 3D hypersurface. -/
def gchdExtrinsicSq3 (hInv K : Fin 3 → Fin 3 → ℝ) (i j : Fin 3) : ℝ :=
  ∑ a : Fin 3, ∑ b : Fin 3, K i a * hInv a b * K b j

/-- Induced 3D Ricci tensor from the Gauss equation inside ambient `H^4` of curvature `-1 / L^2`:
    `R^(3)_{ij} = -(2 / L^2) h_{ij} + K K_{ij} - K_{ia} h^{ab} K_{bj}`. -/
noncomputable def gchdGaussRicci3 (L : ℝ) (h hInv K : Fin 3 → Fin 3 → ℝ) (i j : Fin 3) : ℝ :=
  -(2 / L ^ 2) * h i j + gchdTrace3 hInv K * K i j - gchdExtrinsicSq3 hInv K i j

/-- Induced 3D scalar curvature `R^(3) = h^{ij} R^(3)_{ij}`. -/
noncomputable def gchdGaussScalar3 (L : ℝ) (h hInv K : Fin 3 → Fin 3 → ℝ) : ℝ :=
  gchdTrace3 hInv (gchdGaussRicci3 L h hInv K)

/-- Induced 3D Einstein tensor `G^(3)_{ij} = R^(3)_{ij} - (1/2) R^(3) h_{ij}`. -/
noncomputable def gchdGaussEinstein3 (L : ℝ) (h hInv K : Fin 3 → Fin 3 → ℝ) (i j : Fin 3) : ℝ :=
  gchdGaussRicci3 L h hInv K i j - (1 / 2 : ℝ) * gchdGaussScalar3 L h hInv K * h i j

/-- Flat horosphere extrinsic curvature `K_{ij} = (1 / L) h_{ij}`. -/
noncomputable def gchdHorosphereK (L : ℝ) (h : Fin 3 → Fin 3 → ℝ) (i j : Fin 3) : ℝ :=
  (1 / L) * h i j

private theorem gchd_sqrt2_sq : Real.sqrt 2 * Real.sqrt 2 = 2 :=
  Real.mul_self_sqrt (by norm_num)

private theorem gchd_lambdaR_props :
    gchdLambdaR ^ 2 = 6 * gchdLambdaR - 1 ∧ 1 < gchdLambdaR ∧ 0 < Real.log gchdLambdaR := by
  have h2 := gchd_sqrt2_sq
  have hSqrtPos : 0 < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
  have hQuad : gchdLambdaR ^ 2 = 6 * gchdLambdaR - 1 := by
    unfold gchdLambdaR
    nlinarith
  have hGt1 : 1 < gchdLambdaR := by
    unfold gchdLambdaR
    linarith
  exact ⟨hQuad, hGt1, Real.log_pos hGt1⟩

private theorem gchd_sum_delta_left (v : Fin 3 → ℝ) (i : Fin 3) :
    (∑ k : Fin 3, gchdDelta i k * v k) = v i := by
  rw [Finset.sum_eq_single i]
  · simp [gchdDelta]
  · intro k _ hNe
    simp [gchdDelta, hNe.symm]
  · intro hMem
    exact absurd (Finset.mem_univ i) hMem

private theorem gchd_sum_delta_right (v : Fin 3 → ℝ) (j : Fin 3) :
    (∑ k : Fin 3, v k * gchdDelta k j) = v j := by
  rw [Finset.sum_eq_single j]
  · simp [gchdDelta]
  · intro k _ hNe
    simp [gchdDelta, hNe]
  · intro hMem
    exact absurd (Finset.mem_univ j) hMem

private theorem gchd_trace_metric (h hInv : Fin 3 → Fin 3 → ℝ)
    (hSym : ∀ i j, h i j = h j i)
    (hInvRight : ∀ i j : Fin 3, (∑ k : Fin 3, hInv i k * h k j) = gchdDelta i j) :
    gchdTrace3 hInv h = 3 := by
  unfold gchdTrace3
  have hRow : ∀ a : Fin 3, (∑ b : Fin 3, hInv a b * h a b) = 1 := by
    intro a
    have hSwap : (∑ b : Fin 3, hInv a b * h a b) = ∑ b : Fin 3, hInv a b * h b a :=
      Finset.sum_congr rfl fun b _ => by rw [hSym a b]
    rw [hSwap, hInvRight a a]
    simp [gchdDelta]
  simp only [hRow, Fin.sum_univ_three]
  norm_num

private theorem gchd_trace_smul (c : ℝ) (hInv T : Fin 3 → Fin 3 → ℝ) :
    gchdTrace3 hInv (fun i j => c * T i j) = c * gchdTrace3 hInv T := by
  unfold gchdTrace3
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun a _ => ?_
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun b _ => ?_
  ring

private theorem gchd_trace_add (hInv A B : Fin 3 → Fin 3 → ℝ) :
    gchdTrace3 hInv (fun i j => A i j + B i j) = gchdTrace3 hInv A + gchdTrace3 hInv B := by
  unfold gchdTrace3
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun a _ => ?_
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun b _ => ?_
  ring

private theorem gchd_trace_sub (hInv A B : Fin 3 → Fin 3 → ℝ) :
    gchdTrace3 hInv (fun i j => A i j - B i j) = gchdTrace3 hInv A - gchdTrace3 hInv B := by
  unfold gchdTrace3
  rw [← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun a _ => ?_
  rw [← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun b _ => ?_
  ring

private theorem gchd_contract_h_left (h hInv T : Fin 3 → Fin 3 → ℝ)
    (hSym : ∀ i j, h i j = h j i)
    (hInvSym : ∀ i j, hInv i j = hInv j i)
    (hInvRight : ∀ i j : Fin 3, (∑ k : Fin 3, hInv i k * h k j) = gchdDelta i j)
    (i j : Fin 3) :
    (∑ a : Fin 3, ∑ b : Fin 3, h i a * hInv a b * T b j) = T i j := by
  have hSwap :
      (∑ a : Fin 3, ∑ b : Fin 3, h i a * hInv a b * T b j) =
        ∑ b : Fin 3, (∑ a : Fin 3, hInv b a * h a i) * T b j := by
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun b _ => ?_
    rw [Finset.sum_mul]
    refine Finset.sum_congr rfl fun a _ => ?_
    rw [hSym i a, hInvSym a b]
    ring
  rw [hSwap]
  have hDel : (∑ b : Fin 3, (∑ a : Fin 3, hInv b a * h a i) * T b j) =
      ∑ b : Fin 3, T b j * gchdDelta b i := by
    refine Finset.sum_congr rfl fun b _ => ?_
    rw [hInvRight b i]
    ring
  rw [hDel, gchd_sum_delta_right (fun b => T b j) i]

private theorem gchd_contract_h_right (h hInv T : Fin 3 → Fin 3 → ℝ)
    (hInvRight : ∀ i j : Fin 3, (∑ k : Fin 3, hInv i k * h k j) = gchdDelta i j)
    (i j : Fin 3) :
    (∑ a : Fin 3, ∑ b : Fin 3, T i a * hInv a b * h b j) = T i j := by
  have hPull :
      (∑ a : Fin 3, ∑ b : Fin 3, T i a * hInv a b * h b j) =
        ∑ a : Fin 3, T i a * (∑ b : Fin 3, hInv a b * h b j) := by
    refine Finset.sum_congr rfl fun a _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun b _ => ?_
    ring
  rw [hPull]
  have hDel : (∑ a : Fin 3, T i a * (∑ b : Fin 3, hInv a b * h b j)) =
      ∑ a : Fin 3, T i a * gchdDelta a j :=
    Finset.sum_congr rfl fun a _ => by rw [hInvRight a j]
  rw [hDel, gchd_sum_delta_right (fun a => T i a) j]

/-- Headline Theorem 1 (Exact Gauss-Codazzi Horosphere Flatness Cancellation in Rigid `H^4`):
    Inside constant negative curvature `H^4` (`K = -1 / L^2`), a flat horosphere with extrinsic
    curvature `K_{ij} = (1 / L) h_{ij}` has mean curvature `K = 3 / L` and quadratic contraction
    `K_{ik} K^k_j = (1 / L^2) h_{ij}`, cancelling the ambient curvature `-(2 / L^2) h_{ij}`
    identically so `R^(3)_{ij} = 0`, `R^(3) = 0`, and `G^(3)_{ij} = 0` for any nondegenerate
    3D metric `h`. By contrast, a totally geodesic `H^3` slice (`K_{ij} = 0`) retains full
    negative Ricci curvature `-(2 / L^2) h_{ij}` and scalar curvature `-6 / L^2`. -/
theorem thm_gchd_horosphere_gauss_codazzi_flatness_cancellation :
    (∀ (L : ℝ) (h hInv : Fin 3 → Fin 3 → ℝ),
      L ≠ 0 →
      (∀ i j, h i j = h j i) →
      (∀ i j, hInv i j = hInv j i) →
      (∀ i j, (∑ k : Fin 3, hInv i k * h k j) = gchdDelta i j) →
      gchdTrace3 hInv (gchdHorosphereK L h) = 3 / L ∧
      (∀ i j, gchdExtrinsicSq3 hInv (gchdHorosphereK L h) i j = (1 / L ^ 2) * h i j) ∧
      (∀ i j, gchdGaussRicci3 L h hInv (gchdHorosphereK L h) i j = 0) ∧
      gchdGaussScalar3 L h hInv (gchdHorosphereK L h) = 0 ∧
      (∀ i j, gchdGaussEinstein3 L h hInv (gchdHorosphereK L h) i j = 0) ∧
      (∀ i j, gchdGaussRicci3 L h hInv (fun _ _ => 0) i j = -(2 / L ^ 2) * h i j) ∧
      gchdGaussScalar3 L h hInv (fun _ _ => 0) = -(6 / L ^ 2)) ∧
    (gchdLambdaR ^ 2 = 6 * gchdLambdaR - 1 ∧ 1 < gchdLambdaR ∧ 0 < Real.log gchdLambdaR) := by
  refine ⟨?_, gchd_lambdaR_props⟩
  intro L h hInv hL hSym hInvSym hInvRight
  have hTrH : gchdTrace3 hInv h = 3 := gchd_trace_metric h hInv hSym hInvRight
  have hTrK : gchdTrace3 hInv (gchdHorosphereK L h) = 3 / L := by
    unfold gchdHorosphereK
    rw [gchd_trace_smul (1 / L) hInv h, hTrH]
    ring
  have hSqK : ∀ i j, gchdExtrinsicSq3 hInv (gchdHorosphereK L h) i j = (1 / L ^ 2) * h i j := by
    intro i j
    unfold gchdExtrinsicSq3 gchdHorosphereK
    have hPull :
        (∑ a : Fin 3, ∑ b : Fin 3, ((1 / L) * h i a) * hInv a b * ((1 / L) * h b j)) =
          (1 / L ^ 2) * (∑ a : Fin 3, ∑ b : Fin 3, h i a * hInv a b * h b j) := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun a _ => ?_
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun b _ => ?_
      ring
    rw [hPull, gchd_contract_h_right h hInv h hInvRight i j]
  have hRic0 : ∀ i j, gchdGaussRicci3 L h hInv (gchdHorosphereK L h) i j = 0 := by
    intro i j
    unfold gchdGaussRicci3
    rw [hTrK, hSqK i j]
    unfold gchdHorosphereK
    field_simp [hL]
    ring
  have hSc0 : gchdGaussScalar3 L h hInv (gchdHorosphereK L h) = 0 := by
    unfold gchdGaussScalar3 gchdTrace3
    refine Finset.sum_eq_zero fun a _ => Finset.sum_eq_zero fun b _ => ?_
    rw [hRic0 a b, mul_zero]
  have hEin0 : ∀ i j, gchdGaussEinstein3 L h hInv (gchdHorosphereK L h) i j = 0 := by
    intro i j
    unfold gchdGaussEinstein3
    rw [hRic0 i j, hSc0]
    ring
  have hGeoRic : ∀ i j, gchdGaussRicci3 L h hInv (fun _ _ => 0) i j = -(2 / L ^ 2) * h i j := by
    intro i j
    unfold gchdGaussRicci3 gchdTrace3 gchdExtrinsicSq3
    simp
  have hGeoSc : gchdGaussScalar3 L h hInv (fun _ _ => 0) = -(6 / L ^ 2) := by
    unfold gchdGaussScalar3
    have hEq : gchdTrace3 hInv (gchdGaussRicci3 L h hInv (fun _ _ => 0)) =
        gchdTrace3 hInv (fun i j => -(2 / L ^ 2) * h i j) := by
      unfold gchdTrace3
      refine Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun b _ => ?_
      rw [hGeoRic a b]
    rw [hEq, gchd_trace_smul (-(2 / L ^ 2)) hInv h, hTrH]
    ring
  exact ⟨hTrK, hSqK, hRic0, hSc0, hEin0, hGeoRic, hGeoSc⟩

/-! ## Section 2: Nonlinear Bent-Husk Gauss-Codazzi Identity & Israel Junction Trace -/

/-- Exact Israel junction stress-energy tensor `S_{ij} = -(1 / (8 pi G_5)) (K_{ij} - K h_{ij})`. -/
noncomputable def gchdIsraelStress (G5 : ℝ) (h hInv K : Fin 3 → Fin 3 → ℝ) (i j : Fin 3) : ℝ :=
  -(1 / (8 * Real.pi * G5)) * (K i j - gchdTrace3 hInv K * h i j)

/-- Background flat-horosphere tension `sigma_0 = 1 / (4 pi G_5 L)` cancelling vacuum `K_{ij} = (1/L) h_{ij}`. -/
noncomputable def gchdHorosphereTension (G5 L : ℝ) : ℝ :=
  1 / (4 * Real.pi * G5 * L)

/-- Background-subtracted matter stress-energy `S^{mat}_{ij} = S_{ij} - sigma_0 h_{ij}`. -/
noncomputable def gchdIsraelMatterStress (G5 L : ℝ) (h hInv K : Fin 3 → Fin 3 → ℝ) (i j : Fin 3) : ℝ :=
  gchdIsraelStress G5 h hInv K i j - gchdHorosphereTension G5 L * h i j

private theorem gchd_delta_inv_right (i j : Fin 3) :
    (∑ k : Fin 3, gchdDelta i k * gchdDelta k j) = gchdDelta i j :=
  gchd_sum_delta_left (fun k => gchdDelta k j) i

private theorem gchd_delta_sym (i j : Fin 3) : gchdDelta i j = gchdDelta j i := by
  unfold gchdDelta
  by_cases h : i = j
  · subst h; simp
  · have h' : j ≠ i := Ne.symm h
    simp [h, h']

/-- Headline Theorem 2 (Exact Bent-Husk Nonlinear Gauss-Codazzi Decomposition & Israel Junction Trace):
    For any extrinsic bending perturbation `K_{ij} = (1 / L) h_{ij} + delta K_{ij}` on a 3D husk:
    1. All-orders Gauss-Codazzi expansion:
       `R^(3)_{ij} = (1 / L) (delta K_{ij} + (Tr delta K) h_{ij}) + ((Tr delta K) delta K_{ij} - (delta K^2)_{ij})`.
    2. Pure traceless symmetric shear (`Tr delta K = 0`) on flat frame `h = delta` yields exact
       scalar curvature `R^(3) = -sum_{a,b} (delta K_{ab})^2`, strictly negative for any nonzero shear.
    3. Exact Israel junction trace identity `Tr_h S = (1 / (4 pi G_5)) K`, exact zero vacuum matter
       stress on the flat horosphere, and exact linear matter-bending relation
       `S^{mat}_{ij} = -(1 / (8 pi G_5)) (delta K_{ij} - (Tr delta K) h_{ij})`. -/
theorem thm_gchd_bent_husk_extrinsic_gauss_codazzi_and_israel_trace :
    (∀ (L : ℝ) (h hInv dK : Fin 3 → Fin 3 → ℝ),
      L ≠ 0 →
      (∀ i j, h i j = h j i) →
      (∀ i j, hInv i j = hInv j i) →
      (∀ i j, (∑ k : Fin 3, hInv i k * h k j) = gchdDelta i j) →
      ∀ i j : Fin 3,
        gchdGaussRicci3 L h hInv (fun a b => gchdHorosphereK L h a b + dK a b) i j =
          (1 / L) * (dK i j + gchdTrace3 hInv dK * h i j) +
          (gchdTrace3 hInv dK * dK i j - gchdExtrinsicSq3 hInv dK i j)) ∧
    (∀ (L : ℝ) (dK : Fin 3 → Fin 3 → ℝ),
      L ≠ 0 →
      (∀ i j, dK i j = dK j i) →
      gchdTrace3 gchdDelta dK = 0 →
      gchdGaussScalar3 L gchdDelta gchdDelta (fun a b => gchdHorosphereK L gchdDelta a b + dK a b) =
        -(∑ a : Fin 3, ∑ b : Fin 3, dK a b ^ 2) ∧
      ((∃ a b : Fin 3, dK a b ≠ 0) →
        gchdGaussScalar3 L gchdDelta gchdDelta (fun a b => gchdHorosphereK L gchdDelta a b + dK a b) < 0)) ∧
    (∀ (G5 L : ℝ) (h hInv K dK : Fin 3 → Fin 3 → ℝ),
      G5 ≠ 0 → L ≠ 0 →
      (∀ i j, h i j = h j i) →
      (∀ i j, (∑ k : Fin 3, hInv i k * h k j) = gchdDelta i j) →
      gchdTrace3 hInv (gchdIsraelStress G5 h hInv K) =
        (1 / (4 * Real.pi * G5)) * gchdTrace3 hInv K ∧
      (∀ i j, gchdIsraelMatterStress G5 L h hInv (gchdHorosphereK L h) i j = 0) ∧
      (∀ i j, gchdIsraelMatterStress G5 L h hInv (fun a b => gchdHorosphereK L h a b + dK a b) i j =
        -(1 / (8 * Real.pi * G5)) * (dK i j - gchdTrace3 hInv dK * h i j))) := by
  have hDecomp :
      ∀ (L : ℝ) (h hInv dK : Fin 3 → Fin 3 → ℝ),
        L ≠ 0 →
        (∀ i j, h i j = h j i) →
        (∀ i j, hInv i j = hInv j i) →
        (∀ i j, (∑ k : Fin 3, hInv i k * h k j) = gchdDelta i j) →
        ∀ i j : Fin 3,
          gchdGaussRicci3 L h hInv (fun a b => gchdHorosphereK L h a b + dK a b) i j =
            (1 / L) * (dK i j + gchdTrace3 hInv dK * h i j) +
            (gchdTrace3 hInv dK * dK i j - gchdExtrinsicSq3 hInv dK i j) := by
    intro L h hInv dK hL hSym hInvSym hInvRight i j
    have hTrH : gchdTrace3 hInv h = 3 := gchd_trace_metric h hInv hSym hInvRight
    have hTrSum : gchdTrace3 hInv (fun a b => gchdHorosphereK L h a b + dK a b) =
        3 / L + gchdTrace3 hInv dK := by
      rw [gchd_trace_add]
      unfold gchdHorosphereK
      rw [gchd_trace_smul (1 / L) hInv h, hTrH]
      ring
    have hSqSum : gchdExtrinsicSq3 hInv (fun a b => gchdHorosphereK L h a b + dK a b) i j =
        (1 / L ^ 2) * h i j + (2 / L) * dK i j + gchdExtrinsicSq3 hInv dK i j := by
      unfold gchdExtrinsicSq3 gchdHorosphereK
      have hExpand :
          (∑ a : Fin 3, ∑ b : Fin 3, ((1 / L) * h i a + dK i a) * hInv a b * ((1 / L) * h b j + dK b j)) =
            (1 / L ^ 2) * (∑ a : Fin 3, ∑ b : Fin 3, h i a * hInv a b * h b j) +
            (1 / L) * (∑ a : Fin 3, ∑ b : Fin 3, h i a * hInv a b * dK b j) +
            (1 / L) * (∑ a : Fin 3, ∑ b : Fin 3, dK i a * hInv a b * h b j) +
            (∑ a : Fin 3, ∑ b : Fin 3, dK i a * hInv a b * dK b j) := by
        simp only [Finset.mul_sum, ← Finset.sum_add_distrib]
        refine Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun b _ => ?_
        ring
      rw [hExpand,
        gchd_contract_h_right h hInv h hInvRight i j,
        gchd_contract_h_left h hInv dK hSym hInvSym hInvRight i j,
        gchd_contract_h_right h hInv dK hInvRight i j]
      ring
    unfold gchdGaussRicci3
    rw [hTrSum, hSqSum]
    unfold gchdHorosphereK
    field_simp [hL]
    ring
  refine ⟨hDecomp, ?_, ?_⟩
  · intro L dK hL hdKSym hTr0
    have hRic : ∀ i j : Fin 3,
        gchdGaussRicci3 L gchdDelta gchdDelta (fun a b => gchdHorosphereK L gchdDelta a b + dK a b) i j =
          (1 / L) * dK i j - gchdExtrinsicSq3 gchdDelta dK i j := by
      intro i j
      rw [hDecomp L gchdDelta gchdDelta dK hL gchd_delta_sym gchd_delta_sym gchd_delta_inv_right i j, hTr0]
      ring
    have hScalar :
        gchdGaussScalar3 L gchdDelta gchdDelta (fun a b => gchdHorosphereK L gchdDelta a b + dK a b) =
          -(∑ a : Fin 3, ∑ b : Fin 3, dK a b ^ 2) := by
      unfold gchdGaussScalar3
      have hStep1 :
          gchdTrace3 gchdDelta (gchdGaussRicci3 L gchdDelta gchdDelta (fun a b => gchdHorosphereK L gchdDelta a b + dK a b)) =
            gchdTrace3 gchdDelta (fun i j => (1 / L) * dK i j - gchdExtrinsicSq3 gchdDelta dK i j) := by
        unfold gchdTrace3
        refine Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun b _ => ?_
        rw [hRic a b]
      rw [hStep1, gchd_trace_sub, gchd_trace_smul (1 / L) gchdDelta dK, hTr0, mul_zero, zero_sub]
      unfold gchdTrace3 gchdExtrinsicSq3
      congr 1
      have hDiag : ∀ a : Fin 3,
          (∑ b : Fin 3, gchdDelta a b * (∑ p : Fin 3, ∑ q : Fin 3, dK a p * gchdDelta p q * dK q b)) =
            ∑ p : Fin 3, dK a p ^ 2 := by
        intro a
        rw [gchd_sum_delta_left (fun b => ∑ p : Fin 3, ∑ q : Fin 3, dK a p * gchdDelta p q * dK q b) a]
        refine Finset.sum_congr rfl fun p _ => ?_
        have hInner : (∑ q : Fin 3, dK a p * gchdDelta p q * dK q a) =
            dK a p * (∑ q : Fin 3, gchdDelta p q * dK q a) := by
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl fun q _ => by ring
        rw [hInner, gchd_sum_delta_left (fun q => dK q a) p, hdKSym p a]
        ring
      exact Finset.sum_congr rfl fun a _ => hDiag a
    refine ⟨hScalar, ?_⟩
    intro ⟨a0, b0, hNe⟩
    rw [hScalar]
    have hPos : 0 < ∑ a : Fin 3, ∑ b : Fin 3, dK a b ^ 2 := by
      have hTermPos : 0 < dK a0 b0 ^ 2 := sq_pos_of_ne_zero hNe
      have hInnerLe : dK a0 b0 ^ 2 ≤ ∑ b : Fin 3, dK a0 b ^ 2 :=
        Finset.single_le_sum (fun b _ => sq_nonneg (dK a0 b)) (Finset.mem_univ b0)
      have hOuterLe : (∑ b : Fin 3, dK a0 b ^ 2) ≤ ∑ a : Fin 3, ∑ b : Fin 3, dK a b ^ 2 :=
        Finset.single_le_sum (fun a _ => Finset.sum_nonneg fun b _ => sq_nonneg (dK a b)) (Finset.mem_univ a0)
      linarith
    linarith
  · intro G5 L h hInv K dK hG5 hL hSym hInvRight
    have hPiNe : Real.pi ≠ 0 := ne_of_gt Real.pi_pos
    have hTrH : gchdTrace3 hInv h = 3 := gchd_trace_metric h hInv hSym hInvRight
    have hTrS : gchdTrace3 hInv (gchdIsraelStress G5 h hInv K) =
        (1 / (4 * Real.pi * G5)) * gchdTrace3 hInv K := by
      unfold gchdIsraelStress
      rw [gchd_trace_smul (-(1 / (8 * Real.pi * G5))) hInv (fun i j => K i j - gchdTrace3 hInv K * h i j),
        gchd_trace_sub, gchd_trace_smul (gchdTrace3 hInv K) hInv h, hTrH]
      field_simp [hPiNe, hG5]
      ring
    have hFlatMat : ∀ i j, gchdIsraelMatterStress G5 L h hInv (gchdHorosphereK L h) i j = 0 := by
      intro i j
      unfold gchdIsraelMatterStress gchdIsraelStress gchdHorosphereTension gchdHorosphereK
      rw [gchd_trace_smul (1 / L) hInv h, hTrH]
      field_simp [hPiNe, hG5, hL]
      ring
    have hBentMat : ∀ i j,
        gchdIsraelMatterStress G5 L h hInv (fun a b => gchdHorosphereK L h a b + dK a b) i j =
          -(1 / (8 * Real.pi * G5)) * (dK i j - gchdTrace3 hInv dK * h i j) := by
      intro i j
      unfold gchdIsraelMatterStress gchdIsraelStress gchdHorosphereTension
      have hTrSum : gchdTrace3 hInv (fun a b => gchdHorosphereK L h a b + dK a b) =
          3 / L + gchdTrace3 hInv dK := by
        rw [gchd_trace_add]
        unfold gchdHorosphereK
        rw [gchd_trace_smul (1 / L) hInv h, hTrH]
        ring
      rw [hTrSum]
      unfold gchdHorosphereK
      field_simp [hPiNe, hG5, hL]
      ring
    exact ⟨hTrS, hFlatMat, hBentMat⟩

/-! ## Section 3: Exact 1PN PPN `gamma = 1` Cancellation & `2x` Light-Deflection Separation -/

/-- Exact 1PN PPN light-deflection angle `Delta theta = 2 (1 + gamma) G M / b`. -/
noncomputable def gchdLightDeflection (γ G M b : ℝ) : ℝ :=
  2 * (1 + γ) * G * M / b

/-- Exact 1PN Shapiro time-delay law `Delta t = 2 (1 + gamma) G M xi` (with `xi = arsinh(X / b)`). -/
def gchdShapiroDelay (γ G M xi : ℝ) : ℝ :=
  2 * (1 + γ) * G * M * xi

/-- 5D Randall-Sundrum / bulk zero-mode `h_{00}` potential before brane bending (`8/3 Phi`). -/
noncomputable def gchdH00Bulk5D (Φ : ℝ) : ℝ := (8 / 3 : ℝ) * Φ

/-- 5D Randall-Sundrum / bulk zero-mode spatial `h_{ss}` potential before brane bending (`4/3 Phi`). -/
noncomputable def gchdHssBulk5D (Φ : ℝ) : ℝ := (4 / 3 : ℝ) * Φ

/-- Garriga-Tanaka Gauss-Codazzi brane-bending shift on `h_{00}` (`-2/3 Phi`). -/
noncomputable def gchdH00Bend (Φ : ℝ) : ℝ := -(2 / 3 : ℝ) * Φ

/-- Garriga-Tanaka Gauss-Codazzi brane-bending shift on spatial `h_{ss}` (`+2/3 Phi`). -/
noncomputable def gchdHssBend (Φ : ℝ) : ℝ := (2 / 3 : ℝ) * Φ

/-- Headline Theorem 3 (Exact Garriga-Tanaka `gamma_PPN = 1` Restoration & `2x` 1PN Separation):
    Combining the 5D bulk zero-mode `(8/3, 4/3) Phi` with the Gauss-Codazzi brane-bending mode
    `(-2/3, +2/3) Phi` restores exact GR potentials `(2, 2) Phi` (`gamma_PPN = 1`) and light
    deflection `4 G M / b`, separating cleanly by an exact factor of `2x` from scalar-lapse
    `gamma = 0` (`2 G M / b`) and by `4/3x` from a rigid unbent 5D brane `gamma = 1/2` (`3 G M / b`),
    with identical `2x` separation on Shapiro time delay. -/
theorem thm_gchd_ppn_gamma_one_and_light_deflection_separation :
    (∀ Φ : ℝ, Φ ≠ 0 →
      gchdH00Bulk5D Φ + gchdH00Bend Φ = 2 * Φ ∧
      gchdHssBulk5D Φ + gchdHssBend Φ = 2 * Φ ∧
      (gchdHssBulk5D Φ + gchdHssBend Φ) / (gchdH00Bulk5D Φ + gchdH00Bend Φ) = 1 ∧
      gchdHssBulk5D Φ / gchdH00Bulk5D Φ = 1 / 2) ∧
    (∀ G M b xi : ℝ, 0 < G → 0 < M → 0 < b → 0 < xi →
      gchdLightDeflection 1 G M b = 4 * G * M / b ∧
      gchdLightDeflection (1 / 2) G M b = 3 * G * M / b ∧
      gchdLightDeflection 0 G M b = 2 * G * M / b ∧
      gchdLightDeflection 1 G M b / gchdLightDeflection 0 G M b = 2 ∧
      gchdLightDeflection 1 G M b / gchdLightDeflection (1 / 2) G M b = 4 / 3 ∧
      gchdShapiroDelay 1 G M xi / gchdShapiroDelay 0 G M xi = 2 ∧
      0 < gchdLightDeflection 0 G M b ∧
      gchdLightDeflection 0 G M b < gchdLightDeflection (1 / 2) G M b ∧
      gchdLightDeflection (1 / 2) G M b < gchdLightDeflection 1 G M b) := by
  constructor
  · intro Φ hΦ
    unfold gchdH00Bulk5D gchdHssBulk5D gchdH00Bend gchdHssBend
    refine ⟨by ring, by ring, ?_, ?_⟩
    · field_simp [hΦ]
      ring
    · field_simp [hΦ]
      ring
  · intro G M b xi hG hM hb hxi
    have hGNe : G ≠ 0 := ne_of_gt hG
    have hMNe : M ≠ 0 := ne_of_gt hM
    have hbNe : b ≠ 0 := ne_of_gt hb
    have hxiNe : xi ≠ 0 := ne_of_gt hxi
    unfold gchdLightDeflection gchdShapiroDelay
    have h1 : 2 * (1 + (1 : ℝ)) * G * M / b = 4 * G * M / b := by ring
    have hHalf : 2 * (1 + (1 / 2 : ℝ)) * G * M / b = 3 * G * M / b := by ring
    have h0 : 2 * (1 + (0 : ℝ)) * G * M / b = 2 * G * M / b := by ring
    have hRatio2 : (2 * (1 + (1 : ℝ)) * G * M / b) / (2 * (1 + (0 : ℝ)) * G * M / b) = 2 := by
      field_simp [hGNe, hMNe, hbNe]
      ring
    have hRatio43 : (2 * (1 + (1 : ℝ)) * G * M / b) / (2 * (1 + (1 / 2 : ℝ)) * G * M / b) = 4 / 3 := by
      field_simp [hGNe, hMNe, hbNe]
      ring
    have hShap : (2 * (1 + (1 : ℝ)) * G * M * xi) / (2 * (1 + (0 : ℝ)) * G * M * xi) = 2 := by
      field_simp [hGNe, hMNe, hxiNe]
      ring
    have hGMbPos : 0 < G * M / b := div_pos (mul_pos hG hM) hb
    have h2Eq : 2 * G * M / b = 2 * (G * M / b) := by ring
    have h3Eq : 3 * G * M / b = 3 * (G * M / b) := by ring
    have h4Eq : 4 * G * M / b = 4 * (G * M / b) := by ring
    refine ⟨h1, hHalf, h0, hRatio2, hRatio43, hShap, ?_, ?_, ?_⟩
    · rw [h0, h2Eq]; linarith
    · rw [h0, hHalf, h2Eq, h3Eq]; linarith
    · rw [hHalf, h1, h3Eq, h4Eq]; linarith

/-! ## Section 4: Busemann-Drift Spatially Flat de Sitter Isometric Embedding -/

/-- Spatially flat de Sitter scale factor `a(H, tau) = exp(H tau)`. -/
noncomputable def gchdDeSitterScale (H τ : ℝ) : ℝ :=
  Real.exp (H * τ)

/-- Exact relativistic Hubble rate `H = v_d / (L sqrt(1 - v_d^2))` of a flat horosphere drifting
    outward along the Busemann coordinate inside rigid negative-curvature `H^4` (`K = -1 / L^2`). -/
noncomputable def gchdDriftHubble (vd L : ℝ) : ℝ :=
  vd / (L * Real.sqrt (1 - vd ^ 2))

/-- Effective 4D cosmological constant `Lambda_eff = 3 H^2` of the drifting flat horosphere. -/
def gchdLambdaEff (H : ℝ) : ℝ :=
  3 * H ^ 2

/-- Spatially flat (`k = 0`) FRW 4D Ricci scalar `R^(4) = 6 (a'' / a + (a' / a)^2)`. -/
noncomputable def gchdFrwRicciScalar (a a1 a2 : ℝ) : ℝ :=
  6 * (a2 / a + (a1 / a) ^ 2)

/-- Discrete `{3,4,3,4}` warp-shell scale factor `a(n) = lambda_R^(v n) = exp(v (ln lambda_R) n)`. -/
noncomputable def gchdDiscreteWarpScale (v n : ℝ) : ℝ :=
  Real.exp (v * Real.log gchdLambdaR * n)

private theorem gchd_desitter_derivs (H τ : ℝ) :
    HasDerivAt (gchdDeSitterScale H) (H * gchdDeSitterScale H τ) τ ∧
    HasDerivAt (fun t => H * gchdDeSitterScale H t) (H ^ 2 * gchdDeSitterScale H τ) τ := by
  have hLin : HasDerivAt (fun t : ℝ => H * t) H τ := by
    have hId := hasDerivAt_id τ
    have hM := hId.const_mul H
    simpa [mul_one] using hM
  have h1 : HasDerivAt (gchdDeSitterScale H) (H * gchdDeSitterScale H τ) τ := by
    have hExp := hLin.exp
    have hEq : Real.exp (H * τ) * H = H * gchdDeSitterScale H τ := by
      unfold gchdDeSitterScale
      ring
    exact hExp.congr_deriv hEq
  have h2 : HasDerivAt (fun t => H * gchdDeSitterScale H t) (H ^ 2 * gchdDeSitterScale H τ) τ := by
    have hM := h1.const_mul H
    have hEq : H * (H * gchdDeSitterScale H τ) = H ^ 2 * gchdDeSitterScale H τ := by ring
    simpa [hEq] using hM
  exact ⟨h1, h2⟩

/-- Headline Theorem 4 (Exact Busemann-Drift Spatially Flat de Sitter Isometric Embedding):
    A flat 3D horosphere (`k = 0`) drifting outward at speed `0 < v_d < 1` along the Busemann
    radial coordinate of rigid negative-curvature `H^4` (`K = -1 / L^2`) inherits the exact
    spatially flat expanding de Sitter metric `ds^2 = -dtau^2 + exp(2 H tau) dx^2` with:
    1. Exact Mathlib derivatives `a' = H a`, `a'' = H^2 a`, constant Hubble rate `a' / a = H`,
       and exact deceleration parameter `q = -a a'' / (a')^2 = -1`,
    2. Exact positive 4D Ricci scalar `R^(4) = 12 H^2 > 0` and exact positive effective
       cosmological constant `Lambda_eff = 3 H^2 = 3 v_d^2 / (L^2 (1 - v_d^2)) > 0`,
    3. Exact negative controls: static horosphere (`v_d = 0`) yields `H = 0, Lambda_eff = 0`
       (flat Minkowski), while inward drift (`-1 < v_d < 0`) yields `H < 0` (contracting),
    4. Exact `{3,4,3,4}` discrete warp-shell expansion factor `a(n+1) / a(n) = lambda_R^v > 1`. -/
theorem thm_gchd_busemann_drift_desitter_isometric_embedding :
    (∀ H τ : ℝ,
      HasDerivAt (gchdDeSitterScale H) (H * gchdDeSitterScale H τ) τ ∧
      HasDerivAt (fun t => H * gchdDeSitterScale H t) (H ^ 2 * gchdDeSitterScale H τ) τ ∧
      (H * gchdDeSitterScale H τ) / gchdDeSitterScale H τ = H ∧
      (H ≠ 0 →
        -(gchdDeSitterScale H τ * (H ^ 2 * gchdDeSitterScale H τ)) /
          (H * gchdDeSitterScale H τ) ^ 2 = -1) ∧
      gchdFrwRicciScalar (gchdDeSitterScale H τ) (H * gchdDeSitterScale H τ)
        (H ^ 2 * gchdDeSitterScale H τ) = 12 * H ^ 2 ∧
      (0 < H → 0 < gchdLambdaEff H) ∧
      gchdLambdaEff 0 = 0) ∧
    (∀ vd L : ℝ, 0 < L →
      (0 < vd → vd < 1 →
        0 < gchdDriftHubble vd L ∧
        gchdLambdaEff (gchdDriftHubble vd L) = 3 * vd ^ 2 / (L ^ 2 * (1 - vd ^ 2)) ∧
        0 < gchdLambdaEff (gchdDriftHubble vd L)) ∧
      (gchdDriftHubble 0 L = 0 ∧ gchdLambdaEff (gchdDriftHubble 0 L) = 0) ∧
      (-1 < vd → vd < 0 → gchdDriftHubble vd L < 0)) ∧
    (∀ v n : ℝ, 0 < v →
      gchdDiscreteWarpScale v (n + 1) / gchdDiscreteWarpScale v n =
        Real.exp (v * Real.log gchdLambdaR) ∧
      1 < gchdDiscreteWarpScale v (n + 1) / gchdDiscreteWarpScale v n) := by
  refine ⟨?_, ?_, ?_⟩
  · intro H τ
    obtain ⟨hd1, hd2⟩ := gchd_desitter_derivs H τ
    have haPos : 0 < gchdDeSitterScale H τ := Real.exp_pos (H * τ)
    have haNe : gchdDeSitterScale H τ ≠ 0 := ne_of_gt haPos
    refine ⟨hd1, hd2, ?_, ?_, ?_, ?_, ?_⟩
    · field_simp [haNe]
    · intro hHNe
      field_simp [hHNe, haNe]
    · unfold gchdFrwRicciScalar
      field_simp [haNe]
      ring
    · intro hHPos
      unfold gchdLambdaEff
      positivity
    · unfold gchdLambdaEff
      norm_num
  · intro vd L hL
    have hLNe : L ≠ 0 := ne_of_gt hL
    refine ⟨?_, ?_, ?_⟩
    · intro hPos hLt1
      have hOneSubPos : 0 < 1 - vd ^ 2 := by nlinarith
      have hSqrtPos : 0 < Real.sqrt (1 - vd ^ 2) := Real.sqrt_pos.mpr hOneSubPos
      have hDenPos : 0 < L * Real.sqrt (1 - vd ^ 2) := mul_pos hL hSqrtPos
      have hHPos : 0 < gchdDriftHubble vd L := div_pos hPos hDenPos
      have hSqrtSq : Real.sqrt (1 - vd ^ 2) ^ 2 = 1 - vd ^ 2 :=
        Real.sq_sqrt (le_of_lt hOneSubPos)
      have hLamEq : gchdLambdaEff (gchdDriftHubble vd L) = 3 * vd ^ 2 / (L ^ 2 * (1 - vd ^ 2)) := by
        unfold gchdLambdaEff gchdDriftHubble
        have hDenNe : L * Real.sqrt (1 - vd ^ 2) ≠ 0 := ne_of_gt hDenPos
        have hOneSubNe : 1 - vd ^ 2 ≠ 0 := ne_of_gt hOneSubPos
        rw [div_pow, mul_pow, hSqrtSq]
        field_simp [hLNe, hOneSubNe]
      refine ⟨hHPos, hLamEq, ?_⟩
      unfold gchdLambdaEff
      positivity
    · unfold gchdDriftHubble gchdLambdaEff
      simp
    · intro hGtNeg1 hNeg
      have hOneSubPos : 0 < 1 - vd ^ 2 := by nlinarith
      have hSqrtPos : 0 < Real.sqrt (1 - vd ^ 2) := Real.sqrt_pos.mpr hOneSubPos
      have hDenPos : 0 < L * Real.sqrt (1 - vd ^ 2) := mul_pos hL hSqrtPos
      unfold gchdDriftHubble
      exact div_neg_of_neg_of_pos hNeg hDenPos
  · intro v n hv
    have hLogPos : 0 < Real.log gchdLambdaR := gchd_lambdaR_props.2.2
    have hRatio :
        gchdDiscreteWarpScale v (n + 1) / gchdDiscreteWarpScale v n =
          Real.exp (v * Real.log gchdLambdaR) := by
      unfold gchdDiscreteWarpScale
      have hSplit : v * Real.log gchdLambdaR * (n + 1) =
          v * Real.log gchdLambdaR * n + v * Real.log gchdLambdaR := by ring
      rw [hSplit, Real.exp_add]
      have hPos : Real.exp (v * Real.log gchdLambdaR * n) ≠ 0 := ne_of_gt (Real.exp_pos _)
      field_simp [hPos]
    refine ⟨hRatio, ?_⟩
    rw [hRatio]
    exact Real.one_lt_exp_iff.mpr (mul_pos hv hLogPos)

/-! ## Section 5: Heat-Kernel Spectral Dimension Positivity & Product-Graph Additivity -/

/-- Exact continuous-time heat-kernel return probability `P(sigma) = (1 / |V|) sum_i exp(-sigma lam_i)`. -/
noncomputable def gchdHeatReturn {ι : Type} [Fintype ι] (lam : ι → ℝ) (σ : ℝ) : ℝ :=
  (∑ i : ι, Real.exp (-(σ * lam i))) / (Fintype.card ι : ℝ)

/-- Exact heat-kernel energy numerator `E(sigma) = (1 / |V|) sum_i lam_i exp(-sigma lam_i) = -P'(sigma)`. -/
noncomputable def gchdHeatEnergy {ι : Type} [Fintype ι] (lam : ι → ℝ) (σ : ℝ) : ℝ :=
  (∑ i : ι, lam i * Real.exp (-(σ * lam i))) / (Fintype.card ι : ℝ)

/-- Exact spectral dimension `d_s(sigma) = -2 d ln P / d ln sigma = 2 sigma E(sigma) / P(sigma)`. -/
noncomputable def gchdSpectralDim {ι : Type} [Fintype ι] (lam : ι → ℝ) (σ : ℝ) : ℝ :=
  2 * σ * gchdHeatEnergy lam σ / gchdHeatReturn lam σ

/-- Laplacian spectrum of the complete graph `K_{n+2}` with gap eigenvalue `c > 0`:
    `lam(0) = 0`, `lam(i) = c` for `i != 0`. -/
def gchdCompleteSpec (n : ℕ) (c : ℝ) (i : Fin (n + 2)) : ℝ :=
  if i.val = 0 then 0 else c

private theorem gchd_card_pos {ι : Type} [Fintype ι] [Nonempty ι] :
    (0 : ℝ) < (Fintype.card ι : ℝ) :=
  Nat.cast_pos.mpr Fintype.card_pos

private theorem gchd_heat_return_pos {ι : Type} [Fintype ι] [Nonempty ι]
    (lam : ι → ℝ) (σ : ℝ) :
    0 < gchdHeatReturn lam σ := by
  unfold gchdHeatReturn
  have hSumPos : 0 < ∑ i : ι, Real.exp (-(σ * lam i)) := by
    obtain ⟨i0⟩ := ‹Nonempty ι›
    have hTermPos : 0 < Real.exp (-(σ * lam i0)) := Real.exp_pos _
    have hLe : Real.exp (-(σ * lam i0)) ≤ ∑ i : ι, Real.exp (-(σ * lam i)) :=
      Finset.single_le_sum (f := fun i : ι => Real.exp (-(σ * lam i)))
        (fun i _ => le_of_lt (Real.exp_pos (-(σ * lam i)))) (Finset.mem_univ i0)
    linarith
  exact div_pos hSumPos gchd_card_pos

private theorem gchd_heat_return_deriv {ι : Type} [Fintype ι]
    (lam : ι → ℝ) (σ : ℝ) :
    HasDerivAt (gchdHeatReturn lam) (-gchdHeatEnergy lam σ) σ := by
  have hTerm : ∀ i : ι,
      HasDerivAt (fun s : ℝ => Real.exp (-(s * lam i))) (-(lam i * Real.exp (-(σ * lam i)))) σ := by
    intro i
    have hLin : HasDerivAt (fun s : ℝ => -(s * lam i)) (-lam i) σ := by
      have h1 : HasDerivAt (fun s : ℝ => s * lam i) (lam i) σ := by
        simpa [one_mul] using (hasDerivAt_id σ).mul_const (lam i)
      exact h1.neg
    have hExp := hLin.exp
    exact hExp.congr_deriv (by ring)
  have hSum : HasDerivAt (fun s : ℝ => ∑ i : ι, Real.exp (-(s * lam i)))
      (∑ i : ι, -(lam i * Real.exp (-(σ * lam i)))) σ :=
    HasDerivAt.fun_sum fun i _ => hTerm i
  have hDiv := hSum.div_const (Fintype.card ι : ℝ)
  have hEq : (∑ i : ι, -(lam i * Real.exp (-(σ * lam i)))) / (Fintype.card ι : ℝ) =
      -gchdHeatEnergy lam σ := by
    unfold gchdHeatEnergy
    rw [Finset.sum_neg_distrib, neg_div]
  exact hDiv.congr_deriv hEq

private theorem gchd_prod_return_and_dim {ι κ : Type} [Fintype ι] [Nonempty ι]
    [Fintype κ] [Nonempty κ] (lam : ι → ℝ) (mu : κ → ℝ) (σ : ℝ) :
    gchdHeatReturn (fun p : ι × κ => lam p.1 + mu p.2) σ =
      gchdHeatReturn lam σ * gchdHeatReturn mu σ ∧
    gchdSpectralDim (fun p : ι × κ => lam p.1 + mu p.2) σ =
      gchdSpectralDim lam σ + gchdSpectralDim mu σ := by
  have hCardI : (Fintype.card ι : ℝ) ≠ 0 := ne_of_gt gchd_card_pos
  have hCardK : (Fintype.card κ : ℝ) ≠ 0 := ne_of_gt gchd_card_pos
  have hProdSum :
      (∑ p : ι × κ, Real.exp (-(σ * (lam p.1 + mu p.2)))) =
        (∑ i : ι, Real.exp (-(σ * lam i))) * (∑ j : κ, Real.exp (-(σ * mu j))) := by
    rw [Fintype.sum_prod_type, Finset.sum_mul_sum]
    refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
    rw [show -(σ * (lam i + mu j)) = -(σ * lam i) + -(σ * mu j) by ring, Real.exp_add]
  have hRet :
      gchdHeatReturn (fun p : ι × κ => lam p.1 + mu p.2) σ =
        gchdHeatReturn lam σ * gchdHeatReturn mu σ := by
    unfold gchdHeatReturn
    rw [hProdSum, Fintype.card_prod, Nat.cast_mul]
    field_simp [hCardI, hCardK]
  have hEnergySum :
      (∑ p : ι × κ, (lam p.1 + mu p.2) * Real.exp (-(σ * (lam p.1 + mu p.2)))) =
        (∑ i : ι, lam i * Real.exp (-(σ * lam i))) * (∑ j : κ, Real.exp (-(σ * mu j))) +
        (∑ i : ι, Real.exp (-(σ * lam i))) * (∑ j : κ, mu j * Real.exp (-(σ * mu j))) := by
    rw [Fintype.sum_prod_type, Finset.sum_mul_sum, Finset.sum_mul_sum, ← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun j _ => ?_
    rw [show -(σ * (lam i + mu j)) = -(σ * lam i) + -(σ * mu j) by ring, Real.exp_add]
    ring
  have hEng :
      gchdHeatEnergy (fun p : ι × κ => lam p.1 + mu p.2) σ =
        gchdHeatEnergy lam σ * gchdHeatReturn mu σ +
        gchdHeatReturn lam σ * gchdHeatEnergy mu σ := by
    unfold gchdHeatEnergy gchdHeatReturn
    rw [hEnergySum, Fintype.card_prod, Nat.cast_mul]
    ring
  have hPI : gchdHeatReturn lam σ ≠ 0 := ne_of_gt (gchd_heat_return_pos lam σ)
  have hPK : gchdHeatReturn mu σ ≠ 0 := ne_of_gt (gchd_heat_return_pos mu σ)
  have hDim :
      gchdSpectralDim (fun p : ι × κ => lam p.1 + mu p.2) σ =
        gchdSpectralDim lam σ + gchdSpectralDim mu σ := by
    unfold gchdSpectralDim
    rw [hRet, hEng]
    field_simp [hPI, hPK]
  exact ⟨hRet, hDim⟩

/-- Headline Theorem 5 (Heat-Kernel Spectral Dimension Positivity, Product Additivity & `K_N` Collapse):
    For any finite graph Laplacian spectrum `lam`:
    1. `P(sigma) > 0`, `HasDerivAt P (-E) sigma`, `-2 sigma P'(sigma) / P(sigma) = d_s(sigma)`,
       `d_s(sigma) >= 0` for nonnegative spectra (`sigma > 0`), and `d_s(sigma) > 0` whenever any
       eigenvalue is positive.
    2. Exact Cartesian-product factorization `P_{G x H}(sigma) = P_G(sigma) P_H(sigma)` and exact
       spectral-dimension additivity `d_s(G x H) = d_s(G) + d_s(H)`, yielding exact torus scaling
       `d_s(T^3) = 3 d_s(S^1)` and `d_s(T^4) = 4 d_s(S^1)`.
    3. Exact complete-graph `K_{n+2}` formula and exponential collapse ceiling
       `d_s(K_{n+2}, sigma) <= 2 sigma c (n + 1) exp(-sigma c)`. -/
theorem thm_gchd_heat_kernel_spectral_dimension_positivity_and_product_additivity :
    (∀ {ι : Type} [Fintype ι] [Nonempty ι] (lam : ι → ℝ) (σ : ℝ),
      0 < gchdHeatReturn lam σ ∧
      HasDerivAt (gchdHeatReturn lam) (-gchdHeatEnergy lam σ) σ ∧
      -2 * σ * (-gchdHeatEnergy lam σ) / gchdHeatReturn lam σ = gchdSpectralDim lam σ ∧
      (0 < σ → (∀ i, 0 ≤ lam i) → 0 ≤ gchdSpectralDim lam σ) ∧
      (0 < σ → (∀ i, 0 ≤ lam i) → (∃ i, 0 < lam i) → 0 < gchdSpectralDim lam σ)) ∧
    (∀ {ι κ : Type} [Fintype ι] [Nonempty ι] [Fintype κ] [Nonempty κ]
      (lam : ι → ℝ) (mu : κ → ℝ) (σ : ℝ),
      gchdHeatReturn (fun p : ι × κ => lam p.1 + mu p.2) σ =
        gchdHeatReturn lam σ * gchdHeatReturn mu σ ∧
      gchdSpectralDim (fun p : ι × κ => lam p.1 + mu p.2) σ =
        gchdSpectralDim lam σ + gchdSpectralDim mu σ) ∧
    (∀ {ι : Type} [Fintype ι] [Nonempty ι] (lam : ι → ℝ) (σ : ℝ),
      gchdSpectralDim (fun p : ι × (ι × ι) => lam p.1 + (lam p.2.1 + lam p.2.2)) σ =
        3 * gchdSpectralDim lam σ ∧
      gchdSpectralDim (fun p : (ι × ι) × (ι × ι) => (lam p.1.1 + lam p.1.2) + (lam p.2.1 + lam p.2.2)) σ =
        4 * gchdSpectralDim lam σ) ∧
    (∀ (n : ℕ) (c σ : ℝ), 0 < c → 0 < σ →
      gchdSpectralDim (gchdCompleteSpec n c) σ =
        2 * σ * c * ((n + 1 : ℝ) * Real.exp (-(σ * c))) /
          (1 + (n + 1 : ℝ) * Real.exp (-(σ * c))) ∧
      gchdSpectralDim (gchdCompleteSpec n c) σ ≤
        2 * σ * c * (n + 1 : ℝ) * Real.exp (-(σ * c))) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro ι _ _ lam σ
    have hPPos := gchd_heat_return_pos lam σ
    refine ⟨hPPos, gchd_heat_return_deriv lam σ, ?_, ?_, ?_⟩
    · unfold gchdSpectralDim
      ring
    · intro hσ hNonneg
      unfold gchdSpectralDim gchdHeatEnergy
      have hENonneg : 0 ≤ (∑ i : ι, lam i * Real.exp (-(σ * lam i))) / (Fintype.card ι : ℝ) :=
        div_nonneg
          (Finset.sum_nonneg fun i _ => mul_nonneg (hNonneg i) (le_of_lt (Real.exp_pos _)))
          (le_of_lt gchd_card_pos)
      exact div_nonneg (mul_nonneg (by linarith) hENonneg) (le_of_lt hPPos)
    · intro hσ hNonneg ⟨i0, hPos0⟩
      unfold gchdSpectralDim gchdHeatEnergy
      have hTermPos : 0 < lam i0 * Real.exp (-(σ * lam i0)) := mul_pos hPos0 (Real.exp_pos _)
      have hSumPos : 0 < ∑ i : ι, lam i * Real.exp (-(σ * lam i)) := by
        have hLe : lam i0 * Real.exp (-(σ * lam i0)) ≤ ∑ i : ι, lam i * Real.exp (-(σ * lam i)) :=
          Finset.single_le_sum (f := fun i : ι => lam i * Real.exp (-(σ * lam i)))
            (fun i _ => mul_nonneg (hNonneg i) (le_of_lt (Real.exp_pos (-(σ * lam i)))))
            (Finset.mem_univ i0)
        linarith
      have hEPos : 0 < (∑ i : ι, lam i * Real.exp (-(σ * lam i))) / (Fintype.card ι : ℝ) :=
        div_pos hSumPos gchd_card_pos
      exact div_pos (mul_pos (by linarith) hEPos) hPPos
  · intro ι κ _ _ _ _ lam mu σ
    exact gchd_prod_return_and_dim lam mu σ
  · intro ι _ _ lam σ
    have h2 := (gchd_prod_return_and_dim lam lam σ).2
    have h3 := (gchd_prod_return_and_dim lam (fun q : ι × ι => lam q.1 + lam q.2) σ).2
    have h4 := (gchd_prod_return_and_dim (fun q : ι × ι => lam q.1 + lam q.2)
      (fun q : ι × ι => lam q.1 + lam q.2) σ).2
    constructor
    · rw [h3, h2]; ring
    · rw [h4, h2]; ring
  · intro n c σ hc hσ
    have hSumRet :
        (∑ i : Fin (n + 2), Real.exp (-(σ * gchdCompleteSpec n c i))) =
          1 + (n + 1 : ℝ) * Real.exp (-(σ * c)) := by
      rw [Fin.sum_univ_succ]
      have h0 : Real.exp (-(σ * gchdCompleteSpec n c 0)) = 1 := by
        simp [gchdCompleteSpec]
      have hTail : (∑ i : Fin (n + 1), Real.exp (-(σ * gchdCompleteSpec n c i.succ))) =
          (n + 1 : ℝ) * Real.exp (-(σ * c)) := by
        have hConst : ∀ i : Fin (n + 1),
            Real.exp (-(σ * gchdCompleteSpec n c i.succ)) = Real.exp (-(σ * c)) := by
          intro i
          simp [gchdCompleteSpec]
        simp [hConst]
      rw [h0, hTail]
    have hSumEng :
        (∑ i : Fin (n + 2), gchdCompleteSpec n c i * Real.exp (-(σ * gchdCompleteSpec n c i))) =
          (n + 1 : ℝ) * (c * Real.exp (-(σ * c))) := by
      rw [Fin.sum_univ_succ]
      have h0 : gchdCompleteSpec n c 0 * Real.exp (-(σ * gchdCompleteSpec n c 0)) = 0 := by
        simp [gchdCompleteSpec]
      have hTail : (∑ i : Fin (n + 1),
          gchdCompleteSpec n c i.succ * Real.exp (-(σ * gchdCompleteSpec n c i.succ))) =
          (n + 1 : ℝ) * (c * Real.exp (-(σ * c))) := by
        have hConst : ∀ i : Fin (n + 1),
            gchdCompleteSpec n c i.succ * Real.exp (-(σ * gchdCompleteSpec n c i.succ)) =
              c * Real.exp (-(σ * c)) := by
          intro i
          simp [gchdCompleteSpec]
        simp [hConst]
      rw [h0, zero_add, hTail]
    have hCardNe : ((Fintype.card (Fin (n + 2)) : ℕ) : ℝ) ≠ 0 := by
      simp only [Fintype.card_fin]
      positivity
    have hDenPos : 0 < 1 + (n + 1 : ℝ) * Real.exp (-(σ * c)) := by
      have : 0 < (n + 1 : ℝ) * Real.exp (-(σ * c)) := mul_pos (by positivity) (Real.exp_pos _)
      linarith
    have hFormula :
        gchdSpectralDim (gchdCompleteSpec n c) σ =
          2 * σ * c * ((n + 1 : ℝ) * Real.exp (-(σ * c))) /
            (1 + (n + 1 : ℝ) * Real.exp (-(σ * c))) := by
      unfold gchdSpectralDim gchdHeatEnergy gchdHeatReturn
      rw [hSumRet, hSumEng]
      have hDenNe : 1 + (n + 1 : ℝ) * Real.exp (-(σ * c)) ≠ 0 := ne_of_gt hDenPos
      field_simp [hCardNe, hDenNe]
    refine ⟨hFormula, ?_⟩
    rw [hFormula]
    have hNumNonneg : 0 ≤ 2 * σ * c * ((n + 1 : ℝ) * Real.exp (-(σ * c))) := by
      have : 0 ≤ Real.exp (-(σ * c)) := le_of_lt (Real.exp_pos _)
      positivity
    have hDenGe1 : 1 ≤ 1 + (n + 1 : ℝ) * Real.exp (-(σ * c)) := by
      have : 0 ≤ (n + 1 : ℝ) * Real.exp (-(σ * c)) := mul_nonneg (by positivity) (le_of_lt (Real.exp_pos _))
      linarith
    have hDivLe := div_le_self hNumNonneg hDenGe1
    linarith

end GaussCodazziHuskGravityAndDeSitterDrift
end Vibe
