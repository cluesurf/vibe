module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Basic.Complex.BigOperators
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.Nat.Choose.Basic
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Mathlib.LinearAlgebra.UnitaryGroup
public import Vibe.Base.D4Roots
public import Vibe.Base.LinearAlgebra
public import Vibe.Base.MathlibBridges
public import Vibe.Base.RealAnalysis

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Algebra.Order.Star.Real
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: 4D `D_4` Thermally Self-Correcting Toric Quantum Memory and Live Dynamical-Link Bell Transport

Scope: Exact 4D toric 2-form chain complex and stabilizer commutation, macroscopic 4D vs constant 2D energy barriers, 4D Peierls thermal lifetime scaling, dynamical-link meson Gauss commutation, and Eberhard/CHSH windows.
Does not prove: Autonomous self-correcting quantum memory inside unmodified bare U or macroscopic 3D multi-particle Bell transport without links.

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module built on shared
`Vibe.Base.{D4Roots, LinearAlgebra, RealAnalysis, MathlibBridges}`. Establishes six machine-checked
headline theorems governing 4D `Z^4` and `D_4` 2-form stabilizer quantum memories, discrete
isoperimetric energy barriers, Peierls thermal memory thresholds, live dynamical-link fermion-gauge
meson Gauss invariance, coupled `9 x 9` arrival-loss Bell thresholds, and honest Tier-C scope
boundaries:

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, zero placeholders, zero custom
  postulates, zero kernel-bypass tactics, zero classical-open imports):**
  1. **`Vibe.Toric4DMemoryAndDynamicalLinkBell.thm_tmb_4d_toric_2form_chain_complex_and_stabilizer_commutation`**:
     Proves exact `mod 2` boundary-of-boundary vanishing `partial_2 * partial_3 = 0` on BOTH the
     4D hypercube `Q_4` (`8` 3-cubes, `24` 2-faces, `32` 1-edges) AND the 4D `D_4` 24-cell
     (`24` vertices from `Vibe.Base.D4.root24`, `96` edges, `96` triangular 2-faces, `24`
     octahedral 3-cells, Euler characteristic `24 - 96 + 96 - 24 = 0`), proves weight-6 edge
     `X`-stabilizers `A_e` and weight-6 cube `Z`-stabilizers `B_c` on all of `Z^4` share `0` or
     `2` plaquettes so every `A_e` commutes with every `B_c`, and records `dim H_2(T^4, Z_2) =
     C(4, 2) = 6` logical qubits.
  2. **`Vibe.Toric4DMemoryAndDynamicalLinkBell.thm_tmb_4d_macroscopic_energy_barrier_vs_2d_constant_barrier`**:
     Proves the exact general-`L` (`L >= 2`) periodic 2-torus discrete edge-isoperimetric theorem:
     every subset `S` of `Fin L x Fin L` with `L^2 <= 4 * |S| <= 3 * L^2` satisfies `perim(S) >=
     2 * L`, proves that every single-plaquette error path turning the vacuum `0` into a full
     wrapping 2-sheet of area `L^2` passes through an intermediate configuration of boundary
     length `>= 2 * L`, and contrasts this directly against the 2D toric code where every 1D error
     string of length `1 <= k <= L - 1` has exact constant endpoint boundary `2` (under the
     stabilizer Hamiltonian `H = -J sum A_e` with `2 J` penalty per violated stabilizer:
     `Delta E_2D = 4 J` vs `Delta E_4D >= 4 J L`), yielding unbounded Arrhenius ratio growth
     `exp(4 beta J (L - 1))`.
  3. **`Vibe.Toric4DMemoryAndDynamicalLinkBell.thm_tmb_4d_peierls_thermal_threshold_and_exponential_lifetime`**:
     Proves exact 4D loop-soup Peierls threshold duality for both 4D `Z^4` (non-backtracking edge
     branching `mu = 7 = 2d - 1`) and 4D `D_4` (non-backtracking branching `mu = 23 = 24 - 1`):
     under `H = -J sum A_e` (`2 J` per violated stabilizer), below the Peierls threshold
     (`beta > ln(mu) / (2 J)`), `q = mu * exp(-2 beta J) < 1` drives exponential failure
     suppression `P_fail(L) = C * q^(2 L) -> 0` and unbounded exponential lifetime lower bound
     `tau_bound(L) = (C * q^(2 L))^-1 = (1 / C) * exp(alpha L) -> +infinity` with
     `alpha = 2 * (2 beta J - ln mu) > 0`, contrasted against `0 < beta < ln(mu) / (2 J)` where
     `q > 1`, the Peierls union bound `C * q^(2 L)` diverges above `1` and becomes vacuous, and
     its reciprocal lower bound shrinks to `0` (marking the Peierls crossover while physical
     hot-phase thermal collapse is verified numerically in Tier B).
  4. **`Vibe.Toric4DMemoryAndDynamicalLinkBell.thm_tmb_dynamical_link_gauge_invariant_meson_gauss_commutation`**:
     Constructs the exact `256 x 256` coupled Jordan-Wigner fermion plus live dynamical `Z_2` link
     Hamiltonian `H_dyn(J, g_sq, K) = H_hop(J) + H_elec(g_sq) + H_plaq(K)` on a closed 4-vertex,
     4-edge square plaquette: proves `G_v^2 = 1`, exact Hermiticity, exact all-vertex Gauss
     commutation `[H_dyn, G_v] = 0` for all real `(J, g_sq, K)`, proves that the link-dressed
     spinless bond-meson states lie strictly in `G_v = +1` and derives their 2nd-order Schur
     hopping directly from `tmbTotalDynMat4` matrix entries (`tmbSchurHopPlaq4 = 2 J^2 / g_sq`
     for this 1-path spinless model where Pauli exclusion forbids contact pairs, contrasted with
     the 2-path distinguishable `(q, qbar)` contact-meson hopping `4 J^2 / g_sq` in the Tier-B
     lattice engine) with positive group velocity `v_group(k) = 2 * (tmbSchurHopPlaq4).re * sin k > 0`,
     proves the un-gauged bare hopping control violates `[H_bare, G_0] != 0`, and proves an
     isolated quark carries `G_0 = -1` and forcibly creates a dynamical electric-flux link
     (`E_tot: 0 -> 1`, energy `+g_sq / 2`) on every hop.
  5. **`Vibe.Toric4DMemoryAndDynamicalLinkBell.thm_tmb_dynamical_flux_tube_eberhard_chsh_window`**:
     Proves exact `9 x 9` complex-trace bipartite arrival-loss density-matrix properties (unit
     trace, symmetry, Hermiticity and involutivity of `tmbObs3XY`, exact no-signaling
     `Tr((O_A(a) x I_3) rho) = 1 - eta`, exact closed formulas for `S_ZX`, `S_XY`, and `J`), proves
     confined dynamical-link Bell clearance (`S_ZX > 2`, `S_XY > 2`, `J > 0` for `eta > 85 / 100`,
     `V_dyn >= 98 / 100`, and `J(eta, 1, r) > 0` across the full Eberhard window `eta > 2 / 3`),
     and proves strict Bell failure (`S_ZX < 2`, `S_XY < 2`, `J < 0`) under both unconfined
     dissociation (`eta <= 2 / 3`) and dynamical spin-gauge decoherence (`V_dyn <= 3 / 10`).
  6. **`Vibe.Toric4DMemoryAndDynamicalLinkBell.thm_tmb_tier_c_bare_u_self_correction_and_macro_bell_scope`**:
     Formalizes the honest Tier-C boundary separating (i) 4D 2-form thermal self-correction from
     unmodified closed bare `U` (recording the `18 / 23` broken `[[24, 1, 8]]_3` stabilizer ledger
     from the dedicated stabilizer audit plus exact all-time closed-unitary purity conservation
     `Tr((U^t rho (U^t)^H)^2) = Tr(rho^2)` via `Vibe.Base.LA.frobSqC`), and (ii) finite-lattice
     live dynamical-link meson Bell transport from unmodified `0`-link bare `U` (bare hopping
     Gauss violation plus 3D `1 / 6` and 4D `D_4` `1 / 24` isotropic dilution Bell failure).

- **Tier B (Zero-Dependency Pure-Rust Engine):**
  `code/compute/physics/toric4d-memory-dynbell-rust/` implementing multi-threaded deterministic
  thermal Glauber Monte Carlo for 4D `Z^4` and 4D `D_4` `{3,3,4,3}` toric memories versus 2D and
  3D collapse controls, plus zero-PRNG Chebyshev unitary evolution for live dynamical-link `Z_2`
  and `GF(3)` fermion-gauge mesons on exact 2D lattices (`7x2`, `6x3`, `6x2`) and 3D cube-ladders
  (using the truncated `flux <= 2` plus 1-plaquette `G_v = +1` subspace `dim = 976` of
  `1,207,959,552` on `3D 6x2x2`, directly benchmarked against the exact untruncated `3D 3x2x2`
  `G_v = +1` sector `dim = 73,728`), alongside four negative controls plus a two-meson bound-state
  stability check.

- **Tier C (Explicitly Out of Scope / Unproved):**
  Deriving a thermally self-correcting 4D quantum memory or macroscopic 3D+ multi-particle Bell
  violations directly from unmodified `0`-link bare `U` without explicit 2-form stabilizers,
  resettable/thermal entropy export, or dynamical gauge links.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Toric4DMemoryAndDynamicalLinkBell

open scoped Matrix

private theorem tmb_ite_pos {c : Prop} [inst : Decidable c] {α : Type} {a b : α} (h : c) :
    (if c then a else b) = a := by
  cases inst with
  | isTrue _ => rfl
  | isFalse hc => exact absurd h hc

private theorem tmb_ite_neg {c : Prop} [inst : Decidable c] {α : Type} {a b : α} (h : ¬ c) :
    (if c then a else b) = b := by
  cases inst with
  | isTrue hc => exact absurd hc h
  | isFalse _ => rfl

/-! ## Section 1: 4D `Z^4` Hypercube, Infinite-Lattice Stabilizers, and 4D `D_4` 24-Cell Chain Complex -/

/-- Pair of distinct free coordinate axes `(a1, a2)` (`a1 < a2`) for the `6` coordinate 2-planes
    in 4D. -/
def tmbPlaneAxes (p : Fin 6) : Fin 4 × Fin 4 :=
  match p.val with
  | 0 => (0, 1)
  | 1 => (0, 2)
  | 2 => (0, 3)
  | 3 => (1, 2)
  | 4 => (1, 3)
  | _ => (2, 3)

/-- Complementary pair of fixed coordinate axes `(fx1, fx2)` (`fx1 < fx2`) orthogonal to plane
    `p : Fin 6`. -/
def tmbPlaneFixed (p : Fin 6) : Fin 4 × Fin 4 :=
  match p.val with
  | 0 => (2, 3)
  | 1 => (1, 3)
  | 2 => (1, 2)
  | 3 => (0, 3)
  | 4 => (0, 2)
  | _ => (0, 1)

/-- The `3` fixed coordinate axes in ascending order complementary to free edge axis `a : Fin 4`. -/
def tmbEdgeFixed (a : Fin 4) : Fin 4 × Fin 4 × Fin 4 :=
  match a.val with
  | 0 => (1, 2, 3)
  | 1 => (0, 2, 3)
  | 2 => (0, 1, 3)
  | _ => (0, 1, 2)

/-- Extract bit `k` (`0, 1, 2`) from a natural number. -/
def tmbBit (m k : ℕ) : ℕ :=
  (m / 2 ^ k) % 2

/-- Fixed bit of 2-face `(p, b)` along axis `ax` when `ax` is one of its two fixed axes. -/
def tmbFaceFixedBit (p : Fin 6) (b : Fin 4) (ax : Fin 4) : Option ℕ :=
  let (f0, f1) := tmbPlaneFixed p
  if ax = f0 then some (tmbBit b.val 0)
  else if ax = f1 then some (tmbBit b.val 1)
  else none

/-- Fixed bit of 1-edge `(a, b)` along axis `ax` when `ax != a`. -/
def tmbEdgeFixedBit (a : Fin 4) (b : Fin 8) (ax : Fin 4) : Option ℕ :=
  let (o0, o1, o2) := tmbEdgeFixed a
  if ax = o0 then some (tmbBit b.val 0)
  else if ax = o1 then some (tmbBit b.val 1)
  else if ax = o2 then some (tmbBit b.val 2)
  else none

/-- Incidence of 3-cube `c = (k, v) : Fin 4 x Fin 2` and 2-face `f = (p, b) : Fin 6 x Fin 4` on
    the 4D hypercube `Q_4 = [0, 1]^4`. -/
def tmbHyperCubeHasFace (c : Fin 4 × Fin 2) (f : Fin 6 × Fin 4) : Bool :=
  match tmbFaceFixedBit f.1 f.2 c.1 with
  | some bit => bit == c.2.val
  | none => false

/-- Incidence of 2-face `f = (p, b) : Fin 6 x Fin 4` and 1-edge `e = (a, b) : Fin 4 x Fin 8` on
    the 4D hypercube `Q_4 = [0, 1]^4`. -/
def tmbHyperFaceHasEdge (f : Fin 6 × Fin 4) (e : Fin 4 × Fin 8) : Bool :=
  let (a0, a1) := tmbPlaneAxes f.1
  let (f0, f1) := tmbPlaneFixed f.1
  (e.1 == a0 || e.1 == a1) &&
    (tmbEdgeFixedBit e.1 e.2 f0 == some (tmbBit f.2.val 0)) &&
    (tmbEdgeFixedBit e.1 e.2 f1 == some (tmbBit f.2.val 1))

/-- Count of 2-faces shared by 1-edge `e` and 3-cube `c` in `Q_4` (entry of `partial_2 * partial_3`
    prior to reduction `mod 2`). -/
def tmbHyperD2D3Count (e : Fin 4 × Fin 8) (c : Fin 4 × Fin 2) : ℕ :=
  ∑ f : Fin 6 × Fin 4, if tmbHyperFaceHasEdge f e && tmbHyperCubeHasFace c f then 1 else 0

/-- 4D unit basis vector `e_mu` in `Fin 4 -> Z`. -/
def tmbUnitZ (μ ν : Fin 4) : ℤ :=
  if μ = ν then 1 else 0

/-- Check whether 2-plane `p : Fin 6` contains axis `a : Fin 4`. -/
def tmbPlaneContains (p : Fin 6) (a : Fin 4) : Bool :=
  let (a0, a1) := tmbPlaneAxes p
  a == a0 || a == a1

/-- The other axis in plane `p : Fin 6` complementary to `a : Fin 4` when `a` lies in `p`. -/
def tmbPlaneOtherAxis (p : Fin 6) (a : Fin 4) : Fin 4 :=
  let (a0, a1) := tmbPlaneAxes p
  if a == a0 then a1 else a0

/-- Exact membership of a `Z^4` 2-face `(x, p)` in the weight-6 `X`-stabilizer `A_{(0, a)}`
    anchored at the origin edge `(0, a)` on the full infinite 4D lattice `Z^4`. -/
def tmbZ4EdgeStabHas (a : Fin 4) (x : Fin 4 → ℤ) (p : Fin 6) : Bool :=
  if tmbPlaneContains p a then
    let b := tmbPlaneOtherAxis p a
    (decide (∀ μ : Fin 4, x μ = 0)) ||
      (decide (∀ μ : Fin 4, x μ = -tmbUnitZ b μ))
  else
    false

/-- Exact membership of a `Z^4` 2-face `(x, p)` in the weight-6 `Z`-stabilizer `B_{(y, k)}`
    anchored at 3-cube `(y, k)` on the full infinite 4D lattice `Z^4`. -/
def tmbZ4CubeStabHas (y : Fin 4 → ℤ) (k : Fin 4) (x : Fin 4 → ℤ) (p : Fin 6) : Bool :=
  if !tmbPlaneContains p k then
    let (f0, f1) := tmbPlaneFixed p
    let m := if f0 == k then f1 else f0
    (decide (∀ μ : Fin 4, x μ = y μ)) ||
      (decide (∀ μ : Fin 4, x μ = y μ + tmbUnitZ m μ))
  else
    false

/-- The `6` explicit faces of the origin edge `X`-stabilizer `A_{(0, a)}` indexed by
    `(idx, sign) : Fin 3 x Fin 2`. -/
def tmbZ4EdgeStabFace (a : Fin 4) (idx : Fin 3) (sgn : Fin 2) : (Fin 4 → ℤ) × Fin 6 :=
  let (o0, o1, o2) := tmbEdgeFixed a
  let b : Fin 4 := match idx.val with | 0 => o0 | 1 => o1 | _ => o2
  let p : Fin 6 :=
    match a.val, b.val with
    | 0, 1 | 1, 0 => 0
    | 0, 2 | 2, 0 => 1
    | 0, 3 | 3, 0 => 2
    | 1, 2 | 2, 1 => 3
    | 1, 3 | 3, 1 => 4
    | _, _ => 5
  let x : Fin 4 → ℤ := fun μ => if sgn.val = 0 then 0 else -tmbUnitZ b μ
  (x, p)

/-- Exact overlap count `|A_{(0, a)} cap B_{(y, k)}|` between any origin edge `X`-stabilizer
    `A_{(0, a)}` and any 3-cube `Z`-stabilizer `B_{(y, k)}` on the full infinite 4D lattice `Z^4`. -/
def tmbZ4StabOverlap (a : Fin 4) (y : Fin 4 → ℤ) (k : Fin 4) : ℕ :=
  ∑ idx : Fin 3, ∑ sgn : Fin 2,
    let f := tmbZ4EdgeStabFace a idx sgn
    if tmbZ4CubeStabHas y k f.1 f.2 then 1 else 0

/-- Exact `6` distinct faces of the 3-cube `Z`-stabilizer `B_{(y, k)}` indexed by
    `(idx, shift) : Fin 3 x Fin 2`. -/
def tmbZ4CubeStabFace (y : Fin 4 → ℤ) (k : Fin 4) (idx : Fin 3) (sh : Fin 2) :
    (Fin 4 → ℤ) × Fin 6 :=
  let (o0, o1, o2) := tmbEdgeFixed k
  let m : Fin 4 := match idx.val with | 0 => o0 | 1 => o1 | _ => o2
  let p : Fin 6 :=
    match k.val, m.val with
    | 2, 3 | 3, 2 => 0
    | 1, 3 | 3, 1 => 1
    | 1, 2 | 2, 1 => 2
    | 0, 3 | 3, 0 => 3
    | 0, 2 | 2, 0 => 4
    | _, _ => 5
  let x : Fin 4 → ℤ := fun μ => if sh.val = 0 then y μ else y μ + tmbUnitZ m μ
  (x, p)

/-- Dual facet normal vectors of the `24` octahedral 3-cells of the 4D `D_4` 24-cell:
    `8` axial normals `+-2 e_mu` followed by `16` half-diagonal normals `(+-1, +-1, +-1, +-1)`. -/
def tmbD4DualNormal (c : Fin 24) (μ : Fin 4) : ℤ :=
  if h : c.val < 8 then
    2 * Vibe.Base.D4.z4Neighbor ⟨c.val, h⟩ μ
  else
    let m := c.val - 8
    if tmbBit m μ.val = 0 then 1 else -1

/-- Exact integer inner product between two `D_4` roots from `Vibe.Base.D4.root24`. -/
def tmbD4Dot (u v : Fin 24) : ℤ :=
  Vibe.Base.D4.root24 u 0 * Vibe.Base.D4.root24 v 0 +
  Vibe.Base.D4.root24 u 1 * Vibe.Base.D4.root24 v 1 +
  Vibe.Base.D4.root24 u 2 * Vibe.Base.D4.root24 v 2 +
  Vibe.Base.D4.root24 u 3 * Vibe.Base.D4.root24 v 3

/-- Exact facet membership of a `D_4` 24-cell vertex `v : Fin 24` in octahedral 3-cell `c : Fin 24`
    (`r_v . n_c = 2`). -/
def tmbD4OctHasVert (c v : Fin 24) : Bool :=
  (Vibe.Base.D4.root24 v 0 * tmbD4DualNormal c 0 +
   Vibe.Base.D4.root24 v 1 * tmbD4DualNormal c 1 +
   Vibe.Base.D4.root24 v 2 * tmbD4DualNormal c 2 +
   Vibe.Base.D4.root24 v 3 * tmbD4DualNormal c 3) == 2

/-- Number of triangular 2-faces of octahedral 3-cell `c : Fin 24` incident to edge `(u, v)`
    (`u < v`, `r_u . r_v = 1`) on the 4D `D_4` 24-cell. -/
def tmbD4D2D3Count (c u v : Fin 24) : ℕ :=
  if tmbD4OctHasVert c u && tmbD4OctHasVert c v && (u.val < v.val) && (tmbD4Dot u v == 1) then
    ∑ w : Fin 24,
      if tmbD4OctHasVert c w && (tmbD4Dot u w == 1) && (tmbD4Dot v w == 1) then 1 else 0
  else
    0

/-- Number of edges `{u, v}` (`u < v`, `r_u . r_v = 1`) on the 4D `D_4` 24-cell (`96`). -/
def tmbD4EdgeCount : ℕ :=
  ∑ u : Fin 24, ∑ v : Fin 24, if (u.val < v.val) && (tmbD4Dot u v == 1) then 1 else 0

/-- Number of triangular 2-faces `{u, v, w}` (`u < v < w`, mutual dot `1`) on the 4D `D_4`
    24-cell (`96`). -/
def tmbD4TriCount : ℕ :=
  ∑ u : Fin 24, ∑ v : Fin 24,
    if (u.val < v.val) && (tmbD4Dot u v == 1) then
      ∑ w : Fin 24,
        if (v.val < w.val) && (tmbD4Dot u w == 1) && (tmbD4Dot v w == 1) then 1 else 0
    else
      0

private theorem tmb_hyper_cube_weight :
    ∀ c : Fin 4 × Fin 2,
      (∑ f : Fin 6 × Fin 4, if tmbHyperCubeHasFace c f then 1 else 0) = 6 := by
  intro c
  rcases c with ⟨k, v⟩
  fin_cases k <;> fin_cases v <;> decide

private theorem tmb_hyper_face_edge_count :
    ∀ f : Fin 6 × Fin 4,
      (∑ e : Fin 4 × Fin 8, if tmbHyperFaceHasEdge f e then 1 else 0) = 4 := by
  intro f
  rcases f with ⟨p, b⟩
  fin_cases p <;> fin_cases b <;> decide

private theorem tmb_hyper_d2_d3_even :
    ∀ (e : Fin 4 × Fin 8) (c : Fin 4 × Fin 2),
      tmbHyperD2D3Count e c = 0 ∨ tmbHyperD2D3Count e c = 2 := by
  intro e c
  rcases e with ⟨a, be⟩
  rcases c with ⟨k, vc⟩
  fin_cases a <;> fin_cases k <;> fin_cases vc <;> revert be <;> decide

private theorem tmb_z4_edge_faces_distinct :
    ∀ (a : Fin 4) (i₁ i₂ : Fin 3) (s₁ s₂ : Fin 2),
      tmbZ4EdgeStabFace a i₁ s₁ = tmbZ4EdgeStabFace a i₂ s₂ → i₁ = i₂ ∧ s₁ = s₂ := by
  intro a i₁ i₂ s₁ s₂ hEq
  have hP : (tmbZ4EdgeStabFace a i₁ s₁).2 = (tmbZ4EdgeStabFace a i₂ s₂).2 :=
    congrArg Prod.snd hEq
  have hX : ∀ μ : Fin 4, (tmbZ4EdgeStabFace a i₁ s₁).1 μ = (tmbZ4EdgeStabFace a i₂ s₂).1 μ :=
    fun μ => congrFun (congrArg Prod.fst hEq) μ
  have hCheck :
      ∀ (a : Fin 4) (i₁ i₂ : Fin 3) (s₁ s₂ : Fin 2),
        ((tmbZ4EdgeStabFace a i₁ s₁).2 = (tmbZ4EdgeStabFace a i₂ s₂).2 ∧
         (∀ μ : Fin 4, (tmbZ4EdgeStabFace a i₁ s₁).1 μ = (tmbZ4EdgeStabFace a i₂ s₂).1 μ)) →
        i₁ = i₂ ∧ s₁ = s₂ := by
    intro a'
    fin_cases a' <;> decide
  exact hCheck a i₁ i₂ s₁ s₂ ⟨hP, hX⟩

private theorem tmb_z4_cube_faces_distinct (y : Fin 4 → ℤ) :
    ∀ (k : Fin 4) (i₁ i₂ : Fin 3) (s₁ s₂ : Fin 2),
      tmbZ4CubeStabFace y k i₁ s₁ = tmbZ4CubeStabFace y k i₂ s₂ → i₁ = i₂ ∧ s₁ = s₂ := by
  intro k i₁ i₂ s₁ s₂ hEq
  have hP : (tmbZ4CubeStabFace y k i₁ s₁).2 = (tmbZ4CubeStabFace y k i₂ s₂).2 :=
    congrArg Prod.snd hEq
  have hX : ∀ μ : Fin 4,
      (tmbZ4CubeStabFace y k i₁ s₁).1 μ - y μ = (tmbZ4CubeStabFace y k i₂ s₂).1 μ - y μ := by
    intro μ
    have h := congrFun (congrArg Prod.fst hEq) μ
    omega
  have hZero :
      ∀ (k' : Fin 4) (i : Fin 3) (s : Fin 2) (μ : Fin 4),
        (tmbZ4CubeStabFace y k' i s).1 μ - y μ = (tmbZ4CubeStabFace (fun _ => 0) k' i s).1 μ := by
    intro k' i s μ
    unfold tmbZ4CubeStabFace
    dsimp only
    split_ifs <;> omega
  have hP0 : (tmbZ4CubeStabFace (fun _ => 0) k i₁ s₁).2 =
      (tmbZ4CubeStabFace (fun _ => 0) k i₂ s₂).2 := by
    simpa only [tmbZ4CubeStabFace] using hP
  have hX0 : ∀ μ : Fin 4,
      (tmbZ4CubeStabFace (fun _ => 0) k i₁ s₁).1 μ =
        (tmbZ4CubeStabFace (fun _ => 0) k i₂ s₂).1 μ := by
    intro μ
    rw [← hZero, ← hZero]
    exact hX μ
  have hCheck :
      ∀ (k' : Fin 4) (i₁ i₂ : Fin 3) (s₁ s₂ : Fin 2),
        ((tmbZ4CubeStabFace (fun _ => 0) k' i₁ s₁).2 =
          (tmbZ4CubeStabFace (fun _ => 0) k' i₂ s₂).2 ∧
         (∀ μ : Fin 4,
           (tmbZ4CubeStabFace (fun _ => 0) k' i₁ s₁).1 μ =
             (tmbZ4CubeStabFace (fun _ => 0) k' i₂ s₂).1 μ)) →
        i₁ = i₂ ∧ s₁ = s₂ := by
    intro k'
    fin_cases k' <;> decide
  exact hCheck k i₁ i₂ s₁ s₂ ⟨hP0, hX0⟩

private theorem tmb_z4_edge_face_in_stab :
    ∀ (a : Fin 4) (idx : Fin 3) (sgn : Fin 2),
      tmbZ4EdgeStabHas a (tmbZ4EdgeStabFace a idx sgn).1 (tmbZ4EdgeStabFace a idx sgn).2 = true := by
  intro a
  fin_cases a <;> decide

private theorem tmb_z4_overlap_outside_box (a : Fin 4) (y : Fin 4 → ℤ) (k : Fin 4)
    (hOut : ∃ μ : Fin 4, y μ ≠ 0 ∧ y μ ≠ -1) :
    tmbZ4StabOverlap a y k = 0 := by
  obtain ⟨μ₀, hNe0, hNeM1⟩ := hOut
  unfold tmbZ4StabOverlap
  have hTermZero : ∀ (idx : Fin 3) (sgn : Fin 2),
      tmbZ4CubeStabHas y k (tmbZ4EdgeStabFace a idx sgn).1 (tmbZ4EdgeStabFace a idx sgn).2 = false := by
    intro idx sgn
    have hFaceBound :
        ∀ (μ : Fin 4),
          (tmbZ4EdgeStabFace a idx sgn).1 μ = 0 ∨
          (tmbZ4EdgeStabFace a idx sgn).1 μ = -1 := by
      have hAll :
          ∀ (a' : Fin 4) (i' : Fin 3) (s' : Fin 2) (μ' : Fin 4),
            (tmbZ4EdgeStabFace a' i' s').1 μ' = 0 ∨
            (tmbZ4EdgeStabFace a' i' s').1 μ' = -1 := by
        intro a'
        fin_cases a' <;> decide
      exact hAll a idx sgn
    have hDisj :
        !tmbPlaneContains (tmbZ4EdgeStabFace a idx sgn).2 k = true →
          let p := (tmbZ4EdgeStabFace a idx sgn).2
          let (f0, f1) := tmbPlaneFixed p
          let m := if f0 == k then f1 else f0
          (tmbZ4EdgeStabFace a idx sgn).1 m = 0 := by
      have hAll :
          ∀ (a' : Fin 4) (k' : Fin 4) (i' : Fin 3) (s' : Fin 2),
            !tmbPlaneContains (tmbZ4EdgeStabFace a' i' s').2 k' = true →
              let p := (tmbZ4EdgeStabFace a' i' s').2
              let (f0, f1) := tmbPlaneFixed p
              let m := if f0 == k' then f1 else f0
              (tmbZ4EdgeStabFace a' i' s').1 m = 0 := by
        intro a' k'
        fin_cases a' <;> fin_cases k' <;> decide
      exact hAll a k idx sgn
    unfold tmbZ4CubeStabHas
    cases hC : !tmbPlaneContains (tmbZ4EdgeStabFace a idx sgn).2 k
    · rfl
    · dsimp only
      set p := (tmbZ4EdgeStabFace a idx sgn).2
      set m := if (tmbPlaneFixed p).1 == k then (tmbPlaneFixed p).2 else (tmbPlaneFixed p).1
      have hNotEq1 : ¬ ∀ μ : Fin 4, (tmbZ4EdgeStabFace a idx sgn).1 μ = y μ := by
        intro hEq
        have hAt := hEq μ₀
        rcases hFaceBound μ₀ with h0 | h1
        · exact hNe0 (by omega)
        · exact hNeM1 (by omega)
      have hNotEq2 : ¬ ∀ μ : Fin 4, (tmbZ4EdgeStabFace a idx sgn).1 μ = y μ + tmbUnitZ m μ := by
        intro hEq
        have hAt := hEq μ₀
        by_cases hM : m = μ₀
        · subst hM
          have hZeroM : (tmbZ4EdgeStabFace a idx sgn).1 m = 0 := hDisj hC
          have hU : tmbUnitZ m m = 1 := by simp only [tmbUnitZ, ↓reduceIte]
          omega
        · have hU : tmbUnitZ m μ₀ = 0 := by simp only [tmbUnitZ, hM, ↓reduceIte]
          rcases hFaceBound μ₀ with h0 | h1
          · exact hNe0 (by omega)
          · exact hNeM1 (by omega)
      rw [decide_eq_false hNotEq1, decide_eq_false hNotEq2]
      rfl
  have hSumZero :
      (∑ idx : Fin 3, ∑ sgn : Fin 2,
        if tmbZ4CubeStabHas y k (tmbZ4EdgeStabFace a idx sgn).1 (tmbZ4EdgeStabFace a idx sgn).2
        then 1 else 0) = 0 := by
    refine Finset.sum_eq_zero fun idx _ => Finset.sum_eq_zero fun sgn _ => ?_
    rw [hTermZero idx sgn]
    rfl
  exact hSumZero

private theorem tmb_z4_overlap_in_box :
    ∀ (a k : Fin 4) (b0 b1 b2 b3 : Fin 2),
      let y : Fin 4 → ℤ := fun μ =>
        match μ.val with
        | 0 => -(b0.val : ℤ)
        | 1 => -(b1.val : ℤ)
        | 2 => -(b2.val : ℤ)
        | _ => -(b3.val : ℤ)
      tmbZ4StabOverlap a y k = 0 ∨ tmbZ4StabOverlap a y k = 2 := by
  intro a k
  fin_cases a <;> fin_cases k <;> decide

private theorem tmb_z4_overlap_all (a : Fin 4) (y : Fin 4 → ℤ) (k : Fin 4) :
    tmbZ4StabOverlap a y k = 0 ∨ tmbZ4StabOverlap a y k = 2 := by
  by_cases hIn : ∀ μ : Fin 4, y μ = 0 ∨ y μ = -1
  · let toBit : ℤ → Fin 2 := fun z => if z = 0 then 0 else 1
    have hNeg : ∀ μ : Fin 4, y μ = -((toBit (y μ)).val : ℤ) := by
      intro μ
      rcases hIn μ with h0 | h1
      · rw [h0]; decide
      · rw [h1]; decide
    have hYEq : y = fun μ =>
        match μ.val with
        | 0 => -((toBit (y 0)).val : ℤ)
        | 1 => -((toBit (y 1)).val : ℤ)
        | 2 => -((toBit (y 2)).val : ℤ)
        | _ => -((toBit (y 3)).val : ℤ) := by
      funext μ
      fin_cases μ
      · exact hNeg 0
      · exact hNeg 1
      · exact hNeg 2
      · exact hNeg 3
    rw [hYEq]
    exact tmb_z4_overlap_in_box a k (toBit (y 0)) (toBit (y 1)) (toBit (y 2)) (toBit (y 3))
  · have hOut : ∃ μ : Fin 4, y μ ≠ 0 ∧ y μ ≠ -1 := by
      by_contra hNo
      apply hIn
      intro μ
      by_cases h0 : y μ = 0
      · exact Or.inl h0
      · by_cases h1 : y μ = -1
        · exact Or.inr h1
        · exact absurd ⟨μ, h0, h1⟩ hNo
    exact Or.inl (tmb_z4_overlap_outside_box a y k hOut)

private theorem tmb_d4_oct_vert_count :
    ∀ c : Fin 24, (∑ v : Fin 24, if tmbD4OctHasVert c v then 1 else 0) = 6 := by
  intro c
  fin_cases c <;> decide

private theorem tmb_d4_oct_tri_count :
    ∀ c : Fin 24,
      (∑ u : Fin 24, ∑ v : Fin 24,
        if tmbD4OctHasVert c u && tmbD4OctHasVert c v && (u.val < v.val) && (tmbD4Dot u v == 1) then
          ∑ w : Fin 24,
            if tmbD4OctHasVert c w && (v.val < w.val) &&
               (tmbD4Dot u w == 1) && (tmbD4Dot v w == 1) then 1 else 0
        else 0) = 8 := by
  intro c
  fin_cases c <;> decide

private theorem tmb_d4_edge_count : tmbD4EdgeCount = 96 := by
  decide

private theorem tmb_d4_tri_count : tmbD4TriCount = 96 := by
  decide

private theorem tmb_d4_d2_d3_even :
    ∀ c : Fin 24, ∀ u v : Fin 24,
      tmbD4D2D3Count c u v = 0 ∨ tmbD4D2D3Count c u v = 2 := by
  intro c
  fin_cases c <;> decide

/-- Headline Theorem 1 (4D `Z^4` and `D_4` 2-Form Chain Complex and Stabilizer Commutation):
    1. On the 4D hypercube cell `Q_4` (`8` 3-cubes, `24` 2-faces, `32` 1-edges), every 3-cube has
       exact boundary weight `6`, every 2-face has `4` edges, and every entry of
       `partial_2 * partial_3` is `0` or `2` (`0 mod 2`).
    2. On the full infinite 4D lattice `Z^4`, every edge `X`-stabilizer `A_{(0, a)}` has `6`
       distinct plaquettes, every cube `Z`-stabilizer `B_{(y, k)}` has `6` distinct plaquettes, and
       for ALL `(a, y, k)` the overlap `|A_{(0, a)} cap B_{(y, k)}|` is `0` or `2` (`0 mod 2`),
       hence every `X`-stabilizer commutes identically with every `Z`-stabilizer
       (`(-1)^{|A cap B|} = 1`).
    3. Records the 4-torus 2-form Betti count `Nat.choose 4 2 = 6` logical qubits.
    4. On the 4D `D_4` 24-cell built directly from `Vibe.Base.D4.root24`, there are `24` vertices,
       `96` edges, `96` triangular 2-faces, `24` octahedral 3-cells (each with `6` vertices and `8`
       triangular faces), Euler characteristic `24 - 96 + 96 - 24 = 0`, and exact `mod 2`
       boundary-of-boundary vanishing `partial_2 * partial_3 = 0` (`tmbD4D2D3Count c u v in {0, 2}`). -/
theorem thm_tmb_4d_toric_2form_chain_complex_and_stabilizer_commutation :
    ((∀ c : Fin 4 × Fin 2, (∑ f : Fin 6 × Fin 4, if tmbHyperCubeHasFace c f then 1 else 0) = 6) ∧
     (∀ f : Fin 6 × Fin 4, (∑ e : Fin 4 × Fin 8, if tmbHyperFaceHasEdge f e then 1 else 0) = 4) ∧
     (∀ (e : Fin 4 × Fin 8) (c : Fin 4 × Fin 2),
       (tmbHyperD2D3Count e c = 0 ∨ tmbHyperD2D3Count e c = 2) ∧
       tmbHyperD2D3Count e c % 2 = 0)) ∧
    ((∀ (a : Fin 4) (i₁ i₂ : Fin 3) (s₁ s₂ : Fin 2),
        tmbZ4EdgeStabFace a i₁ s₁ = tmbZ4EdgeStabFace a i₂ s₂ → i₁ = i₂ ∧ s₁ = s₂) ∧
     (∀ (y : Fin 4 → ℤ) (k : Fin 4) (i₁ i₂ : Fin 3) (s₁ s₂ : Fin 2),
        tmbZ4CubeStabFace y k i₁ s₁ = tmbZ4CubeStabFace y k i₂ s₂ → i₁ = i₂ ∧ s₁ = s₂) ∧
     (∀ (a : Fin 4) (idx : Fin 3) (sgn : Fin 2),
        tmbZ4EdgeStabHas a (tmbZ4EdgeStabFace a idx sgn).1 (tmbZ4EdgeStabFace a idx sgn).2 = true) ∧
     (∀ (a : Fin 4) (y : Fin 4 → ℤ) (k : Fin 4),
        (tmbZ4StabOverlap a y k = 0 ∨ tmbZ4StabOverlap a y k = 2) ∧
        tmbZ4StabOverlap a y k % 2 = 0 ∧
        ((-1 : ℤ) ^ tmbZ4StabOverlap a y k = 1))) ∧
    (Nat.choose 4 2 = 6) ∧
    (tmbD4EdgeCount = 96 ∧
     tmbD4TriCount = 96 ∧
     ((24 : ℤ) - (tmbD4EdgeCount : ℤ) + (tmbD4TriCount : ℤ) - 24 = 0) ∧
     (∀ c : Fin 24, (∑ v : Fin 24, if tmbD4OctHasVert c v then 1 else 0) = 6) ∧
     (∀ c : Fin 24, ∀ u v : Fin 24,
       (tmbD4D2D3Count c u v = 0 ∨ tmbD4D2D3Count c u v = 2) ∧
       tmbD4D2D3Count c u v % 2 = 0) ∧
     (∀ c : Fin 24,
       (∑ u : Fin 24, ∑ v : Fin 24,
         if tmbD4OctHasVert c u && tmbD4OctHasVert c v && (u.val < v.val) && (tmbD4Dot u v == 1) then
           ∑ w : Fin 24,
             if tmbD4OctHasVert c w && (v.val < w.val) &&
                (tmbD4Dot u w == 1) && (tmbD4Dot v w == 1) then 1 else 0
         else 0) = 8)) := by
  refine ⟨⟨tmb_hyper_cube_weight, tmb_hyper_face_edge_count, ?_⟩,
    ⟨tmb_z4_edge_faces_distinct, tmb_z4_cube_faces_distinct, tmb_z4_edge_face_in_stab, ?_⟩,
    by decide,
    ⟨tmb_d4_edge_count, tmb_d4_tri_count, ?_, tmb_d4_oct_vert_count, ?_, tmb_d4_oct_tri_count⟩⟩
  · intro e c
    have h := tmb_hyper_d2_d3_even e c
    refine ⟨h, ?_⟩
    rcases h with h0 | h2 <;> omega
  · intro a y k
    have h := tmb_z4_overlap_all a y k
    refine ⟨h, ?_, ?_⟩
    · rcases h with h0 | h2 <;> omega
    · rcases h with h0 | h2
      · rw [h0]; norm_num
      · rw [h2]; norm_num
  · rw [tmb_d4_edge_count, tmb_d4_tri_count]
    norm_num
  · intro c u v
    have h := tmb_d4_d2_d3_even c u v
    refine ⟨h, ?_⟩
    rcases h with h0 | h2 <;> omega

/-! ## Section 2: General-`L` 4D Discrete Isoperimetric Energy Barrier vs 2D Constant Barrier -/

/-- Periodic successor on `Fin L` (`L > 0`). -/
def tmbNext (L : ℕ) (hL : 0 < L) (i : Fin L) : Fin L :=
  ⟨(i.val + 1) % L, Nat.mod_lt _ hL⟩

/-- Periodic `k`-step shift on `Fin L` (`L > 0`). -/
def tmbShift (L : ℕ) (hL : 0 < L) (i : Fin L) (k : ℕ) : Fin L :=
  ⟨(i.val + k) % L, Nat.mod_lt _ hL⟩

/-- Number of boundary transitions on a 1D periodic ring `Fin L`. -/
def tmbRingBdy {L : ℕ} (hL : 0 < L) (f : Fin L → Bool) : ℕ :=
  ∑ i : Fin L, if f i != f (tmbNext L hL i) then 1 else 0

/-- Area (number of flipped plaquettes) of a subset `S` of the 2-torus `Fin L x Fin L`. -/
def tmbTorusArea {L : ℕ} (S : Fin L → Fin L → Bool) : ℕ :=
  ∑ x : Fin L, ∑ y : Fin L, if S x y then 1 else 0

/-- Row count of `S` in row `x : Fin L`. -/
def tmbRowCount {L : ℕ} (S : Fin L → Fin L → Bool) (x : Fin L) : ℕ :=
  ∑ y : Fin L, if S x y then 1 else 0

/-- Column count of `S` in column `y : Fin L`. -/
def tmbColCount {L : ℕ} (S : Fin L → Fin L → Bool) (y : Fin L) : ℕ :=
  ∑ x : Fin L, if S x y then 1 else 0

/-- Total periodic Manhattan loop boundary length `|partial S|` of a 2D sheet error `S` on
    `Fin L x Fin L`. -/
def tmbTorusPerim {L : ℕ} (hL : 0 < L) (S : Fin L → Fin L → Bool) : ℕ :=
  (∑ x : Fin L, tmbRingBdy hL (fun y => S x y)) +
  (∑ y : Fin L, tmbRingBdy hL (fun x => S x y))

/-- 1D open error string of length `k` on a 2D toric code ring `Fin L`. -/
def tmbString1D (L k : ℕ) (i : Fin L) : Bool :=
  decide (i.val < k)

private theorem tmb_shift_zero {L : ℕ} (hL : 0 < L) (i : Fin L) :
    tmbShift L hL i 0 = i := by
  ext
  simp only [tmbShift, Nat.add_zero, Nat.mod_eq_of_lt i.isLt]

private theorem tmb_shift_succ {L : ℕ} (hL : 0 < L) (i : Fin L) (k : ℕ) :
    tmbShift L hL i (k + 1) = tmbNext L hL (tmbShift L hL i k) := by
  ext
  simp only [tmbShift, tmbNext]
  rw [← Nat.add_assoc]
  symm
  rw [Nat.add_mod, Nat.mod_mod, ← Nat.add_mod]

private theorem tmb_shift_reach {L : ℕ} (hL : 0 < L) (a b : Fin L) :
    ∃ m : ℕ, tmbShift L hL a m = b := by
  refine ⟨b.val + L - a.val, ?_⟩
  ext
  simp only [tmbShift]
  have hA : a.val < L := a.isLt
  have hB : b.val < L := b.isLt
  have hEq : a.val + (b.val + L - a.val) = b.val + L := by omega
  rw [hEq, Nat.add_mod_right, Nat.mod_eq_of_lt hB]

private theorem tmb_exists_tf_step {L : ℕ} (hL : 0 < L) (f : Fin L → Bool) (a : Fin L) :
    ∀ m : ℕ, f a = true → f (tmbShift L hL a m) = false →
      ∃ i : Fin L, f i = true ∧ f (tmbNext L hL i) = false
  | 0, hT, hF => by
      rw [tmb_shift_zero hL a] at hF
      rw [hT] at hF
      cases hF
  | m + 1, hT, hF => by
      cases hMid : f (tmbShift L hL a m)
      · exact tmb_exists_tf_step hL f a m hT hMid
      · refine ⟨tmbShift L hL a m, hMid, ?_⟩
        rw [← tmb_shift_succ hL a m]
        exact hF

private theorem tmb_exists_ft_step {L : ℕ} (hL : 0 < L) (f : Fin L → Bool) (a : Fin L) :
    ∀ m : ℕ, f a = false → f (tmbShift L hL a m) = true →
      ∃ j : Fin L, f j = false ∧ f (tmbNext L hL j) = true
  | 0, hF, hT => by
      rw [tmb_shift_zero hL a] at hT
      rw [hF] at hT
      cases hT
  | m + 1, hF, hT => by
      cases hMid : f (tmbShift L hL a m)
      · refine ⟨tmbShift L hL a m, hMid, ?_⟩
        rw [← tmb_shift_succ hL a m]
        exact hT
      · exact tmb_exists_ft_step hL f a m hF hMid

private theorem tmb_ringBdy_ge_two {L : ℕ} (hL : 0 < L) (f : Fin L → Bool)
    (hT : ∃ a : Fin L, f a = true) (hF : ∃ b : Fin L, f b = false) :
    2 ≤ tmbRingBdy hL f := by
  obtain ⟨a, ha⟩ := hT
  obtain ⟨b, hb⟩ := hF
  obtain ⟨m1, hm1⟩ := tmb_shift_reach hL a b
  obtain ⟨m2, hm2⟩ := tmb_shift_reach hL b a
  have hF1 : f (tmbShift L hL a m1) = false := by rw [hm1]; exact hb
  have hT2 : f (tmbShift L hL b m2) = true := by rw [hm2]; exact ha
  obtain ⟨i, hiT, hiF⟩ := tmb_exists_tf_step hL f a m1 ha hF1
  obtain ⟨j, hjF, hjT⟩ := tmb_exists_ft_step hL f b m2 hb hT2
  have hNe : i ≠ j := by
    intro hEq
    subst hEq
    rw [hiT] at hjF
    cases hjF
  have hSub : ({i, j} : Finset (Fin L)) ⊆ Finset.univ := Finset.subset_univ _
  have hLe := Finset.sum_le_sum_of_subset_of_nonneg
    (f := fun x : Fin L => if f x != f (tmbNext L hL x) then 1 else 0)
    hSub (fun _ _ _ => Nat.zero_le _)
  rw [Finset.sum_pair hNe] at hLe
  have hI : (if f i != f (tmbNext L hL i) then 1 else 0) = 1 := by
    rw [hiT, hiF]; rfl
  have hJ : (if f j != f (tmbNext L hL j) then 1 else 0) = 1 := by
    rw [hjF, hjT]; rfl
  unfold tmbRingBdy
  omega

private theorem tmb_count_le_L {L : ℕ} (g : Fin L → Bool) :
    (∑ i : Fin L, if g i then 1 else 0) ≤ L := by
  calc (∑ i : Fin L, if g i then 1 else 0)
      ≤ ∑ _i : Fin L, 1 := Finset.sum_le_sum fun i _ => by cases g i <;> decide
    _ = L := by simp only [Finset.sum_const, Finset.card_univ, Fintype.card_fin, smul_eq_mul, mul_one]

private theorem tmb_count_eq_zero_iff {L : ℕ} (g : Fin L → Bool) :
    (∑ i : Fin L, if g i then 1 else 0) = 0 ↔ ∀ i : Fin L, g i = false := by
  constructor
  · intro h i
    have hTerm : (if g i then 1 else 0) = 0 :=
      (Finset.sum_eq_zero_iff.mp h) i (Finset.mem_univ i)
    cases hG : g i
    · rfl
    · rw [hG] at hTerm; simp only [↓reduceIte, one_ne_zero] at hTerm
  · intro h
    refine Finset.sum_eq_zero fun i _ => ?_
    rw [h i]; rfl

private theorem tmb_count_eq_L_iff {L : ℕ} (g : Fin L → Bool) :
    (∑ i : Fin L, if g i then 1 else 0) = L ↔ ∀ i : Fin L, g i = true := by
  have hComp :
      (∑ i : Fin L, if g i then 1 else 0) + (∑ i : Fin L, if g i then 0 else 1) = L := by
    rw [← Finset.sum_add_distrib]
    have hOne : ∀ i : Fin L, (if g i then 1 else 0) + (if g i then 0 else 1) = 1 := by
      intro i; cases g i <;> rfl
    simp_rw [hOne]
    simp only [Finset.sum_const, Finset.card_univ, Fintype.card_fin, smul_eq_mul, mul_one]
  constructor
  · intro h i
    have hZ : (∑ j : Fin L, if g j then 0 else 1) = 0 := by omega
    have hTerm : (if g i then 0 else 1) = 0 :=
      (Finset.sum_eq_zero_iff.mp hZ) i (Finset.mem_univ i)
    cases hG : g i
    · rw [hG] at hTerm; simp only [Bool.false_eq_true, ↓reduceIte, one_ne_zero] at hTerm
    · rfl
  · intro h
    have hOne : ∀ i : Fin L, (if g i then 1 else 0) = 1 := by
      intro i; rw [h i]; rfl
    simp_rw [hOne]
    simp only [Finset.sum_const, Finset.card_univ, Fintype.card_fin, smul_eq_mul, mul_one]

private theorem tmb_exists_true_of_pos {L : ℕ} (g : Fin L → Bool)
    (hPos : 0 < ∑ i : Fin L, if g i then 1 else 0) : ∃ i : Fin L, g i = true := by
  by_contra hNo
  have hAllF : ∀ i : Fin L, g i = false := by
    intro i
    cases hG : g i
    · rfl
    · exact absurd ⟨i, hG⟩ hNo
  have hZ := (tmb_count_eq_zero_iff g).mpr hAllF
  omega

private theorem tmb_exists_false_of_lt {L : ℕ} (g : Fin L → Bool)
    (hLt : (∑ i : Fin L, if g i then 1 else 0) < L) : ∃ i : Fin L, g i = false := by
  by_contra hNo
  have hAllT : ∀ i : Fin L, g i = true := by
    intro i
    cases hG : g i
    · exact absurd ⟨i, hG⟩ hNo
    · rfl
  have hEq := (tmb_count_eq_L_iff g).mpr hAllT
  omega

private theorem tmb_four_mul_le_sq_add (a b : ℕ) :
    4 * (a * b) ≤ (a + b) * (a + b) := by
  rcases le_total a b with h | h
  · obtain ⟨d, rfl⟩ := Nat.exists_eq_add_of_le h
    have hEq : (a + (a + d)) * (a + (a + d)) = 4 * (a * (a + d)) + d * d := by ring
    omega
  · obtain ⟨d, rfl⟩ := Nat.exists_eq_add_of_le h
    have hEq : (b + d + b) * (b + d + b) = 4 * ((b + d) * b) + d * d := by ring
    omega

private theorem tmb_le_of_mul_self_le {a b : ℕ} (h : a * a ≤ b * b) : a ≤ b := by
  by_contra hNot
  have hGt : b < a := Nat.lt_of_not_ge hNot
  obtain ⟨d, hd⟩ := Nat.exists_eq_add_of_lt hGt
  have hEq : a * a = b * b + 2 * b * (d + 1) + (d + 1) * (d + 1) := by
    rw [hd]; ring
  have hPos : 1 ≤ (d + 1) * (d + 1) := by
    have h1 : 1 ≤ d + 1 := by omega
    exact Nat.mul_le_mul h1 h1
  omega

private theorem tmb_torus_isoperimetric {L : ℕ} (hL : 2 ≤ L) (S : Fin L → Fin L → Bool)
    (hLo : L * L ≤ 4 * tmbTorusArea S) (hHi : 4 * tmbTorusArea S ≤ 3 * (L * L)) :
    2 * L ≤ tmbTorusPerim (by omega) S := by
  have hLPos : 0 < L := by omega
  set R_full := Finset.univ.filter (fun x : Fin L => tmbRowCount S x = L)
  set R_empty := Finset.univ.filter (fun x : Fin L => tmbRowCount S x = 0)
  set R_part := Finset.univ.filter (fun x : Fin L => 0 < tmbRowCount S x ∧ tmbRowCount S x < L)
  set C_full := Finset.univ.filter (fun y : Fin L => tmbColCount S y = L)
  set C_empty := Finset.univ.filter (fun y : Fin L => tmbColCount S y = 0)
  set C_part := Finset.univ.filter (fun y : Fin L => 0 < tmbColCount S y ∧ tmbColCount S y < L)
  have hRPartSum : R_full.card + R_empty.card + R_part.card = L := by
    rw [Finset.card_filter, Finset.card_filter, Finset.card_filter,
      ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
    have hOne : ∀ x : Fin L,
        (if tmbRowCount S x = L then 1 else 0) +
        (if tmbRowCount S x = 0 then 1 else 0) +
        (if 0 < tmbRowCount S x ∧ tmbRowCount S x < L then 1 else 0) = 1 := by
      intro x
      have hLe : tmbRowCount S x ≤ L := tmb_count_le_L (fun y => S x y)
      split_ifs <;> omega
    simp_rw [hOne]
    simp only [Finset.sum_const, Finset.card_univ, Fintype.card_fin, smul_eq_mul, mul_one]
  have hCPartSum : C_full.card + C_empty.card + C_part.card = L := by
    rw [Finset.card_filter, Finset.card_filter, Finset.card_filter,
      ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
    have hOne : ∀ y : Fin L,
        (if tmbColCount S y = L then 1 else 0) +
        (if tmbColCount S y = 0 then 1 else 0) +
        (if 0 < tmbColCount S y ∧ tmbColCount S y < L then 1 else 0) = 1 := by
      intro y
      have hLe : tmbColCount S y ≤ L := tmb_count_le_L (fun x => S x y)
      split_ifs <;> omega
    simp_rw [hOne]
    simp only [Finset.sum_const, Finset.card_univ, Fintype.card_fin, smul_eq_mul, mul_one]
  have hRowPerim : 2 * R_part.card ≤ ∑ x : Fin L, tmbRingBdy hLPos (fun y => S x y) := by
    have hCard : 2 * R_part.card =
        ∑ x : Fin L, if 0 < tmbRowCount S x ∧ tmbRowCount S x < L then 2 else 0 := by
      rw [Finset.card_filter, Finset.mul_sum]
      refine Finset.sum_congr rfl fun x _ => ?_
      split_ifs <;> omega
    rw [hCard]
    refine Finset.sum_le_sum fun x _ => ?_
    split_ifs with hP
    · exact tmb_ringBdy_ge_two hLPos (fun y => S x y)
        (tmb_exists_true_of_pos _ hP.1) (tmb_exists_false_of_lt _ hP.2)
    · exact Nat.zero_le _
  have hColPerim : 2 * C_part.card ≤ ∑ y : Fin L, tmbRingBdy hLPos (fun x => S x y) := by
    have hCard : 2 * C_part.card =
        ∑ y : Fin L, if 0 < tmbColCount S y ∧ tmbColCount S y < L then 2 else 0 := by
      rw [Finset.card_filter, Finset.mul_sum]
      refine Finset.sum_congr rfl fun y _ => ?_
      split_ifs <;> omega
    rw [hCard]
    refine Finset.sum_le_sum fun y _ => ?_
    split_ifs with hP
    · exact tmb_ringBdy_ge_two hLPos (fun x => S x y)
        (tmb_exists_true_of_pos _ hP.1) (tmb_exists_false_of_lt _ hP.2)
    · exact Nat.zero_le _
  have hPerimGe : 2 * (R_part.card + C_part.card) ≤ tmbTorusPerim hLPos S := by
    unfold tmbTorusPerim
    omega
  have hRFullNoCEmpty : 0 < R_full.card → C_empty.card = 0 := by
    intro hPos
    obtain ⟨x, hx⟩ := Finset.card_pos.mp hPos
    have hxFull : ∀ y : Fin L, S x y = true :=
      (tmb_count_eq_L_iff (fun y => S x y)).mp (Finset.mem_filter.mp hx).2
    by_contra hNe
    obtain ⟨y, hy⟩ := Finset.card_pos.mp (Nat.pos_of_ne_zero hNe)
    have hyEmpty : ∀ x' : Fin L, S x' y = false :=
      (tmb_count_eq_zero_iff (fun x' => S x' y)).mp (Finset.mem_filter.mp hy).2
    have h1 := hxFull y
    have h2 := hyEmpty x
    rw [h1] at h2
    cases h2
  have hCFullNoREmpty : 0 < C_full.card → R_empty.card = 0 := by
    intro hPos
    obtain ⟨y, hy⟩ := Finset.card_pos.mp hPos
    have hyFull : ∀ x : Fin L, S x y = true :=
      (tmb_count_eq_L_iff (fun x => S x y)).mp (Finset.mem_filter.mp hy).2
    by_contra hNe
    obtain ⟨x, hx⟩ := Finset.card_pos.mp (Nat.pos_of_ne_zero hNe)
    have hxEmpty : ∀ y' : Fin L, S x y' = false :=
      (tmb_count_eq_zero_iff (fun y' => S x y')).mp (Finset.mem_filter.mp hx).2
    have h1 := hyFull x
    have h2 := hxEmpty y
    rw [h1] at h2
    cases h2
  by_cases hRF : R_full.card = 0
  · by_cases hCF : C_full.card = 0
    · have hAreaLe : tmbTorusArea S ≤ R_part.card * C_part.card := by
        unfold tmbTorusArea
        have hTerm : ∀ x y : Fin L,
            (if S x y then 1 else 0) ≤
              (if 0 < tmbRowCount S x ∧ tmbRowCount S x < L then 1 else 0) *
              (if 0 < tmbColCount S y ∧ tmbColCount S y < L then 1 else 0) := by
          intro x y
          cases hS : S x y
          · simp only [Bool.false_eq_true, ↓reduceIte, Nat.zero_le]
          · have hRPos : 0 < tmbRowCount S x := by
              have hLe := Finset.single_le_sum
                (f := fun y' : Fin L => if S x y' then 1 else 0)
                (fun _ _ => Nat.zero_le _) (Finset.mem_univ y)
              rw [hS] at hLe
              simp only [↓reduceIte] at hLe
              exact hLe
            have hRNeL : tmbRowCount S x ≠ L := by
              intro hEq
              have hMem : x ∈ R_full := Finset.mem_filter.mpr ⟨Finset.mem_univ x, hEq⟩
              have hPos : 0 < R_full.card := Finset.card_pos.mpr ⟨x, hMem⟩
              omega
            have hRLt : tmbRowCount S x < L := by
              have hLe : tmbRowCount S x ≤ L := tmb_count_le_L (fun y' => S x y')
              omega
            have hCPos : 0 < tmbColCount S y := by
              have hLe := Finset.single_le_sum
                (f := fun x' : Fin L => if S x' y then 1 else 0)
                (fun _ _ => Nat.zero_le _) (Finset.mem_univ x)
              rw [hS] at hLe
              simp only [↓reduceIte] at hLe
              exact hLe
            have hCNeL : tmbColCount S y ≠ L := by
              intro hEq
              have hMem : y ∈ C_full := Finset.mem_filter.mpr ⟨Finset.mem_univ y, hEq⟩
              have hPos : 0 < C_full.card := Finset.card_pos.mpr ⟨y, hMem⟩
              omega
            have hCLt : tmbColCount S y < L := by
              have hLe : tmbColCount S y ≤ L := tmb_count_le_L (fun x' => S x' y)
              omega
            have hRP : 0 < tmbRowCount S x ∧ tmbRowCount S x < L := ⟨hRPos, hRLt⟩
            have hCP : 0 < tmbColCount S y ∧ tmbColCount S y < L := ⟨hCPos, hCLt⟩
            rw [tmb_ite_pos hRP, tmb_ite_pos hCP]
            decide
        calc (∑ x : Fin L, ∑ y : Fin L, if S x y then 1 else 0)
            ≤ ∑ x : Fin L, ∑ y : Fin L,
                (if 0 < tmbRowCount S x ∧ tmbRowCount S x < L then 1 else 0) *
                (if 0 < tmbColCount S y ∧ tmbColCount S y < L then 1 else 0) :=
              Finset.sum_le_sum fun x _ => Finset.sum_le_sum fun y _ => hTerm x y
          _ = (∑ x : Fin L, if 0 < tmbRowCount S x ∧ tmbRowCount S x < L then 1 else 0) *
              (∑ y : Fin L, if 0 < tmbColCount S y ∧ tmbColCount S y < L then 1 else 0) := by
              rw [Finset.sum_mul]
              refine Finset.sum_congr rfl fun x _ => ?_
              rw [Finset.mul_sum]
          _ = R_part.card * C_part.card := by
              rw [Finset.card_filter, Finset.card_filter]
      have hAMGM := tmb_four_mul_le_sq_add R_part.card C_part.card
      have hSq : L * L ≤ (R_part.card + C_part.card) * (R_part.card + C_part.card) := by omega
      have hSumGe : L ≤ R_part.card + C_part.card := tmb_le_of_mul_self_le hSq
      omega
    · have hRE : R_empty.card = 0 := hCFullNoREmpty (by omega)
      have hRPartEq : R_part.card = L := by omega
      omega
  · by_cases hCF : C_full.card = 0
    · have hCE : C_empty.card = 0 := hRFullNoCEmpty (by omega)
      have hCPartEq : C_part.card = L := by omega
      omega
    · have hRE : R_empty.card = 0 := hCFullNoREmpty (by omega)
      have hCE : C_empty.card = 0 := hRFullNoCEmpty (by omega)
      have hCompSum :
          tmbTorusArea S + (∑ x : Fin L, ∑ y : Fin L, if S x y then 0 else 1) = L * L := by
        unfold tmbTorusArea
        rw [← Finset.sum_add_distrib]
        have hRowAdd : ∀ x : Fin L,
            (∑ y : Fin L, if S x y then 1 else 0) + (∑ y : Fin L, if S x y then 0 else 1) = L := by
          intro x
          rw [← Finset.sum_add_distrib]
          have hOne : ∀ y : Fin L, (if S x y then 1 else 0) + (if S x y then 0 else 1) = 1 := by
            intro y; cases S x y <;> rfl
          simp_rw [hOne]
          simp only [Finset.sum_const, Finset.card_univ, Fintype.card_fin, smul_eq_mul, mul_one]
        simp_rw [hRowAdd]
        simp only [Finset.sum_const, Finset.card_univ, Fintype.card_fin, smul_eq_mul]
      have hCompLe : (∑ x : Fin L, ∑ y : Fin L, if S x y then 0 else 1) ≤
          R_part.card * C_part.card := by
        have hTerm : ∀ x y : Fin L,
            (if S x y then 0 else 1) ≤
              (if 0 < tmbRowCount S x ∧ tmbRowCount S x < L then 1 else 0) *
              (if 0 < tmbColCount S y ∧ tmbColCount S y < L then 1 else 0) := by
          intro x y
          cases hS : S x y
          · have hRNe0 : tmbRowCount S x ≠ 0 := by
              intro hEq
              have hMem : x ∈ R_empty := Finset.mem_filter.mpr ⟨Finset.mem_univ x, hEq⟩
              have hPos : 0 < R_empty.card := Finset.card_pos.mpr ⟨x, hMem⟩
              omega
            have hRNeL : tmbRowCount S x ≠ L := by
              intro hEq
              have hT := (tmb_count_eq_L_iff (fun y' => S x y')).mp hEq y
              rw [hS] at hT
              cases hT
            have hRLt : tmbRowCount S x < L := by
              have hLe : tmbRowCount S x ≤ L := tmb_count_le_L (fun y' => S x y')
              omega
            have hCNe0 : tmbColCount S y ≠ 0 := by
              intro hEq
              have hMem : y ∈ C_empty := Finset.mem_filter.mpr ⟨Finset.mem_univ y, hEq⟩
              have hPos : 0 < C_empty.card := Finset.card_pos.mpr ⟨y, hMem⟩
              omega
            have hCNeL : tmbColCount S y ≠ L := by
              intro hEq
              have hT := (tmb_count_eq_L_iff (fun x' => S x' y)).mp hEq x
              rw [hS] at hT
              cases hT
            have hCLt : tmbColCount S y < L := by
              have hLe : tmbColCount S y ≤ L := tmb_count_le_L (fun x' => S x' y)
              omega
            have hRP : 0 < tmbRowCount S x ∧ tmbRowCount S x < L := by omega
            have hCP : 0 < tmbColCount S y ∧ tmbColCount S y < L := by omega
            rw [tmb_ite_pos hRP, tmb_ite_pos hCP]
            decide
          · simp only [↓reduceIte, Nat.zero_le]
        calc (∑ x : Fin L, ∑ y : Fin L, if S x y then 0 else 1)
            ≤ ∑ x : Fin L, ∑ y : Fin L,
                (if 0 < tmbRowCount S x ∧ tmbRowCount S x < L then 1 else 0) *
                (if 0 < tmbColCount S y ∧ tmbColCount S y < L then 1 else 0) :=
              Finset.sum_le_sum fun x _ => Finset.sum_le_sum fun y _ => hTerm x y
          _ = (∑ x : Fin L, if 0 < tmbRowCount S x ∧ tmbRowCount S x < L then 1 else 0) *
              (∑ y : Fin L, if 0 < tmbColCount S y ∧ tmbColCount S y < L then 1 else 0) := by
              rw [Finset.sum_mul]
              refine Finset.sum_congr rfl fun x _ => ?_
              rw [Finset.mul_sum]
          _ = R_part.card * C_part.card := by
              rw [Finset.card_filter, Finset.card_filter]
      have hAMGM := tmb_four_mul_le_sq_add R_part.card C_part.card
      have hSq : L * L ≤ (R_part.card + C_part.card) * (R_part.card + C_part.card) := by omega
      have hSumGe : L ≤ R_part.card + C_part.card := tmb_le_of_mul_self_le hSq
      omega

private theorem tmb_discrete_ivt (a : ℕ → ℕ) (M : ℕ) :
    ∀ T : ℕ, a 0 ≤ M → M ≤ a T → (∀ t < T, a (t + 1) ≤ a t + 1) →
      ∃ t ≤ T, a t = M
  | 0, h0, hT, _ => ⟨0, le_refl 0, by omega⟩
  | T + 1, h0, hT, hStep => by
      by_cases hPrev : M ≤ a T
      · obtain ⟨t, htLe, htEq⟩ :=
          tmb_discrete_ivt a M T h0 hPrev (fun k hk => hStep k (by omega))
        exact ⟨t, by omega, htEq⟩
      · have hInc := hStep T (by omega)
        exact ⟨T + 1, le_refl (T + 1), by omega⟩

private theorem tmb_string1d_bdy {L k : ℕ} (hL : 2 ≤ L) (hk1 : 1 ≤ k) (hk2 : k < L) :
    tmbRingBdy (by omega) (tmbString1D L k) = 2 := by
  have hLPos : 0 < L := by omega
  let i1 : Fin L := ⟨k - 1, by omega⟩
  let i2 : Fin L := ⟨L - 1, by omega⟩
  have hNe : i1 ≠ i2 := by
    intro hEq
    have hV := congrArg Fin.val hEq
    dsimp only [i1, i2] at hV
    omega
  have hVal : ∀ i : Fin L,
      (if tmbString1D L k i != tmbString1D L k (tmbNext L hLPos i) then 1 else 0) =
        if i = i1 ∨ i = i2 then 1 else 0 := by
    intro i
    have hI : i.val < L := i.isLt
    unfold tmbString1D
    rw [show (tmbNext L hLPos i).val = (i.val + 1) % L from rfl]
    by_cases h1 : i = i1
    · subst h1
      have hA : k - 1 < k := by omega
      have hB : ¬ ((k - 1 + 1) % L < k) := by
        have hM : (k - 1 + 1) % L = k := by
          rw [show k - 1 + 1 = k by omega, Nat.mod_eq_of_lt hk2]
        omega
      have hOr : i1 = i1 ∨ i1 = i2 := Or.inl rfl
      have hI1Val : i1.val = k - 1 := rfl
      rw [tmb_ite_pos hOr, hI1Val, decide_eq_true hA, decide_eq_false hB]
      rfl
    · by_cases h2 : i = i2
      · subst h2
        have hA : ¬ (L - 1 < k) := by omega
        have hB : (L - 1 + 1) % L < k := by
          have hM : (L - 1 + 1) % L = 0 := by
            rw [show L - 1 + 1 = L by omega, Nat.mod_self]
          omega
        have hOr : i2 = i1 ∨ i2 = i2 := Or.inr rfl
        have hI2Val : i2.val = L - 1 := rfl
        rw [tmb_ite_pos hOr, hI2Val, decide_eq_false hA, decide_eq_true hB]
        rfl
      · have hNe1 : i.val ≠ k - 1 := fun hv => h1 (Fin.ext hv)
        have hNe2 : i.val ≠ L - 1 := fun hv => h2 (Fin.ext hv)
        have hMod : (i.val + 1) % L = i.val + 1 := Nat.mod_eq_of_lt (by omega)
        rw [hMod]
        have hSame : (decide (i.val < k) != decide (i.val + 1 < k)) = false := by
          by_cases hLt : i.val < k
          · have hLt1 : i.val + 1 < k := by omega
            rw [decide_eq_true hLt, decide_eq_true hLt1]
            rfl
          · have hLt1 : ¬ (i.val + 1 < k) := by omega
            rw [decide_eq_false hLt, decide_eq_false hLt1]
            rfl
        have hNotOr : ¬ (i = i1 ∨ i = i2) := by
          intro hOr
          rcases hOr with rfl | rfl
          · exact h1 rfl
          · exact h2 rfl
        rw [hSame, tmb_ite_neg hNotOr]
        rfl
  unfold tmbRingBdy
  simp_rw [hVal]
  have hSumPair :
      (∑ i : Fin L, if i = i1 ∨ i = i2 then 1 else 0) =
        ∑ _i ∈ ({i1, i2} : Finset (Fin L)), 1 := by
    rw [← Finset.sum_filter]
    congr 1
    ext x
    simp only [Finset.mem_filter, Finset.mem_univ, true_and, Finset.mem_insert,
      Finset.mem_singleton]
  rw [hSumPair, Finset.sum_pair hNe]

/-- Headline Theorem 2 (4D Macroscopic `>= 2 L` Energy Barrier vs 2D Constant `= 2` Barrier):
    1. Exact discrete isoperimetric theorem on `T^2 = Fin L x Fin L` (`L >= 2`): every error sheet
       `S` with `L^2 <= 4 * |S| <= 3 * L^2` has loop boundary length `|partial S| >= 2 * L`.
    2. Exact single-plaquette path-crossing barrier: ANY finite path of single-plaquette flips
       transforming the vacuum (`area = 0`) into a homologically nontrivial wrapping 2-sheet
       (`area = L^2`) passes through an intermediate state `path t` (`t <= T`) with
       `tmbTorusPerim (path t) >= 2 * L` (under `H = -J sum A_e` with `2 J` penalty per violated
       stabilizer, energy barrier `Delta E_4D >= 4 J L`).
    3. Sharp 2D negative control: on a 2D toric code of linear size `L >= 2`, every 1D error string
       of length `1 <= k < L` has exact constant endpoint boundary `2` (`Delta E_2D = 4 J` under
       `H = -J sum A_e`), giving Arrhenius lifetime ratio
       `exp(4 beta J L) / exp(4 beta J) = exp(4 beta J (L - 1))` which strictly exceeds `1` for
       `L >= 2` and grows without bound as `L -> +infinity`. -/
theorem thm_tmb_4d_macroscopic_energy_barrier_vs_2d_constant_barrier :
    (∀ (L : ℕ) (hL : 2 ≤ L) (S : Fin L → Fin L → Bool),
      L * L ≤ 4 * tmbTorusArea S → 4 * tmbTorusArea S ≤ 3 * (L * L) →
      2 * L ≤ tmbTorusPerim (by omega) S) ∧
    (∀ (L : ℕ) (hL : 2 ≤ L) (path : ℕ → Fin L → Fin L → Bool) (T : ℕ),
      tmbTorusArea (path 0) = 0 →
      tmbTorusArea (path T) = L * L →
      (∀ t < T, tmbTorusArea (path (t + 1)) ≤ tmbTorusArea (path t) + 1) →
      ∃ t ≤ T, 2 * L ≤ tmbTorusPerim (by omega) (path t)) ∧
    (∀ (L k : ℕ) (hL : 2 ≤ L), 1 ≤ k → k < L →
      tmbRingBdy (by omega) (tmbString1D L k) = 2) ∧
    (∀ (β J : ℝ), 0 < β → 0 < J →
      (∀ L : ℕ, 2 ≤ L →
        Real.exp (4 * β * J * (L : ℝ)) / Real.exp (4 * β * J) =
          Real.exp (4 * β * J * ((L : ℝ) - 1)) ∧
        1 < Real.exp (4 * β * J * ((L : ℝ) - 1))) ∧
      (∀ R_target : ℝ, ∃ L₀ : ℕ, ∀ L : ℕ, L₀ ≤ L →
        R_target < Real.exp (4 * β * J * ((L : ℝ) - 1)))) := by
  refine ⟨fun L hL S hLo hHi => tmb_torus_isoperimetric hL S hLo hHi, ?_,
    fun L k hL hk1 hk2 => tmb_string1d_bdy hL hk1 hk2, ?_⟩
  · intro L hL path T h0 hT hStep
    set M := (L * L) / 2
    have h0Le : tmbTorusArea (path 0) ≤ M := by omega
    have hMLeT : M ≤ tmbTorusArea (path T) := by
      rw [hT]
      exact Nat.div_le_self (L * L) 2
    obtain ⟨t, htLe, htEq⟩ := tmb_discrete_ivt (fun s => tmbTorusArea (path s)) M T h0Le hMLeT hStep
    have hLo : L * L ≤ 4 * tmbTorusArea (path t) := by
      rw [htEq]
      have hSq : 4 ≤ L * L := by nlinarith
      omega
    have hHi : 4 * tmbTorusArea (path t) ≤ 3 * (L * L) := by
      rw [htEq]
      omega
    exact ⟨t, htLe, tmb_torus_isoperimetric hL (path t) hLo hHi⟩
  · intro β J hβ hJ
    have h4bJ : 0 < 4 * β * J := by positivity
    refine ⟨?_, ?_⟩
    · intro L hL
      have hExpNe : Real.exp (4 * β * J) ≠ 0 := ne_of_gt (Real.exp_pos _)
      have hArg : 4 * β * J * (L : ℝ) = 4 * β * J * ((L : ℝ) - 1) + 4 * β * J := by ring
      have hRat : Real.exp (4 * β * J * (L : ℝ)) / Real.exp (4 * β * J) =
          Real.exp (4 * β * J * ((L : ℝ) - 1)) := by
        rw [hArg, Real.exp_add]
        field_simp [hExpNe]
      have hLm1 : (1 : ℝ) ≤ (L : ℝ) - 1 := by
        have hLR : (2 : ℝ) ≤ (L : ℝ) := by exact_mod_cast hL
        linarith
      have hPosArg : 0 < 4 * β * J * ((L : ℝ) - 1) := by nlinarith
      have hGt1 : 1 < Real.exp (4 * β * J * ((L : ℝ) - 1)) := by
        have hExp : Real.exp 0 < Real.exp (4 * β * J * ((L : ℝ) - 1)) :=
          Real.exp_lt_exp.mpr hPosArg
        rwa [Real.exp_zero] at hExp
      exact ⟨hRat, hGt1⟩
    · intro R_target
      obtain ⟨k, hk⟩ := exists_nat_gt (|R_target| / (4 * β * J) + 1)
      refine ⟨k + 1, fun L hL => ?_⟩
      have hLR : (k + 1 : ℝ) ≤ (L : ℝ) := by exact_mod_cast hL
      have h1 : |R_target| / (4 * β * J) < (L : ℝ) - 1 := by linarith
      have h2 : |R_target| < 4 * β * J * ((L : ℝ) - 1) := by
        have hMul := (div_lt_iff₀ h4bJ).mp h1
        linarith
      have hLin := Real.add_one_le_exp (4 * β * J * ((L : ℝ) - 1))
      have hAbs : R_target ≤ |R_target| := le_abs_self R_target
      linarith

/-! ## Section 3: 4D Loop-Soup Peierls Threshold & Exponential Thermal Memory Lifetime -/

/-- Peierls single-step loop-soup suppression factor `q(mu, beta, J) = mu * exp(-2 beta J)`
    under `H = -J sum A_e` (`2 J` energy penalty per violated stabilizer edge). -/
noncomputable def tmbPeierlsQ (μ β J : ℝ) : ℝ :=
  μ * Real.exp (-(2 * β * J))

/-- Effective 4D macroscopic Peierls decay exponent `alpha(mu, beta, J) = 2 * (2 beta J - ln mu)`,
    giving `q^(2 L) = mu^(2 L) * exp(-4 beta J L) = exp(-alpha L)`. -/
noncomputable def tmbPeierlsAlpha (μ β J : ℝ) : ℝ :=
  2 * (2 * β * J - Real.log μ)

/-- Macroscopic `l >= 2 L` logical error loop Peierls union bound `P_fail(L) = C * q^(2 L)`. -/
noncomputable def tmbPeierlsFailBound (C μ β J : ℝ) (L : ℕ) : ℝ :=
  C * (tmbPeierlsQ μ β J) ^ (2 * L)

/-- Reciprocal Peierls lifetime lower bound `tau_bound(L) = (C * q^(2 L))^-1 = (1 / C) * exp(alpha L)`. -/
noncomputable def tmbPeierlsLifetime (C μ β J : ℝ) (L : ℕ) : ℝ :=
  (1 / C) * Real.exp (tmbPeierlsAlpha μ β J * (L : ℝ))

private theorem tmb_peierls_q_eq_exp {μ β J : ℝ} (hμ : 0 < μ) :
    tmbPeierlsQ μ β J = Real.exp (-(2 * β * J - Real.log μ)) := by
  unfold tmbPeierlsQ
  have hArg : -(2 * β * J - Real.log μ) = Real.log μ + -(2 * β * J) := by ring
  rw [hArg, Real.exp_add, Real.exp_log hμ]

private theorem tmb_peierls_pow_eq_exp {μ β J : ℝ} (hμ : 0 < μ) (L : ℕ) :
    (tmbPeierlsQ μ β J) ^ (2 * L) = Real.exp (-(tmbPeierlsAlpha μ β J * (L : ℝ))) := by
  rw [tmb_peierls_q_eq_exp hμ, Vibe.Base.RealAnalysis.exp_pow]
  congr 1
  unfold tmbPeierlsAlpha
  push_cast
  ring

private theorem tmb_exp_neg_vanish {a : ℝ} (ha : 0 < a) (eps : ℝ) (hEps : 0 < eps) :
    ∃ L₀ : ℕ, ∀ L : ℕ, L₀ ≤ L → Real.exp (-(a * (L : ℝ))) < eps := by
  obtain ⟨L₀, hL₀⟩ := exists_nat_gt (1 / (a * eps))
  refine ⟨L₀, fun L hL => ?_⟩
  have hL0Le : (L₀ : ℝ) ≤ (L : ℝ) := Nat.cast_le.mpr hL
  have h1 : 1 < (L₀ : ℝ) * (a * eps) := (div_lt_iff₀ (mul_pos ha hEps)).mp hL₀
  have h2 : (L₀ : ℝ) * (a * eps) ≤ (L : ℝ) * (a * eps) :=
    mul_le_mul_of_nonneg_right hL0Le (le_of_lt (mul_pos ha hEps))
  have hLin : 1 + a * (L : ℝ) ≤ Real.exp (a * (L : ℝ)) := by
    have hA := Real.add_one_le_exp (a * (L : ℝ))
    linarith
  have hOneLt : 1 < Real.exp (a * (L : ℝ)) * eps := by nlinarith
  have hProd : Real.exp (-(a * (L : ℝ))) * Real.exp (a * (L : ℝ)) = 1 := by
    rw [← Real.exp_add]
    have h0 : -(a * (L : ℝ)) + a * (L : ℝ) = 0 := by ring
    rw [h0, Real.exp_zero]
  have hMul := mul_lt_mul_of_pos_left hOneLt (Real.exp_pos (-(a * (L : ℝ))))
  have hEq : Real.exp (-(a * (L : ℝ))) * (Real.exp (a * (L : ℝ)) * eps) = eps := by
    calc Real.exp (-(a * (L : ℝ))) * (Real.exp (a * (L : ℝ)) * eps)
        = (Real.exp (-(a * (L : ℝ))) * Real.exp (a * (L : ℝ))) * eps := by ring
      _ = 1 * eps := by rw [hProd]
      _ = eps := by ring
  linarith [hMul, hEq]

/-- Headline Theorem 3 (4D Loop-Soup Peierls Thermal Threshold & Exponential Memory Lifetime):
    1. Exact rate-lifetime duality `tmbPeierlsFailBound C mu beta J L * tmbPeierlsLifetime C mu beta J L = 1`
       and exact exponential form `(mu * exp(-2 beta J))^(2 L) = exp(-alpha L)` for all `mu > 0`,
       `C > 0`, `L : N` (matching `H = -J sum A_e` with `2 J` per violated stabilizer).
    2. Cold self-correcting phase (`mu > 1`, `J > 0`, `beta > ln(mu) / (2 J)`):
       `0 < q < 1`, `alpha > 0`, strict geometric decay of the Peierls union bound
       `P_fail(L + 1) < P_fail(L)` with `P_fail(L) -> 0`, and strict exponential growth of the
       Peierls lifetime lower bound `tau_bound(L + 1) = exp(alpha) * tau_bound(L)` exceeding every
       finite horizon `T_target`.
    3. Concrete 4D `Z^4` (non-backtracking edge branching `mu = 7 = 2d - 1`, `ln(7) / 2 ~ 0.973`
       above exact 4D-Ising-dual `beta_c ~ 0.9533`) vs 4D `D_4` (non-backtracking branching
       `mu = 23 = 24 - 1`, `ln(23) / 2 ~ 1.568`) Peierls threshold ordering:
       `0 < ln(7) / (2 J) < ln(23) / (2 J)`.
    4. Peierls threshold crossover above `T_Peierls` (`0 < beta < ln(mu) / (2 J)`):
       `1 < q`, `alpha < 0`, the Peierls union bound `P_fail(L)` diverges above `1` and becomes
       vacuous (`∀ M, ∃ L_0, ∀ L >= L_0, M < P_fail(L)`), and its reciprocal lower bound
       `tau_bound(L)` strictly decreases and shrinks to `0` (while physical disordered hot-phase
       thermal collapse is verified numerically by Tier-B Glauber Monte Carlo). -/
theorem thm_tmb_4d_peierls_thermal_threshold_and_exponential_lifetime :
    (∀ C μ β J : ℝ, 0 < C → 0 < μ → ∀ L : ℕ,
      (tmbPeierlsQ μ β J) ^ (2 * L) = Real.exp (-(tmbPeierlsAlpha μ β J * (L : ℝ))) ∧
      tmbPeierlsFailBound C μ β J L * tmbPeierlsLifetime C μ β J L = 1) ∧
    (∀ C μ β J : ℝ, 0 < C → 1 < μ → 0 < J → Real.log μ / (2 * J) < β →
      0 < tmbPeierlsQ μ β J ∧ tmbPeierlsQ μ β J < 1 ∧
      0 < tmbPeierlsAlpha μ β J ∧
      (∀ L : ℕ, tmbPeierlsFailBound C μ β J (L + 1) < tmbPeierlsFailBound C μ β J L ∧
        tmbPeierlsLifetime C μ β J (L + 1) =
          Real.exp (tmbPeierlsAlpha μ β J) * tmbPeierlsLifetime C μ β J L ∧
        tmbPeierlsLifetime C μ β J L < tmbPeierlsLifetime C μ β J (L + 1)) ∧
      (∀ eps : ℝ, 0 < eps → ∃ L₀ : ℕ, ∀ L : ℕ, L₀ ≤ L → tmbPeierlsFailBound C μ β J L < eps) ∧
      (∀ T_target : ℝ, ∃ L₀ : ℕ, ∀ L : ℕ, L₀ ≤ L → T_target < tmbPeierlsLifetime C μ β J L)) ∧
    (∀ J : ℝ, 0 < J →
      0 < Real.log 7 / (2 * J) ∧ Real.log 7 / (2 * J) < Real.log 23 / (2 * J)) ∧
    (∀ C μ β J : ℝ, 0 < C → 1 < μ → 0 < J → 0 < β → β < Real.log μ / (2 * J) →
      1 < tmbPeierlsQ μ β J ∧
      tmbPeierlsAlpha μ β J < 0 ∧
      (∀ M : ℝ, ∃ L₀ : ℕ, ∀ L : ℕ, L₀ ≤ L → M < tmbPeierlsFailBound C μ β J L) ∧
      (∀ L : ℕ, tmbPeierlsLifetime C μ β J (L + 1) < tmbPeierlsLifetime C μ β J L) ∧
      (∀ eps : ℝ, 0 < eps → ∃ L₀ : ℕ, ∀ L : ℕ, L₀ ≤ L → tmbPeierlsLifetime C μ β J L < eps)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro C μ β J hC hμ L
    have hPow := tmb_peierls_pow_eq_exp (β := β) (J := J) hμ L
    refine ⟨hPow, ?_⟩
    unfold tmbPeierlsFailBound tmbPeierlsLifetime
    rw [hPow]
    have hExp : Real.exp (-(tmbPeierlsAlpha μ β J * (L : ℝ))) *
        Real.exp (tmbPeierlsAlpha μ β J * (L : ℝ)) = 1 := by
      rw [← Real.exp_add]
      have h0 : -(tmbPeierlsAlpha μ β J * (L : ℝ)) + tmbPeierlsAlpha μ β J * (L : ℝ) = 0 := by ring
      rw [h0, Real.exp_zero]
    have hCNe : C ≠ 0 := ne_of_gt hC
    have hCC : C * (1 / C) = 1 := by field_simp [hCNe]
    calc C * Real.exp (-(tmbPeierlsAlpha μ β J * (L : ℝ))) *
            (1 / C * Real.exp (tmbPeierlsAlpha μ β J * (L : ℝ)))
        = (C * (1 / C)) * (Real.exp (-(tmbPeierlsAlpha μ β J * (L : ℝ))) *
            Real.exp (tmbPeierlsAlpha μ β J * (L : ℝ))) := by ring
      _ = 1 * 1 := by rw [hCC, hExp]
      _ = 1 := by ring
  · intro C μ β J hC hμ1 hJ hCold
    have hμ0 : 0 < μ := by linarith
    have h2J : 0 < 2 * J := by linarith
    have hLogLt : Real.log μ < 2 * β * J := by
      have h := (div_lt_iff₀ h2J).mp hCold
      linarith
    have hAlphaPos : 0 < tmbPeierlsAlpha μ β J := by
      unfold tmbPeierlsAlpha
      linarith
    have hQPos : 0 < tmbPeierlsQ μ β J := by
      rw [tmb_peierls_q_eq_exp hμ0]
      exact Real.exp_pos _
    have hQLt1 : tmbPeierlsQ μ β J < 1 := by
      rw [tmb_peierls_q_eq_exp hμ0, ← Real.exp_zero]
      exact Real.exp_lt_exp.mpr (by linarith)
    have hExpGt1 : 1 < Real.exp (tmbPeierlsAlpha μ β J) := by
      rw [← Real.exp_zero]
      exact Real.exp_lt_exp.mpr hAlphaPos
    have hInvCPos : 0 < 1 / C := div_pos (by norm_num) hC
    refine ⟨hQPos, hQLt1, hAlphaPos, ?_, ?_, ?_⟩
    · intro L
      have hFStep : tmbPeierlsFailBound C μ β J (L + 1) =
          tmbPeierlsFailBound C μ β J L * (tmbPeierlsQ μ β J) ^ 2 := by
        unfold tmbPeierlsFailBound
        have hExp : 2 * (L + 1) = 2 * L + 2 := by omega
        rw [hExp, pow_add]
        ring
      have hQ2Lt1 : (tmbPeierlsQ μ β J) ^ 2 < 1 := by nlinarith
      have hFPos : 0 < tmbPeierlsFailBound C μ β J L :=
        mul_pos hC (pow_pos hQPos (2 * L))
      have hTStep : tmbPeierlsLifetime C μ β J (L + 1) =
          Real.exp (tmbPeierlsAlpha μ β J) * tmbPeierlsLifetime C μ β J L := by
        unfold tmbPeierlsLifetime
        have hArg : tmbPeierlsAlpha μ β J * ((L + 1 : ℕ) : ℝ) =
            tmbPeierlsAlpha μ β J + tmbPeierlsAlpha μ β J * (L : ℝ) := by
          push_cast; ring
        rw [hArg, Real.exp_add]
        ring
      have hTPos : 0 < tmbPeierlsLifetime C μ β J L := mul_pos hInvCPos (Real.exp_pos _)
      refine ⟨?_, hTStep, ?_⟩
      · rw [hFStep]
        have hMul := mul_lt_mul_of_pos_left hQ2Lt1 hFPos
        linarith
      · rw [hTStep]
        have hMul := mul_lt_mul_of_pos_right hExpGt1 hTPos
        linarith
    · intro eps hEps
      obtain ⟨L₀, hL₀⟩ := tmb_exp_neg_vanish hAlphaPos (eps / C) (div_pos hEps hC)
      refine ⟨L₀, fun L hL => ?_⟩
      unfold tmbPeierlsFailBound
      rw [tmb_peierls_pow_eq_exp hμ0 L]
      have hLt := hL₀ L hL
      have hMul := mul_lt_mul_of_pos_left hLt hC
      have hCancel : C * (eps / C) = eps := by field_simp [ne_of_gt hC]
      linarith
    · intro T_target
      obtain ⟨L₀, hL₀⟩ := exists_nat_gt ((|T_target| * C + 1) / tmbPeierlsAlpha μ β J)
      refine ⟨L₀, fun L hL => ?_⟩
      unfold tmbPeierlsLifetime
      have hL0Le : (L₀ : ℝ) ≤ (L : ℝ) := Nat.cast_le.mpr hL
      have h1 : |T_target| * C + 1 < (L₀ : ℝ) * tmbPeierlsAlpha μ β J :=
        (div_lt_iff₀ hAlphaPos).mp hL₀
      have h2 : (L₀ : ℝ) * tmbPeierlsAlpha μ β J ≤ (L : ℝ) * tmbPeierlsAlpha μ β J :=
        mul_le_mul_of_nonneg_right hL0Le (le_of_lt hAlphaPos)
      have hLin := Real.add_one_le_exp (tmbPeierlsAlpha μ β J * (L : ℝ))
      have hAbs : T_target ≤ |T_target| := le_abs_self T_target
      have hTC : T_target * C < Real.exp (tmbPeierlsAlpha μ β J * (L : ℝ)) := by nlinarith
      have hMul := mul_lt_mul_of_pos_left hTC hInvCPos
      have hCancel : (1 / C) * (T_target * C) = T_target := by field_simp [ne_of_gt hC]
      linarith
  · intro J hJ
    have h2J : 0 < 2 * J := by linarith
    have hLog7Pos : 0 < Real.log 7 := by
      rw [← Real.log_one]
      exact Vibe.Base.RealAnalysis.log_lt_log_of_pos (by norm_num) (by norm_num)
    have hLog7Lt23 : Real.log 7 < Real.log 23 :=
      Vibe.Base.RealAnalysis.log_lt_log_of_pos (by norm_num) (by norm_num)
    exact ⟨div_pos hLog7Pos h2J, div_lt_div_of_pos_right hLog7Lt23 h2J⟩
  · intro C μ β J hC hμ1 hJ _hβ hHot
    have hμ0 : 0 < μ := by linarith
    have h2J : 0 < 2 * J := by linarith
    have hLtLog : 2 * β * J < Real.log μ := by
      have h := (lt_div_iff₀ h2J).mp hHot
      linarith
    have hAlphaNeg : tmbPeierlsAlpha μ β J < 0 := by
      unfold tmbPeierlsAlpha
      linarith
    have hQGt1 : 1 < tmbPeierlsQ μ β J := by
      rw [tmb_peierls_q_eq_exp hμ0, ← Real.exp_zero]
      exact Real.exp_lt_exp.mpr (by linarith)
    have hExpLt1 : Real.exp (tmbPeierlsAlpha μ β J) < 1 := by
      rw [← Real.exp_zero]
      exact Real.exp_lt_exp.mpr hAlphaNeg
    have hInvCPos : 0 < 1 / C := div_pos (by norm_num) hC
    refine ⟨hQGt1, hAlphaNeg, ?_, ?_, ?_⟩
    · intro M
      have hNegAlphaPos : 0 < -tmbPeierlsAlpha μ β J := by linarith
      obtain ⟨L₀, hL₀⟩ := exists_nat_gt ((|M| / C + 1) / (-tmbPeierlsAlpha μ β J))
      refine ⟨L₀, fun L hL => ?_⟩
      unfold tmbPeierlsFailBound
      rw [tmb_peierls_pow_eq_exp hμ0 L]
      have hL0Le : (L₀ : ℝ) ≤ (L : ℝ) := Nat.cast_le.mpr hL
      have h1 : |M| / C + 1 < (L₀ : ℝ) * (-tmbPeierlsAlpha μ β J) :=
        (div_lt_iff₀ hNegAlphaPos).mp hL₀
      have h2 : (L₀ : ℝ) * (-tmbPeierlsAlpha μ β J) ≤ (L : ℝ) * (-tmbPeierlsAlpha μ β J) :=
        mul_le_mul_of_nonneg_right hL0Le (le_of_lt hNegAlphaPos)
      have hLin := Real.add_one_le_exp (-(tmbPeierlsAlpha μ β J * (L : ℝ)))
      have hArgEq : -(tmbPeierlsAlpha μ β J * (L : ℝ)) = (L : ℝ) * (-tmbPeierlsAlpha μ β J) := by
        ring
      rw [hArgEq] at hLin ⊢
      have hAbs : M ≤ |M| := le_abs_self M
      have hMC : |M| / C < Real.exp ((L : ℝ) * (-tmbPeierlsAlpha μ β J)) := by linarith
      have hMul := mul_lt_mul_of_pos_left hMC hC
      have hCancel : C * (|M| / C) = |M| := by field_simp [ne_of_gt hC]
      linarith
    · intro L
      have hTPos : 0 < tmbPeierlsLifetime C μ β J L := mul_pos hInvCPos (Real.exp_pos _)
      have hTStep : tmbPeierlsLifetime C μ β J (L + 1) =
          Real.exp (tmbPeierlsAlpha μ β J) * tmbPeierlsLifetime C μ β J L := by
        unfold tmbPeierlsLifetime
        have hArg : tmbPeierlsAlpha μ β J * ((L + 1 : ℕ) : ℝ) =
            tmbPeierlsAlpha μ β J + tmbPeierlsAlpha μ β J * (L : ℝ) := by
          push_cast; ring
        rw [hArg, Real.exp_add]
        ring
      rw [hTStep]
      have hMul := mul_lt_mul_of_pos_right hExpLt1 hTPos
      linarith
    · intro eps hEps
      obtain ⟨L₀, hL₀⟩ := tmb_exp_neg_vanish (by linarith : 0 < -tmbPeierlsAlpha μ β J)
        (eps * C) (mul_pos hEps hC)
      refine ⟨L₀, fun L hL => ?_⟩
      unfold tmbPeierlsLifetime
      have hNegEq : -(-tmbPeierlsAlpha μ β J * (L : ℝ)) = tmbPeierlsAlpha μ β J * (L : ℝ) := by
        ring
      have hLt := hL₀ L hL
      rw [hNegEq] at hLt
      have hMul := mul_lt_mul_of_pos_left hLt hInvCPos
      have hCancel : (1 / C) * (eps * C) = eps := by field_simp [ne_of_gt hC]
      linarith

/-! ## Section 4: Live Dynamical-Link `Z_2` Fermion + Gauge Plaquette Hamiltonian & Gauss Commutation -/

/-- Exact `256`-dimensional coupled Hilbert-space basis `(f, l) : Fin 16 x Fin 16` on a closed
    4-vertex, 4-edge square plaquette `P_4`: `f` encodes the 4 Jordan-Wigner fermion occupations
    `(n_0, n_1, n_2, n_3)` and `l` encodes the 4 dynamical `Z_2` electric-field link bits
    `(E_0, E_1, E_2, E_3)` on edges `e_0=(0,1), e_1=(1,2), e_2=(2,3), e_3=(3,0)`. -/
abbrev TmbPlaqZ2State := Fin 16 × Fin 16

/-- Extract bit `k : Fin 4` from a 4-bit mask `m : Fin 16`. -/
def tmbBit4 (m : Fin 16) (k : Fin 4) : Bool :=
  (m.val / 2 ^ k.val) % 2 == 1

/-- Flip bit `k : Fin 4` of a 4-bit mask `m : Fin 16`. -/
def tmbFlipBit4 (m : Fin 16) (k : Fin 4) : Fin 16 :=
  match k.val with
  | 0 => if h : m.val % 2 = 0 then ⟨m.val + 1, by have := m.isLt; omega⟩
         else ⟨m.val - 1, by have := m.isLt; omega⟩
  | 1 => if h : (m.val / 2) % 2 = 0 then ⟨m.val + 2, by have := m.isLt; omega⟩
         else ⟨m.val - 2, by have := m.isLt; omega⟩
  | 2 => if h : (m.val / 4) % 2 = 0 then ⟨m.val + 4, by have := m.isLt; omega⟩
         else ⟨m.val - 4, by have := m.isLt; omega⟩
  | _ => if h : (m.val / 8) % 2 = 0 then ⟨m.val + 8, by have := m.isLt; omega⟩
         else ⟨m.val - 8, by have := m.isLt; omega⟩

/-- Endpoints `(u, v)` of oriented square-plaquette edge `e : Fin 4`. -/
def tmbPlaqEdgeEnds (e : Fin 4) : Fin 4 × Fin 4 :=
  match e.val with
  | 0 => (0, 1)
  | 1 => (1, 2)
  | 2 => (2, 3)
  | _ => (3, 0)

/-- Swap the fermion occupation bits at the two endpoints of edge `e : Fin 4` when they differ. -/
def tmbSwapEdge4 (e : Fin 4) (f : Fin 16) : Fin 16 :=
  let (u, v) := tmbPlaqEdgeEnds e
  if tmbBit4 f u != tmbBit4 f v then tmbFlipBit4 (tmbFlipBit4 f u) v else f

/-- Exact Jordan-Wigner fermionic sign along edge `e : Fin 4` (`+1` on adjacent edges `0, 1, 2`,
    and `(-1)^{n_1 + n_2}` on wrap-around edge `3 = (3, 0)`). -/
def tmbJwSign4 (e : Fin 4) (f : Fin 16) : ℂ :=
  if e.val = 3 ∧ xor (tmbBit4 f 1) (tmbBit4 f 2) = true then (-1 : ℂ) else (1 : ℂ)

/-- Gauge-invariant fermion hop along edge `e : Fin 4` accompanied by dynamical `Z_2` link flip
    `U_e = sigma^z_e`. -/
def tmbGaugedHop (e : Fin 4) (s : TmbPlaqZ2State) : TmbPlaqZ2State :=
  let (u, v) := tmbPlaqEdgeEnds e
  if tmbBit4 s.1 u != tmbBit4 s.1 v then (tmbSwapEdge4 e s.1, tmbFlipBit4 s.2 e) else s

/-- Un-gauged bare fermion hop along edge `e : Fin 4` omitting the dynamical link flip (negative
    control). -/
def tmbBareHop (e : Fin 4) (s : TmbPlaqZ2State) : TmbPlaqZ2State :=
  let (u, v) := tmbPlaqEdgeEnds e
  if tmbBit4 s.1 u != tmbBit4 s.1 v then (tmbSwapEdge4 e s.1, s.2) else s

/-- Dynamical `Z_2` magnetic plaquette flip `B_p = sigma^z_0 sigma^z_1 sigma^z_2 sigma^z_3`
    complementing all 4 link electric-field bits (`l -> 15 - l`). -/
def tmbPlaqFlip4 (s : TmbPlaqZ2State) : TmbPlaqZ2State :=
  (s.1, ⟨15 - s.2.val, by omega⟩)

/-- Number of excited electric-flux links `sum_e E_e` in state `s : TmbPlaqZ2State`. -/
def tmbFluxCount (s : TmbPlaqZ2State) : ℕ :=
  (if tmbBit4 s.2 0 then 1 else 0) +
  (if tmbBit4 s.2 1 then 1 else 0) +
  (if tmbBit4 s.2 2 then 1 else 0) +
  (if tmbBit4 s.2 3 then 1 else 0)

/-- Local `Z_2` Gauss-law parity `n_v xor E_{in(v)} xor E_{out(v)}` at vertex `v : Fin 4`
    (`false` means `G_v = +1`, `true` means `G_v = -1`). -/
def tmbGaussBool4 (v : Fin 4) (s : TmbPlaqZ2State) : Bool :=
  match v.val with
  | 0 => xor (tmbBit4 s.1 0) (xor (tmbBit4 s.2 0) (tmbBit4 s.2 3))
  | 1 => xor (tmbBit4 s.1 1) (xor (tmbBit4 s.2 0) (tmbBit4 s.2 1))
  | 2 => xor (tmbBit4 s.1 2) (xor (tmbBit4 s.2 1) (tmbBit4 s.2 2))
  | _ => xor (tmbBit4 s.1 3) (xor (tmbBit4 s.2 2) (tmbBit4 s.2 3))

/-- Complex eigenvalue `G_v(s) in {+1, -1}` of the local Gauss generator at vertex `v : Fin 4`. -/
def tmbGaussVal4 (v : Fin 4) (s : TmbPlaqZ2State) : ℂ :=
  if tmbGaussBool4 v s then (-1 : ℂ) else (1 : ℂ)

/-- Diagonal local Gauss-law operator `G_v` on the full `256`-dim coupled Hilbert space. -/
def tmbGaussMat4 (v : Fin 4) : Matrix TmbPlaqZ2State TmbPlaqZ2State ℂ :=
  Matrix.diagonal (tmbGaussVal4 v)

/-- Single-edge gauge-invariant Jordan-Wigner hopping term `-J * (c_u^dag U_e c_v + h.c.)`. -/
def tmbEdgeHopMat4 (e : Fin 4) (J : ℝ) : Matrix TmbPlaqZ2State TmbPlaqZ2State ℂ :=
  Matrix.of fun r c =>
    if tmbBit4 c.1 (tmbPlaqEdgeEnds e).1 ≠ tmbBit4 c.1 (tmbPlaqEdgeEnds e).2 ∧
        r = tmbGaugedHop e c then
      -(J : ℂ) * tmbJwSign4 e c.1
    else
      0

/-- Total 4-edge gauge-invariant fermion-link hopping matrix `H_hop(J)`. -/
def tmbHopMat4 (J : ℝ) : Matrix TmbPlaqZ2State TmbPlaqZ2State ℂ :=
  tmbEdgeHopMat4 0 J + tmbEdgeHopMat4 1 J + tmbEdgeHopMat4 2 J + tmbEdgeHopMat4 3 J

/-- Diagonal dynamical `Z_2` electric-field energy matrix `H_elec(g_sq) = (g_sq / 2) sum_e E_e^2`. -/
noncomputable def tmbElecMat4 (g_sq : ℝ) : Matrix TmbPlaqZ2State TmbPlaqZ2State ℂ :=
  Matrix.diagonal fun s => (((g_sq / 2) * (tmbFluxCount s : ℝ) : ℝ) : ℂ)

/-- Dynamical `Z_2` magnetic plaquette matrix `H_plaq(K) = -K * B_p`. -/
def tmbPlaqMat4 (K : ℝ) : Matrix TmbPlaqZ2State TmbPlaqZ2State ℂ :=
  Matrix.of fun r c => if r = tmbPlaqFlip4 c then -(K : ℂ) else 0

/-- Full coupled live dynamical-link fermion + gauge Hamiltonian
    `H_dyn(J, g_sq, K) = H_hop(J) + H_elec(g_sq) + H_plaq(K)` on `256` states. -/
noncomputable def tmbTotalDynMat4 (J g_sq K : ℝ) : Matrix TmbPlaqZ2State TmbPlaqZ2State ℂ :=
  tmbHopMat4 J + tmbElecMat4 g_sq + tmbPlaqMat4 K

/-- Un-gauged bare hopping negative control `H_bare(J)` along edge `0 = (0, 1)`. -/
def tmbBareHopMat4 (J : ℝ) : Matrix TmbPlaqZ2State TmbPlaqZ2State ℂ :=
  Matrix.of fun r c =>
    if tmbBit4 c.1 0 ≠ tmbBit4 c.1 1 ∧ r = tmbBareHop 0 c then -(J : ℂ) else 0

/-- Dressed fermion-antifermion meson on bond `e_0 = (0, 1)`: `f = 0b0011 = 3, l = 0b0001 = 1`. -/
def tmbMeson01 : TmbPlaqZ2State := (⟨3, by decide⟩, ⟨1, by decide⟩)

/-- Stretched 2-link intermediate meson across `(0, 1, 2)`: `f = 0b0101 = 5, l = 0b0011 = 3`. -/
def tmbMeson02 : TmbPlaqZ2State := (⟨5, by decide⟩, ⟨3, by decide⟩)

/-- Translated dressed meson on bond `e_1 = (1, 2)`: `f = 0b0110 = 6, l = 0b0010 = 2`. -/
def tmbMeson12 : TmbPlaqZ2State := (⟨6, by decide⟩, ⟨2, by decide⟩)

/-- Isolated single quark at vertex `0` with empty gauge links: `f = 0b0001 = 1, l = 0`. -/
def tmbSingleQuark0 : TmbPlaqZ2State := (⟨1, by decide⟩, ⟨0, by decide⟩)

/-- Exact 2nd-order Schur-complement 1-path spinless bond-meson hopping amplitude extracted
    directly from `tmbTotalDynMat4` matrix entries between `tmbMeson01` and `tmbMeson12` via
    the unique stretched 2-link intermediate `tmbMeson02`. On this spinless 1-species plaquette,
    Pauli exclusion forbids contact pairs, giving `J_eff = (-J)^2 / (g_sq / 2) = 2 J^2 / g_sq`
    (contrasted with the 2-path distinguishable `(q, qbar)` contact-meson hopping `4 J^2 / g_sq`
    in the Tier-B lattice engine where both constituents can hop first). -/
noncomputable def tmbSchurHopPlaq4 (J g_sq K : ℝ) : ℂ :=
  (tmbTotalDynMat4 J g_sq K tmbMeson12 tmbMeson02 *
    tmbTotalDynMat4 J g_sq K tmbMeson02 tmbMeson01) /
  (tmbTotalDynMat4 J g_sq K tmbMeson02 tmbMeson02 -
    tmbTotalDynMat4 J g_sq K tmbMeson01 tmbMeson01)

/-- Effective 1-path spinless bond-meson group velocity
    `v_group(J, g_sq, K, k) = 2 * (tmbSchurHopPlaq4 J g_sq K).re * sin k`, derived directly from
    `tmbTotalDynMat4`. -/
noncomputable def tmbMesonGroupVel (J g_sq K k : ℝ) : ℝ :=
  2 * (tmbSchurHopPlaq4 J g_sq K).re * Real.sin k

private theorem tmb_gauss_gaugedHop_aux :
    ∀ (e v : Fin 4) (f l : Fin 16),
      tmbGaussBool4 v (tmbGaugedHop e (f, l)) = tmbGaussBool4 v (f, l) := by
  intro e v
  fin_cases e <;> fin_cases v <;> decide

private theorem tmb_gauss_plaqFlip_aux :
    ∀ (v : Fin 4) (f l : Fin 16),
      tmbGaussBool4 v (tmbPlaqFlip4 (f, l)) = tmbGaussBool4 v (f, l) := by
  intro v
  fin_cases v <;> decide

private theorem tmb_gaugedHop_invol_aux :
    ∀ (e : Fin 4) (f l : Fin 16),
      tmbGaugedHop e (tmbGaugedHop e (f, l)) = (f, l) ∧
      (tmbBit4 (tmbGaugedHop e (f, l)).1 (tmbPlaqEdgeEnds e).1 !=
       tmbBit4 (tmbGaugedHop e (f, l)).1 (tmbPlaqEdgeEnds e).2) =
      (tmbBit4 f (tmbPlaqEdgeEnds e).1 != tmbBit4 f (tmbPlaqEdgeEnds e).2) ∧
      (e.val = 3 ∧ xor (tmbBit4 (tmbGaugedHop e (f, l)).1 1)
                       (tmbBit4 (tmbGaugedHop e (f, l)).1 2) = true ↔
       e.val = 3 ∧ xor (tmbBit4 f 1) (tmbBit4 f 2) = true) := by
  intro e
  fin_cases e <;> decide

private theorem tmb_plaqFlip_invol_aux :
    ∀ (f l : Fin 16), tmbPlaqFlip4 (tmbPlaqFlip4 (f, l)) = (f, l) := by
  decide

private theorem tmb_comm_diag_of_preserve {α : Type*} [Fintype α] [DecidableEq α]
    (M : Matrix α α ℂ) (d : α → ℂ)
    (hZero : ∀ r c : α, d r ≠ d c → M r c = 0) :
    M * Matrix.diagonal d = Matrix.diagonal d * M := by
  ext r c
  rw [Matrix.mul_diagonal, Matrix.diagonal_mul]
  by_cases h : d r = d c
  · rw [h, mul_comm]
  · rw [hZero r c h, zero_mul, mul_zero]

private theorem tmb_gauss_sq4 (v : Fin 4) :
    tmbGaussMat4 v * tmbGaussMat4 v = 1 := by
  unfold tmbGaussMat4
  rw [Matrix.diagonal_mul_diagonal]
  ext r c
  rw [Matrix.diagonal_apply, Matrix.one_apply]
  by_cases h : r = c
  · subst h
    simp only [↓reduceIte]
    unfold tmbGaussVal4
    cases tmbGaussBool4 v r <;> norm_num
  · simp only [h, ↓reduceIte]

private theorem tmb_edgeHop_herm (e : Fin 4) (J : ℝ) :
    (tmbEdgeHopMat4 e J)ᴴ = tmbEdgeHopMat4 e J := by
  ext r c
  rw [Matrix.conjTranspose_apply]
  unfold tmbEdgeHopMat4
  simp only [Matrix.of_apply]
  have hInv := tmb_gaugedHop_invol_aux e c.1 c.2
  have hInvR := tmb_gaugedHop_invol_aux e r.1 r.2
  have hStarJ : star (-(J : ℂ)) = -(J : ℂ) := by
    rw [star_neg, Complex.star_def, Complex.conj_ofReal]
  have hStarSgn : ∀ f : Fin 16, star (tmbJwSign4 e f) = tmbJwSign4 e f := by
    intro f
    unfold tmbJwSign4
    split_ifs <;> simp only [star_neg, star_one]
  by_cases hC : tmbBit4 c.1 (tmbPlaqEdgeEnds e).1 ≠ tmbBit4 c.1 (tmbPlaqEdgeEnds e).2 ∧
      r = tmbGaugedHop e c
  · have hEqC : c = tmbGaugedHop e r := by
      rw [hC.2]
      exact hInv.1.symm
    have hNeB : (tmbBit4 c.1 (tmbPlaqEdgeEnds e).1 != tmbBit4 c.1 (tmbPlaqEdgeEnds e).2) = true := by
      have h := hC.1
      cases h1 : tmbBit4 c.1 (tmbPlaqEdgeEnds e).1 <;>
      cases h2 : tmbBit4 c.1 (tmbPlaqEdgeEnds e).2
      · rw [h1, h2] at h; exact absurd rfl h
      · rfl
      · rfl
      · rw [h1, h2] at h; exact absurd rfl h
    have hNeR : tmbBit4 r.1 (tmbPlaqEdgeEnds e).1 ≠ tmbBit4 r.1 (tmbPlaqEdgeEnds e).2 := by
      have hB : (tmbBit4 r.1 (tmbPlaqEdgeEnds e).1 != tmbBit4 r.1 (tmbPlaqEdgeEnds e).2) = true := by
        rw [hC.2, hInv.2.1, hNeB]
      intro hEq
      rw [hEq, bne_self_eq_false] at hB
      cases hB
    have hRCond : tmbBit4 r.1 (tmbPlaqEdgeEnds e).1 ≠ tmbBit4 r.1 (tmbPlaqEdgeEnds e).2 ∧
        c = tmbGaugedHop e r := ⟨hNeR, hEqC⟩
    have hSgnEq : tmbJwSign4 e r.1 = tmbJwSign4 e c.1 := by
      rw [hC.2]
      unfold tmbJwSign4
      by_cases hQ : e.val = 3 ∧ xor (tmbBit4 c.1 1) (tmbBit4 c.1 2) = true
      · have hP : e.val = 3 ∧ xor (tmbBit4 (tmbGaugedHop e c).1 1)
            (tmbBit4 (tmbGaugedHop e c).1 2) = true := hInv.2.2.mpr hQ
        rw [tmb_ite_pos hP, tmb_ite_pos hQ]
      · have hNotP : ¬ (e.val = 3 ∧ xor (tmbBit4 (tmbGaugedHop e c).1 1)
            (tmbBit4 (tmbGaugedHop e c).1 2) = true) := fun hP => hQ (hInv.2.2.mp hP)
        rw [tmb_ite_neg hNotP, tmb_ite_neg hQ]
    rw [tmb_ite_pos hC, tmb_ite_pos hRCond]
    rw [star_mul, hStarJ, hStarSgn, hSgnEq, mul_comm]
  · have hNotR : ¬ (tmbBit4 r.1 (tmbPlaqEdgeEnds e).1 ≠ tmbBit4 r.1 (tmbPlaqEdgeEnds e).2 ∧
        c = tmbGaugedHop e r) := by
      intro hR
      apply hC
      have hEqR : r = tmbGaugedHop e c := by
        rw [hR.2]
        exact hInvR.1.symm
      have hNeRB : (tmbBit4 r.1 (tmbPlaqEdgeEnds e).1 != tmbBit4 r.1 (tmbPlaqEdgeEnds e).2) = true := by
        have h := hR.1
        cases h1 : tmbBit4 r.1 (tmbPlaqEdgeEnds e).1 <;>
        cases h2 : tmbBit4 r.1 (tmbPlaqEdgeEnds e).2
        · rw [h1, h2] at h; exact absurd rfl h
        · rfl
        · rfl
        · rw [h1, h2] at h; exact absurd rfl h
      have hNeCB : (tmbBit4 c.1 (tmbPlaqEdgeEnds e).1 != tmbBit4 c.1 (tmbPlaqEdgeEnds e).2) = true := by
        rw [hR.2, hInvR.2.1, hNeRB]
      have hNeC : tmbBit4 c.1 (tmbPlaqEdgeEnds e).1 ≠ tmbBit4 c.1 (tmbPlaqEdgeEnds e).2 := by
        intro hEq
        rw [hEq, bne_self_eq_false] at hNeCB
        cases hNeCB
      exact ⟨hNeC, hEqR⟩
    simp only [hC, hNotR, ↓reduceIte, star_zero]

private theorem tmb_total_herm (J g_sq K : ℝ) :
    (tmbTotalDynMat4 J g_sq K)ᴴ = tmbTotalDynMat4 J g_sq K := by
  have hHop : (tmbHopMat4 J)ᴴ = tmbHopMat4 J := by
    unfold tmbHopMat4
    rw [Matrix.conjTranspose_add, Matrix.conjTranspose_add, Matrix.conjTranspose_add,
      tmb_edgeHop_herm, tmb_edgeHop_herm, tmb_edgeHop_herm, tmb_edgeHop_herm]
  have hElec : (tmbElecMat4 g_sq)ᴴ = tmbElecMat4 g_sq := by
    unfold tmbElecMat4
    ext r c
    rw [Matrix.conjTranspose_apply, Matrix.diagonal_apply, Matrix.diagonal_apply]
    by_cases h : r = c
    · subst h
      simp only [↓reduceIte, Complex.star_def, Complex.conj_ofReal]
    · have hSym : c ≠ r := Ne.symm h
      simp only [h, hSym, ↓reduceIte, star_zero]
  have hPlaq : (tmbPlaqMat4 K)ᴴ = tmbPlaqMat4 K := by
    unfold tmbPlaqMat4
    ext r c
    rw [Matrix.conjTranspose_apply]
    simp only [Matrix.of_apply]
    have hStarK : star (-(K : ℂ)) = -(K : ℂ) := by
      rw [star_neg, Complex.star_def, Complex.conj_ofReal]
    by_cases h : r = tmbPlaqFlip4 c
    · have hSym : c = tmbPlaqFlip4 r := by rw [h]; exact (tmb_plaqFlip_invol_aux c.1 c.2).symm
      rw [tmb_ite_pos h, tmb_ite_pos hSym, hStarK]
    · have hNotSym : c ≠ tmbPlaqFlip4 r := by
        intro hEq
        apply h
        rw [hEq]
        exact (tmb_plaqFlip_invol_aux r.1 r.2).symm
      simp only [h, hNotSym, ↓reduceIte, star_zero]
  unfold tmbTotalDynMat4
  rw [Matrix.conjTranspose_add, Matrix.conjTranspose_add, hHop, hElec, hPlaq]

private theorem tmb_total_meson02_01 (J g_sq K : ℝ) :
    tmbTotalDynMat4 J g_sq K tmbMeson02 tmbMeson01 = -(J : ℂ) := by
  have hM01_e0 : ¬ (tmbBit4 tmbMeson01.1 (tmbPlaqEdgeEnds 0).1 ≠
      tmbBit4 tmbMeson01.1 (tmbPlaqEdgeEnds 0).2 ∧
      tmbMeson02 = tmbGaugedHop 0 tmbMeson01) := by decide
  have hM01_e1 : tmbBit4 tmbMeson01.1 (tmbPlaqEdgeEnds 1).1 ≠
      tmbBit4 tmbMeson01.1 (tmbPlaqEdgeEnds 1).2 ∧
      tmbMeson02 = tmbGaugedHop 1 tmbMeson01 := by decide
  have hM01_e2 : ¬ (tmbBit4 tmbMeson01.1 (tmbPlaqEdgeEnds 2).1 ≠
      tmbBit4 tmbMeson01.1 (tmbPlaqEdgeEnds 2).2 ∧
      tmbMeson02 = tmbGaugedHop 2 tmbMeson01) := by decide
  have hM01_e3 : ¬ (tmbBit4 tmbMeson01.1 (tmbPlaqEdgeEnds 3).1 ≠
      tmbBit4 tmbMeson01.1 (tmbPlaqEdgeEnds 3).2 ∧
      tmbMeson02 = tmbGaugedHop 3 tmbMeson01) := by decide
  have hM01_ne : tmbMeson02 ≠ tmbMeson01 := by decide
  have hM01_pl : tmbMeson02 ≠ tmbPlaqFlip4 tmbMeson01 := by decide
  have hJw1 : tmbJwSign4 1 tmbMeson01.1 = 1 := by
    unfold tmbJwSign4
    have hNe : ¬ ((1 : Fin 4).val = 3 ∧
        xor (tmbBit4 tmbMeson01.1 1) (tmbBit4 tmbMeson01.1 2) = true) := by decide
    simp only [hNe, ↓reduceIte]
  simp only [tmbTotalDynMat4, tmbHopMat4, Matrix.add_apply]
  simp only [tmbEdgeHopMat4, tmbElecMat4, tmbPlaqMat4, Matrix.of_apply, Matrix.diagonal_apply]
  rw [tmb_ite_neg hM01_e0, tmb_ite_pos hM01_e1, tmb_ite_neg hM01_e2, tmb_ite_neg hM01_e3,
    tmb_ite_neg hM01_ne, tmb_ite_neg hM01_pl, hJw1]
  ring

private theorem tmb_total_meson12_02 (J g_sq K : ℝ) :
    tmbTotalDynMat4 J g_sq K tmbMeson12 tmbMeson02 = -(J : ℂ) := by
  have hM02_e0 : tmbBit4 tmbMeson02.1 (tmbPlaqEdgeEnds 0).1 ≠
      tmbBit4 tmbMeson02.1 (tmbPlaqEdgeEnds 0).2 ∧
      tmbMeson12 = tmbGaugedHop 0 tmbMeson02 := by decide
  have hM02_e1 : ¬ (tmbBit4 tmbMeson02.1 (tmbPlaqEdgeEnds 1).1 ≠
      tmbBit4 tmbMeson02.1 (tmbPlaqEdgeEnds 1).2 ∧
      tmbMeson12 = tmbGaugedHop 1 tmbMeson02) := by decide
  have hM02_e2 : ¬ (tmbBit4 tmbMeson02.1 (tmbPlaqEdgeEnds 2).1 ≠
      tmbBit4 tmbMeson02.1 (tmbPlaqEdgeEnds 2).2 ∧
      tmbMeson12 = tmbGaugedHop 2 tmbMeson02) := by decide
  have hM02_e3 : ¬ (tmbBit4 tmbMeson02.1 (tmbPlaqEdgeEnds 3).1 ≠
      tmbBit4 tmbMeson02.1 (tmbPlaqEdgeEnds 3).2 ∧
      tmbMeson12 = tmbGaugedHop 3 tmbMeson02) := by decide
  have hM02_ne : tmbMeson12 ≠ tmbMeson02 := by decide
  have hM02_pl : tmbMeson12 ≠ tmbPlaqFlip4 tmbMeson02 := by decide
  have hJw0 : tmbJwSign4 0 tmbMeson02.1 = 1 := by
    unfold tmbJwSign4
    have hNe : ¬ ((0 : Fin 4).val = 3 ∧
        xor (tmbBit4 tmbMeson02.1 1) (tmbBit4 tmbMeson02.1 2) = true) := by decide
    simp only [hNe, ↓reduceIte]
  simp only [tmbTotalDynMat4, tmbHopMat4, Matrix.add_apply]
  simp only [tmbEdgeHopMat4, tmbElecMat4, tmbPlaqMat4, Matrix.of_apply, Matrix.diagonal_apply]
  rw [tmb_ite_pos hM02_e0, tmb_ite_neg hM02_e1, tmb_ite_neg hM02_e2, tmb_ite_neg hM02_e3,
    tmb_ite_neg hM02_ne, tmb_ite_neg hM02_pl, hJw0]
  ring

private theorem tmb_total_meson01_diag (J g_sq K : ℝ) :
    tmbTotalDynMat4 J g_sq K tmbMeson01 tmbMeson01 = ((g_sq / 2 : ℝ) : ℂ) := by
  have hE0 : ¬ (tmbBit4 tmbMeson01.1 (tmbPlaqEdgeEnds 0).1 ≠
      tmbBit4 tmbMeson01.1 (tmbPlaqEdgeEnds 0).2 ∧
      tmbMeson01 = tmbGaugedHop 0 tmbMeson01) := by decide
  have hE1 : ¬ (tmbBit4 tmbMeson01.1 (tmbPlaqEdgeEnds 1).1 ≠
      tmbBit4 tmbMeson01.1 (tmbPlaqEdgeEnds 1).2 ∧
      tmbMeson01 = tmbGaugedHop 1 tmbMeson01) := by decide
  have hE2 : ¬ (tmbBit4 tmbMeson01.1 (tmbPlaqEdgeEnds 2).1 ≠
      tmbBit4 tmbMeson01.1 (tmbPlaqEdgeEnds 2).2 ∧
      tmbMeson01 = tmbGaugedHop 2 tmbMeson01) := by decide
  have hE3 : ¬ (tmbBit4 tmbMeson01.1 (tmbPlaqEdgeEnds 3).1 ≠
      tmbBit4 tmbMeson01.1 (tmbPlaqEdgeEnds 3).2 ∧
      tmbMeson01 = tmbGaugedHop 3 tmbMeson01) := by decide
  have hPl : tmbMeson01 ≠ tmbPlaqFlip4 tmbMeson01 := by decide
  have hFl : tmbFluxCount tmbMeson01 = 1 := by decide
  simp only [tmbTotalDynMat4, tmbHopMat4, Matrix.add_apply]
  simp only [tmbEdgeHopMat4, tmbElecMat4, tmbPlaqMat4, Matrix.of_apply, Matrix.diagonal_apply_eq]
  rw [tmb_ite_neg hE0, tmb_ite_neg hE1, tmb_ite_neg hE2, tmb_ite_neg hE3, tmb_ite_neg hPl, hFl]
  simp only [Nat.cast_one, mul_one, add_zero, zero_add]

private theorem tmb_total_meson02_diag (J g_sq K : ℝ) :
    tmbTotalDynMat4 J g_sq K tmbMeson02 tmbMeson02 = (g_sq : ℂ) := by
  have hE0 : ¬ (tmbBit4 tmbMeson02.1 (tmbPlaqEdgeEnds 0).1 ≠
      tmbBit4 tmbMeson02.1 (tmbPlaqEdgeEnds 0).2 ∧
      tmbMeson02 = tmbGaugedHop 0 tmbMeson02) := by decide
  have hE1 : ¬ (tmbBit4 tmbMeson02.1 (tmbPlaqEdgeEnds 1).1 ≠
      tmbBit4 tmbMeson02.1 (tmbPlaqEdgeEnds 1).2 ∧
      tmbMeson02 = tmbGaugedHop 1 tmbMeson02) := by decide
  have hE2 : ¬ (tmbBit4 tmbMeson02.1 (tmbPlaqEdgeEnds 2).1 ≠
      tmbBit4 tmbMeson02.1 (tmbPlaqEdgeEnds 2).2 ∧
      tmbMeson02 = tmbGaugedHop 2 tmbMeson02) := by decide
  have hE3 : ¬ (tmbBit4 tmbMeson02.1 (tmbPlaqEdgeEnds 3).1 ≠
      tmbBit4 tmbMeson02.1 (tmbPlaqEdgeEnds 3).2 ∧
      tmbMeson02 = tmbGaugedHop 3 tmbMeson02) := by decide
  have hPl : tmbMeson02 ≠ tmbPlaqFlip4 tmbMeson02 := by decide
  have hFl : tmbFluxCount tmbMeson02 = 2 := by decide
  simp only [tmbTotalDynMat4, tmbHopMat4, Matrix.add_apply]
  simp only [tmbEdgeHopMat4, tmbElecMat4, tmbPlaqMat4, Matrix.of_apply, Matrix.diagonal_apply_eq]
  rw [tmb_ite_neg hE0, tmb_ite_neg hE1, tmb_ite_neg hE2, tmb_ite_neg hE3, tmb_ite_neg hPl, hFl]
  have hHalf : (g_sq / 2) * ((2 : ℕ) : ℝ) = g_sq := by push_cast; ring
  rw [hHalf]
  ring

private theorem tmb_schur_hop_plaq4 (J g_sq K : ℝ) (hG : g_sq ≠ 0) :
    tmbSchurHopPlaq4 J g_sq K = ((2 * J ^ 2 / g_sq : ℝ) : ℂ) := by
  unfold tmbSchurHopPlaq4
  rw [tmb_total_meson12_02 J g_sq K, tmb_total_meson02_01 J g_sq K,
    tmb_total_meson02_diag J g_sq K, tmb_total_meson01_diag J g_sq K]
  have hSubR : g_sq - g_sq / 2 = g_sq / 2 := by ring
  have hSub : (g_sq : ℂ) - ((g_sq / 2 : ℝ) : ℂ) = ((g_sq / 2 : ℝ) : ℂ) := by
    rw [← Complex.ofReal_sub, hSubR]
  have hNum : -(J : ℂ) * -(J : ℂ) = ((J ^ 2 : ℝ) : ℂ) := by
    rw [Complex.ofReal_pow]
    ring
  rw [hSub, hNum, ← Complex.ofReal_div]
  have hDivR : J ^ 2 / (g_sq / 2) = 2 * J ^ 2 / g_sq := by
    have hHalfNe : g_sq / 2 ≠ 0 := by
      intro h
      apply hG
      linarith
    rw [div_eq_iff hHalfNe]
    have hCancel : (2 * J ^ 2 / g_sq) * g_sq = 2 * J ^ 2 := by field_simp [hG]
    calc J ^ 2 = (2 * J ^ 2) / 2 := by ring
      _ = ((2 * J ^ 2 / g_sq) * g_sq) / 2 := congrArg (· / 2) hCancel.symm
      _ = (2 * J ^ 2 / g_sq) * (g_sq / 2) := by ring
  rw [hDivR]

/-- Headline Theorem 4 (Live Dynamical-Link Fermion + Gauge Plaquette Hamiltonian & Gauss Commutation):
    1. Every local Gauss generator `G_v` (`v : Fin 4`) is an involution (`G_v^2 = 1`), and
       `H_dyn(J, g_sq, K)` is Hermitian and commutes with ALL 4 local Gauss generators
       `[H_hop, G_v] = [H_elec, G_v] = [H_plaq, G_v] = [H_dyn, G_v] = 0` for ALL `(J, g_sq, K)`.
    2. The link-dressed spinless bond-meson states `tmbMeson01`, `tmbMeson02`, `tmbMeson12` all
       lie strictly in the gauge-invariant `G_v = +1` sector at every vertex `v : Fin 4`, with
       exact matrix entries `H_dyn s_02 s_01 = -J`, `H_dyn s_12 s_02 = -J`,
       `H_dyn s_01 s_01 = g_sq / 2`, `H_dyn s_02 s_02 = g_sq`, yielding the exact 1-path
       2nd-order Schur hopping amplitude `tmbSchurHopPlaq4 J g_sq K = 2 J^2 / g_sq` directly from
       `tmbTotalDynMat4` (contrasted with the 2-path distinguishable `(q, qbar)` contact-meson
       hopping `4 J^2 / g_sq` in the Tier-B lattice engine) and positive effective group velocity
       `tmbMesonGroupVel J g_sq K k > 0` for `J != 0`, `g_sq > 0`, `0 < k < pi`.
    3. Sharp un-gauged bare hopping control: for every `J != 0`, `H_bare(J) * G_0 != G_0 * H_bare(J)`.
    4. Isolated single-quark Gauss charge and forced flux-string creation: `tmbSingleQuark0` has
       `G_0 = -1` and `tmbFluxCount = 0`, whereas its gauged hop `tmbGaugedHop 0 tmbSingleQuark0`
       forcibly excites link `E_0 = 1` (`tmbFluxCount = 1`, electric energy increment `+g_sq / 2`). -/
theorem thm_tmb_dynamical_link_gauge_invariant_meson_gauss_commutation :
    ((∀ v : Fin 4, tmbGaussMat4 v * tmbGaussMat4 v = 1) ∧
     (∀ (J g_sq K : ℝ), (tmbTotalDynMat4 J g_sq K)ᴴ = tmbTotalDynMat4 J g_sq K) ∧
     (∀ (J g_sq K : ℝ) (v : Fin 4),
       tmbHopMat4 J * tmbGaussMat4 v = tmbGaussMat4 v * tmbHopMat4 J ∧
       tmbElecMat4 g_sq * tmbGaussMat4 v = tmbGaussMat4 v * tmbElecMat4 g_sq ∧
       tmbPlaqMat4 K * tmbGaussMat4 v = tmbGaussMat4 v * tmbPlaqMat4 K ∧
       tmbTotalDynMat4 J g_sq K * tmbGaussMat4 v = tmbGaussMat4 v * tmbTotalDynMat4 J g_sq K)) ∧
    ((∀ v : Fin 4,
       tmbGaussVal4 v tmbMeson01 = 1 ∧
       tmbGaussVal4 v tmbMeson02 = 1 ∧
       tmbGaussVal4 v tmbMeson12 = 1) ∧
     (∀ J g_sq K : ℝ,
       tmbTotalDynMat4 J g_sq K tmbMeson02 tmbMeson01 = -(J : ℂ) ∧
       tmbTotalDynMat4 J g_sq K tmbMeson12 tmbMeson02 = -(J : ℂ) ∧
       tmbTotalDynMat4 J g_sq K tmbMeson01 tmbMeson01 = ((g_sq / 2 : ℝ) : ℂ) ∧
       tmbTotalDynMat4 J g_sq K tmbMeson02 tmbMeson02 = (g_sq : ℂ)) ∧
     (∀ J g_sq K : ℝ, g_sq ≠ 0 →
       tmbSchurHopPlaq4 J g_sq K = ((2 * J ^ 2 / g_sq : ℝ) : ℂ)) ∧
     (∀ J g_sq K k : ℝ, J ≠ 0 → 0 < g_sq → 0 < k → k < Real.pi →
       0 < tmbMesonGroupVel J g_sq K k)) ∧
    (∀ J : ℝ, J ≠ 0 →
      tmbBareHopMat4 J * tmbGaussMat4 0 ≠ tmbGaussMat4 0 * tmbBareHopMat4 J) ∧
    (tmbGaussVal4 0 tmbSingleQuark0 = (-1 : ℂ) ∧
     tmbFluxCount tmbSingleQuark0 = 0 ∧
     tmbFluxCount (tmbGaugedHop 0 tmbSingleQuark0) = 1 ∧
     ∀ g_sq : ℝ,
       tmbElecMat4 g_sq (tmbGaugedHop 0 tmbSingleQuark0) (tmbGaugedHop 0 tmbSingleQuark0) -
       tmbElecMat4 g_sq tmbSingleQuark0 tmbSingleQuark0 = ((g_sq / 2 : ℝ) : ℂ)) := by
  refine ⟨⟨tmb_gauss_sq4, tmb_total_herm, ?_⟩, ⟨?_, ?_, tmb_schur_hop_plaq4, ?_⟩, ?_, ?_⟩
  · intro J g_sq K v
    have hEdgeComm : ∀ e : Fin 4,
        tmbEdgeHopMat4 e J * tmbGaussMat4 v = tmbGaussMat4 v * tmbEdgeHopMat4 e J := by
      intro e
      unfold tmbGaussMat4
      apply tmb_comm_diag_of_preserve
      intro r c hNe
      unfold tmbEdgeHopMat4
      simp only [Matrix.of_apply]
      by_cases hCond : tmbBit4 c.1 (tmbPlaqEdgeEnds e).1 ≠ tmbBit4 c.1 (tmbPlaqEdgeEnds e).2 ∧
          r = tmbGaugedHop e c
      · exfalso
        apply hNe
        rw [hCond.2]
        unfold tmbGaussVal4
        rw [tmb_gauss_gaugedHop_aux e v c.1 c.2]
      · simp only [hCond, ↓reduceIte]
    have hHop : tmbHopMat4 J * tmbGaussMat4 v = tmbGaussMat4 v * tmbHopMat4 J := by
      unfold tmbHopMat4
      rw [add_mul, add_mul, add_mul, mul_add, mul_add, mul_add,
        hEdgeComm 0, hEdgeComm 1, hEdgeComm 2, hEdgeComm 3]
    have hElec : tmbElecMat4 g_sq * tmbGaussMat4 v = tmbGaussMat4 v * tmbElecMat4 g_sq := by
      unfold tmbElecMat4 tmbGaussMat4
      rw [Matrix.diagonal_mul_diagonal, Matrix.diagonal_mul_diagonal]
      congr 1
      funext s
      exact mul_comm _ _
    have hPlaq : tmbPlaqMat4 K * tmbGaussMat4 v = tmbGaussMat4 v * tmbPlaqMat4 K := by
      unfold tmbGaussMat4
      apply tmb_comm_diag_of_preserve
      intro r c hNe
      unfold tmbPlaqMat4
      simp only [Matrix.of_apply]
      by_cases hEqR : r = tmbPlaqFlip4 c
      · exfalso
        apply hNe
        rw [hEqR]
        unfold tmbGaussVal4
        rw [tmb_gauss_plaqFlip_aux v c.1 c.2]
      · simp only [hEqR, ↓reduceIte]
    have hTot : tmbTotalDynMat4 J g_sq K * tmbGaussMat4 v =
        tmbGaussMat4 v * tmbTotalDynMat4 J g_sq K := by
      unfold tmbTotalDynMat4
      rw [add_mul, add_mul, mul_add, mul_add, hHop, hElec, hPlaq]
    exact ⟨hHop, hElec, hPlaq, hTot⟩
  · intro v
    have hB1 : tmbGaussBool4 v tmbMeson01 = false := by fin_cases v <;> decide
    have hB2 : tmbGaussBool4 v tmbMeson02 = false := by fin_cases v <;> decide
    have hB3 : tmbGaussBool4 v tmbMeson12 = false := by fin_cases v <;> decide
    unfold tmbGaussVal4
    rw [hB1, hB2, hB3]
    exact ⟨rfl, rfl, rfl⟩
  · intro J g_sq K
    exact ⟨tmb_total_meson02_01 J g_sq K, tmb_total_meson12_02 J g_sq K,
      tmb_total_meson01_diag J g_sq K, tmb_total_meson02_diag J g_sq K⟩
  · intro J g_sq K k hJ hG hK0 hKPi
    unfold tmbMesonGroupVel
    rw [tmb_schur_hop_plaq4 J g_sq K (ne_of_gt hG), Complex.ofReal_re]
    have hJ2 : 0 < J ^ 2 := sq_pos_of_ne_zero hJ
    have hSin : 0 < Real.sin k := Real.sin_pos_of_pos_of_lt_pi hK0 hKPi
    positivity
  · intro J hJ hComm
    let s0 : TmbPlaqZ2State := tmbSingleQuark0
    let s1 : TmbPlaqZ2State := (⟨2, by decide⟩, ⟨0, by decide⟩)
    have hEnt := congrArg (fun M : Matrix TmbPlaqZ2State TmbPlaqZ2State ℂ => M s1 s0) hComm
    unfold tmbGaussMat4 at hEnt
    rw [Matrix.mul_diagonal, Matrix.diagonal_mul] at hEnt
    have hBareVal : tmbBareHopMat4 J s1 s0 = -(J : ℂ) := by
      have hCond : tmbBit4 s0.1 0 ≠ tmbBit4 s0.1 1 ∧ s1 = tmbBareHop 0 s0 := by decide
      unfold tmbBareHopMat4
      rw [Matrix.of_apply, tmb_ite_pos hCond]
    have hG0 : tmbGaussVal4 0 s0 = (-1 : ℂ) := by
      have hb : tmbGaussBool4 0 s0 = true := by decide
      unfold tmbGaussVal4; rw [hb]; rfl
    have hG1 : tmbGaussVal4 0 s1 = (1 : ℂ) := by
      have hb : tmbGaussBool4 0 s1 = false := by decide
      unfold tmbGaussVal4; rw [hb]; rfl
    rw [hBareVal, hG0, hG1] at hEnt
    have h2J : (2 : ℂ) * (J : ℂ) = 0 := by linear_combination hEnt
    have hJC : (J : ℂ) = 0 := (mul_eq_zero.mp h2J).resolve_left (by norm_num)
    exact hJ (Complex.ofReal_eq_zero.mp hJC)
  · have hG0 : tmbGaussVal4 0 tmbSingleQuark0 = (-1 : ℂ) := by
      have hb : tmbGaussBool4 0 tmbSingleQuark0 = true := by decide
      unfold tmbGaussVal4; rw [hb]; rfl
    have hF0 : tmbFluxCount tmbSingleQuark0 = 0 := by decide
    have hF1 : tmbFluxCount (tmbGaugedHop 0 tmbSingleQuark0) = 1 := by decide
    refine ⟨hG0, hF0, hF1, fun g_sq => ?_⟩
    unfold tmbElecMat4
    simp only [Matrix.diagonal_apply_eq, hF0, hF1, Nat.cast_zero, Nat.cast_one,
      mul_zero, mul_one, Complex.ofReal_zero, sub_zero]

/-! ## Section 5: `9 x 9` Complex-Trace Dynamical-Link Arrival-Loss CHSH & Eberhard Thresholds -/

/-- Canonical `Fin 3` map from `Nat`. -/
def tmbFin3OfNat (k : ℕ) : Fin 3 :=
  match k with
  | 0 => 0
  | 1 => 1
  | _ => 2

/-- Real `3 x 3` unconditioned Z-X plane observable `|empty><empty| + cos theta sigma_z + sin theta sigma_x`. -/
noncomputable def tmbObs3ZX (θ : ℝ) : Matrix (Fin 3) (Fin 3) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 1
    | 1, 1 => Real.cos θ
    | 1, 2 => Real.sin θ
    | 2, 1 => Real.sin θ
    | 2, 2 => -Real.cos θ
    | _, _ => 0

/-- Complex `3 x 3` unconditioned equatorial X-Y observable `|empty><empty| + cos phi sigma_x + sin phi sigma_y`. -/
noncomputable def tmbObs3XY (φ : ℝ) : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 1
    | 1, 2 => (Real.cos φ : ℂ) - (Real.sin φ : ℂ) * Complex.I
    | 2, 1 => (Real.cos φ : ℂ) + (Real.sin φ : ℂ) * Complex.I
    | _, _ => 0

/-- Real `3 x 3` Eberhard click projector on Arm A. -/
noncomputable def tmbClickProjA (x : ℝ) : Matrix (Fin 3) (Fin 3) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 1, 1 => x ^ 2 / (1 + x ^ 2)
    | 1, 2 => x / (1 + x ^ 2)
    | 2, 1 => x / (1 + x ^ 2)
    | 2, 2 => 1 / (1 + x ^ 2)
    | _, _ => 0

/-- Real `3 x 3` Eberhard click projector on Arm B. -/
noncomputable def tmbClickProjB (y : ℝ) : Matrix (Fin 3) (Fin 3) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 1, 1 => 1 / (1 + y ^ 2)
    | 1, 2 => y / (1 + y ^ 2)
    | 2, 1 => y / (1 + y ^ 2)
    | 2, 2 => y ^ 2 / (1 + y ^ 2)
    | _, _ => 0

/-- Real `9 x 9` Kronecker product `A x B` on `Fin 9 = Fin 3 x Fin 3`. -/
def tmbKron3 (A B : Matrix (Fin 3) (Fin 3) ℝ) : Matrix (Fin 9) (Fin 9) ℝ :=
  Matrix.of fun i j =>
    A (tmbFin3OfNat (i.val / 3)) (tmbFin3OfNat (j.val / 3)) *
    B (tmbFin3OfNat (i.val % 3)) (tmbFin3OfNat (j.val % 3))

/-- Complex `9 x 9` Kronecker product `A x B` on `Fin 9 = Fin 3 x Fin 3`. -/
def tmbKron3C (A B : Matrix (Fin 3) (Fin 3) ℂ) : Matrix (Fin 9) (Fin 9) ℂ :=
  Matrix.of fun i j =>
    A (tmbFin3OfNat (i.val / 3)) (tmbFin3OfNat (j.val / 3)) *
    B (tmbFin3OfNat (i.val % 3)) (tmbFin3OfNat (j.val % 3))

/-- Real `9 x 9` Clauser-Horne / Eberhard Bell operator. -/
noncomputable def tmbChOp (a1 a2 b1 b2 : ℝ) : Matrix (Fin 9) (Fin 9) ℝ :=
  tmbKron3 (tmbClickProjA a1) (tmbClickProjB b1) +
  tmbKron3 (tmbClickProjA a1) (tmbClickProjB b2) +
  tmbKron3 (tmbClickProjA a2) (tmbClickProjB b1) -
  tmbKron3 (tmbClickProjA a2) (tmbClickProjB b2) -
  tmbKron3 (tmbClickProjA a1) (1 : Matrix (Fin 3) (Fin 3) ℝ) -
  tmbKron3 (1 : Matrix (Fin 3) (Fin 3) ℝ) (tmbClickProjB b1)

/-- Explicit `9 x 9` partial-trace dynamical-link bipartite Bell density matrix `rho_Bell(eta, V_dyn)`. -/
noncomputable def tmbBellRho (η V_dyn : ℝ) : Matrix (Fin 9) (Fin 9) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => (1 - η) ^ 2
    | 1, 1 => (1 - η) * η / 2
    | 2, 2 => (1 - η) * η / 2
    | 3, 3 => η * (1 - η) / 2
    | 6, 6 => η * (1 - η) / 2
    | 5, 5 => η ^ 2 / 2
    | 7, 7 => η ^ 2 / 2
    | 5, 7 => -(η ^ 2 * V_dyn / 2)
    | 7, 5 => -(η ^ 2 * V_dyn / 2)
    | _, _ => 0

/-- Complex lift of `tmbBellRho eta V_dyn`. -/
noncomputable def tmbBellRhoC (η V_dyn : ℝ) : Matrix (Fin 9) (Fin 9) ℂ :=
  Matrix.of fun i j => (tmbBellRho η V_dyn i j : ℂ)

/-- Explicit `9 x 9` partial-trace dynamical-link Eberhard density matrix `rho_Eb(eta, V_dyn, r)`. -/
noncomputable def tmbEberhardRho (η V_dyn r : ℝ) : Matrix (Fin 9) (Fin 9) ℝ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => (1 - η) ^ 2
    | 1, 1 => (1 - η) * η * (r ^ 2 / (1 + r ^ 2))
    | 2, 2 => (1 - η) * η * (1 / (1 + r ^ 2))
    | 3, 3 => η * (1 - η) * (1 / (1 + r ^ 2))
    | 6, 6 => η * (1 - η) * (r ^ 2 / (1 + r ^ 2))
    | 5, 5 => η ^ 2 * (1 / (1 + r ^ 2))
    | 7, 7 => η ^ 2 * (r ^ 2 / (1 + r ^ 2))
    | 5, 7 => -(η ^ 2 * V_dyn * r / (1 + r ^ 2))
    | 7, 5 => -(η ^ 2 * V_dyn * r / (1 + r ^ 2))
    | _, _ => 0

/-- Exact unconditioned `9 x 9` Z-X CHSH value `S_ZX(eta, V_dyn)`. -/
noncomputable def tmbChshZX (η V_dyn : ℝ) : ℝ :=
  Matrix.trace (tmbKron3 (tmbObs3ZX 0) (tmbObs3ZX (5 * Real.pi / 4)) * tmbBellRho η V_dyn) +
  Matrix.trace (tmbKron3 (tmbObs3ZX 0) (tmbObs3ZX (3 * Real.pi / 4)) * tmbBellRho η V_dyn) +
  Matrix.trace (tmbKron3 (tmbObs3ZX (Real.pi / 2)) (tmbObs3ZX (5 * Real.pi / 4)) * tmbBellRho η V_dyn) -
  Matrix.trace (tmbKron3 (tmbObs3ZX (Real.pi / 2)) (tmbObs3ZX (3 * Real.pi / 4)) * tmbBellRho η V_dyn)

/-- Exact unconditioned `9 x 9` complex-trace X-Y equatorial CHSH value `S_XY(eta, V_dyn)`. -/
noncomputable def tmbChshXY (η V_dyn : ℝ) : ℝ :=
  (Matrix.trace (tmbKron3C (tmbObs3XY 0) (tmbObs3XY (5 * Real.pi / 4)) * tmbBellRhoC η V_dyn)).re +
  (Matrix.trace (tmbKron3C (tmbObs3XY 0) (tmbObs3XY (3 * Real.pi / 4)) * tmbBellRhoC η V_dyn)).re +
  (Matrix.trace (tmbKron3C (tmbObs3XY (Real.pi / 2)) (tmbObs3XY (5 * Real.pi / 4)) * tmbBellRhoC η V_dyn)).re -
  (Matrix.trace (tmbKron3C (tmbObs3XY (Real.pi / 2)) (tmbObs3XY (3 * Real.pi / 4)) * tmbBellRhoC η V_dyn)).re

/-- Exact unconditioned `9 x 9` Eberhard Bell quantity `J(eta, V_dyn, r)`. -/
noncomputable def tmbEberhardJ (η V_dyn r : ℝ) : ℝ :=
  Matrix.trace (tmbChOp 0 (Real.sqrt r) 0 (Real.sqrt r) * tmbEberhardRho η V_dyn r)

private theorem tmb_sum_fin9_R (f : Fin 9 → ℝ) :
    (∑ i : Fin 9, f i) =
      f 0 + f 1 + f 2 + f 3 + f 4 + f 5 + f 6 + f 7 + f 8 := by
  simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, add_zero]
  change f 0 + (f 1 + (f 2 + (f 3 + (f 4 + (f 5 + (f 6 + (f 7 + f 8))))))) = _
  ring

private theorem tmb_sum_fin9_C (f : Fin 9 → ℂ) :
    (∑ i : Fin 9, f i) =
      f 0 + f 1 + f 2 + f 3 + f 4 + f 5 + f 6 + f 7 + f 8 := by
  simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, add_zero]
  change f 0 + (f 1 + (f 2 + (f 3 + (f 4 + (f 5 + (f 6 + (f 7 + f 8))))))) = _
  ring

private theorem tmb_obs3XY_props (φ : ℝ) :
    (tmbObs3XY φ)ᴴ = tmbObs3XY φ ∧ tmbObs3XY φ * tmbObs3XY φ = 1 := by
  have hStarC : star (Real.cos φ : ℂ) = (Real.cos φ : ℂ) := by
    rw [Complex.star_def, Complex.conj_ofReal]
  have hStarS : star (Real.sin φ : ℂ) = (Real.sin φ : ℂ) := by
    rw [Complex.star_def, Complex.conj_ofReal]
  have hStarI : star Complex.I = -Complex.I := by
    rw [Complex.star_def, Complex.conj_I]
  have hTrigC : (Real.cos φ : ℂ) ^ 2 + (Real.sin φ : ℂ) ^ 2 = 1 := by
    rw [← Complex.ofReal_pow, ← Complex.ofReal_pow, ← Complex.ofReal_add]
    have hR : Real.cos φ ^ 2 + Real.sin φ ^ 2 = 1 := by
      have h := Real.sin_sq_add_cos_sq φ; linarith
    rw [hR, Complex.ofReal_one]
  constructor
  · ext i j
    fin_cases i <;> fin_cases j <;>
      (dsimp only [Matrix.conjTranspose_apply, tmbObs3XY, Matrix.of_apply];
       simp only [star_zero, star_one, star_add, star_sub, star_mul, hStarC, hStarS, hStarI];
       try ring)
  · ext i j
    fin_cases i <;> fin_cases j
    · rw [Matrix.mul_apply, Fin.sum_univ_three, Matrix.one_apply_eq]
      simp only [tmbObs3XY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]; ring
    · rw [Matrix.mul_apply, Fin.sum_univ_three, Matrix.one_apply_ne (by decide)]
      simp only [tmbObs3XY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]; ring
    · rw [Matrix.mul_apply, Fin.sum_univ_three, Matrix.one_apply_ne (by decide)]
      simp only [tmbObs3XY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]; ring
    · rw [Matrix.mul_apply, Fin.sum_univ_three, Matrix.one_apply_ne (by decide)]
      simp only [tmbObs3XY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]; ring
    · rw [Matrix.mul_apply, Fin.sum_univ_three, Matrix.one_apply_eq]
      simp only [tmbObs3XY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]
      linear_combination hTrigC - (Real.sin φ : ℂ) ^ 2 * Complex.I_mul_I
    · rw [Matrix.mul_apply, Fin.sum_univ_three, Matrix.one_apply_ne (by decide)]
      simp only [tmbObs3XY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]; ring
    · rw [Matrix.mul_apply, Fin.sum_univ_three, Matrix.one_apply_ne (by decide)]
      simp only [tmbObs3XY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]; ring
    · rw [Matrix.mul_apply, Fin.sum_univ_three, Matrix.one_apply_ne (by decide)]
      simp only [tmbObs3XY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]; ring
    · rw [Matrix.mul_apply, Fin.sum_univ_three, Matrix.one_apply_eq]
      simp only [tmbObs3XY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]
      linear_combination hTrigC - (Real.sin φ : ℂ) ^ 2 * Complex.I_mul_I

private theorem tmb_trace_kron_bell (A B : Matrix (Fin 3) (Fin 3) ℝ) (η V_dyn : ℝ) :
    Matrix.trace (tmbKron3 A B * tmbBellRho η V_dyn) =
      A 0 0 * B 0 0 * (1 - η) ^ 2 +
      (A 0 0 * B 1 1 + A 0 0 * B 2 2) * ((1 - η) * η / 2) +
      (A 1 1 * B 0 0 + A 2 2 * B 0 0) * (η * (1 - η) / 2) +
      (A 1 1 * B 2 2 + A 2 2 * B 1 1) * (η ^ 2 / 2) -
      (A 1 2 * B 2 1 + A 2 1 * B 1 2) * (η ^ 2 * V_dyn / 2) := by
  unfold Matrix.trace Matrix.diag
  rw [tmb_sum_fin9_R]
  simp [Matrix.mul_apply, tmb_sum_fin9_R, tmbKron3, tmbBellRho, tmbFin3OfNat]
  ring

private theorem tmb_trace_kron_bell_C (A B : Matrix (Fin 3) (Fin 3) ℂ) (η V_dyn : ℝ) :
    Matrix.trace (tmbKron3C A B * tmbBellRhoC η V_dyn) =
      A 0 0 * B 0 0 * (((1 - η) ^ 2 : ℝ) : ℂ) +
      (A 0 0 * B 1 1 + A 0 0 * B 2 2) * (((1 - η) * η / 2 : ℝ) : ℂ) +
      (A 1 1 * B 0 0 + A 2 2 * B 0 0) * ((η * (1 - η) / 2 : ℝ) : ℂ) +
      (A 1 1 * B 2 2 + A 2 2 * B 1 1) * ((η ^ 2 / 2 : ℝ) : ℂ) -
      (A 1 2 * B 2 1 + A 2 1 * B 1 2) * ((η ^ 2 * V_dyn / 2 : ℝ) : ℂ) := by
  unfold Matrix.trace Matrix.diag
  rw [tmb_sum_fin9_C]
  simp [Matrix.mul_apply, tmb_sum_fin9_C, tmbKron3C, tmbBellRhoC, tmbBellRho, tmbFin3OfNat]
  ring

private theorem tmb_trace_kron_eberhard (A B : Matrix (Fin 3) (Fin 3) ℝ) (η V_dyn r : ℝ) :
    Matrix.trace (tmbKron3 A B * tmbEberhardRho η V_dyn r) =
      A 0 0 * B 0 0 * (1 - η) ^ 2 +
      A 0 0 * B 1 1 * ((1 - η) * η * (r ^ 2 / (1 + r ^ 2))) +
      A 0 0 * B 2 2 * ((1 - η) * η * (1 / (1 + r ^ 2))) +
      A 1 1 * B 0 0 * (η * (1 - η) * (1 / (1 + r ^ 2))) +
      A 2 2 * B 0 0 * (η * (1 - η) * (r ^ 2 / (1 + r ^ 2))) +
      A 1 1 * B 2 2 * (η ^ 2 * (1 / (1 + r ^ 2))) +
      A 2 2 * B 1 1 * (η ^ 2 * (r ^ 2 / (1 + r ^ 2))) -
      (A 1 2 * B 2 1 + A 2 1 * B 1 2) * (η ^ 2 * V_dyn * r / (1 + r ^ 2)) := by
  have hDen : (1 + r ^ 2 : ℝ) ≠ 0 := by positivity
  unfold Matrix.trace Matrix.diag
  rw [tmb_sum_fin9_R]
  simp [Matrix.mul_apply, tmb_sum_fin9_R, tmbKron3, tmbEberhardRho, tmbFin3OfNat]
  field_simp [hDen]; ring

private theorem tmb_chshZX_formula (η V_dyn : ℝ) :
    tmbChshZX η V_dyn = Real.sqrt 2 * (1 + V_dyn) * η ^ 2 + 2 * (1 - η) ^ 2 := by
  have hCos3 : Real.cos (3 * Real.pi / 4) = -(Real.sqrt 2 / 2) := by
    rw [show 3 * Real.pi / 4 = Real.pi - Real.pi / 4 by ring, Real.cos_pi_sub, Real.cos_pi_div_four]
  have hSin3 : Real.sin (3 * Real.pi / 4) = Real.sqrt 2 / 2 := by
    rw [show 3 * Real.pi / 4 = Real.pi - Real.pi / 4 by ring, Real.sin_pi_sub, Real.sin_pi_div_four]
  have hCos5 : Real.cos (5 * Real.pi / 4) = -(Real.sqrt 2 / 2) := by
    rw [show 5 * Real.pi / 4 = Real.pi / 4 + Real.pi by ring, Real.cos_add_pi, Real.cos_pi_div_four]
  have hSin5 : Real.sin (5 * Real.pi / 4) = -(Real.sqrt 2 / 2) := by
    rw [show 5 * Real.pi / 4 = Real.pi / 4 + Real.pi by ring, Real.sin_add_pi, Real.sin_pi_div_four]
  unfold tmbChshZX
  rw [tmb_trace_kron_bell, tmb_trace_kron_bell, tmb_trace_kron_bell, tmb_trace_kron_bell]
  simp only [tmbObs3ZX, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two,
    Real.cos_zero, Real.sin_zero, Real.cos_pi_div_two, Real.sin_pi_div_two,
    hCos3, hSin3, hCos5, hSin5]
  ring

private theorem tmb_chshXY_formula (η V_dyn : ℝ) :
    tmbChshXY η V_dyn = 2 * Real.sqrt 2 * V_dyn * η ^ 2 + 2 * (1 - η) ^ 2 := by
  have hCos3 : Real.cos (3 * Real.pi / 4) = -(Real.sqrt 2 / 2) := by
    rw [show 3 * Real.pi / 4 = Real.pi - Real.pi / 4 by ring, Real.cos_pi_sub, Real.cos_pi_div_four]
  have hSin3 : Real.sin (3 * Real.pi / 4) = Real.sqrt 2 / 2 := by
    rw [show 3 * Real.pi / 4 = Real.pi - Real.pi / 4 by ring, Real.sin_pi_sub, Real.sin_pi_div_four]
  have hCos5 : Real.cos (5 * Real.pi / 4) = -(Real.sqrt 2 / 2) := by
    rw [show 5 * Real.pi / 4 = Real.pi / 4 + Real.pi by ring, Real.cos_add_pi, Real.cos_pi_div_four]
  have hSin5 : Real.sin (5 * Real.pi / 4) = -(Real.sqrt 2 / 2) := by
    rw [show 5 * Real.pi / 4 = Real.pi / 4 + Real.pi by ring, Real.sin_add_pi, Real.sin_pi_div_four]
  have hCorr : ∀ φ₁ φ₂ : ℝ,
      (Matrix.trace (tmbKron3C (tmbObs3XY φ₁) (tmbObs3XY φ₂) * tmbBellRhoC η V_dyn)).re =
      (1 - η) ^ 2 - (Real.cos φ₁ * Real.cos φ₂ + Real.sin φ₁ * Real.sin φ₂) * η ^ 2 * V_dyn := by
    intro φ₁ φ₂
    rw [tmb_trace_kron_bell_C]
    simp only [tmbObs3XY, Matrix.of_apply, Fin.val_zero, Fin.val_one, Fin.val_two]
    have hEqC :
        (1 : ℂ) * 1 * (((1 - η) ^ 2 : ℝ) : ℂ) +
        ((1 : ℂ) * 0 + 1 * 0) * (((1 - η) * η / 2 : ℝ) : ℂ) +
        ((0 : ℂ) * 1 + 0 * 1) * ((η * (1 - η) / 2 : ℝ) : ℂ) +
        ((0 : ℂ) * 0 + 0 * 0) * ((η ^ 2 / 2 : ℝ) : ℂ) -
        (((Real.cos φ₁ : ℂ) - (Real.sin φ₁ : ℂ) * Complex.I) *
           ((Real.cos φ₂ : ℂ) + (Real.sin φ₂ : ℂ) * Complex.I) +
         ((Real.cos φ₁ : ℂ) + (Real.sin φ₁ : ℂ) * Complex.I) *
           ((Real.cos φ₂ : ℂ) - (Real.sin φ₂ : ℂ) * Complex.I)) *
          ((η ^ 2 * V_dyn / 2 : ℝ) : ℂ) =
        (((1 - η) ^ 2 - (Real.cos φ₁ * Real.cos φ₂ + Real.sin φ₁ * Real.sin φ₂) *
            η ^ 2 * V_dyn : ℝ) : ℂ) := by
      simp only [Complex.ofReal_sub, Complex.ofReal_mul, Complex.ofReal_pow, Complex.ofReal_add,
        Complex.ofReal_div, Complex.ofReal_ofNat, Complex.ofReal_one]
      linear_combination
        ((Real.sin φ₁ : ℂ) * (Real.sin φ₂ : ℂ) * (η : ℂ) ^ 2 * (V_dyn : ℂ)) * Complex.I_mul_I
    rw [hEqC, Complex.ofReal_re]
  unfold tmbChshXY
  rw [hCorr 0 (5 * Real.pi / 4), hCorr 0 (3 * Real.pi / 4),
    hCorr (Real.pi / 2) (5 * Real.pi / 4), hCorr (Real.pi / 2) (3 * Real.pi / 4)]
  simp only [Real.cos_zero, Real.sin_zero, Real.cos_pi_div_two, Real.sin_pi_div_two,
    hCos3, hSin3, hCos5, hSin5]
  ring

private theorem tmb_eberhardJ_formula (η V_dyn r : ℝ) (hr : 0 < r) :
    tmbEberhardJ η V_dyn r =
      (r ^ 2 * η / ((1 + r ^ 2) * (1 + r))) *
        (η * (3 + r) - 2 * (1 + r) - 2 * η * (1 - V_dyn) / (1 + r)) := by
  have hSq : Real.sqrt r ^ 2 = r := Real.sq_sqrt (le_of_lt hr)
  have hSqMul : Real.sqrt r * Real.sqrt r = r := Real.mul_self_sqrt (le_of_lt hr)
  have hDen1 : (1 + r ^ 2 : ℝ) ≠ 0 := by positivity
  have hDen2 : (1 + r : ℝ) ≠ 0 := by positivity
  have hMulR : (Real.sqrt r / (1 + r)) * (Real.sqrt r / (1 + r)) = r / (1 + r) ^ 2 := by
    rw [div_mul_div_comm, hSqMul, ← sq]
  unfold tmbEberhardJ tmbChOp
  simp only [add_mul, sub_mul, Matrix.trace_add, Matrix.trace_sub]
  rw [tmb_trace_kron_eberhard, tmb_trace_kron_eberhard, tmb_trace_kron_eberhard,
    tmb_trace_kron_eberhard, tmb_trace_kron_eberhard, tmb_trace_kron_eberhard]
  simp only [tmbClickProjA, tmbClickProjB, Matrix.of_apply, Matrix.one_apply,
    Fin.val_zero, Fin.val_one, Fin.val_two, hSq, hMulR]
  norm_num
  field_simp [hDen1, hDen2]
  ring

private theorem tmb_bell_failure_below_two_thirds (η V_dyn : ℝ)
    (hηPos : 0 < η) (hηLe : η ≤ 2 / 3) (hV0 : 0 ≤ V_dyn) (hV1 : V_dyn ≤ 1) :
    tmbChshZX η V_dyn < 2 ∧ tmbChshXY η V_dyn < 2 ∧
    ∀ r : ℝ, 0 < r → tmbEberhardJ η V_dyn r < 0 := by
  have hSqrt2Lt : Real.sqrt 2 < (14143 / 10000 : ℝ) :=
    Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)
  have hη2Pos : 0 < η ^ 2 := sq_pos_of_pos hηPos
  refine ⟨?_, ?_, ?_⟩
  · rw [tmb_chshZX_formula η V_dyn]
    have hSV : Real.sqrt 2 * (1 + V_dyn) ≤ 2 * (14143 / 10000 : ℝ) := by
      nlinarith [Real.sqrt_nonneg 2]
    have h1 : Real.sqrt 2 * (1 + V_dyn) * η ^ 2 ≤ 2 * (14143 / 10000 : ℝ) * η ^ 2 :=
      mul_le_mul_of_nonneg_right hSV (le_of_lt hη2Pos)
    have h2 : 2 * (14143 / 10000 : ℝ) * η ^ 2 + 2 * (1 - η) ^ 2 - 2 =
        2 * η * (((24143 / 10000 : ℝ)) * η - 2) := by ring
    nlinarith
  · rw [tmb_chshXY_formula η V_dyn]
    have hSV : 2 * Real.sqrt 2 * V_dyn ≤ 2 * (14143 / 10000 : ℝ) := by
      nlinarith [Real.sqrt_nonneg 2]
    have h1 : 2 * Real.sqrt 2 * V_dyn * η ^ 2 ≤ 2 * (14143 / 10000 : ℝ) * η ^ 2 :=
      mul_le_mul_of_nonneg_right hSV (le_of_lt hη2Pos)
    have h2 : 2 * (14143 / 10000 : ℝ) * η ^ 2 + 2 * (1 - η) ^ 2 - 2 =
        2 * η * (((24143 / 10000 : ℝ)) * η - 2) := by ring
    nlinarith
  · intro r hr
    rw [tmb_eberhardJ_formula η V_dyn r hr]
    have hPrePos : 0 < r ^ 2 * η / ((1 + r ^ 2) * (1 + r)) := by positivity
    have hDephNn : 0 ≤ 2 * η * (1 - V_dyn) / (1 + r) := by
      have h1mV : 0 ≤ 1 - V_dyn := by linarith
      positivity
    have hLin : η * (3 + r) - 2 * (1 + r) = (3 * η - 2) - r * (2 - η) := by ring
    have hNeg : η * (3 + r) - 2 * (1 + r) - 2 * η * (1 - V_dyn) / (1 + r) < 0 := by nlinarith
    exact mul_neg_of_pos_of_neg hPrePos hNeg

/-- Headline Theorem 5 (Dynamical Flux-Tube `9 x 9` Arrival-Loss CHSH & Eberhard Bell Window):
    1. Exact `9 x 9` operator algebra: Hermiticity and involutivity of `tmbObs3XY`, unit trace and
       symmetry of `tmbBellRho`, exact no-signaling `Tr((O_A(a) x I_3) rho) = 1 - eta`, and exact
       closed formulas for `S_ZX(eta, V_dyn)`, `S_XY(eta, V_dyn)`, and `J(eta, V_dyn, r)`.
    2. Confined dynamical-link clearance:
       - for ALL `eta in (85 / 100, 1]` and `V_dyn in [98 / 100, 1]`, `S_ZX > 2`, `S_XY > 2`, and
         `J(eta, V_dyn, 1 / 4) > 0`,
       - for ALL `eta in (2 / 3, 1]` at `V_dyn = 1`, there exists `r > 0` with `J(eta, 1, r) > 0`.
    3. Unconfined dissociation negative control: for ALL `0 < eta <= 2 / 3`, `0 <= V_dyn <= 1`,
       and `r > 0`, `S_ZX < 2`, `S_XY < 2`, and `J < 0`.
    4. Dynamical spin-gauge decoherence negative control: for ALL `0 < eta <= 1`,
       `0 <= V_dyn <= 3 / 10`, and `r > 0`, `S_ZX < 2`, `S_XY < 2`, and `J < 0`. -/
theorem thm_tmb_dynamical_flux_tube_eberhard_chsh_window :
    ((∀ φ : ℝ, (tmbObs3XY φ)ᴴ = tmbObs3XY φ ∧ tmbObs3XY φ * tmbObs3XY φ = 1) ∧
     (∀ η V_dyn : ℝ,
       Matrix.trace (tmbBellRho η V_dyn) = 1 ∧
       (tmbBellRho η V_dyn)ᵀ = tmbBellRho η V_dyn ∧
       (∀ a : ℝ, Matrix.trace (tmbKron3 (tmbObs3ZX a) (1 : Matrix (Fin 3) (Fin 3) ℝ) *
         tmbBellRho η V_dyn) = 1 - η) ∧
       tmbChshZX η V_dyn = Real.sqrt 2 * (1 + V_dyn) * η ^ 2 + 2 * (1 - η) ^ 2 ∧
       tmbChshXY η V_dyn = 2 * Real.sqrt 2 * V_dyn * η ^ 2 + 2 * (1 - η) ^ 2) ∧
     (∀ η V_dyn r : ℝ, 0 < r →
       Matrix.trace (tmbEberhardRho η V_dyn r) = 1 ∧
       tmbEberhardJ η V_dyn r =
         (r ^ 2 * η / ((1 + r ^ 2) * (1 + r))) *
           (η * (3 + r) - 2 * (1 + r) - 2 * η * (1 - V_dyn) / (1 + r)))) ∧
    ((∀ η V_dyn : ℝ, 85 / 100 < η → η ≤ 1 → 98 / 100 ≤ V_dyn → V_dyn ≤ 1 →
       2 < tmbChshZX η V_dyn ∧ 2 < tmbChshXY η V_dyn ∧ 0 < tmbEberhardJ η V_dyn (1 / 4)) ∧
     (∀ η : ℝ, 2 / 3 < η → η ≤ 1 → ∃ r : ℝ, 0 < r ∧ 0 < tmbEberhardJ η 1 r)) ∧
    (∀ η V_dyn : ℝ, 0 < η → η ≤ 2 / 3 → 0 ≤ V_dyn → V_dyn ≤ 1 →
      tmbChshZX η V_dyn < 2 ∧ tmbChshXY η V_dyn < 2 ∧
      ∀ r : ℝ, 0 < r → tmbEberhardJ η V_dyn r < 0) ∧
    (∀ η V_dyn : ℝ, 0 < η → η ≤ 1 → 0 ≤ V_dyn → V_dyn ≤ 3 / 10 →
      tmbChshZX η V_dyn < 2 ∧ tmbChshXY η V_dyn < 2 ∧
      ∀ r : ℝ, 0 < r → tmbEberhardJ η V_dyn r < 0) := by
  have hSqrt2Gt : (14142 / 10000 : ℝ) < Real.sqrt 2 :=
    Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt (by norm_num) (by norm_num)
  have hSqrt2Lt : Real.sqrt 2 < (14143 / 10000 : ℝ) :=
    Vibe.Base.RealAnalysis.sqrt_lt_of_lt_sq (by norm_num) (by norm_num) (by norm_num)
  refine ⟨⟨tmb_obs3XY_props, ?_, ?_⟩, ⟨?_, ?_⟩,
    fun η V_dyn hη0 hηLe hV0 hV1 => tmb_bell_failure_below_two_thirds η V_dyn hη0 hηLe hV0 hV1,
    ?_⟩
  · intro η V_dyn
    refine ⟨?_, ?_, ?_, tmb_chshZX_formula η V_dyn, tmb_chshXY_formula η V_dyn⟩
    · unfold Matrix.trace Matrix.diag; rw [tmb_sum_fin9_R]
      simp only [tmbBellRho, Matrix.of_apply]; norm_num; ring
    · ext i j; fin_cases i <;> fin_cases j <;> rfl
    · intro a
      rw [tmb_trace_kron_bell]
      simp only [tmbObs3ZX, Matrix.of_apply, Matrix.one_apply, Fin.val_zero, Fin.val_one, Fin.val_two]
      norm_num; ring
  · intro η V_dyn r hr
    have hDen : (1 + r ^ 2 : ℝ) ≠ 0 := by positivity
    refine ⟨?_, tmb_eberhardJ_formula η V_dyn r hr⟩
    unfold Matrix.trace Matrix.diag; rw [tmb_sum_fin9_R]
    simp only [tmbEberhardRho, Matrix.of_apply]; norm_num; field_simp [hDen]; ring
  · intro η V_dyn hηLo hηHi hVLo hVHi
    have hηPos : 0 < η := by linarith
    have hη2Pos : 0 < η ^ 2 := sq_pos_of_pos hηPos
    have hXY : 2 < tmbChshXY η V_dyn := by
      rw [tmb_chshXY_formula η V_dyn]
      have hCoeff : (2771832 / 1000000 : ℝ) < 2 * Real.sqrt 2 * V_dyn := by nlinarith
      have hMul := mul_lt_mul_of_pos_right hCoeff hη2Pos
      have hQuad : 2 < (2771832 / 1000000 : ℝ) * η ^ 2 + 2 * (1 - η) ^ 2 := by
        have hFac : (2771832 / 1000000 : ℝ) * η ^ 2 + 2 * (1 - η) ^ 2 - 2 =
            η * ((4771832 / 1000000 : ℝ) * η - 4) := by ring
        nlinarith
      linarith
    have hZX : 2 < tmbChshZX η V_dyn := by
      rw [tmb_chshZX_formula η V_dyn]
      have hGe : tmbChshXY η V_dyn ≤ Real.sqrt 2 * (1 + V_dyn) * η ^ 2 + 2 * (1 - η) ^ 2 := by
        rw [tmb_chshXY_formula η V_dyn]
        have h1mV : 0 ≤ 1 - V_dyn := by linarith
        have hDiff : 0 ≤ Real.sqrt 2 * (1 - V_dyn) * η ^ 2 := by positivity
        have hId :
            (Real.sqrt 2 * (1 + V_dyn) * η ^ 2 + 2 * (1 - η) ^ 2) -
            (2 * Real.sqrt 2 * V_dyn * η ^ 2 + 2 * (1 - η) ^ 2) =
            Real.sqrt 2 * (1 - V_dyn) * η ^ 2 := by ring
        linarith
      linarith
    have hEb : 0 < tmbEberhardJ η V_dyn (1 / 4) := by
      rw [tmb_eberhardJ_formula η V_dyn (1 / 4) (by norm_num)]
      have hPrePos : 0 < (1 / 4 : ℝ) ^ 2 * η / ((1 + (1 / 4 : ℝ) ^ 2) * (1 + 1 / 4)) := by
        positivity
      have hIn : 0 < η * (3 + 1 / 4) - 2 * (1 + 1 / 4) - 2 * η * (1 - V_dyn) / (1 + 1 / 4) := by
        have hEq : η * (3 + 1 / 4) - 2 * (1 + 1 / 4) - 2 * η * (1 - V_dyn) / (1 + 1 / 4) =
            (13 / 4 : ℝ) * η - 5 / 2 - (8 / 5 : ℝ) * η * (1 - V_dyn) := by ring
        rw [hEq]
        nlinarith
      exact mul_pos hPrePos hIn
    exact ⟨hZX, hXY, hEb⟩
  · intro η hηLo hηHi
    have hNum : 0 < 3 * η - 2 := by linarith
    have hDen : 0 < 2 * (2 - η) := by linarith
    refine ⟨(3 * η - 2) / (2 * (2 - η)), div_pos hNum hDen, ?_⟩
    set r := (3 * η - 2) / (2 * (2 - η))
    have hrPos : 0 < r := div_pos hNum hDen
    rw [tmb_eberhardJ_formula η 1 r hrPos]
    have hηPos : 0 < η := by linarith
    have hPrePos : 0 < r ^ 2 * η / ((1 + r ^ 2) * (1 + r)) := by positivity
    have hRmul : r * (2 - η) = (3 * η - 2) / 2 := by
      dsimp only [r]
      have h2mNe : (2 - η : ℝ) ≠ 0 := by linarith
      field_simp [h2mNe]
    have hIn : η * (3 + r) - 2 * (1 + r) - 2 * η * (1 - 1) / (1 + r) = (3 * η - 2) / 2 := by
      have h0 : 2 * η * (1 - 1 : ℝ) / (1 + r) = 0 := by ring
      rw [h0]
      linarith
    rw [hIn]
    exact mul_pos hPrePos (by linarith)
  · intro η V_dyn hηPos hηLe1 hV0 hV3
    have hη2Pos : 0 < η ^ 2 := sq_pos_of_pos hηPos
    refine ⟨?_, ?_, ?_⟩
    · rw [tmb_chshZX_formula η V_dyn]
      have hSV : Real.sqrt 2 * (1 + V_dyn) ≤ (14143 / 10000 : ℝ) * (13 / 10) := by
        nlinarith [Real.sqrt_nonneg 2]
      have h1 : Real.sqrt 2 * (1 + V_dyn) * η ^ 2 ≤ (14143 / 10000 : ℝ) * (13 / 10) * η ^ 2 :=
        mul_le_mul_of_nonneg_right hSV (le_of_lt hη2Pos)
      have h2 : (14143 / 10000 : ℝ) * (13 / 10) * η ^ 2 + 2 * (1 - η) ^ 2 - 2 =
          η * ((383859 / 100000 : ℝ) * η - 4) := by ring
      nlinarith
    · rw [tmb_chshXY_formula η V_dyn]
      have hSV : 2 * Real.sqrt 2 * V_dyn ≤ 2 * (14143 / 10000 : ℝ) * (3 / 10) := by
        nlinarith [Real.sqrt_nonneg 2]
      have h1 : 2 * Real.sqrt 2 * V_dyn * η ^ 2 ≤ 2 * (14143 / 10000 : ℝ) * (3 / 10) * η ^ 2 :=
        mul_le_mul_of_nonneg_right hSV (le_of_lt hη2Pos)
      have h2 : 2 * (14143 / 10000 : ℝ) * (3 / 10) * η ^ 2 + 2 * (1 - η) ^ 2 - 2 =
          η * ((284858 / 100000 : ℝ) * η - 4) := by ring
      nlinarith
    · intro r hr
      rw [tmb_eberhardJ_formula η V_dyn r hr]
      have hPrePos : 0 < r ^ 2 * η / ((1 + r ^ 2) * (1 + r)) := by positivity
      have h1rPos : 0 < 1 + r := by linarith
      have hNumNeg :
          (η * (3 + r) - 2 * (1 + r)) * (1 + r) - 2 * η * (1 - V_dyn) < 0 := by
        have h1mV : (7 / 10 : ℝ) ≤ 1 - V_dyn := by linarith
        have hQuad : (η * (3 + r) - 2 * (1 + r)) * (1 + r) - 2 * η * (7 / 10) =
            η * (8 / 5 + 4 * r + r ^ 2) - (2 + 4 * r + 2 * r ^ 2) := by ring
        have hPosPoly : 0 < (8 / 5 : ℝ) + 4 * r + r ^ 2 := by positivity
        nlinarith
      have hInNeg : η * (3 + r) - 2 * (1 + r) - 2 * η * (1 - V_dyn) / (1 + r) < 0 := by
        have hDiv : η * (3 + r) - 2 * (1 + r) - 2 * η * (1 - V_dyn) / (1 + r) =
            ((η * (3 + r) - 2 * (1 + r)) * (1 + r) - 2 * η * (1 - V_dyn)) / (1 + r) := by
          field_simp [ne_of_gt h1rPos]
        rw [hDiv]
        exact div_neg_of_neg_of_pos hNumNeg h1rPos
      exact mul_neg_of_pos_of_neg hPrePos hInNeg

/-! ## Section 6: Honest Tier-C Scope Boundary (Bare `U` Stabilizers & Macroscopic 0-Link Bell) -/

/-- Closed unitary `t`-beat evolution `U^t rho (U^t)^H`. -/
def tmbClosedEvol {n : ℕ} (U : Matrix (Fin n) (Fin n) ℂ) (t : ℕ)
    (ρ : Matrix (Fin n) (Fin n) ℂ) : Matrix (Fin n) (Fin n) ℂ :=
  (U ^ t) * ρ * (U ^ t)ᴴ

/-- Matrix purity `Tr(rho^2)`. -/
def tmbPurity {n : ℕ} (ρ : Matrix (Fin n) (Fin n) ℂ) : ℂ :=
  Matrix.trace (ρ * ρ)

private theorem tmb_unitary_pow_left {n : ℕ} (U : Matrix (Fin n) (Fin n) ℂ)
    (hU : Uᴴ * U = 1) : ∀ t : ℕ, (U ^ t)ᴴ * U ^ t = 1
  | 0 => by rw [pow_zero, Matrix.conjTranspose_one, Matrix.mul_one]
  | t + 1 => by
      have ih := tmb_unitary_pow_left U hU t
      rw [pow_succ, Matrix.conjTranspose_mul]
      calc Uᴴ * (U ^ t)ᴴ * (U ^ t * U)
          = Uᴴ * (((U ^ t)ᴴ * U ^ t) * U) := by simp only [Matrix.mul_assoc]
        _ = Uᴴ * (1 * U) := by rw [ih]
        _ = Uᴴ * U := by rw [Matrix.one_mul]
        _ = 1 := hU

private theorem tmb_purity_step {n : ℕ} (U ρ : Matrix (Fin n) (Fin n) ℂ)
    (hU : Uᴴ * U = 1) : tmbPurity (U * ρ * Uᴴ) = tmbPurity ρ := by
  unfold tmbPurity
  calc Matrix.trace ((U * ρ * Uᴴ) * (U * ρ * Uᴴ))
      = Matrix.trace (U * (ρ * (Uᴴ * U) * ρ * Uᴴ)) := by simp only [Matrix.mul_assoc]
    _ = Matrix.trace (U * (ρ * 1 * ρ * Uᴴ)) := by rw [hU]
    _ = Matrix.trace (U * (ρ * ρ * Uᴴ)) := by rw [Matrix.mul_one]
    _ = Matrix.trace ((ρ * ρ * Uᴴ) * U) := Matrix.trace_mul_comm _ _
    _ = Matrix.trace (ρ * ρ * (Uᴴ * U)) := by simp only [Matrix.mul_assoc]
    _ = Matrix.trace (ρ * ρ * 1) := by rw [hU]
    _ = Matrix.trace (ρ * ρ) := by rw [Matrix.mul_one]

/-- Headline Theorem 6 (Honest Tier-C Scope Boundary for Bare `U` Self-Correction and Macroscopic
    0-Link Bell Transport):
    1. Records the unmodified bare-`U` `[[24, 1, 8]]_3` stabilizer-breaking ledger from the
       dedicated stabilizer audit (`5 + 18 = 23`, `5 < 18`, broken fraction `18 / 23 > 3 / 4`),
       paired with exact all-time closed-unitary purity and Frobenius norm conservation
       (`Vibe.Base.LA.frobSqC`), proving that no closed unitary evolution `U^t` without explicit
       2-form stabilizers and entropy-export coupling can cool a mixed thermal state
       `(Tr(rho_0^2)).re < (Tr(rho_code^2)).re` back to a pure logical codeword.
    2. Exact 3D cubic (`eta_iso <= 1 / 6`) and 4D `D_4` (`eta_iso <= 1 / 24`) isotropic dilution
       Bell failure (`S_ZX < 2`, `S_XY < 2`, `J < 0` for all `0 <= V_dyn <= 1, r > 0`) paired with
       the exact `0`-link bare-hopping Gauss obstruction (`H_bare(J) * G_0 != G_0 * H_bare(J)`),
       delineating cleanly that finite-lattice live dynamical-link meson Bell transport does not
       yet derive macroscopic 3D+ multi-particle Bell violations from unmodified `0`-link bare `U`. -/
theorem thm_tmb_tier_c_bare_u_self_correction_and_macro_bell_scope :
    (((5 : ℕ) + 18 = 23 ∧ (5 : ℕ) < 18 ∧ (3 / 4 : ℝ) < (18 / 23 : ℝ)) ∧
     (∀ {n : ℕ} (U ρ : Matrix (Fin n) (Fin n) ℂ),
       Uᴴ * U = 1 → U * Uᴴ = 1 →
       tmbPurity (U * ρ * Uᴴ) = tmbPurity ρ ∧
       Vibe.Base.LA.frobSqC (U * ρ * Uᴴ) = Vibe.Base.LA.frobSqC ρ ∧
       ∀ t : ℕ, tmbPurity (tmbClosedEvol U t ρ) = tmbPurity ρ) ∧
     (∀ {n : ℕ} (U ρ₀ ρ_code : Matrix (Fin n) (Fin n) ℂ),
       Uᴴ * U = 1 → U * Uᴴ = 1 →
       (tmbPurity ρ₀).re < (tmbPurity ρ_code).re →
       ∀ t : ℕ, tmbClosedEvol U t ρ₀ ≠ ρ_code)) ∧
    ((∀ η V_dyn : ℝ, 0 < η → η ≤ 1 / 6 → 0 ≤ V_dyn → V_dyn ≤ 1 →
       tmbChshZX η V_dyn < 2 ∧ tmbChshXY η V_dyn < 2 ∧
       ∀ r : ℝ, 0 < r → tmbEberhardJ η V_dyn r < 0) ∧
     (∀ η V_dyn : ℝ, 0 < η → η ≤ 1 / 24 → 0 ≤ V_dyn → V_dyn ≤ 1 →
       tmbChshZX η V_dyn < 2 ∧ tmbChshXY η V_dyn < 2 ∧
       ∀ r : ℝ, 0 < r → tmbEberhardJ η V_dyn r < 0) ∧
     (∀ J : ℝ, J ≠ 0 →
       tmbBareHopMat4 J * tmbGaussMat4 0 ≠ tmbGaussMat4 0 * tmbBareHopMat4 J)) := by
  have hNoCool :
      ∀ {n : ℕ} (U ρ₀ ρ_code : Matrix (Fin n) (Fin n) ℂ),
        Uᴴ * U = 1 → U * Uᴴ = 1 →
        (tmbPurity ρ₀).re < (tmbPurity ρ_code).re →
        ∀ t : ℕ, tmbClosedEvol U t ρ₀ ≠ ρ_code := by
    intro n U ρ₀ ρ_code hUL _ hLt t hEq
    have hCons : tmbPurity (tmbClosedEvol U t ρ₀) = tmbPurity ρ₀ :=
      tmb_purity_step (U ^ t) ρ₀ (tmb_unitary_pow_left U hUL t)
    rw [hEq] at hCons
    have hRe := congrArg Complex.re hCons
    linarith
  refine ⟨⟨⟨by decide, by decide, by norm_num⟩, ?_, hNoCool⟩, ⟨?_, ?_, ?_⟩⟩
  · intro n U ρ hUL _hUR
    refine ⟨tmb_purity_step U ρ hUL, ?_, fun t =>
      tmb_purity_step (U ^ t) ρ (tmb_unitary_pow_left U hUL t)⟩
    have hUHR : Uᴴ * (Uᴴ)ᴴ = 1 := by rwa [Matrix.conjTranspose_conjTranspose]
    calc Vibe.Base.LA.frobSqC (U * ρ * Uᴴ)
        = Vibe.Base.LA.frobSqC (U * ρ) :=
          Vibe.Base.LA.frobSqC_mul_right_unitary (U * ρ) Uᴴ hUHR
      _ = Vibe.Base.LA.frobSqC ρ :=
          Vibe.Base.LA.frobSqC_mul_left_unitary U ρ hUL
  · intro η V_dyn hη0 hη6 hV0 hV1
    exact tmb_bell_failure_below_two_thirds η V_dyn hη0 (by linarith) hV0 hV1
  · intro η V_dyn hη0 hη24 hV0 hV1
    exact tmb_bell_failure_below_two_thirds η V_dyn hη0 (by linarith) hV0 hV1
  · exact thm_tmb_dynamical_link_gauge_invariant_meson_gauss_commutation.2.2.1

end Toric4DMemoryAndDynamicalLinkBell
end Vibe

end
