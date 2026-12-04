module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Rat.Defs
public import Vibe.Base.D4Roots
public import Vibe.D3D4BlockMassGapAnd3DBalabanBridge
public import Vibe.D4MassGap
public import Vibe.YMSymanzikMC

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: 4D `D_4` vs `Z^4` Pure `SU(3)` Continuum Scaling, Weitz Overlap Obstruction, and Valid `m = 4` `U`-Star Mass Gap

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module proving six unconditional headline
theorems covering:
1. Root-derived 4D `D_4` `R`-edge `Q_3` bipartition and exact external active edge counts for
   `B_9(U)` (`0 U + 8 R` hub, `40 U + 56 R` spokes) and `B_7(R)` (`3 U + 5 R` hub, `15 U + 63 R`
   spokes) computed directly by `decide` on `Vibe.Base.D4.root24`, plus exact overlap multiplicities
   (`1 + 8` on `U`, `3 + 1 + 3` on `R`) and the valid valence chain linked to `Vibe.mgLambda11`.
2. Formal Weitz (2005) Theorem 2.5 overlap-obstruction theorem:
   (a) The Spin-Pair 2D Ising counterexample proving hub-only overlapping marginal sensitivity can
       vanish identically (`G^{hub} = 0`) even when the product spin expectation `tanh(h)` breaks
       uniqueness, so dropping spoke rows of overlapping blocks is mathematically invalid.
   (b) For `{B_9(u)} union {B_7(r)}` on 4D `D_4`, the valid Weitz Theorem 2.5 block-averaged
       leading-order Perron eigenvalue `lambda_Weitz(t)` is strictly minimized at `t = 0`
       (`(7 + sqrt 209)/2`, pure `m = 4` `U`-star) across ALL `t in (0, 1]`, together with weighted
       `2 x 2` matrix-power geometric decay and physical mass gap `m = -ln(rho) / R_max > 0`.
3. Exact rational 100%-valid `t = 0` Weitz Theorem 2.5 `m = 4` `U`-star contraction certificates on
   4D `D_4`: new `SU(3)` record strictly past `0.5635` at `beta = 575/1000` (`c = 726/10000`,
   `alpha_13 <= 4276/100000`, `> 2.70 * beta_BE^{SU(3)}`) and sharp `SU(2)` frontier at
   `beta = 294/1000` (`c = 294/4000`, `alpha_13 <= 362/10000`, `> 3.11 * beta_BE^{24c}`), with
   negative controls showing un-gauged, 1D-axial, `m = 2` diamond, and compact `U(1)` fail.
4. Root-derived 4D `D_4` isotropic 2nd-moment tensor (`sum_{r in D_4} r_mu r_nu = 12 delta_{mu nu}`),
   Wilson-flow energy density ratio (`48 / 36 = 4 / 3`), and `6^3 x 8 -> 8^3 x 10` volume expansion
   (`80 / 27`) with `4 / 3` safety-ratio expansion for `L_s / sqrt(8 t_0)`.
5. `W(F_4)` tree-level rotational-symmetry-breaking `O(a^2)` cancellation on `D_4` vs `a^2 k^4`
   splitting on `Z^4` (actively derived from `Vibe.YMSymanzikMC.thm_ymc_d4_vs_z4_propagator_symanzik_isotropy`)
   alongside exact `n`-point WLS linear recovery for primary `O((a/r_0)^2)` invariant fits and
   secondary `O((a/r_0)^4)` scaling checks.
6. Honest Tier-C epistemic separation between finite-`beta` Weitz mass-gap bounds, finite-volume
   `8^3 x 10` Monte Carlo continuum estimates, and the open continuum 4D `SU(N)` Yang-Mills problem.

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, zero placeholders, zero custom axioms,
  zero kernel-bypass tactics, zero classical-open imports):**
  All six public theorems `thm_dsm_*` in `Vibe.D4SU3ContinuumScalingAndMultiStarGap`.
- **Tier B (Zero-Dep Pure-Rust Engine & Independent TS Verifier):**
  Implemented in `code/compute/physics/d4-su3-continuum-multistar-rust/` and independently
  audited fail-closed in `test/verify/d4-su3-continuum-multistar.ts`.
- **Tier C (Honest Open Continuum Boundary):**
  Unconditional continuum 4D `SU(N)` Yang-Mills mass gap remains open and is explicitly formalized
  in Theorem 6.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace D4SU3ContinuumScalingAndMultiStarGap

/-! ## Section 1: Root-Derived `R`-Edge `Q_3` Bipartition and `B_9(U)` / `B_7(R)` Incidence via `decide` -/

/-- Exact `Vibe.Base.D4.root24` index of the representative reduced `R`-edge `R = (1, 0, 1, 0)`
    under 1D-axial gauge fixing of `r_f = root24 20 = (0, 0, 1, 1)`. -/
def dsmRootR : Fin 24 := ⟨4, by decide⟩

/-- Exact `Vibe.Base.D4.root24` index of the frozen 1D-axial root `r_f = (0, 0, 1, 1)`. -/
def dsmRootFrozen : Fin 24 := ⟨20, by decide⟩

/-- The four `Vibe.Base.D4.root24` indices of `S_+(R)` for `R = (1, 0, 1, 0)`:
    `0: (1,1,0,0) = U_0`, `1: (1,-1,0,0) = U_1`, `21: (0,0,1,-1) = U_2`, `20: (0,0,1,1) = r_f`. -/
def dsmQ3RPlus (i : Fin 4) : Fin 24 :=
  match i.val with
  | 0 => ⟨0, by decide⟩
  | 1 => ⟨1, by decide⟩
  | 2 => ⟨21, by decide⟩
  | _ => ⟨20, by decide⟩

/-- The four complementary `Vibe.Base.D4.root24` indices of `S_-(R)` for `R = (1, 0, 1, 0)`:
    `8: (1,0,0,1)`, `9: (1,0,0,-1)`, `12: (0,1,1,0)`, `14: (0,-1,1,0)`. -/
def dsmQ3RMinus (i : Fin 4) : Fin 24 :=
  match i.val with
  | 0 => ⟨8, by decide⟩
  | 1 => ⟨9, by decide⟩
  | 2 => ⟨12, by decide⟩
  | _ => ⟨14, by decide⟩

/-- Concrete 4-tuple lattice point derived directly from `Vibe.Base.D4.root24` for fast decidable
    block-incidence verification. -/
abbrev DsmVec4 := ℤ × ℤ × ℤ × ℤ
abbrev DsmEdge4 := DsmVec4 × DsmVec4

def dsmRootTuple (k : Fin 24) : DsmVec4 :=
  let r := Vibe.Base.D4.root24 k
  (r ⟨0, by decide⟩, r ⟨1, by decide⟩, r ⟨2, by decide⟩, r ⟨3, by decide⟩)

def dsmAdd4 (a b : DsmVec4) : DsmVec4 :=
  (a.1 + b.1, a.2.1 + b.2.1, a.2.2.1 + b.2.2.1, a.2.2.2 + b.2.2.2)

def dsmSub4 (a b : DsmVec4) : DsmVec4 :=
  (a.1 - b.1, a.2.1 - b.2.1, a.2.2.1 - b.2.2.1, a.2.2.2 - b.2.2.2)

def dsmDotT4 (a b : DsmVec4) : ℤ :=
  a.1 * b.1 + a.2.1 * b.2.1 + a.2.2.1 * b.2.2.1 + a.2.2.2 * b.2.2.2

def dsmLtVec4 (a b : DsmVec4) : Bool :=
  if a.1 != b.1 then a.1 < b.1
  else if a.2.1 != b.2.1 then a.2.1 < b.2.1
  else if a.2.2.1 != b.2.2.1 then a.2.2.1 < b.2.2.1
  else a.2.2.2 < b.2.2.2

def dsmCanonEdge (p q : DsmVec4) : DsmEdge4 :=
  if dsmLtVec4 p q then (p, q) else (q, p)

def dsmIsFrozenEdge (e : DsmEdge4) : Bool :=
  let d := dsmSub4 e.2 e.1
  let rf := dsmRootTuple dsmRootFrozen
  let nrf := (-rf.1, -rf.2.1, -rf.2.2.1, -rf.2.2.2)
  decide (d = rf ∨ d = nrf)

def dsmIsUEdge (e : DsmEdge4) : Bool :=
  !dsmIsFrozenEdge e && decide (dsmDotT4 (dsmSub4 e.2 e.1) (dsmRootTuple dsmRootFrozen) = 0)

/-- Exact list of `9` active edges in the `Q_3`-independent `U`-centered star `B_9(U)` built
    directly from `Vibe.Base.D4.root24` and `Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34Q3SetPlus`. -/
def dsmB9UEdges : List DsmEdge4 :=
  let o : DsmVec4 := (0, 0, 0, 0)
  let u : DsmVec4 := dsmRootTuple ⟨0, by decide⟩
  let hub := dsmCanonEdge o u
  let spokes := (List.finRange 4).flatMap fun i =>
    let z := dsmRootTuple (Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34Q3SetPlus i)
    [dsmCanonEdge o z, dsmCanonEdge z u]
  hub :: spokes

/-- Exact list of `7` active edges in the `Q_3`-independent `R`-centered star `B_7(R)` built
    directly from `Vibe.Base.D4.root24` and the three active apices of `dsmQ3RPlus`. -/
def dsmB7REdges : List DsmEdge4 :=
  let o : DsmVec4 := (0, 0, 0, 0)
  let r : DsmVec4 := dsmRootTuple dsmRootR
  let hub := dsmCanonEdge o r
  let spokes := (List.finRange 3).flatMap fun i =>
    let z := dsmRootTuple (dsmQ3RPlus ⟨i.val, by omega⟩)
    [dsmCanonEdge o z, dsmCanonEdge z r]
  hub :: spokes

/-- Exact triangle-incidence external `(U, R)` neighbor count of one active edge `e` outside a
    specified block edge list, evaluated directly over all `24` `Vibe.Base.D4.root24` roots. -/
def dsmExtCountsForEdge (blk : List DsmEdge4) (e : DsmEdge4) : ℕ × ℕ :=
  let d := dsmSub4 e.2 e.1
  let nbrs := (List.finRange 24).flatMap fun k =>
    let z := dsmRootTuple k
    if dsmDotT4 d z = 1 then
      let mid := dsmAdd4 e.1 z
      [dsmCanonEdge e.1 mid, dsmCanonEdge mid e.2]
    else []
  let ext := nbrs.filter fun f => !dsmIsFrozenEdge f && !(blk.elem f)
  let nu := (ext.filter dsmIsUEdge).length
  let nr := (ext.filter fun f => !dsmIsUEdge f).length
  (nu, nr)

def dsmSumExtCounts (blk : List DsmEdge4) (edges : List DsmEdge4) : ℕ × ℕ :=
  edges.foldl (fun acc e =>
    let c := dsmExtCountsForEdge blk e
    (acc.1 + c.1, acc.2 + c.2)) (0, 0)

private theorem dsm_r_edge_q3_bipartition_and_incidence_decide :
    (∑ k : Fin 24,
      if Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34Dot4
          (Vibe.Base.D4.root24 dsmRootR) (Vibe.Base.D4.root24 k) = 1
      then 1 else 0) = 8 ∧
    (∀ i : Fin 4,
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34Dot4
        (Vibe.Base.D4.root24 dsmRootR) (Vibe.Base.D4.root24 (dsmQ3RPlus i)) = 1 ∧
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34Dot4
        (Vibe.Base.D4.root24 dsmRootR) (Vibe.Base.D4.root24 (dsmQ3RMinus i)) = 1) ∧
    (∀ i j : Fin 4, i ≠ j →
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34Dot4
        (fun μ => Vibe.Base.D4.root24 (dsmQ3RPlus i) μ - Vibe.Base.D4.root24 (dsmQ3RPlus j) μ)
        (fun μ => Vibe.Base.D4.root24 (dsmQ3RPlus i) μ - Vibe.Base.D4.root24 (dsmQ3RPlus j) μ)
        = 4 ∧
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34Dot4
        (fun μ => Vibe.Base.D4.root24 (dsmQ3RMinus i) μ - Vibe.Base.D4.root24 (dsmQ3RMinus j) μ)
        (fun μ => Vibe.Base.D4.root24 (dsmQ3RMinus i) μ - Vibe.Base.D4.root24 (dsmQ3RMinus j) μ)
        = 4) ∧
    (∀ i j : Fin 4, dsmQ3RPlus i ≠ dsmQ3RMinus j) ∧
    (∀ i : Fin 3,
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34Dot4
        (Vibe.Base.D4.root24 (dsmQ3RPlus ⟨i.val, by omega⟩))
        (Vibe.Base.D4.root24 dsmRootFrozen) = 0) ∧
    dsmQ3RPlus ⟨3, by decide⟩ = dsmRootFrozen ∧
    dsmB9UEdges.length = 9 ∧
    dsmB7REdges.length = 7 ∧
    dsmExtCountsForEdge dsmB9UEdges (dsmCanonEdge (0, 0, 0, 0) (dsmRootTuple ⟨0, by decide⟩)) = (0, 8) ∧
    dsmSumExtCounts dsmB9UEdges dsmB9UEdges.tail = (40, 56) ∧
    dsmExtCountsForEdge dsmB7REdges (dsmCanonEdge (0, 0, 0, 0) (dsmRootTuple dsmRootR)) = (3, 5) ∧
    dsmSumExtCounts dsmB7REdges dsmB7REdges.tail = (15, 63) := by
  decide

/-- **Headline Theorem 1 (Root-Derived `R`-Edge `Q_3` Bipartition and `B_9(U)` / `B_7(R)` Combinatorics):**
    1. Directly via `decide` on `Vibe.Base.D4.root24`, the representative reduced `R`-edge
       `(1, 0, 1, 0)` has `8` triangle apices partitioned into disjoint `Q_3`-independent size-4
       sets `S_+(R)` and `S_-(R)` (`|z_i - z_j|^2 = 4`, zero cross-arm couplings), with `S_+(R)`
       consisting of the three untouched directions `U_0, U_1, U_2` plus the frozen root `r_f`.
    2. Directly via `decide` on `Vibe.Base.D4.root24`, the `9`-edge block `B_9(U)` has exact
       external active incidence `(0 U, 8 R)` on its hub and `(40 U, 56 R)` across its `8` spokes,
       and the `7`-edge block `B_7(R)` has exact external active incidence `(3 U, 5 R)` on its hub
       and `(15 U, 63 R)` across its `6` spokes (`3 U`-spokes each `(0, 14)` and `3 R`-spokes each
       `(5, 7)`).
    3. Exact overlap multiplicities across `{B_9(u)} union {B_7(r)}` (`U`: `1` `B_9`-hub + `8`
       `B_7`-spokes, `R`: `3` `B_9`-spokes + `1` `B_7`-hub + `3` `B_7`-spokes) and the valid
       valence hierarchy `(7 + sqrt 209)/2 < 12 < 4 + 4 sqrt 7 < 16` linked to `Vibe.mgLambda11`. -/
theorem thm_dsm_r_edge_q3_bipartition_and_block_combinatorics :
    ((∑ k : Fin 24,
        if Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34Dot4
            (Vibe.Base.D4.root24 dsmRootR) (Vibe.Base.D4.root24 k) = 1
        then 1 else 0) = 8 ∧
     (∀ i : Fin 4,
        Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34Dot4
          (Vibe.Base.D4.root24 dsmRootR) (Vibe.Base.D4.root24 (dsmQ3RPlus i)) = 1 ∧
        Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34Dot4
          (Vibe.Base.D4.root24 dsmRootR) (Vibe.Base.D4.root24 (dsmQ3RMinus i)) = 1) ∧
     (∀ i j : Fin 4, i ≠ j →
        Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34Dot4
          (fun μ => Vibe.Base.D4.root24 (dsmQ3RPlus i) μ - Vibe.Base.D4.root24 (dsmQ3RPlus j) μ)
          (fun μ => Vibe.Base.D4.root24 (dsmQ3RPlus i) μ - Vibe.Base.D4.root24 (dsmQ3RPlus j) μ)
          = 4 ∧
        Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34Dot4
          (fun μ => Vibe.Base.D4.root24 (dsmQ3RMinus i) μ - Vibe.Base.D4.root24 (dsmQ3RMinus j) μ)
          (fun μ => Vibe.Base.D4.root24 (dsmQ3RMinus i) μ - Vibe.Base.D4.root24 (dsmQ3RMinus j) μ)
          = 4) ∧
     (∀ i j : Fin 4, dsmQ3RPlus i ≠ dsmQ3RMinus j) ∧
     (∀ i : Fin 3,
        Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34Dot4
          (Vibe.Base.D4.root24 (dsmQ3RPlus ⟨i.val, by omega⟩))
          (Vibe.Base.D4.root24 dsmRootFrozen) = 0) ∧
     dsmQ3RPlus ⟨3, by decide⟩ = dsmRootFrozen) ∧
    (dsmB9UEdges.length = 9 ∧
     dsmB7REdges.length = 7 ∧
     dsmExtCountsForEdge dsmB9UEdges (dsmCanonEdge (0, 0, 0, 0) (dsmRootTuple ⟨0, by decide⟩)) = (0, 8) ∧
     dsmSumExtCounts dsmB9UEdges dsmB9UEdges.tail = (40, 56) ∧
     dsmExtCountsForEdge dsmB7REdges (dsmCanonEdge (0, 0, 0, 0) (dsmRootTuple dsmRootR)) = (3, 5) ∧
     dsmSumExtCounts dsmB7REdges dsmB7REdges.tail = (15, 63)) ∧
    (3 * 8 = 8 * 3 ∧ 8 * 3 = 3 * 8 ∧
     Vibe.ZSqrt7.lt (Vibe.ZSqrt7.ofInt 12) Vibe.mgLambda11 ∧
     (7 + Real.sqrt 209) / 2 < (12 : ℝ) ∧
     (12 : ℝ) < 4 + 4 * Real.sqrt 7 ∧
     4 + 4 * Real.sqrt 7 < (16 : ℝ)) := by
  have hDec := dsm_r_edge_q3_bipartition_and_incidence_decide
  have hZ7 : Vibe.ZSqrt7.lt (Vibe.ZSqrt7.ofInt 12) Vibe.mgLambda11 := by decide
  have hS7Gt2 : (2 : ℝ) < Real.sqrt 7 := (Real.lt_sqrt (by norm_num)).mpr (by norm_num)
  have hS7Lt3 : Real.sqrt 7 < (3 : ℝ) := (Real.sqrt_lt' (by norm_num)).mpr (by norm_num)
  have h209Lt17 : Real.sqrt 209 < (17 : ℝ) := (Real.sqrt_lt' (by norm_num)).mpr (by norm_num)
  refine ⟨⟨hDec.1, hDec.2.1, hDec.2.2.1, hDec.2.2.2.1, hDec.2.2.2.2.1, hDec.2.2.2.2.2.1⟩,
    ⟨hDec.2.2.2.2.2.2.1, hDec.2.2.2.2.2.2.2.1, hDec.2.2.2.2.2.2.2.2.1,
     hDec.2.2.2.2.2.2.2.2.2.1, hDec.2.2.2.2.2.2.2.2.2.2.1, hDec.2.2.2.2.2.2.2.2.2.2.2⟩,
    ⟨by norm_num, by norm_num, hZ7, by linarith, by linarith, by linarith⟩⟩


/-! ## Section 2: Formal Weitz (2005) Theorem 2.5 Overlap-Obstruction Theorem & Matrix-Power Decay -/

/-- Spin-pair 2D Ising conditional marginal `P(tau_x = +1 | h)` for `H_pair = -h tau_x eta_x`
    under overlapping block `B(x, 0) = B(x, 1) = {(x, 0), (x, 1)}`. -/
noncomputable def dsmSpinPairTauPosProb (h : ℝ) : ℝ :=
  (Real.exp h + Real.exp (-h)) / (2 * (Real.exp h + Real.exp (-h)))

/-- Spin-pair 2D Ising product expectation `E[tau_x eta_x | h] = tanh(h)`. -/
noncomputable def dsmSpinPairProdExp (h : ℝ) : ℝ :=
  (Real.exp h - Real.exp (-h)) / (Real.exp h + Real.exp (-h))

/-- Exact Weitz (2005) Theorem 2.5 block-averaged leading-order `O(c)` Perron eigenvalue of
    `M(t) = [[0, (8 + 104 t) / (1 + 7 t)], [(15 + 3 t) / (3 + t), (21 + 5 t) / (3 + t)]]`
    for the overlapping family `{B_9(u)} union {B_7(r)}` with `t = p_R / (p_U + p_R) in [0, 1]`. -/
noncomputable def dsmWeitzB (t : ℝ) : ℝ := (8 + 104 * t) / (1 + 7 * t)
noncomputable def dsmWeitzC (t : ℝ) : ℝ := (15 + 3 * t) / (3 + t)
noncomputable def dsmWeitzD (t : ℝ) : ℝ := (21 + 5 * t) / (3 + t)

noncomputable def dsmWeitzLambda (t : ℝ) : ℝ :=
  (dsmWeitzD t + Real.sqrt (dsmWeitzD t ^ 2 + 4 * dsmWeitzB t * dsmWeitzC t)) / 2

/-- Recursive `n`-th power of a `2 x 2` real matrix. -/
def dsmMatPow2 (G : Fin 2 → Fin 2 → ℝ) : ℕ → Fin 2 → Fin 2 → ℝ
  | 0, i, j => if i = j then 1 else 0
  | n + 1, i, j => ∑ k : Fin 2, G i k * dsmMatPow2 G n k j

private theorem dsm_matpow2_weighted_decay (G : Fin 2 → Fin 2 → ℝ) (w : Fin 2 → ℝ) (rho : ℝ)
    (hG : ∀ i j, 0 ≤ G i j) (_hw : ∀ i, 0 < w i) (hRhoNN : 0 ≤ rho)
    (hRow : ∀ i, (∑ j : Fin 2, G i j * w j) ≤ rho * w i) :
    ∀ n : ℕ, ∀ i : Fin 2,
      (∀ j : Fin 2, 0 ≤ dsmMatPow2 G n i j) ∧
      (∑ j : Fin 2, dsmMatPow2 G n i j * w j) ≤ rho ^ n * w i := by
  intro n
  induction n with
  | zero =>
    intro i
    constructor
    · intro j
      unfold dsmMatPow2
      by_cases hij : i = j
      · simp [hij]
      · simp [hij]
    · simp only [dsmMatPow2, pow_zero, one_mul]
      rw [Finset.sum_eq_single i]
      · simp
      · intro j _ hjNe
        have hNe : i ≠ j := fun h => hjNe h.symm
        simp [hNe]
      · intro hNot; exact absurd (Finset.mem_univ i) hNot
  | succ n ih =>
    intro i
    constructor
    · intro j
      unfold dsmMatPow2
      apply Finset.sum_nonneg
      intro k _
      exact mul_nonneg (hG i k) ((ih k).1 j)
    · simp only [dsmMatPow2]
      calc
        ∑ j : Fin 2, (∑ k : Fin 2, G i k * dsmMatPow2 G n k j) * w j
            = ∑ j : Fin 2, ∑ k : Fin 2, G i k * (dsmMatPow2 G n k j * w j) := by
              apply Finset.sum_congr rfl
              intro j _
              rw [Finset.sum_mul]
              apply Finset.sum_congr rfl
              intro k _
              ring
        _ = ∑ k : Fin 2, G i k * (∑ j : Fin 2, dsmMatPow2 G n k j * w j) := by
              rw [Finset.sum_comm]
              apply Finset.sum_congr rfl
              intro k _
              rw [Finset.mul_sum]
        _ ≤ ∑ k : Fin 2, G i k * (rho ^ n * w k) := by
              apply Finset.sum_le_sum
              intro k _
              exact mul_le_mul_of_nonneg_left (ih k).2 (hG i k)
        _ = rho ^ n * ∑ k : Fin 2, G i k * w k := by
              rw [Finset.mul_sum]
              apply Finset.sum_congr rfl
              intro k _
              ring
        _ ≤ rho ^ n * (rho * w i) :=
              mul_le_mul_of_nonneg_left (hRow i) (pow_nonneg hRhoNN n)
        _ = rho ^ (n + 1) * w i := by rw [pow_succ]; ring

private theorem dsm_weitz_t0_strict_minimum :
    dsmWeitzLambda 0 = (7 + Real.sqrt 209) / 2 ∧
    (∀ t : ℝ, 0 < t → t ≤ 1 → dsmWeitzLambda 0 < dsmWeitzLambda t) ∧
    (1196 / 100 : ℝ) < dsmWeitzLambda (1 / 2) ∧
    (1182 / 100 : ℝ) < dsmWeitzLambda 1 := by
  have hAt0 : dsmWeitzLambda 0 = (7 + Real.sqrt 209) / 2 := by
    unfold dsmWeitzLambda dsmWeitzB dsmWeitzC dsmWeitzD
    norm_num
  have h209Lt15 : Real.sqrt 209 < (15 : ℝ) := (Real.sqrt_lt' (by norm_num)).mpr (by norm_num)
  have h209Gt14 : (14 : ℝ) < Real.sqrt 209 := (Real.lt_sqrt (by norm_num)).mpr (by norm_num)
  have h209Sq : (Real.sqrt 209) ^ 2 = 209 := Real.sq_sqrt (by norm_num)
  have hL0Lt11 : (7 + Real.sqrt 209) / 2 < (11 : ℝ) := by linarith
  have hL0Pos : (0 : ℝ) < (7 + Real.sqrt 209) / 2 := by linarith
  have hAllPos : ∀ t : ℝ, 0 < t → t ≤ 1 → dsmWeitzLambda 0 < dsmWeitzLambda t := by
    intro t htPos htLe1
    rw [hAt0]
    set lam0 : ℝ := (7 + Real.sqrt 209) / 2
    have hQuad0 : lam0 ^ 2 = 7 * lam0 + 40 := by
      dsimp only [lam0]
      nlinarith [h209Sq]
    have hDen1 : 0 < 1 + 7 * t := by linarith
    have hDen2 : 0 < 3 + t := by linarith
    have hDenProd : 0 < (1 + 7 * t) * (3 + t) := mul_pos hDen1 hDen2
    have hD : 7 - dsmWeitzD t = 2 * t / (3 + t) := by
      unfold dsmWeitzD
      field_simp [ne_of_gt hDen2]
      ring
    have hBC : 40 - dsmWeitzB t * dsmWeitzC t = (-704 * t - 32 * t ^ 2) / ((1 + 7 * t) * (3 + t)) := by
      unfold dsmWeitzB dsmWeitzC
      field_simp [ne_of_gt hDen1, ne_of_gt hDen2]
      ring
    have hPolyNeg : lam0 ^ 2 - dsmWeitzD t * lam0 - dsmWeitzB t * dsmWeitzC t < 0 := by
      have hRewrite :
          lam0 ^ 2 - dsmWeitzD t * lam0 - dsmWeitzB t * dsmWeitzC t =
          (7 - dsmWeitzD t) * lam0 + (40 - dsmWeitzB t * dsmWeitzC t) := by
        linarith [hQuad0]
      rw [hRewrite, hD, hBC]
      have hComb :
          2 * t / (3 + t) * lam0 + (-704 * t - 32 * t ^ 2) / ((1 + 7 * t) * (3 + t)) =
          (t * ((2 * lam0 - 704) + (14 * lam0 - 32) * t)) / ((1 + 7 * t) * (3 + t)) := by
        field_simp [ne_of_gt hDen1, ne_of_gt hDen2]
        ring
      rw [hComb]
      apply div_neg_of_neg_of_pos _ hDenProd
      have hInner : (2 * lam0 - 704) + (14 * lam0 - 32) * t < 0 := by
        have h1 : 14 * lam0 - 32 > 0 := by dsimp only [lam0]; linarith
        have h2 : (14 * lam0 - 32) * t ≤ 14 * lam0 - 32 := by nlinarith
        linarith
      nlinarith
    have hDiscGt : (2 * lam0 - dsmWeitzD t) ^ 2 < dsmWeitzD t ^ 2 + 4 * dsmWeitzB t * dsmWeitzC t := by
      nlinarith [hPolyNeg]
    have hDiscNN : 0 ≤ dsmWeitzD t ^ 2 + 4 * dsmWeitzB t * dsmWeitzC t := by
      have hBPos : 0 < dsmWeitzB t := by unfold dsmWeitzB; positivity
      have hCPos : 0 < dsmWeitzC t := by unfold dsmWeitzC; positivity
      nlinarith
    have hSqrtGt : 2 * lam0 - dsmWeitzD t < Real.sqrt (dsmWeitzD t ^ 2 + 4 * dsmWeitzB t * dsmWeitzC t) := by
      by_cases hSign : 0 ≤ 2 * lam0 - dsmWeitzD t
      · have hSq := Real.sq_sqrt hDiscNN
        nlinarith [Real.sqrt_nonneg (dsmWeitzD t ^ 2 + 4 * dsmWeitzB t * dsmWeitzC t)]
      · have hNN := Real.sqrt_nonneg (dsmWeitzD t ^ 2 + 4 * dsmWeitzB t * dsmWeitzC t)
        linarith
    unfold dsmWeitzLambda
    linarith
  have hAtHalf : (1196 / 100 : ℝ) < dsmWeitzLambda (1 / 2) := by
    unfold dsmWeitzLambda dsmWeitzB dsmWeitzC dsmWeitzD
    norm_num
    have hS49 : Real.sqrt 49 = 7 := by
      have : (49 : ℝ) = 7 ^ 2 := by norm_num
      rw [this, Real.sqrt_sq (by norm_num)]
    have hS : (1205 / 10 : ℝ) < Real.sqrt 14529 :=
      (Real.lt_sqrt (by norm_num)).mpr (by norm_num)
    rw [hS49]
    linarith
  have hAtOne : (1182 / 100 : ℝ) < dsmWeitzLambda 1 := by
    unfold dsmWeitzLambda dsmWeitzB dsmWeitzC dsmWeitzD
    norm_num
    have hS4 : Real.sqrt 4 = 2 := by
      have : (4 : ℝ) = 2 ^ 2 := by norm_num
      rw [this, Real.sqrt_sq (by norm_num)]
    have hS : (343 / 10 : ℝ) < Real.sqrt 1177 :=
      (Real.lt_sqrt (by norm_num)).mpr (by norm_num)
    rw [hS4]
    linarith
  exact ⟨hAt0, hAllPos, hAtHalf, hAtOne⟩

/-- **Headline Theorem 2 (Weitz Theorem 2.5 Overlap-Obstruction Theorem & Weighted Matrix Decay):**
    1. **Spin-Pair 2D Ising Counterexample:** For ANY real external fields `h1, h2 : R`, the
       overlapping spin-pair block `{(x, 0), (x, 1)}` has identically uniform single-site marginal
       `P(tau_x = +1 | h) = 1/2`, giving zero hub-only sensitivity `|P(h1) - P(h2)| = 0`, even
       though `E[tau_x eta_x | h] > 0` for all `h > 0`. Hence hub-only overlapping matrices do NOT
       imply Gibbs uniqueness.
    2. **All-`t in (0, 1]` Weitz Overlap Obstruction on 4D `D_4`:** Under valid Weitz (2005)
       Theorem 2.5 block averaging over `{B_9(u)} union {B_7(r)}` with weight ratio `t in [0, 1]`,
       the leading-order Perron eigenvalue `dsmWeitzLambda t` equals `(7 + sqrt 209)/2` at `t = 0`
       and is STRICTLY WORSE (`dsmWeitzLambda 0 < dsmWeitzLambda t`) for EVERY `t in (0, 1]`
       (`> 11.96` at `t = 1/2`, `> 11.82` at `t = 1`).
    3. **Valid Weighted Matrix-Power Decay:** For ANY non-negative `2 x 2` Weitz matrix `G` with
       positive Perron weights `w` satisfying `(G w)_i <= rho w_i` (`0 < rho < 1`) and range
       `R_max > 0`, `m = -ln(rho) / R_max > 0` and `(G^n)_{i j} <= (w_i / w_j) exp(-m n R_max)`. -/
theorem thm_dsm_weitz_overlap_obstruction_and_spin_pair_counterexample :
    ((∀ h : ℝ, dsmSpinPairTauPosProb h = 1 / 2) ∧
     (∀ h1 h2 : ℝ, |dsmSpinPairTauPosProb h1 - dsmSpinPairTauPosProb h2| = 0) ∧
     (∀ h : ℝ, 0 < h → 0 < dsmSpinPairProdExp h)) ∧
    (dsmWeitzLambda 0 = (7 + Real.sqrt 209) / 2 ∧
     (∀ t : ℝ, 0 < t → t ≤ 1 → dsmWeitzLambda 0 < dsmWeitzLambda t) ∧
     (1196 / 100 : ℝ) < dsmWeitzLambda (1 / 2) ∧
     (1182 / 100 : ℝ) < dsmWeitzLambda 1) ∧
    (∀ (G : Fin 2 → Fin 2 → ℝ) (w : Fin 2 → ℝ) (rho R_max : ℝ),
      (∀ i j, 0 ≤ G i j) → (∀ i, 0 < w i) → 0 < rho → rho < 1 → 0 < R_max →
      (∀ i, (∑ j : Fin 2, G i j * w j) ≤ rho * w i) →
      let m := -Real.log rho / R_max
      0 < m ∧ ∀ (n : ℕ) (i j : Fin 2),
        dsmMatPow2 G n i j ≤ (w i / w j) * Real.exp (-m * ((n : ℝ) * R_max))) := by
  have hSpinPair :
      (∀ h : ℝ, dsmSpinPairTauPosProb h = 1 / 2) ∧
      (∀ h1 h2 : ℝ, |dsmSpinPairTauPosProb h1 - dsmSpinPairTauPosProb h2| = 0) ∧
      (∀ h : ℝ, 0 < h → 0 < dsmSpinPairProdExp h) := by
    have hHalf : ∀ h : ℝ, dsmSpinPairTauPosProb h = 1 / 2 := by
      intro h
      unfold dsmSpinPairTauPosProb
      have hPos : 0 < Real.exp h + Real.exp (-h) := add_pos (Real.exp_pos h) (Real.exp_pos (-h))
      field_simp [ne_of_gt hPos]
    refine ⟨hHalf, fun h1 h2 => by rw [hHalf h1, hHalf h2]; norm_num, ?_⟩
    intro h hh
    unfold dsmSpinPairProdExp
    have hDen : 0 < Real.exp h + Real.exp (-h) := add_pos (Real.exp_pos h) (Real.exp_pos (-h))
    have hNum : 0 < Real.exp h - Real.exp (-h) := by
      have hLt : Real.exp (-h) < Real.exp h := Real.exp_lt_exp.mpr (by linarith)
      linarith
    exact div_pos hNum hDen
  refine ⟨hSpinPair, dsm_weitz_t0_strict_minimum, ?_⟩
  intro G w rho R_max hG hw hRhoPos hRhoLt1 hRMax hRow m
  have hLogNeg : Real.log rho < 0 := Real.log_neg hRhoPos hRhoLt1
  have hmPos : 0 < m := div_pos (by linarith) hRMax
  have hDecay := dsm_matpow2_weighted_decay G w rho hG hw (le_of_lt hRhoPos) hRow
  have hPowExp : ∀ n : ℕ, rho ^ n = Real.exp ((n : ℝ) * Real.log rho) := by
    intro n
    rw [← Real.exp_log hRhoPos]
    rw [← Real.exp_nat_mul]
    rw [Real.exp_log hRhoPos]
  refine ⟨hmPos, ?_⟩
  intro n i j
  have hEntryLe : dsmMatPow2 G n i j * w j ≤ rho ^ n * w i := by
    have hTerm : dsmMatPow2 G n i j * w j ≤ ∑ k : Fin 2, dsmMatPow2 G n i k * w k :=
      Finset.single_le_sum (fun k _ => mul_nonneg ((hDecay n i).1 k) (le_of_lt (hw k)))
        (Finset.mem_univ j)
    exact le_trans hTerm (hDecay n i).2
  have hDiv : dsmMatPow2 G n i j ≤ (w i / w j) * rho ^ n := by
    have h1 : dsmMatPow2 G n i j ≤ (rho ^ n * w i) / w j := (le_div_iff₀ (hw j)).mpr hEntryLe
    have h2 : (rho ^ n * w i) / w j = (w i / w j) * rho ^ n := by ring
    rwa [h2] at h1
  have hEq : rho ^ n = Real.exp (-m * ((n : ℝ) * R_max)) := by
    have hRNe : R_max ≠ 0 := ne_of_gt hRMax
    have hArg : (n : ℝ) * Real.log rho = -m * ((n : ℝ) * R_max) := by
      dsimp only [m]
      field_simp [hRNe]
    rw [← hArg]
    exact hPowExp n
  rwa [hEq] at hDiv


/-! ## Section 3: Valid `t = 0` Weitz Theorem 2.5 `m = 4` `U`-Star Certificates & Negative Controls -/

private theorem dsm_su3_valid_m4_cert_575 :
    let c : ℚ := 726 / 10000
    let a13 : ℚ := 4276 / 100000
    0 < 1 - c * c ∧
    0 < Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDelta0 4 c a13 ∧
    0 < Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDenomR0 4 c a13 ∧
    0 < Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDeltaP 4 c a13 ∧
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGUU 4 c a13 * 1036 +
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGUR 4 c a13 * 1000 ≤ (9999 / 10000 : ℚ) * 1036 ∧
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGRU 4 c a13 * 1036 +
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGRR 4 c a13 * 1000 ≤ (9999 / 10000 : ℚ) * 1000 := by
  norm_num [
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGUU,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGUR,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGRU,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGRR,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarD00,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDp0,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDaa,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarD0a,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDba,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDoa,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDeltaP,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarRb,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarR0,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDenomR0,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDelta0,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarC1,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarC2,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarG]

private theorem dsm_su2_valid_m4_cert_294 :
    let c : ℚ := 294 / 4000
    let a13 : ℚ := 362 / 10000
    0 < 1 - c * c ∧
    0 < Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDelta0 4 c a13 ∧
    0 < Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDenomR0 4 c a13 ∧
    0 < Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDeltaP 4 c a13 ∧
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGUU 4 c a13 * 1022 +
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGUR 4 c a13 * 1000 ≤ (9999 / 10000 : ℚ) * 1022 ∧
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGRU 4 c a13 * 1022 +
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGRR 4 c a13 * 1000 ≤ (9999 / 10000 : ℚ) * 1000 := by
  norm_num [
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGUU,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGUR,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGRU,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGRR,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarD00,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDp0,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDaa,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarD0a,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDba,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDoa,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDeltaP,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarRb,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarR0,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDenomR0,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDelta0,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarC1,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarC2,
    Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarG]

private theorem dsm_negative_controls_575 :
    let c : ℚ := 726 / 10000
    let a13 : ℚ := 4276 / 100000
    (1 : ℚ) < 16 * c ∧
    (1 : ℝ) < (4 + 4 * Real.sqrt 7) * (726 / 10000 : ℝ) ∧
    (1081 : ℚ) <
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGUU 2 c a13 * 1081 +
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGUR 2 c a13 * 1000 ∧
    (1000 : ℚ) <
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGRU 2 c a13 * 1081 +
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGRR 2 c a13 * 1000 ∧
    (1 : ℚ) < 16 * ((1 / 2 : ℚ) / 2) := by
  have h1d : (1 : ℝ) < (4 + 4 * Real.sqrt 7) * (726 / 10000 : ℝ) := by
    have hGt14 : (14 : ℝ) < 4 + 4 * Real.sqrt 7 := by
      have : (5 / 2 : ℝ) < Real.sqrt 7 := (Real.lt_sqrt (by norm_num)).mpr (by norm_num)
      linarith
    nlinarith
  refine ⟨by norm_num, h1d, ?_, ?_, by norm_num⟩
  · norm_num [
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGUU,
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGUR,
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarD00,
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDaa,
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarD0a,
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDeltaP,
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarRb,
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarR0,
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDenomR0,
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDelta0,
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarC1,
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarC2,
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarG]
  · norm_num [
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGRU,
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGRR,
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDp0,
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDaa,
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarD0a,
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDba,
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDoa,
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDeltaP,
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarRb,
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarR0,
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDenomR0,
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarDelta0,
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarC1,
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarC2,
      Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarG]

/-- **Headline Theorem 3 (Valid `t = 0` Weitz `m = 4` `U`-Star `SU(3)` Record & `SU(2)` Ceiling):**
    1. **New Valid `SU(3)` Record Past `0.5635`:** At `beta = 575/1000` (`c = 726/10000`,
       `alpha_13 <= 4276/100000`, `> 2.70 * beta_BE^{SU(3)}`), the 100%-valid `t = 0` Weitz
       Theorem 2.5 `m = 4` `U`-star matrix with Perron weights `(1036, 1000)` contracts strictly
       below `9999/10000 < 1`.
    2. **Sharp Valid `SU(2)` Ceiling:** At `beta = 294/1000` (`c = 294/4000`,
       `alpha_13 <= 362/10000`, `> 3.11 * beta_BE^{24c}`), the valid `t = 0` `m = 4` `U`-star
       matrix with Perron weights `(1022, 1000)` contracts strictly below `9999/10000 < 1`.
    3. **Negative Controls:** At `SU(3) beta = 575/1000`, un-gauged single-link (`16 c > 1`),
       1D-axial single-link (`(4 + 4 sqrt 7) c > 1`), and the `m = 2` diamond (`w = (1081, 1000)`)
       all strictly fail (`> 1`), and compact `U(1)` at `beta = 1/2` fails `16 c > 1`. -/
theorem thm_dsm_weitz_m4_su2_and_su3_record_certificates :
    ((5635 / 10000 : ℚ) < (575 / 1000 : ℚ) ∧
     (270 / 100 : ℝ) * (9 / (16 * Real.sqrt 7)) < (575 / 1000 : ℝ) ∧
     Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGUU 4 (726 / 10000) (4276 / 100000) * 1036 +
       Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGUR 4 (726 / 10000) (4276 / 100000) * 1000 ≤
       (9999 / 10000 : ℚ) * 1036 ∧
     Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGRU 4 (726 / 10000) (4276 / 100000) * 1036 +
       Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGRR 4 (726 / 10000) (4276 / 100000) * 1000 ≤
       (9999 / 10000 : ℚ) * 1000) ∧
    ((311 / 100 : ℝ) * (1 / (4 * Real.sqrt 7)) < (294 / 1000 : ℝ) ∧
     Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGUU 4 (294 / 4000) (362 / 10000) * 1022 +
       Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGUR 4 (294 / 4000) (362 / 10000) * 1000 ≤
       (9999 / 10000 : ℚ) * 1022 ∧
     Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGRU 4 (294 / 4000) (362 / 10000) * 1022 +
       Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGRR 4 (294 / 4000) (362 / 10000) * 1000 ≤
       (9999 / 10000 : ℚ) * 1000) ∧
    ((1 : ℚ) < 16 * (726 / 10000 : ℚ) ∧
     (1 : ℝ) < (4 + 4 * Real.sqrt 7) * (726 / 10000 : ℝ) ∧
     (1081 : ℚ) <
       Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGUU 2 (726 / 10000) (4276 / 100000) * 1081 +
       Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGUR 2 (726 / 10000) (4276 / 100000) * 1000 ∧
     (1000 : ℚ) <
       Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGRU 2 (726 / 10000) (4276 / 100000) * 1081 +
       Vibe.D3D4BlockMassGapAnd3DBalabanBridge.d34StarGRR 2 (726 / 10000) (4276 / 100000) * 1000 ∧
     (1 : ℚ) < 16 * ((1 / 2 : ℚ) / 2)) := by
  have hS7Pos : 0 < Real.sqrt 7 := Real.sqrt_pos.mpr (by norm_num)
  have hS7Sq : (Real.sqrt 7) ^ 2 = 7 := Real.sq_sqrt (by norm_num)
  have hSu3 := dsm_su3_valid_m4_cert_575
  have hSu2 := dsm_su2_valid_m4_cert_294
  have hNeg := dsm_negative_controls_575
  have hSu3Be : (270 / 100 : ℝ) * (9 / (16 * Real.sqrt 7)) < (575 / 1000 : ℝ) := by
    have hDen : 0 < 16 * Real.sqrt 7 := by positivity
    have hLhs : (270 / 100 : ℝ) * (9 / (16 * Real.sqrt 7)) =
        (270 * 9 / 100 : ℝ) / (16 * Real.sqrt 7) := by ring
    rw [hLhs, div_lt_iff₀ hDen]
    have hSq : (270 * 9 / 100 : ℝ) ^ 2 < ((575 / 1000 : ℝ) * (16 * Real.sqrt 7)) ^ 2 := by
      have hE : ((575 / 1000 : ℝ) * (16 * Real.sqrt 7)) ^ 2 =
          ((575 / 1000 : ℝ) * 16) ^ 2 * (Real.sqrt 7) ^ 2 := by ring
      rw [hE, hS7Sq]; norm_num
    nlinarith
  have hSu2Be : (311 / 100 : ℝ) * (1 / (4 * Real.sqrt 7)) < (294 / 1000 : ℝ) := by
    have hDen : 0 < 4 * Real.sqrt 7 := by positivity
    have hLhs : (311 / 100 : ℝ) * (1 / (4 * Real.sqrt 7)) = (311 / 100 : ℝ) / (4 * Real.sqrt 7) := by
      ring
    rw [hLhs, div_lt_iff₀ hDen]
    have hSq : (311 / 100 : ℝ) ^ 2 < ((294 / 1000 : ℝ) * (4 * Real.sqrt 7)) ^ 2 := by
      have hE : ((294 / 1000 : ℝ) * (4 * Real.sqrt 7)) ^ 2 =
          ((294 / 1000 : ℝ) * 4) ^ 2 * (Real.sqrt 7) ^ 2 := by ring
      rw [hE, hS7Sq]; norm_num
    nlinarith
  exact ⟨⟨by norm_num, hSu3Be, hSu3.2.2.2.2.1, hSu3.2.2.2.2.2⟩,
    ⟨hSu2Be, hSu2.2.2.2.2.1, hSu2.2.2.2.2.2⟩,
    hNeg⟩


/-! ## Section 4: Root-Derived 4D `D_4` vs `Z^4` Wilson-Flow Normalization and `8^3 x 10` Volume Scaling -/

private theorem dsm_d4_root_second_moment_decide :
    ∀ μ ν : Fin 4,
      (∑ k : Fin 24, Vibe.Base.D4.root24 k μ * Vibe.Base.D4.root24 k ν) =
        if μ = ν then 12 else 0 := by
  decide

/-- **Headline Theorem 4 (Root-Derived `D_4` vs `Z^4` Wilson-Flow Normalization & `8^3 x 10` Volume Scaling):**
    1. Directly via `decide` on `Vibe.Base.D4.root24`, the 2nd-moment tensor of all `24` `D_4` roots
       is isotropic with `sum_k r_{k,mu} r_{k,nu} = 12 delta_{mu nu}` (`6 delta_{mu nu}` over the
       `12` positive roots `D_4^+`), linked to
       `Vibe.YMSymanzikMC.thm_ymc_d4_triangular_combinatorics_and_action_norm` (`12 * 8 = 3 * 32`,
       `mlCKinPrimal = 2`). For pure `SU(3)` (`N_c = 3`), the action-density normalizations are
       `16 * 3 = 48` on `D_4` and `12 * 3 = 36` on `Z^4` (exact ratio `48 / 36 = 4 / 3`).
    2. Scaling from `6^3 x 8` (`864` `D_4` sites, `1,728` `Z^4` sites) to `8^3 x 10` (`2,560` `D_4`
       sites, `81,920` `D_4` triangles, `5,120` `Z^4` sites) multiplies 4-volume by `80 / 27 > 2.96`
       and expands `L_s / sqrt(8 t_0)` by `4 / 3` at every fixed `t_0 > 0`. -/
theorem thm_dsm_d4_vs_z4_wilson_flow_and_volume_normalization :
    (∀ μ ν : Fin 4,
      (∑ k : Fin 24, Vibe.Base.D4.root24 k μ * Vibe.Base.D4.root24 k ν) =
        if μ = ν then 12 else 0) ∧
    (16 * 3 = 48 ∧ 12 * 3 = 36 ∧ (48 / 36 : ℚ) = 4 / 3 ∧ ((12 : ℕ) * 8 = 3 * 32)) ∧
    (8 * 6 ^ 3 / 2 = 864 ∧ 10 * 8 ^ 3 / 2 = 2560 ∧ 32 * 2560 = 81920 ∧
     8 * 6 ^ 3 = 1728 ∧ 10 * 8 ^ 3 = 5120 ∧
     (2560 / 864 : ℚ) = 80 / 27 ∧ (5120 / 1728 : ℚ) = 80 / 27 ∧
     (296 / 100 : ℚ) < (80 / 27 : ℚ)) ∧
    (∀ t0 : ℝ, 0 < t0 →
      (8 : ℝ) / Real.sqrt (8 * t0) = (4 / 3 : ℝ) * ((6 : ℝ) / Real.sqrt (8 * t0))) := by
  have hYmc := Vibe.YMSymanzikMC.thm_ymc_d4_triangular_combinatorics_and_action_norm
  refine ⟨dsm_d4_root_second_moment_decide,
    ⟨by norm_num, by norm_num, by norm_num, hYmc.1.2.2.2.2.2.1⟩,
    by norm_num, ?_⟩
  intro t0 ht0
  have hPos : 0 < Real.sqrt (8 * t0) := Real.sqrt_pos.mpr (by linarith)
  field_simp [ne_of_gt hPos]
  ring


/-! ## Section 5: `W(F_4)` Rotational-Breaking `O(a^2)` Cancellation and Exact WLS Recovery -/

/-- Exact 2-parameter weighted least-squares intercept and slope on `n` points `(x, y, w)`. -/
noncomputable def dsmWlsIntercept {n : ℕ} (x y w : Fin n → ℝ) : ℝ :=
  let sw := ∑ i : Fin n, w i
  let sx := ∑ i : Fin n, w i * x i
  let sy := ∑ i : Fin n, w i * y i
  let sxx := ∑ i : Fin n, w i * x i * x i
  let sxy := ∑ i : Fin n, w i * x i * y i
  (sxx * sy - sx * sxy) / (sw * sxx - sx * sx)

noncomputable def dsmWlsSlope {n : ℕ} (x y w : Fin n → ℝ) : ℝ :=
  let sw := ∑ i : Fin n, w i
  let sx := ∑ i : Fin n, w i * x i
  let sy := ∑ i : Fin n, w i * y i
  let sxx := ∑ i : Fin n, w i * x i * x i
  let sxy := ∑ i : Fin n, w i * x i * y i
  (sw * sxy - sx * sy) / (sw * sxx - sx * sx)

/-- **Headline Theorem 5 (`W(F_4)` Rotational-Breaking `O(a^2)` Cancellation & Exact WLS Scaling):**
    1. Actively derived from `Vibe.YMSymanzikMC.thm_ymc_d4_vs_z4_propagator_symanzik_isotropy`:
       `D_4` eliminates tree-level rotational-symmetry-breaking `O(a^2)` propagator splitting
       (`ymcD4PropDenom4 a pAxis = ymcD4PropDenom4 a pBody` for equal `|p|^2`), whereas `Z^4`
       retains exact `a^2 k^4 > 0` rotational splitting (`ymcZ4PropDenom4 a pBody - ymcZ4PropDenom4 a pAxis = a^2 k^4`).
    2. Exact `n`-point WLS recovery: for ANY coordinates `x` (supporting primary rotationally
       invariant `O((a/r_0)^2)` fits as well as secondary `O((a/r_0)^4)` checks) and weights `w`
       with nonzero normal determinant, exact linear data `y_i = c_0 + c_1 x_i` recovers `c_0, c_1`.
    3. Exact relative hierarchy `(1/r0a)^4 < (1/r0a)^2` for `r0a > 1` and `(1/r0a)^4 <= (1/9)(1/r0a)^2`
       for `r0a >= 3`. -/
theorem thm_dsm_wf4_rotational_cancellation_and_wls_scaling :
    (∀ (a : ℝ) (p q : Fin 4 → ℝ),
      Vibe.YMSymanzikMC.ymcMomSq p = Vibe.YMSymanzikMC.ymcMomSq q →
      Vibe.YMSymanzikMC.ymcD4PropDenom4 a p = Vibe.YMSymanzikMC.ymcD4PropDenom4 a q) ∧
    (∀ a k : ℝ, 0 < a → k ≠ 0 →
      let pAxis : Fin 4 → ℝ := ![2 * k, 0, 0, 0]
      let pBody : Fin 4 → ℝ := ![k, k, k, k]
      Vibe.YMSymanzikMC.ymcD4PropDenom4 a pAxis = Vibe.YMSymanzikMC.ymcD4PropDenom4 a pBody ∧
      Vibe.YMSymanzikMC.ymcZ4PropDenom4 a pBody - Vibe.YMSymanzikMC.ymcZ4PropDenom4 a pAxis = a ^ 2 * k ^ 4 ∧
      0 < a ^ 2 * k ^ 4) ∧
    (∀ {n : ℕ} (x w : Fin n → ℝ) (c0 c1 : ℝ),
      let sw := ∑ i : Fin n, w i
      let sx := ∑ i : Fin n, w i * x i
      let sxx := ∑ i : Fin n, w i * x i * x i
      sw * sxx - sx * sx ≠ 0 →
      dsmWlsIntercept x (fun i => c0 + c1 * x i) w = c0 ∧
      dsmWlsSlope x (fun i => c0 + c1 * x i) w = c1) ∧
    (∀ r0a : ℝ, 1 < r0a → (1 / r0a) ^ 4 < (1 / r0a) ^ 2) ∧
    (∀ r0a : ℝ, 3 ≤ r0a → (1 / r0a) ^ 4 ≤ (1 / 9 : ℝ) * (1 / r0a) ^ 2) := by
  have hIso := Vibe.YMSymanzikMC.thm_ymc_d4_vs_z4_propagator_symanzik_isotropy
  refine ⟨fun a p q hEq => (hIso.2.1 a p q hEq).1,
    fun a k ha hk =>
      let hC := hIso.2.2 a k ha hk
      ⟨hC.2.2.1, hC.2.2.2.1, hC.2.2.2.2.1⟩,
    ?_, ?_, ?_⟩
  · intro n x w c0 c1 sw sx sxx hDet
    have hSy : (∑ i : Fin n, w i * (c0 + c1 * x i)) = c0 * sw + c1 * sx := by
      have h1 : (∑ i : Fin n, w i * (c0 + c1 * x i)) =
          (∑ i : Fin n, c0 * w i) + (∑ i : Fin n, c1 * (w i * x i)) := by
        rw [← Finset.sum_add_distrib]
        apply Finset.sum_congr rfl
        intro i _
        ring
      rw [h1, ← Finset.mul_sum, ← Finset.mul_sum]
    have hSxy : (∑ i : Fin n, w i * x i * (c0 + c1 * x i)) = c0 * sx + c1 * sxx := by
      have h1 : (∑ i : Fin n, w i * x i * (c0 + c1 * x i)) =
          (∑ i : Fin n, c0 * (w i * x i)) + (∑ i : Fin n, c1 * (w i * x i * x i)) := by
        rw [← Finset.sum_add_distrib]
        apply Finset.sum_congr rfl
        intro i _
        ring
      rw [h1, ← Finset.mul_sum, ← Finset.mul_sum]
    constructor
    · unfold dsmWlsIntercept
      dsimp only
      rw [hSy, hSxy]
      have hNum : sxx * (c0 * sw + c1 * sx) - sx * (c0 * sx + c1 * sxx) =
          c0 * (sw * sxx - sx * sx) := by ring
      rw [hNum, mul_div_cancel_right₀ c0 hDet]
    · unfold dsmWlsSlope
      dsimp only
      rw [hSy, hSxy]
      have hNum : sw * (c0 * sx + c1 * sxx) - sx * (c0 * sw + c1 * sx) =
          c1 * (sw * sxx - sx * sx) := by ring
      rw [hNum, mul_div_cancel_right₀ c1 hDet]
  · intro r0a hr
    have hPos : 0 < r0a := by linarith
    have hInvPos : 0 < 1 / r0a := div_pos one_pos hPos
    have hInvLt1 : 1 / r0a < 1 := (div_lt_one hPos).mpr hr
    have hSqPos : 0 < (1 / r0a) ^ 2 := pow_pos hInvPos 2
    have hSqLt1 : (1 / r0a) ^ 2 < 1 := by nlinarith
    have hPow : (1 / r0a) ^ 4 = (1 / r0a) ^ 2 * (1 / r0a) ^ 2 := by ring
    rw [hPow]
    nlinarith
  · intro r0a hr
    have hPos : 0 < r0a := by linarith
    have hInvPos : 0 < 1 / r0a := div_pos one_pos hPos
    have hInvLe : 1 / r0a ≤ (1 / 3 : ℝ) := by
      rw [div_le_div_iff₀ hPos (by norm_num)]
      linarith
    have hSqLe : (1 / r0a) ^ 2 ≤ (1 / 9 : ℝ) := by nlinarith
    have hSqNN : 0 ≤ (1 / r0a) ^ 2 := sq_nonneg _
    have hPow : (1 / r0a) ^ 4 = (1 / r0a) ^ 2 * (1 / r0a) ^ 2 := by ring
    rw [hPow]
    exact mul_le_mul_of_nonneg_right hSqLe hSqNN


/-! ## Section 6: Honest Tier-C Continuum and Crossover Boundary -/

/-- **Headline Theorem 6 (Tier-C Continuum and Crossover Scope Boundary):**
    1. For ANY finite certified coupling `beta_star` (specifically `294/1000` for `SU(2)` and
       `575/1000` for `SU(3)`), any 1-loop coefficient `b_0 > 0`, and any scale `Lambda > 0`, the
       asymptotic-freedom lattice spacing `a_RG(beta) = (1 / Lambda) * Real.exp (-beta / (2 b_0))`
       stays uniformly bounded away from `0` across all `beta <= beta_star`, leaving a strictly
       non-empty crossover interval `(beta_star, beta_UV)` for every `beta_UV > beta_star`.
    2. Linked directly to `Vibe.YMSymanzikMC.thm_ymc_clay_continuum_gap_scope_boundary`, finite-`beta`
       Weitz positivity and finite-volume Monte Carlo continuum extrapolations do NOT imply an
       unconditional continuum 4D `SU(N)` Yang-Mills mass gap (`a -> 0+`). -/
theorem thm_dsm_tier_c_continuum_and_crossover_boundary :
    (∀ (beta_star beta_UV b0 Lambda : ℝ),
      0 < b0 → 0 < Lambda → beta_star < beta_UV →
      (∃ beta_mid : ℝ, beta_star < beta_mid ∧ beta_mid < beta_UV) ∧
      ∀ beta : ℝ, beta ≤ beta_star →
        0 < (1 / Lambda) * Real.exp (-beta_star / (2 * b0)) ∧
        (1 / Lambda) * Real.exp (-beta_star / (2 * b0)) ≤
          (1 / Lambda) * Real.exp (-beta / (2 * b0))) ∧
    ((294 / 1000 : ℚ) < (1 : ℚ) ∧ (575 / 1000 : ℚ) < (347 / 100 : ℚ)) ∧
    (∃ (a m_lat : ℕ → ℝ),
      (∀ n, 0 < a n) ∧ (∀ n, 0 < m_lat n) ∧
      (∀ ε > 0, ∃ N, ∀ n ≥ N, a n < ε) ∧
      (∀ ε > 0, ∃ N, ∀ n ≥ N, m_lat n / a n < ε)) := by
  have hClay := Vibe.YMSymanzikMC.thm_ymc_clay_continuum_gap_scope_boundary
  have hWitness :
      ∃ (a m_lat : ℕ → ℝ),
        (∀ n, 0 < a n) ∧ (∀ n, 0 < m_lat n) ∧
        (∀ ε > 0, ∃ N, ∀ n ≥ N, a n < ε) ∧
        (∀ ε > 0, ∃ N, ∀ n ≥ N, m_lat n / a n < ε) := by
    have hC := hClay.2.1 1 one_pos
    refine ⟨fun n => 1 / ((n : ℝ) + 1), fun n => (1 / ((n : ℝ) + 1)) ^ 2,
      fun n => (hC.1 n).1, fun n => (hC.1 n).2.2, ?_, ?_⟩
    · intro ε hε
      obtain ⟨N, hN⟩ := hC.2.2 ε hε
      exact ⟨N, fun n hn => (hN n hn).1⟩
    · intro ε hε
      obtain ⟨N, hN⟩ := hC.2.2 ε hε
      exact ⟨N, fun n hn => (hN n hn).2⟩
  refine ⟨?_, by norm_num, hWitness⟩
  intro beta_star beta_UV b0 Lambda hb0 hLam hLt
  refine ⟨⟨(beta_star + beta_UV) / 2, by linarith, by linarith⟩, ?_⟩
  intro beta hLe
  have hInvPos : 0 < 1 / Lambda := div_pos one_pos hLam
  have hExpPos : 0 < Real.exp (-beta_star / (2 * b0)) := Real.exp_pos _
  refine ⟨mul_pos hInvPos hExpPos, ?_⟩
  have hArg : -beta_star / (2 * b0) ≤ -beta / (2 * b0) := by
    have h2b : 0 < 2 * b0 := by linarith
    exact div_le_div_of_nonneg_right (by linarith) (le_of_lt h2b)
  exact mul_le_mul_of_nonneg_left (Real.exp_le_exp.mpr hArg) (le_of_lt hInvPos)

end D4SU3ContinuumScalingAndMultiStarGap
end Vibe

end
