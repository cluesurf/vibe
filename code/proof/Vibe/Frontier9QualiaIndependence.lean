module

public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Logic.Equiv.Defs
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.Ring
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum

/-!
# Vibe Theory: Phase 9 Frontier 6 (`F-5`): Hard-Problem Model-Theoretic Independence & Empirical PCI-Valence Orthogonality

Lean `4.35.0` + Mathlib `v4.35.0` formalization establishing six self-contained theorems governing
the model-theoretic independence of first-person qualia from third-person physics, the uniqueness
of Vibe's calibrated `C`-odd psychophysical bridge (`AxiomE`), and exact threshold-separability
plus zero-correlation orthogonality for 2D `(PCI, Valence)` empirical human benchmarks:

## Honest Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Formal Theorems Below; `0 sorry`, `0 axiom`,
  `0 native_decide`, `0 unsafe`, `0 implemented_by`, `0 open Classical`):**
  1. `Vibe.Frontier9.thm_f9_qi_structural_isomorphism_preserves_physics`:
     Defines `PhysicalSystem` (`State`, step `U : State → State`, observable `O : State → ℝ`,
     behavioral report `R : State → Bool`) and `PhysicalIso` (state bijection intertwining
     `U, O, R`). Proves by induction on `n : ℕ` that `PhysicalIso` (and its inverse) preserves
     EVERY `n`-step dynamical trajectory, observable trace, and third-person behavioral report.
  2. `Vibe.Frontier9.thm_f9_qi_inverted_qualia_model_existence`:
     Defines `ExperientialModel` extending `PhysicalSystem` with qualia assignment `Q : State → ℝ`.
     Constructs explicit finite models `M_pos` and `M_inv` over the identical `Fin 4` physical
     system `canonPhys` (cyclic order-4 unitary permutation `U`, `C`-even observable `O`, identical
     behavioral reports `R`) with strictly inverted qualia `Q_inv s = -Q_pos s` and `Q_inv ≠ Q_pos`,
     linked by both the identity isomorphism and the non-trivial involution automorphism `canonC`.
  3. `Vibe.Frontier9.thm_f9_qi_zombie_model_existence`:
     Constructs explicit zero-qualia model `M_null` (`Q_null s = 0`) over the exact same
     `PhysicalSystem` (`canonPhys`), proving `Q_null ≠ Q_pos`, `Q_null ≠ Q_inv`, and complete
     all-time dynamical, observational, and behavioral indistinguishability of `M_pos`, `M_inv`,
     and `M_null`.
  4. `Vibe.Frontier9.thm_f9_qi_hard_problem_independence_theorem`:
     Proves the Model-Theoretic Independence Theorem: for ANY third-person physical predicate
     `P : PhysicalSystem → Prop`, `P M_pos.phys ↔ P M_inv.phys` and `P M_pos.phys ↔ P M_null.phys`.
     Moreover, for ANY isomorphism-invariant physical theory `Φ : ExperientialModel → Prop` true of
     `M_pos`, `Φ` holds identically for `M_inv` and `M_null`, so NO third-person physical theory
     can entail `Q = Q_pos`, refute `Q_inv`, refute `Q_null`, or even prove `∃ s, Q s ≠ 0` without
     adjoining an explicit psychophysical bridge axiom.
  5. `Vibe.Frontier9.thm_f9_qi_bridge_axiom_uniqueness_under_calibration`:
     Defines Vibe's minimal psychophysical bridge axiom (`AxiomE`: `∀ s, Q s = c_odd_obs s` under
     calibrated `C`-odd observable matching) and proves that adjoining `AxiomE` uniquely determines
     `Q` (`Q₁ = Q₂`), forces exact `C`-odd polarity and zero valence on `C`-fixed states, and
     strictly refutes both `M_inv` and `M_null`.
  6. `Vibe.Frontier9.thm_f9_qi_empirical_pci_valence_orthogonality`:
     Proves exact linear threshold separability (`τ* = (τ_lo + τ_hi) / 2`), exact Wilcoxon /
     Mann-Whitney `AUC = 1` concordance across conscious (`PCI ≥ τ_hi`) vs unconscious
     (`PCI ≤ τ_lo < τ_hi`) strata, exact zero sample covariance and zero Pearson correlation under
     balanced `±V` valence flips within the conscious stratum, classification invariance under
     valence flips, and exact Casali (2013) and Sarasso (2015) threshold calibration witnesses.
- **Tier B (Published Peer-Reviewed Summary-Level Empirical Benchmarks):**
  Cohort summary evaluation and 100,000-trial permutation/power analysis against published human
  PCI and EEG valence/arousal benchmarks in `code/compute/frontiers/empirical-valence-p9-rust/`.
- **Tier C (Honest Experimental & Ontological Boundary):**
  Raw prospective human TMS-EEG laboratory acquisition remains an external experimental step
  governed by the Stage-1 registered report protocol (`note/registered-report-valence-pci.md`),
  and `AxiomE` remains an explicit psychophysical bridge postulate rather than a deduction from
  third-person structure alone.

Zero `sorry`, zero `axiom`, zero `native_decide`, zero `unsafe`, zero `implemented_by`,
zero `open Classical`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Frontier9

/-! ## Section 1: Physical Systems & Structural Isomorphism Invariance -/

/-- Third-person physical system `(State, U, O, R)`:
    - `State : Type`: microscopic physical state space,
    - `U : State → State`: deterministic single-step dynamical update,
    - `O : State → ℝ`: third-person physical observable readout,
    - `R : State → Bool`: third-person behavioral report channel. -/
structure PhysicalSystem where
  State : Type
  U : State → State
  O : State → ℝ
  R : State → Bool

/-- Deterministic `n`-step dynamical trajectory `U^n(s)`. -/
def PhysicalSystem.stepN (sys : PhysicalSystem) : ℕ → sys.State → sys.State
  | 0, s => s
  | n + 1, s => sys.U (sys.stepN n s)

/-- Exact structural isomorphism between two physical systems: a state bijection intertwining
    the dynamical update `U`, physical observable `O`, and behavioral report `R`. -/
structure PhysicalIso (A B : PhysicalSystem) where
  toEquiv : A.State ≃ B.State
  comm_U : ∀ s : A.State, toEquiv (A.U s) = B.U (toEquiv s)
  pres_O : ∀ s : A.State, B.O (toEquiv s) = A.O s
  pres_R : ∀ s : A.State, B.R (toEquiv s) = A.R s

/-- Identity structural isomorphism on any `PhysicalSystem`. -/
def PhysicalIso.refl (A : PhysicalSystem) : PhysicalIso A A where
  toEquiv := Equiv.refl A.State
  comm_U := fun _ => rfl
  pres_O := fun _ => rfl
  pres_R := fun _ => rfl

/-- Inverse structural isomorphism. -/
def PhysicalIso.symm {A B : PhysicalSystem} (φ : PhysicalIso A B) : PhysicalIso B A where
  toEquiv := φ.toEquiv.symm
  comm_U := fun t => by
    apply φ.toEquiv.injective
    rw [φ.toEquiv.apply_symm_apply, φ.comm_U, φ.toEquiv.apply_symm_apply]
  pres_O := fun t => by
    have h := φ.pres_O (φ.toEquiv.symm t)
    rw [φ.toEquiv.apply_symm_apply] at h
    exact h.symm
  pres_R := fun t => by
    have h := φ.pres_R (φ.toEquiv.symm t)
    rw [φ.toEquiv.apply_symm_apply] at h
    exact h.symm

/-- Headline 1 (`F-5`: Structural Isomorphism Preserves All Third-Person Physics):
    For ANY two physical systems `A, B` and ANY structural isomorphism `φ : PhysicalIso A B`,
    both `φ` and its inverse `φ.symm` preserve EVERY `n`-step dynamical trajectory, physical
    observable trace, and third-person behavioral report identically for all `n : ℕ`. -/
theorem thm_f9_qi_structural_isomorphism_preserves_physics :
    ∀ (A B : PhysicalSystem) (φ : PhysicalIso A B) (n : ℕ),
      (∀ s : A.State,
        φ.toEquiv (A.stepN n s) = B.stepN n (φ.toEquiv s) ∧
        B.O (B.stepN n (φ.toEquiv s)) = A.O (A.stepN n s) ∧
        B.R (B.stepN n (φ.toEquiv s)) = A.R (A.stepN n s)) ∧
      (∀ t : B.State,
        φ.toEquiv.symm (B.stepN n t) = A.stepN n (φ.toEquiv.symm t) ∧
        A.O (A.stepN n (φ.toEquiv.symm t)) = B.O (B.stepN n t) ∧
        A.R (A.stepN n (φ.toEquiv.symm t)) = B.R (B.stepN n t)) := by
  intro A B φ n
  have hFwd : ∀ (X Y : PhysicalSystem) (ψ : PhysicalIso X Y) (k : ℕ) (x : X.State),
      ψ.toEquiv (X.stepN k x) = Y.stepN k (ψ.toEquiv x) ∧
      Y.O (Y.stepN k (ψ.toEquiv x)) = X.O (X.stepN k x) ∧
      Y.R (Y.stepN k (ψ.toEquiv x)) = X.R (X.stepN k x) := by
    intro X Y ψ k x
    have hStep : ψ.toEquiv (X.stepN k x) = Y.stepN k (ψ.toEquiv x) := by
      induction k with
      | zero => rfl
      | succ m ih =>
        simp only [PhysicalSystem.stepN]
        rw [ψ.comm_U, ih]
    refine ⟨hStep, ?_, ?_⟩
    · rw [← hStep, ψ.pres_O]
    · rw [← hStep, ψ.pres_R]
  exact ⟨fun s => hFwd A B φ n s, fun t => hFwd B A φ.symm n t⟩


/-! ## Section 2: Experiential Models, Inverted Qualia, and Zombie Witnesses -/

/-- An experiential model extends a third-person `PhysicalSystem` with a first-person qualia /
    signed-valence assignment `Q : phys.State → ℝ`. -/
structure ExperientialModel where
  phys : PhysicalSystem
  Q : phys.State → ℝ

/-- Cyclic order-4 unitary shift `s ↦ (s + 1) mod 4` on `Fin 4`. -/
def canonU (s : Fin 4) : Fin 4 :=
  ⟨(s.val + 1) % 4, Nat.mod_lt _ (by omega)⟩

/-- Inverse cyclic shift `s ↦ (s + 3) mod 4` on `Fin 4`. -/
def canonUInv (s : Fin 4) : Fin 4 :=
  ⟨(s.val + 3) % 4, Nat.mod_lt _ (by omega)⟩

/-- Charge-conjugation involution `s ↦ (s + 2) mod 4` on `Fin 4` (`0 ↔ 2`, `1 ↔ 3`). -/
def canonC (s : Fin 4) : Fin 4 :=
  ⟨(s.val + 2) % 4, Nat.mod_lt _ (by omega)⟩

/-- Symmetric (`C`-even) third-person physical observable on `Fin 4` (`1, 0, 1, 0`). -/
def canonO (s : Fin 4) : ℝ :=
  if s.val % 2 = 0 then 1 else 0

/-- Symmetric (`C`-even) third-person behavioral report on `Fin 4` (`true, false, true, false`). -/
def canonR (s : Fin 4) : Bool :=
  decide (s.val % 2 = 0)

/-- Canonical finite physical system on `Fin 4` with cyclic order-4 dynamics and `C`-even
    observable and behavioral report channels. -/
def canonPhys : PhysicalSystem where
  State := Fin 4
  U := canonU
  O := canonO
  R := canonR

/-- Positive `C`-odd qualia/valence assignment on `Fin 4` (`+1, 0, -1, 0`). -/
def canonQPos (s : Fin 4) : ℝ :=
  if s.val = 0 then 1 else if s.val = 2 then -1 else 0

/-- Inverted `C`-odd qualia/valence assignment on `Fin 4` (`-1, 0, +1, 0`). -/
def canonQInv (s : Fin 4) : ℝ :=
  -canonQPos s

/-- Zero-qualia (zombie) assignment on `Fin 4` (`0, 0, 0, 0`). -/
def canonQNull (_ : Fin 4) : ℝ :=
  0

/-- Explicit finite experiential model with canonical positive `C`-odd qualia. -/
def M_pos : ExperientialModel where
  phys := canonPhys
  Q := canonQPos

/-- Explicit finite experiential model on the identical `PhysicalSystem` with strictly inverted
    qualia (`Q_inv = -Q_pos`). -/
def M_inv : ExperientialModel where
  phys := canonPhys
  Q := canonQInv

/-- Explicit finite zero-qualia (zombie) model on the identical `PhysicalSystem` (`Q_null = 0`). -/
def M_null : ExperientialModel where
  phys := canonPhys
  Q := canonQNull

private theorem canonU_canonUInv (s : Fin 4) : canonU (canonUInv s) = s := by
  have := s.isLt
  ext
  dsimp only [canonU, canonUInv]
  omega

private theorem canonUInv_canonU (s : Fin 4) : canonUInv (canonU s) = s := by
  have := s.isLt
  ext
  dsimp only [canonU, canonUInv]
  omega

private theorem canonO_canonC (s : Fin 4) : canonO (canonC s) = canonO s := by
  unfold canonO canonC
  dsimp only
  have hMod : (s.val + 2) % 4 % 2 = s.val % 2 := by omega
  rw [hMod]

private theorem canonR_canonC (s : Fin 4) : canonR (canonC s) = canonR s := by
  unfold canonR canonC
  dsimp only
  have hMod : (s.val + 2) % 4 % 2 = s.val % 2 := by omega
  rw [hMod]

private theorem canonQPos_zero : canonQPos ⟨0, by omega⟩ = 1 := by
  unfold canonQPos
  simp

private theorem canonQInv_zero : canonQInv ⟨0, by omega⟩ = -1 := by
  unfold canonQInv
  rw [canonQPos_zero]

private theorem canonQNull_zero : canonQNull ⟨0, by omega⟩ = 0 :=
  rfl

private theorem canonQPos_canonC (s : Fin 4) : canonQPos (canonC s) = -canonQPos s := by
  rcases s with ⟨v, hv⟩
  have hv4 : v = 0 ∨ v = 1 ∨ v = 2 ∨ v = 3 := by omega
  rcases hv4 with rfl | rfl | rfl | rfl <;> (unfold canonQPos canonC; simp)

/-- Non-trivial physical automorphism of `canonPhys` induced by the charge-conjugation involution
    `canonC` (`0 ↔ 2`, `1 ↔ 3`). -/
def canonCAuto : PhysicalIso canonPhys canonPhys where
  toEquiv := ⟨canonC, canonC,
    fun (s : Fin 4) => by
      change canonC (canonC s) = s
      have := s.isLt
      exact Fin.ext (by dsimp only [canonC]; omega),
    fun (s : Fin 4) => by
      change canonC (canonC s) = s
      have := s.isLt
      exact Fin.ext (by dsimp only [canonC]; omega)⟩
  comm_U := fun (s : Fin 4) => by
    change canonC (canonU s) = canonU (canonC s)
    have := s.isLt
    exact Fin.ext (by dsimp only [canonC, canonU]; omega)
  pres_O := fun (s : Fin 4) => by
    change canonO (canonC s) = canonO s
    unfold canonO canonC
    dsimp only
    have hMod : (s.val + 2) % 4 % 2 = s.val % 2 := by omega
    rw [hMod]
  pres_R := fun (s : Fin 4) => by
    change canonR (canonC s) = canonR s
    unfold canonR canonC
    dsimp only
    have hMod : (s.val + 2) % 4 % 2 = s.val % 2 := by omega
    rw [hMod]

/-- Headline 2 (`F-5`: Explicit Inverted-Qualia Model Existence):
    `M_pos` and `M_inv` share the exact same `Fin 4` physical system `canonPhys` (bijective cyclic
    order-4 unitary step with no fixed points, non-constant `C`-even observable `O`, and `C`-even
    behavioral report `R`), yet carry strictly inverted and distinct qualia assignments
    (`∀ s, M_inv.Q s = -M_pos.Q s` and `M_inv.Q ≠ M_pos.Q`). Moreover, `canonCAuto` is a
    non-trivial `PhysicalIso` intertwining `M_pos.Q` and `M_inv.Q`. -/
theorem thm_f9_qi_inverted_qualia_model_existence :
    M_pos.phys = canonPhys ∧
    M_inv.phys = canonPhys ∧
    M_pos.phys = M_inv.phys ∧
    Function.Bijective canonPhys.U ∧
    (∀ s : Fin 4, canonPhys.U s ≠ s) ∧
    (∀ s : Fin 4, canonPhys.stepN 4 s = s) ∧
    (∀ s : Fin 4, canonPhys.O (canonC s) = canonPhys.O s) ∧
    (∀ s : Fin 4, canonPhys.R (canonC s) = canonPhys.R s) ∧
    (∀ s : Fin 4, M_inv.Q s = -M_pos.Q s) ∧
    M_inv.Q ≠ M_pos.Q ∧
    (∀ s : Fin 4, M_pos.Q (canonCAuto.toEquiv s) = M_inv.Q s) := by
  have hBij : Function.Bijective canonPhys.U := by
    refine ⟨?_, ?_⟩
    · intro a b h
      change canonU a = canonU b at h
      have hInv := congrArg canonUInv h
      exact (canonUInv_canonU a).symm.trans (hInv.trans (canonUInv_canonU b))
    · intro b
      exact ⟨canonUInv b, canonU_canonUInv b⟩
  have hNoFix : ∀ s : Fin 4, canonPhys.U s ≠ s := by
    intro s h
    have := s.isLt
    have hv := congrArg Fin.val h
    dsimp only [canonPhys, canonU] at hv
    omega
  have hOrd4 : ∀ s : Fin 4, canonPhys.stepN 4 s = s := by
    intro s
    have := s.isLt
    change canonU (canonU (canonU (canonU s))) = s
    apply Fin.ext
    dsimp only [canonU]
    omega
  have hNe : M_inv.Q ≠ M_pos.Q := by
    intro hEq
    have h0 := congrFun hEq ⟨0, by omega⟩
    dsimp only [M_inv, M_pos] at h0
    rw [canonQInv_zero, canonQPos_zero] at h0
    linarith
  refine ⟨rfl, rfl, rfl, hBij, hNoFix, hOrd4, canonO_canonC, canonR_canonC,
    fun _ => rfl, hNe, canonQPos_canonC⟩

/-- Headline 3 (`F-5`: Explicit Zombie Model Existence & Three-Way Physical Indistinguishability):
    `M_null` lives on the exact same `PhysicalSystem` (`canonPhys`) with identically zero qualia
    (`∀ s, M_null.Q s = 0`), is strictly distinct from both `M_pos` and `M_inv`
    (`M_null.Q ≠ M_pos.Q` and `M_null.Q ≠ M_inv.Q`), and produces identical `n`-step trajectories,
    observable traces, and behavioral reports as `M_pos` and `M_inv` for every `n : ℕ` and
    `s : Fin 4`. -/
theorem thm_f9_qi_zombie_model_existence :
    M_null.phys = canonPhys ∧
    M_null.phys = M_pos.phys ∧
    M_null.phys = M_inv.phys ∧
    (∀ s : Fin 4, M_null.Q s = 0) ∧
    M_null.Q ≠ M_pos.Q ∧
    M_null.Q ≠ M_inv.Q ∧
    Nonempty (PhysicalIso M_pos.phys M_inv.phys) ∧
    Nonempty (PhysicalIso M_pos.phys M_null.phys) ∧
    (∀ (n : ℕ) (s : Fin 4),
      M_null.phys.stepN n s = M_pos.phys.stepN n s ∧
      M_null.phys.O (M_null.phys.stepN n s) = M_pos.phys.O (M_pos.phys.stepN n s) ∧
      M_null.phys.R (M_null.phys.stepN n s) = M_pos.phys.R (M_pos.phys.stepN n s) ∧
      M_inv.phys.stepN n s = M_pos.phys.stepN n s ∧
      M_inv.phys.O (M_inv.phys.stepN n s) = M_pos.phys.O (M_pos.phys.stepN n s) ∧
      M_inv.phys.R (M_inv.phys.stepN n s) = M_pos.phys.R (M_pos.phys.stepN n s)) := by
  have hNullPos : M_null.Q ≠ M_pos.Q := by
    intro hEq
    have h0 := congrFun hEq ⟨0, by omega⟩
    dsimp only [M_null, M_pos] at h0
    rw [canonQNull_zero, canonQPos_zero] at h0
    linarith
  have hNullInv : M_null.Q ≠ M_inv.Q := by
    intro hEq
    have h0 := congrFun hEq ⟨0, by omega⟩
    dsimp only [M_null, M_inv] at h0
    rw [canonQNull_zero, canonQInv_zero] at h0
    linarith
  refine ⟨rfl, rfl, rfl, fun _ => rfl, hNullPos, hNullInv,
    ⟨PhysicalIso.refl canonPhys⟩, ⟨PhysicalIso.refl canonPhys⟩,
    fun _ _ => ⟨rfl, rfl, rfl, rfl, rfl, rfl⟩⟩


/-! ## Section 3: Model-Theoretic Hard-Problem Independence Theorem -/

/-- A theory/predicate `Φ` on `ExperientialModel` is purely third-person physical if its truth value
    depends only on the underlying `PhysicalSystem` up to `PhysicalIso`. -/
def IsThirdPersonPhysical (Φ : ExperientialModel → Prop) : Prop :=
  ∀ M₁ M₂ : ExperientialModel, Nonempty (PhysicalIso M₁.phys M₂.phys) → (Φ M₁ ↔ Φ M₂)

/-- Headline 4 (`F-5`: Model-Theoretic Hard-Problem Independence Theorem):
    1. For ANY third-person physical predicate `P : PhysicalSystem → Prop`,
       `P M_pos.phys ↔ P M_inv.phys`, `P M_pos.phys ↔ P M_null.phys`, and
       `P M_inv.phys ↔ P M_null.phys`.
    2. For ANY third-person isomorphism-invariant theory `Φ : ExperientialModel → Prop`:
       - `Φ M_pos ↔ Φ M_inv` and `Φ M_pos ↔ Φ M_null`,
       - Whenever `Φ M_pos` holds, `Φ` CANNOT entail `Q = canonQPos`, CANNOT refute `Q = canonQInv`,
         CANNOT refute `Q = canonQNull`, and CANNOT even entail that qualia are nonzero
         (`∃ s, Q s ≠ 0`).
    Therefore no third-person physical theory can determine qualia or valence polarity without
    adjoining an explicit psychophysical bridge axiom. -/
theorem thm_f9_qi_hard_problem_independence_theorem :
    (∀ P : PhysicalSystem → Prop,
      (P M_pos.phys ↔ P M_inv.phys) ∧
      (P M_pos.phys ↔ P M_null.phys) ∧
      (P M_inv.phys ↔ P M_null.phys)) ∧
    (∀ Φ : ExperientialModel → Prop,
      IsThirdPersonPhysical Φ →
      (Φ M_pos ↔ Φ M_inv) ∧
      (Φ M_pos ↔ Φ M_null) ∧
      (Φ M_pos →
        ¬ (∀ Q : canonPhys.State → ℝ, Φ ⟨canonPhys, Q⟩ → Q = canonQPos) ∧
        ¬ (∀ Q : canonPhys.State → ℝ, Φ ⟨canonPhys, Q⟩ → Q ≠ canonQInv) ∧
        ¬ (∀ Q : canonPhys.State → ℝ, Φ ⟨canonPhys, Q⟩ → Q ≠ canonQNull) ∧
        ¬ (∀ Q : canonPhys.State → ℝ, Φ ⟨canonPhys, Q⟩ → ∃ s : canonPhys.State, Q s ≠ 0))) := by
  refine ⟨?_, ?_⟩
  · intro _
    exact ⟨Iff.rfl, Iff.rfl, Iff.rfl⟩
  · intro Φ hPhys
    have hPosInv : Φ M_pos ↔ Φ M_inv := hPhys M_pos M_inv ⟨PhysicalIso.refl canonPhys⟩
    have hPosNull : Φ M_pos ↔ Φ M_null := hPhys M_pos M_null ⟨PhysicalIso.refl canonPhys⟩
    refine ⟨hPosInv, hPosNull, ?_⟩
    intro hPos
    have hInv : Φ M_inv := hPosInv.mp hPos
    have hNull : Φ M_null := hPosNull.mp hPos
    refine ⟨?_, ?_, ?_, ?_⟩
    · intro hAll
      exact thm_f9_qi_inverted_qualia_model_existence.2.2.2.2.2.2.2.2.2.1 (hAll canonQInv hInv)
    · intro hAll
      exact hAll canonQInv hInv rfl
    · intro hAll
      exact hAll canonQNull hNull rfl
    · intro hAll
      rcases hAll canonQNull hNull with ⟨s, hs⟩
      exact hs rfl


/-! ## Section 4: Calibrated Psychophysical Bridge Axiom (`AxiomE`) Uniqueness -/

/-- Vibe's minimal calibrated psychophysical bridge axiom (`AxiomE`): given a physical system `phys`
    and a calibrated `C`-odd observable `c_odd_obs : phys.State → ℝ`, the first-person qualia
    assignment `Q` matches `c_odd_obs` pointwise. -/
def AxiomE (phys : PhysicalSystem) (c_odd_obs : phys.State → ℝ) (Q : phys.State → ℝ) : Prop :=
  ∀ s : phys.State, Q s = c_odd_obs s

/-- Headline 5 (`F-5`: Bridge Axiom Uniqueness Under Calibrated `C`-Odd Matching):
    1. **Global Uniqueness:** For ANY physical system `phys`, ANY calibrated observable
       `c_odd_obs`, and ANY two qualia assignments `Q₁, Q₂`, satisfying `AxiomE` forces `Q₁ = Q₂`.
    2. **Inherited `C`-Odd Symmetry & Neutral Fixed Points:** Whenever `c_odd_obs` is `C`-odd under
       an involution `C`, any `Q` satisfying `AxiomE` is strictly `C`-odd (`Q (C s) = -Q s`) and
       vanishes at every `C`-fixed state (`C s = s → Q s = 0`).
    3. **General Non-Trivial Refutation of Inverted and Zombie Models:** Whenever `c_odd_obs` is
       nonzero at some state `s₀`, BOTH the inverted assignment `fun s => -c_odd_obs s` and the
       zero-qualia assignment `fun _ => 0` strictly violate `AxiomE`.
    4. **Concrete `canonPhys` Closure:** On `canonPhys` with calibrated `C`-odd observable
       `canonQPos`, `M_pos` satisfies `AxiomE`, BOTH `M_inv` and `M_null` are strictly refuted, and
       `AxiomE canonPhys canonQPos Q ↔ Q = M_pos.Q`. -/
theorem thm_f9_qi_bridge_axiom_uniqueness_under_calibration :
    (∀ (phys : PhysicalSystem) (c_odd_obs Q₁ Q₂ : phys.State → ℝ),
      AxiomE phys c_odd_obs Q₁ → AxiomE phys c_odd_obs Q₂ → Q₁ = Q₂) ∧
    (∀ (phys : PhysicalSystem) (C : phys.State → phys.State) (c_odd_obs Q : phys.State → ℝ),
      (∀ s, c_odd_obs (C s) = -c_odd_obs s) →
      AxiomE phys c_odd_obs Q →
      (∀ s, Q (C s) = -Q s) ∧ (∀ s, C s = s → Q s = 0)) ∧
    (∀ (phys : PhysicalSystem) (c_odd_obs : phys.State → ℝ),
      (∃ s₀ : phys.State, c_odd_obs s₀ ≠ 0) →
      ¬ AxiomE phys c_odd_obs (fun s => -c_odd_obs s) ∧
      ¬ AxiomE phys c_odd_obs (fun _ => 0)) ∧
    (AxiomE canonPhys canonQPos M_pos.Q ∧
     ¬ AxiomE canonPhys canonQPos M_inv.Q ∧
     ¬ AxiomE canonPhys canonQPos M_null.Q ∧
     (∀ Q : canonPhys.State → ℝ, AxiomE canonPhys canonQPos Q ↔ Q = M_pos.Q)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro _phys _c_odd_obs _Q₁ _Q₂ h1 h2
    funext s
    rw [h1 s, h2 s]
  · intro _phys C _c_odd_obs Q hOdd hAx
    have hQOdd : ∀ s, Q (C s) = -Q s := by
      intro s
      rw [hAx (C s), hAx s, hOdd s]
    refine ⟨hQOdd, ?_⟩
    intro s hFix
    have h := hQOdd s
    rw [hFix] at h
    linarith
  · intro _phys _c_odd_obs ⟨s₀, hs₀⟩
    refine ⟨?_, ?_⟩
    · intro hInv
      have h := hInv s₀
      dsimp only at h
      apply hs₀
      linarith
    · intro hNull
      have h := hNull s₀
      dsimp only at h
      exact hs₀ h.symm
  · have hPos : AxiomE canonPhys canonQPos M_pos.Q := fun _ => rfl
    have hNotInv : ¬ AxiomE canonPhys canonQPos M_inv.Q := by
      intro hAx
      have h0 := hAx ⟨0, by omega⟩
      dsimp only [M_inv] at h0
      rw [canonQInv_zero, canonQPos_zero] at h0
      linarith
    have hNotNull : ¬ AxiomE canonPhys canonQPos M_null.Q := by
      intro hAx
      have h0 := hAx ⟨0, by omega⟩
      dsimp only [M_null] at h0
      rw [canonQNull_zero, canonQPos_zero] at h0
      linarith
    refine ⟨hPos, hNotInv, hNotNull, ?_⟩
    intro Q
    constructor
    · intro hAx
      funext s
      exact hAx s
    · intro hEq
      rw [hEq]
      exact hPos


/-! ## Section 5: 2D `(PCI, Valence)` Empirical Separability & Balanced Orthogonality -/

/-- Exact symmetric midpoint threshold `τ* = (τ_lo + τ_hi) / 2`. -/
noncomputable def pciMidThreshold (tau_lo tau_hi : ℝ) : ℝ :=
  (tau_lo + tau_hi) / 2

/-- Headline 6 (`F-5`: Exact 2D `(PCI, Valence)` Separability & Zero-Correlation Orthogonality):
    1. **Exact 100% Linear Separation & Symmetric Margin:**
       For ANY `τ_lo < τ_hi`, the midpoint threshold `τ* = (τ_lo + τ_hi) / 2` satisfies
       `τ_lo < τ* < τ_hi` with exact symmetric margin `(τ_hi - τ_lo) / 2 > 0`, separating EVERY
       conscious observation (`PCI ≥ τ_hi`) from EVERY unconscious observation (`PCI ≤ τ_lo`).
    2. **Exact Finite-Cohort Wilcoxon / Mann-Whitney Dominance (`AUC = 1`):**
       For ANY finite nonempty conscious stratum `C_idx` (`PCI ≥ τ_hi`) and unconscious stratum
       `U_idx` (`PCI ≤ τ_lo`), the concrete pairwise concordance indicator
       `concord c u := if pci_u u < pci_c c then 1 else 0` evaluates to `1` on every pair `(c, u)`
       (since `pci_u u ≤ τ_lo < τ_hi ≤ pci_c c`), so the concordance sum equals
       `|C_idx| · |U_idx|` and normalized `AUC = 1`.
    3. **Exact Zero Covariance, Zero Correlation, & Classification Invariance Under Balanced `±V`
       Valence Flips Within the Conscious Stratum:**
       For ANY finite conscious stratum `ι` equipped with a valence-flip involution `F`
       (`F (F i) = i`, `pci (F i) = pci i`, `val (F i) = -val i`):
       - mean valence vanishes (`∑ i, val i = 0`),
       - centered PCI-Valence sample covariance vanishes identically for ANY centering `μ_pci`
         (`∑ i, (pci i - μ_pci) * val i = 0`),
       - Pearson correlation `(∑ (pci i - μ_pci) * val i) / denom = 0` for every non-degenerate
         denominator `0 < denom`,
       - `E`-axis threshold classification `τ* < pci i` is strictly invariant under `F`.
    4. **Concrete Casali (2013) & Sarasso (2015) Calibration Witnesses:**
       - Casali et al. (2013) unconscious ceiling (NREM/Midazolam/Xenon/Propofol/UWS `≤ 0.31`)
         vs conscious floor (MCS/EMCS/REM/LIS/Wake `≥ 0.32`), midpoint `τ* = 0.315`,
       - Sarasso et al. (2015) Propofol/Xenon anesthesia (`≤ 0.30`) vs Ketamine dream-like
         consciousness (`0.35-0.55`, `≥ 0.35`), midpoint `τ* = 0.325`. -/
theorem thm_f9_qi_empirical_pci_valence_orthogonality :
    (∀ tau_lo tau_hi : ℝ, tau_lo < tau_hi →
      let tau_star := pciMidThreshold tau_lo tau_hi
      tau_lo < tau_star ∧ tau_star < tau_hi ∧
      tau_star - tau_lo = (tau_hi - tau_lo) / 2 ∧
      tau_hi - tau_star = (tau_hi - tau_lo) / 2 ∧
      (∀ pci_u pci_c : ℝ, pci_u ≤ tau_lo → tau_hi ≤ pci_c →
        pci_u < tau_star ∧ tau_star < pci_c ∧ pci_u < pci_c)) ∧
    (∀ {C_idx U_idx : Type} [Fintype C_idx] [Fintype U_idx]
      (pci_c : C_idx → ℝ) (pci_u : U_idx → ℝ)
      (tau_lo tau_hi : ℝ),
      tau_lo < tau_hi →
      0 < Fintype.card C_idx →
      0 < Fintype.card U_idx →
      (∀ c : C_idx, tau_hi ≤ pci_c c) →
      (∀ u : U_idx, pci_u u ≤ tau_lo) →
      let concord : C_idx → U_idx → ℝ := fun c u => if pci_u u < pci_c c then (1 : ℝ) else 0
      (∀ c : C_idx, ∀ u : U_idx, concord c u = 1) ∧
      (∑ c : C_idx, ∑ u : U_idx, concord c u) =
        (Fintype.card C_idx : ℝ) * (Fintype.card U_idx : ℝ) ∧
      (∑ c : C_idx, ∑ u : U_idx, concord c u) /
        ((Fintype.card C_idx : ℝ) * (Fintype.card U_idx : ℝ)) = 1) ∧
    (∀ {ι : Type} [Fintype ι] (F : ι → ι) (pci val : ι → ℝ) (tau_lo tau_hi μ_pci : ℝ),
      (∀ i : ι, F (F i) = i) →
      (∀ i : ι, pci (F i) = pci i) →
      (∀ i : ι, val (F i) = -val i) →
      (∑ i : ι, val i = 0) ∧
      (∑ i : ι, pci i * val i = 0) ∧
      (∑ i : ι, (pci i - μ_pci) * val i = 0) ∧
      (∀ denom : ℝ, 0 < denom → (∑ i : ι, (pci i - μ_pci) * val i) / denom = 0) ∧
      (∀ i : ι, pciMidThreshold tau_lo tau_hi < pci (F i) ↔
        pciMidThreshold tau_lo tau_hi < pci i)) ∧
    (pciMidThreshold (31 / 100) (32 / 100) = 63 / 200 ∧
     (31 / 100 : ℝ) < pciMidThreshold (31 / 100) (32 / 100) ∧
     pciMidThreshold (31 / 100) (32 / 100) < (32 / 100 : ℝ) ∧
     pciMidThreshold (30 / 100) (35 / 100) = 65 / 200 ∧
     (30 / 100 : ℝ) < pciMidThreshold (30 / 100) (35 / 100) ∧
     pciMidThreshold (30 / 100) (35 / 100) < (35 / 100 : ℝ)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro tau_lo tau_hi hLt tau_star
    refine ⟨?_, ?_, ?_, ?_, ?_⟩
    · dsimp only [tau_star, pciMidThreshold]; linarith
    · dsimp only [tau_star, pciMidThreshold]; linarith
    · dsimp only [tau_star, pciMidThreshold]; ring
    · dsimp only [tau_star, pciMidThreshold]; ring
    · intro pci_u pci_c hU hC
      dsimp only [tau_star, pciMidThreshold]
      exact ⟨by linarith, by linarith, by linarith⟩
  · intro C_idx U_idx _ _ pci_c pci_u tau_lo tau_hi hLt hCne hUne hC hU concord
    have hOne : ∀ c : C_idx, ∀ u : U_idx, concord c u = 1 := by
      intro c u
      have hPair : pci_u u < pci_c c := by linarith [hC c, hU u]
      dsimp only [concord]
      simp only [hPair, ↓reduceIte]
    have hSum : ∑ c : C_idx, ∑ u : U_idx, concord c u =
        (Fintype.card C_idx : ℝ) * (Fintype.card U_idx : ℝ) := by
      calc ∑ c : C_idx, ∑ u : U_idx, concord c u
          = ∑ _c : C_idx, ∑ _u : U_idx, (1 : ℝ) :=
              Finset.sum_congr rfl fun c _ => Finset.sum_congr rfl fun u _ => hOne c u
        _ = ∑ _c : C_idx, (Fintype.card U_idx : ℝ) := by
              refine Finset.sum_congr rfl fun _ _ => ?_
              rw [Finset.sum_const, Finset.card_univ, nsmul_eq_mul, mul_one]
        _ = (Fintype.card C_idx : ℝ) * (Fintype.card U_idx : ℝ) := by
              rw [Finset.sum_const, Finset.card_univ, nsmul_eq_mul]
    have hCpos : (0 : ℝ) < (Fintype.card C_idx : ℝ) := by exact_mod_cast hCne
    have hUpos : (0 : ℝ) < (Fintype.card U_idx : ℝ) := by exact_mod_cast hUne
    have hDenNe : (Fintype.card C_idx : ℝ) * (Fintype.card U_idx : ℝ) ≠ 0 :=
      ne_of_gt (mul_pos hCpos hUpos)
    refine ⟨hOne, hSum, ?_⟩
    rw [hSum, div_self hDenNe]
  · intro ι _ F pci val _tau_lo _tau_hi μ_pci hInv hEven hOdd
    let eF : ι ≃ ι := ⟨F, F, hInv, hInv⟩
    have hSumVal : ∑ i : ι, val i = 0 := by
      have hShift : ∑ i : ι, val (F i) = ∑ i : ι, val i := Equiv.sum_comp eF val
      have hNeg : ∑ i : ι, val (F i) = -(∑ i : ι, val i) := by
        rw [← Finset.sum_neg_distrib]
        exact Finset.sum_congr rfl fun i _ => hOdd i
      linarith
    have hSumProd : ∑ i : ι, pci i * val i = 0 := by
      have hShift : ∑ i : ι, pci (F i) * val (F i) = ∑ i : ι, pci i * val i :=
        Equiv.sum_comp eF (fun i => pci i * val i)
      have hNeg : ∑ i : ι, pci (F i) * val (F i) = -(∑ i : ι, pci i * val i) := by
        rw [← Finset.sum_neg_distrib]
        refine Finset.sum_congr rfl fun i _ => ?_
        rw [hEven i, hOdd i]
        ring
      linarith
    have hSumCov : ∑ i : ι, (pci i - μ_pci) * val i = 0 := by
      have hExpand : ∑ i : ι, (pci i - μ_pci) * val i =
          (∑ i : ι, pci i * val i) - μ_pci * (∑ i : ι, val i) := by
        rw [Finset.mul_sum, ← Finset.sum_sub_distrib]
        refine Finset.sum_congr rfl fun i _ => by ring
      rw [hExpand, hSumProd, hSumVal]
      ring
    refine ⟨hSumVal, hSumProd, hSumCov, ?_, ?_⟩
    · intro denom hDenPos
      have hDenNe : denom ≠ 0 := ne_of_gt hDenPos
      rw [div_eq_iff hDenNe, zero_mul]
      exact hSumCov
    · intro i
      rw [hEven i]
  · unfold pciMidThreshold
    refine ⟨by norm_num, by norm_num, by norm_num, by norm_num, by norm_num, by norm_num⟩

end Frontier9
end Vibe

end
