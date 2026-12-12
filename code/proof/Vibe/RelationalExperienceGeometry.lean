module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Vibe.Base.D4Roots
public import Vibe.Base.Fin24
public import Vibe.ReversibleSelfVeilingAgency

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Relational Experience Geometry on the 24-Port `D_4` Register

Scope: Seven constructive theorems formalizing the discrete relational geometry of experience on
the 24-port `D_4` register:
(1) the 60-degree `D_4` 4-slot dipole motif (`|P|^2 = 16 + 8 F ∈ {8, 24}`) with exact even/odd
feature-vs-valence parity split under global negation and independent second-pair reversal;
(2) exact partition of all 24 `D_4` ports into 6 60-degree motifs, the `4,096`-state feature-by-
valence bijection, surjectivity onto all `729` ternary row-averaged `(X, W)` states, and strict
separation of three zero-net-charge states by unsigned activity `N ∈ {0, 160, 2000}`;
(3) exact 4-slot 2-role quantum state pair `|Psi_+>, |Psi_->` with `⟨Psi_+ | Psi_-⟩ = 0`,
`Z_1 Z_3 = ±1`, identical single-slot marginals, and identical `S(X) = 2` bits, `I(X : X^c) = 4`
bits across all `14` nontrivial bipartitions (`B_int = 4`, `E_ext = 0`);
(4) exact `Z[omega]` relative-phase triplet with mutual orthogonality, identical computational-
basis weights, and identical post-decoherence diagonal mixtures;
(5) the `A_2` 6-root chromatic hexagon (`{0, 2, 6, 8}`) with sign-inversion isometry, `180°`
polarization vs `360°` heading topological inequivalence, and paired-slot binding non-factorizability;
(6) exact appraisal trajectory separation (`Calm`, `Relief`, `Disappointment` at `v_now = 0`) and
ordered proposition role-binding with transitivity and affect-flip invariance;
(7) selective semantic-only channel veiling via `veilSwap` preserving all 12 sensory/affect ports
losslessly, paired with a two-model `QualiaIndependence` structural-vs-phenomenal boundary.

Does not prove: Psychophysical derivation of felt qualia from structure alone (`AxiomE`),
continuum neural dynamics, or empirical neuroscience calibration.

Seven public headline theorems:
1. `Vibe.RelationalExperienceGeometry.thm_reg_d4_sixty_degree_motif_and_parity_split`
2. `Vibe.RelationalExperienceGeometry.thm_reg_24port_orthogonal_codebook_and_three_zeros`
3. `Vibe.RelationalExperienceGeometry.thm_reg_equal_integration_distinct_content_four_slot_separation`
4. `Vibe.RelationalExperienceGeometry.thm_reg_cyclotomic_relative_phase_triplet_and_decoherence_collapse`
5. `Vibe.RelationalExperienceGeometry.thm_reg_a2_color_hexagon_modality_topology_and_binding_obstruction`
6. `Vibe.RelationalExperienceGeometry.thm_reg_appraisal_trajectory_and_asymmetric_thought_role_binding`
7. `Vibe.RelationalExperienceGeometry.thm_reg_selective_channel_veiling_and_qualia_independence_boundary`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace RelationalExperienceGeometry

/-! ## Section 1: 60-Degree `D_4` Motif and Even/Odd Feature-Valence Parity Split -/

/-- Exact integer inner product in `Z^4`. -/
def dot4 (x y : Fin 4 → ℤ) : ℤ :=
  ∑ μ : Fin 4, x μ * y μ

/-- Exact integer squared Euclidean norm in `Z^4`. -/
def normSq4 (x : Fin 4 → ℤ) : ℤ :=
  dot4 x x

/-- First `D_4` root direction `u = (1, 1, 0, 0)` of the canonical 60-degree motif. -/
def motifU : Fin 4 → ℤ :=
  Vibe.Base.D4.root24 ⟨0, by decide⟩

/-- Second `D_4` root direction `v = (1, 0, 1, 0)` at 60 degrees from `motifU` (`u · v = 1`). -/
def motifV : Fin 4 → ℤ :=
  Vibe.Base.D4.root24 ⟨4, by decide⟩

/-- Unit sign predicate restricting dipole slot amplitudes to `{-1, +1}`. -/
def isUnitSign (x : ℤ) : Prop :=
  x = 1 ∨ x = -1

/-- Net signed charge `Q = a + (-a) + b + (-b)` of the 4-slot dipole motif `(a, -a, b, -b)`. -/
def motifNetCharge (a b : ℤ) : ℤ :=
  a + (-a) + b + (-b)

/-- Signed valence coordinate `V = a` of the 4-slot dipole motif. -/
def motifValence (a _b : ℤ) : ℤ :=
  a

/-- Relational feature coordinate `F = a * b` of the 4-slot dipole motif. -/
def motifFeature (a b : ℤ) : ℤ :=
  a * b

/-- Signed 4-vector `P = a u + (-a)(-u) + b v + (-b)(-v) = 2 a u + 2 b v` of the 4-slot dipole. -/
def motifDipoleVec (a b : ℤ) (μ : Fin 4) : ℤ :=
  a * motifU μ + (-a) * (-motifU μ) + b * motifV μ + (-b) * (-motifV μ)

private theorem motifDipoleVec_eq_two (a b : ℤ) (μ : Fin 4) :
    motifDipoleVec a b μ = 2 * a * motifU μ + 2 * b * motifV μ := by
  unfold motifDipoleVec
  ring

private theorem motifDipoleVec_normSq (a b : ℤ) (ha : isUnitSign a) (hb : isUnitSign b) :
    normSq4 (motifDipoleVec a b) = 16 + 8 * motifFeature a b := by
  rcases ha with rfl | rfl <;> rcases hb with rfl | rfl <;> decide

/-- Theorem 1 (60-Degree `D_4` Motif and Even/Odd Feature-Valence Parity Split):
    On the 60-degree `D_4` root pair `u = (1, 1, 0, 0)`, `v = (1, 0, 1, 0)` (`u · v = 1`,
    `|u|^2 = |v|^2 = 2`), the 4-slot dipole `(a, -a, b, -b)` satisfies:
    1. Exact zero net charge `Q = 0` and exact vector identity `P = 2 a u + 2 b v`.
    2. Exact squared norm `|P|^2 = 16 + 8 * F` for all `a, b ∈ {-1, +1}`, taking distinct values
       `24` (`F = +1`) and `8` (`F = -1`).
    3. Under global sign negation `(a, b) ↦ (-a, -b)`, `F` is strictly even (`F(-a, -b) = F(a, b)`)
       while `V` is strictly odd (`V(-a, -b) = -V(a, b)`).
    4. Reversing only the second pair `(a, b) ↦ (a, -b)` flips `F` while holding `V` fixed. -/
theorem thm_reg_d4_sixty_degree_motif_and_parity_split :
    (dot4 motifU motifV = 1 ∧ normSq4 motifU = 2 ∧ normSq4 motifV = 2) ∧
    (∀ a b : ℤ, motifNetCharge a b = 0 ∧
      ∀ μ : Fin 4, motifDipoleVec a b μ = 2 * a * motifU μ + 2 * b * motifV μ) ∧
    (∀ a b : ℤ, isUnitSign a → isUnitSign b →
      normSq4 (motifDipoleVec a b) = 16 + 8 * motifFeature a b) ∧
    (normSq4 (motifDipoleVec 1 1) = 24 ∧ normSq4 (motifDipoleVec 1 (-1)) = 8 ∧
      normSq4 (motifDipoleVec 1 1) ≠ normSq4 (motifDipoleVec 1 (-1))) ∧
    (∀ a b : ℤ,
      motifFeature (-a) (-b) = motifFeature a b ∧
      motifValence (-a) (-b) = -motifValence a b ∧
      motifFeature a (-b) = -motifFeature a b ∧
      motifValence a (-b) = motifValence a b) := by
  refine ⟨by decide, ?_, motifDipoleVec_normSq, by decide, ?_⟩
  · intro a b
    refine ⟨?_, fun μ => motifDipoleVec_eq_two a b μ⟩
    unfold motifNetCharge
    ring
  · intro a b
    unfold motifFeature motifValence
    refine ⟨by ring, by ring, by ring, rfl⟩

/-! ## Section 2: 24-Port Orthogonal Motif Codebook and Three Zero-Charge States -/

/-- Sign map encoding `true ↦ +1` and `false ↦ -1`. -/
def signOfBool (b : Bool) : ℤ :=
  if b then 1 else -1

/-- Explicit partition of all 24 `D_4` ports (`Vibe.Base.D4.root24`) into 6 disjoint 60-degree
    4-slot motifs `(u_k, -u_k, v_k, -v_k)`. -/
def motifPort (k : Fin 6) (slot : Fin 4) : Fin 24 :=
  match k.val, slot.val with
  | 0, 0 => ⟨0, by decide⟩  | 0, 1 => ⟨3, by decide⟩  | 0, 2 => ⟨4, by decide⟩  | 0, 3 => ⟨7, by decide⟩
  | 1, 0 => ⟨1, by decide⟩  | 1, 1 => ⟨2, by decide⟩  | 1, 2 => ⟨5, by decide⟩  | 1, 3 => ⟨6, by decide⟩
  | 2, 0 => ⟨8, by decide⟩  | 2, 1 => ⟨11, by decide⟩ | 2, 2 => ⟨16, by decide⟩ | 2, 3 => ⟨19, by decide⟩
  | 3, 0 => ⟨9, by decide⟩  | 3, 1 => ⟨10, by decide⟩ | 3, 2 => ⟨17, by decide⟩ | 3, 3 => ⟨18, by decide⟩
  | 4, 0 => ⟨12, by decide⟩ | 4, 1 => ⟨15, by decide⟩ | 4, 2 => ⟨20, by decide⟩ | 4, 3 => ⟨23, by decide⟩
  | 5, 0 => ⟨13, by decide⟩ | 5, 1 => ⟨14, by decide⟩ | 5, 2 => ⟨22, by decide⟩ | 5, 3 => ⟨21, by decide⟩
  | _, _ => ⟨0, by decide⟩

/-- Exact inverse assigning each `D_4` port `i : Fin 24` to its `(motif, slot) : Fin 6 × Fin 4`. -/
def portToMotif (i : Fin 24) : Fin 6 × Fin 4 :=
  match i.val with
  | 0  => (⟨0, by decide⟩, ⟨0, by decide⟩)
  | 3  => (⟨0, by decide⟩, ⟨1, by decide⟩)
  | 4  => (⟨0, by decide⟩, ⟨2, by decide⟩)
  | 7  => (⟨0, by decide⟩, ⟨3, by decide⟩)
  | 1  => (⟨1, by decide⟩, ⟨0, by decide⟩)
  | 2  => (⟨1, by decide⟩, ⟨1, by decide⟩)
  | 5  => (⟨1, by decide⟩, ⟨2, by decide⟩)
  | 6  => (⟨1, by decide⟩, ⟨3, by decide⟩)
  | 8  => (⟨2, by decide⟩, ⟨0, by decide⟩)
  | 11 => (⟨2, by decide⟩, ⟨1, by decide⟩)
  | 16 => (⟨2, by decide⟩, ⟨2, by decide⟩)
  | 19 => (⟨2, by decide⟩, ⟨3, by decide⟩)
  | 9  => (⟨3, by decide⟩, ⟨0, by decide⟩)
  | 10 => (⟨3, by decide⟩, ⟨1, by decide⟩)
  | 17 => (⟨3, by decide⟩, ⟨2, by decide⟩)
  | 18 => (⟨3, by decide⟩, ⟨3, by decide⟩)
  | 12 => (⟨4, by decide⟩, ⟨0, by decide⟩)
  | 15 => (⟨4, by decide⟩, ⟨1, by decide⟩)
  | 20 => (⟨4, by decide⟩, ⟨2, by decide⟩)
  | 23 => (⟨4, by decide⟩, ⟨3, by decide⟩)
  | 13 => (⟨5, by decide⟩, ⟨0, by decide⟩)
  | 14 => (⟨5, by decide⟩, ⟨1, by decide⟩)
  | 22 => (⟨5, by decide⟩, ⟨2, by decide⟩)
  | 21 => (⟨5, by decide⟩, ⟨3, by decide⟩)
  | _  => (⟨0, by decide⟩, ⟨0, by decide⟩)

/-- Equivalence witnessing that the 6 60-degree 4-slot motifs partition `Fin 24` exactly. -/
def motifEquiv : Fin 6 × Fin 4 ≃ Fin 24 where
  toFun p := motifPort p.1 p.2
  invFun i := portToMotif i
  left_inv p := by
    cases p with
    | mk k s =>
      revert k s
      decide
  right_inv i := by
    revert i
    decide

/-- Encoding `(F, V) : (Fin 6 → Bool) × (Fin 6 → Bool)` into 6 dipole pairs `(a_k, b_k)` with
    `a_k = V_k` and `b_k = F_k * V_k` (realized on `Bool` via `F_k == V_k`). -/
def encodeDipole (fv : (Fin 6 → Bool) × (Fin 6 → Bool)) : Fin 6 → Bool × Bool :=
  fun k => (fv.2 k, fv.1 k == fv.2 k)

/-- Inverse decoding of 6 dipole pairs `(a_k, b_k)` back into `(F_k = a_k * b_k, V_k = a_k)`. -/
def decodeDipole (ab : Fin 6 → Bool × Bool) : (Fin 6 → Bool) × (Fin 6 → Bool) :=
  (fun k => (ab k).1 == (ab k).2, fun k => (ab k).1)

/-- Full 24-port signed dipole register generated from 6 motif pair signs `ab : Fin 6 → Bool × Bool`. -/
def dipoleRegister24 (ab : Fin 6 → Bool × Bool) (i : Fin 24) : ℤ :=
  let ks := portToMotif i
  let p := ab ks.1
  match ks.2.val with
  | 0 => signOfBool p.1
  | 1 => -signOfBool p.1
  | 2 => signOfBool p.2
  | _ => -signOfBool p.2

/-- Ternary row-averaged projection mapping 6 motif bits into 3 ternary coordinates `{0, 1, 2}`
    representing row sums `{-2, 0, +2}`. -/
def rowTernary (g : Fin 6 → Bool) (r : Fin 3) : Fin 3 :=
  let b0 := g ⟨2 * r.val, by omega⟩
  let b1 := g ⟨2 * r.val + 1, by omega⟩
  match b0, b1 with
  | false, false => ⟨0, by decide⟩
  | true, true => ⟨2, by decide⟩
  | _, _ => ⟨1, by decide⟩

/-- Joint row-averaged ternary map `(X, W) ∈ (Fin 3 → Fin 3)^2` on the `4,096`-state codebook. -/
def rowTernaryPair (fv : (Fin 6 → Bool) × (Fin 6 → Bool)) : (Fin 3 → Fin 3) × (Fin 3 → Fin 3) :=
  (rowTernary fv.1, rowTernary fv.2)

/-- Right-inverse section lifting any ternary triple `t : Fin 3 → Fin 3` to a 6-bit motif vector. -/
def liftTernary (t : Fin 3 → Fin 3) (k : Fin 6) : Bool :=
  let v := (t ⟨k.val / 2, by omega⟩).val
  if k.val % 2 = 0 then Nat.blt 0 v else Nat.blt 1 v

/-- Net signed charge `Q = ∑ τ_i` across the 24 `D_4` ports. -/
def netCharge24 (τ : Fin 24 → ℤ) : ℤ :=
  ∑ i : Fin 24, τ i

/-- Unsigned activity `N = ∑ τ_i^2` across the 24 `D_4` ports. -/
def unsignedActivity24 (τ : Fin 24 → ℤ) : ℤ :=
  ∑ i : Fin 24, τ i ^ 2

/-- Quiet zero-charge equilibrium (`Q = 0, N = 0`). -/
def quietZero24 (_i : Fin 24) : ℤ := 0

/-- Bittersweet zero-charge balanced state (`+4` on 5 ports, `-4` on 5 ports; `Q = 0, N = 160`). -/
def bittersweetZero24 (i : Fin 24) : ℤ :=
  if i.val < 5 then 4 else if i.val < 10 then -4 else 0

/-- Intense zero-charge internal conflict (`+10` on 10 ports, `-10` on 10 ports; `Q = 0, N = 2000`). -/
def conflictZero24 (i : Fin 24) : ℤ :=
  if i.val < 10 then 10 else if i.val < 20 then -10 else 0

private theorem signOfBool_beq (x y : Bool) :
    signOfBool (x == y) = signOfBool x * signOfBool y := by
  cases x <;> cases y <;> decide

private theorem encodeDipole_bijective : Function.Bijective encodeDipole := by
  constructor
  · intro fv1 fv2 h
    have h1 : decodeDipole (encodeDipole fv1) = fv1 := by
      cases fv1 with
      | mk f v =>
        apply Prod.ext
        · funext k
          change (v k == (f k == v k)) = f k
          cases f k <;> cases v k <;> rfl
        · rfl
    have h2 : decodeDipole (encodeDipole fv2) = fv2 := by
      cases fv2 with
      | mk f v =>
        apply Prod.ext
        · funext k
          change (v k == (f k == v k)) = f k
          cases f k <;> cases v k <;> rfl
        · rfl
    rw [← h1, ← h2, h]
  · intro ab
    refine ⟨decodeDipole ab, ?_⟩
    funext k
    apply Prod.ext
    · rfl
    · change (((ab k).1 == (ab k).2) == (ab k).1) = (ab k).2
      cases (ab k).1 <;> cases (ab k).2 <;> rfl

private theorem dipoleRegister24_zero_charge (ab : Fin 6 → Bool × Bool) :
    netCharge24 (dipoleRegister24 ab) = 0 := by
  unfold netCharge24
  rw [← Equiv.sum_comp motifEquiv (dipoleRegister24 ab), Fintype.sum_prod_type]
  have hMotif : ∀ k : Fin 6, (∑ s : Fin 4, dipoleRegister24 ab (motifEquiv (k, s))) = 0 := by
    intro k
    rw [Fin.sum_univ_four]
    have h0 : portToMotif (motifPort k ⟨0, by decide⟩) = (k, ⟨0, by decide⟩) :=
      motifEquiv.left_inv (k, ⟨0, by decide⟩)
    have h1 : portToMotif (motifPort k ⟨1, by decide⟩) = (k, ⟨1, by decide⟩) :=
      motifEquiv.left_inv (k, ⟨1, by decide⟩)
    have h2 : portToMotif (motifPort k ⟨2, by decide⟩) = (k, ⟨2, by decide⟩) :=
      motifEquiv.left_inv (k, ⟨2, by decide⟩)
    have h3 : portToMotif (motifPort k ⟨3, by decide⟩) = (k, ⟨3, by decide⟩) :=
      motifEquiv.left_inv (k, ⟨3, by decide⟩)
    change dipoleRegister24 ab (motifPort k ⟨0, by decide⟩) +
      dipoleRegister24 ab (motifPort k ⟨1, by decide⟩) +
      dipoleRegister24 ab (motifPort k ⟨2, by decide⟩) +
      dipoleRegister24 ab (motifPort k ⟨3, by decide⟩) = 0
    unfold dipoleRegister24
    simp only [h0, h1, h2, h3]
    ring
  simp only [hMotif, Finset.sum_const_zero]

private theorem rowTernary_liftTernary (t : Fin 3 → Fin 3) :
    rowTernary (liftTernary t) = t := by
  funext r
  fin_cases r
  · change (match Nat.blt 0 (t ⟨0, by decide⟩).val, Nat.blt 1 (t ⟨0, by decide⟩).val with
      | false, false => (⟨0, by decide⟩ : Fin 3)
      | true, true => ⟨2, by decide⟩
      | _, _ => ⟨1, by decide⟩) = t ⟨0, by decide⟩
    cases t ⟨0, by decide⟩ with
    | mk v hv =>
      match v, hv with
      | 0, _ => rfl
      | 1, _ => rfl
      | 2, _ => rfl
      | _ + 3, hv => omega
  · change (match Nat.blt 0 (t ⟨1, by decide⟩).val, Nat.blt 1 (t ⟨1, by decide⟩).val with
      | false, false => (⟨0, by decide⟩ : Fin 3)
      | true, true => ⟨2, by decide⟩
      | _, _ => ⟨1, by decide⟩) = t ⟨1, by decide⟩
    cases t ⟨1, by decide⟩ with
    | mk v hv =>
      match v, hv with
      | 0, _ => rfl
      | 1, _ => rfl
      | 2, _ => rfl
      | _ + 3, hv => omega
  · change (match Nat.blt 0 (t ⟨2, by decide⟩).val, Nat.blt 1 (t ⟨2, by decide⟩).val with
      | false, false => (⟨0, by decide⟩ : Fin 3)
      | true, true => ⟨2, by decide⟩
      | _, _ => ⟨1, by decide⟩) = t ⟨2, by decide⟩
    cases t ⟨2, by decide⟩ with
    | mk v hv =>
      match v, hv with
      | 0, _ => rfl
      | 1, _ => rfl
      | 2, _ => rfl
      | _ + 3, hv => omega

/-- Theorem 2 (24-Port Orthogonal Motif Codebook, Ternary Surjectivity, and Three Zeros):
    1. All 24 `D_4` ports partition bijectively into 6 antipodal 60-degree motifs (`u_k · v_k = 1`).
    2. `encodeDipole` is an exact bijection between `(Fin 6 → Bool) × (Fin 6 → Bool)`
       (`64 * 64 = 4,096` states) and all `2^12 = 4,096` dipole assignments, with exact sign product
       `sign(b_k) = sign(F_k) * sign(V_k)` and exact zero net charge `Q = 0` on every state.
    3. `rowTernaryPair` is surjective onto all `27 * 27 = 729` ternary row-averaged `(X, W)` pairs.
    4. The three zero-net-charge states (`quietZero24`, `bittersweetZero24`, `conflictZero24`) all
       have `Q = 0` yet are strictly separated by unsigned activity `N ∈ {0, 160, 2000}`. -/
theorem thm_reg_24port_orthogonal_codebook_and_three_zeros :
    ((∀ k : Fin 6, ∀ μ : Fin 4,
        Vibe.Base.D4.root24 (motifPort k ⟨1, by decide⟩) μ =
          -Vibe.Base.D4.root24 (motifPort k ⟨0, by decide⟩) μ ∧
        Vibe.Base.D4.root24 (motifPort k ⟨3, by decide⟩) μ =
          -Vibe.Base.D4.root24 (motifPort k ⟨2, by decide⟩) μ) ∧
      (∀ k : Fin 6,
        dot4 (Vibe.Base.D4.root24 (motifPort k ⟨0, by decide⟩))
             (Vibe.Base.D4.root24 (motifPort k ⟨2, by decide⟩)) = 1)) ∧
    (Function.Bijective encodeDipole ∧
      2 ^ 12 = 4096 ∧ 64 * 64 = 4096 ∧
      (∀ (fv : (Fin 6 → Bool) × (Fin 6 → Bool)) (k : Fin 6),
        signOfBool (encodeDipole fv k).1 = signOfBool (fv.2 k) ∧
        signOfBool (encodeDipole fv k).2 = signOfBool (fv.1 k) * signOfBool (fv.2 k)) ∧
      (∀ ab : Fin 6 → Bool × Bool, netCharge24 (dipoleRegister24 ab) = 0)) ∧
    (Function.Surjective rowTernaryPair ∧ 27 * 27 = 729) ∧
    (netCharge24 quietZero24 = 0 ∧ netCharge24 bittersweetZero24 = 0 ∧
      netCharge24 conflictZero24 = 0 ∧
      unsignedActivity24 quietZero24 = 0 ∧
      unsignedActivity24 bittersweetZero24 = 160 ∧
      unsignedActivity24 conflictZero24 = 2000 ∧
      unsignedActivity24 quietZero24 < unsignedActivity24 bittersweetZero24 ∧
      unsignedActivity24 bittersweetZero24 < unsignedActivity24 conflictZero24) := by
  refine ⟨⟨by decide, by decide⟩, ⟨encodeDipole_bijective, by decide, by decide, ?_,
    dipoleRegister24_zero_charge⟩, ⟨?_, by decide⟩, by decide⟩
  · intro fv k
    exact ⟨rfl, signOfBool_beq (fv.1 k) (fv.2 k)⟩
  · intro xw
    refine ⟨(liftTernary xw.1, liftTernary xw.2), ?_⟩
    cases xw with
    | mk x w =>
      unfold rowTernaryPair
      rw [rowTernary_liftTernary x, rowTernary_liftTernary w]

/-! ## Section 3: Equal Integration vs Distinct Content on 4-Slot 2-Role Quantum States -/

/-- Tone sign `Z_j ∈ {-1, +1}` of local basis state `s : Fin 4` encoding
    `0 = (+, role 0)`, `1 = (-, role 0)`, `2 = (+, role 1)`, `3 = (-, role 1)`. -/
def slotToneSign (s : Fin 4) : ℤ :=
  if s.val % 2 = 0 then 1 else -1

/-- Role label `r_j ∈ {0, 1}` of local basis state `s : Fin 4` (`0, 1 ↦ role 0`; `2, 3 ↦ role 1`). -/
def slotRole (s : Fin 4) : Fin 2 :=
  ⟨s.val / 2, by omega⟩

/-- The 4 orthogonal zero-net-charge (`Q = 0`) support configurations of `|Psi_+>` on
    `(Fin 4 → Fin 4)` with roles `(0, 0, 1, 1)` / `(1, 1, 0, 0)`, dipole tones `(+,-,+,-)` /
    `(-,+,-,+)`, and aligned 1-indexed correlator `Z_1 Z_3 = +1` (0-indexed slots `0` and `2`). -/
def psiPlusCfg (m : Fin 4) (j : Fin 4) : Fin 4 :=
  match m.val, j.val with
  | 0, 0 => ⟨0, by decide⟩ | 0, 1 => ⟨1, by decide⟩ | 0, 2 => ⟨2, by decide⟩ | 0, 3 => ⟨3, by decide⟩
  | 1, 0 => ⟨1, by decide⟩ | 1, 1 => ⟨0, by decide⟩ | 1, 2 => ⟨3, by decide⟩ | 1, 3 => ⟨2, by decide⟩
  | 2, 0 => ⟨2, by decide⟩ | 2, 1 => ⟨3, by decide⟩ | 2, 2 => ⟨0, by decide⟩ | 2, 3 => ⟨1, by decide⟩
  | 3, 0 => ⟨3, by decide⟩ | 3, 1 => ⟨2, by decide⟩ | 3, 2 => ⟨1, by decide⟩ | 3, 3 => ⟨0, by decide⟩
  | _, _ => ⟨0, by decide⟩

/-- The 4 orthogonal zero-net-charge (`Q = 0`) support configurations of `|Psi_->` on
    `(Fin 4 → Fin 4)` with identical roles `(0, 0, 1, 1)` / `(1, 1, 0, 0)`, dipole tones
    `(+,-,-,+)` / `(-,+,+,-)`, identical single-slot marginals and 14-cut Schmidt ranks, yet
    anti-aligned 1-indexed correlator `Z_1 Z_3 = -1` (0-indexed slots `0` and `2`). -/
def psiMinusCfg (m : Fin 4) (j : Fin 4) : Fin 4 :=
  match m.val, j.val with
  | 0, 0 => ⟨0, by decide⟩ | 0, 1 => ⟨1, by decide⟩ | 0, 2 => ⟨3, by decide⟩ | 0, 3 => ⟨2, by decide⟩
  | 1, 0 => ⟨1, by decide⟩ | 1, 1 => ⟨0, by decide⟩ | 1, 2 => ⟨2, by decide⟩ | 1, 3 => ⟨3, by decide⟩
  | 2, 0 => ⟨2, by decide⟩ | 2, 1 => ⟨3, by decide⟩ | 2, 2 => ⟨1, by decide⟩ | 2, 3 => ⟨0, by decide⟩
  | 3, 0 => ⟨3, by decide⟩ | 3, 1 => ⟨2, by decide⟩ | 3, 2 => ⟨0, by decide⟩ | 3, 3 => ⟨1, by decide⟩
  | _, _ => ⟨0, by decide⟩

/-- Flat base-4 index `0..255` of a 4-slot basis configuration `cfg : Fin 4 → Fin 4`. -/
def cfgIndex256 (cfg : Fin 4 → Fin 4) : ℕ :=
  (cfg ⟨0, by decide⟩).val + 4 * (cfg ⟨1, by decide⟩).val +
  16 * (cfg ⟨2, by decide⟩).val + 64 * (cfg ⟨3, by decide⟩).val

/-- Exact inner product `⟨Psi_1 | Psi_2⟩` of two equal-weight 4-branch superpositions over the
    256-dimensional orthonormal 4-slot basis `(Fin 4 → Fin 4)`. -/
def fourBranchInner (c1 c2 : Fin 4 → Fin 4 → Fin 4) : ℤ :=
  ∑ m1 : Fin 4, ∑ m2 : Fin 4, if cfgIndex256 (c1 m1) = cfgIndex256 (c2 m2) then 1 else 0

/-- Subset membership bit for bipartition mask `mask : Fin 16` (`1 ≤ mask ≤ 14` = 14 cuts). -/
def inCut4 (mask : Fin 16) (j : Fin 4) : Bool :=
  (mask.val / 2 ^ j.val) % 2 == 1

/-- Injective base-5 code of the restriction of `cfg : Fin 4 → Fin 4` to subset `keep`. -/
def cutRestrictionCode (keep : Fin 4 → Bool) (cfg : Fin 4 → Fin 4) : ℕ :=
  (if keep ⟨0, by decide⟩ then (cfg ⟨0, by decide⟩).val + 1 else 0) +
  5 * (if keep ⟨1, by decide⟩ then (cfg ⟨1, by decide⟩).val + 1 else 0) +
  25 * (if keep ⟨2, by decide⟩ then (cfg ⟨2, by decide⟩).val + 1 else 0) +
  125 * (if keep ⟨3, by decide⟩ then (cfg ⟨3, by decide⟩).val + 1 else 0)

/-- Uniform Schmidt entropy in exact bits (`log2 rank`) for uniform equal-weight Schmidt spectra
    of rank `1, 2, 4`. -/
def uniformSchmidtEntropyBits (rank : ℕ) : ℕ :=
  if rank = 4 then 2 else if rank = 2 then 1 else 0

/-- Exact bipartite mutual information `I(X : X^c) = S(X) + S(X^c) - S(total)` in bits. -/
def cutMutualInfoBits (sX sXc sTotal : ℕ) : ℕ :=
  sX + sXc - sTotal

private theorem psiPlus_cut_injective (mask : Fin 16) (hlo : 1 ≤ mask.val) (hhi : mask.val ≤ 14) :
    Function.Injective (fun m : Fin 4 => cutRestrictionCode (inCut4 mask) (psiPlusCfg m)) ∧
    Function.Injective (fun m : Fin 4 => cutRestrictionCode (fun j => !inCut4 mask j) (psiPlusCfg m)) := by
  have hall :
      ∀ mask : Fin 16, 1 ≤ mask.val → mask.val ≤ 14 →
        (∀ m1 m2 : Fin 4,
          cutRestrictionCode (inCut4 mask) (psiPlusCfg m1) =
            cutRestrictionCode (inCut4 mask) (psiPlusCfg m2) → m1 = m2) ∧
        (∀ m1 m2 : Fin 4,
          cutRestrictionCode (fun j => !inCut4 mask j) (psiPlusCfg m1) =
            cutRestrictionCode (fun j => !inCut4 mask j) (psiPlusCfg m2) → m1 = m2) := by
    decide
  exact hall mask hlo hhi

private theorem psiMinus_cut_injective (mask : Fin 16) (hlo : 1 ≤ mask.val) (hhi : mask.val ≤ 14) :
    Function.Injective (fun m : Fin 4 => cutRestrictionCode (inCut4 mask) (psiMinusCfg m)) ∧
    Function.Injective (fun m : Fin 4 => cutRestrictionCode (fun j => !inCut4 mask j) (psiMinusCfg m)) := by
  have hall :
      ∀ mask : Fin 16, 1 ≤ mask.val → mask.val ≤ 14 →
        (∀ m1 m2 : Fin 4,
          cutRestrictionCode (inCut4 mask) (psiMinusCfg m1) =
            cutRestrictionCode (inCut4 mask) (psiMinusCfg m2) → m1 = m2) ∧
        (∀ m1 m2 : Fin 4,
          cutRestrictionCode (fun j => !inCut4 mask j) (psiMinusCfg m1) =
            cutRestrictionCode (fun j => !inCut4 mask j) (psiMinusCfg m2) → m1 = m2) := by
    decide
  exact hall mask hlo hhi

private theorem cutRestrictionCode_eq_imp (keep : Fin 4 → Bool) (c1 c2 : Fin 4 → Fin 4)
    (h : cutRestrictionCode keep c1 = cutRestrictionCode keep c2) :
    ∀ j : Fin 4, keep j = true → c1 j = c2 j := by
  unfold cutRestrictionCode at h
  have bound : ∀ (b : Bool) (x : Fin 4), (if b then x.val + 1 else 0) < 5 := by
    intro b x
    cases b
    · rw [if_neg Bool.false_ne_true]
      omega
    · rw [if_pos rfl]
      exact Nat.succ_lt_succ x.isLt
  have h0 := bound (keep ⟨0, by decide⟩) (c1 ⟨0, by decide⟩)
  have h1 := bound (keep ⟨1, by decide⟩) (c1 ⟨1, by decide⟩)
  have h2 := bound (keep ⟨2, by decide⟩) (c1 ⟨2, by decide⟩)
  have h3 := bound (keep ⟨3, by decide⟩) (c1 ⟨3, by decide⟩)
  have g0 := bound (keep ⟨0, by decide⟩) (c2 ⟨0, by decide⟩)
  have g1 := bound (keep ⟨1, by decide⟩) (c2 ⟨1, by decide⟩)
  have g2 := bound (keep ⟨2, by decide⟩) (c2 ⟨2, by decide⟩)
  have g3 := bound (keep ⟨3, by decide⟩) (c2 ⟨3, by decide⟩)
  have e0 : (if keep ⟨0, by decide⟩ then (c1 ⟨0, by decide⟩).val + 1 else 0) =
            (if keep ⟨0, by decide⟩ then (c2 ⟨0, by decide⟩).val + 1 else 0) := by omega
  have e1 : (if keep ⟨1, by decide⟩ then (c1 ⟨1, by decide⟩).val + 1 else 0) =
            (if keep ⟨1, by decide⟩ then (c2 ⟨1, by decide⟩).val + 1 else 0) := by omega
  have e2 : (if keep ⟨2, by decide⟩ then (c1 ⟨2, by decide⟩).val + 1 else 0) =
            (if keep ⟨2, by decide⟩ then (c2 ⟨2, by decide⟩).val + 1 else 0) := by omega
  have e3 : (if keep ⟨3, by decide⟩ then (c1 ⟨3, by decide⟩).val + 1 else 0) =
            (if keep ⟨3, by decide⟩ then (c2 ⟨3, by decide⟩).val + 1 else 0) := by omega
  intro j hj
  rcases j with ⟨jv, hjv⟩
  match jv, hjv, hj with
  | 0, _, hj =>
    change keep ⟨0, by decide⟩ = true at hj
    rw [if_pos hj, if_pos hj] at e0
    exact Fin.ext (Nat.succ.inj e0)
  | 1, _, hj =>
    change keep ⟨1, by decide⟩ = true at hj
    rw [if_pos hj, if_pos hj] at e1
    exact Fin.ext (Nat.succ.inj e1)
  | 2, _, hj =>
    change keep ⟨2, by decide⟩ = true at hj
    rw [if_pos hj, if_pos hj] at e2
    exact Fin.ext (Nat.succ.inj e2)
  | 3, _, hj =>
    change keep ⟨3, by decide⟩ = true at hj
    rw [if_pos hj, if_pos hj] at e3
    exact Fin.ext (Nat.succ.inj e3)
  | _ + 4, hjv, _ => omega

private theorem image_card_four_of_injective (f : Fin 4 → ℕ) (hf : Function.Injective f) :
    (Finset.univ.image f).card = 4 := by
  rw [Finset.card_image_of_injective Finset.univ hf]
  decide

/-- Theorem 3 (Equal Integration vs Distinct Content on 4-Slot 2-Role Quantum States):
    For the exact zero-net-charge 4-slot 2-role states `|Psi_+>` and `|Psi_->`:
    1. Every branch lies in the `Q = 0` dipole sector with paired opposite roles across `(0, 1)`
       and `(2, 3)`.
    2. Strict orthogonality and norm: `‖Psi_+‖^2 = 4`, `‖Psi_-‖^2 = 4`, `⟨Psi_+ | Psi_-⟩ = 0`, and
       the 1-indexed internal correlation witness `Z_1 Z_3` (0-indexed slots `0` and `2`) equals
       `+1` on every branch of `|Psi_+>` and `-1` on every branch of `|Psi_->`.
    3. Identical single-slot marginals: every slot `j : Fin 4` visits every local basis state
       `v : Fin 4` with exact multiplicity `1` (uniform weight `1/4`) in both states.
    4. Identical 14-cut entanglement spectrum: across all `14` nonempty proper subsets `X ⊂ Fin 4`,
       both the `X` and `X^c` support restrictions (injectively encoded via `cutRestrictionCode`)
       have exact cardinality `4` (4 equal Schmidt weights `1/4`), yielding identically `S(X) = 2`
       bits, `I(X : X^c) = 4` bits, minimum internal binding `B_int = 4` bits, and exterior
       coupling `E_ext = 0` bits for both states. -/
theorem thm_reg_equal_integration_distinct_content_four_slot_separation :
    (fourBranchInner psiPlusCfg psiPlusCfg = 4 ∧
      fourBranchInner psiMinusCfg psiMinusCfg = 4 ∧
      fourBranchInner psiPlusCfg psiMinusCfg = 0 ∧
      (∀ m : Fin 4,
        (∑ j : Fin 4, slotToneSign (psiPlusCfg m j)) = 0 ∧
        (∑ j : Fin 4, slotToneSign (psiMinusCfg m j)) = 0) ∧
      (∀ m : Fin 4,
        slotRole (psiPlusCfg m ⟨0, by decide⟩) = slotRole (psiPlusCfg m ⟨1, by decide⟩) ∧
        slotRole (psiPlusCfg m ⟨2, by decide⟩) = slotRole (psiPlusCfg m ⟨3, by decide⟩) ∧
        slotRole (psiPlusCfg m ⟨0, by decide⟩) ≠ slotRole (psiPlusCfg m ⟨2, by decide⟩) ∧
        slotRole (psiMinusCfg m ⟨0, by decide⟩) = slotRole (psiMinusCfg m ⟨1, by decide⟩) ∧
        slotRole (psiMinusCfg m ⟨2, by decide⟩) = slotRole (psiMinusCfg m ⟨3, by decide⟩) ∧
        slotRole (psiMinusCfg m ⟨0, by decide⟩) ≠ slotRole (psiMinusCfg m ⟨2, by decide⟩)) ∧
      (∀ m : Fin 4, slotToneSign (psiPlusCfg m ⟨0, by decide⟩) *
                    slotToneSign (psiPlusCfg m ⟨2, by decide⟩) = 1) ∧
      (∀ m : Fin 4, slotToneSign (psiMinusCfg m ⟨0, by decide⟩) *
                    slotToneSign (psiMinusCfg m ⟨2, by decide⟩) = -1)) ∧
    (∀ j v : Fin 4,
      ((List.finRange 4).filter (fun m => psiPlusCfg m j == v)).length = 1 ∧
      ((List.finRange 4).filter (fun m => psiMinusCfg m j == v)).length = 1) ∧
    ((∀ keep : Fin 4 → Bool, ∀ c1 c2 : Fin 4 → Fin 4,
        cutRestrictionCode keep c1 = cutRestrictionCode keep c2 →
          ∀ j : Fin 4, keep j = true → c1 j = c2 j) ∧
      ∀ mask : Fin 16, 1 ≤ mask.val → mask.val ≤ 14 →
      let rPX := (Finset.univ.image (fun m : Fin 4 =>
        cutRestrictionCode (inCut4 mask) (psiPlusCfg m))).card
      let rPXc := (Finset.univ.image (fun m : Fin 4 =>
        cutRestrictionCode (fun j => !inCut4 mask j) (psiPlusCfg m))).card
      let rMX := (Finset.univ.image (fun m : Fin 4 =>
        cutRestrictionCode (inCut4 mask) (psiMinusCfg m))).card
      let rMXc := (Finset.univ.image (fun m : Fin 4 =>
        cutRestrictionCode (fun j => !inCut4 mask j) (psiMinusCfg m))).card
      rPX = 4 ∧ rPXc = 4 ∧ rMX = 4 ∧ rMXc = 4 ∧
      uniformSchmidtEntropyBits rPX = 2 ∧
      uniformSchmidtEntropyBits rMX = 2 ∧
      cutMutualInfoBits (uniformSchmidtEntropyBits rPX) (uniformSchmidtEntropyBits rPXc) 0 = 4 ∧
      cutMutualInfoBits (uniformSchmidtEntropyBits rMX) (uniformSchmidtEntropyBits rMXc) 0 = 4) := by
  refine ⟨by decide, by decide, ⟨cutRestrictionCode_eq_imp, ?_⟩⟩
  intro mask hlo hhi
  have hp := psiPlus_cut_injective mask hlo hhi
  have hm := psiMinus_cut_injective mask hlo hhi
  have h1 := image_card_four_of_injective _ hp.1
  have h2 := image_card_four_of_injective _ hp.2
  have h3 := image_card_four_of_injective _ hm.1
  have h4 := image_card_four_of_injective _ hm.2
  dsimp only
  rw [h1, h2, h3, h4]
  decide

/-! ## Section 4: Exact `Z[omega]` Relative-Phase Triplet and Decoherence Collapse -/

/-- Exact addition in the Eisenstein integer ring `Z[omega]` (`omega^2 + omega + 1 = 0`). -/
def zOmegaAdd (a b : ℤ × ℤ) : ℤ × ℤ :=
  (a.1 + b.1, a.2 + b.2)

/-- Exact multiplication in `Z[omega]` using `omega^2 = -1 - omega`. -/
def zOmegaMul (a b : ℤ × ℤ) : ℤ × ℤ :=
  (a.1 * b.1 - a.2 * b.2, a.1 * b.2 + a.2 * b.1 - a.2 * b.2)

/-- Exact complex conjugation in `Z[omega]` (`conj(omega) = omega^2 = -1 - omega`). -/
def zOmegaConj (a : ℤ × ℤ) : ℤ × ℤ :=
  (a.1 - a.2, -a.2)

/-- Exact squared modulus `|x + y omega|^2 = x^2 - x y + y^2` in `Z`. -/
def zOmegaNormSq (a : ℤ × ℤ) : ℤ :=
  a.1 * a.1 - a.1 * a.2 + a.2 * a.2

/-- The three unnormalized cyclotomic phase states `psi_0 = (1, 1, 1)`, `psi_1 = (1, omega, omega^2)`,
    and `psi_2 = (1, omega^2, omega)` in `Z[omega]^3`. -/
def phaseTriplet (j m : Fin 3) : ℤ × ℤ :=
  match j.val, m.val with
  | 0, _ => (1, 0)
  | 1, 0 => (1, 0)
  | 1, 1 => (0, 1)
  | 1, 2 => (-1, -1)
  | 2, 0 => (1, 0)
  | 2, 1 => (-1, -1)
  | 2, 2 => (0, 1)
  | _, _ => (0, 0)

/-- Exact Hermitian inner product `⟨psi_j | psi_k⟩` in `Z[omega]`. -/
def tripletInner (j k : Fin 3) : ℤ × ℤ :=
  let t0 := zOmegaMul (zOmegaConj (phaseTriplet j ⟨0, by decide⟩)) (phaseTriplet k ⟨0, by decide⟩)
  let t1 := zOmegaMul (zOmegaConj (phaseTriplet j ⟨1, by decide⟩)) (phaseTriplet k ⟨1, by decide⟩)
  let t2 := zOmegaMul (zOmegaConj (phaseTriplet j ⟨2, by decide⟩)) (phaseTriplet k ⟨2, by decide⟩)
  zOmegaAdd (zOmegaAdd t0 t1) t2

/-- Post-decoherence diagonal density matrix `diag(|c_0|^2, |c_1|^2, |c_2|^2)` in `Z[omega]`. -/
def dephasedDensity (j r c : Fin 3) : ℤ × ℤ :=
  if r = c then (zOmegaNormSq (phaseTriplet j r), 0) else (0, 0)

/-- Theorem 4 (Cyclotomic Relative-Phase Triplet and Decoherence Collapse):
    In exact Eisenstein arithmetic `Z[omega]` (`omega^2 + omega + 1 = 0`):
    1. `omega = (0, 1)` satisfies `1 + omega + omega^2 = 0` and `zOmegaMul a (zOmegaConj a) = (|a|^2, 0)`.
    2. The three states `psi_0, psi_1, psi_2` have exact norm squared `(3, 0)` and exact mutual
       orthogonality `⟨psi_j | psi_k⟩ = (0, 0)` for all `j ≠ k`.
    3. All three states share identical computational-basis probabilities `|c_m|^2 = 1` on every
       branch and collapse to the exact same diagonal density matrix `diag(1, 1, 1)` after
       dephasing. -/
theorem thm_reg_cyclotomic_relative_phase_triplet_and_decoherence_collapse :
    (zOmegaAdd (zOmegaAdd (1, 0) (0, 1)) (zOmegaMul (0, 1) (0, 1)) = (0, 0) ∧
      ∀ a : ℤ × ℤ, zOmegaMul a (zOmegaConj a) = (zOmegaNormSq a, 0)) ∧
    (∀ j k : Fin 3, tripletInner j k = if j = k then (3, 0) else (0, 0)) ∧
    (∀ j m : Fin 3, zOmegaNormSq (phaseTriplet j m) = 1) ∧
    (∀ j k r c : Fin 3,
      dephasedDensity j r c = dephasedDensity k r c ∧
      dephasedDensity j r c = if r = c then (1, 0) else (0, 0)) := by
  refine ⟨⟨by decide, ?_⟩, by decide, by decide, by decide⟩
  intro a
  cases a with
  | mk x y =>
    unfold zOmegaMul zOmegaConj zOmegaNormSq
    apply Prod.ext <;> ring

/-! ## Section 5: `A_2` Chromatic Hexagon, Modality Topology, and Binding Obstruction -/

/-- Exact integer squared Euclidean distance in `Z^3`. -/
def distSq3 (x y : Fin 3 → ℤ) : ℤ :=
  ∑ c : Fin 3, (x c - y c) ^ 2

/-- The 6 zero-sum chromatic rank vectors forming the `A_2` root hexagon in `Z^3`. -/
def a2Root (i : Fin 6) (c : Fin 3) : ℤ :=
  match i.val, c.val with
  | 0, 0 => 1  | 0, 1 => 0  | 0, 2 => -1
  | 1, 0 => 0  | 1, 1 => 1  | 1, 2 => -1
  | 2, 0 => -1 | 2, 1 => 1  | 2, 2 => 0
  | 3, 0 => -1 | 3, 1 => 0  | 3, 2 => 1
  | 4, 0 => 0  | 4, 1 => -1 | 4, 2 => 1
  | 5, 0 => 1  | 5, 1 => -1 | 5, 2 => 0
  | _, _ => 0

/-- Exact expected squared distance profile `{0, 2, 6, 8, 6, 2}` from `v_0` around the `A_2` hexagon. -/
def a2HexProfile (i : Fin 6) : ℤ :=
  match i.val with
  | 0 => 0
  | 1 => 2
  | 2 => 6
  | 3 => 8
  | 4 => 6
  | _ => 2

/-- Heading code `(cos theta, sin theta)` evaluated algebraically on `(c, s)`. -/
def headingCode (cs : ℤ × ℤ) : ℤ × ℤ :=
  cs

/-- Polarization axis code `(cos 2 theta, sin 2 theta) = (c^2 - s^2, 2 c s)` evaluated on `(c, s)`. -/
def axisCode (cs : ℤ × ℤ) : ℤ × ℤ :=
  (cs.1 * cs.1 - cs.2 * cs.2, 2 * cs.1 * cs.2)

/-- Half-turn `theta ↦ theta + pi` acting as `(c, s) ↦ (-c, -s)`. -/
def halfTurn (cs : ℤ × ℤ) : ℤ × ℤ :=
  (-cs.1, -cs.2)

/-- Scene A: `(Red, Square) ⊕ (Green, Circle)` with `false = Red/Square`, `true = Green/Circle`. -/
def bindSceneA : List (Bool × Bool) :=
  [(false, false), (true, true)]

/-- Scene B: `(Green, Square) ⊕ (Red, Circle)` with identical color and shape marginals. -/
def bindSceneB : List (Bool × Bool) :=
  [(true, false), (false, true)]

/-- Marginal color histogram count for a 2-object scene. -/
def colorMarginal (scene : List (Bool × Bool)) (color : Bool) : ℕ :=
  (scene.filter (fun obj => obj.1 == color)).length

/-- Marginal shape histogram count for a 2-object scene. -/
def shapeMarginal (scene : List (Bool × Bool)) (shape : Bool) : ℕ :=
  (scene.filter (fun obj => obj.2 == shape)).length

/-- Paired-slot binding readout testing presence of exact `(color, shape)` conjunction. -/
def pairedBindingReadout (scene : List (Bool × Bool)) (pair : Bool × Bool) : Bool :=
  scene.any (fun obj => obj.1 == pair.1 && obj.2 == pair.2)

private theorem axisCode_halfTurn_invariant (cs : ℤ × ℤ) :
    axisCode (halfTurn cs) = axisCode cs := by
  cases cs with
  | mk c s =>
    unfold axisCode halfTurn
    apply Prod.ext <;> ring

private theorem a2_neg_isometry (i j : Fin 6) :
    distSq3 (fun c => -a2Root i c) (fun c => -a2Root j c) = distSq3 (a2Root i) (a2Root j) := by
  revert i j
  decide

/-- Theorem 5 (`A_2` Chromatic Root Hexagon, Modality Topology, and Binding Non-Factorizability):
    1. All 6 `A_2` chromatic vectors lie in `x_1 + x_2 + x_3 = 0`, have squared distances
       `{0, 2, 6, 8, 6, 2}` from `v_0`, and global inversion `v ↦ -v` is an exact metric isometry.
    2. Under a half-turn `(c, s) ↦ (-c, -s)`, the polarization axis code `(c^2 - s^2, 2 c s)` is
       universally invariant (`(+1, 0) = (+1, 0)` at `theta = 0`) whereas the heading code `(c, s)`
       negates (`(-1, 0) ≠ (+1, 0)`), separating `180°` and `360°` sensory topologies.
    3. `(Red, Square) ⊕ (Green, Circle)` and `(Green, Square) ⊕ (Red, Circle)` share identical
       marginal color histograms and identical marginal shape histograms, yet are strictly separated
       by paired-slot binding readout. -/
theorem thm_reg_a2_color_hexagon_modality_topology_and_binding_obstruction :
    ((∀ i : Fin 6, (∑ c : Fin 3, a2Root i c) = 0) ∧
      (∀ i : Fin 6, distSq3 (a2Root ⟨0, by decide⟩) (a2Root i) = a2HexProfile i) ∧
      (∀ i j : Fin 6,
        distSq3 (fun c => -a2Root i c) (fun c => -a2Root j c) = distSq3 (a2Root i) (a2Root j))) ∧
    ((∀ cs : ℤ × ℤ, axisCode (halfTurn cs) = axisCode cs) ∧
      axisCode (halfTurn (1, 0)) = (1, 0) ∧
      headingCode (halfTurn (1, 0)) = (-1, 0) ∧
      headingCode (halfTurn (1, 0)) ≠ headingCode (1, 0)) ∧
    ((∀ c : Bool, colorMarginal bindSceneA c = colorMarginal bindSceneB c) ∧
      (∀ s : Bool, shapeMarginal bindSceneA s = shapeMarginal bindSceneB s) ∧
      pairedBindingReadout bindSceneA (false, false) = true ∧
      pairedBindingReadout bindSceneB (false, false) = false ∧
      pairedBindingReadout bindSceneA (false, false) ≠
        pairedBindingReadout bindSceneB (false, false)) := by
  refine ⟨⟨by decide, by decide, a2_neg_isometry⟩,
    ⟨axisCode_halfTurn_invariant, by decide, by decide, by decide⟩, by decide⟩

/-! ## Section 6: Appraisal Trajectory Separation and Asymmetric Thought Role-Binding -/

/-- Appraisal trajectory state `(v_now, v_expected, delta_v = v_now - v_expected)`. -/
structure AppraisalState where
  vNow : ℤ
  vExpected : ℤ
  deltaV : ℤ
  deriving DecidableEq

/-- Calm baseline `(0, 0, 0)`. -/
def appraisalCalm : AppraisalState :=
  ⟨0, 0, 0⟩

/-- Relief trajectory `(0, -1, 1)` (neutral present following negative expectation). -/
def appraisalRelief : AppraisalState :=
  ⟨0, -1, 1⟩

/-- Disappointment trajectory `(0, 1, -1)` (neutral present following positive expectation). -/
def appraisalDisappointment : AppraisalState :=
  ⟨0, 1, -1⟩

/-- Exact consistency predicate `delta_v = v_now - v_expected`. -/
def appraisalConsistent (s : AppraisalState) : Prop :=
  s.deltaV = s.vNow - s.vExpected

/-- Asymmetric ordered comparison proposition `larger(a, b)` on ordered role slots `(a, b)`. -/
def orderedLarger (p : ℤ × ℤ) : Prop :=
  p.1 > p.2

/-- Independent affect-sign flip `V ↦ -V` on an affect-tagged ordered proposition `((a, b), V)`. -/
def flipPropositionAffect (x : (ℤ × ℤ) × ℤ) : (ℤ × ℤ) × ℤ :=
  (x.1, -x.2)

/-- Theorem 6 (Appraisal Trajectory Separation and Asymmetric Thought Role-Binding):
    1. `Calm (0, 0, 0)`, `Relief (0, -1, 1)`, and `Disappointment (0, 1, -1)` all satisfy
       `deltaV = vNow - vExpected` and share `vNow = 0`, yet are pairwise distinct via `deltaV`.
    2. No symmetric predicate `f(a, b) ↔ f(b, a)` can represent `orderedLarger (a, b)`, whereas
       ordered role binding `(a, b)` separates `(a, b) ≠ (b, a)` whenever `a ≠ b`, separates
       `orderedLarger (3, 1)` from `¬ orderedLarger (1, 3)`, satisfies transitivity
       `a > b → b > c → a > c`, and remains strictly invariant under affect-sign flip `V ↦ -V`. -/
theorem thm_reg_appraisal_trajectory_and_asymmetric_thought_role_binding :
    (appraisalConsistent appraisalCalm ∧
      appraisalConsistent appraisalRelief ∧
      appraisalConsistent appraisalDisappointment ∧
      appraisalCalm.vNow = 0 ∧ appraisalRelief.vNow = 0 ∧ appraisalDisappointment.vNow = 0 ∧
      appraisalCalm ≠ appraisalRelief ∧
      appraisalCalm ≠ appraisalDisappointment ∧
      appraisalRelief ≠ appraisalDisappointment ∧
      appraisalDisappointment.deltaV < appraisalCalm.deltaV ∧
      appraisalCalm.deltaV < appraisalRelief.deltaV) ∧
    ((¬ ∃ f : ℤ → ℤ → Prop,
        (∀ a b : ℤ, f a b ↔ f b a) ∧ (∀ a b : ℤ, f a b ↔ orderedLarger (a, b))) ∧
      (∀ a b : ℤ, a ≠ b → (a, b) ≠ (b, a)) ∧
      (orderedLarger (3, 1) ∧ ¬ orderedLarger (1, 3)) ∧
      (∀ a b c : ℤ, orderedLarger (a, b) → orderedLarger (b, c) → orderedLarger (a, c)) ∧
      (∀ (p : ℤ × ℤ) (v : ℤ),
        (flipPropositionAffect (p, v)).1 = p ∧
        (orderedLarger (flipPropositionAffect (p, v)).1 ↔ orderedLarger p))) := by
  refine ⟨⟨by unfold appraisalConsistent appraisalCalm; norm_num,
      by unfold appraisalConsistent appraisalRelief; norm_num,
      by unfold appraisalConsistent appraisalDisappointment; norm_num,
      rfl, rfl, rfl, by decide, by decide, by decide,
      by decide, by decide⟩,
    ⟨?_, ?_,
      ⟨by unfold orderedLarger; omega, by unfold orderedLarger; omega⟩, ?_, ?_⟩⟩
  · rintro ⟨f, hsym, hord⟩
    have h1 : f 3 1 := (hord 3 1).mpr (by unfold orderedLarger; omega)
    have h2 : f 1 3 := (hsym 3 1).mp h1
    have h3 : orderedLarger (1, 3) := (hord 1 3).mp h2
    unfold orderedLarger at h3
    omega
  · intro a b hne hEq
    exact hne (congrArg Prod.fst hEq)
  · intro a b c hab hbc
    unfold orderedLarger at hab hbc ⊢
    omega
  · intro p v
    exact ⟨rfl, Iff.rfl⟩

/-! ## Section 7: Selective Channel Veiling and Qualia-Independence Boundary -/

/-- Semantic-only veil mask on the 24-port `D_4` register: conceals motifs `3, 4, 5` (12 predictive
    / semantic ports) while keeping motifs `0, 1, 2` (12 sensory / affect ports) unmasked. -/
def semanticOnlyMask24 (i : Fin 24) : Bool :=
  Nat.ble 3 (portToMotif i).1.val

/-- Unsigned activity summed exclusively over the 12 unmasked sensory / affect ports. -/
def sensoryActivity24 (reg : Fin 24 → ℤ) : ℤ :=
  ∑ i : Fin 24, match semanticOnlyMask24 i with
    | false => reg i ^ 2
    | true => 0

/-- Two-model structural vs phenomenal geometry record separating invariant relational structure
    (`D_4` motif norms, 14-cut entropies, `A_2` distance matrix) from phenomenal hue orientation. -/
structure ExperienceGeometryModel where
  motifNormSq : Bool → Bool → ℤ
  cutEntropyBits : Fin 14 → ℕ
  a2DistSq : Fin 6 → Fin 6 → ℤ
  hueOrientation : Fin 2

/-- Model 0: standard `A_2` chromatic root orientation (`v ↦ v`, `hueOrientation = 0`). -/
def modelDirectHue : ExperienceGeometryModel where
  motifNormSq a b := normSq4 (motifDipoleVec (signOfBool a) (signOfBool b))
  cutEntropyBits _ := 2
  a2DistSq i j := distSq3 (a2Root i) (a2Root j)
  hueOrientation := ⟨0, by decide⟩

/-- Model 1: inverted `A_2` chromatic root orientation (`v ↦ -v`, `hueOrientation = 1`) sharing
    identical `D_4` motif norms, identical 14-cut entropies, and identical `A_2` metric. -/
def modelInvertedHue : ExperienceGeometryModel where
  motifNormSq a b := normSq4 (motifDipoleVec (signOfBool a) (signOfBool b))
  cutEntropyBits _ := 2
  a2DistSq i j := distSq3 (fun c => -a2Root i c) (fun c => -a2Root j c)
  hueOrientation := ⟨1, by decide⟩

private theorem semanticVeil_preserves_sensoryActivity
    (s : Vibe.ReversibleSelfVeilingAgency.VeilRegister24) :
    sensoryActivity24 (Vibe.ReversibleSelfVeilingAgency.veilSwap semanticOnlyMask24 s).active =
      sensoryActivity24 s.active := by
  unfold sensoryActivity24
  refine Finset.sum_congr rfl fun i _ => ?_
  cases hm : semanticOnlyMask24 i with
  | false =>
    change (if semanticOnlyMask24 i then s.basket i else s.active i) ^ 2 = s.active i ^ 2
    rw [hm]
    rfl
  | true => rfl

private theorem semanticVeil_unit_sensory_twelve
    (s : Vibe.ReversibleSelfVeilingAgency.VeilRegister24)
    (hUnit : ∀ i : Fin 24, semanticOnlyMask24 i = false → s.active i ^ 2 = 1) :
    sensoryActivity24 (Vibe.ReversibleSelfVeilingAgency.veilSwap semanticOnlyMask24 s).active = 12 := by
  rw [semanticVeil_preserves_sensoryActivity s]
  have hsum :
      sensoryActivity24 s.active =
        ∑ i : Fin 24, match semanticOnlyMask24 i with | false => (1 : ℤ) | true => 0 := by
    unfold sensoryActivity24
    refine Finset.sum_congr rfl fun i _ => ?_
    cases hm : semanticOnlyMask24 i with
    | false => exact hUnit i hm
    | true => rfl
  rw [hsum]
  decide

private theorem semanticVeil_involutive
    (s : Vibe.ReversibleSelfVeilingAgency.VeilRegister24) :
    Vibe.ReversibleSelfVeilingAgency.veilSwap semanticOnlyMask24
      (Vibe.ReversibleSelfVeilingAgency.veilSwap semanticOnlyMask24 s) = s :=
  Vibe.ReversibleSelfVeilingAgency.thm_rsva_d4_swap_involution_and_lossless_reunion.1.2
    semanticOnlyMask24 s

private theorem modelDirect_eq_modelInverted_a2 :
    modelDirectHue.a2DistSq = modelInvertedHue.a2DistSq := by
  funext i j
  exact (a2_neg_isometry i j).symm

/-- Theorem 7 (Selective Channel Veiling and Qualia-Independence Boundary):
    1. `semanticOnlyMask24` masks exactly 12 predictive/semantic ports while leaving all 12
       sensory/affect ports unmasked.
    2. Applying `Vibe.ReversibleSelfVeilingAgency.veilSwap semanticOnlyMask24` conceals all 12
       semantic ports into `basket`, leaves all 12 sensory/affect ports untouched in `active`,
       preserves full sensory activity (`N_sensory = 12` for unit-amplitude sensory states), and
       recovers every port losslessly upon a second swap (`S_veil^2 = I`).
    3. Two concrete models (`modelDirectHue` and `modelInvertedHue`) share identical `D_4` motif
       norm geometry, identical 14-cut entropies (`2` bits), and identical `6 × 6` `A_2` chromatic
       metrics, yet disagree on phenomenal hue orientation (`0 ≠ 1`), proving structural geometry
       alone does not fix first-person phenomenal quality without an explicit bridge principle. -/
theorem thm_reg_selective_channel_veiling_and_qualia_independence_boundary :
    (Vibe.Base.Fin24.countPred24 semanticOnlyMask24 = 12 ∧
      ∀ s : Vibe.ReversibleSelfVeilingAgency.VeilRegister24,
        (∀ i : Fin 24, semanticOnlyMask24 i = true →
          (Vibe.ReversibleSelfVeilingAgency.veilSwap semanticOnlyMask24 s).basket i = s.active i) ∧
        (∀ i : Fin 24, semanticOnlyMask24 i = false →
          (Vibe.ReversibleSelfVeilingAgency.veilSwap semanticOnlyMask24 s).active i = s.active i) ∧
        sensoryActivity24 (Vibe.ReversibleSelfVeilingAgency.veilSwap semanticOnlyMask24 s).active =
          sensoryActivity24 s.active ∧
        ((∀ i : Fin 24, semanticOnlyMask24 i = false → s.active i ^ 2 = 1) →
          sensoryActivity24 (Vibe.ReversibleSelfVeilingAgency.veilSwap semanticOnlyMask24 s).active = 12) ∧
        Vibe.ReversibleSelfVeilingAgency.veilSwap semanticOnlyMask24
          (Vibe.ReversibleSelfVeilingAgency.veilSwap semanticOnlyMask24 s) = s) ∧
    (modelDirectHue.motifNormSq = modelInvertedHue.motifNormSq ∧
      modelDirectHue.cutEntropyBits = modelInvertedHue.cutEntropyBits ∧
      modelDirectHue.a2DistSq = modelInvertedHue.a2DistSq ∧
      modelDirectHue.hueOrientation ≠ modelInvertedHue.hueOrientation) := by
  refine ⟨⟨by decide, ?_⟩, ⟨rfl, rfl, modelDirect_eq_modelInverted_a2, by decide⟩⟩
  intro s
  refine ⟨?_, ?_, semanticVeil_preserves_sensoryActivity s,
    semanticVeil_unit_sensory_twelve s, semanticVeil_involutive s⟩
  · intro i hi
    change (if semanticOnlyMask24 i then s.active i else s.basket i) = s.active i
    rw [hi]
    rfl
  · intro i hi
    change (if semanticOnlyMask24 i then s.basket i else s.active i) = s.active i
    rw [hi]
    rfl

end RelationalExperienceGeometry
end Vibe
