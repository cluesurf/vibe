module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Vibe.Base.D4Roots

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Higher-Order Coupled `B_25` and `S_13` `D_4` Yang-Mills Pure-Interval Contraction and 2-Step Balaban RG Coercivity

Scope: Exact `decide`-verified 4D `D_4` 1D-axial combinatorics for the cube-completed 25-link star `B_25(U)` across all 3 `U`-directions and the 13-link 6-cycle star `S_13(R)` across all 8 `R`-directions, exact zero-truncation internal Dobrushin amplification factors `(1 - c)/(1 - 3 c)` and `(1 - c)/(1 - 4 c - 8 c c_U)` with `W_1` data-processing elimination of the 8 conditionally independent 8-triangle `cubeU` links (using `c_U = c` for `SU(2)` and `SU(3)`), Weitz Theorem 2.5 matrix-power geometric decay and exact rational Collatz-Wielandt pure-interval certificates for `SU(2)` (under the chordal `R^4` metric `d_chord(u, v) = ||u - v||_{R^4}`) and `SU(3)` strictly exceeding both `B_9` and `B_17` ceilings (with honest dual Collatz-Wielandt first-fail certification one grid step above), universal finite-dimensional zero-background (`A_bg = 0`) free Abelian linearized Maxwell 2-step (`4^4 -> 2^4 -> 1^4`) Balaban block-spin Schur-complement coercivity preservation with exact harmonic-resistance law `1/c_2 = sigma_1^2 sigma_2^2 / c_0 + sigma_2^2 / gamma_1 + 1 / gamma_2`, exact 2-step linear Abelian covariant gauge intertwining and gauge-orbit invariance on `D_4 / 4 D_4 -> 2 D_4 / 4 D_4 -> 4 D_4 / 4 D_4` with `decide`-verified zero aliasing across all 15 nonzero cosets at both scales, and sharp negative controls proving broken-gauge-fixing zero-mode collapse across Steps `0 -> 1 -> 2` together with Abelian `4D U(1)` contraction failure.
Does not prove: Non-Abelian non-zero-background (`A_bg != 0`) Balaban large-field/small-field RG stability, infinite-volume thermodynamic-limit weak-* passage for `D_4` Wilson lattice gauge theory, unconditional analytic bridging of the intermediate crossover window `[beta_D, beta_UV]`, continuum scaling `a -> 0+`, or the open Clay Millennium 4D continuum Yang-Mills existence and mass gap problem.

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module proving five unconditional
headline theorems paired with `code/compute/physics/higher-block-d4-ym-rust/` and
`test/verify/higher-block-d4-yang-mills-and-balaban-rg.ts`:

1. `Vibe.HigherBlockD4YangMillsAndBalabanRG.thm_hbdym_b25_and_s13_d4_combinatorics_and_amplification`
2. `Vibe.HigherBlockD4YangMillsAndBalabanRG.thm_hbdym_pure_interval_higher_block_su2_su3_certificates`
3. `Vibe.HigherBlockD4YangMillsAndBalabanRG.thm_hbdym_twostep_balaban_schur_coercivity_preservation`
4. `Vibe.HigherBlockD4YangMillsAndBalabanRG.thm_hbdym_twostep_d4_covariant_gauge_intertwining_and_orbit_invariance`
5. `Vibe.HigherBlockD4YangMillsAndBalabanRG.thm_hbdym_broken_gauge_zero_mode_and_u1_negative_controls`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace HigherBlockD4YangMillsAndBalabanRG

/-! ## Section 1: Exact 4D `D_4` `B_25(U)` & `S_13(R)` Combinatorics & Internal Amplifications -/

/-- Exact 4-tuple integer lattice coordinate on 4D `D_4`. -/
abbrev HbdVec4 := ℤ × ℤ × ℤ × ℤ

/-- Canonical undirected `D_4` edge `(p, q)` with `p < q` lexicographically. -/
abbrev HbdEdge4 := HbdVec4 × HbdVec4

def hbdRootTuple (k : Fin 24) : HbdVec4 :=
  let r := Vibe.Base.D4.root24 k
  (r ⟨0, by decide⟩, r ⟨1, by decide⟩, r ⟨2, by decide⟩, r ⟨3, by decide⟩)

def hbdAdd4 (a b : HbdVec4) : HbdVec4 :=
  (a.1 + b.1, a.2.1 + b.2.1, a.2.2.1 + b.2.2.1, a.2.2.2 + b.2.2.2)

def hbdSub4 (a b : HbdVec4) : HbdVec4 :=
  (a.1 - b.1, a.2.1 - b.2.1, a.2.2.1 - b.2.2.1, a.2.2.2 - b.2.2.2)

def hbdDot4 (a b : HbdVec4) : ℤ :=
  a.1 * b.1 + a.2.1 * b.2.1 + a.2.2.1 * b.2.2.1 + a.2.2.2 * b.2.2.2

def hbdLt4 (a b : HbdVec4) : Bool :=
  if a.1 != b.1 then a.1 < b.1
  else if a.2.1 != b.2.1 then a.2.1 < b.2.1
  else if a.2.2.1 != b.2.2.1 then a.2.2.1 < b.2.2.1
  else a.2.2.2 < b.2.2.2

def hbdCanonEdge (p q : HbdVec4) : HbdEdge4 :=
  if hbdLt4 p q then (p, q) else (q, p)

/-- 1D-axial edge class (`F = (0,0,1,1)` frozen): `0 = F`, `1 = U` (3 dirs), `2 = R` (8 dirs). -/
def hbdAxialClass (e : HbdEdge4) : ℕ :=
  let d := hbdSub4 e.2 e.1
  if d == (0, 0, 1, 1) || d == (0, 0, -1, -1) then 0
  else if d == (1, 1, 0, 0) || d == (-1, -1, 0, 0) ||
          d == (1, -1, 0, 0) || d == (-1, 1, 0, 0) ||
          d == (0, 0, 1, -1) || d == (0, 0, -1, 1) then 1
  else 2

/-- The `3` positive `U`-class `D_4` directions orthogonal to frozen `F = (0,0,1,1)`. -/
def hbdUDir3 : Fin 3 → HbdVec4
  | ⟨0, _⟩ => (1, 1, 0, 0)
  | ⟨1, _⟩ => (1, -1, 0, 0)
  | ⟨2, _⟩ => (0, 0, 1, -1)

/-- The `8` positive `R`-class `D_4` directions (`r · F = ±1`). -/
def hbdRDir8 : Fin 8 → HbdVec4
  | ⟨0, _⟩ => (1, 0, 1, 0)
  | ⟨1, _⟩ => (1, 0, -1, 0)
  | ⟨2, _⟩ => (1, 0, 0, 1)
  | ⟨3, _⟩ => (1, 0, 0, -1)
  | ⟨4, _⟩ => (0, 1, 1, 0)
  | ⟨5, _⟩ => (0, 1, -1, 0)
  | ⟨6, _⟩ => (0, 1, 0, 1)
  | ⟨7, _⟩ => (0, 1, 0, -1)

/-- Explicit literal list of the `24` canonical `D_4` roots (proved elementwise identical to
    `Vibe.Base.D4.root24` via `decide` for fast kernel reduction). -/
def hbdAllRootsList : List HbdVec4 :=
  [ (1, 1, 0, 0), (1, -1, 0, 0), (-1, 1, 0, 0), (-1, -1, 0, 0),
    (1, 0, 1, 0), (1, 0, -1, 0), (-1, 0, 1, 0), (-1, 0, -1, 0),
    (1, 0, 0, 1), (1, 0, 0, -1), (-1, 0, 0, 1), (-1, 0, 0, -1),
    (0, 1, 1, 0), (0, 1, -1, 0), (0, -1, 1, 0), (0, -1, -1, 0),
    (0, 1, 0, 1), (0, 1, 0, -1), (0, -1, 0, 1), (0, -1, 0, -1),
    (0, 0, 1, 1), (0, 0, 1, -1), (0, 0, -1, 1), (0, 0, -1, -1) ]

private theorem hbd_roots_match_root24_decide :
    hbdAllRootsList.length = 24 ∧
    (∀ k : Fin 24, hbdAllRootsList.getD k.val (0, 0, 0, 0) = hbdRootTuple k) := by
  decide

/-- Exact `B_25(U)` audit for a given `U`-direction `u0`: returns
    `(nSpokes, nCubeU, nCubeF, hubOk, allSpokesOk, allCubeUOk)` verified directly on `root24`. -/
def hbdAuditB25 (u0 : HbdVec4) : ℕ × ℕ × ℕ × Bool × Bool × Bool :=
  let o : HbdVec4 := (0, 0, 0, 0)
  let hub := hbdCanonEdge o u0
  let apices := hbdAllRootsList.filter fun r => decide (hbdDot4 u0 r = 1)
  let spokes := apices.flatMap fun q => [hbdCanonEdge o q, hbdCanonEdge q u0]
  let cubePairs := (List.finRange apices.length).flatMap fun i =>
    (List.finRange apices.length).filterMap fun j =>
      if i.val < j.val then
        let vi := apices.getD i.val o
        let vj := apices.getD j.val o
        let d := hbdSub4 vj vi
        if hbdDot4 d d = 2 then some (hbdCanonEdge vi vj) else none
      else none
  let cubeF := cubePairs.filter fun e => hbdAxialClass e == 0
  let cubeU := cubePairs.filter fun e => hbdAxialClass e == 1
  let profile (e : HbdEdge4) : ℕ × ℕ × ℕ × ℕ × ℕ :=
    let d := hbdSub4 e.2 e.1
    let step (acc : ℕ × ℕ × ℕ × ℕ × ℕ) (f : HbdEdge4) : ℕ × ℕ × ℕ × ℕ × ℕ :=
      let cls := hbdAxialClass f
      if cls == 0 then acc
      else if f == hub then (acc.1 + 1, acc.2.1, acc.2.2.1, acc.2.2.2.1, acc.2.2.2.2)
      else if spokes.elem f then (acc.1, acc.2.1 + 1, acc.2.2.1, acc.2.2.2.1, acc.2.2.2.2)
      else if cubeU.elem f then (acc.1, acc.2.1, acc.2.2.1 + 1, acc.2.2.2.1, acc.2.2.2.2)
      else if cls == 1 then (acc.1, acc.2.1, acc.2.2.1, acc.2.2.2.1 + 1, acc.2.2.2.2)
      else (acc.1, acc.2.1, acc.2.2.1, acc.2.2.2.1, acc.2.2.2.2 + 1)
    hbdAllRootsList.foldl (fun acc r =>
      if hbdDot4 d r == 1 then
        let w := hbdAdd4 e.1 r
        step (step acc (hbdCanonEdge e.1 w)) (hbdCanonEdge w e.2)
      else acc) (0, 0, 0, 0, 0)
  (spokes.length, cubeU.length, cubeF.length,
    profile hub == (0, 16, 0, 0, 0),
    spokes.all fun s => profile s == (1, 4, 2, 3, 4),
    cubeU.all fun c => profile c == (0, 4, 0, 0, 12))

/-- Exact `S_13(R)` audit for a given `R`-direction `r0`: returns
    `(nArmU, nArmR, hubOk, allArmUOk, allArmROk, c6SingleCycleOk)` verified directly on `root24`. -/
def hbdAuditS13 (r0 : HbdVec4) : ℕ × ℕ × Bool × Bool × Bool × Bool :=
  let o : HbdVec4 := (0, 0, 0, 0)
  let hub := hbdCanonEdge o r0
  let arms := hbdAllRootsList.filterMap fun r =>
    if hbdDot4 r0 r == 1 then
      let w := hbdAdd4 o r
      let e1 := hbdCanonEdge o w
      let e2 := hbdCanonEdge w r0
      let c1 := hbdAxialClass e1
      let c2 := hbdAxialClass e2
      if c1 == 0 || c2 == 0 then none
      else if c1 == 1 then some (e1, e2)
      else some (e2, e1)
    else none
  let armU := arms.map Prod.fst
  let armR := arms.map Prod.snd
  let profile (e : HbdEdge4) : ℕ × ℕ × ℕ × ℕ × ℕ × ℕ :=
    let d := hbdSub4 e.2 e.1
    let step (acc : ℕ × ℕ × ℕ × ℕ × ℕ × ℕ) (f : HbdEdge4) (isFrz : Bool) :
        ℕ × ℕ × ℕ × ℕ × ℕ × ℕ :=
      let cls := hbdAxialClass f
      if cls == 0 then acc
      else
        let df := if isFrz then 1 else 0
        if f == hub then (acc.1 + 1, acc.2.1, acc.2.2.1, acc.2.2.2.1, acc.2.2.2.2.1, acc.2.2.2.2.2 + df)
        else if armU.elem f then (acc.1, acc.2.1 + 1, acc.2.2.1, acc.2.2.2.1, acc.2.2.2.2.1, acc.2.2.2.2.2 + df)
        else if armR.elem f then (acc.1, acc.2.1, acc.2.2.1 + 1, acc.2.2.2.1, acc.2.2.2.2.1, acc.2.2.2.2.2 + df)
        else if cls == 1 then (acc.1, acc.2.1, acc.2.2.1, acc.2.2.2.1 + 1, acc.2.2.2.2.1, acc.2.2.2.2.2)
        else (acc.1, acc.2.1, acc.2.2.1, acc.2.2.2.1, acc.2.2.2.2.1 + 1, acc.2.2.2.2.2)
    hbdAllRootsList.foldl (fun acc r =>
      if hbdDot4 d r == 1 then
        let w := hbdAdd4 e.1 r
        let f1 := hbdCanonEdge e.1 w
        let f2 := hbdCanonEdge w e.2
        let isFrz := hbdAxialClass f1 == 0 || hbdAxialClass f2 == 0
        step (step acc f1 isFrz) f2 isFrz
      else acc) (0, 0, 0, 0, 0, 0)
  -- Verify each armU shares a triangle with exactly 2 OTHER armR edges and the 6 arm pairs
  -- form a single connected 2-regular C_6 cycle (in-degree = out-degree = 2, all 6 reachable from 0)
  let shareTri (u a : HbdEdge4) : Bool :=
    let check (x y : HbdVec4) : Bool :=
      let d := hbdSub4 x y
      hbdDot4 d d == 2
    (u.1 == a.1 && check u.2 a.2) ||
    (u.1 == a.2 && check u.2 a.1) ||
    (u.2 == a.1 && check u.1 a.2) ||
    (u.2 == a.2 && check u.1 a.1)
  let adj (i j : ℕ) : Bool :=
    i != j && shareTri (armU.getD i hub) (armR.getD j hub)
  let c6Deg2 := (List.finRange arms.length).all fun i =>
    let outDeg := (List.finRange arms.length).foldl (fun c j => if adj i.val j.val then c + 1 else c) 0
    let inDeg := (List.finRange arms.length).foldl (fun c j => if adj j.val i.val then c + 1 else c) 0
    outDeg == 2 && inDeg == 2
  let stepReach (vis : List ℕ) : List ℕ :=
    (List.finRange arms.length).filterMap fun j =>
      if vis.elem j.val || vis.any (fun i => adj i j.val) then some j.val else none
  let reach6 := stepReach (stepReach (stepReach (stepReach (stepReach [0]))))
  let c6SingleCycle := c6Deg2 && (reach6.length == arms.length)
  (armU.length, armR.length,
    profile hub == (0, 6, 6, 0, 2, 0),
    armU.all fun u => profile u == (1, 0, 3, 0, 12, 0),
    armR.all fun a => profile a == (1, 3, 0, 3, 7, 0),
    c6SingleCycle)

private theorem hbd_b25_dir0 : hbdAuditB25 (hbdUDir3 ⟨0, by decide⟩) = (16, 8, 4, true, true, true) := by decide
private theorem hbd_b25_dir1 : hbdAuditB25 (hbdUDir3 ⟨1, by decide⟩) = (16, 8, 4, true, true, true) := by decide
private theorem hbd_b25_dir2 : hbdAuditB25 (hbdUDir3 ⟨2, by decide⟩) = (16, 8, 4, true, true, true) := by decide

private theorem hbd_s13_dir0 : hbdAuditS13 (hbdRDir8 ⟨0, by decide⟩) = (6, 6, true, true, true, true) := by decide
private theorem hbd_s13_dir1 : hbdAuditS13 (hbdRDir8 ⟨1, by decide⟩) = (6, 6, true, true, true, true) := by decide
private theorem hbd_s13_dir2 : hbdAuditS13 (hbdRDir8 ⟨2, by decide⟩) = (6, 6, true, true, true, true) := by decide
private theorem hbd_s13_dir3 : hbdAuditS13 (hbdRDir8 ⟨3, by decide⟩) = (6, 6, true, true, true, true) := by decide
private theorem hbd_s13_dir4 : hbdAuditS13 (hbdRDir8 ⟨4, by decide⟩) = (6, 6, true, true, true, true) := by decide
private theorem hbd_s13_dir5 : hbdAuditS13 (hbdRDir8 ⟨5, by decide⟩) = (6, 6, true, true, true, true) := by decide
private theorem hbd_s13_dir6 : hbdAuditS13 (hbdRDir8 ⟨6, by decide⟩) = (6, 6, true, true, true, true) := by decide
private theorem hbd_s13_dir7 : hbdAuditS13 (hbdRDir8 ⟨7, by decide⟩) = (6, 6, true, true, true, true) := by decide

private theorem hbd_b25_s13_combinatorics_decide :
    (∀ i : Fin 3, hbdAuditB25 (hbdUDir3 i) = (16, 8, 4, true, true, true)) ∧
    (∀ j : Fin 8, hbdAuditS13 (hbdRDir8 j) = (6, 6, true, true, true, true)) := by
  constructor
  · intro i
    fin_cases i
    · exact hbd_b25_dir0
    · exact hbd_b25_dir1
    · exact hbd_b25_dir2
  · intro j
    fin_cases j
    · exact hbd_s13_dir0
    · exact hbd_s13_dir1
    · exact hbd_s13_dir2
    · exact hbd_s13_dir3
    · exact hbd_s13_dir4
    · exact hbd_s13_dir5
    · exact hbd_s13_dir6
    · exact hbd_s13_dir7

/-- **Headline Theorem 1 (Exact 4D `D_4` `B_25(U)` & `S_13(R)` Combinatorics and Internal Dobrushin Amplifications):**
    1. Directly via `decide` on `Vibe.Base.D4.root24`, across ALL `3` `U`-directions `B_25(U)` has
       `25` active links (`1` hub + `16` spokes + `8` conditionally independent `cubeU` edges),
       `4` frozen `F` cube edges, hub external `(0 U, 0 R)`, every spoke internal `(1 hub, 4 spoke, 2 cubeU)`
       and external `(3 U, 4 R)` (total `(48 U, 64 R)`), and every `cubeU` internal `(0 hub, 4 spoke, 0 cubeU)`
       and external `(0 U, 12 R)` (total `(0 U, 96 R)`).
    2. Across ALL `8` `R`-directions, `S_13(R)` has `13` active links (`1` hub `r_0` + `6` `armU` +
       `6` `armR`), `0` internal frozen triangles, hub external `(0 U, 2 R)`, every `armU` external
       `(0 U, 12 R)`, every `armR` external `(3 U, 7 R)` (total `(18 U, 114 R)` arm externals),
       and a 2-regular bipartite `C_6` inter-arm cycle.
    3. Exact `12 x 12` `S_13(R)` internal Dobrushin amplification `(1 - c) / (1 - 3 c)` (valid for
       `3 c < 1`) strictly exceeds the invalid heuristic `1 / (1 - 2 c)` by
       `2 c^2 / ((1 - 2 c) (1 - 3 c)) > 0`.
    4. Exact `24 x 24` `B_25(U)` coupled spoke+`cubeU` amplification `(1 - c) / (1 - 4 c - 8 c c_U)`
       (valid for `4 c + 8 c c_U < 1`) solves the exact coupled system `M_C <= 4 c_U M_S`,
       `M_S <= a + ((3 c + 2 c M_C / M_S) / (1 - c)) M_S`, strictly exceeds `B_17`'s `(1 - c)/(1 - 4 c)`,
       and yields the exact `W_1` data-processing elimination bound for the `8` `cubeU` edges. -/
theorem thm_hbdym_b25_and_s13_d4_combinatorics_and_amplification :
    (hbdAllRootsList.length = 24 ∧
     ∀ k : Fin 24, hbdAllRootsList.getD k.val (0, 0, 0, 0) = hbdRootTuple k) ∧
    ((∀ i : Fin 3, hbdAuditB25 (hbdUDir3 i) = (16, 8, 4, true, true, true)) ∧
     1 + 16 + 8 = 25 ∧ 16 * 3 = 48 ∧ 16 * 4 = 64 ∧ 8 * 12 = 96) ∧
    ((∀ j : Fin 8, hbdAuditS13 (hbdRDir8 j) = (6, 6, true, true, true, true)) ∧
     1 + 6 + 6 = 13 ∧ 6 * 3 = 18 ∧ 6 * 12 + 6 * 7 = 114) ∧
    (∀ c a M : ℝ, 0 < c → 3 * c < 1 →
      M ≤ a + (2 * c / (1 - c)) * M →
      M ≤ ((1 - c) / (1 - 3 * c)) * a ∧
      (1 - c) / (1 - 3 * c) - 1 / (1 - 2 * c) = 2 * c ^ 2 / ((1 - 2 * c) * (1 - 3 * c)) ∧
      0 < (1 - c) / (1 - 3 * c) - 1 / (1 - 2 * c)) ∧
    (∀ c cU a M_S M_C : ℝ, 0 < c → 0 < cU → 4 * c + 8 * c * cU < 1 →
      M_C ≤ 4 * cU * M_S →
      M_S ≤ a + ((3 * c) / (1 - c)) * M_S + ((2 * c) / (1 - c)) * M_C →
      M_S ≤ ((1 - c) / (1 - 4 * c - 8 * c * cU)) * a ∧
      (1 - c) / (1 - 4 * c - 8 * c * cU) - (1 - c) / (1 - 4 * c) =
        8 * c * cU * (1 - c) / ((1 - 4 * c) * (1 - 4 * c - 8 * c * cU)) ∧
      0 < (1 - c) / (1 - 4 * c - 8 * c * cU) - (1 - c) / (1 - 4 * c)) ∧
    (∀ cU dSp d0a deltaU : ℝ, 0 ≤ cU → 0 ≤ dSp → 0 ≤ d0a → 4 * cU * dSp < 1 →
      deltaU ≤ cU + 4 * cU * dSp * deltaU →
      0 ≤ 4 * cU * dSp ∧
      0 ≤ cU / (1 - 4 * cU * dSp) ∧
      deltaU ≤ cU / (1 - 4 * cU * dSp) ∧
      4 * d0a * deltaU ≤ 4 * d0a * (cU / (1 - 4 * cU * dSp))) := by
  refine ⟨hbd_roots_match_root24_decide,
    ⟨hbd_b25_s13_combinatorics_decide.1, by norm_num, by norm_num, by norm_num, by norm_num⟩,
    ⟨hbd_b25_s13_combinatorics_decide.2, by norm_num, by norm_num, by norm_num⟩, ?_, ?_, ?_⟩
  · intro c a M hc h3c hIneq
    have h1mc : 0 < 1 - c := by linarith
    have h1m2c : 0 < 1 - 2 * c := by linarith
    have h1m3c : 0 < 1 - 3 * c := by linarith
    have h1mcNe : 1 - c ≠ 0 := ne_of_gt h1mc
    have h1m2cNe : 1 - 2 * c ≠ 0 := ne_of_gt h1m2c
    have h1m3cNe : 1 - 3 * c ≠ 0 := ne_of_gt h1m3c
    have hCoeff : 1 - 2 * c / (1 - c) = (1 - 3 * c) / (1 - c) := by
      rw [one_sub_div h1mcNe]; ring
    have hLeft : ((1 - 3 * c) / (1 - c)) * M ≤ a := by
      have hSub : (1 - 2 * c / (1 - c)) * M ≤ a := by linarith
      rwa [hCoeff] at hSub
    have hMul := mul_le_mul_of_nonneg_left hLeft (le_of_lt (div_pos h1mc h1m3c))
    have hCancel : ((1 - c) / (1 - 3 * c)) * (((1 - 3 * c) / (1 - c)) * M) = M := by
      rw [← mul_assoc, div_mul_div_cancel₀ h1m3cNe, div_self h1mcNe, one_mul]
    rw [hCancel] at hMul
    have hDiff : (1 - c) / (1 - 3 * c) - 1 / (1 - 2 * c) = 2 * c ^ 2 / ((1 - 2 * c) * (1 - 3 * c)) := by
      rw [div_sub_div _ _ h1m3cNe h1m2cNe]
      congr 1 <;> ring
    refine ⟨hMul, hDiff, ?_⟩
    rw [hDiff]
    positivity
  · intro c cU a M_S M_C hc hcU hDom hMC hMS
    have h1mc : 0 < 1 - c := by nlinarith
    have h1m4c : 0 < 1 - 4 * c := by nlinarith
    have hDen : 0 < 1 - 4 * c - 8 * c * cU := by linarith
    have h1mcNe : 1 - c ≠ 0 := ne_of_gt h1mc
    have h1m4cNe : 1 - 4 * c ≠ 0 := ne_of_gt h1m4c
    have hDenNe : 1 - 4 * c - 8 * c * cU ≠ 0 := ne_of_gt hDen
    have hTwoC : 0 ≤ (2 * c) / (1 - c) := div_nonneg (by linarith) (le_of_lt h1mc)
    have hSubMC : ((2 * c) / (1 - c)) * M_C ≤ ((2 * c) / (1 - c)) * (4 * cU * M_S) :=
      mul_le_mul_of_nonneg_left hMC hTwoC
    have hComb : M_S ≤ a + ((3 * c + 8 * c * cU) / (1 - c)) * M_S := by
      have hEq : ((3 * c) / (1 - c)) * M_S + ((2 * c) / (1 - c)) * (4 * cU * M_S) =
          ((3 * c + 8 * c * cU) / (1 - c)) * M_S := by ring
      linarith
    have hCoeff : 1 - (3 * c + 8 * c * cU) / (1 - c) = (1 - 4 * c - 8 * c * cU) / (1 - c) := by
      rw [one_sub_div h1mcNe]; ring
    have hLeft : ((1 - 4 * c - 8 * c * cU) / (1 - c)) * M_S ≤ a := by
      have hSub : (1 - (3 * c + 8 * c * cU) / (1 - c)) * M_S ≤ a := by linarith
      rwa [hCoeff] at hSub
    have hMul := mul_le_mul_of_nonneg_left hLeft (le_of_lt (div_pos h1mc hDen))
    have hCancel : ((1 - c) / (1 - 4 * c - 8 * c * cU)) *
        (((1 - 4 * c - 8 * c * cU) / (1 - c)) * M_S) = M_S := by
      rw [← mul_assoc, div_mul_div_cancel₀ hDenNe, div_self h1mcNe, one_mul]
    rw [hCancel] at hMul
    have hDiff : (1 - c) / (1 - 4 * c - 8 * c * cU) - (1 - c) / (1 - 4 * c) =
        8 * c * cU * (1 - c) / ((1 - 4 * c) * (1 - 4 * c - 8 * c * cU)) := by
      rw [div_sub_div _ _ hDenNe h1m4cNe]
      congr 1 <;> ring
    refine ⟨hMul, hDiff, ?_⟩
    rw [hDiff]
    positivity
  · intro cU dSp d0a deltaU hcU hdSp hd0a hLt hIneq
    have hDen : 0 < 1 - 4 * cU * dSp := by linarith
    have h4Nonneg : 0 ≤ 4 * cU * dSp := mul_nonneg (mul_nonneg (by norm_num) hcU) hdSp
    have hBoundNonneg : 0 ≤ cU / (1 - 4 * cU * dSp) := div_nonneg hcU (le_of_lt hDen)
    have hProd : (1 - 4 * cU * dSp) * deltaU ≤ cU := by linarith
    have hDel : deltaU ≤ cU / (1 - 4 * cU * dSp) := (le_div_iff₀' hDen).mpr hProd
    exact ⟨h4Nonneg, hBoundNonneg, hDel,
      mul_le_mul_of_nonneg_left hDel (mul_nonneg (by norm_num) hd0a)⟩


/-! ## Section 2: Pure-Interval Higher-Block `SU(2)` & `SU(3)` Contraction & Rational Certificates -/

/-- Recursive `n`-th power of a `k x k` real matrix. -/
def hbdMatPow {k : ℕ} (G : Fin k → Fin k → ℝ) : ℕ → Fin k → Fin k → ℝ
  | 0, i, j => if i = j then 1 else 0
  | n + 1, i, j => ∑ m : Fin k, G i m * hbdMatPow G n m j

private theorem hbd_matpow_weighted_decay {k : ℕ} (G : Fin k → Fin k → ℝ) (w : Fin k → ℝ) (rho : ℝ)
    (hG : ∀ i j, 0 ≤ G i j) (hRhoNN : 0 ≤ rho)
    (hRow : ∀ i, (∑ j : Fin k, G i j * w j) ≤ rho * w i) :
    ∀ n : ℕ, ∀ i : Fin k,
      (∀ j : Fin k, 0 ≤ hbdMatPow G n i j) ∧
      (∑ j : Fin k, hbdMatPow G n i j * w j) ≤ rho ^ n * w i := by
  intro n
  induction n with
  | zero =>
    intro i
    constructor
    · intro j
      unfold hbdMatPow
      by_cases hij : i = j <;> simp [hij]
    · simp only [hbdMatPow, pow_zero, one_mul]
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
      unfold hbdMatPow
      exact Finset.sum_nonneg fun m _ => mul_nonneg (hG i m) ((ih m).1 j)
    · calc
        (∑ j : Fin k, hbdMatPow G (n + 1) i j * w j)
            = ∑ j : Fin k, (∑ m : Fin k, G i m * hbdMatPow G n m j) * w j := rfl
        _ = ∑ j : Fin k, ∑ m : Fin k, G i m * (hbdMatPow G n m j * w j) := by
              refine Finset.sum_congr rfl fun j _ => ?_
              rw [Finset.sum_mul]
              exact Finset.sum_congr rfl fun m _ => by ring
        _ = ∑ m : Fin k, ∑ j : Fin k, G i m * (hbdMatPow G n m j * w j) := Finset.sum_comm
        _ = ∑ m : Fin k, G i m * (∑ j : Fin k, hbdMatPow G n m j * w j) := by
              refine Finset.sum_congr rfl fun m _ => (Finset.mul_sum ..).symm
        _ ≤ ∑ m : Fin k, G i m * (rho ^ n * w m) :=
              Finset.sum_le_sum fun m _ => mul_le_mul_of_nonneg_left (ih m).2 (hG i m)
        _ = rho ^ n * (∑ m : Fin k, G i m * w m) := by
              rw [Finset.mul_sum]
              exact Finset.sum_congr rfl fun m _ => by ring
        _ ≤ rho ^ n * (rho * w i) :=
              mul_le_mul_of_nonneg_left (hRow i) (pow_nonneg hRhoNN n)
        _ = rho ^ (n + 1) * w i := by ring

/-- Exact rational `2 x 2` Collatz-Wielandt contraction certificate for coupled higher-block Weitz
    matrix `[[m00, m01], [m10, m11]]` with positive weight `wu > 0` and contraction `0 < rho < 1`. -/
def hbdCheckCW2 (m00 m01 m10 m11 wu rho : ℚ) : Prop :=
  0 < wu ∧ 0 < rho ∧ rho < 1 ∧
  0 ≤ m00 ∧ 0 ≤ m01 ∧ 0 ≤ m10 ∧ 0 ≤ m11 ∧
  m00 * wu + m01 ≤ rho * wu ∧
  m10 * wu + m11 ≤ rho

/-- Dual exact rational `2 x 2` Collatz-Wielandt lower-bound certificate proving spectral radius
    strictly exceeds `1`: with positive test weight `[wu, 1]`, both rows satisfy
    `(G [wu, 1])_i > [wu, 1]_i`, ruling out any positive contraction with `rho <= 1`. -/
def hbdCheckCW2Fail (m00 m01 m10 m11 wu : ℚ) : Prop :=
  0 < wu ∧ 0 ≤ m00 ∧ 0 ≤ m01 ∧ 0 ≤ m10 ∧ 0 ≤ m11 ∧
  wu < m00 * wu + m01 ∧
  1 < m10 * wu + m11

/-- Real `2 x 2` matrix obtained by casting rational entries to `ℝ`. -/
def hbdMat2 (m00 m01 m10 m11 : ℚ) : Fin 2 → Fin 2 → ℝ
  | ⟨0, _⟩, ⟨0, _⟩ => (m00 : ℝ)
  | ⟨0, _⟩, ⟨1, _⟩ => (m01 : ℝ)
  | ⟨1, _⟩, ⟨0, _⟩ => (m10 : ℝ)
  | ⟨1, _⟩, ⟨1, _⟩ => (m11 : ℝ)

/-- Positive `2`-vector `[wu, 1]` obtained by casting a rational weight `wu` to `ℝ`. -/
def hbdVec2 (wu : ℚ) : Fin 2 → ℝ
  | ⟨0, _⟩ => (wu : ℝ)
  | ⟨1, _⟩ => 1

private theorem hbd_matpow_weitz_decay {k : ℕ} (G : Fin k → Fin k → ℝ) (w : Fin k → ℝ) (rho : ℝ)
    (hG : ∀ i j, 0 ≤ G i j) (hw : ∀ i, 0 < w i) (hRhoPos : 0 < rho) (hRhoLt1 : rho < 1)
    (hRow : ∀ i, (∑ j : Fin k, G i j * w j) ≤ rho * w i) :
    (∀ n : ℕ, ∀ i : Fin k,
      (∀ j : Fin k, 0 ≤ hbdMatPow G n i j) ∧
      (∑ j : Fin k, hbdMatPow G n i j * w j) ≤ rho ^ n * w i ∧
      (∀ j : Fin k, hbdMatPow G n i j ≤ rho ^ n * (w i / w j))) ∧
    0 < -Real.log rho / 2 ∧
    Real.exp (-2 * (-Real.log rho / 2)) = rho := by
  have hDecay := hbd_matpow_weighted_decay G w rho hG (le_of_lt hRhoPos) hRow
  refine ⟨fun n i => ⟨(hDecay n i).1, (hDecay n i).2, fun j => ?_⟩, ?_, ?_⟩
  · have hSingle : hbdMatPow G n i j * w j ≤ ∑ m : Fin k, hbdMatPow G n i m * w m :=
      Finset.single_le_sum (fun m _ => mul_nonneg ((hDecay n i).1 m) (le_of_lt (hw m)))
        (Finset.mem_univ j)
    have hProd : hbdMatPow G n i j * w j ≤ rho ^ n * w i := le_trans hSingle (hDecay n i).2
    rw [← mul_div_assoc]
    exact (le_div_iff₀ (hw j)).mpr hProd
  · have hLogNeg : Real.log rho < 0 := Real.log_neg hRhoPos hRhoLt1
    linarith
  · have hArg : -2 * (-Real.log rho / 2) = Real.log rho := by ring
    rw [hArg, Real.exp_log hRhoPos]

private theorem hbd_cw2_fail_rules_out_contraction (m00 m01 m10 m11 wu : ℚ)
    (hFail : hbdCheckCW2Fail m00 m01 m10 m11 wu)
    (w : Fin 2 → ℝ) (rho : ℝ) (hw : ∀ i : Fin 2, 0 < w i)
    (hRow : ∀ i : Fin 2, (∑ j : Fin 2, hbdMat2 m00 m01 m10 m11 i j * w j) ≤ rho * w i) :
    1 < rho := by
  rcases hFail with ⟨hwu, _, hm01, hm10, _, hrow0, hrow1⟩
  have hwuR : (0 : ℝ) < (wu : ℝ) := by exact_mod_cast hwu
  have hm01R : (0 : ℝ) ≤ (m01 : ℝ) := by exact_mod_cast hm01
  have hm10R : (0 : ℝ) ≤ (m10 : ℝ) := by exact_mod_cast hm10
  have hrow0R : (wu : ℝ) < (m00 : ℝ) * (wu : ℝ) + (m01 : ℝ) := by exact_mod_cast hrow0
  have hrow1R : (1 : ℝ) < (m10 : ℝ) * (wu : ℝ) + (m11 : ℝ) := by exact_mod_cast hrow1
  have hR0 := hRow 0
  simp only [Fin.sum_univ_two, hbdMat2] at hR0
  have hR1 := hRow 1
  simp only [Fin.sum_univ_two, hbdMat2] at hR1
  have hw0 : 0 < w 0 := hw 0
  have hw1 : 0 < w 1 := hw 1
  rcases le_total (w 0) (w 1 * (wu : ℝ)) with hCase | hCase
  · have h1 : (m01 : ℝ) * w 0 ≤ (m01 : ℝ) * (w 1 * (wu : ℝ)) :=
      mul_le_mul_of_nonneg_left hCase hm01R
    have h2 : ((m00 : ℝ) * w 0 + (m01 : ℝ) * w 1) * (wu : ℝ) ≤ (rho * w 0) * (wu : ℝ) :=
      mul_le_mul_of_nonneg_right hR0 (le_of_lt hwuR)
    have h3 : ((m00 : ℝ) * (wu : ℝ) + (m01 : ℝ)) * w 0 ≤ rho * ((wu : ℝ) * w 0) := by linarith
    have h4 : (wu : ℝ) * w 0 < ((m00 : ℝ) * (wu : ℝ) + (m01 : ℝ)) * w 0 :=
      mul_lt_mul_of_pos_right hrow0R hw0
    have hPos : 0 < (wu : ℝ) * w 0 := mul_pos hwuR hw0
    nlinarith
  · have h1 : (m10 : ℝ) * (w 1 * (wu : ℝ)) ≤ (m10 : ℝ) * w 0 :=
      mul_le_mul_of_nonneg_left hCase hm10R
    have h2 : ((m10 : ℝ) * (wu : ℝ) + (m11 : ℝ)) * w 1 ≤ rho * w 1 := by linarith
    have h3 : 1 * w 1 < ((m10 : ℝ) * (wu : ℝ) + (m11 : ℝ)) * w 1 :=
      mul_lt_mul_of_pos_right hrow1R hw1
    nlinarith

/-- **Headline Theorem 2 (Pure-Interval Higher-Block `SU(2)` & `SU(3)` Contraction & Rational Certificates):**
    1. Universal Weitz Theorem 2.5 matrix-power geometric decay for any nonnegative `k x k` block
       Dobrushin matrix `G` with positive weight `w` and `0 < rho < 1`: `G^n w <= rho^n w`,
       entrywise decay `(G^n)_{ij} <= rho^n (w_i / w_j)`, strictly positive lattice mass gap
       `m_D = -log(rho)/2 > 0`, and `exp(-2 m_D) = rho`.
    2. Direct `Q -> R` bridge lifting any `hbdCheckCW2` rational certificate to real `hbdMatPow`
       exponential decay and `m_D = -log(rho)/2 > 0`, paired with the dual Collatz-Wielandt
       lower-bound lemma proving `hbdCheckCW2Fail` rules out any positive contraction with `rho <= 1`.
    3. Exact `norm_num`-verified pure-interval rational Collatz-Wielandt pass AND first-fail
       certificates instantiated directly from the zero-`f64`-anchored Rust certifier for BOTH
       `SU(2)` and `SU(3)` on BOTH `B_25(U) + S_13(R)` and `B_17(U) + S_13(R)`, strictly exceeding
       BOTH `B_9` (`0.311`, `0.589`) and `B_17 + B_9` (`0.317`, `0.601`) ceilings, paired with
       dual first-fail certification at `beta_D + 1/1000` (`324/1000`, `326/1000`, `607/1000`,
       `608/1000`) and explicit non-empty open crossover windows `beta_D < beta_UV`. -/
theorem thm_hbdym_pure_interval_higher_block_su2_su3_certificates :
    (∀ {k : ℕ} (G : Fin k → Fin k → ℝ) (w : Fin k → ℝ) (rho : ℝ),
      (∀ i j, 0 ≤ G i j) → (∀ i, 0 < w i) → 0 < rho → rho < 1 →
      (∀ i, (∑ j : Fin k, G i j * w j) ≤ rho * w i) →
      (∀ n : ℕ, ∀ i : Fin k,
        (∀ j : Fin k, 0 ≤ hbdMatPow G n i j) ∧
        (∑ j : Fin k, hbdMatPow G n i j * w j) ≤ rho ^ n * w i ∧
        (∀ j : Fin k, hbdMatPow G n i j ≤ rho ^ n * (w i / w j))) ∧
      0 < -Real.log rho / 2 ∧
      Real.exp (-2 * (-Real.log rho / 2)) = rho) ∧
    (∀ m00 m01 m10 m11 wu rho : ℚ,
      hbdCheckCW2 m00 m01 m10 m11 wu rho →
      (∀ n : ℕ, ∀ i : Fin 2,
        (∀ j : Fin 2, 0 ≤ hbdMatPow (hbdMat2 m00 m01 m10 m11) n i j) ∧
        (∑ j : Fin 2, hbdMatPow (hbdMat2 m00 m01 m10 m11) n i j * hbdVec2 wu j) ≤
          (rho : ℝ) ^ n * hbdVec2 wu i ∧
        (∀ j : Fin 2, hbdMatPow (hbdMat2 m00 m01 m10 m11) n i j ≤
          (rho : ℝ) ^ n * (hbdVec2 wu i / hbdVec2 wu j))) ∧
      0 < -Real.log (rho : ℝ) / 2 ∧
      Real.exp (-2 * (-Real.log (rho : ℝ) / 2)) = (rho : ℝ)) ∧
    (∀ m00 m01 m10 m11 wu : ℚ,
      hbdCheckCW2Fail m00 m01 m10 m11 wu →
      ∀ (w : Fin 2 → ℝ) (rho : ℝ),
        (∀ i : Fin 2, 0 < w i) →
        (∀ i : Fin 2, (∑ j : Fin 2, hbdMat2 m00 m01 m10 m11 i j * w j) ≤ rho * w i) →
        1 < rho) ∧
    -- SU(2): B_25(U)+S_13(R) pass at 323/1000 & first-fail at 324/1000;
    --        B_17(U)+S_13(R) pass at 325/1000 & first-fail at 326/1000
    (hbdCheckCW2 (399036 / 1000000) (801251 / 1000000) (106172 / 1000000) (845856 / 1000000)
        (135619 / 100000) (989847 / 1000000) ∧
     hbdCheckCW2Fail (404959 / 1000000) (814096 / 1000000) (107486 / 1000000) (854923 / 1000000)
        (136449 / 100000) ∧
     hbdCheckCW2 (598960 / 1000000) (479168 / 1000000) (108817 / 1000000) (864088 / 1000000)
        (120819 / 100000) (995560 / 1000000) ∧
     hbdCheckCW2Fail (607139 / 1000000) (485711 / 1000000) (110160 / 1000000) (873350 / 1000000)
        (121433 / 100000) ∧
     (311 / 1000 : ℚ) < (317 / 1000 : ℚ) ∧
     (317 / 1000 : ℚ) < (323 / 1000 : ℚ) ∧
     (323 / 1000 : ℚ) < (324 / 1000 : ℚ) ∧
     (324 / 1000 : ℚ) < (325 / 1000 : ℚ) ∧
     (325 / 1000 : ℚ) < (326 / 1000 : ℚ) ∧
     (326 / 1000 : ℚ) < (185625 / 10000 : ℚ)) ∧
    -- SU(3): B_25(U)+S_13(R) pass at 606/1000 & first-fail at 607/1000;
    --        B_17(U)+S_13(R) pass at 607/1000 & first-fail at 608/1000
    (hbdCheckCW2 (394424 / 1000000) (778395 / 1000000) (110738 / 1000000) (855487 / 1000000)
        (128912 / 100000) (998244 / 1000000) ∧
     hbdCheckCW2Fail (398900 / 1000000) (787744 / 1000000) (111836 / 1000000) (862915 / 1000000)
        (129406 / 100000) ∧
     hbdCheckCW2 (588260 / 1000000) (470608 / 1000000) (111837 / 1000000) (862916 / 1000000)
        (116284 / 100000) (992966 / 1000000) ∧
     hbdCheckCW2Fail (594136 / 1000000) (475309 / 1000000) (112849 / 1000000) (869798 / 1000000)
        (116686 / 100000) ∧
     (589 / 1000 : ℚ) < (601 / 1000 : ℚ) ∧
     (601 / 1000 : ℚ) < (606 / 1000 : ℚ) ∧
     (606 / 1000 : ℚ) < (607 / 1000 : ℚ) ∧
     (607 / 1000 : ℚ) < (608 / 1000 : ℚ) ∧
     (608 / 1000 : ℚ) < (495 / 10 : ℚ)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro k G w rho hG hw hRhoPos hRhoLt1 hRow
    exact hbd_matpow_weitz_decay G w rho hG hw hRhoPos hRhoLt1 hRow
  · intro m00 m01 m10 m11 wu rho hCert
    rcases hCert with ⟨hwu, hrhoPos, hrhoLt1, hm00, hm01, hm10, hm11, hrow0, hrow1⟩
    refine hbd_matpow_weitz_decay (hbdMat2 m00 m01 m10 m11) (hbdVec2 wu) (rho : ℝ) ?_ ?_
      (by exact_mod_cast hrhoPos) (by exact_mod_cast hrhoLt1) ?_
    · intro i j
      fin_cases i <;> fin_cases j <;> dsimp [hbdMat2]
      · exact_mod_cast hm00
      · exact_mod_cast hm01
      · exact_mod_cast hm10
      · exact_mod_cast hm11
    · intro i
      fin_cases i <;> dsimp [hbdVec2]
      · exact_mod_cast hwu
      · norm_num
    · intro i
      fin_cases i
      · simp only [Fin.sum_univ_two, hbdMat2, hbdVec2, mul_one]
        exact_mod_cast hrow0
      · simp only [Fin.sum_univ_two, hbdMat2, hbdVec2, mul_one]
        exact_mod_cast hrow1
  · intro m00 m01 m10 m11 wu hFail w rho hw hRow
    exact hbd_cw2_fail_rules_out_contraction m00 m01 m10 m11 wu hFail w rho hw hRow
  · refine ⟨?_, ?_, ?_, ?_, by norm_num, by norm_num, by norm_num, by norm_num, by norm_num,
      by norm_num⟩
    · unfold hbdCheckCW2; norm_num
    · unfold hbdCheckCW2Fail; norm_num
    · unfold hbdCheckCW2; norm_num
    · unfold hbdCheckCW2Fail; norm_num
  · refine ⟨?_, ?_, ?_, ?_, by norm_num, by norm_num, by norm_num, by norm_num, by norm_num⟩
    · unfold hbdCheckCW2; norm_num
    · unfold hbdCheckCW2Fail; norm_num
    · unfold hbdCheckCW2; norm_num
    · unfold hbdCheckCW2Fail; norm_num


/-! ## Section 3: Universal 2-Step (`4^4 -> 2^4 -> 1^4`) Zero-Background (`A_bg = 0`) Linearized Balaban Schur-Complement Coercivity Preservation -/

/-- Squared Euclidean norm `||x||_2^2 = sum_i (x i)^2` on `Fin n -> R`. -/
def hbdNormSq {n : ℕ} (x : Fin n → ℝ) : ℝ :=
  ∑ i : Fin n, (x i) ^ 2

/-- Pointwise vector subtraction on `Fin n -> R`. -/
def hbdVecSub {n : ℕ} (u v : Fin n → ℝ) : Fin n → ℝ :=
  fun i => u i - v i

/-- Pointwise vector addition on `Fin n -> R`. -/
def hbdVecAdd {n : ℕ} (u v : Fin n → ℝ) : Fin n → ℝ :=
  fun i => u i + v i

/-- Scalar multiplication on `Fin n -> R`. -/
def hbdVecScale {n : ℕ} (s : ℝ) (u : Fin n → ℝ) : Fin n → ℝ :=
  fun i => s * u i

/-- 1-step Balaban Gaussian blocking quadratic action `S_1(a, b) = H_0(a) + gamma_1 ||Q_1 a - b||^2`. -/
def hbdBalabanStep1 {n0 n1 : ℕ} (H0 : (Fin n0 → ℝ) → ℝ)
    (Q1 : (Fin n0 → ℝ) → (Fin n1 → ℝ)) (gamma1 : ℝ)
    (a : Fin n0 → ℝ) (b : Fin n1 → ℝ) : ℝ :=
  H0 a + gamma1 * hbdNormSq (hbdVecSub (Q1 a) b)

/-- 2-step (`4^4 -> 2^4 -> 1^4`) coupled Balaban Gaussian blocking quadratic action
    `S_2(a, b, c) = H_0(a) + gamma_1 ||Q_1 a - b||^2 + gamma_2 ||Q_2 b - c||^2`. -/
def hbdBalabanStep2 {n0 n1 n2 : ℕ} (H0 : (Fin n0 → ℝ) → ℝ)
    (Q1 : (Fin n0 → ℝ) → (Fin n1 → ℝ)) (Q2 : (Fin n1 → ℝ) → (Fin n2 → ℝ))
    (gamma1 gamma2 : ℝ) (a : Fin n0 → ℝ) (b : Fin n1 → ℝ) (c : Fin n2 → ℝ) : ℝ :=
  H0 a + gamma1 * hbdNormSq (hbdVecSub (Q1 a) b) + gamma2 * hbdNormSq (hbdVecSub (Q2 b) c)

/-- Exact 1-step Schur-complement coercivity floor `c_1 = c_0 * gamma / (c_0 + gamma * sigma^2)`. -/
noncomputable def hbdCoercStep (cPrev sigma gamma : ℝ) : ℝ :=
  (cPrev * gamma) / (cPrev + gamma * sigma ^ 2)

private theorem hbd_harmonic_young_vec {m : ℕ} (u v : Fin m → ℝ) (alpha beta : ℝ)
    (hA : 0 < alpha) (hB : 0 < beta) :
    (alpha * beta / (alpha + beta)) * hbdNormSq v ≤
      alpha * hbdNormSq u + beta * hbdNormSq (hbdVecSub u v) := by
  have hAB : 0 < alpha + beta := by linarith
  have hABne : alpha + beta ≠ 0 := ne_of_gt hAB
  unfold hbdNormSq hbdVecSub
  rw [Finset.mul_sum, Finset.mul_sum, Finset.mul_sum, ← Finset.sum_add_distrib]
  refine Finset.sum_le_sum fun i _ => ?_
  have hSq :
      alpha * (u i) ^ 2 + beta * (u i - v i) ^ 2 - (alpha * beta / (alpha + beta)) * (v i) ^ 2 =
        ((alpha + beta) * u i - beta * v i) ^ 2 / (alpha + beta) := by
    field_simp [hABne]
    ring
  have hNn : 0 ≤ ((alpha + beta) * u i - beta * v i) ^ 2 / (alpha + beta) :=
    div_nonneg (sq_nonneg _) (le_of_lt hAB)
  linarith

private theorem hbd_step_coercivity {n0 n1 : ℕ} (H0 : (Fin n0 → ℝ) → ℝ)
    (Q1 : (Fin n0 → ℝ) → (Fin n1 → ℝ)) (c0 sigma1 gamma1 : ℝ)
    (hc0 : 0 < c0) (hs1 : 0 < sigma1) (hg1 : 0 < gamma1)
    (hCoerc : ∀ a : Fin n0 → ℝ, c0 * hbdNormSq a ≤ H0 a)
    (hOp : ∀ a : Fin n0 → ℝ, hbdNormSq (Q1 a) ≤ sigma1 ^ 2 * hbdNormSq a) :
    0 < hbdCoercStep c0 sigma1 gamma1 ∧
    ∀ (a : Fin n0 → ℝ) (b : Fin n1 → ℝ),
      hbdCoercStep c0 sigma1 gamma1 * hbdNormSq b ≤ hbdBalabanStep1 H0 Q1 gamma1 a b := by
  have hs1sq : 0 < sigma1 ^ 2 := sq_pos_of_pos hs1
  have hDenPos : 0 < c0 + gamma1 * sigma1 ^ 2 := by positivity
  have hC1Pos : 0 < hbdCoercStep c0 sigma1 gamma1 := by
    unfold hbdCoercStep
    positivity
  refine ⟨hC1Pos, fun a b => ?_⟩
  have hAlphaPos : 0 < c0 / sigma1 ^ 2 := div_pos hc0 hs1sq
  have hYoung := hbd_harmonic_young_vec (Q1 a) b (c0 / sigma1 ^ 2) gamma1 hAlphaPos hg1
  have hCoeffEq : (c0 / sigma1 ^ 2 * gamma1) / (c0 / sigma1 ^ 2 + gamma1) =
      hbdCoercStep c0 sigma1 gamma1 := by
    unfold hbdCoercStep
    field_simp [ne_of_gt hs1sq, ne_of_gt hDenPos]
  rw [hCoeffEq] at hYoung
  have hQLe : (c0 / sigma1 ^ 2) * hbdNormSq (Q1 a) ≤ c0 * hbdNormSq a := by
    have h1 := mul_le_mul_of_nonneg_left (hOp a) (le_of_lt hAlphaPos)
    have hEq : (c0 / sigma1 ^ 2) * (sigma1 ^ 2 * hbdNormSq a) = c0 * hbdNormSq a := by
      field_simp [ne_of_gt hs1sq]
    linarith
  have hH0 := hCoerc a
  unfold hbdBalabanStep1
  linarith

/-- **Headline Theorem 3 (Universal 2-Step `4^4 -> 2^4 -> 1^4` Balaban Block-Spin Schur-Complement Coercivity Preservation):**
    1. For ANY finite dimensions `n_0, n_1, n_2`, ANY fine quadratic action `H_0` obeying axial-gauge
       coercivity `c_0 ||a||^2 <= H_0(a)` (`c_0 > 0`), ANY bounded blocking maps `Q_1, Q_2` with
       `||Q_k x||^2 <= sigma_k^2 ||x||^2` (`sigma_k > 0`), and ANY Gaussian blocking weights
       `gamma_1, gamma_2 > 0`:
       - Step 1 (`4^4 -> 2^4`): `0 < c_1` and `c_1 ||b||^2 <= H_0(a) + gamma_1 ||Q_1 a - b||^2`
         for ALL `(a, b)`, where `c_1 = c_0 gamma_1 / (c_0 + gamma_1 sigma_1^2)`.
       - Step 2 (`2^4 -> 1^4`): `0 < c_2` and
         `c_2 ||c||^2 <= H_0(a) + gamma_1 ||Q_1 a - b||^2 + gamma_2 ||Q_2 b - c||^2`
         for ALL `(a, b, c)`, where `c_2 = c_1 gamma_2 / (c_1 + gamma_2 sigma_2^2)`.
       - Exact harmonic-resistance law: `1 / c_2 = (sigma_1^2 sigma_2^2) / c_0 + sigma_2^2 / gamma_1 + 1 / gamma_2`.
    2. Concrete 4D `D_4` instantiations (`sigma_1 = sigma_2 = 1`, `gamma_1 = gamma_2 = 8`):
       - Single-24-cell axial-gauge floor `c_0 = 1 / 264`: preserves exact `c_1 = 8 / 2113 > 0`
         at Step 1 (`1 / c_1 = 264 + 1/8`) and `c_2 = 4 / 1057 > 0` at Step 2 (`1 / c_2 = 264 + 1/4`).
       - `D_4` `p = 0` optical-gap-12 Schur complement (`c_0 = 12`): yields exact Step-1 optical gap
         `c_1 = 24 / 5` (`4.8`) and exact Step-2 optical gap `c_2 = 3`. -/
theorem thm_hbdym_twostep_balaban_schur_coercivity_preservation :
    (∀ {n0 n1 n2 : ℕ} (H0 : (Fin n0 → ℝ) → ℝ)
      (Q1 : (Fin n0 → ℝ) → (Fin n1 → ℝ)) (Q2 : (Fin n1 → ℝ) → (Fin n2 → ℝ))
      (c0 sigma1 sigma2 gamma1 gamma2 : ℝ),
      0 < c0 → 0 < sigma1 → 0 < sigma2 → 0 < gamma1 → 0 < gamma2 →
      (∀ a : Fin n0 → ℝ, c0 * hbdNormSq a ≤ H0 a) →
      (∀ a : Fin n0 → ℝ, hbdNormSq (Q1 a) ≤ sigma1 ^ 2 * hbdNormSq a) →
      (∀ b : Fin n1 → ℝ, hbdNormSq (Q2 b) ≤ sigma2 ^ 2 * hbdNormSq b) →
      let c1 := hbdCoercStep c0 sigma1 gamma1
      let c2 := hbdCoercStep c1 sigma2 gamma2
      0 < c1 ∧ 0 < c2 ∧
      (∀ (a : Fin n0 → ℝ) (b : Fin n1 → ℝ),
        c1 * hbdNormSq b ≤ hbdBalabanStep1 H0 Q1 gamma1 a b) ∧
      (∀ (a : Fin n0 → ℝ) (b : Fin n1 → ℝ) (c : Fin n2 → ℝ),
        c2 * hbdNormSq c ≤ hbdBalabanStep2 H0 Q1 Q2 gamma1 gamma2 a b c) ∧
      1 / c2 = (sigma1 ^ 2 * sigma2 ^ 2) / c0 + sigma2 ^ 2 / gamma1 + 1 / gamma2) ∧
    (hbdCoercStep (1 / 264) 1 8 = (8 / 2113 : ℝ) ∧
     hbdCoercStep (hbdCoercStep (1 / 264) 1 8) 1 8 = (4 / 1057 : ℝ) ∧
     hbdCoercStep 12 1 8 = (24 / 5 : ℝ) ∧
     hbdCoercStep (hbdCoercStep 12 1 8) 1 8 = (3 : ℝ)) := by
  refine ⟨?_, ?_⟩
  · intro n0 n1 n2 H0 Q1 Q2 c0 sigma1 sigma2 gamma1 gamma2 hc0 hs1 hs2 hg1 hg2 hCoerc hOp1 hOp2 c1 c2
    have hS1 := hbd_step_coercivity H0 Q1 c0 sigma1 gamma1 hc0 hs1 hg1 hCoerc hOp1
    have hC1Pos : 0 < c1 := hS1.1
    have hS2 := hbd_step_coercivity (fun b => c1 * hbdNormSq b) Q2 c1 sigma2 gamma2
      hC1Pos hs2 hg2 (fun _ => le_rfl) hOp2
    refine ⟨hC1Pos, hS2.1, hS1.2, ?_, ?_⟩
    · intro a b c
      have h1 := hS1.2 a b
      have h2 := hS2.2 b c
      unfold hbdBalabanStep1 at h1 h2
      unfold hbdBalabanStep2
      linarith
    · dsimp only [c2, c1, hbdCoercStep]
      have hDen1 : c0 + gamma1 * sigma1 ^ 2 ≠ 0 := by positivity
      have hDen2 : c0 * gamma1 / (c0 + gamma1 * sigma1 ^ 2) + gamma2 * sigma2 ^ 2 ≠ 0 := by
        positivity
      field_simp [ne_of_gt hc0, ne_of_gt hg1, ne_of_gt hg2, hDen1, hDen2]
      ring
  · unfold hbdCoercStep
    refine ⟨by norm_num, by norm_num, by norm_num, by norm_num⟩


/-! ## Section 4: Exact 2-Step `D_4` Zero-Background (`A_bg = 0`) Free Abelian Covariant Gauge Intertwining, Orbit Invariance, and Zero Aliasing -/

/-- Exact `24` shell-2 vectors of `D_4` (`||v||^2 = 4`). -/
def hbdShell2 (k : Fin 24) : Fin 4 → ℤ :=
  match k.val with
  | 0 => ![2, 0, 0, 0]   | 1 => ![-2, 0, 0, 0]
  | 2 => ![0, 2, 0, 0]   | 3 => ![0, -2, 0, 0]
  | 4 => ![0, 0, 2, 0]   | 5 => ![0, 0, -2, 0]
  | 6 => ![0, 0, 0, 2]   | 7 => ![0, 0, 0, -2]
  | m =>
    let idx := m - 8
    ![if (idx &&& 1) ≠ 0 then 1 else -1,
      if (idx &&& 2) ≠ 0 then 1 else -1,
      if (idx &&& 4) ≠ 0 then 1 else -1,
      if (idx &&& 8) ≠ 0 then 1 else -1]

/-- Exact reciprocal coset phase sign `(-1)^{pi_s · v / pi}` for `s in Fin 16` and `v in D_4`. -/
def hbdCosetSign (s : Fin 16) (v : Fin 4 → ℤ) : ℤ :=
  let s0 : ℤ := if (s.val &&& 1) ≠ 0 then 1 else 0
  let s1 : ℤ := if (s.val &&& 2) ≠ 0 then 1 else 0
  let s2 : ℤ := if (s.val &&& 4) ≠ 0 then 1 else 0
  let s3 : ℤ := if (s.val &&& 8) ≠ 0 then 1 else 0
  let n0 : ℤ := (v 0 + v 1 + v 2 + v 3) / 2
  let n1 : ℤ := (v 0 - v 1 - v 2 - v 3) / 2
  let n2 : ℤ := -(v 2 + v 3)
  let n3 : ℤ := -v 3
  if (s0 * n0 + s1 * n1 + s2 * n2 + s3 * n3) % 2 = 0 then 1 else -1

/-- `128`-scaled `W(F_4)`-symmetric 24-cell Voronoi scalar kernel `128 * q_0(pi_s)` on `D_4 / 2 D_4`
    (identical at both Level 1 `D_4 / 4 D_4 -> 2 D_4 / 4 D_4` and Level 2 `2 D_4 / 4 D_4 -> 4 D_4 / 4 D_4`). -/
def hbdVoronoiScaled128 (s : Fin 16) : ℤ :=
  8 +
  4 * (∑ k : Fin 24, hbdCosetSign s (Vibe.Base.D4.root24 k)) +
  (∑ k : Fin 24, hbdCosetSign s (hbdShell2 k))

private theorem hbd_voronoi_zero_aliasing_decide :
    hbdVoronoiScaled128 ⟨0, by decide⟩ = 128 ∧
    (∀ s : Fin 16, s.val ≠ 0 → hbdVoronoiScaled128 s = 0) := by
  decide

/-- **Headline Theorem 4 (Exact 2-Step `D_4` Covariant Gauge Intertwining, Gauge-Orbit Invariance, and `4^4 -> 2^4 -> 1^4` Zero Aliasing):**
    1. For ANY linear operators `Q_1, Q_2`, gauge coboundaries `d_0^{(0)}, d_0^{(1)}, d_0^{(2)}`,
       scalar blocking maps `Q_{0,1}, Q_{0,2}`, and gauge-invariant fine action `H_0` obeying
       `H_0(a + d_0^{(0)} phi) = H_0(a)`, `Q_1 (d_0^{(0)} phi) = (1/2) d_0^{(1)} (Q_{0,1} phi)`,
       and `Q_2 (d_0^{(1)} psi) = (1/2) d_0^{(2)} (Q_{0,2} psi)`:
       - Exact 2-step covariant intertwining:
         `Q_2 (Q_1 (d_0^{(0)} phi)) = (1/4) d_0^{(2)} (Q_{0,2} (Q_{0,1} phi))`.
       - Exact 1-step gauge-orbit invariance: whenever `Q_{0,1} phi = 2 psi`,
         `S_1(a + d_0^{(0)} phi, b + d_0^{(1)} psi) = S_1(a, b)`.
       - Exact 2-step (`4^4 -> 2^4 -> 1^4`) gauge-orbit invariance: whenever `Q_{0,1} phi = 2 psi`
         and `Q_{0,2} psi = 2 chi`,
         `S_2(a + d_0^{(0)} phi, b + d_0^{(1)} psi, c + d_0^{(2)} chi) = S_2(a, b, c)`.
    2. Exact 2-step Fourier phase identity for the `D_4` link blocking factor:
       `((1 + z^2)/2) * ((1 + z)/2) * (z - 1) = (1/4) * (z^4 - 1)` for all `z : R`.
    3. `decide`-verified `4^4 = 256 -> 2^4 = 16 -> 1^4 = 1` 24-cell Voronoi partition of unity
       (`16 * 16 = 256`, `1 + 24*(1/2) + 24*(1/8) = 16`) and exact zero aliasing `q_0(pi_s) = 0`
       on all `15` nonzero cosets at both Level 1 and Level 2. -/
theorem thm_hbdym_twostep_d4_covariant_gauge_intertwining_and_orbit_invariance :
    (∀ {n0 n1 n2 v0 v1 v2 : ℕ}
      (H0 : (Fin n0 → ℝ) → ℝ)
      (Q1 : (Fin n0 → ℝ) → (Fin n1 → ℝ)) (Q2 : (Fin n1 → ℝ) → (Fin n2 → ℝ))
      (d00 : (Fin v0 → ℝ) → (Fin n0 → ℝ))
      (d01 : (Fin v1 → ℝ) → (Fin n1 → ℝ))
      (d02 : (Fin v2 → ℝ) → (Fin n2 → ℝ))
      (Q01 : (Fin v0 → ℝ) → (Fin v1 → ℝ)) (Q02 : (Fin v1 → ℝ) → (Fin v2 → ℝ))
      (gamma1 gamma2 : ℝ),
      (∀ a x, Q1 (hbdVecAdd a x) = hbdVecAdd (Q1 a) (Q1 x)) →
      (∀ b y, Q2 (hbdVecAdd b y) = hbdVecAdd (Q2 b) (Q2 y)) →
      (∀ s b, Q2 (hbdVecScale s b) = hbdVecScale s (Q2 b)) →
      (∀ s ψ, d01 (hbdVecScale s ψ) = hbdVecScale s (d01 ψ)) →
      (∀ s χ, d02 (hbdVecScale s χ) = hbdVecScale s (d02 χ)) →
      (∀ a φ, H0 (hbdVecAdd a (d00 φ)) = H0 a) →
      (∀ φ, Q1 (d00 φ) = hbdVecScale (1 / 2) (d01 (Q01 φ))) →
      (∀ ψ, Q2 (d01 ψ) = hbdVecScale (1 / 2) (d02 (Q02 ψ))) →
      (∀ φ, Q2 (Q1 (d00 φ)) = hbdVecScale (1 / 4) (d02 (Q02 (Q01 φ)))) ∧
      (∀ a b φ ψ, Q01 φ = hbdVecScale 2 ψ →
        hbdBalabanStep1 H0 Q1 gamma1 (hbdVecAdd a (d00 φ)) (hbdVecAdd b (d01 ψ)) =
          hbdBalabanStep1 H0 Q1 gamma1 a b) ∧
      (∀ a b c φ ψ χ, Q01 φ = hbdVecScale 2 ψ → Q02 ψ = hbdVecScale 2 χ →
        hbdBalabanStep2 H0 Q1 Q2 gamma1 gamma2
          (hbdVecAdd a (d00 φ)) (hbdVecAdd b (d01 ψ)) (hbdVecAdd c (d02 χ)) =
          hbdBalabanStep2 H0 Q1 Q2 gamma1 gamma2 a b c)) ∧
    (∀ z : ℝ, ((1 + z ^ 2) / 2) * ((1 + z) / 2) * (z - 1) = (1 / 4 : ℝ) * (z ^ 4 - 1)) ∧
    ((1 : ℚ) + 24 * (1 / 2 : ℚ) + 24 * (1 / 8 : ℚ) = 16 ∧
     16 * 16 = 256 ∧
     hbdVoronoiScaled128 ⟨0, by decide⟩ = 128 ∧
     (∀ s : Fin 16, s.val ≠ 0 → hbdVoronoiScaled128 s = 0)) := by
  refine ⟨?_, fun z => by ring, ⟨by norm_num, by norm_num,
    hbd_voronoi_zero_aliasing_decide.1, hbd_voronoi_zero_aliasing_decide.2⟩⟩
  intro n0 n1 n2 v0 v1 v2 H0 Q1 Q2 d00 d01 d02 Q01 Q02 gamma1 gamma2
    hQ1Add hQ2Add hQ2Sc hd01Sc hd02Sc hH0Inv hInt1 hInt2
  have hHalfTwo : ∀ {m : ℕ} (x : Fin m → ℝ), hbdVecScale (1 / 2) (hbdVecScale 2 x) = x := by
    intro m x; funext i; unfold hbdVecScale; ring
  have hDiffCancel : ∀ {m : ℕ} (u v d : Fin m → ℝ),
      hbdVecSub (hbdVecAdd u d) (hbdVecAdd v d) = hbdVecSub u v := by
    intro m u v d; funext i; unfold hbdVecSub hbdVecAdd; ring
  refine ⟨?_, ?_, ?_⟩
  · intro φ
    rw [hInt1 φ, hQ2Sc, hInt2 (Q01 φ)]
    funext i
    unfold hbdVecScale
    ring
  · intro a b φ ψ hLift1
    unfold hbdBalabanStep1
    rw [hH0Inv a φ, hQ1Add a (d00 φ), hInt1 φ, hLift1, hd01Sc, hHalfTwo, hDiffCancel]
  · intro a b c φ ψ χ hLift1 hLift2
    unfold hbdBalabanStep2
    rw [hH0Inv a φ, hQ1Add a (d00 φ), hInt1 φ, hLift1, hd01Sc, hHalfTwo, hDiffCancel,
      hQ2Add b (d01 ψ), hInt2 ψ, hLift2, hd02Sc, hHalfTwo, hDiffCancel]


/-! ## Section 5: Sharp Negative Controls (Broken-Gauge Zero-Mode Collapse & `4D U(1)` Failure) -/

/-- Zero vector on `Fin n -> R`. -/
def hbdVecZero (n : ℕ) : Fin n → ℝ := fun _ => 0

/-- **Headline Theorem 5 (Sharp Negative Controls: Broken-Gauge Zero-Mode Collapse & Abelian `4D U(1)` Failure):**
    1. **Broken-Gauge-Fixing Zero-Mode Collapse Across Steps `0 -> 1 -> 2`:**
       If `H_0(0) = 0` and `H_0` is gauge-invariant without spanning-tree axial gauge fixing, then
       under ANY 2-step covariant gauge lift `(phi, psi, chi)` (`Q_{0,1} phi = 2 psi`, `Q_{0,2} psi = 2 chi`):
       - `H_0(d_0^{(0)} phi) = 0`, `S_1(d_0^{(0)} phi, d_0^{(1)} psi) = 0`, and
         `S_2(d_0^{(0)} phi, d_0^{(1)} psi, d_0^{(2)} chi) = 0` identically!
       - Whenever `d_0^{(0)} phi != 0`, NO positive coercivity floor `c > 0` holds at Step 0;
         whenever `d_0^{(2)} chi != 0`, NO positive coercivity floor `c > 0` holds at Step 2!
    2. **Abelian `4D U(1)` Contraction Failure at Certified `SU(2)` Higher-Block Coupling `beta = 325/1000`:**
       Because `lambda_1(S^1) = 1` vs `lambda_1(S^3) = 3`, `c_{U(1)}(beta) = beta / 2 = 2 c_{SU(2)}(beta)`,
       so at `beta = 325/1000`, `c_{U(1)} = 13/80 = 0.1625`, giving single-link `D_4` contraction
       `(4 + 4 sqrt 7) c_{U(1)} > 2 > 1` and coupled `S_13(R)` contraction lower bound
       `2 c_{U(1)} + 114 c_{U(1)}^2 / (1 - 3 c_{U(1)}) > 6 > 1` (strictly violating contraction).
    3. **Honest Open Intermediate Crossover Window:**
       Higher-block strong-coupling `beta_D` plus 2-step UV Balaban coercivity `c_2 > 0` still leave
       strictly non-empty open crossover windows `(beta_D, beta_UV)` for both `SU(2)` and `SU(3)`
       where an explicit positive-endpoint profile vanishes at the positive midpoint
       `(beta_D + beta_UV) / 2 > 0`. -/
theorem thm_hbdym_broken_gauge_zero_mode_and_u1_negative_controls :
    (∀ {n0 n1 n2 v0 v1 v2 : ℕ}
      (H0 : (Fin n0 → ℝ) → ℝ)
      (Q1 : (Fin n0 → ℝ) → (Fin n1 → ℝ)) (Q2 : (Fin n1 → ℝ) → (Fin n2 → ℝ))
      (d00 : (Fin v0 → ℝ) → (Fin n0 → ℝ))
      (d01 : (Fin v1 → ℝ) → (Fin n1 → ℝ))
      (d02 : (Fin v2 → ℝ) → (Fin n2 → ℝ))
      (Q01 : (Fin v0 → ℝ) → (Fin v1 → ℝ)) (Q02 : (Fin v1 → ℝ) → (Fin v2 → ℝ))
      (gamma1 gamma2 : ℝ),
      H0 (hbdVecZero n0) = 0 →
      (∀ s ψ, d01 (hbdVecScale s ψ) = hbdVecScale s (d01 ψ)) →
      (∀ s χ, d02 (hbdVecScale s χ) = hbdVecScale s (d02 χ)) →
      (∀ a φ, H0 (hbdVecAdd a (d00 φ)) = H0 a) →
      (∀ φ, Q1 (d00 φ) = hbdVecScale (1 / 2) (d01 (Q01 φ))) →
      (∀ ψ, Q2 (d01 ψ) = hbdVecScale (1 / 2) (d02 (Q02 ψ))) →
      ∀ φ ψ χ, Q01 φ = hbdVecScale 2 ψ → Q02 ψ = hbdVecScale 2 χ →
        H0 (d00 φ) = 0 ∧
        hbdBalabanStep1 H0 Q1 gamma1 (d00 φ) (d01 ψ) = 0 ∧
        hbdBalabanStep2 H0 Q1 Q2 gamma1 gamma2 (d00 φ) (d01 ψ) (d02 χ) = 0 ∧
        ((∃ i : Fin n0, d00 φ i ≠ 0) →
          ∀ c : ℝ, 0 < c → ¬ (∀ a : Fin n0 → ℝ, c * hbdNormSq a ≤ H0 a)) ∧
        ((∃ i : Fin n2, d02 χ i ≠ 0) →
          ∀ c : ℝ, 0 < c →
            ¬ (∀ a b v, c * hbdNormSq v ≤ hbdBalabanStep2 H0 Q1 Q2 gamma1 gamma2 a b v))) ∧
    (let beta : ℝ := 325 / 1000
     let cSu2 : ℝ := beta / 4
     let cU1 : ℝ := beta / 2
     cU1 = 2 * cSu2 ∧
     4 * cSu2 < 4 * cU1 ∧
     (2 : ℝ) < (4 + 4 * Real.sqrt 7) * cU1 ∧
     (6 : ℝ) < 2 * cU1 + 114 * cU1 ^ 2 / (1 - 3 * cU1)) ∧
    (∀ betaD betaUV : ℝ, 0 < betaD → betaD < betaUV →
      let m : ℝ → ℝ := fun b => (b - (betaD + betaUV) / 2) ^ 2
      0 < (betaD + betaUV) / 2 ∧
      (∀ b, 0 ≤ m b) ∧
      (∀ b, b ≤ betaD → 0 < m b) ∧
      (∀ b, betaUV ≤ b → 0 < m b) ∧
      m ((betaD + betaUV) / 2) = 0) := by
  refine ⟨?_, ?_, ?_⟩
  · intro n0 n1 n2 v0 v1 v2 H0 Q1 Q2 d00 d01 d02 Q01 Q02 gamma1 gamma2
      hH0Z hd01Sc hd02Sc hH0Inv hInt1 hInt2 φ ψ χ hLift1 hLift2
    have hZeroAdd : ∀ {m : ℕ} (x : Fin m → ℝ), hbdVecAdd (hbdVecZero m) x = x := by
      intro m x; funext i; unfold hbdVecAdd hbdVecZero; ring
    have hHalfTwo : ∀ {m : ℕ} (x : Fin m → ℝ), hbdVecScale (1 / 2) (hbdVecScale 2 x) = x := by
      intro m x; funext i; unfold hbdVecScale; ring
    have hSubSelf : ∀ {m : ℕ} (x : Fin m → ℝ), hbdNormSq (hbdVecSub x x) = 0 := by
      intro m x; unfold hbdNormSq hbdVecSub
      exact Finset.sum_eq_zero fun i _ => by ring
    have hH0Phi : H0 (d00 φ) = 0 := by
      rw [← hZeroAdd (d00 φ), hH0Inv (hbdVecZero n0) φ, hH0Z]
    have hQ1Phi : Q1 (d00 φ) = d01 ψ := by
      rw [hInt1 φ, hLift1, hd01Sc, hHalfTwo]
    have hQ2Psi : Q2 (d01 ψ) = d02 χ := by
      rw [hInt2 ψ, hLift2, hd02Sc, hHalfTwo]
    have hS1Z : hbdBalabanStep1 H0 Q1 gamma1 (d00 φ) (d01 ψ) = 0 := by
      unfold hbdBalabanStep1
      rw [hH0Phi, hQ1Phi, hSubSelf, mul_zero, add_zero]
    have hS2Z : hbdBalabanStep2 H0 Q1 Q2 gamma1 gamma2 (d00 φ) (d01 ψ) (d02 χ) = 0 := by
      unfold hbdBalabanStep2
      rw [hH0Phi, hQ1Phi, hQ2Psi, hSubSelf, hSubSelf, mul_zero, mul_zero, add_zero, add_zero]
    have hPosNorm : ∀ {m : ℕ} (v : Fin m → ℝ), (∃ i : Fin m, v i ≠ 0) → 0 < hbdNormSq v := by
      intro m v ⟨i0, hi0⟩
      have hSqPos : 0 < (v i0) ^ 2 := sq_pos_of_ne_zero hi0
      have hLe : (v i0) ^ 2 ≤ hbdNormSq v :=
        Finset.single_le_sum (fun i _ => sq_nonneg (v i)) (Finset.mem_univ i0)
      linarith
    refine ⟨hH0Phi, hS1Z, hS2Z, ?_, ?_⟩
    · intro hNe c hc hAll
      have h1 := hAll (d00 φ)
      have hN := hPosNorm (d00 φ) hNe
      rw [hH0Phi] at h1
      nlinarith
    · intro hNe c hc hAll
      have h1 := hAll (d00 φ) (d01 ψ) (d02 χ)
      have hN := hPosNorm (d02 χ) hNe
      rw [hS2Z] at h1
      nlinarith
  · have hS7Lo : (2645 / 1000 : ℝ) < Real.sqrt 7 := (Real.lt_sqrt (by norm_num)).mpr (by norm_num)
    refine ⟨by norm_num, by norm_num, by linarith, by norm_num⟩
  · intro betaD betaUV hPos hLt
    refine ⟨by linarith, fun b => sq_nonneg _, fun b hb => sq_pos_of_ne_zero (by linarith),
      fun b hb => sq_pos_of_ne_zero (by linarith), by ring⟩

end HigherBlockD4YangMillsAndBalabanRG
end Vibe

end
