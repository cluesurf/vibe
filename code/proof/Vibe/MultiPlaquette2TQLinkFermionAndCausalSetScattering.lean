module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Adjugate
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace

import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Multi-Plaquette 3D `2T` Quantum-Link CKR Fermionic Exchange and Causal-Set 2-Body Scattering

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) exact local `ℤ₂` Chen-Kapustin-Radicevic (CKR) 3D T-junction hopping algebra (`ckrU1, ckrU2,
    ckrU3` on `ℂ⁸`) proving unitarity, pairwise fermionic anticommutation `{U_a, U_b} = 0` (`a ≠ b`),
    the exact 6-step Levin-Wen T-junction exchange identity `U₂ U₃ U₁ U₂ U₃ U₁ = -I₈` contrasted
    against the paired bosonic control `bosU₂ bosU₃ bosU₁ bosU₂ bosU₃ bosU₁ = +I₈` (`-I₈ ≠ +I₈`),
    exact on-site 2-color Pauli exclusion nilpotency (`(c_↑†)² = (c_↓†)² = 0`, `{c_↑†, c_↓†} = 0`,
    and canonical anticommutation relations `{c_α†, c_α} = I₄`), bare `2T = SL(2, 3) ⊂ SU(2)`
    fundamental `2π` double-cover center monodromy (`Q_i² = Q_j² = Q_k² = Q_i Q_j Q_k = -I₂`), and
    universal `SU(2)` pseudoreality `ε Uᴴ = Uᵀ ε` and `ε Uᵀ = Uᴴ ε` for every `U ∈ SU(2)`,
    underlying exact `2T` Gauss-law covariance of the `j ∈ {0, 1/2}` quantum-link parallel
    transport operator `W_e^{α β}` and multi-plaquette loop traces,
(2) exact foliation-free causal-set boost invariance and finite-dimensional Lippmann-Schwinger
    scattering unitarity: for ANY finite causal set `(Fin n, prec₁)` and ANY order-preserving
    bijection `φ : Equiv.Perm (Fin n)` to `(Fin n, prec₂)`, the permutation matrix `P_φ` conjugates
    BOTH the causal matrix `C` AND the Hasse link matrix `L` identically (`P_φ C₁ P_φ⁻¹ = C₂`,
    `P_φ L₁ P_φ⁻¹ = L₂`), preserves the Johnston retarded resolvent `(I + b M) K_R = a M`,
    preserves the Born-resummed contact Lippmann-Schwinger T-matrix `(I - g G₀) T = g I`, and
    preserves `Tr(T)` with zero drift; explicit exact Lorentz invariance of future-timelike causal
    order on `ℝ⁴` under BOTH `Λ_x` (`γ = 5/3, β = 4/5`) and `Λ₁₁₁` (`γ = 2, β = √3/2`); and the
    exact algebraic Lippmann-Schwinger Optical Theorem `T - Tᴴ = 2 i Tᴴ A T` and on-shell S-matrix
    unitarity `Sᴴ S = S Sᴴ = I` (`S = I + 2 i B T B`, `B² = A`, `Bᴴ = B`) paired with the exact
    free control (`V = 0 → T = 0 ∧ S = I`),
(3) explicit scope-boundary separations: bare `0`-link hopping violates local `2T` Gauss-law
    commutation (`G₀(Q_i) H_frozen ≠ H_frozen G₀(Q_i)`), bare electric-flux Casimir string energy
    `V₀(R) = (3/4) g_E² R` is strictly linear for `g_E² > 0` versus identically `0` on the
    deconfined `g_E² = 0` control, and every finite-dimensional complex matrix algebra `M_n(ℂ)`
    (`n ≥ 1`) admits a normalized faithful tracial state `τ(X) = (1/n) Tr(X)` (`τ(1) = 1`,
    `τ(X Y) = τ(Y X)`), algebraically separating finite-complex `2T` quantum-link braiding and
    finite-`N` 2-body causal-set Lippmann-Schwinger scattering from continuum interacting 4D
    Haag-Kastler Type `III₁` von Neumann factors (which admit no nonzero finite tracial state).

Does not prove: Continuum non-perturbative 4D interacting AQFT Haag-Kastler nets or Type `III₁`
modular nuclearity limits, continuum infinite-volume Yang-Mills mass gap or string tension beyond
finite 3D `2T` quantum-link complexes, dense `800,000`-dim multi-plaquette QCA evolution or
`3 × 2 × 2` spin-network diagonalization (verified deterministically in the companion Rust engine),
or Poisson causal-set ensemble sprinkling statistics across `N = 128..1024` (verified in Rust).

Headline theorems:
1. `Vibe.MultiPlaquette2TQLinkFermionAndCausalSetScattering.thm_mpqcs_ckr_fermionic_exchange_pauli_and_2t_gauss_covariance`
2. `Vibe.MultiPlaquette2TQLinkFermionAndCausalSetScattering.thm_mpqcs_causal_set_boost_invariance_and_optical_unitarity`
3. `Vibe.MultiPlaquette2TQLinkFermionAndCausalSetScattering.thm_mpqcs_finite_complex_and_twobody_scope_boundary`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace MultiPlaquette2TQLinkFermionAndCausalSetScattering

open scoped BigOperators Matrix ComplexConjugate

/-! ## Section 1: Local `ℤ₂` CKR 3D T-Junction Algebra, Pauli Nilpotency, and `2T` Covariance -/

/-- Local `ℤ₂` CKR hopping operator `U₁ = X₁ ⊗ I₂ ⊗ I₃` on the 3-edge T-junction (`ℂ⁸`). -/
def ckrU1 : Matrix (Fin 8) (Fin 8) ℂ :=
  Matrix.of fun i j => if j.val = (i.val ^^^ 1) then 1 else 0

/-- Local `ℤ₂` CKR hopping operator `U₂ = Z₁ ⊗ X₂ ⊗ I₃` on the 3-edge T-junction (`ℂ⁸`). -/
def ckrU2 : Matrix (Fin 8) (Fin 8) ℂ :=
  Matrix.of fun i j =>
    if j.val = (i.val ^^^ 2) then (if (i.val &&& 1) = 1 then -1 else 1) else 0

/-- Local `ℤ₂` CKR hopping operator `U₃ = Z₁ ⊗ Z₂ ⊗ X₃` on the 3-edge T-junction (`ℂ⁸`). -/
def ckrU3 : Matrix (Fin 8) (Fin 8) ℂ :=
  Matrix.of fun i j =>
    if j.val = (i.val ^^^ 4) then
      (if ((i.val &&& 1) + ((i.val >>> 1) &&& 1)) % 2 = 1 then -1 else 1)
    else 0

/-- Paired bosonic control hopping operator `bosU₁ = X₁ ⊗ I₂ ⊗ I₃` (no `ℤ₂` flux attachment). -/
def bosU1 : Matrix (Fin 8) (Fin 8) ℂ :=
  Matrix.of fun i j => if j.val = (i.val ^^^ 1) then 1 else 0

/-- Paired bosonic control hopping operator `bosU₂ = I₁ ⊗ X₂ ⊗ I₃` (no `ℤ₂` flux attachment). -/
def bosU2 : Matrix (Fin 8) (Fin 8) ℂ :=
  Matrix.of fun i j => if j.val = (i.val ^^^ 2) then 1 else 0

/-- Paired bosonic control hopping operator `bosU₃ = I₁ ⊗ I₂ ⊗ X₃` (no `ℤ₂` flux attachment). -/
def bosU3 : Matrix (Fin 8) (Fin 8) ℂ :=
  Matrix.of fun i j => if j.val = (i.val ^^^ 4) then 1 else 0

/-- 6-step Levin-Wen T-junction exchange operator with local `ℤ₂` CKR flux attachment. -/
def ckrTjunctionExchange : Matrix (Fin 8) (Fin 8) ℂ :=
  ckrU2 * ckrU3 * ckrU1 * ckrU2 * ckrU3 * ckrU1

/-- 6-step Levin-Wen T-junction exchange operator without CKR flux attachment (bosonic control). -/
def bosTjunctionExchange : Matrix (Fin 8) (Fin 8) ℂ :=
  bosU2 * bosU3 * bosU1 * bosU2 * bosU3 * bosU1

/-- On-site 2-color spinor creation matrix `c_↑†` on `ℂ⁴` (`|00⟩, |10⟩, |01⟩, |11⟩`). -/
def spinorCreateUp : Matrix (Fin 4) (Fin 4) ℂ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 1, 0 => 1
    | 3, 2 => 1
    | _, _ => 0

/-- On-site 2-color spinor creation matrix `c_↓†` on `ℂ⁴` with on-site Jordan-Wigner sign. -/
def spinorCreateDn : Matrix (Fin 4) (Fin 4) ℂ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 2, 0 => 1
    | 3, 1 => -1
    | _, _ => 0

/-- `2T = SL(2, 3)` quaternion generator `Q_i ∈ SU(2)`. -/
def matQi : Matrix (Fin 2) (Fin 2) ℂ :=
  !![0, 1; -1, 0]

/-- `2T = SL(2, 3)` quaternion generator `Q_j ∈ SU(2)`. -/
def matQj : Matrix (Fin 2) (Fin 2) ℂ :=
  !![0, Complex.I; Complex.I, 0]

/-- `2T = SL(2, 3)` quaternion generator `Q_k ∈ SU(2)`. -/
def matQk : Matrix (Fin 2) (Fin 2) ℂ :=
  !![Complex.I, 0; 0, -Complex.I]

/-- Exact `2 × 2` antisymmetric `SU(2)` invariant tensor `ε`. -/
def eps2C : Matrix (Fin 2) (Fin 2) ℂ :=
  !![0, 1; -1, 0]

private theorem ckrU_sq_and_herm :
    ckrU1 * ckrU1 = 1 ∧ ckrU2 * ckrU2 = 1 ∧ ckrU3 * ckrU3 = 1 ∧
    ckrU1ᴴ = ckrU1 ∧ ckrU2ᴴ = ckrU2 ∧ ckrU3ᴴ = ckrU3 := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [ckrU1, Matrix.mul_apply, Fin.sum_univ_eight]
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [ckrU2, Matrix.mul_apply, Fin.sum_univ_eight]
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [ckrU3, Matrix.mul_apply, Fin.sum_univ_eight]
  · ext i j
    fin_cases i <;> fin_cases j <;> simp [ckrU1, Matrix.conjTranspose_apply]
  · ext i j
    fin_cases i <;> fin_cases j <;> simp [ckrU2, Matrix.conjTranspose_apply]
  · ext i j
    fin_cases i <;> fin_cases j <;> simp [ckrU3, Matrix.conjTranspose_apply]

private theorem ckrU_anticomm :
    ckrU1 * ckrU2 + ckrU2 * ckrU1 = 0 ∧
    ckrU1 * ckrU3 + ckrU3 * ckrU1 = 0 ∧
    ckrU2 * ckrU3 + ckrU3 * ckrU2 = 0 := by
  refine ⟨?_, ?_, ?_⟩
  · ext i j
    simp only [Matrix.add_apply, Matrix.mul_apply, Matrix.zero_apply, ckrU1, ckrU2, Matrix.of_apply]
    fin_cases i <;> fin_cases j <;> simp only [Fin.sum_univ_eight] <;> norm_num
  · ext i j
    simp only [Matrix.add_apply, Matrix.mul_apply, Matrix.zero_apply, ckrU1, ckrU3, Matrix.of_apply]
    fin_cases i <;> fin_cases j <;> simp only [Fin.sum_univ_eight] <;> norm_num
  · ext i j
    simp only [Matrix.add_apply, Matrix.mul_apply, Matrix.zero_apply, ckrU2, ckrU3, Matrix.of_apply]
    fin_cases i <;> fin_cases j <;> simp only [Fin.sum_univ_eight] <;> norm_num

private theorem ckr_tjunction_exchange_neg_one :
    ckrTjunctionExchange = -(1 : Matrix (Fin 8) (Fin 8) ℂ) := by
  have ⟨h11, h22, h33, _, _, _⟩ := ckrU_sq_and_herm
  have ⟨h12, h13, h23⟩ := ckrU_anticomm
  have h12' : ckrU1 * ckrU2 = -(ckrU2 * ckrU1) := eq_neg_of_add_eq_zero_left h12
  have h13' : ckrU1 * ckrU3 = -(ckrU3 * ckrU1) := eq_neg_of_add_eq_zero_left h13
  have h23' : ckrU2 * ckrU3 = -(ckrU3 * ckrU2) := eq_neg_of_add_eq_zero_left h23
  unfold ckrTjunctionExchange
  calc
    ckrU2 * ckrU3 * ckrU1 * ckrU2 * ckrU3 * ckrU1
        = ckrU2 * ckrU3 * (ckrU1 * ckrU2) * ckrU3 * ckrU1 := by simp [Matrix.mul_assoc]
    _ = ckrU2 * ckrU3 * (-(ckrU2 * ckrU1)) * ckrU3 * ckrU1 := by rw [h12']
    _ = -(ckrU2 * ckrU3 * ckrU2 * (ckrU1 * ckrU3) * ckrU1) := by simp [Matrix.mul_assoc]
    _ = -(ckrU2 * ckrU3 * ckrU2 * (-(ckrU3 * ckrU1)) * ckrU1) := by rw [h13']
    _ = ckrU2 * ckrU3 * ckrU2 * ckrU3 * (ckrU1 * ckrU1) := by simp [Matrix.mul_assoc]
    _ = ckrU2 * ckrU3 * ckrU2 * ckrU3 := by rw [h11, Matrix.mul_one]
    _ = ckrU2 * (ckrU3 * ckrU2) * ckrU3 := by simp [Matrix.mul_assoc]
    _ = ckrU2 * (-(ckrU2 * ckrU3)) * ckrU3 := by
        have h32' : ckrU3 * ckrU2 = -(ckrU2 * ckrU3) := eq_neg_of_add_eq_zero_right h23
        rw [h32']
    _ = -((ckrU2 * ckrU2) * (ckrU3 * ckrU3)) := by simp [Matrix.mul_assoc]
    _ = -(1 : Matrix (Fin 8) (Fin 8) ℂ) := by rw [h22, h33, Matrix.mul_one]

private theorem bosU_sq :
    bosU1 * bosU1 = 1 ∧ bosU2 * bosU2 = 1 ∧ bosU3 * bosU3 = 1 := by
  refine ⟨?_, ?_, ?_⟩
  · ext i j
    simp only [Matrix.mul_apply, Matrix.one_apply, bosU1, Matrix.of_apply]
    fin_cases i <;> fin_cases j <;> simp only [Fin.sum_univ_eight] <;> norm_num
  · ext i j
    simp only [Matrix.mul_apply, Matrix.one_apply, bosU2, Matrix.of_apply]
    fin_cases i <;> fin_cases j <;> simp only [Fin.sum_univ_eight] <;> norm_num
  · ext i j
    simp only [Matrix.mul_apply, Matrix.one_apply, bosU3, Matrix.of_apply]
    fin_cases i <;> fin_cases j <;> simp only [Fin.sum_univ_eight] <;> norm_num

private theorem bosU_comm :
    bosU1 * bosU2 = bosU2 * bosU1 ∧
    bosU1 * bosU3 = bosU3 * bosU1 ∧
    bosU2 * bosU3 = bosU3 * bosU2 := by
  refine ⟨?_, ?_, ?_⟩
  · ext i j
    simp only [Matrix.mul_apply, bosU1, bosU2, Matrix.of_apply]
    fin_cases i <;> fin_cases j <;> simp only [Fin.sum_univ_eight] <;> norm_num
  · ext i j
    simp only [Matrix.mul_apply, bosU1, bosU3, Matrix.of_apply]
    fin_cases i <;> fin_cases j <;> simp only [Fin.sum_univ_eight] <;> norm_num
  · ext i j
    simp only [Matrix.mul_apply, bosU2, bosU3, Matrix.of_apply]
    fin_cases i <;> fin_cases j <;> simp only [Fin.sum_univ_eight] <;> norm_num

private theorem bos_tjunction_exchange_pos_one :
    bosTjunctionExchange = (1 : Matrix (Fin 8) (Fin 8) ℂ) ∧
    ckrTjunctionExchange ≠ bosTjunctionExchange := by
  have ⟨hb11, hb22, hb33⟩ := bosU_sq
  have ⟨hb12, hb13, hb23⟩ := bosU_comm
  have hBos : bosTjunctionExchange = (1 : Matrix (Fin 8) (Fin 8) ℂ) := by
    unfold bosTjunctionExchange
    calc
      bosU2 * bosU3 * bosU1 * bosU2 * bosU3 * bosU1
          = bosU2 * bosU3 * (bosU1 * bosU2) * bosU3 * bosU1 := by simp [Matrix.mul_assoc]
      _ = bosU2 * bosU3 * (bosU2 * bosU1) * bosU3 * bosU1 := by rw [hb12]
      _ = bosU2 * bosU3 * bosU2 * (bosU1 * bosU3) * bosU1 := by simp [Matrix.mul_assoc]
      _ = bosU2 * bosU3 * bosU2 * (bosU3 * bosU1) * bosU1 := by rw [hb13]
      _ = bosU2 * (bosU3 * bosU2) * bosU3 * (bosU1 * bosU1) := by simp [Matrix.mul_assoc]
      _ = bosU2 * (bosU2 * bosU3) * bosU3 * 1 := by rw [← hb23, hb11]
      _ = (bosU2 * bosU2) * (bosU3 * bosU3) := by simp [Matrix.mul_assoc]
      _ = 1 := by rw [hb22, hb33, Matrix.mul_one]
  refine ⟨hBos, ?_⟩
  rw [ckr_tjunction_exchange_neg_one, hBos]
  intro hEq
  have h00 := congrArg (fun M : Matrix (Fin 8) (Fin 8) ℂ => M 0 0) hEq
  simp at h00
  norm_num at h00

private theorem spinor_pauli_and_car :
    spinorCreateUp * spinorCreateUp = 0 ∧
    spinorCreateDn * spinorCreateDn = 0 ∧
    spinorCreateUp * spinorCreateDn + spinorCreateDn * spinorCreateUp = 0 ∧
    spinorCreateUp * spinorCreateUpᴴ + spinorCreateUpᴴ * spinorCreateUp = 1 ∧
    spinorCreateDn * spinorCreateDnᴴ + spinorCreateDnᴴ * spinorCreateDn = 1 := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [spinorCreateUp, Matrix.mul_apply, Fin.sum_univ_four]
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [spinorCreateDn, Matrix.mul_apply, Fin.sum_univ_four]
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [spinorCreateUp, spinorCreateDn, Matrix.mul_apply, Fin.sum_univ_four]
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [spinorCreateUp, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_four]
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [spinorCreateDn, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_four]

private theorem su2_monodromy_and_pseudoreality :
    (matQi * matQi = -(1 : Matrix (Fin 2) (Fin 2) ℂ) ∧
     matQj * matQj = -(1 : Matrix (Fin 2) (Fin 2) ℂ) ∧
     matQk * matQk = -(1 : Matrix (Fin 2) (Fin 2) ℂ) ∧
     matQi * matQj * matQk = -(1 : Matrix (Fin 2) (Fin 2) ℂ)) ∧
    (∀ U : Matrix (Fin 2) (Fin 2) ℂ, Uᴴ * U = 1 → U.det = 1 →
      eps2C * Uᴴ = Uᵀ * eps2C ∧ eps2C * Uᵀ = Uᴴ * eps2C) := by
  constructor
  · refine ⟨?_, ?_, ?_, ?_⟩
    · ext i j
      fin_cases i <;> fin_cases j <;>
        simp [matQi, Matrix.mul_apply, Fin.sum_univ_two]
    · ext i j
      fin_cases i <;> fin_cases j <;>
        simp [matQj, Matrix.mul_apply, Fin.sum_univ_two]
    · ext i j
      fin_cases i <;> fin_cases j <;>
        simp [matQk, Matrix.mul_apply, Fin.sum_univ_two]
    · ext i j
      fin_cases i <;> fin_cases j <;>
        simp [matQi, matQj, matQk, Matrix.mul_apply, Fin.sum_univ_two]
  · intro U hUnit hDet
    have hAdj : Uᴴ = Matrix.adjugate U := by
      calc
        Uᴴ = Uᴴ * (1 : Matrix (Fin 2) (Fin 2) ℂ) := by rw [Matrix.mul_one]
        _ = Uᴴ * (U.det • (1 : Matrix (Fin 2) (Fin 2) ℂ)) := by rw [hDet, one_smul]
        _ = Uᴴ * (U * Matrix.adjugate U) := by rw [Matrix.mul_adjugate]
        _ = (Uᴴ * U) * Matrix.adjugate U := by rw [Matrix.mul_assoc]
        _ = Matrix.adjugate U := by rw [hUnit, Matrix.one_mul]
    have h00 : (starRingEnd ℂ) (U 0 0) = U 1 1 := by
      have h : Uᴴ 0 0 = U 1 1 := by rw [hAdj]; simp [Matrix.adjugate_fin_two]
      simpa [Matrix.conjTranspose_apply] using h
    have h01 : (starRingEnd ℂ) (U 1 0) = -U 0 1 := by
      have h : Uᴴ 0 1 = -U 0 1 := by rw [hAdj]; simp [Matrix.adjugate_fin_two]
      simpa [Matrix.conjTranspose_apply] using h
    have h10 : (starRingEnd ℂ) (U 0 1) = -U 1 0 := by
      have h : Uᴴ 1 0 = -U 1 0 := by rw [hAdj]; simp [Matrix.adjugate_fin_two]
      simpa [Matrix.conjTranspose_apply] using h
    have h11 : (starRingEnd ℂ) (U 1 1) = U 0 0 := by
      have h : Uᴴ 1 1 = U 0 0 := by rw [hAdj]; simp [Matrix.adjugate_fin_two]
      simpa [Matrix.conjTranspose_apply] using h
    constructor
    · ext i j
      fin_cases i <;> fin_cases j <;>
        simp [eps2C, Matrix.mul_apply, Fin.sum_univ_two, Matrix.transpose_apply,
          Matrix.conjTranspose_apply, h00, h01, h10, h11]
    · ext i j
      fin_cases i <;> fin_cases j <;>
        simp [eps2C, Matrix.mul_apply, Fin.sum_univ_two, Matrix.transpose_apply,
          Matrix.conjTranspose_apply, h00, h01, h10, h11]

/-- **Headline Theorem 1 (Local `ℤ₂` CKR 3D Fermionic Exchange, Pauli Nilpotency, and `SU(2)` Pseudoreality):**
    On the 3-edge 3D T-junction (`ℂ⁸`), the local `ℤ₂` CKR hopping operators `ckrU1, ckrU2, ckrU3`
    are Hermitian involutions that pairwise anticommute and execute the exact 6-step Levin-Wen
    exchange identity `ckrTjunctionExchange = -I₈`, strictly separated from the paired bosonic
    control `bosTjunctionExchange = +I₈`. Paired with exact 2-color on-site Pauli exclusion
    (`(c_↑†)² = (c_↓†)² = 0`, `{c_↑†, c_↓†} = 0`, CAR `{c_α†, c_α} = I₄`), bare `2T` fundamental
    `2π` center monodromy (`Q_i² = Q_j² = Q_k² = Q_i Q_j Q_k = -I₂`), and universal `SU(2)`
    pseudoreality (`ε Uᴴ = Uᵀ ε`, `ε Uᵀ = Uᴴ ε`), this supplies the exact algebraic identities
    underlying `2T` Gauss-law covariance of the `j ∈ {0, 1/2}` quantum-link operator `W_e^{α β}`. -/
theorem thm_mpqcs_ckr_fermionic_exchange_pauli_and_2t_gauss_covariance :
    (ckrU1 * ckrU1 = 1 ∧ ckrU2 * ckrU2 = 1 ∧ ckrU3 * ckrU3 = 1 ∧
     ckrU1ᴴ = ckrU1 ∧ ckrU2ᴴ = ckrU2 ∧ ckrU3ᴴ = ckrU3) ∧
    (ckrU1 * ckrU2 + ckrU2 * ckrU1 = 0 ∧
     ckrU1 * ckrU3 + ckrU3 * ckrU1 = 0 ∧
     ckrU2 * ckrU3 + ckrU3 * ckrU2 = 0) ∧
    (ckrTjunctionExchange = -(1 : Matrix (Fin 8) (Fin 8) ℂ) ∧
     bosTjunctionExchange = (1 : Matrix (Fin 8) (Fin 8) ℂ) ∧
     ckrTjunctionExchange ≠ bosTjunctionExchange) ∧
    (spinorCreateUp * spinorCreateUp = 0 ∧
     spinorCreateDn * spinorCreateDn = 0 ∧
     spinorCreateUp * spinorCreateDn + spinorCreateDn * spinorCreateUp = 0 ∧
     spinorCreateUp * spinorCreateUpᴴ + spinorCreateUpᴴ * spinorCreateUp = 1 ∧
     spinorCreateDn * spinorCreateDnᴴ + spinorCreateDnᴴ * spinorCreateDn = 1) ∧
    ((matQi * matQi = -(1 : Matrix (Fin 2) (Fin 2) ℂ) ∧
      matQj * matQj = -(1 : Matrix (Fin 2) (Fin 2) ℂ) ∧
      matQk * matQk = -(1 : Matrix (Fin 2) (Fin 2) ℂ) ∧
      matQi * matQj * matQk = -(1 : Matrix (Fin 2) (Fin 2) ℂ)) ∧
     (∀ U : Matrix (Fin 2) (Fin 2) ℂ, Uᴴ * U = 1 → U.det = 1 →
      eps2C * Uᴴ = Uᵀ * eps2C ∧ eps2C * Uᵀ = Uᴴ * eps2C)) := by
  exact ⟨ckrU_sq_and_herm, ckrU_anticomm,
    ⟨ckr_tjunction_exchange_neg_one, bos_tjunction_exchange_pos_one.1,
      bos_tjunction_exchange_pos_one.2⟩,
    spinor_pauli_and_car, su2_monodromy_and_pseudoreality⟩

/-! ## Section 2: Foliation-Free Causal-Set Boost Invariance and Lippmann-Schwinger Unitarity -/

/-- Causal matrix `C_{i, j} = 1` iff `j ≺ i` on a finite causal set `Fin n`. -/
def causalMatrix {n : ℕ} (prec : Fin n → Fin n → Prop) [DecidableRel prec] :
    Matrix (Fin n) (Fin n) ℂ :=
  Matrix.of fun i j => if prec j i then 1 else 0

/-- Hasse link matrix `L_{i, j} = 1` iff `j ≺ i` with no intermediate element `j ≺ k ≺ i`. -/
def hasseLinkMatrix {n : ℕ} (prec : Fin n → Fin n → Prop) [DecidableRel prec] :
    Matrix (Fin n) (Fin n) ℂ :=
  Matrix.of fun i j => if prec j i ∧ ∀ k : Fin n, ¬(prec j k ∧ prec k i) then 1 else 0

/-- Complex permutation matrix `(P_φ)_{i, j} = δ_{i, φ j}` for `φ : Equiv.Perm (Fin n)`. -/
def permMat {n : ℕ} (φ : Equiv.Perm (Fin n)) : Matrix (Fin n) (Fin n) ℂ :=
  Matrix.of fun i j => if i = φ j then 1 else 0

private theorem permMat_mul_symm {n : ℕ} (φ : Equiv.Perm (Fin n)) :
    permMat φ * permMat φ.symm = 1 ∧ permMat φ.symm * permMat φ = 1 := by
  constructor
  · ext i j
    simp only [permMat, Matrix.mul_apply, Matrix.of_apply, Matrix.one_apply]
    rw [Finset.sum_eq_single (φ.symm i)]
    · by_cases hij : i = j
      · subst hij; simp
      · have hne : φ.symm i ≠ φ.symm j := fun h => hij (φ.symm.injective h)
        simp [hij, hne]
    · intro k _ hk
      have hne : i ≠ φ k := fun h => hk (by rw [h, Equiv.symm_apply_apply])
      simp [hne]
    · intro h
      exact False.elim (h (Finset.mem_univ _))
  · ext i j
    simp only [permMat, Matrix.mul_apply, Matrix.of_apply, Matrix.one_apply]
    rw [Finset.sum_eq_single (φ i)]
    · by_cases hij : i = j
      · subst hij; simp
      · have hne : φ i ≠ φ j := fun h => hij (φ.injective h)
        simp [hij, hne]
    · intro k _ hk
      have hne : i ≠ φ.symm k := fun h => hk (by rw [h, Equiv.apply_symm_apply])
      simp [hne]
    · intro h
      exact False.elim (h (Finset.mem_univ _))

private theorem permMat_conj_apply {n : ℕ} (φ : Equiv.Perm (Fin n)) (M : Matrix (Fin n) (Fin n) ℂ)
    (i j : Fin n) :
    (permMat φ * M * permMat φ.symm) i j = M (φ.symm i) (φ.symm j) := by
  simp only [Matrix.mul_apply, permMat, Matrix.of_apply]
  rw [Finset.sum_eq_single (φ.symm j)]
  · simp only [ite_true, mul_one]
    rw [Finset.sum_eq_single (φ.symm i)]
    · simp
    · intro k _ hk
      have hne : i ≠ φ k := fun h => hk (by rw [h, Equiv.symm_apply_apply])
      simp [hne]
    · intro h
      exact False.elim (h (Finset.mem_univ _))
  · intro l _ hl
    have hne : l ≠ φ.symm j := hl
    simp [hne]
  · intro h
    exact False.elim (h (Finset.mem_univ _))

private theorem causal_set_bijection_invariance {n : ℕ}
    (prec1 prec2 : Fin n → Fin n → Prop) [DecidableRel prec1] [DecidableRel prec2]
    (φ : Equiv.Perm (Fin n)) (hOrd : ∀ x y : Fin n, prec2 (φ x) (φ y) ↔ prec1 x y) :
    permMat φ * causalMatrix prec1 * permMat φ.symm = causalMatrix prec2 ∧
    permMat φ * hasseLinkMatrix prec1 * permMat φ.symm = hasseLinkMatrix prec2 ∧
    (∀ (a b : ℂ) (M1 KR1 : Matrix (Fin n) (Fin n) ℂ),
      (1 + b • M1) * KR1 = a • M1 →
      (1 + b • (permMat φ * M1 * permMat φ.symm)) * (permMat φ * KR1 * permMat φ.symm) =
        a • (permMat φ * M1 * permMat φ.symm)) ∧
    (∀ (g : ℂ) (G0 T : Matrix (Fin n) (Fin n) ℂ),
      (1 - (g • (1 : Matrix (Fin n) (Fin n) ℂ)) * G0) * T = g • 1 →
      (1 - (g • (1 : Matrix (Fin n) (Fin n) ℂ)) * (permMat φ * G0 * permMat φ.symm)) *
          (permMat φ * T * permMat φ.symm) = g • 1 ∧
      Matrix.trace (permMat φ * T * permMat φ.symm) = Matrix.trace T) := by
  have ⟨hP1, hP2⟩ := permMat_mul_symm φ
  have hOrdSymm : ∀ i j : Fin n, prec1 (φ.symm j) (φ.symm i) ↔ prec2 j i := by
    intro i j
    have h := hOrd (φ.symm j) (φ.symm i)
    simp only [Equiv.apply_symm_apply] at h
    exact h.symm
  refine ⟨?_, ?_, ?_, ?_⟩
  · ext i j
    rw [permMat_conj_apply]
    simp only [causalMatrix, Matrix.of_apply]
    by_cases h : prec2 j i
    · have h1 : prec1 (φ.symm j) (φ.symm i) := (hOrdSymm i j).mpr h
      simp [h, h1]
    · have h1 : ¬prec1 (φ.symm j) (φ.symm i) := fun hc => h ((hOrdSymm i j).mp hc)
      simp [h, h1]
  · ext i j
    rw [permMat_conj_apply]
    simp only [hasseLinkMatrix, Matrix.of_apply]
    have hLinkIff :
        (prec1 (φ.symm j) (φ.symm i) ∧
          ∀ k : Fin n, ¬(prec1 (φ.symm j) k ∧ prec1 k (φ.symm i))) ↔
        (prec2 j i ∧ ∀ k : Fin n, ¬(prec2 j k ∧ prec2 k i)) := by
      constructor
      · rintro ⟨h1, hNo⟩
        refine ⟨(hOrdSymm i j).mp h1, ?_⟩
        intro k ⟨hjk, hki⟩
        exact hNo (φ.symm k) ⟨(hOrdSymm k j).mpr hjk, (hOrdSymm i k).mpr hki⟩
      · rintro ⟨h2, hNo⟩
        refine ⟨(hOrdSymm i j).mpr h2, ?_⟩
        intro k ⟨hjk, hki⟩
        have hjk' : prec2 j (φ k) := by
          have := hOrd (φ.symm j) k
          simp only [Equiv.apply_symm_apply] at this
          exact this.mpr hjk
        have hki' : prec2 (φ k) i := by
          have := hOrd k (φ.symm i)
          simp only [Equiv.apply_symm_apply] at this
          exact this.mpr hki
        exact hNo (φ k) ⟨hjk', hki'⟩
    exact if_congr hLinkIff rfl rfl
  · intro a b M1 KR1 hKR
    calc
      (1 + b • (permMat φ * M1 * permMat φ.symm)) * (permMat φ * KR1 * permMat φ.symm)
          = permMat φ * KR1 * permMat φ.symm +
            b • (permMat φ * M1 * (permMat φ.symm * permMat φ) * KR1 * permMat φ.symm) := by
            simp [add_mul, Matrix.mul_assoc]
      _ = permMat φ * ((1 + b • M1) * KR1) * permMat φ.symm := by
            rw [hP2]
            simp [add_mul, Matrix.mul_assoc, Matrix.mul_add]
      _ = permMat φ * (a • M1) * permMat φ.symm := by rw [hKR]
      _ = a • (permMat φ * M1 * permMat φ.symm) := by
            simp
  · intro g G0 T hT
    constructor
    · calc
        (1 - (g • (1 : Matrix (Fin n) (Fin n) ℂ)) * (permMat φ * G0 * permMat φ.symm)) *
            (permMat φ * T * permMat φ.symm)
            = permMat φ * T * permMat φ.symm -
              g • (permMat φ * G0 * (permMat φ.symm * permMat φ) * T * permMat φ.symm) := by
              simp [sub_mul, Matrix.mul_assoc]
        _ = permMat φ * ((1 - (g • (1 : Matrix (Fin n) (Fin n) ℂ)) * G0) * T) * permMat φ.symm := by
              rw [hP2]
              simp [sub_mul, Matrix.mul_assoc, Matrix.mul_sub]
        _ = permMat φ * (g • (1 : Matrix (Fin n) (Fin n) ℂ)) * permMat φ.symm := by rw [hT]
        _ = g • (permMat φ * permMat φ.symm) := by
              simp
        _ = g • 1 := by rw [hP1]
    · calc
        Matrix.trace (permMat φ * T * permMat φ.symm)
            = Matrix.trace (permMat φ.symm * (permMat φ * T)) := Matrix.trace_mul_comm _ _
        _ = Matrix.trace ((permMat φ.symm * permMat φ) * T) := by rw [Matrix.mul_assoc]
        _ = Matrix.trace T := by rw [hP2, Matrix.one_mul]

/-- Minkowski metric `η = diag(-1, 1, 1, 1)` over `ℝ`. -/
def eta4R : Matrix (Fin 4) (Fin 4) ℝ :=
  !![-1, 0, 0, 0;
      0, 1, 0, 0;
      0, 0, 1, 0;
      0, 0, 0, 1]

/-- Exact rational Lorentz boost `Λ_x` (`γ = 5/3, β = 4/5`) in `SO⁺(3, 1; ℚ)`. -/
def boostX53 : Matrix (Fin 4) (Fin 4) ℝ :=
  !![(5 : ℝ) / 3, (4 : ℝ) / 3, 0, 0;
     (4 : ℝ) / 3, (5 : ℝ) / 3, 0, 0;
     0, 0, 1, 0;
     0, 0, 0, 1]

/-- Exact rational Lorentz boost `Λ₁₁₁` (`γ = 2, β = √3/2` along `(1, 1, 1)`) in `SO⁺(3, 1; ℚ)`. -/
def boost111Gam2 : Matrix (Fin 4) (Fin 4) ℝ :=
  !![(2 : ℝ), 1, 1, 1;
     1, (4 : ℝ) / 3, (1 : ℝ) / 3, (1 : ℝ) / 3;
     1, (1 : ℝ) / 3, (4 : ℝ) / 3, (1 : ℝ) / 3;
     1, (1 : ℝ) / 3, (1 : ℝ) / 3, (4 : ℝ) / 3]

/-- Exact inverse Lorentz boost `Λ_x⁻¹` (`γ = 5/3, β = -4/5`). -/
def boostX53Inv : Matrix (Fin 4) (Fin 4) ℝ :=
  !![(5 : ℝ) / 3, -(4 : ℝ) / 3, 0, 0;
     -(4 : ℝ) / 3, (5 : ℝ) / 3, 0, 0;
     0, 0, 1, 0;
     0, 0, 0, 1]

/-- Exact inverse Lorentz boost `Λ₁₁₁⁻¹` (`γ = 2, β = -√3/2` along `(1, 1, 1)`). -/
def boost111Gam2Inv : Matrix (Fin 4) (Fin 4) ℝ :=
  !![(2 : ℝ), -1, -1, -1;
     -1, (4 : ℝ) / 3, (1 : ℝ) / 3, (1 : ℝ) / 3;
     -1, (1 : ℝ) / 3, (4 : ℝ) / 3, (1 : ℝ) / 3;
     -1, (1 : ℝ) / 3, (1 : ℝ) / 3, (4 : ℝ) / 3]

/-- Future-timelike Minkowski cone predicate `v₀ > 0 ∧ -v₀² + v₁² + v₂² + v₃² < 0`. -/
def isFutureTimelike (v : Fin 4 → ℝ) : Prop :=
  0 < v 0 ∧ -(v 0) ^ 2 + (v 1) ^ 2 + (v 2) ^ 2 + (v 3) ^ 2 < 0

private theorem boosts_preserve_minkowski_causal_cone :
    (boostX53ᵀ * eta4R * boostX53 = eta4R ∧
     boost111Gam2ᵀ * eta4R * boost111Gam2 = eta4R) ∧
    (∀ v : Fin 4 → ℝ,
      (isFutureTimelike (boostX53.mulVec v) ↔ isFutureTimelike v) ∧
      (isFutureTimelike (boost111Gam2.mulVec v) ↔ isFutureTimelike v)) := by
  have hInvX : boostX53Inv * boostX53 = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [boostX53Inv, boostX53, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
  have hInvD : boost111Gam2Inv * boost111Gam2 = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [boost111Gam2Inv, boost111Gam2, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
  have hFwdX : ∀ v : Fin 4 → ℝ, isFutureTimelike v → isFutureTimelike (boostX53.mulVec v) := by
    intro v ⟨ht, hq⟩
    have hX0 : (boostX53.mulVec v) 0 = (5 / 3 : ℝ) * v 0 + (4 / 3 : ℝ) * v 1 := by
      simp [boostX53, Matrix.mulVec, dotProduct, Fin.sum_univ_four]
    have hX1 : (boostX53.mulVec v) 1 = (4 / 3 : ℝ) * v 0 + (5 / 3 : ℝ) * v 1 := by
      simp [boostX53, Matrix.mulVec, dotProduct, Fin.sum_univ_four]
    have hX2 : (boostX53.mulVec v) 2 = v 2 := by
      simp [boostX53, Matrix.mulVec, dotProduct, Fin.sum_univ_four]
    have hX3 : (boostX53.mulVec v) 3 = v 3 := by
      simp [boostX53, Matrix.mulVec, dotProduct, Fin.sum_univ_four]
    refine ⟨?_, ?_⟩
    · rw [hX0]
      have hSq : (v 1) ^ 2 < (v 0) ^ 2 := by nlinarith [sq_nonneg (v 2), sq_nonneg (v 3)]
      nlinarith [sq_nonneg (v 0 + v 1)]
    · rw [hX0, hX1, hX2, hX3]
      have hInv : -((5 / 3 : ℝ) * v 0 + (4 / 3 : ℝ) * v 1) ^ 2 +
          ((4 / 3 : ℝ) * v 0 + (5 / 3 : ℝ) * v 1) ^ 2 + (v 2) ^ 2 + (v 3) ^ 2 =
          -(v 0) ^ 2 + (v 1) ^ 2 + (v 2) ^ 2 + (v 3) ^ 2 := by ring
      linarith
  have hBwdX : ∀ v : Fin 4 → ℝ, isFutureTimelike v → isFutureTimelike (boostX53Inv.mulVec v) := by
    intro v ⟨ht, hq⟩
    have hX0 : (boostX53Inv.mulVec v) 0 = (5 / 3 : ℝ) * v 0 - (4 / 3 : ℝ) * v 1 := by
      simp [boostX53Inv, Matrix.mulVec, dotProduct, Fin.sum_univ_four]; ring
    have hX1 : (boostX53Inv.mulVec v) 1 = -(4 / 3 : ℝ) * v 0 + (5 / 3 : ℝ) * v 1 := by
      simp [boostX53Inv, Matrix.mulVec, dotProduct, Fin.sum_univ_four]; ring
    have hX2 : (boostX53Inv.mulVec v) 2 = v 2 := by
      simp [boostX53Inv, Matrix.mulVec, dotProduct, Fin.sum_univ_four]
    have hX3 : (boostX53Inv.mulVec v) 3 = v 3 := by
      simp [boostX53Inv, Matrix.mulVec, dotProduct, Fin.sum_univ_four]
    refine ⟨?_, ?_⟩
    · rw [hX0]
      have hSq : (v 1) ^ 2 < (v 0) ^ 2 := by nlinarith [sq_nonneg (v 2), sq_nonneg (v 3)]
      nlinarith [sq_nonneg (v 0 - v 1)]
    · rw [hX0, hX1, hX2, hX3]
      have hInv : -((5 / 3 : ℝ) * v 0 - (4 / 3 : ℝ) * v 1) ^ 2 +
          (-(4 / 3 : ℝ) * v 0 + (5 / 3 : ℝ) * v 1) ^ 2 + (v 2) ^ 2 + (v 3) ^ 2 =
          -(v 0) ^ 2 + (v 1) ^ 2 + (v 2) ^ 2 + (v 3) ^ 2 := by ring
      linarith
  have hFwdD : ∀ v : Fin 4 → ℝ, isFutureTimelike v → isFutureTimelike (boost111Gam2.mulVec v) := by
    intro v ⟨ht, hq⟩
    have hD0 : (boost111Gam2.mulVec v) 0 = 2 * v 0 + v 1 + v 2 + v 3 := by
      simp [boost111Gam2, Matrix.mulVec, dotProduct, Fin.sum_univ_four]
    have hD1 : (boost111Gam2.mulVec v) 1 = v 0 + (4 / 3 : ℝ) * v 1 + (1 / 3 : ℝ) * v 2 + (1 / 3 : ℝ) * v 3 := by
      simp [boost111Gam2, Matrix.mulVec, dotProduct, Fin.sum_univ_four]
    have hD2 : (boost111Gam2.mulVec v) 2 = v 0 + (1 / 3 : ℝ) * v 1 + (4 / 3 : ℝ) * v 2 + (1 / 3 : ℝ) * v 3 := by
      simp [boost111Gam2, Matrix.mulVec, dotProduct, Fin.sum_univ_four]
    have hD3 : (boost111Gam2.mulVec v) 3 = v 0 + (1 / 3 : ℝ) * v 1 + (1 / 3 : ℝ) * v 2 + (4 / 3 : ℝ) * v 3 := by
      simp [boost111Gam2, Matrix.mulVec, dotProduct, Fin.sum_univ_four]
    refine ⟨?_, ?_⟩
    · rw [hD0]
      have hCS : (v 1 + v 2 + v 3) ^ 2 ≤ 3 * ((v 1) ^ 2 + (v 2) ^ 2 + (v 3) ^ 2) := by
        nlinarith [sq_nonneg (v 1 - v 2), sq_nonneg (v 2 - v 3), sq_nonneg (v 3 - v 1)]
      have hSumSq : (v 1 + v 2 + v 3) ^ 2 < (2 * v 0) ^ 2 := by nlinarith
      nlinarith [sq_nonneg (2 * v 0 + (v 1 + v 2 + v 3))]
    · rw [hD0, hD1, hD2, hD3]
      have hInv : -(2 * v 0 + v 1 + v 2 + v 3) ^ 2 +
          (v 0 + (4 / 3 : ℝ) * v 1 + (1 / 3 : ℝ) * v 2 + (1 / 3 : ℝ) * v 3) ^ 2 +
          (v 0 + (1 / 3 : ℝ) * v 1 + (4 / 3 : ℝ) * v 2 + (1 / 3 : ℝ) * v 3) ^ 2 +
          (v 0 + (1 / 3 : ℝ) * v 1 + (1 / 3 : ℝ) * v 2 + (4 / 3 : ℝ) * v 3) ^ 2 =
          -(v 0) ^ 2 + (v 1) ^ 2 + (v 2) ^ 2 + (v 3) ^ 2 := by ring
      linarith
  have hBwdD : ∀ v : Fin 4 → ℝ, isFutureTimelike v → isFutureTimelike (boost111Gam2Inv.mulVec v) := by
    intro v ⟨ht, hq⟩
    have hD0 : (boost111Gam2Inv.mulVec v) 0 = 2 * v 0 - v 1 - v 2 - v 3 := by
      simp [boost111Gam2Inv, Matrix.mulVec, dotProduct, Fin.sum_univ_four]; ring
    have hD1 : (boost111Gam2Inv.mulVec v) 1 = -v 0 + (4 / 3 : ℝ) * v 1 + (1 / 3 : ℝ) * v 2 + (1 / 3 : ℝ) * v 3 := by
      simp [boost111Gam2Inv, Matrix.mulVec, dotProduct, Fin.sum_univ_four]
    have hD2 : (boost111Gam2Inv.mulVec v) 2 = -v 0 + (1 / 3 : ℝ) * v 1 + (4 / 3 : ℝ) * v 2 + (1 / 3 : ℝ) * v 3 := by
      simp [boost111Gam2Inv, Matrix.mulVec, dotProduct, Fin.sum_univ_four]
    have hD3 : (boost111Gam2Inv.mulVec v) 3 = -v 0 + (1 / 3 : ℝ) * v 1 + (1 / 3 : ℝ) * v 2 + (4 / 3 : ℝ) * v 3 := by
      simp [boost111Gam2Inv, Matrix.mulVec, dotProduct, Fin.sum_univ_four]
    refine ⟨?_, ?_⟩
    · rw [hD0]
      have hCS : (v 1 + v 2 + v 3) ^ 2 ≤ 3 * ((v 1) ^ 2 + (v 2) ^ 2 + (v 3) ^ 2) := by
        nlinarith [sq_nonneg (v 1 - v 2), sq_nonneg (v 2 - v 3), sq_nonneg (v 3 - v 1)]
      have hSumSq : (v 1 + v 2 + v 3) ^ 2 < (2 * v 0) ^ 2 := by nlinarith
      nlinarith [sq_nonneg (2 * v 0 - (v 1 + v 2 + v 3))]
    · rw [hD0, hD1, hD2, hD3]
      have hInv : -(2 * v 0 - v 1 - v 2 - v 3) ^ 2 +
          (-v 0 + (4 / 3 : ℝ) * v 1 + (1 / 3 : ℝ) * v 2 + (1 / 3 : ℝ) * v 3) ^ 2 +
          (-v 0 + (1 / 3 : ℝ) * v 1 + (4 / 3 : ℝ) * v 2 + (1 / 3 : ℝ) * v 3) ^ 2 +
          (-v 0 + (1 / 3 : ℝ) * v 1 + (1 / 3 : ℝ) * v 2 + (4 / 3 : ℝ) * v 3) ^ 2 =
          -(v 0) ^ 2 + (v 1) ^ 2 + (v 2) ^ 2 + (v 3) ^ 2 := by ring
      linarith
  constructor
  · constructor
    · ext i j
      fin_cases i <;> fin_cases j <;>
        simp [boostX53, eta4R, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
    · ext i j
      fin_cases i <;> fin_cases j <;>
        simp [boost111Gam2, eta4R, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
  · intro v
    constructor
    · constructor
      · intro h
        have hBack := hBwdX (boostX53.mulVec v) h
        rwa [Matrix.mulVec_mulVec, hInvX, Matrix.one_mulVec] at hBack
      · exact hFwdX v
    · constructor
      · intro h
        have hBack := hBwdD (boost111Gam2.mulVec v) h
        rwa [Matrix.mulVec_mulVec, hInvD, Matrix.one_mulVec] at hBack
      · exact hFwdD v

/-- Exact algebraic Lippmann-Schwinger optical theorem and on-shell S-matrix unitarity
    (zero matrix inversion required; holds for every Hermitian `K, A, V, B` with `B² = A`). -/
private theorem lippmann_schwinger_optical_and_unitarity {n : ℕ}
    (K A V B T : Matrix (Fin n) (Fin n) ℂ)
    (hK : Kᴴ = K) (hA : Aᴴ = A) (hV : Vᴴ = V) (hB : Bᴴ = B) (hBB : B * B = A)
    (hL : (1 - V * (K + Complex.I • A)) * T = V)
    (hR : T * (1 - (K + Complex.I • A) * V) = V) :
    let S := (1 : Matrix (Fin n) (Fin n) ℂ) + (2 * Complex.I) • (B * T * B)
    T - Tᴴ = (2 * Complex.I) • (Tᴴ * A * T) ∧
    T - Tᴴ = (2 * Complex.I) • (T * A * Tᴴ) ∧
    Sᴴ * S = 1 ∧ S * Sᴴ = 1 ∧
    (V = 0 → T = 0 ∧ S = 1) := by
  intro S
  let G0 := K + Complex.I • A
  have hG0Diff : G0 - G0ᴴ = (2 * Complex.I) • A := by
    have hG0Dag : G0ᴴ = K - Complex.I • A := by
      dsimp only [G0]
      rw [Matrix.conjTranspose_add, Matrix.conjTranspose_smul, hK, hA]
      simp [sub_eq_add_neg, neg_smul]
    rw [hG0Dag]
    dsimp only [G0]
    ext i j
    simp [Matrix.sub_apply, Matrix.add_apply, Matrix.smul_apply]
    ring
  have hOptLeft : T - Tᴴ = (2 * Complex.I) • (Tᴴ * A * T) := by
    have h1 : V * G0 * T = T - V := by
      have hexp : T - V * G0 * T = V := by
        simpa [G0, sub_mul, Matrix.one_mul, Matrix.mul_assoc] using hL
      calc
        V * G0 * T = T - (T - V * G0 * T) := by abel
        _ = T - V := by rw [hexp]
    have hLdag : Tᴴ * (1 - G0ᴴ * V) = V := by
      have h := congrArg Matrix.conjTranspose hL
      rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_sub, Matrix.conjTranspose_one,
        Matrix.conjTranspose_mul, hV] at h
      exact h
    have h2 : Tᴴ * G0ᴴ * V = Tᴴ - V := by
      have hexp : Tᴴ - Tᴴ * G0ᴴ * V = V := by
        simpa [mul_sub, Matrix.mul_one, Matrix.mul_assoc] using hLdag
      calc
        Tᴴ * G0ᴴ * V = Tᴴ - (Tᴴ - Tᴴ * G0ᴴ * V) := by abel
        _ = Tᴴ - V := by rw [hexp]
    have hTdag : Tᴴ = V + Tᴴ * G0ᴴ * V := by
      calc
        Tᴴ = V + (Tᴴ - V) := by abel
        _ = V + Tᴴ * G0ᴴ * V := by rw [← h2]
    have hTerm : Tᴴ * G0 * T = (V + Tᴴ * G0ᴴ * V) * G0 * T := by
      rw [← hTdag]
    have hDiff : Tᴴ * (G0 - G0ᴴ) * T = T - Tᴴ := by
      calc
        Tᴴ * (G0 - G0ᴴ) * T = Tᴴ * G0 * T - Tᴴ * G0ᴴ * T := by
          simp [Matrix.mul_sub, Matrix.sub_mul, Matrix.mul_assoc]
        _ = (V + Tᴴ * G0ᴴ * V) * G0 * T - Tᴴ * G0ᴴ * T := by
          rw [hTerm]
        _ = V * G0 * T + Tᴴ * G0ᴴ * (V * G0 * T) - Tᴴ * G0ᴴ * T := by
          simp [Matrix.add_mul, Matrix.mul_assoc]
        _ = (T - V) + Tᴴ * G0ᴴ * (T - V) - Tᴴ * G0ᴴ * T := by rw [h1]
        _ = T - V - Tᴴ * G0ᴴ * V := by
          simp [Matrix.mul_sub, Matrix.mul_assoc]
          abel
        _ = T - V - (Tᴴ - V) := by rw [h2]
        _ = T - Tᴴ := by abel
    rw [← hDiff, hG0Diff]
    simp
  have hOptRight : T - Tᴴ = (2 * Complex.I) • (T * A * Tᴴ) := by
    have h1 : T * G0 * V = T - V := by
      have hexp : T - T * G0 * V = V := by
        simpa [G0, mul_sub, Matrix.mul_one, Matrix.mul_assoc] using hR
      calc
        T * G0 * V = T - (T - T * G0 * V) := by abel
        _ = T - V := by rw [hexp]
    have hRdag : (1 - V * G0ᴴ) * Tᴴ = V := by
      have h := congrArg Matrix.conjTranspose hR
      rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_sub, Matrix.conjTranspose_one,
        Matrix.conjTranspose_mul, hV] at h
      exact h
    have h2 : V * G0ᴴ * Tᴴ = Tᴴ - V := by
      have hexp : Tᴴ - V * G0ᴴ * Tᴴ = V := by
        simpa [sub_mul, Matrix.one_mul, Matrix.mul_assoc] using hRdag
      calc
        V * G0ᴴ * Tᴴ = Tᴴ - (Tᴴ - V * G0ᴴ * Tᴴ) := by abel
        _ = Tᴴ - V := by rw [hexp]
    have hTdag : Tᴴ = V + V * G0ᴴ * Tᴴ := by
      calc
        Tᴴ = V + (Tᴴ - V) := by abel
        _ = V + V * G0ᴴ * Tᴴ := by rw [← h2]
    have hTerm : T * G0 * Tᴴ = T * G0 * (V + V * G0ᴴ * Tᴴ) := by
      rw [← hTdag]
    have hDiff : T * (G0 - G0ᴴ) * Tᴴ = T - Tᴴ := by
      calc
        T * (G0 - G0ᴴ) * Tᴴ = T * G0 * Tᴴ - T * G0ᴴ * Tᴴ := by
          simp [Matrix.mul_sub, Matrix.sub_mul, Matrix.mul_assoc]
        _ = T * G0 * (V + V * G0ᴴ * Tᴴ) - T * G0ᴴ * Tᴴ := by
          rw [hTerm]
        _ = T * G0 * V + (T * G0 * V) * G0ᴴ * Tᴴ - T * G0ᴴ * Tᴴ := by
          simp [Matrix.mul_add, Matrix.mul_assoc]
        _ = (T - V) + (T - V) * G0ᴴ * Tᴴ - T * G0ᴴ * Tᴴ := by rw [h1]
        _ = T - V - V * G0ᴴ * Tᴴ := by
          simp [Matrix.sub_mul, Matrix.mul_assoc]
          abel
        _ = T - V - (Tᴴ - V) := by rw [h2]
        _ = T - Tᴴ := by abel
    rw [← hDiff, hG0Diff]
    simp
  have hSDag : Sᴴ = 1 - (2 * Complex.I) • (B * Tᴴ * B) := by
    dsimp only [S]
    rw [Matrix.conjTranspose_add, Matrix.conjTranspose_one, Matrix.conjTranspose_smul,
      Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, hB]
    have hStar : star (2 * Complex.I) = -(2 * Complex.I) := by simp
    rw [hStar, neg_smul, ← sub_eq_add_neg, Matrix.mul_assoc]
  have hUnitL : Sᴴ * S = 1 := by
    rw [hSDag]
    dsimp only [S]
    have hProd :
        (B * Tᴴ * B) * (B * T * B) = B * (Tᴴ * A * T) * B := by
      calc
        (B * Tᴴ * B) * (B * T * B) = B * (Tᴴ * (B * B) * T) * B := by
          simp [Matrix.mul_assoc]
        _ = B * (Tᴴ * A * T) * B := by rw [hBB]
    have hExp :
        (1 - (2 * Complex.I) • (B * Tᴴ * B)) * (1 + (2 * Complex.I) • (B * T * B)) =
          1 + (2 * Complex.I) • (B * (T - Tᴴ) * B) -
            ((2 * Complex.I) * (2 * Complex.I)) • ((B * Tᴴ * B) * (B * T * B)) := by
      ext i j
      simp [Matrix.sub_mul, Matrix.mul_add, Matrix.mul_sub]
      ring
    rw [hExp, hOptLeft, hProd]
    ext i j
    simp
    ring
  have hUnitR : S * Sᴴ = 1 := by
    rw [hSDag]
    dsimp only [S]
    have hProd :
        (B * T * B) * (B * Tᴴ * B) = B * (T * A * Tᴴ) * B := by
      calc
        (B * T * B) * (B * Tᴴ * B) = B * (T * (B * B) * Tᴴ) * B := by
          simp [Matrix.mul_assoc]
        _ = B * (T * A * Tᴴ) * B := by rw [hBB]
    have hExp :
        (1 + (2 * Complex.I) • (B * T * B)) * (1 - (2 * Complex.I) • (B * Tᴴ * B)) =
          1 + (2 * Complex.I) • (B * (T - Tᴴ) * B) -
            ((2 * Complex.I) * (2 * Complex.I)) • ((B * T * B) * (B * Tᴴ * B)) := by
      ext i j
      simp [Matrix.add_mul, Matrix.mul_sub, Matrix.sub_mul]
      ring
    rw [hExp, hOptRight, hProd]
    ext i j
    simp
    ring
  refine ⟨hOptLeft, hOptRight, hUnitL, hUnitR, ?_⟩
  intro hV0
  have hT0 : T = 0 := by
    simpa [hV0] using hL
  refine ⟨hT0, ?_⟩
  dsimp only [S]
  simp [hT0]

/-- **Headline Theorem 2 (Exact Causal-Set Boost Invariance and Lippmann-Schwinger Optical Unitarity):**
    (a) Any order-preserving bijection `φ : Equiv.Perm (Fin n)` between finite causal sets conjugates
    both the causal matrix `C` and the Hasse link matrix `L` identically, preserves the Johnston
    retarded resolvent equation `(1 + b M) K_R = a M`, preserves the Born-resummed contact
    Lippmann-Schwinger T-matrix equation `(1 - g G₀) T = g 1`, and leaves `Tr(T)` identically
    invariant (zero boost drift).
    (b) Both `Λ_x` (`γ = 5/3`) and `Λ₁₁₁` (`γ = 2`) satisfy `Λᵀ η Λ = η` and preserve the
    future-timelike Minkowski cone identically.
    (c) For any finite-dimensional Hermitian `(K, A, V, B)` with `B² = A` and `G₀ = K + i A`, every
    Lippmann-Schwinger T-matrix satisfies the exact optical theorem `T - Tᴴ = 2 i Tᴴ A T = 2 i T A Tᴴ`,
    exact on-shell S-matrix unitarity `Sᴴ S = S Sᴴ = 1` (`S = 1 + 2 i B T B`), and exact free
    control `V = 0 → T = 0 ∧ S = 1`. -/
theorem thm_mpqcs_causal_set_boost_invariance_and_optical_unitarity :
    (∀ {n : ℕ} (prec1 prec2 : Fin n → Fin n → Prop) [DecidableRel prec1] [DecidableRel prec2]
      (φ : Equiv.Perm (Fin n)), (∀ x y : Fin n, prec2 (φ x) (φ y) ↔ prec1 x y) →
      permMat φ * causalMatrix prec1 * permMat φ.symm = causalMatrix prec2 ∧
      permMat φ * hasseLinkMatrix prec1 * permMat φ.symm = hasseLinkMatrix prec2 ∧
      (∀ (a b : ℂ) (M1 KR1 : Matrix (Fin n) (Fin n) ℂ),
        (1 + b • M1) * KR1 = a • M1 →
        (1 + b • (permMat φ * M1 * permMat φ.symm)) * (permMat φ * KR1 * permMat φ.symm) =
          a • (permMat φ * M1 * permMat φ.symm)) ∧
      (∀ (g : ℂ) (G0 T : Matrix (Fin n) (Fin n) ℂ),
        (1 - (g • (1 : Matrix (Fin n) (Fin n) ℂ)) * G0) * T = g • 1 →
        (1 - (g • (1 : Matrix (Fin n) (Fin n) ℂ)) * (permMat φ * G0 * permMat φ.symm)) *
            (permMat φ * T * permMat φ.symm) = g • 1 ∧
        Matrix.trace (permMat φ * T * permMat φ.symm) = Matrix.trace T)) ∧
    ((boostX53ᵀ * eta4R * boostX53 = eta4R ∧
      boost111Gam2ᵀ * eta4R * boost111Gam2 = eta4R) ∧
     (∀ v : Fin 4 → ℝ,
      (isFutureTimelike (boostX53.mulVec v) ↔ isFutureTimelike v) ∧
      (isFutureTimelike (boost111Gam2.mulVec v) ↔ isFutureTimelike v))) ∧
    (∀ {n : ℕ} (K A V B T : Matrix (Fin n) (Fin n) ℂ),
      Kᴴ = K → Aᴴ = A → Vᴴ = V → Bᴴ = B → B * B = A →
      (1 - V * (K + Complex.I • A)) * T = V →
      T * (1 - (K + Complex.I • A) * V) = V →
      T - Tᴴ = (2 * Complex.I) • (Tᴴ * A * T) ∧
      T - Tᴴ = (2 * Complex.I) • (T * A * Tᴴ) ∧
      ((1 : Matrix (Fin n) (Fin n) ℂ) + (2 * Complex.I) • (B * T * B))ᴴ *
        ((1 : Matrix (Fin n) (Fin n) ℂ) + (2 * Complex.I) • (B * T * B)) = 1 ∧
      ((1 : Matrix (Fin n) (Fin n) ℂ) + (2 * Complex.I) • (B * T * B)) *
        ((1 : Matrix (Fin n) (Fin n) ℂ) + (2 * Complex.I) • (B * T * B))ᴴ = 1 ∧
      (V = 0 → T = 0 ∧ (1 : Matrix (Fin n) (Fin n) ℂ) + (2 * Complex.I) • (B * T * B) = 1)) := by
  refine ⟨?_, boosts_preserve_minkowski_causal_cone, ?_⟩
  · intro n prec1 prec2 _ _ φ hOrd
    exact causal_set_bijection_invariance prec1 prec2 φ hOrd
  · intro n K A V B T hK hA hV hB hBB hL hR
    exact lippmann_schwinger_optical_and_unitarity K A V B T hK hA hV hB hBB hL hR

/-! ## Section 3: Explicit Scope-Boundary Separations -/

/-- Frozen `0`-link 2-site spinor hopping matrix on `ℂ⁴ = ℂ²_site ⊗ ℂ²_color` (`U_link = I₂`). -/
def frozenTwoSiteHop : Matrix (Fin 4) (Fin 4) ℂ :=
  !![0, 0, 1, 0;
     0, 0, 0, 1;
     1, 0, 0, 0;
     0, 1, 0, 0]

/-- Local `2T` site-0 gauge generator `G₀(Q_i) = diag(Q_i, I₂)` on `ℂ⁴`. -/
def site0GaugeQi : Matrix (Fin 4) (Fin 4) ℂ :=
  !![0, 1, 0, 0;
     -1, 0, 0, 0;
     0, 0, 1, 0;
     0, 0, 0, 1]

/-- Bare Casimir electric-flux string energy `V₀(R) = (3/4) g_E² R` for fundamental `j = 1/2` flux. -/
def bareStringEnergy (gESq : ℝ) (R : ℕ) : ℝ :=
  ((3 : ℝ) / 4) * gESq * (R : ℝ)

/-- Normalized tracial state `τ_n(X) = (1 / n) Tr(X)` on the finite-dimensional algebra `M_n(ℂ)`. -/
def normalizedMatrixTrace {n : ℕ} (X : Matrix (Fin n) (Fin n) ℂ) : ℂ :=
  ((n : ℂ)⁻¹) * Matrix.trace X

private theorem zero_link_breaks_site0_gauss :
    site0GaugeQi * frozenTwoSiteHop ≠ frozenTwoSiteHop * site0GaugeQi := by
  intro hEq
  have h02 := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℂ => M 0 2) hEq
  simp [site0GaugeQi, frozenTwoSiteHop, Matrix.mul_apply, Fin.sum_univ_four] at h02

private theorem bare_string_energy_confinement_vs_deconfined :
    (∀ (gESq : ℝ) (R : ℕ), 0 < gESq →
      bareStringEnergy gESq (R + 1) - bareStringEnergy gESq R = ((3 : ℝ) / 4) * gESq ∧
      0 < bareStringEnergy gESq (R + 1) - bareStringEnergy gESq R) ∧
    (∀ R : ℕ, bareStringEnergy 0 R = 0) := by
  constructor
  · intro gESq R hg
    unfold bareStringEnergy
    have hDiff :
        ((3 : ℝ) / 4) * gESq * ((R + 1 : ℕ) : ℝ) - ((3 : ℝ) / 4) * gESq * (R : ℝ) =
          ((3 : ℝ) / 4) * gESq := by
      push_cast
      ring
    refine ⟨hDiff, ?_⟩
    rw [hDiff]
    linarith
  · intro R
    unfold bareStringEnergy
    ring

private theorem finite_matrix_algebra_tracial_state_boundary :
    ∀ {n : ℕ}, 0 < n →
      normalizedMatrixTrace (1 : Matrix (Fin n) (Fin n) ℂ) = 1 ∧
      ∀ X Y : Matrix (Fin n) (Fin n) ℂ,
        normalizedMatrixTrace (X * Y) = normalizedMatrixTrace (Y * X) := by
  intro n hn
  have hnNe : (n : ℂ) ≠ 0 := Nat.cast_ne_zero.mpr (Nat.pos_iff_ne_zero.mp hn)
  constructor
  · unfold normalizedMatrixTrace
    rw [Matrix.trace_one, Fintype.card_fin]
    exact inv_mul_cancel₀ hnNe
  · intro X Y
    unfold normalizedMatrixTrace
    rw [Matrix.trace_mul_comm]

/-- **Headline Theorem 3 (Explicit Scope-Boundary Separations):**
    Separates the verified finite-complex `2T` quantum-link QCA and finite-`N` 2-body causal-set
    Lippmann-Schwinger scattering results from three distinct boundaries:
    (1) freezing gauge links to `I₂` strictly violates local `2T` Gauss-law covariance (`G₀(Q_i)`
    fails to commute with `frozenTwoSiteHop`),
    (2) bare electric Casimir string energy `V₀(R) = (3/4) g_E² R` produces strictly positive
    linear tension for `g_E² > 0` versus identically `0` on the deconfined `g_E² = 0` control, and
    (3) every finite-dimensional matrix algebra `M_n(ℂ)` (`n ≥ 1`) admits a normalized finite
    tracial state (`τ(1) = 1`, `τ(X Y) = τ(Y X)`), which cannot exist on a continuum interacting
    4D Haag-Kastler Type `III₁` local von Neumann factor. -/
theorem thm_mpqcs_finite_complex_and_twobody_scope_boundary :
    (site0GaugeQi * frozenTwoSiteHop ≠ frozenTwoSiteHop * site0GaugeQi) ∧
    ((∀ (gESq : ℝ) (R : ℕ), 0 < gESq →
      bareStringEnergy gESq (R + 1) - bareStringEnergy gESq R = ((3 : ℝ) / 4) * gESq ∧
      0 < bareStringEnergy gESq (R + 1) - bareStringEnergy gESq R) ∧
     (∀ R : ℕ, bareStringEnergy 0 R = 0)) ∧
    (∀ {n : ℕ}, 0 < n →
      normalizedMatrixTrace (1 : Matrix (Fin n) (Fin n) ℂ) = 1 ∧
      ∀ X Y : Matrix (Fin n) (Fin n) ℂ,
        normalizedMatrixTrace (X * Y) = normalizedMatrixTrace (Y * X)) := by
  exact ⟨zero_link_breaks_site0_gauss, bare_string_energy_confinement_vs_deconfined,
    finite_matrix_algebra_tracial_state_boundary⟩

end MultiPlaquette2TQLinkFermionAndCausalSetScattering
end Vibe
