module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Complex.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Pow.Real
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.Rat.Defs
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Loopy D4 Horosphere Triangle Shift Gauged Spin(7) SMG Scaling and Massless Overlap Chiral Algebra

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) Exact `D_4` root-system and equilateral 3-cycle census (`24` minimal roots of squared norm `2`,
    `8` root-triangle partners per root giving `192` ordered pairs, `96` incident root triangles per vertex,
    and `32` root-labelled equilateral 3-cycles per site, yielding `32 * N` root triangles on any `N`-site
    periodic `D_4` quotient (matching simple vertex-triple triangles strictly on 2-cycle-free quotients such
    as `N = 128` `[4, 4, 4, 4]`) vs `0` triangles on any bipartite graph), exact Binder cumulant universal
    limits (`U_4 = 1 - m_4 / (3 m_2^2)` equals `2/3` ordered, `0` Gaussian, and `<= 2/3` for every ensemble),
    and exact monotonicity of the Bethe-Peierls critical threshold (`beta_c^loopy > beta_c^BP` for `0 < z_eff < z_h - 1`);
(2) Exact local `SU(2)_L` matrix gauge invariance of the two-site rotor-link scalar product
    `L_H(x, y) = Re(phi_x^dag U_{xy} phi_y)`, bidoublet trace `Re Tr(Phi_x^dag U_{xy} Phi_y)`, and triangular
    Wilson plaquette `Re Tr(U_{xy} U_{yz} U_{zx})` under arbitrary local unitaries (with un-gauged control),
    paired with finite-size scaling exponent separation for `chi(N) = C * N^alpha` across `N = 8 -> 32`;
(3) Exact operator-algebraic Ginsparg-Wilson identity `D_ov gamma_5 + gamma_5 D_ov = D_ov gamma_5 D_ov`
    for `D_ov = 1 + gamma_5 S` (`gamma_5^2 = 1`, `S^2 = 1`), modified chirality `gamma_hat_5 = -S`, idempotent
    chiral projectors `P_hat_L` and `P_R`, Lüscher intertwining `D_ov P_hat_L = P_R D_ov`, exact Lüscher
    gauge-transformation determinant cocycle (with explicit matrix witness), and exact SM `16_L` hypercharge sums.

Does not prove: Finite-volume `N <= 128` Monte Carlo convergence to `N -> infty`, full `2^(4N)` unquenched many-body `Spin(7)` SMG, or non-perturbative finite-lattice `U(1)_Y` overlap phase cancellation.
- Theorem 1: Thermodynamic-limit critical exponent `nu` of loopy `D_4` horospheres beyond finite-volume `N <= 128`
  strip-complex Monte Carlo or full dynamical 5D `{3, 3, 3, 4, 3}` spatial-plaquette simulations.
- Theorem 2: Unquenched `2^(4N)` many-body fermion diagonalization beyond the two-site cluster `Spin(7)` SMG
  proxy or finite-size scaling past `N = 32` with dynamical many-body fermions.
- Theorem 3: Elimination of the finite-volume (`V = 4, 9`) massless overlap `U(1)_Y` complex determinant phase
  dispersion on rough lattice gauge backgrounds or construction of a local infinite-volume Lüscher measure current.

Headline theorems:
1. `Vibe.LoopyD4HorosphereGaugedSMGAndOverlapPfaffian.thm_ld4_loopy_horosphere_binder_and_tree_shift_bound`
2. `Vibe.LoopyD4HorosphereGaugedSMGAndOverlapPfaffian.thm_ld4_gauged_smg_fss_exponent_separation`
3. `Vibe.LoopyD4HorosphereGaugedSMGAndOverlapPfaffian.thm_ld4_ginsparg_wilson_overlap_chiral_projectors_and_luscher_cocycle`
-/

@[expose] public section

noncomputable section

namespace Vibe
namespace LoopyD4HorosphereGaugedSMGAndOverlapPfaffian

set_option autoImplicit false
set_option relaxedAutoImplicit false
set_option linter.unusedVariables true
set_option linter.unusedTactic true

open scoped BigOperators Matrix

/-! ## Section 1: Loopy `D_4` Triangle Census, Binder Cumulant Limits, and Cavity Shift Monotonicity -/

/-- Explicit list of all `24` minimal `D_4` root vectors `{+-e_i +- e_j : 0 <= i < j < 4}` in `Z^4`. -/
def d4RootList : List (Fin 4 → ℤ) :=
  [ ![ 1,  1,  0,  0], ![ 1, -1,  0,  0], ![-1,  1,  0,  0], ![-1, -1,  0,  0],
    ![ 1,  0,  1,  0], ![ 1,  0, -1,  0], ![-1,  0,  1,  0], ![-1,  0, -1,  0],
    ![ 1,  0,  0,  1], ![ 1,  0,  0, -1], ![-1,  0,  0,  1], ![-1,  0,  0, -1],
    ![ 0,  1,  1,  0], ![ 0,  1, -1,  0], ![ 0, -1,  1,  0], ![ 0, -1, -1,  0],
    ![ 0,  1,  0,  1], ![ 0,  1,  0, -1], ![ 0, -1,  0,  1], ![ 0, -1,  0, -1],
    ![ 0,  0,  1,  1], ![ 0,  0,  1, -1], ![ 0,  0, -1,  1], ![ 0,  0, -1, -1] ]

/-- Finite set of all `24` minimal `D_4` root vectors. -/
def d4RootFinset : Finset (Fin 4 → ℤ) :=
  d4RootList.toFinset

/-- Squared Euclidean norm `sum_{mu : Fin 4} (r mu)^2` of an integer vector in `Z^4`. -/
def d4NormSq (r : Fin 4 → ℤ) : ℤ :=
  ∑ μ : Fin 4, (r μ) ^ 2

/-- Euclidean inner product `sum_{mu : Fin 4} r mu * s mu` on `Z^4`. -/
def d4RootDot (r s : Fin 4 → ℤ) : ℤ :=
  ∑ μ : Fin 4, r μ * s μ

/-- Componentwise sum `r + s` of two vectors in `Z^4`. -/
def d4RootSum (r s : Fin 4 → ℤ) : Fin 4 → ℤ :=
  fun μ => r μ + s μ

/-- Total root-labelled equilateral 3-cycles (`32 * N`) on an `N`-site periodic `D_4` horosphere
    complex (`32` root triangles per site = `96` incident root triangles per vertex divided by `3`
    vertices per triangle). This equals the simple vertex-triple triangle count strictly on
    2-cycle-free quotients such as `N = 128` (`[4, 4, 4, 4]`), whereas smaller period-2 quotients
    (`N = 8, 16, 32, 64`) collapse multiple root-labelled 3-cycles onto fewer simple vertex triples. -/
def d4TotalTriangles (N : ℕ) : ℕ :=
  32 * N

/-- Universal fourth-order Binder cumulant `U_4(m_2, m_4) = 1 - m_4 / (3 m_2^2)`. -/
def binderCumulant (m2 m4 : ℝ) : ℝ :=
  1 - m4 / (3 * m2 ^ 2)

/-- Linearized cavity branching eigenvalue `z_eff * u^2` governing horosphere `Z_2` ordering. -/
def cavityBranchingEigenvalue (zEff u : ℝ) : ℝ :=
  zEff * u ^ 2

private lemma d4RootList_nodup : d4RootList.Nodup := by
  decide

private lemma d4RootFinset_card : d4RootFinset.card = 24 := by
  unfold d4RootFinset
  rw [List.toFinset_card_of_nodup d4RootList_nodup]
  rfl

private lemma int_sq_le_two (x : ℤ) (hx : x ^ 2 ≤ 2) : x = -1 ∨ x = 0 ∨ x = 1 := by
  have hLower : -1 ≤ x := by nlinarith
  have hUpper : x ≤ 1 := by nlinarith
  omega

private lemma vec4_eq_of_coords (r : Fin 4 → ℤ) (a b c d : ℤ)
    (h0 : r 0 = a) (h1 : r 1 = b) (h2 : r 2 = c) (h3 : r 3 = d) :
    r = ![a, b, c, d] := by
  ext μ
  fin_cases μ <;> assumption

private lemma mem_d4RootFinset_iff (r : Fin 4 → ℤ) :
    r ∈ d4RootFinset ↔ d4NormSq r = 2 := by
  unfold d4RootFinset
  rw [List.mem_toFinset]
  constructor
  · intro hr
    have hAll : ∀ v ∈ d4RootList, d4NormSq v = 2 := by decide
    exact hAll r hr
  · intro hNorm
    have hExp : (r 0) ^ 2 + (r 1) ^ 2 + (r 2) ^ 2 + (r 3) ^ 2 = 2 := by
      simpa only [d4NormSq, Fin.sum_univ_four] using hNorm
    have h0 : r 0 = -1 ∨ r 0 = 0 ∨ r 0 = 1 := int_sq_le_two (r 0) (by nlinarith)
    have h1 : r 1 = -1 ∨ r 1 = 0 ∨ r 1 = 1 := int_sq_le_two (r 1) (by nlinarith)
    have h2 : r 2 = -1 ∨ r 2 = 0 ∨ r 2 = 1 := int_sq_le_two (r 2) (by nlinarith)
    have h3 : r 3 = -1 ∨ r 3 = 0 ∨ r 3 = 1 := int_sq_le_two (r 3) (by nlinarith)
    rcases h0 with h0 | h0 | h0 <;>
    rcases h1 with h1 | h1 | h1 <;>
    rcases h2 with h2 | h2 | h2 <;>
    rcases h3 with h3 | h3 | h3 <;>
    solve
    | (rw [h0, h1, h2, h3] at hExp; exfalso; revert hExp; decide)
    | (rw [vec4_eq_of_coords r _ _ _ _ h0 h1 h2 h3]; decide)

private lemma d4RootSum_mem_iff_dot_neg_one (r s : Fin 4 → ℤ)
    (hr : r ∈ d4RootFinset) (hs : s ∈ d4RootFinset) :
    d4RootSum r s ∈ d4RootFinset ↔ d4RootDot r s = -1 := by
  rw [mem_d4RootFinset_iff] at hr hs ⊢
  have hNormExp : d4NormSq (d4RootSum r s) = d4NormSq r + d4NormSq s + 2 * d4RootDot r s := by
    unfold d4NormSq d4RootSum d4RootDot
    simp only [Fin.sum_univ_four]
    ring
  rw [hNormExp, hr, hs]
  omega

private lemma d4Root_triangle_partner_count :
    (∀ r ∈ d4RootFinset,
      (d4RootFinset.filter (fun s => d4RootSum r s ∈ d4RootFinset)).card = 8) ∧
    (∑ r ∈ d4RootFinset,
      (d4RootFinset.filter (fun s => d4RootSum r s ∈ d4RootFinset)).card = 192) := by
  have hListPartner : ∀ r ∈ d4RootList,
      (d4RootList.filter (fun s => decide (d4RootDot r s = -1))).length = 8 := by
    decide
  have hCard : ∀ r ∈ d4RootFinset,
      (d4RootFinset.filter (fun s => d4RootSum r s ∈ d4RootFinset)).card = 8 := by
    intro r hr
    have hrList : r ∈ d4RootList := by
      simpa only [d4RootFinset, List.mem_toFinset] using hr
    have hFilterEq :
        d4RootFinset.filter (fun s => d4RootSum r s ∈ d4RootFinset) =
          (d4RootList.filter (fun s => decide (d4RootDot r s = -1))).toFinset := by
      ext s
      simp only [Finset.mem_filter, d4RootFinset, List.mem_toFinset, List.mem_filter,
        decide_eq_true_eq]
      constructor
      · intro ⟨hs, hSum⟩
        have hsF : s ∈ d4RootFinset := by
          simpa only [d4RootFinset, List.mem_toFinset] using hs
        exact ⟨hs, (d4RootSum_mem_iff_dot_neg_one r s hr hsF).mp (by
          simpa only [d4RootFinset, List.mem_toFinset] using hSum)⟩
      · intro ⟨hs, hDot⟩
        have hsF : s ∈ d4RootFinset := by
          simpa only [d4RootFinset, List.mem_toFinset] using hs
        have hSumF : d4RootSum r s ∈ d4RootFinset :=
          (d4RootSum_mem_iff_dot_neg_one r s hr hsF).mpr hDot
        exact ⟨hs, by simpa only [d4RootFinset, List.mem_toFinset] using hSumF⟩
    rw [hFilterEq, List.toFinset_card_of_nodup (d4RootList_nodup.filter _)]
    exact hListPartner r hrList
  refine ⟨hCard, ?_⟩
  calc
    ∑ r ∈ d4RootFinset, (d4RootFinset.filter (fun s => d4RootSum r s ∈ d4RootFinset)).card
        = ∑ _r ∈ d4RootFinset, 8 := by
            refine Finset.sum_congr rfl ?_
            intro r hr
            exact hCard r hr
    _ = 192 := by
          rw [Finset.sum_const, d4RootFinset_card]
          norm_num

private lemma bipartite_graph_has_zero_triangles {V : Type*} (adj : V → V → Prop)
    (color : V → Bool) (hBip : ∀ u v, adj u v → color u ≠ color v) :
    ∀ u v w : V, ¬(adj u v ∧ adj v w ∧ adj w u) := by
  intro u v w ⟨huv, hvw, hwu⟩
  have h1 : color u ≠ color v := hBip u v huv
  have h2 : color v ≠ color w := hBip v w hvw
  have h3 : color w ≠ color u := hBip w u hwu
  cases hcu : color u <;> cases hcv : color v <;> cases hcw : color w <;> simp_all

private lemma binderCumulant_limits_and_ensemble_bound :
    (∀ m2 : ℝ, 0 < m2 → binderCumulant m2 (m2 ^ 2) = 2 / 3) ∧
    (∀ m2 : ℝ, 0 < m2 → binderCumulant m2 (3 * m2 ^ 2) = 0) ∧
    (∀ (m2 m4a m4b : ℝ), 0 < m2 → m4a < m4b →
      binderCumulant m2 m4b < binderCumulant m2 m4a) ∧
    (∀ (m2 m4 : ℝ), 0 < m2 → m4 < 3 * m2 ^ 2 → 0 < binderCumulant m2 m4) ∧
    (∀ {ι : Type*} [Fintype ι] (w x : ι → ℝ),
      (∀ i, 0 ≤ w i) → (∑ i : ι, w i = 1) →
      let m2 := ∑ i : ι, w i * (x i) ^ 2
      let m4 := ∑ i : ι, w i * (x i) ^ 4
      m2 ^ 2 ≤ m4 ∧ (0 < m2 → binderCumulant m2 m4 ≤ 2 / 3)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro m2 hm2
    unfold binderCumulant
    have hNe : m2 ^ 2 ≠ 0 := pow_ne_zero 2 (ne_of_gt hm2)
    field_simp [hNe]
    ring
  · intro m2 hm2
    unfold binderCumulant
    have hNe : m2 ^ 2 ≠ 0 := pow_ne_zero 2 (ne_of_gt hm2)
    field_simp [hNe]
    ring
  · intro m2 m4a m4b hm2 hlt
    unfold binderCumulant
    have hDenPos : 0 < 3 * m2 ^ 2 := by positivity
    have hDivLt : m4a / (3 * m2 ^ 2) < m4b / (3 * m2 ^ 2) :=
      div_lt_div_of_pos_right hlt hDenPos
    linarith
  · intro m2 m4 hm2 hlt
    unfold binderCumulant
    have hDenPos : 0 < 3 * m2 ^ 2 := by positivity
    have hDivLt : m4 / (3 * m2 ^ 2) < 1 := by
      rw [div_lt_one hDenPos]
      exact hlt
    linarith
  · intro ι _ w x hw hSum1
    dsimp only
    set m2 : ℝ := ∑ i : ι, w i * (x i) ^ 2
    set m4 : ℝ := ∑ i : ι, w i * (x i) ^ 4
    have hVarNonneg : 0 ≤ ∑ i : ι, w i * ((x i) ^ 2 - m2) ^ 2 := by
      refine Finset.sum_nonneg ?_
      intro i _
      exact mul_nonneg (hw i) (sq_nonneg _)
    have hVarEq : ∑ i : ι, w i * ((x i) ^ 2 - m2) ^ 2 = m4 - m2 ^ 2 := by
      calc
        ∑ i : ι, w i * ((x i) ^ 2 - m2) ^ 2
            = ∑ i : ι, (w i * (x i) ^ 4 - (2 * m2) * (w i * (x i) ^ 2) + m2 ^ 2 * w i) := by
                refine Finset.sum_congr rfl ?_
                intro i _
                ring
        _ = (∑ i : ι, w i * (x i) ^ 4) -
              (∑ i : ι, (2 * m2) * (w i * (x i) ^ 2)) +
              (∑ i : ι, m2 ^ 2 * w i) := by
                rw [Finset.sum_add_distrib, Finset.sum_sub_distrib]
        _ = m4 - (2 * m2) * m2 + m2 ^ 2 * (∑ i : ι, w i) := by
              rw [← Finset.mul_sum, ← Finset.mul_sum]
        _ = m4 - m2 ^ 2 := by
              rw [hSum1]
              ring
    have hMomentIneq : m2 ^ 2 ≤ m4 := by linarith
    refine ⟨hMomentIneq, ?_⟩
    intro hm2
    unfold binderCumulant
    have hDenPos : 0 < 3 * m2 ^ 2 := by positivity
    have hDivGe : m2 ^ 2 / (3 * m2 ^ 2) ≤ m4 / (3 * m2 ^ 2) :=
      div_le_div_of_nonneg_right hMomentIneq (le_of_lt hDenPos)
    have hOneThird : m2 ^ 2 / (3 * m2 ^ 2) = 1 / 3 := by
      have hNe : m2 ^ 2 ≠ 0 := pow_ne_zero 2 (ne_of_gt hm2)
      field_simp [hNe]
    linarith

private lemma cavity_threshold_shift_monotone :
    (∀ zEff u : ℝ, 0 < zEff →
      (cavityBranchingEigenvalue zEff u = 1 ↔ u ^ 2 = 1 / zEff) ∧
      (1 < cavityBranchingEigenvalue zEff u ↔ 1 / zEff < u ^ 2)) ∧
    (∀ (zH : ℕ) (zEff : ℝ), 2 ≤ zH → 0 < zEff → zEff < (zH : ℝ) - 1 →
      1 / ((zH : ℝ) - 1) < 1 / zEff ∧
      cavityBranchingEigenvalue ((zH : ℝ) - 1) (1 / Real.sqrt ((zH : ℝ) - 1)) = 1 ∧
      cavityBranchingEigenvalue zEff (1 / Real.sqrt ((zH : ℝ) - 1)) < 1) ∧
    (∀ (zH : ℕ) (zEff : ℝ) (u : ℝ → ℝ),
      2 ≤ zH → 0 < zEff → zEff < (zH : ℝ) - 1 →
      (∀ x y : ℝ, 0 ≤ x → x < y → u x < u y) →
      ∀ (βBP βLoopy : ℝ), 0 ≤ βBP → 0 ≤ βLoopy → 0 ≤ u βBP → 0 ≤ u βLoopy →
        cavityBranchingEigenvalue ((zH : ℝ) - 1) (u βBP) = 1 →
        cavityBranchingEigenvalue zEff (u βLoopy) = 1 →
        βBP < βLoopy ∧ 0 < βLoopy - βBP) ∧
    (1 / ((24 : ℝ) - 1) = (1 / 23 : ℝ) ∧
      (1 / 23 : ℝ) < 1 / 22 ∧
      cavityBranchingEigenvalue 23 (1 / Real.sqrt 23) = 1 ∧
      cavityBranchingEigenvalue 22 (1 / Real.sqrt 23) = 22 / 23 ∧
      cavityBranchingEigenvalue 22 (1 / Real.sqrt 23) < 1) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro zEff u hzPos
    unfold cavityBranchingEigenvalue
    have hzNe : zEff ≠ 0 := ne_of_gt hzPos
    constructor
    · constructor
      · intro hEq
        field_simp [hzNe]
        linarith
      · intro hEq
        rw [hEq]
        field_simp [hzNe]
    · constructor
      · intro hLt
        rw [div_lt_iff₀ hzPos]
        linarith
      · intro hLt
        rw [div_lt_iff₀ hzPos] at hLt
        linarith
  · intro zH zEff hzH hzEffPos hzEffLt
    have hzReal : (2 : ℝ) ≤ (zH : ℝ) := by exact_mod_cast hzH
    have hzBPPos : (0 : ℝ) < (zH : ℝ) - 1 := by linarith
    have hInvLt : 1 / ((zH : ℝ) - 1) < 1 / zEff :=
      one_div_lt_one_div_of_lt hzEffPos hzEffLt
    have hSq : (Real.sqrt ((zH : ℝ) - 1)) ^ 2 = (zH : ℝ) - 1 :=
      Real.sq_sqrt (le_of_lt hzBPPos)
    have hBPNe : (zH : ℝ) - 1 ≠ 0 := ne_of_gt hzBPPos
    have hEqBP : cavityBranchingEigenvalue ((zH : ℝ) - 1) (1 / Real.sqrt ((zH : ℝ) - 1)) = 1 := by
      unfold cavityBranchingEigenvalue
      rw [div_pow, one_pow, hSq]
      field_simp [hBPNe]
    have hSubCrit : cavityBranchingEigenvalue zEff (1 / Real.sqrt ((zH : ℝ) - 1)) < 1 := by
      unfold cavityBranchingEigenvalue
      rw [div_pow, one_pow, hSq]
      rw [mul_one_div, div_lt_one hzBPPos]
      exact hzEffLt
    exact ⟨hInvLt, hEqBP, hSubCrit⟩
  · intro zH zEff u hzH hzEffPos hzEffLt hMono βBP βLoopy hβBP hβLoopy huBP huLoopy hEqBP hEqLoopy
    have hzReal : (2 : ℝ) ≤ (zH : ℝ) := by exact_mod_cast hzH
    have hzBPPos : (0 : ℝ) < (zH : ℝ) - 1 := by linarith
    unfold cavityBranchingEigenvalue at hEqBP hEqLoopy
    have hSqBP : (u βBP) ^ 2 = 1 / ((zH : ℝ) - 1) := by
      have hNe : (zH : ℝ) - 1 ≠ 0 := ne_of_gt hzBPPos
      field_simp [hNe]
      linarith
    have hSqLoopy : (u βLoopy) ^ 2 = 1 / zEff := by
      have hNe : zEff ≠ 0 := ne_of_gt hzEffPos
      field_simp [hNe]
      linarith
    have hSqLt : (u βBP) ^ 2 < (u βLoopy) ^ 2 := by
      rw [hSqBP, hSqLoopy]
      exact one_div_lt_one_div_of_lt hzEffPos hzEffLt
    have huLt : u βBP < u βLoopy := by nlinarith
    have hβLt : βBP < βLoopy := by
      by_contra hNotLt
      have hGe : βLoopy ≤ βBP := le_of_not_gt hNotLt
      rcases eq_or_lt_of_le hGe with rfl | hGt
      · exact lt_irrefl _ huLt
      · exact lt_asymm huLt (hMono βLoopy βBP hβLoopy hGt)
    exact ⟨hβLt, by linarith⟩
  · have hSq23 : (Real.sqrt 23) ^ 2 = 23 := Real.sq_sqrt (by norm_num)
    refine ⟨by norm_num, by norm_num, ?_, ?_, ?_⟩
    · unfold cavityBranchingEigenvalue
      rw [div_pow, one_pow, hSq23]
      norm_num
    · unfold cavityBranchingEigenvalue
      rw [div_pow, one_pow, hSq23]
      norm_num
    · unfold cavityBranchingEigenvalue
      rw [div_pow, one_pow, hSq23]
      norm_num

/-- **Headline Theorem 1:** Exact `D_4` equilateral triangle census, Binder cumulant universal limits,
    and Bethe-Peierls cavity-threshold upward shift monotonicity.
    1. `d4RootFinset` has exact cardinality `24` (`d4NormSq r = 2`), two roots `r, s in D_4` close an
       equilateral triangle `r + s in D_4` iff `r . s = -1`, every root has exactly `8` triangle partners
       (`192` ordered pairs = `2 * 96` incident root triangles per vertex = `3 * 32` per site), yielding
       `32 * N` root-labelled equilateral 3-cycles on an `N`-site periodic `D_4` complex (`256, 512, 1024,
       2048, 4096` for `N = 8, 16, 32, 64, 128`, matching simple vertex-triple triangles strictly on
       2-cycle-free quotients such as `N = 128` `[4, 4, 4, 4]`), whereas any bipartite graph carries
       identically `0` triangles (`0 < 32 * N`).
    2. The universal Binder cumulant `U_4(m_2, m_4) = 1 - m_4 / (3 m_2^2)` equals `2 / 3` in an ordered
       pure-state phase (`m_4 = m_2^2`), `0` in a Gaussian disordered phase (`m_4 = 3 m_2^2`), strictly
       separates ordered from disordered phases (`0 < 2 / 3`, strictly decreasing in `m_4`), and obeys
       `m_2^2 <= m_4` and `U_4 <= 2 / 3` for every finite probability ensemble.
    3. Whenever finite-loop correlations reduce effective cavity branching `0 < z_eff < z_h - 1`, the
       critical threshold `u_c^2 = 1 / z_eff` strictly exceeds the Bethe-Peierls tree bound `1 / (z_h - 1)`,
       making the Bethe-Peierls critical point strictly subcritical (`z_eff / (z_h - 1) < 1`) and forcing
       a strictly positive upward coupling shift `beta_c^loopy > beta_c^BP` (`Delta beta_c > 0`) for every
       strictly monotone plaquette map `u` (specialized to `D_4` `z_h = 24`, `1 / 23 < 1 / 22`). -/
theorem thm_ld4_loopy_horosphere_binder_and_tree_shift_bound :
    (d4RootFinset.card = 24 ∧
      (∀ r : Fin 4 → ℤ, r ∈ d4RootFinset ↔ d4NormSq r = 2) ∧
      (∀ r s : Fin 4 → ℤ, r ∈ d4RootFinset → s ∈ d4RootFinset →
        (d4RootSum r s ∈ d4RootFinset ↔ d4RootDot r s = -1)) ∧
      (∀ r ∈ d4RootFinset,
        (d4RootFinset.filter (fun s => d4RootSum r s ∈ d4RootFinset)).card = 8) ∧
      (∑ r ∈ d4RootFinset,
        (d4RootFinset.filter (fun s => d4RootSum r s ∈ d4RootFinset)).card = 192) ∧
      (2 * 96 = 192 ∧ 3 * 32 = 96 ∧
        d4TotalTriangles 8 = 256 ∧ d4TotalTriangles 16 = 512 ∧
        d4TotalTriangles 32 = 1024 ∧ d4TotalTriangles 64 = 2048 ∧
        d4TotalTriangles 128 = 4096 ∧
        ∀ N : ℕ, 1 ≤ N → 0 < d4TotalTriangles N) ∧
      (∀ {V : Type*} (adj : V → V → Prop) (color : V → Bool),
        (∀ u v, adj u v → color u ≠ color v) →
        ∀ u v w : V, ¬(adj u v ∧ adj v w ∧ adj w u))) ∧
    ((∀ m2 : ℝ, 0 < m2 → binderCumulant m2 (m2 ^ 2) = 2 / 3) ∧
      (∀ m2 : ℝ, 0 < m2 → binderCumulant m2 (3 * m2 ^ 2) = 0) ∧
      ((0 : ℝ) < 2 / 3) ∧
      (∀ (m2 m4a m4b : ℝ), 0 < m2 → m4a < m4b →
        binderCumulant m2 m4b < binderCumulant m2 m4a) ∧
      (∀ (m2 m4 : ℝ), 0 < m2 → m4 < 3 * m2 ^ 2 → 0 < binderCumulant m2 m4) ∧
      (∀ {ι : Type*} [Fintype ι] (w x : ι → ℝ),
        (∀ i, 0 ≤ w i) → (∑ i : ι, w i = 1) →
        let m2 := ∑ i : ι, w i * (x i) ^ 2
        let m4 := ∑ i : ι, w i * (x i) ^ 4
        m2 ^ 2 ≤ m4 ∧ (0 < m2 → binderCumulant m2 m4 ≤ 2 / 3))) ∧
    ((∀ zEff u : ℝ, 0 < zEff →
        (cavityBranchingEigenvalue zEff u = 1 ↔ u ^ 2 = 1 / zEff) ∧
        (1 < cavityBranchingEigenvalue zEff u ↔ 1 / zEff < u ^ 2)) ∧
      (∀ (zH : ℕ) (zEff : ℝ), 2 ≤ zH → 0 < zEff → zEff < (zH : ℝ) - 1 →
        1 / ((zH : ℝ) - 1) < 1 / zEff ∧
        cavityBranchingEigenvalue ((zH : ℝ) - 1) (1 / Real.sqrt ((zH : ℝ) - 1)) = 1 ∧
        cavityBranchingEigenvalue zEff (1 / Real.sqrt ((zH : ℝ) - 1)) < 1) ∧
      (∀ (zH : ℕ) (zEff : ℝ) (u : ℝ → ℝ),
        2 ≤ zH → 0 < zEff → zEff < (zH : ℝ) - 1 →
        (∀ x y : ℝ, 0 ≤ x → x < y → u x < u y) →
        ∀ (βBP βLoopy : ℝ), 0 ≤ βBP → 0 ≤ βLoopy → 0 ≤ u βBP → 0 ≤ u βLoopy →
          cavityBranchingEigenvalue ((zH : ℝ) - 1) (u βBP) = 1 →
          cavityBranchingEigenvalue zEff (u βLoopy) = 1 →
          βBP < βLoopy ∧ 0 < βLoopy - βBP) ∧
      (1 / ((24 : ℝ) - 1) = (1 / 23 : ℝ) ∧
        (1 / 23 : ℝ) < 1 / 22 ∧
        cavityBranchingEigenvalue 23 (1 / Real.sqrt 23) = 1 ∧
        cavityBranchingEigenvalue 22 (1 / Real.sqrt 23) = 22 / 23 ∧
        cavityBranchingEigenvalue 22 (1 / Real.sqrt 23) < 1)) := by
  obtain ⟨hPartner8, hSum192⟩ := d4Root_triangle_partner_count
  obtain ⟨hOrd, hGauss, hDec, hPos, hEns⟩ := binderCumulant_limits_and_ensemble_bound
  refine ⟨⟨d4RootFinset_card, mem_d4RootFinset_iff, d4RootSum_mem_iff_dot_neg_one,
    hPartner8, hSum192, ?_, ?_⟩,
    ⟨hOrd, hGauss, by norm_num, hDec, hPos, hEns⟩,
    cavity_threshold_shift_monotone⟩
  · refine ⟨by norm_num, by norm_num, rfl, rfl, rfl, rfl, rfl, ?_⟩
    intro N hN
    unfold d4TotalTriangles
    omega
  · intro V adj color hBip
    exact bipartite_graph_has_zero_triangles adj color hBip

/-! ## Section 2: Local `SU(2)_L` Gauge Invariance and Finite-Size Scaling Exponent Separation -/

/-- Two-site gauged rotor-link scalar product `L_H(x, y) = Re(phi_x^dag U_{xy} phi_y)` for
    two-component `SU(2)_L` spinors/rotors `phi_x, phi_y : Fin 2 -> C` and link `U : Matrix (Fin 2) (Fin 2) C`. -/
def rotorLinkScalarProduct (phiX : Fin 2 → ℂ) (U : Matrix (Fin 2) (Fin 2) ℂ) (phiY : Fin 2 → ℂ) : ℝ :=
  (star phiX ⬝ᵥ (U *ᵥ phiY)).re

/-- Bidoublet Higgs-link trace observable `Re Tr(Phi_x^dag U_{xy} Phi_y)` on `2 x 2` complex matrices. -/
def bidoubletLinkTrace (PhiX U PhiY : Matrix (Fin 2) (Fin 2) ℂ) : ℝ :=
  ((PhiXᴴ * U * PhiY).trace).re

/-- Triangular Wilson plaquette observable `Re Tr(U_{xy} U_{yz} U_{zx})` on `2 x 2` complex matrices. -/
def triangularWilsonPlaquette (Uxy Uyz Uzx : Matrix (Fin 2) (Fin 2) ℂ) : ℝ :=
  ((Uxy * Uyz * Uzx).trace).re

/-- Explicit reference rotor `e_0 = ![1, 0]` in `C^2` for the un-gauged symmetry-breaking control. -/
def referenceRotorE0 : Fin 2 → ℂ :=
  ![1, 0]

/-- Explicit nontrivial center element `-I_2 in SU(2)` breaking un-gauged link invariance. -/
def su2NegIdentity : Matrix (Fin 2) (Fin 2) ℂ :=
  -(1 : Matrix (Fin 2) (Fin 2) ℂ)

/-- Finite-size scaling power-law susceptibility `chi(N) = C * N^alpha`. -/
def fssSusceptibility (C α N : ℝ) : ℝ :=
  C * N ^ α

/-- Two-volume finite-size scaling exponent estimator `ln(chi_high / chi_low) / ln(N_high / N_low)`. -/
def fssExponent (χLow χHigh NLow NHigh : ℝ) : ℝ :=
  Real.log (χHigh / χLow) / Real.log (NHigh / NLow)

private lemma local_su2_matrix_gauge_invariance :
    (∀ (gX gY U : Matrix (Fin 2) (Fin 2) ℂ) (phiX phiY : Fin 2 → ℂ),
      gXᴴ * gX = 1 → gYᴴ * gY = 1 →
      rotorLinkScalarProduct (gX *ᵥ phiX) (gX * U * gYᴴ) (gY *ᵥ phiY) =
        rotorLinkScalarProduct phiX U phiY) ∧
    (∀ (gX gY U PhiX PhiY : Matrix (Fin 2) (Fin 2) ℂ),
      gXᴴ * gX = 1 → gYᴴ * gY = 1 →
      bidoubletLinkTrace (gX * PhiX) (gX * U * gYᴴ) (gY * PhiY) =
        bidoubletLinkTrace PhiX U PhiY) ∧
    (∀ (gX gY gZ Uxy Uyz Uzx : Matrix (Fin 2) (Fin 2) ℂ),
      gXᴴ * gX = 1 → gYᴴ * gY = 1 → gZᴴ * gZ = 1 →
      triangularWilsonPlaquette (gX * Uxy * gYᴴ) (gY * Uyz * gZᴴ) (gZ * Uzx * gXᴴ) =
        triangularWilsonPlaquette Uxy Uyz Uzx) ∧
    (su2NegIdentityᴴ * su2NegIdentity = 1 ∧
      su2NegIdentity.det = 1 ∧
      rotorLinkScalarProduct referenceRotorE0 1 referenceRotorE0 = 1 ∧
      rotorLinkScalarProduct ((1 : Matrix (Fin 2) (Fin 2) ℂ) *ᵥ referenceRotorE0) 1
        (su2NegIdentity *ᵥ referenceRotorE0) = -1 ∧
      rotorLinkScalarProduct ((1 : Matrix (Fin 2) (Fin 2) ℂ) *ᵥ referenceRotorE0) 1
        (su2NegIdentity *ᵥ referenceRotorE0) ≠
        rotorLinkScalarProduct referenceRotorE0 1 referenceRotorE0) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro gX gY U phiX phiY hgX hgY
    unfold rotorLinkScalarProduct
    have hInner :
        star (gX *ᵥ phiX) ⬝ᵥ ((gX * U * gYᴴ) *ᵥ (gY *ᵥ phiY)) =
          star phiX ⬝ᵥ (U *ᵥ phiY) := by
      calc
        star (gX *ᵥ phiX) ⬝ᵥ ((gX * U * gYᴴ) *ᵥ (gY *ᵥ phiY))
            = (star phiX ᵥ* gXᴴ) ⬝ᵥ ((gX * U * gYᴴ * gY) *ᵥ phiY) := by
                rw [Matrix.star_mulVec, Matrix.mulVec_mulVec]
        _ = (star phiX ᵥ* gXᴴ) ⬝ᵥ ((gX * U) *ᵥ phiY) := by
              rw [Matrix.mul_assoc gX U gYᴴ, Matrix.mul_assoc gX (U * gYᴴ) gY,
                Matrix.mul_assoc U gYᴴ gY, hgY, Matrix.mul_one]
        _ = star phiX ⬝ᵥ (gXᴴ *ᵥ ((gX * U) *ᵥ phiY)) := by
              rw [← Matrix.dotProduct_mulVec]
        _ = star phiX ⬝ᵥ ((gXᴴ * gX * U) *ᵥ phiY) := by
              rw [Matrix.mulVec_mulVec, Matrix.mul_assoc gXᴴ gX U]
        _ = star phiX ⬝ᵥ (U *ᵥ phiY) := by
              rw [hgX, Matrix.one_mul]
    rw [hInner]
  · intro gX gY U PhiX PhiY hgX hgY
    unfold bidoubletLinkTrace
    have hMat :
        (gX * PhiX)ᴴ * (gX * U * gYᴴ) * (gY * PhiY) = PhiXᴴ * U * PhiY := by
      rw [Matrix.conjTranspose_mul]
      calc
        PhiXᴴ * gXᴴ * (gX * U * gYᴴ) * (gY * PhiY)
            = PhiXᴴ * (gXᴴ * gX) * U * (gYᴴ * gY) * PhiY := by
                simp only [Matrix.mul_assoc]
        _ = PhiXᴴ * U * PhiY := by
              rw [hgX, hgY, Matrix.mul_one, Matrix.mul_one]
    rw [hMat]
  · intro gX gY gZ Uxy Uyz Uzx hgX hgY hgZ
    unfold triangularWilsonPlaquette
    have hCollapse :
        (gX * Uxy * gYᴴ) * (gY * Uyz * gZᴴ) * (gZ * Uzx * gXᴴ) =
          gX * (Uxy * Uyz * Uzx) * gXᴴ := by
      calc
        (gX * Uxy * gYᴴ) * (gY * Uyz * gZᴴ) * (gZ * Uzx * gXᴴ)
            = gX * Uxy * (gYᴴ * gY) * Uyz * (gZᴴ * gZ) * Uzx * gXᴴ := by
                simp only [Matrix.mul_assoc]
        _ = gX * (Uxy * Uyz * Uzx) * gXᴴ := by
              rw [hgY, hgZ, Matrix.mul_one, Matrix.mul_one]
              simp only [Matrix.mul_assoc]
    rw [hCollapse, Matrix.trace_mul_cycle, Matrix.mul_assoc, ← Matrix.mul_assoc gXᴴ gX,
      hgX, Matrix.one_mul]
  · have hUnit : su2NegIdentityᴴ * su2NegIdentity = 1 := by
      unfold su2NegIdentity
      simp
    have hDet : su2NegIdentity.det = 1 := by
      unfold su2NegIdentity
      simp [Matrix.det_fin_two]
    have hBefore : rotorLinkScalarProduct referenceRotorE0 1 referenceRotorE0 = 1 := by
      unfold rotorLinkScalarProduct referenceRotorE0
      simp [Matrix.one_mulVec, dotProduct, Fin.sum_univ_two]
    have hAfter :
        rotorLinkScalarProduct ((1 : Matrix (Fin 2) (Fin 2) ℂ) *ᵥ referenceRotorE0) 1
          (su2NegIdentity *ᵥ referenceRotorE0) = -1 := by
      unfold rotorLinkScalarProduct referenceRotorE0 su2NegIdentity
      simp [Matrix.one_mulVec, Matrix.neg_mulVec, dotProduct, Fin.sum_univ_two]
    exact ⟨hUnit, hDet, hBefore, hAfter, by linarith⟩

private lemma rpow_four_rational_brackets :
    (4 / 5 : ℝ) < (4 : ℝ) ^ (-(1 / 10 : ℝ)) ∧
    (4 : ℝ) ^ (1 / 10 : ℝ) < 6 / 5 ∧
    (3 / 2 : ℝ) < (4 : ℝ) ^ (1 / 3 : ℝ) ∧
    (4 : ℝ) ^ (1 / 2 : ℝ) = 2 ∧
    (2 : ℝ) < (4 : ℝ) ^ (52 / 100 : ℝ) := by
  have h4Pos : (0 : ℝ) < 4 := by norm_num
  have h10Pos : 0 < (4 : ℝ) ^ (1 / 10 : ℝ) := Real.rpow_pos_of_pos h4Pos _
  have hUpper10 : (4 : ℝ) ^ (1 / 10 : ℝ) < 6 / 5 := by
    by_contra hNotLt
    have hGe : (6 / 5 : ℝ) ≤ (4 : ℝ) ^ (1 / 10 : ℝ) := le_of_not_gt hNotLt
    have hPowGe : (6 / 5 : ℝ) ^ 10 ≤ ((4 : ℝ) ^ (1 / 10 : ℝ)) ^ 10 :=
      pow_le_pow_left₀ (by norm_num) hGe 10
    have hPowEq : ((4 : ℝ) ^ (1 / 10 : ℝ)) ^ 10 = 4 := by
      rw [← Real.rpow_natCast, ← Real.rpow_mul (le_of_lt h4Pos)]
      norm_num
    rw [hPowEq] at hPowGe
    norm_num at hPowGe
  have hLowerNeg10 : (4 / 5 : ℝ) < (4 : ℝ) ^ (-(1 / 10 : ℝ)) := by
    rw [Real.rpow_neg (le_of_lt h4Pos)]
    have hLt54 : (4 : ℝ) ^ (1 / 10 : ℝ) < 5 / 4 := by linarith
    have hInv : (5 / 4 : ℝ)⁻¹ < ((4 : ℝ) ^ (1 / 10 : ℝ))⁻¹ :=
      inv_strictAnti₀ h10Pos hLt54
    norm_num at hInv
    exact hInv
  have hLowerThird : (3 / 2 : ℝ) < (4 : ℝ) ^ (1 / 3 : ℝ) := by
    by_contra hNotLt
    have hLe : (4 : ℝ) ^ (1 / 3 : ℝ) ≤ 3 / 2 := le_of_not_gt hNotLt
    have hThirdNonneg : 0 ≤ (4 : ℝ) ^ (1 / 3 : ℝ) := le_of_lt (Real.rpow_pos_of_pos h4Pos _)
    have hPowLe : ((4 : ℝ) ^ (1 / 3 : ℝ)) ^ 3 ≤ (3 / 2 : ℝ) ^ 3 :=
      pow_le_pow_left₀ hThirdNonneg hLe 3
    have hPowEq : ((4 : ℝ) ^ (1 / 3 : ℝ)) ^ 3 = 4 := by
      rw [← Real.rpow_natCast, ← Real.rpow_mul (le_of_lt h4Pos)]
      norm_num
    rw [hPowEq] at hPowLe
    norm_num at hPowLe
  have hHalf : (4 : ℝ) ^ (1 / 2 : ℝ) = 2 := by
    have hNonneg : 0 ≤ (4 : ℝ) ^ (1 / 2 : ℝ) := le_of_lt (Real.rpow_pos_of_pos h4Pos _)
    have hSq : ((4 : ℝ) ^ (1 / 2 : ℝ)) ^ 2 = 4 := by
      rw [← Real.rpow_natCast, ← Real.rpow_mul (le_of_lt h4Pos)]
      norm_num
    nlinarith
  have hFM : (2 : ℝ) < (4 : ℝ) ^ (52 / 100 : ℝ) := by
    rw [← hHalf]
    exact Real.rpow_lt_rpow_of_exponent_lt (by norm_num) (by norm_num)
  exact ⟨hLowerNeg10, hUpper10, hLowerThird, hHalf, hFM⟩

private lemma fss_exponent_and_asymptotic_separation :
    (∀ (C α N1 N2 : ℝ), 0 < C → 0 < N1 → N1 < N2 →
      fssExponent (fssSusceptibility C α N1) (fssSusceptibility C α N2) N1 N2 = α) ∧
    (∀ (C α N : ℝ), 0 < C → α ≤ 0 → 1 ≤ N → fssSusceptibility C α N ≤ C) ∧
    (∀ (C α M : ℝ), 0 < C → (1 / 3 : ℝ) ≤ α →
      ∃ N0 : ℝ, 1 ≤ N0 ∧ ∀ N : ℝ, N0 ≤ N →
        C * N ^ (1 / 3 : ℝ) ≤ fssSusceptibility C α N ∧ M < fssSusceptibility C α N) ∧
    (∀ (αSMG αAF αFM : ℝ),
      |αSMG| ≤ 1 / 10 → (39 / 100 : ℝ) ≤ αAF → (52 / 100 : ℝ) ≤ αFM →
      (αSMG ≤ 1 / 10 ∧ (1 / 10 : ℝ) < 1 / 3 ∧ (1 / 3 : ℝ) < 39 / 100 ∧
        αSMG + 29 / 100 ≤ αAF ∧ αSMG + 42 / 100 ≤ αFM) ∧
      (∀ C : ℝ, 0 < C →
        (4 / 5 : ℝ) < fssSusceptibility C αSMG 32 / fssSusceptibility C αSMG 8 ∧
        fssSusceptibility C αSMG 32 / fssSusceptibility C αSMG 8 < 6 / 5 ∧
        (3 / 2 : ℝ) < fssSusceptibility C αAF 32 / fssSusceptibility C αAF 8 ∧
        (2 : ℝ) < fssSusceptibility C αFM 32 / fssSusceptibility C αFM 8 ∧
        fssSusceptibility C αSMG 32 / fssSusceptibility C αSMG 8 <
          fssSusceptibility C αAF 32 / fssSusceptibility C αAF 8 ∧
        fssSusceptibility C αSMG 32 / fssSusceptibility C αSMG 8 <
          fssSusceptibility C αFM 32 / fssSusceptibility C αFM 8)) ∧
    (∀ (CLow CHigh αLow αHigh M : ℝ),
      0 < CLow → 0 < CHigh → αLow ≤ 1 / 10 → (1 / 3 : ℝ) ≤ αHigh →
      ∃ N0 : ℝ, 1 ≤ N0 ∧ ∀ N : ℝ, N0 ≤ N →
        M < fssSusceptibility CHigh αHigh N / fssSusceptibility CLow αLow N) := by
  obtain ⟨hNeg10, hPos10, hThird, _, hFM2⟩ := rpow_four_rational_brackets
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro C α N1 N2 hC hN1 hN12
    unfold fssExponent fssSusceptibility
    have hCNe : C ≠ 0 := ne_of_gt hC
    have hN2Pos : 0 < N2 := lt_trans hN1 hN12
    have hRatioGt1 : 1 < N2 / N1 := (one_lt_div hN1).mpr hN12
    have hLogPos : 0 < Real.log (N2 / N1) := Real.log_pos hRatioGt1
    have hLogNe : Real.log (N2 / N1) ≠ 0 := ne_of_gt hLogPos
    have hDivEq : (C * N2 ^ α) / (C * N1 ^ α) = (N2 / N1) ^ α := by
      rw [mul_div_mul_left _ _ hCNe, Real.div_rpow (le_of_lt hN2Pos) (le_of_lt hN1)]
    rw [hDivEq, Real.log_rpow (lt_trans zero_lt_one hRatioGt1), mul_div_cancel_right₀ _ hLogNe]
  · intro C α N hC hα hN
    unfold fssSusceptibility
    have hPowLe : N ^ α ≤ N ^ (0 : ℝ) := Real.rpow_le_rpow_of_exponent_le hN hα
    rw [Real.rpow_zero] at hPowLe
    nlinarith
  · intro C α M hC hα
    let K : ℝ := max 1 (max M 0 / C + 1)
    have hKGe1 : 1 ≤ K := le_max_left _ _
    have hKPos : 0 < K := lt_of_lt_of_le zero_lt_one hKGe1
    have hCKGtM : M < C * K := by
      have hKGe2 : max M 0 / C + 1 ≤ K := le_max_right _ _
      have hMul : C * (max M 0 / C + 1) ≤ C * K :=
        mul_le_mul_of_nonneg_left hKGe2 (le_of_lt hC)
      have hSimp : C * (max M 0 / C + 1) = max M 0 + C := by
        have hCNe : C ≠ 0 := ne_of_gt hC
        field_simp [hCNe]
      have hMaxGe : M ≤ max M 0 := le_max_left _ _
      linarith
    refine ⟨K ^ 3, one_le_pow₀ hKGe1, ?_⟩
    intro N hN
    have hNGe1 : 1 ≤ N := le_trans (one_le_pow₀ hKGe1) hN
    have hLower : C * N ^ (1 / 3 : ℝ) ≤ fssSusceptibility C α N := by
      unfold fssSusceptibility
      exact mul_le_mul_of_nonneg_left (Real.rpow_le_rpow_of_exponent_le hNGe1 hα) (le_of_lt hC)
    have hPowThird : K ≤ N ^ (1 / 3 : ℝ) := by
      have hStep : (K ^ 3) ^ (1 / 3 : ℝ) ≤ N ^ (1 / 3 : ℝ) :=
        Real.rpow_le_rpow (pow_nonneg (le_of_lt hKPos) 3) hN (by norm_num)
      have hCancel : (K ^ 3) ^ (1 / 3 : ℝ) = K := by
        rw [← Real.rpow_natCast, ← Real.rpow_mul (le_of_lt hKPos)]
        norm_num
      rwa [hCancel] at hStep
    have hCKLe : C * K ≤ C * N ^ (1 / 3 : ℝ) :=
      mul_le_mul_of_nonneg_left hPowThird (le_of_lt hC)
    exact ⟨hLower, lt_of_lt_of_le hCKGtM (le_trans hCKLe hLower)⟩
  · intro αSMG αAF αFM hSMG hAF hFM
    obtain ⟨hSMGLow, hSMGHigh⟩ := abs_le.mp hSMG
    refine ⟨⟨hSMGHigh, by norm_num, by norm_num, by linarith, by linarith⟩, ?_⟩
    intro C hC
    have hRatioEq : ∀ α : ℝ,
        fssSusceptibility C α 32 / fssSusceptibility C α 8 = (4 : ℝ) ^ α := by
      intro α
      unfold fssSusceptibility
      have hCNe : C ≠ 0 := ne_of_gt hC
      rw [mul_div_mul_left _ _ hCNe, ← Real.div_rpow (by norm_num) (by norm_num)]
      norm_num
    rw [hRatioEq αSMG, hRatioEq αAF, hRatioEq αFM]
    have hSMGLb : (4 : ℝ) ^ (-(1 / 10 : ℝ)) ≤ (4 : ℝ) ^ αSMG :=
      Real.rpow_le_rpow_of_exponent_le (by norm_num) hSMGLow
    have hSMGUb : (4 : ℝ) ^ αSMG ≤ (4 : ℝ) ^ (1 / 10 : ℝ) :=
      Real.rpow_le_rpow_of_exponent_le (by norm_num) hSMGHigh
    have hAFLb : (4 : ℝ) ^ (1 / 3 : ℝ) < (4 : ℝ) ^ αAF :=
      Real.rpow_lt_rpow_of_exponent_lt (by norm_num) (by linarith)
    have hFMLb : (4 : ℝ) ^ (52 / 100 : ℝ) ≤ (4 : ℝ) ^ αFM :=
      Real.rpow_le_rpow_of_exponent_le (by norm_num) hFM
    refine ⟨lt_of_lt_of_le hNeg10 hSMGLb, lt_of_le_of_lt hSMGUb hPos10,
      lt_trans hThird hAFLb, lt_of_lt_of_le hFM2 hFMLb, ?_, ?_⟩
    · exact Real.rpow_lt_rpow_of_exponent_lt (by norm_num) (by linarith)
    · exact Real.rpow_lt_rpow_of_exponent_lt (by norm_num) (by linarith)
  · intro CLow CHigh αLow αHigh M hCLow hCHigh hLow hHigh
    let C : ℝ := CHigh / CLow
    have hCPos : 0 < C := div_pos hCHigh hCLow
    let K : ℝ := max 1 (max M 0 / C + 1)
    have hKGe1 : 1 ≤ K := le_max_left _ _
    have hKPos : 0 < K := lt_of_lt_of_le zero_lt_one hKGe1
    have hCKGtM : M < C * K := by
      have hKGe2 : max M 0 / C + 1 ≤ K := le_max_right _ _
      have hMul : C * (max M 0 / C + 1) ≤ C * K :=
        mul_le_mul_of_nonneg_left hKGe2 (le_of_lt hCPos)
      have hSimp : C * (max M 0 / C + 1) = max M 0 + C := by
        have hCNe : C ≠ 0 := ne_of_gt hCPos
        field_simp [hCNe]
      have hMaxGe : M ≤ max M 0 := le_max_left _ _
      linarith
    refine ⟨K ^ 5, one_le_pow₀ hKGe1, ?_⟩
    intro N hN
    have hNGe1 : 1 ≤ N := le_trans (one_le_pow₀ hKGe1) hN
    have hNPos : 0 < N := lt_of_lt_of_le zero_lt_one hNGe1
    have hRatioForm :
        fssSusceptibility CHigh αHigh N / fssSusceptibility CLow αLow N =
          C * N ^ (αHigh - αLow) := by
      unfold fssSusceptibility
      rw [mul_div_mul_comm, ← Real.rpow_sub hNPos]
    rw [hRatioForm]
    have hDiffGe : (1 / 5 : ℝ) ≤ αHigh - αLow := by linarith
    have hExpGe : N ^ (1 / 5 : ℝ) ≤ N ^ (αHigh - αLow) :=
      Real.rpow_le_rpow_of_exponent_le hNGe1 hDiffGe
    have hPowFifth : K ≤ N ^ (1 / 5 : ℝ) := by
      have hStep : (K ^ 5) ^ (1 / 5 : ℝ) ≤ N ^ (1 / 5 : ℝ) :=
        Real.rpow_le_rpow (pow_nonneg (le_of_lt hKPos) 5) hN (by norm_num)
      have hCancel : (K ^ 5) ^ (1 / 5 : ℝ) = K := by
        rw [← Real.rpow_natCast, ← Real.rpow_mul (le_of_lt hKPos)]
        norm_num
      rwa [hCancel] at hStep
    have hBound : C * K ≤ C * N ^ (αHigh - αLow) :=
      mul_le_mul_of_nonneg_left (le_trans hPowFifth hExpGe) (le_of_lt hCPos)
    exact lt_of_lt_of_le hCKGtM hBound

/-- **Headline Theorem 2:** Exact local `SU(2)_L` matrix gauge invariance and finite-size scaling
    exponent separation between paramagnetic `Spin(7)` SMG, ordered Higgs FM, and AF Néel regimes.
    1. Under arbitrary local unitary `SU(2)_L` gauge transformations `phi_x -> g_x *ᵥ phi_x`,
       `U_{xy} -> g_x U_{xy} g_y^dag`, both the rotor-link scalar product `Re(phi_x^dag U_{xy} phi_y)`
       (and matrix bidoublet trace `Re Tr(Phi_x^dag U_{xy} Phi_y)`) and the triangular Wilson plaquette
       `Re Tr(U_{xy} U_{yz} U_{zx})` are strictly invariant; the un-gauged (`U = I_2`) negative control
       breaks invariance (`1 -> -1`) under the explicit `SU(2)` center element `-I_2`.
    2. For `chi(N) = C * N^alpha`, the two-volume estimator `ln(chi_high / chi_low) / ln(N_high / N_low)`
       recovers `alpha` identically, `alpha <= 0` guarantees uniform `O(1)` boundedness `chi(N) <= C`,
       and `alpha >= 1/3` guarantees unbounded `Omega(N^(1/3))` divergence as `N -> infty`.
    3. On the verified `N = 8 -> 32` scaling window, paramagnetic SMG (`|alpha_L| <= 0.10`), AF Néel
       (`alpha_sL >= 0.39`), and ordered Higgs FM (`alpha_L >= 0.52`) are strictly separated:
       `4/5 < chi_SMG(32)/chi_SMG(8) < 6/5 < 3/2 < chi_AF(32)/chi_AF(8)` and `2 < chi_FM(32)/chi_FM(8)`,
       with unbounded asymptotic ratio `chi_high(N) / chi_low(N) -> infty` for every `alpha_low <= 0.10`
       and `alpha_high >= 1/3`. -/
theorem thm_ld4_gauged_smg_fss_exponent_separation :
    ((∀ (gX gY U : Matrix (Fin 2) (Fin 2) ℂ) (phiX phiY : Fin 2 → ℂ),
        gXᴴ * gX = 1 → gYᴴ * gY = 1 →
        rotorLinkScalarProduct (gX *ᵥ phiX) (gX * U * gYᴴ) (gY *ᵥ phiY) =
          rotorLinkScalarProduct phiX U phiY) ∧
      (∀ (gX gY U PhiX PhiY : Matrix (Fin 2) (Fin 2) ℂ),
        gXᴴ * gX = 1 → gYᴴ * gY = 1 →
        bidoubletLinkTrace (gX * PhiX) (gX * U * gYᴴ) (gY * PhiY) =
          bidoubletLinkTrace PhiX U PhiY) ∧
      (∀ (gX gY gZ Uxy Uyz Uzx : Matrix (Fin 2) (Fin 2) ℂ),
        gXᴴ * gX = 1 → gYᴴ * gY = 1 → gZᴴ * gZ = 1 →
        triangularWilsonPlaquette (gX * Uxy * gYᴴ) (gY * Uyz * gZᴴ) (gZ * Uzx * gXᴴ) =
          triangularWilsonPlaquette Uxy Uyz Uzx) ∧
      (su2NegIdentityᴴ * su2NegIdentity = 1 ∧
        su2NegIdentity.det = 1 ∧
        rotorLinkScalarProduct referenceRotorE0 1 referenceRotorE0 = 1 ∧
        rotorLinkScalarProduct ((1 : Matrix (Fin 2) (Fin 2) ℂ) *ᵥ referenceRotorE0) 1
          (su2NegIdentity *ᵥ referenceRotorE0) = -1 ∧
        rotorLinkScalarProduct ((1 : Matrix (Fin 2) (Fin 2) ℂ) *ᵥ referenceRotorE0) 1
          (su2NegIdentity *ᵥ referenceRotorE0) ≠
          rotorLinkScalarProduct referenceRotorE0 1 referenceRotorE0)) ∧
    ((∀ (C α N1 N2 : ℝ), 0 < C → 0 < N1 → N1 < N2 →
        fssExponent (fssSusceptibility C α N1) (fssSusceptibility C α N2) N1 N2 = α) ∧
      (∀ (C α N : ℝ), 0 < C → α ≤ 0 → 1 ≤ N → fssSusceptibility C α N ≤ C) ∧
      (∀ (C α M : ℝ), 0 < C → (1 / 3 : ℝ) ≤ α →
        ∃ N0 : ℝ, 1 ≤ N0 ∧ ∀ N : ℝ, N0 ≤ N →
          C * N ^ (1 / 3 : ℝ) ≤ fssSusceptibility C α N ∧ M < fssSusceptibility C α N) ∧
      (∀ (αSMG αAF αFM : ℝ),
        |αSMG| ≤ 1 / 10 → (39 / 100 : ℝ) ≤ αAF → (52 / 100 : ℝ) ≤ αFM →
        (αSMG ≤ 1 / 10 ∧ (1 / 10 : ℝ) < 1 / 3 ∧ (1 / 3 : ℝ) < 39 / 100 ∧
          αSMG + 29 / 100 ≤ αAF ∧ αSMG + 42 / 100 ≤ αFM) ∧
        (∀ C : ℝ, 0 < C →
          (4 / 5 : ℝ) < fssSusceptibility C αSMG 32 / fssSusceptibility C αSMG 8 ∧
          fssSusceptibility C αSMG 32 / fssSusceptibility C αSMG 8 < 6 / 5 ∧
          (3 / 2 : ℝ) < fssSusceptibility C αAF 32 / fssSusceptibility C αAF 8 ∧
          (2 : ℝ) < fssSusceptibility C αFM 32 / fssSusceptibility C αFM 8 ∧
          fssSusceptibility C αSMG 32 / fssSusceptibility C αSMG 8 <
            fssSusceptibility C αAF 32 / fssSusceptibility C αAF 8 ∧
          fssSusceptibility C αSMG 32 / fssSusceptibility C αSMG 8 <
            fssSusceptibility C αFM 32 / fssSusceptibility C αFM 8)) ∧
      (∀ (CLow CHigh αLow αHigh M : ℝ),
        0 < CLow → 0 < CHigh → αLow ≤ 1 / 10 → (1 / 3 : ℝ) ≤ αHigh →
        ∃ N0 : ℝ, 1 ≤ N0 ∧ ∀ N : ℝ, N0 ≤ N →
          M < fssSusceptibility CHigh αHigh N / fssSusceptibility CLow αLow N)) := by
  exact ⟨local_su2_matrix_gauge_invariance, fss_exponent_and_asymptotic_separation⟩

/-! ## Section 3: Ginsparg-Wilson Overlap Algebra, Lüscher Chiral Cocycle, and SM `16_L` Moments -/

/-- Massless Neuberger overlap operator `D_ov = 1 + gamma_5 * S` over an arbitrary unital ring `R`,
    where `gamma_5` is the chirality involution and `S = sgn(H_W)` is the Hermitian Wilson sign. -/
def overlapOperator {R : Type*} [Ring R] (γ5 S : R) : R :=
  1 + γ5 * S

/-- Modified Lüscher chirality operator `gamma_hat_5 = gamma_5 * (1 - D_ov)` over a unital ring `R`. -/
def modifiedChirality {R : Type*} [Ring R] (γ5 S : R) : R :=
  γ5 * (1 - overlapOperator γ5 S)

/-- Left-handed Lüscher chiral projector `P_hat_L = (1 - gamma_hat_5) / 2` over `Matrix n n C`. -/
def overlapProjLeft {n : Type*} [Fintype n] [DecidableEq n]
    (γ5 S : Matrix n n ℂ) : Matrix n n ℂ :=
  (1 / 2 : ℂ) • (1 - modifiedChirality γ5 S)

/-- Right-handed chiral projector `P_R = (1 + gamma_5) / 2` over `Matrix n n C`. -/
def overlapProjRight {n : Type*} [Fintype n] [DecidableEq n]
    (γ5 : Matrix n n ℂ) : Matrix n n ℂ :=
  (1 / 2 : ℂ) • (1 + γ5)

/-- Explicit `2 x 2` chirality witness `gamma_5 = diag(1, -1)` verifying non-vacuity of the
    Ginsparg-Wilson and Lüscher cocycle hypotheses. -/
def witnessGamma5 : Matrix (Fin 2) (Fin 2) ℂ :=
  !![1, 0; 0, -1]

/-- Explicit `2 x 2` Hermitian sign witness `S = diag(1, -1)` (`S^2 = 1`, `D_ov = 2 I_2`). -/
def witnessSignS : Matrix (Fin 2) (Fin 2) ℂ :=
  !![1, 0; 0, -1]

/-- Explicit `2 x 2` chiral-commuting unitary gauge witness `G = diag(i, -i)`. -/
def witnessGaugeG : Matrix (Fin 2) (Fin 2) ℂ :=
  !![Complex.I, 0; 0, -Complex.I]

/-- Explicit `2 x 1` right-handed basis frame spanning `Im(P_R)` for `witnessGamma5`. -/
def witnessFrameW : Matrix (Fin 2) (Fin 1) ℂ :=
  !![1; 0]

/-- Explicit `2 x 1` left-handed basis frame spanning `Im(P_hat_L)` for `witnessSignS`. -/
def witnessFrameV : Matrix (Fin 2) (Fin 1) ℂ :=
  !![1; 0]

/-- `SU(2)_L` doublet hypercharges (`8` states: `6` of `1/6` from `3 Q_L` plus `2` of `-1/2` from `L_L`)
    in one generation of the Standard Model `16_L`. -/
def sm16Doublets : List ℚ :=
  [1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6, -1 / 2, -1 / 2]

/-- `SU(2)_L` singlet hypercharges (`8` states: `3` of `-2/3` from `u_R^c`, `3` of `1/3` from `d_R^c`,
    `1` of `1` from `e_R^c`, `1` of `0` from `nu_R^c`) in one generation of the Standard Model `16_L`. -/
def sm16Singlets : List ℚ :=
  [-2 / 3, -2 / 3, -2 / 3, 1 / 3, 1 / 3, 1 / 3, 1, 0]

/-- Full 1-generation Standard Model `16_L` hypercharge list (`16` Weyl states). -/
def sm16Hypercharges : List ℚ :=
  sm16Doublets ++ sm16Singlets

/-- Pure-cubic anomalous control hypercharge assignment (`sum Y = 0`, `sum Y^3 = -11 / 18 != 0`). -/
def anomalousCubicOnlyHypercharges : List ℚ :=
  [1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6, -2 / 3, -2 / 3, -2 / 3,
   -1 / 2, -1 / 2, 1 / 2, 1 / 2, 1 / 2, 1 / 2]

/-- Linear-plus-cubic anomalous control hypercharge assignment (`sum Y = -2 != 0`, `sum Y^3 = -2 != 0`). -/
def anomalousLinearCubicHypercharges : List ℚ :=
  sm16Doublets ++ [-2 / 3, -2 / 3, -2 / 3, 1 / 3, 1 / 3, 1 / 3, -1, 0]

/-- Exact `m`-th rational hypercharge power sum `sum_{y in L} y^m`. -/
def hyperchargePowerSum (charges : List ℚ) (m : ℕ) : ℚ :=
  (charges.map (fun y => y ^ m)).sum

/-- Vector-like doubling `L ++ L.map (- .)` pairing each Weyl fermion with an opposite-hypercharge partner. -/
def vectorLikeDoubling (charges : List ℚ) : List ℚ :=
  charges ++ charges.map (fun y => -y)

private lemma overlap_ring_identities {R : Type*} [Ring R] (γ5 S : R)
    (hγ5 : γ5 * γ5 = 1) (hS : S * S = 1) :
    overlapOperator γ5 S * γ5 + γ5 * overlapOperator γ5 S =
      overlapOperator γ5 S * γ5 * overlapOperator γ5 S ∧
    modifiedChirality γ5 S = -S ∧
    modifiedChirality γ5 S * modifiedChirality γ5 S = 1 ∧
    γ5 * overlapOperator γ5 S = -(overlapOperator γ5 S * modifiedChirality γ5 S) := by
  have hMod : modifiedChirality γ5 S = -S := by
    unfold modifiedChirality overlapOperator
    have hSub : (1 : R) - (1 + γ5 * S) = -(γ5 * S) := by abel
    rw [hSub, mul_neg, ← mul_assoc, hγ5, one_mul]
  have hModSq : modifiedChirality γ5 S * modifiedChirality γ5 S = 1 := by
    rw [hMod, neg_mul_neg, hS]
  have hGW :
      overlapOperator γ5 S * γ5 + γ5 * overlapOperator γ5 S =
        overlapOperator γ5 S * γ5 * overlapOperator γ5 S := by
    unfold overlapOperator
    have hLHS :
        (1 + γ5 * S) * γ5 + γ5 * (1 + γ5 * S) = γ5 + γ5 * S * γ5 + γ5 + S := by
      rw [add_mul, one_mul, mul_add, mul_one, ← mul_assoc γ5 γ5 S, hγ5, one_mul]
      abel
    have hRHS :
        (1 + γ5 * S) * γ5 * (1 + γ5 * S) = γ5 + γ5 * S * γ5 + γ5 + S := by
      rw [add_mul, one_mul, mul_add, mul_one, add_mul,
        ← mul_assoc γ5 γ5 S, hγ5, one_mul,
        mul_assoc (γ5 * S) γ5 (γ5 * S), ← mul_assoc γ5 γ5 S, hγ5, one_mul,
        mul_assoc γ5 S S, hS, mul_one]
      abel
    rw [hLHS, hRHS]
  have hInter : γ5 * overlapOperator γ5 S = -(overlapOperator γ5 S * modifiedChirality γ5 S) := by
    rw [hMod]
    unfold overlapOperator
    rw [mul_neg, neg_neg, mul_add, mul_one, add_mul, one_mul,
      ← mul_assoc γ5 γ5 S, hγ5, one_mul, mul_assoc γ5 S S, hS, mul_one, add_comm]
  exact ⟨hGW, hMod, hModSq, hInter⟩

private lemma overlap_matrix_projectors_and_cocycle :
    (∀ {n : Type*} [Fintype n] [DecidableEq n] (γ5 S : Matrix n n ℂ),
      γ5 * γ5 = 1 → S * S = 1 →
      overlapOperator γ5 S * γ5 + γ5 * overlapOperator γ5 S =
        overlapOperator γ5 S * γ5 * overlapOperator γ5 S ∧
      modifiedChirality γ5 S = -S ∧
      modifiedChirality γ5 S * modifiedChirality γ5 S = 1 ∧
      overlapProjLeft γ5 S * overlapProjLeft γ5 S = overlapProjLeft γ5 S ∧
      overlapProjRight γ5 * overlapProjRight γ5 = overlapProjRight γ5 ∧
      overlapOperator γ5 S * overlapProjLeft γ5 S = overlapProjRight γ5 * overlapOperator γ5 S) ∧
    (∀ {n k : Type*} [Fintype n] [DecidableEq n] [Fintype k] [DecidableEq k]
      (γ5 S G : Matrix n n ℂ) (W V V' : Matrix n k ℂ),
      γ5 * γ5 = 1 → S * S = 1 →
      Gᴴ * G = 1 → G * Gᴴ = 1 → G * γ5 = γ5 * G →
      W * Wᴴ = overlapProjRight γ5 → Wᴴ * overlapProjRight γ5 = Wᴴ →
      V * Vᴴ = overlapProjLeft γ5 S →
      overlapProjLeft γ5 (G * S * Gᴴ) * V' = V' →
      overlapOperator γ5 (G * S * Gᴴ) = G * overlapOperator γ5 S * Gᴴ ∧
      overlapProjLeft γ5 (G * S * Gᴴ) = G * overlapProjLeft γ5 S * Gᴴ ∧
      Wᴴ * overlapOperator γ5 (G * S * Gᴴ) * V' =
        (Wᴴ * G * W) * (Wᴴ * overlapOperator γ5 S * V) * (Vᴴ * Gᴴ * V') ∧
      (Wᴴ * overlapOperator γ5 (G * S * Gᴴ) * V').det =
        (Wᴴ * G * W).det * (Vᴴ * Gᴴ * V').det * (Wᴴ * overlapOperator γ5 S * V).det) ∧
    (witnessGamma5 * witnessGamma5 = 1 ∧
      witnessSignS * witnessSignS = 1 ∧
      witnessGaugeGᴴ * witnessGaugeG = 1 ∧
      witnessGaugeG * witnessGaugeGᴴ = 1 ∧
      witnessGaugeG * witnessGamma5 = witnessGamma5 * witnessGaugeG ∧
      witnessFrameW * witnessFrameWᴴ = overlapProjRight witnessGamma5 ∧
      witnessFrameWᴴ * overlapProjRight witnessGamma5 = witnessFrameWᴴ ∧
      witnessFrameV * witnessFrameVᴴ = overlapProjLeft witnessGamma5 witnessSignS ∧
      overlapProjLeft witnessGamma5 (witnessGaugeG * witnessSignS * witnessGaugeGᴴ) *
        witnessFrameV = witnessFrameV) := by
  refine ⟨?_, ?_, ?_⟩
  · intro n _ _ γ5 S hγ5 hS
    obtain ⟨hGW, hMod, hModSq, hInter⟩ := overlap_ring_identities γ5 S hγ5 hS
    have hPLIdem : overlapProjLeft γ5 S * overlapProjLeft γ5 S = overlapProjLeft γ5 S := by
      unfold overlapProjLeft
      rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul]
      have hSq :
          (1 - modifiedChirality γ5 S) * (1 - modifiedChirality γ5 S) =
            (2 : ℂ) • (1 - modifiedChirality γ5 S) := by
        simp only [sub_mul, mul_sub, one_mul, mul_one, hModSq, two_smul]
        abel
      rw [hSq, smul_smul]
      norm_num
    have hPRIdem : overlapProjRight γ5 * overlapProjRight γ5 = overlapProjRight γ5 := by
      unfold overlapProjRight
      rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul]
      have hSq : (1 + γ5) * (1 + γ5) = (2 : ℂ) • (1 + γ5) := by
        simp only [add_mul, mul_add, one_mul, mul_one, hγ5, two_smul]
        abel
      rw [hSq, smul_smul]
      norm_num
    have hChiral :
        overlapOperator γ5 S * overlapProjLeft γ5 S = overlapProjRight γ5 * overlapOperator γ5 S := by
      unfold overlapProjLeft overlapProjRight
      rw [Matrix.mul_smul, Matrix.smul_mul]
      congr 1
      rw [mul_sub, mul_one, add_mul, one_mul, hInter, sub_eq_add_neg]
    exact ⟨hGW, hMod, hModSq, hPLIdem, hPRIdem, hChiral⟩
  · intro n k _ _ _ _ γ5 S G W V V' hγ5 hS hGhG hGGh hGγ5 hWProj hWLeft hVProj hV'Proj
    obtain ⟨_, hMod, _, _⟩ := overlap_ring_identities γ5 S hγ5 hS
    have hDOvCov : overlapOperator γ5 (G * S * Gᴴ) = G * overlapOperator γ5 S * Gᴴ := by
      unfold overlapOperator
      rw [mul_add, mul_one, add_mul, hGGh]
      congr 1
      calc
        γ5 * (G * S * Gᴴ) = (γ5 * G) * S * Gᴴ := by simp only [Matrix.mul_assoc]
        _ = (G * γ5) * S * Gᴴ := by rw [← hGγ5]
        _ = G * (γ5 * S) * Gᴴ := by simp only [Matrix.mul_assoc]
    have hS'Sq : (G * S * Gᴴ) * (G * S * Gᴴ) = 1 := by
      calc
        (G * S * Gᴴ) * (G * S * Gᴴ) = G * S * (Gᴴ * G) * S * Gᴴ := by
          simp only [Matrix.mul_assoc]
        _ = G * (S * S) * Gᴴ := by
          rw [hGhG, Matrix.mul_one]
          simp only [Matrix.mul_assoc]
        _ = 1 := by
          rw [hS, Matrix.mul_one, hGGh]
    have hMod' : modifiedChirality γ5 (G * S * Gᴴ) = -(G * S * Gᴴ) :=
      (overlap_ring_identities γ5 (G * S * Gᴴ) hγ5 hS'Sq).2.1
    have hPLCov : overlapProjLeft γ5 (G * S * Gᴴ) = G * overlapProjLeft γ5 S * Gᴴ := by
      unfold overlapProjLeft
      rw [hMod', hMod, sub_neg_eq_add, sub_neg_eq_add,
        Matrix.mul_smul, Matrix.smul_mul]
      congr 1
      rw [mul_add, mul_one, add_mul, hGGh]
    have hGCommPR : G * overlapProjRight γ5 = overlapProjRight γ5 * G := by
      unfold overlapProjRight
      rw [Matrix.mul_smul, Matrix.smul_mul]
      congr 1
      rw [mul_add, mul_one, add_mul, one_mul, hGγ5]
    have hCocycleMatSymm :
        (Wᴴ * G * W) * (Wᴴ * overlapOperator γ5 S * V) * (Vᴴ * Gᴴ * V') =
          Wᴴ * overlapOperator γ5 (G * S * Gᴴ) * V' := by
      calc
        (Wᴴ * G * W) * (Wᴴ * overlapOperator γ5 S * V) * (Vᴴ * Gᴴ * V')
            = Wᴴ * G * (W * Wᴴ) * overlapOperator γ5 S * (V * Vᴴ) * Gᴴ * V' := by
                simp only [Matrix.mul_assoc]
        _ = Wᴴ * (G * overlapProjRight γ5) * overlapOperator γ5 S * overlapProjLeft γ5 S * Gᴴ * V' := by
              rw [hWProj, hVProj]
              simp only [Matrix.mul_assoc]
        _ = (Wᴴ * overlapProjRight γ5) * G * overlapOperator γ5 S * overlapProjLeft γ5 S * Gᴴ * V' := by
              rw [hGCommPR]
              simp only [Matrix.mul_assoc]
        _ = Wᴴ * G * overlapOperator γ5 S * (Gᴴ * G) * overlapProjLeft γ5 S * Gᴴ * V' := by
              rw [hWLeft, hGhG, Matrix.mul_one]
        _ = Wᴴ * (G * overlapOperator γ5 S * Gᴴ) * (G * overlapProjLeft γ5 S * Gᴴ * V') := by
              simp only [Matrix.mul_assoc]
        _ = Wᴴ * overlapOperator γ5 (G * S * Gᴴ) * V' := by
              rw [← hDOvCov, ← hPLCov, hV'Proj]
    have hCocycleMat :
        Wᴴ * overlapOperator γ5 (G * S * Gᴴ) * V' =
          (Wᴴ * G * W) * (Wᴴ * overlapOperator γ5 S * V) * (Vᴴ * Gᴴ * V') :=
      hCocycleMatSymm.symm
    have hCocycleDet :
        (Wᴴ * overlapOperator γ5 (G * S * Gᴴ) * V').det =
          (Wᴴ * G * W).det * (Vᴴ * Gᴴ * V').det * (Wᴴ * overlapOperator γ5 S * V).det := by
      rw [hCocycleMat, Matrix.det_mul, Matrix.det_mul]
      ring
    exact ⟨hDOvCov, hPLCov, hCocycleMat, hCocycleDet⟩
  · have hGSGh : witnessGaugeG * witnessSignS * witnessGaugeGᴴ = witnessSignS := by
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [witnessGaugeG, witnessSignS, Matrix.mul_apply, Matrix.conjTranspose_apply,
          Fin.sum_univ_two]
    refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
    · ext i j
      fin_cases i <;> fin_cases j <;>
        simp [witnessGamma5, Matrix.mul_apply, Fin.sum_univ_two]
    · ext i j
      fin_cases i <;> fin_cases j <;>
        simp [witnessSignS, Matrix.mul_apply, Fin.sum_univ_two]
    · ext i j
      fin_cases i <;> fin_cases j <;>
        simp [witnessGaugeG, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_two]
    · ext i j
      fin_cases i <;> fin_cases j <;>
        simp [witnessGaugeG, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_two]
    · ext i j
      fin_cases i <;> fin_cases j <;>
        simp [witnessGaugeG, witnessGamma5, Matrix.mul_apply, Fin.sum_univ_two]
    · ext i j
      fin_cases i <;> fin_cases j <;>
        simp [witnessFrameW, overlapProjRight, witnessGamma5, Matrix.mul_apply,
          Matrix.conjTranspose_apply]
      norm_num
    · ext i j
      fin_cases i
      fin_cases j <;>
        simp [witnessFrameW, overlapProjRight, witnessGamma5, Matrix.mul_apply,
          Matrix.conjTranspose_apply, Fin.sum_univ_two]
      norm_num
    · ext i j
      fin_cases i <;> fin_cases j <;>
        simp [witnessFrameV, overlapProjLeft, modifiedChirality, overlapOperator,
          witnessGamma5, witnessSignS, Matrix.mul_apply, Matrix.conjTranspose_apply]
      norm_num
    · rw [hGSGh]
      ext i j
      fin_cases j
      fin_cases i <;>
        simp [witnessFrameV, overlapProjLeft, modifiedChirality, overlapOperator,
          witnessGamma5, witnessSignS, Matrix.mul_apply, Fin.sum_univ_two]
      norm_num

private lemma neg_pow_odd_rat (y : ℚ) (k : ℕ) :
    (-y) ^ (2 * k + 1) = -(y ^ (2 * k + 1)) := by
  rw [pow_succ, pow_mul, neg_sq, ← pow_mul, pow_succ]
  ring

private lemma list_sum_map_neg_rat (L : List ℚ) (f : ℚ → ℚ) :
    (L.map (fun y => -(f y))).sum = -(L.map f).sum := by
  induction L with
  | nil =>
    simp
  | cons a tl ih =>
    simp only [List.map_cons, List.sum_cons, ih]
    ring

private lemma vectorLikeDoubling_odd_powerSum_zero (L : List ℚ) (k : ℕ) :
    hyperchargePowerSum (vectorLikeDoubling L) (2 * k + 1) = 0 := by
  unfold hyperchargePowerSum vectorLikeDoubling
  rw [List.map_append, List.sum_append, List.map_map]
  have hComp :
      ((fun y : ℚ => y ^ (2 * k + 1)) ∘ (fun y : ℚ => -y)) =
        (fun y : ℚ => -(y ^ (2 * k + 1))) := by
    funext y
    exact neg_pow_odd_rat y k
  rw [hComp, list_sum_map_neg_rat L (fun y => y ^ (2 * k + 1))]
  ring

private lemma sm16_power_sum_identities :
    (sm16Doublets.length = 8 ∧
      sm16Singlets.length = 8 ∧
      sm16Hypercharges.length = 16) ∧
    (hyperchargePowerSum sm16Hypercharges 1 = 0 ∧
      hyperchargePowerSum sm16Hypercharges 3 = 0) ∧
    (hyperchargePowerSum sm16Doublets 1 = 0 ∧
      hyperchargePowerSum sm16Singlets 1 = 0) ∧
    (hyperchargePowerSum sm16Doublets 3 = -2 / 9 ∧
      hyperchargePowerSum sm16Doublets 3 ≠ 0 ∧
      hyperchargePowerSum sm16Singlets 3 = 2 / 9 ∧
      hyperchargePowerSum sm16Doublets 3 + hyperchargePowerSum sm16Singlets 3 = 0) ∧
    (hyperchargePowerSum sm16Hypercharges 5 = 5 / 9 ∧
      hyperchargePowerSum sm16Hypercharges 5 ≠ 0) ∧
    (hyperchargePowerSum anomalousCubicOnlyHypercharges 1 = 0 ∧
      hyperchargePowerSum anomalousCubicOnlyHypercharges 3 = -11 / 18 ∧
      hyperchargePowerSum anomalousCubicOnlyHypercharges 3 ≠ 0 ∧
      hyperchargePowerSum anomalousLinearCubicHypercharges 1 = -2 ∧
      hyperchargePowerSum anomalousLinearCubicHypercharges 1 ≠ 0 ∧
      hyperchargePowerSum anomalousLinearCubicHypercharges 3 = -2 ∧
      hyperchargePowerSum anomalousLinearCubicHypercharges 3 ≠ 0) ∧
    (∀ (L : List ℚ) (k : ℕ), hyperchargePowerSum (vectorLikeDoubling L) (2 * k + 1) = 0) := by
  refine ⟨⟨rfl, rfl, rfl⟩, ⟨?_, ?_⟩, ⟨?_, ?_⟩, ⟨?_, ?_, ?_, ?_⟩, ⟨?_, ?_⟩,
    ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩, vectorLikeDoubling_odd_powerSum_zero⟩
  · unfold hyperchargePowerSum sm16Hypercharges sm16Doublets sm16Singlets; norm_num
  · unfold hyperchargePowerSum sm16Hypercharges sm16Doublets sm16Singlets; norm_num
  · unfold hyperchargePowerSum sm16Doublets; norm_num
  · unfold hyperchargePowerSum sm16Singlets; norm_num
  · unfold hyperchargePowerSum sm16Doublets; norm_num
  · unfold hyperchargePowerSum sm16Doublets; norm_num
  · unfold hyperchargePowerSum sm16Singlets; norm_num
  · unfold hyperchargePowerSum sm16Doublets sm16Singlets; norm_num
  · unfold hyperchargePowerSum sm16Hypercharges sm16Doublets sm16Singlets; norm_num
  · unfold hyperchargePowerSum sm16Hypercharges sm16Doublets sm16Singlets; norm_num
  · unfold hyperchargePowerSum anomalousCubicOnlyHypercharges; norm_num
  · unfold hyperchargePowerSum anomalousCubicOnlyHypercharges; norm_num
  · unfold hyperchargePowerSum anomalousCubicOnlyHypercharges; norm_num
  · unfold hyperchargePowerSum anomalousLinearCubicHypercharges sm16Doublets; norm_num
  · unfold hyperchargePowerSum anomalousLinearCubicHypercharges sm16Doublets; norm_num
  · unfold hyperchargePowerSum anomalousLinearCubicHypercharges sm16Doublets; norm_num
  · unfold hyperchargePowerSum anomalousLinearCubicHypercharges sm16Doublets; norm_num

/-- **Headline Theorem 3:** Exact operator-algebraic Ginsparg-Wilson identity, modified chirality
    idempotent chiral projectors, Lüscher chiral intertwining and gauge-transformation determinant
    cocycle, and Standard Model `16_L` hypercharge anomaly power-sum identities.
    1. Over any unital ring `R` (and in particular every finite-dimensional matrix ring `Matrix n n C`),
       given `gamma_5^2 = 1` and `S^2 = 1`, `D_ov = 1 + gamma_5 S` satisfies the exact Ginsparg-Wilson
       identity `D_ov gamma_5 + gamma_5 D_ov = D_ov gamma_5 D_ov`, `gamma_hat_5 = gamma_5 (1 - D_ov) = -S`
       satisfies `gamma_hat_5^2 = 1`, `P_hat_L = (1 - gamma_hat_5) / 2` and `P_R = (1 + gamma_5) / 2` are
       exact idempotents (`P_hat_L^2 = P_hat_L`, `P_R^2 = P_R`), and exact Lüscher chiral intertwining
       `D_ov P_hat_L = P_R D_ov` holds identically.
    2. Under any unitary gauge transformation `G` commuting with `gamma_5`, `D_ov(U^g) = G D_ov(U) G^dag`,
       `P_hat_L(U^g) = G P_hat_L(U) G^dag`, and the projected chiral determinant satisfies the exact
       Lüscher cocycle law `det(W^dag D_ov' V') = det(W^dag G W) * det(V^dag G^dag V') * det(W^dag D_ov V)`,
       witnessed non-vacuously by explicit `2 x 2` / `2 x 1` complex matrices.
    3. One-generation Standard Model `16_L` hypercharges satisfy `sum Y = 0` and `sum Y^3 = 0` (and
       `sum_doublets Y = sum_singlets Y = 0`), while `sum_doublets Y^3 = -2 / 9 != 0` and `sum Y^5 = 5 / 9 != 0`,
       explaining algebraically why pure `U(1)_Y` cancels through `O(g_1^4)` (leaving `O(g_1^5)`),
       `SU(2)_L x U(1)_Y` lifts to `O(g_1^3)`, and vector-like doubling cancels every odd power `2k + 1`. -/
theorem thm_ld4_ginsparg_wilson_overlap_chiral_projectors_and_luscher_cocycle :
    (∀ {R : Type*} [Ring R] (γ5 S : R), γ5 * γ5 = 1 → S * S = 1 →
      overlapOperator γ5 S * γ5 + γ5 * overlapOperator γ5 S =
        overlapOperator γ5 S * γ5 * overlapOperator γ5 S ∧
      modifiedChirality γ5 S = -S ∧
      modifiedChirality γ5 S * modifiedChirality γ5 S = 1 ∧
      γ5 * overlapOperator γ5 S = -(overlapOperator γ5 S * modifiedChirality γ5 S)) ∧
    ((∀ {n : Type*} [Fintype n] [DecidableEq n] (γ5 S : Matrix n n ℂ),
        γ5 * γ5 = 1 → S * S = 1 →
        overlapOperator γ5 S * γ5 + γ5 * overlapOperator γ5 S =
          overlapOperator γ5 S * γ5 * overlapOperator γ5 S ∧
        modifiedChirality γ5 S = -S ∧
        modifiedChirality γ5 S * modifiedChirality γ5 S = 1 ∧
        overlapProjLeft γ5 S * overlapProjLeft γ5 S = overlapProjLeft γ5 S ∧
        overlapProjRight γ5 * overlapProjRight γ5 = overlapProjRight γ5 ∧
        overlapOperator γ5 S * overlapProjLeft γ5 S = overlapProjRight γ5 * overlapOperator γ5 S) ∧
      (∀ {n k : Type*} [Fintype n] [DecidableEq n] [Fintype k] [DecidableEq k]
        (γ5 S G : Matrix n n ℂ) (W V V' : Matrix n k ℂ),
        γ5 * γ5 = 1 → S * S = 1 →
        Gᴴ * G = 1 → G * Gᴴ = 1 → G * γ5 = γ5 * G →
        W * Wᴴ = overlapProjRight γ5 → Wᴴ * overlapProjRight γ5 = Wᴴ →
        V * Vᴴ = overlapProjLeft γ5 S →
        overlapProjLeft γ5 (G * S * Gᴴ) * V' = V' →
        overlapOperator γ5 (G * S * Gᴴ) = G * overlapOperator γ5 S * Gᴴ ∧
        overlapProjLeft γ5 (G * S * Gᴴ) = G * overlapProjLeft γ5 S * Gᴴ ∧
        Wᴴ * overlapOperator γ5 (G * S * Gᴴ) * V' =
          (Wᴴ * G * W) * (Wᴴ * overlapOperator γ5 S * V) * (Vᴴ * Gᴴ * V') ∧
        (Wᴴ * overlapOperator γ5 (G * S * Gᴴ) * V').det =
          (Wᴴ * G * W).det * (Vᴴ * Gᴴ * V').det * (Wᴴ * overlapOperator γ5 S * V).det) ∧
      (witnessGamma5 * witnessGamma5 = 1 ∧
        witnessSignS * witnessSignS = 1 ∧
        witnessGaugeGᴴ * witnessGaugeG = 1 ∧
        witnessGaugeG * witnessGaugeGᴴ = 1 ∧
        witnessGaugeG * witnessGamma5 = witnessGamma5 * witnessGaugeG ∧
        witnessFrameW * witnessFrameWᴴ = overlapProjRight witnessGamma5 ∧
        witnessFrameWᴴ * overlapProjRight witnessGamma5 = witnessFrameWᴴ ∧
        witnessFrameV * witnessFrameVᴴ = overlapProjLeft witnessGamma5 witnessSignS ∧
        overlapProjLeft witnessGamma5 (witnessGaugeG * witnessSignS * witnessGaugeGᴴ) *
          witnessFrameV = witnessFrameV)) ∧
    ((sm16Doublets.length = 8 ∧
        sm16Singlets.length = 8 ∧
        sm16Hypercharges.length = 16) ∧
      (hyperchargePowerSum sm16Hypercharges 1 = 0 ∧
        hyperchargePowerSum sm16Hypercharges 3 = 0) ∧
      (hyperchargePowerSum sm16Doublets 1 = 0 ∧
        hyperchargePowerSum sm16Singlets 1 = 0) ∧
      (hyperchargePowerSum sm16Doublets 3 = -2 / 9 ∧
        hyperchargePowerSum sm16Doublets 3 ≠ 0 ∧
        hyperchargePowerSum sm16Singlets 3 = 2 / 9 ∧
        hyperchargePowerSum sm16Doublets 3 + hyperchargePowerSum sm16Singlets 3 = 0) ∧
      (hyperchargePowerSum sm16Hypercharges 5 = 5 / 9 ∧
        hyperchargePowerSum sm16Hypercharges 5 ≠ 0) ∧
      (hyperchargePowerSum anomalousCubicOnlyHypercharges 1 = 0 ∧
        hyperchargePowerSum anomalousCubicOnlyHypercharges 3 = -11 / 18 ∧
        hyperchargePowerSum anomalousCubicOnlyHypercharges 3 ≠ 0 ∧
        hyperchargePowerSum anomalousLinearCubicHypercharges 1 = -2 ∧
        hyperchargePowerSum anomalousLinearCubicHypercharges 1 ≠ 0 ∧
        hyperchargePowerSum anomalousLinearCubicHypercharges 3 = -2 ∧
        hyperchargePowerSum anomalousLinearCubicHypercharges 3 ≠ 0) ∧
      (∀ (L : List ℚ) (k : ℕ), hyperchargePowerSum (vectorLikeDoubling L) (2 * k + 1) = 0)) := by
  exact ⟨fun γ5 S hγ5 hS => overlap_ring_identities γ5 S hγ5 hS,
    overlap_matrix_projectors_and_cocycle,
    sm16_power_sum_identities⟩

end LoopyD4HorosphereGaugedSMGAndOverlapPfaffian
end Vibe

end

end
