module

public import Mathlib.Analysis.SpecialFunctions.Log.Basic

import Mathlib.Analysis.Complex.ExponentialBounds
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Soft-Wall Dilaton Glueballs and Exact D_4 Fernandez-Procacci Polymer Bridge

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing: (1) exact `D_4` edge-conflict closed-neighborhood independence polynomial derivation directly from the `(3 × K_7) ∪ (3 × K_3)` bridge sums (`138`, `286`) together with strict dominance over clique-cover and Gruber-Kunz bounds and concrete rational witnesses beating Kotecky-Preiss by strictly more than `1.25x` and beating the global edgeless Gruber-Kunz optimum on both `G_edge(D_4)` and `G_vertex(D_4)`, (2) algebraic properties of the continuum quadratic-dilaton Laguerre eigenvalue ladder `softwallEigenvalue c ν p n = 4 c (n + (ν + 1 + p) / 2)` (exact zero second difference and scale-invariant minimal-KKSS degeneracy plus BF-bound and dilaton-sign glueball ratios) contrasted against the constant-second-difference quadratic asymptotic reference `hardwallQuad k n = k (n + 1)^2`, and (3) finite `k`-step pure planar character decimation contraction, Fernandez-Procacci versus Kotecky-Preiss positive-gap window extension, `AllIrrepPositive` sign-preservation versus odd-`q` negativity propagation and even-`q` sign masking under `decimateIter`, and the parameterized open strong-to-Balaban crossover boundary instantiated against Theorem 1's certified `D_4` FP threshold.

Does not prove: Dynamical derivation of the soft-wall quadratic dilaton background `Φ(z) = c z^2` or discrete `{3, 3, 3, 4, 3}` metric-modulation eigenvalues from 4D Yang-Mills, Sturm-Liouville ODE eigenvalue correspondence or exact Bessel-zero hard-wall spectral derivation, in-Lean enumeration of `D_4` root vectors or `G_vertex(D_4)` conflict graphs, Haar-measure cluster expansions, non-Abelian Peter-Weyl transverse bond-moving `B_ζ`, or continuum 4D Yang-Mills mass-gap closure across the open intermediate-coupling crossover window.

Detailed exclusions:
- Theorem 1 derives the exact `d4EdgeIndepPoly` coefficients `138` and `286` directly inside Lean
  from the `Fin 7` bridge indicators `d4BridgeFreePair` and `d4BridgeFreeTriple` for
  `(3 × K_7) ∪ (3 × K_3)`, while the identification of `N_edge(p_0)` on the 4D `D_4` lattice as
  `(3 × K_7) ∪ (3 × K_3)` and the integer coefficients of `d4VertexIndepPoly` (`20445`, `462768`)
  and `d4VertexCliquePoly` (`23183`, `677160`) are externally supplied from the companion
  deterministic laboratory's integer root and graph enumeration rather than enumerated in Lean.
- Theorem 2 formalizes the algebraic Laguerre eigenvalue ladder
  `softwallEigenvalue c ν p n = 4 * c * (n + (ν + 1 + p) / 2)` (for all `c > 0` and
  `0 < ν + 1 + p`) and the constant-`Δ^2` asymptotic reference `hardwallQuad k n = k * (n + 1)^2`;
  it does not derive the 5D Sturm-Liouville ODE spectrum, exact Bessel-zero hard-wall eigenvalues,
  or finite-difference and Langer Cooley-Numerov solves at `ε_cell > 0` (all verified numerically
  in the companion laboratory).
- Theorem 3's `decimateStep q u = u ^ q` and `decimateIter q k u = u ^ (q ^ k)` model pure planar
  plaquette convolution `D_q` without transverse bond-moving `B_ζ` and do not transfer a mass gap
  unconditionally to the un-decimated 4D lattice measure; all concrete `SU(2)` and `SU(3)`
  bare-coupling strong-coupling thresholds, mixed-action character evaluations, and multi-step
  `B_2 ∘ D_4 ∘ B_2` trajectories are computed and cross-checked numerically in the companion
  deterministic laboratory rather than pasted as rational literals inside Lean.

Headline theorems:
1. `Vibe.SoftWallDilatonGlueballsAndFPPolymerBridge.thm_d4_fernandez_procacci_strictly_beats_kotecky_preiss`
2. `Vibe.SoftWallDilatonGlueballsAndFPPolymerBridge.thm_softwall_laguerre_linear_regge_and_spin_splitting`
3. `Vibe.SoftWallDilatonGlueballsAndFPPolymerBridge.thm_multistep_fp_decimation_positive_gap_and_crossover_boundary`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace SoftWallDilatonGlueballsAndFPPolymerBridge

open scoped BigOperators

/-! ## Section 1: Exact D_4 Plaquette Conflict Polynomials and Fernandez-Procacci Dominance -/

/-- Exact closed-neighborhood independence polynomial `I_{N_edge[p_0]}(μ)` for the `D_4`
    edge-sharing plaquette conflict graph `G_edge(D_4)` (`Δ = 21`, `|N[p_0]| = 22`). -/
def d4EdgeIndepPoly (μ : ℝ) : ℝ :=
  1 + 22 * μ + 138 * μ ^ 2 + 286 * μ ^ 3

/-- Three-`K_7` clique-cover upper bound `μ + (1 + 7 * μ)^3 = 1 + 22 μ + 147 μ^2 + 343 μ^3` on
    `N_edge[p_0]` obtained by retaining the three `K_7` edge-cliques while dropping the three
    vertex-disjoint `K_3` tetrahedral bridges. -/
def d4EdgeCliquePoly (μ : ℝ) : ℝ :=
  1 + 22 * μ + 147 * μ ^ 2 + 343 * μ ^ 3

/-- Exact closed-neighborhood independence polynomial `I_{N_vertex[p_0]}(μ)` for the `D_4`
    vertex-sharing plaquette conflict graph `G_vertex(D_4)` (`Δ = 264`, `|N[p_0]| = 265`). -/
def d4VertexIndepPoly (μ : ℝ) : ℝ :=
  1 + 265 * μ + 20445 * μ ^ 2 + 462768 * μ ^ 3

/-- Clique-cover upper bound on `N_vertex[p_0]` in `G_vertex(D_4)`. -/
def d4VertexCliquePoly (μ : ℝ) : ℝ :=
  1 + 265 * μ + 23183 * μ ^ 2 + 677160 * μ ^ 3

/-- Edgeless binomial Gruber-Kunz independence polynomial `(1 + μ)^n` on `n` conflict-free
    vertices. -/
def edgelessIndepPoly (n : ℕ) (μ : ℝ) : ℝ :=
  (1 + μ) ^ n

/-- Fernandez-Procacci activity lower bound `μ / I(μ)` for a closed-neighborhood independence
    polynomial `I`. -/
def fpActivity (poly : ℝ → ℝ) (μ : ℝ) : ℝ :=
  μ / poly μ

/-- Standard Kotecky-Preiss convergence radius `r_KP(Δ) = 1 / ((Δ + 1) * e)`. -/
def koteckyPreissRadius (deg : ℕ) : ℝ :=
  1 / (((deg : ℝ) + 1) * Real.exp 1)

/-- Exact Gruber-Kunz binomial optimum `r_GK(Δ) = Δ^Δ / (Δ + 1)^(Δ + 1)` maximizing
    `μ / (1 + μ)^(Δ + 1)` over `μ > 0`. -/
def gruberKunzRadius (deg : ℕ) : ℝ :=
  ((deg : ℝ) ^ deg) / (((deg : ℝ) + 1) ^ (deg + 1))

/-- Indicator for a non-adjacent pair `(x, y)` chosen across two distinct `K_7` edge-cliques of
    `N_edge(p_0)` when indices `{0, 1, 2}` carry the three vertex-disjoint `K_3` tetrahedral
    bridges. -/
def d4BridgeFreePair (x y : Fin 7) : Bool :=
  !(x == y && x.val < 3)

/-- Indicator for an independent triple `(x, y, z)` chosen across the three `K_7` edge-cliques of
    `N_edge(p_0)` respecting the three vertex-disjoint `K_3` tetrahedral bridges. -/
def d4BridgeFreeTriple (x y z : Fin 7) : Bool :=
  d4BridgeFreePair x y && d4BridgeFreePair x z && d4BridgeFreePair y z

private lemma bernoulli_ge_linear (n : ℕ) (x : ℝ) (hx : -1 ≤ x) :
    1 + (n : ℝ) * x ≤ (1 + x) ^ n := by
  induction n with
  | zero =>
    simp
  | succ n ih =>
    have h1x : 0 ≤ 1 + x := by linarith
    have hmul : (1 + (n : ℝ) * x) * (1 + x) ≤ (1 + x) ^ n * (1 + x) :=
      mul_le_mul_of_nonneg_right ih h1x
    have hsq : 0 ≤ (n : ℝ) * x ^ 2 := by positivity
    rw [pow_succ]
    push_cast
    nlinarith

private lemma one_add_pow_ge_cubic (n : ℕ) (μ : ℝ) (hμ : 0 ≤ μ) :
    1 + (n : ℝ) * μ +
      ((n : ℝ) * ((n : ℝ) - 1) / 2) * μ ^ 2 +
      ((n : ℝ) * ((n : ℝ) - 1) * ((n : ℝ) - 2) / 6) * μ ^ 3 ≤ (1 + μ) ^ n := by
  induction n with
  | zero =>
    simp
  | succ n ih =>
    have h1μ : 0 ≤ 1 + μ := by linarith
    have hmul :
        (1 + (n : ℝ) * μ +
          ((n : ℝ) * ((n : ℝ) - 1) / 2) * μ ^ 2 +
          ((n : ℝ) * ((n : ℝ) - 1) * ((n : ℝ) - 2) / 6) * μ ^ 3) * (1 + μ) ≤
          (1 + μ) ^ n * (1 + μ) :=
      mul_le_mul_of_nonneg_right ih h1μ
    have hcoeff : 0 ≤ (n : ℝ) * ((n : ℝ) - 1) * ((n : ℝ) - 2) / 6 := by
      rcases n with _ | _ | _ | m
      · norm_num
      · norm_num
      · norm_num
      · have hm : (0 : ℝ) ≤ (m : ℝ) := Nat.cast_nonneg m
        push_cast
        have h1 : (0 : ℝ) ≤ (m : ℝ) + 1 + 1 + 1 := by linarith
        have h2 : (0 : ℝ) ≤ (m : ℝ) + 1 + 1 + 1 - 1 := by linarith
        have h3 : (0 : ℝ) ≤ (m : ℝ) + 1 + 1 + 1 - 2 := by linarith
        positivity
    have hextra : 0 ≤ ((n : ℝ) * ((n : ℝ) - 1) * ((n : ℝ) - 2) / 6) * μ ^ 4 := by
      positivity
    have hstep : (1 + μ) ^ (n + 1) = (1 + μ) ^ n * (1 + μ) := pow_succ (1 + μ) n
    have halg :
        (1 + (n : ℝ) * μ +
          ((n : ℝ) * ((n : ℝ) - 1) / 2) * μ ^ 2 +
          ((n : ℝ) * ((n : ℝ) - 1) * ((n : ℝ) - 2) / 6) * μ ^ 3) * (1 + μ) =
          1 + ((n + 1 : ℕ) : ℝ) * μ +
            (((n + 1 : ℕ) : ℝ) * (((n + 1 : ℕ) : ℝ) - 1) / 2) * μ ^ 2 +
            (((n + 1 : ℕ) : ℝ) * (((n + 1 : ℕ) : ℝ) - 1) * (((n + 1 : ℕ) : ℝ) - 2) / 6) * μ ^ 3 +
            ((n : ℝ) * ((n : ℝ) - 1) * ((n : ℝ) - 2) / 6) * μ ^ 4 := by
      push_cast
      ring
    linarith [hstep, hmul, halg, hextra]

private lemma d4_edge_clique_identity (μ : ℝ) :
    d4EdgeCliquePoly μ = μ + (1 + 7 * μ) ^ 3 := by
  unfold d4EdgeCliquePoly
  ring

private lemma d4_edge_bridge_pair_row (x : Fin 7) :
    (∑ y : Fin 7, if d4BridgeFreePair x y then (1 : ℕ) else 0) =
      if x.val < 3 then 6 else 7 := by
  fin_cases x <;> decide

private lemma d4_edge_bridge_pair_count :
    3 * (∑ x : Fin 7, ∑ y : Fin 7, if d4BridgeFreePair x y then (1 : ℕ) else 0) = 138 := by
  have hinner :
      (∑ x : Fin 7, ∑ y : Fin 7, if d4BridgeFreePair x y then (1 : ℕ) else 0) =
        ∑ x : Fin 7, (if x.val < 3 then (6 : ℕ) else 7) := by
    refine Finset.sum_congr rfl ?_
    intro x _
    exact d4_edge_bridge_pair_row x
  rw [hinner]
  decide

private lemma d4_edge_bridge_triple_slice (x y : Fin 7) :
    (∑ z : Fin 7, if d4BridgeFreeTriple x y z then (1 : ℕ) else 0) =
      if !d4BridgeFreePair x y then 0
      else if x.val < 3 && y.val < 3 then 5
      else if x.val < 3 || y.val < 3 then 6
      else 7 := by
  fin_cases x <;> fin_cases y <;> decide

private lemma d4_edge_bridge_triple_row (x : Fin 7) :
    (∑ y : Fin 7, ∑ z : Fin 7, if d4BridgeFreeTriple x y z then (1 : ℕ) else 0) =
      if x.val < 3 then 34 else 46 := by
  have hrow :
      (∑ y : Fin 7, ∑ z : Fin 7, if d4BridgeFreeTriple x y z then (1 : ℕ) else 0) =
        ∑ y : Fin 7,
          (if !d4BridgeFreePair x y then (0 : ℕ)
          else if x.val < 3 && y.val < 3 then 5
          else if x.val < 3 || y.val < 3 then 6
          else 7) := by
    refine Finset.sum_congr rfl ?_
    intro y _
    exact d4_edge_bridge_triple_slice x y
  rw [hrow]
  fin_cases x <;> decide

private lemma d4_edge_bridge_triple_count :
    (∑ x : Fin 7, ∑ y : Fin 7, ∑ z : Fin 7,
      if d4BridgeFreeTriple x y z then (1 : ℕ) else 0) = 286 := by
  have hsum :
      (∑ x : Fin 7, ∑ y : Fin 7, ∑ z : Fin 7,
        if d4BridgeFreeTriple x y z then (1 : ℕ) else 0) =
        ∑ x : Fin 7, (if x.val < 3 then (34 : ℕ) else 46) := by
    refine Finset.sum_congr rfl ?_
    intro x _
    exact d4_edge_bridge_triple_row x
  rw [hsum]
  decide

private lemma d4_edge_indep_poly_from_bridges (μ : ℝ) :
    d4EdgeIndepPoly μ =
      1 + 22 * μ +
      ((3 * (∑ x : Fin 7, ∑ y : Fin 7,
        if d4BridgeFreePair x y then (1 : ℕ) else 0) : ℕ) : ℝ) * μ ^ 2 +
      (((∑ x : Fin 7, ∑ y : Fin 7, ∑ z : Fin 7,
        if d4BridgeFreeTriple x y z then (1 : ℕ) else 0) : ℕ) : ℝ) * μ ^ 3 := by
  rw [d4_edge_bridge_pair_count, d4_edge_bridge_triple_count]
  unfold d4EdgeIndepPoly
  push_cast
  ring

private lemma d4_edge_poly_and_activity_dominance (μ : ℝ) (hμ : 0 < μ) :
    0 < d4EdgeIndepPoly μ ∧
    d4EdgeIndepPoly μ < d4EdgeCliquePoly μ ∧
    d4EdgeCliquePoly μ < edgelessIndepPoly 22 μ ∧
    fpActivity (edgelessIndepPoly 22) μ < fpActivity d4EdgeCliquePoly μ ∧
    fpActivity d4EdgeCliquePoly μ < fpActivity d4EdgeIndepPoly μ := by
  have hpos : 0 < d4EdgeIndepPoly μ := by
    unfold d4EdgeIndepPoly
    positivity
  have hlt1 : d4EdgeIndepPoly μ < d4EdgeCliquePoly μ := by
    unfold d4EdgeIndepPoly d4EdgeCliquePoly
    have hμ2 : 0 < μ ^ 2 := by positivity
    have hμ3 : 0 < μ ^ 3 := by positivity
    linarith
  have hcubic :
      1 + 22 * μ + 231 * μ ^ 2 + 1540 * μ ^ 3 ≤ edgelessIndepPoly 22 μ := by
    have h := one_add_pow_ge_cubic 22 μ (le_of_lt hμ)
    unfold edgelessIndepPoly
    norm_num at h ⊢
    linarith
  have hlt2 : d4EdgeCliquePoly μ < edgelessIndepPoly 22 μ := by
    unfold d4EdgeCliquePoly
    have hμ2 : 0 < μ ^ 2 := by positivity
    have hμ3 : 0 < μ ^ 3 := by positivity
    linarith
  have hclique_pos : 0 < d4EdgeCliquePoly μ := lt_trans hpos hlt1
  have hact1 : fpActivity (edgelessIndepPoly 22) μ < fpActivity d4EdgeCliquePoly μ := by
    unfold fpActivity
    exact div_lt_div_of_pos_left hμ hclique_pos hlt2
  have hact2 : fpActivity d4EdgeCliquePoly μ < fpActivity d4EdgeIndepPoly μ := by
    unfold fpActivity
    exact div_lt_div_of_pos_left hμ hpos hlt1
  exact ⟨hpos, hlt1, hlt2, hact1, hact2⟩

private lemma d4_vertex_poly_and_activity_dominance (μ : ℝ) (hμ : 0 < μ) :
    0 < d4VertexIndepPoly μ ∧
    d4VertexIndepPoly μ < d4VertexCliquePoly μ ∧
    d4VertexCliquePoly μ < edgelessIndepPoly 265 μ ∧
    fpActivity (edgelessIndepPoly 265) μ < fpActivity d4VertexCliquePoly μ ∧
    fpActivity d4VertexCliquePoly μ < fpActivity d4VertexIndepPoly μ := by
  have hpos : 0 < d4VertexIndepPoly μ := by
    unfold d4VertexIndepPoly
    positivity
  have hlt1 : d4VertexIndepPoly μ < d4VertexCliquePoly μ := by
    unfold d4VertexIndepPoly d4VertexCliquePoly
    have hμ2 : 0 < μ ^ 2 := by positivity
    have hμ3 : 0 < μ ^ 3 := by positivity
    linarith
  have hcubic :
      1 + 265 * μ + 34980 * μ ^ 2 + 3066580 * μ ^ 3 ≤ edgelessIndepPoly 265 μ := by
    have h := one_add_pow_ge_cubic 265 μ (le_of_lt hμ)
    unfold edgelessIndepPoly
    norm_num at h ⊢
    linarith
  have hlt2 : d4VertexCliquePoly μ < edgelessIndepPoly 265 μ := by
    unfold d4VertexCliquePoly
    have hμ2 : 0 < μ ^ 2 := by positivity
    have hμ3 : 0 < μ ^ 3 := by positivity
    linarith
  have hclique_pos : 0 < d4VertexCliquePoly μ := lt_trans hpos hlt1
  have hact1 : fpActivity (edgelessIndepPoly 265) μ < fpActivity d4VertexCliquePoly μ := by
    unfold fpActivity
    exact div_lt_div_of_pos_left hμ hclique_pos hlt2
  have hact2 : fpActivity d4VertexCliquePoly μ < fpActivity d4VertexIndepPoly μ := by
    unfold fpActivity
    exact div_lt_div_of_pos_left hμ hpos hlt1
  exact ⟨hpos, hlt1, hlt2, hact1, hact2⟩

private lemma exp_one_gt_2718_div_1000 : (2718 : ℝ) / 1000 < Real.exp 1 := by
  have h := Real.exp_one_gt_d9
  linarith

private lemma d4_edge_fp_witness_three_fortieths :
    fpActivity d4EdgeIndepPoly (3 / 40) = 2400 / 113501 ∧
    (211 : ℝ) / 10000 < fpActivity d4EdgeIndepPoly (3 / 40) ∧
    fpActivity d4EdgeIndepPoly (3 / 40) < 1 ∧
    koteckyPreissRadius 21 < 1 / (22 * (2718 / 1000)) ∧
    (1 : ℝ) / (22 * (2718 / 1000)) < 168 / 10000 ∧
    (5 / 4 : ℝ) * (1 / (22 * (2718 / 1000))) < fpActivity d4EdgeIndepPoly (3 / 40) ∧
    (5 / 4 : ℝ) * koteckyPreissRadius 21 < fpActivity d4EdgeIndepPoly (3 / 40) := by
  have hval : fpActivity d4EdgeIndepPoly (3 / 40) = 2400 / 113501 := by
    unfold fpActivity d4EdgeIndepPoly
    norm_num
  have hkp : koteckyPreissRadius 21 < 1 / (22 * (2718 / 1000)) := by
    unfold koteckyPreissRadius
    have he := exp_one_gt_2718_div_1000
    have hden_pos : (0 : ℝ) < 22 * (2718 / 1000) := by norm_num
    have hden_lt : 22 * ((2718 : ℝ) / 1000) < (((21 : ℕ) : ℝ) + 1) * Real.exp 1 := by
      push_cast
      linarith
    exact one_div_lt_one_div_of_lt hden_pos hden_lt
  have h1 : (211 : ℝ) / 10000 < fpActivity d4EdgeIndepPoly (3 / 40) := by
    rw [hval]
    norm_num
  have h2 : fpActivity d4EdgeIndepPoly (3 / 40) < 1 := by
    rw [hval]
    norm_num
  have h3 : (1 : ℝ) / (22 * (2718 / 1000)) < 168 / 10000 := by norm_num
  have h4 : (5 / 4 : ℝ) * (1 / (22 * (2718 / 1000))) < fpActivity d4EdgeIndepPoly (3 / 40) := by
    rw [hval]
    norm_num
  have h5 : (5 / 4 : ℝ) * koteckyPreissRadius 21 < fpActivity d4EdgeIndepPoly (3 / 40) := by
    linarith
  exact ⟨hval, h1, h2, hkp, h3, h4, h5⟩

private lemma d4_vertex_fp_witness_one_over_160 :
    fpActivity d4VertexIndepPoly (1 / 160) = 25600 / 14613968 ∧
    (175 : ℝ) / 100000 < fpActivity d4VertexIndepPoly (1 / 160) ∧
    fpActivity d4VertexIndepPoly (1 / 160) < 1 ∧
    koteckyPreissRadius 264 < 1 / (265 * (2718 / 1000)) ∧
    (1 : ℝ) / (265 * (2718 / 1000)) < 139 / 100000 ∧
    (5 / 4 : ℝ) * (1 / (265 * (2718 / 1000))) < fpActivity d4VertexIndepPoly (1 / 160) ∧
    (5 / 4 : ℝ) * koteckyPreissRadius 264 < fpActivity d4VertexIndepPoly (1 / 160) := by
  have hval : fpActivity d4VertexIndepPoly (1 / 160) = 25600 / 14613968 := by
    unfold fpActivity d4VertexIndepPoly
    norm_num
  have hkp : koteckyPreissRadius 264 < 1 / (265 * (2718 / 1000)) := by
    unfold koteckyPreissRadius
    have he := exp_one_gt_2718_div_1000
    have hden_pos : (0 : ℝ) < 265 * (2718 / 1000) := by norm_num
    have hden_lt : 265 * ((2718 : ℝ) / 1000) < (((264 : ℕ) : ℝ) + 1) * Real.exp 1 := by
      push_cast
      linarith
    exact one_div_lt_one_div_of_lt hden_pos hden_lt
  have h1 : (175 : ℝ) / 100000 < fpActivity d4VertexIndepPoly (1 / 160) := by
    rw [hval]
    norm_num
  have h2 : fpActivity d4VertexIndepPoly (1 / 160) < 1 := by
    rw [hval]
    norm_num
  have h3 : (1 : ℝ) / (265 * (2718 / 1000)) < 139 / 100000 := by norm_num
  have h4 : (5 / 4 : ℝ) * (1 / (265 * (2718 / 1000))) < fpActivity d4VertexIndepPoly (1 / 160) := by
    rw [hval]
    norm_num
  have h5 : (5 / 4 : ℝ) * koteckyPreissRadius 264 < fpActivity d4VertexIndepPoly (1 / 160) := by
    linarith
  exact ⟨hval, h1, h2, hkp, h3, h4, h5⟩

private lemma edgeless_gruber_kunz_optimum (deg : ℕ) (hdeg : 1 ≤ deg) :
    (∀ μ : ℝ, 0 < μ →
      fpActivity (edgelessIndepPoly (deg + 1)) μ ≤ gruberKunzRadius deg) ∧
    fpActivity (edgelessIndepPoly (deg + 1)) (1 / (deg : ℝ)) = gruberKunzRadius deg := by
  have hd_pos : (0 : ℝ) < (deg : ℝ) := Nat.cast_pos.mpr (by omega)
  have hd1_pos : (0 : ℝ) < (deg : ℝ) + 1 := by linarith
  have hd_ne : (deg : ℝ) ≠ 0 := ne_of_gt hd_pos
  have hd1_ne : (deg : ℝ) + 1 ≠ 0 := ne_of_gt hd1_pos
  constructor
  · intro μ hμ
    let x : ℝ := ((deg : ℝ) / ((deg : ℝ) + 1)) * (μ - 1 / (deg : ℝ))
    have h1x : 1 + x = ((deg : ℝ) / ((deg : ℝ) + 1)) * (1 + μ) := by
      dsimp [x]
      field_simp [hd_ne, hd1_ne]
      ring
    have hx_ge : -1 ≤ x := by
      have hpos : 0 < 1 + x := by
        rw [h1x]
        positivity
      linarith
    have hbern := bernoulli_ge_linear (deg + 1) x hx_ge
    have hlhs : 1 + ((deg + 1 : ℕ) : ℝ) * x = (deg : ℝ) * μ := by
      dsimp [x]
      push_cast
      field_simp [hd_ne, hd1_ne]
      ring
    rw [hlhs, h1x, mul_pow, div_pow] at hbern
    unfold fpActivity edgelessIndepPoly gruberKunzRadius
    have hden1 : 0 < (1 + μ) ^ (deg + 1) := by positivity
    have hden2 : 0 < ((deg : ℝ) + 1) ^ (deg + 1) := by positivity
    rw [div_le_div_iff₀ hden1 hden2]
    have hmul :
        (deg : ℝ) * μ * ((deg : ℝ) + 1) ^ (deg + 1) ≤
          (deg : ℝ) ^ (deg + 1) * (1 + μ) ^ (deg + 1) := by
      have hscaled := mul_le_mul_of_nonneg_right hbern (le_of_lt hden2)
      have hsimp :
          (deg : ℝ) ^ (deg + 1) / ((deg : ℝ) + 1) ^ (deg + 1) * (1 + μ) ^ (deg + 1) *
              ((deg : ℝ) + 1) ^ (deg + 1) =
            (deg : ℝ) ^ (deg + 1) * (1 + μ) ^ (deg + 1) := by
        have hne : ((deg : ℝ) + 1) ^ (deg + 1) ≠ 0 := ne_of_gt hden2
        field_simp [hne]
      linarith
    have hpow : (deg : ℝ) ^ (deg + 1) = (deg : ℝ) * (deg : ℝ) ^ deg := by
      rw [pow_succ']
    rw [hpow] at hmul
    nlinarith [hd_pos]
  · unfold fpActivity edgelessIndepPoly gruberKunzRadius
    have hsum : 1 + 1 / (deg : ℝ) = ((deg : ℝ) + 1) / (deg : ℝ) := by
      field_simp [hd_ne]
    rw [hsum, div_pow]
    field_simp [hd_ne, hd1_ne]
    exact pow_succ' (deg : ℝ) deg

private lemma edgeless_d4_control_vs_fp :
    (∀ μ : ℝ, 0 < μ → fpActivity (edgelessIndepPoly 22) μ ≤ gruberKunzRadius 21) ∧
    fpActivity (edgelessIndepPoly 22) (1 / 21) = gruberKunzRadius 21 ∧
    gruberKunzRadius 21 < 172 / 10000 ∧
    (6 / 5 : ℝ) * gruberKunzRadius 21 < fpActivity d4EdgeIndepPoly (3 / 40) := by
  have hopt := edgeless_gruber_kunz_optimum 21 (by norm_num)
  have hgk_lt : gruberKunzRadius 21 < 172 / 10000 := by
    unfold gruberKunzRadius
    norm_num
  have hfp_val : fpActivity d4EdgeIndepPoly (3 / 40) = 2400 / 113501 :=
    d4_edge_fp_witness_three_fortieths.1
  have hbeat : (6 / 5 : ℝ) * gruberKunzRadius 21 < fpActivity d4EdgeIndepPoly (3 / 40) := by
    rw [hfp_val]
    linarith
  refine ⟨?_, ?_, hgk_lt, hbeat⟩
  · simpa using hopt.1
  · simpa using hopt.2

/-- **Headline Theorem 1 (Exact D_4 Fernandez-Procacci Strictly Beats Kotecky-Preiss):**
    Establishes the `(3 × K_7) ∪ (3 × K_3)` bridge combinatorics (`138` independent pairs, `286`
    independent triples), explicitly bridges `d4EdgeIndepPoly μ` to those `Fin 7` bridge sums and
    `d4EdgeCliquePoly μ` to `μ + (1 + 7 μ)^3`, proves strict polynomial and Fernandez-Procacci
    activity dominance over clique-cover and binomial Gruber-Kunz bounds for all `μ > 0` on both
    `G_edge(D_4)` (`|N[p_0]| = 22`) and `G_vertex(D_4)` (`|N[p_0]| = 265`), certifies concrete
    rational witnesses at `μ = 3 / 40` and `μ = 1 / 160` beating Kotecky-Preiss by strictly more
    than `1.25x` (`> 5 / 4`), and proves the exact edgeless binomial negative control achieving no
    strict improvement over Gruber-Kunz `21^21 / 22^22` at any `μ > 0`. -/
theorem thm_d4_fernandez_procacci_strictly_beats_kotecky_preiss :
    ((∀ μ : ℝ, d4EdgeCliquePoly μ = μ + (1 + 7 * μ) ^ 3) ∧
      3 * (∑ x : Fin 7, ∑ y : Fin 7, if d4BridgeFreePair x y then (1 : ℕ) else 0) = 138 ∧
      (∑ x : Fin 7, ∑ y : Fin 7, ∑ z : Fin 7,
        if d4BridgeFreeTriple x y z then (1 : ℕ) else 0) = 286 ∧
      (∀ μ : ℝ, d4EdgeIndepPoly μ =
        1 + 22 * μ +
        ((3 * (∑ x : Fin 7, ∑ y : Fin 7,
          if d4BridgeFreePair x y then (1 : ℕ) else 0) : ℕ) : ℝ) * μ ^ 2 +
        (((∑ x : Fin 7, ∑ y : Fin 7, ∑ z : Fin 7,
          if d4BridgeFreeTriple x y z then (1 : ℕ) else 0) : ℕ) : ℝ) * μ ^ 3)) ∧
    (∀ μ : ℝ, 0 < μ →
      0 < d4EdgeIndepPoly μ ∧
      d4EdgeIndepPoly μ < d4EdgeCliquePoly μ ∧
      d4EdgeCliquePoly μ < edgelessIndepPoly 22 μ ∧
      fpActivity (edgelessIndepPoly 22) μ < fpActivity d4EdgeCliquePoly μ ∧
      fpActivity d4EdgeCliquePoly μ < fpActivity d4EdgeIndepPoly μ) ∧
    (∀ μ : ℝ, 0 < μ →
      0 < d4VertexIndepPoly μ ∧
      d4VertexIndepPoly μ < d4VertexCliquePoly μ ∧
      d4VertexCliquePoly μ < edgelessIndepPoly 265 μ ∧
      fpActivity (edgelessIndepPoly 265) μ < fpActivity d4VertexCliquePoly μ ∧
      fpActivity d4VertexCliquePoly μ < fpActivity d4VertexIndepPoly μ) ∧
    (fpActivity d4EdgeIndepPoly (3 / 40) = 2400 / 113501 ∧
      (211 : ℝ) / 10000 < fpActivity d4EdgeIndepPoly (3 / 40) ∧
      fpActivity d4EdgeIndepPoly (3 / 40) < 1 ∧
      koteckyPreissRadius 21 < 1 / (22 * (2718 / 1000)) ∧
      (1 : ℝ) / (22 * (2718 / 1000)) < 168 / 10000 ∧
      (5 / 4 : ℝ) * (1 / (22 * (2718 / 1000))) < fpActivity d4EdgeIndepPoly (3 / 40) ∧
      (5 / 4 : ℝ) * koteckyPreissRadius 21 < fpActivity d4EdgeIndepPoly (3 / 40)) ∧
    (fpActivity d4VertexIndepPoly (1 / 160) = 25600 / 14613968 ∧
      (175 : ℝ) / 100000 < fpActivity d4VertexIndepPoly (1 / 160) ∧
      fpActivity d4VertexIndepPoly (1 / 160) < 1 ∧
      koteckyPreissRadius 264 < 1 / (265 * (2718 / 1000)) ∧
      (1 : ℝ) / (265 * (2718 / 1000)) < 139 / 100000 ∧
      (5 / 4 : ℝ) * (1 / (265 * (2718 / 1000))) < fpActivity d4VertexIndepPoly (1 / 160) ∧
      (5 / 4 : ℝ) * koteckyPreissRadius 264 < fpActivity d4VertexIndepPoly (1 / 160)) ∧
    ((∀ deg : ℕ, 1 ≤ deg →
        (∀ μ : ℝ, 0 < μ →
          fpActivity (edgelessIndepPoly (deg + 1)) μ ≤ gruberKunzRadius deg) ∧
        fpActivity (edgelessIndepPoly (deg + 1)) (1 / (deg : ℝ)) = gruberKunzRadius deg) ∧
      (∀ μ : ℝ, 0 < μ → fpActivity (edgelessIndepPoly 22) μ ≤ gruberKunzRadius 21) ∧
      fpActivity (edgelessIndepPoly 22) (1 / 21) = gruberKunzRadius 21 ∧
      gruberKunzRadius 21 < 172 / 10000 ∧
      (6 / 5 : ℝ) * gruberKunzRadius 21 < fpActivity d4EdgeIndepPoly (3 / 40)) :=
  ⟨⟨d4_edge_clique_identity, d4_edge_bridge_pair_count, d4_edge_bridge_triple_count,
    d4_edge_indep_poly_from_bridges⟩,
   d4_edge_poly_and_activity_dominance,
   d4_vertex_poly_and_activity_dominance,
   d4_edge_fp_witness_three_fortieths,
   d4_vertex_fp_witness_one_over_160,
   ⟨edgeless_gruber_kunz_optimum, edgeless_d4_control_vs_fp⟩⟩

/-! ## Section 2: Soft-Wall Quadratic-Dilaton Laguerre Spectrum and Glueball Spin Splitting -/

/-- Exact continuum quadratic-dilaton soft-wall Laguerre eigenvalue ladder
    `m_{J, n}^2 = 4 * c * (n + (ν + 1 + p) / 2)`. -/
def softwallEigenvalue (c ν p : ℝ) (n : ℕ) : ℝ :=
  4 * c * ((n : ℝ) + (ν + 1 + p) / 2)

/-- Hard-wall quadratic-asymptotic Kaluza-Klein reference ladder `k * (n + 1)^2`. -/
def hardwallQuad (k : ℝ) (n : ℕ) : ℝ :=
  k * ((n : ℝ) + 1) ^ 2

/-- First forward finite difference `Δ f(n) = f(n + 1) - f(n)`. -/
def firstDiff (f : ℕ → ℝ) (n : ℕ) : ℝ :=
  f (n + 1) - f n

/-- Second forward finite difference `Δ^2 f(n) = Δ f(n + 1) - Δ f(n)`. -/
def secondDiff (f : ℕ → ℝ) (n : ℕ) : ℝ :=
  firstDiff f (n + 1) - firstDiff f n

private lemma softwall_linear_regge_properties :
    ∀ c ν p : ℝ, 0 < c → 0 < ν + 1 + p →
      0 < softwallEigenvalue c ν p 0 ∧
      (∀ n : ℕ, 0 < softwallEigenvalue c ν p n) ∧
      (∀ n : ℕ, softwallEigenvalue c ν p n < softwallEigenvalue c ν p (n + 1)) ∧
      (∀ n1 n2 : ℕ, n1 < n2 → softwallEigenvalue c ν p n1 < softwallEigenvalue c ν p n2) ∧
      (∀ n : ℕ, firstDiff (softwallEigenvalue c ν p) n = 4 * c) ∧
      (∀ n : ℕ, secondDiff (softwallEigenvalue c ν p) n = 0) := by
  intro c ν p hc hsum
  have h0 : 0 < softwallEigenvalue c ν p 0 := by
    unfold softwallEigenvalue
    simp only [Nat.cast_zero, zero_add]
    nlinarith
  have hall : ∀ n : ℕ, 0 < softwallEigenvalue c ν p n := by
    intro n
    unfold softwallEigenvalue
    have hn : (0 : ℝ) ≤ (n : ℝ) := Nat.cast_nonneg n
    nlinarith
  have hdiff1 : ∀ n : ℕ, firstDiff (softwallEigenvalue c ν p) n = 4 * c := by
    intro n
    unfold firstDiff softwallEigenvalue
    push_cast
    ring
  have hstep : ∀ n : ℕ, softwallEigenvalue c ν p n < softwallEigenvalue c ν p (n + 1) := by
    intro n
    have h := hdiff1 n
    unfold firstDiff at h
    linarith
  have hmono : ∀ n1 n2 : ℕ, n1 < n2 → softwallEigenvalue c ν p n1 < softwallEigenvalue c ν p n2 := by
    intro n1 n2 hlt
    unfold softwallEigenvalue
    have hcast : (n1 : ℝ) < (n2 : ℝ) := Nat.cast_lt.mpr hlt
    nlinarith
  have hdiff2 : ∀ n : ℕ, secondDiff (softwallEigenvalue c ν p) n = 0 := by
    intro n
    unfold secondDiff
    rw [hdiff1, hdiff1]
    ring
  exact ⟨h0, hall, hstep, hmono, hdiff1, hdiff2⟩

private lemma hardwall_quadratic_curvature :
    ∀ k : ℝ, 0 < k →
      (∀ n : ℕ, firstDiff (hardwallQuad k) n = k * (2 * (n : ℝ) + 3)) ∧
      (∀ n : ℕ, firstDiff (hardwallQuad k) n < firstDiff (hardwallQuad k) (n + 1)) ∧
      (∀ n : ℕ, secondDiff (hardwallQuad k) n = 2 * k ∧ 0 < secondDiff (hardwallQuad k) n) := by
  intro k hk
  have hd1 : ∀ n : ℕ, firstDiff (hardwallQuad k) n = k * (2 * (n : ℝ) + 3) := by
    intro n
    unfold firstDiff hardwallQuad
    push_cast
    ring
  have hd1_inc : ∀ n : ℕ, firstDiff (hardwallQuad k) n < firstDiff (hardwallQuad k) (n + 1) := by
    intro n
    rw [hd1, hd1]
    push_cast
    linarith
  have hd2 : ∀ n : ℕ, secondDiff (hardwallQuad k) n = 2 * k ∧ 0 < secondDiff (hardwallQuad k) n := by
    intro n
    have heq : secondDiff (hardwallQuad k) n = 2 * k := by
      unfold secondDiff
      rw [hd1, hd1]
      push_cast
      ring
    exact ⟨heq, by linarith⟩
  exact ⟨hd1, hd1_inc, hd2⟩

private lemma softwall_degeneracy_monotonicity_and_scale_invariance :
    (∀ c ν0 ν2 p0 p2 : ℝ, 0 < c → 0 < ν0 + 1 + p0 → ν0 = ν2 → p0 = p2 →
      softwallEigenvalue c ν2 p2 0 / softwallEigenvalue c ν0 p0 0 = 1) ∧
    (∀ c : ℝ, 0 < c →
      softwallEigenvalue c 2 1 0 / softwallEigenvalue c 2 1 0 = 1 ∧
      softwallEigenvalue c 2 1 1 / softwallEigenvalue c 2 1 0 = 3 / 2 ∧
      softwallEigenvalue c 4 1 0 / softwallEigenvalue c 2 1 0 = 3 / 2 ∧
      softwallEigenvalue c 6 1 0 / softwallEigenvalue c 2 1 0 = 2) ∧
    (∀ c : ℝ, 0 < c → ∀ n : ℕ,
      (∀ ν1 ν2 p : ℝ, ν1 < ν2 → softwallEigenvalue c ν1 p n < softwallEigenvalue c ν2 p n) ∧
      (∀ ν p1 p2 : ℝ, p1 < p2 → softwallEigenvalue c ν p1 n < softwallEigenvalue c ν p2 n)) ∧
    (∀ c1 c2 ν1 p1 ν2 p2 : ℝ, ∀ n1 n2 : ℕ,
      0 < c1 → 0 < c2 → 0 < (n1 : ℝ) + (ν1 + 1 + p1) / 2 →
      softwallEigenvalue c1 ν2 p2 n2 / softwallEigenvalue c1 ν1 p1 n1 =
        softwallEigenvalue c2 ν2 p2 n2 / softwallEigenvalue c2 ν1 p1 n1) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro c ν0 ν2 p0 p2 hc hsum hν hp
    subst hν
    subst hp
    have hpos : 0 < softwallEigenvalue c ν0 p0 0 := by
      unfold softwallEigenvalue
      simp only [Nat.cast_zero, zero_add]
      nlinarith
    exact div_self (ne_of_gt hpos)
  · intro c hc
    have hcne : c ≠ 0 := ne_of_gt hc
    unfold softwallEigenvalue
    refine ⟨?_, ?_, ?_, ?_⟩
    · push_cast; field_simp [hcne]
    · push_cast; field_simp [hcne]; ring
    · push_cast; field_simp [hcne]; ring
    · push_cast; field_simp [hcne]; ring
  · intro c hc n
    constructor
    · intro ν1 ν2 p hlt
      unfold softwallEigenvalue
      nlinarith
    · intro ν p1 p2 hlt
      unfold softwallEigenvalue
      nlinarith
  · intro c1 c2 ν1 p1 ν2 p2 n1 n2 hc1 hc2 hden
    unfold softwallEigenvalue
    have hc1ne : c1 ≠ 0 := ne_of_gt hc1
    have hc2ne : c2 ≠ 0 := ne_of_gt hc2
    have hdenne : (n1 : ℝ) + (ν1 + 1 + p1) / 2 ≠ 0 := ne_of_gt hden
    field_simp [hc1ne, hc2ne, hdenne]

private lemma sqrt_div_of_nonneg_ratio {a b r : ℝ} (ha : 0 ≤ a) (h : a / b = r) :
    Real.sqrt a / Real.sqrt b = Real.sqrt r := by
  rw [← Real.sqrt_div ha, h]

private lemma softwall_discrete_split_ratios :
    (∀ c : ℝ, 0 < c →
      softwallEigenvalue c 2 1 0 / softwallEigenvalue c 0 1 0 = 2 ∧
      Real.sqrt (softwallEigenvalue c 2 1 0) / Real.sqrt (softwallEigenvalue c 0 1 0) =
        Real.sqrt 2 ∧
      softwallEigenvalue c 0 1 1 / softwallEigenvalue c 0 1 0 = 2 ∧
      Real.sqrt (softwallEigenvalue c 0 1 1) / Real.sqrt (softwallEigenvalue c 0 1 0) =
        Real.sqrt 2 ∧
      softwallEigenvalue c 4 1 0 / softwallEigenvalue c 0 1 0 = 3 ∧
      Real.sqrt (softwallEigenvalue c 4 1 0) / Real.sqrt (softwallEigenvalue c 0 1 0) =
        Real.sqrt 3 ∧
      softwallEigenvalue c 6 1 0 / softwallEigenvalue c 0 1 0 = 4 ∧
      Real.sqrt (softwallEigenvalue c 6 1 0) / Real.sqrt (softwallEigenvalue c 0 1 0) = 2) ∧
    (∀ c : ℝ, 0 < c →
      softwallEigenvalue c 2 1 0 / softwallEigenvalue c 2 (-1) 0 = 2 ∧
      Real.sqrt (softwallEigenvalue c 2 1 0) / Real.sqrt (softwallEigenvalue c 2 (-1) 0) =
        Real.sqrt 2 ∧
      softwallEigenvalue c 2 (-1) 1 / softwallEigenvalue c 2 (-1) 0 = 2 ∧
      Real.sqrt (softwallEigenvalue c 2 (-1) 1) / Real.sqrt (softwallEigenvalue c 2 (-1) 0) =
        Real.sqrt 2 ∧
      softwallEigenvalue c 4 1 0 / softwallEigenvalue c 2 (-1) 0 = 3 ∧
      Real.sqrt (softwallEigenvalue c 4 1 0) / Real.sqrt (softwallEigenvalue c 2 (-1) 0) =
        Real.sqrt 3 ∧
      softwallEigenvalue c 6 1 0 / softwallEigenvalue c 2 (-1) 0 = 4 ∧
      Real.sqrt (softwallEigenvalue c 6 1 0) / Real.sqrt (softwallEigenvalue c 2 (-1) 0) = 2) ∧
    ((139 : ℝ) / 100 < Real.sqrt 2 ∧ Real.sqrt 2 < 148 / 100) := by
  have hsqrt4 : Real.sqrt 4 = 2 := by
    rw [show (4 : ℝ) = (2 : ℝ) ^ 2 by norm_num]
    exact Real.sqrt_sq (by norm_num)
  refine ⟨?_, ?_, ?_⟩
  · intro c hc
    have hcne : c ≠ 0 := ne_of_gt hc
    have h2pos : 0 ≤ softwallEigenvalue c 2 1 0 := by
      unfold softwallEigenvalue; push_cast; linarith
    have h0star_pos : 0 ≤ softwallEigenvalue c 0 1 1 := by
      unfold softwallEigenvalue; push_cast; linarith
    have h1pm_pos : 0 ≤ softwallEigenvalue c 4 1 0 := by
      unfold softwallEigenvalue; push_cast; linarith
    have h1mm8_pos : 0 ≤ softwallEigenvalue c 6 1 0 := by
      unfold softwallEigenvalue; push_cast; linarith
    have hr2 : softwallEigenvalue c 2 1 0 / softwallEigenvalue c 0 1 0 = 2 := by
      unfold softwallEigenvalue; push_cast; field_simp [hcne]; ring
    have hr0star : softwallEigenvalue c 0 1 1 / softwallEigenvalue c 0 1 0 = 2 := by
      unfold softwallEigenvalue; push_cast; field_simp [hcne]; ring
    have hr1pm : softwallEigenvalue c 4 1 0 / softwallEigenvalue c 0 1 0 = 3 := by
      unfold softwallEigenvalue; push_cast; field_simp [hcne]; ring
    have hr1mm8 : softwallEigenvalue c 6 1 0 / softwallEigenvalue c 0 1 0 = 4 := by
      unfold softwallEigenvalue; push_cast; field_simp [hcne]; ring
    refine ⟨hr2, sqrt_div_of_nonneg_ratio h2pos hr2,
            hr0star, sqrt_div_of_nonneg_ratio h0star_pos hr0star,
            hr1pm, sqrt_div_of_nonneg_ratio h1pm_pos hr1pm,
            hr1mm8, ?_⟩
    rw [sqrt_div_of_nonneg_ratio h1mm8_pos hr1mm8, hsqrt4]
  · intro c hc
    have hcne : c ≠ 0 := ne_of_gt hc
    have h2pos : 0 ≤ softwallEigenvalue c 2 1 0 := by
      unfold softwallEigenvalue; push_cast; linarith
    have h0star_pos : 0 ≤ softwallEigenvalue c 2 (-1) 1 := by
      unfold softwallEigenvalue; push_cast; linarith
    have h1pm_pos : 0 ≤ softwallEigenvalue c 4 1 0 := by
      unfold softwallEigenvalue; push_cast; linarith
    have h1mm8_pos : 0 ≤ softwallEigenvalue c 6 1 0 := by
      unfold softwallEigenvalue; push_cast; linarith
    have hr2 : softwallEigenvalue c 2 1 0 / softwallEigenvalue c 2 (-1) 0 = 2 := by
      unfold softwallEigenvalue; push_cast; field_simp [hcne]; ring
    have hr0star : softwallEigenvalue c 2 (-1) 1 / softwallEigenvalue c 2 (-1) 0 = 2 := by
      unfold softwallEigenvalue; push_cast; field_simp [hcne]; ring
    have hr1pm : softwallEigenvalue c 4 1 0 / softwallEigenvalue c 2 (-1) 0 = 3 := by
      unfold softwallEigenvalue; push_cast; field_simp [hcne]; ring
    have hr1mm8 : softwallEigenvalue c 6 1 0 / softwallEigenvalue c 2 (-1) 0 = 4 := by
      unfold softwallEigenvalue; push_cast; field_simp [hcne]; ring
    refine ⟨hr2, sqrt_div_of_nonneg_ratio h2pos hr2,
            hr0star, sqrt_div_of_nonneg_ratio h0star_pos hr0star,
            hr1pm, sqrt_div_of_nonneg_ratio h1pm_pos hr1pm,
            hr1mm8, ?_⟩
    rw [sqrt_div_of_nonneg_ratio h1mm8_pos hr1mm8, hsqrt4]
  · constructor
    · have hsq : ((139 : ℝ) / 100) ^ 2 < 2 := by norm_num
      have hlt := Real.sqrt_lt_sqrt (by positivity) hsq
      simpa [Real.sqrt_sq (by norm_num : (0 : ℝ) ≤ 139 / 100)] using hlt
    · have hsq : (2 : ℝ) < ((148 : ℝ) / 100) ^ 2 := by norm_num
      have hlt := Real.sqrt_lt_sqrt (by norm_num) hsq
      simpa [Real.sqrt_sq (by norm_num : (0 : ℝ) ≤ 148 / 100)] using hlt

/-- **Headline Theorem 2 (Soft-Wall Laguerre Linear Regge Trajectories and Spin Splitting):**
    Proves that the algebraic quadratic-dilaton soft-wall Laguerre ladder
    `softwallEigenvalue c ν p n = 4 c (n + (ν + 1 + p) / 2)` (for every `c > 0` and
    `0 < ν + 1 + p`, including calibrated curvature shifts with `p < -1`) has a strictly positive
    mass gap, strict radial monotonicity, constant Regge slope `4 c`, and exact zero second
    difference `Δ^2 = 0` (contrasted against the constant-curvature quadratic asymptotic reference
    `hardwallQuad k n = k (n + 1)^2` with `Δ^2 = 2 k > 0`), proves exact scale-invariant
    minimal-KKSS `0++ / 2++` degeneracy and strict parameter monotonicity in `(ν, p)`, and
    certifies that both the BF-bound scalar split (`ν_0 = 0, ν_2 = 2, p = 1`) and the dilaton-sign
    split (`ν = 2, p_0 = -1, p_2 = 1`) yield exact scale-free ratios
    `m(2++)/m(0++) = m(0++*)/m(0++) = √2 ∈ (1.39, 1.48)`, `m(1+-)/m(0++) = √3`, and
    `m(1--, Δ = 8)/m(0++) = 2` for every `c > 0`. -/
theorem thm_softwall_laguerre_linear_regge_and_spin_splitting :
    (∀ c ν p : ℝ, 0 < c → 0 < ν + 1 + p →
      0 < softwallEigenvalue c ν p 0 ∧
      (∀ n : ℕ, 0 < softwallEigenvalue c ν p n) ∧
      (∀ n : ℕ, softwallEigenvalue c ν p n < softwallEigenvalue c ν p (n + 1)) ∧
      (∀ n1 n2 : ℕ, n1 < n2 → softwallEigenvalue c ν p n1 < softwallEigenvalue c ν p n2) ∧
      (∀ n : ℕ, firstDiff (softwallEigenvalue c ν p) n = 4 * c) ∧
      (∀ n : ℕ, secondDiff (softwallEigenvalue c ν p) n = 0)) ∧
    (∀ k : ℝ, 0 < k →
      (∀ n : ℕ, firstDiff (hardwallQuad k) n = k * (2 * (n : ℝ) + 3)) ∧
      (∀ n : ℕ, firstDiff (hardwallQuad k) n < firstDiff (hardwallQuad k) (n + 1)) ∧
      (∀ n : ℕ, secondDiff (hardwallQuad k) n = 2 * k ∧ 0 < secondDiff (hardwallQuad k) n)) ∧
    ((∀ c ν0 ν2 p0 p2 : ℝ, 0 < c → 0 < ν0 + 1 + p0 → ν0 = ν2 → p0 = p2 →
        softwallEigenvalue c ν2 p2 0 / softwallEigenvalue c ν0 p0 0 = 1) ∧
      (∀ c : ℝ, 0 < c →
        softwallEigenvalue c 2 1 0 / softwallEigenvalue c 2 1 0 = 1 ∧
        softwallEigenvalue c 2 1 1 / softwallEigenvalue c 2 1 0 = 3 / 2 ∧
        softwallEigenvalue c 4 1 0 / softwallEigenvalue c 2 1 0 = 3 / 2 ∧
        softwallEigenvalue c 6 1 0 / softwallEigenvalue c 2 1 0 = 2) ∧
      (∀ c : ℝ, 0 < c → ∀ n : ℕ,
        (∀ ν1 ν2 p : ℝ, ν1 < ν2 → softwallEigenvalue c ν1 p n < softwallEigenvalue c ν2 p n) ∧
        (∀ ν p1 p2 : ℝ, p1 < p2 → softwallEigenvalue c ν p1 n < softwallEigenvalue c ν p2 n)) ∧
      (∀ c1 c2 ν1 p1 ν2 p2 : ℝ, ∀ n1 n2 : ℕ,
        0 < c1 → 0 < c2 → 0 < (n1 : ℝ) + (ν1 + 1 + p1) / 2 →
        softwallEigenvalue c1 ν2 p2 n2 / softwallEigenvalue c1 ν1 p1 n1 =
          softwallEigenvalue c2 ν2 p2 n2 / softwallEigenvalue c2 ν1 p1 n1)) ∧
    ((∀ c : ℝ, 0 < c →
        softwallEigenvalue c 2 1 0 / softwallEigenvalue c 0 1 0 = 2 ∧
        Real.sqrt (softwallEigenvalue c 2 1 0) / Real.sqrt (softwallEigenvalue c 0 1 0) =
          Real.sqrt 2 ∧
        softwallEigenvalue c 0 1 1 / softwallEigenvalue c 0 1 0 = 2 ∧
        Real.sqrt (softwallEigenvalue c 0 1 1) / Real.sqrt (softwallEigenvalue c 0 1 0) =
          Real.sqrt 2 ∧
        softwallEigenvalue c 4 1 0 / softwallEigenvalue c 0 1 0 = 3 ∧
        Real.sqrt (softwallEigenvalue c 4 1 0) / Real.sqrt (softwallEigenvalue c 0 1 0) =
          Real.sqrt 3 ∧
        softwallEigenvalue c 6 1 0 / softwallEigenvalue c 0 1 0 = 4 ∧
        Real.sqrt (softwallEigenvalue c 6 1 0) / Real.sqrt (softwallEigenvalue c 0 1 0) = 2) ∧
      (∀ c : ℝ, 0 < c →
        softwallEigenvalue c 2 1 0 / softwallEigenvalue c 2 (-1) 0 = 2 ∧
        Real.sqrt (softwallEigenvalue c 2 1 0) / Real.sqrt (softwallEigenvalue c 2 (-1) 0) =
          Real.sqrt 2 ∧
        softwallEigenvalue c 2 (-1) 1 / softwallEigenvalue c 2 (-1) 0 = 2 ∧
        Real.sqrt (softwallEigenvalue c 2 (-1) 1) / Real.sqrt (softwallEigenvalue c 2 (-1) 0) =
          Real.sqrt 2 ∧
        softwallEigenvalue c 4 1 0 / softwallEigenvalue c 2 (-1) 0 = 3 ∧
        Real.sqrt (softwallEigenvalue c 4 1 0) / Real.sqrt (softwallEigenvalue c 2 (-1) 0) =
          Real.sqrt 3 ∧
        softwallEigenvalue c 6 1 0 / softwallEigenvalue c 2 (-1) 0 = 4 ∧
        Real.sqrt (softwallEigenvalue c 6 1 0) / Real.sqrt (softwallEigenvalue c 2 (-1) 0) = 2) ∧
      ((139 : ℝ) / 100 < Real.sqrt 2 ∧ Real.sqrt 2 < 148 / 100)) :=
  ⟨softwall_linear_regge_properties,
   hardwall_quadratic_curvature,
   softwall_degeneracy_monotonicity_and_scale_invariance,
   softwall_discrete_split_ratios⟩

/-! ## Section 3: Multi-Step Planar Character Decimation, FP Gap Extension, and Crossover Boundary -/

/-- Pure planar `q`-plaquette character decimation step `D_q : u ↦ u ^ q` (modeling planar
    plaquette convolution alone without transverse bond-moving `B_ζ`). -/
def decimateStep (q : ℕ) (u : ℝ) : ℝ :=
  u ^ q

/-- Iterated `k`-step pure planar character decimation `u ↦ u ^ (q ^ k)` without transverse
    bond-moving `B_ζ`. -/
def decimateIter (q k : ℕ) (u : ℝ) : ℝ :=
  u ^ (q ^ k)

/-- Leading single-plaquette string-tension / exponential-decay rate `-log u` for `u ∈ (0, 1)`. -/
def plaquetteCharacterGap (u : ℝ) : ℝ :=
  -Real.log u

/-- Strict all-irrep character positivity predicate required for reflection-positive character
    decimation. -/
def AllIrrepPositive {ι : Type*} (u : ι → ℝ) : Prop :=
  ∀ r : ι, 0 ≤ u r

private lemma exp_three_quarters_lt : Real.exp (3 / 4) < 17 / 8 := by
  have hb := Real.exp_bound (x := (3 : ℝ) / 4) (n := 5)
    (by norm_num) (by norm_num)
  rw [Finset.sum_range_succ, Finset.sum_range_succ, Finset.sum_range_succ,
    Finset.sum_range_succ, Finset.sum_range_succ, Finset.sum_range_zero] at hb
  have habs := (abs_le.mp hb).2
  norm_num [Nat.factorial] at habs
  linarith

private lemma exp_fifteen_quarters_lt : Real.exp (15 / 4) < 113501 / 2400 := by
  have hpow : Real.exp (15 / 4) = Real.exp (3 / 4) ^ 5 := by
    rw [← Real.exp_nat_mul]
    norm_num
  rw [hpow]
  have h1 : Real.exp (3 / 4) ^ 5 < (17 / 8 : ℝ) ^ 5 :=
    pow_lt_pow_left₀ exp_three_quarters_lt (le_of_lt (Real.exp_pos _)) (by norm_num)
  have h2 : (17 / 8 : ℝ) ^ 5 < 113501 / 2400 := by norm_num
  exact lt_trans h1 h2

private lemma fp_positive_gap_and_extension :
    (∀ rFP u : ℝ, 0 < rFP → rFP < 1 → 0 < u → u ≤ rFP →
      0 < 1 - u ∧
      0 < plaquetteCharacterGap rFP ∧
      1 - u ≤ plaquetteCharacterGap u ∧
      plaquetteCharacterGap rFP ≤ plaquetteCharacterGap u ∧
      0 < plaquetteCharacterGap u) ∧
    (∀ rKP rFP : ℝ, 0 < rKP → rKP < rFP → rFP < 1 →
      (∃ u : ℝ, rKP < u ∧ u ≤ rFP) ∧
      (∀ u : ℝ, rKP < u → u ≤ rFP →
        ¬ (u ≤ rKP) ∧ 0 < u ∧ u ≤ rFP ∧
        0 < plaquetteCharacterGap rFP ∧
        plaquetteCharacterGap rFP ≤ plaquetteCharacterGap u)) ∧
    ((∃ u : ℝ, koteckyPreissRadius 21 < u ∧ u ≤ fpActivity d4EdgeIndepPoly (3 / 40)) ∧
      (∀ u : ℝ, koteckyPreissRadius 21 < u → u ≤ fpActivity d4EdgeIndepPoly (3 / 40) →
        ¬ (u ≤ koteckyPreissRadius 21) ∧
        u ≤ fpActivity d4EdgeIndepPoly (3 / 40) ∧
        (15 : ℝ) / 4 < plaquetteCharacterGap u)) := by
  have hcert :
      ∀ rFP u : ℝ, 0 < rFP → rFP < 1 → 0 < u → u ≤ rFP →
        0 < 1 - u ∧
        0 < plaquetteCharacterGap rFP ∧
        1 - u ≤ plaquetteCharacterGap u ∧
        plaquetteCharacterGap rFP ≤ plaquetteCharacterGap u ∧
        0 < plaquetteCharacterGap u := by
    intro rFP u hrFP0 hrFP1 hu0 hu_le
    have h1u : 0 < 1 - u := by linarith
    have hgap_rFP : 0 < plaquetteCharacterGap rFP := by
      unfold plaquetteCharacterGap
      have hlog := Real.log_neg hrFP0 hrFP1
      linarith
    have hlin : 1 - u ≤ plaquetteCharacterGap u := by
      unfold plaquetteCharacterGap
      have hlog := Real.log_le_sub_one_of_pos hu0
      linarith
    have hmono : plaquetteCharacterGap rFP ≤ plaquetteCharacterGap u := by
      unfold plaquetteCharacterGap
      have hlog := Real.log_le_log hu0 hu_le
      linarith
    have hgap_u : 0 < plaquetteCharacterGap u := lt_of_lt_of_le hgap_rFP hmono
    exact ⟨h1u, hgap_rFP, hlin, hmono, hgap_u⟩
  have hext :
      ∀ rKP rFP : ℝ, 0 < rKP → rKP < rFP → rFP < 1 →
        (∃ u : ℝ, rKP < u ∧ u ≤ rFP) ∧
        (∀ u : ℝ, rKP < u → u ≤ rFP →
          ¬ (u ≤ rKP) ∧ 0 < u ∧ u ≤ rFP ∧
          0 < plaquetteCharacterGap rFP ∧
          plaquetteCharacterGap rFP ≤ plaquetteCharacterGap u) := by
    intro rKP rFP hrKP0 hlt hrFP1
    refine ⟨⟨rFP, hlt, le_rfl⟩, ?_⟩
    intro u hu_gt hu_le
    have hu0 : 0 < u := lt_trans hrKP0 hu_gt
    have hc := hcert rFP u (lt_trans hrKP0 hlt) hrFP1 hu0 hu_le
    exact ⟨not_le_of_gt hu_gt, hu0, hu_le, hc.2.1, hc.2.2.2.1⟩
  have hd4_concrete :
      (∃ u : ℝ, koteckyPreissRadius 21 < u ∧ u ≤ fpActivity d4EdgeIndepPoly (3 / 40)) ∧
      (∀ u : ℝ, koteckyPreissRadius 21 < u → u ≤ fpActivity d4EdgeIndepPoly (3 / 40) →
        ¬ (u ≤ koteckyPreissRadius 21) ∧
        u ≤ fpActivity d4EdgeIndepPoly (3 / 40) ∧
        (15 : ℝ) / 4 < plaquetteCharacterGap u) := by
    have hw := d4_edge_fp_witness_three_fortieths
    have hrKP_pos : 0 < koteckyPreissRadius 21 := by
      unfold koteckyPreissRadius
      positivity
    have hrKP_lt : koteckyPreissRadius 21 < fpActivity d4EdgeIndepPoly (3 / 40) := by
      linarith [hw.2.2.2.1, hw.2.2.2.2.1, hw.2.1]
    have hgap_fp : (15 : ℝ) / 4 < plaquetteCharacterGap (fpActivity d4EdgeIndepPoly (3 / 40)) := by
      rw [hw.1]
      unfold plaquetteCharacterGap
      have hexp : (2400 : ℝ) / 113501 < Real.exp (-(15 / 4 : ℝ)) := by
        rw [Real.exp_neg]
        have hpos : 0 < Real.exp (15 / 4) := Real.exp_pos _
        have hinv : (113501 / 2400 : ℝ)⁻¹ < (Real.exp (15 / 4))⁻¹ :=
          inv_strictAnti₀ hpos exp_fifteen_quarters_lt
        have hnum : (113501 / 2400 : ℝ)⁻¹ = 2400 / 113501 := by norm_num
        linarith
      have hlog : Real.log (2400 / 113501) < -(15 / 4 : ℝ) := by
        have := Real.log_lt_log (by norm_num : (0 : ℝ) < 2400 / 113501) hexp
        rwa [Real.log_exp] at this
      linarith
    refine ⟨⟨fpActivity d4EdgeIndepPoly (3 / 40), hrKP_lt, le_rfl⟩, ?_⟩
    intro u hu_gt hu_le
    have hu0 : 0 < u := lt_trans hrKP_pos hu_gt
    have hc := hcert (fpActivity d4EdgeIndepPoly (3 / 40)) u (lt_trans hrKP_pos hrKP_lt)
      hw.2.2.1 hu0 hu_le
    exact ⟨not_le_of_gt hu_gt, hu_le, lt_of_lt_of_le hgap_fp hc.2.2.2.1⟩
  exact ⟨hcert, hext, hd4_concrete⟩

private lemma decimation_monotone_contraction_and_threshold_shrinking :
    (∀ (q : ℕ) (u : ℝ), 2 ≤ q → 0 < u → u < 1 →
      (0 < decimateStep q u ∧ decimateStep q u < u) ∧
      (∀ k : ℕ, decimateIter q (k + 1) u = decimateStep q (decimateIter q k u)) ∧
      (∀ k : ℕ, 0 < decimateIter q k u ∧ decimateIter q (k + 1) u < decimateIter q k u) ∧
      (∀ k : ℕ, 1 ≤ k → decimateIter q k u < u) ∧
      (∀ k : ℕ, plaquetteCharacterGap (decimateIter q k u) =
        ((q : ℝ) ^ k) * plaquetteCharacterGap u) ∧
      (∀ rFP : ℝ, 0 < rFP →
        (∀ k : ℕ, decimateIter q k u ≤ rFP ↔
          plaquetteCharacterGap rFP / ((q : ℝ) ^ k) ≤ plaquetteCharacterGap u) ∧
        (∃ k : ℕ, ∀ m : ℕ, k ≤ m → decimateIter q m u ≤ rFP))) ∧
    (∀ (q k : ℕ) (rFP : ℝ), 2 ≤ q → 1 ≤ k → 0 < rFP → rFP < 1 →
      plaquetteCharacterGap rFP / ((q : ℝ) ^ k) < plaquetteCharacterGap rFP) := by
  constructor
  · intro q u hq hu0 hu1
    have hstep_pos : 0 < decimateStep q u := pow_pos hu0 q
    have hstep_lt : decimateStep q u < u := by
      unfold decimateStep
      have hlt : u ^ q < u ^ 1 := pow_lt_pow_right_of_lt_one₀ hu0 hu1 (by omega)
      simpa [pow_one] using hlt
    have hrec : ∀ k : ℕ, decimateIter q (k + 1) u = decimateStep q (decimateIter q k u) := by
      intro k
      unfold decimateIter decimateStep
      rw [pow_succ, pow_mul]
    have hdec : ∀ k : ℕ, 0 < decimateIter q k u ∧ decimateIter q (k + 1) u < decimateIter q k u := by
      intro k
      have hk_pos : 0 < decimateIter q k u := pow_pos hu0 (q ^ k)
      have hqk_pos : 0 < q ^ k := Nat.pow_pos (by omega)
      have hexp_lt : q ^ k < q ^ (k + 1) := by
        rw [pow_succ]
        nlinarith [hqk_pos, hq]
      have hlt : decimateIter q (k + 1) u < decimateIter q k u :=
        pow_lt_pow_right_of_lt_one₀ hu0 hu1 hexp_lt
      exact ⟨hk_pos, hlt⟩
    have hlt_u : ∀ k : ℕ, 1 ≤ k → decimateIter q k u < u := by
      intro k hk
      unfold decimateIter
      have h1 : 1 < q ^ k := by
        have hpow : q ^ 1 ≤ q ^ k := Nat.pow_le_pow_right (by omega) hk
        rw [pow_one] at hpow
        omega
      have hlt : u ^ (q ^ k) < u ^ 1 := pow_lt_pow_right_of_lt_one₀ hu0 hu1 h1
      simpa [pow_one] using hlt
    have hgap_scale : ∀ k : ℕ, plaquetteCharacterGap (decimateIter q k u) =
        ((q : ℝ) ^ k) * plaquetteCharacterGap u := by
      intro k
      unfold plaquetteCharacterGap decimateIter
      rw [Real.log_pow]
      push_cast
      ring
    have hthresh : ∀ rFP : ℝ, 0 < rFP →
        (∀ k : ℕ, decimateIter q k u ≤ rFP ↔
          plaquetteCharacterGap rFP / ((q : ℝ) ^ k) ≤ plaquetteCharacterGap u) ∧
        (∃ k : ℕ, ∀ m : ℕ, k ≤ m → decimateIter q m u ≤ rFP) := by
      intro rFP hrFP
      constructor
      · intro k
        have hqk_pos : (0 : ℝ) < (q : ℝ) ^ k := by
          have hq_pos : (0 : ℝ) < (q : ℝ) := Nat.cast_pos.mpr (by omega)
          exact pow_pos hq_pos k
        have hiter_pos : 0 < decimateIter q k u := (hdec k).1
        rw [div_le_iff₀ hqk_pos]
        calc
          decimateIter q k u ≤ rFP
            ↔ Real.log (decimateIter q k u) ≤ Real.log rFP :=
              (Real.log_le_log_iff hiter_pos hrFP).symm
          _ ↔ plaquetteCharacterGap rFP ≤ plaquetteCharacterGap (decimateIter q k u) := by
              unfold plaquetteCharacterGap
              constructor <;> intro h <;> linarith
          _ ↔ plaquetteCharacterGap rFP ≤ plaquetteCharacterGap u * (q : ℝ) ^ k := by
              rw [hgap_scale k]
              constructor <;> intro h <;> linarith
      · obtain ⟨N, hN⟩ := exists_pow_lt_of_lt_one hrFP hu1
        refine ⟨N, ?_⟩
        intro m hm
        have h2 : N ≤ 2 ^ N := le_of_lt (Nat.lt_two_pow_self (n := N))
        have h2q : 2 ^ N ≤ q ^ N := Nat.pow_le_pow_left hq N
        have hqm : q ^ N ≤ q ^ m := Nat.pow_le_pow_right (by omega) hm
        have hle : N ≤ q ^ m := le_trans h2 (le_trans h2q hqm)
        unfold decimateIter
        have hmono : u ^ (q ^ m) ≤ u ^ N :=
          pow_le_pow_of_le_one (le_of_lt hu0) (le_of_lt hu1) hle
        exact le_of_lt (lt_of_le_of_lt hmono hN)
    exact ⟨⟨hstep_pos, hstep_lt⟩, hrec, hdec, hlt_u, hgap_scale, hthresh⟩
  · intro q k rFP hq hk hrFP0 hrFP1
    have hgap_pos : 0 < plaquetteCharacterGap rFP := by
      unfold plaquetteCharacterGap
      have hlog := Real.log_neg hrFP0 hrFP1
      linarith
    have hqk_gt : (1 : ℝ) < (q : ℝ) ^ k := by
      have h1 : 1 < q ^ k := by
        have hpow : q ^ 1 ≤ q ^ k := Nat.pow_le_pow_right (by omega) hk
        rw [pow_one] at hpow
        omega
      exact_mod_cast h1
    have hqk_pos : (0 : ℝ) < (q : ℝ) ^ k := by linarith
    rw [div_lt_iff₀ hqk_pos]
    nlinarith

private lemma odd_pow_nat (q k : ℕ) (hq : Odd q) : Odd (q ^ k) := by
  induction k with
  | zero =>
    exact ⟨0, by norm_num⟩
  | succ k ih =>
    rcases hq with ⟨a, rfl⟩
    rcases ih with ⟨b, hb⟩
    rw [pow_succ, hb]
    exact ⟨2 * b * a + b + a, by ring⟩

private lemma decimation_sign_dynamics_and_crossover_boundary :
    (∀ {ι : Type} (u : ι → ℝ), AllIrrepPositive u →
      ∀ q k : ℕ, AllIrrepPositive (fun r => decimateIter q k (u r))) ∧
    (∀ {ι : Type} (u : ι → ℝ) (r0 : ι), u r0 < 0 →
      ∀ q k : ℕ, Odd q →
        decimateIter q k (u r0) < 0 ∧
        ¬ AllIrrepPositive (fun r => decimateIter q k (u r))) ∧
    (∀ {ι : Type} (u : ι → ℝ) (r0 : ι), u r0 < 0 →
      ∀ q k : ℕ, Even q → 1 ≤ k →
        0 < decimateIter q k (u r0) ∧
        (∀ r : ι, 0 ≤ decimateIter q k (u r)) ∧
        AllIrrepPositive (fun r => decimateIter q k (u r))) ∧
    (∀ {ι : Type} (u : ι → ℝ) (r0 : ι), u r0 < 0 →
      0 < decimateStep 2 (u r0) ∧
      AllIrrepPositive (fun r => decimateStep 2 (u r))) ∧
    (∀ βStrong βBalaban : ℝ, 0 < βStrong → βStrong < βBalaban →
      (∃ βMid : ℝ, βStrong < βMid ∧ βMid < βBalaban ∧
        ¬ (βMid ≤ βStrong) ∧ ¬ (βBalaban ≤ βMid)) ∧
      0 < βBalaban - βStrong ∧
      1 < βBalaban / βStrong) ∧
    (∀ βBalaban : ℝ, 1 ≤ βBalaban →
      fpActivity d4EdgeIndepPoly (3 / 40) < βBalaban ∧
      (∃ βMid : ℝ, fpActivity d4EdgeIndepPoly (3 / 40) < βMid ∧ βMid < βBalaban ∧
        ¬ (βMid ≤ fpActivity d4EdgeIndepPoly (3 / 40)) ∧ ¬ (βBalaban ≤ βMid))) := by
  have hpres :
      ∀ {ι : Type} (u : ι → ℝ), AllIrrepPositive u →
        ∀ q k : ℕ, AllIrrepPositive (fun r => decimateIter q k (u r)) := by
    intro ι u hall q k r
    unfold decimateIter
    exact pow_nonneg (hall r) (q ^ k)
  have hodd :
      ∀ {ι : Type} (u : ι → ℝ) (r0 : ι), u r0 < 0 →
        ∀ q k : ℕ, Odd q →
          decimateIter q k (u r0) < 0 ∧
          ¬ AllIrrepPositive (fun r => decimateIter q k (u r)) := by
    intro ι u r0 hr0 q k hq
    obtain ⟨t, ht⟩ := odd_pow_nat q k hq
    have hneg : decimateIter q k (u r0) < 0 := by
      unfold decimateIter
      rw [ht, pow_succ, pow_mul]
      have hsq : 0 < (u r0) ^ 2 := by nlinarith
      have hpow : 0 < ((u r0) ^ 2) ^ t := pow_pos hsq t
      nlinarith
    refine ⟨hneg, ?_⟩
    intro hall
    have hnonneg : 0 ≤ decimateIter q k (u r0) := hall r0
    linarith
  have heven :
      ∀ {ι : Type} (u : ι → ℝ) (r0 : ι), u r0 < 0 →
        ∀ q k : ℕ, Even q → 1 ≤ k →
          0 < decimateIter q k (u r0) ∧
          (∀ r : ι, 0 ≤ decimateIter q k (u r)) ∧
          AllIrrepPositive (fun r => decimateIter q k (u r)) := by
    intro ι u r0 hr0 q k hq hk
    obtain ⟨m, rfl⟩ := Nat.exists_eq_succ_of_ne_zero (by omega : k ≠ 0)
    rcases hq with ⟨a, rfl⟩
    have hexp : (a + a) ^ (m + 1) = 2 * (a * (a + a) ^ m) := by
      rw [pow_succ']
      ring
    have hpos : 0 < decimateIter (a + a) (m + 1) (u r0) := by
      unfold decimateIter
      rw [hexp, pow_mul]
      have hsq : 0 < (u r0) ^ 2 := by nlinarith
      exact pow_pos hsq (a * (a + a) ^ m)
    have hnonneg : ∀ r : ι, 0 ≤ decimateIter (a + a) (m + 1) (u r) := by
      intro r
      unfold decimateIter
      rw [hexp, pow_mul]
      exact pow_nonneg (sq_nonneg (u r)) (a * (a + a) ^ m)
    exact ⟨hpos, hnonneg, hnonneg⟩
  have hsq2 :
      ∀ {ι : Type} (u : ι → ℝ) (r0 : ι), u r0 < 0 →
        0 < decimateStep 2 (u r0) ∧
        AllIrrepPositive (fun r => decimateStep 2 (u r)) := by
    intro ι u r0 hr0
    refine ⟨?_, ?_⟩
    · unfold decimateStep
      nlinarith
    · intro r
      unfold decimateStep
      exact sq_nonneg (u r)
  have hcross :
      ∀ βStrong βBalaban : ℝ, 0 < βStrong → βStrong < βBalaban →
        (∃ βMid : ℝ, βStrong < βMid ∧ βMid < βBalaban ∧
          ¬ (βMid ≤ βStrong) ∧ ¬ (βBalaban ≤ βMid)) ∧
        0 < βBalaban - βStrong ∧
        1 < βBalaban / βStrong := by
    intro βStrong βBalaban hpos hlt
    refine ⟨⟨(βStrong + βBalaban) / 2, by linarith, by linarith, by linarith, by linarith⟩,
            by linarith, ?_⟩
    exact (one_lt_div hpos).mpr hlt
  have hfp_cross :
      ∀ βBalaban : ℝ, 1 ≤ βBalaban →
        fpActivity d4EdgeIndepPoly (3 / 40) < βBalaban ∧
        (∃ βMid : ℝ, fpActivity d4EdgeIndepPoly (3 / 40) < βMid ∧ βMid < βBalaban ∧
          ¬ (βMid ≤ fpActivity d4EdgeIndepPoly (3 / 40)) ∧ ¬ (βBalaban ≤ βMid)) := by
    intro βBalaban hbal
    have hfp_lt1 : fpActivity d4EdgeIndepPoly (3 / 40) < 1 :=
      d4_edge_fp_witness_three_fortieths.2.2.1
    have hfp_pos : 0 < fpActivity d4EdgeIndepPoly (3 / 40) := by
      have hgt := d4_edge_fp_witness_three_fortieths.2.1
      linarith
    have hlt : fpActivity d4EdgeIndepPoly (3 / 40) < βBalaban := lt_of_lt_of_le hfp_lt1 hbal
    exact ⟨hlt, (hcross _ _ hfp_pos hlt).1⟩
  exact ⟨hpres, hodd, heven, hsq2, hcross, hfp_cross⟩

/-- **Headline Theorem 3 (Multi-Step FP Decimation, Positive Gap, and Open Crossover Boundary):**
    Proves strict exponential-decay gap positivity `0 < -log u` and `1 - u ≤ -log u` throughout
    every polymer convergence disk `(0, r_FP] ⊂ (0, 1)`, establishes the non-empty strict
    extension `(r_KP, r_FP]` beating naive Kotecky-Preiss (instantiated on `G_edge(D_4)` with
    `-log u > 15 / 4`), proves strict monotone contraction `u^(q^k) < u` and `q^k`-fold threshold
    shrinking under `k`-step pure planar character decimation (`q ≥ 2`, without transverse
    bond-moving `B_ζ`), connects `AllIrrepPositive` directly to `decimateIter` (preserved across
    all `(q, k)`, falsified at every step under odd `q` whenever `∃ r_0, u r_0 < 0`, and masked
    into apparent positivity under even `q`, `k ≥ 1`, including `q = 2` squaring), and certifies
    the parameterized non-empty open crossover boundary instantiated cleanly against Theorem 1's
    certified `D_4` FP threshold `fpActivity d4EdgeIndepPoly (3 / 40)`. -/
theorem thm_multistep_fp_decimation_positive_gap_and_crossover_boundary :
    ((∀ rFP u : ℝ, 0 < rFP → rFP < 1 → 0 < u → u ≤ rFP →
        0 < 1 - u ∧
        0 < plaquetteCharacterGap rFP ∧
        1 - u ≤ plaquetteCharacterGap u ∧
        plaquetteCharacterGap rFP ≤ plaquetteCharacterGap u ∧
        0 < plaquetteCharacterGap u) ∧
      (∀ rKP rFP : ℝ, 0 < rKP → rKP < rFP → rFP < 1 →
        (∃ u : ℝ, rKP < u ∧ u ≤ rFP) ∧
        (∀ u : ℝ, rKP < u → u ≤ rFP →
          ¬ (u ≤ rKP) ∧ 0 < u ∧ u ≤ rFP ∧
          0 < plaquetteCharacterGap rFP ∧
          plaquetteCharacterGap rFP ≤ plaquetteCharacterGap u)) ∧
      ((∃ u : ℝ, koteckyPreissRadius 21 < u ∧ u ≤ fpActivity d4EdgeIndepPoly (3 / 40)) ∧
        (∀ u : ℝ, koteckyPreissRadius 21 < u → u ≤ fpActivity d4EdgeIndepPoly (3 / 40) →
          ¬ (u ≤ koteckyPreissRadius 21) ∧
          u ≤ fpActivity d4EdgeIndepPoly (3 / 40) ∧
          (15 : ℝ) / 4 < plaquetteCharacterGap u))) ∧
    ((∀ (q : ℕ) (u : ℝ), 2 ≤ q → 0 < u → u < 1 →
        (0 < decimateStep q u ∧ decimateStep q u < u) ∧
        (∀ k : ℕ, decimateIter q (k + 1) u = decimateStep q (decimateIter q k u)) ∧
        (∀ k : ℕ, 0 < decimateIter q k u ∧ decimateIter q (k + 1) u < decimateIter q k u) ∧
        (∀ k : ℕ, 1 ≤ k → decimateIter q k u < u) ∧
        (∀ k : ℕ, plaquetteCharacterGap (decimateIter q k u) =
          ((q : ℝ) ^ k) * plaquetteCharacterGap u) ∧
        (∀ rFP : ℝ, 0 < rFP →
          (∀ k : ℕ, decimateIter q k u ≤ rFP ↔
            plaquetteCharacterGap rFP / ((q : ℝ) ^ k) ≤ plaquetteCharacterGap u) ∧
          (∃ k : ℕ, ∀ m : ℕ, k ≤ m → decimateIter q m u ≤ rFP))) ∧
      (∀ (q k : ℕ) (rFP : ℝ), 2 ≤ q → 1 ≤ k → 0 < rFP → rFP < 1 →
        plaquetteCharacterGap rFP / ((q : ℝ) ^ k) < plaquetteCharacterGap rFP)) ∧
    ((∀ {ι : Type} (u : ι → ℝ), AllIrrepPositive u →
        ∀ q k : ℕ, AllIrrepPositive (fun r => decimateIter q k (u r))) ∧
      (∀ {ι : Type} (u : ι → ℝ) (r0 : ι), u r0 < 0 →
        ∀ q k : ℕ, Odd q →
          decimateIter q k (u r0) < 0 ∧
          ¬ AllIrrepPositive (fun r => decimateIter q k (u r))) ∧
      (∀ {ι : Type} (u : ι → ℝ) (r0 : ι), u r0 < 0 →
        ∀ q k : ℕ, Even q → 1 ≤ k →
          0 < decimateIter q k (u r0) ∧
          (∀ r : ι, 0 ≤ decimateIter q k (u r)) ∧
          AllIrrepPositive (fun r => decimateIter q k (u r))) ∧
      (∀ {ι : Type} (u : ι → ℝ) (r0 : ι), u r0 < 0 →
        0 < decimateStep 2 (u r0) ∧
        AllIrrepPositive (fun r => decimateStep 2 (u r))) ∧
      (∀ βStrong βBalaban : ℝ, 0 < βStrong → βStrong < βBalaban →
        (∃ βMid : ℝ, βStrong < βMid ∧ βMid < βBalaban ∧
          ¬ (βMid ≤ βStrong) ∧ ¬ (βBalaban ≤ βMid)) ∧
        0 < βBalaban - βStrong ∧
        1 < βBalaban / βStrong) ∧
      (∀ βBalaban : ℝ, 1 ≤ βBalaban →
        fpActivity d4EdgeIndepPoly (3 / 40) < βBalaban ∧
        (∃ βMid : ℝ, fpActivity d4EdgeIndepPoly (3 / 40) < βMid ∧ βMid < βBalaban ∧
          ¬ (βMid ≤ fpActivity d4EdgeIndepPoly (3 / 40)) ∧ ¬ (βBalaban ≤ βMid)))) :=
  ⟨fp_positive_gap_and_extension,
   decimation_monotone_contraction_and_threshold_shrinking,
   decimation_sign_dynamics_and_crossover_boundary⟩

end SoftWallDilatonGlueballsAndFPPolymerBridge
end Vibe

end

end
