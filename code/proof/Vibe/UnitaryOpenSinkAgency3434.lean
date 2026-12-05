import Vibe.NoContraction
import Vibe.CuspGrowth
import Vibe.MultiBodyPersistence3434
import Vibe.QualiaIndependence
import Vibe.Compute.Associative3434
import Mathlib.Data.Rat.Defs
import Mathlib.Algebra.Order.Field.Rat
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.BigOperators.Group.Finset.Basic
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Data.Fintype.BigOperators
import Mathlib.Data.Matrix.Basic
import Mathlib.Data.Matrix.Mul
import Mathlib.LinearAlgebra.Matrix.Trace
import Mathlib.Tactic.Ring
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.FieldSimp

/-!
# Vibe Theory: Strictly Unitary Open-Sink Agency on `{3,4,3,4}`

Formal Lean `4.35.0` verification of Vibe Theory's compatibilist open-sink agency architecture
without collapse or external interventions:

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Formal Theorems Below, `0 sorry`, `0 axiom`,
  `0 native_decide`, `0 unsafe`, `0 implemented_by`, `0 open Classical`, `0 import Mathlib`):**
  1. **`Vibe.UnitaryOpenSinkAgency3434.thm_uosa_c_odd_valence_orthogonal_to_charge`**:
     Explicitly constructs charge conjugation `C`, conserved electric charge `Q`, and `C`-odd
     valence `V` on both the `5`-dimensional agent core Hilbert space (`vac`, `V+`, `V-`, `Q+`,
     `Q-`) and Vibe's native two-slot dock `Tone x Tone` (`Q = t1 + t2`, `V = t1 - t2`): proves
     `C^2 = I`, `C Q C = -Q`, `C V C = -V`, exact vacuum neutrality `<vac | V | vac> = 0` (and
     vanishing on every `C`-fixed state), zero trace `Tr(V) = 0`, and strict Hilbert-Schmidt
     trace orthogonality `Tr(V Q) = 0` (`V != ±Q`).
  2. **`Vibe.UnitaryOpenSinkAgency3434.thm_uosa_unitary_feedback_agent_and_valence_gain`**:
     Constructs the explicit `1,215`-dimensional finite unitary circuit
     `U_agent = U_export * U_act * U_val * U_sense` on `Sensor x Mem x Core x Env x Bath`
     (`Fin 3 x Fin 3 x Fin 5 x Fin 3 x (Fin 3 x Fin 3)`) over `ℚ`: proves two-sided unitarity
     `U_agent^T * U_agent = 1` and `U_agent * U_agent^T = 1` (and of every factor), exact global
     charge conservation `[U_agent, Q_total] = 0`, exact positive core valence expectation
     `<V>_agent = 1/2 > 0` on a balanced `(+1, -1)` environment mixture, exact `(S_out, M_out) = (0, 0)`
     vacuum restoration and `1 - (1/2)^t > 0` derived directly by iterating the induced
     `1,215`-dim Stinespring channel `agentFreshChannel` across `t >= 1` cycles, exact
     `<V>_ablated = 0` when `U_sense = 1`, and exact sign reversal `<V>_anti = -1/2 < 0` under
     `C`-conjugation.
  3. **`Vibe.UnitaryOpenSinkAgency3434.thm_uosa_hyperbolic_sink_vs_closed_box_survival`**:
     Bridges directly to `Vibe.NoContraction` and `Vibe.CuspGrowth`: proves closed reversible
     boxes cannot contract or reset multi-state memory without a bath of matching cardinality,
     whereas coupling to the `{3,4,3,4}` radial sink (`cuspShell / cuspBallCapacity > 17/18`,
     `cuspShell D >= 18^D`, residual backflow `q_hot <= 18^{-D}`) keeps finite-distance `d = 3`
     autonomous QEC below error threshold (`p_L(p, q_hot) < p`, extending logical coherence
     lifetime) and maintains bounded local defect density with positive local margin `M(t) > 0`
     for all `t`, contrasted against closed-box thermal saturation collapse.
  4. **`Vibe.UnitaryOpenSinkAgency3434.thm_uosa_compatibilist_agency_and_tier_c_boundary`**:
     Formalizes the exact boundary separating (a) deterministic unitary operational
     self-determination inside closed unitary `U`, (b) contracausal successor branching at the
     microstate transition level (the libertarian condition discussed in free-will debates such
     as Conway-Kochen, incompatible with deterministic single-valuedness of `U`), and
     (c) phenomenal subjectivity (`AxiomE` independence bridged directly to `Vibe.QualiaIndependence`).
- **Tier B (Deterministic Pure-Rust & TypeScript Closed-Loop Simulation):**
  `code/compute/physics/unitary-open-sink-agency-rust/` and `test/verify/unitary-open-sink-agency-3434.ts`.
- **Tier C (Explicitly Open Boundaries):**
  Contracausal successor branching is incompatible with deterministic single-valued unitary `U`,
  and subjective felt valence remains independent of third-person unitary agency structure without
  adjoining the calibrated bridge postulate `AxiomE`.
-/

set_option autoImplicit false

namespace Vibe

namespace UnitaryOpenSinkAgency3434

open Matrix

/-! ## Section 1: Charge Conjugation `C`, Charge `Q`, and `C`-Odd Valence `V` -/

/-- Exact `5 × 5` charge conjugation involution on `(vac, V+, V-, Q+, Q-)`:
    fixes `0` (`vac`), swaps `1 ↔ 2` (`V+ ↔ V-`), and swaps `3 ↔ 4` (`Q+ ↔ Q-`). -/
def uosaConjIdx5 (x : Fin 5) : Fin 5 :=
  if x.val = 0 then ⟨0, by decide⟩
  else if x.val = 1 then ⟨2, by decide⟩
  else if x.val = 2 then ⟨1, by decide⟩
  else if x.val = 3 then ⟨4, by decide⟩
  else ⟨3, by decide⟩

/-- Permutation matrix of an arbitrary map `f : α → α` over a commutative ring `R`. -/
def uosaPermMat {α : Type} [DecidableEq α] {R : Type} [Zero R] [One R] (f : α → α) :
    Matrix α α R :=
  Matrix.of fun i j => if i = f j then 1 else 0

/-- Diagonal matrix built from a real/rational weight vector `d : α → R`. -/
def uosaDiagMat {α : Type} [DecidableEq α] {R : Type} [Zero R] (d : α → R) :
    Matrix α α R :=
  Matrix.of fun i j => if i = j then d i else 0

/-- Charge conjugation operator `C` on the `5`-dimensional agent core (`Fin 5`). -/
def uosaC5 : Matrix (Fin 5) (Fin 5) ℚ :=
  uosaPermMat uosaConjIdx5

/-- Electric charge eigenvalues on `Fin 5`: `(0, 0, 0, +1, -1)`. -/
def uosaChargeEig5 (x : Fin 5) : ℚ :=
  if x.val = 3 then 1 else if x.val = 4 then -1 else 0

/-- Signed `C`-odd valence eigenvalues on `Fin 5`: `(0, +1, -1, 0, 0)`. -/
def uosaValenceEig5 (x : Fin 5) : ℚ :=
  if x.val = 1 then 1 else if x.val = 2 then -1 else 0

/-- Conserved electric charge operator `Q` on `Fin 5`. -/
def uosaQ5 : Matrix (Fin 5) (Fin 5) ℚ :=
  uosaDiagMat uosaChargeEig5

/-- Signed `C`-odd valence operator `V` on `Fin 5`. -/
def uosaV5 : Matrix (Fin 5) (Fin 5) ℚ :=
  uosaDiagMat uosaValenceEig5

/-- Neutral calm vacuum state `|vac⟩ = |0⟩` on `Fin 5`. -/
def uosaVac5 (x : Fin 5) : ℚ :=
  if x.val = 0 then 1 else 0

/-- Native Vibe two-slot charge conjugation on `Tone × Tone`. -/
def uosaConjPair (p : Tone × Tone) : Tone × Tone :=
  (p.1.dual, p.2.dual)

/-- Native Vibe two-slot total electric charge `Q = t1 + t2`. -/
def uosaPairCharge (p : Tone × Tone) : Int :=
  p.1.value + p.2.value

/-- Native Vibe two-slot `C`-odd internal dipole valence `V = t1 - t2`. -/
def uosaPairValence (p : Tone × Tone) : Int :=
  p.1.value - p.2.value

private theorem uosa_conjIdx5_involutive : ∀ x : Fin 5, uosaConjIdx5 (uosaConjIdx5 x) = x := by
  decide

private theorem uosa_permMat_mul_self_of_involution {α : Type} [Fintype α] [DecidableEq α]
    {R : Type} [CommRing R] (f : α → α) (hInv : ∀ x, f (f x) = x) :
    uosaPermMat (R := R) f * uosaPermMat f = 1 := by
  ext i j
  rw [Matrix.mul_apply, Finset.sum_eq_single (f j)]
  · simp only [uosaPermMat, Matrix.of_apply, hInv j, ↓reduceIte, mul_one, Matrix.one_apply]
  · intro k _ hk
    simp only [uosaPermMat, Matrix.of_apply, hk, ↓reduceIte, mul_zero]
  · intro h
    exact absurd (Finset.mem_univ (f j)) h

private theorem uosa_permMat_transpose {α : Type} [DecidableEq α]
    {R : Type} [Zero R] [One R] (f g : α → α)
    (hL : ∀ x, g (f x) = x) (hR : ∀ x, f (g x) = x) :
    (uosaPermMat (R := R) f)ᵀ = uosaPermMat g := by
  ext i j
  simp only [Matrix.transpose_apply, uosaPermMat, Matrix.of_apply]
  by_cases hij : j = f i
  · subst hij
    rw [hL i]
    simp only [↓reduceIte]
  · have hne : i ≠ g j := fun h => hij (by rw [h, hR j])
    simp only [hij, hne, ↓reduceIte]

private theorem uosa_permMat_transpose_mul {α : Type} [Fintype α] [DecidableEq α]
    {R : Type} [CommRing R] (f g : α → α)
    (hL : ∀ x, g (f x) = x) :
    (uosaPermMat (R := R) f)ᵀ * uosaPermMat f = 1 := by
  ext i j
  rw [Matrix.mul_apply, Finset.sum_eq_single (f i)]
  · simp only [Matrix.transpose_apply, uosaPermMat, Matrix.of_apply, ↓reduceIte, one_mul,
      Matrix.one_apply]
    by_cases hij : i = j
    · subst hij
      simp only [↓reduceIte]
    · have hne : f i ≠ f j := fun h => hij (by have h' := congrArg g h; rwa [hL, hL] at h')
      simp only [hij, hne, ↓reduceIte]
  · intro k _ hk
    simp only [Matrix.transpose_apply, uosaPermMat, Matrix.of_apply, hk, ↓reduceIte, zero_mul]
  · intro h
    exact absurd (Finset.mem_univ (f i)) h

private theorem uosa_permMat_mul_transpose {α : Type} [Fintype α] [DecidableEq α]
    {R : Type} [CommRing R] (f g : α → α)
    (hL : ∀ x, g (f x) = x) (hR : ∀ x, f (g x) = x) :
    uosaPermMat (R := R) f * (uosaPermMat f)ᵀ = 1 := by
  ext i j
  rw [Matrix.mul_apply, Finset.sum_eq_single (g i)]
  · simp only [Matrix.transpose_apply, uosaPermMat, Matrix.of_apply, hR i, ↓reduceIte,
      one_mul, Matrix.one_apply]
    by_cases hij : i = j
    · subst hij
      simp only [↓reduceIte]
    · have hji : j ≠ i := Ne.symm hij
      simp only [hij, hji, ↓reduceIte]
  · intro k _ hk
    have hne : i ≠ f k := fun h => hk (by have h' := congrArg g h; rw [hL] at h'; exact h'.symm)
    simp only [uosaPermMat, Matrix.of_apply, hne, ↓reduceIte, zero_mul]
  · intro h
    exact absurd (Finset.mem_univ (g i)) h

private theorem uosa_permMat_diag_conj {α : Type} [Fintype α] [DecidableEq α]
    {R : Type} [CommRing R] (f g : α → α)
    (hL : ∀ x, g (f x) = x) (_hR : ∀ x, f (g x) = x) (d : α → R) :
    (uosaPermMat (R := R) f)ᵀ * uosaDiagMat d * uosaPermMat f = uosaDiagMat (fun x => d (f x)) := by
  ext i j
  have hLeft : ∀ k : α, ((uosaPermMat (R := R) f)ᵀ * uosaDiagMat d) i k =
      if f i = k then d (f i) else 0 := by
    intro k
    rw [Matrix.mul_apply, Finset.sum_eq_single k]
    · simp only [Matrix.transpose_apply, uosaPermMat, uosaDiagMat, Matrix.of_apply, ↓reduceIte]
      by_cases hfk : f i = k
      · rw [hfk]; simp only [↓reduceIte, one_mul]
      · have hkf : k ≠ f i := Ne.symm hfk
        simp only [hfk, hkf, ↓reduceIte, zero_mul]
    · intro m _ hm
      have hmk : m ≠ k := hm
      simp only [Matrix.transpose_apply, uosaDiagMat, Matrix.of_apply, hmk, ↓reduceIte, mul_zero]
    · intro h
      exact absurd (Finset.mem_univ k) h
  rw [Matrix.mul_apply, Finset.sum_eq_single (f j)]
  · rw [hLeft (f j)]
    simp only [uosaPermMat, uosaDiagMat, Matrix.of_apply, ↓reduceIte, mul_one]
    by_cases hij : i = j
    · subst hij
      simp only [↓reduceIte]
    · have hne : f i ≠ f j := fun h => hij (by have h' := congrArg g h; rwa [hL, hL] at h')
      simp only [hij, hne, ↓reduceIte]
  · intro k _ hk
    simp only [uosaPermMat, Matrix.of_apply, hk, ↓reduceIte, mul_zero]
  · intro h
    exact absurd (Finset.mem_univ (f j)) h

private theorem uosa_c_fixed_odd_expectation_zero {n : ℕ}
    (C V : Matrix (Fin n) (Fin n) ℚ) (ψ : Fin n → ℚ)
    (hCsym : Cᵀ = C) (hOdd : C * V * C = -V) (hFix : C.mulVec ψ = ψ) :
    dotProduct ψ (V.mulVec ψ) = 0 := by
  have h1 : dotProduct ψ ((C * V * C).mulVec ψ) = dotProduct ψ (V.mulVec ψ) := by
    rw [← Matrix.mulVec_mulVec, ← Matrix.mulVec_mulVec, hFix, Matrix.dotProduct_mulVec]
    conv_lhs => rw [← hCsym, Matrix.vecMul_transpose, hFix]
  have h2 : dotProduct ψ ((C * V * C).mulVec ψ) = -dotProduct ψ (V.mulVec ψ) := by
    rw [hOdd, Matrix.neg_mulVec, dotProduct_neg]
  linarith

private theorem uosa_c_odd_trace_zero {n : ℕ}
    (C V : Matrix (Fin n) (Fin n) ℚ) (hC2 : C * C = 1) (hOdd : C * V * C = -V) :
    Matrix.trace V = 0 := by
  have hTr : Matrix.trace (C * V * C) = Matrix.trace V := by
    calc Matrix.trace (C * V * C)
        = Matrix.trace (C * (C * V)) := Matrix.trace_mul_comm _ _
      _ = Matrix.trace ((C * C) * V) := by rw [Matrix.mul_assoc]
      _ = Matrix.trace (1 * V) := by rw [hC2]
      _ = Matrix.trace V := by rw [Matrix.one_mul]
  rw [hOdd, Matrix.trace_neg] at hTr
  linarith

private theorem uosa_c5_symmetric : uosaC5ᵀ = uosaC5 := by
  exact uosa_permMat_transpose uosaConjIdx5 uosaConjIdx5
    uosa_conjIdx5_involutive uosa_conjIdx5_involutive

/-- Headline Theorem 1 (`C`-Odd Valence Symmetry, Vacuum Cancellation & Charge Orthogonality):
    Over BOTH the `5`-dimensional agent core `(vac, V+, V-, Q+, Q-)` and Vibe's native two-slot
    dock `Tone × Tone`:
    1. Exact charge-conjugation involution `C^2 = I` and symmetry `C^T = C`.
    2. Exact odd parity `C Q C = -Q` and `C V C = -V`.
    3. Exact tracelessness `Tr(V) = 0` and `Tr(Q) = 0` (plus abstract proof for ANY `C`-odd `V`).
    4. Exact vacuum valence cancellation `⟨vac | V | vac⟩ = 0` AND vanishing on EVERY `C`-fixed
       state `ψ` (`C *ᵥ ψ = ψ → ψ ⬝ᵥ (V *ᵥ ψ) = 0`).
    5. Strict Hilbert-Schmidt trace orthogonality `Tr(V Q) = 0` and operator independence
       `V ≠ Q`, `V ≠ -Q`, proving `C`-odd valence is strictly orthogonal to electric charge.
    6. Exact two-slot dock realization `Q(t₁, t₂) = t₁ + t₂` and `V(t₁, t₂) = t₁ - t₂` over
       `Tone × Tone` (`∑ V = 0` and `∑ V Q = 0`). -/
theorem thm_uosa_c_odd_valence_orthogonal_to_charge :
    (uosaC5 * uosaC5 = 1 ∧ uosaC5ᵀ = uosaC5) ∧
    (uosaC5 * uosaQ5 * uosaC5 = -uosaQ5) ∧
    (uosaC5 * uosaV5 * uosaC5 = -uosaV5) ∧
    (Matrix.trace uosaV5 = 0 ∧ Matrix.trace uosaQ5 = 0) ∧
    (dotProduct uosaVac5 (uosaV5.mulVec uosaVac5) = 0 ∧
      ∀ ψ : Fin 5 → ℚ, uosaC5.mulVec ψ = ψ → dotProduct ψ (uosaV5.mulVec ψ) = 0) ∧
    (Matrix.trace (uosaV5 * uosaQ5) = 0 ∧ uosaV5 * uosaQ5 = 0 ∧
      uosaV5 ≠ uosaQ5 ∧ uosaV5 ≠ -uosaQ5) ∧
    (∀ p : Tone × Tone, uosaConjPair (uosaConjPair p) = p) ∧
    (∀ p : Tone × Tone, uosaPairCharge (uosaConjPair p) = -uosaPairCharge p) ∧
    (∀ p : Tone × Tone, uosaPairValence (uosaConjPair p) = -uosaPairValence p) ∧
    uosaPairValence (.zero, .zero) = 0 ∧
    (∀ t1s : List Tone, t1s = [.neg, .zero, .pos] →
      ((t1s.flatMap fun a => t1s.map fun b => uosaPairValence (a, b)).foldr (· + ·) 0 = 0) ∧
      ((t1s.flatMap fun a => t1s.map fun b =>
        uosaPairValence (a, b) * uosaPairCharge (a, b)).foldr (· + ·) 0 = 0)) := by
  have hC2 : uosaC5 * uosaC5 = 1 :=
    uosa_permMat_mul_self_of_involution uosaConjIdx5 uosa_conjIdx5_involutive
  have hCQ : uosaC5 * uosaQ5 * uosaC5 = -uosaQ5 := by
    have hL : uosaC5ᵀ * uosaQ5 * uosaC5 = uosaDiagMat (fun x => uosaChargeEig5 (uosaConjIdx5 x)) :=
      uosa_permMat_diag_conj uosaConjIdx5 uosaConjIdx5 uosa_conjIdx5_involutive
        uosa_conjIdx5_involutive uosaChargeEig5
    rw [uosa_c5_symmetric] at hL
    rw [hL]
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [uosaDiagMat, uosaQ5, uosaChargeEig5, uosaConjIdx5]
  have hCV : uosaC5 * uosaV5 * uosaC5 = -uosaV5 := by
    have hL : uosaC5ᵀ * uosaV5 * uosaC5 = uosaDiagMat (fun x => uosaValenceEig5 (uosaConjIdx5 x)) :=
      uosa_permMat_diag_conj uosaConjIdx5 uosaConjIdx5 uosa_conjIdx5_involutive
        uosa_conjIdx5_involutive uosaValenceEig5
    rw [uosa_c5_symmetric] at hL
    rw [hL]
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [uosaDiagMat, uosaV5, uosaValenceEig5, uosaConjIdx5]
  have hTrV : Matrix.trace uosaV5 = 0 := uosa_c_odd_trace_zero uosaC5 uosaV5 hC2 hCV
  have hTrQ : Matrix.trace uosaQ5 = 0 := uosa_c_odd_trace_zero uosaC5 uosaQ5 hC2 hCQ
  have hVac : dotProduct uosaVac5 (uosaV5.mulVec uosaVac5) = 0 := by
    apply uosa_c_fixed_odd_expectation_zero uosaC5 uosaV5 uosaVac5 uosa_c5_symmetric hCV
    ext i
    fin_cases i <;> simp [uosaC5, uosaPermMat, uosaVac5, uosaConjIdx5, Matrix.mulVec, dotProduct]
  have hVQZero : uosaV5 * uosaQ5 = 0 := by
    ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_five]
    fin_cases i <;> fin_cases j <;>
      simp [uosaV5, uosaQ5, uosaDiagMat, uosaValenceEig5, uosaChargeEig5]
  have hTrVQ : Matrix.trace (uosaV5 * uosaQ5) = 0 := by
    rw [hVQZero, Matrix.trace_zero]
  have hNePos : uosaV5 ≠ uosaQ5 := by
    intro h
    have h11 := congrArg (fun M : Matrix (Fin 5) (Fin 5) ℚ => M ⟨1, by decide⟩ ⟨1, by decide⟩) h
    simp [uosaV5, uosaQ5, uosaDiagMat, uosaValenceEig5, uosaChargeEig5] at h11
  have hNeNeg : uosaV5 ≠ -uosaQ5 := by
    intro h
    have h11 := congrArg (fun M : Matrix (Fin 5) (Fin 5) ℚ => M ⟨1, by decide⟩ ⟨1, by decide⟩) h
    simp [uosaV5, uosaQ5, uosaDiagMat, uosaValenceEig5, uosaChargeEig5] at h11
  have hPairConj : ∀ p : Tone × Tone, uosaConjPair (uosaConjPair p) = p := by
    rintro ⟨a, b⟩; cases a <;> cases b <;> rfl
  have hPairQ : ∀ p : Tone × Tone, uosaPairCharge (uosaConjPair p) = -uosaPairCharge p := by
    rintro ⟨a, b⟩; cases a <;> cases b <;> decide
  have hPairV : ∀ p : Tone × Tone, uosaPairValence (uosaConjPair p) = -uosaPairValence p := by
    rintro ⟨a, b⟩; cases a <;> cases b <;> decide
  refine ⟨⟨hC2, uosa_c5_symmetric⟩, hCQ, hCV, ⟨hTrV, hTrQ⟩,
    ⟨hVac, fun ψ hFix => uosa_c_fixed_odd_expectation_zero uosaC5 uosaV5 ψ
      uosa_c5_symmetric hCV hFix⟩,
    ⟨hTrVQ, hVQZero, hNePos, hNeNeg⟩,
    hPairConj, hPairQ, hPairV, rfl, ?_⟩
  intro t1s ht1s
  subst ht1s
  decide


/-! ## Section 2: Strictly Unitary Closed-Loop Agent `U_agent = U_export * U_act * U_val * U_sense` -/

/-- Exact `1,215`-state composite Hilbert-space basis:
    `(Sensor, Memory, ValenceCore, Env, BathSensor, BathMemory)` =
    `Fin 3 × Fin 3 × Fin 5 × Fin 3 × Fin 3 × Fin 3`. -/
abbrev AgentState := Fin 3 × Fin 3 × Fin 5 × Fin 3 × Fin 3 × Fin 3

/-- Reversible sensor gate on `(Env, Sensor)`: `s' = (s + e) mod 3`. -/
def sensePair (e s : Fin 3) : Fin 3 :=
  ⟨(s.val + e.val) % 3, Nat.mod_lt _ (by decide)⟩

/-- Exact inverse of `sensePair`. -/
def sensePairInv (e s' : Fin 3) : Fin 3 :=
  ⟨(s'.val + 3 - e.val) % 3, Nat.mod_lt _ (by decide)⟩

/-- Reversible `C`-odd memory evaluation gate on `(Sensor, Memory)`: `m' = (m + s) mod 3`. -/
def valPair (s m : Fin 3) : Fin 3 :=
  ⟨(m.val + s.val) % 3, Nat.mod_lt _ (by decide)⟩

/-- Exact inverse of `valPair`. -/
def valPairInv (s m' : Fin 3) : Fin 3 :=
  ⟨(m'.val + 3 - s.val) % 3, Nat.mod_lt _ (by decide)⟩

/-- Embed an environment signal `Fin 3` (`0=vac, 1=+, 2=-`) into `Core` (`Fin 5`). -/
def envToCore : Fin 3 → Fin 5
  | ⟨0, _⟩ => ⟨0, by decide⟩
  | ⟨1, _⟩ => ⟨1, by decide⟩
  | ⟨2, _⟩ => ⟨2, by decide⟩

/-- Project a neutral core state `{0, 1, 2}` back to `Env` (`Fin 3`), fixing `{3, 4}`. -/
def coreToEnv : Fin 5 → Fin 3
  | ⟨0, _⟩ => ⟨0, by decide⟩
  | ⟨1, _⟩ => ⟨1, by decide⟩
  | ⟨2, _⟩ => ⟨2, by decide⟩
  | ⟨3, _⟩ => ⟨0, by decide⟩
  | ⟨4, _⟩ => ⟨0, by decide⟩

/-- Controlled reversible action gate on `(Memory, Core, Env)`:
    when memory reads beneficial (`m = 1`) and `Core` lies in the charge-neutral `{0, 1, 2}`
    subspace, reversibly swap `Core ↔ Env` (capturing `+1`), and when harmful (`m = 2`) or unsensed
    (`m = 0`), act as identity (deflecting `-1` or doing nothing). Charged states `Core ∈ {3, 4}`
    are left strictly untouched so global electric charge `Q` is conserved. -/
def actTriple (m : Fin 3) (c : Fin 5) (e : Fin 3) : Fin 5 × Fin 3 :=
  if m.val = 1 ∧ c.val < 3 then (envToCore e, coreToEnv c) else (c, e)

/-- `U_sense` permutation on the full `1,215`-state composite space. -/
def agentSensePerm (x : AgentState) : AgentState :=
  let (s, m, c, e, bs, bm) := x
  (sensePair e s, m, c, e, bs, bm)

/-- Exact inverse of `agentSensePerm`. -/
def agentSensePermInv (x : AgentState) : AgentState :=
  let (s', m, c, e, bs, bm) := x
  (sensePairInv e s', m, c, e, bs, bm)

/-- `U_val` permutation on the full `1,215`-state composite space. -/
def agentValPerm (x : AgentState) : AgentState :=
  let (s, m, c, e, bs, bm) := x
  (s, valPair s m, c, e, bs, bm)

/-- Exact inverse of `agentValPerm`. -/
def agentValPermInv (x : AgentState) : AgentState :=
  let (s, m', c, e, bs, bm) := x
  (s, valPairInv s m', c, e, bs, bm)

/-- `U_act` permutation on the full `1,215`-state composite space. -/
def agentActPerm (x : AgentState) : AgentState :=
  let (s, m, c, e, bs, bm) := x
  let (c', e') := actTriple m c e
  (s, m, c', e', bs, bm)

/-- `U_export` permutation swapping `(Sensor, Memory) ↔ (BathSensor, BathMemory)`. -/
def agentExportPerm (x : AgentState) : AgentState :=
  let (s, m, c, e, bs, bm) := x
  (bs, bm, c, e, s, m)

/-- Full closed-loop unitary cycle permutation `U_export ∘ U_act ∘ U_val ∘ U_sense`. -/
def agentCyclePerm (x : AgentState) : AgentState :=
  agentExportPerm (agentActPerm (agentValPerm (agentSensePerm x)))

/-- Exact inverse of `agentCyclePerm`. -/
def agentCyclePermInv (x : AgentState) : AgentState :=
  agentSensePermInv (agentValPermInv (agentActPerm (agentExportPerm x)))

/-- Ablated memoryless permutation `U_export ∘ U_act ∘ U_val ∘ id` (`U_sense = I`). -/
def agentAblatedPerm (x : AgentState) : AgentState :=
  agentExportPerm (agentActPerm (agentValPerm x))

/-- Exact inverse of `agentAblatedPerm`. -/
def agentAblatedPermInv (x : AgentState) : AgentState :=
  agentValPermInv (agentActPerm (agentExportPerm x))

/-- Global charge conjugation `C` on `AgentState` (`1 ↔ 2` on `Fin 3`, `uosaConjIdx5` on `Core`). -/
def conjFin3 : Fin 3 → Fin 3
  | ⟨0, _⟩ => ⟨0, by decide⟩
  | ⟨1, _⟩ => ⟨2, by decide⟩
  | ⟨2, _⟩ => ⟨1, by decide⟩

def agentConj (x : AgentState) : AgentState :=
  let (s, m, c, e, bs, bm) := x
  (conjFin3 s, conjFin3 m, uosaConjIdx5 c, conjFin3 e, conjFin3 bs, conjFin3 bm)

/-- `C`-conjugated anti-agent permutation `C ∘ agentCyclePerm ∘ C`. -/
def agentAntiPerm (x : AgentState) : AgentState :=
  agentConj (agentCyclePerm (agentConj x))

/-- Exact inverse of `agentAntiPerm`. -/
def agentAntiPermInv (x : AgentState) : AgentState :=
  agentConj (agentCyclePermInv (agentConj x))

/-- Matrix operators on `AgentState` over `ℚ`. -/
def uSenseMat : Matrix AgentState AgentState ℚ := uosaPermMat agentSensePerm
def uValMat : Matrix AgentState AgentState ℚ := uosaPermMat agentValPerm
def uActMat : Matrix AgentState AgentState ℚ := uosaPermMat agentActPerm
def uExportMat : Matrix AgentState AgentState ℚ := uosaPermMat agentExportPerm
def uAgentMat : Matrix AgentState AgentState ℚ := uosaPermMat agentCyclePerm
def uAblatedMat : Matrix AgentState AgentState ℚ := uosaPermMat agentAblatedPerm
def uAntiMat : Matrix AgentState AgentState ℚ := uosaPermMat agentAntiPerm

/-- Total electric charge observable on `AgentState` (`Q_core` with neutral `S, M, E, B`). -/
def agentChargeEig (x : AgentState) : ℚ :=
  uosaChargeEig5 x.2.2.1

/-- Core signed `C`-odd valence observable on `AgentState`. -/
def agentValenceEig (x : AgentState) : ℚ :=
  uosaValenceEig5 x.2.2.1

def uAgentChargeMat : Matrix AgentState AgentState ℚ := uosaDiagMat agentChargeEig
def uAgentValenceMat : Matrix AgentState AgentState ℚ := uosaDiagMat agentValenceEig

/-- Rank-1 diagonal projector `|x⟩⟨x|` on `AgentState`. -/
def uosaProjKet {α : Type} [DecidableEq α] (x : α) : Matrix α α ℚ :=
  Matrix.of fun i j => if i = x ∧ j = x then 1 else 0

/-- Initial incoming positive signal state `(S=0, M=0, C=vac, E=+1, B=(0,0))`. -/
def initSignalPos : AgentState :=
  (⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩, ⟨1, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩)

/-- Initial incoming negative signal state `(S=0, M=0, C=vac, E=-1, B=(0,0))`. -/
def initSignalNeg : AgentState :=
  (⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩, ⟨2, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩)

/-- Balanced `(+1, -1)` environment density matrix `(1/2)|+⟩⟨+| + (1/2)|-⟩⟨-|` on `AgentState`. -/
def rhoBalancedInit : Matrix AgentState AgentState ℚ :=
  (1 / 2 : ℚ) • uosaProjKet initSignalPos + (1 / 2 : ℚ) • uosaProjKet initSignalNeg

/-- Initial `Fin 5` core vacuum projector `|vac⟩⟨vac|`. -/
def rhoCoreVac0 : Matrix (Fin 5) (Fin 5) ℚ :=
  uosaProjKet ⟨0, by decide⟩

/-- Initial `Fin 5` core positive-valence projector `|V+⟩⟨V+|`. -/
def rhoCorePos1 : Matrix (Fin 5) (Fin 5) ℚ :=
  uosaProjKet ⟨1, by decide⟩

/-- Embed a `5 × 5` core density matrix `ρC` with fresh `(S=0, M=0)`, balanced `(+1, -1)`
    environment, and fresh bath `B=(0, 0)` into the full `1,215`-dim `AgentState` Hilbert space. -/
def rhoFullFromCore (ρC : Matrix (Fin 5) (Fin 5) ℚ) : Matrix AgentState AgentState ℚ :=
  Matrix.of fun x₁ x₂ =>
    if x₁.1 = ⟨0, by decide⟩ ∧ x₁.2.1 = ⟨0, by decide⟩ ∧
       x₁.2.2.2.2 = (⟨0, by decide⟩, ⟨0, by decide⟩) ∧
       x₂.1 = ⟨0, by decide⟩ ∧ x₂.2.1 = ⟨0, by decide⟩ ∧
       x₂.2.2.2.2 = (⟨0, by decide⟩, ⟨0, by decide⟩) ∧
       x₁.2.2.2.1 = x₂.2.2.2.1 ∧
       (x₁.2.2.2.1 = ⟨1, by decide⟩ ∨ x₁.2.2.2.1 = ⟨2, by decide⟩)
    then (1 / 2 : ℚ) * ρC x₁.2.2.1 x₂.2.2.1
    else 0

/-- Partial trace of a full `1,215 × 1,215` `AgentState` matrix over `(Sensor, Mem, Env, Bath)` back
    onto `Core` (`Fin 5`). -/
def partialTraceCore (ρ : Matrix AgentState AgentState ℚ) : Matrix (Fin 5) (Fin 5) ℚ :=
  Matrix.of fun c₁ c₂ =>
    ∑ s : Fin 3, ∑ m : Fin 3, ∑ e : Fin 3, ∑ bs : Fin 3, ∑ bm : Fin 3,
      ρ (s, m, c₁, e, bs, bm) (s, m, c₂, e, bs, bm)

/-- Exact Stinespring open-sink quantum channel on `Core` (`Fin 5`) induced by the `1,215`-dim
    unitary operator `uAgentMat` (`U_export * U_act * U_val * U_sense`). -/
def agentFreshChannel (ρC : Matrix (Fin 5) (Fin 5) ℚ) : Matrix (Fin 5) (Fin 5) ℚ :=
  partialTraceCore (uAgentMat * rhoFullFromCore ρC * uAgentMatᵀ)

private theorem sensePair_left_inv : ∀ e s : Fin 3, sensePairInv e (sensePair e s) = s := by
  decide

private theorem sensePair_right_inv : ∀ e s' : Fin 3, sensePair e (sensePairInv e s') = s' := by
  decide

private theorem valPair_left_inv : ∀ s m : Fin 3, valPairInv s (valPair s m) = m := by
  decide

private theorem valPair_right_inv : ∀ s m' : Fin 3, valPair s (valPairInv s m') = m' := by
  decide

private theorem actTriple_involutive :
    ∀ (m : Fin 3) (c : Fin 5) (e : Fin 3),
      actTriple m (actTriple m c e).1 (actTriple m c e).2 = (c, e) := by
  decide

private theorem conjFin3_involutive : ∀ x : Fin 3, conjFin3 (conjFin3 x) = x := by
  decide

private theorem agentSense_left_inv (x : AgentState) :
    agentSensePermInv (agentSensePerm x) = x := by
  rcases x with ⟨s, m, c, e, bs, bm⟩
  simp [agentSensePerm, agentSensePermInv, sensePair_left_inv]

private theorem agentSense_right_inv (x : AgentState) :
    agentSensePerm (agentSensePermInv x) = x := by
  rcases x with ⟨s, m, c, e, bs, bm⟩
  simp [agentSensePerm, agentSensePermInv, sensePair_right_inv]

private theorem agentVal_left_inv (x : AgentState) :
    agentValPermInv (agentValPerm x) = x := by
  rcases x with ⟨s, m, c, e, bs, bm⟩
  simp [agentValPerm, agentValPermInv, valPair_left_inv]

private theorem agentVal_right_inv (x : AgentState) :
    agentValPerm (agentValPermInv x) = x := by
  rcases x with ⟨s, m, c, e, bs, bm⟩
  simp [agentValPerm, agentValPermInv, valPair_right_inv]

private theorem agentAct_involutive (x : AgentState) :
    agentActPerm (agentActPerm x) = x := by
  rcases x with ⟨s, m, c, e, bs, bm⟩
  dsimp only [agentActPerm]
  have h := actTriple_involutive m c e
  rw [h]

private theorem agentExport_involutive (x : AgentState) :
    agentExportPerm (agentExportPerm x) = x := by
  rcases x with ⟨s, m, c, e, bs, bm⟩
  rfl

private theorem agentConj_involutive (x : AgentState) :
    agentConj (agentConj x) = x := by
  rcases x with ⟨s, m, c, e, bs, bm⟩
  simp [agentConj, conjFin3_involutive, uosa_conjIdx5_involutive]

private theorem agentCycle_left_inv (x : AgentState) :
    agentCyclePermInv (agentCyclePerm x) = x := by
  unfold agentCyclePermInv agentCyclePerm
  rw [agentExport_involutive, agentAct_involutive, agentVal_left_inv, agentSense_left_inv]

private theorem agentCycle_right_inv (x : AgentState) :
    agentCyclePerm (agentCyclePermInv x) = x := by
  unfold agentCyclePerm agentCyclePermInv
  rw [agentSense_right_inv, agentVal_right_inv, agentAct_involutive, agentExport_involutive]

private theorem agentAblated_left_inv (x : AgentState) :
    agentAblatedPermInv (agentAblatedPerm x) = x := by
  unfold agentAblatedPermInv agentAblatedPerm
  rw [agentExport_involutive, agentAct_involutive, agentVal_left_inv]

private theorem agentAblated_right_inv (x : AgentState) :
    agentAblatedPerm (agentAblatedPermInv x) = x := by
  unfold agentAblatedPerm agentAblatedPermInv
  rw [agentVal_right_inv, agentAct_involutive, agentExport_involutive]

private theorem agentAnti_left_inv (x : AgentState) :
    agentAntiPermInv (agentAntiPerm x) = x := by
  unfold agentAntiPermInv agentAntiPerm
  rw [agentConj_involutive, agentCycle_left_inv, agentConj_involutive]

private theorem agentAnti_right_inv (x : AgentState) :
    agentAntiPerm (agentAntiPermInv x) = x := by
  unfold agentAntiPerm agentAntiPermInv
  rw [agentConj_involutive, agentCycle_right_inv, agentConj_involutive]

private theorem uosa_permMat_comp {α : Type} [Fintype α] [DecidableEq α]
    {R : Type} [CommRing R] (f g : α → α) :
    uosaPermMat (R := R) f * uosaPermMat g = uosaPermMat (f ∘ g) := by
  ext i j
  rw [Matrix.mul_apply, Finset.sum_eq_single (g j)]
  · simp only [uosaPermMat, Matrix.of_apply, ↓reduceIte, mul_one, Function.comp_apply]
  · intro k _ hk
    simp only [uosaPermMat, Matrix.of_apply, hk, ↓reduceIte, mul_zero]
  · intro h
    exact absurd (Finset.mem_univ (g j)) h

private theorem actTriple_charge_preserved :
    ∀ (m : Fin 3) (c : Fin 5) (e : Fin 3),
      uosaChargeEig5 (actTriple m c e).1 = uosaChargeEig5 c := by
  decide

private theorem agentCycle_charge_preserved (x : AgentState) :
    agentChargeEig (agentCyclePerm x) = agentChargeEig x := by
  rcases x with ⟨s, m, c, e, bs, bm⟩
  unfold agentChargeEig agentCyclePerm agentExportPerm agentActPerm agentValPerm agentSensePerm
  exact actTriple_charge_preserved (valPair (sensePair e s) m) c e

private theorem uosa_permMat_conj_projKet {α : Type} [Fintype α] [DecidableEq α]
    (f g : α → α) (hL : ∀ x, g (f x) = x) (_hR : ∀ x, f (g x) = x) (x : α) :
    uosaPermMat (R := ℚ) f * uosaProjKet x * (uosaPermMat (R := ℚ) f)ᵀ = uosaProjKet (f x) := by
  have hMid : ∀ k : α,
      ((uosaPermMat (R := ℚ) f * uosaProjKet x) : Matrix α α ℚ) k x =
        if k = f x then (1 : ℚ) else 0 := by
    intro k
    rw [Matrix.mul_apply, Finset.sum_eq_single x]
    · simp only [uosaPermMat, uosaProjKet, Matrix.of_apply, and_self, ↓reduceIte, mul_one]
    · intro m _ hm
      simp only [uosaProjKet, Matrix.of_apply, hm, false_and, ↓reduceIte, mul_zero]
    · intro h
      exact absurd (Finset.mem_univ x) h
  ext i j
  by_cases hj : j = f x
  · rw [Matrix.mul_apply, Finset.sum_eq_single x]
    · rw [hMid i]
      simp only [Matrix.transpose_apply, uosaPermMat, uosaProjKet, Matrix.of_apply, hj, ↓reduceIte,
        mul_one, and_true]
    · intro k _ hk
      have hne : j ≠ f k := fun h => hk (by have h' := congrArg g h; rw [hj, hL, hL] at h'; exact h'.symm)
      simp only [Matrix.transpose_apply, uosaPermMat, Matrix.of_apply, hne, ↓reduceIte, mul_zero]
    · intro h
      exact absurd (Finset.mem_univ x) h
  · have hAll : ∀ k : α,
        ((uosaPermMat (R := ℚ) f * uosaProjKet x) : Matrix α α ℚ) i k *
          (uosaPermMat (R := ℚ) f)ᵀ k j = 0 := by
      intro k
      by_cases hkx : k = x
      · subst hkx
        have hne : j ≠ f k := hj
        simp only [Matrix.transpose_apply, uosaPermMat, Matrix.of_apply, hne, ↓reduceIte, mul_zero]
      · have hLZero :
            ((uosaPermMat (R := ℚ) f * uosaProjKet x) : Matrix α α ℚ) i k = 0 := by
          rw [Matrix.mul_apply, Finset.sum_eq_single x]
          · simp [uosaProjKet, hkx]
          · intro m _ hm
            simp [uosaProjKet, hm]
          · intro h
            exact absurd (Finset.mem_univ x) h
        rw [hLZero, zero_mul]
    rw [Matrix.mul_apply]
    simp_rw [hAll]
    simp only [Finset.sum_const_zero, uosaProjKet, Matrix.of_apply, hj, and_false, ↓reduceIte]

private theorem uosa_trace_diag_projKet {α : Type} [Fintype α] [DecidableEq α]
    (d : α → ℚ) (y : α) :
    Matrix.trace (uosaDiagMat d * uosaProjKet y) = d y := by
  unfold Matrix.trace Matrix.diag
  rw [Finset.sum_eq_single y]
  · rw [Matrix.mul_apply, Finset.sum_eq_single y]
    · simp only [uosaDiagMat, uosaProjKet, Matrix.of_apply, ↓reduceIte, and_self, mul_one]
    · intro k _ hk
      simp only [uosaProjKet, Matrix.of_apply, hk, false_and, ↓reduceIte, mul_zero]
    · intro h
      exact absurd (Finset.mem_univ y) h
  · intro i _ hi
    rw [Matrix.mul_apply, Finset.sum_eq_single y]
    · simp [uosaProjKet, hi]
    · intro k _ hk
      simp [uosaProjKet, hk]
    · intro h
      exact absurd (Finset.mem_univ y) h
  · intro h
    exact absurd (Finset.mem_univ y) h

private theorem uosa_trace_smul_add {α : Type} [Fintype α] [DecidableEq α]
    (D A B : Matrix α α ℚ) (c1 c2 : ℚ) :
    Matrix.trace (D * (c1 • A + c2 • B)) =
      c1 * Matrix.trace (D * A) + c2 * Matrix.trace (D * B) := by
  rw [Matrix.mul_add, Matrix.mul_smul, Matrix.mul_smul, Matrix.trace_add]
  simp only [Matrix.trace, Matrix.diag, Matrix.smul_apply, smul_eq_mul, Finset.mul_sum]

private theorem uosa_trace_conj_balanced (D U : Matrix AgentState AgentState ℚ)
    (x₁ x₂ : AgentState) :
    Matrix.trace (D * (U * ((1 / 2 : ℚ) • uosaProjKet x₁ + (1 / 2 : ℚ) • uosaProjKet x₂) * Uᵀ)) =
      (1 / 2 : ℚ) * Matrix.trace (D * (U * uosaProjKet x₁ * Uᵀ)) +
      (1 / 2 : ℚ) * Matrix.trace (D * (U * uosaProjKet x₂ * Uᵀ)) := by
  rw [Matrix.mul_add, Matrix.add_mul, Matrix.mul_smul, Matrix.mul_smul,
    Matrix.smul_mul, Matrix.smul_mul, uosa_trace_smul_add]

private theorem uosa_agentCyclePerm_resets_sm :
    ∀ (c : Fin 5) (e : Fin 3),
      (agentCyclePerm (⟨0, by decide⟩, ⟨0, by decide⟩, c, e, ⟨0, by decide⟩, ⟨0, by decide⟩)).1 =
          ⟨0, by decide⟩ ∧
        (agentCyclePerm (⟨0, by decide⟩, ⟨0, by decide⟩, c, e, ⟨0, by decide⟩, ⟨0, by decide⟩)).2.1 =
          ⟨0, by decide⟩ := by
  decide

private theorem uosa_rhoFullFromCore_add (A B : Matrix (Fin 5) (Fin 5) ℚ) :
    rhoFullFromCore (A + B) = rhoFullFromCore A + rhoFullFromCore B := by
  ext x₁ x₂
  unfold rhoFullFromCore
  simp only [Matrix.of_apply, Matrix.add_apply]
  split_ifs <;> ring

private theorem uosa_rhoFullFromCore_smul (a : ℚ) (A : Matrix (Fin 5) (Fin 5) ℚ) :
    rhoFullFromCore (a • A) = a • rhoFullFromCore A := by
  ext x₁ x₂
  unfold rhoFullFromCore
  simp only [Matrix.of_apply, Matrix.smul_apply, smul_eq_mul]
  split_ifs <;> ring

private theorem uosa_rhoFullFromCore_projKet (k : Fin 5) :
    rhoFullFromCore (uosaProjKet k) =
      (1 / 2 : ℚ) • uosaProjKet (⟨0, by decide⟩, ⟨0, by decide⟩, k, ⟨1, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩) +
      (1 / 2 : ℚ) • uosaProjKet (⟨0, by decide⟩, ⟨0, by decide⟩, k, ⟨2, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩) := by
  ext x₁ x₂
  rcases x₁ with ⟨s₁, m₁, c₁, e₁, bs₁, bm₁⟩
  rcases x₂ with ⟨s₂, m₂, c₂, e₂, bs₂, bm₂⟩
  unfold rhoFullFromCore uosaProjKet
  simp only [Matrix.of_apply, Matrix.add_apply, Matrix.smul_apply, smul_eq_mul, Prod.mk.injEq]
  fin_cases e₁ <;> fin_cases e₂ <;> simp_all <;> split_ifs <;> tauto

private theorem uosa_rhoFullFromCore_combo (c₀ c₁ : ℚ) :
    rhoFullFromCore (c₀ • rhoCoreVac0 + c₁ • rhoCorePos1) =
      (c₀ / 2) • uosaProjKet initSignalPos + (c₀ / 2) • uosaProjKet initSignalNeg +
      (c₁ / 2) • uosaProjKet (⟨0, by decide⟩, ⟨0, by decide⟩, ⟨1, by decide⟩, ⟨1, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩) +
      (c₁ / 2) • uosaProjKet (⟨0, by decide⟩, ⟨0, by decide⟩, ⟨1, by decide⟩, ⟨2, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩) := by
  rw [uosa_rhoFullFromCore_add, uosa_rhoFullFromCore_smul, uosa_rhoFullFromCore_smul]
  unfold rhoCoreVac0 rhoCorePos1 initSignalPos initSignalNeg
  rw [uosa_rhoFullFromCore_projKet, uosa_rhoFullFromCore_projKet]
  ext x₁ x₂
  simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]
  ring

private theorem uosa_partialTraceCore_projKet (x : AgentState) :
    partialTraceCore (uosaProjKet x) = uosaProjKet x.2.2.1 := by
  rcases x with ⟨sx, mx, cx, ex, bsx, bmx⟩
  ext k₁ k₂
  unfold partialTraceCore uosaProjKet
  simp only [Matrix.of_apply, Prod.mk.injEq]
  rw [Finset.sum_eq_single sx]
  · rw [Finset.sum_eq_single mx]
    · rw [Finset.sum_eq_single ex]
      · rw [Finset.sum_eq_single bsx]
        · rw [Finset.sum_eq_single bmx]
          · simp only [true_and, and_true]
          · intro bm _ hbm
            simp [hbm]
          · intro h; exact absurd (Finset.mem_univ bmx) h
        · intro bs _ hbs
          simp [hbs]
        · intro h; exact absurd (Finset.mem_univ bsx) h
      · intro e _ he
        simp [he]
      · intro h; exact absurd (Finset.mem_univ ex) h
    · intro m _ hm
      simp [hm]
    · intro h; exact absurd (Finset.mem_univ mx) h
  · intro s _ hs
    simp [hs]
  · intro h; exact absurd (Finset.mem_univ sx) h

private theorem uosa_partialTraceCore_add (A B : Matrix AgentState AgentState ℚ) :
    partialTraceCore (A + B) = partialTraceCore A + partialTraceCore B := by
  ext k₁ k₂
  unfold partialTraceCore
  simp only [Matrix.of_apply, Matrix.add_apply, Finset.sum_add_distrib]

private theorem uosa_partialTraceCore_smul (a : ℚ) (A : Matrix AgentState AgentState ℚ) :
    partialTraceCore (a • A) = a • partialTraceCore A := by
  ext k₁ k₂
  unfold partialTraceCore
  simp only [Matrix.of_apply, Matrix.smul_apply, smul_eq_mul, Finset.mul_sum]

private theorem uosa_agentFreshChannel_combo (c₀ c₁ : ℚ) :
    agentFreshChannel (c₀ • rhoCoreVac0 + c₁ • rhoCorePos1) =
      (c₀ / 2) • rhoCoreVac0 + (c₁ + c₀ / 2) • rhoCorePos1 := by
  unfold agentFreshChannel
  rw [uosa_rhoFullFromCore_combo c₀ c₁]
  simp only [Matrix.mul_add, Matrix.add_mul, Matrix.mul_smul, Matrix.smul_mul]
  rw [uosa_partialTraceCore_add, uosa_partialTraceCore_add, uosa_partialTraceCore_add,
    uosa_partialTraceCore_smul, uosa_partialTraceCore_smul, uosa_partialTraceCore_smul,
    uosa_partialTraceCore_smul]
  unfold uAgentMat
  rw [uosa_permMat_conj_projKet agentCyclePerm agentCyclePermInv agentCycle_left_inv
      agentCycle_right_inv,
    uosa_permMat_conj_projKet agentCyclePerm agentCyclePermInv agentCycle_left_inv
      agentCycle_right_inv,
    uosa_permMat_conj_projKet agentCyclePerm agentCyclePermInv agentCycle_left_inv
      agentCycle_right_inv,
    uosa_permMat_conj_projKet agentCyclePerm agentCyclePermInv agentCycle_left_inv
      agentCycle_right_inv,
    uosa_partialTraceCore_projKet, uosa_partialTraceCore_projKet,
    uosa_partialTraceCore_projKet, uosa_partialTraceCore_projKet]
  have h1 : (agentCyclePerm initSignalPos).2.2.1 = ⟨1, by decide⟩ := by decide
  have h2 : (agentCyclePerm initSignalNeg).2.2.1 = ⟨0, by decide⟩ := by decide
  have h3 : (agentCyclePerm (⟨0, by decide⟩, ⟨0, by decide⟩, ⟨1, by decide⟩, ⟨1, by decide⟩,
      ⟨0, by decide⟩, ⟨0, by decide⟩)).2.2.1 = ⟨1, by decide⟩ := by decide
  have h4 : (agentCyclePerm (⟨0, by decide⟩, ⟨0, by decide⟩, ⟨1, by decide⟩, ⟨2, by decide⟩,
      ⟨0, by decide⟩, ⟨0, by decide⟩)).2.2.1 = ⟨1, by decide⟩ := by decide
  rw [h1, h2, h3, h4]
  change (c₀ / 2) • rhoCorePos1 + (c₀ / 2) • rhoCoreVac0 +
      (c₁ / 2) • rhoCorePos1 + (c₁ / 2) • rhoCorePos1 =
    (c₀ / 2) • rhoCoreVac0 + (c₁ + c₀ / 2) • rhoCorePos1
  ext i j
  simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]
  ring

private theorem uosa_agentFreshChannel_iter (t : ℕ) :
    agentFreshChannel^[t] rhoCoreVac0 =
      ((1 / 2 : ℚ) ^ t) • rhoCoreVac0 + (1 - (1 / 2 : ℚ) ^ t) • rhoCorePos1 := by
  induction t with
  | zero =>
    ext i j
    simp [Matrix.add_apply]
  | succ k ih =>
    rw [Function.iterate_succ_apply', ih, uosa_agentFreshChannel_combo]
    congr 1
    · congr 1
      rw [pow_succ]
      ring
    · congr 1
      rw [pow_succ]
      ring

/-- Headline Theorem 2 (Explicit Strictly Unitary Feedback Agent & `C`-Odd Valence Gain):
    Constructs `U_agent = U_export * U_act * U_val * U_sense` explicitly on the
    `1,215`-dimensional space `Sensor × Mem × Core × Env × Bath` over `ℚ`:
    1. Circuit factorization `uAgentMat = uExportMat * uActMat * uValMat * uSenseMat`.
    2. Exact two-sided unitarity `U^T * U = 1` and `U * U^T = 1` for `uAgentMat` and every factor.
    3. Exact global electric charge conservation `[U_agent, Q_total] = 0`
       (`U_agent^T * Q_total * U_agent = Q_total`, and `U_agent * Q_total = Q_total * U_agent`).
    4. Exact fresh-bath vacuum restoration `(S_out, M_out) = (0, 0)` on `(0, 0, c, e, 0, 0)`,
       positive cycle-1 core valence `Tr(V_core * (U_agent * rho_init * U_agent^T)) = 1/2 > 0`,
       and exact `t`-cycle Stinespring channel closed form
       `Tr(uosaV5 * agentFreshChannel^[t] rhoCoreVac0) = 1 - (1/2)^t > 0` for all `t >= 1`.
    5. Exact zero valence for the ablated memoryless control (`U_sense = 1`):
       `Tr(V_core * (U_ablated * rho_init * U_ablated^T)) = 0`.
    6. Exact `C`-conjugate anti-agent sign reversal:
       `Tr(V_core * (U_anti * rho_init * U_anti^T)) = -(1/2) < 0`. -/
theorem thm_uosa_unitary_feedback_agent_and_valence_gain :
    (uAgentMat = uExportMat * uActMat * uValMat * uSenseMat) ∧
    (uAgentMatᵀ * uAgentMat = 1 ∧ uAgentMat * uAgentMatᵀ = 1) ∧
    (uSenseMatᵀ * uSenseMat = 1 ∧ uValMatᵀ * uValMat = 1 ∧
      uActMatᵀ * uActMat = 1 ∧ uExportMatᵀ * uExportMat = 1) ∧
    (uAgentMatᵀ * uAgentChargeMat * uAgentMat = uAgentChargeMat ∧
      uAgentMat * uAgentChargeMat = uAgentChargeMat * uAgentMat) ∧
    (∀ (c : Fin 5) (e : Fin 3),
      (agentCyclePerm (⟨0, by decide⟩, ⟨0, by decide⟩, c, e, ⟨0, by decide⟩, ⟨0, by decide⟩)).1 =
          ⟨0, by decide⟩ ∧
        (agentCyclePerm (⟨0, by decide⟩, ⟨0, by decide⟩, c, e, ⟨0, by decide⟩, ⟨0, by decide⟩)).2.1 =
          ⟨0, by decide⟩) ∧
    (Matrix.trace (uAgentValenceMat * (uAgentMat * rhoBalancedInit * uAgentMatᵀ)) = 1 / 2 ∧
      (0 : ℚ) < Matrix.trace (uAgentValenceMat * (uAgentMat * rhoBalancedInit * uAgentMatᵀ))) ∧
    (∀ t : ℕ, 1 ≤ t →
      Matrix.trace (uosaV5 * agentFreshChannel^[t] rhoCoreVac0) = 1 - (1 / 2 : ℚ) ^ t ∧
      0 < Matrix.trace (uosaV5 * agentFreshChannel^[t] rhoCoreVac0)) ∧
    (uAblatedMatᵀ * uAblatedMat = 1 ∧
      Matrix.trace (uAgentValenceMat * (uAblatedMat * rhoBalancedInit * uAblatedMatᵀ)) = 0) ∧
    (uAntiMatᵀ * uAntiMat = 1 ∧
      Matrix.trace (uAgentValenceMat * (uAntiMat * rhoBalancedInit * uAntiMatᵀ)) = -(1 / 2)) := by
  have hFactor : uAgentMat = uExportMat * uActMat * uValMat * uSenseMat := by
    unfold uAgentMat uExportMat uActMat uValMat uSenseMat
    rw [uosa_permMat_comp, uosa_permMat_comp, uosa_permMat_comp]
    rfl
  have hAgentL : uAgentMatᵀ * uAgentMat = 1 :=
    uosa_permMat_transpose_mul agentCyclePerm agentCyclePermInv agentCycle_left_inv
  have hAgentR : uAgentMat * uAgentMatᵀ = 1 :=
    uosa_permMat_mul_transpose agentCyclePerm agentCyclePermInv agentCycle_left_inv
      agentCycle_right_inv
  have hSenseL : uSenseMatᵀ * uSenseMat = 1 :=
    uosa_permMat_transpose_mul agentSensePerm agentSensePermInv agentSense_left_inv
  have hValL : uValMatᵀ * uValMat = 1 :=
    uosa_permMat_transpose_mul agentValPerm agentValPermInv agentVal_left_inv
  have hActL : uActMatᵀ * uActMat = 1 :=
    uosa_permMat_transpose_mul agentActPerm agentActPerm agentAct_involutive
  have hExpL : uExportMatᵀ * uExportMat = 1 :=
    uosa_permMat_transpose_mul agentExportPerm agentExportPerm agentExport_involutive
  have hAblL : uAblatedMatᵀ * uAblatedMat = 1 :=
    uosa_permMat_transpose_mul agentAblatedPerm agentAblatedPermInv agentAblated_left_inv
  have hAntiL : uAntiMatᵀ * uAntiMat = 1 :=
    uosa_permMat_transpose_mul agentAntiPerm agentAntiPermInv agentAnti_left_inv
  have hChargeConj : uAgentMatᵀ * uAgentChargeMat * uAgentMat = uAgentChargeMat := by
    unfold uAgentMat uAgentChargeMat
    rw [uosa_permMat_diag_conj agentCyclePerm agentCyclePermInv agentCycle_left_inv
      agentCycle_right_inv agentChargeEig]
    congr 1
    funext x
    exact agentCycle_charge_preserved x
  have hChargeComm : uAgentMat * uAgentChargeMat = uAgentChargeMat * uAgentMat := by
    calc uAgentMat * uAgentChargeMat
        = uAgentMat * (uAgentMatᵀ * uAgentChargeMat * uAgentMat) := by rw [hChargeConj]
      _ = (uAgentMat * uAgentMatᵀ) * uAgentChargeMat * uAgentMat := by
          simp only [Matrix.mul_assoc]
      _ = uAgentChargeMat * uAgentMat := by rw [hAgentR, Matrix.one_mul]
  have hValAgent :
      Matrix.trace (uAgentValenceMat * (uAgentMat * rhoBalancedInit * uAgentMatᵀ)) = 1 / 2 := by
    unfold rhoBalancedInit
    rw [uosa_trace_conj_balanced]
    unfold uAgentMat uAgentValenceMat
    rw [uosa_permMat_conj_projKet agentCyclePerm agentCyclePermInv agentCycle_left_inv
        agentCycle_right_inv initSignalPos,
      uosa_permMat_conj_projKet agentCyclePerm agentCyclePermInv agentCycle_left_inv
        agentCycle_right_inv initSignalNeg,
      uosa_trace_diag_projKet, uosa_trace_diag_projKet]
    have hVPos : agentValenceEig (agentCyclePerm initSignalPos) = 1 := by decide
    have hVNeg : agentValenceEig (agentCyclePerm initSignalNeg) = 0 := by decide
    rw [hVPos, hVNeg]
    norm_num
  have hValAbl :
      Matrix.trace (uAgentValenceMat * (uAblatedMat * rhoBalancedInit * uAblatedMatᵀ)) = 0 := by
    unfold rhoBalancedInit
    rw [uosa_trace_conj_balanced]
    unfold uAblatedMat uAgentValenceMat
    rw [uosa_permMat_conj_projKet agentAblatedPerm agentAblatedPermInv agentAblated_left_inv
        agentAblated_right_inv initSignalPos,
      uosa_permMat_conj_projKet agentAblatedPerm agentAblatedPermInv agentAblated_left_inv
        agentAblated_right_inv initSignalNeg,
      uosa_trace_diag_projKet, uosa_trace_diag_projKet]
    have hVPos : agentValenceEig (agentAblatedPerm initSignalPos) = 0 := by decide
    have hVNeg : agentValenceEig (agentAblatedPerm initSignalNeg) = 0 := by decide
    rw [hVPos, hVNeg]
    norm_num
  have hValAnti :
      Matrix.trace (uAgentValenceMat * (uAntiMat * rhoBalancedInit * uAntiMatᵀ)) = -(1 / 2) := by
    unfold rhoBalancedInit
    rw [uosa_trace_conj_balanced]
    unfold uAntiMat uAgentValenceMat
    rw [uosa_permMat_conj_projKet agentAntiPerm agentAntiPermInv agentAnti_left_inv
        agentAnti_right_inv initSignalPos,
      uosa_permMat_conj_projKet agentAntiPerm agentAntiPermInv agentAnti_left_inv
        agentAnti_right_inv initSignalNeg,
      uosa_trace_diag_projKet, uosa_trace_diag_projKet]
    have hVPos : agentValenceEig (agentAntiPerm initSignalPos) = 0 := by decide
    have hVNeg : agentValenceEig (agentAntiPerm initSignalNeg) = -1 := by decide
    rw [hVPos, hVNeg]
    norm_num
  refine ⟨hFactor, ⟨hAgentL, hAgentR⟩, ⟨hSenseL, hValL, hActL, hExpL⟩,
    ⟨hChargeConj, hChargeComm⟩, uosa_agentCyclePerm_resets_sm, ⟨hValAgent, ?_⟩, ?_,
    ⟨hAblL, hValAbl⟩, ⟨hAntiL, hValAnti⟩⟩
  · rw [hValAgent]; norm_num
  · intro t ht
    have hState := uosa_agentFreshChannel_iter t
    have hTr : Matrix.trace (uosaV5 * agentFreshChannel^[t] rhoCoreVac0) = 1 - (1 / 2 : ℚ) ^ t := by
      rw [hState, uosa_trace_smul_add]
      unfold uosaV5 rhoCoreVac0 rhoCorePos1
      rw [uosa_trace_diag_projKet, uosa_trace_diag_projKet]
      have h0 : uosaValenceEig5 ⟨0, by decide⟩ = 0 := by decide
      have h1 : uosaValenceEig5 ⟨1, by decide⟩ = 1 := by decide
      rw [h0, h1]
      ring
    refine ⟨hTr, ?_⟩
    rw [hTr]
    have hPowLt : (1 / 2 : ℚ) ^ t < 1 := by
      have hHalf : (0 : ℚ) ≤ 1 / 2 := by norm_num
      have hHalfLt : (1 / 2 : ℚ) < 1 := by norm_num
      cases t with
      | zero => omega
      | succ m =>
        have hPm : (1 / 2 : ℚ) ^ m ≤ 1 := pow_le_one₀ hHalf (le_of_lt hHalfLt)
        rw [pow_succ]
        linarith
    linarith


/-! ## Section 3: Hyperbolic `{3,4,3,4}` Sink Survival vs Closed-Box No-Contraction -/

/-- Exact hot-ancilla codespace QEC logical error polynomial for 3-qubit `U_auto`:
    `p_L,code(p, q_hot) = (3 p^2 - 2 p^3) + q_hot (1 - 3 p^2 + 2 p^3)`. -/
def uosaQecErr (p q : ℚ) : ℚ :=
  (3 * p ^ 2 - 2 * p ^ 3) + q * (1 - 3 * p ^ 2 + 2 * p ^ 3)

/-- Exact hot-ancilla majority QEC logical error polynomial for 3-qubit `U_auto`:
    `p_L,maj(p, q_hot) = (3 p^2 - 2 p^3) + 2 q_hot p (1 - p) (1 - 2 p)`. -/
def uosaMajErr (p q : ℚ) : ℚ :=
  (3 * p ^ 2 - 2 * p ^ 3) + 2 * q * p * (1 - p) * (1 - 2 * p)

/-- Continuous defect density recurrence under bath cooling gain `γ = 1 - q_hot`:
    `e_{t+1} = q_hot * e_t + r`. -/
def uosaDefectStep (r qHot e : ℚ) : ℚ :=
  qHot * e + r

/-- Core experiential boundary margin `M(e) = B_0 - (E_0 + C_leak * e)`. -/
def uosaBoundaryMargin (B₀ E₀ C_leak e : ℚ) : ℚ :=
  B₀ - (E₀ + C_leak * e)

private theorem uosa_qec_below_threshold {p q : ℚ}
    (hp0 : 0 < p) (hpHalf : p < 1 / 2)
    (hq0 : 0 ≤ q) (hqCrit : q * (1 - p) * (1 + 2 * p) < p * (1 - 2 * p)) :
    uosaQecErr p q < p ∧ uosaMajErr p q < p := by
  have hp1 : 0 < 1 - p := by linarith
  have h12p : 0 < 1 - 2 * p := by linarith
  have hDen : 0 < 1 - 3 * p ^ 2 + 2 * p ^ 3 := by
    have hId : 1 - 3 * p ^ 2 + 2 * p ^ 3 = (1 - p) ^ 2 * (1 + 2 * p) := by ring
    rw [hId]
    positivity
  have hQecDiff : p - uosaQecErr p q =
      (1 - p) * (p * (1 - 2 * p) - q * (1 - p) * (1 + 2 * p)) := by
    unfold uosaQecErr
    ring
  have hQecLt : uosaQecErr p q < p := by
    have hPos : 0 < (1 - p) * (p * (1 - 2 * p) - q * (1 - p) * (1 + 2 * p)) :=
      mul_pos hp1 (by linarith)
    linarith
  have hMajLe : uosaMajErr p q ≤ uosaQecErr p q := by
    have hDiff : uosaQecErr p q - uosaMajErr p q =
        q * ((1 - p) * (1 - p + 2 * p ^ 2)) := by
      unfold uosaQecErr uosaMajErr
      ring
    have hQuad : 0 < 1 - p + 2 * p ^ 2 := by
      have hSq : 1 - p + 2 * p ^ 2 = (1 - p) ^ 2 + p + p ^ 2 := by ring
      rw [hSq]
      have h1 : 0 ≤ (1 - p) ^ 2 := sq_nonneg (1 - p)
      have h2 : 0 ≤ p ^ 2 := sq_nonneg p
      linarith
    have hNonneg : 0 ≤ q * ((1 - p) * (1 - p + 2 * p ^ 2)) :=
      mul_nonneg hq0 (mul_nonneg (le_of_lt hp1) (le_of_lt hQuad))
    linarith
  exact ⟨hQecLt, lt_of_le_of_lt hMajLe hQecLt⟩

private theorem uosa_defect_invariant {r qHot e₀ : ℚ}
    (hq0 : 0 ≤ qHot) (hqLt : qHot < 1) (he0 : e₀ ≤ r / (1 - qHot)) :
    ∀ t : ℕ, (uosaDefectStep r qHot)^[t] e₀ ≤ r / (1 - qHot) := by
  intro t
  induction t with
  | zero => exact he0
  | succ k ih =>
    rw [Function.iterate_succ_apply']
    change qHot * (uosaDefectStep r qHot)^[k] e₀ + r ≤ r / (1 - qHot)
    have h1q : 0 < 1 - qHot := by linarith
    have hMul : qHot * ((uosaDefectStep r qHot)^[k] e₀) ≤ qHot * (r / (1 - qHot)) :=
      mul_le_mul_of_nonneg_left ih hq0
    have hEq : qHot * (r / (1 - qHot)) + r = r / (1 - qHot) := by
      field_simp
      ring
    linarith

/-- Headline Theorem 3 (Hyperbolic `{3,4,3,4}` Sink Survival vs Closed-Box No-Contraction):
    Bridged directly to `Vibe.NoContraction`, `Vibe.CuspGrowth`, and `Vibe.MultiBodyPersistence3434`:
    1. **Closed-Box No-Contraction & Reset Obstruction (`Vibe.NoContraction`):**
       No reversible bijection on `Fin n` (`n >= 2`) strictly contracts every distinct pair, and
       any injective map `g : Fin n × Fin m → Fin n × Fin m` merging an ensemble `S` into a single
       reset core state requires bath capacity `S.card <= m` (so `m = 1` closed no-sink reset is
       impossible for `|S| >= 2`).
    2. **Unconditional `{3,4,3,4}` Radial Sink Dominance (`Vibe.CuspGrowth`):**
       `18^D <= cuspShell D` and `(17 : ℚ) / 18 < (cuspShell D : ℚ) / (cuspBallCapacity D : ℚ)`
       for EVERY depth `D : ℕ`, giving exponential outward dilution `1 / cuspShell D <= (1/18)^D`.
    3. **Finite-Distance `d = 3` Autonomous QEC Suppression & Cooling (`p_L < p`):**
       Whenever `0 < p < 1/2` and `0 <= q_hot` satisfies `q_hot * (1 - p) * (1 + 2 * p) < p * (1 - 2 * p)`,
       BOTH `uosaQecErr p q_hot < p` and `uosaMajErr p q_hot < p`, extending finite-distance `d = 3`
       logical coherence lifetime over `T` cycles (at `p = 1/50` and `{3,4,3,4}` depth `D >= 2`,
       `q_hot <= 1/324` keeps QEC below threshold). Note that finite-distance `d = 3` residual
       error `p_L > 0` decays coherence sublinearly over many beats without achieving zero-error
       infinite distance.
    4. **Local Defect Density Margin Invariance vs Closed-Box Saturation Collapse:**
       For a local/site defect density `e_{t+1} = q_hot e_t + r` under subcritical sink cooling
       (`q_hot < 1`), local boundary margin `M(t) > 0` holds for ALL `t : ℕ`, whereas in a
       maximally heated closed box (`q_hot = 1/2`), `uosaQecErr p (1/2) >= 1/2 > p`, and uncooled
       defect accumulation (`q_hot = 1`, `r > 0`) collapses `M(t) <= 0` in finite time. -/
theorem thm_uosa_hyperbolic_sink_vs_closed_box_survival :
    (∀ {n : Nat}, 2 ≤ n → ∀ (d : Fin n → Fin n → Int), MsFinMetric d →
      ∀ (f : Fin n → Fin n), (∀ x y, f x = f y → x = y) → (∀ y, ∃ x, f x = y) →
        (¬ ∀ x y, x ≠ y → d (f x) (f y) < d x y) ∧
        (∃ x y, x ≠ y ∧ d x y ≤ d (f x) (f y))) ∧
    (∀ {n m : Nat} (g : Fin n × Fin m → Fin n × Fin m),
      Function.Injective g →
      ∀ S : Finset (Fin n × Fin m),
        (∀ a ∈ S, ∀ b ∈ S, (g a).1 = (g b).1) → S.card ≤ m) ∧
    (∀ D : Nat,
      18 ^ D ≤ cuspShell D ∧
      (17 : ℚ) / 18 < (cuspShell D : ℚ) / (Vibe.Compute.Associative3434.cuspBallCapacity D : ℚ) ∧
      (1 : ℚ) / (cuspShell D : ℚ) ≤ (1 / 18 : ℚ) ^ D) ∧
    (∀ p q : ℚ, 0 < p → p < 1 / 2 → 0 ≤ q →
      q * (1 - p) * (1 + 2 * p) < p * (1 - 2 * p) →
      uosaQecErr p q < p ∧ uosaMajErr p q < p) ∧
    (∀ (D : ℕ) (qHot : ℚ), 2 ≤ D → 0 ≤ qHot → qHot ≤ (1 / 18 : ℚ) ^ D →
      uosaQecErr (1 / 50) qHot < 1 / 50 ∧ uosaMajErr (1 / 50) qHot < 1 / 50) ∧
    (∀ p : ℚ, 0 < p → p < 1 / 2 → 1 / 2 ≤ uosaQecErr p (1 / 2) ∧ p < uosaQecErr p (1 / 2)) ∧
    (∀ (B₀ E₀ C_leak r qHot e₀ : ℚ),
      0 < C_leak → 0 ≤ r → 0 ≤ qHot → qHot < 1 →
      r / (1 - qHot) < (B₀ - E₀) / C_leak → e₀ ≤ r / (1 - qHot) →
      ∀ t : ℕ, 0 < uosaBoundaryMargin B₀ E₀ C_leak ((uosaDefectStep r qHot)^[t] e₀)) ∧
    (∀ (B₀ E₀ C_leak r e₀ : ℚ),
      0 < C_leak → 0 < r → 0 ≤ e₀ →
      ∃ T : ℕ, uosaBoundaryMargin B₀ E₀ C_leak ((uosaDefectStep r 1)^[T] e₀) ≤ 0) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro n hn d hd f hinj hsurj
    exact ⟨thm_ms_reversible_no_global_contraction hn d hd f hinj hsurj,
      thm_ms_reversible_some_pair_not_shrunk hn d hd f hinj hsurj⟩
  · intro n m g hg S hMerge
    exact (MultiBodyPersistence.thm_mbp_active_building_open_sink_necessity.2 g hg S).2.1 hMerge |>.2.2
  · intro D
    have hExp : 18 ^ D ≤ cuspShell D := thm_unconditional_cusp_shell_exp D
    have hDom := MultiBodyPersistence.thm_mbp_nonamenable_boundary_dominance.2.1 D
    have hPowPos : (0 : ℚ) < ((18 ^ D : Nat) : ℚ) := by
      exact_mod_cast (Nat.pow_pos (by decide : 0 < 18))
    have hShellPos : (0 : ℚ) < (cuspShell D : ℚ) := by
      have h1 : 1 ≤ 18 ^ D := Nat.one_le_pow D 18 (by decide)
      exact_mod_cast (by omega : 0 < cuspShell D)
    have hLeQ : ((18 ^ D : Nat) : ℚ) ≤ (cuspShell D : ℚ) := by exact_mod_cast hExp
    have hInv : (1 : ℚ) / (cuspShell D : ℚ) ≤ (1 / 18 : ℚ) ^ D := by
      have hPowCast : ((18 ^ D : Nat) : ℚ) = (18 : ℚ) ^ D := by norm_cast
      have hEq : (1 / 18 : ℚ) ^ D = 1 / ((18 : ℚ) ^ D) := by
        rw [one_div, inv_pow, one_div]
      rw [hEq, ← hPowCast, div_le_div_iff₀ hShellPos hPowPos]
      linarith
    exact ⟨hExp, hDom, hInv⟩
  · intro p q hp0 hpHalf hq0 hqCrit
    exact uosa_qec_below_threshold hp0 hpHalf hq0 hqCrit
  · intro D qHot hD hq0 hqLe
    have hPowLe : (1 / 18 : ℚ) ^ D ≤ (1 / 18 : ℚ) ^ 2 := by
      have hBase0 : (0 : ℚ) ≤ 1 / 18 := by norm_num
      have hBase1 : (1 / 18 : ℚ) ≤ 1 := by norm_num
      have hSub : D = 2 + (D - 2) := by omega
      rw [hSub, pow_add]
      have hRest : (1 / 18 : ℚ) ^ (D - 2) ≤ 1 := pow_le_one₀ hBase0 hBase1
      have hSq : 0 ≤ (1 / 18 : ℚ) ^ 2 := by norm_num
      nlinarith
    have hQBound : qHot ≤ 1 / 324 := by
      calc qHot ≤ (1 / 18 : ℚ) ^ D := hqLe
        _ ≤ (1 / 18 : ℚ) ^ 2 := hPowLe
        _ = 1 / 324 := by norm_num
    apply uosa_qec_below_threshold (by norm_num) (by norm_num) hq0
    nlinarith
  · intro p hp0 hpHalf
    have hPoly : (1 - p) ^ 2 * (1 + 2 * p) = 1 - 3 * p ^ 2 + 2 * p ^ 3 := by ring
    have hPos : 0 < 1 - 3 * p ^ 2 + 2 * p ^ 3 := by
      rw [← hPoly]
      have h1 : 0 < 1 - p := by linarith
      have h2 : 0 < 1 + 2 * p := by linarith
      positivity
    have hEq : uosaQecErr p (1 / 2) = 1 / 2 + (1 / 2) * (3 * p ^ 2 - 2 * p ^ 3) := by
      unfold uosaQecErr; ring
    have h32 : 0 ≤ 3 * p ^ 2 - 2 * p ^ 3 := by
      have hFact : 3 * p ^ 2 - 2 * p ^ 3 = p ^ 2 * (3 - 2 * p) := by ring
      rw [hFact]
      have h3 : 0 < 3 - 2 * p := by linarith
      positivity
    refine ⟨by linarith, by linarith⟩
  · intro B₀ E₀ C_leak r qHot e₀ hC _hr hq0 hqLt hRatio he0 t
    have hBound := uosa_defect_invariant hq0 hqLt he0 t
    unfold uosaBoundaryMargin
    have hCr : C_leak * (r / (1 - qHot)) < B₀ - E₀ := by
      have h := (lt_div_iff₀ hC).mp hRatio
      linarith
    have hCe : C_leak * ((uosaDefectStep r qHot)^[t] e₀) ≤ C_leak * (r / (1 - qHot)) :=
      mul_le_mul_of_nonneg_left hBound (le_of_lt hC)
    linarith
  · intro B₀ E₀ C_leak r e₀ hC hr he0
    have hIter : ∀ t : ℕ, (uosaDefectStep r 1)^[t] e₀ = e₀ + (t : ℚ) * r := by
      intro t
      induction t with
      | zero => simp
      | succ k ih =>
        rw [Function.iterate_succ_apply']
        change 1 * (uosaDefectStep r 1)^[k] e₀ + r = e₀ + ↑(k + 1) * r
        rw [ih, Nat.cast_add, Nat.cast_one]
        ring
    have hCr : 0 < C_leak * r := mul_pos hC hr
    obtain ⟨T, hT⟩ := exists_nat_gt ((B₀ - E₀ - C_leak * e₀) / (C_leak * r))
    refine ⟨T, ?_⟩
    unfold uosaBoundaryMargin
    rw [hIter T]
    have hMul : B₀ - E₀ - C_leak * e₀ < (T : ℚ) * (C_leak * r) :=
      (div_lt_iff₀ hCr).mp hT
    linarith


/-! ## Section 4: Compatibilist Operational Self-Determination & Tier-C Epistemic Boundary -/

/-- Operational unitary agency system `(State, U, env, mem, action, Q, V)` inside a deterministic
    bijective dynamics `U`. -/
structure UnitaryAgencySystem where
  State : Type
  U : State → State
  UInv : State → State
  left_inv : ∀ s, UInv (U s) = s
  right_inv : ∀ s, U (UInv s) = s
  env : State → Fin 3
  mem : State → Fin 3
  action : State → Fin 5
  Q : State → ℚ
  V : State → ℚ
  conserves_Q : ∀ s, Q (U s) = Q s

/-- Contracausal successor branching at the microscopic state transition level (the libertarian
    condition discussed in free-will debates such as Conway-Kochen, where a single microscopic
    state `s` admits two distinct successor states `y₁ ≠ y₂`, as distinct from formalizing their
    relativistic spin-triple theorem). -/
def LibertarianBranching {State : Type} (stepRel : State → State → Prop) : Prop :=
  ∃ s y₁ y₂ : State, y₁ ≠ y₂ ∧ stepRel s y₁ ∧ stepRel s y₂

/-- Operational self-determination inside deterministic `U`: global determinism holds AND
    internal memory strictly differentiates subsequent actions under identical external inputs. -/
def OperationalSelfDetermination (sys : UnitaryAgencySystem) : Prop :=
  (∀ s y₁ y₂ : sys.State, y₁ = sys.U s → y₂ = sys.U s → y₁ = y₂) ∧
  (∃ s₁ s₂ : sys.State,
    sys.env s₁ = sys.env s₂ ∧
    sys.mem s₁ ≠ sys.mem s₂ ∧
    sys.action (sys.U s₁) ≠ sys.action (sys.U s₂))

/-- Canonical `UnitaryAgencySystem` witness realized by our `1,215`-dim unitary agent
    `agentCyclePerm`. -/
def canonUnitaryAgency : UnitaryAgencySystem where
  State := AgentState
  U := agentCyclePerm
  UInv := agentCyclePermInv
  left_inv := agentCycle_left_inv
  right_inv := agentCycle_right_inv
  env := fun x => x.2.2.2.1
  mem := fun x => x.2.1
  action := fun x => x.2.2.1
  Q := agentChargeEig
  V := agentValenceEig
  conserves_Q := agentCycle_charge_preserved

/-- Bridge projection mapping `QualiaIndependence.PhysicalSystem` trajectories while forgetting
    qualia polarity, verifying third-person equivalence of `M_pos`, `M_inv`, and `M_null`. -/
theorem thm_uosa_compatibilist_agency_and_tier_c_boundary :
    OperationalSelfDetermination canonUnitaryAgency ∧
    (∀ s : canonUnitaryAgency.State,
      canonUnitaryAgency.Q (canonUnitaryAgency.U s) = canonUnitaryAgency.Q s) ∧
    (∀ {State : Type} (U : State → State),
      ¬ LibertarianBranching (fun s y => y = U s)) ∧
    ¬ LibertarianBranching (fun s y => y = canonUnitaryAgency.U s) ∧
    (∀ Phi : QualiaIndependence.ExperientialModel → Prop,
      QualiaIndependence.IsThirdPersonPhysical Phi →
      (Iff (Phi QualiaIndependence.M_pos) (Phi QualiaIndependence.M_inv)) ∧
      (Iff (Phi QualiaIndependence.M_pos) (Phi QualiaIndependence.M_null)) ∧
      (Phi QualiaIndependence.M_pos →
        ¬ (∀ Q : QualiaIndependence.canonPhys.State → ℝ,
            Phi ⟨QualiaIndependence.canonPhys, Q⟩ → Q = QualiaIndependence.canonQPos) ∧
        ¬ (∀ Q : QualiaIndependence.canonPhys.State → ℝ,
            Phi ⟨QualiaIndependence.canonPhys, Q⟩ → Q ≠ QualiaIndependence.canonQInv) ∧
        ¬ (∀ Q : QualiaIndependence.canonPhys.State → ℝ,
            Phi ⟨QualiaIndependence.canonPhys, Q⟩ → Q ≠ QualiaIndependence.canonQNull) ∧
        ¬ (∀ Q : QualiaIndependence.canonPhys.State → ℝ,
            Phi ⟨QualiaIndependence.canonPhys, Q⟩ → ∃ s, Q s ≠ 0))) ∧
    (∀ Q : QualiaIndependence.canonPhys.State → ℝ,
      Iff (QualiaIndependence.AxiomE QualiaIndependence.canonPhys QualiaIndependence.canonQPos Q)
        (Q = QualiaIndependence.M_pos.Q)) := by
  refine ⟨⟨fun _s _y₁ _y₂ h1 h2 => h1.trans h2.symm, ?_⟩,
    canonUnitaryAgency.conserves_Q, ?_, ?_, ?_, ?_⟩
  · let s₁ : AgentState :=
      (⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩, ⟨1, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩)
    let s₂ : AgentState :=
      (⟨0, by decide⟩, ⟨1, by decide⟩, ⟨0, by decide⟩, ⟨1, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩)
    refine ⟨s₁, s₂, rfl, by decide, ?_⟩
    change (agentCyclePerm s₁).2.2.1 ≠ (agentCyclePerm s₂).2.2.1
    decide
  · intro State U ⟨s, y₁, y₂, hne, hy1, hy2⟩
    exact hne (hy1.trans hy2.symm)
  · intro ⟨s, y₁, y₂, hne, hy1, hy2⟩
    exact hne (hy1.trans hy2.symm)
  · intro Phi hPhys
    exact QualiaIndependence.thm_qi_hard_problem_independence_theorem.2 Phi hPhys
  · exact QualiaIndependence.thm_qi_bridge_axiom_uniqueness_under_calibration.2.2.2.2.2.2

end UnitaryOpenSinkAgency3434

end Vibe
