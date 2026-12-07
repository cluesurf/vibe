module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Basic.Complex.BigOperators
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.Base.LinearAlgebra
public import Vibe.Base.RealAnalysis

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Algebraic QFT, Modular Localization, Wigner Little Groups and Scattering Completeness

Scope: Discrete Haag-Kastler local net axioms (isotony, Einstein microcausality at propagation speed c = 1, and causal-diamond time-slice equivalence with a non-vacuous QCA witness) and finite-dimensional GNS representation theorem (positivity, complex Cauchy-Schwarz, left-ideal closure, *-representation, and cyclic vector). Finite-dimensional Tomita-Takesaki modular operator, antiunitary modular conjugation, polar decomposition, modular automorphism group, exact KMS periodicity, finite-dimensional full-rank bipartite cyclicity and separating equivalence (Reeh-Schlieder), and Type I finite-entropy ceiling versus continuum UV entropy divergence scaling. Wigner massive SO(3) and massless iso(2) Lorentz little groups with complete null-stabilizer characterization and free-field 3+1D spin-statistics algebraic obstructions for scalar and Dirac fields. Exact 2x2 Schwinger-Keldysh contour identity, Larkin-Ovchinnikov Keldysh rotation, bosonic KMS fluctuation-dissipation theorem, discrete Gross-Pitaevskii U(1) invariance, and exact Bogoliubov phonon dispersion IR/UV envelopes. Discrete weighted sequence Gelfand triple norm ordering, continuous dual pairing, plane-wave membership separation, and finite-dimensional scattering asymptotic completeness with unitary S-matrix and bound-state orthogonality.
Does not prove: Continuum interacting 3+1D Haag-Kastler or Wightman QFT construction, continuum Type III_1 von Neumann factor construction without a UV cutoff, derivation of local geometric Bisognano-Wichmann modular Hamiltonians for strongly interacting many-body states (where dynamical 6-qutrit clusters exhibit 81.67% 3-body nonlocal modular weight), continuum Haag-Ruelle scattering theory, or many-body thermalization on non-amenable hyperbolic balls.

Lean `4.35.0` + Mathlib `v4.35.0` formalization bridging `Vibe.Base.LinearAlgebra` and
`Vibe.Base.RealAnalysis` with five machine-checked headline theorems accompanying the standalone
deterministic verification suite `test/verify/algebraic-qft-modular-and-wigner.ts`.

Headline theorems:

1. `Vibe.AlgebraicQFTModularAndWigner.thm_aqft_haag_kastler_net_and_gns_construction`:
   Discrete Haag-Kastler local net `𝒪 ↦ 𝒜(𝒪)` on a causal graph with `c = 1` light-cone bound
   (isotony, Einstein microcausality across arbitrary spacelike times, exact causal-diamond
   time-slice equivalence `𝒜(D(Σ)) = 𝒜(Σ)`, and concrete 2-site `SWAP` QCA witness), paired with
   the general finite-dimensional GNS representation theorem for arbitrary PSD states `ρ = Wᴴ W`
   on `M_d(ℂ)`.
2. `Vibe.AlgebraicQFTModularAndWigner.thm_aqft_tomita_takesaki_kms_and_type_boundary`:
   Exact Tomita-Takesaki modular structure (`J² = I`, `J Δ J = Δ⁻¹`, `J Δ^{1/2} (A Ω_ρ) = Aᴴ Ω_ρ`),
   modular automorphism group `σ_t`, exact KMS periodicity `Tr(ρ A σ_{-i}(B)) = Tr(ρ B A)`,
   finite-dimensional full-rank bipartite cyclicity and separating equivalence, and Type I
   finite-entropy ceiling `S(p) ≤ log d` contrasted with continuum `ε → 0⁺` logarithmic and
   area-law UV entropy divergence scaling.
3. `Vibe.AlgebraicQFTModularAndWigner.thm_aqft_wigner_little_groups_and_spin_statistics`:
   Exact massive Lorentz little group `SO(3)` stabilizing `p_m = (m, 0, 0, 0)`, exact massless
   Lie-algebra little group `iso(2) = span{J_3, T_1, T_2}` stabilizing `p_0 = (E, 0, 0, E)` with
   complete stabilizer characterization, and free-field 3+1D spin-statistics obstructions (scalar
   commutator spacelike vanishing vs anticommutator microcausality violation, Dirac commutator
   unbounded-below spectrum vs anticommutator positive energy and `2 × 2` CAR realization).
4. `Vibe.AlgebraicQFTModularAndWigner.thm_aqft_schwinger_keldysh_and_gross_pitaevskii`:
   Exact `2 × 2` Schwinger-Keldysh contour identity `G^T + G^{T̄} = G^< + G^>`, Larkin-Ovchinnikov
   Keldysh rotation equivalence, exact bosonic KMS/FDT ratio `G^>(ω) / G^<(ω) = exp(β ω)`,
   discrete Gross-Pitaevskii `U(1)` invariance of `N` and `E`, and exact Bogoliubov phonon
   dispersion `ω_B(k)` with IR acoustic sound-speed bound `c_s = √(g n_0 / m)` and UV free-particle
   envelope `k² / (2 m) < ω_B(k) < k² / (2 m) + g n_0`.
5. `Vibe.AlgebraicQFTModularAndWigner.thm_aqft_gelfand_triple_and_asymptotic_completeness`:
   Discrete weighted sequence Gelfand triple `Φ_s ⊂ ℓ² ⊂ Φ_{-s}` norm ordering, continuous dual
   pairing bound, plane-wave separation (`‖e‖_{ℓ²}² = M` vs `‖e‖_{-1}² < 2`), and finite-dimensional
   scattering asymptotic completeness (`Ω_±` range equality, unitary `S = Ω_+ᴴ Ω_-`, orthogonal
   bound-state decomposition `ℋ = ℋ_scatt ⊕ ℋ_bd`, energy conservation `[S, H_0] = 0`, and
   concrete 2-channel + 1-bound-state witness).
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace AlgebraicQFTModularAndWigner

open scoped Matrix

/-! ## Section 1: Discrete Haag-Kastler Local Net and Finite-Dimensional GNS Construction -/

/-- Recursive discrete Heisenberg evolution `A ↦ (Uᴴ)^t A U^t` under a unitary step `U`. -/
def aqftHeis {d : ℕ} (U : Matrix (Fin d) (Fin d) ℂ) :
    ℕ → Matrix (Fin d) (Fin d) ℂ → Matrix (Fin d) (Fin d) ℂ
  | 0, A => A
  | t + 1, A => Uᴴ * aqftHeis U t A * U

/-- `*-subalgebra` generated by a predicate `G` of matrix generators in `M_d(ℂ)`. -/
inductive AqftSubalg {d : ℕ} (G : Matrix (Fin d) (Fin d) ℂ → Prop) :
    Matrix (Fin d) (Fin d) ℂ → Prop
  | gen {A : Matrix (Fin d) (Fin d) ℂ} : G A → AqftSubalg G A
  | zero : AqftSubalg G 0
  | one : AqftSubalg G 1
  | add {A B : Matrix (Fin d) (Fin d) ℂ} :
      AqftSubalg G A → AqftSubalg G B → AqftSubalg G (A + B)
  | smul (c : ℂ) {A : Matrix (Fin d) (Fin d) ℂ} :
      AqftSubalg G A → AqftSubalg G (c • A)
  | mul {A B : Matrix (Fin d) (Fin d) ℂ} :
      AqftSubalg G A → AqftSubalg G B → AqftSubalg G (A * B)
  | adj {A : Matrix (Fin d) (Fin d) ℂ} :
      AqftSubalg G A → AqftSubalg G Aᴴ

/-- Spatial `r`-hop causal ball around a spatial subset `S : Fin N → Prop`. -/
def aqftBall {N : ℕ} (dist : Fin N → Fin N → ℕ) (r : ℕ) (S : Fin N → Prop) : Fin N → Prop :=
  fun y => ∃ x : Fin N, S x ∧ dist x y ≤ r

/-- Causal domain of dependence `D(S)` of a `t = 0` spatial region `S` at speed `c = 1`. -/
def aqftDomainOfDep {N : ℕ} (dist : Fin N → Fin N → ℕ) (S : Fin N → Prop) :
    ℕ × Fin N → Prop :=
  fun e => ∀ y : Fin N, dist e.2 y ≤ e.1 → S y

/-- Spacelike separation of two spacetime regions at propagation speed `c = 1`. -/
def aqftSpacelikeSep {N : ℕ} (dist : Fin N → Fin N → ℕ)
    (O1 O2 : ℕ × Fin N → Prop) : Prop :=
  ∀ e1 e2 : ℕ × Fin N, O1 e1 → O2 e2 →
    Int.natAbs ((e1.1 : ℤ) - (e2.1 : ℤ)) < dist e1.2 e2.2

/-- Spatial algebra `Supp(S)` generated by single-site algebras on sites `x ∈ S`. -/
def aqftSpatialAlg {N d : ℕ} (siteOp : Fin N → Matrix (Fin d) (Fin d) ℂ → Prop)
    (S : Fin N → Prop) : Matrix (Fin d) (Fin d) ℂ → Prop :=
  AqftSubalg (fun A => ∃ x : Fin N, S x ∧ siteOp x A)

/-- Local Haag-Kastler net `𝒪 ↦ 𝒜(𝒪)` generated by Heisenberg-evolved single-site operators. -/
def aqftNetAlg {N d : ℕ} (U : Matrix (Fin d) (Fin d) ℂ)
    (siteOp : Fin N → Matrix (Fin d) (Fin d) ℂ → Prop)
    (O : ℕ × Fin N → Prop) : Matrix (Fin d) (Fin d) ℂ → Prop :=
  AqftSubalg (fun A => ∃ e : ℕ × Fin N, O e ∧ ∃ A0, siteOp e.2 A0 ∧ A = aqftHeis U e.1 A0)

/-- Metric axioms for a discrete causal spatial graph. -/
structure AqftCausalGraph (N : ℕ) where
  dist : Fin N → Fin N → ℕ
  dist_zero_iff : ∀ x y : Fin N, dist x y = 0 ↔ x = y
  dist_symm : ∀ x y : Fin N, dist x y = dist y x
  dist_tri : ∀ x y z : Fin N, dist x z ≤ dist x y + dist y z

/-- Discrete QCA locality axioms with propagation speed `c = 1`. -/
structure AqftLocalQCA (N d : ℕ) (G : AqftCausalGraph N) where
  U : Matrix (Fin d) (Fin d) ℂ
  unitary_left : Uᴴ * U = 1
  unitary_right : U * Uᴴ = 1
  siteOp : Fin N → Matrix (Fin d) (Fin d) ℂ → Prop
  siteOp_adj : ∀ x A, siteOp x A → siteOp x Aᴴ
  siteOp_comm : ∀ x y A B, x ≠ y → siteOp x A → siteOp y B → A * B = B * A
  one_hop_cone : ∀ x A, siteOp x A →
    aqftSpatialAlg siteOp (aqftBall G.dist 1 (fun y => y = x)) (Uᴴ * A * U)

/-- Concrete row index of the first qubit in `Fin 4`. -/
def aqftQubit0 (i : Fin 4) : Fin 2 :=
  if i.val < 2 then 0 else 1

/-- Concrete row index of the second qubit in `Fin 4`. -/
def aqftQubit1 (i : Fin 4) : Fin 2 :=
  if i.val % 2 = 0 then 0 else 1

/-- Concrete `2 × 2` Kronecker product embedded in `M_4(ℂ)`. -/
def aqftKron2 (A B : Matrix (Fin 2) (Fin 2) ℂ) : Matrix (Fin 4) (Fin 4) ℂ :=
  Matrix.of fun i j => A (aqftQubit0 i) (aqftQubit0 j) * B (aqftQubit1 i) (aqftQubit1 j)

/-- Concrete 2-qubit `SWAP` QCA unitary in `M_4(ℂ)`. -/
def aqftSwap4 : Matrix (Fin 4) (Fin 4) ℂ :=
  Matrix.of fun i j =>
    if (i.val = 0 ∧ j.val = 0) ∨ (i.val = 1 ∧ j.val = 2) ∨
       (i.val = 2 ∧ j.val = 1) ∨ (i.val = 3 ∧ j.val = 3) then 1 else 0

/-- Exact PSD GNS state `ω_W(A) = Tr((W Wᴴ) A)` on `M_d(ℂ)`. -/
noncomputable def aqftPsdState {d : ℕ} (W A : Matrix (Fin d) (Fin d) ℂ) : ℂ :=
  (W * Wᴴ * A).trace

/-- GNS sesquilinear inner product `⟨[A], [B]⟩_W = ω_W(Aᴴ B)`. -/
noncomputable def aqftPsdInner {d : ℕ} (W A B : Matrix (Fin d) (Fin d) ℂ) : ℂ :=
  aqftPsdState W (Aᴴ * B)

/-- GNS left-ideal null space `N_ω = { A : Re(ω_W(Aᴴ A)) = 0 }`. -/
def aqftPsdNull {d : ℕ} (W A : Matrix (Fin d) (Fin d) ℂ) : Prop :=
  (aqftPsdState W (Aᴴ * A)).re = 0

/-- GNS equivalence relation `A ~_ω B ↔ A - B ∈ N_ω`. -/
def aqftPsdEquiv {d : ℕ} (W A B : Matrix (Fin d) (Fin d) ℂ) : Prop :=
  aqftPsdNull W (A - B)

private theorem aqftSubalg_mono {d : ℕ} {G1 G2 : Matrix (Fin d) (Fin d) ℂ → Prop}
    (hSub : ∀ A, G1 A → G2 A) {A : Matrix (Fin d) (Fin d) ℂ}
    (hA : AqftSubalg G1 A) : AqftSubalg G2 A := by
  induction hA with
  | gen h => exact AqftSubalg.gen (hSub _ h)
  | zero => exact AqftSubalg.zero
  | one => exact AqftSubalg.one
  | add _ _ ih1 ih2 => exact AqftSubalg.add ih1 ih2
  | smul c _ ih => exact AqftSubalg.smul c ih
  | mul _ _ ih1 ih2 => exact AqftSubalg.mul ih1 ih2
  | adj _ ih => exact AqftSubalg.adj ih

private theorem aqftSubalg_bind {d : ℕ} {G1 G2 : Matrix (Fin d) (Fin d) ℂ → Prop}
    (hGen : ∀ A, G1 A → AqftSubalg G2 A) {A : Matrix (Fin d) (Fin d) ℂ}
    (hA : AqftSubalg G1 A) : AqftSubalg G2 A := by
  induction hA with
  | gen h => exact hGen _ h
  | zero => exact AqftSubalg.zero
  | one => exact AqftSubalg.one
  | add _ _ ih1 ih2 => exact AqftSubalg.add ih1 ih2
  | smul c _ ih => exact AqftSubalg.smul c ih
  | mul _ _ ih1 ih2 => exact AqftSubalg.mul ih1 ih2
  | adj _ ih => exact AqftSubalg.adj ih

private theorem aqftSubalg_comm_right {d : ℕ} {G : Matrix (Fin d) (Fin d) ℂ → Prop}
    {A : Matrix (Fin d) (Fin d) ℂ}
    (hG : ∀ B, G B → A * B = B * A)
    (hGAdj : ∀ B, G B → G Bᴴ)
    {B : Matrix (Fin d) (Fin d) ℂ} (hB : AqftSubalg G B) :
    A * B = B * A := by
  have hClosed : ∀ {X : Matrix (Fin d) (Fin d) ℂ}, AqftSubalg G X →
      A * X = X * A ∧ A * Xᴴ = Xᴴ * A := by
    intro X hX
    induction hX with
    | gen h => exact ⟨hG _ h, hG _ (hGAdj _ h)⟩
    | zero =>
      refine ⟨by simp only [Matrix.mul_zero, Matrix.zero_mul], ?_⟩
      have hz : (0 : Matrix (Fin d) (Fin d) ℂ)ᴴ = 0 := by
        ext i j; simp only [Matrix.conjTranspose_apply, Matrix.zero_apply, star_zero]
      rw [hz, Matrix.mul_zero, Matrix.zero_mul]
    | one =>
      refine ⟨by simp only [Matrix.mul_one, Matrix.one_mul], ?_⟩
      have ho : (1 : Matrix (Fin d) (Fin d) ℂ)ᴴ = 1 := by
        ext i j
        simp only [Matrix.conjTranspose_apply, Matrix.one_apply]
        by_cases hij : j = i
        · subst hij; simp only [↓reduceIte, star_one]
        · have hji : i ≠ j := fun h => hij h.symm
          simp only [hij, hji, ↓reduceIte, star_zero]
      rw [ho, Matrix.mul_one, Matrix.one_mul]
    | add _ _ ih1 ih2 =>
      refine ⟨?_, ?_⟩
      · rw [Matrix.mul_add, Matrix.add_mul, ih1.1, ih2.1]
      · have hAdd : ∀ P Q : Matrix (Fin d) (Fin d) ℂ, (P + Q)ᴴ = Pᴴ + Qᴴ := by
          intro P Q; ext i j
          simp only [Matrix.conjTranspose_apply, Matrix.add_apply, star_add]
        rw [hAdd, Matrix.mul_add, Matrix.add_mul, ih1.2, ih2.2]
    | smul c _ ih =>
      refine ⟨?_, ?_⟩
      · rw [Matrix.mul_smul, Matrix.smul_mul, ih.1]
      · have hSmul : ∀ (k : ℂ) (P : Matrix (Fin d) (Fin d) ℂ), (k • P)ᴴ = star k • Pᴴ := by
          intro k P; ext i j
          simp only [Matrix.conjTranspose_apply, Matrix.smul_apply, smul_eq_mul, star_mul']
        rw [hSmul, Matrix.mul_smul, Matrix.smul_mul, ih.2]
    | mul _ _ ih1 ih2 =>
      refine ⟨?_, ?_⟩
      · calc A * (_ * _) = (A * _) * _ := (Matrix.mul_assoc _ _ _).symm
          _ = (_ * A) * _ := by rw [ih1.1]
          _ = _ * (A * _) := Matrix.mul_assoc _ _ _
          _ = _ * (_ * A) := by rw [ih2.1]
          _ = (_ * _) * A := (Matrix.mul_assoc _ _ _).symm
      · rw [Matrix.conjTranspose_mul]
        calc A * (_ * _) = (A * _) * _ := (Matrix.mul_assoc _ _ _).symm
          _ = (_ * A) * _ := by rw [ih2.2]
          _ = _ * (A * _) := Matrix.mul_assoc _ _ _
          _ = _ * (_ * A) := by rw [ih1.2]
          _ = (_ * _) * A := (Matrix.mul_assoc _ _ _).symm
    | adj _ ih =>
      refine ⟨ih.2, ?_⟩
      have hHH : ∀ P : Matrix (Fin d) (Fin d) ℂ, Pᴴᴴ = P := by
        intro P; ext i j; simp only [Matrix.conjTranspose_apply, star_star]
      rw [hHH]
      exact ih.1
  exact (hClosed hB).1

private theorem aqftSubalg_comm_both {d : ℕ} {G1 G2 : Matrix (Fin d) (Fin d) ℂ → Prop}
    (h12 : ∀ A B, G1 A → G2 B → A * B = B * A)
    (h1Adj : ∀ A, G1 A → G1 Aᴴ)
    (h2Adj : ∀ B, G2 B → G2 Bᴴ)
    {A B : Matrix (Fin d) (Fin d) ℂ}
    (hA : AqftSubalg G1 A) (hB : AqftSubalg G2 B) : A * B = B * A := by
  have hRight : ∀ A0, G1 A0 → A0 * B = B * A0 :=
    fun A0 hA0 => aqftSubalg_comm_right (fun B0 hB0 => h12 A0 B0 hA0 hB0) h2Adj hB
  exact (aqftSubalg_comm_right (fun A0 hA0 => (hRight A0 hA0).symm) h1Adj hA).symm

private theorem aqftHeis_add {d : ℕ} (U : Matrix (Fin d) (Fin d) ℂ) (t : ℕ)
    (A B : Matrix (Fin d) (Fin d) ℂ) :
    aqftHeis U t (A + B) = aqftHeis U t A + aqftHeis U t B := by
  induction t with
  | zero => rfl
  | succ k ih =>
    simp only [aqftHeis, ih, Matrix.mul_add, Matrix.add_mul]

private theorem aqftHeis_zero {d : ℕ} (U : Matrix (Fin d) (Fin d) ℂ) (t : ℕ) :
    aqftHeis U t 0 = 0 := by
  induction t with
  | zero => rfl
  | succ k ih =>
    simp only [aqftHeis, ih, Matrix.mul_zero, Matrix.zero_mul]

private theorem aqftHeis_one {d : ℕ} (U : Matrix (Fin d) (Fin d) ℂ) (hUL : Uᴴ * U = 1) (t : ℕ) :
    aqftHeis U t 1 = 1 := by
  induction t with
  | zero => rfl
  | succ k ih =>
    simp only [aqftHeis, ih, Matrix.mul_one, hUL]

private theorem aqftHeis_smul {d : ℕ} (U : Matrix (Fin d) (Fin d) ℂ) (t : ℕ)
    (c : ℂ) (A : Matrix (Fin d) (Fin d) ℂ) :
    aqftHeis U t (c • A) = c • aqftHeis U t A := by
  induction t with
  | zero => rfl
  | succ k ih =>
    simp only [aqftHeis, ih, Matrix.mul_smul, Matrix.smul_mul]

private theorem aqftHeis_mul {d : ℕ} (U : Matrix (Fin d) (Fin d) ℂ) (hUR : U * Uᴴ = 1) (t : ℕ)
    (A B : Matrix (Fin d) (Fin d) ℂ) :
    aqftHeis U t (A * B) = aqftHeis U t A * aqftHeis U t B := by
  induction t with
  | zero => rfl
  | succ k ih =>
    simp only [aqftHeis, ih]
    calc Uᴴ * (aqftHeis U k A * aqftHeis U k B) * U
        = Uᴴ * (aqftHeis U k A * (1 * aqftHeis U k B)) * U := by rw [Matrix.one_mul]
      _ = Uᴴ * (aqftHeis U k A * ((U * Uᴴ) * aqftHeis U k B)) * U := by rw [hUR]
      _ = (Uᴴ * aqftHeis U k A * U) * (Uᴴ * aqftHeis U k B * U) := by
          simp only [Matrix.mul_assoc]

private theorem aqftHeis_adj {d : ℕ} (U : Matrix (Fin d) (Fin d) ℂ) (t : ℕ)
    (A : Matrix (Fin d) (Fin d) ℂ) :
    aqftHeis U t Aᴴ = (aqftHeis U t A)ᴴ := by
  induction t with
  | zero => rfl
  | succ k ih =>
    simp only [aqftHeis, ih, Matrix.conjTranspose_mul]
    have hUU : Uᴴᴴ = U := by
      ext i j; simp only [Matrix.conjTranspose_apply, star_star]
    rw [hUU, Matrix.mul_assoc]

private theorem aqftHeis_comp {d : ℕ} (U : Matrix (Fin d) (Fin d) ℂ) (t1 t2 : ℕ)
    (A : Matrix (Fin d) (Fin d) ℂ) :
    aqftHeis U (t1 + t2) A = aqftHeis U t1 (aqftHeis U t2 A) := by
  induction t1 with
  | zero => simp only [Nat.zero_add, aqftHeis]
  | succ k ih =>
    rw [Nat.succ_add]
    simp only [aqftHeis, ih]

private theorem aqftSpatialAlg_mono {N d : ℕ}
    {siteOp : Fin N → Matrix (Fin d) (Fin d) ℂ → Prop}
    {S1 S2 : Fin N → Prop} (hSub : ∀ x, S1 x → S2 x)
    {A : Matrix (Fin d) (Fin d) ℂ} (hA : aqftSpatialAlg siteOp S1 A) :
    aqftSpatialAlg siteOp S2 A :=
  aqftSubalg_mono (fun _ ⟨x, hx, hOp⟩ => ⟨x, hSub x hx, hOp⟩) hA

private theorem aqftHeis_one_step_cone {N d : ℕ} (G : AqftCausalGraph N)
    (Q : AqftLocalQCA N d G) {S : Fin N → Prop} {A : Matrix (Fin d) (Fin d) ℂ}
    (hA : aqftSpatialAlg Q.siteOp S A) :
    aqftSpatialAlg Q.siteOp (aqftBall G.dist 1 S) (Q.Uᴴ * A * Q.U) := by
  have hStep : ∀ X, aqftSpatialAlg Q.siteOp S X →
      aqftSpatialAlg Q.siteOp (aqftBall G.dist 1 S) (aqftHeis Q.U 1 X) := by
    intro X hX
    induction hX with
    | gen h =>
      rcases h with ⟨x, hx, hOp⟩
      have h1 := Q.one_hop_cone x _ hOp
      exact aqftSpatialAlg_mono
        (fun y ⟨z, hz, hdz⟩ => ⟨x, hx, by rw [← hz]; exact hdz⟩) h1
    | zero =>
      rw [aqftHeis_zero]; exact AqftSubalg.zero
    | one =>
      rw [aqftHeis_one Q.U Q.unitary_left 1]; exact AqftSubalg.one
    | add _ _ ih1 ih2 =>
      rw [aqftHeis_add]; exact AqftSubalg.add ih1 ih2
    | smul c _ ih =>
      rw [aqftHeis_smul]; exact AqftSubalg.smul c ih
    | mul _ _ ih1 ih2 =>
      rw [aqftHeis_mul Q.U Q.unitary_right 1]; exact AqftSubalg.mul ih1 ih2
    | adj _ ih =>
      rw [aqftHeis_adj]; exact AqftSubalg.adj ih
  exact hStep A hA

private theorem aqftHeis_t_step_cone {N d : ℕ} (G : AqftCausalGraph N)
    (Q : AqftLocalQCA N d G) (t : ℕ) {S : Fin N → Prop} {A : Matrix (Fin d) (Fin d) ℂ}
    (hA : aqftSpatialAlg Q.siteOp S A) :
    aqftSpatialAlg Q.siteOp (aqftBall G.dist t S) (aqftHeis Q.U t A) := by
  induction t with
  | zero =>
    simp only [aqftHeis]
    exact aqftSpatialAlg_mono
      (fun x hx => ⟨x, hx, by rw [(G.dist_zero_iff x x).mpr rfl]⟩) hA
  | succ k ih =>
    have hNext := aqftHeis_one_step_cone G Q ih
    refine aqftSpatialAlg_mono ?_ hNext
    intro z ⟨y, ⟨x, hx, hxy⟩, hyz⟩
    exact ⟨x, hx, Nat.le_trans (G.dist_tri x y z) (Nat.add_le_add hxy hyz)⟩

private theorem aqftSpatialAlg_comm_disjoint {N d : ℕ} (G : AqftCausalGraph N)
    (Q : AqftLocalQCA N d G) {S1 S2 : Fin N → Prop}
    (hDisj : ∀ x, S1 x → ¬ S2 x)
    {A B : Matrix (Fin d) (Fin d) ℂ}
    (hA : aqftSpatialAlg Q.siteOp S1 A) (hB : aqftSpatialAlg Q.siteOp S2 B) :
    A * B = B * A := by
  refine aqftSubalg_comm_both ?_ ?_ ?_ hA hB
  · intro A0 B0 ⟨x, hx, hAx⟩ ⟨y, hy, hBy⟩
    have hNe : x ≠ y := fun hxy => hDisj x hx (by rw [hxy]; exact hy)
    exact Q.siteOp_comm x y A0 B0 hNe hAx hBy
  · intro A0 ⟨x, hx, hAx⟩; exact ⟨x, hx, Q.siteOp_adj x A0 hAx⟩
  · intro B0 ⟨y, hy, hBy⟩; exact ⟨y, hy, Q.siteOp_adj y B0 hBy⟩

private theorem aqftNetAlg_microcausality {N d : ℕ} (G : AqftCausalGraph N)
    (Q : AqftLocalQCA N d G) {O1 O2 : ℕ × Fin N → Prop}
    (hSep : aqftSpacelikeSep G.dist O1 O2)
    {A B : Matrix (Fin d) (Fin d) ℂ}
    (hA : aqftNetAlg Q.U Q.siteOp O1 A) (hB : aqftNetAlg Q.U Q.siteOp O2 B) :
    A * B = B * A := by
  refine aqftSubalg_comm_both ?_ ?_ ?_ hA hB
  · rintro A1 B1 ⟨e1, he1, A0, hA0, rfl⟩ ⟨e2, he2, B0, hB0, rfl⟩
    have hDist := hSep e1 e2 he1 he2
    rcases Nat.le_total e1.1 e2.1 with hLe | hLe
    · set k : ℕ := e2.1 - e1.1
      have hkEq : e1.1 + k = e2.1 := Nat.add_sub_of_le hLe
      have hkLt : k < G.dist e1.2 e2.2 := by
        have hSub : (e1.1 : ℤ) - (e2.1 : ℤ) = -(k : ℤ) := by omega
        rw [hSub, Int.natAbs_neg, Int.natAbs_natCast] at hDist
        exact hDist
      have hB0Sp : aqftSpatialAlg Q.siteOp (fun y => y = e2.2) B0 :=
        AqftSubalg.gen ⟨e2.2, rfl, hB0⟩
      have hBk : aqftSpatialAlg Q.siteOp (aqftBall G.dist k (fun y => y = e2.2))
          (aqftHeis Q.U k B0) := aqftHeis_t_step_cone G Q k hB0Sp
      have hA0Sp : aqftSpatialAlg Q.siteOp (fun y => y = e1.2) A0 :=
        AqftSubalg.gen ⟨e1.2, rfl, hA0⟩
      have hDisj : ∀ x, x = e1.2 → ¬ aqftBall G.dist k (fun y => y = e2.2) x := by
        intro x hx ⟨z, hz, hzx⟩
        subst hx; subst hz
        rw [G.dist_symm] at hzx
        omega
      have hComm0 : A0 * aqftHeis Q.U k B0 = aqftHeis Q.U k B0 * A0 :=
        aqftSpatialAlg_comm_disjoint G Q hDisj hA0Sp hBk
      rw [← hkEq, aqftHeis_comp]
      rw [← aqftHeis_mul Q.U Q.unitary_right e1.1, hComm0,
        aqftHeis_mul Q.U Q.unitary_right e1.1]
    · set k : ℕ := e1.1 - e2.1
      have hkEq : e2.1 + k = e1.1 := Nat.add_sub_of_le hLe
      have hkLt : k < G.dist e1.2 e2.2 := by
        have hSub : (e1.1 : ℤ) - (e2.1 : ℤ) = (k : ℤ) := by omega
        rw [hSub, Int.natAbs_natCast] at hDist
        exact hDist
      have hA0Sp : aqftSpatialAlg Q.siteOp (fun y => y = e1.2) A0 :=
        AqftSubalg.gen ⟨e1.2, rfl, hA0⟩
      have hAk : aqftSpatialAlg Q.siteOp (aqftBall G.dist k (fun y => y = e1.2))
          (aqftHeis Q.U k A0) := aqftHeis_t_step_cone G Q k hA0Sp
      have hB0Sp : aqftSpatialAlg Q.siteOp (fun y => y = e2.2) B0 :=
        AqftSubalg.gen ⟨e2.2, rfl, hB0⟩
      have hDisj : ∀ x, aqftBall G.dist k (fun y => y = e1.2) x → x ≠ e2.2 := by
        intro x ⟨z, hz, hzx⟩ hxe2
        subst hz; subst hxe2
        omega
      have hComm0 : aqftHeis Q.U k A0 * B0 = B0 * aqftHeis Q.U k A0 :=
        aqftSpatialAlg_comm_disjoint G Q hDisj hAk hB0Sp
      rw [← hkEq, aqftHeis_comp]
      rw [← aqftHeis_mul Q.U Q.unitary_right e2.1, hComm0,
        aqftHeis_mul Q.U Q.unitary_right e2.1]
  · rintro A1 ⟨e1, he1, A0, hA0, rfl⟩
    exact ⟨e1, he1, A0ᴴ, Q.siteOp_adj e1.2 A0 hA0, (aqftHeis_adj Q.U e1.1 A0).symm⟩
  · rintro B1 ⟨e2, he2, B0, hB0, rfl⟩
    exact ⟨e2, he2, B0ᴴ, Q.siteOp_adj e2.2 B0 hB0, (aqftHeis_adj Q.U e2.1 B0).symm⟩

private theorem aqftNetAlg_timeslice {N d : ℕ} (G : AqftCausalGraph N)
    (Q : AqftLocalQCA N d G) (S : Fin N → Prop) (A : Matrix (Fin d) (Fin d) ℂ) :
    aqftNetAlg Q.U Q.siteOp (aqftDomainOfDep G.dist S) A ↔
    aqftNetAlg Q.U Q.siteOp (fun e => e.1 = 0 ∧ S e.2) A := by
  have hEqSpatial : ∀ X, aqftNetAlg Q.U Q.siteOp (fun e => e.1 = 0 ∧ S e.2) X ↔
      aqftSpatialAlg Q.siteOp S X := by
    intro X
    constructor
    · intro hX
      refine aqftSubalg_bind ?_ hX
      rintro Y ⟨e, ⟨he0, hS⟩, A0, hA0, rfl⟩
      rw [he0]
      exact AqftSubalg.gen ⟨e.2, hS, hA0⟩
    · intro hX
      refine aqftSubalg_bind ?_ hX
      intro Y ⟨x, hx, hA0⟩
      exact AqftSubalg.gen ⟨(0, x), ⟨rfl, hx⟩, Y, hA0, rfl⟩
  rw [hEqSpatial]
  constructor
  · intro hA
    refine aqftSubalg_bind ?_ hA
    rintro Y ⟨e, heDom, A0, hA0, rfl⟩
    have h0 : aqftSpatialAlg Q.siteOp (fun y => y = e.2) A0 :=
      AqftSubalg.gen ⟨e.2, rfl, hA0⟩
    have hCone := aqftHeis_t_step_cone G Q e.1 h0
    refine aqftSpatialAlg_mono ?_ hCone
    intro y ⟨z, hz, hzy⟩
    subst hz
    exact heDom y hzy
  · intro hA
    refine aqftSubalg_bind ?_ hA
    intro Y ⟨x, hx, hA0⟩
    refine AqftSubalg.gen ⟨(0, x), ?_, Y, hA0, rfl⟩
    intro y hxy
    have hEq : x = y := (G.dist_zero_iff x y).mp (Nat.eq_zero_of_le_zero hxy)
    rw [← hEq]
    exact hx

/-- Concrete 2-site causal graph witness with unit separation between distinct sites. -/
def aqftSwapGraph : AqftCausalGraph 2 where
  dist x y := if x = y then 0 else 1
  dist_zero_iff x y := by
    by_cases h : x = y
    · simp only [h, ↓reduceIte]
    · simp only [h, ↓reduceIte, one_ne_zero]
  dist_symm x y := by
    by_cases h : x = y
    · subst h; simp only [↓reduceIte]
    · have h2 : y ≠ x := fun hyx => h hyx.symm
      simp only [h, h2, ↓reduceIte]
  dist_tri x y z := by
    fin_cases x <;> fin_cases y <;> fin_cases z <;> decide

private def aqftSwapSiteOp (x : Fin 2) (A : Matrix (Fin 4) (Fin 4) ℂ) : Prop :=
  if x = 0 then ∃ M : Matrix (Fin 2) (Fin 2) ℂ, A = aqftKron2 M 1
  else ∃ N : Matrix (Fin 2) (Fin 2) ℂ, A = aqftKron2 1 N

private theorem aqftSwapQCA_exists : Nonempty (AqftLocalQCA 2 4 aqftSwapGraph) := by
  have hSwapAdj : aqftSwap4ᴴ = aqftSwap4 := by
    ext i j
    fin_cases i <;> fin_cases j <;> simp [aqftSwap4]
  have hSwapSq : aqftSwap4 * aqftSwap4 = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Matrix.mul_apply, Fin.sum_univ_four, aqftSwap4]
  refine ⟨{
    U := aqftSwap4
    unitary_left := by rw [hSwapAdj]; exact hSwapSq
    unitary_right := by rw [hSwapAdj]; exact hSwapSq
    siteOp := aqftSwapSiteOp
    siteOp_adj := by
      intro x A hA
      fin_cases x
      · simp only [aqftSwapSiteOp] at hA ⊢
        rcases hA with ⟨M, rfl⟩
        refine ⟨Mᴴ, ?_⟩
        ext i j
        fin_cases i <;> fin_cases j <;>
          simp [aqftKron2, aqftQubit0, aqftQubit1, Matrix.conjTranspose_apply, Matrix.one_apply]
      · simp only [aqftSwapSiteOp] at hA ⊢
        rcases hA with ⟨N, rfl⟩
        refine ⟨Nᴴ, ?_⟩
        ext i j
        fin_cases i <;> fin_cases j <;>
          simp [aqftKron2, aqftQubit0, aqftQubit1, Matrix.conjTranspose_apply, Matrix.one_apply]
    siteOp_comm := by
      intro x y A B hNe hA hB
      fin_cases x <;> fin_cases y
      · exact absurd rfl hNe
      · simp only [aqftSwapSiteOp] at hA
        simp only [aqftSwapSiteOp] at hB
        rcases hA with ⟨M, rfl⟩
        rcases hB with ⟨N, rfl⟩
        ext i j
        fin_cases i <;> fin_cases j <;>
          simp [Matrix.mul_apply, Fin.sum_univ_four, aqftKron2, aqftQubit0, aqftQubit1,
            Matrix.one_apply] <;> ring
      · simp only [aqftSwapSiteOp] at hA
        simp only [aqftSwapSiteOp] at hB
        rcases hA with ⟨N, rfl⟩
        rcases hB with ⟨M, rfl⟩
        ext i j
        fin_cases i <;> fin_cases j <;>
          simp [Matrix.mul_apply, Fin.sum_univ_four, aqftKron2, aqftQubit0, aqftQubit1,
            Matrix.one_apply] <;> ring
      · exact absurd rfl hNe
    one_hop_cone := by
      intro x A hA
      rw [hSwapAdj]
      fin_cases x
      · simp only [aqftSwapSiteOp] at hA
        rcases hA with ⟨M, rfl⟩
        have hConj : aqftSwap4 * aqftKron2 M 1 * aqftSwap4 = aqftKron2 1 M := by
          ext i j
          fin_cases i <;> fin_cases j <;>
            simp [Matrix.mul_apply, Fin.sum_univ_four, aqftSwap4, aqftKron2, aqftQubit0,
              aqftQubit1, Matrix.one_apply]
        rw [hConj]
        refine AqftSubalg.gen ⟨1, ⟨0, rfl, by simp [aqftSwapGraph]⟩, ?_⟩
        simp only [aqftSwapSiteOp, Fin.reduceEq, ↓reduceIte]
        exact ⟨M, rfl⟩
      · simp only [aqftSwapSiteOp] at hA
        rcases hA with ⟨N, rfl⟩
        have hConj : aqftSwap4 * aqftKron2 1 N * aqftSwap4 = aqftKron2 N 1 := by
          ext i j
          fin_cases i <;> fin_cases j <;>
            simp [Matrix.mul_apply, Fin.sum_univ_four, aqftSwap4, aqftKron2, aqftQubit0,
              aqftQubit1, Matrix.one_apply]
        rw [hConj]
        refine AqftSubalg.gen ⟨0, ⟨1, rfl, by simp [aqftSwapGraph]⟩, ?_⟩
        simp only [aqftSwapSiteOp, ↓reduceIte]
        exact ⟨N, rfl⟩
  }⟩

private theorem aqft_normSq_sub_identity (p1 q1 p2 q2 : ℂ) :
    Complex.normSq (p1 * q2 - p2 * q1) =
      Complex.normSq p1 * Complex.normSq q2 +
      Complex.normSq p2 * Complex.normSq q1 -
      2 * ((star p1 * q1) * star (star p2 * q2)).re := by
  simp only [Complex.normSq_apply, Complex.star_def, Complex.sub_re, Complex.sub_im,
    Complex.mul_re, Complex.mul_im, Complex.conj_re, Complex.conj_im]
  ring

private theorem aqft_complex_cauchy_schwarz {ι : Type*} [Fintype ι] (u v : ι → ℂ) :
    Complex.normSq (∑ k : ι, star (u k) * v k) ≤
      (∑ k : ι, Complex.normSq (u k)) * (∑ k : ι, Complex.normSq (v k)) := by
  have hNonneg : 0 ≤ ∑ a : ι, ∑ b : ι, Complex.normSq (u a * v b - u b * v a) :=
    Finset.sum_nonneg fun a _ => Finset.sum_nonneg fun b _ => Complex.normSq_nonneg _
  have hSumRe : Complex.normSq (∑ k : ι, star (u k) * v k) =
      ∑ a : ι, ∑ b : ι, ((star (u a) * v a) * star (star (u b) * v b)).re := by
    have hZ : ∀ z : ℂ, (Complex.normSq z : ℂ) = z * star z := by
      intro z
      rw [Complex.star_def, mul_comm, ← Complex.normSq_eq_conj_mul_self]
    have hRe := congrArg Complex.re (hZ (∑ k : ι, star (u k) * v k))
    rw [Complex.ofReal_re] at hRe
    rw [hRe]
    rw [star_sum, Finset.sum_mul]
    simp_rw [Finset.mul_sum]
    rw [Complex.re_sum]
    refine Finset.sum_congr rfl fun a _ => ?_
    rw [Complex.re_sum]
  have hExpand :
      (∑ a : ι, ∑ b : ι, Complex.normSq (u a * v b - u b * v a)) =
      2 * ((∑ k : ι, Complex.normSq (u k)) * (∑ k : ι, Complex.normSq (v k))) -
      2 * Complex.normSq (∑ k : ι, star (u k) * v k) := by
    simp_rw [aqft_normSq_sub_identity, Finset.sum_sub_distrib, Finset.sum_add_distrib]
    have hT1 : (∑ a : ι, ∑ b : ι, Complex.normSq (u a) * Complex.normSq (v b)) =
        (∑ a : ι, Complex.normSq (u a)) * (∑ b : ι, Complex.normSq (v b)) := by
      rw [Finset.sum_mul]
      refine Finset.sum_congr rfl fun a _ => (Finset.mul_sum _ _ _).symm
    have hT2 : (∑ a : ι, ∑ b : ι, Complex.normSq (u b) * Complex.normSq (v a)) =
        (∑ b : ι, Complex.normSq (u b)) * (∑ a : ι, Complex.normSq (v a)) := by
      rw [Finset.sum_comm, Finset.sum_mul]
      refine Finset.sum_congr rfl fun b _ => (Finset.mul_sum _ _ _).symm
    have hT3 : (∑ a : ι, ∑ b : ι, 2 * ((star (u a) * v a) * star (star (u b) * v b)).re) =
        2 * Complex.normSq (∑ k : ι, star (u k) * v k) := by
      simp_rw [← Finset.mul_sum]
      rw [hSumRe]
    rw [hT1, hT2, hT3]
    ring
  linarith

private theorem aqftPsdInner_eq_sum {d : ℕ} (W A B : Matrix (Fin d) (Fin d) ℂ) :
    aqftPsdInner W A B =
      ∑ p : Fin d × Fin d, star ((A * W) p.1 p.2) * (B * W) p.1 p.2 := by
  unfold aqftPsdInner aqftPsdState
  have hTr : (W * Wᴴ * (Aᴴ * B)).trace = ((A * W)ᴴ * (B * W)).trace := by
    calc (W * Wᴴ * (Aᴴ * B)).trace
        = (W * (Wᴴ * (Aᴴ * B))).trace := by rw [Matrix.mul_assoc]
      _ = ((Wᴴ * (Aᴴ * B)) * W).trace := Matrix.trace_mul_comm _ _
      _ = ((Wᴴ * Aᴴ) * (B * W)).trace := by simp only [Matrix.mul_assoc]
      _ = ((A * W)ᴴ * (B * W)).trace := by rw [Matrix.conjTranspose_mul]
  rw [hTr]
  unfold Matrix.trace Matrix.diag
  calc ∑ j : Fin d, ((A * W)ᴴ * (B * W)) j j
      = ∑ j : Fin d, ∑ i : Fin d, star ((A * W) i j) * (B * W) i j := by
          refine Finset.sum_congr rfl fun j _ => ?_
          rw [Matrix.mul_apply]
          refine Finset.sum_congr rfl fun i _ => ?_
          rw [Matrix.conjTranspose_apply]
    _ = ∑ i : Fin d, ∑ j : Fin d, star ((A * W) i j) * (B * W) i j := Finset.sum_comm
    _ = ∑ p : Fin d × Fin d, star ((A * W) p.1 p.2) * (B * W) p.1 p.2 := by
          rw [Fintype.sum_prod_type]

private theorem aqftPsdState_self_eq_frob {d : ℕ} (W A : Matrix (Fin d) (Fin d) ℂ) :
    aqftPsdState W (Aᴴ * A) = (Vibe.Base.LA.frobSqC (A * W) : ℂ) := by
  change aqftPsdInner W A A = (Vibe.Base.LA.frobSqC (A * W) : ℂ)
  rw [aqftPsdInner_eq_sum]
  unfold Vibe.Base.LA.frobSqC
  rw [Fintype.sum_prod_type, Complex.ofReal_sum]
  refine Finset.sum_congr rfl fun i _ => ?_
  rw [Complex.ofReal_sum]
  refine Finset.sum_congr rfl fun j _ => ?_
  rw [Complex.star_def, ← Complex.normSq_eq_conj_mul_self, Complex.normSq_apply]
  congr 1
  ring

private theorem aqftPsdNull_iff_mul_zero {d : ℕ} (W A : Matrix (Fin d) (Fin d) ℂ) :
    aqftPsdNull W A ↔ A * W = 0 := by
  unfold aqftPsdNull
  rw [aqftPsdState_self_eq_frob, Complex.ofReal_re]
  exact Vibe.Base.LA.frobSqC_eq_zero_iff (A * W)

/-- Headline Theorem 1 (Discrete Haag-Kastler Net and Finite-Dimensional GNS Construction):
    Proves (1) exact Haag-Kastler isotony, Einstein microcausality at propagation speed `c = 1`
    across arbitrary spacelike-separated times, and exact causal-diamond time-slice equivalence
    `𝒜(D(Σ)) = 𝒜(Σ)` for every causal QCA, with a concrete non-vacuous 2-site `SWAP` QCA witness,
    and (2) the full finite-dimensional GNS representation theorem for every positive state
    `ω_W(A) = Tr((W Wᴴ) A)` on `M_d(ℂ)`: exact positivity, complex Cauchy-Schwarz, left-ideal
    closure `N_ω = { A : A W = 0 }`, well-defined `*-representation` `π_ω(A)[B] = [A B]`, and
    cyclic vector `Ω_ω = [1]` reproducing `⟨Ω_ω, π_ω(A) Ω_ω⟩ = ω_W(A)`. -/
theorem thm_aqft_haag_kastler_net_and_gns_construction :
    (∀ {N d : ℕ} (G : AqftCausalGraph N) (Q : AqftLocalQCA N d G),
      (∀ O1 O2 : ℕ × Fin N → Prop, (∀ e, O1 e → O2 e) →
        ∀ A, aqftNetAlg Q.U Q.siteOp O1 A → aqftNetAlg Q.U Q.siteOp O2 A) ∧
      (∀ O1 O2 : ℕ × Fin N → Prop, aqftSpacelikeSep G.dist O1 O2 →
        ∀ A B, aqftNetAlg Q.U Q.siteOp O1 A → aqftNetAlg Q.U Q.siteOp O2 B →
          A * B = B * A) ∧
      (∀ S : Fin N → Prop, ∀ A,
        aqftNetAlg Q.U Q.siteOp (aqftDomainOfDep G.dist S) A ↔
        aqftNetAlg Q.U Q.siteOp (fun e => e.1 = 0 ∧ S e.2) A)) ∧
    Nonempty (AqftLocalQCA 2 4 aqftSwapGraph) ∧
    (∀ {d : ℕ} (W : Matrix (Fin d) (Fin d) ℂ),
      (∀ A, 0 ≤ (aqftPsdState W (Aᴴ * A)).re ∧ (aqftPsdState W (Aᴴ * A)).im = 0) ∧
      (∀ A B, Complex.normSq (aqftPsdState W (Aᴴ * B)) ≤
        (aqftPsdState W (Aᴴ * A)).re * (aqftPsdState W (Bᴴ * B)).re) ∧
      (∀ (A : Matrix (Fin d) (Fin d) ℂ) B, aqftPsdNull W B → aqftPsdNull W (A * B)) ∧
      (∀ (A : Matrix (Fin d) (Fin d) ℂ) B1 B2,
        aqftPsdEquiv W B1 B2 → aqftPsdEquiv W (A * B1) (A * B2)) ∧
      (∀ (A B C : Matrix (Fin d) (Fin d) ℂ),
        aqftPsdInner W (A * B) C = aqftPsdInner W B (Aᴴ * C)) ∧
      (∀ (A : Matrix (Fin d) (Fin d) ℂ),
        aqftPsdInner W 1 (A * 1) = aqftPsdState W A)) := by
  refine ⟨?_, aqftSwapQCA_exists, ?_⟩
  · intro N d G Q
    refine ⟨?_, ?_, ?_⟩
    · intro O1 O2 hSub A hA
      exact aqftSubalg_mono
        (fun _ ⟨e, he, A0, hA0, hEq⟩ => ⟨e, hSub e he, A0, hA0, hEq⟩) hA
    · intro O1 O2 hSep A B hA hB
      exact aqftNetAlg_microcausality G Q hSep hA hB
    · intro S A
      exact aqftNetAlg_timeslice G Q S A
  · intro d W
    refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
    · intro A
      rw [aqftPsdState_self_eq_frob, Complex.ofReal_re, Complex.ofReal_im]
      exact ⟨Vibe.Base.LA.frobSqC_nonneg (A * W), rfl⟩
    · intro A B
      change Complex.normSq (aqftPsdInner W A B) ≤ _
      rw [aqftPsdInner_eq_sum, aqftPsdState_self_eq_frob, aqftPsdState_self_eq_frob,
        Complex.ofReal_re, Complex.ofReal_re]
      have hCS := aqft_complex_cauchy_schwarz
        (fun p : Fin d × Fin d => (A * W) p.1 p.2)
        (fun p : Fin d × Fin d => (B * W) p.1 p.2)
      have hFrob : ∀ X : Matrix (Fin d) (Fin d) ℂ,
          (∑ p : Fin d × Fin d, Complex.normSq (X p.1 p.2)) = Vibe.Base.LA.frobSqC X := by
        intro X
        unfold Vibe.Base.LA.frobSqC
        rw [Fintype.sum_prod_type]
        refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
        rw [Complex.normSq_apply]; ring
      rw [hFrob (A * W), hFrob (B * W)] at hCS
      exact hCS
    · intro A B hB
      rw [aqftPsdNull_iff_mul_zero] at hB ⊢
      rw [Matrix.mul_assoc, hB, Matrix.mul_zero]
    · intro A B1 B2 hEq
      unfold aqftPsdEquiv at hEq ⊢
      rw [aqftPsdNull_iff_mul_zero] at hEq ⊢
      have hSub : (A * B1 - A * B2) * W = A * ((B1 - B2) * W) := by
        rw [← Matrix.mul_sub, Matrix.mul_assoc]
      rw [hSub, hEq, Matrix.mul_zero]
    · intro A B C
      unfold aqftPsdInner aqftPsdState
      rw [Matrix.conjTranspose_mul, Matrix.mul_assoc Bᴴ Aᴴ C]
    · intro A
      unfold aqftPsdInner aqftPsdState
      have hOneH : (1 : Matrix (Fin d) (Fin d) ℂ)ᴴ = 1 := by
        ext i j
        simp only [Matrix.conjTranspose_apply, Matrix.one_apply]
        by_cases hij : j = i
        · subst hij; simp only [↓reduceIte, star_one]
        · have hji : i ≠ j := fun h => hij h.symm
          simp only [hij, hji, ↓reduceIte, star_zero]
      rw [hOneH, Matrix.one_mul, Matrix.mul_one]

/-! ## Section 2: Tomita-Takesaki Modular Theory, KMS Periodicity, Reeh-Schlieder and Type Boundary -/

/-- Diagonal density matrix `ρ = diag(p_1, ..., p_d)` in `M_d(ℂ)`. -/
def aqftDiagRho {d : ℕ} (p : Fin d → ℝ) : Matrix (Fin d) (Fin d) ℂ :=
  Matrix.of fun i j => if i = j then (p i : ℂ) else 0

/-- GNS purification vector `Ω_ρ = diag(√p_1, ..., √p_d)` representing `∑ √p_i |i⟩ ⊗ |i⟩`. -/
noncomputable def aqftDiagSqrt {d : ℕ} (p : Fin d → ℝ) : Matrix (Fin d) (Fin d) ℂ :=
  Matrix.of fun i j => if i = j then (Real.sqrt (p i) : ℂ) else 0

/-- Tomita-Takesaki modular operator `Δ(Ψ)_{ij} = (p_i / p_j) Ψ_{ij}` (`Δ = ρ ⊗ ρ⁻¹`). -/
noncomputable def aqftModDelta {d : ℕ} (p : Fin d → ℝ) (Ψ : Matrix (Fin d) (Fin d) ℂ) :
    Matrix (Fin d) (Fin d) ℂ :=
  Matrix.of fun i j => ((p i / p j : ℝ) : ℂ) * Ψ i j

/-- Inverse modular operator `Δ⁻¹(Ψ)_{ij} = (p_j / p_i) Ψ_{ij}`. -/
noncomputable def aqftModDeltaInv {d : ℕ} (p : Fin d → ℝ) (Ψ : Matrix (Fin d) (Fin d) ℂ) :
    Matrix (Fin d) (Fin d) ℂ :=
  Matrix.of fun i j => ((p j / p i : ℝ) : ℂ) * Ψ i j

/-- Positive square-root modular operator `Δ^{1/2}(Ψ)_{ij} = (√p_i / √p_j) Ψ_{ij}`. -/
noncomputable def aqftModDeltaHalf {d : ℕ} (p : Fin d → ℝ) (Ψ : Matrix (Fin d) (Fin d) ℂ) :
    Matrix (Fin d) (Fin d) ℂ :=
  Matrix.of fun i j => ((Real.sqrt (p i) / Real.sqrt (p j) : ℝ) : ℂ) * Ψ i j

/-- Antiunitary Tomita-Takesaki modular conjugation `J(Ψ) = Ψᴴ` (`|i⟩ ⊗ |j⟩ ↦ |j⟩ ⊗ |i⟩`). -/
def aqftModJ {d : ℕ} (Ψ : Matrix (Fin d) (Fin d) ℂ) : Matrix (Fin d) (Fin d) ℂ :=
  Ψᴴ

/-- Modular automorphism group `σ_t(A) = ρ^{i t} A ρ^{-i t}`. -/
noncomputable def aqftModFlow {d : ℕ} (p : Fin d → ℝ) (t : ℝ)
    (A : Matrix (Fin d) (Fin d) ℂ) : Matrix (Fin d) (Fin d) ℂ :=
  Matrix.of fun i j =>
    Vibe.Base.RealAnalysis.phaseC (t * (Real.log (p i) - Real.log (p j))) * A i j

/-- Analytically continued modular automorphism `σ_{-i}(B) = ρ B ρ⁻¹`. -/
noncomputable def aqftModFlowNegI {d : ℕ} (p : Fin d → ℝ)
    (B : Matrix (Fin d) (Fin d) ℂ) : Matrix (Fin d) (Fin d) ℂ :=
  Matrix.of fun i j => ((p i / p j : ℝ) : ℂ) * B i j

/-- Finite-dimensional von Neumann entropy `S(p) = - ∑_i p_i log p_i` of a Type I state. -/
noncomputable def aqftEntropy {d : ℕ} (p : Fin d → ℝ) : ℝ :=
  - ∑ i : Fin d, p i * Real.log (p i)

private theorem aqft_mul_diagSqrt_apply {d : ℕ} (p : Fin d → ℝ)
    (A : Matrix (Fin d) (Fin d) ℂ) (i j : Fin d) :
    (A * aqftDiagSqrt p) i j = A i j * (Real.sqrt (p j) : ℂ) := by
  rw [Matrix.mul_apply]
  have hSingle : ∀ k : Fin d,
      A i k * aqftDiagSqrt p k j = if k = j then A i j * (Real.sqrt (p j) : ℂ) else 0 := by
    intro k
    unfold aqftDiagSqrt
    simp only [Matrix.of_apply]
    by_cases hkj : k = j
    · subst hkj; simp only [↓reduceIte]
    · simp only [hkj, ↓reduceIte, mul_zero]
  simp_rw [hSingle]
  simp only [Finset.sum_ite_eq', Finset.mem_univ, ↓reduceIte]

private theorem aqft_diagRho_mul_apply {d : ℕ} (p : Fin d → ℝ)
    (A : Matrix (Fin d) (Fin d) ℂ) (i j : Fin d) :
    (aqftDiagRho p * A) i j = (p i : ℂ) * A i j := by
  rw [Matrix.mul_apply]
  have hSingle : ∀ k : Fin d,
      aqftDiagRho p i k * A k j = if k = i then (p i : ℂ) * A i j else 0 := by
    intro k
    unfold aqftDiagRho
    simp only [Matrix.of_apply]
    by_cases hki : k = i
    · subst hki; simp only [↓reduceIte]
    · have hik : i ≠ k := fun h => hki h.symm
      simp only [hki, hik, ↓reduceIte, zero_mul]
  simp_rw [hSingle]
  simp only [Finset.sum_ite_eq', Finset.mem_univ, ↓reduceIte]

/-- Headline Theorem 2 (Tomita-Takesaki Modular Theory, KMS Periodicity, Bipartite Cyclicity and UV Entropy Divergence):
    For any finite-dimensional full-rank density spectrum `p : Fin d → ℝ` (`p_i > 0`, `∑ p_i = 1`),
    proves exact Tomita-Takesaki modular identities (`J² = I`, `J Δ J = Δ⁻¹`, `Δ Δ⁻¹ = I`,
    Tomita polar decomposition `J Δ^{1/2} (A Ω_ρ) = Aᴴ Ω_ρ`), exact `*-automorphism` group laws
    for `σ_t(A) = ρ^{i t} A ρ^{-i t}`, exact KMS periodicity `Tr(ρ A σ_{-i}(B)) = Tr(ρ B A)`,
    finite-dimensional full-rank bipartite cyclicity and separating equivalence
    (cyclicity ↔ separating ↔ full rank `∀ i, p_i > 0`), and the Type I finite-entropy ceiling
    `S(p) ≤ log d` contrasted with unbounded continuum UV entropy divergence scaling in both
    1+1D logarithmic `(c / 3) log(L / ε)` and 3+1D area-law `α A / ε²` scaling as `ε → 0⁺`. -/
theorem thm_aqft_tomita_takesaki_kms_and_type_boundary :
    (∀ {d : ℕ} (p : Fin d → ℝ), (∀ i, 0 < p i) →
      (∀ Ψ : Matrix (Fin d) (Fin d) ℂ, aqftModJ (aqftModJ Ψ) = Ψ) ∧
      (∀ Ψ, aqftModJ (aqftModDelta p (aqftModJ Ψ)) = aqftModDeltaInv p Ψ) ∧
      (∀ Ψ, aqftModDelta p (aqftModDeltaInv p Ψ) = Ψ) ∧
      (∀ A, aqftModJ (aqftModDeltaHalf p (A * aqftDiagSqrt p)) = Aᴴ * aqftDiagSqrt p) ∧
      (∀ A, aqftModFlow p 0 A = A) ∧
      (∀ s t A, aqftModFlow p (s + t) A = aqftModFlow p s (aqftModFlow p t A)) ∧
      (∀ t A B, aqftModFlow p t (A * B) = aqftModFlow p t A * aqftModFlow p t B) ∧
      (∀ t A, aqftModFlow p t Aᴴ = (aqftModFlow p t A)ᴴ) ∧
      (∀ A B, (aqftDiagRho p * A * aqftModFlowNegI p B).trace =
        (aqftDiagRho p * B * A).trace)) ∧
    (∀ {d : ℕ} (p : Fin d → ℝ), (∀ i, 0 ≤ p i) →
      ((∀ Ψ : Matrix (Fin d) (Fin d) ℂ, ∃ A : Matrix (Fin d) (Fin d) ℂ,
          A * aqftDiagSqrt p = Ψ) ↔ (∀ i : Fin d, 0 < p i)) ∧
      ((∀ A : Matrix (Fin d) (Fin d) ℂ,
          A * aqftDiagSqrt p = 0 → A = 0) ↔ (∀ i : Fin d, 0 < p i))) ∧
    (∀ {d : ℕ}, 0 < d → ∀ (p : Fin d → ℝ),
      (∀ i, 0 < p i) → (∑ i : Fin d, p i) = 1 →
      aqftEntropy p ≤ Real.log (d : ℝ)) ∧
    (∀ c L α A : ℝ, 0 < c → 0 < L → 0 < α → 0 < A →
      ∀ M : ℝ, ∃ ε : ℝ, 0 < ε ∧ ε < L ∧
        ∀ ε' : ℝ, 0 < ε' → ε' ≤ ε →
          M < (c / 3) * Real.log (L / ε') ∧ M < α * A / ε' ^ 2) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro d p hp
    refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
    · intro Ψ; ext i j
      simp only [aqftModJ, Matrix.conjTranspose_apply, star_star]
    · intro Ψ; ext i j
      simp only [aqftModJ, aqftModDelta, aqftModDeltaInv, Matrix.conjTranspose_apply,
        Matrix.of_apply, star_mul', star_star]
      rw [Complex.star_def, Complex.conj_ofReal]
    · intro Ψ; ext i j
      simp only [aqftModDelta, aqftModDeltaInv, Matrix.of_apply]
      have hpi : p i ≠ 0 := ne_of_gt (hp i)
      have hpj : p j ≠ 0 := ne_of_gt (hp j)
      have hOne : ((p i / p j : ℝ) : ℂ) * ((p j / p i : ℝ) : ℂ) = 1 := by
        rw [← Complex.ofReal_mul]
        have hr : (p i / p j) * (p j / p i) = 1 := by field_simp [hpi, hpj]
        rw [hr, Complex.ofReal_one]
      rw [← mul_assoc, hOne, one_mul]
    · intro A; ext i j
      simp only [aqftModJ, aqftModDeltaHalf, Matrix.conjTranspose_apply, Matrix.of_apply,
        aqft_mul_diagSqrt_apply]
      have hSqrtPos : 0 < Real.sqrt (p i) := Real.sqrt_pos.mpr (hp i)
      have hSqrtNe : (Real.sqrt (p i) : ℂ) ≠ 0 :=
        Complex.ofReal_ne_zero.mpr (ne_of_gt hSqrtPos)
      have hCancel : ((Real.sqrt (p j) / Real.sqrt (p i) : ℝ) : ℂ) *
          (A j i * (Real.sqrt (p i) : ℂ)) = (Real.sqrt (p j) : ℂ) * A j i := by
        rw [Complex.ofReal_div]
        field_simp [hSqrtNe]
      rw [hCancel, star_mul', Complex.star_def, Complex.conj_ofReal]
      ring
    · intro A; ext i j
      simp only [aqftModFlow, Matrix.of_apply, zero_mul,
        Vibe.Base.RealAnalysis.phaseC_zero, one_mul]
    · intro s t A; ext i j
      simp only [aqftModFlow, Matrix.of_apply, ← mul_assoc, Vibe.Base.RealAnalysis.phaseC_mul]
      congr 2
      ring
    · intro t A B; ext i k
      simp only [aqftModFlow, Matrix.of_apply, Matrix.mul_apply, Finset.mul_sum]
      refine Finset.sum_congr rfl fun j _ => ?_
      have hPh : Vibe.Base.RealAnalysis.phaseC (t * (Real.log (p i) - Real.log (p k))) =
          Vibe.Base.RealAnalysis.phaseC (t * (Real.log (p i) - Real.log (p j))) *
          Vibe.Base.RealAnalysis.phaseC (t * (Real.log (p j) - Real.log (p k))) := by
        rw [Vibe.Base.RealAnalysis.phaseC_mul]
        congr 1
        ring
      rw [hPh]
      ring
    · intro t A; ext i j
      simp only [aqftModFlow, Matrix.conjTranspose_apply, Matrix.of_apply, star_mul']
      have hConj : star (Vibe.Base.RealAnalysis.phaseC (t * (Real.log (p j) - Real.log (p i)))) =
          Vibe.Base.RealAnalysis.phaseC (t * (Real.log (p i) - Real.log (p j))) := by
        rw [Complex.star_def, Vibe.Base.RealAnalysis.phaseC_conj]
        congr 1
        ring
      rw [hConj]
    · intro A B
      unfold Matrix.trace Matrix.diag
      calc ∑ i : Fin d, (aqftDiagRho p * A * aqftModFlowNegI p B) i i
          = ∑ i : Fin d, ∑ j : Fin d,
              (p i : ℂ) * A i j * (((p j / p i : ℝ) : ℂ) * B j i) := by
              refine Finset.sum_congr rfl fun i _ => ?_
              rw [Matrix.mul_apply]
              refine Finset.sum_congr rfl fun j _ => ?_
              rw [aqft_diagRho_mul_apply]
              simp only [aqftModFlowNegI, Matrix.of_apply]
        _ = ∑ i : Fin d, ∑ j : Fin d, (p j : ℂ) * B j i * A i j := by
              refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
              have hpi : (p i : ℂ) ≠ 0 := Complex.ofReal_ne_zero.mpr (ne_of_gt (hp i))
              rw [Complex.ofReal_div]
              field_simp [hpi]
        _ = ∑ j : Fin d, ∑ i : Fin d, (p j : ℂ) * B j i * A i j := Finset.sum_comm
        _ = ∑ j : Fin d, (aqftDiagRho p * B * A) j j := by
              refine Finset.sum_congr rfl fun j _ => ?_
              rw [Matrix.mul_apply]
              refine Finset.sum_congr rfl fun i _ => ?_
              rw [aqft_diagRho_mul_apply]
  · intro d p hp0
    refine ⟨?_, ?_⟩
    · constructor
      · intro hCyc k
        by_contra hNotPos
        have hk0 : p k = 0 := le_antisymm (not_lt.mp hNotPos) (hp0 k)
        let E : Matrix (Fin d) (Fin d) ℂ := Matrix.of fun i j => if i = k ∧ j = k then 1 else 0
        obtain ⟨A, hA⟩ := hCyc E
        have hEntry := congrFun (congrFun hA k) k
        rw [aqft_mul_diagSqrt_apply, hk0, Real.sqrt_zero, Complex.ofReal_zero, mul_zero] at hEntry
        simp only [E, Matrix.of_apply, and_self, ↓reduceIte] at hEntry
        exact zero_ne_one hEntry
      · intro hPos Ψ
        refine ⟨Matrix.of fun i j => Ψ i j / (Real.sqrt (p j) : ℂ), ?_⟩
        ext i j
        rw [aqft_mul_diagSqrt_apply]
        simp only [Matrix.of_apply]
        have hNe : (Real.sqrt (p j) : ℂ) ≠ 0 :=
          Complex.ofReal_ne_zero.mpr (ne_of_gt (Real.sqrt_pos.mpr (hPos j)))
        exact div_mul_cancel₀ (Ψ i j) hNe
    · constructor
      · intro hSep k
        by_contra hNotPos
        have hk0 : p k = 0 := le_antisymm (not_lt.mp hNotPos) (hp0 k)
        let E : Matrix (Fin d) (Fin d) ℂ := Matrix.of fun i j => if i = k ∧ j = k then 1 else 0
        have hZero : E * aqftDiagSqrt p = 0 := by
          ext i j
          rw [aqft_mul_diagSqrt_apply, Matrix.zero_apply]
          simp only [E, Matrix.of_apply]
          by_cases hj : j = k
          · subst hj; rw [hk0, Real.sqrt_zero, Complex.ofReal_zero, mul_zero]
          · simp only [hj, and_false, ↓reduceIte, zero_mul]
        have hE0 := hSep E hZero
        have hEntry := congrFun (congrFun hE0 k) k
        simp only [E, Matrix.of_apply, Matrix.zero_apply, and_self, ↓reduceIte] at hEntry
        exact one_ne_zero hEntry
      · intro hPos A hZero
        ext i j
        have hEntry := congrFun (congrFun hZero i) j
        rw [aqft_mul_diagSqrt_apply, Matrix.zero_apply] at hEntry
        have hNe : (Real.sqrt (p j) : ℂ) ≠ 0 :=
          Complex.ofReal_ne_zero.mpr (ne_of_gt (Real.sqrt_pos.mpr (hPos j)))
        exact (mul_eq_zero.mp hEntry).resolve_right hNe
  · intro d hd p hp hSum
    have hdPos : (0 : ℝ) < (d : ℝ) := by exact_mod_cast hd
    have hTerm : ∀ i : Fin d,
        p i * Real.log (1 / ((d : ℝ) * p i)) ≤ 1 / (d : ℝ) - p i := by
      intro i
      have hArgPos : 0 < 1 / ((d : ℝ) * p i) := div_pos one_pos (mul_pos hdPos (hp i))
      have hLog := Real.log_le_sub_one_of_pos hArgPos
      have hMul := mul_le_mul_of_nonneg_left hLog (le_of_lt (hp i))
      have hAlg : p i * (1 / ((d : ℝ) * p i) - 1) = 1 / (d : ℝ) - p i := by
        have hpi : p i ≠ 0 := ne_of_gt (hp i)
        have hdn : (d : ℝ) ≠ 0 := ne_of_gt hdPos
        field_simp [hpi, hdn]
      linarith
    have hSumLe : (∑ i : Fin d, p i * Real.log (1 / ((d : ℝ) * p i))) ≤
        ∑ i : Fin d, (1 / (d : ℝ) - p i) :=
      Finset.sum_le_sum fun i _ => hTerm i
    have hRhs : (∑ i : Fin d, (1 / (d : ℝ) - p i)) = 0 := by
      rw [Finset.sum_sub_distrib, Finset.sum_const, Finset.card_univ, Fintype.card_fin,
        nsmul_eq_mul, hSum]
      have hdn : (d : ℝ) ≠ 0 := ne_of_gt hdPos
      field_simp [hdn]
      ring
    have hLhs : (∑ i : Fin d, p i * Real.log (1 / ((d : ℝ) * p i))) =
        aqftEntropy p - Real.log (d : ℝ) := by
      have hPoint : ∀ i : Fin d,
          p i * Real.log (1 / ((d : ℝ) * p i)) =
            -(p i * Real.log (p i)) - p i * Real.log (d : ℝ) := by
        intro i
        have hdpNe : (d : ℝ) * p i ≠ 0 := ne_of_gt (mul_pos hdPos (hp i))
        rw [Real.log_div one_ne_zero hdpNe, Real.log_one,
          Real.log_mul (ne_of_gt hdPos) (ne_of_gt (hp i))]
        ring
      simp_rw [hPoint, Finset.sum_sub_distrib, ← Finset.sum_mul, hSum, one_mul,
        Finset.sum_neg_distrib]
      unfold aqftEntropy
      rfl
    linarith
  · intro c L α A hc hL hα hA M
    set M0 : ℝ := max M 1
    have hM0Pos : 0 < M0 := lt_of_lt_of_le zero_lt_one (le_max_right M 1)
    have hMLeM0 : M ≤ M0 := le_max_left M 1
    set ε1 : ℝ := L / (2 * Real.exp (3 * M0 / c))
    set ε2 : ℝ := Real.sqrt (α * A / (2 * M0))
    set ε : ℝ := min (L / 2) (min ε1 ε2)
    have hε1Pos : 0 < ε1 := by positivity
    have hε2Pos : 0 < ε2 := Real.sqrt_pos.mpr (by positivity)
    have hεPos : 0 < ε := lt_min (by positivity) (lt_min hε1Pos hε2Pos)
    have hεLtL : ε < L := lt_of_le_of_lt (min_le_left _ _) (by linarith)
    refine ⟨ε, hεPos, hεLtL, ?_⟩
    intro ε' hε'Pos hε'Le
    have hε'Le1 : ε' ≤ ε1 := le_trans hε'Le (le_trans (min_le_right _ _) (min_le_left _ _))
    have hε'Le2 : ε' ≤ ε2 := le_trans hε'Le (le_trans (min_le_right _ _) (min_le_right _ _))
    constructor
    · have hDivGe : 2 * Real.exp (3 * M0 / c) ≤ L / ε' := by
        rw [le_div_iff₀ hε'Pos]
        have h1 : ε' * (2 * Real.exp (3 * M0 / c)) ≤ ε1 * (2 * Real.exp (3 * M0 / c)) :=
          mul_le_mul_of_nonneg_right hε'Le1 (by positivity)
        have h2 : ε1 * (2 * Real.exp (3 * M0 / c)) = L := by
          unfold ε1
          have hNe : 2 * Real.exp (3 * M0 / c) ≠ 0 := by positivity
          exact div_mul_cancel₀ L hNe
        linarith
      have hDivGt : Real.exp (3 * M0 / c) < L / ε' := by
        have hPosE : 0 < Real.exp (3 * M0 / c) := Real.exp_pos _
        linarith
      have hLogGt : 3 * M0 / c < Real.log (L / ε') := by
        have h := Vibe.Base.RealAnalysis.log_lt_log_of_pos (Real.exp_pos _) hDivGt
        rwa [Real.log_exp] at h
      have hMul : (c / 3) * (3 * M0 / c) < (c / 3) * Real.log (L / ε') :=
        mul_lt_mul_of_pos_left hLogGt (by positivity)
      have hSimp : (c / 3) * (3 * M0 / c) = M0 := by
        have hcNe : c ≠ 0 := ne_of_gt hc
        field_simp [hcNe]
      linarith
    · have hSqLe : ε' ^ 2 ≤ α * A / (2 * M0) := by
        have h1 : ε' ^ 2 ≤ ε2 ^ 2 := by nlinarith
        have h2 : ε2 ^ 2 = α * A / (2 * M0) := Real.sq_sqrt (by positivity)
        linarith
      have hMul : 2 * M0 * ε' ^ 2 ≤ α * A := by
        have h := mul_le_mul_of_nonneg_left hSqLe (by positivity : 0 ≤ 2 * M0)
        have hCancel : 2 * M0 * (α * A / (2 * M0)) = α * A := by
          have hNe : 2 * M0 ≠ 0 := by positivity
          field_simp [hNe]
        linarith
      have hGt : M0 * ε' ^ 2 < α * A := by
        have hPosSq : 0 < M0 * ε' ^ 2 := by positivity
        linarith
      have hDiv : M0 < α * A / ε' ^ 2 := (lt_div_iff₀ (sq_pos_of_pos hε'Pos)).mpr hGt
      linarith

/-! ## Section 3: Wigner Little Groups `SO(3)` / `iso(2)` and 3+1D Spin-Statistics Obstructions -/

/-- Minkowski metric `η = diag(1, -1, -1, -1)` over `ℝ`. -/
def aqftEta : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j => if i = j then (if i = 0 then 1 else -1) else 0

/-- Real matrix-vector product `(M v)_i = ∑_j M_{ij} v_j`. -/
def aqftMatVecR {a b : ℕ} (M : Matrix (Fin a) (Fin b) ℝ) (v : Fin b → ℝ) : Fin a → ℝ :=
  fun i => ∑ j : Fin b, M i j * v j

/-- Massive rest-frame 4-momentum `p_m = (m, 0, 0, 0)`. -/
def aqftRestP (m : ℝ) : Fin 4 → ℝ :=
  fun μ => if μ = 0 then m else 0

/-- Massless null 4-momentum `p_0 = (E, 0, 0, E)` along the `+z` axis. -/
def aqftNullP (E : ℝ) : Fin 4 → ℝ :=
  fun μ => if μ = 0 ∨ μ = 3 then E else 0

/-- Spatial `3 × 3` block of a `4 × 4` Lorentz matrix `Λ`. -/
def aqftSpatialBlock (Λ : Matrix (Fin 4) (Fin 4) ℝ) : Matrix (Fin 3) (Fin 3) ℝ :=
  Matrix.of fun i j => Λ i.succ j.succ

/-- Matrix commutator `[A, B] = A * B - B * A`. -/
def aqftComm {n : ℕ} (A B : Matrix (Fin n) (Fin n) ℝ) : Matrix (Fin n) (Fin n) ℝ :=
  A * B - B * A

def aqftEtaZ (i j : Fin 4) : ℤ :=
  if i = j then (if i = 0 then 1 else -1) else 0

def aqftJ1Z (i j : Fin 4) : ℤ :=
  if i = 3 ∧ j = 2 then 1 else if i = 2 ∧ j = 3 then -1 else 0

def aqftJ2Z (i j : Fin 4) : ℤ :=
  if i = 1 ∧ j = 3 then 1 else if i = 3 ∧ j = 1 then -1 else 0

def aqftJ3Z (i j : Fin 4) : ℤ :=
  if i = 2 ∧ j = 1 then 1 else if i = 1 ∧ j = 2 then -1 else 0

def aqftK1Z (i j : Fin 4) : ℤ :=
  if (i = 0 ∧ j = 1) ∨ (i = 1 ∧ j = 0) then -1 else 0

def aqftK2Z (i j : Fin 4) : ℤ :=
  if (i = 0 ∧ j = 2) ∨ (i = 2 ∧ j = 0) then -1 else 0

def aqftK3Z (i j : Fin 4) : ℤ :=
  if (i = 0 ∧ j = 3) ∨ (i = 3 ∧ j = 0) then -1 else 0

private def aqftCommZ (A B : Fin 4 → Fin 4 → ℤ) (i j : Fin 4) : ℤ :=
  (∑ k : Fin 4, A i k * B k j) - (∑ k : Fin 4, B i k * A k j)

private def aqftLorentzSkewZ (A : Fin 4 → Fin 4 → ℤ) (i j : Fin 4) : ℤ :=
  (∑ k : Fin 4, A k i * aqftEtaZ k j) + (∑ k : Fin 4, aqftEtaZ i k * A k j)

/-- Rotation generator `J_1` in `so(3,1)`. -/
def aqftJ1 : Matrix (Fin 4) (Fin 4) ℝ := Matrix.of fun i j => (aqftJ1Z i j : ℝ)

/-- Rotation generator `J_2` in `so(3,1)`. -/
def aqftJ2 : Matrix (Fin 4) (Fin 4) ℝ := Matrix.of fun i j => (aqftJ2Z i j : ℝ)

/-- Rotation generator `J_3` in `so(3,1)`. -/
def aqftJ3 : Matrix (Fin 4) (Fin 4) ℝ := Matrix.of fun i j => (aqftJ3Z i j : ℝ)

/-- Boost generator `K_1` in `so(3,1)`. -/
def aqftK1 : Matrix (Fin 4) (Fin 4) ℝ := Matrix.of fun i j => (aqftK1Z i j : ℝ)

/-- Boost generator `K_2` in `so(3,1)`. -/
def aqftK2 : Matrix (Fin 4) (Fin 4) ℝ := Matrix.of fun i j => (aqftK2Z i j : ℝ)

/-- Boost generator `K_3` in `so(3,1)`. -/
def aqftK3 : Matrix (Fin 4) (Fin 4) ℝ := Matrix.of fun i j => (aqftK3Z i j : ℝ)

/-- Massless Wigner `ISO(2)` translation generator `T_1 = K_1 + J_2`. -/
def aqftT1 : Matrix (Fin 4) (Fin 4) ℝ := aqftK1 + aqftJ2

/-- Massless Wigner `ISO(2)` translation generator `T_2 = K_2 - J_1`. -/
def aqftT2 : Matrix (Fin 4) (Fin 4) ℝ := aqftK2 - aqftJ1

/-- Equal-time spacelike commutator kernel for a spin-0 scalar field. -/
noncomputable def aqftScalarComm {ι : Type*} (S : Finset ι) (ω kr : ι → ℝ) : ℂ :=
  ∑ k ∈ S, (Vibe.Base.RealAnalysis.phaseC (kr k) - Vibe.Base.RealAnalysis.phaseC (-(kr k))) /
    ((2 * ω k : ℝ) : ℂ)

/-- Equal-time spacelike anticommutator kernel for a spin-0 scalar field. -/
noncomputable def aqftScalarAnti {ι : Type*} (S : Finset ι) (ω kr : ι → ℝ) : ℂ :=
  ∑ k ∈ S, (Vibe.Base.RealAnalysis.phaseC (kr k) + Vibe.Base.RealAnalysis.phaseC (-(kr k))) /
    ((2 * ω k : ℝ) : ℂ)

/-- Free Dirac mode energy under bosonic commutators (`H_comm = ω (n_b - n_d)`). -/
def aqftDiracEnergyComm (ω : ℝ) (nb nd : ℕ) : ℝ :=
  ω * ((nb : ℝ) - (nd : ℝ))

/-- Normal-ordered free Dirac mode energy under fermionic anticommutators (`H_anti = ω (n_b + n_d)`). -/
def aqftDiracEnergyAnti (ω : ℝ) (nb nd : ℕ) : ℝ :=
  ω * ((nb : ℝ) + (nd : ℝ))

/-- Concrete `2 × 2` fermionic annihilation matrix `c` obeying CAR `{c, cᴴ} = I₂`, `c² = 0`. -/
def aqftCarC : Matrix (Fin 2) (Fin 2) ℂ :=
  Matrix.of fun i j => if i = 0 ∧ j = 1 then 1 else 0

private theorem aqft_iso2_int_identities :
    (∀ i j : Fin 4, aqftLorentzSkewZ aqftJ1Z i j = 0) ∧
    (∀ i j : Fin 4, aqftLorentzSkewZ aqftJ2Z i j = 0) ∧
    (∀ i j : Fin 4, aqftLorentzSkewZ aqftJ3Z i j = 0) ∧
    (∀ i j : Fin 4, aqftLorentzSkewZ aqftK1Z i j = 0) ∧
    (∀ i j : Fin 4, aqftLorentzSkewZ aqftK2Z i j = 0) ∧
    (∀ i j : Fin 4, aqftLorentzSkewZ aqftK3Z i j = 0) ∧
    (∀ i j : Fin 4,
      aqftCommZ (fun a b => aqftK1Z a b + aqftJ2Z a b)
        (fun a b => aqftK2Z a b - aqftJ1Z a b) i j = 0) ∧
    (∀ i j : Fin 4,
      aqftCommZ aqftJ3Z (fun a b => aqftK1Z a b + aqftJ2Z a b) i j =
        aqftK2Z i j - aqftJ1Z i j) ∧
    (∀ i j : Fin 4,
      aqftCommZ aqftJ3Z (fun a b => aqftK2Z a b - aqftJ1Z a b) i j =
        -(aqftK1Z i j + aqftJ2Z i j)) := by
  decide

private theorem aqft_skew_of_int (A : Matrix (Fin 4) (Fin 4) ℝ) (AZ : Fin 4 → Fin 4 → ℤ)
    (hA : ∀ i j, A i j = (AZ i j : ℝ))
    (hZ : ∀ i j, aqftLorentzSkewZ AZ i j = 0) :
    Aᵀ * aqftEta + aqftEta * A = 0 := by
  ext i j
  simp only [Matrix.add_apply, Matrix.mul_apply, Matrix.transpose_apply, Matrix.zero_apply,
    hA, aqftEta, Matrix.of_apply]
  have hEta : ∀ a b : Fin 4,
      (if a = b then (if a = 0 then (1 : ℝ) else -1) else 0) = (aqftEtaZ a b : ℝ) := by
    intro a b
    unfold aqftEtaZ
    split_ifs <;> norm_num
  simp_rw [hEta]
  have hz := congrArg (Int.cast : ℤ → ℝ) (hZ i j)
  simp only [aqftLorentzSkewZ, Int.cast_add, Int.cast_sum, Int.cast_mul, Int.cast_zero] at hz
  exact hz

private theorem aqft_comm_of_int (A B C : Matrix (Fin 4) (Fin 4) ℝ)
    (AZ BZ CZ : Fin 4 → Fin 4 → ℤ)
    (hA : ∀ i j, A i j = (AZ i j : ℝ))
    (hB : ∀ i j, B i j = (BZ i j : ℝ))
    (hC : ∀ i j, C i j = (CZ i j : ℝ))
    (hZ : ∀ i j, aqftCommZ AZ BZ i j = CZ i j) :
    aqftComm A B = C := by
  ext i j
  simp only [aqftComm, Matrix.sub_apply, Matrix.mul_apply, hA, hB, hC]
  have hz := congrArg (Int.cast : ℤ → ℝ) (hZ i j)
  simp only [aqftCommZ, Int.cast_sub, Int.cast_sum, Int.cast_mul] at hz
  exact hz

/-- Headline Theorem 3 (Wigner Little Groups `SO(3)` / `iso(2)` and 3+1D Spin-Statistics Obstructions):
    Proves (1) every Lorentz matrix `Λ` (`Λᵀ η Λ = η`) stabilizing `p_m = (m, 0, 0, 0)` (`m > 0`)
    has `Λ_{00} = 1`, `Λ_{i0} = Λ_{0i} = 0`, orthogonal spatial block `Rᵀ R = I₃`, and `det Λ = det R`
    (so proper orthochronous stabilizer = `SO(3)`). (2) The `so(3,1)` generators `J_3`,
    `T_1 = K_1 + J_2`, `T_2 = K_2 - J_1` annihilate `p_0 = (E, 0, 0, E)`, satisfy the exact `iso(2)`
    Lie algebra `[T_1, T_2] = 0`, `[J_3, T_1] = T_2`, `[J_3, T_2] = -T_1`, and span the complete
    `so(3,1)` stabilizer of `p_0`. (3) Exact free-field 3+1D spin-statistics obstructions:
    symmetric-momentum spin-0 scalar commutators vanish identically at equal-time spacelike
    separation while, under the IR hypothesis `∀ k ∈ S, cos(k · r) > 0` (`|k · r| < π/2`),
    anticommutators stay strictly positive (breaking microcausality), whereas Dirac bosonic
    commutators yield an unbounded-below Hamiltonian while fermionic anticommutators restore
    positive energy with an explicit `2 × 2` CAR matrix realization. -/
theorem thm_aqft_wigner_little_groups_and_spin_statistics :
    (∀ (m : ℝ) (Λ : Matrix (Fin 4) (Fin 4) ℝ), 0 < m →
      Λᵀ * aqftEta * Λ = aqftEta →
      aqftMatVecR Λ (aqftRestP m) = aqftRestP m →
      Λ 0 0 = 1 ∧
      (∀ i : Fin 3, Λ i.succ 0 = 0) ∧
      (∀ j : Fin 3, Λ 0 j.succ = 0) ∧
      (aqftSpatialBlock Λ)ᵀ * aqftSpatialBlock Λ = 1 ∧
      Λ.det = (aqftSpatialBlock Λ).det) ∧
    ((aqftJ1ᵀ * aqftEta + aqftEta * aqftJ1 = 0 ∧
      aqftJ2ᵀ * aqftEta + aqftEta * aqftJ2 = 0 ∧
      aqftJ3ᵀ * aqftEta + aqftEta * aqftJ3 = 0 ∧
      aqftK1ᵀ * aqftEta + aqftEta * aqftK1 = 0 ∧
      aqftK2ᵀ * aqftEta + aqftEta * aqftK2 = 0 ∧
      aqftK3ᵀ * aqftEta + aqftEta * aqftK3 = 0) ∧
     (∀ E : ℝ, aqftMatVecR aqftJ3 (aqftNullP E) = 0 ∧
      aqftMatVecR aqftT1 (aqftNullP E) = 0 ∧
      aqftMatVecR aqftT2 (aqftNullP E) = 0) ∧
     aqftComm aqftT1 aqftT2 = 0 ∧
     aqftComm aqftJ3 aqftT1 = aqftT2 ∧
     aqftComm aqftJ3 aqftT2 = -aqftT1 ∧
     (∀ E a1 a2 a3 b1 b2 b3 : ℝ, 0 < E →
       (aqftMatVecR (a1 • aqftJ1 + a2 • aqftJ2 + a3 • aqftJ3 +
           b1 • aqftK1 + b2 • aqftK2 + b3 • aqftK3) (aqftNullP E) = 0 ↔
         b3 = 0 ∧ a2 = b1 ∧ a1 = -b2))) ∧
    (∀ {ι : Type*} (S : Finset ι) (neg : ι → ι) (ω kr : ι → ℝ),
      (∀ k, neg (neg k) = k) →
      (∀ k ∈ S, neg k ∈ S) →
      (∀ k ∈ S, 0 < ω k) →
      (∀ k ∈ S, ω (neg k) = ω k) →
      (∀ k ∈ S, kr (neg k) = -(kr k)) →
      aqftScalarComm S ω kr = 0 ∧
      (aqftScalarAnti S ω kr).re = ∑ k ∈ S, Real.cos (kr k) / ω k ∧
      (S.Nonempty → (∀ k ∈ S, 0 < Real.cos (kr k)) →
        0 < (aqftScalarAnti S ω kr).re ∧ aqftScalarAnti S ω kr ≠ 0)) ∧
    ((∀ ω : ℝ, 0 < ω → ∀ B : ℝ, ∃ nd : ℕ, aqftDiracEnergyComm ω 0 nd < B) ∧
     (∀ ω : ℝ, 0 < ω → ∀ nb nd : ℕ,
       0 ≤ aqftDiracEnergyAnti ω nb nd ∧ aqftDiracEnergyAnti ω 0 0 = 0) ∧
     (aqftCarC * aqftCarC = 0 ∧
      aqftCarC * aqftCarCᴴ + aqftCarCᴴ * aqftCarC = 1 ∧
      -(aqftCarC * aqftCarCᴴ - 1) = aqftCarCᴴ * aqftCarC)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro m Λ hm hLor hStab
    have hmNe : m ≠ 0 := ne_of_gt hm
    have hVec : ∀ μ : Fin 4, Λ μ 0 * m = if μ = 0 then m else 0 := by
      intro μ
      have hμ := congrFun hStab μ
      simp only [aqftMatVecR, aqftRestP, Fin.sum_univ_four] at hμ
      simpa only [Fin.isValue, ↓reduceIte, Fin.reduceEq, mul_zero, add_zero] using hμ
    have h00 : Λ 0 0 = 1 := by
      have h0 := hVec 0
      simp only [↓reduceIte] at h0
      exact mul_right_cancel₀ hmNe (by linarith)
    have hi0 : ∀ i : Fin 3, Λ i.succ 0 = 0 := by
      intro i
      have hi := hVec i.succ
      have hNe : i.succ ≠ 0 := Fin.succ_ne_zero i
      simp only [hNe, ↓reduceIte] at hi
      exact (mul_eq_zero.mp hi).resolve_right hmNe
    have hExpand : ∀ a b : Fin 4,
        (Λᵀ * aqftEta * Λ) a b =
          Λ 0 a * Λ 0 b - Λ 1 a * Λ 1 b - Λ 2 a * Λ 2 b - Λ 3 a * Λ 3 b := by
      intro a b
      simp only [Matrix.mul_apply, Matrix.transpose_apply, aqftEta, Matrix.of_apply,
        Fin.sum_univ_four, ↓reduceIte, Fin.reduceEq, mul_zero, add_zero, zero_add]
      ring
    have h0j : ∀ j : Fin 3, Λ 0 j.succ = 0 := by
      intro j
      have hEntry := congrFun (congrFun hLor 0) j.succ
      rw [hExpand 0 j.succ] at hEntry
      have h1 : Λ 1 0 = 0 := hi0 0
      have h2 : Λ 2 0 = 0 := hi0 1
      have h3 : Λ 3 0 = 0 := hi0 2
      have hEta0 : aqftEta 0 j.succ = 0 := by
        simp only [aqftEta, Matrix.of_apply, (Fin.succ_ne_zero j).symm, ↓reduceIte]
      rw [h00, h1, h2, h3, hEta0] at hEntry
      linarith
    have hOrth : (aqftSpatialBlock Λ)ᵀ * aqftSpatialBlock Λ = 1 := by
      ext i j
      have hEntry := congrFun (congrFun hLor i.succ) j.succ
      rw [hExpand i.succ j.succ, h0j i, h0j j] at hEntry
      have hEtaIJ : aqftEta i.succ j.succ = if i = j then -1 else 0 := by
        simp only [aqftEta, Matrix.of_apply, Fin.succ_inj, Fin.succ_ne_zero, ↓reduceIte]
      rw [hEtaIJ] at hEntry
      simp only [Matrix.mul_apply, Matrix.transpose_apply, aqftSpatialBlock, Matrix.of_apply,
        Matrix.one_apply, Fin.sum_univ_three]
      change Λ 1 i.succ * Λ 1 j.succ + Λ 2 i.succ * Λ 2 j.succ + Λ 3 i.succ * Λ 3 j.succ =
        if i = j then 1 else 0
      split_ifs at hEntry ⊢ <;> linarith
    have hDet : Λ.det = (aqftSpatialBlock Λ).det := by
      rw [Vibe.Base.LA.det_fin4_eq_sum, Matrix.det_fin_three]
      have hS2 : Fin.succ (2 : Fin 3) = (3 : Fin 4) := rfl
      simp only [aqftSpatialBlock, Matrix.of_apply, Fin.succ_zero_eq_one, Fin.succ_one_eq_two, hS2]
      have h1 : Λ 1 0 = 0 := hi0 0
      have h2 : Λ 2 0 = 0 := hi0 1
      have h3 : Λ 3 0 = 0 := hi0 2
      have h01 : Λ 0 1 = 0 := h0j 0
      have h02 : Λ 0 2 = 0 := h0j 1
      have h03 : Λ 0 3 = 0 := h0j 2
      rw [h00, h1, h2, h3, h01, h02, h03]
      ring
    exact ⟨h00, hi0, h0j, hOrth, hDet⟩
  · have hZ := aqft_iso2_int_identities
    have hSkew :
        aqftJ1ᵀ * aqftEta + aqftEta * aqftJ1 = 0 ∧
        aqftJ2ᵀ * aqftEta + aqftEta * aqftJ2 = 0 ∧
        aqftJ3ᵀ * aqftEta + aqftEta * aqftJ3 = 0 ∧
        aqftK1ᵀ * aqftEta + aqftEta * aqftK1 = 0 ∧
        aqftK2ᵀ * aqftEta + aqftEta * aqftK2 = 0 ∧
        aqftK3ᵀ * aqftEta + aqftEta * aqftK3 = 0 :=
      ⟨aqft_skew_of_int aqftJ1 aqftJ1Z (fun _ _ => rfl) hZ.1,
       aqft_skew_of_int aqftJ2 aqftJ2Z (fun _ _ => rfl) hZ.2.1,
       aqft_skew_of_int aqftJ3 aqftJ3Z (fun _ _ => rfl) hZ.2.2.1,
       aqft_skew_of_int aqftK1 aqftK1Z (fun _ _ => rfl) hZ.2.2.2.1,
       aqft_skew_of_int aqftK2 aqftK2Z (fun _ _ => rfl) hZ.2.2.2.2.1,
       aqft_skew_of_int aqftK3 aqftK3Z (fun _ _ => rfl) hZ.2.2.2.2.2.1⟩
    have hT1Cast : ∀ i j, aqftT1 i j = ((aqftK1Z i j + aqftJ2Z i j : ℤ) : ℝ) := by
      intro i j; simp only [aqftT1, aqftK1, aqftJ2, Matrix.add_apply, Matrix.of_apply, Int.cast_add]
    have hT2Cast : ∀ i j, aqftT2 i j = ((aqftK2Z i j - aqftJ1Z i j : ℤ) : ℝ) := by
      intro i j; simp only [aqftT2, aqftK2, aqftJ1, Matrix.sub_apply, Matrix.of_apply, Int.cast_sub]
    have hComm12 : aqftComm aqftT1 aqftT2 = 0 :=
      aqft_comm_of_int aqftT1 aqftT2 0
        (fun a b => aqftK1Z a b + aqftJ2Z a b)
        (fun a b => aqftK2Z a b - aqftJ1Z a b)
        (fun _ _ => 0)
        hT1Cast hT2Cast (fun _ _ => by simp only [Matrix.zero_apply, Int.cast_zero])
        hZ.2.2.2.2.2.2.1
    have hComm31 : aqftComm aqftJ3 aqftT1 = aqftT2 :=
      aqft_comm_of_int aqftJ3 aqftT1 aqftT2
        aqftJ3Z
        (fun a b => aqftK1Z a b + aqftJ2Z a b)
        (fun a b => aqftK2Z a b - aqftJ1Z a b)
        (fun _ _ => rfl) hT1Cast hT2Cast hZ.2.2.2.2.2.2.2.1
    have hComm32 : aqftComm aqftJ3 aqftT2 = -aqftT1 :=
      aqft_comm_of_int aqftJ3 aqftT2 (-aqftT1)
        aqftJ3Z
        (fun a b => aqftK2Z a b - aqftJ1Z a b)
        (fun a b => -(aqftK1Z a b + aqftJ2Z a b))
        (fun _ _ => rfl) hT2Cast
        (fun i j => by
          simp only [Matrix.neg_apply, hT1Cast, Int.cast_neg])
        hZ.2.2.2.2.2.2.2.2
    have hAnn : ∀ E : ℝ, aqftMatVecR aqftJ3 (aqftNullP E) = 0 ∧
        aqftMatVecR aqftT1 (aqftNullP E) = 0 ∧
        aqftMatVecR aqftT2 (aqftNullP E) = 0 := by
      intro E
      refine ⟨?_, ?_, ?_⟩
      · funext μ; fin_cases μ <;>
          simp [aqftMatVecR, aqftNullP, aqftJ3, aqftJ3Z, Fin.sum_univ_four]
      · funext μ; fin_cases μ <;>
          simp [aqftMatVecR, aqftNullP, aqftT1, aqftK1, aqftJ2, aqftK1Z, aqftJ2Z,
            Fin.sum_univ_four]
      · funext μ; fin_cases μ <;>
          simp [aqftMatVecR, aqftNullP, aqftT2, aqftK2, aqftJ1, aqftK2Z, aqftJ1Z,
            Fin.sum_univ_four]
    have hComplete : ∀ E a1 a2 a3 b1 b2 b3 : ℝ, 0 < E →
        (aqftMatVecR (a1 • aqftJ1 + a2 • aqftJ2 + a3 • aqftJ3 +
            b1 • aqftK1 + b2 • aqftK2 + b3 • aqftK3) (aqftNullP E) = 0 ↔
          b3 = 0 ∧ a2 = b1 ∧ a1 = -b2) := by
      intro E a1 a2 a3 b1 b2 b3 hE
      have hENe : E ≠ 0 := ne_of_gt hE
      have hEval : ∀ μ : Fin 4,
          aqftMatVecR (a1 • aqftJ1 + a2 • aqftJ2 + a3 • aqftJ3 +
            b1 • aqftK1 + b2 • aqftK2 + b3 • aqftK3) (aqftNullP E) μ =
          if μ = 0 then -b3 * E
          else if μ = 1 then (a2 - b1) * E
          else if μ = 2 then (-a1 - b2) * E
          else -b3 * E := by
        intro μ
        fin_cases μ <;>
          simp [aqftMatVecR, aqftNullP, aqftJ1, aqftJ2, aqftJ3, aqftK1, aqftK2, aqftK3,
            aqftJ1Z, aqftJ2Z, aqftJ3Z, aqftK1Z, aqftK2Z, aqftK3Z, Fin.sum_univ_four] <;> ring
      constructor
      · intro h0
        have hc0 := congrFun h0 0; rw [hEval 0] at hc0; simp only [↓reduceIte, Pi.zero_apply] at hc0
        have hc1 := congrFun h0 1; rw [hEval 1] at hc1; simp only [Fin.reduceEq, ↓reduceIte, Pi.zero_apply] at hc1
        have hc2 := congrFun h0 2; rw [hEval 2] at hc2; simp only [Fin.reduceEq, ↓reduceIte, Pi.zero_apply] at hc2
        have hb3 : -b3 = 0 := (mul_eq_zero.mp hc0).resolve_right hENe
        have ha2 : a2 - b1 = 0 := (mul_eq_zero.mp hc1).resolve_right hENe
        have ha1 : -a1 - b2 = 0 := (mul_eq_zero.mp hc2).resolve_right hENe
        exact ⟨by linarith, by linarith, by linarith⟩
      · rintro ⟨hb3, ha2, ha1⟩
        funext μ
        rw [hEval μ, hb3, ha2, ha1]
        split_ifs <;> simp only [Pi.zero_apply] <;> ring
    exact ⟨hSkew, hAnn, hComm12, hComm31, hComm32, hComplete⟩
  · intro ι S neg ω kr hInv hClosed hωPos hωEven hkrOdd
    have hComm0 : aqftScalarComm S ω kr = 0 := by
      unfold aqftScalarComm
      set f : ι → ℂ := fun k =>
        (Vibe.Base.RealAnalysis.phaseC (kr k) - Vibe.Base.RealAnalysis.phaseC (-(kr k))) /
          ((2 * ω k : ℝ) : ℂ)
      have hNegSum : ∑ k ∈ S, f (neg k) = ∑ k ∈ S, f k := by
        refine Finset.sum_bij (fun k _ => neg k) (fun k hk => hClosed k hk) ?_ ?_ ?_
        · intro a _ b _ hab
          have := congrArg neg hab
          rwa [hInv a, hInv b] at this
        · intro b hb
          exact ⟨neg b, hClosed b hb, hInv b⟩
        · intro _ _; rfl
      have hOdd : ∀ k ∈ S, f (neg k) = -f k := by
        intro k hk
        simp only [f, hkrOdd k hk, hωEven k hk, neg_neg]
        ring
      have hSumNeg : ∑ k ∈ S, f (neg k) = -(∑ k ∈ S, f k) := by
        rw [← Finset.sum_neg_distrib]
        exact Finset.sum_congr rfl hOdd
      have h2 : (2 : ℂ) * (∑ k ∈ S, f k) = 0 := by
        have hEq : ∑ k ∈ S, f k = -(∑ k ∈ S, f k) := hNegSum.symm.trans hSumNeg
        linear_combination hEq
      exact (mul_eq_zero.mp h2).resolve_left (by norm_num)
    have hAntiRe : (aqftScalarAnti S ω kr).re = ∑ k ∈ S, Real.cos (kr k) / ω k := by
      unfold aqftScalarAnti
      rw [Complex.re_sum]
      refine Finset.sum_congr rfl fun k hk => ?_
      have hPair : Vibe.Base.RealAnalysis.phaseC (kr k) +
          Vibe.Base.RealAnalysis.phaseC (-(kr k)) = ((2 * Real.cos (kr k) : ℝ) : ℂ) := by
        rw [Vibe.Base.RealAnalysis.phaseC_eq, Vibe.Base.RealAnalysis.phaseC_eq,
          Real.cos_neg, Real.sin_neg]
        push_cast
        ring
      rw [hPair, ← Complex.ofReal_div, Complex.ofReal_re]
      have hωNe : ω k ≠ 0 := ne_of_gt (hωPos k hk)
      field_simp [hωNe]
    refine ⟨hComm0, hAntiRe, ?_⟩
    intro hNE hCosPos
    have hPosRe : 0 < (aqftScalarAnti S ω kr).re := by
      rw [hAntiRe]
      obtain ⟨k0, hk0⟩ := hNE
      have hTermPos : 0 < Real.cos (kr k0) / ω k0 := div_pos (hCosPos k0 hk0) (hωPos k0 hk0)
      have hAllNonneg : ∀ k ∈ S, 0 ≤ Real.cos (kr k) / ω k :=
        fun k hk => le_of_lt (div_pos (hCosPos k hk) (hωPos k hk))
      have hSingle : Real.cos (kr k0) / ω k0 ≤ ∑ k ∈ S, Real.cos (kr k) / ω k :=
        Finset.single_le_sum hAllNonneg hk0
      linarith
    refine ⟨hPosRe, ?_⟩
    intro hZero
    rw [hZero, Complex.zero_re] at hPosRe
    linarith
  · refine ⟨?_, ?_, ?_⟩
    · intro ω hω B
      obtain ⟨nd, hnd⟩ := exists_nat_gt (-B / ω)
      refine ⟨nd, ?_⟩
      unfold aqftDiracEnergyComm
      have hMul : (-B / ω) * ω < (nd : ℝ) * ω := mul_lt_mul_of_pos_right hnd hω
      have hCancel : (-B / ω) * ω = -B := div_mul_cancel₀ (-B) (ne_of_gt hω)
      rw [hCancel] at hMul
      rw [Nat.cast_zero]
      linarith
    · intro ω hω nb nd
      unfold aqftDiracEnergyAnti
      refine ⟨by positivity, ?_⟩
      simp only [Nat.cast_zero, add_zero, mul_zero]
    · refine ⟨?_, ?_, ?_⟩
      · ext i j
        fin_cases i <;> fin_cases j <;>
          simp [Matrix.mul_apply, aqftCarC]
      · ext i j
        fin_cases i <;> fin_cases j <;>
          simp [Matrix.mul_apply, Matrix.conjTranspose_apply, aqftCarC]
      · ext i j
        fin_cases i <;> fin_cases j <;>
          simp [Matrix.mul_apply, Matrix.conjTranspose_apply, aqftCarC]

/-! ## Section 4: Schwinger-Keldysh Closed-Time-Path Formalism and Gross-Pitaevskii BEC -/

/-- Contour-ordered `2 × 2` Schwinger-Keldysh matrix `[[G^T, G^<], [G^>, G^{T̄}]]`. -/
def aqftContourMat (gT gLt gGt gTbar : ℂ) : Matrix (Fin 2) (Fin 2) ℂ :=
  Matrix.of fun i j =>
    if i = 0 ∧ j = 0 then gT
    else if i = 0 ∧ j = 1 then gLt
    else if i = 1 ∧ j = 0 then gGt
    else gTbar

/-- Keldysh-rotated triangular matrix `[[G^R, G^K], [0, G^A]]`. -/
def aqftKeldyshMat (gR gK gA : ℂ) : Matrix (Fin 2) (Fin 2) ℂ :=
  Matrix.of fun i j =>
    if i = 0 ∧ j = 0 then gR
    else if i = 0 ∧ j = 1 then gK
    else if i = 1 ∧ j = 0 then 0
    else gA

/-- Contour Pauli matrix `τ_3 = diag(1, -1)`. -/
def aqftTau3 : Matrix (Fin 2) (Fin 2) ℂ :=
  Matrix.of fun i j => if i = 0 ∧ j = 0 then 1 else if i = 1 ∧ j = 1 then -1 else 0

/-- Larkin-Ovchinnikov orthogonal Keldysh rotation `S_K = (1 / √2) [[1, 1], [1, -1]]`. -/
noncomputable def aqftKeldyshRot : Matrix (Fin 2) (Fin 2) ℂ :=
  Vibe.Base.LA.invSqrt2C •
    Matrix.of fun i j : Fin 2 => if i = 1 ∧ j = 1 then (-1 : ℂ) else (1 : ℂ)

/-- Bose-Einstein thermal occupation `n_B(β, ω) = 1 / (exp(β ω) - 1)`. -/
noncomputable def aqftBoseOcc (β ω : ℝ) : ℝ :=
  1 / (Real.exp (β * ω) - 1)

/-- Discrete Gross-Pitaevskii total particle number `N[ψ] = ∑_i |ψ_i|²`. -/
noncomputable def aqftGpNumber {N : ℕ} (ψ : Fin N → ℂ) : ℝ :=
  ∑ i : Fin N, Complex.normSq (ψ i)

/-- Discrete Gross-Pitaevskii energy functional on a lattice with nonnegative hopping `adj`. -/
noncomputable def aqftGpEnergy {N : ℕ} (m g : ℝ) (adj : Fin N → Fin N → ℝ)
    (ψ : Fin N → ℂ) : ℝ :=
  (1 / (2 * m)) * (∑ i : Fin N, ∑ j : Fin N, adj i j * Complex.normSq (ψ i - ψ j)) +
  (g / 2) * (∑ i : Fin N, (Complex.normSq (ψ i)) ^ 2)

/-- Global `U(1)` phase rotation `(R_θ ψ)_i = e^{i θ} ψ_i`. -/
noncomputable def aqftPhaseRot {N : ℕ} (θ : ℝ) (ψ : Fin N → ℂ) : Fin N → ℂ :=
  fun i => Vibe.Base.RealAnalysis.phaseC θ * ψ i

/-- Bogoliubov acoustic sound speed `c_s = √(g n_0 / m)`. -/
noncomputable def aqftBogoliubovCs (m g n0 : ℝ) : ℝ :=
  Real.sqrt (g * n0 / m)

/-- Exact Bogoliubov quasiparticle dispersion `ω_B(k) = √((k²/(2m)) (k²/(2m) + 2 g n_0))`. -/
noncomputable def aqftBogoliubov (m g n0 k : ℝ) : ℝ :=
  Real.sqrt ((k ^ 2 / (2 * m)) * (k ^ 2 / (2 * m) + 2 * g * n0))

/-- Headline Theorem 4 (Schwinger-Keldysh Contour Formalism, Bosonic KMS/FDT and Gross-Pitaevskii BEC):
    Proves (1) exact Schwinger-Keldysh contour identity `G^T + G^{T̄} = G^< + G^>` and exact
    Larkin-Ovchinnikov Keldysh rotation equivalence `S_K (G_contour τ_3) S_K = [[G^R, G^K], [0, G^A]]`
    with `S_K² = I₂`. (2) Exact bosonic KMS fluctuation-dissipation theorem `1 + n_B(β, ω) =
    exp(β ω) n_B(β, ω)` (`G^>(ω) / G^<(ω) = exp(β ω)`) and Keldysh factor `1 + 2 n_B(β, ω) =
    (exp(β ω) + 1) / (exp(β ω) - 1)`. (3) Exact global `U(1)` phase invariance of discrete
    Gross-Pitaevskii particle number `N[ψ]` and energy `E[ψ]` together with exact Bogoliubov
    phonon dispersion `ω_B(k)² = c_s² k² + (k² / (2 m))²`, linear low-`k` sound-speed bound
    `0 < ω_B(k) / k - c_s < k² / (8 m² c_s)`, and high-`k` free-particle envelope
    `0 < ω_B(k) - k² / (2 m) < g n_0`. -/
theorem thm_aqft_schwinger_keldysh_and_gross_pitaevskii :
    (∀ θ gLt gGt : ℂ,
      (θ * gGt + (1 - θ) * gLt) + ((1 - θ) * gGt + θ * gLt) = gLt + gGt) ∧
    (aqftKeldyshRot * aqftKeldyshRot = 1 ∧
     ∀ gT gLt gGt gTbar : ℂ, gT + gTbar = gLt + gGt →
       aqftKeldyshRot * (aqftContourMat gT gLt gGt gTbar * aqftTau3) * aqftKeldyshRot =
         aqftKeldyshMat (gT - gLt) (gLt + gGt) (gT - gGt)) ∧
    (∀ β ω : ℝ, 0 < β → 0 < ω →
      0 < aqftBoseOcc β ω ∧
      1 + aqftBoseOcc β ω = Real.exp (β * ω) * aqftBoseOcc β ω ∧
      (1 + aqftBoseOcc β ω) / aqftBoseOcc β ω = Real.exp (β * ω) ∧
      1 + 2 * aqftBoseOcc β ω = (Real.exp (β * ω) + 1) / (Real.exp (β * ω) - 1)) ∧
    (∀ {N : ℕ} (m g θ : ℝ) (adj : Fin N → Fin N → ℝ) (ψ : Fin N → ℂ),
      aqftGpNumber (aqftPhaseRot θ ψ) = aqftGpNumber ψ ∧
      aqftGpEnergy m g adj (aqftPhaseRot θ ψ) = aqftGpEnergy m g adj ψ) ∧
    (∀ m g n0 k : ℝ, 0 < m → 0 < g → 0 < n0 → 0 < k →
      aqftBogoliubov m g n0 k ^ 2 =
        aqftBogoliubovCs m g n0 ^ 2 * k ^ 2 + (k ^ 2 / (2 * m)) ^ 2 ∧
      aqftBogoliubovCs m g n0 * k < aqftBogoliubov m g n0 k ∧
      k ^ 2 / (2 * m) < aqftBogoliubov m g n0 k ∧
      aqftBogoliubov m g n0 k < aqftBogoliubovCs m g n0 * k + k ^ 2 / (2 * m) ∧
      0 < aqftBogoliubov m g n0 k / k - aqftBogoliubovCs m g n0 ∧
      aqftBogoliubov m g n0 k / k - aqftBogoliubovCs m g n0 <
        k ^ 2 / (8 * m ^ 2 * aqftBogoliubovCs m g n0) ∧
      0 < aqftBogoliubov m g n0 k - k ^ 2 / (2 * m) ∧
      aqftBogoliubov m g n0 k - k ^ 2 / (2 * m) < g * n0) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro θ gLt gGt; ring
  · refine ⟨?_, ?_⟩
    · have hSq := Vibe.Base.LA.invSqrt2C_mul_self
      have hFin2 : ∀ x : Fin 2, x = 0 ∨ x = 1 := by intro x; fin_cases x <;> decide
      ext i j
      rcases hFin2 i with rfl | rfl <;> rcases hFin2 j with rfl | rfl <;>
        simp only [aqftKeldyshRot, Matrix.mul_apply, Matrix.smul_apply, Matrix.of_apply,
          Matrix.one_apply, smul_eq_mul, Fin.sum_univ_two, Fin.isValue, Fin.reduceEq,
          and_self, and_false, false_and, ↓reduceIte]
      · linear_combination (2 : ℂ) * hSq
      · ring
      · ring
      · linear_combination (2 : ℂ) * hSq
    · intro gT gLt gGt gTbar hId
      have hSq := Vibe.Base.LA.invSqrt2C_mul_self
      have hFin2 : ∀ x : Fin 2, x = 0 ∨ x = 1 := by intro x; fin_cases x <;> decide
      ext i j
      rcases hFin2 i with rfl | rfl <;> rcases hFin2 j with rfl | rfl <;>
        simp only [aqftKeldyshRot, aqftContourMat, aqftTau3, aqftKeldyshMat,
          Matrix.mul_apply, Matrix.smul_apply, Matrix.of_apply, smul_eq_mul,
          Fin.sum_univ_two, Fin.isValue, Fin.reduceEq, and_self, and_false, false_and,
          ↓reduceIte]
      · linear_combination (gT + gGt - gLt - gTbar) * hSq - (1 / 2 : ℂ) * hId
      · linear_combination (gT + gGt + gLt + gTbar) * hSq + (1 / 2 : ℂ) * hId
      · linear_combination (gT - gGt - gLt + gTbar) * hSq + (1 / 2 : ℂ) * hId
      · linear_combination (gT - gGt + gLt - gTbar) * hSq - (1 / 2 : ℂ) * hId
  · intro β ω hβ hω
    have hExpGt1 : 1 < Real.exp (β * ω) := Real.one_lt_exp_iff.mpr (mul_pos hβ hω)
    have hDenPos : 0 < Real.exp (β * ω) - 1 := by linarith
    have hDenNe : Real.exp (β * ω) - 1 ≠ 0 := ne_of_gt hDenPos
    have hNbPos : 0 < aqftBoseOcc β ω := div_pos one_pos hDenPos
    have hNbNe : aqftBoseOcc β ω ≠ 0 := ne_of_gt hNbPos
    have hKms : 1 + aqftBoseOcc β ω = Real.exp (β * ω) * aqftBoseOcc β ω := by
      unfold aqftBoseOcc
      field_simp [hDenNe]
      ring
    refine ⟨hNbPos, hKms, ?_, ?_⟩
    · rw [hKms, mul_div_cancel_right₀ _ hNbNe]
    · unfold aqftBoseOcc
      field_simp [hDenNe]
      ring
  · intro N m g θ adj ψ
    have hNorm : ∀ z : ℂ,
        Complex.normSq (Vibe.Base.RealAnalysis.phaseC θ * z) = Complex.normSq z := by
      intro z
      rw [Complex.normSq_mul, Vibe.Base.RealAnalysis.phaseC_normSq θ, one_mul]
    constructor
    · unfold aqftGpNumber aqftPhaseRot
      refine Finset.sum_congr rfl fun i _ => hNorm (ψ i)
    · unfold aqftGpEnergy aqftPhaseRot
      congr 1
      · congr 1
        refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
        have hDiff : Vibe.Base.RealAnalysis.phaseC θ * ψ i -
            Vibe.Base.RealAnalysis.phaseC θ * ψ j =
            Vibe.Base.RealAnalysis.phaseC θ * (ψ i - ψ j) := by ring
        rw [hDiff, hNorm (ψ i - ψ j)]
      · congr 1
        refine Finset.sum_congr rfl fun i _ => ?_
        rw [hNorm (ψ i)]
  · intro m g n0 k hm hg hn0 hk
    set cs : ℝ := aqftBogoliubovCs m g n0
    set ωB : ℝ := aqftBogoliubov m g n0 k
    set eps : ℝ := k ^ 2 / (2 * m)
    have hCsPos : 0 < cs := Real.sqrt_pos.mpr (by positivity)
    have hCsSq : cs ^ 2 = g * n0 / m := Real.sq_sqrt (by positivity)
    have hArgNonneg : 0 ≤ eps * (eps + 2 * g * n0) := by positivity
    have hωBSq : ωB ^ 2 = eps * (eps + 2 * g * n0) := Real.sq_sqrt hArgNonneg
    have hPoly : ωB ^ 2 = cs ^ 2 * k ^ 2 + eps ^ 2 := by
      rw [hωBSq, hCsSq]
      unfold eps
      have hmNe : m ≠ 0 := ne_of_gt hm
      field_simp [hmNe]
      ring
    have hGtCs : cs * k < ωB := by
      have hSqLt : (cs * k) ^ 2 < ωB ^ 2 := by
        have hEpsPos : 0 < eps ^ 2 := by positivity
        nlinarith [hPoly]
      exact Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt hArgNonneg (by rw [← hωBSq]; exact hSqLt)
    have hGtEps : eps < ωB := by
      have hSqLt : eps ^ 2 < ωB ^ 2 := by
        have hPos : 0 < cs ^ 2 * k ^ 2 := by positivity
        nlinarith [hPoly]
      exact Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt hArgNonneg (by rw [← hωBSq]; exact hSqLt)
    have hLtSum : ωB < cs * k + eps := by
      have hSqLt : ωB ^ 2 < (cs * k + eps) ^ 2 := by
        have hCross : 0 < 2 * (cs * k) * eps := by positivity
        nlinarith [hPoly]
      exact Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by positivity) hArgNonneg
        (by rw [← hωBSq]; exact hSqLt)
    have hDivGt : 0 < ωB / k - cs := by
      have h1 : cs < ωB / k := (lt_div_iff₀ hk).mpr hGtCs
      linarith
    have hIrErr : ωB / k - cs < k ^ 2 / (8 * m ^ 2 * cs) := by
      have hDiffSq : (ωB / k - cs) * (ωB / k + cs) = k ^ 2 / (4 * m ^ 2) := by
        have hkNe : k ≠ 0 := ne_of_gt hk
        have hmNe : m ≠ 0 := ne_of_gt hm
        calc (ωB / k - cs) * (ωB / k + cs)
            = (ωB ^ 2 - cs ^ 2 * k ^ 2) / k ^ 2 := by field_simp [hkNe]; ring
          _ = eps ^ 2 / k ^ 2 := by rw [hPoly]; ring
          _ = k ^ 2 / (4 * m ^ 2) := by unfold eps; field_simp [hkNe, hmNe]; ring
      have hSumGt : 2 * cs < ωB / k + cs := by linarith
      have hProd : (ωB / k - cs) * (2 * cs) < k ^ 2 / (4 * m ^ 2) := by
        have hLt := mul_lt_mul_of_pos_left hSumGt hDivGt
        linarith
      have hBound : ωB / k - cs < (k ^ 2 / (4 * m ^ 2)) / (2 * cs) :=
        (lt_div_iff₀ (by positivity)).mpr hProd
      have hEqRhs : (k ^ 2 / (4 * m ^ 2)) / (2 * cs) = k ^ 2 / (8 * m ^ 2 * cs) := by
        have hmNe : m ≠ 0 := ne_of_gt hm
        have hCsNe : cs ≠ 0 := ne_of_gt hCsPos
        field_simp [hmNe, hCsNe]
        ring
      linarith
    have hUvBound : ωB - eps < g * n0 := by
      have hSqLt : ωB ^ 2 < (eps + g * n0) ^ 2 := by
        have hPos : 0 < (g * n0) ^ 2 := by positivity
        nlinarith [hωBSq]
      have hLt : ωB < eps + g * n0 :=
        Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by positivity) hArgNonneg
          (by rw [← hωBSq]; exact hSqLt)
      linarith
    exact ⟨hPoly, hGtCs, hGtEps, hLtSum, hDivGt, hIrErr, by linarith, hUvBound⟩

/-! ## Section 5: Rigged Hilbert Space Gelfand Triple and Scattering Asymptotic Completeness -/

/-- Weighted Sobolev test-space norm squared `‖x‖_s² = ∑_{n < M} (1 + n)^{2 s} x_n²`. -/
def aqftGelfandNormPosSq (s M : ℕ) (x : ℕ → ℝ) : ℝ :=
  ∑ n ∈ Finset.range M, ((1 + (n : ℝ)) ^ s) ^ 2 * (x n) ^ 2

/-- Truncated `ℓ²` norm squared `‖x‖_0² = ∑_{n < M} x_n²`. -/
def aqftGelfandNormL2Sq (M : ℕ) (x : ℕ → ℝ) : ℝ :=
  ∑ n ∈ Finset.range M, (x n) ^ 2

/-- Weighted dual-space norm squared `‖f‖_{-s}² = ∑_{n < M} (1 + n)^{-2 s} f_n²`. -/
noncomputable def aqftGelfandNormNegSq (s M : ℕ) (f : ℕ → ℝ) : ℝ :=
  ∑ n ∈ Finset.range M, (((1 + (n : ℝ)) ^ s)⁻¹) ^ 2 * (f n) ^ 2

/-- Truncated dual pairing `⟨f, x⟩ = ∑_{n < M} f_n x_n`. -/
def aqftGelfandPairing (M : ℕ) (f x : ℕ → ℝ) : ℝ :=
  ∑ n ∈ Finset.range M, f n * x n

/-- Complex matrix-vector product `(M v)_i = ∑_j M_{ij} v_j`. -/
def aqftMatVecC {a b : ℕ} (M : Matrix (Fin a) (Fin b) ℂ) (v : Fin b → ℂ) : Fin a → ℂ :=
  fun i => ∑ j : Fin b, M i j * v j

/-- Concrete 3-state (2 scattering channels + 1 bound state) incoming Møller wave isometry `Ω_-`. -/
def aqftWitnessOmegaMinus : Matrix (Fin 3) (Fin 2) ℂ :=
  Matrix.of fun i j => if i.val = j.val then 1 else 0

/-- Concrete 3-state (2 scattering channels + 1 bound state) outgoing Møller wave isometry `Ω_+`
    carrying nontrivial phase shifts `δ₁, δ₂`. -/
noncomputable def aqftWitnessOmegaPlus (δ1 δ2 : ℝ) : Matrix (Fin 3) (Fin 2) ℂ :=
  Matrix.of fun i j =>
    if i = 0 ∧ j = 0 then Vibe.Base.RealAnalysis.phaseC (-δ1)
    else if i = 1 ∧ j = 1 then Vibe.Base.RealAnalysis.phaseC (-δ2)
    else 0

private theorem aqft_real_cauchy_schwarz_range (M : ℕ) (u v : ℕ → ℝ) :
    (∑ n ∈ Finset.range M, u n * v n) ^ 2 ≤
      (∑ n ∈ Finset.range M, (u n) ^ 2) * (∑ n ∈ Finset.range M, (v n) ^ 2) := by
  have hNonneg : 0 ≤ ∑ a ∈ Finset.range M, ∑ b ∈ Finset.range M, (u a * v b - u b * v a) ^ 2 :=
    Finset.sum_nonneg fun a _ => Finset.sum_nonneg fun b _ => sq_nonneg _
  have hExpand :
      (∑ a ∈ Finset.range M, ∑ b ∈ Finset.range M, (u a * v b - u b * v a) ^ 2) =
      2 * ((∑ a ∈ Finset.range M, (u a) ^ 2) * (∑ b ∈ Finset.range M, (v b) ^ 2)) -
      2 * (∑ a ∈ Finset.range M, u a * v a) ^ 2 := by
    have hPoint : ∀ a b : ℕ,
        (u a * v b - u b * v a) ^ 2 =
          (u a) ^ 2 * (v b) ^ 2 + (u b) ^ 2 * (v a) ^ 2 - 2 * ((u a * v a) * (u b * v b)) := by
      intro a b; ring
    simp_rw [hPoint, Finset.sum_sub_distrib, Finset.sum_add_distrib]
    have hT1 : (∑ a ∈ Finset.range M, ∑ b ∈ Finset.range M, (u a) ^ 2 * (v b) ^ 2) =
        (∑ a ∈ Finset.range M, (u a) ^ 2) * (∑ b ∈ Finset.range M, (v b) ^ 2) := by
      rw [Finset.sum_mul]
      refine Finset.sum_congr rfl fun a _ => (Finset.mul_sum _ _ _).symm
    have hT2 : (∑ a ∈ Finset.range M, ∑ b ∈ Finset.range M, (u b) ^ 2 * (v a) ^ 2) =
        (∑ b ∈ Finset.range M, (u b) ^ 2) * (∑ a ∈ Finset.range M, (v a) ^ 2) := by
      rw [Finset.sum_comm, Finset.sum_mul]
      refine Finset.sum_congr rfl fun b _ => (Finset.mul_sum _ _ _).symm
    have hT3 : (∑ a ∈ Finset.range M, ∑ b ∈ Finset.range M, 2 * ((u a * v a) * (u b * v b))) =
        2 * (∑ a ∈ Finset.range M, u a * v a) ^ 2 := by
      simp_rw [← Finset.mul_sum]
      rw [← Finset.sum_mul, sq]
    rw [hT1, hT2, hT3]
    ring
  linarith

private theorem aqft_harmonic_sq_lt_two (M : ℕ) :
    aqftGelfandNormNegSq 1 M (fun _ => 1) < 2 := by
  have hBound : ∀ k : ℕ, 1 ≤ k →
      aqftGelfandNormNegSq 1 k (fun _ => 1) ≤ 2 - 1 / (k : ℝ) := by
    intro k hk
    induction k with
    | zero => omega
    | succ m ih =>
      rcases Nat.eq_zero_or_pos m with rfl | hmPos
      · unfold aqftGelfandNormNegSq
        simp only [pow_one, one_pow, mul_one]
        norm_num
      · have ihm := ih hmPos
        unfold aqftGelfandNormNegSq at ihm ⊢
        rw [Finset.sum_range_succ]
        have hmPosR : (0 : ℝ) < (m : ℝ) := by exact_mod_cast hmPos
        have hm1PosR : (0 : ℝ) < (m : ℝ) + 1 := by linarith
        have hStep : (((1 + (m : ℝ)) ^ 1)⁻¹) ^ 2 * (1 : ℝ) ^ 2 ≤
            1 / (m : ℝ) - 1 / ((m : ℝ) + 1) := by
          have hDiff : 1 / (m : ℝ) - 1 / ((m : ℝ) + 1) = 1 / ((m : ℝ) * ((m : ℝ) + 1)) := by
            field_simp [ne_of_gt hmPosR, ne_of_gt hm1PosR]
            ring
          rw [hDiff, pow_one, one_pow, mul_one, inv_pow, ← one_div]
          have hDen : (m : ℝ) * ((m : ℝ) + 1) ≤ (1 + (m : ℝ)) ^ 2 := by nlinarith
          have hMulPos : 0 < (m : ℝ) * ((m : ℝ) + 1) := mul_pos hmPosR hm1PosR
          rw [div_le_div_iff₀ (by positivity) hMulPos]
          linarith
        rw [Nat.cast_succ]
        linarith
  rcases Nat.eq_zero_or_pos M with rfl | hMPos
  · unfold aqftGelfandNormNegSq
    simp only [Finset.range_zero, Finset.sum_empty]
    norm_num
  · have hLe := hBound M hMPos
    have hInvPos : 0 < 1 / (M : ℝ) := by
      have hMR : (0 : ℝ) < (M : ℝ) := by exact_mod_cast hMPos
      positivity
    linarith

private theorem aqft_matVecC_mul {a b c : ℕ}
    (X : Matrix (Fin a) (Fin b) ℂ) (Y : Matrix (Fin b) (Fin c) ℂ) (v : Fin c → ℂ) :
    aqftMatVecC (X * Y) v = aqftMatVecC X (aqftMatVecC Y v) := by
  funext i
  unfold aqftMatVecC
  simp_rw [Matrix.mul_apply, Finset.sum_mul, Finset.mul_sum]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun j _ => Finset.sum_congr rfl fun k _ => ?_
  ring

/-- Headline Theorem 5 (Rigged Hilbert Space Gelfand Triple and Scattering Asymptotic Completeness):
    Proves (1) exact discrete weighted Gelfand triple `Φ_s ⊂ ℓ² ⊂ Φ_{-s}` weak norm ordering
    `‖x‖_{-s}² ≤ ‖x‖_0² ≤ ‖x‖_s²`, continuous dual pairing bound
    `|⟨f, x⟩|² ≤ ‖f‖_{-s}² ‖x‖_s²`, and exact generalized plane-wave membership separation
    (`‖e‖_{ℓ²}² = M` vs `‖e‖_{-1}² < 2` uniformly for all `M`). (2) Finite-dimensional scattering
    asymptotic completeness for Møller wave isometries `Ω_±` with matching range projectors
    (`Ω_+ Ω_+ᴴ = Ω_- Ω_-ᴴ`): exact range equality `ran(Ω_+) = ran(Ω_-)`, exact unitarity of
    `S = Ω_+ᴴ Ω_-`, exact orthogonal decomposition `ℋ = ℋ_scatt ⊕ ℋ_bd` (`P_bd Ω_± = 0`),
    exact energy conservation `[S, H_0] = 0` from intertwining `H Ω_± = Ω_± H_0`, plus a
    concrete 2-channel + 1-bound-state witness. -/
theorem thm_aqft_gelfand_triple_and_asymptotic_completeness :
    (∀ s M : ℕ, ∀ x f : ℕ → ℝ,
      aqftGelfandNormNegSq s M x ≤ aqftGelfandNormL2Sq M x ∧
      aqftGelfandNormL2Sq M x ≤ aqftGelfandNormPosSq s M x ∧
      (aqftGelfandPairing M f x) ^ 2 ≤
        aqftGelfandNormNegSq s M f * aqftGelfandNormPosSq s M x) ∧
    (∀ M : ℕ,
      aqftGelfandNormL2Sq M (fun _ => 1) = (M : ℝ) ∧
      aqftGelfandNormNegSq 1 M (fun _ => 1) < 2) ∧
    (∀ {d m : ℕ} (Ωp Ωm : Matrix (Fin d) (Fin m) ℂ),
      Ωpᴴ * Ωp = 1 → Ωmᴴ * Ωm = 1 → Ωp * Ωpᴴ = Ωm * Ωmᴴ →
      let S := Ωpᴴ * Ωm
      let Pscatt := Ωp * Ωpᴴ
      let Pbd := (1 : Matrix (Fin d) (Fin d) ℂ) - Pscatt
      Sᴴ * S = 1 ∧ S * Sᴴ = 1 ∧
      (∀ v : Fin d → ℂ, (∃ u, aqftMatVecC Ωp u = v) ↔ (∃ w, aqftMatVecC Ωm w = v)) ∧
      Pscatt * Pscatt = Pscatt ∧ Pscattᴴ = Pscatt ∧
      Pbd * Pbd = Pbd ∧ Pbdᴴ = Pbd ∧
      Pscatt * Pbd = 0 ∧ Pbd * Pscatt = 0 ∧ Pscatt + Pbd = 1 ∧
      Pbd * Ωp = 0 ∧ Pbd * Ωm = 0 ∧
      (∀ (H : Matrix (Fin d) (Fin d) ℂ) (H0 : Matrix (Fin m) (Fin m) ℂ),
        Hᴴ = H → H0ᴴ = H0 → H * Ωp = Ωp * H0 → H * Ωm = Ωm * H0 →
        S * H0 = H0 * S)) ∧
    (∀ δ1 δ2 : ℝ,
      (aqftWitnessOmegaPlus δ1 δ2)ᴴ * aqftWitnessOmegaPlus δ1 δ2 = 1 ∧
      aqftWitnessOmegaMinusᴴ * aqftWitnessOmegaMinus = 1 ∧
      aqftWitnessOmegaPlus δ1 δ2 * (aqftWitnessOmegaPlus δ1 δ2)ᴴ =
        aqftWitnessOmegaMinus * aqftWitnessOmegaMinusᴴ) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro s M x f
    have hWGe1 : ∀ n : ℕ, (1 : ℝ) ≤ (1 + (n : ℝ)) ^ s := fun n =>
      one_le_pow₀ (by linarith [Nat.cast_nonneg (α := ℝ) n])
    have hWPos : ∀ n : ℕ, (0 : ℝ) < (1 + (n : ℝ)) ^ s := fun n =>
      lt_of_lt_of_le zero_lt_one (hWGe1 n)
    refine ⟨?_, ?_, ?_⟩
    · unfold aqftGelfandNormNegSq aqftGelfandNormL2Sq
      refine Finset.sum_le_sum fun n _ => ?_
      have hInvLe1 : ((1 + (n : ℝ)) ^ s)⁻¹ ≤ 1 := inv_le_one_iff₀.mpr (Or.inr (hWGe1 n))
      have hInvNn : 0 ≤ ((1 + (n : ℝ)) ^ s)⁻¹ := le_of_lt (inv_pos.mpr (hWPos n))
      have hSqLe1 : (((1 + (n : ℝ)) ^ s)⁻¹) ^ 2 ≤ 1 := by nlinarith
      nlinarith [sq_nonneg (x n)]
    · unfold aqftGelfandNormL2Sq aqftGelfandNormPosSq
      refine Finset.sum_le_sum fun n _ => ?_
      have hSqGe1 : 1 ≤ ((1 + (n : ℝ)) ^ s) ^ 2 := by nlinarith [hWGe1 n]
      nlinarith [sq_nonneg (x n)]
    · unfold aqftGelfandPairing aqftGelfandNormNegSq aqftGelfandNormPosSq
      set u : ℕ → ℝ := fun n => ((1 + (n : ℝ)) ^ s)⁻¹ * f n
      set v : ℕ → ℝ := fun n => (1 + (n : ℝ)) ^ s * x n
      have hPairEq : (∑ n ∈ Finset.range M, f n * x n) =
          ∑ n ∈ Finset.range M, u n * v n := by
        refine Finset.sum_congr rfl fun n _ => ?_
        have hNe : (1 + (n : ℝ)) ^ s ≠ 0 := ne_of_gt (hWPos n)
        simp only [u, v]
        field_simp [hNe]
      have hNegEq : (∑ n ∈ Finset.range M, (((1 + (n : ℝ)) ^ s)⁻¹) ^ 2 * (f n) ^ 2) =
          ∑ n ∈ Finset.range M, (u n) ^ 2 := by
        refine Finset.sum_congr rfl fun n _ => ?_; simp only [u]; ring
      have hPosEq : (∑ n ∈ Finset.range M, ((1 + (n : ℝ)) ^ s) ^ 2 * (x n) ^ 2) =
          ∑ n ∈ Finset.range M, (v n) ^ 2 := by
        refine Finset.sum_congr rfl fun n _ => ?_; simp only [v]; ring
      rw [hPairEq, hNegEq, hPosEq]
      exact aqft_real_cauchy_schwarz_range M u v
  · intro M
    refine ⟨?_, aqft_harmonic_sq_lt_two M⟩
    unfold aqftGelfandNormL2Sq
    simp only [one_pow, Finset.sum_const, Finset.card_range, nsmul_eq_mul, mul_one]
  · intro d m Ωp Ωm hIsoP hIsoM hRan
    dsimp only
    have hSU1 : (Ωpᴴ * Ωm)ᴴ * (Ωpᴴ * Ωm) = 1 := by
      rw [Matrix.conjTranspose_mul]
      have hHH : Ωpᴴᴴ = Ωp := by
        ext i j; simp only [Matrix.conjTranspose_apply, star_star]
      rw [hHH]
      calc Ωmᴴ * Ωp * (Ωpᴴ * Ωm)
          = Ωmᴴ * (Ωp * Ωpᴴ) * Ωm := by simp only [Matrix.mul_assoc]
        _ = Ωmᴴ * (Ωm * Ωmᴴ) * Ωm := by rw [hRan]
        _ = (Ωmᴴ * Ωm) * (Ωmᴴ * Ωm) := by simp only [Matrix.mul_assoc]
        _ = 1 * 1 := by rw [hIsoM]
        _ = 1 := Matrix.one_mul 1
    have hSU2 : (Ωpᴴ * Ωm) * (Ωpᴴ * Ωm)ᴴ = 1 := by
      rw [Matrix.conjTranspose_mul]
      have hHH : Ωpᴴᴴ = Ωp := by
        ext i j; simp only [Matrix.conjTranspose_apply, star_star]
      rw [hHH]
      calc Ωpᴴ * Ωm * (Ωmᴴ * Ωp)
          = Ωpᴴ * (Ωm * Ωmᴴ) * Ωp := by simp only [Matrix.mul_assoc]
        _ = Ωpᴴ * (Ωp * Ωpᴴ) * Ωp := by rw [← hRan]
        _ = (Ωpᴴ * Ωp) * (Ωpᴴ * Ωp) := by simp only [Matrix.mul_assoc]
        _ = 1 * 1 := by rw [hIsoP]
        _ = 1 := Matrix.one_mul 1
    have hRanVec : ∀ v : Fin d → ℂ,
        (∃ u, aqftMatVecC Ωp u = v) ↔ (∃ w, aqftMatVecC Ωm w = v) := by
      intro v
      constructor
      · rintro ⟨u, rfl⟩
        refine ⟨aqftMatVecC (Ωmᴴ * Ωp) u, ?_⟩
        rw [← aqft_matVecC_mul, ← Matrix.mul_assoc, ← hRan, Matrix.mul_assoc, hIsoP,
          Matrix.mul_one]
      · rintro ⟨w, rfl⟩
        refine ⟨aqftMatVecC (Ωpᴴ * Ωm) w, ?_⟩
        rw [← aqft_matVecC_mul, ← Matrix.mul_assoc, hRan, Matrix.mul_assoc, hIsoM,
          Matrix.mul_one]
    have hPIdem : (Ωp * Ωpᴴ) * (Ωp * Ωpᴴ) = Ωp * Ωpᴴ := by
      calc (Ωp * Ωpᴴ) * (Ωp * Ωpᴴ)
          = Ωp * (Ωpᴴ * Ωp) * Ωpᴴ := by simp only [Matrix.mul_assoc]
        _ = Ωp * (1 : Matrix (Fin m) (Fin m) ℂ) * Ωpᴴ := by rw [hIsoP]
        _ = Ωp * Ωpᴴ := by rw [Matrix.mul_one]
    have hPHerm : (Ωp * Ωpᴴ)ᴴ = Ωp * Ωpᴴ := by
      rw [Matrix.conjTranspose_mul]
      have hHH : Ωpᴴᴴ = Ωp := by
        ext i j; simp only [Matrix.conjTranspose_apply, star_star]
      rw [hHH]
    have hOneH : (1 : Matrix (Fin d) (Fin d) ℂ)ᴴ = 1 := by
      ext i j
      simp only [Matrix.conjTranspose_apply, Matrix.one_apply]
      by_cases hij : j = i
      · subst hij; simp only [↓reduceIte, star_one]
      · have hji : i ≠ j := fun h => hij h.symm
        simp only [hij, hji, ↓reduceIte, star_zero]
    have hSubH : (1 - Ωp * Ωpᴴ)ᴴ = 1 - Ωp * Ωpᴴ := by
      have hSub : ∀ X Y : Matrix (Fin d) (Fin d) ℂ, (X - Y)ᴴ = Xᴴ - Yᴴ := by
        intro X Y; ext i j
        simp only [Matrix.conjTranspose_apply, Matrix.sub_apply, star_sub]
      rw [hSub, hOneH, hPHerm]
    have hPbdIdem : (1 - Ωp * Ωpᴴ) * (1 - Ωp * Ωpᴴ) = 1 - Ωp * Ωpᴴ := by
      rw [Matrix.sub_mul, Matrix.mul_sub, Matrix.mul_sub, Matrix.one_mul, Matrix.one_mul,
        Matrix.mul_one, hPIdem, sub_self, sub_zero]
    have hOrth1 : (Ωp * Ωpᴴ) * (1 - Ωp * Ωpᴴ) = 0 := by
      rw [Matrix.mul_sub, Matrix.mul_one, hPIdem, sub_self]
    have hOrth2 : (1 - Ωp * Ωpᴴ) * (Ωp * Ωpᴴ) = 0 := by
      rw [Matrix.sub_mul, Matrix.one_mul, hPIdem, sub_self]
    have hSum1 : Ωp * Ωpᴴ + (1 - Ωp * Ωpᴴ) = 1 := by
      ext i j; simp only [Matrix.add_apply, Matrix.sub_apply]; ring
    have hBdP : (1 - Ωp * Ωpᴴ) * Ωp = 0 := by
      rw [Matrix.sub_mul, Matrix.one_mul, Matrix.mul_assoc, hIsoP, Matrix.mul_one, sub_self]
    have hBdM : (1 - Ωp * Ωpᴴ) * Ωm = 0 := by
      rw [hRan, Matrix.sub_mul, Matrix.one_mul, Matrix.mul_assoc, hIsoM, Matrix.mul_one, sub_self]
    have hIntertwine : ∀ (H : Matrix (Fin d) (Fin d) ℂ) (H0 : Matrix (Fin m) (Fin m) ℂ),
        Hᴴ = H → H0ᴴ = H0 → H * Ωp = Ωp * H0 → H * Ωm = Ωm * H0 →
        Ωpᴴ * Ωm * H0 = H0 * (Ωpᴴ * Ωm) := by
      intro H H0 hH hH0 hIntP hIntM
      have hAdjP : Ωpᴴ * H = H0 * Ωpᴴ := by
        have h := congrArg Matrix.conjTranspose hIntP
        rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, hH, hH0] at h
        exact h
      calc Ωpᴴ * Ωm * H0
          = Ωpᴴ * (Ωm * H0) := Matrix.mul_assoc _ _ _
        _ = Ωpᴴ * (H * Ωm) := by rw [← hIntM]
        _ = (Ωpᴴ * H) * Ωm := (Matrix.mul_assoc _ _ _).symm
        _ = (H0 * Ωpᴴ) * Ωm := by rw [hAdjP]
        _ = H0 * (Ωpᴴ * Ωm) := Matrix.mul_assoc _ _ _
    exact ⟨hSU1, hSU2, hRanVec, hPIdem, hPHerm, hPbdIdem, hSubH, hOrth1, hOrth2, hSum1,
      hBdP, hBdM, hIntertwine⟩
  · intro δ1 δ2
    refine ⟨?_, ?_, ?_⟩
    · ext i j
      fin_cases i <;> fin_cases j <;>
        simp [Matrix.mul_apply, Matrix.conjTranspose_apply,
          aqftWitnessOmegaPlus, Vibe.Base.RealAnalysis.phaseC_conj_mul]
    · ext i j
      fin_cases i <;> fin_cases j <;>
        simp [Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_three,
          aqftWitnessOmegaMinus]
    · ext i j
      fin_cases i <;> fin_cases j <;>
        simp [Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_two,
          aqftWitnessOmegaPlus, aqftWitnessOmegaMinus,
          Vibe.Base.RealAnalysis.phaseC_mul_conj]

end AlgebraicQFTModularAndWigner
end Vibe
