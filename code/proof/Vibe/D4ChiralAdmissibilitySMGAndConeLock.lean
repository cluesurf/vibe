module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Complex.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Pow.Real
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Trace

import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# `D_4` Chiral Admissibility, Luttinger-Zero SMG, Conformal Cone Lock & D-Theory Scaling (`OP-12`, `OP-06`, `OP-04`)

Scope: Five constructive, self-contained theorems covering Lüscher admissibility, overlap measure
integrability, Golterman-Shamir Luttinger-surface symmetric mass generation, conformal fixed-point
power-law escape from the logarithmic running wall, and `D_4 × L_5` D-theory exponential scaling:
(1) Kato-Hernández-Jansen-Lüscher spectral-gap lower bound `H_W(U)^2 >= (1 - c_lat * ε) M^2 I > 0`
    for `ε < 1 / c_lat`, explicitly instantiated for both `D_4` triangular (`c_lat = 24`) and `ℤ^4`
    square (`c_lat = 30`) plaquette bounds, paired with an explicit `2 × 2` zero-mode
    admissibility-violation witness at `ε = 1 / c_lat`.
(2) Exact 2-parameter curvature integrability identity `∂_s j_t - ∂_t j_s = Ω_{st}` showing strict
    gauge-phase independence for Lüscher's overlap fermion measure current, paired with discrete
    plaquette gauge invariance and discrete Stokes cancellation `∑_{face} Ω = 0` on any closed
    periodic 2-cycle when the cohomological obstruction vanishes.
(3) Sharp algebraic distinction between the Golterman-Shamir (2024) Luttinger-surface SMG
    propagator `G_SMG(ω) = ω / (ω^2 - Δ_SMG^2)` (`G_SMG(0) = 0`, odd chiral symmetry, zero real
    part on the imaginary frequency axis, and opposite-sign `+1` logarithmic-derivative winding
    residue at `z = 0`) versus the symmetry-breaking Dirac mass propagator
    `G_Dirac(ω) = (ω + m) / (ω^2 - m^2)` (`G_Dirac(0) = -1/m ≠ 0`, nonzero chiral-breaking real
    part on the imaginary axis).
(4) Exact conformal fixed-point power-law escape `(10^{-19})^γ_* <= 10^{-15}` whenever
    `γ_* >= 15 / 19`, contrasted with the weak-coupling logarithmic wall `1 / (1 + c * ln(10^{19}))`
    which remains strictly above `10^{-15}` for all `0 <= c <= 10^{13}` (and above `10^{-3}` for
    all `O(1)` couplings `0 <= c <= 10`).
(5) Exact `D_4 × L_5` D-theory dimensional-reduction coupling scaling `1 / g_4^2 = L_5 / g_5^2`
    and exponential correlation-length law `ξ(L_5) = ξ_0 * exp(c * L_5)` escaping any fixed
    finite-subgroup freezing ceiling `ξ_freeze` once `L_5 > (1/c) * ln(ξ_freeze / ξ_0)`, paired
    with an explicit finite-`L_5` scope-boundary separation witness.

Does not prove: Non-perturbative `a → 0+` interacting chiral `SU(5)` continuum limit, dynamical
all-spacings complex-phase chiral Monte Carlo without sign problem, or non-perturbative existence
of a 4D conformal fixed point with `γ_* ≥ 15 / 19` in a specific interacting lattice gauge theory.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace D4ChiralAdmissibilitySMGAndConeLock

open scoped Matrix BigOperators

/-! ## Section 1: Kato-Hernández-Jansen-Lüscher Spectral-Gap Lower Bound & `2 × 2` Violation Witness -/

/-- Complex Hermitian quadratic form `v† A v` projected to `ℝ`. -/
def hermQuad {n : ℕ} (A : Matrix (Fin n) (Fin n) ℂ) (v : Fin n → ℂ) : ℝ :=
  (star v ⬝ᵥ (A *ᵥ v)).re

/-- Squared Euclidean norm `v† v` in `ℝ`. -/
def vecNormSq {n : ℕ} (v : Fin n → ℂ) : ℝ :=
  (star v ⬝ᵥ v).re

private lemma vecNormSq_eq_sum {n : ℕ} (v : Fin n → ℂ) :
    vecNormSq v = ∑ i : Fin n, ((v i).re ^ 2 + (v i).im ^ 2) := by
  unfold vecNormSq dotProduct
  rw [Complex.re_sum]
  refine Finset.sum_congr rfl ?_
  intro i _
  simp [Complex.mul_re]
  ring

private lemma vecNormSq_nonneg {n : ℕ} (v : Fin n → ℂ) : 0 ≤ vecNormSq v := by
  rw [vecNormSq_eq_sum]
  exact Finset.sum_nonneg (fun i _ => by positivity)

private lemma vecNormSq_pos_of_ne_zero {n : ℕ} {v : Fin n → ℂ} (hv : v ≠ 0) :
    0 < vecNormSq v := by
  rw [vecNormSq_eq_sum]
  have hEx : ∃ i : Fin n, v i ≠ 0 := by
    by_contra h
    push Not at h
    exact hv (funext h)
  rcases hEx with ⟨i0, hi0⟩
  have hTermPos : 0 < (v i0).re ^ 2 + (v i0).im ^ 2 := by
    by_contra hLe
    push Not at hLe
    have hRe0 : (v i0).re = 0 := by nlinarith [sq_nonneg (v i0).re, sq_nonneg (v i0).im]
    have hIm0 : (v i0).im = 0 := by nlinarith [sq_nonneg (v i0).re, sq_nonneg (v i0).im]
    exact hi0 (Complex.ext hRe0 hIm0)
  exact Finset.sum_pos' (fun i _ => by positivity) ⟨i0, Finset.mem_univ i0, hTermPos⟩

private lemma hermQuad_add {n : ℕ} (A B : Matrix (Fin n) (Fin n) ℂ) (v : Fin n → ℂ) :
    hermQuad (A + B) v = hermQuad A v + hermQuad B v := by
  unfold hermQuad
  rw [Matrix.add_mulVec, dotProduct_add, Complex.add_re]

/-- Explicit `2 × 2` unperturbed Hermitian Wilson-Dirac kernel `H_0 = M · diag(1, -1)`. -/
def witnessH0 (M : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![(M : ℂ), 0; 0, -(M : ℂ)]

/-- Explicit `2 × 2` perturbed Hermitian Wilson-Dirac kernel `H_W = diag(0, -M)` with a zero mode. -/
def witnessHW (M : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![(0 : ℂ), 0; 0, -(M : ℂ)]

/-- Explicit `2 × 2` plaquette-curvature remainder `R = diag(-M^2, 0)` saturating `ε = 1 / c_lat`. -/
def witnessR (M : ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![-((M : ℂ) ^ 2), 0; 0, (0 : ℂ)]

/-- **Headline Theorem 1 (Kato-Hernández-Jansen-Lüscher Admissibility Gap & Violation Witness).**
    (1) General Kato-HJL spectral-gap lower bound: whenever `H_W^2 = H_0^2 + R` with
        `H_0^2 ≥ M^2 I` and `|v† R v| ≤ c_lat ε M^2 (v† v)`, for every `ε < 1 / c_lat` we have
        `H_W^2 ≥ (1 - c_lat ε) M^2 I > 0` and `H_W v ≠ 0` for every nonzero vector `v`.
    (2) Explicit lattice instantiations for `ℤ^4` square plaquettes (`c_lat = 30`, `ε < 1/30`)
        and `D_4` triangular plaquettes (`c_lat = 24`, `ε < 1/24`), with strict widening
        `1/30 < 1/24` and positive `D_4` residual gap `(1 - 24 * (1/30)) M^2 = (1/5) M^2 > 0`
        at the `ℤ^4` threshold `ε = 1/30`.
    (3) Constructive `2 × 2` admissibility-violation witness at `ε = 1 / c_lat`: `H_0`, `H_W`, `R`
        are Hermitian, `H_W^2 = H_0^2 + R`, `H_0^2 = M^2 I`, `|v† R v| ≤ c_lat (1/c_lat) M^2 (v† v)`
        for all `v`, yet `v_0 = ![1, 0] ≠ 0` is an exact zero mode `H_W v_0 = 0`. -/
theorem thm_vibe_dcsc_luscher_admissibility_gap_and_violation_witness :
    -- (1) General Kato-HJL spectral-gap lower bound and zero-mode exclusion for ε < 1 / c_lat
    (∀ {n : ℕ} (HW H0 R : Matrix (Fin n) (Fin n) ℂ) (M cLat ε : ℝ),
      0 < M → 0 < cLat → 0 ≤ ε → ε < 1 / cLat →
      HW * HW = H0 * H0 + R →
      (∀ v : Fin n → ℂ, M ^ 2 * vecNormSq v ≤ hermQuad (H0 * H0) v) →
      (∀ v : Fin n → ℂ, |hermQuad R v| ≤ cLat * ε * M ^ 2 * vecNormSq v) →
      0 < (1 - cLat * ε) * M ^ 2 ∧
      (∀ v : Fin n → ℂ, (1 - cLat * ε) * M ^ 2 * vecNormSq v ≤ hermQuad (HW * HW) v) ∧
      (∀ v : Fin n → ℂ, v ≠ 0 → 0 < hermQuad (HW * HW) v ∧ HW *ᵥ v ≠ 0)) ∧
    -- (2) Explicit D_4 triangular (c_lat = 24) vs Z^4 square (c_lat = 30) admissibility thresholds
    (((1 / 30 : ℝ) < 1 / 24) ∧
     (∀ (M ε : ℝ), 0 < M → 0 ≤ ε → ε < 1 / 30 →
       0 < (1 - 30 * ε) * M ^ 2 ∧ (1 - 30 * ε) * M ^ 2 ≤ (1 - 24 * ε) * M ^ 2) ∧
     (∀ (M ε : ℝ), 0 < M → 0 ≤ ε → ε < 1 / 24 →
       0 < (1 - 24 * ε) * M ^ 2) ∧
     (∀ M : ℝ, 0 < M → (1 - 24 * (1 / 30 : ℝ)) * M ^ 2 = (1 / 5 : ℝ) * M ^ 2 ∧
       0 < (1 - 24 * (1 / 30 : ℝ)) * M ^ 2)) ∧
    -- (3) Constructive 2x2 zero-mode admissibility-violation witness at ε = 1 / c_lat
    (∀ (M cLat : ℝ), 0 < M → 0 < cLat →
      let H0 := witnessH0 M
      let HW := witnessHW M
      let R := witnessR M
      let v0 : Fin 2 → ℂ := ![1, 0]
      H0ᴴ = H0 ∧ HWᴴ = HW ∧ Rᴴ = R ∧
      HW * HW = H0 * H0 + R ∧
      (∀ v : Fin 2 → ℂ, hermQuad (H0 * H0) v = M ^ 2 * vecNormSq v) ∧
      (∀ v : Fin 2 → ℂ, |hermQuad R v| ≤ cLat * (1 / cLat) * M ^ 2 * vecNormSq v) ∧
      v0 ≠ 0 ∧ HW *ᵥ v0 = 0 ∧ (HW * HW) *ᵥ v0 = 0) := by
  refine ⟨?_, ?_, ?_⟩
  · intro n HW H0 R M cLat ε hM hcLat hε hεLt hSplit hH0 hR
    have hcεLt : cLat * ε < 1 := by
      have h := mul_lt_mul_of_pos_left hεLt hcLat
      rwa [mul_one_div_cancel (ne_of_gt hcLat)] at h
    have hFactorPos : 0 < (1 - cLat * ε) * M ^ 2 := by
      have h1 : 0 < 1 - cLat * ε := by linarith
      have h2 : 0 < M ^ 2 := pow_pos hM 2
      exact mul_pos h1 h2
    have hQuadBound : ∀ v : Fin n → ℂ,
        (1 - cLat * ε) * M ^ 2 * vecNormSq v ≤ hermQuad (HW * HW) v := by
      intro v
      rw [hSplit, hermQuad_add]
      have h0v := hH0 v
      have hRv := (abs_le.mp (hR v)).1
      linarith
    refine ⟨hFactorPos, hQuadBound, ?_⟩
    intro v hv
    have hNormPos : 0 < vecNormSq v := vecNormSq_pos_of_ne_zero hv
    have hPos : 0 < hermQuad (HW * HW) v :=
      lt_of_lt_of_le (mul_pos hFactorPos hNormPos) (hQuadBound v)
    refine ⟨hPos, ?_⟩
    intro hZero
    have hSqZero : (HW * HW) *ᵥ v = 0 := by
      rw [← Matrix.mulVec_mulVec, hZero, Matrix.mulVec_zero]
    have hQuadZero : hermQuad (HW * HW) v = 0 := by
      unfold hermQuad
      rw [hSqZero, dotProduct_zero, Complex.zero_re]
    linarith
  · refine ⟨by norm_num, ?_, ?_, ?_⟩
    · intro M ε hM hε hLt
      have hM2 : 0 < M ^ 2 := pow_pos hM 2
      have h1 : 0 < 1 - 30 * ε := by linarith
      refine ⟨mul_pos h1 hM2, ?_⟩
      nlinarith
    · intro M ε hM hε hLt
      have hM2 : 0 < M ^ 2 := pow_pos hM 2
      have h1 : 0 < 1 - 24 * ε := by linarith
      exact mul_pos h1 hM2
    · intro M hM
      have hM2 : 0 < M ^ 2 := pow_pos hM 2
      constructor
      · ring
      · nlinarith
  · intro M cLat hM hcLat H0 HW R v0
    have hH0Herm : H0ᴴ = H0 := by
      ext i j
      fin_cases i <;> fin_cases j <;> simp [H0, witnessH0]
    have hHWHerm : HWᴴ = HW := by
      ext i j
      fin_cases i <;> fin_cases j <;> simp [HW, witnessHW]
    have hRHerm : Rᴴ = R := by
      ext i j
      fin_cases i <;> fin_cases j <;> simp [R, witnessR]
    have hSplit : HW * HW = H0 * H0 + R := by
      ext i j
      fin_cases i <;> fin_cases j <;>
        (simp [HW, H0, R, witnessHW, witnessH0, witnessR, Matrix.mul_apply, Fin.sum_univ_two]; try ring)
    have hH0Quad : ∀ v : Fin 2 → ℂ, hermQuad (H0 * H0) v = M ^ 2 * vecNormSq v := by
      intro v
      unfold hermQuad vecNormSq dotProduct
      simp [H0, witnessH0, Matrix.mul_apply, Matrix.mulVec, Fin.sum_univ_two, Complex.mul_re,
        Complex.mul_im]
      ring
    have hRQuad : ∀ v : Fin 2 → ℂ, |hermQuad R v| ≤ cLat * (1 / cLat) * M ^ 2 * vecNormSq v := by
      intro v
      rw [mul_one_div_cancel (ne_of_gt hcLat), one_mul]
      have hReq : hermQuad R v = -(M ^ 2 * ((v 0).re ^ 2 + (v 0).im ^ 2)) := by
        unfold hermQuad dotProduct
        simp [R, witnessR, Matrix.mulVec, Fin.sum_univ_two, Complex.mul_re, Complex.mul_im,
          ← Complex.ofReal_pow]
        ring
      have hNorm : vecNormSq v = ((v 0).re ^ 2 + (v 0).im ^ 2) + ((v 1).re ^ 2 + (v 1).im ^ 2) := by
        rw [vecNormSq_eq_sum, Fin.sum_univ_two]
      rw [hReq, hNorm, abs_neg, abs_of_nonneg (by positivity)]
      have hNonneg1 : 0 ≤ (v 1).re ^ 2 + (v 1).im ^ 2 := by positivity
      have hM2Nonneg : 0 ≤ M ^ 2 := sq_nonneg M
      nlinarith
    have hv0Ne : v0 ≠ 0 := by
      intro h
      have h0 : v0 0 = 0 := congrArg (fun f => f 0) h
      simp [v0] at h0
    have hHWv0 : HW *ᵥ v0 = 0 := by
      ext i
      fin_cases i <;> simp [HW, witnessHW, v0, Matrix.mulVec, dotProduct, Fin.sum_univ_two]
    have hHWSqv0 : (HW * HW) *ᵥ v0 = 0 := by
      rw [← Matrix.mulVec_mulVec, hHWv0, Matrix.mulVec_zero]
    exact ⟨hH0Herm, hHWHerm, hRHerm, hSplit, hH0Quad, hRQuad, hv0Ne, hHWv0, hHWSqv0⟩

/-! ## Section 2: Lüscher Overlap Fermion Measure Current Integrability & Discrete Stokes Cancellation -/

/-- Gauge-invariant Lüscher-Berry 2-form curvature `Ω_{st} = Im Tr((∂_s P)† ∂_t P - (∂_t P)† ∂_s P)`. -/
def luscherCurvature {n : ℕ} (dsP dtP : Matrix (Fin n) (Fin n) ℂ) : ℝ :=
  (Matrix.trace (dsPᴴ * dtP - dtPᴴ * dsP)).im

/-- Periodic successor on `Fin N` (`0 < N`) via modular wraparound `(i + 1) mod N`. -/
def finNext {N : ℕ} (hN : 0 < N) (i : Fin N) : Fin N :=
  ⟨(i.val + 1) % N, Nat.mod_lt _ hN⟩

/-- Discrete 2D plaquette curvature (oriented circulation around cell `(i, j)`) on a periodic torus. -/
def discretePlaquetteCurv {M N : ℕ} (hM : 0 < M) (hN : 0 < N)
    (As At : Fin M → Fin N → ℝ) (i : Fin M) (j : Fin N) : ℝ :=
  (As i j + At (finNext hM i) j) - (At i j + As i (finNext hN j))

private lemma finNext_bijective {N : ℕ} (hN : 0 < N) : Function.Bijective (finNext hN) := by
  refine (Fintype.bijective_iff_injective_and_card (finNext hN)).mpr ⟨?_, rfl⟩
  intro a b hab
  have hMod : (a.val + 1) % N = (b.val + 1) % N := congrArg Fin.val hab
  by_cases ha : a.val + 1 < N
  · by_cases hb : b.val + 1 < N
    · rw [Nat.mod_eq_of_lt ha, Nat.mod_eq_of_lt hb] at hMod
      exact Fin.ext (Nat.succ.inj hMod)
    · have hbEq : b.val + 1 = N := by omega
      rw [Nat.mod_eq_of_lt ha, hbEq, Nat.mod_self] at hMod
      omega
  · have haEq : a.val + 1 = N := by omega
    by_cases hb : b.val + 1 < N
    · rw [haEq, Nat.mod_self, Nat.mod_eq_of_lt hb] at hMod
      omega
    · have hbEq : b.val + 1 = N := by omega
      exact Fin.ext (by omega)

private lemma sum_finNext {N : ℕ} (hN : 0 < N) (f : Fin N → ℝ) :
    (∑ i : Fin N, f (finNext hN i)) = ∑ i : Fin N, f i :=
  Fintype.sum_bijective (finNext hN) (finNext_bijective hN) _ _ (fun _ => rfl)

/-- **Headline Theorem 2 (Lüscher Overlap Measure Current Integrability & Discrete Stokes Cancellation).**
    (1) Differential 2-parameter curvature integrability: for any matrix family `(P, ∂_s P, ∂_t P)`
        with commuting mixed partials `∂_s ∂_t P = ∂_t ∂_s P` and gauge phase `φ` with
        `∂_s ∂_t φ = ∂_t ∂_s φ`, the curl `∂_s j_t - ∂_t j_s` of the Lüscher measure currents
        `j_s = Im Tr(P† ∂_s P) + ∂_s φ`, `j_t = Im Tr(P† ∂_t P) + ∂_t φ` equals the strictly
        gauge-phase-independent curvature `Ω_{st} = Im Tr((∂_s P)† ∂_t P - (∂_t P)† ∂_s P)`.
    (2) Exact discrete gauge invariance on any periodic 2-torus `Fin M × Fin N`: shifting links by
        any discrete gauge gradient `Δ_s φ, Δ_t φ` leaves every plaquette curvature `Ω(i, j)`
        identically unchanged.
    (3) Discrete Stokes cancellation on any closed periodic 2-cycle: `∑_{i, j} Ω(i, j) = 0`, and
        for a curvature with cohomological obstruction `Ω_full = Ω_exact + c`,
        `∑_{i, j} Ω_full(i, j) = 0 ↔ ∑_{i, j} c(i, j) = 0`. -/
theorem thm_vibe_dcsc_luscher_measure_current_integrability :
    -- (1) Exact 2-parameter differential curl identity & strict gauge-phase independence
    (∀ {n : ℕ} (P dsP dtP dstP dtsP : Matrix (Fin n) (Fin n) ℂ) (dstPhi dtsPhi : ℝ),
      dstP = dtsP → dstPhi = dtsPhi →
      let dsJt := (Matrix.trace (dsPᴴ * dtP + Pᴴ * dstP)).im + dstPhi
      let dtJs := (Matrix.trace (dtPᴴ * dsP + Pᴴ * dtsP)).im + dtsPhi
      dsJt - dtJs = luscherCurvature dsP dtP) ∧
    -- (2) Exact discrete plaquette gauge invariance under arbitrary lattice phase shifts φ(i, j)
    (∀ {M N : ℕ} (hM : 0 < M) (hN : 0 < N) (As At phi : Fin M → Fin N → ℝ)
      (i : Fin M) (j : Fin N),
      let As' : Fin M → Fin N → ℝ := fun a b => As a b + (phi (finNext hM a) b - phi a b)
      let At' : Fin M → Fin N → ℝ := fun a b => At a b + (phi a (finNext hN b) - phi a b)
      discretePlaquetteCurv hM hN As' At' i j = discretePlaquetteCurv hM hN As At i j) ∧
    -- (3) Discrete Stokes cancellation ∑_{face} Ω = 0 on any closed 2-torus & cohomological obstruction iff
    (∀ {M N : ℕ} (hM : 0 < M) (hN : 0 < N) (As At : Fin M → Fin N → ℝ),
      (∑ i : Fin M, ∑ j : Fin N, discretePlaquetteCurv hM hN As At i j) = 0) ∧
    (∀ {M N : ℕ} (hM : 0 < M) (hN : 0 < N) (As At c : Fin M → Fin N → ℝ),
      ((∑ i : Fin M, ∑ j : Fin N, (discretePlaquetteCurv hM hN As At i j + c i j)) = 0) ↔
      (∑ i : Fin M, ∑ j : Fin N, c i j) = 0) := by
  have hStokes : ∀ {M N : ℕ} (hM : 0 < M) (hN : 0 < N) (As At : Fin M → Fin N → ℝ),
      (∑ i : Fin M, ∑ j : Fin N, discretePlaquetteCurv hM hN As At i j) = 0 := by
    intro M N hM hN As At
    unfold discretePlaquetteCurv
    simp_rw [Finset.sum_sub_distrib, Finset.sum_add_distrib]
    have hAtShift : (∑ i : Fin M, ∑ j : Fin N, At (finNext hM i) j) =
        ∑ i : Fin M, ∑ j : Fin N, At i j :=
      sum_finNext hM (fun i => ∑ j : Fin N, At i j)
    have hAsShift : (∑ i : Fin M, ∑ j : Fin N, As i (finNext hN j)) =
        ∑ i : Fin M, ∑ j : Fin N, As i j := by
      refine Finset.sum_congr rfl ?_
      intro i _
      exact sum_finNext hN (fun j => As i j)
    rw [hAtShift, hAsShift]
    ring
  refine ⟨?_, ?_, hStokes, ?_⟩
  · intro n P dsP dtP dstP dtsP dstPhi dtsPhi hP hPhi dsJt dtJs
    simp only [dsJt, dtJs, luscherCurvature, hP, hPhi, Matrix.trace_add, Matrix.trace_sub,
      Complex.add_im, Complex.sub_im]
    ring
  · intro M N hM hN As At phi i j As' At'
    simp only [discretePlaquetteCurv, As', At']
    ring
  · intro M N hM hN As At c
    simp_rw [Finset.sum_add_distrib]
    rw [hStokes hM hN As At, zero_add]

/-! ## Section 3: Golterman-Shamir (2024) Luttinger-Surface SMG Zero vs Symmetry-Breaking Dirac Pole -/

/-- Real-frequency Golterman-Shamir Luttinger-surface SMG propagator `G_SMG(ω) = ω / (ω^2 - Δ^2)`. -/
noncomputable def gSMG (Δ ω : ℝ) : ℝ :=
  ω / (ω ^ 2 - Δ ^ 2)

/-- Real-frequency symmetry-breaking Dirac mass propagator `G_Dirac(ω) = (ω + m) / (ω^2 - m^2)`. -/
noncomputable def gDirac (m ω : ℝ) : ℝ :=
  (ω + m) / (ω ^ 2 - m ^ 2)

/-- Complex-frequency Golterman-Shamir SMG propagator `G_SMG(z) = z / (z^2 - Δ^2)`. -/
noncomputable def gSMGC (Δ : ℝ) (z : ℂ) : ℂ :=
  z / (z ^ 2 - (Δ : ℂ) ^ 2)

/-- Complex-frequency symmetry-breaking Dirac propagator `G_Dirac(z) = (z + m) / (z^2 - m^2)`. -/
noncomputable def gDiracC (m : ℝ) (z : ℂ) : ℂ :=
  (z + (m : ℂ)) / (z ^ 2 - (m : ℂ) ^ 2)

/-- **Headline Theorem 3 (Golterman-Shamir Luttinger-Surface SMG Zero vs Symmetry-Breaking Dirac Pole).**
    Proves the sharp algebraic and spectral separation between chiral-symmetry-preserving SMG and
    chiral-symmetry-breaking Dirac mass generation:
    (1) `G_SMG(0) = 0` (exact Luttinger zero), exact odd chiral parity `G_SMG(-ω) = -G_SMG(ω)`,
        and no pole inside the gap `|ω| < Δ` (`ω^2 - Δ^2 < 0`).
    (2) On the Euclidean imaginary frequency axis `z = i ω_E`, `G_SMG(i ω_E)` is purely imaginary
        (`Re G_SMG(i ω_E) = 0`, zero scalar condensate) with `Im G_SMG(i ω_E) = -ω_E / (ω_E^2 + Δ^2)`,
        whereas `G_Dirac(i ω_E)` has strictly nonzero scalar real part
        `Re G_Dirac(i ω_E) = -m / (ω_E^2 + m^2) ≠ 0` and `G_Dirac(0) = -1 / m ≠ 0`.
    (3) Opposite-sign logarithmic-derivative winding contribution: for `z ≠ 0` and `z^2 ≠ Δ^2`,
        the exact logarithmic derivative of `G_SMG` decomposes as
        `G_SMG'(z) / G_SMG(z) = (+1) / z - 2 z / (z^2 - Δ^2)`, carrying residue `+1` at `z = 0`
        (exact opposite sign to a free chiral pole `G_free(z) = 1 / z` with residue `-1`, giving
        `(+1) + (-1) = 0`). -/
theorem thm_vibe_dcsc_golterman_shamir_luttinger_zero_vs_dirac_pole :
    -- (1) SMG Luttinger zero at ω = 0, exact odd chiral symmetry, & pole-free gap (-Δ, Δ)
    (∀ (Δ : ℝ), 0 < Δ →
      gSMG Δ 0 = 0 ∧
      (∀ ω : ℝ, gSMG Δ (-ω) = -gSMG Δ ω) ∧
      (∀ ω : ℝ, |ω| < Δ → ω ^ 2 - Δ ^ 2 < 0)) ∧
    -- (2) Dirac mass propagator breaks chiral symmetry: G_Dirac(0) = -1/m ≠ 0 and G_SMG(0) ≠ G_Dirac(0)
    (∀ (Δ m : ℝ), 0 < Δ → m ≠ 0 →
      gDirac m 0 = -1 / m ∧
      gDirac m 0 ≠ 0 ∧
      gSMG Δ 0 ≠ gDirac m 0) ∧
    -- (3) Euclidean imaginary-axis separation: Re G_SMG(i ω_E) = 0 vs Re G_Dirac(i ω_E) = -m / (ω_E^2 + m^2) ≠ 0
    (∀ (Δ m ωE : ℝ), 0 < Δ → m ≠ 0 →
      (gSMGC Δ (Complex.I * (ωE : ℂ))).re = 0 ∧
      (gSMGC Δ (Complex.I * (ωE : ℂ))).im = -ωE / (ωE ^ 2 + Δ ^ 2) ∧
      (gDiracC m (Complex.I * (ωE : ℂ))).re = -m / (ωE ^ 2 + m ^ 2) ∧
      (gDiracC m (Complex.I * (ωE : ℂ))).re ≠ 0) ∧
    -- (4) Exact opposite-sign logarithmic-derivative winding residue (+1 vs -1) at z = 0
    (∀ (Δ : ℝ) (z : ℂ), z ≠ 0 → z ^ 2 - (Δ : ℂ) ^ 2 ≠ 0 →
      let dGSMG : ℂ := -((z ^ 2 + (Δ : ℂ) ^ 2) / (z ^ 2 - (Δ : ℂ) ^ 2) ^ 2)
      let dGFree : ℂ := -(1 / z ^ 2)
      let gFree : ℂ := 1 / z
      dGSMG / gSMGC Δ z = (1 : ℂ) / z - (2 * z) / (z ^ 2 - (Δ : ℂ) ^ 2) ∧
      dGFree / gFree = (-1 : ℂ) / z ∧
      ((1 : ℤ) + (-1 : ℤ) = 0)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro Δ hΔ
    refine ⟨?_, ?_, ?_⟩
    · simp [gSMG]
    · intro ω
      unfold gSMG
      ring
    · intro ω hAbs
      have hSq : ω ^ 2 < Δ ^ 2 := by
        have h1 := (abs_lt.mp hAbs).1
        have h2 := (abs_lt.mp hAbs).2
        nlinarith
      linarith
  · intro Δ m hΔ hm
    have hVal : gDirac m 0 = -1 / m := by
      unfold gDirac
      field_simp [hm]
      ring
    have hNe : gDirac m 0 ≠ 0 := by
      rw [hVal]
      exact div_ne_zero (by norm_num) hm
    refine ⟨hVal, hNe, ?_⟩
    rw [show gSMG Δ 0 = 0 by simp [gSMG]]
    exact Ne.symm hNe
  · intro Δ m ωE hΔ hm
    have hDenΔ : 0 < ωE ^ 2 + Δ ^ 2 := by positivity
    have hDenM : 0 < ωE ^ 2 + m ^ 2 := by
      have hm2 : 0 < m ^ 2 := sq_pos_of_ne_zero hm
      linarith [sq_nonneg ωE]
    have hSMGEq : gSMGC Δ (Complex.I * (ωE : ℂ)) =
        Complex.I * ((-ωE / (ωE ^ 2 + Δ ^ 2) : ℝ) : ℂ) := by
      unfold gSMGC
      have hSq : (Complex.I * (ωE : ℂ)) ^ 2 - (Δ : ℂ) ^ 2 = -(((ωE ^ 2 + Δ ^ 2 : ℝ) : ℂ)) := by
        push_cast
        ring_nf
        rw [Complex.I_sq]
        ring
      rw [hSq]
      have hDenC : (((ωE ^ 2 + Δ ^ 2 : ℝ) : ℂ)) ≠ 0 :=
        Complex.ofReal_ne_zero.mpr (ne_of_gt hDenΔ)
      push_cast
      field_simp [hDenC]
    have hDiracEq : gDiracC m (Complex.I * (ωE : ℂ)) =
        ((-m / (ωE ^ 2 + m ^ 2) : ℝ) : ℂ) + Complex.I * ((-ωE / (ωE ^ 2 + m ^ 2) : ℝ) : ℂ) := by
      unfold gDiracC
      have hSq : (Complex.I * (ωE : ℂ)) ^ 2 - (m : ℂ) ^ 2 = -(((ωE ^ 2 + m ^ 2 : ℝ) : ℂ)) := by
        push_cast
        ring_nf
        rw [Complex.I_sq]
        ring
      rw [hSq]
      have hDenC : (((ωE ^ 2 + m ^ 2 : ℝ) : ℂ)) ≠ 0 :=
        Complex.ofReal_ne_zero.mpr (ne_of_gt hDenM)
      push_cast
      field_simp [hDenC]
      ring
    rw [hSMGEq, hDiracEq]
    refine ⟨?_, ?_, ?_, ?_⟩
    · simp only [Complex.mul_re, Complex.I_re, Complex.I_im, Complex.ofReal_re, Complex.ofReal_im]
      ring
    · simp only [Complex.mul_im, Complex.I_re, Complex.I_im, Complex.ofReal_re, Complex.ofReal_im]
      ring
    · simp only [Complex.add_re, Complex.mul_re, Complex.I_re, Complex.I_im,
        Complex.ofReal_re, Complex.ofReal_im]
      ring
    · simp only [Complex.add_re, Complex.ofReal_re, Complex.mul_re, Complex.I_re, Complex.I_im,
        Complex.ofReal_im, zero_mul, mul_zero, sub_self, add_zero]
      exact div_ne_zero (neg_ne_zero.mpr hm) (ne_of_gt hDenM)
  · intro Δ z hz hDen dGSMG dGFree gFree
    refine ⟨?_, ?_, by norm_num⟩
    · simp only [dGSMG, gSMGC]
      field_simp [hz, hDen]
      ring
    · simp only [dGFree, gFree]
      field_simp [hz]

/-! ## Section 4: Conformal Fixed-Point Power-Law Escape vs Weak-Coupling Logarithmic Wall (`OP-06`) -/

/-- Elementary self-contained upper bound `ln(10) < 3` via `e^{1/2} ≥ 3/2 ⇒ e^3 ≥ (9/4)^3 = 729/64 > 10`. -/
private lemma log_ten_lt_three : Real.log 10 < 3 := by
  have hHalf : (3 / 2 : ℝ) ≤ Real.exp (1 / 2) := by
    have h := Real.add_one_le_exp (1 / 2 : ℝ)
    linarith
  have hExp1 : (9 / 4 : ℝ) ≤ Real.exp 1 := by
    have hEq : Real.exp 1 = Real.exp (1 / 2) * Real.exp (1 / 2) := by
      rw [← Real.exp_add]
      norm_num
    rw [hEq]
    nlinarith
  have hExp3 : (10 : ℝ) < Real.exp 3 := by
    have hEq : Real.exp 3 = Real.exp 1 * Real.exp 1 * Real.exp 1 := by
      rw [← Real.exp_add, ← Real.exp_add]
      norm_num
    rw [hEq]
    have hPos : (0 : ℝ) ≤ Real.exp 1 := le_of_lt (Real.exp_pos 1)
    have hSq : (81 / 16 : ℝ) ≤ Real.exp 1 * Real.exp 1 := by nlinarith
    have hCube : (729 / 64 : ℝ) ≤ Real.exp 1 * Real.exp 1 * Real.exp 1 := by nlinarith
    linarith
  have hLog := Real.log_lt_log (by norm_num : (0 : ℝ) < 10) hExp3
  rwa [Real.log_exp] at hLog

/-- **Headline Theorem 4 (Conformal Fixed-Point Power-Law Escape vs Weak-Coupling Logarithmic Wall).**
    Across 19 energy decades (`μ / M_Pl = 10^{-19}`):
    (1) Conformal fixed-point power-law scaling achieves `(10^{-19})^{γ_*} ≤ 10^{-15}` for every
        anomalous dimension `γ_* ≥ 15 / 19`, with exact equality at `γ_* = 15 / 19` and strict
        suppression `< 10^{-15}` whenever `γ_* > 15 / 19`.
    (2) Weak-coupling logarithmic running `1 / (1 + c * ln(10^{19}))` hits a hard ceiling:
        `ln(10^{19}) < 57`, so for EVERY coupling `0 ≤ c ≤ 10^{13}` it strictly fails to reach
        `10^{-15}` (`10^{-15} < 1 / (1 + c * ln(10^{19}))`), and for every `O(1)` coupling
        `0 ≤ c ≤ 10` it stays strictly above `10^{-3}` (missing `10^{-15}` by more than 12 orders
        of magnitude). -/
theorem thm_vibe_dcsc_conformal_fp_power_law_vs_logarithmic_wall :
    -- (1) Conformal fixed-point power-law escape for γ_* >= 15 / 19 (exact at 15/19, strict above)
    (∀ γ : ℝ, (15 / 19 : ℝ) ≤ γ →
      ((10 : ℝ) ^ (-19 : ℝ)) ^ γ ≤ (10 : ℝ) ^ (-15 : ℝ)) ∧
    (((10 : ℝ) ^ (-19 : ℝ)) ^ (15 / 19 : ℝ) = (10 : ℝ) ^ (-15 : ℝ)) ∧
    (∀ γ : ℝ, (15 / 19 : ℝ) < γ →
      ((10 : ℝ) ^ (-19 : ℝ)) ^ γ < (10 : ℝ) ^ (-15 : ℝ)) ∧
    -- (2) Weak-coupling logarithmic wall: cannot reach 10^{-15} for any 0 <= c <= 10^{13}, nor 10^{-3} for O(1) c <= 10
    (Real.log ((10 : ℝ) ^ (19 : ℕ)) < 57) ∧
    (∀ c : ℝ, 0 ≤ c → c ≤ (10 : ℝ) ^ (13 : ℕ) →
      (10 : ℝ) ^ (-15 : ℝ) < 1 / (1 + c * Real.log ((10 : ℝ) ^ (19 : ℕ)))) ∧
    (∀ c : ℝ, 0 ≤ c → c ≤ 10 →
      (10 : ℝ) ^ (-3 : ℝ) < 1 / (1 + c * Real.log ((10 : ℝ) ^ (19 : ℕ)))) := by
  have hLog19 : Real.log ((10 : ℝ) ^ (19 : ℕ)) < 57 := by
    rw [Real.log_pow]
    push_cast
    linarith [log_ten_lt_three]
  have hLog19Pos : 0 < Real.log ((10 : ℝ) ^ (19 : ℕ)) := by
    apply Real.log_pos
    norm_num
  refine ⟨?_, ?_, ?_, hLog19, ?_, ?_⟩
  · intro γ hγ
    rw [← Real.rpow_mul (by norm_num : (0 : ℝ) ≤ 10)]
    exact Real.rpow_le_rpow_of_exponent_le (by norm_num : (1 : ℝ) ≤ 10) (by linarith)
  · rw [← Real.rpow_mul (by norm_num : (0 : ℝ) ≤ 10)]
    norm_num
  · intro γ hγ
    rw [← Real.rpow_mul (by norm_num : (0 : ℝ) ≤ 10)]
    exact Real.rpow_lt_rpow_of_exponent_lt (by norm_num : (1 : ℝ) < 10) (by linarith)
  · intro c hc0 hcLe
    have hDenPos : 0 < 1 + c * Real.log ((10 : ℝ) ^ (19 : ℕ)) := by positivity
    have hDenLt : 1 + c * Real.log ((10 : ℝ) ^ (19 : ℕ)) < (10 : ℝ) ^ (15 : ℕ) := by
      have hProd : c * Real.log ((10 : ℝ) ^ (19 : ℕ)) ≤ (10 : ℝ) ^ (13 : ℕ) * 57 := by
        nlinarith
      have hNum : (1 : ℝ) + (10 : ℝ) ^ (13 : ℕ) * 57 < (10 : ℝ) ^ (15 : ℕ) := by norm_num
      linarith
    have hPowEq : (10 : ℝ) ^ (-15 : ℝ) = 1 / (10 : ℝ) ^ (15 : ℕ) := by
      rw [show (-15 : ℝ) = -((15 : ℕ) : ℝ) by norm_num, Real.rpow_neg (by norm_num : (0 : ℝ) ≤ 10),
        Real.rpow_natCast, one_div]
    rw [hPowEq]
    exact one_div_lt_one_div_of_lt hDenPos hDenLt
  · intro c hc0 hcLe
    have hDenPos : 0 < 1 + c * Real.log ((10 : ℝ) ^ (19 : ℕ)) := by positivity
    have hDenLt : 1 + c * Real.log ((10 : ℝ) ^ (19 : ℕ)) < (10 : ℝ) ^ (3 : ℕ) := by
      have hProd : c * Real.log ((10 : ℝ) ^ (19 : ℕ)) ≤ 10 * 57 := by nlinarith
      have hNum : (1 : ℝ) + 10 * 57 < (10 : ℝ) ^ (3 : ℕ) := by norm_num
      linarith
    have hPowEq : (10 : ℝ) ^ (-3 : ℝ) = 1 / (10 : ℝ) ^ (3 : ℕ) := by
      rw [show (-3 : ℝ) = -((3 : ℕ) : ℝ) by norm_num, Real.rpow_neg (by norm_num : (0 : ℝ) ≤ 10),
        Real.rpow_natCast, one_div]
    rw [hPowEq]
    exact one_div_lt_one_div_of_lt hDenPos hDenLt

/-! ## Section 5: `D_4 × L_5` D-Theory Exponential Scaling & Continuum Scope Boundary (`OP-04`) -/

/-- Dimensional-reduction 4D effective squared coupling `g_4^2(L_5) = g_5^2 / L_5`. -/
noncomputable def g4SqDTheory (g5Sq L5 : ℝ) : ℝ :=
  g5Sq / L5

/-- D-theory exponential correlation-length law `ξ(L_5) = ξ_0 · exp(c · L_5)`. -/
noncomputable def xiDTheory (xi0 c L5 : ℝ) : ℝ :=
  xi0 * Real.exp (c * L5)

/-- **Headline Theorem 5 (`D_4 × L_5` D-Theory Exponential Scaling & Continuum Scope Boundary).**
    (1) Exact dimensional-reduction coupling law: `1 / g_4^2 = L_5 / g_5^2`, strictly positive and
        strictly decreasing in `L_5` (driving `g_4 → 0` as `L_5 → ∞`).
    (2) Exact exponential correlation-length escape: `ξ(L_5) = ξ_0 · exp(c · L_5)` satisfies
        multiplicative stepping `ξ(L_5 + ΔL) = ξ(L_5) · exp(c · ΔL)`, is strictly increasing in
        `L_5`, and strictly exceeds ANY fixed finite-subgroup freezing ceiling `ξ_freeze > 0` once
        `L_5 > (1 / c) * Real.log (ξ_freeze / ξ_0)`.
    (3) Candid scope-boundary separation witness: for every finite cutoff `L_max : ℕ`, there exist
        two positive correlation-length sequences `ξ_cont, ξ_freezeSeq : ℕ → ℝ` that agree
        identically with `ξ_0 · exp(c · L_5)` on all `L_5 ≤ L_max`, yet `ξ_cont` is unbounded while
        `ξ_freezeSeq` stays uniformly bounded by `ξ_0 · exp(c · L_max)` — proving that finite-`L_5`
        exponential scaling alone does not establish the non-perturbative `a → 0+` interacting
        chiral `SU(5)` continuum limit. -/
theorem thm_vibe_dcsc_dtheory_exponential_scaling_and_scope_boundary :
    -- (1) Exact D_4 × L_5 dimensional-reduction coupling scaling 1 / g_4^2 = L_5 / g_5^2
    (∀ (g5Sq L5 : ℝ), 0 < g5Sq → 0 < L5 →
      0 < g4SqDTheory g5Sq L5 ∧
      1 / g4SqDTheory g5Sq L5 = L5 / g5Sq) ∧
    (∀ (g5Sq L5a L5b : ℝ), 0 < g5Sq → 0 < L5a → L5a < L5b →
      g4SqDTheory g5Sq L5b < g4SqDTheory g5Sq L5a) ∧
    -- (2) Exponential correlation-length law escaping any finite-subgroup freezing ceiling ξ_freeze
    (∀ (xi0 c L5 dL : ℝ),
      xiDTheory xi0 c (L5 + dL) = xiDTheory xi0 c L5 * Real.exp (c * dL)) ∧
    (∀ (xi0 c xiFreeze L5 : ℝ), 0 < xi0 → 0 < c → 0 < xiFreeze →
      (1 / c) * Real.log (xiFreeze / xi0) < L5 →
      xiFreeze < xiDTheory xi0 c L5) ∧
    -- (3) Candid finite-L_5 scope-boundary separation witness (does not prove a -> 0+ chiral SU(5) continuum limit)
    (∀ (xi0 c : ℝ) (LMax : ℕ), 0 < xi0 → 0 < c →
      ∃ (xiCont xiFreezeSeq : ℕ → ℝ),
        (∀ L5 : ℕ, L5 ≤ LMax →
          xiCont L5 = xiDTheory xi0 c (L5 : ℝ) ∧ xiFreezeSeq L5 = xiDTheory xi0 c (L5 : ℝ)) ∧
        (∀ B : ℝ, ∃ L5 : ℕ, B < xiCont L5) ∧
        (∀ L5 : ℕ, xiFreezeSeq L5 ≤ xiDTheory xi0 c (LMax : ℝ))) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro g5Sq L5 hg5 hL5
    unfold g4SqDTheory
    refine ⟨div_pos hg5 hL5, ?_⟩
    rw [one_div, inv_div]
  · intro g5Sq L5a L5b hg5 hL5a hLt
    unfold g4SqDTheory
    exact div_lt_div_of_pos_left hg5 hL5a hLt
  · intro xi0 c L5 dL
    unfold xiDTheory
    rw [mul_add, Real.exp_add]
    ring
  · intro xi0 c xiFreeze L5 hXi0 hc hFreeze hL5
    unfold xiDTheory
    have hMul : Real.log (xiFreeze / xi0) < c * L5 := by
      have h := mul_lt_mul_of_pos_left hL5 hc
      rwa [← mul_assoc, mul_one_div_cancel (ne_of_gt hc), one_mul] at h
    have hExp : xiFreeze / xi0 < Real.exp (c * L5) := by
      have h := Real.exp_lt_exp.mpr hMul
      rwa [Real.exp_log (div_pos hFreeze hXi0)] at h
    exact (div_lt_iff₀ hXi0).mp hExp |>.trans_eq (mul_comm _ _)
  · intro xi0 c LMax hXi0 hc
    refine ⟨fun L5 => xiDTheory xi0 c (L5 : ℝ),
      fun L5 => xiDTheory xi0 c ((min L5 LMax : ℕ) : ℝ), ?_, ?_, ?_⟩
    · intro L5 hLe
      have hMin : min L5 LMax = L5 := Nat.min_eq_left hLe
      simp [hMin]
    · intro B
      by_cases hB : B ≤ 0
      · refine ⟨0, ?_⟩
        dsimp only [xiDTheory]
        have hPos : 0 < xi0 * Real.exp (c * ((0 : ℕ) : ℝ)) := mul_pos hXi0 (Real.exp_pos _)
        linarith
      · push Not at hB
        obtain ⟨L5, hL5⟩ := exists_nat_gt ((1 / c) * Real.log (B / xi0))
        refine ⟨L5, ?_⟩
        unfold xiDTheory
        have hMul : Real.log (B / xi0) < c * (L5 : ℝ) := by
          have h := mul_lt_mul_of_pos_left hL5 hc
          rwa [← mul_assoc, mul_one_div_cancel (ne_of_gt hc), one_mul] at h
        have hExp : B / xi0 < Real.exp (c * (L5 : ℝ)) := by
          have h := Real.exp_lt_exp.mpr hMul
          rwa [Real.exp_log (div_pos hB hXi0)] at h
        exact (div_lt_iff₀ hXi0).mp hExp |>.trans_eq (mul_comm _ _)
    · intro L5
      unfold xiDTheory
      have hLe : ((min L5 LMax : ℕ) : ℝ) ≤ (LMax : ℝ) := by
        exact_mod_cast Nat.min_le_right L5 LMax
      have hMulLe : c * ((min L5 LMax : ℕ) : ℝ) ≤ c * (LMax : ℝ) :=
        mul_le_mul_of_nonneg_left hLe (le_of_lt hc)
      exact mul_le_mul_of_nonneg_left (Real.exp_le_exp.mpr hMulLe) (le_of_lt hXi0)

end D4ChiralAdmissibilitySMGAndConeLock
end Vibe
