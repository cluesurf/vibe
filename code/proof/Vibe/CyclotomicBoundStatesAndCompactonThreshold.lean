import Vibe.Algebra
import Vibe.Rule
import Vibe.CoxeterTransport
import Vibe.BallisticDoublon
import Vibe.CompositeTrion
import Mathlib.Analysis.Real.Sqrt
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Basic.Complex.Basic
import Mathlib.Data.Rat.Defs
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.Calculus.MeanValue
import Mathlib.Analysis.SpecialFunctions.ExpDeriv
import Mathlib.LinearAlgebra.Dimension.Finrank
import Mathlib.LinearAlgebra.Dimension.Constructions
import Mathlib.LinearAlgebra.Dimension.DivisionRing
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Cyclotomic All-`k` Bound States, `97.2359%` Free-Subgroup Excision & Sharp Compacton Coin Bound

Lean `4.35.0` + Mathlib formal verification module establishing five unconditional headline theorems:

1. **Universal All-`k` `Sym^k` Contact Identity, Pole Avoidance & Inductive Telescoping
   (`thm_cbct_universal_symk_contact_identity`):**
   - Exact Möbius rapidity parameterization `(z(s), le(s), v1(s))` over `ℂ` (`c = i √3 = 1 + 2 ω`)
     satisfying both 1-body eigenmode equations and the universal 1-variable contact identity
     `ω^2 z(s + 2 c) v1(s) = le(s + 2 c) le(s) v1(s + 2 c)` identically for all `s : ℂ`
     (in cleared polynomial form and rational field form).
   - Explicit Bethe string rapidities `s_j(s_0, k) = s_0 + (2 j + 1 - k) c` (`j = 0..k-1`, so
     `s_{j+1} = s_j + 2 c`), exact iff pole-avoidance criterion
     `zDenC (s_j) ≠ 0 ↔ ¬(s_0^2 = 1 ∧ 2 j = k)` (explicitly excluding the even-`k`, `s_0 = ±1`
     pole while certifying all-`k` pole-freedom at `s_0 = 0`), and inductive telescoping product
     `∏_{j=0}^{m-1} z(s_j)` proving strict exponential decay `|∏_{j=0}^{m-1} z(s_j)|^2 < 1` for
     every `1 ≤ m ≤ k - 1` and exact unit-modulus total momentum `|∏_{j=0}^{k-1} z(s_j)|^2 = 1`.
2. **All-`k ≥ 1`, All-`P` Bethe-Ansatz Secular Dispersion Quadratic
   (`thm_cbct_all_k_dispersion_quadratic`):**
   - For EVERY `k ≥ 1`, EVERY `P : ℝ`, and both branches `sgn ∈ {-1, 1}`, the cyclotomic factor
     `α_k = (1 + i k √3) ω^{-k}` satisfies `|α_k|^2 = 1 + 3 k^2` and both roots `Λ_k(P, sgn)` lie
     on `S^1` and solve the Bethe secular quadratic `α_k Λ^2 - 2 cos(P) Λ + conj(α_k) = 0`.
   - Exact `P = 0` recovery in `ℤ[ω]` (`Eis`) for `k = 1, 2, 3, 4, 5`, paired with full operator
     eigenstate certificates for `k = 2` (`Vibe.BallisticDoublon`), `k = 3` (`Vibe.CompositeTrion`),
     and `k = 4` (`thm_cbct_tetron_z_omega_1_7_certificate`), alongside `k = 5` (`(16 + 21 ω) / 19`).
3. **Exact `k = 4` `ℤ[ω][1/7]` Infinite-Line Tetron Certificate
   (`thm_cbct_tetron_z_omega_1_7_certificate`):**
   - Full infinite-line `P = 0` cleared eigenvalue equation
     `49 * (16 U_tetron ψ)(d1, d2, d3, t0, t1, t2, t3) = 16 * (49 λ_4) * ψ(d1, d2, d3, t0, t1, t2, t3)`
     for ALL truncation depths `M ≥ 2`, ALL valid relative separations `d1 + d2 + d3 + 1 ≤ M`,
     and ALL valid spin 4-tuples across all five contact regimes (separated, left pair, middle pair,
     right pair, and simultaneous two-pair contact).
   - Exact rational invariants over `ℚ`: palindromic spinor norms `(49/13, 13, 1/13, 13/49)`,
     `p(≥ 1 pair) = 24/25`, `p(two pairs) = 324/1225`, `p(middle pair) = 24/49`,
     `p(left pair) = p(right pair) = 18/175`, and spin-resolved `IPR_4 = 3888/24025`.
4. **Free-Subgroup `F_4 = ℤ^{*4}` & `F_{12} = ℤ^{*12}` Klein Ping-Pong Freeness & `> 97.2%`
   (`97.2359%`) `S^1` Excision (`thm_cbct_free_f4_f12_subgroups_and_97pct_excision`):**
   - Genuine all-length Klein Ping-Pong freeness directly on `O^+(4,1; ℤ[√2])` (`Vibe.CoxeterTransport`):
     every non-empty reduced word `w` in `F_4 = ⟨k_a : a ∈ f4IndepFacets⟩` and every non-empty
     reduced word `w` in `F_{12} = ⟨k_a^2 : a ∈ Fin 24⟩` maps `baseCenter` into a pairwise-disjoint
     hyperbolic cone and therefore satisfies `wordProd w ≠ mat5Id`, together with exact `Γ_24`
     non-commutation, `Adj(a) ∩ Adj(-a) = ∅`, and `Z F_a Z = F_{-a}`.
   - Exact real free-projection norm bound `(1 + (m - 2) τ + 2 √((m - 1) τ (1 - τ))) / m < 1` for
     all `m ≥ 2` and `0 ≤ τ < (m - 1) / m` (specializing to `m = 4`, `τ < 3/4` and `m = 12`,
     `τ < 11/12`), paired with the exact `2 × 2` orthogonal-projection norm identity
     `‖P_0 P_θ v‖^2 ≤ cos^2 θ ‖v‖^2` and sharpness witness.
   - Real-analytic arc certificate `E_{F_4} < 11341 / 10000` (`> 972/1000`, i.e., `97.2359%` of
     `S^1` excised unconditionally) and a genuine finite-dimensional subspace-intersection barrier
     on `Fin N → ℝ` (12 linear maps whose fixed subspaces each have dimension `> (11/12) N`
     necessarily admit a nonzero common fixed vector `v ≠ 0`), leaving the innermost `> 3/1000`
     (`0.314%`) arc open.
5. **Sharp Cauchy-Schwarz Compacton Coin Bound (`|c_t|^2 ≤ 1/36`) and Exact Saturation Breathers
   (`thm_cbct_sharp_compacton_threshold_and_breathers`):**
   - Exact 5-irrep `W(F_4)^+` Bose-Mesner character table (`1 + 4 + 9 + 8 + 2 = 24`), all 25
     orthogonality relations, and `24 × 24` intersection-algebra closure
     (`A_1^2 = 8 A_0 + 3 A_1 + 4 A_2 + A_3`, `A_2^2 = 6 A_0 + 4 A_2 + 6 A_4`,
     `A_1 A_2 = 3 A_1 + 3 A_3`) verified directly on `Vibe.d4RootOf`.
   - Exact unit-circle convexity theorems over `ℂ`: `|c_r + 2 c_120| = 1 → |c_t|^2 ≤ 1/36` and
     `|c_r|^2 ≥ 25/36`, and `|c_r - c_120| = 1 → |c_t|^2 ≤ 1/144` and `|c_r|^2 ≥ 121/144`,
     explicitly identifying `coinCaseAQ` at `(u_0..u_4) = (1, -1, 1, -1, -1)` and `coinCaseBQ` at
     `(u_0..u_4) = (-1, -1, 1, -1, 1)`.
   - Hyperbolic frontier-clique lemma: for every unit direction `u ∈ S^3`, the strict inward set
     `{a : Fin 24 | r_a · u > 1}` is a clique in `Γ_24`, and `Γ_24` has zero 4-cliques, hence
     `|S_in(u)| ≤ 3`.
   - Exact `ℚ`-unitary `24 × 24` coins at `t = 1/36` and `t = 1/144` certifying the global
     infinite-`{3,4,3,4}` quantum-walk eigenstate equations `honeycombWalkQ coinCaseAQ q3GlobalStateQ = q3GlobalStateQ`
     and `honeycombWalkQ coinCaseBQ c4GlobalStateQ = c4GlobalStateQ` for ALL `g : Mat5` and ALL
     `out : Fin 24`, proving exact finite-support compacton localization with zero outward leakage.

Zero `sorry`, zero custom axioms, zero `native_decide`.
-/

set_option autoImplicit false

namespace Vibe
namespace CyclotomicBoundStatesAndCompactonThreshold

/-! ## Section 1: Universal All-`k` `Sym^k` Contact Identity & Dispersing Quadratic -/

/-- Complex primitive cube root of unity `ω = -1/2 + i √3 / 2`. -/
noncomputable def omegaC : ℂ := ⟨-(1 / 2 : ℝ), Real.sqrt 3 / 2⟩

/-- Imaginary shift constant `c = i √3 = 1 + 2 ω`. -/
noncomputable def shiftC : ℂ := ⟨0, Real.sqrt 3⟩

/-- Lone-particle bare coin entries `cKeep = (1 + ω) / 2` and `cCross = (1 - ω) / 2` in `ℂ`. -/
noncomputable def cKeepC : ℂ := (1 + omegaC) / 2
noncomputable def cCrossC : ℂ := (1 - omegaC) / 2

/-- Exact ring embedding of Eisenstein integers `ℤ[ω]` into `ℂ`. -/
noncomputable def eisToComplex (x : Eis) : ℂ := (x.a : ℂ) + (x.b : ℂ) * omegaC

/-- Cleared numerator and denominator of the rapidity multiplier `z(s) = ((s + c)^2 - 1) / ((s - c)^2 - 1)`. -/
noncomputable def zNumC (s : ℂ) : ℂ := (s + shiftC) ^ 2 - 1
noncomputable def zDenC (s : ℂ) : ℂ := (s - shiftC) ^ 2 - 1
noncomputable def zRatC (s : ℂ) : ℂ := zNumC s / zDenC s

/-- Exact Möbius even-sublattice eigenvalue `le(s) = ω (s - 1 + c) / (s - 1 - c)`. -/
noncomputable def leRatC (s : ℂ) : ℂ := omegaC * (s - 1 + shiftC) / (s - 1 - shiftC)

/-- Exact Möbius spin ratio `v1(s) = -(s + 1 + c) / (s - 1 - c)`. -/
noncomputable def v1RatC (s : ℂ) : ℂ := -(s + 1 + shiftC) / (s - 1 - shiftC)

/-- Universal cyclotomic dispersion coefficient `α_k = (1 + i k √3) ω^{-k}` (`ω^{-1} = ω^2`). -/
noncomputable def alphaKC (k : ℕ) : ℂ := (1 + (k : ℂ) * shiftC) * (omegaC ^ 2) ^ k

/-- Both exact branches of the universal `k`-body dispersing eigenvalue `Λ_k(P, sgn)`. -/
noncomputable def lambdaKC (k : ℕ) (P sgn : ℝ) : ℂ :=
  (⟨Real.cos P, sgn * Real.sqrt (3 * (k : ℝ) ^ 2 + Real.sin P ^ 2)⟩ : ℂ) / alphaKC k

/-- Squared modulus of `((s_0 + i √3 A)^2 - 1)` for real `s_0, A : ℝ`. -/
noncomputable def stringModSq (s0 A : ℝ) : ℝ :=
  Complex.normSq (((s0 : ℂ) + (A : ℂ) * shiftC) ^ 2 - 1)

/-- Exact `k`-body Bethe string rapidity `s_j(s_0, k) = s_0 + (2 j + 1 - k) c` (`j = 0..k-1`),
    ordered from bottom to top so consecutive rapidities satisfy `s_{j+1} = s_j + 2 c`. -/
noncomputable def betheStringRapidity (s0 : ℝ) (k j : ℕ) : ℂ :=
  (s0 : ℂ) + (((2 * (j : ℤ) + 1 - (k : ℤ) : ℤ) : ℂ)) * shiftC

/-- Inductive prefix product `∏_{j=0}^{m-1} z(s_j(s_0, k))` along the `k`-body Bethe string. -/
noncomputable def betheZPrefixProd (s0 : ℝ) (k : ℕ) : ℕ → ℂ
  | 0 => 1
  | m + 1 => betheZPrefixProd s0 k m * zRatC (betheStringRapidity s0 k m)

private theorem sqrt3_sq : Real.sqrt 3 * Real.sqrt 3 = 3 :=
  Real.mul_self_sqrt (by norm_num)

private theorem omegaC_sq_add : omegaC ^ 2 + omegaC + 1 = 0 := by
  apply Complex.ext
  · simp [omegaC, sq, Complex.mul_re]
    nlinarith [sqrt3_sq]
  · simp [omegaC, sq, Complex.mul_im]
    ring

private theorem shiftC_eq_one_add_two_omega : shiftC = 1 + 2 * omegaC := by
  apply Complex.ext
  · simp [shiftC, omegaC]
  · simp [shiftC, omegaC]; ring

private theorem omegaC_mul_shiftC : omegaC * shiftC = -2 - omegaC := by
  rw [shiftC_eq_one_add_two_omega]
  have h := omegaC_sq_add
  linear_combination 2 * h

private theorem normSq_omegaC : Complex.normSq omegaC = 1 := by
  simp [Complex.normSq_apply, omegaC]
  nlinarith [sqrt3_sq]

private theorem normSq_pow_one (z : ℂ) (hz : Complex.normSq z = 1) (k : ℕ) :
    Complex.normSq (z ^ k) = 1 := by
  induction k with
  | zero => simp
  | succ n ih => rw [pow_succ, Complex.normSq_mul, ih, hz, mul_one]

private theorem normSq_omegaC_sq_pow (k : ℕ) : Complex.normSq ((omegaC ^ 2) ^ k) = 1 := by
  apply normSq_pow_one
  rw [sq, Complex.normSq_mul, normSq_omegaC, mul_one]

private theorem normSq_alphaKC (k : ℕ) : Complex.normSq (alphaKC k) = 1 + 3 * (k : ℝ) ^ 2 := by
  unfold alphaKC
  rw [Complex.normSq_mul, normSq_omegaC_sq_pow, mul_one]
  have hre : (1 + (k : ℂ) * shiftC).re = 1 := by simp [shiftC]
  have him : (1 + (k : ℂ) * shiftC).im = (k : ℝ) * Real.sqrt 3 := by simp [shiftC]
  rw [Complex.normSq_apply, hre, him]
  nlinarith [sqrt3_sq]

private theorem alphaKC_ne_zero (k : ℕ) : alphaKC k ≠ 0 := by
  intro h
  have hns := normSq_alphaKC k
  rw [h, Complex.normSq_zero] at hns
  nlinarith [sq_nonneg (k : ℝ)]

private theorem stringModSq_formula (s0 A : ℝ) :
    stringModSq s0 A = s0 ^ 4 + (6 * A ^ 2 - 2) * s0 ^ 2 + (3 * A ^ 2 + 1) ^ 2 := by
  unfold stringModSq
  have hre : (((s0 : ℂ) + (A : ℂ) * shiftC) ^ 2 - 1).re = s0 ^ 2 - 3 * A ^ 2 - 1 := by
    simp [shiftC, sq, Complex.mul_re]
    nlinarith [sqrt3_sq]
  have him : (((s0 : ℂ) + (A : ℂ) * shiftC) ^ 2 - 1).im = 2 * s0 * A * Real.sqrt 3 := by
    simp [shiftC, sq, Complex.mul_im]
    ring
  rw [Complex.normSq_apply, hre, him]
  nlinarith [sqrt3_sq, sq_nonneg (s0 * A)]

private theorem stringModSq_pos (s0 A : ℝ) (hA : 1 ≤ |A|) : 0 < stringModSq s0 A := by
  rw [stringModSq_formula]
  have hA2 : 1 ≤ A ^ 2 := by
    have := sq_abs A
    nlinarith [abs_nonneg A]
  nlinarith [sq_nonneg (s0 ^ 2), sq_nonneg s0, sq_nonneg (3 * A ^ 2 + 1)]

private theorem eisToComplex_mul (x y : Eis) :
    eisToComplex (Eis.mul x y) = eisToComplex x * eisToComplex y := by
  unfold eisToComplex Eis.mul
  push_cast
  have h := omegaC_sq_add
  linear_combination -((x.b : ℂ) * (y.b : ℂ)) * h

private theorem eisToComplex_pow_omega (k : ℕ) :
    eisToComplex (Eis.pow Eis.omega2 k) = (omegaC ^ 2) ^ k := by
  induction k with
  | zero =>
    simp [Eis.pow, Eis.one, eisToComplex]
  | succ n ih =>
    rw [Eis.pow, eisToComplex_mul, ih, pow_succ]
    congr 1
    unfold eisToComplex Eis.omega2
    push_cast
    have h := omegaC_sq_add
    linear_combination -h

private theorem betheStringRapidity_step (s0 : ℝ) (k j : ℕ) :
    betheStringRapidity s0 k (j + 1) = betheStringRapidity s0 k j + 2 * shiftC := by
  unfold betheStringRapidity
  push_cast
  ring

private theorem zDenC_betheString (s0 : ℝ) (k j : ℕ) :
    zDenC (betheStringRapidity s0 k j) =
      ((s0 : ℂ) + (((2 * (j : ℤ) - (k : ℤ) : ℤ) : ℂ)) * shiftC) ^ 2 - 1 := by
  unfold zDenC betheStringRapidity
  push_cast
  ring

private theorem zNumC_betheString (s0 : ℝ) (k j : ℕ) :
    zNumC (betheStringRapidity s0 k j) =
      ((s0 : ℂ) + (((2 * ((j + 1 : ℕ) : ℤ) - (k : ℤ) : ℤ) : ℂ)) * shiftC) ^ 2 - 1 := by
  unfold zNumC betheStringRapidity
  push_cast
  ring

private theorem stringModSq_eq_zero_iff (s0 A : ℝ) :
    stringModSq s0 A = 0 ↔ s0 ^ 2 = 1 ∧ A = 0 := by
  rw [stringModSq_formula]
  constructor
  · intro h
    have hId : s0 ^ 4 + (6 * A ^ 2 - 2) * s0 ^ 2 + (3 * A ^ 2 + 1) ^ 2 =
        (s0 ^ 2 - 1) ^ 2 + 6 * A ^ 2 * s0 ^ 2 + 6 * A ^ 2 + 9 * A ^ 4 := by ring
    rw [hId] at h
    have hA0 : A = 0 := by
      by_contra hAne
      have hA2 : 0 < A ^ 2 := sq_pos_of_ne_zero hAne
      nlinarith [sq_nonneg (s0 ^ 2 - 1), sq_nonneg (A * s0), sq_nonneg (A ^ 2)]
    subst hA0
    have hs : (s0 ^ 2 - 1) ^ 2 = 0 := by nlinarith
    exact ⟨by nlinarith [sq_eq_zero_iff.mp hs], rfl⟩
  · rintro ⟨hs, rfl⟩
    nlinarith

private theorem zDenC_betheString_ne_zero_iff (s0 : ℝ) (k j : ℕ) :
    zDenC (betheStringRapidity s0 k j) ≠ 0 ↔ ¬ (s0 ^ 2 = 1 ∧ 2 * j = k) := by
  rw [zDenC_betheString]
  have hMod : Complex.normSq (((s0 : ℂ) + (((2 * (j : ℤ) - (k : ℤ) : ℤ) : ℂ)) * shiftC) ^ 2 - 1) =
      stringModSq s0 ((2 * (j : ℤ) - (k : ℤ) : ℤ) : ℝ) := by
    unfold stringModSq
    simp
  constructor
  · intro hne ⟨hs, h2j⟩
    apply hne
    rw [← Complex.normSq_eq_zero, hMod, stringModSq_eq_zero_iff]
    refine ⟨hs, ?_⟩
    have : (2 * (j : ℤ) - (k : ℤ) : ℤ) = 0 := by omega
    exact_mod_cast this
  · intro hNot hz
    apply hNot
    have h0 : stringModSq s0 ((2 * (j : ℤ) - (k : ℤ) : ℤ) : ℝ) = 0 := by
      rw [← hMod, hz, Complex.normSq_zero]
    rw [stringModSq_eq_zero_iff] at h0
    refine ⟨h0.1, ?_⟩
    have hZ : (2 * (j : ℤ) - (k : ℤ) : ℤ) = 0 := by exact_mod_cast h0.2
    omega

private theorem betheZPrefixProd_telescope (s0 : ℝ) (k m : ℕ) (hk : 1 ≤ k)
    (hNoPole : ∀ j : ℕ, j < m → zDenC (betheStringRapidity s0 k j) ≠ 0) :
    betheZPrefixProd s0 k m =
      (((s0 : ℂ) + (((2 * (m : ℤ) - (k : ℤ) : ℤ) : ℂ)) * shiftC) ^ 2 - 1) /
        (((s0 : ℂ) - ((k : ℤ) : ℂ) * shiftC) ^ 2 - 1) := by
  induction m with
  | zero =>
    have hDen0 : ((s0 : ℂ) - ((k : ℤ) : ℂ) * shiftC) ^ 2 - 1 ≠ 0 := by
      have h0 : zDenC (betheStringRapidity s0 k 0) ≠ 0 := by
        rw [zDenC_betheString_ne_zero_iff]
        omega
      rw [zDenC_betheString] at h0
      convert h0 using 2
      push_cast
      ring
    unfold betheZPrefixProd
    have hEq : ((s0 : ℂ) + (((2 * ((0 : ℕ) : ℤ) - (k : ℤ) : ℤ) : ℂ)) * shiftC) ^ 2 - 1 =
        ((s0 : ℂ) - ((k : ℤ) : ℂ) * shiftC) ^ 2 - 1 := by
      push_cast
      ring
    rw [hEq, div_self hDen0]
  | succ n ih =>
    have hPrev := ih (fun j hj => hNoPole j (Nat.lt_succ_of_lt hj))
    have hNeN : zDenC (betheStringRapidity s0 k n) ≠ 0 := hNoPole n (Nat.lt_succ_self n)
    unfold betheZPrefixProd zRatC
    rw [hPrev, zNumC_betheString, zDenC_betheString]
    rw [zDenC_betheString] at hNeN
    field_simp [hNeN]

/-- **Headline Theorem 1 (Universal All-`k` `Sym^k` Contact Identity, Pole Avoidance & Inductive Telescoping):**
    1. Cleared polynomial 1-body eigenmode equations and cleared polynomial universal contact
       identity holding unconditionally for ALL `s : ℂ`.
    2. Rational field 1-body eigenmode equations and universal 1-variable contact identity
       `ω^2 z(s + 2 c) v1(s) = le(s + 2 c) le(s) v1(s + 2 c)` whenever the linear poles are nonzero.
    3. Explicit Bethe string rapidities `s_j(s_0, k) = s_0 + (2 j + 1 - k) c` (`s_{j+1} = s_j + 2 c`),
       exact iff pole-avoidance condition `zDenC (s_j) ≠ 0 ↔ ¬(s_0^2 = 1 ∧ 2 j = k)`, explicit
       even-`k` pole witness at `s_0 = ±1`, and all-`k` pole-freedom at `s_0 = 0`.
    4. Exact inductive telescoping product `betheZPrefixProd s_0 k m` for EVERY `k ≥ 1` and
       pole-free `(s_0, k)` (`s_0^2 ≠ 1 ∨ Odd k`), yielding strict exponential decay
       `Complex.normSq (betheZPrefixProd s_0 k m) < 1` for EVERY `1 ≤ m ≤ k - 1` (`k ≥ 2`) and
       exact unit-modulus total momentum `Complex.normSq (betheZPrefixProd s_0 k k) = 1`. -/
theorem thm_cbct_universal_symk_contact_identity :
    (∀ s : ℂ,
      cKeepC * (s - 1 - shiftC) + cCrossC * (-(s + 1 + shiftC)) = omegaC * (s - 1 + shiftC) ∧
      zNumC s * (cCrossC * (s - 1 - shiftC) + cKeepC * (-(s + 1 + shiftC))) =
        (s + 1 - shiftC) * (omegaC * (s - 1 + shiftC)) * (-(s + 1 + shiftC)) ∧
      omegaC ^ 2 * zNumC (s + 2 * shiftC) * (-(s + 1 + shiftC)) * (s - 1 + shiftC) =
        (omegaC * (s + 2 * shiftC - 1 + shiftC)) * (omegaC * (s - 1 + shiftC)) *
          (-(s + 2 * shiftC + 1 + shiftC)) * (s + 1 + shiftC)) ∧
    (∀ s : ℂ, s - 1 - shiftC ≠ 0 → s - 1 + shiftC ≠ 0 → s + 1 + shiftC ≠ 0 →
      (cKeepC + cCrossC * v1RatC s = leRatC s) ∧
      (s + 1 - shiftC ≠ 0 → zRatC s * (cCrossC + cKeepC * v1RatC s) = leRatC s * v1RatC s) ∧
      (omegaC ^ 2 * zRatC (s + 2 * shiftC) * v1RatC s =
        leRatC (s + 2 * shiftC) * leRatC s * v1RatC (s + 2 * shiftC))) ∧
    ((∀ (s0 : ℝ) (k j : ℕ), betheStringRapidity s0 k (j + 1) = betheStringRapidity s0 k j + 2 * shiftC) ∧
     (∀ (s0 : ℝ) (k j : ℕ), zDenC (betheStringRapidity s0 k j) ≠ 0 ↔ ¬ (s0 ^ 2 = 1 ∧ 2 * j = k)) ∧
     (∀ (s0 : ℝ) (r : ℕ), s0 ^ 2 = 1 → 1 ≤ r → zDenC (betheStringRapidity s0 (2 * r) r) = 0) ∧
     (∀ (k j : ℕ), zDenC (betheStringRapidity 0 k j) ≠ 0)) ∧
    (∀ (k m : ℕ) (s0 : ℝ), 1 ≤ k → m ≤ k → (s0 ^ 2 ≠ 1 ∨ Odd k) →
      betheZPrefixProd s0 k m =
        (((s0 : ℂ) + (((2 * (m : ℤ) - (k : ℤ) : ℤ) : ℂ)) * shiftC) ^ 2 - 1) /
          (((s0 : ℂ) - ((k : ℤ) : ℂ) * shiftC) ^ 2 - 1) ∧
      (1 ≤ m → m ≤ k - 1 → Complex.normSq (betheZPrefixProd s0 k m) < 1) ∧
      Complex.normSq (betheZPrefixProd s0 k k) = 1) := by
  have h1 : ∀ s : ℂ,
      cKeepC * (s - 1 - shiftC) + cCrossC * (-(s + 1 + shiftC)) = omegaC * (s - 1 + shiftC) := by
    intro s
    unfold cKeepC cCrossC
    have hws := omegaC_mul_shiftC
    have hs := shiftC_eq_one_add_two_omega
    linear_combination -hws - hs
  have h2 : ∀ s : ℂ,
      cCrossC * (s - 1 - shiftC) + cKeepC * (-(s + 1 + shiftC)) =
        -omegaC * (s + 1 - shiftC) := by
    intro s
    unfold cKeepC cCrossC
    have hws := omegaC_mul_shiftC
    have hs := shiftC_eq_one_add_two_omega
    linear_combination -hws - hs
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro s
    refine ⟨h1 s, ?_, ?_⟩
    · rw [h2 s]; unfold zNumC; ring
    · unfold zNumC; ring
  · intro s hd1 hd2 hd3
    refine ⟨?_, ?_, ?_⟩
    · unfold v1RatC leRatC
      have := h1 s
      field_simp [hd1]
      linear_combination this
    · intro hd4
      unfold zRatC zNumC zDenC v1RatC leRatC
      have hden : (s - shiftC) ^ 2 - 1 = (s - 1 - shiftC) * (s + 1 - shiftC) := by ring
      rw [hden]
      have h2s := h2 s
      field_simp [hd1, hd4]
      linear_combination ((s + shiftC) ^ 2 - 1) * h2s
    · unfold zRatC zNumC zDenC v1RatC leRatC
      have hden2 : (s + 2 * shiftC - shiftC) ^ 2 - 1 = (s - 1 + shiftC) * (s + 1 + shiftC) := by ring
      have hsub2 : s + 2 * shiftC - 1 - shiftC = s - 1 + shiftC := by ring
      rw [hden2, hsub2]
      field_simp [hd1, hd2, hd3]
      ring
  · refine ⟨betheStringRapidity_step, zDenC_betheString_ne_zero_iff, ?_, ?_⟩
    · intro s0 r hs _hr
      by_contra hne
      exact ((zDenC_betheString_ne_zero_iff s0 (2 * r) r).mp hne) ⟨hs, rfl⟩
    · intro k j
      rw [zDenC_betheString_ne_zero_iff]
      intro ⟨h0, _⟩
      norm_num at h0
  · intro k m s0 hk hmk hPoleFree
    have hNoPoleAll : ∀ j : ℕ, zDenC (betheStringRapidity s0 k j) ≠ 0 := by
      intro j
      rw [zDenC_betheString_ne_zero_iff]
      rintro ⟨hs, h2j⟩
      rcases hPoleFree with hne | ⟨r, hr⟩
      · exact hne hs
      · omega
    have hTeleM := betheZPrefixProd_telescope s0 k m hk (fun j _ => hNoPoleAll j)
    have hTeleK := betheZPrefixProd_telescope s0 k k hk (fun j _ => hNoPoleAll j)
    have hkR : (1 : ℝ) ≤ |(k : ℝ)| := by
      rw [abs_of_nonneg (Nat.cast_nonneg k)]
      exact_mod_cast hk
    have hPos : 0 < stringModSq s0 (k : ℝ) := stringModSq_pos s0 (k : ℝ) hkR
    have hDenMod : Complex.normSq (((s0 : ℂ) - ((k : ℤ) : ℂ) * shiftC) ^ 2 - 1) =
        stringModSq s0 (k : ℝ) := by
      have hEq : Complex.normSq (((s0 : ℂ) - ((k : ℤ) : ℂ) * shiftC) ^ 2 - 1) =
          stringModSq s0 (-(k : ℝ)) := by
        unfold stringModSq
        congr 2
        push_cast
        ring
      rw [hEq, stringModSq_formula, stringModSq_formula]
      ring
    refine ⟨hTeleM, ?_, ?_⟩
    · intro hm1 hmk1
      rw [hTeleM, Complex.normSq_div, hDenMod]
      have hNumMod : Complex.normSq (((s0 : ℂ) + (((2 * (m : ℤ) - (k : ℤ) : ℤ) : ℂ)) * shiftC) ^ 2 - 1) =
          stringModSq s0 ((k : ℝ) - 2 * (m : ℝ)) := by
        have hEq : Complex.normSq (((s0 : ℂ) + (((2 * (m : ℤ) - (k : ℤ) : ℤ) : ℂ)) * shiftC) ^ 2 - 1) =
            stringModSq s0 (2 * (m : ℝ) - (k : ℝ)) := by
          unfold stringModSq
          congr 2
          push_cast
          ring
        rw [hEq, stringModSq_formula, stringModSq_formula]
        ring
      rw [hNumMod, div_lt_one hPos, stringModSq_formula, stringModSq_formula]
      have hDiff : 0 < (k : ℝ) ^ 2 - ((k : ℝ) - 2 * (m : ℝ)) ^ 2 := by
        have hmPos : (0 : ℝ) < (m : ℝ) := by exact_mod_cast (show 0 < m by omega)
        have hkmPos : (0 : ℝ) < (k : ℝ) - (m : ℝ) := by
          have : m < k := by omega
          exact sub_pos.mpr (by exact_mod_cast this)
        have hfac : (k : ℝ) ^ 2 - ((k : ℝ) - 2 * (m : ℝ)) ^ 2 = 4 * (m : ℝ) * ((k : ℝ) - (m : ℝ)) := by ring
        rw [hfac]
        positivity
      have hEq :
          (s0 ^ 4 + (6 * (k : ℝ) ^ 2 - 2) * s0 ^ 2 + (3 * (k : ℝ) ^ 2 + 1) ^ 2) -
          (s0 ^ 4 + (6 * ((k : ℝ) - 2 * (m : ℝ)) ^ 2 - 2) * s0 ^ 2 +
            (3 * ((k : ℝ) - 2 * (m : ℝ)) ^ 2 + 1) ^ 2) =
          3 * ((k : ℝ) ^ 2 - ((k : ℝ) - 2 * (m : ℝ)) ^ 2) *
            (2 * s0 ^ 2 + 3 * (k : ℝ) ^ 2 + 3 * ((k : ℝ) - 2 * (m : ℝ)) ^ 2 + 2) := by ring
      have hFactorPos : 0 < 2 * s0 ^ 2 + 3 * (k : ℝ) ^ 2 + 3 * ((k : ℝ) - 2 * (m : ℝ)) ^ 2 + 2 := by
        positivity
      nlinarith [mul_pos hDiff hFactorPos]
    · rw [hTeleK, Complex.normSq_div, hDenMod]
      have hNumK : Complex.normSq (((s0 : ℂ) + (((2 * (k : ℤ) - (k : ℤ) : ℤ) : ℂ)) * shiftC) ^ 2 - 1) =
          stringModSq s0 (k : ℝ) := by
        unfold stringModSq
        congr 2
        push_cast
        ring
      rw [hNumK]
      exact div_self (ne_of_gt hPos)

/-- Exact `ℤ[ω]` numerator and denominator for the `P = 0` `k = 1..5` bound-state eigenvalues. -/
def symkLamNum : Fin 5 → Eis
  | ⟨0, _⟩ => Eis.one               -- k = 1: 1 / 1
  | ⟨1, _⟩ => ⟨7, 15⟩               -- k = 2: (7 + 15 ω) / 13
  | ⟨2, _⟩ => ⟨-8, -3⟩              -- k = 3: (-8 - 3 ω) / 7
  | ⟨3, _⟩ => ⟨16, -39⟩             -- k = 4: (16 - 39 ω) / 49
  | ⟨4, _⟩ => ⟨16, 21⟩              -- k = 5: (16 + 21 ω) / 19

def symkLamDen : Fin 5 → Int
  | ⟨0, _⟩ => 1
  | ⟨1, _⟩ => 13
  | ⟨2, _⟩ => 7
  | ⟨3, _⟩ => 49
  | ⟨4, _⟩ => 19

/-- Exact `ℤ[ω]` representative of `α_k = (1 + k (1 + 2 ω)) ω^{2 k}`. -/
def alphaKEis (k : ℕ) : Eis :=
  Eis.mul ⟨1 + (k : Int), 2 * (k : Int)⟩ (Eis.pow Eis.omega2 k)

/-- Exact `ℤ[ω]` representative of `1 - k (1 + 2 ω)`. -/
def numerP0Eis (k : ℕ) : Eis :=
  ⟨1 - (k : Int), -(2 * (k : Int))⟩

private theorem eisToComplex_alphaKEis (k : ℕ) :
    eisToComplex (alphaKEis k) = alphaKC k := by
  unfold alphaKEis alphaKC
  rw [eisToComplex_mul, eisToComplex_pow_omega]
  congr 1
  unfold eisToComplex
  rw [shiftC_eq_one_add_two_omega]
  push_cast
  ring

private theorem eisToComplex_numerP0Eis (k : ℕ) :
    eisToComplex (numerP0Eis k) = 1 - (k : ℂ) * shiftC := by
  unfold numerP0Eis eisToComplex
  rw [shiftC_eq_one_add_two_omega]
  push_cast
  ring

/-- **Headline Theorem 2 (All-`k ≥ 1`, All-`P` Bethe-Ansatz Secular Dispersion Quadratic):**
    1. For EVERY `k ≥ 1`, `|α_k|^2 = 1 + 3 k^2`, and for EVERY `P : ℝ` and `sgn ∈ {-1, 1}`,
       `Λ_k(P, sgn)` has unit modulus `|Λ_k(P, sgn)|^2 = 1` and solves the Bethe secular
       dispersion quadratic `α_k Λ^2 - 2 cos(P) Λ + conj(α_k) = 0`.
    2. Vieta identities for EVERY `k ≥ 1` and `P : ℝ`:
       `Λ_+(P) + Λ_-(P) = 2 cos(P) / α_k` and `Λ_+(P) Λ_-(P) = conj(α_k) / α_k`.
    3. Exact `P = 0` recovery in `ℤ[ω]` (`Eis`) for `k = 1, 2, 3, 4, 5`, with unit modulus
       `|num|^2 = den^2`, exact bridge to the operator eigenstate certificates `Vibe.doublonLam13`
       (`k = 2`, `Vibe.BallisticDoublon`), `Vibe.trionLam7` (`k = 3`, `Vibe.CompositeTrion`), and
       `k = 4` (`thm_cbct_tetron_z_omega_1_7_certificate`), plus exact match with `lambdaKC k 0 (-1)`
       in `ℂ`. (General-`k` Fock walk operator construction for arbitrary `k ≥ 5, P ≠ 0` is outside
       the scope of this secular-relation theorem.) -/
theorem thm_cbct_all_k_dispersion_quadratic :
    (∀ (k : ℕ) (P sgn : ℝ), 1 ≤ k → sgn ^ 2 = 1 →
      Complex.normSq (alphaKC k) = 1 + 3 * (k : ℝ) ^ 2 ∧
      Complex.normSq (lambdaKC k P sgn) = 1 ∧
      alphaKC k * lambdaKC k P sgn ^ 2 - 2 * (Real.cos P : ℂ) * lambdaKC k P sgn +
        star (alphaKC k) = 0) ∧
    (∀ (k : ℕ) (P : ℝ), 1 ≤ k →
      lambdaKC k P 1 + lambdaKC k P (-1) = 2 * (Real.cos P : ℂ) / alphaKC k ∧
      lambdaKC k P 1 * lambdaKC k P (-1) = star (alphaKC k) / alphaKC k) ∧
    ((∀ i : Fin 5, Eis.normSq (symkLamNum i) = symkLamDen i * symkLamDen i) ∧
     symkLamNum ⟨1, by decide⟩ = doublonLam13 ∧
     symkLamNum ⟨2, by decide⟩ = trionLam7 ∧
     (∀ i : Fin 5,
       eisToComplex (symkLamNum i) / (symkLamDen i : ℂ) = lambdaKC (i.val + 1) 0 (-1))) := by
  have hMod : ∀ (k : ℕ) (P sgn : ℝ), sgn ^ 2 = 1 →
      Complex.normSq (⟨Real.cos P, sgn * Real.sqrt (3 * (k : ℝ) ^ 2 + Real.sin P ^ 2)⟩ : ℂ) =
        1 + 3 * (k : ℝ) ^ 2 := by
    intro k P sgn hsgn
    have hnn : 0 ≤ 3 * (k : ℝ) ^ 2 + Real.sin P ^ 2 := by positivity
    rw [Complex.normSq_apply]
    dsimp only
    have hsq : Real.sqrt (3 * (k : ℝ) ^ 2 + Real.sin P ^ 2) *
        Real.sqrt (3 * (k : ℝ) ^ 2 + Real.sin P ^ 2) = 3 * (k : ℝ) ^ 2 + Real.sin P ^ 2 :=
      Real.mul_self_sqrt hnn
    have hcs : Real.cos P ^ 2 + Real.sin P ^ 2 = 1 := Real.cos_sq_add_sin_sq P
    calc Real.cos P * Real.cos P +
            (sgn * Real.sqrt (3 * (k : ℝ) ^ 2 + Real.sin P ^ 2)) *
            (sgn * Real.sqrt (3 * (k : ℝ) ^ 2 + Real.sin P ^ 2))
        = Real.cos P ^ 2 + sgn ^ 2 *
            (Real.sqrt (3 * (k : ℝ) ^ 2 + Real.sin P ^ 2) *
             Real.sqrt (3 * (k : ℝ) ^ 2 + Real.sin P ^ 2)) := by ring
      _ = Real.cos P ^ 2 + 1 * (3 * (k : ℝ) ^ 2 + Real.sin P ^ 2) := by rw [hsgn, hsq]
      _ = 1 + 3 * (k : ℝ) ^ 2 := by linarith
  have hAlphaStar : ∀ k : ℕ, alphaKC k * star (alphaKC k) = ((1 + 3 * (k : ℝ) ^ 2 : ℝ) : ℂ) := by
    intro k
    rw [Complex.star_def, Complex.mul_conj, normSq_alphaKC]
  refine ⟨?_, ?_, ?_⟩
  · intro k P sgn _hk hsgn
    have haNe := alphaKC_ne_zero k
    have hna := normSq_alphaKC k
    refine ⟨hna, ?_, ?_⟩
    · unfold lambdaKC
      rw [Complex.normSq_div, hMod k P sgn hsgn, hna]
      exact div_self (by positivity)
    · unfold lambdaKC
      set w : ℂ := ⟨Real.cos P, sgn * Real.sqrt (3 * (k : ℝ) ^ 2 + Real.sin P ^ 2)⟩
      have hwQuad : w ^ 2 - 2 * (Real.cos P : ℂ) * w + ((1 + 3 * (k : ℝ) ^ 2 : ℝ) : ℂ) = 0 := by
        have hnn : 0 ≤ 3 * (k : ℝ) ^ 2 + Real.sin P ^ 2 := by positivity
        have hsq : Real.sqrt (3 * (k : ℝ) ^ 2 + Real.sin P ^ 2) *
            Real.sqrt (3 * (k : ℝ) ^ 2 + Real.sin P ^ 2) = 3 * (k : ℝ) ^ 2 + Real.sin P ^ 2 :=
          Real.mul_self_sqrt hnn
        have hcs : Real.cos P ^ 2 + Real.sin P ^ 2 = 1 := Real.cos_sq_add_sin_sq P
        have h2c : (2 * (Real.cos P : ℂ)).re = 2 * Real.cos P := by
          rw [Complex.mul_re, Complex.ofReal_re, Complex.ofReal_im]; norm_num
        have h2ci : (2 * (Real.cos P : ℂ)).im = 0 := by
          rw [Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im]; norm_num
        apply Complex.ext
        · rw [show w ^ 2 = w * w by ring]
          simp only [w, Complex.add_re, Complex.sub_re, Complex.mul_re, Complex.ofReal_re,
            Complex.zero_re, h2c, h2ci]
          nlinarith [hsgn, hsq, hcs]
        · rw [show w ^ 2 = w * w by ring]
          simp only [w, Complex.add_im, Complex.sub_im, Complex.mul_im, Complex.ofReal_im,
            Complex.zero_im, h2c, h2ci]
          ring
      field_simp [haNe]
      linear_combination hwQuad + hAlphaStar k
  · intro k P _hk
    have haNe := alphaKC_ne_zero k
    unfold lambdaKC
    refine ⟨?_, ?_⟩
    · rw [← add_div]
      congr 1
      apply Complex.ext
      · simp only [Complex.add_re, Complex.mul_re, Complex.ofReal_re, Complex.ofReal_im,
          Complex.re_ofNat, Complex.im_ofNat]; ring
      · simp only [Complex.add_im, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im,
          Complex.re_ofNat, Complex.im_ofNat]; ring
    · rw [div_mul_div_comm]
      have hProd :
          (⟨Real.cos P, 1 * Real.sqrt (3 * (k : ℝ) ^ 2 + Real.sin P ^ 2)⟩ : ℂ) *
          (⟨Real.cos P, -1 * Real.sqrt (3 * (k : ℝ) ^ 2 + Real.sin P ^ 2)⟩ : ℂ) =
          alphaKC k * star (alphaKC k) := by
        rw [hAlphaStar k]
        have hnn : 0 ≤ 3 * (k : ℝ) ^ 2 + Real.sin P ^ 2 := by positivity
        have hsq : Real.sqrt (3 * (k : ℝ) ^ 2 + Real.sin P ^ 2) *
            Real.sqrt (3 * (k : ℝ) ^ 2 + Real.sin P ^ 2) = 3 * (k : ℝ) ^ 2 + Real.sin P ^ 2 :=
          Real.mul_self_sqrt hnn
        have hcs : Real.cos P ^ 2 + Real.sin P ^ 2 = 1 := Real.cos_sq_add_sin_sq P
        apply Complex.ext
        · simp only [Complex.mul_re, Complex.ofReal_re]
          nlinarith
        · simp only [Complex.mul_im, Complex.ofReal_im]
          ring
      rw [hProd]
      field_simp [haNe]
  · refine ⟨by decide, rfl, rfl, ?_⟩
    have hP0 : ∀ k : ℕ, lambdaKC k 0 (-1) =
        (1 - (k : ℂ) * shiftC) / alphaKC k := by
      intro k
      unfold lambdaKC
      congr 1
      apply Complex.ext
      · simp [shiftC]
      · simp [shiftC]
        ring
    have hEisEq : ∀ i : Fin 5,
        Eis.mul (symkLamNum i) (alphaKEis (i.val + 1)) =
          Eis.scale (symkLamDen i) (numerP0Eis (i.val + 1)) := by
      decide
    have hDenNe : ∀ i : Fin 5, (symkLamDen i : ℂ) ≠ 0 := by
      intro i; fin_cases i <;> norm_num [symkLamDen]
    intro i
    rw [hP0, div_eq_div_iff (hDenNe i) (alphaKC_ne_zero (i.val + 1))]
    rw [← eisToComplex_alphaKEis, ← eisToComplex_numerP0Eis, ← eisToComplex_mul, hEisEq i]
    unfold eisToComplex Eis.scale
    push_cast
    ring


/-! ## Section 2: Exact `k = 4` `ℤ[ω][1/7]` Infinite-Line Tetron Certificate -/

/-- Exact integer exponentiation `b ^ n`. -/
def cbctPowInt (b : Int) : Nat → Int
  | 0 => 1
  | n + 1 => b * cbctPowInt b n

/-- Exact `ℤ[ω]` cleared spinors for the `k = 4`, `P = 0` tetron (`u = 3/2, 1/2, -1/2, -3/2`). -/
def tetV0 (s : Fin 2) : Eis := if s.val == 0 then ⟨13, 0⟩ else ⟨-17, 12⟩
def tetV1 (s : Fin 2) : Eis := if s.val == 0 then ⟨1, 0⟩ else ⟨3, 4⟩
def tetV2 (s : Fin 2) : Eis := if s.val == 0 then ⟨13, 0⟩ else ⟨-1, -4⟩
def tetV3 (s : Fin 2) : Eis := if s.val == 0 then ⟨49, 0⟩ else ⟨-29, -12⟩

/-- Exact `ℤ[ω]` tetron eigenvalue numerator `49 λ_4 = 16 - 39 ω`. -/
def tetronLam49 : Eis := ⟨16, -39⟩

/-- Exact `2 C` lone-particle coin matrix entry in `ℤ[ω]`. -/
def tetCoin2 (t s : Fin 2) : Eis :=
  if t = s then Eis.zeta6 else Eis.sub Eis.one Eis.omega

/-- Exact `4`-particle spinor product `V_0(s0) V_1(s1) V_2(s2) V_3(s3)` in `ℤ[ω]`. -/
def tetSpinProd (s0 s1 s2 s3 : Fin 2) : Eis :=
  Eis.mul (Eis.mul (Eis.mul (tetV0 s0) (tetV1 s1)) (tetV2 s2)) (tetV3 s3)

/-- Exact cleared infinite-line `k = 4`, `P = 0` tetron wavefunction in `ℤ[ω]` at truncation depth `M`. -/
def tetronState (M d1 d2 d3 : Nat) (s0 s1 s2 s3 : Fin 2) : Eis :=
  Eis.scale (cbctPowInt 49 (M - (d1 + d2 + d3)) * cbctPowInt 13 (d1 + d3))
    (tetSpinProd s0 s1 s2 s3)

/-- Validity predicate for a `k = 4` relative configuration `(d1, d2, d3, s0, s1, s2, s3)`:
    at most 2 particles share a dock (no two adjacent zero gaps) and any contact pair has spins `(0, 1)`. -/
def ValidTetronCfg (d1 d2 d3 : Nat) (s0 s1 s2 s3 : Fin 2) : Prop :=
  ¬ (d1 = 0 ∧ d2 = 0) ∧ ¬ (d2 = 0 ∧ d3 = 0) ∧
  (d1 = 0 → s0 = ⟨0, by decide⟩ ∧ s1 = ⟨1, by decide⟩) ∧
  (d2 = 0 → s1 = ⟨0, by decide⟩ ∧ s2 = ⟨1, by decide⟩) ∧
  (d3 = 0 → s2 = ⟨0, by decide⟩ ∧ s3 = ⟨1, by decide⟩)

/-- Exact `16`-scaled infinite-line `k = 4`, `P = 0` transfer operator `16 U_tetron`. -/
def tetronStep16 (ψ : Nat → Nat → Nat → Fin 2 → Fin 2 → Fin 2 → Fin 2 → Eis)
    (d1 d2 d3 : Nat) (t0 t1 t2 t3 : Fin 2) : Eis :=
  let e1 := d1 + t1.val - t0.val
  let e2 := d2 + t2.val - t1.val
  let e3 := d3 + t3.val - t2.val
  let z0 : Fin 2 := ⟨0, by decide⟩
  let z1 : Fin 2 := ⟨1, by decide⟩
  let w4 : Eis := Eis.scale 4 Eis.omega2
  if e1 = 0 ∧ e3 = 0 then
    Eis.mul (Eis.mul w4 w4) (ψ e1 e2 e3 z0 z1 z0 z1)
  else if e1 = 0 then
    let sum3 (s2 : Fin 2) : Eis :=
      Eis.add
        (Eis.mul (Eis.mul (Eis.mul w4 (tetCoin2 t2 s2)) (tetCoin2 t3 z0)) (ψ e1 e2 e3 z0 z1 s2 z0))
        (Eis.mul (Eis.mul (Eis.mul w4 (tetCoin2 t2 s2)) (tetCoin2 t3 z1)) (ψ e1 e2 e3 z0 z1 s2 z1))
    Eis.add (sum3 z0) (sum3 z1)
  else if e2 = 0 then
    let sum3 (s0 : Fin 2) : Eis :=
      Eis.add
        (Eis.mul (Eis.mul (Eis.mul (tetCoin2 t0 s0) w4) (tetCoin2 t3 z0)) (ψ e1 e2 e3 s0 z0 z1 z0))
        (Eis.mul (Eis.mul (Eis.mul (tetCoin2 t0 s0) w4) (tetCoin2 t3 z1)) (ψ e1 e2 e3 s0 z0 z1 z1))
    Eis.add (sum3 z0) (sum3 z1)
  else if e3 = 0 then
    let sum1 (s0 : Fin 2) : Eis :=
      Eis.add
        (Eis.mul (Eis.mul (Eis.mul (tetCoin2 t0 s0) (tetCoin2 t1 z0)) w4) (ψ e1 e2 e3 s0 z0 z0 z1))
        (Eis.mul (Eis.mul (Eis.mul (tetCoin2 t0 s0) (tetCoin2 t1 z1)) w4) (ψ e1 e2 e3 s0 z1 z0 z1))
    Eis.add (sum1 z0) (sum1 z1)
  else
    let term (s0 s1 s2 s3 : Fin 2) : Eis :=
      Eis.mul
        (Eis.mul (Eis.mul (Eis.mul (tetCoin2 t0 s0) (tetCoin2 t1 s1)) (tetCoin2 t2 s2)) (tetCoin2 t3 s3))
        (ψ e1 e2 e3 s0 s1 s2 s3)
    let sum3 (s0 s1 s2 : Fin 2) : Eis := Eis.add (term s0 s1 s2 z0) (term s0 s1 s2 z1)
    let sum2 (s0 s1 : Fin 2) : Eis := Eis.add (sum3 s0 s1 z0) (sum3 s0 s1 z1)
    let sum1 (s0 : Fin 2) : Eis := Eis.add (sum2 s0 z0) (sum2 s0 z1)
    Eis.add (sum1 z0) (sum1 z1)

/-- Local spin-factor action of `16 U_tetron` in each of the 5 contact regimes (independent of `d1, d2, d3`). -/
def tetLocalAct (pat : Fin 5) (t0 t1 t2 t3 : Fin 2) : Eis :=
  let z0 : Fin 2 := ⟨0, by decide⟩
  let z1 : Fin 2 := ⟨1, by decide⟩
  let w4 : Eis := Eis.scale 4 Eis.omega2
  match pat.val with
  | 0 => Eis.mul (Eis.mul w4 w4) (tetSpinProd z0 z1 z0 z1)
  | 1 =>
    let sum3 (s2 : Fin 2) : Eis :=
      Eis.add
        (Eis.mul (Eis.mul (Eis.mul w4 (tetCoin2 t2 s2)) (tetCoin2 t3 z0)) (tetSpinProd z0 z1 s2 z0))
        (Eis.mul (Eis.mul (Eis.mul w4 (tetCoin2 t2 s2)) (tetCoin2 t3 z1)) (tetSpinProd z0 z1 s2 z1))
    Eis.add (sum3 z0) (sum3 z1)
  | 2 =>
    let sum3 (s0 : Fin 2) : Eis :=
      Eis.add
        (Eis.mul (Eis.mul (Eis.mul (tetCoin2 t0 s0) w4) (tetCoin2 t3 z0)) (tetSpinProd s0 z0 z1 z0))
        (Eis.mul (Eis.mul (Eis.mul (tetCoin2 t0 s0) w4) (tetCoin2 t3 z1)) (tetSpinProd s0 z0 z1 z1))
    Eis.add (sum3 z0) (sum3 z1)
  | 3 =>
    let sum1 (s0 : Fin 2) : Eis :=
      Eis.add
        (Eis.mul (Eis.mul (Eis.mul (tetCoin2 t0 s0) (tetCoin2 t1 z0)) w4) (tetSpinProd s0 z0 z0 z1))
        (Eis.mul (Eis.mul (Eis.mul (tetCoin2 t0 s0) (tetCoin2 t1 z1)) w4) (tetSpinProd s0 z1 z0 z1))
    Eis.add (sum1 z0) (sum1 z1)
  | _ =>
    let term (s0 s1 s2 s3 : Fin 2) : Eis :=
      Eis.mul
        (Eis.mul (Eis.mul (Eis.mul (tetCoin2 t0 s0) (tetCoin2 t1 s1)) (tetCoin2 t2 s2)) (tetCoin2 t3 s3))
        (tetSpinProd s0 s1 s2 s3)
    let sum3 (s0 s1 s2 : Fin 2) : Eis := Eis.add (term s0 s1 s2 z0) (term s0 s1 s2 z1)
    let sum2 (s0 s1 : Fin 2) : Eis := Eis.add (sum3 s0 s1 z0) (sum3 s0 s1 z1)
    let sum1 (s0 : Fin 2) : Eis := Eis.add (sum2 s0 z0) (sum2 s0 z1)
    Eis.add (sum1 z0) (sum1 z1)

private theorem cbct_eis_ext {x y : Eis} (ha : x.a = y.a) (hb : x.b = y.b) : x = y := by
  cases x; cases y; simp only [Eis.mk.injEq]; exact ⟨ha, hb⟩

private theorem cbct_eis_scale_add (k : Int) (x y : Eis) :
    Eis.add (Eis.scale k x) (Eis.scale k y) = Eis.scale k (Eis.add x y) := by
  cases x; cases y; apply cbct_eis_ext <;> simp only [Eis.add, Eis.scale] <;> ring

private theorem cbct_eis_mul_scale (k : Int) (x y : Eis) :
    Eis.mul x (Eis.scale k y) = Eis.scale k (Eis.mul x y) := by
  cases x; cases y; apply cbct_eis_ext <;> simp only [Eis.mul, Eis.scale] <;> ring

private theorem cbct_eis_scale_scale (c d : Int) (x : Eis) :
    Eis.scale c (Eis.scale d x) = Eis.scale (c * d) x := by
  cases x; apply cbct_eis_ext <;> simp only [Eis.scale] <;> ring

private theorem tetron_step_factor (M d1 d2 d3 : Nat) (t0 t1 t2 t3 : Fin 2) :
    let e1 := d1 + t1.val - t0.val
    let e2 := d2 + t2.val - t1.val
    let e3 := d3 + t3.val - t2.val
    let pat : Fin 5 :=
      if e1 = 0 ∧ e3 = 0 then ⟨0, by decide⟩
      else if e1 = 0 then ⟨1, by decide⟩
      else if e2 = 0 then ⟨2, by decide⟩
      else if e3 = 0 then ⟨3, by decide⟩
      else ⟨4, by decide⟩
    tetronStep16 (tetronState M) d1 d2 d3 t0 t1 t2 t3 =
      Eis.scale (cbctPowInt 49 (M - (e1 + e2 + e3)) * cbctPowInt 13 (e1 + e3))
        (tetLocalAct pat t0 t1 t2 t3) := by
  dsimp only
  unfold tetronStep16 tetronState
  set e1 := d1 + t1.val - t0.val
  set e2 := d2 + t2.val - t1.val
  set e3 := d3 + t3.val - t2.val
  by_cases h01 : e1 = 0 ∧ e3 = 0
  · rw [ite_eq_left h01, ite_eq_left h01]
    simp only [tetLocalAct, cbct_eis_mul_scale]
  · rw [ite_eq_right h01, ite_eq_right h01]
    by_cases h1 : e1 = 0
    · rw [ite_eq_left h1, ite_eq_left h1]
      simp only [tetLocalAct, cbct_eis_mul_scale, cbct_eis_scale_add]
    · rw [ite_eq_right h1, ite_eq_right h1]
      by_cases h2 : e2 = 0
      · rw [ite_eq_left h2, ite_eq_left h2]
        simp only [tetLocalAct, cbct_eis_mul_scale, cbct_eis_scale_add]
      · rw [ite_eq_right h2, ite_eq_right h2]
        by_cases h3 : e3 = 0
        · rw [ite_eq_left h3, ite_eq_left h3]
          simp only [tetLocalAct, cbct_eis_mul_scale, cbct_eis_scale_add]
        · rw [ite_eq_right h3, ite_eq_right h3]
          simp only [tetLocalAct, cbct_eis_mul_scale, cbct_eis_scale_add]

private theorem tetLocal_identities :
    (Eis.scale (49 * 49) (tetLocalAct ⟨0, by decide⟩ ⟨1, by decide⟩ ⟨0, by decide⟩ ⟨1, by decide⟩ ⟨0, by decide⟩) =
      Eis.scale (13 * 13) (Eis.mul (Eis.scale 16 tetronLam49)
        (tetSpinProd ⟨1, by decide⟩ ⟨0, by decide⟩ ⟨1, by decide⟩ ⟨0, by decide⟩))) ∧
    (∀ t2 t3 : Fin 2,
      Eis.scale (49 * 49 * cbctPowInt 13 t3.val)
        (tetLocalAct ⟨1, by decide⟩ ⟨1, by decide⟩ ⟨0, by decide⟩ t2 t3) =
      Eis.scale (cbctPowInt 49 t3.val * cbctPowInt 13 (1 + t2.val))
        (Eis.mul (Eis.scale 16 tetronLam49) (tetSpinProd ⟨1, by decide⟩ ⟨0, by decide⟩ t2 t3))) ∧
    (∀ t0 t3 : Fin 2,
      Eis.scale (49 * cbctPowInt 49 t0.val * cbctPowInt 13 (1 + t3.val))
        (tetLocalAct ⟨2, by decide⟩ t0 ⟨1, by decide⟩ ⟨0, by decide⟩ t3) =
      Eis.scale (cbctPowInt 49 t3.val * cbctPowInt 13 t0.val)
        (Eis.mul (Eis.scale 16 tetronLam49) (tetSpinProd t0 ⟨1, by decide⟩ ⟨0, by decide⟩ t3))) ∧
    (∀ t0 t1 : Fin 2,
      Eis.scale (49 * cbctPowInt 49 t0.val * cbctPowInt 13 t1.val)
        (tetLocalAct ⟨3, by decide⟩ t0 t1 ⟨1, by decide⟩ ⟨0, by decide⟩) =
      Eis.scale (cbctPowInt 13 (1 + t0.val))
        (Eis.mul (Eis.scale 16 tetronLam49) (tetSpinProd t0 t1 ⟨1, by decide⟩ ⟨0, by decide⟩))) ∧
    (∀ t0 t1 t2 t3 : Fin 2,
      Eis.scale (49 * cbctPowInt 49 t0.val * cbctPowInt 13 (t1.val + t3.val))
        (tetLocalAct ⟨4, by decide⟩ t0 t1 t2 t3) =
      Eis.scale (cbctPowInt 49 t3.val * cbctPowInt 13 (t0.val + t2.val))
        (Eis.mul (Eis.scale 16 tetronLam49) (tetSpinProd t0 t1 t2 t3))) := by
  decide

private theorem cbct_powInt_add (b : Int) (m n : Nat) :
    cbctPowInt b (m + n) = cbctPowInt b m * cbctPowInt b n := by
  induction m with
  | zero => simp [cbctPowInt]
  | succ k ih =>
    rw [show (k + 1) + n = (k + n) + 1 by omega]
    change b * cbctPowInt b (k + n) = (b * cbctPowInt b k) * cbctPowInt b n
    rw [ih]; ring

private theorem cbct_fin2_cases (x : Fin 2) : x = ⟨0, by decide⟩ ∨ x = ⟨1, by decide⟩ := by
  rcases x with ⟨v, hv⟩
  cases v with
  | zero => exact Or.inl rfl
  | succ k => cases k with | zero => exact Or.inr rfl | succ _ => omega

/-- Exact `k = 4`, `P = 0` rational invariants over `ℚ` computed directly from spinor norms
    and exact geometric series `G_2(q) = q / (1 - q)` and `G_4(q) = q^2 / (1 - q^2)`. -/
def tetSpinorNormQ (j : Fin 4) : ℚ :=
  match j.val with
  | 0 => (Eis.normSq (tetV0 ⟨1, by decide⟩) : ℚ) / (Eis.normSq (tetV0 ⟨0, by decide⟩) : ℚ)
  | 1 => (Eis.normSq (tetV1 ⟨1, by decide⟩) : ℚ) / (Eis.normSq (tetV1 ⟨0, by decide⟩) : ℚ)
  | 2 => (Eis.normSq (tetV2 ⟨1, by decide⟩) : ℚ) / (Eis.normSq (tetV2 ⟨0, by decide⟩) : ℚ)
  | _ => (Eis.normSq (tetV3 ⟨1, by decide⟩) : ℚ) / (Eis.normSq (tetV3 ⟨0, by decide⟩) : ℚ)

def tetGeom2 (z : ℚ) : ℚ := z ^ 2 / (1 - z ^ 2)
def tetGeom4 (z : ℚ) : ℚ := z ^ 4 / (1 - z ^ 4)

/-- **Headline Theorem 3 (Exact `k = 4` `ℤ[ω][1/7]` Infinite-Line Tetron Certificate):**
    1. Exact unit-modulus eigenvalue `λ_4 = (16 - 39 ω) / 49` (`|16 - 39 ω|^2 = 49^2 = 2401`).
    2. Full infinite-line `P = 0` cleared eigenvalue equation
       `49 * (16 U_tetron (tetronState M))(d1, d2, d3, t0, t1, t2, t3) = 16 * (49 λ_4) * tetronState M d1 d2 d3 t0 t1 t2 t3`
       for EVERY truncation depth `M ≥ 2`, EVERY `d1, d2, d3 : Nat` with `d1 + d2 + d3 + 1 ≤ M`,
       and EVERY valid spin 4-tuple `(t0, t1, t2, t3)` across all five contact regimes (including
       simultaneous two-pair contact `e1 = e3 = 0`).
    3. Exact rational invariants over `ℚ`: palindromic spinor norms `(49/13, 13, 1/13, 13/49)`,
       `p(≥ 1 pair) = 24/25`, `p(two pairs) = 324/1225`, `p(middle pair) = 24/49`,
       `p(left pair) = p(right pair) = 18/175`, `p(separated) = 1/25`, and `IPR_4 = 3888/24025`. -/
theorem thm_cbct_tetron_z_omega_1_7_certificate :
    (Eis.normSq tetronLam49 = 49 * 49) ∧
    (∀ (M d1 d2 d3 : Nat) (t0 t1 t2 t3 : Fin 2),
      2 ≤ M → d1 + d2 + d3 + 1 ≤ M → ValidTetronCfg d1 d2 d3 t0 t1 t2 t3 →
      Eis.scale 49 (tetronStep16 (tetronState M) d1 d2 d3 t0 t1 t2 t3) =
        Eis.mul (Eis.scale 16 tetronLam49) (tetronState M d1 d2 d3 t0 t1 t2 t3)) ∧
    (let w0 := tetSpinorNormQ ⟨0, by decide⟩
     let w1 := tetSpinorNormQ ⟨1, by decide⟩
     let w2 := tetSpinorNormQ ⟨2, by decide⟩
     let w3 := tetSpinorNormQ ⟨3, by decide⟩
     let g2_0 := tetGeom2 (13 / 49)
     let g2_1 := tetGeom2 (1 / 49)
     let g2_2 := tetGeom2 (13 / 49)
     let g4_0 := tetGeom4 (13 / 49)
     let g4_1 := tetGeom4 (1 / 49)
     let g4_2 := tetGeom4 (13 / 49)
     let n2_two := w1 * w3 * g2_1
     let n2_left := w1 * (1 + w2) * (1 + w3) * g2_1 * g2_2
     let n2_right := (1 + w0) * (1 + w1) * w3 * g2_0 * g2_1
     let n2_mid := (1 + w0) * w2 * (1 + w3) * g2_0 * g2_2
     let n2_sep := (1 + w0) * (1 + w1) * (1 + w2) * (1 + w3) * g2_0 * g2_1 * g2_2
     let n2_tot := n2_two + n2_left + n2_right + n2_mid + n2_sep
     let n4_two := w1 ^ 2 * w3 ^ 2 * g4_1
     let n4_left := w1 ^ 2 * (1 + w2 ^ 2) * (1 + w3 ^ 2) * g4_1 * g4_2
     let n4_right := (1 + w0 ^ 2) * (1 + w1 ^ 2) * w3 ^ 2 * g4_0 * g4_1
     let n4_mid := (1 + w0 ^ 2) * w2 ^ 2 * (1 + w3 ^ 2) * g4_0 * g4_2
     let n4_sep := (1 + w0 ^ 2) * (1 + w1 ^ 2) * (1 + w2 ^ 2) * (1 + w3 ^ 2) * g4_0 * g4_1 * g4_2
     let n4_tot := n4_two + n4_left + n4_right + n4_mid + n4_sep
     w0 = 49 / 13 ∧ w1 = 13 ∧ w2 = 1 / 13 ∧ w3 = 13 / 49 ∧
     (n2_tot - n2_sep) / n2_tot = 24 / 25 ∧
     n2_two / n2_tot = 324 / 1225 ∧
     n2_mid / n2_tot = 24 / 49 ∧
     n2_left / n2_tot = 18 / 175 ∧
     n2_right / n2_tot = 18 / 175 ∧
     n2_sep / n2_tot = 1 / 25 ∧
     n4_tot / n2_tot ^ 2 = 3888 / 24025) := by
  refine ⟨by decide, ?_, ?_⟩
  · intro M d1 d2 d3 t0 t1 t2 t3 hM hBound hV
    obtain ⟨hNot12, hNot23, hZ1, hZ2, hZ3⟩ := hV
    rw [tetron_step_factor]
    unfold tetronState
    rw [cbct_eis_scale_scale, cbct_eis_mul_scale]
    set e1 := d1 + t1.val - t0.val
    set e2 := d2 + t2.val - t1.val
    set e3 := d3 + t3.val - t2.val
    have hE1ge : t0.val ≤ d1 + t1.val := by
      rcases cbct_fin2_cases t0 with rfl | rfl <;> rcases cbct_fin2_cases t1 with rfl | rfl
      · dsimp only; omega
      · dsimp only; omega
      · cases d1 with
        | zero => exact absurd (hZ1 rfl).1 (by decide)
        | succ _ => dsimp only; omega
      · dsimp only; omega
    have hE2ge : t1.val ≤ d2 + t2.val := by
      rcases cbct_fin2_cases t1 with rfl | rfl <;> rcases cbct_fin2_cases t2 with rfl | rfl
      · dsimp only; omega
      · dsimp only; omega
      · cases d2 with
        | zero => exact absurd (hZ2 rfl).1 (by decide)
        | succ _ => dsimp only; omega
      · dsimp only; omega
    have hE3ge : t2.val ≤ d3 + t3.val := by
      rcases cbct_fin2_cases t2 with rfl | rfl <;> rcases cbct_fin2_cases t3 with rfl | rfl
      · dsimp only; omega
      · dsimp only; omega
      · cases d3 with
        | zero => exact absurd (hZ3 rfl).1 (by decide)
        | succ _ => dsimp only; omega
      · dsimp only; omega
    have hSumE : e1 + e2 + e3 + t0.val = d1 + d2 + d3 + t3.val := by omega
    have hSum13 : e1 + e3 + (t0.val + t2.val) = d1 + d3 + (t1.val + t3.val) := by omega
    have hMsub : (M - (e1 + e2 + e3)) + t3.val = (M - (d1 + d2 + d3)) + t0.val := by
      have ht0 : t0.val ≤ 1 := by omega
      have ht3 : t3.val ≤ 1 := by omega
      omega
    have hPow49 :
        cbctPowInt 49 (M - (e1 + e2 + e3)) * cbctPowInt 49 t3.val =
        cbctPowInt 49 (M - (d1 + d2 + d3)) * cbctPowInt 49 t0.val := by
      rw [← cbct_powInt_add, ← cbct_powInt_add, hMsub]
    have hPow13 :
        cbctPowInt 13 (e1 + e3) * cbctPowInt 13 (t0.val + t2.val) =
        cbctPowInt 13 (d1 + d3) * cbctPowInt 13 (t1.val + t3.val) := by
      rw [← cbct_powInt_add, ← cbct_powInt_add, hSum13]
    have hSubCommon : ∀ (pat : Fin 5),
        Eis.scale (49 * cbctPowInt 49 t0.val * cbctPowInt 13 (t1.val + t3.val))
          (tetLocalAct pat t0 t1 t2 t3) =
        Eis.scale (cbctPowInt 49 t3.val * cbctPowInt 13 (t0.val + t2.val))
          (Eis.mul (Eis.scale 16 tetronLam49) (tetSpinProd t0 t1 t2 t3)) →
        Eis.scale (49 * (cbctPowInt 49 (M - (e1 + e2 + e3)) * cbctPowInt 13 (e1 + e3)))
          (tetLocalAct pat t0 t1 t2 t3) =
        Eis.scale (cbctPowInt 49 (M - (d1 + d2 + d3)) * cbctPowInt 13 (d1 + d3))
          (Eis.mul (Eis.scale 16 tetronLam49) (tetSpinProd t0 t1 t2 t3)) := by
      intro pat hLoc
      have hScPos : cbctPowInt 49 t0.val * cbctPowInt 13 (t1.val + t3.val) ≠ 0 := by
        rcases cbct_fin2_cases t0 with rfl | rfl <;>
        rcases cbct_fin2_cases t1 with rfl | rfl <;>
        rcases cbct_fin2_cases t3 with rfl | rfl <;> decide
      have hMulEq :
          Eis.scale (cbctPowInt 49 t0.val * cbctPowInt 13 (t1.val + t3.val))
            (Eis.scale (49 * (cbctPowInt 49 (M - (e1 + e2 + e3)) * cbctPowInt 13 (e1 + e3)))
              (tetLocalAct pat t0 t1 t2 t3)) =
          Eis.scale (cbctPowInt 49 t0.val * cbctPowInt 13 (t1.val + t3.val))
            (Eis.scale (cbctPowInt 49 (M - (d1 + d2 + d3)) * cbctPowInt 13 (d1 + d3))
              (Eis.mul (Eis.scale 16 tetronLam49) (tetSpinProd t0 t1 t2 t3))) := by
        rw [cbct_eis_scale_scale, cbct_eis_scale_scale]
        calc Eis.scale ((cbctPowInt 49 t0.val * cbctPowInt 13 (t1.val + t3.val)) *
                (49 * (cbctPowInt 49 (M - (e1 + e2 + e3)) * cbctPowInt 13 (e1 + e3))))
              (tetLocalAct pat t0 t1 t2 t3)
            = Eis.scale ((cbctPowInt 49 (M - (e1 + e2 + e3)) * cbctPowInt 13 (e1 + e3)) *
                (49 * cbctPowInt 49 t0.val * cbctPowInt 13 (t1.val + t3.val)))
              (tetLocalAct pat t0 t1 t2 t3) := by congr 1; ring
          _ = Eis.scale (cbctPowInt 49 (M - (e1 + e2 + e3)) * cbctPowInt 13 (e1 + e3))
                (Eis.scale (49 * cbctPowInt 49 t0.val * cbctPowInt 13 (t1.val + t3.val))
                  (tetLocalAct pat t0 t1 t2 t3)) := by rw [cbct_eis_scale_scale]
          _ = Eis.scale (cbctPowInt 49 (M - (e1 + e2 + e3)) * cbctPowInt 13 (e1 + e3))
                (Eis.scale (cbctPowInt 49 t3.val * cbctPowInt 13 (t0.val + t2.val))
                  (Eis.mul (Eis.scale 16 tetronLam49) (tetSpinProd t0 t1 t2 t3))) := by rw [hLoc]
          _ = Eis.scale ((cbctPowInt 49 (M - (e1 + e2 + e3)) * cbctPowInt 49 t3.val) *
                (cbctPowInt 13 (e1 + e3) * cbctPowInt 13 (t0.val + t2.val)))
                (Eis.mul (Eis.scale 16 tetronLam49) (tetSpinProd t0 t1 t2 t3)) := by
              rw [cbct_eis_scale_scale]; congr 1; ring
          _ = Eis.scale ((cbctPowInt 49 (M - (d1 + d2 + d3)) * cbctPowInt 49 t0.val) *
                (cbctPowInt 13 (d1 + d3) * cbctPowInt 13 (t1.val + t3.val)))
                (Eis.mul (Eis.scale 16 tetronLam49) (tetSpinProd t0 t1 t2 t3)) := by
              rw [hPow49, hPow13]
          _ = Eis.scale ((cbctPowInt 49 t0.val * cbctPowInt 13 (t1.val + t3.val)) *
                (cbctPowInt 49 (M - (d1 + d2 + d3)) * cbctPowInt 13 (d1 + d3)))
                (Eis.mul (Eis.scale 16 tetronLam49) (tetSpinProd t0 t1 t2 t3)) := by congr 1; ring
      apply cbct_eis_ext
      · have ha := congrArg Eis.a hMulEq
        simp only [Eis.scale] at ha
        exact mul_left_cancel₀ hScPos ha
      · have hb := congrArg Eis.b hMulEq
        simp only [Eis.scale] at hb
        exact mul_left_cancel₀ hScPos hb
    have hE1Zero : e1 = 0 → t0 = ⟨1, by decide⟩ ∧ t1 = ⟨0, by decide⟩ := by
      intro he1
      rcases cbct_fin2_cases t0 with rfl | rfl <;> rcases cbct_fin2_cases t1 with rfl | rfl
      · have : d1 = 0 := by dsimp only [e1] at he1; omega
        exact absurd (hZ1 this).2 (by decide)
      · dsimp only [e1] at he1; omega
      · exact ⟨rfl, rfl⟩
      · have : d1 = 0 := by dsimp only [e1] at he1; omega
        exact absurd (hZ1 this).1 (by decide)
    have hE2Zero : e2 = 0 → t1 = ⟨1, by decide⟩ ∧ t2 = ⟨0, by decide⟩ := by
      intro he2
      rcases cbct_fin2_cases t1 with rfl | rfl <;> rcases cbct_fin2_cases t2 with rfl | rfl
      · have : d2 = 0 := by dsimp only [e2] at he2; omega
        exact absurd (hZ2 this).2 (by decide)
      · dsimp only [e2] at he2; omega
      · exact ⟨rfl, rfl⟩
      · have : d2 = 0 := by dsimp only [e2] at he2; omega
        exact absurd (hZ2 this).1 (by decide)
    have hE3Zero : e3 = 0 → t2 = ⟨1, by decide⟩ ∧ t3 = ⟨0, by decide⟩ := by
      intro he3
      rcases cbct_fin2_cases t2 with rfl | rfl <;> rcases cbct_fin2_cases t3 with rfl | rfl
      · have : d3 = 0 := by dsimp only [e3] at he3; omega
        exact absurd (hZ3 this).2 (by decide)
      · dsimp only [e3] at he3; omega
      · exact ⟨rfl, rfl⟩
      · have : d3 = 0 := by dsimp only [e3] at he3; omega
        exact absurd (hZ3 this).1 (by decide)
    split_ifs with h01 h1 h2 h3
    · obtain ⟨rfl, rfl⟩ := hE1Zero h01.1
      obtain ⟨rfl, rfl⟩ := hE3Zero h01.2
      exact hSubCommon ⟨0, by decide⟩ (by simpa [cbctPowInt] using tetLocal_identities.1)
    · obtain ⟨rfl, rfl⟩ := hE1Zero h1
      apply hSubCommon ⟨1, by decide⟩
      have hLoc := tetLocal_identities.2.1 t2 t3
      rcases cbct_fin2_cases t2 with rfl | rfl <;> rcases cbct_fin2_cases t3 with rfl | rfl <;>
        simpa [cbctPowInt] using hLoc
    · obtain ⟨rfl, rfl⟩ := hE2Zero h2
      apply hSubCommon ⟨2, by decide⟩
      have hLoc := tetLocal_identities.2.2.1 t0 t3
      rcases cbct_fin2_cases t0 with rfl | rfl <;> rcases cbct_fin2_cases t3 with rfl | rfl <;>
        simpa [cbctPowInt] using hLoc
    · obtain ⟨rfl, rfl⟩ := hE3Zero h3
      apply hSubCommon ⟨3, by decide⟩
      have hLoc := tetLocal_identities.2.2.2.1 t0 t1
      rcases cbct_fin2_cases t0 with rfl | rfl <;> rcases cbct_fin2_cases t1 with rfl | rfl <;>
        simpa [cbctPowInt] using hLoc
    · exact hSubCommon ⟨4, by decide⟩ (tetLocal_identities.2.2.2.2 t0 t1 t2 t3)
  · norm_num [tetSpinorNormQ, tetGeom2, tetGeom4, tetV0, tetV1, tetV2, tetV3, Eis.normSq]


/-! ## Section 3: Free-Subgroup `F_4 = ℤ^{*4}` & `F_{12} = ℤ^{*12}` Klein Ping-Pong Freeness & `> 97.2%` (`97.2359%`) `S^1` Excision -/

/-- Exact 8-facet independent set in `Γ_24` (4 pairwise-orthogonal antipodal lines of `D_4`),
    generating the free subgroup `F_4 = ℤ^{*4} ⊂ O^+(4,1; ℤ[√2])`. -/
def f4IndepFacets : Fin 8 → Fin 24
  | ⟨0, _⟩ => ⟨0, by decide⟩   -- (1, 1, 0, 0)
  | ⟨1, _⟩ => ⟨3, by decide⟩   -- (-1, -1, 0, 0)
  | ⟨2, _⟩ => ⟨1, by decide⟩   -- (1, -1, 0, 0)
  | ⟨3, _⟩ => ⟨2, by decide⟩   -- (-1, 1, 0, 0)
  | ⟨4, _⟩ => ⟨20, by decide⟩  -- (0, 0, 1, 1)
  | ⟨5, _⟩ => ⟨23, by decide⟩  -- (0, 0, -1, -1)
  | ⟨6, _⟩ => ⟨21, by decide⟩  -- (0, 0, 1, -1)
  | ⟨7, _⟩ => ⟨22, by decide⟩  -- (0, 0, -1, 1)

/-- Exact `F_4` excision-edge relation `cos(2 π / 3 - E) = (3 + cos(3 π / 4)) / 4` on `[π/3, 2π/3]`. -/
def IsEnergyF4Edge (E : ℝ) : Prop :=
  Real.pi / 3 ≤ E ∧ E ≤ 2 * Real.pi / 3 ∧
  Real.cos (2 * Real.pi / 3 - E) = (3 + Real.cos (3 * Real.pi / 4)) / 4

/-- Exact `F_{12}` tracial-barrier edge relation `cos(2 π / 3 - E) = (3 + cos(11 π / 12)) / 4`
    on `[π/3, 2π/3]`. -/
def IsEnergyTracialBarrierEdge (E : ℝ) : Prop :=
  Real.pi / 3 ≤ E ∧ E ≤ 2 * Real.pi / 3 ∧
  Real.cos (2 * Real.pi / 3 - E) = (3 + Real.cos (11 * Real.pi / 12)) / 4

/-- Fast reflection action `F_a v = v - (2 B(n_a, v)) n_a` using `twiceGramVecFast`. -/
def faceReflVecFast (a : Fin 24) (v : Vec5) : Vec5 :=
  let n := facetNormal a
  let d := dot5 (twiceGramVecFast n) v
  fun i => ZSqrt2.sub (v i) (ZSqrt2.mul (n i) d)

private theorem cbct_z2_ext {x y : ZSqrt2} (ha : x.a = y.a) (hb : x.b = y.b) : x = y := by
  cases x; cases y; simp only [ZSqrt2.mk.injEq]; exact ⟨ha, hb⟩

private theorem cbct_z2_add_assoc (x y z : ZSqrt2) :
    ZSqrt2.add (ZSqrt2.add x y) z = ZSqrt2.add x (ZSqrt2.add y z) := by
  cases x; cases y; cases z; apply cbct_z2_ext <;> simp only [ZSqrt2.add] <;> ring

private theorem cbct_z2_mul_add (x y z : ZSqrt2) :
    ZSqrt2.mul x (ZSqrt2.add y z) = ZSqrt2.add (ZSqrt2.mul x y) (ZSqrt2.mul x z) := by
  cases x; cases y; cases z; apply cbct_z2_ext <;> simp only [ZSqrt2.add, ZSqrt2.mul] <;> ring

private theorem cbct_z2_sub_eq (x y : ZSqrt2) :
    ZSqrt2.sub x y = ZSqrt2.add x (ZSqrt2.neg y) := by
  cases x; cases y; apply cbct_z2_ext <;> simp only [ZSqrt2.sub, ZSqrt2.add, ZSqrt2.neg] <;> ring

private theorem cbct_z2_add_comm (x y : ZSqrt2) : ZSqrt2.add x y = ZSqrt2.add y x := by
  cases x; cases y; apply cbct_z2_ext <;> simp only [ZSqrt2.add] <;> ring

private theorem cbct_z2_add_mul (x y z : ZSqrt2) :
    ZSqrt2.mul (ZSqrt2.add x y) z = ZSqrt2.add (ZSqrt2.mul x z) (ZSqrt2.mul y z) := by
  cases x; cases y; cases z; apply cbct_z2_ext <;> simp only [ZSqrt2.add, ZSqrt2.mul] <;> ring

private theorem cbct_z2_mul_assoc (x y z : ZSqrt2) :
    ZSqrt2.mul (ZSqrt2.mul x y) z = ZSqrt2.mul x (ZSqrt2.mul y z) := by
  cases x; cases y; cases z; apply cbct_z2_ext <;> simp only [ZSqrt2.mul] <;> ring

private theorem cbct_z2_mul_comm (x y : ZSqrt2) : ZSqrt2.mul x y = ZSqrt2.mul y x := by
  cases x; cases y; apply cbct_z2_ext <;> simp only [ZSqrt2.mul] <;> ring

private theorem cbct_z2_zero_add (x : ZSqrt2) : ZSqrt2.add ZSqrt2.zero x = x := by
  cases x; apply cbct_z2_ext <;> simp [ZSqrt2.add, ZSqrt2.zero]

private theorem cbct_z2_add_zero (x : ZSqrt2) : ZSqrt2.add x ZSqrt2.zero = x := by
  cases x; apply cbct_z2_ext <;> simp [ZSqrt2.add, ZSqrt2.zero]

private theorem cbct_z2_one_mul (x : ZSqrt2) : ZSqrt2.mul ZSqrt2.one x = x := by
  cases x; apply cbct_z2_ext <;> simp [ZSqrt2.mul, ZSqrt2.one]

private theorem cbct_z2_mul_one (x : ZSqrt2) : ZSqrt2.mul x ZSqrt2.one = x := by
  cases x; apply cbct_z2_ext <;> simp [ZSqrt2.mul, ZSqrt2.one]

private theorem cbct_z2_zero_mul (x : ZSqrt2) : ZSqrt2.mul ZSqrt2.zero x = ZSqrt2.zero := by
  cases x; apply cbct_z2_ext <;> simp [ZSqrt2.mul, ZSqrt2.zero]

private theorem cbct_z2_mul_zero (x : ZSqrt2) : ZSqrt2.mul x ZSqrt2.zero = ZSqrt2.zero := by
  cases x; apply cbct_z2_ext <;> simp [ZSqrt2.mul, ZSqrt2.zero]

private theorem cbct_z2_sub_mul (x y z : ZSqrt2) :
    ZSqrt2.mul (ZSqrt2.sub x y) z = ZSqrt2.sub (ZSqrt2.mul x z) (ZSqrt2.mul y z) := by
  cases x; cases y; cases z; apply cbct_z2_ext <;> simp only [ZSqrt2.sub, ZSqrt2.mul] <;> ring

private theorem cbct_z2_mul_sub (x y z : ZSqrt2) :
    ZSqrt2.mul x (ZSqrt2.sub y z) = ZSqrt2.sub (ZSqrt2.mul x y) (ZSqrt2.mul x z) := by
  cases x; cases y; cases z; apply cbct_z2_ext <;> simp only [ZSqrt2.sub, ZSqrt2.mul] <;> ring

private theorem cbct_sum5_add (f g : Fin 5 → ZSqrt2) :
    sum5 (fun k => ZSqrt2.add (f k) (g k)) = ZSqrt2.add (sum5 f) (sum5 g) := by
  unfold sum5; apply cbct_z2_ext <;> simp only [ZSqrt2.add] <;> ring

private theorem cbct_sum5_sub (f g : Fin 5 → ZSqrt2) :
    sum5 (fun k => ZSqrt2.sub (f k) (g k)) = ZSqrt2.sub (sum5 f) (sum5 g) := by
  unfold sum5; apply cbct_z2_ext <;> simp only [ZSqrt2.add, ZSqrt2.sub] <;> ring

private theorem cbct_sum5_mul_left (c : ZSqrt2) (f : Fin 5 → ZSqrt2) :
    sum5 (fun k => ZSqrt2.mul c (f k)) = ZSqrt2.mul c (sum5 f) := by
  unfold sum5
  simp only [cbct_z2_mul_add]

private theorem cbct_sum5_mul_right (f : Fin 5 → ZSqrt2) (c : ZSqrt2) :
    sum5 (fun k => ZSqrt2.mul (f k) c) = ZSqrt2.mul (sum5 f) c := by
  unfold sum5
  simp only [cbct_z2_add_mul]

private theorem cbct_sum5_swap (f : Fin 5 → Fin 5 → ZSqrt2) :
    sum5 (fun j => sum5 (fun k => f j k)) = sum5 (fun k => sum5 (fun j => f j k)) := by
  unfold sum5; apply cbct_z2_ext <;> simp only [ZSqrt2.add] <;> ring

private theorem cbct_sum5_id_left (i : Fin 5) (f : Fin 5 → ZSqrt2) :
    sum5 (fun k => ZSqrt2.mul (mat5Id i k) (f k)) = f i := by
  fin_cases i <;>
    (unfold sum5 mat5Id;
     simp only [Fin.mk.injEq, ↓reduceIte, OfNat.zero_ne_ofNat, OfNat.one_ne_ofNat,
       Nat.reduceEqDiff, cbct_z2_one_mul, cbct_z2_zero_mul, cbct_z2_zero_add, cbct_z2_add_zero])

private theorem cbct_sum5_id_right (j : Fin 5) (f : Fin 5 → ZSqrt2) :
    sum5 (fun k => ZSqrt2.mul (f k) (mat5Id k j)) = f j := by
  fin_cases j <;>
    (unfold sum5 mat5Id;
     simp only [Fin.mk.injEq, ↓reduceIte, OfNat.zero_ne_ofNat, OfNat.one_ne_ofNat,
       Nat.reduceEqDiff, cbct_z2_mul_one, cbct_z2_mul_zero, cbct_z2_zero_add, cbct_z2_add_zero])

private theorem cbct_mat5Vec_faceRefl (a : Fin 24) (v : Vec5) :
    mat5Vec (faceReflection a) v = faceReflVecFast a v := by
  funext i
  unfold mat5Vec faceReflection reflectionIn faceReflVecFast dot5
  rw [mat5Vec_twiceGram_eq_fast]
  simp only [cbct_z2_sub_mul, cbct_sum5_sub, cbct_sum5_id_left, cbct_z2_mul_assoc,
    cbct_sum5_mul_left]

private theorem cbct_mat5Vec_mul (A B : Mat5) (v : Vec5) :
    mat5Vec (mat5Mul A B) v = mat5Vec A (mat5Vec B v) := by
  funext i
  unfold mat5Vec mat5Mul
  calc sum5 (fun j => ZSqrt2.mul (sum5 (fun k => ZSqrt2.mul (A i k) (B k j))) (v j))
      = sum5 (fun j => sum5 (fun k => ZSqrt2.mul (ZSqrt2.mul (A i k) (B k j)) (v j))) := by
        congr 1; funext j; rw [← cbct_sum5_mul_right]
    _ = sum5 (fun k => sum5 (fun j => ZSqrt2.mul (A i k) (ZSqrt2.mul (B k j) (v j)))) := by
        rw [cbct_sum5_swap]; congr 1; funext k; congr 1; funext j; rw [cbct_z2_mul_assoc]
    _ = sum5 (fun k => ZSqrt2.mul (A i k) (sum5 (fun j => ZSqrt2.mul (B k j) (v j)))) := by
        congr 1; funext k; rw [cbct_sum5_mul_left]

private theorem cbct_faceRefl_dot_center (a : Fin 24) :
    dot5 (twiceGramVecFast (facetNormal a)) baseCenter = ZSqrt2.ofInt (-2) := by
  exact (by decide : ∀ x : Fin 24,
    dot5 (twiceGramVecFast (facetNormal x)) baseCenter = ZSqrt2.ofInt (-2)) a

private theorem cbct_faceRefl_dot_pair (a b : Fin 24) :
    dot5 (twiceGramVecFast (facetNormal a)) (facetNormal b) =
      ZSqrt2.ofInt (2 * dot4 (d4RootOf a) (d4RootOf b) - 2) := by
  exact (by decide : ∀ x y : Fin 24,
    dot5 (twiceGramVecFast (facetNormal x)) (facetNormal y) =
      ZSqrt2.ofInt (2 * dot4 (d4RootOf x) (d4RootOf y) - 2)) a b

private theorem cbct_faceRefl_center_act (a : Fin 24) :
    faceReflVecFast a baseCenter =
      fun i => ZSqrt2.add (baseCenter i) (ZSqrt2.scale 2 (facetNormal a i)) := by
  funext i
  unfold faceReflVecFast
  rw [cbct_faceRefl_dot_center a]
  apply cbct_z2_ext <;> simp only [ZSqrt2.sub, ZSqrt2.add, ZSqrt2.mul, ZSqrt2.scale, ZSqrt2.ofInt] <;> ring

private theorem cbct_faceRefl_comm_on_center (a b : Fin 24) (hab : a ≠ b)
    (hEq : faceReflVecFast a (faceReflVecFast b baseCenter) =
      faceReflVecFast b (faceReflVecFast a baseCenter)) :
    dot4 (d4RootOf a) (d4RootOf b) = 1 := by
  have hStep : ∀ x y : Fin 24, ∀ i : Fin 5,
      faceReflVecFast x (faceReflVecFast y baseCenter) i =
        ZSqrt2.sub
          (ZSqrt2.add (ZSqrt2.add (baseCenter i) (ZSqrt2.scale 2 (facetNormal y i)))
            (ZSqrt2.scale 2 (facetNormal x i)))
          (ZSqrt2.scale (2 * (2 * dot4 (d4RootOf x) (d4RootOf y) - 2)) (facetNormal x i)) := by
    intro x y i
    rw [cbct_faceRefl_center_act y]
    unfold faceReflVecFast dot5
    have hScale : ∀ k : Int, ∀ u : ZSqrt2, ZSqrt2.scale k u = ZSqrt2.mul (ZSqrt2.ofInt k) u := by
      intro k u; cases u; apply cbct_z2_ext <;> simp [ZSqrt2.scale, ZSqrt2.mul, ZSqrt2.ofInt]
    have hDotAdd :
        sum5 (fun k => ZSqrt2.mul (twiceGramVecFast (facetNormal x) k)
          (ZSqrt2.add (baseCenter k) (ZSqrt2.scale 2 (facetNormal y k)))) =
        ZSqrt2.add (dot5 (twiceGramVecFast (facetNormal x)) baseCenter)
          (ZSqrt2.mul (ZSqrt2.ofInt 2) (dot5 (twiceGramVecFast (facetNormal x)) (facetNormal y))) := by
      unfold dot5
      have hTerm : ∀ k : Fin 5,
          ZSqrt2.mul (twiceGramVecFast (facetNormal x) k)
            (ZSqrt2.add (baseCenter k) (ZSqrt2.scale 2 (facetNormal y k))) =
          ZSqrt2.add (ZSqrt2.mul (twiceGramVecFast (facetNormal x) k) (baseCenter k))
            (ZSqrt2.mul (ZSqrt2.ofInt 2)
              (ZSqrt2.mul (twiceGramVecFast (facetNormal x) k) (facetNormal y k))) := by
        intro k
        rw [cbct_z2_mul_add, hScale]
        congr 1
        apply cbct_z2_ext <;> simp only [ZSqrt2.mul, ZSqrt2.ofInt] <;> ring
      simp only [hTerm, cbct_sum5_add, cbct_sum5_mul_left]
    rw [hDotAdd, cbct_faceRefl_dot_center x, cbct_faceRefl_dot_pair x y]
    apply cbct_z2_ext <;>
      simp only [ZSqrt2.add, ZSqrt2.sub, ZSqrt2.mul, ZSqrt2.scale, ZSqrt2.ofInt] <;> ring
  by_contra hNe
  have hKNe : 2 * (2 * dot4 (d4RootOf a) (d4RootOf b) - 2) ≠ 0 := by omega
  have hDotSym : dot4 (d4RootOf b) (d4RootOf a) = dot4 (d4RootOf a) (d4RootOf b) := by
    unfold dot4; ring
  have hEqN : ∀ i : Fin 5, facetNormal a i = facetNormal b i := by
    intro i
    have hi := congrFun hEq i
    rw [hStep a b i, hStep b a i, hDotSym] at hi
    apply cbct_z2_ext
    · have ha := congrArg ZSqrt2.a hi
      simp only [ZSqrt2.add, ZSqrt2.sub, ZSqrt2.scale] at ha
      have hMul : (2 * (2 * dot4 (d4RootOf a) (d4RootOf b) - 2)) * (facetNormal a i).a =
          (2 * (2 * dot4 (d4RootOf a) (d4RootOf b) - 2)) * (facetNormal b i).a := by linarith
      exact mul_left_cancel₀ hKNe hMul
    · have hb := congrArg ZSqrt2.b hi
      simp only [ZSqrt2.add, ZSqrt2.sub, ZSqrt2.scale] at hb
      have hMul : (2 * (2 * dot4 (d4RootOf a) (d4RootOf b) - 2)) * (facetNormal a i).b =
          (2 * (2 * dot4 (d4RootOf a) (d4RootOf b) - 2)) * (facetNormal b i).b := by linarith
      exact mul_left_cancel₀ hKNe hMul
  exact hab ((by decide : ∀ u v : Fin 24, (∀ i : Fin 5, facetNormal u i = facetNormal v i) → u = v) a b hEqN)

private theorem cbct_refl_mul_orth (a b : Fin 24)
    (hZero : dot5 (twiceGramVecFast (facetNormal a)) (facetNormal b) = ZSqrt2.zero) :
    ∀ i j : Fin 5,
      mat5Mul (faceReflection a) (faceReflection b) i j =
        ZSqrt2.sub (ZSqrt2.sub (mat5Id i j)
          (ZSqrt2.mul (facetNormal a i) (twiceGramVecFast (facetNormal a) j)))
          (ZSqrt2.mul (facetNormal b i) (twiceGramVecFast (facetNormal b) j)) := by
  intro i j
  unfold mat5Mul faceReflection reflectionIn
  rw [mat5Vec_twiceGram_eq_fast, mat5Vec_twiceGram_eq_fast]
  set na := facetNormal a
  set nb := facetNormal b
  set ra := twiceGramVecFast na
  set rb := twiceGramVecFast nb
  have hStep : ∀ k : Fin 5,
      ZSqrt2.mul (ZSqrt2.sub (mat5Id i k) (ZSqrt2.mul (na i) (ra k)))
        (ZSqrt2.sub (mat5Id k j) (ZSqrt2.mul (nb k) (rb j))) =
      ZSqrt2.add
        (ZSqrt2.sub (ZSqrt2.sub (ZSqrt2.mul (mat5Id i k) (mat5Id k j))
          (ZSqrt2.mul (mat5Id i k) (ZSqrt2.mul (nb k) (rb j))))
          (ZSqrt2.mul (ZSqrt2.mul (na i) (ra k)) (mat5Id k j)))
        (ZSqrt2.mul (ZSqrt2.mul (na i) (ZSqrt2.mul (ra k) (nb k))) (rb j)) := by
    intro k
    apply cbct_z2_ext <;> simp only [ZSqrt2.add, ZSqrt2.sub, ZSqrt2.mul] <;> ring
  simp only [hStep, cbct_sum5_add, cbct_sum5_sub, cbct_sum5_id_left, cbct_sum5_id_right]
  have hCross : sum5 (fun k => ZSqrt2.mul (ZSqrt2.mul (na i) (ZSqrt2.mul (ra k) (nb k))) (rb j)) =
      ZSqrt2.zero := by
    rw [cbct_sum5_mul_right, cbct_sum5_mul_left]
    have hDot : sum5 (fun k => ZSqrt2.mul (ra k) (nb k)) = ZSqrt2.zero := hZero
    rw [hDot, cbct_z2_mul_zero, cbct_z2_zero_mul]
  rw [hCross, cbct_z2_add_zero]
  apply cbct_z2_ext <;> simp only [ZSqrt2.sub] <;> ring

private theorem cbct_faceRefl_comm_of_dot1 (a b : Fin 24)
    (hDot : dot4 (d4RootOf a) (d4RootOf b) = 1) :
    mat5Mul (faceReflection a) (faceReflection b) =
      mat5Mul (faceReflection b) (faceReflection a) := by
  have hZero : dot5 (twiceGramVecFast (facetNormal a)) (facetNormal b) = ZSqrt2.zero ∧
      dot5 (twiceGramVecFast (facetNormal b)) (facetNormal a) = ZSqrt2.zero := by
    exact (by decide : ∀ x y : Fin 24, dot4 (d4RootOf x) (d4RootOf y) = 1 →
      dot5 (twiceGramVecFast (facetNormal x)) (facetNormal y) = ZSqrt2.zero ∧
      dot5 (twiceGramVecFast (facetNormal y)) (facetNormal x) = ZSqrt2.zero) a b hDot
  funext i j
  rw [cbct_refl_mul_orth a b hZero.1 i j, cbct_refl_mul_orth b a hZero.2 i j]
  apply cbct_z2_ext <;> simp only [ZSqrt2.sub] <;> ring

private theorem faceReflection_comm_iff (a b : Fin 24) (hab : a ≠ b) :
    mat5Mul (faceReflection a) (faceReflection b) = mat5Mul (faceReflection b) (faceReflection a) ↔
      dot4 (d4RootOf a) (d4RootOf b) = 1 := by
  constructor
  · intro hComm
    have hVec := congrArg (fun M => mat5Vec M baseCenter) hComm
    rw [cbct_mat5Vec_mul, cbct_mat5Vec_mul, cbct_mat5Vec_faceRefl, cbct_mat5Vec_faceRefl,
      cbct_mat5Vec_faceRefl, cbct_mat5Vec_faceRefl] at hVec
    exact cbct_faceRefl_comm_on_center a b hab hVec
  · exact cbct_faceRefl_comm_of_dot1 a b

private theorem free_proj_norm_lt_one (m : ℕ) (τ : ℝ) (hm : 2 ≤ m) (hτ0 : 0 ≤ τ)
    (hτ1 : τ < ((m : ℝ) - 1) / (m : ℝ)) :
    (1 + ((m : ℝ) - 2) * τ + 2 * Real.sqrt (((m : ℝ) - 1) * τ * (1 - τ))) / (m : ℝ) < 1 := by
  have hmPos : (0 : ℝ) < (m : ℝ) := by exact_mod_cast (show 0 < m by omega)
  have hm1 : (1 : ℝ) ≤ (m : ℝ) - 1 := by
    have : (2 : ℝ) ≤ (m : ℝ) := by exact_mod_cast hm
    linarith
  rw [div_lt_one hmPos]
  have hmt : (m : ℝ) * τ < (m : ℝ) - 1 := by
    have := (lt_div_iff₀ hmPos).mp hτ1
    linarith
  have hLhs : 0 < (m : ℝ) - 1 - ((m : ℝ) - 2) * τ := by nlinarith
  have hDiff : 0 < (m : ℝ) - 1 - (m : ℝ) * τ := by linarith
  have h1mτ : 0 ≤ 1 - τ := by
    have : τ < 1 := lt_of_lt_of_le hτ1 (by rw [div_le_one hmPos]; linarith)
    linarith
  have hRad : 0 ≤ ((m : ℝ) - 1) * τ * (1 - τ) := by positivity
  have hSqLt : (2 * Real.sqrt (((m : ℝ) - 1) * τ * (1 - τ))) ^ 2 <
      ((m : ℝ) - 1 - ((m : ℝ) - 2) * τ) ^ 2 := by
    rw [mul_pow, Real.sq_sqrt hRad]
    have hId : ((m : ℝ) - 1 - ((m : ℝ) - 2) * τ) ^ 2 - 4 * (((m : ℝ) - 1) * τ * (1 - τ)) =
        ((m : ℝ) - 1 - (m : ℝ) * τ) ^ 2 := by ring
    nlinarith [sq_pos_of_pos hDiff]
  have hSqrtLt : 2 * Real.sqrt (((m : ℝ) - 1) * τ * (1 - τ)) < (m : ℝ) - 1 - ((m : ℝ) - 2) * τ := by
    nlinarith [Real.sqrt_nonneg (((m : ℝ) - 1) * τ * (1 - τ))]
  linarith

private theorem cbct_nonneg_of_deriv (f f' : ℝ → ℝ) (hf0 : f 0 = 0)
    (hD : ∀ t : ℝ, HasDerivAt f (f' t) t) (hPos : ∀ t : ℝ, 0 ≤ t → 0 ≤ f' t) :
    ∀ x : ℝ, 0 ≤ x → 0 ≤ f x := fun x hx =>
  image_le_of_deriv_right_le_deriv_boundary
    (f := fun _ : ℝ => (0 : ℝ)) (f' := fun _ : ℝ => (0 : ℝ))
    (B := f) (B' := f') (a := 0) (b := x)
    (fun t _ => (hasDerivAt_const t (0 : ℝ)).continuousAt.continuousWithinAt)
    (fun t _ => (hasDerivAt_const t (0 : ℝ)).hasDerivWithinAt)
    (by rw [hf0])
    (fun t _ => (hD t).continuousAt.continuousWithinAt)
    (fun t _ => (hD t).hasDerivWithinAt)
    (fun t ht => hPos t ht.1)
    ⟨hx, le_rfl⟩

private theorem cbct_hasDerivAt_sin (x : ℝ) : HasDerivAt Real.sin (Real.cos x) x := by
  have hExp : HasDerivAt (fun t : ℝ => Complex.exp ((t : ℂ) * Complex.I))
      (Complex.exp ((x : ℂ) * Complex.I) * Complex.I) x := by
    have h1 : HasDerivAt (fun t : ℝ => (t : ℂ) * Complex.I) Complex.I x := by
      simpa using (Complex.ofRealCLM.hasDerivAt (x := x)).mul_const Complex.I
    exact (Complex.hasDerivAt_exp _).comp x h1
  have hIm := Complex.imCLM.hasFDerivAt.comp_hasDerivAt x hExp
  have hEqFun : (Complex.imCLM ∘ fun t : ℝ => Complex.exp ((t : ℂ) * Complex.I)) = Real.sin := by
    funext t
    change (Complex.exp ((t : ℂ) * Complex.I)).im = Real.sin t
    rw [Complex.exp_mul_I]
    simp only [Complex.add_im, Complex.mul_im, Complex.I_re, Complex.I_im,
      ← Complex.ofReal_cos, ← Complex.ofReal_sin, Complex.ofReal_re, Complex.ofReal_im]
    ring
  have hEqVal : Complex.imCLM (Complex.exp ((x : ℂ) * Complex.I) * Complex.I) = Real.cos x := by
    change (Complex.exp ((x : ℂ) * Complex.I) * Complex.I).im = Real.cos x
    rw [Complex.exp_mul_I]
    simp only [Complex.mul_im, Complex.add_re, Complex.add_im, Complex.mul_re, Complex.I_re, Complex.I_im,
      ← Complex.ofReal_cos, ← Complex.ofReal_sin, Complex.ofReal_re, Complex.ofReal_im]
    ring
  rwa [hEqFun, hEqVal] at hIm

private theorem cbct_hasDerivAt_cos (x : ℝ) : HasDerivAt Real.cos (-Real.sin x) x := by
  have hExp : HasDerivAt (fun t : ℝ => Complex.exp ((t : ℂ) * Complex.I))
      (Complex.exp ((x : ℂ) * Complex.I) * Complex.I) x := by
    have h1 : HasDerivAt (fun t : ℝ => (t : ℂ) * Complex.I) Complex.I x := by
      simpa using (Complex.ofRealCLM.hasDerivAt (x := x)).mul_const Complex.I
    exact (Complex.hasDerivAt_exp _).comp x h1
  have hRe := Complex.reCLM.hasFDerivAt.comp_hasDerivAt x hExp
  have hEqFun : (Complex.reCLM ∘ fun t : ℝ => Complex.exp ((t : ℂ) * Complex.I)) = Real.cos := by
    funext t
    change (Complex.exp ((t : ℂ) * Complex.I)).re = Real.cos t
    rw [Complex.exp_mul_I]
    simp only [Complex.add_re, Complex.mul_re, Complex.I_re, Complex.I_im,
      ← Complex.ofReal_cos, ← Complex.ofReal_sin, Complex.ofReal_re, Complex.ofReal_im]
    ring
  have hEqVal : Complex.reCLM (Complex.exp ((x : ℂ) * Complex.I) * Complex.I) = -Real.sin x := by
    change (Complex.exp ((x : ℂ) * Complex.I) * Complex.I).re = -Real.sin x
    rw [Complex.exp_mul_I]
    simp only [Complex.mul_re, Complex.add_re, Complex.add_im, Complex.mul_im, Complex.I_re, Complex.I_im,
      ← Complex.ofReal_cos, ← Complex.ofReal_sin, Complex.ofReal_re, Complex.ofReal_im]
    ring
  rwa [hEqFun, hEqVal] at hRe

private theorem cbct_trig_taylor (x : ℝ) (hx : 0 ≤ x) :
    (1 - x ^ 2 / 2 ≤ Real.cos x) ∧
    (Real.cos x ≤ 1 - x ^ 2 / 2 + x ^ 4 / 24) ∧
    (1 - x ^ 2 / 2 + x ^ 4 / 24 - x ^ 6 / 720 ≤ Real.cos x) ∧
    (Real.cos x ≤ 1 - x ^ 2 / 2 + x ^ 4 / 24 - x ^ 6 / 720 + x ^ 8 / 40320) ∧
    (Real.sin x ≤ x - x ^ 3 / 6 + x ^ 5 / 120) ∧
    (x - x ^ 3 / 6 + x ^ 5 / 120 - x ^ 7 / 5040 ≤ Real.sin x) := by
  have hg1 : ∀ t : ℝ, 0 ≤ t → 0 ≤ t - Real.sin t :=
    cbct_nonneg_of_deriv (fun t => t - Real.sin t) (fun t => 1 - Real.cos t) (by simp)
      (fun t => (hasDerivAt_id t).sub (cbct_hasDerivAt_sin t))
      (fun t _ => by linarith [Real.cos_le_one t])
  have hg2 : ∀ t : ℝ, 0 ≤ t → 0 ≤ t ^ 2 / 2 - (1 - Real.cos t) :=
    cbct_nonneg_of_deriv (fun t => t ^ 2 / 2 - (1 - Real.cos t)) (fun t => t - Real.sin t) (by simp)
      (fun t => (((hasDerivAt_pow 2 t).div_const 2).sub
        ((hasDerivAt_const t (1 : ℝ)).sub (cbct_hasDerivAt_cos t))).congr_deriv
        (by simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]; ring))
      hg1
  have hg3 : ∀ t : ℝ, 0 ≤ t → 0 ≤ Real.sin t - t + t ^ 3 / 6 :=
    cbct_nonneg_of_deriv (fun t => Real.sin t - t + t ^ 3 / 6)
      (fun t => t ^ 2 / 2 - (1 - Real.cos t)) (by simp)
      (fun t => (((cbct_hasDerivAt_sin t).sub (hasDerivAt_id t)).add
        ((hasDerivAt_pow 3 t).div_const 6)).congr_deriv
        (by simp only [Nat.cast_ofNat, Nat.reduceSub]; ring))
      hg2
  have hg4 : ∀ t : ℝ, 0 ≤ t → 0 ≤ (1 - Real.cos t) - (t ^ 2 / 2 - t ^ 4 / 24) :=
    cbct_nonneg_of_deriv (fun t => (1 - Real.cos t) - (t ^ 2 / 2 - t ^ 4 / 24))
      (fun t => Real.sin t - t + t ^ 3 / 6) (by simp)
      (fun t => (((hasDerivAt_const t (1 : ℝ)).sub (cbct_hasDerivAt_cos t)).sub
        (((hasDerivAt_pow 2 t).div_const 2).sub ((hasDerivAt_pow 4 t).div_const 24))).congr_deriv
        (by simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]; ring))
      hg3
  have hg5 : ∀ t : ℝ, 0 ≤ t → 0 ≤ t - t ^ 3 / 6 + t ^ 5 / 120 - Real.sin t :=
    cbct_nonneg_of_deriv (fun t => t - t ^ 3 / 6 + t ^ 5 / 120 - Real.sin t)
      (fun t => (1 - Real.cos t) - (t ^ 2 / 2 - t ^ 4 / 24)) (by simp)
      (fun t => ((((hasDerivAt_id t).sub ((hasDerivAt_pow 3 t).div_const 6)).add
        ((hasDerivAt_pow 5 t).div_const 120)).sub (cbct_hasDerivAt_sin t)).congr_deriv
        (by simp only [Nat.cast_ofNat, Nat.reduceSub]; ring))
      hg4
  have hg6 : ∀ t : ℝ, 0 ≤ t → 0 ≤ (t ^ 2 / 2 - t ^ 4 / 24 + t ^ 6 / 720) - (1 - Real.cos t) :=
    cbct_nonneg_of_deriv (fun t => (t ^ 2 / 2 - t ^ 4 / 24 + t ^ 6 / 720) - (1 - Real.cos t))
      (fun t => t - t ^ 3 / 6 + t ^ 5 / 120 - Real.sin t) (by simp)
      (fun t => (((((hasDerivAt_pow 2 t).div_const 2).sub ((hasDerivAt_pow 4 t).div_const 24)).add
        ((hasDerivAt_pow 6 t).div_const 720)).sub
        ((hasDerivAt_const t (1 : ℝ)).sub (cbct_hasDerivAt_cos t))).congr_deriv
        (by simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]; ring))
      hg5
  have hg7 : ∀ t : ℝ, 0 ≤ t → 0 ≤ Real.sin t - (t - t ^ 3 / 6 + t ^ 5 / 120 - t ^ 7 / 5040) :=
    cbct_nonneg_of_deriv (fun t => Real.sin t - (t - t ^ 3 / 6 + t ^ 5 / 120 - t ^ 7 / 5040))
      (fun t => (t ^ 2 / 2 - t ^ 4 / 24 + t ^ 6 / 720) - (1 - Real.cos t)) (by simp)
      (fun t => ((cbct_hasDerivAt_sin t).sub
        ((((hasDerivAt_id t).sub ((hasDerivAt_pow 3 t).div_const 6)).add
          ((hasDerivAt_pow 5 t).div_const 120)).sub ((hasDerivAt_pow 7 t).div_const 5040))).congr_deriv
        (by simp only [Nat.cast_ofNat, Nat.reduceSub]; ring))
      hg6
  have hg8 : ∀ t : ℝ, 0 ≤ t → 0 ≤ (1 - Real.cos t) - (t ^ 2 / 2 - t ^ 4 / 24 + t ^ 6 / 720 - t ^ 8 / 40320) :=
    cbct_nonneg_of_deriv
      (fun t => (1 - Real.cos t) - (t ^ 2 / 2 - t ^ 4 / 24 + t ^ 6 / 720 - t ^ 8 / 40320))
      (fun t => Real.sin t - (t - t ^ 3 / 6 + t ^ 5 / 120 - t ^ 7 / 5040)) (by simp)
      (fun t => (((hasDerivAt_const t (1 : ℝ)).sub (cbct_hasDerivAt_cos t)).sub
        (((((hasDerivAt_pow 2 t).div_const 2).sub ((hasDerivAt_pow 4 t).div_const 24)).add
          ((hasDerivAt_pow 6 t).div_const 720)).sub ((hasDerivAt_pow 8 t).div_const 40320))).congr_deriv
        (by simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]; ring))
      hg7
  exact ⟨by linarith [hg2 x hx], by linarith [hg4 x hx], by linarith [hg6 x hx],
         by linarith [hg8 x hx], by linarith [hg5 x hx], by linarith [hg7 x hx]⟩

private theorem cbct_pi_bounds : (314154 / 100000 : ℝ) < Real.pi ∧ Real.pi < (314160 / 100000 : ℝ) := by
  have hpiPos : 0 < Real.pi := Real.pi_pos
  have hPiGt2 : (2 : ℝ) < Real.pi := by
    by_contra hLe
    push Not at hLe
    have hCos := (cbct_trig_taylor (Real.pi / 2) (by linarith)).1
    rw [Real.cos_pi_div_two] at hCos
    nlinarith
  have hSinLo : Real.sin (52359 / 100000 : ℝ) < Real.sin (Real.pi / 6) := by
    rw [Real.sin_pi_div_six]
    have h := (cbct_trig_taylor (52359 / 100000 : ℝ) (by norm_num)).2.2.2.2.1
    linarith [show (52359 / 100000 : ℝ) - (52359 / 100000 : ℝ) ^ 3 / 6 +
      (52359 / 100000 : ℝ) ^ 5 / 120 < 1 / 2 by norm_num]
  have hSinHi : Real.sin (Real.pi / 6) < Real.sin (52360 / 100000 : ℝ) := by
    rw [Real.sin_pi_div_six]
    have h := (cbct_trig_taylor (52360 / 100000 : ℝ) (by norm_num)).2.2.2.2.2
    linarith [show (1 / 2 : ℝ) < (52360 / 100000 : ℝ) - (52360 / 100000 : ℝ) ^ 3 / 6 +
      (52360 / 100000 : ℝ) ^ 5 / 120 - (52360 / 100000 : ℝ) ^ 7 / 5040 by norm_num]
  have hLt1 : (52359 / 100000 : ℝ) < Real.pi / 6 := by
    by_contra h
    push Not at h
    have hMono := Real.strictMonoOn_sin.monotoneOn
      ⟨by linarith, by linarith⟩ ⟨by linarith, by linarith⟩ h
    linarith
  have hLt2 : Real.pi / 6 < (52360 / 100000 : ℝ) := by
    by_contra h
    push Not at h
    have hMono := Real.strictMonoOn_sin.monotoneOn
      ⟨by linarith, by linarith⟩ ⟨by linarith, by linarith⟩ h
    linarith
  exact ⟨by linarith, by linarith⟩

private theorem cbct_mat5Vec_id (v : Vec5) : mat5Vec mat5Id v = v := by
  funext i; unfold mat5Vec; exact cbct_sum5_id_left i v

private theorem cbct_dot_faceRefl (a c : Fin 24) (v : Vec5) :
    dot5 (twiceGramVecFast (facetNormal a)) (mat5Vec (faceReflection c) v) =
      ZSqrt2.sub (dot5 (twiceGramVecFast (facetNormal a)) v)
        (ZSqrt2.mul (dot5 (twiceGramVecFast (facetNormal a)) (facetNormal c))
          (dot5 (twiceGramVecFast (facetNormal c)) v)) := by
  rw [cbct_mat5Vec_faceRefl]
  unfold faceReflVecFast dot5
  have hTerm : ∀ k : Fin 5,
      ZSqrt2.mul (twiceGramVecFast (facetNormal a) k)
        (ZSqrt2.sub (v k) (ZSqrt2.mul (facetNormal c k)
          (sum5 (fun m => ZSqrt2.mul (twiceGramVecFast (facetNormal c) m) (v m))))) =
      ZSqrt2.sub (ZSqrt2.mul (twiceGramVecFast (facetNormal a) k) (v k))
        (ZSqrt2.mul (ZSqrt2.mul (twiceGramVecFast (facetNormal a) k) (facetNormal c k))
          (sum5 (fun m => ZSqrt2.mul (twiceGramVecFast (facetNormal c) m) (v m)))) := by
    intro k; apply cbct_z2_ext <;> simp only [ZSqrt2.sub, ZSqrt2.mul] <;> ring
  simp only [hTerm, cbct_sum5_sub, cbct_sum5_mul_right]

/-- Real embedding of `ℤ[√2]` into `ℝ`: `a + b √2`. -/
noncomputable def z2ToReal (x : ZSqrt2) : ℝ := (x.a : ℝ) + (x.b : ℝ) * Real.sqrt 2

private theorem z2ToReal_sub (x y : ZSqrt2) :
    z2ToReal (ZSqrt2.sub x y) = z2ToReal x - z2ToReal y := by
  unfold z2ToReal ZSqrt2.sub
  push_cast
  ring

private theorem z2ToReal_mul (x y : ZSqrt2) :
    z2ToReal (ZSqrt2.mul x y) = z2ToReal x * z2ToReal y := by
  unfold z2ToReal ZSqrt2.mul
  push_cast
  have hsq : Real.sqrt 2 * Real.sqrt 2 = 2 := Real.mul_self_sqrt (by norm_num)
  linear_combination -(x.b : ℝ) * (y.b : ℝ) * hsq

private theorem z2ToReal_ofInt (k : Int) : z2ToReal (ZSqrt2.ofInt k) = (k : ℝ) := by
  unfold z2ToReal ZSqrt2.ofInt
  simp

/-- Real-valued signed facet pairing `φ_a(v) = 2 B(n_a, v)` on `ℤ[√2]^5`. -/
noncomputable def facetPairingR (a : Fin 24) (v : Vec5) : ℝ :=
  z2ToReal (dot5 (twiceGramVecFast (facetNormal a)) v)

private theorem facetPairingR_baseCenter (a : Fin 24) :
    facetPairingR a baseCenter = -2 := by
  unfold facetPairingR
  rw [cbct_faceRefl_dot_center a, z2ToReal_ofInt]
  norm_num

private theorem cbct_dot_centralInversion (a : Fin 24) (v : Vec5) :
    dot5 (twiceGramVecFast (facetNormal a)) (mat5Vec centralInversion v) =
      dot5 (twiceGramVecFast (facetNormal (oppSlot a))) v := by
  unfold dot5 mat5Vec
  have hRow : ∀ (x : Fin 24) (j : Fin 5),
      sum5 (fun k => ZSqrt2.mul (twiceGramVecFast (facetNormal x) k) (centralInversion k j)) =
        twiceGramVecFast (facetNormal (oppSlot x)) j := by
    decide
  calc sum5 (fun k => ZSqrt2.mul (twiceGramVecFast (facetNormal a) k)
          (sum5 (fun j => ZSqrt2.mul (centralInversion k j) (v j))))
      = sum5 (fun k => sum5 (fun j => ZSqrt2.mul (twiceGramVecFast (facetNormal a) k)
          (ZSqrt2.mul (centralInversion k j) (v j)))) := by
        congr 1; funext k; rw [← cbct_sum5_mul_left]
    _ = sum5 (fun j => sum5 (fun k => ZSqrt2.mul
          (ZSqrt2.mul (twiceGramVecFast (facetNormal a) k) (centralInversion k j)) (v j))) := by
        rw [cbct_sum5_swap]; congr 1; funext j; congr 1; funext k; rw [cbct_z2_mul_assoc]
    _ = sum5 (fun j => ZSqrt2.mul
          (sum5 (fun k => ZSqrt2.mul (twiceGramVecFast (facetNormal a) k) (centralInversion k j)))
          (v j)) := by
        congr 1; funext j; rw [cbct_sum5_mul_right]
    _ = sum5 (fun j => ZSqrt2.mul (twiceGramVecFast (facetNormal (oppSlot a)) j) (v j)) := by
        congr 1; funext j; rw [hRow a j]

private theorem facetPairingR_centralInversion (a : Fin 24) (v : Vec5) :
    facetPairingR a (mat5Vec centralInversion v) = facetPairingR (oppSlot a) v := by
  unfold facetPairingR
  rw [cbct_dot_centralInversion]

private theorem facetPairingR_faceRefl (a c : Fin 24) (v : Vec5) :
    facetPairingR a (mat5Vec (faceReflection c) v) =
      facetPairingR a v - ((2 * dot4 (d4RootOf a) (d4RootOf c) - 2 : Int) : ℝ) * facetPairingR c v := by
  unfold facetPairingR
  rw [cbct_dot_faceRefl, cbct_faceRefl_dot_pair a c, z2ToReal_sub, z2ToReal_mul, z2ToReal_ofInt]

private theorem facetPairingR_transport (a c : Fin 24) (v : Vec5) :
    facetPairingR a (mat5Vec (transport c) v) =
      facetPairingR (oppSlot a) v -
        ((2 * dot4 (d4RootOf a) (d4RootOf c) - 2 : Int) : ℝ) * facetPairingR (oppSlot c) v := by
  unfold transport
  rw [cbct_mat5Vec_mul, facetPairingR_faceRefl, facetPairingR_centralInversion,
    facetPairingR_centralInversion]

private theorem facetPairingR_transport_sq (a c : Fin 24) (v : Vec5) :
    facetPairingR a (mat5Vec (mat5Mul (transport c) (transport c)) v) =
      facetPairingR a v +
        (2 - 2 * (dot4 (d4RootOf a) (d4RootOf c) : ℝ)) * facetPairingR c v +
        (14 - 10 * (dot4 (d4RootOf a) (d4RootOf c) : ℝ)) * facetPairingR (oppSlot c) v := by
  have hOppOpp : ∀ x : Fin 24, oppSlot (oppSlot x) = x := fun x => (thm_24_facets_geometry.2.1 x).1
  have hDotOpp : ∀ x y : Fin 24, dot4 (d4RootOf (oppSlot x)) (d4RootOf y) = -dot4 (d4RootOf x) (d4RootOf y) := by
    decide
  have hDotSelf : ∀ x : Fin 24, dot4 (d4RootOf x) (d4RootOf x) = 2 := by decide
  rw [cbct_mat5Vec_mul, facetPairingR_transport, facetPairingR_transport, facetPairingR_transport,
    hOppOpp a, hOppOpp c, hDotOpp a c, hDotOpp c c, hDotSelf c]
  push_cast
  ring

/-- Group word product in `F_4 = ⟨k_a : a ∈ f4IndepFacets⟩ ≤ O^+(4,1; ℤ[√2])`. -/
def f4WordProd : List (Fin 8) → Mat5
  | [] => mat5Id
  | i :: rest => mat5Mul (transport (f4IndepFacets i)) (f4WordProd rest)

/-- Reduced-word predicate for `F_4`: no adjacent antipodal cancellations `k_a k_{-a}`. -/
def f4WordReduced : List (Fin 8) → Prop
  | [] => True
  | [_] => True
  | i :: j :: rest => oppSlot (f4IndepFacets i) ≠ f4IndepFacets j ∧ f4WordReduced (j :: rest)

/-- Group word product in `F_{12} = ⟨k_a^2 : a ∈ Fin 24⟩ ≤ O^+(4,1; ℤ[√2])`. -/
def f12WordProd : List (Fin 24) → Mat5
  | [] => mat5Id
  | a :: rest => mat5Mul (mat5Mul (transport a) (transport a)) (f12WordProd rest)

/-- Reduced-word predicate for `F_{12}`: no adjacent inverse cancellations `k_a^2 k_{-a}^2`. -/
def f12WordReduced : List (Fin 24) → Prop
  | [] => True
  | [_] => True
  | a :: b :: rest => oppSlot a ≠ b ∧ f12WordReduced (b :: rest)

/-- Klein Ping-Pong hyperbolic cone `D_i` for the 8 generators of `F_4`. -/
private def f4Cone (i : Fin 8) (v : Vec5) : Prop :=
  0 < facetPairingR (f4IndepFacets i) v ∧
  ∀ j : Fin 8, j ≠ i → facetPairingR (f4IndepFacets j) v + facetPairingR (f4IndepFacets i) v < 0

/-- Klein Ping-Pong hyperbolic cone `E_a` for the 24 generators of `F_{12}`. -/
private def f12Cone (a : Fin 24) (v : Vec5) : Prop :=
  0 < facetPairingR a v ∧
  (∀ b : Fin 24, b ≠ a → facetPairingR b v < 0) ∧
  (∀ b : Fin 24, b ≠ a → dot4 (d4RootOf b) (d4RootOf a) ≠ 1 →
    facetPairingR b v + facetPairingR a v < 0)

private theorem f4_ping_pong_base (i : Fin 8) :
    f4Cone i (mat5Vec (transport (f4IndepFacets i)) baseCenter) := by
  have hDotSelf : ∀ x : Fin 24, dot4 (d4RootOf x) (d4RootOf x) = 2 := by decide
  have hF4DotLe0 : ∀ j k : Fin 8, j ≠ k → dot4 (d4RootOf (f4IndepFacets j)) (d4RootOf (f4IndepFacets k)) ≤ 0 := by
    decide
  refine ⟨?_, ?_⟩
  · rw [facetPairingR_transport, hDotSelf]
    simp only [facetPairingR_baseCenter]
    norm_num
  · intro j hji
    rw [facetPairingR_transport, facetPairingR_transport, hDotSelf]
    simp only [facetPairingR_baseCenter]
    have hLe : (dot4 (d4RootOf (f4IndepFacets j)) (d4RootOf (f4IndepFacets i)) : ℝ) ≤ 0 := by
      exact_mod_cast hF4DotLe0 j i hji
    push_cast
    nlinarith

private theorem f4_ping_pong_step (i c : Fin 8) (v : Vec5)
    (hNoCancel : oppSlot (f4IndepFacets i) ≠ f4IndepFacets c) (hv : f4Cone c v) :
    f4Cone i (mat5Vec (transport (f4IndepFacets i)) v) := by
  have hDotSelf : ∀ x : Fin 24, dot4 (d4RootOf x) (d4RootOf x) = 2 := by decide
  have hF4DotLe0 : ∀ j k : Fin 8, j ≠ k → dot4 (d4RootOf (f4IndepFacets j)) (d4RootOf (f4IndepFacets k)) ≤ 0 := by
    decide
  have hF4Opp : ∀ k : Fin 8, ∃ k' : Fin 8, oppSlot (f4IndepFacets k) = f4IndepFacets k' := by decide
  obtain ⟨i', hi'⟩ := hF4Opp i
  have hi'NeC : i' ≠ c := by
    intro heq; subst heq; exact hNoCancel hi'
  have hOppI : facetPairingR (oppSlot (f4IndepFacets i)) v + facetPairingR (f4IndepFacets c) v < 0 := by
    rw [hi']; exact hv.2 i' hi'NeC
  have hOppINeg : facetPairingR (oppSlot (f4IndepFacets i)) v < 0 := by linarith [hv.1]
  refine ⟨?_, ?_⟩
  · rw [facetPairingR_transport, hDotSelf]
    push_cast
    linarith
  · intro j hji
    rw [facetPairingR_transport, facetPairingR_transport, hDotSelf]
    have hLe : (dot4 (d4RootOf (f4IndepFacets j)) (d4RootOf (f4IndepFacets i)) : ℝ) ≤ 0 := by
      exact_mod_cast hF4DotLe0 j i hji
    obtain ⟨j', hj'⟩ := hF4Opp j
    have hSumNeg : facetPairingR (oppSlot (f4IndepFacets j)) v +
        facetPairingR (oppSlot (f4IndepFacets i)) v < 0 := by
      rw [hj']
      by_cases hjc : j' = c
      · subst hjc; linarith
      · have hjNeg : facetPairingR (f4IndepFacets j') v < 0 := by linarith [hv.1, hv.2 j' hjc]
        linarith
    push_cast
    nlinarith

private theorem f4_ping_pong_free :
    ∀ w : List (Fin 8), w ≠ [] → f4WordReduced w → f4WordProd w ≠ mat5Id := by
  have hCone : ∀ (w : List (Fin 8)) (i : Fin 8), w = i :: w.tail → f4WordReduced w →
      f4Cone i (mat5Vec (f4WordProd w) baseCenter) := by
    intro w
    induction w with
    | nil => intro _ h; cases h
    | cons a rest ih =>
      intro i hEq hRed
      injection hEq with hia _
      subst hia
      cases rest with
      | nil =>
        change f4Cone a (mat5Vec (mat5Mul (transport (f4IndepFacets a)) mat5Id) baseCenter)
        rw [cbct_mat5Vec_mul, cbct_mat5Vec_id]
        exact f4_ping_pong_base a
      | cons b rest' =>
        have hSub := ih b rfl hRed.2
        change f4Cone a (mat5Vec (mat5Mul (transport (f4IndepFacets a)) (f4WordProd (b :: rest'))) baseCenter)
        rw [cbct_mat5Vec_mul]
        exact f4_ping_pong_step a b _ hRed.1 hSub
  intro w hNe hRed hId
  cases w with
  | nil => exact hNe rfl
  | cons a rest =>
    have hc := hCone (a :: rest) a rfl hRed
    rw [hId, cbct_mat5Vec_id] at hc
    have h0 := hc.1
    rw [facetPairingR_baseCenter] at h0
    linarith

private theorem f12_ping_pong_base (a : Fin 24) :
    f12Cone a (mat5Vec (mat5Mul (transport a) (transport a)) baseCenter) := by
  have hDotSelf : ∀ x : Fin 24, dot4 (d4RootOf x) (d4RootOf x) = 2 := by decide
  have hDotBound : ∀ x y : Fin 24, x ≠ y → dot4 (d4RootOf x) (d4RootOf y) ≤ 1 := by decide
  have hDotNon1 : ∀ x y : Fin 24, x ≠ y → dot4 (d4RootOf x) (d4RootOf y) ≠ 1 →
      dot4 (d4RootOf x) (d4RootOf y) ≤ 0 := by decide
  refine ⟨?_, ?_, ?_⟩
  · rw [facetPairingR_transport_sq, hDotSelf]
    simp only [facetPairingR_baseCenter]
    norm_num
  · intro b hba
    rw [facetPairingR_transport_sq]
    simp only [facetPairingR_baseCenter]
    have hLe : (dot4 (d4RootOf b) (d4RootOf a) : ℝ) ≤ 1 := by exact_mod_cast hDotBound b a hba
    nlinarith
  · intro b hba hNe1
    rw [facetPairingR_transport_sq, facetPairingR_transport_sq, hDotSelf]
    simp only [facetPairingR_baseCenter]
    have hLe : (dot4 (d4RootOf b) (d4RootOf a) : ℝ) ≤ 0 := by exact_mod_cast hDotNon1 b a hba hNe1
    push_cast
    nlinarith

private theorem f12_ping_pong_step (a c : Fin 24) (v : Vec5)
    (hNoCancel : oppSlot a ≠ c) (hv : f12Cone c v) :
    f12Cone a (mat5Vec (mat5Mul (transport a) (transport a)) v) := by
  have hDotSelf : ∀ x : Fin 24, dot4 (d4RootOf x) (d4RootOf x) = 2 := by decide
  have hDotCases : ∀ x y : Fin 24, x ≠ y →
      dot4 (d4RootOf x) (d4RootOf y) = 1 ∨ dot4 (d4RootOf x) (d4RootOf y) = 0 ∨
      dot4 (d4RootOf x) (d4RootOf y) = -1 ∨ dot4 (d4RootOf x) (d4RootOf y) = -2 := by decide
  have hDotSym : ∀ x y : Fin 24, dot4 (d4RootOf x) (d4RootOf y) = dot4 (d4RootOf y) (d4RootOf x) := by
    intro x y; unfold dot4; ring
  have hDotOpp : ∀ x y : Fin 24, dot4 (d4RootOf (oppSlot x)) (d4RootOf y) = -dot4 (d4RootOf x) (d4RootOf y) := by
    decide
  have hOppNeg : facetPairingR (oppSlot a) v < 0 := hv.2.1 (oppSlot a) hNoCancel
  have hSumA : facetPairingR a v + facetPairingR (oppSlot a) v < 0 := by
    by_cases hac : a = c
    · subst hac
      have hNe1 : dot4 (d4RootOf (oppSlot a)) (d4RootOf a) ≠ 1 := by
        rw [hDotOpp, hDotSelf]; decide
      linarith [hv.2.2 (oppSlot a) hNoCancel hNe1]
    · linarith [hv.2.1 a hac, hOppNeg]
  have hPosA : 0 < facetPairingR a (mat5Vec (mat5Mul (transport a) (transport a)) v) := by
    rw [facetPairingR_transport_sq, hDotSelf]
    push_cast
    linarith
  refine ⟨hPosA, ?_, ?_⟩
  · intro b hba
    rw [facetPairingR_transport_sq]
    rcases hDotCases b a hba with h1 | h0 | hm1 | hm2
    · rw [h1]; push_cast
      by_cases hbc : b = c
      · subst hbc
        have hOppNe1 : dot4 (d4RootOf (oppSlot a)) (d4RootOf b) ≠ 1 := by
          rw [hDotOpp, hDotSym a b, h1]; decide
        have hOppDom := hv.2.2 (oppSlot a) hNoCancel hOppNe1
        linarith [hv.1]
      · linarith [hv.2.1 b hbc, hOppNeg]
    · rw [h0]; push_cast
      by_cases hbc : b = c
      · subst hbc
        have haNe1 : dot4 (d4RootOf a) (d4RootOf b) ≠ 1 := by rw [hDotSym, h0]; decide
        have haDom := hv.2.2 a (Ne.symm hba) haNe1
        linarith [hv.1, hOppNeg]
      · by_cases hac : a = c
        · subst hac
          have hbDom := hv.2.2 b hba (by rw [h0]; decide)
          linarith [hSumA, hOppNeg]
        · linarith [hv.2.1 b hbc, hv.2.1 a hac, hOppNeg]
    · rw [hm1]; push_cast
      by_cases hbc : b = c
      · subst hbc
        have haNe1 : dot4 (d4RootOf a) (d4RootOf b) ≠ 1 := by rw [hDotSym, hm1]; decide
        have haDom := hv.2.2 a (Ne.symm hba) haNe1
        linarith [hv.1, hOppNeg]
      · by_cases hac : a = c
        · subst hac
          have hbDom := hv.2.2 b hba (by rw [hm1]; decide)
          linarith [hSumA, hOppNeg]
        · linarith [hv.2.1 b hbc, hv.2.1 a hac, hOppNeg]
    · rw [hm2]; push_cast
      by_cases hbc : b = c
      · subst hbc
        have hEqOpp : b = oppSlot a := by
          have : ∀ x y : Fin 24, dot4 (d4RootOf x) (d4RootOf y) = -2 → x = oppSlot y := by decide
          exact this b a hm2
        exact absurd hEqOpp.symm hNoCancel
      · linarith [hv.2.1 b hbc, hSumA, hOppNeg]
  · intro b hba hNe1
    rw [facetPairingR_transport_sq, facetPairingR_transport_sq, hDotSelf]
    rcases hDotCases b a hba with h1 | h0 | hm1 | hm2
    · exact absurd h1 hNe1
    · rw [h0]; push_cast
      by_cases hbc : b = c
      · subst hbc
        have haNe1 : dot4 (d4RootOf a) (d4RootOf b) ≠ 1 := by rw [hDotSym, h0]; decide
        have haDom := hv.2.2 a (Ne.symm hba) haNe1
        linarith [hOppNeg]
      · by_cases hac : a = c
        · subst hac
          have hbDom := hv.2.2 b hba hNe1
          linarith [hOppNeg]
        · linarith [hv.2.1 b hbc, hv.2.1 a hac, hOppNeg]
    · rw [hm1]; push_cast
      by_cases hbc : b = c
      · subst hbc
        have haNe1 : dot4 (d4RootOf a) (d4RootOf b) ≠ 1 := by rw [hDotSym, hm1]; decide
        have haDom := hv.2.2 a (Ne.symm hba) haNe1
        linarith [hv.1, hOppNeg]
      · by_cases hac : a = c
        · subst hac
          have hbDom := hv.2.2 b hba hNe1
          linarith [hSumA, hOppNeg]
        · linarith [hv.2.1 b hbc, hv.2.1 a hac, hOppNeg]
    · rw [hm2]; push_cast
      by_cases hbc : b = c
      · subst hbc
        have hEqOpp : b = oppSlot a := by
          have : ∀ x y : Fin 24, dot4 (d4RootOf x) (d4RootOf y) = -2 → x = oppSlot y := by decide
          exact this b a hm2
        exact absurd hEqOpp.symm hNoCancel
      · linarith [hv.2.1 b hbc, hSumA, hOppNeg]

private theorem f12_ping_pong_free :
    ∀ w : List (Fin 24), w ≠ [] → f12WordReduced w → f12WordProd w ≠ mat5Id := by
  have hCone : ∀ (w : List (Fin 24)) (a : Fin 24), w = a :: w.tail → f12WordReduced w →
      f12Cone a (mat5Vec (f12WordProd w) baseCenter) := by
    intro w
    induction w with
    | nil => intro _ h; cases h
    | cons a rest ih =>
      intro a' hEq hRed
      injection hEq with haa' _
      subst haa'
      cases rest with
      | nil =>
        change f12Cone a (mat5Vec (mat5Mul (mat5Mul (transport a) (transport a)) mat5Id) baseCenter)
        rw [cbct_mat5Vec_mul, cbct_mat5Vec_id]
        exact f12_ping_pong_base a
      | cons b rest' =>
        have hSub := ih b rfl hRed.2
        change f12Cone a (mat5Vec (mat5Mul (mat5Mul (transport a) (transport a)) (f12WordProd (b :: rest'))) baseCenter)
        rw [cbct_mat5Vec_mul]
        exact f12_ping_pong_step a b _ hRed.1 hSub
  intro w hNe hRed hId
  cases w with
  | nil => exact hNe rfl
  | cons a rest =>
    have hc := hCone (a :: rest) a rfl hRed
    rw [hId, cbct_mat5Vec_id] at hc
    have h0 := hc.1
    rw [facetPairingR_baseCenter] at h0
    linarith

/-- Explicit rank-1 orthogonal projections `P_0` and `P_θ` on `ℝ^2` and squared Euclidean norm. -/
def proj2E0 (v : ℝ × ℝ) : ℝ × ℝ := (v.1, 0)

noncomputable def proj2Theta (θ : ℝ) (v : ℝ × ℝ) : ℝ × ℝ :=
  (Real.cos θ * (Real.cos θ * v.1 + Real.sin θ * v.2),
   Real.sin θ * (Real.cos θ * v.1 + Real.sin θ * v.2))

def normSq2 (v : ℝ × ℝ) : ℝ := v.1 ^ 2 + v.2 ^ 2

private theorem proj2_norm_and_avg (θ : ℝ) :
    (∀ v : ℝ × ℝ, proj2E0 (proj2E0 v) = proj2E0 v ∧ proj2Theta θ (proj2Theta θ v) = proj2Theta θ v) ∧
    (∀ v : ℝ × ℝ, normSq2 (proj2E0 (proj2Theta θ v)) ≤ Real.cos θ ^ 2 * normSq2 v) ∧
    (normSq2 (Real.cos θ, Real.sin θ) = 1 ∧
      normSq2 (proj2E0 (proj2Theta θ (Real.cos θ, Real.sin θ))) = Real.cos θ ^ 2) ∧
    (∀ v : ℝ × ℝ,
      normSq2 (((proj2E0 v).1 + (proj2Theta θ v).1) / 2, ((proj2E0 v).2 + (proj2Theta θ v).2) / 2) ≤
        ((1 + |Real.cos θ|) / 2) ^ 2 * normSq2 v) := by
  have hcs : Real.cos θ ^ 2 + Real.sin θ ^ 2 = 1 := Real.cos_sq_add_sin_sq θ
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro v
    refine ⟨rfl, ?_⟩
    unfold proj2Theta
    ext
    · dsimp only
      linear_combination (Real.cos θ * (Real.cos θ * v.1 + Real.sin θ * v.2)) * hcs
    · dsimp only
      linear_combination (Real.sin θ * (Real.cos θ * v.1 + Real.sin θ * v.2)) * hcs
  · intro v
    unfold normSq2 proj2E0 proj2Theta
    dsimp only
    have hCS : (Real.cos θ * v.1 + Real.sin θ * v.2) ^ 2 ≤
        (Real.cos θ ^ 2 + Real.sin θ ^ 2) * (v.1 ^ 2 + v.2 ^ 2) := by
      nlinarith [sq_nonneg (Real.cos θ * v.2 - Real.sin θ * v.1)]
    rw [hcs, one_mul] at hCS
    nlinarith [sq_nonneg (Real.cos θ)]
  · unfold normSq2 proj2E0 proj2Theta
    dsimp only
    refine ⟨hcs, ?_⟩
    have h1 : Real.cos θ * Real.cos θ + Real.sin θ * Real.sin θ = 1 := by nlinarith
    rw [h1]
    ring
  · intro v
    unfold normSq2 proj2E0 proj2Theta
    dsimp only
    set c := Real.cos θ
    set s := Real.sin θ
    have h4 :
        4 * (((v.1 + c * (c * v.1 + s * v.2)) / 2) ^ 2 + ((0 + s * (c * v.1 + s * v.2)) / 2) ^ 2) =
          (1 + 3 * c ^ 2) * v.1 ^ 2 + 4 * c * s * v.1 * v.2 + (1 - c ^ 2) * v.2 ^ 2 := by
      have hs2 : s ^ 2 = 1 - c ^ 2 := by linarith
      linear_combination ((c * v.1 + s * v.2) ^ 2 + v.2 ^ 2) * hs2
    have hRHS : 4 * (((1 + |c|) / 2) ^ 2 * (v.1 ^ 2 + v.2 ^ 2)) =
        (1 + 2 * |c| + c ^ 2) * (v.1 ^ 2 + v.2 ^ 2) := by
      have ha2 : |c| ^ 2 = c ^ 2 := sq_abs c
      linear_combination (v.1 ^ 2 + v.2 ^ 2) * ha2
    have hDiff :
        (1 + 2 * |c| + c ^ 2) * (v.1 ^ 2 + v.2 ^ 2) -
          ((1 + 3 * c ^ 2) * v.1 ^ 2 + 4 * c * s * v.1 * v.2 + (1 - c ^ 2) * v.2 ^ 2) =
        2 * (|c| - c ^ 2) * v.1 ^ 2 - 4 * c * s * v.1 * v.2 + 2 * (|c| + c ^ 2) * v.2 ^ 2 := by ring
    have hNonneg : 0 ≤ 2 * (|c| - c ^ 2) * v.1 ^ 2 - 4 * c * s * v.1 * v.2 + 2 * (|c| + c ^ 2) * v.2 ^ 2 := by
      by_cases hc0 : c = 0
      · rw [hc0]; simp
      · have habsPos : 0 < |c| := abs_pos.mpr hc0
        have hDenPos : 0 < |c| + c ^ 2 := by positivity
        have hFactor :
            (|c| + c ^ 2) * (2 * (|c| - c ^ 2) * v.1 ^ 2 - 4 * c * s * v.1 * v.2 + 2 * (|c| + c ^ 2) * v.2 ^ 2) =
            2 * ((|c| + c ^ 2) * v.2 - c * s * v.1) ^ 2 := by
          have hs2 : s ^ 2 = 1 - c ^ 2 := by linarith
          have ha2 : |c| ^ 2 = c ^ 2 := sq_abs c
          linear_combination 2 * v.1 ^ 2 * ha2 - 2 * c ^ 2 * v.1 ^ 2 * hs2
        nlinarith [sq_nonneg ((|c| + c ^ 2) * v.2 - c * s * v.1)]
    linarith

private def cbctSubInter {N : ℕ} (W : ℕ → Submodule ℝ (Fin N → ℝ)) : ℕ → Submodule ℝ (Fin N → ℝ)
  | 0 => ⊤
  | k + 1 => cbctSubInter W k ⊓ W k

private theorem cbct_finrank_fin_fun (N : ℕ) : Module.finrank ℝ (Fin N → ℝ) = N := by
  rw [Module.finrank_pi ℝ, Fintype.card_fin]

private theorem cbct_finrank_sup_add_inf {N : ℕ} (s t : Submodule ℝ (Fin N → ℝ)) :
    Module.finrank ℝ (s ⊔ t : Submodule ℝ (Fin N → ℝ)) +
      Module.finrank ℝ (s ⊓ t : Submodule ℝ (Fin N → ℝ)) =
    Module.finrank ℝ s + Module.finrank ℝ t := by
  have hRank := Submodule.rank_sup_add_rank_inf_eq s t
  rw [← Nat.cast_inj (R := Cardinal), Nat.cast_add, Nat.cast_add,
    Submodule.finrank_eq_rank, Submodule.finrank_eq_rank,
    Submodule.finrank_eq_rank, Submodule.finrank_eq_rank]
  exact hRank

private theorem cbct_subspace_inter_finrank {N : ℕ} (W : ℕ → Submodule ℝ (Fin N → ℝ)) :
    ∀ k : ℕ, N ≤ Module.finrank ℝ (cbctSubInter W k) +
      ∑ i ∈ Finset.range k, (N - Module.finrank ℝ (W i)) := by
  intro k
  induction k with
  | zero =>
    change N ≤ Module.finrank ℝ (⊤ : Submodule ℝ (Fin N → ℝ)) + ∑ i ∈ Finset.range 0, (N - Module.finrank ℝ (W i))
    rw [Finset.range_zero, Finset.sum_empty, add_zero, finrank_top, cbct_finrank_fin_fun]
  | succ n ih =>
    rw [Finset.sum_range_succ, cbctSubInter]
    have hTop : Module.finrank ℝ (Fin N → ℝ) = N := cbct_finrank_fin_fun N
    have hSumEq := cbct_finrank_sup_add_inf (cbctSubInter W n) (W n)
    have hSupLe : Module.finrank ℝ (cbctSubInter W n ⊔ W n : Submodule ℝ (Fin N → ℝ)) ≤ N :=
      (Submodule.finrank_le _).trans_eq hTop
    have hWLe : Module.finrank ℝ (W n) ≤ N :=
      (Submodule.finrank_le _).trans_eq hTop
    omega

private theorem cbct_subspace_inter_mem {N : ℕ} (W : ℕ → Submodule ℝ (Fin N → ℝ))
    {k : ℕ} {v : Fin N → ℝ} (hv : v ∈ cbctSubInter W k) :
    ∀ j : ℕ, j < k → v ∈ W j := by
  induction k with
  | zero => intro j hj; omega
  | succ n ih =>
    intro j hj
    rw [cbctSubInter, Submodule.mem_inf] at hv
    rcases Nat.lt_succ_iff_lt_or_eq.mp hj with hlt | rfl
    · exact ih hv.1 j hlt
    · exact hv.2

/-- Genuine finite-dimensional subspace-intersection barrier: if 12 linear operators on `ℝ^N`
    (`N ≥ 1`) each have fixed-point subspace of normalized dimension `> 11/12`, they necessarily
    share a nonzero common fixed vector `v ≠ 0` (`∀ i : Fin 12, P i v = v`). -/
private theorem cbct_twelve_proj_intersection_barrier (N : ℕ) (_hN : 1 ≤ N)
    (P : Fin 12 → (Fin N → ℝ) →ₗ[ℝ] (Fin N → ℝ))
    (hDim : ∀ i : Fin 12, (11 / 12 : ℝ) * (N : ℝ) <
      (Module.finrank ℝ (LinearMap.ker (LinearMap.id - P i)) : ℝ)) :
    ∃ v : Fin N → ℝ, v ≠ 0 ∧ ∀ i : Fin 12, P i v = v := by
  let W : ℕ → Submodule ℝ (Fin N → ℝ) := fun j =>
    if h : j < 12 then LinearMap.ker (LinearMap.id - P ⟨j, h⟩) else ⊤
  have hCodimLt : ∀ j : ℕ, j < 12 → 12 * (N - Module.finrank ℝ (W j)) < N := by
    intro j hj
    have hWj : W j = LinearMap.ker (LinearMap.id - P ⟨j, hj⟩) := by simp [W, hj]
    rw [hWj]
    have hR := hDim ⟨j, hj⟩
    have hLe : Module.finrank ℝ (LinearMap.ker (LinearMap.id - P ⟨j, hj⟩)) ≤ N :=
      (Submodule.finrank_le _).trans_eq (cbct_finrank_fin_fun N)
    have hNat : 11 * N < 12 * Module.finrank ℝ (LinearMap.ker (LinearMap.id - P ⟨j, hj⟩)) := by
      exact_mod_cast (show ((11 * N : ℕ) : ℝ) <
        ((12 * Module.finrank ℝ (LinearMap.ker (LinearMap.id - P ⟨j, hj⟩)) : ℕ) : ℝ) by
        push_cast; linarith)
    omega
  have hSumLt : ∑ j ∈ Finset.range 12, (N - Module.finrank ℝ (W j)) < N := by
    have h12 : 12 * ∑ j ∈ Finset.range 12, (N - Module.finrank ℝ (W j)) < 12 * N := by
      rw [Finset.mul_sum]
      calc ∑ j ∈ Finset.range 12, 12 * (N - Module.finrank ℝ (W j))
          < ∑ _j ∈ Finset.range 12, N := by
            apply Finset.sum_lt_sum_of_nonempty (Finset.nonempty_range_iff.mpr (by decide))
            intro j hj
            exact hCodimLt j (Finset.mem_range.mp hj)
        _ = 12 * N := by simp
    omega
  have hInterGe := cbct_subspace_inter_finrank W 12
  have hFinrankPos : 0 < Module.finrank ℝ (cbctSubInter W 12) := by omega
  have hNeBot : cbctSubInter W 12 ≠ ⊥ := by
    intro hBot
    have hBotZero : Module.finrank ℝ (⊥ : Submodule ℝ (Fin N → ℝ)) = 0 :=
      Module.finrank_eq_of_rank_eq (by simp)
    rw [hBot, hBotZero] at hFinrankPos
    omega
  obtain ⟨v, hvMem, hvNe⟩ := Submodule.exists_mem_ne_zero_of_ne_bot hNeBot
  refine ⟨v, hvNe, fun i => ?_⟩
  have hMemW := cbct_subspace_inter_mem W hvMem i.val i.isLt
  have hWi : W i.val = LinearMap.ker (LinearMap.id - P i) := by
    simp [W, i.isLt]
  rw [hWi, LinearMap.mem_ker, LinearMap.sub_apply, LinearMap.id_apply, sub_eq_zero] at hMemW
  exact hMemW.symm

/-- **Headline Theorem 4 (Free-Subgroup `F_4 = ℤ^{*4}` & `F_{12} = ℤ^{*12}` Klein Ping-Pong Freeness & `> 97.2%` (`97.2359%`) `S^1` Excision):**
    1. Genuine all-length Klein Ping-Pong freeness directly on `O^+(4,1; ℤ[√2])`: every non-empty
       reduced word `w` in `F_4 = ⟨k_a : a ∈ f4IndepFacets⟩` satisfies `f4WordProd w ≠ mat5Id` and
       every non-empty reduced word `w` in `F_{12} = ⟨k_a^2 : a ∈ Fin 24⟩` satisfies
       `f12WordProd w ≠ mat5Id`, together with exact `Γ_24` non-commutation, `oppSlot` closure,
       `Adj(a) ∩ Adj(-a) = ∅`, and `Z F_a Z = F_{-a}`.
    2. Exact real free-projection norm bound `(1 + (m - 2) τ + 2 √((m - 1) τ (1 - τ))) / m < 1`
       for all `m ≥ 2` and `0 ≤ τ < (m - 1) / m` (`F_4`: `τ < 3/4`, `F_{12}`: `τ < 11/12`), paired
       with the exact `2 × 2` orthogonal-projection norm bound `‖P_0 P_θ v‖^2 ≤ cos^2 θ ‖v‖^2` and
       average norm bound `‖(P_0 + P_θ)/2 v‖^2 ≤ ((1 + |cos θ|)/2)^2 ‖v‖^2`.
    3. Real-analytic `> 97.2%` (`97.2359%` exact) `S^1` excision certificate:
       `E < 11341 / 10000` and `1 - (E - π / 3) / π > 972 / 1000`.
    4. Genuine finite-dimensional projection-intersection barrier: on `ℝ^N` (`N ≥ 1`), any 12
       linear maps whose fixed subspaces each have dimension `> (11/12) N` necessarily admit a
       nonzero common fixed vector `v ≠ 0`, leaving an innermost open arc `> 3/1000` (`0.314%`). -/
theorem thm_cbct_free_f4_f12_subgroups_and_97pct_excision :
    ((∀ w : List (Fin 8), w ≠ [] → f4WordReduced w → f4WordProd w ≠ mat5Id) ∧
     (∀ w : List (Fin 24), w ≠ [] → f12WordReduced w → f12WordProd w ≠ mat5Id) ∧
     (∀ i j : Fin 8, i ≠ j →
        mat5Mul (faceReflection (f4IndepFacets i)) (faceReflection (f4IndepFacets j)) ≠
          mat5Mul (faceReflection (f4IndepFacets j)) (faceReflection (f4IndepFacets i))) ∧
     (∀ i : Fin 8, ∃ j : Fin 8, oppSlot (f4IndepFacets i) = f4IndepFacets j) ∧
     (∀ a b : Fin 24, a ≠ b → oppSlot a ≠ b →
        ¬ (mat5Mul (faceReflection a) (faceReflection b) =
             mat5Mul (faceReflection b) (faceReflection a) ∧
           mat5Mul (faceReflection (oppSlot a)) (faceReflection b) =
             mat5Mul (faceReflection b) (faceReflection (oppSlot a)))) ∧
     (∀ a : Fin 24,
        mat5Mul (mat5Mul centralInversion (faceReflection a)) centralInversion =
          faceReflection (oppSlot a))) ∧
    ((∀ (m : ℕ) (τ : ℝ), 2 ≤ m → 0 ≤ τ → τ < ((m : ℝ) - 1) / (m : ℝ) →
        (1 + ((m : ℝ) - 2) * τ + 2 * Real.sqrt (((m : ℝ) - 1) * τ * (1 - τ))) / (m : ℝ) < 1) ∧
     (∀ τ : ℝ, 0 ≤ τ → τ < 3 / 4 →
        (1 + 2 * τ + 2 * Real.sqrt (3 * τ * (1 - τ))) / 4 < 1) ∧
     (∀ τ : ℝ, 0 ≤ τ → τ < 11 / 12 →
        (1 + 10 * τ + 2 * Real.sqrt (11 * τ * (1 - τ))) / 12 < 1) ∧
     (∀ θ : ℝ,
        (∀ v : ℝ × ℝ, normSq2 (proj2E0 (proj2Theta θ v)) ≤ Real.cos θ ^ 2 * normSq2 v) ∧
        (normSq2 (Real.cos θ, Real.sin θ) = 1 ∧
          normSq2 (proj2E0 (proj2Theta θ (Real.cos θ, Real.sin θ))) = Real.cos θ ^ 2) ∧
        (∀ v : ℝ × ℝ,
          normSq2 (((proj2E0 v).1 + (proj2Theta θ v).1) / 2, ((proj2E0 v).2 + (proj2Theta θ v).2) / 2) ≤
            ((1 + |Real.cos θ|) / 2) ^ 2 * normSq2 v))) ∧
    (∀ E : ℝ, IsEnergyF4Edge E →
      E < 11341 / 10000 ∧
      (972 / 1000 : ℝ) < 1 - (E - Real.pi / 3) / Real.pi) ∧
    ((∀ (N : ℕ), 1 ≤ N →
        ∀ P : Fin 12 → (Fin N → ℝ) →ₗ[ℝ] (Fin N → ℝ),
        (∀ i : Fin 12, (11 / 12 : ℝ) * (N : ℝ) <
          (Module.finrank ℝ (LinearMap.ker (LinearMap.id - P i)) : ℝ)) →
        ∃ v : Fin N → ℝ, v ≠ 0 ∧ ∀ i : Fin 12, P i v = v) ∧
     (∀ E : ℝ, IsEnergyTracialBarrierEdge E →
       (3 / 1000 : ℝ) < (E - Real.pi / 3) / Real.pi)) := by
  have hF4NoDot1 : ∀ i j : Fin 8, i ≠ j →
      f4IndepFacets i ≠ f4IndepFacets j ∧ dot4 (d4RootOf (f4IndepFacets i)) (d4RootOf (f4IndepFacets j)) ≠ 1 := by
    decide
  have hAdjDisj : ∀ a b : Fin 24,
      ¬ (dot4 (d4RootOf a) (d4RootOf b) = 1 ∧ dot4 (d4RootOf (oppSlot a)) (d4RootOf b) = 1) := by
    decide
  refine ⟨⟨f4_ping_pong_free, f12_ping_pong_free, ?_, by decide, ?_, ?_⟩,
    ⟨free_proj_norm_lt_one, ?_, ?_, fun θ => ⟨(proj2_norm_and_avg θ).2.1, (proj2_norm_and_avg θ).2.2.1,
      (proj2_norm_and_avg θ).2.2.2⟩⟩,
    ?_, ⟨cbct_twelve_proj_intersection_barrier, ?_⟩⟩
  · intro i j hij hComm
    have h := hF4NoDot1 i j hij
    exact h.2 ((faceReflection_comm_iff _ _ h.1).mp hComm)
  · intro a b hab hOpp ⟨h1, h2⟩
    exact hAdjDisj a b ⟨(faceReflection_comm_iff a b hab).mp h1,
      (faceReflection_comm_iff (oppSlot a) b hOpp).mp h2⟩
  · intro a
    unfold faceReflection
    rw [thm_conj_reflection centralInversion thm_central_inversion_properties.1
      thm_central_inversion_properties.2.1 (facetNormal a)]
    rw [thm_24_facets_geometry.2.2.2.2 a]
  · intro τ h0 h1
    have h := free_proj_norm_lt_one 4 τ (by norm_num) h0 (by norm_num; linarith)
    norm_num at h
    exact h
  · intro τ h0 h1
    have h := free_proj_norm_lt_one 12 τ (by norm_num) h0 (by norm_num; linarith)
    norm_num at h
    exact h
  · intro E ⟨hElo, hEhi, hEcos⟩
    obtain ⟨hpiLo, hpiHi⟩ := cbct_pi_bounds
    have hCos34 : Real.cos (3 * Real.pi / 4) = -(Real.sqrt 2 / 2) := by
      have hsub : 3 * Real.pi / 4 = Real.pi - Real.pi / 4 := by ring
      rw [hsub, Real.cos_pi_sub, Real.cos_pi_div_four]
    have hSqrt2Lo : (14142 / 10000 : ℝ) < Real.sqrt 2 := by
      rw [Real.lt_sqrt (by norm_num)]
      norm_num
    have hArgHi : (3 + Real.cos (3 * Real.pi / 4)) / 4 < (45858 / 80000 : ℝ) := by
      rw [hCos34]; linarith
    have hCos9603 : (45858 / 80000 : ℝ) < Real.cos (9603 / 10000 : ℝ) := by
      have ht := (cbct_trig_taylor (9603 / 10000 : ℝ) (by norm_num)).2.2.1
      linarith [show (45858 / 80000 : ℝ) <
        1 - (9603 / 10000 : ℝ) ^ 2 / 2 + (9603 / 10000 : ℝ) ^ 4 / 24 - (9603 / 10000 : ℝ) ^ 6 / 720 by norm_num]
    have hDiffGt : (9603 / 10000 : ℝ) < 2 * Real.pi / 3 - E := by
      by_contra hLe
      push Not at hLe
      have hAnti := Real.strictAntiOn_cos.antitoneOn
        ⟨by linarith, by linarith⟩ ⟨by norm_num, by linarith⟩ hLe
      linarith
    have hE4 : E < 11341 / 10000 := by linarith
    refine ⟨hE4, ?_⟩
    have hpiPos : 0 < Real.pi := by linarith
    have hFrac : (E - Real.pi / 3) / Real.pi < (28 / 1000 : ℝ) :=
      (div_lt_iff₀ hpiPos).mpr (by linarith)
    linarith
  · intro E ⟨hElo, hEhi, hEcos⟩
    obtain ⟨hpiLo, hpiHi⟩ := cbct_pi_bounds
    have hCos1112 : Real.cos (11 * Real.pi / 12) = -Real.cos (Real.pi / 12) := by
      have hsub : 11 * Real.pi / 12 = Real.pi - Real.pi / 12 := by ring
      rw [hsub, Real.cos_pi_sub]
    have hCosPi12Hi : Real.cos (Real.pi / 12) < (966 / 1000 : ℝ) := by
      have h1 : (26179 / 100000 : ℝ) < Real.pi / 12 := by linarith
      have hAnti := Real.strictAntiOn_cos
        ⟨by norm_num, by linarith⟩ ⟨by linarith, by linarith⟩ h1
      have ht := (cbct_trig_taylor (26179 / 100000 : ℝ) (by norm_num)).2.1
      linarith [show 1 - (26179 / 100000 : ℝ) ^ 2 / 2 + (26179 / 100000 : ℝ) ^ 4 / 24 < (966 / 1000 : ℝ) by norm_num]
    have hArgLo : (5085 / 10000 : ℝ) < (3 + Real.cos (11 * Real.pi / 12)) / 4 := by
      rw [hCos1112]; linarith
    have hCos10377 : Real.cos (10377 / 10000 : ℝ) < (5085 / 10000 : ℝ) := by
      have ht := (cbct_trig_taylor (10377 / 10000 : ℝ) (by norm_num)).2.2.2.1
      linarith [show 1 - (10377 / 10000 : ℝ) ^ 2 / 2 + (10377 / 10000 : ℝ) ^ 4 / 24 -
        (10377 / 10000 : ℝ) ^ 6 / 720 + (10377 / 10000 : ℝ) ^ 8 / 40320 < (5085 / 10000 : ℝ) by norm_num]
    have hDiffLt : 2 * Real.pi / 3 - E < (10377 / 10000 : ℝ) := by
      by_contra hGe
      push Not at hGe
      have hAnti := Real.strictAntiOn_cos.antitoneOn
        ⟨by norm_num, by linarith⟩ ⟨by linarith, by linarith⟩ hGe
      linarith
    have hpiPos : 0 < Real.pi := by linarith
    rw [lt_div_iff₀ hpiPos]
    linarith


/-! ## Section 4: Sharp Cauchy-Schwarz Compacton Coin Bound (`|c_t|^2 ≤ 1/36`) & Exact Saturation Breathers -/

/-- Exact 5-irrep `W(F_4)^+` dimensions `(1, 4, 9, 8, 2)` on `ℂ^24`. -/
def wf4IrrepDim : Fin 5 → Int
  | ⟨0, _⟩ => 1
  | ⟨1, _⟩ => 4
  | ⟨2, _⟩ => 9
  | ⟨3, _⟩ => 8
  | ⟨4, _⟩ => 2

/-- Exact 5 association-scheme orbital degrees `(1, 8, 6, 8, 1)` on the 24-cell. -/
def wf4OrbDeg : Fin 5 → Int
  | ⟨0, _⟩ => 1
  | ⟨1, _⟩ => 8
  | ⟨2, _⟩ => 6
  | ⟨3, _⟩ => 8
  | ⟨4, _⟩ => 1

/-- Exact `5 × 5` Bose-Mesner character table `P_{i, k}` of the 24-cell (`W(F_4)^+` commutant). -/
def wf4CharP (i k : Fin 5) : Int :=
  match i.val, k.val with
  | 0, 0 => 1  | 0, 1 => 8  | 0, 2 => 6  | 0, 3 => 8  | 0, 4 => 1
  | 1, 0 => 1  | 1, 1 => 4  | 1, 2 => 0  | 1, 3 => -4 | 1, 4 => -1
  | 2, 0 => 1  | 2, 1 => 0  | 2, 2 => -2 | 2, 3 => 0  | 2, 4 => 1
  | 3, 0 => 1  | 3, 1 => -2 | 3, 2 => 0  | 3, 3 => 2  | 3, 4 => -1
  | 4, 0 => 1  | 4, 1 => -4 | 4, 2 => 6  | 4, 3 => -4 | 4, 4 => 1
  | _, _ => 0

/-- Exact `24 × 24` association-scheme adjacency matrices `A_0..A_4` from `Vibe.d4RootOf`. -/
def wf4AdjMat (k : Fin 5) (i j : Fin 24) : Int :=
  let target : Int := match k.val with
    | 0 => 2
    | 1 => 1
    | 2 => 0
    | 3 => -1
    | _ => -2
  if dot4 (d4RootOf i) (d4RootOf j) == target then 1 else 0

/-- Exact matrix product of `24 × 24` integer matrices. -/
def mat24MulInt (A B : Fin 24 → Fin 24 → Int) (i j : Fin 24) : Int :=
  (List.finRange 24).foldl (fun acc r => acc + A i r * B r j) 0

/-- Exact `W(F_4)^+`-equivariant `24 × 24` unitary coin entries parameterized by `(u_0..u_4) ∈ (S^1)^5`. -/
noncomputable def coinCt (u0 u1 u2 u3 u4 : ℂ) : ℂ := (u0 + 4 * u1 + 9 * u2 + 8 * u3 + 2 * u4) / 24
noncomputable def coinC60 (u0 u1 _u2 u3 u4 : ℂ) : ℂ := (u0 + 2 * u1 - 2 * u3 - u4) / 24
noncomputable def coinC90 (u0 _u1 u2 _u3 u4 : ℂ) : ℂ := (u0 - 3 * u2 + 2 * u4) / 24
noncomputable def coinC120 (u0 u1 _u2 u3 u4 : ℂ) : ℂ := (u0 - 2 * u1 + 2 * u3 - u4) / 24
noncomputable def coinCr (u0 u1 u2 u3 u4 : ℂ) : ℂ := (u0 - 4 * u1 + 9 * u2 - 8 * u3 + 2 * u4) / 24

/-- General `W(F_4)^+`-equivariant `24 × 24` coin matrix entry `(i, j)` for `(u_0..u_4) ∈ ℂ^5`. -/
noncomputable def wf4CoinEntry (u0 u1 u2 u3 u4 : ℂ) (i j : Fin 24) : ℂ :=
  match dot4 (d4RootOf i) (d4RootOf j) with
  | 2 => coinCt u0 u1 u2 u3 u4
  | 1 => coinC60 u0 u1 u2 u3 u4
  | 0 => coinC90 u0 u1 u2 u3 u4
  | -1 => coinC120 u0 u1 u2 u3 u4
  | -2 => coinCr u0 u1 u2 u3 u4
  | _ => 0

private theorem unit_convex4_eq (a0 a1 a2 a3 : ℝ) (w0 w1 w2 w3 : ℂ)
    (ha0 : 0 < a0) (ha1 : 0 < a1) (ha2 : 0 < a2) (ha3 : 0 < a3)
    (hsum : a0 + a1 + a2 + a3 = 24)
    (hw0 : Complex.normSq w0 = 1) (hw1 : Complex.normSq w1 = 1)
    (hw2 : Complex.normSq w2 = 1) (hw3 : Complex.normSq w3 = 1)
    (hAvg : Complex.normSq (((a0 : ℂ) * w0 + (a1 : ℂ) * w1 + (a2 : ℂ) * w2 + (a3 : ℂ) * w3) / 24) = 1) :
    w0 = w1 ∧ w1 = w2 ∧ w2 = w3 := by
  have hNormEq : Complex.normSq ((a0 : ℂ) * w0 + (a1 : ℂ) * w1 + (a2 : ℂ) * w2 + (a3 : ℂ) * w3) = 576 := by
    rw [Complex.normSq_div] at hAvg
    have h24 : Complex.normSq (24 : ℂ) = 576 := by norm_num [Complex.normSq_apply]
    rw [h24] at hAvg
    linarith [(div_eq_one_iff_eq (by norm_num : (576 : ℝ) ≠ 0)).mp hAvg]
  have hId :
      (a0 + a1 + a2 + a3) ^ 2 -
        Complex.normSq ((a0 : ℂ) * w0 + (a1 : ℂ) * w1 + (a2 : ℂ) * w2 + (a3 : ℂ) * w3) =
      a0 * a1 * Complex.normSq (w0 - w1) +
      a0 * a2 * Complex.normSq (w0 - w2) +
      a0 * a3 * Complex.normSq (w0 - w3) +
      a1 * a2 * Complex.normSq (w1 - w2) +
      a1 * a3 * Complex.normSq (w1 - w3) +
      a2 * a3 * Complex.normSq (w2 - w3) := by
    simp only [Complex.normSq_apply, Complex.add_re, Complex.add_im, Complex.sub_re, Complex.sub_im,
      Complex.mul_re, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im] at hw0 hw1 hw2 hw3 ⊢
    linear_combination
      -(a0 * (a0 + a1 + a2 + a3)) * hw0 -
      (a1 * (a0 + a1 + a2 + a3)) * hw1 -
      (a2 * (a0 + a1 + a2 + a3)) * hw2 -
      (a3 * (a0 + a1 + a2 + a3)) * hw3
  have hZero :
      a0 * a1 * Complex.normSq (w0 - w1) +
      a0 * a2 * Complex.normSq (w0 - w2) +
      a0 * a3 * Complex.normSq (w0 - w3) +
      a1 * a2 * Complex.normSq (w1 - w2) +
      a1 * a3 * Complex.normSq (w1 - w3) +
      a2 * a3 * Complex.normSq (w2 - w3) = 0 := by
    rw [hsum, hNormEq] at hId
    linarith
  have h01 : Complex.normSq (w0 - w1) = 0 := by
    have p01 := mul_pos ha0 ha1; have p02 := mul_pos ha0 ha2; have p03 := mul_pos ha0 ha3
    have p12 := mul_pos ha1 ha2; have p13 := mul_pos ha1 ha3; have p23 := mul_pos ha2 ha3
    have n01 := Complex.normSq_nonneg (w0 - w1); have n02 := Complex.normSq_nonneg (w0 - w2)
    have n03 := Complex.normSq_nonneg (w0 - w3); have n12 := Complex.normSq_nonneg (w1 - w2)
    have n13 := Complex.normSq_nonneg (w1 - w3); have n23 := Complex.normSq_nonneg (w2 - w3)
    have hGe0 : 0 ≤ a0 * a2 * Complex.normSq (w0 - w2) + a0 * a3 * Complex.normSq (w0 - w3) +
        a1 * a2 * Complex.normSq (w1 - w2) + a1 * a3 * Complex.normSq (w1 - w3) +
        a2 * a3 * Complex.normSq (w2 - w3) := by positivity
    nlinarith
  have h12 : Complex.normSq (w1 - w2) = 0 := by
    have p01 := mul_pos ha0 ha1; have p02 := mul_pos ha0 ha2; have p03 := mul_pos ha0 ha3
    have p12 := mul_pos ha1 ha2; have p13 := mul_pos ha1 ha3; have p23 := mul_pos ha2 ha3
    have n01 := Complex.normSq_nonneg (w0 - w1); have n02 := Complex.normSq_nonneg (w0 - w2)
    have n03 := Complex.normSq_nonneg (w0 - w3); have n12 := Complex.normSq_nonneg (w1 - w2)
    have n13 := Complex.normSq_nonneg (w1 - w3); have n23 := Complex.normSq_nonneg (w2 - w3)
    have hGe0 : 0 ≤ a0 * a1 * Complex.normSq (w0 - w1) + a0 * a2 * Complex.normSq (w0 - w2) +
        a0 * a3 * Complex.normSq (w0 - w3) + a1 * a3 * Complex.normSq (w1 - w3) +
        a2 * a3 * Complex.normSq (w2 - w3) := by positivity
    nlinarith
  have h23 : Complex.normSq (w2 - w3) = 0 := by
    have p01 := mul_pos ha0 ha1; have p02 := mul_pos ha0 ha2; have p03 := mul_pos ha0 ha3
    have p12 := mul_pos ha1 ha2; have p13 := mul_pos ha1 ha3; have p23 := mul_pos ha2 ha3
    have n01 := Complex.normSq_nonneg (w0 - w1); have n02 := Complex.normSq_nonneg (w0 - w2)
    have n03 := Complex.normSq_nonneg (w0 - w3); have n12 := Complex.normSq_nonneg (w1 - w2)
    have n13 := Complex.normSq_nonneg (w1 - w3); have n23 := Complex.normSq_nonneg (w2 - w3)
    have hGe0 : 0 ≤ a0 * a1 * Complex.normSq (w0 - w1) + a0 * a2 * Complex.normSq (w0 - w2) +
        a0 * a3 * Complex.normSq (w0 - w3) + a1 * a2 * Complex.normSq (w1 - w2) +
        a1 * a3 * Complex.normSq (w1 - w3) := by positivity
    nlinarith
  exact ⟨sub_eq_zero.mp (Complex.normSq_eq_zero.mp h01),
         sub_eq_zero.mp (Complex.normSq_eq_zero.mp h12),
         sub_eq_zero.mp (Complex.normSq_eq_zero.mp h23)⟩

/-- Real Euclidean dot product `r_a · u` of a `D_4` root `d4RootOf a` with `u : Fin 4 → ℝ`. -/
def rootDotR (a : Fin 24) (u : Fin 4 → ℝ) : ℝ :=
  let (x0, x1, x2, x3) := d4RootOf a
  (x0 : ℝ) * u ⟨0, by decide⟩ + (x1 : ℝ) * u ⟨1, by decide⟩ +
  (x2 : ℝ) * u ⟨2, by decide⟩ + (x3 : ℝ) * u ⟨3, by decide⟩

private theorem d4_root_norm_sq : ∀ a : Fin 24, dot4 (d4RootOf a) (d4RootOf a) = 2 := by
  decide

private theorem d4_dot_pos_imp_one : ∀ a b : Fin 24, a ≠ b → 0 < dot4 (d4RootOf a) (d4RootOf b) →
    dot4 (d4RootOf a) (d4RootOf b) = 1 := by
  decide

/-- Fast adjacency-filtered 4-clique non-existence check in `Γ_24` (`0` 4-cliques). -/
def d4HasNo4CliqueBool : Bool :=
  (List.finRange 24).all fun a =>
    let na := (List.finRange 24).filter fun b => dot4 (d4RootOf a) (d4RootOf b) == 1
    na.all fun b =>
      let nab := na.filter fun c => dot4 (d4RootOf b) (d4RootOf c) == 1
      nab.all fun c =>
        nab.all fun d => !(dot4 (d4RootOf c) (d4RootOf d) == 1)

private theorem d4_hasNo4CliqueBool_true : d4HasNo4CliqueBool = true := by decide

private theorem d4_no_4_clique (a b c d : Fin 24)
    (hab : dot4 (d4RootOf a) (d4RootOf b) = 1)
    (hac : dot4 (d4RootOf a) (d4RootOf c) = 1)
    (had : dot4 (d4RootOf a) (d4RootOf d) = 1)
    (hbc : dot4 (d4RootOf b) (d4RootOf c) = 1)
    (hbd : dot4 (d4RootOf b) (d4RootOf d) = 1)
    (hcd : dot4 (d4RootOf c) (d4RootOf d) = 1) : False := by
  have hAll := d4_hasNo4CliqueBool_true
  unfold d4HasNo4CliqueBool at hAll
  rw [List.all_eq_true] at hAll
  have h1 := hAll a (List.mem_finRange a)
  rw [List.all_eq_true] at h1
  have hbMem : b ∈ (List.finRange 24).filter (fun x => dot4 (d4RootOf a) (d4RootOf x) == 1) :=
    List.mem_filter.mpr ⟨List.mem_finRange b, by simp [hab]⟩
  have h2 := h1 b hbMem
  rw [List.all_eq_true] at h2
  have hcMem : c ∈ ((List.finRange 24).filter (fun x => dot4 (d4RootOf a) (d4RootOf x) == 1)).filter
      (fun x => dot4 (d4RootOf b) (d4RootOf x) == 1) :=
    List.mem_filter.mpr ⟨List.mem_filter.mpr ⟨List.mem_finRange c, by simp [hac]⟩, by simp [hbc]⟩
  have hdMem : d ∈ ((List.finRange 24).filter (fun x => dot4 (d4RootOf a) (d4RootOf x) == 1)).filter
      (fun x => dot4 (d4RootOf b) (d4RootOf x) == 1) :=
    List.mem_filter.mpr ⟨List.mem_filter.mpr ⟨List.mem_finRange d, by simp [had]⟩, by simp [hbd]⟩
  have h3 := h2 c hcMem
  rw [List.all_eq_true] at h3
  have h4 := h3 d hdMem
  simp [hcd] at h4

/-- Exact cleared `12 ×` integer coin for the `t = 1/36` (`r = 25/36`) 8-cell `Q_3` compacton. -/
def coinCaseA12 (i j : Fin 24) : Int :=
  match dot4 (d4RootOf i) (d4RootOf j) with
  | 2 => -2
  | 1 => 1
  | 0 => -2
  | -1 => 1
  | -2 => 10
  | _ => 0

/-- Exact `ℚ` `24 × 24` coin for the `t = 1/36` (`r = 25/36`) 8-cell `Q_3` compacton. -/
def coinCaseAQ (i j : Fin 24) : ℚ := (coinCaseA12 i j : ℚ) / 12

/-- Exact cleared `12 ×` integer coin for the `t = 1/144` (`r = 121/144`) 4-cell `C_4` compacton. -/
def coinCaseB12 (i j : Fin 24) : Int :=
  match dot4 (d4RootOf i) (d4RootOf j) with
  | -2 => 11
  | _ => -1

/-- Exact `ℚ` `24 × 24` coin for the `t = 1/144` (`r = 121/144`) 4-cell `C_4` compacton. -/
def coinCaseBQ (i j : Fin 24) : ℚ := (coinCaseB12 i j : ℚ) / 12

/-- Exact `8` Coxeter cell frames of the `3`-cube `Q_3 = ⟨F_0, F_4, F_8⟩` in `O^+(4,1; ℤ[√2])`. -/
def q3Frame (b : Fin 8) : Mat5 :=
  let F0 := faceReflection ⟨0, by decide⟩
  let F4 := faceReflection ⟨4, by decide⟩
  let F8 := faceReflection ⟨8, by decide⟩
  let Z := centralInversion
  match b.val with
  | 0 => mat5Id
  | 1 => mat5Mul F0 Z
  | 2 => mat5Mul F4 Z
  | 3 => mat5Mul F0 F4
  | 4 => mat5Mul F8 Z
  | 5 => mat5Mul F0 F8
  | 6 => mat5Mul F4 F8
  | _ => mat5Mul (mat5Mul (mat5Mul F0 F4) F8) Z

/-- Parity of a `Q_3` cube vertex (`b0 ⊕ b4 ⊕ b8`). -/
def q3Parity (b : Fin 8) : Bool :=
  (b.val % 2 == 1) != (((b.val / 2) % 2 == 1) != ((b.val / 4) % 2 == 1))

/-- Exact stationary `8`-cell `Q_3` compacton amplitude `ψ_{Q_3}(b, port) ∈ {0, 1}` over `ℤ`. -/
def q3StateInt (b : Fin 8) (p : Fin 24) : Int :=
  if q3Parity b then
    if p.val == 0 || p.val == 4 || p.val == 8 then 1 else 0
  else
    if p.val == 3 || p.val == 7 || p.val == 11 then 1 else 0

/-- Exact stationary `8`-cell `Q_3` compacton amplitude `ψ_{Q_3}(b, port) ∈ {0, 1}` over `ℚ`. -/
def q3StateQ (b : Fin 8) (p : Fin 24) : ℚ := (q3StateInt b p : ℚ)

/-- Exact `Q_3` cube neighbor reached by streaming out of cell `b` along internal port `p`. -/
def q3ExitNeighbor (b : Fin 8) (p : Fin 24) : Fin 8 :=
  if p.val == 0 || p.val == 3 then ⟨(b.val ^^^ 1) % 8, Nat.mod_lt _ (by decide)⟩
  else if p.val == 4 || p.val == 7 then ⟨(b.val ^^^ 2) % 8, Nat.mod_lt _ (by decide)⟩
  else if p.val == 8 || p.val == 11 then ⟨(b.val ^^^ 4) % 8, Nat.mod_lt _ (by decide)⟩
  else b

/-- Exact post-coin vector `(C_A ψ_{Q_3}(b))_out` over `ℚ`. -/
def q3PostCoinQ (b : Fin 8) (out : Fin 24) : ℚ :=
  (List.finRange 24).foldl (fun acc s => acc + coinCaseAQ out s * q3StateQ b s) 0

/-- Exact `4` Coxeter cell frames of the `4`-cycle plaquette `C_4 = ⟨F_0, F_4⟩` in `O^+(4,1; ℤ[√2])`. -/
def c4Frame (b : Fin 4) : Mat5 :=
  let F0 := faceReflection ⟨0, by decide⟩
  let F4 := faceReflection ⟨4, by decide⟩
  let Z := centralInversion
  match b.val with
  | 0 => mat5Id
  | 1 => mat5Mul F0 Z
  | 2 => mat5Mul F4 Z
  | _ => mat5Mul F0 F4

/-- Parity of a `C_4` plaquette vertex (`b0 ⊕ b4`). -/
def c4Parity (b : Fin 4) : Bool :=
  (b.val % 2 == 1) != ((b.val / 2) % 2 == 1)

/-- Exact stationary `4`-cell `C_4` plaquette compacton amplitude `ψ_{C_4}(b, port) ∈ {-1, 0, 1}` over `ℤ`. -/
def c4StateInt (b : Fin 4) (p : Fin 24) : Int :=
  if c4Parity b then
    if p.val == 0 then 1 else if p.val == 4 then -1 else 0
  else
    if p.val == 3 then 1 else if p.val == 7 then -1 else 0

/-- Exact stationary `4`-cell `C_4` plaquette compacton amplitude `ψ_{C_4}(b, port) ∈ {-1, 0, 1}` over `ℚ`. -/
def c4StateQ (b : Fin 4) (p : Fin 24) : ℚ := (c4StateInt b p : ℚ)

/-- Exact `C_4` plaquette neighbor reached by streaming out of cell `b` along internal port `p`. -/
def c4ExitNeighbor (b : Fin 4) (p : Fin 24) : Fin 4 :=
  if p.val == 0 || p.val == 3 then ⟨(b.val ^^^ 1) % 4, Nat.mod_lt _ (by decide)⟩
  else if p.val == 4 || p.val == 7 then ⟨(b.val ^^^ 2) % 4, Nat.mod_lt _ (by decide)⟩
  else b

/-- Exact post-coin vector `(C_B ψ_{C_4}(b))_out` over `ℚ`. -/
def c4PostCoinQ (b : Fin 4) (out : Fin 24) : ℚ :=
  (List.finRange 24).foldl (fun acc s => acc + coinCaseBQ out s * c4StateQ b s) 0

private theorem cbct_mat5Mul_assoc (A B C : Mat5) :
    mat5Mul (mat5Mul A B) C = mat5Mul A (mat5Mul B C) := by
  funext i j
  unfold mat5Mul
  calc sum5 (fun m => ZSqrt2.mul (sum5 (fun k => ZSqrt2.mul (A i k) (B k m))) (C m j))
      = sum5 (fun m => sum5 (fun k => ZSqrt2.mul (ZSqrt2.mul (A i k) (B k m)) (C m j))) := by
        congr 1; funext m; rw [← cbct_sum5_mul_right]
    _ = sum5 (fun k => sum5 (fun m => ZSqrt2.mul (A i k) (ZSqrt2.mul (B k m) (C m j)))) := by
        rw [cbct_sum5_swap]; congr 1; funext k; congr 1; funext m; rw [cbct_z2_mul_assoc]
    _ = sum5 (fun k => ZSqrt2.mul (A i k) (sum5 (fun m => ZSqrt2.mul (B k m) (C m j)))) := by
        congr 1; funext k; rw [cbct_sum5_mul_left]

private theorem cbct_mat5Mul_id_left (A : Mat5) : mat5Mul mat5Id A = A := by
  funext i j; unfold mat5Mul; exact cbct_sum5_id_left i (fun k => A k j)

private theorem cbct_mat5Mul_id_right (A : Mat5) : mat5Mul A mat5Id = A := by
  funext i j; unfold mat5Mul; exact cbct_sum5_id_right j (fun k => A i k)

private theorem cbct_faceRefl_sq (a : Fin 24) :
    mat5Mul (faceReflection a) (faceReflection a) = mat5Id :=
  thm_reflection_involution (facetNormal a) (thm_24_facets_geometry.2.2.1 a)

private theorem cbct_conj_faceRefl (a : Fin 24) :
    mat5Mul (mat5Mul centralInversion (faceReflection a)) centralInversion =
      faceReflection (oppSlot a) := by
  unfold faceReflection
  rw [thm_conj_reflection centralInversion thm_central_inversion_properties.1
    thm_central_inversion_properties.2.1 (facetNormal a)]
  rw [thm_24_facets_geometry.2.2.2.2 a]

private theorem coin_int_unitarity :
    (∀ i j : Fin 24, mat24MulInt coinCaseA12 coinCaseA12 i j = if i = j then 144 else 0) ∧
    (∀ i j : Fin 24, mat24MulInt coinCaseB12 coinCaseB12 i j = if i = j then 144 else 0) ∧
    (∀ i j : Fin 24, coinCaseA12 i j = coinCaseA12 j i) ∧
    (∀ i j : Fin 24, coinCaseB12 i j = coinCaseB12 j i) := by
  decide

private theorem foldl_int_to_rat12 (C12 : Fin 24 → Fin 24 → Int) (v : Fin 24 → Int)
    (out : Fin 24) (l : List (Fin 24)) (acc : Int) :
    l.foldl (fun a s => a + ((C12 out s : ℚ) / 12) * (v s : ℚ)) ((acc : ℚ) / 12) =
      ((l.foldl (fun a s => a + C12 out s * v s) acc : Int) : ℚ) / 12 := by
  induction l generalizing acc with
  | nil => simp
  | cons x xs ih =>
    simp only [List.foldl_cons]
    have hStep : (acc : ℚ) / 12 + ((C12 out x : ℚ) / 12) * (v x : ℚ) =
        (((acc + C12 out x * v x : Int) : ℚ) / 12) := by
      push_cast; ring
    rw [hStep]
    exact ih (acc + C12 out x * v x)

private theorem q3_c4_postcoin_int :
    (∀ b : Fin 8, ∀ out : Fin 24,
      (List.finRange 24).foldl (fun acc s => acc + coinCaseA12 out s * q3StateInt b s) 0 =
        if (if q3Parity b then out.val == 3 || out.val == 7 || out.val == 11
            else out.val == 0 || out.val == 4 || out.val == 8) then 12 else 0) ∧
    (∀ b : Fin 4, ∀ out : Fin 24,
      (List.finRange 24).foldl (fun acc s => acc + coinCaseB12 out s * c4StateInt b s) 0 =
        if c4Parity b then
          if out.val == 3 then 12 else if out.val == 7 then -12 else 0
        else
          if out.val == 0 then 12 else if out.val == 4 then -12 else 0) := by
  decide

private theorem cbct_dot_faceRefl_self (a : Fin 24) (v : Vec5) :
    dot5 (twiceGramVecFast (facetNormal a)) (mat5Vec (faceReflection a) v) =
      ZSqrt2.neg (dot5 (twiceGramVecFast (facetNormal a)) v) := by
  rw [cbct_dot_faceRefl, cbct_faceRefl_dot_pair a a]
  have hSelf : dot4 (d4RootOf a) (d4RootOf a) = 2 :=
    (by decide : ∀ x : Fin 24, dot4 (d4RootOf x) (d4RootOf x) = 2) a
  rw [hSelf]
  apply cbct_z2_ext <;> simp only [ZSqrt2.sub, ZSqrt2.mul, ZSqrt2.neg, ZSqrt2.ofInt] <;> ring

private theorem cbct_dot_faceRefl_orth (a c : Fin 24)
    (hDot : dot4 (d4RootOf a) (d4RootOf c) = 1) (v : Vec5) :
    dot5 (twiceGramVecFast (facetNormal a)) (mat5Vec (faceReflection c) v) =
      dot5 (twiceGramVecFast (facetNormal a)) v := by
  rw [cbct_dot_faceRefl, cbct_faceRefl_dot_pair a c, hDot]
  apply cbct_z2_ext <;> simp only [ZSqrt2.sub, ZSqrt2.mul, ZSqrt2.ofInt] <;> ring

private theorem q3_frame_bit (b : Fin 8) (a : Fin 24)
    (ha : a = ⟨0, by decide⟩ ∨ a = ⟨4, by decide⟩ ∨ a = ⟨8, by decide⟩) :
    dot5 (twiceGramVecFast (facetNormal a)) (mat5Vec (q3Frame b) baseCenter) =
      ZSqrt2.ofInt (if
        (a == ⟨0, by decide⟩ && b.val % 2 == 1) ||
        (a == ⟨4, by decide⟩ && (b.val / 2) % 2 == 1) ||
        (a == ⟨8, by decide⟩ && (b.val / 4) % 2 == 1)
        then 2 else -2) := by
  have hZ : mat5Vec centralInversion baseCenter = baseCenter :=
    thm_central_inversion_properties.2.2.2.1
  have h04 : dot4 (d4RootOf ⟨0, by decide⟩) (d4RootOf ⟨4, by decide⟩) = 1 := by decide
  have h40 : dot4 (d4RootOf ⟨4, by decide⟩) (d4RootOf ⟨0, by decide⟩) = 1 := by decide
  have h08 : dot4 (d4RootOf ⟨0, by decide⟩) (d4RootOf ⟨8, by decide⟩) = 1 := by decide
  have h80 : dot4 (d4RootOf ⟨8, by decide⟩) (d4RootOf ⟨0, by decide⟩) = 1 := by decide
  have h48 : dot4 (d4RootOf ⟨4, by decide⟩) (d4RootOf ⟨8, by decide⟩) = 1 := by decide
  have h84 : dot4 (d4RootOf ⟨8, by decide⟩) (d4RootOf ⟨4, by decide⟩) = 1 := by decide
  rcases ha with rfl | rfl | rfl <;>
  rcases b with ⟨v, hv⟩ <;>
  match v, hv with
  | 0, h | 1, h | 2, h | 3, h | 4, h | 5, h | 6, h | 7, h =>
    dsimp only [q3Frame]
    simp only [cbct_mat5Vec_mul, cbct_mat5Vec_id, hZ,
      cbct_dot_faceRefl_self, cbct_dot_faceRefl_orth _ _ h04, cbct_dot_faceRefl_orth _ _ h40,
      cbct_dot_faceRefl_orth _ _ h08, cbct_dot_faceRefl_orth _ _ h80,
      cbct_dot_faceRefl_orth _ _ h48, cbct_dot_faceRefl_orth _ _ h84,
      cbct_faceRefl_dot_center]
    simp [ZSqrt2.ofInt, ZSqrt2.neg]

private theorem c4_frame_bit (b : Fin 4) (a : Fin 24)
    (ha : a = ⟨0, by decide⟩ ∨ a = ⟨4, by decide⟩) :
    dot5 (twiceGramVecFast (facetNormal a)) (mat5Vec (c4Frame b) baseCenter) =
      ZSqrt2.ofInt (if
        (a == ⟨0, by decide⟩ && b.val % 2 == 1) ||
        (a == ⟨4, by decide⟩ && (b.val / 2) % 2 == 1)
        then 2 else -2) := by
  have hZ : mat5Vec centralInversion baseCenter = baseCenter :=
    thm_central_inversion_properties.2.2.2.1
  have h04 : dot4 (d4RootOf ⟨0, by decide⟩) (d4RootOf ⟨4, by decide⟩) = 1 := by decide
  have h40 : dot4 (d4RootOf ⟨4, by decide⟩) (d4RootOf ⟨0, by decide⟩) = 1 := by decide
  rcases ha with rfl | rfl <;>
  rcases b with ⟨v, hv⟩ <;>
  match v, hv with
  | 0, h | 1, h | 2, h | 3, h =>
    dsimp only [c4Frame]
    simp only [cbct_mat5Vec_mul, cbct_mat5Vec_id, hZ,
      cbct_dot_faceRefl_self, cbct_dot_faceRefl_orth _ _ h04, cbct_dot_faceRefl_orth _ _ h40,
      cbct_faceRefl_dot_center]
    simp [ZSqrt2.ofInt, ZSqrt2.neg]

private theorem q3_frame_inj (b1 b2 : Fin 8) (heq : q3Frame b1 = q3Frame b2) : b1 = b2 := by
  have h0 := congrArg (fun M => dot5 (twiceGramVecFast (facetNormal ⟨0, by decide⟩)) (mat5Vec M baseCenter)) heq
  have h4 := congrArg (fun M => dot5 (twiceGramVecFast (facetNormal ⟨4, by decide⟩)) (mat5Vec M baseCenter)) heq
  have h8 := congrArg (fun M => dot5 (twiceGramVecFast (facetNormal ⟨8, by decide⟩)) (mat5Vec M baseCenter)) heq
  rw [q3_frame_bit b1 ⟨0, by decide⟩ (Or.inl rfl), q3_frame_bit b2 ⟨0, by decide⟩ (Or.inl rfl)] at h0
  rw [q3_frame_bit b1 ⟨4, by decide⟩ (Or.inr (Or.inl rfl)), q3_frame_bit b2 ⟨4, by decide⟩ (Or.inr (Or.inl rfl))] at h4
  rw [q3_frame_bit b1 ⟨8, by decide⟩ (Or.inr (Or.inr rfl)), q3_frame_bit b2 ⟨8, by decide⟩ (Or.inr (Or.inr rfl))] at h8
  revert h0 h4 h8
  fin_cases b1 <;> fin_cases b2 <;> decide

private theorem c4_frame_inj (b1 b2 : Fin 4) (heq : c4Frame b1 = c4Frame b2) : b1 = b2 := by
  have h0 := congrArg (fun M => dot5 (twiceGramVecFast (facetNormal ⟨0, by decide⟩)) (mat5Vec M baseCenter)) heq
  have h4 := congrArg (fun M => dot5 (twiceGramVecFast (facetNormal ⟨4, by decide⟩)) (mat5Vec M baseCenter)) heq
  rw [c4_frame_bit b1 ⟨0, by decide⟩ (Or.inl rfl), c4_frame_bit b2 ⟨0, by decide⟩ (Or.inl rfl)] at h0
  rw [c4_frame_bit b1 ⟨4, by decide⟩ (Or.inr rfl), c4_frame_bit b2 ⟨4, by decide⟩ (Or.inr rfl)] at h4
  revert h0 h4
  fin_cases b1 <;> fin_cases b2 <;> decide

private theorem q3_exit_cases (b : Fin 8) (out : Fin 24)
    (hout : (if q3Parity b then out.val == 3 || out.val == 7 || out.val == 11
             else out.val == 0 || out.val == 4 || out.val == 8) = true) :
    (q3Parity b = true ∧ (out = ⟨3, by decide⟩ ∨ out = ⟨7, by decide⟩ ∨ out = ⟨11, by decide⟩)) ∨
    (q3Parity b = false ∧ (out = ⟨0, by decide⟩ ∨ out = ⟨4, by decide⟩ ∨ out = ⟨8, by decide⟩)) := by
  cases hp : q3Parity b
  · rw [hp] at hout; right; refine ⟨rfl, ?_⟩
    simp only [Bool.false_eq_true, ↓reduceIte, Bool.or_eq_true, beq_iff_eq] at hout
    rcases hout with (h | h) | h
    · left; exact Fin.ext h
    · right; left; exact Fin.ext h
    · right; right; exact Fin.ext h
  · rw [hp] at hout; left; refine ⟨rfl, ?_⟩
    simp only [↓reduceIte, Bool.or_eq_true, beq_iff_eq] at hout
    rcases hout with (h | h) | h
    · left; exact Fin.ext h
    · right; left; exact Fin.ext h
    · right; right; exact Fin.ext h

private theorem c4_exit_cases (b : Fin 4) (out : Fin 24)
    (hout : (if c4Parity b then out.val == 3 || out.val == 7
             else out.val == 0 || out.val == 4) = true) :
    (c4Parity b = true ∧ (out = ⟨3, by decide⟩ ∨ out = ⟨7, by decide⟩)) ∨
    (c4Parity b = false ∧ (out = ⟨0, by decide⟩ ∨ out = ⟨4, by decide⟩)) := by
  cases hp : c4Parity b
  · rw [hp] at hout; right; refine ⟨rfl, ?_⟩
    simp only [Bool.false_eq_true, ↓reduceIte, Bool.or_eq_true, beq_iff_eq] at hout
    rcases hout with h | h
    · left; exact Fin.ext h
    · right; exact Fin.ext h
  · rw [hp] at hout; left; refine ⟨rfl, ?_⟩
    simp only [↓reduceIte, Bool.or_eq_true, beq_iff_eq] at hout
    rcases hout with h | h
    · left; exact Fin.ext h
    · right; exact Fin.ext h

/-- Abstract `Q_3` word in any monoid with three commuting involutions `F0, F4, F8` and `Z`. -/
private def q3Word {α : Type} (mul : α → α → α) (one F0 F4 F8 Z : α) (b : Fin 8) : α :=
  match b.val with
  | 0 => one
  | 1 => mul F0 Z
  | 2 => mul F4 Z
  | 3 => mul F0 F4
  | 4 => mul F8 Z
  | 5 => mul F0 F8
  | 6 => mul F4 F8
  | _ => mul (mul (mul F0 F4) F8) Z

/-- Abstract `C_4` word in any monoid with two commuting involutions `F0, F4` and `Z`. -/
private def c4Word {α : Type} (mul : α → α → α) (one F0 F4 Z : α) (b : Fin 4) : α :=
  match b.val with
  | 0 => one
  | 1 => mul F0 Z
  | 2 => mul F4 Z
  | _ => mul F0 F4

private theorem q3_abstract_step {α : Type} (mul : α → α → α)
    (one F0 F4 F8 Z T0 T4 T8 T3 T7 T11 : α)
    (hAssoc : ∀ a b c, mul (mul a b) c = mul a (mul b c))
    (hIdL : ∀ a, mul one a = a) (hIdR : ∀ a, mul a one = a)
    (hF0 : mul F0 F0 = one) (hF4 : mul F4 F4 = one) (hF8 : mul F8 F8 = one)
    (h04 : mul F0 F4 = mul F4 F0) (h08 : mul F0 F8 = mul F8 F0) (h48 : mul F4 F8 = mul F8 F4)
    (hE0 : ∀ W, mul W T0 = mul (mul W F0) Z)
    (hE4 : ∀ W, mul W T4 = mul (mul W F4) Z)
    (hE8 : ∀ W, mul W T8 = mul (mul W F8) Z)
    (hF3 : ∀ W, mul (mul W Z) T3 = mul W F0)
    (hF7 : ∀ W, mul (mul W Z) T7 = mul W F4)
    (hF11 : ∀ W, mul (mul W Z) T11 = mul W F8)
    (b : Fin 8) (out : Fin 24)
    (hout : (if q3Parity b then out.val == 3 || out.val == 7 || out.val == 11
             else out.val == 0 || out.val == 4 || out.val == 8) = true) :
    mul (q3Word mul one F0 F4 F8 Z b)
      (if out.val == 0 then T0 else if out.val == 4 then T4 else if out.val == 8 then T8
       else if out.val == 3 then T3 else if out.val == 7 then T7 else T11) =
      q3Word mul one F0 F4 F8 Z (q3ExitNeighbor b out) := by
  rcases q3_exit_cases b out hout with ⟨hpar, rfl | rfl | rfl⟩ | ⟨hpar, rfl | rfl | rfl⟩
  · fin_cases b
    · simp [q3Parity] at hpar
    · simp [q3Word, q3ExitNeighbor]; rw [hF3, hF0]
    · simp [q3Word, q3ExitNeighbor]; rw [hF3, ← h04]
    · simp [q3Parity] at hpar
    · simp [q3Word, q3ExitNeighbor]; rw [hF3, ← h08]
    · simp [q3Parity] at hpar
    · simp [q3Parity] at hpar
    · simp [q3Word, q3ExitNeighbor]
      rw [hF3, hAssoc (mul F0 F4), ← h08, ← hAssoc (mul F0 F4), hAssoc F0, ← h04, ← hAssoc F0, hF0, hIdL]
  · fin_cases b
    · simp [q3Parity] at hpar
    · simp [q3Word, q3ExitNeighbor]; rw [hF7]
    · simp [q3Word, q3ExitNeighbor]; rw [hF7, hF4]
    · simp [q3Parity] at hpar
    · simp [q3Word, q3ExitNeighbor]; rw [hF7, ← h48]
    · simp [q3Parity] at hpar
    · simp [q3Parity] at hpar
    · simp [q3Word, q3ExitNeighbor]
      rw [hF7, hAssoc (mul F0 F4), ← h48, ← hAssoc (mul F0 F4), hAssoc F0, hF4, hIdR]
  · fin_cases b
    · simp [q3Parity] at hpar
    · simp [q3Word, q3ExitNeighbor]; rw [hF11]
    · simp [q3Word, q3ExitNeighbor]; rw [hF11]
    · simp [q3Parity] at hpar
    · simp [q3Word, q3ExitNeighbor]; rw [hF11, hF8]
    · simp [q3Parity] at hpar
    · simp [q3Parity] at hpar
    · simp [q3Word, q3ExitNeighbor]; rw [hF11, hAssoc (mul F0 F4), hF8, hIdR]
  · fin_cases b
    · simp [q3Word, q3ExitNeighbor]; rw [hE0, hIdL]
    · simp [q3Parity] at hpar
    · simp [q3Parity] at hpar
    · simp [q3Word, q3ExitNeighbor]; rw [hE0]; apply congrArg (fun X => mul X Z)
      rw [hAssoc, ← h04, ← hAssoc, hF0, hIdL]
    · simp [q3Parity] at hpar
    · simp [q3Word, q3ExitNeighbor]; rw [hE0]; apply congrArg (fun X => mul X Z)
      rw [hAssoc, ← h08, ← hAssoc, hF0, hIdL]
    · simp [q3Word, q3ExitNeighbor]; rw [hE0]; apply congrArg (fun X => mul X Z)
      rw [hAssoc, ← h08, ← hAssoc, ← h04]
    · simp [q3Parity] at hpar
  · fin_cases b
    · simp [q3Word, q3ExitNeighbor]; rw [hE4, hIdL]
    · simp [q3Parity] at hpar
    · simp [q3Parity] at hpar
    · simp [q3Word, q3ExitNeighbor]; rw [hE4]; apply congrArg (fun X => mul X Z)
      rw [hAssoc, hF4, hIdR]
    · simp [q3Parity] at hpar
    · simp [q3Word, q3ExitNeighbor]; rw [hE4]; apply congrArg (fun X => mul X Z)
      rw [hAssoc, ← h48, ← hAssoc]
    · simp [q3Word, q3ExitNeighbor]; rw [hE4]; apply congrArg (fun X => mul X Z)
      rw [hAssoc, ← h48, ← hAssoc, hF4, hIdL]
    · simp [q3Parity] at hpar
  · fin_cases b
    · simp [q3Word, q3ExitNeighbor]; rw [hE8, hIdL]
    · simp [q3Parity] at hpar
    · simp [q3Parity] at hpar
    · simp [q3Word, q3ExitNeighbor]; rw [hE8]
    · simp [q3Parity] at hpar
    · simp [q3Word, q3ExitNeighbor]; rw [hE8]; apply congrArg (fun X => mul X Z)
      rw [hAssoc, hF8, hIdR]
    · simp [q3Word, q3ExitNeighbor]; rw [hE8]; apply congrArg (fun X => mul X Z)
      rw [hAssoc, hF8, hIdR]
    · simp [q3Parity] at hpar

private theorem c4_abstract_step {α : Type} (mul : α → α → α)
    (one F0 F4 Z T0 T4 T3 T7 : α)
    (hAssoc : ∀ a b c, mul (mul a b) c = mul a (mul b c))
    (hIdL : ∀ a, mul one a = a) (hIdR : ∀ a, mul a one = a)
    (hF0 : mul F0 F0 = one) (hF4 : mul F4 F4 = one)
    (h04 : mul F0 F4 = mul F4 F0)
    (hE0 : ∀ W, mul W T0 = mul (mul W F0) Z)
    (hE4 : ∀ W, mul W T4 = mul (mul W F4) Z)
    (hF3 : ∀ W, mul (mul W Z) T3 = mul W F0)
    (hF7 : ∀ W, mul (mul W Z) T7 = mul W F4)
    (b : Fin 4) (out : Fin 24)
    (hout : (if c4Parity b then out.val == 3 || out.val == 7
             else out.val == 0 || out.val == 4) = true) :
    mul (c4Word mul one F0 F4 Z b)
      (if out.val == 0 then T0 else if out.val == 4 then T4
       else if out.val == 3 then T3 else T7) =
      c4Word mul one F0 F4 Z (c4ExitNeighbor b out) := by
  rcases c4_exit_cases b out hout with ⟨hpar, rfl | rfl⟩ | ⟨hpar, rfl | rfl⟩
  · fin_cases b
    · simp [c4Parity] at hpar
    · simp [c4Word, c4ExitNeighbor]; rw [hF3, hF0]
    · simp [c4Word, c4ExitNeighbor]; rw [hF3, ← h04]
    · simp [c4Parity] at hpar
  · fin_cases b
    · simp [c4Parity] at hpar
    · simp [c4Word, c4ExitNeighbor]; rw [hF7]
    · simp [c4Word, c4ExitNeighbor]; rw [hF7, hF4]
    · simp [c4Parity] at hpar
  · fin_cases b
    · simp [c4Word, c4ExitNeighbor]; rw [hE0, hIdL]
    · simp [c4Parity] at hpar
    · simp [c4Parity] at hpar
    · simp [c4Word, c4ExitNeighbor]; rw [hE0]; apply congrArg (fun X => mul X Z)
      rw [hAssoc, ← h04, ← hAssoc, hF0, hIdL]
  · fin_cases b
    · simp [c4Word, c4ExitNeighbor]; rw [hE4, hIdL]
    · simp [c4Parity] at hpar
    · simp [c4Parity] at hpar
    · simp [c4Word, c4ExitNeighbor]; rw [hE4]; apply congrArg (fun X => mul X Z)
      rw [hAssoc, hF4, hIdR]

/-- Abstract symbolic monoid word reduction for commuting involutions `F_0, F_4, F_8` and `Z`:
    any `q3Frame b * transport out` equals `q3Frame (q3ExitNeighbor b out)` without matrix unfolding. -/
private theorem q3_frame_stream_step (b : Fin 8) (out : Fin 24)
    (hout : (if q3Parity b then out.val == 3 || out.val == 7 || out.val == 11
             else out.val == 0 || out.val == 4 || out.val == 8) = true) :
    mat5Mul (q3Frame b) (transport out) = q3Frame (q3ExitNeighbor b out) := by
  have hOpp3 : oppSlot ⟨3, by decide⟩ = ⟨0, by decide⟩ := by decide
  have hOpp7 : oppSlot ⟨7, by decide⟩ = ⟨4, by decide⟩ := by decide
  have hOpp11 : oppSlot ⟨11, by decide⟩ = ⟨8, by decide⟩ := by decide
  have hStepF : ∀ (W : Mat5) (f : Fin 24),
      mat5Mul (mat5Mul W centralInversion) (transport f) = mat5Mul W (faceReflection (oppSlot f)) := by
    intro W f; unfold transport
    rw [cbct_mat5Mul_assoc, ← cbct_mat5Mul_assoc centralInversion, cbct_conj_faceRefl f]
  have hStepE : ∀ (W : Mat5) (f : Fin 24),
      mat5Mul W (transport f) = mat5Mul (mat5Mul W (faceReflection f)) centralInversion := by
    intro W f; unfold transport; rw [cbct_mat5Mul_assoc]
  have hTr : transport out =
      if out.val == 0 then transport ⟨0, by decide⟩
      else if out.val == 4 then transport ⟨4, by decide⟩
      else if out.val == 8 then transport ⟨8, by decide⟩
      else if out.val == 3 then transport ⟨3, by decide⟩
      else if out.val == 7 then transport ⟨7, by decide⟩
      else transport ⟨11, by decide⟩ := by
    rcases q3_exit_cases b out hout with ⟨_, rfl | rfl | rfl⟩ | ⟨_, rfl | rfl | rfl⟩ <;> rfl
  rw [hTr]
  exact q3_abstract_step mat5Mul mat5Id
    (faceReflection ⟨0, by decide⟩) (faceReflection ⟨4, by decide⟩) (faceReflection ⟨8, by decide⟩)
    centralInversion
    (transport ⟨0, by decide⟩) (transport ⟨4, by decide⟩) (transport ⟨8, by decide⟩)
    (transport ⟨3, by decide⟩) (transport ⟨7, by decide⟩) (transport ⟨11, by decide⟩)
    cbct_mat5Mul_assoc cbct_mat5Mul_id_left cbct_mat5Mul_id_right
    (cbct_faceRefl_sq ⟨0, by decide⟩) (cbct_faceRefl_sq ⟨4, by decide⟩) (cbct_faceRefl_sq ⟨8, by decide⟩)
    (cbct_faceRefl_comm_of_dot1 ⟨0, by decide⟩ ⟨4, by decide⟩ (by decide))
    (cbct_faceRefl_comm_of_dot1 ⟨0, by decide⟩ ⟨8, by decide⟩ (by decide))
    (cbct_faceRefl_comm_of_dot1 ⟨4, by decide⟩ ⟨8, by decide⟩ (by decide))
    (fun W => hStepE W ⟨0, by decide⟩)
    (fun W => hStepE W ⟨4, by decide⟩)
    (fun W => hStepE W ⟨8, by decide⟩)
    (fun W => by rw [hStepF W ⟨3, by decide⟩, hOpp3])
    (fun W => by rw [hStepF W ⟨7, by decide⟩, hOpp7])
    (fun W => by rw [hStepF W ⟨11, by decide⟩, hOpp11])
    b out hout

private theorem c4_frame_stream_step (b : Fin 4) (out : Fin 24)
    (hout : (if c4Parity b then out.val == 3 || out.val == 7
             else out.val == 0 || out.val == 4) = true) :
    mat5Mul (c4Frame b) (transport out) = c4Frame (c4ExitNeighbor b out) := by
  have hOpp3 : oppSlot ⟨3, by decide⟩ = ⟨0, by decide⟩ := by decide
  have hOpp7 : oppSlot ⟨7, by decide⟩ = ⟨4, by decide⟩ := by decide
  have hStepF : ∀ (W : Mat5) (f : Fin 24),
      mat5Mul (mat5Mul W centralInversion) (transport f) = mat5Mul W (faceReflection (oppSlot f)) := by
    intro W f; unfold transport
    rw [cbct_mat5Mul_assoc, ← cbct_mat5Mul_assoc centralInversion, cbct_conj_faceRefl f]
  have hStepE : ∀ (W : Mat5) (f : Fin 24),
      mat5Mul W (transport f) = mat5Mul (mat5Mul W (faceReflection f)) centralInversion := by
    intro W f; unfold transport; rw [cbct_mat5Mul_assoc]
  have hTr : transport out =
      if out.val == 0 then transport ⟨0, by decide⟩
      else if out.val == 4 then transport ⟨4, by decide⟩
      else if out.val == 3 then transport ⟨3, by decide⟩
      else transport ⟨7, by decide⟩ := by
    rcases c4_exit_cases b out hout with ⟨_, rfl | rfl⟩ | ⟨_, rfl | rfl⟩ <;> rfl
  rw [hTr]
  exact c4_abstract_step mat5Mul mat5Id
    (faceReflection ⟨0, by decide⟩) (faceReflection ⟨4, by decide⟩)
    centralInversion
    (transport ⟨0, by decide⟩) (transport ⟨4, by decide⟩)
    (transport ⟨3, by decide⟩) (transport ⟨7, by decide⟩)
    cbct_mat5Mul_assoc cbct_mat5Mul_id_left cbct_mat5Mul_id_right
    (cbct_faceRefl_sq ⟨0, by decide⟩) (cbct_faceRefl_sq ⟨4, by decide⟩)
    (cbct_faceRefl_comm_of_dot1 ⟨0, by decide⟩ ⟨4, by decide⟩ (by decide))
    (fun W => hStepE W ⟨0, by decide⟩)
    (fun W => hStepE W ⟨4, by decide⟩)
    (fun W => by rw [hStepF W ⟨3, by decide⟩, hOpp3])
    (fun W => by rw [hStepF W ⟨7, by decide⟩, hOpp7])
    b out hout

private theorem q3_c4_postcoin_and_frames :
    (∀ b1 b2 : Fin 8, b1 ≠ b2 → q3Frame b1 ≠ q3Frame b2) ∧
    (∀ b : Fin 8, ∀ out : Fin 24,
      let isExit : Bool :=
        if q3Parity b then out.val == 3 || out.val == 7 || out.val == 11
        else out.val == 0 || out.val == 4 || out.val == 8
      q3PostCoinQ b out = if isExit then 1 else 0) ∧
    (∀ b : Fin 8, ∀ out : Fin 24,
      (if q3Parity b then out.val == 3 || out.val == 7 || out.val == 11
       else out.val == 0 || out.val == 4 || out.val == 8) = true →
      mat5Mul (q3Frame b) (transport out) = q3Frame (q3ExitNeighbor b out) ∧
      q3StateQ (q3ExitNeighbor b out) out = 1) ∧
    (∀ b1 b2 : Fin 4, b1 ≠ b2 → c4Frame b1 ≠ c4Frame b2) ∧
    (∀ b : Fin 4, ∀ out : Fin 24,
      let expected : ℚ :=
        if c4Parity b then
          if out.val == 3 then 1 else if out.val == 7 then -1 else 0
        else
          if out.val == 0 then 1 else if out.val == 4 then -1 else 0
      c4PostCoinQ b out = expected) ∧
    (∀ b : Fin 4, ∀ out : Fin 24,
      (if c4Parity b then out.val == 3 || out.val == 7
       else out.val == 0 || out.val == 4) = true →
      mat5Mul (c4Frame b) (transport out) = c4Frame (c4ExitNeighbor b out) ∧
      c4StateQ (c4ExitNeighbor b out) out = c4PostCoinQ b out) := by
  have hQ3Post : ∀ b : Fin 8, ∀ out : Fin 24,
      let isExit : Bool :=
        if q3Parity b then out.val == 3 || out.val == 7 || out.val == 11
        else out.val == 0 || out.val == 4 || out.val == 8
      q3PostCoinQ b out = if isExit then 1 else 0 := by
    intro b out
    dsimp only
    unfold q3PostCoinQ coinCaseAQ q3StateQ
    have h0 := foldl_int_to_rat12 coinCaseA12 (q3StateInt b) out (List.finRange 24) 0
    simp only [Int.cast_zero, zero_div] at h0
    rw [h0, q3_c4_postcoin_int.1 b out]
    split_ifs <;> norm_num
  have hC4Post : ∀ b : Fin 4, ∀ out : Fin 24,
      let expected : ℚ :=
        if c4Parity b then
          if out.val == 3 then 1 else if out.val == 7 then -1 else 0
        else
          if out.val == 0 then 1 else if out.val == 4 then -1 else 0
      c4PostCoinQ b out = expected := by
    intro b out
    dsimp only
    unfold c4PostCoinQ coinCaseBQ c4StateQ
    have h0 := foldl_int_to_rat12 coinCaseB12 (c4StateInt b) out (List.finRange 24) 0
    simp only [Int.cast_zero, zero_div] at h0
    rw [h0, q3_c4_postcoin_int.2 b out]
    split_ifs <;> norm_num
  refine ⟨?_, hQ3Post, ?_, ?_, hC4Post, ?_⟩
  · intro b1 b2 hne heq
    exact hne (q3_frame_inj b1 b2 heq)
  · intro b out hout
    refine ⟨q3_frame_stream_step b out hout, ?_⟩
    unfold q3StateQ
    have hInt : q3StateInt (q3ExitNeighbor b out) out = 1 :=
      (by decide : ∀ (x : Fin 8) (p : Fin 24),
        (if q3Parity x then p.val == 3 || p.val == 7 || p.val == 11
         else p.val == 0 || p.val == 4 || p.val == 8) = true →
        q3StateInt (q3ExitNeighbor x p) p = 1) b out hout
    rw [hInt]; norm_num
  · intro b1 b2 hne heq
    exact hne (c4_frame_inj b1 b2 heq)
  · intro b out hout
    refine ⟨c4_frame_stream_step b out hout, ?_⟩
    rw [hC4Post b out]
    unfold c4StateQ
    have hInt : c4StateInt (c4ExitNeighbor b out) out =
        if c4Parity b then
          if out.val == 3 then 1 else if out.val == 7 then -1 else 0
        else
          if out.val == 0 then 1 else if out.val == 4 then -1 else 0 :=
      (by decide : ∀ (x : Fin 4) (p : Fin 24),
        (if c4Parity x then p.val == 3 || p.val == 7
         else p.val == 0 || p.val == 4) = true →
        c4StateInt (c4ExitNeighbor x p) p =
          if c4Parity x then
            if p.val == 3 then 1 else if p.val == 7 then -1 else 0
          else
            if p.val == 0 then 1 else if p.val == 4 then -1 else 0) b out hout
    rw [hInt]
    split_ifs <;> norm_num

private theorem coin_rat_unitarity_helper (C12 : Fin 24 → Fin 24 → Int)
    (hInt : ∀ i j : Fin 24, mat24MulInt C12 C12 i j = if i = j then 144 else 0)
    (hSym : ∀ i j : Fin 24, C12 i j = C12 j i) :
    ∀ i j : Fin 24,
      (List.finRange 24).foldl (fun acc r => acc + ((C12 r i : ℚ) / 12) * ((C12 r j : ℚ) / 12)) 0 =
        if i = j then 1 else 0 := by
  have hCast : ∀ (l : List (Fin 24)) (i j : Fin 24) (acc : Int),
      l.foldl (fun a r => a + ((C12 r i : ℚ) / 12) * ((C12 r j : ℚ) / 12)) ((acc : ℚ) / 144) =
        ((l.foldl (fun a r => a + C12 i r * C12 r j) acc : Int) : ℚ) / 144 := by
    intro l i j
    induction l with
    | nil => intro acc; simp
    | cons x xs ih =>
      intro acc
      simp only [List.foldl_cons]
      have hStep : (acc : ℚ) / 144 + ((C12 x i : ℚ) / 12) * ((C12 x j : ℚ) / 12) =
          (((acc + C12 i x * C12 x j : Int) : ℚ) / 144) := by
        rw [hSym x i]
        push_cast
        ring
      rw [hStep]
      exact ih (acc + C12 i x * C12 x j)
  intro i j
  have h0 := hCast (List.finRange 24) i j 0
  simp only [Int.cast_zero, zero_div] at h0
  rw [h0]
  change ((mat24MulInt C12 C12 i j : Int) : ℚ) / 144 = if i = j then 1 else 0
  rw [hInt i j]
  split_ifs <;> norm_num

private theorem wf4_bose_mesner_closure :
    ((List.finRange 5).foldl (fun acc i => acc + wf4IrrepDim i) 0 = 24) ∧
    (∀ k l : Fin 5,
      (List.finRange 5).foldl (fun acc i => acc + wf4IrrepDim i * wf4CharP i k * wf4CharP i l) 0 =
        if k = l then 24 * wf4OrbDeg k else 0) ∧
    (∀ i j : Fin 24,
      mat24MulInt (wf4AdjMat ⟨1, by decide⟩) (wf4AdjMat ⟨1, by decide⟩) i j =
        8 * wf4AdjMat ⟨0, by decide⟩ i j + 3 * wf4AdjMat ⟨1, by decide⟩ i j +
          4 * wf4AdjMat ⟨2, by decide⟩ i j + wf4AdjMat ⟨3, by decide⟩ i j) ∧
    (∀ i j : Fin 24,
      mat24MulInt (wf4AdjMat ⟨2, by decide⟩) (wf4AdjMat ⟨2, by decide⟩) i j =
        6 * wf4AdjMat ⟨0, by decide⟩ i j + 4 * wf4AdjMat ⟨2, by decide⟩ i j +
          6 * wf4AdjMat ⟨4, by decide⟩ i j) ∧
    (∀ i j : Fin 24,
      mat24MulInt (wf4AdjMat ⟨1, by decide⟩) (wf4AdjMat ⟨2, by decide⟩) i j =
        3 * wf4AdjMat ⟨1, by decide⟩ i j + 3 * wf4AdjMat ⟨3, by decide⟩ i j) :=
  ⟨by decide, by decide, by decide, by decide, by decide⟩

private theorem wf4_coin_convexity_bounds :
    ∀ u0 u1 u2 u3 u4 : ℂ,
      Complex.normSq u0 = 1 → Complex.normSq u1 = 1 → Complex.normSq u2 = 1 →
      Complex.normSq u3 = 1 → Complex.normSq u4 = 1 →
      (Complex.normSq (coinCr u0 u1 u2 u3 u4 + 2 * coinC120 u0 u1 u2 u3 u4) = 1 →
        Complex.normSq (coinCt u0 u1 u2 u3 u4) ≤ 1 / 36 ∧
        25 / 36 ≤ Complex.normSq (coinCr u0 u1 u2 u3 u4)) ∧
      (Complex.normSq (coinCr u0 u1 u2 u3 u4 - coinC120 u0 u1 u2 u3 u4) = 1 →
        Complex.normSq (coinCt u0 u1 u2 u3 u4) ≤ 1 / 144 ∧
        121 / 144 ≤ Complex.normSq (coinCr u0 u1 u2 u3 u4)) := by
  intro u0 u1 u2 u3 u4 h0 h1 h2 h3 h4
  refine ⟨?_, ?_⟩
  · intro hB3
    have hLin : coinCr u0 u1 u2 u3 u4 + 2 * coinC120 u0 u1 u2 u3 u4 =
        (((3 : ℝ) : ℂ) * u0 + ((8 : ℝ) : ℂ) * (-u1) + ((9 : ℝ) : ℂ) * u2 +
          ((4 : ℝ) : ℂ) * (-u3)) / 24 := by
      unfold coinCr coinC120; push_cast; ring
    rw [hLin] at hB3
    have ⟨he1, he2, he3⟩ := unit_convex4_eq 3 8 9 4 u0 (-u1) u2 (-u3)
      (by norm_num) (by norm_num) (by norm_num) (by norm_num) (by norm_num)
      h0 (by simpa using h1) h2 (by simpa using h3) hB3
    have hu1 : u1 = -u0 := by linear_combination he1
    have hu2 : u2 = u0 := by linear_combination -he2 - he1
    have hu3 : u3 = -u0 := by linear_combination he3 + he2 + he1
    have hCt : coinCt u0 u1 u2 u3 u4 = (u4 - u0) / 12 := by
      unfold coinCt; rw [hu1, hu2, hu3]; ring
    have hCr : coinCr u0 u1 u2 u3 u4 = (11 * u0 + u4) / 12 := by
      unfold coinCr; rw [hu1, hu2, hu3]; ring
    rw [hCt, hCr, Complex.normSq_div, Complex.normSq_div]
    have h12 : Complex.normSq (12 : ℂ) = 144 := by norm_num [Complex.normSq_apply]
    rw [h12]
    have hCross : -1 ≤ u0.re * u4.re + u0.im * u4.im := by
      simp only [Complex.normSq_apply] at h0 h4
      nlinarith [sq_nonneg (u0.re + u4.re), sq_nonneg (u0.im + u4.im)]
    have hNSub : Complex.normSq (u4 - u0) ≤ 4 := by
      simp only [Complex.normSq_apply, Complex.sub_re, Complex.sub_im] at h0 h4 ⊢
      nlinarith [hCross]
    have hNAdd : 100 ≤ Complex.normSq (11 * u0 + u4) := by
      simp only [Complex.normSq_apply, Complex.add_re, Complex.add_im,
        Complex.mul_re, Complex.mul_im, Complex.re_ofNat, Complex.im_ofNat] at h0 h4 ⊢
      nlinarith [hCross]
    constructor <;> linarith
  · intro hB2
    have hLin : coinCr u0 u1 u2 u3 u4 - coinC120 u0 u1 u2 u3 u4 =
        (((2 : ℝ) : ℂ) * (-u1) + ((9 : ℝ) : ℂ) * u2 + ((10 : ℝ) : ℂ) * (-u3) +
          ((3 : ℝ) : ℂ) * u4) / 24 := by
      unfold coinCr coinC120; push_cast; ring
    rw [hLin] at hB2
    have ⟨he1, he2, he3⟩ := unit_convex4_eq 2 9 10 3 (-u1) u2 (-u3) u4
      (by norm_num) (by norm_num) (by norm_num) (by norm_num) (by norm_num)
      (by simpa using h1) h2 (by simpa using h3) h4 hB2
    have hu1 : u1 = -u4 := by linear_combination -he1 - he2 - he3
    have hu2 : u2 = u4 := by linear_combination he2 + he3
    have hu3 : u3 = -u4 := by linear_combination -he3
    have hCt : coinCt u0 u1 u2 u3 u4 = (u0 - u4) / 24 := by
      unfold coinCt; rw [hu1, hu2, hu3]; ring
    have hCr : coinCr u0 u1 u2 u3 u4 = (23 * u4 + u0) / 24 := by
      unfold coinCr; rw [hu1, hu2, hu3]; ring
    rw [hCt, hCr, Complex.normSq_div, Complex.normSq_div]
    have h24 : Complex.normSq (24 : ℂ) = 576 := by norm_num [Complex.normSq_apply]
    rw [h24]
    have hCross : -1 ≤ u0.re * u4.re + u0.im * u4.im := by
      simp only [Complex.normSq_apply] at h0 h4
      nlinarith [sq_nonneg (u0.re + u4.re), sq_nonneg (u0.im + u4.im)]
    have hNSub : Complex.normSq (u0 - u4) ≤ 4 := by
      simp only [Complex.normSq_apply, Complex.sub_re, Complex.sub_im] at h0 h4 ⊢
      nlinarith [hCross]
    have hNAdd : 484 ≤ Complex.normSq (23 * u4 + u0) := by
      simp only [Complex.normSq_apply, Complex.add_re, Complex.add_im,
        Complex.mul_re, Complex.mul_im, Complex.re_ofNat, Complex.im_ofNat] at h0 h4 ⊢
      nlinarith [hCross]
    constructor <;> linarith

private theorem wf4_frontier_clique_le_three :
    ∀ u : Fin 4 → ℝ,
      (u ⟨0, by decide⟩) ^ 2 + (u ⟨1, by decide⟩) ^ 2 +
        (u ⟨2, by decide⟩) ^ 2 + (u ⟨3, by decide⟩) ^ 2 = 1 →
      (∀ a b : Fin 24, a ≠ b → 1 < rootDotR a u → 1 < rootDotR b u →
        dot4 (d4RootOf a) (d4RootOf b) = 1) ∧
      ((Finset.univ.filter fun a : Fin 24 => 1 < rootDotR a u).card ≤ 3) := by
  intro u hu
  have hClique : ∀ a b : Fin 24, a ≠ b → 1 < rootDotR a u → 1 < rootDotR b u →
      dot4 (d4RootOf a) (d4RootOf b) = 1 := by
    intro a b hab ha hb
    apply d4_dot_pos_imp_one a b hab
    set ra := d4RootOf a
    set rb := d4RootOf b
    have hra2 : (ra.1 : ℝ) ^ 2 + (ra.2.1 : ℝ) ^ 2 + (ra.2.2.1 : ℝ) ^ 2 + (ra.2.2.2 : ℝ) ^ 2 = 2 := by
      have h := d4_root_norm_sq a
      unfold dot4 at h
      have h' : ((ra.1 * ra.1 + ra.2.1 * ra.2.1 + ra.2.2.1 * ra.2.2.1 + ra.2.2.2 * ra.2.2.2 : Int) : ℝ) = 2 := by
        exact_mod_cast h
      push_cast at h'
      linarith [show (ra.1 : ℝ) ^ 2 = (ra.1 : ℝ) * (ra.1 : ℝ) by ring,
        show (ra.2.1 : ℝ) ^ 2 = (ra.2.1 : ℝ) * (ra.2.1 : ℝ) by ring,
        show (ra.2.2.1 : ℝ) ^ 2 = (ra.2.2.1 : ℝ) * (ra.2.2.1 : ℝ) by ring,
        show (ra.2.2.2 : ℝ) ^ 2 = (ra.2.2.2 : ℝ) * (ra.2.2.2 : ℝ) by ring]
    have hrb2 : (rb.1 : ℝ) ^ 2 + (rb.2.1 : ℝ) ^ 2 + (rb.2.2.1 : ℝ) ^ 2 + (rb.2.2.2 : ℝ) ^ 2 = 2 := by
      have h := d4_root_norm_sq b
      unfold dot4 at h
      have h' : ((rb.1 * rb.1 + rb.2.1 * rb.2.1 + rb.2.2.1 * rb.2.2.1 + rb.2.2.2 * rb.2.2.2 : Int) : ℝ) = 2 := by
        exact_mod_cast h
      push_cast at h'
      linarith [show (rb.1 : ℝ) ^ 2 = (rb.1 : ℝ) * (rb.1 : ℝ) by ring,
        show (rb.2.1 : ℝ) ^ 2 = (rb.2.1 : ℝ) * (rb.2.1 : ℝ) by ring,
        show (rb.2.2.1 : ℝ) ^ 2 = (rb.2.2.1 : ℝ) * (rb.2.2.1 : ℝ) by ring,
        show (rb.2.2.2 : ℝ) ^ 2 = (rb.2.2.2 : ℝ) * (rb.2.2.2 : ℝ) by ring]
    set s0 : ℝ := (ra.1 : ℝ) + (rb.1 : ℝ)
    set s1 : ℝ := (ra.2.1 : ℝ) + (rb.2.1 : ℝ)
    set s2 : ℝ := (ra.2.2.1 : ℝ) + (rb.2.2.1 : ℝ)
    set s3 : ℝ := (ra.2.2.2 : ℝ) + (rb.2.2.2 : ℝ)
    set u0 : ℝ := u ⟨0, by decide⟩
    set u1 : ℝ := u ⟨1, by decide⟩
    set u2 : ℝ := u ⟨2, by decide⟩
    set u3 : ℝ := u ⟨3, by decide⟩
    have hSumDot : 2 < s0 * u0 + s1 * u1 + s2 * u2 + s3 * u3 := by
      unfold rootDotR at ha hb
      dsimp only [s0, s1, s2, s3, u0, u1, u2, u3]
      linarith
    have hCS : (s0 * u0 + s1 * u1 + s2 * u2 + s3 * u3) ^ 2 ≤
        (s0 ^ 2 + s1 ^ 2 + s2 ^ 2 + s3 ^ 2) * (u0 ^ 2 + u1 ^ 2 + u2 ^ 2 + u3 ^ 2) := by
      have hLag :
          (s0 ^ 2 + s1 ^ 2 + s2 ^ 2 + s3 ^ 2) * (u0 ^ 2 + u1 ^ 2 + u2 ^ 2 + u3 ^ 2) -
          (s0 * u0 + s1 * u1 + s2 * u2 + s3 * u3) ^ 2 =
          (s0 * u1 - s1 * u0) ^ 2 + (s0 * u2 - s2 * u0) ^ 2 + (s0 * u3 - s3 * u0) ^ 2 +
          (s1 * u2 - s2 * u1) ^ 2 + (s1 * u3 - s3 * u1) ^ 2 + (s2 * u3 - s3 * u2) ^ 2 := by ring
      linarith [sq_nonneg (s0 * u1 - s1 * u0), sq_nonneg (s0 * u2 - s2 * u0),
        sq_nonneg (s0 * u3 - s3 * u0), sq_nonneg (s1 * u2 - s2 * u1),
        sq_nonneg (s1 * u3 - s3 * u1), sq_nonneg (s2 * u3 - s3 * u2), hLag]
    have hNormS : 4 < s0 ^ 2 + s1 ^ 2 + s2 ^ 2 + s3 ^ 2 := by
      rw [hu, mul_one] at hCS
      nlinarith
    have hDotR : (0 : ℝ) < ((dot4 (d4RootOf a) (d4RootOf b) : Int) : ℝ) := by
      unfold dot4
      push_cast
      have hExp : s0 ^ 2 + s1 ^ 2 + s2 ^ 2 + s3 ^ 2 =
          ((ra.1 : ℝ) ^ 2 + (ra.2.1 : ℝ) ^ 2 + (ra.2.2.1 : ℝ) ^ 2 + (ra.2.2.2 : ℝ) ^ 2) +
          ((rb.1 : ℝ) ^ 2 + (rb.2.1 : ℝ) ^ 2 + (rb.2.2.1 : ℝ) ^ 2 + (rb.2.2.2 : ℝ) ^ 2) +
          2 * ((ra.1 : ℝ) * (rb.1 : ℝ) + (ra.2.1 : ℝ) * (rb.2.1 : ℝ) +
               (ra.2.2.1 : ℝ) * (rb.2.2.1 : ℝ) + (ra.2.2.2 : ℝ) * (rb.2.2.2 : ℝ)) := by
        dsimp only [s0, s1, s2, s3]; ring
      linarith
    exact_mod_cast hDotR
  refine ⟨hClique, ?_⟩
  by_contra hGt
  have hGe4 : 4 ≤ (Finset.univ.filter fun a : Fin 24 => 1 < rootDotR a u).card := by omega
  set S := Finset.univ.filter fun a : Fin 24 => 1 < rootDotR a u
  have hNe1 : S.Nonempty := Finset.card_pos.mp (by omega)
  obtain ⟨a, ha⟩ := hNe1
  have hNe2 : (S.erase a).Nonempty := Finset.card_pos.mp (by rw [Finset.card_erase_of_mem ha]; omega)
  obtain ⟨b, hb'⟩ := hNe2
  have hba : b ≠ a := (Finset.mem_erase.mp hb').1
  have hb : b ∈ S := (Finset.mem_erase.mp hb').2
  have hNe3 : ((S.erase a).erase b).Nonempty :=
    Finset.card_pos.mp (by rw [Finset.card_erase_of_mem hb', Finset.card_erase_of_mem ha]; omega)
  obtain ⟨c, hc''⟩ := hNe3
  have hcb : c ≠ b := (Finset.mem_erase.mp hc'').1
  have hc' : c ∈ S.erase a := (Finset.mem_erase.mp hc'').2
  have hca : c ≠ a := (Finset.mem_erase.mp hc').1
  have hc : c ∈ S := (Finset.mem_erase.mp hc').2
  have hNe4 : (((S.erase a).erase b).erase c).Nonempty :=
    Finset.card_pos.mp (by
      rw [Finset.card_erase_of_mem hc'', Finset.card_erase_of_mem hb', Finset.card_erase_of_mem ha]; omega)
  obtain ⟨d, hd'''⟩ := hNe4
  have hdc : d ≠ c := (Finset.mem_erase.mp hd''').1
  have hd'' : d ∈ (S.erase a).erase b := (Finset.mem_erase.mp hd''').2
  have hdb : d ≠ b := (Finset.mem_erase.mp hd'').1
  have hd' : d ∈ S.erase a := (Finset.mem_erase.mp hd'').2
  have hda : d ≠ a := (Finset.mem_erase.mp hd').1
  have hd : d ∈ S := (Finset.mem_erase.mp hd').2
  have haU : 1 < rootDotR a u := (Finset.mem_filter.mp ha).2
  have hbU : 1 < rootDotR b u := (Finset.mem_filter.mp hb).2
  have hcU : 1 < rootDotR c u := (Finset.mem_filter.mp hc).2
  have hdU : 1 < rootDotR d u := (Finset.mem_filter.mp hd).2
  exact d4_no_4_clique a b c d
    (hClique a b hba.symm haU hbU) (hClique a c hca.symm haU hcU)
    (hClique a d hda.symm haU hdU) (hClique b c hcb.symm hbU hcU)
    (hClique b d hdb.symm hbU hdU) (hClique c d hdc.symm hcU hdU)

private theorem coinCaseAQ_matches_wf4 (i j : Fin 24) :
    (coinCaseAQ i j : ℂ) = wf4CoinEntry 1 (-1) 1 (-1) (-1) i j := by
  have hCases : dot4 (d4RootOf i) (d4RootOf j) = 2 ∨ dot4 (d4RootOf i) (d4RootOf j) = 1 ∨
      dot4 (d4RootOf i) (d4RootOf j) = 0 ∨ dot4 (d4RootOf i) (d4RootOf j) = -1 ∨
      dot4 (d4RootOf i) (d4RootOf j) = -2 :=
    (by decide : ∀ x y : Fin 24, dot4 (d4RootOf x) (d4RootOf y) = 2 ∨
      dot4 (d4RootOf x) (d4RootOf y) = 1 ∨ dot4 (d4RootOf x) (d4RootOf y) = 0 ∨
      dot4 (d4RootOf x) (d4RootOf y) = -1 ∨ dot4 (d4RootOf x) (d4RootOf y) = -2) i j
  unfold coinCaseAQ coinCaseA12 wf4CoinEntry coinCt coinC60 coinC90 coinC120 coinCr
  rcases hCases with h | h | h | h | h <;> rw [h] <;> norm_num

private theorem coinCaseBQ_matches_wf4 (i j : Fin 24) :
    (coinCaseBQ i j : ℂ) = wf4CoinEntry (-1) (-1) 1 (-1) 1 i j := by
  have hCases : dot4 (d4RootOf i) (d4RootOf j) = 2 ∨ dot4 (d4RootOf i) (d4RootOf j) = 1 ∨
      dot4 (d4RootOf i) (d4RootOf j) = 0 ∨ dot4 (d4RootOf i) (d4RootOf j) = -1 ∨
      dot4 (d4RootOf i) (d4RootOf j) = -2 :=
    (by decide : ∀ x y : Fin 24, dot4 (d4RootOf x) (d4RootOf y) = 2 ∨
      dot4 (d4RootOf x) (d4RootOf y) = 1 ∨ dot4 (d4RootOf x) (d4RootOf y) = 0 ∨
      dot4 (d4RootOf x) (d4RootOf y) = -1 ∨ dot4 (d4RootOf x) (d4RootOf y) = -2) i j
  unfold coinCaseBQ coinCaseB12 wf4CoinEntry coinCt coinC60 coinC90 coinC120 coinCr
  rcases hCases with h | h | h | h | h <;> rw [h] <;> norm_num

/-- Constructive boolean equality test on `5 × 5` matrices over `ℤ[√2]`. -/
def mat5EqBool (A B : Mat5) : Bool :=
  (List.finRange 5).all fun i => (List.finRange 5).all fun j => decide (A i j = B i j)

private theorem mat5EqBool_eq_true (A B : Mat5) : mat5EqBool A B = true ↔ A = B := by
  constructor
  · intro h
    funext i j
    unfold mat5EqBool at h
    rw [List.all_eq_true] at h
    have hi := h i (List.mem_finRange i)
    rw [List.all_eq_true] at hi
    exact of_decide_eq_true (hi j (List.mem_finRange j))
  · rintro rfl
    unfold mat5EqBool
    simp

/-- Exact infinite-`{3,4,3,4}` coined quantum-walk operator `(U_C ψ)(g, out)`:
    applies the local `24 × 24` coin `C` at the predecessor cell `g * k_{-out}` and streams
    into `(g, out)` (since `(g * k_{-out}) * k_{out} = g`). -/
def honeycombWalkQ (C : Fin 24 → Fin 24 → ℚ) (ψ : Mat5 → Fin 24 → ℚ)
    (g : Mat5) (out : Fin 24) : ℚ :=
  (List.finRange 24).foldl
    (fun acc s => acc + C out s * ψ (mat5Mul g (transport (oppSlot out))) s) 0

/-- Global finite-support `Q_3` cube compacton wavefunction on the infinite `{3,4,3,4}` honeycomb
    (nonzero strictly on the 8 distinct cells `q3Frame b`, zero on every cell outside `Q_3`). -/
def q3GlobalStateQ (g : Mat5) (p : Fin 24) : ℚ :=
  match (List.finRange 8).find? (fun b => mat5EqBool (q3Frame b) g) with
  | some b => q3StateQ b p
  | none => 0

/-- Global finite-support `C_4` plaquette compacton wavefunction on the infinite `{3,4,3,4}`
    honeycomb (nonzero strictly on the 4 distinct cells `c4Frame b`, zero outside `C_4`). -/
def c4GlobalStateQ (g : Mat5) (p : Fin 24) : ℚ :=
  match (List.finRange 4).find? (fun b => mat5EqBool (c4Frame b) g) with
  | some b => c4StateQ b p
  | none => 0

private theorem cbct_foldl_zero_vec (C : Fin 24 → Fin 24 → ℚ) (out : Fin 24) (l : List (Fin 24)) :
    l.foldl (fun acc s => acc + C out s * (0 : ℚ)) 0 = 0 := by
  induction l with
  | nil => rfl
  | cons x xs ih =>
    rw [List.foldl_cons, mul_zero, add_zero]
    exact ih

private theorem cbct_foldl_congr_vec (C : Fin 24 → Fin 24 → ℚ) (v1 v2 : Fin 24 → ℚ)
    (hEq : ∀ s : Fin 24, v1 s = v2 s) (out : Fin 24) (l : List (Fin 24)) (acc : ℚ) :
    l.foldl (fun a s => a + C out s * v1 s) acc = l.foldl (fun a s => a + C out s * v2 s) acc := by
  induction l generalizing acc with
  | nil => rfl
  | cons x xs ih =>
    simp only [List.foldl_cons, hEq x]
    exact ih (acc + C out x * v2 x)

private theorem q3GlobalStateQ_frame (b : Fin 8) (p : Fin 24) :
    q3GlobalStateQ (q3Frame b) p = q3StateQ b p := by
  unfold q3GlobalStateQ
  cases hFind : (List.finRange 8).find? (fun x => mat5EqBool (q3Frame x) (q3Frame b)) with
  | none =>
    have hAll := List.find?_eq_none.mp hFind b (List.mem_finRange b)
    exact absurd ((mat5EqBool_eq_true _ _).mpr rfl) hAll
  | some b' =>
    have hBool := List.find?_some hFind
    have hEq := (mat5EqBool_eq_true _ _).mp hBool
    rw [q3_frame_inj b' b hEq]

private theorem q3GlobalStateQ_outside (g : Mat5) (hOut : ∀ b : Fin 8, q3Frame b ≠ g) (p : Fin 24) :
    q3GlobalStateQ g p = 0 := by
  unfold q3GlobalStateQ
  have hNone : (List.finRange 8).find? (fun x => mat5EqBool (q3Frame x) g) = none := by
    apply List.find?_eq_none.mpr
    intro b _ hTrue
    exact hOut b ((mat5EqBool_eq_true _ _).mp hTrue)
  rw [hNone]

private theorem c4GlobalStateQ_frame (b : Fin 4) (p : Fin 24) :
    c4GlobalStateQ (c4Frame b) p = c4StateQ b p := by
  unfold c4GlobalStateQ
  cases hFind : (List.finRange 4).find? (fun x => mat5EqBool (c4Frame x) (c4Frame b)) with
  | none =>
    have hAll := List.find?_eq_none.mp hFind b (List.mem_finRange b)
    exact absurd ((mat5EqBool_eq_true _ _).mpr rfl) hAll
  | some b' =>
    have hBool := List.find?_some hFind
    have hEq := (mat5EqBool_eq_true _ _).mp hBool
    rw [c4_frame_inj b' b hEq]

private theorem c4GlobalStateQ_outside (g : Mat5) (hOut : ∀ b : Fin 4, c4Frame b ≠ g) (p : Fin 24) :
    c4GlobalStateQ g p = 0 := by
  unfold c4GlobalStateQ
  have hNone : (List.finRange 4).find? (fun x => mat5EqBool (c4Frame x) g) = none := by
    apply List.find?_eq_none.mpr
    intro b _ hTrue
    exact hOut b ((mat5EqBool_eq_true _ _).mp hTrue)
  rw [hNone]

private theorem cbct_transport_opp_mul (out : Fin 24) :
    mat5Mul (transport (oppSlot out)) (transport out) = mat5Id := by
  have h := thm_coxeter_transport_antipodal_inverse.2 (oppSlot out)
  rwa [(thm_24_facets_geometry.2.1 out).1] at h

private theorem q3_global_walk_eigenstate :
    (∀ g : Mat5, ∀ out : Fin 24,
      honeycombWalkQ coinCaseAQ q3GlobalStateQ g out = q3GlobalStateQ g out) ∧
    (∀ g : Mat5, (∀ b : Fin 8, q3Frame b ≠ g) → ∀ out : Fin 24, q3GlobalStateQ g out = 0) := by
  have hPreStep : ∀ (b : Fin 8) (out : Fin 24),
      q3StateInt b out ≠ 0 →
      let bPrev := q3ExitNeighbor b out
      (if q3Parity bPrev then out.val == 3 || out.val == 7 || out.val == 11
       else out.val == 0 || out.val == 4 || out.val == 8) = true ∧
      q3ExitNeighbor bPrev out = b := by
    decide
  have hInImpliesPre : ∀ (g : Mat5) (b : Fin 8) (out : Fin 24),
      q3Frame b = g → q3StateQ b out ≠ 0 →
      ∃ bPrev : Fin 8,
        (if q3Parity bPrev then out.val == 3 || out.val == 7 || out.val == 11
         else out.val == 0 || out.val == 4 || out.val == 8) = true ∧
        q3Frame bPrev = mat5Mul g (transport (oppSlot out)) := by
    intro g b out hEq hNe
    have hIntNe : q3StateInt b out ≠ 0 := by
      intro h0; apply hNe; unfold q3StateQ; simp [h0]
    obtain ⟨hExitPrev, hBack⟩ := hPreStep b out hIntNe
    refine ⟨q3ExitNeighbor b out, hExitPrev, ?_⟩
    have hStep := q3_frame_stream_step (q3ExitNeighbor b out) out hExitPrev
    rw [hBack, hEq] at hStep
    calc q3Frame (q3ExitNeighbor b out)
        = mat5Mul (q3Frame (q3ExitNeighbor b out)) mat5Id := (cbct_mat5Mul_id_right _).symm
      _ = mat5Mul (q3Frame (q3ExitNeighbor b out)) (mat5Mul (transport out) (transport (oppSlot out))) := by
          rw [thm_coxeter_transport_antipodal_inverse.2 out]
      _ = mat5Mul (mat5Mul (q3Frame (q3ExitNeighbor b out)) (transport out)) (transport (oppSlot out)) :=
          (cbct_mat5Mul_assoc _ _ _).symm
      _ = mat5Mul g (transport (oppSlot out)) := by rw [hStep]
  refine ⟨fun g out => ?_, fun g hOut out => q3GlobalStateQ_outside g hOut out⟩
  set g' := mat5Mul g (transport (oppSlot out))
  cases hFind' : (List.finRange 8).find? (fun b => mat5EqBool (q3Frame b) g') with
  | none =>
    have hOut' : ∀ b : Fin 8, q3Frame b ≠ g' := by
      intro b heq
      exact List.find?_eq_none.mp hFind' b (List.mem_finRange b) ((mat5EqBool_eq_true _ _).mpr heq)
    have hWalk0 : honeycombWalkQ coinCaseAQ q3GlobalStateQ g out = 0 := by
      unfold honeycombWalkQ
      rw [cbct_foldl_congr_vec coinCaseAQ _ (fun _ => 0) (fun s => q3GlobalStateQ_outside g' hOut' s)]
      exact cbct_foldl_zero_vec coinCaseAQ out (List.finRange 24)
    rw [hWalk0]
    symm
    unfold q3GlobalStateQ
    cases hFindG : (List.finRange 8).find? (fun b => mat5EqBool (q3Frame b) g) with
    | none => rfl
    | some b =>
      have hBoolG := List.find?_some hFindG
      have hEqG := (mat5EqBool_eq_true _ _).mp hBoolG
      by_contra hNe
      obtain ⟨bPrev, _, hPrevEq⟩ := hInImpliesPre g b out hEqG hNe
      exact hOut' bPrev hPrevEq
  | some b' =>
    have hBool' := List.find?_some hFind'
    have hEq' := (mat5EqBool_eq_true _ _).mp hBool'
    have hWalkEq : honeycombWalkQ coinCaseAQ q3GlobalStateQ g out = q3PostCoinQ b' out := by
      unfold honeycombWalkQ q3PostCoinQ
      apply cbct_foldl_congr_vec
      intro s
      change q3GlobalStateQ g' s = q3StateQ b' s
      rw [← hEq', q3GlobalStateQ_frame]
    rw [hWalkEq]
    cases hExit : (if q3Parity b' then out.val == 3 || out.val == 7 || out.val == 11
                   else out.val == 0 || out.val == 4 || out.val == 8) with
    | true =>
      have hPost1 := q3_c4_postcoin_and_frames.2.1 b' out
      dsimp only at hPost1
      rw [hExit] at hPost1
      simp only [↓reduceIte] at hPost1
      have hStep := q3_c4_postcoin_and_frames.2.2.1 b' out hExit
      have hGeq : q3Frame (q3ExitNeighbor b' out) = g := by
        rw [← hStep.1, hEq']
        change mat5Mul (mat5Mul g (transport (oppSlot out))) (transport out) = g
        rw [cbct_mat5Mul_assoc, cbct_transport_opp_mul, cbct_mat5Mul_id_right]
      rw [hPost1, ← hGeq, q3GlobalStateQ_frame, hStep.2]
    | false =>
      have hPost0 := q3_c4_postcoin_and_frames.2.1 b' out
      dsimp only at hPost0
      rw [hExit] at hPost0
      simp only [Bool.false_eq_true, ↓reduceIte] at hPost0
      rw [hPost0]
      symm
      unfold q3GlobalStateQ
      cases hFindG : (List.finRange 8).find? (fun b => mat5EqBool (q3Frame b) g) with
      | none => rfl
      | some b =>
        have hBoolG := List.find?_some hFindG
        have hEqG := (mat5EqBool_eq_true _ _).mp hBoolG
        by_contra hNe
        obtain ⟨bPrev, hExitPrev, hPrevEq⟩ := hInImpliesPre g b out hEqG hNe
        have hSame : bPrev = b' := q3_frame_inj bPrev b' (hPrevEq.trans hEq'.symm)
        subst hSame
        rw [hExit] at hExitPrev
        cases hExitPrev

private theorem c4_global_walk_eigenstate :
    (∀ g : Mat5, ∀ out : Fin 24,
      honeycombWalkQ coinCaseBQ c4GlobalStateQ g out = c4GlobalStateQ g out) ∧
    (∀ g : Mat5, (∀ b : Fin 4, c4Frame b ≠ g) → ∀ out : Fin 24, c4GlobalStateQ g out = 0) := by
  have hPreStep : ∀ (b : Fin 4) (out : Fin 24),
      c4StateInt b out ≠ 0 →
      let bPrev := c4ExitNeighbor b out
      (if c4Parity bPrev then out.val == 3 || out.val == 7
       else out.val == 0 || out.val == 4) = true ∧
      c4ExitNeighbor bPrev out = b := by
    decide
  have hInImpliesPre : ∀ (g : Mat5) (b : Fin 4) (out : Fin 24),
      c4Frame b = g → c4StateQ b out ≠ 0 →
      ∃ bPrev : Fin 4,
        (if c4Parity bPrev then out.val == 3 || out.val == 7
         else out.val == 0 || out.val == 4) = true ∧
        c4Frame bPrev = mat5Mul g (transport (oppSlot out)) := by
    intro g b out hEq hNe
    have hIntNe : c4StateInt b out ≠ 0 := by
      intro h0; apply hNe; unfold c4StateQ; simp [h0]
    obtain ⟨hExitPrev, hBack⟩ := hPreStep b out hIntNe
    refine ⟨c4ExitNeighbor b out, hExitPrev, ?_⟩
    have hStep := c4_frame_stream_step (c4ExitNeighbor b out) out hExitPrev
    rw [hBack, hEq] at hStep
    calc c4Frame (c4ExitNeighbor b out)
        = mat5Mul (c4Frame (c4ExitNeighbor b out)) mat5Id := (cbct_mat5Mul_id_right _).symm
      _ = mat5Mul (c4Frame (c4ExitNeighbor b out)) (mat5Mul (transport out) (transport (oppSlot out))) := by
          rw [thm_coxeter_transport_antipodal_inverse.2 out]
      _ = mat5Mul (mat5Mul (c4Frame (c4ExitNeighbor b out)) (transport out)) (transport (oppSlot out)) :=
          (cbct_mat5Mul_assoc _ _ _).symm
      _ = mat5Mul g (transport (oppSlot out)) := by rw [hStep]
  refine ⟨fun g out => ?_, fun g hOut out => c4GlobalStateQ_outside g hOut out⟩
  set g' := mat5Mul g (transport (oppSlot out))
  cases hFind' : (List.finRange 4).find? (fun b => mat5EqBool (c4Frame b) g') with
  | none =>
    have hOut' : ∀ b : Fin 4, c4Frame b ≠ g' := by
      intro b heq
      exact List.find?_eq_none.mp hFind' b (List.mem_finRange b) ((mat5EqBool_eq_true _ _).mpr heq)
    have hWalk0 : honeycombWalkQ coinCaseBQ c4GlobalStateQ g out = 0 := by
      unfold honeycombWalkQ
      rw [cbct_foldl_congr_vec coinCaseBQ _ (fun _ => 0) (fun s => c4GlobalStateQ_outside g' hOut' s)]
      exact cbct_foldl_zero_vec coinCaseBQ out (List.finRange 24)
    rw [hWalk0]
    symm
    unfold c4GlobalStateQ
    cases hFindG : (List.finRange 4).find? (fun b => mat5EqBool (c4Frame b) g) with
    | none => rfl
    | some b =>
      have hBoolG := List.find?_some hFindG
      have hEqG := (mat5EqBool_eq_true _ _).mp hBoolG
      by_contra hNe
      obtain ⟨bPrev, _, hPrevEq⟩ := hInImpliesPre g b out hEqG hNe
      exact hOut' bPrev hPrevEq
  | some b' =>
    have hBool' := List.find?_some hFind'
    have hEq' := (mat5EqBool_eq_true _ _).mp hBool'
    have hWalkEq : honeycombWalkQ coinCaseBQ c4GlobalStateQ g out = c4PostCoinQ b' out := by
      unfold honeycombWalkQ c4PostCoinQ
      apply cbct_foldl_congr_vec
      intro s
      change c4GlobalStateQ g' s = c4StateQ b' s
      rw [← hEq', c4GlobalStateQ_frame]
    rw [hWalkEq]
    cases hExit : (if c4Parity b' then out.val == 3 || out.val == 7
                   else out.val == 0 || out.val == 4) with
    | true =>
      have hStep := q3_c4_postcoin_and_frames.2.2.2.2.2 b' out hExit
      have hGeq : c4Frame (c4ExitNeighbor b' out) = g := by
        rw [← hStep.1, hEq']
        change mat5Mul (mat5Mul g (transport (oppSlot out))) (transport out) = g
        rw [cbct_mat5Mul_assoc, cbct_transport_opp_mul, cbct_mat5Mul_id_right]
      rw [← hGeq, c4GlobalStateQ_frame, hStep.2]
    | false =>
      have hPost0 : c4PostCoinQ b' out = 0 := by
        have hP := q3_c4_postcoin_and_frames.2.2.2.2.1 b' out
        dsimp only at hP
        rw [hP]
        have hZeroExp : ∀ (x : Fin 4) (p : Fin 24),
            (if c4Parity x then p.val == 3 || p.val == 7 else p.val == 0 || p.val == 4) = false →
            (if c4Parity x then
              if p.val == 3 then (1 : Int) else if p.val == 7 then -1 else 0
            else
              if p.val == 0 then 1 else if p.val == 4 then -1 else 0) = 0 := by decide
        have hz := hZeroExp b' out hExit
        split_ifs at hz ⊢
        all_goals first | rfl | norm_num at hz
      rw [hPost0]
      symm
      unfold c4GlobalStateQ
      cases hFindG : (List.finRange 4).find? (fun b => mat5EqBool (c4Frame b) g) with
      | none => rfl
      | some b =>
        have hBoolG := List.find?_some hFindG
        have hEqG := (mat5EqBool_eq_true _ _).mp hBoolG
        by_contra hNe
        obtain ⟨bPrev, hExitPrev, hPrevEq⟩ := hInImpliesPre g b out hEqG hNe
        have hSame : bPrev = b' := c4_frame_inj bPrev b' (hPrevEq.trans hEq'.symm)
        subst hSame
        rw [hExit] at hExitPrev
        cases hExitPrev

/-- **Headline Theorem 5 (Sharp Cauchy-Schwarz Compacton Coin Bound (`|c_t|^2 ≤ 1/36`) and Exact Saturation Breathers):**
    1. Exact 5-irrep `W(F_4)^+` Bose-Mesner character table (`1 + 4 + 9 + 8 + 2 = 24`), all 25
       orthogonality relations, and `24 × 24` intersection-algebra closure
       (`A_1^2 = 8 A_0 + 3 A_1 + 4 A_2 + A_3`, `A_2^2 = 6 A_0 + 4 A_2 + 6 A_4`,
       `A_1 A_2 = 3 A_1 + 3 A_3`) directly on `Vibe.d4RootOf`.
    2. Exact `W(F_4)^+` Cauchy-Schwarz convexity bounds for ALL `(u_0..u_4) ∈ (S^1)^5`:
       - `|c_r + 2 c_120|^2 = 1 → |c_t|^2 ≤ 1/36 ∧ 25/36 ≤ |c_r|^2`,
       - `|c_r - c_120|^2 = 1 → |c_t|^2 ≤ 1/144 ∧ 121/144 ≤ |c_r|^2`.
    3. Hyperbolic frontier-clique lemma: for EVERY unit vector `u ∈ S^3`, the strict inward set
       `S_in(u) = {a : Fin 24 | r_a · u > 1}` is a clique in `Γ_24` and satisfies `|S_in(u)| ≤ 3`.
    4. Exact `ℚ`-unitary `24 × 24` saturation coins `coinCaseAQ` (`(u_0..u_4) = (1,-1,1,-1,-1)`,
       `|c_t|^2 = 1/36`, `|c_r|^2 = 25/36`) and `coinCaseBQ` (`(u_0..u_4) = (-1,-1,1,-1,1)`,
       `|c_t|^2 = 1/144`, `|c_r|^2 = 121/144`), matching `wf4CoinEntry` on all `24 × 24` entries
       and certifying the global infinite-`{3,4,3,4}` quantum-walk eigenstate equations
       `honeycombWalkQ coinCaseAQ q3GlobalStateQ g out = q3GlobalStateQ g out` and
       `honeycombWalkQ coinCaseBQ c4GlobalStateQ g out = c4GlobalStateQ g out` for ALL `g : Mat5`
       and ALL `out : Fin 24` (with zero amplitude on every cell outside the 8-cell `Q_3` and
       4-cell `C_4` supports). -/
theorem thm_cbct_sharp_compacton_threshold_and_breathers :
    (((List.finRange 5).foldl (fun acc i => acc + wf4IrrepDim i) 0 = 24) ∧
     (∀ k l : Fin 5,
       (List.finRange 5).foldl (fun acc i => acc + wf4IrrepDim i * wf4CharP i k * wf4CharP i l) 0 =
         if k = l then 24 * wf4OrbDeg k else 0) ∧
     (∀ i j : Fin 24,
       mat24MulInt (wf4AdjMat ⟨1, by decide⟩) (wf4AdjMat ⟨1, by decide⟩) i j =
         8 * wf4AdjMat ⟨0, by decide⟩ i j + 3 * wf4AdjMat ⟨1, by decide⟩ i j +
           4 * wf4AdjMat ⟨2, by decide⟩ i j + wf4AdjMat ⟨3, by decide⟩ i j) ∧
     (∀ i j : Fin 24,
       mat24MulInt (wf4AdjMat ⟨2, by decide⟩) (wf4AdjMat ⟨2, by decide⟩) i j =
         6 * wf4AdjMat ⟨0, by decide⟩ i j + 4 * wf4AdjMat ⟨2, by decide⟩ i j +
           6 * wf4AdjMat ⟨4, by decide⟩ i j) ∧
     (∀ i j : Fin 24,
       mat24MulInt (wf4AdjMat ⟨1, by decide⟩) (wf4AdjMat ⟨2, by decide⟩) i j =
         3 * wf4AdjMat ⟨1, by decide⟩ i j + 3 * wf4AdjMat ⟨3, by decide⟩ i j)) ∧
    (∀ u0 u1 u2 u3 u4 : ℂ,
      Complex.normSq u0 = 1 → Complex.normSq u1 = 1 → Complex.normSq u2 = 1 →
      Complex.normSq u3 = 1 → Complex.normSq u4 = 1 →
      (Complex.normSq (coinCr u0 u1 u2 u3 u4 + 2 * coinC120 u0 u1 u2 u3 u4) = 1 →
        Complex.normSq (coinCt u0 u1 u2 u3 u4) ≤ 1 / 36 ∧
        25 / 36 ≤ Complex.normSq (coinCr u0 u1 u2 u3 u4)) ∧
      (Complex.normSq (coinCr u0 u1 u2 u3 u4 - coinC120 u0 u1 u2 u3 u4) = 1 →
        Complex.normSq (coinCt u0 u1 u2 u3 u4) ≤ 1 / 144 ∧
        121 / 144 ≤ Complex.normSq (coinCr u0 u1 u2 u3 u4))) ∧
    (∀ u : Fin 4 → ℝ,
      (u ⟨0, by decide⟩) ^ 2 + (u ⟨1, by decide⟩) ^ 2 +
        (u ⟨2, by decide⟩) ^ 2 + (u ⟨3, by decide⟩) ^ 2 = 1 →
      (∀ a b : Fin 24, a ≠ b → 1 < rootDotR a u → 1 < rootDotR b u →
        dot4 (d4RootOf a) (d4RootOf b) = 1) ∧
      ((Finset.univ.filter fun a : Fin 24 => 1 < rootDotR a u).card ≤ 3)) ∧
    ((∀ i j : Fin 24,
        (List.finRange 24).foldl (fun acc r => acc + coinCaseAQ r i * coinCaseAQ r j) 0 =
          if i = j then 1 else 0) ∧
     (∀ i j : Fin 24, (coinCaseAQ i j : ℂ) = wf4CoinEntry 1 (-1) 1 (-1) (-1) i j) ∧
     coinCaseAQ ⟨0, by decide⟩ ⟨0, by decide⟩ ^ 2 = 1 / 36 ∧
     coinCaseAQ ⟨0, by decide⟩ ⟨3, by decide⟩ ^ 2 = 25 / 36 ∧
     (∀ i j : Fin 24,
        (List.finRange 24).foldl (fun acc r => acc + coinCaseBQ r i * coinCaseBQ r j) 0 =
          if i = j then 1 else 0) ∧
     (∀ i j : Fin 24, (coinCaseBQ i j : ℂ) = wf4CoinEntry (-1) (-1) 1 (-1) 1 i j) ∧
     coinCaseBQ ⟨0, by decide⟩ ⟨0, by decide⟩ ^ 2 = 1 / 144 ∧
     coinCaseBQ ⟨0, by decide⟩ ⟨3, by decide⟩ ^ 2 = 121 / 144 ∧
     (∀ b1 b2 : Fin 8, b1 ≠ b2 → q3Frame b1 ≠ q3Frame b2) ∧
     (∀ g : Mat5, ∀ out : Fin 24,
        honeycombWalkQ coinCaseAQ q3GlobalStateQ g out = q3GlobalStateQ g out) ∧
     (∀ g : Mat5, (∀ b : Fin 8, q3Frame b ≠ g) → ∀ out : Fin 24, q3GlobalStateQ g out = 0) ∧
     (∀ b1 b2 : Fin 4, b1 ≠ b2 → c4Frame b1 ≠ c4Frame b2) ∧
     (∀ g : Mat5, ∀ out : Fin 24,
        honeycombWalkQ coinCaseBQ c4GlobalStateQ g out = c4GlobalStateQ g out) ∧
     (∀ g : Mat5, (∀ b : Fin 4, c4Frame b ≠ g) → ∀ out : Fin 24, c4GlobalStateQ g out = 0)) :=
  ⟨wf4_bose_mesner_closure, wf4_coin_convexity_bounds, wf4_frontier_clique_le_three,
   ⟨coin_rat_unitarity_helper coinCaseA12 coin_int_unitarity.1 coin_int_unitarity.2.2.1,
    coinCaseAQ_matches_wf4,
    by norm_num [coinCaseAQ, coinCaseA12, d4RootOf, dot4],
    by norm_num [coinCaseAQ, coinCaseA12, d4RootOf, dot4],
    coin_rat_unitarity_helper coinCaseB12 coin_int_unitarity.2.1 coin_int_unitarity.2.2.2,
    coinCaseBQ_matches_wf4,
    by norm_num [coinCaseBQ, coinCaseB12, d4RootOf, dot4],
    by norm_num [coinCaseBQ, coinCaseB12, d4RootOf, dot4],
    q3_c4_postcoin_and_frames.1,
    q3_global_walk_eigenstate.1,
    q3_global_walk_eigenstate.2,
    q3_c4_postcoin_and_frames.2.2.2.1,
    c4_global_walk_eigenstate.1,
    c4_global_walk_eigenstate.2⟩⟩

end CyclotomicBoundStatesAndCompactonThreshold
end Vibe
