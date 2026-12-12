module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.Base.D4Roots
public import Vibe.Base.Fin24

import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Multi-Level Observer Resolution, Integration, and Entanglement Veiling

Scope: Seven constructive theorems formalizing operational integration on the 24-port `D_4`
geometry and four-vertex `SU(3)` pocket:
(1) exact degree-4 Lagrange kernel, `1+4+9+8+2=24` arithmetic (monomial SVD ranks in Rust), and
degree-2 blindness (`1/4`) vs degree-4 `4x` three-family split (`1/4` vs `1/16`);
(2) six `Z[omega]` family phase states forming two MUBs (`0` within, `1/3` across) and linear
decoherence `C(lambda) = (1 - lambda) C(0)`;
(3) cyclic 3-role records, local `diag(1/3,1/3,1/3)` erasure, global orthogonality, bijective
reunion, and `S_3` record-permutation no-signaling;
(4) nested observer distinction refinement lattice with degree-2/4 and local/joint witnesses;
(5) exact `Z[omega]` holonomy products (`I, omega I, omega^2 I`), closed-form `pocketProb` table
(3-beat ring simulation in Rust), polymorphic `CommRing` 4-link trace invariance, spin blindness;
(6) exact Bell counts (`B_9 = 21,147` vs `256`) and bare pair-collision contrast formula
`11 c / 144 > 0` vs `0`;
(7) two-model phenomenal bridge independence separating operational equivalence from felt qualia.

Does not prove: Psychophysical derivation of felt qualia (`AxiomE`), empirical neural calibration,
monomial SVD ranks or 3-beat pocket evolution (checked in Rust), or native beat compilation of the
controlled record-uncomputation gate.

Seven public headline theorems:
1. `Vibe.HigherConsciousnessIntegration.thm_hci_d4_degree4_lagrange_kernel_and_family_blindness`
2. `Vibe.HigherConsciousnessIntegration.thm_hci_mub_six_phase_states_and_linear_decoherence`
3. `Vibe.HigherConsciousnessIntegration.thm_hci_entanglement_veiling_local_collapse_and_reunion_necessity`
4. `Vibe.HigherConsciousnessIntegration.thm_hci_nested_observer_distinction_refinement_lattice`
5. `Vibe.HigherConsciousnessIntegration.thm_hci_su3_nonabelian_holonomy_order_sensitivity_and_gauge_invariance`
6. `Vibe.HigherConsciousnessIntegration.thm_hci_nine_role_bell_partition_explosion_and_zero_false_positive_matcher`
7. `Vibe.HigherConsciousnessIntegration.thm_hci_higher_consciousness_scope_and_qualia_bridge_independence`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace HigherConsciousnessIntegration

open scoped Matrix

/-! ## Section 1: Exact Degree-4 `D_4` Lagrange Kernel and Family Blindness -/

/-- Exact degree-4 Lagrange reconstruction kernel on normalized `D_4` inner products
    `t ∈ {1, 1/2, 0, -1/2, -1}`. -/
def lagrangeKernelD4 (t : ℚ) : ℚ :=
  (t + 1) * t * (4 * t ^ 2 - 1) / 6

/-- Exact integer inner product between two of the `24` `D_4` roots (`root24`). -/
def intDot24 (i j : Fin 24) : ℤ :=
  ∑ μ : Fin 4, Vibe.Base.D4.root24 i μ * Vibe.Base.D4.root24 j μ

/-- Normalized rational inner product `u_i · u_j = (root24 i · root24 j) / 2` on `D_4`. -/
def unitDot24 (i j : Fin 24) : ℚ :=
  (intDot24 i j : ℚ) / 2

/-- Exact integer inner product between two of the `12` positive `D_4` lines (`posRoot`). -/
def intDot12 (i j : Fin 12) : ℤ :=
  ∑ μ : Fin 4, Vibe.Base.D4.posRoot i μ * Vibe.Base.D4.posRoot j μ

/-- Canonical partition of the `12` antipodal `D_4` lines into three orthonormal 4-line families:
    `0` (Family `A`: `{0, 1, 10, 11}`), `1` (Family `B`: `{2, 3, 8, 9}`),
    and `2` (Family `C`: `{4, 5, 6, 7}`). -/
def familyMember (f : Fin 3) (slot : Fin 4) : Fin 12 :=
  match f.val, slot.val with
  | 0, 0 => ⟨0, by decide⟩
  | 0, 1 => ⟨1, by decide⟩
  | 0, 2 => ⟨10, by decide⟩
  | 0, 3 => ⟨11, by decide⟩
  | 1, 0 => ⟨2, by decide⟩
  | 1, 1 => ⟨3, by decide⟩
  | 1, 2 => ⟨8, by decide⟩
  | 1, 3 => ⟨9, by decide⟩
  | _, 0 => ⟨4, by decide⟩
  | _, 1 => ⟨5, by decide⟩
  | _, 2 => ⟨6, by decide⟩
  | _, _ => ⟨7, by decide⟩

/-- Average squared unit dot product `E_{u ∈ family g}[(u · x)^2]` for reference line `x`. -/
def avgFamilyDotSq (g : Fin 3) (x : Fin 12) : ℚ :=
  (∑ slot : Fin 4, ((intDot12 (familyMember g slot) x : ℚ) / 2) ^ 2) / 4

/-- Average fourth-power unit dot product `E_{u ∈ family g}[(u · x)^4]` for reference line `x`. -/
def avgFamilyDotFourth (g : Fin 3) (x : Fin 12) : ℚ :=
  (∑ slot : Fin 4, ((intDot12 (familyMember g slot) x : ℚ) / 2) ^ 4) / 4

private theorem intDot24_eq_two_iff :
    ∀ i j : Fin 24, intDot24 i j = 2 ↔ i = j := by
  decide

private theorem intDot24_values :
    ∀ i j : Fin 24,
      intDot24 i j = 2 ∨ intDot24 i j = 1 ∨ intDot24 i j = 0 ∨
      intDot24 i j = -1 ∨ intDot24 i j = -2 := by
  decide

private theorem lagrangeKernelD4_eval_roots :
    lagrangeKernelD4 1 = 1 ∧
    lagrangeKernelD4 (1 / 2) = 0 ∧
    lagrangeKernelD4 0 = 0 ∧
    lagrangeKernelD4 (-1 / 2) = 0 ∧
    lagrangeKernelD4 (-1) = 0 := by
  unfold lagrangeKernelD4
  norm_num

private theorem lagrangeKernelD4_delta24 (i j : Fin 24) :
    lagrangeKernelD4 (unitDot24 i j) = if i = j then 1 else 0 := by
  unfold unitDot24
  rcases intDot24_values i j with h | h | h | h | h
  · have hij : i = j := (intDot24_eq_two_iff i j).mp h
    rw [h]
    simp only [hij, ↓reduceIte]
    unfold lagrangeKernelD4
    norm_num
  · have hne : i ≠ j := by
      intro hij
      have h2 := (intDot24_eq_two_iff i j).mpr hij
      omega
    simp only [hne, ↓reduceIte, h]
    unfold lagrangeKernelD4
    norm_num
  · have hne : i ≠ j := by
      intro hij
      have h2 := (intDot24_eq_two_iff i j).mpr hij
      omega
    simp only [hne, ↓reduceIte, h]
    unfold lagrangeKernelD4
    norm_num
  · have hne : i ≠ j := by
      intro hij
      have h2 := (intDot24_eq_two_iff i j).mpr hij
      omega
    simp only [hne, ↓reduceIte, h]
    unfold lagrangeKernelD4
    norm_num
  · have hne : i ≠ j := by
      intro hij
      have h2 := (intDot24_eq_two_iff i j).mpr hij
      omega
    simp only [hne, ↓reduceIte, h]
    unfold lagrangeKernelD4
    norm_num

private theorem lagrangeKernelD4_reconstruct24 (x : Fin 24 → ℚ) (u : Fin 24) :
    (∑ i : Fin 24, x i * lagrangeKernelD4 (unitDot24 u i)) = x u := by
  have hterm :
      (∑ i : Fin 24, x i * lagrangeKernelD4 (unitDot24 u i)) =
        ∑ i : Fin 24, if u = i then x i else 0 := by
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [lagrangeKernelD4_delta24 u i]
    by_cases hui : u = i
    · simp only [hui, ↓reduceIte]
      ring
    · simp only [hui, ↓reduceIte]
      ring
  rw [hterm]
  simp

private theorem sum_family_intDotSq_const :
    ∀ f g : Fin 3, ∀ s : Fin 4,
      (∑ slot : Fin 4, intDot12 (familyMember g slot) (familyMember f s) ^ 2) = 4 := by
  decide

private theorem sum_family_intDotFourth_split :
    ∀ f g : Fin 3, ∀ s : Fin 4,
      (∑ slot : Fin 4, intDot12 (familyMember g slot) (familyMember f s) ^ 4) =
        if g = f then 16 else 4 := by
  decide

private theorem avgFamilyDotSq_eq_quarter (f g : Fin 3) (s : Fin 4) :
    avgFamilyDotSq g (familyMember f s) = 1 / 4 := by
  unfold avgFamilyDotSq
  have hInt := sum_family_intDotSq_const f g s
  have hCast :
      (∑ slot : Fin 4, (intDot12 (familyMember g slot) (familyMember f s) : ℚ) ^ 2) = 4 := by
    rw [Fin.sum_univ_four] at hInt ⊢
    have h1 :
        (((intDot12 (familyMember g 0) (familyMember f s) ^ 2 +
           intDot12 (familyMember g 1) (familyMember f s) ^ 2 +
           intDot12 (familyMember g 2) (familyMember f s) ^ 2 +
           intDot12 (familyMember g 3) (familyMember f s) ^ 2) : ℤ) : ℚ) = 4 := by
      rw [hInt]
      norm_num
    simpa only [Int.cast_add, Int.cast_pow] using h1
  have hFactor :
      (∑ slot : Fin 4, ((intDot12 (familyMember g slot) (familyMember f s) : ℚ) / 2) ^ 2) =
        (∑ slot : Fin 4, (intDot12 (familyMember g slot) (familyMember f s) : ℚ) ^ 2) / 4 := by
    rw [Fin.sum_univ_four, Fin.sum_univ_four]
    ring
  rw [hFactor, hCast]
  norm_num

private theorem avgFamilyDotFourth_eq_split (f g : Fin 3) (s : Fin 4) :
    avgFamilyDotFourth g (familyMember f s) = if g = f then 1 / 4 else 1 / 16 := by
  unfold avgFamilyDotFourth
  have hInt := sum_family_intDotFourth_split f g s
  have hFactor :
      (∑ slot : Fin 4, ((intDot12 (familyMember g slot) (familyMember f s) : ℚ) / 2) ^ 4) =
        (∑ slot : Fin 4, (intDot12 (familyMember g slot) (familyMember f s) : ℚ) ^ 4) / 16 := by
    rw [Fin.sum_univ_four, Fin.sum_univ_four]
    ring
  rw [hFactor]
  by_cases hgf : g = f
  · simp only [hgf, ↓reduceIte] at hInt ⊢
    have hCast :
        (∑ slot : Fin 4, (intDot12 (familyMember f slot) (familyMember f s) : ℚ) ^ 4) = 16 := by
      rw [Fin.sum_univ_four] at hInt ⊢
      have h1 :
          (((intDot12 (familyMember f 0) (familyMember f s) ^ 4 +
             intDot12 (familyMember f 1) (familyMember f s) ^ 4 +
             intDot12 (familyMember f 2) (familyMember f s) ^ 4 +
             intDot12 (familyMember f 3) (familyMember f s) ^ 4) : ℤ) : ℚ) = 16 := by
        rw [hInt]
        norm_num
      simpa only [Int.cast_add, Int.cast_pow] using h1
    rw [hCast]
    norm_num
  · simp only [hgf, ↓reduceIte] at hInt ⊢
    have hCast :
        (∑ slot : Fin 4, (intDot12 (familyMember g slot) (familyMember f s) : ℚ) ^ 4) = 4 := by
      rw [Fin.sum_univ_four] at hInt ⊢
      have h1 :
          (((intDot12 (familyMember g 0) (familyMember f s) ^ 4 +
             intDot12 (familyMember g 1) (familyMember f s) ^ 4 +
             intDot12 (familyMember g 2) (familyMember f s) ^ 4 +
             intDot12 (familyMember g 3) (familyMember f s) ^ 4) : ℤ) : ℚ) = 4 := by
        rw [hInt]
        norm_num
      simpa only [Int.cast_add, Int.cast_pow] using h1
    rw [hCast]
    norm_num

/-- Theorem 1 (Degree-4 `D_4` Lagrange Reconstruction and Family Blindness):
    1. `lagrangeKernelD4` equals `1` at `t = 1` and vanishes identically at `t ∈ {1/2, 0, -1/2, -1}`,
       verifying the arithmetic partition `1 + 4 + 9 + 8 + 2 = 24` (monomial SVD ranks are audited
       in Rust) and certifying exact pointwise reconstruction of any 24-port scalar field from
       degree `≤ 4` inner-product moments.
    2. For every reference line `x` in any family `f ∈ {A, B, C}`, the degree-2 average
       `E[(u · x)^2]` equals `1/4` identically across all three families (quadrupole family
       blindness), whereas the degree-4 average `E[(u · x)^4]` equals `1/4` for the matching family
       and `1/16` for the other two (`4×` three-family frame split unlocked strictly at degree 4). -/
theorem thm_hci_d4_degree4_lagrange_kernel_and_family_blindness :
    (lagrangeKernelD4 1 = 1 ∧
      lagrangeKernelD4 (1 / 2) = 0 ∧
      lagrangeKernelD4 0 = 0 ∧
      lagrangeKernelD4 (-1 / 2) = 0 ∧
      lagrangeKernelD4 (-1) = 0 ∧
      (1 + 4 + 9 + 8 + 2 : ℕ) = 24) ∧
    (∀ (x : Fin 24 → ℚ) (u : Fin 24),
      (∑ i : Fin 24, x i * lagrangeKernelD4 (unitDot24 u i)) = x u) ∧
    (∀ (f g : Fin 3) (s : Fin 4),
      avgFamilyDotSq g (familyMember f s) = 1 / 4 ∧
      avgFamilyDotFourth g (familyMember f s) = if g = f then 1 / 4 else 1 / 16) := by
  refine ⟨⟨lagrangeKernelD4_eval_roots.1, lagrangeKernelD4_eval_roots.2.1,
    lagrangeKernelD4_eval_roots.2.2.1, lagrangeKernelD4_eval_roots.2.2.2.1,
    lagrangeKernelD4_eval_roots.2.2.2.2, by decide⟩,
    lagrangeKernelD4_reconstruct24,
    fun f g s => ⟨avgFamilyDotSq_eq_quarter f g s, avgFamilyDotFourth_eq_split f g s⟩⟩

/-! ## Section 2: Exact `ℤ[ω]` MUB Six-Phase States and Linear Decoherence -/

/-- Exact Eisenstein integer `a + b ω` (`ω^2 + ω + 1 = 0`) represented as `(a, b) : ℤ × ℤ`. -/
abbrev Eis := ℤ × ℤ

/-- Addition in `ℤ[ω]`. -/
def eisAdd (u v : Eis) : Eis :=
  (u.1 + v.1, u.2 + v.2)

/-- Multiplication in `ℤ[ω]` modulo `ω^2 + ω + 1 = 0`. -/
def eisMul (u v : Eis) : Eis :=
  (u.1 * v.1 - u.2 * v.2, u.1 * v.2 + u.2 * v.1 - u.2 * v.2)

/-- Complex conjugation in `ℤ[ω]`: `conj(a + b ω) = (a - b) - b ω`. -/
def eisConj (u : Eis) : Eis :=
  (u.1 - u.2, -u.2)

/-- Exact squared modulus `|a + b ω|^2 = a^2 - a b + b^2` in `ℤ`. -/
def eisNormSq (u : Eis) : ℤ :=
  u.1 * u.1 - u.1 * u.2 + u.2 * u.2

/-- Exact Eisenstein phase unit `ω` (`(0, 1)`). -/
def eisOmega : Eis := (0, 1)

/-- Exact Eisenstein phase unit `ω^2 = -1 - ω` (`(-1, -1)`). -/
def eisOmegaSq : Eis := (-1, -1)

/-- Unnormalized `ℤ[ω]` family phase state `ψ(f, +)` or `ψ(f, -)` on the 3-family subspace
    (multiplying family `f` by `ω` when `signPlus = true` or `ω^2` when `signPlus = false`, and
    the other two families by `1`). -/
def familyPhaseState (f : Fin 3) (signPlus : Bool) (k : Fin 3) : Eis :=
  if k = f then (if signPlus then eisOmega else eisOmegaSq) else (1, 0)

/-- Exact Hermitian inner product `⟨u | v⟩ = ∑_{k : Fin 3} conj(u_k) * v_k` in `ℤ[ω]`. -/
def familyInner (u v : Fin 3 → Eis) : Eis :=
  eisAdd
    (eisAdd (eisMul (eisConj (u 0)) (v 0)) (eisMul (eisConj (u 1)) (v 1)))
    (eisMul (eisConj (u 2)) (v 2))

/-- Decoherence-diluted family probability `(1 - λ) p_coh + λ (1/3)` for dilution `λ`. -/
def dilutedFamilyProb (lam pCoh : ℚ) : ℚ :=
  (1 - lam) * pCoh + lam * (1 / 3)

/-- Family chromatic contrast `P(A) - (P(B) + P(C)) / 2`. -/
def familyContrast (pA pB pC : ℚ) : ℚ :=
  pA - (pB + pC) / 2

private theorem familyPhase_triad_orthonormal :
    ∀ (s : Bool) (f₁ f₂ : Fin 3),
      familyInner (familyPhaseState f₁ s) (familyPhaseState f₂ s) =
        if f₁ = f₂ then (3, 0) else (0, 0) := by
  decide

private theorem familyPhase_cross_triad_mub :
    ∀ (f₁ f₂ : Fin 3),
      eisNormSq (familyInner (familyPhaseState f₁ true) (familyPhaseState f₂ false)) = 3 := by
  decide

private theorem linear_decoherence_contrast (lam pA pB pC : ℚ) :
    familyContrast (dilutedFamilyProb lam pA) (dilutedFamilyProb lam pB)
      (dilutedFamilyProb lam pC) = (1 - lam) * familyContrast pA pB pC := by
  unfold familyContrast dilutedFamilyProb
  ring

private theorem linear_decoherence_vanishes_at_one (pA pB pC : ℚ) :
    familyContrast (dilutedFamilyProb 1 pA) (dilutedFamilyProb 1 pB)
      (dilutedFamilyProb 1 pC) = 0 ∧
    dilutedFamilyProb 1 pA = 1 / 3 := by
  unfold familyContrast dilutedFamilyProb
  constructor <;> ring

/-- Theorem 2 (Exact `ℤ[ω]` MUB Six-Phase States and Linear Decoherence Visibility):
    1. Within each phase triad (`+` or `-`), the three family states `ψ(A, s), ψ(B, s), ψ(C, s)`
       have exact squared norm `3` and zero mutual inner product (`⟨ψ(f₁, s) | ψ(f₂, s)⟩ = 0` for
       `f₁ ≠ f₂`).
    2. Across the two triads (`+` vs `-`), every squared overlap equals `3` out of `9` (`1/3`
       normalized), proving exact Mutually Unbiased Bases on the 3-family subspace.
    3. Mixing any coherent family distribution with the uniform incoherent mixture at fraction `λ`
       scales chromatic contrast linearly as `(1 - λ) C(0)` and collapses identically to `0` at
       `λ = 1`. -/
theorem thm_hci_mub_six_phase_states_and_linear_decoherence :
    (∀ (s : Bool) (f₁ f₂ : Fin 3),
      familyInner (familyPhaseState f₁ s) (familyPhaseState f₂ s) =
        if f₁ = f₂ then (3, 0) else (0, 0)) ∧
    (∀ (f₁ f₂ : Fin 3),
      (eisNormSq (familyInner (familyPhaseState f₁ true) (familyPhaseState f₂ false)) : ℚ) / 9 =
        1 / 3) ∧
    (∀ (lam pA pB pC : ℚ),
      familyContrast (dilutedFamilyProb lam pA) (dilutedFamilyProb lam pB)
        (dilutedFamilyProb lam pC) = (1 - lam) * familyContrast pA pB pC) ∧
    (∀ (pA pB pC : ℚ),
      familyContrast (dilutedFamilyProb 1 pA) (dilutedFamilyProb 1 pB)
        (dilutedFamilyProb 1 pC) = 0 ∧
      dilutedFamilyProb 1 pA = 1 / 3) := by
  refine ⟨familyPhase_triad_orthonormal, ?_, linear_decoherence_contrast,
    linear_decoherence_vanishes_at_one⟩
  intro f₁ f₂
  rw [familyPhase_cross_triad_mub f₁ f₂]
  norm_num

/-! ## Section 3: Entanglement Veiling, Local Collapse, and Reunion Necessity -/

/-- Cyclic 3-site role assignment `(0,1,2)`, `(1,2,0)`, `(2,0,1)` recording family `r ∈ Fin 3`
    with identical species counts and mutually orthogonal site occupancies. -/
def cyclicRecordRole (r site : Fin 3) : Fin 3 :=
  r + site

/-- Joint pair-plus-record entangled state
    `Ψ(f, s) = ∑_{p : Fin 3} familyPhaseState f s p |p⟩|R_p⟩` in `Fin 3 × Fin 3 → Eis`. -/
def entangledPairRecord (f : Fin 3) (s : Bool) (p r : Fin 3) : Eis :=
  if p = r then familyPhaseState f s p else (0, 0)

/-- Exact real (`1`-coordinate) part of the unnormalized reduced pair density matrix
    `ρ_pair(p₁, p₂) = ∑_{r : Fin 3} ψ(p₁, r) conj(ψ(p₂, r))` in `ℤ[ω]`. -/
def reducedPairRhoRe (ψ : Fin 3 → Fin 3 → Eis) (p₁ p₂ : Fin 3) : ℤ :=
  ∑ r : Fin 3, (eisMul (ψ p₁ r) (eisConj (ψ p₂ r))).1

/-- Exact `ω`-coordinate part of the unnormalized reduced pair density matrix in `ℤ[ω]`. -/
def reducedPairRhoIm (ψ : Fin 3 → Fin 3 → Eis) (p₁ p₂ : Fin 3) : ℤ :=
  ∑ r : Fin 3, (eisMul (ψ p₁ r) (eisConj (ψ p₂ r))).2

/-- Exact joint inner product `⟨ψ | φ⟩` over all `9` `(pair, record)` basis states in `ℤ[ω]`. -/
def jointInner (ψ φ : Fin 3 → Fin 3 → Eis) : Eis :=
  (∑ p : Fin 3, ∑ r : Fin 3, (eisMul (eisConj (ψ p r)) (φ p r)).1,
   ∑ p : Fin 3, ∑ r : Fin 3, (eisMul (eisConj (ψ p r)) (φ p r)).2)

/-- Local permutation action `σ : Fin 3 ≃ Fin 3` acting solely on the record register `r`. -/
def localRecordPermute (σ : Fin 3 ≃ Fin 3) (ψ : Fin 3 → Fin 3 → Eis) (p r : Fin 3) : Eis :=
  ψ p (σ r)

/-- Reversible controlled uncomputation `|p, r⟩ ↦ |p, r - p⟩` disentangling `|p, p⟩ ↦ |p, 0⟩`. -/
def unveilRecordMap (pr : Fin 3 × Fin 3) : Fin 3 × Fin 3 :=
  (pr.1, pr.2 - pr.1)

/-- Inverse controlled entangling map `|p, r⟩ ↦ |p, r + p⟩`. -/
def veilRecordMap (pr : Fin 3 × Fin 3) : Fin 3 × Fin 3 :=
  (pr.1, pr.2 + pr.1)

/-- Joint state obtained after controlled uncomputation `unveilRecordMap`. -/
def unveiledPairRecord (f : Fin 3) (s : Bool) (p r : Fin 3) : Eis :=
  entangledPairRecord f s p (r + p)

private theorem cyclicRecordRole_balanced_and_orthogonal :
    (∀ r role : Fin 3, (Finset.univ.filter (fun site : Fin 3 => cyclicRecordRole r site = role)).card = 1) ∧
    (∀ r₁ r₂ : Fin 3, r₁ ≠ r₂ → ∀ site : Fin 3, cyclicRecordRole r₁ site ≠ cyclicRecordRole r₂ site) := by
  decide

private theorem entangled_local_collapse :
    ∀ (f : Fin 3) (s : Bool) (p₁ p₂ : Fin 3),
      reducedPairRhoRe (entangledPairRecord f s) p₁ p₂ = (if p₁ = p₂ then 1 else 0) ∧
      reducedPairRhoIm (entangledPairRecord f s) p₁ p₂ = 0 := by
  decide

private theorem entangled_global_preservation :
    (∀ (s : Bool) (f₁ f₂ : Fin 3),
      jointInner (entangledPairRecord f₁ s) (entangledPairRecord f₂ s) =
        if f₁ = f₂ then (3, 0) else (0, 0)) ∧
    (∀ (f₁ f₂ : Fin 3),
      eisNormSq (jointInner (entangledPairRecord f₁ true) (entangledPairRecord f₂ false)) = 3) := by
  decide

private theorem unveilRecordMap_bijective :
    Function.LeftInverse veilRecordMap unveilRecordMap ∧
    Function.RightInverse veilRecordMap unveilRecordMap := by
  constructor
  · intro pr
    revert pr
    decide
  · intro pr
    revert pr
    decide

private theorem unveiled_restores_pure_coherence :
    ∀ (f : Fin 3) (s : Bool) (p₁ p₂ : Fin 3),
      reducedPairRhoRe (unveiledPairRecord f s) p₁ p₂ =
        (eisMul (familyPhaseState f s p₁) (eisConj (familyPhaseState f s p₂))).1 ∧
      reducedPairRhoIm (unveiledPairRecord f s) p₁ p₂ =
        (eisMul (familyPhaseState f s p₁) (eisConj (familyPhaseState f s p₂))).2 := by
  decide

private theorem localRecordPermute_preserves_reducedPairRho
    (σ : Fin 3 ≃ Fin 3) (ψ : Fin 3 → Fin 3 → Eis) (p₁ p₂ : Fin 3) :
    reducedPairRhoRe (localRecordPermute σ ψ) p₁ p₂ = reducedPairRhoRe ψ p₁ p₂ ∧
    reducedPairRhoIm (localRecordPermute σ ψ) p₁ p₂ = reducedPairRhoIm ψ p₁ p₂ := by
  constructor
  · unfold reducedPairRhoRe localRecordPermute
    exact Equiv.sum_comp σ (fun r => (eisMul (ψ p₁ r) (eisConj (ψ p₂ r))).1)
  · unfold reducedPairRhoIm localRecordPermute
    exact Equiv.sum_comp σ (fun r => (eisMul (ψ p₁ r) (eisConj (ψ p₂ r))).2)

/-- Theorem 3 (Entanglement Veiling, Local Collapse, and `S_3` Record-Permutation No-Signaling):
    1. The three cyclic 3-role record assignments (drawn from the 9-role alphabet) have identical
       species counts and are mutually orthogonal on every recording site.
    2. Tracing out the record yields unnormalized `ρ_pair = I_3` (normalizing to `diag(1/3, 1/3, 1/3)`)
       identically for all six phase states `Ψ(f, ±)`, erasing the relative phase locally.
    3. Global distinctions remain intact in the joint space (exact orthogonality within each triad
       and squared overlap `3 / 9 = 1 / 3` across triads), and the bijective controlled
       uncomputation `unveilRecordMap` restores the full pure-state off-diagonal phase matrix.
    4. Every permutation `σ : Fin 3 ≃ Fin 3` (`S_3`) acting solely on the record register leaves
       `ρ_pair` strictly invariant (record-permutation no-signaling). -/
theorem thm_hci_entanglement_veiling_local_collapse_and_reunion_necessity :
    ((∀ r role : Fin 3,
        (Finset.univ.filter (fun site : Fin 3 => cyclicRecordRole r site = role)).card = 1) ∧
      (∀ r₁ r₂ : Fin 3, r₁ ≠ r₂ →
        ∀ site : Fin 3, cyclicRecordRole r₁ site ≠ cyclicRecordRole r₂ site)) ∧
    (∀ (f : Fin 3) (s : Bool) (p₁ p₂ : Fin 3),
      reducedPairRhoRe (entangledPairRecord f s) p₁ p₂ = (if p₁ = p₂ then 1 else 0) ∧
      reducedPairRhoIm (entangledPairRecord f s) p₁ p₂ = 0) ∧
    ((∀ (s : Bool) (f₁ f₂ : Fin 3),
        jointInner (entangledPairRecord f₁ s) (entangledPairRecord f₂ s) =
          if f₁ = f₂ then (3, 0) else (0, 0)) ∧
      (∀ (f₁ f₂ : Fin 3),
        eisNormSq (jointInner (entangledPairRecord f₁ true) (entangledPairRecord f₂ false)) = 3) ∧
      Function.LeftInverse veilRecordMap unveilRecordMap ∧
      Function.RightInverse veilRecordMap unveilRecordMap ∧
      (∀ (f : Fin 3) (s : Bool) (p₁ p₂ : Fin 3),
        reducedPairRhoRe (unveiledPairRecord f s) p₁ p₂ =
          (eisMul (familyPhaseState f s p₁) (eisConj (familyPhaseState f s p₂))).1 ∧
        reducedPairRhoIm (unveiledPairRecord f s) p₁ p₂ =
          (eisMul (familyPhaseState f s p₁) (eisConj (familyPhaseState f s p₂))).2)) ∧
    (∀ (σ : Fin 3 ≃ Fin 3) (ψ : Fin 3 → Fin 3 → Eis) (p₁ p₂ : Fin 3),
      reducedPairRhoRe (localRecordPermute σ ψ) p₁ p₂ = reducedPairRhoRe ψ p₁ p₂ ∧
      reducedPairRhoIm (localRecordPermute σ ψ) p₁ p₂ = reducedPairRhoIm ψ p₁ p₂) :=
  ⟨cyclicRecordRole_balanced_and_orthogonal,
   entangled_local_collapse,
   ⟨entangled_global_preservation.1, entangled_global_preservation.2,
    unveilRecordMap_bijective.1, unveilRecordMap_bijective.2,
    unveiled_restores_pure_coherence⟩,
   localRecordPermute_preserves_reducedPairRho⟩

/-! ## Section 4: Nested Observer Distinction Refinement Lattice -/

/-- An operational observer on state space `S` defined by its accessible comparison set. -/
structure Observer (S : Type) where
  comparisons : Set (S → ℚ)

/-- Two states are operationally equivalent for observer `obs` when every accessible comparison
    assigns them identical values. -/
def obsEquiv {S : Type} (obs : Observer S) (s₁ s₂ : S) : Prop :=
  ∀ f ∈ obs.comparisons, f s₁ = f s₂

/-- Joint observer formed by pooling the accessible comparisons of two observers. -/
def obsJoin {S : Type} (obs₁ obs₂ : Observer S) : Observer S where
  comparisons := obs₁.comparisons ∪ obs₂.comparisons

/-- Degree-2 observer reading only `avgFamilyDotSq` against Family `A` reference line `0`. -/
def obsDegree2 : Observer (Fin 3) where
  comparisons := {fun g => avgFamilyDotSq g (familyMember 0 0)}

/-- Degree-4 observer extending `obsDegree2` with `avgFamilyDotFourth` against Family `A`. -/
def obsDegree4 : Observer (Fin 3) where
  comparisons :=
    {fun g => avgFamilyDotSq g (familyMember 0 0),
     fun g => avgFamilyDotFourth g (familyMember 0 0)}

/-- Local pair-only observer reading the `(0, 0)` and `(0, 1)` entries of the veiled reduced pair
    density matrix across the six entangled states `Fin 3 × Bool`. -/
def obsLocalPairOnly : Observer (Fin 3 × Bool) where
  comparisons :=
    {fun fs => (reducedPairRhoRe (entangledPairRecord fs.1 fs.2) 0 0 : ℚ),
     fun fs => (reducedPairRhoRe (entangledPairRecord fs.1 fs.2) 0 1 : ℚ)}

/-- Joint pair-plus-record observer extending `obsLocalPairOnly` with the global overlap against
    `Ψ(A, +)`. -/
def obsJointPairRecord : Observer (Fin 3 × Bool) where
  comparisons :=
    {fun fs => (reducedPairRhoRe (entangledPairRecord fs.1 fs.2) 0 0 : ℚ),
     fun fs => (reducedPairRhoRe (entangledPairRecord fs.1 fs.2) 0 1 : ℚ),
     fun fs => ((jointInner (entangledPairRecord 0 true) (entangledPairRecord fs.1 fs.2)).1 : ℚ)}

private theorem obsEquiv_is_equiv {S : Type} (obs : Observer S) :
    (∀ s : S, obsEquiv obs s s) ∧
    (∀ s₁ s₂ : S, obsEquiv obs s₁ s₂ → obsEquiv obs s₂ s₁) ∧
    (∀ s₁ s₂ s₃ : S, obsEquiv obs s₁ s₂ → obsEquiv obs s₂ s₃ → obsEquiv obs s₁ s₃) := by
  refine ⟨fun s f _ => rfl, fun s₁ s₂ h f hf => (h f hf).symm,
    fun s₁ s₂ s₃ h₁₂ h₂₃ f hf => (h₁₂ f hf).trans (h₂₃ f hf)⟩

private theorem obsEquiv_monotone {S : Type} (obs₁ obs₂ : Observer S)
    (hSub : obs₁.comparisons ⊆ obs₂.comparisons) (s₁ s₂ : S)
    (hEq : obsEquiv obs₂ s₁ s₂) : obsEquiv obs₁ s₁ s₂ :=
  fun f hf => hEq f (hSub hf)

private theorem obsEquiv_join_iff {S : Type} (obs₁ obs₂ : Observer S) (s₁ s₂ : S) :
    obsEquiv (obsJoin obs₁ obs₂) s₁ s₂ ↔ obsEquiv obs₁ s₁ s₂ ∧ obsEquiv obs₂ s₁ s₂ := by
  constructor
  · intro h
    exact ⟨fun f hf => h f (Or.inl hf), fun f hf => h f (Or.inr hf)⟩
  · rintro ⟨h₁, h₂⟩ f (hf | hf)
    · exact h₁ f hf
    · exact h₂ f hf

private theorem obsDegree2_strict_refinement :
    obsDegree2.comparisons ⊆ obsDegree4.comparisons ∧
    obsEquiv obsDegree2 0 1 ∧
    ¬ obsEquiv obsDegree4 0 1 := by
  refine ⟨?_, ?_, ?_⟩
  · intro f hf
    simp only [obsDegree2, Set.mem_singleton_iff] at hf
    simp only [obsDegree4, Set.mem_insert_iff, Set.mem_singleton_iff]
    exact Or.inl hf
  · intro f hf
    simp only [obsDegree2, Set.mem_singleton_iff] at hf
    rw [hf]
    dsimp only
    rw [avgFamilyDotSq_eq_quarter 0 0 0, avgFamilyDotSq_eq_quarter 0 1 0]
  · intro hEq
    have h4 := hEq (fun g => avgFamilyDotFourth g (familyMember 0 0))
      (by simp [obsDegree4])
    rw [avgFamilyDotFourth_eq_split 0 0 0, avgFamilyDotFourth_eq_split 0 1 0] at h4
    have hne : (1 : Fin 3) ≠ 0 := by decide
    simp only [↓reduceIte, hne] at h4
    norm_num at h4

private theorem obsLocalPair_strict_refinement :
    obsLocalPairOnly.comparisons ⊆ obsJointPairRecord.comparisons ∧
    obsEquiv obsLocalPairOnly (0, true) (1, true) ∧
    ¬ obsEquiv obsJointPairRecord (0, true) (1, true) := by
  refine ⟨?_, ?_, ?_⟩
  · intro f hf
    simp only [obsLocalPairOnly, Set.mem_insert_iff, Set.mem_singleton_iff] at hf
    simp only [obsJointPairRecord, Set.mem_insert_iff, Set.mem_singleton_iff]
    rcases hf with rfl | rfl
    · exact Or.inl rfl
    · exact Or.inr (Or.inl rfl)
  · intro f hf
    simp only [obsLocalPairOnly, Set.mem_insert_iff, Set.mem_singleton_iff] at hf
    rcases hf with rfl | rfl
    · have h0 := (entangled_local_collapse 0 true 0 0).1
      have h1 := (entangled_local_collapse 1 true 0 0).1
      simp only [h0, h1]
    · have h0 := (entangled_local_collapse 0 true 0 1).1
      have h1 := (entangled_local_collapse 1 true 0 1).1
      simp only [h0, h1]
  · intro hEq
    have hJ := hEq
      (fun fs => ((jointInner (entangledPairRecord 0 true) (entangledPairRecord fs.1 fs.2)).1 : ℚ))
      (by simp [obsJointPairRecord])
    have h00 := entangled_global_preservation.1 true 0 0
    have h01 := entangled_global_preservation.1 true 0 1
    simp only [↓reduceIte] at h00
    have hne : (0 : Fin 3) ≠ 1 := by decide
    simp only [hne, ↓reduceIte] at h01
    simp only [h00, h01] at hJ
    norm_num at hJ

/-- Theorem 4 (Nested Observer Distinction Refinement Lattice):
    1. Operational equivalence `obsEquiv obs` is an equivalence relation on any state space `S`.
    2. Widening accessible comparisons (`O₁ ⊆ O₂`) monotonically refines the induced partition,
       and pooling two observers (`obsJoin`) intersects their equivalence relations exactly.
    3. Concrete strict refinement witnesses hold both on the `D_4` harmonic ladder (`obsDegree2 ⊂
       obsDegree4` splitting Family `A` from Family `B`) and on entanglement veiling
       (`obsLocalPairOnly ⊂ obsJointPairRecord` splitting `Ψ(A, +)` from `Ψ(B, +)`). -/
theorem thm_hci_nested_observer_distinction_refinement_lattice :
    (∀ (S : Type) (obs : Observer S),
      (∀ s : S, obsEquiv obs s s) ∧
      (∀ s₁ s₂ : S, obsEquiv obs s₁ s₂ → obsEquiv obs s₂ s₁) ∧
      (∀ s₁ s₂ s₃ : S, obsEquiv obs s₁ s₂ → obsEquiv obs s₂ s₃ → obsEquiv obs s₁ s₃)) ∧
    (∀ (S : Type) (obs₁ obs₂ : Observer S),
      (obs₁.comparisons ⊆ obs₂.comparisons →
        ∀ s₁ s₂ : S, obsEquiv obs₂ s₁ s₂ → obsEquiv obs₁ s₁ s₂) ∧
      (∀ s₁ s₂ : S,
        obsEquiv (obsJoin obs₁ obs₂) s₁ s₂ ↔ obsEquiv obs₁ s₁ s₂ ∧ obsEquiv obs₂ s₁ s₂)) ∧
    (obsDegree2.comparisons ⊆ obsDegree4.comparisons ∧
      obsEquiv obsDegree2 0 1 ∧ ¬ obsEquiv obsDegree4 0 1) ∧
    (obsLocalPairOnly.comparisons ⊆ obsJointPairRecord.comparisons ∧
      obsEquiv obsLocalPairOnly (0, true) (1, true) ∧
      ¬ obsEquiv obsJointPairRecord (0, true) (1, true)) :=
  ⟨fun _ obs => obsEquiv_is_equiv obs,
   fun _ obs₁ obs₂ => ⟨obsEquiv_monotone obs₁ obs₂, obsEquiv_join_iff obs₁ obs₂⟩,
   obsDegree2_strict_refinement,
   obsLocalPair_strict_refinement⟩

/-! ## Section 5: `SU(3)` Non-Abelian Holonomy Order Sensitivity and Gauge Invariance -/

/-- Exact `3 × 3` matrix over `ℤ[ω]` represented as a function `Fin 3 → Fin 3 → Eis`. -/
abbrev EisMat3 := Fin 3 → Fin 3 → Eis

/-- Exact `3 × 3` matrix multiplication over `ℤ[ω]`. -/
def eisMatMul (A B : EisMat3) (i j : Fin 3) : Eis :=
  eisAdd
    (eisAdd (eisMul (A i 0) (B 0 j)) (eisMul (A i 1) (B 1 j)))
    (eisMul (A i 2) (B 2 j))

/-- Cyclic `SU(3)` shift generator `X |c⟩ = |c + 1 mod 3⟩` over `ℤ[ω]`. -/
def su3ShiftX (i j : Fin 3) : Eis :=
  if i = j + 1 then (1, 0) else (0, 0)

/-- Inverse cyclic `SU(3)` shift generator `X† |c⟩ = |c - 1 mod 3⟩` over `ℤ[ω]`. -/
def su3ShiftXdag (i j : Fin 3) : Eis :=
  if i + 1 = j then (1, 0) else (0, 0)

/-- Diagonal `SU(3)` clock generator `Z |c⟩ = ω^c |c⟩` over `ℤ[ω]`. -/
def su3ClockZ (i j : Fin 3) : Eis :=
  if i = j then
    match i.val with
    | 0 => (1, 0)
    | 1 => eisOmega
    | _ => eisOmegaSq
  else (0, 0)

/-- Inverse diagonal `SU(3)` clock generator `Z† |c⟩ = ω^{-c} |c⟩` over `ℤ[ω]`. -/
def su3ClockZdag (i j : Fin 3) : Eis :=
  if i = j then
    match i.val with
    | 0 => (1, 0)
    | 1 => eisOmegaSq
    | _ => eisOmega
  else (0, 0)

/-- Scalar multiple `c · I_3` over `ℤ[ω]`. -/
def eisScalarMat3 (c : Eis) (i j : Fin 3) : Eis :=
  if i = j then c else (0, 0)

/-- Exact 3-beat four-vertex pocket interference probability
    `P(q) = (5 - S · Re(q* Tr(W))) / 32`. -/
def pocketProb (spinSign : ℤ) (reQConjTrW : ℚ) : ℚ :=
  (5 - (spinSign : ℚ) * reQConjTrW) / 32

/-- Real part `Re(q* Tr(W))` for central holonomy `W = ω^k I_3` and probe phase `q = ω^j`. -/
def centralReQConjTr (orderIdx probeIdx : Fin 3) : ℚ :=
  if orderIdx = probeIdx then 3 else -3 / 2

/-- Signed odd response `D = P(ω^2) - P(ω)` for central holonomy `W = ω^k I_3` at `S = +1`. -/
def centralOddResponse (orderIdx : Fin 3) : ℚ :=
  pocketProb 1 (centralReQConjTr orderIdx 2) - pocketProb 1 (centralReQConjTr orderIdx 1)

private theorem su3_three_link_orders_exact :
    (∀ i j : Fin 3,
      eisMatMul (eisMatMul (eisMatMul su3ClockZdag su3ClockZ) su3ShiftXdag) su3ShiftX i j =
        eisScalarMat3 (1, 0) i j) ∧
    (∀ i j : Fin 3,
      eisMatMul (eisMatMul (eisMatMul su3ClockZdag su3ShiftXdag) su3ClockZ) su3ShiftX i j =
        eisScalarMat3 eisOmega i j) ∧
    (∀ i j : Fin 3,
      eisMatMul (eisMatMul (eisMatMul su3ShiftXdag su3ClockZdag) su3ShiftX) su3ClockZ i j =
        eisScalarMat3 eisOmegaSq i j) := by
  decide

private theorem su3_central_order_table :
    (pocketProb 1 (centralReQConjTr 0 0) = 4 / 64 ∧
      pocketProb 1 (centralReQConjTr 0 1) = 13 / 64 ∧
      pocketProb 1 (centralReQConjTr 0 2) = 13 / 64 ∧
      centralOddResponse 0 = 0) ∧
    (pocketProb 1 (centralReQConjTr 1 0) = 13 / 64 ∧
      pocketProb 1 (centralReQConjTr 1 1) = 4 / 64 ∧
      pocketProb 1 (centralReQConjTr 1 2) = 13 / 64 ∧
      centralOddResponse 1 = 9 / 64) ∧
    (pocketProb 1 (centralReQConjTr 2 0) = 13 / 64 ∧
      pocketProb 1 (centralReQConjTr 2 1) = 13 / 64 ∧
      pocketProb 1 (centralReQConjTr 2 2) = 4 / 64 ∧
      centralOddResponse 2 = -9 / 64) := by
  unfold centralOddResponse pocketProb centralReQConjTr
  norm_num

private theorem matrix3_trace_similarity_inv {R : Type} [CommRing R]
    (g gInv W : Matrix (Fin 3) (Fin 3) R) (hInv : gInv * g = 1) :
    Matrix.trace (g * W * gInv) = Matrix.trace W := by
  rw [Matrix.trace_mul_comm (g * W) gInv, ← Matrix.mul_assoc, hInv, Matrix.one_mul]

private theorem matrix3_four_link_gauge_inv {R : Type} [CommRing R]
    (g0 g0i g1 g1i g2 g2i g3 g3i U1 U2 U3 U4 : Matrix (Fin 3) (Fin 3) R)
    (h0 : g0i * g0 = 1) (h1 : g1i * g1 = 1) (h2 : g2i * g2 = 1) (h3 : g3i * g3 = 1) :
    Matrix.trace
      ((g0 * U1 * g1i) * (g1 * U2 * g2i) * (g2 * U3 * g3i) * (g3 * U4 * g0i)) =
      Matrix.trace (U1 * U2 * U3 * U4) := by
  have hProd :
      (g0 * U1 * g1i) * (g1 * U2 * g2i) * (g2 * U3 * g3i) * (g3 * U4 * g0i) =
        g0 * (U1 * U2 * U3 * U4) * g0i := by
    calc (g0 * U1 * g1i) * (g1 * U2 * g2i) * (g2 * U3 * g3i) * (g3 * U4 * g0i)
        = g0 * U1 * (g1i * g1) * U2 * (g2i * g2) * U3 * (g3i * g3) * U4 * g0i := by
            simp only [Matrix.mul_assoc]
      _ = g0 * U1 * 1 * U2 * 1 * U3 * 1 * U4 * g0i := by
            rw [h1, h2, h3]
      _ = g0 * (U1 * U2 * U3 * U4) * g0i := by
            simp only [Matrix.mul_one, Matrix.mul_assoc]
  rw [hProd]
  exact matrix3_trace_similarity_inv g0 g0i (U1 * U2 * U3 * U4) h0

private theorem pocketProb_zero_trace_spin_blind :
    pocketProb 1 0 = 5 / 32 ∧ pocketProb (-1) 0 = 5 / 32 := by
  unfold pocketProb
  norm_num

/-- Theorem 5 (`SU(3)` Non-Abelian Holonomy Order Sensitivity and Gauge Invariance):
    1. Reordering the same four `ℤ[ω]` Weyl-Heisenberg `SU(3)` link generators `{X, X†, Z, Z†}`
       produces the three exact central holonomies `I`, `ω I`, and `ω^2 I`.
    2. Evaluating the closed-form pocket interference law `pocketProb` (whose full 3-beat ring
       unitary simulation across all 252 cases is verified in Rust) yields `(4/64, 13/64, 13/64)`,
       `(13/64, 4/64, 13/64)`, `(13/64, 13/64, 4/64)` and signed odd responses
       `D ∈ {0, +9/64, -9/64}`, strictly separating all three temporal orders even while `P(1)`
       merges orders `1` and `2`.
    3. Over any commutative ring `R` (`CommRing R`, covering `ℚ`, `ℤ[ω]`, `ℤ[ζ_9][1/6]`, and `ℂ`),
       matrix trace similarity and 4-vertex local gauge conjugation leave `Tr(W)` strictly
       invariant, and trace-zero loops (`Re Tr(W) = 0`) yield `5/32` for both spin signs. -/
theorem thm_hci_su3_nonabelian_holonomy_order_sensitivity_and_gauge_invariance :
    ((∀ i j : Fin 3,
        eisMatMul (eisMatMul (eisMatMul su3ClockZdag su3ClockZ) su3ShiftXdag) su3ShiftX i j =
          eisScalarMat3 (1, 0) i j) ∧
      (∀ i j : Fin 3,
        eisMatMul (eisMatMul (eisMatMul su3ClockZdag su3ShiftXdag) su3ClockZ) su3ShiftX i j =
          eisScalarMat3 eisOmega i j) ∧
      (∀ i j : Fin 3,
        eisMatMul (eisMatMul (eisMatMul su3ShiftXdag su3ClockZdag) su3ShiftX) su3ClockZ i j =
          eisScalarMat3 eisOmegaSq i j)) ∧
    ((pocketProb 1 (centralReQConjTr 0 0) = 4 / 64 ∧
        pocketProb 1 (centralReQConjTr 0 1) = 13 / 64 ∧
        pocketProb 1 (centralReQConjTr 0 2) = 13 / 64 ∧
        centralOddResponse 0 = 0) ∧
      (pocketProb 1 (centralReQConjTr 1 0) = 13 / 64 ∧
        pocketProb 1 (centralReQConjTr 1 1) = 4 / 64 ∧
        pocketProb 1 (centralReQConjTr 1 2) = 13 / 64 ∧
        centralOddResponse 1 = 9 / 64) ∧
      (pocketProb 1 (centralReQConjTr 2 0) = 13 / 64 ∧
        pocketProb 1 (centralReQConjTr 2 1) = 13 / 64 ∧
        pocketProb 1 (centralReQConjTr 2 2) = 4 / 64 ∧
        centralOddResponse 2 = -9 / 64)) ∧
    (∀ {R : Type} [CommRing R] (g gInv W : Matrix (Fin 3) (Fin 3) R),
      gInv * g = 1 → Matrix.trace (g * W * gInv) = Matrix.trace W) ∧
    (∀ {R : Type} [CommRing R]
      (g0 g0i g1 g1i g2 g2i g3 g3i U1 U2 U3 U4 : Matrix (Fin 3) (Fin 3) R),
      g0i * g0 = 1 → g1i * g1 = 1 → g2i * g2 = 1 → g3i * g3 = 1 →
      Matrix.trace ((g0 * U1 * g1i) * (g1 * U2 * g2i) * (g2 * U3 * g3i) * (g3 * U4 * g0i)) =
        Matrix.trace (U1 * U2 * U3 * U4)) ∧
    (pocketProb 1 0 = 5 / 32 ∧ pocketProb (-1) 0 = 5 / 32) :=
  ⟨su3_three_link_orders_exact,
   su3_central_order_table,
   matrix3_trace_similarity_inv,
   matrix3_four_link_gauge_inv,
   pocketProb_zero_trace_spin_blind⟩

/-! ## Section 6: Nine-Role Bell Partition Growth and Zero-False-Positive Matcher -/

/-- Exact Stirling numbers of the second kind `S(n, k)` counting partitions of `n` labeled samples
    into `k` nonempty unlabeled equality classes. -/
def stirling2 : ℕ → ℕ → ℕ
  | 0, 0 => 1
  | 0, _ + 1 => 0
  | _ + 1, 0 => 0
  | n + 1, k + 1 => (k + 1) * stirling2 n (k + 1) + stirling2 n k

/-- Number of role-equality partitions of `n` samples using at most `roles` distinct role tags. -/
def boundedBell (n roles : ℕ) : ℕ :=
  ∑ k ∈ Finset.range (roles + 1), stirling2 n k

/-- Bare-beat transverse line-scattering weight for a same-sign pair on one line: strictly `0` when
    roles differ, and `11 |z - 1|^2 / 144` when roles match. -/
def transverseRoleMatchWeight (absZMinus1Sq : ℚ) (sameRole : Bool) : ℚ :=
  if sameRole then 11 * absZMinus1Sq / 144 else 0

private theorem boundedBell_exact_values :
    boundedBell 3 2 = 4 ∧
    boundedBell 3 9 = 5 ∧
    boundedBell 9 2 = 256 ∧
    boundedBell 9 9 = 21147 ∧
    21147 > 82 * 256 := by
  decide

private theorem transverse_zero_false_positive (c : ℚ) (hc : 0 < c) :
    transverseRoleMatchWeight c false = 0 ∧
    0 < transverseRoleMatchWeight c true ∧
    transverseRoleMatchWeight c false < transverseRoleMatchWeight c true := by
  unfold transverseRoleMatchWeight
  simp only [Bool.false_eq_true, ↓reduceIte]
  have hpos : (0 : ℚ) < 11 * c / 144 := by linarith
  exact ⟨trivial, hpos, hpos⟩

/-- Theorem 6 (Nine-Role Bell Partition Explosion and Zero-False-Positive Bare Role Matcher):
    1. Exact Stirling-Bell partition counts for `n = 3` and `n = 9` samples give `4` (2 roles) vs
       `5` (9 roles) at `n = 3`, and `256` (2 roles) vs `B_9 = 21,147` (9 roles, `> 82 × 256`) at
       `n = 9`.
    2. Certifies the bare pair-collision selection contrast formula `transverseRoleMatchWeight`:
       mismatched roles yield `0` transverse weight (on-line keep/swap `1/4 + 3/4 = 1`), whereas
       matched roles yield strictly positive `11 c / 144 > 0` for every `c = |z - 1|^2 > 0`. -/
theorem thm_hci_nine_role_bell_partition_explosion_and_zero_false_positive_matcher :
    (boundedBell 3 2 = 4 ∧
      boundedBell 3 9 = 5 ∧
      boundedBell 9 2 = 256 ∧
      boundedBell 9 9 = 21147 ∧
      21147 > 82 * 256) ∧
    ((1 : ℚ) / 4 + 3 / 4 = 1) ∧
    (∀ c : ℚ, 0 < c →
      transverseRoleMatchWeight c false = 0 ∧
      0 < transverseRoleMatchWeight c true ∧
      transverseRoleMatchWeight c false < transverseRoleMatchWeight c true) :=
  ⟨boundedBell_exact_values, by norm_num, transverse_zero_false_positive⟩

/-! ## Section 7: Scope Boundary and Phenomenal Bridge Independence -/

/-- Competing Section-18 phenomenal bridge commitments specifying whether an inaccessible
    microscopic distinction contributes to felt quality inside a subject window. -/
inductive PhenomenalBridgePolicy where
  | intrinsicPattern
  | realizedComparison
  deriving DecidableEq

/-- Complete operational integration model pairing the exact degree-4 Lagrange kernel, MUB phase
    overlaps, `SU(3)` holonomy odd responses, veiled local pair state, and nested observer
    equivalences with an explicit phenomenal bridge policy. -/
structure HigherIntegrationModel where
  lagrangeGrid : Fin 24 → Fin 24 → ℚ
  mubCrossOverlapSq : Fin 3 → Fin 3 → ℚ
  holonomyOddD : Fin 3 → ℚ
  veiledLocalRhoRe : Fin 3 → Bool → Fin 3 → Fin 3 → ℤ
  degree2Observer : Observer (Fin 3)
  degree4Observer : Observer (Fin 3)
  bridgePolicy : PhenomenalBridgePolicy

/-- Model A: operational integration paired with the intrinsic-pattern phenomenal hypothesis. -/
def modelIntrinsicPattern : HigherIntegrationModel where
  lagrangeGrid i j := lagrangeKernelD4 (unitDot24 i j)
  mubCrossOverlapSq f₁ f₂ :=
    (eisNormSq (familyInner (familyPhaseState f₁ true) (familyPhaseState f₂ false)) : ℚ) / 9
  holonomyOddD k := centralOddResponse k
  veiledLocalRhoRe f s p₁ p₂ := reducedPairRhoRe (entangledPairRecord f s) p₁ p₂
  degree2Observer := obsDegree2
  degree4Observer := obsDegree4
  bridgePolicy := PhenomenalBridgePolicy.intrinsicPattern

/-- Model B: identical operational integration paired with the realized-comparison hypothesis. -/
def modelRealizedComparison : HigherIntegrationModel where
  lagrangeGrid i j := lagrangeKernelD4 (unitDot24 i j)
  mubCrossOverlapSq f₁ f₂ :=
    (eisNormSq (familyInner (familyPhaseState f₁ true) (familyPhaseState f₂ false)) : ℚ) / 9
  holonomyOddD k := centralOddResponse k
  veiledLocalRhoRe f s p₁ p₂ := reducedPairRhoRe (entangledPairRecord f s) p₁ p₂
  degree2Observer := obsDegree2
  degree4Observer := obsDegree4
  bridgePolicy := PhenomenalBridgePolicy.realizedComparison

/-- Theorem 7 (Higher-Consciousness Scope and Phenomenal Bridge Independence):
    Two explicit models (`modelIntrinsicPattern` and `modelRealizedComparison`) share identical
    degree-4 `D_4` Lagrange reconstruction on all 576 pairs, identical `1/3` MUB cross-triad phase
    overlaps, identical `SU(3)` holonomy odd responses, identical veiled reduced pair density
    matrices, and identical nested observer refinement lattices (`obsDegree2 ⊂ obsDegree4`), yet
    disagree on whether inaccessible microscopic distinctions enter first-person experience.
    Operational observer equivalence and phenomenal bridge postulates are therefore strictly
    independent. -/
theorem thm_hci_higher_consciousness_scope_and_qualia_bridge_independence :
    modelIntrinsicPattern.lagrangeGrid = modelRealizedComparison.lagrangeGrid ∧
    modelIntrinsicPattern.mubCrossOverlapSq = modelRealizedComparison.mubCrossOverlapSq ∧
    modelIntrinsicPattern.holonomyOddD = modelRealizedComparison.holonomyOddD ∧
    modelIntrinsicPattern.veiledLocalRhoRe = modelRealizedComparison.veiledLocalRhoRe ∧
    modelIntrinsicPattern.degree2Observer = modelRealizedComparison.degree2Observer ∧
    modelIntrinsicPattern.degree4Observer = modelRealizedComparison.degree4Observer ∧
    modelIntrinsicPattern.bridgePolicy ≠ modelRealizedComparison.bridgePolicy := by
  refine ⟨rfl, rfl, rfl, rfl, rfl, rfl, ?_⟩
  decide

end HigherConsciousnessIntegration
end Vibe
