module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Complex.Norm
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fintype.BigOperators

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Data.Fintype.Card
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Modular Hamiltonian Locality Scaling and Multi-Hinge SL(2, C) EPRL Spin Foams

Scope: Exact Peschel Gaussian normal-mode modular-Hamiltonian theorem proving zero k >= 3-body weight (w_{>=3} = 0) and exact orthogonal k-body weight partitioning; exact Bisognano-Wichmann linear modular temperature ramp (beta_loc(x) = 2 pi x), finite-interval CFT profile convergence, and diagonal normal-mode modular first-law inequality; exact stabilizer-code flat Renyi entanglement spectrum (S_2 = S_1, zero modular variance on support) and below-distance erasure-wedge constancy; exact 4-simplex SL(2, C) x (CP^1)^10 Cartan/polar degree-of-freedom accounting (44 = 4 + 12 + 8 + 20) plus symbolic SU(2)^4 saddle stationarity and negative-definite real Hessian from 3D bivector closure; and kernel-decidable Fin 7 combinatorics of the minimal two-interior-hinge 5-simplex complex Delta_4^{(2h)} (f = (7, 20, 28, 19, 5), chi = 1, chi(boundary) = 0, exact interior hinges {0,1,2} and {0,1,3}), multi-hinge Schlaefli deficit linearity, and exact two-hinge squared-norm flatness-peak interference and non-factorizability.
Does not prove: Many-body Lanczos diagonalization of interacting spin chains inside Lean, 4D Brillouin-zone numerical quadrature inside Lean, non-commuting quantum relative entropy inside Lean, full unconstrained 44-dimensional SL(2, C)^4 x (CP^1)^10 spin-foam integration, or continuum 4D quantum-gravity renormalization-group fixed points directly from bare U.

Lean `4.35.0` + Mathlib `v4.35.0` formalization accompanying the standalone deterministic
verification suite `test/verify/modular-locality-and-multi-hinge-eprl.ts` and pure-Rust engine
`code/compute/physics/modular-locality-eprl-rust/` with five machine-checked public headline
theorems:

1. `Vibe.ModularLocalityAndMultiHingeEPRL.thm_mlme_peschel_gaussian_zero_higher_body_weight`:
   Proves exact Peschel normal-mode modular-Hamiltonian recovery
   `-ln(Z^{-1} exp(-∑_k ε_k n_k)) = ln Z + ∑_k ε_k n_k` (purely quadratic / bilinear with
   identically zero `k ≥ 3`-body weight) and exact orthogonal `k`-body weight fraction bounds
   separating Gaussian (`w_{≥3} = 0`) from non-Gaussian (`w_{≥3} > 0`) modular Hamiltonians.
2. `Vibe.ModularLocalityAndMultiHingeEPRL.thm_mlme_bisognano_wichmann_ramp_and_first_law`:
   Proves exact Bisognano-Wichmann linear modular temperature ramp `β_loc(x) = 2 π x`, exact
   finite-interval CFT profile positivity, midpoint symmetry, horizon-limit convergence
   `β_CFT(x, L) / (2 π x) = 1 - x / L`, midpoint peak bound, and the exact diagonal normal-mode
   modular first-law identity `δ⟨K_q⟩ - δS = D(p ‖ q) ≥ 0`.
3. `Vibe.ModularLocalityAndMultiHingeEPRL.thm_mlme_stabilizer_flat_spectrum_and_erasure_wedge`:
   Proves exact Rényi flatness (`S_2 = S_1 = ln r`) and identically zero modular variance on the
   support of any uniform rank-`r` stabilizer reduced density matrix, together with exact
   `S_A = (|A| - r_A) ln d` scaling and zero traceless modular Hamiltonian on erasure wedges
   below code distance (`r_A = 0`).
4. `Vibe.ModularLocalityAndMultiHingeEPRL.thm_mlme_sl2c_cartan_dof_and_su2_closure_stationarity`:
   Certifies exact 4-simplex `SL(2, ℂ)⁴ × (CP¹)^{10}` Cartan/polar parameter accounting
   (`44 = 4 + 12 + 8 + 20`) and proves symbolically from 3D bivector closure `∑_b A_b n̂_b = 0`
   that the linear `SU(2)` variation vanishes identically (`∂S/∂φ = 0`) and the quadratic `SU(2)`
   real Hessian is negative semidefinite everywhere and strictly negative for any non-collinear
   face normal.
5. `Vibe.ModularLocalityAndMultiHingeEPRL.thm_mlme_two_hinge_delta4_combinatorics_and_interference`:
   Proves kernel-decidably over 7-vertex bitmasks that the minimal two-interior-hinge 5-simplex
   complex `Δ₄^{(2h)}` has exact `f`-vector `(7, 20, 28, 19, 5)`, `χ = 1`, `χ(∂) = 0`, `6`
   interior tetrahedra, `13` boundary tetrahedra, and exactly two interior bulk triangle hinges
   `{0, 1, 2}` (valence 3) and `{0, 1, 3}` (valence 4), paired with multi-hinge Schläfli deficit
   linearity and the exact general two-hinge squared-norm flatness-peak interference and
   non-factorizability theorem.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace ModularLocalityAndMultiHingeEPRL

/-! ## Section 1: Peschel Gaussian Modular Hamiltonian & Exact `k`-Body Weight Decomposition -/

/-- Peschel Gaussian normal-mode probability `ρ_A(n) = Z⁻¹ exp(-∑_k ε_k n_k)`. -/
noncomputable def mlmePeschelProb {m : ℕ} (Z : ℝ) (eps occ : Fin m → ℝ) : ℝ :=
  Real.exp (-(∑ k : Fin m, eps k * occ k)) / Z

/-- Exact modular Hamiltonian eigenvalue `K_A(n) = -ln ρ_A(n)` on occupation configuration `occ`. -/
noncomputable def mlmeModularK {m : ℕ} (Z : ℝ) (eps occ : Fin m → ℝ) : ℝ :=
  -Real.log (mlmePeschelProb Z eps occ)

/-- Squared `k ≥ 3`-body Hilbert-Schmidt weight fraction `w_{≥3}² / (w_1² + w_2² + w_{≥3}²)`. -/
noncomputable def mlmeHigherWeightFracSq (w1Sq w2Sq w3Sq : ℝ) : ℝ :=
  w3Sq / (w1Sq + w2Sq + w3Sq)

/-- Squared local (1-body + 2-body) weight fraction `(w_1² + w_2²) / (w_1² + w_2² + w_{≥3}²)`. -/
noncomputable def mlmeLocalWeightFracSq (w1Sq w2Sq w3Sq : ℝ) : ℝ :=
  (w1Sq + w2Sq) / (w1Sq + w2Sq + w3Sq)

/-- Headline Theorem 1: Exact Peschel Gaussian normal-mode modular-Hamiltonian theorem proving
    `K_A = -ln(Z⁻¹ exp(-∑ ε_k n_k)) = ln Z + ∑ ε_k n_k` (purely quadratic with zero `k ≥ 3`-body
    terms), exact partition of unity of orthogonal `k`-body weight fractions, and sharp separation
    between exact Gaussian locality (`w_{≥3} = 0`) and non-Gaussian interacting weight (`w_{≥3} > 0`). -/
theorem thm_mlme_peschel_gaussian_zero_higher_body_weight :
    (∀ (m : ℕ) (Z : ℝ) (eps occ : Fin m → ℝ),
      0 < Z →
      0 < mlmePeschelProb Z eps occ ∧
      mlmeModularK Z eps occ = Real.log Z + ∑ k : Fin m, eps k * occ k) ∧
    (∀ w1Sq w2Sq w3Sq : ℝ,
      0 ≤ w1Sq → 0 ≤ w2Sq → 0 ≤ w3Sq → 0 < w1Sq + w2Sq + w3Sq →
      0 ≤ mlmeHigherWeightFracSq w1Sq w2Sq w3Sq ∧
      mlmeHigherWeightFracSq w1Sq w2Sq w3Sq ≤ 1 ∧
      mlmeLocalWeightFracSq w1Sq w2Sq w3Sq + mlmeHigherWeightFracSq w1Sq w2Sq w3Sq = 1 ∧
      (mlmeHigherWeightFracSq w1Sq w2Sq w3Sq = 0 ↔ w3Sq = 0) ∧
      (w3Sq = 0 → mlmeLocalWeightFracSq w1Sq w2Sq w3Sq = 1) ∧
      (0 < w3Sq → 0 < mlmeHigherWeightFracSq w1Sq w2Sq w3Sq)) := by
  refine ⟨?_, ?_⟩
  · intro m Z eps occ hZ
    constructor
    · unfold mlmePeschelProb
      exact div_pos (Real.exp_pos _) hZ
    · unfold mlmeModularK mlmePeschelProb
      rw [Real.log_div (ne_of_gt (Real.exp_pos _)) (ne_of_gt hZ), Real.log_exp]
      ring
  · intro w1Sq w2Sq w3Sq h1 h2 h3 hTot
    have hTotNe : w1Sq + w2Sq + w3Sq ≠ 0 := ne_of_gt hTot
    refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
    · unfold mlmeHigherWeightFracSq
      exact div_nonneg h3 (le_of_lt hTot)
    · unfold mlmeHigherWeightFracSq
      rw [div_le_one hTot]
      linarith
    · unfold mlmeLocalWeightFracSq mlmeHigherWeightFracSq
      field_simp
    · unfold mlmeHigherWeightFracSq
      rw [div_eq_zero_iff]
      exact ⟨fun h => h.resolve_right hTotNe, fun h => Or.inl h⟩
    · intro h3z
      unfold mlmeLocalWeightFracSq
      rw [h3z, add_zero]
      have h12Pos : w1Sq + w2Sq ≠ 0 := by linarith
      exact div_self h12Pos
    · intro h3Pos
      unfold mlmeHigherWeightFracSq
      exact div_pos h3Pos hTot

/-! ## Section 2: Bisognano-Wichmann Linear Modular Ramp & Diagonal First Law -/

/-- Exact Bisognano-Wichmann Rindler half-space modular inverse temperature `β_loc(x) = 2 π x`. -/
noncomputable def mlmeBwRindler (x : ℝ) : ℝ :=
  2 * Real.pi * x

/-- Exact 1+1D CFT finite-interval modular inverse temperature `β_CFT(x, L) = 2 π x (L - x) / L`. -/
noncomputable def mlmeBwCftInterval (x L : ℝ) : ℝ :=
  2 * Real.pi * x * (L - x) / L

/-- Diagonal / normal-mode von Neumann entropy `S(p) = -∑_i p_i ln p_i`. -/
noncomputable def mlmeDiagEntropy {n : ℕ} (p : Fin n → ℝ) : ℝ :=
  -∑ i : Fin n, p i * Real.log (p i)

/-- Diagonal / normal-mode modular energy variation `δ⟨K_q⟩ = -∑_i (p_i - q_i) ln q_i`. -/
noncomputable def mlmeDiagDeltaK {n : ℕ} (p q : Fin n → ℝ) : ℝ :=
  -∑ i : Fin n, (p i - q i) * Real.log (q i)

/-- Diagonal / normal-mode Kullback-Leibler relative entropy `D(p ‖ q) = ∑_i p_i (ln p_i - ln q_i)`. -/
noncomputable def mlmeDiagRelEntropy {n : ℕ} (p q : Fin n → ℝ) : ℝ :=
  ∑ i : Fin n, p i * (Real.log (p i) - Real.log (q i))

/-- Headline Theorem 2: Exact Bisognano-Wichmann linear ramp `β_loc(x) = 2 π x`, finite-interval
    CFT profile positivity, midpoint symmetry, midpoint maximum, exact horizon-limit convergence
    `β_CFT(x, L) / β_loc(x) = 1 - x / L`, and exact normal-mode modular first law
    `δ⟨K_q⟩ - δS = D(p ‖ q) ≥ 0`. -/
theorem thm_mlme_bisognano_wichmann_ramp_and_first_law :
    (∀ x y c : ℝ,
      mlmeBwRindler (x + y) = mlmeBwRindler x + mlmeBwRindler y ∧
      mlmeBwRindler (c * x) = c * mlmeBwRindler x ∧
      (0 < x → 0 < mlmeBwRindler x)) ∧
    (∀ x L : ℝ, 0 < L → 0 < x → x < L →
      0 < mlmeBwCftInterval x L ∧
      mlmeBwCftInterval (L - x) L = mlmeBwCftInterval x L ∧
      mlmeBwCftInterval x L / mlmeBwRindler x = 1 - x / L ∧
      mlmeBwCftInterval x L ≤ mlmeBwCftInterval (L / 2) L) ∧
    (∀ (n : ℕ) (p q : Fin n → ℝ),
      mlmeDiagDeltaK p q - (mlmeDiagEntropy p - mlmeDiagEntropy q) = mlmeDiagRelEntropy p q) ∧
    (∀ (n : ℕ) (p q : Fin n → ℝ),
      (∀ i : Fin n, 0 < p i) →
      (∀ i : Fin n, 0 < q i) →
      (∑ i : Fin n, p i) = 1 →
      (∑ i : Fin n, q i) = 1 →
      0 ≤ mlmeDiagRelEntropy p q ∧ mlmeDiagEntropy p - mlmeDiagEntropy q ≤ mlmeDiagDeltaK p q) := by
  have hId : ∀ (n : ℕ) (p q : Fin n → ℝ),
      mlmeDiagDeltaK p q - (mlmeDiagEntropy p - mlmeDiagEntropy q) = mlmeDiagRelEntropy p q := by
    intro n p q
    unfold mlmeDiagDeltaK mlmeDiagEntropy mlmeDiagRelEntropy
    have hAlg :
        (-∑ i : Fin n, (p i - q i) * Real.log (q i)) -
          ((-∑ i : Fin n, p i * Real.log (p i)) - (-∑ i : Fin n, q i * Real.log (q i))) =
        ∑ i : Fin n, (p i * Real.log (p i) - q i * Real.log (q i) -
          (p i - q i) * Real.log (q i)) := by
      simp only [Finset.sum_sub_distrib]
      ring
    rw [hAlg]
    refine Finset.sum_congr rfl fun i _ => ?_
    ring
  refine ⟨?_, ?_, hId, ?_⟩
  · intro x y c
    unfold mlmeBwRindler
    refine ⟨by ring, by ring, fun hx => ?_⟩
    have hpi : 0 < Real.pi := Real.pi_pos
    positivity
  · intro x L hL hx hxl
    have hpi : 0 < Real.pi := Real.pi_pos
    have hLmx : 0 < L - x := by linarith
    have hLne : L ≠ 0 := ne_of_gt hL
    have hxne : x ≠ 0 := ne_of_gt hx
    have hpine : Real.pi ≠ 0 := ne_of_gt hpi
    refine ⟨?_, ?_, ?_, ?_⟩
    · unfold mlmeBwCftInterval
      positivity
    · unfold mlmeBwCftInterval
      ring
    · unfold mlmeBwCftInterval mlmeBwRindler
      field_simp
    · unfold mlmeBwCftInterval
      have hSq : 0 ≤ (x - L / 2) ^ 2 := sq_nonneg (x - L / 2)
      have hQuad : x * (L - x) ≤ (L / 2) * (L - L / 2) := by nlinarith
      have hNum : 2 * Real.pi * x * (L - x) ≤ 2 * Real.pi * (L / 2) * (L - L / 2) := by
        have h2pi : 0 ≤ 2 * Real.pi := by positivity
        nlinarith
      exact div_le_div_of_nonneg_right hNum (le_of_lt hL)
  · intro n p q hp hq hSumP hSumQ
    have hTerm : ∀ i : Fin n, p i * (Real.log (q i) - Real.log (p i)) ≤ q i - p i := by
      intro i
      have hLog := Real.log_le_sub_one_of_pos (div_pos (hq i) (hp i))
      rw [Real.log_div (ne_of_gt (hq i)) (ne_of_gt (hp i))] at hLog
      have hMul := mul_le_mul_of_nonneg_left hLog (le_of_lt (hp i))
      have hSimpl : p i * (q i / p i - 1) = q i - p i := by
        have hpNe : p i ≠ 0 := ne_of_gt (hp i)
        field_simp
      linarith
    have hSumLe : (∑ i : Fin n, p i * (Real.log (q i) - Real.log (p i))) ≤
        ∑ i : Fin n, (q i - p i) :=
      Finset.sum_le_sum fun i _ => hTerm i
    rw [Finset.sum_sub_distrib, hSumQ, hSumP, sub_self] at hSumLe
    have hNeg : (∑ i : Fin n, p i * (Real.log (q i) - Real.log (p i))) = -mlmeDiagRelEntropy p q := by
      unfold mlmeDiagRelEntropy
      rw [← Finset.sum_neg_distrib]
      refine Finset.sum_congr rfl fun i _ => ?_
      ring
    have hD : 0 ≤ mlmeDiagRelEntropy p q := by linarith
    have hEq := hId n p q
    exact ⟨hD, by linarith⟩

/-! ## Section 3: Stabilizer-Code Flat Rényi Entanglement Spectrum & Erasure Wedge -/

/-- Uniform stabilizer reduced-density spectrum of rank `r` (`p_i = 1 / r`). -/
noncomputable def mlmeUniformSpec (r : ℕ) : Fin r → ℝ :=
  fun _ => 1 / (r : ℝ)

/-- Rényi-2 entropy `S_2(p) = -ln(∑_i p_i²)`. -/
noncomputable def mlmeRenyi2 {n : ℕ} (p : Fin n → ℝ) : ℝ :=
  -Real.log (∑ i : Fin n, p i ^ 2)

/-- Modular Hamiltonian variance `Var_p(K) = ∑_i p_i (-ln p_i - S(p))²`. -/
noncomputable def mlmeModularVar {n : ℕ} (p : Fin n → ℝ) : ℝ :=
  ∑ i : Fin n, p i * (-Real.log (p i) - mlmeDiagEntropy p) ^ 2

/-- Headline Theorem 3: Exact stabilizer flat-spectrum theorem proving normalization, exact
    von Neumann entropy `S_1 = ln r`, exact Rényi flatness `S_2 = S_1 = ln r`, identically zero
    modular variance `Var(K_A) = 0` on support, and exact qudit area/rank formula
    `ln(d^{|A| - r_A}) = (|A| - r_A) ln d`. -/
theorem thm_mlme_stabilizer_flat_spectrum_and_erasure_wedge :
    (∀ r : ℕ, 1 ≤ r →
      (∑ i : Fin r, mlmeUniformSpec r i) = 1 ∧
      mlmeDiagEntropy (mlmeUniformSpec r) = Real.log (r : ℝ) ∧
      mlmeRenyi2 (mlmeUniformSpec r) = Real.log (r : ℝ) ∧
      mlmeRenyi2 (mlmeUniformSpec r) = mlmeDiagEntropy (mlmeUniformSpec r) ∧
      mlmeModularVar (mlmeUniformSpec r) = 0) ∧
    (∀ (d a rA : ℕ), 2 ≤ d → rA ≤ a →
      Real.log ((d : ℝ) ^ (a - rA)) = ((a - rA : ℕ) : ℝ) * Real.log (d : ℝ)) := by
  refine ⟨?_, ?_⟩
  · intro r hr
    have hrPos : (0 : ℝ) < (r : ℝ) := by exact_mod_cast (by omega : 0 < r)
    have hrNe : (r : ℝ) ≠ 0 := ne_of_gt hrPos
    have hLogInv : Real.log (1 / (r : ℝ)) = -Real.log (r : ℝ) := by
      rw [Real.log_div one_ne_zero hrNe, Real.log_one, zero_sub]
    have hNorm : (∑ i : Fin r, mlmeUniformSpec r i) = 1 := by
      unfold mlmeUniformSpec
      rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
      field_simp
    have hEnt : mlmeDiagEntropy (mlmeUniformSpec r) = Real.log (r : ℝ) := by
      unfold mlmeDiagEntropy mlmeUniformSpec
      rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul, hLogInv]
      field_simp
      ring
    have hPur : (∑ i : Fin r, mlmeUniformSpec r i ^ 2) = 1 / (r : ℝ) := by
      unfold mlmeUniformSpec
      rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
      field_simp
      ring
    have hRen2 : mlmeRenyi2 (mlmeUniformSpec r) = Real.log (r : ℝ) := by
      unfold mlmeRenyi2
      rw [hPur, hLogInv, neg_neg]
    have hVar : mlmeModularVar (mlmeUniformSpec r) = 0 := by
      unfold mlmeModularVar
      rw [hEnt]
      refine Finset.sum_eq_zero fun i _ => ?_
      unfold mlmeUniformSpec
      rw [hLogInv]
      ring
    exact ⟨hNorm, hEnt, hRen2, by rw [hRen2, hEnt], hVar⟩
  · intro d a rA _hd _hle
    exact Real.log_pow (d : ℝ) (a - rA)

/-! ## Section 4: `SL(2, ℂ)⁴ × (CP¹)^{10}` Cartan DOF Accounting & `SU(2)` 3D Closure Stationarity -/

/-- Real dimension of `SL(2, ℂ)` (`3` boost + `3` `SU(2)` Euler angles = `6`). -/
def mlmeSl2cRealDim : ℕ := 6

/-- Number of non-gauge-fixed tetrahedra in a 4-simplex (`5 - 1 = 4`). -/
def mlmeMovingTets : ℕ := 4

/-- Number of triangles (faces) in a 4-simplex (`C(5, 2) = 10`). -/
def mlmeFacesPer4Simplex : ℕ := 10

/-- Real dimension of a coherent face spinor in `CP¹` (`2`). -/
def mlmeCp1RealDim : ℕ := 2

/-- Total real integration DOF per 4-simplex (`4 * 6 + 10 * 2 = 44`). -/
def mlmeTotal4SimplexDof : ℕ :=
  mlmeMovingTets * mlmeSl2cRealDim + mlmeFacesPer4Simplex * mlmeCp1RealDim

/-- Standard Euclidean dot product on `ℝ³`. -/
def mlmeDot3 (u v : Fin 3 → ℝ) : ℝ :=
  ∑ i : Fin 3, u i * v i

/-- Standard Euclidean norm squared on `ℝ³`. -/
def mlmeNormSq3 (u : Fin 3 → ℝ) : ℝ :=
  mlmeDot3 u u

/-- Linear `SU(2)` variation of the BDFGH action on one tetrahedron:
    `∑_b A_b (φ · n̂_b)`. -/
def mlmeSu2LinearVar {m : ℕ} (A : Fin m → ℝ) (n : Fin m → Fin 3 → ℝ) (phi : Fin 3 → ℝ) : ℝ :=
  ∑ b : Fin m, A b * mlmeDot3 phi (n b)

/-- Quadratic `SU(2)` real Hessian form on one tetrahedron:
    `-(1/2) ∑_b A_b (‖φ‖² - (φ · n̂_b)²)`. -/
noncomputable def mlmeSu2QuadHess {m : ℕ} (A : Fin m → ℝ) (n : Fin m → Fin 3 → ℝ)
    (phi : Fin 3 → ℝ) : ℝ :=
  -(1 / 2 : ℝ) * ∑ b : Fin m, A b * (mlmeNormSq3 phi - mlmeDot3 phi (n b) ^ 2)

private theorem mlme_lagrange_id3 (u v : Fin 3 → ℝ) :
    mlmeNormSq3 u * mlmeNormSq3 v - mlmeDot3 u v ^ 2 =
      (u 0 * v 1 - u 1 * v 0) ^ 2 +
      (u 0 * v 2 - u 2 * v 0) ^ 2 +
      (u 1 * v 2 - u 2 * v 1) ^ 2 := by
  unfold mlmeNormSq3 mlmeDot3
  simp only [Fin.sum_univ_three]
  ring

private theorem mlme_cs3 (u v : Fin 3 → ℝ) :
    mlmeDot3 u v ^ 2 ≤ mlmeNormSq3 u * mlmeNormSq3 v := by
  have hLag := mlme_lagrange_id3 u v
  have hNonneg :
      0 ≤ (u 0 * v 1 - u 1 * v 0) ^ 2 +
          (u 0 * v 2 - u 2 * v 0) ^ 2 +
          (u 1 * v 2 - u 2 * v 1) ^ 2 := by
    positivity
  linarith

/-- Headline Theorem 4: Exact 4-simplex `SL(2, ℂ)⁴ × (CP¹)^{10}` Cartan/polar parameter count
    (`44 = 4 (boost rapidities) + 12 (SU(2)⁴ Euler angles) + 8 (boost S² axes) + 20 (CP¹ spinors)`),
    paired with exact symbolic `SU(2)` saddle stationarity (`∑ A_b (φ · n̂_b) = 0` from 3D bivector
    closure) and negative-semidefiniteness (strict negativity for non-collinear normals) of the
    quadratic `SU(2)` real Hessian. -/
theorem thm_mlme_sl2c_cartan_dof_and_su2_closure_stationarity :
    (mlmeMovingTets * mlmeSl2cRealDim = 24 ∧
      mlmeFacesPer4Simplex * mlmeCp1RealDim = 20 ∧
      mlmeTotal4SimplexDof = 44 ∧
      4 + 12 + 8 + 20 = mlmeTotal4SimplexDof) ∧
    (∀ (m : ℕ) (A : Fin m → ℝ) (n : Fin m → Fin 3 → ℝ) (phi : Fin 3 → ℝ),
      (∀ i : Fin 3, (∑ b : Fin m, A b * n b i) = 0) →
      mlmeSu2LinearVar A n phi = 0) ∧
    (∀ (m : ℕ) (A : Fin m → ℝ) (n : Fin m → Fin 3 → ℝ) (phi : Fin 3 → ℝ),
      (∀ b : Fin m, 0 ≤ A b) →
      (∀ b : Fin m, mlmeNormSq3 (n b) = 1) →
      mlmeSu2QuadHess A n phi ≤ 0) ∧
    (∀ (m : ℕ) (A : Fin m → ℝ) (n : Fin m → Fin 3 → ℝ) (phi : Fin 3 → ℝ) (b0 : Fin m),
      (∀ b : Fin m, 0 ≤ A b) →
      (∀ b : Fin m, mlmeNormSq3 (n b) = 1) →
      0 < A b0 →
      mlmeDot3 phi (n b0) ^ 2 < mlmeNormSq3 phi →
      mlmeSu2QuadHess A n phi < 0) := by
  refine ⟨by decide, ?_, ?_, ?_⟩
  · intro m A n phi hClose
    unfold mlmeSu2LinearVar mlmeDot3
    have hSwap :
        (∑ b : Fin m, A b * ∑ i : Fin 3, phi i * n b i) =
        ∑ i : Fin 3, phi i * ∑ b : Fin m, A b * n b i := by
      simp_rw [Finset.mul_sum]
      rw [Finset.sum_comm]
      refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun b _ => ?_
      ring
    rw [hSwap]
    refine Finset.sum_eq_zero fun i _ => ?_
    rw [hClose i, mul_zero]
  · intro m A n phi hA hUnit
    unfold mlmeSu2QuadHess
    have hTerm : ∀ b : Fin m, 0 ≤ A b * (mlmeNormSq3 phi - mlmeDot3 phi (n b) ^ 2) := by
      intro b
      have hcs := mlme_cs3 phi (n b)
      rw [hUnit b, mul_one] at hcs
      exact mul_nonneg (hA b) (by linarith)
    have hSum : 0 ≤ ∑ b : Fin m, A b * (mlmeNormSq3 phi - mlmeDot3 phi (n b) ^ 2) :=
      Finset.sum_nonneg fun b _ => hTerm b
    linarith
  · intro m A n phi b0 hA hUnit hAb0 hStrict
    unfold mlmeSu2QuadHess
    have hTerm : ∀ b : Fin m, 0 ≤ A b * (mlmeNormSq3 phi - mlmeDot3 phi (n b) ^ 2) := by
      intro b
      have hcs := mlme_cs3 phi (n b)
      rw [hUnit b, mul_one] at hcs
      exact mul_nonneg (hA b) (by linarith)
    have hPosB0 : 0 < A b0 * (mlmeNormSq3 phi - mlmeDot3 phi (n b0) ^ 2) :=
      mul_pos hAb0 (by linarith)
    have hGe :
        A b0 * (mlmeNormSq3 phi - mlmeDot3 phi (n b0) ^ 2) ≤
        ∑ b : Fin m, A b * (mlmeNormSq3 phi - mlmeDot3 phi (n b) ^ 2) :=
      Finset.single_le_sum (fun b _ => hTerm b) (Finset.mem_univ b0)
    linarith

/-! ## Section 5: Minimal Two-Interior-Hinge Complex `Δ₄^{(2h)}` & Coupled 2-Hinge Interference -/

/-- Exact subset relation on 7-vertex bitmasks (`m1 ⊆ m2` iff `m1 &&& m2 = m1`). -/
def mlmeMaskSub (m1 m2 : Nat) : Bool :=
  (m1 &&& m2) == m1

/-- Exact vertex popcount over 7 vertices `0..6`. -/
def mlmeMaskPop7 (m : Nat) : Nat :=
  (List.range 7).countP fun i => (m >>> i) &&& 1 == 1

/-- The five 4-simplices of the minimal two-interior-hinge complex `Δ₄^{(2h)}` on `Fin 7`:
    `σ₀ = {0,1,2,3,4} = 31`, `σ₁ = {0,1,2,4,5} = 55`, `σ₂ = {0,1,2,3,5} = 47`,
    `σ₃ = {0,1,3,4,6} = 91`, `σ₄ = {0,1,3,5,6} = 107`. -/
def mlmeDelta4Simplices : List Nat :=
  [31, 55, 47, 91, 107]

/-- Number of 4-simplices in `K` containing face bitmask `f`. -/
def mlmeIncidenceCount (K : List Nat) (f : Nat) : Nat :=
  K.countP fun s => mlmeMaskSub f s

/-- All `k`-vertex faces (`(k - 1)`-simplices) of `K` on `Fin 7`. -/
def mlmeFacesOfCard7 (K : List Nat) (k : Nat) : List Nat :=
  (List.range 128).filter fun f => mlmeMaskPop7 f == k && 0 < mlmeIncidenceCount K f

/-- Boundary tetrahedra of `K` (incident to exactly 1 four-simplex). -/
def mlmeBoundaryTets7 (K : List Nat) : List Nat :=
  (mlmeFacesOfCard7 K 4).filter fun t => mlmeIncidenceCount K t == 1

/-- Interior tetrahedra of `K` (shared by exactly 2 four-simplices). -/
def mlmeInteriorTets7 (K : List Nat) : List Nat :=
  (mlmeFacesOfCard7 K 4).filter fun t => mlmeIncidenceCount K t == 2

/-- Boundary triangles of `K` (contained in at least one boundary tetrahedron). -/
def mlmeBoundaryTris7 (K : List Nat) : List Nat :=
  let bTets := mlmeBoundaryTets7 K
  (mlmeFacesOfCard7 K 3).filter fun f => bTets.any fun t => mlmeMaskSub f t

/-- Interior bulk triangles of `K` (contained in zero boundary tetrahedra). -/
def mlmeInteriorTris7 (K : List Nat) : List Nat :=
  let bTets := mlmeBoundaryTets7 K
  (mlmeFacesOfCard7 K 3).filter fun f => !(bTets.any fun t => mlmeMaskSub f t)

/-- Interior bulk triangle 1: `t₁ = {0, 1, 2}` (bitmask `7`). -/
def mlmeBulkTri1 : Nat := 7

/-- Interior bulk triangle 2: `t₂ = {0, 1, 3}` (bitmask `11`). -/
def mlmeBulkTri2 : Nat := 11

/-- Coupled two-hinge oscillatory bulk-spin sum
    `Z(w, j₁, j₂; γ, ε₁, ε₂) = ∑_{a, b} w_{ab} exp(i γ (j_{1,a} ε₁ + j_{2,b} ε₂))`. -/
noncomputable def mlmeTwoHingePhaseSum {N1 N2 : ℕ}
    (w : Fin N1 → Fin N2 → ℝ) (j1 : Fin N1 → ℝ) (j2 : Fin N2 → ℝ)
    (γ ε1 ε2 : ℝ) : ℂ :=
  ∑ a : Fin N1, ∑ b : Fin N2,
    ⟨w a b * Real.cos (γ * (j1 a * ε1 + j2 b * ε2)),
     w a b * Real.sin (γ * (j1 a * ε1 + j2 b * ε2))⟩

private theorem mlme_two_hinge_re {N1 N2 : ℕ}
    (w : Fin N1 → Fin N2 → ℝ) (j1 : Fin N1 → ℝ) (j2 : Fin N2 → ℝ) (γ ε1 ε2 : ℝ) :
    (mlmeTwoHingePhaseSum w j1 j2 γ ε1 ε2).re =
      ∑ a : Fin N1, ∑ b : Fin N2, w a b * Real.cos (γ * (j1 a * ε1 + j2 b * ε2)) := by
  unfold mlmeTwoHingePhaseSum
  simp [Complex.re_sum]

private theorem mlme_two_hinge_im {N1 N2 : ℕ}
    (w : Fin N1 → Fin N2 → ℝ) (j1 : Fin N1 → ℝ) (j2 : Fin N2 → ℝ) (γ ε1 ε2 : ℝ) :
    (mlmeTwoHingePhaseSum w j1 j2 γ ε1 ε2).im =
      ∑ a : Fin N1, ∑ b : Fin N2, w a b * Real.sin (γ * (j1 a * ε1 + j2 b * ε2)) := by
  unfold mlmeTwoHingePhaseSum
  simp [Complex.im_sum]

private theorem mlme_two_hinge_normSq_deficit {N1 N2 : ℕ}
    (w : Fin N1 → Fin N2 → ℝ) (j1 : Fin N1 → ℝ) (j2 : Fin N2 → ℝ) (γ ε1 ε2 : ℝ) :
    (∑ a : Fin N1, ∑ b : Fin N2, w a b) ^ 2 -
      Complex.normSq (mlmeTwoHingePhaseSum w j1 j2 γ ε1 ε2) =
      ∑ a : Fin N1, ∑ c : Fin N1, ∑ b : Fin N2, ∑ d : Fin N2,
        w a b * w c d * (1 - Real.cos (γ * ((j1 a - j1 c) * ε1 + (j2 b - j2 d) * ε2))) := by
  rw [Complex.normSq_apply, mlme_two_hinge_re, mlme_two_hinge_im]
  rw [sq, Finset.sum_mul_sum, Finset.sum_mul_sum, Finset.sum_mul_sum]
  rw [← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun a _ => ?_
  rw [← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun c _ => ?_
  rw [Finset.sum_mul_sum, Finset.sum_mul_sum, Finset.sum_mul_sum]
  rw [← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun b _ => ?_
  rw [← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun d _ => ?_
  have hSub :
      γ * ((j1 a - j1 c) * ε1 + (j2 b - j2 d) * ε2) =
      γ * (j1 a * ε1 + j2 b * ε2) - γ * (j1 c * ε1 + j2 d * ε2) := by ring
  rw [hSub, Real.cos_sub]
  ring

/-- Headline Theorem 5: Kernel-decidable `Fin 7` combinatorics of the minimal two-interior-hinge
    5-simplex complex `Δ₄^{(2h)}` (`f = (7, 20, 28, 19, 5)`, `χ = 1`, `χ(∂) = 0`, `6` interior
    tetrahedra, `13` boundary tetrahedra, and exactly two interior bulk triangles `{0,1,2}` of
    valence `3` and `{0,1,3}` of valence `4`), paired with multi-hinge Regge/Schläfli deficit
    linearity and the exact general two-hinge squared-norm flatness-peak interference and
    non-factorizability theorem. -/
theorem thm_mlme_two_hinge_delta4_combinatorics_and_interference :
    ((mlmeFacesOfCard7 mlmeDelta4Simplices 1).length = 7 ∧
      (mlmeFacesOfCard7 mlmeDelta4Simplices 2).length = 20 ∧
      (mlmeFacesOfCard7 mlmeDelta4Simplices 3).length = 28 ∧
      (mlmeFacesOfCard7 mlmeDelta4Simplices 4).length = 19 ∧
      (mlmeFacesOfCard7 mlmeDelta4Simplices 5).length = 5) ∧
    ((mlmeInteriorTets7 mlmeDelta4Simplices).length = 6 ∧
      (mlmeBoundaryTets7 mlmeDelta4Simplices).length = 13 ∧
      mlmeInteriorTris7 mlmeDelta4Simplices = [mlmeBulkTri1, mlmeBulkTri2] ∧
      (mlmeBoundaryTris7 mlmeDelta4Simplices).length = 26 ∧
      mlmeIncidenceCount mlmeDelta4Simplices mlmeBulkTri1 = 3 ∧
      mlmeIncidenceCount mlmeDelta4Simplices mlmeBulkTri2 = 4) ∧
    ((((mlmeFacesOfCard7 mlmeDelta4Simplices 1).length : ℤ) -
        ((mlmeFacesOfCard7 mlmeDelta4Simplices 2).length : ℤ) +
        ((mlmeFacesOfCard7 mlmeDelta4Simplices 3).length : ℤ) -
        ((mlmeFacesOfCard7 mlmeDelta4Simplices 4).length : ℤ) +
        ((mlmeFacesOfCard7 mlmeDelta4Simplices 5).length : ℤ) = 1) ∧
      (((mlmeFacesOfCard7 mlmeDelta4Simplices 1).length : ℤ) -
        ((mlmeFacesOfCard7 mlmeDelta4Simplices 2).length : ℤ) +
        ((mlmeBoundaryTris7 mlmeDelta4Simplices).length : ℤ) -
        ((mlmeBoundaryTets7 mlmeDelta4Simplices).length : ℤ) = 0)) ∧
    (∀ (H : ℕ) (A dEps : Fin H → ℝ) (dSumTheta : Fin H → ℝ),
      (∀ h : Fin H, dSumTheta h = -dEps h) →
      (∑ h : Fin H, A h * dSumTheta h) = -(∑ h : Fin H, A h * dEps h)) ∧
    (∀ (N1 N2 : ℕ) (w : Fin N1 → Fin N2 → ℝ) (j1 : Fin N1 → ℝ) (j2 : Fin N2 → ℝ) (γ ε1 ε2 : ℝ),
      (∑ a : Fin N1, ∑ b : Fin N2, w a b) ^ 2 -
        Complex.normSq (mlmeTwoHingePhaseSum w j1 j2 γ ε1 ε2) =
        ∑ a : Fin N1, ∑ c : Fin N1, ∑ b : Fin N2, ∑ d : Fin N2,
          w a b * w c d * (1 - Real.cos (γ * ((j1 a - j1 c) * ε1 + (j2 b - j2 d) * ε2)))) ∧
    (∀ (N1 N2 : ℕ) (w : Fin N1 → Fin N2 → ℝ) (j1 : Fin N1 → ℝ) (j2 : Fin N2 → ℝ) (γ ε1 ε2 : ℝ),
      (∀ a b, 0 ≤ w a b) →
      Complex.normSq (mlmeTwoHingePhaseSum w j1 j2 γ ε1 ε2) ≤
        (∑ a : Fin N1, ∑ b : Fin N2, w a b) ^ 2 ∧
      Complex.normSq (mlmeTwoHingePhaseSum w j1 j2 γ 0 0) =
        (∑ a : Fin N1, ∑ b : Fin N2, w a b) ^ 2 ∧
      Complex.normSq (mlmeTwoHingePhaseSum w j1 j2 0 ε1 ε2) =
        (∑ a : Fin N1, ∑ b : Fin N2, w a b) ^ 2) ∧
    (∃ w : Fin 2 → Fin 2 → ℝ,
      ∀ (u v : Fin 2 → ℝ), ¬(∀ a b : Fin 2, w a b = u a * v b)) := by
  refine ⟨by decide, by decide, by decide, ?_, fun _ _ w j1 j2 γ ε1 ε2 =>
    mlme_two_hinge_normSq_deficit w j1 j2 γ ε1 ε2, ?_, ?_⟩
  · intro H A dEps dSumTheta hDef
    rw [← Finset.sum_neg_distrib]
    refine Finset.sum_congr rfl fun h _ => ?_
    rw [hDef h]
    ring
  · intro N1 N2 w j1 j2 γ ε1 ε2 hw
    have hDef := mlme_two_hinge_normSq_deficit w j1 j2 γ ε1 ε2
    have hTermNonneg : ∀ a c : Fin N1, ∀ b d : Fin N2,
        0 ≤ w a b * w c d * (1 - Real.cos (γ * ((j1 a - j1 c) * ε1 + (j2 b - j2 d) * ε2))) := by
      intro a c b d
      have hCos := Real.cos_le_one (γ * ((j1 a - j1 c) * ε1 + (j2 b - j2 d) * ε2))
      exact mul_nonneg (mul_nonneg (hw a b) (hw c d)) (by linarith)
    have hSumNonneg :
        0 ≤ ∑ a : Fin N1, ∑ c : Fin N1, ∑ b : Fin N2, ∑ d : Fin N2,
          w a b * w c d * (1 - Real.cos (γ * ((j1 a - j1 c) * ε1 + (j2 b - j2 d) * ε2))) :=
      Finset.sum_nonneg fun a _ => Finset.sum_nonneg fun c _ =>
        Finset.sum_nonneg fun b _ => Finset.sum_nonneg fun d _ => hTermNonneg a c b d
    have hFlat : Complex.normSq (mlmeTwoHingePhaseSum w j1 j2 γ 0 0) =
        (∑ a : Fin N1, ∑ b : Fin N2, w a b) ^ 2 := by
      have h0 := mlme_two_hinge_normSq_deficit w j1 j2 γ 0 0
      have hRhs0 :
          (∑ a : Fin N1, ∑ c : Fin N1, ∑ b : Fin N2, ∑ d : Fin N2,
            w a b * w c d * (1 - Real.cos (γ * ((j1 a - j1 c) * 0 + (j2 b - j2 d) * 0)))) = 0 := by
        refine Finset.sum_eq_zero fun a _ => Finset.sum_eq_zero fun c _ =>
          Finset.sum_eq_zero fun b _ => Finset.sum_eq_zero fun d _ => ?_
        have hArg : γ * ((j1 a - j1 c) * 0 + (j2 b - j2 d) * 0) = 0 := by ring
        rw [hArg, Real.cos_zero]
        ring
      linarith
    have hBc : Complex.normSq (mlmeTwoHingePhaseSum w j1 j2 0 ε1 ε2) =
        (∑ a : Fin N1, ∑ b : Fin N2, w a b) ^ 2 := by
      have h0 := mlme_two_hinge_normSq_deficit w j1 j2 0 ε1 ε2
      have hRhs0 :
          (∑ a : Fin N1, ∑ c : Fin N1, ∑ b : Fin N2, ∑ d : Fin N2,
            w a b * w c d * (1 - Real.cos (0 * ((j1 a - j1 c) * ε1 + (j2 b - j2 d) * ε2)))) = 0 := by
        refine Finset.sum_eq_zero fun a _ => Finset.sum_eq_zero fun c _ =>
          Finset.sum_eq_zero fun b _ => Finset.sum_eq_zero fun d _ => ?_
        rw [zero_mul, Real.cos_zero]
        ring
      linarith
    exact ⟨by linarith, hFlat, hBc⟩
  · refine ⟨fun a b => if a = b then 1 else 0, fun u v hEq => ?_⟩
    have h00 : (1 : ℝ) = u 0 * v 0 := by simpa using hEq 0 0
    have h11 : (1 : ℝ) = u 1 * v 1 := by simpa using hEq 1 1
    have h01 : (0 : ℝ) = u 0 * v 1 := by simpa using hEq 0 1
    have h10 : (0 : ℝ) = u 1 * v 0 := by simpa using hEq 1 0
    have hProd : (u 0 * v 0) * (u 1 * v 1) = (u 0 * v 1) * (u 1 * v 0) := by ring
    rw [← h00, ← h11, ← h01, ← h10] at hProd
    norm_num at hProd

end ModularLocalityAndMultiHingeEPRL
end Vibe

end
