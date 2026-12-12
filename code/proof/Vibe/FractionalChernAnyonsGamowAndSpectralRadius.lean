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
strict `E^{-1/2}` tunneling monotonicity, and the 3D `O(a^2)` anisotropy hierarchy at unit
Cartesian spacing comparing `Z^3` (`1/12`), 12-neighbor `FCC` (`1/24`, `2x` reduction), and the
exact `D_4` 3D-projected 18-neighbor stencil (`0`) (`Theorem 3`); exact finite-dimensional
symmetric nonnegative Collatz-Wielandt / Rayleigh-Ritz two-sided spectral radius enclosure
(`Theorem 4`); and definition-connected certificates for torus Fock dimensions, `{3,4,3,4}`
Steinberg growth `18 < lambda_growth < 19`, and Collatz-Wielandt bracket gap (`Theorem 5`).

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
    · apply LinearMap.ext; intro v; funext i
      simp [LinearMap.comp_apply, witnessTy]
    · apply LinearMap.ext; intro v; funext i
      simp only [LinearMap.comp_apply, LinearMap.smul_apply, witnessTx, witnessTy,
        LinearMap.coe_mk, AddHom.coe_mk, Pi.smul_apply, smul_eq_mul]
      fin_cases i
      · simp only [pow_zero, one_mul]
        have hidx : (⟨(0 + 2) % 3, by decide⟩ : Fin 3) = 2 := rfl
        rw [hidx]
        linear_combination -hcube * v 2
      · simp
      · simp; ring
    · apply LinearMap.ext; intro v; funext i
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
  have hmod : k % 3 = 0 ∨ k % 3 = 1 ∨ k % 3 = 2 := by omega
  simp only [Fin.sum_univ_three, Fin.val_zero, Fin.val_one, Fin.val_two, mul_zero, mul_one, pow_zero]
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
  · simp [omega3]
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
  have hsing : (∑ b : Fin 3, modularS a b * modularT b c) =
      modularS a c * (if c.val = 0 then 1 else omega3) := by
    rw [Finset.sum_eq_single c]
    · simp [modularT]
    · intro b _ hbc; simp [modularT, hbc]
    · intro h; exact absurd (Finset.mem_univ c) h
  rw [hsing, modularS, mul_assoc]
  congr 1
  fin_cases c
  · simp
  · simp only [show ¬ (1 = 0) by decide, ↓reduceIte, mul_one, pow_add]; ring
  · simp only [show ¬ (2 = 0) by decide, ↓reduceIte]
    rw [pow_add, omega3_pow_mod (2 * 2)]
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
    `S^dagger N_a S = diag(S_{a,b}/S_{0,b})`, and Strictly Non-Bosonic / Non-Fermionic Anyonic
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
      (∑ x : Fin 3, ∑ y : Fin 3, starRingEnd ℂ (modularS b x) * verlindeN3 a x y * modularS c y) =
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
  obtain ⟨_, hcube, hne1, h2ne1, _, _, _⟩ := omega3_props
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
    · subst hac
      have h3 : (a.val + 2 * a.val) % 3 = 0 := by omega
      simp only [h3, ↓reduceIte]; push_cast; ring
    · simp only [show ¬ ((a.val + 2 * c.val) % 3 = 0) from fun h => hac (hiff.mp h), hac, ↓reduceIte]; ring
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
    · simp only [h0, ↓reduceIte]; push_cast; ring
    · simp only [h0, ↓reduceIte]; ring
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
        have hreal : (1 / Real.sqrt 3) * Real.sqrt 3 = 1 := by field_simp [hne]
        rw [hreal, Complex.ofReal_one]
      calc ((1 / Real.sqrt 3 : ℝ) : ℂ) * ((1 / Real.sqrt 3 : ℝ) : ℂ) *
              ((1 / Real.sqrt 3 : ℝ) : ℂ) * (Complex.I * (Real.sqrt 3 : ℂ))
          = Complex.I * (((1 / Real.sqrt 3 : ℝ) : ℂ) * ((1 / Real.sqrt 3 : ℝ) : ℂ)) *
              (((1 / Real.sqrt 3 : ℝ) : ℂ) * (Real.sqrt 3 : ℂ)) := by ring
        _ = Complex.I * ((1 / 3 : ℝ) : ℂ) := by rw [hinv3, h1, mul_one]
    have hsum_inner : ∀ c : Fin 3,
        (∑ b : Fin 3, omega3 ^ (a.val * b.val + b.val * b.val + b.val * c.val)) =
          (Complex.I * (Real.sqrt 3 : ℂ)) * omega3 ^ (2 * (a.val + c.val) * (a.val + c.val)) := by
      intro c
      have hmod_step : ∀ b : Fin 3,
          omega3 ^ (a.val * b.val + b.val * b.val + b.val * c.val) =
            omega3 ^ ((a.val * b.val + b.val * b.val + b.val * c.val) % 3) :=
        fun b => omega3_pow_mod _
      simp only [Fin.sum_univ_three, hmod_step]
      rw [omega3_pow_mod (2 * (a.val + c.val) * (a.val + c.val)), ← hgs]
      have hcase : ∀ s : ℕ, s = 0 ∨ s = 1 ∨ s = 2 →
          omega3 ^ 0 + omega3 ^ ((1 + s) % 3) + omega3 ^ ((4 + 2 * s) % 3) =
            (1 + 2 * omega3) * omega3 ^ ((2 * s * s) % 3) := by
        intro s hs
        rcases hs with rfl | rfl | rfl
        · norm_num; ring
        · norm_num; linear_combination -2 * hcube
        · norm_num; linear_combination -2 * hcube
      have hgoal :
          omega3 ^ ((a.val * 0 + 0 * 0 + 0 * c.val) % 3) +
          omega3 ^ ((a.val * 1 + 1 * 1 + 1 * c.val) % 3) +
          omega3 ^ ((a.val * 2 + 2 * 2 + 2 * c.val) % 3) =
          (1 + 2 * omega3) * omega3 ^ ((2 * (a.val + c.val) * (a.val + c.val)) % 3) := by
        set s := (a.val + c.val) % 3
        have hs : s = 0 ∨ s = 1 ∨ s = 2 := by omega
        have he0 : (a.val * 0 + 0 * 0 + 0 * c.val) % 3 = 0 := by omega
        have he1 : (a.val * 1 + 1 * 1 + 1 * c.val) % 3 = (1 + s) % 3 := by omega
        have he2 : (a.val * 2 + 2 * 2 + 2 * c.val) % 3 = (4 + 2 * s) % 3 := by omega
        have he3 : (2 * (a.val + c.val) * (a.val + c.val)) % 3 = (2 * s * s) % 3 := by
          fin_cases a <;> fin_cases c <;> decide
        rw [he0, he1, he2, he3]
        exact hcase s hs
      simpa only [Fin.val_zero, Fin.val_one, Fin.val_two] using hgoal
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
          fin_cases a <;> fin_cases c <;> fin_cases d <;> decide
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
    · simp only [h0, ↓reduceIte]
      have hphase : (2 * a.val * a.val + d.val * d.val) % 3 = 0 := by
        fin_cases a <;> fin_cases d <;> simp_all
      rw [omega3_pow_mod, hphase, pow_zero]
      push_cast; ring
    · simp only [h0, ↓reduceIte]; ring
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
    · simp only [hiff.mpr h, h, ↓reduceIte]; push_cast; ring
    · simp only [show ¬ ((a.val + b.val + 2 * c.val) % 3 = 0) from fun hm => h (hiff.mp hm), h, ↓reduceIte]; ring
  · -- 4b. S-matrix diagonalization S^dagger N_a S = diag(S_{a,b} / S_{0,b})
    intro a b c
    have hinner : ∀ x : Fin 3,
        (∑ y : Fin 3, starRingEnd ℂ (modularS b x) * verlindeN3 a x y * modularS c y) =
          ((1 / 3 : ℝ) : ℂ) * omega3 ^ (c.val * a.val) *
            omega3 ^ ((2 * b.val + c.val) * x.val) := by
      intro x
      let y0 : Fin 3 := ⟨(a.val + x.val) % 3, Nat.mod_lt _ (by decide)⟩
      have hsing :
          (∑ y : Fin 3, starRingEnd ℂ (modularS b x) * verlindeN3 a x y * modularS c y) =
            starRingEnd ℂ (modularS b x) * modularS c y0 := by
        rw [Finset.sum_eq_single y0]
        · simp [verlindeN3, y0]
        · intro y _ hy
          have hne : (a.val + x.val) % 3 ≠ y.val := by
            intro heq; apply hy; exact Fin.ext heq.symm
          simp [verlindeN3, hne]
        · intro h; exact absurd (Finset.mem_univ y0) h
      rw [hsing, modularS_mul_conj, modularS]
      have hexp :
          omega3 ^ (2 * b.val * x.val) * omega3 ^ (c.val * y0.val) =
          omega3 ^ (c.val * a.val) * omega3 ^ ((2 * b.val + c.val) * x.val) := by
        simp only [← pow_add]
        rw [omega3_pow_mod, omega3_pow_mod (c.val * a.val + (2 * b.val + c.val) * x.val)]
        congr 1
        fin_cases a <;> fin_cases b <;> fin_cases c <;> fin_cases x <;> decide
      calc ((1 / Real.sqrt 3 : ℝ) : ℂ) * omega3 ^ (2 * b.val * x.val) *
              (((1 / Real.sqrt 3 : ℝ) : ℂ) * omega3 ^ (c.val * y0.val))
          = (((1 / Real.sqrt 3 : ℝ) : ℂ) * ((1 / Real.sqrt 3 : ℝ) : ℂ)) *
              (omega3 ^ (2 * b.val * x.val) * omega3 ^ (c.val * y0.val)) := by ring
        _ = ((1 / 3 : ℝ) : ℂ) *
              (omega3 ^ (c.val * a.val) * omega3 ^ ((2 * b.val + c.val) * x.val)) := by
            rw [hinv3, hexp]
        _ = ((1 / 3 : ℝ) : ℂ) * omega3 ^ (c.val * a.val) *
              omega3 ^ ((2 * b.val + c.val) * x.val) := by ring
    simp_rw [hinner, ← Finset.mul_sum, sum_omega3_char, modularS_div_zero]
    have hiff : (2 * b.val + c.val) % 3 = 0 ↔ b = c := by
      fin_cases b <;> fin_cases c <;> decide
    by_cases hbc : b = c
    · subst hbc
      simp only [hiff.mpr rfl, ↓reduceIte]
      rw [mul_comm b.val a.val]
      push_cast; ring
    · simp only [show ¬ ((2 * b.val + c.val) % 3 = 0) from fun hm => hbc (hiff.mp hm), hbc, ↓reduceIte]; ring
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

/-! ## Section 3: Gamow WKB Coulomb Barrier Integral & 3D `D_4` vs `FCC` vs `Z^3` Isotropy -/

/-- Exact antiderivative `F(theta) = theta - (1/2) sin(2 theta)` of `2 sin^2(theta)`. -/
noncomputable def gamowPrim (θ : ℝ) : ℝ :=
  θ - (1 / 2 : ℝ) * Real.sin (2 * θ)

/-- Exact Gamow WKB tunneling exponent `G = (pi * Z_1 Z_2 e^2 / hbar) * sqrt(2 m / E)`. -/
noncomputable def gamowExponent (coulombStrength mass energy hbar : ℝ) : ℝ :=
  (Real.pi * coulombStrength / hbar) * Real.sqrt (2 * mass / energy)

/-- 6 nearest-neighbor vectors of the 3D cubic lattice `Z^3`. -/
def z3Neighbor (i : Fin 6) (μ : Fin 3) : ℤ :=
  if i.val / 2 = μ.val then (if i.val % 2 = 0 then 1 else -1) else 0

/-- 12 nearest-neighbor vectors `(+-1, +-1, 0)` of the 3D `FCC` lattice. -/
def fcc12Neighbor (i : Fin 12) (μ : Fin 3) : ℤ :=
  match i.val, μ.val with
  | 0, 0 => 1  | 0, 1 => 1
  | 1, 0 => 1  | 1, 1 => -1
  | 2, 0 => -1 | 2, 1 => 1
  | 3, 0 => -1 | 3, 1 => -1
  | 4, 0 => 1  | 4, 2 => 1
  | 5, 0 => 1  | 5, 2 => -1
  | 6, 0 => -1 | 6, 2 => 1
  | 7, 0 => -1 | 7, 2 => -1
  | 8, 1 => 1  | 8, 2 => 1
  | 9, 1 => 1  | 9, 2 => -1
  | 10, 1 => -1 | 10, 2 => 1
  | 11, 1 => -1 | 11, 2 => -1
  | _, _ => 0

/-- Embed a 3D wavevector `(k_0, k_1, k_2)` into 4D with `k_3 = 0` (`D_4` 3D slice). -/
def embed3to4 (k : Fin 3 → ℝ) (μ : Fin 4) : ℝ :=
  if h : μ.val < 3 then k ⟨μ.val, h⟩ else 0

private theorem fcc12_dot_eval (k : Fin 3 → ℝ) (i : Fin 12) :
    (∑ μ : Fin 3, (fcc12Neighbor i μ : ℝ) * k μ) =
      match i.val with
      | 0 => k 0 + k 1 | 1 => k 0 - k 1 | 2 => -k 0 + k 1 | 3 => -k 0 - k 1
      | 4 => k 0 + k 2 | 5 => k 0 - k 2 | 6 => -k 0 + k 2 | 7 => -k 0 - k 2
      | 8 => k 1 + k 2 | 9 => k 1 - k 2 | 10 => -k 1 + k 2 | _ => -k 1 - k 2 := by
  fin_cases i <;> simp [Fin.sum_univ_three, fcc12Neighbor] <;> ring

private theorem fcc12_moments (k : Fin 3 → ℝ) :
    (∑ i : Fin 12, (∑ μ : Fin 3, (fcc12Neighbor i μ : ℝ) * k μ) ^ 2) =
      8 * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2) ∧
    (∑ i : Fin 12, (∑ μ : Fin 3, (fcc12Neighbor i μ : ℝ) * k μ) ^ 4) =
      12 * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2) ^ 2 - 4 * (k 0 ^ 4 + k 1 ^ 4 + k 2 ^ 4) := by
  simp_rw [fcc12_dot_eval]
  constructor <;>
    (simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, Fin.val_zero, Fin.val_succ]
     ring)

/-- Theorem 3 (Exact Gamow WKB Coulomb-Barrier Integral `2 int_0^{pi/2} sin^2 theta d theta = pi / 2`,
    Exact `u = cos^2 theta` Coulomb Substitution, `E^{-1/2}` Scaling and Exponential Tunneling
    Monotonicity, and the 3D Discrete Laplacian `O(a^2)` Anisotropy Hierarchy at Unit Cartesian
    Grid Spacing: `Z^3` Retains Full Cubic Anisotropy `1/12`, 12-Neighbor `FCC` Reduces It by `2x`
    to `1/24`, and the `D_4` 3D-Projected 18-Neighbor Stencil Eliminates `O(a^2)` Anisotropy). -/
theorem thm_fcgs_gamow_coulomb_wkb_integral_and_d4_isotropy :
    -- 1. Exact antiderivative and pi/2 Gamow barrier integral evaluation
    ((∀ θ : ℝ, HasDerivAt gamowPrim (2 * Real.sin θ ^ 2) θ) ∧
     gamowPrim (Real.pi / 2) - gamowPrim 0 = Real.pi / 2 ∧
     (∀ θ : ℝ, 0 < θ → θ < Real.pi / 2 →
       let u := Real.cos θ ^ 2
       0 < u ∧ u < 1 ∧
       Real.sqrt ((1 - u) / u) * (2 * Real.sin θ * Real.cos θ) = 2 * Real.sin θ ^ 2)) ∧
    -- 2. Exact Gamow exponent scaling and tunneling transmission monotonicity
    (∀ (g m hbar : ℝ), 0 < g → 0 < m → 0 < hbar →
      (∀ E : ℝ, 0 < E →
        0 < gamowExponent g m E hbar ∧
        0 < Real.exp (-gamowExponent g m E hbar) ∧
        Real.exp (-gamowExponent g m E hbar) < 1) ∧
      (∀ E1 E2 : ℝ, 0 < E1 → 0 < E2 →
        gamowExponent g m E1 hbar * Real.sqrt E1 = gamowExponent g m E2 hbar * Real.sqrt E2) ∧
      (∀ E1 E2 : ℝ, 0 < E1 → E1 < E2 →
        Real.exp (-gamowExponent g m E1 hbar) < Real.exp (-gamowExponent g m E2 hbar))) ∧
    (∀ (g1 g2 m E hbar : ℝ), 0 < g1 → g1 < g2 → 0 < m → 0 < E → 0 < hbar →
      Real.exp (-gamowExponent g2 m E hbar) < Real.exp (-gamowExponent g1 m E hbar)) ∧
    -- 3. 3D lattice Laplacian 4th-moment isotropy hierarchy: Z^3 vs FCC-12 vs D_4-projected 18-neighbor
    ((∀ k : Fin 3 → ℝ,
        (∑ i : Fin 6, (∑ μ : Fin 3, (z3Neighbor i μ : ℝ) * k μ) ^ 2) =
          2 * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2) ∧
        (∑ i : Fin 6, (∑ μ : Fin 3, (z3Neighbor i μ : ℝ) * k μ) ^ 4) =
          2 * (k 0 ^ 4 + k 1 ^ 4 + k 2 ^ 4)) ∧
     (1 ^ 4 + 1 ^ 4 + 1 ^ 4 : ℝ) ≠ (3 / 5 : ℝ) * (1 ^ 2 + 1 ^ 2 + 1 ^ 2 : ℝ) ^ 2 ∧
     (∀ k : Fin 3 → ℝ,
        (∑ i : Fin 12, (∑ μ : Fin 3, (fcc12Neighbor i μ : ℝ) * k μ) ^ 2) =
          8 * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2) ∧
        (∑ i : Fin 12, (∑ μ : Fin 3, (fcc12Neighbor i μ : ℝ) * k μ) ^ 4) =
          12 * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2) ^ 2 - 4 * (k 0 ^ 4 + k 1 ^ 4 + k 2 ^ 4)) ∧
     (∀ k : Fin 3 → ℝ,
        (∑ r : Fin 24, (∑ μ : Fin 4, (root24 r μ : ℝ) * embed3to4 k μ) ^ 2) =
          12 * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2) ∧
        (∑ r : Fin 24, (∑ μ : Fin 4, (root24 r μ : ℝ) * embed3to4 k μ) ^ 4) =
          12 * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2) ^ 2)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · -- Part 1: Gamow WKB integral
    refine ⟨?_, ?_, ?_⟩
    · intro θ
      unfold gamowPrim
      have h1 : HasDerivAt (fun x : ℝ => x) 1 θ := hasDerivAt_id θ
      have h2 : HasDerivAt (fun x : ℝ => 2 * x) 2 θ := by
        simpa using (hasDerivAt_id θ).const_mul (2 : ℝ)
      have h3 : HasDerivAt (fun x : ℝ => Real.sin (2 * x)) (Real.cos (2 * θ) * 2) θ :=
        (Real.hasDerivAt_sin (2 * θ)).comp θ h2
      have h4 : HasDerivAt (fun x : ℝ => (1 / 2 : ℝ) * Real.sin (2 * x))
          ((1 / 2 : ℝ) * (Real.cos (2 * θ) * 2)) θ := h3.const_mul (1 / 2 : ℝ)
      have h5 := h1.sub h4
      have htrig : 1 - (1 / 2 : ℝ) * (Real.cos (2 * θ) * 2) = 2 * Real.sin θ ^ 2 := by
        rw [Real.cos_two_mul']
        linarith [Real.sin_sq_add_cos_sq θ]
      rwa [htrig] at h5
    · unfold gamowPrim
      have h2 : 2 * (Real.pi / 2) = Real.pi := by ring
      rw [h2, Real.sin_pi]
      norm_num
    · intro θ hθ0 hθpi
      dsimp only
      have hcos_pos : 0 < Real.cos θ := Real.cos_pos_of_mem_Ioo ⟨by linarith, hθpi⟩
      have hsin_pos : 0 < Real.sin θ := Real.sin_pos_of_pos_of_lt_pi hθ0 (by linarith)
      have hpyth : Real.sin θ ^ 2 + Real.cos θ ^ 2 = 1 := Real.sin_sq_add_cos_sq θ
      have hu_pos : 0 < Real.cos θ ^ 2 := sq_pos_of_pos hcos_pos
      have hu_lt1 : Real.cos θ ^ 2 < 1 := by nlinarith [sq_pos_of_pos hsin_pos]
      refine ⟨hu_pos, hu_lt1, ?_⟩
      have hsub : 1 - Real.cos θ ^ 2 = Real.sin θ ^ 2 := by linarith
      rw [hsub, Real.sqrt_div (sq_nonneg _), Real.sqrt_sq (le_of_lt hsin_pos),
        Real.sqrt_sq (le_of_lt hcos_pos)]
      have hcne : Real.cos θ ≠ 0 := ne_of_gt hcos_pos
      field_simp [hcne]
  · -- Part 2a: Gamow exponent properties and E monotonicity
    intro g m hbar hg hm hh
    have hpi : 0 < Real.pi := Real.pi_pos
    refine ⟨?_, ?_, ?_⟩
    · intro E hE
      have hG : 0 < gamowExponent g m E hbar := by
        unfold gamowExponent
        have hsq : 0 < Real.sqrt (2 * m / E) := Real.sqrt_pos.mpr (by positivity)
        positivity
      refine ⟨hG, Real.exp_pos _, ?_⟩
      rw [Real.exp_lt_one_iff]
      linarith
    · intro E1 E2 hE1 hE2
      unfold gamowExponent
      have h1 : Real.sqrt (2 * m / E1) * Real.sqrt E1 = Real.sqrt (2 * m) := by
        rw [← Real.sqrt_mul (by positivity)]
        have hne : E1 ≠ 0 := ne_of_gt hE1
        congr 1; field_simp [hne]
      have h2 : Real.sqrt (2 * m / E2) * Real.sqrt E2 = Real.sqrt (2 * m) := by
        rw [← Real.sqrt_mul (by positivity)]
        have hne : E2 ≠ 0 := ne_of_gt hE2
        congr 1; field_simp [hne]
      calc (Real.pi * g / hbar) * Real.sqrt (2 * m / E1) * Real.sqrt E1
          = (Real.pi * g / hbar) * (Real.sqrt (2 * m / E1) * Real.sqrt E1) := by ring
        _ = (Real.pi * g / hbar) * Real.sqrt (2 * m) := by rw [h1]
        _ = (Real.pi * g / hbar) * (Real.sqrt (2 * m / E2) * Real.sqrt E2) := by rw [h2]
        _ = (Real.pi * g / hbar) * Real.sqrt (2 * m / E2) * Real.sqrt E2 := by ring
    · intro E1 E2 hE1 hlt
      have hE2 : 0 < E2 := lt_trans hE1 hlt
      apply Real.exp_lt_exp.mpr
      unfold gamowExponent
      have hdiv : 2 * m / E2 < 2 * m / E1 := by
        rw [div_lt_div_iff₀ hE2 hE1]
        nlinarith
      have hsq : Real.sqrt (2 * m / E2) < Real.sqrt (2 * m / E1) :=
        Real.sqrt_lt_sqrt (by positivity) hdiv
      have hpref : 0 < Real.pi * g / hbar := by positivity
      nlinarith
  · -- Part 2b: Gamow anti-monotonicity in Coulomb strength g = Z_1 Z_2 e^2
    intro g1 g2 m E hbar hg1 hlt hm hE hh
    apply Real.exp_lt_exp.mpr
    unfold gamowExponent
    have hpi : 0 < Real.pi := Real.pi_pos
    have hsq : 0 < Real.sqrt (2 * m / E) := Real.sqrt_pos.mpr (by positivity)
    have hfrac : Real.pi * g1 / hbar < Real.pi * g2 / hbar := by
      rw [div_lt_div_iff₀ hh hh]
      have hpih : 0 < Real.pi * hbar := mul_pos hpi hh
      nlinarith
    nlinarith
  · -- Part 3: 3D Z^3 vs FCC-12 vs D_4-projected 18-neighbor isotropy hierarchy
    refine ⟨?_, by norm_num, fcc12_moments, ?_⟩
    · intro k
      constructor <;>
        (simp only [Fin.sum_univ_six, Fin.sum_univ_three, z3Neighbor]
         norm_num
         ring)
    · intro k
      have hsq := root24_sum_dot_sq (R := ℝ) (embed3to4 k)
      have hp4 := root24_sum_dot_pow4 (R := ℝ) (embed3to4 k)
      have hsum : (∑ μ : Fin 4, embed3to4 k μ ^ 2) = k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2 := by
        simp [Fin.sum_univ_four, embed3to4]
      rw [hsum] at hsq hp4
      exact ⟨hsq, hp4⟩

/-! ## Section 4: Collatz-Wielandt & Rayleigh-Ritz Two-Sided Spectral Radius Enclosure -/

/-- Matrix-vector product `(A x)_i = sum_j A_{ij} x_j` on `Fin n`. -/
def matVec {n : ℕ} (A : Fin n → Fin n → ℝ) (x : Fin n → ℝ) (i : Fin n) : ℝ :=
  ∑ j : Fin n, A i j * x j

/-- Rayleigh quotient `R(A, v) = (v^T A v) / (v^T v)`. -/
noncomputable def rayleighQuotient {n : ℕ} (A : Fin n → Fin n → ℝ) (v : Fin n → ℝ) : ℝ :=
  (∑ i : Fin n, v i * matVec A v i) / (∑ i : Fin n, v i ^ 2)

/-- Collatz-Wielandt lower quotient `min_i ((A v)_i / v_i)`. -/
noncomputable def cwMin {n : ℕ} (hn : 0 < n) (A : Fin n → Fin n → ℝ) (v : Fin n → ℝ) : ℝ :=
  have : Nonempty (Fin n) := ⟨⟨0, hn⟩⟩
  Finset.univ.inf' Finset.univ_nonempty (fun i => matVec A v i / v i)

/-- Collatz-Wielandt upper quotient `max_i ((A v)_i / v_i)`. -/
noncomputable def cwMax {n : ℕ} (hn : 0 < n) (A : Fin n → Fin n → ℝ) (v : Fin n → ℝ) : ℝ :=
  have : Nonempty (Fin n) := ⟨⟨0, hn⟩⟩
  Finset.univ.sup' Finset.univ_nonempty (fun i => matVec A v i / v i)

/-- Concrete `2 x 2` nonnegative symmetric witness `[[0, 2], [2, 3]]` with Perron root `rho = 4`. -/
def cwWitnessMat : Fin 2 → Fin 2 → ℝ
  | 0, 0 => 0 | 0, 1 => 2
  | 1, 0 => 2 | 1, 1 => 3

/-- Exact Perron eigenvector `(1, 2)` for `cwWitnessMat` (`A u = 4 u`). -/
def cwWitnessPerron : Fin 2 → ℝ
  | 0 => 1
  | 1 => 2

/-- Positive test vector `(2, 3)` bracketing `rho = 4` between `3` and `13/3`. -/
def cwWitnessTest : Fin 2 → ℝ
  | 0 => 2
  | 1 => 3

/-- Theorem 4 (Exact Collatz-Wielandt & Rayleigh-Ritz Two-Sided Spectral Radius Enclosure:
    for any finite nonnegative symmetric matrix `A` and strictly positive test vector `v > 0`,
    `cwMin A v <= R(A, v) <= cwMax A v`, every real eigenpair `(lambda, u)` with `u != 0` obeys
    `|lambda| <= cwMax A v`, and every strictly positive Perron eigenpair `(rho, u)` obeys
    `cwMin A v <= rho <= cwMax A v`, paired with a concrete `Fin 2` witness). -/
theorem thm_fcgs_collatz_wielandt_perron_frobenius_enclosure :
    (∀ {n : ℕ} (hn : 0 < n) (A : Fin n → Fin n → ℝ) (v : Fin n → ℝ),
      (∀ i j, A i j = A j i) →
      (∀ i j, 0 ≤ A i j) →
      (∀ i, 0 < v i) →
      (cwMin hn A v ≤ rayleighQuotient A v ∧ rayleighQuotient A v ≤ cwMax hn A v) ∧
      (∀ (lam : ℝ) (u : Fin n → ℝ),
        (∃ k : Fin n, u k ≠ 0) →
        (∀ i : Fin n, matVec A u i = lam * u i) →
        |lam| ≤ cwMax hn A v) ∧
      (∀ (rho : ℝ) (u : Fin n → ℝ),
        (∀ i : Fin n, 0 < u i) →
        (∀ i : Fin n, matVec A u i = rho * u i) →
        cwMin hn A v ≤ rho ∧ rho ≤ cwMax hn A v)) ∧
    -- Concrete Fin 2 non-vacuity witness: [[0,2],[2,3]], rho = 4, test v = (2,3) -> [3, 13/3]
    ((∀ i j, cwWitnessMat i j = cwWitnessMat j i) ∧
     (∀ i j, 0 ≤ cwWitnessMat i j) ∧
     (∀ i, matVec cwWitnessMat cwWitnessPerron i = 4 * cwWitnessPerron i) ∧
     cwMin (by decide : 0 < 2) cwWitnessMat cwWitnessTest = 3 ∧
     rayleighQuotient cwWitnessMat cwWitnessTest = (51 : ℝ) / 13 ∧
     cwMax (by decide : 0 < 2) cwWitnessMat cwWitnessTest = (13 : ℝ) / 3) := by
  refine ⟨?_, ?_⟩
  · intro n hn A v hSym hNonneg hv
    have : Nonempty (Fin n) := ⟨⟨0, hn⟩⟩
    have hmin_le : ∀ i : Fin n, cwMin hn A v ≤ matVec A v i / v i := fun i =>
      Finset.inf'_le (fun j => matVec A v j / v j) (Finset.mem_univ i)
    have hle_max : ∀ i : Fin n, matVec A v i / v i ≤ cwMax hn A v := fun i =>
      Finset.le_sup' (fun j => matVec A v j / v j) (Finset.mem_univ i)
    refine ⟨?_, ?_, ?_⟩
    · -- 1. cwMin <= Rayleigh <= cwMax
      have hden_pos : 0 < ∑ i : Fin n, v i ^ 2 := by
        apply Finset.sum_pos
        · intro i _; exact sq_pos_of_pos (hv i)
        · exact Finset.univ_nonempty
      have hnum_lo : cwMin hn A v * ∑ i : Fin n, v i ^ 2 ≤ ∑ i : Fin n, v i * matVec A v i := by
        rw [Finset.mul_sum]
        apply Finset.sum_le_sum
        intro i _
        have hvi : 0 < v i := hv i
        have h1 : cwMin hn A v * v i ≤ matVec A v i := by
          have := mul_le_mul_of_nonneg_right (hmin_le i) (le_of_lt hvi)
          rwa [div_mul_cancel₀ _ (ne_of_gt hvi)] at this
        have h2 := mul_le_mul_of_nonneg_left h1 (le_of_lt hvi)
        linarith
      have hnum_hi : ∑ i : Fin n, v i * matVec A v i ≤ cwMax hn A v * ∑ i : Fin n, v i ^ 2 := by
        rw [Finset.mul_sum]
        apply Finset.sum_le_sum
        intro i _
        have hvi : 0 < v i := hv i
        have h1 : matVec A v i ≤ cwMax hn A v * v i := by
          have := mul_le_mul_of_nonneg_right (hle_max i) (le_of_lt hvi)
          rwa [div_mul_cancel₀ _ (ne_of_gt hvi)] at this
        have h2 := mul_le_mul_of_nonneg_left h1 (le_of_lt hvi)
        linarith
      unfold rayleighQuotient
      exact ⟨(le_div_iff₀ hden_pos).mpr hnum_lo, (div_le_iff₀ hden_pos).mpr hnum_hi⟩
    · -- 2. Collatz-Wielandt upper bound |lam| <= cwMax for ANY nonzero eigenpair
      intro lam u ⟨k0, hk0⟩ heig
      let ratio : Fin n → ℝ := fun i => |u i| / v i
      let M : ℝ := Finset.univ.sup' Finset.univ_nonempty ratio
      obtain ⟨iStar, _, hiStar⟩ := Finset.exists_mem_eq_sup' Finset.univ_nonempty ratio
      have hM_pos : 0 < M := by
        have hk_pos : 0 < ratio k0 := div_pos (abs_pos.mpr hk0) (hv k0)
        exact lt_of_lt_of_le hk_pos (Finset.le_sup' ratio (Finset.mem_univ k0))
      have hiStar_eq : |u iStar| = M * v iStar := by
        have hq : |u iStar| / v iStar = M := hiStar.symm
        calc |u iStar| = (|u iStar| / v iStar) * v iStar := (div_mul_cancel₀ _ (ne_of_gt (hv iStar))).symm
          _ = M * v iStar := by rw [hq]
      have hbound_j : ∀ j : Fin n, |u j| ≤ M * v j := by
        intro j
        have hle : |u j| / v j ≤ M := Finset.le_sup' ratio (Finset.mem_univ j)
        have := mul_le_mul_of_nonneg_right hle (le_of_lt (hv j))
        rwa [div_mul_cancel₀ _ (ne_of_gt (hv j))] at this
      have htri : |lam| * (M * v iStar) ≤ M * matVec A v iStar := by
        calc |lam| * (M * v iStar)
            = |lam| * |u iStar| := by rw [hiStar_eq]
          _ = |lam * u iStar| := (abs_mul lam (u iStar)).symm
          _ = |matVec A u iStar| := by rw [← heig iStar]
          _ = |∑ j : Fin n, A iStar j * u j| := rfl
          _ ≤ ∑ j : Fin n, |A iStar j * u j| := Finset.abs_sum_le_sum_abs _ _
          _ = ∑ j : Fin n, A iStar j * |u j| := by
              refine Finset.sum_congr rfl fun j _ => ?_
              rw [abs_mul, abs_of_nonneg (hNonneg iStar j)]
          _ ≤ ∑ j : Fin n, A iStar j * (M * v j) := by
              apply Finset.sum_le_sum
              intro j _
              exact mul_le_mul_of_nonneg_left (hbound_j j) (hNonneg iStar j)
          _ = M * matVec A v iStar := by
              unfold matVec
              rw [Finset.mul_sum]
              refine Finset.sum_congr rfl fun j _ => by ring
      have hlam_iStar : |lam| ≤ matVec A v iStar / v iStar := by
        rw [le_div_iff₀ (hv iStar)]
        have : M * (|lam| * v iStar) ≤ M * matVec A v iStar := by linarith
        exact le_of_mul_le_mul_left this hM_pos
      exact le_trans hlam_iStar (hle_max iStar)
    · -- 3. Positive Perron eigenpair two-sided bracket cwMin <= rho <= cwMax
      intro rho u hu heig
      have huv_pos : 0 < ∑ i : Fin n, u i * v i := by
        apply Finset.sum_pos
        · intro i _; exact mul_pos (hu i) (hv i)
        · exact Finset.univ_nonempty
      have hsym_id : rho * ∑ i : Fin n, u i * v i = ∑ i : Fin n, u i * matVec A v i := by
        calc rho * ∑ i : Fin n, u i * v i
            = ∑ i : Fin n, (rho * u i) * v i := by
                rw [Finset.mul_sum]; refine Finset.sum_congr rfl fun i _ => by ring
          _ = ∑ i : Fin n, matVec A u i * v i := by
                refine Finset.sum_congr rfl fun i _ => by rw [heig i]
          _ = ∑ i : Fin n, ∑ j : Fin n, A i j * u j * v i := by
                refine Finset.sum_congr rfl fun i _ => by unfold matVec; rw [Finset.sum_mul]
          _ = ∑ j : Fin n, ∑ i : Fin n, A j i * v i * u j := by
                rw [Finset.sum_comm]
                refine Finset.sum_congr rfl fun j _ => Finset.sum_congr rfl fun i _ => ?_
                rw [hSym i j]; ring
          _ = ∑ j : Fin n, u j * matVec A v j := by
                refine Finset.sum_congr rfl fun j _ => ?_
                unfold matVec
                rw [Finset.mul_sum]
                refine Finset.sum_congr rfl fun i _ => by ring
      have hlo : cwMin hn A v * ∑ i : Fin n, u i * v i ≤ ∑ i : Fin n, u i * matVec A v i := by
        rw [Finset.mul_sum]
        apply Finset.sum_le_sum
        intro i _
        have h1 : cwMin hn A v * v i ≤ matVec A v i := by
          have := mul_le_mul_of_nonneg_right (hmin_le i) (le_of_lt (hv i))
          rwa [div_mul_cancel₀ _ (ne_of_gt (hv i))] at this
        have h2 := mul_le_mul_of_nonneg_left h1 (le_of_lt (hu i))
        linarith
      have hhi : ∑ i : Fin n, u i * matVec A v i ≤ cwMax hn A v * ∑ i : Fin n, u i * v i := by
        rw [Finset.mul_sum]
        apply Finset.sum_le_sum
        intro i _
        have h1 : matVec A v i ≤ cwMax hn A v * v i := by
          have := mul_le_mul_of_nonneg_right (hle_max i) (le_of_lt (hv i))
          rwa [div_mul_cancel₀ _ (ne_of_gt (hv i))] at this
        have h2 := mul_le_mul_of_nonneg_left h1 (le_of_lt (hu i))
        linarith
      rw [← hsym_id] at hlo hhi
      exact ⟨le_of_mul_le_mul_right hlo huv_pos, le_of_mul_le_mul_right hhi huv_pos⟩
  · -- Concrete Fin 2 non-vacuity witness
    have h0 : matVec cwWitnessMat cwWitnessTest 0 / cwWitnessTest 0 = 3 := by
      simp [matVec, Fin.sum_univ_two, cwWitnessMat, cwWitnessTest]
    have h1 : matVec cwWitnessMat cwWitnessTest 1 / cwWitnessTest 1 = (13 : ℝ) / 3 := by
      simp [matVec, Fin.sum_univ_two, cwWitnessMat, cwWitnessTest]; norm_num
    refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
    · intro i j; fin_cases i <;> fin_cases j <;> rfl
    · intro i j; fin_cases i <;> fin_cases j <;> simp [cwWitnessMat]
    · intro i; fin_cases i <;>
        (simp [matVec, Fin.sum_univ_two, cwWitnessMat, cwWitnessPerron]; norm_num)
    · unfold cwMin
      apply le_antisymm
      · exact (Finset.inf'_le (fun i => matVec cwWitnessMat cwWitnessTest i / cwWitnessTest i)
          (Finset.mem_univ (0 : Fin 2))).trans (le_of_eq h0)
      · apply Finset.le_inf'
        intro i _
        fin_cases i
        · exact le_of_eq h0.symm
        · change 3 ≤ matVec cwWitnessMat cwWitnessTest 1 / cwWitnessTest 1
          linarith [h1]
    · unfold rayleighQuotient
      simp [matVec, Fin.sum_univ_two, cwWitnessMat, cwWitnessTest]
      norm_num
    · unfold cwMax
      apply le_antisymm
      · apply Finset.sup'_le
        intro i _
        fin_cases i
        · change matVec cwWitnessMat cwWitnessTest 0 / cwWitnessTest 0 ≤ (13 : ℝ) / 3
          linarith [h0]
        · exact le_of_eq h1
      · exact (le_of_eq h1.symm).trans
          (Finset.le_sup' (fun i => matVec cwWitnessMat cwWitnessTest i / cwWitnessTest i)
            (Finset.mem_univ (1 : Fin 2)))

/-! ## Section 5: Verified Certificates & Candid Tier C Boundaries -/

/-- Exact `{3,4,3,4}` Steinberg spherical growth characteristic polynomial
    `P(lambda) = lambda^3 - 21 lambda^2 + 51 lambda - 23`. -/
def steinbergCharPoly3434 (lam : ℝ) : ℝ :=
  lam ^ 3 - 21 * lam ^ 2 + 51 * lam - 23

/-- Exact `{3,4,3,4}` Steinberg shell counts `s_0..s_4` from `G(t) = (1+t)^3 / (1 - 21 t + 51 t^2 - 23 t^3)`. -/
def steinbergShell3434 : ℕ → ℕ
  | 0 => 1
  | 1 => 24
  | 2 => 456
  | 3 => 8376
  | n + 4 => 21 * steinbergShell3434 (n + 3) + 23 * steinbergShell3434 (n + 1) -
      51 * steinbergShell3434 (n + 2)

/-- Theorem 5 (Definition-Connected Certificates & Candid Tier C Boundaries:
    exact finite-torus FCI projected Fock dimensions `C(12, 4) = 495` and `C(15, 5) = 3,003`
    alongside `|S_{0,0}|^2 = 1/3` and `R_{1,1}^2 = omega != +-1`; Gamow `pi / 2` rational bracket
    and definition-derived `D_4-3D (0) < FCC-12 (1/24) < Z^3 (1/12)` 4th-moment anisotropy spread
    between axial `(1,0,0)` and diagonal `(1,1,1)/sqrt(3)` unit directions; exact `{3,4,3,4}`
    Steinberg spherical shell counts `[1, 24, 456, 8376, 153192]` with growth-rate sign change
    `P(18) = -77 < 0 < 224 = P(19)`; and definition-connected Collatz-Wielandt bracket gap). -/
theorem thm_fcgs_verified_certificates_and_tier_c_boundary :
    -- 1. Finite-torus nu = 1/3 FCI Fock dimensions and modular S/anyonic certificates
    (Nat.choose 12 4 = 495 ∧
     Nat.choose 15 5 = 3003 ∧
     modularS 0 0 * starRingEnd ℂ (modularS 0 0) = ((1 / 3 : ℝ) : ℂ) ∧
     laughlinExchange ^ 2 = omega3 ∧
     laughlinExchange ^ 2 ≠ 1 ∧ laughlinExchange ^ 2 ≠ -1) ∧
    -- 2. Gamow pi/2 rational bracket and definition-derived 3D O(a^2) directional spread
    --    at unit Cartesian spacing (|c_Z3| = 1/12, |c_FCC12| = 1/24 = 2x smaller, |c_D4| = 0)
    ((157 : ℝ) / 100 < gamowPrim (Real.pi / 2) - gamowPrim 0 ∧
     gamowPrim (Real.pi / 2) - gamowPrim 0 < (158 : ℝ) / 100 ∧
     (let kAx : Fin 3 → ℝ := ![1, 0, 0]
      let kDg : Fin 3 → ℝ := ![1, 1, 1]
      let z3Ax := (1 / 24 : ℝ) * ∑ i : Fin 6, (∑ μ : Fin 3, (z3Neighbor i μ : ℝ) * kAx μ) ^ 4
      let z3Dg := (1 / 24 : ℝ) * (1 / 9 : ℝ) * ∑ i : Fin 6, (∑ μ : Fin 3, (z3Neighbor i μ : ℝ) * kDg μ) ^ 4
      let fccAx := (1 / 24 : ℝ) * (1 / 4 : ℝ) * ∑ i : Fin 12, (∑ μ : Fin 3, (fcc12Neighbor i μ : ℝ) * kAx μ) ^ 4
      let fccDg := (1 / 24 : ℝ) * (1 / 4 : ℝ) * (1 / 9 : ℝ) * ∑ i : Fin 12, (∑ μ : Fin 3, (fcc12Neighbor i μ : ℝ) * kDg μ) ^ 4
      z3Ax - z3Dg = (1 : ℝ) / 18 ∧
      fccDg - fccAx = (1 : ℝ) / 36 ∧
      (z3Ax - z3Dg) / (fccDg - fccAx) = 2)) ∧
    -- 3. Exact {3,4,3,4} Steinberg shells, growth-rate sign change 18 < lambda_growth < 19,
    --    and definition-connected Collatz-Wielandt bracket enclosure with positive width
    (steinbergShell3434 0 = 1 ∧
     steinbergShell3434 1 = 24 ∧
     steinbergShell3434 2 = 456 ∧
     steinbergShell3434 3 = 8376 ∧
     steinbergShell3434 4 = 153192 ∧
     steinbergCharPoly3434 18 = -77 ∧
     steinbergCharPoly3434 18 < 0 ∧
     steinbergCharPoly3434 19 = 224 ∧
     0 < steinbergCharPoly3434 19 ∧
     cwMin (by decide : 0 < 2) cwWitnessMat cwWitnessTest <
       cwMax (by decide : 0 < 2) cwWitnessMat cwWitnessTest ∧
     0 < cwMax (by decide : 0 < 2) cwWitnessMat cwWitnessTest -
         cwMin (by decide : 0 < 2) cwWitnessMat cwWitnessTest) := by
  have hpi_lo : (3.141592 : ℝ) < Real.pi := Real.pi_gt_d6
  have hpi_hi : Real.pi < (3.141593 : ℝ) := Real.pi_lt_d6
  have hinv3 := inv_sqrt3_sq_complex
  obtain ⟨_, _, _, _, _, _, ⟨hr2, hrne1, hrnem1, _, _, _, _, _⟩⟩ :=
    thm_fcgs_laughlin_modular_s_t_matrices_and_anyon_braiding
  obtain ⟨⟨_, hgp, _⟩, _, _, ⟨hz3, _, hfcc, _⟩⟩ :=
    thm_fcgs_gamow_coulomb_wkb_integral_and_d4_isotropy
  obtain ⟨_, ⟨_, _, _, hcwMin, _, hcwMax⟩⟩ :=
    thm_fcgs_collatz_wielandt_perron_frobenius_enclosure
  refine ⟨?_, ?_, ?_⟩
  · refine ⟨by decide, by decide, ?_, hr2, hrne1, hrnem1⟩
    simp only [modularS, Fin.val_zero, mul_zero, pow_zero, mul_one, Complex.conj_ofReal]
    exact hinv3
  · rw [hgp]
    refine ⟨by linarith, by linarith, ?_⟩
    dsimp only
    rw [(hz3 ![1, 0, 0]).2, (hz3 ![1, 1, 1]).2, (hfcc ![1, 0, 0]).2, (hfcc ![1, 1, 1]).2]
    norm_num
  · unfold steinbergCharPoly3434
    refine ⟨by decide, by decide, by decide, by decide, by decide,
      by norm_num, by norm_num, by norm_num, by norm_num, ?_, ?_⟩
    · rw [hcwMin, hcwMax]; norm_num
    · rw [hcwMin, hcwMax]; norm_num

end FractionalChernAnyonsGamowAndSpectralRadius
end Vibe
