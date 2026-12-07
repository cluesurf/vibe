module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Complex.Norm
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fintype.BigOperators

import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Algebra.Order.BigOperators.GroupWithZero.Finset
import Mathlib.Data.Fintype.Card
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Modular Hamiltonian Locality Scaling and Multi-Hinge SL(2, C) EPRL Spin Foams

Scope: Exact finite-mode product Gaussian state theorem over Boolean occupation configurations (normalization, single-mode expectation, Wick factorization, bilinear modular Hamiltonian, and exact Walsh/Pauli-Z orthogonality proving zero k >= 2-body weight) plus orthogonal k-body weight fraction bounds; closed-form algebraic properties of the Rindler linear and 1+1D CFT finite-interval inverse-temperature profile formulas paired with the exact diagonal normal-mode modular first-law and Gibbs relative-entropy inequality; exact stabilizer-code flat Renyi entanglement spectrum (S_2 = S_1, zero modular variance) and vanishing traceless modular Hamiltonian on the maximal-rank uniform diagonal state of a qudits; integer 4-simplex SL(2, C)^4 x (CP^1)^10 parameter accounting (44 = 4 + 12 + 8 + 20) plus exact vanishing of the defined SU(2) linear variation form under 3D bivector closure and negative-semidefiniteness / strict negativity of the defined quadratic form on unit normals; and kernel-decidable Fin 7 combinatorics of the minimal two-interior-hinge 5-simplex complex Delta_4^{(2h)} (f = (7, 20, 28, 19, 5), chi = 1, chi(boundary) = 0, interior hinges {0,1,2} and {0,1,3}), weighted deficit-sum linearity under Schlaefli's relation, and exact two-hinge oscillatory phase-sum flatness-peak bound and non-factorizability.
Does not prove: Algebraic QFT Tomita-Takesaki derivation of the Bisognano-Wichmann theorem inside Lean, many-body Lanczos diagonalization of interacting spin chains inside Lean, 4D Brillouin-zone numerical quadrature inside Lean, non-commuting quantum relative entropy inside Lean, analytic differentiation of the full BDFGH spin-foam action or Schlaefli's geometric dihedral-angle identity inside Lean, full unconstrained 44-dimensional SL(2, C)^4 x (CP^1)^10 spin-foam integration, or continuum 4D quantum-gravity renormalization-group fixed points directly from bare U.

Lean `4.35.0` + Mathlib `v4.35.0` formalization accompanying the standalone deterministic
verification suite `test/verify/modular-locality-and-multi-hinge-eprl.ts` and pure-Rust engine
`code/compute/physics/modular-locality-eprl-rust/` with five machine-checked public headline
theorems:

1. `Vibe.ModularLocalityAndMultiHingeEPRL.thm_mlme_peschel_gaussian_zero_higher_body_weight`:
   Proves for any finite-mode product Gaussian state `ρ(f, n) = ∏_k (if n k then f k else 1 - f k)`
   over `n : Fin m → Bool` (`0 < f k < 1`): exact normalization `∑_n ρ(f, n) = 1`, exact single-mode
   expectation `⟨occ(n_k)⟩ = f_k`, exact Wick factorization `⟨occ(n_j) occ(n_k)⟩ = f_j f_k` for
   `j ≠ k`, exact one-body modular Hamiltonian
   `-ln ρ(f, n) = -∑_k ln(1 - f_k) + ∑_k ln((1 - f_k) / f_k) occ(n_k)`, and exact Walsh/Pauli-Z
   orthogonality `∑_n (-ln ρ(f, n)) ∏_{k ∈ S} (-1)^{n_k} = 0` for every subset `S` with `|S| ≥ 2`
   (proving every `k ≥ 2`-body operator weight vanishes identically), paired with orthogonal
   `k`-body weight fraction bounds.
2. `Vibe.ModularLocalityAndMultiHingeEPRL.thm_mlme_bisognano_wichmann_ramp_and_first_law`:
   Proves closed-form algebraic properties of the Rindler linear temperature profile
   `β_loc(x) = 2 π x` and the 1+1D CFT finite-interval profile `β_CFT(x, L) = 2 π x (L - x) / L`
   (positivity, midpoint symmetry, horizon-limit ratio `1 - x / L`, midpoint maximum), paired with
   the exact diagonal normal-mode modular first-law identity and Gibbs inequality
   `δ⟨K_q⟩ - δS = D(p ‖ q) ≥ 0`.
3. `Vibe.ModularLocalityAndMultiHingeEPRL.thm_mlme_stabilizer_flat_spectrum_and_erasure_wedge`:
   Proves exact Rényi flatness (`S_2 = S_1 = ln r`) and identically zero modular variance on the
   support of any uniform rank-`r` stabilizer reduced density matrix, together with exact
   normalization, modular eigenvalue `K_A(i) = a ln d`, and identically vanishing traceless modular
   Hamiltonian `K_A(i) - (∑_j K_A(j)) / d^a = 0` on the maximal-rank uniform diagonal state
   `ρ_A(i) = 1 / d^a` of `a` qudits of local dimension `d ≥ 2`.
4. `Vibe.ModularLocalityAndMultiHingeEPRL.thm_mlme_sl2c_cartan_dof_and_su2_closure_stationarity`:
   Certifies the integer 4-simplex `SL(2, ℂ)⁴ × (CP¹)^{10}` Cartan/polar parameter count
   (`44 = 4 + 12 + 8 + 20`) and proves algebraically that 3D bivector closure `∑_b A_b n_b = 0`
   forces the defined linear `SU(2)` variation form `∑_b A_b (φ · n_b)` to vanish identically,
   while the defined quadratic real Hessian form `-(1/2) ∑_b A_b (‖φ‖² - (φ · n_b)²)` is negative
   semidefinite on unit normals and strictly negative whenever some positive-area normal is
   non-collinear with `φ`.
5. `Vibe.ModularLocalityAndMultiHingeEPRL.thm_mlme_two_hinge_delta4_combinatorics_and_interference`:
   Proves kernel-decidably over 7-vertex bitmasks that the minimal two-interior-hinge 5-simplex
   complex `Δ₄^{(2h)}` has exact `f`-vector `(7, 20, 28, 19, 5)`, `χ = 1`, `χ(∂) = 0`, `6`
   interior tetrahedra, `13` boundary tetrahedra, and exactly two interior bulk triangle hinges
   `{0, 1, 2}` (valence 3) and `{0, 1, 3}` (valence 4), paired with weighted multi-hinge deficit
   sum linearity under `dSumTheta h = -dEps h`, the exact squared-norm flatness-peak identity and
   upper bound for the finite two-hinge oscillatory phase sum `mlmeTwoHingePhaseSum`, and
   non-factorizability of a `2 × 2` weight matrix (`I₂`).
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace ModularLocalityAndMultiHingeEPRL

/-! ## Section 1: Finite-Mode Product Gaussian State & Exact Walsh/Pauli-Z Orthogonality -/

/-- Occupation indicator `occ(b) ∈ {0, 1}` on a single normal-mode occupation bit `b : Bool`. -/
def mlmeOcc (b : Bool) : ℝ :=
  if b then 1 else 0

/-- Signed Pauli-Z / Walsh character `z(b) ∈ {-1, +1}` on a single occupation bit `b : Bool`. -/
def mlmeWalshBit (b : Bool) : ℝ :=
  if b then (-1 : ℝ) else 1

/-- Finite-mode product Gaussian / Peschel density matrix eigenvalue
    `ρ(f, n) = ∏_{k : Fin m} (if n k then f k else 1 - f k)` on configuration `n : Fin m → Bool`. -/
def mlmeGaussianProb {m : ℕ} (f : Fin m → ℝ) (n : Fin m → Bool) : ℝ :=
  ∏ k : Fin m, if n k then f k else (1 - f k)

/-- Exact modular Hamiltonian eigenvalue `K(f, n) = -ln ρ(f, n)` of a product Gaussian state. -/
noncomputable def mlmeGaussianModularK {m : ℕ} (f : Fin m → ℝ) (n : Fin m → Bool) : ℝ :=
  -Real.log (mlmeGaussianProb f n)

/-- Walsh / Pauli-Z monomial `W_S(n) = ∏_{k ∈ S} (-1)^{n_k}` supported on mode subset `S`. -/
def mlmeWalshChar {m : ℕ} (S : Finset (Fin m)) (n : Fin m → Bool) : ℝ :=
  ∏ k ∈ S, mlmeWalshBit (n k)

/-- Squared `k ≥ 3`-body Hilbert-Schmidt weight fraction `w_{≥3}² / (w_1² + w_2² + w_{≥3}²)`. -/
noncomputable def mlmeHigherWeightFracSq (w1Sq w2Sq w3Sq : ℝ) : ℝ :=
  w3Sq / (w1Sq + w2Sq + w3Sq)

/-- Squared local (1-body + 2-body) weight fraction `(w_1² + w_2²) / (w_1² + w_2² + w_{≥3}²)`. -/
noncomputable def mlmeLocalWeightFracSq (w1Sq w2Sq w3Sq : ℝ) : ℝ :=
  (w1Sq + w2Sq) / (w1Sq + w2Sq + w3Sq)

private theorem mlme_factor_true (x y : ℝ) : (if (true : Bool) then x else y) = x := by simp

private theorem mlme_factor_false (x y : ℝ) : (if (false : Bool) then x else y) = y := by simp

private theorem mlme_occ_true : mlmeOcc true = 1 := by simp [mlmeOcc]

private theorem mlme_occ_false : mlmeOcc false = 0 := by simp [mlmeOcc]

private theorem mlme_walsh_true : mlmeWalshBit true = -1 := by simp [mlmeWalshBit]

private theorem mlme_walsh_false : mlmeWalshBit false = 1 := by simp [mlmeWalshBit]

private theorem mlme_sum_prod_bool {m : ℕ} (g : Fin m → Bool → ℝ) :
    (∑ n : Fin m → Bool, ∏ k : Fin m, g k (n k)) =
      ∏ k : Fin m, (g k true + g k false) := by
  rw [← Fintype.prod_sum (κ := fun _ : Fin m => Bool) g]
  refine Finset.prod_congr rfl fun k _ => ?_
  exact Fintype.sum_bool (g k)

private theorem mlme_occ_eq_prod {m : ℕ} (n : Fin m → Bool) (k : Fin m) :
    mlmeOcc (n k) = ∏ i : Fin m, if i = k then mlmeOcc (n i) else 1 := by
  rw [Fintype.prod_eq_single k (fun i hi => by simp [hi])]
  simp

private theorem mlme_gaussian_sum_one {m : ℕ} (f : Fin m → ℝ) :
    (∑ n : Fin m → Bool, mlmeGaussianProb f n) = 1 := by
  unfold mlmeGaussianProb
  rw [mlme_sum_prod_bool (fun k b => if b then f k else (1 - f k))]
  refine Finset.prod_eq_one fun k _ => ?_
  rw [mlme_factor_true, mlme_factor_false]
  ring

private theorem mlme_gaussian_expect_occ {m : ℕ} (f : Fin m → ℝ) (k : Fin m) :
    (∑ n : Fin m → Bool, mlmeGaussianProb f n * mlmeOcc (n k)) = f k := by
  have hRew : (∑ n : Fin m → Bool, mlmeGaussianProb f n * mlmeOcc (n k)) =
      ∑ n : Fin m → Bool, ∏ i : Fin m,
        (if n i then f i else (1 - f i)) * (if i = k then mlmeOcc (n i) else 1) := by
    refine Finset.sum_congr rfl fun n _ => ?_
    unfold mlmeGaussianProb
    rw [mlme_occ_eq_prod n k, ← Finset.prod_mul_distrib]
  rw [hRew, mlme_sum_prod_bool (fun i b =>
    (if b then f i else (1 - f i)) * (if i = k then mlmeOcc b else 1))]
  rw [Fintype.prod_eq_single k]
  · simp [mlmeOcc]
  · intro i hi
    simp [hi]

private theorem mlme_gaussian_wick {m : ℕ} (f : Fin m → ℝ) (j k : Fin m) (hjk : j ≠ k) :
    (∑ n : Fin m → Bool, mlmeGaussianProb f n * (mlmeOcc (n j) * mlmeOcc (n k))) = f j * f k := by
  have hRew :
      (∑ n : Fin m → Bool, mlmeGaussianProb f n * (mlmeOcc (n j) * mlmeOcc (n k))) =
      ∑ n : Fin m → Bool, ∏ i : Fin m,
        (if n i then f i else (1 - f i)) *
          ((if i = j then mlmeOcc (n i) else 1) * (if i = k then mlmeOcc (n i) else 1)) := by
    refine Finset.sum_congr rfl fun n _ => ?_
    unfold mlmeGaussianProb
    rw [mlme_occ_eq_prod n j, mlme_occ_eq_prod n k, ← Finset.prod_mul_distrib,
      ← Finset.prod_mul_distrib]
  rw [hRew, mlme_sum_prod_bool (fun i b =>
    (if b then f i else (1 - f i)) *
      ((if i = j then mlmeOcc b else 1) * (if i = k then mlmeOcc b else 1)))]
  rw [Fintype.prod_eq_mul j k hjk]
  · simp [mlmeOcc, hjk, hjk.symm]
  · intro i ⟨hij, hik⟩
    simp [hij, hik]

private theorem mlme_gaussian_modular_k {m : ℕ} (f : Fin m → ℝ)
    (hf : ∀ k : Fin m, 0 < f k ∧ f k < 1) (n : Fin m → Bool) :
    0 < mlmeGaussianProb f n ∧
    mlmeGaussianModularK f n =
      -(∑ k : Fin m, Real.log (1 - f k)) +
        ∑ k : Fin m, Real.log ((1 - f k) / f k) * mlmeOcc (n k) := by
  have hFactorPos : ∀ k : Fin m, 0 < (if n k then f k else (1 - f k)) := by
    intro k
    cases hnk : n k with
    | false =>
      rw [mlme_factor_false]
      linarith [(hf k).2]
    | true =>
      rw [mlme_factor_true]
      exact (hf k).1
  have hProbPos : 0 < mlmeGaussianProb f n := by
    unfold mlmeGaussianProb
    exact Finset.prod_pos fun k _ => hFactorPos k
  refine ⟨hProbPos, ?_⟩
  unfold mlmeGaussianModularK mlmeGaussianProb
  rw [Real.log_prod fun k _ => ne_of_gt (hFactorPos k)]
  have hTerm : ∀ k : Fin m,
      -Real.log (if n k then f k else (1 - f k)) =
        -Real.log (1 - f k) + Real.log ((1 - f k) / f k) * mlmeOcc (n k) := by
    intro k
    have hfkPos : 0 < f k := (hf k).1
    have h1SubPos : 0 < 1 - f k := by linarith [(hf k).2]
    cases hnk : n k with
    | false =>
      rw [mlme_factor_false, mlme_occ_false]
      ring
    | true =>
      rw [mlme_factor_true, mlme_occ_true, Real.log_div (ne_of_gt h1SubPos) (ne_of_gt hfkPos)]
      ring
  rw [← Finset.sum_neg_distrib]
  have hSumEq :
      (∑ k : Fin m, -Real.log (if n k then f k else (1 - f k))) =
      ∑ k : Fin m, (-Real.log (1 - f k) + Real.log ((1 - f k) / f k) * mlmeOcc (n k)) :=
    Finset.sum_congr rfl fun k _ => hTerm k
  rw [hSumEq, Finset.sum_add_distrib, Finset.sum_neg_distrib]

private theorem mlme_sum_walsh_zero_of_mem {m : ℕ} (S : Finset (Fin m)) (a : Fin m) (ha : a ∈ S) :
    (∑ n : Fin m → Bool, mlmeWalshChar S n) = 0 := by
  have hRew : (∑ n : Fin m → Bool, mlmeWalshChar S n) =
      ∑ n : Fin m → Bool, ∏ k : Fin m, if k ∈ S then mlmeWalshBit (n k) else 1 := by
    refine Finset.sum_congr rfl fun n _ => ?_
    unfold mlmeWalshChar
    exact (Fintype.prod_extend_by_one S (fun k => mlmeWalshBit (n k))).symm
  rw [hRew, mlme_sum_prod_bool (fun k b => if k ∈ S then mlmeWalshBit b else 1)]
  refine Finset.prod_eq_zero (Finset.mem_univ a) ?_
  simp [ha, mlmeWalshBit]

private theorem mlme_sum_occ_mul_walsh_zero {m : ℕ} (S : Finset (Fin m)) (hS : 2 ≤ S.card)
    (j : Fin m) :
    (∑ n : Fin m → Bool, mlmeOcc (n j) * mlmeWalshChar S n) = 0 := by
  have hCardGt1 : 1 < S.card := by omega
  obtain ⟨a, haS, haj⟩ := Finset.exists_mem_ne hCardGt1 j
  have hRew : (∑ n : Fin m → Bool, mlmeOcc (n j) * mlmeWalshChar S n) =
      ∑ n : Fin m → Bool, ∏ k : Fin m,
        (if k = j then mlmeOcc (n k) else 1) * (if k ∈ S then mlmeWalshBit (n k) else 1) := by
    refine Finset.sum_congr rfl fun n _ => ?_
    unfold mlmeWalshChar
    rw [mlme_occ_eq_prod n j, ← Fintype.prod_extend_by_one S (fun k => mlmeWalshBit (n k)),
      ← Finset.prod_mul_distrib]
  rw [hRew, mlme_sum_prod_bool (fun k b =>
    (if k = j then mlmeOcc b else 1) * (if k ∈ S then mlmeWalshBit b else 1))]
  refine Finset.prod_eq_zero (Finset.mem_univ a) ?_
  simp [haj, haS, mlmeWalshBit]

private theorem mlme_gaussian_walsh_higher_zero {m : ℕ} (f : Fin m → ℝ)
    (hf : ∀ k : Fin m, 0 < f k ∧ f k < 1) (S : Finset (Fin m)) (hS : 2 ≤ S.card) :
    (∑ n : Fin m → Bool, mlmeGaussianModularK f n * mlmeWalshChar S n) = 0 := by
  set c0 : ℝ := -(∑ k : Fin m, Real.log (1 - f k))
  set eps : Fin m → ℝ := fun k => Real.log ((1 - f k) / f k)
  have hExpand :
      (∑ n : Fin m → Bool, mlmeGaussianModularK f n * mlmeWalshChar S n) =
      ∑ n : Fin m → Bool, (c0 * mlmeWalshChar S n +
        ∑ j : Fin m, eps j * (mlmeOcc (n j) * mlmeWalshChar S n)) := by
    refine Finset.sum_congr rfl fun n _ => ?_
    rw [(mlme_gaussian_modular_k f hf n).2, add_mul, Finset.sum_mul]
    congr 1
    refine Finset.sum_congr rfl fun j _ => ?_
    dsimp [eps]
    ring
  rw [hExpand, Finset.sum_add_distrib, ← Finset.mul_sum, Finset.sum_comm]
  obtain ⟨a, haS⟩ := Finset.card_pos.mp (by omega : 0 < S.card)
  rw [mlme_sum_walsh_zero_of_mem S a haS, mul_zero, zero_add]
  refine Finset.sum_eq_zero fun j _ => ?_
  rw [← Finset.mul_sum, mlme_sum_occ_mul_walsh_zero S hS j, mul_zero]

/-- Headline Theorem 1: Exact finite-mode product Gaussian state theorem over Boolean occupation
    configurations `n : Fin m → Bool` (`0 < f k < 1`): proves exact normalization `∑_n ρ(f, n) = 1`,
    exact single-mode expectation `⟨occ(n_k)⟩ = f_k`, exact Wick factorization
    `⟨occ(n_j) occ(n_k)⟩ = f_j f_k` for `j ≠ k`, exact one-body modular Hamiltonian
    `-ln ρ(f, n) = -∑_k ln(1 - f_k) + ∑_k ln((1 - f_k) / f_k) occ(n_k)`, and exact Walsh/Pauli-Z
    orthogonality `∑_n (-ln ρ(f, n)) ∏_{k ∈ S} (-1)^{n_k} = 0` for every subset `S` with `|S| ≥ 2`
    (proving every `k ≥ 2`-body operator weight vanishes identically), paired with exact partition
    of unity of orthogonal `k`-body weight fractions. -/
theorem thm_mlme_peschel_gaussian_zero_higher_body_weight :
    (∀ (m : ℕ) (f : Fin m → ℝ),
      (∀ k : Fin m, 0 < f k ∧ f k < 1) →
      (∑ n : Fin m → Bool, mlmeGaussianProb f n) = 1 ∧
      (∀ k : Fin m, (∑ n : Fin m → Bool, mlmeGaussianProb f n * mlmeOcc (n k)) = f k) ∧
      (∀ j k : Fin m, j ≠ k →
        (∑ n : Fin m → Bool, mlmeGaussianProb f n * (mlmeOcc (n j) * mlmeOcc (n k))) =
          f j * f k) ∧
      (∀ n : Fin m → Bool,
        0 < mlmeGaussianProb f n ∧
        mlmeGaussianModularK f n =
          -(∑ k : Fin m, Real.log (1 - f k)) +
            ∑ k : Fin m, Real.log ((1 - f k) / f k) * mlmeOcc (n k)) ∧
      (∀ S : Finset (Fin m), 2 ≤ S.card →
        (∑ n : Fin m → Bool, mlmeGaussianModularK f n * mlmeWalshChar S n) = 0)) ∧
    (∀ w1Sq w2Sq w3Sq : ℝ,
      0 ≤ w1Sq → 0 ≤ w2Sq → 0 ≤ w3Sq → 0 < w1Sq + w2Sq + w3Sq →
      0 ≤ mlmeHigherWeightFracSq w1Sq w2Sq w3Sq ∧
      mlmeHigherWeightFracSq w1Sq w2Sq w3Sq ≤ 1 ∧
      mlmeLocalWeightFracSq w1Sq w2Sq w3Sq + mlmeHigherWeightFracSq w1Sq w2Sq w3Sq = 1 ∧
      (mlmeHigherWeightFracSq w1Sq w2Sq w3Sq = 0 ↔ w3Sq = 0) ∧
      (w3Sq = 0 → mlmeLocalWeightFracSq w1Sq w2Sq w3Sq = 1) ∧
      (0 < w3Sq → 0 < mlmeHigherWeightFracSq w1Sq w2Sq w3Sq)) := by
  refine ⟨?_, ?_⟩
  · intro m f hf
    refine ⟨mlme_gaussian_sum_one f, mlme_gaussian_expect_occ f, mlme_gaussian_wick f,
      mlme_gaussian_modular_k f hf, mlme_gaussian_walsh_higher_zero f hf⟩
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

/-- Headline Theorem 2: Closed-form algebraic properties of the Rindler linear inverse-temperature
    profile `β_loc(x) = 2 π x` (additivity, scaling, positivity) and the 1+1D CFT finite-interval
    profile `β_CFT(x, L) = 2 π x (L - x) / L` (positivity, midpoint symmetry, horizon-limit ratio
    `β_CFT(x, L) / β_loc(x) = 1 - x / L`, midpoint maximum), paired with the exact diagonal
    normal-mode modular first-law identity and Gibbs inequality `δ⟨K_q⟩ - δS = D(p ‖ q) ≥ 0`. -/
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

/-- Maximal-rank uniform diagonal reduced density matrix on a region of `a` qudits of local
    dimension `d`: `ρ_A(i) = 1 / (d ^ a : ℝ)` for `i : Fin (d ^ a)`. -/
noncomputable def mlmeMaxMixedState (d a : ℕ) : Fin (d ^ a) → ℝ :=
  fun _ => 1 / ((d ^ a : ℕ) : ℝ)

/-- Modular Hamiltonian eigenvalue `K_A(i) = -ln ρ_A(i)` on the maximal-rank uniform state. -/
noncomputable def mlmeMaxMixedK (d a : ℕ) (i : Fin (d ^ a)) : ℝ :=
  -Real.log (mlmeMaxMixedState d a i)

/-- Traceless modular Hamiltonian `K_A^0(i) = K_A(i) - (1 / d^a) ∑_j K_A(j)` on the maximal-rank
    uniform state. -/
noncomputable def mlmeMaxMixedTracelessK (d a : ℕ) (i : Fin (d ^ a)) : ℝ :=
  mlmeMaxMixedK d a i - (∑ j : Fin (d ^ a), mlmeMaxMixedK d a j) / ((d ^ a : ℕ) : ℝ)

/-- Headline Theorem 3: Exact stabilizer flat-spectrum theorem proving normalization, exact
    von Neumann entropy `S_1 = ln r`, exact Rényi flatness `S_2 = S_1 = ln r`, and identically zero
    modular variance `Var(K_A) = 0` on the support of any uniform rank-`r` state, together with
    exact normalization, modular eigenvalue `K_A(i) = a ln d`, von Neumann entropy `a ln d`, zero
    modular variance, and identically vanishing traceless modular Hamiltonian
    `K_A(i) - (∑_j K_A(j)) / d^a = 0` for every basis state `i : Fin (d ^ a)` of the maximal-rank
    uniform diagonal state on `a` qudits of local dimension `d ≥ 2`. -/
theorem thm_mlme_stabilizer_flat_spectrum_and_erasure_wedge :
    (∀ r : ℕ, 1 ≤ r →
      (∑ i : Fin r, mlmeUniformSpec r i) = 1 ∧
      mlmeDiagEntropy (mlmeUniformSpec r) = Real.log (r : ℝ) ∧
      mlmeRenyi2 (mlmeUniformSpec r) = Real.log (r : ℝ) ∧
      mlmeRenyi2 (mlmeUniformSpec r) = mlmeDiagEntropy (mlmeUniformSpec r) ∧
      mlmeModularVar (mlmeUniformSpec r) = 0) ∧
    (∀ (d a : ℕ), 2 ≤ d →
      (∑ i : Fin (d ^ a), mlmeMaxMixedState d a i) = 1 ∧
      (∀ i : Fin (d ^ a), mlmeMaxMixedK d a i = (a : ℝ) * Real.log (d : ℝ)) ∧
      (∀ i : Fin (d ^ a), mlmeMaxMixedTracelessK d a i = 0) ∧
      mlmeDiagEntropy (mlmeMaxMixedState d a) = (a : ℝ) * Real.log (d : ℝ) ∧
      mlmeModularVar (mlmeMaxMixedState d a) = 0) := by
  have hUnif : ∀ r : ℕ, 1 ≤ r →
      (∑ i : Fin r, mlmeUniformSpec r i) = 1 ∧
      mlmeDiagEntropy (mlmeUniformSpec r) = Real.log (r : ℝ) ∧
      mlmeRenyi2 (mlmeUniformSpec r) = Real.log (r : ℝ) ∧
      mlmeRenyi2 (mlmeUniformSpec r) = mlmeDiagEntropy (mlmeUniformSpec r) ∧
      mlmeModularVar (mlmeUniformSpec r) = 0 := by
    intro r hr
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
    have hPur : (∑ i : Fin r, mlmeUniformSpec r i ^ 2) = 1 / (r : ℝ) := by
      unfold mlmeUniformSpec
      rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
      field_simp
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
  refine ⟨hUnif, ?_⟩
  intro d a hd
  have hdPos : 0 < d := by omega
  have hdaPosNat : 0 < d ^ a := Nat.pow_pos hdPos
  have hdaGe1 : 1 ≤ d ^ a := by omega
  have hdPosR : (0 : ℝ) < (d : ℝ) := by exact_mod_cast hdPos
  have hCastPow : ((d ^ a : ℕ) : ℝ) = (d : ℝ) ^ a := by push_cast; rfl
  have hdaPos : (0 : ℝ) < ((d ^ a : ℕ) : ℝ) := by
    rw [hCastPow]
    exact pow_pos hdPosR a
  have hdaNe : ((d ^ a : ℕ) : ℝ) ≠ 0 := ne_of_gt hdaPos
  have hSpec := hUnif (d ^ a) hdaGe1
  have hNorm : (∑ i : Fin (d ^ a), mlmeMaxMixedState d a i) = 1 := hSpec.1
  have hK : ∀ i : Fin (d ^ a), mlmeMaxMixedK d a i = (a : ℝ) * Real.log (d : ℝ) := by
    intro i
    unfold mlmeMaxMixedK mlmeMaxMixedState
    rw [Real.log_div one_ne_zero hdaNe, Real.log_one, zero_sub, neg_neg, hCastPow, Real.log_pow]
  have hTraceless : ∀ i : Fin (d ^ a), mlmeMaxMixedTracelessK d a i = 0 := by
    intro i
    unfold mlmeMaxMixedTracelessK
    have hSumK : (∑ j : Fin (d ^ a), mlmeMaxMixedK d a j) =
        ((d ^ a : ℕ) : ℝ) * ((a : ℝ) * Real.log (d : ℝ)) := by
      have hCon : (∑ j : Fin (d ^ a), mlmeMaxMixedK d a j) =
          ∑ _j : Fin (d ^ a), (a : ℝ) * Real.log (d : ℝ) :=
        Finset.sum_congr rfl fun j _ => hK j
      rw [hCon, Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
    rw [hK i, hSumK, mul_comm ((d ^ a : ℕ) : ℝ), mul_div_assoc, div_self hdaNe, mul_one, sub_self]
  have hEnt : mlmeDiagEntropy (mlmeMaxMixedState d a) = (a : ℝ) * Real.log (d : ℝ) := by
    have hE : mlmeDiagEntropy (mlmeMaxMixedState d a) = Real.log ((d ^ a : ℕ) : ℝ) := hSpec.2.1
    rw [hE, hCastPow, Real.log_pow]
  have hVar : mlmeModularVar (mlmeMaxMixedState d a) = 0 := hSpec.2.2.2.2
  exact ⟨hNorm, hK, hTraceless, hEnt, hVar⟩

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

/-- Headline Theorem 4: Integer 4-simplex `SL(2, ℂ)⁴ × (CP¹)^{10}` Cartan/polar parameter count
    (`44 = 4 (boost rapidities) + 12 (SU(2)⁴ Euler angles) + 8 (boost S² axes) + 20 (CP¹ spinors)`),
    paired with the exact algebraic vanishing of the defined linear variation form
    `mlmeSu2LinearVar A n phi = ∑ A_b (φ · n_b)` under 3D bivector closure `∑ A_b n_b = 0`, and
    negative-semidefiniteness (strict negativity whenever a positive-area normal is non-collinear
    with `φ`) of the defined quadratic form `mlmeSu2QuadHess A n phi` on unit normals. -/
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
    valence `3` and `{0,1,3}` of valence `4`), paired with weighted multi-hinge deficit sum
    linearity under the hypothesis `dSumTheta h = -dEps h`, the exact squared-norm flatness-peak
    identity and upper bound for the finite two-hinge oscillatory phase sum `mlmeTwoHingePhaseSum`,
    and existence of a non-rank-1 `2 × 2` weight matrix (`I₂`). -/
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
