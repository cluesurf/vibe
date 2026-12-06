import Vibe.Base.Q8
import Vibe.Base.LinearAlgebra
import Vibe.Base.MathlibBridges
import Vibe.BareUMultiBodySpin1
import Vibe.CompositeTrion
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.Order.Star.Real
import Mathlib.Analysis.Real.Sqrt
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Basic.Complex.Basic
import Mathlib.Data.Matrix.Basic
import Mathlib.Data.Matrix.Mul
import Mathlib.LinearAlgebra.Matrix.ConjTranspose
import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
import Mathlib.LinearAlgebra.Matrix.PosDef
import Mathlib.LinearAlgebra.Matrix.Trace
import Mathlib.LinearAlgebra.UnitaryGroup
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Dynamical Fermion-Gauge Binding Beyond Static Background Fields

Scope: Finite-lattice fermion CAR and covariant Gauss commutation, Sylvester meson binding gaps, string-breaking avoided crossings, SU(2) color-singlet hadron invariants, and matter-gauge entanglement bounds.
Does not prove: Continuum 3+1D QCD confinement, chiral symmetry breaking, or dynamical emergence of gauge links from zero-link bare U.

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module establishing five machine-checked
headline theorems governing dynamical fermion-gauge binding, string breaking, non-Abelian `SU(2)`
color-singlet hadrons, matter-gauge entanglement, and the epistemic boundary separating bare-`U`
contact composites, finite-lattice quantum-link models, and continuum 3+1D QCD:

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below; zero unproved placeholders, zero custom
  postulates, zero kernel-bypass tactics, zero classical-open imports):**
  1. **`Vibe.DynamicalFermionGaugeBinding.thm_dfb_fermion_car_and_covariant_gauss_commutation`**:
     Explicit `4 x 4` Jordan-Wigner 2-site fermionic annihilation/creation matrices `c_0, c_1`
     over `ℂ` proving exact Canonical Anticommutation Relations `{c_i, c_j^H} = δ_{ij} I_4`,
     `{c_i, c_j} = 0`, and Pauli exclusion `c_i^2 = 0`, coupled to an explicit dynamical 2-state
     `S = 1/2` link register on `8 x 8` matrices proving exact Gauss-law commutation
     `[H_dyn(t), G_0] = 0` and `[H_dyn(t), G_1] = 0` (with zero commutator Frobenius norm),
     contrasted against the static-link control `H_static(t) = t (c_0^H c_1 + c_1^H c_0) ⊗ I_link`
     that strictly violates Gauss's law (`[H_static(t), G_0] ≠ 0`, `[H_static(t), G_1] ≠ 0`,
     positive commutator Frobenius norm) for every `t ≠ 0`.
  2. **`Vibe.DynamicalFermionGaugeBinding.thm_dfb_dynamical_meson_strict_binding_sylvester`**:
     Exact `3 x 3` real symmetric Gauss-invariant dynamical-meson Hamiltonian `H_meson(m, t, σ)`
     on `{|r=0, E=0⟩, |r=1, E=1⟩, |r=2, E=2⟩}` with zero static background field (`t > 0, σ > 0`):
     proves via genuine Mathlib `Matrix.PosDef` through
     `Vibe.Base.MathlibBridges.posDef_fin2_sylvester` and `posDef_fin3_sylvester` that confining
     flux-tube tension `σ > 0` strictly RAISES the ground state above the free `σ = 0` delocalized
     floor (`2m - √2 t < E_0(m, t, σ)` for all nonzero vectors `x`), while an explicit compact
     trial vector `ψ = (σ, t, 0)` proves `E_0(m, t, σ) < 2m < 2m + σ` (`¬ (H_meson - (2m + σ) I).PosSemidef`
     and `¬ (H_meson - 2m I).PosSemidef`), certifies that the confining flux-tube binding margin
     `(2m + σ) - E_trial(σ) = σ + σ t^2 / (σ^2 + t^2) > σ` and short-distance `r = 0` trial
     localization weight `σ^2 / (σ^2 + t^2)` both grow strictly monotonically with `σ`, and
     contrasts against the decoupled `t = 0` control (`E_0 = 2m`) and tensionless `σ = 0` control
     (`E_0 = 2m - √2 t`, delocalized eigenstate `(1, √2, 1)`).
  3. **`Vibe.DynamicalFermionGaugeBinding.thm_dfb_dynamical_string_breaking_threshold`**:
     Exact dynamical string-breaking threshold `r_sb = 2m / σ` (`2m + σ r > 4m ↔ r > 2m / σ`) and
     exact `2 x 2` string-vs-two-meson avoided level crossing `H_sb = [[E_str, V_sb], [V_sb, E_2M]]`
     (`V_sb ≠ 0`): proves `E_- < min(E_str, E_2M)`, exact eigenstate certification, exact minimum
     gap `E_+ - E_- = 2 |V_sb| > 0` at `E_str = E_2M`, contrasted against the quenched/static-field
     control `V_sb = 0` where the gap closes to `0` and `E_str(r) = 2m + σ r` grows without bound.
  4. **`Vibe.DynamicalFermionGaugeBinding.thm_dfb_su2_color_singlet_meson_and_diquark_baryon`**:
     Bridged directly to `Vibe.Base.Q8` and `Vibe.Base.MathlibBridges.q8Mat_mem_specialUnitaryGroup`:
     proves exact local `Q_8 < SU(2)` gauge invariance of BOTH the parallel-transported dynamical
     meson `ψ_u^H U_{uv} ψ_v` AND the antisymmetric 2-quark `SU(2)` diquark baryon singlet
     `ε(g ψ_1, g ψ_2) = det(g) ε(ψ_1, ψ_2) = ε(ψ_1, ψ_2)` (for all `g ∈ Q_8` and all `g ∈ SL(2, ℂ)`),
     contrasted against an unpaired single quark and a frozen-link (`U = I_2`) control that both
     break invariance under `g = +i ∈ Q_8`.
  5. **`Vibe.DynamicalFermionGaugeBinding.thm_dfb_matter_gauge_entanglement_vs_static_control`**:
     Bridges directly to the restricted `N_f = 1` hopping block `K = (dfbHDyn 1).submatrix dfbSubIdx dfbSubIdx`
     of Theorem 1 (`K^H = K`, `K^3 = K`) and its exact unitary exponential
     `exp(-i θ K) = I + (cos θ - 1) K^2 - i sin θ K`, proving exact diagonal-unitary equivalence
     `dfbDynHopGate θ = dfbPhaseDiag * dfbDynExpGate θ * dfbPhaseDiag^H`, strict unitarity,
     generation of `|ψ(θ)⟩ = cos(θ) |0, 0⟩ + sin(θ) |1, 1⟩` from separable `|0, 0⟩`, and Segre
     determinant `|Segre(ψ(θ))| = |cos θ sin θ| = |sin(2 θ)| / 2 > 0` whenever `sin(2 θ) ≠ 0`
     (strictly non-separable, attaining `1/2` at `θ = π/4`), whereas ANY static-background product
     evolution `(U_mat ⊗ I_link)` preserves separability and keeps `Segre = 0` identically.
  6. **`Vibe.DynamicalFermionGaugeBinding.thm_dfb_tier_c_bare_u_contact_vs_continuum_qcd`**:
     Direct bridge to `Vibe.BareUMultiBodySpin1` (`thm_bu_line_parity_transverse_obstruction` and
     `thm_bu_tier_c_spin1_and_bound_state_boundary`) and `Vibe.CompositeTrion`
     (`thm_ct_trion_eigenvalue_and_ratio` and `thm_ct_trion_norm_contact_and_ipr`), proving the
     sharp epistemic separation between (i) 0-link bare-`U` contact composites (zero separated-line
     transverse force), (ii) finite-lattice dynamical quantum-link fermion-gauge binding and string
     breaking, and (iii) continuum 3+1D non-perturbative QCD hadron spectroscopy.

- **Tier B (Deterministic Pure-Rust Engine):**
  `code/compute/physics/dynamical-fermion-gauge-binding-rust/` (zero external crates, zero PRNG).
- **Tier C (Explicit Open Frontier):**
  Full 3+1D continuum non-perturbative `SU(3)` QCD hadron spectroscopy (`m_p, m_π, f_π, Λ_QCD`)
  and infinite-volume finite-density phase classification beyond finite-lattice quantum-link models.
-/

set_option autoImplicit false

namespace Vibe
namespace DynamicalFermionGaugeBinding

open scoped Matrix

/-! ## Section 1: 2-Site Jordan-Wigner CAR & Dynamical `S = 1/2` Link Gauss Commutation -/

/-- Exact integer matrix entries of the 2-site Jordan-Wigner fermionic annihilation operators
    `c_0` (`s = 0`) and `c_1` (`s = 1`) in Fock basis `{|0,0⟩, |0,1⟩, |1,0⟩, |1,1⟩}`:
    `c_0 = σ^- ⊗ I_2`, `c_1 = σ^z ⊗ σ^-`. -/
def dfbFermionCInt (s : Fin 2) (i j : Fin 4) : ℤ :=
  match s.val, i.val, j.val with
  | 0, 0, 2 => 1
  | 0, 1, 3 => 1
  | 1, 0, 1 => 1
  | 1, 2, 3 => -1
  | _, _, _ => 0

/-- Complex `4 x 4` Jordan-Wigner fermionic annihilation matrix `c_s` (`s ∈ {0, 1}`). -/
noncomputable def dfbFermionC (s : Fin 2) : Matrix (Fin 4) (Fin 4) ℂ :=
  Matrix.of fun i j => (dfbFermionCInt s i j : ℂ)

/-- Exact integer transpose/adjoint of `dfbFermionCInt`. -/
def dfbFermionCDagInt (s : Fin 2) (i j : Fin 4) : ℤ :=
  dfbFermionCInt s j i

private def dfbMat4IntMul (A B : Fin 4 → Fin 4 → ℤ) (i j : Fin 4) : ℤ :=
  A i 0 * B 0 j + A i 1 * B 1 j + A i 2 * B 2 j + A i 3 * B 3 j

private def dfbMat4IntId (i j : Fin 4) : ℤ :=
  if i = j then 1 else 0

private def dfbMat4IntToC (A : Fin 4 → Fin 4 → ℤ) : Matrix (Fin 4) (Fin 4) ℂ :=
  Matrix.of fun i j => (A i j : ℂ)

private theorem dfb_mat4_mul_lift (A B : Fin 4 → Fin 4 → ℤ) :
    dfbMat4IntToC A * dfbMat4IntToC B = dfbMat4IntToC (dfbMat4IntMul A B) := by
  ext i j
  rw [Matrix.mul_apply, Fin.sum_univ_four]
  simp only [dfbMat4IntToC, dfbMat4IntMul, Matrix.of_apply, Int.cast_add, Int.cast_mul]

private theorem dfb_fermionC_conjTranspose (s : Fin 2) :
    (dfbFermionC s)ᴴ = dfbMat4IntToC (dfbFermionCDagInt s) := by
  ext i j
  simp only [Matrix.conjTranspose_apply, dfbFermionC, dfbMat4IntToC, dfbFermionCDagInt,
    Matrix.of_apply, Complex.star_def, map_intCast]

private theorem dfb_car_anticomm_dag_int :
    ∀ (s1 s2 : Fin 2) (i j : Fin 4),
      dfbMat4IntMul (dfbFermionCInt s1) (dfbFermionCDagInt s2) i j +
      dfbMat4IntMul (dfbFermionCDagInt s2) (dfbFermionCInt s1) i j =
        if s1 = s2 then dfbMat4IntId i j else 0 := by
  decide

private theorem dfb_car_anticomm_int :
    ∀ (s1 s2 : Fin 2) (i j : Fin 4),
      dfbMat4IntMul (dfbFermionCInt s1) (dfbFermionCInt s2) i j +
      dfbMat4IntMul (dfbFermionCInt s2) (dfbFermionCInt s1) i j = 0 := by
  decide

private theorem dfb_car_nilpotent_int :
    ∀ (s : Fin 2) (i j : Fin 4),
      dfbMat4IntMul (dfbFermionCInt s) (dfbFermionCInt s) i j = 0 := by
  decide

/-- Kronecker product `A ⊗ B` of a `4 x 4` fermion matrix and a `2 x 2` link matrix on `Fin 8`
    (`idx = 2 * f + l`). -/
def dfbKron42 {R : Type*} [Mul R] (A : Matrix (Fin 4) (Fin 4) R)
    (B : Matrix (Fin 2) (Fin 2) R) : Matrix (Fin 8) (Fin 8) R :=
  Matrix.of fun a b =>
    A ⟨a.val / 2, by omega⟩ ⟨b.val / 2, by omega⟩ *
    B ⟨a.val % 2, by omega⟩ ⟨b.val % 2, by omega⟩

/-- Exact integer entries of the `S = 1/2` link raising matrix `U^+` (`|E=0⟩ ↦ |E=1⟩`). -/
def dfbLinkRaiseInt (i j : Fin 2) : ℤ :=
  if i.val = 1 ∧ j.val = 0 then 1 else 0

/-- Exact integer entries of the `S = 1/2` link lowering matrix `U^-` (`|E=1⟩ ↦ |E=0⟩`). -/
def dfbLinkLowerInt (i j : Fin 2) : ℤ :=
  if i.val = 0 ∧ j.val = 1 then 1 else 0

/-- Complex `2 x 2` dynamical link raising operator `U^+`. -/
noncomputable def dfbLinkRaise : Matrix (Fin 2) (Fin 2) ℂ :=
  Matrix.of fun i j => (dfbLinkRaiseInt i j : ℂ)

/-- Complex `2 x 2` dynamical link lowering operator `U^- = (U^+)^H`. -/
noncomputable def dfbLinkLower : Matrix (Fin 2) (Fin 2) ℂ :=
  Matrix.of fun i j => (dfbLinkLowerInt i j : ℂ)

/-- Exact integer site-0 staggered Gauss-law operator `G_0 = E - n_0` on `Fin 8`. -/
def dfbGauss0Int (a b : Fin 8) : ℤ :=
  if a = b then ((a.val % 2 : ℕ) : ℤ) - ((a.val / 4 : ℕ) : ℤ) else 0

/-- Exact integer site-1 staggered Gauss-law operator `G_1 = 1 - E - n_1` on `Fin 8`. -/
def dfbGauss1Int (a b : Fin 8) : ℤ :=
  if a = b then 1 - ((a.val % 2 : ℕ) : ℤ) - (((a.val / 2) % 2 : ℕ) : ℤ) else 0

/-- Complex `8 x 8` site-0 Gauss-law generator `G_0`. -/
noncomputable def dfbGauss0 : Matrix (Fin 8) (Fin 8) ℂ :=
  Matrix.of fun a b => (dfbGauss0Int a b : ℂ)

/-- Complex `8 x 8` site-1 Gauss-law generator `G_1`. -/
noncomputable def dfbGauss1 : Matrix (Fin 8) (Fin 8) ℂ :=
  Matrix.of fun a b => (dfbGauss1Int a b : ℂ)

/-- Dynamical gauge-covariant 2-site hopping Hamiltonian
    `H_dyn(t) = t • (c_0^H c_1 ⊗ U^+ + c_1^H c_0 ⊗ U^-)` on `Fin 8`. -/
noncomputable def dfbHDyn (t : ℂ) : Matrix (Fin 8) (Fin 8) ℂ :=
  t • (dfbKron42 ((dfbFermionC 0)ᴴ * dfbFermionC 1) dfbLinkRaise +
       dfbKron42 ((dfbFermionC 1)ᴴ * dfbFermionC 0) dfbLinkLower)

/-- Static-link negative control Hamiltonian
    `H_static(t) = t • ((c_0^H c_1 + c_1^H c_0) ⊗ I_2)` holding the link frozen. -/
noncomputable def dfbHStatic (t : ℂ) : Matrix (Fin 8) (Fin 8) ℂ :=
  t • dfbKron42 ((dfbFermionC 0)ᴴ * dfbFermionC 1 + (dfbFermionC 1)ᴴ * dfbFermionC 0)
        (1 : Matrix (Fin 2) (Fin 2) ℂ)

private def dfbMat8IntMul (A B : Fin 8 → Fin 8 → ℤ) (i j : Fin 8) : ℤ :=
  A i 0 * B 0 j + A i 1 * B 1 j + A i 2 * B 2 j + A i 3 * B 3 j +
  A i 4 * B 4 j + A i 5 * B 5 j + A i 6 * B 6 j + A i 7 * B 7 j

private def dfbMat8IntToC (A : Fin 8 → Fin 8 → ℤ) : Matrix (Fin 8) (Fin 8) ℂ :=
  Matrix.of fun i j => (A i j : ℂ)

private theorem dfb_mat8_mul_lift (A B : Fin 8 → Fin 8 → ℤ) :
    dfbMat8IntToC A * dfbMat8IntToC B = dfbMat8IntToC (dfbMat8IntMul A B) := by
  ext i j
  rw [Matrix.mul_apply, Fin.sum_univ_eight]
  simp only [dfbMat8IntToC, dfbMat8IntMul, Matrix.of_apply, Int.cast_add, Int.cast_mul]

private def dfbHDynUnitInt (a b : Fin 8) : ℤ :=
  dfbMat4IntMul (dfbFermionCDagInt 0) (dfbFermionCInt 1) ⟨a.val / 2, by omega⟩ ⟨b.val / 2, by omega⟩ *
    dfbLinkRaiseInt ⟨a.val % 2, by omega⟩ ⟨b.val % 2, by omega⟩ +
  dfbMat4IntMul (dfbFermionCDagInt 1) (dfbFermionCInt 0) ⟨a.val / 2, by omega⟩ ⟨b.val / 2, by omega⟩ *
    dfbLinkLowerInt ⟨a.val % 2, by omega⟩ ⟨b.val % 2, by omega⟩

private def dfbHStaticUnitInt (a b : Fin 8) : ℤ :=
  (dfbMat4IntMul (dfbFermionCDagInt 0) (dfbFermionCInt 1) ⟨a.val / 2, by omega⟩ ⟨b.val / 2, by omega⟩ +
   dfbMat4IntMul (dfbFermionCDagInt 1) (dfbFermionCInt 0) ⟨a.val / 2, by omega⟩ ⟨b.val / 2, by omega⟩) *
  (if a.val % 2 = b.val % 2 then 1 else 0)

private theorem dfb_hdyn_eq_smul_int (t : ℂ) :
    dfbHDyn t = t • dfbMat8IntToC dfbHDynUnitInt := by
  unfold dfbHDyn
  congr 1
  rw [dfb_fermionC_conjTranspose 0, dfb_fermionC_conjTranspose 1]
  change dfbKron42 (dfbMat4IntToC (dfbFermionCDagInt 0) * dfbMat4IntToC (dfbFermionCInt 1)) dfbLinkRaise +
         dfbKron42 (dfbMat4IntToC (dfbFermionCDagInt 1) * dfbMat4IntToC (dfbFermionCInt 0)) dfbLinkLower =
         dfbMat8IntToC dfbHDynUnitInt
  rw [dfb_mat4_mul_lift, dfb_mat4_mul_lift]
  ext a b
  simp only [Matrix.add_apply, dfbKron42, dfbMat4IntToC, dfbMat8IntToC, dfbLinkRaise, dfbLinkLower,
    dfbHDynUnitInt, Matrix.of_apply, Int.cast_add, Int.cast_mul]

private theorem dfb_hstatic_eq_smul_int (t : ℂ) :
    dfbHStatic t = t • dfbMat8IntToC dfbHStaticUnitInt := by
  unfold dfbHStatic
  congr 1
  rw [dfb_fermionC_conjTranspose 0, dfb_fermionC_conjTranspose 1]
  change dfbKron42 (dfbMat4IntToC (dfbFermionCDagInt 0) * dfbMat4IntToC (dfbFermionCInt 1) +
                    dfbMat4IntToC (dfbFermionCDagInt 1) * dfbMat4IntToC (dfbFermionCInt 0))
           (1 : Matrix (Fin 2) (Fin 2) ℂ) =
         dfbMat8IntToC dfbHStaticUnitInt
  rw [dfb_mat4_mul_lift, dfb_mat4_mul_lift]
  ext a b
  simp only [dfbKron42, dfbMat4IntToC, dfbMat8IntToC, dfbHStaticUnitInt, Matrix.add_apply,
    Matrix.of_apply, Matrix.one_apply, Int.cast_add, Int.cast_mul]
  by_cases hmod : a.val % 2 = b.val % 2
  · have hFin : (⟨a.val % 2, by omega⟩ : Fin 2) = ⟨b.val % 2, by omega⟩ := Fin.ext hmod
    rw [ite_eq_left hFin, ite_eq_left hmod]
    simp
  · have hFin : (⟨a.val % 2, by omega⟩ : Fin 2) ≠ ⟨b.val % 2, by omega⟩ := fun h =>
      hmod (congrArg Fin.val h)
    rw [ite_eq_right hFin, ite_eq_right hmod]
    simp

private theorem dfb_hdyn_comm_g0_int :
    ∀ a b : Fin 8, dfbMat8IntMul dfbHDynUnitInt dfbGauss0Int a b =
      dfbMat8IntMul dfbGauss0Int dfbHDynUnitInt a b := by
  decide

private theorem dfb_hdyn_comm_g1_int :
    ∀ a b : Fin 8, dfbMat8IntMul dfbHDynUnitInt dfbGauss1Int a b =
      dfbMat8IntMul dfbGauss1Int dfbHDynUnitInt a b := by
  decide

private theorem dfb_hstatic_comm_g0_witness :
    dfbMat8IntMul dfbHStaticUnitInt dfbGauss0Int 4 2 -
    dfbMat8IntMul dfbGauss0Int dfbHStaticUnitInt 4 2 = 1 := by
  decide

private theorem dfb_hstatic_comm_g1_witness :
    dfbMat8IntMul dfbHStaticUnitInt dfbGauss1Int 4 2 -
    dfbMat8IntMul dfbGauss1Int dfbHStaticUnitInt 4 2 = -1 := by
  decide

/-- Headline Theorem 1 (2-Site Jordan-Wigner CAR & Covariant Dynamical-Link Gauss Commutation):
    1. Exact Canonical Anticommutation Relations `{c_i, c_j^H} = δ_{ij} I_4`, `{c_i, c_j} = 0`,
       and Pauli exclusion `c_i^2 = 0` for explicit `4 x 4` complex Jordan-Wigner matrices.
    2. Exact Gauss-law commutation `[H_dyn(t), G_0] = 0` and `[H_dyn(t), G_1] = 0` (with zero
       commutator Frobenius norm) for the `8 x 8` dynamical `S = 1/2` link hopping Hamiltonian
       `H_dyn(t) = t (c_0^H c_1 ⊗ U^+ + c_1^H c_0 ⊗ U^-)`, for ALL `t : ℂ`.
    3. Explicit static-link negative control `H_static(t) = t (c_0^H c_1 + c_1^H c_0) ⊗ I_2`
       violating BOTH `[H_static(t), G_0] ≠ 0` and `[H_static(t), G_1] ≠ 0` (with strictly positive
       commutator Frobenius norm squared) for EVERY `t ≠ 0`. -/
theorem thm_dfb_fermion_car_and_covariant_gauss_commutation :
    (∀ i j : Fin 2,
      dfbFermionC i * (dfbFermionC j)ᴴ + (dfbFermionC j)ᴴ * dfbFermionC i =
        if i = j then (1 : Matrix (Fin 4) (Fin 4) ℂ) else 0) ∧
    (∀ i j : Fin 2, dfbFermionC i * dfbFermionC j + dfbFermionC j * dfbFermionC i = 0) ∧
    (∀ i : Fin 2, dfbFermionC i * dfbFermionC i = 0) ∧
    (∀ t : ℂ,
      dfbHDyn t * dfbGauss0 = dfbGauss0 * dfbHDyn t ∧
      dfbHDyn t * dfbGauss1 = dfbGauss1 * dfbHDyn t ∧
      Vibe.Base.LA.frobSqC (dfbHDyn t * dfbGauss0 - dfbGauss0 * dfbHDyn t) = 0) ∧
    (∀ t : ℂ, t ≠ 0 →
      dfbHStatic t * dfbGauss0 ≠ dfbGauss0 * dfbHStatic t ∧
      dfbHStatic t * dfbGauss1 ≠ dfbGauss1 * dfbHStatic t ∧
      0 < Vibe.Base.LA.frobSqC (dfbHStatic t * dfbGauss0 - dfbGauss0 * dfbHStatic t)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro s1 s2
    rw [dfb_fermionC_conjTranspose s2]
    change dfbMat4IntToC (dfbFermionCInt s1) * dfbMat4IntToC (dfbFermionCDagInt s2) +
           dfbMat4IntToC (dfbFermionCDagInt s2) * dfbMat4IntToC (dfbFermionCInt s1) =
           if s1 = s2 then (1 : Matrix (Fin 4) (Fin 4) ℂ) else 0
    rw [dfb_mat4_mul_lift, dfb_mat4_mul_lift]
    ext i j
    simp only [Matrix.add_apply, dfbMat4IntToC, Matrix.of_apply, ← Int.cast_add,
      dfb_car_anticomm_dag_int s1 s2 i j]
    by_cases hs : s1 = s2
    · rw [ite_eq_left hs, ite_eq_left hs]
      unfold dfbMat4IntId
      by_cases hij : i = j
      · simp only [ite_eq_left hij, Int.cast_one, Matrix.one_apply]
      · simp only [ite_eq_right hij, Int.cast_zero, Matrix.one_apply]
    · rw [ite_eq_right hs, ite_eq_right hs]
      simp
  · intro s1 s2
    change dfbMat4IntToC (dfbFermionCInt s1) * dfbMat4IntToC (dfbFermionCInt s2) +
           dfbMat4IntToC (dfbFermionCInt s2) * dfbMat4IntToC (dfbFermionCInt s1) = 0
    rw [dfb_mat4_mul_lift, dfb_mat4_mul_lift]
    ext i j
    simp only [Matrix.add_apply, Matrix.zero_apply, dfbMat4IntToC, Matrix.of_apply,
      ← Int.cast_add, dfb_car_anticomm_int s1 s2 i j, Int.cast_zero]
  · intro s
    change dfbMat4IntToC (dfbFermionCInt s) * dfbMat4IntToC (dfbFermionCInt s) = 0
    rw [dfb_mat4_mul_lift]
    ext i j
    simp only [Matrix.zero_apply, dfbMat4IntToC, Matrix.of_apply, dfb_car_nilpotent_int s i j,
      Int.cast_zero]
  · intro t
    have hG0 : dfbHDyn t * dfbGauss0 = dfbGauss0 * dfbHDyn t := by
      rw [dfb_hdyn_eq_smul_int t, Matrix.smul_mul, Matrix.mul_smul]
      congr 1
      change dfbMat8IntToC dfbHDynUnitInt * dfbMat8IntToC dfbGauss0Int =
             dfbMat8IntToC dfbGauss0Int * dfbMat8IntToC dfbHDynUnitInt
      rw [dfb_mat8_mul_lift, dfb_mat8_mul_lift]
      ext a b
      simp only [dfbMat8IntToC, Matrix.of_apply, dfb_hdyn_comm_g0_int a b]
    have hG1 : dfbHDyn t * dfbGauss1 = dfbGauss1 * dfbHDyn t := by
      rw [dfb_hdyn_eq_smul_int t, Matrix.smul_mul, Matrix.mul_smul]
      congr 1
      change dfbMat8IntToC dfbHDynUnitInt * dfbMat8IntToC dfbGauss1Int =
             dfbMat8IntToC dfbGauss1Int * dfbMat8IntToC dfbHDynUnitInt
      rw [dfb_mat8_mul_lift, dfb_mat8_mul_lift]
      ext a b
      simp only [dfbMat8IntToC, Matrix.of_apply, dfb_hdyn_comm_g1_int a b]
    refine ⟨hG0, hG1, ?_⟩
    rw [sub_eq_zero.mpr hG0]
    exact Vibe.Base.LA.frobSqC_zero
  · intro t ht
    have hDiff0 : (dfbHStatic t * dfbGauss0 - dfbGauss0 * dfbHStatic t) 4 2 = t := by
      rw [dfb_hstatic_eq_smul_int t, Matrix.smul_mul, Matrix.mul_smul]
      change (t • (dfbMat8IntToC dfbHStaticUnitInt * dfbMat8IntToC dfbGauss0Int) -
              t • (dfbMat8IntToC dfbGauss0Int * dfbMat8IntToC dfbHStaticUnitInt)) 4 2 = t
      rw [dfb_mat8_mul_lift, dfb_mat8_mul_lift]
      simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, dfbMat8IntToC, Matrix.of_apply]
      rw [← mul_sub, ← Int.cast_sub, dfb_hstatic_comm_g0_witness]
      simp
    have hDiff1 : (dfbHStatic t * dfbGauss1 - dfbGauss1 * dfbHStatic t) 4 2 = -t := by
      rw [dfb_hstatic_eq_smul_int t, Matrix.smul_mul, Matrix.mul_smul]
      change (t • (dfbMat8IntToC dfbHStaticUnitInt * dfbMat8IntToC dfbGauss1Int) -
              t • (dfbMat8IntToC dfbGauss1Int * dfbMat8IntToC dfbHStaticUnitInt)) 4 2 = -t
      rw [dfb_mat8_mul_lift, dfb_mat8_mul_lift]
      simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, dfbMat8IntToC, Matrix.of_apply]
      rw [← mul_sub, ← Int.cast_sub, dfb_hstatic_comm_g1_witness]
      simp
    have hNe0 : dfbHStatic t * dfbGauss0 ≠ dfbGauss0 * dfbHStatic t := by
      intro hEq
      have h0 : (dfbHStatic t * dfbGauss0 - dfbGauss0 * dfbHStatic t) 4 2 = 0 := by
        rw [sub_eq_zero.mpr hEq]; rfl
      rw [hDiff0] at h0
      exact ht h0
    have hNe1 : dfbHStatic t * dfbGauss1 ≠ dfbGauss1 * dfbHStatic t := by
      intro hEq
      have h0 : (dfbHStatic t * dfbGauss1 - dfbGauss1 * dfbHStatic t) 4 2 = 0 := by
        rw [sub_eq_zero.mpr hEq]; rfl
      rw [hDiff1] at h0
      exact ht (neg_eq_zero.mp h0)
    have hFrobPos : 0 < Vibe.Base.LA.frobSqC (dfbHStatic t * dfbGauss0 - dfbGauss0 * dfbHStatic t) := by
      have hGe := Vibe.Base.LA.frobSqC_nonneg (dfbHStatic t * dfbGauss0 - dfbGauss0 * dfbHStatic t)
      have hFNe : Vibe.Base.LA.frobSqC (dfbHStatic t * dfbGauss0 - dfbGauss0 * dfbHStatic t) ≠ 0 := by
        intro hZ
        exact hNe0 (sub_eq_zero.mp ((Vibe.Base.LA.frobSqC_eq_zero_iff _).mp hZ))
      exact lt_of_le_of_ne hGe (Ne.symm hFNe)
    exact ⟨hNe0, hNe1, hFrobPos⟩

/-! ## Section 2: `3 x 3` Dynamical Meson Strict Binding & Sylvester `Matrix.PosDef` Bounds -/

/-- Exact `3 x 3` real symmetric Gauss-invariant dynamical-meson Hamiltonian `H_meson(m, t, σ)`
    in the relative-separation flux-tube basis `{|r=0, E=0⟩, |r=1, E=1⟩, |r=2, E=2⟩}` with zero
    static background field, bare fermion mass `m`, covariant hopping `t`, and dynamical electric
    flux-tube tension `σ`. -/
def dfbHMeson (m t σ : ℝ) : Matrix (Fin 3) (Fin 3) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 2 * m
    | 0, 1 => -t
    | 1, 0 => -t
    | 1, 1 => 2 * m + σ
    | 1, 2 => -t
    | 2, 1 => -t
    | 2, 2 => 2 * m + 2 * σ
    | _, _ => 0

/-- Leading `2 x 2` truncation of `dfbHMeson` on `{|r=0, E=0⟩, |r=1, E=1⟩}`. -/
def dfbHMeson2 (m t σ : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 2 * m
    | 0, 1 => -t
    | 1, 0 => -t
    | 1, 1 => 2 * m + σ
    | _, _ => 0

/-- Explicit compact dynamical-meson trial vector `ψ_trial = (σ, t, 0)` certifying strict negative
    binding energy `⟨ψ, H_meson ψ⟩ < 2m ‖ψ‖^2 < (2m + σ) ‖ψ‖^2`. -/
def dfbMesonTrial (t σ : ℝ) (i : Fin 3) : ℝ :=
  match i.val with
  | 0 => σ
  | 1 => t
  | _ => 0

/-- Localized basis vector `e_0 = (1, 0, 0)` (exact ground eigenstate at decoupled `t = 0`). -/
def dfbMesonBasis0 (i : Fin 3) : ℝ :=
  if i = 0 then 1 else 0

/-- Exact delocalized ground eigenstate `u_deloc = (1, √2, 1)` of the tensionless `σ = 0` control. -/
noncomputable def dfbMesonDelocVec (i : Fin 3) : ℝ :=
  match i.val with
  | 0 => 1
  | 1 => Real.sqrt 2
  | _ => 1

private theorem dfb_hmeson_shift_herm (m t σ E : ℝ) :
    (dfbHMeson m t σ - E • (1 : Matrix (Fin 3) (Fin 3) ℝ)).IsHermitian := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [dfbHMeson]

private theorem dfb_hmeson2_shift_herm (m t σ E : ℝ) :
    (dfbHMeson2 m t σ - E • (1 : Matrix (Fin 2) (Fin 2) ℝ)).IsHermitian := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [dfbHMeson2]

/-- Headline Theorem 2 (Exact `3 x 3` Dynamical Meson Flux-Tube Binding, Localization & Sylvester
    `Matrix.PosDef` Spectral Bracket):
    For EVERY `m, t, σ : ℝ` with `t > 0` and `σ > 0` (zero static background field):
    1. **Confining Flux-Tube Binding Below `E_sep(r=1) = 2m + σ` and `2m`:**
       The explicit compact trial vector `ψ = (σ, t, 0)` satisfies `‖ψ‖^2 = σ^2 + t^2 > 0` and
       `⟨ψ, H_meson ψ⟩ = 2m ‖ψ‖^2 - σ t^2 < 2m ‖ψ‖^2 < (2m + σ) ‖ψ‖^2`, proving BOTH
       `¬ (H_meson - (2m + σ) I).PosSemidef` and `¬ (H_meson - 2m I).PosSemidef`.
    2. **Certified Mathlib `Matrix.PosDef` Free-Floor Lift via Sylvester Criteria:**
       Both the `2 x 2` leading block `H_meson2 - (2m - √2 t) I_2` (via
       `Vibe.Base.MathlibBridges.posDef_fin2_sylvester`) and the full `3 x 3` shifted Hamiltonian
       `H_meson - (2m - √2 t) I_3` (via `Vibe.Base.MathlibBridges.posDef_fin3_sylvester`) are
       strictly `Matrix.PosDef`, certifying honestly that confining tension `σ > 0` RAISES the
       ground state strictly above the free `σ = 0` delocalized floor `2m - √2 t`:
       `2m - √2 t < E_0(m, t, σ) ≤ 2m - σ t^2 / (σ^2 + t^2) < 2m < 2m + σ`.
    3. **Decoupled (`t = 0`) and Tensionless (`σ = 0`) Controls:**
       At `t = 0`, `H_meson(m, 0, σ) e_0 = (2m) e_0` and `H_meson(m, 0, σ) - 2m I` IS `PosSemidef`.
       At `σ = 0`, `H_meson(m, t, 0)` attains the free delocalized floor `2m - √2 t` on
       `(1, √2, 1)` with vanishing shifted determinant `det = 0`.
    4. **Monotone Flux-Tube Binding Margin & Short-Distance Localization in `σ`:**
       Every nonzero vector `x` satisfies `(2m - √2 t) ‖x‖^2 < ⟨x, H_meson x⟩`, while both the
       confining flux-tube binding margin below `2m + σ` (`σ + σ t^2 / (σ^2 + t^2) > σ`) and the
       short-distance `r = 0` trial localization weight (`σ^2 / (σ^2 + t^2)`) increase strictly
       monotonically with `σ`. -/
theorem thm_dfb_dynamical_meson_strict_binding_sylvester (m t σ : ℝ) (ht : 0 < t) (hσ : 0 < σ) :
    (0 < dfbMesonTrial t σ ⬝ᵥ dfbMesonTrial t σ ∧
     dfbMesonTrial t σ ⬝ᵥ (dfbHMeson m t σ *ᵥ dfbMesonTrial t σ) =
       2 * m * (dfbMesonTrial t σ ⬝ᵥ dfbMesonTrial t σ) - σ * t ^ 2 ∧
     dfbMesonTrial t σ ⬝ᵥ (dfbHMeson m t σ *ᵥ dfbMesonTrial t σ) <
       2 * m * (dfbMesonTrial t σ ⬝ᵥ dfbMesonTrial t σ) ∧
     dfbMesonTrial t σ ⬝ᵥ (dfbHMeson m t σ *ᵥ dfbMesonTrial t σ) <
       (2 * m + σ) * (dfbMesonTrial t σ ⬝ᵥ dfbMesonTrial t σ) ∧
     ¬ (dfbHMeson m t σ - (2 * m + σ) • (1 : Matrix (Fin 3) (Fin 3) ℝ)).PosSemidef ∧
     ¬ (dfbHMeson m t σ - (2 * m) • (1 : Matrix (Fin 3) (Fin 3) ℝ)).PosSemidef) ∧
    ((dfbHMeson2 m t σ - (2 * m - Real.sqrt 2 * t) • (1 : Matrix (Fin 2) (Fin 2) ℝ)).PosDef ∧
     (dfbHMeson m t σ - (2 * m - Real.sqrt 2 * t) • (1 : Matrix (Fin 3) (Fin 3) ℝ)).PosDef) ∧
    (dfbHMeson m 0 σ *ᵥ dfbMesonBasis0 = (2 * m) • dfbMesonBasis0 ∧
     (dfbHMeson m 0 σ - (2 * m) • (1 : Matrix (Fin 3) (Fin 3) ℝ)).PosSemidef) ∧
    (dfbHMeson m t 0 *ᵥ dfbMesonDelocVec = (2 * m - Real.sqrt 2 * t) • dfbMesonDelocVec ∧
     (dfbHMeson m t 0 - (2 * m - Real.sqrt 2 * t) • (1 : Matrix (Fin 3) (Fin 3) ℝ)).det = 0) ∧
    ((∀ x : Fin 3 → ℝ, x ≠ 0 →
        (2 * m - Real.sqrt 2 * t) * (x ⬝ᵥ x) < x ⬝ᵥ (dfbHMeson m t σ *ᵥ x)) ∧
     (∀ σ1 σ2 : ℝ, 0 < σ1 → σ1 < σ2 →
        σ1 + σ1 * t ^ 2 / (σ1 ^ 2 + t ^ 2) < σ2 + σ2 * t ^ 2 / (σ2 ^ 2 + t ^ 2)) ∧
     (∀ σ1 σ2 : ℝ, 0 < σ1 → σ1 < σ2 →
        σ1 ^ 2 / (σ1 ^ 2 + t ^ 2) < σ2 ^ 2 / (σ2 ^ 2 + t ^ 2))) := by
  have hSqrt2Pos : (0 : ℝ) < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
  have hSqrt2Sq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hTrialNorm : dfbMesonTrial t σ ⬝ᵥ dfbMesonTrial t σ = σ ^ 2 + t ^ 2 := by
    simp only [dotProduct, Fin.sum_univ_three, dfbMesonTrial, Fin.val_zero, Fin.val_one,
      Fin.val_two]
    ring
  have hTrialNormPos : 0 < dfbMesonTrial t σ ⬝ᵥ dfbMesonTrial t σ := by
    rw [hTrialNorm]
    positivity
  have hTrialRay :
      dfbMesonTrial t σ ⬝ᵥ (dfbHMeson m t σ *ᵥ dfbMesonTrial t σ) =
        2 * m * (dfbMesonTrial t σ ⬝ᵥ dfbMesonTrial t σ) - σ * t ^ 2 := by
    rw [hTrialNorm]
    simp only [dotProduct, Matrix.mulVec, Fin.sum_univ_three, dfbHMeson, dfbMesonTrial,
      Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]
    ring
  have hShift2m :
      dfbMesonTrial t σ ⬝ᵥ
        ((dfbHMeson m t σ - (2 * m) • (1 : Matrix (Fin 3) (Fin 3) ℝ)) *ᵥ dfbMesonTrial t σ) =
      -(σ * t ^ 2) := by
    simp only [dotProduct, Matrix.mulVec, Fin.sum_univ_three, Matrix.sub_apply,
      Matrix.smul_apply, smul_eq_mul, dfbHMeson, dfbMesonTrial, Matrix.of_apply,
      Matrix.one_apply]
    norm_num
    ring
  have hShiftThresh :
      dfbMesonTrial t σ ⬝ᵥ
        ((dfbHMeson m t σ - (2 * m + σ) • (1 : Matrix (Fin 3) (Fin 3) ℝ)) *ᵥ dfbMesonTrial t σ) =
      -(σ * t ^ 2 + σ * (σ ^ 2 + t ^ 2)) := by
    simp only [dotProduct, Matrix.mulVec, Fin.sum_univ_three, Matrix.sub_apply,
      Matrix.smul_apply, smul_eq_mul, dfbHMeson, dfbMesonTrial, Matrix.of_apply,
      Matrix.one_apply]
    norm_num
    ring
  have hNotPsdThresh :
      ¬ (dfbHMeson m t σ - (2 * m + σ) • (1 : Matrix (Fin 3) (Fin 3) ℝ)).PosSemidef := by
    intro hPsd
    have hGe := hPsd.dotProduct_mulVec_nonneg (dfbMesonTrial t σ)
    simp only [star_trivial] at hGe
    rw [hShiftThresh] at hGe
    have hNeg : 0 < σ * t ^ 2 + σ * (σ ^ 2 + t ^ 2) := by positivity
    linarith
  have hNotPsd2m :
      ¬ (dfbHMeson m t σ - (2 * m) • (1 : Matrix (Fin 3) (Fin 3) ℝ)).PosSemidef := by
    intro hPsd
    have hGe := hPsd.dotProduct_mulVec_nonneg (dfbMesonTrial t σ)
    simp only [star_trivial] at hGe
    rw [hShift2m] at hGe
    have hPos : 0 < σ * t ^ 2 := by positivity
    linarith
  let M2 : Matrix (Fin 2) (Fin 2) ℝ :=
    dfbHMeson2 m t σ - (2 * m - Real.sqrt 2 * t) • (1 : Matrix (Fin 2) (Fin 2) ℝ)
  let M3 : Matrix (Fin 3) (Fin 3) ℝ :=
    dfbHMeson m t σ - (2 * m - Real.sqrt 2 * t) • (1 : Matrix (Fin 3) (Fin 3) ℝ)
  have hM2_00 : M2 0 0 = Real.sqrt 2 * t := by
    simp only [M2, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, dfbHMeson2, Matrix.of_apply,
      Matrix.one_apply_eq, Fin.val_zero]
    ring
  have hM2_det : M2.det = t ^ 2 + Real.sqrt 2 * t * σ := by
    rw [Matrix.det_fin_two]
    simp only [M2, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, dfbHMeson2, Matrix.of_apply,
      Matrix.one_apply]
    norm_num
    linear_combination t ^ 2 * hSqrt2Sq
  have hM2PosDef : M2.PosDef := by
    apply Vibe.Base.MathlibBridges.posDef_fin2_sylvester M2
      (dfb_hmeson2_shift_herm m t σ (2 * m - Real.sqrt 2 * t))
    · rw [hM2_00]; positivity
    · rw [hM2_det]; positivity
  have hM3_00 : M3 0 0 = Real.sqrt 2 * t := by
    simp only [M3, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, dfbHMeson, Matrix.of_apply,
      Matrix.one_apply_eq, Fin.val_zero]
    ring
  have hM3_minor2 : M3 0 0 * M3 1 1 - M3 0 1 * M3 1 0 = t ^ 2 + Real.sqrt 2 * t * σ := by
    simp only [M3, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, dfbHMeson, Matrix.of_apply,
      Matrix.one_apply]
    norm_num
    linear_combination t ^ 2 * hSqrt2Sq
  have hM3_det : M3.det = 4 * t ^ 2 * σ + 2 * Real.sqrt 2 * t * σ ^ 2 := by
    rw [Matrix.det_fin_three]
    simp only [M3, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, dfbHMeson, Matrix.of_apply,
      Matrix.one_apply]
    norm_num
    linear_combination (Real.sqrt 2 * t ^ 3 + 3 * t ^ 2 * σ) * hSqrt2Sq
  have hM3PosDef : M3.PosDef := by
    apply Vibe.Base.MathlibBridges.posDef_fin3_sylvester M3
      (dfb_hmeson_shift_herm m t σ (2 * m - Real.sqrt 2 * t))
    · rw [hM3_00]; positivity
    · rw [hM3_minor2]; positivity
    · rw [hM3_det]; positivity
  refine ⟨⟨hTrialNormPos, hTrialRay, ?_, ?_, hNotPsdThresh, hNotPsd2m⟩,
          ⟨hM2PosDef, hM3PosDef⟩, ⟨?_, ?_⟩, ⟨?_, ?_⟩, ⟨?_, ?_, ?_⟩⟩
  · rw [hTrialRay]
    have hPos : 0 < σ * t ^ 2 := by positivity
    linarith
  · rw [hTrialRay]
    have hPos1 : 0 < σ * t ^ 2 := by positivity
    have hPos2 : 0 < σ * (dfbMesonTrial t σ ⬝ᵥ dfbMesonTrial t σ) := by positivity
    linarith
  · funext i
    fin_cases i <;>
      simp [Matrix.mulVec, dotProduct, dfbHMeson, dfbMesonBasis0]
  · refine Matrix.PosSemidef.of_dotProduct_mulVec_nonneg (dfb_hmeson_shift_herm m 0 σ (2 * m)) ?_
    intro x
    simp only [star_trivial, dotProduct, Matrix.mulVec, Fin.sum_univ_three, Matrix.sub_apply,
      Matrix.smul_apply, smul_eq_mul, dfbHMeson, Matrix.of_apply, Matrix.one_apply]
    norm_num
    nlinarith [sq_nonneg (x 1), sq_nonneg (x 2)]
  · funext i
    fin_cases i
    · simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_three, dfbHMeson, dfbMesonDelocVec,
        Matrix.of_apply, Pi.smul_apply, smul_eq_mul, Fin.val_zero, Fin.val_one, Fin.val_two]
      ring
    · simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_three, dfbHMeson, dfbMesonDelocVec,
        Matrix.of_apply, Pi.smul_apply, smul_eq_mul, Fin.val_zero, Fin.val_one, Fin.val_two]
      linear_combination t * hSqrt2Sq
    · simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_three, dfbHMeson, dfbMesonDelocVec,
        Matrix.of_apply, Pi.smul_apply, smul_eq_mul, Fin.val_zero, Fin.val_one, Fin.val_two]
      ring
  · rw [Matrix.det_fin_three]
    simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, dfbHMeson, Matrix.of_apply,
      Matrix.one_apply]
    norm_num
    linear_combination Real.sqrt 2 * t ^ 3 * hSqrt2Sq
  · intro x hx
    have hPos := hM3PosDef.dotProduct_mulVec_pos hx
    simp only [star_trivial, M3, Matrix.sub_mulVec, Matrix.smul_mulVec, Matrix.one_mulVec,
      dotProduct_sub, dotProduct_smul, smul_eq_mul] at hPos
    linarith
  · intro σ1 σ2 hσ1 hlt
    have hσ2 : 0 < σ2 := lt_trans hσ1 hlt
    have hd1 : 0 < σ1 ^ 2 + t ^ 2 := by positivity
    have hd2 : 0 < σ2 ^ 2 + t ^ 2 := by positivity
    have hd12 : 0 < (σ1 ^ 2 + t ^ 2) * (σ2 ^ 2 + t ^ 2) := mul_pos hd1 hd2
    have hL :
        (σ1 + σ1 * t ^ 2 / (σ1 ^ 2 + t ^ 2)) * ((σ1 ^ 2 + t ^ 2) * (σ2 ^ 2 + t ^ 2)) =
        σ1 * (σ1 ^ 2 + 2 * t ^ 2) * (σ2 ^ 2 + t ^ 2) := by
      have hCancel : σ1 * t ^ 2 / (σ1 ^ 2 + t ^ 2) * (σ1 ^ 2 + t ^ 2) = σ1 * t ^ 2 :=
        div_mul_cancel₀ _ (ne_of_gt hd1)
      linear_combination (σ2 ^ 2 + t ^ 2) * hCancel
    have hR :
        (σ2 + σ2 * t ^ 2 / (σ2 ^ 2 + t ^ 2)) * ((σ1 ^ 2 + t ^ 2) * (σ2 ^ 2 + t ^ 2)) =
        σ2 * (σ2 ^ 2 + 2 * t ^ 2) * (σ1 ^ 2 + t ^ 2) := by
      have hCancel : σ2 * t ^ 2 / (σ2 ^ 2 + t ^ 2) * (σ2 ^ 2 + t ^ 2) = σ2 * t ^ 2 :=
        div_mul_cancel₀ _ (ne_of_gt hd2)
      linear_combination (σ1 ^ 2 + t ^ 2) * hCancel
    have hDiff :
        σ2 * (σ2 ^ 2 + 2 * t ^ 2) * (σ1 ^ 2 + t ^ 2) -
        σ1 * (σ1 ^ 2 + 2 * t ^ 2) * (σ2 ^ 2 + t ^ 2) =
        (σ2 - σ1) * (σ1 ^ 2 * σ2 ^ 2 + t ^ 2 * ((σ2 - σ1) ^ 2 + σ1 * σ2) + 2 * t ^ 4) := by
      ring
    have hSubPos : 0 < σ2 - σ1 := sub_pos.mpr hlt
    have hFacPos :
        0 < σ1 ^ 2 * σ2 ^ 2 + t ^ 2 * ((σ2 - σ1) ^ 2 + σ1 * σ2) + 2 * t ^ 4 := by
      positivity
    have hProdPos :
        0 < (σ2 - σ1) * (σ1 ^ 2 * σ2 ^ 2 + t ^ 2 * ((σ2 - σ1) ^ 2 + σ1 * σ2) + 2 * t ^ 4) :=
      mul_pos hSubPos hFacPos
    have hMulLt :
        (σ1 + σ1 * t ^ 2 / (σ1 ^ 2 + t ^ 2)) * ((σ1 ^ 2 + t ^ 2) * (σ2 ^ 2 + t ^ 2)) <
        (σ2 + σ2 * t ^ 2 / (σ2 ^ 2 + t ^ 2)) * ((σ1 ^ 2 + t ^ 2) * (σ2 ^ 2 + t ^ 2)) := by
      linarith
    exact lt_of_mul_lt_mul_right hMulLt (le_of_lt hd12)
  · intro σ1 σ2 hσ1 hlt
    have hσ2 : 0 < σ2 := lt_trans hσ1 hlt
    have hd1 : 0 < σ1 ^ 2 + t ^ 2 := by positivity
    have hd2 : 0 < σ2 ^ 2 + t ^ 2 := by positivity
    have hd12 : 0 < (σ1 ^ 2 + t ^ 2) * (σ2 ^ 2 + t ^ 2) := mul_pos hd1 hd2
    have hL :
        σ1 ^ 2 / (σ1 ^ 2 + t ^ 2) * ((σ1 ^ 2 + t ^ 2) * (σ2 ^ 2 + t ^ 2)) =
        σ1 ^ 2 * (σ2 ^ 2 + t ^ 2) := by
      have hCancel : σ1 ^ 2 / (σ1 ^ 2 + t ^ 2) * (σ1 ^ 2 + t ^ 2) = σ1 ^ 2 :=
        div_mul_cancel₀ _ (ne_of_gt hd1)
      linear_combination (σ2 ^ 2 + t ^ 2) * hCancel
    have hR :
        σ2 ^ 2 / (σ2 ^ 2 + t ^ 2) * ((σ1 ^ 2 + t ^ 2) * (σ2 ^ 2 + t ^ 2)) =
        σ2 ^ 2 * (σ1 ^ 2 + t ^ 2) := by
      have hCancel : σ2 ^ 2 / (σ2 ^ 2 + t ^ 2) * (σ2 ^ 2 + t ^ 2) = σ2 ^ 2 :=
        div_mul_cancel₀ _ (ne_of_gt hd2)
      linear_combination (σ1 ^ 2 + t ^ 2) * hCancel
    have hDiff :
        σ2 ^ 2 * (σ1 ^ 2 + t ^ 2) - σ1 ^ 2 * (σ2 ^ 2 + t ^ 2) =
        t ^ 2 * (σ2 - σ1) * (σ2 + σ1) := by
      ring
    have hSubPos : 0 < σ2 - σ1 := sub_pos.mpr hlt
    have hProdPos : 0 < t ^ 2 * (σ2 - σ1) * (σ2 + σ1) := by positivity
    have hMulLt :
        σ1 ^ 2 / (σ1 ^ 2 + t ^ 2) * ((σ1 ^ 2 + t ^ 2) * (σ2 ^ 2 + t ^ 2)) <
        σ2 ^ 2 / (σ2 ^ 2 + t ^ 2) * ((σ1 ^ 2 + t ^ 2) * (σ2 ^ 2 + t ^ 2)) := by
      linarith
    exact lt_of_mul_lt_mul_right hMulLt (le_of_lt hd12)

/-! ## Section 3: Dynamical String-Breaking Threshold & Avoided Level Crossing -/

/-- Exact `2 x 2` string-vs-two-meson mixing Hamiltonian `[[E_str, V_sb], [V_sb, E_2M]]`. -/
def dfbSbHam (E_str E_2M V_sb : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => E_str
    | 0, 1 => V_sb
    | 1, 0 => V_sb
    | _, _ => E_2M

/-- Exact avoided-crossing splitting `√((E_str - E_2M)^2 + 4 V_sb^2)`. -/
noncomputable def dfbSbDisc (E_str E_2M V_sb : ℝ) : ℝ :=
  Real.sqrt ((E_str - E_2M) ^ 2 + 4 * V_sb ^ 2)

/-- Upper hybridized branch `E_+ = (E_str + E_2M + √((E_str - E_2M)^2 + 4 V_sb^2)) / 2`. -/
noncomputable def dfbSbEPlus (E_str E_2M V_sb : ℝ) : ℝ :=
  (E_str + E_2M + dfbSbDisc E_str E_2M V_sb) / 2

/-- Lower hybridized ground-state branch `E_- = (E_str + E_2M - √((E_str - E_2M)^2 + 4 V_sb^2)) / 2`. -/
noncomputable def dfbSbEMinus (E_str E_2M V_sb : ℝ) : ℝ :=
  (E_str + E_2M - dfbSbDisc E_str E_2M V_sb) / 2

/-- Headline Theorem 3 (Exact Dynamical String-Breaking Threshold & Avoided Level Crossing):
    1. For `m > 0, σ > 0`, the linear flux-tube energy crosses the two-meson threshold `4m` at
       exact string-breaking distance `r_sb = 2m / σ`: `2m + σ r > 4m ↔ r > 2m / σ`.
    2. On `H_sb = [[E_str, V_sb], [V_sb, E_2M]]`, `E_±` satisfy exact Vieta trace/determinant
       identities and exact characteristic roots `det(E_± I - H_sb) = 0`.
    3. For every nonzero pair-creation coupling `V_sb ≠ 0`, the lower branch obeys strict avoided
       crossing `E_- < min(E_str, E_2M)` with an explicit nonzero eigenvector `v_-`, exact lower
       gap floor `E_+ - E_- ≥ 2 |V_sb| > 0`, and exact minimum gap `E_+ - E_- = 2 |V_sb|` at
       `E_str = E_2M`.
    4. Contrasted against the quenched/static-field control `V_sb = 0`, where the gap closes to `0`
       at `E_str = E_2M` and the unbroken string `E_str(r) = 2m + σ r` grows without bound. -/
theorem thm_dfb_dynamical_string_breaking_threshold :
    (∀ (m σ r : ℝ), 0 < m → 0 < σ →
      (2 * m + σ * r > 4 * m ↔ r > 2 * m / σ) ∧
      2 * m + σ * (2 * m / σ) = 4 * m) ∧
    (∀ (E_str E_2M V_sb : ℝ),
      dfbSbEPlus E_str E_2M V_sb + dfbSbEMinus E_str E_2M V_sb = E_str + E_2M ∧
      dfbSbEPlus E_str E_2M V_sb * dfbSbEMinus E_str E_2M V_sb =
        (dfbSbHam E_str E_2M V_sb).det ∧
      (dfbSbEMinus E_str E_2M V_sb • (1 : Matrix (Fin 2) (Fin 2) ℝ) -
        dfbSbHam E_str E_2M V_sb).det = 0 ∧
      (dfbSbEPlus E_str E_2M V_sb • (1 : Matrix (Fin 2) (Fin 2) ℝ) -
        dfbSbHam E_str E_2M V_sb).det = 0) ∧
    (∀ (E_str E_2M V_sb : ℝ), V_sb ≠ 0 →
      dfbSbEMinus E_str E_2M V_sb < min E_str E_2M ∧
      2 * |V_sb| ≤ dfbSbEPlus E_str E_2M V_sb - dfbSbEMinus E_str E_2M V_sb ∧
      0 < 2 * |V_sb| ∧
      dfbSbEPlus E_str E_str V_sb - dfbSbEMinus E_str E_str V_sb = 2 * |V_sb| ∧
      (let v : Fin 2 → ℝ := fun i => if i = 0 then V_sb else dfbSbEMinus E_str E_2M V_sb - E_str
       v ≠ 0 ∧ dfbSbHam E_str E_2M V_sb *ᵥ v = dfbSbEMinus E_str E_2M V_sb • v)) ∧
    ((∀ E_str : ℝ, dfbSbEPlus E_str E_str 0 - dfbSbEMinus E_str E_str 0 = 0) ∧
     (∀ (m σ B : ℝ), 0 < σ → ∃ r : ℝ, 0 < r ∧ B < 2 * m + σ * r)) := by
  have hDiscSq : ∀ E_str E_2M V_sb : ℝ,
      dfbSbDisc E_str E_2M V_sb ^ 2 = (E_str - E_2M) ^ 2 + 4 * V_sb ^ 2 := by
    intro E_str E_2M V_sb
    unfold dfbSbDisc
    exact Real.sq_sqrt (by positivity)
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro m σ r _hm hσ
    have hσNe : σ ≠ 0 := ne_of_gt hσ
    constructor
    · constructor
      · intro hGt
        have h1 : 2 * m < σ * r := by linarith
        exact (div_lt_iff₀ hσ).mpr (by linarith)
      · intro hGt
        have h1 : 2 * m < r * σ := (div_lt_iff₀ hσ).mp hGt
        linarith
    · rw [mul_div_cancel₀ _ hσNe]
      ring
  · intro E_str E_2M V_sb
    have hD2 := hDiscSq E_str E_2M V_sb
    have hDet : (dfbSbHam E_str E_2M V_sb).det = E_str * E_2M - V_sb ^ 2 := by
      rw [Matrix.det_fin_two]
      simp only [dfbSbHam, Matrix.of_apply, Fin.val_zero, Fin.val_one]
      ring
    refine ⟨by unfold dfbSbEPlus dfbSbEMinus; ring, ?_, ?_, ?_⟩
    · rw [hDet]
      unfold dfbSbEPlus dfbSbEMinus
      linear_combination -(1 / 4 : ℝ) * hD2
    · rw [Matrix.det_fin_two]
      simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, dfbSbHam, Matrix.of_apply,
        Matrix.one_apply, dfbSbEMinus]
      norm_num
      linear_combination (1 / 4 : ℝ) * hD2
    · rw [Matrix.det_fin_two]
      simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, dfbSbHam, Matrix.of_apply,
        Matrix.one_apply, dfbSbEPlus]
      norm_num
      linear_combination (1 / 4 : ℝ) * hD2
  · intro E_str E_2M V_sb hV
    have hD2 := hDiscSq E_str E_2M V_sb
    have hVsq : 0 < V_sb ^ 2 := sq_pos_of_ne_zero hV
    have hAbsPos : 0 < |V_sb| := abs_pos.mpr hV
    have hDiscGtAbs : |E_str - E_2M| < dfbSbDisc E_str E_2M V_sb := by
      unfold dfbSbDisc
      rw [← Real.sqrt_sq_eq_abs (E_str - E_2M)]
      exact Real.sqrt_lt_sqrt (sq_nonneg _) (by linarith)
    have hLtStr : dfbSbEMinus E_str E_2M V_sb < E_str := by
      unfold dfbSbEMinus
      have h1 : -(E_str - E_2M) ≤ |E_str - E_2M| := neg_le_abs (E_str - E_2M)
      linarith
    have hLt2M : dfbSbEMinus E_str E_2M V_sb < E_2M := by
      unfold dfbSbEMinus
      have h1 : E_str - E_2M ≤ |E_str - E_2M| := le_abs_self (E_str - E_2M)
      linarith
    have hGapEq : dfbSbEPlus E_str E_2M V_sb - dfbSbEMinus E_str E_2M V_sb =
        dfbSbDisc E_str E_2M V_sb := by
      unfold dfbSbEPlus dfbSbEMinus
      ring
    have hGapGe : 2 * |V_sb| ≤ dfbSbDisc E_str E_2M V_sb := by
      unfold dfbSbDisc
      have hEq : (2 * |V_sb|) ^ 2 = 4 * V_sb ^ 2 := by
        rw [mul_pow, sq_abs]
        ring
      rw [← Real.sqrt_sq (by positivity : 0 ≤ 2 * |V_sb|), hEq]
      exact Real.sqrt_le_sqrt (by nlinarith [sq_nonneg (E_str - E_2M)])
    have hGapCross : dfbSbEPlus E_str E_str V_sb - dfbSbEMinus E_str E_str V_sb = 2 * |V_sb| := by
      have hSub : dfbSbEPlus E_str E_str V_sb - dfbSbEMinus E_str E_str V_sb =
          dfbSbDisc E_str E_str V_sb := by
        unfold dfbSbEPlus dfbSbEMinus
        ring
      rw [hSub]
      unfold dfbSbDisc
      have hArg : (E_str - E_str) ^ 2 + 4 * V_sb ^ 2 = (2 * |V_sb|) ^ 2 := by
        rw [mul_pow, sq_abs]
        ring
      rw [hArg, Real.sqrt_sq (by positivity)]
    refine ⟨lt_min hLtStr hLt2M, by rw [hGapEq]; exact hGapGe, by linarith, hGapCross, ?_⟩
    dsimp only
    constructor
    · intro hv0
      have h0 := congrFun hv0 0
      simp only [Pi.zero_apply, ↓reduceIte] at h0
      exact hV h0
    · funext i
      fin_cases i
      · simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_two, dfbSbHam, Matrix.of_apply,
          Pi.smul_apply, smul_eq_mul, ↓reduceIte]
        norm_num
        ring
      · simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_two, dfbSbHam, Matrix.of_apply,
          Pi.smul_apply, smul_eq_mul, ↓reduceIte, dfbSbEMinus]
        norm_num
        linear_combination -(1 / 4 : ℝ) * hD2
  · intro E_str
    unfold dfbSbEPlus dfbSbEMinus dfbSbDisc
    norm_num
  · intro m σ B hσ
    refine ⟨max 1 ((B - 2 * m) / σ + 1), lt_of_lt_of_le (by norm_num) (le_max_left _ _), ?_⟩
    have hGe : (B - 2 * m) / σ + 1 ≤ max 1 ((B - 2 * m) / σ + 1) := le_max_right _ _
    have hMul : σ * ((B - 2 * m) / σ + 1) ≤ σ * max 1 ((B - 2 * m) / σ + 1) :=
      mul_le_mul_of_nonneg_left hGe (le_of_lt hσ)
    have hCancel : σ * ((B - 2 * m) / σ + 1) = B - 2 * m + σ := by
      rw [mul_add, mul_div_cancel₀ _ (ne_of_gt hσ), mul_one]
    linarith

/-! ## Section 4: `SU(2)` / `Q_8` Color-Singlet Meson & 2-Quark Diquark Baryon Invariance -/

/-- Antisymmetric `SU(2)` Levi-Civita 2-quark diquark baryon singlet bilinear
    `ε(ψ_1, ψ_2) = ψ_1(0) ψ_2(1) - ψ_1(1) ψ_2(0)`. -/
def dfbDiquarkSinglet (ψ1 ψ2 : Fin 2 → ℂ) : ℂ :=
  ψ1 0 * ψ2 1 - ψ1 1 * ψ2 0

/-- Fundamental `SU(2)` color-up spinor `e_0 = (1, 0)`. -/
def dfbColorUp : Fin 2 → ℂ :=
  fun i => if i = 0 then 1 else 0

/-- Fundamental `SU(2)` color-down spinor `e_1 = (0, 1)`. -/
def dfbColorDown : Fin 2 → ℂ :=
  fun i => if i = 1 then 1 else 0

/-- Column-matrix form of `dfbColorUp` for `ψ_u^H U_{uv} ψ_v`. -/
def dfbColorUpCol : Matrix (Fin 2) (Fin 1) ℂ :=
  Matrix.of fun i _ => if i = 0 then 1 else 0

/-- Headline Theorem 4 (`Q_8 < SU(2)` Color-Singlet Meson & 2-Quark Diquark Baryon Gauge
    Invariance vs Unpaired-Quark and Frozen-Link Negative Controls):
    1. For ANY `g : Matrix (Fin 2) (Fin 2) ℂ`, `ε(g ψ_1, g ψ_2) = det(g) ε(ψ_1, ψ_2)`, so EVERY
       `g ∈ SL(2, ℂ)` (`det g = 1`) leaves the 2-quark diquark singlet strictly invariant.
    2. For EVERY `g ∈ Q_8` (`Fin 8`), via `Vibe.Base.MathlibBridges.q8Mat_mem_specialUnitaryGroup`:
       - `Q8.mat g ∈ Matrix.specialUnitaryGroup (Fin 2) ℂ`,
       - `ε(Q8.mat g *ᵥ ψ_1, Q8.mat g *ᵥ ψ_2) = ε(ψ_1, ψ_2)`,
       - the parallel-transported dynamical meson `ψ_u^H U_{uv} ψ_v` is strictly invariant under
         independent local transformations `(gu, gv) ∈ Q_8 x Q_8`,
       - `ε` is antisymmetric and nontrivial (`ε(e_0, e_1) = 1`).
    3. Under local gauge element `g = +i ∈ Q_8` (`idx = 2`), BOTH an unpaired single quark
       `e_0` (`mat 2 *ᵥ e_0 ≠ e_0`) AND a frozen-link meson (`U = I_2` untransformed at `gu = 2,
       gv = 0`) strictly violate local `Q_8 < SU(2)` gauge invariance. -/
theorem thm_dfb_su2_color_singlet_meson_and_diquark_baryon :
    (∀ (g : Matrix (Fin 2) (Fin 2) ℂ) (ψ1 ψ2 : Fin 2 → ℂ),
      dfbDiquarkSinglet (g *ᵥ ψ1) (g *ᵥ ψ2) = g.det * dfbDiquarkSinglet ψ1 ψ2) ∧
    (∀ (g : Matrix (Fin 2) (Fin 2) ℂ) (ψ1 ψ2 : Fin 2 → ℂ),
      g.det = 1 → dfbDiquarkSinglet (g *ᵥ ψ1) (g *ᵥ ψ2) = dfbDiquarkSinglet ψ1 ψ2) ∧
    (∀ g : Fin 8, Vibe.Base.Q8.mat g ∈ Matrix.specialUnitaryGroup (Fin 2) ℂ) ∧
    (∀ (g : Fin 8) (ψ1 ψ2 : Fin 2 → ℂ),
      dfbDiquarkSinglet (Vibe.Base.Q8.mat g *ᵥ ψ1) (Vibe.Base.Q8.mat g *ᵥ ψ2) =
        dfbDiquarkSinglet ψ1 ψ2) ∧
    (∀ (gu gv : Fin 8) (Ue : Matrix (Fin 2) (Fin 2) ℂ)
       (psiU psiV : Matrix (Fin 2) (Fin 1) ℂ),
      (Vibe.Base.Q8.mat gu * psiU)ᴴ *
      (Vibe.Base.Q8.mat gu * Ue * (Vibe.Base.Q8.mat gv)ᴴ) *
      (Vibe.Base.Q8.mat gv * psiV) = psiUᴴ * Ue * psiV) ∧
    ((∀ ψ1 ψ2 : Fin 2 → ℂ, dfbDiquarkSinglet ψ2 ψ1 = -dfbDiquarkSinglet ψ1 ψ2) ∧
     dfbDiquarkSinglet dfbColorUp dfbColorDown = 1) ∧
    (Vibe.Base.Q8.mat 2 *ᵥ dfbColorUp ≠ dfbColorUp ∧
     (Vibe.Base.Q8.mat 2 * dfbColorUpCol)ᴴ *
       (1 : Matrix (Fin 2) (Fin 2) ℂ) *
       (Vibe.Base.Q8.mat 0 * dfbColorUpCol) ≠
       dfbColorUpColᴴ * (1 : Matrix (Fin 2) (Fin 2) ℂ) * dfbColorUpCol) := by
  have hDetMul : ∀ (g : Matrix (Fin 2) (Fin 2) ℂ) (ψ1 ψ2 : Fin 2 → ℂ),
      dfbDiquarkSinglet (g *ᵥ ψ1) (g *ᵥ ψ2) = g.det * dfbDiquarkSinglet ψ1 ψ2 := by
    intro g ψ1 ψ2
    unfold dfbDiquarkSinglet
    rw [Matrix.det_fin_two]
    simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_two]
    ring
  refine ⟨hDetMul, ?_, Vibe.Base.MathlibBridges.q8Mat_mem_specialUnitaryGroup, ?_,
    Vibe.Base.Q8.matter_link_cov, ⟨?_, ?_⟩, ⟨?_, ?_⟩⟩
  · intro g ψ1 ψ2 hdet
    rw [hDetMul g ψ1 ψ2, hdet, one_mul]
  · intro g ψ1 ψ2
    have hDet1 : (Vibe.Base.Q8.mat g).det = 1 :=
      (Matrix.mem_specialUnitaryGroup_iff.mp
        (Vibe.Base.MathlibBridges.q8Mat_mem_specialUnitaryGroup g)).2
    rw [hDetMul, hDet1, one_mul]
  · intro ψ1 ψ2
    unfold dfbDiquarkSinglet
    ring
  · unfold dfbDiquarkSinglet dfbColorUp dfbColorDown
    norm_num
  · intro hEq
    have h0 := congrArg (fun v : Fin 2 → ℂ => (v 0).im) hEq
    simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_two, dfbColorUp, Vibe.Base.Q8.mat,
      Matrix.of_apply] at h0
    have h20 : Vibe.Base.Q8.matInt 2 0 0 = (0, 1) := rfl
    have h21 : Vibe.Base.Q8.matInt 2 0 1 = (0, 0) := rfl
    rw [h20, h21] at h0
    simp [Vibe.Base.Q8.gToC] at h0
  · intro hEq
    have h0 := congrArg (fun M : Matrix (Fin 1) (Fin 1) ℂ => (M 0 0).im) hEq
    rw [Vibe.Base.Q8.mat_zero, Matrix.one_mul, Matrix.mul_one, Matrix.mul_one,
      Matrix.conjTranspose_mul, Matrix.mul_assoc] at h0
    simp only [Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_two, dfbColorUpCol,
      Vibe.Base.Q8.mat, Matrix.of_apply] at h0
    have h20 : Vibe.Base.Q8.matInt 2 0 0 = (0, 1) := rfl
    have h21 : Vibe.Base.Q8.matInt 2 0 1 = (0, 0) := rfl
    rw [h20, h21] at h0
    simp [Vibe.Base.Q8.gToC] at h0

/-! ## Section 5: Matter-Gauge Entanglement (Segre Determinant) vs Static Product Control -/

/-- Exact `2 x 2` Segre determinant `a_{00} a_{11} - a_{01} a_{10}` certifying non-separability
    of a 2-qubit matter-link pure state `ψ : Fin 2 → Fin 2 → ℂ`. -/
def dfbSegre (ψ : Fin 2 → Fin 2 → ℂ) : ℂ :=
  ψ 0 0 * ψ 1 1 - ψ 0 1 * ψ 1 0

/-- Separable product state `|φ_mat⟩ ⊗ |χ_link⟩`. -/
def dfbSeparable (φ χ : Fin 2 → ℂ) : Fin 2 → Fin 2 → ℂ :=
  fun m l => φ m * χ l

/-- Static-background product evolution `(U_mat ⊗ I_link) ψ`. -/
def dfbProductEvolve (U_mat : Matrix (Fin 2) (Fin 2) ℂ) (ψ : Fin 2 → Fin 2 → ℂ) :
    Fin 2 → Fin 2 → ℂ :=
  fun m l => ∑ m' : Fin 2, U_mat m m' * ψ m' l

/-- Exact `4 x 4` unitary 2-qubit dynamical gauge-covariant hopping gate coupling
    `|0, 0⟩ ↔ |1, 1⟩` by `[[cos θ, -sin θ], [sin θ, cos θ]]` while fixing `|0, 1⟩, |1, 0⟩`. -/
noncomputable def dfbDynHopGate (θ : ℝ) : Matrix (Fin 4) (Fin 4) ℂ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => (Real.cos θ : ℂ)
    | 0, 3 => (-(Real.sin θ) : ℂ)
    | 1, 1 => 1
    | 2, 2 => 1
    | 3, 0 => (Real.sin θ : ℂ)
    | 3, 3 => (Real.cos θ : ℂ)
    | _, _ => 0

/-- 2-qubit matter-link state `|ψ(θ)⟩ = cos(θ) |0, 0⟩ + sin(θ) |1, 1⟩`. -/
noncomputable def dfbEntangledState (θ : ℝ) (m l : Fin 2) : ℂ :=
  if m = 0 ∧ l = 0 then (Real.cos θ : ℂ)
  else if m = 1 ∧ l = 1 then (Real.sin θ : ℂ)
  else 0

/-- Flat `Fin 4` representation of `|0, 0⟩` (`idx = 2 * m + l`). -/
def dfbKet00 : Fin 4 → ℂ :=
  fun k => if k = 0 then 1 else 0

/-- Injection `Fin 4 → Fin 8` selecting the 1-fermion (`N_f = 1`) 2-qubit matter-link subspace
    `{|01, E=0⟩, |01, E=1⟩, |10, E=0⟩, |10, E=1⟩}` (`idx = 2, 3, 4, 5`) inside `Fin 8`. -/
def dfbSubIdx (k : Fin 4) : Fin 8 :=
  ⟨k.val + 2, by omega⟩

/-- Exact `4 x 4` restricted dynamical hopping block `K = (dfbHDyn 1)|_{N_f = 1}` from Theorem 1. -/
noncomputable def dfbHDynSub : Matrix (Fin 4) (Fin 4) ℂ :=
  (dfbHDyn 1).submatrix dfbSubIdx dfbSubIdx

/-- Exact `4 x 4` diagonal unitary gauge-phase intertwiner `diag(1, 1, 1, i)` relating
    `exp(-i θ K)` generated by `K = dfbHDynSub` to the real-rotation gate `dfbDynHopGate θ`. -/
noncomputable def dfbPhaseDiag : Matrix (Fin 4) (Fin 4) ℂ :=
  Matrix.of fun i j =>
    if i = j then (if i.val = 3 then Complex.I else 1) else 0

/-- Exact 1-parameter unitary exponential `exp(-i θ K) = I + (cos θ - 1) K^2 - i sin θ K`
    generated directly by the restricted Theorem-1 hopping block `K = dfbHDynSub`. -/
noncomputable def dfbDynExpGate (θ : ℝ) : Matrix (Fin 4) (Fin 4) ℂ :=
  (1 : Matrix (Fin 4) (Fin 4) ℂ) +
  ((Real.cos θ : ℂ) - 1) • (dfbHDynSub * dfbHDynSub) -
  (Complex.I * (Real.sin θ : ℂ)) • dfbHDynSub

private def dfbHDynSubInt (i j : Fin 4) : ℤ :=
  if (i.val = 0 ∧ j.val = 3) ∨ (i.val = 3 ∧ j.val = 0) then 1 else 0

private def dfbHDynSubSqInt (i j : Fin 4) : ℤ :=
  if (i.val = 0 ∧ j.val = 0) ∨ (i.val = 3 ∧ j.val = 3) then 1 else 0

private theorem dfb_hdynSub_int_eq :
    ∀ i j : Fin 4, dfbHDynUnitInt (dfbSubIdx i) (dfbSubIdx j) = dfbHDynSubInt i j := by
  decide

private theorem dfb_hdynSub_sq_int :
    ∀ i j : Fin 4, dfbMat4IntMul dfbHDynSubInt dfbHDynSubInt i j = dfbHDynSubSqInt i j := by
  decide

private theorem dfb_hdynSub_cube_int :
    ∀ i j : Fin 4, dfbMat4IntMul dfbHDynSubSqInt dfbHDynSubInt i j = dfbHDynSubInt i j := by
  decide

private theorem dfb_hdynSub_eq :
    dfbHDynSub = dfbMat4IntToC dfbHDynSubInt := by
  unfold dfbHDynSub
  rw [dfb_hdyn_eq_smul_int 1, one_smul]
  ext i j
  simp only [Matrix.submatrix_apply, dfbMat8IntToC, dfbMat4IntToC, Matrix.of_apply,
    dfb_hdynSub_int_eq]

private theorem dfb_hdynSub_herm : dfbHDynSubᴴ = dfbHDynSub := by
  rw [dfb_hdynSub_eq]
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [Matrix.conjTranspose_apply, dfbMat4IntToC, dfbHDynSubInt]

private theorem dfb_hdynSub_sq :
    dfbHDynSub * dfbHDynSub = dfbMat4IntToC dfbHDynSubSqInt := by
  rw [dfb_hdynSub_eq, dfb_mat4_mul_lift]
  ext i j
  simp only [dfbMat4IntToC, Matrix.of_apply, dfb_hdynSub_sq_int]

private theorem dfb_hdynSub_cube :
    dfbHDynSub * dfbHDynSub * dfbHDynSub = dfbHDynSub := by
  rw [dfb_hdynSub_sq, dfb_hdynSub_eq, dfb_mat4_mul_lift]
  ext i j
  simp only [dfbMat4IntToC, Matrix.of_apply, dfb_hdynSub_cube_int]

private theorem dfb_dynExpGate_eq (θ : ℝ) :
    dfbDynExpGate θ =
      Matrix.of fun i j =>
        match i.val, j.val with
        | 0, 0 => (Real.cos θ : ℂ)
        | 0, 3 => -(Complex.I * (Real.sin θ : ℂ))
        | 1, 1 => 1
        | 2, 2 => 1
        | 3, 0 => -(Complex.I * (Real.sin θ : ℂ))
        | 3, 3 => (Real.cos θ : ℂ)
        | _, _ => 0 := by
  unfold dfbDynExpGate
  rw [dfb_hdynSub_sq, dfb_hdynSub_eq]
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [dfbMat4IntToC, dfbHDynSubInt, dfbHDynSubSqInt]

private theorem dfb_phaseDiag_unitary :
    dfbPhaseDiagᴴ * dfbPhaseDiag = 1 ∧ dfbPhaseDiag * dfbPhaseDiagᴴ = 1 := by
  constructor <;>
  · ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_four]
    fin_cases i <;> fin_cases j <;>
      simp [dfbPhaseDiag, Matrix.conjTranspose_apply]

private theorem dfb_I_mul_mul_I (z : ℂ) : Complex.I * z * Complex.I = -z := by
  rw [mul_right_comm, Complex.I_mul_I, neg_one_mul]

private theorem dfb_I_mul_I_mul (z : ℂ) : Complex.I * (Complex.I * z) = -z := by
  rw [← mul_assoc, Complex.I_mul_I, neg_one_mul]

private theorem dfb_dynHopGate_eq_conj_dynExpGate (θ : ℝ) :
    dfbDynHopGate θ = dfbPhaseDiag * dfbDynExpGate θ * dfbPhaseDiagᴴ := by
  rw [dfb_dynExpGate_eq θ]
  ext i j
  simp only [Matrix.mul_apply, Fin.sum_univ_four]
  fin_cases i <;> fin_cases j <;>
    simp [dfbDynHopGate, dfbPhaseDiag, Matrix.conjTranspose_apply, dfb_I_mul_mul_I,
      dfb_I_mul_I_mul]

/-- Headline Theorem 5 (Genuine Matter-Gauge Entanglement vs Static-Background Product Control,
    Bridged Directly to Theorem 1's `dfbHDyn`):
    1. The dynamical hopping gate `dfbDynHopGate θ` is strictly unitary (`U^H U = U U^H = 1`) for
       ALL `θ : ℝ`, and acting on the separable state `|0, 0⟩` produces
       `|ψ(θ)⟩ = cos(θ) |0, 0⟩ + sin(θ) |1, 1⟩`.
    2. Exact Segre determinant `Segre(ψ(θ)) = cos θ sin θ` and
       `|cos θ sin θ| = |sin(2 θ)| / 2`: whenever `sin(2 θ) ≠ 0`, `|cos θ sin θ| > 0`,
       `Segre(ψ(θ)) ≠ 0`, and `ψ(θ)` CANNOT be written as ANY separable product `|φ_mat⟩ ⊗ |χ_link⟩`
       (attaining maximal 2-qubit value `1/2` at `θ = π / 4`).
    3. Static-background negative control: ANY product evolution `(U_mat ⊗ I_link)` applied to ANY
       separable state `|φ_mat⟩ ⊗ |χ_link⟩` produces `|U_mat φ_mat⟩ ⊗ |χ_link⟩` with identically
       vanishing Segre determinant `Segre = 0`.
    4. **Direct Generator Bridge to Theorem 1 (`dfbHDyn`):**
       The restricted `N_f = 1` block `K = (dfbHDyn 1).submatrix dfbSubIdx dfbSubIdx` is Hermitian
       with `K^3 = K`, and `dfbDynHopGate θ = dfbPhaseDiag * (I + (cos θ - 1) K^2 - i sin θ K) * dfbPhaseDiag^H`
       for unitary diagonal `dfbPhaseDiag = diag(1, 1, 1, i)` and ALL `θ : ℝ`. -/
theorem thm_dfb_matter_gauge_entanglement_vs_static_control :
    (∀ θ : ℝ,
      (dfbDynHopGate θ)ᴴ * dfbDynHopGate θ = 1 ∧
      dfbDynHopGate θ * (dfbDynHopGate θ)ᴴ = 1 ∧
      ∀ m l : Fin 2,
        (dfbDynHopGate θ *ᵥ dfbKet00) ⟨2 * m.val + l.val, by omega⟩ =
          dfbEntangledState θ m l) ∧
    (∀ θ : ℝ,
      dfbSegre (dfbEntangledState θ) = ((Real.cos θ * Real.sin θ : ℝ) : ℂ) ∧
      |Real.cos θ * Real.sin θ| = |Real.sin (2 * θ)| / 2) ∧
    (∀ θ : ℝ, Real.sin (2 * θ) ≠ 0 →
      0 < |Real.cos θ * Real.sin θ| ∧
      dfbSegre (dfbEntangledState θ) ≠ 0 ∧
      ∀ φ χ : Fin 2 → ℂ, dfbEntangledState θ ≠ dfbSeparable φ χ) ∧
    (|Real.cos (Real.pi / 4) * Real.sin (Real.pi / 4)| = 1 / 2) ∧
    (∀ (U_mat : Matrix (Fin 2) (Fin 2) ℂ) (φ χ : Fin 2 → ℂ),
      dfbProductEvolve U_mat (dfbSeparable φ χ) = dfbSeparable (U_mat *ᵥ φ) χ ∧
      dfbSegre (dfbProductEvolve U_mat (dfbSeparable φ χ)) = 0) ∧
    (dfbHDynSubᴴ = dfbHDynSub ∧
     dfbHDynSub * dfbHDynSub * dfbHDynSub = dfbHDynSub ∧
     dfbPhaseDiagᴴ * dfbPhaseDiag = 1 ∧
     dfbPhaseDiag * dfbPhaseDiagᴴ = 1 ∧
     ∀ θ : ℝ, dfbDynHopGate θ = dfbPhaseDiag * dfbDynExpGate θ * dfbPhaseDiagᴴ) := by
  have hTrigC : ∀ θ : ℝ,
      (Real.cos θ : ℂ) * (Real.cos θ : ℂ) + (Real.sin θ : ℂ) * (Real.sin θ : ℂ) = 1 := by
    intro θ
    rw [← Complex.ofReal_mul, ← Complex.ofReal_mul, ← Complex.ofReal_add]
    have hR : Real.cos θ * Real.cos θ + Real.sin θ * Real.sin θ = 1 := by
      have h := Real.sin_sq_add_cos_sq θ
      nlinarith
    rw [hR, Complex.ofReal_one]
  have hSepSegre : ∀ φ χ : Fin 2 → ℂ, dfbSegre (dfbSeparable φ χ) = 0 := by
    intro φ χ
    unfold dfbSegre dfbSeparable
    ring
  have hSegreEq : ∀ θ : ℝ,
      dfbSegre (dfbEntangledState θ) = ((Real.cos θ * Real.sin θ : ℝ) : ℂ) := by
    intro θ
    unfold dfbSegre dfbEntangledState
    simp only [and_self, ↓reduceIte, zero_ne_one, and_false, one_ne_zero, false_and, mul_zero,
      sub_zero, Complex.ofReal_mul]
  have hHalfSin : ∀ θ : ℝ, |Real.cos θ * Real.sin θ| = |Real.sin (2 * θ)| / 2 := by
    intro θ
    have h2 : Real.sin (2 * θ) = 2 * (Real.cos θ * Real.sin θ) := by
      rw [Real.sin_two_mul]
      ring
    rw [h2, abs_mul 2, abs_of_pos (by norm_num : (0 : ℝ) < 2)]
    ring
  refine ⟨?_, fun θ => ⟨hSegreEq θ, hHalfSin θ⟩, ?_, ?_, ?_,
    ⟨dfb_hdynSub_herm, dfb_hdynSub_cube, dfb_phaseDiag_unitary.1, dfb_phaseDiag_unitary.2,
      dfb_dynHopGate_eq_conj_dynExpGate⟩⟩
  · intro θ
    have hCosConj : (starRingEnd ℂ) (Complex.cos (θ : ℂ)) = Complex.cos (θ : ℂ) := by
      rw [← Complex.ofReal_cos, Complex.conj_ofReal]
    have hSinConj : (starRingEnd ℂ) (Complex.sin (θ : ℂ)) = Complex.sin (θ : ℂ) := by
      rw [← Complex.ofReal_sin, Complex.conj_ofReal]
    have hTrigComp : Complex.cos (θ : ℂ) * Complex.cos (θ : ℂ) +
        Complex.sin (θ : ℂ) * Complex.sin (θ : ℂ) = 1 := by
      rw [← Complex.ofReal_cos, ← Complex.ofReal_sin]
      exact hTrigC θ
    refine ⟨?_, ?_, ?_⟩
    · ext i j
      rw [Matrix.mul_apply, Fin.sum_univ_four]
      fin_cases i <;> fin_cases j <;>
        simp [dfbDynHopGate, Matrix.conjTranspose_apply, hCosConj, hSinConj]
      · exact hTrigComp
      · ring
      · ring
      · rw [add_comm]; exact hTrigComp
    · ext i j
      rw [Matrix.mul_apply, Fin.sum_univ_four]
      fin_cases i <;> fin_cases j <;>
        simp [dfbDynHopGate, Matrix.conjTranspose_apply, hCosConj, hSinConj]
      · exact hTrigComp
      · ring
      · ring
      · rw [add_comm]; exact hTrigComp
    · intro m l
      fin_cases m <;> fin_cases l <;>
        simp [Matrix.mulVec, dotProduct, dfbDynHopGate, dfbKet00, dfbEntangledState]
  · intro θ hSin2
    have hPos : 0 < |Real.cos θ * Real.sin θ| := by
      rw [hHalfSin θ]
      exact div_pos (abs_pos.mpr hSin2) (by norm_num)
    have hRealNe : Real.cos θ * Real.sin θ ≠ 0 := abs_pos.mp hPos
    have hSegNe : dfbSegre (dfbEntangledState θ) ≠ 0 := by
      rw [hSegreEq θ]
      intro hZ
      exact hRealNe (Complex.ofReal_eq_zero.mp hZ)
    refine ⟨hPos, hSegNe, ?_⟩
    intro φ χ hEq
    have hS := congrArg dfbSegre hEq
    rw [hSepSegre φ χ] at hS
    exact hSegNe hS
  · rw [Real.cos_pi_div_four, Real.sin_pi_div_four]
    have hEq : Real.sqrt 2 / 2 * (Real.sqrt 2 / 2) = Vibe.Base.LA.invSqrt2R * Vibe.Base.LA.invSqrt2R := by
      rw [Vibe.Base.LA.invSqrt2R_mul_self]
      have hSq : Real.sqrt 2 * Real.sqrt 2 = 2 := Real.mul_self_sqrt (by norm_num)
      linarith [show Real.sqrt 2 / 2 * (Real.sqrt 2 / 2) = (Real.sqrt 2 * Real.sqrt 2) / 4 by ring]
    rw [hEq, Vibe.Base.LA.invSqrt2R_mul_self, abs_of_pos (by norm_num)]
  · intro U_mat φ χ
    have hProd : dfbProductEvolve U_mat (dfbSeparable φ χ) = dfbSeparable (U_mat *ᵥ φ) χ := by
      funext m l
      unfold dfbProductEvolve dfbSeparable
      simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_two]
      ring
    refine ⟨hProd, ?_⟩
    rw [hProd]
    exact hSepSegre (U_mat *ᵥ φ) χ

/-! ## Section 6: Tier-C Epistemic Boundary (Bare-`U` Contact vs Finite QLM vs Continuum 3+1D QCD) -/

/-- Exact `SU(2)` spin-`j` (`twoJ = 2 j`) Casimir eigenvalue `C_2(twoJ) = twoJ (twoJ + 2) / 4`. -/
noncomputable def dfbSu2Casimir (twoJ : ℕ) : ℝ :=
  (twoJ : ℝ) * ((twoJ : ℝ) + 2) / 4

/-- Headline Theorem 6 (Sharp Epistemic Separation: 0-Link Bare-`U` Contact Composites vs
    Finite-Lattice Dynamical Quantum-Link Binding vs Continuum 3+1D Non-Perturbative QCD):
    1. **0-Link Bare-`U` Contact Composites (Bridged to `BareUMultiBodySpin1` & `CompositeTrion`):**
       Under the literal 8-layer bare-`U` Fock beat `Vibe.fockBeat χ`, every single-line odd-parity
       excitation has identically zero amplitude on every configuration emptying its line at ALL
       times `t : ℕ` (zero separated-line force), while the `M_meet` contact composite trion has
       unit modulus (`normSq = 49`), spatial decay `|r|^2 = 7/49 < 1`, and contact probability `6/7`.
    2. **Finite-Lattice Dynamical Quantum-Link Anchor:**
       Adding a dynamical link register restores exact local Gauss-law commutation
       (`[H_dyn, G_0] = 0`, `[H_dyn, G_1] = 0`), confining flux-tube binding below `2m + σ` and
       `2m` (`¬ (H_meson - 2m I).PosSemidef`) lifted strictly above the free `σ = 0` floor
       (`(H_meson - (2m - √2 t) I).PosDef`), and avoided-crossing string breaking
       (`Δ_sb = 2 |V_sb| > 0` at `r_sb = 2m / σ`).
    3. **Continuum 3+1D Non-Perturbative QCD Frontier (Tier C):**
       Bridged to `thm_bu_tier_c_spin1_and_bound_state_boundary`, NO finite-volume spectrum up to
       `R_max` can unconditionally certify an infinite-volume gap or rule out a gapless limit,
       fixed few-body `k_max` stays strictly below finite-density `ρ V` at large volume `V`, any
       finite lattice cutoff `L ≤ L_max` leaves lattice spacing `L_phys / L > a_target` whenever
       `a_target < L_phys / L_max`, and the unbounded `SU(2)`/`SU(3)` Casimir ladder exceeds EVERY
       finite quantum-link truncation ceiling `M`, cleanly demarcating continuum 3+1D QCD hadron
       spectroscopy as an open frontier. -/
-- [helper] Demoted from headline ledger: cross-module re-export bundle and elementary lattice-spacing monotonicity.
theorem thm_dfb_tier_c_bare_u_contact_vs_continuum_qcd :
    ((∀ (χ : ChiralInvariant) (l₀ : Fin 12) (τ : Sign) (r : Bool) (c₀ : HoneycombConfig),
        univLineToneRoleParity l₀ τ r c₀ = true →
        ∀ (t : ℕ) (c : HoneycombConfig),
          univLineToneRoleCount l₀ τ r c = 0 →
          iter (fockBeat χ) t (ket (R := NinthLoc6) c₀) c = NinthLoc6.zero) ∧
     Eis.normSq trionLam7 = 49 ∧
     Eis.normSq trionR7 = 7 ∧
     QPos.eq ⟨7 * 18, 3 * 49, by decide⟩ ⟨6, 7, by decide⟩) ∧
    ((∀ t : ℂ, dfbHDyn t * dfbGauss0 = dfbGauss0 * dfbHDyn t ∧
               dfbHDyn t * dfbGauss1 = dfbGauss1 * dfbHDyn t) ∧
     (∀ (m t σ : ℝ), 0 < t → 0 < σ →
       ¬ (dfbHMeson m t σ - (2 * m) • (1 : Matrix (Fin 3) (Fin 3) ℝ)).PosSemidef ∧
       (dfbHMeson m t σ - (2 * m - Real.sqrt 2 * t) • (1 : Matrix (Fin 3) (Fin 3) ℝ)).PosDef) ∧
     (∀ (E_str V_sb : ℝ), V_sb ≠ 0 →
       dfbSbEPlus E_str E_str V_sb - dfbSbEMinus E_str E_str V_sb = 2 * |V_sb|)) ∧
    ((∀ (R_max : ℕ) (Δ₀ : ℝ), 0 < Δ₀ →
        ∀ P : (ℕ → ℝ) → Prop,
          Vibe.BareUMultiBodySpin1.BuDependsOnlyUpTo R_max P →
          P (Vibe.BareUMultiBodySpin1.buGappedSpec Δ₀) →
          ¬ (∀ f : ℕ → ℝ, P f → ¬ Vibe.BareUMultiBodySpin1.BuGaplessLimit f)) ∧
     (∀ (k_max : ℕ) (ρ : ℝ), 0 < ρ →
        ∃ V₀ : ℕ, ∀ V : ℕ, V₀ ≤ V → (k_max : ℝ) < ρ * (V : ℝ)) ∧
     (∀ (L_max : ℕ) (L_phys a_target : ℝ),
        0 < L_max → 0 < L_phys → 0 < a_target → a_target < L_phys / (L_max : ℝ) →
        ∀ L : ℕ, 0 < L → L ≤ L_max → a_target < L_phys / (L : ℝ)) ∧
     (∀ M : ℝ, ∃ twoJ : ℕ, M < dfbSu2Casimir twoJ)) := by
  refine ⟨⟨Vibe.BareUMultiBodySpin1.thm_bu_line_parity_transverse_obstruction.2.2.2,
           thm_ct_trion_eigenvalue_and_ratio.1.1,
           thm_ct_trion_eigenvalue_and_ratio.2.1.1,
           thm_ct_trion_norm_contact_and_ipr.2.2.2.2.2.2.2.2.2.1⟩,
          ⟨fun t => ⟨(thm_dfb_fermion_car_and_covariant_gauss_commutation.2.2.2.1 t).1,
                     (thm_dfb_fermion_car_and_covariant_gauss_commutation.2.2.2.1 t).2.1⟩,
           fun m t σ ht hσ =>
             ⟨(thm_dfb_dynamical_meson_strict_binding_sylvester m t σ ht hσ).1.2.2.2.2.2,
              (thm_dfb_dynamical_meson_strict_binding_sylvester m t σ ht hσ).2.1.2⟩,
           fun E_str V_sb hV =>
             (thm_dfb_dynamical_string_breaking_threshold.2.2.1 E_str E_str V_sb hV).2.2.2.1⟩,
          ⟨fun R_max Δ₀ hΔ₀ =>
             (Vibe.BareUMultiBodySpin1.thm_bu_tier_c_spin1_and_bound_state_boundary.1 R_max Δ₀ hΔ₀).2.2.2,
           Vibe.BareUMultiBodySpin1.thm_bu_tier_c_spin1_and_bound_state_boundary.2.1,
           ?_, ?_⟩⟩
  · intro L_max L_phys a_target hLmaxPos hLphysPos _haPos haLt L hLPos hLLe
    have hLPosR : (0 : ℝ) < (L : ℝ) := Nat.cast_pos.mpr hLPos
    have hLmaxPosR : (0 : ℝ) < (L_max : ℝ) := Nat.cast_pos.mpr hLmaxPos
    have hLLeR : (L : ℝ) ≤ (L_max : ℝ) := Nat.cast_le.mpr hLLe
    have hDivLe : L_phys / (L_max : ℝ) ≤ L_phys / (L : ℝ) :=
      div_le_div_of_nonneg_left (le_of_lt hLphysPos) hLPosR hLLeR
    linarith
  · intro M
    rcases exists_nat_gt (4 * max M 0 + 1) with ⟨n, hn⟩
    refine ⟨n, ?_⟩
    unfold dfbSu2Casimir
    have hNGe0 : (0 : ℝ) ≤ (n : ℝ) := Nat.cast_nonneg n
    have hGe1 : (1 : ℝ) ≤ (n : ℝ) := by
      have h0 : (0 : ℝ) ≤ max M 0 := le_max_right M 0
      linarith
    have hProd : (n : ℝ) ≤ (n : ℝ) * ((n : ℝ) + 2) := by nlinarith
    have hMLe : M ≤ max M 0 := le_max_left M 0
    linarith

end DynamicalFermionGaugeBinding
end Vibe
