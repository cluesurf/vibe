module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Vibe.Base.D4Roots
public import Vibe.Base.LinearAlgebra
public import Vibe.Base.MathlibBridges
public import Vibe.Base.RealAnalysis
public import Vibe.Base.Spin10

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Inv
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Asymmetric Chiral Gauging on 5D `D_4` Domain-Wall SMG and Non-Perturbative `W(F_4)` Lorentz Protection

Scope: Exact 1+1D 3-4-5-0 and 3+1D (SU(3) x SU(2) x U(1))/Z_6 <= SU(5) <= Spin(10) anomaly cancellation, Golterman-Shamir Ward and Luttinger-zero identities, 5D Kaplan-Shamir overlap profiles, and finite-BZ W(F_4) Schwinger-Dyson isotropy.
Does not prove: Infinite-volume continuum chiral lattice gauge quantization or all-order real-time Lorentzian QFT protection.

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module proving five machine-checked headline
theorems covering asymmetric chiral gauge anomaly cancellation (`1+1D` `3-4-5-0` and `3+1D`
`(SU(3) x SU(2) x U(1))/Z_6 ⊆ SU(5) ⊆ Spin(10)`), the Golterman-Shamir Luttinger-zero Ward-Takahashi identity and spectral residue
separation, discrete 5D Kaplan-Shamir left-right asymmetric gauge overlap profiles, non-perturbative
`W(F_4)` Lorentz protection of quadratic and quartic dispersion tensors beyond any loop order,
and strong-coupling finite-BZ Schwinger-Dyson fixed-point isotropy and contraction.

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, zero placeholders, zero custom axioms,
  zero kernel-bypass tactics, zero classical-open imports):**
  1. `Vibe.ChiralGaugeSMGAndNonPertLorentz.thm_cgl_asymmetric_chiral_3450_and_spin10_anomaly_cancellation`:
     Exact integer anomaly cancellation for the `1+1D` Wang-Wen `3-4-5-0` chiral `U(1)` model
     (`3^2 + 4^2 - 5^2 - 0^2 = 0`, gravitational `2 - 2 = 0`), contrasted against anomalous
     `(3, 4)` vs `(4, 0)` (`9 != 0`) and `(3, 4)` vs `(6, 0)` (`-11 != 0`) controls, exact absence
     of any `U(1)`-invariant Dirac or charged Majorana bilinear mass term (`{3, 4} cap {5, 0} = empty`),
     exact existence of the two linearly independent mutually commuting `U(1)`-neutral 6-fermion
     Haldane null-vector Higgsless SMG operators `l_1 = (-1, 2, 1, 2)` and `l_2 = (2, 1, 2, -1)`
     (`q . l_a = 0`, `l_a^T K l_b = 0`), plus complete `3+1D` `(SU(3) x SU(2) x U(1))/Z_6 ⊆ SU(5) ⊆ Spin(10)` 16-Weyl anomaly
     cancellation bridged to `Vibe.Base.Spin10` and `U(1)_{B-L}` neutrality contrasted against both
     15-Weyl anomalous controls (missing `e_R^c` with `sum (6Y)^3 = -216 != 0`, `sum (6Y) = -6 != 0`
     and missing `nu_R^c` with `sum (3(B-L))^3 = -27 != 0`, `sum (3(B-L)) = -3 != 0`).
  2. `Vibe.ChiralGaugeSMGAndNonPertLorentz.thm_cgl_golterman_shamir_ward_and_luttinger_zero_identity`:
     Exact Golterman-Shamir Ward-Takahashi identity for a mirror-wall Luttinger-zero propagator
     `G(p) = p / (p^2 - Delta^2)` (`G(0) = 0`, `Sigma(p) = Delta^2 / p`, `G^{-1}(p) = p - Delta^2 / p`):
     Mathlib `HasDerivAt` proof that `d G^{-1}(p) / dp = 1 + Delta^2 / p^2`, exact finite-momentum
     Ward identity `q * (1 + Delta^2 / ((p + q) p)) = G^{-1}(p + q) - G^{-1}(p)`, strict failure
     of the naive bare vertex `Gamma_bare = 1` by `Delta^2 / p^2 > 0`, and Wick-rotated imaginary
     frequency `z = i eta` spectral-weight separation proving `Re G(i eta) = 0`,
     `|G(i eta)|^2 = (eta / (eta^2 + Delta^2))^2`, arbitrarily small zero-frequency residue
     `eta^2 / (eta^2 + Delta^2) < eps` vs unit physical Weyl pole residue `z G_0(z) = 1` and
     divergent ratio `(1 + (Delta / eta)^2)^2`.
  3. `Vibe.ChiralGaugeSMGAndNonPertLorentz.thm_cgl_chiral_dw_left_right_asymmetric_gauge_profile`:
     Exact discrete 5D Kaplan-Shamir asymmetric chiral gauge overlap identities for physical
     `phi_L(s) = r^s phi0` and mirror `phi_R(s) = r^{L-1-s} phi0` (`0 < r < 1`): exact wall-0
     overlap ratio `W_L / W_R = 1 / r^{2(L-1)}`, exact half-slab (`L = 2 h`) step-profile overlap
     ratio `W_L^{half} / W_R^{half} = 1 / r^{2 h} = 1 / r^L`, strict exponential growth with `L`,
     and mirror-wall SMG residual-mass seesaw bound `m_res < r^L` and `m_res^2 / Delta_mir <
     r^{2 L} / Delta_mir` with certified `r = 2/5`, `L = 14` bounds.
  4. `Vibe.ChiralGaugeSMGAndNonPertLorentz.thm_cgl_nonpert_wf4_symmetry_forces_isotropic_self_energy`:
     Non-perturbative `W(F_4)` Lorentz protection directly from `Vibe.Base.D4.root24` (`24` roots)
     and `Vibe.Base.MathlibBridges.d4RootPairing_isRootSystem`: any real function `f : (Fin 4 -> R) -> R`
     invariant under hyperoctahedral `W(B_4)` (sign flips and coordinate swaps) and the `D_4`
     Walsh-Hadamard reflection `H_4` (proved to permute all 24 `D_4` roots as an involution) whose
     local expansion to fourth order has `O(|t|^6)` remainder automatically has strictly isotropic
     quadratic (`c_2 |v|^2`) and quartic (`c_4 |v|^4`) Taylor forms, forcing exact non-perturbative
     speed equality `c_f = c_b = 1` at arbitrary coupling `g`, contrasted against an explicit
     Collins `O_h` temporal-spatial foliation-breaking counterexample where `c_0 != c_1` yields
     strictly nonzero `|c_f^2 / c_b^2 - 1| > 0`.
  5. `Vibe.ChiralGaugeSMGAndNonPertLorentz.thm_cgl_strong_coupling_schwinger_dyson_contraction_and_speed_bound`:
     Exact non-perturbative finite-BZ self-consistent Schwinger-Dyson iteration theorem: any
     `W(F_4)`-invariant lattice kernel `K` and bare dispersion `bare` preserve exact `W(F_4)`
     isotropy at every iteration `n : N` by induction regardless of coupling strength, contract
     geometrically with rate `L_SD^n` when `L_SD < 1`, admit at most one fixed point `Sigma_*` which
     is automatically strictly `W(F_4)`-isotropic (`|c_x^* - c_t^*| = 0`), contrasted against a
     Collins `O_h` anisotropic kernel (`K_t != K_s`) forcing `|c_s^* - c_t^*| > 0` at every
     nonnegative fixed point (with exact rational witness `K_t = 3, K_s = 8 -> c_t^* = 2, c_s^* = 3`).
  6. `Vibe.ChiralGaugeSMGAndNonPertLorentz.thm_cgl_tier_c_chiral_continuum_and_lorentzian_scope`:
     Formal Tier-C boundary proving finite-`L_s` residual mixing `r^{L_s} > 0`, nonzero finite-volume
     IR cutoff `2 / L > 0`, the obstruction between Euclidean time-space swap `S_{01}` preserving
     `I_4` yet violating Lorentzian `eta_4` (`S_{01}^T eta_4 S_{01} != eta_4`), and constant
     dilation step ratio `lambda^{k+1} / lambda^k = lambda` independent of cosmological epoch `k`.

- **Tier B (Zero-Dependency, Zero-PRNG Rust Engine and Standalone TypeScript Verifier):**
  Deterministic numerical engines and independent cross-check gates live in
  `code/compute/physics/chiral-gauge-smg-lorentz-rust/` and
  `test/verify/chiral-gauge-smg-lorentz.ts`.

- **Tier C (Explicitly Open Boundaries):**
  Infinite-volume continuum `3+1D` non-Abelian chiral lattice gauge theory, unconditional
  non-perturbative real-time Lorentzian interacting QFT existence, and dynamical cosmological
  selection of the scale epoch `k` remain open in Tier C.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace ChiralGaugeSMGAndNonPertLorentz

open scoped Matrix

/-! ## Section 1: Asymmetric Chiral `3-4-5-0` and `(SU(3) x SU(2) x U(1))/Z_6 ⊆ SU(5) ⊆ Spin(10)` Anomaly Cancellation -/

/-- Left-handed `U(1)` charges `(3, 4)` of the `1+1D` Wang-Wen `3-4-5-0` chiral model. -/
def cglChiral3450L (i : Fin 2) : ℤ :=
  match i.val with
  | 0 => 3
  | _ => 4

/-- Right-handed `U(1)` charges `(5, 0)` of the `1+1D` Wang-Wen `3-4-5-0` chiral model. -/
def cglChiral3450R (j : Fin 2) : ℤ :=
  match j.val with
  | 0 => 5
  | _ => 0

/-- Anomalous control right-handed charges `(4, 0)` (`3^2 + 4^2 - 4^2 - 0^2 = +9`). -/
def cglChiral3440R (j : Fin 2) : ℤ :=
  match j.val with
  | 0 => 4
  | _ => 0

/-- Anomalous control right-handed charges `(6, 0)` (`3^2 + 4^2 - 6^2 - 0^2 = -11`). -/
def cglChiral3460R (j : Fin 2) : ℤ :=
  match j.val with
  | 0 => 6
  | _ => 0

/-- Exact `1+1D` quadratic `U(1)` chiral gauge anomaly `sum q_L^2 - sum q_R^2`. -/
def cglAnomaly1DQuad (qL qR : Fin 2 → ℤ) : ℤ :=
  (∑ i : Fin 2, qL i ^ 2) - (∑ j : Fin 2, qR j ^ 2)

/-- Exact `1+1D` gravitational chiral anomaly `n_L - n_R`. -/
def cglAnomaly1DGrav (nL nR : ℕ) : ℤ :=
  (nL : ℤ) - (nR : ℤ)

/-- All-left-handed signed `U(1)` charge vector `q = (3, 4, -5, 0)` for the `3-4-5-0` model. -/
def cglCharge3450 (a : Fin 4) : ℤ :=
  match a.val with
  | 0 => 3
  | 1 => 4
  | 2 => -5
  | _ => 0

/-- Chiral `K`-matrix diagonal signature `(+1, +1, -1, -1)` for the `3-4-5-0` edge modes. -/
def cglKDiag3450 (a : Fin 4) : ℤ :=
  if a.val < 2 then 1 else -1

/-- First Wang-Wen Haldane null-vector 6-fermion Higgsless SMG operator `l_1 = (-1, 2, 1, 2)`. -/
def cglNullVec1 (a : Fin 4) : ℤ :=
  match a.val with
  | 0 => -1
  | 1 => 2
  | 2 => 1
  | _ => 2

/-- Second Wang-Wen Haldane null-vector 6-fermion Higgsless SMG operator `l_2 = (2, 1, 2, -1)`. -/
def cglNullVec2 (a : Fin 4) : ℤ :=
  match a.val with
  | 0 => 2
  | 1 => 1
  | 2 => 2
  | _ => -1

/-- Exact `K`-matrix inner product `u^T K v = sum_a K_a * u_a * v_a` on `Fin 4 -> Z`. -/
def cglKInner (u v : Fin 4 → ℤ) : ℤ :=
  ∑ a : Fin 4, cglKDiag3450 a * u a * v a

/-- Exact `3(B - L)` integer charges for one complete 16-Weyl `Spin(10)` generation:
    `Q_L(6): +1`, `u_R^c(3), d_R^c(3): -1`, `L_L(2): -3`, `e_R^c(1): +3`, `nu_R^c(1): +3`. -/
def cglThreeBL16 (f : Fin 16) : ℤ :=
  if f.val < 6 then 1
  else if f.val < 12 then -1
  else if f.val < 14 then -3
  else 3

/-- Anomalous 15-Weyl `3(B - L)` charge table obtained by deleting `nu_R^c` (index 15). -/
def cglThreeBLMissingNuR (f : Fin 16) : ℤ :=
  if f.val = 15 then 0 else cglThreeBL16 f

private theorem cgl_3450_identities :
    cglAnomaly1DQuad cglChiral3450L cglChiral3450R = 0 ∧
    cglAnomaly1DGrav 2 2 = 0 ∧
    cglAnomaly1DQuad cglChiral3450L cglChiral3440R = 9 ∧
    cglAnomaly1DQuad cglChiral3450L cglChiral3460R = -11 ∧
    (∀ i j : Fin 2, cglChiral3450L i ≠ cglChiral3450R j) ∧
    (∀ i j : Fin 2, cglChiral3450L i + cglChiral3450L j ≠ 0) ∧
    (∀ i j : Fin 2, cglChiral3450L i + cglChiral3450R j ≠ 0) ∧
    (∑ a : Fin 4, cglCharge3450 a * cglNullVec1 a) = 0 ∧
    (∑ a : Fin 4, cglCharge3450 a * cglNullVec2 a) = 0 ∧
    cglKInner cglNullVec1 cglNullVec1 = 0 ∧
    cglKInner cglNullVec2 cglNullVec2 = 0 ∧
    cglKInner cglNullVec1 cglNullVec2 = 0 ∧
    cglNullVec1 0 * cglNullVec2 1 - cglNullVec1 1 * cglNullVec2 0 = -5 := by
  decide

/-- Anomalous 15-state hypercharge table obtained by omitting `e_R^c` (index 14, `6 Y = +6`)
    from the anomaly-free 16-Weyl `Spin(10)` generation. -/
def cglY6MissingER (f : Fin 16) : ℤ :=
  if f.val = 14 then 0 else Vibe.Base.Spin10.y6 f

private theorem cgl_spin10_bl_identities :
    (∑ f : Fin 16, cglThreeBL16 f ^ 3) = 0 ∧
    (∑ f : Fin 16, cglThreeBL16 f) = 0 ∧
    (∑ f : Fin 16, cglThreeBLMissingNuR f ^ 3) = -27 ∧
    (∑ f : Fin 16, cglThreeBLMissingNuR f) = -3 ∧
    (∑ f : Fin 16, cglY6MissingER f ^ 3) = -216 ∧
    (∑ f : Fin 16, cglY6MissingER f) = -6 := by
  decide

/-- Headline Theorem 1 (Asymmetric Chiral `1+1D` `3-4-5-0` and `3+1D` `(SU(3) x SU(2) x U(1))/Z_6 ⊆ SU(5) ⊆ Spin(10)` Anomaly
    Cancellation, No-Bilinear Obstruction, Haldane Null-Vector SMG Operators, and Anomalous Controls):
    1. Exact `3-4-5-0` quadratic gauge (`3^2 + 4^2 - 5^2 - 0^2 = 0`) and gravitational (`2 - 2 = 0`)
       anomaly cancellation, contrasted against anomalous `(3, 4)` vs `(4, 0)` (`9 != 0`) and
       `(3, 4)` vs `(6, 0)` (`-11 != 0`).
    2. Complete absence of any `U(1)`-invariant Dirac or charged Majorana bilinear mass term
       (`{3, 4} cap {5, 0} = empty`, `q_L + q_L != 0`, `q_L + q_R != 0`), paired with the two
       linearly independent mutually commuting `U(1)`-neutral 6-fermion Haldane null-vector SMG
       operators `l_1 = (-1, 2, 1, 2)` and `l_2 = (2, 1, 2, -1)`.
    3. Complete `3+1D` `(SU(3) x SU(2) x U(1))/Z_6 ⊆ SU(5) ⊆ Spin(10)` 16-Weyl anomaly cancellation across all Standard Model and
       `U(1)_{B-L}` anomalies via `Vibe.Base.Spin10`, contrasted against both 15-Weyl anomalous
       controls: missing `e_R^c` (`sum (6Y)^3 = -216 != 0`, `sum (6Y) = -6 != 0`) and missing
       `nu_R^c` (`sum (3(B-L))^3 = -27 != 0`, `sum (3(B-L)) = -3 != 0`). -/
theorem thm_cgl_asymmetric_chiral_3450_and_spin10_anomaly_cancellation :
    (cglAnomaly1DQuad cglChiral3450L cglChiral3450R = 0 ∧
      cglAnomaly1DGrav 2 2 = 0 ∧
      cglAnomaly1DQuad cglChiral3450L cglChiral3440R = 9 ∧
      cglAnomaly1DQuad cglChiral3450L cglChiral3440R ≠ 0 ∧
      cglAnomaly1DQuad cglChiral3450L cglChiral3460R = -11 ∧
      cglAnomaly1DQuad cglChiral3450L cglChiral3460R ≠ 0) ∧
    ((∀ i j : Fin 2, cglChiral3450L i ≠ cglChiral3450R j) ∧
      (∀ i j : Fin 2, cglChiral3450L i + cglChiral3450L j ≠ 0) ∧
      (∀ i j : Fin 2, cglChiral3450L i + cglChiral3450R j ≠ 0) ∧
      (∑ a : Fin 4, cglCharge3450 a * cglNullVec1 a) = 0 ∧
      (∑ a : Fin 4, cglCharge3450 a * cglNullVec2 a) = 0 ∧
      cglKInner cglNullVec1 cglNullVec1 = 0 ∧
      cglKInner cglNullVec2 cglNullVec2 = 0 ∧
      cglKInner cglNullVec1 cglNullVec2 = 0 ∧
      cglNullVec1 0 * cglNullVec2 1 - cglNullVec1 1 * cglNullVec2 0 ≠ 0) ∧
    ((∑ f : Fin 16, Vibe.Base.Spin10.y6 f ^ 3) = 0 ∧
      (∑ f : Fin 16, Vibe.Base.Spin10.y6 f) = 0 ∧
      (∑ f : Fin 16, Vibe.Base.Spin10.su2Weight f * Vibe.Base.Spin10.y6 f) = 0 ∧
      (∑ f : Fin 16, Vibe.Base.Spin10.su3Weight f * Vibe.Base.Spin10.y6 f) = 0 ∧
      (∑ f : Fin 16, (Vibe.Base.Spin10.weyl16 f).colorSign) = 0 ∧
      (∑ f : Fin 16, Vibe.Base.Spin10.su2Weight f) = 8 ∧
      (∀ f : Fin 16,
        (((2 * (Vibe.Base.Spin10.weyl16 f).triality +
          3 * (Vibe.Base.Spin10.weyl16 f).isDoublet +
          (Vibe.Base.Spin10.weyl16 f).sixY : ℤ)) : ZMod 6) = 0) ∧
      (∑ f : Fin 16, cglThreeBL16 f ^ 3) = 0 ∧
      (∑ f : Fin 16, cglThreeBL16 f) = 0) ∧
    ((15 : ℕ) % 2 = 1 ∧
      (∑ f : Fin 16, cglY6MissingER f ^ 3) = -216 ∧
      (∑ f : Fin 16, cglY6MissingER f ^ 3) ≠ 0 ∧
      (∑ f : Fin 16, cglY6MissingER f) = -6 ∧
      (∑ f : Fin 16, cglY6MissingER f) ≠ 0 ∧
      (∑ f : Fin 16, cglThreeBLMissingNuR f ^ 3) = -27 ∧
      (∑ f : Fin 16, cglThreeBLMissingNuR f ^ 3) ≠ 0 ∧
      (∑ f : Fin 16, cglThreeBLMissingNuR f) = -3 ∧
      (∑ f : Fin 16, cglThreeBLMissingNuR f) ≠ 0) := by
  have h1 := cgl_3450_identities
  have h2 := cgl_spin10_bl_identities
  refine ⟨⟨h1.1, h1.2.1, h1.2.2.1, by rw [h1.2.2.1]; decide, h1.2.2.2.1,
      by rw [h1.2.2.2.1]; decide⟩,
    ⟨h1.2.2.2.2.1, h1.2.2.2.2.2.1, h1.2.2.2.2.2.2.1, h1.2.2.2.2.2.2.2.1,
      h1.2.2.2.2.2.2.2.2.1, h1.2.2.2.2.2.2.2.2.2.1, h1.2.2.2.2.2.2.2.2.2.2.1,
      h1.2.2.2.2.2.2.2.2.2.2.2.1, by rw [h1.2.2.2.2.2.2.2.2.2.2.2.2]; decide⟩,
    ⟨Vibe.Base.Spin10.anomaly_u1_cubic, Vibe.Base.Spin10.anomaly_grav_u1,
      Vibe.Base.Spin10.anomaly_su2_u1, Vibe.Base.Spin10.anomaly_su3_u1,
      Vibe.Base.Spin10.anomaly_su3_cubic, Vibe.Base.Spin10.witten_su2_doublets,
      Vibe.Base.Spin10.z6_center_congruence, h2.1, h2.2.1⟩,
    ⟨by decide, h2.2.2.2.2.1, by rw [h2.2.2.2.2.1]; decide,
      h2.2.2.2.2.2, by rw [h2.2.2.2.2.2]; decide,
      h2.2.2.1, by rw [h2.2.2.1]; decide, h2.2.2.2.1, by rw [h2.2.2.2.1]; decide⟩⟩

/-! ## Section 2: Golterman-Shamir Ward-Takahashi Identity and Luttinger-Zero Spectral Residue -/

/-- Real-frequency mirror-wall Luttinger-zero propagator `G(p) = p / (p^2 - Delta^2)`
    (exact resolvent of a gapped SMG mirror wall with excitation gap `Delta`). -/
noncomputable def cglLuttingerPropR (Delta p : ℝ) : ℝ :=
  p / (p ^ 2 - Delta ^ 2)

/-- Complex-plane mirror-wall Luttinger-zero propagator `G(z) = z / (z^2 - Delta^2)`. -/
noncomputable def cglLuttingerPropC (Delta : ℝ) (z : ℂ) : ℂ :=
  z / (z ^ 2 - ((Delta ^ 2 : ℝ) : ℂ))

/-- Mirror-wall SMG self-energy pole `Sigma(p) = Delta^2 / p`. -/
noncomputable def cglLuttingerSelfEnergy (Delta p : ℝ) : ℝ :=
  Delta ^ 2 / p

/-- Inverse Luttinger-zero propagator `G^{-1}(p) = p - Sigma(p) = p - Delta^2 / p`. -/
noncomputable def cglLuttingerInvProp (Delta p : ℝ) : ℝ :=
  p - cglLuttingerSelfEnergy Delta p

/-- Exact Golterman-Shamir SMG vertex `Gamma(p + q, p) = 1 + Delta^2 / ((p + q) * p)`
    restoring the finite-momentum Ward-Takahashi identity. -/
noncomputable def cglWardVertex (Delta p q : ℝ) : ℝ :=
  1 + Delta ^ 2 / ((p + q) * p)

/-- Free physical-wall massless Weyl pole propagator `G_0(z) = 1 / z`. -/
noncomputable def cglWeylPropC (z : ℂ) : ℂ :=
  1 / z

private theorem cgl_invProp_hasDerivAt (Delta p : ℝ) (hp : p ≠ 0) :
    HasDerivAt (cglLuttingerInvProp Delta) (1 + Delta ^ 2 / p ^ 2) p := by
  have hDiv : HasDerivAt (fun x : ℝ => Delta ^ 2 / x) ((0 * p - Delta ^ 2 * 1) / p ^ 2) p :=
    (hasDerivAt_const p (Delta ^ 2)).fun_div (hasDerivAt_id p) hp
  have hSub : HasDerivAt (fun x : ℝ => x - Delta ^ 2 / x)
      (1 - (0 * p - Delta ^ 2 * 1) / p ^ 2) p :=
    (hasDerivAt_id p).sub hDiv
  change HasDerivAt (fun x : ℝ => x - Delta ^ 2 / x) (1 + Delta ^ 2 / p ^ 2) p
  refine hSub.congr_deriv ?_
  ring

private theorem cgl_luttinger_imag_eval (Delta eta : ℝ) :
    cglLuttingerPropC Delta (Complex.I * (eta : ℂ)) =
      -Complex.I * (((eta / (eta ^ 2 + Delta ^ 2) : ℝ) : ℂ)) := by
  unfold cglLuttingerPropC
  have hSq : (Complex.I * (eta : ℂ)) ^ 2 - ((Delta ^ 2 : ℝ) : ℂ) =
      -((eta ^ 2 + Delta ^ 2 : ℝ) : ℂ) := by
    rw [mul_pow, Complex.I_sq]
    push_cast
    ring
  rw [hSq, Complex.ofReal_div, div_neg, mul_div_assoc]
  ring

private theorem cgl_weyl_imag_eval (eta : ℝ) (hEta : eta ≠ 0) :
    cglWeylPropC (Complex.I * (eta : ℂ)) = -Complex.I * (((1 / eta : ℝ) : ℂ)) := by
  unfold cglWeylPropC
  have hEtaC : (eta : ℂ) ≠ 0 := Complex.ofReal_ne_zero.mpr hEta
  have hZNe : Complex.I * (eta : ℂ) ≠ 0 := mul_ne_zero Complex.I_ne_zero hEtaC
  rw [div_eq_iff hZNe]
  have hProd : -Complex.I * (((1 / eta : ℝ) : ℂ)) * (Complex.I * (eta : ℂ)) =
      -(Complex.I * Complex.I) * (((1 / eta : ℝ) * eta : ℝ) : ℂ) := by
    rw [Complex.ofReal_mul]
    ring
  rw [hProd, Complex.I_mul_I, one_div_mul_cancel hEta]
  simp only [neg_neg, Complex.ofReal_one, mul_one]

/-- Headline Theorem 2 (Golterman-Shamir Ward-Takahashi Identity, Bare-Vertex Failure, and
    Imaginary-Frequency Spectral-Weight Separation between Luttinger Zero and Weyl Pole):
    1. Exact Luttinger zero `G(0) = 0`, inverse identity `G(p) G^{-1}(p) = 1` away from poles, and
       Mathlib `HasDerivAt` proof that `d G^{-1}(p) / dp = 1 + Delta^2 / p^2 = Gamma(p, p)`.
    2. Exact finite-momentum Ward-Takahashi identity `q * Gamma(p + q, p) = G^{-1}(p + q) - G^{-1}(p)`
       contrasted against the naive bare vertex `Gamma_bare = 1`, which violates the Ward identity
       at `q = 0` by `Delta^2 / p^2 > 0` and at finite `q != 0` by `q * Delta^2 / ((p + q) p) != 0`.
    3. Wick-rotated spectral audit at `z = i eta` (`eta > 0`, `Delta > 0`): `Re G(i eta) = 0`,
       `normSq(G(i eta)) = (eta / (eta^2 + Delta^2))^2`, vanishing low-frequency residue
       (`forall eps > 0, exists eta > 0, eta^2 / (eta^2 + Delta^2) < eps`), contrasted against the
       physical Weyl pole `G_0(z) = 1 / z` having unit residue `z * G_0(z) = 1` and squared
       magnitude ratio `(1 + (Delta / eta)^2)^2`. -/
theorem thm_cgl_golterman_shamir_ward_and_luttinger_zero_identity :
    (∀ Delta : ℝ, cglLuttingerPropR Delta 0 = 0 ∧ cglLuttingerPropC Delta 0 = 0) ∧
    (∀ Delta p : ℝ, p ≠ 0 → p ^ 2 - Delta ^ 2 ≠ 0 →
      cglLuttingerPropR Delta p * cglLuttingerInvProp Delta p = 1) ∧
    (∀ Delta p : ℝ, p ≠ 0 →
      HasDerivAt (cglLuttingerInvProp Delta) (1 + Delta ^ 2 / p ^ 2) p ∧
      cglWardVertex Delta p 0 = 1 + Delta ^ 2 / p ^ 2 ∧
      (Delta ≠ 0 → 0 < cglWardVertex Delta p 0 - 1)) ∧
    (∀ Delta p q : ℝ, p ≠ 0 → p + q ≠ 0 →
      q * cglWardVertex Delta p q =
        cglLuttingerInvProp Delta (p + q) - cglLuttingerInvProp Delta p ∧
      (cglLuttingerInvProp Delta (p + q) - cglLuttingerInvProp Delta p) - q * 1 =
        q * Delta ^ 2 / ((p + q) * p) ∧
      (Delta ≠ 0 → q ≠ 0 →
        (cglLuttingerInvProp Delta (p + q) - cglLuttingerInvProp Delta p) - q * 1 ≠ 0)) ∧
    (∀ Delta eta : ℝ, 0 < Delta → 0 < eta →
      (cglLuttingerPropC Delta (Complex.I * (eta : ℂ))).re = 0 ∧
      Complex.normSq (cglLuttingerPropC Delta (Complex.I * (eta : ℂ))) =
        (eta / (eta ^ 2 + Delta ^ 2)) ^ 2 ∧
      Complex.normSq ((Complex.I * (eta : ℂ)) *
          cglLuttingerPropC Delta (Complex.I * (eta : ℂ))) =
        (eta ^ 2 / (eta ^ 2 + Delta ^ 2)) ^ 2 ∧
      (Complex.I * (eta : ℂ)) * cglWeylPropC (Complex.I * (eta : ℂ)) = 1 ∧
      Complex.normSq (cglWeylPropC (Complex.I * (eta : ℂ))) /
        Complex.normSq (cglLuttingerPropC Delta (Complex.I * (eta : ℂ))) =
        (1 + (Delta / eta) ^ 2) ^ 2) ∧
    (∀ Delta eps : ℝ, 0 < Delta → 0 < eps →
      ∃ eta : ℝ, 0 < eta ∧ eta ^ 2 / (eta ^ 2 + Delta ^ 2) < eps) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro Delta
    unfold cglLuttingerPropR cglLuttingerPropC
    simp only [zero_div, and_self]
  · intro Delta p hp hDen
    unfold cglLuttingerPropR cglLuttingerInvProp cglLuttingerSelfEnergy
    have hInvEq : p - Delta ^ 2 / p = (p ^ 2 - Delta ^ 2) / p := by
      rw [eq_div_iff hp, sub_mul, div_mul_cancel₀ _ hp]
      ring
    rw [hInvEq, div_mul_div_comm, mul_comm p (p ^ 2 - Delta ^ 2),
      div_self (mul_ne_zero hDen hp)]
  · intro Delta p hp
    have hW0 : cglWardVertex Delta p 0 = 1 + Delta ^ 2 / p ^ 2 := by
      unfold cglWardVertex
      rw [add_zero, ← sq]
    refine ⟨cgl_invProp_hasDerivAt Delta p hp, hW0, ?_⟩
    intro hD
    rw [hW0]
    have hPos : 0 < Delta ^ 2 / p ^ 2 := div_pos (sq_pos_of_ne_zero hD) (sq_pos_of_ne_zero hp)
    linarith
  · intro Delta p q hp hpq
    have hProdNe : (p + q) * p ≠ 0 := mul_ne_zero hpq hp
    have hFracEq : q * (Delta ^ 2 / ((p + q) * p)) = Delta ^ 2 / p - Delta ^ 2 / (p + q) := by
      have hMul : (q * (Delta ^ 2 / ((p + q) * p))) * ((p + q) * p) =
          (Delta ^ 2 / p - Delta ^ 2 / (p + q)) * ((p + q) * p) := by
        rw [mul_assoc, div_mul_cancel₀ _ hProdNe, sub_mul]
        have h1 : Delta ^ 2 / p * ((p + q) * p) = Delta ^ 2 * (p + q) := by
          rw [mul_comm (p + q) p, ← mul_assoc, div_mul_cancel₀ _ hp]
        have h2 : Delta ^ 2 / (p + q) * ((p + q) * p) = Delta ^ 2 * p := by
          rw [← mul_assoc, div_mul_cancel₀ _ hpq]
        rw [h1, h2]
        ring
      exact mul_right_cancel₀ hProdNe hMul
    have hWard : q * cglWardVertex Delta p q =
        cglLuttingerInvProp Delta (p + q) - cglLuttingerInvProp Delta p := by
      unfold cglWardVertex cglLuttingerInvProp cglLuttingerSelfEnergy
      rw [mul_add, mul_one, hFracEq]
      ring
    have hDiff : (cglLuttingerInvProp Delta (p + q) - cglLuttingerInvProp Delta p) - q * 1 =
        q * Delta ^ 2 / ((p + q) * p) := by
      rw [← hWard]
      unfold cglWardVertex
      ring
    refine ⟨hWard, hDiff, ?_⟩
    intro hD hq
    rw [hDiff]
    exact div_ne_zero (mul_ne_zero hq (pow_ne_zero 2 hD)) hProdNe
  · intro Delta eta hD hEta
    have hDenPos : 0 < eta ^ 2 + Delta ^ 2 := by positivity
    have hDenNe : eta ^ 2 + Delta ^ 2 ≠ 0 := ne_of_gt hDenPos
    have hEtaNe : eta ≠ 0 := ne_of_gt hEta
    have hEval := cgl_luttinger_imag_eval Delta eta
    have hWeylEval := cgl_weyl_imag_eval eta hEtaNe
    have hEtaC : (eta : ℂ) ≠ 0 := Complex.ofReal_ne_zero.mpr hEtaNe
    have hZNe : Complex.I * (eta : ℂ) ≠ 0 := mul_ne_zero Complex.I_ne_zero hEtaC
    have hRe0 : (cglLuttingerPropC Delta (Complex.I * (eta : ℂ))).re = 0 := by
      rw [hEval, Complex.mul_re, Complex.neg_re, Complex.neg_im, Complex.I_re, Complex.I_im,
        Complex.ofReal_re, Complex.ofReal_im]
      ring
    have hImL : (cglLuttingerPropC Delta (Complex.I * (eta : ℂ))).im =
        -(eta / (eta ^ 2 + Delta ^ 2)) := by
      rw [hEval, Complex.mul_im, Complex.neg_re, Complex.neg_im, Complex.I_re, Complex.I_im,
        Complex.ofReal_re, Complex.ofReal_im]
      ring
    have hNormL : Complex.normSq (cglLuttingerPropC Delta (Complex.I * (eta : ℂ))) =
        (eta / (eta ^ 2 + Delta ^ 2)) ^ 2 := by
      rw [Complex.normSq_apply, hRe0, hImL]
      ring
    have hResVal : (Complex.I * (eta : ℂ)) * cglLuttingerPropC Delta (Complex.I * (eta : ℂ)) =
        ((eta ^ 2 / (eta ^ 2 + Delta ^ 2) : ℝ) : ℂ) := by
      rw [hEval]
      have hStep : (Complex.I * (eta : ℂ)) * (-Complex.I * (((eta / (eta ^ 2 + Delta ^ 2) : ℝ) : ℂ))) =
          -(Complex.I * Complex.I) * (((eta * (eta / (eta ^ 2 + Delta ^ 2)) : ℝ) : ℂ)) := by
        rw [Complex.ofReal_mul]
        ring
      rw [hStep, Complex.I_mul_I, neg_neg, one_mul]
      congr 1
      ring
    have hResL : Complex.normSq ((Complex.I * (eta : ℂ)) *
        cglLuttingerPropC Delta (Complex.I * (eta : ℂ))) =
        (eta ^ 2 / (eta ^ 2 + Delta ^ 2)) ^ 2 := by
      rw [hResVal, Complex.normSq_apply, Complex.ofReal_re, Complex.ofReal_im]
      ring
    have hWeylRes : (Complex.I * (eta : ℂ)) * cglWeylPropC (Complex.I * (eta : ℂ)) = 1 := by
      unfold cglWeylPropC
      rw [mul_comm]
      exact one_div_mul_cancel hZNe
    have hReW : (cglWeylPropC (Complex.I * (eta : ℂ))).re = 0 := by
      rw [hWeylEval, Complex.mul_re, Complex.neg_re, Complex.neg_im, Complex.I_re, Complex.I_im,
        Complex.ofReal_re, Complex.ofReal_im]
      ring
    have hImW : (cglWeylPropC (Complex.I * (eta : ℂ))).im = -(1 / eta) := by
      rw [hWeylEval, Complex.mul_im, Complex.neg_re, Complex.neg_im, Complex.I_re, Complex.I_im,
        Complex.ofReal_re, Complex.ofReal_im]
      ring
    have hNormW : Complex.normSq (cglWeylPropC (Complex.I * (eta : ℂ))) = (1 / eta) ^ 2 := by
      rw [Complex.normSq_apply, hReW, hImW]
      ring
    have hRatio : Complex.normSq (cglWeylPropC (Complex.I * (eta : ℂ))) /
        Complex.normSq (cglLuttingerPropC Delta (Complex.I * (eta : ℂ))) =
        (1 + (Delta / eta) ^ 2) ^ 2 := by
      rw [hNormW, hNormL, ← div_pow]
      congr 1
      have hSumEq : 1 + (Delta / eta) ^ 2 = (eta ^ 2 + Delta ^ 2) / eta ^ 2 := by
        rw [div_pow, add_div, div_self (pow_ne_zero 2 hEtaNe)]
      rw [hSumEq, div_eq_iff (div_ne_zero hEtaNe hDenNe), div_mul_div_comm,
        div_eq_div_iff hEtaNe (mul_ne_zero (pow_ne_zero 2 hEtaNe) hDenNe)]
      ring
    exact ⟨hRe0, hNormL, hResL, hWeylRes, hRatio⟩
  · intro Delta eps hD hEps
    obtain ⟨N, hNPos, hNlt⟩ := Vibe.Base.RealAnalysis.archimedean_inv_lt eps hEps
    have hNRealPos : (0 : ℝ) < (N : ℝ) := Nat.cast_pos.mpr hNPos
    let eta : ℝ := Delta / ((N : ℝ) + 1)
    have hN1Pos : (0 : ℝ) < (N : ℝ) + 1 := by linarith
    have hEtaPos : 0 < eta := div_pos hD hN1Pos
    refine ⟨eta, hEtaPos, ?_⟩
    have hRatioEq : eta / Delta = 1 / ((N : ℝ) + 1) := by
      dsimp only [eta]
      rw [div_div, mul_comm ((N : ℝ) + 1) Delta, ← div_div, div_self (ne_of_gt hD)]
    have hInvLt : 1 / ((N : ℝ) + 1) < 1 / (N : ℝ) := by
      rw [div_lt_div_iff₀ hN1Pos hNRealPos]
      linarith
    have hRatioLtEps : eta / Delta < eps := by
      rw [hRatioEq]
      exact lt_trans hInvLt hNlt
    have hRatioLt1 : eta / Delta < 1 := by
      rw [hRatioEq, div_lt_one hN1Pos]
      linarith
    have hRatioPos : 0 < eta / Delta := div_pos hEtaPos hD
    have hDenPos : 0 < eta ^ 2 + Delta ^ 2 := by positivity
    have hLe1 : eta ^ 2 / (eta ^ 2 + Delta ^ 2) ≤ eta ^ 2 / Delta ^ 2 := by
      rw [div_le_div_iff₀ hDenPos (sq_pos_of_pos hD)]
      nlinarith [sq_nonneg eta]
    have hSqEq : eta ^ 2 / Delta ^ 2 = (eta / Delta) * (eta / Delta) := by ring
    have hLt2 : eta ^ 2 / Delta ^ 2 < eta / Delta := by
      rw [hSqEq]
      nlinarith
    linarith

/-! ## Section 3: Discrete 5D Kaplan-Shamir Asymmetric Chiral Gauge Overlap Profile -/

/-- Left-handed physical-wall domain-wall zero-mode amplitude `phi_L(s) = r^s * phi0`. -/
def cglDwPhiL (r phi0 : ℝ) (s : ℕ) : ℝ :=
  r ^ s * phi0

/-- Right-handed mirror-wall domain-wall zero-mode amplitude `phi_R(s) = r^(L - 1 - s) * phi0`. -/
def cglDwPhiR (r phi0 : ℝ) (L s : ℕ) : ℝ :=
  r ^ (L - 1 - s) * phi0

/-- Physical-wall (`s = 0`) localized gauge coupling overlap `g0 * |phi_L(0)|^2`. -/
def cglWallGaugeWeightL (g0 r phi0 : ℝ) : ℝ :=
  g0 * (cglDwPhiL r phi0 0) ^ 2

/-- Mirror-mode gauge coupling overlap at physical wall `s = 0`: `g0 * |phi_R(0)|^2`. -/
def cglWallGaugeWeightR (g0 r phi0 : ℝ) (L : ℕ) : ℝ :=
  g0 * (cglDwPhiR r phi0 L 0) ^ 2

/-- Physical half-slab (`0 <= s < h`, total `L = 2 h`) left-mode gauge overlap weight. -/
def cglHalfSlabWeightL (g0 r phi0 : ℝ) (h : ℕ) : ℝ :=
  ∑ s ∈ Finset.range h, g0 * (cglDwPhiL r phi0 s) ^ 2

/-- Physical half-slab (`0 <= s < h`, total `L = 2 h`) mirror right-mode gauge overlap weight. -/
def cglHalfSlabWeightR (g0 r phi0 : ℝ) (h : ℕ) : ℝ :=
  ∑ s ∈ Finset.range h, g0 * (cglDwPhiR r phi0 (2 * h) s) ^ 2

/-- Asymptotic finite-`L_s` Kaplan-Shamir residual wall-mixing mass `(1 - r^2) * r^L`. -/
def cglDwResidualMass (r : ℝ) (L : ℕ) : ℝ :=
  (1 - r ^ 2) * r ^ L

private theorem cgl_sum_range_pow_eq (q : ℝ) :
    ∀ n : ℕ, (∑ s ∈ Finset.range n, q ^ s) = Vibe.Base.RealAnalysis.geomPartialSumReal q n
  | 0 => by rw [Finset.sum_range_zero]; rfl
  | n + 1 => by rw [Finset.sum_range_succ, cgl_sum_range_pow_eq q n]; rfl

private theorem cgl_sum_range_pow_rev (q : ℝ) :
    ∀ n : ℕ, (∑ s ∈ Finset.range n, q ^ (n - 1 - s)) =
      Vibe.Base.RealAnalysis.geomPartialSumReal q n
  | 0 => by rw [Finset.sum_range_zero]; rfl
  | n + 1 => by
      rw [Finset.sum_range_succ]
      have hLast : n + 1 - 1 - n = 0 := by omega
      rw [hLast, pow_zero]
      have hTerms : (∑ s ∈ Finset.range n, q ^ (n + 1 - 1 - s)) =
          q * (∑ s ∈ Finset.range n, q ^ (n - 1 - s)) := by
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun s hs => ?_
        have hsn : s < n := Finset.mem_range.mp hs
        have hExp : n + 1 - 1 - s = (n - 1 - s) + 1 := by omega
        rw [hExp, pow_succ, mul_comm]
      rw [hTerms, cgl_sum_range_pow_rev q n, add_comm, ← cgl_sum_range_pow_eq q n,
        Vibe.Base.RealAnalysis.geom_sum_step, cgl_sum_range_pow_eq q (n + 1)]

/-- Exact finite-wall squared norm `||phi||_{L_s}^2 = phi_0^2 * sum_{s=0}^{L_s-1} (r^2)^s` of a
    Kaplan-Shamir domain-wall chiral zero mode. -/
def cglDwNormSq (r phi0 : ℝ) (L : ℕ) : ℝ :=
  phi0 ^ 2 * Vibe.Base.RealAnalysis.geomPartialSumReal (r ^ 2) L

private theorem cgl_dwNormSq_pos (r phi0 : ℝ) (h : ℕ) (hr0 : 0 < r) (hphi : phi0 ≠ 0) (hh : 0 < h) :
    0 < cglDwNormSq r phi0 h := by
  unfold cglDwNormSq
  rw [← cgl_sum_range_pow_eq (r ^ 2) h]
  have hPhiSqPos : 0 < phi0 ^ 2 := sq_pos_of_ne_zero hphi
  have hSumPos : 0 < ∑ s ∈ Finset.range h, (r ^ 2) ^ s :=
    Finset.sum_pos (fun s _ => pow_pos (sq_pos_of_pos hr0) s) ⟨0, Finset.mem_range.mpr hh⟩
  exact mul_pos hPhiSqPos hSumPos

private theorem cgl_halfSlabWeightL_eq (g0 r phi0 : ℝ) (h : ℕ) :
    cglHalfSlabWeightL g0 r phi0 h =
      g0 * cglDwNormSq r phi0 h := by
  unfold cglHalfSlabWeightL cglDwPhiL cglDwNormSq
  rw [← cgl_sum_range_pow_eq (r ^ 2) h, Finset.mul_sum, Finset.mul_sum]
  refine Finset.sum_congr rfl fun s _ => ?_
  have hPow : (r ^ s) ^ 2 = (r ^ 2) ^ s := by
    rw [← pow_mul, mul_comm, pow_mul]
  rw [mul_pow, hPow]
  ring

private theorem cgl_halfSlabWeightR_eq (g0 r phi0 : ℝ) (h : ℕ) :
    cglHalfSlabWeightR g0 r phi0 h =
      (r ^ 2) ^ h * cglHalfSlabWeightL g0 r phi0 h := by
  rw [cgl_halfSlabWeightL_eq]
  unfold cglHalfSlabWeightR cglDwPhiR cglDwNormSq
  rw [← cgl_sum_range_pow_rev (r ^ 2) h, Finset.mul_sum, Finset.mul_sum, Finset.mul_sum]
  refine Finset.sum_congr rfl fun s hs => ?_
  have hsh : s < h := Finset.mem_range.mp hs
  have hExp : 2 * h - 1 - s = h + (h - 1 - s) := by omega
  rw [hExp, pow_add, mul_pow, mul_pow]
  have hP1 : (r ^ h) ^ 2 = (r ^ 2) ^ h := by rw [← pow_mul, mul_comm, pow_mul]
  have hP2 : (r ^ (h - 1 - s)) ^ 2 = (r ^ 2) ^ (h - 1 - s) := by
    rw [← pow_mul, mul_comm, pow_mul]
  rw [hP1, hP2]
  ring

/-- Headline Theorem 3 (Discrete 5D Kaplan-Shamir Asymmetric Chiral Gauge Overlap Ratio and
    Mirror-Wall SMG Residual-Mass Decoupling):
    1. For wall-0 localized chiral gauging (`g(0) = g0 > 0`), the exact physical-to-mirror gauge
       overlap ratio equals `1 / r^{2(L-1)}` for every `0 < r < 1`, `phi0 != 0`, and `L >= 1`.
    2. For physical half-slab chiral gauging (`0 <= s < h` on `L = 2 h`, `h >= 1`), the exact
       left-to-right gauge overlap ratio equals `1 / r^{2 h} = 1 / r^L`, strictly growing
       exponentially as `h` increases.
    3. Under mirror-wall SMG gap `Delta_mir > 0`, the residual wall mixing satisfies
       `0 < m_res(r, L) < r^L`, the seesaw physical-wall mass shift satisfies
       `m_res(r, L)^2 / Delta_mir < r^{2 L} / Delta_mir`, and at `r = 2/5, L = 14` the mixing is
       below `10^{-5}` while the half-slab chiral coupling suppression exceeds `300,000x`. -/
theorem thm_cgl_chiral_dw_left_right_asymmetric_gauge_profile :
    (∀ (g0 r phi0 : ℝ) (L : ℕ),
      0 < g0 → 0 < r → r < 1 → phi0 ≠ 0 → 1 ≤ L →
      0 < cglWallGaugeWeightR g0 r phi0 L ∧
      cglWallGaugeWeightL g0 r phi0 / cglWallGaugeWeightR g0 r phi0 L =
        1 / r ^ (2 * (L - 1))) ∧
    (∀ (g0 r phi0 : ℝ) (h : ℕ),
      0 < g0 → 0 < r → r < 1 → phi0 ≠ 0 → 0 < h →
      0 < cglHalfSlabWeightL g0 r phi0 h ∧
      0 < cglHalfSlabWeightR g0 r phi0 h ∧
      cglHalfSlabWeightL g0 r phi0 h / cglHalfSlabWeightR g0 r phi0 h =
        1 / r ^ (2 * h)) ∧
    (∀ (r : ℝ) (L1 L2 : ℕ),
      0 < r → r < 1 → L1 < L2 →
      1 / r ^ (2 * L1) < 1 / r ^ (2 * L2)) ∧
    (∀ (r DeltaMir : ℝ) (L : ℕ),
      0 < r → r < 1 → 0 < DeltaMir →
      0 < cglDwResidualMass r L ∧
      cglDwResidualMass r L < r ^ L ∧
      cglDwResidualMass r L ^ 2 / DeltaMir < r ^ (2 * L) / DeltaMir) ∧
    ((2 / 5 : ℝ) ^ 14 < (1 / 100000 : ℝ) ∧
      (300000 : ℝ) < 1 / (2 / 5 : ℝ) ^ 14) := by
  refine ⟨?_, ?_, ?_, ?_, by norm_num, by norm_num⟩
  · intro g0 r phi0 L hg0 hr0 _hr1 hphi _hL
    unfold cglWallGaugeWeightL cglWallGaugeWeightR cglDwPhiL cglDwPhiR
    have hSub : L - 1 - 0 = L - 1 := by omega
    rw [hSub, pow_zero, one_mul, mul_pow]
    have hPowEq : (r ^ (L - 1)) ^ 2 = r ^ (2 * (L - 1)) := by
      rw [← pow_mul, mul_comm]
    rw [hPowEq]
    have hPhiSqPos : 0 < phi0 ^ 2 := sq_pos_of_ne_zero hphi
    have hRpowPos : 0 < r ^ (2 * (L - 1)) := pow_pos hr0 (2 * (L - 1))
    have hRPos : 0 < g0 * (r ^ (2 * (L - 1)) * phi0 ^ 2) :=
      mul_pos hg0 (mul_pos hRpowPos hPhiSqPos)
    refine ⟨hRPos, ?_⟩
    rw [div_eq_div_iff (ne_of_gt hRPos) (ne_of_gt hRpowPos)]
    ring
  · intro g0 r phi0 h hg0 hr0 _hr1 hphi hh
    have hNormPos : 0 < cglDwNormSq r phi0 h :=
      cgl_dwNormSq_pos r phi0 h hr0 hphi hh
    have hWLPos : 0 < cglHalfSlabWeightL g0 r phi0 h := by
      rw [cgl_halfSlabWeightL_eq]
      exact mul_pos hg0 hNormPos
    have hR2hPos : 0 < (r ^ 2) ^ h := pow_pos (sq_pos_of_pos hr0) h
    have hWRPos : 0 < cglHalfSlabWeightR g0 r phi0 h := by
      rw [cgl_halfSlabWeightR_eq]
      exact mul_pos hR2hPos hWLPos
    refine ⟨hWLPos, hWRPos, ?_⟩
    rw [cgl_halfSlabWeightR_eq]
    have hPowEq : (r ^ 2) ^ h = r ^ (2 * h) := by rw [← pow_mul]
    rw [hPowEq]
    have hPowPos : 0 < r ^ (2 * h) := pow_pos hr0 (2 * h)
    rw [div_eq_div_iff (ne_of_gt (mul_pos hPowPos hWLPos)) (ne_of_gt hPowPos)]
    ring
  · intro r L1 L2 hr0 hr1 hLt
    have h2Lt : 2 * L1 < 2 * L2 := by omega
    have hPowLt : r ^ (2 * L2) < r ^ (2 * L1) :=
      Vibe.Base.LA.pow_lt_pow_of_lt_one_real hr0 hr1 h2Lt
    have hP1 : 0 < r ^ (2 * L1) := pow_pos hr0 (2 * L1)
    have hP2 : 0 < r ^ (2 * L2) := pow_pos hr0 (2 * L2)
    rw [div_lt_div_iff₀ hP1 hP2]
    linarith
  · intro r DeltaMir L hr0 hr1 hD
    unfold cglDwResidualMass
    have h1mr2 : 0 < 1 - r ^ 2 := by nlinarith
    have hr2Pos : 0 < r ^ 2 := sq_pos_of_pos hr0
    have hPowPos : 0 < r ^ L := pow_pos hr0 L
    have hMresPos : 0 < (1 - r ^ 2) * r ^ L := mul_pos h1mr2 hPowPos
    have hMresLt : (1 - r ^ 2) * r ^ L < r ^ L := by nlinarith
    refine ⟨hMresPos, hMresLt, ?_⟩
    have hSqLt : ((1 - r ^ 2) * r ^ L) ^ 2 < (r ^ L) ^ 2 := by nlinarith
    have hPow2 : (r ^ L) ^ 2 = r ^ (2 * L) := by rw [← pow_mul, mul_comm]
    rw [hPow2] at hSqLt
    exact div_lt_div_of_pos_right hSqLt hD

/-! ## Section 4: Non-Perturbative `W(F_4)` Symmetry Forces Isotropic Self-Energy & Speed Equality -/

/-- Sign flip of coordinate `a : Fin 4` in `R^4`. -/
def cglFlip (a : Fin 4) (k : Fin 4 → ℝ) : Fin 4 → ℝ :=
  fun i => if i = a then -k i else k i

/-- Transposition of coordinates `a, b : Fin 4` in `R^4`. -/
def cglSwap (a b : Fin 4) (k : Fin 4 → ℝ) : Fin 4 → ℝ :=
  fun i => if i = a then k b else if i = b then k a else k i

/-- Symmetric `D_4` Walsh-Hadamard reflection `H_4` (short `F_4` root reflection generating
    `W(F_4)` together with hyperoctahedral `W(B_4)`). -/
noncomputable def cglHadamard4 (k : Fin 4 → ℝ) : Fin 4 → ℝ :=
  fun mu =>
    match mu.val with
    | 0 => (k 0 + k 1 + k 2 + k 3) / 2
    | 1 => (k 0 + k 1 - k 2 - k 3) / 2
    | 2 => (k 0 - k 1 + k 2 - k 3) / 2
    | _ => (k 0 - k 1 - k 2 + k 3) / 2

/-- Standard basis vector `e_a` in `R^4`. -/
def cglBasisVec (a : Fin 4) : Fin 4 → ℝ :=
  fun i => if i = a then 1 else 0

/-- Pair sum vector `e_a + e_b` in `R^4`. -/
def cglPairVec (a b : Fin 4) : Fin 4 → ℝ :=
  fun i => (if i = a then 1 else 0) + (if i = b then 1 else 0)

/-- Exact involution on the `24` `D_4` roots `Vibe.Base.D4.root24` induced by `H_4`. -/
def cglHadamardRoot24Perm (r : Fin 24) : Fin 24 :=
  match r.val with
  | 1  => ⟨20, by decide⟩
  | 2  => ⟨23, by decide⟩
  | 5  => ⟨16, by decide⟩
  | 6  => ⟨19, by decide⟩
  | 9  => ⟨12, by decide⟩
  | 10 => ⟨15, by decide⟩
  | 12 => ⟨9, by decide⟩
  | 15 => ⟨10, by decide⟩
  | 16 => ⟨5, by decide⟩
  | 19 => ⟨6, by decide⟩
  | 20 => ⟨1, by decide⟩
  | 23 => ⟨2, by decide⟩
  | _  => r

/-- Hyperoctahedral `W(B_4)` invariance predicate on real functions `R^4 -> R`. -/
def cglWB4Inv (f : (Fin 4 → ℝ) → ℝ) : Prop :=
  (∀ (a : Fin 4) (v : Fin 4 → ℝ), f (cglFlip a v) = f v) ∧
  (∀ (a b : Fin 4) (v : Fin 4 → ℝ), f (cglSwap a b v) = f v)

/-- Full `W(F_4)` invariance predicate (`W(B_4)` plus the `D_4` Hadamard reflection `H_4`). -/
def cglWF4Inv (f : (Fin 4 → ℝ) → ℝ) : Prop :=
  cglWB4Inv f ∧ (∀ v : Fin 4 → ℝ, f (cglHadamard4 v) = f v)

/-- General homogeneous quadratic polynomial `T_2(v) = sum_{mu, nu} Q_{mu nu} v_mu v_nu`. -/
def cglPoly2 (Q : Fin 4 → Fin 4 → ℝ) (v : Fin 4 → ℝ) : ℝ :=
  ∑ mu : Fin 4, ∑ nu : Fin 4, Q mu nu * (v mu * v nu)

/-- General homogeneous quartic polynomial `T_4(v) = sum T_{mu nu rho sigma} v_mu v_nu v_rho v_sigma`. -/
def cglPoly4 (T : Fin 4 → Fin 4 → Fin 4 → Fin 4 → ℝ) (v : Fin 4 → ℝ) : ℝ :=
  ∑ mu : Fin 4, ∑ nu : Fin 4, ∑ rho : Fin 4, ∑ sig : Fin 4,
    T mu nu rho sig * (v mu * v nu * v rho * v sig)

/-- Local 4th-order radial Taylor expansion of an arbitrary real function `f : (Fin 4 -> R) -> R`
    around `0` with `O(|t|^6)` remainder. -/
def cglHasTaylor4 (f : (Fin 4 → ℝ) → ℝ) (f0 : ℝ) (Q : Fin 4 → Fin 4 → ℝ)
    (T : Fin 4 → Fin 4 → Fin 4 → Fin 4 → ℝ) : Prop :=
  ∀ v : Fin 4 → ℝ, ∃ C : ℝ, 0 ≤ C ∧ ∀ t : ℝ, |t| ≤ 1 →
    |f (t • v) - (f0 + cglPoly2 Q (t • v) + cglPoly4 T (t • v))| ≤ C * |t| ^ 6

/-- Explicit Collins `O_h` foliation-breaking quadratic kinetic form `c_0 v_0^2 + c_1 |v_s|^2`
    invariant under spatial `O_h` and time reflection while breaking time-space swap `0 <-> 1`. -/
def cglCollinsQuad (c0 c1 : ℝ) (v : Fin 4 → ℝ) : ℝ :=
  c0 * v 0 ^ 2 + c1 * (v 1 ^ 2 + v 2 ^ 2 + v 3 ^ 2)

private def cglTwoHadamardZ (v : Fin 4 → ℤ) (mu : Fin 4) : ℤ :=
  match mu.val with
  | 0 => v 0 + v 1 + v 2 + v 3
  | 1 => v 0 + v 1 - v 2 - v 3
  | 2 => v 0 - v 1 + v 2 - v 3
  | _ => v 0 - v 1 - v 2 + v 3

private theorem cgl_hadamard_root24_Z :
    (∀ r : Fin 24, cglHadamardRoot24Perm (cglHadamardRoot24Perm r) = r) ∧
    (∀ (r : Fin 24) (mu : Fin 4),
      cglTwoHadamardZ (Vibe.Base.D4.root24 r) mu =
        2 * Vibe.Base.D4.root24 (cglHadamardRoot24Perm r) mu) := by
  decide

private theorem cgl_root24_dot_hadamard4 (r : Fin 24) (k : Fin 4 → ℝ) :
    (∑ mu : Fin 4, (Vibe.Base.D4.root24 r mu : ℝ) * cglHadamard4 k mu) =
      ∑ mu : Fin 4, (Vibe.Base.D4.root24 (cglHadamardRoot24Perm r) mu : ℝ) * k mu := by
  rw [Fin.sum_univ_four, Fin.sum_univ_four]
  have h0 : (Vibe.Base.D4.root24 r 0 : ℝ) + (Vibe.Base.D4.root24 r 1 : ℝ) +
      (Vibe.Base.D4.root24 r 2 : ℝ) + (Vibe.Base.D4.root24 r 3 : ℝ) =
      2 * (Vibe.Base.D4.root24 (cglHadamardRoot24Perm r) 0 : ℝ) := by
    have hz : Vibe.Base.D4.root24 r 0 + Vibe.Base.D4.root24 r 1 +
        Vibe.Base.D4.root24 r 2 + Vibe.Base.D4.root24 r 3 =
        2 * Vibe.Base.D4.root24 (cglHadamardRoot24Perm r) 0 := cgl_hadamard_root24_Z.2 r 0
    have hCast := congrArg (Int.cast : ℤ → ℝ) hz
    simpa only [Int.cast_add, Int.cast_mul, Int.cast_ofNat] using hCast
  have h1 : (Vibe.Base.D4.root24 r 0 : ℝ) + (Vibe.Base.D4.root24 r 1 : ℝ) -
      (Vibe.Base.D4.root24 r 2 : ℝ) - (Vibe.Base.D4.root24 r 3 : ℝ) =
      2 * (Vibe.Base.D4.root24 (cglHadamardRoot24Perm r) 1 : ℝ) := by
    have hz : Vibe.Base.D4.root24 r 0 + Vibe.Base.D4.root24 r 1 -
        Vibe.Base.D4.root24 r 2 - Vibe.Base.D4.root24 r 3 =
        2 * Vibe.Base.D4.root24 (cglHadamardRoot24Perm r) 1 := cgl_hadamard_root24_Z.2 r 1
    have hCast := congrArg (Int.cast : ℤ → ℝ) hz
    simpa only [Int.cast_add, Int.cast_sub, Int.cast_mul, Int.cast_ofNat] using hCast
  have h2 : (Vibe.Base.D4.root24 r 0 : ℝ) - (Vibe.Base.D4.root24 r 1 : ℝ) +
      (Vibe.Base.D4.root24 r 2 : ℝ) - (Vibe.Base.D4.root24 r 3 : ℝ) =
      2 * (Vibe.Base.D4.root24 (cglHadamardRoot24Perm r) 2 : ℝ) := by
    have hz : Vibe.Base.D4.root24 r 0 - Vibe.Base.D4.root24 r 1 +
        Vibe.Base.D4.root24 r 2 - Vibe.Base.D4.root24 r 3 =
        2 * Vibe.Base.D4.root24 (cglHadamardRoot24Perm r) 2 := cgl_hadamard_root24_Z.2 r 2
    have hCast := congrArg (Int.cast : ℤ → ℝ) hz
    simpa only [Int.cast_add, Int.cast_sub, Int.cast_mul, Int.cast_ofNat] using hCast
  have h3 : (Vibe.Base.D4.root24 r 0 : ℝ) - (Vibe.Base.D4.root24 r 1 : ℝ) -
      (Vibe.Base.D4.root24 r 2 : ℝ) + (Vibe.Base.D4.root24 r 3 : ℝ) =
      2 * (Vibe.Base.D4.root24 (cglHadamardRoot24Perm r) 3 : ℝ) := by
    have hz : Vibe.Base.D4.root24 r 0 - Vibe.Base.D4.root24 r 1 -
        Vibe.Base.D4.root24 r 2 + Vibe.Base.D4.root24 r 3 =
        2 * Vibe.Base.D4.root24 (cglHadamardRoot24Perm r) 3 := cgl_hadamard_root24_Z.2 r 3
    have hCast := congrArg (Int.cast : ℤ → ℝ) hz
    simpa only [Int.cast_add, Int.cast_sub, Int.cast_mul, Int.cast_ofNat] using hCast
  change (Vibe.Base.D4.root24 r 0 : ℝ) * ((k 0 + k 1 + k 2 + k 3) / 2) +
      (Vibe.Base.D4.root24 r 1 : ℝ) * ((k 0 + k 1 - k 2 - k 3) / 2) +
      (Vibe.Base.D4.root24 r 2 : ℝ) * ((k 0 - k 1 + k 2 - k 3) / 2) +
      (Vibe.Base.D4.root24 r 3 : ℝ) * ((k 0 - k 1 - k 2 + k 3) / 2) = _
  linear_combination (k 0 / 2) * h0 + (k 1 / 2) * h1 + (k 2 / 2) * h2 + (k 3 / 2) * h3

private theorem cgl_zero_of_abs_le_mul_sq (x K : ℝ) (hK : 0 ≤ K)
    (hB : ∀ t : ℝ, 0 < t → t ≤ 1 → |x| ≤ K * t ^ 2) : x = 0 := by
  by_contra hNe
  have hxPos : 0 < |x| := abs_pos.mpr hNe
  have hK1Pos : 0 < K + 1 := by linarith
  have hEpsPos : 0 < |x| / (K + 1) := div_pos hxPos hK1Pos
  obtain ⟨N, hNPos, hNlt⟩ := Vibe.Base.RealAnalysis.archimedean_inv_lt (|x| / (K + 1)) hEpsPos
  have hNRealPos : (0 : ℝ) < (N : ℝ) := Nat.cast_pos.mpr hNPos
  let t : ℝ := 1 / ((N : ℝ) + 1)
  have hN1Pos : (0 : ℝ) < (N : ℝ) + 1 := by linarith
  have htPos : 0 < t := div_pos one_pos hN1Pos
  have htLe1 : t ≤ 1 := by
    dsimp only [t]
    rw [div_le_one hN1Pos]
    linarith
  have htLt : t < 1 / (N : ℝ) := by
    dsimp only [t]
    rw [div_lt_div_iff₀ hN1Pos hNRealPos]
    linarith
  have htSmall : t < |x| / (K + 1) := lt_trans htLt hNlt
  have hBound := hB t htPos htLe1
  have htSqLe : t ^ 2 ≤ t := by nlinarith
  have hK1t : (K + 1) * t < |x| := by
    rwa [lt_div_iff₀ hK1Pos, mul_comm] at htSmall
  nlinarith

private theorem cgl_taylor_unique_24 (d2 d4 M : ℝ) (hM : 0 ≤ M)
    (hB : ∀ t : ℝ, |t| ≤ 1 → |d2 * t ^ 2 + d4 * t ^ 4| ≤ M * |t| ^ 6) :
    d2 = 0 ∧ d4 = 0 := by
  have hd2 : d2 = 0 := by
    apply cgl_zero_of_abs_le_mul_sq d2 (M + |d4|) (add_nonneg hM (abs_nonneg d4))
    intro t ht0 ht1
    have hAbsT : |t| = t := abs_of_pos ht0
    have h1 := hB t (by rw [hAbsT]; exact ht1)
    rw [hAbsT] at h1
    have hTri : |d2 * t ^ 2| ≤ |d2 * t ^ 2 + d4 * t ^ 4| + |d4 * t ^ 4| := by
      have hEq : d2 * t ^ 2 = (d2 * t ^ 2 + d4 * t ^ 4) + (-(d4 * t ^ 4)) := by ring
      calc |d2 * t ^ 2|
          = |(d2 * t ^ 2 + d4 * t ^ 4) + (-(d4 * t ^ 4))| := congrArg abs hEq
        _ ≤ |d2 * t ^ 2 + d4 * t ^ 4| + |-(d4 * t ^ 4)| := abs_add_le _ _
        _ = |d2 * t ^ 2 + d4 * t ^ 4| + |d4 * t ^ 4| := by rw [abs_neg]
    have ht2Pos : 0 < t ^ 2 := sq_pos_of_pos ht0
    have ht4Pos : 0 < t ^ 4 := pow_pos ht0 4
    rw [abs_mul, abs_of_pos ht2Pos] at hTri
    rw [abs_mul, abs_of_pos ht4Pos] at hTri
    have ht2Le1 : t ^ 2 ≤ 1 := by nlinarith
    have ht6Le : t ^ 6 ≤ t ^ 4 := by
      have hFact : t ^ 4 - t ^ 6 = t ^ 4 * (1 - t ^ 2) := by ring
      have hNonneg : 0 ≤ t ^ 4 * (1 - t ^ 2) := mul_nonneg (le_of_lt ht4Pos) (by linarith)
      linarith
    have hMul : |d2| * t ^ 2 ≤ ((M + |d4|) * t ^ 2) * t ^ 2 := by
      have hMt6 : M * t ^ 6 ≤ M * t ^ 4 := mul_le_mul_of_nonneg_left ht6Le hM
      have hRhs : ((M + |d4|) * t ^ 2) * t ^ 2 = M * t ^ 4 + |d4| * t ^ 4 := by ring
      linarith
    exact le_of_mul_le_mul_right hMul ht2Pos
  refine ⟨hd2, ?_⟩
  apply cgl_zero_of_abs_le_mul_sq d4 M hM
  intro t ht0 ht1
  have hAbsT : |t| = t := abs_of_pos ht0
  have h1 := hB t (by rw [hAbsT]; exact ht1)
  rw [hd2, zero_mul, zero_add, hAbsT] at h1
  have ht4Pos : 0 < t ^ 4 := pow_pos ht0 4
  rw [abs_mul, abs_of_pos ht4Pos] at h1
  have hMul : |d4| * t ^ 4 ≤ (M * t ^ 2) * t ^ 4 := by
    linarith [show M * t ^ 6 = (M * t ^ 2) * t ^ 4 by ring]
  exact le_of_mul_le_mul_right hMul ht4Pos

private theorem cgl_poly2_smul (Q : Fin 4 → Fin 4 → ℝ) (t : ℝ) (v : Fin 4 → ℝ) :
    cglPoly2 Q (t • v) = t ^ 2 * cglPoly2 Q v := by
  unfold cglPoly2
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun mu _ => ?_
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun nu _ => ?_
  simp only [Pi.smul_apply, smul_eq_mul]
  ring

private theorem cgl_poly4_smul (T : Fin 4 → Fin 4 → Fin 4 → Fin 4 → ℝ) (t : ℝ) (v : Fin 4 → ℝ) :
    cglPoly4 T (t • v) = t ^ 4 * cglPoly4 T v := by
  unfold cglPoly4
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun mu _ => ?_
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun nu _ => ?_
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun rho _ => ?_
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun sig _ => ?_
  simp only [Pi.smul_apply, smul_eq_mul]
  ring

private theorem cgl_taylor_inherits_symm (f : (Fin 4 → ℝ) → ℝ) (f0 : ℝ)
    (Q : Fin 4 → Fin 4 → ℝ) (T : Fin 4 → Fin 4 → Fin 4 → Fin 4 → ℝ)
    (g : (Fin 4 → ℝ) → (Fin 4 → ℝ))
    (hLin : ∀ (t : ℝ) (v : Fin 4 → ℝ), g (t • v) = t • g v)
    (hInv : ∀ v : Fin 4 → ℝ, f (g v) = f v)
    (hTay : cglHasTaylor4 f f0 Q T) :
    (∀ v : Fin 4 → ℝ, cglPoly2 Q (g v) = cglPoly2 Q v) ∧
    (∀ v : Fin 4 → ℝ, cglPoly4 T (g v) = cglPoly4 T v) := by
  have hBoth : ∀ v : Fin 4 → ℝ,
      cglPoly2 Q (g v) = cglPoly2 Q v ∧ cglPoly4 T (g v) = cglPoly4 T v := by
    intro v
    obtain ⟨C1, hC1, hB1⟩ := hTay v
    obtain ⟨C2, hC2, hB2⟩ := hTay (g v)
    have hDiff := cgl_taylor_unique_24 (cglPoly2 Q (g v) - cglPoly2 Q v)
      (cglPoly4 T (g v) - cglPoly4 T v) (C1 + C2) (add_nonneg hC1 hC2) (by
        intro t ht
        have h1 := hB1 t ht
        have h2 := hB2 t ht
        rw [cgl_poly2_smul, cgl_poly4_smul] at h1 h2
        rw [← hLin t v, hInv (t • v)] at h2
        let r1 : ℝ := f (t • v) - (f0 + t ^ 2 * cglPoly2 Q v + t ^ 4 * cglPoly4 T v)
        let r2 : ℝ := f (t • v) - (f0 + t ^ 2 * cglPoly2 Q (g v) + t ^ 4 * cglPoly4 T (g v))
        have hEq :
            (cglPoly2 Q (g v) - cglPoly2 Q v) * t ^ 2 +
              (cglPoly4 T (g v) - cglPoly4 T v) * t ^ 4 = r1 + (-r2) := by
          dsimp only [r1, r2]
          ring
        rw [hEq]
        have hTri : |r1 + (-r2)| ≤ |r1| + |r2| := by
          calc |r1 + (-r2)| ≤ |r1| + |-r2| := abs_add_le r1 (-r2)
            _ = |r1| + |r2| := by rw [abs_neg]
        have hr1 : |r1| ≤ C1 * |t| ^ 6 := h1
        have hr2 : |r2| ≤ C2 * |t| ^ 6 := h2
        linarith)
    exact ⟨sub_eq_zero.mp hDiff.1, sub_eq_zero.mp hDiff.2⟩
  exact ⟨fun v => (hBoth v).1, fun v => (hBoth v).2⟩

private theorem cgl_poly2_wb4_iso (Q : Fin 4 → Fin 4 → ℝ) (hInv : cglWB4Inv (cglPoly2 Q)) :
    ∀ v : Fin 4 → ℝ,
      cglPoly2 Q v = cglPoly2 Q (cglBasisVec 0) * ∑ mu : Fin 4, v mu ^ 2 := by
  have hExp : ∀ v : Fin 4 → ℝ,
      cglPoly2 Q v =
        Q 0 0 * v 0 ^ 2 + Q 1 1 * v 1 ^ 2 + Q 2 2 * v 2 ^ 2 + Q 3 3 * v 3 ^ 2 +
        (Q 0 1 + Q 1 0) * (v 0 * v 1) + (Q 0 2 + Q 2 0) * (v 0 * v 2) +
        (Q 0 3 + Q 3 0) * (v 0 * v 3) + (Q 1 2 + Q 2 1) * (v 1 * v 2) +
        (Q 1 3 + Q 3 1) * (v 1 * v 3) + (Q 2 3 + Q 3 2) * (v 2 * v 3) := by
    intro v
    unfold cglPoly2
    simp only [Fin.sum_univ_four]
    ring
  have h01 : Q 0 1 + Q 1 0 = 0 := by
    have h := hInv.1 0 (cglPairVec 0 1)
    rw [hExp, hExp] at h
    simp only [cglFlip, cglPairVec, Fin.reduceEq, ↓reduceIte] at h
    linarith
  have h02 : Q 0 2 + Q 2 0 = 0 := by
    have h := hInv.1 0 (cglPairVec 0 2)
    rw [hExp, hExp] at h
    simp only [cglFlip, cglPairVec, Fin.reduceEq, ↓reduceIte] at h
    linarith
  have h03 : Q 0 3 + Q 3 0 = 0 := by
    have h := hInv.1 0 (cglPairVec 0 3)
    rw [hExp, hExp] at h
    simp only [cglFlip, cglPairVec, Fin.reduceEq, ↓reduceIte] at h
    linarith
  have h12 : Q 1 2 + Q 2 1 = 0 := by
    have h := hInv.1 1 (cglPairVec 1 2)
    rw [hExp, hExp] at h
    simp only [cglFlip, cglPairVec, Fin.reduceEq, ↓reduceIte] at h
    linarith
  have h13 : Q 1 3 + Q 3 1 = 0 := by
    have h := hInv.1 1 (cglPairVec 1 3)
    rw [hExp, hExp] at h
    simp only [cglFlip, cglPairVec, Fin.reduceEq, ↓reduceIte] at h
    linarith
  have h23 : Q 2 3 + Q 3 2 = 0 := by
    have h := hInv.1 2 (cglPairVec 2 3)
    rw [hExp, hExp] at h
    simp only [cglFlip, cglPairVec, Fin.reduceEq, ↓reduceIte] at h
    linarith
  have hd1 : Q 1 1 = Q 0 0 := by
    have h := hInv.2 0 1 (cglBasisVec 0)
    rw [hExp, hExp] at h
    simp only [cglSwap, cglBasisVec, Fin.reduceEq, ↓reduceIte] at h
    linarith
  have hd2 : Q 2 2 = Q 0 0 := by
    have h := hInv.2 0 2 (cglBasisVec 0)
    rw [hExp, hExp] at h
    simp only [cglSwap, cglBasisVec, Fin.reduceEq, ↓reduceIte] at h
    linarith
  have hd3 : Q 3 3 = Q 0 0 := by
    have h := hInv.2 0 3 (cglBasisVec 0)
    rw [hExp, hExp] at h
    simp only [cglSwap, cglBasisVec, Fin.reduceEq, ↓reduceIte] at h
    linarith
  have hBase : cglPoly2 Q (cglBasisVec 0) = Q 0 0 := by
    rw [hExp]
    simp only [cglBasisVec, Fin.reduceEq, ↓reduceIte]
    ring
  intro v
  rw [hExp, hBase, Fin.sum_univ_four, h01, h02, h03, h12, h13, h23, hd1, hd2, hd3]
  ring

private def cglFlipSignZ (a mu : Fin 4) : ℤ :=
  if mu = a then -1 else 1

private def cglEvenMaskZ (mu nu rho sig : Fin 4) : ℤ :=
  (1 + cglFlipSignZ 0 mu * cglFlipSignZ 0 nu * cglFlipSignZ 0 rho * cglFlipSignZ 0 sig) *
  (1 + cglFlipSignZ 1 mu * cglFlipSignZ 1 nu * cglFlipSignZ 1 rho * cglFlipSignZ 1 sig) *
  (1 + cglFlipSignZ 2 mu * cglFlipSignZ 2 nu * cglFlipSignZ 2 rho * cglFlipSignZ 2 sig) *
  (1 + cglFlipSignZ 3 mu * cglFlipSignZ 3 nu * cglFlipSignZ 3 rho * cglFlipSignZ 3 sig)

private def cglIndQuadZ (a mu nu rho sig : Fin 4) : ℤ :=
  if mu = a ∧ nu = a ∧ rho = a ∧ sig = a then 1 else 0

private def cglIndBiZ (a b mu nu rho sig : Fin 4) : ℤ :=
  if (mu = a ∧ nu = a ∧ rho = b ∧ sig = b) ∨
     (mu = a ∧ nu = b ∧ rho = a ∧ sig = b) ∨
     (mu = a ∧ nu = b ∧ rho = b ∧ sig = a) ∨
     (mu = b ∧ nu = a ∧ rho = a ∧ sig = b) ∨
     (mu = b ∧ nu = a ∧ rho = b ∧ sig = a) ∨
     (mu = b ∧ nu = b ∧ rho = a ∧ sig = a) then 1 else 0

private theorem cgl_evenMaskZ_decomp :
    ∀ mu nu rho sig : Fin 4,
      cglEvenMaskZ mu nu rho sig =
        16 * (cglIndQuadZ 0 mu nu rho sig + cglIndQuadZ 1 mu nu rho sig +
              cglIndQuadZ 2 mu nu rho sig + cglIndQuadZ 3 mu nu rho sig +
              cglIndBiZ 0 1 mu nu rho sig + cglIndBiZ 0 2 mu nu rho sig +
              cglIndBiZ 0 3 mu nu rho sig + cglIndBiZ 1 2 mu nu rho sig +
              cglIndBiZ 1 3 mu nu rho sig + cglIndBiZ 2 3 mu nu rho sig) := by
  intro mu
  fin_cases mu <;> decide

private theorem cgl_indQuadZ_mul (a mu nu rho sig : Fin 4) (v : Fin 4 → ℝ) :
    (cglIndQuadZ a mu nu rho sig : ℝ) * (v mu * v nu * v rho * v sig) =
      (cglIndQuadZ a mu nu rho sig : ℝ) * v a ^ 4 := by
  by_cases h : mu = a ∧ nu = a ∧ rho = a ∧ sig = a
  · obtain ⟨rfl, rfl, rfl, rfl⟩ := h
    ring
  · unfold cglIndQuadZ
    simp only [h, ↓reduceIte, Int.cast_zero, zero_mul]

private theorem cgl_indBiZ_mul (a b mu nu rho sig : Fin 4) (v : Fin 4 → ℝ) :
    (cglIndBiZ a b mu nu rho sig : ℝ) * (v mu * v nu * v rho * v sig) =
      (cglIndBiZ a b mu nu rho sig : ℝ) * (v a ^ 2 * v b ^ 2) := by
  unfold cglIndBiZ
  by_cases h : (mu = a ∧ nu = a ∧ rho = b ∧ sig = b) ∨
      (mu = a ∧ nu = b ∧ rho = a ∧ sig = b) ∨
      (mu = a ∧ nu = b ∧ rho = b ∧ sig = a) ∨
      (mu = b ∧ nu = a ∧ rho = a ∧ sig = b) ∨
      (mu = b ∧ nu = a ∧ rho = b ∧ sig = a) ∨
      (mu = b ∧ nu = b ∧ rho = a ∧ sig = a)
  · simp only [h, ↓reduceIte, Int.cast_one]
    rcases h with ⟨rfl, rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl, rfl⟩ |
      ⟨rfl, rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl, rfl⟩ | ⟨rfl, rfl, rfl, rfl⟩ <;> ring
  · simp only [h, ↓reduceIte, Int.cast_zero, zero_mul]

private theorem cgl_poly4_avg_flip (W : Fin 4 → Fin 4 → Fin 4 → Fin 4 → ℝ) (a : Fin 4)
    (v : Fin 4 → ℝ) :
    cglPoly4 W v + cglPoly4 W (cglFlip a v) =
      cglPoly4
        (fun mu nu rho sig =>
          ((1 + cglFlipSignZ a mu * cglFlipSignZ a nu * cglFlipSignZ a rho *
            cglFlipSignZ a sig : ℤ) : ℝ) * W mu nu rho sig) v := by
  have hFlip : ∀ mu : Fin 4, cglFlip a v mu = (cglFlipSignZ a mu : ℝ) * v mu := by
    intro mu
    unfold cglFlip cglFlipSignZ
    by_cases h : mu = a
    · simp only [h, ↓reduceIte, Int.cast_neg, Int.cast_one]; ring
    · simp only [h, ↓reduceIte, Int.cast_one]; ring
  unfold cglPoly4
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun mu _ => ?_
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun nu _ => ?_
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun rho _ => ?_
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun sig _ => ?_
  rw [hFlip mu, hFlip nu, hFlip rho, hFlip sig]
  simp only [Int.cast_add, Int.cast_one, Int.cast_mul]
  ring

private theorem cgl_poly4_wf4_iso (T : Fin 4 → Fin 4 → Fin 4 → Fin 4 → ℝ)
    (hInv : cglWF4Inv (cglPoly4 T)) :
    ∀ v : Fin 4 → ℝ,
      cglPoly4 T v = cglPoly4 T (cglBasisVec 0) * (∑ mu : Fin 4, v mu ^ 2) ^ 2 := by
  let fZ : Fin 4 → Fin 4 → Fin 4 → Fin 4 → Fin 4 → ℤ := fun a mu nu rho sig =>
    1 + cglFlipSignZ a mu * cglFlipSignZ a nu * cglFlipSignZ a rho * cglFlipSignZ a sig
  let W1 : Fin 4 → Fin 4 → Fin 4 → Fin 4 → ℝ := fun mu nu rho sig => (fZ 0 mu nu rho sig : ℝ) * T mu nu rho sig
  let W2 : Fin 4 → Fin 4 → Fin 4 → Fin 4 → ℝ := fun mu nu rho sig => (fZ 1 mu nu rho sig : ℝ) * W1 mu nu rho sig
  let W3 : Fin 4 → Fin 4 → Fin 4 → Fin 4 → ℝ := fun mu nu rho sig => (fZ 2 mu nu rho sig : ℝ) * W2 mu nu rho sig
  let W4 : Fin 4 → Fin 4 → Fin 4 → Fin 4 → ℝ := fun mu nu rho sig => (fZ 3 mu nu rho sig : ℝ) * W3 mu nu rho sig
  have hW1 : ∀ v : Fin 4 → ℝ, cglPoly4 W1 v = 2 * cglPoly4 T v := by
    intro v; have h := (cgl_poly4_avg_flip T 0 v).symm; rw [hInv.1.1 0 v] at h; linarith
  have hW2 : ∀ v : Fin 4 → ℝ, cglPoly4 W2 v = 4 * cglPoly4 T v := by
    intro v; have h := (cgl_poly4_avg_flip W1 1 v).symm; rw [hW1 v, hW1 (cglFlip 1 v), hInv.1.1 1 v] at h; linarith
  have hW3 : ∀ v : Fin 4 → ℝ, cglPoly4 W3 v = 8 * cglPoly4 T v := by
    intro v; have h := (cgl_poly4_avg_flip W2 2 v).symm; rw [hW2 v, hW2 (cglFlip 2 v), hInv.1.1 2 v] at h; linarith
  have hW4 : ∀ v : Fin 4 → ℝ, cglPoly4 W4 v = 16 * cglPoly4 T v := by
    intro v; have h := (cgl_poly4_avg_flip W3 3 v).symm; rw [hW3 v, hW3 (cglFlip 3 v), hInv.1.1 3 v] at h; linarith
  let cq : Fin 4 → ℝ := fun a =>
    ∑ mu : Fin 4, ∑ nu : Fin 4, ∑ rho : Fin 4, ∑ sig : Fin 4, T mu nu rho sig * (cglIndQuadZ a mu nu rho sig : ℝ)
  let cb : Fin 4 → Fin 4 → ℝ := fun a b =>
    ∑ mu : Fin 4, ∑ nu : Fin 4, ∑ rho : Fin 4, ∑ sig : Fin 4, T mu nu rho sig * (cglIndBiZ a b mu nu rho sig : ℝ)
  have hEven : ∀ v : Fin 4 → ℝ,
      cglPoly4 T v =
        cq 0 * v 0 ^ 4 + cq 1 * v 1 ^ 4 + cq 2 * v 2 ^ 4 + cq 3 * v 3 ^ 4 +
        cb 0 1 * (v 0 ^ 2 * v 1 ^ 2) + cb 0 2 * (v 0 ^ 2 * v 2 ^ 2) +
        cb 0 3 * (v 0 ^ 2 * v 3 ^ 2) + cb 1 2 * (v 1 ^ 2 * v 2 ^ 2) +
        cb 1 3 * (v 1 ^ 2 * v 3 ^ 2) + cb 2 3 * (v 2 ^ 2 * v 3 ^ 2) := by
    intro v
    have h16 :
        cglPoly4 W4 v =
          16 * (cq 0 * v 0 ^ 4 + cq 1 * v 1 ^ 4 + cq 2 * v 2 ^ 4 + cq 3 * v 3 ^ 4 +
                cb 0 1 * (v 0 ^ 2 * v 1 ^ 2) + cb 0 2 * (v 0 ^ 2 * v 2 ^ 2) +
                cb 0 3 * (v 0 ^ 2 * v 3 ^ 2) + cb 1 2 * (v 1 ^ 2 * v 2 ^ 2) +
                cb 1 3 * (v 1 ^ 2 * v 3 ^ 2) + cb 2 3 * (v 2 ^ 2 * v 3 ^ 2)) := by
      have hTerm : ∀ mu nu rho sig : Fin 4,
          W4 mu nu rho sig * (v mu * v nu * v rho * v sig) =
            16 * (T mu nu rho sig * (cglIndQuadZ 0 mu nu rho sig : ℝ) * v 0 ^ 4 +
                  T mu nu rho sig * (cglIndQuadZ 1 mu nu rho sig : ℝ) * v 1 ^ 4 +
                  T mu nu rho sig * (cglIndQuadZ 2 mu nu rho sig : ℝ) * v 2 ^ 4 +
                  T mu nu rho sig * (cglIndQuadZ 3 mu nu rho sig : ℝ) * v 3 ^ 4 +
                  T mu nu rho sig * (cglIndBiZ 0 1 mu nu rho sig : ℝ) * (v 0 ^ 2 * v 1 ^ 2) +
                  T mu nu rho sig * (cglIndBiZ 0 2 mu nu rho sig : ℝ) * (v 0 ^ 2 * v 2 ^ 2) +
                  T mu nu rho sig * (cglIndBiZ 0 3 mu nu rho sig : ℝ) * (v 0 ^ 2 * v 3 ^ 2) +
                  T mu nu rho sig * (cglIndBiZ 1 2 mu nu rho sig : ℝ) * (v 1 ^ 2 * v 2 ^ 2) +
                  T mu nu rho sig * (cglIndBiZ 1 3 mu nu rho sig : ℝ) * (v 1 ^ 2 * v 3 ^ 2) +
                  T mu nu rho sig * (cglIndBiZ 2 3 mu nu rho sig : ℝ) * (v 2 ^ 2 * v 3 ^ 2)) := by
        intro mu nu rho sig
        have hMask : W4 mu nu rho sig = (cglEvenMaskZ mu nu rho sig : ℝ) * T mu nu rho sig := by
          dsimp only [W4, W3, W2, W1, fZ]
          unfold cglEvenMaskZ
          simp only [Int.cast_mul]
          ring
        have hCast := congrArg (Int.cast : ℤ → ℝ) (cgl_evenMaskZ_decomp mu nu rho sig)
        simp only [Int.cast_mul, Int.cast_add, Int.cast_ofNat] at hCast
        rw [hMask, hCast]
        linear_combination 16 * T mu nu rho sig *
          (cgl_indQuadZ_mul 0 mu nu rho sig v + cgl_indQuadZ_mul 1 mu nu rho sig v +
           cgl_indQuadZ_mul 2 mu nu rho sig v + cgl_indQuadZ_mul 3 mu nu rho sig v +
           cgl_indBiZ_mul 0 1 mu nu rho sig v + cgl_indBiZ_mul 0 2 mu nu rho sig v +
           cgl_indBiZ_mul 0 3 mu nu rho sig v + cgl_indBiZ_mul 1 2 mu nu rho sig v +
           cgl_indBiZ_mul 1 3 mu nu rho sig v + cgl_indBiZ_mul 2 3 mu nu rho sig v)
      unfold cglPoly4
      simp_rw [hTerm, ← Finset.mul_sum, Finset.sum_add_distrib, ← Finset.sum_mul]
      rfl
    linarith [hW4 v]
  have hc1 : cq 1 = cq 0 := by
    have h := hInv.1.2 0 1 (cglBasisVec 0)
    rw [hEven, hEven] at h
    simp only [cglSwap, cglBasisVec, Fin.reduceEq, ↓reduceIte] at h
    linarith
  have hc2 : cq 2 = cq 0 := by
    have h := hInv.1.2 0 2 (cglBasisVec 0)
    rw [hEven, hEven] at h
    simp only [cglSwap, cglBasisVec, Fin.reduceEq, ↓reduceIte] at h
    linarith
  have hc3 : cq 3 = cq 0 := by
    have h := hInv.1.2 0 3 (cglBasisVec 0)
    rw [hEven, hEven] at h
    simp only [cglSwap, cglBasisVec, Fin.reduceEq, ↓reduceIte] at h
    linarith
  have hb02 : cb 0 2 = cb 0 1 := by
    have h := hInv.1.2 1 2 (cglPairVec 0 1)
    rw [hEven, hEven] at h
    simp only [cglSwap, cglPairVec, Fin.reduceEq, ↓reduceIte] at h
    linarith
  have hb03 : cb 0 3 = cb 0 1 := by
    have h := hInv.1.2 1 3 (cglPairVec 0 1)
    rw [hEven, hEven] at h
    simp only [cglSwap, cglPairVec, Fin.reduceEq, ↓reduceIte] at h
    linarith
  have hb12 : cb 1 2 = cb 0 1 := by
    have h := hInv.1.2 0 2 (cglPairVec 0 1)
    rw [hEven, hEven] at h
    simp only [cglSwap, cglPairVec, Fin.reduceEq, ↓reduceIte] at h
    linarith
  have hb13 : cb 1 3 = cb 0 1 := by
    have h := hInv.1.2 0 3 (cglPairVec 0 1)
    rw [hEven, hEven] at h
    simp only [cglSwap, cglPairVec, Fin.reduceEq, ↓reduceIte] at h
    linarith
  have hb23 : cb 2 3 = cb 0 1 := by
    have h := hInv.1.2 1 3 (cglPairVec 1 2)
    rw [hEven, hEven] at h
    simp only [cglSwap, cglPairVec, Fin.reduceEq, ↓reduceIte] at h
    linarith
  have hAlpha : cglPoly4 T (cglBasisVec 0) = cq 0 := by
    rw [hEven]
    simp only [cglBasisVec, Fin.reduceEq, ↓reduceIte]
    ring
  have hH4 : cb 0 1 = 2 * cq 0 := by
    have h := hInv.2 (cglBasisVec 0)
    rw [hEven (cglHadamard4 (cglBasisVec 0)), hEven (cglBasisVec 0),
      hc1, hc2, hc3, hb02, hb03, hb12, hb13, hb23] at h
    have hh0 : cglHadamard4 (cglBasisVec 0) 0 = 1 / 2 := by simp [cglHadamard4, cglBasisVec]
    have hh1 : cglHadamard4 (cglBasisVec 0) 1 = 1 / 2 := by simp [cglHadamard4, cglBasisVec]
    have hh2 : cglHadamard4 (cglBasisVec 0) 2 = 1 / 2 := by simp [cglHadamard4, cglBasisVec]
    have hh3 : cglHadamard4 (cglBasisVec 0) 3 = 1 / 2 := by simp [cglHadamard4, cglBasisVec]
    rw [hh0, hh1, hh2, hh3] at h
    simp only [cglBasisVec, Fin.reduceEq, ↓reduceIte] at h
    linarith
  intro v
  rw [hEven, hAlpha, hc1, hc2, hc3, hb02, hb03, hb12, hb13, hb23, hH4, Fin.sum_univ_four]
  ring

private def cglSwapIdx (a b i : Fin 4) : Fin 4 :=
  if i = a then b else if i = b then a else i

/-- Headline Theorem 4 (Non-Perturbative `W(F_4)` Symmetry Forces Exact Quadratic & Quartic
    Isotropy and Interacting Fermion-Boson Speed Equality Beyond Any Loop Order):
    1. Exact `D_4` 24-root `W(F_4)` bridge from `Vibe.Base.D4.root24` and
       `Vibe.Base.MathlibBridges.d4RootPairing_isRootSystem`: the Walsh-Hadamard reflection `H_4`
       permutes all 24 roots as an involution and preserves both quadratic (`12 |v|^2`) and
       quartic (`12 |v|^4`) `D_4` contractions identically.
    2. For ANY real function `f : (Fin 4 -> R) -> R` invariant under `W(B_4)` and `H_4` (`W(F_4)`)
       admitting a 4th-order Taylor expansion with `O(|t|^6)` remainder, both its quadratic Taylor
       form `T_2(v) = c_2 |v|^2` and its quartic Taylor form `T_4(v) = c_4 |v|^4` are forced to be
       strictly `SO(4)`-isotropic (independent of coupling strength `g` or loop order).
    3. Consequently, ANY `W(F_4)`-invariant interacting fermion dispersion `f_f` and boson
       polarization `f_b` with positive quadratic wave-function coefficients enforce exact
       non-perturbative speed equality `c_f^2 = c_b^2 = 1` (`|c_f^2 / c_b^2 - 1| = 0`).
    4. Contrasted against the explicit Collins `O_h` temporal-spatial foliation-breaking
       counterexample `cglCollinsQuad c0 c1` (invariant under spatial flips/swaps and time flip),
       where any `c0 != c1` (`c0 > 0, c1 > 0`) forces strictly nonzero speed mismatch
       `|c_f^2 / c_b^2 - 1| = |c1 / c0 - 1| > 0`. -/
theorem thm_cgl_nonpert_wf4_symmetry_forces_isotropic_self_energy :
    (Vibe.Base.MathlibBridges.d4RootPairing.IsRootSystem ∧
      (∀ r : Fin 24, cglHadamardRoot24Perm (cglHadamardRoot24Perm r) = r) ∧
      (∀ (r : Fin 24) (v : Fin 4 → ℝ),
        (∑ mu : Fin 4, (Vibe.Base.D4.root24 r mu : ℝ) * cglHadamard4 v mu) =
          ∑ mu : Fin 4, (Vibe.Base.D4.root24 (cglHadamardRoot24Perm r) mu : ℝ) * v mu) ∧
      (∀ v : Fin 4 → ℝ,
        (∑ r : Fin 24, (∑ mu : Fin 4, (Vibe.Base.D4.root24 r mu : ℝ) * v mu) ^ 2) =
          12 * ∑ mu : Fin 4, v mu ^ 2 ∧
        (∑ r : Fin 24, (∑ mu : Fin 4, (Vibe.Base.D4.root24 r mu : ℝ) * v mu) ^ 4) =
          12 * (∑ mu : Fin 4, v mu ^ 2) ^ 2)) ∧
    (∀ (f : (Fin 4 → ℝ) → ℝ) (f0 : ℝ) (Q : Fin 4 → Fin 4 → ℝ)
        (T : Fin 4 → Fin 4 → Fin 4 → Fin 4 → ℝ),
      cglWF4Inv f → cglHasTaylor4 f f0 Q T →
      (∀ v : Fin 4 → ℝ, cglPoly2 Q v = cglPoly2 Q (cglBasisVec 0) * ∑ mu : Fin 4, v mu ^ 2) ∧
      (∀ v : Fin 4 → ℝ,
        cglPoly4 T v = cglPoly4 T (cglBasisVec 0) * (∑ mu : Fin 4, v mu ^ 2) ^ 2)) ∧
    (∀ (fF fB : (Fin 4 → ℝ) → ℝ) (fF0 fB0 : ℝ)
        (QF QB : Fin 4 → Fin 4 → ℝ) (TF TB : Fin 4 → Fin 4 → Fin 4 → Fin 4 → ℝ),
      cglWF4Inv fF → cglHasTaylor4 fF fF0 QF TF → 0 < cglPoly2 QF (cglBasisVec 0) →
      cglWF4Inv fB → cglHasTaylor4 fB fB0 QB TB → 0 < cglPoly2 QB (cglBasisVec 0) →
      cglPoly2 QF (cglBasisVec 1) / cglPoly2 QF (cglBasisVec 0) = 1 ∧
      cglPoly2 QB (cglBasisVec 1) / cglPoly2 QB (cglBasisVec 0) = 1 ∧
      |((cglPoly2 QF (cglBasisVec 1) / cglPoly2 QF (cglBasisVec 0)) /
        (cglPoly2 QB (cglBasisVec 1) / cglPoly2 QB (cglBasisVec 0))) - 1| = 0) ∧
    (∀ c0 c1 : ℝ,
      (∀ (a : Fin 4) (v : Fin 4 → ℝ), cglCollinsQuad c0 c1 (cglFlip a v) = cglCollinsQuad c0 c1 v) ∧
      (∀ (a b : Fin 4) (v : Fin 4 → ℝ), a ≠ 0 → b ≠ 0 →
        cglCollinsQuad c0 c1 (cglSwap a b v) = cglCollinsQuad c0 c1 v) ∧
      (0 < c0 → 0 < c1 → c0 ≠ c1 →
        cglCollinsQuad c0 c1 (cglBasisVec 1) / cglCollinsQuad c0 c1 (cglBasisVec 0) = c1 / c0 ∧
        0 < |cglCollinsQuad c0 c1 (cglBasisVec 1) / cglCollinsQuad c0 c1 (cglBasisVec 0) - 1|)) := by
  have hMain : ∀ (f : (Fin 4 → ℝ) → ℝ) (f0 : ℝ) (Q : Fin 4 → Fin 4 → ℝ)
      (T : Fin 4 → Fin 4 → Fin 4 → Fin 4 → ℝ),
      cglWF4Inv f → cglHasTaylor4 f f0 Q T →
      (∀ v : Fin 4 → ℝ, cglPoly2 Q v = cglPoly2 Q (cglBasisVec 0) * ∑ mu : Fin 4, v mu ^ 2) ∧
      (∀ v : Fin 4 → ℝ,
        cglPoly4 T v = cglPoly4 T (cglBasisVec 0) * (∑ mu : Fin 4, v mu ^ 2) ^ 2) := by
    intro f f0 Q T hInv hTay
    have hFlipLin : ∀ (a : Fin 4) (t : ℝ) (v : Fin 4 → ℝ), cglFlip a (t • v) = t • cglFlip a v := by
      intro a t v
      funext i
      simp only [cglFlip, Pi.smul_apply, smul_eq_mul]
      split_ifs
      · ring
      · rfl
    have hSwapLin : ∀ (a b : Fin 4) (t : ℝ) (v : Fin 4 → ℝ),
        cglSwap a b (t • v) = t • cglSwap a b v := by
      intro a b t v
      funext i
      simp only [cglSwap, Pi.smul_apply, smul_eq_mul]
      split_ifs <;> rfl
    have hHadLin : ∀ (t : ℝ) (v : Fin 4 → ℝ), cglHadamard4 (t • v) = t • cglHadamard4 v := by
      intro t v
      funext mu
      fin_cases mu
      · change (t * v 0 + t * v 1 + t * v 2 + t * v 3) / 2 =
          t * ((v 0 + v 1 + v 2 + v 3) / 2)
        ring
      · change (t * v 0 + t * v 1 - t * v 2 - t * v 3) / 2 =
          t * ((v 0 + v 1 - v 2 - v 3) / 2)
        ring
      · change (t * v 0 - t * v 1 + t * v 2 - t * v 3) / 2 =
          t * ((v 0 - v 1 + v 2 - v 3) / 2)
        ring
      · change (t * v 0 - t * v 1 - t * v 2 + t * v 3) / 2 =
          t * ((v 0 - v 1 - v 2 + v 3) / 2)
        ring
    have hQWB4 : cglWB4Inv (cglPoly2 Q) :=
      ⟨fun a => (cgl_taylor_inherits_symm f f0 Q T (cglFlip a) (hFlipLin a) (hInv.1.1 a) hTay).1,
       fun a b => (cgl_taylor_inherits_symm f f0 Q T (cglSwap a b) (hSwapLin a b) (hInv.1.2 a b) hTay).1⟩
    have hTWF4 : cglWF4Inv (cglPoly4 T) :=
      ⟨⟨fun a => (cgl_taylor_inherits_symm f f0 Q T (cglFlip a) (hFlipLin a) (hInv.1.1 a) hTay).2,
        fun a b => (cgl_taylor_inherits_symm f f0 Q T (cglSwap a b) (hSwapLin a b) (hInv.1.2 a b) hTay).2⟩,
       (cgl_taylor_inherits_symm f f0 Q T cglHadamard4 hHadLin hInv.2 hTay).2⟩
    exact ⟨cgl_poly2_wb4_iso Q hQWB4, cgl_poly4_wf4_iso T hTWF4⟩
  refine ⟨⟨Vibe.Base.MathlibBridges.d4RootPairing_isRootSystem, cgl_hadamard_root24_Z.1,
      cgl_root24_dot_hadamard4,
      fun v => ⟨Vibe.Base.D4.root24_sum_dot_sq v, Vibe.Base.D4.root24_sum_dot_pow4 v⟩⟩,
    hMain, ?_, ?_⟩
  · intro fF fB fF0 fB0 QF QB TF TB hFInv hFTay hFPos hBInv hBTay hBPos
    have hF := (hMain fF fF0 QF TF hFInv hFTay).1 (cglBasisVec 1)
    have hB := (hMain fB fB0 QB TB hBInv hBTay).1 (cglBasisVec 1)
    have hNorm1 : (∑ mu : Fin 4, cglBasisVec 1 mu ^ 2) = 1 := by
      rw [Fin.sum_univ_four]
      simp only [cglBasisVec, Fin.reduceEq, ↓reduceIte]
      ring
    rw [hNorm1, mul_one] at hF hB
    have hCf : cglPoly2 QF (cglBasisVec 1) / cglPoly2 QF (cglBasisVec 0) = 1 := by
      rw [hF, div_self (ne_of_gt hFPos)]
    have hCb : cglPoly2 QB (cglBasisVec 1) / cglPoly2 QB (cglBasisVec 0) = 1 := by
      rw [hB, div_self (ne_of_gt hBPos)]
    refine ⟨hCf, hCb, ?_⟩
    rw [hCf, hCb, div_one, sub_self, abs_zero]
  · intro c0 c1
    refine ⟨?_, ?_, ?_⟩
    · intro a v
      have hSq : ∀ i : Fin 4, cglFlip a v i ^ 2 = v i ^ 2 := by
        intro i
        unfold cglFlip
        split_ifs
        · ring
        · rfl
      unfold cglCollinsQuad
      rw [hSq 0, hSq 1, hSq 2, hSq 3]
    · intro a b v ha hb
      have hSwapInvol : ∀ (x y i : Fin 4), cglSwapIdx x y (cglSwapIdx x y i) = i := by decide
      have hSwap0 : ∀ (x y : Fin 4), x ≠ 0 → y ≠ 0 → cglSwapIdx x y 0 = 0 := by decide
      have hSwapVal : ∀ i : Fin 4, cglSwap a b v i = v (cglSwapIdx a b i) := by
        intro i
        unfold cglSwap cglSwapIdx
        split_ifs <;> rfl
      have h0 : cglSwap a b v 0 = v 0 := by
        rw [hSwapVal 0, hSwap0 a b ha hb]
      have hSum : (∑ i : Fin 4, cglSwap a b v i ^ 2) = ∑ i : Fin 4, v i ^ 2 := by
        refine Finset.sum_bij' (fun i _ => cglSwapIdx a b i) (fun i _ => cglSwapIdx a b i)
          (fun _ _ => Finset.mem_univ _) (fun _ _ => Finset.mem_univ _)
          (fun i _ => hSwapInvol a b i) (fun i _ => hSwapInvol a b i) (fun i _ => ?_)
        rw [hSwapVal i]
      have hExp1 : (∑ i : Fin 4, cglSwap a b v i ^ 2) =
          cglSwap a b v 0 ^ 2 +
            (cglSwap a b v 1 ^ 2 + cglSwap a b v 2 ^ 2 + cglSwap a b v 3 ^ 2) := by
        rw [Fin.sum_univ_four]
        ring
      have hExp2 : (∑ i : Fin 4, v i ^ 2) = v 0 ^ 2 + (v 1 ^ 2 + v 2 ^ 2 + v 3 ^ 2) := by
        rw [Fin.sum_univ_four]
        ring
      have hSpa : cglSwap a b v 1 ^ 2 + cglSwap a b v 2 ^ 2 + cglSwap a b v 3 ^ 2 =
          v 1 ^ 2 + v 2 ^ 2 + v 3 ^ 2 := by
        rw [hExp1, hExp2, h0] at hSum
        linarith
      unfold cglCollinsQuad
      rw [h0, hSpa]
    · intro hc0 _hc1 hNe
      have hB0 : cglCollinsQuad c0 c1 (cglBasisVec 0) = c0 := by
        unfold cglCollinsQuad cglBasisVec
        simp only [Fin.reduceEq, ↓reduceIte]
        ring
      have hB1 : cglCollinsQuad c0 c1 (cglBasisVec 1) = c1 := by
        unfold cglCollinsQuad cglBasisVec
        simp only [Fin.reduceEq, ↓reduceIte]
        ring
      rw [hB0, hB1]
      refine ⟨rfl, ?_⟩
      apply abs_pos.mpr
      intro hSub
      have hDiv : c1 / c0 = 1 := sub_eq_zero.mp hSub
      have hEq : c1 = c0 := by
        calc c1 = (c1 / c0) * c0 := (div_mul_cancel₀ c1 (ne_of_gt hc0)).symm
          _ = 1 * c0 := by rw [hDiv]
          _ = c0 := one_mul c0
      exact hNe hEq.symm

/-! ## Section 5: Strong-Coupling Finite-BZ Schwinger-Dyson Contraction and Fixed-Point Isotropy -/

/-- Exact two-sided bijection witness on `Fin M` representing a `W(F_4)` Brillouin-zone symmetry. -/
def cglBijection {M : ℕ} (pi piInv : Fin M → Fin M) : Prop :=
  (∀ i : Fin M, piInv (pi i) = i) ∧ (∀ i : Fin M, pi (piInv i) = i)

/-- One non-perturbative finite-BZ Schwinger-Dyson iteration map
    `(T Sigma)(i) = bare(i) + sum_j K(i, j) * Phi(Sigma(j))`. -/
def cglSdStep {M : ℕ} (K : Fin M → Fin M → ℝ) (Phi : ℝ → ℝ) (bare Sigma : Fin M → ℝ) :
    Fin M → ℝ :=
  fun i => bare i + ∑ j : Fin M, K i j * Phi (Sigma j)

/-- `n`-th non-perturbative Schwinger-Dyson iterate `Sigma_n = T^[n](Sigma_0)`. -/
def cglSdIter {M : ℕ} (K : Fin M → Fin M → ℝ) (Phi : ℝ → ℝ) (bare Sigma0 : Fin M → ℝ) :
    ℕ → Fin M → ℝ
  | 0 => Sigma0
  | n + 1 => cglSdStep K Phi bare (cglSdIter K Phi bare Sigma0 n)

private theorem cgl_exists_max_fin :
    ∀ (n : ℕ) (f : Fin (n + 1) → ℝ), ∃ i0 : Fin (n + 1), ∀ j : Fin (n + 1), f j ≤ f i0
  | 0, _ => ⟨0, fun j => by fin_cases j; exact le_rfl⟩
  | n + 1, f => by
      obtain ⟨i0, hi0⟩ := cgl_exists_max_fin n (fun k => f k.castSucc)
      rcases le_total (f i0.castSucc) (f (Fin.last (n + 1))) with hLe | hGe
      · refine ⟨Fin.last (n + 1), fun j => ?_⟩
        refine Fin.lastCases le_rfl (fun k => le_trans (hi0 k) hLe) j
      · refine ⟨i0.castSucc, fun j => ?_⟩
        refine Fin.lastCases hGe (fun k => hi0 k) j

private theorem cgl_sd_step_comm_symm {M : ℕ} (K : Fin M → Fin M → ℝ) (Phi : ℝ → ℝ)
    (bare Sigma : Fin M → ℝ) (pi piInv : Fin M → Fin M)
    (hBij : cglBijection pi piInv)
    (hBare : ∀ i : Fin M, bare (pi i) = bare i)
    (hK : ∀ i j : Fin M, K (pi i) (pi j) = K i j) :
    ∀ i : Fin M,
      cglSdStep K Phi bare (fun j => Sigma (pi j)) i =
        cglSdStep K Phi bare Sigma (pi i) := by
  intro i
  unfold cglSdStep
  rw [hBare i]
  congr 1
  refine (Finset.sum_bij' (fun j _ => piInv j) (fun j _ => pi j)
    (fun _ _ => Finset.mem_univ _) (fun _ _ => Finset.mem_univ _)
    (fun j _ => hBij.2 j) (fun j _ => hBij.1 j) (fun j _ => ?_)).symm
  dsimp only
  rw [hBij.2 j]
  have hKeq := hK i (piInv j)
  rw [hBij.2 j] at hKeq
  rw [hKeq]

private theorem cgl_sd_step_preserves_symm {M : ℕ} (K : Fin M → Fin M → ℝ) (Phi : ℝ → ℝ)
    (bare Sigma : Fin M → ℝ) (pi piInv : Fin M → Fin M)
    (hBij : cglBijection pi piInv)
    (hBare : ∀ i : Fin M, bare (pi i) = bare i)
    (hK : ∀ i j : Fin M, K (pi i) (pi j) = K i j)
    (hSig : ∀ i : Fin M, Sigma (pi i) = Sigma i) :
    ∀ i : Fin M, cglSdStep K Phi bare Sigma (pi i) = cglSdStep K Phi bare Sigma i := by
  intro i
  rw [← cgl_sd_step_comm_symm K Phi bare Sigma pi piInv hBij hBare hK i]
  have hFun : (fun j => Sigma (pi j)) = Sigma := funext hSig
  rw [hFun]

private theorem cgl_sd_step_contraction {M : ℕ} (K : Fin M → Fin M → ℝ) (Phi : ℝ → ℝ)
    (bare u v : Fin M → ℝ) (LPhi LSD d : ℝ)
    (hLip : ∀ x y : ℝ, |Phi x - Phi y| ≤ LPhi * |x - y|)
    (hBound : ∀ i : Fin M, (∑ j : Fin M, |K i j| * LPhi) ≤ LSD)
    (hd : 0 ≤ d) (huv : ∀ j : Fin M, |u j - v j| ≤ d) :
    ∀ i : Fin M, |cglSdStep K Phi bare u i - cglSdStep K Phi bare v i| ≤ LSD * d := by
  intro i
  unfold cglSdStep
  have hDiff :
      (bare i + ∑ j : Fin M, K i j * Phi (u j)) - (bare i + ∑ j : Fin M, K i j * Phi (v j)) =
        ∑ j : Fin M, K i j * (Phi (u j) - Phi (v j)) := by
    rw [add_sub_add_left_eq_sub, ← Finset.sum_sub_distrib]
    refine Finset.sum_congr rfl fun j _ => by ring
  rw [hDiff]
  calc |∑ j : Fin M, K i j * (Phi (u j) - Phi (v j))|
      ≤ ∑ j : Fin M, |K i j * (Phi (u j) - Phi (v j))| := Finset.abs_sum_le_sum_abs _ _
    _ = ∑ j : Fin M, |K i j| * |Phi (u j) - Phi (v j)| := by
          refine Finset.sum_congr rfl fun j _ => abs_mul _ _
    _ ≤ ∑ j : Fin M, (|K i j| * LPhi) * d := by
          refine Finset.sum_le_sum fun j _ => ?_
          have h1 : |Phi (u j) - Phi (v j)| ≤ LPhi * d := by
            have hL0 : 0 ≤ LPhi := by
              have hRefl := hLip 0 1
              have hAbs : |(0 : ℝ) - 1| = 1 := by norm_num
              rw [hAbs, mul_one] at hRefl
              exact le_trans (abs_nonneg _) hRefl
            exact le_trans (hLip (u j) (v j)) (mul_le_mul_of_nonneg_left (huv j) hL0)
          calc |K i j| * |Phi (u j) - Phi (v j)|
              ≤ |K i j| * (LPhi * d) := mul_le_mul_of_nonneg_left h1 (abs_nonneg _)
            _ = (|K i j| * LPhi) * d := by ring
    _ = (∑ j : Fin M, |K i j| * LPhi) * d := by rw [← Finset.sum_mul]
    _ ≤ LSD * d := mul_le_mul_of_nonneg_right (hBound i) hd

private theorem cgl_sd_fixed_point_unique {M : ℕ} (hM : 0 < M)
    (K : Fin M → Fin M → ℝ) (Phi : ℝ → ℝ) (bare u v : Fin M → ℝ)
    (LPhi LSD : ℝ) (hLSD : LSD < 1)
    (hLip : ∀ x y : ℝ, |Phi x - Phi y| ≤ LPhi * |x - y|)
    (hBound : ∀ i : Fin M, (∑ j : Fin M, |K i j| * LPhi) ≤ LSD)
    (hu : cglSdStep K Phi bare u = u) (hv : cglSdStep K Phi bare v = v) :
    u = v := by
  cases M with
  | zero => omega
  | succ m =>
      obtain ⟨i0, hi0⟩ := cgl_exists_max_fin m (fun i => |u i - v i|)
      have hStep := cgl_sd_step_contraction K Phi bare u v LPhi LSD (|u i0 - v i0|)
        hLip hBound (abs_nonneg _) hi0 i0
      rw [hu, hv] at hStep
      have hMaxZero : |u i0 - v i0| = 0 := by
        have hNn := abs_nonneg (u i0 - v i0)
        nlinarith
      funext j
      have hjLe : |u j - v j| ≤ 0 := by
        have h1 := hi0 j
        linarith
      have hjZero : |u j - v j| = 0 := le_antisymm hjLe (abs_nonneg _)
      exact sub_eq_zero.mp (abs_eq_zero.mp hjZero)

/-- Headline Theorem 5 (Strong-Coupling Non-Perturbative Finite-BZ Schwinger-Dyson Isotropy
    Induction, Contraction Rate, Fixed-Point Uniqueness, and Collins `O_h` Splitting):
    1. Exact symmetry preservation by induction to ALL iteration orders `n : N`: for any finite BZ
       symmetry bijection `pi` preserving `bare` and `K`, if `Sigma_0` is `pi`-invariant then every
       iterate `Sigma_n = T^[n](Sigma_0)` is strictly `pi`-invariant (at arbitrary coupling `g`).
    2. When the Lipschitz constant `0 <= L_SD < 1` (`M > 0`), the iterates converge geometrically to
       any fixed point `Sigma_*` at rate `L_SD^n`, the fixed point is unique, and `Sigma_*` is
       automatically strictly `pi`-invariant (forcing `|Sigma_*(i_x) - Sigma_*(i_t)| = 0` for
       symmetry-equivalent time and space momenta).
    3. Sharp Collins `O_h` fixed-point counterexample: breaking `K_t = K_s` to `K_t != K_s` in
       `c = 1 + K / (1 + c)` forces `|c_s^* - c_t^*| > 0` at EVERY nonnegative fixed point, with
       explicit rational fixed-point witness `K_t = 3 -> c_t^* = 2`, `K_s = 8 -> c_s^* = 3`,
       `|c_s^* - c_t^*| = 1 > 0`, `|c_s^* / c_t^* - 1| = 1 / 2 > 0`. -/
theorem thm_cgl_strong_coupling_schwinger_dyson_contraction_and_speed_bound :
    (∀ (M : ℕ) (K : Fin M → Fin M → ℝ) (Phi : ℝ → ℝ) (bare Sigma0 : Fin M → ℝ)
        (pi piInv : Fin M → Fin M),
      cglBijection pi piInv →
      (∀ i : Fin M, bare (pi i) = bare i) →
      (∀ i j : Fin M, K (pi i) (pi j) = K i j) →
      (∀ i : Fin M, Sigma0 (pi i) = Sigma0 i) →
      ∀ (n : ℕ) (i : Fin M),
        cglSdIter K Phi bare Sigma0 n (pi i) = cglSdIter K Phi bare Sigma0 n i) ∧
    (∀ (M : ℕ), 0 < M →
      ∀ (K : Fin M → Fin M → ℝ) (Phi : ℝ → ℝ) (bare Sigma0 SigmaStar : Fin M → ℝ)
        (pi piInv : Fin M → Fin M) (LPhi LSD D : ℝ),
      0 ≤ LSD → LSD < 1 → 0 ≤ D →
      (∀ x y : ℝ, |Phi x - Phi y| ≤ LPhi * |x - y|) →
      (∀ i : Fin M, (∑ j : Fin M, |K i j| * LPhi) ≤ LSD) →
      cglSdStep K Phi bare SigmaStar = SigmaStar →
      (∀ i : Fin M, |Sigma0 i - SigmaStar i| ≤ D) →
      cglBijection pi piInv →
      (∀ i : Fin M, bare (pi i) = bare i) →
      (∀ i j : Fin M, K (pi i) (pi j) = K i j) →
      (∀ (n : ℕ) (i : Fin M), |cglSdIter K Phi bare Sigma0 n i - SigmaStar i| ≤ LSD ^ n * D) ∧
      (∀ u : Fin M → ℝ, cglSdStep K Phi bare u = u → u = SigmaStar) ∧
      (∀ i : Fin M, SigmaStar (pi i) = SigmaStar i ∧ |SigmaStar (pi i) - SigmaStar i| = 0)) ∧
    ((∀ Kt Ks ct cs : ℝ, 0 ≤ ct → 0 ≤ cs → Kt ≠ Ks →
        ct = 1 + Kt / (1 + ct) → cs = 1 + Ks / (1 + cs) →
        ct ≠ cs ∧ 0 < |cs - ct|) ∧
      ((2 : ℝ) = 1 + (3 : ℝ) / (1 + 2) ∧
       (3 : ℝ) = 1 + (8 : ℝ) / (1 + 3) ∧
       |(3 : ℝ) - 2| = 1 ∧
       |(3 : ℝ) / 2 - 1| = 1 / 2 ∧
       |(2 : ℝ) - 2| = 0)) := by
  refine ⟨?_, ?_, ⟨?_, by norm_num, by norm_num, by norm_num, by norm_num, by norm_num⟩⟩
  · intro M K Phi bare Sigma0 pi piInv hBij hBare hK hSig0 n
    induction n with
    | zero =>
      exact hSig0
    | succ m ih =>
      exact cgl_sd_step_preserves_symm K Phi bare (cglSdIter K Phi bare Sigma0 m) pi piInv
        hBij hBare hK ih
  · intro M hM K Phi bare Sigma0 SigmaStar pi piInv LPhi LSD D hLSD0 hLSD1 hD0
      hLip hBound hFix hInit hBij hBare hK
    have hConv : ∀ (n : ℕ) (i : Fin M),
        |cglSdIter K Phi bare Sigma0 n i - SigmaStar i| ≤ LSD ^ n * D := by
      intro n
      induction n with
      | zero =>
        intro i
        rw [pow_zero, one_mul]
        exact hInit i
      | succ m ih =>
        intro i
        have hStep := cgl_sd_step_contraction K Phi bare (cglSdIter K Phi bare Sigma0 m)
          SigmaStar LPhi LSD (LSD ^ m * D) hLip hBound (mul_nonneg (pow_nonneg hLSD0 m) hD0) ih i
        rw [hFix] at hStep
        have hPow : LSD * (LSD ^ m * D) = LSD ^ (m + 1) * D := by rw [pow_succ]; ring
        rw [hPow] at hStep
        exact hStep
    have hUniq : ∀ u : Fin M → ℝ, cglSdStep K Phi bare u = u → u = SigmaStar :=
      fun u hu => cgl_sd_fixed_point_unique hM K Phi bare u SigmaStar LPhi LSD hLSD1
        hLip hBound hu hFix
    have hIso : ∀ i : Fin M, SigmaStar (pi i) = SigmaStar i := by
      have hPermFix : cglSdStep K Phi bare (fun j => SigmaStar (pi j)) =
          fun j => SigmaStar (pi j) := by
        funext i
        rw [cgl_sd_step_comm_symm K Phi bare SigmaStar pi piInv hBij hBare hK i, hFix]
      have hEq := hUniq (fun j => SigmaStar (pi j)) hPermFix
      intro i
      exact congrFun hEq i
    exact ⟨hConv, hUniq, fun i => ⟨hIso i, by rw [hIso i, sub_self, abs_zero]⟩⟩
  · intro Kt Ks ct cs hct _hcs hNe hFt hFs
    have hNeC : ct ≠ cs := by
      intro hEq
      subst hEq
      have hDen : 1 + ct ≠ 0 := by linarith
      have hFrac : Kt / (1 + ct) = Ks / (1 + ct) := by linarith
      have hKeq : Kt = Ks := by
        calc Kt = (Kt / (1 + ct)) * (1 + ct) := (div_mul_cancel₀ Kt hDen).symm
          _ = (Ks / (1 + ct)) * (1 + ct) := by rw [hFrac]
          _ = Ks := div_mul_cancel₀ Ks hDen
      exact hNe hKeq
    exact ⟨hNeC, abs_pos.mpr (sub_ne_zero.mpr (Ne.symm hNeC))⟩

/-! ## Section 6: Honest Tier-C Continuum Chiral Gauge & Lorentzian Existence Boundary -/

/-- Standard `3+1D` Lorentzian Minkowski metric `eta_4 = diag(-1, +1, +1, +1)`. -/
def cglEta4 : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.diagonal fun i => if i.val = 0 then (-1 : ℝ) else 1

/-- Euclidean time-space swap matrix `S_{01}` exchanging indices `0` and `1`. -/
def cglSwap01Mat : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j =>
    if (i.val = 0 ∧ j.val = 1) ∨ (i.val = 1 ∧ j.val = 0) ∨
       (i.val = 2 ∧ j.val = 2) ∨ (i.val = 3 ∧ j.val = 3) then 1 else 0

/-- Headline Theorem 6 (Honest Tier-C Continuum Chiral Gauge and Real-Time Lorentzian Scope):
    1. For every finite domain-wall extent `L_s : N` (`0 < r < 1`), residual wall mixing `r^{L_s}`
       remains strictly positive (`!= 0`), and for every finite volume `L > 0`, the IR momentum
       step `2 / L > 0` remains nonzero, separating finite-`L_s` / finite-`V` chiral SMG checks
       from an infinite-volume `3+1D` continuum non-Abelian chiral lattice gauge construction.
    2. Euclidean time-space swap `S_{01}` preserves the Euclidean metric `S_{01}^T * 1 * S_{01} = 1`
       yet fails to preserve Minkowski `eta_4` (`(S_{01}^T eta_4 S_{01})_{00} = +1 != -1 = (eta_4)_{00}`),
       separating Euclidean `W(F_4)` non-perturbative speed protection from an unconditional
       real-time Lorentzian interacting QFT existence theorem.
    3. For any discrete dilation factor `lam > 1`, every epoch step satisfies
       `lam^(k + 1) / lam^k = lam` independent of `k : N`, leaving dynamical selection of the
       cosmological scale epoch `k` open in Tier C. -/
-- [helper] Demoted from headline ledger: elementary positivity/cancellation identities and duplicate `S_{01}` check.
theorem thm_cgl_tier_c_chiral_continuum_and_lorentzian_scope :
    (∀ (r : ℝ) (Ls : ℕ), 0 < r → r < 1 → 0 < r ^ Ls ∧ r ^ Ls ≠ 0) ∧
    (∀ L : ℕ, 0 < L → 0 < (2 : ℝ) / (L : ℝ)) ∧
    (cglSwap01Matᵀ * (1 : Matrix (Fin 4) (Fin 4) ℝ) * cglSwap01Mat = 1 ∧
      (cglSwap01Matᵀ * cglEta4 * cglSwap01Mat) 0 0 = 1 ∧
      cglEta4 0 0 = -1 ∧
      cglSwap01Matᵀ * cglEta4 * cglSwap01Mat ≠ cglEta4) ∧
    (∀ (lam : ℝ) (k : ℕ), 1 < lam → lam ^ (k + 1) / lam ^ k = lam) := by
  refine ⟨?_, ?_, ⟨?_, ?_, ?_, ?_⟩, ?_⟩
  · intro r Ls hr0 _hr1
    have hPos : 0 < r ^ Ls := pow_pos hr0 Ls
    exact ⟨hPos, ne_of_gt hPos⟩
  · intro L hL
    exact div_pos (by norm_num) (Nat.cast_pos.mpr hL)
  · rw [Matrix.mul_one]
    ext i j
    fin_cases i <;> fin_cases j <;>
      (simp only [Matrix.mul_apply, Matrix.transpose_apply, Matrix.one_apply, cglSwap01Mat,
        Matrix.of_apply, Fin.sum_univ_four]; norm_num)
  · simp only [Matrix.mul_apply, Matrix.transpose_apply, Matrix.diagonal_apply, cglSwap01Mat,
      cglEta4, Matrix.of_apply, Fin.sum_univ_four]
    norm_num
  · simp only [cglEta4, Matrix.diagonal_apply]
    norm_num
  · intro hEq
    have h00 := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℝ => M 0 0) hEq
    have hL : (cglSwap01Matᵀ * cglEta4 * cglSwap01Mat) 0 0 = 1 := by
      simp only [Matrix.mul_apply, Matrix.transpose_apply, Matrix.diagonal_apply, cglSwap01Mat,
        cglEta4, Matrix.of_apply, Fin.sum_univ_four]
      norm_num
    have hR : cglEta4 0 0 = -1 := by
      simp only [cglEta4, Matrix.diagonal_apply]
      norm_num
    linarith
  · intro lam k hLam
    have hPos : 0 < lam := by linarith
    have hPowNe : lam ^ k ≠ 0 := ne_of_gt (pow_pos hPos k)
    rw [pow_succ, mul_div_cancel_left₀ lam hPowNe]

end ChiralGaugeSMGAndNonPertLorentz
end Vibe

end
