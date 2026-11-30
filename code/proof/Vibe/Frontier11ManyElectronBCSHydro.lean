module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.LinearAlgebra.Matrix.DotProduct
public import Mathlib.Topology.MetricSpace.Pseudo.Defs

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Analysis.Calculus.Deriv.Inv
import Mathlib.Analysis.Matrix.Spectrum
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Phase 11 Track 11G: Many-Electron Atoms (`Z = 1..10`), Covalent Bonding, `D₄` BCS Superconductivity, and Isotropic Navier-Stokes Hydrodynamics

Lean `4.35.0` + Mathlib `v4.35.0` formalization providing six machine-checked headline theorems
accompanying the pure-Rust multi-core engine
(`code/compute/frontiers/many-electron-bcs-hydro-p11-rust/`) and fail-closed verification suite
(`test/verify/frontier11-many-electron-bcs-hydro.ts`).

## Honest Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below; `0 sorry`, `0 axiom`, `0 native_decide`,
  `0 open Classical`, `0 unsafe`, `0 implemented_by`, axioms strictly within
  `{propext, Quot.sound, Classical.choice}`):**
  1. `Vibe.Frontier11.thm_f11_mh_hartree_fock_variational_energy_bound`:
     Exact finite-dimensional Rayleigh-Ritz variational theorem for EVERY real symmetric matrix
     `H : Matrix (Fin (m + 1)) (Fin (m + 1)) ℝ` (`Hᵀ = H`): existence of ground-state energy `E₀`
     and normalized eigenvector `ψ₀` (`H *ᵥ ψ₀ = E₀ • ψ₀`, `ψ₀ ⬝ᵥ ψ₀ = 1`) such that
     `E₀ ≤ (ψ ⬝ᵥ (H *ᵥ ψ)) / (ψ ⬝ᵥ ψ)` for EVERY nonzero trial vector `ψ` (attaining equality at
     `ψ₀` and bounding every eigenvalue from below), paired with the exact Slater-Condon
     two-electron Coulomb-exchange inequality (`0 ≤ K ≤ J` proved directly from positive-kernel
     Lagrange expansion, forcing Hund's first rule `E_0 ≤ E_triplet = E_0 + J - K ≤ E_0 + J + K = E_singlet`).
  2. `Vibe.Frontier11.thm_f11_mh_pauli_exclusion_shell_filling_z1_to_10`:
     Exact antisymmetric two-fermion Slater determinant vanishing (`ψ(x, x) = 0`, `det(φ, φ) = 0`,
     linear-dependence collapse), exact general shell capacity law `∑_{l < n} 2(2 l + 1) = 2 n²`
     specializing to `n = 1, 2` capacities `2, 8` (`2 + 8 = 10` noble-gas Neon closure), and exact
     aufbau `(1s, 2s, 2p)` occupancies, valence counts, and Hund unpaired spin counts across all
     ten elements `Z = 1..10` (`H` through `Ne`).
  3. `Vibe.Frontier11.thm_f11_mh_covalent_dissociation_morse_stability`:
     Exact Mathlib `HasDerivAt` first and second derivatives of the Morse covalent potential
     `V(R) = D_e (1 - exp(-a (R - R_e)))² - D_e` for all `D_e > 0, a > 0, R_e ∈ ℝ`, global lower
     bound `V(R) ≥ -D_e` everywhere, uniqueness of both the global minimum and the stationary point
     at `R = R_e` (`V'(R_e) = 0`, `V''(R_e) = 2 D_e a² > 0`), and exact asymptotic dissociation
     `Filter.Tendsto V atTop (nhds 0)` (`lim_{R → ∞} V(R) = 0`).
  4. `Vibe.Frontier11.thm_f11_mh_bcs_bogoliubov_gap_and_cooper_pairing`:
     Exact `2 × 2` Bogoliubov-de Gennes quasiparticle dispersion `E_k = √(ξ_k² + Δ²) ≥ |Δ| > 0`,
     exact unitary Bogoliubov normalization `u_k² + v_k² = 1` and exact positive/negative-branch
     eigenvector equations for `H_BdG = [[ξ_k, Δ], [Δ, -ξ_k]]`, exact weak-coupling BCS gap
     positivity and monotonicity `Δ = 2 ω_D exp(-1 / (N_0 V)) > 0` for any attractive `V > 0`,
     and exact repulsive/non-attractive negative control (`V ≤ 0` forces `Δ = 0`).
  5. `Vibe.Frontier11.thm_f11_mh_d4_isotropic_navier_stokes_stress_o4`:
     Exact 24-root `D₄` lattice-Boltzmann stress-tensor isotropy (`∑ c_{a,μ} c_{a,ν} = 12 δ_{μν}`
     and rank-4 `O(4)` isotropic tensor
     `∑ c_{a,μ} c_{a,ν} c_{a,ρ} c_{a,σ} = 4 (δ_{μν} δ_{ρσ} + δ_{μρ} δ_{νσ} + δ_{μσ} δ_{νρ})`),
     exact `D4Q25` (`w_0 = 1/3, w_1 = 1/36, c_s² = 1/3`) Chapman-Enskog matching
     `∑ w_q c_{q,μ} c_{q,ν} c_{q,ρ} c_{q,σ} = c_s⁴ (δδ + δδ + δδ)`, explicit contrast with the
     8-velocity `ℤ⁴` stencil failing rank-4 isotropy (`∑ c_x² c_y² = 0 ≠ ∑ c_x⁴ / 3`), and exact
     `O(a⁴)` isotropic shear viscosity positivity `ν = c_s² (τ - 1/2) > 0 ↔ τ > 1/2`.
  6. `Vibe.Frontier11.thm_f11_mh_tier_c_strongly_correlated_matter_boundary`:
     Honest Tier-C epistemic boundary separating mean-field HF/LSDA (`Z = 1..10`), attractive-`U`
     s-wave BCS pairing, and low-Mach lattice-Boltzmann hydrodynamics from: (i) exponential full-CI
     many-fermion Fock spaces (`C(26, 10) = 5,311,735 > 10⁶`, `C(40, 20) = 137,846,528,820 > 10¹¹`),
     (ii) unconventional strong-coupling high-`T_c` cuprate pairing (certifying the weak-coupling
     BCS ceiling `Δ / ω_D ≤ 2 exp(-2) < 3 / 10` for `N_0 V ≤ 1 / 2`), and (iii) the Clay Millennium
     3D Navier-Stokes global smoothness problem (formalizing the exact `HasDerivAt` quadratic
     enstrophy-bound blowup witness `y(t) = y₀ / (1 - C y₀ t)` diverging at `T_* = 1 / (C y₀)`).

- **Tier B (Multi-Core Pure-Rust Numerical Verification):**
  `many-electron-bcs-hydro-p11-rust` executes live radial Kohn-Sham LSDA + Roothaan Hartree-Fock
  for all 10 elements `Z = 1..10` cross-checked against NIST ASD ionization energies and exact
  nonrelativistic total energies, live Cartesian-Gaussian LCAO-MO + active-space CI covalent curves
  and Morse fits for `H₂`, `LiH`, and symmetric `H₂O`, live 3D `{4,3,4}` attractive-Hubbard BCS
  gap sweeps `Δ(U, T)` plus repulsive-`U` control, and live 4D `D₄` (`D4Q25`) vs `ℤ⁴` (`D4Q9`)
  shear-wave and Taylor-Green lattice-Boltzmann simulations.

- **Tier C (Honest Open Frontiers: Zero Overclaims):**
  Exact full-CI many-electron solutions at large `Z`, strongly correlated repulsive-Hubbard
  high-`T_c` cuprate superconductivity, and 3D continuum Navier-Stokes global regularity remain
  open frontiers.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Frontier11

/-! ## Section 1: Finite-Dimensional Rayleigh-Ritz Variational Theorem & Slater-Condon Hund Splitting -/

/-- Exact Slater-Condon spin-triplet two-electron energy `E_triplet = E_0 + J - K`. -/
def f11MhSlaterTriplet (E0 J K : ℝ) : ℝ :=
  E0 + J - K

/-- Exact Slater-Condon spin-singlet two-electron energy `E_singlet = E_0 + J + K`. -/
def f11MhSlaterSinglet (E0 J K : ℝ) : ℝ :=
  E0 + J + K

/-- Finite-basis Coulomb integral `J_ab = ∑_m (∑_i φ_a(i)² L(i, m)) (∑_j φ_b(j)² L(j, m))` for a
    positive-semidefinite factored interaction kernel `W(i, j) = ∑_m L(i, m) L(j, m)`. -/
def f11MhCoulombJ {d r : ℕ} (phiA phiB : Fin d → ℝ) (L : Fin d → Fin r → ℝ) : ℝ :=
  ∑ m : Fin r, (∑ i : Fin d, phiA i ^ 2 * L i m) * (∑ j : Fin d, phiB j ^ 2 * L j m)

/-- Finite-basis exchange integral `K_ab = ∑_m (∑_i φ_a(i) φ_b(i) L(i, m))²` for a factored
    interaction kernel `W(i, j) = ∑_m L(i, m) L(j, m)`. -/
def f11MhExchangeK {d r : ℕ} (phiA phiB : Fin d → ℝ) (L : Fin d → Fin r → ℝ) : ℝ :=
  ∑ m : Fin r, (∑ i : Fin d, phiA i * phiB i * L i m) ^ 2

private theorem f11_mh_weighted_cs {d : ℕ} (a b w : Fin d → ℝ) (hw : ∀ i, 0 ≤ w i) :
    (∑ i : Fin d, a i * b i * w i) ^ 2 ≤
      (∑ i : Fin d, a i ^ 2 * w i) * (∑ j : Fin d, b j ^ 2 * w j) := by
  have hLagrange :
      ∑ i : Fin d, ∑ j : Fin d, w i * w j * (a i * b j - a j * b i) ^ 2 =
        2 * ((∑ i : Fin d, a i ^ 2 * w i) * (∑ j : Fin d, b j ^ 2 * w j) -
          (∑ i : Fin d, a i * b i * w i) ^ 2) := by
    have hExpand :
        (∑ i : Fin d, ∑ j : Fin d, w i * w j * (a i * b j - a j * b i) ^ 2) =
          (∑ i : Fin d, ∑ j : Fin d, (a i ^ 2 * w i) * (b j ^ 2 * w j)) +
          (∑ i : Fin d, ∑ j : Fin d, (b i ^ 2 * w i) * (a j ^ 2 * w j)) -
          2 * (∑ i : Fin d, ∑ j : Fin d, (a i * b i * w i) * (a j * b j * w j)) := by
      have hTerm : ∀ i j : Fin d,
          w i * w j * (a i * b j - a j * b i) ^ 2 =
            (a i ^ 2 * w i) * (b j ^ 2 * w j) +
            (b i ^ 2 * w i) * (a j ^ 2 * w j) -
            2 * ((a i * b i * w i) * (a j * b j * w j)) := by
        intro i j
        ring
      simp_rw [hTerm, Finset.sum_sub_distrib, Finset.sum_add_distrib, ← Finset.mul_sum]
    have hProd : ∀ (f g : Fin d → ℝ),
        (∑ i : Fin d, ∑ j : Fin d, f i * g j) = (∑ i : Fin d, f i) * (∑ j : Fin d, g j) := by
      intro f g
      rw [Finset.sum_mul]
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Finset.mul_sum]
    rw [hExpand, hProd, hProd, hProd]
    ring
  have hNonneg :
      0 ≤ ∑ i : Fin d, ∑ j : Fin d, w i * w j * (a i * b j - a j * b i) ^ 2 :=
    Finset.sum_nonneg fun i _ =>
      Finset.sum_nonneg fun j _ =>
        mul_nonneg (mul_nonneg (hw i) (hw j)) (sq_nonneg _)
  linarith

private theorem f11_mh_fin_exists_min :
    ∀ (m : ℕ) (f : Fin (m + 1) → ℝ), ∃ i0 : Fin (m + 1), ∀ i : Fin (m + 1), f i0 ≤ f i
  | 0, _ => ⟨0, fun i => by rw [Fin.eq_zero i]⟩
  | k + 1, f => by
      obtain ⟨j0, hj0⟩ := f11_mh_fin_exists_min k (fun j : Fin (k + 1) => f j.succ)
      rcases le_or_gt (f 0) (f j0.succ) with hLe | hGt
      · refine ⟨0, fun i => Fin.cases (le_refl _) (fun j => le_trans hLe (hj0 j)) i⟩
      · refine ⟨j0.succ, fun i => Fin.cases (le_of_lt hGt) (fun j => hj0 j) i⟩

private theorem f11_mh_rayleigh_ritz_symmetric {m : ℕ}
    (H : Matrix (Fin (m + 1)) (Fin (m + 1)) ℝ) (hSym : Matrix.transpose H = H) :
    ∃ (E0 : ℝ) (psi0 : Fin (m + 1) → ℝ),
      Matrix.mulVec H psi0 = E0 • psi0 ∧
      dotProduct psi0 psi0 = 1 ∧
      (dotProduct psi0 (Matrix.mulVec H psi0)) / (dotProduct psi0 psi0) = E0 ∧
      (∀ psi : Fin (m + 1) → ℝ, E0 * (dotProduct psi psi) ≤ dotProduct psi (Matrix.mulVec H psi)) ∧
      (∀ psi : Fin (m + 1) → ℝ, 0 < dotProduct psi psi →
        E0 ≤ (dotProduct psi (Matrix.mulVec H psi)) / (dotProduct psi psi)) ∧
      (∀ (lam : ℝ) (v : Fin (m + 1) → ℝ), 0 < dotProduct v v →
        Matrix.mulVec H v = lam • v → E0 ≤ lam) := by
  have hH : H.IsHermitian := (Matrix.conjTranspose_eq_transpose_of_trivial H).trans hSym
  set U : Matrix (Fin (m + 1)) (Fin (m + 1)) ℝ :=
    (hH.eigenvectorUnitary : Matrix (Fin (m + 1)) (Fin (m + 1)) ℝ)
  have hUT : star U = Matrix.transpose U := by
    rw [Matrix.star_eq_conjTranspose, Matrix.conjTranspose_eq_transpose_of_trivial]
  have hUTU : Matrix.transpose U * U = 1 := by
    rw [← hUT]
    exact Unitary.coe_star_mul_self hH.eigenvectorUnitary
  have hUUT : U * Matrix.transpose U = 1 := by
    rw [← hUT]
    exact Unitary.coe_mul_star_self hH.eigenvectorUnitary
  have hSpec : H = U * Matrix.diagonal hH.eigenvalues * Matrix.transpose U := by
    have h := hH.spectral_theorem
    rw [Unitary.conjStarAlgAut_apply, RCLike.ofReal_real_eq_id, Function.id_comp] at h
    change H = U * Matrix.diagonal hH.eigenvalues * star U at h
    rw [hUT] at h
    exact h
  obtain ⟨i0, hi0⟩ := f11_mh_fin_exists_min m hH.eigenvalues
  let E0 : ℝ := hH.eigenvalues i0
  have hE0Le : ∀ i : Fin (m + 1), E0 ≤ hH.eigenvalues i := hi0
  let psi0 : Fin (m + 1) → ℝ := Matrix.mulVec U (Pi.single i0 (1 : ℝ))
  have hVecMulU : ∀ v : Fin (m + 1) → ℝ, Matrix.vecMul v U = Matrix.mulVec (Matrix.transpose U) v := by
    intro v
    have h := Matrix.vecMul_transpose (Matrix.transpose U) v
    rw [Matrix.transpose_transpose] at h
    exact h
  have hUTPsi0 : Matrix.mulVec (Matrix.transpose U) psi0 = Pi.single i0 (1 : ℝ) := by
    dsimp only [psi0]
    rw [Matrix.mulVec_mulVec, hUTU, Matrix.one_mulVec]
  have hDiagSingle :
      Matrix.mulVec (Matrix.diagonal hH.eigenvalues) (Pi.single i0 (1 : ℝ)) =
        E0 • Pi.single i0 (1 : ℝ) := by
    ext i
    rw [Matrix.mulVec_diagonal, Pi.smul_apply, smul_eq_mul]
    by_cases hi : i = i0
    · subst hi
      simp only [Pi.single_eq_same, mul_one, E0]
    · simp only [Pi.single_eq_of_ne hi, mul_zero]
  have hEigen0 : Matrix.mulVec H psi0 = E0 • psi0 := by
    rw [hSpec, ← Matrix.mulVec_mulVec, ← Matrix.mulVec_mulVec, hUTPsi0, hDiagSingle,
      Matrix.mulVec_smul]
  have hNorm0 : dotProduct psi0 psi0 = 1 := by
    calc
      dotProduct psi0 psi0 = dotProduct (Matrix.mulVec U (Pi.single i0 (1 : ℝ))) psi0 := rfl
      _ = dotProduct (Matrix.vecMul (Pi.single i0 (1 : ℝ)) (Matrix.transpose U)) psi0 := by
          rw [← Matrix.vecMul_transpose]
      _ = dotProduct (Pi.single i0 (1 : ℝ)) (Matrix.mulVec (Matrix.transpose U) psi0) :=
          (Matrix.dotProduct_mulVec _ _ _).symm
      _ = dotProduct (Pi.single i0 (1 : ℝ)) (Pi.single i0 (1 : ℝ)) := by rw [hUTPsi0]
      _ = 1 := by rw [single_dotProduct, Pi.single_eq_same, mul_one]
  have hRay0 : (dotProduct psi0 (Matrix.mulVec H psi0)) / (dotProduct psi0 psi0) = E0 := by
    rw [hEigen0, dotProduct_smul, smul_eq_mul, hNorm0, mul_one, div_one]
  have hQuadBound :
      ∀ psi : Fin (m + 1) → ℝ, E0 * (dotProduct psi psi) ≤ dotProduct psi (Matrix.mulVec H psi) := by
    intro psi
    let y : Fin (m + 1) → ℝ := Matrix.mulVec (Matrix.transpose U) psi
    have hNormEq : dotProduct psi psi = ∑ i : Fin (m + 1), y i ^ 2 := by
      have h1 : dotProduct y y = dotProduct psi psi := by
        calc
          dotProduct y y = dotProduct (Matrix.vecMul psi U) y := by
              congr 1
              exact (hVecMulU psi).symm
          _ = dotProduct psi (Matrix.mulVec U y) :=
              (Matrix.dotProduct_mulVec psi U y).symm
          _ = dotProduct psi (Matrix.mulVec (U * Matrix.transpose U) psi) := by
              dsimp only [y]
              rw [Matrix.mulVec_mulVec]
          _ = dotProduct psi psi := by rw [hUUT, Matrix.one_mulVec]
      rw [← h1]
      unfold dotProduct
      refine Finset.sum_congr rfl fun i _ => ?_
      ring
    have hQuadEq : dotProduct psi (Matrix.mulVec H psi) = ∑ i : Fin (m + 1), hH.eigenvalues i * y i ^ 2 := by
      have h1 : dotProduct psi (Matrix.mulVec H psi) =
          dotProduct y (Matrix.mulVec (Matrix.diagonal hH.eigenvalues) y) := by
        calc
          dotProduct psi (Matrix.mulVec H psi)
              = dotProduct psi
                  (Matrix.mulVec (U * Matrix.diagonal hH.eigenvalues * Matrix.transpose U) psi) := by
                rw [hSpec]
          _ = dotProduct psi (Matrix.mulVec U (Matrix.mulVec (Matrix.diagonal hH.eigenvalues) y)) := by
              dsimp only [y]
              rw [← Matrix.mulVec_mulVec, ← Matrix.mulVec_mulVec]
          _ = dotProduct (Matrix.vecMul psi U) (Matrix.mulVec (Matrix.diagonal hH.eigenvalues) y) :=
              Matrix.dotProduct_mulVec _ _ _
          _ = dotProduct y (Matrix.mulVec (Matrix.diagonal hH.eigenvalues) y) := by
              congr 1
              exact hVecMulU psi
      rw [h1]
      unfold dotProduct
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Matrix.mulVec_diagonal]
      ring
    rw [hNormEq, hQuadEq, Finset.mul_sum]
    refine Finset.sum_le_sum fun i _ => ?_
    exact mul_le_mul_of_nonneg_right (hE0Le i) (sq_nonneg (y i))
  have hDivBound :
      ∀ psi : Fin (m + 1) → ℝ, 0 < dotProduct psi psi →
        E0 ≤ (dotProduct psi (Matrix.mulVec H psi)) / (dotProduct psi psi) := by
    intro psi hPos
    exact (le_div_iff₀ hPos).mpr (hQuadBound psi)
  have hEigBound :
      ∀ (lam : ℝ) (v : Fin (m + 1) → ℝ), 0 < dotProduct v v →
        Matrix.mulVec H v = lam • v → E0 ≤ lam := by
    intro lam v hPos hEv
    have hB := hDivBound v hPos
    rw [hEv, dotProduct_smul, smul_eq_mul, mul_div_cancel_right₀ lam (ne_of_gt hPos)] at hB
    exact hB
  exact ⟨E0, psi0, hEigen0, hNorm0, hRay0, hQuadBound, hDivBound, hEigBound⟩

/-- Headline 1 (Finite-Dimensional Rayleigh-Ritz Variational Principle & Slater-Condon Exchange):
    1. For EVERY dimension `m + 1` and EVERY real symmetric Hamiltonian matrix
       `H : Matrix (Fin (m + 1)) (Fin (m + 1)) ℝ` (`Matrix.transpose H = H`), there exists a
       ground-state energy `E₀` and unit eigenvector `ψ₀` (`H *ᵥ ψ₀ = E₀ • ψ₀`, `ψ₀ ⬝ᵥ ψ₀ = 1`)
       satisfying `E₀ ≤ (ψ ⬝ᵥ (H *ᵥ ψ)) / (ψ ⬝ᵥ ψ)` for EVERY nonzero trial vector `ψ`, attaining
       exact equality at `ψ₀`, and bounding every eigenvalue of `H` from below.
    2. For ANY finite basis and ANY nonnegative factored two-electron interaction kernel
       `W(i, j) = ∑_m L(i, m) L(j, m)` (`L(i, m) ≥ 0`), the exact exchange integral `K_ab` and
       Coulomb integral `J_ab` satisfy `0 ≤ K_ab ≤ J_ab`.
    3. Exact Slater-Condon two-electron Hund's first rule splitting:
       `E_singlet - E_triplet = 2 K`, and whenever `0 ≤ K ≤ J`,
       `E_0 ≤ E_triplet = E_0 + J - K ≤ E_0 + J + K = E_singlet` (strict when `K > 0`). -/
theorem thm_f11_mh_hartree_fock_variational_energy_bound :
    (∀ (m : ℕ) (H : Matrix (Fin (m + 1)) (Fin (m + 1)) ℝ), Matrix.transpose H = H →
      ∃ (E0 : ℝ) (psi0 : Fin (m + 1) → ℝ),
        Matrix.mulVec H psi0 = E0 • psi0 ∧
        dotProduct psi0 psi0 = 1 ∧
        (dotProduct psi0 (Matrix.mulVec H psi0)) / (dotProduct psi0 psi0) = E0 ∧
        (∀ psi : Fin (m + 1) → ℝ, E0 * (dotProduct psi psi) ≤ dotProduct psi (Matrix.mulVec H psi)) ∧
        (∀ psi : Fin (m + 1) → ℝ, 0 < dotProduct psi psi →
          E0 ≤ (dotProduct psi (Matrix.mulVec H psi)) / (dotProduct psi psi)) ∧
        (∀ (lam : ℝ) (v : Fin (m + 1) → ℝ), 0 < dotProduct v v →
          Matrix.mulVec H v = lam • v → E0 ≤ lam)) ∧
    (∀ (d r : ℕ) (phiA phiB : Fin d → ℝ) (L : Fin d → Fin r → ℝ),
      (∀ i m, 0 ≤ L i m) →
      0 ≤ f11MhExchangeK phiA phiB L ∧
        f11MhExchangeK phiA phiB L ≤ f11MhCoulombJ phiA phiB L) ∧
    (∀ E0 J K : ℝ,
      f11MhSlaterSinglet E0 J K - f11MhSlaterTriplet E0 J K = 2 * K ∧
      (0 ≤ K → f11MhSlaterTriplet E0 J K ≤ f11MhSlaterSinglet E0 J K) ∧
      (0 < K → f11MhSlaterTriplet E0 J K < f11MhSlaterSinglet E0 J K) ∧
      (0 ≤ K → K ≤ J →
        E0 ≤ f11MhSlaterTriplet E0 J K ∧
          f11MhSlaterTriplet E0 J K ≤ f11MhSlaterSinglet E0 J K)) := by
  refine ⟨fun _ H hSym => f11_mh_rayleigh_ritz_symmetric H hSym, ?_, ?_⟩
  · intro d r phiA phiB L hL
    unfold f11MhExchangeK f11MhCoulombJ
    refine ⟨Finset.sum_nonneg fun m _ => sq_nonneg _, ?_⟩
    refine Finset.sum_le_sum fun m _ => ?_
    exact f11_mh_weighted_cs phiA phiB (fun i => L i m) (fun i => hL i m)
  · intro E0 J K
    unfold f11MhSlaterSinglet f11MhSlaterTriplet
    exact ⟨by ring, fun hK => by linarith, fun hK => by linarith,
      fun hK hKJ => ⟨by linarith, by linarith⟩⟩


/-! ## Section 2: Pauli Exclusion, Shell Capacities `2 n²`, and `Z = 1..10` Aufbau Filling -/

/-- Exact antisymmetric two-fermion Slater determinant `φ₁(x₁) φ₂(x₂) - φ₁(x₂) φ₂(x₁)`. -/
def f11MhSlaterDet2 {X : Type} (phi1 phi2 : X → ℝ) (x1 x2 : X) : ℝ :=
  phi1 x1 * phi2 x2 - phi1 x2 * phi2 x1

/-- Spin-degenerate subshell capacity `2 (2 l + 1)` for orbital angular momentum `l : ℕ`. -/
def f11MhSubshellCap (l : ℕ) : ℕ :=
  2 * (2 * l + 1)

/-- Principal shell capacity `∑_{l = 0}^{n - 1} 2 (2 l + 1)` for principal quantum number `n`. -/
def f11MhShellCap (n : ℕ) : ℕ :=
  ∑ l ∈ Finset.range n, f11MhSubshellCap l

/-- Ground-state `1s` orbital occupancy for atomic number `Z ∈ [1, 10]`. -/
def f11MhOcc1s (Z : ℕ) : ℕ :=
  min Z 2

/-- Ground-state `2s` orbital occupancy for atomic number `Z ∈ [1, 10]`. -/
def f11MhOcc2s (Z : ℕ) : ℕ :=
  min (Z - 2) 2

/-- Ground-state `2p` orbital occupancy for atomic number `Z ∈ [1, 10]`. -/
def f11MhOcc2p (Z : ℕ) : ℕ :=
  min (Z - 4) 6

/-- Outermost-shell valence electron count for `Z ∈ [1, 10]`. -/
def f11MhValence (Z : ℕ) : ℕ :=
  if Z ≤ 2 then f11MhOcc1s Z else f11MhOcc2s Z + f11MhOcc2p Z

/-- Hund's first-rule ground-state unpaired electron count `2 S` for `Z ∈ [1, 10]`. -/
def f11MhUnpairedSpins (Z : ℕ) : ℕ :=
  if Z ≤ 2 then (if Z = 1 then 1 else 0)
  else if Z ≤ 4 then (if Z = 3 then 1 else 0)
  else
    let p := f11MhOcc2p Z
    if p ≤ 3 then p else 6 - p

private theorem f11_mh_shell_cap_formula (n : ℕ) : f11MhShellCap n = 2 * n ^ 2 := by
  induction n with
  | zero =>
      unfold f11MhShellCap
      simp
  | succ k ih =>
      unfold f11MhShellCap at ih ⊢
      rw [Finset.sum_range_succ, ih]
      unfold f11MhSubshellCap
      ring

private theorem f11_mh_z1_to_10_aufbau_table :
    (∀ z : Fin 10,
      let Z := z.val + 1
      f11MhOcc1s Z + f11MhOcc2s Z + f11MhOcc2p Z = Z ∧
      f11MhOcc1s Z ≤ 2 ∧
      f11MhOcc2s Z ≤ 2 ∧
      f11MhOcc2p Z ≤ 6) ∧
    (f11MhValence 1 = 1 ∧ f11MhValence 2 = 2 ∧ f11MhValence 3 = 1 ∧ f11MhValence 4 = 2 ∧
     f11MhValence 5 = 3 ∧ f11MhValence 6 = 4 ∧ f11MhValence 7 = 5 ∧ f11MhValence 8 = 6 ∧
     f11MhValence 9 = 7 ∧ f11MhValence 10 = 8) ∧
    (f11MhUnpairedSpins 1 = 1 ∧ f11MhUnpairedSpins 2 = 0 ∧ f11MhUnpairedSpins 3 = 1 ∧
     f11MhUnpairedSpins 4 = 0 ∧ f11MhUnpairedSpins 5 = 1 ∧ f11MhUnpairedSpins 6 = 2 ∧
     f11MhUnpairedSpins 7 = 3 ∧ f11MhUnpairedSpins 8 = 2 ∧ f11MhUnpairedSpins 9 = 1 ∧
     f11MhUnpairedSpins 10 = 0) := by
  decide

/-- Headline 2 (Pauli Exclusion Principle, Shell Capacities `2 n²`, and `Z = 1..10` Aufbau):
    1. Exact two-fermion antisymmetry `ψ(x₂, x₁) = -ψ(x₁, x₂)`, Pauli exclusion vanishing at
       coincident spin-space coordinates `ψ(x, x) = 0`, vanishing for identical spin-orbitals
       `det(φ, φ) = 0`, and vanishing under orbital collinearity `φ₂ = c • φ₁`.
    2. Exact general principal-shell capacity formula `∑_{l < n} 2 (2 l + 1) = 2 n²` for ALL `n`,
       certifying `n = 1` (`2`), `n = 2` (`8 = 2 + 6`), and noble-gas Neon closure `2 + 8 = 10`.
    3. Exact particle conservation, Pauli subshell limits, outermost valence counts
       `(1, 2, 1, 2, 3, 4, 5, 6, 7, 8)`, and Hund unpaired spin counts
       `(1, 0, 1, 0, 1, 2, 3, 2, 1, 0)` across all ten elements `Z = 1..10` (`H..Ne`). -/
theorem thm_f11_mh_pauli_exclusion_shell_filling_z1_to_10 :
    (∀ (X : Type) (phi1 phi2 : X → ℝ) (x1 x2 x : X) (c : ℝ),
      f11MhSlaterDet2 phi1 phi2 x2 x1 = -f11MhSlaterDet2 phi1 phi2 x1 x2 ∧
      f11MhSlaterDet2 phi1 phi2 x x = 0 ∧
      f11MhSlaterDet2 phi1 phi1 x1 x2 = 0 ∧
      f11MhSlaterDet2 phi1 (fun y => c * phi1 y) x1 x2 = 0) ∧
    (∀ n : ℕ, f11MhShellCap n = 2 * n ^ 2) ∧
    (f11MhShellCap 1 = 2 ∧ f11MhShellCap 2 = 8 ∧ f11MhShellCap 1 + f11MhShellCap 2 = 10 ∧
      f11MhSubshellCap 0 = 2 ∧ f11MhSubshellCap 1 = 6 ∧ f11MhShellCap 3 = 18) ∧
    (∀ z : Fin 10,
      let Z := z.val + 1
      f11MhOcc1s Z + f11MhOcc2s Z + f11MhOcc2p Z = Z ∧
      f11MhOcc1s Z ≤ 2 ∧ f11MhOcc2s Z ≤ 2 ∧ f11MhOcc2p Z ≤ 6) ∧
    (f11MhValence 1 = 1 ∧ f11MhValence 2 = 2 ∧ f11MhValence 3 = 1 ∧ f11MhValence 4 = 2 ∧
     f11MhValence 5 = 3 ∧ f11MhValence 6 = 4 ∧ f11MhValence 7 = 5 ∧ f11MhValence 8 = 6 ∧
     f11MhValence 9 = 7 ∧ f11MhValence 10 = 8) ∧
    (f11MhUnpairedSpins 1 = 1 ∧ f11MhUnpairedSpins 2 = 0 ∧ f11MhUnpairedSpins 3 = 1 ∧
     f11MhUnpairedSpins 4 = 0 ∧ f11MhUnpairedSpins 5 = 1 ∧ f11MhUnpairedSpins 6 = 2 ∧
     f11MhUnpairedSpins 7 = 3 ∧ f11MhUnpairedSpins 8 = 2 ∧ f11MhUnpairedSpins 9 = 1 ∧
     f11MhUnpairedSpins 10 = 0) := by
  refine ⟨?_, f11_mh_shell_cap_formula, ?_,
    f11_mh_z1_to_10_aufbau_table.1, f11_mh_z1_to_10_aufbau_table.2.1,
    f11_mh_z1_to_10_aufbau_table.2.2⟩
  · intro X phi1 phi2 x1 x2 x c
    unfold f11MhSlaterDet2
    exact ⟨by ring, by ring, by ring, by ring⟩
  · refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
    · rw [f11_mh_shell_cap_formula]; norm_num
    · rw [f11_mh_shell_cap_formula]; norm_num
    · rw [f11_mh_shell_cap_formula, f11_mh_shell_cap_formula]; norm_num
    · unfold f11MhSubshellCap; norm_num
    · unfold f11MhSubshellCap; norm_num
    · rw [f11_mh_shell_cap_formula]; norm_num


/-! ## Section 3: Covalent Morse Potential `HasDerivAt` Stability & Asymptotic Dissociation -/

/-- Exact Morse covalent binding potential `V(R) = D_e (1 - exp(-a (R - R_e)))² - D_e`. -/
noncomputable def f11MhMorseV (De a Re R : ℝ) : ℝ :=
  De * (1 - Real.exp (-a * (R - Re))) ^ 2 - De

/-- Analytic first derivative `V'(R) = 2 D_e a exp(-a (R - R_e)) (1 - exp(-a (R - R_e)))`. -/
noncomputable def f11MhMorseV1 (De a Re R : ℝ) : ℝ :=
  2 * De * a * Real.exp (-a * (R - Re)) * (1 - Real.exp (-a * (R - Re)))

/-- Analytic second derivative `V''(R) = 2 D_e a² exp(-a (R - R_e)) (2 exp(-a (R - R_e)) - 1)`. -/
noncomputable def f11MhMorseV2 (De a Re R : ℝ) : ℝ :=
  2 * De * a ^ 2 * Real.exp (-a * (R - Re)) * (2 * Real.exp (-a * (R - Re)) - 1)

private theorem f11_mh_morse_derivs (De a Re R : ℝ) :
    HasDerivAt (f11MhMorseV De a Re) (f11MhMorseV1 De a Re R) R ∧
      HasDerivAt (f11MhMorseV1 De a Re) (f11MhMorseV2 De a Re R) R := by
  have hLin : HasDerivAt (fun t : ℝ => -a * (t - Re)) (-a * (1 - 0)) R :=
    ((hasDerivAt_id R).sub (hasDerivAt_const R Re)).const_mul (-a)
  have hExp :
      HasDerivAt (fun t : ℝ => Real.exp (-a * (t - Re)))
        (Real.exp (-a * (R - Re)) * (-a * (1 - 0))) R :=
    hLin.exp
  have hOneSub :
      HasDerivAt (fun t : ℝ => 1 - Real.exp (-a * (t - Re)))
        (0 - Real.exp (-a * (R - Re)) * (-a * (1 - 0))) R :=
    (hasDerivAt_const R (1 : ℝ)).sub hExp
  constructor
  · have hSqMul :
        HasDerivAt (fun t : ℝ => (1 - Real.exp (-a * (t - Re))) * (1 - Real.exp (-a * (t - Re))))
          ((0 - Real.exp (-a * (R - Re)) * (-a * (1 - 0))) * (1 - Real.exp (-a * (R - Re))) +
            (1 - Real.exp (-a * (R - Re))) *
              (0 - Real.exp (-a * (R - Re)) * (-a * (1 - 0)))) R :=
      hOneSub.mul hOneSub
    have hV :
        HasDerivAt
          (fun t : ℝ =>
            De * ((1 - Real.exp (-a * (t - Re))) * (1 - Real.exp (-a * (t - Re)))) - De)
          (De *
            ((0 - Real.exp (-a * (R - Re)) * (-a * (1 - 0))) * (1 - Real.exp (-a * (R - Re))) +
              (1 - Real.exp (-a * (R - Re))) *
                (0 - Real.exp (-a * (R - Re)) * (-a * (1 - 0)))) - 0) R :=
      (hSqMul.const_mul De).sub (hasDerivAt_const R De)
    have hFnEq :
        (fun t : ℝ =>
          De * ((1 - Real.exp (-a * (t - Re))) * (1 - Real.exp (-a * (t - Re)))) - De) =
        f11MhMorseV De a Re := by
      funext t
      unfold f11MhMorseV
      ring
    rw [hFnEq] at hV
    refine hV.congr_deriv ?_
    unfold f11MhMorseV1
    ring
  · have hProd :
        HasDerivAt
          (fun t : ℝ => Real.exp (-a * (t - Re)) * (1 - Real.exp (-a * (t - Re))))
          ((Real.exp (-a * (R - Re)) * (-a * (1 - 0))) * (1 - Real.exp (-a * (R - Re))) +
            Real.exp (-a * (R - Re)) *
              (0 - Real.exp (-a * (R - Re)) * (-a * (1 - 0)))) R :=
      hExp.mul hOneSub
    have hScaled := hProd.const_mul (2 * De * a)
    have hFnEq :
        (fun t : ℝ =>
          2 * De * a * (Real.exp (-a * (t - Re)) * (1 - Real.exp (-a * (t - Re))))) =
        f11MhMorseV1 De a Re := by
      funext t
      unfold f11MhMorseV1
      ring
    rw [hFnEq] at hScaled
    refine hScaled.congr_deriv ?_
    unfold f11MhMorseV2
    ring

/-- Headline 3 (Covalent Morse Potential Stability & Exact Dissociation Limit):
    For EVERY dissociation depth `D_e > 0`, inverse range `a > 0`, and equilibrium bond length
    `R_e ∈ ℝ`:
    1. Exact Mathlib `HasDerivAt` first and second derivatives `V'` and `V''` everywhere on `ℝ`.
    2. Exact global minimum `V(R_e) = -D_e` and universal bound `-D_e ≤ V(R)` for all `R ∈ ℝ`.
    3. Uniqueness of BOTH the global minimum (`V(R) = -D_e ↔ R = R_e`) and the stationary point
       (`V'(R) = 0 ↔ R = R_e`).
    4. Exact equilibrium stability: `HasDerivAt V 0 R_e` and positive harmonic curvature
       `V''(R_e) = 2 D_e a² > 0`.
    5. Exact asymptotic dissociation `lim_{R → ∞} V(R) = 0`, proved both as an explicit `ε-R₀`
       bound and as Mathlib `Filter.Tendsto (f11MhMorseV D_e a R_e) Filter.atTop (nhds 0)`. -/
theorem thm_f11_mh_covalent_dissociation_morse_stability :
    ∀ (De a Re : ℝ), 0 < De → 0 < a →
      (∀ R : ℝ,
        HasDerivAt (f11MhMorseV De a Re) (f11MhMorseV1 De a Re R) R ∧
        HasDerivAt (f11MhMorseV1 De a Re) (f11MhMorseV2 De a Re R) R) ∧
      (f11MhMorseV De a Re Re = -De ∧ ∀ R : ℝ, -De ≤ f11MhMorseV De a Re R) ∧
      (∀ R : ℝ,
        (f11MhMorseV De a Re R = -De ↔ R = Re) ∧
        (f11MhMorseV1 De a Re R = 0 ↔ R = Re)) ∧
      (HasDerivAt (f11MhMorseV De a Re) 0 Re ∧
        f11MhMorseV2 De a Re Re = 2 * De * a ^ 2 ∧
        0 < f11MhMorseV2 De a Re Re) ∧
      (∀ eps : ℝ, 0 < eps → ∃ R0 : ℝ, ∀ R : ℝ, R0 ≤ R → |f11MhMorseV De a Re R| < eps) ∧
      Filter.Tendsto (f11MhMorseV De a Re) Filter.atTop (nhds 0) := by
  intro De a Re hDe ha
  have hDeriv := f11_mh_morse_derivs De a Re
  have hExpEqOne : ∀ R : ℝ, Real.exp (-a * (R - Re)) = 1 ↔ R = Re := by
    intro R
    rw [Real.exp_eq_one_iff]
    constructor
    · intro h
      have hSub : R - Re = 0 := by nlinarith
      linarith
    · intro h
      rw [h]
      ring
  have hVRe : f11MhMorseV De a Re Re = -De := by
    unfold f11MhMorseV
    have hZ : -a * (Re - Re) = 0 := by ring
    rw [hZ, Real.exp_zero]
    ring
  have hV1Re : f11MhMorseV1 De a Re Re = 0 := by
    unfold f11MhMorseV1
    have hZ : -a * (Re - Re) = 0 := by ring
    rw [hZ, Real.exp_zero]
    ring
  have hV2Re : f11MhMorseV2 De a Re Re = 2 * De * a ^ 2 := by
    unfold f11MhMorseV2
    have hZ : -a * (Re - Re) = 0 := by ring
    rw [hZ, Real.exp_zero]
    ring
  have hEpsLim :
      ∀ eps : ℝ, 0 < eps → ∃ R0 : ℝ, ∀ R : ℝ, R0 ≤ R → |f11MhMorseV De a Re R| < eps := by
    intro eps hEps
    let M : ℝ := max (0 : ℝ) (Real.log (2 * De / eps)) + 1
    have hMPos : 0 < M := by
      have h0 : (0 : ℝ) ≤ max (0 : ℝ) (Real.log (2 * De / eps)) := le_max_left _ _
      linarith
    have hLogLtM : Real.log (2 * De / eps) < M := by
      have h1 : Real.log (2 * De / eps) ≤ max (0 : ℝ) (Real.log (2 * De / eps)) := le_max_right _ _
      linarith
    refine ⟨Re + M / a, ?_⟩
    intro R hR
    have hSubGe : M / a ≤ R - Re := by linarith
    have hProdGe : M ≤ a * (R - Re) := by
      have hMul := mul_le_mul_of_nonneg_left hSubGe (le_of_lt ha)
      have hCancel : a * (M / a) = M := mul_div_cancel₀ M (ne_of_gt ha)
      linarith
    set u : ℝ := Real.exp (-a * (R - Re))
    have huPos : 0 < u := Real.exp_pos _
    have huLt1 : u < 1 := by
      rw [← Real.exp_zero]
      exact Real.exp_lt_exp.mpr (by linarith)
    have h2DePos : 0 < 2 * De := by linarith
    have hRatioPos : 0 < eps / (2 * De) := div_pos hEps h2DePos
    have hLogNeg : Real.log (eps / (2 * De)) = -Real.log (2 * De / eps) := by
      rw [Real.log_div (ne_of_gt hEps) (ne_of_gt h2DePos),
        Real.log_div (ne_of_gt h2DePos) (ne_of_gt hEps)]
      ring
    have huLtRatio : u < eps / (2 * De) := by
      calc
        u = Real.exp (-a * (R - Re)) := rfl
        _ < Real.exp (Real.log (eps / (2 * De))) := Real.exp_lt_exp.mpr (by linarith)
        _ = eps / (2 * De) := Real.exp_log hRatioPos
    have hVForm : f11MhMorseV De a Re R = -(De * u * (2 - u)) := by
      unfold f11MhMorseV
      change De * (1 - u) ^ 2 - De = -(De * u * (2 - u))
      ring
    have hInnerPos : 0 < De * u * (2 - u) := by
      have h2mu : 0 < 2 - u := by linarith
      exact mul_pos (mul_pos hDe huPos) h2mu
    rw [hVForm, abs_neg, abs_of_pos hInnerPos]
    have hLe2 : De * u * (2 - u) < De * u * 2 := by
      have hDu : 0 < De * u := mul_pos hDe huPos
      nlinarith
    have hBound : De * u * 2 < eps := by
      have hMul := mul_lt_mul_of_pos_left huLtRatio h2DePos
      have hCancel : 2 * De * (eps / (2 * De)) = eps := mul_div_cancel₀ eps (ne_of_gt h2DePos)
      linarith
    linarith
  have hTendsto : Filter.Tendsto (f11MhMorseV De a Re) Filter.atTop (nhds 0) := by
    rw [Metric.tendsto_atTop]
    intro eps hEps
    rcases hEpsLim eps hEps with ⟨R0, hR0⟩
    refine ⟨R0, fun R hR => ?_⟩
    rw [Real.dist_0_eq_abs]
    exact hR0 R hR
  refine ⟨hDeriv, ⟨hVRe, ?_⟩, ?_,
    ⟨(hDeriv Re).1.congr_deriv hV1Re, hV2Re, by rw [hV2Re]; positivity⟩, hEpsLim, hTendsto⟩
  · intro R
    unfold f11MhMorseV
    have hSq : 0 ≤ De * (1 - Real.exp (-a * (R - Re))) ^ 2 :=
      mul_nonneg (le_of_lt hDe) (sq_nonneg _)
    linarith
  · intro R
    constructor
    · constructor
      · intro hEq
        unfold f11MhMorseV at hEq
        have hSqZero : (1 - Real.exp (-a * (R - Re))) ^ 2 = 0 := by nlinarith
        have hSubZero : 1 - Real.exp (-a * (R - Re)) = 0 := sq_eq_zero_iff.mp hSqZero
        exact (hExpEqOne R).mp (by linarith)
      · intro hR
        rw [hR]
        exact hVRe
    · constructor
      · intro hEq
        unfold f11MhMorseV1 at hEq
        have hPrefPos : 0 < 2 * De * a * Real.exp (-a * (R - Re)) := by
          have hE : 0 < Real.exp (-a * (R - Re)) := Real.exp_pos _
          positivity
        have hSubZero : 1 - Real.exp (-a * (R - Re)) = 0 := by nlinarith
        exact (hExpEqOne R).mp (by linarith)
      · intro hR
        rw [hR]
        exact hV1Re


/-! ## Section 4: BCS Bogoliubov-de Gennes Quasiparticles & Weak-Coupling Cooper Pairing -/

/-- Exact Bogoliubov-de Gennes quasiparticle dispersion `E_k = √(ξ_k² + Δ²)`. -/
noncomputable def f11MhBdgDisp (xi Delta : ℝ) : ℝ :=
  Real.sqrt (xi ^ 2 + Delta ^ 2)

/-- Bogoliubov particle coherence weight `u_k² = (1 + ξ_k / E_k) / 2`. -/
noncomputable def f11MhBdgU2 (xi Delta : ℝ) : ℝ :=
  (1 + xi / f11MhBdgDisp xi Delta) / 2

/-- Bogoliubov hole coherence weight `v_k² = (1 - ξ_k / E_k) / 2`. -/
noncomputable def f11MhBdgV2 (xi Delta : ℝ) : ℝ :=
  (1 - xi / f11MhBdgDisp xi Delta) / 2

/-- Weak-coupling BCS zero-temperature energy gap `Δ = 2 ω_D exp(-1 / (N_0 V))`. -/
noncomputable def f11MhBcsWeakGap (omegaD N0 V : ℝ) : ℝ :=
  2 * omegaD * Real.exp (-(1 / (N0 * V)))

/-- Headline 4 (BCS Bogoliubov Quasiparticle Gap, Unitary Normalization & Cooper Pairing):
    1. For EVERY single-particle energy `ξ` and nonzero gap `Δ ≠ 0`:
       `E_k = √(ξ² + Δ²) ≥ |Δ| > 0`, `E_k² = ξ² + Δ²`, and `E_k = |Δ| ↔ ξ = 0`.
    2. Exact Bogoliubov unitary normalization and coherence identities:
       `u_k² + v_k² = 1`, `0 < u_k²`, `0 < v_k²`, `u_k² - v_k² = ξ / E_k`, and
       `4 u_k² v_k² = Δ² / (ξ² + Δ²)`.
    3. For every `Δ > 0`, the real amplitudes `u = √(u_k²) > 0, v = √(v_k²) > 0` satisfy
       `2 u v = Δ / E_k`, and `(u, v)` and `(-v, u)` are EXACT orthogonal unit eigenvectors of the
       `2 × 2` BdG Hamiltonian `[[ξ, Δ], [Δ, -ξ]]` with eigenvalues `+E_k` and `-E_k` respectively.
    4. Exact weak-coupling BCS gap positivity (`0 < Δ < 2 ω_D`) and strict monotonicity in the
       attractive coupling `V > 0`, contrasted against the repulsive / non-attractive control
       (`V ≤ 0` forces `Δ = 0` for any nonnegative solution of the finite-BZ BCS gap equation). -/
theorem thm_f11_mh_bcs_bogoliubov_gap_and_cooper_pairing :
    (∀ xi Delta : ℝ, Delta ≠ 0 →
      0 < |Delta| ∧
      |Delta| ≤ f11MhBdgDisp xi Delta ∧
      0 < f11MhBdgDisp xi Delta ∧
      f11MhBdgDisp xi Delta ^ 2 = xi ^ 2 + Delta ^ 2 ∧
      (f11MhBdgDisp xi Delta = |Delta| ↔ xi = 0) ∧
      f11MhBdgU2 xi Delta + f11MhBdgV2 xi Delta = 1 ∧
      0 < f11MhBdgU2 xi Delta ∧
      0 < f11MhBdgV2 xi Delta ∧
      f11MhBdgU2 xi Delta - f11MhBdgV2 xi Delta = xi / f11MhBdgDisp xi Delta ∧
      4 * f11MhBdgU2 xi Delta * f11MhBdgV2 xi Delta = Delta ^ 2 / (xi ^ 2 + Delta ^ 2)) ∧
    (∀ xi Delta : ℝ, 0 < Delta →
      let E := f11MhBdgDisp xi Delta
      let u := Real.sqrt (f11MhBdgU2 xi Delta)
      let v := Real.sqrt (f11MhBdgV2 xi Delta)
      u ^ 2 + v ^ 2 = 1 ∧
      2 * u * v = Delta / E ∧
      xi * u + Delta * v = E * u ∧
      Delta * u - xi * v = E * v ∧
      xi * (-v) + Delta * u = (-E) * (-v) ∧
      Delta * (-v) - xi * u = (-E) * u) ∧
    (∀ omegaD N0 V : ℝ, 0 < omegaD → 0 < N0 → 0 < V →
      0 < f11MhBcsWeakGap omegaD N0 V ∧
      f11MhBcsWeakGap omegaD N0 V < 2 * omegaD) ∧
    (∀ omegaD N0 V1 V2 : ℝ, 0 < omegaD → 0 < N0 → 0 < V1 → V1 < V2 →
      f11MhBcsWeakGap omegaD N0 V1 < f11MhBcsWeakGap omegaD N0 V2) ∧
    (∀ (n : ℕ) (xi : Fin n → ℝ) (V Delta : ℝ),
      V ≤ 0 → 0 ≤ Delta →
      Delta = V * ∑ k : Fin n, Delta / (2 * Real.sqrt (xi k ^ 2 + Delta ^ 2)) →
      Delta = 0) := by
  have hPart1 : ∀ xi Delta : ℝ, Delta ≠ 0 →
      0 < |Delta| ∧
      |Delta| ≤ f11MhBdgDisp xi Delta ∧
      0 < f11MhBdgDisp xi Delta ∧
      f11MhBdgDisp xi Delta ^ 2 = xi ^ 2 + Delta ^ 2 ∧
      (f11MhBdgDisp xi Delta = |Delta| ↔ xi = 0) ∧
      f11MhBdgU2 xi Delta + f11MhBdgV2 xi Delta = 1 ∧
      0 < f11MhBdgU2 xi Delta ∧
      0 < f11MhBdgV2 xi Delta ∧
      f11MhBdgU2 xi Delta - f11MhBdgV2 xi Delta = xi / f11MhBdgDisp xi Delta ∧
      4 * f11MhBdgU2 xi Delta * f11MhBdgV2 xi Delta = Delta ^ 2 / (xi ^ 2 + Delta ^ 2) := by
    intro xi Delta hDNe
    have hAbsPos : 0 < |Delta| := abs_pos.mpr hDNe
    have hD2Pos : 0 < Delta ^ 2 := by
      have h := sq_pos_of_pos hAbsPos
      rwa [sq_abs] at h
    have hSumPos : 0 < xi ^ 2 + Delta ^ 2 := by nlinarith [sq_nonneg xi]
    have hEPos : 0 < f11MhBdgDisp xi Delta := Real.sqrt_pos.mpr hSumPos
    have hESq : f11MhBdgDisp xi Delta ^ 2 = xi ^ 2 + Delta ^ 2 :=
      Real.sq_sqrt (le_of_lt hSumPos)
    have hGeAbs : |Delta| ≤ f11MhBdgDisp xi Delta := by
      rcases le_or_gt |Delta| (f11MhBdgDisp xi Delta) with hLe | hGt
      · exact hLe
      · have hSqGt : f11MhBdgDisp xi Delta ^ 2 < |Delta| ^ 2 := by nlinarith
        rw [hESq, sq_abs] at hSqGt
        nlinarith [sq_nonneg xi]
    have hXiLtE : |xi| < f11MhBdgDisp xi Delta := by
      rcases lt_or_ge |xi| (f11MhBdgDisp xi Delta) with hLt | hGe
      · exact hLt
      · have hSqLe : f11MhBdgDisp xi Delta ^ 2 ≤ |xi| ^ 2 := by nlinarith [abs_nonneg xi]
        rw [hESq, sq_abs] at hSqLe
        linarith
    have hXiBnd : -f11MhBdgDisp xi Delta < xi ∧ xi < f11MhBdgDisp xi Delta :=
      abs_lt.mp hXiLtE
    have hDivLt1 : xi / f11MhBdgDisp xi Delta < 1 := by
      rw [div_lt_one hEPos]
      exact hXiBnd.2
    have hDivGtNeg1 : -1 < xi / f11MhBdgDisp xi Delta := by
      rw [lt_div_iff₀ hEPos]
      linarith [hXiBnd.1]
    have hEqIff : f11MhBdgDisp xi Delta = |Delta| ↔ xi = 0 := by
      constructor
      · intro hEq
        have hSqEq : f11MhBdgDisp xi Delta ^ 2 = |Delta| ^ 2 := by rw [hEq]
        rw [hESq, sq_abs] at hSqEq
        have hXi2 : xi ^ 2 = 0 := by linarith
        exact sq_eq_zero_iff.mp hXi2
      · intro hXi
        unfold f11MhBdgDisp
        rw [hXi]
        have hZeroAdd : (0 : ℝ) ^ 2 + Delta ^ 2 = Delta ^ 2 := by ring
        rw [hZeroAdd, Real.sqrt_sq_eq_abs]
    have hProd :
        4 * f11MhBdgU2 xi Delta * f11MhBdgV2 xi Delta = Delta ^ 2 / (xi ^ 2 + Delta ^ 2) := by
      unfold f11MhBdgU2 f11MhBdgV2
      have hSumNe : xi ^ 2 + Delta ^ 2 ≠ 0 := ne_of_gt hSumPos
      have hStep :
          4 * ((1 + xi / f11MhBdgDisp xi Delta) / 2) * ((1 - xi / f11MhBdgDisp xi Delta) / 2) =
            1 - (xi / f11MhBdgDisp xi Delta) ^ 2 := by ring
      rw [hStep, div_pow, hESq]
      symm
      rw [div_eq_iff hSumNe, sub_mul, one_mul, div_mul_cancel₀ _ hSumNe]
      ring
    refine ⟨hAbsPos, hGeAbs, hEPos, hESq, hEqIff, ?_, ?_, ?_, ?_, hProd⟩
    · unfold f11MhBdgU2 f11MhBdgV2; ring
    · unfold f11MhBdgU2; linarith
    · unfold f11MhBdgV2; linarith
    · unfold f11MhBdgU2 f11MhBdgV2; ring
  refine ⟨hPart1, ?_, ?_, ?_, ?_⟩
  · intro xi Delta hDPos
    have hDNe : Delta ≠ 0 := ne_of_gt hDPos
    obtain ⟨_, _, hEPos, hESq, _, hUVSum, hU2Pos, hV2Pos, _, h4UV⟩ := hPart1 xi Delta hDNe
    dsimp only
    set E : ℝ := f11MhBdgDisp xi Delta
    set u : ℝ := Real.sqrt (f11MhBdgU2 xi Delta)
    set v : ℝ := Real.sqrt (f11MhBdgV2 xi Delta)
    have huPos : 0 < u := Real.sqrt_pos.mpr hU2Pos
    have hvPos : 0 < v := Real.sqrt_pos.mpr hV2Pos
    have huSq : u ^ 2 = f11MhBdgU2 xi Delta := Real.sq_sqrt (le_of_lt hU2Pos)
    have hvSq : v ^ 2 = f11MhBdgV2 xi Delta := Real.sq_sqrt (le_of_lt hV2Pos)
    have hNorm : u ^ 2 + v ^ 2 = 1 := by rw [huSq, hvSq]; exact hUVSum
    have h2uvSq : (2 * u * v) ^ 2 = (Delta / E) ^ 2 := by
      calc
        (2 * u * v) ^ 2 = 4 * u ^ 2 * v ^ 2 := by ring
        _ = 4 * f11MhBdgU2 xi Delta * f11MhBdgV2 xi Delta := by rw [huSq, hvSq]
        _ = Delta ^ 2 / (xi ^ 2 + Delta ^ 2) := h4UV
        _ = Delta ^ 2 / E ^ 2 := by rw [← hESq]
        _ = (Delta / E) ^ 2 := (div_pow Delta E 2).symm
    have h2uvPos : 0 < 2 * u * v := by positivity
    have hDEPos : 0 < Delta / E := div_pos hDPos hEPos
    have h2uv : 2 * u * v = Delta / E := by nlinarith
    have hENe : E ≠ 0 := ne_of_gt hEPos
    have hU2Eq : 2 * u ^ 2 = 1 + xi / E := by
      rw [huSq]
      unfold f11MhBdgU2
      dsimp only [E]
      ring
    have hV2Eq : 2 * v ^ 2 = 1 - xi / E := by
      rw [hvSq]
      unfold f11MhBdgV2
      dsimp only [E]
      ring
    have hEq1 : xi * u + Delta * v = E * u := by
      have hMul : (xi * u + Delta * v) * (2 * u) = (E * u) * (2 * u) := by
        have hL : (xi * u + Delta * v) * (2 * u) = xi * (2 * u ^ 2) + Delta * (2 * u * v) := by
          ring
        have hR : (E * u) * (2 * u) = E * (2 * u ^ 2) := by ring
        rw [hL, hR, hU2Eq, h2uv]
        have hEDiv : (xi ^ 2 + Delta ^ 2) / E = E := by
          rw [← hESq, sq, mul_div_cancel_right₀ E hENe]
        have hEOverE : E * (xi / E) = xi := mul_div_cancel₀ xi hENe
        calc
          xi * (1 + xi / E) + Delta * (Delta / E)
              = xi + (xi ^ 2 + Delta ^ 2) / E := by ring
          _ = xi + E := by rw [hEDiv]
          _ = E + E * (xi / E) := by rw [hEOverE]; ring
          _ = E * (1 + xi / E) := by ring
      nlinarith
    have hEq2 : Delta * u - xi * v = E * v := by
      have hMul : (Delta * u - xi * v) * (2 * v) = (E * v) * (2 * v) := by
        have hL : (Delta * u - xi * v) * (2 * v) = Delta * (2 * u * v) - xi * (2 * v ^ 2) := by
          ring
        have hR : (E * v) * (2 * v) = E * (2 * v ^ 2) := by ring
        rw [hL, hR, hV2Eq, h2uv]
        have hEDiv : (xi ^ 2 + Delta ^ 2) / E = E := by
          rw [← hESq, sq, mul_div_cancel_right₀ E hENe]
        have hEOverE : E * (xi / E) = xi := mul_div_cancel₀ xi hENe
        calc
          Delta * (Delta / E) - xi * (1 - xi / E)
              = (xi ^ 2 + Delta ^ 2) / E - xi := by ring
          _ = E - xi := by rw [hEDiv]
          _ = E - E * (xi / E) := by rw [hEOverE]
          _ = E * (1 - xi / E) := by ring
      nlinarith
    refine ⟨hNorm, h2uv, hEq1, hEq2, ?_, ?_⟩
    · linarith
    · linarith
  · intro omegaD N0 V hOm hN0 hV
    unfold f11MhBcsWeakGap
    have hExpPos : 0 < Real.exp (-(1 / (N0 * V))) := Real.exp_pos _
    have hInvPos : 0 < 1 / (N0 * V) := div_pos zero_lt_one (mul_pos hN0 hV)
    have hExpLt1 : Real.exp (-(1 / (N0 * V))) < 1 := by
      calc
        Real.exp (-(1 / (N0 * V))) < Real.exp 0 := Real.exp_lt_exp.mpr (by linarith)
        _ = 1 := Real.exp_zero
    exact ⟨by positivity, by nlinarith⟩
  · intro omegaD N0 V1 V2 hOm hN0 hV1 hV12
    unfold f11MhBcsWeakGap
    have hV2 : 0 < V2 := lt_trans hV1 hV12
    have hInvLt : 1 / (N0 * V2) < 1 / (N0 * V1) := by
      rw [div_lt_div_iff₀ (mul_pos hN0 hV2) (mul_pos hN0 hV1)]
      nlinarith
    have hExpLt : Real.exp (-(1 / (N0 * V1))) < Real.exp (-(1 / (N0 * V2))) :=
      Real.exp_lt_exp.mpr (by linarith)
    exact mul_lt_mul_of_pos_left hExpLt (by linarith)
  · intro n xi V Delta hV hD hEq
    have hSumNonneg : 0 ≤ ∑ k : Fin n, Delta / (2 * Real.sqrt (xi k ^ 2 + Delta ^ 2)) :=
      Finset.sum_nonneg fun k _ => div_nonneg hD (by positivity)
    have hProdNonpos :
        V * (∑ k : Fin n, Delta / (2 * Real.sqrt (xi k ^ 2 + Delta ^ 2))) ≤ 0 :=
      mul_nonpos_of_nonpos_of_nonneg hV hSumNonneg
    linarith


/-! ## Section 5: 24-Root `D₄` (`D4Q25`) vs `ℤ⁴` Isotropic Lattice-Boltzmann Navier-Stokes Tensor -/

/-- Integer coordinates of the `12` positive roots `e_μ ± e_ν` (`0 ≤ μ < ν ≤ 3`) of `D₄`. -/
def f11MhD4PosRootCoord (k m : ℕ) : ℤ :=
  match k, m with
  | 0, 0 => 1 | 0, 1 => 1
  | 1, 0 => 1 | 1, 1 => -1
  | 2, 0 => 1 | 2, 2 => 1
  | 3, 0 => 1 | 3, 2 => -1
  | 4, 0 => 1 | 4, 3 => 1
  | 5, 0 => 1 | 5, 3 => -1
  | 6, 1 => 1 | 6, 2 => 1
  | 7, 1 => 1 | 7, 2 => -1
  | 8, 1 => 1 | 8, 3 => 1
  | 9, 1 => 1 | 9, 3 => -1
  | 10, 2 => 1 | 10, 3 => 1
  | 11, 2 => 1 | 11, 3 => -1
  | _, _ => 0

/-- All `24` integer roots `±e_μ ± e_ν` (`μ < ν`) of the 4D `D₄` lattice. -/
def f11MhD4RootInt (a : Fin 24) (μ : Fin 4) : ℤ :=
  if a.val < 12 then f11MhD4PosRootCoord a.val μ.val
  else -f11MhD4PosRootCoord (a.val - 12) μ.val

/-- Real-valued `24` roots of `D₄`. -/
def f11MhD4Root (a : Fin 24) (μ : Fin 4) : ℝ :=
  (f11MhD4RootInt a μ : ℝ)

/-- The `8` integer axial vectors `±e_μ` (`μ ∈ Fin 4`) of the hypercubic `ℤ⁴` stencil. -/
def f11MhZ4VecInt (a : Fin 8) (μ : Fin 4) : ℤ :=
  if a.val / 2 = μ.val then (if a.val % 2 = 0 then 1 else -1) else 0

/-- Real-valued `8` axial vectors of `ℤ⁴`. -/
def f11MhZ4Vec (a : Fin 8) (μ : Fin 4) : ℝ :=
  (f11MhZ4VecInt a μ : ℝ)

/-- Integer Kronecker delta `δ_{μν}` on `Fin 4`. -/
def f11MhDeltaInt (μ ν : Fin 4) : ℤ :=
  if μ = ν then 1 else 0

/-- Real Kronecker delta `δ_{μν}` on `Fin 4`. -/
def f11MhDelta (μ ν : Fin 4) : ℝ :=
  if μ = ν then 1 else 0

/-- Exact `D4Q25` equilibrium weights: `w_0 = 1 / 3` on the rest velocity and `w_a = 1 / 36` on each
    of the `24` `D₄` roots, matching `c_s² = 1 / 3` and `c_s⁴ = 1 / 9`. -/
noncomputable def f11MhD4Q25Weight (q : Fin 25) : ℝ :=
  if q.val = 0 then (1 / 3 : ℝ) else (1 / 36 : ℝ)

/-- Exact `D4Q25` velocity vectors: `c_0 = 0` and `c_{a+1} = f11MhD4Root a`. -/
def f11MhD4Q25Vec (q : Fin 25) (μ : Fin 4) : ℝ :=
  match q with
  | ⟨0, _⟩ => 0
  | ⟨k + 1, hk⟩ => f11MhD4Root ⟨k, Nat.lt_of_succ_lt_succ hk⟩ μ

/-- Exact Chapman-Enskog lattice-Boltzmann shear viscosity `ν = c_s² (τ - 1 / 2)`. -/
noncomputable def f11MhLbmNu (csSq tau : ℝ) : ℝ :=
  csSq * (tau - 1 / 2)

private theorem f11_mh_cast_delta (μ ν : Fin 4) :
    (f11MhDeltaInt μ ν : ℝ) = f11MhDelta μ ν := by
  unfold f11MhDeltaInt f11MhDelta
  by_cases h : μ = ν
  · simp only [h, ↓reduceIte, Int.cast_one]
  · simp only [h, ↓reduceIte, Int.cast_zero]

private theorem f11_mh_d4_root_neg_pair (k : Fin 12) (μ : Fin 4) :
    f11MhD4RootInt (Fin.castAdd 12 k) μ = f11MhD4PosRootCoord k.val μ.val ∧
    f11MhD4RootInt (Fin.natAdd 12 k) μ = -f11MhD4PosRootCoord k.val μ.val := by
  constructor
  · unfold f11MhD4RootInt
    have hk : k.val < 12 := k.isLt
    simp only [Fin.val_castAdd, hk, ↓reduceIte]
  · unfold f11MhD4RootInt
    have hGe : ¬ (Fin.natAdd 12 k).val < 12 := by
      simp only [Fin.val_natAdd]
      omega
    have hSub : (Fin.natAdd 12 k).val - 12 = k.val := by
      simp only [Fin.val_natAdd]
      omega
    simp only [hGe, ↓reduceIte, hSub]

private theorem f11_mh_d4_pos12_r2_norm :
    (∀ k : Fin 12, (∑ μ : Fin 4, f11MhD4PosRootCoord k.val μ.val ^ 2) = 2) ∧
    (∀ μ ν : Fin 4,
      (∑ k : Fin 12, f11MhD4PosRootCoord k.val μ.val * f11MhD4PosRootCoord k.val ν.val) =
        6 * f11MhDeltaInt μ ν) := by
  decide

private theorem f11_mh_d4_pos12_r4_mu0 :
    ∀ ν ρ σ : Fin 4,
      (∑ k : Fin 12,
        f11MhD4PosRootCoord k.val 0 * f11MhD4PosRootCoord k.val ν.val *
          f11MhD4PosRootCoord k.val ρ.val * f11MhD4PosRootCoord k.val σ.val) =
      2 * (f11MhDeltaInt 0 ν * f11MhDeltaInt ρ σ +
           f11MhDeltaInt 0 ρ * f11MhDeltaInt ν σ +
           f11MhDeltaInt 0 σ * f11MhDeltaInt ν ρ) := by
  decide

private theorem f11_mh_d4_pos12_r4_mu1 :
    ∀ ν ρ σ : Fin 4,
      (∑ k : Fin 12,
        f11MhD4PosRootCoord k.val 1 * f11MhD4PosRootCoord k.val ν.val *
          f11MhD4PosRootCoord k.val ρ.val * f11MhD4PosRootCoord k.val σ.val) =
      2 * (f11MhDeltaInt 1 ν * f11MhDeltaInt ρ σ +
           f11MhDeltaInt 1 ρ * f11MhDeltaInt ν σ +
           f11MhDeltaInt 1 σ * f11MhDeltaInt ν ρ) := by
  decide

private theorem f11_mh_d4_pos12_r4_mu2 :
    ∀ ν ρ σ : Fin 4,
      (∑ k : Fin 12,
        f11MhD4PosRootCoord k.val 2 * f11MhD4PosRootCoord k.val ν.val *
          f11MhD4PosRootCoord k.val ρ.val * f11MhD4PosRootCoord k.val σ.val) =
      2 * (f11MhDeltaInt 2 ν * f11MhDeltaInt ρ σ +
           f11MhDeltaInt 2 ρ * f11MhDeltaInt ν σ +
           f11MhDeltaInt 2 σ * f11MhDeltaInt ν ρ) := by
  decide

private theorem f11_mh_d4_pos12_r4_mu3 :
    ∀ ν ρ σ : Fin 4,
      (∑ k : Fin 12,
        f11MhD4PosRootCoord k.val 3 * f11MhD4PosRootCoord k.val ν.val *
          f11MhD4PosRootCoord k.val ρ.val * f11MhD4PosRootCoord k.val σ.val) =
      2 * (f11MhDeltaInt 3 ν * f11MhDeltaInt ρ σ +
           f11MhDeltaInt 3 ρ * f11MhDeltaInt ν σ +
           f11MhDeltaInt 3 σ * f11MhDeltaInt ν ρ) := by
  decide

private theorem f11_mh_fin4_cases (P : Fin 4 → Prop)
    (h0 : P 0) (h1 : P 1) (h2 : P 2) (h3 : P 3) (μ : Fin 4) : P μ := by
  rcases μ with ⟨v, hv⟩
  match v, hv with
  | 0, _ => exact h0
  | 1, _ => exact h1
  | 2, _ => exact h2
  | 3, _ => exact h3

private theorem f11_mh_d4_int_moments :
    (∀ a : Fin 24, (∑ μ : Fin 4, f11MhD4RootInt a μ ^ 2) = 2) ∧
    (∀ μ : Fin 4, (∑ a : Fin 24, f11MhD4RootInt a μ) = 0) ∧
    (∀ μ ν : Fin 4, (∑ a : Fin 24, f11MhD4RootInt a μ * f11MhD4RootInt a ν) =
      12 * f11MhDeltaInt μ ν) ∧
    (∀ μ ν ρ : Fin 4,
      (∑ a : Fin 24, f11MhD4RootInt a μ * f11MhD4RootInt a ν * f11MhD4RootInt a ρ) = 0) ∧
    (∀ μ ν ρ σ : Fin 4,
      (∑ a : Fin 24,
        f11MhD4RootInt a μ * f11MhD4RootInt a ν * f11MhD4RootInt a ρ * f11MhD4RootInt a σ) =
      4 * (f11MhDeltaInt μ ν * f11MhDeltaInt ρ σ +
           f11MhDeltaInt μ ρ * f11MhDeltaInt ν σ +
           f11MhDeltaInt μ σ * f11MhDeltaInt ν ρ)) := by
  obtain ⟨hNorm12, hR2_12⟩ := f11_mh_d4_pos12_r2_norm
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro a
    by_cases hLt : a.val < 12
    · let k : Fin 12 := ⟨a.val, hLt⟩
      have hEq :
          (∑ μ : Fin 4, f11MhD4RootInt a μ ^ 2) =
            ∑ μ : Fin 4, f11MhD4PosRootCoord k.val μ.val ^ 2 := by
        refine Finset.sum_congr rfl fun μ _ => ?_
        unfold f11MhD4RootInt
        simp only [hLt, ↓reduceIte, k]
      rw [hEq]
      exact hNorm12 k
    · let k : Fin 12 := ⟨a.val - 12, by omega⟩
      have hEq :
          (∑ μ : Fin 4, f11MhD4RootInt a μ ^ 2) =
            ∑ μ : Fin 4, f11MhD4PosRootCoord k.val μ.val ^ 2 := by
        refine Finset.sum_congr rfl fun μ _ => ?_
        unfold f11MhD4RootInt
        simp only [hLt, ↓reduceIte, neg_sq, k]
      rw [hEq]
      exact hNorm12 k
  · intro μ
    rw [Fin.sum_univ_add (a := 12) (b := 12)]
    rw [← Finset.sum_add_distrib]
    refine Finset.sum_eq_zero fun k _ => ?_
    obtain ⟨h1, h2⟩ := f11_mh_d4_root_neg_pair k μ
    rw [h1, h2]
    ring
  · intro μ ν
    rw [Fin.sum_univ_add (a := 12) (b := 12), ← Finset.sum_add_distrib]
    have hPair :
        (∑ k : Fin 12,
          (f11MhD4RootInt (Fin.castAdd 12 k) μ * f11MhD4RootInt (Fin.castAdd 12 k) ν +
           f11MhD4RootInt (Fin.natAdd 12 k) μ * f11MhD4RootInt (Fin.natAdd 12 k) ν)) =
        2 * (∑ k : Fin 12,
          f11MhD4PosRootCoord k.val μ.val * f11MhD4PosRootCoord k.val ν.val) := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun k _ => ?_
      obtain ⟨hμ1, hμ2⟩ := f11_mh_d4_root_neg_pair k μ
      obtain ⟨hν1, hν2⟩ := f11_mh_d4_root_neg_pair k ν
      rw [hμ1, hμ2, hν1, hν2]
      ring
    rw [hPair, hR2_12 μ ν]
    ring
  · intro μ ν ρ
    rw [Fin.sum_univ_add (a := 12) (b := 12), ← Finset.sum_add_distrib]
    refine Finset.sum_eq_zero fun k _ => ?_
    obtain ⟨hμ1, hμ2⟩ := f11_mh_d4_root_neg_pair k μ
    obtain ⟨hν1, hν2⟩ := f11_mh_d4_root_neg_pair k ν
    obtain ⟨hρ1, hρ2⟩ := f11_mh_d4_root_neg_pair k ρ
    rw [hμ1, hμ2, hν1, hν2, hρ1, hρ2]
    ring
  · intro μ ν ρ σ
    rw [Fin.sum_univ_add (a := 12) (b := 12), ← Finset.sum_add_distrib]
    have hPair :
        (∑ k : Fin 12,
          (f11MhD4RootInt (Fin.castAdd 12 k) μ * f11MhD4RootInt (Fin.castAdd 12 k) ν *
             f11MhD4RootInt (Fin.castAdd 12 k) ρ * f11MhD4RootInt (Fin.castAdd 12 k) σ +
           f11MhD4RootInt (Fin.natAdd 12 k) μ * f11MhD4RootInt (Fin.natAdd 12 k) ν *
             f11MhD4RootInt (Fin.natAdd 12 k) ρ * f11MhD4RootInt (Fin.natAdd 12 k) σ)) =
        2 * (∑ k : Fin 12,
          f11MhD4PosRootCoord k.val μ.val * f11MhD4PosRootCoord k.val ν.val *
            f11MhD4PosRootCoord k.val ρ.val * f11MhD4PosRootCoord k.val σ.val) := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun k _ => ?_
      obtain ⟨hμ1, hμ2⟩ := f11_mh_d4_root_neg_pair k μ
      obtain ⟨hν1, hν2⟩ := f11_mh_d4_root_neg_pair k ν
      obtain ⟨hρ1, hρ2⟩ := f11_mh_d4_root_neg_pair k ρ
      obtain ⟨hσ1, hσ2⟩ := f11_mh_d4_root_neg_pair k σ
      rw [hμ1, hμ2, hν1, hν2, hρ1, hρ2, hσ1, hσ2]
      ring
    rw [hPair]
    have h12 :
        (∑ k : Fin 12,
          f11MhD4PosRootCoord k.val μ.val * f11MhD4PosRootCoord k.val ν.val *
            f11MhD4PosRootCoord k.val ρ.val * f11MhD4PosRootCoord k.val σ.val) =
        2 * (f11MhDeltaInt μ ν * f11MhDeltaInt ρ σ +
             f11MhDeltaInt μ ρ * f11MhDeltaInt ν σ +
             f11MhDeltaInt μ σ * f11MhDeltaInt ν ρ) := by
      refine f11_mh_fin4_cases (fun m =>
        (∑ k : Fin 12,
          f11MhD4PosRootCoord k.val m.val * f11MhD4PosRootCoord k.val ν.val *
            f11MhD4PosRootCoord k.val ρ.val * f11MhD4PosRootCoord k.val σ.val) =
        2 * (f11MhDeltaInt m ν * f11MhDeltaInt ρ σ +
             f11MhDeltaInt m ρ * f11MhDeltaInt ν σ +
             f11MhDeltaInt m σ * f11MhDeltaInt ν ρ)) ?_ ?_ ?_ ?_ μ
      · exact f11_mh_d4_pos12_r4_mu0 ν ρ σ
      · exact f11_mh_d4_pos12_r4_mu1 ν ρ σ
      · exact f11_mh_d4_pos12_r4_mu2 ν ρ σ
      · exact f11_mh_d4_pos12_r4_mu3 ν ρ σ
    rw [h12]
    ring

private theorem f11_mh_z4_int_moments :
    (∀ μ ν : Fin 4, (∑ a : Fin 8, f11MhZ4VecInt a μ * f11MhZ4VecInt a ν) =
      2 * f11MhDeltaInt μ ν) ∧
    ((∑ a : Fin 8, f11MhZ4VecInt a 0 ^ 2 * f11MhZ4VecInt a 1 ^ 2) = 0) ∧
    ((∑ a : Fin 8, f11MhZ4VecInt a 0 ^ 4) = 2) := by
  decide

private theorem f11_mh_sum_fin25_succ (f : Fin 25 → ℝ) :
    (∑ q : Fin 25, f q) = f 0 + ∑ a : Fin 24, f a.succ :=
  Fin.sum_univ_succ f

/-- Headline 5 (24-Root `D₄` Isotropic `O(a⁴)` Navier-Stokes Stress Tensor vs `ℤ⁴` Failure):
    1. Exact `D₄` 24-root unit-shell (`‖c_a‖² = 2`), odd-moment vanishing (rank 1 and rank 3),
       rank-2 isotropy `∑_{a ∈ D₄} c_{a,μ} c_{a,ν} = 12 δ_{μν}`, and full `O(4)` rank-4 isotropy
       `∑ c_{a,μ} c_{a,ν} c_{a,ρ} c_{a,σ} = 4 (δ_{μν} δ_{ρσ} + δ_{μρ} δ_{νσ} + δ_{μσ} δ_{νρ})`.
    2. Exact `D4Q25` (`w_0 = 1/3, w_1 = 1/36, c_s² = 1/3`) equilibrium normalization and stress
       tensors: `∑ w_q = 1`, `∑ w_q c_{q,μ} c_{q,ν} = (1/3) δ_{μν}`, and
       `∑ w_q c_{q,μ} c_{q,ν} c_{q,ρ} c_{q,σ} = (1/3)² (δ_{μν} δ_{ρσ} + δ_{μρ} δ_{νσ} + δ_{μσ} δ_{νρ})`.
    3. Explicit contrast against the 8-velocity `ℤ⁴` stencil: while `ℤ⁴` satisfies rank-2 isotropy
       (`∑ z_{a,μ} z_{a,ν} = 2 δ_{μν}`), it fails rank-4 isotropy for EVERY positive weight
       (`∑ z_{a,0}² z_{a,1}² = 0 ≠ (∑ z_{a,0}⁴) / 3 = 2 / 3`), whereas `D₄` achieves exact
       `∑ c_{a,0}² c_{a,1}² = 4 = (∑ c_{a,0}⁴) / 3`.
    4. Exact Chapman-Enskog shear-viscosity positivity on `D₄`:
       `ν = (1 / 3) (τ - 1 / 2) > 0 ↔ 1 / 2 < τ` (and `ν = c_s² (τ - 1 / 2) > 0 ↔ 1 / 2 < τ` for
       every `c_s² > 0`). -/
theorem thm_f11_mh_d4_isotropic_navier_stokes_stress_o4 :
    (∀ a : Fin 24, (∑ μ : Fin 4, f11MhD4Root a μ ^ 2) = 2) ∧
    (∀ μ : Fin 4, (∑ a : Fin 24, f11MhD4Root a μ) = 0) ∧
    (∀ μ ν : Fin 4, (∑ a : Fin 24, f11MhD4Root a μ * f11MhD4Root a ν) = 12 * f11MhDelta μ ν) ∧
    (∀ μ ν ρ : Fin 4,
      (∑ a : Fin 24, f11MhD4Root a μ * f11MhD4Root a ν * f11MhD4Root a ρ) = 0) ∧
    (∀ μ ν ρ σ : Fin 4,
      (∑ a : Fin 24,
        f11MhD4Root a μ * f11MhD4Root a ν * f11MhD4Root a ρ * f11MhD4Root a σ) =
      4 * (f11MhDelta μ ν * f11MhDelta ρ σ +
           f11MhDelta μ ρ * f11MhDelta ν σ +
           f11MhDelta μ σ * f11MhDelta ν ρ)) ∧
    ((∑ q : Fin 25, f11MhD4Q25Weight q) = 1 ∧
      (∀ μ ν : Fin 4,
        (∑ q : Fin 25, f11MhD4Q25Weight q * f11MhD4Q25Vec q μ * f11MhD4Q25Vec q ν) =
          (1 / 3 : ℝ) * f11MhDelta μ ν) ∧
      (∀ μ ν ρ σ : Fin 4,
        (∑ q : Fin 25,
          f11MhD4Q25Weight q * f11MhD4Q25Vec q μ * f11MhD4Q25Vec q ν *
            f11MhD4Q25Vec q ρ * f11MhD4Q25Vec q σ) =
          (1 / 3 : ℝ) ^ 2 *
            (f11MhDelta μ ν * f11MhDelta ρ σ +
             f11MhDelta μ ρ * f11MhDelta ν σ +
             f11MhDelta μ σ * f11MhDelta ν ρ))) ∧
    ((∀ μ ν : Fin 4, (∑ a : Fin 8, f11MhZ4Vec a μ * f11MhZ4Vec a ν) = 2 * f11MhDelta μ ν) ∧
      (∑ a : Fin 8, f11MhZ4Vec a 0 ^ 2 * f11MhZ4Vec a 1 ^ 2) = 0 ∧
      (∑ a : Fin 8, f11MhZ4Vec a 0 ^ 4) = 2 ∧
      (∑ a : Fin 8, f11MhZ4Vec a 0 ^ 2 * f11MhZ4Vec a 1 ^ 2) ≠
        (∑ a : Fin 8, f11MhZ4Vec a 0 ^ 4) / 3 ∧
      (∑ a : Fin 24, f11MhD4Root a 0 ^ 2 * f11MhD4Root a 1 ^ 2) =
        (∑ a : Fin 24, f11MhD4Root a 0 ^ 4) / 3) ∧
    (∀ csSq tau : ℝ, 0 < csSq → (0 < f11MhLbmNu csSq tau ↔ (1 / 2 : ℝ) < tau)) := by
  obtain ⟨hNormI, hR1I, hR2I, hR3I, hR4I⟩ := f11_mh_d4_int_moments
  obtain ⟨hZ2I, hZxyI, hZx4I⟩ := f11_mh_z4_int_moments
  have hD4R2 : ∀ μ ν : Fin 4,
      (∑ a : Fin 24, f11MhD4Root a μ * f11MhD4Root a ν) = 12 * f11MhDelta μ ν := by
    intro μ ν
    have hCast := congrArg (fun z : ℤ => (z : ℝ)) (hR2I μ ν)
    simpa only [f11MhD4Root, Int.cast_sum, Int.cast_mul, Int.cast_ofNat, f11_mh_cast_delta] using
      hCast
  have hD4R4 : ∀ μ ν ρ σ : Fin 4,
      (∑ a : Fin 24,
        f11MhD4Root a μ * f11MhD4Root a ν * f11MhD4Root a ρ * f11MhD4Root a σ) =
      4 * (f11MhDelta μ ν * f11MhDelta ρ σ +
           f11MhDelta μ ρ * f11MhDelta ν σ +
           f11MhDelta μ σ * f11MhDelta ν ρ) := by
    intro μ ν ρ σ
    have hCast := congrArg (fun z : ℤ => (z : ℝ)) (hR4I μ ν ρ σ)
    simpa only [f11MhD4Root, Int.cast_sum, Int.cast_mul, Int.cast_add, Int.cast_ofNat,
      f11_mh_cast_delta] using hCast
  have hZxy : (∑ a : Fin 8, f11MhZ4Vec a 0 ^ 2 * f11MhZ4Vec a 1 ^ 2) = 0 := by
    have hCast := congrArg (fun z : ℤ => (z : ℝ)) hZxyI
    simpa only [f11MhZ4Vec, Int.cast_sum, Int.cast_mul, Int.cast_pow, Int.cast_zero] using hCast
  have hZx4 : (∑ a : Fin 8, f11MhZ4Vec a 0 ^ 4) = 2 := by
    have hCast := congrArg (fun z : ℤ => (z : ℝ)) hZx4I
    simpa only [f11MhZ4Vec, Int.cast_sum, Int.cast_pow, Int.cast_ofNat] using hCast
  have hSuccVec : ∀ (a : Fin 24) (μ : Fin 4), f11MhD4Q25Vec a.succ μ = f11MhD4Root a μ := by
    intro a μ
    rfl
  have hSuccW : ∀ a : Fin 24, f11MhD4Q25Weight a.succ = (1 / 36 : ℝ) := by
    intro a
    unfold f11MhD4Q25Weight
    have hNe : a.succ.val ≠ 0 := Nat.succ_ne_zero a.val
    simp only [hNe, ↓reduceIte]
  have hZeroVec : ∀ μ : Fin 4, f11MhD4Q25Vec 0 μ = 0 := by
    intro μ
    rfl
  have hZeroW : f11MhD4Q25Weight 0 = (1 / 3 : ℝ) := by
    unfold f11MhD4Q25Weight
    simp only [Fin.val_zero, ↓reduceIte]
  refine ⟨?_, ?_, hD4R2, ?_, hD4R4, ⟨?_, ?_, ?_⟩, ⟨?_, hZxy, hZx4, ?_, ?_⟩, ?_⟩
  · intro a
    have hCast := congrArg (fun z : ℤ => (z : ℝ)) (hNormI a)
    simpa only [f11MhD4Root, Int.cast_sum, Int.cast_pow, Int.cast_ofNat] using hCast
  · intro μ
    have hCast := congrArg (fun z : ℤ => (z : ℝ)) (hR1I μ)
    simpa only [f11MhD4Root, Int.cast_sum, Int.cast_zero] using hCast
  · intro μ ν ρ
    have hCast := congrArg (fun z : ℤ => (z : ℝ)) (hR3I μ ν ρ)
    simpa only [f11MhD4Root, Int.cast_sum, Int.cast_mul, Int.cast_zero] using hCast
  · rw [f11_mh_sum_fin25_succ, hZeroW]
    simp_rw [hSuccW]
    rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
    norm_num
  · intro μ ν
    rw [f11_mh_sum_fin25_succ, hZeroVec μ, mul_zero, zero_mul, zero_add]
    have hEq :
        (∑ a : Fin 24,
          f11MhD4Q25Weight a.succ * f11MhD4Q25Vec a.succ μ * f11MhD4Q25Vec a.succ ν) =
        (1 / 36 : ℝ) * (∑ a : Fin 24, f11MhD4Root a μ * f11MhD4Root a ν) := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun a _ => ?_
      rw [hSuccW a, hSuccVec a μ, hSuccVec a ν]
      ring
    rw [hEq, hD4R2 μ ν]
    ring
  · intro μ ν ρ σ
    rw [f11_mh_sum_fin25_succ, hZeroVec μ, mul_zero, zero_mul, zero_mul, zero_mul, zero_add]
    have hEq :
        (∑ a : Fin 24,
          f11MhD4Q25Weight a.succ * f11MhD4Q25Vec a.succ μ * f11MhD4Q25Vec a.succ ν *
            f11MhD4Q25Vec a.succ ρ * f11MhD4Q25Vec a.succ σ) =
        (1 / 36 : ℝ) *
          (∑ a : Fin 24,
            f11MhD4Root a μ * f11MhD4Root a ν * f11MhD4Root a ρ * f11MhD4Root a σ) := by
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun a _ => ?_
      rw [hSuccW a, hSuccVec a μ, hSuccVec a ν, hSuccVec a ρ, hSuccVec a σ]
      ring
    rw [hEq, hD4R4 μ ν ρ σ]
    ring
  · intro μ ν
    have hCast := congrArg (fun z : ℤ => (z : ℝ)) (hZ2I μ ν)
    simpa only [f11MhZ4Vec, Int.cast_sum, Int.cast_mul, Int.cast_ofNat, f11_mh_cast_delta] using
      hCast
  · rw [hZxy, hZx4]
    norm_num
  · have hD00 : f11MhDelta 0 0 = 1 := by
      unfold f11MhDelta
      simp only [↓reduceIte]
    have hD11 : f11MhDelta 1 1 = 1 := by
      unfold f11MhDelta
      simp only [↓reduceIte]
    have hD01 : f11MhDelta 0 1 = 0 := by
      unfold f11MhDelta
      have hNe : (0 : Fin 4) ≠ 1 := by decide
      simp only [hNe, ↓reduceIte]
    have hD4xy : (∑ a : Fin 24, f11MhD4Root a 0 ^ 2 * f11MhD4Root a 1 ^ 2) = 4 := by
      have h := hD4R4 0 0 1 1
      have hTerm :
          (∑ a : Fin 24, f11MhD4Root a 0 ^ 2 * f11MhD4Root a 1 ^ 2) =
          (∑ a : Fin 24,
            f11MhD4Root a 0 * f11MhD4Root a 0 * f11MhD4Root a 1 * f11MhD4Root a 1) :=
        Finset.sum_congr rfl fun a _ => by ring
      rw [hTerm, h, hD00, hD11, hD01]
      norm_num
    have hD4x4 : (∑ a : Fin 24, f11MhD4Root a 0 ^ 4) = 12 := by
      have h := hD4R4 0 0 0 0
      have hTerm :
          (∑ a : Fin 24, f11MhD4Root a 0 ^ 4) =
          (∑ a : Fin 24,
            f11MhD4Root a 0 * f11MhD4Root a 0 * f11MhD4Root a 0 * f11MhD4Root a 0) :=
        Finset.sum_congr rfl fun a _ => by ring
      rw [hTerm, h, hD00]
      norm_num
    rw [hD4xy, hD4x4]
    norm_num
  · intro csSq tau hCs
    unfold f11MhLbmNu
    constructor
    · intro hPos
      nlinarith
    · intro hTau
      exact mul_pos hCs (by linarith)


/-! ## Section 6: Honest Tier-C Epistemic Boundary (Full-CI, Unconventional High-`T_c` & 3D NS Clay Boundary) -/

/-- Exact kernel-evaluable binomial coefficient `C(n, k)` via multiplicative fold. -/
def f11MhChoose (n k : ℕ) : ℕ :=
  (List.range k).foldl (fun acc i => acc * (n - i) / (i + 1)) 1

/-- Exact factorial `n!` certifying `f11MhChoose n k * k! * (n - k)! = n!`. -/
def f11MhFact : ℕ → ℕ
  | 0 => 1
  | n + 1 => (n + 1) * f11MhFact n

/-- Exact finite-time blowup solution `y(t) = y₀ / (1 - C y₀ t)` of the 3D enstrophy upper-bound
    ODE `y' = C y²` on `[0, 1 / (C y₀))`. -/
noncomputable def f11MhEnstrophyBlowup (C y0 t : ℝ) : ℝ :=
  y0 / (1 - C * y0 * t)

private theorem f11_mh_fock_combinatorics :
    f11MhChoose 26 10 = 5311735 ∧
    f11MhChoose 26 10 * f11MhFact 10 * f11MhFact 16 = f11MhFact 26 ∧
    1000000 < f11MhChoose 26 10 ∧
    f11MhChoose 40 20 = 137846528820 ∧
    f11MhChoose 40 20 * f11MhFact 20 * f11MhFact 20 = f11MhFact 40 ∧
    100000000000 < f11MhChoose 40 20 := by
  decide

private theorem f11_mh_exp_pow (a : ℝ) (n : ℕ) : Real.exp a ^ n = Real.exp ((n : ℝ) * a) := by
  induction n with
  | zero =>
      rw [pow_zero, Nat.cast_zero, zero_mul, Real.exp_zero]
  | succ k ih =>
      rw [pow_succ, ih, ← Real.exp_add, Nat.cast_succ]
      congr 1
      ring

private theorem f11_mh_pow_le_pow {a b : ℝ} (ha : 0 ≤ a) (hab : a ≤ b) :
    ∀ n : ℕ, a ^ n ≤ b ^ n
  | 0 => by simp
  | k + 1 => by
      have ih := f11_mh_pow_le_pow ha hab k
      have hb : 0 ≤ b := le_trans ha hab
      rw [pow_succ, pow_succ]
      exact mul_le_mul ih hab ha (pow_nonneg hb k)

private theorem f11_mh_two_exp_neg2_lt : 2 * Real.exp (-2) < (3 / 10 : ℝ) := by
  have hStep : (11 / 10 : ℝ) ≤ Real.exp (1 / 10 : ℝ) := by
    have h := Real.add_one_le_exp (1 / 10 : ℝ)
    linarith
  have hPow : (11 / 10 : ℝ) ^ 20 ≤ Real.exp (1 / 10 : ℝ) ^ 20 :=
    f11_mh_pow_le_pow (by norm_num) hStep 20
  have hExp2 : Real.exp (1 / 10 : ℝ) ^ 20 = Real.exp 2 := by
    rw [f11_mh_exp_pow]
    congr 1
    norm_num
  rw [hExp2] at hPow
  have hRat : (20 / 3 : ℝ) < (11 / 10 : ℝ) ^ 20 := by norm_num
  have hGt : (20 / 3 : ℝ) < Real.exp 2 := lt_of_lt_of_le hRat hPow
  have hNegPos : 0 < Real.exp (-2) := Real.exp_pos (-2)
  have hProd : Real.exp 2 * Real.exp (-2) = 1 := by
    rw [← Real.exp_add]
    norm_num
  nlinarith

/-- Headline 6 (Honest Tier-C Strongly Correlated Matter & 3D Navier-Stokes Smoothness Boundary):
    1. **Exact Exponential Full-CI Barrier:** Antisymmetrized many-fermion Fock dimension exceeds
       `10⁶` at `C(26, 10) = 5,311,735` (Neon in 26 spin-orbitals) and exceeds `10¹¹` at
       `C(40, 20) = 137,846,528,820` (`20` electrons in `40` spin-orbitals), separating mean-field
       HF/LSDA (`Z = 1..10`) from exact full-CI many-body correlation.
    2. **Unconventional High-`T_c` Cuprate Pairing Boundary:** In weak-coupling s-wave BCS
       (`0 < N_0 V ≤ 1 / 2`), the dimensionless gap is strictly capped by
       `Δ / ω_D ≤ 2 exp(-2) < 3 / 10`, separating attractive-`U` s-wave BCS from strongly
       correlated repulsive-Hubbard `d`-wave high-`T_c` superconductivity.
    3. **3D Navier-Stokes Global Smoothness (Clay Millennium Boundary):** While `D₄` lattice-
       Boltzmann reproduces `O(a⁴)` isotropic Navier-Stokes viscosity in smooth low-Mach flow,
       the quadratic 3D vortex-stretching enstrophy ODE upper bound `y' = C y²` admits the exact
       `HasDerivAt`-verified finite-time blowup solution `y(t) = y₀ / (1 - C y₀ t)` on
       `[0, 1 / (C y₀))`, growing above EVERY `M > 0` before `T_* = 1 / (C y₀)`. -/
theorem thm_f11_mh_tier_c_strongly_correlated_matter_boundary :
    (f11MhChoose 26 10 = 5311735 ∧
      f11MhChoose 26 10 * f11MhFact 10 * f11MhFact 16 = f11MhFact 26 ∧
      1000000 < f11MhChoose 26 10 ∧
      f11MhChoose 40 20 = 137846528820 ∧
      f11MhChoose 40 20 * f11MhFact 20 * f11MhFact 20 = f11MhFact 40 ∧
      100000000000 < f11MhChoose 40 20) ∧
    (∀ omegaD N0 V : ℝ, 0 < omegaD → 0 < N0 → 0 < V → N0 * V ≤ 1 / 2 →
      f11MhBcsWeakGap omegaD N0 V / omegaD ≤ 2 * Real.exp (-2) ∧
      f11MhBcsWeakGap omegaD N0 V / omegaD < 3 / 10) ∧
    (∀ C y0 : ℝ, 0 < C → 0 < y0 →
      let Tstar : ℝ := 1 / (C * y0)
      0 < Tstar ∧
      f11MhEnstrophyBlowup C y0 0 = y0 ∧
      (∀ t : ℝ, t < Tstar →
        0 < 1 - C * y0 * t ∧
        0 < f11MhEnstrophyBlowup C y0 t ∧
        HasDerivAt (f11MhEnstrophyBlowup C y0) (C * f11MhEnstrophyBlowup C y0 t ^ 2) t) ∧
      (∀ M : ℝ, 0 < M → ∃ t : ℝ, 0 ≤ t ∧ t < Tstar ∧ M < f11MhEnstrophyBlowup C y0 t)) := by
  refine ⟨f11_mh_fock_combinatorics, ?_, ?_⟩
  · intro omegaD N0 V hOm hN0 hV hNVLe
    have hNVPos : 0 < N0 * V := mul_pos hN0 hV
    have hRatio : f11MhBcsWeakGap omegaD N0 V / omegaD = 2 * Real.exp (-(1 / (N0 * V))) := by
      unfold f11MhBcsWeakGap
      have hOmNe : omegaD ≠ 0 := ne_of_gt hOm
      calc
        2 * omegaD * Real.exp (-(1 / (N0 * V))) / omegaD
            = (2 * Real.exp (-(1 / (N0 * V)))) * omegaD / omegaD := by ring
        _ = 2 * Real.exp (-(1 / (N0 * V))) := mul_div_cancel_right₀ _ hOmNe
    have hInvGe2 : (2 : ℝ) ≤ 1 / (N0 * V) := by
      rw [le_div_iff₀ hNVPos]
      linarith
    have hExpLe : Real.exp (-(1 / (N0 * V))) ≤ Real.exp (-2) := by
      rcases eq_or_lt_of_le hInvGe2 with hEq | hLt
      · rw [← hEq]
      · exact le_of_lt (Real.exp_lt_exp.mpr (by linarith))
    have hLe : f11MhBcsWeakGap omegaD N0 V / omegaD ≤ 2 * Real.exp (-2) := by
      rw [hRatio]
      linarith
    exact ⟨hLe, lt_of_le_of_lt hLe f11_mh_two_exp_neg2_lt⟩
  · intro C y0 hC hy0
    dsimp only
    have hCy0Pos : 0 < C * y0 := mul_pos hC hy0
    have hTstarPos : 0 < 1 / (C * y0) := div_pos zero_lt_one hCy0Pos
    have hAt0 : f11MhEnstrophyBlowup C y0 0 = y0 := by
      unfold f11MhEnstrophyBlowup
      ring
    refine ⟨hTstarPos, hAt0, ?_, ?_⟩
    · intro t ht
      have hProdLt : C * y0 * t < 1 := by
        have h := mul_lt_mul_of_pos_left ht hCy0Pos
        have hCancel : C * y0 * (1 / (C * y0)) = 1 := mul_div_cancel₀ 1 (ne_of_gt hCy0Pos)
        linarith
      have hDenPos : 0 < 1 - C * y0 * t := by linarith
      have hDenNe : 1 - C * y0 * t ≠ 0 := ne_of_gt hDenPos
      have hValPos : 0 < f11MhEnstrophyBlowup C y0 t := div_pos hy0 hDenPos
      have hDenDeriv : HasDerivAt (fun s : ℝ => 1 - C * y0 * s) (0 - C * y0 * 1) t :=
        (hasDerivAt_const t (1 : ℝ)).sub ((hasDerivAt_id t).const_mul (C * y0))
      have hQuot :
          HasDerivAt (f11MhEnstrophyBlowup C y0)
            ((0 * (1 - C * y0 * t) - y0 * (0 - C * y0 * 1)) / (1 - C * y0 * t) ^ 2) t :=
        (hasDerivAt_const t y0).div hDenDeriv hDenNe
      refine ⟨hDenPos, hValPos, hQuot.congr_deriv ?_⟩
      unfold f11MhEnstrophyBlowup
      rw [div_pow]
      ring
    · intro M hM
      have hSumPos : 0 < y0 + M := by linarith
      have hSumNe : y0 + M ≠ 0 := ne_of_gt hSumPos
      have hCy0Ne : C * y0 ≠ 0 := ne_of_gt hCy0Pos
      let t : ℝ := (M / (y0 + M)) * (1 / (C * y0))
      have hFracPos : 0 < M / (y0 + M) := div_pos hM hSumPos
      have hFracLt1 : M / (y0 + M) < 1 := by
        rw [div_lt_one hSumPos]
        linarith
      have htNonneg : 0 ≤ t := le_of_lt (mul_pos hFracPos hTstarPos)
      have htLt : t < 1 / (C * y0) := by
        have h := mul_lt_mul_of_pos_right hFracLt1 hTstarPos
        linarith
      have hDenEq : 1 - C * y0 * t = y0 / (y0 + M) := by
        dsimp only [t]
        have hCancel : C * y0 * (M / (y0 + M) * (1 / (C * y0))) = M / (y0 + M) := by
          calc
            C * y0 * (M / (y0 + M) * (1 / (C * y0)))
                = (M / (y0 + M)) * (C * y0 * (1 / (C * y0))) := by ring
            _ = (M / (y0 + M)) * 1 := by rw [mul_div_cancel₀ 1 hCy0Ne]
            _ = M / (y0 + M) := mul_one _
        rw [hCancel]
        rw [eq_div_iff hSumNe, sub_mul, one_mul, div_mul_cancel₀ M hSumNe]
        ring
      have hValEq : f11MhEnstrophyBlowup C y0 t = y0 + M := by
        unfold f11MhEnstrophyBlowup
        rw [hDenEq, div_div_eq_mul_div, mul_comm y0 (y0 + M),
          mul_div_cancel_right₀ (y0 + M) (ne_of_gt hy0)]
      refine ⟨t, htNonneg, htLt, ?_⟩
      rw [hValEq]
      linarith

end Frontier11
end Vibe

end
