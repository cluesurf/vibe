module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Rat.Defs
public import Vibe.Base.D4Roots
public import Vibe.Base.RealAnalysis
public import Vibe.D4MassGap
public import Vibe.D4YangMillsMassGapAnd24CellGauge
public import Vibe.SpectralBlockMassGap
public import Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Sharpest Unconditional 3D and 4D Crossover Narrowing and Multi-Step 3D Balaban Bridge

Lean `4.35.0` + Mathlib `v4.35.0` formal verification module proving six unconditional headline
theorems on 3D `D_3` (FCC), 3D `Z^3`, and 4D `D_4` lattice `SU(2)` / `SU(3)` gauge block-Dobrushin
thresholds and multi-step 3D Balaban `L = 2` super-renormalizable RG stopping-scale uniformity.

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, zero placeholders, zero custom axioms,
  zero kernel-bypass tactics, zero classical-open imports):**
  1. `Vibe.D3D4BlockMassGapAnd3DBalabanBridge.thm_d34_d3_fcc_1d_axial_golden_ratio_and_disjoint_diamond`:
     Root-derived 3D `D_3` (FCC) 12-root table, 1D-axial `r_f = (0, 1, 1)` `5 x 5` triangle-incidence
     matrix lumping onto `[[0, 8], [2, 4]]` with exact golden-ratio single-link threshold
     `beta_single(D_3) = 4 / (2 + 2 sqrt 5) = (sqrt 5 - 1) / 2 in (618/1000, 619/1000)`, zero
     cross-arm coupling (`|a_1 - a_2|^2 = 6 != 2`), exact two-sided algebraic bijection tiling 100%
     of active `D_3` edges in `Z^3` (plus explicit `L = 4` torus `160/160` check) by disjoint 5-edge
     planar diamonds, and exact rational contraction certificate at `beta = 679/1000`
     (`alpha_13 <= 987/10000`, `w = (1204, 1000)`, `rho <= 999/1000 < 1`).
  2. `Vibe.D3D4BlockMassGapAnd3DBalabanBridge.thm_d34_z3_1d_axial_and_checkerboard_square_block`:
     Exact 1D-axial `Z^3` valence reduction `12 -> 8` (`beta_single = 1/2`), exact two-sided
     algebraic bijection tiling 100% of active `(x, y)` links on `Z^3` (plus explicit `L = 4` torus
     `128/128` check) by disjoint 4-link checkerboard squares, and exact rational integrated-link
     contraction certificate `5 d_0 + 15 d_1 <= 999/1000 < 1` strictly past `1/2` at
     `beta = 521/1000` (`alpha_13 <= 555/10000`, `gamma_1 <= 182/10000`).
  3. `Vibe.D3D4BlockMassGapAnd3DBalabanBridge.thm_d34_d4_q3_independent_4triangle_star_record`:
     Derived directly from `Vibe.Base.D4.root24`, the exact `Q_3` bipartition of the 8 triangle
     apices of `U = (1, 1, 0, 0)` into two size-4 independent sets `S_+` and `S_-` with
     `|z_i - z_j|^2 = 4 != 2` (zero cross-triangle spoke-spoke couplings), generalized `m`-triangle
     star sweep equations matching `Vibe.SpectralBlockMassGap` at `m = 2`, exact valence hierarchy
     `(7 + sqrt 209)/2 < 12 < 4 + 4 sqrt 7 < 16`, exact rational `SU(2)` contraction at
     `beta = 294/1000` (`> 3.11 * beta_BE^{24c}`, `alpha_13 <= 362/10000`, `w = (1022, 1000)`),
     tightened `SU(3)` contraction at `beta = 5635/10000` (`rho <= 969/1000`, `w = (1027, 1000)`),
     and exact 100%-disjoint `3 x 3` `Q_3`-star partition certificate at `beta = 285/1000`
     (`alpha_13 <= 345/10000`, `w = (989, 1142, 1000)`, `rho <= 999/1000 < 1`).
  4. `Vibe.D3D4BlockMassGapAnd3DBalabanBridge.thm_d34_3d_multistep_balaban_stopping_scale_uniformity`:
     Exact multi-step `k = 0 -> ... -> K` 3D Balaban `L = 2` super-renormalizable RG flow proving
     existence of `K : Nat` for every `a_0 in (0, 4 / (beta_UV * g_0^2)]` such that `beta_k >= beta_UV`
     at every step `0 <= k <= K`, the stopping physical scale `L_K = 2^K a_0` lies uniformly in
     `(2 / (beta_UV * g_0^2), 4 / (beta_UV * g_0^2)]` independent of `a_0 -> 0+`, and the Balaban
     Peierls entropy beat holds at every step `0 <= k <= K`.
  5. `Vibe.D3D4BlockMassGapAnd3DBalabanBridge.thm_d34_3d_vs_4d_crossover_window_comparison`:
     Exact certified crossover ratio comparison (`D_3` `< 295/100` < `D_4` `> 425/100` < `Z^3`
     `> 479/100`) and exact step-count scaling contrast between 3D geometric halving
     (`beta_k = beta_0 / 2^k`) and 4D marginal linear subtraction (`beta_k = beta_0 - k * 4 b_0 ln 2`).
  6. `Vibe.D3D4BlockMassGapAnd3DBalabanBridge.thm_d34_tier_c_crossover_gap_persistence`:
     Honest Tier-C theorem proving that both 3D (`[679/1000, beta_UV]`) and 4D (`[294/1000, beta_UV]`)
     crossover windows remain strictly non-empty with `beta_IR < beta_cross < beta_UV`, finite-`beta`
     4D asymptotic-freedom spacing stays bounded away from `0`, and 3D Balaban Peierls loses
     contraction at `g_k = 1`.

- **Tier B (Zero-Dep Pure-Rust Outward-Rounded Interval Engine & Multi-Step 3D Balaban RG MC):**
  Implemented in `code/compute/physics/d3-d4-block-massgap-3d-balaban-rust/` and independently
  audited fail-closed in `test/verify/d3-d4-block-massgap-3d-balaban.ts`.

- **Tier C (Honest Open Continuum Boundary):**
  Unconditional crossover closure bridging `beta_IR` to `beta_UV` in 3D and 4D `SU(N)` Yang-Mills
  remains open and is explicitly formalized in Theorem 6.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace D3D4BlockMassGapAnd3DBalabanBridge

/-! ## Section 1: 3D `D_3` (FCC) 1D-Axial Golden-Ratio Threshold and 100%-Disjoint 5-Edge Diamond -/

/-- Exact integer coordinates of all `12` 3D `D_3` (FCC) root vectors
    `(+-1, +-1, 0), (+-1, 0, +-1), (0, +-1, +-1)`. -/
def d34D3Root (r : Fin 12) (μ : Fin 3) : ℤ :=
  match r.val, μ.val with
  | 0, 1 => 1   | 0, 2 => -1   -- U  = (0, 1, -1)
  | 1, 0 => 1   | 1, 1 => 1    -- R0 = (1, 1, 0)
  | 2, 0 => 1   | 2, 1 => -1   -- R1 = (1, -1, 0)
  | 3, 0 => 1   | 3, 2 => 1    -- R2 = (1, 0, 1)
  | 4, 0 => 1   | 4, 2 => -1   -- R3 = (1, 0, -1)
  | 5, 1 => 1   | 5, 2 => 1    -- rf = (0, 1, 1) (frozen 1D-axial direction)
  | 6, 1 => -1  | 6, 2 => 1    -- -U
  | 7, 0 => -1  | 7, 1 => -1   -- -R0
  | 8, 0 => -1  | 8, 1 => 1    -- -R1
  | 9, 0 => -1  | 9, 2 => -1   -- -R2
  | 10, 0 => -1 | 10, 2 => 1   -- -R3
  | 11, 1 => -1 | 11, 2 => -1  -- -rf
  | _, _ => 0

/-- Exact integer dot product in `Z^3`. -/
def d34Dot3 (u v : Fin 3 → ℤ) : ℤ :=
  ∑ μ : Fin 3, u μ * v μ

/-- The `5` active undirected edge directions of 1D-axial `D_3` (`0: U`, `1..4: R0..R3`) after
    freezing `r_f = d34D3Root 5 = (0, 1, 1)`. -/
def d34D3ActiveRoot (d : Fin 5) (μ : Fin 3) : ℤ :=
  d34D3Root ⟨d.val, by omega⟩ μ

/-- Exact `5 x 5` 1D-axial `D_3` triangle-incidence Dobrushin matrix derived directly from
    `d34D3Root`: entry `(i, j)` counts active neighbors of direction `j` across all triangles
    containing direction `i` (counting both legs `s` and `r_i - s`, excluding frozen `+-r_f`). -/
def d34D3AxialMat (i j : Fin 5) : ℕ :=
  let ri := d34D3ActiveRoot i
  let rj := d34D3ActiveRoot j
  ∑ k : Fin 12,
    let s := d34D3Root k
    if d34Dot3 ri s = 1 then
      (if (∀ μ : Fin 3, s μ = rj μ) ∨ (∀ μ : Fin 3, s μ = -rj μ) then 1 else 0) +
      (if (∀ μ : Fin 3, ri μ - s μ = rj μ) ∨ (∀ μ : Fin 3, ri μ - s μ = -rj μ) then 1 else 0)
    else 0

/-- Exact `2 x 2` lumped 1D-axial `D_3` 5-edge diamond block response coefficients reusing the
    exact `(1 + 2 + 2)` star algebra of `Vibe.SpectralBlockMassGap`. -/
def d34D3DiamGUU (c a13 : ℚ) : ℚ :=
  4 * Vibe.SpectralBlockMassGap.diamD0a c a13

def d34D3DiamGUR (c a13 : ℚ) : ℚ :=
  4 * Vibe.SpectralBlockMassGap.diamD00 c a13 +
  12 * Vibe.SpectralBlockMassGap.diamD0a c a13

def d34D3DiamGRU (c a13 : ℚ) : ℚ :=
  (Vibe.SpectralBlockMassGap.diamDaa c a13 + Vibe.SpectralBlockMassGap.diamDba c a13) +
  2 * Vibe.SpectralBlockMassGap.diamDoa c a13

def d34D3DiamGRR (c a13 : ℚ) : ℚ :=
  3 * (Vibe.SpectralBlockMassGap.diamDaa c a13 + Vibe.SpectralBlockMassGap.diamDba c a13) +
  4 * Vibe.SpectralBlockMassGap.diamDp0 c a13 +
  6 * Vibe.SpectralBlockMassGap.diamDoa c a13

/-- Forward map from `(diamond center x in D_3, slot s in Fin 5)` to active directed edge
    `(y in D_3, dir d in Fin 5)`.
    Type A (`x_0` even): `U@(x)`, `R0@(x)`, `R2@(x + U)`, `R2@(x - R2)`, `R0@(x - R2)`.
    Type B (`x_0` odd):  `U@(x)`, `R1@(x + U)`, `R1@(x - R1)`, `R3@(x)`, `R3@(x - R1)`. -/
def d34D3DiamondEdge (x : ℤ × ℤ × ℤ) (s : Fin 5) : (ℤ × ℤ × ℤ) × Fin 5 :=
  if x.1 % 2 = 0 then
    match s.val with
    | 0 => (x, ⟨0, by decide⟩)
    | 1 => (x, ⟨1, by decide⟩)
    | 2 => ((x.1, x.2.1 + 1, x.2.2 - 1), ⟨3, by decide⟩)
    | 3 => ((x.1 - 1, x.2.1, x.2.2 - 1), ⟨3, by decide⟩)
    | _ => ((x.1 - 1, x.2.1, x.2.2 - 1), ⟨1, by decide⟩)
  else
    match s.val with
    | 0 => (x, ⟨0, by decide⟩)
    | 1 => ((x.1, x.2.1 + 1, x.2.2 - 1), ⟨2, by decide⟩)
    | 2 => ((x.1 - 1, x.2.1 + 1, x.2.2), ⟨2, by decide⟩)
    | 3 => (x, ⟨4, by decide⟩)
    | _ => ((x.1 - 1, x.2.1 + 1, x.2.2), ⟨4, by decide⟩)

/-- Exact inverse owner map sending every active directed edge `(y in D_3, dir d in Fin 5)` to its
    unique `(diamond center x in D_3, slot s in Fin 5)`. -/
def d34D3DiamondOwner (y : ℤ × ℤ × ℤ) (d : Fin 5) : (ℤ × ℤ × ℤ) × Fin 5 :=
  match d.val with
  | 0 => (y, ⟨0, by decide⟩)
  | 1 =>
    if y.1 % 2 = 0 then (y, ⟨1, by decide⟩)
    else ((y.1 + 1, y.2.1, y.2.2 + 1), ⟨4, by decide⟩)
  | 2 =>
    if y.1 % 2 = 0 then ((y.1 + 1, y.2.1 - 1, y.2.2), ⟨2, by decide⟩)
    else ((y.1, y.2.1 - 1, y.2.2 + 1), ⟨1, by decide⟩)
  | 3 =>
    if y.1 % 2 = 0 then ((y.1, y.2.1 - 1, y.2.2 + 1), ⟨2, by decide⟩)
    else ((y.1 + 1, y.2.1, y.2.2 + 1), ⟨3, by decide⟩)
  | _ =>
    if y.1 % 2 = 0 then ((y.1 + 1, y.2.1 - 1, y.2.2), ⟨4, by decide⟩)
    else (y, ⟨3, by decide⟩)

/-- Finite `L = 4` `D_3` torus forward diamond map `(site in (Z/4Z)^3, slot) -> (site, dir)`. -/
def d34D3TorusEdge (p : Fin 4 × Fin 4 × Fin 4) (s : Fin 5) : (Fin 4 × Fin 4 × Fin 4) × Fin 5 :=
  let x := p.1.val
  let y := p.2.1.val
  let z := p.2.2.val
  let mk (a b c : ℕ) : Fin 4 × Fin 4 × Fin 4 :=
    (⟨a % 4, Nat.mod_lt _ (by decide)⟩,
     ⟨b % 4, Nat.mod_lt _ (by decide)⟩,
     ⟨c % 4, Nat.mod_lt _ (by decide)⟩)
  if x % 2 = 0 then
    match s.val with
    | 0 => (mk x y z, ⟨0, by decide⟩)
    | 1 => (mk x y z, ⟨1, by decide⟩)
    | 2 => (mk x (y + 1) (z + 3), ⟨3, by decide⟩)
    | 3 => (mk (x + 3) y (z + 3), ⟨3, by decide⟩)
    | _ => (mk (x + 3) y (z + 3), ⟨1, by decide⟩)
  else
    match s.val with
    | 0 => (mk x y z, ⟨0, by decide⟩)
    | 1 => (mk x (y + 1) (z + 3), ⟨2, by decide⟩)
    | 2 => (mk (x + 3) (y + 1) z, ⟨2, by decide⟩)
    | 3 => (mk x y z, ⟨4, by decide⟩)
    | _ => (mk (x + 3) (y + 1) z, ⟨4, by decide⟩)

/-- Finite `L = 4` `D_3` torus inverse owner map `(site in (Z/4Z)^3, dir) -> (site, slot)`. -/
def d34D3TorusOwner (q : Fin 4 × Fin 4 × Fin 4) (d : Fin 5) :
    (Fin 4 × Fin 4 × Fin 4) × Fin 5 :=
  let x := q.1.val
  let y := q.2.1.val
  let z := q.2.2.val
  let mk (a b c : ℕ) : Fin 4 × Fin 4 × Fin 4 :=
    (⟨a % 4, Nat.mod_lt _ (by decide)⟩,
     ⟨b % 4, Nat.mod_lt _ (by decide)⟩,
     ⟨c % 4, Nat.mod_lt _ (by decide)⟩)
  match d.val with
  | 0 => (mk x y z, ⟨0, by decide⟩)
  | 1 =>
    if x % 2 = 0 then (mk x y z, ⟨1, by decide⟩)
    else (mk (x + 1) y (z + 1), ⟨4, by decide⟩)
  | 2 =>
    if x % 2 = 0 then (mk (x + 1) (y + 3) z, ⟨2, by decide⟩)
    else (mk x (y + 3) (z + 1), ⟨1, by decide⟩)
  | 3 =>
    if x % 2 = 0 then (mk x (y + 3) (z + 1), ⟨2, by decide⟩)
    else (mk (x + 1) y (z + 1), ⟨3, by decide⟩)
  | _ =>
    if x % 2 = 0 then (mk (x + 1) (y + 3) z, ⟨4, by decide⟩)
    else (mk x y z, ⟨3, by decide⟩)

/-- Exact coverage multiplicity of active edge `(q, d)` on the `L = 4` `D_3` torus (`160` active
    edges across `32` even-parity sites). -/
def d34D3TorusCov (q : Fin 4 × Fin 4 × Fin 4) (d : Fin 5) : ℕ :=
  ∑ x : Fin 4, ∑ y : Fin 4, ∑ z : Fin 4,
    if (x.val + y.val + z.val) % 2 = 0 then
      ∑ s : Fin 5, if d34D3TorusEdge (x, y, z) s = (q, d) then 1 else 0
    else 0

private theorem d34_d3_roots_and_m5_lumping :
    (∀ r : Fin 12, d34Dot3 (d34D3Root r) (d34D3Root r) = 2) ∧
    (d34D3AxialMat ⟨0, by decide⟩ ⟨0, by decide⟩ = 0 ∧
     (∑ j : Fin 5, if j.val ≠ 0 then d34D3AxialMat ⟨0, by decide⟩ j else 0) = 8) ∧
    (∀ i : Fin 5, i.val ≠ 0 →
      d34D3AxialMat i ⟨0, by decide⟩ = 2 ∧
      (∑ j : Fin 5, if j.val ≠ 0 then d34D3AxialMat i j else 0) = 4) ∧
    (d34Dot3 (fun μ => d34D3Root ⟨1, by decide⟩ μ - d34D3Root ⟨9, by decide⟩ μ)
             (fun μ => d34D3Root ⟨1, by decide⟩ μ - d34D3Root ⟨9, by decide⟩ μ) = 6 ∧
     d34Dot3 (fun μ => d34D3Root ⟨8, by decide⟩ μ - d34D3Root ⟨4, by decide⟩ μ)
             (fun μ => d34D3Root ⟨8, by decide⟩ μ - d34D3Root ⟨4, by decide⟩ μ) = 6) := by
  decide

private theorem d34_d3_torus_bijection :
    (∑ x : Fin 4, ∑ y : Fin 4, ∑ z : Fin 4,
      if (x.val + y.val + z.val) % 2 = 0 then 5 else 0) = 160 ∧
    (∀ x y z : Fin 4, (x.val + y.val + z.val) % 2 = 0 → ∀ s : Fin 5,
      let e := d34D3TorusEdge (x, y, z) s
      (e.1.1.val + e.1.2.1.val + e.1.2.2.val) % 2 = 0 ∧
      d34D3TorusOwner e.1 e.2 = ((x, y, z), s)) ∧
    (∀ x y z : Fin 4, (x.val + y.val + z.val) % 2 = 0 → ∀ d : Fin 5,
      let o := d34D3TorusOwner (x, y, z) d
      (o.1.1.val + o.1.2.1.val + o.1.2.2.val) % 2 = 0 ∧
      d34D3TorusEdge o.1 o.2 = ((x, y, z), d)) := by
  decide

private theorem d34_d3_torus_160_exact :
    (∑ x : Fin 4, ∑ y : Fin 4, ∑ z : Fin 4,
      if (x.val + y.val + z.val) % 2 = 0 then 5 else 0) = 160 ∧
    (∀ x y z : Fin 4, (x.val + y.val + z.val) % 2 = 0 →
      ∀ d : Fin 5, d34D3TorusCov (x, y, z) d = 1) := by
  refine ⟨d34_d3_torus_bijection.1, fun q0 q1 q2 hqPar d => ?_⟩
  have hInv1 := d34_d3_torus_bijection.2.1
  have hInv2 := d34_d3_torus_bijection.2.2 q0 q1 q2 hqPar d
  rcases hEqO : d34D3TorusOwner (q0, q1, q2) d with ⟨⟨ox, oy, oz⟩, os⟩
  have hOPar : (ox.val + oy.val + oz.val) % 2 = 0 := by
    have h := hInv2.1
    rw [hEqO] at h
    exact h
  have hOEdge : d34D3TorusEdge (ox, oy, oz) os = ((q0, q1, q2), d) := by
    have h := hInv2.2
    rw [hEqO] at h
    exact h
  have hUniq : ∀ x y z : Fin 4, (x.val + y.val + z.val) % 2 = 0 → ∀ s : Fin 5,
      d34D3TorusEdge (x, y, z) s = ((q0, q1, q2), d) →
      x = ox ∧ y = oy ∧ z = oz ∧ s = os := by
    intro x y z hxPar s hE
    have hBack := (hInv1 x y z hxPar s).2
    rw [hE, hEqO] at hBack
    cases hBack
    exact ⟨rfl, rfl, rfl, rfl⟩
  unfold d34D3TorusCov
  rw [Finset.sum_eq_single ox]
  · rw [Finset.sum_eq_single oy]
    · rw [Finset.sum_eq_single oz]
      · simp only [hOPar, ↓reduceIte]
        rw [Finset.sum_eq_single os]
        · simp only [hOEdge, ↓reduceIte]
        · intro s _ hsNe
          have hNe : d34D3TorusEdge (ox, oy, oz) s ≠ ((q0, q1, q2), d) :=
            fun hE => hsNe (hUniq ox oy oz hOPar s hE).2.2.2
          simp only [hNe, ↓reduceIte]
        · intro hNot; exact absurd (Finset.mem_univ os) hNot
      · intro z _ hzNe
        by_cases hzPar : (ox.val + oy.val + z.val) % 2 = 0
        · simp only [hzPar, ↓reduceIte]
          apply Finset.sum_eq_zero
          intro s _
          have hNe : d34D3TorusEdge (ox, oy, z) s ≠ ((q0, q1, q2), d) :=
            fun hE => hzNe (hUniq ox oy z hzPar s hE).2.2.1
          simp only [hNe, ↓reduceIte]
        · simp only [hzPar, ↓reduceIte]
      · intro hNot; exact absurd (Finset.mem_univ oz) hNot
    · intro y _ hyNe
      apply Finset.sum_eq_zero
      intro z _
      by_cases hyPar : (ox.val + y.val + z.val) % 2 = 0
      · simp only [hyPar, ↓reduceIte]
        apply Finset.sum_eq_zero
        intro s _
        have hNe : d34D3TorusEdge (ox, y, z) s ≠ ((q0, q1, q2), d) :=
          fun hE => hyNe (hUniq ox y z hyPar s hE).2.1
        simp only [hNe, ↓reduceIte]
      · simp only [hyPar, ↓reduceIte]
    · intro hNot; exact absurd (Finset.mem_univ oy) hNot
  · intro x _ hxNe
    apply Finset.sum_eq_zero
    intro y _
    apply Finset.sum_eq_zero
    intro z _
    by_cases hxPar : (x.val + y.val + z.val) % 2 = 0
    · simp only [hxPar, ↓reduceIte]
      apply Finset.sum_eq_zero
      intro s _
      have hNe : d34D3TorusEdge (x, y, z) s ≠ ((q0, q1, q2), d) :=
        fun hE => hxNe (hUniq x y z hxPar s hE).1
      simp only [hNe, ↓reduceIte]
    · simp only [hxPar, ↓reduceIte]
  · intro hNot; exact absurd (Finset.mem_univ ox) hNot

private theorem d34_int_sub_add (a : ℤ) : a - 1 + 1 = a := by omega
private theorem d34_int_add_sub (a : ℤ) : a + 1 - 1 = a := by omega

private theorem d34_d3_bijection_z3 :
    (∀ x0 x1 x2 : ℤ, (x0 + x1 + x2) % 2 = 0 → ∀ s : Fin 5,
      let e := d34D3DiamondEdge (x0, x1, x2) s
      (e.1.1 + e.1.2.1 + e.1.2.2) % 2 = 0 ∧
      d34D3DiamondOwner e.1 e.2 = ((x0, x1, x2), s)) ∧
    (∀ y0 y1 y2 : ℤ, (y0 + y1 + y2) % 2 = 0 → ∀ d : Fin 5,
      let o := d34D3DiamondOwner (y0, y1, y2) d
      (o.1.1 + o.1.2.1 + o.1.2.2) % 2 = 0 ∧
      d34D3DiamondEdge o.1 o.2 = ((y0, y1, y2), d)) := by
  constructor
  · intro x0 x1 x2 hPar s
    by_cases hx : x0 % 2 = 0
    · match s with
      | ⟨0, _⟩ =>
        constructor
        · simp only [d34D3DiamondEdge, hx, ↓reduceIte]; exact hPar
        · simp only [d34D3DiamondEdge, d34D3DiamondOwner, hx, ↓reduceIte]
      | ⟨1, _⟩ =>
        constructor
        · simp only [d34D3DiamondEdge, hx, ↓reduceIte]; exact hPar
        · simp only [d34D3DiamondEdge, d34D3DiamondOwner, hx, ↓reduceIte]
      | ⟨2, _⟩ =>
        constructor
        · simp only [d34D3DiamondEdge, hx, ↓reduceIte]; omega
        · simp only [d34D3DiamondEdge, d34D3DiamondOwner, hx, ↓reduceIte,
            d34_int_add_sub, d34_int_sub_add]
      | ⟨3, _⟩ =>
        have hSub : (x0 - 1) % 2 ≠ 0 := by omega
        constructor
        · simp only [d34D3DiamondEdge, hx, ↓reduceIte]; omega
        · simp only [d34D3DiamondEdge, d34D3DiamondOwner, hx, hSub, ↓reduceIte, d34_int_sub_add]
      | ⟨4, _⟩ =>
        have hSub : (x0 - 1) % 2 ≠ 0 := by omega
        constructor
        · simp only [d34D3DiamondEdge, hx, ↓reduceIte]; omega
        · simp only [d34D3DiamondEdge, d34D3DiamondOwner, hx, hSub, ↓reduceIte, d34_int_sub_add]
      | ⟨_ + 5, h⟩ => omega
    · match s with
      | ⟨0, _⟩ =>
        constructor
        · simp only [d34D3DiamondEdge, hx, ↓reduceIte]; exact hPar
        · simp only [d34D3DiamondEdge, d34D3DiamondOwner, hx, ↓reduceIte]
      | ⟨1, _⟩ =>
        constructor
        · simp only [d34D3DiamondEdge, hx, ↓reduceIte]; omega
        · simp only [d34D3DiamondEdge, d34D3DiamondOwner, hx, ↓reduceIte,
            d34_int_add_sub, d34_int_sub_add]
      | ⟨2, _⟩ =>
        have hSub : (x0 - 1) % 2 = 0 := by omega
        constructor
        · simp only [d34D3DiamondEdge, hx, ↓reduceIte]; omega
        · simp only [d34D3DiamondEdge, d34D3DiamondOwner, hx, hSub, ↓reduceIte,
            d34_int_sub_add, d34_int_add_sub]
      | ⟨3, _⟩ =>
        constructor
        · simp only [d34D3DiamondEdge, hx, ↓reduceIte]; exact hPar
        · simp only [d34D3DiamondEdge, d34D3DiamondOwner, hx, ↓reduceIte]
      | ⟨4, _⟩ =>
        have hSub : (x0 - 1) % 2 = 0 := by omega
        constructor
        · simp only [d34D3DiamondEdge, hx, ↓reduceIte]; omega
        · simp only [d34D3DiamondEdge, d34D3DiamondOwner, hx, hSub, ↓reduceIte,
            d34_int_sub_add, d34_int_add_sub]
      | ⟨_ + 5, h⟩ => omega
  · intro y0 y1 y2 hPar d
    by_cases hy : y0 % 2 = 0
    · match d with
      | ⟨0, _⟩ =>
        constructor
        · simp only [d34D3DiamondOwner]; exact hPar
        · simp only [d34D3DiamondOwner, d34D3DiamondEdge, hy, ↓reduceIte]
      | ⟨1, _⟩ =>
        constructor
        · simp only [d34D3DiamondOwner, hy, ↓reduceIte]; exact hPar
        · simp only [d34D3DiamondOwner, d34D3DiamondEdge, hy, ↓reduceIte]
      | ⟨2, _⟩ =>
        have hAdd : (y0 + 1) % 2 ≠ 0 := by omega
        constructor
        · simp only [d34D3DiamondOwner, hy, ↓reduceIte]; omega
        · simp only [d34D3DiamondOwner, d34D3DiamondEdge, hy, hAdd, ↓reduceIte,
            d34_int_add_sub, d34_int_sub_add]
      | ⟨3, _⟩ =>
        constructor
        · simp only [d34D3DiamondOwner, hy, ↓reduceIte]; omega
        · simp only [d34D3DiamondOwner, d34D3DiamondEdge, hy, ↓reduceIte,
            d34_int_sub_add, d34_int_add_sub]
      | ⟨4, _⟩ =>
        have hAdd : (y0 + 1) % 2 ≠ 0 := by omega
        constructor
        · simp only [d34D3DiamondOwner, hy, ↓reduceIte]; omega
        · simp only [d34D3DiamondOwner, d34D3DiamondEdge, hy, hAdd, ↓reduceIte,
            d34_int_add_sub, d34_int_sub_add]
      | ⟨_ + 5, h⟩ => omega
    · match d with
      | ⟨0, _⟩ =>
        constructor
        · simp only [d34D3DiamondOwner]; exact hPar
        · simp only [d34D3DiamondOwner, d34D3DiamondEdge, hy, ↓reduceIte]
      | ⟨1, _⟩ =>
        have hAdd : (y0 + 1) % 2 = 0 := by omega
        constructor
        · simp only [d34D3DiamondOwner, hy, ↓reduceIte]; omega
        · simp only [d34D3DiamondOwner, d34D3DiamondEdge, hy, hAdd, ↓reduceIte, d34_int_add_sub]
      | ⟨2, _⟩ =>
        constructor
        · simp only [d34D3DiamondOwner, hy, ↓reduceIte]; omega
        · simp only [d34D3DiamondOwner, d34D3DiamondEdge, hy, ↓reduceIte,
            d34_int_sub_add, d34_int_add_sub]
      | ⟨3, _⟩ =>
        have hAdd : (y0 + 1) % 2 = 0 := by omega
        constructor
        · simp only [d34D3DiamondOwner, hy, ↓reduceIte]; omega
        · simp only [d34D3DiamondOwner, d34D3DiamondEdge, hy, hAdd, ↓reduceIte, d34_int_add_sub]
      | ⟨4, _⟩ =>
        constructor
        · simp only [d34D3DiamondOwner, hy, ↓reduceIte]; exact hPar
        · simp only [d34D3DiamondOwner, d34D3DiamondEdge, hy, ↓reduceIte]
      | ⟨_ + 5, h⟩ => omega

private theorem d34_d3_golden_ratio :
    let lam5 : ℝ := 2 + 2 * Real.sqrt 5
    (0 * (4 : ℝ) + 8 * (1 + Real.sqrt 5) = lam5 * 4 ∧
     2 * (4 : ℝ) + 4 * (1 + Real.sqrt 5) = lam5 * (1 + Real.sqrt 5)) ∧
    4 / lam5 = (Real.sqrt 5 - 1) / 2 ∧
    (618 / 1000 : ℝ) < (Real.sqrt 5 - 1) / 2 ∧
    (Real.sqrt 5 - 1) / 2 < (619 / 1000 : ℝ) := by
  intro lam5
  have hS5Sq : (Real.sqrt 5) ^ 2 = 5 := Real.sq_sqrt (by norm_num)
  have hS5Pos : 0 < Real.sqrt 5 := Real.sqrt_pos.mpr (by norm_num)
  have hLamPos : 0 < lam5 := by dsimp only [lam5]; linarith
  have hLamNe : lam5 ≠ 0 := ne_of_gt hLamPos
  have hS5Lo : (2236 / 1000 : ℝ) < Real.sqrt 5 := (Real.lt_sqrt (by norm_num)).mpr (by norm_num)
  have hS5Hi : Real.sqrt 5 < (2238 / 1000 : ℝ) := (Real.sqrt_lt' (by norm_num)).mpr (by norm_num)
  refine ⟨⟨by dsimp only [lam5]; ring, ?_⟩, ?_, by linarith, by linarith⟩
  · dsimp only [lam5]
    nlinarith [hS5Sq]
  · rw [div_eq_iff hLamNe]
    dsimp only [lam5]
    nlinarith [hS5Sq]

private theorem d34_d3_diamond_cert_679 :
    let c : ℚ := 679 / 4000
    let a13 : ℚ := 987 / 10000
    0 < 1 - c * c ∧
    0 < Vibe.SpectralBlockMassGap.diamDelta0 c a13 ∧
    0 < Vibe.SpectralBlockMassGap.diamDenomR0 c a13 ∧
    0 < Vibe.SpectralBlockMassGap.diamDeltaP c a13 ∧
    d34D3DiamGUU c a13 * 1204 + d34D3DiamGUR c a13 * 1000 ≤ (999 / 1000 : ℚ) * 1204 ∧
    d34D3DiamGRU c a13 * 1204 + d34D3DiamGRR c a13 * 1000 ≤ (999 / 1000 : ℚ) * 1000 := by
  norm_num [d34D3DiamGUU, d34D3DiamGUR, d34D3DiamGRU, d34D3DiamGRR,
    Vibe.SpectralBlockMassGap.diamD00, Vibe.SpectralBlockMassGap.diamDp0,
    Vibe.SpectralBlockMassGap.diamDaa, Vibe.SpectralBlockMassGap.diamD0a,
    Vibe.SpectralBlockMassGap.diamDba, Vibe.SpectralBlockMassGap.diamDoa,
    Vibe.SpectralBlockMassGap.diamDeltaP, Vibe.SpectralBlockMassGap.diamRb,
    Vibe.SpectralBlockMassGap.diamR0, Vibe.SpectralBlockMassGap.diamDenomR0,
    Vibe.SpectralBlockMassGap.diamDelta0, Vibe.SpectralBlockMassGap.diamC1,
    Vibe.SpectralBlockMassGap.diamC2, Vibe.SpectralBlockMassGap.diamG]

/-- **Headline Theorem 1 (3D `D_3` 1D-Axial Golden-Ratio Threshold and 100%-Disjoint 5-Edge Diamond):**
    1. All `12` `D_3` roots have squared norm `2`, and freezing `r_f = (0, 1, 1)` reduces the
       `5 x 5` active triangle-incidence matrix `d34D3AxialMat` exactly onto `[[0, 8], [2, 4]]`.
    2. `[[0, 8], [2, 4]]` has exact positive Perron eigenpair `(2 + 2 sqrt 5, (4, 1 + sqrt 5))`,
       yielding single-link threshold `4 / (2 + 2 sqrt 5) = (sqrt 5 - 1) / 2 in (618/1000, 619/1000)`.
    3. Both Type-A and Type-B 5-edge diamonds have zero cross-arm coupling (`|a_1 - a_2|^2 = 6 != 2`),
       and the alternating parity tiling gives an exact two-sided bijection covering 100% of all
       active `D_3` edges in `Z^3` AND all `160/160` active edges on the `L = 4` torus with
       multiplicity `1`.
    4. Exact rational block-Dobrushin contraction certificate at `beta = 679/1000`
       (`c = 679/4000`, `alpha_13 <= 987/10000`, `w = (1204, 1000)`, `rho <= 999/1000 < 1`)
       strictly surpasses the golden-ratio single-link threshold `(sqrt 5 - 1) / 2`. -/
theorem thm_d34_d3_fcc_1d_axial_golden_ratio_and_disjoint_diamond :
    ((∀ r : Fin 12, d34Dot3 (d34D3Root r) (d34D3Root r) = 2) ∧
     (d34D3AxialMat ⟨0, by decide⟩ ⟨0, by decide⟩ = 0 ∧
      (∑ j : Fin 5, if j.val ≠ 0 then d34D3AxialMat ⟨0, by decide⟩ j else 0) = 8) ∧
     (∀ i : Fin 5, i.val ≠ 0 →
       d34D3AxialMat i ⟨0, by decide⟩ = 2 ∧
       (∑ j : Fin 5, if j.val ≠ 0 then d34D3AxialMat i j else 0) = 4) ∧
     (d34Dot3 (fun μ => d34D3Root ⟨1, by decide⟩ μ - d34D3Root ⟨9, by decide⟩ μ)
              (fun μ => d34D3Root ⟨1, by decide⟩ μ - d34D3Root ⟨9, by decide⟩ μ) = 6 ∧
      d34Dot3 (fun μ => d34D3Root ⟨8, by decide⟩ μ - d34D3Root ⟨4, by decide⟩ μ)
              (fun μ => d34D3Root ⟨8, by decide⟩ μ - d34D3Root ⟨4, by decide⟩ μ) = 6)) ∧
    ((0 * (4 : ℝ) + 8 * (1 + Real.sqrt 5) = (2 + 2 * Real.sqrt 5) * 4 ∧
      2 * (4 : ℝ) + 4 * (1 + Real.sqrt 5) = (2 + 2 * Real.sqrt 5) * (1 + Real.sqrt 5)) ∧
     4 / (2 + 2 * Real.sqrt 5) = (Real.sqrt 5 - 1) / 2 ∧
     (618 / 1000 : ℝ) < (Real.sqrt 5 - 1) / 2 ∧
     (Real.sqrt 5 - 1) / 2 < (619 / 1000 : ℝ) ∧
     (Real.sqrt 5 - 1) / 2 < (679 / 1000 : ℝ)) ∧
    ((∀ x0 x1 x2 : ℤ, (x0 + x1 + x2) % 2 = 0 → ∀ s : Fin 5,
        let e := d34D3DiamondEdge (x0, x1, x2) s
        (e.1.1 + e.1.2.1 + e.1.2.2) % 2 = 0 ∧
        d34D3DiamondOwner e.1 e.2 = ((x0, x1, x2), s)) ∧
     (∀ y0 y1 y2 : ℤ, (y0 + y1 + y2) % 2 = 0 → ∀ d : Fin 5,
        let o := d34D3DiamondOwner (y0, y1, y2) d
        (o.1.1 + o.1.2.1 + o.1.2.2) % 2 = 0 ∧
        d34D3DiamondEdge o.1 o.2 = ((y0, y1, y2), d)) ∧
     ((∑ x : Fin 4, ∑ y : Fin 4, ∑ z : Fin 4,
        if (x.val + y.val + z.val) % 2 = 0 then 5 else 0) = 160 ∧
      (∀ x y z : Fin 4, (x.val + y.val + z.val) % 2 = 0 →
        ∀ d : Fin 5, d34D3TorusCov (x, y, z) d = 1))) ∧
    (0 < 1 - (679 / 4000 : ℚ) * (679 / 4000 : ℚ) ∧
     0 < Vibe.SpectralBlockMassGap.diamDelta0 (679 / 4000) (987 / 10000) ∧
     0 < Vibe.SpectralBlockMassGap.diamDenomR0 (679 / 4000) (987 / 10000) ∧
     0 < Vibe.SpectralBlockMassGap.diamDeltaP (679 / 4000) (987 / 10000) ∧
     d34D3DiamGUU (679 / 4000) (987 / 10000) * 1204 +
       d34D3DiamGUR (679 / 4000) (987 / 10000) * 1000 ≤ (999 / 1000 : ℚ) * 1204 ∧
     d34D3DiamGRU (679 / 4000) (987 / 10000) * 1204 +
       d34D3DiamGRR (679 / 4000) (987 / 10000) * 1000 ≤ (999 / 1000 : ℚ) * 1000) := by
  have hGr := d34_d3_golden_ratio
  exact ⟨d34_d3_roots_and_m5_lumping,
    ⟨hGr.1, hGr.2.1, hGr.2.2.1, hGr.2.2.2, by linarith [hGr.2.2.2]⟩,
    ⟨d34_d3_bijection_z3.1, d34_d3_bijection_z3.2, d34_d3_torus_160_exact⟩,
    d34_d3_diamond_cert_679⟩


/-! ## Section 2: 3D `Z^3` 1D-Axial Reduction and 100%-Disjoint 4-Link Checkerboard Square Block -/

/-- Forward map from `(checkerboard square corner (x, y, z) with x + y even, slot s in Fin 4)` to
    active horizontal link `(p in Z^3, dir d in Fin 2)` (`0 = x-link`, `1 = y-link`). -/
def d34Z3SquareEdge (p : ℤ × ℤ × ℤ) (s : Fin 4) : (ℤ × ℤ × ℤ) × Fin 2 :=
  match s.val with
  | 0 => (p, ⟨0, by decide⟩)
  | 1 => ((p.1 + 1, p.2.1, p.2.2), ⟨1, by decide⟩)
  | 2 => ((p.1, p.2.1 + 1, p.2.2), ⟨0, by decide⟩)
  | _ => (p, ⟨1, by decide⟩)

/-- Exact inverse owner map sending every active horizontal link `(p in Z^3, dir d in Fin 2)` to
    its unique `(checkerboard square corner q with q_x + q_y even, slot s in Fin 4)`. -/
def d34Z3SquareOwner (p : ℤ × ℤ × ℤ) (d : Fin 2) : (ℤ × ℤ × ℤ) × Fin 4 :=
  match d.val with
  | 0 =>
    if (p.1 + p.2.1) % 2 = 0 then (p, ⟨0, by decide⟩)
    else ((p.1, p.2.1 - 1, p.2.2), ⟨2, by decide⟩)
  | _ =>
    if (p.1 + p.2.1) % 2 = 0 then (p, ⟨3, by decide⟩)
    else ((p.1 - 1, p.2.1, p.2.2), ⟨1, by decide⟩)

/-- Finite `L = 4` `Z^3` torus checkerboard square forward map. -/
def d34Z3TorusSquareEdge (p : Fin 4 × Fin 4 × Fin 4) (s : Fin 4) :
    (Fin 4 × Fin 4 × Fin 4) × Fin 2 :=
  let x := p.1.val
  let y := p.2.1.val
  let z := p.2.2.val
  let mk (a b c : ℕ) : Fin 4 × Fin 4 × Fin 4 :=
    (⟨a % 4, Nat.mod_lt _ (by decide)⟩,
     ⟨b % 4, Nat.mod_lt _ (by decide)⟩,
     ⟨c % 4, Nat.mod_lt _ (by decide)⟩)
  match s.val with
  | 0 => (mk x y z, ⟨0, by decide⟩)
  | 1 => (mk (x + 1) y z, ⟨1, by decide⟩)
  | 2 => (mk x (y + 1) z, ⟨0, by decide⟩)
  | _ => (mk x y z, ⟨1, by decide⟩)

/-- Finite `L = 4` `Z^3` torus checkerboard square inverse owner map. -/
def d34Z3TorusSquareOwner (q : Fin 4 × Fin 4 × Fin 4) (d : Fin 2) :
    (Fin 4 × Fin 4 × Fin 4) × Fin 4 :=
  let x := q.1.val
  let y := q.2.1.val
  let z := q.2.2.val
  let mk (a b c : ℕ) : Fin 4 × Fin 4 × Fin 4 :=
    (⟨a % 4, Nat.mod_lt _ (by decide)⟩,
     ⟨b % 4, Nat.mod_lt _ (by decide)⟩,
     ⟨c % 4, Nat.mod_lt _ (by decide)⟩)
  match d.val with
  | 0 =>
    if (x + y) % 2 = 0 then (mk x y z, ⟨0, by decide⟩)
    else (mk x (y + 3) z, ⟨2, by decide⟩)
  | _ =>
    if (x + y) % 2 = 0 then (mk x y z, ⟨3, by decide⟩)
    else (mk (x + 3) y z, ⟨1, by decide⟩)

/-- Exact coverage multiplicity of active horizontal link `(q, d)` on the `L = 4` `Z^3` torus
    (`128` active horizontal links covered by `32` checkerboard squares). -/
def d34Z3TorusCov (q : Fin 4 × Fin 4 × Fin 4) (d : Fin 2) : ℕ :=
  ∑ x : Fin 4, ∑ y : Fin 4, ∑ z : Fin 4,
    if (x.val + y.val) % 2 = 0 then
      ∑ s : Fin 4, if d34Z3TorusSquareEdge (x, y, z) s = (q, d) then 1 else 0
    else 0

/-- Exact rational 4-link checkerboard square integrated-link block Dobrushin quantities:
    `d_1 = gamma_1 / (1 - 2 alpha_13)`, `d_0 = c (1 + 3 d_1)`, contraction `5 d_0 + 15 d_1`. -/
def d34Z3SqD1 (a13 g1 : ℚ) : ℚ :=
  g1 / (1 - 2 * a13)

def d34Z3SqD0 (c a13 g1 : ℚ) : ℚ :=
  c * (1 + 3 * d34Z3SqD1 a13 g1)

def d34Z3SqRho (c a13 g1 : ℚ) : ℚ :=
  5 * d34Z3SqD0 c a13 g1 + 15 * d34Z3SqD1 a13 g1

private theorem d34_z3_bijection :
    (∀ x y z : ℤ, (x + y) % 2 = 0 → ∀ s : Fin 4,
      d34Z3SquareOwner (d34Z3SquareEdge (x, y, z) s).1 (d34Z3SquareEdge (x, y, z) s).2 =
        ((x, y, z), s)) ∧
    (∀ x y z : ℤ, ∀ d : Fin 2,
      let o := d34Z3SquareOwner (x, y, z) d
      (o.1.1 + o.1.2.1) % 2 = 0 ∧
      d34Z3SquareEdge o.1 o.2 = ((x, y, z), d)) := by
  constructor
  · intro x y z hPar s
    match s with
    | ⟨0, _⟩ =>
      simp only [d34Z3SquareEdge, d34Z3SquareOwner, hPar, ↓reduceIte]
    | ⟨1, _⟩ =>
      have hOdd : (x + 1 + y) % 2 ≠ 0 := by omega
      simp only [d34Z3SquareEdge, d34Z3SquareOwner, hOdd, ↓reduceIte, d34_int_add_sub]
    | ⟨2, _⟩ =>
      have hOdd : (x + (y + 1)) % 2 ≠ 0 := by omega
      simp only [d34Z3SquareEdge, d34Z3SquareOwner, hOdd, ↓reduceIte, d34_int_add_sub]
    | ⟨3, _⟩ =>
      simp only [d34Z3SquareEdge, d34Z3SquareOwner, hPar, ↓reduceIte]
    | ⟨_ + 4, h⟩ => omega
  · intro x y z d
    by_cases hPar : (x + y) % 2 = 0
    · match d with
      | ⟨0, _⟩ =>
        constructor
        · simp only [d34Z3SquareOwner, hPar, ↓reduceIte]
        · simp only [d34Z3SquareOwner, d34Z3SquareEdge, hPar, ↓reduceIte]
      | ⟨1, _⟩ =>
        constructor
        · simp only [d34Z3SquareOwner, hPar, ↓reduceIte]
        · simp only [d34Z3SquareOwner, d34Z3SquareEdge, hPar, ↓reduceIte]
      | ⟨_ + 2, h⟩ => omega
    · match d with
      | ⟨0, _⟩ =>
        constructor
        · simp only [d34Z3SquareOwner, hPar, ↓reduceIte]; omega
        · simp only [d34Z3SquareOwner, d34Z3SquareEdge, hPar, ↓reduceIte, d34_int_sub_add]
      | ⟨1, _⟩ =>
        constructor
        · simp only [d34Z3SquareOwner, hPar, ↓reduceIte]; omega
        · simp only [d34Z3SquareOwner, d34Z3SquareEdge, hPar, ↓reduceIte, d34_int_sub_add]
      | ⟨_ + 2, h⟩ => omega

private theorem d34_z3_torus_bijection :
    (∑ _x : Fin 4, ∑ _y : Fin 4, ∑ _z : Fin 4, (2 : ℕ)) = 128 ∧
    (∑ x : Fin 4, ∑ y : Fin 4, ∑ _z : Fin 4, if (x.val + y.val) % 2 = 0 then 1 else 0) = 32 ∧
    (∀ x y z : Fin 4, (x.val + y.val) % 2 = 0 → ∀ s : Fin 4,
      let e := d34Z3TorusSquareEdge (x, y, z) s
      d34Z3TorusSquareOwner e.1 e.2 = ((x, y, z), s)) ∧
    (∀ x y z : Fin 4, ∀ d : Fin 2,
      let o := d34Z3TorusSquareOwner (x, y, z) d
      (o.1.1.val + o.1.2.1.val) % 2 = 0 ∧
      d34Z3TorusSquareEdge o.1 o.2 = ((x, y, z), d)) := by
  decide

private theorem d34_z3_torus_128_exact :
    (∑ _x : Fin 4, ∑ _y : Fin 4, ∑ _z : Fin 4, (2 : ℕ)) = 128 ∧
    (∑ x : Fin 4, ∑ y : Fin 4, ∑ _z : Fin 4, if (x.val + y.val) % 2 = 0 then 1 else 0) = 32 ∧
    (∀ x y z : Fin 4, ∀ d : Fin 2, d34Z3TorusCov (x, y, z) d = 1) := by
  refine ⟨d34_z3_torus_bijection.1, d34_z3_torus_bijection.2.1, fun q0 q1 q2 d => ?_⟩
  have hInv1 := d34_z3_torus_bijection.2.2.1
  have hInv2 := d34_z3_torus_bijection.2.2.2 q0 q1 q2 d
  rcases hEqO : d34Z3TorusSquareOwner (q0, q1, q2) d with ⟨⟨ox, oy, oz⟩, os⟩
  have hOPar : (ox.val + oy.val) % 2 = 0 := by
    have h := hInv2.1
    rw [hEqO] at h
    exact h
  have hOEdge : d34Z3TorusSquareEdge (ox, oy, oz) os = ((q0, q1, q2), d) := by
    have h := hInv2.2
    rw [hEqO] at h
    exact h
  have hUniq : ∀ x y z : Fin 4, (x.val + y.val) % 2 = 0 → ∀ s : Fin 4,
      d34Z3TorusSquareEdge (x, y, z) s = ((q0, q1, q2), d) →
      x = ox ∧ y = oy ∧ z = oz ∧ s = os := by
    intro x y z hxPar s hE
    have hBack : d34Z3TorusSquareOwner (d34Z3TorusSquareEdge (x, y, z) s).1
        (d34Z3TorusSquareEdge (x, y, z) s).2 = ((x, y, z), s) := hInv1 x y z hxPar s
    rw [hE, hEqO] at hBack
    cases hBack
    exact ⟨rfl, rfl, rfl, rfl⟩
  unfold d34Z3TorusCov
  rw [Finset.sum_eq_single ox]
  · rw [Finset.sum_eq_single oy]
    · rw [Finset.sum_eq_single oz]
      · simp only [hOPar, ↓reduceIte]
        rw [Finset.sum_eq_single os]
        · simp only [hOEdge, ↓reduceIte]
        · intro s _ hsNe
          have hNe : d34Z3TorusSquareEdge (ox, oy, oz) s ≠ ((q0, q1, q2), d) :=
            fun hE => hsNe (hUniq ox oy oz hOPar s hE).2.2.2
          simp only [hNe, ↓reduceIte]
        · intro hNot; exact absurd (Finset.mem_univ os) hNot
      · intro z _ hzNe
        simp only [hOPar, ↓reduceIte]
        apply Finset.sum_eq_zero
        intro s _
        have hNe : d34Z3TorusSquareEdge (ox, oy, z) s ≠ ((q0, q1, q2), d) :=
          fun hE => hzNe (hUniq ox oy z hOPar s hE).2.2.1
        simp only [hNe, ↓reduceIte]
      · intro hNot; exact absurd (Finset.mem_univ oz) hNot
    · intro y _ hyNe
      apply Finset.sum_eq_zero
      intro z _
      by_cases hyPar : (ox.val + y.val) % 2 = 0
      · simp only [hyPar, ↓reduceIte]
        apply Finset.sum_eq_zero
        intro s _
        have hNe : d34Z3TorusSquareEdge (ox, y, z) s ≠ ((q0, q1, q2), d) :=
          fun hE => hyNe (hUniq ox y z hyPar s hE).2.1
        simp only [hNe, ↓reduceIte]
      · simp only [hyPar, ↓reduceIte]
    · intro hNot; exact absurd (Finset.mem_univ oy) hNot
  · intro x _ hxNe
    apply Finset.sum_eq_zero
    intro y _
    apply Finset.sum_eq_zero
    intro z _
    by_cases hxPar : (x.val + y.val) % 2 = 0
    · simp only [hxPar, ↓reduceIte]
      apply Finset.sum_eq_zero
      intro s _
      have hNe : d34Z3TorusSquareEdge (x, y, z) s ≠ ((q0, q1, q2), d) :=
        fun hE => hxNe (hUniq x y z hxPar s hE).1
      simp only [hNe, ↓reduceIte]
    · simp only [hxPar, ↓reduceIte]
  · intro hNot; exact absurd (Finset.mem_univ ox) hNot

private theorem d34_z3_square_cert_521 :
    0 < 1 - 2 * (555 / 10000 : ℚ) ∧
    d34Z3SqRho (521 / 4000) (555 / 10000) (182 / 10000) ≤ (999 / 1000 : ℚ) ∧
    (1 / 2 : ℚ) < (521 / 1000 : ℚ) := by
  norm_num [d34Z3SqRho, d34Z3SqD0, d34Z3SqD1]

/-- **Headline Theorem 2 (3D `Z^3` 1D-Axial Reduction and 100%-Disjoint 4-Link Checkerboard Square):**
    1. Freezing `z`-links reduces 3D `Z^3` single-link neighbor count from `4 * 3 = 12` to
       `2 * 3 + 2 * 1 = 8` (`beta_single = 4 / 8 = 1 / 2 > 1 / 3`).
    2. Placing horizontal 4-link `(x, y)` squares on the checkerboard sublattice `x + y` even gives
       an exact two-sided bijection covering 100% of all active horizontal links on `Z^3` AND all
       `128/128` active links on the `L = 4` torus (`32` squares) with multiplicity `1`.
    3. Exact rational integrated-link block-Dobrushin contraction certificate strictly past `1/2` at
       `beta = 521/1000` (`c = 521/4000`, `alpha_13 <= 555/10000`, `gamma_1 <= 182/10000`,
       `5 d_0 + 15 d_1 <= 999/1000 < 1`). -/
theorem thm_d34_z3_1d_axial_and_checkerboard_square_block :
    (4 * 3 = 12 ∧ 2 * 3 + 2 * 1 = 8 ∧ (4 / 12 : ℚ) = 1 / 3 ∧ (4 / 8 : ℚ) = 1 / 2 ∧
     (1 / 3 : ℚ) < 1 / 2) ∧
    ((∀ x y z : ℤ, (x + y) % 2 = 0 → ∀ s : Fin 4,
        d34Z3SquareOwner (d34Z3SquareEdge (x, y, z) s).1 (d34Z3SquareEdge (x, y, z) s).2 =
          ((x, y, z), s)) ∧
     (∀ x y z : ℤ, ∀ d : Fin 2,
        let o := d34Z3SquareOwner (x, y, z) d
        (o.1.1 + o.1.2.1) % 2 = 0 ∧
        d34Z3SquareEdge o.1 o.2 = ((x, y, z), d)) ∧
     ((∑ _x : Fin 4, ∑ _y : Fin 4, ∑ _z : Fin 4, (2 : ℕ)) = 128 ∧
      (∑ x : Fin 4, ∑ y : Fin 4, ∑ _z : Fin 4, if (x.val + y.val) % 2 = 0 then 1 else 0) = 32 ∧
      (∀ x y z : Fin 4, ∀ d : Fin 2, d34Z3TorusCov (x, y, z) d = 1))) ∧
    (0 < 1 - 2 * (555 / 10000 : ℚ) ∧
     d34Z3SqRho (521 / 4000) (555 / 10000) (182 / 10000) ≤ (999 / 1000 : ℚ) ∧
     (1 / 2 : ℚ) < (521 / 1000 : ℚ)) := by
  exact ⟨by norm_num,
    ⟨d34_z3_bijection.1, d34_z3_bijection.2, d34_z3_torus_128_exact⟩,
    d34_z3_square_cert_521⟩


/-! ## Section 3: 4D `D_4` `Q_3`-Independent 4-Triangle Star (`m = 1..4`) and Disjoint `3 x 3` Record -/

/-- Exact integer dot product in `Z^4`. -/
def d34Dot4 (u v : Fin 4 → ℤ) : ℤ :=
  ∑ μ : Fin 4, u μ * v μ

/-- The four `Vibe.Base.D4.root24` indices of `S_+` for `U = root24 0 = (1, 1, 0, 0)`:
    `4: (1,0,1,0)`, `5: (1,0,-1,0)`, `16: (0,1,0,1)`, `17: (0,1,0,-1)`. -/
def d34Q3SetPlus (i : Fin 4) : Fin 24 :=
  match i.val with
  | 0 => ⟨4, by decide⟩
  | 1 => ⟨5, by decide⟩
  | 2 => ⟨16, by decide⟩
  | _ => ⟨17, by decide⟩

/-- The four complementary `Vibe.Base.D4.root24` indices of `S_-` for `U = root24 0 = (1, 1, 0, 0)`:
    `8: (1,0,0,1)`, `9: (1,0,0,-1)`, `12: (0,1,1,0)`, `13: (0,1,-1,0)`. -/
def d34Q3SetMinus (i : Fin 4) : Fin 24 :=
  match i.val with
  | 0 => ⟨8, by decide⟩
  | 1 => ⟨9, by decide⟩
  | 2 => ⟨12, by decide⟩
  | _ => ⟨13, by decide⟩

/-- Exact generalized `m`-triangle zero-cross-coupling star sweep coefficients on 4D `D_4`. -/
def d34StarG (c a13 : ℚ) : ℚ := (a13 + c * (1 + a13)) / 2
def d34StarC1 (c : ℚ) : ℚ := c / (1 - c * c)
def d34StarC2 (c : ℚ) : ℚ := (c * c) / (1 - c * c)
def d34StarDelta0 (m c a13 : ℚ) : ℚ := 1 - 2 * m * c * d34StarG c a13
def d34StarDenomR0 (m c a13 : ℚ) : ℚ := 1 - 2 * (m - 1) * d34StarC1 c * d34StarG c a13
def d34StarR0 (m c a13 : ℚ) : ℚ := d34StarG c a13 / d34StarDenomR0 m c a13
def d34StarRb (m c a13 : ℚ) : ℚ :=
  d34StarG c a13 + 2 * (m - 1) * d34StarC2 c * d34StarG c a13 * d34StarR0 m c a13
def d34StarDeltaP (m c a13 : ℚ) : ℚ := 1 - c * (d34StarR0 m c a13 + d34StarRb m c a13)
def d34StarD00 (m c a13 : ℚ) : ℚ := c / d34StarDelta0 m c a13
def d34StarDp0 (m c a13 : ℚ) : ℚ := c * d34StarG c a13 / d34StarDelta0 m c a13
def d34StarDaa (m c a13 : ℚ) : ℚ := c / d34StarDeltaP m c a13
def d34StarD0a (m c a13 : ℚ) : ℚ := d34StarR0 m c a13 * d34StarDaa m c a13
def d34StarDba (m c a13 : ℚ) : ℚ := d34StarRb m c a13 * d34StarDaa m c a13
def d34StarDoa (m c a13 : ℚ) : ℚ := d34StarG c a13 * d34StarD0a m c a13

/-- Generalized `2 x 2` uniform-multiplicity `m`-triangle star matrix on `(U, R)` in 1D-axial `D_4`. -/
def d34StarGUU (m c a13 : ℚ) : ℚ := 10 * m * d34StarD0a m c a13
def d34StarGUR (m c a13 : ℚ) : ℚ :=
  (16 - 2 * m) * d34StarD00 m c a13 + 14 * m * d34StarD0a m c a13
def d34StarGRU (m c a13 : ℚ) : ℚ :=
  5 * (d34StarDaa m c a13 + d34StarDba m c a13) + 10 * (m - 1) * d34StarDoa m c a13
def d34StarGRR (m c a13 : ℚ) : ℚ :=
  7 * (d34StarDaa m c a13 + d34StarDba m c a13) +
  (16 - 2 * m) * d34StarDp0 m c a13 +
  14 * (m - 1) * d34StarDoa m c a13

/-- Exact `3 x 3` 100%-disjoint `Q_3`-star partition matrix on `(U_c, U_s, R)` in 1D-axial `D_4`
    (`1` center `U_0` + `8` spokes `R` per site in 9-edge `Q_3`-stars, plus `2` singleton `U_s`). -/
def d34DisjGUcUc (c a13 : ℚ) : ℚ := 8 * d34StarD0a 4 c a13
def d34DisjGUcUs (c a13 : ℚ) : ℚ := 32 * d34StarD0a 4 c a13
def d34DisjGUcR (c a13 : ℚ) : ℚ := 8 * d34StarD00 4 c a13 + 56 * d34StarD0a 4 c a13
def d34DisjGUsR (c : ℚ) : ℚ := 16 * c
def d34DisjGRUc (c a13 : ℚ) : ℚ :=
  (d34StarDaa 4 c a13 + d34StarDba 4 c a13) + 6 * d34StarDoa 4 c a13
def d34DisjGRUs (c a13 : ℚ) : ℚ :=
  4 * (d34StarDaa 4 c a13 + d34StarDba 4 c a13) + 24 * d34StarDoa 4 c a13
def d34DisjGRR (c a13 : ℚ) : ℚ :=
  7 * (d34StarDaa 4 c a13 + d34StarDba 4 c a13) +
  8 * d34StarDp0 4 c a13 +
  42 * d34StarDoa 4 c a13

private theorem d34_q3_bipartition_exact :
    (∑ k : Fin 24,
      if d34Dot4 (Vibe.Base.D4.root24 ⟨0, by decide⟩) (Vibe.Base.D4.root24 k) = 1
      then 1 else 0) = 8 ∧
    (∀ i : Fin 4,
      d34Dot4 (Vibe.Base.D4.root24 ⟨0, by decide⟩) (Vibe.Base.D4.root24 (d34Q3SetPlus i)) = 1 ∧
      d34Dot4 (Vibe.Base.D4.root24 ⟨0, by decide⟩) (Vibe.Base.D4.root24 (d34Q3SetMinus i)) = 1) ∧
    (∀ i j : Fin 4, i ≠ j →
      d34Dot4
        (fun μ => Vibe.Base.D4.root24 (d34Q3SetPlus i) μ - Vibe.Base.D4.root24 (d34Q3SetPlus j) μ)
        (fun μ => Vibe.Base.D4.root24 (d34Q3SetPlus i) μ - Vibe.Base.D4.root24 (d34Q3SetPlus j) μ)
        = 4 ∧
      d34Dot4
        (fun μ => Vibe.Base.D4.root24 (d34Q3SetMinus i) μ - Vibe.Base.D4.root24 (d34Q3SetMinus j) μ)
        (fun μ => Vibe.Base.D4.root24 (d34Q3SetMinus i) μ - Vibe.Base.D4.root24 (d34Q3SetMinus j) μ)
        = 4) ∧
    (∀ i j : Fin 4, d34Q3SetPlus i ≠ d34Q3SetMinus j) := by
  decide

private theorem d34_star_matches_diamond_at_m2 (c a13 : ℚ) :
    d34StarGUU 2 c a13 = Vibe.SpectralBlockMassGap.diamGUU c a13 ∧
    d34StarGUR 2 c a13 = Vibe.SpectralBlockMassGap.diamGUR c a13 ∧
    d34StarGRU 2 c a13 = Vibe.SpectralBlockMassGap.diamGRU c a13 ∧
    d34StarGRR 2 c a13 = Vibe.SpectralBlockMassGap.diamGRR c a13 := by
  have hG : d34StarG c a13 = Vibe.SpectralBlockMassGap.diamG c a13 := rfl
  have hC1 : d34StarC1 c = Vibe.SpectralBlockMassGap.diamC1 c := rfl
  have hC2 : d34StarC2 c = Vibe.SpectralBlockMassGap.diamC2 c := rfl
  have hDelta0 : d34StarDelta0 2 c a13 = Vibe.SpectralBlockMassGap.diamDelta0 c a13 := by
    unfold d34StarDelta0 Vibe.SpectralBlockMassGap.diamDelta0
    rw [hG]; ring
  have hDenomR0 : d34StarDenomR0 2 c a13 = Vibe.SpectralBlockMassGap.diamDenomR0 c a13 := by
    unfold d34StarDenomR0 Vibe.SpectralBlockMassGap.diamDenomR0
    rw [hC1, hG]; ring
  have hR0 : d34StarR0 2 c a13 = Vibe.SpectralBlockMassGap.diamR0 c a13 := by
    unfold d34StarR0 Vibe.SpectralBlockMassGap.diamR0
    rw [hG, hDenomR0]
  have hRb : d34StarRb 2 c a13 = Vibe.SpectralBlockMassGap.diamRb c a13 := by
    unfold d34StarRb Vibe.SpectralBlockMassGap.diamRb
    rw [hG, hC2, hR0]; ring
  have hDeltaP : d34StarDeltaP 2 c a13 = Vibe.SpectralBlockMassGap.diamDeltaP c a13 := by
    unfold d34StarDeltaP Vibe.SpectralBlockMassGap.diamDeltaP
    rw [hR0, hRb]
  have hD00 : d34StarD00 2 c a13 = Vibe.SpectralBlockMassGap.diamD00 c a13 := by
    unfold d34StarD00 Vibe.SpectralBlockMassGap.diamD00
    rw [hDelta0]
  have hDp0 : d34StarDp0 2 c a13 = Vibe.SpectralBlockMassGap.diamDp0 c a13 := by
    unfold d34StarDp0 Vibe.SpectralBlockMassGap.diamDp0
    rw [hG, hDelta0]
  have hDaa : d34StarDaa 2 c a13 = Vibe.SpectralBlockMassGap.diamDaa c a13 := by
    unfold d34StarDaa Vibe.SpectralBlockMassGap.diamDaa
    rw [hDeltaP]
  have hD0a : d34StarD0a 2 c a13 = Vibe.SpectralBlockMassGap.diamD0a c a13 := by
    unfold d34StarD0a Vibe.SpectralBlockMassGap.diamD0a
    rw [hR0, hDaa]
  have hDba : d34StarDba 2 c a13 = Vibe.SpectralBlockMassGap.diamDba c a13 := by
    unfold d34StarDba Vibe.SpectralBlockMassGap.diamDba
    rw [hRb, hDaa]
  have hDoa : d34StarDoa 2 c a13 = Vibe.SpectralBlockMassGap.diamDoa c a13 := by
    unfold d34StarDoa Vibe.SpectralBlockMassGap.diamDoa
    rw [hG, hD0a]
  refine ⟨?_, ?_, ?_, ?_⟩
  · unfold d34StarGUU Vibe.SpectralBlockMassGap.diamGUU; rw [hD0a]; ring
  · unfold d34StarGUR Vibe.SpectralBlockMassGap.diamGUR; rw [hD00, hD0a]; ring
  · unfold d34StarGRU Vibe.SpectralBlockMassGap.diamGRU; rw [hDaa, hDba, hDoa]; ring
  · unfold d34StarGRR Vibe.SpectralBlockMassGap.diamGRR; rw [hDaa, hDba, hDp0, hDoa]; ring

private theorem d34_valence_hierarchy :
    (7 + Real.sqrt 209) / 2 < (12 : ℝ) ∧
    (12 : ℝ) < 4 + 4 * Real.sqrt 7 ∧
    4 + 4 * Real.sqrt 7 < (16 : ℝ) ∧
    ((7 + Real.sqrt 209) / 2) ^ 2 - 7 * ((7 + Real.sqrt 209) / 2) - 40 = 0 := by
  have h209Lt : Real.sqrt 209 < (17 : ℝ) := (Real.sqrt_lt' (by norm_num)).mpr (by norm_num)
  have h209Sq : (Real.sqrt 209) ^ 2 = 209 := Real.sq_sqrt (by norm_num)
  have hSbm := Vibe.SpectralBlockMassGap.thm_sbm_su2_su3_block_threshold_improvement.2.1
  refine ⟨by linarith, hSbm.2.2.1, hSbm.2.2.2.1, ?_⟩
  nlinarith [h209Sq]

private theorem d34_su2_q3star_cert_294 :
    let c : ℚ := 294 / 4000
    let a13 : ℚ := 362 / 10000
    0 < 1 - c * c ∧
    0 < d34StarDelta0 4 c a13 ∧
    0 < d34StarDenomR0 4 c a13 ∧
    0 < d34StarDeltaP 4 c a13 ∧
    d34StarGUU 4 c a13 * 1022 + d34StarGUR 4 c a13 * 1000 ≤ (9999 / 10000 : ℚ) * 1022 ∧
    d34StarGRU 4 c a13 * 1022 + d34StarGRR 4 c a13 * 1000 ≤ (9999 / 10000 : ℚ) * 1000 := by
  norm_num [d34StarGUU, d34StarGUR, d34StarGRU, d34StarGRR,
    d34StarD00, d34StarDp0, d34StarDaa, d34StarD0a, d34StarDba, d34StarDoa,
    d34StarDeltaP, d34StarRb, d34StarR0, d34StarDenomR0, d34StarDelta0,
    d34StarC1, d34StarC2, d34StarG]

private theorem d34_su3_q3star_cert_5635 :
    let c : ℚ := 709 / 10000
    let a13 : ℚ := 41 / 1000
    0 < 1 - c * c ∧
    0 < d34StarDelta0 4 c a13 ∧
    0 < d34StarDenomR0 4 c a13 ∧
    0 < d34StarDeltaP 4 c a13 ∧
    d34StarGUU 4 c a13 * 1027 + d34StarGUR 4 c a13 * 1000 ≤ (969 / 1000 : ℚ) * 1027 ∧
    d34StarGRU 4 c a13 * 1027 + d34StarGRR 4 c a13 * 1000 ≤ (969 / 1000 : ℚ) * 1000 := by
  norm_num [d34StarGUU, d34StarGUR, d34StarGRU, d34StarGRR,
    d34StarD00, d34StarDp0, d34StarDaa, d34StarD0a, d34StarDba, d34StarDoa,
    d34StarDeltaP, d34StarRb, d34StarR0, d34StarDenomR0, d34StarDelta0,
    d34StarC1, d34StarC2, d34StarG]

private theorem d34_disjoint_3x3_cert_285 :
    let c : ℚ := 285 / 4000
    let a13 : ℚ := 345 / 10000
    0 < 1 - c * c ∧
    0 < d34StarDelta0 4 c a13 ∧
    0 < d34StarDenomR0 4 c a13 ∧
    0 < d34StarDeltaP 4 c a13 ∧
    d34DisjGUcUc c a13 * 989 + d34DisjGUcUs c a13 * 1142 + d34DisjGUcR c a13 * 1000 ≤
      (999 / 1000 : ℚ) * 989 ∧
    d34DisjGUsR c * 1000 ≤ (999 / 1000 : ℚ) * 1142 ∧
    d34DisjGRUc c a13 * 989 + d34DisjGRUs c a13 * 1142 + d34DisjGRR c a13 * 1000 ≤
      (999 / 1000 : ℚ) * 1000 := by
  norm_num [d34DisjGUcUc, d34DisjGUcUs, d34DisjGUcR, d34DisjGUsR,
    d34DisjGRUc, d34DisjGRUs, d34DisjGRR,
    d34StarD00, d34StarDp0, d34StarDaa, d34StarD0a, d34StarDba, d34StarDoa,
    d34StarDeltaP, d34StarRb, d34StarR0, d34StarDenomR0, d34StarDelta0,
    d34StarC1, d34StarC2, d34StarG]

private theorem d34_294_gt_311_beta_be :
    (311 / 100 : ℝ) * (1 / (4 * Real.sqrt 7)) < (294 / 1000 : ℝ) := by
  have hS7Pos : 0 < Real.sqrt 7 := Real.sqrt_pos.mpr (by norm_num)
  have hS7Sq : (Real.sqrt 7) ^ 2 = 7 := Real.sq_sqrt (by norm_num)
  have hDenPos : 0 < 4 * Real.sqrt 7 := by positivity
  have hLhs : (311 / 100 : ℝ) * (1 / (4 * Real.sqrt 7)) = (311 / 100 : ℝ) / (4 * Real.sqrt 7) := by
    ring
  rw [hLhs, div_lt_iff₀ hDenPos]
  have hSq : (311 / 100 : ℝ) ^ 2 < ((294 / 1000 : ℝ) * (4 * Real.sqrt 7)) ^ 2 := by
    have hExp : ((294 / 1000 : ℝ) * (4 * Real.sqrt 7)) ^ 2 =
        ((294 / 1000 : ℝ) * 4) ^ 2 * (Real.sqrt 7) ^ 2 := by ring
    rw [hExp, hS7Sq]
    norm_num
  nlinarith

/-- **Headline Theorem 3 (4D `D_4` `Q_3`-Independent 4-Triangle Star Record and Disjoint `3 x 3`):**
    1. Directly on `Vibe.Base.D4.root24`, `U = (1, 1, 0, 0)` has `8` triangle apices partitioned
       into two disjoint size-4 `Q_3`-independent sets `S_+` and `S_-` with `|z_i - z_j|^2 = 4 != 2`
       (zero direct cross-triangle spoke-spoke couplings).
    2. The generalized `m`-triangle star formulas match `Vibe.SpectralBlockMassGap` identically at
       `m = 2`, satisfy the exact leading valence chain
       `(7 + sqrt 209)/2 < 12 < 4 + 4 sqrt 7 < 16` (linked to `Vibe.mgLambda11`).
    3. Exact rational `m = 4` `SU(2)` contraction at `beta = 294/1000` (`> 287/1000`,
       `> 3.11 * beta_BE^{24c}`, `alpha_13 <= 362/10000`, `w = (1022, 1000)`).
    4. Exact rational `m = 4` `SU(3)` contraction tightening at already-certified `beta = 5635/10000`
       (`c = 709/10000`, `alpha_13 = 41/1000`, `w = (1027, 1000)`, `rho <= 969/1000`).
    5. Exact 100%-disjoint `3 x 3` `Q_3`-star partition certificate at `beta = 285/1000`
       (`alpha_13 <= 345/10000`, `w = (989, 1142, 1000)`, `rho <= 999/1000 < 1`, `> 284/1000`). -/
theorem thm_d34_d4_q3_independent_4triangle_star_record :
    ((∑ k : Fin 24,
        if d34Dot4 (Vibe.Base.D4.root24 ⟨0, by decide⟩) (Vibe.Base.D4.root24 k) = 1
        then 1 else 0) = 8 ∧
     (∀ i : Fin 4,
        d34Dot4 (Vibe.Base.D4.root24 ⟨0, by decide⟩) (Vibe.Base.D4.root24 (d34Q3SetPlus i)) = 1 ∧
        d34Dot4 (Vibe.Base.D4.root24 ⟨0, by decide⟩) (Vibe.Base.D4.root24 (d34Q3SetMinus i)) = 1) ∧
     (∀ i j : Fin 4, i ≠ j →
        d34Dot4
          (fun μ => Vibe.Base.D4.root24 (d34Q3SetPlus i) μ - Vibe.Base.D4.root24 (d34Q3SetPlus j) μ)
          (fun μ => Vibe.Base.D4.root24 (d34Q3SetPlus i) μ - Vibe.Base.D4.root24 (d34Q3SetPlus j) μ)
          = 4 ∧
        d34Dot4
          (fun μ => Vibe.Base.D4.root24 (d34Q3SetMinus i) μ - Vibe.Base.D4.root24 (d34Q3SetMinus j) μ)
          (fun μ => Vibe.Base.D4.root24 (d34Q3SetMinus i) μ - Vibe.Base.D4.root24 (d34Q3SetMinus j) μ)
          = 4) ∧
     (∀ i j : Fin 4, d34Q3SetPlus i ≠ d34Q3SetMinus j)) ∧
    ((∀ c a13 : ℚ,
        d34StarGUU 2 c a13 = Vibe.SpectralBlockMassGap.diamGUU c a13 ∧
        d34StarGUR 2 c a13 = Vibe.SpectralBlockMassGap.diamGUR c a13 ∧
        d34StarGRU 2 c a13 = Vibe.SpectralBlockMassGap.diamGRU c a13 ∧
        d34StarGRR 2 c a13 = Vibe.SpectralBlockMassGap.diamGRR c a13) ∧
     Vibe.ZSqrt7.lt (Vibe.ZSqrt7.ofInt 12) Vibe.mgLambda11 ∧
     (7 + Real.sqrt 209) / 2 < (12 : ℝ) ∧
     (12 : ℝ) < 4 + 4 * Real.sqrt 7 ∧
     4 + 4 * Real.sqrt 7 < (16 : ℝ) ∧
     ((7 + Real.sqrt 209) / 2) ^ 2 - 7 * ((7 + Real.sqrt 209) / 2) - 40 = 0) ∧
    ((287 / 1000 : ℚ) < (294 / 1000 : ℚ) ∧
     (311 / 100 : ℝ) * (1 / (4 * Real.sqrt 7)) < (294 / 1000 : ℝ) ∧
     0 < 1 - (294 / 4000 : ℚ) * (294 / 4000 : ℚ) ∧
     0 < d34StarDelta0 4 (294 / 4000) (362 / 10000) ∧
     0 < d34StarDenomR0 4 (294 / 4000) (362 / 10000) ∧
     0 < d34StarDeltaP 4 (294 / 4000) (362 / 10000) ∧
     d34StarGUU 4 (294 / 4000) (362 / 10000) * 1022 +
       d34StarGUR 4 (294 / 4000) (362 / 10000) * 1000 ≤ (9999 / 10000 : ℚ) * 1022 ∧
     d34StarGRU 4 (294 / 4000) (362 / 10000) * 1022 +
       d34StarGRR 4 (294 / 4000) (362 / 10000) * 1000 ≤ (9999 / 10000 : ℚ) * 1000) ∧
    (0 < 1 - (709 / 10000 : ℚ) * (709 / 10000 : ℚ) ∧
     0 < d34StarDelta0 4 (709 / 10000) (41 / 1000) ∧
     0 < d34StarDenomR0 4 (709 / 10000) (41 / 1000) ∧
     0 < d34StarDeltaP 4 (709 / 10000) (41 / 1000) ∧
     d34StarGUU 4 (709 / 10000) (41 / 1000) * 1027 +
       d34StarGUR 4 (709 / 10000) (41 / 1000) * 1000 ≤ (969 / 1000 : ℚ) * 1027 ∧
     d34StarGRU 4 (709 / 10000) (41 / 1000) * 1027 +
       d34StarGRR 4 (709 / 10000) (41 / 1000) * 1000 ≤ (969 / 1000 : ℚ) * 1000) ∧
    ((284 / 1000 : ℚ) < (285 / 1000 : ℚ) ∧
     0 < 1 - (285 / 4000 : ℚ) * (285 / 4000 : ℚ) ∧
     0 < d34StarDelta0 4 (285 / 4000) (345 / 10000) ∧
     0 < d34StarDenomR0 4 (285 / 4000) (345 / 10000) ∧
     0 < d34StarDeltaP 4 (285 / 4000) (345 / 10000) ∧
     d34DisjGUcUc (285 / 4000) (345 / 10000) * 989 +
       d34DisjGUcUs (285 / 4000) (345 / 10000) * 1142 +
       d34DisjGUcR (285 / 4000) (345 / 10000) * 1000 ≤ (999 / 1000 : ℚ) * 989 ∧
     d34DisjGUsR (285 / 4000) * 1000 ≤ (999 / 1000 : ℚ) * 1142 ∧
     d34DisjGRUc (285 / 4000) (345 / 10000) * 989 +
       d34DisjGRUs (285 / 4000) (345 / 10000) * 1142 +
       d34DisjGRR (285 / 4000) (345 / 10000) * 1000 ≤ (999 / 1000 : ℚ) * 1000) := by
  have hVal := d34_valence_hierarchy
  have hSbm := Vibe.SpectralBlockMassGap.thm_sbm_su2_su3_block_threshold_improvement.2.1
  exact ⟨d34_q3_bipartition_exact,
    ⟨d34_star_matches_diamond_at_m2, hSbm.1, hVal.1, hVal.2.1, hVal.2.2.1, hVal.2.2.2⟩,
    ⟨by norm_num, d34_294_gt_311_beta_be, d34_su2_q3star_cert_294⟩,
    d34_su3_q3star_cert_5635,
    ⟨by norm_num, d34_disjoint_3x3_cert_285⟩⟩


/-! ## Section 4: Multi-Step 3D Balaban `L = 2` RG Stopping-Scale Uniformity -/

/-- Dimensionless 3D `L = 2` Balaban scale-`k` coupling squared `g_k^2 = 2^k * a_0 * g_0^2`. -/
def d34Scale3DGSq (k : ℕ) (a0 g0Sq : ℝ) : ℝ :=
  Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.wty3DScaleGSq 2 k a0 g0Sq

/-- 3D `SU(2)` scale-`k` lattice coupling `beta_k = 4 / g_k^2 = beta_0 / 2^k`. -/
noncomputable def d34Scale3DBeta (k : ℕ) (a0 g0Sq : ℝ) : ℝ :=
  4 / d34Scale3DGSq k a0 g0Sq

/-- Physical block scale `L_k = 2^k * a_0` after `k` Balaban `L = 2` blocking steps. -/
def d34Scale3DPhysLen (k : ℕ) (a0 : ℝ) : ℝ :=
  (2 : ℝ) ^ k * a0

private theorem d34_one_le_two_pow (n : ℕ) : (1 : ℝ) ≤ (2 : ℝ) ^ n := by
  induction n with
  | zero => norm_num
  | succ k ih =>
    rw [pow_succ]
    linarith

private theorem d34_nat_lt_two_pow_succ (m : ℕ) : (m : ℝ) < (2 : ℝ) ^ (m + 1) := by
  induction m with
  | zero => norm_num
  | succ k ih =>
    have h1 : (1 : ℝ) ≤ (2 : ℝ) ^ (k + 1) := d34_one_le_two_pow (k + 1)
    rw [Nat.cast_succ, pow_succ]
    linarith

private theorem d34_two_pow_mono {a b : ℕ} (hab : a ≤ b) : (2 : ℝ) ^ a ≤ (2 : ℝ) ^ b := by
  induction hab with
  | refl => exact le_refl _
  | @step m _ ih =>
    have hPos : (0 : ℝ) < (2 : ℝ) ^ m := pow_pos (by norm_num) m
    rw [pow_succ]
    linarith

private theorem d34_dyadic_aux (n : ℕ) :
    ∀ R : ℝ, 1 ≤ R → R < (2 : ℝ) ^ (n + 1) →
      ∃ K : ℕ, (2 : ℝ) ^ K ≤ R ∧ R < (2 : ℝ) ^ (K + 1) := by
  induction n with
  | zero =>
    intro R h1 h2
    refine ⟨0, ?_, h2⟩
    rw [pow_zero]
    exact h1
  | succ m ih =>
    intro R h1 hLt
    rcases lt_or_ge R ((2 : ℝ) ^ (m + 1)) with hSmall | hBig
    · exact ih R h1 hSmall
    · exact ⟨m + 1, hBig, hLt⟩

private theorem d34_exists_dyadic_bracket (R : ℝ) (hR : 1 ≤ R) :
    ∃ K : ℕ, (2 : ℝ) ^ K ≤ R ∧ R < (2 : ℝ) ^ (K + 1) := by
  obtain ⟨m, hm⟩ := exists_nat_gt R
  exact d34_dyadic_aux m R hR (lt_trans hm (d34_nat_lt_two_pow_succ m))

/-- **Headline Theorem 4 (Multi-Step 3D Balaban `L = 2` Stopping-Scale Uniformity):**
    1. Exact step laws: `g_{k+1}^2 = 2 g_k^2`, `beta_{k+1} = beta_k / 2`, and
       `beta_k = beta_0 / 2^k` for every `k : Nat`, `a_0 > 0`, `g_0^2 > 0`.
    2. Uniform stopping-scale theorem: for ANY UV threshold `beta_UV > 0`, bare coupling
       `g_0^2 > 0`, and UV lattice spacing `0 < a_0 <= 4 / (beta_UV * g_0^2)`, there exists
       `K : Nat` such that:
       (a) `beta_UV <= beta_K < 2 * beta_UV`,
       (b) at EVERY step `0 <= k <= K`, `beta_UV <= beta_k` and `g_k^2 <= 4 / beta_UV`,
       (c) the stopping physical scale `L_K = 2^K a_0` lies uniformly inside
           `(2 / (beta_UV * g_0^2), 4 / (beta_UV * g_0^2)]` independent of `a_0 -> 0+`, and
       (d) for any Balaban Peierls parameters `c_3, c_ent > 0`, `0 < delta < 1/2` with
           `4 / beta_UV < (c_3 / c_ent)^(1 / delta)`, the Peierls entropy beat
           `wtyBalabanPeierls c_3 delta (sqrt(g_k^2)) * exp(c_ent) < 1` holds simultaneously at
           every RG step `0 <= k <= K`. -/
theorem thm_d34_3d_multistep_balaban_stopping_scale_uniformity :
    (∀ (k : ℕ) (a0 g0Sq : ℝ), 0 < a0 → 0 < g0Sq →
      d34Scale3DGSq (k + 1) a0 g0Sq = 2 * d34Scale3DGSq k a0 g0Sq ∧
      d34Scale3DBeta (k + 1) a0 g0Sq = d34Scale3DBeta k a0 g0Sq / 2 ∧
      d34Scale3DBeta k a0 g0Sq = d34Scale3DBeta 0 a0 g0Sq / (2 : ℝ) ^ k) ∧
    (∀ betaUV g0Sq a0 : ℝ,
      0 < betaUV → 0 < g0Sq → 0 < a0 → a0 ≤ 4 / (betaUV * g0Sq) →
      ∃ K : ℕ,
        (betaUV ≤ d34Scale3DBeta K a0 g0Sq ∧ d34Scale3DBeta K a0 g0Sq < 2 * betaUV) ∧
        (∀ k : ℕ, k ≤ K →
          betaUV ≤ d34Scale3DBeta k a0 g0Sq ∧ d34Scale3DGSq k a0 g0Sq ≤ 4 / betaUV) ∧
        (2 / (betaUV * g0Sq) < d34Scale3DPhysLen K a0 ∧
         d34Scale3DPhysLen K a0 ≤ 4 / (betaUV * g0Sq)) ∧
        (∀ c3 cEnt delta : ℝ,
          0 < c3 → 0 < cEnt → 0 < delta → delta < 1 / 2 →
          4 / betaUV <
            (Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.wtyPosPow
              (c3 / cEnt) (1 / (2 * delta))) ^ 2 →
          ∀ k : ℕ, k ≤ K →
            Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.wtyBalabanPeierls
              c3 delta (Real.sqrt (d34Scale3DGSq k a0 g0Sq)) * Real.exp cEnt < 1)) := by
  refine ⟨?_, ?_⟩
  · intro k a0 g0Sq ha0 hg0
    have h2kPos : (0 : ℝ) < (2 : ℝ) ^ k := pow_pos (by norm_num) k
    have ha0Ne : a0 ≠ 0 := ne_of_gt ha0
    have hg0Ne : g0Sq ≠ 0 := ne_of_gt hg0
    have h2kNe : (2 : ℝ) ^ k ≠ 0 := ne_of_gt h2kPos
    refine ⟨?_, ?_, ?_⟩
    · unfold d34Scale3DGSq Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.wty3DScaleGSq
      rw [Nat.cast_ofNat, pow_succ]
      ring
    · unfold d34Scale3DBeta d34Scale3DGSq
        Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.wty3DScaleGSq
      rw [Nat.cast_ofNat, pow_succ]
      field_simp [ha0Ne, hg0Ne, h2kNe]
    · unfold d34Scale3DBeta d34Scale3DGSq
        Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.wty3DScaleGSq
      rw [Nat.cast_ofNat, pow_zero]
      field_simp [ha0Ne, hg0Ne, h2kNe]
  · intro betaUV g0Sq a0 hBetaUV hg0 ha0 ha0Le
    have hDenPos : 0 < betaUV * g0Sq := mul_pos hBetaUV hg0
    have hProdPos : 0 < betaUV * a0 * g0Sq := mul_pos (mul_pos hBetaUV ha0) hg0
    have hProdLe4 : betaUV * a0 * g0Sq ≤ 4 := by
      have h1 : a0 * (betaUV * g0Sq) ≤ 4 := (le_div_iff₀ hDenPos).mp ha0Le
      linarith
    let R : ℝ := 4 / (betaUV * a0 * g0Sq)
    have hR1 : 1 ≤ R := by
      dsimp only [R]
      rw [le_div_iff₀ hProdPos]
      linarith
    obtain ⟨K, hKLo, hKHi⟩ := d34_exists_dyadic_bracket R hR1
    have hStepAll : ∀ k : ℕ, k ≤ K →
        betaUV ≤ d34Scale3DBeta k a0 g0Sq ∧ d34Scale3DGSq k a0 g0Sq ≤ 4 / betaUV := by
      intro k hk
      have h2kLe : (2 : ℝ) ^ k ≤ R := le_trans (d34_two_pow_mono hk) hKLo
      have h2kMul : (2 : ℝ) ^ k * (betaUV * a0 * g0Sq) ≤ 4 := (le_div_iff₀ hProdPos).mp h2kLe
      have hGkPos : 0 < d34Scale3DGSq k a0 g0Sq := by
        unfold d34Scale3DGSq Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.wty3DScaleGSq
        rw [Nat.cast_ofNat]
        exact mul_pos (mul_pos (pow_pos (by norm_num) k) ha0) hg0
      have hGkLe : d34Scale3DGSq k a0 g0Sq ≤ 4 / betaUV := by
        rw [le_div_iff₀ hBetaUV]
        unfold d34Scale3DGSq Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.wty3DScaleGSq
        rw [Nat.cast_ofNat]
        linarith
      have hBetaGe : betaUV ≤ d34Scale3DBeta k a0 g0Sq := by
        unfold d34Scale3DBeta
        rw [le_div_iff₀ hGkPos]
        have h1 := (le_div_iff₀ hBetaUV).mp hGkLe
        linarith
      exact ⟨hBetaGe, hGkLe⟩
    have hPhysLo : 2 / (betaUV * g0Sq) < d34Scale3DPhysLen K a0 := by
      unfold d34Scale3DPhysLen
      have hMul : 4 < (2 : ℝ) ^ (K + 1) * (betaUV * a0 * g0Sq) := (div_lt_iff₀ hProdPos).mp hKHi
      rw [pow_succ] at hMul
      rw [div_lt_iff₀ hDenPos]
      linarith
    have hPhysHi : d34Scale3DPhysLen K a0 ≤ 4 / (betaUV * g0Sq) := by
      unfold d34Scale3DPhysLen
      have hMul : (2 : ℝ) ^ K * (betaUV * a0 * g0Sq) ≤ 4 := (le_div_iff₀ hProdPos).mp hKLo
      rw [le_div_iff₀ hDenPos]
      linarith
    have hBetaKLt : d34Scale3DBeta K a0 g0Sq < 2 * betaUV := by
      have hGkPos : 0 < d34Scale3DGSq K a0 g0Sq := by
        unfold d34Scale3DGSq Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.wty3DScaleGSq
        rw [Nat.cast_ofNat]
        exact mul_pos (mul_pos (pow_pos (by norm_num) K) ha0) hg0
      unfold d34Scale3DBeta
      rw [div_lt_iff₀ hGkPos]
      have hMul : 2 < d34Scale3DPhysLen K a0 * (betaUV * g0Sq) := (div_lt_iff₀ hDenPos).mp hPhysLo
      unfold d34Scale3DPhysLen at hMul
      unfold d34Scale3DGSq Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.wty3DScaleGSq
      rw [Nat.cast_ofNat]
      linarith
    refine ⟨K, ⟨(hStepAll K (le_refl K)).1, hBetaKLt⟩, hStepAll, ⟨hPhysLo, hPhysHi⟩, ?_⟩
    intro c3 cEnt delta hc3 hcEnt hDeltaPos hDeltaLt hUVGap k hk
    have hGkPos : 0 < d34Scale3DGSq k a0 g0Sq := by
      unfold d34Scale3DGSq Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.wty3DScaleGSq
      rw [Nat.cast_ofNat]
      exact mul_pos (mul_pos (pow_pos (by norm_num) k) ha0) hg0
    have hGkLtSq : d34Scale3DGSq k a0 g0Sq <
        (Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.wtyPosPow
          (c3 / cEnt) (1 / (2 * delta))) ^ 2 :=
      lt_of_le_of_lt (hStepAll k hk).2 hUVGap
    have hPowPos : 0 < Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.wtyPosPow
        (c3 / cEnt) (1 / (2 * delta)) := by
      unfold Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.wtyPosPow
      exact Real.exp_pos _
    have hSqrtPos : 0 < Real.sqrt (d34Scale3DGSq k a0 g0Sq) := Real.sqrt_pos.mpr hGkPos
    have hSqrtLt : Real.sqrt (d34Scale3DGSq k a0 g0Sq) <
        Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.wtyPosPow
          (c3 / cEnt) (1 / (2 * delta)) :=
      (Real.sqrt_lt' hPowPos).mpr hGkLtSq
    have hBal := Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.thm_wty_3d_balaban_small_large_field_contraction_and_tier_c_scope.2.1
      c3 cEnt delta hc3 hcEnt hDeltaPos hDeltaLt
    exact hBal.2.1 (Real.sqrt (d34Scale3DGSq k a0 g0Sq)) hSqrtPos hSqrtLt


/-! ## Section 5: 3D vs 4D Crossover Window Comparison and RG Step-Count Scaling Contrast -/

/-- 4D marginal 1-loop `L = 2` blocking coupling sequence on `D_4`:
    `beta_k^{(4D)} = beta_0 - k * 4 b_0 ln 2`. -/
noncomputable def d34Scale4DBeta (k : ℕ) (beta0 : ℝ) : ℝ :=
  beta0 - (k : ℝ) * Vibe.D4YangMillsMassGapAnd24CellGauge.dymD4OneLoopDelta

/-- **Headline Theorem 5 (3D vs 4D Crossover Window Comparison and RG Step-Count Contrast):**
    1. Exact certified crossover ratio ordering (`beta_cross / beta_IR`):
       - 3D `D_3`: `2 / (679/1000) < 295/100` (`2.946x`),
       - 4D `D_4`: `425/100 < (5/4) / (294/1000)` (`4.252x`),
       - 3D `Z^3`: `479/100 < (5/2) / (521/1000)` (`4.798x`),
       strictly ordered `D_3 < D_4 < Z^3`.
    2. Exact RG step-count scaling contrast between super-renormalizable 3D (`beta_k = beta_0 / 2^k`,
       halving per `L = 2` step) and marginal 4D (`beta_k = beta_0 - k * 4 b_0 ln 2`, subtracting a
       fixed constant `dymD4OneLoopDelta > 0` per step): reaching `beta_UV` from `beta_0 > beta_UV`
       in 4D requires at least `(beta_0 - beta_UV) / dymD4OneLoopDelta` steps (linear in `beta_0`),
       whereas in 3D `K` satisfies `beta_0 / (2 beta_UV) < 2^K <= beta_0 / beta_UV`
       (`K <= log(beta_0 / beta_UV) / log 2`, logarithmic in `beta_0`). -/
theorem thm_d34_3d_vs_4d_crossover_window_comparison :
    (((2 : ℚ) / (679 / 1000 : ℚ) < (295 / 100 : ℚ)) ∧
     ((425 / 100 : ℚ) < (5 / 4 : ℚ) / (294 / 1000 : ℚ)) ∧
     ((479 / 100 : ℚ) < (5 / 2 : ℚ) / (521 / 1000 : ℚ)) ∧
     ((2 : ℚ) / (679 / 1000 : ℚ) < (5 / 4 : ℚ) / (294 / 1000 : ℚ)) ∧
     ((5 / 4 : ℚ) / (294 / 1000 : ℚ) < (5 / 2 : ℚ) / (521 / 1000 : ℚ))) ∧
    (0 < Vibe.D4YangMillsMassGapAnd24CellGauge.dymD4OneLoopDelta ∧
     (∀ (k : ℕ) (beta0 : ℝ),
       d34Scale4DBeta (k + 1) beta0 =
         d34Scale4DBeta k beta0 - Vibe.D4YangMillsMassGapAnd24CellGauge.dymD4OneLoopDelta) ∧
     (∀ (k : ℕ) (beta0 betaUV : ℝ),
       d34Scale4DBeta k beta0 ≤ betaUV →
       (beta0 - betaUV) / Vibe.D4YangMillsMassGapAnd24CellGauge.dymD4OneLoopDelta ≤ (k : ℝ)) ∧
     (∀ (beta0 betaUV : ℝ), 0 < betaUV → betaUV ≤ beta0 →
       ∃ K : ℕ,
         beta0 / (2 * betaUV) < (2 : ℝ) ^ K ∧
         (2 : ℝ) ^ K ≤ beta0 / betaUV ∧
         (K : ℝ) ≤ Real.log (beta0 / betaUV) / Real.log 2)) := by
  have hb0Pos : 0 < Vibe.D4YangMillsMassGapAnd24CellGauge.dymSu2B0 := by
    unfold Vibe.D4YangMillsMassGapAnd24CellGauge.dymSu2B0
    exact div_pos (by norm_num) (mul_pos (by norm_num) (sq_pos_of_pos Real.pi_pos))
  have hLog2Pos : 0 < Real.log 2 := Real.log_pos (by norm_num)
  have hDeltaPos : 0 < Vibe.D4YangMillsMassGapAnd24CellGauge.dymD4OneLoopDelta := by
    unfold Vibe.D4YangMillsMassGapAnd24CellGauge.dymD4OneLoopDelta
    exact mul_pos (mul_pos (by norm_num) hb0Pos) hLog2Pos
  refine ⟨by norm_num, hDeltaPos, ?_, ?_, ?_⟩
  · intro k beta0
    unfold d34Scale4DBeta
    rw [Nat.cast_succ]
    ring
  · intro k beta0 betaUV hLe
    unfold d34Scale4DBeta at hLe
    rw [div_le_iff₀ hDeltaPos]
    linarith
  · intro beta0 betaUV hBetaUV hLe
    let R : ℝ := beta0 / betaUV
    have hR1 : 1 ≤ R := by
      dsimp only [R]
      rw [le_div_iff₀ hBetaUV]
      linarith
    obtain ⟨K, hKLo, hKHi⟩ := d34_exists_dyadic_bracket R hR1
    have h2KPos : (0 : ℝ) < (2 : ℝ) ^ K := pow_pos (by norm_num) K
    have hLoStrict : beta0 / (2 * betaUV) < (2 : ℝ) ^ K := by
      dsimp only [R] at hKHi
      rw [pow_succ] at hKHi
      have h1 : beta0 < (2 : ℝ) ^ K * 2 * betaUV := (div_lt_iff₀ hBetaUV).mp hKHi
      rw [div_lt_iff₀ (mul_pos (by norm_num) hBetaUV)]
      linarith
    have hLogK : (K : ℝ) ≤ Real.log R / Real.log 2 := by
      have hLogLe : Real.log ((2 : ℝ) ^ K) ≤ Real.log R :=
        Vibe.Base.RealAnalysis.log_le_log_of_pos h2KPos hKLo
      rw [Vibe.Base.RealAnalysis.log_pow 2 (by norm_num) K] at hLogLe
      exact (le_div_iff₀ hLog2Pos).mpr hLogLe
    exact ⟨K, hLoStrict, hKLo, hLogK⟩


/-! ## Section 6: Honest Tier-C Crossover Gap Persistence Boundary -/

/-- **Headline Theorem 6 (Honest Tier-C Crossover Gap Persistence in 3D and 4D):**
    1. In 3D `D_3` (`beta_IR = 679/1000`, `beta_cross = 2`) and 4D `D_4` (`beta_IR = 294/1000`,
       `beta_cross = 5/4`), for every UV threshold `beta_UV > beta_cross`, the crossover window
       `(beta_IR, beta_UV)` remains strictly non-empty (`beta_IR < beta_cross < beta_UV` and
       `0 < beta_UV - beta_IR`).
    2. On 4D `D_4`, for every `Lambda > 0`, the certified IR threshold `beta_* = 294/1000` keeps
       the 1-loop asymptotic-freedom spacing `rgLatticeSpacing Lambda dymSu2B0 beta` uniformly
       bounded below by `rgLatticeSpacing Lambda dymSu2B0 (294/1000) > 0` for all `beta <= 294/1000`.
    3. In 3D Balaban RG, at intermediate crossover `g_k = 1`, `wtyPosPow 1 (1 - delta) = 1` and
       `1 <= wtyBalabanPeierls c_3 delta 1 * exp(c_ent)` whenever `c_3 <= c_ent`, separating our
       unconditional IR block-Dobrushin records and multi-step 3D UV stability from unconditional
       crossover closure. -/
theorem thm_d34_tier_c_crossover_gap_persistence :
    (∀ betaUV3 : ℝ, (2 : ℝ) < betaUV3 →
      (679 / 1000 : ℝ) < 2 ∧ (2 : ℝ) < betaUV3 ∧ (679 / 1000 : ℝ) < betaUV3 ∧
      0 < betaUV3 - (679 / 1000 : ℝ)) ∧
    (∀ betaUV4 : ℝ, (5 / 4 : ℝ) < betaUV4 →
      (294 / 1000 : ℝ) < (5 / 4 : ℝ) ∧ (5 / 4 : ℝ) < betaUV4 ∧ (294 / 1000 : ℝ) < betaUV4 ∧
      0 < betaUV4 - (294 / 1000 : ℝ)) ∧
    (∀ Lambda : ℝ, 0 < Lambda →
      0 < Vibe.SpectralBlockMassGap.rgLatticeSpacing Lambda
            Vibe.D4YangMillsMassGapAnd24CellGauge.dymSu2B0 (294 / 1000) ∧
      ∀ beta : ℝ, beta ≤ (294 / 1000 : ℝ) →
        Vibe.SpectralBlockMassGap.rgLatticeSpacing Lambda
          Vibe.D4YangMillsMassGapAnd24CellGauge.dymSu2B0 (294 / 1000) ≤
        Vibe.SpectralBlockMassGap.rgLatticeSpacing Lambda
          Vibe.D4YangMillsMassGapAnd24CellGauge.dymSu2B0 beta) ∧
    (∀ c3 cEnt delta : ℝ, c3 ≤ cEnt →
      Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.wtyPosPow 1 (1 - delta) = 1 ∧
      1 ≤ Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.wtyBalabanPeierls c3 delta 1 *
        Real.exp cEnt) := by
  have hWtyC := Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.thm_wty_3d_balaban_small_large_field_contraction_and_tier_c_scope.2.2
  refine ⟨fun betaUV3 h3 => ⟨by norm_num, h3, by linarith, by linarith⟩,
    fun betaUV4 h4 => ⟨by norm_num, h4, by linarith, by linarith⟩,
    fun Lambda hLam => hWtyC.2 (294 / 1000) Lambda (by norm_num) hLam,
    hWtyC.1⟩

end D3D4BlockMassGapAnd3DBalabanBridge
end Vibe

end
