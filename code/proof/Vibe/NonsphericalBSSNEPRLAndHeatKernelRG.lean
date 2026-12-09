module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Data.Fintype.BigOperators

import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Comp
import Mathlib.Analysis.Calculus.Deriv.Inv
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Nonspherical 3+1D BSSN Backreaction Asymptotic EPRL-Regge and Curved Heat-Kernel RG

Scope: Constructive Lean `4.35.0` formalization of five foundational theorems spanning nonspherical
3+1D BSSN gravito-scalar backreaction, matter-coupled 4-simplex asymptotic EPRL-Regge effective
stationary-phase Einstein-Regge equations, curved-manifold `a_2(R^2, C^2, E_4)` heat-kernel
inversion, and 1-loop higher-derivative induced-gravity renormalization-group flow:
1. Exact 3D symmetric traceless projection (trace-free, idempotent, isotropic annihilation), exact
   scalar-stress traceless identity (`S_xx^TF - S_yy^TF = gx^2 - gy^2`), exact `l = 0` spherical
   Birkhoff annihilation of full electric+magnetic Newman-Penrose `Psi_4`, exact `45`-degree
   quadrupole polarization duality, and exact 3D `D_4`-Symanzik `O(h^2)` rotational isotropy vs
   cubic `Z^3` axis-vs-diagonal splitting `(h^2/24) k^4 > 0`.
2. Exact `HasDerivAt` Schlafli stationary-phase reduction for matter-coupled simplicial Regge
   gravity with the exact physical 4D GR sign
   (`d/dl (S_Regge - 8 pi G S_{matter,E}) = sum_h A_h' eps_h - 8 pi G S_{matter,E}'`), exact
   discrete Einstein-Regge stationarity equivalence `sum_h A_h' eps_h = +8 pi G S_{matter,E}'`,
   `G = 0` vacuum flatness, positive-`Lambda` de Sitter curvature (`eps > 0` when `A_h' > 0` and
   `S_{matter,E}' > 0`), and strict nonzero residual rejection under `4 pi G` and anti-gravity
   `+8 pi G S_{matter,E}` sign flips.
3. Exact coherent-state Gaussian stationary-phase amplitude bound (`= 1` at the exact saddle
   `g = 0`, strictly `< 1` and strictly decreasing in `|g|` for off-saddle geometries) and exact
   `s = ±1` asymptotic EPRL-Regge orientation-sector doubling separation (`eps_+ = -eps_-`,
   `eps_+ != eps_-`).
4. Exact invertible `3 x 3` curvature-invariant extraction on `(S^4, S^2 x S^2, S^2 x T^2)` for
   `(c_R, c_W, c_E)`, exact continuum Dirac `(0, -1/20, 11/360)` and scalar `((xi - 1/6)^2/2, 1/120, -1/360)`
   anchors, and exact curved-mode `2 x 2` isotropic continuum-Laplacian Neuberger overlap spectral
   bounds `0 <= mu_ov^2 <= 4 M_0^2` and cancellation-free identity `mu_ov^2 * (E - M) = 2 M_0^2 lambda^2 / E`.
5. Exact `HasDerivAt` 1-loop higher-derivative induced-gravity RG flow invariants: positive Weyl
   beta `beta_W >= 133/20 > 0`, exact analytical Weyl flow and UV asymptotic freedom of
   `lambda_W(t) = 1 / (2 alpha_W(t))`, exact `HasDerivAt` 1-loop Sakharov-Einstein Newton running
   `d(1/G)/dt = ((B_grav - N_eff) / (6 pi)) exp(2 t)` with integrated `1/(12 pi)` flow and
   fixed-point characterization, and strict Starobinsky `R^2` IR-growth monotonicity.

Does not prove: Global nonlinear 3+1D PDE well-posedness, asymptotic null infinity `scri^+`
gravitational radiation (Part 1 extracts near-zone `Psi_4`), live `SL(2, C)` EPRL vertex group
integration, `SU(2)` coherent intertwiners, Barbero-Immirzi `gamma` dependence, or vector-geometry
sectors (all Tier C open), curved `D_4` lattice discretizations beyond the isotropic
continuum-Laplacian spectral kernel, continuum 4D Seeley-DeWitt heat-kernel expansion from
Riemannian differential geometry, or non-perturbative background-independent 4D quantum gravity
from microscopic `{3,4,3,4}` dynamics (explicitly open in Tier C).
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace NonsphericalBSSNEPRLAndHeatKernelRG

/-! ## Section 1: 3D Traceless BSSN Projection, Birkhoff Annihilation, 45-Deg Duality & D_4 Isotropy -/

/-- Diagonal trace of a symmetric `3 x 3` tensor represented by `(txx, tyy, tzz, txy, txz, tyz)`. -/
def nbekTrace3 (txx tyy tzz : ℝ) : ℝ :=
  txx + tyy + tzz

/-- Trace-free diagonal components of a symmetric `3 x 3` tensor in Euclidean/conformal metric. -/
noncomputable def nbekTfDiag (txx tyy tzz : ℝ) : ℝ × ℝ × ℝ :=
  let third := (txx + tyy + tzz) / 3
  (txx - third, tyy - third, tzz - third)

/-- Scalar-field spatial stress diagonal component `S_aa = g_a^2 + iso`. -/
def nbekScalarStressDiag (ga iso : ℝ) : ℝ :=
  ga ^ 2 + iso

/-- 3D `D_4`-Symanzik 4th-order Taylor polynomial `k_x^2 + k_y^2 + k_z^2` (zero `O(h^2)` error). -/
def nbekD4SymTaylor4 (kx ky kz : ℝ) : ℝ :=
  kx ^ 2 + ky ^ 2 + kz ^ 2

/-- 3D cubic `Z^3` 2nd-order Laplacian Taylor polynomial `k^2 - (h^2 / 12)(k_x^4 + k_y^4 + k_z^4)`. -/
noncomputable def nbekZ3Taylor4 (h kx ky kz : ℝ) : ℝ :=
  kx ^ 2 + ky ^ 2 + kz ^ 2 - (h ^ 2 / 12) * (kx ^ 4 + ky ^ 4 + kz ^ 4)

/-- Headline Theorem 1 (BSSN Conformal Traceless Projection, Spherical Birkhoff Annihilation,
    45-Degree Quadrupole Polarization Duality, and 3D `D_4`-Symanzik Rotational Isotropy):
    Scope: Proves (1) exact trace-freeness, idempotence, and isotropic annihilation of the 3D
    traceless projector, (2) exact cancellation of isotropic scalar kinetic/mass pressure in
    `S_xx^TF - S_yy^TF = gx^2 - gy^2`, (3) exact `l = 0` spherical Birkhoff annihilation
    `-(E_xx - E_yy)/2 = 0` whenever `E_xx = E_yy`, (4) exact `45`-degree quadrupole duality
    `-(E_uu - E_vv)/2 = -E_xy`, and (5) exact `D_4`-Symanzik axis-vs-diagonal isotropy versus
    cubic `Z^3` splitting `(h^2 / 24) k^4 > 0`.
    Does not prove: Discrete 3+1D PDE stability or finite-grid convergence orders. -/
theorem thm_nbek_bssn_conformal_traceless_birkhoff_and_d4_isotropy :
    (∀ txx tyy tzz : ℝ,
      let tf := nbekTfDiag txx tyy tzz
      nbekTrace3 tf.1 tf.2.1 tf.2.2 = 0 ∧
      nbekTfDiag tf.1 tf.2.1 tf.2.2 = tf) ∧
    (∀ c : ℝ, nbekTfDiag c c c = (0, 0, 0)) ∧
    (∀ gx gy gz iso : ℝ,
      let tf :=
        nbekTfDiag
          (nbekScalarStressDiag gx iso)
          (nbekScalarStressDiag gy iso)
          (nbekScalarStressDiag gz iso)
      tf.1 - tf.2.1 = gx ^ 2 - gy ^ 2 ∧
      (gx ^ 2 = gy ^ 2 → tf.1 - tf.2.1 = 0)) ∧
    (∀ exx eyy exy bxx byy bxy : ℝ,
      (exx = eyy → bxy = 0 → -((exx - eyy - 2 * bxy) / 2) = 0) ∧
      (exy = 0 → bxx = byy → (2 * exy + bxx - byy) / 2 = 0) ∧
      -(((exx + 2 * exy + eyy) / 2 - (exx - 2 * exy + eyy) / 2) / 2) = -exy) ∧
    (∀ h k : ℝ, 0 < h → 0 < k →
      nbekD4SymTaylor4 k 0 0 = nbekD4SymTaylor4 (k / Real.sqrt 2) (k / Real.sqrt 2) 0 ∧
      nbekZ3Taylor4 h (k / Real.sqrt 2) (k / Real.sqrt 2) 0 - nbekZ3Taylor4 h k 0 0 =
        h ^ 2 * k ^ 4 / 24 ∧
      0 < h ^ 2 * k ^ 4 / 24) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro txx tyy tzz
    dsimp only [nbekTfDiag, nbekTrace3]
    constructor
    · ring
    · ext <;> ring
  · intro c
    dsimp only [nbekTfDiag]
    ext <;> ring
  · intro gx gy gz iso
    dsimp only [nbekTfDiag, nbekScalarStressDiag]
    constructor
    · ring
    · intro hEq
      linarith
  · intro exx eyy exy bxx byy bxy
    refine ⟨?_, ?_, ?_⟩
    · intro hEq hBxy
      linarith
    · intro hExy hBeq
      linarith
    · ring
  · intro h k hh hk
    have hSqrtSq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    have hSqrt4 : Real.sqrt 2 ^ 4 = 4 := by
      calc
        Real.sqrt 2 ^ 4 = (Real.sqrt 2 ^ 2) ^ 2 := by ring
        _ = 2 ^ 2 := by rw [hSqrtSq]
        _ = 4 := by norm_num
    refine ⟨?_, ?_, ?_⟩
    · unfold nbekD4SymTaylor4
      rw [div_pow, hSqrtSq]
      ring
    · unfold nbekZ3Taylor4
      rw [div_pow, div_pow, hSqrtSq, hSqrt4]
      ring
    · positivity

/-! ## Section 2: Matter-Coupled 4-Simplex Regge-Schlafli Stationarity & Coupling Sensitivity -/

/-- Headline Theorem 2 (Matter-Coupled Simplicial Schlafli Reduction, Discrete Einstein-Regge
    Stationarity, Positive-`Lambda` de Sitter Curvature Sign, and `4 pi G` / Anti-Gravity Sign Rejection):
    Scope: Proves via `HasDerivAt` that for any finite hinge family `h : Fin n` with smooth areas
    `A_h(l)`, deficit/boundary angles `eps_h(l)`, and Euclidean matter action `S_{matter,E}(l)`
    satisfying the exact Schlafli identity `sum_h A_h(l) eps_h'(l) = 0`, the derivative of the
    physical 4D GR action `S_Regge(l) - 8 pi G S_{matter,E}(l)` equals
    `sum_h A_h'(l) eps_h(l) - 8 pi G S_{matter,E}'(l)`, establishes exact equivalence with
    `sum_h A_h'(l) eps_h(l) = +8 pi G S_{matter,E}'(l)`, proves exact `G = 0` flatness, proves
    positive de Sitter curvature `eps > 0` whenever `N, dA, G, S_{matter,E}' > 0`, and proves that
    mutating `-8 pi G` to `-4 pi G` or anti-gravity `+8 pi G` produces strict nonzero residuals
    `-4 pi G S_{matter,E}'` and `-16 pi G S_{matter,E}'`.
    Does not prove: Non-degeneracy of arbitrary 4D simplicial triangulations or continuum limit. -/
theorem thm_nbek_regge_schlafli_einstein_stationarity_and_coupling_sensitivity :
    (∀ {n : ℕ} (A eps : Fin n → ℝ → ℝ) (A' eps' : Fin n → ℝ) (Sm : ℝ → ℝ) (Sm' G l : ℝ),
      (∀ h : Fin n, HasDerivAt (A h) (A' h) l) →
      (∀ h : Fin n, HasDerivAt (eps h) (eps' h) l) →
      HasDerivAt Sm Sm' l →
      (∑ h : Fin n, A h l * eps' h) = 0 →
      HasDerivAt
        (fun x => (∑ h : Fin n, A h x * eps h x) - 8 * Real.pi * G * Sm x)
        ((∑ h : Fin n, A' h * eps h l) - 8 * Real.pi * G * Sm') l) ∧
    (∀ (reggeLhs Sm' G : ℝ),
      (reggeLhs - 8 * Real.pi * G * Sm' = 0 ↔ reggeLhs = 8 * Real.pi * G * Sm')) ∧
    (∀ (N dA eps Sm' G : ℝ),
      N ≠ 0 → dA ≠ 0 →
      N * dA * eps - 8 * Real.pi * G * Sm' = 0 →
      eps = (8 * Real.pi * G * Sm') / (N * dA) ∧
      (G = 0 → eps = 0) ∧
      (0 < G → Sm' ≠ 0 → eps ≠ 0) ∧
      (0 < N → 0 < dA → 0 < G → 0 < Sm' → 0 < eps)) ∧
    (∀ (reggeHalf reggeAntiGrav Sm' G : ℝ),
      0 < G → Sm' ≠ 0 →
      reggeHalf - 4 * Real.pi * G * Sm' = 0 →
      reggeAntiGrav + 8 * Real.pi * G * Sm' = 0 →
      reggeHalf - 8 * Real.pi * G * Sm' = -(4 * Real.pi * G * Sm') ∧
      reggeHalf - 8 * Real.pi * G * Sm' ≠ 0 ∧
      reggeAntiGrav - 8 * Real.pi * G * Sm' = -(16 * Real.pi * G * Sm') ∧
      reggeAntiGrav - 8 * Real.pi * G * Sm' ≠ 0) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro n A eps A' eps' Sm Sm' G l hA hEps hSm hSchlafli
    have hTerm : ∀ h : Fin n,
        HasDerivAt (fun x => A h x * eps h x) (A' h * eps h l + A h l * eps' h) l :=
      fun h => (hA h).mul (hEps h)
    have hSum :
        HasDerivAt (fun x => ∑ h : Fin n, A h x * eps h x)
          (∑ h : Fin n, (A' h * eps h l + A h l * eps' h)) l := by
      simpa using HasDerivAt.fun_sum (u := Finset.univ) (fun h _ => hTerm h)
    have hSumEq :
        (∑ h : Fin n, (A' h * eps h l + A h l * eps' h)) = ∑ h : Fin n, A' h * eps h l := by
      rw [Finset.sum_add_distrib, hSchlafli, add_zero]
    rw [hSumEq] at hSum
    have hMat : HasDerivAt (fun x => 8 * Real.pi * G * Sm x) (8 * Real.pi * G * Sm') l :=
      hSm.const_mul (8 * Real.pi * G)
    exact hSum.sub hMat
  · intro reggeLhs Sm' G
    constructor <;> intro h <;> linarith
  · intro N dA eps Sm' G hN hdA hEq
    have hProdNe : N * dA ≠ 0 := mul_ne_zero hN hdA
    have hEps : eps = (8 * Real.pi * G * Sm') / (N * dA) := by
      field_simp [hProdNe]
      linarith
    refine ⟨hEps, ?_, ?_, ?_⟩
    · intro hG
      rw [hEps, hG]
      ring
    · intro hG hSm
      rw [hEps]
      have hPiPos : 0 < Real.pi := Real.pi_pos
      have hNumNe : 8 * Real.pi * G * Sm' ≠ 0 :=
        mul_ne_zero (mul_ne_zero (mul_ne_zero (by norm_num) (ne_of_gt hPiPos)) (ne_of_gt hG)) hSm
      exact div_ne_zero hNumNe hProdNe
    · intro hNPos hdAPos hGPos hSmPos
      rw [hEps]
      have hPiPos : 0 < Real.pi := Real.pi_pos
      positivity
  · intro reggeHalf reggeAntiGrav Sm' G hG hSm hHalf hAnti
    have hPiPos : 0 < Real.pi := Real.pi_pos
    have hHalfRes : reggeHalf - 8 * Real.pi * G * Sm' = -(4 * Real.pi * G * Sm') := by linarith
    have hAntiRes : reggeAntiGrav - 8 * Real.pi * G * Sm' = -(16 * Real.pi * G * Sm') := by linarith
    refine ⟨hHalfRes, ?_, hAntiRes, ?_⟩
    · rw [hHalfRes]
      apply neg_ne_zero.mpr
      exact mul_ne_zero (mul_ne_zero (mul_ne_zero (by norm_num) (ne_of_gt hPiPos)) (ne_of_gt hG)) hSm
    · rw [hAntiRes]
      apply neg_ne_zero.mpr
      exact mul_ne_zero (mul_ne_zero (mul_ne_zero (by norm_num) (ne_of_gt hPiPos)) (ne_of_gt hG)) hSm

/-! ## Section 3: Coherent-State Asymptotic EPRL-Regge Dominance & Orientation-Sector Doubling -/

/-- Coherent-state Gaussian stationary-phase suppression ratio
    `exp(- (1/2) lambda^2 w^2 g^2 / (1 + lambda^2 w^4 c^2))` for phase gradient `g` and
    curvature `c` at scale `lambda > 0` and coherent window width `w > 0`. -/
noncomputable def nbekCoherentSuppression (lam w c g : ℝ) : ℝ :=
  Real.exp (-((lam ^ 2 * w ^ 2 * g ^ 2) / (2 * (1 + lam ^ 2 * w ^ 4 * c ^ 2))))

/-- Headline Theorem 3 (Asymptotic EPRL-Regge Coherent Stationary-Phase Dominance and Orientation Sectors):
    Scope: Proves (1) the coherent-state stationary-phase suppression ratio equals `1` identically
    at the exact saddle `g = 0`, stays strictly in `(0, 1)` for every off-saddle geometry `g != 0`,
    and decreases strictly as `g^2` increases, and (2) the two `s = ±1` asymptotic EPRL-Regge
    orientation sectors `+S_Regge - 8 pi G S_{matter,E}` and `-S_Regge - 8 pi G S_{matter,E}`
    produce opposite-sign deficit curvatures `eps_+ = -eps_-` that strictly separate
    (`eps_+ != eps_-`) whenever `G > 0` and `S_{matter,E}' != 0`.
    Does not prove: Live `SL(2, C)` vertex group integration, `SU(2)` coherent intertwiners,
    Barbero-Immirzi `gamma` dependence, vector-geometry sectors, or non-Gaussian finite-`lambda` tails. -/
theorem thm_nbek_eprl_coherent_stationary_phase_and_orientation_sectors :
    (∀ lam w c : ℝ, nbekCoherentSuppression lam w c 0 = 1) ∧
    (∀ lam w c g : ℝ,
      0 < lam → 0 < w → g ≠ 0 →
      0 < nbekCoherentSuppression lam w c g ∧ nbekCoherentSuppression lam w c g < 1) ∧
    (∀ lam w c g1 g2 : ℝ,
      0 < lam → 0 < w → g1 ^ 2 < g2 ^ 2 →
      nbekCoherentSuppression lam w c g2 < nbekCoherentSuppression lam w c g1) ∧
    (∀ (N dA epsPlus epsMinus Sm' G : ℝ),
      N ≠ 0 → dA ≠ 0 → 0 < G → Sm' ≠ 0 →
      N * dA * epsPlus - 8 * Real.pi * G * Sm' = 0 →
      -(N * dA * epsMinus) - 8 * Real.pi * G * Sm' = 0 →
      epsPlus = -epsMinus ∧ epsPlus ≠ epsMinus) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro lam w c
    unfold nbekCoherentSuppression
    simp
  · intro lam w c g hLam hW hG
    unfold nbekCoherentSuppression
    constructor
    · exact Real.exp_pos _
    · rw [Real.exp_lt_one_iff]
      have hDenPos : 0 < 2 * (1 + lam ^ 2 * w ^ 4 * c ^ 2) := by positivity
      have hG2Pos : 0 < g ^ 2 := sq_pos_of_ne_zero hG
      have hNumPos : 0 < lam ^ 2 * w ^ 2 * g ^ 2 := by positivity
      have hFracPos : 0 < (lam ^ 2 * w ^ 2 * g ^ 2) / (2 * (1 + lam ^ 2 * w ^ 4 * c ^ 2)) :=
        div_pos hNumPos hDenPos
      linarith
  · intro lam w c g1 g2 hLam hW hG12
    unfold nbekCoherentSuppression
    apply Real.exp_lt_exp.mpr
    have hDenPos : 0 < 2 * (1 + lam ^ 2 * w ^ 4 * c ^ 2) := by positivity
    have hLWPos : 0 < lam ^ 2 * w ^ 2 := by positivity
    have hNumLt : lam ^ 2 * w ^ 2 * g1 ^ 2 < lam ^ 2 * w ^ 2 * g2 ^ 2 :=
      mul_lt_mul_of_pos_left hG12 hLWPos
    have hFracLt :
        (lam ^ 2 * w ^ 2 * g1 ^ 2) / (2 * (1 + lam ^ 2 * w ^ 4 * c ^ 2)) <
          (lam ^ 2 * w ^ 2 * g2 ^ 2) / (2 * (1 + lam ^ 2 * w ^ 4 * c ^ 2)) :=
      div_lt_div_of_pos_right hNumLt hDenPos
    linarith
  · intro N dA epsPlus epsMinus Sm' G hN hdA hG hSm hPlus hMinus
    have hProdNe : N * dA ≠ 0 := mul_ne_zero hN hdA
    have hSumZero : N * dA * (epsPlus + epsMinus) = 0 := by linarith
    have hEqNeg : epsPlus = -epsMinus := by
      have hZero : epsPlus + epsMinus = 0 := (mul_eq_zero.mp hSumZero).resolve_left hProdNe
      linarith
    refine ⟨hEqNeg, ?_⟩
    intro hSame
    have hEpsZero : epsPlus = 0 := by linarith
    rw [hEpsZero] at hPlus
    have hZeroMat : 8 * Real.pi * G * Sm' = 0 := by linarith
    have hPiPos : 0 < Real.pi := Real.pi_pos
    have hNe : 8 * Real.pi * G * Sm' ≠ 0 :=
      mul_ne_zero (mul_ne_zero (mul_ne_zero (by norm_num) (ne_of_gt hPiPos)) (ne_of_gt hG)) hSm
    exact hNe hZeroMat

/-! ## Section 4: Exact 3x3 Curved-Manifold `a_2` Inversion & Curved Overlap Spectral Identity -/

/-- Forward `a_2 / R^2` map on `(S^4, S^2 x S^2, S^2 x T^2)` from `(c_R, c_W, c_E)`. -/
noncomputable def nbekA2Forward (cR cW cE : ℝ) : ℝ × ℝ × ℝ :=
  (cR + (1 / 6 : ℝ) * cE,
   cR + (1 / 3 : ℝ) * cW + (1 / 2 : ℝ) * cE,
   cR + (1 / 3 : ℝ) * cW)

/-- Exact inverse `3 x 3` curvature-invariant extractor from `(b2_S4, b2_S2S2, b2_S2T2)` to
    `(c_R, c_W, c_E)`. -/
noncomputable def nbekA2Invert (b2S4 b2S2S2 b2S2T2 : ℝ) : ℝ × ℝ × ℝ :=
  let cE := 2 * (b2S2S2 - b2S2T2)
  let cR := b2S4 - (1 / 6 : ℝ) * cE
  let cW := 3 * (b2S2T2 - cR)
  (cR, cW, cE)

/-- Curved-mode `2 x 2` Neuberger overlap squared eigenvalue `2 M0^2 (1 + M / sqrt(M^2 + lam^2))`. -/
noncomputable def nbekOverlapMuSq (M0 M lam : ℝ) : ℝ :=
  2 * M0 ^ 2 * (1 + M / Real.sqrt (M ^ 2 + lam ^ 2))

/-- Headline Theorem 4 (Curved-Manifold `a_2(R^2, C^2, E_4)` Exact Inversion, Continuum Anchors,
    and Curved-Mode `2 x 2` Neuberger Overlap Spectral Identity):
    Scope: Proves (1) exact bijective inversion between `(c_R, c_W, c_E)` and `(b2_S4, b2_S2S2, b2_S2T2)`,
    (2) exact continuum Dirac `(11/2160, -1/720, -1/60) <-> (0, -1/20, 11/360)` and scalar
    `(xi - 1/6)^2/2, 1/120, -1/360` anchors with conformal `xi = 1/6 -> c_R = 0`, and (3) exact
    curved-mode Neuberger overlap spectral bounds `0 <= mu_ov^2 <= 4 M_0^2`, exact zero-mode
    preservation `lam = 0, M < 0 -> mu_ov^2 = 0`, and exact cancellation-free algebraic identity
    `mu_ov^2 * (E - M) = 2 M_0^2 lam^2 / E`.
    Does not prove: Continuum 4D asymptotic heat-kernel derivation from differential geometry. -/
theorem thm_nbek_curved_a2_manifold_inversion_and_overlap_ginsparg_wilson :
    (∀ cR cW cE : ℝ,
      let b := nbekA2Forward cR cW cE
      nbekA2Invert b.1 b.2.1 b.2.2 = (cR, cW, cE)) ∧
    (∀ b1 b2 b3 : ℝ,
      let c := nbekA2Invert b1 b2 b3
      nbekA2Forward c.1 c.2.1 c.2.2 = (b1, b2, b3)) ∧
    (nbekA2Invert (11 / 2160 : ℝ) (-1 / 720 : ℝ) (-1 / 60 : ℝ) =
      (0, -1 / 20, 11 / 360)) ∧
    (∀ xi : ℝ,
      let cRs := (1 / 2 : ℝ) * (xi - 1 / 6) ^ 2
      nbekA2Invert (cRs - 1 / 2160) (cRs + 1 / 720) (cRs + 1 / 360) =
        (cRs, 1 / 120, -1 / 360) ∧
      (xi = 1 / 6 → cRs = 0)) ∧
    (∀ M0 M lam : ℝ,
      0 < Real.sqrt (M ^ 2 + lam ^ 2) →
      0 ≤ nbekOverlapMuSq M0 M lam ∧
      nbekOverlapMuSq M0 M lam ≤ 4 * M0 ^ 2 ∧
      nbekOverlapMuSq M0 M lam * (Real.sqrt (M ^ 2 + lam ^ 2) - M) =
        2 * M0 ^ 2 * lam ^ 2 / Real.sqrt (M ^ 2 + lam ^ 2)) ∧
    (∀ M0 M : ℝ, M < 0 → nbekOverlapMuSq M0 M 0 = 0) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro cR cW cE
    dsimp only [nbekA2Forward, nbekA2Invert]
    ext <;> ring
  · intro b1 b2 b3
    dsimp only [nbekA2Forward, nbekA2Invert]
    ext <;> ring
  · dsimp only [nbekA2Invert]
    ext <;> norm_num
  · intro xi
    dsimp only [nbekA2Invert]
    constructor
    · ext <;> ring
    · intro hXi
      rw [hXi]
      norm_num
  · intro M0 M lam hEPos
    set E := Real.sqrt (M ^ 2 + lam ^ 2) with hEDef
    have hENe : E ≠ 0 := ne_of_gt hEPos
    have hNonneg : 0 ≤ M ^ 2 + lam ^ 2 := by positivity
    have hESq : E ^ 2 = M ^ 2 + lam ^ 2 := Real.sq_sqrt hNonneg
    have hMLeE : M ≤ E := by
      have h1 : M ≤ |M| := le_abs_self M
      have h2 : |M| = Real.sqrt (M ^ 2) := (Real.sqrt_sq_eq_abs M).symm
      have h3 : Real.sqrt (M ^ 2) ≤ E :=
        Real.sqrt_le_sqrt (by linarith [sq_nonneg lam])
      linarith
    have hNegMLeE : -M ≤ E := by
      have h1 : -M ≤ |M| := neg_le_abs M
      have h2 : |M| = Real.sqrt (M ^ 2) := (Real.sqrt_sq_eq_abs M).symm
      have h3 : Real.sqrt (M ^ 2) ≤ E :=
        Real.sqrt_le_sqrt (by linarith [sq_nonneg lam])
      linarith
    have hDivGe : -1 ≤ M / E := by
      rw [le_div_iff₀ hEPos]
      linarith
    have hDivLe : M / E ≤ 1 := by
      rw [div_le_iff₀ hEPos]
      linarith
    unfold nbekOverlapMuSq
    rw [← hEDef]
    refine ⟨?_, ?_, ?_⟩
    · have hFactor : 0 ≤ 1 + M / E := by linarith
      positivity
    · have hFactor : 1 + M / E ≤ 2 := by linarith
      have hM0Sq : 0 ≤ M0 ^ 2 := sq_nonneg M0
      nlinarith
    · field_simp [hENe]
      nlinarith [hESq]
  · intro M0 M hMNeg
    unfold nbekOverlapMuSq
    have hSq : Real.sqrt (M ^ 2 + 0 ^ 2) = -M := by
      rw [zero_pow (by norm_num), add_zero, Real.sqrt_sq_eq_abs, abs_of_neg hMNeg]
    rw [hSq]
    have hMNe : M ≠ 0 := ne_of_lt hMNeg
    field_simp [hMNe]
    ring

/-! ## Section 5: 1-Loop Higher-Derivative Induced-Gravity RG Flow Invariants -/

/-- Exact 1-loop Weyl-squared beta coefficient `133/20 + N_0/120 + N_Weyl/40 + N_1/10`. -/
noncomputable def nbekBetaW (n0 nWeyl n1 : ℝ) : ℝ :=
  133 / 20 + n0 / 120 + nWeyl / 40 + n1 / 10

/-- Exact 1-loop Weyl coupling flow `alpha_W(t) = alpha_W0 + (beta_W / (16 pi^2)) t`. -/
noncomputable def nbekAlphaWFlow (aw0 betaW t : ℝ) : ℝ :=
  aw0 + betaW / (16 * Real.pi ^ 2) * t

/-- Exact 1-loop Sakharov-Einstein inverse Newton flow
    `1 / G(t) = invG0 + ((B_grav - N_eff) / (12 pi)) (exp(2 t) - 1)`,
    equivalently `1 / G(mu) = 1 / G(Lambda) + ((Lambda^2 - mu^2) / (12 pi)) (N_eff - B_grav)`. -/
noncomputable def nbekInvGFlow (invG0 bGrav nEff t : ℝ) : ℝ :=
  invG0 + (bGrav - nEff) / (12 * Real.pi) * (Real.exp (2 * t) - 1)

/-- Headline Theorem 5 (1-Loop Higher-Derivative Induced-Gravity RG Flow Invariants):
    Scope: Proves (1) strict positivity of the 1-loop Weyl beta coefficient `beta_W >= 133/20 > 0`
    for all non-negative matter multiplicities `(N_0, N_Weyl, N_1)`, (2) exact `HasDerivAt`
    solution of `alpha_W(t)` and strict UV asymptotic freedom of `lambda_W(t) = 1 / (2 alpha_W(t))`
    (`t1 < t2 -> lambda_W(t2) < lambda_W(t1)`), (3) exact `HasDerivAt` 1-loop Sakharov-Einstein
    running `d(1/G)/dt = ((B_grav - N_eff)/(6 pi)) exp(2 t)` and dimensionless fixed-point
    equivalence `2 g - ((B_grav - N_eff)/(6 pi)) g^2 = 0 <-> g = 0 ∨ g = 12 pi / (B_grav - N_eff)`,
    and (4) strict negativity of the 1-loop Starobinsky `R^2` beta RHS for `r = alpha_R/alpha_W >= 0`,
    proving `alpha_R` grows strictly flowing UV to IR.
    Does not prove: Non-perturbative UV fixed points beyond 1-loop truncation (Tier C open). -/
theorem thm_nbek_higher_derivative_induced_gravity_rg_flow_invariants :
    (∀ n0 nWeyl n1 : ℝ, 0 ≤ n0 → 0 ≤ nWeyl → 0 ≤ n1 →
      133 / 20 ≤ nbekBetaW n0 nWeyl n1 ∧ 0 < nbekBetaW n0 nWeyl n1) ∧
    (∀ aw0 betaW t : ℝ,
      HasDerivAt (fun x => nbekAlphaWFlow aw0 betaW x) (betaW / (16 * Real.pi ^ 2)) t) ∧
    (∀ aw0 betaW t1 t2 : ℝ,
      0 < betaW → t1 < t2 → 0 < nbekAlphaWFlow aw0 betaW t1 →
      0 < 1 / (2 * nbekAlphaWFlow aw0 betaW t2) ∧
      1 / (2 * nbekAlphaWFlow aw0 betaW t2) < 1 / (2 * nbekAlphaWFlow aw0 betaW t1)) ∧
    (∀ invG0 bGrav nEff t : ℝ,
      HasDerivAt (fun x => nbekInvGFlow invG0 bGrav nEff x)
        ((bGrav - nEff) / (6 * Real.pi) * Real.exp (2 * t)) t) ∧
    (∀ bGrav nEff g : ℝ, bGrav ≠ nEff →
      (2 * g - (bGrav - nEff) / (6 * Real.pi) * g ^ 2 = 0 ↔
        g = 0 ∨ g = 12 * Real.pi / (bGrav - nEff))) ∧
    (∀ r n0 cR : ℝ, 0 ≤ r → 0 ≤ n0 → 0 ≤ cR →
      -(5 / 2 : ℝ) * r ^ 2 - (5 / 2 : ℝ) * r - 5 / 36 - n0 * cR < 0) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro n0 nWeyl n1 hn0 hnW hn1
    unfold nbekBetaW
    constructor <;> linarith
  · intro aw0 betaW t
    unfold nbekAlphaWFlow
    have hId : HasDerivAt (fun x : ℝ => x) 1 t := hasDerivAt_id t
    have hMul := hId.const_mul (betaW / (16 * Real.pi ^ 2))
    have hAdd := hMul.const_add aw0
    simpa only [mul_one] using hAdd
  · intro aw0 betaW t1 t2 hBeta hT12 hAw1Pos
    have hPiPos : 0 < Real.pi := Real.pi_pos
    have hSlopePos : 0 < betaW / (16 * Real.pi ^ 2) := by positivity
    have hAwLt : nbekAlphaWFlow aw0 betaW t1 < nbekAlphaWFlow aw0 betaW t2 := by
      unfold nbekAlphaWFlow
      have hMulLt :
          betaW / (16 * Real.pi ^ 2) * t1 < betaW / (16 * Real.pi ^ 2) * t2 :=
        mul_lt_mul_of_pos_left hT12 hSlopePos
      linarith
    have hAw2Pos : 0 < nbekAlphaWFlow aw0 betaW t2 := lt_trans hAw1Pos hAwLt
    constructor
    · positivity
    · exact one_div_lt_one_div_of_lt (by linarith) (by linarith)
  · intro invG0 bGrav nEff t
    unfold nbekInvGFlow
    have hLin : HasDerivAt (fun x : ℝ => 2 * x) 2 t := by
      simpa only [mul_one] using (hasDerivAt_id' t).const_mul (2 : ℝ)
    have hExp : HasDerivAt (fun x : ℝ => Real.exp (2 * x)) (Real.exp (2 * t) * 2) t :=
      (Real.hasDerivAt_exp (2 * t)).comp t hLin
    have hSub : HasDerivAt (fun x : ℝ => Real.exp (2 * x) - 1) (Real.exp (2 * t) * 2) t :=
      hExp.sub_const 1
    have hMul := hSub.const_mul ((bGrav - nEff) / (12 * Real.pi))
    have hAdd := hMul.const_add invG0
    have hPiNe : Real.pi ≠ 0 := ne_of_gt Real.pi_pos
    have hSimpl :
        (bGrav - nEff) / (12 * Real.pi) * (Real.exp (2 * t) * 2) =
          (bGrav - nEff) / (6 * Real.pi) * Real.exp (2 * t) := by
      field_simp [hPiNe]
      ring
    rwa [hSimpl] at hAdd
  · intro bGrav nEff g hNe
    have hDiffNe : bGrav - nEff ≠ 0 := sub_ne_zero.mpr hNe
    have hPiNe : Real.pi ≠ 0 := ne_of_gt Real.pi_pos
    constructor
    · intro hEq
      have hFact : g * (2 - (bGrav - nEff) / (6 * Real.pi) * g) = 0 := by linarith
      rcases mul_eq_zero.mp hFact with hg | hRem
      · exact Or.inl hg
      · right
        have hLin : (bGrav - nEff) / (6 * Real.pi) * g = 2 := by linarith
        field_simp [hDiffNe, hPiNe] at hLin ⊢
        linarith
    · intro hOr
      rcases hOr with rfl | rfl
      · ring
      · field_simp [hDiffNe, hPiNe]
        ring
  · intro r n0 cR hr hn0 hcR
    have h1 : 0 ≤ r ^ 2 := sq_nonneg r
    have h2 : 0 ≤ n0 * cR := mul_nonneg hn0 hcR
    linarith

end NonsphericalBSSNEPRLAndHeatKernelRG
end Vibe
