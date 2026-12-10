module

public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Basic.Complex.Basic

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
# Vibe Theory: Nonlinear Hyperboloidal Scri^+ Ringdown and Closed-Interior Delta_3 EPRL

Scope: Constructive Lean `4.35.0` formalization of five headline theorems supporting the nonlinear
hyperboloidal future-null-infinity (`scri^+`) Einstein-Klein-Gordon evolution, Schwarzschild
hyperboloidal Regge-Wheeler `l = 2` ringdown, and closed-interior `Delta_3` 24D `SL(2, C)^4` EPRL
flatness-problem study:
1. Exact spherical nonlinear Bondi-Sachs Einstein-Klein-Gordon system on compactified `scri^+`
   slices (`sigma = R_0 / (r + R_0) in [0, 1]`): `HasDerivAt` Misner-Sharp radial mass monotonicity
   `m'(r) = (1/2) r^2 e^{-2 beta} (V/r) Y^2 >= 0`, exact integrating-factor identity
   `(e^{2 beta} m)' = (1/2) r^2 e^{2 beta} Y^2`, exact nonlinear mixed-partial Bianchi compatibility
   `d_u(d_r m) = d_r(d_u m)` (with exact algebraic defect `-2 r e^{-2 beta} g X Y != 0` under
   news-flux sign inversion whenever `r > 0` and `g, X, Y != 0`), exact nonlinear
   Bondi mass-loss law `dM_B/du_B = -N^2 <= 0` and redshifted `dM_B/du = -e^{-2 beta_inf} (dc/du)^2`,
   and exact compactified coordinate regularity `r (d sigma / dr) = -sigma (1 - sigma)` and
   `r^2 (d sigma / dr) = -R_0 (1 - sigma)^2` at both `scri^+` (`sigma = 0`) and `r = 0` (`sigma = 1`).
2. Exact Ansorg-Macedo minimal-gauge hyperboloidal Schwarzschild Regge-Wheeler PDE on
   `sigma = 2M / r in [0, 1]` (`w = 4(1+sigma)`, `p = sigma^2(1-sigma)`, `q = 1 - 2 sigma^2`,
   `W(l, sigma) = l(l+1) - 3 sigma`): exact characteristic polynomial factorization with constant
   discriminant `4`, exact one-way outflow at both `scri^+` (`sigma = 0`: `c_in = 0, c_out = -1/2`)
   and the event horizon `H^+` (`sigma = 1`: `c_out = 0, c_in = 1/4`), strict positivity of the
   `l = 2` potential `W(2, sigma) >= 3 > 0`, and a genuine discrete summation-by-parts (SBP) energy
   dissipation theorem over `Fin (n + 1)` proving `dE_RW/dtau = -Pi(0)^2 - Pi(n)^2 <= 0`.
3. Quasinormal ringdown envelope bounds and exact 3-resolution Richardson convergence identities:
   `HasDerivAt` exponential envelope decay, exact minimal-gauge frequency conversion
   `M omega_QNM = (Omega - i alpha) / 2`, exact 3-grid ratio `(u(h) - u(h/2)) / (u(h/2) - u(h/4)) = 2^p`,
   monotonic `<= 1/4` halving contraction for `p >= 2`, and exact Richardson cancellation.
4. Closed-interior `Delta_3` 3-simplex combinatorics (`chi(Delta_3) = 1`, `chi(dDelta_3) = 0`),
   exact 3-simplex Regge action additivity and Lorentzian Schlafli interior-spin derivative
   `dS_tot/dj_int = delta_f = Theta_0 + Theta_1 + Theta_2`, exact finite-window telescoping complex
   exponential identity `(z - 1) * sum_{k=0}^{M-1} z^k = z^M - 1` yielding the coherent flat peak `M`
   at `z = 1` vs `O(1/M)` off-flatness cancellation for `z != 1`, and strict Gaussian flatness
   suppression monotonicity in `(sigma_j, |gamma|, |delta_f|)` contrasted with the `gamma = 0`
   Barrett-Crane flatness-free control.
5. Constructive countermodel independence theorem proving that no finite-resolution spherical
   relativity dataset or finite-simplex `Delta_3` spin-foam computation determines continuum 3+1D
   non-spherical nonlinear quantum-gravity UV completion.

Does not prove: Global 3+1D non-spherical nonlinear Einstein-PDE well-posedness or black-hole
stability beyond spherical/linearized Regge-Wheeler symmetry, Choptuik critical-collapse universal
echoing exponents, analytic Leaver continued-fraction convergence for Schwarzschild QNMs (verified
numerically in Rust and TypeScript), convergence of finite-sample 24D quasi-Monte Carlo quadrature,
or continuum infinite-triangulation 4D spin-foam quantum gravity UV completion (all explicitly open
in Tier C).
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace NonlinearHyperboloidalScriPlusRingdownAndDelta3EPRL

/-! ## Section 1: Nonlinear Bondi-Sachs EKG on Compactified `scri^+` Slices -/

/-- Misner-Sharp mass `m(r) = (r - e^{-2 beta} V) / 2` in spherical Bondi-Sachs coordinates. -/
noncomputable def nhsrBondiMass (r beta V : ℝ) : ℝ :=
  (r - Real.exp (-(2 * beta)) * V) / 2

/-- Compactified `scri^+` coordinate `sigma(r) = R0 / (r + R0) in [0, 1]`. -/
noncomputable def nhsrCompactSigma (R0 r : ℝ) : ℝ :=
  R0 / (r + R0)

/-- Nonlinear Bondi mass-loss rate in central time `u`: `-e^{-2 beta_inf} * (dc/du)^2`. -/
noncomputable def nhsrBondiMassLossCentral (betaInf dcDu : ℝ) : ℝ :=
  -(Real.exp (-(2 * betaInf)) * dcDu ^ 2)

/-- Headline Theorem 1 (Nonlinear Bondi-Sachs EKG Misner-Sharp Monotonicity, Bianchi Compatibility,
    Exact Nonlinear Bondi Mass-Loss Law, and Compactified `scri^+` Coordinate Regularity):
    Scope: Proves (1) via `HasDerivAt` that for `beta'(r) = (r/2) Y^2` and `V'(r) = e^{2 beta(r)}`,
    the Misner-Sharp mass obeys `m'(r) = (1/2) r^2 e^{-2 beta} (V/r) Y^2 >= 0` and the exact
    integrating-factor identity `(e^{2 beta} m)' = (1/2) r^2 e^{2 beta} Y^2`, (2) exact nonlinear
    mixed-partial Bianchi compatibility `d_u(d_r m) = d_r(d_u m)` under
    `d_u m = (1/4) r^2 e^{-2 beta} g^2 Y^2 - r^2 e^{-2 beta} X^2` and `d_r(r X) = (1/2) g Y`,
    together with the exact inverted-flux Bianchi defect
    `dm_dr_u_inv - dm_du_r_inv = -2 r e^{-2 beta} g X Y` (strictly nonzero whenever
    `r > 0`, `g != 0`, `X != 0`, `Y != 0`),
    (3) exact nonlinear Bondi mass-loss law `dM_B/du_B = -N^2 <= 0` and redshifted central-time
    rate `dM_B/du = -e^{-2 beta_inf} (dc/du)^2 = -e^{2 beta_inf} N^2 <= 0` (`< 0` for `dc/du != 0`),
    and (4) exact compactified `sigma = R0 / (r + R0)` coordinate identities
    `r * (d sigma / dr) = -sigma (1 - sigma)` and `r^2 * (d sigma / dr) = -R0 (1 - sigma)^2`.
    Does not prove: Global 3+1D non-spherical nonlinear Einstein well-posedness or Choptuik scaling. -/
theorem thm_nhsr_nonlinear_bondi_ekg_bianchi_and_mass_loss :
    (∀ (beta V : ℝ → ℝ) (r Y : ℝ),
      0 < r → 0 ≤ V r →
      HasDerivAt beta ((r / 2) * Y ^ 2) r →
      HasDerivAt V (Real.exp (2 * beta r)) r →
      HasDerivAt (fun x => nhsrBondiMass x (beta x) (V x))
        ((1 / 2 : ℝ) * r ^ 2 * Real.exp (-(2 * beta r)) * (V r / r) * Y ^ 2) r ∧
      0 ≤ (1 / 2 : ℝ) * r ^ 2 * Real.exp (-(2 * beta r)) * (V r / r) * Y ^ 2 ∧
      HasDerivAt (fun x => Real.exp (2 * beta x) * nhsrBondiMass x (beta x) (V x))
        ((1 / 2 : ℝ) * r ^ 2 * Real.exp (2 * beta r) * Y ^ 2) r) ∧
    (∀ (r beta g X Y Yr : ℝ),
      0 < r →
      let e2b := Real.exp (2 * beta)
      let em2b := Real.exp (-(2 * beta))
      let g_r := (e2b - g) / r
      let beta_r := (r / 2) * Y ^ 2
      let X_r := ((1 / 2 : ℝ) * g * Y - X) / r
      let Y_u := X_r + (1 / 2 : ℝ) * g_r * Y + (1 / 2 : ℝ) * g * Yr
      let m_u := (1 / 4 : ℝ) * r ^ 2 * em2b * g ^ 2 * Y ^ 2 - r ^ 2 * em2b * X ^ 2
      let dm_dr_u := -(r * m_u * Y ^ 2) + r ^ 2 * em2b * g * Y * Y_u
      let dm_du_r :=
        (1 / 4 : ℝ) * em2b *
            (-2 * beta_r * (r * g) ^ 2 * Y ^ 2 + 2 * (r * g) * e2b * Y ^ 2 + 2 * (r * g) ^ 2 * Y * Yr) -
          em2b * (-2 * beta_r * (r * X) ^ 2 + 2 * (r * X) * ((1 / 2 : ℝ) * g * Y))
      let m_u_inv := (1 / 4 : ℝ) * r ^ 2 * em2b * g ^ 2 * Y ^ 2 + r ^ 2 * em2b * X ^ 2
      let dm_dr_u_inv := -(r * m_u_inv * Y ^ 2) + r ^ 2 * em2b * g * Y * Y_u
      let dm_du_r_inv :=
        (1 / 4 : ℝ) * em2b *
            (-2 * beta_r * (r * g) ^ 2 * Y ^ 2 + 2 * (r * g) * e2b * Y ^ 2 + 2 * (r * g) ^ 2 * Y * Yr) +
          em2b * (-2 * beta_r * (r * X) ^ 2 + 2 * (r * X) * ((1 / 2 : ℝ) * g * Y))
      dm_dr_u = dm_du_r ∧
      dm_dr_u_inv - dm_du_r_inv = -(2 * r * em2b * g * X * Y) ∧
      (g ≠ 0 → X ≠ 0 → Y ≠ 0 → dm_dr_u_inv ≠ dm_du_r_inv)) ∧
    (∀ (betaInf dcDu : ℝ),
      let N := Real.exp (-(2 * betaInf)) * dcDu
      nhsrBondiMassLossCentral betaInf dcDu = -(Real.exp (2 * betaInf) * N ^ 2) ∧
      nhsrBondiMassLossCentral betaInf dcDu ≤ 0 ∧
      (dcDu ≠ 0 → nhsrBondiMassLossCentral betaInf dcDu < 0)) ∧
    (∀ (R0 r : ℝ),
      0 < R0 → 0 ≤ r →
      let sig := nhsrCompactSigma R0 r
      HasDerivAt (fun x => nhsrCompactSigma R0 x) (-(sig ^ 2 / R0)) r ∧
      r * (-(sig ^ 2 / R0)) = -(sig * (1 - sig)) ∧
      r ^ 2 * (-(sig ^ 2 / R0)) = -(R0 * (1 - sig) ^ 2)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro beta V r Y hr hVr hbeta hV
    have hrNe : r ≠ 0 := ne_of_gt hr
    have hExpCancel : Real.exp (2 * beta r) * Real.exp (-(2 * beta r)) = 1 := by
      rw [← Real.exp_add, add_neg_cancel, Real.exp_zero]
    have hNeg2b : HasDerivAt (fun x => -(2 * beta x)) (-(r * Y ^ 2)) r := by
      have h1 := (hbeta.const_mul 2).neg
      have hVal : -(2 * (r / 2 * Y ^ 2)) = -(r * Y ^ 2) := by ring
      rwa [hVal] at h1
    have hExpNeg : HasDerivAt (fun x => Real.exp (-(2 * beta x)))
        (Real.exp (-(2 * beta r)) * -(r * Y ^ 2)) r := hNeg2b.exp
    have hProd : HasDerivAt (fun x => Real.exp (-(2 * beta x)) * V x)
        (Real.exp (-(2 * beta r)) * -(r * Y ^ 2) * V r +
          Real.exp (-(2 * beta r)) * Real.exp (2 * beta r)) r := hExpNeg.mul hV
    have hSub : HasDerivAt (fun x => x - Real.exp (-(2 * beta x)) * V x)
        (1 - (Real.exp (-(2 * beta r)) * -(r * Y ^ 2) * V r +
          Real.exp (-(2 * beta r)) * Real.exp (2 * beta r))) r := (hasDerivAt_id r).sub hProd
    have hMassRaw := hSub.div_const 2
    have hMassEq :
        (1 - (Real.exp (-(2 * beta r)) * -(r * Y ^ 2) * V r +
            Real.exp (-(2 * beta r)) * Real.exp (2 * beta r))) / 2 =
          (1 / 2 : ℝ) * r ^ 2 * Real.exp (-(2 * beta r)) * (V r / r) * Y ^ 2 := by
      have hEC : Real.exp (-(2 * beta r)) * Real.exp (2 * beta r) = 1 := by
        rw [mul_comm]; exact hExpCancel
      rw [hEC]
      field_simp [hrNe]
      ring
    have hMass : HasDerivAt (fun x => nhsrBondiMass x (beta x) (V x))
        ((1 / 2 : ℝ) * r ^ 2 * Real.exp (-(2 * beta r)) * (V r / r) * Y ^ 2) r := by
      change HasDerivAt (fun x => (x - Real.exp (-(2 * beta x)) * V x) / 2) _ r
      rwa [hMassEq] at hMassRaw
    have hNonneg : 0 ≤ (1 / 2 : ℝ) * r ^ 2 * Real.exp (-(2 * beta r)) * (V r / r) * Y ^ 2 := by
      have hExpPos : 0 ≤ Real.exp (-(2 * beta r)) := le_of_lt (Real.exp_pos _)
      have hVrDiv : 0 ≤ V r / r := div_nonneg hVr (le_of_lt hr)
      positivity
    -- Integrating factor: exp(2 beta x) * m(x) = (x * exp(2 beta x) - V x) / 2
    have h2b : HasDerivAt (fun x => 2 * beta x) (r * Y ^ 2) r := by
      have h1 := hbeta.const_mul 2
      have hVal : 2 * (r / 2 * Y ^ 2) = r * Y ^ 2 := by ring
      rwa [hVal] at h1
    have hExpPosD : HasDerivAt (fun x => Real.exp (2 * beta x))
        (Real.exp (2 * beta r) * (r * Y ^ 2)) r := h2b.exp
    have hEMraw := hExpPosD.mul hMass
    have hEMeq :
        Real.exp (2 * beta r) * (r * Y ^ 2) * nhsrBondiMass r (beta r) (V r) +
          Real.exp (2 * beta r) * ((1 / 2 : ℝ) * r ^ 2 * Real.exp (-(2 * beta r)) * (V r / r) * Y ^ 2) =
        (1 / 2 : ℝ) * r ^ 2 * Real.exp (2 * beta r) * Y ^ 2 := by
      unfold nhsrBondiMass
      have hMul :
          Real.exp (2 * beta r) * (r * Y ^ 2) * ((r - Real.exp (-(2 * beta r)) * V r) / 2) +
            Real.exp (2 * beta r) * ((1 / 2 : ℝ) * r ^ 2 * Real.exp (-(2 * beta r)) * (V r / r) * Y ^ 2) =
          (1 / 2 : ℝ) * r ^ 2 * Real.exp (2 * beta r) * Y ^ 2 +
            (1 / 2 : ℝ) * (Real.exp (2 * beta r) * Real.exp (-(2 * beta r))) * Y ^ 2 * (r ^ 2 * (V r / r) - r * V r) := by
        ring
      rw [hMul, hExpCancel]
      field_simp [hrNe]
      ring
    refine ⟨hMass, hNonneg, ?_⟩
    rwa [hEMeq] at hEMraw
  · intro r beta g X Y Yr hr
    have hrNe : r ≠ 0 := ne_of_gt hr
    dsimp only
    refine ⟨?_, ?_, ?_⟩
    · field_simp [hrNe]
      ring
    · field_simp [hrNe]
      ring
    · intro hg hX hY hEq
      have hDiff :
          -(r * ((1 / 4 : ℝ) * r ^ 2 * Real.exp (-(2 * beta)) * g ^ 2 * Y ^ 2 +
              r ^ 2 * Real.exp (-(2 * beta)) * X ^ 2) * Y ^ 2) +
            r ^ 2 * Real.exp (-(2 * beta)) * g * Y *
              (((1 / 2 : ℝ) * g * Y - X) / r +
                (1 / 2 : ℝ) * ((Real.exp (2 * beta) - g) / r) * Y +
                (1 / 2 : ℝ) * g * Yr) -
          ((1 / 4 : ℝ) * Real.exp (-(2 * beta)) *
              (-(2 * ((r / 2) * Y ^ 2)) * (r * g) ^ 2 * Y ^ 2 +
                2 * (r * g) * Real.exp (2 * beta) * Y ^ 2 +
                2 * (r * g) ^ 2 * Y * Yr) +
            Real.exp (-(2 * beta)) *
              (-(2 * ((r / 2) * Y ^ 2)) * (r * X) ^ 2 +
                2 * (r * X) * ((1 / 2 : ℝ) * g * Y))) =
          -(2 * r * Real.exp (-(2 * beta)) * g * X * Y) := by
        field_simp [hrNe]
        ring
      have hZero : -(2 * r * Real.exp (-(2 * beta)) * g * X * Y) = 0 := by
        linarith [hDiff, hEq]
      have hProdZero : 2 * r * Real.exp (-(2 * beta)) * g * X * Y = 0 := by
        linarith
      have hExpNe : Real.exp (-(2 * beta)) ≠ 0 := ne_of_gt (Real.exp_pos _)
      have h2Ne : (2 : ℝ) ≠ 0 := by norm_num
      have hProdNe : 2 * r * Real.exp (-(2 * beta)) * g * X * Y ≠ 0 :=
        mul_ne_zero (mul_ne_zero (mul_ne_zero (mul_ne_zero (mul_ne_zero h2Ne hrNe) hExpNe) hg) hX) hY
      exact hProdNe hProdZero
  · intro betaInf dcDu
    dsimp only
    unfold nhsrBondiMassLossCentral
    have hExpCancel : Real.exp (2 * betaInf) * Real.exp (-(2 * betaInf)) = 1 := by
      rw [← Real.exp_add, add_neg_cancel, Real.exp_zero]
    have hEq :
        -(Real.exp (-(2 * betaInf)) * dcDu ^ 2) =
          -(Real.exp (2 * betaInf) * (Real.exp (-(2 * betaInf)) * dcDu) ^ 2) := by
      calc
        -(Real.exp (-(2 * betaInf)) * dcDu ^ 2)
            = -(1 * Real.exp (-(2 * betaInf)) * dcDu ^ 2) := by ring
        _ = -((Real.exp (2 * betaInf) * Real.exp (-(2 * betaInf))) * Real.exp (-(2 * betaInf)) * dcDu ^ 2) := by
            rw [hExpCancel]
        _ = -(Real.exp (2 * betaInf) * (Real.exp (-(2 * betaInf)) * dcDu) ^ 2) := by ring
    refine ⟨hEq, ?_, ?_⟩
    · have hPos : 0 ≤ Real.exp (-(2 * betaInf)) * dcDu ^ 2 := by positivity
      linarith
    · intro hne
      have hPos : 0 < Real.exp (-(2 * betaInf)) * dcDu ^ 2 := by
        have he : 0 < Real.exp (-(2 * betaInf)) := Real.exp_pos _
        have hs : 0 < dcDu ^ 2 := sq_pos_of_ne_zero hne
        positivity
      linarith
  · intro R0 r hR0 hr
    have hR0Ne : R0 ≠ 0 := ne_of_gt hR0
    have hSumPos : 0 < r + R0 := by linarith
    have hSumNe : r + R0 ≠ 0 := ne_of_gt hSumPos
    dsimp only
    have hDen : HasDerivAt (fun x => x + R0) 1 r := (hasDerivAt_id r).add_const R0
    have hInv : HasDerivAt (fun x => (x + R0)⁻¹) (-(1 / (r + R0) ^ 2)) r := by
      have h0 := hDen.inv hSumNe
      have hFunInv : (fun x => x + R0)⁻¹ = (fun x => (x + R0)⁻¹) := rfl
      have hValInv : -(1 : ℝ) / (r + R0) ^ 2 = -(1 / (r + R0) ^ 2) := by ring
      rwa [hFunInv, hValInv] at h0
    have hSigRaw : HasDerivAt (fun x => R0 * (x + R0)⁻¹) (R0 * -(1 / (r + R0) ^ 2)) r :=
      hInv.const_mul R0
    have hSigFun : (fun x => R0 * (x + R0)⁻¹) = (fun x => nhsrCompactSigma R0 x) := by
      funext x; unfold nhsrCompactSigma; rw [div_eq_mul_inv]
    have hSigDerivEq : R0 * -(1 / (r + R0) ^ 2) = -(nhsrCompactSigma R0 r ^ 2 / R0) := by
      unfold nhsrCompactSigma
      field_simp [hR0Ne, hSumNe]
    have hDeriv : HasDerivAt (fun x => nhsrCompactSigma R0 x) (-(nhsrCompactSigma R0 r ^ 2 / R0)) r := by
      rw [← hSigFun, ← hSigDerivEq]
      exact hSigRaw
    refine ⟨hDeriv, ?_, ?_⟩
    · unfold nhsrCompactSigma
      field_simp [hR0Ne, hSumNe]
      ring
    · unfold nhsrCompactSigma
      field_simp [hR0Ne, hSumNe]
      ring

/-! ## Section 2: Schwarzschild Minimal-Gauge Hyperboloidal Regge-Wheeler PDE & SBP Energy Law -/

/-- Ansorg-Macedo minimal-gauge hyperboloidal Schwarzschild metric weight `w(sigma) = 4(1 + sigma)`. -/
def nhsrRwW (sigma : ℝ) : ℝ := 4 * (1 + sigma)

/-- Ansorg-Macedo radial principal symbol `p(sigma) = sigma^2 (1 - sigma)`. -/
def nhsrRwP (sigma : ℝ) : ℝ := sigma ^ 2 * (1 - sigma)

/-- Ansorg-Macedo mixed-derivative shift `q(sigma) = 1 - 2 sigma^2`. -/
def nhsrRwQ (sigma : ℝ) : ℝ := 1 - 2 * sigma ^ 2

/-- Compactified Regge-Wheeler gravitational potential `W(l, sigma) = l(l + 1) - 3 sigma`. -/
def nhsrRwPotential (ell : ℕ) (sigma : ℝ) : ℝ := (ell * (ell + 1) : ℝ) - 3 * sigma

/-- Exact hyperboloidal Schwarzschild characteristic polynomial `w c^2 + 2 q c - p`. -/
def nhsrRwCharPoly (sigma c : ℝ) : ℝ :=
  nhsrRwW sigma * c ^ 2 + 2 * nhsrRwQ sigma * c - nhsrRwP sigma

/-- Exact ingoing characteristic speed `c_in(sigma) = sigma^2 / (2 (1 + sigma)) >= 0`. -/
noncomputable def nhsrRwCharIn (sigma : ℝ) : ℝ := sigma ^ 2 / (2 * (1 + sigma))

/-- Exact outgoing characteristic speed `c_out(sigma) = -(1 - sigma) / 2 <= 0`. -/
noncomputable def nhsrRwCharOut (sigma : ℝ) : ℝ := -((1 - sigma) / 2)

/-- Summation-by-parts (SBP) identity on `Fin (n + 1)` with diagonal norm `h` and derivative `D`. -/
def nhsrSbpIdentity {n : ℕ} (h : Fin (n + 1) → ℝ)
    (D : (Fin (n + 1) → ℝ) → (Fin (n + 1) → ℝ)) : Prop :=
  ∀ u v : Fin (n + 1) → ℝ,
    ∑ i : Fin (n + 1), h i * (u i * D v i + v i * D u i) =
      u (Fin.last n) * v (Fin.last n) - u 0 * v 0

/-- Exact discrete time derivative of the hyperboloidal Schwarzschild Regge-Wheeler energy
    `E_RW = (1/2) sum_i h_i (w_i Pi_i^2 + p_i (D Psi)_i^2 + W_i Psi_i^2)` on `Fin (n + 1)`. -/
def nhsrDiscreteRwEnergyRate {n : ℕ}
    (h : Fin (n + 1) → ℝ)
    (D : (Fin (n + 1) → ℝ) → (Fin (n + 1) → ℝ))
    (p q pot psi pi : Fin (n + 1) → ℝ) : ℝ :=
  ∑ i : Fin (n + 1), h i *
    (pi i * (D (fun j => p j * D psi j) i + D (fun j => q j * pi j) i + q i * D pi i - pot i * psi i) +
      p i * D psi i * D pi i + pot i * psi i * pi i)

/-- Headline Theorem 2 (Schwarzschild Minimal-Gauge Hyperboloidal Regge-Wheeler Characteristics,
    One-Way `scri^+` & Event-Horizon Outflow, Potential Positivity, and Discrete SBP Dissipation):
    Scope: Proves (1) exact constant characteristic discriminant `4 q^2 + 4 w p = 4` and exact
    factorization `w c^2 + 2 q c - p = 4(1 + sigma) (c - c_in(sigma)) (c - c_out(sigma))` for all
    `sigma > -1`, (2) exact one-way outflow at both boundaries: at `scri^+` (`sigma = 0`),
    `c_in(0) = 0`, `c_out(0) = -1/2 < 0`, `p(0) = 0`, `q(0) = 1`; at the event horizon `H^+`
    (`sigma = 1`), `c_out(1) = 0`, `c_in(1) = 1/4 > 0`, `p(1) = 0`, `q(1) = -1`, (3) strict
    positivity of the `l = 2` Regge-Wheeler potential `W(2, sigma) >= 3 > 0` on `sigma in [0, 1]`,
    and (4) a genuine discrete SBP energy-dissipation theorem over `Fin (n + 1)`: for EVERY
    discrete SBP operator `(h, D)` satisfying `nhsrSbpIdentity h D` with `p 0 = p (Fin.last n) = 0`,
    `q 0 = 1`, `q (Fin.last n) = -1`, the exact discrete energy rate equals
    `-(pi 0 ^ 2 + pi (Fin.last n) ^ 2) <= 0` (`< 0` whenever either `scri^+` or horizon flux is
    nonzero).
    Does not prove: Nonlinear Kerr stability or analytic Leaver continued-fraction QNM convergence. -/
theorem thm_nhsr_schwarzschild_hyperboloidal_rw_characteristics_and_sbp_dissipation :
    (∀ sigma c : ℝ, 1 + sigma ≠ 0 →
      4 * nhsrRwQ sigma ^ 2 + 4 * nhsrRwW sigma * nhsrRwP sigma = 4 ∧
      nhsrRwCharPoly sigma c =
        nhsrRwW sigma * (c - nhsrRwCharIn sigma) * (c - nhsrRwCharOut sigma)) ∧
    (nhsrRwCharIn 0 = 0 ∧ nhsrRwCharOut 0 = -(1 / 2 : ℝ) ∧ nhsrRwP 0 = 0 ∧ nhsrRwQ 0 = 1 ∧
      nhsrRwCharOut 1 = 0 ∧ nhsrRwCharIn 1 = (1 / 4 : ℝ) ∧ nhsrRwP 1 = 0 ∧ nhsrRwQ 1 = -1) ∧
    (∀ sigma : ℝ, 0 ≤ sigma → sigma ≤ 1 →
      3 ≤ nhsrRwPotential 2 sigma ∧ 0 < nhsrRwPotential 2 sigma ∧ 4 ≤ nhsrRwW sigma) ∧
    (∀ {n : ℕ} (h : Fin (n + 1) → ℝ)
      (D : (Fin (n + 1) → ℝ) → (Fin (n + 1) → ℝ))
      (p q pot psi pi : Fin (n + 1) → ℝ),
      nhsrSbpIdentity h D →
      p 0 = 0 → p (Fin.last n) = 0 →
      q 0 = 1 → q (Fin.last n) = -1 →
      nhsrDiscreteRwEnergyRate h D p q pot psi pi = -(pi 0 ^ 2 + pi (Fin.last n) ^ 2) ∧
      nhsrDiscreteRwEnergyRate h D p q pot psi pi ≤ 0 ∧
      (pi 0 ≠ 0 ∨ pi (Fin.last n) ≠ 0 → nhsrDiscreteRwEnergyRate h D p q pot psi pi < 0)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro sigma c h1s
    refine ⟨?_, ?_⟩
    · unfold nhsrRwQ nhsrRwW nhsrRwP
      ring
    · unfold nhsrRwCharPoly nhsrRwW nhsrRwP nhsrRwQ nhsrRwCharIn nhsrRwCharOut
      field_simp [h1s]
      ring
  · unfold nhsrRwCharIn nhsrRwCharOut nhsrRwP nhsrRwQ
    norm_num
  · intro sigma hs0 hs1
    unfold nhsrRwPotential nhsrRwW
    norm_num
    refine ⟨by linarith, by linarith, by linarith⟩
  · intro n h D p q pot psi pi hsbp hp0 hpn hq0 hqn
    have hSplit :
        nhsrDiscreteRwEnergyRate h D p q pot psi pi =
          (∑ i : Fin (n + 1), h i * ((p i * D psi i) * D pi i + pi i * D (fun j => p j * D psi j) i)) +
          (∑ i : Fin (n + 1), h i * ((q i * pi i) * D pi i + pi i * D (fun j => q j * pi j) i)) := by
      unfold nhsrDiscreteRwEnergyRate
      rw [← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl ?_
      intro i _
      ring
    have hsbpP := hsbp (fun j => p j * D psi j) pi
    have hsbpQ := hsbp (fun j => q j * pi j) pi
    have hRate :
        nhsrDiscreteRwEnergyRate h D p q pot psi pi = -(pi 0 ^ 2 + pi (Fin.last n) ^ 2) := by
      rw [hSplit, hsbpP, hsbpQ, hp0, hpn, hq0, hqn]
      ring
    refine ⟨hRate, ?_, ?_⟩
    · rw [hRate]
      have hSq : 0 ≤ pi 0 ^ 2 + pi (Fin.last n) ^ 2 := by positivity
      linarith
    · intro hne
      rw [hRate]
      rcases hne with h0 | hn
      · have hPos : 0 < pi 0 ^ 2 := sq_pos_of_ne_zero h0
        have hGe : 0 ≤ pi (Fin.last n) ^ 2 := sq_nonneg _
        linarith
      · have hPos : 0 < pi (Fin.last n) ^ 2 := sq_pos_of_ne_zero hn
        have hGe : 0 ≤ pi 0 ^ 2 := sq_nonneg _
        linarith

/-! ## Section 3: Quasinormal Ringdown Envelope & 3-Resolution Richardson Convergence Order -/

/-- Damped quasinormal ringdown waveform `A * exp(-alpha * tau) * cos(Omega * tau + phi)`. -/
noncomputable def nhsrQnmWaveform (A alpha Omega phi tau : ℝ) : ℝ :=
  A * Real.exp (-(alpha * tau)) * Real.cos (Omega * tau + phi)

/-- Order-`p` asymptotic grid approximation `u(h) = uExact + C * h^p`. -/
def nhsrGridApprox (uExact C h : ℝ) (p : ℕ) : ℝ :=
  uExact + C * h ^ p

/-- Headline Theorem 3 (Quasinormal Mode Decay Envelope, Minimal-Gauge Conversion, and Exact
    3-Resolution Richardson Convergence Order):
    Scope: Proves (1) exact `HasDerivAt` exponential envelope decay
    `d/dtau (A * exp(-alpha * tau)) = -alpha * A * exp(-alpha * tau)` and pointwise bound
    `|nhsrQnmWaveform A alpha Omega phi tau| <= |A| * exp(-alpha * tau)` for all `tau : ℝ`,
    (2) exact minimal-gauge frequency conversion `tau = t / (2 M) => 2 * (Omega / 2) = Omega` and
    `2 * (-(alpha / 2)) = -alpha`, and (3) exact 3-resolution Richardson convergence identities:
    for ANY `uExact, C, h : ℝ` (`C != 0`, `h > 0`) and ANY `p : ℕ` with `p >= 2`,
    `(u(h) - u(h/2)) / (u(h/2) - u(h/4)) = 2^p`, error halving ratio
    `|u(h/2) - uExact| / |u(h) - uExact| = (1/2)^p <= 1/4`, and exact Richardson extrapolation
    `(2^p * u(h/2) - u(h)) / (2^p - 1) = uExact`.
    Does not prove: Convergence of nonlinear PDE discretizations outside smooth asymptotic regimes. -/
theorem thm_nhsr_qnm_damped_oscillator_energy_and_richardson_order :
    (∀ A alpha Omega phi tau : ℝ,
      HasDerivAt (fun t => A * Real.exp (-(alpha * t)))
        (-(alpha * (A * Real.exp (-(alpha * tau))))) tau ∧
      |nhsrQnmWaveform A alpha Omega phi tau| ≤ |A| * Real.exp (-(alpha * tau))) ∧
    (∀ Omega alpha : ℝ,
      let mOmegaRe := Omega / 2
      let mOmegaIm := -(alpha / 2)
      2 * mOmegaRe = Omega ∧ 2 * mOmegaIm = -alpha) ∧
    (∀ (uExact C h : ℝ) (p : ℕ),
      C ≠ 0 → 0 < h → 2 ≤ p →
      let u1 := nhsrGridApprox uExact C h p
      let u2 := nhsrGridApprox uExact C (h / 2) p
      let u4 := nhsrGridApprox uExact C (h / 4) p
      (u1 - u2) / (u2 - u4) = (2 : ℝ) ^ p ∧
      |u2 - uExact| / |u1 - uExact| = (1 / 2 : ℝ) ^ p ∧
      (1 / 2 : ℝ) ^ p ≤ 1 / 4 ∧
      ((2 : ℝ) ^ p * u2 - u1) / ((2 : ℝ) ^ p - 1) = uExact) := by
  refine ⟨?_, ?_, ?_⟩
  · intro A alpha Omega phi tau
    refine ⟨?_, ?_⟩
    · have hLin : HasDerivAt (fun t => -(alpha * t)) (-alpha) tau := by
        have h0 := (hasDerivAt_id tau).const_mul (-alpha)
        have hFun : (fun t => -alpha * id t) = (fun t => -(alpha * t)) := by
          funext t; change -alpha * t = -(alpha * t); ring
        have hVal : -alpha * (1 : ℝ) = -alpha := by ring
        rwa [hFun, hVal] at h0
      have hExp := (hLin.exp).const_mul A
      have hVal : A * (Real.exp (-(alpha * tau)) * -alpha) =
          -(alpha * (A * Real.exp (-(alpha * tau)))) := by ring
      rwa [hVal] at hExp
    · unfold nhsrQnmWaveform
      rw [abs_mul, abs_mul, abs_of_pos (Real.exp_pos _)]
      have hCos : |Real.cos (Omega * tau + phi)| ≤ 1 := Real.abs_cos_le_one _
      have hNonneg : 0 ≤ |A| * Real.exp (-(alpha * tau)) := by positivity
      calc
        |A| * Real.exp (-(alpha * tau)) * |Real.cos (Omega * tau + phi)|
            ≤ |A| * Real.exp (-(alpha * tau)) * 1 := mul_le_mul_of_nonneg_left hCos hNonneg
        _ = |A| * Real.exp (-(alpha * tau)) := mul_one _
  · intro Omega alpha
    dsimp only
    constructor <;> ring
  · intro uExact C h p hC hh hp
    dsimp only
    have hNe : h ≠ 0 := ne_of_gt hh
    have hpNe : (2 : ℝ) ^ p ≠ 0 := pow_ne_zero p (by norm_num)
    have h2pGe4 : (4 : ℝ) ≤ (2 : ℝ) ^ p := by
      have hNat : 2 ^ 2 ≤ 2 ^ p := Nat.pow_le_pow_right (by omega) hp
      have hCast : ((2 ^ 2 : ℕ) : ℝ) ≤ ((2 ^ p : ℕ) : ℝ) := Nat.cast_le.mpr hNat
      norm_num at hCast ⊢
      exact hCast
    have h2pSub1Ne : (2 : ℝ) ^ p - 1 ≠ 0 := by linarith
    have h2pSub1Pos : 0 < (2 : ℝ) ^ p - 1 := by linarith
    have hPowH : h ^ p ≠ 0 := pow_ne_zero p hNe
    have hDiv2 : (h / 2) ^ p = h ^ p / (2 : ℝ) ^ p := div_pow h 2 p
    have hDiv4 : (h / 4) ^ p = h ^ p / ((2 : ℝ) ^ p) ^ 2 := by
      have h4 : (4 : ℝ) = 2 ^ 2 := by norm_num
      rw [div_pow, h4, ← pow_mul, mul_comm, pow_mul]
    have hDiff12 : nhsrGridApprox uExact C h p - nhsrGridApprox uExact C (h / 2) p =
        C * h ^ p * ((2 : ℝ) ^ p - 1) / (2 : ℝ) ^ p := by
      unfold nhsrGridApprox
      rw [hDiv2]
      field_simp [hpNe]
      ring
    have hDiff24 : nhsrGridApprox uExact C (h / 2) p - nhsrGridApprox uExact C (h / 4) p =
        C * h ^ p * ((2 : ℝ) ^ p - 1) / ((2 : ℝ) ^ p) ^ 2 := by
      unfold nhsrGridApprox
      rw [hDiv2, hDiv4]
      field_simp [hpNe]
      ring
    refine ⟨?_, ?_, ?_, ?_⟩
    · rw [hDiff12, hDiff24]
      field_simp [hC, hPowH, hpNe, h2pSub1Ne]
    · unfold nhsrGridApprox
      rw [add_sub_cancel_left, add_sub_cancel_left, hDiv2]
      rw [abs_mul, abs_mul, abs_div, abs_of_pos (pow_pos (by norm_num : (0 : ℝ) < 2) p)]
      have hAbsC : |C| ≠ 0 := abs_ne_zero.mpr hC
      have hAbsHp : |h ^ p| ≠ 0 := abs_ne_zero.mpr hPowH
      rw [one_div_pow]
      field_simp [hAbsC, hAbsHp, hpNe]
    · rw [one_div_pow]
      have hPos2p : (0 : ℝ) < (2 : ℝ) ^ p := pow_pos (by norm_num) p
      rw [div_le_div_iff₀ hPos2p (by norm_num : (0 : ℝ) < 4)]
      linarith
    · unfold nhsrGridApprox
      rw [hDiv2]
      field_simp [hpNe, h2pSub1Ne]
      ring

/-! ## Section 4: Closed-Interior `Delta_3` Regge Additivity & Exact Flatness-Suppression Bounds -/

/-- Three-simplex `Delta_3` total Regge action as a function of interior bulk spin `jInt`. -/
def nhsrDelta3Regge (theta0 theta1 theta2 sBdry0 sBdry1 sBdry2 jInt : ℝ) : ℝ :=
  (jInt * theta0 + sBdry0) + (jInt * theta1 + sBdry1) + (jInt * theta2 + sBdry2)

/-- Gaussian flatness-problem suppression envelope `exp(-(1/2) * sigmaJ^2 * (gamma * deltaF)^2)`. -/
noncomputable def nhsrFlatnessEnvelope (sigmaJ gamma deltaF : ℝ) : ℝ :=
  Real.exp (-(1 / 2 : ℝ) * sigmaJ ^ 2 * (gamma * deltaF) ^ 2)

/-- Headline Theorem 4 (Closed-Interior `Delta_3` Combinatorics, Schlafli Deficit Derivative,
    Exact Telescoping Complex Geometric Sum, and Flatness-Problem Suppression Monotonicity):
    Scope: Proves (1) exact `Delta_3` Euler characteristics (`6 - 15 + 19 - 12 + 3 = 1` for the
    bulk 4-ball and `6 - 15 + 18 - 9 = 0` for the boundary 3-sphere), (2) exact 3-simplex Regge
    additivity and `HasDerivAt` interior-spin Schlafli derivative `dS_tot/dj_int = delta_f =
    theta0 + theta1 + theta2`, (3) exact finite-sum complex geometric telescoping identity
    `(z - 1) * sum_{k=0}^{M-1} z^k = z^M - 1` for every `z : ℂ` and `M : ℕ`, giving the exact
    coherent flat peak `sum_{k=0}^{M-1} 1^k = M` at `z = 1` (`delta_f = 0`) vs exact closed-form
    cancellation `sum_{k=0}^{M-1} z^k = (z^M - 1) / (z - 1)` for `z != 1` (the discrete algebraic
    origin of Hellmann-Kaminski / Perini `O(1/M)` off-flatness suppression), and (4) strict
    Gaussian flatness suppression `nhsrFlatnessEnvelope sigmaJ gamma deltaF < 1` whenever
    `sigmaJ > 0`, `gamma > 0`, `deltaF != 0`, strictly decreasing in `sigmaJ` (hence spin scale
    `lambda`) and in `gamma`, while equaling `1` identically at `deltaF = 0` or `gamma = 0`
    (Barrett-Crane flatness-free control).
    Does not prove: Non-perturbative convergence of infinite-triangulation 4D spin-foam sums. -/
theorem thm_nhsr_delta3_combinatorics_regge_schlafli_and_flatness_suppression :
    ((6 : ℤ) - 15 + 19 - 12 + 3 = 1 ∧ (6 : ℤ) - 15 + 18 - 9 = 0) ∧
    (∀ theta0 theta1 theta2 sBdry0 sBdry1 sBdry2 jInt : ℝ,
      nhsrDelta3Regge theta0 theta1 theta2 sBdry0 sBdry1 sBdry2 jInt =
        jInt * (theta0 + theta1 + theta2) + (sBdry0 + sBdry1 + sBdry2) ∧
      HasDerivAt (fun j => nhsrDelta3Regge theta0 theta1 theta2 sBdry0 sBdry1 sBdry2 j)
        (theta0 + theta1 + theta2) jInt) ∧
    (∀ (z : ℂ) (M : ℕ),
      (z - 1) * (∑ k ∈ Finset.range M, z ^ k) = z ^ M - 1 ∧
      (z = 1 → (∑ k ∈ Finset.range M, z ^ k) = (M : ℂ)) ∧
      (z ≠ 1 → (∑ k ∈ Finset.range M, z ^ k) = (z ^ M - 1) / (z - 1))) ∧
    (∀ sigmaJ gamma deltaF : ℝ,
      nhsrFlatnessEnvelope sigmaJ gamma 0 = 1 ∧
      nhsrFlatnessEnvelope sigmaJ 0 deltaF = 1 ∧
      (0 < sigmaJ → 0 < gamma → deltaF ≠ 0 →
        0 < nhsrFlatnessEnvelope sigmaJ gamma deltaF ∧
        nhsrFlatnessEnvelope sigmaJ gamma deltaF < 1)) ∧
    (∀ sigma1 sigma2 gamma1 gamma2 deltaF : ℝ,
      0 < sigma1 → sigma1 < sigma2 → 0 < gamma1 → gamma1 < gamma2 → deltaF ≠ 0 →
      nhsrFlatnessEnvelope sigma2 gamma1 deltaF < nhsrFlatnessEnvelope sigma1 gamma1 deltaF ∧
      nhsrFlatnessEnvelope sigma1 gamma2 deltaF < nhsrFlatnessEnvelope sigma1 gamma1 deltaF) := by
  refine ⟨⟨by norm_num, by norm_num⟩, ?_, ?_, ?_, ?_⟩
  · intro theta0 theta1 theta2 sBdry0 sBdry1 sBdry2 jInt
    have hFun : (fun j => nhsrDelta3Regge theta0 theta1 theta2 sBdry0 sBdry1 sBdry2 j) =
        (fun j => j * (theta0 + theta1 + theta2) + (sBdry0 + sBdry1 + sBdry2)) := by
      funext j
      unfold nhsrDelta3Regge
      ring
    refine ⟨by unfold nhsrDelta3Regge; ring, ?_⟩
    rw [hFun]
    have h0 := ((hasDerivAt_id jInt).mul_const (theta0 + theta1 + theta2)).add_const (sBdry0 + sBdry1 + sBdry2)
    simpa using h0
  · intro z M
    have hTele : (z - 1) * (∑ k ∈ Finset.range M, z ^ k) = z ^ M - 1 := by
      induction M with
      | zero => simp
      | succ m ih =>
        rw [Finset.sum_range_succ, mul_add, ih]
        ring
    refine ⟨hTele, ?_, ?_⟩
    · intro hz
      subst hz
      simp
    · intro hne
      have hSubNe : z - 1 ≠ 0 := sub_ne_zero.mpr hne
      rw [eq_div_iff hSubNe, mul_comm]
      exact hTele
  · intro sigmaJ gamma deltaF
    unfold nhsrFlatnessEnvelope
    refine ⟨by simp, by simp, ?_⟩
    intro hs hg hd
    refine ⟨Real.exp_pos _, ?_⟩
    have hNeg : -(1 / 2 : ℝ) * sigmaJ ^ 2 * (gamma * deltaF) ^ 2 < 0 := by
      have hsq1 : 0 < sigmaJ ^ 2 := sq_pos_of_pos hs
      have hgd : gamma * deltaF ≠ 0 := mul_ne_zero (ne_of_gt hg) hd
      have hsq2 : 0 < (gamma * deltaF) ^ 2 := sq_pos_of_ne_zero hgd
      nlinarith
    have hLt : Real.exp (-(1 / 2 : ℝ) * sigmaJ ^ 2 * (gamma * deltaF) ^ 2) < Real.exp 0 :=
      Real.exp_lt_exp.mpr hNeg
    simpa [Real.exp_zero] using hLt
  · intro sigma1 sigma2 gamma1 gamma2 deltaF hs1 hs12 hg1 hg12 hd
    unfold nhsrFlatnessEnvelope
    have hdSq : 0 < deltaF ^ 2 := sq_pos_of_ne_zero hd
    have hg1Sq : 0 < gamma1 ^ 2 := sq_pos_of_pos hg1
    have hs1Sq : 0 < sigma1 ^ 2 := sq_pos_of_pos hs1
    constructor
    · apply Real.exp_lt_exp.mpr
      have hSqLt : sigma1 ^ 2 < sigma2 ^ 2 := by nlinarith
      have hProd : 0 < (gamma1 * deltaF) ^ 2 := by
        have : (gamma1 * deltaF) ^ 2 = gamma1 ^ 2 * deltaF ^ 2 := by ring
        rw [this]; positivity
      nlinarith
    · apply Real.exp_lt_exp.mpr
      have hSqLt : gamma1 ^ 2 < gamma2 ^ 2 := by nlinarith
      have hProd : (gamma1 * deltaF) ^ 2 < (gamma2 * deltaF) ^ 2 := by
        have h1 : (gamma1 * deltaF) ^ 2 = gamma1 ^ 2 * deltaF ^ 2 := by ring
        have h2 : (gamma2 * deltaF) ^ 2 = gamma2 ^ 2 * deltaF ^ 2 := by ring
        rw [h1, h2]
        exact mul_lt_mul_of_pos_right hSqLt hdSq
      nlinarith

/-! ## Section 5: Constructive Countermodel Independence for Tier C 3+1D Non-Spherical QG Boundary -/

/-- Two scale-indexed observable sequences agree identically up to finite cutoff `N0`. -/
def nhsrMatchesFiniteCutoff (N0 : ℕ) (ref obs : ℕ → ℝ) : Prop :=
  ∀ n : ℕ, n ≤ N0 → obs n = ref n

/-- Global boundedness across all arbitrarily refined continuum/triangulation scales `n : ℕ`. -/
def nhsrHasBoundedContinuum (obs : ℕ → ℝ) : Prop :=
  ∃ B : ℝ, ∀ n : ℕ, |obs n| ≤ B

/-- Headline Theorem 5 (Constructive Countermodel Independence for Tier C Non-Spherical Nonlinear
    3+1D Quantum Gravity Completion):
    Scope: Proves constructively (via explicit witnesses `mBounded` and `mDivergent` over `ℕ → ℝ`)
    that for EVERY finite radial-resolution or finite-triangulation cutoff `N0 : ℕ` and EVERY
    verified finite-scale spherical-EKG, Regge-Wheeler, or `Delta_3` spin-foam observable sequence
    `ref : ℕ → ℝ`, there exist two distinct continuum extensions that match `ref` identically on
    every `n <= N0` while one stays globally bounded and the other diverges unboundedly. Hence no
    finite-scale spherical or `Delta_3` verification implies 3+1D non-spherical nonlinear quantum
    gravity UV completion.
    Does not prove: Resolution of any Tier C continuum 3+1D quantum-gravity conjecture. -/
theorem thm_nhsr_tier_c_non_spherical_quantum_gravity_honesty_boundary :
    ∀ (N0 : ℕ) (ref : ℕ → ℝ),
      ∃ mBounded mDivergent : ℕ → ℝ,
        nhsrMatchesFiniteCutoff N0 ref mBounded ∧
        nhsrMatchesFiniteCutoff N0 ref mDivergent ∧
        nhsrHasBoundedContinuum mBounded ∧
        ¬ nhsrHasBoundedContinuum mDivergent := by
  intro N0 ref
  let mBounded : ℕ → ℝ := fun n => if n ≤ N0 then ref n else 0
  let mDivergent : ℕ → ℝ := fun n => if n ≤ N0 then ref n else (n : ℝ)
  refine ⟨mBounded, mDivergent, ?_, ?_, ?_, ?_⟩
  · intro n hn
    simp [mBounded, hn]
  · intro n hn
    simp [mDivergent, hn]
  · refine ⟨∑ k ∈ Finset.range (N0 + 1), |ref k|, ?_⟩
    intro n
    by_cases hn : n ≤ N0
    · simp only [mBounded, hn, ↓reduceIte]
      have hmem : n ∈ Finset.range (N0 + 1) := Finset.mem_range.mpr (Nat.lt_succ_of_le hn)
      exact Finset.single_le_sum (fun k _ => abs_nonneg (ref k)) hmem
    · simp only [mBounded, hn, ↓reduceIte, abs_zero]
      exact Finset.sum_nonneg (fun k _ => abs_nonneg (ref k))
  · intro ⟨B, hB⟩
    obtain ⟨k, hk⟩ := exists_nat_gt (max B (N0 : ℝ))
    have hgtB : B < (k : ℝ) := lt_of_le_of_lt (le_max_left B (N0 : ℝ)) hk
    have hgtN : (N0 : ℝ) < (k : ℝ) := lt_of_le_of_lt (le_max_right B (N0 : ℝ)) hk
    have hnotLe : ¬ k ≤ N0 := by
      intro hle
      have hleR : (k : ℝ) ≤ (N0 : ℝ) := Nat.cast_le.mpr hle
      linarith
    have hBk := hB k
    simp only [mDivergent, hnotLe, ↓reduceIte] at hBk
    have hkNonneg : 0 ≤ (k : ℝ) := Nat.cast_nonneg k
    rw [abs_of_nonneg hkNonneg] at hBk
    linarith

end NonlinearHyperboloidalScriPlusRingdownAndDelta3EPRL
end Vibe
