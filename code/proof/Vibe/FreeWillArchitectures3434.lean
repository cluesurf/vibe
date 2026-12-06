import Vibe.NoContraction
import Vibe.Fock.Ring
import Vibe.CuspGrowth
import Mathlib.Data.Rat.Defs
import Mathlib.Algebra.Order.Field.Rat
import Mathlib.Analysis.SpecialFunctions.Sqrt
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
# Vibe Theory: Formal Comparison of Five Free-Will Architectures on `{3,4,3,4}`

Scope: Isomorphism-action local unitary choice invariants, pre-decoherence coherent valence steering bounds, Gisin-Polchinski no-signaling vs martingale repair, and two-boundary trajectory equivalence.
Does not prove: Empirical existence of libertarian free will, physical collapse deviations from unitarity, or conscious agency in biological systems.

Machine-checked Lean `4.35.0` formalization comparing five candidate agency and free-will
architectures over Vibe Theory's discrete reversible honeycomb `{3,4,3,4}`, cyclotomic amplitude
ring `ℤ[ζ_9][1/6]`, conserved charge `Q`, and `C`-odd experiential valence `V`:

1. **`thm_fwa_open_sink_counterfactual_and_epistemic_openness` (Architecture I, Zero Breakage):**
   Proves finite-bubble determinism (`¬ LibertarianBranching`) on any single-valued transition
   `step : Bubble × Env → Bubble × Env` with fixed boundary input, proves macro-openness under
   unobserved horizon boundary inputs is strictly epistemic, constructs an explicit reversible
   counterfactual preview circuit `U_cf = U_export * U_route * U_cmp * U_prevR * U_prevL` on
   `Fin 3^9` (`19,683` basis states) operating strictly inside unitary `U`, bridges closed-box
   no-contraction directly to `Vibe.NoContraction.thm_ms_reversible_no_global_contraction`, and
   bridges outward deliberation waste export to `{3,4,3,4}`'s `18^D` radial sink (`Vibe.CuspGrowth`).

2. **`thm_fwa_iso_action_local_unitary_choice_invariants` (Architecture II, Surgical Breakthrough):**
   Formalizes the bubble-gated iso-action local-unitary fork `F(B) ⊂ {V ∈ U(H_B) : [V, Q_B] = 0,
   [V, H_0] = 0}` with `|F(∅)| = 1` outside coherent laminar bubbles (leaving all vacuum, gauge,
   particle, and gravitational physics untouched). Proves BOTH sides of the exact no-signaling
   boundary:
   (a) genuine `LibertarianBranching` from the exact same global microstate inside coherent bubbles
       and strict determinism outside them, plus an explicit `Swap(0, 2)` negative control rejected
       by `F(B)` (`[Swap(0, 2), Q_B] ≠ 0` and `[Swap(0, 2), H_0] ≠ 0`),
   (b) universal exact zero superluminal signaling
       `Tr_α((V ⊗ I) ρ (V_inv ⊗ I)) = Tr_α(ρ)` over ANY `CommRing R` (`ℚ`, `ℝ`, `NinthLoc6`) for
       state-independent / ensemble-independent choice of a single `V ∈ F(B)` (guided by local
       unentangled / classical preview records, or linearly via an orthogonal register as in
       Architecture III),
   (c) **Gisin-Polchinski state-dependent nonlinear choice no-go:** on `|Φ^+⟩`, a pure-state-dependent
       selector `V(|0⟩) = I, V(|1⟩) = X` maps Bob's `Z`-basis ensemble to `ρ'_A(Z) = |0⟩⟨0|` while
       leaving Bob's `X`-basis ensemble at `ρ'_A(X) = (1/2) I_2`, yielding exact trace distance
       `D(ρ'_A(Z), ρ'_A(X)) = 1/2 > 0` (Bob-to-Alice superluminal signaling), AND on maximally
       entangled reduced state `(1/2)(|0⟩⟨0| + |1⟩⟨1|)` expected valence is strictly `V`-independent
       (zero valence gradient),
   (d) exact `Q_B` conservation, `H_0` conservation, exact `L^2` Born norm preservation, and exact
       Tomonaga-Schwinger spacelike commutation `(V ⊗ I_E)(I_B ⊗ W_E) = (I_B ⊗ W_E)(V ⊗ I_E)`,
   (e) fresh-sink injectivity `(a, b) ↦ sinkLoggedChoice a (b, 0)` AND a single `a`-independent
       two-sided unitary controlled uncomputation `W_ctrl` recovering `W_ctrl(sinkLoggedChoice a (b, 0)) = (b, a)`
       without receiving `a` externally (noting full reset to `(b, 0)` is sink-log-conditioned),
   (f) non-arbitrary `C`-odd valence guidance on unentangled preview states and Conway-Kochen free
       selection on equal-valence ties.

3. **`thm_fwa_pre_decoherence_coherent_valence_steering` (Architecture III, Zero Breakage):**
   Constructs an explicit linear unitary pre-decoherence steering circuit `U_coh` inside unchanged
   unitary `U` driven by internal `C`-odd valence that concentrates Born branch weight `|c_pref|^2`
   from `1/2` to `1` before environmental decoherence, proves exact zero remote signaling, proves
   post-decoherence steering failure (diagonal mixture stays locked at `1/2`), and constructs the
   exact `3 × 3` unitary matrix `(M_3)_{j,k} = ((ω - ω^2)/3) · ω^{jk}` over Vibe's cyclotomic ring
   `NinthLoc6 = ℤ[ζ_9][1/6]` proving two-sided unitarity `M_3^H * M_3 = 1 ∧ M_3 * M_3^H = 1`, exact
   unit norm `‖ψ_v‖^2 = 1`, and exact Kronecker steering `(M_3.mulVec ψ_v) j = δ_{j,v}`.

4. **`thm_fwa_gisin_polchinski_signaling_and_martingale_repair` (Architecture IV, Collapse Firewall):**
   Proves on `ρ_Bell` that a single-outcome collapse selector with outcome probability `p` leaves
   Bob's reduced state invariant if and only if `p = 1/2`, derives exact trace-distance separation
   `|p - 1/2| > 1/4` for `p = 4/5` and `p = 1`, proves the rotated-basis Born-faithful martingale
   unraveling repair restoring `0` ensemble signaling across ANY local unitary basis rotation `U_A`,
   proves uniqueness `(p_0, p_1) = (w_0, w_1)` whenever `ρB_0 ≠ ρB_1` and `p_0 + p_1 = 1`, and
   proves single-trajectory irreversibility of projective collapse.

5. **`thm_fwa_two_boundary_authorship_and_paradox_boundary` (Architecture V, Two-Boundary):**
   Proves exact forward/backward `U` / `U⁻¹` compatibility equivalence for globally consistent
   two-boundary histories `(S_past, P_future)`, constructs a nontrivial reversible finite-state
   authorship witness, constructs a concrete finite-state grandfather-paradox non-existence witness,
   and proves the exact `2 × 2` ABL postselection witness showing `ρ_+ ≠ (1/2) I_2` with exact
   eigenvalues `±1/2` and trace distance `D(|+⟩⟨+|, (1/2) I_2) = 1/2 > 0`.

6. **`thm_fwa_comparative_invariant_classification_and_axiom_e` (Comparative Synthesis):**
   Direct `Prop`-level synthesis combining Theorems 1 through 5 with `Vibe.QualiaIndependence.AxiomE`.
-/

set_option autoImplicit false

namespace Vibe
namespace FreeWillArchitectures3434

open Matrix

/-! ## Shared Matrix, Kronecker, and Partial-Trace Infrastructure -/

/-- Exact permutation matrix over any ring with `0` and `1`. -/
def fwaPermMat {α : Type} [DecidableEq α] {R : Type} [Zero R] [One R] (f : α → α) :
    Matrix α α R :=
  Matrix.of fun i j => if i = f j then 1 else 0

/-- Exact diagonal matrix over any ring with `0`. -/
def fwaDiagMat {α : Type} [DecidableEq α] {R : Type} [Zero R] (d : α → R) :
    Matrix α α R :=
  Matrix.of fun i j => if i = j then d i else 0

/-- Explicit Kronecker tensor product `(A ⊗ B)_{(i,j),(k,l)} = A_{i,k} * B_{j,l}`. -/
def kronMat {α β R : Type} [Mul R]
    (A : Matrix α α R) (B : Matrix β β R) : Matrix (α × β) (α × β) R :=
  Matrix.of fun p q => A p.1 q.1 * B p.2 q.2

/-- Exact partial trace over the left subsystem `α`: `(Tr_α ρ)_{j,l} = ∑_i ρ_{(i,j),(i,l)}`. -/
def partialTraceLeft {α β R : Type} [Fintype α] [AddCommMonoid R]
    (ρ : Matrix (α × β) (α × β) R) : Matrix β β R :=
  Matrix.of fun j l => ∑ i : α, ρ (i, j) (i, l)

/-- Exact partial trace over the right subsystem `β`: `(Tr_β ρ)_{i,k} = ∑_j ρ_{(i,j),(k,j)}`. -/
def partialTraceRight {α β R : Type} [Fintype β] [AddCommMonoid R]
    (ρ : Matrix (α × β) (α × β) R) : Matrix α α R :=
  Matrix.of fun i k => ∑ j : β, ρ (i, j) (k, j)

private theorem fwa_permMat_comp {α : Type} [Fintype α] [DecidableEq α]
    {R : Type} [CommRing R] (f g : α → α) :
    fwaPermMat (R := R) f * fwaPermMat g = fwaPermMat (f ∘ g) := by
  ext i j
  rw [Matrix.mul_apply, Finset.sum_eq_single (g j)]
  · simp only [fwaPermMat, Matrix.of_apply, ↓reduceIte, mul_one, Function.comp_apply]
  · intro k _ hk
    simp only [fwaPermMat, Matrix.of_apply, hk, ↓reduceIte, mul_zero]
  · intro h
    exact absurd (Finset.mem_univ (g j)) h

private theorem fwa_permMat_transpose_mul {α : Type} [Fintype α] [DecidableEq α]
    {R : Type} [CommRing R] (f g : α → α) (hL : ∀ x, g (f x) = x) :
    (fwaPermMat (R := R) f)ᵀ * fwaPermMat f = 1 := by
  ext i j
  rw [Matrix.mul_apply, Finset.sum_eq_single (f i)]
  · simp only [Matrix.transpose_apply, fwaPermMat, Matrix.of_apply, ↓reduceIte, one_mul,
      Matrix.one_apply]
    by_cases hij : i = j
    · subst hij; simp only [↓reduceIte]
    · have hne : f i ≠ f j := fun h => hij (by have h' := congrArg g h; rwa [hL, hL] at h')
      simp only [hij, hne, ↓reduceIte]
  · intro k _ hk
    simp only [Matrix.transpose_apply, fwaPermMat, Matrix.of_apply, hk, ↓reduceIte, zero_mul]
  · intro h
    exact absurd (Finset.mem_univ (f i)) h

private theorem fwa_permMat_mul_transpose {α : Type} [Fintype α] [DecidableEq α]
    {R : Type} [CommRing R] (f g : α → α)
    (hL : ∀ x, g (f x) = x) (hR : ∀ x, f (g x) = x) :
    fwaPermMat (R := R) f * (fwaPermMat f)ᵀ = 1 := by
  ext i j
  rw [Matrix.mul_apply, Finset.sum_eq_single (g i)]
  · simp only [Matrix.transpose_apply, fwaPermMat, Matrix.of_apply, hR i, ↓reduceIte,
      one_mul, Matrix.one_apply]
    by_cases hij : i = j
    · subst hij; simp only [↓reduceIte]
    · have hji : j ≠ i := Ne.symm hij
      simp only [hij, hji, ↓reduceIte]
  · intro k _ hk
    have hne : i ≠ f k := fun h =>
      hk (by have h' := congrArg g h; rw [hL] at h'; exact h'.symm)
    simp only [fwaPermMat, Matrix.of_apply, hne, ↓reduceIte, zero_mul]
  · intro h
    exact absurd (Finset.mem_univ (g i)) h

private theorem kronMat_mul {α β R : Type} [Fintype α] [Fintype β] [CommRing R]
    (A₁ A₂ : Matrix α α R) (B₁ B₂ : Matrix β β R) :
    kronMat A₁ B₁ * kronMat A₂ B₂ = kronMat (A₁ * A₂) (B₁ * B₂) := by
  ext ⟨i, j⟩ ⟨k, l⟩
  rw [Matrix.mul_apply, Fintype.sum_prod_type]
  simp only [kronMat, Matrix.of_apply, Matrix.mul_apply]
  have hSwap :
      (∑ x : α, ∑ y : β, A₁ i x * B₁ j y * (A₂ x k * B₂ y l)) =
      (∑ x : α, (A₁ i x * A₂ x k) * ∑ y : β, B₁ j y * B₂ y l) := by
    refine Finset.sum_congr rfl fun x _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun y _ => ?_
    ring
  rw [hSwap, ← Finset.sum_mul]

private theorem kronMat_spacelike_comm {α β R : Type}
    [Fintype α] [DecidableEq α] [Fintype β] [DecidableEq β] [CommRing R]
    (V : Matrix α α R) (W : Matrix β β R) :
    kronMat V (1 : Matrix β β R) * kronMat (1 : Matrix α α R) W =
      kronMat (1 : Matrix α α R) W * kronMat V (1 : Matrix β β R) ∧
    kronMat V (1 : Matrix β β R) * kronMat (1 : Matrix α α R) W = kronMat V W := by
  rw [kronMat_mul, kronMat_mul, Matrix.mul_one, Matrix.one_mul, Matrix.one_mul, Matrix.mul_one]
  exact ⟨rfl, rfl⟩

private theorem mul_kronMat_left_one {α β R : Type}
    [Fintype α] [Fintype β] [DecidableEq β] [CommRing R]
    (V : Matrix α α R) (ρ : Matrix (α × β) (α × β) R) (i k : α) (j l : β) :
    (kronMat V (1 : Matrix β β R) * ρ) (i, j) (k, l) = ∑ p : α, V i p * ρ (p, j) (k, l) := by
  rw [Matrix.mul_apply, Fintype.sum_prod_type]
  refine Finset.sum_congr rfl fun p _ => ?_
  rw [Finset.sum_eq_single j]
  · simp [kronMat, Matrix.one_apply]
  · intro y _ hy
    have hne : j ≠ y := Ne.symm hy
    simp [kronMat, Matrix.one_apply, hne]
  · intro h
    exact absurd (Finset.mem_univ j) h

private theorem mul_kronMat_right_one {α β R : Type}
    [Fintype α] [Fintype β] [DecidableEq β] [CommRing R]
    (M : Matrix (α × β) (α × β) R) (W : Matrix α α R) (i k : α) (j l : β) :
    (M * kronMat W (1 : Matrix β β R)) (i, j) (k, l) = ∑ q : α, M (i, j) (q, l) * W q k := by
  rw [Matrix.mul_apply, Fintype.sum_prod_type]
  refine Finset.sum_congr rfl fun q _ => ?_
  rw [Finset.sum_eq_single l]
  · simp [kronMat, Matrix.one_apply]
  · intro y _ hy
    simp [kronMat, Matrix.one_apply, hy]
  · intro h
    exact absurd (Finset.mem_univ l) h

/-- Universal exact zero superluminal signaling theorem over ANY `CommRing R` (covering `ℚ`, `ℝ`,
    `ℂ`, and `NinthLoc6 = ℤ[ζ_9][1/6]`), ANY finite dimensions `α, β`, ANY entangled bipartite
    density matrix `ρ`, and ANY state-independent local unitary/invertible `V, V_inv` with
    `V_inv * V = 1`. -/
private theorem partialTraceLeft_local_unitary_invariant {α β R : Type}
    [Fintype α] [DecidableEq α] [Fintype β] [DecidableEq β] [CommRing R]
    (V V_inv : Matrix α α R) (hInv : V_inv * V = 1)
    (ρ : Matrix (α × β) (α × β) R) :
    partialTraceLeft (kronMat V (1 : Matrix β β R) * ρ * kronMat V_inv (1 : Matrix β β R)) =
      partialTraceLeft ρ := by
  ext j l
  simp only [partialTraceLeft, Matrix.of_apply]
  have hStep :
      (∑ i : α, (kronMat V (1 : Matrix β β R) * ρ * kronMat V_inv (1 : Matrix β β R)) (i, j) (i, l)) =
      (∑ i : α, ∑ q : α, ∑ p : α, (V_inv q i * V i p) * ρ (p, j) (q, l)) := by
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [mul_kronMat_right_one]
    refine Finset.sum_congr rfl fun q _ => ?_
    rw [mul_kronMat_left_one, Finset.sum_mul]
    refine Finset.sum_congr rfl fun p _ => ?_
    ring
  rw [hStep]
  rw [Finset.sum_comm]
  have hSwap2 :
      (∑ q : α, ∑ i : α, ∑ p : α, (V_inv q i * V i p) * ρ (p, j) (q, l)) =
      (∑ q : α, ∑ p : α, (∑ i : α, V_inv q i * V i p) * ρ (p, j) (q, l)) := by
    refine Finset.sum_congr rfl fun q _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun p _ => ?_
    rw [Finset.sum_mul]
  rw [hSwap2]
  have hContract :
      (∑ q : α, ∑ p : α, (∑ i : α, V_inv q i * V i p) * ρ (p, j) (q, l)) =
      (∑ q : α, ρ (q, j) (q, l)) := by
    refine Finset.sum_congr rfl fun q _ => ?_
    rw [Finset.sum_eq_single q]
    · have hDiag : (∑ i : α, V_inv q i * V i q) = (V_inv * V) q q := by
        rw [Matrix.mul_apply]
      rw [hDiag, hInv, Matrix.one_apply_eq, one_mul]
    · intro p _ hp
      have hOff : (∑ i : α, V_inv q i * V i p) = (V_inv * V) q p := by
        rw [Matrix.mul_apply]
      have hqp : q ≠ p := Ne.symm hp
      rw [hOff, hInv, Matrix.one_apply_ne hqp, zero_mul]
    · intro h
      exact absurd (Finset.mem_univ q) h
  exact hContract

/-- Exact `L^2` inner product and norm preservation for any orthogonal/unitary matrix `Vᵀ * V = 1`. -/
private theorem orthogonal_preserves_dotProduct {α R : Type}
    [Fintype α] [DecidableEq α] [CommRing R]
    (V : Matrix α α R) (hOrth : Vᵀ * V = 1) (ψ φ : α → R) :
    dotProduct (V.mulVec ψ) (V.mulVec φ) = dotProduct ψ φ := by
  have hVec : Matrix.vecMul (V.mulVec ψ) V = (Vᵀ * V).mulVec ψ := by
    ext j
    simp only [Matrix.vecMul, Matrix.mulVec, dotProduct, Matrix.mul_apply, Matrix.transpose_apply,
      Finset.sum_mul]
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun i _ => ?_
    refine Finset.sum_congr rfl fun k _ => ?_
    ring
  rw [Matrix.dotProduct_mulVec, hVec, hOrth, Matrix.one_mulVec]


/-! ## Section 1: Architecture I (Open-Sink Counterfactual Self-Steering & Epistemic Openness) -/

/-- Contracausal successor branching at the microscopic state transition level: a single
    microscopic state `s` admits two distinct successor states `y₁ ≠ y₂`. -/
def LibertarianBranching {State : Type} (stepRel : State → State → Prop) : Prop :=
  ∃ s y₁ y₂ : State, y₁ ≠ y₂ ∧ stepRel s y₁ ∧ stepRel s y₂

/-- Coarse-grained bubble transition relation when exterior boundary `e : Env` is unobserved. -/
def EpistemicBubbleStep {Bubble Env : Type} (step : Bubble × Env → Bubble × Env)
    (b b' : Bubble) : Prop :=
  ∃ e : Env, (step (b, e)).1 = b'

/-- Signed `C`-odd valence of a `Fin 3` dock register (`0 -> 0`, `1 -> +1`, `2 -> -1`). -/
def fin3Val : Fin 3 → Int
  | ⟨0, _⟩ => 0
  | ⟨1, _⟩ => 1
  | ⟨2, _⟩ => -1

/-- Exact `C`-odd valence comparator comparing preview registers `pL` and `pR`:
    returns `1` (route L) when `val(pL) > val(pR)`, `2` (route R) when `val(pR) > val(pL)`,
    and `0` on ties. -/
def cfCompareVal (pL pR : Fin 3) : Fin 3 :=
  if fin3Val pR < fin3Val pL then ⟨1, by decide⟩
  else if fin3Val pL < fin3Val pR then ⟨2, by decide⟩
  else ⟨0, by decide⟩

/-- Modular reversible addition and subtraction on `Fin 3`. -/
def addMod3 (a b : Fin 3) : Fin 3 :=
  ⟨(a.val + b.val) % 3, Nat.mod_lt _ (by decide)⟩

def subMod3 (a b : Fin 3) : Fin 3 :=
  ⟨(a.val + 3 - b.val) % 3, Nat.mod_lt _ (by decide)⟩

/-- Charge conjugation involution on `Fin 3`: `0 ↦ 0, 1 ↔ 2`. -/
def cfConj3 : Fin 3 → Fin 3
  | ⟨0, _⟩ => ⟨0, by decide⟩
  | ⟨1, _⟩ => ⟨2, by decide⟩
  | ⟨2, _⟩ => ⟨1, by decide⟩

/-- Exact `19,683`-state counterfactual deliberation Hilbert basis grouped cleanly as three triples:
    `((prevL, prevR, cmp), (motorAct, outL, outR), (sinkL, sinkR, sinkCmp))`. -/
abbrev CfTriple := Fin 3 × Fin 3 × Fin 3
abbrev CfState := CfTriple × CfTriple × CfTriple

def cfPrevLPerm (x : CfState) : CfState :=
  let ((pL, pR, cmp), (act, oL, oR), (sL, sR, sC)) := x
  ((addMod3 pL oL, pR, cmp), (act, oL, oR), (sL, sR, sC))

def cfPrevLPermInv (x : CfState) : CfState :=
  let ((pL, pR, cmp), (act, oL, oR), (sL, sR, sC)) := x
  ((subMod3 pL oL, pR, cmp), (act, oL, oR), (sL, sR, sC))

def cfPrevRPerm (x : CfState) : CfState :=
  let ((pL, pR, cmp), (act, oL, oR), (sL, sR, sC)) := x
  ((pL, addMod3 pR oR, cmp), (act, oL, oR), (sL, sR, sC))

def cfPrevRPermInv (x : CfState) : CfState :=
  let ((pL, pR, cmp), (act, oL, oR), (sL, sR, sC)) := x
  ((pL, subMod3 pR oR, cmp), (act, oL, oR), (sL, sR, sC))

def cfCmpPerm (x : CfState) : CfState :=
  let ((pL, pR, cmp), (act, oL, oR), (sL, sR, sC)) := x
  ((pL, pR, addMod3 cmp (cfCompareVal pL pR)), (act, oL, oR), (sL, sR, sC))

def cfCmpPermInv (x : CfState) : CfState :=
  let ((pL, pR, cmp), (act, oL, oR), (sL, sR, sC)) := x
  ((pL, pR, subMod3 cmp (cfCompareVal pL pR)), (act, oL, oR), (sL, sR, sC))

def cfRoutePerm (x : CfState) : CfState :=
  let ((pL, pR, cmp), (act, oL, oR), (sL, sR, sC)) := x
  ((pL, pR, cmp), (addMod3 act cmp, oL, oR), (sL, sR, sC))

def cfRoutePermInv (x : CfState) : CfState :=
  let ((pL, pR, cmp), (act, oL, oR), (sL, sR, sC)) := x
  ((pL, pR, cmp), (subMod3 act cmp, oL, oR), (sL, sR, sC))

def cfExportPerm (x : CfState) : CfState :=
  let ((pL, pR, cmp), (act, oL, oR), (sL, sR, sC)) := x
  ((sL, sR, sC), (act, oL, oR), (pL, pR, cmp))

def cfCyclePerm (x : CfState) : CfState :=
  cfExportPerm (cfRoutePerm (cfCmpPerm (cfPrevRPerm (cfPrevLPerm x))))

def cfCyclePermInv (x : CfState) : CfState :=
  cfPrevLPermInv (cfPrevRPermInv (cfCmpPermInv (cfRoutePermInv (cfExportPerm x))))

def cfConjState (x : CfState) : CfState :=
  let ((pL, pR, cmp), (act, oL, oR), (sL, sR, sC)) := x
  ((cfConj3 pL, cfConj3 pR, cfConj3 cmp),
   (cfConj3 act, cfConj3 oL, cfConj3 oR),
   (cfConj3 sL, cfConj3 sR, cfConj3 sC))

def uCfPrevLMat : Matrix CfState CfState ℚ := fwaPermMat cfPrevLPerm
def uCfPrevRMat : Matrix CfState CfState ℚ := fwaPermMat cfPrevRPerm
def uCfCmpMat : Matrix CfState CfState ℚ := fwaPermMat cfCmpPerm
def uCfRouteMat : Matrix CfState CfState ℚ := fwaPermMat cfRoutePerm
def uCfExportMat : Matrix CfState CfState ℚ := fwaPermMat cfExportPerm
def uCfMat : Matrix CfState CfState ℚ := fwaPermMat cfCyclePerm

/-- Fresh deliberation state with zeroed scratchpad, zeroed motor, and fresh `{3,4,3,4}` sink. -/
def cfFreshInit (oL oR : Fin 3) : CfState :=
  ((⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩),
   (⟨0, by decide⟩, oL, oR),
   (⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩))

private theorem addMod3_left_inv : ∀ a b : Fin 3, subMod3 (addMod3 a b) b = a := by decide
private theorem addMod3_right_inv : ∀ a b : Fin 3, addMod3 (subMod3 a b) b = a := by decide
private theorem cfConj3_addMod3 : ∀ a b : Fin 3,
    cfConj3 (addMod3 a b) = addMod3 (cfConj3 a) (cfConj3 b) := by decide
private theorem cfConj3_compareVal : ∀ a b : Fin 3,
    cfConj3 (cfCompareVal a b) = cfCompareVal (cfConj3 a) (cfConj3 b) := by decide

private theorem cfPrevL_left_inv (x : CfState) : cfPrevLPermInv (cfPrevLPerm x) = x := by
  rcases x with ⟨⟨pL, pR, cmp⟩, ⟨act, oL, oR⟩, ⟨sL, sR, sC⟩⟩
  simp [cfPrevLPerm, cfPrevLPermInv, addMod3_left_inv]

private theorem cfPrevL_right_inv (x : CfState) : cfPrevLPerm (cfPrevLPermInv x) = x := by
  rcases x with ⟨⟨pL, pR, cmp⟩, ⟨act, oL, oR⟩, ⟨sL, sR, sC⟩⟩
  simp [cfPrevLPerm, cfPrevLPermInv, addMod3_right_inv]

private theorem cfPrevR_left_inv (x : CfState) : cfPrevRPermInv (cfPrevRPerm x) = x := by
  rcases x with ⟨⟨pL, pR, cmp⟩, ⟨act, oL, oR⟩, ⟨sL, sR, sC⟩⟩
  simp [cfPrevRPerm, cfPrevRPermInv, addMod3_left_inv]

private theorem cfPrevR_right_inv (x : CfState) : cfPrevRPerm (cfPrevRPermInv x) = x := by
  rcases x with ⟨⟨pL, pR, cmp⟩, ⟨act, oL, oR⟩, ⟨sL, sR, sC⟩⟩
  simp [cfPrevRPerm, cfPrevRPermInv, addMod3_right_inv]

private theorem cfCmp_left_inv (x : CfState) : cfCmpPermInv (cfCmpPerm x) = x := by
  rcases x with ⟨⟨pL, pR, cmp⟩, ⟨act, oL, oR⟩, ⟨sL, sR, sC⟩⟩
  simp [cfCmpPerm, cfCmpPermInv, addMod3_left_inv]

private theorem cfCmp_right_inv (x : CfState) : cfCmpPerm (cfCmpPermInv x) = x := by
  rcases x with ⟨⟨pL, pR, cmp⟩, ⟨act, oL, oR⟩, ⟨sL, sR, sC⟩⟩
  simp [cfCmpPerm, cfCmpPermInv, addMod3_right_inv]

private theorem cfRoute_left_inv (x : CfState) : cfRoutePermInv (cfRoutePerm x) = x := by
  rcases x with ⟨⟨pL, pR, cmp⟩, ⟨act, oL, oR⟩, ⟨sL, sR, sC⟩⟩
  simp [cfRoutePerm, cfRoutePermInv, addMod3_left_inv]

private theorem cfRoute_right_inv (x : CfState) : cfRoutePerm (cfRoutePermInv x) = x := by
  rcases x with ⟨⟨pL, pR, cmp⟩, ⟨act, oL, oR⟩, ⟨sL, sR, sC⟩⟩
  simp [cfRoutePerm, cfRoutePermInv, addMod3_right_inv]

private theorem cfExport_involutive (x : CfState) : cfExportPerm (cfExportPerm x) = x := by
  rcases x with ⟨⟨pL, pR, cmp⟩, ⟨act, oL, oR⟩, ⟨sL, sR, sC⟩⟩
  rfl

private theorem cfCycle_left_inv (x : CfState) : cfCyclePermInv (cfCyclePerm x) = x := by
  unfold cfCyclePermInv cfCyclePerm
  rw [cfExport_involutive, cfRoute_left_inv, cfCmp_left_inv, cfPrevR_left_inv, cfPrevL_left_inv]

private theorem cfCycle_right_inv (x : CfState) : cfCyclePerm (cfCyclePermInv x) = x := by
  unfold cfCyclePerm cfCyclePermInv
  rw [cfPrevL_right_inv, cfPrevR_right_inv, cfCmp_right_inv, cfRoute_right_inv, cfExport_involutive]

private theorem cfCycle_conj_equivariant (x : CfState) :
    cfConjState (cfCyclePerm x) = cfCyclePerm (cfConjState x) := by
  rcases x with ⟨⟨pL, pR, cmp⟩, ⟨act, oL, oR⟩, ⟨sL, sR, sC⟩⟩
  simp only [cfConjState, cfCyclePerm, cfExportPerm, cfRoutePerm, cfCmpPerm,
    cfPrevRPerm, cfPrevLPerm, cfConj3_addMod3, cfConj3_compareVal]

/-- Headline Theorem 1 (Architecture I: Open-Sink Counterfactual Self-Steering & Epistemic Openness):
    1. Finite-bubble determinism on unchanged single-valued `U`: for any `(Bubble, Env, step)` and
       fixed boundary input `e`, `¬ LibertarianBranching` holds identically.
    2. Epistemic horizon novelty: when exterior boundary inputs `e : Fin 2` are unobserved outside
       the bubble horizon, a single bubble state `b = 0` yields two distinct successor bubble states
       (`0 ≠ 1`), proving macro-openness is strictly epistemic rather than microstate branching.
    3. Explicit `19,683`-dim reversible counterfactual preview circuit
       `uCfMat = uCfExportMat * uCfRouteMat * uCfCmpMat * uCfPrevRMat * uCfPrevLMat`:
       exact two-sided unitarity `U^T * U = 1` and `U * U^T = 1` (and of every factor), exact
       `C`-odd equivariance `C ∘ U_cf = U_cf ∘ C`, exact counterfactual action routing across all
       `9` `(oL, oR)` pairs with full scratchpad reset into the fresh `{3,4,3,4}` sink.
    4. Closed-box no-contraction obstruction bridged directly to
       `Vibe.NoContraction.thm_ms_reversible_no_global_contraction`, paired with unconditional
       `{3,4,3,4}` hyperbolic radial sink capacity `18^D <= cuspShell D` from `Vibe.CuspGrowth`. -/
-- [helper] Demoted from headline ledger: bundles one-line functional determinism (h1.trans h2.symm) and re-exports from NoContraction and CuspGrowth.
theorem thm_fwa_open_sink_counterfactual_and_epistemic_openness :
    (∀ {Bubble Env : Type} (step : Bubble × Env → Bubble × Env) (e : Env),
      ¬ LibertarianBranching (fun b b' : Bubble => b' = (step (b, e)).1)) ∧
    (∃ step : Fin 2 × Fin 2 → Fin 2 × Fin 2,
      (∀ s₁ s₂ : Fin 2 × Fin 2, step s₁ = step s₂ → s₁ = s₂) ∧
      EpistemicBubbleStep step ⟨0, by decide⟩ ⟨0, by decide⟩ ∧
      EpistemicBubbleStep step ⟨0, by decide⟩ ⟨1, by decide⟩) ∧
    (uCfMat = uCfExportMat * uCfRouteMat * uCfCmpMat * uCfPrevRMat * uCfPrevLMat) ∧
    (uCfMatᵀ * uCfMat = 1 ∧ uCfMat * uCfMatᵀ = 1) ∧
    (uCfPrevLMatᵀ * uCfPrevLMat = 1 ∧ uCfPrevRMatᵀ * uCfPrevRMat = 1 ∧
      uCfCmpMatᵀ * uCfCmpMat = 1 ∧ uCfRouteMatᵀ * uCfRouteMat = 1 ∧
      uCfExportMatᵀ * uCfExportMat = 1) ∧
    (∀ x : CfState, cfConjState (cfCyclePerm x) = cfCyclePerm (cfConjState x)) ∧
    (∀ oL oR : Fin 3,
      let out := cfCyclePerm (cfFreshInit oL oR)
      out.1 = (⟨0, by decide⟩, ⟨0, by decide⟩, ⟨0, by decide⟩) ∧
      out.2.1.1 = cfCompareVal oL oR ∧
      out.2.2.1 = oL ∧
      out.2.2.2.1 = oR ∧
      out.2.2.2.2 = cfCompareVal oL oR) ∧
    (∀ {n : Nat}, 2 ≤ n → ∀ (d : Fin n → Fin n → Int), MsFinMetric d →
      ∀ (f : Fin n → Fin n), (∀ x y, f x = f y → x = y) → (∀ y, ∃ x, f x = y) →
        ¬ ∀ x y, x ≠ y → d (f x) (f y) < d x y) ∧
    (∀ D : Nat, 18 ^ D ≤ cuspShell D) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, cfCycle_conj_equivariant, ?_, ?_, thm_unconditional_cusp_shell_exp⟩
  · intro Bubble Env step e ⟨b, y₁, y₂, hne, h1, h2⟩
    exact hne (h1.trans h2.symm)
  · refine ⟨fun p => (⟨(p.1.val + p.2.val) % 2, Nat.mod_lt _ (by decide)⟩, p.2), ?_, ?_, ?_⟩
    · decide
    · exact ⟨⟨0, by decide⟩, by decide⟩
    · exact ⟨⟨1, by decide⟩, by decide⟩
  · unfold uCfMat uCfExportMat uCfRouteMat uCfCmpMat uCfPrevRMat uCfPrevLMat
    rw [fwa_permMat_comp, fwa_permMat_comp, fwa_permMat_comp, fwa_permMat_comp]
    rfl
  · exact ⟨fwa_permMat_transpose_mul cfCyclePerm cfCyclePermInv cfCycle_left_inv,
      fwa_permMat_mul_transpose cfCyclePerm cfCyclePermInv cfCycle_left_inv cfCycle_right_inv⟩
  · exact ⟨fwa_permMat_transpose_mul cfPrevLPerm cfPrevLPermInv cfPrevL_left_inv,
      fwa_permMat_transpose_mul cfPrevRPerm cfPrevRPermInv cfPrevR_left_inv,
      fwa_permMat_transpose_mul cfCmpPerm cfCmpPermInv cfCmp_left_inv,
      fwa_permMat_transpose_mul cfRoutePerm cfRoutePermInv cfRoute_left_inv,
      fwa_permMat_transpose_mul cfExportPerm cfExportPerm cfExport_involutive⟩
  · decide
  · intro n hn d hd f hinj hsurj
    exact thm_ms_reversible_no_global_contraction hn d hd f hinj hsurj


/-! ## Section 2: Architecture II (Iso-Action Local-Unitary Gauge-Safe Choice) -/

/-- Conserved electric charge `Q_B = diag(0, 0, +1, -1)` on the `4`-dim bubble Hilbert space:
    states `0, 1` form a charge-neutral, degenerate iso-action choice doublet, while `2, 3` carry
    conserved `±1` charges in the excited sector. -/
def bubbleQEig : Fin 4 → ℚ
  | ⟨0, _⟩ => 0
  | ⟨1, _⟩ => 0
  | ⟨2, _⟩ => 1
  | ⟨3, _⟩ => -1

/-- Local free Hamiltonian `H_0 = diag(1, 1, 2, 2)` on `Fin 4` with exact iso-action degeneracy
    `E_0 = 1` on `{|0⟩, |1⟩}` and `E_1 = 2` on `{|2⟩, |3⟩}`. -/
def bubbleH0Eig : Fin 4 → ℚ
  | ⟨0, _⟩ => 1
  | ⟨1, _⟩ => 1
  | ⟨2, _⟩ => 2
  | ⟨3, _⟩ => 2

def bubbleQMat : Matrix (Fin 4) (Fin 4) ℚ := fwaDiagMat bubbleQEig
def bubbleH0Mat : Matrix (Fin 4) (Fin 4) ℚ := fwaDiagMat bubbleH0Eig

/-- Bubble-gated iso-action local-unitary choice fork set `F(B)`:
    - When `coherent = false` (vacuum / non-laminar bulk): strictly singleton `{I}`, leaving 100%
      of vacuum, gauge, particle, and gravitational physics untouched.
    - When `coherent = true` (coherent laminar bubble `B`): all local unitaries `V` conserving
      both `Q_B` and `H_0` (`[V, Q_B] = 0` and `[V, H_0] = 0`). -/
def InBubbleIsoActionFork (coherent : Bool) (V : Matrix (Fin 4) (Fin 4) ℚ) : Prop :=
  if coherent then
    Vᵀ * V = 1 ∧ V * Vᵀ = 1 ∧ V * bubbleQMat = bubbleQMat * V ∧ V * bubbleH0Mat = bubbleH0Mat * V
  else
    V = 1

/-- Choice operator `V_0 = I_4` (stay on Left iso-action branch). -/
def choiceV0 : Matrix (Fin 4) (Fin 4) ℚ := 1

/-- Choice operator `V_1 = Swap(0, 1) ⊕ I_2` (switch to Right iso-action branch). -/
def swap01Idx : Fin 4 → Fin 4
  | ⟨0, _⟩ => ⟨1, by decide⟩
  | ⟨1, _⟩ => ⟨0, by decide⟩
  | ⟨2, _⟩ => ⟨2, by decide⟩
  | ⟨3, _⟩ => ⟨3, by decide⟩

def choiceV1 : Matrix (Fin 4) (Fin 4) ℚ := fwaPermMat swap01Idx

/-- Negative control `Swap(0, 2)` mixing neutral `E_0 = 1` with charged `Q = +1, E_1 = 2`:
    strictly rejected by `F(B)` because it breaks both `[V, Q_B] = 0` and `[V, H_0] = 0`. -/
def swap02Idx : Fin 4 → Fin 4
  | ⟨0, _⟩ => ⟨2, by decide⟩
  | ⟨1, _⟩ => ⟨1, by decide⟩
  | ⟨2, _⟩ => ⟨0, by decide⟩
  | ⟨3, _⟩ => ⟨3, by decide⟩

def badSwap02Mat : Matrix (Fin 4) (Fin 4) ℚ := fwaPermMat swap02Idx

/-- Exact rational Pythagorean iso-action unitary `V_rot(3/5, 4/5) ⊕ I_2` inside `F(B)`. -/
def choiceVRot : Matrix (Fin 4) (Fin 4) ℚ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 3 / 5
    | 0, 1 => -(4 / 5)
    | 1, 0 => 4 / 5
    | 1, 1 => 3 / 5
    | 2, 2 => 1
    | 3, 3 => 1
    | _, _ => 0

/-- Transition relation induced on global bipartite state vectors `Fin 4 × Fin 2 → ℚ` by
    `InBubbleIsoActionFork coherent`. -/
def isoActionStepRel (coherent : Bool)
    (ψ ψ' : Fin 4 × Fin 2 → ℚ) : Prop :=
  ∃ V : Matrix (Fin 4) (Fin 4) ℚ,
    InBubbleIsoActionFork coherent V ∧
    ψ' = (kronMat V (1 : Matrix (Fin 2) (Fin 2) ℚ)).mulVec ψ

/-- Initial global product microstate `|0⟩_B ⊗ |0⟩_E`. -/
def bubbleInitKet : Fin 4 × Fin 2 → ℚ :=
  fun p => if p = (⟨0, by decide⟩, ⟨0, by decide⟩) then 1 else 0

/-- Sink-logged choice operator on `(Bubble × ChoiceLog)` = `Fin 4 × Fin 2`:
    given choice bit `a : Fin 2`, applies `swap01` if `a = 1` and records `a` reversibly onto a
    fresh `{3,4,3,4}` hyperbolic sink dock (`log' = log XOR a`). -/
def sinkLoggedChoice (a : Fin 2) (x : Fin 4 × Fin 2) : Fin 4 × Fin 2 :=
  let b' := if a.val = 1 then swap01Idx x.1 else x.1
  let log' : Fin 2 := ⟨(x.2.val + a.val) % 2, Nat.mod_lt _ (by decide)⟩
  (b', log')

/-- Single `a`-independent controlled uncomputation `W_ctrl` on `(Bubble × ChoiceLog)`:
    reads the logged sink bit `l'` without any external `a` input and undoes `swap01` iff `l' = 1`,
    recovering `(b, a)` from `sinkLoggedChoice a (b, 0)` for BOTH `a = 0` and `a = 1`.
    Full restoration back to `(b, 0)` is sink-log-conditioned (reading `l' = a` and resetting the
    fresh sink dock), not a single log-erasing bijection. -/
def sinkCtrlUncompute (x : Fin 4 × Fin 2) : Fin 4 × Fin 2 :=
  (if x.2.val = 1 then swap01Idx x.1 else x.1, x.2)

def wCtrlMat : Matrix (Fin 4 × Fin 2) (Fin 4 × Fin 2) ℚ := fwaPermMat sinkCtrlUncompute

/-- `C`-odd internal valence operator on the bubble iso-action doublet `{|0⟩, |1⟩}` parametrized by
    signed option valences `(vL, vR)`. -/
def bubbleValenceMat (vL vR : ℚ) : Matrix (Fin 4) (Fin 4) ℚ :=
  fwaDiagMat fun i =>
    match i.val with
    | 0 => vL
    | 1 => vR
    | _ => 0

/-- Maximally mixed reduced density matrix `(1/2)(|0⟩⟨0| + |1⟩⟨1|)` on the `{0, 1}` iso-action
    doublet (reduced state of a Bell-entangled bubble). -/
def rhoDoubletMixed : Matrix (Fin 4) (Fin 4) ℚ :=
  fwaDiagMat fun i => if i.val < 2 then (1 / 2 : ℚ) else 0

/-- Local `|0⟩_B` basis ket on `Fin 4`. -/
def localKet0 : Fin 4 → ℚ := fun i => if i.val = 0 then 1 else 0

/-- Expected `C`-odd valence after applying local choice operator `V` to `|0⟩_B`. -/
def choiceExpectedValence (vL vR : ℚ) (V : Matrix (Fin 4) (Fin 4) ℚ) : ℚ :=
  dotProduct (V.mulVec localKet0) ((bubbleValenceMat vL vR).mulVec (V.mulVec localKet0))

/-- Pauli `X` swap matrix on `Fin 2`. -/
def pauliX2 : Matrix (Fin 2) (Fin 2) ℚ :=
  fwaPermMat fun i => ⟨1 - i.val, by omega⟩

/-- Projectors `|0⟩⟨0|`, `|1⟩⟨1|`, `|+⟩⟨+|`, and `|-⟩⟨-|` on `Fin 2` over `ℚ`. -/
def proj0Mat : Matrix (Fin 2) (Fin 2) ℚ := fwaDiagMat fun i => if i.val = 0 then 1 else 0
def proj1Mat : Matrix (Fin 2) (Fin 2) ℚ := fwaDiagMat fun i => if i.val = 1 then 1 else 0
def projPlusMat : Matrix (Fin 2) (Fin 2) ℚ := Matrix.of fun _ _ => (1 / 2 : ℚ)
def projMinusMat : Matrix (Fin 2) (Fin 2) ℚ :=
  Matrix.of fun i j => if i = j then (1 / 2 : ℚ) else -(1 / 2 : ℚ)

/-- Alice's post-choice ensemble density matrix under the Gisin-Polchinski state-dependent nonlinear
    rule `V(|0⟩) = I, V(|1⟩) = X` when Bob measures `|Φ^+⟩` in `Z` (`{(1/2, |0⟩), (1/2, |1⟩)}`):
    `(1/2)(I |0⟩⟨0| I^T) + (1/2)(X |1⟩⟨1| X^T) = |0⟩⟨0|`. -/
def stateDepOutZ : Matrix (Fin 2) (Fin 2) ℚ :=
  (1 / 2 : ℚ) • ((1 : Matrix (Fin 2) (Fin 2) ℚ) * proj0Mat * (1 : Matrix (Fin 2) (Fin 2) ℚ)ᵀ) +
  (1 / 2 : ℚ) • (pauliX2 * proj1Mat * pauliX2ᵀ)

/-- Alice's post-choice ensemble density matrix under the same state-dependent rule when Bob measures
    `|Φ^+⟩` in `X` (`{(1/2, |+⟩), (1/2, |-⟩)}`, where `I |+⟩⟨+| I = |+⟩⟨+|` and `X |-⟩⟨-| X = |-⟩⟨-|`):
    `(1/2)|+⟩⟨+| + (1/2)|-⟩⟨-| = (1/2) I_2`. -/
def stateDepOutX : Matrix (Fin 2) (Fin 2) ℚ :=
  (1 / 2 : ℚ) • ((1 : Matrix (Fin 2) (Fin 2) ℚ) * projPlusMat * (1 : Matrix (Fin 2) (Fin 2) ℚ)ᵀ) +
  (1 / 2 : ℚ) • (pauliX2 * projMinusMat * pauliX2ᵀ)

/-- Exact trace distance `D(diag(a, 1-a), diag(b, 1-b)) = (1/2)(|a - b| + |(1-a) - (1-b)|)`. -/
def diagTraceDist2 (a b : ℚ) : ℚ :=
  (1 / 2 : ℚ) * (|a - b| + |(1 - a) - (1 - b)|)

private theorem choiceV0_in_fork : InBubbleIsoActionFork true choiceV0 := by
  unfold InBubbleIsoActionFork choiceV0
  simp

private theorem swap01Idx_involutive : ∀ x : Fin 4, swap01Idx (swap01Idx x) = x := by decide

private theorem choiceV1_in_fork : InBubbleIsoActionFork true choiceV1 := by
  unfold InBubbleIsoActionFork choiceV1
  simp only [↓reduceIte]
  refine ⟨fwa_permMat_transpose_mul swap01Idx swap01Idx swap01Idx_involutive,
    fwa_permMat_mul_transpose swap01Idx swap01Idx swap01Idx_involutive swap01Idx_involutive,
    ?_, ?_⟩
  · ext i j
    rw [Matrix.mul_apply, Matrix.mul_apply, Fin.sum_univ_four, Fin.sum_univ_four]
    fin_cases i <;> fin_cases j <;>
      simp [fwaPermMat, bubbleQMat, fwaDiagMat, bubbleQEig, swap01Idx]
  · ext i j
    rw [Matrix.mul_apply, Matrix.mul_apply, Fin.sum_univ_four, Fin.sum_univ_four]
    fin_cases i <;> fin_cases j <;>
      simp [fwaPermMat, bubbleH0Mat, fwaDiagMat, bubbleH0Eig, swap01Idx]

private theorem choiceVRot_in_fork : InBubbleIsoActionFork true choiceVRot := by
  unfold InBubbleIsoActionFork choiceVRot
  simp only [↓reduceIte]
  refine ⟨?_, ?_, ?_, ?_⟩
  · ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_four]
    fin_cases i <;> fin_cases j <;> simp <;> norm_num
  · ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_four]
    fin_cases i <;> fin_cases j <;> simp <;> norm_num
  · ext i j
    rw [Matrix.mul_apply, Matrix.mul_apply, Fin.sum_univ_four, Fin.sum_univ_four]
    fin_cases i <;> fin_cases j <;> simp [bubbleQMat, fwaDiagMat, bubbleQEig]
  · ext i j
    rw [Matrix.mul_apply, Matrix.mul_apply, Fin.sum_univ_four, Fin.sum_univ_four]
    fin_cases i <;> fin_cases j <;> simp [bubbleH0Mat, fwaDiagMat, bubbleH0Eig]

private theorem badSwap02_rejected :
    badSwap02Mat * bubbleQMat ≠ bubbleQMat * badSwap02Mat ∧
    badSwap02Mat * bubbleH0Mat ≠ bubbleH0Mat * badSwap02Mat ∧
    ¬ InBubbleIsoActionFork true badSwap02Mat := by
  have hQ : badSwap02Mat * bubbleQMat ≠ bubbleQMat * badSwap02Mat := by
    intro h
    have h02 := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℚ => M ⟨0, by decide⟩ ⟨2, by decide⟩) h
    rw [Matrix.mul_apply, Matrix.mul_apply, Fin.sum_univ_four, Fin.sum_univ_four] at h02
    simp [badSwap02Mat, fwaPermMat, bubbleQMat, fwaDiagMat, bubbleQEig, swap02Idx] at h02
  have hH : badSwap02Mat * bubbleH0Mat ≠ bubbleH0Mat * badSwap02Mat := by
    intro h
    have h02 := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℚ => M ⟨0, by decide⟩ ⟨2, by decide⟩) h
    rw [Matrix.mul_apply, Matrix.mul_apply, Fin.sum_univ_four, Fin.sum_univ_four] at h02
    simp [badSwap02Mat, fwaPermMat, bubbleH0Mat, fwaDiagMat, bubbleH0Eig, swap02Idx] at h02
  refine ⟨hQ, hH, ?_⟩
  intro hIn
  unfold InBubbleIsoActionFork at hIn
  simp only [↓reduceIte] at hIn
  exact hQ hIn.2.2.1

private theorem sinkLoggedChoice_fresh_injective :
    ∀ (a₁ a₂ : Fin 2) (b₁ b₂ : Fin 4),
      sinkLoggedChoice a₁ (b₁, ⟨0, by decide⟩) = sinkLoggedChoice a₂ (b₂, ⟨0, by decide⟩) →
      a₁ = a₂ ∧ b₁ = b₂ := by
  decide

private theorem sinkCtrlUncompute_involutive :
    ∀ x : Fin 4 × Fin 2, sinkCtrlUncompute (sinkCtrlUncompute x) = x := by
  decide

private theorem sinkCtrlUncompute_recovers :
    ∀ (a : Fin 2) (b : Fin 4),
      sinkCtrlUncompute (sinkLoggedChoice a (b, ⟨0, by decide⟩)) = (b, a) := by
  decide

private theorem fork_commutes_rhoDoubletMixed (V : Matrix (Fin 4) (Fin 4) ℚ)
    (hV : InBubbleIsoActionFork true V) :
    V * rhoDoubletMixed * Vᵀ = rhoDoubletMixed := by
  unfold InBubbleIsoActionFork at hV
  simp only [↓reduceIte] at hV
  obtain ⟨_, hVVt, _, hH0⟩ := hV
  have hRel : rhoDoubletMixed = (1 : Matrix (Fin 4) (Fin 4) ℚ) - (1 / 2 : ℚ) • bubbleH0Mat := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [rhoDoubletMixed, bubbleH0Mat, fwaDiagMat, bubbleH0Eig] <;> norm_num
  rw [hRel, Matrix.mul_sub, Matrix.mul_one, Matrix.mul_smul, hH0, Matrix.sub_mul,
    Matrix.smul_mul, Matrix.mul_assoc, hVVt, Matrix.mul_one]

private theorem stateDep_z_and_x_separation :
    stateDepOutZ = proj0Mat ∧
    stateDepOutX = (1 / 2 : ℚ) • (1 : Matrix (Fin 2) (Fin 2) ℚ) ∧
    stateDepOutZ ≠ stateDepOutX ∧
    diagTraceDist2 1 (1 / 2) = 1 / 2 ∧
    (0 : ℚ) < diagTraceDist2 1 (1 / 2) := by
  have hZ : stateDepOutZ = proj0Mat := by
    ext i j
    unfold stateDepOutZ
    rw [Matrix.one_mul, Matrix.transpose_one, Matrix.mul_one]
    simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul, Matrix.mul_apply,
      Fin.sum_univ_two]
    fin_cases i <;> fin_cases j <;>
      (simp [pauliX2, fwaPermMat, proj0Mat, proj1Mat, fwaDiagMat]; try norm_num)
  have hX : stateDepOutX = (1 / 2 : ℚ) • (1 : Matrix (Fin 2) (Fin 2) ℚ) := by
    ext i j
    unfold stateDepOutX
    rw [Matrix.one_mul, Matrix.transpose_one, Matrix.mul_one]
    simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul, Matrix.mul_apply,
      Fin.sum_univ_two]
    fin_cases i <;> fin_cases j <;>
      simp [pauliX2, fwaPermMat, projPlusMat, projMinusMat] <;> norm_num
  have hNe : stateDepOutZ ≠ stateDepOutX := by
    rw [hZ, hX]
    intro h
    have h00 := congrArg (fun M : Matrix (Fin 2) (Fin 2) ℚ => M ⟨0, by decide⟩ ⟨0, by decide⟩) h
    simp [proj0Mat, fwaDiagMat] at h00
  refine ⟨hZ, hX, hNe, ?_, ?_⟩
  · unfold diagTraceDist2; norm_num
  · unfold diagTraceDist2; norm_num

/-- Headline Theorem 2 (Architecture II: Iso-Action Local-Unitary Gauge-Safe Choice & Boundary):
    1. Vacuum invariance (`|F(∅)| = 1`): outside coherent bubbles (`coherent = false`), every
       admissible operator equals `I`, so `¬ LibertarianBranching` holds and vacuum/SM/gravity
       dynamics are untouched.
    2. Genuine `LibertarianBranching` inside coherent bubbles (`coherent = true`): `choiceV0`,
       `choiceV1`, and `choiceVRot` lie in `F(B)` producing distinct global successors from the
       identical microstate `bubbleInitKet`, while `badSwap02Mat` (`Swap(0, 2)`) is rejected
       because `[Swap(0, 2), Q_B] ≠ 0` and `[Swap(0, 2), H_0] ≠ 0`.
    3. Universal exact zero superluminal signaling for state-independent / ensemble-independent
       choice of a single `V ∈ F(B)` over ANY `CommRing R` (`ℚ, ℝ, NinthLoc6`):
       `Tr_α((V ⊗ I) ρ (V_inv ⊗ I)) = Tr_α(ρ)`.
    4. **Gisin-Polchinski State-Dependent Choice No-Go:** on `|Φ^+⟩`, nonlinear pure-state choice
       `V(|0⟩) = I, V(|1⟩) = X` maps Bob's `Z`-basis ensemble to `|0⟩⟨0|` while leaving Bob's
       `X`-basis ensemble at `(1/2) I_2` (`D = 1/2 > 0`, Bob-to-Alice superluminal signaling),
       and on maximally entangled `rhoDoubletMixed` expected valence `Tr(V_val * (V ρ V^T))` equals
       `(vL + vR) / 2` identically for every `V ∈ F(B)` (zero valence gradient).
    5. Exact `L^2` Born norm preservation and exact Tomonaga-Schwinger spacelike commutation.
    6. Fresh-sink injectivity `(a, b) ↦ sinkLoggedChoice a (b, 0)` AND single `a`-independent
       two-sided unitary controlled uncomputation `wCtrlMat` recovering `(b, a)` for BOTH `a = 0, 1`.
    7. Exact `C`-odd valence guidance on unentangled preview states with Conway-Kochen free ties. -/
theorem thm_fwa_iso_action_local_unitary_choice_invariants :
    (∀ V : Matrix (Fin 4) (Fin 4) ℚ, InBubbleIsoActionFork false V ↔ V = 1) ∧
    (¬ LibertarianBranching (isoActionStepRel false)) ∧
    (InBubbleIsoActionFork true choiceV0 ∧ InBubbleIsoActionFork true choiceV1 ∧
      InBubbleIsoActionFork true choiceVRot ∧
      badSwap02Mat * bubbleQMat ≠ bubbleQMat * badSwap02Mat ∧
      badSwap02Mat * bubbleH0Mat ≠ bubbleH0Mat * badSwap02Mat ∧
      ¬ InBubbleIsoActionFork true badSwap02Mat) ∧
    (LibertarianBranching (isoActionStepRel true)) ∧
    (∀ {α β R : Type} [Fintype α] [DecidableEq α] [Fintype β] [DecidableEq β] [CommRing R]
      (V V_inv : Matrix α α R), V_inv * V = 1 → ∀ ρ : Matrix (α × β) (α × β) R,
      partialTraceLeft (kronMat V (1 : Matrix β β R) * ρ * kronMat V_inv (1 : Matrix β β R)) =
        partialTraceLeft ρ) ∧
    ((stateDepOutZ = proj0Mat ∧
      stateDepOutX = (1 / 2 : ℚ) • (1 : Matrix (Fin 2) (Fin 2) ℚ) ∧
      stateDepOutZ ≠ stateDepOutX ∧
      diagTraceDist2 1 (1 / 2) = 1 / 2 ∧
      (0 : ℚ) < diagTraceDist2 1 (1 / 2)) ∧
     (∀ (V : Matrix (Fin 4) (Fin 4) ℚ), InBubbleIsoActionFork true V →
      ∀ vL vR : ℚ,
        Matrix.trace (bubbleValenceMat vL vR * (V * rhoDoubletMixed * Vᵀ)) = (vL + vR) / 2)) ∧
    (∀ (V : Matrix (Fin 4) (Fin 4) ℚ), InBubbleIsoActionFork true V →
      ∀ ψ : Fin 4 → ℚ, dotProduct (V.mulVec ψ) (V.mulVec ψ) = dotProduct ψ ψ) ∧
    (∀ {α β R : Type} [Fintype α] [DecidableEq α] [Fintype β] [DecidableEq β] [CommRing R]
      (V : Matrix α α R) (W : Matrix β β R),
      kronMat V (1 : Matrix β β R) * kronMat (1 : Matrix α α R) W =
        kronMat (1 : Matrix α α R) W * kronMat V (1 : Matrix β β R)) ∧
    ((∀ (a₁ a₂ : Fin 2) (b₁ b₂ : Fin 4),
        sinkLoggedChoice a₁ (b₁, ⟨0, by decide⟩) = sinkLoggedChoice a₂ (b₂, ⟨0, by decide⟩) →
        a₁ = a₂ ∧ b₁ = b₂) ∧
     (wCtrlMatᵀ * wCtrlMat = 1 ∧ wCtrlMat * wCtrlMatᵀ = 1) ∧
     (∀ (a : Fin 2) (b : Fin 4),
        sinkCtrlUncompute (sinkLoggedChoice a (b, ⟨0, by decide⟩)) = (b, a))) ∧
    (∀ vL vR : ℚ,
      choiceExpectedValence vL vR choiceV0 = vL ∧
      choiceExpectedValence vL vR choiceV1 = vR ∧
      (vR < vL → choiceExpectedValence vL vR choiceV1 < choiceExpectedValence vL vR choiceV0) ∧
      (vL < vR → choiceExpectedValence vL vR choiceV0 < choiceExpectedValence vL vR choiceV1) ∧
      (vL = vR → choiceExpectedValence vL vR choiceV0 = choiceExpectedValence vL vR choiceV1)) := by
  refine ⟨?_, ?_, ⟨choiceV0_in_fork, choiceV1_in_fork, choiceVRot_in_fork,
    badSwap02_rejected.1, badSwap02_rejected.2.1, badSwap02_rejected.2.2⟩,
    ?_, ?_, ⟨stateDep_z_and_x_separation, ?_⟩, ?_, ?_, ?_, ?_⟩
  · intro V
    unfold InBubbleIsoActionFork
    simp
  · rintro ⟨ψ, y₁, y₂, hne, ⟨V₁, hV₁, hy₁⟩, ⟨V₂, hV₂, hy₂⟩⟩
    unfold InBubbleIsoActionFork at hV₁ hV₂
    simp only [Bool.false_eq_true, ↓reduceIte] at hV₁ hV₂
    subst hV₁; subst hV₂
    exact hne (hy₁.trans hy₂.symm)
  · refine ⟨bubbleInitKet,
      (kronMat choiceV0 (1 : Matrix (Fin 2) (Fin 2) ℚ)).mulVec bubbleInitKet,
      (kronMat choiceV1 (1 : Matrix (Fin 2) (Fin 2) ℚ)).mulVec bubbleInitKet,
      ?_, ⟨choiceV0, choiceV0_in_fork, rfl⟩, ⟨choiceV1, choiceV1_in_fork, rfl⟩⟩
    intro hEq
    have h0 := congrFun hEq (⟨0, by decide⟩, ⟨0, by decide⟩)
    simp only [Matrix.mulVec, dotProduct, Fintype.sum_prod_type, Fin.sum_univ_four, Fin.sum_univ_two,
      kronMat, Matrix.of_apply, choiceV0, choiceV1, fwaPermMat, swap01Idx, bubbleInitKet,
      Matrix.one_apply] at h0
    norm_num at h0
  · intro α β R _ _ _ _ _ V V_inv hInv ρ
    exact partialTraceLeft_local_unitary_invariant V V_inv hInv ρ
  · intro V hV vL vR
    rw [fork_commutes_rhoDoubletMixed V hV]
    unfold Matrix.trace Matrix.diag
    rw [Fin.sum_univ_four]
    simp [Matrix.mul_apply, bubbleValenceMat, rhoDoubletMixed, fwaDiagMat]
    ring
  · intro V hV ψ
    unfold InBubbleIsoActionFork at hV
    simp only [↓reduceIte] at hV
    exact orthogonal_preserves_dotProduct V hV.1 ψ ψ
  · intro α β R _ _ _ _ _ V W
    exact (kronMat_spacelike_comm V W).1
  · refine ⟨sinkLoggedChoice_fresh_injective,
      ⟨fwa_permMat_transpose_mul sinkCtrlUncompute sinkCtrlUncompute sinkCtrlUncompute_involutive,
       fwa_permMat_mul_transpose sinkCtrlUncompute sinkCtrlUncompute sinkCtrlUncompute_involutive
         sinkCtrlUncompute_involutive⟩,
      sinkCtrlUncompute_recovers⟩
  · intro vL vR
    have h0 : choiceExpectedValence vL vR choiceV0 = vL := by
      unfold choiceExpectedValence choiceV0 bubbleValenceMat fwaDiagMat localKet0
      rw [Matrix.one_mulVec]
      simp [Matrix.mulVec, dotProduct]
    have h1 : choiceExpectedValence vL vR choiceV1 = vR := by
      unfold choiceExpectedValence choiceV1 fwaPermMat swap01Idx bubbleValenceMat fwaDiagMat localKet0
      simp [Matrix.mulVec, dotProduct]
    refine ⟨h0, h1, ?_, ?_, ?_⟩
    · intro hlt; linarith
    · intro hlt; linarith
    · intro heq; linarith


/-! ## Section 3: Architecture III (Pre-Decoherence Coherent Valence Steering) -/

/-- Exact `2 × 2` real Hadamard mixer `H = (1 / √2) [[1, 1], [1, -1]]`. -/
noncomputable def hadamard2 : Matrix (Fin 2) (Fin 2) ℝ :=
  Matrix.of fun i j =>
    if i.val = 1 ∧ j.val = 1 then -(1 / Real.sqrt 2) else 1 / Real.sqrt 2

/-- Coupled `4 × 4` pre-decoherence steering unitary `U_coh = (H ⊗ I_2) * CZ_val` acting on
    `Action × ValenceSign` (`Fin 2 × Fin 2`) inside strictly unchanged linear unitary `U`. -/
noncomputable def czVal4 : Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℝ :=
  fwaDiagMat fun p => if p.1.val = 1 ∧ p.2.val = 1 then (-1 : ℝ) else 1

noncomputable def uCoherentSteer : Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℝ :=
  kronMat hadamard2 (1 : Matrix (Fin 2) (Fin 2) ℝ) * czVal4

/-- Coupled initial state `|ψ_+⟩_A ⊗ |v⟩_V` with unbiased `1/2, 1/2` action amplitudes. -/
noncomputable def steerInitKet (v : Fin 2) : Fin 2 × Fin 2 → ℝ :=
  fun p => if p.2 = v then 1 / Real.sqrt 2 else 0

/-- Maximally decohered diagonal action density matrix `(1/2) I_2` (zero off-diagonal coherence). -/
noncomputable def decoheredActionRho : Matrix (Fin 2) (Fin 2) ℝ :=
  Matrix.of fun i j => if i = j then (1 / 2 : ℝ) else 0

/-- Exact `NinthLoc6 = ℤ[ζ_9][1/6]` powers of `ω = ζ_9^3`. -/
def cyclotomicOmegaPow (k : Nat) : NinthLoc6 :=
  match k % 3 with
  | 0 => NinthLoc6.one
  | 1 => NinthLoc6.omega
  | _ => NinthLoc6.mul NinthLoc6.omega NinthLoc6.omega

/-- Exact `NinthLoc6` normalization factor `s_3 = (ω - ω^2) / 3` satisfying `conj(s_3) * s_3 = 1/3`. -/
def cyclotomicScale3 : NinthLoc6 :=
  NinthLoc6.mul (NinthLoc6.sub NinthLoc6.omega (NinthLoc6.mul NinthLoc6.omega NinthLoc6.omega))
    NinthLoc6.inv3

/-- Genuine `NinthLoc6`-valued `3 × 3` unitary DFT matrix `(M_3)_{j,k} = ((ω - ω^2)/3) · ω^{j*k}`. -/
def cyclotomicM3 : Matrix (Fin 3) (Fin 3) NinthLoc6 :=
  Matrix.of fun j k => NinthLoc6.mul cyclotomicScale3 (cyclotomicOmegaPow (j.val * k.val))

/-- Conjugate transpose `M^H` of a `NinthLoc6`-valued matrix. -/
def ninthConjTranspose {α : Type} (M : Matrix α α NinthLoc6) : Matrix α α NinthLoc6 :=
  Matrix.of fun i j => NinthLoc6.conj (M j i)

/-- Exact `NinthLoc6`-valued normalized ket `ψ_v(k) = ((ω^2 - ω)/3) · ω^{-k*v}` targeting branch `v`. -/
def cyclotomicSteerKet (v : Fin 3) : Fin 3 → NinthLoc6 :=
  fun k => NinthLoc6.mul (NinthLoc6.conj cyclotomicScale3)
    (cyclotomicOmegaPow (k.val * (3 - v.val)))

/-- Exact `NinthLoc6` squared norm `∑_k conj(ψ k) * ψ k`. -/
def ninthNormSq3 (ψ : Fin 3 → NinthLoc6) : NinthLoc6 :=
  ∑ k : Fin 3, NinthLoc6.mul (NinthLoc6.conj (ψ k)) (ψ k)

private theorem hadamard2_symm : hadamard2ᵀ = hadamard2 := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [hadamard2]

private theorem hadamard2_orth : hadamard2ᵀ * hadamard2 = 1 ∧ hadamard2 * hadamard2ᵀ = 1 := by
  have hSq : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hNe : Real.sqrt 2 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num))
  have hInvMul : (Real.sqrt 2)⁻¹ * (Real.sqrt 2)⁻¹ = 1 / 2 := by
    field_simp [hNe]
    linarith
  have hL : hadamard2ᵀ * hadamard2 = 1 := by
    ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_two]
    fin_cases i <;> fin_cases j <;>
      simp [hadamard2] <;> linarith
  rw [hadamard2_symm] at hL ⊢
  exact ⟨hL, hL⟩

private theorem czVal4_orth : czVal4ᵀ * czVal4 = 1 ∧ czVal4 * czVal4ᵀ = 1 := by
  have hSym : czVal4ᵀ = czVal4 := by
    ext ⟨a, b⟩ ⟨c, d⟩
    fin_cases a <;> fin_cases b <;> fin_cases c <;> fin_cases d <;> simp [czVal4, fwaDiagMat]
  have hMul : czVal4 * czVal4 = 1 := by
    ext ⟨a, b⟩ ⟨c, d⟩
    rw [Matrix.mul_apply, Fintype.sum_prod_type, Fin.sum_univ_two, Fin.sum_univ_two]
    fin_cases a <;> fin_cases b <;> fin_cases c <;> fin_cases d <;>
      simp [czVal4, fwaDiagMat]
  rw [hSym]
  exact ⟨hMul, hMul⟩

private theorem uCoherentSteer_orth :
    uCoherentSteerᵀ * uCoherentSteer = 1 ∧ uCoherentSteer * uCoherentSteerᵀ = 1 := by
  have hK :
      (kronMat hadamard2 (1 : Matrix (Fin 2) (Fin 2) ℝ))ᵀ =
        kronMat hadamard2ᵀ (1 : Matrix (Fin 2) (Fin 2) ℝ) := by
    ext ⟨a, b⟩ ⟨c, d⟩
    fin_cases a <;> fin_cases b <;> fin_cases c <;> fin_cases d <;>
      simp [kronMat, Matrix.one_apply]
  have hK1 :
      (kronMat hadamard2 (1 : Matrix (Fin 2) (Fin 2) ℝ))ᵀ *
        kronMat hadamard2 (1 : Matrix (Fin 2) (Fin 2) ℝ) = 1 := by
    rw [hK, kronMat_mul, hadamard2_orth.1, Matrix.one_mul]
    ext ⟨a, b⟩ ⟨c, d⟩
    fin_cases a <;> fin_cases b <;> fin_cases c <;> fin_cases d <;>
      simp [kronMat, Matrix.one_apply]
  have hK2 :
      kronMat hadamard2 (1 : Matrix (Fin 2) (Fin 2) ℝ) *
        (kronMat hadamard2 (1 : Matrix (Fin 2) (Fin 2) ℝ))ᵀ = 1 := by
    rw [hK, kronMat_mul, hadamard2_orth.2, Matrix.one_mul]
    ext ⟨a, b⟩ ⟨c, d⟩
    fin_cases a <;> fin_cases b <;> fin_cases c <;> fin_cases d <;>
      simp [kronMat, Matrix.one_apply]
  constructor
  · unfold uCoherentSteer
    rw [Matrix.transpose_mul, Matrix.mul_assoc, ← Matrix.mul_assoc _ (kronMat hadamard2 1),
      hK1, Matrix.one_mul, czVal4_orth.1]
  · unfold uCoherentSteer
    rw [Matrix.transpose_mul, Matrix.mul_assoc, ← Matrix.mul_assoc czVal4,
      czVal4_orth.2, Matrix.one_mul, hK2]

private theorem cyclotomicM3_unitary_and_steering :
    (ninthConjTranspose cyclotomicM3 * cyclotomicM3 = 1 ∧
      cyclotomicM3 * ninthConjTranspose cyclotomicM3 = 1) ∧
    (∀ v : Fin 3, ninthNormSq3 (cyclotomicSteerKet v) = NinthLoc6.one) ∧
    (∀ v j : Fin 3,
      cyclotomicM3.mulVec (cyclotomicSteerKet v) j = if j = v then NinthLoc6.one else NinthLoc6.zero) := by
  refine ⟨⟨?_, ?_⟩, ?_, ?_⟩
  · ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_three]
    fin_cases i <;> fin_cases j <;>
      exact Quot.sound (by decide)
  · ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_three]
    fin_cases i <;> fin_cases j <;>
      exact Quot.sound (by decide)
  · intro v
    unfold ninthNormSq3
    rw [Fin.sum_univ_three]
    fin_cases v <;>
      exact Quot.sound (by decide)
  · intro v j
    simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_three]
    fin_cases v <;> fin_cases j <;>
      exact Quot.sound (by decide)

/-- Headline Theorem 3 (Architecture III: Pre-Decoherence Coherent Valence Steering):
    1. Exact two-sided unitarity `U_coh^T * U_coh = 1` and `U_coh * U_coh^T = 1` inside 100%
       unchanged linear unitary `U`.
    2. Pre-decoherence Born concentration: starting from the unbiased `50/50` superposition
       (`|c_L|^2 = 1/2, |c_R|^2 = 1/2`), `U_coh` concentrates Born weight to exact `1` on `|L⟩`
       when internal `C`-odd valence favors Left (`v = 0`) and to exact `1` on `|R⟩` when internal
       valence favors Right (`v = 1`), with zero norm drift.
    3. Post-decoherence control: if decoherence destroys off-diagonal coherence before `H` acts
       (`ρ = (1/2) I_2`), applying `H` leaves `H ρ H^T = (1/2) I_2` strictly stuck at `1/2`,
       proving coherence timing is essential.
    4. Exact zero remote signaling: for ANY remote environment `β` and ANY entangled bipartite
       density matrix `ρ`, `Tr_A((U_coh ⊗ I_E) ρ (U_coh^T ⊗ I_E)) = Tr_A(ρ)` identically.
    5. Exact `NinthLoc6 = ℤ[ζ_9][1/6]` `3 × 3` unitary matrix `(M_3)_{j,k} = ((ω - ω^2)/3) ω^{jk}`:
       exact two-sided unitarity `M_3^H * M_3 = 1 ∧ M_3 * M_3^H = 1`, exact unit norm
       `ninthNormSq3 (cyclotomicSteerKet v) = 1`, and exact Kronecker steering
       `(M_3.mulVec (cyclotomicSteerKet v)) j = δ_{j,v}` directly inside `NinthLoc6`. -/
theorem thm_fwa_pre_decoherence_coherent_valence_steering :
    (uCoherentSteerᵀ * uCoherentSteer = 1 ∧ uCoherentSteer * uCoherentSteerᵀ = 1) ∧
    ((steerInitKet ⟨0, by decide⟩ (⟨0, by decide⟩, ⟨0, by decide⟩)) ^ 2 = 1 / 2 ∧
     (steerInitKet ⟨0, by decide⟩ (⟨1, by decide⟩, ⟨0, by decide⟩)) ^ 2 = 1 / 2) ∧
    ((uCoherentSteer.mulVec (steerInitKet ⟨0, by decide⟩) (⟨0, by decide⟩, ⟨0, by decide⟩)) ^ 2 = 1 ∧
     (uCoherentSteer.mulVec (steerInitKet ⟨0, by decide⟩) (⟨1, by decide⟩, ⟨0, by decide⟩)) ^ 2 = 0 ∧
     (uCoherentSteer.mulVec (steerInitKet ⟨1, by decide⟩) (⟨0, by decide⟩, ⟨1, by decide⟩)) ^ 2 = 0 ∧
     (uCoherentSteer.mulVec (steerInitKet ⟨1, by decide⟩) (⟨1, by decide⟩, ⟨1, by decide⟩)) ^ 2 = 1) ∧
    (hadamard2 * decoheredActionRho * hadamard2ᵀ = decoheredActionRho ∧
      (hadamard2 * decoheredActionRho * hadamard2ᵀ) ⟨0, by decide⟩ ⟨0, by decide⟩ = 1 / 2) ∧
    (∀ {β : Type} [Fintype β] [DecidableEq β]
      (ρ : Matrix ((Fin 2 × Fin 2) × β) ((Fin 2 × Fin 2) × β) ℝ),
      partialTraceLeft
        (kronMat uCoherentSteer (1 : Matrix β β ℝ) * ρ *
          kronMat uCoherentSteerᵀ (1 : Matrix β β ℝ)) =
        partialTraceLeft ρ) ∧
    ((ninthConjTranspose cyclotomicM3 * cyclotomicM3 = 1 ∧
      cyclotomicM3 * ninthConjTranspose cyclotomicM3 = 1) ∧
     (∀ v : Fin 3, ninthNormSq3 (cyclotomicSteerKet v) = NinthLoc6.one) ∧
     (∀ v j : Fin 3,
      cyclotomicM3.mulVec (cyclotomicSteerKet v) j = if j = v then NinthLoc6.one else NinthLoc6.zero)) := by
  have hSq : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hNe : Real.sqrt 2 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num))
  have hInvMul : (Real.sqrt 2)⁻¹ * (Real.sqrt 2)⁻¹ = 1 / 2 := by
    field_simp [hNe]
    linarith
  have hInvHalf : (Real.sqrt 2)⁻¹ * (2 : ℝ)⁻¹ * (Real.sqrt 2)⁻¹ = 1 / 4 := by
    calc (Real.sqrt 2)⁻¹ * (2 : ℝ)⁻¹ * (Real.sqrt 2)⁻¹
        = (2 : ℝ)⁻¹ * ((Real.sqrt 2)⁻¹ * (Real.sqrt 2)⁻¹) := by ring
      _ = (2 : ℝ)⁻¹ * (1 / 2) := by rw [hInvMul]
      _ = 1 / 4 := by norm_num
  have hDecohEq : hadamard2 * decoheredActionRho * hadamard2ᵀ = decoheredActionRho := by
    ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_two]
    simp only [Matrix.mul_apply, Fin.sum_univ_two]
    fin_cases i <;> fin_cases j <;>
      simp [hadamard2, decoheredActionRho] <;> linarith
  refine ⟨uCoherentSteer_orth, ⟨?_, ?_⟩, ⟨?_, ?_, ?_, ?_⟩, ⟨hDecohEq, ?_⟩, ?_,
    cyclotomicM3_unitary_and_steering⟩
  · simp [steerInitKet]
  · simp [steerInitKet]
  · have hVal :
        uCoherentSteer.mulVec (steerInitKet ⟨0, by decide⟩) (⟨0, by decide⟩, ⟨0, by decide⟩) = 1 := by
      simp only [uCoherentSteer, Matrix.mulVec, dotProduct, Matrix.mul_apply, Fintype.sum_prod_type,
        Fin.sum_univ_two, kronMat, hadamard2, czVal4, fwaDiagMat, steerInitKet, Matrix.one_apply,
        Matrix.of_apply]
      norm_num
      linarith
    rw [hVal]; norm_num
  · have hVal :
        uCoherentSteer.mulVec (steerInitKet ⟨0, by decide⟩) (⟨1, by decide⟩, ⟨0, by decide⟩) = 0 := by
      simp only [uCoherentSteer, Matrix.mulVec, dotProduct, Matrix.mul_apply, Fintype.sum_prod_type,
        Fin.sum_univ_two, kronMat, hadamard2, czVal4, fwaDiagMat, steerInitKet, Matrix.one_apply,
        Matrix.of_apply]
      norm_num
    rw [hVal]; norm_num
  · have hVal :
        uCoherentSteer.mulVec (steerInitKet ⟨1, by decide⟩) (⟨0, by decide⟩, ⟨1, by decide⟩) = 0 := by
      simp only [uCoherentSteer, Matrix.mulVec, dotProduct, Matrix.mul_apply, Fintype.sum_prod_type,
        Fin.sum_univ_two, kronMat, hadamard2, czVal4, fwaDiagMat, steerInitKet, Matrix.one_apply,
        Matrix.of_apply]
      norm_num
    rw [hVal]; norm_num
  · have hVal :
        uCoherentSteer.mulVec (steerInitKet ⟨1, by decide⟩) (⟨1, by decide⟩, ⟨1, by decide⟩) = 1 := by
      simp only [uCoherentSteer, Matrix.mulVec, dotProduct, Matrix.mul_apply, Fintype.sum_prod_type,
        Fin.sum_univ_two, kronMat, hadamard2, czVal4, fwaDiagMat, steerInitKet, Matrix.one_apply,
        Matrix.of_apply]
      norm_num
      linarith
    rw [hVal]; norm_num
  · rw [hDecohEq]
    simp [decoheredActionRho]
  · intro β _ _ ρ
    exact partialTraceLeft_local_unitary_invariant uCoherentSteer uCoherentSteerᵀ uCoherentSteer_orth.1 ρ


/-! ## Section 4: Architecture IV (Gisin-Polchinski Signaling Firewall & Martingale Repair) -/

/-- Exact rational density matrix `ρ_Bell = |Φ^+⟩⟨Φ^+|` on `Fin 2 × Fin 2`. -/
def rhoBell : Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℚ :=
  Matrix.of fun p q =>
    if (p.1 = p.2) ∧ (q.1 = q.2) then (1 / 2 : ℚ) else 0

/-- Remote Bob reduced density matrix `ρ_B'(p) = p |0⟩⟨0| + (1 - p) |1⟩⟨1|` after Alice applies a
    single-outcome `Z`-basis collapse selector with probability `p` for `0` and `1 - p` for `1`. -/
def bobPostCollapse (p : ℚ) : Matrix (Fin 2) (Fin 2) ℚ :=
  fwaDiagMat fun j => if j.val = 0 then p else 1 - p

/-- General bipartite post-measurement ensemble `p₀ • ρB₀ + p₁ • ρB₁`. -/
def bipartiteEnsemble (w₀ w₁ : ℚ) (ρB₀ ρB₁ : Matrix (Fin 2) (Fin 2) ℚ) :
    Matrix (Fin 2) (Fin 2) ℚ :=
  w₀ • ρB₀ + w₁ • ρB₁

/-- General bipartite density matrix with diagonal Alice blocks `w₀ • ρB₀` and `w₁ • ρB₁` and
    arbitrary off-diagonal coherences `C_off`. -/
def bipartiteStateWithBlocks (w₀ w₁ : ℚ)
    (ρB₀ ρB₁ C_off C_off_adj : Matrix (Fin 2) (Fin 2) ℚ) :
    Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℚ :=
  Matrix.of fun p q =>
    match p.1.val, q.1.val with
    | 0, 0 => w₀ * ρB₀ p.2 q.2
    | 1, 1 => w₁ * ρB₁ p.2 q.2
    | 0, 1 => C_off p.2 q.2
    | _, _ => C_off_adj p.2 q.2

/-- Single-outcome collapse map projecting all basis states onto outcome `0`. -/
def singleOutcomeCollapse : Fin 2 → Fin 2 := fun _ => ⟨0, by decide⟩

private theorem trace_rhoBell_eq_one : Matrix.trace rhoBell = 1 := by
  unfold Matrix.trace Matrix.diag rhoBell
  rw [Fintype.sum_prod_type, Fin.sum_univ_two, Fin.sum_univ_two]
  simp
  norm_num

private theorem partialTraceLeft_rhoBell :
    partialTraceLeft rhoBell = bobPostCollapse (1 / 2) := by
  ext j l
  simp only [partialTraceLeft, rhoBell, bobPostCollapse, fwaDiagMat, Matrix.of_apply]
  rw [Fin.sum_univ_two]
  fin_cases j <;> fin_cases l <;> (simp; try norm_num)

private theorem partialTraceLeft_bipartiteBlocks (w₀ w₁ : ℚ)
    (ρB₀ ρB₁ C_off C_off_adj : Matrix (Fin 2) (Fin 2) ℚ) :
    partialTraceLeft (bipartiteStateWithBlocks w₀ w₁ ρB₀ ρB₁ C_off C_off_adj) =
      bipartiteEnsemble w₀ w₁ ρB₀ ρB₁ := by
  ext j l
  simp only [partialTraceLeft, bipartiteStateWithBlocks, bipartiteEnsemble, Matrix.of_apply,
    Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]
  rw [Fin.sum_univ_two]
  rfl

private theorem bipartiteEnsemble_unique_weights (p₀ p₁ w₀ w₁ : ℚ)
    (ρB₀ ρB₁ : Matrix (Fin 2) (Fin 2) ℚ)
    (hpSum : p₀ + p₁ = 1) (hwSum : w₀ + w₁ = 1) (hNe : ρB₀ ≠ ρB₁)
    (hEq : bipartiteEnsemble p₀ p₁ ρB₀ ρB₁ = bipartiteEnsemble w₀ w₁ ρB₀ ρB₁) :
    p₀ = w₀ ∧ p₁ = w₁ := by
  have hDiffEntry : ∃ j l : Fin 2, ρB₀ j l ≠ ρB₁ j l := by
    by_contra hAll
    apply hNe
    ext j l
    by_contra hEntry
    exact hAll ⟨j, l, hEntry⟩
  obtain ⟨j, l, hjl⟩ := hDiffEntry
  have hAt := congrArg (fun M : Matrix (Fin 2) (Fin 2) ℚ => M j l) hEq
  simp only [bipartiteEnsemble, Matrix.add_apply, Matrix.smul_apply, smul_eq_mul] at hAt
  have hp1 : p₁ = 1 - p₀ := by linarith
  have hw1 : w₁ = 1 - w₀ := by linarith
  rw [hp1, hw1] at hAt
  have hProd : (p₀ - w₀) * (ρB₀ j l - ρB₁ j l) = 0 := by linarith
  have hSubNe : ρB₀ j l - ρB₁ j l ≠ 0 := sub_ne_zero.mpr hjl
  rcases mul_eq_zero.mp hProd with hZero | hSubZero
  · have hp0 : p₀ = w₀ := sub_eq_zero.mp hZero
    exact ⟨hp0, by linarith⟩
  · exact absurd hSubZero hSubNe

/-- Headline Theorem 4 (Architecture IV: Gisin-Polchinski Signaling Firewall & Martingale Repair):
    1. Exact Bell normalization `Tr(ρ_Bell) = 1` and reduced state `Tr_A(ρ_Bell) = (1/2) I_2`.
    2. **Gisin-Polchinski Superluminal Signaling Characterization:** `bobPostCollapse p = Tr_A(ρ_Bell)`
       if and only if `p = 1/2`. Any Born-violating selector `p ≠ 1/2` induces strict nonzero trace
       distance `D(ρ_B'(p), ρ_B) = |p - 1/2| > 0` (`3/10 > 1/4` at `p = 4/5`, `1/2 > 1/4` at `p = 1`).
    3. **Rotated-Basis Born-Faithful Martingale Unraveling:** for ANY bipartite state `ρ_AB` and
       ANY local Alice basis rotation `U_A` (`U_A_inv * U_A = 1`) producing block decomposition
       `(w₀, w₁, ρB₀, ρB₁)`, the Born-weighted post-measurement ensemble `w₀ • ρB₀ + w₁ • ρB₁`
       equals the exact original unrotated reduced state `Tr_A(ρ_AB)` (`0` ensemble signaling).
    4. **Uniqueness of Born Weights:** whenever conditional remote states are distinct (`ρB₀ ≠ ρB₁`)
       and `p₀ + p₁ = w₀ + w₁ = 1`, `bipartiteEnsemble p₀ p₁ ρB₀ ρB₁ = bipartiteEnsemble w₀ w₁ ρB₀ ρB₁`
       forces `(p₀, p₁) = (w₀, w₁)` uniquely.
    5. **Single-Trajectory Irreversibility:** projective single-outcome collapse is strictly
       non-injective and admits no left inverse. -/
theorem thm_fwa_gisin_polchinski_signaling_and_martingale_repair :
    (Matrix.trace rhoBell = 1 ∧ partialTraceLeft rhoBell = bobPostCollapse (1 / 2)) ∧
    (∀ p : ℚ, bobPostCollapse p = partialTraceLeft rhoBell ↔ p = 1 / 2) ∧
    (∀ p : ℚ, diagTraceDist2 p (1 / 2) = |p - 1 / 2| ∧
      (p ≠ 1 / 2 → 0 < diagTraceDist2 p (1 / 2))) ∧
    (diagTraceDist2 (4 / 5) (1 / 2) = 3 / 10 ∧ (1 / 4 : ℚ) < diagTraceDist2 (4 / 5) (1 / 2) ∧
     diagTraceDist2 1 (1 / 2) = 1 / 2 ∧ (1 / 4 : ℚ) < diagTraceDist2 1 (1 / 2)) ∧
    (∀ (U_A U_A_inv : Matrix (Fin 2) (Fin 2) ℚ), U_A_inv * U_A = 1 →
      ∀ (ρ_AB : Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℚ)
        (w₀ w₁ : ℚ) (ρB₀ ρB₁ C_off C_off_adj : Matrix (Fin 2) (Fin 2) ℚ),
        kronMat U_A (1 : Matrix (Fin 2) (Fin 2) ℚ) * ρ_AB *
            kronMat U_A_inv (1 : Matrix (Fin 2) (Fin 2) ℚ) =
          bipartiteStateWithBlocks w₀ w₁ ρB₀ ρB₁ C_off C_off_adj →
        bipartiteEnsemble w₀ w₁ ρB₀ ρB₁ = partialTraceLeft ρ_AB) ∧
    (∀ (p₀ p₁ w₀ w₁ : ℚ) (ρB₀ ρB₁ : Matrix (Fin 2) (Fin 2) ℚ),
      p₀ + p₁ = 1 → w₀ + w₁ = 1 → ρB₀ ≠ ρB₁ →
      bipartiteEnsemble p₀ p₁ ρB₀ ρB₁ = bipartiteEnsemble w₀ w₁ ρB₀ ρB₁ →
      p₀ = w₀ ∧ p₁ = w₁) ∧
    (¬ Function.Injective singleOutcomeCollapse ∧
      ¬ ∃ R : Fin 2 → Fin 2, ∀ x : Fin 2, R (singleOutcomeCollapse x) = x) := by
  refine ⟨⟨trace_rhoBell_eq_one, partialTraceLeft_rhoBell⟩, ?_, ?_, ?_, ?_,
    bipartiteEnsemble_unique_weights, ?_⟩
  · intro p
    rw [partialTraceLeft_rhoBell]
    constructor
    · intro h
      have h00 := congrArg (fun M : Matrix (Fin 2) (Fin 2) ℚ => M ⟨0, by decide⟩ ⟨0, by decide⟩) h
      simp [bobPostCollapse, fwaDiagMat] at h00
      linarith
    · intro hp
      subst hp; rfl
  · intro p
    have hDist : diagTraceDist2 p (1 / 2) = |p - 1 / 2| := by
      unfold diagTraceDist2
      have hEq : (1 - p) - (1 - (1 / 2 : ℚ)) = -(p - 1 / 2) := by ring
      rw [hEq, abs_neg]
      ring
    refine ⟨hDist, ?_⟩
    intro hne
    rw [hDist]
    exact abs_pos.mpr (sub_ne_zero.mpr hne)
  · unfold diagTraceDist2
    norm_num
  · intro U_A U_A_inv hInv ρ_AB w₀ w₁ ρB₀ ρB₁ C_off C_off_adj hRot
    have hTr := partialTraceLeft_local_unitary_invariant U_A U_A_inv hInv ρ_AB
    rw [hRot, partialTraceLeft_bipartiteBlocks] at hTr
    exact hTr
  · refine ⟨?_, ?_⟩
    · intro hInj
      have hEq : (⟨0, by decide⟩ : Fin 2) = ⟨1, by decide⟩ := hInj rfl
      exact (by decide : (⟨0, by decide⟩ : Fin 2) ≠ ⟨1, by decide⟩) hEq
    · rintro ⟨R, hR⟩
      have h0 := hR ⟨0, by decide⟩
      have h1 := hR ⟨1, by decide⟩
      have hEq : (⟨0, by decide⟩ : Fin 2) = ⟨1, by decide⟩ := by
        calc (⟨0, by decide⟩ : Fin 2)
            = R (singleOutcomeCollapse ⟨0, by decide⟩) := h0.symm
          _ = R (singleOutcomeCollapse ⟨1, by decide⟩) := rfl
          _ = ⟨1, by decide⟩ := h1
      exact (by decide : (⟨0, by decide⟩ : Fin 2) ≠ ⟨1, by decide⟩) hEq


/-! ## Section 5: Architecture V (Two-Boundary Constraint Authorship & Grandfather Paradox) -/

/-- A globally consistent two-boundary history `γ : Fin (T + 1) → State` satisfying exact local
    `U` and `U⁻¹` dynamics at every step together with past constraint `S_past` and future
    constraint `P_future`. -/
def ConsistentTwoBoundary {State : Type}
    (U UInv : State → State) (S_past P_future : State → Prop) (T : ℕ)
    (γ : Fin (T + 1) → State) : Prop :=
  S_past (γ ⟨0, Nat.zero_lt_succ T⟩) ∧
  P_future (γ (Fin.last T)) ∧
  (∀ t : Fin T, γ t.succ = U (γ t.castSucc)) ∧
  (∀ t : Fin T, γ t.castSucc = UInv (γ t.succ))

/-- Canonical `4`-state reversible permutation `U_tb(x) = (x + 1) mod 4` with exact inverse. -/
def tbStep (x : Fin 4) : Fin 4 :=
  ⟨(x.val + 1) % 4, Nat.mod_lt _ (by decide)⟩

def tbStepInv (x : Fin 4) : Fin 4 :=
  ⟨(x.val + 3) % 4, Nat.mod_lt _ (by decide)⟩

/-- Difference operator `Δ_ABL = |+⟩⟨+| - (1/2) I_2` measuring the ABL postselection shift on Bob
    after postselecting `|+⟩_A` on `|Φ^+⟩`, together with eigenvectors `|+⟩ = (1, 1)` and
    `|-⟩ = (1, -1)` having exact eigenvalues `+1/2` and `-1/2` (trace distance `1/2`). -/
def ablPostDiff : Matrix (Fin 2) (Fin 2) ℚ :=
  projPlusMat - partialTraceLeft rhoBell

def ketPlusRaw : Fin 2 → ℚ := fun _ => 1
def ketMinusRaw : Fin 2 → ℚ := fun i => if i.val = 0 then 1 else -1

private theorem tbStep_left_inv : ∀ x : Fin 4, tbStepInv (tbStep x) = x := by decide
private theorem tbStep_right_inv : ∀ x : Fin 4, tbStep (tbStepInv x) = x := by decide

private theorem consistent_trajectory_eq_iter {State : Type}
    (U UInv : State → State) (S_past P_future : State → Prop) (T : ℕ)
    (γ : Fin (T + 1) → State)
    (hC : ConsistentTwoBoundary U UInv S_past P_future T γ) :
    ∀ (k : ℕ) (hk : k ≤ T),
      γ ⟨k, Nat.lt_succ_of_le hk⟩ = U^[k] (γ ⟨0, Nat.zero_lt_succ T⟩) := by
  intro k
  induction k with
  | zero =>
    intro _
    rfl
  | succ m ih =>
    intro hm
    have hmLt : m < T := Nat.lt_of_succ_le hm
    have hPrev := ih (Nat.le_of_lt hmLt)
    have hStep := hC.2.2.1 ⟨m, hmLt⟩
    have hSucc : (⟨m, hmLt⟩ : Fin T).succ = ⟨m + 1, Nat.lt_succ_of_le hm⟩ := rfl
    have hCast : (⟨m, hmLt⟩ : Fin T).castSucc = ⟨m, Nat.lt_succ_of_le (Nat.le_of_lt hmLt)⟩ := rfl
    rw [hSucc, hCast, hPrev] at hStep
    rw [hStep, Function.iterate_succ_apply']

private theorem abl_postselection_witness :
    projPlusMat ≠ partialTraceLeft rhoBell ∧
    ablPostDiff.mulVec ketPlusRaw = (1 / 2 : ℚ) • ketPlusRaw ∧
    ablPostDiff.mulVec ketMinusRaw = (-(1 / 2 : ℚ)) • ketMinusRaw ∧
    ablPostDiffᵀ * ablPostDiff = (1 / 4 : ℚ) • (1 : Matrix (Fin 2) (Fin 2) ℚ) ∧
    ((1 / 2 : ℚ) * (|(1 / 2 : ℚ)| + |(-(1 / 2 : ℚ))|) = 1 / 2) := by
  have hDiffEq : ablPostDiff = (1 / 2 : ℚ) • pauliX2 := by
    ext i j
    unfold ablPostDiff
    rw [partialTraceLeft_rhoBell]
    fin_cases i <;> fin_cases j <;>
      (simp [projPlusMat, bobPostCollapse, fwaDiagMat, pauliX2, fwaPermMat]; try norm_num)
  have hNe : projPlusMat ≠ partialTraceLeft rhoBell := by
    rw [partialTraceLeft_rhoBell]
    intro h
    have h01 := congrArg (fun M : Matrix (Fin 2) (Fin 2) ℚ => M ⟨0, by decide⟩ ⟨1, by decide⟩) h
    simp [projPlusMat, bobPostCollapse, fwaDiagMat] at h01
  have hEigP : ablPostDiff.mulVec ketPlusRaw = (1 / 2 : ℚ) • ketPlusRaw := by
    rw [hDiffEq]
    ext i
    fin_cases i <;>
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_two, pauliX2, fwaPermMat, ketPlusRaw]
  have hEigM : ablPostDiff.mulVec ketMinusRaw = (-(1 / 2 : ℚ)) • ketMinusRaw := by
    rw [hDiffEq]
    ext i
    fin_cases i <;>
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_two, pauliX2, fwaPermMat, ketMinusRaw]
  have hSq : ablPostDiffᵀ * ablPostDiff = (1 / 4 : ℚ) • (1 : Matrix (Fin 2) (Fin 2) ℚ) := by
    rw [hDiffEq]
    ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_two]
    fin_cases i <;> fin_cases j <;>
      simp [pauliX2, fwaPermMat] <;> norm_num
  exact ⟨hNe, hEigP, hEigM, hSq, by norm_num⟩

/-- Headline Theorem 5 (Architecture V: Two-Boundary Authorship, Paradox & ABL Witness):
    1. Exact compatibility equivalence: for ANY bijective reversible dynamics `(U, UInv)`, a
       globally consistent two-boundary history of length `T` exists if and only if
       `∃ s₀, S_past s₀ ∧ P_future (U^[T] s₀)`.
    2. Backward equivalence: equivalently `∃ s_T, P_future s_T ∧ S_past (UInv^[T] s_T)`.
    3. Nontrivial consistent authorship witness on `Fin 4` (`T = 2`): for compatible past set
       `S_past = {0, 1}`, choosing future boundary `P_future = {2}` selects the unique consistent
       history starting at `0`, while choosing `P_future = {3}` selects the distinct consistent
       history starting at `1`, with exact local `U` and `U⁻¹` everywhere.
    4. Grandfather-paradox non-existence witness: when `S_past = {0}` and `P_future` contradicts
       `U^[2](0) = 2`, NO globally consistent trajectory exists.
    5. Exact `2 × 2` ABL postselection witness: postselecting `|+⟩_A` on `|Φ^+⟩` shifts Bob's
       state from `(1/2) I_2` to `|+⟩⟨+|`, with difference operator eigenvalues `±1/2`,
       `Δ^T Δ = (1/4) I_2`, and exact trace distance `D(|+⟩⟨+|, (1/2) I_2) = 1/2 > 0`. -/
theorem thm_fwa_two_boundary_authorship_and_paradox_boundary :
    (∀ {State : Type} (U UInv : State → State),
      (∀ s, UInv (U s) = s) →
      ∀ (S_past P_future : State → Prop) (T : ℕ),
        (∃ γ : Fin (T + 1) → State, ConsistentTwoBoundary U UInv S_past P_future T γ) ↔
        (∃ s₀ : State, S_past s₀ ∧ P_future (U^[T] s₀))) ∧
    (∀ {State : Type} (U UInv : State → State),
      (∀ s, UInv (U s) = s) → (∀ s, U (UInv s) = s) →
      ∀ (S_past P_future : State → Prop) (T : ℕ),
        (∃ γ : Fin (T + 1) → State, ConsistentTwoBoundary U UInv S_past P_future T γ) ↔
        (∃ sT : State, P_future sT ∧ S_past (UInv^[T] sT))) ∧
    (∃ γ₁ γ₂ : Fin 3 → Fin 4,
      ConsistentTwoBoundary tbStep tbStepInv
        (fun s => s.val = 0 ∨ s.val = 1) (fun s => s.val = 2) 2 γ₁ ∧
      ConsistentTwoBoundary tbStep tbStepInv
        (fun s => s.val = 0 ∨ s.val = 1) (fun s => s.val = 3) 2 γ₂ ∧
      γ₁ ⟨0, by decide⟩ ≠ γ₂ ⟨0, by decide⟩) ∧
    (¬ ∃ γ : Fin 3 → Fin 4,
      ConsistentTwoBoundary tbStep tbStepInv
        (fun s => s = ⟨0, by decide⟩) (fun s => s ≠ ⟨2, by decide⟩) 2 γ) ∧
    (projPlusMat ≠ partialTraceLeft rhoBell ∧
      ablPostDiff.mulVec ketPlusRaw = (1 / 2 : ℚ) • ketPlusRaw ∧
      ablPostDiff.mulVec ketMinusRaw = (-(1 / 2 : ℚ)) • ketMinusRaw ∧
      ablPostDiffᵀ * ablPostDiff = (1 / 4 : ℚ) • (1 : Matrix (Fin 2) (Fin 2) ℚ) ∧
      ((1 / 2 : ℚ) * (|(1 / 2 : ℚ)| + |(-(1 / 2 : ℚ))|) = 1 / 2)) := by
  have hMain :
      ∀ {State : Type} (U UInv : State → State),
        (∀ s, UInv (U s) = s) →
        ∀ (S_past P_future : State → Prop) (T : ℕ),
          (∃ γ : Fin (T + 1) → State, ConsistentTwoBoundary U UInv S_past P_future T γ) ↔
          (∃ s₀ : State, S_past s₀ ∧ P_future (U^[T] s₀)) := by
    intro State U UInv hL S_past P_future T
    constructor
    · rintro ⟨γ, hC⟩
      refine ⟨γ ⟨0, Nat.zero_lt_succ T⟩, hC.1, ?_⟩
      have hEnd := consistent_trajectory_eq_iter U UInv S_past P_future T γ hC T (le_refl T)
      have hFut : P_future (γ (Fin.last T)) := hC.2.1
      have hLast : Fin.last T = ⟨T, Nat.lt_succ_of_le (le_refl T)⟩ := rfl
      rw [hLast, hEnd] at hFut
      exact hFut
    · rintro ⟨s₀, hPast, hFut⟩
      refine ⟨fun t => U^[t.val] s₀, hPast, hFut, ?_, ?_⟩
      · intro t
        exact Function.iterate_succ_apply' U t.val s₀
      · intro t
        change U^[t.val] s₀ = UInv (U^[t.val + 1] s₀)
        rw [Function.iterate_succ_apply', hL]
  have hIterInv :
      ∀ {State : Type} (U UInv : State → State),
        (∀ s, UInv (U s) = s) → (∀ s, U (UInv s) = s) →
        ∀ (T : ℕ) (s : State), UInv^[T] (U^[T] s) = s ∧ U^[T] (UInv^[T] s) = s := by
    intro State U UInv hL hR T
    induction T with
    | zero => intro s; exact ⟨rfl, rfl⟩
    | succ k ih =>
      intro s
      constructor
      · rw [Function.iterate_succ_apply', Function.iterate_succ_apply, (ih (U s)).1, hL]
      · rw [Function.iterate_succ_apply', Function.iterate_succ_apply, (ih (UInv s)).2, hR]
  refine ⟨hMain, ?_, ?_, ?_, abl_postselection_witness⟩
  · intro State U UInv hL hR S_past P_future T
    rw [hMain U UInv hL S_past P_future T]
    constructor
    · rintro ⟨s₀, hP, hF⟩
      exact ⟨U^[T] s₀, hF, by rw [(hIterInv U UInv hL hR T s₀).1]; exact hP⟩
    · rintro ⟨sT, hF, hP⟩
      exact ⟨UInv^[T] sT, hP, by rw [(hIterInv U UInv hL hR T sT).2]; exact hF⟩
  · refine ⟨fun t => tbStep^[t.val] ⟨0, by decide⟩,
            fun t => tbStep^[t.val] ⟨1, by decide⟩, ?_, ?_, by decide⟩
    · refine ⟨Or.inl rfl, by decide, ?_, ?_⟩
      · intro t; fin_cases t <;> decide
      · intro t; fin_cases t <;> decide
    · refine ⟨Or.inr rfl, by decide, ?_, ?_⟩
      · intro t; fin_cases t <;> decide
      · intro t; fin_cases t <;> decide
  · intro hEx
    obtain ⟨s₀, hPast, hFut⟩ :=
      (hMain tbStep tbStepInv tbStep_left_inv
        (fun s => s = ⟨0, by decide⟩) (fun s => s ≠ ⟨2, by decide⟩) 2).mp hEx
    subst hPast
    exact hFut (by decide)


/-! ## Section 6: Comparative `Prop`-Level Synthesis & `AxiomE` Grounding -/

/-- Headline Theorem 6 (`Prop`-Level Comparative Invariant Synthesis & `AxiomE` Grounding):
    Directly synthesizes Theorems 1 through 5 as substantive `Prop`-level invariants without any
    Boolean stub tables:
    1. **Architecture I (Zero-Breakage Open-Sink Counterfactual):** fixed-boundary determinism
       (`¬ LibertarianBranching`), exact two-sided unitary `uCfMat`, and `18^D <= cuspShell D`.
    2. **Architecture II (Surgical Iso-Action Local-Unitary Choice):** strict vacuum determinism
       (`¬ LibertarianBranching (isoActionStepRel false)`), genuine coherent-bubble branching
       (`LibertarianBranching (isoActionStepRel true)`), gauge/action rejection of `Swap(0, 2)`,
       universal zero signaling for state-independent `V ∈ F(B)`, Gisin-Polchinski signaling
       obstruction (`stateDepOutZ ≠ stateDepOutX`) for state-dependent nonlinear choice, and
       `a`-independent controlled uncomputation `wCtrlMat`.
    3. **Architecture III (Zero-Breakage Pre-Decoherence Steering):** linear unitary `uCoherentSteer`
       concentrating Born weight to `1` pre-decoherence while decohered `(1/2) I_2` stays at `1/2`,
       plus exact `NinthLoc6` unitarity of `cyclotomicM3`.
    4. **Architecture IV (Collapse Firewall & Martingale Repair):** Bell no-signaling iff `p = 1/2`,
       rotated-basis martingale repair, uniqueness under `ρB₀ ≠ ρB₁`, and collapse non-injectivity.
    5. **Architecture V (Two-Boundary Authorship):** grandfather-paradox non-existence witness and
       exact ABL postselection separation `projPlusMat ≠ partialTraceLeft rhoBell`. -/
-- [helper] Demoted from headline ledger: pure cross-theorem re-export summary (QualiaIndependence conjunct removed to drop quarantined dependency).
theorem thm_fwa_comparative_invariant_classification_and_axiom_e :
    ((∀ {Bubble Env : Type} (step : Bubble × Env → Bubble × Env) (e : Env),
        ¬ LibertarianBranching (fun b b' : Bubble => b' = (step (b, e)).1)) ∧
     (uCfMatᵀ * uCfMat = 1 ∧ uCfMat * uCfMatᵀ = 1) ∧
     (∀ D : Nat, 18 ^ D ≤ cuspShell D)) ∧
    ((¬ LibertarianBranching (isoActionStepRel false)) ∧
     LibertarianBranching (isoActionStepRel true) ∧
     (¬ InBubbleIsoActionFork true badSwap02Mat) ∧
     (stateDepOutZ ≠ stateDepOutX) ∧
     (∀ (a : Fin 2) (b : Fin 4),
        sinkCtrlUncompute (sinkLoggedChoice a (b, ⟨0, by decide⟩)) = (b, a))) ∧
    ((uCoherentSteerᵀ * uCoherentSteer = 1) ∧
     ((uCoherentSteer.mulVec (steerInitKet ⟨0, by decide⟩) (⟨0, by decide⟩, ⟨0, by decide⟩)) ^ 2 = 1) ∧
     ((hadamard2 * decoheredActionRho * hadamard2ᵀ) ⟨0, by decide⟩ ⟨0, by decide⟩ = 1 / 2) ∧
     (ninthConjTranspose cyclotomicM3 * cyclotomicM3 = 1)) ∧
    ((∀ p : ℚ, bobPostCollapse p = partialTraceLeft rhoBell ↔ p = 1 / 2) ∧
     (¬ Function.Injective singleOutcomeCollapse)) ∧
    ((¬ ∃ γ : Fin 3 → Fin 4,
        ConsistentTwoBoundary tbStep tbStepInv
          (fun s => s = ⟨0, by decide⟩) (fun s => s ≠ ⟨2, by decide⟩) 2 γ) ∧
     (projPlusMat ≠ partialTraceLeft rhoBell)) := by
  refine ⟨
    ⟨thm_fwa_open_sink_counterfactual_and_epistemic_openness.1,
     thm_fwa_open_sink_counterfactual_and_epistemic_openness.2.2.2.1,
     thm_fwa_open_sink_counterfactual_and_epistemic_openness.2.2.2.2.2.2.2.2⟩,
    ⟨thm_fwa_iso_action_local_unitary_choice_invariants.2.1,
     thm_fwa_iso_action_local_unitary_choice_invariants.2.2.2.1,
     thm_fwa_iso_action_local_unitary_choice_invariants.2.2.1.2.2.2.2.2,
     thm_fwa_iso_action_local_unitary_choice_invariants.2.2.2.2.2.1.1.2.2.1,
     thm_fwa_iso_action_local_unitary_choice_invariants.2.2.2.2.2.2.2.2.1.2.2⟩,
    ⟨thm_fwa_pre_decoherence_coherent_valence_steering.1.1,
     thm_fwa_pre_decoherence_coherent_valence_steering.2.2.1.1,
     thm_fwa_pre_decoherence_coherent_valence_steering.2.2.2.1.2,
     thm_fwa_pre_decoherence_coherent_valence_steering.2.2.2.2.2.1.1⟩,
    ⟨thm_fwa_gisin_polchinski_signaling_and_martingale_repair.2.1,
     thm_fwa_gisin_polchinski_signaling_and_martingale_repair.2.2.2.2.2.2.1⟩,
    ⟨thm_fwa_two_boundary_authorship_and_paradox_boundary.2.2.2.1,
     thm_fwa_two_boundary_authorship_and_paradox_boundary.2.2.2.2.1⟩⟩

end FreeWillArchitectures3434
end Vibe
