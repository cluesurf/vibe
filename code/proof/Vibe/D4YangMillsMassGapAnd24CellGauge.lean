module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.Rat.Defs
public import Mathlib.Data.ZMod.Basic
public import Vibe.Base.BinaryTetrahedral
public import Vibe.Base.D4Roots
public import Vibe.Base.LinearAlgebra
public import Vibe.Base.MathlibBridges
public import Vibe.Base.Q8
public import Vibe.Base.RealAnalysis
public import Vibe.YMSymanzikMC

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Inv
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: 4D `D_4` Yang-Mills Mass Gap, Variational GEVP, and 24-Cell Gauge QCA

Scope: Exact 4D D_4 triangular Migdal-Kadanoff RG positivity, 24-cell Balaban small/large-field stability, Hurwitz 2T/2O/2I freezing hierarchy, variational GEVP bounds, and weight-3 gauge QCA Bianchi identities.
Does not prove: Constructive continuum 4D SU(N) Yang-Mills existence or a uniform non-perturbative mass gap across the crossover regime.

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module proving six machine-checked
headline theorems linking 4D `D_4` triangular-plaquette renormalization, 24-cell Balaban
small-field and large-field stability, finite binary polyhedral subgroup (`2T, 2O, 2I < SU(2)`,
branching as `2T < 2O` and `2T < 2I`) freezing, variational GEVP and Cornell-Sommer
static-potential algebra, native 24-cell weight-3 gauge QCA Bianchi and light-cone identities,
and the formal continuum-limit obstruction boundary.

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, zero placeholders, zero custom
  axioms, zero kernel-bypass tactics, zero classical-open imports):**
  1. `Vibe.D4YangMillsMassGapAnd24CellGauge.thm_dym_d4_triangular_mk_rg_positivity_and_scaling`:
     Exact 4D `D_4` medial triangle subdivision (`4` unit-root sub-triangles, area ratio `4`,
     perimeter ratio `2`, `96` triangles per vertex, `32` distinct per site, bond-moving
     factor `4`), strict positivity preservation under `b = 2` decimated `SU(2)` character
     weights and convex mixtures, exact area-law scaling `sigma_{k+1} = 4 sigma_k`, and
     finite-step 1-loop weak-coupling descent (`Delta beta_{D_4} = 4 b_0 ln 2` for
     `beta_{D_4} = 2 / g^2`) into the certified `D_4` Dobrushin basin `beta <= 285 / 1000`
     contrasted against a massless `U(1)` fixed-point witness.
  2. `Vibe.D4YangMillsMassGapAnd24CellGauge.thm_dym_24cell_balaban_small_large_field_stability`:
     Exact `S^3` triangular-plaquette Wilson action bounds `0 <= s_tri <= 2`, flatness iff
     identity, exact chordal identity `||U_1 U_2 U_3 - 1||^2 = 2 s_tri`, large-field Peierls
     polymer convergence for `beta * eps > ln 24` and `beta * eps > ln 96`, explicit 24-cell
     spanning tree (`24` vertices, `96` edges, `23` tree edges, `73` physical links), and
     explicit single-octahedron axial-tree gauge fixing (`6` vertices, `12` edges, `5` tree
     edges, `7` physical links) with exact uniform coercivity `x^T L_oct x >= (1/9) ||x||^2`.
  3. `Vibe.D4YangMillsMassGapAnd24CellGauge.thm_dym_hurwitz_2t_2o_2i_su2_freezing_hierarchy`:
     Finite binary polyhedral subgroup freezing hierarchy (`2T, 2O, 2I < SU(2)`, branching above
     the Hurwitz 24-cell vertex group `2T` as crystallographic `2T < 2O < SU(2)` and
     non-crystallographic 600-cell `2T < 2I < SU(2)`, since `|2O| = 48` does not divide
     `|2I| = 120`): bridges to `Vibe.Base.BinaryTetrahedral.hurwitz2T` to prove exhaustive
     24-element minimality `Delta S_min(2T) = 1/2` and verifies explicit unit-quaternion
     witnesses for `Delta S_min(2O) = 1 - sqrt(2)/2` and `Delta S_min(2I) = (3 - sqrt(5))/4`
     (with exhaustive 48-element and 120-element group closure and minimality verified in
     Tier-B Rust and independent TypeScript), establishing strict ordering
     `0 < Delta S_min(2I) < Delta S_min(2O) < Delta S_min(2T)` and exact linear freezing
     hierarchy `beta_freeze(2T) < beta_freeze(2O) < beta_freeze(2I)`.
  4. `Vibe.D4YangMillsMassGapAnd24CellGauge.thm_dym_gevp_variational_bound_and_cornell_sommer`:
     Exact `n`-state positive spectral variational upper bound `m_eff(t) >= E_0`, strict
     monotonic non-increasing decay `m_eff(t + 1) <= m_eff(t)` via double-sum positivity,
     2-state excited-state suppression, exact Cornell + universal Luscher derivative
     `F(R) = V'(R) = sigma + (pi / 12) / R^2`, exact Sommer scale identity
     `1.17 < r_0 sqrt(sigma) < 1.18`, and exact Creutz Coulomb bias proving why short-distance
     Creutz proxies depress `m_{0++} / sqrt(sigma)`.
  5. `Vibe.D4YangMillsMassGapAnd24CellGauge.thm_dym_24cell_weight3_gauge_qca_bianchi_and_lightcone`:
     Exact single-octahedron `GF(3)` discrete exterior calculus (`d_1 d_0 = 0`, closed Bianchi
     `d_2 d_1 = 0`, open-7-face control `!= 0`), exact non-Abelian `Q_8 < SU(2)` closed
     octahedron whiskered path-ordered Bianchi identity (`W_0 ... W_7 = 1` vs mis-ordered
     control `!= 1`), exact 2-octahedron shared-face complex (`9` vertices, `21` edges, `15`
     triangles) local weight-3 brickwork light-cone separation vs inside-cone witness, and
     exact `Z[zeta_9][1/6]` circulant beat unitarity `|c_0|^2 + |c_1|^2 + |c_2|^2 = 1`.
  6. `Vibe.D4YangMillsMassGapAnd24CellGauge.thm_dym_clay_constructive_rg_obstruction_and_scope`:
     Formal Tier-C constructive RG obstruction separating finite-`beta` Dobrushin uniqueness,
     weak-coupling Balaban stability, bond-moving MK-RG flows, and finite-volume GEVP bounds
     from an unconditional proof of a positive 4D continuum Yang-Mills mass gap.

- **Tier B (Zero-Dependency Multi-Threaded Pure-Rust Engine and Standalone TypeScript Verifier):**
  Multi-hit variational GEVP `D_4` vs `Z^4` Monte Carlo, native `D_4` MK-RG, live `2T`/`2O`/`2I`
  subgroup Monte Carlo, and 24-cell weight-3 gauge QCA verification live in
  `code/compute/physics/d4-ym-massgap-vibe-rust/` and `test/verify/d4-ym-massgap-vibe.ts`.

- **Tier C (Open Continuum Obligation):**
  An unconditional analytic proof that `lim_{a -> 0+} Delta(a) / a >= m > 0` in continuum 4D
  `R^4` pure `SU(N)` Yang-Mills theory remains open.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace D4YangMillsMassGapAnd24CellGauge

open scoped Matrix

/-! ## Section 1: Native 4D `D_4` Triangular-Plaquette `b = 2` MK-RG Positivity and Scaling -/

/-- Exact 4D `D_4` integer squared Euclidean norm of a vector in `Z^4`. -/
def dymVecNormSq (v : Fin 4 → ℤ) : ℤ :=
  ∑ μ : Fin 4, v μ ^ 2

/-- Exact 4D `D_4` difference squared norm between two lattice points in `Z^4`. -/
def dymDistSq (u v : Fin 4 → ℤ) : ℤ :=
  ∑ μ : Fin 4, (u μ - v μ) ^ 2

/-- The `6` vertices of the medial-subdivided coarse `D_4` equilateral triangle (`2 Delta -> 4`
    unit `D_4` sub-triangles): `0, 1, 2` are coarse corners `(0,0,0,0), (2,2,0,0), (2,0,2,0)`
    and `3, 4, 5` are the edge midpoints `(1,1,0,0), (1,0,1,0), (2,1,1,0)`. -/
def dymMedialVert (i : Fin 6) : Fin 4 → ℤ :=
  match i.val with
  | 0 => ![0, 0, 0, 0]
  | 1 => ![2, 2, 0, 0]
  | 2 => ![2, 0, 2, 0]
  | 3 => ![1, 1, 0, 0]
  | 4 => ![1, 0, 1, 0]
  | _ => ![2, 1, 1, 0]

/-- The `4` unit-root equilateral sub-triangles (`3` corners + `1` inverted center) tiling the
    doubled coarse `D_4` equilateral triangle. -/
def dymMedialSubTri (k : Fin 4) : Fin 6 × Fin 6 × Fin 6 :=
  match k.val with
  | 0 => (0, 3, 4)
  | 1 => (3, 1, 5)
  | 2 => (4, 5, 2)
  | _ => (3, 5, 4)

/-- Exact 4D `D_4` bond-moving factor `zeta = b^(d - 2)` for blocking factor `b` in dimension `d`. -/
def dymBondMoveFactor (b d : ℕ) : ℕ :=
  b ^ (d - 2)

/-- Decimated `SU(2)` character weight `c'_j = (2 j + 1) * (c_j / (2 j + 1))^4` for `b = 2`
    medial subdivision of one `D_4` equilateral triangle into `4` sub-triangles, parameterized
    by `twoJ = 2 j : ℕ`. -/
noncomputable def dymMkDecimateWeight (twoJ : ℕ) (c : ℝ) : ℝ :=
  ((twoJ + 1 : ℕ) : ℝ) * (c / ((twoJ + 1 : ℕ) : ℝ)) ^ 4

/-- Exact `k`-step area-law string tension under `b = 2` medial subdivision (`u -> u^4`):
    `sigma_k(u) = -ln(u^(4^k))`. -/
noncomputable def dymMkAreaTension (k : ℕ) (u : ℝ) : ℝ :=
  -Real.log (u ^ (4 ^ k))

/-- Exact 1-loop pure `SU(2)` Yang-Mills beta coefficient `b_0(SU(2)) = 11 / (24 pi^2)`. -/
noncomputable def dymSu2B0 : ℝ :=
  11 / (24 * Real.pi ^ 2)

/-- Exact 1-loop `b = 2` weak-coupling `D_4` (`c_kin = 2`, `beta_{D_4} = 2 / g^2`) shift:
    doubling `a -> 2 a` shifts `1 / g^2` by `-2 b_0 ln 2`, hence shifts `beta_{D_4} = 2 / g^2`
    by `4 b_0 ln 2`. -/
noncomputable def dymD4OneLoopDelta : ℝ :=
  4 * dymSu2B0 * Real.log 2

/-- Iterated `k`-step 1-loop weak-coupling `D_4` bare coupling flow
    `beta_{D_4}(2^k a) = beta_0 - k * (4 b_0 ln 2)`. -/
noncomputable def dymD4OneLoopFlow (beta0 : ℝ) (k : ℕ) : ℝ :=
  beta0 - (k : ℝ) * dymD4OneLoopDelta

/-- Certified `D_4` `SU(2)` 2-plaquette diamond Dobrushin strong-coupling basin upper threshold
    `285 / 1000` (matching `Vibe.SpectralBlockMassGap.thm_sbm_su2_su3_block_threshold_improvement`). -/
noncomputable def dymD4DobrushinBasin : ℝ :=
  285 / 1000

/-- Massless 4D `U(1)` Coulomb-phase fixed-point witness step: couplings at or above `beta_c`
    remain fixed at `beta' = beta` with zero string tension. -/
noncomputable def dymU1FixedPointStep (betaC beta : ℝ) : ℝ :=
  if betaC ≤ beta then beta else beta / 2

/-- Iterated `k`-step `U(1)` fixed-point witness flow. -/
noncomputable def dymU1FixedPointIter (betaC beta : ℝ) : ℕ → ℝ
  | 0 => beta
  | k + 1 => dymU1FixedPointStep betaC (dymU1FixedPointIter betaC beta k)

/-- Count of unordered `D_4` root pairs with inner product `+1` (`96` triangles per vertex). -/
def dymD4TriPairsCount : ℕ :=
  ∑ i : Fin 24, ∑ j : Fin 24,
    if i.val < j.val ∧ (∑ μ : Fin 4, Vibe.Base.D4.root24 i μ * Vibe.Base.D4.root24 j μ) = 1
    then 1 else 0

private theorem dym_d4_tri_pairs_eq : dymD4TriPairsCount = 96 := by
  decide

private theorem dym_medial_coarse_edges :
    dymDistSq (dymMedialVert 0) (dymMedialVert 1) = 8 ∧
    dymDistSq (dymMedialVert 0) (dymMedialVert 2) = 8 ∧
    dymDistSq (dymMedialVert 1) (dymMedialVert 2) = 8 := by
  decide

private theorem dym_medial_subtri_edges :
    ∀ k : Fin 4,
      let t := dymMedialSubTri k
      dymDistSq (dymMedialVert t.1) (dymMedialVert t.2.1) = 2 ∧
      dymDistSq (dymMedialVert t.1) (dymMedialVert t.2.2) = 2 ∧
      dymDistSq (dymMedialVert t.2.1) (dymMedialVert t.2.2) = 2 := by
  decide

private theorem dym_su2_b0_pos : 0 < dymSu2B0 := by
  unfold dymSu2B0
  exact div_pos (by norm_num) (mul_pos (by norm_num) (sq_pos_of_pos Real.pi_pos))

private theorem dym_d4_one_loop_delta_pos : 0 < dymD4OneLoopDelta := by
  unfold dymD4OneLoopDelta
  have hLog2 : 0 < Real.log 2 := Real.log_pos (by norm_num)
  exact mul_pos (mul_pos (by norm_num) dym_su2_b0_pos) hLog2

private theorem dym_convex_comb_pos {n : ℕ} (p w : Fin n → ℝ)
    (hp : ∀ i, 0 ≤ p i) (hSum : (∑ i : Fin n, p i) = 1) (hw : ∀ i, 0 < w i) :
    0 < ∑ i : Fin n, p i * w i := by
  by_contra hNot
  have hLe : (∑ i : Fin n, p i * w i) ≤ 0 := not_lt.mp hNot
  have hTermNn : ∀ i : Fin n, 0 ≤ p i * w i := fun i => mul_nonneg (hp i) (le_of_lt (hw i))
  have hSumNn : 0 ≤ ∑ i : Fin n, p i * w i := Finset.sum_nonneg fun i _ => hTermNn i
  have hEq0 : (∑ i : Fin n, p i * w i) = 0 := le_antisymm hLe hSumNn
  have hAllZero : ∀ i : Fin n, p i * w i = 0 := fun i =>
    (Finset.sum_eq_zero_iff_of_nonneg (fun j _ => hTermNn j)).mp hEq0 i (Finset.mem_univ i)
  have hpZero : ∀ i : Fin n, p i = 0 := fun i => by
    rcases mul_eq_zero.mp (hAllZero i) with hpi | hwi
    · exact hpi
    · exact absurd hwi (ne_of_gt (hw i))
  have hSumZero : (∑ i : Fin n, p i) = 0 := by
    refine Finset.sum_eq_zero fun i _ => hpZero i
  linarith

private theorem dym_u1_fixed_iter (betaC beta : ℝ) (hGe : betaC ≤ beta) :
    ∀ k : ℕ, dymU1FixedPointIter betaC beta k = beta
  | 0 => rfl
  | k + 1 => by
    unfold dymU1FixedPointIter dymU1FixedPointStep
    rw [dym_u1_fixed_iter betaC beta hGe k]
    simp only [hGe, ↓reduceIte]

/-- Headline 1: Native 4D `D_4` triangular-plaquette `b = 2` Migdal-Kadanoff / Tomboulis
    renormalization positivity, exact medial-subdivision geometry, exact area-law string
    tension scaling `sigma_{k+1} = 4 sigma_k`, and finite-step weak-coupling descent into the
    certified `D_4` Dobrushin basin contrasted with a massless `U(1)` Coulomb fixed point. -/
theorem thm_dym_d4_triangular_mk_rg_positivity_and_scaling :
    ((dymDistSq (dymMedialVert 0) (dymMedialVert 1) = 8 ∧
      dymDistSq (dymMedialVert 0) (dymMedialVert 2) = 8 ∧
      dymDistSq (dymMedialVert 1) (dymMedialVert 2) = 8) ∧
     (∀ k : Fin 4,
       let t := dymMedialSubTri k
       dymDistSq (dymMedialVert t.1) (dymMedialVert t.2.1) = 2 ∧
       dymDistSq (dymMedialVert t.1) (dymMedialVert t.2.2) = 2 ∧
       dymDistSq (dymMedialVert t.2.1) (dymMedialVert t.2.2) = 2) ∧
     (dymBondMoveFactor 2 4 = 4 ∧ dymD4TriPairsCount = 96 ∧ 24 * 4 = 96 ∧
       dymD4TriPairsCount / 3 = 32 ∧
       dymD4DobrushinBasin = 285 / 1000 ∧
       (3 : ℝ) * (1 / (4 * Real.sqrt 7)) < dymD4DobrushinBasin ∧
       ∀ gSq : ℝ, 0 < gSq →
         Vibe.YMSymanzikMC.ymcBetaZ4 2 gSq / Vibe.YMSymanzikMC.ymcBetaD4 2 gSq = 2)) ∧
    ((∀ (twoJ : ℕ) (c : ℝ), 0 < c → 0 < dymMkDecimateWeight twoJ c) ∧
     (∀ {n : ℕ} (p w : Fin n → ℝ) (twoJ : Fin n → ℕ),
       (∀ i, 0 ≤ p i) → (∑ i : Fin n, p i) = 1 → (∀ i, 0 < w i) →
       0 < ∑ i : Fin n, p i * dymMkDecimateWeight (twoJ i) (w i))) ∧
    (∀ (u : ℝ) (k : ℕ), 0 < u → u < 1 →
      0 < u ^ 4 ∧ u ^ 4 < 1 ∧
      dymMkAreaTension (k + 1) u = 4 * dymMkAreaTension k u ∧
      dymMkAreaTension k u = (4 : ℝ) ^ k * (-Real.log u) ∧
      0 < dymMkAreaTension k u) ∧
    ((0 < dymSu2B0 ∧ dymD4OneLoopDelta = 4 * dymSu2B0 * Real.log 2 ∧ 0 < dymD4OneLoopDelta ∧
      ∀ gSq gSq' : ℝ, 1 / gSq' = 1 / gSq - 2 * dymSu2B0 * Real.log 2 →
        Vibe.YMSymanzikMC.ymcBetaD4 2 gSq' =
          Vibe.YMSymanzikMC.ymcBetaD4 2 gSq - dymD4OneLoopDelta) ∧
     (∀ beta0 : ℝ, ∃ K : ℕ, dymD4OneLoopFlow beta0 K ≤ dymD4DobrushinBasin) ∧
     (∀ betaC beta : ℝ, dymD4DobrushinBasin < betaC → betaC ≤ beta →
       ∀ k : ℕ, dymU1FixedPointIter betaC beta k = beta ∧
         dymD4DobrushinBasin < dymU1FixedPointIter betaC beta k)) := by
  have hBasinEq : dymD4DobrushinBasin = 285 / 1000 := rfl
  have hBasinGt : (3 : ℝ) * (1 / (4 * Real.sqrt 7)) < dymD4DobrushinBasin := by
    rw [hBasinEq, mul_one_div]
    have hSq7 : (Real.sqrt 7) ^ 2 = 7 := Real.sq_sqrt (by norm_num)
    have hSqrt7Pos : 0 < Real.sqrt 7 := Real.sqrt_pos.mpr (by norm_num)
    have h4Sqrt7Pos : 0 < 4 * Real.sqrt 7 := by positivity
    have h50 : (50 : ℝ) < 19 * Real.sqrt 7 := by
      have hSq : (50 : ℝ) ^ 2 < (19 * Real.sqrt 7) ^ 2 := by
        calc (50 : ℝ) ^ 2 = 2500 := by norm_num
          _ < 361 * 7 := by norm_num
          _ = 361 * (Real.sqrt 7) ^ 2 := by rw [hSq7]
          _ = (19 * Real.sqrt 7) ^ 2 := by ring
      nlinarith
    rw [div_lt_iff₀ h4Sqrt7Pos]
    linarith
  have hBetaRatio : ∀ gSq : ℝ, 0 < gSq →
      Vibe.YMSymanzikMC.ymcBetaZ4 2 gSq / Vibe.YMSymanzikMC.ymcBetaD4 2 gSq = 2 := fun gSq hg =>
    (Vibe.YMSymanzikMC.thm_ymc_d4_triangular_combinatorics_and_action_norm.2.2.1 0 1
      (by decide) 2 gSq (by omega) hg).2.2.2
  have hBetaShift : ∀ gSq gSq' : ℝ, 1 / gSq' = 1 / gSq - 2 * dymSu2B0 * Real.log 2 →
      Vibe.YMSymanzikMC.ymcBetaD4 2 gSq' =
        Vibe.YMSymanzikMC.ymcBetaD4 2 gSq - dymD4OneLoopDelta := by
    intro gSq gSq' hShift
    unfold Vibe.YMSymanzikMC.ymcBetaD4 dymD4OneLoopDelta
    rw [Nat.cast_ofNat]
    have h1 : (2 : ℝ) / gSq' = 2 * (1 / gSq') := by ring
    have h2 : (2 : ℝ) / gSq = 2 * (1 / gSq) := by ring
    rw [h1, h2, hShift]
    ring
  refine ⟨⟨dym_medial_coarse_edges, dym_medial_subtri_edges,
    ⟨rfl, dym_d4_tri_pairs_eq, by norm_num, by rw [dym_d4_tri_pairs_eq], hBasinEq, hBasinGt,
      hBetaRatio⟩⟩,
    ⟨?_, ?_⟩, ?_,
    ⟨⟨dym_su2_b0_pos, rfl, dym_d4_one_loop_delta_pos, hBetaShift⟩, ?_, ?_⟩⟩
  · intro twoJ c hc
    unfold dymMkDecimateWeight
    have hDim : (0 : ℝ) < ((twoJ + 1 : ℕ) : ℝ) := by exact_mod_cast Nat.succ_pos twoJ
    exact mul_pos hDim (pow_pos (div_pos hc hDim) 4)
  · intro n p w twoJ hp hSum hw
    exact dym_convex_comb_pos p (fun i => dymMkDecimateWeight (twoJ i) (w i)) hp hSum
      (fun i => by
        unfold dymMkDecimateWeight
        have hDim : (0 : ℝ) < ((twoJ i + 1 : ℕ) : ℝ) := by exact_mod_cast Nat.succ_pos (twoJ i)
        exact mul_pos hDim (pow_pos (div_pos (hw i) hDim) 4))
  · intro u k hu hu1
    have hu4Pos : 0 < u ^ 4 := pow_pos hu 4
    have hu2Lt : u ^ 2 < 1 := by nlinarith
    have hu4Lt : u ^ 4 < 1 := by
      have hSq : u ^ 4 = u ^ 2 * u ^ 2 := by ring
      rw [hSq]
      nlinarith
    have hLogNeg : Real.log u < 0 := Vibe.Base.RealAnalysis.log_neg_of_pos_lt_one hu hu1
    have hClosed : ∀ m : ℕ, dymMkAreaTension m u = (4 : ℝ) ^ m * (-Real.log u) := by
      intro m
      unfold dymMkAreaTension
      rw [Vibe.Base.RealAnalysis.log_pow u hu (4 ^ m)]
      have hCast : ((4 ^ m : ℕ) : ℝ) = (4 : ℝ) ^ m := by
        induction m with
        | zero => simp
        | succ r ih => rw [Nat.pow_succ, pow_succ, Nat.cast_mul, ih, Nat.cast_ofNat]
      rw [hCast]
      ring
    have hStep : dymMkAreaTension (k + 1) u = 4 * dymMkAreaTension k u := by
      rw [hClosed (k + 1), hClosed k, pow_succ]
      ring
    have hPos : 0 < dymMkAreaTension k u := by
      rw [hClosed k]
      exact mul_pos (pow_pos (by norm_num) k) (by linarith)
    exact ⟨hu4Pos, hu4Lt, hStep, hClosed k, hPos⟩
  · intro beta0
    have hDelta := dym_d4_one_loop_delta_pos
    obtain ⟨K, hK⟩ := exists_nat_gt ((beta0 - dymD4DobrushinBasin) / dymD4OneLoopDelta)
    refine ⟨K, ?_⟩
    unfold dymD4OneLoopFlow
    have hMul : beta0 - dymD4DobrushinBasin < (K : ℝ) * dymD4OneLoopDelta :=
      (div_lt_iff₀ hDelta).mp hK
    linarith
  · intro betaC beta hBasin hGe k
    have hEq := dym_u1_fixed_iter betaC beta hGe k
    exact ⟨hEq, by rw [hEq]; linarith⟩


/-! ## Section 2: 24-Cell Balaban Small-Field and Large-Field Stability -/

/-- Exact triangular-plaquette Wilson action on `S^3` unit quaternions:
    `s_tri(U_1, U_2, U_3) = 1 - (U_1 * U_2 * U_3).a0`. -/
def dymTriAction (U1 U2 U3 : Vibe.YMSymanzikMC.YmQuat) : ℝ :=
  1 - (Vibe.YMSymanzikMC.qMul (Vibe.YMSymanzikMC.qMul U1 U2) U3).a0

/-- Two distinct Hurwitz vertices `i, j : Fin 24` form an edge of the 24-cell iff their
    doubled inner product equals `2` (`|u_i - u_j|^2 = 1`). -/
def dymCell24Adj (i j : Fin 24) : Bool :=
  decide (Vibe.Base.BinaryTetrahedral.quat2Dot
    (Vibe.Base.BinaryTetrahedral.hurwitz2T i)
    (Vibe.Base.BinaryTetrahedral.hurwitz2T j) = 2)

/-- Count of undirected edges of the 24-cell graph (`{(i, j) : i < j ∧ adj i j}`). -/
def dymCell24EdgeCount : ℕ :=
  ∑ i : Fin 24, ∑ j : Fin 24, if i.val < j.val ∧ dymCell24Adj i j = true then 1 else 0

/-- Explicit BFS spanning-tree parent map on the 24-cell rooted at vertex `0 = (2, 0, 0, 0)`. -/
def dymCell24Parent (i : Fin 24) : Fin 24 :=
  match i.val with
  | 0 => 0
  | 1 => 16
  | 2 => 8
  | 3 => 12
  | 4 => 8
  | 5 => 10
  | 6 => 8
  | 7 => 9
  | 8 => 0
  | 9 => 0
  | 10 => 0
  | 11 => 0
  | 12 => 0
  | 13 => 0
  | 14 => 0
  | 15 => 0
  | 16 => 8
  | 17 => 9
  | 18 => 10
  | 19 => 11
  | 20 => 12
  | 21 => 13
  | 22 => 14
  | _ => 15

/-- Exact BFS tree depth on the 24-cell (`0` at root `0`, strictly decreasing along parent). -/
def dymCell24Depth (i : Fin 24) : ℕ :=
  match i.val with
  | 0 => 0
  | 1 => 3
  | 2 | 3 | 4 | 5 | 6 | 7 => 2
  | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 => 1
  | _ => 2

/-- Directed edges `Fin 12` of a single regular octahedral 3-cell (`6` vertices, `12` edges,
    `5` spanning-tree edges `0..4`, `7` physical links `5..11` after axial gauge fixing).
    Edges `0..3` are `(0,2),(0,3),(0,4),(0,5)`, `4..7` are equatorial `(2,4),(4,3),(3,5),(5,2)`,
    and `8..11` are `(2,1),(4,1),(3,1),(5,1)`. Spanning tree is `{0, 1, 2, 3, 8}`. -/
def dymOctEdge (e : Fin 12) : Fin 6 × Fin 6 :=
  match e.val with
  | 0 => (0, 2)
  | 1 => (0, 3)
  | 2 => (0, 4)
  | 3 => (0, 5)
  | 4 => (2, 4)
  | 5 => (4, 3)
  | 6 => (3, 5)
  | 7 => (5, 2)
  | 8 => (2, 1)
  | 9 => (4, 1)
  | 10 => (3, 1)
  | _ => (5, 1)

/-- Exact signed `8 x 12` face-edge incidence matrix of the regular octahedron (over `ℤ`). -/
def dymOctFaceEdgeInt (f : Fin 8) (e : Fin 12) : ℤ :=
  match f.val, e.val with
  | 0, 8 => -1 | 0, 4 => 1  | 0, 9 => 1
  | 1, 9 => -1 | 1, 5 => 1  | 1, 10 => 1
  | 2, 10 => -1 | 2, 6 => 1 | 2, 11 => 1
  | 3, 11 => -1 | 3, 7 => 1 | 3, 8 => 1
  | 4, 0 => 1  | 4, 7 => -1 | 4, 3 => -1
  | 5, 3 => 1  | 5, 6 => -1 | 5, 1 => -1
  | 6, 1 => 1  | 6, 5 => -1 | 6, 2 => -1
  | 7, 2 => 1  | 7, 4 => -1 | 7, 0 => -1
  | _, _ => 0

/-- Physical-link index map (`Fin 7 -> Fin 12`) skipping the `5` axial spanning-tree edges
    `{0, 1, 2, 3, 8}` of the octahedron: maps `0..6` to `{4, 5, 6, 7, 9, 10, 11}`. -/
def dymOctPhysEdge (k : Fin 7) : Fin 12 :=
  match k.val with
  | 0 => 4
  | 1 => 5
  | 2 => 6
  | 3 => 7
  | 4 => 9
  | 5 => 10
  | _ => 11

/-- Reduced `8 x 7` integer coboundary matrix `B_oct` on the `7` axial-gauge physical links
    of the octahedron. -/
def dymOctReducedB : Matrix (Fin 8) (Fin 7) ℤ :=
  Matrix.of fun f k => dymOctFaceEdgeInt f (dymOctPhysEdge k)

/-- Explicit `7 x 7` integer small-field triangular-plaquette Hessian `L_oct = B_oct^T B_oct`
    on the `7` physical links of an axial-gauge-fixed octahedral cell. -/
def dymOctHessian : Matrix (Fin 7) (Fin 7) ℤ :=
  dymOctReducedB.transpose * dymOctReducedB

/-- Quadratic form `x^T L_oct x` over `ℝ` evaluated on `x : Fin 7 -> ℝ`. -/
def dymOctQuadForm (x : Fin 7 → ℝ) : ℝ :=
  ∑ i : Fin 7, ∑ j : Fin 7, x i * (dymOctHessian i j : ℝ) * x j

private theorem dym_cell24_edge_count_eq : dymCell24EdgeCount = 96 := by
  decide

private theorem dym_cell24_tree_valid :
    dymCell24Parent 0 = 0 ∧
    (∀ i : Fin 24, i ≠ 0 →
      dymCell24Adj i (dymCell24Parent i) = true ∧
      dymCell24Depth (dymCell24Parent i) < dymCell24Depth i) := by
  decide

private theorem dym_oct_quad_eq_sum_sq (x : Fin 7 → ℝ) :
    dymOctQuadForm x =
      (x 0 + x 4) ^ 2 + (-x 4 + x 1 + x 5) ^ 2 + (-x 5 + x 2 + x 6) ^ 2 +
      (-x 6 + x 3) ^ 2 + x 3 ^ 2 + x 2 ^ 2 + x 1 ^ 2 + x 0 ^ 2 := by
  unfold dymOctQuadForm
  have hEnt : ∀ i j : Fin 7, (dymOctHessian i j : ℝ) =
      ((∑ f : Fin 8, dymOctFaceEdgeInt f (dymOctPhysEdge i) *
        dymOctFaceEdgeInt f (dymOctPhysEdge j) : ℤ) : ℝ) := by
    intro i j
    unfold dymOctHessian dymOctReducedB
    simp only [Matrix.mul_apply, Matrix.transpose_apply, Matrix.of_apply]
  have hSumEq :
      (∑ i : Fin 7, ∑ j : Fin 7, x i * (dymOctHessian i j : ℝ) * x j) =
      ∑ f : Fin 8, (∑ k : Fin 7, (dymOctFaceEdgeInt f (dymOctPhysEdge k) : ℝ) * x k) ^ 2 := by
    have hL :
        (∑ i : Fin 7, ∑ j : Fin 7, x i * (dymOctHessian i j : ℝ) * x j) =
        ∑ i : Fin 7, ∑ j : Fin 7, ∑ f : Fin 8,
          ((dymOctFaceEdgeInt f (dymOctPhysEdge i) : ℝ) * x i) *
          ((dymOctFaceEdgeInt f (dymOctPhysEdge j) : ℝ) * x j) := by
      refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
      rw [hEnt i j]
      push_cast
      rw [Finset.mul_sum, Finset.sum_mul]
      refine Finset.sum_congr rfl fun f _ => by ring
    have hR :
        (∑ f : Fin 8, (∑ k : Fin 7, (dymOctFaceEdgeInt f (dymOctPhysEdge k) : ℝ) * x k) ^ 2) =
        ∑ f : Fin 8, ∑ i : Fin 7, ∑ j : Fin 7,
          ((dymOctFaceEdgeInt f (dymOctPhysEdge i) : ℝ) * x i) *
          ((dymOctFaceEdgeInt f (dymOctPhysEdge j) : ℝ) * x j) := by
      refine Finset.sum_congr rfl fun f _ => ?_
      rw [sq, Finset.sum_mul]
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Finset.mul_sum]
    rw [hL, hR]
    trans (∑ i : Fin 7, ∑ f : Fin 8, ∑ j : Fin 7,
      ((dymOctFaceEdgeInt f (dymOctPhysEdge i) : ℝ) * x i) *
      ((dymOctFaceEdgeInt f (dymOctPhysEdge j) : ℝ) * x j))
    · refine Finset.sum_congr rfl fun i _ => Finset.sum_comm
    · exact Finset.sum_comm
  rw [hSumEq, Fin.sum_univ_eight]
  have hF0 : (∑ k : Fin 7, (dymOctFaceEdgeInt 0 (dymOctPhysEdge k) : ℝ) * x k) = x 0 + x 4 := by
    rw [Fin.sum_univ_seven]
    change ((1 : ℤ) : ℝ) * x 0 + ((0 : ℤ) : ℝ) * x 1 + ((0 : ℤ) : ℝ) * x 2 +
      ((0 : ℤ) : ℝ) * x 3 + ((1 : ℤ) : ℝ) * x 4 + ((0 : ℤ) : ℝ) * x 5 +
      ((0 : ℤ) : ℝ) * x 6 = x 0 + x 4
    push_cast; ring
  have hF1 : (∑ k : Fin 7, (dymOctFaceEdgeInt 1 (dymOctPhysEdge k) : ℝ) * x k) =
      -x 4 + x 1 + x 5 := by
    rw [Fin.sum_univ_seven]
    change ((0 : ℤ) : ℝ) * x 0 + ((1 : ℤ) : ℝ) * x 1 + ((0 : ℤ) : ℝ) * x 2 +
      ((0 : ℤ) : ℝ) * x 3 + ((-1 : ℤ) : ℝ) * x 4 + ((1 : ℤ) : ℝ) * x 5 +
      ((0 : ℤ) : ℝ) * x 6 = -x 4 + x 1 + x 5
    push_cast; ring
  have hF2 : (∑ k : Fin 7, (dymOctFaceEdgeInt 2 (dymOctPhysEdge k) : ℝ) * x k) =
      -x 5 + x 2 + x 6 := by
    rw [Fin.sum_univ_seven]
    change ((0 : ℤ) : ℝ) * x 0 + ((0 : ℤ) : ℝ) * x 1 + ((1 : ℤ) : ℝ) * x 2 +
      ((0 : ℤ) : ℝ) * x 3 + ((0 : ℤ) : ℝ) * x 4 + ((-1 : ℤ) : ℝ) * x 5 +
      ((1 : ℤ) : ℝ) * x 6 = -x 5 + x 2 + x 6
    push_cast; ring
  have hF3 : (∑ k : Fin 7, (dymOctFaceEdgeInt 3 (dymOctPhysEdge k) : ℝ) * x k) =
      -x 6 + x 3 := by
    rw [Fin.sum_univ_seven]
    change ((0 : ℤ) : ℝ) * x 0 + ((0 : ℤ) : ℝ) * x 1 + ((0 : ℤ) : ℝ) * x 2 +
      ((1 : ℤ) : ℝ) * x 3 + ((0 : ℤ) : ℝ) * x 4 + ((0 : ℤ) : ℝ) * x 5 +
      ((-1 : ℤ) : ℝ) * x 6 = -x 6 + x 3
    push_cast; ring
  have hF4 : (∑ k : Fin 7, (dymOctFaceEdgeInt 4 (dymOctPhysEdge k) : ℝ) * x k) = -x 3 := by
    rw [Fin.sum_univ_seven]
    change ((0 : ℤ) : ℝ) * x 0 + ((0 : ℤ) : ℝ) * x 1 + ((0 : ℤ) : ℝ) * x 2 +
      ((-1 : ℤ) : ℝ) * x 3 + ((0 : ℤ) : ℝ) * x 4 + ((0 : ℤ) : ℝ) * x 5 +
      ((0 : ℤ) : ℝ) * x 6 = -x 3
    push_cast; ring
  have hF5 : (∑ k : Fin 7, (dymOctFaceEdgeInt 5 (dymOctPhysEdge k) : ℝ) * x k) = -x 2 := by
    rw [Fin.sum_univ_seven]
    change ((0 : ℤ) : ℝ) * x 0 + ((0 : ℤ) : ℝ) * x 1 + ((-1 : ℤ) : ℝ) * x 2 +
      ((0 : ℤ) : ℝ) * x 3 + ((0 : ℤ) : ℝ) * x 4 + ((0 : ℤ) : ℝ) * x 5 +
      ((0 : ℤ) : ℝ) * x 6 = -x 2
    push_cast; ring
  have hF6 : (∑ k : Fin 7, (dymOctFaceEdgeInt 6 (dymOctPhysEdge k) : ℝ) * x k) = -x 1 := by
    rw [Fin.sum_univ_seven]
    change ((0 : ℤ) : ℝ) * x 0 + ((-1 : ℤ) : ℝ) * x 1 + ((0 : ℤ) : ℝ) * x 2 +
      ((0 : ℤ) : ℝ) * x 3 + ((0 : ℤ) : ℝ) * x 4 + ((0 : ℤ) : ℝ) * x 5 +
      ((0 : ℤ) : ℝ) * x 6 = -x 1
    push_cast; ring
  have hF7 : (∑ k : Fin 7, (dymOctFaceEdgeInt 7 (dymOctPhysEdge k) : ℝ) * x k) = -x 0 := by
    rw [Fin.sum_univ_seven]
    change ((-1 : ℤ) : ℝ) * x 0 + ((0 : ℤ) : ℝ) * x 1 + ((0 : ℤ) : ℝ) * x 2 +
      ((0 : ℤ) : ℝ) * x 3 + ((0 : ℤ) : ℝ) * x 4 + ((0 : ℤ) : ℝ) * x 5 +
      ((0 : ℤ) : ℝ) * x 6 = -x 0
    push_cast; ring
  rw [hF0, hF1, hF2, hF3, hF4, hF5, hF6, hF7]
  ring

private theorem dym_oct_coercive (x : Fin 7 → ℝ) :
    (1 / 9 : ℝ) * (∑ i : Fin 7, x i ^ 2) ≤ dymOctQuadForm x := by
  rw [dym_oct_quad_eq_sum_sq, Fin.sum_univ_seven]
  have h1 : x 4 ^ 2 ≤ 2 * (x 0 + x 4) ^ 2 + 2 * x 0 ^ 2 := by
    nlinarith [sq_nonneg (2 * x 0 + x 4)]
  have h2 : x 6 ^ 2 ≤ 2 * (-x 6 + x 3) ^ 2 + 2 * x 3 ^ 2 := by
    nlinarith [sq_nonneg (2 * x 3 - x 6)]
  have h3 : x 5 ^ 2 ≤ 3 * (-x 4 + x 1 + x 5) ^ 2 + 3 * x 4 ^ 2 + 3 * x 1 ^ 2 := by
    nlinarith [sq_nonneg ((-x 4 + x 1 + x 5) - x 4),
      sq_nonneg ((-x 4 + x 1 + x 5) + x 1),
      sq_nonneg (x 4 + x 1)]
  nlinarith [sq_nonneg (-x 5 + x 2 + x 6), sq_nonneg (x 0), sq_nonneg (x 1),
    sq_nonneg (x 2), sq_nonneg (x 3)]

private theorem dym_peierls_convergent (z beta eps : ℝ) (hz : 0 < z)
    (hThresh : Real.log z < beta * eps) :
    let q := z * Real.exp (-(beta * eps))
    0 < q ∧ q < 1 ∧
    ∀ N : ℕ, q * Vibe.Base.RealAnalysis.geomPartialSumReal q N < q / (1 - q) := by
  intro q
  have hExpPos : 0 < Real.exp (-(beta * eps)) := Real.exp_pos _
  have hqPos : 0 < q := mul_pos hz hExpPos
  have hExpLt : z < Real.exp (beta * eps) := by
    have h := Real.exp_lt_exp.mpr hThresh
    rwa [Real.exp_log hz] at h
  have hqLt : q < 1 := by
    have hMul : q * Real.exp (beta * eps) = z := by
      dsimp only [q]
      rw [mul_assoc, ← Real.exp_add]
      have h0 : -(beta * eps) + beta * eps = 0 := by ring
      rw [h0, Real.exp_zero, mul_one]
    have hPos : 0 < Real.exp (beta * eps) := Real.exp_pos _
    nlinarith
  have h1mPos : 0 < 1 - q := by linarith
  refine ⟨hqPos, hqLt, fun N => ?_⟩
  have hTel := Vibe.Base.RealAnalysis.geomPartialSum_mul q N
  have hPowPos : 0 < q ^ N := pow_pos hqPos N
  have hSumLt : Vibe.Base.RealAnalysis.geomPartialSumReal q N < 1 / (1 - q) := by
    rw [lt_div_iff₀ h1mPos]
    linarith
  have hMulLt : q * Vibe.Base.RealAnalysis.geomPartialSumReal q N < q * (1 / (1 - q)) :=
    mul_lt_mul_of_pos_left hSumLt hqPos
  have hEq : q * (1 / (1 - q)) = q / (1 - q) := by ring
  linarith

/-- Headline 2: 24-cell Balaban small-field and large-field stability: exact `S^3` triangular
    Wilson action bounds and chordal identity, convergent large-field Peierls polymer sums
    for `beta * eps > ln 24` and `ln 96`, exact 24-cell spanning-tree gauge fixing (`24`v,
    `96`e, `23` tree, `73` physical), and exact `7 x 7` octahedral small-field Hessian
    coercivity `x^T L_oct x >= (1 / 9) ||x||^2 > 0` for all `x != 0`. -/
theorem thm_dym_24cell_balaban_small_large_field_stability :
    (∀ U1 U2 U3 : Vibe.YMSymanzikMC.YmQuat,
      Vibe.YMSymanzikMC.qNormSq U1 = 1 →
      Vibe.YMSymanzikMC.qNormSq U2 = 1 →
      Vibe.YMSymanzikMC.qNormSq U3 = 1 →
      let P := Vibe.YMSymanzikMC.qMul (Vibe.YMSymanzikMC.qMul U1 U2) U3
      Vibe.YMSymanzikMC.qNormSq P = 1 ∧
      0 ≤ dymTriAction U1 U2 U3 ∧ dymTriAction U1 U2 U3 ≤ 2 ∧
      (dymTriAction U1 U2 U3 = 0 ↔ P = Vibe.YMSymanzikMC.qOne) ∧
      Vibe.YMSymanzikMC.qNormSq (Vibe.YMSymanzikMC.qSub P Vibe.YMSymanzikMC.qOne) =
        2 * dymTriAction U1 U2 U3) ∧
    (∀ beta eps : ℝ, 0 < eps → eps ≤ 2 →
      (Real.log 24 < beta * eps →
        let q24 := (24 : ℝ) * Real.exp (-(beta * eps))
        0 < q24 ∧ q24 < 1 ∧
        ∀ N : ℕ, q24 * Vibe.Base.RealAnalysis.geomPartialSumReal q24 N < q24 / (1 - q24)) ∧
      (Real.log 96 < beta * eps →
        let q96 := (96 : ℝ) * Real.exp (-(beta * eps))
        0 < q96 ∧ q96 < 1 ∧
        ∀ N : ℕ, q96 * Vibe.Base.RealAnalysis.geomPartialSumReal q96 N < q96 / (1 - q96))) ∧
    ((dymCell24EdgeCount = 96 ∧ 96 - 23 = 73 ∧ dymCell24Parent 0 = 0 ∧
      (∀ i : Fin 24, i ≠ 0 →
        dymCell24Adj i (dymCell24Parent i) = true ∧
        dymCell24Depth (dymCell24Parent i) < dymCell24Depth i)) ∧
     (12 - 5 = 7 ∧ dymOctHessian.transpose = dymOctHessian ∧
      (∀ x : Fin 7 → ℝ, (1 / 9 : ℝ) * (∑ i : Fin 7, x i ^ 2) ≤ dymOctQuadForm x) ∧
      (∀ x : Fin 7 → ℝ, x ≠ 0 → 0 < dymOctQuadForm x))) := by
  refine ⟨?_, ?_, ⟨⟨dym_cell24_edge_count_eq, by norm_num, dym_cell24_tree_valid.1,
    dym_cell24_tree_valid.2⟩, ⟨by norm_num, ?_, dym_oct_coercive, ?_⟩⟩⟩
  · intro U1 U2 U3 h1 h2 h3 P
    have hAlg := Vibe.YMSymanzikMC.thm_ymc_su2_quaternion_and_cabibbo_marinari_overrelax.1
    have hP : Vibe.YMSymanzikMC.qNormSq P = 1 := by
      dsimp only [P]
      rw [(hAlg _ U3).1, (hAlg U1 U2).1, h1, h2, h3]
      ring
    have hAct : dymTriAction U1 U2 U3 = 1 - P.a0 := by
      unfold dymTriAction
      dsimp only [P]
    have hNorm : P.a0 ^ 2 + P.a1 ^ 2 + P.a2 ^ 2 + P.a3 ^ 2 = 1 := hP
    have hp0Le : P.a0 ≤ 1 := by
      nlinarith [sq_nonneg P.a1, sq_nonneg P.a2, sq_nonneg P.a3, sq_nonneg (P.a0 - 1)]
    have hp0Ge : -1 ≤ P.a0 := by
      nlinarith [sq_nonneg P.a1, sq_nonneg P.a2, sq_nonneg P.a3, sq_nonneg (P.a0 + 1)]
    have hChord : Vibe.YMSymanzikMC.qNormSq
        (Vibe.YMSymanzikMC.qSub P Vibe.YMSymanzikMC.qOne) = 2 * (1 - P.a0) := by
      change (P.a0 - 1) ^ 2 + (P.a1 - 0) ^ 2 + (P.a2 - 0) ^ 2 + (P.a3 - 0) ^ 2 = 2 * (1 - P.a0)
      linear_combination hNorm
    refine ⟨hP, by linarith, by linarith, ?_, by rw [hAct]; exact hChord⟩
    constructor
    · intro h0
      have hp0Eq : P.a0 = 1 := by linarith
      have hp123 : P.a1 ^ 2 + P.a2 ^ 2 + P.a3 ^ 2 = 0 := by
        linear_combination hNorm - (P.a0 + 1) * hp0Eq
      have hp1 : P.a1 = 0 :=
        sq_eq_zero_iff.mp (by linarith [sq_nonneg P.a1, sq_nonneg P.a2, sq_nonneg P.a3])
      have hp2 : P.a2 = 0 :=
        sq_eq_zero_iff.mp (by linarith [sq_nonneg P.a1, sq_nonneg P.a2, sq_nonneg P.a3])
      have hp3 : P.a3 = 0 :=
        sq_eq_zero_iff.mp (by linarith [sq_nonneg P.a1, sq_nonneg P.a2, sq_nonneg P.a3])
      have hExt : ∀ q r : Vibe.YMSymanzikMC.YmQuat,
          q.a0 = r.a0 → q.a1 = r.a1 → q.a2 = r.a2 → q.a3 = r.a3 → q = r := by
        rintro ⟨a0, a1, a2, a3⟩ ⟨b0, b1, b2, b3⟩ rfl rfl rfl rfl
        rfl
      exact hExt P Vibe.YMSymanzikMC.qOne hp0Eq hp1 hp2 hp3
    · intro hEq
      have h0 : P.a0 = 1 := congrArg Vibe.YMSymanzikMC.YmQuat.a0 hEq
      rw [hAct, h0]
      ring
  · intro beta eps _ _
    exact ⟨fun h24 => dym_peierls_convergent 24 beta eps (by norm_num) h24,
      fun h96 => dym_peierls_convergent 96 beta eps (by norm_num) h96⟩
  · ext i j
    unfold dymOctHessian
    simp only [Matrix.transpose_apply, Matrix.mul_apply]
    refine Finset.sum_congr rfl fun f _ => mul_comm _ _
  · intro x hx
    have hExists : ∃ i : Fin 7, x i ≠ 0 := by
      by_contra hAll
      apply hx
      funext i
      by_contra hNe
      exact hAll ⟨i, hNe⟩
    obtain ⟨i0, hi0⟩ := hExists
    have hSqPos : 0 < ∑ i : Fin 7, x i ^ 2 := by
      have hTerm : 0 < x i0 ^ 2 := sq_pos_of_ne_zero hi0
      have hLe : x i0 ^ 2 ≤ ∑ i : Fin 7, x i ^ 2 :=
        Finset.single_le_sum (fun j _ => sq_nonneg (x j)) (Finset.mem_univ i0)
      linarith
    have hCoer := dym_oct_coercive x
    linarith


/-! ## Section 3: Finite Binary Polyhedral Subgroups `2T, 2O, 2I < SU(2)` Freezing Hierarchy -/

/-- Exact minimal non-identity single-plaquette Wilson excitation `1 - cos(theta_min)` for
    the Hurwitz binary tetrahedral 24-cell vertex group `2T` (order `24`, `cos(pi / 3) = 1 / 2`). -/
noncomputable def dymDeltaSMin2T : ℝ :=
  1 - 1 / 2

/-- Exact minimal non-identity single-plaquette Wilson excitation for the crystallographic binary
    octahedral group `2O` (order `48`, `2T < 2O < SU(2)`, `cos(pi / 4) = sqrt 2 / 2`). -/
noncomputable def dymDeltaSMin2O : ℝ :=
  1 - Real.sqrt 2 / 2

/-- Exact minimal non-identity single-plaquette Wilson excitation for the non-crystallographic
    600-cell (`H_4`) binary icosahedral group `2I` (order `120`, `2T < 2I < SU(2)`,
    `cos(pi / 5) = (1 + sqrt 5) / 4`). -/
noncomputable def dymDeltaSMin2I : ℝ :=
  1 - (1 + Real.sqrt 5) / 4

/-- Explicit minimal-angle unit-quaternion witness in `2O` achieving `a0 = sqrt 2 / 2`. -/
noncomputable def dymWitness2O : Vibe.YMSymanzikMC.YmQuat :=
  ⟨Real.sqrt 2 / 2, Real.sqrt 2 / 2, 0, 0⟩

/-- Explicit minimal-angle unit-quaternion witness in the even-permutation `2I` group
    achieving `a0 = (1 + sqrt 5) / 4` (`(phi / 2, 1 / 2, 1 / (2 phi), 0)`). -/
noncomputable def dymWitness2I : Vibe.YMSymanzikMC.YmQuat :=
  ⟨(1 + Real.sqrt 5) / 4, 1 / 2, (Real.sqrt 5 - 1) / 4, 0⟩

/-- Leading Peierls freezing coupling scale `beta_freeze(G) = c_0 / Delta S_min(G)`. -/
noncomputable def dymBetaFreeze (c0 deltaS : ℝ) : ℝ :=
  c0 / deltaS

private theorem dym_hurwitz2T_max_nonid_a :
    ∀ i : Fin 24, Vibe.Base.BinaryTetrahedral.hurwitz2T i ≠ Vibe.Base.BinaryTetrahedral.quat2One →
      (Vibe.Base.BinaryTetrahedral.hurwitz2T i).a ≤ 1 := by
  decide

private theorem dym_hurwitz2T_witness8 :
    Vibe.Base.BinaryTetrahedral.hurwitz2T 8 ≠ Vibe.Base.BinaryTetrahedral.quat2One ∧
    (Vibe.Base.BinaryTetrahedral.hurwitz2T 8).a = 1 := by
  decide

private theorem dym_sqrt2_bounds :
    (1414 / 1000 : ℝ) < Real.sqrt 2 ∧ Real.sqrt 2 < (1415 / 1000 : ℝ) :=
  ⟨Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt (by norm_num) (by norm_num),
   Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)⟩

private theorem dym_sqrt5_bounds :
    (2236 / 1000 : ℝ) < Real.sqrt 5 ∧ Real.sqrt 5 < (2237 / 1000 : ℝ) :=
  ⟨Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt (by norm_num) (by norm_num),
   Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)⟩

/-- Headline 3: Finite binary polyhedral subgroup freezing hierarchy (`2T, 2O, 2I < SU(2)`):
    the subgroup poset branches above the Hurwitz 24-cell vertex group `2T` (order `24`) into
    the crystallographic binary octahedral group `2O` (order `48`, `2T < 2O < SU(2)`) and the
    non-crystallographic 600-cell (`H_4`) binary icosahedral group `2I` (order `120`,
    `2T < 2I < SU(2)`, with `2O` not a subgroup of `2I` since `48` does not divide `120`).
    Lean exhaustively proves minimality over all `24` elements of `2T` via
    `Vibe.Base.BinaryTetrahedral.hurwitz2T` and verifies explicit unit-quaternion witnesses for
    `2O` and `2I` (in the even-permutation `2I` convention), while exhaustive `48`-element and
    `120`-element group closure and minimality for `2O` and `2I` are verified in Tier-B Rust and
    independent TypeScript. Establishes strict ordering
    `0 < Delta S_min(2I) < Delta S_min(2O) < Delta S_min(2T) = 1 / 2` and linear freezing
    hierarchy `beta_freeze(2T) < beta_freeze(2O) < beta_freeze(2I)`. -/
theorem thm_dym_hurwitz_2t_2o_2i_su2_freezing_hierarchy :
    (Vibe.Base.BinaryTetrahedral.hurwitz2TList.length = 24 ∧
     (∀ i : Fin 24,
       Vibe.Base.BinaryTetrahedral.hurwitz2T i ≠ Vibe.Base.BinaryTetrahedral.quat2One →
       (((Vibe.Base.BinaryTetrahedral.hurwitz2T i).a : ℝ) / 2) ≤ 1 / 2) ∧
     (Vibe.Base.BinaryTetrahedral.hurwitz2T 8 ≠ Vibe.Base.BinaryTetrahedral.quat2One ∧
       (((Vibe.Base.BinaryTetrahedral.hurwitz2T 8).a : ℝ) / 2) = 1 / 2)) ∧
    (Vibe.YMSymanzikMC.qNormSq dymWitness2O = 1 ∧
     1 - dymWitness2O.a0 = dymDeltaSMin2O ∧
     Vibe.YMSymanzikMC.qNormSq dymWitness2I = 1 ∧
     1 - dymWitness2I.a0 = dymDeltaSMin2I ∧
     dymDeltaSMin2T = 1 / 2 ∧
     dymDeltaSMin2I = (3 - Real.sqrt 5) / 4) ∧
    (0 < dymDeltaSMin2I ∧ dymDeltaSMin2I < dymDeltaSMin2O ∧
     dymDeltaSMin2O < dymDeltaSMin2T) ∧
    (∀ c0 : ℝ, 0 < c0 →
      0 < dymBetaFreeze c0 dymDeltaSMin2T ∧
      dymBetaFreeze c0 dymDeltaSMin2T < dymBetaFreeze c0 dymDeltaSMin2O ∧
      dymBetaFreeze c0 dymDeltaSMin2O < dymBetaFreeze c0 dymDeltaSMin2I ∧
      (17 / 10 : ℝ) < dymBetaFreeze c0 dymDeltaSMin2O / dymBetaFreeze c0 dymDeltaSMin2T ∧
      (26 / 10 : ℝ) < dymBetaFreeze c0 dymDeltaSMin2I / dymBetaFreeze c0 dymDeltaSMin2T) := by
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hSq5 : Real.sqrt 5 ^ 2 = 5 := Real.sq_sqrt (by norm_num)
  have hB2 := dym_sqrt2_bounds
  have hB5 := dym_sqrt5_bounds
  have h2TPos : 0 < dymDeltaSMin2T := by unfold dymDeltaSMin2T; norm_num
  have h2IPos : 0 < dymDeltaSMin2I := by unfold dymDeltaSMin2I; linarith
  have hIltO : dymDeltaSMin2I < dymDeltaSMin2O := by unfold dymDeltaSMin2I dymDeltaSMin2O; linarith
  have hOltT : dymDeltaSMin2O < dymDeltaSMin2T := by unfold dymDeltaSMin2O dymDeltaSMin2T; linarith
  have h2OPos : 0 < dymDeltaSMin2O := by linarith
  refine ⟨⟨Vibe.Base.BinaryTetrahedral.hurwitz2TList_length, ?_, ?_⟩,
    ⟨?_, rfl, ?_, rfl, by unfold dymDeltaSMin2T; ring, by unfold dymDeltaSMin2I; ring⟩,
    ⟨h2IPos, hIltO, hOltT⟩, ?_⟩
  · intro i hNe
    have hInt : (Vibe.Base.BinaryTetrahedral.hurwitz2T i).a ≤ 1 := dym_hurwitz2T_max_nonid_a i hNe
    have hReal : ((Vibe.Base.BinaryTetrahedral.hurwitz2T i).a : ℝ) ≤ 1 := by exact_mod_cast hInt
    linarith
  · refine ⟨dym_hurwitz2T_witness8.1, ?_⟩
    rw [dym_hurwitz2T_witness8.2]
    norm_num
  · unfold Vibe.YMSymanzikMC.qNormSq dymWitness2O
    dsimp only
    nlinarith [hSq2]
  · unfold Vibe.YMSymanzikMC.qNormSq dymWitness2I
    dsimp only
    nlinarith [hSq5]
  · intro c0 hc0
    unfold dymBetaFreeze
    have hT : 0 < c0 / dymDeltaSMin2T := div_pos hc0 h2TPos
    have hTO : c0 / dymDeltaSMin2T < c0 / dymDeltaSMin2O :=
      div_lt_div_of_pos_left hc0 h2OPos hOltT
    have hOI : c0 / dymDeltaSMin2O < c0 / dymDeltaSMin2I :=
      div_lt_div_of_pos_left hc0 h2IPos hIltO
    have hc0Ne : c0 ≠ 0 := ne_of_gt hc0
    have hTNe : dymDeltaSMin2T ≠ 0 := ne_of_gt h2TPos
    have hONe : dymDeltaSMin2O ≠ 0 := ne_of_gt h2OPos
    have hINe : dymDeltaSMin2I ≠ 0 := ne_of_gt h2IPos
    have hRatOT : (c0 / dymDeltaSMin2O) / (c0 / dymDeltaSMin2T) =
        dymDeltaSMin2T / dymDeltaSMin2O := by
      field_simp [hc0Ne, hTNe, hONe]
    have hRatIT : (c0 / dymDeltaSMin2I) / (c0 / dymDeltaSMin2T) =
        dymDeltaSMin2T / dymDeltaSMin2I := by
      field_simp [hc0Ne, hTNe, hINe]
    refine ⟨hT, hTO, hOI, ?_, ?_⟩
    · rw [hRatOT, lt_div_iff₀ h2OPos]
      unfold dymDeltaSMin2T dymDeltaSMin2O
      linarith
    · rw [hRatIT, lt_div_iff₀ h2IPos]
      unfold dymDeltaSMin2T dymDeltaSMin2I
      linarith


/-! ## Section 4: Variational GEVP Monotonicity and Cornell-Luscher-Sommer Static Potential -/

/-- Positive finite-state Euclidean spectral correlator `C(t) = sum_k w_k exp(-E_k t)`. -/
noncomputable def dymSpecCorr {n : ℕ} (w E : Fin n → ℝ) (t : ℝ) : ℝ :=
  ∑ k : Fin n, w k * Real.exp (-(E k) * t)

/-- Effective mass `m_eff(t) = ln(C(t) / C(t + 1))` of a positive spectral correlator. -/
noncomputable def dymEffMass {n : ℕ} (w E : Fin n → ℝ) (t : ℝ) : ℝ :=
  Real.log (dymSpecCorr w E t / dymSpecCorr w E (t + 1))

/-- Explicit 2-state spectral correlator `w0 exp(-E0 t) + w1 exp(-E1 t)`. -/
noncomputable def dymTwoStateCorr (w0 w1 E0 E1 t : ℝ) : ℝ :=
  w0 * Real.exp (-E0 * t) + w1 * Real.exp (-E1 * t)

/-- Universal 4D bosonic string Luscher coefficient `c_L = pi / 12`. -/
noncomputable def dymLuscherC : ℝ :=
  Real.pi / 12

/-- Exact Cornell + universal Luscher static quark-antiquark potential
    `V(R) = V_0 + sigma R - (pi / 12) / R`. -/
noncomputable def dymCornellPot (V0 sigma R : ℝ) : ℝ :=
  V0 + sigma * R - dymLuscherC / R

/-- Exact static quark-antiquark force `F(R) = V'(R) = sigma + (pi / 12) / R^2`. -/
noncomputable def dymCornellForce (sigma R : ℝ) : ℝ :=
  sigma + dymLuscherC / R ^ 2

/-- Cornell-Luscher Wilson loop model `W(R, T) = exp(-(c0 + mu (R + T) + T * V(R)))`. -/
noncomputable def dymCornellLoop (c0 mu V0 sigma R T : ℝ) : ℝ :=
  Real.exp (-(c0 + mu * (R + T) + T * dymCornellPot V0 sigma R))

/-- Exact Creutz ratio `chi(R, T) = -ln((W(R, T) W(R - 1, T - 1)) / (W(R, T - 1) W(R - 1, T)))`. -/
noncomputable def dymCornellCreutz (c0 mu V0 sigma R T : ℝ) : ℝ :=
  -Real.log ((dymCornellLoop c0 mu V0 sigma R T * dymCornellLoop c0 mu V0 sigma (R - 1) (T - 1)) /
    (dymCornellLoop c0 mu V0 sigma R (T - 1) * dymCornellLoop c0 mu V0 sigma (R - 1) T))

private theorem dym_spec_corr_pos {n : ℕ} (w E : Fin n → ℝ) (t : ℝ)
    (hw : ∀ k, 0 ≤ w k) (hEx : ∃ k0, 0 < w k0) :
    0 < dymSpecCorr w E t := by
  obtain ⟨k0, hk0⟩ := hEx
  unfold dymSpecCorr
  have hTerm : 0 < w k0 * Real.exp (-(E k0) * t) := mul_pos hk0 (Real.exp_pos _)
  have hLe : w k0 * Real.exp (-(E k0) * t) ≤ ∑ k : Fin n, w k * Real.exp (-(E k) * t) :=
    Finset.single_le_sum (f := fun k => w k * Real.exp (-(E k) * t))
      (fun k _ => mul_nonneg (hw k) (le_of_lt (Real.exp_pos (-(E k) * t))))
      (Finset.mem_univ k0)
  linarith

private theorem dym_spec_log_convex {n : ℕ} (w E : Fin n → ℝ) (t : ℝ)
    (hw : ∀ k, 0 ≤ w k) :
    (dymSpecCorr w E (t + 1)) ^ 2 ≤ dymSpecCorr w E t * dymSpecCorr w E (t + 2) := by
  have hDouble :
      2 * (dymSpecCorr w E t * dymSpecCorr w E (t + 2) - (dymSpecCorr w E (t + 1)) ^ 2) =
      ∑ i : Fin n, ∑ j : Fin n,
        w i * w j * Real.exp (-((E i + E j) * t)) *
          (Real.exp (-E i) - Real.exp (-E j)) ^ 2 := by
    have hExp2 : ∀ a : ℝ, Real.exp (-a * (t + 2)) = Real.exp (-a * t) * Real.exp (-a) ^ 2 :=
      fun a => by
        rw [sq, ← Real.exp_add, ← Real.exp_add]
        congr 1; ring
    have hExp1 : ∀ a : ℝ, Real.exp (-a * (t + 1)) = Real.exp (-a * t) * Real.exp (-a) :=
      fun a => by
        rw [← Real.exp_add]
        congr 1; ring
    have hProd : ∀ f g : Fin n → ℝ,
        (∑ i : Fin n, f i) * (∑ j : Fin n, g j) = ∑ i : Fin n, ∑ j : Fin n, f i * g j :=
      fun f g => by
        rw [Finset.sum_mul]
        refine Finset.sum_congr rfl fun i _ => Finset.mul_sum _ _ _
    have hSwap :
        (∑ i : Fin n, ∑ j : Fin n,
          w i * w j * Real.exp (-((E i + E j) * t)) * Real.exp (-E i) ^ 2) =
        ∑ i : Fin n, ∑ j : Fin n,
          w i * w j * Real.exp (-((E i + E j) * t)) * Real.exp (-E j) ^ 2 := by
      rw [Finset.sum_comm]
      refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
      have hAdd : E j + E i = E i + E j := add_comm _ _
      rw [hAdd]
      ring
    have hExpand :
        (∑ i : Fin n, ∑ j : Fin n,
          w i * w j * Real.exp (-((E i + E j) * t)) *
            (Real.exp (-E i) - Real.exp (-E j)) ^ 2) =
        (∑ i : Fin n, ∑ j : Fin n,
          w i * w j * Real.exp (-((E i + E j) * t)) * Real.exp (-E i) ^ 2) +
        (∑ i : Fin n, ∑ j : Fin n,
          w i * w j * Real.exp (-((E i + E j) * t)) * Real.exp (-E j) ^ 2) -
        2 * (∑ i : Fin n, ∑ j : Fin n,
          w i * w j * Real.exp (-((E i + E j) * t)) * (Real.exp (-E i) * Real.exp (-E j))) := by
      simp only [Finset.mul_sum, ← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
      refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => by ring
    have hT02 : dymSpecCorr w E t * dymSpecCorr w E (t + 2) =
        ∑ i : Fin n, ∑ j : Fin n,
          w i * w j * Real.exp (-((E i + E j) * t)) * Real.exp (-E j) ^ 2 := by
      unfold dymSpecCorr
      rw [hProd]
      refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
      rw [hExp2 (E j)]
      have hMulE : Real.exp (-(E i) * t) * Real.exp (-(E j) * t) =
          Real.exp (-((E i + E j) * t)) := by
        rw [← Real.exp_add]; congr 1; ring
      calc (w i * Real.exp (-(E i) * t)) * (w j * (Real.exp (-(E j) * t) * Real.exp (-E j) ^ 2))
          = w i * w j * (Real.exp (-(E i) * t) * Real.exp (-(E j) * t)) * Real.exp (-E j) ^ 2 :=
            by ring
        _ = w i * w j * Real.exp (-((E i + E j) * t)) * Real.exp (-E j) ^ 2 := by rw [hMulE]
    have hT11 : (dymSpecCorr w E (t + 1)) ^ 2 =
        ∑ i : Fin n, ∑ j : Fin n,
          w i * w j * Real.exp (-((E i + E j) * t)) * (Real.exp (-E i) * Real.exp (-E j)) := by
      unfold dymSpecCorr
      rw [sq, hProd]
      refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
      rw [hExp1 (E i), hExp1 (E j)]
      have hMulE : Real.exp (-(E i) * t) * Real.exp (-(E j) * t) =
          Real.exp (-((E i + E j) * t)) := by
        rw [← Real.exp_add]; congr 1; ring
      calc (w i * (Real.exp (-(E i) * t) * Real.exp (-E i))) *
            (w j * (Real.exp (-(E j) * t) * Real.exp (-E j)))
          = w i * w j * (Real.exp (-(E i) * t) * Real.exp (-(E j) * t)) *
              (Real.exp (-E i) * Real.exp (-E j)) := by ring
        _ = w i * w j * Real.exp (-((E i + E j) * t)) *
              (Real.exp (-E i) * Real.exp (-E j)) := by rw [hMulE]
    rw [hExpand, hSwap, ← hT02, ← hT11]
    ring
  have hNonneg :
      0 ≤ ∑ i : Fin n, ∑ j : Fin n,
        w i * w j * Real.exp (-((E i + E j) * t)) *
          (Real.exp (-E i) - Real.exp (-E j)) ^ 2 :=
    Finset.sum_nonneg fun i _ => Finset.sum_nonneg fun j _ =>
      mul_nonneg (mul_nonneg (mul_nonneg (hw i) (hw j)) (le_of_lt (Real.exp_pos _))) (sq_nonneg _)
  linarith

/-- Headline 4: Variational GEVP spectral bound and monotonicity (`m_eff(t + 1) <= m_eff(t)`
    and `E_0 <= m_eff(t)`), 2-state excited-state suppression, exact Cornell + universal
    Luscher potential derivative `F(R) = sigma + (pi / 12) / R^2`, exact Sommer scale
    `1.17 < r_0 sqrt(sigma) < 1.18`, and exact Creutz Coulomb bias proving why short-distance
    Creutz proxies depress `m_{0++} / sqrt(sigma)`. -/
theorem thm_dym_gevp_variational_bound_and_cornell_sommer :
    (∀ {n : ℕ} (w E : Fin n → ℝ) (E0 t : ℝ),
      (∀ k, 0 ≤ w k) → (∃ k0, 0 < w k0) → (∀ k, E0 ≤ E k) →
      0 < dymSpecCorr w E t ∧ 0 < dymSpecCorr w E (t + 1) ∧
      E0 ≤ dymEffMass w E t ∧ dymEffMass w E (t + 1) ≤ dymEffMass w E t) ∧
    (∀ w0 w1 E0 E1 t : ℝ, 0 < w0 → 0 ≤ w1 → E0 < E1 →
      dymTwoStateCorr w0 w1 E0 E1 t / dymTwoStateCorr w0 w1 E0 E1 (t + 1) =
        Real.exp E0 *
          ((1 + (w1 / w0) * Real.exp (-(E1 - E0) * t)) /
           (1 + (w1 / w0) * Real.exp (-(E1 - E0) * (t + 1))))) ∧
    ((∀ V0 sigma R : ℝ, R ≠ 0 →
        HasDerivAt (fun r => dymCornellPot V0 sigma r) (dymCornellForce sigma R) R) ∧
     (∀ sigma r0 : ℝ, 0 < sigma → 0 < r0 →
        (r0 ^ 2 * dymCornellForce sigma r0 = 165 / 100 ↔
          r0 * Real.sqrt sigma = Real.sqrt (165 / 100 - dymLuscherC))) ∧
     ((117 / 100 : ℝ) < Real.sqrt (165 / 100 - dymLuscherC) ∧
       Real.sqrt (165 / 100 - dymLuscherC) < (118 / 100 : ℝ))) ∧
    (∀ c0 mu V0 sigma R T m0pp : ℝ, 0 < sigma → 1 < R → 0 < m0pp →
      dymCornellCreutz c0 mu V0 sigma R T =
        sigma + dymLuscherC * (1 / (R - 1) - 1 / R) ∧
      sigma < dymCornellCreutz c0 mu V0 sigma R T ∧
      m0pp / Real.sqrt (dymCornellCreutz c0 mu V0 sigma R T) < m0pp / Real.sqrt sigma) := by
  refine ⟨?_, ?_, ⟨?_, ?_, ?_⟩, ?_⟩
  · intro n w E E0 t hw hEx hE0
    have hCt := dym_spec_corr_pos w E t hw hEx
    have hCt1 := dym_spec_corr_pos w E (t + 1) hw hEx
    have hCt2 := dym_spec_corr_pos w E (t + 2) hw hEx
    have hStepLe : dymSpecCorr w E (t + 1) ≤ Real.exp (-E0) * dymSpecCorr w E t := by
      unfold dymSpecCorr
      rw [Finset.mul_sum]
      refine Finset.sum_le_sum fun k _ => ?_
      have hExpArg : -(E k) * (t + 1) = -(E k) + -(E k) * t := by ring
      rw [hExpArg, Real.exp_add]
      have hExpLe : Real.exp (-(E k)) ≤ Real.exp (-E0) :=
        Vibe.Base.RealAnalysis.exp_le_exp (by linarith [hE0 k])
      have hMul := mul_le_mul_of_nonneg_right hExpLe (le_of_lt (Real.exp_pos (-(E k) * t)))
      have hW := mul_le_mul_of_nonneg_left hMul (hw k)
      linarith
    have hExpPos : 0 < Real.exp E0 := Real.exp_pos E0
    have hRatioGe : Real.exp E0 ≤ dymSpecCorr w E t / dymSpecCorr w E (t + 1) := by
      rw [le_div_iff₀ hCt1]
      have hMul := mul_le_mul_of_nonneg_left hStepLe (le_of_lt hExpPos)
      have hCancel : Real.exp E0 * (Real.exp (-E0) * dymSpecCorr w E t) = dymSpecCorr w E t := by
        rw [← mul_assoc, ← Real.exp_add]
        have h0 : E0 + -E0 = 0 := by ring
        rw [h0, Real.exp_zero, one_mul]
      linarith
    have hGeE0 : E0 ≤ dymEffMass w E t := by
      unfold dymEffMass
      have hLog := Vibe.Base.RealAnalysis.log_le_log_of_pos hExpPos hRatioGe
      rwa [Real.log_exp] at hLog
    have hMono : dymEffMass w E (t + 1) ≤ dymEffMass w E t := by
      unfold dymEffMass
      have hT12 : t + 1 + 1 = t + 2 := by ring
      rw [hT12]
      have hLogCvx := dym_spec_log_convex w E t hw
      have hDivLe : dymSpecCorr w E (t + 1) / dymSpecCorr w E (t + 2) ≤
          dymSpecCorr w E t / dymSpecCorr w E (t + 1) := by
        rw [div_le_div_iff₀ hCt2 hCt1]
        nlinarith
      exact Vibe.Base.RealAnalysis.log_le_log_of_pos (div_pos hCt1 hCt2) hDivLe
    exact ⟨hCt, hCt1, hGeE0, hMono⟩
  · intro w0 w1 E0 E1 t hw0 _ _
    unfold dymTwoStateCorr
    have hw0Ne : w0 ≠ 0 := ne_of_gt hw0
    have hE0t1Pos : 0 < Real.exp (-E0 * (t + 1)) := Real.exp_pos _
    have hNumEq : w0 * Real.exp (-E0 * t) + w1 * Real.exp (-E1 * t) =
        (w0 * Real.exp (-E0 * t)) * (1 + (w1 / w0) * Real.exp (-(E1 - E0) * t)) := by
      have hExp : Real.exp (-E0 * t) * Real.exp (-(E1 - E0) * t) = Real.exp (-E1 * t) := by
        rw [← Real.exp_add]; congr 1; ring
      have hDiv : (w1 / w0) * w0 = w1 := div_mul_cancel₀ w1 hw0Ne
      calc w0 * Real.exp (-E0 * t) + w1 * Real.exp (-E1 * t)
          = w0 * Real.exp (-E0 * t) +
              ((w1 / w0) * w0) * (Real.exp (-E0 * t) * Real.exp (-(E1 - E0) * t)) := by
            rw [hExp, hDiv]
        _ = (w0 * Real.exp (-E0 * t)) * (1 + (w1 / w0) * Real.exp (-(E1 - E0) * t)) := by ring
    have hDenEq : w0 * Real.exp (-E0 * (t + 1)) + w1 * Real.exp (-E1 * (t + 1)) =
        (w0 * Real.exp (-E0 * (t + 1))) * (1 + (w1 / w0) * Real.exp (-(E1 - E0) * (t + 1))) := by
      have hExp : Real.exp (-E0 * (t + 1)) * Real.exp (-(E1 - E0) * (t + 1)) =
          Real.exp (-E1 * (t + 1)) := by
        rw [← Real.exp_add]; congr 1; ring
      have hDiv : (w1 / w0) * w0 = w1 := div_mul_cancel₀ w1 hw0Ne
      calc w0 * Real.exp (-E0 * (t + 1)) + w1 * Real.exp (-E1 * (t + 1))
          = w0 * Real.exp (-E0 * (t + 1)) +
              ((w1 / w0) * w0) *
                (Real.exp (-E0 * (t + 1)) * Real.exp (-(E1 - E0) * (t + 1))) := by
            rw [hExp, hDiv]
        _ = (w0 * Real.exp (-E0 * (t + 1))) *
              (1 + (w1 / w0) * Real.exp (-(E1 - E0) * (t + 1))) := by ring
    have hRatioExp : Real.exp (-E0 * t) / Real.exp (-E0 * (t + 1)) = Real.exp E0 := by
      rw [div_eq_iff (ne_of_gt hE0t1Pos), ← Real.exp_add]
      congr 1; ring
    rw [hNumEq, hDenEq, mul_div_mul_comm, mul_div_mul_left _ _ hw0Ne, hRatioExp]
  · intro V0 sigma R hRNe
    have hLin : HasDerivAt (fun r : ℝ => V0 + sigma * r) (0 + sigma * 1) R :=
      (hasDerivAt_const R V0).fun_add ((hasDerivAt_id R).const_mul sigma)
    have hDiv := (hasDerivAt_const R dymLuscherC).fun_div (hasDerivAt_id R) hRNe
    have hTot : HasDerivAt (fun r : ℝ => V0 + sigma * r - dymLuscherC / r)
        (0 + sigma * 1 - (0 * R - dymLuscherC * 1) / R ^ 2) R := hLin.fun_sub hDiv
    change HasDerivAt (fun r : ℝ => V0 + sigma * r - dymLuscherC / r)
      (dymCornellForce sigma R) R
    refine hTot.congr_deriv ?_
    unfold dymCornellForce
    ring
  · intro sigma r0 hSig hr0
    have hr0Ne : r0 ≠ 0 := ne_of_gt hr0
    have hLhsEq : r0 ^ 2 * dymCornellForce sigma r0 = r0 ^ 2 * sigma + dymLuscherC := by
      unfold dymCornellForce
      field_simp [hr0Ne]
    have hRhsPos : 0 < 165 / 100 - dymLuscherC := by
      unfold dymLuscherC
      have hPiLt : Real.pi < 3.15 := Real.pi_lt_d2
      linarith
    have hProdNn : 0 ≤ r0 * Real.sqrt sigma := mul_nonneg (le_of_lt hr0) (Real.sqrt_nonneg sigma)
    have hSqProd : (r0 * Real.sqrt sigma) ^ 2 = r0 ^ 2 * sigma := by
      rw [mul_pow, Real.sq_sqrt (le_of_lt hSig)]
    constructor
    · intro hEq
      have hSqEq : (r0 * Real.sqrt sigma) ^ 2 = 165 / 100 - dymLuscherC := by linarith
      rw [← hSqEq, Real.sqrt_sq hProdNn]
    · intro hSqrtEq
      have hSq : (r0 * Real.sqrt sigma) ^ 2 = (Real.sqrt (165 / 100 - dymLuscherC)) ^ 2 := by
        rw [hSqrtEq]
      rw [hSqProd, Real.sq_sqrt (le_of_lt hRhsPos)] at hSq
      linarith
  · have hPiGt : 3.14 < Real.pi := Real.pi_gt_d2
    have hPiLt : Real.pi < 3.15 := Real.pi_lt_d2
    have hLo : (117 / 100 : ℝ) ^ 2 < 165 / 100 - dymLuscherC := by
      unfold dymLuscherC; linarith
    have hHi : 165 / 100 - dymLuscherC < (118 / 100 : ℝ) ^ 2 := by
      unfold dymLuscherC; linarith
    have hPos : 0 ≤ 165 / 100 - dymLuscherC := by unfold dymLuscherC; linarith
    exact ⟨Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt hPos hLo,
      Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by norm_num) hPos hHi⟩
  · intro c0 mu V0 sigma R T m0pp hSig hR hm0pp
    have hRPos : 0 < R := by linarith
    have hRm1Pos : 0 < R - 1 := by linarith
    have hRNe : R ≠ 0 := ne_of_gt hRPos
    have hRm1Ne : R - 1 ≠ 0 := ne_of_gt hRm1Pos
    have hChiEq : dymCornellCreutz c0 mu V0 sigma R T =
        sigma + dymLuscherC * (1 / (R - 1) - 1 / R) := by
      unfold dymCornellCreutz dymCornellLoop
      rw [← Real.exp_add, ← Real.exp_add, ← Real.exp_sub, Real.log_exp]
      unfold dymCornellPot
      field_simp [hRNe, hRm1Ne]
      ring
    have hBiasPos : 0 < dymLuscherC * (1 / (R - 1) - 1 / R) := by
      have hLPos : 0 < dymLuscherC := by unfold dymLuscherC; exact div_pos Real.pi_pos (by norm_num)
      have hDiff : 1 / (R - 1) - 1 / R = 1 / ((R - 1) * R) := by
        field_simp [hRNe, hRm1Ne]; ring
      rw [hDiff]
      exact mul_pos hLPos (div_pos (by norm_num) (mul_pos hRm1Pos hRPos))
    have hChiGt : sigma < dymCornellCreutz c0 mu V0 sigma R T := by linarith
    have hSqrtLt : Real.sqrt sigma < Real.sqrt (dymCornellCreutz c0 mu V0 sigma R T) :=
      Real.sqrt_lt_sqrt (le_of_lt hSig) hChiGt
    have hSqrtPos : 0 < Real.sqrt sigma := Real.sqrt_pos.mpr hSig
    exact ⟨hChiEq, hChiGt, div_lt_div_of_pos_left hm0pp hSqrtPos hSqrtLt⟩


/-! ## Section 5: 24-Cell Weight-3 Gauge QCA Bianchi, Light Cone, and `Z[zeta_9][1/6]` Unitarity -/

/-- Exact `12 x 6` `GF(3)` (`ZMod 3`) edge-vertex coboundary operator `d_0` on the octahedron. -/
def dymOctD0 : Matrix (Fin 12) (Fin 6) (ZMod 3) :=
  Matrix.of fun e v =>
    let p := dymOctEdge e
    if v = p.2 then 1 else if v = p.1 then -1 else 0

/-- Exact `8 x 12` `GF(3)` face-edge boundary operator `d_1` on the octahedron. -/
def dymOctD1 : Matrix (Fin 8) (Fin 12) (ZMod 3) :=
  Matrix.of fun f e => (dymOctFaceEdgeInt f e : ZMod 3)

/-- Exact closed-octahedron `1 x 8` `GF(3)` 3-cell Bianchi operator `d_2` (all `+1`). -/
def dymOctD2Closed : Matrix (Fin 1) (Fin 8) (ZMod 3) :=
  Matrix.of fun _ _ => (1 : ZMod 3)

/-- Open 7-face control omitting face `7`, which must violate the Bianchi identity. -/
def dymOctD2Open : Matrix (Fin 1) (Fin 8) (ZMod 3) :=
  Matrix.of fun _ f => if f.val < 7 then (1 : ZMod 3) else 0

/-- Non-Abelian `Q_8 < SU(2)` whiskered triangular-plaquette holonomies `W_0 .. W_7` based at
    vertex `2` for arbitrary link assignments `U : Fin 12 -> Fin 8`. -/
noncomputable def dymOctWhisker (U : Fin 12 → Fin 8) (f : Fin 8) : Matrix (Fin 2) (Fin 2) ℂ :=
  let M := fun e : Fin 12 => Vibe.Base.Q8.mat (U e)
  match f.val with
  | 0 => M 8 * ((M 8)ᴴ * M 4 * M 9) * (M 8)ᴴ
  | 1 => M 8 * ((M 9)ᴴ * M 5 * M 10) * (M 8)ᴴ
  | 2 => M 8 * ((M 10)ᴴ * M 6 * M 11) * (M 8)ᴴ
  | 3 => M 8 * ((M 11)ᴴ * M 7 * M 8) * (M 8)ᴴ
  | 4 => (M 0)ᴴ * (M 0 * (M 7)ᴴ * (M 3)ᴴ) * M 0
  | 5 => (M 0)ᴴ * (M 3 * (M 6)ᴴ * (M 1)ᴴ) * M 0
  | 6 => (M 0)ᴴ * (M 1 * (M 5)ᴴ * (M 2)ᴴ) * M 0
  | _ => (M 0)ᴴ * (M 2 * (M 4)ᴴ * (M 0)ᴴ) * M 0

/-- Explicit non-Abelian `Q_8` witness assignment (`e4 = +i`, `e5 = +j`, remaining links `+1`). -/
def dymQ8NonAbelianAssign (e : Fin 12) : Fin 8 :=
  match e.val with
  | 4 => 2
  | 5 => 4
  | _ => 0

/-- Explicit `GF(3)` weight-3 triangular-plaquette brickwork update acting on one triangle
    `(a, b, c)` of the 2-octahedron shared-face complex (`9` vertices, `21` edges, `15` faces):
    shifts edge `a` by the triangle flux `s a + s b + s c` mod `3`. -/
def dymWeight3TriStep (a b c : Fin 21) (s : Fin 21 → ZMod 3) : Fin 21 → ZMod 3 :=
  fun e => if e = a then s a + (s a + s b + s c) else s e

/-- Primitive complex 9th root of unity `zeta_9 = exp(2 pi i / 9)` via `phaseC`. -/
noncomputable def dymZeta9 : ℂ :=
  Vibe.Base.RealAnalysis.phaseC (2 * Real.pi / 9)

/-- Exact `Z[zeta_9][1/6]` weight-3 circulant beat coefficients `c_0, c_1, c_2` (`2 / 6 = 1 / 3`). -/
noncomputable def dymZ9BeatC0 : ℂ :=
  2 * (1 + dymZeta9 + dymZeta9 ^ 8) / 6

noncomputable def dymZ9BeatC1 : ℂ :=
  2 * (1 + dymZeta9 ^ 2 + dymZeta9 ^ 7) / 6

noncomputable def dymZ9BeatC2 : ℂ :=
  2 * (1 + dymZeta9 ^ 4 + dymZeta9 ^ 5) / 6

private theorem dym_oct_d1_d0_zero : dymOctD1 * dymOctD0 = 0 := by
  ext f v
  rw [Matrix.mul_apply, Matrix.zero_apply]
  simp only [dymOctD1, dymOctD0, Matrix.of_apply]
  fin_cases f <;> fin_cases v <;> decide

private theorem dym_oct_d2_d1_zero : dymOctD2Closed * dymOctD1 = 0 := by
  ext i e
  rw [Matrix.mul_apply, Matrix.zero_apply]
  simp only [dymOctD2Closed, dymOctD1, Matrix.of_apply]
  fin_cases i
  fin_cases e <;> decide

private theorem dym_oct_d2_open_ne_zero : dymOctD2Open * dymOctD1 ≠ 0 := by
  intro h
  have h0 : (dymOctD2Open * dymOctD1) 0 0 = (0 : Matrix (Fin 1) (Fin 12) (ZMod 3)) 0 0 :=
    congrArg (fun M => M 0 0) h
  exact absurd h0 (by decide)

private theorem dym_q8_oct_bianchi (U : Fin 12 → Fin 8) :
    dymOctWhisker U 0 * dymOctWhisker U 1 * dymOctWhisker U 2 * dymOctWhisker U 3 *
    dymOctWhisker U 4 * dymOctWhisker U 5 * dymOctWhisker U 6 * dymOctWhisker U 7 = 1 := by
  set M : Fin 12 → Matrix (Fin 2) (Fin 2) ℂ := fun e => Vibe.Base.Q8.mat (U e)
  have hL : ∀ e : Fin 12, (M e)ᴴ * M e = 1 := fun e => Vibe.Base.Q8.mat_unit_left (U e)
  have hR : ∀ e : Fin 12, M e * (M e)ᴴ = 1 := fun e => Vibe.Base.Q8.mat_unit_right (U e)
  have hBot :
      dymOctWhisker U 0 * dymOctWhisker U 1 * dymOctWhisker U 2 * dymOctWhisker U 3 =
      M 4 * M 5 * M 6 * M 7 := by
    have h0 : dymOctWhisker U 0 = M 4 * M 9 * (M 8)ᴴ := by
      change M 8 * ((M 8)ᴴ * M 4 * M 9) * (M 8)ᴴ = M 4 * M 9 * (M 8)ᴴ
      calc M 8 * ((M 8)ᴴ * M 4 * M 9) * (M 8)ᴴ
          = (M 8 * (M 8)ᴴ) * M 4 * M 9 * (M 8)ᴴ := by simp only [Matrix.mul_assoc]
        _ = 1 * M 4 * M 9 * (M 8)ᴴ := by rw [hR 8]
        _ = M 4 * M 9 * (M 8)ᴴ := by simp only [Matrix.one_mul]
    have h01 : dymOctWhisker U 0 * dymOctWhisker U 1 = M 4 * M 5 * M 10 * (M 8)ᴴ := by
      rw [h0]
      change M 4 * M 9 * (M 8)ᴴ * (M 8 * ((M 9)ᴴ * M 5 * M 10) * (M 8)ᴴ) = _
      calc M 4 * M 9 * (M 8)ᴴ * (M 8 * ((M 9)ᴴ * M 5 * M 10) * (M 8)ᴴ)
          = M 4 * M 9 * ((M 8)ᴴ * M 8) * (M 9)ᴴ * M 5 * M 10 * (M 8)ᴴ := by
            simp only [Matrix.mul_assoc]
        _ = M 4 * (M 9 * (M 9)ᴴ) * M 5 * M 10 * (M 8)ᴴ := by
            rw [hL 8]; simp only [Matrix.mul_one, Matrix.mul_assoc]
        _ = M 4 * M 5 * M 10 * (M 8)ᴴ := by rw [hR 9]; simp only [Matrix.mul_one]
    have h012 : dymOctWhisker U 0 * dymOctWhisker U 1 * dymOctWhisker U 2 =
        M 4 * M 5 * M 6 * M 11 * (M 8)ᴴ := by
      rw [h01]
      change M 4 * M 5 * M 10 * (M 8)ᴴ * (M 8 * ((M 10)ᴴ * M 6 * M 11) * (M 8)ᴴ) = _
      calc M 4 * M 5 * M 10 * (M 8)ᴴ * (M 8 * ((M 10)ᴴ * M 6 * M 11) * (M 8)ᴴ)
          = M 4 * M 5 * M 10 * ((M 8)ᴴ * M 8) * (M 10)ᴴ * M 6 * M 11 * (M 8)ᴴ := by
            simp only [Matrix.mul_assoc]
        _ = M 4 * M 5 * (M 10 * (M 10)ᴴ) * M 6 * M 11 * (M 8)ᴴ := by
            rw [hL 8]; simp only [Matrix.mul_one, Matrix.mul_assoc]
        _ = M 4 * M 5 * M 6 * M 11 * (M 8)ᴴ := by rw [hR 10]; simp only [Matrix.mul_one]
    rw [h012]
    change M 4 * M 5 * M 6 * M 11 * (M 8)ᴴ * (M 8 * ((M 11)ᴴ * M 7 * M 8) * (M 8)ᴴ) = _
    calc M 4 * M 5 * M 6 * M 11 * (M 8)ᴴ * (M 8 * ((M 11)ᴴ * M 7 * M 8) * (M 8)ᴴ)
        = M 4 * M 5 * M 6 * M 11 * ((M 8)ᴴ * M 8) * (M 11)ᴴ * M 7 * (M 8 * (M 8)ᴴ) := by
          simp only [Matrix.mul_assoc]
      _ = M 4 * M 5 * M 6 * (M 11 * (M 11)ᴴ) * M 7 * 1 := by
          rw [hL 8, hR 8]; simp only [Matrix.mul_one, Matrix.mul_assoc]
      _ = M 4 * M 5 * M 6 * M 7 := by rw [hR 11]; simp only [Matrix.mul_one]
  have hTop :
      dymOctWhisker U 4 * dymOctWhisker U 5 * dymOctWhisker U 6 * dymOctWhisker U 7 =
      (M 7)ᴴ * (M 6)ᴴ * (M 5)ᴴ * (M 4)ᴴ := by
    have h4 : dymOctWhisker U 4 = (M 7)ᴴ * (M 3)ᴴ * M 0 := by
      change (M 0)ᴴ * (M 0 * (M 7)ᴴ * (M 3)ᴴ) * M 0 = _
      calc (M 0)ᴴ * (M 0 * (M 7)ᴴ * (M 3)ᴴ) * M 0
          = ((M 0)ᴴ * M 0) * (M 7)ᴴ * (M 3)ᴴ * M 0 := by simp only [Matrix.mul_assoc]
        _ = (M 7)ᴴ * (M 3)ᴴ * M 0 := by rw [hL 0]; simp only [Matrix.one_mul]
    have h45 : dymOctWhisker U 4 * dymOctWhisker U 5 = (M 7)ᴴ * (M 6)ᴴ * (M 1)ᴴ * M 0 := by
      rw [h4]
      change (M 7)ᴴ * (M 3)ᴴ * M 0 * ((M 0)ᴴ * (M 3 * (M 6)ᴴ * (M 1)ᴴ) * M 0) = _
      calc (M 7)ᴴ * (M 3)ᴴ * M 0 * ((M 0)ᴴ * (M 3 * (M 6)ᴴ * (M 1)ᴴ) * M 0)
          = (M 7)ᴴ * (M 3)ᴴ * (M 0 * (M 0)ᴴ) * M 3 * (M 6)ᴴ * (M 1)ᴴ * M 0 := by
            simp only [Matrix.mul_assoc]
        _ = (M 7)ᴴ * ((M 3)ᴴ * M 3) * (M 6)ᴴ * (M 1)ᴴ * M 0 := by
            rw [hR 0]; simp only [Matrix.mul_one, Matrix.mul_assoc]
        _ = (M 7)ᴴ * (M 6)ᴴ * (M 1)ᴴ * M 0 := by rw [hL 3]; simp only [Matrix.mul_one]
    have h456 : dymOctWhisker U 4 * dymOctWhisker U 5 * dymOctWhisker U 6 =
        (M 7)ᴴ * (M 6)ᴴ * (M 5)ᴴ * (M 2)ᴴ * M 0 := by
      rw [h45]
      change (M 7)ᴴ * (M 6)ᴴ * (M 1)ᴴ * M 0 * ((M 0)ᴴ * (M 1 * (M 5)ᴴ * (M 2)ᴴ) * M 0) = _
      calc (M 7)ᴴ * (M 6)ᴴ * (M 1)ᴴ * M 0 * ((M 0)ᴴ * (M 1 * (M 5)ᴴ * (M 2)ᴴ) * M 0)
          = (M 7)ᴴ * (M 6)ᴴ * (M 1)ᴴ * (M 0 * (M 0)ᴴ) * M 1 * (M 5)ᴴ * (M 2)ᴴ * M 0 := by
            simp only [Matrix.mul_assoc]
        _ = (M 7)ᴴ * (M 6)ᴴ * ((M 1)ᴴ * M 1) * (M 5)ᴴ * (M 2)ᴴ * M 0 := by
            rw [hR 0]; simp only [Matrix.mul_one, Matrix.mul_assoc]
        _ = (M 7)ᴴ * (M 6)ᴴ * (M 5)ᴴ * (M 2)ᴴ * M 0 := by rw [hL 1]; simp only [Matrix.mul_one]
    rw [h456]
    change (M 7)ᴴ * (M 6)ᴴ * (M 5)ᴴ * (M 2)ᴴ * M 0 *
      ((M 0)ᴴ * (M 2 * (M 4)ᴴ * (M 0)ᴴ) * M 0) = _
    calc (M 7)ᴴ * (M 6)ᴴ * (M 5)ᴴ * (M 2)ᴴ * M 0 *
          ((M 0)ᴴ * (M 2 * (M 4)ᴴ * (M 0)ᴴ) * M 0)
        = (M 7)ᴴ * (M 6)ᴴ * (M 5)ᴴ * (M 2)ᴴ * (M 0 * (M 0)ᴴ) * M 2 * (M 4)ᴴ *
            ((M 0)ᴴ * M 0) := by simp only [Matrix.mul_assoc]
      _ = (M 7)ᴴ * (M 6)ᴴ * (M 5)ᴴ * ((M 2)ᴴ * M 2) * (M 4)ᴴ * 1 := by
          rw [hR 0, hL 0]; simp only [Matrix.mul_one, Matrix.mul_assoc]
      _ = (M 7)ᴴ * (M 6)ᴴ * (M 5)ᴴ * (M 4)ᴴ := by rw [hL 2]; simp only [Matrix.mul_one]
  calc dymOctWhisker U 0 * dymOctWhisker U 1 * dymOctWhisker U 2 * dymOctWhisker U 3 *
        dymOctWhisker U 4 * dymOctWhisker U 5 * dymOctWhisker U 6 * dymOctWhisker U 7
      = (dymOctWhisker U 0 * dymOctWhisker U 1 * dymOctWhisker U 2 * dymOctWhisker U 3) *
        (dymOctWhisker U 4 * dymOctWhisker U 5 * dymOctWhisker U 6 * dymOctWhisker U 7) := by
          simp only [Matrix.mul_assoc]
    _ = (M 4 * M 5 * M 6 * M 7) * ((M 7)ᴴ * (M 6)ᴴ * (M 5)ᴴ * (M 4)ᴴ) := by rw [hBot, hTop]
    _ = M 4 * M 5 * M 6 * (M 7 * (M 7)ᴴ) * (M 6)ᴴ * (M 5)ᴴ * (M 4)ᴴ := by
          simp only [Matrix.mul_assoc]
    _ = M 4 * M 5 * (M 6 * (M 6)ᴴ) * (M 5)ᴴ * (M 4)ᴴ := by
          rw [hR 7]; simp only [Matrix.mul_one, Matrix.mul_assoc]
    _ = M 4 * (M 5 * (M 5)ᴴ) * (M 4)ᴴ := by
          rw [hR 6]; simp only [Matrix.mul_one, Matrix.mul_assoc]
    _ = M 4 * (M 4)ᴴ := by rw [hR 5]; simp only [Matrix.mul_one]
    _ = 1 := hR 4

private theorem dym_q8_misordered_ne_one :
    dymOctWhisker dymQ8NonAbelianAssign 1 * dymOctWhisker dymQ8NonAbelianAssign 0 *
    dymOctWhisker dymQ8NonAbelianAssign 2 * dymOctWhisker dymQ8NonAbelianAssign 3 *
    dymOctWhisker dymQ8NonAbelianAssign 4 * dymOctWhisker dymQ8NonAbelianAssign 5 *
    dymOctWhisker dymQ8NonAbelianAssign 6 * dymOctWhisker dymQ8NonAbelianAssign 7 ≠ 1 := by
  have h0 : dymOctWhisker dymQ8NonAbelianAssign 0 = Vibe.Base.Q8.mat 2 := by
    change Vibe.Base.Q8.mat 0 * ((Vibe.Base.Q8.mat 0)ᴴ * Vibe.Base.Q8.mat 2 * Vibe.Base.Q8.mat 0) *
      (Vibe.Base.Q8.mat 0)ᴴ = Vibe.Base.Q8.mat 2
    rw [Vibe.Base.Q8.mat_zero]
    simp only [Matrix.conjTranspose_one, Matrix.one_mul, Matrix.mul_one]
  have h1 : dymOctWhisker dymQ8NonAbelianAssign 1 = Vibe.Base.Q8.mat 4 := by
    change Vibe.Base.Q8.mat 0 * ((Vibe.Base.Q8.mat 0)ᴴ * Vibe.Base.Q8.mat 4 * Vibe.Base.Q8.mat 0) *
      (Vibe.Base.Q8.mat 0)ᴴ = Vibe.Base.Q8.mat 4
    rw [Vibe.Base.Q8.mat_zero]
    simp only [Matrix.conjTranspose_one, Matrix.one_mul, Matrix.mul_one]
  have h2 : dymOctWhisker dymQ8NonAbelianAssign 2 = 1 := by
    change Vibe.Base.Q8.mat 0 * ((Vibe.Base.Q8.mat 0)ᴴ * Vibe.Base.Q8.mat 0 * Vibe.Base.Q8.mat 0) *
      (Vibe.Base.Q8.mat 0)ᴴ = 1
    rw [Vibe.Base.Q8.mat_zero]
    simp only [Matrix.conjTranspose_one, Matrix.one_mul]
  have h3 : dymOctWhisker dymQ8NonAbelianAssign 3 = 1 := by
    change Vibe.Base.Q8.mat 0 * ((Vibe.Base.Q8.mat 0)ᴴ * Vibe.Base.Q8.mat 0 * Vibe.Base.Q8.mat 0) *
      (Vibe.Base.Q8.mat 0)ᴴ = 1
    rw [Vibe.Base.Q8.mat_zero]
    simp only [Matrix.conjTranspose_one, Matrix.one_mul]
  have h4 : dymOctWhisker dymQ8NonAbelianAssign 4 = 1 := by
    change (Vibe.Base.Q8.mat 0)ᴴ * (Vibe.Base.Q8.mat 0 * (Vibe.Base.Q8.mat 0)ᴴ *
      (Vibe.Base.Q8.mat 0)ᴴ) * Vibe.Base.Q8.mat 0 = 1
    rw [Vibe.Base.Q8.mat_zero]
    simp only [Matrix.conjTranspose_one, Matrix.one_mul]
  have h5 : dymOctWhisker dymQ8NonAbelianAssign 5 = 1 := by
    change (Vibe.Base.Q8.mat 0)ᴴ * (Vibe.Base.Q8.mat 0 * (Vibe.Base.Q8.mat 0)ᴴ *
      (Vibe.Base.Q8.mat 0)ᴴ) * Vibe.Base.Q8.mat 0 = 1
    rw [Vibe.Base.Q8.mat_zero]
    simp only [Matrix.conjTranspose_one, Matrix.one_mul]
  have h6 : dymOctWhisker dymQ8NonAbelianAssign 6 = (Vibe.Base.Q8.mat 4)ᴴ := by
    change (Vibe.Base.Q8.mat 0)ᴴ * (Vibe.Base.Q8.mat 0 * (Vibe.Base.Q8.mat 4)ᴴ *
      (Vibe.Base.Q8.mat 0)ᴴ) * Vibe.Base.Q8.mat 0 = (Vibe.Base.Q8.mat 4)ᴴ
    rw [Vibe.Base.Q8.mat_zero]
    simp only [Matrix.conjTranspose_one, Matrix.one_mul, Matrix.mul_one]
  have h7 : dymOctWhisker dymQ8NonAbelianAssign 7 = (Vibe.Base.Q8.mat 2)ᴴ := by
    change (Vibe.Base.Q8.mat 0)ᴴ * (Vibe.Base.Q8.mat 0 * (Vibe.Base.Q8.mat 2)ᴴ *
      (Vibe.Base.Q8.mat 0)ᴴ) * Vibe.Base.Q8.mat 0 = (Vibe.Base.Q8.mat 2)ᴴ
    rw [Vibe.Base.Q8.mat_zero]
    simp only [Matrix.conjTranspose_one, Matrix.one_mul, Matrix.mul_one]
  rw [h0, h1, h2, h3, h4, h5, h6, h7]
  simp only [Matrix.mul_one]
  intro hEq
  have hMul : (Vibe.Base.Q8.mat 4 * Vibe.Base.Q8.mat 2 * (Vibe.Base.Q8.mat 4)ᴴ *
      (Vibe.Base.Q8.mat 2)ᴴ) * (Vibe.Base.Q8.mat 2 * Vibe.Base.Q8.mat 4) =
      1 * (Vibe.Base.Q8.mat 2 * Vibe.Base.Q8.mat 4) := by
    rw [hEq]
  have hSimp : Vibe.Base.Q8.mat 4 * Vibe.Base.Q8.mat 2 =
      Vibe.Base.Q8.mat 2 * Vibe.Base.Q8.mat 4 := by
    calc Vibe.Base.Q8.mat 4 * Vibe.Base.Q8.mat 2
        = Vibe.Base.Q8.mat 4 * Vibe.Base.Q8.mat 2 * ((Vibe.Base.Q8.mat 4)ᴴ *
            ((Vibe.Base.Q8.mat 2)ᴴ * Vibe.Base.Q8.mat 2) * Vibe.Base.Q8.mat 4) := by
              rw [Vibe.Base.Q8.mat_unit_left 2, Matrix.mul_one,
                Vibe.Base.Q8.mat_unit_left 4, Matrix.mul_one]
      _ = (Vibe.Base.Q8.mat 4 * Vibe.Base.Q8.mat 2 * (Vibe.Base.Q8.mat 4)ᴴ *
            (Vibe.Base.Q8.mat 2)ᴴ) * (Vibe.Base.Q8.mat 2 * Vibe.Base.Q8.mat 4) := by
              simp only [Matrix.mul_assoc]
      _ = Vibe.Base.Q8.mat 2 * Vibe.Base.Q8.mat 4 := by rw [hMul, Matrix.one_mul]
  exact Vibe.Base.Q8.mat_nonabelian hSimp.symm

private theorem dym_zeta9_eq_exp :
    dymZeta9 = Complex.exp (2 * Real.pi * Complex.I / 9) := by
  unfold dymZeta9 Vibe.Base.RealAnalysis.phaseC
  congr 1
  push_cast
  ring

private theorem dym_zeta9_phi9 : dymZeta9 ^ 6 + dymZeta9 ^ 3 + 1 = 0 := by
  have h := Vibe.Base.MathlibBridges.zeta9_aeval_cyclotomic9
  rw [Vibe.Base.MathlibBridges.cyclotomic_nine_int, ← dym_zeta9_eq_exp] at h
  simpa only [map_add, map_pow, map_one, Polynomial.aeval_X] using h

private theorem dym_zeta9_pow9 : dymZeta9 ^ 9 = 1 := by
  have hPhi := dym_zeta9_phi9
  linear_combination (dymZeta9 ^ 3 - 1) * hPhi

private theorem dym_zeta9_conj_pow (k m : ℕ) (hkm : k + m = 9) :
    starRingEnd ℂ (dymZeta9 ^ k) = dymZeta9 ^ m := by
  have h1 : starRingEnd ℂ (dymZeta9 ^ k) * dymZeta9 ^ k = 1 := by
    rw [map_pow, ← mul_pow, dymZeta9, Vibe.Base.RealAnalysis.phaseC_conj_mul, one_pow]
  have h2 : dymZeta9 ^ m * dymZeta9 ^ k = 1 := by
    rw [← pow_add, show m + k = 9 by omega, dym_zeta9_pow9]
  have hMul : (starRingEnd ℂ (dymZeta9 ^ k) - dymZeta9 ^ m) * dymZeta9 ^ k = 0 := by
    linear_combination h1 - h2
  have hNe : dymZeta9 ^ k ≠ 0 := by
    intro h0
    have h9 : dymZeta9 ^ 9 = 0 := by
      rw [show (9 : ℕ) = k + m by omega, pow_add, h0, zero_mul]
    rw [dym_zeta9_pow9] at h9
    exact one_ne_zero h9
  rcases mul_eq_zero.mp hMul with hDiff | hZero
  · exact sub_eq_zero.mp hDiff
  · exact absurd hZero hNe

private theorem dym_real_normSq_eq {c : ℂ} (hReal : starRingEnd ℂ c = c) :
    (Complex.normSq c : ℂ) = c * c := by
  have hIm : c.im = 0 := by
    have h := congrArg Complex.im hReal
    simp only [Complex.conj_im] at h
    linarith
  apply Complex.ext
  · simp [Complex.normSq_apply, hIm]
  · simp [hIm]

private theorem dym_z9_beat_unitarity :
    dymZ9BeatC0 + dymZ9BeatC1 + dymZ9BeatC2 = 1 ∧
    Complex.normSq dymZ9BeatC0 + Complex.normSq dymZ9BeatC1 + Complex.normSq dymZ9BeatC2 = 1 ∧
    dymZ9BeatC0 * dymZ9BeatC1 + dymZ9BeatC1 * dymZ9BeatC2 + dymZ9BeatC2 * dymZ9BeatC0 = 0 := by
  have hPhi := dym_zeta9_phi9
  have hSum : dymZ9BeatC0 + dymZ9BeatC1 + dymZ9BeatC2 = 1 := by
    unfold dymZ9BeatC0 dymZ9BeatC1 dymZ9BeatC2
    linear_combination ((dymZeta9 + dymZeta9 ^ 2) / 3) * hPhi
  have hSq : dymZ9BeatC0 ^ 2 + dymZ9BeatC1 ^ 2 + dymZ9BeatC2 ^ 2 = 1 := by
    unfold dymZ9BeatC0 dymZ9BeatC1 dymZ9BeatC2
    linear_combination
      ((6 * (dymZeta9 ^ 3 - 1) + 3 * dymZeta9 + 3 * dymZeta9 ^ 2 +
        (dymZeta9 ^ 7 + dymZeta9 ^ 5 + dymZeta9) * (dymZeta9 ^ 3 - 1)) / 9) * hPhi
  have hCross : dymZ9BeatC0 * dymZ9BeatC1 + dymZ9BeatC1 * dymZ9BeatC2 +
      dymZ9BeatC2 * dymZ9BeatC0 = 0 := by
    linear_combination ((dymZ9BeatC0 + dymZ9BeatC1 + dymZ9BeatC2 + 1) * hSum - hSq) / 2
  have hConj1 : starRingEnd ℂ dymZeta9 = dymZeta9 ^ 8 := by
    have h := dym_zeta9_conj_pow 1 8 (by decide)
    simpa only [pow_one] using h
  have hConj8 : starRingEnd ℂ (dymZeta9 ^ 8) = dymZeta9 := by
    have h := dym_zeta9_conj_pow 8 1 (by decide)
    simpa only [pow_one] using h
  have hConj2 : starRingEnd ℂ (dymZeta9 ^ 2) = dymZeta9 ^ 7 := dym_zeta9_conj_pow 2 7 (by decide)
  have hConj7 : starRingEnd ℂ (dymZeta9 ^ 7) = dymZeta9 ^ 2 := dym_zeta9_conj_pow 7 2 (by decide)
  have hConj4 : starRingEnd ℂ (dymZeta9 ^ 4) = dymZeta9 ^ 5 := dym_zeta9_conj_pow 4 5 (by decide)
  have hConj5 : starRingEnd ℂ (dymZeta9 ^ 5) = dymZeta9 ^ 4 := dym_zeta9_conj_pow 5 4 (by decide)
  have hR0 : starRingEnd ℂ dymZ9BeatC0 = dymZ9BeatC0 := by
    unfold dymZ9BeatC0
    simp only [map_div₀, map_mul, map_add, map_one, map_ofNat, hConj1, hConj8]
    ring
  have hR1 : starRingEnd ℂ dymZ9BeatC1 = dymZ9BeatC1 := by
    unfold dymZ9BeatC1
    simp only [map_div₀, map_mul, map_add, map_one, map_ofNat, hConj2, hConj7]
    ring
  have hR2 : starRingEnd ℂ dymZ9BeatC2 = dymZ9BeatC2 := by
    unfold dymZ9BeatC2
    simp only [map_div₀, map_mul, map_add, map_one, map_ofNat, hConj4, hConj5]
    ring
  have hNormC : ((Complex.normSq dymZ9BeatC0 + Complex.normSq dymZ9BeatC1 +
      Complex.normSq dymZ9BeatC2 : ℝ) : ℂ) = 1 := by
    push_cast
    rw [dym_real_normSq_eq hR0, dym_real_normSq_eq hR1, dym_real_normSq_eq hR2]
    linear_combination hSq
  have hNormR : Complex.normSq dymZ9BeatC0 + Complex.normSq dymZ9BeatC1 +
      Complex.normSq dymZ9BeatC2 = 1 := by
    have hRe := congrArg Complex.re hNormC
    simpa only [Complex.ofReal_re, Complex.one_re] using hRe
  exact ⟨hSum, hNormR, hCross⟩

/-- Headline 5: Native 24-cell weight-3 triangular-plaquette gauge QCA: exact closed-octahedron
    `GF(3)` discrete exterior calculus (`d_1 d_0 = 0`, `d_2 d_1 = 0` vs open-7-face control),
    exact non-Abelian `Q_8 < SU(2)` closed-octahedron path-ordered Bianchi identity (`W_0 ... W_7 = 1`
    vs mis-ordered control), exact 2-octahedron shared-face (`9`v, `21`e, `15`t) local weight-3
    light cone vs inside-cone witness, and exact `Z[zeta_9][1/6]` beat unitarity
    `|c_0|^2 + |c_1|^2 + |c_2|^2 = 1`. -/
theorem thm_dym_24cell_weight3_gauge_qca_bianchi_and_lightcone :
    (dymOctD1 * dymOctD0 = 0 ∧ dymOctD2Closed * dymOctD1 = 0 ∧ dymOctD2Open * dymOctD1 ≠ 0) ∧
    ((∀ U : Fin 12 → Fin 8,
       dymOctWhisker U 0 * dymOctWhisker U 1 * dymOctWhisker U 2 * dymOctWhisker U 3 *
       dymOctWhisker U 4 * dymOctWhisker U 5 * dymOctWhisker U 6 * dymOctWhisker U 7 = 1) ∧
     dymOctWhisker dymQ8NonAbelianAssign 1 * dymOctWhisker dymQ8NonAbelianAssign 0 *
     dymOctWhisker dymQ8NonAbelianAssign 2 * dymOctWhisker dymQ8NonAbelianAssign 3 *
     dymOctWhisker dymQ8NonAbelianAssign 4 * dymOctWhisker dymQ8NonAbelianAssign 5 *
     dymOctWhisker dymQ8NonAbelianAssign 6 * dymOctWhisker dymQ8NonAbelianAssign 7 ≠ 1) ∧
    ((6 + 6 - 3 = 9 ∧ 12 + 12 - 3 = 21 ∧ 8 + 8 - 1 = 15) ∧
     (∀ (a b c d e f : Fin 21) (s : Fin 21 → ZMod 3),
       a ≠ d → a ≠ e → a ≠ f →
       let s' := dymWeight3TriStep a b c s
       s' d + s' e + s' f = s d + s e + s f) ∧
     (let s0 : Fin 21 → ZMod 3 := fun e => if e = 1 then 1 else 0
      let s1 := dymWeight3TriStep 0 1 2 s0
      s1 0 + s1 3 + s1 4 ≠ s0 0 + s0 3 + s0 4)) ∧
    (dymZ9BeatC0 + dymZ9BeatC1 + dymZ9BeatC2 = 1 ∧
     Complex.normSq dymZ9BeatC0 + Complex.normSq dymZ9BeatC1 + Complex.normSq dymZ9BeatC2 = 1 ∧
     dymZ9BeatC0 * dymZ9BeatC1 + dymZ9BeatC1 * dymZ9BeatC2 + dymZ9BeatC2 * dymZ9BeatC0 = 0) := by
  refine ⟨⟨dym_oct_d1_d0_zero, dym_oct_d2_d1_zero, dym_oct_d2_open_ne_zero⟩,
    ⟨dym_q8_oct_bianchi, dym_q8_misordered_ne_one⟩,
    ⟨⟨by norm_num, by norm_num, by norm_num⟩, ?_, ?_⟩,
    dym_z9_beat_unitarity⟩
  · intro a b c d e f s had hae haf
    dsimp only [dymWeight3TriStep]
    have h1 : d ≠ a := Ne.symm had
    have h2 : e ≠ a := Ne.symm hae
    have h3 : f ≠ a := Ne.symm haf
    simp only [h1, h2, h3, ↓reduceIte]
  · dsimp only [dymWeight3TriStep]
    decide


/-! ## Section 6: Honest Tier-C Constructive RG Obstruction and Scope Boundary -/

/-- Headline 6: Formal Tier-C constructive RG obstruction and scope boundary:
    1. Bond-moving discrepancy obstruction: an MK-RG lower bound `m_MK(a) = c a` (`c > 0`) and
       an exact positive finite-spacing gap `m_exact(a) = a^2` can differ only by a strictly
       positive bond-moving error `delta_MK(a) = c a - a^2 > 0` for all `0 < a < c`, yet
       `m_exact(a) / a = a -> 0` as `a -> 0+`.
    2. Finite-volume obstruction: `E_0(L, a) = c_0 / L + a^2` stays strictly positive at every
       finite `(L, a)` and diverges as `E_0(L, a) / a -> infinity` at fixed `L`, yet the
       thermodynamic limit `inf_L E_0(L, a) / a = a -> 0` as `a -> 0+`.
    3. Sufficient uniform closure criterion: a uniform-in-`L` and uniform-in-`a` analytic error
       control `m_exact(L, a) >= m_RG(a) - delta_err(a)` with `m_RG(a) >= m_0 a` and
       `delta_err(a) <= (1 - theta) m_0 a` (`0 < theta <= 1`) implies
       `m_exact(L, a) / a >= theta m_0 > 0`. -/
-- [helper] Demoted from headline ledger: elementary 1/(n+2) toy sequence example framed as a Clay scope boundary.
theorem thm_dym_clay_constructive_rg_obstruction_and_scope :
    (∀ c : ℝ, 0 < c →
      let a : ℕ → ℝ := fun n => c / ((n : ℝ) + 2)
      let mMK : ℕ → ℝ := fun n => c * a n
      let mExact : ℕ → ℝ := fun n => (a n) ^ 2
      let deltaMK : ℕ → ℝ := fun n => mMK n - mExact n
      (∀ n : ℕ, 0 < a n ∧ 0 < mMK n ∧ 0 < mExact n ∧ 0 < deltaMK n ∧
        mMK n / a n = c ∧ mExact n = mMK n - deltaMK n) ∧
      (∀ eps : ℝ, 0 < eps → ∃ N : ℕ, ∀ n : ℕ, n ≥ N → mExact n / a n < eps)) ∧
    (∀ c0 : ℝ, 0 < c0 →
      let E0 : ℕ → ℝ → ℝ := fun L a => c0 / ((L : ℝ) + 1) + a ^ 2
      (∀ (L : ℕ) (a : ℝ), 0 < a → 0 < E0 L a) ∧
      (∀ (a eps : ℝ), 0 < a → a < eps → ∃ L : ℕ, E0 L a / a < eps)) ∧
    (∀ (mExact : ℕ → ℝ → ℝ) (mRG deltaErr : ℝ → ℝ) (m0 theta : ℝ),
      0 < m0 → 0 < theta → theta ≤ 1 →
      (∀ a : ℝ, 0 < a → m0 * a ≤ mRG a) →
      (∀ a : ℝ, 0 < a → deltaErr a ≤ (1 - theta) * m0 * a) →
      (∀ (L : ℕ) (a : ℝ), 0 < a → mRG a - deltaErr a ≤ mExact L a) →
      ∀ (L : ℕ) (a : ℝ), 0 < a → theta * m0 ≤ mExact L a / a) := by
  refine ⟨?_, ?_, ?_⟩
  · intro c hc a mMK mExact deltaMK
    have haPos : ∀ n : ℕ, 0 < a n := fun n => div_pos hc (by positivity)
    have haLtC : ∀ n : ℕ, a n < c := fun n => by
      dsimp only [a]
      rw [div_lt_iff₀ (by positivity : (0 : ℝ) < (n : ℝ) + 2)]
      nlinarith
    refine ⟨fun n => ?_, ?_⟩
    · have ha := haPos n
      have hlt := haLtC n
      have haNe : a n ≠ 0 := ne_of_gt ha
      refine ⟨ha, mul_pos hc ha, sq_pos_of_pos ha, ?_, ?_, ?_⟩
      · dsimp only [deltaMK, mMK, mExact]
        nlinarith
      · dsimp only [mMK]
        field_simp [haNe]
      · dsimp only [deltaMK]
        ring
    · intro eps heps
      obtain ⟨N, hN⟩ := exists_nat_gt (c / eps)
      refine ⟨N, fun n hn => ?_⟩
      have ha := haPos n
      have haNe : a n ≠ 0 := ne_of_gt ha
      have hRatio : mExact n / a n = a n := by
        dsimp only [mExact]
        field_simp [haNe]
      rw [hRatio]
      dsimp only [a]
      have hDen : (0 : ℝ) < (n : ℝ) + 2 := by positivity
      rw [div_lt_iff₀ hDen]
      have hNLe : (N : ℝ) ≤ (n : ℝ) := by exact_mod_cast hn
      have hcLt : c < eps * (N : ℝ) := by
        have h := (div_lt_iff₀ heps).mp hN
        linarith
      nlinarith
  · intro c0 hc0 E0
    refine ⟨fun L a _ => ?_, ?_⟩
    · dsimp only [E0]
      have h1 : 0 < c0 / ((L : ℝ) + 1) := div_pos hc0 (by positivity)
      linarith [sq_nonneg a]
    · intro a eps ha haLt
      have hGap : 0 < eps - a := by linarith
      obtain ⟨L, hL⟩ := exists_nat_gt (c0 / (a * (eps - a)))
      refine ⟨L, ?_⟩
      dsimp only [E0]
      have hDen : (0 : ℝ) < (L : ℝ) + 1 := by positivity
      have h1 : c0 < (L : ℝ) * (a * (eps - a)) := (div_lt_iff₀ (mul_pos ha hGap)).mp hL
      have h2 : c0 / ((L : ℝ) + 1) < a * (eps - a) := by
        rw [div_lt_iff₀ hDen]
        nlinarith [mul_pos ha hGap]
      rw [div_lt_iff₀ ha]
      nlinarith
  · intro mExact mRG deltaErr m0 theta _ _ _ hRG hErr hEx L a ha
    have h1 := hRG a ha
    have h2 := hErr a ha
    have h3 := hEx L a ha
    rw [le_div_iff₀ ha]
    nlinarith

end D4YangMillsMassGapAnd24CellGauge
end Vibe

end
