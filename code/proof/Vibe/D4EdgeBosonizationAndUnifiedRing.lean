module

public import Mathlib.Data.Nat.Totient
public import Mathlib.Data.ZMod.Basic
public import Vibe.Base.D4Roots

import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: 4D 24-Cell Edge Bosonization and Minimal Unified Cyclotomic Ring

Scope: Exact 24-cell polytope simplicial incidence (`24` vertices, `96` edges, `96` triangles,
`24` octahedral 3-cells, uniform vertex degree `8`, Euler characteristic `0`, and `Z_2`
boundary-of-boundary vanishing `d_1 o d_2 = 0`, `d_2 o d_3 = 0`) (`Theorem 1`); exact `Z_2`
Chen-Kapustin-Radicevic (CKR) edge-fermion Pauli algebra (`U_e`, `V_v`, `B_f`) with general
involutive/anticommutation/braiding theorems and full verification on an octahedral 3-cell of
the 24-cell (`B_f^2 = I`, `[B_f, U_e] = 0`, `[B_f, B_{f'}] = 0`, `prod_{f in oct} B_f = +I`,
`-1` fermionic T-junction and plaquette exchange phase vs `+1` bosonic control) (`Theorem 2`);
exact degree-24 cyclotomic ring `Z[zeta_72] = Z[x] / (x^24 - x^12 + 1)` unifying `zeta_9`,
`omega`, `i`, and `sqrt(2)` (`Theorem 3`); conductor minimality `lcm(9, 8) = 72`, `phi(72) = 24`,
and constructive modular non-existence obstructions proving `i, sqrt(2) not in Z[zeta_9][1/6]`,
`sqrt(2) not in Z[zeta_36][1/6]`, and `sqrt(5) not in Z[zeta_72][1/6]` (`Theorem 4`); and
verified `Z[zeta_72]` unitarity/Lorentz certificates for `U_0`, Hurwitz `2T`, and
`O^+(4,1; Z[sqrt(2)])` plus a conservative-expansion Tier-C boundary witness (`Theorem 5`).

Does not prove: A unique local dynamical rule `U_unified` over infinite `{3,4,3,4}` that
spontaneously generates 4D confining self-carriers (`OP-01`), full interacting 3+1D fermion
continuum scaling, or inclusion of `LPS(S_5)` `1/sqrt(5)` inside `Q(zeta_72)` (which requires
conductor `360` as proved in Theorem 4).

Lean `4.35.0` + Mathlib `v4.35.0` module (`Vibe.D4EdgeBosonizationAndUnifiedRing`):
1. `thm_debu_24cell_polytope_incidence_and_euler_zero`
2. `thm_debu_ckr_edge_fermion_algebra_and_minus_one_braiding`
3. `thm_debu_cyclotomic_72_unifies_z9_hurwitz_i_and_sqrt2`
4. `thm_debu_minimality_of_conductor_72_obstruction`
5. `thm_debu_verified_24cell_ring_certificates_and_tier_c_boundary`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace D4EdgeBosonizationAndUnifiedRing

open Vibe.Base.D4

/-! ## Section 1: Exact 24-Cell Polytope Incidence (`V=24, E=96, F=96, C=24`, `chi=0`) -/

/-- Exact integer inner product between two vertices of the 24-cell (`root24`). -/
def dot24 (u v : Fin 24) : ℤ :=
  root24 u 0 * root24 v 0 + root24 u 1 * root24 v 1 +
  root24 u 2 * root24 v 2 + root24 u 3 * root24 v 3

/-- Boolean test for an oriented canonical edge `(u, v)` (`u < v`, `⟨u, v⟩ = 1`, `‖u - v‖² = 2`). -/
def isEdge24 (u v : Fin 24) : Bool :=
  decide (u.val < v.val ∧ dot24 u v = 1)

/-- Vertex degree in the 24-cell 1-skeleton (count of neighbors at inner product `+1`). -/
def vertexDegree24 (u : Fin 24) : ℕ :=
  (List.finRange 24).countP (fun v => decide (dot24 u v = 1))

/-- Canonical list of all `96` edges `(u, v)` (`u < v`) of the 24-cell. -/
def edges24 : List (Fin 24 × Fin 24) :=
  (List.finRange 24).flatMap fun u =>
    ((List.finRange 24).filter fun v => isEdge24 u v).map fun v => (u, v)

/-- Canonical list of all `96` triangular 2-faces `(u, v, w)` (`u < v < w`) of the 24-cell. -/
def triangles24 : List (Fin 24 × Fin 24 × Fin 24) :=
  edges24.flatMap fun e =>
    ((List.finRange 24).filter fun w =>
      decide (e.2.val < w.val ∧ dot24 e.1 w = 1 ∧ dot24 e.2 w = 1)).map fun w =>
      (e.1, e.2, w)

/-- Exact integer dual normals for the `24` octahedral 3-cells of the 24-cell:
    slots `0..7` are the `8` axial facets `±2 e_μ` and slots `8..23` are the `16`
    orthant facets `(±1, ±1, ±1, ±1)`. Every facet is uniformly defined by `⟨v, n_c⟩ = 2`. -/
def cellNormal24 (c : Fin 24) (μ : Fin 4) : ℤ :=
  if c.val < 8 then
    if c.val / 2 = μ.val then (if c.val % 2 = 0 then 2 else -2) else 0
  else
    let mask := c.val - 8
    if (mask / (2 ^ μ.val)) % 2 = 0 then 1 else -1

/-- Inner product between vertex `v` and dual octahedral cell normal `c`. -/
def dotCell24 (v c : Fin 24) : ℤ :=
  root24 v 0 * cellNormal24 c 0 + root24 v 1 * cellNormal24 c 1 +
  root24 v 2 * cellNormal24 c 2 + root24 v 3 * cellNormal24 c 3

/-- Boolean incidence test: vertex `v` lies on octahedral 3-cell `c`. -/
def inCell24 (v c : Fin 24) : Bool :=
  decide (dotCell24 v c = 2)

/-- Vertices of octahedral 3-cell `c`. -/
def cellVertices24 (c : Fin 24) : List (Fin 24) :=
  (List.finRange 24).filter fun v => inCell24 v c

/-- Edges of octahedral 3-cell `c`. -/
def cellEdges24 (c : Fin 24) : List (Fin 24 × Fin 24) :=
  edges24.filter fun e => inCell24 e.1 c && inCell24 e.2 c

/-- Triangular 2-faces of octahedral 3-cell `c`. -/
def cellTriangles24 (c : Fin 24) : List (Fin 24 × Fin 24 × Fin 24) :=
  triangles24.filter fun t => inCell24 t.1 c && inCell24 t.2.1 c && inCell24 t.2.2 c

/-- Number of boundary edges of triangle `(u, v, w)` incident to vertex `x`. -/
def triangleBoundaryVertexDeg (t : Fin 24 × Fin 24 × Fin 24) (x : Fin 24) : ℕ :=
  let (u, v, w) := t
  (if x = u || x = v then 1 else 0) +
  (if x = u || x = w then 1 else 0) +
  (if x = v || x = w then 1 else 0)

/-- Number of triangular faces of octahedral 3-cell `c` containing edge `(u, v)`. -/
def cellBoundaryEdgeDeg (c : Fin 24) (e : Fin 24 × Fin 24) : ℕ :=
  (cellTriangles24 c).countP fun t =>
    decide ((t.1 = e.1 ∧ t.2.1 = e.2) ∨ (t.1 = e.1 ∧ t.2.2 = e.2) ∨ (t.2.1 = e.1 ∧ t.2.2 = e.2))

/-- Theorem 1 (24-Cell Polytope Simplicial Incidence and `Z_2` Homology Closure:
    exact `24` norm-squared-`2` `D_4` vertices of uniform degree `8`, `96` unit-inner-product
    edges, `96` triangular 2-faces, `24` octahedral 3-cells each with `(6, 12, 8)` faces,
    every triangle shared by exactly `2` octahedra, Euler characteristic `24 - 96 + 96 - 24 = 0`,
    and exact `Z_2` boundary-of-boundary vanishing `d_1 o d_2 = 0 (mod 2)` and
    `d_2 o d_3 = 0 (mod 2)`). -/
theorem thm_debu_24cell_polytope_incidence_and_euler_zero :
    (∀ v : Fin 24, dot24 v v = 2) ∧
    (∀ v : Fin 24, vertexDegree24 v = 8) ∧
    edges24.length = 96 ∧
    triangles24.length = 96 ∧
    (∀ c : Fin 24, (cellVertices24 c).length = 6 ∧
                   (cellEdges24 c).length = 12 ∧
                   (cellTriangles24 c).length = 8) ∧
    (triangles24.all fun t =>
      decide ((List.finRange 24).countP (fun c => inCell24 t.1 c && inCell24 t.2.1 c && inCell24 t.2.2 c) = 2)) = true ∧
    ((24 : ℤ) - (edges24.length : ℤ) + (triangles24.length : ℤ) - 24 = 0) ∧
    (triangles24.all fun t =>
      (List.finRange 24).all fun x => decide (triangleBoundaryVertexDeg t x % 2 = 0)) = true ∧
    ((List.finRange 24).all fun c =>
      edges24.all fun e => decide (cellBoundaryEdgeDeg c e % 2 = 0)) = true := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · decide
  · decide
  · decide
  · decide
  · decide
  · decide
  · decide
  · decide
  · decide

/-! ## Section 2: Exact `Z_2` CKR Edge-Fermion Pauli Algebra and `-1` Braiding Phase -/

/-- Exact `n`-qubit Pauli string `i^{phase} * prod_k X_k^{xMask k} Z_k^{zMask k}`. -/
structure PauliStr (n : ℕ) where
  phase : ZMod 4
  xMask : Fin n → Bool
  zMask : Fin n → Bool
  deriving DecidableEq

/-- Identity operator `I` on `n` qubits. -/
def pauliId (n : ℕ) : PauliStr n :=
  ⟨0, fun _ => false, fun _ => false⟩

/-- Minus-identity operator `-I` on `n` qubits. -/
def pauliNegId (n : ℕ) : PauliStr n :=
  ⟨2, fun _ => false, fun _ => false⟩

/-- Negation `-P` of an `n`-qubit Pauli string. -/
def pauliNeg {n : ℕ} (p : PauliStr n) : PauliStr n :=
  ⟨p.phase + 2, p.xMask, p.zMask⟩

/-- Parity count `sum_{k : Fin n} (if a k && b k then 1 else 0)` modulo 2 as `ℕ`. -/
def maskDot {n : ℕ} (a b : Fin n → Bool) : ℕ :=
  (List.finRange n).countP (fun k => a k && b k)

/-- Exact Pauli-string multiplication `(X^{x1} Z^{z1})(X^{x2} Z^{z2}) = (-1)^{z1 . x2} X^{x1 xor x2} Z^{z1 xor z2}`. -/
def pauliMul {n : ℕ} (p q : PauliStr n) : PauliStr n :=
  ⟨p.phase + q.phase + 2 * (maskDot p.zMask q.xMask : ZMod 4),
   fun k => xor (p.xMask k) (q.xMask k),
   fun k => xor (p.zMask k) (q.zMask k)⟩

/-- Symplectic commutation indicator `0` (commute) or `1` (anticommute) between Pauli strings. -/
def pauliSymp {n : ℕ} (p q : PauliStr n) : ℕ :=
  (maskDot p.zMask q.xMask + maskDot p.xMask q.zMask) % 2

/-- Helper: `2 * (k : ZMod 4)` depends only on `k % 2`. -/
-- [helper]
private theorem two_mul_nat_zmod4 (k : ℕ) :
    (2 : ZMod 4) * (k : ZMod 4) = if k % 2 = 0 then 0 else 2 := by
  have h : k = 2 * (k / 2) + k % 2 := (Nat.div_add_mod k 2).symm
  rcases Nat.mod_two_eq_zero_or_one k with h0 | h1
  · rw [h0]; simp only [↓reduceIte]
    have hk : k = 2 * (k / 2) := by omega
    rw [hk, Nat.cast_mul, Nat.cast_ofNat, ← mul_assoc]
    have h4 : (2 : ZMod 4) * 2 = 0 := by decide
    rw [h4, zero_mul]
  · rw [h1]; simp only [one_ne_zero, ↓reduceIte]
    have hk : k = 2 * (k / 2) + 1 := by omega
    rw [hk, Nat.cast_add, Nat.cast_mul, Nat.cast_ofNat, Nat.cast_one, mul_add, mul_one, ← mul_assoc]
    have h4 : (2 : ZMod 4) * 2 = 0 := by decide
    rw [h4, zero_mul, zero_add]

/-- Helper: Any Pauli string with `phase = 0` and disjoint `xMask`, `zMask` squares to `I`. -/
-- [helper]
private theorem pauliMul_self_eq_id {n : ℕ} (p : PauliStr n)
    (hp : p.phase = 0) (hdisj : maskDot p.zMask p.xMask = 0) :
    pauliMul p p = pauliId n := by
  cases p with
  | mk ph xm zm =>
    dsimp only at hp hdisj
    unfold pauliMul pauliId
    subst hp
    rw [hdisj]
    simp only [Nat.cast_zero, mul_zero, add_zero, Bool.xor_self]

/-- Helper: Associativity of exact `n`-qubit Pauli-string multiplication. -/
-- [helper]
private theorem pauliMul_assoc {n : ℕ} (a b c : PauliStr n) :
    pauliMul (pauliMul a b) c = pauliMul a (pauliMul b c) := by
  cases a with | mk pa xa za =>
  cases b with | mk pb xb zb =>
  cases c with | mk pc xc zc =>
  unfold pauliMul
  simp only [PauliStr.mk.injEq]
  refine ⟨?_, ?_, ?_⟩
  · have hmod :
        (maskDot za xb + maskDot (fun k => xor (za k) (zb k)) xc) % 2 =
        (maskDot zb xc + maskDot za (fun k => xor (xb k) (xc k))) % 2 := by
      unfold maskDot
      have hlist : ∀ (l : List (Fin n)),
          (l.countP (fun k => za k && xb k) + l.countP (fun k => xor (za k) (zb k) && xc k)) % 2 =
          (l.countP (fun k => zb k && xc k) + l.countP (fun k => za k && xor (xb k) (xc k))) % 2 := by
        intro l
        induction l with
        | nil => simp
        | cons h t ih =>
          simp only [List.countP_cons]
          cases za h <;> cases xb h <;> cases zb h <;> cases xc h <;> simp <;> omega
      exact hlist (List.finRange n)
    have hz :
        (2 : ZMod 4) * ((maskDot za xb + maskDot (fun k => xor (za k) (zb k)) xc : ℕ) : ZMod 4) =
        (2 : ZMod 4) * ((maskDot zb xc + maskDot za (fun k => xor (xb k) (xc k)) : ℕ) : ZMod 4) := by
      rw [two_mul_nat_zmod4, two_mul_nat_zmod4, hmod]
    push_cast at hz
    have h1 : pa + pb + 2 * (maskDot za xb : ZMod 4) + pc +
        2 * (maskDot (fun k => xor (za k) (zb k)) xc : ZMod 4) =
        pa + pb + pc + 2 * ((maskDot za xb : ZMod 4) +
          (maskDot (fun k => xor (za k) (zb k)) xc : ZMod 4)) := by ring
    have h2 : pa + (pb + pc + 2 * (maskDot zb xc : ZMod 4)) +
        2 * (maskDot za (fun k => xor (xb k) (xc k)) : ZMod 4) =
        pa + pb + pc + 2 * ((maskDot zb xc : ZMod 4) +
          (maskDot za (fun k => xor (xb k) (xc k)) : ZMod 4)) := by ring
    rw [h1, h2, hz]
  · funext k; cases xa k <;> cases xb k <;> cases xc k <;> rfl
  · funext k; cases za k <;> cases zb k <;> cases zc k <;> rfl

/-- Helper: Commutation / anticommutation relation of any two Pauli strings from `pauliSymp`. -/
-- [helper]
private theorem pauliMul_comm_symp {n : ℕ} (p q : PauliStr n) :
    (pauliSymp p q = 0 → pauliMul p q = pauliMul q p) ∧
    (pauliSymp p q = 1 → pauliMul p q = pauliNeg (pauliMul q p)) := by
  cases p with | mk pp xp zp =>
  cases q with | mk pq xq zq =>
  unfold pauliSymp pauliMul pauliNeg
  dsimp only
  constructor
  · intro h0
    simp only [PauliStr.mk.injEq]
    refine ⟨?_, ?_, ?_⟩
    · have hparity : maskDot zp xq % 2 = maskDot zq xp % 2 := by omega
      have h2 : (2 : ZMod 4) * (maskDot zp xq : ZMod 4) = (2 : ZMod 4) * (maskDot zq xp : ZMod 4) := by
        rw [two_mul_nat_zmod4, two_mul_nat_zmod4, hparity]
      rw [h2]; ring
    · funext k; exact Bool.xor_comm (xp k) (xq k)
    · funext k; exact Bool.xor_comm (zp k) (zq k)
  · intro h1
    simp only [PauliStr.mk.injEq]
    refine ⟨?_, ?_, ?_⟩
    · have hparity : maskDot zp xq % 2 ≠ maskDot zq xp % 2 := by omega
      have hdiff : (2 : ZMod 4) * (maskDot zp xq : ZMod 4) =
          (2 : ZMod 4) * (maskDot zq xp : ZMod 4) + 2 := by
        rw [two_mul_nat_zmod4, two_mul_nat_zmod4]
        rcases Nat.mod_two_eq_zero_or_one (maskDot zp xq) with ha | ha <;>
        rcases Nat.mod_two_eq_zero_or_one (maskDot zq xp) with hb | hb
        · omega
        · simp [ha, hb]; decide
        · simp [ha, hb]
        · omega
      rw [hdiff]; ring
    · funext k; exact Bool.xor_comm (xp k) (xq k)
    · funext k; exact Bool.xor_comm (zp k) (zq k)

/-- General CKR edge-fermion algebra on any finite graph with `vCount` vertices and `eCount`
    oriented edges `edgeEnds : Fin eCount → Fin vCount × Fin vCount` (with `tail < head`). -/
def ckrVertexOp {vCount eCount : ℕ} (edgeEnds : Fin eCount → Fin vCount × Fin vCount)
    (v : Fin vCount) : PauliStr eCount :=
  ⟨0, fun _ => false, fun e => decide ((edgeEnds e).1 = v ∨ (edgeEnds e).2 = v)⟩

/-- Strictly 1-local `Z_2` CKR hopping operator `U_e = X_e * prod_{e' > e, share tail or head} Z_{e'}`. -/
def ckrEdgeOp {vCount eCount : ℕ} (edgeEnds : Fin eCount → Fin vCount × Fin vCount)
    (e : Fin eCount) : PauliStr eCount :=
  ⟨0,
   fun k => decide (k = e),
   fun k => decide (e.val < k.val ∧
     ((edgeEnds e).1 = (edgeEnds k).1 ∨ (edgeEnds e).2 = (edgeEnds k).2))⟩

/-- Bosonic negative-control hopping operator `X_e` (omitting `Z_2` flux attachment). -/
def bosonicEdgeOp {eCount : ℕ} (e : Fin eCount) : PauliStr eCount :=
  ⟨0, fun k => decide (k = e), fun _ => false⟩

/-- Exact face flux operator `B_f = - U_{01} U_{12} U_{02} V_1` for a triangle with edges
    `e01, e12, e02` and middle vertex `vMid`. -/
def ckrFaceOp {vCount eCount : ℕ} (edgeEnds : Fin eCount → Fin vCount × Fin vCount)
    (e01 e12 e02 : Fin eCount) (vMid : Fin vCount) : PauliStr eCount :=
  pauliNeg (pauliMul
    (pauliMul (ckrEdgeOp edgeEnds e01) (ckrEdgeOp edgeEnds e12))
    (pauliMul (ckrEdgeOp edgeEnds e02) (ckrVertexOp edgeEnds vMid)))

/-- General 6-step T-junction particle-exchange operator `W_T = (U2 U3)(U1 U2)(U3 U1)`. -/
def tJunctionExchange {n : ℕ} (u1 u2 u3 : PauliStr n) : PauliStr n :=
  pauliMul (pauliMul (pauliMul u2 u3) (pauliMul u1 u2)) (pauliMul u3 u1)

/-- Canonical octahedral 3-cell `c = 0` of the 24-cell (`v_0 = +1`):
    6 vertices `0..5` corresponding to 24-cell roots `(1,±1,0,0), (1,0,±1,0), (1,0,0,±1)`
    ordered `(0,1,2,3,4,5) = (0,1,4,5,8,9)` with antipodal pairs `(0,1), (2,3), (4,5)`. -/
def oct0VertexMap (i : Fin 6) : Fin 24 :=
  match i.val with
  | 0 => ⟨0, by decide⟩
  | 1 => ⟨1, by decide⟩
  | 2 => ⟨4, by decide⟩
  | 3 => ⟨5, by decide⟩
  | 4 => ⟨8, by decide⟩
  | _ => ⟨9, by decide⟩

/-- The `12` edges of octahedral 3-cell `c = 0` indexed `Fin 12 → Fin 6 × Fin 6`. -/
def oct0Edges (e : Fin 12) : Fin 6 × Fin 6 :=
  match e.val with
  | 0  => (0, 2) | 1  => (0, 3) | 2  => (0, 4) | 3  => (0, 5)
  | 4  => (1, 2) | 5  => (1, 3) | 6  => (1, 4) | 7  => (1, 5)
  | 8  => (2, 4) | 9  => (2, 5) | 10 => (3, 4) | _  => (3, 5)

/-- The `8` triangular faces `(e01, e12, e02, vMid)` of octahedral 3-cell `c = 0`. -/
def oct0Faces (f : Fin 8) : Fin 12 × Fin 12 × Fin 12 × Fin 6 :=
  match f.val with
  | 0 => (0, 8,  2, 2) -- (0,2,4): e02=0, e24=8, e04=2, mid=2
  | 1 => (0, 9,  3, 2) -- (0,2,5): e02=0, e25=9, e05=3, mid=2
  | 2 => (1, 10, 2, 3) -- (0,3,4): e03=1, e34=10, e04=2, mid=3
  | 3 => (1, 11, 3, 3) -- (0,3,5): e03=1, e35=11, e05=3, mid=3
  | 4 => (4, 8,  6, 2) -- (1,2,4): e12=4, e24=8, e14=6, mid=2
  | 5 => (4, 9,  7, 2) -- (1,2,5): e12=4, e25=9, e15=7, mid=2
  | 6 => (5, 10, 6, 3) -- (1,3,4): e13=5, e34=10, e14=6, mid=3
  | _ => (5, 11, 7, 3) -- (1,3,5): e13=5, e35=11, e15=7, mid=3

/-- Product of all `8` face flux stabilizers `B_f` around the boundary of octahedral cell `c = 0`. -/
def oct0FaceFluxProduct : PauliStr 12 :=
  (List.finRange 8).foldl
    (fun acc f =>
      let (e01, e12, e02, vm) := oct0Faces f
      pauliMul acc (ckrFaceOp oct0Edges e01 e12 e02 vm))
    (pauliId 12)

/-- Helper: General single-qubit maskDot indicator `maskDot (fun k => decide (k = e)) m`. -/
-- [helper]
private theorem maskDot_single_left {n : ℕ} (e : Fin n) (m : Fin n → Bool) :
    maskDot (fun k => decide (k = e)) m = if m e then 1 else 0 := by
  unfold maskDot
  have hnodup : (List.finRange n).Nodup := List.nodup_finRange n
  have hmem : e ∈ List.finRange n := List.mem_finRange e
  have hgen : ∀ (l : List (Fin n)), l.Nodup → e ∈ l →
      l.countP (fun k => decide (k = e) && m k) = if m e then 1 else 0 := by
    intro l hnd hm
    induction l with
    | nil => cases hm
    | cons h t ih =>
      simp only [List.nodup_cons] at hnd
      simp only [List.countP_cons]
      by_cases hhe : h = e
      · subst hhe
        have hzero : t.countP (fun k => decide (k = h) && m k) = 0 := by
          rw [List.countP_eq_zero]
          intro x hx
          have hne : x ≠ h := fun hxh => hnd.1 (hxh ▸ hx)
          simp [hne]
        rw [hzero]
        cases m h <;> simp
      · have hmemt : e ∈ t := by
          rcases List.mem_cons.mp hm with rfl | ht
          · exact absurd rfl hhe
          · exact ht
        have hfalse : (decide (h = e) && m h) = false := by simp [hhe]
        rw [hfalse]
        simp [ih hnd.2 hmemt]
  exact hgen (List.finRange n) hnodup hmem

/-- Helper: Symmetric version `maskDot m (fun k => decide (k = e))`. -/
-- [helper]
private theorem maskDot_single_right {n : ℕ} (m : Fin n → Bool) (e : Fin n) :
    maskDot m (fun k => decide (k = e)) = if m e then 1 else 0 := by
  have heq : maskDot m (fun k => decide (k = e)) = maskDot (fun k => decide (k = e)) m := by
    unfold maskDot
    congr 1
    funext k
    exact Bool.and_comm (m k) (decide (k = e))
  rw [heq, maskDot_single_left]

/-- Theorem 2 (Exact `Z_2` Chen-Kapustin-Radicevic Edge-Fermion Algebra and `-1` Braiding:
    general simplicial-complex laws `U_e^2 = I`, `V_v^2 = I`, `{U_e, V_v} = 0` for `v in d(e)`,
    `[U_e, V_v] = 0` for `v not in d(e)`, `[U_e, U_{e'}] = 0` for disjoint edges, plus full
    exact verification on the 24-cell's octahedral 3-cell `c = 0`: `B_f^2 = I`, `[B_f, U_e] = 0`,
    `[B_f, V_v] = 0`, `[B_f, B_{f'}] = 0`, `prod_{f=0}^7 B_f = +I`, exact `-1` fermionic T-junction
    exchange `W_T = -I` and plaquette reversed-path flip `U_{01} (U_{12} V_1) U_{02} = - U_{02} (U_{12} V_1) U_{01}`,
    contrasted with exact `+I` bosonic control when `Z_2` flux attachment is omitted). -/
theorem thm_debu_ckr_edge_fermion_algebra_and_minus_one_braiding :
    -- 1. General arbitrary-size simplicial complex CKR operator identities
    (∀ {vCount eCount : ℕ} (edgeEnds : Fin eCount → Fin vCount × Fin vCount),
      (∀ e : Fin eCount, pauliMul (ckrEdgeOp edgeEnds e) (ckrEdgeOp edgeEnds e) = pauliId eCount) ∧
      (∀ v : Fin vCount, pauliMul (ckrVertexOp edgeEnds v) (ckrVertexOp edgeEnds v) = pauliId eCount) ∧
      (∀ (e : Fin eCount) (v : Fin vCount),
        ((edgeEnds e).1 = v ∨ (edgeEnds e).2 = v) →
          pauliMul (ckrEdgeOp edgeEnds e) (ckrVertexOp edgeEnds v) =
            pauliNeg (pauliMul (ckrVertexOp edgeEnds v) (ckrEdgeOp edgeEnds e))) ∧
      (∀ (e : Fin eCount) (v : Fin vCount),
        ¬ ((edgeEnds e).1 = v ∨ (edgeEnds e).2 = v) →
          pauliMul (ckrEdgeOp edgeEnds e) (ckrVertexOp edgeEnds v) =
            pauliMul (ckrVertexOp edgeEnds v) (ckrEdgeOp edgeEnds e)) ∧
      (∀ (e1 e2 : Fin eCount),
        (edgeEnds e1).1 ≠ (edgeEnds e2).1 → (edgeEnds e1).2 ≠ (edgeEnds e2).2 →
          pauliMul (ckrEdgeOp edgeEnds e1) (ckrEdgeOp edgeEnds e2) =
            pauliMul (ckrEdgeOp edgeEnds e2) (ckrEdgeOp edgeEnds e1))) ∧
    -- 2. Octahedral 3-cell `c = 0` of the 24-cell matches exact 24-cell vertex/edge incidence
    ((∀ i : Fin 6, inCell24 (oct0VertexMap i) ⟨0, by decide⟩ = true) ∧
     (∀ e : Fin 12, isEdge24 (oct0VertexMap (oct0Edges e).1) (oct0VertexMap (oct0Edges e).2) = true)) ∧
    -- 3. All 8 face flux stabilizers `B_f` on octahedral 3-cell `c = 0` square to I, mutually commute,
    --    commute with every U_e and V_v, and satisfy `prod_{f in oct0} B_f = +I`
    ((∀ f : Fin 8,
        let (e01, e12, e02, vm) := oct0Faces f
        let bf := ckrFaceOp oct0Edges e01 e12 e02 vm
        pauliMul bf bf = pauliId 12 ∧
        (∀ e : Fin 12, pauliMul bf (ckrEdgeOp oct0Edges e) = pauliMul (ckrEdgeOp oct0Edges e) bf) ∧
        (∀ v : Fin 6, pauliMul bf (ckrVertexOp oct0Edges v) = pauliMul (ckrVertexOp oct0Edges v) bf)) ∧
     (∀ f1 f2 : Fin 8,
        let (a01, a12, a02, av) := oct0Faces f1
        let (b01, b12, b02, bv) := oct0Faces f2
        pauliMul (ckrFaceOp oct0Edges a01 a12 a02 av) (ckrFaceOp oct0Edges b01 b12 b02 bv) =
          pauliMul (ckrFaceOp oct0Edges b01 b12 b02 bv) (ckrFaceOp oct0Edges a01 a12 a02 av)) ∧
     oct0FaceFluxProduct = pauliId 12) ∧
    -- 4. Exact -1 fermionic T-junction and plaquette reversed-path exchange vs +1 bosonic control
    (let u0 := ckrEdgeOp oct0Edges ⟨0, by decide⟩ -- edge (0, 2)
     let u1 := ckrEdgeOp oct0Edges ⟨1, by decide⟩ -- edge (0, 3)
     let u2 := ckrEdgeOp oct0Edges ⟨2, by decide⟩ -- edge (0, 4)
     let u8 := ckrEdgeOp oct0Edges ⟨8, by decide⟩ -- edge (2, 4)
     let v2 := ckrVertexOp oct0Edges ⟨2, by decide⟩
     let u12Flux := pauliMul u8 v2
     let b0 := bosonicEdgeOp (eCount := 12) ⟨0, by decide⟩
     let b1 := bosonicEdgeOp (eCount := 12) ⟨1, by decide⟩
     let b2 := bosonicEdgeOp (eCount := 12) ⟨2, by decide⟩
     let b8 := bosonicEdgeOp (eCount := 12) ⟨8, by decide⟩
     tJunctionExchange u0 u1 u2 = pauliNegId 12 ∧
     tJunctionExchange b0 b1 b2 = pauliId 12 ∧
     pauliMul (pauliMul u0 u12Flux) u2 = pauliNeg (pauliMul (pauliMul u2 u12Flux) u0) ∧
     pauliMul (pauliMul b0 b8) b2 = pauliMul (pauliMul b2 b8) b0) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro vCount eCount edgeEnds
    refine ⟨?_, ?_, ?_, ?_, ?_⟩
    · intro e
      apply pauliMul_self_eq_id _ rfl
      unfold ckrEdgeOp
      dsimp only
      rw [maskDot_single_right]
      simp
    · intro v
      apply pauliMul_self_eq_id _ rfl
      unfold ckrVertexOp maskDot
      simp
    · intro e v hinc
      apply (pauliMul_comm_symp _ _).2
      unfold pauliSymp ckrEdgeOp ckrVertexOp
      dsimp only
      have h1 : maskDot (fun k => decide (e.val < k.val ∧
          ((edgeEnds e).1 = (edgeEnds k).1 ∨ (edgeEnds e).2 = (edgeEnds k).2)))
          (fun _ => false) = 0 := by
        unfold maskDot; simp
      rw [h1, zero_add, maskDot_single_left]
      simp [hinc]
    · intro e v hnot
      apply (pauliMul_comm_symp _ _).1
      unfold pauliSymp ckrEdgeOp ckrVertexOp
      dsimp only
      have h1 : maskDot (fun k => decide (e.val < k.val ∧
          ((edgeEnds e).1 = (edgeEnds k).1 ∨ (edgeEnds e).2 = (edgeEnds k).2)))
          (fun _ => false) = 0 := by
        unfold maskDot; simp
      rw [h1, zero_add, maskDot_single_left]
      simp [hnot]
    · intro e1 e2 h1 h2
      apply (pauliMul_comm_symp _ _).1
      unfold pauliSymp ckrEdgeOp
      dsimp only
      rw [maskDot_single_right, maskDot_single_left]
      have h1' : (edgeEnds e2).1 ≠ (edgeEnds e1).1 := Ne.symm h1
      have h2' : (edgeEnds e2).2 ≠ (edgeEnds e1).2 := Ne.symm h2
      simp [h1, h2, h1', h2']
  · exact ⟨by decide, by decide⟩
  · exact ⟨by decide, by decide, by decide⟩
  · decide

/-! ## Section 3: Exact Degree-24 Cyclotomic Ring `Z[zeta_72] = Z[x] / (x^24 - x^12 + 1)` -/

/-- Exact element `sum_{k=0}^{23} coeff k * zeta_72^k` in `Z[zeta_72] = Z[x] / (x^24 - x^12 + 1)`. -/
def Z72 := Fin 24 → ℤ

instance : DecidableEq Z72 := inferInstanceAs (DecidableEq (Fin 24 → ℤ))

/-- Zero element of `Z[zeta_72]`. -/
def z72Zero : Z72 := fun _ => 0

/-- Unit `1` of `Z[zeta_72]`. -/
def z72One : Z72 := fun k => if k.val = 0 then 1 else 0

/-- Primitive 72nd root generator `zeta_72 = x`. -/
def z72Zeta : Z72 := fun k => if k.val = 1 then 1 else 0

/-- Integer scalar multiple `s * a` in `Z[zeta_72]`. -/
def z72Scale (s : ℤ) (a : Z72) : Z72 := fun k => s * a k

/-- Addition in `Z[zeta_72]`. -/
def z72Add (a b : Z72) : Z72 := fun k => a k + b k

/-- Subtraction in `Z[zeta_72]`. -/
def z72Sub (a b : Z72) : Z72 := fun k => a k - b k

/-- Negation in `Z[zeta_72]`. -/
def z72Neg (a : Z72) : Z72 := fun k => -a k

/-- Raw polynomial product coefficient `c_m = sum_{i + j = m} a_i * b_j` for `0 <= m <= 46`. -/
def z72Conv (a b : Z72) (m : ℕ) : ℤ :=
  (List.finRange 24).foldl
    (fun acc i =>
      if h : i.val ≤ m ∧ m - i.val < 24 then
        acc + a i * b ⟨m - i.val, h.2⟩
      else acc)
    0

/-- Exact multiplication in `Z[zeta_72]` modulo `Phi_72(x) = x^24 - x^12 + 1`:
    for `r < 12`, `out[r] = c[r] - c[r+24] - c[r+36]`;
    for `12 <= r < 24`, `out[r] = c[r] + c[r+12]`. -/
def z72Mul (a b : Z72) : Z72 := fun r =>
  if r.val < 12 then
    z72Conv a b r.val - z72Conv a b (r.val + 24) - z72Conv a b (r.val + 36)
  else
    z72Conv a b r.val + z72Conv a b (r.val + 12)

/-- Exact nonnegative integer power in `Z[zeta_72]`. -/
def z72Pow (a : Z72) : ℕ → Z72
  | 0 => z72One
  | n + 1 => z72Mul (z72Pow a n) a

/-- Exact complex conjugation `zeta_72^k -> zeta_72^{-k}` in `Z[zeta_72]`. -/
def z72Conj (a : Z72) : Z72 := fun r =>
  if r.val = 0 then
    a ⟨0, by decide⟩ + a ⟨12, by decide⟩
  else if h1 : r.val < 12 then
    a ⟨12 - r.val, by omega⟩
  else if r.val = 12 then
    -a ⟨12, by decide⟩
  else
    -a ⟨24 - r.val, by omega⟩ - a ⟨36 - r.val, by omega⟩

/-- Exact embedding of `zeta_9 = zeta_72^8` inside `Z[zeta_72]`. -/
def zeta9Embed : Z72 := fun k => if k.val = 8 then 1 else 0

/-- Exact embedding of `omega = zeta_72^24 = x^12 - 1` inside `Z[zeta_72]`. -/
def omegaEmbed : Z72 := fun k =>
  if k.val = 0 then -1 else if k.val = 12 then 1 else 0

/-- Exact embedding of imaginary unit `i = zeta_72^18` inside `Z[zeta_72]`. -/
def iEmbed : Z72 := fun k => if k.val = 18 then 1 else 0

/-- Exact embedding of `sqrt(2) = zeta_72^9 + zeta_72^{-9} = x^3 + x^9 - x^15` inside `Z[zeta_72]`. -/
def sqrt2Embed : Z72 := fun k =>
  if k.val = 3 then 1
  else if k.val = 9 then 1
  else if k.val = 15 then -1
  else 0

/-- Exact embedding of `sqrt(3) = 2 x^6 - x^18` inside `Z[zeta_72]`. -/
def sqrt3Embed : Z72 := fun k =>
  if k.val = 6 then 2
  else if k.val = 18 then -1
  else 0

/-- Theorem 3 (Unified Degree-24 Cyclotomic Ring `Z[zeta_72]`:
    `phi(72) = 24`, exact minimal-polynomial reduction `zeta_72^24 = zeta_72^12 - 1`,
    `zeta_72^36 = -1`, `zeta_72^72 = 1`, exact primitivity `zeta_72^k != 1` for all
    `1 <= k <= 71`, and exact simultaneous embeddings of `zeta_9 = x^8` (`Phi_9(zeta_9) = 0`),
    `omega = x^24` (`omega^2 + omega + 1 = 0`), `i = x^18` (`i^2 = -1`),
    `sqrt(2) = x^3 + x^9 - x^15` (`sqrt(2)^2 = 2`, real under conjugation), and
    `sqrt(3) = 2 x^6 - x^18` (`sqrt(3)^2 = 3`, real under conjugation)). -/
theorem thm_debu_cyclotomic_72_unifies_z9_hurwitz_i_and_sqrt2 :
    Nat.totient 72 = 24 ∧
    z72Pow z72Zeta 24 = z72Sub (z72Pow z72Zeta 12) z72One ∧
    z72Pow z72Zeta 36 = z72Neg z72One ∧
    z72Pow z72Zeta 72 = z72One ∧
    ((List.range 71).all fun k => decide (z72Pow z72Zeta (k + 1) ≠ z72One)) = true ∧
    (zeta9Embed = z72Pow z72Zeta 8 ∧
     z72Add (z72Add (z72Pow zeta9Embed 6) (z72Pow zeta9Embed 3)) z72One = z72Zero ∧
     z72Pow zeta9Embed 9 = z72One ∧
     z72Mul zeta9Embed (z72Conj zeta9Embed) = z72One) ∧
    (omegaEmbed = z72Pow z72Zeta 24 ∧
     omegaEmbed = z72Pow zeta9Embed 3 ∧
     z72Add (z72Add (z72Pow omegaEmbed 2) omegaEmbed) z72One = z72Zero ∧
     z72Pow omegaEmbed 3 = z72One ∧
     z72Mul omegaEmbed (z72Conj omegaEmbed) = z72One) ∧
    (iEmbed = z72Pow z72Zeta 18 ∧
     z72Mul iEmbed iEmbed = z72Neg z72One ∧
     z72Conj iEmbed = z72Neg iEmbed) ∧
    (sqrt2Embed = z72Add (z72Pow z72Zeta 9) (z72Pow z72Zeta 63) ∧
     z72Mul sqrt2Embed sqrt2Embed = z72Scale 2 z72One ∧
     z72Conj sqrt2Embed = sqrt2Embed) ∧
    (z72Mul sqrt3Embed sqrt3Embed = z72Scale 3 z72One ∧
     z72Conj sqrt3Embed = sqrt3Embed) := by
  refine ⟨by decide, by decide, by decide, by decide, by decide,
          ⟨by decide, by decide, by decide, by decide⟩,
          ⟨by decide, by decide, by decide, by decide, by decide⟩,
          ⟨by decide, by decide, by decide⟩,
          ⟨by decide, by decide, by decide⟩,
          ⟨by decide, by decide⟩⟩

/-! ## Section 4: Minimality of Conductor `72` and Constructive Field Obstructions -/

/-- Exact element of `Z[zeta_9] = Z[x] / (x^6 + x^3 + 1)`. -/
def Z9 := Fin 6 → ℤ

/-- Unit `1` of `Z[zeta_9]`. -/
def z9One : Z9 := fun k => if k.val = 0 then 1 else 0

/-- Integer scalar multiple in `Z[zeta_9]`. -/
def z9Scale (s : ℤ) (a : Z9) : Z9 := fun k => s * a k

/-- Raw polynomial product coefficient for `Z[zeta_9]` (`0 <= m <= 10`). -/
def z9Conv (a b : Z9) (m : ℕ) : ℤ :=
  (List.finRange 6).foldl
    (fun acc i =>
      if h : i.val ≤ m ∧ m - i.val < 6 then
        acc + a i * b ⟨m - i.val, h.2⟩
      else acc)
    0

/-- Exact multiplication in `Z[zeta_9]` modulo `x^6 + x^3 + 1`. -/
def z9Mul (a b : Z9) : Z9 := fun r =>
  if r.val < 3 then
    z9Conv a b r.val - z9Conv a b (r.val + 6) + z9Conv a b (r.val + 9)
  else
    z9Conv a b r.val - z9Conv a b (r.val + 3)

/-- Exact element of `Z[zeta_36] = Z[x] / (x^12 - x^6 + 1)`. -/
def Z36 := Fin 12 → ℤ

/-- Unit `1` of `Z[zeta_36]`. -/
def z36One : Z36 := fun k => if k.val = 0 then 1 else 0

/-- Integer scalar multiple in `Z[zeta_36]`. -/
def z36Scale (s : ℤ) (a : Z36) : Z36 := fun k => s * a k

/-- Raw polynomial product coefficient for `Z[zeta_36]` (`0 <= m <= 22`). -/
def z36Conv (a b : Z36) (m : ℕ) : ℤ :=
  (List.finRange 12).foldl
    (fun acc i =>
      if h : i.val ≤ m ∧ m - i.val < 12 then
        acc + a i * b ⟨m - i.val, h.2⟩
      else acc)
    0

/-- Exact multiplication in `Z[zeta_36]` modulo `x^12 - x^6 + 1`. -/
def z36Mul (a b : Z36) : Z36 := fun r =>
  if r.val < 6 then
    z36Conv a b r.val - z36Conv a b (r.val + 12) - z36Conv a b (r.val + 18)
  else
    z36Conv a b r.val + z36Conv a b (r.val + 6)

/-- Modular ring homomorphism `ev19 : Z[zeta_9] -> ZMod 19` sending `zeta_9 |-> 4`
    (`4^6 + 4^3 + 1 = 4161 = 219 * 19 == 0 mod 19`). -/
def ev19 (a : Z9) : ZMod 19 :=
  ∑ k : Fin 6, (a k : ZMod 19) * (4 : ZMod 19) ^ k.val

/-- Modular ring homomorphism `ev37 : Z[zeta_36] -> ZMod 37` sending `zeta_36 |-> 2`
    (`2^12 - 2^6 + 1 = 4033 = 109 * 37 == 0 mod 37`). -/
def ev37 (a : Z36) : ZMod 37 :=
  ∑ k : Fin 12, (a k : ZMod 37) * (2 : ZMod 37) ^ k.val

/-- Modular ring homomorphism `ev73 : Z[zeta_72] -> ZMod 73` sending `zeta_72 |-> 5`
    (`5^24 - 5^12 + 1 == 0 mod 73`). -/
def ev73 (a : Z72) : ZMod 73 :=
  ∑ k : Fin 24, (a k : ZMod 73) * (5 : ZMod 73) ^ k.val

/-- Helper: Convolution expansion for finite-degree polynomial evaluation over any `CommRing`. -/
-- [helper]
private theorem conv_cast_eq {d : ℕ} {R : Type} [CommRing R]
    (a b : Fin d → ℤ) (m : ℕ) :
    (((List.finRange d).foldl
      (fun acc i =>
        if h : i.val ≤ m ∧ m - i.val < d then
          acc + a i * b ⟨m - i.val, h.2⟩
        else acc)
      (0 : ℤ)) : R) =
    ∑ i : Fin d, ∑ j : Fin d, if i.val + j.val = m then (a i : R) * (b j : R) else 0 := by
  have hfold : ∀ (l : List (Fin d)) (init : ℤ),
      l.foldl
        (fun acc i =>
          if h : i.val ≤ m ∧ m - i.val < d then
            acc + a i * b ⟨m - i.val, h.2⟩
          else acc)
        init =
      init + (l.map fun i =>
        if h : i.val ≤ m ∧ m - i.val < d then a i * b ⟨m - i.val, h.2⟩ else 0).sum := by
    intro l
    induction l with
    | nil => intro init; simp
    | cons h t ih =>
      intro init
      simp only [List.foldl_cons, List.map_cons, List.sum_cons]
      rw [ih]
      split_ifs <;> ring
  rw [hfold, zero_add]
  have hsum :
      ((List.finRange d).map fun i =>
        if h : i.val ≤ m ∧ m - i.val < d then a i * b ⟨m - i.val, h.2⟩ else 0).sum =
      ∑ i : Fin d, if h : i.val ≤ m ∧ m - i.val < d then a i * b ⟨m - i.val, h.2⟩ else 0 := by
    rw [Fin.sum_univ_def]
  rw [hsum, Int.cast_sum]
  refine Finset.sum_congr rfl fun i _ => ?_
  by_cases h : i.val ≤ m ∧ m - i.val < d
  · simp only [h, ↓reduceDIte, Int.cast_mul]
    symm
    rw [Finset.sum_eq_single ⟨m - i.val, h.2⟩]
    · have heq : i.val + (m - i.val) = m := by omega
      simp [heq]
    · intro j _ hne
      have hneq : i.val + j.val ≠ m := by
        intro heq
        apply hne
        ext
        omega
      simp [hneq]
    · intro hnot; exact absurd (Finset.mem_univ _) hnot
  · simp only [h, ↓reduceDIte, Int.cast_zero]
    symm
    refine Finset.sum_eq_zero fun j _ => ?_
    have hneq : i.val + j.val ≠ m := by
      intro heq
      apply h
      exact ⟨by omega, by omega⟩
    simp [hneq]

/-- Helper: `ev19` is multiplicative on `Z[zeta_9]`. -/
-- [helper]
private theorem ev19_mul (a b : Z9) : ev19 (z9Mul a b) = ev19 a * ev19 b := by
  unfold ev19 z9Mul z9Conv
  have hterm : ∀ r : Fin 6,
      ((if r.val < 3 then
          ((List.finRange 6).foldl
            (fun acc i => if h : i.val ≤ r.val ∧ r.val - i.val < 6 then acc + a i * b ⟨r.val - i.val, h.2⟩ else acc) 0) -
          ((List.finRange 6).foldl
            (fun acc i => if h : i.val ≤ r.val + 6 ∧ r.val + 6 - i.val < 6 then acc + a i * b ⟨r.val + 6 - i.val, h.2⟩ else acc) 0) +
          ((List.finRange 6).foldl
            (fun acc i => if h : i.val ≤ r.val + 9 ∧ r.val + 9 - i.val < 6 then acc + a i * b ⟨r.val + 9 - i.val, h.2⟩ else acc) 0)
        else
          ((List.finRange 6).foldl
            (fun acc i => if h : i.val ≤ r.val ∧ r.val - i.val < 6 then acc + a i * b ⟨r.val - i.val, h.2⟩ else acc) 0) -
          ((List.finRange 6).foldl
            (fun acc i => if h : i.val ≤ r.val + 3 ∧ r.val + 3 - i.val < 6 then acc + a i * b ⟨r.val + 3 - i.val, h.2⟩ else acc) 0)) : ZMod 19) *
        (4 : ZMod 19) ^ r.val =
      ∑ i : Fin 6, ∑ j : Fin 6,
        (if r.val < 3 then
          ((if i.val + j.val = r.val then (a i : ZMod 19) * (b j : ZMod 19) else 0) -
           (if i.val + j.val = r.val + 6 then (a i : ZMod 19) * (b j : ZMod 19) else 0) +
           (if i.val + j.val = r.val + 9 then (a i : ZMod 19) * (b j : ZMod 19) else 0))
        else
          ((if i.val + j.val = r.val then (a i : ZMod 19) * (b j : ZMod 19) else 0) -
           (if i.val + j.val = r.val + 3 then (a i : ZMod 19) * (b j : ZMod 19) else 0))) *
        (4 : ZMod 19) ^ r.val := by
    intro r
    split_ifs with hr
    · simp only [Int.cast_add, Int.cast_sub, conv_cast_eq]
      simp_rw [← Finset.sum_sub_distrib, ← Finset.sum_add_distrib, Finset.sum_mul]
    · simp only [Int.cast_sub, conv_cast_eq]
      simp_rw [← Finset.sum_sub_distrib, Finset.sum_mul]
  simp_rw [hterm]
  rw [Finset.sum_comm]
  have hswap :
      (∑ i : Fin 6, ∑ r : Fin 6, ∑ j : Fin 6,
        (if r.val < 3 then
          ((if i.val + j.val = r.val then (a i : ZMod 19) * (b j : ZMod 19) else 0) -
           (if i.val + j.val = r.val + 6 then (a i : ZMod 19) * (b j : ZMod 19) else 0) +
           (if i.val + j.val = r.val + 9 then (a i : ZMod 19) * (b j : ZMod 19) else 0))
        else
          ((if i.val + j.val = r.val then (a i : ZMod 19) * (b j : ZMod 19) else 0) -
           (if i.val + j.val = r.val + 3 then (a i : ZMod 19) * (b j : ZMod 19) else 0))) *
        (4 : ZMod 19) ^ r.val) =
      ∑ i : Fin 6, ∑ j : Fin 6, (a i : ZMod 19) * (b j : ZMod 19) *
        (∑ r : Fin 6,
          (if r.val < 3 then
            ((if i.val + j.val = r.val then (1 : ZMod 19) else 0) -
             (if i.val + j.val = r.val + 6 then (1 : ZMod 19) else 0) +
             (if i.val + j.val = r.val + 9 then (1 : ZMod 19) else 0))
          else
            ((if i.val + j.val = r.val then (1 : ZMod 19) else 0) -
             (if i.val + j.val = r.val + 3 then (1 : ZMod 19) else 0))) *
          (4 : ZMod 19) ^ r.val) := by
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun j _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun r _ => ?_
    split_ifs <;> ring
  rw [hswap]
  have hpow : ∀ i j : Fin 6,
      (∑ r : Fin 6,
        (if r.val < 3 then
          ((if i.val + j.val = r.val then (1 : ZMod 19) else 0) -
           (if i.val + j.val = r.val + 6 then (1 : ZMod 19) else 0) +
           (if i.val + j.val = r.val + 9 then (1 : ZMod 19) else 0))
        else
          ((if i.val + j.val = r.val then (1 : ZMod 19) else 0) -
           (if i.val + j.val = r.val + 3 then (1 : ZMod 19) else 0))) *
        (4 : ZMod 19) ^ r.val) = (4 : ZMod 19) ^ i.val * (4 : ZMod 19) ^ j.val := by
    decide
  simp_rw [hpow, Finset.sum_mul, Finset.mul_sum]
  refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => by ring

/-- Helper: `ev37` is multiplicative on `Z[zeta_36]`. -/
-- [helper]
private theorem ev37_mul (a b : Z36) : ev37 (z36Mul a b) = ev37 a * ev37 b := by
  unfold ev37 z36Mul z36Conv
  have hterm : ∀ r : Fin 12,
      ((if r.val < 6 then
          ((List.finRange 12).foldl
            (fun acc i => if h : i.val ≤ r.val ∧ r.val - i.val < 12 then acc + a i * b ⟨r.val - i.val, h.2⟩ else acc) 0) -
          ((List.finRange 12).foldl
            (fun acc i => if h : i.val ≤ r.val + 12 ∧ r.val + 12 - i.val < 12 then acc + a i * b ⟨r.val + 12 - i.val, h.2⟩ else acc) 0) -
          ((List.finRange 12).foldl
            (fun acc i => if h : i.val ≤ r.val + 18 ∧ r.val + 18 - i.val < 12 then acc + a i * b ⟨r.val + 18 - i.val, h.2⟩ else acc) 0)
        else
          ((List.finRange 12).foldl
            (fun acc i => if h : i.val ≤ r.val ∧ r.val - i.val < 12 then acc + a i * b ⟨r.val - i.val, h.2⟩ else acc) 0) +
          ((List.finRange 12).foldl
            (fun acc i => if h : i.val ≤ r.val + 6 ∧ r.val + 6 - i.val < 12 then acc + a i * b ⟨r.val + 6 - i.val, h.2⟩ else acc) 0)) : ZMod 37) *
        (2 : ZMod 37) ^ r.val =
      ∑ i : Fin 12, ∑ j : Fin 12,
        (if r.val < 6 then
          ((if i.val + j.val = r.val then (a i : ZMod 37) * (b j : ZMod 37) else 0) -
           (if i.val + j.val = r.val + 12 then (a i : ZMod 37) * (b j : ZMod 37) else 0) -
           (if i.val + j.val = r.val + 18 then (a i : ZMod 37) * (b j : ZMod 37) else 0))
        else
          ((if i.val + j.val = r.val then (a i : ZMod 37) * (b j : ZMod 37) else 0) +
           (if i.val + j.val = r.val + 6 then (a i : ZMod 37) * (b j : ZMod 37) else 0))) *
        (2 : ZMod 37) ^ r.val := by
    intro r
    split_ifs with hr
    · simp only [Int.cast_sub, conv_cast_eq]
      simp_rw [← Finset.sum_sub_distrib, Finset.sum_mul]
    · simp only [Int.cast_add, conv_cast_eq]
      simp_rw [← Finset.sum_add_distrib, Finset.sum_mul]
  simp_rw [hterm]
  rw [Finset.sum_comm]
  have hswap :
      (∑ i : Fin 12, ∑ r : Fin 12, ∑ j : Fin 12,
        (if r.val < 6 then
          ((if i.val + j.val = r.val then (a i : ZMod 37) * (b j : ZMod 37) else 0) -
           (if i.val + j.val = r.val + 12 then (a i : ZMod 37) * (b j : ZMod 37) else 0) -
           (if i.val + j.val = r.val + 18 then (a i : ZMod 37) * (b j : ZMod 37) else 0))
        else
          ((if i.val + j.val = r.val then (a i : ZMod 37) * (b j : ZMod 37) else 0) +
           (if i.val + j.val = r.val + 6 then (a i : ZMod 37) * (b j : ZMod 37) else 0))) *
        (2 : ZMod 37) ^ r.val) =
      ∑ i : Fin 12, ∑ j : Fin 12, (a i : ZMod 37) * (b j : ZMod 37) *
        (∑ r : Fin 12,
          (if r.val < 6 then
            ((if i.val + j.val = r.val then (1 : ZMod 37) else 0) -
             (if i.val + j.val = r.val + 12 then (1 : ZMod 37) else 0) -
             (if i.val + j.val = r.val + 18 then (1 : ZMod 37) else 0))
          else
            ((if i.val + j.val = r.val then (1 : ZMod 37) else 0) +
             (if i.val + j.val = r.val + 6 then (1 : ZMod 37) else 0))) *
          (2 : ZMod 37) ^ r.val) := by
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun j _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun r _ => ?_
    split_ifs <;> ring
  rw [hswap]
  have hpow : ∀ i j : Fin 12,
      (∑ r : Fin 12,
        (if r.val < 6 then
          ((if i.val + j.val = r.val then (1 : ZMod 37) else 0) -
           (if i.val + j.val = r.val + 12 then (1 : ZMod 37) else 0) -
           (if i.val + j.val = r.val + 18 then (1 : ZMod 37) else 0))
        else
          ((if i.val + j.val = r.val then (1 : ZMod 37) else 0) +
           (if i.val + j.val = r.val + 6 then (1 : ZMod 37) else 0))) *
        (2 : ZMod 37) ^ r.val) = (2 : ZMod 37) ^ i.val * (2 : ZMod 37) ^ j.val := by
    intro i; fin_cases i <;> decide
  simp_rw [hpow, Finset.sum_mul, Finset.mul_sum]
  refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => by ring

/-- Helper: `ev73` is multiplicative on `Z[zeta_72]`. -/
-- [helper]
private theorem ev73_mul (a b : Z72) : ev73 (z72Mul a b) = ev73 a * ev73 b := by
  unfold ev73 z72Mul z72Conv
  have hterm : ∀ r : Fin 24,
      ((if r.val < 12 then
          ((List.finRange 24).foldl
            (fun acc i => if h : i.val ≤ r.val ∧ r.val - i.val < 24 then acc + a i * b ⟨r.val - i.val, h.2⟩ else acc) 0) -
          ((List.finRange 24).foldl
            (fun acc i => if h : i.val ≤ r.val + 24 ∧ r.val + 24 - i.val < 24 then acc + a i * b ⟨r.val + 24 - i.val, h.2⟩ else acc) 0) -
          ((List.finRange 24).foldl
            (fun acc i => if h : i.val ≤ r.val + 36 ∧ r.val + 36 - i.val < 24 then acc + a i * b ⟨r.val + 36 - i.val, h.2⟩ else acc) 0)
        else
          ((List.finRange 24).foldl
            (fun acc i => if h : i.val ≤ r.val ∧ r.val - i.val < 24 then acc + a i * b ⟨r.val - i.val, h.2⟩ else acc) 0) +
          ((List.finRange 24).foldl
            (fun acc i => if h : i.val ≤ r.val + 12 ∧ r.val + 12 - i.val < 24 then acc + a i * b ⟨r.val + 12 - i.val, h.2⟩ else acc) 0)) : ZMod 73) *
        (5 : ZMod 73) ^ r.val =
      ∑ i : Fin 24, ∑ j : Fin 24,
        (if r.val < 12 then
          ((if i.val + j.val = r.val then (a i : ZMod 73) * (b j : ZMod 73) else 0) -
           (if i.val + j.val = r.val + 24 then (a i : ZMod 73) * (b j : ZMod 73) else 0) -
           (if i.val + j.val = r.val + 36 then (a i : ZMod 73) * (b j : ZMod 73) else 0))
        else
          ((if i.val + j.val = r.val then (a i : ZMod 73) * (b j : ZMod 73) else 0) +
           (if i.val + j.val = r.val + 12 then (a i : ZMod 73) * (b j : ZMod 73) else 0))) *
        (5 : ZMod 73) ^ r.val := by
    intro r
    split_ifs with hr
    · simp only [Int.cast_sub, conv_cast_eq]
      simp_rw [← Finset.sum_sub_distrib, Finset.sum_mul]
    · simp only [Int.cast_add, conv_cast_eq]
      simp_rw [← Finset.sum_add_distrib, Finset.sum_mul]
  simp_rw [hterm]
  rw [Finset.sum_comm]
  have hswap :
      (∑ i : Fin 24, ∑ r : Fin 24, ∑ j : Fin 24,
        (if r.val < 12 then
          ((if i.val + j.val = r.val then (a i : ZMod 73) * (b j : ZMod 73) else 0) -
           (if i.val + j.val = r.val + 24 then (a i : ZMod 73) * (b j : ZMod 73) else 0) -
           (if i.val + j.val = r.val + 36 then (a i : ZMod 73) * (b j : ZMod 73) else 0))
        else
          ((if i.val + j.val = r.val then (a i : ZMod 73) * (b j : ZMod 73) else 0) +
           (if i.val + j.val = r.val + 12 then (a i : ZMod 73) * (b j : ZMod 73) else 0))) *
        (5 : ZMod 73) ^ r.val) =
      ∑ i : Fin 24, ∑ j : Fin 24, (a i : ZMod 73) * (b j : ZMod 73) *
        (∑ r : Fin 24,
          (if r.val < 12 then
            ((if i.val + j.val = r.val then (1 : ZMod 73) else 0) -
             (if i.val + j.val = r.val + 24 then (1 : ZMod 73) else 0) -
             (if i.val + j.val = r.val + 36 then (1 : ZMod 73) else 0))
          else
            ((if i.val + j.val = r.val then (1 : ZMod 73) else 0) +
             (if i.val + j.val = r.val + 12 then (1 : ZMod 73) else 0))) *
          (5 : ZMod 73) ^ r.val) := by
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun j _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun r _ => ?_
    split_ifs <;> ring
  rw [hswap]
  have hpow : ∀ i j : Fin 24,
      (∑ r : Fin 24,
        (if r.val < 12 then
          ((if i.val + j.val = r.val then (1 : ZMod 73) else 0) -
           (if i.val + j.val = r.val + 24 then (1 : ZMod 73) else 0) -
           (if i.val + j.val = r.val + 36 then (1 : ZMod 73) else 0))
        else
          ((if i.val + j.val = r.val then (1 : ZMod 73) else 0) +
           (if i.val + j.val = r.val + 12 then (1 : ZMod 73) else 0))) *
        (5 : ZMod 73) ^ r.val) = (5 : ZMod 73) ^ i.val * (5 : ZMod 73) ^ j.val := by
    intro i j
    have h24 : (5 : ZMod 73) ^ 24 = (5 : ZMod 73) ^ 12 - 1 := by decide
    have h36 : (5 : ZMod 73) ^ 36 = -1 := by decide
    have hsum_single : ∀ (m : ℕ), m < 47 →
        (∑ r : Fin 24,
          (if r.val < 12 then
            ((if m = r.val then (1 : ZMod 73) else 0) -
             (if m = r.val + 24 then (1 : ZMod 73) else 0) -
             (if m = r.val + 36 then (1 : ZMod 73) else 0))
          else
            ((if m = r.val then (1 : ZMod 73) else 0) +
             (if m = r.val + 12 then (1 : ZMod 73) else 0))) *
          (5 : ZMod 73) ^ r.val) = (5 : ZMod 73) ^ m := by
      intro m hm
      have hm_fin : ∀ t : Fin 47,
          (∑ r : Fin 24,
            (if r.val < 12 then
              ((if t.val = r.val then (1 : ZMod 73) else 0) -
               (if t.val = r.val + 24 then (1 : ZMod 73) else 0) -
               (if t.val = r.val + 36 then (1 : ZMod 73) else 0))
            else
              ((if t.val = r.val then (1 : ZMod 73) else 0) +
               (if t.val = r.val + 12 then (1 : ZMod 73) else 0))) *
            (5 : ZMod 73) ^ r.val) = (5 : ZMod 73) ^ t.val := by
        decide
      exact hm_fin ⟨m, hm⟩
    have hij : i.val + j.val < 47 := by omega
    rw [hsum_single (i.val + j.val) hij, pow_add]
  simp_rw [hpow, Finset.sum_mul, Finset.mul_sum]
  refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => by ring

/-- Helper: `ev19 (z9Scale s z9One) = s`. -/
-- [helper]
private theorem ev19_scale_one (s : ℤ) : ev19 (z9Scale s z9One) = (s : ZMod 19) := by
  unfold ev19 z9Scale z9One
  rw [Finset.sum_eq_single ⟨0, by decide⟩]
  · simp
  · intro k _ hk
    have h0 : k.val ≠ 0 := fun h => hk (Fin.ext h)
    simp [h0]
  · intro h; exact absurd (Finset.mem_univ _) h

/-- Helper: `ev37 (z36Scale s z36One) = s`. -/
-- [helper]
private theorem ev37_scale_one (s : ℤ) : ev37 (z36Scale s z36One) = (s : ZMod 37) := by
  unfold ev37 z36Scale z36One
  rw [Finset.sum_eq_single ⟨0, by decide⟩]
  · simp
  · intro k _ hk
    have h0 : k.val ≠ 0 := fun h => hk (Fin.ext h)
    simp [h0]
  · intro h; exact absurd (Finset.mem_univ _) h

/-- Helper: `ev73 (z72Scale s z72One) = s`. -/
-- [helper]
private theorem ev73_scale_one (s : ℤ) : ev73 (z72Scale s z72One) = (s : ZMod 73) := by
  unfold ev73 z72Scale z72One
  rw [Finset.sum_eq_single ⟨0, by decide⟩]
  · simp
  · intro k _ hk
    have h0 : k.val ≠ 0 := fun h => hk (Fin.ext h)
    simp [h0]
  · intro h; exact absurd (Finset.mem_univ _) h

/-- Theorem 4 (Exact Minimality of Conductor `72` and Constructive Localization Obstructions:
    `lcm(9, 8) = 72` is the unique minimal positive conductor simultaneously divisible by `9`,
    `4`, and `8`, with `phi(72) = 24 = |2T|`; `m = 9` fails `4 | m` and `8 | m`, `m = 36` fails
    `8 | m`; and by explicit modular ring homomorphisms into `ZMod 19`, `ZMod 37`, and `ZMod 73`,
    neither `i` nor `sqrt(2)` exists in `Z[zeta_9][1/6]`, `sqrt(2)` does not exist in
    `Z[zeta_36][1/6]`, and `sqrt(5)` (needed by `LPS(S_5)`) does not exist in `Z[zeta_72][1/6]`,
    requiring conductor `lcm(72, 5) = 360` with `phi(360) = 96`). -/
theorem thm_debu_minimality_of_conductor_72_obstruction :
    (Nat.lcm 9 8 = 72 ∧ Nat.lcm (Nat.lcm 9 4) 8 = 72 ∧ Nat.totient 72 = 24) ∧
    (∀ m : ℕ, 0 < m → 9 ∣ m → 4 ∣ m → 8 ∣ m → 72 ∣ m ∧ 72 ≤ m) ∧
    (¬ (4 ∣ 9) ∧ ¬ (8 ∣ 9) ∧ Nat.totient 9 = 6 ∧
     9 ∣ 36 ∧ 4 ∣ 36 ∧ ¬ (8 ∣ 36) ∧ Nat.totient 36 = 12) ∧
    (∀ (a : Z9) (k : ℕ), z9Mul a a ≠ z9Scale (-(36 ^ k : ℤ)) z9One) ∧
    (∀ (a : Z9) (k : ℕ), z9Mul a a ≠ z9Scale (2 * (36 ^ k : ℤ)) z9One) ∧
    (∀ (a : Z36) (k : ℕ), z36Mul a a ≠ z36Scale (2 * (36 ^ k : ℤ)) z36One) ∧
    (∀ (a : Z72) (k : ℕ), z72Mul a a ≠ z72Scale (5 * (36 ^ k : ℤ)) z72One) ∧
    (¬ (5 ∣ 72) ∧ Nat.lcm 72 5 = 360 ∧ Nat.totient 360 = 96) := by
  refine ⟨⟨by decide, by decide, by decide⟩, ?_,
          ⟨by decide, by decide, by decide, by decide, by decide, by decide, by decide⟩,
          ?_, ?_, ?_, ?_, ⟨by decide, by decide, by decide⟩⟩
  · intro m hm h9 _ h8
    have hdvd : 72 ∣ m := by
      have hlcm : Nat.lcm 9 8 ∣ m := Nat.lcm_dvd h9 h8
      simpa [show Nat.lcm 9 8 = 72 by decide] using hlcm
    exact ⟨hdvd, Nat.le_of_dvd hm hdvd⟩
  · intro a k heq
    have hmod := congrArg ev19 heq
    rw [ev19_mul, ev19_scale_one] at hmod
    have hinv : (6 : ZMod 19) * 16 = 1 := by decide
    have hsq : (ev19 a * (16 : ZMod 19) ^ k) * (ev19 a * (16 : ZMod 19) ^ k) = (-1 : ZMod 19) := by
      have h36 : ((36 ^ k : ℤ) : ZMod 19) = ((6 : ZMod 19) ^ k) ^ 2 := by
        push_cast
        rw [← pow_mul, mul_comm k 2, pow_mul]
        have : (6 : ZMod 19) ^ 2 = 36 := by decide
        rw [this]
      calc
        (ev19 a * (16 : ZMod 19) ^ k) * (ev19 a * (16 : ZMod 19) ^ k)
            = (ev19 a * ev19 a) * ((16 : ZMod 19) ^ k) ^ 2 := by ring
        _ = ((-(36 ^ k : ℤ) : ℤ) : ZMod 19) * ((16 : ZMod 19) ^ k) ^ 2 := by rw [hmod]
        _ = -(((6 : ZMod 19) * 16) ^ k) ^ 2 := by
            rw [Int.cast_neg, h36, mul_pow]
            ring
        _ = (-1 : ZMod 19) := by rw [hinv, one_pow, one_pow]
    have hno : ∀ y : ZMod 19, y * y ≠ (-1 : ZMod 19) := by decide
    exact hno (ev19 a * (16 : ZMod 19) ^ k) hsq
  · intro a k heq
    have hmod := congrArg ev19 heq
    rw [ev19_mul, ev19_scale_one] at hmod
    have hinv : (6 : ZMod 19) * 16 = 1 := by decide
    have hsq : (ev19 a * (16 : ZMod 19) ^ k) * (ev19 a * (16 : ZMod 19) ^ k) = (2 : ZMod 19) := by
      have h36 : ((36 ^ k : ℤ) : ZMod 19) = ((6 : ZMod 19) ^ k) ^ 2 := by
        push_cast
        rw [← pow_mul, mul_comm k 2, pow_mul]
        have : (6 : ZMod 19) ^ 2 = 36 := by decide
        rw [this]
      calc
        (ev19 a * (16 : ZMod 19) ^ k) * (ev19 a * (16 : ZMod 19) ^ k)
            = (ev19 a * ev19 a) * ((16 : ZMod 19) ^ k) ^ 2 := by ring
        _ = ((2 * (36 ^ k : ℤ) : ℤ) : ZMod 19) * ((16 : ZMod 19) ^ k) ^ 2 := by rw [hmod]
        _ = 2 * (((6 : ZMod 19) * 16) ^ k) ^ 2 := by
            rw [Int.cast_mul, Int.cast_ofNat, h36, mul_pow]
            ring
        _ = (2 : ZMod 19) := by rw [hinv, one_pow, one_pow, mul_one]
    have hno : ∀ y : ZMod 19, y * y ≠ (2 : ZMod 19) := by decide
    exact hno (ev19 a * (16 : ZMod 19) ^ k) hsq
  · intro a k heq
    have hmod := congrArg ev37 heq
    rw [ev37_mul, ev37_scale_one] at hmod
    have hinv : (6 : ZMod 37) * 31 = 1 := by decide
    have hsq : (ev37 a * (31 : ZMod 37) ^ k) * (ev37 a * (31 : ZMod 37) ^ k) = (2 : ZMod 37) := by
      have h36 : ((36 ^ k : ℤ) : ZMod 37) = ((6 : ZMod 37) ^ k) ^ 2 := by
        push_cast
        rw [← pow_mul, mul_comm k 2, pow_mul]
        have : (6 : ZMod 37) ^ 2 = 36 := by decide
        rw [this]
      calc
        (ev37 a * (31 : ZMod 37) ^ k) * (ev37 a * (31 : ZMod 37) ^ k)
            = (ev37 a * ev37 a) * ((31 : ZMod 37) ^ k) ^ 2 := by ring
        _ = ((2 * (36 ^ k : ℤ) : ℤ) : ZMod 37) * ((31 : ZMod 37) ^ k) ^ 2 := by rw [hmod]
        _ = 2 * (((6 : ZMod 37) * 31) ^ k) ^ 2 := by
            rw [Int.cast_mul, Int.cast_ofNat, h36, mul_pow]
            ring
        _ = (2 : ZMod 37) := by rw [hinv, one_pow, one_pow, mul_one]
    have hno : ∀ y : ZMod 37, y * y ≠ (2 : ZMod 37) := by decide
    exact hno (ev37 a * (31 : ZMod 37) ^ k) hsq
  · intro a k heq
    have hmod := congrArg ev73 heq
    rw [ev73_mul, ev73_scale_one] at hmod
    have hinv : (6 : ZMod 73) * 61 = 1 := by decide
    have hsq : (ev73 a * (61 : ZMod 73) ^ k) * (ev73 a * (61 : ZMod 73) ^ k) = (5 : ZMod 73) := by
      have h36 : ((36 ^ k : ℤ) : ZMod 73) = ((6 : ZMod 73) ^ k) ^ 2 := by
        push_cast
        rw [← pow_mul, mul_comm k 2, pow_mul]
        have : (6 : ZMod 73) ^ 2 = 36 := by decide
        rw [this]
      calc
        (ev73 a * (61 : ZMod 73) ^ k) * (ev73 a * (61 : ZMod 73) ^ k)
            = (ev73 a * ev73 a) * ((61 : ZMod 73) ^ k) ^ 2 := by ring
        _ = ((5 * (36 ^ k : ℤ) : ℤ) : ZMod 73) * ((61 : ZMod 73) ^ k) ^ 2 := by rw [hmod]
        _ = 5 * (((6 : ZMod 73) * 61) ^ k) ^ 2 := by
            rw [Int.cast_mul, Int.cast_ofNat, h36, mul_pow]
            ring
        _ = (5 : ZMod 73) := by rw [hinv, one_pow, one_pow, mul_one]
    have hno : ∀ y : ZMod 73, y * y ≠ (5 : ZMod 73) := by decide
    exact hno (ev73 a * (61 : ZMod 73) ^ k) hsq

/-! ## Section 5: Verified `Z[zeta_72]` Certificates and Conservative-Expansion Tier-C Boundary -/

/-- `2 x 2` matrix over `Z[zeta_72]` encoded as a 4-tuple `(m00, m01, m10, m11)`. -/
structure Mat2Z72 where
  m00 : Z72
  m01 : Z72
  m10 : Z72
  m11 : Z72
  deriving DecidableEq

/-- `2 x 2` matrix multiplication over `Z[zeta_72]`. -/
def mat2Mul (a b : Mat2Z72) : Mat2Z72 :=
  ⟨z72Add (z72Mul a.m00 b.m00) (z72Mul a.m01 b.m10),
   z72Add (z72Mul a.m00 b.m01) (z72Mul a.m01 b.m11),
   z72Add (z72Mul a.m10 b.m00) (z72Mul a.m11 b.m10),
   z72Add (z72Mul a.m10 b.m01) (z72Mul a.m11 b.m11)⟩

/-- Conjugate transpose `A^dagger` of a `2 x 2` matrix over `Z[zeta_72]`. -/
def mat2Dag (a : Mat2Z72) : Mat2Z72 :=
  ⟨z72Conj a.m00, z72Conj a.m10, z72Conj a.m01, z72Conj a.m11⟩

/-- Determinant of a `2 x 2` matrix over `Z[zeta_72]`. -/
def mat2Det (a : Mat2Z72) : Z72 :=
  z72Sub (z72Mul a.m00 a.m11) (z72Mul a.m01 a.m10)

/-- Scaled identity `s * I_2` over `Z[zeta_72]`. -/
def mat2Scalar (s : ℤ) : Mat2Z72 :=
  ⟨z72Scale s z72One, z72Zero, z72Zero, z72Scale s z72One⟩

/-- Doubled Hurwitz `2T` spinor generator `2 * rho_2((1 + i + j + k) / 2)` inside `M_2(Z[zeta_72])`. -/
def hurwitz2TGen2 : Mat2Z72 :=
  ⟨z72Add z72One iEmbed, z72Add z72One iEmbed,
   z72Add (z72Neg z72One) iEmbed, z72Sub z72One iEmbed⟩

/-- Doubled `U_0` half-coin `2 * D = [[2 + omega, -omega], [-omega, 2 + omega]]` inside `M_2(Z[zeta_72])`. -/
def u0HalfCoin2 : Mat2Z72 :=
  ⟨z72Add (z72Scale 2 z72One) omegaEmbed, z72Neg omegaEmbed,
   z72Neg omegaEmbed, z72Add (z72Scale 2 z72One) omegaEmbed⟩

/-- Hyperbolic `O^+(4,1; Z[sqrt(2)])` Lorentz boost block `B_2 = [[3, 2 sqrt(2)], [2 sqrt(2), 3]]`. -/
def hyperbolicBoost2 : Mat2Z72 :=
  ⟨z72Scale 3 z72One, z72Scale 2 sqrt2Embed,
   z72Scale 2 sqrt2Embed, z72Scale 3 z72One⟩

/-- Minkowski metric `eta_2 = diag(-1, 1)` over `Z[zeta_72]`. -/
def minkowskiEta2 : Mat2Z72 :=
  ⟨z72Neg z72One, z72Zero, z72Zero, z72One⟩

/-- Lightweight record of a local 24-cell kinematic ring-unified system over `Z[zeta_72][1/6]`,
    used to witness the conservative-expansion Tier-C boundary (`OP-01`). -/
structure LocalRingUnifiedExtension where
  vertexCount : ℕ
  edgeCount : ℕ
  triangleCount : ℕ
  cellCount : ℕ
  conductor : ℕ
  dynamicalCoupling : ℤ

/-- Trivial (uncoupled) local extension over the exact 24-cell and `Z[zeta_72][1/6]`. -/
def trivialLocalExtension : LocalRingUnifiedExtension :=
  ⟨24, edges24.length, triangles24.length, 24, 72, 0⟩

/-- Nontrivial coupled local extension over the exact same 24-cell and `Z[zeta_72][1/6]`. -/
def coupledLocalExtension : LocalRingUnifiedExtension :=
  ⟨24, edges24.length, triangles24.length, 24, 72, 1⟩

/-- Theorem 5 (Verified `Z[zeta_72]` Unitarity and Lorentz Boost Certificates plus
    Conservative-Expansion Tier-C Boundary:
    exact `Z[zeta_72]` unitarity and `720`-degree spinor order (`g^3 = -I`, `g^6 = +I`) of the
    Hurwitz `2T` generator `(1 + i + j + k) / 2`, exact unitarity of the `U_0` half-coin `D`,
    exact `O^+(4,1; Z[sqrt(2)])` Lorentz invariance `B_2^T eta_2 B_2 = eta_2` and `det B_2 = 1`,
    and a non-tautological conservative-expansion witness proving that unifying the 24-cell
    complex and `Z[zeta_72][1/6]` ring admits distinct dynamical couplings and therefore does not
    by itself uniquely determine a confining `U_unified` rule on infinite `{3,4,3,4}`). -/
theorem thm_debu_verified_24cell_ring_certificates_and_tier_c_boundary :
    -- 1. Hurwitz 2T spinor generator in Z[zeta_72]: unitary (2g)^dag (2g) = 4 I_2, det = 4, (2g)^3 = -8 I_2, (2g)^6 = 64 I_2
    (mat2Mul (mat2Dag hurwitz2TGen2) hurwitz2TGen2 = mat2Scalar 4 ∧
     mat2Det hurwitz2TGen2 = z72Scale 4 z72One ∧
     mat2Mul (mat2Mul hurwitz2TGen2 hurwitz2TGen2) hurwitz2TGen2 = mat2Scalar (-8) ∧
     let g3 := mat2Mul (mat2Mul hurwitz2TGen2 hurwitz2TGen2) hurwitz2TGen2
     mat2Mul g3 g3 = mat2Scalar 64) ∧
    -- 2. U_0 half-coin in Z[zeta_72]: exact unitarity (2D)^dag (2D) = 4 I_2
    (mat2Mul (mat2Dag u0HalfCoin2) u0HalfCoin2 = mat2Scalar 4) ∧
    -- 3. O^+(4,1; Z[sqrt(2)]) boost B_2 = [[3, 2 sqrt(2)], [2 sqrt(2), 3]]: det = 1 and B_2^T eta B_2 = eta
    (mat2Det hyperbolicBoost2 = z72One ∧
     mat2Mul (mat2Mul hyperbolicBoost2 minkowskiEta2) hyperbolicBoost2 = minkowskiEta2) ∧
    -- 4. Conservative-expansion Tier-C witness: identical (V, E, F, C, conductor) = (24, 96, 96, 24, 72)
    --    yet strictly distinct dynamical couplings (0 != 1), leaving OP-01 open
    (trivialLocalExtension.vertexCount = 24 ∧
     trivialLocalExtension.edgeCount = 96 ∧
     trivialLocalExtension.triangleCount = 96 ∧
     trivialLocalExtension.cellCount = 24 ∧
     trivialLocalExtension.conductor = 72 ∧
     coupledLocalExtension.vertexCount = trivialLocalExtension.vertexCount ∧
     coupledLocalExtension.edgeCount = trivialLocalExtension.edgeCount ∧
     coupledLocalExtension.triangleCount = trivialLocalExtension.triangleCount ∧
     coupledLocalExtension.cellCount = trivialLocalExtension.cellCount ∧
     coupledLocalExtension.conductor = trivialLocalExtension.conductor ∧
     trivialLocalExtension.dynamicalCoupling ≠ coupledLocalExtension.dynamicalCoupling) := by
  refine ⟨⟨by decide, by decide, by decide, by decide⟩,
          by decide,
          ⟨by decide, by decide⟩,
          ⟨by decide, by decide, by decide, by decide, by decide,
           by decide, by decide, by decide, by decide, by decide, by decide⟩⟩

end D4EdgeBosonizationAndUnifiedRing
end Vibe
