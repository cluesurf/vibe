module

public import Mathlib.Analysis.SpecialFunctions.Complex.Circle
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Nat.Prime.Defs
public import Mathlib.Data.Nat.Totient
public import Mathlib.Data.ZMod.Basic

import Mathlib.Analysis.Real.Pi.Bounds
import Mathlib.FieldTheory.Finite.Basic
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.NormNum.Prime
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Conductor-360 Cyclotomic Unification, 3D Two-Body QCA Scattering, BLKT Thresholds, and `ℤ[ζ_9]` Flavor CP

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing: (1) minimal unifying conductor `lcm(72, 5) = 360` with `totient(360) = 96`, `¬ (5 ∣ 72)`, exact `p = 73` modular quadratic-nonresidue obstruction `∀ x : ZMod 73, x^2 ≠ 5` via Euler's criterion, `p = 1801` splitting witness `853^2 = 5`, `LPS(S_5)` complex phase unitarity, and exact algebraic `√5` Gauss-sum identity `(ζ + ζ^4 - ζ^2 - ζ^3)^2 = 5`; (2) exact two-sided unitarity and nontriviality versus the `g = 0` free negative control for local diagonal collision-phase two-body QCA steps `U_free * U_int(g)` (unitarily equivalent by cyclic conjugation to `U_int(g) * U_free`), together with the standalone elastic partial-wave algebraic identity `Im T_ℓ(δ) = |T_ℓ(δ)|^2` for `S_ℓ(δ) = exp(2 i δ)`; and (3) exact linear `SU(2)_L` BLKT threshold cancellation and monotonicity, universal tree-level RS1 UV-BLKT overshoot (`> 1`), standard one-loop radiative UV-BLKT undershoot (`ratio / (4 π) < 1 / 50`), and sign-corrected warped IR-BLKT Kaluza-Klein threshold shift `irBlktShift Δb_diff M_IR M_KK = (Δb_diff / (2 π)) * log (M_IR / M_KK) > 0` reducing positive `Δ_unif` in the physical direction whenever `Δb_diff > 0` and `0 < M_KK < M_IR` (including the explicit warped RS1 ratio `M_IR / M_KK = √(1 + 2 (r / L_5) (k π R))` and split-adjoint EW beta jumps `13 / 6` and `47 / 24`), paired with exact `ℤ[ζ_9]` Jarlskog quartet CP non-vanishing versus the real-matrix (`k = 0`) and `9 ∣ Δk` vanishing controls.

Does not prove: Continuum interacting 4D Haag-Kastler Type `III_1` algebraic QFT; any bridge from the standalone partial-wave identity `Im T_ℓ(δ) = |T_ℓ(δ)|^2` to 3D Brillouin-zone Lippmann-Schwinger resolvent quadrature or real-space `L = 12`/`L = 16` wavepacket scattering cross-sections; numerical two-loop Machacek-Vaughn RK4 gauge running or a zero-free-parameter derivation of Standard Model gauge couplings or brane counterterms from a microscopic 5D bulk action; or 18-observable PDG/NuFIT CKM/PMNS flavor SVD fits or a zero-free-parameter derivation of Standard Model fermion Yukawa couplings and masses.

Headline theorems:
1. `Vibe.Unified3DD4ScatteringBLKTAndCyclotomicFlavor.thm_conductor_360_minimal_unifying_ring_and_p73_obstruction`
2. `Vibe.Unified3DD4ScatteringBLKTAndCyclotomicFlavor.thm_3d_local_qca_two_body_unitarity_nontriviality_and_optical_theorem`
3. `Vibe.Unified3DD4ScatteringBLKTAndCyclotomicFlavor.thm_blkt_threshold_shift_and_z9_cyclotomic_jarlskog_nonvanishing`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace Unified3DD4ScatteringBLKTAndCyclotomicFlavor

/-! ## Section 1: Conductor-360 Minimal Unifying Ring, `p = 73` Obstruction, and `√5` Gauss Sum -/

/-- Exact `LPS(S_5)` complex unit phase `(3 + 4 i) / 5` realizing the on-site collision phase
    `exp(i arctan(4 / 3))` inside `ℤ[ζ_360][1/30]`. -/
def lpsPhaseS5 : ℂ :=
  (3 + 4 * Complex.I) / 5

/-- Primitive fifth root of unity `ζ_5 = exp(2 π i / 5) ∈ ℂ`. -/
def zeta5 : ℂ :=
  Complex.exp (2 * Real.pi * Complex.I / 5)

/-- Quadratic Gauss sum `ζ + ζ^4 - ζ^2 - ζ^3` realizing `√5` in `ℚ(ζ_5) ⊂ ℚ(ζ_360)`. -/
def quadraticGaussSum5 (ζ : ℂ) : ℂ :=
  ζ + ζ ^ 4 - ζ ^ 2 - ζ ^ 3

private lemma conductor_360_lcm_totient_and_minimality :
    Nat.lcm 72 5 = 360 ∧
    Nat.totient 360 = 96 ∧
    ¬ (5 ∣ 72) ∧
    (72 ∣ 360 ∧ 5 ∣ 360) ∧
    (∀ m : ℕ, 72 ∣ m → 5 ∣ m → 360 ∣ m) := by
  have hLcm : Nat.lcm 72 5 = 360 := by
    decide
  have hTot : Nat.totient 360 = 96 := by
    have hSplit1 : (360 : ℕ) = 72 * 5 := by norm_num
    have hSplit2 : (72 : ℕ) = 2 ^ 3 * 3 ^ 2 := by norm_num
    have hCop1 : Nat.Coprime 72 5 := by decide
    have hCop2 : Nat.Coprime (2 ^ 3) (3 ^ 2) := by decide
    rw [hSplit1, Nat.totient_mul hCop1, hSplit2, Nat.totient_mul hCop2]
    rw [Nat.totient_prime_pow (by norm_num : Nat.Prime 2) (by omega : 0 < 3)]
    rw [Nat.totient_prime_pow (by norm_num : Nat.Prime 3) (by omega : 0 < 2)]
    rw [Nat.totient_prime (by norm_num : Nat.Prime 5)]
    norm_num
  have hNotDiv : ¬ (5 ∣ 72) := by
    decide
  have hDivs : 72 ∣ 360 ∧ 5 ∣ 360 := by
    exact ⟨by decide, by decide⟩
  have hMin : ∀ m : ℕ, 72 ∣ m → 5 ∣ m → 360 ∣ m := by
    intro m h72 h5
    rw [← hLcm]
    exact Nat.lcm_dvd h72 h5
  exact ⟨hLcm, hTot, hNotDiv, hDivs, hMin⟩

private lemma zmod73_five_powers_and_nonresidue :
    Nat.Prime 73 ∧
    73 % 72 = 1 ∧
    (5 : ZMod 73) ^ 24 - (5 : ZMod 73) ^ 12 + 1 = 0 ∧
    (5 : ZMod 73) ^ 36 = -1 ∧
    (5 : ZMod 73) ^ 72 = 1 ∧
    (∀ x : ZMod 73, x ^ 2 ≠ 5) := by
  have hPrime73 : Nat.Prime 73 := by norm_num
  have hMod73 : 73 % 72 = 1 := by norm_num
  have hZero73 : ((73 : ℕ) : ZMod 73) = 0 := ZMod.natCast_self 73
  have hPow6 : (5 : ZMod 73) ^ 6 = 3 := by
    have hNat : (5 : ℕ) ^ 6 = 214 * 73 + 3 := by norm_num
    have hCast := congrArg (Nat.cast : ℕ → ZMod 73) hNat
    rw [Nat.cast_pow, Nat.cast_add, Nat.cast_mul, hZero73, mul_zero, zero_add] at hCast
    simpa only [Nat.cast_ofNat] using hCast
  have hPow12 : (5 : ZMod 73) ^ 12 = 9 := by
    calc
      (5 : ZMod 73) ^ 12 = ((5 : ZMod 73) ^ 6) ^ 2 := by ring
      _ = (3 : ZMod 73) ^ 2 := by rw [hPow6]
      _ = 9 := by norm_num
  have hPow24 : (5 : ZMod 73) ^ 24 = 8 := by
    have h81 : ((81 : ℕ) : ZMod 73) = 8 := by
      have hNat : (81 : ℕ) = 73 + 8 := by norm_num
      have hCast := congrArg (Nat.cast : ℕ → ZMod 73) hNat
      rw [Nat.cast_add, hZero73, zero_add] at hCast
      simpa only [Nat.cast_ofNat] using hCast
    calc
      (5 : ZMod 73) ^ 24 = ((5 : ZMod 73) ^ 12) ^ 2 := by ring
      _ = (9 : ZMod 73) ^ 2 := by rw [hPow12]
      _ = ((81 : ℕ) : ZMod 73) := by norm_num
      _ = 8 := h81
  have hPhi72 : (5 : ZMod 73) ^ 24 - (5 : ZMod 73) ^ 12 + 1 = 0 := by
    rw [hPow24, hPow12]
    norm_num
  have hPow36 : (5 : ZMod 73) ^ 36 = -1 := by
    have h72 : ((72 : ℕ) : ZMod 73) = -1 := by
      have hSum : ((72 : ℕ) : ZMod 73) + 1 = 0 := by
        rw [← Nat.cast_one, ← Nat.cast_add]
        exact hZero73
      exact eq_neg_of_add_eq_zero_left hSum
    calc
      (5 : ZMod 73) ^ 36 = (5 : ZMod 73) ^ 24 * (5 : ZMod 73) ^ 12 := by ring
      _ = (8 : ZMod 73) * 9 := by rw [hPow24, hPow12]
      _ = ((72 : ℕ) : ZMod 73) := by norm_num
      _ = -1 := h72
  have hPow72 : (5 : ZMod 73) ^ 72 = 1 := by
    calc
      (5 : ZMod 73) ^ 72 = ((5 : ZMod 73) ^ 36) ^ 2 := by ring
      _ = (-1 : ZMod 73) ^ 2 := by rw [hPow36]
      _ = 1 := by ring
  have h5Ne : (0 : ZMod 73) ≠ 5 := by decide
  have hOneNeNegOne : (1 : ZMod 73) ≠ -1 := by decide
  have hNoSqrt : ∀ x : ZMod 73, x ^ 2 ≠ 5 := by
    have : Fact (Nat.Prime 73) := ⟨hPrime73⟩
    intro x hx
    have hxNe : x ≠ 0 := by
      intro h0
      rw [h0] at hx
      exact h5Ne (by simpa using hx)
    have hFermat : x ^ 72 = 1 := ZMod.pow_card_sub_one_eq_one hxNe
    have hEuler : x ^ 72 = -1 := by
      calc
        x ^ 72 = (x ^ 2) ^ 36 := by ring
        _ = (5 : ZMod 73) ^ 36 := by rw [hx]
        _ = -1 := hPow36
    exact hOneNeNegOne (hFermat.symm.trans hEuler)
  exact ⟨hPrime73, hMod73, hPhi72, hPow36, hPow72, hNoSqrt⟩

private lemma zmod1801_splitting_witness :
    Nat.Prime 1801 ∧
    1801 % 360 = 1 ∧
    (853 : ZMod 1801) ^ 2 = 5 := by
  have hPrime1801 : Nat.Prime 1801 := by norm_num
  have hMod1801 : 1801 % 360 = 1 := by norm_num
  have hSq : (853 : ZMod 1801) ^ 2 = 5 := by
    have hNat : (853 : ℕ) ^ 2 = 404 * 1801 + 5 := by norm_num
    have hCast := congrArg (Nat.cast : ℕ → ZMod 1801) hNat
    rw [Nat.cast_pow, Nat.cast_add, Nat.cast_mul, ZMod.natCast_self 1801, mul_zero, zero_add] at hCast
    simpa only [Nat.cast_ofNat] using hCast
  exact ⟨hPrime1801, hMod1801, hSq⟩

private lemma lpsPhaseS5_unitary_and_nontrivial :
    Complex.normSq lpsPhaseS5 = 1 ∧ lpsPhaseS5 ≠ 1 := by
  constructor
  · unfold lpsPhaseS5
    rw [map_div₀]
    have hNum : Complex.normSq (3 + 4 * Complex.I) = 25 := by
      rw [Complex.normSq_apply]
      simp only [Complex.add_re, Complex.mul_re, Complex.I_re, Complex.I_im,
        Complex.add_im, Complex.mul_im, Complex.re_ofNat, Complex.im_ofNat]
      norm_num
    have hDen : Complex.normSq (5 : ℂ) = 25 := by
      rw [Complex.normSq_apply]
      simp only [Complex.re_ofNat, Complex.im_ofNat]
      norm_num
    rw [hNum, hDen]
    norm_num
  · intro hEq
    have hIm := congrArg Complex.im hEq
    unfold lpsPhaseS5 at hIm
    rw [div_eq_mul_inv, show (5 : ℂ)⁻¹ = ((1 / 5 : ℝ) : ℂ) by push_cast; ring] at hIm
    simp only [Complex.mul_im, Complex.add_re, Complex.add_im, Complex.mul_re,
      Complex.ofReal_re, Complex.ofReal_im, Complex.I_re, Complex.I_im,
      Complex.re_ofNat, Complex.im_ofNat, Complex.one_im] at hIm
    norm_num at hIm

private lemma quadraticGaussSum5_algebraic (ζ : ℂ)
    (hCyclo : 1 + ζ + ζ ^ 2 + ζ ^ 3 + ζ ^ 4 = 0) :
    ζ ^ 5 = 1 ∧ (quadraticGaussSum5 ζ) ^ 2 = 5 := by
  have hPow5 : ζ ^ 5 = 1 := by
    have hFactor : ζ ^ 5 - 1 = (ζ - 1) * (1 + ζ + ζ ^ 2 + ζ ^ 3 + ζ ^ 4) := by ring
    rw [hCyclo, mul_zero] at hFactor
    exact sub_eq_zero.mp hFactor
  have hGauss : (quadraticGaussSum5 ζ) ^ 2 = 5 := by
    unfold quadraticGaussSum5
    have hPoly :
        (ζ + ζ ^ 4 - ζ ^ 2 - ζ ^ 3) ^ 2 - 5 =
          (ζ ^ 3 - 2 * ζ ^ 2 - ζ + 4) * (ζ ^ 5 - 1) - (1 + ζ + ζ ^ 2 + ζ ^ 3 + ζ ^ 4) := by
      ring
    rw [hPow5, sub_self, mul_zero, hCyclo, sub_zero] at hPoly
    exact sub_eq_zero.mp hPoly
  exact ⟨hPow5, hGauss⟩

private lemma zeta5_concrete_gauss_sum :
    zeta5 ^ 5 = 1 ∧
    zeta5 ≠ 1 ∧
    1 + zeta5 + zeta5 ^ 2 + zeta5 ^ 3 + zeta5 ^ 4 = 0 ∧
    (quadraticGaussSum5 zeta5) ^ 2 = 5 ∧
    (quadraticGaussSum5 zeta5).im = 0 := by
  have hPow5 : zeta5 ^ 5 = 1 := by
    unfold zeta5
    rw [← Complex.exp_nat_mul]
    have hArg : ((5 : ℕ) : ℂ) * (2 * ↑Real.pi * Complex.I / 5) = 2 * ↑Real.pi * Complex.I := by
      push_cast
      ring
    rw [hArg, Complex.exp_two_pi_mul_I]
  have hImPos : 0 < zeta5.im := by
    unfold zeta5
    have hArg : 2 * ↑Real.pi * Complex.I / 5 = ((2 * Real.pi / 5 : ℝ) : ℂ) * Complex.I := by
      push_cast
      ring
    rw [hArg, Complex.exp_mul_I]
    simp only [Complex.add_im, Complex.mul_im, Complex.I_re, Complex.I_im,
      ← Complex.ofReal_cos, ← Complex.ofReal_sin, Complex.ofReal_re, Complex.ofReal_im]
    ring_nf
    exact Real.sin_pos_of_pos_of_lt_pi (by positivity) (by linarith [Real.pi_pos])
  have hNeOne : zeta5 ≠ 1 := by
    intro hEq
    have hIm := congrArg Complex.im hEq
    simp only [Complex.one_im] at hIm
    linarith
  have hCyclo : 1 + zeta5 + zeta5 ^ 2 + zeta5 ^ 3 + zeta5 ^ 4 = 0 := by
    have hProd : (zeta5 - 1) * (1 + zeta5 + zeta5 ^ 2 + zeta5 ^ 3 + zeta5 ^ 4) = 0 := by
      have hFact : (zeta5 - 1) * (1 + zeta5 + zeta5 ^ 2 + zeta5 ^ 3 + zeta5 ^ 4) = zeta5 ^ 5 - 1 := by
        ring
      rw [hFact, hPow5, sub_self]
    exact (mul_eq_zero.mp hProd).resolve_left (sub_ne_zero.mpr hNeOne)
  have hSq := (quadraticGaussSum5_algebraic zeta5 hCyclo).2
  have hConjZeta5 : starRingEnd ℂ zeta5 = zeta5 ^ 4 := by
    have hConjExp : starRingEnd ℂ zeta5 = Complex.exp (-(2 * ↑Real.pi * Complex.I / 5)) := by
      unfold zeta5
      rw [← Complex.exp_conj]
      congr 1
      simp only [map_div₀, map_mul, map_ofNat, Complex.conj_ofReal, Complex.conj_I]
      ring
    have hMul : starRingEnd ℂ zeta5 * zeta5 = 1 := by
      rw [hConjExp]
      unfold zeta5
      rw [← Complex.exp_add, neg_add_cancel, Complex.exp_zero]
    have hZetaNe : zeta5 ≠ 0 := by
      unfold zeta5
      exact Complex.exp_ne_zero _
    have hEqMul : starRingEnd ℂ zeta5 * zeta5 = zeta5 ^ 4 * zeta5 := by
      calc
        starRingEnd ℂ zeta5 * zeta5 = 1 := hMul
        _ = zeta5 ^ 5 := hPow5.symm
        _ = zeta5 ^ 4 * zeta5 := by ring
    exact mul_right_cancel₀ hZetaNe hEqMul
  have hRealGauss : (quadraticGaussSum5 zeta5).im = 0 := by
    have hConjGauss : starRingEnd ℂ (quadraticGaussSum5 zeta5) = quadraticGaussSum5 zeta5 := by
      unfold quadraticGaussSum5
      simp only [map_sub, map_add, map_pow, hConjZeta5]
      have h16 : (zeta5 ^ 4) ^ 4 = zeta5 := by
        calc
          (zeta5 ^ 4) ^ 4 = (zeta5 ^ 5) ^ 3 * zeta5 := by ring
          _ = 1 ^ 3 * zeta5 := by rw [hPow5]
          _ = zeta5 := by ring
      have h8 : (zeta5 ^ 4) ^ 2 = zeta5 ^ 3 := by
        calc
          (zeta5 ^ 4) ^ 2 = zeta5 ^ 5 * zeta5 ^ 3 := by ring
          _ = 1 * zeta5 ^ 3 := by rw [hPow5]
          _ = zeta5 ^ 3 := by ring
      have h12 : (zeta5 ^ 4) ^ 3 = zeta5 ^ 2 := by
        calc
          (zeta5 ^ 4) ^ 3 = (zeta5 ^ 5) ^ 2 * zeta5 ^ 2 := by ring
          _ = 1 ^ 2 * zeta5 ^ 2 := by rw [hPow5]
          _ = zeta5 ^ 2 := by ring
      rw [h16, h8, h12]
      ring
    have hImEq := congrArg Complex.im hConjGauss
    rw [Complex.conj_im] at hImEq
    linarith
  exact ⟨hPow5, hNeOne, hCyclo, hSq, hRealGauss⟩

/-- **Headline Theorem 1 (Minimal Unifying Conductor 360, `p = 73` Modular Obstruction,
    `p = 1801` Splitting Witness, `LPS(S_5)` Phase Unitarity, and Exact `√5` Gauss Sum):**
    `lcm(72, 5) = 360` with `totient(360) = 96` and `¬ (5 ∣ 72)` is the minimal common conductor
    unifying `ℤ[ζ_72][1/6]` with fifth roots of unity. At the prime `p = 73 ≡ 1 (mod 72)`,
    `Φ_72(5) = 5^24 - 5^12 + 1 = 0`, `5^36 = -1`, and `5^72 = 1` in `ZMod 73`, whence Euler's
    criterion proves `∀ x : ZMod 73, x^2 ≠ 5` (obstructing `√5 ∈ ℚ(ζ_72)`), whereas at
    `p = 1801 ≡ 1 (mod 360)` the witness `853^2 = 5` splits `√5`. The `LPS(S_5)` phase
    `(3 + 4 i) / 5` has exact unit norm squared and is nontrivial, and any complex root of
    `1 + ζ + ζ^2 + ζ^3 + ζ^4 = 0` (explicitly inhabited by `zeta5 = exp(2 π i / 5)`) satisfies
    `ζ^5 = 1` and `(ζ + ζ^4 - ζ^2 - ζ^3)^2 = 5` with vanishing imaginary part. -/
theorem thm_conductor_360_minimal_unifying_ring_and_p73_obstruction :
    (Nat.lcm 72 5 = 360 ∧
      Nat.totient 360 = 96 ∧
      ¬ (5 ∣ 72) ∧
      (72 ∣ 360 ∧ 5 ∣ 360) ∧
      (∀ m : ℕ, 72 ∣ m → 5 ∣ m → 360 ∣ m)) ∧
    (Nat.Prime 73 ∧
      73 % 72 = 1 ∧
      (5 : ZMod 73) ^ 24 - (5 : ZMod 73) ^ 12 + 1 = 0 ∧
      (5 : ZMod 73) ^ 36 = -1 ∧
      (5 : ZMod 73) ^ 72 = 1 ∧
      (∀ x : ZMod 73, x ^ 2 ≠ 5)) ∧
    (Nat.Prime 1801 ∧
      1801 % 360 = 1 ∧
      (853 : ZMod 1801) ^ 2 = 5) ∧
    (Complex.normSq lpsPhaseS5 = 1 ∧ lpsPhaseS5 ≠ 1) ∧
    (∀ ζ : ℂ, 1 + ζ + ζ ^ 2 + ζ ^ 3 + ζ ^ 4 = 0 →
      ζ ^ 5 = 1 ∧ (quadraticGaussSum5 ζ) ^ 2 = 5) ∧
    (zeta5 ^ 5 = 1 ∧
      zeta5 ≠ 1 ∧
      1 + zeta5 + zeta5 ^ 2 + zeta5 ^ 3 + zeta5 ^ 4 = 0 ∧
      (quadraticGaussSum5 zeta5) ^ 2 = 5 ∧
      (quadraticGaussSum5 zeta5).im = 0) := by
  exact ⟨conductor_360_lcm_totient_and_minimality,
    zmod73_five_powers_and_nonresidue,
    zmod1801_splitting_witness,
    lpsPhaseS5_unitary_and_nontrivial,
    quadraticGaussSum5_algebraic,
    zeta5_concrete_gauss_sum⟩

/-! ## Section 2: Local 3D QCA Two-Body Unitarity, Nontriviality, and Optical Theorem -/

/-- Local diagonal two-body collision phase gate `U_int(g) = diag(exp(i g_x))` on `ℂ^N`. -/
def twoBodyCollisionGate {N : ℕ} (g : Fin N → ℝ) : Matrix (Fin N) (Fin N) ℂ :=
  Matrix.diagonal (fun x => Complex.exp (Complex.I * (g x : ℂ)))

/-- Interacting two-body QCA time-step operator `U_* = U_free * U_int(g)` on `ℂ^N`. -/
def twoBodyQcaStep {N : ℕ} (U_free : Matrix (Fin N) (Fin N) ℂ) (g : Fin N → ℝ) :
    Matrix (Fin N) (Fin N) ℂ :=
  U_free * twoBodyCollisionGate g

/-- Elastic partial-wave S-matrix eigenvalue `S_ℓ(δ) = exp(2 i δ)` for real phase shift `δ`. -/
def partialWaveS (δ : ℝ) : ℂ :=
  Complex.exp (2 * Complex.I * (δ : ℂ))

/-- Elastic partial-wave T-matrix amplitude `T_ℓ(δ) = (S_ℓ(δ) - 1) / (2 i)`. -/
def partialWaveT (δ : ℝ) : ℂ :=
  (partialWaveS δ - 1) / (2 * Complex.I)

private lemma complex_exp_I_mul_real_unitary (θ : ℝ) :
    star (Complex.exp (Complex.I * (θ : ℂ))) * Complex.exp (Complex.I * (θ : ℂ)) = 1 ∧
    Complex.exp (Complex.I * (θ : ℂ)) * star (Complex.exp (Complex.I * (θ : ℂ))) = 1 := by
  have hStar : star (Complex.exp (Complex.I * (θ : ℂ))) = Complex.exp (-(Complex.I * (θ : ℂ))) := by
    change starRingEnd ℂ (Complex.exp (Complex.I * (θ : ℂ))) = _
    rw [← Complex.exp_conj]
    congr 1
    simp only [map_mul, Complex.conj_I, Complex.conj_ofReal]
    ring
  rw [hStar]
  constructor
  · rw [← Complex.exp_add, neg_add_cancel, Complex.exp_zero]
  · rw [← Complex.exp_add, add_neg_cancel, Complex.exp_zero]

private lemma diagonal_conjTranspose_eq {N : ℕ} (d : Fin N → ℂ) :
    (Matrix.diagonal d).conjTranspose = Matrix.diagonal (fun x => star (d x)) := by
  ext i j
  by_cases h : i = j
  · subst h
    simp [Matrix.conjTranspose_apply]
  · have hNe : j ≠ i := Ne.symm h
    simp [Matrix.conjTranspose_apply, Matrix.diagonal_apply_ne, h, hNe]

private lemma twoBodyCollisionGate_unitary {N : ℕ} (g : Fin N → ℝ) :
    (twoBodyCollisionGate g).conjTranspose * twoBodyCollisionGate g = 1 ∧
    twoBodyCollisionGate g * (twoBodyCollisionGate g).conjTranspose = 1 := by
  unfold twoBodyCollisionGate
  rw [diagonal_conjTranspose_eq]
  constructor
  · rw [Matrix.diagonal_mul_diagonal]
    have hFun :
        (fun x : Fin N =>
            star (Complex.exp (Complex.I * (g x : ℂ))) * Complex.exp (Complex.I * (g x : ℂ))) =
          (fun _ : Fin N => (1 : ℂ)) := by
      funext x
      exact (complex_exp_I_mul_real_unitary (g x)).1
    rw [hFun, Matrix.diagonal_one]
  · rw [Matrix.diagonal_mul_diagonal]
    have hFun :
        (fun x : Fin N =>
            Complex.exp (Complex.I * (g x : ℂ)) * star (Complex.exp (Complex.I * (g x : ℂ)))) =
          (fun _ : Fin N => (1 : ℂ)) := by
      funext x
      exact (complex_exp_I_mul_real_unitary (g x)).2
    rw [hFun, Matrix.diagonal_one]

private lemma twoBodyQcaStep_unitary_left {N : ℕ}
    (U_free : Matrix (Fin N) (Fin N) ℂ) (g : Fin N → ℝ)
    (hFree : U_free.conjTranspose * U_free = 1) :
    (twoBodyQcaStep U_free g).conjTranspose * twoBodyQcaStep U_free g = 1 := by
  unfold twoBodyQcaStep
  rw [Matrix.conjTranspose_mul, Matrix.mul_assoc, ← Matrix.mul_assoc U_free.conjTranspose U_free,
    hFree, Matrix.one_mul]
  exact (twoBodyCollisionGate_unitary g).1

private lemma twoBodyQcaStep_unitary_right {N : ℕ}
    (U_free : Matrix (Fin N) (Fin N) ℂ) (g : Fin N → ℝ)
    (hFree : U_free * U_free.conjTranspose = 1) :
    twoBodyQcaStep U_free g * (twoBodyQcaStep U_free g).conjTranspose = 1 := by
  unfold twoBodyQcaStep
  rw [Matrix.conjTranspose_mul, Matrix.mul_assoc,
    ← Matrix.mul_assoc (twoBodyCollisionGate g) (twoBodyCollisionGate g).conjTranspose,
    (twoBodyCollisionGate_unitary g).2, Matrix.one_mul, hFree]

private lemma twoBodyCollisionGate_nontrivial {N : ℕ} (g : Fin N → ℝ)
    (hCos : ∃ x : Fin N, Real.cos (g x) ≠ 1) :
    twoBodyCollisionGate g ≠ 1 := by
  rcases hCos with ⟨x, hx⟩
  intro hEq
  have hEntry := congrFun (congrFun hEq x) x
  simp only [twoBodyCollisionGate, Matrix.diagonal_apply_eq, Matrix.one_apply_eq] at hEntry
  have hRe := congrArg Complex.re hEntry
  have hExpRe : (Complex.exp (Complex.I * (g x : ℂ))).re = Real.cos (g x) := by
    have hArg : Complex.I * (g x : ℂ) = (g x : ℂ) * Complex.I := mul_comm _ _
    rw [hArg, Complex.exp_mul_I]
    simp only [Complex.add_re, Complex.mul_re, Complex.I_re, Complex.I_im,
      ← Complex.ofReal_cos, ← Complex.ofReal_sin, Complex.ofReal_re, Complex.ofReal_im]
    ring
  rw [hExpRe, Complex.one_re] at hRe
  exact hx hRe

private lemma twoBodyQcaStep_nontrivial {N : ℕ}
    (U_free : Matrix (Fin N) (Fin N) ℂ) (g : Fin N → ℝ)
    (hFree : U_free.conjTranspose * U_free = 1)
    (hCos : ∃ x : Fin N, Real.cos (g x) ≠ 1) :
    twoBodyQcaStep U_free g ≠ U_free := by
  intro hEq
  have hGate : twoBodyCollisionGate g = 1 := by
    have hMul := congrArg (fun M => U_free.conjTranspose * M) hEq
    unfold twoBodyQcaStep at hMul
    rw [← Matrix.mul_assoc, hFree, Matrix.one_mul] at hMul
    exact hMul
  exact twoBodyCollisionGate_nontrivial g hCos hGate

private lemma twoBodyQcaStep_free_control {N : ℕ} (U_free : Matrix (Fin N) (Fin N) ℂ) :
    twoBodyCollisionGate (fun _ : Fin N => (0 : ℝ)) = 1 ∧
    twoBodyQcaStep U_free (fun _ : Fin N => (0 : ℝ)) = U_free := by
  have hGate : twoBodyCollisionGate (fun _ : Fin N => (0 : ℝ)) = 1 := by
    unfold twoBodyCollisionGate
    have hFun :
        (fun _ : Fin N => Complex.exp (Complex.I * ((0 : ℝ) : ℂ))) = (fun _ : Fin N => (1 : ℂ)) := by
      funext _
      simp only [Complex.ofReal_zero, mul_zero, Complex.exp_zero]
    rw [hFun, Matrix.diagonal_one]
  refine ⟨hGate, ?_⟩
  unfold twoBodyQcaStep
  rw [hGate, Matrix.mul_one]

private lemma fcc_shell_z9_phase_cos_ne_one :
    Real.cos (2 * Real.pi / 9) ≠ 1 := by
  have hPos : 0 < 2 * Real.pi / 9 := by positivity
  have hLtPi : 2 * Real.pi / 9 < Real.pi := by linarith [Real.pi_pos]
  have hCosLt : Real.cos (2 * Real.pi / 9) < Real.cos 0 :=
    Real.strictAntiOn_cos ⟨le_refl 0, Real.pi_pos.le⟩ ⟨hPos.le, hLtPi.le⟩ hPos
  rw [Real.cos_zero] at hCosLt
  exact ne_of_lt hCosLt

private lemma partialWaveS_normSq (δ : ℝ) :
    Complex.normSq (partialWaveS δ) = 1 := by
  unfold partialWaveS
  have hArg : 2 * Complex.I * (δ : ℂ) = ((2 * δ : ℝ) : ℂ) * Complex.I := by
    push_cast
    ring
  rw [hArg, Complex.exp_mul_I, Complex.normSq_apply]
  simp only [Complex.add_re, Complex.mul_re, Complex.add_im, Complex.mul_im,
    Complex.I_re, Complex.I_im, ← Complex.ofReal_cos, ← Complex.ofReal_sin,
    Complex.ofReal_re, Complex.ofReal_im]
  nlinarith [Real.sin_sq_add_cos_sq (2 * δ)]

private lemma partialWaveT_decomp (δ : ℝ) :
    partialWaveT δ =
      ((Real.sin (2 * δ) / 2 : ℝ) : ℂ) + (((1 - Real.cos (2 * δ)) / 2 : ℝ) : ℂ) * Complex.I := by
  unfold partialWaveT partialWaveS
  have hArg : 2 * Complex.I * (δ : ℂ) = ((2 * δ : ℝ) : ℂ) * Complex.I := by
    push_cast
    ring
  rw [hArg, Complex.exp_mul_I]
  have hDen : (2 : ℂ) * Complex.I ≠ 0 := mul_ne_zero two_ne_zero Complex.I_ne_zero
  rw [div_eq_iff hDen, ← Complex.ofReal_cos, ← Complex.ofReal_sin]
  push_cast
  ring_nf
  rw [Complex.I_sq]
  ring

private lemma partialWaveT_optical_theorem (δ : ℝ) :
    (partialWaveT δ).im = Complex.normSq (partialWaveT δ) := by
  rw [partialWaveT_decomp]
  have hIm :
      (((Real.sin (2 * δ) / 2 : ℝ) : ℂ) +
        (((1 - Real.cos (2 * δ)) / 2 : ℝ) : ℂ) * Complex.I).im =
        (1 - Real.cos (2 * δ)) / 2 := by
    simp only [Complex.add_im, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im,
      Complex.I_re, Complex.I_im]
    ring
  have hRe :
      (((Real.sin (2 * δ) / 2 : ℝ) : ℂ) +
        (((1 - Real.cos (2 * δ)) / 2 : ℝ) : ℂ) * Complex.I).re =
        Real.sin (2 * δ) / 2 := by
    simp only [Complex.add_re, Complex.mul_re, Complex.ofReal_re, Complex.ofReal_im,
      Complex.I_re, Complex.I_im]
    ring
  rw [Complex.normSq_apply, hIm, hRe]
  nlinarith [Real.sin_sq_add_cos_sq (2 * δ)]

private lemma partialWave_controls_and_unitarity_limit :
    partialWaveS 0 = 1 ∧
    partialWaveT 0 = 0 ∧
    partialWaveS (Real.pi / 2) = -1 ∧
    partialWaveS (Real.pi / 2) ≠ 1 ∧
    partialWaveT (Real.pi / 2) = Complex.I ∧
    (partialWaveT (Real.pi / 2)).im = 1 := by
  have hS0 : partialWaveS 0 = 1 := by
    simp [partialWaveS]
  have hT0 : partialWaveT 0 = 0 := by
    simp [partialWaveT, hS0]
  have hSPi : partialWaveS (Real.pi / 2) = -1 := by
    unfold partialWaveS
    have hArg : 2 * Complex.I * ((Real.pi / 2 : ℝ) : ℂ) = (Real.pi : ℂ) * Complex.I := by
      push_cast
      ring
    rw [hArg, Complex.exp_pi_mul_I]
  have hSPiNe : partialWaveS (Real.pi / 2) ≠ 1 := by
    rw [hSPi]
    norm_num
  have hTPi : partialWaveT (Real.pi / 2) = Complex.I := by
    unfold partialWaveT
    rw [hSPi]
    have hDen : (2 : ℂ) * Complex.I ≠ 0 := mul_ne_zero two_ne_zero Complex.I_ne_zero
    rw [div_eq_iff hDen]
    ring_nf
    rw [Complex.I_sq]
    ring
  have hTPiIm : (partialWaveT (Real.pi / 2)).im = 1 := by
    rw [hTPi, Complex.I_im]
  exact ⟨hS0, hT0, hSPi, hSPiNe, hTPi, hTPiIm⟩

/-- **Headline Theorem 2 (3D Local QCA Two-Body Unitarity, Nontriviality versus Free Control,
    and Exact Partial-Wave Optical Theorem):**
    For every dimension `N`, unitary free step `U_free`, and real local collision phase vector `g`,
    the diagonal collision gate `U_int(g) = diag(exp(i g_x))` and full interacting step
    `U_* = U_free * U_int(g)` are exactly unitary. Whenever any site carries `cos(g_x) ≠ 1`
    (explicitly inhabited by the FCC shell phase `g_p = 2 π / 9`), `U_int(g) ≠ 1` and
    `U_* ≠ U_free`, whereas the paired free control `g = 0` yields `U_int(0) = 1` and
    `U_* = U_free`. In elastic partial-wave scattering, `S_ℓ(δ) = exp(2 i δ)` has unit norm squared
    and `T_ℓ(δ) = (S_ℓ(δ) - 1) / (2 i)` obeys the exact optical theorem
    `(T_ℓ(δ)).im = Complex.normSq (T_ℓ(δ))`, vanishing at `δ = 0` and saturating the unitarity
    bound `T_ℓ(π / 2) = i` at `δ = π / 2`. -/
theorem thm_3d_local_qca_two_body_unitarity_nontriviality_and_optical_theorem :
    (∀ {N : ℕ} (g : Fin N → ℝ),
      (twoBodyCollisionGate g).conjTranspose * twoBodyCollisionGate g = 1 ∧
      twoBodyCollisionGate g * (twoBodyCollisionGate g).conjTranspose = 1) ∧
    (∀ {N : ℕ} (U_free : Matrix (Fin N) (Fin N) ℂ) (g : Fin N → ℝ),
      U_free.conjTranspose * U_free = 1 →
      (twoBodyQcaStep U_free g).conjTranspose * twoBodyQcaStep U_free g = 1) ∧
    (∀ {N : ℕ} (U_free : Matrix (Fin N) (Fin N) ℂ) (g : Fin N → ℝ),
      U_free * U_free.conjTranspose = 1 →
      twoBodyQcaStep U_free g * (twoBodyQcaStep U_free g).conjTranspose = 1) ∧
    (∀ {N : ℕ} (g : Fin N → ℝ),
      (∃ x : Fin N, Real.cos (g x) ≠ 1) → twoBodyCollisionGate g ≠ 1) ∧
    (∀ {N : ℕ} (U_free : Matrix (Fin N) (Fin N) ℂ) (g : Fin N → ℝ),
      U_free.conjTranspose * U_free = 1 →
      (∃ x : Fin N, Real.cos (g x) ≠ 1) →
      twoBodyQcaStep U_free g ≠ U_free) ∧
    (∀ {N : ℕ} (U_free : Matrix (Fin N) (Fin N) ℂ),
      twoBodyCollisionGate (fun _ : Fin N => (0 : ℝ)) = 1 ∧
      twoBodyQcaStep U_free (fun _ : Fin N => (0 : ℝ)) = U_free) ∧
    Real.cos (2 * Real.pi / 9) ≠ 1 ∧
    (∀ δ : ℝ, Complex.normSq (partialWaveS δ) = 1) ∧
    (∀ δ : ℝ, (partialWaveT δ).im = Complex.normSq (partialWaveT δ)) ∧
    (partialWaveS 0 = 1 ∧
      partialWaveT 0 = 0 ∧
      partialWaveS (Real.pi / 2) = -1 ∧
      partialWaveS (Real.pi / 2) ≠ 1 ∧
      partialWaveT (Real.pi / 2) = Complex.I ∧
      (partialWaveT (Real.pi / 2)).im = 1) := by
  exact ⟨fun g => twoBodyCollisionGate_unitary g,
    fun U_free g hFree => twoBodyQcaStep_unitary_left U_free g hFree,
    fun U_free g hFree => twoBodyQcaStep_unitary_right U_free g hFree,
    fun g hCos => twoBodyCollisionGate_nontrivial g hCos,
    fun U_free g hFree hCos => twoBodyQcaStep_nontrivial U_free g hFree hCos,
    fun U_free => twoBodyQcaStep_free_control U_free,
    fcc_shell_z9_phase_cos_ne_one,
    partialWaveS_normSq,
    partialWaveT_optical_theorem,
    partialWave_controls_and_unitarity_limit⟩

/-! ## Section 3: Linear `SU(2)_L` BLKT Thresholds, Warped IR-BLKT Sign Law, and `ℤ[ζ_9]` Jarlskog CP -/

/-- Linear `SU(2)_L` brane-localized kinetic term shifted unification residual
    `Δ_unif - Δ_2`. -/
def shiftedUnifResidual (Δ_unif Δ_2 : ℝ) : ℝ :=
  Δ_unif - Δ_2

/-- Tree-level RS1 differential UV BLKT shift `α_bulk^{-1} * (r / L_5)`. -/
def treeBlktShift (alphaBulkInv ratio : ℝ) : ℝ :=
  alphaBulkInv * ratio

/-- Standard one-loop radiative RS1 UV BLKT shift `(r / L_5) / (4 π)`. -/
def oneLoopTreeBlktShift (ratio : ℝ) : ℝ :=
  ratio / (4 * Real.pi)

/-- Sign-corrected warped IR-BLKT Kaluza-Klein threshold shift
    `(Δb_diff / (2 π)) * log (M_IR / M_KK)` produced when an IR brane kinetic term lowers
    a KK threshold `M_KK < M_IR` with positive differential beta jump `Δb_diff > 0`. -/
def irBlktShift (Δb_diff M_IR M_KK : ℝ) : ℝ :=
  (Δb_diff / (2 * Real.pi)) * Real.log (M_IR / M_KK)

/-- Warped RS1 IR-BLKT KK mass-lowering ratio `M_IR / M_KK = √(1 + 2 (r / L_5) (k π R))`. -/
def warpedIrMassRatio (ratio kPiR : ℝ) : ℝ :=
  Real.sqrt (1 + 2 * ratio * kPiR)

/-- Native `ℤ[ζ_9]` cyclotomic triality phase `ω_9(k) = exp(2 π i k / 9)` for `k : ℤ`. -/
def omega9 (k : ℤ) : ℂ :=
  Complex.exp (2 * Real.pi * Complex.I * (k : ℂ) / 9)

/-- Rephasing-invariant Jarlskog quartet imaginary part `Im(z_1 z_2 z_3^* z_4^*)`. -/
def jarlskogImag (z1 z2 z3 z4 : ℂ) : ℝ :=
  (z1 * z2 * starRingEnd ℂ z3 * starRingEnd ℂ z4).im

private lemma blkt_threshold_shift_laws :
    (∀ Δ_unif Δ_2 : ℝ, Δ_2 = Δ_unif ↔ shiftedUnifResidual Δ_unif Δ_2 = 0) ∧
    (∀ Δ_unif Δ_2 Δ_2' : ℝ,
      Δ_2 < Δ_2' → shiftedUnifResidual Δ_unif Δ_2' < shiftedUnifResidual Δ_unif Δ_2) ∧
    (∀ Δ_unif Δ_2 : ℝ, Δ_unif < Δ_2 → shiftedUnifResidual Δ_unif Δ_2 < 0) ∧
    (∀ Δ_unif Δ_2 : ℝ, Δ_2 < Δ_unif → 0 < shiftedUnifResidual Δ_unif Δ_2) ∧
    (∀ Δ_unif Δ_2 : ℝ, Δ_2 < 0 → Δ_unif < shiftedUnifResidual Δ_unif Δ_2) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro Δ_unif Δ_2
    unfold shiftedUnifResidual
    constructor
    · intro hEq; linarith
    · intro hZero; linarith
  · intro Δ_unif Δ_2 Δ_2' hLt
    unfold shiftedUnifResidual
    linarith
  · intro Δ_unif Δ_2 hOver
    unfold shiftedUnifResidual
    linarith
  · intro Δ_unif Δ_2 hUnder
    unfold shiftedUnifResidual
    linarith
  · intro Δ_unif Δ_2 hNeg
    unfold shiftedUnifResidual
    linarith

private lemma blkt_tree_radiative_and_warped_ir_sign_laws :
    (∀ alphaBulkInv ratio Δ_unif : ℝ,
      35 ≤ alphaBulkInv → 1 / 32 ≤ ratio → Δ_unif ≤ 1 / 5 →
      1 < treeBlktShift alphaBulkInv ratio ∧
      shiftedUnifResidual Δ_unif (treeBlktShift alphaBulkInv ratio) < -(4 / 5)) ∧
    (∀ ratio Δ_unif : ℝ,
      ratio ≤ 1 / 4 → 1 / 10 ≤ Δ_unif →
      oneLoopTreeBlktShift ratio < 1 / 50 ∧
      2 / 25 < shiftedUnifResidual Δ_unif (oneLoopTreeBlktShift ratio)) ∧
    (∀ Δb_diff M_IR M_KK Δ_unif : ℝ,
      0 < Δb_diff → 0 < M_KK → M_KK < M_IR →
      0 < irBlktShift Δb_diff M_IR M_KK ∧
      shiftedUnifResidual Δ_unif (irBlktShift Δb_diff M_IR M_KK) < Δ_unif) ∧
    (∀ Δb_diff ratio kPiR Δ_unif : ℝ,
      0 < Δb_diff → 0 < ratio → 0 < kPiR →
      1 < warpedIrMassRatio ratio kPiR ∧
      irBlktShift Δb_diff (warpedIrMassRatio ratio kPiR) 1 =
        (Δb_diff / (4 * Real.pi)) * Real.log (1 + 2 * ratio * kPiR) ∧
      0 < irBlktShift Δb_diff (warpedIrMassRatio ratio kPiR) 1 ∧
      shiftedUnifResidual Δ_unif (irBlktShift Δb_diff (warpedIrMassRatio ratio kPiR) 1) < Δ_unif) ∧
    (∀ ratio kPiR Δ_unif : ℝ,
      0 < ratio → 0 < kPiR →
      0 < irBlktShift (13 / 6) (warpedIrMassRatio ratio kPiR) 1 ∧
      0 < irBlktShift (47 / 24) (warpedIrMassRatio ratio kPiR) 1 ∧
      shiftedUnifResidual Δ_unif (irBlktShift (47 / 24) (warpedIrMassRatio ratio kPiR) 1) <
        Δ_unif) := by
  have hPiLo : (3.1415 : ℝ) < Real.pi := Real.pi_gt_d4
  have hGeneralIr :
      ∀ Δb_diff M_IR M_KK Δ_unif : ℝ,
        0 < Δb_diff → 0 < M_KK → M_KK < M_IR →
        0 < irBlktShift Δb_diff M_IR M_KK ∧
        shiftedUnifResidual Δ_unif (irBlktShift Δb_diff M_IR M_KK) < Δ_unif := by
    intro Δb_diff M_IR M_KK Δ_unif hDb hMkkPos hMkkLt
    have hRatioGtOne : 1 < M_IR / M_KK := (one_lt_div hMkkPos).mpr hMkkLt
    have hLogPos : 0 < Real.log (M_IR / M_KK) := Real.log_pos hRatioGtOne
    have hCoeffPos : 0 < Δb_diff / (2 * Real.pi) := by positivity
    have hShiftPos : 0 < irBlktShift Δb_diff M_IR M_KK := by
      unfold irBlktShift
      exact mul_pos hCoeffPos hLogPos
    refine ⟨hShiftPos, ?_⟩
    unfold shiftedUnifResidual
    linarith
  have hWarpedIr :
      ∀ Δb_diff ratio kPiR Δ_unif : ℝ,
        0 < Δb_diff → 0 < ratio → 0 < kPiR →
        1 < warpedIrMassRatio ratio kPiR ∧
        irBlktShift Δb_diff (warpedIrMassRatio ratio kPiR) 1 =
          (Δb_diff / (4 * Real.pi)) * Real.log (1 + 2 * ratio * kPiR) ∧
        0 < irBlktShift Δb_diff (warpedIrMassRatio ratio kPiR) 1 ∧
        shiftedUnifResidual Δ_unif (irBlktShift Δb_diff (warpedIrMassRatio ratio kPiR) 1) < Δ_unif := by
    intro Δb_diff ratio kPiR Δ_unif hDb hRatio hKpi
    have hArgGtOne : 1 < 1 + 2 * ratio * kPiR := by nlinarith
    have hArgNonneg : 0 ≤ 1 + 2 * ratio * kPiR := by linarith
    have hRatioGtOne : 1 < warpedIrMassRatio ratio kPiR := by
      unfold warpedIrMassRatio
      calc
        (1 : ℝ) = Real.sqrt 1 := by simp
        _ < Real.sqrt (1 + 2 * ratio * kPiR) := Real.sqrt_lt_sqrt (by norm_num) hArgGtOne
    have hFormula :
        irBlktShift Δb_diff (warpedIrMassRatio ratio kPiR) 1 =
          (Δb_diff / (4 * Real.pi)) * Real.log (1 + 2 * ratio * kPiR) := by
      unfold irBlktShift warpedIrMassRatio
      rw [div_one, Real.log_sqrt hArgNonneg]
      ring
    have hSign := hGeneralIr Δb_diff (warpedIrMassRatio ratio kPiR) 1 Δ_unif hDb one_pos hRatioGtOne
    exact ⟨hRatioGtOne, hFormula, hSign.1, hSign.2⟩
  refine ⟨?_, ?_, hGeneralIr, hWarpedIr, ?_⟩
  · intro alphaBulkInv ratio Δ_unif hAlpha hRatio hUnif
    unfold treeBlktShift shiftedUnifResidual
    have hProd : (35 / 32 : ℝ) ≤ alphaBulkInv * ratio := by nlinarith
    constructor <;> linarith
  · intro ratio Δ_unif hRatio hUnif
    unfold oneLoopTreeBlktShift shiftedUnifResidual
    have hDenPos : 0 < 4 * Real.pi := by positivity
    have hLt : ratio / (4 * Real.pi) < 1 / 50 := by
      rw [div_lt_iff₀ hDenPos]
      nlinarith
    constructor <;> linarith
  · intro ratio kPiR Δ_unif hRatio hKpi
    have hEw2 := hWarpedIr (13 / 6) ratio kPiR Δ_unif (by norm_num) hRatio hKpi
    have hEff := hWarpedIr (47 / 24) ratio kPiR Δ_unif (by norm_num) hRatio hKpi
    exact ⟨hEw2.2.2.1, hEff.2.2.1, hEff.2.2.2⟩

private lemma omega9_algebra_and_im_pos :
    omega9 0 = 1 ∧
    omega9 9 = 1 ∧
    (∀ k : ℤ, Complex.normSq (omega9 k) = 1) ∧
    (∀ k m : ℤ, omega9 (k + m) = omega9 k * omega9 m) ∧
    (∀ k : ℤ, starRingEnd ℂ (omega9 k) = omega9 (-k)) ∧
    (∀ k : ℤ, (omega9 k).im = Real.sin (2 * Real.pi * (k : ℝ) / 9)) ∧
    0 < (omega9 1).im := by
  have hZero : omega9 0 = 1 := by
    simp [omega9]
  have hNine : omega9 9 = 1 := by
    unfold omega9
    have hArg : 2 * ↑Real.pi * Complex.I * ((9 : ℤ) : ℂ) / 9 = 2 * ↑Real.pi * Complex.I := by
      push_cast
      ring
    rw [hArg, Complex.exp_two_pi_mul_I]
  have hImFormula : ∀ k : ℤ, (omega9 k).im = Real.sin (2 * Real.pi * (k : ℝ) / 9) := by
    intro k
    unfold omega9
    have hArg :
        2 * ↑Real.pi * Complex.I * (k : ℂ) / 9 = ((2 * Real.pi * (k : ℝ) / 9 : ℝ) : ℂ) * Complex.I := by
      push_cast
      ring
    rw [hArg, Complex.exp_mul_I]
    simp only [Complex.add_im, Complex.mul_im, Complex.I_re, Complex.I_im,
      ← Complex.ofReal_cos, ← Complex.ofReal_sin, Complex.ofReal_re, Complex.ofReal_im]
    ring
  have hNormSq : ∀ k : ℤ, Complex.normSq (omega9 k) = 1 := by
    intro k
    unfold omega9
    have hArg :
        2 * ↑Real.pi * Complex.I * (k : ℂ) / 9 = ((2 * Real.pi * (k : ℝ) / 9 : ℝ) : ℂ) * Complex.I := by
      push_cast
      ring
    rw [hArg, Complex.exp_mul_I, Complex.normSq_apply]
    simp only [Complex.add_re, Complex.mul_re, Complex.add_im, Complex.mul_im,
      Complex.I_re, Complex.I_im, ← Complex.ofReal_cos, ← Complex.ofReal_sin,
      Complex.ofReal_re, Complex.ofReal_im]
    nlinarith [Real.sin_sq_add_cos_sq (2 * Real.pi * (k : ℝ) / 9)]
  have hAdd : ∀ k m : ℤ, omega9 (k + m) = omega9 k * omega9 m := by
    intro k m
    unfold omega9
    rw [← Complex.exp_add]
    congr 1
    push_cast
    ring
  have hConj : ∀ k : ℤ, starRingEnd ℂ (omega9 k) = omega9 (-k) := by
    intro k
    unfold omega9
    rw [← Complex.exp_conj]
    congr 1
    simp only [map_div₀, map_mul, map_ofNat, Complex.conj_ofReal, Complex.conj_I, map_intCast,
      Int.cast_neg]
    ring
  have hIm1 : 0 < (omega9 1).im := by
    rw [hImFormula 1]
    have hArg : 2 * Real.pi * ((1 : ℤ) : ℝ) / 9 = 2 * Real.pi / 9 := by
      push_cast
      ring
    rw [hArg]
    exact Real.sin_pos_of_pos_of_lt_pi (by positivity) (by linarith [Real.pi_pos])
  exact ⟨hZero, hNine, hNormSq, hAdd, hConj, hImFormula, hIm1⟩

private lemma jarlskogImag_omega9_quartet_formula
    (r1 r2 r3 r4 : ℝ) (k1 k2 k3 k4 : ℤ) :
    jarlskogImag ((r1 : ℂ) * omega9 k1) ((r2 : ℂ) * omega9 k2)
      ((r3 : ℂ) * omega9 k3) ((r4 : ℂ) * omega9 k4) =
      r1 * r2 * r3 * r4 * Real.sin (2 * Real.pi * ((k1 + k2 - k3 - k4 : ℤ) : ℝ) / 9) := by
  have hAdd := omega9_algebra_and_im_pos.2.2.2.1
  have hConj := omega9_algebra_and_im_pos.2.2.2.2.1
  have hIm := omega9_algebra_and_im_pos.2.2.2.2.2.1
  unfold jarlskogImag
  simp only [map_mul, Complex.conj_ofReal, hConj]
  have hRearrange :
      ((r1 : ℂ) * omega9 k1) * ((r2 : ℂ) * omega9 k2) *
          ((r3 : ℂ) * omega9 (-k3)) * ((r4 : ℂ) * omega9 (-k4)) =
        ((r1 * r2 * r3 * r4 : ℝ) : ℂ) * omega9 (k1 + k2 - k3 - k4) := by
    have hOmegaProd :
        omega9 k1 * omega9 k2 * omega9 (-k3) * omega9 (-k4) = omega9 (k1 + k2 - k3 - k4) := by
      rw [← hAdd, ← hAdd, ← hAdd]
      congr 1
    rw [← hOmegaProd]
    push_cast
    ring
  rw [hRearrange]
  simp only [Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im, zero_mul, add_zero, hIm]

private lemma jarlskogImag_z9_positive_and_real_controls :
    (∀ r1 r2 r3 r4 : ℝ, 0 < r1 → 0 < r2 → 0 < r3 → 0 < r4 →
      0 < jarlskogImag ((r1 : ℂ) * omega9 1) (r2 : ℂ) (r3 : ℂ) (r4 : ℂ)) ∧
    (∀ (r1 r2 r3 r4 : ℝ) (k1 k2 k3 k4 : ℤ),
      0 < r1 → 0 < r2 → 0 < r3 → 0 < r4 →
      1 ≤ k1 + k2 - k3 - k4 → k1 + k2 - k3 - k4 ≤ 4 →
      0 < jarlskogImag ((r1 : ℂ) * omega9 k1) ((r2 : ℂ) * omega9 k2)
        ((r3 : ℂ) * omega9 k3) ((r4 : ℂ) * omega9 k4)) ∧
    (∀ r1 r2 r3 r4 : ℝ, jarlskogImag (r1 : ℂ) (r2 : ℂ) (r3 : ℂ) (r4 : ℂ) = 0) ∧
    (∀ (r1 r2 r3 r4 : ℝ) (k1 k2 k3 k4 : ℤ),
      (9 : ℤ) ∣ (k1 + k2 - k3 - k4) →
      jarlskogImag ((r1 : ℂ) * omega9 k1) ((r2 : ℂ) * omega9 k2)
        ((r3 : ℂ) * omega9 k3) ((r4 : ℂ) * omega9 k4) = 0) := by
  have hZero := omega9_algebra_and_im_pos.1
  have hGeneralPos :
      ∀ (r1 r2 r3 r4 : ℝ) (k1 k2 k3 k4 : ℤ),
        0 < r1 → 0 < r2 → 0 < r3 → 0 < r4 →
        1 ≤ k1 + k2 - k3 - k4 → k1 + k2 - k3 - k4 ≤ 4 →
        0 < jarlskogImag ((r1 : ℂ) * omega9 k1) ((r2 : ℂ) * omega9 k2)
          ((r3 : ℂ) * omega9 k3) ((r4 : ℂ) * omega9 k4) := by
    intro r1 r2 r3 r4 k1 k2 k3 k4 hr1 hr2 hr3 hr4 hLo hHi
    rw [jarlskogImag_omega9_quartet_formula]
    have hLoR : (1 : ℝ) ≤ ((k1 + k2 - k3 - k4 : ℤ) : ℝ) := by exact_mod_cast hLo
    have hHiR : ((k1 + k2 - k3 - k4 : ℤ) : ℝ) ≤ 4 := by exact_mod_cast hHi
    have hAnglePos : 0 < 2 * Real.pi * ((k1 + k2 - k3 - k4 : ℤ) : ℝ) / 9 := by
      have hPi := Real.pi_pos
      nlinarith
    have hAngleLt : 2 * Real.pi * ((k1 + k2 - k3 - k4 : ℤ) : ℝ) / 9 < Real.pi := by
      have hPi := Real.pi_pos
      nlinarith
    have hSinPos : 0 < Real.sin (2 * Real.pi * ((k1 + k2 - k3 - k4 : ℤ) : ℝ) / 9) :=
      Real.sin_pos_of_pos_of_lt_pi hAnglePos hAngleLt
    positivity
  refine ⟨?_, hGeneralPos, ?_, ?_⟩
  · intro r1 r2 r3 r4 hr1 hr2 hr3 hr4
    have h := hGeneralPos r1 r2 r3 r4 1 0 0 0 hr1 hr2 hr3 hr4 (by omega) (by omega)
    simpa only [hZero, mul_one] using h
  · intro r1 r2 r3 r4
    have h := jarlskogImag_omega9_quartet_formula r1 r2 r3 r4 0 0 0 0
    simp only [hZero, mul_one, add_zero, sub_self, Int.cast_zero, mul_zero, zero_div,
      Real.sin_zero] at h
    exact h
  · intro r1 r2 r3 r4 k1 k2 k3 k4 hDiv
    rcases hDiv with ⟨q, hq⟩
    rw [jarlskogImag_omega9_quartet_formula, hq]
    have hArg : 2 * Real.pi * ((9 * q : ℤ) : ℝ) / 9 = ((2 * q : ℤ) : ℝ) * Real.pi := by
      push_cast
      ring
    rw [hArg, Real.sin_int_mul_pi, mul_zero]

/-- **Headline Theorem 3 (Linear `SU(2)_L` BLKT Thresholds, Sign-Corrected Warped IR-BLKT KK Shift,
    and Native `ℤ[ζ_9]` Cyclotomic Jarlskog CP Non-Vanishing):**
    The linear `SU(2)_L` BLKT shifted unification residual `Δ_unif - Δ_2` cancels uniquely at
    `Δ_2 = Δ_unif`, decreases strictly in `Δ_2`, flips sign on overshoot (`Δ_2 > Δ_unif`), and
    widens under negative shifts (`Δ_2 < 0`). Every tree-level UV-BLKT ratio `r / L_5 ≥ 1 / 32`
    with `α_bulk^{-1} ≥ 35` and `Δ_unif ≤ 1 / 5` overshoots (`Δ_2 > 1`, shifted residual `< -4 / 5`),
    whereas standard one-loop radiative UV suppression `(r / L_5) / (4 π)` undershoots everywhere
    for `r / L_5 ≤ 1 / 4` and `Δ_unif ≥ 1 / 10` (`Δ_2 < 1 / 50`, shifted residual `> 2 / 25`).
    In contrast, lowering an electroweak KK mass `0 < M_KK < M_IR` with positive beta jump
    `Δb_diff > 0` yields a strictly positive threshold shift
    `irBlktShift Δb_diff M_IR M_KK = (Δb_diff / (2 π)) * log (M_IR / M_KK) > 0` that strictly
    reduces positive `Δ_unif` in the physical direction, explicitly verified for the warped RS1
    ratio `M_IR / M_KK = √(1 + 2 (r / L_5) (k π R))` and the split-adjoint EW jumps `13 / 6` and
    `47 / 24`. Independently, native `ℤ[ζ_9]` phases `ω_9(k) = exp(2 π i k / 9)` satisfy
    `ω_9(9) = 1`, `‖ω_9(k)‖^2 = 1`, and `Im(ω_9(1)) > 0`, giving exact quartet reduction
    `J_CP = r_1 r_2 r_3 r_4 sin(2 π (k_1 + k_2 - k_3 - k_4) / 9)` that is strictly positive for
    every positive-magnitude quartet with `1 ≤ Δk ≤ 4` (including `k = (1, 0, 0, 0)`) with zero
    continuous phases, while vanishing identically on real matrices (`k = 0`) and whenever
    `9 ∣ Δk`. -/
theorem thm_blkt_threshold_shift_and_z9_cyclotomic_jarlskog_nonvanishing :
    ((∀ Δ_unif Δ_2 : ℝ, Δ_2 = Δ_unif ↔ shiftedUnifResidual Δ_unif Δ_2 = 0) ∧
      (∀ Δ_unif Δ_2 Δ_2' : ℝ,
        Δ_2 < Δ_2' → shiftedUnifResidual Δ_unif Δ_2' < shiftedUnifResidual Δ_unif Δ_2) ∧
      (∀ Δ_unif Δ_2 : ℝ, Δ_unif < Δ_2 → shiftedUnifResidual Δ_unif Δ_2 < 0) ∧
      (∀ Δ_unif Δ_2 : ℝ, Δ_2 < Δ_unif → 0 < shiftedUnifResidual Δ_unif Δ_2) ∧
      (∀ Δ_unif Δ_2 : ℝ, Δ_2 < 0 → Δ_unif < shiftedUnifResidual Δ_unif Δ_2)) ∧
    ((∀ alphaBulkInv ratio Δ_unif : ℝ,
        35 ≤ alphaBulkInv → 1 / 32 ≤ ratio → Δ_unif ≤ 1 / 5 →
        1 < treeBlktShift alphaBulkInv ratio ∧
        shiftedUnifResidual Δ_unif (treeBlktShift alphaBulkInv ratio) < -(4 / 5)) ∧
      (∀ ratio Δ_unif : ℝ,
        ratio ≤ 1 / 4 → 1 / 10 ≤ Δ_unif →
        oneLoopTreeBlktShift ratio < 1 / 50 ∧
        2 / 25 < shiftedUnifResidual Δ_unif (oneLoopTreeBlktShift ratio)) ∧
      (∀ Δb_diff M_IR M_KK Δ_unif : ℝ,
        0 < Δb_diff → 0 < M_KK → M_KK < M_IR →
        0 < irBlktShift Δb_diff M_IR M_KK ∧
        shiftedUnifResidual Δ_unif (irBlktShift Δb_diff M_IR M_KK) < Δ_unif) ∧
      (∀ Δb_diff ratio kPiR Δ_unif : ℝ,
        0 < Δb_diff → 0 < ratio → 0 < kPiR →
        1 < warpedIrMassRatio ratio kPiR ∧
        irBlktShift Δb_diff (warpedIrMassRatio ratio kPiR) 1 =
          (Δb_diff / (4 * Real.pi)) * Real.log (1 + 2 * ratio * kPiR) ∧
        0 < irBlktShift Δb_diff (warpedIrMassRatio ratio kPiR) 1 ∧
        shiftedUnifResidual Δ_unif (irBlktShift Δb_diff (warpedIrMassRatio ratio kPiR) 1) <
          Δ_unif) ∧
      (∀ ratio kPiR Δ_unif : ℝ,
        0 < ratio → 0 < kPiR →
        0 < irBlktShift (13 / 6) (warpedIrMassRatio ratio kPiR) 1 ∧
        0 < irBlktShift (47 / 24) (warpedIrMassRatio ratio kPiR) 1 ∧
        shiftedUnifResidual Δ_unif (irBlktShift (47 / 24) (warpedIrMassRatio ratio kPiR) 1) <
          Δ_unif)) ∧
    (omega9 0 = 1 ∧
      omega9 9 = 1 ∧
      (∀ k : ℤ, Complex.normSq (omega9 k) = 1) ∧
      (∀ k m : ℤ, omega9 (k + m) = omega9 k * omega9 m) ∧
      (∀ k : ℤ, starRingEnd ℂ (omega9 k) = omega9 (-k)) ∧
      (∀ k : ℤ, (omega9 k).im = Real.sin (2 * Real.pi * (k : ℝ) / 9)) ∧
      0 < (omega9 1).im) ∧
    (∀ (r1 r2 r3 r4 : ℝ) (k1 k2 k3 k4 : ℤ),
      jarlskogImag ((r1 : ℂ) * omega9 k1) ((r2 : ℂ) * omega9 k2)
        ((r3 : ℂ) * omega9 k3) ((r4 : ℂ) * omega9 k4) =
        r1 * r2 * r3 * r4 * Real.sin (2 * Real.pi * ((k1 + k2 - k3 - k4 : ℤ) : ℝ) / 9)) ∧
    ((∀ r1 r2 r3 r4 : ℝ, 0 < r1 → 0 < r2 → 0 < r3 → 0 < r4 →
        0 < jarlskogImag ((r1 : ℂ) * omega9 1) (r2 : ℂ) (r3 : ℂ) (r4 : ℂ)) ∧
      (∀ (r1 r2 r3 r4 : ℝ) (k1 k2 k3 k4 : ℤ),
        0 < r1 → 0 < r2 → 0 < r3 → 0 < r4 →
        1 ≤ k1 + k2 - k3 - k4 → k1 + k2 - k3 - k4 ≤ 4 →
        0 < jarlskogImag ((r1 : ℂ) * omega9 k1) ((r2 : ℂ) * omega9 k2)
          ((r3 : ℂ) * omega9 k3) ((r4 : ℂ) * omega9 k4)) ∧
      (∀ r1 r2 r3 r4 : ℝ, jarlskogImag (r1 : ℂ) (r2 : ℂ) (r3 : ℂ) (r4 : ℂ) = 0) ∧
      (∀ (r1 r2 r3 r4 : ℝ) (k1 k2 k3 k4 : ℤ),
        (9 : ℤ) ∣ (k1 + k2 - k3 - k4) →
        jarlskogImag ((r1 : ℂ) * omega9 k1) ((r2 : ℂ) * omega9 k2)
          ((r3 : ℂ) * omega9 k3) ((r4 : ℂ) * omega9 k4) = 0)) := by
  exact ⟨blkt_threshold_shift_laws,
    blkt_tree_radiative_and_warped_ir_sign_laws,
    omega9_algebra_and_im_pos,
    jarlskogImag_omega9_quartet_formula,
    jarlskogImag_z9_positive_and_real_controls⟩

end Unified3DD4ScatteringBLKTAndCyclotomicFlavor
end Vibe

end

end
