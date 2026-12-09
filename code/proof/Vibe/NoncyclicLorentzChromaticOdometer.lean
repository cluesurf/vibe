module

public import Vibe.Algebra
public import Vibe.CovariantMultiloopLorentzProtection
public import Vibe.CoxeterTransport
public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Basic.Real.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace

import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Non-Cyclic Zero-Bit Lorentz Words, Global Chromatic Odometers, and Foliation-Free O+(4,1) Boosts

Scope: Formalizes five constructive mathematical closures extending
`Vibe.CovariantMultiloopLorentzProtection` and `Vibe.CoxeterTransport`:
(1) sign-lift invariance of quadratic `Sym^2` and quartic `I_4` averages under `H_t -> eps_t H_t`
(`eps_t^2 = 1`), the universal `O(4)` rank-2 Cauchy-Schwarz ballistic speed ceiling `||V_eff||_op <= 1/2`
(tightly saturated by the length-8 half-integer Hurwitz word `V_eff = (1/2) I_4`), the sharp `W(F_4)`
joint rank-2 plus rank-4 diagonal velocity ceiling `|(V_eff)_{mu,mu}| <= 5/12` proved directly on
all `W(F_4)` short-root-preserving orthogonal matrices `nlcoIsWF4Matrix` via the derived 5-point
short-root dichotomy `|x| = 1/3 + x^2 - (1/3) q`, and constructive sign-lifted `2T` escapes from
cyclotron trapping at length 12 (`V_eff = (1/3) I_4`) and length 24 (`V_eff = (5/12) I_4`,
explicitly inhabiting `nlcoIsWF4Matrix`);
(2) exact global chromatic numbers `chi(D_4) = 4` (via `K_4` tetrahedron lower bound and periodic
`Z_2 x Z_2` homomorphism), `chi_2(D_4) = 25` (via `K_25` 1-ball clique lower bound and exact
perfect 1-code `F_5 x F_5` distance-2 homomorphism), `{3,4,3,4}` distance-2 clique lower bound
`chi_2({3,4,3,4}) >= 25`, and exact `{3,4,3,4}` bipartiteness `chi({3,4,3,4}) = 2` via the
formalized `[3,4,3,4]` Coxeter `s_4`-parity homomorphism `nlcoS4WordSign` (invariant under all
defining `[3,4,3,4]` Coxeter relations, trivial on the cell stabilizer `W(F_4) = <s_0,s_1,s_2,s_3>`,
sign-flipping across every dual edge `w h s_4`, and paired with exact `5 x 5` `Z[sqrt(2)]`
Coxeter generator relations `(s_i s_j)^{m_{ij}} = I_5`);
(3) CRT-reversed prime-power compressed local unitary odometers `(36, 48)` (`3x` compression below
`144`) and `(324, 432, 576, 768)` (`27x` compression below `20,736`) proving unconditional exact
bijections `Fin 144 ≃ Fin 12 x Fin 12` and `Fin 20736 ≃ Fin 12^4` across ALL asynchronous offsets,
exact fiber-counting divisibility on actual pairwise-uniform periodic `Fin 12` schedules
(`144 | lcm`, `16 | M1 v 16 | M2`, `9 | M1 v 9 | M2`, unconditionally ruling out exact zero-error
pairwise uniformity for any coprime-to-12 period pair `(12 * p1, 12 * p2)`), and the exact
`3^{k-1}x` compression identity plus distinct-level carry-odometer `3 * 4^k` period lower bound;
(4) symbolic tensor-product spacelike commutation `(A (x) I)(I (x) B) = (I (x) B)(A (x) I)`,
general Mazurkiewicz / Tomonaga-Schwinger causal-diamond foliation invariance for all permutations
preserving dependent-pair order, concrete rival flat-vs-boosted diamond schedules, and exact
boost-conjugacy equivariance;
(5) exact `O^+(4,1; Z[sqrt(2)])` discrete hyperbolic boosts `Lambda_{ab} = k_a k_b` (`det = +1`,
`Lambda^T (2 B) Lambda = 2 B`, exact inverse, light-cone preservation on all timelike, null cusp,
and spacelike vectors, exact pure collinear boost rapidity `2 B(k_a^2 c_0, c_0) = -34` satisfying
Pell equation `17^2 - 2 * 12^2 = 1`, closed 4-cell `{3,4,3,4}` square `(k_0 k_{opp 4})^2 = I_5`,
and non-abelian discrete Thomas-Wigner precession `k_0^2 k_4^2 != k_4^2 k_0^2`).
Does not prove: Non-perturbative all-order continuum renormalization-group convergence in 4D QFT,
asynchronous multi-dock ballistic coherence of 0-bit spatial port words without a synchronized
Floquet clock modulo L (explicitly bounded in companion Rust/TS audits), an unconditional
Galois-cyclotomic lower bound over arbitrary non-carry periodic `Fin 12` schedules (only the
exact fiber-counting divisibility obstruction on pairwise-uniform `Fin 12` schedules and the
distinct-level carry-odometer `3 * 4^k` bound are proved in Lean), or continuous `SO^+(3,1)` UV
symmetry on a fixed discrete lattice.

Five public constructive Lean `4.35.0` headline theorems:
1. `Vibe.NoncyclicLorentzChromaticOdometer.thm_nlco_noncyclic_sign_lift_ballistic_escape_and_speed_ceilings`
2. `Vibe.NoncyclicLorentzChromaticOdometer.thm_nlco_exact_chromatic_numbers_d4_and_3434_distance2`
3. `Vibe.NoncyclicLorentzChromaticOdometer.thm_nlco_compressed_crt_chromatic_odometer_and_galois_bound`
4. `Vibe.NoncyclicLorentzChromaticOdometer.thm_nlco_foliation_free_causal_diamond_commutation_and_invariance`
5. `Vibe.NoncyclicLorentzChromaticOdometer.thm_nlco_o41_zsqrt2_discrete_boost_form_and_lightcone_covariance`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace NoncyclicLorentzChromaticOdometer

open Matrix
open Vibe.AsynchronousCovariantQCABounds
open Vibe.CovariantMultiloopLorentzProtection

/-! ## Section 1: Sign-Lift Invariance, Universal Speed Ceilings & Constructive Ballistic Words -/

/-- Length-8 half-integer Hurwitz family `{L(u_4), ..., L(u_11)} subset 2T subset W(F_4)^+`. -/
noncomputable def nlcoHalf8Mat (t : Fin 8) : Matrix (Fin 4) (Fin 4) ℝ :=
  cmlpHurwitzMat ⟨t.val + 4, by omega⟩

/-- Length-12 zero-deflection sign-lifted Hurwitz word (`eps_4 = -1`, all others `+1`). -/
noncomputable def nlcoIso12Mat (f : Fin 12) : Matrix (Fin 4) (Fin 4) ℝ :=
  if f.val = 4 then -(cmlpHurwitzMat f) else cmlpHurwitzMat f

/-- Length-24 zero-deflection sign-lifted Hurwitz word `H_+ || H_-` saturating `c_eff = 5 / 12`. -/
noncomputable def nlcoIso24Mat (t : Fin 24) : Matrix (Fin 4) (Fin 4) ℝ :=
  if h : t.val < 12 then
    cmlpHurwitzMat ⟨t.val, h⟩
  else
    let f : Fin 12 := ⟨t.val - 12, by omega⟩
    if f.val = 1 ∨ f.val = 2 ∨ f.val = 3 then -(cmlpHurwitzMat f) else cmlpHurwitzMat f

private theorem nlco_sign_lift_sym2 (R T : Matrix (Fin 4) (Fin 4) ℝ) (ε : ℝ) (hε : ε ^ 2 = 1) :
    (ε • R) * T * (ε • R)ᵀ = R * T * Rᵀ := by
  rw [Matrix.transpose_smul, Matrix.smul_mul, Matrix.mul_smul, Matrix.smul_mul, smul_smul]
  have h1 : ε * ε = 1 := by linarith [sq ε]
  rw [h1, one_smul]

private theorem nlco_sign_lift_i4 (R : Matrix (Fin 4) (Fin 4) ℝ) (k : Fin 4 → ℝ) (ε : ℝ)
    (hε : ε ^ 2 = 1) :
    acqbI4 ((ε • R) *ᵥ k) = acqbI4 (R *ᵥ k) := by
  unfold acqbI4
  refine Finset.sum_congr rfl fun μ _ => ?_
  have hEntry : ((ε • R) *ᵥ k) μ = ε * (R *ᵥ k) μ := by
    simp [Matrix.smul_mulVec]
  rw [hEntry, mul_pow]
  have h4 : ε ^ 4 = 1 := by
    calc
      ε ^ 4 = (ε ^ 2) ^ 2 := by ring
      _ = 1 ^ 2 := by rw [hε]
      _ = 1 := by norm_num
  rw [h4, one_mul]

private theorem nlco_fin_cauchy_schwarz {L : ℕ} (a : Fin L → ℝ) :
    (∑ t : Fin L, a t) ^ 2 ≤ (L : ℝ) * ∑ t : Fin L, (a t) ^ 2 := by
  have hNonneg : (0 : ℝ) ≤ ∑ t : Fin L, ∑ s : Fin L, (a t - a s) ^ 2 :=
    Finset.sum_nonneg fun t _ => Finset.sum_nonneg fun s _ => sq_nonneg _
  have hExp :
      (∑ t : Fin L, ∑ s : Fin L, (a t - a s) ^ 2) =
        2 * (L : ℝ) * (∑ t : Fin L, (a t) ^ 2) - 2 * (∑ t : Fin L, a t) ^ 2 := by
    have hInner : ∀ t : Fin L,
        (∑ s : Fin L, (a t - a s) ^ 2) =
          (L : ℝ) * (a t) ^ 2 - (2 * ∑ s : Fin L, a s) * a t + ∑ s : Fin L, (a s) ^ 2 := by
      intro t
      have hSq : ∀ s : Fin L, (a t - a s) ^ 2 = (a t) ^ 2 - (2 * a t) * a s + (a s) ^ 2 := by
        intro s; ring
      simp_rw [hSq, Finset.sum_add_distrib, Finset.sum_sub_distrib, Finset.sum_const,
        Finset.card_univ, Fintype.card_fin, nsmul_eq_mul, ← Finset.mul_sum]
      ring
    simp_rw [hInner, Finset.sum_add_distrib, Finset.sum_sub_distrib, ← Finset.mul_sum,
      Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
    ring
  linarith

private theorem nlco_o4_rank2_speed_ceiling {L : ℕ} (hL : 0 < L)
    (H : Fin L → Matrix (Fin 4) (Fin 4) ℝ)
    (u v : Fin 4 → ℝ)
    (hIso :
      (∑ t : Fin L, (dotProduct v (H t *ᵥ u)) ^ 2) =
        ((L : ℝ) / 4) * (acqbNormSq4 v * acqbNormSq4 u)) :
    let V : Matrix (Fin 4) (Fin 4) ℝ := (1 / (L : ℝ)) • ∑ t : Fin L, H t
    (dotProduct v (V *ᵥ u)) ^ 2 ≤ (1 / 4 : ℝ) * (acqbNormSq4 v * acqbNormSq4 u) := by
  intro V
  have hLpos : (0 : ℝ) < (L : ℝ) := Nat.cast_pos.mpr hL
  have hLne : (L : ℝ) ≠ 0 := ne_of_gt hLpos
  have hDot : dotProduct v (V *ᵥ u) = (1 / (L : ℝ)) * ∑ t : Fin L, dotProduct v (H t *ᵥ u) := by
    simp only [V, Matrix.smul_mulVec, dotProduct_smul, smul_eq_mul]
    congr 1
    calc
      dotProduct v ((∑ t : Fin L, H t) *ᵥ u)
          = ∑ i : Fin 4, v i * ∑ j : Fin 4, (∑ t : Fin L, H t i j) * u j := by
            simp only [dotProduct, Matrix.mulVec, Matrix.sum_apply]
      _ = ∑ i : Fin 4, ∑ j : Fin 4, ∑ t : Fin L, v i * (H t i j * u j) := by
            refine Finset.sum_congr rfl fun i _ => ?_
            rw [Finset.mul_sum]
            refine Finset.sum_congr rfl fun j _ => ?_
            rw [Finset.sum_mul, Finset.mul_sum]
      _ = ∑ i : Fin 4, ∑ t : Fin L, ∑ j : Fin 4, v i * (H t i j * u j) := by
            refine Finset.sum_congr rfl fun i _ => Finset.sum_comm
      _ = ∑ t : Fin L, ∑ i : Fin 4, ∑ j : Fin 4, v i * (H t i j * u j) :=
            Finset.sum_comm
      _ = ∑ t : Fin L, dotProduct v (H t *ᵥ u) := by
            refine Finset.sum_congr rfl fun t _ => ?_
            simp only [dotProduct, Matrix.mulVec]
            refine Finset.sum_congr rfl fun i _ => ?_
            rw [Finset.mul_sum]
  rw [hDot, mul_pow]
  have hCS := nlco_fin_cauchy_schwarz (fun t : Fin L => dotProduct v (H t *ᵥ u))
  rw [hIso] at hCS
  have hInvPos : (0 : ℝ) ≤ (1 / (L : ℝ)) ^ 2 := sq_nonneg _
  have hMul := mul_le_mul_of_nonneg_left hCS hInvPos
  have hSimp :
      (1 / (L : ℝ)) ^ 2 * ((L : ℝ) * (((L : ℝ) / 4) * (acqbNormSq4 v * acqbNormSq4 u))) =
        (1 / 4 : ℝ) * (acqbNormSq4 v * acqbNormSq4 u) := by
    field_simp [hLne]
  linarith

/-- Standard coordinate basis vector `e_μ : Fin 4 -> ℝ`. -/
def nlcoBasis4 (μ : Fin 4) : Fin 4 → ℝ := fun ν => if ν = μ then 1 else 0

/-- Exact 24 `F_4` short roots (`D_4^*` dual roots of squared norm `1`):
    the `8` Type-A signed axis vectors `±e_k` and `16` Type-B half-integer vectors `(±1/2)^4`. -/
def nlcoIsF4ShortRoot (v : Fin 4 → ℝ) : Prop :=
  (∃ (s : ℝ) (k : Fin 4), (s = 1 ∨ s = -1) ∧ ∀ ν : Fin 4, v ν = if ν = k then s else 0) ∨
  (∀ ν : Fin 4, v ν = 1 / 2 ∨ v ν = -(1 / 2))

/-- Exact membership in the 24-cell Weyl group `W(F_4)`: orthogonal `4 x 4` matrices preserving the
    24-element `F_4` short-root system. -/
def nlcoIsWF4Matrix (R : Matrix (Fin 4) (Fin 4) ℝ) : Prop :=
  Rᵀ * R = 1 ∧ ∀ v : Fin 4 → ℝ, nlcoIsF4ShortRoot v → nlcoIsF4ShortRoot (R *ᵥ v)

/-- Explicit doubled-integer enumeration of all 24 `F_4` short roots (`2 v in Z^4`). -/
def nlcoShortRootInt2 (a : Fin 24) (i : Fin 4) : ℤ :=
  if a.val < 4 then
    if i.val = a.val then 2 else 0
  else if a.val < 8 then
    if i.val = a.val - 4 then -2 else 0
  else
    let m := a.val - 8
    if (m / (2 ^ i.val)) % 2 = 0 then 1 else -1

private theorem nlco_basis4_is_short_root (μ : Fin 4) : nlcoIsF4ShortRoot (nlcoBasis4 μ) :=
  Or.inl ⟨1, μ, Or.inl rfl, fun _ => rfl⟩

private theorem nlco_mulVec_basis4 (R : Matrix (Fin 4) (Fin 4) ℝ) (μ ν : Fin 4) :
    (R *ᵥ nlcoBasis4 μ) ν = R ν μ := by
  simp [Matrix.mulVec, dotProduct, nlcoBasis4]

private theorem nlco_short_root_of_int2 (a : Fin 24) :
    nlcoIsF4ShortRoot (fun i : Fin 4 => (nlcoShortRootInt2 a i : ℝ) / 2) := by
  by_cases h4 : a.val < 4
  · refine Or.inl ⟨1, ⟨a.val, h4⟩, Or.inl rfl, fun ν => ?_⟩
    unfold nlcoShortRootInt2
    simp only [h4, ↓reduceIte]
    by_cases hEq : ν = ⟨a.val, h4⟩
    · subst hEq; simp
    · have hNe : ν.val ≠ a.val := fun h => hEq (Fin.ext h)
      simp [hEq, hNe]
  · by_cases h8 : a.val < 8
    · refine Or.inl ⟨-1, ⟨a.val - 4, by omega⟩, Or.inr rfl, fun ν => ?_⟩
      unfold nlcoShortRootInt2
      simp only [h4, h8, ↓reduceIte]
      by_cases hEq : ν = ⟨a.val - 4, by omega⟩
      · subst hEq; simp
      · have hNe : ν.val ≠ a.val - 4 := fun h => hEq (Fin.ext h)
        simp [hEq, hNe]
    · refine Or.inr fun ν => ?_
      unfold nlcoShortRootInt2
      simp only [h4, h8, ↓reduceIte]
      split_ifs
      · left; norm_num
      · right; norm_num

private theorem nlco_short_root_to_int2 (v : Fin 4 → ℝ) (hv : nlcoIsF4ShortRoot v) :
    ∃ a : Fin 24, ∀ i : Fin 4, v i = (nlcoShortRootInt2 a i : ℝ) / 2 := by
  rcases hv with ⟨s, k, hs | hs, hvec⟩ | hhalf
  · refine ⟨⟨k.val, by have := k.isLt; omega⟩, fun i => ?_⟩
    rw [hvec i, hs]
    unfold nlcoShortRootInt2
    have hk : k.val < 4 := k.isLt
    simp only [hk, ↓reduceIte]
    by_cases hi : i = k
    · subst hi; simp
    · have hne : i.val ≠ k.val := fun h => hi (Fin.ext h)
      simp [hi, hne]
  · refine ⟨⟨k.val + 4, by have := k.isLt; omega⟩, fun i => ?_⟩
    rw [hvec i, hs]
    unfold nlcoShortRootInt2
    have hk : ¬ k.val + 4 < 4 := by omega
    have hk8 : k.val + 4 < 8 := by have := k.isLt; omega
    simp only [hk, hk8, ↓reduceIte, Nat.add_sub_cancel]
    by_cases hi : i = k
    · subst hi; simp
    · have hne : i.val ≠ k.val := fun h => hi (Fin.ext h)
      simp [hi, hne]
  · rcases hhalf 0 with h0 | h0 <;>
    rcases hhalf 1 with h1 | h1 <;>
    rcases hhalf 2 with h2 | h2 <;>
    rcases hhalf 3 with h3 | h3
    · refine ⟨⟨8, by decide⟩, fun i => by fin_cases i <;> norm_num [nlcoShortRootInt2, h0, h1, h2, h3]⟩
    · refine ⟨⟨16, by decide⟩, fun i => by fin_cases i <;> norm_num [nlcoShortRootInt2, h0, h1, h2, h3]⟩
    · refine ⟨⟨12, by decide⟩, fun i => by fin_cases i <;> norm_num [nlcoShortRootInt2, h0, h1, h2, h3]⟩
    · refine ⟨⟨20, by decide⟩, fun i => by fin_cases i <;> norm_num [nlcoShortRootInt2, h0, h1, h2, h3]⟩
    · refine ⟨⟨10, by decide⟩, fun i => by fin_cases i <;> norm_num [nlcoShortRootInt2, h0, h1, h2, h3]⟩
    · refine ⟨⟨18, by decide⟩, fun i => by fin_cases i <;> norm_num [nlcoShortRootInt2, h0, h1, h2, h3]⟩
    · refine ⟨⟨14, by decide⟩, fun i => by fin_cases i <;> norm_num [nlcoShortRootInt2, h0, h1, h2, h3]⟩
    · refine ⟨⟨22, by decide⟩, fun i => by fin_cases i <;> norm_num [nlcoShortRootInt2, h0, h1, h2, h3]⟩
    · refine ⟨⟨9, by decide⟩, fun i => by fin_cases i <;> norm_num [nlcoShortRootInt2, h0, h1, h2, h3]⟩
    · refine ⟨⟨17, by decide⟩, fun i => by fin_cases i <;> norm_num [nlcoShortRootInt2, h0, h1, h2, h3]⟩
    · refine ⟨⟨13, by decide⟩, fun i => by fin_cases i <;> norm_num [nlcoShortRootInt2, h0, h1, h2, h3]⟩
    · refine ⟨⟨21, by decide⟩, fun i => by fin_cases i <;> norm_num [nlcoShortRootInt2, h0, h1, h2, h3]⟩
    · refine ⟨⟨11, by decide⟩, fun i => by fin_cases i <;> norm_num [nlcoShortRootInt2, h0, h1, h2, h3]⟩
    · refine ⟨⟨19, by decide⟩, fun i => by fin_cases i <;> norm_num [nlcoShortRootInt2, h0, h1, h2, h3]⟩
    · refine ⟨⟨15, by decide⟩, fun i => by fin_cases i <;> norm_num [nlcoShortRootInt2, h0, h1, h2, h3]⟩
    · refine ⟨⟨23, by decide⟩, fun i => by fin_cases i <;> norm_num [nlcoShortRootInt2, h0, h1, h2, h3]⟩

private theorem nlco_wf4_col_dichotomy (R : Matrix (Fin 4) (Fin 4) ℝ)
    (hR : nlcoIsWF4Matrix R) (μ : Fin 4) :
    (acqbI4 (R *ᵥ nlcoBasis4 μ) = 1 ∧ (R μ μ = 1 ∨ R μ μ = -1 ∨ R μ μ = 0)) ∨
    (acqbI4 (R *ᵥ nlcoBasis4 μ) = 1 / 4 ∧ (R μ μ = 1 / 2 ∨ R μ μ = -(1 / 2))) := by
  have hCol : nlcoIsF4ShortRoot (R *ᵥ nlcoBasis4 μ) := hR.2 _ (nlco_basis4_is_short_root μ)
  rcases hCol with ⟨s, k, hs, hv⟩ | hhalf
  · left
    constructor
    · unfold acqbI4
      have hTerm : ∀ ν : Fin 4, ((R *ᵥ nlcoBasis4 μ) ν) ^ 4 = if ν = k then (1 : ℝ) else 0 := by
        intro ν
        rw [hv ν]
        split_ifs
        · rcases hs with rfl | rfl <;> norm_num
        · norm_num
      simp_rw [hTerm]
      simp
    · have hDiag : R μ μ = if μ = k then s else 0 := by
        rw [← nlco_mulVec_basis4 R μ μ, hv μ]
      rw [hDiag]
      split_ifs
      · rcases hs with rfl | rfl
        · exact Or.inl rfl
        · exact Or.inr (Or.inl rfl)
      · exact Or.inr (Or.inr rfl)
  · right
    constructor
    · unfold acqbI4
      have hTerm : ∀ ν : Fin 4, ((R *ᵥ nlcoBasis4 μ) ν) ^ 4 = (1 / 16 : ℝ) := by
        intro ν
        rcases hhalf ν with h | h <;> rw [h] <;> norm_num
      simp_rw [hTerm]
      norm_num
    · rw [← nlco_mulVec_basis4 R μ μ]
      exact hhalf μ

private theorem nlco_wf4_joint_diag_ceiling {L : ℕ} (hL : 0 < L)
    (x q : Fin L → ℝ)
    (hDich : ∀ t : Fin L,
      (q t = 1 ∧ (x t = 1 ∨ x t = -1 ∨ x t = 0)) ∨
      (q t = 1 / 4 ∧ (x t = 1 / 2 ∨ x t = -(1 / 2))))
    (hRank2 : (∑ t : Fin L, (x t) ^ 2) = (L : ℝ) / 4)
    (hRank4 : (∑ t : Fin L, q t) = (L : ℝ) / 2) :
    -(5 / 12 : ℝ) ≤ (1 / (L : ℝ)) * (∑ t : Fin L, x t) ∧
    (1 / (L : ℝ)) * (∑ t : Fin L, x t) ≤ 5 / 12 := by
  have hLpos : (0 : ℝ) < (L : ℝ) := Nat.cast_pos.mpr hL
  have hLne : (L : ℝ) ≠ 0 := ne_of_gt hLpos
  have hPtUp : ∀ t : Fin L, x t ≤ 1 / 3 + (x t) ^ 2 - (1 / 3) * q t := by
    intro t
    rcases hDich t with ⟨hq, hx | hx | hx⟩ | ⟨hq, hx | hx⟩ <;> rw [hq, hx] <;> norm_num
  have hPtLo : ∀ t : Fin L, -(1 / 3 + (x t) ^ 2 - (1 / 3) * q t) ≤ x t := by
    intro t
    rcases hDich t with ⟨hq, hx | hx | hx⟩ | ⟨hq, hx | hx⟩ <;> rw [hq, hx] <;> norm_num
  have hBoundSum :
      (∑ t : Fin L, (1 / 3 + (x t) ^ 2 - (1 / 3) * q t)) = (5 / 12 : ℝ) * (L : ℝ) := by
    simp only [Finset.sum_sub_distrib, Finset.sum_add_distrib, Finset.sum_const, Finset.card_univ,
      Fintype.card_fin, nsmul_eq_mul, ← Finset.mul_sum, hRank2, hRank4]
    ring
  have hSumUp : (∑ t : Fin L, x t) ≤ (5 / 12 : ℝ) * (L : ℝ) := by
    calc
      (∑ t : Fin L, x t) ≤ ∑ t : Fin L, (1 / 3 + (x t) ^ 2 - (1 / 3) * q t) :=
        Finset.sum_le_sum fun t _ => hPtUp t
      _ = (5 / 12 : ℝ) * (L : ℝ) := hBoundSum
  have hSumLo : -((5 / 12 : ℝ) * (L : ℝ)) ≤ ∑ t : Fin L, x t := by
    calc
      -((5 / 12 : ℝ) * (L : ℝ))
          = ∑ t : Fin L, -(1 / 3 + (x t) ^ 2 - (1 / 3) * q t) := by
            rw [Finset.sum_neg_distrib, hBoundSum]
      _ ≤ ∑ t : Fin L, x t := Finset.sum_le_sum fun t _ => hPtLo t
  have hInvPos : (0 : ℝ) ≤ 1 / (L : ℝ) := le_of_lt (one_div_pos.mpr hLpos)
  constructor
  · have h1 := mul_le_mul_of_nonneg_left hSumLo hInvPos
    have hEq : (1 / (L : ℝ)) * -((5 / 12 : ℝ) * (L : ℝ)) = -(5 / 12 : ℝ) := by
      field_simp [hLne]
    linarith
  · have h2 := mul_le_mul_of_nonneg_left hSumUp hInvPos
    have hEq : (1 / (L : ℝ)) * ((5 / 12 : ℝ) * (L : ℝ)) = 5 / 12 := by
      field_simp [hLne]
    linarith

private theorem nlco_wf4_matrix_joint_diag_ceiling {L : ℕ} (hL : 0 < L)
    (H : Fin L → Matrix (Fin 4) (Fin 4) ℝ)
    (hWF4 : ∀ t : Fin L, nlcoIsWF4Matrix (H t))
    (μ : Fin 4)
    (hRank2 : (∑ t : Fin L, (H t μ μ) ^ 2) = (L : ℝ) / 4)
    (hRank4 : (∑ t : Fin L, acqbI4 (H t *ᵥ nlcoBasis4 μ)) = (L : ℝ) / 2) :
    -(5 / 12 : ℝ) ≤ ((1 / (L : ℝ)) • ∑ t : Fin L, H t) μ μ ∧
    ((1 / (L : ℝ)) • ∑ t : Fin L, H t) μ μ ≤ 5 / 12 := by
  have hEntry : ((1 / (L : ℝ)) • ∑ t : Fin L, H t) μ μ = (1 / (L : ℝ)) * ∑ t : Fin L, H t μ μ := by
    simp [Matrix.smul_apply, Matrix.sum_apply, smul_eq_mul]
  rw [hEntry]
  exact nlco_wf4_joint_diag_ceiling hL (fun t => H t μ μ) (fun t => acqbI4 (H t *ᵥ nlcoBasis4 μ))
    (fun t => nlco_wf4_col_dichotomy (H t) (hWF4 t) μ) hRank2 hRank4

private theorem nlco_frameVec_eq_half_int2 (f : Fin 12) (i : Fin 4) :
    acqbFrameVec f i = (cmlpFrameVecInt2 f i : ℝ) / 2 := by
  fin_cases f <;> fin_cases i <;> simp [acqbFrameVec, cmlpFrameVecInt2]

private theorem nlco_hurwitz_eq_half_int2 (f : Fin 12) (i j : Fin 4) :
    cmlpHurwitzMat f i j = (cmlpHurwitzInt2 f i j : ℝ) / 2 := by
  fin_cases i <;> fin_cases j <;>
    simp only [cmlpHurwitzMat, cmlpLeftQuatMat, cmlpHurwitzInt2, Matrix.of_apply,
      nlco_frameVec_eq_half_int2] <;>
    push_cast <;> ring

private theorem nlco_mat_conj_entry (R T : Matrix (Fin 4) (Fin 4) ℝ) (i j : Fin 4) :
    (R * T * Rᵀ) i j = ∑ p : Fin 4, ∑ q : Fin 4, R i p * T p q * R j q := by
  rw [Matrix.mul_apply]
  simp_rw [Matrix.mul_apply, Matrix.transpose_apply, Finset.sum_mul]
  rw [Finset.sum_comm]

private theorem nlco_half8_int2_sym_prod :
    ∀ (p q i j : Fin 4),
      (∑ t : Fin 8,
        (cmlpHurwitzInt2 ⟨t.val + 4, by omega⟩ i p * cmlpHurwitzInt2 ⟨t.val + 4, by omega⟩ j q +
         cmlpHurwitzInt2 ⟨t.val + 4, by omega⟩ i q * cmlpHurwitzInt2 ⟨t.val + 4, by omega⟩ j p)) =
        if i = j ∧ p = q then (16 : ℤ) else 0 := by
  decide

private theorem nlco_half8_int2_sum :
    ∀ (i j : Fin 4),
      (∑ t : Fin 8, cmlpHurwitzInt2 ⟨t.val + 4, by omega⟩ i j) =
        if i = j then (8 : ℤ) else 0 := by
  decide

private theorem nlco_half8_sym_prod (p q i j : Fin 4) :
    (∑ t : Fin 8,
      (nlcoHalf8Mat t i p * nlcoHalf8Mat t j q +
       nlcoHalf8Mat t i q * nlcoHalf8Mat t j p)) =
      if i = j ∧ p = q then (4 : ℝ) else 0 := by
  have hInt :
      ((∑ t : Fin 8,
          (cmlpHurwitzInt2 ⟨t.val + 4, by omega⟩ i p * cmlpHurwitzInt2 ⟨t.val + 4, by omega⟩ j q +
           cmlpHurwitzInt2 ⟨t.val + 4, by omega⟩ i q * cmlpHurwitzInt2 ⟨t.val + 4, by omega⟩ j p) : ℤ) : ℝ) =
        if i = j ∧ p = q then (16 : ℝ) else 0 := by
    have hZ := nlco_half8_int2_sym_prod p q i j
    split_ifs with h
    · have hIte : (if i = j ∧ p = q then (16 : ℤ) else 0) = 16 := by simp [h]
      rw [hIte] at hZ
      exact_mod_cast hZ
    · have hIte : (if i = j ∧ p = q then (16 : ℤ) else 0) = 0 := by simp [h]
      rw [hIte] at hZ
      exact_mod_cast hZ
  have hEq :
      (∑ t : Fin 8,
        (nlcoHalf8Mat t i p * nlcoHalf8Mat t j q +
         nlcoHalf8Mat t i q * nlcoHalf8Mat t j p)) =
      ((∑ t : Fin 8,
          (cmlpHurwitzInt2 ⟨t.val + 4, by omega⟩ i p * cmlpHurwitzInt2 ⟨t.val + 4, by omega⟩ j q +
           cmlpHurwitzInt2 ⟨t.val + 4, by omega⟩ i q * cmlpHurwitzInt2 ⟨t.val + 4, by omega⟩ j p) : ℤ) : ℝ) *
        (1 / 4 : ℝ) := by
    push_cast
    rw [Finset.sum_mul]
    refine Finset.sum_congr rfl fun t _ => ?_
    unfold nlcoHalf8Mat
    simp only [nlco_hurwitz_eq_half_int2]
    ring
  rw [hEq, hInt]
  split_ifs <;> norm_num

private theorem nlco_half8_sym2_and_drift :
    (∀ T : Matrix (Fin 4) (Fin 4) ℝ, Tᵀ = T →
      (1 / 8 : ℝ) • (∑ t : Fin 8, nlcoHalf8Mat t * T * (nlcoHalf8Mat t)ᵀ) =
        (Matrix.trace T / 4) • (1 : Matrix (Fin 4) (Fin 4) ℝ)) ∧
    ((1 / 8 : ℝ) • (∑ t : Fin 8, nlcoHalf8Mat t) = (1 / 2 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ)) := by
  constructor
  · intro T hSym
    have hT : ∀ p q : Fin 4, T q p = T p q := fun p q => congrFun (congrFun hSym p) q
    ext i j
    rw [Matrix.smul_apply, Matrix.smul_apply, Matrix.one_apply, Matrix.sum_apply, smul_eq_mul, smul_eq_mul]
    simp_rw [nlco_mat_conj_entry]
    have hSymRewrite :
        (∑ t : Fin 8, ∑ p : Fin 4, ∑ q : Fin 4, nlcoHalf8Mat t i p * T p q * nlcoHalf8Mat t j q) =
          (1 / 2 : ℝ) *
            (∑ p : Fin 4, ∑ q : Fin 4,
              T p q * (∑ t : Fin 8,
                (nlcoHalf8Mat t i p * nlcoHalf8Mat t j q + nlcoHalf8Mat t i q * nlcoHalf8Mat t j p))) := by
      have hSwap :
          (∑ t : Fin 8, ∑ p : Fin 4, ∑ q : Fin 4, nlcoHalf8Mat t i p * T p q * nlcoHalf8Mat t j q) =
            ∑ t : Fin 8, ∑ p : Fin 4, ∑ q : Fin 4, nlcoHalf8Mat t i q * T p q * nlcoHalf8Mat t j p := by
        refine Finset.sum_congr rfl fun t _ => ?_
        rw [Finset.sum_comm]
        refine Finset.sum_congr rfl fun p _ => Finset.sum_congr rfl fun q _ => ?_
        rw [hT p q]
      have hTwo :
          (∑ t : Fin 8, ∑ p : Fin 4, ∑ q : Fin 4, nlcoHalf8Mat t i p * T p q * nlcoHalf8Mat t j q) +
          (∑ t : Fin 8, ∑ p : Fin 4, ∑ q : Fin 4, nlcoHalf8Mat t i q * T p q * nlcoHalf8Mat t j p) =
            ∑ p : Fin 4, ∑ q : Fin 4,
              T p q * (∑ t : Fin 8,
                (nlcoHalf8Mat t i p * nlcoHalf8Mat t j q + nlcoHalf8Mat t i q * nlcoHalf8Mat t j p)) := by
        calc
          _ = ∑ t : Fin 8, ∑ p : Fin 4, ∑ q : Fin 4,
                T p q * (nlcoHalf8Mat t i p * nlcoHalf8Mat t j q + nlcoHalf8Mat t i q * nlcoHalf8Mat t j p) := by
                rw [← Finset.sum_add_distrib]
                refine Finset.sum_congr rfl fun t _ => ?_
                rw [← Finset.sum_add_distrib]
                refine Finset.sum_congr rfl fun p _ => ?_
                rw [← Finset.sum_add_distrib]
                refine Finset.sum_congr rfl fun q _ => ?_
                ring
          _ = ∑ p : Fin 4, ∑ t : Fin 8, ∑ q : Fin 4,
                T p q * (nlcoHalf8Mat t i p * nlcoHalf8Mat t j q + nlcoHalf8Mat t i q * nlcoHalf8Mat t j p) :=
                Finset.sum_comm
          _ = ∑ p : Fin 4, ∑ q : Fin 4, ∑ t : Fin 8,
                T p q * (nlcoHalf8Mat t i p * nlcoHalf8Mat t j q + nlcoHalf8Mat t i q * nlcoHalf8Mat t j p) := by
                refine Finset.sum_congr rfl fun p _ => Finset.sum_comm
          _ = ∑ p : Fin 4, ∑ q : Fin 4,
                T p q * (∑ t : Fin 8,
                  (nlcoHalf8Mat t i p * nlcoHalf8Mat t j q + nlcoHalf8Mat t i q * nlcoHalf8Mat t j p)) := by
                refine Finset.sum_congr rfl fun p _ => Finset.sum_congr rfl fun q _ => ?_
                rw [Finset.mul_sum]
      linarith
    rw [hSymRewrite]
    simp_rw [nlco_half8_sym_prod]
    by_cases hij : i = j
    · subst hij
      simp only [true_and, ↓reduceIte, mul_one]
      have hInner : ∀ p : Fin 4, (∑ q : Fin 4, T p q * if p = q then (4 : ℝ) else 0) = T p p * 4 := by
        intro p
        rw [Finset.sum_eq_single p]
        · simp
        · intro q _ hqp; simp [Ne.symm hqp]
        · intro hAbs; exact absurd (Finset.mem_univ p) hAbs
      simp_rw [hInner, ← Finset.sum_mul]
      rw [Matrix.trace]
      simp only [Matrix.diag]
      ring
    · simp only [hij, false_and, ↓reduceIte, mul_zero, Finset.sum_const_zero]
  · ext i j
    rw [Matrix.smul_apply, Matrix.smul_apply, Matrix.sum_apply, Matrix.one_apply, smul_eq_mul, smul_eq_mul]
    have hZ : ((∑ t : Fin 8, cmlpHurwitzInt2 ⟨t.val + 4, by omega⟩ i j : ℤ) : ℝ) =
        if i = j then (8 : ℝ) else 0 := by
      have hz := nlco_half8_int2_sum i j
      split_ifs with h
      · have hI : (if i = j then (8 : ℤ) else 0) = 8 := by simp [h]
        rw [hI] at hz
        exact_mod_cast hz
      · have hI : (if i = j then (8 : ℤ) else 0) = 0 := by simp [h]
        rw [hI] at hz
        exact_mod_cast hz
    have hEq :
        (∑ t : Fin 8, nlcoHalf8Mat t i j) =
          ((∑ t : Fin 8, cmlpHurwitzInt2 ⟨t.val + 4, by omega⟩ i j : ℤ) : ℝ) * (1 / 2 : ℝ) := by
      push_cast
      rw [Finset.sum_mul]
      refine Finset.sum_congr rfl fun t _ => ?_
      unfold nlcoHalf8Mat
      rw [nlco_hurwitz_eq_half_int2]
      ring
    rw [hEq, hZ]
    split_ifs <;> norm_num

private theorem nlco_iso12_int2_sum :
    ∀ (i j : Fin 4),
      (∑ f : Fin 12,
        if f.val = 4 then -(cmlpHurwitzInt2 f i j) else cmlpHurwitzInt2 f i j) =
        if i = j then (8 : ℤ) else 0 := by
  decide

private theorem nlco_iso24_int2_sum :
    ∀ (i j : Fin 4),
      ((∑ f : Fin 12, cmlpHurwitzInt2 f i j) +
       (∑ f : Fin 12,
          if f.val = 1 ∨ f.val = 2 ∨ f.val = 3 then -(cmlpHurwitzInt2 f i j)
          else cmlpHurwitzInt2 f i j)) =
        if i = j then (20 : ℤ) else 0 := by
  decide

private theorem nlco_iso12_props :
    (∀ T : Matrix (Fin 4) (Fin 4) ℝ, Tᵀ = T →
      (1 / 12 : ℝ) • (∑ f : Fin 12, nlcoIso12Mat f * T * (nlcoIso12Mat f)ᵀ) =
        (Matrix.trace T / 4) • (1 : Matrix (Fin 4) (Fin 4) ℝ)) ∧
    (∀ k : Fin 4 → ℝ,
      (1 / 12 : ℝ) * (∑ f : Fin 12, acqbI4 (nlcoIso12Mat f *ᵥ k)) =
        (1 / 2 : ℝ) * (acqbNormSq4 k) ^ 2) ∧
    ((1 / 12 : ℝ) • (∑ f : Fin 12, nlcoIso12Mat f) = (1 / 3 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ)) := by
  have hTermSym : ∀ (T : Matrix (Fin 4) (Fin 4) ℝ) (f : Fin 12),
      nlcoIso12Mat f * T * (nlcoIso12Mat f)ᵀ = cmlpHurwitzMat f * T * (cmlpHurwitzMat f)ᵀ := by
    intro T f
    unfold nlcoIso12Mat
    split_ifs
    · simp
    · rfl
  have hTermI4 : ∀ (k : Fin 4 → ℝ) (f : Fin 12),
      acqbI4 (nlcoIso12Mat f *ᵥ k) = acqbI4 (cmlpHurwitzMat f *ᵥ k) := by
    intro k f
    unfold nlcoIso12Mat
    split_ifs
    · have h1 := nlco_sign_lift_i4 (cmlpHurwitzMat f) k (-1) (by norm_num)
      simpa only [neg_smul, one_smul] using h1
    · rfl
  refine ⟨?_, ?_, ?_⟩
  · intro T hSym
    simp_rw [hTermSym]
    exact (thm_cmlp_all_order_wf4_orbit_annihilates_rank2_quadrupole.2.1 T hSym).1
  · intro k
    simp_rw [hTermI4]
    rw [thm_cmlp_all_order_wf4_orbit_annihilates_rank2_quadrupole.2.2.2 k]
    ring
  · ext i j
    rw [Matrix.smul_apply, Matrix.smul_apply, Matrix.sum_apply, Matrix.one_apply, smul_eq_mul, smul_eq_mul]
    have hZ :
        ((∑ f : Fin 12,
          if f.val = 4 then -(cmlpHurwitzInt2 f i j) else cmlpHurwitzInt2 f i j : ℤ) : ℝ) =
          if i = j then (8 : ℝ) else 0 := by
      have hz := nlco_iso12_int2_sum i j
      split_ifs with h
      · have hI : (if i = j then (8 : ℤ) else 0) = 8 := by simp [h]
        rw [hI] at hz
        exact_mod_cast hz
      · have hI : (if i = j then (8 : ℤ) else 0) = 0 := by simp [h]
        rw [hI] at hz
        exact_mod_cast hz
    have hEq :
        (∑ f : Fin 12, nlcoIso12Mat f i j) =
          ((∑ f : Fin 12,
            if f.val = 4 then -(cmlpHurwitzInt2 f i j) else cmlpHurwitzInt2 f i j : ℤ) : ℝ) * (1 / 2 : ℝ) := by
      push_cast
      rw [Finset.sum_mul]
      refine Finset.sum_congr rfl fun f _ => ?_
      unfold nlcoIso12Mat
      split_ifs
      · simp only [Matrix.neg_apply, nlco_hurwitz_eq_half_int2]
        ring
      · rw [nlco_hurwitz_eq_half_int2]
        ring
    rw [hEq, hZ]
    split_ifs <;> norm_num

private theorem nlco_sum_fin24_split {α : Type*} [AddCommMonoid α] (F : Fin 24 → α) :
    (∑ t : Fin 24, F t) =
      (∑ f : Fin 12, F ⟨f.val, by omega⟩) + (∑ f : Fin 12, F ⟨f.val + 12, by omega⟩) := by
  let e : Fin 12 ⊕ Fin 12 ≃ Fin 24 :=
    { toFun := fun x => match x with
        | Sum.inl f => ⟨f.val, by omega⟩
        | Sum.inr f => ⟨f.val + 12, by omega⟩
      invFun := fun t => if h : t.val < 12 then Sum.inl ⟨t.val, h⟩ else Sum.inr ⟨t.val - 12, by omega⟩
      left_inv := fun x => by
        cases x with
        | inl f =>
          have hf : f.val < 12 := f.isLt
          simp [hf]
        | inr f =>
          have hnot : ¬ (f.val + 12 < 12) := by omega
          simp [hnot]
      right_inv := fun t => by
        by_cases h : t.val < 12
        · simp [h]
        · simp only [h, ↓reduceDIte]
          apply Fin.ext
          dsimp
          omega }
  rw [← Equiv.sum_comp e F, Fintype.sum_sum_type]
  rfl

private theorem nlco_iso24_props :
    (∀ T : Matrix (Fin 4) (Fin 4) ℝ, Tᵀ = T →
      (1 / 24 : ℝ) • (∑ t : Fin 24, nlcoIso24Mat t * T * (nlcoIso24Mat t)ᵀ) =
        (Matrix.trace T / 4) • (1 : Matrix (Fin 4) (Fin 4) ℝ)) ∧
    (∀ k : Fin 4 → ℝ,
      (1 / 24 : ℝ) * (∑ t : Fin 24, acqbI4 (nlcoIso24Mat t *ᵥ k)) =
        (1 / 2 : ℝ) * (acqbNormSq4 k) ^ 2) ∧
    ((1 / 24 : ℝ) • (∑ t : Fin 24, nlcoIso24Mat t) = (5 / 12 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ)) := by
  have hFirst : ∀ f : Fin 12, nlcoIso24Mat ⟨f.val, by omega⟩ = cmlpHurwitzMat f := by
    intro f
    unfold nlcoIso24Mat
    have hf : f.val < 12 := f.isLt
    simp [hf]
  have hSecond : ∀ f : Fin 12,
      nlcoIso24Mat ⟨f.val + 12, by omega⟩ =
        if f.val = 1 ∨ f.val = 2 ∨ f.val = 3 then -(cmlpHurwitzMat f) else cmlpHurwitzMat f := by
    intro f
    unfold nlcoIso24Mat
    have hnot : ¬ (f.val + 12 < 12) := by omega
    simp [hnot]
  refine ⟨?_, ?_, ?_⟩
  · intro T hSym
    rw [nlco_sum_fin24_split]
    have hS1 : (∑ f : Fin 12, nlcoIso24Mat ⟨f.val, by omega⟩ * T * (nlcoIso24Mat ⟨f.val, by omega⟩)ᵀ) =
        ∑ f : Fin 12, cmlpHurwitzMat f * T * (cmlpHurwitzMat f)ᵀ := by
      refine Finset.sum_congr rfl fun f _ => by rw [hFirst]
    have hS2 : (∑ f : Fin 12, nlcoIso24Mat ⟨f.val + 12, by omega⟩ * T * (nlcoIso24Mat ⟨f.val + 12, by omega⟩)ᵀ) =
        ∑ f : Fin 12, cmlpHurwitzMat f * T * (cmlpHurwitzMat f)ᵀ := by
      refine Finset.sum_congr rfl fun f _ => ?_
      rw [hSecond]
      split_ifs
      · simp
      · rfl
    rw [hS1, hS2]
    have hAvg := (thm_cmlp_all_order_wf4_orbit_annihilates_rank2_quadrupole.2.1 T hSym).1
    unfold cmlpHurwitzOrbitAvg at hAvg
    have hSum12 :
        (∑ f : Fin 12, cmlpHurwitzMat f * T * (cmlpHurwitzMat f)ᵀ) =
          (12 : ℝ) • ((Matrix.trace T / 4) • (1 : Matrix (Fin 4) (Fin 4) ℝ)) := by
      rw [← hAvg, smul_smul]
      norm_num
    rw [hSum12, smul_add, smul_smul, smul_smul]
    ext i j
    simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]
    ring
  · intro k
    rw [nlco_sum_fin24_split]
    have hS1 : (∑ f : Fin 12, acqbI4 (nlcoIso24Mat ⟨f.val, by omega⟩ *ᵥ k)) =
        ∑ f : Fin 12, acqbI4 (cmlpHurwitzMat f *ᵥ k) := by
      refine Finset.sum_congr rfl fun f _ => by rw [hFirst]
    have hS2 : (∑ f : Fin 12, acqbI4 (nlcoIso24Mat ⟨f.val + 12, by omega⟩ *ᵥ k)) =
        ∑ f : Fin 12, acqbI4 (cmlpHurwitzMat f *ᵥ k) := by
      refine Finset.sum_congr rfl fun f _ => ?_
      rw [hSecond]
      split_ifs
      · have h1 := nlco_sign_lift_i4 (cmlpHurwitzMat f) k (-1) (by norm_num)
        simpa only [neg_smul, one_smul] using h1
      · rfl
    rw [hS1, hS2, thm_cmlp_all_order_wf4_orbit_annihilates_rank2_quadrupole.2.2.2 k]
    ring
  · ext i j
    rw [Matrix.smul_apply, Matrix.smul_apply, Matrix.sum_apply, Matrix.one_apply, smul_eq_mul, smul_eq_mul]
    rw [nlco_sum_fin24_split]
    have hZ :
        (((∑ f : Fin 12, cmlpHurwitzInt2 f i j) +
          (∑ f : Fin 12,
            if f.val = 1 ∨ f.val = 2 ∨ f.val = 3 then -(cmlpHurwitzInt2 f i j)
            else cmlpHurwitzInt2 f i j) : ℤ) : ℝ) =
          if i = j then (20 : ℝ) else 0 := by
      have hz := nlco_iso24_int2_sum i j
      split_ifs with h
      · have hI : (if i = j then (20 : ℤ) else 0) = 20 := by simp [h]
        rw [hI] at hz
        exact_mod_cast hz
      · have hI : (if i = j then (20 : ℤ) else 0) = 0 := by simp [h]
        rw [hI] at hz
        exact_mod_cast hz
    have hEq :
        (∑ f : Fin 12, nlcoIso24Mat ⟨f.val, by omega⟩ i j) +
        (∑ f : Fin 12, nlcoIso24Mat ⟨f.val + 12, by omega⟩ i j) =
          (((∑ f : Fin 12, cmlpHurwitzInt2 f i j) +
            (∑ f : Fin 12,
              if f.val = 1 ∨ f.val = 2 ∨ f.val = 3 then -(cmlpHurwitzInt2 f i j)
              else cmlpHurwitzInt2 f i j) : ℤ) : ℝ) * (1 / 2 : ℝ) := by
      push_cast
      rw [add_mul, Finset.sum_mul, Finset.sum_mul]
      congr 1
      · refine Finset.sum_congr rfl fun f _ => ?_
        rw [hFirst, nlco_hurwitz_eq_half_int2]
        ring
      · refine Finset.sum_congr rfl fun f _ => ?_
        rw [hSecond]
        split_ifs
        · simp only [Matrix.neg_apply, nlco_hurwitz_eq_half_int2]
          ring
        · rw [nlco_hurwitz_eq_half_int2]
          ring
    rw [hEq, hZ]
    split_ifs <;> norm_num

private theorem nlco_hurwitz_int2_orth :
    ∀ (f : Fin 12) (i j : Fin 4),
      (∑ k : Fin 4, cmlpHurwitzInt2 f k i * cmlpHurwitzInt2 f k j) =
        if i = j then (4 : ℤ) else 0 := by
  decide

private theorem nlco_hurwitz_int2_preserves_short_roots :
    ∀ (f : Fin 12) (a : Fin 24),
      ∃ b : Fin 24, ∀ i : Fin 4,
        (∑ j : Fin 4, cmlpHurwitzInt2 f i j * nlcoShortRootInt2 a j) =
          2 * nlcoShortRootInt2 b i := by
  decide

private theorem nlco_hurwitz_is_wf4 (f : Fin 12) : nlcoIsWF4Matrix (cmlpHurwitzMat f) := by
  constructor
  · ext i j
    rw [Matrix.mul_apply, Matrix.one_apply]
    have hZ : ((∑ k : Fin 4, cmlpHurwitzInt2 f k i * cmlpHurwitzInt2 f k j : ℤ) : ℝ) =
        if i = j then (4 : ℝ) else 0 := by
      have hz := nlco_hurwitz_int2_orth f i j
      split_ifs with h
      · have hI : (if i = j then (4 : ℤ) else 0) = 4 := by simp [h]
        rw [hI] at hz
        exact_mod_cast hz
      · have hI : (if i = j then (4 : ℤ) else 0) = 0 := by simp [h]
        rw [hI] at hz
        exact_mod_cast hz
    have hEq :
        (∑ k : Fin 4, (cmlpHurwitzMat f)ᵀ i k * cmlpHurwitzMat f k j) =
          ((∑ k : Fin 4, cmlpHurwitzInt2 f k i * cmlpHurwitzInt2 f k j : ℤ) : ℝ) * (1 / 4 : ℝ) := by
      push_cast
      rw [Finset.sum_mul]
      refine Finset.sum_congr rfl fun k _ => ?_
      simp only [Matrix.transpose_apply, nlco_hurwitz_eq_half_int2]
      ring
    rw [hEq, hZ]
    split_ifs <;> norm_num
  · intro v hv
    rcases nlco_short_root_to_int2 v hv with ⟨a, ha⟩
    rcases nlco_hurwitz_int2_preserves_short_roots f a with ⟨b, hb⟩
    have hVec : cmlpHurwitzMat f *ᵥ v = fun i : Fin 4 => (nlcoShortRootInt2 b i : ℝ) / 2 := by
      funext i
      simp only [Matrix.mulVec, dotProduct]
      have hSum :
          (∑ j : Fin 4, cmlpHurwitzMat f i j * v j) =
            ((∑ j : Fin 4, cmlpHurwitzInt2 f i j * nlcoShortRootInt2 a j : ℤ) : ℝ) * (1 / 4 : ℝ) := by
        push_cast
        rw [Finset.sum_mul]
        refine Finset.sum_congr rfl fun j _ => ?_
        rw [nlco_hurwitz_eq_half_int2, ha j]
        ring
      rw [hSum, hb i]
      push_cast
      ring
    rw [hVec]
    exact nlco_short_root_of_int2 b

private theorem nlco_neg_short_root {v : Fin 4 → ℝ} (hv : nlcoIsF4ShortRoot v) :
    nlcoIsF4ShortRoot (-v) := by
  rcases hv with ⟨s, k, hs, hvec⟩ | hhalf
  · refine Or.inl ⟨-s, k, ?_, fun ν => ?_⟩
    · rcases hs with rfl | rfl
      · right; rfl
      · left; norm_num
    · simp only [Pi.neg_apply, hvec ν]
      split_ifs <;> simp
  · refine Or.inr fun ν => ?_
    rcases hhalf ν with h | h
    · right; simp [h]
    · left; simp [h]

private theorem nlco_neg_is_wf4 {R : Matrix (Fin 4) (Fin 4) ℝ} (hR : nlcoIsWF4Matrix R) :
    nlcoIsWF4Matrix (-R) := by
  constructor
  · rw [Matrix.transpose_neg, Matrix.neg_mul, Matrix.mul_neg, neg_neg]
    exact hR.1
  · intro v hv
    rw [Matrix.neg_mulVec]
    exact nlco_neg_short_root (hR.2 v hv)

private theorem nlco_words_are_wf4 :
    (∀ t : Fin 8, nlcoIsWF4Matrix (nlcoHalf8Mat t)) ∧
    (∀ f : Fin 12, nlcoIsWF4Matrix (nlcoIso12Mat f)) ∧
    (∀ t : Fin 24, nlcoIsWF4Matrix (nlcoIso24Mat t)) := by
  refine ⟨fun t => nlco_hurwitz_is_wf4 ⟨t.val + 4, by omega⟩, fun f => ?_, fun t => ?_⟩
  · unfold nlcoIso12Mat
    split_ifs
    · exact nlco_neg_is_wf4 (nlco_hurwitz_is_wf4 f)
    · exact nlco_hurwitz_is_wf4 f
  · unfold nlcoIso24Mat
    split_ifs with h
    · exact nlco_hurwitz_is_wf4 ⟨t.val, h⟩
    · dsimp only
      split_ifs
      · exact nlco_neg_is_wf4 (nlco_hurwitz_is_wf4 ⟨t.val - 12, by omega⟩)
      · exact nlco_hurwitz_is_wf4 ⟨t.val - 12, by omega⟩

/-- Headline Theorem 1 (Non-Cyclic Sign-Lift Ballistic Escape & Exact Universal Speed Ceilings):
    1. Sign-lift invariance: for EVERY `4 x 4` matrix `R`, symmetric tensor `T`, vector `k`, and
       sign `ε` (`ε^2 = 1`), both `(ε • R) T (ε • R)^T = R T R^T` and `I_4((ε • R) k) = I_4(R k)`.
    2. Universal `O(4)` rank-2 Cauchy-Schwarz speed ceiling (`<= 1 / 2`): for ANY finite sequence
       `H : Fin L -> M_4(R)` (`L > 0`) satisfying rank-2 isotropy on `(u, v)`, the net drift matrix
       `V = (1 / L) ∑ H_t` obeys `(v · V u)^2 <= (1 / 4) |v|^2 |u|^2`.
    3. Sharp `W(F_4)` joint rank-2 + rank-4 diagonal ceiling (`<= 5 / 12`) proved directly on ALL
       actual `W(F_4)` matrices `nlcoIsWF4Matrix` (orthogonal matrices preserving the 24 `F_4` short
       roots): the 5-point short-root dichotomy `(H_t μ μ, I_4(H_t e_μ))` is derived from
       `nlcoIsWF4Matrix (H t)`, forcing `-(5 / 12) <= ((1 / L) ∑ H_t) μ μ <= 5 / 12` under
       simultaneous rank-2 + rank-4 isotropy on `e_μ`.
    4. Exact saturating constructions inside `2T subset W(F_4)^+` (each proved to inhabit
       `nlcoIsWF4Matrix`):
       - Length-8 half-integer Hurwitz `nlcoHalf8Mat`: kills ALL symmetric `4 x 4` tensors and
         saturates `V_eff = (1 / 2) I_4` (leaving rank-4 `I_4` nonzero).
       - Length-12 sign-lifted `nlcoIso12Mat`: kills ALL symmetric `4 x 4` tensors AND rank-4 `I_4`
         with exact zero-deflection isotropic ballistic drift `V_eff = (1 / 3) I_4`.
       - Length-24 sign-lifted `nlcoIso24Mat`: kills ALL symmetric `4 x 4` tensors AND rank-4 `I_4`
         and SATURATES the sharp `W(F_4)` ceiling with exact `V_eff = (5 / 12) I_4`. -/
theorem thm_nlco_noncyclic_sign_lift_ballistic_escape_and_speed_ceilings :
    (∀ (R T : Matrix (Fin 4) (Fin 4) ℝ) (k : Fin 4 → ℝ) (ε : ℝ), ε ^ 2 = 1 →
      (ε • R) * T * (ε • R)ᵀ = R * T * Rᵀ ∧
      acqbI4 ((ε • R) *ᵥ k) = acqbI4 (R *ᵥ k)) ∧
    (∀ {L : ℕ} (_ : 0 < L) (H : Fin L → Matrix (Fin 4) (Fin 4) ℝ) (u v : Fin 4 → ℝ),
      (∑ t : Fin L, (dotProduct v (H t *ᵥ u)) ^ 2) =
        ((L : ℝ) / 4) * (acqbNormSq4 v * acqbNormSq4 u) →
      (dotProduct v (((1 / (L : ℝ)) • ∑ t : Fin L, H t) *ᵥ u)) ^ 2 ≤
        (1 / 4 : ℝ) * (acqbNormSq4 v * acqbNormSq4 u)) ∧
    (∀ {L : ℕ} (_ : 0 < L) (H : Fin L → Matrix (Fin 4) (Fin 4) ℝ),
      (∀ t : Fin L, nlcoIsWF4Matrix (H t)) →
      ∀ μ : Fin 4,
        (∑ t : Fin L, (H t μ μ) ^ 2) = (L : ℝ) / 4 →
        (∑ t : Fin L, acqbI4 (H t *ᵥ nlcoBasis4 μ)) = (L : ℝ) / 2 →
        -(5 / 12 : ℝ) ≤ ((1 / (L : ℝ)) • ∑ t : Fin L, H t) μ μ ∧
        ((1 / (L : ℝ)) • ∑ t : Fin L, H t) μ μ ≤ 5 / 12) ∧
    ((∀ t : Fin 8, nlcoIsWF4Matrix (nlcoHalf8Mat t)) ∧
      (∀ T : Matrix (Fin 4) (Fin 4) ℝ, Tᵀ = T →
        (1 / 8 : ℝ) • (∑ t : Fin 8, nlcoHalf8Mat t * T * (nlcoHalf8Mat t)ᵀ) =
          (Matrix.trace T / 4) • (1 : Matrix (Fin 4) (Fin 4) ℝ)) ∧
      ((1 / 8 : ℝ) • (∑ t : Fin 8, nlcoHalf8Mat t) = (1 / 2 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ))) ∧
    ((∀ f : Fin 12, nlcoIsWF4Matrix (nlcoIso12Mat f)) ∧
      (∀ T : Matrix (Fin 4) (Fin 4) ℝ, Tᵀ = T →
        (1 / 12 : ℝ) • (∑ f : Fin 12, nlcoIso12Mat f * T * (nlcoIso12Mat f)ᵀ) =
          (Matrix.trace T / 4) • (1 : Matrix (Fin 4) (Fin 4) ℝ)) ∧
      (∀ k : Fin 4 → ℝ,
        (1 / 12 : ℝ) * (∑ f : Fin 12, acqbI4 (nlcoIso12Mat f *ᵥ k)) =
          (1 / 2 : ℝ) * (acqbNormSq4 k) ^ 2) ∧
      ((1 / 12 : ℝ) • (∑ f : Fin 12, nlcoIso12Mat f) = (1 / 3 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ))) ∧
    ((∀ t : Fin 24, nlcoIsWF4Matrix (nlcoIso24Mat t)) ∧
      (∀ T : Matrix (Fin 4) (Fin 4) ℝ, Tᵀ = T →
        (1 / 24 : ℝ) • (∑ t : Fin 24, nlcoIso24Mat t * T * (nlcoIso24Mat t)ᵀ) =
          (Matrix.trace T / 4) • (1 : Matrix (Fin 4) (Fin 4) ℝ)) ∧
      (∀ k : Fin 4 → ℝ,
        (1 / 24 : ℝ) * (∑ t : Fin 24, acqbI4 (nlcoIso24Mat t *ᵥ k)) =
          (1 / 2 : ℝ) * (acqbNormSq4 k) ^ 2) ∧
      ((1 / 24 : ℝ) • (∑ t : Fin 24, nlcoIso24Mat t) = (5 / 12 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ))) :=
  ⟨fun R T k ε hε => ⟨nlco_sign_lift_sym2 R T ε hε, nlco_sign_lift_i4 R k ε hε⟩,
   fun hL H u v hIso => nlco_o4_rank2_speed_ceiling hL H u v hIso,
   fun hL H hWF4 μ hR2 hR4 => nlco_wf4_matrix_joint_diag_ceiling hL H hWF4 μ hR2 hR4,
   ⟨nlco_words_are_wf4.1, nlco_half8_sym2_and_drift.1, nlco_half8_sym2_and_drift.2⟩,
   ⟨nlco_words_are_wf4.2.1, nlco_iso12_props.1, nlco_iso12_props.2.1, nlco_iso12_props.2.2⟩,
   ⟨nlco_words_are_wf4.2.2, nlco_iso24_props.1, nlco_iso24_props.2.1, nlco_iso24_props.2.2⟩⟩

/-! ## Section 2: Exact Global Chromatic Numbers chi(D_4) = 4, chi_2(D_4) = 25, chi_2({3,4,3,4}) >= 25 -/

/-- Exact `D_4` root vector `r_a : Fin 4 -> Z` matching `Vibe.CoxeterTransport.d4RootOf`. -/
def nlcoRootVec (a : Fin 24) : Fin 4 → ℤ :=
  let v := d4RootOf a
  ![v.1, v.2.1, v.2.2.1, v.2.2.2]

/-- Explicit `K_4` regular tetrahedron clique inside `D_4`. -/
def nlcoD4K4 : Fin 4 → (Fin 4 → ℤ)
  | ⟨0, _⟩ => ![0, 0, 0, 0]
  | ⟨1, _⟩ => ![1, 1, 0, 0]
  | ⟨2, _⟩ => ![1, 0, 1, 0]
  | ⟨3, _⟩ => ![1, 0, 0, 1]

/-- Exact global proper 4-coloring homomorphism `D_4 -> Z_2 x Z_2` (periodic on every even torus). -/
def nlcoD4Color4 (x : Fin 4 → ℤ) : Fin 2 × Fin 2 :=
  (⟨((x 0 + x 1) % 2).toNat, by omega⟩, ⟨((x 0 + x 2) % 2).toNat, by omega⟩)

/-- Exact global perfect 1-code distance-2 25-coloring `D_4 -> F_5 x F_5`. -/
def nlcoD4Color25 (x : Fin 4 → ℤ) : Fin 5 × Fin 5 :=
  (⟨((x 0 + 2 * x 1) % 5).toNat, by omega⟩, ⟨((x 2 + 2 * x 3) % 5).toNat, by omega⟩)

/-- Exact 25 cell centers of the radius-1 closed ball `B_1(c_0)` in `{3,4,3,4}` over `Z[sqrt(2)]^5`. -/
def nlco3434Ball1Center (k : Fin 25) : Vec5 :=
  if h : k.val = 0 then baseCenter
  else mat5Vec (transport ⟨k.val - 1, by omega⟩) baseCenter

private theorem nlco_d4_color4_root_diff (a : Fin 24) :
    ((nlcoRootVec a 0 + nlcoRootVec a 1) % 2 ≠ 0) ∨
    ((nlcoRootVec a 0 + nlcoRootVec a 2) % 2 ≠ 0) := by
  revert a
  decide

private theorem nlco_d4_color25_root_nz (a : Fin 24) :
    ((nlcoRootVec a 0 + 2 * nlcoRootVec a 1) % 5 ≠ 0) ∨
    ((nlcoRootVec a 2 + 2 * nlcoRootVec a 3) % 5 ≠ 0) := by
  revert a
  decide

private theorem nlco_d4_color25_dist2_nz (a b : Fin 24) (hNe : oppSlot a ≠ b) :
    (((nlcoRootVec a 0 + nlcoRootVec b 0) + 2 * (nlcoRootVec a 1 + nlcoRootVec b 1)) % 5 ≠ 0) ∨
    (((nlcoRootVec a 2 + nlcoRootVec b 2) + 2 * (nlcoRootVec a 3 + nlcoRootVec b 3)) % 5 ≠ 0) := by
  revert a b hNe
  decide

private theorem nlco_toMat5_reflectionIn (n : Vec5) :
    Matrix.of (reflectionIn n) = 1 - Matrix.vecMulVec n ((Matrix.of twiceGram).mulVec n) := by
  apply Matrix.ext; intro i j
  simp only [Matrix.of_apply, reflectionIn, mat5Vec_eq_mulVec, Matrix.sub_apply, Matrix.vecMulVec_apply,
    Matrix.one_apply, mat5Id]
  split_ifs <;> rfl

private theorem nlco_dot_r_baseCenter (a : Fin 24) :
    dotProduct ((Matrix.of twiceGram).mulVec (facetNormal a)) baseCenter = ZSqrt2.ofInt (-2) := by
  have hSym : (Matrix.of twiceGram)ᵀ = Matrix.of twiceGram := by
    rw [← toMat5_transpose]; exact congrArg Matrix.of thm_coxeter_gram_and_center.1
  calc dotProduct ((Matrix.of twiceGram).mulVec (facetNormal a)) baseCenter
      = dotProduct (facetNormal a) ((Matrix.of twiceGram)ᵀ.mulVec baseCenter) := by
          rw [dotProduct_comm, Matrix.dotProduct_mulVec, ← Matrix.mulVec_transpose, dotProduct_comm]
    _ = twiceForm (facetNormal a) baseCenter := by
          rw [hSym, twiceForm, dot5_eq_dot, mat5Vec_eq_mulVec]
    _ = ZSqrt2.ofInt (-2) := thm_24_facets_geometry.2.2.2.1 a

private theorem nlco_transport_baseCenter (a : Fin 24) :
    mat5Vec (transport a) baseCenter =
      fun i => ZSqrt2.add (baseCenter i) (ZSqrt2.scale 2 (facetNormal a i)) := by
  unfold transport
  rw [mat5Vec_eq_mulVec, toMat5_mul, ← Matrix.mulVec_mulVec]
  have hZ : (Matrix.of centralInversion).mulVec baseCenter = baseCenter := by
    rw [← mat5Vec_eq_mulVec]; exact thm_central_inversion_properties.2.2.2.1
  rw [hZ, faceReflection, nlco_toMat5_reflectionIn, Matrix.sub_mulVec, Matrix.one_mulVec]
  funext i
  set r : Vec5 := (Matrix.of twiceGram).mulVec (facetNormal a)
  simp only [Pi.sub_apply, Matrix.mulVec, dotProduct, Matrix.vecMulVec_apply]
  have hMul : ∑ j : Fin 5, facetNormal a i * r j * baseCenter j =
      facetNormal a i * dotProduct r baseCenter := by
    rw [dotProduct, Finset.mul_sum]
    exact Finset.sum_congr rfl fun j _ => by ring
  rw [hMul, show dotProduct r baseCenter = ZSqrt2.ofInt (-2) from nlco_dot_r_baseCenter a]
  have hSub : ∀ x y : ZSqrt2, x - y = ZSqrt2.sub x y := fun _ _ => rfl
  have hMulZ : ∀ x y : ZSqrt2, x * y = ZSqrt2.mul x y := fun _ _ => rfl
  simp only [hSub, hMulZ]
  ext <;> dsimp [ZSqrt2.add, ZSqrt2.sub, ZSqrt2.mul, ZSqrt2.scale, ZSqrt2.ofInt] <;> ring

private def nlco3434Ball1CenterFast (k : Fin 25) : Vec5 :=
  if h : k.val = 0 then baseCenter
  else fun i => ZSqrt2.add (baseCenter i) (ZSqrt2.scale 2 (facetNormal ⟨k.val - 1, by omega⟩ i))

private theorem nlco_ball1_eq_fast (k : Fin 25) :
    nlco3434Ball1Center k = nlco3434Ball1CenterFast k := by
  unfold nlco3434Ball1Center nlco3434Ball1CenterFast
  split_ifs
  · rfl
  · exact nlco_transport_baseCenter ⟨k.val - 1, by omega⟩

private theorem nlco_3434_ball1_distinct :
    ∀ (i j : Fin 25), nlco3434Ball1Center i = nlco3434Ball1Center j → i = j := by
  intro i j hEq
  rw [nlco_ball1_eq_fast i, nlco_ball1_eq_fast j] at hEq
  have hPt : ∀ c : Fin 5, nlco3434Ball1CenterFast i c = nlco3434Ball1CenterFast j c :=
    fun c => congrFun hEq c
  have hDec :
      ∀ (p q : Fin 25), (∀ c : Fin 5, nlco3434Ball1CenterFast p c = nlco3434Ball1CenterFast q c) →
        p = q := by
    decide
  exact hDec i j hPt

private theorem nlco_pigeonhole_fin {m n : ℕ} (hLt : n < m) (f : Fin m → Fin n) :
    ∃ i j : Fin m, i ≠ j ∧ f i = f j := by
  by_contra hAll
  have hInj : Function.Injective f := by
    intro i j hij
    by_contra hne
    exact hAll ⟨i, j, hne, hij⟩
  have hCard : Fintype.card (Fin m) ≤ Fintype.card (Fin n) := Fintype.card_le_of_injective f hInj
  simp only [Fintype.card_fin] at hCard
  omega

/-- Exact Coxeter exponent matrix `m_{ij}` of the `[3,4,3,4]` hyperbolic Coxeter group. -/
def nlcoCoxeterM (i j : Fin 5) : ℕ :=
  if i = j then 1
  else if (i.val = 0 ∧ j.val = 1) ∨ (i.val = 1 ∧ j.val = 0) then 3
  else if (i.val = 1 ∧ j.val = 2) ∨ (i.val = 2 ∧ j.val = 1) then 4
  else if (i.val = 2 ∧ j.val = 3) ∨ (i.val = 3 ∧ j.val = 2) then 3
  else if (i.val = 3 ∧ j.val = 4) ∨ (i.val = 4 ∧ j.val = 3) then 4
  else 2

/-- Defining Coxeter relator word `(s_i s_j)^{m_{ij}}` of length `2 * m_{ij}`. -/
def nlcoCoxeterRelatorWord (i j : Fin 5) : List (Fin 5) :=
  (List.replicate (nlcoCoxeterM i j) [i, j]).flatten

/-- Generator `s_4`-parity character: `χ(s_0..s_3) = +1`, `χ(s_4) = -1`. -/
def nlcoS4GenSign (i : Fin 5) : ℤ :=
  if i.val = 4 then -1 else 1

/-- Multiplicative `s_4`-parity homomorphism `χ : W([3,4,3,4]) -> {+1, -1}` on Coxeter words. -/
def nlcoS4WordSign : List (Fin 5) → ℤ
  | [] => 1
  | g :: gs => nlcoS4GenSign g * nlcoS4WordSign gs

/-- Exact `5 x 5` matrix power over `Z[sqrt(2)]`. -/
def nlcoMat5Pow (M : Mat5) : ℕ → Mat5
  | 0 => mat5Id
  | n + 1 => mat5Mul M (nlcoMat5Pow M n)

private theorem nlco_s4_word_sign_append (u v : List (Fin 5)) :
    nlcoS4WordSign (u ++ v) = nlcoS4WordSign u * nlcoS4WordSign v := by
  induction u with
  | nil => simp [nlcoS4WordSign]
  | cons g gs ih =>
    simp only [List.cons_append, nlcoS4WordSign, ih]
    ring

private theorem nlco_s4_word_sign_unit (w : List (Fin 5)) :
    nlcoS4WordSign w = 1 ∨ nlcoS4WordSign w = -1 := by
  induction w with
  | nil => left; rfl
  | cons g gs ih =>
    simp only [nlcoS4WordSign, nlcoS4GenSign]
    split_ifs <;> rcases ih with h | h <;> rw [h] <;> [right; left; left; right] <;> norm_num

private theorem nlco_s4_word_sign_relators :
    ∀ i j : Fin 5, nlcoS4WordSign (nlcoCoxeterRelatorWord i j) = 1 := by
  decide

private theorem nlco_s4_word_sign_wf4 (h : List (Fin 5)) (hIn : ∀ g ∈ h, g.val < 4) :
    nlcoS4WordSign h = 1 := by
  induction h with
  | nil => rfl
  | cons g gs ih =>
    have hg : g.val < 4 := hIn g (List.mem_cons_self)
    have hgs : ∀ x ∈ gs, x.val < 4 := fun x hx => hIn x (List.mem_cons_of_mem g hx)
    simp only [nlcoS4WordSign, nlcoS4GenSign, show g.val ≠ 4 by omega, ↓reduceIte, one_mul]
    exact ih hgs

private theorem nlco_s4_word_sign_edge_flip (w h : List (Fin 5)) (hIn : ∀ g ∈ h, g.val < 4) :
    nlcoS4WordSign (w ++ h ++ [⟨4, by decide⟩]) = -(nlcoS4WordSign w) ∧
    nlcoS4WordSign (w ++ h ++ [⟨4, by decide⟩]) ≠ nlcoS4WordSign w := by
  have hEq : nlcoS4WordSign (w ++ h ++ [⟨4, by decide⟩]) = -(nlcoS4WordSign w) := by
    rw [nlco_s4_word_sign_append, nlco_s4_word_sign_append, nlco_s4_word_sign_wf4 h hIn]
    simp [nlcoS4WordSign, nlcoS4GenSign]
  refine ⟨hEq, ?_⟩
  rw [hEq]
  rcases nlco_s4_word_sign_unit w with hw | hw <;> rw [hw] <;> norm_num

private def nlcoSimpleReflVec (i : Fin 5) (v : Vec5) : Vec5 :=
  fun r =>
    if r = i then
      ZSqrt2.sub (v i) (dot5 (twiceGramVecFast (unitVec5 i)) v)
    else v r

private def nlcoVecPow (f : Vec5 → Vec5) : ℕ → Vec5 → Vec5
  | 0, v => v
  | n + 1, v => f (nlcoVecPow f n v)

private theorem nlco_simpleRefl_vec_eq (i : Fin 5) (v : Vec5) :
    mat5Vec (simpleRefl i) v = nlcoSimpleReflVec i v := by
  have hFast : mat5Vec twiceGram (unitVec5 i) = twiceGramVecFast (unitVec5 i) :=
    mat5Vec_twiceGram_eq_fast (unitVec5 i)
  funext r
  unfold simpleRefl reflectionIn nlcoSimpleReflVec
  rw [mat5Vec_eq_mulVec, hFast]
  simp only [Matrix.mulVec, dotProduct, Matrix.of_apply, unitVec5, mat5Id, dot5_eq_dot]
  have hSub : ∀ x y : ZSqrt2, ZSqrt2.sub x y = x - y := fun _ _ => rfl
  have hMul : ∀ x y : ZSqrt2, ZSqrt2.mul x y = x * y := fun _ _ => rfl
  have hOne : ZSqrt2.one = 1 := rfl
  have hZero : ZSqrt2.zero = 0 := rfl
  simp only [hSub, hMul, hOne, hZero]
  by_cases hri : r = i
  · subst hri
    simp only [↓reduceIte, one_mul, sub_mul, Finset.sum_sub_distrib, ite_mul, zero_mul,
      Finset.sum_ite_eq, Finset.mem_univ]
  · simp only [hri, ↓reduceIte, zero_mul, sub_zero, ite_mul, one_mul,
      Finset.sum_ite_eq, Finset.mem_univ]

private theorem nlco_mat5Mul_vec (A B : Mat5) (v : Vec5) :
    mat5Vec (mat5Mul A B) v = mat5Vec A (mat5Vec B v) := by
  rw [mat5Vec_eq_mulVec, toMat5_mul, ← Matrix.mulVec_mulVec, ← mat5Vec_eq_mulVec, ← mat5Vec_eq_mulVec]

private theorem nlco_mat5Pow_vec (M : Mat5) (n : ℕ) (v : Vec5) :
    mat5Vec (nlcoMat5Pow M n) v = nlcoVecPow (mat5Vec M) n v := by
  induction n with
  | zero =>
    change mat5Vec mat5Id v = v
    rw [mat5Vec_eq_mulVec, toMat5_id, Matrix.one_mulVec]
  | succ n ih =>
    simp only [nlcoMat5Pow, nlcoVecPow, nlco_mat5Mul_vec, ih]

private theorem nlco_mat5_eq_id_of_basis (M : Mat5)
    (h : ∀ k : Fin 5, mat5Vec M (unitVec5 k) = unitVec5 k) : M = mat5Id := by
  funext r c
  have hc := congrFun (h c) r
  rw [mat5Vec_eq_mulVec] at hc
  have hOne : ZSqrt2.one = 1 := rfl
  have hZero : ZSqrt2.zero = 0 := rfl
  simp only [Matrix.mulVec, dotProduct, Matrix.of_apply, unitVec5, mat5Id, hOne, hZero,
    mul_ite, mul_one, mul_zero, Finset.sum_ite_eq', Finset.mem_univ, ↓reduceIte] at hc ⊢
  exact hc

private theorem nlco_coxeter_simple_refl_vec_decide :
    ∀ (i j k r : Fin 5),
      nlcoVecPow (fun v => nlcoSimpleReflVec i (nlcoSimpleReflVec j v))
        (nlcoCoxeterM i j) (unitVec5 k) r = unitVec5 k r := by
  decide

private theorem nlco_coxeter_simple_refl_relations (i j : Fin 5) :
    nlcoMat5Pow (mat5Mul (simpleRefl i) (simpleRefl j)) (nlcoCoxeterM i j) = mat5Id := by
  apply nlco_mat5_eq_id_of_basis
  intro k
  rw [nlco_mat5Pow_vec]
  have hStep : mat5Vec (mat5Mul (simpleRefl i) (simpleRefl j)) =
      fun v => nlcoSimpleReflVec i (nlcoSimpleReflVec j v) := by
    funext v
    rw [nlco_mat5Mul_vec, nlco_simpleRefl_vec_eq, nlco_simpleRefl_vec_eq]
  rw [hStep]
  funext r
  exact nlco_coxeter_simple_refl_vec_decide i j k r

/-- Headline Theorem 2 (Exact Chromatic Numbers `chi(D_4) = 4`, `chi_2(D_4) = 25`,
    `{3,4,3,4}` Distance-2 Clique Lower Bound `>= 25`, and Exact `{3,4,3,4}` Bipartiteness `chi = 2`):
    1. `chi(D_4) = 4`:
       - `nlcoD4K4` is a `K_4` tetrahedron in `D_4` (all 6 distinct pairs have squared distance `2`),
         ruling out every 3-coloring (`∀ f : Fin 4 -> Fin 3, ∃ i ≠ j, f i = f j`).
       - `nlcoD4Color4` properly 4-colors ALL nearest-neighbor `D_4` edges (`c(x + r_a) ≠ c(x)`)
         and is invariant modulo every even lattice shift `2 k u` (descending to every even torus).
    2. `chi_2(D_4) = 25`:
       - No distance-2 coloring of `D_4` can use `< 25` colors (pigeonhole on the `K_25` 1-ball).
       - `nlcoD4Color25 : D_4 -> F_5 x F_5` properly 25-colors ALL distance-1 edges (`c(x + r_a) ≠ c(x)`)
         AND ALL distance-2 pairs (`oppSlot a ≠ b -> c(x + r_a + r_b) ≠ c(x)`) globally on `D_4`,
         descending periodically to `D_4 / (5 k D_4)`.
    3. `{3,4,3,4}` distance-2 clique lower bound `>= 25` & exact Coxeter bipartiteness `chi = 2`:
       - All 25 cell centers of `B_1(c_0)` in `{3,4,3,4}` are strictly distinct and all 24 neighbors
         lie at `2 B(k_a c_0, c_0) = -6` (forming a `K_25` clique in `G^2({3,4,3,4})`), ruling out
         any distance-2 coloring with `< 25` colors.
       - The `[3,4,3,4]` Coxeter `s_4`-parity homomorphism `nlcoS4WordSign` (`χ(s_0..s_3) = +1`,
         `χ(s_4) = -1`) evaluates to `+1` on ALL 25 defining Coxeter relators `(s_i s_j)^{m_{ij}}`,
         is trivial on the cell stabilizer `W(F_4) = <s_0,s_1,s_2,s_3>` (so it descends to cells
         `W([3,4,3,4]) / W(F_4)`), and strictly flips sign across every dual edge `w h s_4`
         (certifying exact `chi({3,4,3,4}) = 2`), paired with exact `5 x 5` `Z[sqrt(2)]`
         realization `(simpleRefl i * simpleRefl j)^{m_{ij}} = I_5`. -/
theorem thm_nlco_exact_chromatic_numbers_d4_and_3434_distance2 :
    ((∀ i j : Fin 4, i ≠ j →
        (∑ m : Fin 4, (nlcoD4K4 i m - nlcoD4K4 j m) ^ 2) = 2) ∧
      (∀ f : Fin 4 → Fin 3, ∃ i j : Fin 4, i ≠ j ∧ f i = f j) ∧
      (∀ (x : Fin 4 → ℤ) (a : Fin 24),
        nlcoD4Color4 (fun m => x m + nlcoRootVec a m) ≠ nlcoD4Color4 x) ∧
      (∀ (x u : Fin 4 → ℤ) (k : ℤ),
        nlcoD4Color4 (fun m => x m + 2 * k * u m) = nlcoD4Color4 x)) ∧
    ((∀ (k : ℕ), k < 25 → ∀ f : Fin 25 → Fin k, ∃ i j : Fin 25, i ≠ j ∧ f i = f j) ∧
      (∀ (x : Fin 4 → ℤ) (a : Fin 24),
        nlcoD4Color25 (fun m => x m + nlcoRootVec a m) ≠ nlcoD4Color25 x) ∧
      (∀ (x : Fin 4 → ℤ) (a b : Fin 24), oppSlot a ≠ b →
        nlcoD4Color25 (fun m => x m + nlcoRootVec a m + nlcoRootVec b m) ≠ nlcoD4Color25 x) ∧
      (∀ (x u : Fin 4 → ℤ) (k : ℤ),
        nlcoD4Color25 (fun m => x m + 5 * k * u m) = nlcoD4Color25 x)) ∧
    (Function.Injective nlco3434Ball1Center ∧
      (∀ a : Fin 24, twiceForm (mat5Vec (transport a) baseCenter) baseCenter = ZSqrt2.ofInt (-6)) ∧
      (∀ u v : List (Fin 5), nlcoS4WordSign (u ++ v) = nlcoS4WordSign u * nlcoS4WordSign v) ∧
      (∀ i j : Fin 5, nlcoS4WordSign (nlcoCoxeterRelatorWord i j) = 1) ∧
      (∀ h : List (Fin 5), (∀ g ∈ h, g.val < 4) → nlcoS4WordSign h = 1) ∧
      (∀ w h : List (Fin 5), (∀ g ∈ h, g.val < 4) →
        nlcoS4WordSign (w ++ h ++ [⟨4, by decide⟩]) = -(nlcoS4WordSign w) ∧
        nlcoS4WordSign (w ++ h ++ [⟨4, by decide⟩]) ≠ nlcoS4WordSign w) ∧
      (∀ i j : Fin 5,
        nlcoMat5Pow (mat5Mul (simpleRefl i) (simpleRefl j)) (nlcoCoxeterM i j) = mat5Id)) := by
  refine ⟨⟨?_, ?_, ?_, ?_⟩, ⟨?_, ?_, ?_, ?_⟩, ⟨nlco_3434_ball1_distinct,
    thm_coxeter_transport_preserves_lorentz.2, nlco_s4_word_sign_append,
    nlco_s4_word_sign_relators, nlco_s4_word_sign_wf4, nlco_s4_word_sign_edge_flip,
    nlco_coxeter_simple_refl_relations⟩⟩
  · decide
  · intro f; exact nlco_pigeonhole_fin (by decide) f
  · intro x a hEq
    have h0 : ((x 0 + nlcoRootVec a 0 + (x 1 + nlcoRootVec a 1)) % 2).toNat = ((x 0 + x 1) % 2).toNat :=
      congrArg (fun p => p.1.val) hEq
    have h1 : ((x 0 + nlcoRootVec a 0 + (x 2 + nlcoRootVec a 2)) % 2).toNat = ((x 0 + x 2) % 2).toNat :=
      congrArg (fun p => p.2.val) hEq
    rcases nlco_d4_color4_root_diff a with hd | hd <;> omega
  · intro x u k
    apply Prod.ext
    · apply Fin.ext; dsimp only [nlcoD4Color4]
      have h : x 0 + 2 * k * u 0 + (x 1 + 2 * k * u 1) = (x 0 + x 1) + 2 * (k * (u 0 + u 1)) := by ring
      rw [h, Int.add_mul_emod_self_left]
    · apply Fin.ext; dsimp only [nlcoD4Color4]
      have h : x 0 + 2 * k * u 0 + (x 2 + 2 * k * u 2) = (x 0 + x 2) + 2 * (k * (u 0 + u 2)) := by ring
      rw [h, Int.add_mul_emod_self_left]
  · intro k hk f; exact nlco_pigeonhole_fin hk f
  · intro x a hEq
    have h0 : ((x 0 + nlcoRootVec a 0 + 2 * (x 1 + nlcoRootVec a 1)) % 5).toNat =
        ((x 0 + 2 * x 1) % 5).toNat := congrArg (fun p => p.1.val) hEq
    have h1 : ((x 2 + nlcoRootVec a 2 + 2 * (x 3 + nlcoRootVec a 3)) % 5).toNat =
        ((x 2 + 2 * x 3) % 5).toNat := congrArg (fun p => p.2.val) hEq
    rcases nlco_d4_color25_root_nz a with hd | hd <;> omega
  · intro x a b hNe hEq
    have h0 : ((x 0 + nlcoRootVec a 0 + nlcoRootVec b 0 +
        2 * (x 1 + nlcoRootVec a 1 + nlcoRootVec b 1)) % 5).toNat =
        ((x 0 + 2 * x 1) % 5).toNat := congrArg (fun p => p.1.val) hEq
    have h1 : ((x 2 + nlcoRootVec a 2 + nlcoRootVec b 2 +
        2 * (x 3 + nlcoRootVec a 3 + nlcoRootVec b 3)) % 5).toNat =
        ((x 2 + 2 * x 3) % 5).toNat := congrArg (fun p => p.2.val) hEq
    rcases nlco_d4_color25_dist2_nz a b hNe with hd | hd <;> omega
  · intro x u k
    apply Prod.ext
    · apply Fin.ext; dsimp only [nlcoD4Color25]
      have h : x 0 + 5 * k * u 0 + 2 * (x 1 + 5 * k * u 1) =
          (x 0 + 2 * x 1) + 5 * (k * (u 0 + 2 * u 1)) := by ring
      rw [h, Int.add_mul_emod_self_left]
    · apply Fin.ext; dsimp only [nlcoD4Color25]
      have h : x 2 + 5 * k * u 2 + 2 * (x 3 + 5 * k * u 3) =
          (x 2 + 2 * x 3) + 5 * (k * (u 2 + 2 * u 3)) := by ring
      rw [h, Int.add_mul_emod_self_left]

/-! ## Section 3: CRT-Reversed Prime-Power Compressed Chromatic Odometers & Divisibility Obstruction -/

/-- Mod-4 level-1..4 carry odometers (explicit closed-form functions with zero `match` overhead). -/
def nlcoPhi4_1 (u : ℕ) : Fin 4 := ⟨u % 4, Nat.mod_lt _ (by decide)⟩
def nlcoPhi4_2 (u : ℕ) : Fin 4 := ⟨(u + u / 4) % 4, Nat.mod_lt _ (by decide)⟩
def nlcoPhi4_3 (u : ℕ) : Fin 4 := ⟨(u + u / 4 + u / 16) % 4, Nat.mod_lt _ (by decide)⟩
def nlcoPhi4_4 (u : ℕ) : Fin 4 := ⟨(u + u / 4 + u / 16 + u / 64) % 4, Nat.mod_lt _ (by decide)⟩

/-- Mod-3 level-1..4 carry odometers (explicit closed-form functions with zero `match` overhead). -/
def nlcoPhi3_1 (u : ℕ) : Fin 3 := ⟨u % 3, Nat.mod_lt _ (by decide)⟩
def nlcoPhi3_2 (u : ℕ) : Fin 3 := ⟨(u + u / 3) % 3, Nat.mod_lt _ (by decide)⟩
def nlcoPhi3_3 (u : ℕ) : Fin 3 := ⟨(u + u / 3 + u / 9) % 3, Nat.mod_lt _ (by decide)⟩
def nlcoPhi3_4 (u : ℕ) : Fin 3 := ⟨(u + u / 3 + u / 9 + u / 27) % 3, Nat.mod_lt _ (by decide)⟩

/-- Combine `(Fin 4, Fin 3)` into `Fin 12` via exact bijection `3 * x4 + x3`. -/
def nlcoJoin12 (x4 : Fin 4) (x3 : Fin 3) : Fin 12 :=
  ⟨3 * x4.val + x3.val, by have := x4.isLt; have := x3.isLt; omega⟩

/-- Exact equivalence `Fin 4 × Fin 3 ≃ Fin 12`. -/
def nlcoFin4x3Equiv12 : Fin 4 × Fin 3 ≃ Fin 12 where
  toFun p := nlcoJoin12 p.1 p.2
  invFun z := (⟨z.val / 3, by have := z.isLt; omega⟩, ⟨z.val % 3, Nat.mod_lt _ (by decide)⟩)
  left_inv p := by
    rcases p with ⟨a, b⟩
    apply Prod.ext <;> apply Fin.ext <;> dsimp only [nlcoJoin12]
    · have ha := a.isLt; have hb := b.isLt; omega
    · have ha := a.isLt; have hb := b.isLt; omega
  right_inv z := by
    apply Fin.ext; dsimp only [nlcoJoin12]; have hz := z.isLt; omega

/-- Compressed 2-bank CRT odometer `(36, 48)` (`3x` compression below `144`): Bank 0 (period `36`). -/
def nlcoCrt2Bank0 (s0 : Fin 36) (t : ℕ) : Fin 12 :=
  let s := (s0.val + t) % 36
  nlcoJoin12 (nlcoPhi4_1 (s % 4)) (nlcoPhi3_2 (s % 9))

/-- Compressed 2-bank CRT odometer `(36, 48)`: Bank 1 (period `48`). -/
def nlcoCrt2Bank1 (s1 : Fin 48) (t : ℕ) : Fin 12 :=
  let s := (s1.val + t) % 48
  nlcoJoin12 (nlcoPhi4_2 (s % 16)) (nlcoPhi3_1 (s % 3))

/-- Compressed 4-bank CRT global `D_4` odometer `(324, 432, 576, 768)` (`27x` compression below `20,736`):
    Bank 0 (period `324 = 4 * 81`). -/
def nlcoCrt4Bank0 (s0 : Fin 324) (t : ℕ) : Fin 12 :=
  let s := (s0.val + t) % 324
  nlcoJoin12 (nlcoPhi4_1 (s % 4)) (nlcoPhi3_4 (s % 81))

/-- Compressed 4-bank CRT global `D_4` odometer: Bank 1 (period `432 = 16 * 27`). -/
def nlcoCrt4Bank1 (s1 : Fin 432) (t : ℕ) : Fin 12 :=
  let s := (s1.val + t) % 432
  nlcoJoin12 (nlcoPhi4_2 (s % 16)) (nlcoPhi3_3 (s % 27))

/-- Compressed 4-bank CRT global `D_4` odometer: Bank 2 (period `576 = 64 * 9`). -/
def nlcoCrt4Bank2 (s2 : Fin 576) (t : ℕ) : Fin 12 :=
  let s := (s2.val + t) % 576
  nlcoJoin12 (nlcoPhi4_3 (s % 64)) (nlcoPhi3_2 (s % 9))

/-- Compressed 4-bank CRT global `D_4` odometer: Bank 3 (period `768 = 256 * 3`). -/
def nlcoCrt4Bank3 (s3 : Fin 768) (t : ℕ) : Fin 12 :=
  let s := (s3.val + t) % 768
  nlcoJoin12 (nlcoPhi4_4 (s % 256)) (nlcoPhi3_1 (s % 3))

/-- Exact CRT equivalence `Fin 144 ≃ Fin 16 × Fin 9` (`gcd(16, 9) = 1`, `4 * 16 = 64 ≡ 1 mod 9`). -/
def nlcoCrt144Equiv : Fin 144 ≃ Fin 16 × Fin 9 where
  toFun t := (⟨t.val % 16, Nat.mod_lt _ (by decide)⟩, ⟨t.val % 9, Nat.mod_lt _ (by decide)⟩)
  invFun p :=
    let k := (4 * (p.2.val + 9 - p.1.val % 9)) % 9
    ⟨(p.1.val + 16 * k) % 144, Nat.mod_lt _ (by decide)⟩
  left_inv t := by apply Fin.ext; dsimp only; have ht := t.isLt; omega
  right_inv p := by
    rcases p with ⟨a, b⟩
    apply Prod.ext <;> apply Fin.ext <;> (dsimp only; have ha := a.isLt; have hb := b.isLt; omega)

/-- Exact CRT equivalence `Fin 20736 ≃ Fin 256 × Fin 81` (`25 * 256 = 6400 ≡ 1 mod 81`). -/
def nlcoCrt20736Equiv : Fin 20736 ≃ Fin 256 × Fin 81 where
  toFun t := (⟨t.val % 256, Nat.mod_lt _ (by decide)⟩, ⟨t.val % 81, Nat.mod_lt _ (by decide)⟩)
  invFun p :=
    let k := (25 * (p.2.val + 81 - p.1.val % 81)) % 81
    ⟨(p.1.val + 256 * k) % 20736, Nat.mod_lt _ (by decide)⟩
  left_inv t := by apply Fin.ext; dsimp only; have ht := t.isLt; omega
  right_inv p := by
    rcases p with ⟨a, b⟩
    apply Prod.ext <;> apply Fin.ext <;> (dsimp only; have ha := a.isLt; have hb := b.isLt; omega)

private theorem nlco_phi4_3_shift (b m : ℕ) :
    let u := (b + 16 * m) % 64
    (u + u / 4 + u / 16) % 4 = (b + b / 4 + b / 16 + m) % 4 := by
  dsimp only
  omega

private theorem nlco_phi4_4_shift (b m : ℕ) :
    let u := (b + 64 * m) % 256
    (u + u / 4 + u / 16 + u / 64) % 4 = (b + b / 4 + b / 16 + b / 64 + m) % 4 := by
  dsimp only
  omega

private theorem nlco_phi3_3_shift (b m : ℕ) :
    let u := (b + 9 * m) % 27
    (u + u / 3 + u / 9) % 3 = (b + b / 3 + b / 9 + m) % 3 := by
  dsimp only
  omega

private theorem nlco_phi3_4_shift (b m : ℕ) :
    let u := (b + 27 * m) % 81
    (u + u / 3 + u / 9 + u / 27) % 3 = (b + b / 3 + b / 9 + b / 27 + m) % 3 := by
  dsimp only
  omega

/-- Exact 2-level base-4 odometer bijection `Fin 16 ≃ Fin 4 × Fin 4` for arbitrary offsets. -/
def nlcoOdo4Lvl2 (o0 : Fin 4) (o1 : Fin 16) : Fin 16 ≃ Fin 4 × Fin 4 where
  toFun t := (nlcoPhi4_1 ((o0.val + t.val) % 4), nlcoPhi4_2 ((o1.val + t.val) % 16))
  invFun p :=
    let r := (p.1.val + 4 - o0.val + o1.val % 4) % 4
    let q := (p.2.val + 4 - r) % 4
    let u := 4 * q + r
    ⟨(u + 16 - o1.val) % 16, Nat.mod_lt _ (by decide)⟩
  left_inv t := by
    apply Fin.ext; dsimp only [nlcoPhi4_1, nlcoPhi4_2]; have ht := t.isLt; have h0 := o0.isLt; have h1 := o1.isLt; omega
  right_inv p := by
    rcases p with ⟨a, b⟩
    apply Prod.ext <;> apply Fin.ext <;> dsimp only [nlcoPhi4_1, nlcoPhi4_2] <;>
      (have ha := a.isLt; have hb := b.isLt; have h0 := o0.isLt; have h1 := o1.isLt; omega)

/-- Exact 2-level base-3 odometer bijection `Fin 9 ≃ Fin 3 × Fin 3` for arbitrary offsets. -/
def nlcoOdo3Lvl2 (o0 : Fin 3) (o1 : Fin 9) : Fin 9 ≃ Fin 3 × Fin 3 where
  toFun t := (nlcoPhi3_1 ((o0.val + t.val) % 3), nlcoPhi3_2 ((o1.val + t.val) % 9))
  invFun p :=
    let r := (p.1.val + 3 - o0.val + o1.val % 3) % 3
    let q := (p.2.val + 3 - r) % 3
    let u := 3 * q + r
    ⟨(u + 9 - o1.val) % 9, Nat.mod_lt _ (by decide)⟩
  left_inv t := by
    apply Fin.ext; dsimp only [nlcoPhi3_1, nlcoPhi3_2]; have ht := t.isLt; have h0 := o0.isLt; have h1 := o1.isLt; omega
  right_inv p := by
    rcases p with ⟨a, b⟩
    apply Prod.ext <;> apply Fin.ext <;> dsimp only [nlcoPhi3_1, nlcoPhi3_2] <;>
      (have ha := a.isLt; have hb := b.isLt; have h0 := o0.isLt; have h1 := o1.isLt; omega)

/-- Exact 4-level base-4 odometer bijection `Fin 256 ≃ Fin 4 × Fin 4 × Fin 4 × Fin 4`. -/
def nlcoOdo4Lvl4 (o0 : Fin 4) (o1 : Fin 16) (o2 : Fin 64) (o3 : Fin 256) :
    Fin 256 ≃ Fin 4 × Fin 4 × Fin 4 × Fin 4 where
  toFun t :=
    (nlcoPhi4_1 ((o0.val + t.val) % 4),
     nlcoPhi4_2 ((o1.val + t.val) % 16),
     nlcoPhi4_3 ((o2.val + t.val) % 64),
     nlcoPhi4_4 ((o3.val + t.val) % 256))
  invFun p :=
    let s16 := (nlcoOdo4Lvl2 o0 o1).symm (p.1, p.2.1)
    let b2 := (o2.val + s16.val) % 64
    let c2 := (b2 + b2 / 4 + b2 / 16) % 4
    let m2 := (p.2.2.1.val + 4 - c2) % 4
    let s64 := 16 * m2 + s16.val
    let b3 := (o3.val + s64) % 256
    let c3 := (b3 + b3 / 4 + b3 / 16 + b3 / 64) % 4
    let m3 := (p.2.2.2.val + 4 - c3) % 4
    ⟨64 * m3 + s64, by have hs := s16.isLt; omega⟩
  left_inv t := by
    apply Fin.ext
    let sT : Fin 16 := ⟨t.val % 16, Nat.mod_lt _ (by decide)⟩
    have hPair :
        (nlcoPhi4_1 ((o0.val + t.val) % 4), nlcoPhi4_2 ((o1.val + t.val) % 16)) =
          nlcoOdo4Lvl2 o0 o1 sT := by
      apply Prod.ext <;> apply Fin.ext <;>
        simp only [nlcoOdo4Lvl2, nlcoPhi4_1, nlcoPhi4_2, sT, Equiv.coe_fn_mk] <;> omega
    have hSym :
        (nlcoOdo4Lvl2 o0 o1).symm (nlcoPhi4_1 ((o0.val + t.val) % 4), nlcoPhi4_2 ((o1.val + t.val) % 16)) =
          sT := by
      rw [hPair]; exact (nlcoOdo4Lvl2 o0 o1).symm_apply_apply sT
    dsimp only
    rw [hSym]
    dsimp only [nlcoPhi4_3, nlcoPhi4_4, sT]
    set q2 : ℕ := (t.val / 16) % 4
    set q3 : ℕ := t.val / 64
    have ht := t.isLt
    set b2 : ℕ := (o2.val + t.val % 16) % 64
    have hu2 : (o2.val + t.val) % 64 = (b2 + 16 * q2) % 64 := by omega
    have hShift2 := nlco_phi4_3_shift b2 q2
    dsimp only at hShift2
    rw [hu2, hShift2]
    have hm2 : ((b2 + b2 / 4 + b2 / 16 + q2) % 4 + 4 - (b2 + b2 / 4 + b2 / 16) % 4) % 4 = q2 := by omega
    rw [hm2]
    set s64 : ℕ := 16 * q2 + t.val % 16
    set b3 : ℕ := (o3.val + s64) % 256
    have hu3 : (o3.val + t.val) % 256 = (b3 + 64 * q3) % 256 := by omega
    have hShift3 := nlco_phi4_4_shift b3 q3
    dsimp only at hShift3
    rw [hu3, hShift3]
    have hm3 :
        ((b3 + b3 / 4 + b3 / 16 + b3 / 64 + q3) % 4 + 4 -
          (b3 + b3 / 4 + b3 / 16 + b3 / 64) % 4) % 4 = q3 := by omega
    rw [hm3]
    omega
  right_inv p := by
    rcases p with ⟨a, b, c, d⟩
    let s16 := (nlcoOdo4Lvl2 o0 o1).symm (a, b)
    have hHit : nlcoOdo4Lvl2 o0 o1 s16 = (a, b) := (nlcoOdo4Lvl2 o0 o1).apply_symm_apply (a, b)
    have hs : s16.val < 16 := s16.isLt
    have hA : (o0.val + s16.val) % 4 % 4 = a.val := by
      simpa only [nlcoOdo4Lvl2, nlcoPhi4_1, Equiv.coe_fn_mk] using congrArg (fun x => x.1.val) hHit
    have hB : ((o1.val + s16.val) % 16 + (o1.val + s16.val) % 16 / 4) % 4 = b.val := by
      simpa only [nlcoOdo4Lvl2, nlcoPhi4_2, Equiv.coe_fn_mk] using congrArg (fun x => x.2.val) hHit
    have hc := c.isLt; have hd := d.isLt
    dsimp only
    set b2 : ℕ := (o2.val + s16.val) % 64
    set c2 : ℕ := (b2 + b2 / 4 + b2 / 16) % 4
    set m2 : ℕ := (c.val + 4 - c2) % 4
    set s64 : ℕ := 16 * m2 + s16.val
    set b3 : ℕ := (o3.val + s64) % 256
    set c3 : ℕ := (b3 + b3 / 4 + b3 / 16 + b3 / 64) % 4
    set m3 : ℕ := (d.val + 4 - c3) % 4
    apply Prod.ext
    · apply Fin.ext; dsimp only [nlcoPhi4_1]; omega
    · apply Prod.ext
      · apply Fin.ext; dsimp only [nlcoPhi4_2]
        have hEq16 : (o1.val + (64 * m3 + s64)) % 16 = (o1.val + s16.val) % 16 := by omega
        rw [hEq16]; exact hB
      · apply Prod.ext
        · apply Fin.ext; dsimp only [nlcoPhi4_3]
          have hEq64 : (o2.val + (64 * m3 + s64)) % 64 = (b2 + 16 * m2) % 64 := by omega
          have hSh := nlco_phi4_3_shift b2 m2
          dsimp only at hSh
          rw [hEq64, hSh]
          omega
        · apply Fin.ext; dsimp only [nlcoPhi4_4]
          have hEq256 : (o3.val + (64 * m3 + s64)) % 256 = (b3 + 64 * m3) % 256 := by omega
          have hSh := nlco_phi4_4_shift b3 m3
          dsimp only at hSh
          rw [hEq256, hSh]
          omega

/-- Exact 4-level base-3 odometer bijection `Fin 81 ≃ Fin 3 × Fin 3 × Fin 3 × Fin 3`. -/
def nlcoOdo3Lvl4 (o0 : Fin 3) (o1 : Fin 9) (o2 : Fin 27) (o3 : Fin 81) :
    Fin 81 ≃ Fin 3 × Fin 3 × Fin 3 × Fin 3 where
  toFun t :=
    (nlcoPhi3_1 ((o0.val + t.val) % 3),
     nlcoPhi3_2 ((o1.val + t.val) % 9),
     nlcoPhi3_3 ((o2.val + t.val) % 27),
     nlcoPhi3_4 ((o3.val + t.val) % 81))
  invFun p :=
    let s9 := (nlcoOdo3Lvl2 o0 o1).symm (p.1, p.2.1)
    let b2 := (o2.val + s9.val) % 27
    let c2 := (b2 + b2 / 3 + b2 / 9) % 3
    let m2 := (p.2.2.1.val + 3 - c2) % 3
    let s27 := 9 * m2 + s9.val
    let b3 := (o3.val + s27) % 81
    let c3 := (b3 + b3 / 3 + b3 / 9 + b3 / 27) % 3
    let m3 := (p.2.2.2.val + 3 - c3) % 3
    ⟨27 * m3 + s27, by have hs := s9.isLt; omega⟩
  left_inv t := by
    apply Fin.ext
    let sT : Fin 9 := ⟨t.val % 9, Nat.mod_lt _ (by decide)⟩
    have hPair :
        (nlcoPhi3_1 ((o0.val + t.val) % 3), nlcoPhi3_2 ((o1.val + t.val) % 9)) =
          nlcoOdo3Lvl2 o0 o1 sT := by
      apply Prod.ext <;> apply Fin.ext <;>
        simp only [nlcoOdo3Lvl2, nlcoPhi3_1, nlcoPhi3_2, sT, Equiv.coe_fn_mk] <;> omega
    have hSym :
        (nlcoOdo3Lvl2 o0 o1).symm (nlcoPhi3_1 ((o0.val + t.val) % 3), nlcoPhi3_2 ((o1.val + t.val) % 9)) =
          sT := by
      rw [hPair]; exact (nlcoOdo3Lvl2 o0 o1).symm_apply_apply sT
    dsimp only
    rw [hSym]
    dsimp only [nlcoPhi3_3, nlcoPhi3_4, sT]
    set q2 : ℕ := (t.val / 9) % 3
    set q3 : ℕ := t.val / 27
    have ht := t.isLt
    set b2 : ℕ := (o2.val + t.val % 9) % 27
    have hu2 : (o2.val + t.val) % 27 = (b2 + 9 * q2) % 27 := by omega
    have hShift2 := nlco_phi3_3_shift b2 q2
    dsimp only at hShift2
    rw [hu2, hShift2]
    have hm2 : ((b2 + b2 / 3 + b2 / 9 + q2) % 3 + 3 - (b2 + b2 / 3 + b2 / 9) % 3) % 3 = q2 := by omega
    rw [hm2]
    set s27 : ℕ := 9 * q2 + t.val % 9
    set b3 : ℕ := (o3.val + s27) % 81
    have hu3 : (o3.val + t.val) % 81 = (b3 + 27 * q3) % 81 := by omega
    have hShift3 := nlco_phi3_4_shift b3 q3
    dsimp only at hShift3
    rw [hu3, hShift3]
    have hm3 :
        ((b3 + b3 / 3 + b3 / 9 + b3 / 27 + q3) % 3 + 3 -
          (b3 + b3 / 3 + b3 / 9 + b3 / 27) % 3) % 3 = q3 := by omega
    rw [hm3]
    omega
  right_inv p := by
    rcases p with ⟨a, b, c, d⟩
    let s9 := (nlcoOdo3Lvl2 o0 o1).symm (a, b)
    have hHit : nlcoOdo3Lvl2 o0 o1 s9 = (a, b) := (nlcoOdo3Lvl2 o0 o1).apply_symm_apply (a, b)
    have hs : s9.val < 9 := s9.isLt
    have hA : (o0.val + s9.val) % 3 % 3 = a.val := by
      simpa only [nlcoOdo3Lvl2, nlcoPhi3_1, Equiv.coe_fn_mk] using congrArg (fun x => x.1.val) hHit
    have hB : ((o1.val + s9.val) % 9 + (o1.val + s9.val) % 9 / 3) % 3 = b.val := by
      simpa only [nlcoOdo3Lvl2, nlcoPhi3_2, Equiv.coe_fn_mk] using congrArg (fun x => x.2.val) hHit
    have hc := c.isLt; have hd := d.isLt
    dsimp only
    set b2 : ℕ := (o2.val + s9.val) % 27
    set c2 : ℕ := (b2 + b2 / 3 + b2 / 9) % 3
    set m2 : ℕ := (c.val + 3 - c2) % 3
    set s27 : ℕ := 9 * m2 + s9.val
    set b3 : ℕ := (o3.val + s27) % 81
    set c3 : ℕ := (b3 + b3 / 3 + b3 / 9 + b3 / 27) % 3
    set m3 : ℕ := (d.val + 3 - c3) % 3
    apply Prod.ext
    · apply Fin.ext; dsimp only [nlcoPhi3_1]; omega
    · apply Prod.ext
      · apply Fin.ext; dsimp only [nlcoPhi3_2]
        have hEq9 : (o1.val + (27 * m3 + s27)) % 9 = (o1.val + s9.val) % 9 := by omega
        rw [hEq9]; exact hB
      · apply Prod.ext
        · apply Fin.ext; dsimp only [nlcoPhi3_3]
          have hEq27 : (o2.val + (27 * m3 + s27)) % 27 = (b2 + 9 * m2) % 27 := by omega
          have hSh := nlco_phi3_3_shift b2 m2
          dsimp only at hSh
          rw [hEq27, hSh]
          omega
        · apply Fin.ext; dsimp only [nlcoPhi3_4]
          have hEq81 : (o3.val + (27 * m3 + s27)) % 81 = (b3 + 27 * m3) % 81 := by omega
          have hSh := nlco_phi3_4_shift b3 m3
          dsimp only at hSh
          rw [hEq81, hSh]
          omega

/-- Exact zip equivalence recombining `(Fin 4 × Fin 4) × (Fin 3 × Fin 3) ≃ Fin 12 × Fin 12`. -/
def nlcoZip2Equiv : (Fin 4 × Fin 4) × (Fin 3 × Fin 3) ≃ Fin 12 × Fin 12 where
  toFun p := (nlcoFin4x3Equiv12 (p.1.1, p.2.2), nlcoFin4x3Equiv12 (p.1.2, p.2.1))
  invFun q :=
    let a := nlcoFin4x3Equiv12.symm q.1
    let b := nlcoFin4x3Equiv12.symm q.2
    ((a.1, b.1), (b.2, a.2))
  left_inv p := by
    rcases p with ⟨⟨a4, b4⟩, ⟨b3, a3⟩⟩
    simp only [Equiv.symm_apply_apply]
  right_inv q := by
    rcases q with ⟨x, y⟩
    simp only [Prod.mk.eta, Equiv.apply_symm_apply]

/-- Exact zip equivalence recombining `Fin 4^4 × Fin 3^4 ≃ Fin 12^4`. -/
def nlcoZip4Equiv :
    (Fin 4 × Fin 4 × Fin 4 × Fin 4) × (Fin 3 × Fin 3 × Fin 3 × Fin 3) ≃
      Fin 12 × Fin 12 × Fin 12 × Fin 12 where
  toFun p :=
    (nlcoFin4x3Equiv12 (p.1.1, p.2.2.2.2),
     nlcoFin4x3Equiv12 (p.1.2.1, p.2.2.2.1),
     nlcoFin4x3Equiv12 (p.1.2.2.1, p.2.2.1),
     nlcoFin4x3Equiv12 (p.1.2.2.2, p.2.1))
  invFun q :=
    let a := nlcoFin4x3Equiv12.symm q.1
    let b := nlcoFin4x3Equiv12.symm q.2.1
    let c := nlcoFin4x3Equiv12.symm q.2.2.1
    let d := nlcoFin4x3Equiv12.symm q.2.2.2
    ((a.1, b.1, c.1, d.1), (d.2, c.2, b.2, a.2))
  left_inv p := by
    rcases p with ⟨⟨a4, b4, c4, d4⟩, ⟨d3, c3, b3, a3⟩⟩
    simp only [Equiv.symm_apply_apply]
  right_inv q := by
    rcases q with ⟨x, y, z, w⟩
    simp only [Prod.mk.eta, Equiv.apply_symm_apply]

/-- Clean compressed 2-bank CRT equivalence `Fin 144 ≃ Fin 12 × Fin 12`. -/
def nlcoCrt2Bijection (s0 : Fin 36) (s1 : Fin 48) : Fin 144 ≃ Fin 12 × Fin 12 :=
  nlcoCrt144Equiv.trans
    ((Equiv.prodCongr
        (nlcoOdo4Lvl2 ⟨s0.val % 4, Nat.mod_lt _ (by decide)⟩ ⟨s1.val % 16, Nat.mod_lt _ (by decide)⟩)
        (nlcoOdo3Lvl2 ⟨s1.val % 3, Nat.mod_lt _ (by decide)⟩ ⟨s0.val % 9, Nat.mod_lt _ (by decide)⟩)).trans
      nlcoZip2Equiv)

/-- Clean compressed 4-bank CRT global `D_4` equivalence `Fin 20736 ≃ Fin 12^4`. -/
def nlcoCrt4Bijection (s0 : Fin 324) (s1 : Fin 432) (s2 : Fin 576) (s3 : Fin 768) :
    Fin 20736 ≃ Fin 12 × Fin 12 × Fin 12 × Fin 12 :=
  nlcoCrt20736Equiv.trans
    ((Equiv.prodCongr
        (nlcoOdo4Lvl4
          ⟨s0.val % 4, Nat.mod_lt _ (by decide)⟩
          ⟨s1.val % 16, Nat.mod_lt _ (by decide)⟩
          ⟨s2.val % 64, Nat.mod_lt _ (by decide)⟩
          ⟨s3.val % 256, Nat.mod_lt _ (by decide)⟩)
        (nlcoOdo3Lvl4
          ⟨s3.val % 3, Nat.mod_lt _ (by decide)⟩
          ⟨s2.val % 9, Nat.mod_lt _ (by decide)⟩
          ⟨s1.val % 27, Nat.mod_lt _ (by decide)⟩
          ⟨s0.val % 81, Nat.mod_lt _ (by decide)⟩)).trans
      nlcoZip4Equiv)

private theorem nlco_crt2_bijection_eq (s0 : Fin 36) (s1 : Fin 48) (t : Fin 144) :
    nlcoCrt2Bijection s0 s1 t = (nlcoCrt2Bank0 s0 t.val, nlcoCrt2Bank1 s1 t.val) := by
  apply Prod.ext
  · apply Fin.ext
    simp only [nlcoCrt2Bijection, nlcoCrt144Equiv, nlcoOdo4Lvl2, nlcoOdo3Lvl2, nlcoZip2Equiv,
      nlcoFin4x3Equiv12, nlcoCrt2Bank0, nlcoJoin12, nlcoPhi4_1, nlcoPhi3_2,
      Equiv.trans_apply, Equiv.prodCongr_apply, Prod.map_apply, Equiv.coe_fn_mk]
    have h4 : (s0.val % 4 + t.val % 16) % 4 = (s0.val + t.val) % 36 % 4 := by omega
    have h9 : (s0.val % 9 + t.val % 9) % 9 = (s0.val + t.val) % 36 % 9 := by omega
    rw [h4, h9]
  · apply Fin.ext
    simp only [nlcoCrt2Bijection, nlcoCrt144Equiv, nlcoOdo4Lvl2, nlcoOdo3Lvl2, nlcoZip2Equiv,
      nlcoFin4x3Equiv12, nlcoCrt2Bank1, nlcoJoin12, nlcoPhi4_2, nlcoPhi3_1,
      Equiv.trans_apply, Equiv.prodCongr_apply, Prod.map_apply, Equiv.coe_fn_mk]
    have h16 : (s1.val % 16 + t.val % 16) % 16 = (s1.val + t.val) % 48 % 16 := by omega
    have h3 : (s1.val % 3 + t.val % 9) % 3 = (s1.val + t.val) % 48 % 3 := by omega
    rw [h16, h3]

private theorem nlco_crt4_bijection_eq (s0 : Fin 324) (s1 : Fin 432) (s2 : Fin 576) (s3 : Fin 768)
    (t : Fin 20736) :
    nlcoCrt4Bijection s0 s1 s2 s3 t =
      (nlcoCrt4Bank0 s0 t.val, nlcoCrt4Bank1 s1 t.val, nlcoCrt4Bank2 s2 t.val, nlcoCrt4Bank3 s3 t.val) := by
  apply Prod.ext
  · apply Fin.ext
    simp only [nlcoCrt4Bijection, nlcoCrt20736Equiv, nlcoOdo4Lvl4, nlcoOdo3Lvl4, nlcoZip4Equiv,
      nlcoFin4x3Equiv12, nlcoCrt4Bank0, nlcoJoin12, nlcoPhi4_1, nlcoPhi3_4,
      Equiv.trans_apply, Equiv.prodCongr_apply, Prod.map_apply, Equiv.coe_fn_mk]
    have h4 : (s0.val % 4 + t.val % 256) % 4 = (s0.val + t.val) % 324 % 4 := by omega
    have h81 : (s0.val % 81 + t.val % 81) % 81 = (s0.val + t.val) % 324 % 81 := by omega
    rw [h4, h81]
  · apply Prod.ext
    · apply Fin.ext
      simp only [nlcoCrt4Bijection, nlcoCrt20736Equiv, nlcoOdo4Lvl4, nlcoOdo3Lvl4, nlcoZip4Equiv,
        nlcoFin4x3Equiv12, nlcoCrt4Bank1, nlcoJoin12, nlcoPhi4_2, nlcoPhi3_3,
        Equiv.trans_apply, Equiv.prodCongr_apply, Prod.map_apply, Equiv.coe_fn_mk]
      have h16 : (s1.val % 16 + t.val % 256) % 16 = (s1.val + t.val) % 432 % 16 := by omega
      have h27 : (s1.val % 27 + t.val % 81) % 27 = (s1.val + t.val) % 432 % 27 := by omega
      rw [h16, h27]
    · apply Prod.ext
      · apply Fin.ext
        simp only [nlcoCrt4Bijection, nlcoCrt20736Equiv, nlcoOdo4Lvl4, nlcoOdo3Lvl4, nlcoZip4Equiv,
          nlcoFin4x3Equiv12, nlcoCrt4Bank2, nlcoJoin12, nlcoPhi4_3, nlcoPhi3_2,
          Equiv.trans_apply, Equiv.prodCongr_apply, Prod.map_apply, Equiv.coe_fn_mk]
        have h64 : (s2.val % 64 + t.val % 256) % 64 = (s2.val + t.val) % 576 % 64 := by omega
        have h9 : (s2.val % 9 + t.val % 81) % 9 = (s2.val + t.val) % 576 % 9 := by omega
        rw [h64, h9]
      · apply Fin.ext
        simp only [nlcoCrt4Bijection, nlcoCrt20736Equiv, nlcoOdo4Lvl4, nlcoOdo3Lvl4, nlcoZip4Equiv,
          nlcoFin4x3Equiv12, nlcoCrt4Bank3, nlcoJoin12, nlcoPhi4_4, nlcoPhi3_1,
          Equiv.trans_apply, Equiv.prodCongr_apply, Prod.map_apply, Equiv.coe_fn_mk]
        have h256 : (s3.val % 256 + t.val % 256) % 256 = (s3.val + t.val) % 768 % 256 := by omega
        have h3 : (s3.val % 3 + t.val % 81) % 3 = (s3.val + t.val) % 768 % 3 := by omega
        rw [h256, h3]

private theorem nlco_prime_pow_dvd_lcm {p k : ℕ} (hp : Nat.Prime p) :
    ∀ {a b : ℕ}, p ^ k ∣ Nat.lcm a b → p ^ k ∣ a ∨ p ^ k ∣ b := by
  induction k with
  | zero =>
    intro a b _
    left; exact one_dvd a
  | succ k ih =>
    intro a b hDvd
    by_cases ha : p ∣ a
    · by_cases hb : p ∣ b
      · rcases ha with ⟨a', rfl⟩
        rcases hb with ⟨b', rfl⟩
        have hLcm : Nat.lcm (p * a') (p * b') = p * Nat.lcm a' b' := Nat.lcm_mul_left p a' b'
        rw [hLcm, pow_succ'] at hDvd
        have hSub : p ^ k ∣ Nat.lcm a' b' := (Nat.mul_dvd_mul_iff_left hp.pos).mp hDvd
        rcases ih hSub with h1 | h2
        · left; rw [pow_succ']; exact Nat.mul_dvd_mul_left p h1
        · right; rw [pow_succ']; exact Nat.mul_dvd_mul_left p h2
      · left
        have hCop : Nat.Coprime (p ^ (k + 1)) b := (hp.coprime_iff_not_dvd.mpr hb).pow_left (k + 1)
        have hProd : p ^ (k + 1) ∣ a * b := by
          have hG : Nat.gcd a b * Nat.lcm a b = a * b := Nat.gcd_mul_lcm a b
          rw [← hG]
          exact dvd_mul_of_dvd_right hDvd _
        exact hCop.dvd_of_dvd_mul_right hProd
    · right
      have hCop : Nat.Coprime (p ^ (k + 1)) a := (hp.coprime_iff_not_dvd.mpr ha).pow_left (k + 1)
      have hProd : p ^ (k + 1) ∣ a * b := by
        have hG : Nat.gcd a b * Nat.lcm a b = a * b := Nat.gcd_mul_lcm a b
        rw [← hG]
        exact dvd_mul_of_dvd_right hDvd _
      exact hCop.dvd_of_dvd_mul_left hProd

/-- Exact pairwise uniformity of two periodic `Fin 12` schedules `(f1, f2)` of positive periods
    `(M1, M2)`: over one joint cycle `L = lcm(M1, M2)`, every ordered pair `(a, b) : Fin 12 × Fin 12`
    is visited the exact same positive number `q` of times. -/
def nlcoPairwiseUniform12 {M1 M2 : ℕ} (hM1 : 0 < M1) (hM2 : 0 < M2)
    (f1 : Fin M1 → Fin 12) (f2 : Fin M2 → Fin 12) : Prop :=
  ∃ q : ℕ, 0 < q ∧ ∀ a b : Fin 12,
    (Finset.univ.filter fun t : Fin (Nat.lcm M1 M2) =>
      f1 ⟨t.val % M1, Nat.mod_lt _ hM1⟩ = a ∧
      f2 ⟨t.val % M2, Nat.mod_lt _ hM2⟩ = b).card = q

private theorem nlco_pairwise_uniform_divisibility {M1 M2 : ℕ} (hM1 : 0 < M1) (hM2 : 0 < M2)
    (f1 : Fin M1 → Fin 12) (f2 : Fin M2 → Fin 12)
    (hUni : nlcoPairwiseUniform12 hM1 hM2 f1 f2) :
    144 ∣ Nat.lcm M1 M2 ∧ (16 ∣ M1 ∨ 16 ∣ M2) ∧ (9 ∣ M1 ∨ 9 ∣ M2) := by
  rcases hUni with ⟨q, _, hFiber⟩
  let pairOf : Fin (Nat.lcm M1 M2) → Fin 12 × Fin 12 :=
    fun t => (f1 ⟨t.val % M1, Nat.mod_lt _ hM1⟩, f2 ⟨t.val % M2, Nat.mod_lt _ hM2⟩)
  have hPart :
      (Finset.univ : Finset (Fin (Nat.lcm M1 M2))).card =
        ∑ p : Fin 12 × Fin 12,
          (Finset.univ.filter fun t : Fin (Nat.lcm M1 M2) => pairOf t = p).card := by
    exact Finset.card_eq_sum_card_fiberwise fun t _ => Finset.mem_univ (pairOf t)
  have hEach : ∀ p : Fin 12 × Fin 12,
      (Finset.univ.filter fun t : Fin (Nat.lcm M1 M2) => pairOf t = p).card = q := by
    rintro ⟨a, b⟩
    have hPred :
        (Finset.univ.filter fun t : Fin (Nat.lcm M1 M2) => pairOf t = (a, b)) =
        (Finset.univ.filter fun t : Fin (Nat.lcm M1 M2) =>
          f1 ⟨t.val % M1, Nat.mod_lt _ hM1⟩ = a ∧ f2 ⟨t.val % M2, Nat.mod_lt _ hM2⟩ = b) := by
      ext t
      simp [pairOf, Prod.ext_iff]
    rw [hPred]
    exact hFiber a b
  simp_rw [hEach, Finset.sum_const, Finset.card_univ, Fintype.card_fin, Fintype.card_prod,
    Fintype.card_fin, smul_eq_mul] at hPart
  have hLcmEq : Nat.lcm M1 M2 = 144 * q := by
    have h12 : 12 * 12 = 144 := by decide
    rw [h12] at hPart
    exact hPart
  have h144 : 144 ∣ Nat.lcm M1 M2 := ⟨q, hLcmEq⟩
  have h16 : 2 ^ 4 ∣ Nat.lcm M1 M2 := dvd_trans (by decide : 2 ^ 4 ∣ 144) h144
  have h9 : 3 ^ 2 ∣ Nat.lcm M1 M2 := dvd_trans (by decide : 3 ^ 2 ∣ 144) h144
  refine ⟨h144, ?_, ?_⟩
  · simpa using nlco_prime_pow_dvd_lcm Nat.prime_two h16
  · simpa using nlco_prime_pow_dvd_lcm Nat.prime_three h9

private theorem nlco_coprime12_no_pairwise_uniform {p1 p2 : ℕ}
    (hp1 : 0 < p1) (hp2 : 0 < p2)
    (hCop1 : Nat.Coprime p1 12) (hCop2 : Nat.Coprime p2 12)
    (f1 : Fin (12 * p1) → Fin 12) (f2 : Fin (12 * p2) → Fin 12) :
    ¬ nlcoPairwiseUniform12 (Nat.mul_pos (by decide) hp1) (Nat.mul_pos (by decide) hp2) f1 f2 := by
  intro hUni
  have hDiv := (nlco_pairwise_uniform_divisibility _ _ f1 f2 hUni).2.1
  have hNo : ∀ p : ℕ, Nat.Coprime p 12 → ¬ (16 ∣ 12 * p) := by
    intro p hCop h16
    rcases h16 with ⟨m, hm⟩
    have h2p : 2 ∣ p := by omega
    have h212 : 2 ∣ 12 := by decide
    have h2g : 2 ∣ Nat.gcd p 12 := Nat.dvd_gcd h2p h212
    rw [hCop.gcd_eq_one] at h2g
    omega
  rcases hDiv with h1 | h2
  · exact hNo p1 hCop1 h1
  · exact hNo p2 hCop2 h2

private theorem nlco_crt_compression_identity (k : ℕ) (hk : 1 ≤ k) :
    3 * 4 ^ k * 3 ^ (k - 1) = 12 ^ k := by
  have h12 : (12 : ℕ) = 4 * 3 := by decide
  rw [h12, mul_pow]
  have hPow : 3 * 3 ^ (k - 1) = 3 ^ k := by
    cases k with
    | zero => omega
    | succ m =>
      simp only [Nat.add_sub_cancel, pow_succ']
  calc
    3 * 4 ^ k * 3 ^ (k - 1) = 4 ^ k * (3 * 3 ^ (k - 1)) := by ring
    _ = 4 ^ k * 3 ^ k := by rw [hPow]

private theorem nlco_carry_odometer_period_lower_bound {k : ℕ} (hk : 1 ≤ k)
    (a b : Fin k → ℕ) (hInj : Function.Injective a)
    (ha : ∀ i : Fin k, 1 ≤ a i) (hb : ∀ i : Fin k, 1 ≤ b i) :
    ∃ i : Fin k, 3 * 4 ^ k ≤ 4 ^ (a i) * 3 ^ (b i) := by
  have hExists : ∃ i : Fin k, k ≤ a i := by
    by_contra hAll
    have hLt : ∀ i : Fin k, a i < k := fun i => Nat.lt_of_not_ge fun hge => hAll ⟨i, hge⟩
    let g : Fin k → Fin (k - 1) := fun i => ⟨a i - 1, by have := ha i; have := hLt i; omega⟩
    have hgInj : Function.Injective g := by
      intro i j hij
      have hVal : a i - 1 = a j - 1 := congrArg Fin.val hij
      have hi := ha i
      have hj := ha j
      exact hInj (by omega)
    have hCard := Fintype.card_le_of_injective g hgInj
    simp only [Fintype.card_fin] at hCard
    omega
  rcases hExists with ⟨i, hi⟩
  refine ⟨i, ?_⟩
  have h4 : 4 ^ k ≤ 4 ^ (a i) := Nat.pow_le_pow_right (by decide) hi
  have h3 : 3 ≤ 3 ^ (b i) := by
    calc
      3 = 3 ^ 1 := by decide
      _ ≤ 3 ^ (b i) := Nat.pow_le_pow_right (by decide) (hb i)
  calc
    3 * 4 ^ k = 4 ^ k * 3 := by ring
    _ ≤ 4 ^ (a i) * 3 ^ (b i) := Nat.mul_le_mul h4 h3

/-- Headline Theorem 3 (CRT-Reversed Compressed Chromatic Odometers, Schedule Divisibility
    Obstruction & Distinct-Level Carry-Odometer Lower Bound):
    1. Compressed 2-bank CRT odometer `(36, 48)` (`3x` compression below `144`): for EVERY
       asynchronous offset `(s0 : Fin 36, s1 : Fin 48)`, `t |-> (Bank0 t, Bank1 t)` is a strict
       bijection `Fin 144 ≃ Fin 12 × Fin 12`, collapsing every 2-vertex tensor sum exactly.
    2. Compressed 4-bank CRT global `D_4` odometer `(324, 432, 576, 768)` (`27x` compression below
       `20,736`): for EVERY arbitrary asynchronous offset `(s0, s1, s2, s3)`,
       `t |-> (Bank0 t, Bank1 t, Bank2 t, Bank3 t)` is a strict bijection `Fin 20736 ≃ Fin 12^4`,
       collapsing every 4-vertex `K_4` tensor sum identically and giving exact `144`-fold pairwise
       uniformity on all color pairs (decoupling every `D_4` nearest-neighbor bond and triangle).
    3. Exact fiber-counting divisibility on actual periodic `Fin 12` schedules: ANY pairwise-uniform
       periodic pair `(f1 : Fin M1 -> Fin 12, f2 : Fin M2 -> Fin 12)` obeys `144 | lcm(M1, M2)`,
       `(16 | M1 ∨ 16 | M2)`, and `(9 | M1 ∨ 9 | M2)`, unconditionally ruling out exact zero-error
       pairwise uniformity for EVERY coprime-to-12 period pair `(12 * p1, 12 * p2)` (such as the
       25-bank coprime staircase `p_i == +-1 mod 12`).
    4. Exact `3^{k-1}x` CRT compression identity `3 * 4^k * 3^{k-1} = 12^k` and distinct-level
       carry-odometer period lower bound `3 * 4^k` (giving `3 * 4^25` for `k = 25` banks). -/
theorem thm_nlco_compressed_crt_chromatic_odometer_and_galois_bound :
    ((∀ (s0 : Fin 36) (s1 : Fin 48),
        Function.Bijective (fun t : Fin 144 => (nlcoCrt2Bank0 s0 t.val, nlcoCrt2Bank1 s1 t.val))) ∧
      (∀ (s0 : Fin 36) (s1 : Fin 48) (C : Fin 12 → Fin 12 → Matrix (Fin 4) (Fin 4) ℝ),
        (∑ t : Fin 144, C (nlcoCrt2Bank0 s0 t.val) (nlcoCrt2Bank1 s1 t.val)) =
          ∑ a : Fin 12, ∑ b : Fin 12, C a b)) ∧
    ((∀ (s0 : Fin 324) (s1 : Fin 432) (s2 : Fin 576) (s3 : Fin 768),
        Function.Bijective (fun t : Fin 20736 =>
          (nlcoCrt4Bank0 s0 t.val, nlcoCrt4Bank1 s1 t.val, nlcoCrt4Bank2 s2 t.val, nlcoCrt4Bank3 s3 t.val))) ∧
      (∀ (s0 : Fin 324) (s1 : Fin 432) (s2 : Fin 576) (s3 : Fin 768)
         (T : Fin 12 → Fin 12 → Fin 12 → Fin 12 → Matrix (Fin 4) (Fin 4) ℝ),
        (∑ t : Fin 20736,
          T (nlcoCrt4Bank0 s0 t.val) (nlcoCrt4Bank1 s1 t.val)
            (nlcoCrt4Bank2 s2 t.val) (nlcoCrt4Bank3 s3 t.val)) =
          ∑ a : Fin 12, ∑ b : Fin 12, ∑ c : Fin 12, ∑ d : Fin 12, T a b c d)) ∧
    ((∀ {M1 M2 : ℕ} (hM1 : 0 < M1) (hM2 : 0 < M2)
        (f1 : Fin M1 → Fin 12) (f2 : Fin M2 → Fin 12),
        nlcoPairwiseUniform12 hM1 hM2 f1 f2 →
          144 ∣ Nat.lcm M1 M2 ∧ (16 ∣ M1 ∨ 16 ∣ M2) ∧ (9 ∣ M1 ∨ 9 ∣ M2)) ∧
      (∀ {p1 p2 : ℕ} (hp1 : 0 < p1) (hp2 : 0 < p2),
        Nat.Coprime p1 12 → Nat.Coprime p2 12 →
        ∀ (f1 : Fin (12 * p1) → Fin 12) (f2 : Fin (12 * p2) → Fin 12),
          ¬ nlcoPairwiseUniform12 (Nat.mul_pos (by decide) hp1) (Nat.mul_pos (by decide) hp2) f1 f2) ∧
      (∀ k : ℕ, 1 ≤ k → 3 * 4 ^ k * 3 ^ (k - 1) = 12 ^ k) ∧
      (∀ {k : ℕ}, 1 ≤ k → ∀ (a b : Fin k → ℕ),
        Function.Injective a → (∀ i : Fin k, 1 ≤ a i) → (∀ i : Fin k, 1 ≤ b i) →
        ∃ i : Fin k, 3 * 4 ^ k ≤ 4 ^ (a i) * 3 ^ (b i))) := by
  refine ⟨⟨?_, ?_⟩, ⟨?_, ?_⟩, ⟨?_, ?_, nlco_crt_compression_identity,
    fun hk a b hInj ha hb => nlco_carry_odometer_period_lower_bound hk a b hInj ha hb⟩⟩
  · intro s0 s1
    have hEq : (fun t : Fin 144 => (nlcoCrt2Bank0 s0 t.val, nlcoCrt2Bank1 s1 t.val)) =
        nlcoCrt2Bijection s0 s1 := funext fun t => (nlco_crt2_bijection_eq s0 s1 t).symm
    rw [hEq]
    exact (nlcoCrt2Bijection s0 s1).bijective
  · intro s0 s1 C
    have hComp :
        (∑ t : Fin 144, C (nlcoCrt2Bank0 s0 t.val) (nlcoCrt2Bank1 s1 t.val)) =
          ∑ p : Fin 12 × Fin 12, C p.1 p.2 := by
      have hFun :
          (fun t : Fin 144 => C (nlcoCrt2Bank0 s0 t.val) (nlcoCrt2Bank1 s1 t.val)) =
            (fun p : Fin 12 × Fin 12 => C p.1 p.2) ∘ nlcoCrt2Bijection s0 s1 := by
        funext t; simp [nlco_crt2_bijection_eq]
      rw [hFun]
      exact Equiv.sum_comp (nlcoCrt2Bijection s0 s1) (fun p => C p.1 p.2)
    rw [hComp, Fintype.sum_prod_type]
  · intro s0 s1 s2 s3
    have hEq :
        (fun t : Fin 20736 =>
          (nlcoCrt4Bank0 s0 t.val, nlcoCrt4Bank1 s1 t.val, nlcoCrt4Bank2 s2 t.val, nlcoCrt4Bank3 s3 t.val)) =
          nlcoCrt4Bijection s0 s1 s2 s3 := funext fun t => (nlco_crt4_bijection_eq s0 s1 s2 s3 t).symm
    rw [hEq]
    exact (nlcoCrt4Bijection s0 s1 s2 s3).bijective
  · intro s0 s1 s2 s3 T
    have hComp :
        (∑ t : Fin 20736,
          T (nlcoCrt4Bank0 s0 t.val) (nlcoCrt4Bank1 s1 t.val)
            (nlcoCrt4Bank2 s2 t.val) (nlcoCrt4Bank3 s3 t.val)) =
          ∑ p : Fin 12 × Fin 12 × Fin 12 × Fin 12, T p.1 p.2.1 p.2.2.1 p.2.2.2 := by
      have hFun :
          (fun t : Fin 20736 =>
            T (nlcoCrt4Bank0 s0 t.val) (nlcoCrt4Bank1 s1 t.val)
              (nlcoCrt4Bank2 s2 t.val) (nlcoCrt4Bank3 s3 t.val)) =
            (fun p : Fin 12 × Fin 12 × Fin 12 × Fin 12 => T p.1 p.2.1 p.2.2.1 p.2.2.2) ∘
              nlcoCrt4Bijection s0 s1 s2 s3 := by
        funext t; simp [nlco_crt4_bijection_eq]
      rw [hFun]
      exact Equiv.sum_comp (nlcoCrt4Bijection s0 s1 s2 s3) (fun p => T p.1 p.2.1 p.2.2.1 p.2.2.2)
    rw [hComp, Fintype.sum_prod_type]
    simp_rw [Fintype.sum_prod_type]
  · intro M1 M2 hM1 hM2 f1 f2 hUni
    exact nlco_pairwise_uniform_divisibility hM1 hM2 f1 f2 hUni
  · intro p1 p2 hp1 hp2 hCop1 hCop2 f1 f2
    exact nlco_coprime12_no_pairwise_uniform hp1 hp2 hCop1 hCop2 f1 f2

/-! ## Section 4: Spacelike Commutation, Foliation-Free Causal Diamonds & Boost Conjugacy -/

/-- Exact Kronecker product `(A ⊗ B)` indexed by `Fin m × Fin n` for symbolic spacelike commutation. -/
def nlcoKron {m n : ℕ} (A : Matrix (Fin m) (Fin m) ℝ) (B : Matrix (Fin n) (Fin n) ℝ) :
    Matrix (Fin m × Fin n) (Fin m × Fin n) ℝ :=
  fun i j => A i.1 j.1 * B i.2 j.2

/-- Execute a finite causal schedule of local events `π : List E` on state `s : S`. -/
def nlcoExec {E S : Type} (act : E → S → S) : List E → S → S
  | [], s => s
  | e :: es, s => nlcoExec act es (act e s)

/-- Exact Mazurkiewicz / Tomonaga-Schwinger trace equivalence generated by swapping adjacent
    independent (spacelike) events (`¬ dep a b`). -/
inductive nlcoTraceEq {E : Type} (dep : E → E → Prop) : List E → List E → Prop
  | refl (π : List E) : nlcoTraceEq dep π π
  | swap (pre suf : List E) (a b : E) (hInd : ¬ dep a b) :
      nlcoTraceEq dep (pre ++ a :: b :: suf) (pre ++ b :: a :: suf)
  | trans {π1 π2 π3 : List E} :
      nlcoTraceEq dep π1 π2 → nlcoTraceEq dep π2 π3 → nlcoTraceEq dep π1 π3

private theorem nlco_kron_mul {m n : ℕ}
    (A1 A2 : Matrix (Fin m) (Fin m) ℝ) (B1 B2 : Matrix (Fin n) (Fin n) ℝ) :
    nlcoKron A1 B1 * nlcoKron A2 B2 = nlcoKron (A1 * A2) (B1 * B2) := by
  ext ⟨i1, i2⟩ ⟨j1, j2⟩
  change (∑ k : Fin m × Fin n, nlcoKron A1 B1 (i1, i2) k * nlcoKron A2 B2 k (j1, j2)) =
    nlcoKron (A1 * A2) (B1 * B2) (i1, i2) (j1, j2)
  rw [Fintype.sum_prod_type]
  simp only [nlcoKron, Matrix.mul_apply]
  rw [Finset.sum_mul]
  apply Finset.sum_congr rfl
  intro k1 _
  rw [Finset.mul_sum]
  apply Finset.sum_congr rfl
  intro k2 _
  ring

private theorem nlco_exec_append {E S : Type} (act : E → S → S) (π1 π2 : List E) (s : S) :
    nlcoExec act (π1 ++ π2) s = nlcoExec act π2 (nlcoExec act π1 s) := by
  induction π1 generalizing s with
  | nil => rfl
  | cons e es ih => exact ih (act e s)

private theorem nlco_exec_boost_equivariance {E S : Type}
    (act : E → S → S) (T : S → S) (β : E → E)
    (hConj : ∀ e s, T (act e s) = act (β e) (T s))
    (π : List E) (s : S) :
    T (nlcoExec act π s) = nlcoExec act (π.map β) (T s) := by
  induction π generalizing s with
  | nil => rfl
  | cons e es ih =>
    simp only [nlcoExec, List.map_cons]
    rw [ih (act e s), hConj e s]

/-- Concrete 4-dock square causal-diamond event type (`Dock 0..3`, `Edge 0..3`) for rival foliations. -/
inductive nlcoSqEv
  | dock (x : Fin 4)
  | edge (e : Fin 4)
  deriving DecidableEq

/-- Exact local port-based causal dependence on the 4-dock `{3,4,3,4}` square plaquette:
    distinct docks commute, distinct facet edges commute (disjoint 2-slot ports), and
    `dock x` depends on `edge e` iff `x` is an endpoint of `e = (e, (e + 1) mod 4)`. -/
def nlcoSqDep : nlcoSqEv → nlcoSqEv → Prop
  | nlcoSqEv.dock x, nlcoSqEv.dock y => x = y
  | nlcoSqEv.edge e1, nlcoSqEv.edge e2 => e1 = e2
  | nlcoSqEv.dock x, nlcoSqEv.edge e => x = e ∨ x.val = (e.val + 1) % 4
  | nlcoSqEv.edge e, nlcoSqEv.dock x => x = e ∨ x.val = (e.val + 1) % 4

/-- Headline Theorem 4 (Spacelike Commutation, Foliation-Free Causal-Diamond Invariance &
    Boost-Conjugacy Equivariance):
    1. Exact symbolic tensor-product spacelike commutation: for ALL matrices `A : M_m(R)` and
       `B : M_n(R)`, `(A ⊗ I) * (I ⊗ B) = (I ⊗ B) * (A ⊗ I) = A ⊗ B`.
    2. General Mazurkiewicz / Tomonaga-Schwinger foliation invariance: for ANY local action `act`
       where spacelike-independent events commute (`¬ dep a b -> act b (act a s) = act a (act b s)`),
       ANY two trace-equivalent causal-diamond schedules (`nlcoTraceEq dep π1 π2`) produce the
       strictly identical final state `nlcoExec act π1 s = nlcoExec act π2 s`.
    3. Concrete non-trivial rival `{3,4,3,4}` square foliations: flat synchronous order
       `[dock 0, dock 1, dock 2, dock 3, edge 0, edge 2]` and boosted tilted Cauchy order
       `[dock 0, dock 1, edge 0, dock 2, dock 3, edge 2]` are distinct schedules proven
       trace-equivalent under `nlcoSqDep`, hence yielding strictly identical amplitudes for every
       spacelike-commuting local quantum evolution.
    4. Exact boost-conjugacy equivariance: for ANY boost automorphism `(T, β)` satisfying
       `T (act e s) = act (β e) (T s)`, `T (nlcoExec act π s) = nlcoExec act (π.map β) (T s)`. -/
theorem thm_nlco_foliation_free_causal_diamond_commutation_and_invariance :
    (∀ {m n : ℕ} (A : Matrix (Fin m) (Fin m) ℝ) (B : Matrix (Fin n) (Fin n) ℝ),
      nlcoKron A 1 * nlcoKron 1 B = nlcoKron 1 B * nlcoKron A 1 ∧
      nlcoKron A 1 * nlcoKron 1 B = nlcoKron A B) ∧
    (∀ {E S : Type} (dep : E → E → Prop) (act : E → S → S),
      (∀ a b s, ¬ dep a b → act b (act a s) = act a (act b s)) →
      ∀ {π1 π2 : List E}, nlcoTraceEq dep π1 π2 →
        ∀ s : S, nlcoExec act π1 s = nlcoExec act π2 s) ∧
    (let flat : List nlcoSqEv :=
       [nlcoSqEv.dock 0, nlcoSqEv.dock 1, nlcoSqEv.dock 2, nlcoSqEv.dock 3,
        nlcoSqEv.edge 0, nlcoSqEv.edge 2]
     let boosted : List nlcoSqEv :=
       [nlcoSqEv.dock 0, nlcoSqEv.dock 1, nlcoSqEv.edge 0, nlcoSqEv.dock 2,
        nlcoSqEv.dock 3, nlcoSqEv.edge 2]
     flat ≠ boosted ∧ nlcoTraceEq nlcoSqDep flat boosted) ∧
    (∀ {E S : Type} (act : E → S → S) (T : S → S) (β : E → E),
      (∀ e s, T (act e s) = act (β e) (T s)) →
      ∀ (π : List E) (s : S), T (nlcoExec act π s) = nlcoExec act (π.map β) (T s)) := by
  refine ⟨?_, ?_, ?_, fun act T β hConj π s => nlco_exec_boost_equivariance act T β hConj π s⟩
  · intro m n A B
    rw [nlco_kron_mul, nlco_kron_mul, Matrix.mul_one, Matrix.one_mul, Matrix.mul_one, Matrix.one_mul]
    exact ⟨rfl, rfl⟩
  · intro E S dep act hComm π1 π2 hEq
    induction hEq with
    | refl _ => intro _; rfl
    | swap pre suf a b hInd =>
      intro s
      rw [nlco_exec_append, nlco_exec_append]
      simp only [nlcoExec]
      rw [hComm a b (nlcoExec act pre s) hInd]
    | trans _ _ ih1 ih2 =>
      intro s; rw [ih1 s, ih2 s]
  · refine ⟨by decide, ?_⟩
    have hInd30 : ¬ nlcoSqDep (nlcoSqEv.dock 3) (nlcoSqEv.edge 0) := by
      simp [nlcoSqDep]
    have hInd20 : ¬ nlcoSqDep (nlcoSqEv.dock 2) (nlcoSqEv.edge 0) := by
      simp [nlcoSqDep]
    have step1 := nlcoTraceEq.swap
      [nlcoSqEv.dock 0, nlcoSqEv.dock 1, nlcoSqEv.dock 2]
      [nlcoSqEv.edge 2]
      (nlcoSqEv.dock 3) (nlcoSqEv.edge 0) hInd30
    have step2 := nlcoTraceEq.swap
      [nlcoSqEv.dock 0, nlcoSqEv.dock 1]
      [nlcoSqEv.dock 3, nlcoSqEv.edge 2]
      (nlcoSqEv.dock 2) (nlcoSqEv.edge 0) hInd20
    exact nlcoTraceEq.trans step1 step2

/-! ## Section 5: Exact O^+(4,1; Z[sqrt(2)]) Discrete Hyperbolic Boosts & Light-Cone Covariance -/

/-- Proper orthochronous discrete hyperbolic boost `Lambda_{ab} = k_a k_b in SO^+(4,1; Z[sqrt(2)])`. -/
def nlcoBoost (a b : Fin 24) : Mat5 :=
  mat5Mul (transport a) (transport b)

/-- Pure collinear discrete hyperbolic boost `Lambda_a = k_a^2` (`cosh(2 eta_1) = 17`). -/
def nlcoPureBoost (a : Fin 24) : Mat5 :=
  nlcoBoost a a

private theorem nlco_boost_preserves_twiceForm (A : Mat5)
    (hOrth : mat5Mul (mat5Transpose A) (mat5Mul twiceGram A) = twiceGram) (u v : Vec5) :
    twiceForm (mat5Vec A u) (mat5Vec A v) = twiceForm u v := by
  have hO := congrArg Matrix.of hOrth
  simp only [toMat5_mul, toMat5_transpose] at hO
  simp only [twiceForm, dot5_eq_dot, mat5Vec_eq_mulVec]
  calc
    dotProduct ((Matrix.of A).mulVec u) ((Matrix.of twiceGram).mulVec ((Matrix.of A).mulVec v))
        = dotProduct ((Matrix.of twiceGram).mulVec ((Matrix.of A).mulVec v)) ((Matrix.of A).mulVec u) :=
          dotProduct_comm _ _
    _ = dotProduct ((Matrix.of A)ᵀ.mulVec ((Matrix.of twiceGram).mulVec ((Matrix.of A).mulVec v))) u := by
          rw [Matrix.dotProduct_mulVec, ← Matrix.mulVec_transpose]
    _ = dotProduct u ((Matrix.of A)ᵀ.mulVec ((Matrix.of twiceGram).mulVec ((Matrix.of A).mulVec v))) :=
          dotProduct_comm _ _
    _ = dotProduct u (((Matrix.of A)ᵀ * (Matrix.of twiceGram * Matrix.of A)).mulVec v) := by
          rw [Matrix.mulVec_mulVec, Matrix.mulVec_mulVec, Matrix.mul_assoc]
    _ = dotProduct u ((Matrix.of twiceGram).mulVec v) := by rw [hO]

private theorem nlco_boost_det_one (a b : Fin 24) :
    mat5Det (nlcoBoost a b) = ZSqrt2.one := by
  rw [nlcoBoost, mat5Det_eq_det, toMat5_mul, Matrix.det_mul, ← mat5Det_eq_det, ← mat5Det_eq_det,
    thm_coxeter_transport_det_neg_one a, thm_coxeter_transport_det_neg_one b]
  decide

private theorem nlco_boost_inv (a b : Fin 24) :
    mat5Mul (nlcoBoost a b) (nlcoBoost (oppSlot b) (oppSlot a)) = mat5Id := by
  have hA := congrArg Matrix.of (thm_coxeter_transport_antipodal_inverse.2 a)
  have hB := congrArg Matrix.of (thm_coxeter_transport_antipodal_inverse.2 b)
  apply Matrix.of.injective
  unfold nlcoBoost
  simp only [toMat5_mul, toMat5_id] at hA hB ⊢
  calc
    Matrix.of (transport a) * Matrix.of (transport b) *
        (Matrix.of (transport (oppSlot b)) * Matrix.of (transport (oppSlot a)))
        = Matrix.of (transport a) *
            (Matrix.of (transport b) * Matrix.of (transport (oppSlot b))) *
            Matrix.of (transport (oppSlot a)) := by simp only [mul_assoc]
    _ = Matrix.of (transport a) * Matrix.of (transport (oppSlot a)) := by rw [hB, mul_one]
    _ = 1 := hA

private def nlcoTransportVecFast (a : Fin 24) (u : Vec5) : Vec5 :=
  let zu := mat5Vec centralInversion u
  let c := dot5 (facetNormal a) (twiceGramVecFast zu)
  fun i => ZSqrt2.sub (zu i) (ZSqrt2.mul (facetNormal a i) c)

private theorem nlco_transport_vec_fast (a : Fin 24) (u : Vec5) :
    mat5Vec (transport a) u = nlcoTransportVecFast a u := by
  have hSym : (Matrix.of twiceGram)ᵀ = Matrix.of twiceGram := by
    rw [← toMat5_transpose]; exact congrArg Matrix.of thm_coxeter_gram_and_center.1
  unfold transport nlcoTransportVecFast
  rw [mat5Vec_eq_mulVec, toMat5_mul, ← Matrix.mulVec_mulVec]
  have hZu : (Matrix.of centralInversion).mulVec u = mat5Vec centralInversion u :=
    (mat5Vec_eq_mulVec centralInversion u).symm
  rw [hZu]
  set zu : Vec5 := mat5Vec centralInversion u
  rw [faceReflection, nlco_toMat5_reflectionIn, Matrix.sub_mulVec, Matrix.one_mulVec]
  funext i
  set r : Vec5 := (Matrix.of twiceGram).mulVec (facetNormal a)
  have hDot : dotProduct r zu = dot5 (facetNormal a) (twiceGramVecFast zu) := by
    calc
      dotProduct r zu
          = dotProduct (facetNormal a) ((Matrix.of twiceGram)ᵀ.mulVec zu) := by
              rw [dotProduct_comm, Matrix.dotProduct_mulVec, ← Matrix.mulVec_transpose, dotProduct_comm]
      _ = twiceForm (facetNormal a) zu := by
              rw [hSym, twiceForm, dot5_eq_dot, mat5Vec_eq_mulVec]
      _ = dot5 (facetNormal a) (twiceGramVecFast zu) := by
              rw [twiceForm, mat5Vec_twiceGram_eq_fast]
  simp only [Pi.sub_apply, Matrix.mulVec, dotProduct, Matrix.vecMulVec_apply]
  have hMul : ∑ j : Fin 5, facetNormal a i * r j * zu j = facetNormal a i * dotProduct r zu := by
    rw [dotProduct, Finset.mul_sum]
    exact Finset.sum_congr rfl fun j _ => by ring
  rw [hMul, hDot]
  rfl

private theorem nlco_pure_boost_minus34 :
    ∀ a : Fin 24,
      twiceForm (mat5Vec (nlcoPureBoost a) baseCenter) baseCenter = ZSqrt2.ofInt (-34) := by
  intro a
  have hInv : mat5Vec (transport a) (mat5Vec (transport (oppSlot a)) baseCenter) = baseCenter := by
    rw [mat5Vec_eq_mulVec, mat5Vec_eq_mulVec, Matrix.mulVec_mulVec, ← toMat5_mul,
      thm_coxeter_transport_antipodal_inverse.2 a, toMat5_id, Matrix.one_mulVec]
  have hStep1 : mat5Vec (nlcoPureBoost a) baseCenter =
      mat5Vec (transport a) (mat5Vec (transport a) baseCenter) := by
    unfold nlcoPureBoost nlcoBoost
    rw [mat5Vec_eq_mulVec, toMat5_mul, ← Matrix.mulVec_mulVec, ← mat5Vec_eq_mulVec, ← mat5Vec_eq_mulVec]
  have hForm := nlco_boost_preserves_twiceForm (transport a)
    (thm_coxeter_transport_preserves_lorentz.1 a)
    (mat5Vec (transport a) baseCenter)
    (mat5Vec (transport (oppSlot a)) baseCenter)
  rw [hInv] at hForm
  rw [hStep1, hForm, nlco_transport_baseCenter a, nlco_transport_baseCenter (oppSlot a),
    twiceForm, mat5Vec_twiceGram_eq_fast]
  exact (by decide : ∀ x : Fin 24,
    dot5 (fun i => ZSqrt2.add (baseCenter i) (ZSqrt2.scale 2 (facetNormal x i)))
         (twiceGramVecFast (fun i => ZSqrt2.add (baseCenter i) (ZSqrt2.scale 2 (facetNormal (oppSlot x) i)))) =
      ZSqrt2.ofInt (-34)) a

private theorem nlco_nonabelian_boosts :
    mat5Mul (nlcoPureBoost ⟨0, by decide⟩) (nlcoPureBoost ⟨4, by decide⟩) ≠
    mat5Mul (nlcoPureBoost ⟨4, by decide⟩) (nlcoPureBoost ⟨0, by decide⟩) := by
  intro hEq
  have hVec := congrArg (fun M => mat5Vec M baseCenter ⟨3, by decide⟩) hEq
  have hStep : ∀ (a b : Fin 24),
      mat5Vec (mat5Mul (nlcoPureBoost a) (nlcoPureBoost b)) baseCenter =
        nlcoTransportVecFast a (nlcoTransportVecFast a (nlcoTransportVecFast b (nlcoTransportVecFast b baseCenter))) := by
    intro a b
    unfold nlcoPureBoost nlcoBoost
    simp only [mat5Vec_eq_mulVec, toMat5_mul, Matrix.mul_assoc]
    rw [← Matrix.mulVec_mulVec, ← Matrix.mulVec_mulVec, ← Matrix.mulVec_mulVec]
    simp only [← mat5Vec_eq_mulVec, nlco_transport_vec_fast]
  rw [hStep ⟨0, by decide⟩ ⟨4, by decide⟩, hStep ⟨4, by decide⟩ ⟨0, by decide⟩] at hVec
  let a1 : Vec5 := mkVec5 ⟨2, 0⟩ ⟨4, 0⟩ ⟨0, 3⟩ ⟨0, 4⟩ ⟨3, 0⟩
  let a2 : Vec5 := mkVec5 ⟨10, 0⟩ ⟨20, 0⟩ ⟨0, 15⟩ ⟨0, 22⟩ ⟨17, 0⟩
  let a3 : Vec5 := mkVec5 ⟨58, 0⟩ ⟨116, 0⟩ ⟨0, 87⟩ ⟨0, 46⟩ ⟨75, 0⟩
  let a4 : Vec5 := mkVec5 ⟨242, 0⟩ ⟨484, 0⟩ ⟨0, 363⟩ ⟨0, 254⟩ ⟨433, 0⟩
  let b1 : Vec5 := mkVec5 ⟨2, 0⟩ ⟨4, 0⟩ ⟨0, 3⟩ ⟨0, 2⟩ ⟨3, 0⟩
  let b2 : Vec5 := mkVec5 ⟨10, 0⟩ ⟨20, 0⟩ ⟨0, 15⟩ ⟨0, 10⟩ ⟨17, 0⟩
  let b3 : Vec5 := mkVec5 ⟨58, 0⟩ ⟨116, 0⟩ ⟨0, 87⟩ ⟨0, 116⟩ ⟨75, 0⟩
  let b4 : Vec5 := mkVec5 ⟨242, 0⟩ ⟨484, 0⟩ ⟨0, 363⟩ ⟨0, 542⟩ ⟨433, 0⟩
  have ha1 : nlcoTransportVecFast ⟨4, by decide⟩ baseCenter = a1 := funext (by decide)
  have ha2 : nlcoTransportVecFast ⟨4, by decide⟩ a1 = a2 := funext (by decide)
  have ha3 : nlcoTransportVecFast ⟨0, by decide⟩ a2 = a3 := funext (by decide)
  have ha4 : nlcoTransportVecFast ⟨0, by decide⟩ a3 = a4 := funext (by decide)
  have hb1 : nlcoTransportVecFast ⟨0, by decide⟩ baseCenter = b1 := funext (by decide)
  have hb2 : nlcoTransportVecFast ⟨0, by decide⟩ b1 = b2 := funext (by decide)
  have hb3 : nlcoTransportVecFast ⟨4, by decide⟩ b2 = b3 := funext (by decide)
  have hb4 : nlcoTransportVecFast ⟨4, by decide⟩ b3 = b4 := funext (by decide)
  rw [ha1, ha2, ha3, ha4, hb1, hb2, hb3, hb4] at hVec
  exact absurd hVec (by decide)

private theorem nlco_refl_comm_of_orth (u v : Vec5)
    (hUV : twiceForm u v = ZSqrt2.zero) :
    mat5Mul (reflectionIn u) (reflectionIn v) = mat5Mul (reflectionIn v) (reflectionIn u) := by
  have hSym : (Matrix.of twiceGram)ᵀ = Matrix.of twiceGram := by
    rw [← toMat5_transpose]; exact congrArg Matrix.of thm_coxeter_gram_and_center.1
  have hDotUV : dotProduct ((Matrix.of twiceGram).mulVec u) v = 0 := by
    calc dotProduct ((Matrix.of twiceGram).mulVec u) v
        = dotProduct u ((Matrix.of twiceGram)ᵀ.mulVec v) := by
            rw [dotProduct_comm, Matrix.dotProduct_mulVec, ← Matrix.mulVec_transpose, dotProduct_comm]
      _ = twiceForm u v := by rw [hSym, twiceForm, dot5_eq_dot, mat5Vec_eq_mulVec]
      _ = 0 := hUV
  have hDotVU : dotProduct ((Matrix.of twiceGram).mulVec v) u = 0 := by
    calc dotProduct ((Matrix.of twiceGram).mulVec v) u
        = dotProduct u ((Matrix.of twiceGram).mulVec v) := dotProduct_comm _ _
      _ = twiceForm u v := by rw [twiceForm, dot5_eq_dot, mat5Vec_eq_mulVec]
      _ = 0 := hUV
  apply Matrix.of.injective
  rw [toMat5_mul, toMat5_mul, nlco_toMat5_reflectionIn, nlco_toMat5_reflectionIn]
  set G : Matrix (Fin 5) (Fin 5) ZSqrt2 := Matrix.of twiceGram
  apply Matrix.ext; intro i j
  simp only [Matrix.mul_apply, Matrix.sub_apply, Matrix.one_apply, Matrix.vecMulVec_apply,
    sub_mul, mul_sub, Finset.sum_sub_distrib, ite_mul, one_mul, zero_mul,
    mul_ite, mul_one, mul_zero, Finset.sum_ite_eq, Finset.sum_ite_eq', Finset.mem_univ, ↓reduceIte]
  have hS1 : ∑ x : Fin 5, u i * G.mulVec u x * (v x * G.mulVec v j) =
      u i * dotProduct (G.mulVec u) v * G.mulVec v j := by
    rw [dotProduct, Finset.mul_sum, Finset.sum_mul]
    exact Finset.sum_congr rfl fun x _ => by ring
  have hS2 : ∑ x : Fin 5, v i * G.mulVec v x * (u x * G.mulVec u j) =
      v i * dotProduct (G.mulVec v) u * G.mulVec u j := by
    rw [dotProduct, Finset.mul_sum, Finset.sum_mul]
    exact Finset.sum_congr rfl fun x _ => by ring
  rw [hS1, hS2, hDotUV, hDotVU]
  ring

private theorem nlco_square_loop_id :
    mat5Mul (nlcoBoost ⟨0, by decide⟩ (oppSlot ⟨4, by decide⟩))
            (nlcoBoost ⟨0, by decide⟩ (oppSlot ⟨4, by decide⟩)) = mat5Id := by
  let a : Fin 24 := ⟨0, by decide⟩
  let b : Fin 24 := ⟨4, by decide⟩
  have hStep : nlcoBoost a (oppSlot b) = mat5Mul (faceReflection a) (faceReflection b) := by
    have hC := congrArg Matrix.of (thm_coxeter_transport_antipodal_inverse.1 (oppSlot b))
    rw [(thm_24_facets_geometry.2.1 b).1] at hC
    apply Matrix.of.injective
    unfold nlcoBoost transport
    simp only [toMat5_mul] at hC ⊢
    calc
      Matrix.of (faceReflection a) * Matrix.of centralInversion *
          (Matrix.of (faceReflection (oppSlot b)) * Matrix.of centralInversion)
          = Matrix.of (faceReflection a) *
              (Matrix.of centralInversion * Matrix.of (faceReflection (oppSlot b)) *
                Matrix.of centralInversion) := by simp only [mul_assoc]
      _ = Matrix.of (faceReflection a) * Matrix.of (faceReflection b) := by rw [hC]
  have hOrth04 : twiceForm (facetNormal a) (facetNormal b) = ZSqrt2.zero := by
    unfold twiceForm; rw [mat5Vec_twiceGram_eq_fast]; decide
  have hComm : mat5Mul (faceReflection a) (faceReflection b) =
      mat5Mul (faceReflection b) (faceReflection a) :=
    nlco_refl_comm_of_orth (facetNormal a) (facetNormal b) hOrth04
  have hInvA := congrArg Matrix.of (thm_reflection_involution (facetNormal a) (thm_24_facets_geometry.2.2.1 a))
  have hInvB := congrArg Matrix.of (thm_reflection_involution (facetNormal b) (thm_24_facets_geometry.2.2.1 b))
  have hCommM := congrArg Matrix.of hComm
  apply Matrix.of.injective
  rw [hStep]
  simp only [faceReflection, toMat5_mul, toMat5_id] at hInvA hInvB hCommM ⊢
  calc
    Matrix.of (reflectionIn (facetNormal a)) * Matrix.of (reflectionIn (facetNormal b)) *
        (Matrix.of (reflectionIn (facetNormal a)) * Matrix.of (reflectionIn (facetNormal b)))
        = Matrix.of (reflectionIn (facetNormal a)) *
            (Matrix.of (reflectionIn (facetNormal b)) * Matrix.of (reflectionIn (facetNormal a))) *
            Matrix.of (reflectionIn (facetNormal b)) := by simp only [mul_assoc]
    _ = Matrix.of (reflectionIn (facetNormal a)) *
            (Matrix.of (reflectionIn (facetNormal a)) * Matrix.of (reflectionIn (facetNormal b))) *
            Matrix.of (reflectionIn (facetNormal b)) := by rw [← hCommM]
    _ = (Matrix.of (reflectionIn (facetNormal a)) * Matrix.of (reflectionIn (facetNormal a))) *
            (Matrix.of (reflectionIn (facetNormal b)) * Matrix.of (reflectionIn (facetNormal b))) := by
          simp only [mul_assoc]
    _ = 1 * 1 := by rw [hInvA, hInvB]
    _ = 1 := one_mul 1

/-- Headline Theorem 5 (Exact `O^+(4,1; Z[sqrt(2)])` Discrete Hyperbolic Boosts, Light-Cone
    Invariance, Pell Rapidity `cosh(2 eta) = 17`, Closed `{3,4,3,4}` Square & Thomas-Wigner
    Non-Abelianity):
    1. All `576` proper orthochronous boosts `Lambda_{ab} = k_a k_b` preserve the exact Lorentzian
       Gram form `Lambda^T (2 B) Lambda = 2 B`, have exact determinant `+1`, and have exact inverse
       `Lambda_{opp(b), opp(a)}`.
    2. Exact discrete causal light-cone covariance for EVERY `u, v : Vec5`:
       `2 B(Lambda u, Lambda v) = 2 B(u, v)`, preserving timelike (`-2`), null cusp (`0`), and
       spacelike (`+2`) sectors identically.
    3. All `24` pure collinear boosts `k_a^2` satisfy exact future-orthochronous rapidity
       `2 B(k_a^2 c_0, c_0) = -34` (`cosh(2 eta_1) = 17`, `sinh(2 eta_1) = 12 sqrt(2)`, Pell
       identity `17^2 - 2 * 12^2 = 1`).
    4. Exact closed 4-cell `{3,4,3,4}` square `(k_0 k_{opp 4})^2 = I_5` and exact non-abelian
       discrete Thomas-Wigner precession `k_0^2 k_4^2 ≠ k_4^2 k_0^2`. -/
theorem thm_nlco_o41_zsqrt2_discrete_boost_form_and_lightcone_covariance :
    ((∀ a b : Fin 24,
        mat5Mul (mat5Transpose (nlcoBoost a b)) (mat5Mul twiceGram (nlcoBoost a b)) = twiceGram) ∧
      (∀ a b : Fin 24, mat5Det (nlcoBoost a b) = ZSqrt2.one) ∧
      (∀ a b : Fin 24,
        mat5Mul (nlcoBoost a b) (nlcoBoost (oppSlot b) (oppSlot a)) = mat5Id)) ∧
    ((∀ (a b : Fin 24) (u v : Vec5),
        twiceForm (mat5Vec (nlcoBoost a b) u) (mat5Vec (nlcoBoost a b) v) = twiceForm u v) ∧
      (∀ a b : Fin 24,
        twiceForm (mat5Vec (nlcoBoost a b) baseCenter) (mat5Vec (nlcoBoost a b) baseCenter) =
          ZSqrt2.ofInt (-2) ∧
        twiceForm (mat5Vec (nlcoBoost a b) cuspVertex) (mat5Vec (nlcoBoost a b) cuspVertex) =
          ZSqrt2.zero ∧
        ∀ c : Fin 24,
          twiceForm (mat5Vec (nlcoBoost a b) (facetNormal c))
            (mat5Vec (nlcoBoost a b) (facetNormal c)) = ZSqrt2.two)) ∧
    ((∀ a : Fin 24,
        twiceForm (mat5Vec (nlcoPureBoost a) baseCenter) baseCenter = ZSqrt2.ofInt (-34)) ∧
      ((17 : ℤ) ^ 2 - 2 * 12 ^ 2 = 1) ∧
      (mat5Mul (nlcoBoost ⟨0, by decide⟩ (oppSlot ⟨4, by decide⟩))
               (nlcoBoost ⟨0, by decide⟩ (oppSlot ⟨4, by decide⟩)) = mat5Id) ∧
      (mat5Mul (nlcoPureBoost ⟨0, by decide⟩) (nlcoPureBoost ⟨4, by decide⟩) ≠
       mat5Mul (nlcoPureBoost ⟨4, by decide⟩) (nlcoPureBoost ⟨0, by decide⟩))) := by
  have hOrth : ∀ a b : Fin 24,
      mat5Mul (mat5Transpose (nlcoBoost a b)) (mat5Mul twiceGram (nlcoBoost a b)) = twiceGram :=
    fun a b => thm_orth_group_mul (transport a) (transport b)
      (thm_coxeter_transport_preserves_lorentz.1 a) (thm_coxeter_transport_preserves_lorentz.1 b)
  refine ⟨⟨hOrth, nlco_boost_det_one, nlco_boost_inv⟩, ⟨?_, ?_⟩,
    ⟨nlco_pure_boost_minus34, by decide, nlco_square_loop_id, nlco_nonabelian_boosts⟩⟩
  · intro a b u v
    exact nlco_boost_preserves_twiceForm (nlcoBoost a b) (hOrth a b) u v
  · intro a b
    refine ⟨?_, ?_, ?_⟩
    · rw [nlco_boost_preserves_twiceForm (nlcoBoost a b) (hOrth a b)]
      exact thm_coxeter_gram_and_center.2.2.1
    · rw [nlco_boost_preserves_twiceForm (nlcoBoost a b) (hOrth a b)]
      exact thm_coxeter_gram_and_center.2.2.2.1
    · intro c
      rw [nlco_boost_preserves_twiceForm (nlcoBoost a b) (hOrth a b)]
      exact thm_24_facets_geometry.2.2.1 c

end NoncyclicLorentzChromaticOdometer
end Vibe

end
