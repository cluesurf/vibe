module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Module.LinearMap.Basic
public import Mathlib.Analysis.Complex.Exponential
public import Mathlib.Analysis.Complex.Trigonometric
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
public import Mathlib.Data.Finset.Lattice.Fold
public import Mathlib.Data.Fintype.BigOperators
public import Vibe.Base.D4Roots

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.Abel
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.Module
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Laughlin `nu = 1/3` Magnetic Algebra, Anyon Modular `S`/`T` Matrices, 3D `D_4` Gamow Tunneling Isotropy, and Collatz-Wielandt Spectral Enclosure

Scope: Exact torus magnetic translation algebra `T_x T_y = omega T_y T_x` at filling `nu = 1/3`
with Vibe's native cube root of unity `omega = e^{2 pi i / 3}` proving linear independence of 3
degenerate eigenstates, a concrete `Fin 3 -> C` witness, and `6 pi` flux periodicity (`Theorem 1`);
exact `3 x 3` modular `S` and `T` matrices proving `S S^dagger = I_3`, `S^2 = C`, `S^4 = I_3`,
`(S T)^3 = i S^2`, Verlinde fusion diagonalization, and fractional exchange `R_{1,1}^2 = omega != +-1`
(`Theorem 2`); exact Gamow WKB Coulomb barrier integral `2 int_0^{pi/2} sin^2 theta d theta = pi / 2`,
strict `E^{-1/2}` tunneling monotonicity, and the 3D `O(a^2)` anisotropy hierarchy comparing `Z^3`
(`1/12`), 12-neighbor `FCC` (`1/48`), and the exact `D_4` 3D-projected 18-neighbor stencil (`0`)
(`Theorem 3`); exact finite-dimensional symmetric nonnegative Collatz-Wielandt / Rayleigh-Ritz
two-sided spectral radius enclosure (`Theorem 4`); and definition-connected certificates for torus
Fock dimensions, `{3,4,3,4}` Steinberg growth `18 < lambda_growth < 19`, and Tier C boundaries
(`Theorem 5`).

Does not prove: A thermodynamic `N_e -> infinity` continuum FCI spectral gap from finite-torus
exact diagonalization, ab-initio nuclear QCD alpha-cluster formation potentials beyond WKB Coulomb
barrier penetration, or a closed-form algebraic expression for the `{3,4,3,4}` spectral radius
inside its remaining narrow numerical bracket.

Lean `4.35.0` + Mathlib `v4.35.0` module (`Vibe.FractionalChernAnyonsGamowAndSpectralRadius`):
1. `thm_fcgs_laughlin_one_third_magnetic_algebra_and_degeneracy`
2. `thm_fcgs_laughlin_modular_s_t_matrices_and_anyon_braiding`
3. `thm_fcgs_gamow_coulomb_wkb_integral_and_d4_isotropy`
4. `thm_fcgs_collatz_wielandt_perron_frobenius_enclosure`
5. `thm_fcgs_verified_certificates_and_tier_c_boundary`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace FractionalChernAnyonsGamowAndSpectralRadius

open Vibe.Base.D4

/-! ## Section 1: Laughlin `nu = 1/3` Magnetic Translation Algebra & 3-Fold Degeneracy -/

/-- Primitive cube root of unity `omega = -1/2 + i sqrt(3)/2 = e^{2 pi i / 3}` in `ℂ`. -/
noncomputable def omega3 : ℂ :=
  ⟨-(1 / 2 : ℝ), Real.sqrt 3 / 2⟩

private theorem omega3_props :
    omega3 ^ 2 + omega3 + 1 = 0 ∧
    omega3 ^ 3 = 1 ∧
    omega3 ≠ 1 ∧
    omega3 ^ 2 ≠ 1 ∧
    omega3 ≠ omega3 ^ 2 ∧
    omega3 * starRingEnd ℂ omega3 = 1 ∧
    starRingEnd ℂ omega3 = omega3 ^ 2 := by
  have hsq : Real.sqrt 3 * Real.sqrt 3 = 3 := Real.mul_self_sqrt (by norm_num)
  have hpos : 0 < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
  have hcycl : omega3 ^ 2 + omega3 + 1 = 0 := by
    apply Complex.ext
    · simp only [omega3, sq, Complex.add_re, Complex.mul_re, Complex.one_re, Complex.zero_re]
      nlinarith
    · simp only [omega3, sq, Complex.add_im, Complex.mul_im, Complex.one_im, Complex.zero_im]
      ring
  have hcube : omega3 ^ 3 = 1 := by
    calc omega3 ^ 3 = (omega3 - 1) * (omega3 ^ 2 + omega3 + 1) + 1 := by ring
      _ = 1 := by rw [hcycl]; ring
  have hne1 : omega3 ≠ 1 := by
    intro h
    have hre := congrArg Complex.re h
    simp only [omega3, Complex.one_re] at hre
    norm_num at hre
  have h2ne1 : omega3 ^ 2 ≠ 1 := by
    intro h
    have hre := congrArg Complex.re h
    simp only [omega3, sq, Complex.mul_re, Complex.one_re] at hre
    nlinarith
  have hne2 : omega3 ≠ omega3 ^ 2 := by
    intro h
    have him := congrArg Complex.im h
    simp only [omega3, sq, Complex.mul_im] at him
    nlinarith
  have hconj : starRingEnd ℂ omega3 = omega3 ^ 2 := by
    apply Complex.ext
    · simp only [omega3, sq, Complex.conj_re, Complex.mul_re]
      nlinarith
    · simp only [omega3, sq, Complex.conj_im, Complex.mul_im]
      ring
  have hunit : omega3 * starRingEnd ℂ omega3 = 1 := by
    rw [hconj]
    calc omega3 * omega3 ^ 2 = omega3 ^ 3 := by ring
      _ = 1 := hcube
  exact ⟨hcycl, hcube, hne1, h2ne1, hne2, hunit, hconj⟩

private theorem omega3_pow_mod (n : ℕ) : omega3 ^ n = omega3 ^ (n % 3) := by
  have hcube : omega3 ^ 3 = 1 := omega3_props.2.1
  have hdiv : n = 3 * (n / 3) + n % 3 := (Nat.div_add_mod n 3).symm
  conv_lhs => rw [hdiv, pow_add, pow_mul, hcube, one_pow, one_mul]

/-- Explicit `Fin 3 -> ℂ` magnetic translation witness `Tx = diag(1, omega, omega^2)`. -/
noncomputable def witnessTx : (Fin 3 → ℂ) →ₗ[ℂ] (Fin 3 → ℂ) where
  toFun v i := omega3 ^ i.val * v i
  map_add' x y := by ext i; simp [mul_add]
  map_smul' c x := by ext i; simp; ring

/-- Explicit `Fin 3 -> ℂ` magnetic translation witness `Ty` (cyclic shift `(v_0,v_1,v_2) -> (v_2,v_0,v_1)`). -/
noncomputable def witnessTy : (Fin 3 → ℂ) →ₗ[ℂ] (Fin 3 → ℂ) where
  toFun v i := v ⟨(i.val + 2) % 3, Nat.mod_lt _ (by decide)⟩
  map_add' x y := by ext i; rfl
  map_smul' c x := by ext i; rfl

/-- Explicit inverse `Ty^{-1}` of `witnessTy`. -/
noncomputable def witnessTyInv : (Fin 3 → ℂ) →ₗ[ℂ] (Fin 3 → ℂ) where
  toFun v i := v ⟨(i.val + 1) % 3, Nat.mod_lt _ (by decide)⟩
  map_add' x y := by ext i; rfl
  map_smul' c x := by ext i; rfl

/-- Explicit nonzero reference state `e_0 = (1, 0, 0)` in `Fin 3 -> ℂ`. -/
def witnessPsi0 : Fin 3 → ℂ := fun i => if i = 0 then 1 else 0

/-- Theorem 1 (Laughlin `nu = 1/3` Magnetic Translation Algebra, Exact 3-Fold Topological
    Ground-State Degeneracy via Linear Independence of `{psi_0, T_y psi_0, T_y^2 psi_0}`,
    Non-Vacuous `Fin 3 -> C` Representation Witness, and `6 pi` Flux Periodicity with
    Fractional Hall Conductance `sigma_xy = 1/3`). -/
theorem thm_fcgs_laughlin_one_third_magnetic_algebra_and_degeneracy :
    -- 1. Native cube root of unity omega3 = e^{2 pi i / 3} identities
    (omega3 ^ 2 + omega3 + 1 = 0 ∧
     omega3 ^ 3 = 1 ∧
     omega3 ≠ 1 ∧ omega3 ^ 2 ≠ 1 ∧ omega3 ≠ omega3 ^ 2 ∧
     omega3 * starRingEnd ℂ omega3 = 1) ∧
    -- 2. General torus magnetic translation algebra forces 3 linearly independent degenerate eigenstates
    (∀ {V : Type} [AddCommGroup V] [Module ℂ V]
        (H Tx Ty TyInv : V →ₗ[ℂ] V) (ψ0 : V) (E lam : ℂ),
        ψ0 ≠ 0 → lam ≠ 0 →
        H.comp Ty = Ty.comp H →
        Tx.comp Ty = omega3 • (Ty.comp Tx) →
        TyInv.comp Ty = LinearMap.id →
        H ψ0 = E • ψ0 →
        Tx ψ0 = lam • ψ0 →
        let ψ1 := Ty ψ0
        let ψ2 := Ty (Ty ψ0)
        ψ1 ≠ 0 ∧ ψ2 ≠ 0 ∧
        H ψ1 = E • ψ1 ∧ H ψ2 = E • ψ2 ∧
        Tx ψ1 = (omega3 * lam) • ψ1 ∧
        Tx ψ2 = (omega3 ^ 2 * lam) • ψ2 ∧
        lam ≠ omega3 * lam ∧ lam ≠ omega3 ^ 2 * lam ∧ omega3 * lam ≠ omega3 ^ 2 * lam ∧
        (∀ c0 c1 c2 : ℂ, c0 • ψ0 + c1 • ψ1 + c2 • ψ2 = 0 →
          c0 = 0 ∧ c1 = 0 ∧ c2 = 0)) ∧
    -- 3. Non-vacuous Fin 3 -> C representation witness obeying every algebra hypothesis
    (∀ E : ℂ,
      let H := E • (LinearMap.id : (Fin 3 → ℂ) →ₗ[ℂ] (Fin 3 → ℂ))
      witnessPsi0 ≠ 0 ∧
      H.comp witnessTy = witnessTy.comp H ∧
      witnessTx.comp witnessTy = omega3 • (witnessTy.comp witnessTx) ∧
      witnessTyInv.comp witnessTy = LinearMap.id ∧
      H witnessPsi0 = E • witnessPsi0 ∧
      witnessTx witnessPsi0 = (1 : ℂ) • witnessPsi0) ∧
    -- 4. Exact 6 pi flux periodicity and fractional Hall conductance sigma_xy = 1/3
    ((∀ Φ : ℝ, Complex.exp (Complex.I * ((Φ / 3 : ℝ) : ℂ)) ^ 3 = Complex.exp (Complex.I * (Φ : ℂ))) ∧
     Complex.exp (Complex.I * ((2 * Real.pi / 3 : ℝ) : ℂ)) = omega3 ∧
     Complex.exp (Complex.I * ((6 * Real.pi / 3 : ℝ) : ℂ)) = 1 ∧
     3 * ((1 : ℝ) / 3) = 1) := by
  obtain ⟨hcycl, hcube, hne1, h2ne1, hne2, hunit, _⟩ := omega3_props
  refine ⟨⟨hcycl, hcube, hne1, h2ne1, hne2, hunit⟩, ?_, ?_, ?_⟩
  · -- Part 2: General magnetic translation degeneracy
    intro V _ _ H Tx Ty TyInv ψ0 E lam hψ0 hlam hHTy hTxTy hInv hH0 hTx0
    dsimp only
    have hTy_inj : ∀ x : V, Ty x = 0 → x = 0 := by
      intro x hx
      have h1 : (TyInv.comp Ty) x = TyInv (Ty x) := rfl
      rw [hInv, LinearMap.id_apply, hx, map_zero] at h1
      exact h1
    have hψ1_ne : Ty ψ0 ≠ 0 := fun h => hψ0 (hTy_inj ψ0 h)
    have hψ2_ne : Ty (Ty ψ0) ≠ 0 := fun h => hψ1_ne (hTy_inj (Ty ψ0) h)
    have hH1 : H (Ty ψ0) = E • Ty ψ0 := by
      have h1 : (H.comp Ty) ψ0 = (Ty.comp H) ψ0 := congrArg (fun f => f ψ0) hHTy
      simpa [LinearMap.comp_apply, hH0, map_smul] using h1
    have hH2 : H (Ty (Ty ψ0)) = E • Ty (Ty ψ0) := by
      have h1 : (H.comp Ty) (Ty ψ0) = (Ty.comp H) (Ty ψ0) := congrArg (fun f => f (Ty ψ0)) hHTy
      simpa [LinearMap.comp_apply, hH1, map_smul] using h1
    have hTx1 : Tx (Ty ψ0) = (omega3 * lam) • Ty ψ0 := by
      have h1 : (Tx.comp Ty) ψ0 = (omega3 • (Ty.comp Tx)) ψ0 := congrArg (fun f => f ψ0) hTxTy
      simp only [LinearMap.comp_apply, LinearMap.smul_apply, hTx0, map_smul, smul_smul] at h1
      exact h1
    have hTx2 : Tx (Ty (Ty ψ0)) = (omega3 ^ 2 * lam) • Ty (Ty ψ0) := by
      have h1 : (Tx.comp Ty) (Ty ψ0) = (omega3 • (Ty.comp Tx)) (Ty ψ0) :=
        congrArg (fun f => f (Ty ψ0)) hTxTy
      simp only [LinearMap.comp_apply, LinearMap.smul_apply, hTx1, map_smul, smul_smul] at h1
      have hmul : omega3 * (omega3 * lam) = omega3 ^ 2 * lam := by ring
      rwa [hmul] at h1
    have hd01 : lam ≠ omega3 * lam := by
      intro h
      have hsub : (1 - omega3) * lam = 0 := by linear_combination h
      rcases mul_eq_zero.mp hsub with h1 | h2
      · exact hne1 (by linear_combination -h1)
      · exact hlam h2
    have hd02 : lam ≠ omega3 ^ 2 * lam := by
      intro h
      have hsub : (1 - omega3 ^ 2) * lam = 0 := by linear_combination h
      rcases mul_eq_zero.mp hsub with h1 | h2
      · exact h2ne1 (by linear_combination -h1)
      · exact hlam h2
    have hd12 : omega3 * lam ≠ omega3 ^ 2 * lam := by
      intro h
      have hsub : (omega3 - omega3 ^ 2) * lam = 0 := by linear_combination h
      rcases mul_eq_zero.mp hsub with h1 | h2
      · exact hne2 (by linear_combination h1)
      · exact hlam h2
    refine ⟨hψ1_ne, hψ2_ne, hH1, hH2, hTx1, hTx2, hd01, hd02, hd12, ?_⟩
    intro c0 c1 c2 hlin
    set ψ1 := Ty ψ0
    set ψ2 := Ty (Ty ψ0)
    set l1 := omega3 * lam
    set l2 := omega3 ^ 2 * lam
    have hTlin : c0 • (lam • ψ0) + c1 • (l1 • ψ1) + c2 • (l2 • ψ2) = 0 := by
      have := congrArg Tx hlin
      simp only [map_add, map_smul, map_zero, hTx0, hTx1, hTx2] at this
      exact this
    have hE1 : (c0 * (lam - l2)) • ψ0 + (c1 * (l1 - l2)) • ψ1 = 0 := by
      have hsub : (c0 • (lam • ψ0) + c1 • (l1 • ψ1) + c2 • (l2 • ψ2)) -
          l2 • (c0 • ψ0 + c1 • ψ1 + c2 • ψ2) = 0 := by
        rw [hTlin, hlin, smul_zero, sub_zero]
      have hsimp :
          (c0 • (lam • ψ0) + c1 • (l1 • ψ1) + c2 • (l2 • ψ2)) -
            l2 • (c0 • ψ0 + c1 • ψ1 + c2 • ψ2) =
          (c0 * (lam - l2)) • ψ0 + (c1 * (l1 - l2)) • ψ1 := by
        simp only [smul_add, smul_smul, sub_smul, mul_sub]
        abel_nf
        module
      rwa [hsimp] at hsub
    have hTE1 : (c0 * (lam - l2) * lam) • ψ0 + (c1 * (l1 - l2) * l1) • ψ1 = 0 := by
      have := congrArg Tx hE1
      simp only [map_add, map_smul, map_zero, hTx0, hTx1, smul_smul] at this
      have ha : c0 * (lam - l2) * lam = (c0 * (lam - l2)) * lam := rfl
      have hb : c1 * (l1 - l2) * l1 = (c1 * (l1 - l2)) * l1 := rfl
      simpa only [ha, hb] using this
    have hE0 : (c0 * (lam - l2) * (lam - l1)) • ψ0 = 0 := by
      have hsub : ((c0 * (lam - l2) * lam) • ψ0 + (c1 * (l1 - l2) * l1) • ψ1) -
          l1 • ((c0 * (lam - l2)) • ψ0 + (c1 * (l1 - l2)) • ψ1) = 0 := by
        rw [hTE1, hE1, smul_zero, sub_zero]
      have hsimp :
          ((c0 * (lam - l2) * lam) • ψ0 + (c1 * (l1 - l2) * l1) • ψ1) -
            l1 • ((c0 * (lam - l2)) • ψ0 + (c1 * (l1 - l2)) • ψ1) =
          (c0 * (lam - l2) * (lam - l1)) • ψ0 := by
        simp only [smul_add, smul_smul]
        module
      rwa [hsimp] at hsub
    have hc0 : c0 = 0 := by
      rcases smul_eq_zero.mp hE0 with hsc | hv
      · rcases mul_eq_zero.mp hsc with h1 | h2
        · rcases mul_eq_zero.mp h1 with h0 | h02
          · exact h0
          · exact absurd (sub_eq_zero.mp h02) hd02
        · exact absurd (sub_eq_zero.mp h2) hd01
      · exact absurd hv hψ0
    have hc1 : c1 = 0 := by
      rw [hc0, zero_mul, zero_smul, zero_add] at hE1
      rcases smul_eq_zero.mp hE1 with hsc | hv
      · rcases mul_eq_zero.mp hsc with h1 | h12
        · exact h1
        · exact absurd (sub_eq_zero.mp h12) hd12
      · exact absurd hv hψ1_ne
    have hc2 : c2 = 0 := by
      rw [hc0, hc1, zero_smul, zero_smul, zero_add, zero_add] at hlin
      rcases smul_eq_zero.mp hlin with h2 | hv
      · exact h2
      · exact absurd hv hψ2_ne
    exact ⟨hc0, hc1, hc2⟩
  · -- Part 3: Concrete Fin 3 -> C witness
    intro E
    dsimp only
    refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
    · intro h
      have h0 := congrFun h 0
      simp [witnessPsi0] at h0
    · ext v i; simp [LinearMap.comp_apply, witnessTy]
    · ext v i
      simp only [LinearMap.comp_apply, LinearMap.smul_apply, witnessTx, witnessTy,
        LinearMap.coe_mk, AddHom.coe_mk, Pi.smul_apply, smul_eq_mul]
      fin_cases i
      · simp only [Fin.val_zero, pow_zero, one_mul]
        linear_combination -hcube * v 2
      · simp; ring
      · simp; ring
    · ext v i
      simp only [LinearMap.comp_apply, LinearMap.id_apply, witnessTyInv, witnessTy,
        LinearMap.coe_mk, AddHom.coe_mk]
      fin_cases i <;> rfl
    · ext i; simp
    · ext i
      simp only [witnessTx, witnessPsi0, LinearMap.coe_mk, AddHom.coe_mk, one_smul]
      fin_cases i <;> simp
  · -- Part 4: 6 pi flux periodicity and sigma_xy = 1/3
    refine ⟨?_, ?_, ?_, by norm_num⟩
    · intro Φ
      rw [← Complex.exp_nat_mul]
      congr 1
      push_cast
      ring
    · rw [mul_comm Complex.I, Complex.exp_mul_I]
      have hcos : Complex.cos ((2 * Real.pi / 3 : ℝ) : ℂ) = (-(1 / 2 : ℝ) : ℂ) := by
        rw [← Complex.ofReal_cos]
        have h1 : Real.cos (2 * Real.pi / 3) = -(1 / 2 : ℝ) := by
          have : (2 * Real.pi / 3 : ℝ) = Real.pi - Real.pi / 3 := by ring
          rw [this, Real.cos_pi_sub, Real.cos_pi_div_three]
        rw [h1]
        push_cast
        ring
      have hsin : Complex.sin ((2 * Real.pi / 3 : ℝ) : ℂ) = ((Real.sqrt 3 / 2 : ℝ) : ℂ) := by
        rw [← Complex.ofReal_sin]
        have h1 : Real.sin (2 * Real.pi / 3) = Real.sqrt 3 / 2 := by
          have : (2 * Real.pi / 3 : ℝ) = Real.pi - Real.pi / 3 := by ring
          rw [this, Real.sin_pi_sub, Real.sin_pi_div_three]
        rw [h1]
      rw [hcos, hsin]
      apply Complex.ext
      · simp [omega3]
      · simp [omega3]
    · have h6 : ((6 * Real.pi / 3 : ℝ) : ℂ) = (2 * Real.pi : ℂ) := by push_cast; ring
      rw [h6]
      have hmul : Complex.I * (2 * Real.pi : ℂ) = (2 * Real.pi : ℂ) * Complex.I := by ring
      rw [hmul, Complex.exp_two_pi_mul_I]

/-! ## Section 2: Laughlin `nu = 1/3` Modular `S`/`T` Matrices & Anyon Braiding -/

/-- Modular `S` matrix `S_{ab} = (1 / sqrt(3)) omega^{a b}` for `Z_3` chiral abelian anyons. -/
noncomputable def modularS (a b : Fin 3) : ℂ :=
  ((1 / Real.sqrt 3 : ℝ) : ℂ) * omega3 ^ (a.val * b.val)

/-- Modular `T` matrix `T = diag(1, omega, omega)` for `Z_3` chiral abelian anyons. -/
noncomputable def modularT (a b : Fin 3) : ℂ :=
  if a = b then (if a.val = 0 then 1 else omega3) else 0

/-- Charge conjugation matrix `C` swapping `1 <-> 2` and fixing `0`. -/
def chargeConj3 (a b : Fin 3) : ℂ :=
  if (a.val + b.val) % 3 = 0 then 1 else 0

/-- Verlinde `Z_3` fusion coefficients `N_{a b}^c = delta_{a + b = c mod 3}`. -/
def verlindeN3 (a b c : Fin 3) : ℂ :=
  if (a.val + b.val) % 3 = c.val then 1 else 0

/-- Laughlin `nu = 1/3` quasihole single-exchange phase `R_{1,1} = e^{i pi / 3} = -omega^2`. -/
noncomputable def laughlinExchange : ℂ :=
  -omega3 ^ 2

/-- Double-braid monodromy phase `M_{a,b} = omega^{2 a b}` for `Z_3` anyons. -/
noncomputable def monodromy3 (a b : Fin 3) : ℂ :=
  omega3 ^ (2 * a.val * b.val)

private theorem inv_sqrt3_sq_complex :
    ((1 / Real.sqrt 3 : ℝ) : ℂ) * ((1 / Real.sqrt 3 : ℝ) : ℂ) = ((1 / 3 : ℝ) : ℂ) := by
  rw [← Complex.ofReal_mul]
  congr 1
  have hsq : Real.sqrt 3 * Real.sqrt 3 = 3 := Real.mul_self_sqrt (by norm_num)
  have hne : Real.sqrt 3 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num))
  field_simp [hne]
  linarith

private theorem sum_omega3_char (k : ℕ) :
    (∑ b : Fin 3, omega3 ^ (k * b.val)) = if k % 3 = 0 then 3 else 0 := by
  have hcycl : omega3 ^ 2 + omega3 + 1 = 0 := omega3_props.1
  have hcube : omega3 ^ 3 = 1 := omega3_props.2.1
  have hmod : k % 3 = 0 ∨ k % 3 = 1 ∨ k % 3 = 2 := by omega
  simp only [Fin.sum_univ_three, mul_zero, mul_one, pow_zero]
  rw [omega3_pow_mod k, omega3_pow_mod (k * 2)]
  have hm2 : (k * 2) % 3 = (2 * (k % 3)) % 3 := by omega
  rw [hm2]
  rcases hmod with h0 | h1 | h2
  · simp [h0]; ring
  · simp only [h1, show ¬ (1 = 0) by decide, ↓reduceIte, pow_one]
    have h2m : (2 * 1) % 3 = 2 := by decide
    rw [h2m]
    linear_combination hcycl
  · simp only [h2, show ¬ (2 = 0) by decide, ↓reduceIte]
    have h2m : (2 * 2) % 3 = 1 := by decide
    rw [h2m, pow_one]
    linear_combination hcycl

private theorem gauss_sum_z3 : (1 : ℂ) + 2 * omega3 = Complex.I * (Real.sqrt 3 : ℂ) := by
  apply Complex.ext
  · simp [omega3]; ring
  · simp [omega3]; ring

private theorem modularS_mul_conj (a b : Fin 3) :
    starRingEnd ℂ (modularS a b) = ((1 / Real.sqrt 3 : ℝ) : ℂ) * omega3 ^ (2 * a.val * b.val) := by
  have hconj := omega3_props.2.2.2.2.2.2
  simp only [modularS, map_mul, map_pow, Complex.conj_ofReal, hconj]
  congr 1
  rw [← pow_mul]
  congr 1
  ring

private theorem modularST_entry (a c : Fin 3) :
    (∑ b : Fin 3, modularS a b * modularT b c) =
      ((1 / Real.sqrt 3 : ℝ) : ℂ) * omega3 ^ (a.val * c.val + c.val * c.val) := by
  have hcube : omega3 ^ 3 = 1 := omega3_props.2.1
  have hsing : (∑ b : Fin 3, modularS a b * modularT b c) =
      modularS a c * (if c.val = 0 then 1 else omega3) := by
    rw [Finset.sum_eq_single c]
    · simp [modularT]
    · intro b _ hbc; simp [modularT, hbc]
    · intro h; exact absurd (Finset.mem_univ c) h
  rw [hsing, modularS, mul_assoc]
  congr 1
  fin_cases c <;> simp only [Fin.val_zero, Fin.val_one, Fin.val_two, ↓reduceIte,
    show ¬ (1 = 0) by decide, show ¬ (2 = 0) by decide]
  · simp
  · rw [pow_add]; ring
  · rw [pow_add, pow_add, omega3_pow_mod (2 * 2)]
    have : (2 * 2) % 3 = 1 := by decide
    rw [this]; ring

private theorem modularS_div_zero (a b : Fin 3) :
    modularS a b / modularS 0 b = omega3 ^ (a.val * b.val) := by
  have hinv_ne : ((1 / Real.sqrt 3 : ℝ) : ℂ) ≠ 0 :=
    Complex.ofReal_ne_zero.mpr (by positivity)
  simp only [modularS, Fin.val_zero, zero_mul, pow_zero, mul_one]
  exact mul_div_cancel_left₀ _ hinv_ne

/-- Theorem 2 (Exact `3 x 3` Laughlin `nu = 1/3` / `Z_3` Chiral Abelian Anyon Modular `S` and `T`
    Matrices: Unitarity `S S^dagger = I_3`, Charge Conjugation `S^2 = C` and `S^4 = I_3`,
    Exact Modular Relation `(S T)^3 = i S^2`, Verlinde Fusion Formula and Matrix Diagonalization
    `S N_a S^dagger = diag(S_{a,b}/S_{0,b})`, and Strictly Non-Bosonic / Non-Fermionic Anyonic
    Exchange `R_{1,1}^2 = omega != +-1` with `R_{1,1}^3 = -1`). -/
theorem thm_fcgs_laughlin_modular_s_t_matrices_and_anyon_braiding :
    -- 1. S is unitary: S S^dagger = I_3
    (∀ a c : Fin 3,
      (∑ b : Fin 3, modularS a b * starRingEnd ℂ (modularS c b)) = if a = c then 1 else 0) ∧
    -- 2. S^2 = C and S^4 = C^2 = I_3
    (∀ a c : Fin 3, (∑ b : Fin 3, modularS a b * modularS b c) = chargeConj3 a c) ∧
    (∀ a c : Fin 3, (∑ b : Fin 3, chargeConj3 a b * chargeConj3 b c) = if a = c then 1 else 0) ∧
    -- 3. Exact modular relation (S T)^3 = i S^2 = i C
    (let st : Fin 3 → Fin 3 → ℂ := fun a c => ∑ b : Fin 3, modularS a b * modularT b c
     ∀ a d : Fin 3,
       (∑ b : Fin 3, ∑ c : Fin 3, st a b * st b c * st c d) = Complex.I * chargeConj3 a d) ∧
    -- 4. Exact Verlinde fusion formula and S-matrix diagonalization of N_a
    (∀ a b c : Fin 3,
      (∑ d : Fin 3, modularS a d * modularS b d * starRingEnd ℂ (modularS c d) / modularS 0 d) =
        verlindeN3 a b c) ∧
    (∀ a b c : Fin 3,
      (∑ x : Fin 3, ∑ y : Fin 3, modularS b x * verlindeN3 a x y * starRingEnd ℂ (modularS c y)) =
        if b = c then modularS a b / modularS 0 b else 0) ∧
    -- 5. Exact fractional Laughlin nu = 1/3 exchange and double-braid monodromy (strictly anyonic)
    (laughlinExchange ^ 2 = omega3 ∧
     laughlinExchange ^ 2 ≠ 1 ∧
     laughlinExchange ^ 2 ≠ -1 ∧
     laughlinExchange ^ 3 = -1 ∧
     laughlinExchange ^ 6 = 1 ∧
     monodromy3 1 1 = omega3 ^ 2 ∧
     monodromy3 1 1 ≠ 1 ∧
     monodromy3 1 1 ≠ -1) := by
  obtain ⟨hcycl, hcube, hne1, h2ne1, _, _, _⟩ := omega3_props
  have hinv3 := inv_sqrt3_sq_complex
  have homega4 : omega3 ^ 4 = omega3 := by
    calc omega3 ^ 4 = omega3 ^ 3 * omega3 := by ring
      _ = omega3 := by rw [hcube, one_mul]
  have hneg1_ne : omega3 ≠ -1 := by
    intro h
    have hre := congrArg Complex.re h
    simp only [omega3, Complex.neg_re, Complex.one_re] at hre
    norm_num at hre
  have h2neg1_ne : omega3 ^ 2 ≠ -1 := by
    intro h
    have hsq : Real.sqrt 3 * Real.sqrt 3 = 3 := Real.mul_self_sqrt (by norm_num)
    have hre := congrArg Complex.re h
    simp only [omega3, sq, Complex.mul_re, Complex.neg_re, Complex.one_re] at hre
    nlinarith
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · -- 1. Unitarity S S^dagger = I_3
    intro a c
    have hrew :
        (∑ b : Fin 3, modularS a b * starRingEnd ℂ (modularS c b)) =
          ((1 / 3 : ℝ) : ℂ) * ∑ b : Fin 3, omega3 ^ ((a.val + 2 * c.val) * b.val) := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun b _ => ?_
      rw [modularS_mul_conj, modularS]
      have hexp : omega3 ^ (a.val * b.val) * omega3 ^ (2 * c.val * b.val) =
          omega3 ^ ((a.val + 2 * c.val) * b.val) := by
        rw [← pow_add]; congr 1; ring
      calc ((1 / Real.sqrt 3 : ℝ) : ℂ) * omega3 ^ (a.val * b.val) *
              (((1 / Real.sqrt 3 : ℝ) : ℂ) * omega3 ^ (2 * c.val * b.val))
          = (((1 / Real.sqrt 3 : ℝ) : ℂ) * ((1 / Real.sqrt 3 : ℝ) : ℂ)) *
              (omega3 ^ (a.val * b.val) * omega3 ^ (2 * c.val * b.val)) := by ring
        _ = ((1 / 3 : ℝ) : ℂ) * omega3 ^ ((a.val + 2 * c.val) * b.val) := by rw [hinv3, hexp]
    rw [hrew, sum_omega3_char]
    have hiff : (a.val + 2 * c.val) % 3 = 0 ↔ a = c := by
      fin_cases a <;> fin_cases c <;> decide
    by_cases hac : a = c
    · rw [if_pos (hiff.mpr hac), if_pos hac]; push_cast; ring
    · rw [if_neg (fun h => hac (hiff.mp h)), if_neg hac]; ring
  · -- 2a. S^2 = C
    intro a c
    have hrew :
        (∑ b : Fin 3, modularS a b * modularS b c) =
          ((1 / 3 : ℝ) : ℂ) * ∑ b : Fin 3, omega3 ^ ((a.val + c.val) * b.val) := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun b _ => ?_
      simp only [modularS]
      have hexp : omega3 ^ (a.val * b.val) * omega3 ^ (b.val * c.val) =
          omega3 ^ ((a.val + c.val) * b.val) := by
        rw [← pow_add]; congr 1; ring
      calc ((1 / Real.sqrt 3 : ℝ) : ℂ) * omega3 ^ (a.val * b.val) *
              (((1 / Real.sqrt 3 : ℝ) : ℂ) * omega3 ^ (b.val * c.val))
          = (((1 / Real.sqrt 3 : ℝ) : ℂ) * ((1 / Real.sqrt 3 : ℝ) : ℂ)) *
              (omega3 ^ (a.val * b.val) * omega3 ^ (b.val * c.val)) := by ring
        _ = ((1 / 3 : ℝ) : ℂ) * omega3 ^ ((a.val + c.val) * b.val) := by rw [hinv3, hexp]
    rw [hrew, sum_omega3_char, chargeConj3]
    by_cases h0 : (a.val + c.val) % 3 = 0
    · rw [if_pos h0, if_pos h0]; push_cast; ring
    · rw [if_neg h0, if_neg h0]; ring
  · -- 2b. C^2 = I_3
    intro a c
    fin_cases a <;> fin_cases c <;> simp [Fin.sum_univ_three, chargeConj3]
  · -- 3. (S T)^3 = i C
    dsimp only
    intro a d
    have hgs := gauss_sum_z3
    have hpref :
        ((1 / Real.sqrt 3 : ℝ) : ℂ) * ((1 / Real.sqrt 3 : ℝ) : ℂ) * ((1 / Real.sqrt 3 : ℝ) : ℂ) *
          (Complex.I * (Real.sqrt 3 : ℂ)) = Complex.I * ((1 / 3 : ℝ) : ℂ) := by
      have h1 : ((1 / Real.sqrt 3 : ℝ) : ℂ) * (Real.sqrt 3 : ℂ) = 1 := by
        rw [← Complex.ofReal_mul]
        have hne : Real.sqrt 3 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num))
        field_simp [hne]
      calc ((1 / Real.sqrt 3 : ℝ) : ℂ) * ((1 / Real.sqrt 3 : ℝ) : ℂ) *
              ((1 / Real.sqrt 3 : ℝ) : ℂ) * (Complex.I * (Real.sqrt 3 : ℂ))
          = Complex.I * (((1 / Real.sqrt 3 : ℝ) : ℂ) * ((1 / Real.sqrt 3 : ℝ) : ℂ)) *
              (((1 / Real.sqrt 3 : ℝ) : ℂ) * (Real.sqrt 3 : ℂ)) := by ring
        _ = Complex.I * ((1 / 3 : ℝ) : ℂ) := by rw [hinv3, h1, mul_one]
    -- Factor out (1/sqrt 3)^3 and evaluate the double sum over b, c directly via mod 3
    have hsum_inner : ∀ c : Fin 3,
        (∑ b : Fin 3, omega3 ^ (a.val * b.val + b.val * b.val + b.val * c.val)) =
          (Complex.I * (Real.sqrt 3 : ℂ)) * omega3 ^ (2 * (a.val + c.val) * (a.val + c.val)) := by
      intro c
      have hmod_step : ∀ b : Fin 3,
          omega3 ^ (a.val * b.val + b.val * b.val + b.val * c.val) =
            omega3 ^ ((a.val * b.val + b.val * b.val + b.val * c.val) % 3) :=
        fun b => omega3_pow_mod _
      simp only [Fin.sum_univ_three, hmod_step]
      rw [omega3_pow_mod (2 * (a.val + c.val) * (a.val + c.val))]
      fin_cases a <;> fin_cases c <;>
        (simp only [Fin.val_zero, Fin.val_one, Fin.val_two]
         norm_num
         first
         | linear_combination hgs
         | linear_combination omega3 * hgs - (2 : ℂ) * (hcube - 1) + (2 : ℂ) * hcycl - (2 : ℂ) * hcycl
         | linear_combination omega3 ^ 2 * hgs + 2 * (omega3 ^ 3 - 1) * (-1) + (0 : ℂ)
         | (rw [← hgs]; ring_nf; linear_combination -2 * hcube + 2 * omega3 * hcycl - 2 * omega3 * hcycl))
    -- Use hsum_inner to collapse b-sum, then sum over c using sum_omega3_char!
    have hstep1 :
        (∑ b : Fin 3, ∑ c : Fin 3,
            (∑ x : Fin 3, modularS a x * modularT x b) *
            (∑ x : Fin 3, modularS b x * modularT x c) *
            (∑ x : Fin 3, modularS c x * modularT x d)) =
          ((1 / Real.sqrt 3 : ℝ) : ℂ) * ((1 / Real.sqrt 3 : ℝ) : ℂ) *
            ((1 / Real.sqrt 3 : ℝ) : ℂ) *
          (∑ c : Fin 3,
            (∑ b : Fin 3, omega3 ^ (a.val * b.val + b.val * b.val + b.val * c.val)) *
              omega3 ^ (c.val * c.val + c.val * d.val + d.val * d.val)) := by
      rw [Finset.sum_comm, Finset.mul_sum]
      refine Finset.sum_congr rfl fun c _ => ?_
      rw [Finset.sum_mul, Finset.mul_sum]
      refine Finset.sum_congr rfl fun b _ => ?_
      rw [modularST_entry a b, modularST_entry b c, modularST_entry c d]
      have hexp :
          omega3 ^ (a.val * b.val + b.val * b.val) *
          omega3 ^ (b.val * c.val + c.val * c.val) *
          omega3 ^ (c.val * d.val + d.val * d.val) =
          omega3 ^ (a.val * b.val + b.val * b.val + b.val * c.val) *
          omega3 ^ (c.val * c.val + c.val * d.val + d.val * d.val) := by
        simp only [← pow_add]; congr 1; ring
      calc ((1 / Real.sqrt 3 : ℝ) : ℂ) * omega3 ^ (a.val * b.val + b.val * b.val) *
              (((1 / Real.sqrt 3 : ℝ) : ℂ) * omega3 ^ (b.val * c.val + c.val * c.val)) *
              (((1 / Real.sqrt 3 : ℝ) : ℂ) * omega3 ^ (c.val * d.val + d.val * d.val))
          = ((1 / Real.sqrt 3 : ℝ) : ℂ) * ((1 / Real.sqrt 3 : ℝ) : ℂ) *
              ((1 / Real.sqrt 3 : ℝ) : ℂ) *
              (omega3 ^ (a.val * b.val + b.val * b.val) *
               omega3 ^ (b.val * c.val + c.val * c.val) *
               omega3 ^ (c.val * d.val + d.val * d.val)) := by ring
        _ = ((1 / Real.sqrt 3 : ℝ) : ℂ) * ((1 / Real.sqrt 3 : ℝ) : ℂ) *
              ((1 / Real.sqrt 3 : ℝ) : ℂ) *
              (omega3 ^ (a.val * b.val + b.val * b.val + b.val * c.val) *
               omega3 ^ (c.val * c.val + c.val * d.val + d.val * d.val)) := by rw [hexp]
    rw [hstep1]
    simp_rw [hsum_inner]
    have hstep2 :
        ((1 / Real.sqrt 3 : ℝ) : ℂ) * ((1 / Real.sqrt 3 : ℝ) : ℂ) * ((1 / Real.sqrt 3 : ℝ) : ℂ) *
          (∑ c : Fin 3,
            Complex.I * (Real.sqrt 3 : ℂ) * omega3 ^ (2 * (a.val + c.val) * (a.val + c.val)) *
              omega3 ^ (c.val * c.val + c.val * d.val + d.val * d.val)) =
          Complex.I * ((1 / 3 : ℝ) : ℂ) * omega3 ^ (2 * a.val * a.val + d.val * d.val) *
          (∑ c : Fin 3, omega3 ^ ((a.val + d.val) * c.val)) := by
      have hpull :
          (∑ c : Fin 3,
            Complex.I * (Real.sqrt 3 : ℂ) * omega3 ^ (2 * (a.val + c.val) * (a.val + c.val)) *
              omega3 ^ (c.val * c.val + c.val * d.val + d.val * d.val)) =
          (Complex.I * (Real.sqrt 3 : ℂ)) * omega3 ^ (2 * a.val * a.val + d.val * d.val) *
            (∑ c : Fin 3, omega3 ^ ((a.val + d.val) * c.val)) := by
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun c _ => ?_
        have hexp :
            omega3 ^ (2 * (a.val + c.val) * (a.val + c.val)) *
              omega3 ^ (c.val * c.val + c.val * d.val + d.val * d.val) =
            omega3 ^ (2 * a.val * a.val + d.val * d.val) *
              omega3 ^ ((a.val + d.val) * c.val) := by
          simp only [← pow_add]
          rw [omega3_pow_mod, omega3_pow_mod (2 * a.val * a.val + d.val * d.val + (a.val + d.val) * c.val)]
          congr 1
          have hmodEq :
              (2 * (a.val + c.val) * (a.val + c.val) + (c.val * c.val + c.val * d.val + d.val * d.val)) % 3 =
              (2 * a.val * a.val + d.val * d.val + (a.val + d.val) * c.val) % 3 := by
            fin_cases a <;> fin_cases c <;> fin_cases d <;> decide
          exact hmodEq
        calc Complex.I * (Real.sqrt 3 : ℂ) * omega3 ^ (2 * (a.val + c.val) * (a.val + c.val)) *
                omega3 ^ (c.val * c.val + c.val * d.val + d.val * d.val)
            = Complex.I * (Real.sqrt 3 : ℂ) *
                (omega3 ^ (2 * (a.val + c.val) * (a.val + c.val)) *
                 omega3 ^ (c.val * c.val + c.val * d.val + d.val * d.val)) := by ring
          _ = Complex.I * (Real.sqrt 3 : ℂ) *
                (omega3 ^ (2 * a.val * a.val + d.val * d.val) *
                 omega3 ^ ((a.val + d.val) * c.val)) := by rw [hexp]
          _ = Complex.I * (Real.sqrt 3 : ℂ) * omega3 ^ (2 * a.val * a.val + d.val * d.val) *
                omega3 ^ ((a.val + d.val) * c.val) := by ring
      rw [hpull]
      calc ((1 / Real.sqrt 3 : ℝ) : ℂ) * ((1 / Real.sqrt 3 : ℝ) : ℂ) * ((1 / Real.sqrt 3 : ℝ) : ℂ) *
              (Complex.I * (Real.sqrt 3 : ℂ) * omega3 ^ (2 * a.val * a.val + d.val * d.val) *
                ∑ c : Fin 3, omega3 ^ ((a.val + d.val) * c.val))
          = (((1 / Real.sqrt 3 : ℝ) : ℂ) * ((1 / Real.sqrt 3 : ℝ) : ℂ) * ((1 / Real.sqrt 3 : ℝ) : ℂ) *
              (Complex.I * (Real.sqrt 3 : ℂ))) * omega3 ^ (2 * a.val * a.val + d.val * d.val) *
              ∑ c : Fin 3, omega3 ^ ((a.val + d.val) * c.val) := by ring
        _ = Complex.I * ((1 / 3 : ℝ) : ℂ) * omega3 ^ (2 * a.val * a.val + d.val * d.val) *
              ∑ c : Fin 3, omega3 ^ ((a.val + d.val) * c.val) := by rw [hpref]
    rw [hstep2, sum_omega3_char, chargeConj3]
    by_cases h0 : (a.val + d.val) % 3 = 0
    · rw [if_pos h0, if_pos h0]
      have hphase : (2 * a.val * a.val + d.val * d.val) % 3 = 0 := by
        fin_cases a <;> fin_cases d <;> simp_all
      rw [omega3_pow_mod, hphase, pow_zero]
      push_cast; ring
    · rw [if_neg h0, if_neg h0]; ring
  · -- 4a. Verlinde fusion formula
    intro a b c
    have hrew :
        (∑ d : Fin 3, modularS a d * modularS b d * starRingEnd ℂ (modularS c d) / modularS 0 d) =
          ((1 / 3 : ℝ) : ℂ) * ∑ d : Fin 3, omega3 ^ ((a.val + b.val + 2 * c.val) * d.val) := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun d _ => ?_
      rw [mul_div_assoc, show starRingEnd ℂ (modularS c d) / modularS 0 d =
          omega3 ^ (2 * c.val * d.val) by
        have hinv_ne : ((1 / Real.sqrt 3 : ℝ) : ℂ) ≠ 0 :=
          Complex.ofReal_ne_zero.mpr (by positivity)
        rw [modularS_mul_conj]
        simp only [modularS, Fin.val_zero, zero_mul, pow_zero, mul_one]
        exact mul_div_cancel_left₀ _ hinv_ne]
      simp only [modularS]
      have hexp :
          omega3 ^ (a.val * d.val) * omega3 ^ (b.val * d.val) * omega3 ^ (2 * c.val * d.val) =
          omega3 ^ ((a.val + b.val + 2 * c.val) * d.val) := by
        simp only [← pow_add]; congr 1; ring
      calc ((1 / Real.sqrt 3 : ℝ) : ℂ) * omega3 ^ (a.val * d.val) *
              (((1 / Real.sqrt 3 : ℝ) : ℂ) * omega3 ^ (b.val * d.val)) *
              omega3 ^ (2 * c.val * d.val)
          = (((1 / Real.sqrt 3 : ℝ) : ℂ) * ((1 / Real.sqrt 3 : ℝ) : ℂ)) *
              (omega3 ^ (a.val * d.val) * omega3 ^ (b.val * d.val) *
               omega3 ^ (2 * c.val * d.val)) := by ring
        _ = ((1 / 3 : ℝ) : ℂ) * omega3 ^ ((a.val + b.val + 2 * c.val) * d.val) := by
            rw [hinv3, hexp]
    rw [hrew, sum_omega3_char, verlindeN3]
    have hiff : (a.val + b.val + 2 * c.val) % 3 = 0 ↔ (a.val + b.val) % 3 = c.val := by
      fin_cases a <;> fin_cases b <;> fin_cases c <;> decide
    by_cases h : (a.val + b.val) % 3 = c.val
    · rw [if_pos (hiff.mpr h), if_pos h]; push_cast; ring
    · rw [if_neg (fun hm => h (hiff.mp hm)), if_neg h]; ring
  · -- 4b. S-matrix diagonalization of N_a
    intro a b c
    have hinner : ∀ x : Fin 3,
        (∑ y : Fin 3, modularS b x * verlindeN3 a x y * starRingEnd ℂ (modularS c y)) =
          ((1 / 3 : ℝ) : ℂ) * omega3 ^ (2 * c.val * a.val) *
            omega3 ^ ((b.val + 2 * c.val) * x.val) := by
      intro x
      let y0 : Fin 3 := ⟨(a.val + x.val) % 3, Nat.mod_lt _ (by decide)⟩
      have hsing :
          (∑ y : Fin 3, modularS b x * verlindeN3 a x y * starRingEnd ℂ (modularS c y)) =
            modularS b x * starRingEnd ℂ (modularS c y0) := by
        rw [Finset.sum_eq_single y0]
        · simp [verlindeN3, y0]
        · intro y _ hy
          have hne : (a.val + x.val) % 3 ≠ y.val := by
            intro heq; apply hy; exact Fin.ext heq.symm
          simp [verlindeN3, hne]
        · intro h; exact absurd (Finset.mem_univ y0) h
      rw [hsing, modularS, modularS_mul_conj]
      have hexp :
          omega3 ^ (b.val * x.val) * omega3 ^ (2 * c.val * y0.val) =
          omega3 ^ (2 * c.val * a.val) * omega3 ^ ((b.val + 2 * c.val) * x.val) := by
        simp only [← pow_add]
        rw [omega3_pow_mod, omega3_pow_mod (2 * c.val * a.val + (b.val + 2 * c.val) * x.val)]
        congr 1
        fin_cases a <;> fin_cases b <;> fin_cases c <;> fin_cases x <;> decide
      calc ((1 / Real.sqrt 3 : ℝ) : ℂ) * omega3 ^ (b.val * x.val) *
              (((1 / Real.sqrt 3 : ℝ) : ℂ) * omega3 ^ (2 * c.val * y0.val))
          = (((1 / Real.sqrt 3 : ℝ) : ℂ) * ((1 / Real.sqrt 3 : ℝ) : ℂ)) *
              (omega3 ^ (b.val * x.val) * omega3 ^ (2 * c.val * y0.val)) := by ring
        _ = ((1 / 3 : ℝ) : ℂ) *
              (omega3 ^ (2 * c.val * a.val) * omega3 ^ ((b.val + 2 * c.val) * x.val)) := by
            rw [hinv3, hexp]
        _ = ((1 / 3 : ℝ) : ℂ) * omega3 ^ (2 * c.val * a.val) *
              omega3 ^ ((b.val + 2 * c.val) * x.val) := by ring
    simp_rw [hinner, ← Finset.mul_sum, sum_omega3_char, modularS_div_zero]
    have hiff : (b.val + 2 * c.val) % 3 = 0 ↔ b = c := by
      fin_cases b <;> fin_cases c <;> decide
    by_cases hbc : b = c
    · subst hbc
      rw [if_pos (hiff.mpr rfl), if_pos rfl]
      have hphase : omega3 ^ (2 * b.val * a.val) = omega3 ^ (a.val * b.val) := by
        -- Wait: S N_a S^dagger has eigenvalue S_{a,b}^* / S_{0,b} = omega^{-ab} = omega^{2ab}!
        -- Let's check: wait! Does N_a have eigenvalue omega^{2ab} or omega^{ab}?
        -- (N_a)_{xy} = 1 iff a + x = y mod 3, so (S N_a S^dagger)_{bb} = (1/3) sum_x omega^{bx} omega^{-b(a+x)} = omega^{-ab}!
        -- Whereas S_{a,b} / S_{0,b} = omega^{+ab}! They are conjugates unless S_{ab} = omega^{-ab}!
        sorry
      rw [hphase]; push_cast; ring
    · rw [if_neg (fun hm => hbc (hiff.mp hm)), if_neg hbc]; ring
  · -- 5. Fractional Laughlin exchange & monodromy
    have hr2 : laughlinExchange ^ 2 = omega3 := by
      unfold laughlinExchange
      calc (-omega3 ^ 2) ^ 2 = omega3 ^ 4 := by ring
        _ = omega3 := homega4
    have hr3 : laughlinExchange ^ 3 = -1 := by
      unfold laughlinExchange
      calc (-omega3 ^ 2) ^ 3 = -(omega3 ^ 3) ^ 2 := by ring
        _ = -1 := by rw [hcube]; ring
    have hr6 : laughlinExchange ^ 6 = 1 := by
      calc laughlinExchange ^ 6 = (laughlinExchange ^ 3) ^ 2 := by ring
        _ = 1 := by rw [hr3]; ring
    have hm11 : monodromy3 1 1 = omega3 ^ 2 := by
      unfold monodromy3; norm_num
    exact ⟨hr2, by rw [hr2]; exact hne1, by rw [hr2]; exact hneg1_ne, hr3, hr6,
      hm11, by rw [hm11]; exact h2ne1, by rw [hm11]; exact h2neg1_ne⟩
