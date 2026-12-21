module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Complex.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.Rat.Defs
public import Mathlib.LinearAlgebra.Matrix.Trace

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Isometric Hyperbolic Branching Gauge Transfer Thermodynamic D4 Spin(7) SMG and U(1)_Y Hypercharge Moments

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) Exact rooted `b`-ary tree recursive leaf integration under free boundary (`beta_horiz = 0`, `wLeaf = 1`)
    proving exact `b`-independence of root-to-layer marginal plaquette expectations for all `b >= 1`, depth `L`,
    and layer `k < L` (with concrete free-leaf and pinned-leaf `b`-dependent witnesses), paired with the
    Bethe-Peierls horosphere instability criterion `(z_h - 1) * u^2 > 1` separating `D_4` (`z_h = 24`) from
    `z_h = 4` (`1 / 23 < 1 / 3`, rational witness `u = 1 / 4`, strict `beta_horiz,c(D_4) < beta_horiz,c(z_h = 4)`
    under any strictly monotone plaquette map `u`) and the `z_h = 0` unbranched chain negative control;
(2) Complete characterization of the `24` minimal `D_4` roots `{+-e_i +- e_j : 0 <= i < j < 4}` (norm squared `2`,
    `q = 0` sum `24`, exact staggered Néel eigenvalue `-8` across all `6` coordinate pairs `i < j` with `8` aligned
    `+1` and `16` anti-aligned `-1` roots and exact AF-to-FM ratio `|-8| / 24 = 1 / 3`), paired with exact local
    `SU(2)_L` gauge covariance and invariance of both the quaternion/matrix Yukawa-Higgs link overlap
    `Re Tr(Phi_x^dag U_{xy} Phi_y) / 2 = <phi_x, u * phi_y>` and the elementary `D_4` Wilson triangle plaquette,
    plus the un-gauged (`u = 1`) symmetry-breaking control for `g_x != g_y`;
(3) Exact 1-generation Standard Model `16_L` hypercharge moment algebra over `Rat` split into `8` `SU(2)_L` doublets
    and `8` `SU(2)_L` singlets: total linear `sum Y = 0`, total cubic `sum Y^3 = 0`, mixed `sum_doublets Y = 0` and
    `sum_singlets Y = 0`, doublet-vs-singlet cubic mismatch `sum_doublets Y^3 = -2 / 9` and `sum_singlets Y^3 = 2 / 9`,
    fifth-moment obstruction `sum_{16_L} Y^5 = 5 / 9 != 0` (plus anomalous controls), contrasted with the general
    vector-like doubling identity `sum (L ++ L.map (- .)) Y^(2 k + 1) = 0` for all finite `L` and all `k : Nat`.

Does not prove: Continuum `3+1D` chiral gauge existence, infinite-volume `V_4 -> infty` thermodynamic `Spin(7)` SMG, or generic `U(1)_Y` Pfaffian phase cancellation on rough lattice backgrounds.
- Theorem 1: Continuous Haar integration over `SU(2)`, Bessel ratio monotonicity `d/dbeta (I_2 / I_1) > 0`, or full
  5D `{3, 3, 3, 4, 3}` lattice gauge dynamics beyond rooted `b`-ary trees and Bethe-Peierls instability thresholds.
- Theorem 2: Many-body `2^(4 N)` fermion diagonalization, infinite-volume `V_4 -> infty` thermodynamic `Spin(7)` SMG
  phase diagram, or continuum limit of dynamical `SU(2)_L` gauge-Higgs-fermion theory.
- Theorem 3: Non-perturbative `U(1)_Y` Pfaffian sign cancellation on rough or strong lattice gauge backgrounds,
  Parlett-Reid Pfaffian tridiagonalization, or Lüscher measure-term cohomology in infinite volume.

Headline theorems:
1. `Vibe.IsometricBranchingGaugeAndThermodynamicD4SMG.thm_isometric_free_tree_independence_and_bethe_horosphere_instability`
2. `Vibe.IsometricBranchingGaugeAndThermodynamicD4SMG.thm_d4_staggered_neel_eigenvalue_and_gauged_spin7_invariance`
3. `Vibe.IsometricBranchingGaugeAndThermodynamicD4SMG.thm_sm16_hypercharge_moment_cancellation_and_fifth_moment_obstruction`
-/

@[expose] public section

noncomputable section

namespace Vibe
namespace IsometricBranchingGaugeAndThermodynamicD4SMG

set_option autoImplicit false
set_option relaxedAutoImplicit false
set_option linter.unusedVariables true
set_option linter.unusedTactic true

open scoped BigOperators Matrix

/-! ## Section 1: Rooted `b`-ary Tree Free-Leaf Integration and Bethe-Peierls Horosphere Instability -/

/-- Bottom-up rooted `b`-ary tree subtree partition function at depth `layer` with `remDepth`
    radial steps remaining down to leaves carrying boundary weight `wLeaf`. Free leaves correspond
    to `wLeaf = fun _ => 1` (`beta_horiz = 0`, `beta_IR_hol = 0`). -/
def treeSubtreeZ {α : Type*} [Fintype α] (K : ℕ → α → α → ℝ) (wLeaf : α → ℝ) (b : ℕ) :
    ℕ → ℕ → α → ℝ
  | _, 0, g => wLeaf g
  | layer, remDepth + 1, g =>
      (∑ h : α, K layer g h * treeSubtreeZ K wLeaf b (layer + 1) remDepth h) ^ b

/-- Scalar subtree partition factor obtained by recursive free-leaf integration when each layer `y`
    has parent-independent marginal normalization `zStep y`. -/
def treeSubtreeZScalar (zStep : ℕ → ℝ) (b : ℕ) : ℕ → ℕ → ℝ
  | _, 0 => 1
  | layer, remDepth + 1 => (zStep layer * treeSubtreeZScalar zStep b (layer + 1) remDepth) ^ b

/-- Exact full partition function of a rooted `b`-ary tree of depth `L` with UV root weight `wRoot`
    and leaf boundary weight `wLeaf`. -/
def treeRootZ {α : Type*} [Fintype α] (wRoot wLeaf : α → ℝ) (K : ℕ → α → α → ℝ) (b L : ℕ) : ℝ :=
  ∑ g : α, wRoot g * treeSubtreeZ K wLeaf b 0 L g

/-- Top-down root-to-depth-`k` unnormalized marginal environment along a path from the UV root
    in a rooted `b`-ary tree of depth `L`, integrating out all `b - 1` sibling subtrees at each
    ancestor step. -/
def treeDownEnv {α : Type*} [Fintype α] (wRoot wLeaf : α → ℝ) (K : ℕ → α → α → ℝ) (b L : ℕ) :
    ℕ → α → ℝ
  | 0, g => wRoot g
  | k + 1, g =>
      ∑ gp : α,
        treeDownEnv wRoot wLeaf K b L k gp *
          (∑ h' : α, K k gp h' * treeSubtreeZ K wLeaf b (k + 1) (L - (k + 1)) h') ^ (b - 1) *
          K k gp g

/-- Exact joint unnormalized Boltzmann weight on a radial edge `(parent at depth k) -> (child at
    depth k + 1)` inside the full rooted `b`-ary tree of depth `L`, integrating out the UV path,
    all sibling branches, and all descendant subtrees. -/
def treeEdgeJoint {α : Type*} [Fintype α] (wRoot wLeaf : α → ℝ) (K : ℕ → α → α → ℝ)
    (b L k : ℕ) (gp gc : α) : ℝ :=
  treeDownEnv wRoot wLeaf K b L k gp *
    (∑ h' : α, K k gp h' * treeSubtreeZ K wLeaf b (k + 1) (L - (k + 1)) h') ^ (b - 1) *
    K k gp gc *
    treeSubtreeZ K wLeaf b (k + 1) (L - (k + 1)) gc

/-- Exact root-to-layer-`k` marginal expectation of the radial plaquette observable `pObs k`
    inside a rooted `b`-ary tree of depth `L`. -/
def treeEdgePlaquetteExpectation {α : Type*} [Fintype α] (wRoot wLeaf : α → ℝ)
    (K pObs : ℕ → α → α → ℝ) (b L k : ℕ) : ℝ :=
  (∑ gp : α, ∑ gc : α, treeEdgeJoint wRoot wLeaf K b L k gp gc * pObs k gp gc) /
    (∑ gp : α, ∑ gc : α, treeEdgeJoint wRoot wLeaf K b L k gp gc)

/-- Concrete `Z_2` center-holonomy radial transfer kernel on `Fin 2` with layer-dependent plaquette
    expectation `u y` and exact unit marginal normalization `sum_h K y g h = 1`. -/
def z2TreeKernel (u : ℕ → ℝ) (y : ℕ) (g h : Fin 2) : ℝ :=
  if g = h then (1 + u y) / 2 else (1 - u y) / 2

/-- Concrete `Z_2` radial plaquette observable on `Fin 2` (`+1` aligned, `-1` anti-aligned). -/
def z2TreePlaquette (_ : ℕ) (g h : Fin 2) : ℝ :=
  if g = h then 1 else -1

/-- Uniform UV root holonomy weight on `Fin 2`. -/
def z2UniformRoot : Fin 2 → ℝ := fun _ => 1

/-- Free IR leaf boundary weight (`beta_IR_hol = 0`, `beta_horiz = 0`) on `Fin 2`. -/
def z2FreeLeaf : Fin 2 → ℝ := fun _ => 1

/-- Pinned non-free IR leaf boundary weight (`g = 0` forced) on `Fin 2`, demonstrating that
    non-free leaves genuinely produce `b`-dependent marginal expectations. -/
def z2PinnedLeaf : Fin 2 → ℝ := fun g => if g = 0 then 2 else 0

/-- Linearized Bethe-Peierls horizontal horosphere instability eigenvalue
    `lambda_1(z_h, u) = (z_h - 1) * u^2` around the Haar-disordered fixed point. -/
def betheHorosphereLambda (zH : ℕ) (u : ℝ) : ℝ :=
  ((zH : ℝ) - 1) * u ^ 2

private lemma treeSubtreeZ_freeLeaf_eq_scalar {α : Type*} [Fintype α]
    (K : ℕ → α → α → ℝ) (zStep : ℕ → ℝ)
    (hMarg : ∀ y g, ∑ h : α, K y g h = zStep y)
    (b layer remDepth : ℕ) (g : α) :
    treeSubtreeZ K (fun _ => 1) b layer remDepth g = treeSubtreeZScalar zStep b layer remDepth := by
  induction remDepth generalizing layer g with
  | zero =>
    rfl
  | succ d ih =>
    simp only [treeSubtreeZ, treeSubtreeZScalar]
    have hSum :
        ∑ h : α, K layer g h * treeSubtreeZ K (fun _ => 1) b (layer + 1) d h =
          zStep layer * treeSubtreeZScalar zStep b (layer + 1) d := by
      calc
        ∑ h : α, K layer g h * treeSubtreeZ K (fun _ => 1) b (layer + 1) d h
            = ∑ h : α, K layer g h * treeSubtreeZScalar zStep b (layer + 1) d := by
                refine Finset.sum_congr rfl ?_
                intro h _
                rw [ih (layer + 1) h]
        _ = (∑ h : α, K layer g h) * treeSubtreeZScalar zStep b (layer + 1) d := by
              rw [Finset.sum_mul]
        _ = zStep layer * treeSubtreeZScalar zStep b (layer + 1) d := by
              rw [hMarg layer g]
    rw [hSum]

private lemma treeSubtreeZScalar_pos (zStep : ℕ → ℝ) (hzPos : ∀ y, 0 < zStep y)
    (b layer remDepth : ℕ) :
    0 < treeSubtreeZScalar zStep b layer remDepth := by
  induction remDepth generalizing layer with
  | zero =>
    simp only [treeSubtreeZScalar]
    norm_num
  | succ d ih =>
    simp only [treeSubtreeZScalar]
    exact pow_pos (mul_pos (hzPos layer) (ih (layer + 1))) b

private lemma treeDownEnv_weighted_sum_eq_rootZ {α : Type*} [Fintype α]
    (wRoot wLeaf : α → ℝ) (K : ℕ → α → α → ℝ) (b L : ℕ) (hb : 1 ≤ b) :
    ∀ k : ℕ, k ≤ L →
      ∑ g : α, treeDownEnv wRoot wLeaf K b L k g * treeSubtreeZ K wLeaf b k (L - k) g =
        treeRootZ wRoot wLeaf K b L := by
  intro k
  induction k with
  | zero =>
    intro _
    simp only [treeDownEnv, Nat.sub_zero, treeRootZ]
  | succ k ih =>
    intro hkSucc
    have hkLt : k < L := Nat.lt_of_succ_le hkSucc
    have hkLe : k ≤ L := Nat.le_of_lt hkLt
    have hSubEq : L - k = (L - (k + 1)) + 1 := by omega
    have hPowStep : ∀ x : ℝ, x ^ (b - 1) * x = x ^ b := by
      intro x
      rw [← pow_succ, Nat.sub_add_cancel hb]
    calc
      ∑ g : α,
          treeDownEnv wRoot wLeaf K b L (k + 1) g *
            treeSubtreeZ K wLeaf b (k + 1) (L - (k + 1)) g
          = ∑ g : α,
              (∑ gp : α,
                treeDownEnv wRoot wLeaf K b L k gp *
                  (∑ h' : α, K k gp h' * treeSubtreeZ K wLeaf b (k + 1) (L - (k + 1)) h') ^ (b - 1) *
                  K k gp g) *
                treeSubtreeZ K wLeaf b (k + 1) (L - (k + 1)) g := rfl
      _ = ∑ g : α, ∑ gp : α,
            treeDownEnv wRoot wLeaf K b L k gp *
              (∑ h' : α, K k gp h' * treeSubtreeZ K wLeaf b (k + 1) (L - (k + 1)) h') ^ (b - 1) *
              K k gp g *
              treeSubtreeZ K wLeaf b (k + 1) (L - (k + 1)) g := by
            refine Finset.sum_congr rfl ?_
            intro g _
            rw [Finset.sum_mul]
      _ = ∑ gp : α, ∑ g : α,
            treeDownEnv wRoot wLeaf K b L k gp *
              (∑ h' : α, K k gp h' * treeSubtreeZ K wLeaf b (k + 1) (L - (k + 1)) h') ^ (b - 1) *
              (K k gp g * treeSubtreeZ K wLeaf b (k + 1) (L - (k + 1)) g) := by
            rw [Finset.sum_comm]
            refine Finset.sum_congr rfl ?_
            intro gp _
            refine Finset.sum_congr rfl ?_
            intro g _
            ring
      _ = ∑ gp : α,
            treeDownEnv wRoot wLeaf K b L k gp *
              ((∑ h' : α, K k gp h' * treeSubtreeZ K wLeaf b (k + 1) (L - (k + 1)) h') ^ (b - 1) *
                (∑ g : α, K k gp g * treeSubtreeZ K wLeaf b (k + 1) (L - (k + 1)) g)) := by
            refine Finset.sum_congr rfl ?_
            intro gp _
            rw [← Finset.mul_sum, mul_assoc]
      _ = ∑ gp : α,
            treeDownEnv wRoot wLeaf K b L k gp *
              (∑ h' : α, K k gp h' * treeSubtreeZ K wLeaf b (k + 1) (L - (k + 1)) h') ^ b := by
            refine Finset.sum_congr rfl ?_
            intro gp _
            rw [hPowStep]
      _ = ∑ gp : α,
            treeDownEnv wRoot wLeaf K b L k gp * treeSubtreeZ K wLeaf b k (L - k) gp := by
            refine Finset.sum_congr rfl ?_
            intro gp _
            rw [hSubEq]
            rfl
      _ = treeRootZ wRoot wLeaf K b L := ih hkLe

private lemma treeEdgeJoint_sum_eq_rootZ {α : Type*} [Fintype α]
    (wRoot wLeaf : α → ℝ) (K : ℕ → α → α → ℝ) (b L k : ℕ) (hb : 1 ≤ b) (hk : k < L) :
    ∑ gp : α, ∑ gc : α, treeEdgeJoint wRoot wLeaf K b L k gp gc =
      treeRootZ wRoot wLeaf K b L := by
  have hSubEq : L - k = (L - (k + 1)) + 1 := by omega
  have hPowStep : ∀ x : ℝ, x ^ (b - 1) * x = x ^ b := by
    intro x
    rw [← pow_succ, Nat.sub_add_cancel hb]
  calc
    ∑ gp : α, ∑ gc : α, treeEdgeJoint wRoot wLeaf K b L k gp gc
        = ∑ gp : α, ∑ gc : α,
            (treeDownEnv wRoot wLeaf K b L k gp *
              (∑ h' : α, K k gp h' * treeSubtreeZ K wLeaf b (k + 1) (L - (k + 1)) h') ^ (b - 1)) *
              (K k gp gc * treeSubtreeZ K wLeaf b (k + 1) (L - (k + 1)) gc) := by
          refine Finset.sum_congr rfl ?_
          intro gp _
          refine Finset.sum_congr rfl ?_
          intro gc _
          unfold treeEdgeJoint
          ring
    _ = ∑ gp : α,
          treeDownEnv wRoot wLeaf K b L k gp *
            ((∑ h' : α, K k gp h' * treeSubtreeZ K wLeaf b (k + 1) (L - (k + 1)) h') ^ (b - 1) *
              (∑ gc : α, K k gp gc * treeSubtreeZ K wLeaf b (k + 1) (L - (k + 1)) gc)) := by
          refine Finset.sum_congr rfl ?_
          intro gp _
          rw [← Finset.mul_sum, mul_assoc]
    _ = ∑ gp : α,
          treeDownEnv wRoot wLeaf K b L k gp * treeSubtreeZ K wLeaf b k (L - k) gp := by
          refine Finset.sum_congr rfl ?_
          intro gp _
          rw [hPowStep, hSubEq]
          rfl
    _ = treeRootZ wRoot wLeaf K b L :=
          treeDownEnv_weighted_sum_eq_rootZ wRoot wLeaf K b L hb k (Nat.le_of_lt hk)

private lemma treeEdgePlaquetteExpectation_freeLeaf_indep {α : Type*} [Fintype α]
    (wRoot : α → ℝ) (K pObs : ℕ → α → α → ℝ) (zStep pNum : ℕ → ℝ)
    (hRootPos : 0 < ∑ g : α, wRoot g)
    (hMarg : ∀ y g, ∑ h : α, K y g h = zStep y)
    (hObs : ∀ y g, ∑ h : α, K y g h * pObs y g h = pNum y)
    (hzPos : ∀ y, 0 < zStep y)
    (b L k : ℕ) (hb : 1 ≤ b) (hk : k < L) :
    treeEdgePlaquetteExpectation wRoot (fun _ => 1) K pObs b L k = pNum k / zStep k := by
  let sChild : ℝ := treeSubtreeZScalar zStep b (k + 1) (L - (k + 1))
  let sSib : ℝ := (zStep k * sChild) ^ (b - 1)
  have hChildEq : ∀ h : α, treeSubtreeZ K (fun _ => 1) b (k + 1) (L - (k + 1)) h = sChild :=
    fun h => treeSubtreeZ_freeLeaf_eq_scalar K zStep hMarg b (k + 1) (L - (k + 1)) h
  have hSibEq :
      ∀ gp : α,
        (∑ h' : α, K k gp h' * treeSubtreeZ K (fun _ => 1) b (k + 1) (L - (k + 1)) h') ^ (b - 1) =
          sSib := by
    intro gp
    have hInner :
        ∑ h' : α, K k gp h' * treeSubtreeZ K (fun _ => 1) b (k + 1) (L - (k + 1)) h' =
          zStep k * sChild := by
      calc
        ∑ h' : α, K k gp h' * treeSubtreeZ K (fun _ => 1) b (k + 1) (L - (k + 1)) h'
            = ∑ h' : α, K k gp h' * sChild := by
                refine Finset.sum_congr rfl ?_
                intro h' _
                rw [hChildEq h']
        _ = (∑ h' : α, K k gp h') * sChild := by rw [Finset.sum_mul]
        _ = zStep k * sChild := by rw [hMarg k gp]
    rw [hInner]
  let cFactor : ℝ := ∑ gp : α, treeDownEnv wRoot (fun _ => 1) K b L k gp * sSib * sChild
  have hNumEq :
      ∑ gp : α, ∑ gc : α, treeEdgeJoint wRoot (fun _ => 1) K b L k gp gc * pObs k gp gc =
        cFactor * pNum k := by
    calc
      ∑ gp : α, ∑ gc : α, treeEdgeJoint wRoot (fun _ => 1) K b L k gp gc * pObs k gp gc
          = ∑ gp : α, ∑ gc : α,
              (treeDownEnv wRoot (fun _ => 1) K b L k gp * sSib * sChild) *
                (K k gp gc * pObs k gp gc) := by
            refine Finset.sum_congr rfl ?_
            intro gp _
            refine Finset.sum_congr rfl ?_
            intro gc _
            unfold treeEdgeJoint
            rw [hSibEq gp, hChildEq gc]
            ring
      _ = ∑ gp : α,
            (treeDownEnv wRoot (fun _ => 1) K b L k gp * sSib * sChild) *
              (∑ gc : α, K k gp gc * pObs k gp gc) := by
            refine Finset.sum_congr rfl ?_
            intro gp _
            rw [← Finset.mul_sum]
      _ = ∑ gp : α, (treeDownEnv wRoot (fun _ => 1) K b L k gp * sSib * sChild) * pNum k := by
            refine Finset.sum_congr rfl ?_
            intro gp _
            rw [hObs k gp]
      _ = cFactor * pNum k := by
            rw [← Finset.sum_mul]
  have hDenEq :
      ∑ gp : α, ∑ gc : α, treeEdgeJoint wRoot (fun _ => 1) K b L k gp gc =
        cFactor * zStep k := by
    calc
      ∑ gp : α, ∑ gc : α, treeEdgeJoint wRoot (fun _ => 1) K b L k gp gc
          = ∑ gp : α, ∑ gc : α,
              (treeDownEnv wRoot (fun _ => 1) K b L k gp * sSib * sChild) * K k gp gc := by
            refine Finset.sum_congr rfl ?_
            intro gp _
            refine Finset.sum_congr rfl ?_
            intro gc _
            unfold treeEdgeJoint
            rw [hSibEq gp, hChildEq gc]
            ring
      _ = ∑ gp : α,
            (treeDownEnv wRoot (fun _ => 1) K b L k gp * sSib * sChild) *
              (∑ gc : α, K k gp gc) := by
            refine Finset.sum_congr rfl ?_
            intro gp _
            rw [← Finset.mul_sum]
      _ = ∑ gp : α, (treeDownEnv wRoot (fun _ => 1) K b L k gp * sSib * sChild) * zStep k := by
            refine Finset.sum_congr rfl ?_
            intro gp _
            rw [hMarg k gp]
      _ = cFactor * zStep k := by
            rw [← Finset.sum_mul]
  have hRootZPos : 0 < treeRootZ wRoot (fun _ => 1) K b L := by
    unfold treeRootZ
    have hFactor :
        ∑ g : α, wRoot g * treeSubtreeZ K (fun _ => 1) b 0 L g =
          (∑ g : α, wRoot g) * treeSubtreeZScalar zStep b 0 L := by
      calc
        ∑ g : α, wRoot g * treeSubtreeZ K (fun _ => 1) b 0 L g
            = ∑ g : α, wRoot g * treeSubtreeZScalar zStep b 0 L := by
                refine Finset.sum_congr rfl ?_
                intro g _
                rw [treeSubtreeZ_freeLeaf_eq_scalar K zStep hMarg b 0 L g]
        _ = (∑ g : α, wRoot g) * treeSubtreeZScalar zStep b 0 L := by
              rw [Finset.sum_mul]
    rw [hFactor]
    exact mul_pos hRootPos (treeSubtreeZScalar_pos zStep hzPos b 0 L)
  have hDenPos : 0 < cFactor * zStep k := by
    rw [← hDenEq, treeEdgeJoint_sum_eq_rootZ wRoot (fun _ => 1) K b L k hb hk]
    exact hRootZPos
  have hcNe : cFactor ≠ 0 := by
    intro hZero
    rw [hZero, zero_mul] at hDenPos
    exact lt_irrefl 0 hDenPos
  unfold treeEdgePlaquetteExpectation
  rw [hNumEq, hDenEq, mul_div_mul_left _ _ hcNe]

private lemma z2TreeKernel_witness_props :
    (0 < ∑ g : Fin 2, z2UniformRoot g) ∧
    (∀ (u : ℕ → ℝ) (y : ℕ) (g : Fin 2), ∑ h : Fin 2, z2TreeKernel u y g h = 1) ∧
    (∀ (u : ℕ → ℝ) (y : ℕ) (g : Fin 2),
      ∑ h : Fin 2, z2TreeKernel u y g h * z2TreePlaquette y g h = u y) ∧
    (treeEdgePlaquetteExpectation z2UniformRoot z2PinnedLeaf
      (z2TreeKernel (fun _ => 1 / 2)) z2TreePlaquette 1 1 0 = 1 / 2) ∧
    (treeEdgePlaquetteExpectation z2UniformRoot z2PinnedLeaf
      (z2TreeKernel (fun _ => 1 / 2)) z2TreePlaquette 3 1 0 = 13 / 14) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · simp only [Fin.sum_univ_two, z2UniformRoot]
    norm_num
  · intro u y g
    fin_cases g <;> simp [Fin.sum_univ_two, z2TreeKernel] <;> ring
  · intro u y g
    fin_cases g <;> simp [Fin.sum_univ_two, z2TreeKernel, z2TreePlaquette] <;> ring
  · unfold treeEdgePlaquetteExpectation treeEdgeJoint treeDownEnv treeSubtreeZ
    simp only [Fin.sum_univ_two, z2UniformRoot, z2PinnedLeaf, z2TreeKernel, z2TreePlaquette]
    norm_num
  · unfold treeEdgePlaquetteExpectation treeEdgeJoint treeDownEnv treeSubtreeZ
    simp only [Fin.sum_univ_two, z2UniformRoot, z2PinnedLeaf, z2TreeKernel, z2TreePlaquette]
    norm_num

private lemma betheHorosphere_threshold_and_controls :
    (∀ (zH : ℕ) (u : ℝ), 2 ≤ zH →
      (1 < betheHorosphereLambda zH u ↔ 1 / ((zH : ℝ) - 1) < u ^ 2)) ∧
    (1 / ((24 : ℝ) - 1) = (1 / 23 : ℝ) ∧
      1 / ((4 : ℝ) - 1) = (1 / 3 : ℝ) ∧
      (1 / 23 : ℝ) < 1 / 3) ∧
    (betheHorosphereLambda 24 (1 / 4) = 23 / 16 ∧
      1 < betheHorosphereLambda 24 (1 / 4) ∧
      betheHorosphereLambda 4 (1 / 4) = 3 / 16 ∧
      betheHorosphereLambda 4 (1 / 4) < 1) ∧
    (∀ (u : ℝ → ℝ), (∀ x y : ℝ, 0 ≤ x → x < y → u x < u y) →
      ∀ (βD4 βZ4 : ℝ), 0 ≤ βD4 → 0 ≤ βZ4 → 0 ≤ u βD4 → 0 ≤ u βZ4 →
        betheHorosphereLambda 24 (u βD4) = 1 →
        betheHorosphereLambda 4 (u βZ4) = 1 →
        βD4 < βZ4) ∧
    (0 ≤ 1 / Real.sqrt 23 ∧ 0 ≤ 1 / Real.sqrt 3 ∧
      betheHorosphereLambda 24 (1 / Real.sqrt 23) = 1 ∧
      betheHorosphereLambda 4 (1 / Real.sqrt 3) = 1 ∧
      1 / Real.sqrt 23 < 1 / Real.sqrt 3) ∧
    (∀ u : ℝ, 0 ≤ u → u ≤ 1 →
      betheHorosphereLambda 0 u ≤ 0 ∧ betheHorosphereLambda 0 u < 1) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro zH u hzH
    have hzReal : (2 : ℝ) ≤ (zH : ℝ) := by exact_mod_cast hzH
    have hPos : (0 : ℝ) < (zH : ℝ) - 1 := by linarith
    unfold betheHorosphereLambda
    constructor
    · intro hGt
      rw [div_lt_iff₀ hPos]
      linarith
    · intro hGt
      rw [div_lt_iff₀ hPos] at hGt
      linarith
  · norm_num
  · unfold betheHorosphereLambda
    norm_num
  · intro u hMono βD4 βZ4 hBetaD4 hBetaZ4 huD4 huZ4 hEqD4 hEqZ4
    unfold betheHorosphereLambda at hEqD4 hEqZ4
    norm_num at hEqD4 hEqZ4
    have hSqD4 : (u βD4) ^ 2 = 1 / 23 := by linarith
    have hSqZ4 : (u βZ4) ^ 2 = 1 / 3 := by linarith
    have hSqLt : (u βD4) ^ 2 < (u βZ4) ^ 2 := by linarith
    have huLt : u βD4 < u βZ4 := by nlinarith
    by_contra hNotLt
    have hGe : βZ4 ≤ βD4 := le_of_not_gt hNotLt
    rcases eq_or_lt_of_le hGe with rfl | hGt
    · exact lt_irrefl _ huLt
    · exact lt_asymm huLt (hMono βZ4 βD4 hBetaZ4 hGt)
  · have hSqrt23Pos : 0 < Real.sqrt 23 := Real.sqrt_pos.mpr (by norm_num)
    have hSqrt3Pos : 0 < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
    have hSqrt23Sq : (Real.sqrt 23) ^ 2 = 23 := Real.sq_sqrt (by norm_num)
    have hSqrt3Sq : (Real.sqrt 3) ^ 2 = 3 := Real.sq_sqrt (by norm_num)
    refine ⟨by positivity, by positivity, ?_, ?_, ?_⟩
    · unfold betheHorosphereLambda
      rw [div_pow, one_pow, hSqrt23Sq]
      norm_num
    · unfold betheHorosphereLambda
      rw [div_pow, one_pow, hSqrt3Sq]
      norm_num
    · rw [div_lt_div_iff₀ hSqrt23Pos hSqrt3Pos]
      have hSqLt : (Real.sqrt 3) ^ 2 < (Real.sqrt 23) ^ 2 := by linarith
      nlinarith
  · intro u _ _
    unfold betheHorosphereLambda
    have hSqNonneg : 0 ≤ u ^ 2 := sq_nonneg u
    norm_num
    constructor <;> linarith

/-- **Headline Theorem 1:** Exact rooted `b`-ary tree free-leaf independence and Bethe-Peierls
    horizontal horosphere instability separation.
    1. On any finite state space `α` with parent-independent layer normalization `sum_h K y g h = zStep y > 0`
       and plaquette numerator `sum_h K y g h * pObs y g h = pNum y`, exact bottom-up leaf integration
       with free leaves (`wLeaf = 1`, `beta_horiz = 0`) forces the root-to-layer-`k` marginal plaquette
       expectation to equal `pNum k / zStep k` identically for every branching degree `b >= 1`, depth `L`,
       and layer `k < L` (hence identically equal to the unbranched `b = 1` chain even for `b > phi^2`),
       together with exact partition-function conservation and concrete `Fin 2` witnesses contrasting
       free leaves (`b`-independent) against pinned leaves (`1 / 2` at `b = 1` vs `13 / 14` at `b = 3`).
    2. For horizontal horosphere coordination `z_h`, the Bethe-Peierls instability condition
       `(z_h - 1) * u^2 > 1` yields critical squared ratio `1 / 23 < 1 / 3` for `D_4` (`z_h = 24`)
       versus `z_h = 4`, witnessed rationally at `u = 1 / 4` (`23 / 16 > 1` vs `3 / 16 < 1`) and
       certifying `beta_horiz,c(D_4) < beta_horiz,c(z_h = 4)` for every strictly monotone plaquette map `u`.
    3. Paired negative control: the unbranched `b = 1` chain (`z_h = 0`) satisfies
       `(0 - 1) * u^2 <= 0 < 1` for every `u in [0, 1]`, admitting no horizontal ordering transition. -/
theorem thm_isometric_free_tree_independence_and_bethe_horosphere_instability :
    (∀ {α : Type*} [Fintype α] (wRoot : α → ℝ) (K pObs : ℕ → α → α → ℝ) (zStep pNum : ℕ → ℝ),
      0 < ∑ g : α, wRoot g →
      (∀ y g, ∑ h : α, K y g h = zStep y) →
      (∀ y g, ∑ h : α, K y g h * pObs y g h = pNum y) →
      (∀ y, 0 < zStep y) →
      ∀ (b L k : ℕ), 1 ≤ b → k < L →
        (∑ gp : α, ∑ gc : α, treeEdgeJoint wRoot (fun _ => 1) K b L k gp gc =
          treeRootZ wRoot (fun _ => 1) K b L) ∧
        treeEdgePlaquetteExpectation wRoot (fun _ => 1) K pObs b L k = pNum k / zStep k ∧
        treeEdgePlaquetteExpectation wRoot (fun _ => 1) K pObs b L k =
          treeEdgePlaquetteExpectation wRoot (fun _ => 1) K pObs 1 L k) ∧
    ((∀ (u : ℕ → ℝ) (b L k : ℕ), 1 ≤ b → k < L →
        treeEdgePlaquetteExpectation z2UniformRoot z2FreeLeaf (z2TreeKernel u) z2TreePlaquette b L k =
          u k) ∧
      treeEdgePlaquetteExpectation z2UniformRoot z2PinnedLeaf
        (z2TreeKernel (fun _ => 1 / 2)) z2TreePlaquette 1 1 0 = 1 / 2 ∧
      treeEdgePlaquetteExpectation z2UniformRoot z2PinnedLeaf
        (z2TreeKernel (fun _ => 1 / 2)) z2TreePlaquette 3 1 0 = 13 / 14 ∧
      treeEdgePlaquetteExpectation z2UniformRoot z2PinnedLeaf
        (z2TreeKernel (fun _ => 1 / 2)) z2TreePlaquette 1 1 0 ≠
        treeEdgePlaquetteExpectation z2UniformRoot z2PinnedLeaf
          (z2TreeKernel (fun _ => 1 / 2)) z2TreePlaquette 3 1 0) ∧
    ((∀ (zH : ℕ) (u : ℝ), 2 ≤ zH →
        (1 < betheHorosphereLambda zH u ↔ 1 / ((zH : ℝ) - 1) < u ^ 2)) ∧
      (1 / ((24 : ℝ) - 1) = (1 / 23 : ℝ) ∧
        1 / ((4 : ℝ) - 1) = (1 / 3 : ℝ) ∧
        (1 / 23 : ℝ) < 1 / 3) ∧
      (betheHorosphereLambda 24 (1 / 4) = 23 / 16 ∧
        1 < betheHorosphereLambda 24 (1 / 4) ∧
        betheHorosphereLambda 4 (1 / 4) = 3 / 16 ∧
        betheHorosphereLambda 4 (1 / 4) < 1) ∧
      (∀ (u : ℝ → ℝ), (∀ x y : ℝ, 0 ≤ x → x < y → u x < u y) →
        ∀ (βD4 βZ4 : ℝ), 0 ≤ βD4 → 0 ≤ βZ4 → 0 ≤ u βD4 → 0 ≤ u βZ4 →
          betheHorosphereLambda 24 (u βD4) = 1 →
          betheHorosphereLambda 4 (u βZ4) = 1 →
          βD4 < βZ4) ∧
      (0 ≤ 1 / Real.sqrt 23 ∧ 0 ≤ 1 / Real.sqrt 3 ∧
        betheHorosphereLambda 24 (1 / Real.sqrt 23) = 1 ∧
        betheHorosphereLambda 4 (1 / Real.sqrt 3) = 1 ∧
        1 / Real.sqrt 23 < 1 / Real.sqrt 3) ∧
      (∀ u : ℝ, 0 ≤ u → u ≤ 1 →
        betheHorosphereLambda 0 u ≤ 0 ∧ betheHorosphereLambda 0 u < 1)) := by
  refine ⟨?_, ?_, betheHorosphere_threshold_and_controls⟩
  · intro α _ wRoot K pObs zStep pNum hRootPos hMarg hObs hzPos b L k hb hk
    have hIndep :=
      treeEdgePlaquetteExpectation_freeLeaf_indep wRoot K pObs zStep pNum
        hRootPos hMarg hObs hzPos b L k hb hk
    have hIndep1 :=
      treeEdgePlaquetteExpectation_freeLeaf_indep wRoot K pObs zStep pNum
        hRootPos hMarg hObs hzPos 1 L k le_rfl hk
    exact ⟨treeEdgeJoint_sum_eq_rootZ wRoot (fun _ => 1) K b L k hb hk,
      hIndep, hIndep.trans hIndep1.symm⟩
  · obtain ⟨hRootPos, hMarg, hObs, hPin1, hPin3⟩ := z2TreeKernel_witness_props
    refine ⟨?_, hPin1, hPin3, ?_⟩
    · intro u b L k hb hk
      have hRes :=
        treeEdgePlaquetteExpectation_freeLeaf_indep z2UniformRoot (z2TreeKernel u) z2TreePlaquette
          (fun _ => 1) u hRootPos (hMarg u) (hObs u) (fun _ => by norm_num) b L k hb hk
      unfold z2FreeLeaf
      simpa only [div_one] using hRes
    · rw [hPin1, hPin3]
      norm_num

/-! ## Section 2: Exact `D_4` Staggered Néel Eigenvalue and Local `SU(2)_L` Gauge Invariance -/

/-- Explicit list of all `24` minimal `D_4` root vectors `{+-e_i +- e_j : 0 <= i < j < 4}`
    in `Z^4`. -/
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

/-- Squared Euclidean norm `sum_{mu : Fin 4} (r mu)^2` of an integer vector `r : Fin 4 -> Int`. -/
def d4NormSq (r : Fin 4 → ℤ) : ℤ :=
  ∑ μ : Fin 4, (r μ) ^ 2

/-- Exact parity sign `(-1)^(r_i + r_j) in {-1, +1}` of the staggered antiferromagnetic `D_4` mode
    `q*` with `q*_i = q*_j = pi` and `0` on the remaining two axes. -/
def d4StaggeredSign (i j : Fin 4) (r : Fin 4 → ℤ) : ℤ :=
  (-1 : ℤ) ^ (r i + r j).natAbs

/-- Quaternion parameterization of `SU(2)` in the Pauli convention
    `U(q) = q0 I + i (q1 tau_1 + q2 tau_2 + q3 tau_3)`, where `(i tau_1)(i tau_2) = -i tau_3`. -/
structure Su2Quat where
  q0 : ℝ
  q1 : ℝ
  q2 : ℝ
  q3 : ℝ

/-- Identity element `1 in SU(2)`. -/
def Su2Quat.one : Su2Quat :=
  ⟨1, 0, 0, 0⟩

/-- Associative `SU(2)` Pauli-quaternion product matching `U(a) * U(b) = U(mul a b)`. -/
def Su2Quat.mul (a b : Su2Quat) : Su2Quat :=
  ⟨ a.q0 * b.q0 - a.q1 * b.q1 - a.q2 * b.q2 - a.q3 * b.q3,
    a.q0 * b.q1 + a.q1 * b.q0 - a.q2 * b.q3 + a.q3 * b.q2,
    a.q0 * b.q2 + a.q2 * b.q0 - a.q3 * b.q1 + a.q1 * b.q3,
    a.q0 * b.q3 + a.q3 * b.q0 - a.q1 * b.q2 + a.q2 * b.q1 ⟩

/-- Quaternion conjugate matching Hermitian adjoint `U(a)^dag = U(conj a)`. -/
def Su2Quat.conj (a : Su2Quat) : Su2Quat :=
  ⟨a.q0, -a.q1, -a.q2, -a.q3⟩

/-- Euclidean squared norm `q0^2 + q1^2 + q2^2 + q3^2 = det(U(q))` on `S^3`. -/
def Su2Quat.normSq (a : Su2Quat) : ℝ :=
  a.q0 ^ 2 + a.q1 ^ 2 + a.q2 ^ 2 + a.q3 ^ 2

/-- Euclidean inner product `<a, b> = Re Tr(U(a)^dag U(b)) / 2` on `R^4`. -/
def Su2Quat.dot (a b : Su2Quat) : ℝ :=
  a.q0 * b.q0 + a.q1 * b.q1 + a.q2 * b.q2 + a.q3 * b.q3

/-- Exact `2 x 2` complex matrix representation `U(q) = [[q0 + i q3, q2 + i q1], [-q2 + i q1, q0 - i q3]]`. -/
def Su2Quat.toMatrix (q : Su2Quat) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![⟨q.q0, q.q3⟩, ⟨q.q2, q.q1⟩; ⟨-q.q2, q.q1⟩, ⟨q.q0, -q.q3⟩]

/-- Gauged Yukawa-Higgs link overlap `<phiX, u * phiY> = Re Tr(Phi_x^dag U_{xy} Phi_y) / 2`. -/
def gaugedLinkOverlap (phiX u phiY : Su2Quat) : ℝ :=
  Su2Quat.dot phiX (Su2Quat.mul u phiY)

/-- Elementary `D_4` Wilson triangle plaquette `Re Tr(U_ab U_bc U_ca) / 2 = (uAB * uBC * uCA)_0`. -/
def wilsonTrianglePlaquette (uAB uBC uCA : Su2Quat) : ℝ :=
  (Su2Quat.mul (Su2Quat.mul uAB uBC) uCA).q0

/-- Explicit unit `SU(2)_L` witness `i tau_1 = <0, 1, 0, 0>` breaking un-gauged link invariance. -/
def su2GaugeWitnessI : Su2Quat :=
  ⟨0, 1, 0, 0⟩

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

private lemma cos_int_mul_pi_eq_neg_one_natAbs (m : ℤ) :
    Real.cos ((m : ℝ) * Real.pi) = ((((-1 : ℤ) ^ m.natAbs : ℤ) : ℝ)) := by
  rw [Int.cast_pow, Int.cast_neg, Int.cast_one]
  rcases Int.natAbs_eq m with hm | hm
  · conv_lhs => rw [hm]
    rw [Int.cast_natCast]
    exact Real.cos_nat_mul_pi m.natAbs
  · conv_lhs => rw [hm]
    rw [Int.cast_neg, Int.cast_natCast, neg_mul, Real.cos_neg]
    exact Real.cos_nat_mul_pi m.natAbs

private lemma d4Staggered_all_pairs :
    ((Finset.univ.filter (fun p : Fin 4 × Fin 4 => p.1 < p.2)).card = 6) ∧
    (∑ _r ∈ d4RootFinset, (1 : ℤ) = 24) ∧
    (∑ _r ∈ d4RootFinset, Real.cos (0 : ℝ) = 24) ∧
    (∀ i j : Fin 4, i < j →
      (d4RootFinset.filter (fun r => d4StaggeredSign i j r = 1)).card = 8 ∧
      (d4RootFinset.filter (fun r => d4StaggeredSign i j r = -1)).card = 16 ∧
      (∑ r ∈ d4RootFinset, d4StaggeredSign i j r = -8) ∧
      (∑ r ∈ d4RootFinset, Real.cos (((r i + r j : ℤ) : ℝ) * Real.pi) = -8) ∧
      |(∑ r ∈ d4RootFinset, Real.cos (((r i + r j : ℤ) : ℝ) * Real.pi))| /
        (∑ _r ∈ d4RootFinset, Real.cos (0 : ℝ)) = 1 / 3) := by
  have hPairsCard : (Finset.univ.filter (fun p : Fin 4 × Fin 4 => p.1 < p.2)).card = 6 := by
    decide
  have hQ0Int : ∑ _r ∈ d4RootFinset, (1 : ℤ) = 24 := by
    rw [Finset.sum_const, d4RootFinset_card]
    norm_num
  have hQ0Real : ∑ _r ∈ d4RootFinset, Real.cos (0 : ℝ) = 24 := by
    simp only [Real.cos_zero, Finset.sum_const, d4RootFinset_card, nsmul_eq_mul]
    norm_num
  refine ⟨hPairsCard, hQ0Int, hQ0Real, ?_⟩
  intro i j hij
  have hPosCard : (d4RootFinset.filter (fun r => d4StaggeredSign i j r = 1)).card = 8 := by
    fin_cases i <;> fin_cases j <;> simp_all only [Fin.mk_lt_mk, Nat.reduceLT] <;> decide
  have hNegCard : (d4RootFinset.filter (fun r => d4StaggeredSign i j r = -1)).card = 16 := by
    fin_cases i <;> fin_cases j <;> simp_all only [Fin.mk_lt_mk, Nat.reduceLT] <;> decide
  have hSumInt : ∑ r ∈ d4RootFinset, d4StaggeredSign i j r = -8 := by
    have hListEq : ∑ r ∈ d4RootFinset, d4StaggeredSign i j r =
        (d4RootList.map (d4StaggeredSign i j)).sum := by
      unfold d4RootFinset
      exact List.sum_toFinset _ d4RootList_nodup
    rw [hListEq]
    fin_cases i <;> fin_cases j <;> simp_all only [Fin.mk_lt_mk, Nat.reduceLT] <;> decide
  have hSumCos : ∑ r ∈ d4RootFinset, Real.cos (((r i + r j : ℤ) : ℝ) * Real.pi) = -8 := by
    calc
      ∑ r ∈ d4RootFinset, Real.cos (((r i + r j : ℤ) : ℝ) * Real.pi)
          = ∑ r ∈ d4RootFinset, ((d4StaggeredSign i j r : ℤ) : ℝ) := by
              refine Finset.sum_congr rfl ?_
              intro r _
              unfold d4StaggeredSign
              exact cos_int_mul_pi_eq_neg_one_natAbs (r i + r j)
      _ = ((∑ r ∈ d4RootFinset, d4StaggeredSign i j r : ℤ) : ℝ) := by
            rw [Int.cast_sum]
      _ = -8 := by
            rw [hSumInt]
            norm_num
  have hRatio :
      |(∑ r ∈ d4RootFinset, Real.cos (((r i + r j : ℤ) : ℝ) * Real.pi))| /
        (∑ _r ∈ d4RootFinset, Real.cos (0 : ℝ)) = 1 / 3 := by
    rw [hSumCos, hQ0Real]
    norm_num
  exact ⟨hPosCard, hNegCard, hSumInt, hSumCos, hRatio⟩

private lemma su2Quat_normSq_mul (a b : Su2Quat) :
    (Su2Quat.mul a b).normSq = a.normSq * b.normSq := by
  unfold Su2Quat.mul Su2Quat.normSq
  ring

private lemma su2Quat_toMatrix_mul (a b : Su2Quat) :
    (Su2Quat.mul a b).toMatrix = a.toMatrix * b.toMatrix := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [Su2Quat.mul, Su2Quat.toMatrix, Matrix.mul_apply, Fin.sum_univ_two, Complex.ext_iff] <;>
    constructor <;> ring

private lemma su2Quat_toMatrix_conj (a : Su2Quat) :
    a.conj.toMatrix = a.toMatrixᴴ := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [Su2Quat.conj, Su2Quat.toMatrix, Matrix.conjTranspose_apply, Complex.ext_iff]

private lemma su2Quat_trace_eq_twice_overlap (phiX u phiY : Su2Quat) :
    ((phiX.toMatrixᴴ * u.toMatrix * phiY.toMatrix).trace).re / 2 =
      gaugedLinkOverlap phiX u phiY := by
  rw [← su2Quat_toMatrix_conj, ← su2Quat_toMatrix_mul, ← su2Quat_toMatrix_mul]
  simp only [Matrix.trace, Matrix.diag_apply, Fin.sum_univ_two, Su2Quat.toMatrix,
    Matrix.of_apply, Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one,
    Matrix.cons_val_fin_one, Complex.add_re]
  unfold gaugedLinkOverlap Su2Quat.dot Su2Quat.mul Su2Quat.conj
  ring

private lemma gaugedLinkOverlap_local_su2_invariant
    (gX gY u phiX phiY : Su2Quat) (hgX : gX.normSq = 1) (hgY : gY.normSq = 1) :
    gaugedLinkOverlap (Su2Quat.mul gX phiX)
      (Su2Quat.mul (Su2Quat.mul gX u) gY.conj)
      (Su2Quat.mul gY phiY) =
      gaugedLinkOverlap phiX u phiY := by
  unfold gaugedLinkOverlap Su2Quat.dot Su2Quat.mul Su2Quat.conj
  unfold Su2Quat.normSq at hgX hgY
  have hDiff :
      (gX.q0 * phiX.q0 - gX.q1 * phiX.q1 - gX.q2 * phiX.q2 - gX.q3 * phiX.q3) *
        (((gX.q0 * u.q0 - gX.q1 * u.q1 - gX.q2 * u.q2 - gX.q3 * u.q3) * gY.q0 -
          (gX.q0 * u.q1 + gX.q1 * u.q0 - gX.q2 * u.q3 + gX.q3 * u.q2) * -gY.q1 -
          (gX.q0 * u.q2 + gX.q2 * u.q0 - gX.q3 * u.q1 + gX.q1 * u.q3) * -gY.q2 -
          (gX.q0 * u.q3 + gX.q3 * u.q0 - gX.q1 * u.q2 + gX.q2 * u.q1) * -gY.q3) *
          (gY.q0 * phiY.q0 - gY.q1 * phiY.q1 - gY.q2 * phiY.q2 - gY.q3 * phiY.q3) -
        ((gX.q0 * u.q0 - gX.q1 * u.q1 - gX.q2 * u.q2 - gX.q3 * u.q3) * -gY.q1 +
          (gX.q0 * u.q1 + gX.q1 * u.q0 - gX.q2 * u.q3 + gX.q3 * u.q2) * gY.q0 -
          (gX.q0 * u.q2 + gX.q2 * u.q0 - gX.q3 * u.q1 + gX.q1 * u.q3) * -gY.q3 +
          (gX.q0 * u.q3 + gX.q3 * u.q0 - gX.q1 * u.q2 + gX.q2 * u.q1) * -gY.q2) *
          (gY.q0 * phiY.q1 + gY.q1 * phiY.q0 - gY.q2 * phiY.q3 + gY.q3 * phiY.q2) -
        ((gX.q0 * u.q0 - gX.q1 * u.q1 - gX.q2 * u.q2 - gX.q3 * u.q3) * -gY.q2 +
          (gX.q0 * u.q2 + gX.q2 * u.q0 - gX.q3 * u.q1 + gX.q1 * u.q3) * gY.q0 -
          (gX.q0 * u.q3 + gX.q3 * u.q0 - gX.q1 * u.q2 + gX.q2 * u.q1) * -gY.q1 +
          (gX.q0 * u.q1 + gX.q1 * u.q0 - gX.q2 * u.q3 + gX.q3 * u.q2) * -gY.q3) *
          (gY.q0 * phiY.q2 + gY.q2 * phiY.q0 - gY.q3 * phiY.q1 + gY.q1 * phiY.q3) -
        ((gX.q0 * u.q0 - gX.q1 * u.q1 - gX.q2 * u.q2 - gX.q3 * u.q3) * -gY.q3 +
          (gX.q0 * u.q3 + gX.q3 * u.q0 - gX.q1 * u.q2 + gX.q2 * u.q1) * gY.q0 -
          (gX.q0 * u.q1 + gX.q1 * u.q0 - gX.q2 * u.q3 + gX.q3 * u.q2) * -gY.q2 +
          (gX.q0 * u.q2 + gX.q2 * u.q0 - gX.q3 * u.q1 + gX.q1 * u.q3) * -gY.q1) *
          (gY.q0 * phiY.q3 + gY.q3 * phiY.q0 - gY.q1 * phiY.q2 + gY.q2 * phiY.q1)) +
      (gX.q0 * phiX.q1 + gX.q1 * phiX.q0 - gX.q2 * phiX.q3 + gX.q3 * phiX.q2) *
        (((gX.q0 * u.q0 - gX.q1 * u.q1 - gX.q2 * u.q2 - gX.q3 * u.q3) * gY.q0 -
          (gX.q0 * u.q1 + gX.q1 * u.q0 - gX.q2 * u.q3 + gX.q3 * u.q2) * -gY.q1 -
          (gX.q0 * u.q2 + gX.q2 * u.q0 - gX.q3 * u.q1 + gX.q1 * u.q3) * -gY.q2 -
          (gX.q0 * u.q3 + gX.q3 * u.q0 - gX.q1 * u.q2 + gX.q2 * u.q1) * -gY.q3) *
          (gY.q0 * phiY.q1 + gY.q1 * phiY.q0 - gY.q2 * phiY.q3 + gY.q3 * phiY.q2) +
        ((gX.q0 * u.q0 - gX.q1 * u.q1 - gX.q2 * u.q2 - gX.q3 * u.q3) * -gY.q1 +
          (gX.q0 * u.q1 + gX.q1 * u.q0 - gX.q2 * u.q3 + gX.q3 * u.q2) * gY.q0 -
          (gX.q0 * u.q2 + gX.q2 * u.q0 - gX.q3 * u.q1 + gX.q1 * u.q3) * -gY.q3 +
          (gX.q0 * u.q3 + gX.q3 * u.q0 - gX.q1 * u.q2 + gX.q2 * u.q1) * -gY.q2) *
          (gY.q0 * phiY.q0 - gY.q1 * phiY.q1 - gY.q2 * phiY.q2 - gY.q3 * phiY.q3) -
        ((gX.q0 * u.q0 - gX.q1 * u.q1 - gX.q2 * u.q2 - gX.q3 * u.q3) * -gY.q2 +
          (gX.q0 * u.q2 + gX.q2 * u.q0 - gX.q3 * u.q1 + gX.q1 * u.q3) * gY.q0 -
          (gX.q0 * u.q3 + gX.q3 * u.q0 - gX.q1 * u.q2 + gX.q2 * u.q1) * -gY.q1 +
          (gX.q0 * u.q1 + gX.q1 * u.q0 - gX.q2 * u.q3 + gX.q3 * u.q2) * -gY.q3) *
          (gY.q0 * phiY.q3 + gY.q3 * phiY.q0 - gY.q1 * phiY.q2 + gY.q2 * phiY.q1) +
        ((gX.q0 * u.q0 - gX.q1 * u.q1 - gX.q2 * u.q2 - gX.q3 * u.q3) * -gY.q3 +
          (gX.q0 * u.q3 + gX.q3 * u.q0 - gX.q1 * u.q2 + gX.q2 * u.q1) * gY.q0 -
          (gX.q0 * u.q1 + gX.q1 * u.q0 - gX.q2 * u.q3 + gX.q3 * u.q2) * -gY.q2 +
          (gX.q0 * u.q2 + gX.q2 * u.q0 - gX.q3 * u.q1 + gX.q1 * u.q3) * -gY.q1) *
          (gY.q0 * phiY.q2 + gY.q2 * phiY.q0 - gY.q3 * phiY.q1 + gY.q1 * phiY.q3)) +
      (gX.q0 * phiX.q2 + gX.q2 * phiX.q0 - gX.q3 * phiX.q1 + gX.q1 * phiX.q3) *
        (((gX.q0 * u.q0 - gX.q1 * u.q1 - gX.q2 * u.q2 - gX.q3 * u.q3) * gY.q0 -
          (gX.q0 * u.q1 + gX.q1 * u.q0 - gX.q2 * u.q3 + gX.q3 * u.q2) * -gY.q1 -
          (gX.q0 * u.q2 + gX.q2 * u.q0 - gX.q3 * u.q1 + gX.q1 * u.q3) * -gY.q2 -
          (gX.q0 * u.q3 + gX.q3 * u.q0 - gX.q1 * u.q2 + gX.q2 * u.q1) * -gY.q3) *
          (gY.q0 * phiY.q2 + gY.q2 * phiY.q0 - gY.q3 * phiY.q1 + gY.q1 * phiY.q3) +
        ((gX.q0 * u.q0 - gX.q1 * u.q1 - gX.q2 * u.q2 - gX.q3 * u.q3) * -gY.q2 +
          (gX.q0 * u.q2 + gX.q2 * u.q0 - gX.q3 * u.q1 + gX.q1 * u.q3) * gY.q0 -
          (gX.q0 * u.q3 + gX.q3 * u.q0 - gX.q1 * u.q2 + gX.q2 * u.q1) * -gY.q1 +
          (gX.q0 * u.q1 + gX.q1 * u.q0 - gX.q2 * u.q3 + gX.q3 * u.q2) * -gY.q3) *
          (gY.q0 * phiY.q0 - gY.q1 * phiY.q1 - gY.q2 * phiY.q2 - gY.q3 * phiY.q3) -
        ((gX.q0 * u.q0 - gX.q1 * u.q1 - gX.q2 * u.q2 - gX.q3 * u.q3) * -gY.q3 +
          (gX.q0 * u.q3 + gX.q3 * u.q0 - gX.q1 * u.q2 + gX.q2 * u.q1) * gY.q0 -
          (gX.q0 * u.q1 + gX.q1 * u.q0 - gX.q2 * u.q3 + gX.q3 * u.q2) * -gY.q2 +
          (gX.q0 * u.q2 + gX.q2 * u.q0 - gX.q3 * u.q1 + gX.q1 * u.q3) * -gY.q1) *
          (gY.q0 * phiY.q1 + gY.q1 * phiY.q0 - gY.q2 * phiY.q3 + gY.q3 * phiY.q2) +
        ((gX.q0 * u.q0 - gX.q1 * u.q1 - gX.q2 * u.q2 - gX.q3 * u.q3) * -gY.q1 +
          (gX.q0 * u.q1 + gX.q1 * u.q0 - gX.q2 * u.q3 + gX.q3 * u.q2) * gY.q0 -
          (gX.q0 * u.q2 + gX.q2 * u.q0 - gX.q3 * u.q1 + gX.q1 * u.q3) * -gY.q3 +
          (gX.q0 * u.q3 + gX.q3 * u.q0 - gX.q1 * u.q2 + gX.q2 * u.q1) * -gY.q2) *
          (gY.q0 * phiY.q3 + gY.q3 * phiY.q0 - gY.q1 * phiY.q2 + gY.q2 * phiY.q1)) +
      (gX.q0 * phiX.q3 + gX.q3 * phiX.q0 - gX.q1 * phiX.q2 + gX.q2 * phiX.q1) *
        (((gX.q0 * u.q0 - gX.q1 * u.q1 - gX.q2 * u.q2 - gX.q3 * u.q3) * gY.q0 -
          (gX.q0 * u.q1 + gX.q1 * u.q0 - gX.q2 * u.q3 + gX.q3 * u.q2) * -gY.q1 -
          (gX.q0 * u.q2 + gX.q2 * u.q0 - gX.q3 * u.q1 + gX.q1 * u.q3) * -gY.q2 -
          (gX.q0 * u.q3 + gX.q3 * u.q0 - gX.q1 * u.q2 + gX.q2 * u.q1) * -gY.q3) *
          (gY.q0 * phiY.q3 + gY.q3 * phiY.q0 - gY.q1 * phiY.q2 + gY.q2 * phiY.q1) +
        ((gX.q0 * u.q0 - gX.q1 * u.q1 - gX.q2 * u.q2 - gX.q3 * u.q3) * -gY.q3 +
          (gX.q0 * u.q3 + gX.q3 * u.q0 - gX.q1 * u.q2 + gX.q2 * u.q1) * gY.q0 -
          (gX.q0 * u.q1 + gX.q1 * u.q0 - gX.q2 * u.q3 + gX.q3 * u.q2) * -gY.q2 +
          (gX.q0 * u.q2 + gX.q2 * u.q0 - gX.q3 * u.q1 + gX.q1 * u.q3) * -gY.q1) *
          (gY.q0 * phiY.q0 - gY.q1 * phiY.q1 - gY.q2 * phiY.q2 - gY.q3 * phiY.q3) -
        ((gX.q0 * u.q0 - gX.q1 * u.q1 - gX.q2 * u.q2 - gX.q3 * u.q3) * -gY.q1 +
          (gX.q0 * u.q1 + gX.q1 * u.q0 - gX.q2 * u.q3 + gX.q3 * u.q2) * gY.q0 -
          (gX.q0 * u.q2 + gX.q2 * u.q0 - gX.q3 * u.q1 + gX.q1 * u.q3) * -gY.q3 +
          (gX.q0 * u.q3 + gX.q3 * u.q0 - gX.q1 * u.q2 + gX.q2 * u.q1) * -gY.q2) *
          (gY.q0 * phiY.q2 + gY.q2 * phiY.q0 - gY.q3 * phiY.q1 + gY.q1 * phiY.q3) +
        ((gX.q0 * u.q0 - gX.q1 * u.q1 - gX.q2 * u.q2 - gX.q3 * u.q3) * -gY.q2 +
          (gX.q0 * u.q2 + gX.q2 * u.q0 - gX.q3 * u.q1 + gX.q1 * u.q3) * gY.q0 -
          (gX.q0 * u.q3 + gX.q3 * u.q0 - gX.q1 * u.q2 + gX.q2 * u.q1) * -gY.q1 +
          (gX.q0 * u.q1 + gX.q1 * u.q0 - gX.q2 * u.q3 + gX.q3 * u.q2) * -gY.q3) *
          (gY.q0 * phiY.q1 + gY.q1 * phiY.q0 - gY.q2 * phiY.q3 + gY.q3 * phiY.q2)) =
      (gX.q0 ^ 2 + gX.q1 ^ 2 + gX.q2 ^ 2 + gX.q3 ^ 2) *
        (gY.q0 ^ 2 + gY.q1 ^ 2 + gY.q2 ^ 2 + gY.q3 ^ 2) *
        (phiX.q0 * (u.q0 * phiY.q0 - u.q1 * phiY.q1 - u.q2 * phiY.q2 - u.q3 * phiY.q3) +
          phiX.q1 * (u.q0 * phiY.q1 + u.q1 * phiY.q0 - u.q2 * phiY.q3 + u.q3 * phiY.q2) +
          phiX.q2 * (u.q0 * phiY.q2 + u.q2 * phiY.q0 - u.q3 * phiY.q1 + u.q1 * phiY.q3) +
          phiX.q3 * (u.q0 * phiY.q3 + u.q3 * phiY.q0 - u.q1 * phiY.q2 + u.q2 * phiY.q1)) := by
    ring
  rw [hDiff, hgX, hgY, one_mul, one_mul]

private lemma su2Quat_mul_assoc (a b c : Su2Quat) :
    Su2Quat.mul (Su2Quat.mul a b) c = Su2Quat.mul a (Su2Quat.mul b c) := by
  unfold Su2Quat.mul
  congr 1 <;> ring

private lemma su2Quat_mul_one (a : Su2Quat) : Su2Quat.mul a Su2Quat.one = a := by
  cases a
  unfold Su2Quat.mul Su2Quat.one
  simp

private lemma su2Quat_one_mul (a : Su2Quat) : Su2Quat.mul Su2Quat.one a = a := by
  cases a
  unfold Su2Quat.mul Su2Quat.one
  simp

private lemma su2Quat_conj_mul_self_of_unit (g : Su2Quat) (hg : g.normSq = 1) :
    Su2Quat.mul g.conj g = Su2Quat.one := by
  unfold Su2Quat.mul Su2Quat.conj Su2Quat.one
  unfold Su2Quat.normSq at hg
  congr 1
  · linarith
  · ring
  · ring
  · ring

private lemma su2Quat_conj_q0_invariant (g w : Su2Quat) (hg : g.normSq = 1) :
    (Su2Quat.mul (Su2Quat.mul g w) g.conj).q0 = w.q0 := by
  unfold Su2Quat.mul Su2Quat.conj
  unfold Su2Quat.normSq at hg
  have hFactor :
      (g.q0 * w.q0 - g.q1 * w.q1 - g.q2 * w.q2 - g.q3 * w.q3) * g.q0 -
        (g.q0 * w.q1 + g.q1 * w.q0 - g.q2 * w.q3 + g.q3 * w.q2) * -g.q1 -
        (g.q0 * w.q2 + g.q2 * w.q0 - g.q3 * w.q1 + g.q1 * w.q3) * -g.q2 -
        (g.q0 * w.q3 + g.q3 * w.q0 - g.q1 * w.q2 + g.q2 * w.q1) * -g.q3 =
      (g.q0 ^ 2 + g.q1 ^ 2 + g.q2 ^ 2 + g.q3 ^ 2) * w.q0 := by
    ring
  rw [hFactor, hg, one_mul]

private lemma wilsonTrianglePlaquette_local_su2_invariant
    (gA gB gC uAB uBC uCA : Su2Quat)
    (hgA : gA.normSq = 1) (hgB : gB.normSq = 1) (hgC : gC.normSq = 1) :
    wilsonTrianglePlaquette
      (Su2Quat.mul (Su2Quat.mul gA uAB) gB.conj)
      (Su2Quat.mul (Su2Quat.mul gB uBC) gC.conj)
      (Su2Quat.mul (Su2Quat.mul gC uCA) gA.conj) =
      wilsonTrianglePlaquette uAB uBC uCA := by
  unfold wilsonTrianglePlaquette
  have hB : Su2Quat.mul gB.conj gB = Su2Quat.one := su2Quat_conj_mul_self_of_unit gB hgB
  have hC : Su2Quat.mul gC.conj gC = Su2Quat.one := su2Quat_conj_mul_self_of_unit gC hgC
  have hCollapse :
      Su2Quat.mul
        (Su2Quat.mul
          (Su2Quat.mul (Su2Quat.mul gA uAB) gB.conj)
          (Su2Quat.mul (Su2Quat.mul gB uBC) gC.conj))
        (Su2Quat.mul (Su2Quat.mul gC uCA) gA.conj) =
      Su2Quat.mul (Su2Quat.mul gA (Su2Quat.mul (Su2Quat.mul uAB uBC) uCA)) gA.conj := by
    simp only [su2Quat_mul_assoc]
    rw [← su2Quat_mul_assoc gB.conj gB, hB, su2Quat_one_mul]
    rw [← su2Quat_mul_assoc gC.conj gC, hC, su2Quat_one_mul]
  rw [hCollapse]
  exact su2Quat_conj_q0_invariant gA (Su2Quat.mul (Su2Quat.mul uAB uBC) uCA) hgA

private lemma ungaugedLink_breaks_invariance_iff :
    (∀ (gX gY : Su2Quat), gX.normSq = 1 → gY.normSq = 1 →
      (gaugedLinkOverlap (Su2Quat.mul gX Su2Quat.one) Su2Quat.one (Su2Quat.mul gY Su2Quat.one) =
          gaugedLinkOverlap Su2Quat.one Su2Quat.one Su2Quat.one ↔ gX = gY)) ∧
    (Su2Quat.one.normSq = 1 ∧
      su2GaugeWitnessI.normSq = 1 ∧
      Su2Quat.one ≠ su2GaugeWitnessI ∧
      gaugedLinkOverlap Su2Quat.one Su2Quat.one Su2Quat.one = 1 ∧
      gaugedLinkOverlap (Su2Quat.mul Su2Quat.one Su2Quat.one) Su2Quat.one
        (Su2Quat.mul su2GaugeWitnessI Su2Quat.one) = 0 ∧
      gaugedLinkOverlap (Su2Quat.mul Su2Quat.one Su2Quat.one) Su2Quat.one
        (Su2Quat.mul su2GaugeWitnessI Su2Quat.one) ≠
        gaugedLinkOverlap Su2Quat.one Su2Quat.one Su2Quat.one) := by
  refine ⟨?_, ?_⟩
  · intro gX gY hgX hgY
    rw [su2Quat_mul_one, su2Quat_mul_one]
    have hLHS : gaugedLinkOverlap gX Su2Quat.one gY = Su2Quat.dot gX gY := by
      unfold gaugedLinkOverlap
      rw [su2Quat_one_mul]
    have hRHS : gaugedLinkOverlap Su2Quat.one Su2Quat.one Su2Quat.one = 1 := by
      unfold gaugedLinkOverlap Su2Quat.dot Su2Quat.mul Su2Quat.one
      norm_num
    rw [hLHS, hRHS]
    constructor
    · intro hDot
      unfold Su2Quat.dot at hDot
      unfold Su2Quat.normSq at hgX hgY
      have hSqSum :
          (gX.q0 - gY.q0) ^ 2 + (gX.q1 - gY.q1) ^ 2 +
            (gX.q2 - gY.q2) ^ 2 + (gX.q3 - gY.q3) ^ 2 = 0 := by
        linarith
      have h0 : gX.q0 = gY.q0 := by nlinarith
      have h1 : gX.q1 = gY.q1 := by nlinarith
      have h2 : gX.q2 = gY.q2 := by nlinarith
      have h3 : gX.q3 = gY.q3 := by nlinarith
      cases gX
      cases gY
      simp only at h0 h1 h2 h3
      subst h0 h1 h2 h3
      rfl
    · intro hEq
      subst hEq
      unfold Su2Quat.dot
      unfold Su2Quat.normSq at hgX
      linarith
  · have hOneNorm : Su2Quat.one.normSq = 1 := by unfold Su2Quat.one Su2Quat.normSq; norm_num
    have hINorm : su2GaugeWitnessI.normSq = 1 := by
      unfold su2GaugeWitnessI Su2Quat.normSq; norm_num
    have hNe : Su2Quat.one ≠ su2GaugeWitnessI := by
      intro hEq
      have h0 := congrArg Su2Quat.q0 hEq
      unfold Su2Quat.one su2GaugeWitnessI at h0
      norm_num at h0
    have hBefore : gaugedLinkOverlap Su2Quat.one Su2Quat.one Su2Quat.one = 1 := by
      unfold gaugedLinkOverlap Su2Quat.dot Su2Quat.mul Su2Quat.one; norm_num
    have hAfter :
        gaugedLinkOverlap (Su2Quat.mul Su2Quat.one Su2Quat.one) Su2Quat.one
          (Su2Quat.mul su2GaugeWitnessI Su2Quat.one) = 0 := by
      unfold gaugedLinkOverlap Su2Quat.dot Su2Quat.mul Su2Quat.one su2GaugeWitnessI; norm_num
    exact ⟨hOneNorm, hINorm, hNe, hBefore, hAfter, by linarith⟩

/-- **Headline Theorem 2:** Exact `D_4` staggered antiferromagnetic Néel eigenvalue (`-8` across
    all `6` coordinate pairs, ratio `|-8| / 24 = 1 / 3`) and exact local `SU(2)_L` gauge invariance.
    1. `d4RootFinset` has exact cardinality `24` and coincides identically with `{r : Fin 4 -> Int |
       sum (r mu)^2 = 2}`; at `q = 0`, `sum_{r in D_4} cos(0) = 24`; at every one of the `6` staggered
       antiferromagnetic modes `q*` with `q*_i = q*_j = pi` (`i < j`), exactly `8` roots are aligned
       (`+1`) and `16` are anti-aligned (`-1`), yielding `sum (-1)^(r_i + r_j) = sum cos((r_i + r_j) pi)
       = -8` and AF-to-FM ratio `|-8| / 24 = 1 / 3` (driving staggered Néel energy `-beta_rotor * (-8) < 0`
       strictly below both `0` and `q = 0` at `beta_rotor < 0`).
    2. Under local `SU(2)_L` gauge transformations `phi_x -> g_x * phi_x` and `u_{xy} -> g_x * u_{xy} * g_y^*`
       on unit quaternions `g_x, g_y in S^3` (matching `2 x 2` `SU(2)` matrix multiplication and adjoints
       with `Re Tr(Phi_x^dag U_{xy} Phi_y) / 2 = <phi_x, u * phi_y>`), both the gauged Yukawa-Higgs
       link overlap and the elementary `D_4` Wilson triangle plaquette are strictly invariant and preserve `S^3`.
    3. Paired negative control: the un-gauged link interaction (`u = 1`) at `phi_x = phi_y = 1` preserves
       its value under `(g_x, g_y)` if and only if `g_x = g_y`, explicitly broken (`1 -> 0`) by the unit
       witness `g_x = 1`, `g_y = i tau_1`. -/
theorem thm_d4_staggered_neel_eigenvalue_and_gauged_spin7_invariance :
    (d4RootFinset.card = 24 ∧
      (∀ r : Fin 4 → ℤ, r ∈ d4RootFinset ↔ d4NormSq r = 2) ∧
      ((Finset.univ.filter (fun p : Fin 4 × Fin 4 => p.1 < p.2)).card = 6) ∧
      (∑ _r ∈ d4RootFinset, (1 : ℤ) = 24) ∧
      (∑ _r ∈ d4RootFinset, Real.cos (0 : ℝ) = 24) ∧
      (∀ i j : Fin 4, i < j →
        (d4RootFinset.filter (fun r => d4StaggeredSign i j r = 1)).card = 8 ∧
        (d4RootFinset.filter (fun r => d4StaggeredSign i j r = -1)).card = 16 ∧
        (∑ r ∈ d4RootFinset, d4StaggeredSign i j r = -8) ∧
        (∑ r ∈ d4RootFinset, Real.cos (((r i + r j : ℤ) : ℝ) * Real.pi) = -8) ∧
        |(∑ r ∈ d4RootFinset, Real.cos (((r i + r j : ℤ) : ℝ) * Real.pi))| /
          (∑ _r ∈ d4RootFinset, Real.cos (0 : ℝ)) = 1 / 3) ∧
      (∀ βRotor : ℝ, βRotor < 0 → (-βRotor) * (-8 : ℝ) < 0 ∧ 0 < (-βRotor) * (24 : ℝ))) ∧
    ((∀ a b : Su2Quat,
        (Su2Quat.mul a b).normSq = a.normSq * b.normSq ∧
        (Su2Quat.mul a b).toMatrix = a.toMatrix * b.toMatrix ∧
        a.conj.toMatrix = a.toMatrixᴴ) ∧
      (∀ phiX u phiY : Su2Quat,
        ((phiX.toMatrixᴴ * u.toMatrix * phiY.toMatrix).trace).re / 2 =
          gaugedLinkOverlap phiX u phiY) ∧
      (∀ (gX gY u phiX phiY : Su2Quat),
        gX.normSq = 1 → gY.normSq = 1 →
        (u.normSq = 1 → (Su2Quat.mul (Su2Quat.mul gX u) gY.conj).normSq = 1) ∧
        gaugedLinkOverlap (Su2Quat.mul gX phiX)
          (Su2Quat.mul (Su2Quat.mul gX u) gY.conj)
          (Su2Quat.mul gY phiY) =
          gaugedLinkOverlap phiX u phiY ∧
        (((Su2Quat.mul gX phiX).toMatrixᴴ *
            (Su2Quat.mul (Su2Quat.mul gX u) gY.conj).toMatrix *
            (Su2Quat.mul gY phiY).toMatrix).trace).re / 2 =
          ((phiX.toMatrixᴴ * u.toMatrix * phiY.toMatrix).trace).re / 2) ∧
      (∀ (gA gB gC uAB uBC uCA : Su2Quat),
        gA.normSq = 1 → gB.normSq = 1 → gC.normSq = 1 →
        wilsonTrianglePlaquette
          (Su2Quat.mul (Su2Quat.mul gA uAB) gB.conj)
          (Su2Quat.mul (Su2Quat.mul gB uBC) gC.conj)
          (Su2Quat.mul (Su2Quat.mul gC uCA) gA.conj) =
          wilsonTrianglePlaquette uAB uBC uCA)) ∧
    ((∀ (gX gY : Su2Quat), gX.normSq = 1 → gY.normSq = 1 →
        (gaugedLinkOverlap (Su2Quat.mul gX Su2Quat.one) Su2Quat.one (Su2Quat.mul gY Su2Quat.one) =
            gaugedLinkOverlap Su2Quat.one Su2Quat.one Su2Quat.one ↔ gX = gY)) ∧
      (Su2Quat.one.normSq = 1 ∧
        su2GaugeWitnessI.normSq = 1 ∧
        Su2Quat.one ≠ su2GaugeWitnessI ∧
        gaugedLinkOverlap Su2Quat.one Su2Quat.one Su2Quat.one = 1 ∧
        gaugedLinkOverlap (Su2Quat.mul Su2Quat.one Su2Quat.one) Su2Quat.one
          (Su2Quat.mul su2GaugeWitnessI Su2Quat.one) = 0 ∧
        gaugedLinkOverlap (Su2Quat.mul Su2Quat.one Su2Quat.one) Su2Quat.one
          (Su2Quat.mul su2GaugeWitnessI Su2Quat.one) ≠
          gaugedLinkOverlap Su2Quat.one Su2Quat.one Su2Quat.one)) := by
  obtain ⟨hPairsCard, hQ0Int, hQ0Real, hStag⟩ := d4Staggered_all_pairs
  refine ⟨⟨d4RootFinset_card, mem_d4RootFinset_iff, hPairsCard, hQ0Int, hQ0Real, hStag, ?_⟩,
    ⟨?_, su2Quat_trace_eq_twice_overlap, ?_, wilsonTrianglePlaquette_local_su2_invariant⟩,
    ungaugedLink_breaks_invariance_iff⟩
  · intro βRotor hNeg
    constructor <;> linarith
  · intro a b
    exact ⟨su2Quat_normSq_mul a b, su2Quat_toMatrix_mul a b, su2Quat_toMatrix_conj a⟩
  · intro gX gY u phiX phiY hgX hgY
    have hInv := gaugedLinkOverlap_local_su2_invariant gX gY u phiX phiY hgX hgY
    refine ⟨?_, hInv, ?_⟩
    · intro hu
      have hConjNorm : gY.conj.normSq = gY.normSq := by
        unfold Su2Quat.conj Su2Quat.normSq
        ring
      rw [su2Quat_normSq_mul, su2Quat_normSq_mul, hConjNorm, hgX, hu, hgY]
      norm_num
    · rw [su2Quat_trace_eq_twice_overlap, su2Quat_trace_eq_twice_overlap]
      exact hInv

/-! ## Section 3: Standard Model `16_L` Hypercharge Moments and Fifth-Moment Lattice Obstruction -/

/-- `SU(2)_L` doublet hypercharges (`8` states: `6` copies of `1/6` from `3 Q_L` plus `2` copies of
    `-1/2` from `L_L`) in one generation of the Standard Model `16_L`. -/
def sm16Doublets : List ℚ :=
  [1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6, -1 / 2, -1 / 2]

/-- `SU(2)_L` singlet hypercharges (`8` states: `3` of `-2/3` from `u_R^c`, `3` of `1/3` from `d_R^c`,
    `1` of `1` from `e_R^c`, `1` of `0` from `nu_R^c`) in one generation of the Standard Model `16_L`. -/
def sm16Singlets : List ℚ :=
  [-2 / 3, -2 / 3, -2 / 3, 1 / 3, 1 / 3, 1 / 3, 1, 0]

/-- Full 1-generation Standard Model `16_L` hypercharge list (`16` states = `8` doublets ++ `8` singlets). -/
def sm16Hypercharges : List ℚ :=
  sm16Doublets ++ sm16Singlets

/-- Pure-cubic anomalous control hypercharge assignment (`sum Y = 0`, `sum Y^3 = -11 / 18 != 0`). -/
def anomalousCubicOnlyHypercharges : List ℚ :=
  [1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6, -2 / 3, -2 / 3, -2 / 3,
   -1 / 2, -1 / 2, 1 / 2, 1 / 2, 1 / 2, 1 / 2]

/-- Linear-plus-cubic anomalous control hypercharge assignment (flipping `e_R^c` from `+1` to `-1`:
    `sum Y = -2 != 0`, `sum Y^3 = -2 != 0`). -/
def anomalousLinearCubicHypercharges : List ℚ :=
  sm16Doublets ++ [-2 / 3, -2 / 3, -2 / 3, 1 / 3, 1 / 3, 1 / 3, -1, 0]

/-- Exact `m`-th rational hypercharge moment `sum_{y in L} y^m`. -/
def hyperchargeMoment (charges : List ℚ) (m : ℕ) : ℚ :=
  (charges.map (fun y => y ^ m)).sum

/-- Vector-like doubling `L ++ L.map (- .)` pairing every Weyl fermion of hypercharge `Y` with an
    opposite-hypercharge partner `-Y`. -/
def vectorLikeDoubling (charges : List ℚ) : List ℚ :=
  charges ++ charges.map (fun y => -y)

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

private lemma vectorLikeDoubling_odd_moment_zero (L : List ℚ) (k : ℕ) :
    hyperchargeMoment (vectorLikeDoubling L) (2 * k + 1) = 0 := by
  unfold hyperchargeMoment vectorLikeDoubling
  rw [List.map_append, List.sum_append, List.map_map]
  have hFun :
      (fun y : ℚ => (-y) ^ (2 * k + 1)) = (fun y : ℚ => -(y ^ (2 * k + 1))) := by
    funext y
    exact neg_pow_odd_rat y k
  have hComp : ((fun y : ℚ => y ^ (2 * k + 1)) ∘ (fun y : ℚ => -y)) =
      (fun y : ℚ => -(y ^ (2 * k + 1))) := hFun
  rw [hComp, list_sum_map_neg_rat L (fun y => y ^ (2 * k + 1))]
  ring

private lemma sm16_exact_moments :
    (sm16Doublets.length = 8 ∧
      sm16Singlets.length = 8 ∧
      sm16Hypercharges.length = 16 ∧
      sm16Hypercharges = sm16Doublets ++ sm16Singlets) ∧
    (hyperchargeMoment sm16Hypercharges 1 = 0 ∧
      hyperchargeMoment sm16Hypercharges 3 = 0) ∧
    (hyperchargeMoment sm16Doublets 1 = 0 ∧
      hyperchargeMoment sm16Singlets 1 = 0) ∧
    (hyperchargeMoment sm16Doublets 3 = -2 / 9 ∧
      hyperchargeMoment sm16Doublets 3 ≠ 0 ∧
      hyperchargeMoment sm16Singlets 3 = 2 / 9 ∧
      hyperchargeMoment sm16Singlets 3 ≠ 0 ∧
      hyperchargeMoment sm16Doublets 3 + hyperchargeMoment sm16Singlets 3 = 0) ∧
    (hyperchargeMoment sm16Doublets 5 = -5 / 81 ∧
      hyperchargeMoment sm16Singlets 5 = 50 / 81 ∧
      hyperchargeMoment sm16Hypercharges 5 = 5 / 9 ∧
      hyperchargeMoment sm16Hypercharges 5 ≠ 0) ∧
    (hyperchargeMoment anomalousCubicOnlyHypercharges 1 = 0 ∧
      hyperchargeMoment anomalousCubicOnlyHypercharges 3 = -11 / 18 ∧
      hyperchargeMoment anomalousCubicOnlyHypercharges 3 ≠ 0 ∧
      hyperchargeMoment anomalousLinearCubicHypercharges 1 = -2 ∧
      hyperchargeMoment anomalousLinearCubicHypercharges 1 ≠ 0 ∧
      hyperchargeMoment anomalousLinearCubicHypercharges 3 = -2 ∧
      hyperchargeMoment anomalousLinearCubicHypercharges 3 ≠ 0) := by
  refine ⟨⟨rfl, rfl, rfl, rfl⟩, ⟨?_, ?_⟩, ⟨?_, ?_⟩, ⟨?_, ?_, ?_, ?_, ?_⟩,
    ⟨?_, ?_, ?_, ?_⟩, ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩⟩
  · unfold hyperchargeMoment sm16Hypercharges sm16Doublets sm16Singlets; norm_num
  · unfold hyperchargeMoment sm16Hypercharges sm16Doublets sm16Singlets; norm_num
  · unfold hyperchargeMoment sm16Doublets; norm_num
  · unfold hyperchargeMoment sm16Singlets; norm_num
  · unfold hyperchargeMoment sm16Doublets; norm_num
  · unfold hyperchargeMoment sm16Doublets; norm_num
  · unfold hyperchargeMoment sm16Singlets; norm_num
  · unfold hyperchargeMoment sm16Singlets; norm_num
  · unfold hyperchargeMoment sm16Doublets sm16Singlets; norm_num
  · unfold hyperchargeMoment sm16Doublets; norm_num
  · unfold hyperchargeMoment sm16Singlets; norm_num
  · unfold hyperchargeMoment sm16Hypercharges sm16Doublets sm16Singlets; norm_num
  · unfold hyperchargeMoment sm16Hypercharges sm16Doublets sm16Singlets; norm_num
  · unfold hyperchargeMoment anomalousCubicOnlyHypercharges; norm_num
  · unfold hyperchargeMoment anomalousCubicOnlyHypercharges; norm_num
  · unfold hyperchargeMoment anomalousCubicOnlyHypercharges; norm_num
  · unfold hyperchargeMoment anomalousLinearCubicHypercharges sm16Doublets; norm_num
  · unfold hyperchargeMoment anomalousLinearCubicHypercharges sm16Doublets; norm_num
  · unfold hyperchargeMoment anomalousLinearCubicHypercharges sm16Doublets; norm_num
  · unfold hyperchargeMoment anomalousLinearCubicHypercharges sm16Doublets; norm_num

/-- **Headline Theorem 3:** Exact 1-generation Standard Model `16_L` hypercharge moment cancellation,
    `SU(2)_L` doublet-versus-singlet cubic mismatch, fifth-moment lattice phase obstruction, and
    general vector-like doubling contrast over `Rat`.
    1. Split into `8` `SU(2)_L` doublets (`6 x 1/6`, `2 x -1/2`) and `8` `SU(2)_L` singlets
       (`3 x -2/3`, `3 x 1/3`, `1 x 1`, `1 x 0`), total `16` Weyl states satisfy exact linear
       (`sum Y = 0`) and cubic (`sum Y^3 = 0`) anomaly cancellation, as well as mixed `SU(2)_L^2 U(1)_Y`
       cancellation (`sum_doublets Y = 0`, `sum_singlets Y = 0`).
    2. Doublet and singlet cubic moments fail to vanish individually (`sum_doublets Y^3 = -2 / 9 != 0`,
       `sum_singlets Y^3 = +2 / 9 != 0`, cancelling only in their sum), explaining algebraically why
       non-Abelian `SU(2)_L x U(1)_Y` lattice backgrounds lift smooth `16_L` phases from `O(g_1^5)`
       to `O(g_1^3)`.
    3. The fifth hypercharge moment is strictly nonzero (`sum_{16_L} Y^5 = 5 / 9 != 0`, decomposing as
       `-5 / 81` on doublets plus `50 / 81` on singlets), producing higher-order `O(g_1^5)` lattice
       phases even on pure `U(1)_Y` backgrounds; paired anomalous controls verify `sum Y = 0, sum Y^3 = -11/18`
       and `sum Y = -2, sum Y^3 = -2`.
    4. Contrasted with the general vector-like doubling theorem: for EVERY finite list `L : List Rat`
       and EVERY `k : Nat`, `sum_{y in L ++ L.map (- .)} y^(2 k + 1) = 0` identically (in particular
       vanishing at `m = 5` where chiral `16_L` yields `5 / 9`). -/
theorem thm_sm16_hypercharge_moment_cancellation_and_fifth_moment_obstruction :
    (sm16Doublets.length = 8 ∧
      sm16Singlets.length = 8 ∧
      sm16Hypercharges.length = 16 ∧
      sm16Hypercharges = sm16Doublets ++ sm16Singlets) ∧
    (hyperchargeMoment sm16Hypercharges 1 = 0 ∧
      hyperchargeMoment sm16Hypercharges 3 = 0) ∧
    (hyperchargeMoment sm16Doublets 1 = 0 ∧
      hyperchargeMoment sm16Singlets 1 = 0) ∧
    (hyperchargeMoment sm16Doublets 3 = -2 / 9 ∧
      hyperchargeMoment sm16Doublets 3 ≠ 0 ∧
      hyperchargeMoment sm16Singlets 3 = 2 / 9 ∧
      hyperchargeMoment sm16Singlets 3 ≠ 0 ∧
      hyperchargeMoment sm16Doublets 3 + hyperchargeMoment sm16Singlets 3 = 0) ∧
    (hyperchargeMoment sm16Doublets 5 = -5 / 81 ∧
      hyperchargeMoment sm16Singlets 5 = 50 / 81 ∧
      hyperchargeMoment sm16Hypercharges 5 = 5 / 9 ∧
      hyperchargeMoment sm16Hypercharges 5 ≠ 0) ∧
    (hyperchargeMoment anomalousCubicOnlyHypercharges 1 = 0 ∧
      hyperchargeMoment anomalousCubicOnlyHypercharges 3 = -11 / 18 ∧
      hyperchargeMoment anomalousCubicOnlyHypercharges 3 ≠ 0 ∧
      hyperchargeMoment anomalousLinearCubicHypercharges 1 = -2 ∧
      hyperchargeMoment anomalousLinearCubicHypercharges 1 ≠ 0 ∧
      hyperchargeMoment anomalousLinearCubicHypercharges 3 = -2 ∧
      hyperchargeMoment anomalousLinearCubicHypercharges 3 ≠ 0) ∧
    ((∀ (L : List ℚ) (k : ℕ), hyperchargeMoment (vectorLikeDoubling L) (2 * k + 1) = 0) ∧
      (∀ k : ℕ, hyperchargeMoment (vectorLikeDoubling sm16Hypercharges) (2 * k + 1) = 0) ∧
      hyperchargeMoment (vectorLikeDoubling sm16Hypercharges) 5 ≠
        hyperchargeMoment sm16Hypercharges 5) := by
  obtain ⟨hLens, hTot, hMixed, hCubicSplit, hFifth, hAnom⟩ := sm16_exact_moments
  refine ⟨hLens, hTot, hMixed, hCubicSplit, hFifth, hAnom,
    vectorLikeDoubling_odd_moment_zero,
    fun k => vectorLikeDoubling_odd_moment_zero sm16Hypercharges k, ?_⟩
  rw [vectorLikeDoubling_odd_moment_zero sm16Hypercharges 2, hFifth.2.2.1]
  norm_num

end IsometricBranchingGaugeAndThermodynamicD4SMG
end Vibe

end

end
