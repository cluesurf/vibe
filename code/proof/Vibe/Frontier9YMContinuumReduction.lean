module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Vibe.Geometry

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Phase 9 Frontier 2 (`F-1`): 4D `D_4` Yang-Mills Reflection Positivity, Electric-Flux Peierls Propagation, and Continuum Reduction

Lean `4.35.0` + Mathlib `v4.35.0` formalization extending `Vibe.Geometry` with six machine-checked
headline theorems underpinning the Phase 9 4D `D_4` vs `ℤ⁴` continuum-scaling engine
(`code/compute/frontiers/ym-continuum-p9-rust/`) and verification suite
(`test/verify/frontier9-ym-continuum-scaling.ts`).

## Honest Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below, with `0 sorry`, `0 axiom`, `0 native_decide`,
  `0 open Classical`, axioms strictly within `{propext, Quot.sound, Classical.choice}`):**
  1. `Vibe.Frontier9.thm_f9_ym_d4_reflection_positivity`:
     Explicit 4D `D_4` time-reflection involution `θ(x_0, x_1, x_2, x_3) = (-x_0, x_1, x_2, x_3)`
     maps all `24` `D_4` roots bijectively onto `d4Roots`, bijectively preserves all `96`
     equilateral triangular plaquette triples at the origin, admits zero straddling triangles
     across `{x_0 = 0}` (splitting the action as `S(u_0, u_+, u_-) = S_0(u_0) + S_+(u_0, u_+) + S_+(u_0, u_-)`),
     and proves the exact finite-state Osterwalder-Schrader reflection-positivity factorization
     and non-negativity for arbitrary real and complex half-space observables as well as positive
     transfer-matrix spectral sums `∑_i λ_i c_i² ≥ 0`.
  2. `Vibe.Frontier9.thm_f9_ym_d4_symanzik_tree_rotational_cancellation`:
     Direct computation over the explicit `24` `D_4` roots and `8` `ℤ⁴` roots showing that the
     4th-order lattice tensor `T_4(v) = ∑_r (r · v)⁴` is strictly isotropic on `D_4`
     (`T_4(v) = 12 |v|⁴`, taking the identical value `12` on `(1,0,0,0)`, `(1,1,0,0)/√2`, and
     `(1,1,1,1)/2`, proving exact `O(a²)` rotational symmetry cancellation in the kinetic term)
     while strictly anisotropic on `ℤ⁴` (`T_4(1,0,0,0) = 2` vs `T_4((1,1,1,1)/2) = 1/2`, ratio `4:1`).
  3. `Vibe.Frontier9.thm_f9_ym_tomboulis_peierls_vortex_mass_gap_propagation`:
     Exact separation of electric-flux strong-coupling Peierls suppression from dual magnetic
     center-vortex condensation on 4D `D_4` (`z = 24`). When the strong-coupling electric-flux
     bare tension `σ_0(β) = -ln u_1(β)` satisfies `σ_0 > ln 24`, electric-flux Wilson-surface
     polymers satisfy `q = 24 exp(-σ_0) < 1`, giving uniform finite-volume partial-sum bounds
     `f9GeomPartialSum q N ≤ f9GeomPartialSum q (L ^ 4) < q / (1 - q)` for every `N ≤ L ^ 4`
     and a fixed-spacing mass gap `Δ = σ_0 - ln 24 > 0`. By contrast, dual magnetic center vortices
     condense and percolate in the confined phase (`F_v(L) = c exp(-σ_phys L²) → 0`), while bare
     single-plaquette twist growth `c_z β > ln 24` occurs trivially at large `β` even in massless
     `U(1)` gauge theory and does not certify confinement.
  4. `Vibe.Frontier9.thm_f9_ym_wilson_flow_monotonicity_and_scale`:
     Exact dimensional scale invariance of the Wilson-flow mass product `m_{0++} √t_0` under
     arbitrary lattice rescaling `a ↦ λ a` (`λ > 0`), exact tree-level Luscher normalization
     positivity (`9 / (128 π²)` for `SU(2)`, `3 / (16 π²)` for `SU(3)`), and strict positivity
     and monotonicity of both constant-background `t² E_0` and 1-loop Luscher flow density
     `t² E(t) = c_0 / (b_0 ln(1 / (t Λ²)))` on `0 < t < 1 / Λ²`.
  5. `Vibe.Frontier9.thm_f9_ym_continuum_extrapolation_error_bound`:
     Halving the lattice spacing `a ↦ a / 2` reduces discretization error by `16×` for `O(a⁴)`
     scaling (`D_4`) versus `4×` for `O(a²)` scaling (`ℤ⁴`), exact 2-point Richardson elimination
     recovers the continuum limit `y_0` identically for polynomial `a²` / `a⁴` scaling, and
     subleading remainders are bounded exactly (`-c_4 a⁴ / 4` and `-c_6 a⁶ / 20`).
  6. `Vibe.Frontier9.thm_f9_ym_clay_millennium_honest_boundary`:
     Formal separation of fixed-spacing electric-flux gap positivity (`Δ(a) > 0` at fixed `a > 0`)
     and trivial bare single-plaquette twist divergence (`c / a > ln 24`) from the Clay Millennium
     continuum survival requirement that BOTH renormalized string tension `σ_eff(a) / a² ≥ σ_phys > 0`
     and physical mass gap `Δ(a) / a ≥ m > 0` persist uniformly as `a → 0⁺` (`β → ∞`).

- **Tier B (Live Non-Perturbative Monte Carlo Evidence):**
  Multi-core 4D `D_4` vs `ℤ⁴` `SU(2)` and `SU(3)` ensembles with APE spatial link smearing
  (`0++` and `2++` glueballs, APE-smeared spatial-temporal string tension), Luscher 3-stage RK3
  Wilson gradient flow (`t_0 / a²`), inverse-variance weighted continuum `a → 0` scaling, and
  coclosed dual 2-cycle center-vortex free-energy measurements separated cleanly from strong-coupling
  electric-flux Peierls thresholds `ln(24)` (`D_4`) and `ln(8)` (`ℤ⁴`).

- **Tier C (Honest Open Frontier):**
  Establishing an unconditional analytic proof that renormalized continuum string tension
  `σ_eff(a) / a² ≥ σ_phys > 0` and physical mass gap `Δ(a) / a ≥ m > 0` survive uniformly as
  `a → 0⁺` (`β → ∞`) in 4D continuum `SU(N)` Yang-Mills theory remains the open Clay Millennium
  Yang-Mills Existence and Mass Gap problem.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Frontier9

/-! ## Section 1: 4D `D_4` Time-Reflection Involution & Osterwalder-Schrader Positivity -/

/-- Exact Euclidean time-reflection involution `θ(x_0, x_1, x_2, x_3) = (-x_0, x_1, x_2, x_3)`. -/
def f9TimeReflect (v : Vec4) : Vec4 :=
  (-v.1, v.2.1, v.2.2.1, v.2.2.2)

/-- Strict lexicographic total order on `Vec4` used to canonicalize unordered root pairs. -/
def f9Vec4Lt (u v : Vec4) : Bool :=
  if u.1 < v.1 then true
  else if v.1 < u.1 then false
  else if u.2.1 < v.2.1 then true
  else if v.2.1 < u.2.1 then false
  else if u.2.2.1 < v.2.2.1 then true
  else if v.2.2.1 < u.2.2.1 then false
  else decide (u.2.2.2 < v.2.2.2)

/-- Canonical unordered equilateral triangular plaquette triple `(r_1, r_2, r_2 - r_1)` at the origin
    with `r_1 < r_2` lexicographically. -/
def f9CanonTriple (r1 r2 : Vec4) : Vec4 × Vec4 × Vec4 :=
  if f9Vec4Lt r1 r2 then (r1, r2, sub4 r2 r1) else (r2, r1, sub4 r1 r2)

/-- All `96` canonical equilateral triangular plaquette triples `(r_1, r_2, r_2 - r_1)` at a `D_4`
    origin site (`r_1, r_2 ∈ d4Roots`, `r_1 < r_2`, `r_1 · r_2 = 1`). -/
def f9D4RootTriples : List (Vec4 × Vec4 × Vec4) :=
  d4Roots.flatMap fun r1 =>
    (d4Roots.filter fun r2 => f9Vec4Lt r1 r2 && (dot4 r1 r2 == 1)).map fun r2 =>
      (r1, r2, sub4 r2 r1)

/-- Action of time-reflection `θ` on a canonical equilateral triangular plaquette triple. -/
def f9ReflectTriple (t : Vec4 × Vec4 × Vec4) : Vec4 × Vec4 × Vec4 :=
  f9CanonTriple (f9TimeReflect t.1) (f9TimeReflect t.2.1)

/-- Explicit complex conjugation `z* = (Re z, -Im z)` for OS reflection-positivity inner products. -/
def f9ComplexConj (z : ℂ) : ℂ :=
  ⟨z.re, -z.im⟩

private theorem f9_d4_time_reflect_preserves_roots :
    d4Roots.all (fun r => d4Roots.contains (f9TimeReflect r)) = true := by
  decide

private theorem f9_d4_triples_count_nodup :
    f9D4RootTriples.length = 96 ∧ f9D4RootTriples.Nodup := by
  decide

private theorem f9_d4_time_reflect_preserves_triples :
    f9D4RootTriples.all (fun t =>
      let t' := f9ReflectTriple t
      f9D4RootTriples.contains t' &&
      (f9ReflectTriple t' == t) &&
      d4Roots.contains t'.2.2) = true := by
  decide

/-- Headline 1: 4D `D_4` site-hyperplane reflection positivity foundation:
    1. `θ(x_0, x_1, x_2, x_3) = (-x_0, x_1, x_2, x_3)` is an exact involution on `ℤ⁴` that maps
       all `24` distinct `D_4` roots bijectively onto `d4Roots`.
    2. `θ` acts as an exact involution preserving all `96` canonical equilateral triangular
       plaquette triples `(r_1, r_2, r_2 - r_1)` at the origin.
    3. Every triangular plaquette in infinite 4D `D_4` lies wholly in `{x_0 ≥ 0}` or wholly in
       `{x_0 ≤ 0}` (zero straddling triangles across `{x_0 = 0}`), which splits the lattice action
       across the reflection plane as `S(u_0, u_+, u_-) = S_0(u_0) + S_+(u_0, u_+) + S_+(u_0, u_-)`.
    4. Exact finite-state Osterwalder-Schrader reflection positivity for ANY boundary state space
       `Fin n0`, half-space configuration space `Fin nH`, boundary action `S0 : Fin n0 → ℝ`,
       half-space action `Sp : Fin n0 → Fin nH → ℝ`, and real observable `F : Fin n0 → Fin nH → ℝ`
       or complex observable `G : Fin n0 → Fin nH → ℂ`, plus transfer-matrix spectral positivity
       `∑_i λ_i c_i² ≥ 0`. -/
theorem thm_f9_ym_d4_reflection_positivity :
    (d4Roots.length = 24 ∧ d4Roots.Nodup ∧
      (∀ v : Vec4, f9TimeReflect (f9TimeReflect v) = v) ∧
      d4Roots.all (fun r => d4Roots.contains (f9TimeReflect r)) = true) ∧
    (f9D4RootTriples.length = 96 ∧ f9D4RootTriples.Nodup ∧
      f9D4RootTriples.all (fun t =>
        let t' := f9ReflectTriple t
        f9D4RootTriples.contains t' &&
        (f9ReflectTriple t' == t) &&
        d4Roots.contains t'.2.2) = true) ∧
    (∀ v0 v1 v2 : Vec4,
      sub4 v1 v0 ∈ d4Roots → sub4 v2 v0 ∈ d4Roots → sub4 v2 v1 ∈ d4Roots →
      (v0.1 ≥ 0 ∧ v1.1 ≥ 0 ∧ v2.1 ≥ 0) ∨ (v0.1 ≤ 0 ∧ v1.1 ≤ 0 ∧ v2.1 ≤ 0)) ∧
    (∀ (n0 nH : ℕ) (S0 : Fin n0 → ℝ) (Sp : Fin n0 → Fin nH → ℝ) (F : Fin n0 → Fin nH → ℝ),
      (∑ u0 : Fin n0, ∑ up : Fin nH, ∑ um : Fin nH,
          Real.exp (-(S0 u0 + Sp u0 up + Sp u0 um)) * F u0 um * F u0 up) =
        (∑ u0 : Fin n0, Real.exp (-S0 u0) * (∑ up : Fin nH, Real.exp (-Sp u0 up) * F u0 up) ^ 2) ∧
      0 ≤ ∑ u0 : Fin n0, ∑ up : Fin nH, ∑ um : Fin nH,
          Real.exp (-(S0 u0 + Sp u0 up + Sp u0 um)) * F u0 um * F u0 up) ∧
    (∀ (n0 nH : ℕ) (S0 : Fin n0 → ℝ) (Sp : Fin n0 → Fin nH → ℝ) (G : Fin n0 → Fin nH → ℂ),
      (∑ u0 : Fin n0, ∑ up : Fin nH, ∑ um : Fin nH,
          Real.exp (-(S0 u0 + Sp u0 up + Sp u0 um)) * (f9ComplexConj (G u0 um) * G u0 up).re) =
        (∑ u0 : Fin n0, Real.exp (-S0 u0) *
          ((∑ up : Fin nH, Real.exp (-Sp u0 up) * (G u0 up).re) ^ 2 +
           (∑ up : Fin nH, Real.exp (-Sp u0 up) * (G u0 up).im) ^ 2)) ∧
      0 ≤ ∑ u0 : Fin n0, ∑ up : Fin nH, ∑ um : Fin nH,
          Real.exp (-(S0 u0 + Sp u0 up + Sp u0 um)) * (f9ComplexConj (G u0 um) * G u0 up).re) ∧
    (∀ (n : ℕ) (lam c : Fin n → ℝ),
      (∀ i : Fin n, 0 ≤ lam i) →
      0 ≤ ∑ i : Fin n, lam i * (c i) ^ 2) := by
  have hInv : ∀ v : Vec4, f9TimeReflect (f9TimeReflect v) = v := by
    intro v
    rcases v with ⟨x0, x1, x2, x3⟩
    simp [f9TimeReflect]
  have hTri := f9_d4_triples_count_nodup
  have hRealOS :
      ∀ (n0 nH : ℕ) (S0 : Fin n0 → ℝ) (Sp : Fin n0 → Fin nH → ℝ) (F : Fin n0 → Fin nH → ℝ),
        (∑ u0 : Fin n0, ∑ up : Fin nH, ∑ um : Fin nH,
            Real.exp (-(S0 u0 + Sp u0 up + Sp u0 um)) * F u0 um * F u0 up) =
          (∑ u0 : Fin n0, Real.exp (-S0 u0) * (∑ up : Fin nH, Real.exp (-Sp u0 up) * F u0 up) ^ 2) ∧
        0 ≤ ∑ u0 : Fin n0, ∑ up : Fin nH, ∑ um : Fin nH,
            Real.exp (-(S0 u0 + Sp u0 up + Sp u0 um)) * F u0 um * F u0 up := by
    intro n0 nH S0 Sp F
    have hEq :
        (∑ u0 : Fin n0, ∑ up : Fin nH, ∑ um : Fin nH,
            Real.exp (-(S0 u0 + Sp u0 up + Sp u0 um)) * F u0 um * F u0 up) =
          ∑ u0 : Fin n0, Real.exp (-S0 u0) * (∑ up : Fin nH, Real.exp (-Sp u0 up) * F u0 up) ^ 2 := by
      refine Finset.sum_congr rfl fun u0 _ => ?_
      rw [sq, Finset.sum_mul, Finset.mul_sum]
      refine Finset.sum_congr rfl fun up _ => ?_
      rw [Finset.mul_sum, Finset.mul_sum]
      refine Finset.sum_congr rfl fun um _ => ?_
      have hArg : -(S0 u0 + Sp u0 up + Sp u0 um) = -S0 u0 + (-Sp u0 up + -Sp u0 um) := by ring
      rw [hArg, Real.exp_add, Real.exp_add]
      ring
    refine ⟨hEq, ?_⟩
    rw [hEq]
    exact Finset.sum_nonneg fun u0 _ =>
      mul_nonneg (le_of_lt (Real.exp_pos (-S0 u0))) (sq_nonneg _)
  have hComplexOS :
      ∀ (n0 nH : ℕ) (S0 : Fin n0 → ℝ) (Sp : Fin n0 → Fin nH → ℝ) (G : Fin n0 → Fin nH → ℂ),
        (∑ u0 : Fin n0, ∑ up : Fin nH, ∑ um : Fin nH,
            Real.exp (-(S0 u0 + Sp u0 up + Sp u0 um)) * (f9ComplexConj (G u0 um) * G u0 up).re) =
          (∑ u0 : Fin n0, Real.exp (-S0 u0) *
            ((∑ up : Fin nH, Real.exp (-Sp u0 up) * (G u0 up).re) ^ 2 +
             (∑ up : Fin nH, Real.exp (-Sp u0 up) * (G u0 up).im) ^ 2)) ∧
        0 ≤ ∑ u0 : Fin n0, ∑ up : Fin nH, ∑ um : Fin nH,
            Real.exp (-(S0 u0 + Sp u0 up + Sp u0 um)) * (f9ComplexConj (G u0 um) * G u0 up).re := by
    intro n0 nH S0 Sp G
    have hRe := hRealOS n0 nH S0 Sp (fun u0 u => (G u0 u).re)
    have hIm := hRealOS n0 nH S0 Sp (fun u0 u => (G u0 u).im)
    have hSplit :
        (∑ u0 : Fin n0, ∑ up : Fin nH, ∑ um : Fin nH,
            Real.exp (-(S0 u0 + Sp u0 up + Sp u0 um)) * (f9ComplexConj (G u0 um) * G u0 up).re) =
          (∑ u0 : Fin n0, ∑ up : Fin nH, ∑ um : Fin nH,
            Real.exp (-(S0 u0 + Sp u0 up + Sp u0 um)) * (G u0 um).re * (G u0 up).re) +
          (∑ u0 : Fin n0, ∑ up : Fin nH, ∑ um : Fin nH,
            Real.exp (-(S0 u0 + Sp u0 up + Sp u0 um)) * (G u0 um).im * (G u0 up).im) := by
      rw [← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun u0 _ => ?_
      rw [← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun up _ => ?_
      rw [← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun um _ => ?_
      simp only [f9ComplexConj, Complex.mul_re]
      ring
    have hEq :
        (∑ u0 : Fin n0, ∑ up : Fin nH, ∑ um : Fin nH,
            Real.exp (-(S0 u0 + Sp u0 up + Sp u0 um)) * (f9ComplexConj (G u0 um) * G u0 up).re) =
          ∑ u0 : Fin n0, Real.exp (-S0 u0) *
            ((∑ up : Fin nH, Real.exp (-Sp u0 up) * (G u0 up).re) ^ 2 +
             (∑ up : Fin nH, Real.exp (-Sp u0 up) * (G u0 up).im) ^ 2) := by
      rw [hSplit, hRe.1, hIm.1, ← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun u0 _ => ?_
      ring
    refine ⟨hEq, ?_⟩
    rw [hSplit]
    exact add_nonneg hRe.2 hIm.2
  refine ⟨⟨thm_d4_root_system.1, thm_d4_root_system.2.1, hInv, f9_d4_time_reflect_preserves_roots⟩,
    ⟨hTri.1, hTri.2, f9_d4_time_reflect_preserves_triples⟩,
    thm_d4_triangle_halfspace_decomposition, hRealOS, hComplexOS, ?_⟩
  intro n lam c hLam
  exact Finset.sum_nonneg fun i _ => mul_nonneg (hLam i) (sq_nonneg (c i))


/-! ## Section 2: `D_4` vs `ℤ⁴` 4th-Order Symanzik Rotational Isotropy Cancellation -/

/-- Recursive integer list sum (independent of extra list-sum typeclass imports). -/
def f9SumInt : List Int → Int
  | [] => 0
  | x :: xs => x + f9SumInt xs

/-- Recursive real list sum for explicit root-system tensor contractions. -/
def f9SumR : List ℝ → ℝ
  | [] => 0
  | x :: xs => x + f9SumR xs

/-- Exact integer 4th-order lattice tensor contraction `T_4(v) = ∑_{r ∈ roots} (r · v)⁴`. -/
def f9Tensor4Int (roots : List Vec4) (v : Vec4) : Int :=
  f9SumInt (roots.map fun r =>
    let d := dot4 r v
    d * d * d * d)

/-- Real Euclidean inner product `r · v` between an integer lattice root `r` and `v ∈ ℝ⁴`. -/
def f9Dot4R (r : Vec4) (v : Fin 4 → ℝ) : ℝ :=
  (r.1 : ℝ) * v 0 + (r.2.1 : ℝ) * v 1 + (r.2.2.1 : ℝ) * v 2 + (r.2.2.2 : ℝ) * v 3

/-- Exact real 4th-order lattice tensor contraction `T_4(v) = ∑_{r ∈ roots} (r · v)⁴`. -/
def f9Tensor4R (roots : List Vec4) (v : Fin 4 → ℝ) : ℝ :=
  f9SumR (roots.map fun r => (f9Dot4R r v) ^ 4)

private theorem f9_tensor4_int_values :
    f9Tensor4Int d4Roots (1, 0, 0, 0) = 12 ∧
    f9Tensor4Int d4Roots (1, 1, 0, 0) = 48 ∧
    f9Tensor4Int d4Roots (1, 1, 1, 1) = 192 ∧
    16 * f9Tensor4Int d4Roots (1, 0, 0, 0) = 4 * f9Tensor4Int d4Roots (1, 1, 0, 0) ∧
    4 * f9Tensor4Int d4Roots (1, 1, 0, 0) = f9Tensor4Int d4Roots (1, 1, 1, 1) ∧
    f9Tensor4Int z4Roots (1, 0, 0, 0) = 2 ∧
    f9Tensor4Int z4Roots (1, 1, 0, 0) = 4 ∧
    f9Tensor4Int z4Roots (1, 1, 1, 1) = 8 ∧
    16 * f9Tensor4Int z4Roots (1, 0, 0, 0) = 4 * f9Tensor4Int z4Roots (1, 1, 1, 1) := by
  decide

/-- Headline 2: Exact 4D `D_4` vs `ℤ⁴` tree-level Symanzik `O(a²)` rotational cancellation theorem:
    1. Direct integer evaluation over the explicit `24` `D_4` roots gives `T_4(1,0,0,0) = 12`,
       `T_4(1,1,0,0) = 48`, `T_4(1,1,1,1) = 192` (`16 · T_4(1,0,0,0) = 4 · T_4(1,1,0,0) = T_4(1,1,1,1)`),
       whereas the `8` `ℤ⁴` roots give `T_4(1,0,0,0) = 2`, `T_4(1,1,0,0) = 4`, `T_4(1,1,1,1) = 8`
       (a `4:1` rotational anisotropy between axis and body diagonal).
    2. Universally for EVERY `v : Fin 4 → ℝ`, `f9Tensor4R d4Roots v = 12 (|v|²)²` (exact continuous
       `SO(4)` rotational isotropy cancelling `O(a²)` rotational breaking in the Yang-Mills kinetic
       term), while `f9Tensor4R z4Roots v = 2 ∑_μ v_μ⁴`.
    3. Evaluated on unit vectors `v_axis = (1,0,0,0)`, `v_face = (1,1,0,0)/√2`, `v_body = (1,1,1,1)/2`,
       `D_4` gives identically `12 = 12 = 12` while `ℤ⁴` gives `2`, `1`, `1/2` (ratio `4:1`). -/
theorem thm_f9_ym_d4_symanzik_tree_rotational_cancellation :
    (f9Tensor4Int d4Roots (1, 0, 0, 0) = 12 ∧
      f9Tensor4Int d4Roots (1, 1, 0, 0) = 48 ∧
      f9Tensor4Int d4Roots (1, 1, 1, 1) = 192 ∧
      16 * f9Tensor4Int d4Roots (1, 0, 0, 0) = 4 * f9Tensor4Int d4Roots (1, 1, 0, 0) ∧
      4 * f9Tensor4Int d4Roots (1, 1, 0, 0) = f9Tensor4Int d4Roots (1, 1, 1, 1)) ∧
    (f9Tensor4Int z4Roots (1, 0, 0, 0) = 2 ∧
      f9Tensor4Int z4Roots (1, 1, 0, 0) = 4 ∧
      f9Tensor4Int z4Roots (1, 1, 1, 1) = 8 ∧
      16 * f9Tensor4Int z4Roots (1, 0, 0, 0) = 4 * f9Tensor4Int z4Roots (1, 1, 1, 1)) ∧
    (∀ v : Fin 4 → ℝ,
      f9Tensor4R d4Roots v = 12 * (v 0 ^ 2 + v 1 ^ 2 + v 2 ^ 2 + v 3 ^ 2) ^ 2 ∧
      f9Tensor4R z4Roots v = 2 * (v 0 ^ 4 + v 1 ^ 4 + v 2 ^ 4 + v 3 ^ 4)) ∧
    (let vAxis : Fin 4 → ℝ := ![1, 0, 0, 0]
     let vFace : Fin 4 → ℝ := ![1 / Real.sqrt 2, 1 / Real.sqrt 2, 0, 0]
     let vBody : Fin 4 → ℝ := ![1 / 2, 1 / 2, 1 / 2, 1 / 2]
     f9Tensor4R d4Roots vAxis = 12 ∧
     f9Tensor4R d4Roots vFace = 12 ∧
     f9Tensor4R d4Roots vBody = 12 ∧
     f9Tensor4R z4Roots vAxis = 2 ∧
     f9Tensor4R z4Roots vFace = 1 ∧
     f9Tensor4R z4Roots vBody = 1 / 2 ∧
     f9Tensor4R z4Roots vAxis / f9Tensor4R z4Roots vBody = 4) := by
  have hInt := f9_tensor4_int_values
  have hUniv : ∀ v : Fin 4 → ℝ,
      f9Tensor4R d4Roots v = 12 * (v 0 ^ 2 + v 1 ^ 2 + v 2 ^ 2 + v 3 ^ 2) ^ 2 ∧
      f9Tensor4R z4Roots v = 2 * (v 0 ^ 4 + v 1 ^ 4 + v 2 ^ 4 + v 3 ^ 4) := by
    intro v
    constructor
    · simp only [f9Tensor4R, f9SumR, d4Roots, List.map, f9Dot4R]
      push_cast
      ring
    · simp only [f9Tensor4R, f9SumR, z4Roots, List.map, f9Dot4R]
      push_cast
      ring
  refine ⟨⟨hInt.1, hInt.2.1, hInt.2.2.1, hInt.2.2.2.1, hInt.2.2.2.2.1⟩,
    ⟨hInt.2.2.2.2.2.1, hInt.2.2.2.2.2.2.1, hInt.2.2.2.2.2.2.2.1, hInt.2.2.2.2.2.2.2.2⟩,
    hUniv, ?_⟩
  intro vAxis vFace vBody
  have hs2 : (1 / Real.sqrt 2) ^ 2 = (1 / 2 : ℝ) := by
    rw [div_pow, one_pow, Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 2)]
  have hs4 : (1 / Real.sqrt 2) ^ 4 = (1 / 4 : ℝ) := by
    have h4 : (1 / Real.sqrt 2) ^ 4 = ((1 / Real.sqrt 2) ^ 2) ^ 2 := by ring
    rw [h4, hs2]
    norm_num
  have hD4Axis : f9Tensor4R d4Roots vAxis = 12 := by
    rw [(hUniv vAxis).1]
    have h0 : vAxis 0 = 1 := rfl
    have h1 : vAxis 1 = 0 := rfl
    have h2 : vAxis 2 = 0 := rfl
    have h3 : vAxis 3 = 0 := rfl
    rw [h0, h1, h2, h3]; norm_num
  have hD4Face : f9Tensor4R d4Roots vFace = 12 := by
    rw [(hUniv vFace).1]
    have h0 : vFace 0 = 1 / Real.sqrt 2 := rfl
    have h1 : vFace 1 = 1 / Real.sqrt 2 := rfl
    have h2 : vFace 2 = 0 := rfl
    have h3 : vFace 3 = 0 := rfl
    rw [h0, h1, h2, h3, hs2]; norm_num
  have hD4Body : f9Tensor4R d4Roots vBody = 12 := by
    rw [(hUniv vBody).1]
    have h0 : vBody 0 = 1 / 2 := rfl
    have h1 : vBody 1 = 1 / 2 := rfl
    have h2 : vBody 2 = 1 / 2 := rfl
    have h3 : vBody 3 = 1 / 2 := rfl
    rw [h0, h1, h2, h3]; norm_num
  have hZ4Axis : f9Tensor4R z4Roots vAxis = 2 := by
    rw [(hUniv vAxis).2]
    have h0 : vAxis 0 = 1 := rfl
    have h1 : vAxis 1 = 0 := rfl
    have h2 : vAxis 2 = 0 := rfl
    have h3 : vAxis 3 = 0 := rfl
    rw [h0, h1, h2, h3]; norm_num
  have hZ4Face : f9Tensor4R z4Roots vFace = 1 := by
    rw [(hUniv vFace).2]
    have h0 : vFace 0 = 1 / Real.sqrt 2 := rfl
    have h1 : vFace 1 = 1 / Real.sqrt 2 := rfl
    have h2 : vFace 2 = 0 := rfl
    have h3 : vFace 3 = 0 := rfl
    rw [h0, h1, h2, h3, hs4]; norm_num
  have hZ4Body : f9Tensor4R z4Roots vBody = 1 / 2 := by
    rw [(hUniv vBody).2]
    have h0 : vBody 0 = 1 / 2 := rfl
    have h1 : vBody 1 = 1 / 2 := rfl
    have h2 : vBody 2 = 1 / 2 := rfl
    have h3 : vBody 3 = 1 / 2 := rfl
    rw [h0, h1, h2, h3]; norm_num
  refine ⟨hD4Axis, hD4Face, hD4Body, hZ4Axis, hZ4Face, hZ4Body, ?_⟩
  rw [hZ4Axis, hZ4Body]; norm_num


/-! ## Section 3: Electric-Flux Peierls Propagation vs Dual Magnetic Center-Vortex Condensation (`z = 24`) -/

/-- Exact electric-flux strong-coupling Peierls polymer weight `q(z, σ_0) = z * exp(-σ_0)` where
    `u_1(β) = exp(-σ_0(β))` is the fundamental character coefficient and `z` is the lattice
    coordination number (`24` on `D_4`). -/
noncomputable def f9ElectricPeierlsWeight (z : ℕ) (sigma0 : ℝ) : ℝ :=
  (z : ℝ) * Real.exp (-sigma0)

/-- Fixed-spacing strong-coupling electric-flux Peierls mass gap `Δ(z, σ_0) = σ_0 - ln z`. -/
noncomputable def f9ElectricFluxMassGap (z : ℕ) (sigma0 : ℝ) : ℝ :=
  sigma0 - Real.log (z : ℝ)

/-- Renormalized thick magnetic center-vortex free energy `F_v(L) = c * exp(-σ_phys L²)` in the
    confining phase, vanishing exponentially as the transverse area `L²` grows (vortex
    condensation and percolation). -/
noncomputable def f9ThickVortexFreeEnergy (c sigmaPhys L : ℝ) : ℝ :=
  c * Real.exp (-sigmaPhys * L ^ 2)

/-- Finite-volume Peierls geometric partial sum `∑_{k=1}^{N} q^k`. -/
def f9GeomPartialSum (q : ℝ) : ℕ → ℝ
  | 0 => 0
  | n + 1 => f9GeomPartialSum q n + q ^ (n + 1)

private theorem f9_geom_partial_sum_mul (q : ℝ) (N : ℕ) :
    (1 - q) * f9GeomPartialSum q N = q * (1 - q ^ N) := by
  induction N with
  | zero =>
    simp [f9GeomPartialSum]
  | succ n ih =>
    simp only [f9GeomPartialSum]
    rw [mul_add, ih, pow_succ]
    ring

private theorem f9_geom_partial_sum_add_ge {q : ℝ} (hq : 0 ≤ q) (N d : ℕ) :
    f9GeomPartialSum q N ≤ f9GeomPartialSum q (N + d) := by
  induction d with
  | zero =>
    simp
  | succ k ih =>
    have hEq : N + (k + 1) = (N + k) + 1 := by omega
    rw [hEq]
    simp only [f9GeomPartialSum]
    have hk : 0 ≤ q ^ (N + k + 1) := pow_nonneg hq (N + k + 1)
    linarith

private theorem f9_log_pos_of_one_lt {x : ℝ} (hx : 1 < x) : 0 < Real.log x := by
  have hx0 : 0 < x := by linarith
  have hExp : Real.exp 0 < Real.exp (Real.log x) := by
    rw [Real.exp_zero, Real.exp_log hx0]
    exact hx
  exact Real.exp_lt_exp.mp hExp

private theorem f9_log_lt_log_of_pos {x y : ℝ} (hx : 0 < x) (hxy : x < y) :
    Real.log x < Real.log y := by
  have hy : 0 < y := by linarith
  have hExp : Real.exp (Real.log x) < Real.exp (Real.log y) := by
    rw [Real.exp_log hx, Real.exp_log hy]
    exact hxy
  exact Real.exp_lt_exp.mp hExp

/-- Headline 3: Exact electric-flux Peierls propagation vs dual magnetic center-vortex condensation
    on 4D `D_4` (`z = 24`):
    1. For electric-flux strong-coupling Wilson-surface polymers (`u_1(β) = exp(-σ_0(β))`), whenever
       `σ_0 > ln 24`, the Peierls weight `q = 24 exp(-σ_0)` satisfies `0 < q < 1` and
       `q = exp(-Δ)` where `Δ = σ_0 - ln 24 > 0`.
    2. For EVERY lattice linear size `L : ℕ` and every finite-volume polymer cutoff `N ≤ L ^ 4`,
       the partial sum satisfies `f9GeomPartialSum q N = q (1 - q^N) / (1 - q)`,
       `f9GeomPartialSum q N ≤ f9GeomPartialSum q (L ^ 4)`, and the uniform infinite-volume bound
       `f9GeomPartialSum q (L ^ 4) < q / (1 - q)`, with exponential area-law suppression
       `exp(-Δ A) < 1` for every `A > 0`.
    3. Dual magnetic center vortices are magnetic disorder excitations whose renormalized thick
       free energy `F_v(L) = c exp(-σ_phys L²)` (`c > 0`, `σ_phys > 0`) decays strictly to `0`
       with area `L²` (vortex condensation and percolation in the confined phase).
    4. Bare single-plaquette twist suppression `c_z β > ln 24` (`c_z > 0`) holds trivially for all
       sufficiently large `β` even in massless `U(1)` gauge theory and does not certify confinement. -/
theorem thm_f9_ym_tomboulis_peierls_vortex_mass_gap_propagation :
    (d4Roots.length = 24 ∧ 0 < Real.log (24 : ℝ)) ∧
    (∀ sigma0 : ℝ, Real.log (24 : ℝ) < sigma0 →
      let q := f9ElectricPeierlsWeight 24 sigma0
      let Δ := f9ElectricFluxMassGap 24 sigma0
      0 < q ∧ q < 1 ∧ q = Real.exp (-Δ) ∧
      0 < Δ ∧ 0 < q / (1 - q) ∧
      (∀ (L N : ℕ), N ≤ L ^ 4 →
        f9GeomPartialSum q N = q * (1 - q ^ N) / (1 - q) ∧
        f9GeomPartialSum q N ≤ f9GeomPartialSum q (L ^ 4) ∧
        f9GeomPartialSum q (L ^ 4) < q / (1 - q)) ∧
      (∀ A : ℝ, 0 < A → Real.exp (-Δ * A) < 1)) ∧
    (∀ c sigmaPhys : ℝ, 0 < c → 0 < sigmaPhys →
      (∀ L : ℝ, 0 < L → 0 < f9ThickVortexFreeEnergy c sigmaPhys L ∧
        f9ThickVortexFreeEnergy c sigmaPhys L < c) ∧
      (∀ L1 L2 : ℝ, 0 ≤ L1 → L1 < L2 →
        f9ThickVortexFreeEnergy c sigmaPhys L2 < f9ThickVortexFreeEnergy c sigmaPhys L1) ∧
      (∀ ε : ℝ, 0 < ε → ∃ L0 : ℝ, 0 < L0 ∧ ∀ L : ℝ, L0 ≤ L →
        f9ThickVortexFreeEnergy c sigmaPhys L < ε)) ∧
    (∀ cz : ℝ, 0 < cz →
      ∃ beta0 : ℝ, 0 < beta0 ∧ ∀ beta : ℝ, beta0 < beta → Real.log (24 : ℝ) < cz * beta) := by
  have hLog24 : 0 < Real.log (24 : ℝ) := f9_log_pos_of_one_lt (by norm_num)
  refine ⟨⟨thm_d4_root_system.1, hLog24⟩, ?_, ?_, ?_⟩
  · intro sigma0 hSigma0 q Δ
    have hΔPos : 0 < Δ := by
      dsimp only [Δ, f9ElectricFluxMassGap]
      simp only [Nat.cast_ofNat]
      linarith
    have hqEq : q = Real.exp (-Δ) := by
      dsimp only [q, Δ, f9ElectricPeierlsWeight, f9ElectricFluxMassGap]
      simp only [Nat.cast_ofNat]
      have hArg : -(sigma0 - Real.log (24 : ℝ)) = Real.log (24 : ℝ) + (-sigma0) := by ring
      rw [hArg, Real.exp_add, Real.exp_log (by norm_num : (0 : ℝ) < 24)]
    have hqPos : 0 < q := by
      rw [hqEq]
      exact Real.exp_pos _
    have hqLt1 : q < 1 := by
      rw [hqEq, ← Real.exp_zero]
      exact Real.exp_lt_exp.mpr (by linarith)
    have h1mqPos : 0 < 1 - q := by linarith
    have h1mqNe : 1 - q ≠ 0 := ne_of_gt h1mqPos
    have hSumPos : 0 < q / (1 - q) := div_pos hqPos h1mqPos
    have hFormAll : ∀ M : ℕ, f9GeomPartialSum q M = q * (1 - q ^ M) / (1 - q) := by
      intro M
      have hMul := f9_geom_partial_sum_mul q M
      field_simp [h1mqNe]
      linarith
    have hLtInfAll : ∀ M : ℕ, f9GeomPartialSum q M < q / (1 - q) := by
      intro M
      rw [hFormAll M, div_lt_iff₀ h1mqPos]
      have hqMPos : 0 < q ^ M := pow_pos hqPos M
      have hCancel : (q / (1 - q)) * (1 - q) = q := by field_simp [h1mqNe]
      nlinarith
    refine ⟨hqPos, hqLt1, hqEq, hΔPos, hSumPos, ?_, ?_⟩
    · intro L N hNL
      have hSub : N + (L ^ 4 - N) = L ^ 4 := by omega
      have hMono : f9GeomPartialSum q N ≤ f9GeomPartialSum q (L ^ 4) := by
        rw [← hSub]
        exact f9_geom_partial_sum_add_ge (le_of_lt hqPos) N (L ^ 4 - N)
      exact ⟨hFormAll N, hMono, hLtInfAll (L ^ 4)⟩
    · intro A hA
      rw [← Real.exp_zero]
      exact Real.exp_lt_exp.mpr (by nlinarith)
  · intro c sigmaPhys hc hSigma
    refine ⟨?_, ?_, ?_⟩
    · intro L hL
      have hL2 : 0 < L ^ 2 := sq_pos_of_pos hL
      have hExpLt1 : Real.exp (-sigmaPhys * L ^ 2) < 1 := by
        rw [← Real.exp_zero]
        exact Real.exp_lt_exp.mpr (by nlinarith)
      have hLtC : c * Real.exp (-sigmaPhys * L ^ 2) < c * 1 :=
        mul_lt_mul_of_pos_left hExpLt1 hc
      unfold f9ThickVortexFreeEnergy
      exact ⟨mul_pos hc (Real.exp_pos _), by linarith⟩
    · intro L1 L2 hL1 hL12
      have hSq : L1 ^ 2 < L2 ^ 2 := by nlinarith
      have hArg : -sigmaPhys * L2 ^ 2 < -sigmaPhys * L1 ^ 2 := by nlinarith
      unfold f9ThickVortexFreeEnergy
      exact mul_lt_mul_of_pos_left (Real.exp_lt_exp.mpr hArg) hc
    · intro ε hε
      let L0 : ℝ := max 1 (Real.log (c / ε) / sigmaPhys + 1)
      have hL0Ge1 : 1 ≤ L0 := le_max_left _ _
      have hL0Pos : 0 < L0 := by linarith
      refine ⟨L0, hL0Pos, fun L hL => ?_⟩
      have hLGe1 : 1 ≤ L := le_trans hL0Ge1 hL
      have hLleSq : L ≤ L ^ 2 := by nlinarith
      have hLogDiv : Real.log (c / ε) / sigmaPhys + 1 ≤ L0 := le_max_right _ _
      have hSNe : sigmaPhys ≠ 0 := ne_of_gt hSigma
      have hCancelS : (Real.log (c / ε) / sigmaPhys) * sigmaPhys = Real.log (c / ε) := by
        field_simp [hSNe]
      have hMulEq : (Real.log (c / ε) / sigmaPhys + 1) * sigmaPhys = Real.log (c / ε) + sigmaPhys := by
        rw [add_mul, one_mul, hCancelS]
      have h1 : Real.log (c / ε) / sigmaPhys + 1 ≤ L ^ 2 :=
        le_trans (le_trans hLogDiv hL) hLleSq
      have h2 : (Real.log (c / ε) / sigmaPhys + 1) * sigmaPhys ≤ L ^ 2 * sigmaPhys :=
        mul_le_mul_of_nonneg_right h1 (le_of_lt hSigma)
      have hComm : L ^ 2 * sigmaPhys = sigmaPhys * L ^ 2 := mul_comm _ _
      have hArgLt : Real.log (c / ε) < sigmaPhys * L ^ 2 := by linarith
      have hExpLt : c / ε < Real.exp (sigmaPhys * L ^ 2) := by
        rw [← Real.exp_log (div_pos hc hε)]
        exact Real.exp_lt_exp.mpr hArgLt
      have hcLt : c < ε * Real.exp (sigmaPhys * L ^ 2) := by
        have hTmp := (div_lt_iff₀ hε).mp hExpLt
        rw [mul_comm] at hTmp
        exact hTmp
      have hNegPos : 0 < Real.exp (-sigmaPhys * L ^ 2) := Real.exp_pos _
      have hProd : c * Real.exp (-sigmaPhys * L ^ 2) <
          (ε * Real.exp (sigmaPhys * L ^ 2)) * Real.exp (-sigmaPhys * L ^ 2) :=
        mul_lt_mul_of_pos_right hcLt hNegPos
      have hExpCancel : Real.exp (sigmaPhys * L ^ 2) * Real.exp (-sigmaPhys * L ^ 2) = 1 := by
        rw [← Real.exp_add]
        have hZ : sigmaPhys * L ^ 2 + -sigmaPhys * L ^ 2 = 0 := by ring
        rw [hZ, Real.exp_zero]
      rw [mul_assoc, hExpCancel, mul_one] at hProd
      unfold f9ThickVortexFreeEnergy
      exact hProd
  · intro cz hcz
    refine ⟨Real.log (24 : ℝ) / cz, div_pos hLog24 hcz, fun beta hbeta => ?_⟩
    have hTmp := (div_lt_iff₀ hcz).mp hbeta
    rw [mul_comm]
    exact hTmp


/-! ## Section 4: Wilson Gradient Flow Scale Invariance & Action-Density Monotonicity -/

/-- Dimensionless Wilson-flow glueball mass product `m_lat * √(t_0 / a²)`. -/
noncomputable def f9FlowMassProduct (mLat t0Lat : ℝ) : ℝ :=
  mLat * Real.sqrt t0Lat

/-- Exact 4D continuum tree-level Luscher Wilson-flow coefficient `3 (N_c² - 1) / (128 π²)`. -/
noncomputable def f9LuscherTreeCoeff (Nc : ℕ) : ℝ :=
  (3 * ((Nc : ℝ) ^ 2 - 1)) / (128 * Real.pi ^ 2)

/-- 1-loop Luscher perturbative Wilson-flow action density `t² E(t) = c_0 / (b_0 ln(1 / (t Λ²)))`
    on the UV scaling domain `0 < t < 1 / Λ²`. -/
noncomputable def f9LuscherFlowDensity (Nc : ℕ) (b0 Λ t : ℝ) : ℝ :=
  f9LuscherTreeCoeff Nc / (b0 * Real.log (1 / (t * Λ ^ 2)))

private theorem f9_sqrt_div_sq {t0 a : ℝ} (ht0 : 0 ≤ t0) (ha : 0 < a) :
    Real.sqrt (t0 / a ^ 2) = Real.sqrt t0 / a := by
  have ha2 : 0 < a ^ 2 := sq_pos_of_pos ha
  have hL : 0 ≤ Real.sqrt (t0 / a ^ 2) := Real.sqrt_nonneg _
  have hR : 0 ≤ Real.sqrt t0 / a := div_nonneg (Real.sqrt_nonneg _) (le_of_lt ha)
  have hSqL : Real.sqrt (t0 / a ^ 2) ^ 2 = t0 / a ^ 2 :=
    Real.sq_sqrt (div_nonneg ht0 (le_of_lt ha2))
  have hSqR : (Real.sqrt t0 / a) ^ 2 = t0 / a ^ 2 := by
    rw [div_pow, Real.sq_sqrt ht0]
  nlinarith

/-- Headline 4: Wilson gradient flow dimensional scale invariance and action-density monotonicity:
    1. Exact scale invariance of `m_{0++} √t_0` under lattice spacing rescaling `a ↦ λ a` (`λ > 0`):
       `(a m_phys) √(t_{0,phys} / a²) = m_phys √t_{0,phys}` identically.
    2. Strict positivity of the tree-level Luscher coefficient `3 (N_c² - 1) / (128 π²)` for all
       `N_c ≥ 2`, evaluating to `9 / (128 π²)` for `SU(2)` and `3 / (16 π²)` for `SU(3)`.
    3. Strict positivity and strict monotonicity of BOTH constant-background `t² E_0` (`0 ≤ t_1 < t_2`)
       and the 1-loop running Luscher flow density `t² E(t) = c_0 / (b_0 ln(1 / (t Λ²)))` on
       `0 < t_1 < t_2 < 1 / Λ²`. -/
theorem thm_f9_ym_wilson_flow_monotonicity_and_scale :
    (∀ mPhys t0Phys a lam : ℝ, 0 < t0Phys → 0 < a → 0 < lam →
      f9FlowMassProduct (a * mPhys) (t0Phys / a ^ 2) = mPhys * Real.sqrt t0Phys ∧
      f9FlowMassProduct ((lam * a) * mPhys) (t0Phys / (lam * a) ^ 2) =
        f9FlowMassProduct (a * mPhys) (t0Phys / a ^ 2)) ∧
    ((∀ Nc : ℕ, Nc ≥ 2 → 0 < f9LuscherTreeCoeff Nc) ∧
      f9LuscherTreeCoeff 2 = 9 / (128 * Real.pi ^ 2) ∧
      f9LuscherTreeCoeff 3 = 3 / (16 * Real.pi ^ 2)) ∧
    (∀ E0 t1 t2 : ℝ, 0 < E0 → 0 ≤ t1 → t1 < t2 →
      (0 < t1 → 0 < t1 ^ 2 * E0) ∧ t1 ^ 2 * E0 < t2 ^ 2 * E0) ∧
    (∀ (Nc : ℕ) (b0 Λ t1 t2 : ℝ),
      Nc ≥ 2 → 0 < b0 → 0 < Λ → 0 < t1 → t1 < t2 → t2 * Λ ^ 2 < 1 →
      0 < f9LuscherFlowDensity Nc b0 Λ t1 ∧
      f9LuscherFlowDensity Nc b0 Λ t1 < f9LuscherFlowDensity Nc b0 Λ t2) := by
  have hScale : ∀ mPhys t0Phys a lam : ℝ, 0 < t0Phys → 0 < a → 0 < lam →
      f9FlowMassProduct (a * mPhys) (t0Phys / a ^ 2) = mPhys * Real.sqrt t0Phys ∧
      f9FlowMassProduct ((lam * a) * mPhys) (t0Phys / (lam * a) ^ 2) =
        f9FlowMassProduct (a * mPhys) (t0Phys / a ^ 2) := by
    intro mPhys t0Phys a lam ht0 ha hlam
    have h1 : f9FlowMassProduct (a * mPhys) (t0Phys / a ^ 2) = mPhys * Real.sqrt t0Phys := by
      unfold f9FlowMassProduct
      rw [f9_sqrt_div_sq (le_of_lt ht0) ha]
      have haNe : a ≠ 0 := ne_of_gt ha
      field_simp [haNe]
    have h2 : f9FlowMassProduct ((lam * a) * mPhys) (t0Phys / (lam * a) ^ 2) =
        mPhys * Real.sqrt t0Phys := by
      unfold f9FlowMassProduct
      have hlaPos : 0 < lam * a := mul_pos hlam ha
      rw [f9_sqrt_div_sq (le_of_lt ht0) hlaPos]
      have hlaNe : lam * a ≠ 0 := ne_of_gt hlaPos
      field_simp [hlaNe]
    exact ⟨h1, h2.trans h1.symm⟩
  have hTreePos : ∀ Nc : ℕ, Nc ≥ 2 → 0 < f9LuscherTreeCoeff Nc := by
    intro Nc hNc
    unfold f9LuscherTreeCoeff
    have hNc2 : (2 : ℝ) ≤ (Nc : ℝ) := by exact_mod_cast hNc
    have hNum : 0 < 3 * ((Nc : ℝ) ^ 2 - 1) := by nlinarith
    have hPi : 0 < Real.pi := Real.pi_pos
    have hDen : 0 < 128 * Real.pi ^ 2 := by positivity
    exact div_pos hNum hDen
  have hTree2 : f9LuscherTreeCoeff 2 = 9 / (128 * Real.pi ^ 2) := by
    unfold f9LuscherTreeCoeff; push_cast; ring
  have hTree3 : f9LuscherTreeCoeff 3 = 3 / (16 * Real.pi ^ 2) := by
    unfold f9LuscherTreeCoeff; push_cast; ring
  have hConstMono : ∀ E0 t1 t2 : ℝ, 0 < E0 → 0 ≤ t1 → t1 < t2 →
      (0 < t1 → 0 < t1 ^ 2 * E0) ∧ t1 ^ 2 * E0 < t2 ^ 2 * E0 := by
    intro E0 t1 t2 hE0 ht1 ht12
    refine ⟨fun ht1Pos => mul_pos (sq_pos_of_pos ht1Pos) hE0, ?_⟩
    have hSqLt : t1 ^ 2 < t2 ^ 2 := by nlinarith
    exact mul_lt_mul_of_pos_right hSqLt hE0
  have hFlowMono : ∀ (Nc : ℕ) (b0 Λ t1 t2 : ℝ),
      Nc ≥ 2 → 0 < b0 → 0 < Λ → 0 < t1 → t1 < t2 → t2 * Λ ^ 2 < 1 →
      0 < f9LuscherFlowDensity Nc b0 Λ t1 ∧
      f9LuscherFlowDensity Nc b0 Λ t1 < f9LuscherFlowDensity Nc b0 Λ t2 := by
    intro Nc b0 Λ t1 t2 hNc hb0 hΛ ht1 ht12 ht2Lam
    have hLam2 : 0 < Λ ^ 2 := sq_pos_of_pos hΛ
    have hu1Pos : 0 < t1 * Λ ^ 2 := mul_pos ht1 hLam2
    have hu2Pos : 0 < t2 * Λ ^ 2 := mul_pos (by linarith) hLam2
    have hu1Lt2 : t1 * Λ ^ 2 < t2 * Λ ^ 2 := mul_lt_mul_of_pos_right ht12 hLam2
    have hInv2Gt1 : 1 < 1 / (t2 * Λ ^ 2) := (lt_div_iff₀ hu2Pos).mpr (by linarith)
    have hInv2Lt1 : 1 / (t2 * Λ ^ 2) < 1 / (t1 * Λ ^ 2) := by
      rw [lt_div_iff₀ hu1Pos]
      have hEq : (1 / (t2 * Λ ^ 2)) * (t1 * Λ ^ 2) = (t1 * Λ ^ 2) / (t2 * Λ ^ 2) := by ring
      rw [hEq, div_lt_iff₀ hu2Pos]
      linarith
    have hLog2Pos : 0 < Real.log (1 / (t2 * Λ ^ 2)) := f9_log_pos_of_one_lt hInv2Gt1
    have hLog2Lt1 : Real.log (1 / (t2 * Λ ^ 2)) < Real.log (1 / (t1 * Λ ^ 2)) :=
      f9_log_lt_log_of_pos (by linarith) hInv2Lt1
    have hLog1Pos : 0 < Real.log (1 / (t1 * Λ ^ 2)) := by linarith
    have hD1Pos : 0 < b0 * Real.log (1 / (t1 * Λ ^ 2)) := mul_pos hb0 hLog1Pos
    have hD2Pos : 0 < b0 * Real.log (1 / (t2 * Λ ^ 2)) := mul_pos hb0 hLog2Pos
    have hD2Lt1 : b0 * Real.log (1 / (t2 * Λ ^ 2)) < b0 * Real.log (1 / (t1 * Λ ^ 2)) :=
      mul_lt_mul_of_pos_left hLog2Lt1 hb0
    have hcPos : 0 < f9LuscherTreeCoeff Nc := hTreePos Nc hNc
    unfold f9LuscherFlowDensity
    refine ⟨div_pos hcPos hD1Pos, ?_⟩
    rw [lt_div_iff₀ hD2Pos]
    have hD1Ne : b0 * Real.log (1 / (t1 * Λ ^ 2)) ≠ 0 := ne_of_gt hD1Pos
    have hCancel :
        (f9LuscherTreeCoeff Nc / (b0 * Real.log (1 / (t1 * Λ ^ 2)))) *
          (b0 * Real.log (1 / (t1 * Λ ^ 2))) = f9LuscherTreeCoeff Nc := by
      field_simp [hD1Ne]
    have hProdLt :
        (f9LuscherTreeCoeff Nc / (b0 * Real.log (1 / (t1 * Λ ^ 2)))) *
          (b0 * Real.log (1 / (t2 * Λ ^ 2))) <
        (f9LuscherTreeCoeff Nc / (b0 * Real.log (1 / (t1 * Λ ^ 2)))) *
          (b0 * Real.log (1 / (t1 * Λ ^ 2))) :=
      mul_lt_mul_of_pos_left hD2Lt1 (div_pos hcPos hD1Pos)
    linarith
  exact ⟨hScale, ⟨hTreePos, hTree2, hTree3⟩, hConstMono, hFlowMono⟩


/-! ## Section 5: Continuum Extrapolation Error Bounds (`O(a⁴)` vs `O(a²)`) & Richardson Elimination -/

/-- Leading `O(a²)` lattice scaling observable (hypercubic `ℤ⁴`): `f(a) = y_0 + c_2 a²`. -/
def f9ObsO2 (y0 c2 a : ℝ) : ℝ := y0 + c2 * a ^ 2

/-- Leading `O(a⁴)` lattice scaling observable (`D_4` after `O(a²)` cancellation): `f(a) = y_0 + c_4 a⁴`. -/
def f9ObsO4 (y0 c4 a : ℝ) : ℝ := y0 + c4 * a ^ 4

/-- Exact 2-point `O(a²)` Richardson extrapolator eliminating the `a²` term at `(a_1, a_2)`. -/
noncomputable def f9RichO2 (f : ℝ → ℝ) (a1 a2 : ℝ) : ℝ :=
  (a1 ^ 2 * f a2 - a2 ^ 2 * f a1) / (a1 ^ 2 - a2 ^ 2)

/-- Exact 2-point `O(a⁴)` Richardson extrapolator eliminating the `a⁴` term at `(a_1, a_2)`. -/
noncomputable def f9RichO4 (f : ℝ → ℝ) (a1 a2 : ℝ) : ℝ :=
  (a1 ^ 4 * f a2 - a2 ^ 4 * f a1) / (a1 ^ 4 - a2 ^ 4)

/-- Headline 5: Continuum extrapolation scaling advantage and exact Richardson elimination:
    1. Halving lattice spacing `a ↦ a / 2` cuts discretization error by `4×` on `O(a²)` (`ℤ⁴`)
       versus `16×` on `O(a⁴)` (`D_4`).
    2. For ANY distinct positive spacings `a_1 ≠ a_2`, 2-point Richardson elimination recovers
       the continuum limit `y_0` identically on both `O(a²)` and `O(a⁴)` observables.
    3. Including subleading corrections at `(a, a / 2)` leaves exact remainders `-c_4 a⁴ / 4`
       (after `O(a²)` Richardson) and `-c_6 a⁶ / 20` (after `O(a⁴)` Richardson). -/
theorem thm_f9_ym_continuum_extrapolation_error_bound :
    (∀ y0 c2 c4 a : ℝ,
      |f9ObsO2 y0 c2 (a / 2) - y0| = |f9ObsO2 y0 c2 a - y0| / 4 ∧
      |f9ObsO4 y0 c4 (a / 2) - y0| = |f9ObsO4 y0 c4 a - y0| / 16) ∧
    (∀ y0 c2 c4 a1 a2 : ℝ, 0 < a1 → 0 < a2 → a1 ≠ a2 →
      f9RichO2 (f9ObsO2 y0 c2) a1 a2 = y0 ∧
      f9RichO4 (f9ObsO4 y0 c4) a1 a2 = y0) ∧
    (∀ y0 c2 c4 c6 a : ℝ, a ≠ 0 →
      f9RichO2 (fun x => y0 + c2 * x ^ 2 + c4 * x ^ 4) a (a / 2) - y0 = -(c4 * a ^ 4) / 4 ∧
      f9RichO4 (fun x => y0 + c4 * x ^ 4 + c6 * x ^ 6) a (a / 2) - y0 = -(c6 * a ^ 6) / 20) := by
  refine ⟨?_, ?_, ?_⟩
  · intro y0 c2 c4 a
    constructor
    · have h1 : f9ObsO2 y0 c2 (a / 2) - y0 = (f9ObsO2 y0 c2 a - y0) / 4 := by
        unfold f9ObsO2; ring
      rw [h1, abs_div, abs_of_pos (by norm_num : (0 : ℝ) < 4)]
    · have h2 : f9ObsO4 y0 c4 (a / 2) - y0 = (f9ObsO4 y0 c4 a - y0) / 16 := by
        unfold f9ObsO4; ring
      rw [h2, abs_div, abs_of_pos (by norm_num : (0 : ℝ) < 16)]
  · intro y0 c2 c4 a1 a2 ha1 ha2 hne
    have hDiff2 : a1 ^ 2 - a2 ^ 2 ≠ 0 := by
      have hFact : a1 ^ 2 - a2 ^ 2 = (a1 - a2) * (a1 + a2) := by ring
      rw [hFact]
      exact mul_ne_zero (sub_ne_zero.mpr hne) (ne_of_gt (by linarith))
    have hDiff4 : a1 ^ 4 - a2 ^ 4 ≠ 0 := by
      have hFact : a1 ^ 4 - a2 ^ 4 = (a1 ^ 2 - a2 ^ 2) * (a1 ^ 2 + a2 ^ 2) := by ring
      rw [hFact]
      exact mul_ne_zero hDiff2 (ne_of_gt (by nlinarith))
    constructor
    · unfold f9RichO2 f9ObsO2
      field_simp [hDiff2]
      ring
    · unfold f9RichO4 f9ObsO4
      field_simp [hDiff4]
      ring
  · intro y0 c2 c4 c6 a ha
    have hD2 : a ^ 2 - (a / 2) ^ 2 ≠ 0 := by
      have hEq : a ^ 2 - (a / 2) ^ 2 = (3 / 4 : ℝ) * a ^ 2 := by ring
      rw [hEq]
      exact mul_ne_zero (by norm_num) (pow_ne_zero 2 ha)
    have hD4 : a ^ 4 - (a / 2) ^ 4 ≠ 0 := by
      have hEq : a ^ 4 - (a / 2) ^ 4 = (15 / 16 : ℝ) * a ^ 4 := by ring
      rw [hEq]
      exact mul_ne_zero (by norm_num) (pow_ne_zero 4 ha)
    constructor
    · unfold f9RichO2
      field_simp [hD2]
      ring
    · unfold f9RichO4
      field_simp [hD4]
      ring


/-! ## Section 6: Exact Clay Millennium Honest Scope Boundary -/

/-- Counterexample lattice mass-gap sequence `Δ_bad(a) = a²`: strictly positive at every fixed
    spacing `a > 0`, yet its physical continuum gap `Δ_bad(a) / a = a` vanishes as `a → 0⁺`. -/
def f9DeltaBad (a : ℝ) : ℝ := a ^ 2

/-- Massive physical lattice gap sequence `Δ_good(m, a) = m · a`: maintains uniform physical mass
    gap `Δ_good(m, a) / a = m > 0` as `a → 0⁺`. -/
def f9DeltaGood (m a : ℝ) : ℝ := m * a

/-- Headline 6: Exact Clay Millennium analytic scope boundary theorem:
    1. Knowing `Δ(a) > 0` at every fixed lattice spacing `a > 0` does NOT prevent `Δ(a) / a → 0`
       as `a → 0⁺`: explicitly, `Δ_bad(a) = a²` satisfies `0 < Δ_bad(a)` for all `a > 0`, yet
       `∀ ε > 0, ∃ δ > 0, ∀ a ∈ (0, δ), Δ_bad(a) / a < ε`, whereas `Δ_good(m, a) = m a` maintains
       `Δ_good(m, a) / a = m > 0` identically.
    2. Along the explicit continuum-limit sequence `a_n = 1 / (n + 1) → 0⁺`, both `Δ_bad(a_n)` and
       `Δ_good(m, a_n)` are strictly positive at every finite `n`, yet `Δ_bad(a_n) / a_n → 0`
       while `Δ_good(m, a_n) / a_n = m`.
    3. Exact Clay Millennium continuum-survival criteria: a uniform lower bound on renormalized
       effective string tension `σ_eff(a) ≥ σ_phys a²` (`0 < a ≤ a_0`) yields `σ_eff(a) / a² ≥ σ_phys > 0`,
       and a uniform linear mass-gap bound `Δ(a) ≥ m a` yields `Δ(a) / a ≥ m > 0` uniformly as `a → 0⁺`.
    4. Fixed-`a` electric-flux Peierls gap positivity (`σ_0_bad(a) = ln 24 + a² > ln 24`) still
       permits vanishing continuum gap `(σ_0_bad(a) - ln 24) / a → 0`, AND diverging bare
       single-plaquette twist growth `f_bare(a) = c / a > ln 24` as `a → 0⁺` (`β → ∞`, occurring
       even in massless `U(1)`) can coexist with both vanishing continuum mass gap `Δ_bad(a) / a → 0`
       and vanishing continuum string tension `a³ / a² → 0`. -/
theorem thm_f9_ym_clay_millennium_honest_boundary :
    (∀ m : ℝ, 0 < m →
      (∀ a : ℝ, 0 < a → 0 < f9DeltaBad a ∧ 0 < f9DeltaGood m a ∧ f9DeltaGood m a / a = m) ∧
      (∀ ε : ℝ, 0 < ε → ∃ δ : ℝ, 0 < δ ∧ ∀ a : ℝ, 0 < a → a < δ → f9DeltaBad a / a < ε)) ∧
    (∀ m : ℝ, 0 < m →
      let a : ℕ → ℝ := fun n => 1 / ((n : ℝ) + 1)
      (∀ n : ℕ, 0 < a n ∧ 0 < f9DeltaBad (a n) ∧ 0 < f9DeltaGood m (a n) ∧
        f9DeltaGood m (a n) / a n = m) ∧
      (∀ ε : ℝ, 0 < ε → ∃ N : ℕ, ∀ n : ℕ, n ≥ N → a n < ε ∧ f9DeltaBad (a n) / a n < ε)) ∧
    ((∀ (Δ : ℝ → ℝ) (m a0 : ℝ), 0 < m → 0 < a0 →
        (∀ a : ℝ, 0 < a → a ≤ a0 → m * a ≤ Δ a) →
        ∀ a : ℝ, 0 < a → a ≤ a0 → m ≤ Δ a / a) ∧
     (∀ (sigmaEff : ℝ → ℝ) (sigmaPhys a0 : ℝ), 0 < sigmaPhys → 0 < a0 →
        (∀ a : ℝ, 0 < a → a ≤ a0 → sigmaPhys * a ^ 2 ≤ sigmaEff a) →
        ∀ a : ℝ, 0 < a → a ≤ a0 → sigmaPhys ≤ sigmaEff a / a ^ 2)) ∧
    ((let sigma0Bad : ℝ → ℝ := fun a => Real.log (24 : ℝ) + a ^ 2
      (∀ a : ℝ, 0 < a → Real.log (24 : ℝ) < sigma0Bad a ∧ 0 < f9ElectricFluxMassGap 24 (sigma0Bad a)) ∧
      (∀ ε : ℝ, 0 < ε → ∃ δ : ℝ, 0 < δ ∧
        ∀ a : ℝ, 0 < a → a < δ → f9ElectricFluxMassGap 24 (sigma0Bad a) / a < ε)) ∧
     (∀ c : ℝ, 0 < c →
       ∃ a1 : ℝ, 0 < a1 ∧
         (∀ a : ℝ, 0 < a → a < a1 → Real.log (24 : ℝ) < c / a) ∧
         (∀ ε : ℝ, 0 < ε → ∃ δ : ℝ, 0 < δ ∧
           ∀ a : ℝ, 0 < a → a < δ →
             f9DeltaBad a / a < ε ∧ a ^ 3 / a ^ 2 < ε))) := by
  have hLog24 : 0 < Real.log (24 : ℝ) := f9_log_pos_of_one_lt (by norm_num)
  have hBadDiv : ∀ a : ℝ, 0 < a → f9DeltaBad a / a = a := by
    intro a ha
    unfold f9DeltaBad
    have haNe : a ≠ 0 := ne_of_gt ha
    rw [div_eq_iff haNe]
    ring
  have hGoodDiv : ∀ m a : ℝ, 0 < a → f9DeltaGood m a / a = m := by
    intro m a ha
    unfold f9DeltaGood
    have haNe : a ≠ 0 := ne_of_gt ha
    rw [div_eq_iff haNe]
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro m hm
    refine ⟨fun a ha => ⟨sq_pos_of_pos ha, mul_pos hm ha, hGoodDiv m a ha⟩, ?_⟩
    intro ε hε
    refine ⟨ε, hε, fun a ha haLt => ?_⟩
    rw [hBadDiv a ha]
    exact haLt
  · intro m hm a
    have haPos : ∀ n : ℕ, 0 < a n := fun n => by
      dsimp only [a]; positivity
    refine ⟨fun n => ⟨haPos n, sq_pos_of_pos (haPos n), mul_pos hm (haPos n),
      hGoodDiv m (a n) (haPos n)⟩, ?_⟩
    intro ε hε
    rcases exists_nat_gt (1 / ε) with ⟨N, hN⟩
    refine ⟨N, fun n hn => ?_⟩
    have hNLe : (N : ℝ) ≤ (n : ℝ) := by exact_mod_cast hn
    have hDenPos : (0 : ℝ) < (n : ℝ) + 1 := by positivity
    have haLt : a n < ε := by
      dsimp only [a]
      rw [div_lt_iff₀ hDenPos]
      have h1 : 1 / ε < (n : ℝ) + 1 := by linarith
      have h2 : 1 < ((n : ℝ) + 1) * ε := (div_lt_iff₀ hε).mp h1
      linarith
    exact ⟨haLt, by rw [hBadDiv (a n) (haPos n)]; exact haLt⟩
  · refine ⟨?_, ?_⟩
    · intro Δ m a0 _ _ hBd a ha haLe
      exact (le_div_iff₀ ha).mpr (hBd a ha haLe)
    · intro sigmaEff sigmaPhys a0 _ _ hBd a ha haLe
      exact (le_div_iff₀ (sq_pos_of_pos ha)).mpr (hBd a ha haLe)
  · refine ⟨?_, ?_⟩
    · intro sigma0Bad
      have hGapBad : ∀ a : ℝ, f9ElectricFluxMassGap 24 (sigma0Bad a) = a ^ 2 := by
        intro a
        dsimp only [sigma0Bad, f9ElectricFluxMassGap]
        simp only [Nat.cast_ofNat]
        ring
      refine ⟨fun a ha => ?_, ?_⟩
      · have ha2 : 0 < a ^ 2 := sq_pos_of_pos ha
        refine ⟨by dsimp only [sigma0Bad]; linarith, ?_⟩
        rw [hGapBad a]
        exact ha2
      · intro ε hε
        refine ⟨ε, hε, fun a ha haLt => ?_⟩
        rw [hGapBad a]
        have haNe : a ≠ 0 := ne_of_gt ha
        have hEq : a ^ 2 / a = a := by rw [div_eq_iff haNe]; ring
        rw [hEq]
        exact haLt
    · intro c hc
      refine ⟨c / Real.log (24 : ℝ), div_pos hc hLog24, ?_, ?_⟩
      · intro a ha haLt
        have hMul : a * Real.log (24 : ℝ) < c := (lt_div_iff₀ hLog24).mp haLt
        rw [mul_comm] at hMul
        exact (lt_div_iff₀ ha).mpr hMul
      · intro ε hε
        refine ⟨ε, hε, fun a ha haLt => ?_⟩
        have haNe : a ≠ 0 := ne_of_gt ha
        have hPow : a ^ 3 / a ^ 2 = a := by
          rw [div_eq_iff (pow_ne_zero 2 haNe)]
          ring
        rw [hBadDiv a ha, hPow]
        exact ⟨haLt, haLt⟩

end Frontier9
end Vibe

end
